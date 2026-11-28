#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# FORKLIFT — Nimra Yousif | Oracle Cloud VM Self-Deploying Setup Script
# Deploys hardened MongoDB (Docker), Node.js 20 app via PM2, Nginx reverse proxy,
# and firewall rules (UFW / firewalld / Oracle iptables).
#
# Usage:
#   chmod +x deploy-oracle-vm.sh
#   sudo ./deploy-oracle-vm.sh
#   sudo ./deploy-oracle-vm.sh --domain nimrayousaftransport.com --email info@nimrayousaftransport.com
# ==============================================================================

DOMAIN=""
SSL_EMAIL=""
APP_NAME="nimra-forklift"
APP_PORT=3000
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-}"
      shift 2
      ;;
    --email)
      SSL_EMAIL="${2:-}"
      shift 2
      ;;
    *)
      echo "Unknown option: $1"
      echo "Usage: sudo ./deploy-oracle-vm.sh [--domain yourdomain.com] [--email you@yourdomain.com]"
      exit 1
      ;;
  esac
done

if [[ "${EUID}" -ne 0 ]]; then
  echo "Please run this script with sudo: sudo ./deploy-oracle-vm.sh"
  exit 1
fi

REAL_USER="${SUDO_USER:-root}"

echo "=================================================================="
echo "  Deploying FORKLIFT — Nimra Yousif on Oracle Cloud VM"
echo "  Project directory: ${APP_DIR}"
echo "=================================================================="

# 1. Detect OS Family (Ubuntu/Debian vs Oracle Linux/RHEL)
if command -v apt-get >/dev/null 2>&1; then
  OS_FAMILY="debian"
elif command -v dnf >/dev/null 2>&1; then
  OS_FAMILY="rhel"
else
  echo "Unsupported Linux distribution. Expected Ubuntu/Debian (apt-get) or Oracle Linux/RHEL (dnf)."
  exit 1
fi

echo "[1/7] Installing system prerequisites, Nginx, and firewall tools..."
if [[ "${OS_FAMILY}" == "debian" ]]; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y
  apt-get install -y curl openssl ca-certificates gnupg lsb-release git nginx
else
  dnf install -y curl openssl ca-certificates git nginx
fi

# 2. Install Node.js 20 LTS if missing or older than v20
NEED_NODE=true
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
  if [[ "${NODE_MAJOR}" -ge 20 ]]; then
    NEED_NODE=false
  fi
fi

if [[ "${NEED_NODE}" == "true" ]]; then
  echo "[2/7] Installing Node.js 20 LTS..."
  if [[ "${OS_FAMILY}" == "debian" ]]; then
    mkdir -p /etc/apt/keyrings
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
    echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
    apt-get update -y
    apt-get install -y nodejs
  else
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    dnf install -y nodejs
  fi
else
  echo "[2/7] Node.js $(node -v) already installed."
fi

# Install PM2 globally
if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

# 3. Install Docker & Docker Compose plugin for MongoDB
if ! command -v docker >/dev/null 2>&1; then
  echo "[3/7] Installing Docker Engine & Compose plugin..."
  if [[ "${OS_FAMILY}" == "debian" ]]; then
    install -m 0755 -d /etc/apt/keyrings
    . /etc/os-release
    curl -fsSL "https://download.docker.com/linux/${ID}/gpg" | gpg --dearmor --yes -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/${ID} ${VERSION_CODENAME} stable" > /etc/apt/sources.list.d/docker.list
    apt-get update -y
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  else
    dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo || true
    dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  fi
  systemctl enable --now docker
else
  echo "[3/7] Docker already installed."
  systemctl enable --now docker
fi

# 4. Generate secure .env if not already present
cd "${APP_DIR}"
if [[ ! -f "${APP_DIR}/.env" ]]; then
  echo "[4/7] Generating secure production .env credentials..."
  MONGO_ROOT_USER="nimra_root"
  MONGO_ROOT_PASS="$(openssl rand -hex 24)"
  SESSION_SECRET="$(openssl rand -hex 32)"
  ADMIN_USERNAME="admin"
  ADMIN_PASSWORD="$(openssl rand -base64 18 | tr -dc 'A-Za-z0-9' | head -c 16)"
  MONGODB_DB_NAME="nimra_forklift"
  PUBLIC_IP="$(curl -4 -fsS --max-time 5 https://api.ipify.org || hostname -I | awk '{print $1}')"

  if [[ -n "${DOMAIN}" ]]; then
    APP_URL="https://${DOMAIN}"
    ALLOWED_ORIGIN="https://${DOMAIN}"
  else
    APP_URL="http://${PUBLIC_IP}"
    ALLOWED_ORIGIN=""
  fi

  cat > "${APP_DIR}/.env" <<EOF
PORT=${APP_PORT}
NODE_ENV=production

MONGO_ROOT_USER=${MONGO_ROOT_USER}
MONGO_ROOT_PASS=${MONGO_ROOT_PASS}
MONGODB_DB_NAME=${MONGODB_DB_NAME}
MONGODB_URI=mongodb://${MONGO_ROOT_USER}:${MONGO_ROOT_PASS}@127.0.0.1:27017/${MONGODB_DB_NAME}?authSource=admin

SESSION_SECRET=${SESSION_SECRET}
ADMIN_USERNAME=${ADMIN_USERNAME}
ADMIN_PASSWORD=${ADMIN_PASSWORD}

ALLOWED_ORIGIN=${ALLOWED_ORIGIN}
APP_URL=${APP_URL}
EOF
  chmod 600 "${APP_DIR}/.env"
  if [[ "${REAL_USER}" != "root" ]]; then
    chown "${REAL_USER}:${REAL_USER}" "${APP_DIR}/.env"
  fi
else
  echo "[4/7] Using existing ${APP_DIR}/.env file."
  if [[ -n "${DOMAIN}" ]]; then
    echo "      Updating APP_URL & ALLOWED_ORIGIN for domain: https://${DOMAIN}"
    sed -i "s|^APP_URL=.*|APP_URL=https://${DOMAIN}|" "${APP_DIR}/.env"
    sed -i "s|^ALLOWED_ORIGIN=.*|ALLOWED_ORIGIN=https://${DOMAIN}|" "${APP_DIR}/.env"
  fi
fi

# Load .env cleanly
set -a
source "${APP_DIR}/.env"
set +a

# 5. Start hardened local-only MongoDB via Docker Compose and wait until healthy
echo "[5/7] Starting MongoDB container on 127.0.0.1:27017..."
docker compose up -d mongodb

echo "Waiting for MongoDB health check..."
for i in {1..30}; do
  STATUS="$(docker inspect -f '{{.State.Health.Status}}' nimra_forklift_mongodb 2>/dev/null || echo "starting")"
  if [[ "${STATUS}" == "healthy" ]]; then
    echo "MongoDB is healthy and locked to 127.0.0.1:27017."
    break
  fi
  if [[ "${i}" -eq 30 ]]; then
    echo "MongoDB failed to become healthy within timeout. Check logs with: docker logs nimra_forklift_mongodb"
    exit 1
  fi
  sleep 2
done

# 6. Install dependencies, build TypeScript/Vite app, and launch with PM2
echo "[6/7] Installing dependencies & building application..."
npm install --no-audit --no-fund
npm run build

if pm2 describe "${APP_NAME}" >/dev/null 2>&1; then
  pm2 reload "${APP_NAME}" --update-env
else
  NODE_ENV=production pm2 start "${APP_DIR}/server.js" --name "${APP_NAME}" --update-env
fi

pm2 save
env PATH="$PATH:/usr/bin:/usr/local/bin" pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

# 7. Configure Nginx Reverse Proxy + Firewall (Ports 80/443 open; 3000 & 27017 blocked externally)
echo "[7/7] Configuring Nginx reverse proxy & firewall rules..."
SERVER_NAME="${DOMAIN:-_}"

NGINX_CONF_CONTENT="server {
    listen 80;
    listen [::]:80;
    server_name ${SERVER_NAME};

    client_max_body_size 2M;

    add_header X-Frame-Options \"SAMEORIGIN\" always;
    add_header X-Content-Type-Options \"nosniff\" always;
    add_header Referrer-Policy \"strict-origin-when-cross-origin\" always;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}"

if [[ -d /etc/nginx/sites-available ]]; then
  echo "${NGINX_CONF_CONTENT}" > "/etc/nginx/sites-available/${APP_NAME}"
  ln -sf "/etc/nginx/sites-available/${APP_NAME}" "/etc/nginx/sites-enabled/${APP_NAME}"
  rm -f /etc/nginx/sites-enabled/default
else
  echo "${NGINX_CONF_CONTENT}" > "/etc/nginx/conf.d/${APP_NAME}.conf"
fi

nginx -t
systemctl enable --now nginx
systemctl reload nginx

# Firewall rules: Open 22, 80, 443 and handle Oracle Cloud's default iptables REJECT rule
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow OpenSSH || true
  ufw allow 80/tcp || true
  ufw allow 443/tcp || true
fi

if command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-service=http || true
  firewall-cmd --permanent --add-service=https || true
  firewall-cmd --reload || true
fi

# Oracle Cloud images include an explicit INPUT REJECT rule in iptables
if iptables -L INPUT -n --line-numbers | grep -q "REJECT"; then
  iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -m state --state NEW -p tcp --dport 80 -j ACCEPT || iptables -I INPUT 1 -m state --state NEW -p tcp --dport 80 -j ACCEPT
  iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -m state --state NEW -p tcp --dport 443 -j ACCEPT || iptables -I INPUT 1 -m state --state NEW -p tcp --dport 443 -j ACCEPT
  if command -v netfilter-persistent >/dev/null 2>&1; then
    netfilter-persistent save || true
  elif [[ -d /etc/iptables ]]; then
    iptables-save > /etc/iptables/rules.v4 || true
  fi
fi

# Optional HTTPS with Let's Encrypt if --domain was passed
if [[ -n "${DOMAIN}" ]]; then
  echo "Attempting SSL certificate issuance for ${DOMAIN}..."
  if [[ "${OS_FAMILY}" == "debian" ]]; then
    apt-get install -y certbot python3-certbot-nginx || true
  else
    dnf install -y certbot python3-certbot-nginx || true
  fi
  if command -v certbot >/dev/null 2>&1; then
    EMAIL_ARG="--register-unsafely-without-email"
    if [[ -n "${SSL_EMAIL}" ]]; then
      EMAIL_ARG="--email ${SSL_EMAIL}"
    fi
    certbot --nginx -d "${DOMAIN}" --non-interactive --agree-tos ${EMAIL_ARG} --redirect || echo "Certbot skipped/failed (ensure DNS points to this VM first)."
  fi
fi

# Health verification
sleep 2
HEALTH_RESP="$(curl -fsS "http://127.0.0.1:${APP_PORT}/api/health" || echo "error")"
PUBLIC_IP_FINAL="$(curl -fsS --max-time 4 https://api.ipify.org || hostname -I | awk '{print $1}')"

echo ""
echo "=================================================================="
echo "  DEPLOYMENT COMPLETE!"
echo "=================================================================="
echo "  Health Check  : ${HEALTH_RESP}"
if [[ -n "${DOMAIN}" ]]; then
  echo "  Website URL   : https://${DOMAIN} (and http://${PUBLIC_IP_FINAL})"
  echo "  Admin API URL : https://${DOMAIN} (for Android APK)"
else
  echo "  Website URL   : http://${PUBLIC_IP_FINAL}"
  echo "  Admin API URL : http://${PUBLIC_IP_FINAL} (for Android APK)"
fi
echo "  Credentials   : Saved securely in ${APP_DIR}/.env (chmod 600)"
echo "  Admin User    : ${ADMIN_USERNAME}"
echo "  Admin Pass    : Check ${APP_DIR}/.env (grep ADMIN_PASSWORD ${APP_DIR}/.env)"
echo ""
echo "  IMPORTANT: In Oracle Cloud Console -> Networking -> VCN ->"
echo "  Security Lists -> Add Ingress Rules for TCP ports 80 and 443."
echo "=================================================================="
