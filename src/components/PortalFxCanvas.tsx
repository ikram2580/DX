import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface PortalFxHandle {
  triggerCrystalBurst: (originEl: HTMLElement | null) => void;
}

interface CrystalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface AmbientGlint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  isGold: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export const PortalFxCanvas = forwardRef<PortalFxHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<CrystalParticle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let rafId = 0;
    let tick = 0;
    const glints: AmbientGlint[] = [];

    const seedGlints = () => {
      glints.length = 0;
      if (prefersReduced) return;
      const count = W < 640 ? 12 : 20;
      for (let i = 0; i < count; i++) {
        glints.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(0.18 + Math.random() * 0.42),
          r: 1 + Math.random() * 1.4,
          alpha: 0.22 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          isGold: i % 3 === 0,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedGlints();
    };

    window.addEventListener('resize', resize);
    resize();

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;
      tick += 0.04;
      ctx.clearRect(0, 0, W, H);

      // Subtle floating icy-cyan and pale-gold motes
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        g.x += g.vx + Math.sin(tick + g.phase) * 0.14;
        g.y += g.vy;
        if (g.y < -10) {
          g.y = H + 8;
          g.x = Math.random() * W;
        }
        if (g.x < -10) g.x = W + 8;
        if (g.x > W + 10) g.x = -8;
        const flicker = 0.65 + Math.sin(tick * 2.1 + g.phase) * 0.35;
        ctx.globalAlpha = g.alpha * flicker;
        ctx.fillStyle = g.isGold ? '#fde68a' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const prevOp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';

      // Diamond crystal spark burst particles
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.beginPath();
        ctx.moveTo(p.size * 1.9, 0);
        ctx.lineTo(0, p.size * 0.52);
        ctx.lineTo(-p.size * 1.1, 0);
        ctx.lineTo(0, -p.size * 0.52);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = prevOp;

      const waves = shockwavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += 4.2;
        w.alpha = 1 - w.r / w.maxR;
        if (w.alpha <= 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = w.color;
        ctx.lineWidth = w.lineWidth;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    triggerCrystalBurst(originEl: HTMLElement | null) {
      if (!originEl) return;
      const rect = originEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.658;

      const colors = ['#ffffff', '#fef08a', '#fb923c', '#f97316', '#7dd3fc', '#38bdf8'];
      for (let i = 0; i < 34; i++) {
        const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.25;
        const spd = 2.6 + Math.random() * 6.8;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.3 + Math.random() * 3.0,
          alpha: 0.96,
          decay: 0.024 + Math.random() * 0.02,
          color: colors[i % colors.length],
        });
      }
      shockwavesRef.current.push({
        x: cx,
        y: cy,
        r: 12,
        maxR: 152,
        alpha: 0.92,
        color: '#fb923c',
        lineWidth: 2.6,
      });
      shockwavesRef.current.push({
        x: cx,
        y: cy,
        r: 8,
        maxR: 118,
        alpha: 0.85,
        color: '#7dd3fc',
        lineWidth: 2.0,
      });
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      id="fxCanvas"
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-50"
    />
  );
});

PortalFxCanvas.displayName = 'PortalFxCanvas';
