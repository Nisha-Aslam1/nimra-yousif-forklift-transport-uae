import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export const ForkliftAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const startTime = performance.now();
    const particles: Particle[] = [];

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const easeInOut = (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      return clamped < 0.5
        ? 4 * clamped * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
    };

    const easeOutCubic = (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      return 1 - Math.pow(1 - clamped, 3);
    };

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const cycleDuration = 16.0;
      const t = elapsed % cycleDuration;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w === 0 || h === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const bay1X = 185; // Timber Dunnage Staging Bay (Left-Center)
      const bay2X = 365; // Elevated Steel Mezzanine Deck (Center)
      const bay2DeckY = 334;
      const pivotX = 558; // Crane Turret Boom Pivot
      const pivotY = 272;

      // ================= SYNCHRONIZED REAL-LIFE KINEMATICS =================
      let forkliftX = 45;
      let forkHeight = 22; // height above ground
      let mastTilt = 0; // radians
      let forkliftWheelRot = 0;

      let crateX = bay1X;
      let crateY = groundY - 6; // resting on dunnage blocks (y = 396)
      let crateOpacity = 1;
      let slingsAttached = false;
      let slingTension = 0; // 0 = slack, 1 = taut

      let boomTipX = bay1X;
      let boomTipY = 122;
      let hookX = bay1X;
      let hookY = 215;
      let pendularSway = 0;
      let deckCompression = 0;
      let pulleyRot = 0;

      if (t < 2.2) {
        // Phase 1: FORKLIFT delivers 5T cargo crate from staging dock to Bay 1 Dunnage
        const p = easeInOut(t / 2.2);
        forkliftX = 38 + p * 66; // 38 -> 104
        forkliftWheelRot = p * 3.8;
        forkHeight = 24 - p * 18; // lowers smoothly to dunnage height
        mastTilt = -0.04 * (1 - p);
        crateX = forkliftX + 81;
        crateY = groundY - forkHeight;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 205;

        // Spawn forklift diesel exhaust puffs
        if (Math.random() < 0.35) {
          particles.push({
            x: forkliftX + 22,
            y: groundY - 48,
            vx: -0.4 - Math.random() * 0.4,
            vy: -0.6 - Math.random() * 0.4,
            size: 3 + Math.random() * 4,
            life: 0,
            maxLife: 35 + Math.random() * 20,
            color: 'rgba(100, 116, 139, 0.35)'
          });
        }
      } else if (t < 3.6) {
        // Phase 2: Forklift tilts forward slightly & reverses clear; Crane lowers hook to Bay 1
        const p = easeInOut((t - 2.2) / 1.4);
        forkliftX = 104 - p * 66; // 104 -> 38
        forkliftWheelRot = (1 - p) * 3.8;
        forkHeight = 6 + p * 18;
        mastTilt = 0.03 * Math.sin(p * Math.PI);
        crateX = bay1X;
        crateY = groundY - 6;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 205 + p * 124; // lowers to y = 329 right above crate
        pulleyRot = p * 5.0;
        if (p > 0.72) {
          slingsAttached = true;
          slingTension = (p - 0.72) / 0.28;
        }

        // Spawn reverse exhaust puffs
        if (Math.random() < 0.25) {
          particles.push({
            x: forkliftX + 22,
            y: groundY - 48,
            vx: 0.3 + Math.random() * 0.3,
            vy: -0.5 - Math.random() * 0.3,
            size: 3 + Math.random() * 3,
            life: 0,
            maxLife: 30,
            color: 'rgba(100, 116, 139, 0.3)'
          });
        }
      } else if (t < 4.4) {
        // Phase 3: Slings engage & build hydraulic tension before liftoff
        const p = (t - 3.6) / 0.8;
        forkliftX = 38;
        crateX = bay1X;
        crateY = groundY - 6;
        boomTipX = bay1X;
        boomTipY = 122;
        hookX = bay1X;
        hookY = 329 - easeOutCubic(p) * 5;
        slingsAttached = true;
        slingTension = 1;
        pulleyRot = 5.0 + p * 0.4;
      } else if (t < 7.4) {
        // Phase 4: Vertical Hoist from Bay 1 up to travel altitude
        const p = easeInOut((t - 4.4) / 3.0);
        forkliftX = 38;
        slingsAttached = true;
        slingTension = 1;
        boomTipX = bay1X;
        boomTipY = 122 - p * 14; // subtle hydraulic luff lift
        const microOsc = Math.sin((t - 4.4) * 7.5) * (1 - p) * 1.4;
        crateX = bay1X + Math.sin((t - 4.4) * 5.2) * (1 - p) * 1.5;
        crateY = 396 - p * 166; // lifts to y = 230
        hookX = crateX;
        hookY = crateY - 70 + microOsc;
        pulleyRot = 5.4 + p * 8.5;

        // Crane engine exhaust
        if (Math.random() < 0.2) {
          particles.push({
            x: 640,
            y: 280,
            vx: -0.2 - Math.random() * 0.3,
            vy: -0.7 - Math.random() * 0.3,
            size: 4 + Math.random() * 4,
            life: 0,
            maxLife: 40,
            color: 'rgba(71, 85, 105, 0.3)'
          });
        }
      } else if (t < 11.2) {
        // Phase 5: Controlled Boom Extension & Transfer Arc across to Bay 2 Steel Deck
        const p = easeInOut((t - 7.4) / 3.8);
        forkliftX = 38;
        slingsAttached = true;
        slingTension = 1;
        boomTipX = bay1X + p * (bay2X - bay1X); // 185 -> 365
        boomTipY = 108 + Math.sin(p * Math.PI) * 9;
        pendularSway = Math.sin((t - 7.4) * 3.4) * Math.sin(p * Math.PI) * 6.5;
        crateX = boomTipX + pendularSway;
        crateY = 230 - Math.sin(p * Math.PI) * 16;
        hookX = boomTipX + pendularSway * 0.85;
        hookY = crateY - 70;
        pulleyRot = 13.9;
      } else if (t < 13.8) {
        // Phase 6: Precision Lowering onto Bay 2 Elevated Steel Mezzanine Deck
        const p = easeInOut((t - 11.2) / 2.6);
        forkliftX = 38;
        boomTipX = bay2X;
        boomTipY = 108;
        pendularSway = Math.sin((t - 11.2) * 4.5) * (1 - p) * 2.0;
        crateX = bay2X;
        crateY = 230 + p * (bay2DeckY - 230); // lands cleanly on steel deck y = 334
        hookX = bay2X + pendularSway * 0.5;
        hookY = crateY - 70;
        slingsAttached = true;
        slingTension = p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1;
        pulleyRot = 13.9 - p * 6.5;
        if (p > 0.85) {
          deckCompression = ((p - 0.85) / 0.15) * 2.5;
          crateY += deckCompression;

          // Spawn landing dust puff
          if (particles.length < 50 && Math.random() < 0.4) {
            particles.push({
              x: bay2X + (Math.random() - 0.5) * 50,
              y: bay2DeckY,
              vx: (Math.random() - 0.5) * 1.5,
              vy: -0.4 - Math.random() * 0.6,
              size: 4 + Math.random() * 6,
              life: 0,
              maxLife: 25,
              color: 'rgba(203, 213, 225, 0.45)'
            });
          }
        }
      } else {
        // Phase 7: Hook unlatches & slews cleanly back to Bay 1 while crate fades gently for next cycle
        const p = easeInOut((t - 13.8) / 2.2);
        forkliftX = 38;
        crateX = bay2X;
        crateY = bay2DeckY + 2.5 * (1 - Math.min(1, p * 2));
        deckCompression = 2.5 * (1 - Math.min(1, p * 2));
        boomTipX = bay2X - p * (bay2X - bay1X); // returns 365 -> 185
        boomTipY = 108 + p * 14; // returns 108 -> 122
        hookX = boomTipX;
        hookY = 264 - Math.sin(p * Math.PI) * 75 - p * 59; // lifts & settles at 205
        pulleyRot = 7.4 - p * 7.4;

        if (t > 15.3) {
          crateOpacity = (16.0 - t) / 0.7;
        }
      }

      // Update & Render Particle System
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.size += 0.12;
        pt.life++;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.fillStyle = pt.color.replace(/[\d.]+\)$/, `${alpha * 0.4})`);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // ================= 1. SEAMLESS FADING GROUND BASELINE =================
      const groundGrad = ctx.createLinearGradient(25, groundY, 835, groundY);
      groundGrad.addColorStop(0, 'rgba(148, 163, 184, 0)');
      groundGrad.addColorStop(0.1, 'rgba(148, 163, 184, 0.55)');
      groundGrad.addColorStop(0.9, 'rgba(148, 163, 184, 0.55)');
      groundGrad.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.strokeStyle = groundGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(25, groundY);
      ctx.lineTo(835, groundY);
      ctx.stroke();

      // Ambient contact shadows
      ctx.fillStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.beginPath();
      ctx.ellipse(610, groundY, 180, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.beginPath();
      ctx.ellipse(forkliftX + 35, groundY, 55, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // ================= 2. BAY 1: HEAVY HARDWOOD DUNNAGE BLOCKS =================
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bay1X - 42, groundY - 6, 22, 6);
      ctx.fillRect(bay1X + 20, groundY - 6, 22, 6);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(bay1X - 42, groundY - 2, 22, 2);
      ctx.fillRect(bay1X + 20, groundY - 2, 22, 2);

      // ================= 3. BAY 2: ELEVATED STEEL MEZZANINE PLATFORM =================
      const deckY = bay2DeckY + deckCompression;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.beginPath();
      ctx.ellipse(bay2X, groundY, 85, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Heavy I-Beam Support Columns & Cross Bracing
      ctx.fillStyle = '#334155';
      ctx.fillRect(bay2X - 66, deckY + 12, 10, groundY - (deckY + 12));
      ctx.fillRect(bay2X + 56, deckY + 12, 10, groundY - (deckY + 12));
      // Base plates
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bay2X - 72, groundY - 4, 22, 4);
      ctx.fillRect(bay2X + 50, groundY - 4, 22, 4);
      // Diagonal structural truss brace
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bay2X - 58, deckY + 14);
      ctx.lineTo(bay2X + 58, groundY - 6);
      ctx.moveTo(bay2X + 58, deckY + 14);
      ctx.lineTo(bay2X - 58, groundY - 6);
      ctx.stroke();

      // Steel Platform Deck & Safety Hazard Trim
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bay2X - 78, deckY, 156, 13);
      // Neoprene landing pads
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bay2X - 45, deckY - 3, 24, 3);
      ctx.fillRect(bay2X + 21, deckY - 3, 24, 3);
      // High-Vis Yellow/Black Stripe along deck fascia
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bay2X - 78, deckY + 3, 156, 5);
      ctx.fillStyle = '#0f172a';
      for (let s = 0; s < 9; s++) {
        ctx.fillRect(bay2X - 72 + s * 17, deckY + 3, 7, 5);
      }

      // ================= 4. HEAVY-DUTY DIESEL FORKLIFT (FORKLIFT · Nimra Yousif) =================
      ctx.save();
      ctx.translate(forkliftX, groundY);

      // Forklift Duplex Hydraulic Mast & Forks (tilting)
      ctx.save();
      ctx.translate(58, -18);
      ctx.rotate(mastTilt);

      // Outer & Inner Mast Rails
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -108, 6, 108);
      ctx.fillStyle = '#334155';
      ctx.fillRect(6, -118, 4, 114);
      // Hydraulic Lift Cylinder inside mast
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(2, -95, 3, 90);
      // Top Mast Pulley
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(3, -108, 4, 0, Math.PI * 2);
      ctx.fill();

      // Moving Fork Carriage & Steel Tines
      const carriageLocalY = -(forkHeight - 18);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(5, carriageLocalY - 26, 6, 26); // backrest guard
      ctx.fillStyle = '#475569';
      ctx.fillRect(10, carriageLocalY - 4, 48, 4.5); // forged steel fork tine
      ctx.fillRect(10, carriageLocalY - 12, 4, 12);

      ctx.restore();

      // Forklift Chassis & Curved Cast Counterweight
      const flGrad = ctx.createLinearGradient(0, -56, 60, -14);
      flGrad.addColorStop(0, '#c92a34');
      flGrad.addColorStop(0.6, '#a9212a');
      flGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = flGrad;
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(58, -14);
      ctx.lineTo(58, -42);
      ctx.lineTo(36, -46);
      ctx.lineTo(14, -46);
      ctx.quadraticCurveTo(-4, -46, -2, -26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Rear Cast Iron Counterweight Accent
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(16, -24);
      ctx.lineTo(16, -14);
      ctx.lineTo(3, -14);
      ctx.closePath();
      ctx.fill();

      // Crisp FORKLIFT · Nimra Yousif Side Plate on Forklift
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(13, -41, 41, 15);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 6.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FORKLIFT', 33.5, -34);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 4.8px sans-serif';
      ctx.fillText('Nimra Yousif', 33.5, -28);

      // ROPS Steel Overhead Guard & Operator Silhouette
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -46);
      ctx.lineTo(20, -86);
      ctx.lineTo(48, -86);
      ctx.lineTo(54, -42);
      ctx.stroke();

      // Operator (High-Vis Vest & Yellow Hard Hat)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(26, -68, 12, 16); // torso
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(32, -73, 4.5, 0, Math.PI * 2); // head
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(32, -75, 5, Math.PI, 0); // safety helmet
      ctx.fill();
      // Steering wheel
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, -50);
      ctx.lineTo(40, -64);
      ctx.stroke();

      // Flashing Roof Strobe on Forklift
      const flBeacon = (Math.sin(elapsed * 10) + 1) / 2;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(30, -91, 5, 5);
      ctx.fillStyle = `rgba(251, 191, 36, ${0.25 + flBeacon * 0.6})`;
      ctx.beginPath();
      ctx.arc(32.5, -89, 7 + flBeacon * 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Forklift Front Drive Tire & Rear Steer Tire (with synced rotation)
      const drawForkliftWheel = (wx: number, wy: number, r: number, rot: number) => {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(rot);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#475569';
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawForkliftWheel(50, -13, 13, forkliftWheelRot);
      drawForkliftWheel(12, -10, 10, forkliftWheelRot * 1.3);

      ctx.restore();

      // ================= 5. ALL-TERRAIN MOBILE LIFTER CRANE =================
      // Deployed Hydraulic Outriggers
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(482, 368);
      ctx.lineTo(446, 399);
      ctx.moveTo(726, 368);
      ctx.lineTo(766, 399);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(433, 397, 26, 5);
      ctx.fillRect(753, 397, 26, 5);

      // Heavy Multi-Axle Carrier Frame
      const chassisGrad = ctx.createLinearGradient(470, 348, 745, 386);
      chassisGrad.addColorStop(0, '#1e293b');
      chassisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = chassisGrad;
      ctx.fillRect(470, 348, 272, 34);

      // High-Vis Hazard Skirt
      ctx.fillStyle = '#eab308';
      ctx.fillRect(474, 357, 264, 8);
      ctx.fillStyle = '#0f172a';
      for (let h = 0; h < 14; h++) {
        ctx.fillRect(482 + h * 18, 357, 8, 8);
      }

      // Front Carrier Driver Cab
      const cabGrad = ctx.createLinearGradient(686, 298, 746, 376);
      cabGrad.addColorStop(0, '#c92a34');
      cabGrad.addColorStop(0.55, '#a9212a');
      cabGrad.addColorStop(1, '#6b1117');
      ctx.fillStyle = cabGrad;
      ctx.beginPath();
      ctx.moveTo(686, 348);
      ctx.lineTo(737, 348);
      ctx.quadraticCurveTo(746, 348, 746, 338);
      ctx.lineTo(746, 313);
      ctx.quadraticCurveTo(746, 300, 733, 300);
      ctx.lineTo(686, 300);
      ctx.closePath();
      ctx.fill();

      // Driver Cab Windshield Glass with reflection streak
      const glassGrad = ctx.createLinearGradient(708, 305, 741, 336);
      glassGrad.addColorStop(0, '#e0f2fe');
      glassGrad.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(708, 305, 33, 28);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(708, 305, 33, 28);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(713, 330);
      ctx.lineTo(725, 308);
      ctx.stroke();

      // LED Headlights & Front Bumper
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(741, 338, 5, 10);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(738, 356, 10, 16);

      // Dual Rooftop Amber Strobes
      const cabBeacon = (Math.sin(elapsed * 9) + 1) / 2;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(696, 295, 6, 5);
      ctx.fillRect(726, 295, 6, 5);
      ctx.fillStyle = `rgba(251, 191, 36, ${0.28 + cabBeacon * 0.55})`;
      ctx.beginPath();
      ctx.arc(699, 297, 7 + cabBeacon * 4, 0, Math.PI * 2);
      ctx.arc(729, 297, 7 + cabBeacon * 4, 0, Math.PI * 2);
      ctx.fill();

      // 4 All-Terrain Carrier Axles & Wheels
      [494, 554, 614, 674].forEach((cx) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, 389, 21, 0, Math.PI * 2);
        ctx.fill();
        const rimGrad = ctx.createLinearGradient(cx - 13, 376, cx + 13, 402);
        rimGrad.addColorStop(0, '#f8fafc');
        rimGrad.addColorStop(0.6, '#94a3b8');
        rimGrad.addColorStop(1, '#475569');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(cx, 389, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, 389, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 8.5, 389 + Math.sin(ang) * 8.5, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // ================= 6. CRANE TURRET, COUNTERWEIGHT & DYNAMIC HYDRAULIC CYLINDER =================
      // Turntable Bearing Ring
      ctx.fillStyle = '#334155';
      ctx.fillRect(520, 336, 92, 12);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(520, 336, 92, 12);

      // Turret Body
      const turretGrad = ctx.createLinearGradient(530, 272, 610, 336);
      turretGrad.addColorStop(0, '#c92a34');
      turretGrad.addColorStop(0.55, '#a9212a');
      turretGrad.addColorStop(1, '#580f15');
      ctx.fillStyle = turretGrad;
      ctx.fillRect(538, 278, 56, 58);

      // 10T Heavy Counterweight Block
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(594, 274, 48, 62);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(594, 274, 48, 62);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('10T SPEC', 618, 308);

      // Panoramic Crane Operator Cabin
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(522, 268, 34, 50);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(525, 272, 28, 42);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1;
      ctx.strokeRect(525, 272, 28, 42);

      // Boom Geometry Calculations
      const boomAngle = Math.atan2(boomTipY - pivotY, boomTipX - pivotX);
      const boomLength = Math.hypot(boomTipX - pivotX, boomTipY - pivotY);

      // Dynamic Articulated Hydraulic Luffing Piston
      const cylBaseX = 534;
      const cylBaseY = 318;
      const attachDist = Math.min(boomLength * 0.36, 132);
      const attachX = pivotX + Math.cos(boomAngle) * attachDist;
      const attachY = pivotY + Math.sin(boomAngle) * attachDist + 10;
      const midCylX = cylBaseX + (attachX - cylBaseX) * 0.56;
      const midCylY = cylBaseY + (attachY - cylBaseY) * 0.56;

      // Outer Hydraulic Barrel
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cylBaseX, cylBaseY);
      ctx.lineTo(midCylX, midCylY);
      ctx.stroke();
      // Gleaming Chrome Piston Rod
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(midCylX, midCylY);
      ctx.lineTo(attachX, attachY);
      ctx.stroke();

      // ================= 7. TELESCOPIC BOOM & FORKLIFT / NIMRA YOUSIF BRANDING =================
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
      baseBoomGrad.addColorStop(0.2, '#c92a34');
      baseBoomGrad.addColorStop(0.65, '#a9212a');
      baseBoomGrad.addColorStop(1, '#4c0519');
      ctx.fillStyle = baseBoomGrad;
      ctx.fillRect(0, -16, boomLength * 0.56, 32);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(0, -16, boomLength * 0.56, 32);

      // Official FORKLIFT · Nimra Yousif Brand Plate on Main Boom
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

      // Telescopic Stage 2 (Slate Steel)
      ctx.fillStyle = '#334155';
      ctx.fillRect(boomLength * 0.55, -11.5, boomLength * 0.24, 23);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(boomLength * 0.55, -11.5, boomLength * 0.24, 23);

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

      // Hydraulic Cable Reel Hose Catenary under Boom
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(15, 16);
      ctx.quadraticCurveTo(boomLength * 0.35, 27, boomLength * 0.75, 12);
      ctx.stroke();

      // Rotating Head Sheave Pulley
      ctx.save();
      ctx.translate(boomLength, 0);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(pulleyRot);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Aircraft Warning Strobe on Boom Head
      const boomBeacon = (Math.sin(elapsed * 8) + 1) / 2;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(boomLength - 8, -14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(254, 240, 138, ${0.3 + boomBeacon * 0.6})`;
      ctx.beginPath();
      ctx.arc(boomLength - 8, -14, 9 + boomBeacon * 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // ================= 8. WIRE ROPES, HOOK BLOCK & RIGGING SLINGS =================
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boomTipX - 3, boomTipY + 4);
      ctx.lineTo(hookX - 3, hookY - 12);
      ctx.moveTo(boomTipX + 3, boomTipY + 4);
      ctx.lineTo(hookX + 3, hookY - 12);
      ctx.stroke();

      // High-Vis Hook Block
      ctx.fillStyle = '#eab308';
      ctx.fillRect(hookX - 11, hookY - 14, 22, 20);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hookX - 11, hookY - 14, 6, 20);
      ctx.fillRect(hookX + 5, hookY - 14, 6, 20);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(hookX - 11, hookY - 14, 22, 20);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(hookX, hookY - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Forged Safety Swivel Hook
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hookX, hookY + 6);
      ctx.lineTo(hookX, hookY + 15);
      ctx.bezierCurveTo(hookX + 10, hookY + 21, hookX - 8, hookY + 30, hookX - 5, hookY + 21);
      ctx.stroke();

      // 4-Leg Heavy Wire Slings
      if (slingsAttached && slingTension > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, slingTension);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hookX, hookY + 21);
        ctx.lineTo(crateX - 50, crateY - 46);
        ctx.moveTo(hookX, hookY + 21);
        ctx.lineTo(crateX - 20, crateY - 46);
        ctx.moveTo(hookX, hookY + 21);
        ctx.lineTo(crateX + 20, crateY - 46);
        ctx.moveTo(hookX, hookY + 21);
        ctx.lineTo(crateX + 50, crateY - 46);
        ctx.stroke();
        ctx.restore();
      }

      // ================= 9. 3D INDUSTRIAL STEEL CARGO UNIT (5,000 KG) =================
      if (crateOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = crateOpacity;

        // Dynamic Ground Contact Shadow
        const shadowDist = Math.max(0, groundY - crateY);
        const shadowScale = Math.max(0.45, 1 - shadowDist / 260);
        const shadowAlpha = Math.max(0.06, 0.34 - shadowDist / 340);
        ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(crateX, groundY, 56 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(crateX, crateY);

        const cW = 112;
        const cH = 46;
        const cX = -cW / 2;
        const cY = -cH;

        // 3D Isometric Top Roof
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

        // 3D Isometric Right Flank
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(cX + cW, cY);
        ctx.lineTo(cX + cW + 10, cY - 7);
        ctx.lineTo(cX + cW + 10, cY + cH - 7);
        ctx.lineTo(cX + cW, cY + cH);
        ctx.closePath();
        ctx.fill();

        // Front Enamel Panel
        const contGrad = ctx.createLinearGradient(cX, cY, cX, cY + cH);
        contGrad.addColorStop(0, '#2563eb');
        contGrad.addColorStop(0.35, '#1d4ed8');
        contGrad.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = contGrad;
        ctx.fillRect(cX, cY, cW, cH);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(cX, cY, cW, cH);

        // Corrugated Vertical Ribs
        for (let r = cX + 8; r < cX + cW - 8; r += 11) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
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

        // ISO Corner Castings
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cX, cY, 6, 6);
        ctx.fillRect(cX + cW - 6, cY, 6, 6);
        ctx.fillRect(cX, cY + cH - 6, 6, 6);
        ctx.fillRect(cX + cW - 6, cY + cH - 6, 6, 6);

        // Spec Plaque: FORKLIFT · Nimra Yousif
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cX + 11, cY + 9, cW - 22, 28);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.strokeRect(cX + 11, cY + 9, cW - 22, 28);

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 7.2px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FORKLIFT · NIMRA YOUSIF', 0, cY + 19);

        ctx.fillStyle = '#a9212a';
        ctx.font = '900 10.5px sans-serif';
        ctx.fillText('5,000 KG · UAE', 0, cY + 31.5);

        ctx.restore();
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full max-w-2xl h-[330px] sm:h-[400px] select-none pointer-events-none block mx-auto bg-transparent border-0 outline-none shadow-none"
      aria-label="FORKLIFT Nimra Yousif Forklift and Mobile Crane Live Transfer Animation"
      style={{ background: 'transparent' }}
    />
  );
};

