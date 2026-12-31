import { useEffect, useRef } from 'react';

interface RoamingDragonOverlayProps {
  /** Incremented when a new live result arrives */
  igniteRequestKey: number;
  /** Called right as the perched anime dragon's fire breath strikes the corner ice numeral */
  onFireHitDigit: () => void;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind:
    | 'plasma'
    | 'core'
    | 'amber'
    | 'crimson'
    | 'smoke'
    | 'spark'
    | 'drop'
    | 'mist'
    | 'eye'
    | 'fang'
    | 'ring'
    | 'iceRing'
    | 'shard';
}

const GUARDIAN_HEAD_SRC = './assets/nexo/dragon-guardian-head.png';
const GRIP_CLAW_SRC = './assets/nexo/dragon-grip-claw.png';

/**
 * Compact Steady Dark-Anime Guardian Dragon perched squarely atop the sleeker floating box:
 *  - Smooth, straight, laser-clean MAGICAL eye beams (ZERO crooked zig-zagging!) shooting from
 *    BOTH blue pupils (21.5%, 43.2% & 78.2%, 38.8%) straight into the bottom-right corner digit (80%, 72%)
 *  - Rotating sapphire-gold arcane iris rings + gliding luminous orb pulses along each straight ray
 *  - Steady dragon head & straight gripping talons only (no bent arms, no awkward tilting)
 *  - After ~4.3s, a straight anime plasma-gold-crimson fire beam fires cleanly from deep inside the
 *    dragon's open mouth onto the corner ice numeral so it ignites fiercely!
 */
export function RoamingDragonOverlay({
  igniteRequestKey,
  onFireHitDigit,
}: RoamingDragonOverlayProps) {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const headWrapRef = useRef<HTMLDivElement | null>(null);
  const leftClawRef = useRef<HTMLImageElement | null>(null);
  const rightClawRef = useRef<HTMLImageElement | null>(null);
  const igniteReqRef = useRef<number>(0);
  const onHitRef = useRef<() => void>(onFireHitDigit);

  useEffect(() => {
    onHitRef.current = onFireHitDigit;
  }, [onFireHitDigit]);

  useEffect(() => {
    if (igniteRequestKey > 0) {
      igniteReqRef.current = igniteRequestKey;
    }
  }, [igniteRequestKey]);

  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cssW = 0;
    let cssH = 0;
    let boxW = 228;
    let boxH = 154;
    let rafId = 0;

    const getPad = () => {
      const compact = window.innerWidth < 640;
      return { top: compact ? 104 : 114, side: compact ? 36 : 42, bot: 24 };
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const pad = getPad();
      boxW = Math.max(120, rect.width);
      boxH = Math.max(96, rect.height);
      cssW = Math.ceil(boxW + pad.side * 2);
      cssH = Math.ceil(boxH + pad.top + pad.bot);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.left = `${-pad.side}px`;
      canvas.style.top = `${-pad.top}px`;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const puffs: Puff[] = [];
    let lastReq = igniteReqRef.current;
    let phase: 'idle' | 'liquid' | 'freeze_hold' | 'charge' | 'fire' = 'idle';
    let phaseStart = performance.now();
    let didHit = false;
    let t = 0;
    let lastRingTime = 0;
    let lastIceRingTime = 0;

    const drawFourPointGlint = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y);
      ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r);
      ctx.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y);
      ctx.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const spawnSubtleEyeMote = (ex: number, ey: number, intensity: number) => {
      if (Math.random() > (intensity > 0.5 ? 0.16 : 0.035)) return;
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
      const sp = 0.22 + Math.random() * 0.4;
      puffs.push({
        x: ex + (Math.random() - 0.5) * 1.8,
        y: ey,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.1,
        r: 1.1 + Math.random() * 1.0,
        life: 0,
        maxLife: 16 + Math.random() * 10,
        kind: 'eye',
      });
    };

    const spawnFangEmber = (fx: number, fy: number, heat: number) => {
      if (Math.random() > heat * 0.48) return;
      puffs.push({
        x: fx + (Math.random() - 0.5) * 3,
        y: fy + (Math.random() - 0.5) * 1.8,
        vx: (Math.random() - 0.5) * 1.0,
        vy: 0.4 + Math.random() * 1.3,
        r: 1.0 + Math.random() * 1.4,
        life: 0,
        maxLife: 14 + Math.random() * 10,
        kind: 'fang',
      });
    };

    // Crisp rotating magical iris lock-on circle centered strictly on each blue pupil
    const drawMagicIrisRing = (ex: number, ey: number, alpha: number, dir: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const halo = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 19);
      halo.addColorStop(0, `rgba(255, 255, 255, ${0.95 * alpha})`);
      halo.addColorStop(0.28, `rgba(125, 211, 252, ${0.78 * alpha})`);
      halo.addColorStop(0.65, `rgba(56, 189, 248, ${0.32 * alpha})`);
      halo.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ex, ey, 19, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(ex, ey);
      ctx.rotate(t * 2.1 * dir);
      ctx.strokeStyle = `rgba(255, 236, 178, ${0.88 * alpha})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3.8, 3.8]);
      ctx.beginPath();
      ctx.arc(0, 0, 9.2 + Math.sin(t * 8) * 0.8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(224, 247, 255, ${0.94 * alpha})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      drawFourPointGlint(ex, ey, 7.6 + Math.sin(t * 14) * 1.4, alpha * 0.94, '#e0f7ff');
    };

    // Straight, taut, razor-smooth MAGICAL light-ray (ZERO crooked zig-zagging!)
    const drawMagicEyeRay = (
      sx: number,
      sy: number,
      tx: number,
      ty: number,
      progress: number,
      phaseOffset: number,
    ) => {
      const alpha = progress < 0.8 ? Math.min(1, progress * 5.2) : Math.max(0, (1 - progress) / 0.2);
      const reach = Math.min(1, progress / 0.24);
      const ex = sx + (tx - sx) * reach;
      const ey = sy + (ty - sy) * reach;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // 1) Soft luminous sapphire outer sheath
      const outerG = ctx.createLinearGradient(sx, sy, ex, ey);
      outerG.addColorStop(0, `rgba(56, 189, 248, ${alpha * 0.72})`);
      outerG.addColorStop(0.55, `rgba(125, 211, 252, ${alpha * 0.58})`);
      outerG.addColorStop(1, `rgba(255, 226, 132, ${alpha * 0.68})`);
      ctx.strokeStyle = outerG;
      ctx.lineWidth = 7.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // 2) Liquid champagne-gold inner magic beam
      const midG = ctx.createLinearGradient(sx, sy, ex, ey);
      midG.addColorStop(0, `rgba(186, 230, 253, ${alpha * 0.94})`);
      midG.addColorStop(0.35, `rgba(255, 228, 130, ${alpha * 0.96})`);
      midG.addColorStop(0.75, `rgba(245, 198, 86, ${alpha * 0.92})`);
      midG.addColorStop(1, `rgba(224, 247, 255, ${alpha * 0.96})`);
      ctx.strokeStyle = midG;
      ctx.lineWidth = 2.9;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // 3) Razor-sharp pure white laser core
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.94})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.restore();

      // Smoothly gliding magical starlight orbs moving along the exact straight ray
      for (let k = 0; k < 2; k++) {
        const u = ((t * 1.1 + phaseOffset + k * 0.5) % 1) * reach;
        const ox = sx + (tx - sx) * u;
        const oy = sy + (ty - sy) * u;
        drawFourPointGlint(ox, oy, 4.6, alpha * 0.95, k === 0 ? '#ffffff' : '#ffe8a3');
      }

      // Delicate twinkling aqua/gold stardust drifting gently off the straight ray
      if (Math.random() < 0.45 * alpha) {
        const u = Math.random() * reach;
        puffs.push({
          x: sx + (tx - sx) * u + (Math.random() - 0.5) * 2.5,
          y: sy + (ty - sy) * u + (Math.random() - 0.5) * 2.5,
          vx: (Math.random() - 0.5) * 0.45,
          vy: 0.25 + Math.random() * 0.6,
          r: 1.0 + Math.random() * 1.3,
          life: 0,
          maxLife: 16 + Math.random() * 10,
          kind: Math.random() < 0.55 ? 'drop' : 'mist',
        });
      }
    };

    // Straight focused anime dragon fire beam from deep inside the mouth onto the corner digit
    const drawAnimeFireBeam = (mx: number, my: number, tx: number, ty: number, intensity: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      const outerG = ctx.createLinearGradient(mx, my, tx, ty);
      outerG.addColorStop(0, `rgba(255, 212, 82, ${0.86 * intensity})`);
      outerG.addColorStop(0.45, `rgba(255, 58, 16, ${0.82 * intensity})`);
      outerG.addColorStop(1, `rgba(210, 14, 18, ${0.46 * intensity})`);
      ctx.strokeStyle = outerG;
      ctx.lineWidth = (15 + Math.sin(t * 28) * 2.4) * intensity;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const midG = ctx.createLinearGradient(mx, my, tx, ty);
      midG.addColorStop(0, `rgba(255, 240, 160, ${0.95 * intensity})`);
      midG.addColorStop(0.55, `rgba(255, 134, 24, ${0.9 * intensity})`);
      midG.addColorStop(1, `rgba(255, 48, 16, ${0.65 * intensity})`);
      ctx.strokeStyle = midG;
      ctx.lineWidth = (8.2 + Math.sin(t * 32) * 1.4) * intensity;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const coreG = ctx.createLinearGradient(mx, my, tx, ty);
      coreG.addColorStop(0, `rgba(255, 255, 252, ${0.98 * intensity})`);
      coreG.addColorStop(0.55, `rgba(255, 242, 178, ${0.92 * intensity})`);
      coreG.addColorStop(1, `rgba(255, 190, 62, ${0.6 * intensity})`);
      ctx.strokeStyle = coreG;
      ctx.lineWidth = (4.2 + Math.sin(t * 36) * 0.9) * intensity;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.restore();
    };

    const spawnUniqueDragonFire = (
      mx: number,
      my: number,
      tx: number,
      ty: number,
      now: number,
      fireAmt: number,
    ) => {
      const baseAngle = Math.atan2(ty - my, tx - mx);
      for (let i = 0; i < 7; i++) {
        const spread = (Math.random() - 0.5) * 0.2;
        const a = baseAngle + spread;
        const spd = 3.8 + Math.random() * 4.2;
        const kind: Puff['kind'] =
          i === 0
            ? 'plasma'
            : i <= 2
              ? 'core'
              : i <= 4
                ? 'amber'
                : i === 5
                  ? 'crimson'
                  : 'smoke';
        puffs.push({
          x: mx + (Math.random() - 0.5) * 5,
          y: my + (Math.random() - 0.5) * 2,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r:
            kind === 'plasma'
              ? 4.6 + Math.random() * 2.4
              : kind === 'core'
                ? 6.0 + Math.random() * 3.4
                : kind === 'smoke'
                  ? 7.8 + Math.random() * 4
                  : 8.2 + Math.random() * 5.2,
          life: 0,
          maxLife: kind === 'smoke' ? 22 + Math.random() * 10 : 18 + Math.random() * 10,
          kind,
        });
      }
      if (fireAmt > 0.35) {
        for (let i = 0; i < 3; i++) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          puffs.push({
            x: tx + (Math.random() - 0.5) * 10,
            y: ty + (Math.random() - 0.5) * 8,
            vx: dir * (1.6 + Math.random() * 3.0),
            vy: -(0.7 + Math.random() * 2.4),
            r: 1.1 + Math.random() * 1.4,
            life: 0,
            maxLife: 18 + Math.random() * 12,
            kind: 'spark',
          });
        }
        if (now - lastRingTime > 260) {
          lastRingTime = now;
          puffs.push({
            x: tx,
            y: ty,
            vx: 0,
            vy: 0,
            r: 8,
            life: 0,
            maxLife: 20,
            kind: 'ring',
          });
        }
      }
    };

    const drawPuffs = () => {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        const pct = p.life / p.maxLife;
        if (pct >= 1) {
          puffs.splice(i, 1);
          continue;
        }
        const a = 1 - pct;

        if (p.kind === 'ring' || p.kind === 'iceRing') {
          p.r += p.kind === 'iceRing' ? 1.9 : 2.1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle =
            p.kind === 'iceRing'
              ? `rgba(186, 230, 253, ${a * 0.8})`
              : `rgba(255, 224, 132, ${a * 0.7})`;
          ctx.lineWidth = Math.max(0.8, 2.6 * a);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        if (p.kind === 'shard') {
          p.vx *= 0.93;
          p.vy *= 0.93;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = a * 0.94;
          ctx.fillStyle = p.r > 2.2 ? '#ffe9a8' : '#e0f7ff';
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.beginPath();
          ctx.moveTo(p.r * 2.1, 0);
          ctx.lineTo(0, p.r * 0.65);
          ctx.lineTo(-p.r * 1.3, 0);
          ctx.lineTo(0, -p.r * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (p.kind === 'smoke') {
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 - 0.04;
          p.r *= 1.028;
        } else if (p.kind === 'spark' || p.kind === 'fang') {
          p.vx *= 0.955;
          p.vy = p.vy * 0.955 + (p.kind === 'fang' ? 0.055 : 0.035);
        } else if (p.kind === 'drop' || p.kind === 'mist') {
          p.vx *= 0.96;
          p.vy = p.vy * 0.97 + (p.kind === 'drop' ? 0.03 : -0.02);
          p.r *= p.kind === 'mist' ? 1.03 : 0.97;
        } else if (p.kind === 'eye') {
          p.vx *= 0.95;
          p.vy = p.vy * 0.95 - 0.03;
          p.r *= 0.96;
        } else {
          p.vx *= 0.955;
          p.vy *= 0.955;
          p.r *= 1.02;
        }

        ctx.save();
        if (p.kind === 'smoke') {
          ctx.fillStyle = `rgba(24, 7, 10, ${a * 0.34})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark' || p.kind === 'fang') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle =
            p.kind === 'fang' ? `rgba(255, 248, 200, ${a})` : `rgba(255, 224, 130, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'drop') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(255, 228, 132, ${a * 0.94})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'mist') {
          ctx.globalCompositeOperation = 'lighter';
          const mg = ctx.createRadialGradient(p.x, p.y, 0.3, p.x, p.y, p.r * 2.1);
          mg.addColorStop(0, `rgba(224, 247, 255, ${a * 0.56})`);
          mg.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'eye') {
          ctx.globalCompositeOperation = 'lighter';
          const eg = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, p.r * 1.9);
          eg.addColorStop(0, `rgba(255, 242, 196, ${a * 0.72})`);
          eg.addColorStop(0.5, `rgba(255, 118, 24, ${a * 0.48})`);
          eg.addColorStop(1, 'rgba(180, 12, 12, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'plasma') {
          ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createRadialGradient(p.x, p.y, 0.8, p.x, p.y, p.r);
          pg.addColorStop(0, `rgba(250, 254, 255, ${a * 0.98})`);
          pg.addColorStop(0.45, `rgba(255, 226, 130, ${a * 0.88})`);
          pg.addColorStop(1, 'rgba(255, 102, 18, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          if (p.kind === 'core') {
            g.addColorStop(0, `rgba(255, 253, 226, ${a * 0.95})`);
            g.addColorStop(0.45, `rgba(255, 202, 64, ${a * 0.86})`);
            g.addColorStop(1, 'rgba(255, 76, 10, 0)');
          } else if (p.kind === 'amber') {
            g.addColorStop(0, `rgba(255, 148, 22, ${a * 0.92})`);
            g.addColorStop(0.55, `rgba(232, 32, 16, ${a * 0.72})`);
            g.addColorStop(1, 'rgba(130, 0, 8, 0)');
          } else {
            g.addColorStop(0, `rgba(245, 38, 22, ${a * 0.84})`);
            g.addColorStop(0.6, `rgba(150, 8, 12, ${a * 0.5})`);
            g.addColorStop(1, 'rgba(40, 0, 4, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden || cssW === 0 || cssH === 0) return;

      const now = performance.now();
      t += 0.034;
      ctx.clearRect(0, 0, cssW, cssH);

      if (igniteReqRef.current !== lastReq) {
        lastReq = igniteReqRef.current;
        phase = 'liquid';
        phaseStart = now;
        didHit = false;
      }

      const elapsed = now - phaseStart;
      if (phase === 'liquid' && elapsed >= 1500) {
        phase = 'freeze_hold';
        phaseStart = now;
      } else if (phase === 'freeze_hold' && elapsed >= 2450) {
        phase = 'charge';
        phaseStart = now;
      } else if (phase === 'charge' && elapsed >= 700) {
        phase = 'fire';
        phaseStart = now;
      } else if (phase === 'fire') {
        if (!didHit && elapsed >= 260) {
          didHit = true;
          onHitRef.current();
        }
        if (elapsed >= 1350) {
          phase = 'idle';
          phaseStart = now;
        }
      }

      const chargeAmt = phase === 'charge' ? Math.min(1, elapsed / 700) : 0;
      const fireAmt = phase === 'fire' ? Math.sin(Math.min(1, elapsed / 1350) * Math.PI) : 0;
      const subtleEye = Math.min(0.85, 0.14 + chargeAmt * 0.44 + fireAmt * 0.56);

      // Rock-steady dragon head — subtle calm breathing only
      const breathY = Math.sin(t * 1.8) * 0.9;
      const headScale = 1 + chargeAmt * 0.03 + fireAmt * 0.06 + Math.sin(t * 1.8) * 0.006;
      const headDown = fireAmt * 2.5 - chargeAmt * 0.8;
      if (headWrapRef.current) {
        headWrapRef.current.style.transform = `translate3d(-50%, ${(breathY + headDown).toFixed(2)}px, 0) scale(${headScale.toFixed(3)})`;
      }

      // Straight downward gripping TALONS ONLY
      const compact = boxW < 240;
      const clawOff = compact ? 50 : 56;
      const clawFlex = Math.sin(t * 1.8) * 0.35 + fireAmt * 1.0;
      if (leftClawRef.current) {
        leftClawRef.current.style.transform = `translate3d(calc(-50% - ${clawOff}px), ${clawFlex.toFixed(2)}px, 0)`;
      }
      if (rightClawRef.current) {
        rightClawRef.current.style.transform = `translate3d(calc(-50% + ${clawOff}px), ${clawFlex.toFixed(2)}px, 0) scaleX(-1)`;
      }

      const headRect = headWrapRef.current?.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      if (!headRect || canvasRect.width === 0) return;

      const hx = headRect.left - canvasRect.left;
      const hy = headRect.top - canvasRect.top;
      const hw = headRect.width;
      const hh = headRect.height;

      const dLx = hx + hw * 0.31;
      const dRx = hx + hw * 0.685;
      const dEy = hy + hh * 0.453;
      const mx = hx + hw * 0.5;
      const my = hy + hh * 0.745;
      const fLx = hx + hw * 0.38;
      const fRx = hx + hw * 0.615;
      const fY = hy + hh * 0.725;

      const pad = getPad();
      // Signal numeral centered cleanly at (50%, 64%)
      const targetDigitX = pad.side + boxW * 0.5;
      const targetDigitY = pad.top + boxH * 0.64;

      // Exact blue-eye pupil positions accounting for the slightly inset video frame (6px / 7px)
      const vInset = compact ? 6 : 7;
      const vidW = Math.max(80, boxW - vInset * 2);
      const vidH = Math.max(60, boxH - vInset * 2);
      const vidLx = pad.side + vInset + vidW * 0.215;
      const vidLy = pad.top + vInset + vidH * 0.432;
      const vidRx = pad.side + vInset + vidW * 0.782;
      const vidRy = pad.top + vInset + vidH * 0.388;

      // 1) Straight, smooth, magical sapphire-gold eye rays into the corner digit!
      if (phase === 'liquid') {
        const lp = Math.min(1, elapsed / 1500);
        const eyeAlpha = lp < 0.8 ? Math.min(1, lp * 4.5) : Math.max(0, (1 - lp) / 0.2);

        drawMagicIrisRing(vidLx, vidLy, eyeAlpha, 1);
        drawMagicIrisRing(vidRx, vidRy, eyeAlpha, -1);

        drawMagicEyeRay(vidLx, vidLy, targetDigitX, targetDigitY, lp, 0);
        drawMagicEyeRay(vidRx, vidRy, targetDigitX, targetDigitY, lp, 0.35);

        const poolR = 26 + Math.sin(lp * Math.PI) * 10;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const poolG = ctx.createRadialGradient(
          targetDigitX,
          targetDigitY,
          2,
          targetDigitX,
          targetDigitY,
          poolR,
        );
        poolG.addColorStop(0, `rgba(255, 252, 228, ${0.78 * eyeAlpha})`);
        poolG.addColorStop(0.45, `rgba(125, 211, 252, ${0.52 * eyeAlpha})`);
        poolG.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = poolG;
        ctx.beginPath();
        ctx.arc(targetDigitX, targetDigitY, poolR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (now - lastIceRingTime > 320 && lp > 0.16 && lp < 0.92) {
          lastIceRingTime = now;
          puffs.push({
            x: targetDigitX,
            y: targetDigitY,
            vx: 0,
            vy: 0,
            r: 6,
            life: 0,
            maxLife: 22,
            kind: 'iceRing',
          });
        }

        if (Math.random() < 0.38 * eyeAlpha && lp > 0.2) {
          const ang = Math.random() * Math.PI * 2;
          const sp = 1.3 + Math.random() * 2.0;
          puffs.push({
            x: targetDigitX + Math.cos(ang) * 3,
            y: targetDigitY + Math.sin(ang) * 3,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp,
            r: 1.5 + Math.random() * 1.2,
            life: 0,
            maxLife: 16 + Math.random() * 10,
            kind: 'shard',
          });
        }
      }

      // 2) Light shimmer on dragon eyes
      spawnSubtleEyeMote(dLx, dEy, subtleEye);
      spawnSubtleEyeMote(dRx, dEy, subtleEye);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eyeR = 4.8 + subtleEye * 5.6;
      for (const ex of [dLx, dRx]) {
        const eg = ctx.createRadialGradient(ex, dEy, 0.3, ex, dEy, eyeR);
        eg.addColorStop(0, `rgba(255, 246, 204, ${0.3 + subtleEye * 0.42})`);
        eg.addColorStop(0.45, `rgba(255, 134, 24, ${0.14 + subtleEye * 0.34})`);
        eg.addColorStop(1, 'rgba(180, 12, 12, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, dEy, eyeR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Focused molten throat flare deep inside the open snarling jaws
      const mouthHeat = Math.max(chargeAmt * 0.92, fireAmt);
      if (mouthHeat > 0.05) {
        const mg = ctx.createRadialGradient(mx, my, 1.5, mx, my, 12 + mouthHeat * 19);
        mg.addColorStop(0, `rgba(255, 255, 246, ${mouthHeat * 0.96})`);
        mg.addColorStop(0.32, `rgba(255, 208, 76, ${mouthHeat * 0.86})`);
        mg.addColorStop(0.68, `rgba(232, 36, 16, ${mouthHeat * 0.52})`);
        mg.addColorStop(1, 'rgba(120, 0, 8, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 12 + mouthHeat * 19, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const fangGlintAlpha =
        mouthHeat > 0.05
          ? Math.min(1, 0.45 + mouthHeat * 0.55)
          : Math.max(0, Math.sin(t * 2.1) - 0.65) * 1.4;
      if (fangGlintAlpha > 0.05) {
        const fSize = 3.5 + mouthHeat * 4.6 + Math.sin(t * 28) * mouthHeat * 1.0;
        drawFourPointGlint(fLx, fY, fSize, fangGlintAlpha, mouthHeat > 0.2 ? '#fff4bd' : '#e6f4ff');
        drawFourPointGlint(
          fRx,
          fY,
          fSize * 0.94,
          fangGlintAlpha,
          mouthHeat > 0.2 ? '#ffd978' : '#e6f4ff',
        );
      }
      if (mouthHeat > 0.15) {
        spawnFangEmber(fLx, fY, mouthHeat);
        spawnFangEmber(fRx, fY, mouthHeat);
      }

      // 3) Straight roaring fire beam from dragon's mouth down to the bottom-right corner digit!
      if (phase === 'fire') {
        drawAnimeFireBeam(mx, my, targetDigitX, targetDigitY, Math.max(0.2, fireAmt));
        spawnUniqueDragonFire(mx, my, targetDigitX, targetDigitY, now, fireAmt);
      }

      drawPuffs();
    };

    loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      {/* Left Straight Dragon Talons ONLY */}
      <img
        ref={leftClawRef}
        src={GRIP_CLAW_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ transform: 'translate3d(calc(-50% - 50px), 0, 0)' }}
        className="pointer-events-none absolute left-1/2 -top-[5px] sm:-top-[6px] w-[35px] sm:w-[39px] h-auto z-30 origin-top will-change-transform select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.92)]"
      />

      {/* Right Straight Dragon Talons ONLY */}
      <img
        ref={rightClawRef}
        src={GRIP_CLAW_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ transform: 'translate3d(calc(-50% + 50px), 0, 0) scaleX(-1)' }}
        className="pointer-events-none absolute left-1/2 -top-[5px] sm:-top-[6px] w-[35px] sm:w-[39px] h-auto z-30 origin-top will-change-transform select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.92)]"
      />

      {/* Steady Dark-Anime Dragon Head nested squarely on top rim */}
      <div
        ref={headWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-[80px] sm:-top-[88px] w-[86px] sm:w-[96px] z-30 origin-bottom will-change-transform select-none"
        style={{ transform: 'translate3d(-50%, 0, 0)' }}
      >
        <img
          src={GUARDIAN_HEAD_SRC}
          alt=""
          draggable={false}
          className="w-full h-auto block drop-shadow-[0_10px_18px_rgba(0,0,0,0.94)]"
        />
      </div>

      {/* Straight Magical Eye Rays + Dragon Mouth Fire Canvas */}
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-40"
      />
    </>
  );
}
