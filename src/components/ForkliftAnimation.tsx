import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
}

export const ForkliftAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let isInViewport = true;
    let isTabVisible = typeof document === 'undefined' || document.visibilityState !== 'hidden';
    const startTime = performance.now();
    let lastFrameTime = startTime;
    let lastDrawTime = 0;
    const particles: Particle[] = [];

    const getEffectiveDpr = (widthCss: number) => {
      const raw = window.devicePixelRatio || 1;
      return Math.min(raw, widthCss < 640 ? 1.5 : 2);
    };

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = getEffectiveDpr(rect.width);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(canvas);

    const easeInOut = (t: number) => {
      const c = Math.max(0, Math.min(1, t));
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
    };

    const easeOutCubic = (t: number) => {
      const c = Math.max(0, Math.min(1, t));
      return 1 - Math.pow(1 - c, 3);
    };

    const easeInCubic = (t: number) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * c;
    };

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxLife: number,
      r: number,
      g: number,
      b: number,
      alpha: number
    ) => {
      if (particles.length >= 65) return;
      particles.push({ x, y, vx, vy, size, life: 0, maxLife, r, g, b, alpha });
    };

    const drawLuggedWheel = (
      wx: number,
      wy: number,
      radius: number,
      rot: number,
      lugsCount: number,
      treads = 14
    ) => {
      ctx.save();
      ctx.translate(wx, wy);

      // Rotating outer rubber treads
      ctx.save();
      ctx.rotate(rot);
      ctx.fillStyle = '#0f172a';
      for (let i = 0; i < treads; i++) {
        const a = (i * Math.PI * 2) / treads;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(radius - 2.2, -1.6, 3.1, 3.2);
        ctx.restore();
      }
      ctx.restore();

      // Main tire sidewall with rubber shading
      const tireGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, radius * 0.2, 0, 0, radius);
      tireGrad.addColorStop(0, '#334155');
      tireGrad.addColorStop(0.65, '#1e293b');
      tireGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = tireGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Sidewall groove ring
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating metallic rim + planetary hub
      ctx.rotate(rot);
      const rimR = radius * 0.57;
      const rimGrad = ctx.createLinearGradient(-rimR, -rimR, rimR, rimR);
      rimGrad.addColorStop(0, '#f8fafc');
      rimGrad.addColorStop(0.55, '#cbd5e1');
      rimGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rimR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Ventilation slots
      ctx.fillStyle = '#334155';
      for (let s = 0; s < 4; s++) {
        const sa = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * rimR * 0.66, Math.sin(sa) * rimR * 0.66, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planetary hub cap
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.23, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Lug bolts
      ctx.fillStyle = '#0f172a';
      for (let i = 0; i < lugsCount; i++) {
        const a = (i * Math.PI * 2) / lugsCount;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rimR * 0.65, Math.sin(a) * rimR * 0.65, Math.max(1.1, radius * 0.065), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStrobe = (x: number, y: number, phase: number, r = 5) => {
      const pulse = Math.pow((Math.sin(phase) + 1) / 2, 1.6);
      // Warm amber halo
      const halo = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2 + pulse * 5);
      halo.addColorStop(0, `rgba(251, 191, 36, ${0.55 + pulse * 0.4})`);
      halo.addColorStop(0.5, `rgba(245, 158, 11, ${0.18 + pulse * 0.2})`);
      halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();

      // Housing
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - r * 0.6, y + 1, r * 1.2, 3);
      ctx.fillStyle = pulse > 0.55 ? '#fef08a' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.55, Math.PI, 0);
      ctx.lineTo(x + r * 0.55, y + 1.5);
      ctx.lineTo(x - r * 0.55, y + 1.5);
      ctx.closePath();
      ctx.fill();
    };

    const renderFrame = (now: number) => {
      if (!isInViewport || !isTabVisible) {
        animationFrameId = 0;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w === 0 || h === 0) {
        if (!prefersReducedMotion) animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }

      // On narrow mobile screens, pace to ~33fps to preserve main-thread budget for touch/LCP
      if (!prefersReducedMotion && w < 640 && lastDrawTime > 0 && now - lastDrawTime < 28) {
        animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const elapsed = prefersReducedMotion ? 9.1 : (now - startTime) / 1000;
      const cycleDuration = 27.0;
      const t = elapsed % cycleDuration;

      const dpr = getEffectiveDpr(w);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      // Virtual Coordinate System (860 x 450)
      const scale = Math.min(w / 860, h / 450);
      const offsetX = (w - 860 * scale) / 2;
      const offsetY = (h - 450 * scale) / 2;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      const groundY = 402;
      const bay1X = 186;
      const bay2X = 368;
      const bay2DeckY = 332;
      const pivotX = 562;
      const pivotY = 268;

      // ================= SYNCHRONIZED KINEMATICS =================
      let forkliftX = 36;
      let forkHeight = 24;
      let mastTilt = 0;
      let forkliftWheelRot = 0;
      let forkliftSquat = 0;
      let operatorArmAngle = 0;
      let headlightBoost = 0.45;
      let reverseLightOn = false;

      let crateX = bay1X;
      let crateY = groundY - 7;
      let crateAngle = 0;
      let crateOpacity = 1;
      let slingsAttached = false;
      let slingTension = 0;

      let boomTipX = bay1X;
      let boomTipY = 122;
      let hookX = bay1X;
      let hookY = 204;
      let pendularSway = 0;
      let deckCompression = 0;
      let pulleyRot = 0;
      let lmiLoadFactor = 0.08;
      let truckX = 900;
      let truckVisible = false;

      if (t < 2.2) {
        // Phase 1: Forklift transports 7,500 KG equipment unit into Bay 1
        const p = easeInOut(t / 2.2);
        forkliftX = 36 + p * 68;
        forkliftWheelRot = p * 4.4;
        forkHeight = 25 - p * 18;
        mastTilt = -0.045 * (1 - p);
        forkliftSquat = 1.6 * (1 - p * 0.4);
        operatorArmAngle = Math.sin(p * Math.PI) * 0.25;
        headlightBoost = 0.9;
        crateX = forkliftX + 82;
        crateY = groundY - forkHeight;
        crateOpacity = Math.min(1, t / 0.42);
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 202;

        if (!prefersReducedMotion && Math.random() < dt * 20) {
          spawnParticle(
            forkliftX + 12,
            groundY - 56,
            -26 - Math.random() * 18,
            -34 - Math.random() * 18,
            3 + Math.random() * 3.5,
            0.75 + Math.random() * 0.35,
            95,
            105,
            120,
            0.32
          );
        }
      } else if (t < 3.6) {
        // Phase 2: Forklift tilts mast slightly & reverses clear; 10T Crane lowers hook
        const p = easeInOut((t - 2.2) / 1.4);
        forkliftX = 104 - p * 68;
        forkliftWheelRot = (1 - p) * 4.4;
        forkHeight = 7 + p * 17;
        mastTilt = 0.035 * Math.sin(p * Math.PI);
        reverseLightOn = true;
        operatorArmAngle = -0.2 * Math.sin(p * Math.PI);
        crateX = bay1X;
        crateY = groundY - 7;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 202 + p * 124;
        pulleyRot = p * 5.2;
        if (p > 0.7) {
          slingsAttached = true;
          slingTension = (p - 0.7) / 0.3;
        }
        if (!prefersReducedMotion && Math.random() < dt * 14) {
          spawnParticle(
            forkliftX + 12,
            groundY - 56,
            18 + Math.random() * 14,
            -28 - Math.random() * 16,
            2.8 + Math.random() * 2.5,
            0.6,
            100,
            110,
            125,
            0.25
          );
        }
      } else if (t < 4.4) {
        // Phase 3: Slings engage & tension builds before liftoff
        const p = (t - 3.6) / 0.8;
        forkliftX = 36;
        crateX = bay1X;
        crateY = groundY - 7;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 326 - easeOutCubic(p) * 5;
        slingsAttached = true;
        slingTension = 1;
        pulleyRot = 5.2 + p * 0.5;
        lmiLoadFactor = 0.25 + p * 0.5;
      } else if (t < 7.4) {
        // Phase 4: Smooth Vertical Crane Hoist from Bay 1
        const p = easeInOut((t - 4.4) / 3.0);
        forkliftX = 36;
        slingsAttached = true;
        slingTension = 1;
        lmiLoadFactor = 0.75;
        boomTipX = bay1X;
        boomTipY = 122 - p * 15;
        const osc = Math.sin((t - 4.4) * 6.8) * (1 - p) * 1.4;
        crateX = bay1X + Math.sin((t - 4.4) * 5.0) * (1 - p) * 1.3;
        crateY = 395 - p * 167;
        crateAngle = Math.sin((t - 4.4) * 5.2) * (1 - p) * 0.015;
        hookX = crateX;
        hookY = crateY - 71 + osc;
        pulleyRot = 5.7 + p * 8.6;

        if (!prefersReducedMotion && Math.random() < dt * 12) {
          spawnParticle(
            642,
            274,
            -12 - Math.random() * 14,
            -38 - Math.random() * 16,
            3.5 + Math.random() * 3,
            0.85,
            90,
            102,
            118,
            0.26
          );
        }
      } else if (t < 11.2) {
        // Phase 5: Controlled Boom Extension & Transfer Arc to Bay 2 Mezzanine
        const p = easeInOut((t - 7.4) / 3.8);
        forkliftX = 36;
        slingsAttached = true;
        slingTension = 1;
        lmiLoadFactor = 0.78 - p * 0.14;
        boomTipX = bay1X + p * (bay2X - bay1X);
        boomTipY = 107 + Math.sin(p * Math.PI) * 8;
        pendularSway = Math.sin((t - 7.4) * 3.2) * Math.sin(p * Math.PI) * 5.8;
        crateX = boomTipX + pendularSway;
        crateY = 228 - Math.sin(p * Math.PI) * 15;
        crateAngle = pendularSway * 0.0045;
        hookX = boomTipX + pendularSway * 0.75;
        hookY = crateY - 71;
        pulleyRot = 14.3;
      } else if (t < 13.8) {
        // Phase 6: Precision Lowering onto Bay 2 Elastomer Landing Pads
        const p = easeInOut((t - 11.2) / 2.6);
        forkliftX = 36;
        boomTipX = bay2X;
        boomTipY = 107;
        pendularSway = Math.sin((t - 11.2) * 4.2) * (1 - p) * 1.8;
        crateX = bay2X;
        crateY = 228 + p * (bay2DeckY - 228);
        crateAngle = pendularSway * 0.003;
        hookX = bay2X + pendularSway * 0.4;
        hookY = crateY - 71;
        slingsAttached = true;
        slingTension = p > 0.84 ? 1 - (p - 0.84) / 0.16 : 1;
        lmiLoadFactor = p > 0.84 ? 0.64 * (1 - (p - 0.84) / 0.16) : 0.64;
        pulleyRot = 14.3 - p * 6.8;

        if (p > 0.84) {
          deckCompression = ((p - 0.84) / 0.16) * 2.8;
          crateY += deckCompression;

          if (!prefersReducedMotion && Math.random() < dt * 26) {
            spawnParticle(
              bay2X + (Math.random() - 0.5) * 65,
              bay2DeckY + 1,
              (Math.random() - 0.5) * 52,
              -14 - Math.random() * 20,
              3 + Math.random() * 4.5,
              0.55,
              180,
              190,
              205,
              0.38
            );
          }
        }
      } else if (t < 15.2) {
        // Phase 7: Crane releases the load and returns its hook to a safe height.
        const p = easeInOut((t - 13.8) / 1.4);
        forkliftX = 36;
        crateX = bay2X;
        crateY = bay2DeckY + 2.8 * (1 - Math.min(1, p * 2.2));
        deckCompression = 2.8 * (1 - Math.min(1, p * 2.2));
        boomTipX = bay2X - p * (bay2X - bay1X);
        boomTipY = 107 + p * 15;
        hookX = boomTipX;
        hookY = 261 - p * 105;
        pulleyRot = 7.5 - p * 7.5;
        slingsAttached = false;
        lmiLoadFactor = 0.12;

      } else if (t < 17.6) {
        // Phase 8: Flatbed truck enters the yard and parks beside the crane.
        const p = easeInOut((t - 15.2) / 2.4);
        truckVisible = true;
        truckX = 900 - p * 290;
        forkliftX = 36;
        crateX = bay2X;
        crateY = bay2DeckY;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 156;
        lmiLoadFactor = 0.08;

      } else if (t < 19.0) {
        // Phase 9: Crane hook lowers and connects to the staged equipment.
        const p = easeInOut((t - 17.6) / 1.4);
        truckVisible = true;
        truckX = 610;
        forkliftX = 36;
        crateX = bay2X;
        crateY = bay2DeckY;
        boomTipX = bay2X;
        boomTipY = 107;
        hookX = bay2X;
        hookY = 156 + p * 105;
        slingsAttached = p > 0.72;
        slingTension = p > 0.72 ? (p - 0.72) / 0.28 : 0;
        lmiLoadFactor = 0.18 + p * 0.42;

      } else if (t < 21.8) {
        // Phase 10: Crane lifts the load and transfers it over the flatbed.
        const p = easeInOut((t - 19.0) / 2.8);
        truckVisible = true;
        truckX = 610;
        forkliftX = 36;
        slingsAttached = true;
        slingTension = 1;
        crateX = bay2X + p * 310;
        crateY = bay2DeckY - p * 20;
        crateAngle = Math.sin(p * Math.PI) * 0.012;
        boomTipX = bay2X + p * 310;
        boomTipY = 107 - p * 12;
        hookX = crateX;
        hookY = crateY - 71;
        lmiLoadFactor = 0.6;

      } else if (t < 23.4) {
        // Phase 11: Slow, controlled lowering onto the truck's flatbed.
        const p = easeInOut((t - 21.8) / 1.6);
        truckVisible = true;
        truckX = 610;
        forkliftX = 36;
        slingsAttached = true;
        slingTension = 1 - p * 0.18;
        crateX = 690;
        crateY = 208 + p * 104;
        crateAngle = 0;
        boomTipX = 690;
        boomTipY = 95;
        hookX = 690;
        hookY = crateY - 71;
        lmiLoadFactor = 0.6 * (1 - p * 0.35);

      } else if (t < 24.4) {
        // Phase 12: Slings detach; the load remains secured on the truck.
        const p = easeInOut((t - 23.4) / 1.0);
        truckVisible = true;
        truckX = 610;
        forkliftX = 36;
        crateX = 690;
        crateY = 312;
        crateAngle = 0;
        boomTipX = 690 - p * 70;
        boomTipY = 95 + p * 25;
        hookX = boomTipX;
        hookY = 241 - p * 65;
        slingsAttached = p < 0.25;
        slingTension = Math.max(0, 1 - p * 4);
        lmiLoadFactor = 0.12;

      } else {
        // Phase 13: Loaded truck accelerates away and exits the website scene.
        const p = easeInCubic((t - 24.4) / 2.6);
        truckVisible = true;
        truckX = 610 + p * 420;
        forkliftX = 36;
        crateX = truckX + 80;
        crateY = 312;
        crateAngle = 0;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 156;
        slingsAttached = false;
        slingTension = 0;
        lmiLoadFactor = 0.08;
        if (t > 26.35) crateOpacity = Math.max(0, (27.0 - t) / 0.65);
      }

      // Fine engine vibration and chassis settling add life without exaggerated movement.
      if (!prefersReducedMotion) {
        forkliftSquat += Math.sin(elapsed * 19) * 0.22;
      }

      // ================= 1. SEAMLESS PERSPECTIVE INDUSTRIAL YARD FLOOR =================
      const apronGrad = ctx.createLinearGradient(0, groundY - 6, 0, groundY + 34);
      apronGrad.addColorStop(0, 'rgba(226, 232, 240, 0.45)');
      apronGrad.addColorStop(0.45, 'rgba(241, 245, 249, 0.25)');
      apronGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(45, groundY);
      ctx.lineTo(815, groundY);
      ctx.lineTo(845, groundY + 32);
      ctx.lineTo(15, groundY + 32);
      ctx.closePath();
      ctx.fillStyle = apronGrad;
      ctx.fill();
      ctx.restore();

      // Seamless horizon slab seam line
      const groundLine = ctx.createLinearGradient(20, groundY, 840, groundY);
      groundLine.addColorStop(0, 'rgba(148, 163, 184, 0)');
      groundLine.addColorStop(0.08, 'rgba(100, 116, 139, 0.45)');
      groundLine.addColorStop(0.92, 'rgba(100, 116, 139, 0.45)');
      groundLine.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.strokeStyle = groundLine;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, groundY);
      ctx.lineTo(840, groundY);
      ctx.stroke();

      // Subtle painted safety bay floor markings
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.fillRect(bay1X - 58, groundY + 4, 116, 2.5);
      ctx.fillRect(bay2X - 72, groundY + 4, 144, 2.5);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.55)';
      ctx.font = '700 6.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BAY 01 · STAGE', bay1X, groundY + 15);
      ctx.fillText('BAY 02 · DECK', bay2X, groundY + 15);

      // Ambient contact shadows
      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.beginPath();
      ctx.ellipse(610, groundY + 1, 186, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.beginPath();
      ctx.ellipse(forkliftX + 36, groundY + 1, 56, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // ================= 2. BAY 1: HARDWOOD DUNNAGE STAGING TABLE =================
      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.beginPath();
      ctx.ellipse(bay1X, groundY + 1, 48, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      [bay1X - 44, bay1X + 22].forEach((dx) => {
        const woodGrad = ctx.createLinearGradient(dx, groundY - 8, dx, groundY);
        woodGrad.addColorStop(0, '#b45309');
        woodGrad.addColorStop(0.5, '#92400e');
        woodGrad.addColorStop(1, '#451a03');
        ctx.fillStyle = woodGrad;
        ctx.fillRect(dx, groundY - 8, 22, 8);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1;
        ctx.strokeRect(dx, groundY - 8, 22, 8);
      });

      // ================= 3. BAY 2: RIVETED STEEL MEZZANINE PLATFORM =================
      const deckY = bay2DeckY + deckCompression;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.beginPath();
      ctx.ellipse(bay2X, groundY + 1, 88, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Back safety guardrail
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bay2X - 73, deckY);
      ctx.lineTo(bay2X - 73, deckY - 22);
      ctx.lineTo(bay2X + 73, deckY - 22);
      ctx.lineTo(bay2X + 73, deckY);
      ctx.moveTo(bay2X - 73, deckY - 11);
      ctx.lineTo(bay2X + 73, deckY - 11);
      ctx.moveTo(bay2X, deckY);
      ctx.lineTo(bay2X, deckY - 22);
      ctx.stroke();

      // Heavy structural I-Beam Columns & Gusset Plates
      ctx.fillStyle = '#334155';
      ctx.fillRect(bay2X - 66, deckY + 12, 11, groundY - (deckY + 12));
      ctx.fillRect(bay2X + 55, deckY + 12, 11, groundY - (deckY + 12));
      // I-beam flanges
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bay2X - 62, deckY + 12, 3, groundY - (deckY + 12));
      ctx.fillRect(bay2X + 59, deckY + 12, 3, groundY - (deckY + 12));
      // Bolted anchor base plates
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bay2X - 73, groundY - 4, 25, 4);
      ctx.fillRect(bay2X + 48, groundY - 4, 25, 4);

      // Diagonal truss X-bracing
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(bay2X - 58, deckY + 14);
      ctx.lineTo(bay2X + 58, groundY - 6);
      ctx.moveTo(bay2X + 58, deckY + 14);
      ctx.lineTo(bay2X - 58, groundY - 6);
      ctx.stroke();

      // Gusset plate rivets
      ctx.fillStyle = '#64748b';
      [
        [bay2X - 58, deckY + 15],
        [bay2X + 58, deckY + 15],
        [bay2X, (deckY + 14 + groundY - 6) / 2]
      ].forEach(([gx, gy]) => {
        ctx.beginPath();
        ctx.arc(gx, gy, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Steel Deck Fascia & Hazard Trim
      const deckGrad = ctx.createLinearGradient(bay2X - 78, deckY, bay2X - 78, deckY + 14);
      deckGrad.addColorStop(0, '#334155');
      deckGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = deckGrad;
      ctx.fillRect(bay2X - 78, deckY, 156, 14);

      // Vulcanized Elastomer Pads
      ctx.fillStyle = '#090d16';
      ctx.fillRect(bay2X - 46, deckY - 3 + deckCompression * 0.3, 24, 3);
      ctx.fillRect(bay2X + 22, deckY - 3 + deckCompression * 0.3, 24, 3);

      // High-Vis Hazard Stripes
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bay2X - 78, deckY + 3.5, 156, 5);
      ctx.fillStyle = '#0f172a';
      for (let s = 0; s < 9; s++) {
        ctx.fillRect(bay2X - 72 + s * 17, deckY + 3.5, 7, 5);
      }

      // ================= 4. DIESEL FORKLIFT (FORKLIFT · Nimra Yousif) =================
      ctx.save();
      ctx.translate(forkliftX, groundY + forkliftSquat);

      // LED Headlight Beam Cone
      const flBeamGrad = ctx.createLinearGradient(60, -40, 155, -20);
      flBeamGrad.addColorStop(0, `rgba(254, 240, 138, ${0.22 * headlightBoost})`);
      flBeamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = flBeamGrad;
      ctx.beginPath();
      ctx.moveTo(62, -42);
      ctx.lineTo(155, -56);
      ctx.lineTo(155, -10);
      ctx.closePath();
      ctx.fill();

      // Articulated Hydraulic Mast-Tilt Cylinder (links chassis cowl to mast)
      const mastPivotX = 59;
      const mastPivotY = -18;
      const mastAttachLocalY = -36;
      const mastAttachX = mastPivotX - Math.sin(mastTilt) * mastAttachLocalY;
      const mastAttachY = mastPivotY + Math.cos(mastTilt) * mastAttachLocalY;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(42, -35);
      ctx.lineTo((42 + mastAttachX) * 0.55, (-35 + mastAttachY) * 0.55);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo((42 + mastAttachX) * 0.55, (-35 + mastAttachY) * 0.55);
      ctx.lineTo(mastAttachX, mastAttachY);
      ctx.stroke();

      // Tilting Duplex Hydraulic Mast, Lift Chains & Tines
      ctx.save();
      ctx.translate(mastPivotX, mastPivotY);
      ctx.rotate(mastTilt);

      // Outer I-Mast Channel
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -108, 6.5, 108);
      // Inner Stage Channel
      ctx.fillStyle = '#334155';
      ctx.fillRect(6.5, -118, 4.5, 114);
      // Chrome Hydraulic Lift Ram
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(2.2, -96, 2.5, 92);
      // Steel Roller Chain & Hydraulic Hose Loop
      ctx.strokeStyle = '#475569';
      ctx.setLineDash([2, 1.5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(4.5, -108);
      ctx.lineTo(4.5, -(forkHeight - 18) - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top Brass Mast Sheave
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(4, -108, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(4, -108, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Moving Fork Carriage & Forged Tapered Tines
      const carriageLocalY = -(forkHeight - 18);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6, carriageLocalY - 28, 6, 28);
      // Load backrest grid bars
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(7, carriageLocalY - 22);
      ctx.lineTo(12, carriageLocalY - 22);
      ctx.moveTo(7, carriageLocalY - 14);
      ctx.lineTo(12, carriageLocalY - 14);
      ctx.stroke();

      // Forged Steel Tine (tapered tip)
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(11, carriageLocalY - 4.8);
      ctx.lineTo(59, carriageLocalY - 3.6);
      ctx.lineTo(59, carriageLocalY - 1.2);
      ctx.lineTo(11, carriageLocalY);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(11, carriageLocalY - 14, 4, 14);

      ctx.restore();

      // Vertical Diesel Exhaust Stack
      ctx.fillStyle = '#334155';
      ctx.fillRect(10, -56, 4, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(9, -58, 6, 3);

      // Sculpted Crimson Body & Cast Counterweight
      const flGrad = ctx.createLinearGradient(0, -56, 60, -14);
      flGrad.addColorStop(0, '#dc2626');
      flGrad.addColorStop(0.45, '#a9212a');
      flGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = flGrad;
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(59, -14);
      ctx.lineTo(59, -43);
      ctx.lineTo(38, -46);
      ctx.lineTo(14, -46);
      ctx.quadraticCurveTo(-5, -46, -3, -24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Cast Iron Rear Counterweight + Engine Radiator Louvers
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-2, -24);
      ctx.lineTo(16, -24);
      ctx.lineTo(16, -14);
      ctx.lineTo(3, -14);
      ctx.closePath();
      ctx.fill();
      // Cooling grille slots
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      for (let v = 0; v < 4; v++) {
        ctx.beginPath();
        ctx.moveTo(4, -40 + v * 3.5);
        ctx.lineTo(12, -40 + v * 3.5);
        ctx.stroke();
      }

      // Rear Tail / Reverse Indicator Lights
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-2, -34, 3, 5);
      if (reverseLightOn) {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-2, -29, 3, 4);
      }

      // Official Side Brand Plate
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(14, -41, 41, 15.5);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 0.7;
      ctx.strokeRect(14, -41, 41, 15.5);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 6.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FORKLIFT', 34.5, -33.8);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 4.8px sans-serif';
      ctx.fillText('Nimra Yousif', 34.5, -27.5);

      // Front Work LED Lamp on Mast Cowl
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(58, -44, 3.5, 4.5);

      // ROPS Steel Overhead Guard Cage
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(16, -46);
      ctx.lineTo(20, -87);
      ctx.lineTo(50, -87);
      ctx.lineTo(56, -43);
      ctx.stroke();
      // Roof guard crossbars
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, -89);
      ctx.lineTo(48, -89);
      ctx.stroke();

      // Operator inside Cab (High-Vis Vest, Helmet & Animated Lever Arm)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(23, -64, 5, 18); // seat backrest
      ctx.fillStyle = '#eab308';
      ctx.fillRect(27, -68, 12, 17); // high-vis jacket
      // Reflective stripe
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(27, -61, 12, 2.5);
      // Head + Helmet
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(33, -73, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(33, -75, 5.2, Math.PI, 0);
      ctx.fill();
      // Animated Arm operating hydraulic valve lever
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(35, -64);
      ctx.lineTo(44, -57 + operatorArmAngle * 10);
      ctx.stroke();
      // Steering column & wheel
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(49, -47);
      ctx.lineTo(43, -63);
      ctx.moveTo(39, -64);
      ctx.lineTo(47, -62);
      ctx.stroke();

      // Flashing Roof Strobe
      drawStrobe(34, -92, elapsed * 9.5, 5);

      // Drive & Steer Lugged Wheels
      drawLuggedWheel(51, -13, 13.5, forkliftWheelRot, 6, 12);
      drawLuggedWheel(12, -10.5, 10.5, forkliftWheelRot * 1.28, 5, 10);

      ctx.restore();

      // ================= 5. ALL-TERRAIN 10T COMPACT MOBILE CRANE =================
      // Hydraulic Outrigger Beams & Timber Pads
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(482, 368);
      ctx.lineTo(446, 397);
      ctx.moveTo(726, 368);
      ctx.lineTo(766, 397);
      ctx.stroke();
      // Chrome vertical jack cylinder
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(443, 389, 6, 9);
      ctx.fillRect(763, 389, 6, 9);
      // Laminated timber spreader pads
      ctx.fillStyle = '#78350f';
      ctx.fillRect(431, 397, 30, 5);
      ctx.fillRect(751, 397, 30, 5);

      // Multi-Axle Carrier Frame + Side Lockers
      const chassisGrad = ctx.createLinearGradient(470, 346, 745, 386);
      chassisGrad.addColorStop(0, '#334155');
      chassisGrad.addColorStop(0.5, '#1e293b');
      chassisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = chassisGrad;
      ctx.fillRect(470, 346, 274, 35);

      // Aluminum deck fender strip & side toolbox detail
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(472, 346, 212, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(574, 354, 24, 15);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(574, 354, 24, 15);

      // High-Vis Hazard Skirt
      ctx.fillStyle = '#eab308';
      ctx.fillRect(474, 358, 92, 7.5);
      ctx.fillRect(606, 358, 130, 7.5);
      ctx.fillStyle = '#0f172a';
      for (let h = 0; h < 5; h++) ctx.fillRect(478 + h * 18, 358, 7, 7.5);
      for (let h = 0; h < 7; h++) ctx.fillRect(610 + h * 18, 358, 7, 7.5);

      // Front Carrier Cab
      const cabGrad = ctx.createLinearGradient(686, 298, 748, 376);
      cabGrad.addColorStop(0, '#dc2626');
      cabGrad.addColorStop(0.55, '#a9212a');
      cabGrad.addColorStop(1, '#6b1117');
      ctx.fillStyle = cabGrad;
      ctx.beginPath();
      ctx.moveTo(686, 348);
      ctx.lineTo(738, 348);
      ctx.quadraticCurveTo(748, 348, 748, 338);
      ctx.lineTo(748, 312);
      ctx.quadraticCurveTo(748, 299, 734, 299);
      ctx.lineTo(686, 299);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Carrier Windshield Glass with specular glint
      const glassGrad = ctx.createLinearGradient(708, 304, 742, 336);
      glassGrad.addColorStop(0, '#e0f2fe');
      glassGrad.addColorStop(0.6, '#7dd3fc');
      glassGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(708, 304, 34, 29);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(708, 304, 34, 29);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(713, 330);
      ctx.lineTo(726, 307);
      ctx.stroke();
      // Side mirror & cab door handle
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(745, 310, 4, 12);
      ctx.fillRect(692, 328, 7, 2.5);

      // LED Headlights & Steel Front Bumper
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(742, 338, 6, 9);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(739, 356, 11, 16);

      // Dual Rooftop Amber Strobes
      drawStrobe(699, 296, elapsed * 8.8, 5);
      drawStrobe(730, 296, elapsed * 8.8 + 1.2, 5);

      // 4 All-Terrain Lugged Carrier Axles
      [494, 554, 614, 674].forEach((cx) => {
        drawLuggedWheel(cx, 388, 21.5, 0, 6, 14);
      });

      // ================= 6. CRANE TURRET, 10T SPEC COUNTERWEIGHT & LUFFING PISTON =================
      // Turntable Slew Bearing Gear Ring
      ctx.fillStyle = '#334155';
      ctx.fillRect(520, 334, 94, 12);
      ctx.fillStyle = '#0f172a';
      for (let gt = 0; gt < 13; gt++) {
        ctx.fillRect(523 + gt * 7, 338, 3.5, 4);
      }

      // Upper Turret Housing
      const turretGrad = ctx.createLinearGradient(534, 272, 608, 334);
      turretGrad.addColorStop(0, '#dc2626');
      turretGrad.addColorStop(0.55, '#a9212a');
      turretGrad.addColorStop(1, '#580f15');
      ctx.fillStyle = turretGrad;
      ctx.fillRect(538, 276, 58, 58);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(538, 276, 58, 58);

      // 10T SPEC Counterweight Block + Exhaust Pipe
      ctx.fillStyle = '#334155';
      ctx.fillRect(639, 265, 5, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(596, 272, 50, 62);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(596, 272, 50, 62);
      // Hazard stripe bottom counterweight edge
      ctx.fillStyle = '#eab308';
      ctx.fillRect(597, 326, 48, 6);
      ctx.fillStyle = '#0f172a';
      for (let cs = 0; cs < 4; cs++) ctx.fillRect(601 + cs * 12, 326, 6, 6);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('10T SPEC', 621, 303);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 4.8px sans-serif';
      ctx.fillText('CERTIFIED UAE', 621, 313);

      // Panoramic Crane Operator Cab + Illuminated Green LMI Console
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(522, 266, 34, 52);
      const craneCabGlass = ctx.createLinearGradient(525, 270, 553, 314);
      craneCabGlass.addColorStop(0, '#e0f2fe');
      craneCabGlass.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = craneCabGlass;
      ctx.fillRect(525, 270, 28, 44);
      // Crane operator silhouette + green LMI gauge bar
      ctx.fillStyle = '#eab308';
      ctx.fillRect(536, 290, 10, 14);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(541, 286, 4, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(526, 297, 8, 12);
      ctx.fillStyle = lmiLoadFactor > 0.72 ? '#f59e0b' : '#22c55e';
      ctx.fillRect(527.5, 299 + (1 - lmiLoadFactor) * 7, 5, Math.max(2, lmiLoadFactor * 8));

      // Boom Geometry Calculations
      const boomAngle = Math.atan2(boomTipY - pivotY, boomTipX - pivotX);
      const boomLength = Math.hypot(boomTipX - pivotX, boomTipY - pivotY);

      // Articulated Hydraulic Luffing Piston
      const cylBaseX = 536;
      const cylBaseY = 316;
      const attachDist = Math.min(boomLength * 0.36, 134);
      const attachX = pivotX + Math.cos(boomAngle) * attachDist;
      const attachY = pivotY + Math.sin(boomAngle) * attachDist + 10;
      const midCylX = cylBaseX + (attachX - cylBaseX) * 0.56;
      const midCylY = cylBaseY + (attachY - cylBaseY) * 0.56;

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cylBaseX, cylBaseY);
      ctx.lineTo(midCylX, midCylY);
      ctx.stroke();

      const rodGrad = ctx.createLinearGradient(midCylX, midCylY - 4, attachX, attachY + 4);
      rodGrad.addColorStop(0, '#f8fafc');
      rodGrad.addColorStop(1, '#cbd5e1');
      ctx.strokeStyle = rodGrad;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(midCylX, midCylY);
      ctx.lineTo(attachX, attachY);
      ctx.stroke();

      // ================= 7. 3-STAGE TELESCOPIC BOOM & BRAND PLATE =================
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(boomAngle);

      // Base Boom Stage (Crimson Red Enamel)
      const baseBoomGrad = ctx.createLinearGradient(0, -17, 0, 17);
      baseBoomGrad.addColorStop(0, '#fca5a5');
      baseBoomGrad.addColorStop(0.2, '#dc2626');
      baseBoomGrad.addColorStop(0.65, '#a9212a');
      baseBoomGrad.addColorStop(1, '#4c0519');
      ctx.fillStyle = baseBoomGrad;
      ctx.fillRect(0, -16, boomLength * 0.56, 32);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(0, -16, boomLength * 0.56, 32);
      // Bronze wear pads at stage collar
      ctx.fillStyle = '#d97706';
      ctx.fillRect(boomLength * 0.56 - 4, -15, 4, 4);
      ctx.fillRect(boomLength * 0.56 - 4, 11, 4, 4);

      // Official FORKLIFT · Nimra Yousif Brand Plate
      ctx.save();
      ctx.translate(boomLength * 0.28, 0);
      ctx.rotate(Math.PI);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-72, -12, 144, 24);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-72, -12, 144, 24);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FORKLIFT · رافعات شوكية', 0, -1.5);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 8px sans-serif';
      ctx.fillText('Nimra Yousif · نمرة يوسف', 0, 8.5);
      ctx.restore();

      // Telescopic Stage 2
      ctx.fillStyle = '#334155';
      ctx.fillRect(boomLength * 0.55, -11.5, boomLength * 0.24, 23);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(boomLength * 0.55, -11.5, boomLength * 0.24, 23);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(boomLength * 0.79 - 3, -10.5, 3, 3.5);
      ctx.fillRect(boomLength * 0.79 - 3, 7, 3, 3.5);

      // Telescopic Stage 3 (Alloy Tip)
      const headBoomGrad = ctx.createLinearGradient(0, -8, 0, 8);
      headBoomGrad.addColorStop(0, '#ffffff');
      headBoomGrad.addColorStop(0.5, '#cbd5e1');
      headBoomGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = headBoomGrad;
      ctx.fillRect(boomLength * 0.78, -8, boomLength * 0.22, 16);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(boomLength * 0.78, -8, boomLength * 0.22, 16);

      // Hydraulic Cable Reel Hose Catenary
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(15, 16);
      ctx.quadraticCurveTo(boomLength * 0.36, 28, boomLength * 0.76, 12);
      ctx.stroke();

      // Rotating Multi-Sheave Boom Head Pulley
      ctx.save();
      ctx.translate(boomLength, 0);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(pulleyRot);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6.5, 0);
      ctx.lineTo(6.5, 0);
      ctx.moveTo(0, -6.5);
      ctx.lineTo(0, 6.5);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Boom Head Aircraft Strobe
      drawStrobe(boomLength - 8, -14, elapsed * 8.2, 4.5);

      ctx.restore();

      // ================= 8. 4-PART WIRE ROPE REEVING, HOOK BLOCK & SLINGS =================
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      [-4.5, -1.5, 1.5, 4.5].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(boomTipX + offset * 0.8, boomTipY + 4);
        ctx.lineTo(hookX + offset * 0.9, hookY - 14);
        ctx.stroke();
      });

      // High-Vis 10T Snatch Hook Block
      ctx.fillStyle = '#eab308';
      ctx.fillRect(hookX - 11.5, hookY - 14, 23, 21);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hookX - 11.5, hookY - 14, 5.5, 21);
      ctx.fillRect(hookX + 6, hookY - 14, 5.5, 21);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(hookX - 11.5, hookY - 14, 23, 21);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(hookX, hookY - 3.5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Forged Safety Swivel Hook + Latch
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hookX, hookY + 7);
      ctx.lineTo(hookX, hookY + 15);
      ctx.bezierCurveTo(hookX + 10, hookY + 21, hookX - 8, hookY + 30, hookX - 5, hookY + 21);
      ctx.stroke();
      // Safety latch bar
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hookX + 1, hookY + 15);
      ctx.lineTo(hookX - 4.5, hookY + 21);
      ctx.stroke();

      // 4-Leg Heavy Wire Slings & Shackles
      if (slingsAttached && slingTension > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, slingTension);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.7;
        const slackDrop = (1 - slingTension) * 6;
        [-49, -19, 19, 49].forEach((lugX) => {
          const tx = crateX + lugX * Math.cos(crateAngle) + 46 * Math.sin(crateAngle);
          const ty = crateY - 46 * Math.cos(crateAngle) + lugX * Math.sin(crateAngle);
          ctx.beginPath();
          ctx.moveTo(hookX, hookY + 21);
          ctx.quadraticCurveTo((hookX + tx) / 2, (hookY + 21 + ty) / 2 + slackDrop, tx, ty);
          ctx.stroke();

          // Red lifting shackle pin
          ctx.fillStyle = '#a9212a';
          ctx.beginPath();
          ctx.arc(tx, ty - 1, 2.3, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // ================= 9.5 FLATBED TRANSPORT TRUCK =================
      if (truckVisible && truckX < 1050) {
        ctx.save();
        ctx.translate(truckX, 0);

        // Chassis and long flatbed
        const truckBody = ctx.createLinearGradient(0, 302, 0, 355);
        truckBody.addColorStop(0, '#64748b');
        truckBody.addColorStop(0.45, '#334155');
        truckBody.addColorStop(1, '#0f172a');
        ctx.fillStyle = truckBody;
        ctx.fillRect(0, 320, 222, 27);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, 320, 222, 27);

        // Flatbed deck with metal rails and tie-down points
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(3, 313, 150, 7);
        ctx.fillStyle = '#475569';
        ctx.fillRect(7, 310, 142, 3);
        ctx.fillStyle = '#f59e0b';
        for (let k = 0; k < 7; k++) ctx.fillRect(14 + k * 20, 313, 2.5, 7);

        // Rear headboard and side restraints
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 292, 7, 28);
        ctx.fillRect(146, 304, 4, 16);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 308);
        ctx.lineTo(144, 308);
        ctx.stroke();

        // Tractor cab at the front of the flatbed
        const truckCab = ctx.createLinearGradient(158, 270, 220, 321);
        truckCab.addColorStop(0, '#fbbf24');
        truckCab.addColorStop(0.5, '#d97706');
        truckCab.addColorStop(1, '#92400e');
        ctx.fillStyle = truckCab;
        ctx.beginPath();
        ctx.moveTo(154, 319);
        ctx.lineTo(154, 285);
        ctx.quadraticCurveTo(154, 276, 166, 276);
        ctx.lineTo(202, 276);
        ctx.quadraticCurveTo(218, 278, 220, 294);
        ctx.lineTo(220, 319);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Windshield and side window
        const truckGlass = ctx.createLinearGradient(165, 280, 211, 311);
        truckGlass.addColorStop(0, '#e0f2fe');
        truckGlass.addColorStop(1, '#0284c7');
        ctx.fillStyle = truckGlass;
        ctx.fillRect(166, 282, 43, 25);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(166, 282, 43, 25);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(171, 303);
        ctx.lineTo(184, 284);
        ctx.stroke();

        // Front bumper, lamps and mirrors
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(215, 315, 10, 7);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(216, 307, 5, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(209, 278, 12, 3);
        ctx.fillRect(157, 288, 5, 3);

        // Truck wheels with rotating treads
        const truckWheelRotation = t > 24.4 ? (t - 24.4) * 7 : (t > 15.2 && t < 17.6 ? (17.6 - t) * 2 : 0);
        drawLuggedWheel(38, 350, 13, truckWheelRotation, 6, 12);
        drawLuggedWheel(126, 350, 13, truckWheelRotation, 6, 12);
        drawLuggedWheel(193, 350, 13, truckWheelRotation, 6, 12);

        // Branding on the truck door
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(168, 292, 36, 10);
        ctx.fillStyle = '#fff';
        ctx.font = '900 5.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FORKLIFT', 186, 299);
        ctx.restore();
      }

      // ================= 9. 3D INDUSTRIAL EQUIPMENT MODULE (7,500 KG · 10T MAX) =================
      if (crateOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = crateOpacity;

        // Ground Contact Shadow
        const shadowDist = Math.max(0, groundY - crateY);
        const shadowScale = Math.max(0.45, 1 - shadowDist / 260);
        const shadowAlpha = Math.max(0.06, 0.34 - shadowDist / 340);
        ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(crateX, groundY + 1, 56 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(crateX, crateY);
        ctx.rotate(crateAngle);

        const cW = 112;
        const cH = 46;
        const cX = -cW / 2;
        const cY = -cH;

        // Top Roof Panel
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.moveTo(cX, cY);
        ctx.lineTo(cX + 10, cY - 7);
        ctx.lineTo(cX + cW + 10, cY - 7);
        ctx.lineTo(cX + cW, cY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Right Flank Panel
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(cX + cW, cY);
        ctx.lineTo(cX + cW + 10, cY - 7);
        ctx.lineTo(cX + cW + 10, cY + cH - 7);
        ctx.lineTo(cX + cW, cY + cH);
        ctx.closePath();
        ctx.fill();

        // Front Corrugated Steel Panel
        const contGrad = ctx.createLinearGradient(cX, cY, cX, cY + cH);
        contGrad.addColorStop(0, '#2563eb');
        contGrad.addColorStop(0.35, '#1d4ed8');
        contGrad.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = contGrad;
        ctx.fillRect(cX, cY, cW, cH);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(cX, cY, cW, cH);

        // Vertical Corrugation Ribs
        for (let r = cX + 8; r < cX + cW - 8; r += 11) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(r, cY + 3);
          ctx.lineTo(r, cY + cH - 3);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.beginPath();
          ctx.moveTo(r + 2, cY + 3);
          ctx.lineTo(r + 2, cY + cH - 3);
          ctx.stroke();
        }

        // ISO Corner Castings + Top Lifting Lugs
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cX, cY, 6, 6);
        ctx.fillRect(cX + cW - 6, cY, 6, 6);
        ctx.fillRect(cX, cY + cH - 6, 6, 6);
        ctx.fillRect(cX + cW - 6, cY + cH - 6, 6, 6);

        // Forklift Tine Entry Pockets at Base
        ctx.fillStyle = '#090d16';
        ctx.fillRect(cX + 22, cY + cH - 6, 16, 4.5);
        ctx.fillRect(cX + cW - 38, cY + cH - 6, 16, 4.5);

        // Spec Plaque
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cX + 11, cY + 8.5, cW - 22, 27);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.strokeRect(cX + 11, cY + 8.5, cW - 22, 27);

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FORKLIFT · NIMRA YOUSIF', 0, cY + 18);

        ctx.fillStyle = '#a9212a';
        ctx.font = '900 9.6px sans-serif';
        ctx.fillText('7,500 KG · 10T MAX', 0, cY + 30);

        ctx.restore();
      }

      // ================= 10. PARTICLE RENDERING (EXHAUST + DUST) =================
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.size += dt * 7.5;
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const a = Math.max(0, 1 - pt.life / pt.maxLife) * pt.alpha;
        ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // ================= 11. LIVE OPERATION HUD =================
      const phaseLabel =
        t < 2.2 ? 'FORKLIFT APPROACH'
        : t < 3.6 ? 'POSITIONING & HOOK LOWERING'
        : t < 4.4 ? 'SLING CONNECTION'
        : t < 7.4 ? 'VERTICAL LIFT'
        : t < 11.2 ? 'CRANE LOAD TRANSFER'
        : t < 13.8 ? 'STAGING AREA LANDING'
        : t < 15.2 ? 'HOOK RELEASE'
        : t < 17.6 ? 'TRUCK ARRIVING'
        : t < 19.0 ? 'LOAD CONNECTION'
        : t < 21.8 ? 'LIFTING ONTO TRUCK'
        : t < 23.4 ? 'LOWERING ONTO FLATBED'
        : t < 24.4 ? 'LOAD SECURED'
        : 'TRUCK DEPARTING';

      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(22, 18, 194, 38, 7);
      } else {
        ctx.rect(22, 18, 194, 38);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const livePulse = 0.55 + 0.45 * Math.sin(elapsed * 4.2);
      ctx.fillStyle = `rgba(34, 197, 94, ${livePulse})`;
      ctx.beginPath();
      ctx.arc(36, 32, 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 8px sans-serif';
      ctx.fillText('LIVE OPERATION', 45, 30);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 7px sans-serif';
      ctx.fillText(phaseLabel, 32, 45);

      // Load status readout
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(724, 18, 114, 38, 7);
      } else {
        ctx.rect(724, 18, 114, 38);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 6.5px sans-serif';
      ctx.fillText('LOAD STATUS', 828, 30);
      ctx.fillStyle = lmiLoadFactor > 0.72 ? '#fbbf24' : '#4ade80';
      ctx.font = '900 10px monospace';
      ctx.fillText(`${Math.round(lmiLoadFactor * 100)}%`, 828, 45);
      ctx.restore();

      ctx.restore();

      if (!prefersReducedMotion && isInViewport && isTabVisible) {
        animationFrameId = requestAnimationFrame(renderFrame);
      } else {
        animationFrameId = 0;
      }
    };

    const resumeAnimation = () => {
      if (!prefersReducedMotion && isInViewport && isTabVisible && animationFrameId === 0) {
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isInViewport = entries[0]?.isIntersecting ?? true;
          if (isInViewport) {
            resumeAnimation();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(canvas);
    }

    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (isTabVisible) {
        resumeAnimation();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    animationFrameId = requestAnimationFrame(renderFrame);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      observer?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={860}
      height={450}
      className="w-full max-w-2xl aspect-[860/450] h-auto max-h-[330px] sm:max-h-[405px] select-none pointer-events-none block mx-auto bg-transparent border-0 outline-none shadow-none"
      aria-label="FORKLIFT Nimra Yousif 10 Ton Forklift and Pickup Crane Animation"
      style={{ background: 'transparent' }}
    />
  );
};
