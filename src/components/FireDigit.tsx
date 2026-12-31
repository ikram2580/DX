import { useEffect, useRef } from 'react';

interface FireDigitProps {
  digit: number;
  size?: number;
  /** False = frozen crystalline ICE numeral; True = fiercely blazing unique fire ("দাউ দাউ করে জ্বলে") */
  ignited?: boolean;
}

interface FlameLick {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  hue: 'white' | 'gold' | 'amber' | 'crimson' | 'plasma';
}

interface Particle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
  decay: number;
  kind: 'gold' | 'crimson' | 'ice' | 'aqua';
}

/**
 * Renders a bold numeral crystallized in frosted ICE from the video's liquid gold-water eye streams,
 * then erupts into fierce, roaring, unique live fire licking both inside and off the top edges
 * once the perched guardian dragon sets it ablaze.
 */
export function FireDigit({ digit, size = 98, ignited = true }: FireDigitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ignitedRef = useRef<boolean>(ignited);
  const clamped = Math.max(0, Math.min(9, Math.floor(digit)));
  const char = String(clamped);

  useEffect(() => {
    ignitedRef.current = ignited;
  }, [ignited]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 200;
    const H = 200;
    canvas.width = W;
    canvas.height = H;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = W;
    maskCanvas.height = H;
    const mctx = maskCanvas.getContext('2d');
    if (!mctx) return;

    const bufCanvas = document.createElement('canvas');
    bufCanvas.width = W;
    bufCanvas.height = H;
    const bctx = bufCanvas.getContext('2d');
    if (!bctx) return;

    const fontSpec = '900 132px "Outfit", "Arial Black", sans-serif';
    const centerX = W / 2;
    const baselineY = H / 2 + 4;

    const drawGlyph = (target: CanvasRenderingContext2D, mode: 'fill' | 'stroke') => {
      target.font = fontSpec;
      target.textAlign = 'center';
      target.textBaseline = 'middle';
      if (mode === 'fill') target.fillText(char, centerX, baselineY);
      else target.strokeText(char, centerX, baselineY);
    };

    const drawMask = () => {
      mctx.clearRect(0, 0, W, H);
      mctx.fillStyle = '#ffffff';
      drawGlyph(mctx, 'fill');
    };
    drawMask();

    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (alive) drawMask();
      });
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const innerFlames: FlameLick[] = [];
    const outerTongues: FlameLick[] = [];
    const particles: Particle[] = [];

    const spawnInnerFlame = (initial = false) => {
      const r = Math.random();
      const hue: FlameLick['hue'] =
        r < 0.14 ? 'plasma' : r < 0.3 ? 'white' : r < 0.58 ? 'gold' : r < 0.84 ? 'amber' : 'crimson';
      innerFlames.push({
        x: 42 + Math.random() * (W - 84),
        y: initial ? 45 + Math.random() * (H - 60) : 158 + Math.random() * 22,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -(2.4 + Math.random() * 3.1),
        r: hue === 'plasma' ? 12 + Math.random() * 10 : 18 + Math.random() * 24,
        life: initial ? Math.random() * 24 : 0,
        maxLife: 30 + Math.random() * 30,
        hue,
      });
    };

    const spawnOuterTongue = () => {
      const r = Math.random();
      const hue: FlameLick['hue'] = r < 0.25 ? 'gold' : r < 0.65 ? 'amber' : 'crimson';
      outerTongues.push({
        x: 56 + Math.random() * 88,
        y: 66 + Math.random() * 68,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(2.2 + Math.random() * 2.8),
        r: 9 + Math.random() * 12,
        life: 0,
        maxLife: 24 + Math.random() * 18,
        hue,
      });
    };

    for (let i = 0; i < 65; i++) spawnInnerFlame(true);

    const paintFlame = (target: CanvasRenderingContext2D, f: FlameLick, alpha: number) => {
      const g = target.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
      if (f.hue === 'plasma') {
        g.addColorStop(0, `rgba(240, 252, 255, ${alpha})`);
        g.addColorStop(0.42, `rgba(255, 224, 128, ${alpha * 0.85})`);
        g.addColorStop(1, 'rgba(255, 92, 16, 0)');
      } else if (f.hue === 'white') {
        g.addColorStop(0, `rgba(255, 253, 224, ${alpha})`);
        g.addColorStop(0.45, `rgba(255, 212, 72, ${alpha * 0.88})`);
        g.addColorStop(1, 'rgba(255, 90, 0, 0)');
      } else if (f.hue === 'gold') {
        g.addColorStop(0, `rgba(255, 218, 72, ${alpha})`);
        g.addColorStop(0.52, `rgba(255, 118, 12, ${alpha * 0.8})`);
        g.addColorStop(1, 'rgba(200, 12, 12, 0)');
      } else if (f.hue === 'amber') {
        g.addColorStop(0, `rgba(255, 128, 18, ${alpha})`);
        g.addColorStop(0.55, `rgba(235, 26, 14, ${alpha * 0.72})`);
        g.addColorStop(1, 'rgba(130, 0, 8, 0)');
      } else {
        g.addColorStop(0, `rgba(245, 32, 22, ${alpha * 0.9})`);
        g.addColorStop(0.55, `rgba(165, 6, 12, ${alpha * 0.62})`);
        g.addColorStop(1, 'rgba(55, 0, 4, 0)');
      }
      target.fillStyle = g;
      target.beginPath();
      target.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      target.fill();
    };

    let rafId = 0;
    let tick = 0;
    let igniteAmt = ignitedRef.current ? 1 : 0;
    let wasIgnited = ignitedRef.current;
    let flashBurst = 0;

    const renderFrame = () => {
      if (!alive) return;
      if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
      if (document.hidden) return;

      tick += 0.088;

      const isIgnited = ignitedRef.current;
      if (isIgnited && !wasIgnited) {
        flashBurst = 1;
        for (let i = 0; i < 34; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 2.0 + Math.random() * 4.8;
          particles.push({
            x: centerX + (Math.random() - 0.5) * 32,
            y: baselineY + (Math.random() - 0.5) * 30,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 1.4,
            r: 1.4 + Math.random() * 2.5,
            alpha: 1,
            decay: 0.019 + Math.random() * 0.016,
            kind: i % 4 === 0 ? 'ice' : i % 3 === 0 ? 'aqua' : i % 2 === 0 ? 'gold' : 'crimson',
          });
        }
      }
      wasIgnited = isIgnited;

      const target = isIgnited ? 1 : 0;
      igniteAmt += (target - igniteAmt) * (isIgnited ? 0.14 : 0.4);
      if (Math.abs(target - igniteAmt) < 0.008) igniteAmt = target;
      flashBurst = Math.max(0, flashBurst - 0.048);

      ctx.clearRect(0, 0, W, H);

      // Sharp sculpted anime flame tongues licking UPWARD off the burning numeral ("দাউ দাউ করে জ্বলে")!
      if (igniteAmt > 0.12) {
        for (let k = 0; k < 2; k++) {
          if (Math.random() < 0.78 * igniteAmt) spawnOuterTongue();
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = outerTongues.length - 1; i >= 0; i--) {
          const f = outerTongues[i];
          f.life += 1;
          const sway = Math.sin(tick * 3.4 + i * 1.3) * 1.25;
          f.x += f.vx + sway * 0.65;
          f.y += f.vy * 1.08;
          f.r *= 0.966;
          const lp = f.life / f.maxLife;
          if (lp >= 1 || f.r < 2.1) {
            outerTongues.splice(i, 1);
            continue;
          }
          const a = Math.sin(lp * Math.PI) * 0.72 * igniteAmt;
          const w = f.r * 0.68;
          const h = f.r * 2.15;
          const tilt = sway * 3.2;

          // Outer sculpted teardrop flame
          const fg = ctx.createLinearGradient(f.x, f.y + h * 0.35, f.x + tilt, f.y - h);
          if (f.hue === 'gold') {
            fg.addColorStop(0, `rgba(255, 244, 180, ${a})`);
            fg.addColorStop(0.42, `rgba(255, 166, 32, ${a * 0.88})`);
            fg.addColorStop(1, 'rgba(220, 26, 12, 0)');
          } else if (f.hue === 'amber') {
            fg.addColorStop(0, `rgba(255, 198, 68, ${a})`);
            fg.addColorStop(0.48, `rgba(248, 62, 16, ${a * 0.82})`);
            fg.addColorStop(1, 'rgba(155, 6, 14, 0)');
          } else {
            fg.addColorStop(0, `rgba(255, 108, 36, ${a * 0.92})`);
            fg.addColorStop(0.55, `rgba(205, 16, 18, ${a * 0.68})`);
            fg.addColorStop(1, 'rgba(70, 0, 8, 0)');
          }
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(f.x, f.y + h * 0.32);
          ctx.bezierCurveTo(f.x - w, f.y + h * 0.05, f.x - w * 0.85, f.y - h * 0.45, f.x + tilt, f.y - h);
          ctx.bezierCurveTo(f.x + w * 0.85, f.y - h * 0.45, f.x + w, f.y + h * 0.05, f.x, f.y + h * 0.32);
          ctx.closePath();
          ctx.fill();

          // Bright yellow-white razor inner core flame
          if (f.hue !== 'crimson') {
            ctx.fillStyle = `rgba(255, 250, 212, ${a * 0.58})`;
            ctx.beginPath();
            ctx.moveTo(f.x, f.y + h * 0.22);
            ctx.quadraticCurveTo(f.x - w * 0.42, f.y - h * 0.12, f.x + tilt * 0.55, f.y - h * 0.58);
            ctx.quadraticCurveTo(f.x + w * 0.42, f.y - h * 0.12, f.x, f.y + h * 0.22);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Soft outer glow halo
      ctx.save();
      if (igniteAmt > 0.05) {
        ctx.shadowColor = `rgba(255, 58, 16, ${0.95 * igniteAmt})`;
        ctx.shadowBlur = 26;
        ctx.fillStyle = `rgba(255, 36, 16, ${0.52 * igniteAmt})`;
        drawGlyph(ctx, 'fill');
      }
      if (igniteAmt < 0.95) {
        const iceA = 1 - igniteAmt;
        ctx.shadowColor = `rgba(125, 211, 252, ${0.88 * iceA})`;
        ctx.shadowBlur = 20;
        ctx.fillStyle = `rgba(186, 230, 253, ${0.38 * iceA})`;
        drawGlyph(ctx, 'fill');
      }
      ctx.restore();

      // Dark backing rim for razor contrast
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = igniteAmt > 0.5 ? 'rgba(10, 2, 3, 0.92)' : 'rgba(6, 16, 36, 0.9)';
      drawGlyph(ctx, 'stroke');
      ctx.restore();

      // 1) Frosted crystalline ICE numeral with subtle liquid-gold sheen edge
      if (igniteAmt < 0.99) {
        const iceAlpha = 1 - igniteAmt * 0.94;
        bctx.globalCompositeOperation = 'source-over';
        bctx.clearRect(0, 0, W, H);

        const iceGrad = bctx.createLinearGradient(0, 32, 0, 168);
        iceGrad.addColorStop(0, '#ffffff');
        iceGrad.addColorStop(0.24, '#e0f7ff');
        iceGrad.addColorStop(0.55, '#7dd3fc');
        iceGrad.addColorStop(0.84, '#38bdf8');
        iceGrad.addColorStop(1, '#fff3c4');
        bctx.fillStyle = iceGrad;
        bctx.fillRect(0, 0, W, H);

        // Crisp crystalline facets
        bctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        bctx.lineWidth = 2.8;
        bctx.beginPath();
        bctx.moveTo(52, 158);
        bctx.lineTo(116, 48);
        bctx.moveTo(82, 162);
        bctx.lineTo(148, 54);
        bctx.moveTo(54, 108);
        bctx.lineTo(132, 138);
        bctx.stroke();

        // Diagonal icy shimmer glint
        const gx = ((tick * 16) % 260) - 40;
        const gg = bctx.createLinearGradient(gx - 22, 0, gx + 22, 0);
        gg.addColorStop(0, 'rgba(255,255,255,0)');
        gg.addColorStop(0.5, 'rgba(255,255,255,0.78)');
        gg.addColorStop(1, 'rgba(255,255,255,0)');
        bctx.fillStyle = gg;
        bctx.fillRect(0, 0, W, H);

        bctx.globalCompositeOperation = 'destination-in';
        bctx.drawImage(maskCanvas, 0, 0);

        ctx.save();
        ctx.globalAlpha = iceAlpha;
        ctx.drawImage(bufCanvas, 0, 0);

        // Frosty diamond rim with faint liquid-gold warmth at base
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2.5;
        const rimIce = ctx.createLinearGradient(0, 32, 0, 166);
        rimIce.addColorStop(0, '#ffffff');
        rimIce.addColorStop(0.45, '#bae6fd');
        rimIce.addColorStop(0.82, '#38bdf8');
        rimIce.addColorStop(1, '#ffe5a3');
        ctx.strokeStyle = rimIce;
        ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
        ctx.shadowBlur = 7;
        drawGlyph(ctx, 'stroke');
        ctx.restore();

        if (Math.random() < 0.25 * iceAlpha) {
          particles.push({
            x: 52 + Math.random() * 96,
            y: 44 + Math.random() * 84,
            vx: (Math.random() - 0.5) * 0.55,
            vy: 0.4 + Math.random() * 0.85,
            r: 1.2 + Math.random() * 1.9,
            alpha: 0.9,
            decay: 0.016 + Math.random() * 0.014,
            kind: Math.random() < 0.72 ? 'ice' : 'gold',
          });
        }
      }

      // 2) Unique blazing molten inferno strictly INSIDE the glyph!
      if (igniteAmt > 0.01) {
        bctx.globalCompositeOperation = 'source-over';
        const baseGrad = bctx.createLinearGradient(0, 174, 0, 28);
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.22, '#ffcf38');
        baseGrad.addColorStop(0.54, '#ff3414');
        baseGrad.addColorStop(0.84, '#9b050d');
        baseGrad.addColorStop(1, '#3b0205');
        bctx.fillStyle = baseGrad;
        bctx.fillRect(0, 0, W, H);

        bctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) spawnInnerFlame(false);

        for (let i = innerFlames.length - 1; i >= 0; i--) {
          const f = innerFlames[i];
          f.life += 1;
          f.x += f.vx + Math.sin(tick * 2.5 + i * 0.7) * 0.78;
          f.y += f.vy;
          f.r *= 0.984;
          const lp = f.life / f.maxLife;
          if (lp >= 1 || f.r < 3.2) {
            innerFlames.splice(i, 1);
            continue;
          }
          const a = Math.sin(lp * Math.PI) * 0.95;
          paintFlame(bctx, f, a);
        }

        const bandY = 166 - ((tick * 22) % 138);
        const bandGrad = bctx.createLinearGradient(0, bandY + 18, 0, bandY - 18);
        bandGrad.addColorStop(0, 'rgba(255, 224, 96, 0)');
        bandGrad.addColorStop(0.5, 'rgba(255, 246, 185, 0.44)');
        bandGrad.addColorStop(1, 'rgba(255, 80, 16, 0)');
        bctx.fillStyle = bandGrad;
        bctx.fillRect(0, bandY - 18, W, 36);

        bctx.globalCompositeOperation = 'destination-in';
        bctx.drawImage(maskCanvas, 0, 0);

        ctx.save();
        ctx.globalAlpha = igniteAmt;
        ctx.drawImage(bufCanvas, 0, 0);

        ctx.lineJoin = 'round';
        const rimGrad = ctx.createLinearGradient(0, 32, 0, 166);
        rimGrad.addColorStop(0, '#fff2c2');
        rimGrad.addColorStop(0.32, '#f5b038');
        rimGrad.addColorStop(0.68, '#ff341a');
        rimGrad.addColorStop(1, '#fff9db');
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = rimGrad;
        ctx.shadowColor = 'rgba(255, 198, 72, 0.8)';
        ctx.shadowBlur = 7;
        drawGlyph(ctx, 'stroke');
        ctx.restore();

        if (flashBurst > 0.02) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = flashBurst * 0.9;
          ctx.fillStyle = '#fff9e0';
          drawGlyph(ctx, 'fill');
          ctx.restore();
        }

        if (Math.random() < 0.42 * igniteAmt) {
          particles.push({
            x: 56 + Math.random() * 88,
            y: 38 + Math.random() * 90,
            vx: (Math.random() - 0.5) * 1.15,
            vy: -(1.2 + Math.random() * 2.4),
            r: 1.0 + Math.random() * 1.9,
            alpha: 0.95,
            decay: 0.02 + Math.random() * 0.02,
            kind: Math.random() < 0.58 ? 'gold' : 'crimson',
          });
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0.03) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle =
          p.kind === 'ice'
            ? '#e0f7ff'
            : p.kind === 'aqua'
              ? '#7dd3fc'
              : p.kind === 'gold'
                ? '#ffe49e'
                : '#ff3b22';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    renderFrame();

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }, [char]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Number ${clamped}${ignited ? ' blazing fiercely with fire' : ' frozen in ice'}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      className="block pointer-events-none select-none"
    />
  );
}
