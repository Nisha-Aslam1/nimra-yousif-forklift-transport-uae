# FORKLIFT — Nimra Yousif (رافعات شوكية – نمرة يوسف)

Official web platform for **FORKLIFT — Nimra Yousif** (`+971 55 174 4230`, Al Qusais Industrial Area 4, Dubai, UAE). Built with React, TypeScript, Tailwind CSS, Express, and MongoDB.

---

## 1. Push to GitHub

Your repository already excludes `node_modules/`, `dist/`, `server.js`, `chrome/`, `data/`, and `.env` via `.gitignore`.

```bash
git init
git add .
git commit -m "Initial production release - FORKLIFT Nimra Yousif"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## 2. Deployment on Oracle Cloud VM (IP Now → `.com` Domain Later)

### Phase A: Deploy Immediately Using Your VM's Public IP
Connect to your Oracle VM via SSH and run:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git nimra-forklift && cd nimra-forklift && chmod +x deploy-oracle-vm.sh && sudo ./deploy-oracle-vm.sh
```

Once finished, open `http://YOUR_VM_PUBLIC_IP` in your browser (and enter `http://YOUR_VM_PUBLIC_IP` as the Server URL in your Android Admin APK).

### Phase B: Switch Later to Your Real `.com` Domain + Free HTTPS SSL
1. In your domain registrar's DNS settings (Cloudflare, GoDaddy, Namecheap, etc.), add an **A Record**:
   - Type: `A` | Name: `@` | Value: `YOUR_VM_PUBLIC_IP` | TTL: `Auto / 300s`
   - *(Optional)* Type: `A` | Name: `www` | Value: `YOUR_VM_PUBLIC_IP`
2. Wait 2–5 minutes for DNS to propagate, then SSH into your VM and re-run the same script with `--domain`:

```bash
cd ~/nimra-forklift && sudo ./deploy-oracle-vm.sh --domain yourdomain.com --email info@yourdomain.com
```

This automatically updates `.env` (`APP_URL` & `ALLOWED_ORIGIN`), updates Nginx for your `.com` domain, keeps all your existing MongoDB data intact, reloads PM2, and issues a free Let's Encrypt HTTPS SSL certificate with auto-renewal. Afterward, update the Server URL in your Android Admin APK to `https://yourdomain.com`.

### What `deploy-oracle-vm.sh` automatically sets up:
1. Installs **Node.js 20 LTS**, **Docker & Docker Compose**, **PM2**, and **Nginx**.
2. Generates strong random secrets (`MONGO_ROOT_PASS`, `SESSION_SECRET`, `ADMIN_PASSWORD`) in `.env` (`chmod 600`).
3. Starts **MongoDB 7** via `docker-compose.yml` bound strictly to `127.0.0.1:27017` (not exposed publicly) with persistent volume `nimra_mongo_data`, then auto-seeds fleet inventory on startup.
4. Builds the frontend + backend (`npm run build`) and starts the app under PM2 (`nimra-forklift`) with reboot persistence.
5. Configures **Nginx** on port `80` (and `443` SSL when `--domain` is provided) proxying to `127.0.0.1:3000`, and opens ports `80`/`443` in the VM's OS firewall (including Oracle Cloud `iptables`).

> **Oracle Cloud Console Step**: In your Oracle Cloud VCN **Security List**, ensure Ingress Rules allow **TCP 80** and **TCP 443** from `0.0.0.0/0`. Keep ports `3000` and `27017` closed.

To retrieve your auto-generated admin password after deployment:

```bash
grep ADMIN_PASSWORD .env
```

---

## 3. Offline Client Showcase Videos (`client-videos/`)

All client showcase video assets and the 60fps scrolling capture tool live offline in `client-videos/` (no video buttons appear anywhere on the website):

```bash
node client-videos/generate_videos.mjs
```
