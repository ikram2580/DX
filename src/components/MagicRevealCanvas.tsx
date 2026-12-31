import { useEffect, useRef } from 'react';
import { getDigitTheme } from '../utils/signalEngine';

interface MagicRevealCanvasProps {
  ritualKey: number;
  targetDigit: number;
  isNumberLit: boolean;
  onSignalLockBurst: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'ember' | 'flame' | 'smoke' | 'ice' | 'steam' | 'snow' | 'drop';
  rot: number;
  vrot: number;
  turb: number;
}

/**
 * Overscanned High-DPI Anime Elemental Canvas spanning the box + BOTH flaming anime wings:
 *  - Continuous live flames burning directly ON both anime wing crests & feather tips
 *  - Continuous ambient frost-and-ember perimeter sparks tracing the octagonal frame border
 *  - Phase 1 (0.00s..1.20s): Roaring Dragon breathes Sub-Zero ICE BLIZZARD straight down into portal, freezing the number
 *  - Phase 2 (1.08s..2.05s): Flaming anime wings power-flap & hurl twin curved crescent FIRE WAVES into the frozen portal
 *  - Phase 3 (1.82s..2.68s): Ice crystal slowly cracks, melts with glowing magma veins, dripping water droplets & steam
 *  - Phase 4 (2.68s..3.60s): SUDDEN explosive fire ignition wraps the revealed single crystal digit in blazing flames
 */
export function MagicRevealCanvas({
  ritualKey,
  targetDigit,
  isNumberLit,
  onSignalLockBurst,
}: MagicRevealCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ritualRef = useRef<number>(0);
  const digitRef = useRef<number>(targetDigit);
  const litRef = useRef<boolean>(isNumberLit);
  const onBurstRef = useRef<() => void>(onSignalLockBurst);

  useEffect(() => {
    onBurstRef.current = onSignalLockBurst;
  }, [onSignalLockBurst]);

  useEffect(() => {
    digitRef.current = targetDigit;
  }, [targetDigit]);

  useEffect(() => {
    litRef.current = isNumberLit;
  }, [isNumberLit]);

  useEffect(() => {
    if (ritualKey > 0) ritualRef.current = ritualKey;
  }, [ritualKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let CW = 550;
    let CH = 330;
    let B = 250; // exact core box side length in CSS pixels
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      CW = Math.max(200, rect.width);
      CH = Math.max(120, rect.height);
      B = CW / 2.2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(CW * dpr);
      canvas.height = Math.floor(CH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Coordinate helpers: (0..1, 0..1) maps cleanly to exact core box frame landmarks
    const bx = (u: number) => (0.6 + u) * B;
    const by = (v: number) => (0.16 + v) * B;

    // Octagon perimeter vertices in core-box normalized coordinates
    const octPts: Array<[number, number]> = [
      [0.31, 0.11],
      [0.69, 0.11],
      [0.9, 0.32],
      [0.9, 0.71],
      [0.69, 0.91],
      [0.31, 0.91],
      [0.1, 0.71],
      [0.1, 0.32],
    ];

    const sampleOctagon = (sRaw: number): [number, number] => {
      const s = ((sRaw % 1) + 1) % 1;
      const idxF = s * octPts.length;
      const i0 = Math.floor(idxF) % octPts.length;
      const i1 = (i0 + 1) % octPts.length;
      const f = idxF - Math.floor(idxF);
      const x = octPts[i0][0] + (octPts[i1][0] - octPts[i0][0]) * f;
      const y = octPts[i0][1] + (octPts[i1][1] - octPts[i0][1]) * f;
      return [bx(x), by(y)];
    };

    const particles: Particle[] = [];
    let lastRitual = 0;
    let ritualStart = 0;
    let ritualActive = false;
    let burstFired = false;
    let steamFired = false;
    let afterglowUntil = 0;
    let t = 0;

    const drawLightning = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      segs: number,
      jitter: number,
      color: string,
      alpha: number,
      width: number,
    ) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segs; i++) {
        const u = i / segs;
        ctx.lineTo(
          x1 + (x2 - x1) * u + (Math.random() - 0.5) * jitter,
          y1 + (y2 - y1) * u + (Math.random() - 0.5) * jitter,
        );
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    // Sharp stylized anime flame tongue (distinct cel-shaded layered silhouette!)
    const drawAnimeFlameTongue = (
      x: number,
      y: number,
      w: number,
      h: number,
      tilt: number,
      alpha: number,
      phase: number,
    ) => {
      const sway = Math.sin(t * 14 + phase) * w * 0.45;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';

      // Outer blazing orange flame blade
      const gOut = ctx.createLinearGradient(0, 0, 0, -h);
      gOut.addColorStop(0, 'rgba(234,88,12,0.95)');
      gOut.addColorStop(0.5, 'rgba(249,115,22,0.92)');
      gOut.addColorStop(1, 'rgba(251,146,60,0.08)');
      ctx.fillStyle = gOut;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.quadraticCurveTo(-w * 0.62, -h * 0.46, sway, -h);
      ctx.quadraticCurveTo(w * 0.62, -h * 0.46, w * 0.5, 0);
      ctx.closePath();
      ctx.fill();

      // Inner bright amber-gold flame core
      const gIn = ctx.createLinearGradient(0, 0, 0, -h * 0.72);
      gIn.addColorStop(0, 'rgba(255,255,240,0.96)');
      gIn.addColorStop(0.42, 'rgba(254,240,138,0.94)');
      gIn.addColorStop(1, 'rgba(251,191,36,0.08)');
      ctx.fillStyle = gIn;
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, 0);
      ctx.quadraticCurveTo(-w * 0.34, -h * 0.34, sway * 0.58, -h * 0.72);
      ctx.quadraticCurveTo(w * 0.34, -h * 0.34, w * 0.28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawFirePuff = (x: number, y: number, r: number, heat: number, alpha: number) => {
      const g = ctx.createRadialGradient(x, y - r * 0.14, r * 0.08, x, y, r);
      if (heat > 0.7) {
        g.addColorStop(0, `rgba(255,255,245,${alpha})`);
        g.addColorStop(0.32, `rgba(254,240,138,${alpha * 0.94})`);
        g.addColorStop(0.66, `rgba(249,115,22,${alpha * 0.72})`);
        g.addColorStop(1, 'rgba(234,88,12,0)');
      } else {
        g.addColorStop(0, `rgba(254,215,170,${alpha * 0.85})`);
        g.addColorStop(0.4, `rgba(249,115,22,${alpha * 0.78})`);
        g.addColorStop(0.75, `rgba(194,65,12,${alpha * 0.42})`);
        g.addColorStop(1, 'rgba(124,45,18,0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawIceSpike = (
      cx: number,
      cy: number,
      angle: number,
      innerR: number,
      len: number,
      halfW: number,
      alpha: number,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      const g = ctx.createLinearGradient(innerR, 0, innerR + len, 0);
      g.addColorStop(0, 'rgba(255,255,255,0.96)');
      g.addColorStop(0.45, 'rgba(125,211,252,0.88)');
      g.addColorStop(1, 'rgba(56,189,248,0.14)');
      ctx.fillStyle = g;
      ctx.strokeStyle = 'rgba(224,247,255,0.95)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(innerR, -halfW);
      ctx.lineTo(innerR + len, 0);
      ctx.lineTo(innerR, halfW);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawHexagon = (
      cx: number,
      cy: number,
      r: number,
      rot: number,
      stroke: string,
      fill: string,
      alpha: number,
      lw: number,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
      ctx.restore();
    };

    const drawForgingDigit = (
      cx: number,
      cy: number,
      mode: 'ice' | 'melting' | 'fire',
      alpha: number,
      scale: number,
    ) => {
      const text = String(digitRef.current);
      const fs = Math.round(B * 0.215);
      ctx.save();
      ctx.translate(cx, cy + fs * 0.04);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${fs}px "Outfit", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (mode === 'ice') {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 24;
        const ig = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
        ig.addColorStop(0, '#ffffff');
        ig.addColorStop(0.45, '#bae6fd');
        ig.addColorStop(0.85, '#38bdf8');
        ig.addColorStop(1, '#818cf8');
        ctx.fillStyle = ig;
        ctx.fillText(text, 0, 0);
        ctx.strokeStyle = '#e0f7ff';
        ctx.lineWidth = 2.0;
        ctx.strokeText(text, 0, 0);
      } else if (mode === 'melting') {
        ctx.shadowColor = '#fb923c';
        ctx.shadowBlur = 22;
        const mg = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
        mg.addColorStop(0, '#e0f7ff');
        mg.addColorStop(0.4, '#fde68a');
        mg.addColorStop(0.8, '#fb923c');
        mg.addColorStop(1, '#ea580c');
        ctx.fillStyle = mg;
        ctx.fillText(text, 0, 0);
        ctx.strokeStyle = '#fff7ed';
        ctx.lineWidth = 1.8;
        ctx.strokeText(text, 0, 0);
      } else {
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 28;
        const fg = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.32, '#fef08a');
        fg.addColorStop(0.7, '#fb923c');
        fg.addColorStop(1, '#dc2626');
        ctx.fillStyle = fg;
        ctx.fillText(text, 0, 0);
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2.0;
        ctx.strokeText(text, 0, 0);
      }
      ctx.restore();
    };

    // Draw sweeping anime crescent fire slash hurled from a wing toward portal
    const drawWingFireWave = (
      startX: number,
      startY: number,
      endX: number,
      endY: number,
      progress: number,
      side: -1 | 1,
    ) => {
      const p = Math.max(0, Math.min(1, progress));
      const ease = 1 - Math.pow(1 - p, 2.2);
      const ctrlX = (startX + endX) * 0.5 + side * B * 0.08;
      const ctrlY = Math.min(startY, endY) - B * 0.14;
      const u = ease;
      const x = (1 - u) * (1 - u) * startX + 2 * (1 - u) * u * ctrlX + u * u * endX;
      const y = (1 - u) * (1 - u) * startY + 2 * (1 - u) * u * ctrlY + u * u * endY;
      const ang = Math.atan2(endY - startY, endX - startX);
      const alpha = Math.sin(p * Math.PI) * 0.98;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      // Trailing flame arc
      const r = B * (0.095 + p * 0.05);
      const cg = ctx.createRadialGradient(-r * 0.25, 0, 2, 0, 0, r * 1.25);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.28, '#fef08a');
      cg.addColorStop(0.62, 'rgba(249,115,22,0.88)');
      cg.addColorStop(1, 'rgba(234,88,12,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.95, -Math.PI * 0.62, Math.PI * 0.62);
      ctx.quadraticCurveTo(-r * 0.55, 0, Math.cos(-Math.PI * 0.62) * r * 0.95, Math.sin(-Math.PI * 0.62) * r * 0.95);
      ctx.fill();

      // Razor bright white-gold crescent edge
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-r * 0.14, 0, r * 0.85, -Math.PI * 0.52, Math.PI * 0.52);
      ctx.stroke();
      ctx.restore();

      // Shed glowing ember trail
      if (Math.random() < 0.92) {
        particles.push({
          x: x + (Math.random() - 0.5) * B * 0.08,
          y: y + (Math.random() - 0.5) * B * 0.08,
          vx: -side * (1.2 + Math.random() * 1.8),
          vy: (Math.random() - 0.6) * 2.2,
          size: 1.8 + Math.random() * 2.4,
          life: 0,
          maxLife: 18 + Math.random() * 14,
          color: Math.random() < 0.45 ? '#fef08a' : '#fb923c',
          kind: 'ember',
          rot: 0,
          vrot: 0,
          turb: Math.random() * 6,
        });
      }
    };

    const spawnFireIgnitionBurst = (cx: number, cy: number) => {
      const theme = getDigitTheme(digitRef.current);
      const shardColors = ['#ffffff', '#fef08a', '#fb923c', '#f97316', '#7dd3fc', theme.iceAccent];
      for (let i = 0; i < 46; i++) {
        const ang = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.18;
        const spd = 2.2 + Math.random() * 6.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.4,
          size: 2.2 + Math.random() * 3.8,
          life: 0,
          maxLife: 26 + Math.random() * 20,
          color: shardColors[i % shardColors.length],
          kind: i % 3 === 0 ? 'ice' : 'ember',
          rot: ang,
          vrot: (Math.random() - 0.5) * 0.22,
          turb: Math.random() * 6,
        });
      }
      // Upward blazing flame ring burst
      for (let f = 0; f < 18; f++) {
        const a = (Math.PI * 2 * f) / 18;
        particles.push({
          x: cx + Math.cos(a) * B * 0.08,
          y: cy + Math.sin(a) * B * 0.08,
          vx: Math.cos(a) * (1.2 + Math.random() * 2.0),
          vy: Math.sin(a) * 1.1 - 1.9 - Math.random() * 1.6,
          size: B * (0.048 + Math.random() * 0.045),
          life: 0,
          maxLife: 20 + Math.random() * 14,
          color: '',
          kind: 'flame',
          rot: 0,
          vrot: 0,
          turb: 0.88,
        });
      }
    };

    const spawnSteamCloud = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const sp = 0.8 + Math.random() * 2.2;
        particles.push({
          x: cx + Math.cos(a) * B * 0.05,
          y: cy + Math.sin(a) * B * 0.05,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1.0,
          size: B * (0.055 + Math.random() * 0.05),
          life: 0,
          maxLife: 34 + Math.random() * 18,
          color: i % 2 === 0 ? 'rgba(240,249,255,0.52)' : 'rgba(186,230,253,0.34)',
          kind: 'steam',
          rot: 0,
          vrot: 0,
          turb: 0,
        });
      }
    };

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const now = performance.now();
      t += 0.052;
      ctx.clearRect(0, 0, CW, CH);

      const cx = bx(0.5);
      const cy = by(0.658); // Exact dark crystal portal center
      const mx = bx(0.5);
      const my = by(0.308); // Exact roaring anime dragon open jaw

      if (ritualRef.current !== lastRitual) {
        lastRitual = ritualRef.current;
        if (prefersReduced) {
          onBurstRef.current();
          ritualActive = false;
        } else {
          ritualActive = true;
          ritualStart = now;
          burstFired = false;
          steamFired = false;
        }
      }

      const powerFlapBoost = ritualActive && now - ritualStart >= 6100 && now - ritualStart < 8200 ? 1.55 : 1.0;

      // ─── 1) ALWAYS-ALIVE ANIME FLAMES BURNING ON BOTH WINGS ───
      if (!prefersReduced) {
        const wingAnchors: Array<[number, number, number]> = [
          [-0.08, 0.25, 0.12],
          [-0.22, 0.22, -0.1],
          [-0.36, 0.28, -0.22],
          [-0.48, 0.36, -0.34],
          [-0.56, 0.44, -0.4],
        ];
        for (let i = 0; i < wingAnchors.length; i++) {
          const [dx, vy, tilt] = wingAnchors[i];
          const wSize = B * (0.048 + (i % 2) * 0.016) * powerFlapBoost;
          const hSize = B * (0.085 + (i % 3) * 0.028) * powerFlapBoost * (0.85 + Math.sin(t * 9 + i * 1.4) * 0.22);
          // Left wing burning flames
          drawAnimeFlameTongue(bx(dx), by(vy + Math.sin(t * 3.1) * 0.018), wSize, hSize, tilt, 0.86, i * 1.7);
          // Right wing burning flames (mirrored!)
          drawAnimeFlameTongue(bx(1 - dx), by(vy + Math.sin(t * 3.1) * 0.018), wSize, hSize, -tilt, 0.86, i * 1.7 + 2.5);
        }

        // Embers constantly lifting off both burning anime wings
        if (Math.random() < (powerFlapBoost > 1 ? 0.72 : 0.34)) {
          const side = Math.random() < 0.5 ? -1 : 1;
          const dist = 0.1 + Math.random() * 0.46;
          particles.push({
            x: bx(side < 0 ? -dist : 1 + dist),
            y: by(0.24 + Math.random() * 0.22),
            vx: (Math.random() - 0.5) * 0.7 + side * 0.18,
            vy: -(0.75 + Math.random() * 1.25),
            size: 1.5 + Math.random() * 1.9,
            life: 0,
            maxLife: 28 + Math.random() * 24,
            color: Math.random() < 0.48 ? '#fef08a' : '#fb923c',
            kind: 'ember',
            rot: 0,
            vrot: 0,
            turb: Math.random() * 6,
          });
        }

        // ─── 2) ALWAYS-ALIVE BOX PERIMETER AURA SPARKS (tracing all 4 edges!) ───
        for (let k = 0; k < 2; k++) {
          const base = t * 0.16 + k * 0.5;
          const isFire = k === 1;
          const [px, py] = sampleOctagon(base);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createRadialGradient(px, py, 0.5, px, py, B * 0.055);
          if (isFire) {
            pg.addColorStop(0, '#fffbeb');
            pg.addColorStop(0.35, 'rgba(251,146,60,0.85)');
            pg.addColorStop(1, 'rgba(234,88,12,0)');
          } else {
            pg.addColorStop(0, '#ffffff');
            pg.addColorStop(0.35, 'rgba(125,211,252,0.88)');
            pg.addColorStop(1, 'rgba(56,189,248,0)');
          }
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(px, py, B * 0.055, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (Math.random() < 0.24) {
            particles.push({
              x: px,
              y: py,
              vx: (Math.random() - 0.5) * 0.45,
              vy: -(0.35 + Math.random() * 0.55),
              size: 1.3 + Math.random() * 1.4,
              life: 0,
              maxLife: 24 + Math.random() * 18,
              color: isFire ? '#fde047' : '#bae6fd',
              kind: isFire ? 'ember' : 'snow',
              rot: 0,
              vrot: 0,
              turb: Math.random() * 6,
            });
          }
        }
      }

      // ─── 3) SUBTLE RISING EMBER WISPS ONLY (Fire itself burns strictly INSIDE the ENTIRE number SVG!) ───
      if (!ritualActive && litRef.current && !prefersReduced) {
        if (Math.random() < 0.28) {
          particles.push({
            x: cx + (Math.random() - 0.5) * B * 0.16,
            y: cy + B * (0.04 - Math.random() * 0.11),
            vx: (Math.random() - 0.5) * 0.45,
            vy: -(0.55 + Math.random() * 0.9),
            size: 1.2 + Math.random() * 1.4,
            life: 0,
            maxLife: 20 + Math.random() * 16,
            color: Math.random() < 0.5 ? '#fef08a' : '#fb923c',
            kind: 'ember',
            rot: 0,
            vrot: 0,
            turb: Math.random() * 6,
          });
        }
      }

      // ─── 4) SLOW CINEMATIC 9.6s ANIME ICE-FREEZE → FROZEN HOLD → WING FIRE → MELT → SUDDEN IGNITION ───
      if (ritualActive) {
        const elapsed = now - ritualStart;
        const total = 9600;

        if (elapsed >= 7480 && !steamFired) {
          steamFired = true;
          spawnSteamCloud(cx, cy, 18);
        }
        if (elapsed >= 8800 && !burstFired) {
          burstFired = true;
          afterglowUntil = now + 99999999;
          spawnFireIgnitionBurst(cx, cy);
          onBurstRef.current();
        }

        // ── PHASE 1 (0..2500ms): Slow Dragon Ice-Breath & Gradual Crystal Freezing ──
        if (elapsed < 2500) {
          const p1 = elapsed / 2500;
          const reach = Math.min(1, p1 / 0.36);
          const fadeOut = elapsed > 2050 ? Math.max(0, 1 - (elapsed - 2050) / 450) : 1;
          const endY = my + (cy - my) * reach;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (const ex of [bx(0.468), bx(0.532)]) {
            const eg = ctx.createRadialGradient(ex, by(0.216), 1, ex, by(0.216), B * 0.055);
            eg.addColorStop(0, '#ffffff');
            eg.addColorStop(0.35, '#bae6fd');
            eg.addColorStop(0.75, 'rgba(56,189,248,0.62)');
            eg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.arc(ex, by(0.216), B * 0.055, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          if (Math.random() < 0.52) {
            drawLightning(bx(0.425), by(0.02), mx, my, 5, 8, '#e0f7ff', 0.62 * fadeOut, 1.4);
            drawLightning(bx(0.575), by(0.02), mx, my, 5, 8, '#38bdf8', 0.62 * fadeOut, 1.4);
          }

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fadeOut;
          const coneW = B * 0.145 * reach;
          const bg = ctx.createLinearGradient(mx, my, mx, endY);
          bg.addColorStop(0, 'rgba(255,255,255,0.94)');
          bg.addColorStop(0.32, 'rgba(186,230,253,0.88)');
          bg.addColorStop(0.75, 'rgba(56,189,248,0.58)');
          bg.addColorStop(1, 'rgba(14,165,233,0.12)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(mx - B * 0.018, my);
          ctx.quadraticCurveTo(mx + Math.sin(t * 14) * 5, (my + endY) * 0.52, mx - coneW, endY);
          ctx.lineTo(mx + coneW, endY);
          ctx.quadraticCurveTo(mx - Math.sin(t * 12) * 5, (my + endY) * 0.52, mx + B * 0.018, my);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          for (let i = 0; i < 3; i++) {
            const frac = Math.random();
            particles.push({
              x: mx + (Math.random() - 0.5) * B * (0.04 + frac * 0.2),
              y: my + frac * (endY - my),
              vx: (Math.random() - 0.5) * 1.1,
              vy: 1.5 + Math.random() * 1.8,
              size: 1.5 + Math.random() * 2.0,
              life: 0,
              maxLife: 22 + Math.random() * 12,
              color: i % 2 === 0 ? '#ffffff' : '#7dd3fc',
              kind: 'snow',
              rot: 0,
              vrot: 0,
              turb: 0,
            });
          }

          // Ice slowly grows and encases the digit!
          if (p1 > 0.28) {
            const fa = Math.min(1, (p1 - 0.28) / 0.68);
            drawHexagon(cx, cy, B * 0.172, t * 0.18, 'rgba(224,247,255,0.92)', 'rgba(56,189,248,0.22)', fa, 2.0);
            for (let s = 0; s < 12; s++) {
              const a = (Math.PI * 2 * s) / 12 + 0.12;
              const lg = s % 2 === 0;
              drawIceSpike(cx, cy, a, B * 0.105, B * (lg ? 0.078 : 0.048) * fa, lg ? 4.4 : 2.8, 0.9 * fa);
            }
            drawForgingDigit(cx, cy, 'ice', 0.96, 0.96 + (1 - fa) * 0.06);
          }
        }

        // ── PHASE 2 (2500..6600ms): Deep Shimmering Frozen Hold (~4.1s pure solid ice!) ──
        if (elapsed >= 2500 && elapsed < 6600) {
          const pulse = 0.9 + Math.sin(t * 2.6) * 0.08;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const halo = ctx.createRadialGradient(cx, cy, B * 0.02, cx, cy, B * 0.22);
          halo.addColorStop(0, `rgba(186,230,253,${0.26 * pulse})`);
          halo.addColorStop(0.65, `rgba(56,189,248,${0.18 * pulse})`);
          halo.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, cy, B * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawHexagon(cx, cy, B * 0.172, t * 0.1, 'rgba(224,247,255,0.95)', 'rgba(56,189,248,0.26)', 0.96, 2.2);
          drawHexagon(cx, cy, B * 0.135, -t * 0.08 + Math.PI / 6, 'rgba(186,230,253,0.72)', 'rgba(255,255,255,0.1)', 0.8, 1.1);
          for (let s = 0; s < 12; s++) {
            const a = (Math.PI * 2 * s) / 12 + 0.12;
            const lg = s % 2 === 0;
            drawIceSpike(cx, cy, a, B * 0.105, B * (lg ? 0.078 : 0.048), lg ? 4.4 : 2.8, 0.92);
          }
          drawForgingDigit(cx, cy, 'ice', 0.98, 1.0);

          if (Math.random() < 0.35) {
            const a = Math.random() * Math.PI * 2;
            const d = B * (0.08 + Math.random() * 0.13);
            particles.push({
              x: cx + Math.cos(a) * d,
              y: cy + Math.sin(a) * d,
              vx: (Math.random() - 0.5) * 0.35,
              vy: 0.35 + Math.random() * 0.55,
              size: 1.4 + Math.random() * 1.4,
              life: 0,
              maxLife: 28 + Math.random() * 16,
              color: '#e0f7ff',
              kind: 'snow',
              rot: 0,
              vrot: 0,
              turb: 0,
            });
          }
        }

        // ── PHASE 3 (6400..7700ms): Flaming Anime Wings Flap Hard & Hurl Curved Fire Waves! ──
        if (elapsed >= 6400 && elapsed < 7700) {
          const p3 = (elapsed - 6400) / 1300;
          if (elapsed < 7560) {
            drawHexagon(cx, cy, B * 0.172, t * 0.12, 'rgba(224,247,255,0.94)', 'rgba(56,189,248,0.25)', 0.95, 2.2);
            for (let s = 0; s < 12; s++) {
              const a = (Math.PI * 2 * s) / 12 + 0.12;
              const lg = s % 2 === 0;
              drawIceSpike(cx, cy, a, B * 0.105, B * (lg ? 0.078 : 0.048), lg ? 4.4 : 2.8, 0.92);
            }
            drawForgingDigit(cx, cy, 'ice', 0.96, 1.0);
          }

          const wave1 = Math.min(1, p3 / 0.65);
          if (wave1 > 0 && wave1 < 1) {
            drawWingFireWave(bx(-0.34), by(0.32), cx, cy, wave1, -1);
            drawWingFireWave(bx(1.34), by(0.32), cx, cy, wave1, 1);
          }
          const wave2 = Math.min(1, Math.max(0, (p3 - 0.3) / 0.68));
          if (wave2 > 0 && wave2 < 1) {
            drawWingFireWave(bx(-0.46), by(0.42), cx, cy, wave2, -1);
            drawWingFireWave(bx(1.46), by(0.42), cx, cy, wave2, 1);
          }
        }

        // ── PHASE 4 (7500..8800ms): Slow Ice Melt with Glowing Cracks, Water Drops & Steam! ──
        if (elapsed >= 7500 && elapsed < 8800) {
          const mp = (elapsed - 7500) / 1300;
          const iceLeft = Math.max(0, 1 - mp);
          const cageR = B * (0.172 * (0.7 + 0.3 * iceLeft));

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawFirePuff(cx, cy, B * (0.09 + mp * 0.11), 0.55 + mp * 0.4, mp * 0.56);
          ctx.restore();

          drawHexagon(cx, cy, cageR, t * 0.1, `rgba(224,247,255,${0.9 * iceLeft})`, `rgba(125,211,252,${0.26 * iceLeft})`, 1, 2.0 * iceLeft + 0.4);
          for (let s = 0; s < 12; s++) {
            const a = (Math.PI * 2 * s) / 12 + 0.12;
            const lg = s % 2 === 0;
            drawIceSpike(cx, cy, a, B * (0.095 * (0.76 + 0.24 * iceLeft)), B * (lg ? 0.075 : 0.045) * iceLeft, lg ? 4.2 : 2.8, 0.9 * iceLeft);
          }

          if (mp > 0.16) {
            for (let c = 0; c < 4; c++) {
              const ca = (Math.PI * 2 * c) / 4 + 0.38;
              drawLightning(
                cx,
                cy,
                cx + Math.cos(ca) * cageR * 1.15,
                cy + Math.sin(ca) * cageR * 1.15,
                4,
                5,
                c % 2 === 0 ? '#fef08a' : '#fb923c',
                Math.min(1, (mp - 0.12) * 1.3),
                1.8,
              );
            }
          }

          if (Math.random() < 0.7) {
            particles.push({
              x: cx + (Math.random() - 0.5) * cageR * 1.5,
              y: cy + cageR * 0.55,
              vx: (Math.random() - 0.5) * 0.45,
              vy: 1.6 + Math.random() * 1.6,
              size: 2.0 + Math.random() * 2.0,
              life: 0,
              maxLife: 24 + Math.random() * 12,
              color: '#bae6fd',
              kind: 'drop',
              rot: 0,
              vrot: 0,
              turb: 0,
            });
          }
          if (Math.random() < 0.5) {
            particles.push({
              x: cx + (Math.random() - 0.5) * cageR * 1.3,
              y: cy - cageR * 0.3,
              vx: (Math.random() - 0.5) * 0.75,
              vy: -(1.1 + Math.random() * 1.1),
              size: B * (0.045 + Math.random() * 0.038),
              life: 0,
              maxLife: 24 + Math.random() * 12,
              color: 'rgba(240,249,255,0.42)',
              kind: 'steam',
              rot: 0,
              vrot: 0,
              turb: 0,
            });
          }

          drawForgingDigit(cx, cy, mp < 0.52 ? 'ice' : 'melting', 0.98, 1.0 + mp * 0.05);
        }

        // ── PHASE 5 (8800..9600ms): SUDDEN FLASH IGNITION! Number converts completely into living fire! ──
        if (elapsed >= 8800) {
          const bp = Math.min(1, (elapsed - 8800) / 800);
          const alpha = Math.max(0, 1 - bp);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawFirePuff(cx, cy, B * (0.24 + bp * 0.06), 0.95, alpha * 0.85);

          const wr = B * (0.11 + bp * 0.44);
          ctx.strokeStyle = `rgba(251,146,60,${alpha * 0.95})`;
          ctx.lineWidth = 3.5 * alpha;
          ctx.beginPath();
          ctx.arc(cx, cy, wr, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(254,240,138,${alpha * 0.85})`;
          ctx.lineWidth = 2.2 * alpha;
          ctx.beginPath();
          ctx.arc(cx, cy, wr * 0.76, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (elapsed >= total) ritualActive = false;
      }

      // Render smoke behind additive fire/ice
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.kind !== 'smoke') continue;
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.size *= 1.015;
        const pct = p.life / p.maxLife;
        if (pct >= 1) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.sin(pct * Math.PI) * 0.5;
        const sg = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.size);
        sg.addColorStop(0, p.color);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render active particles: flames, embers, steam, snow, water droplets & ice shards
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx + (p.kind === 'ember' ? Math.sin(t * 6 + p.turb) * 0.48 : 0);
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.kind === 'ice') {
          p.vx *= 0.94;
          p.vy *= 0.94;
        } else if (p.kind === 'flame') {
          p.size *= 0.96;
        } else if (p.kind === 'drop') {
          p.vy += 0.14; // gravity drip!
        }
        const pct = p.life / p.maxLife;
        if (pct >= 1) {
          particles.splice(i, 1);
          continue;
        }

        if (p.kind === 'flame') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawFirePuff(p.x, p.y, p.size, Math.max(0.15, (1 - pct) * p.turb), (1 - pct) * 0.88);
          ctx.restore();
        } else if (p.kind === 'steam') {
          ctx.save();
          ctx.globalAlpha = Math.sin(pct * Math.PI) * 0.52;
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
          g.addColorStop(0, p.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'drop') {
          ctx.save();
          ctx.globalAlpha = (1 - pct) * 0.9;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - p.size * 1.4);
          ctx.quadraticCurveTo(p.x + p.size * 0.9, p.y + p.size * 0.4, p.x, p.y + p.size);
          ctx.quadraticCurveTo(p.x - p.size * 0.9, p.y + p.size * 0.4, p.x, p.y - p.size * 1.4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'snow') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.sin(pct * Math.PI) * 0.86;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'ember') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - pct;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.95;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - pct;
          ctx.fillStyle = p.color;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.moveTo(p.size * 1.9, 0);
          ctx.lineTo(0, p.size * 0.55);
          ctx.lineTo(-p.size * 1.15, 0);
          ctx.lineTo(0, -p.size * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    };

    loop();
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -left-[60%] -top-[16%] w-[220%] h-[132%] z-25"
    />
  );
}
