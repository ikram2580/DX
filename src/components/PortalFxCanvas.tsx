import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface PortalFxHandle {
  triggerBurst: (x: number, y: number, count?: number, big?: boolean) => void;
  triggerDeepPortalReveal: (stageEl: HTMLElement | null, onComplete: () => void) => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  sprite: HTMLCanvasElement;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

function makeGlowSprite(c1: string, c2: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 36;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(18, 18, 1, 18, 18, 18);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, c1);
  grad.addColorStop(0.65, c2);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 36, 36);
  return c;
}

export const PortalFxCanvas = forwardRef<PortalFxHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const spritesRef = useRef<HTMLCanvasElement[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    spritesRef.current = [
      makeGlowSprite('rgba(255, 36, 73, 0.96)', 'rgba(230, 12, 50, 0.34)'),
      makeGlowSprite('rgba(255, 138, 158, 0.96)', 'rgba(255, 58, 92, 0.32)'),
      makeGlowSprite('rgba(255, 240, 243, 0.96)', 'rgba(180, 12, 42, 0.3)'),
    ];

    let W = 0;
    let H = 0;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resize);
    resize();

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;
      ctx.clearRect(0, 0, W, H);

      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.95;
        s.vy *= 0.95;
        s.alpha -= s.decay;
        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.drawImage(s.sprite, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }

      const shockwaves = shockwavesRef.current;
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const w = shockwaves[i];
        w.r += 3.8;
        w.alpha = 1 - w.r / w.maxR;
        if (w.alpha <= 0.02) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 2;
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
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerBurst = (x: number, y: number, count = 26, big = false) => {
    const sprites = spritesRef.current;
    if (!sprites.length) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * (big ? 8.2 : 5.4) + 1.8;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() * (big ? 16 : 12) + 6,
        alpha: 1,
        decay: Math.random() * 0.028 + 0.018,
        sprite: sprites[i % sprites.length],
      });
    }
    shockwavesRef.current.push({
      x,
      y,
      r: 6,
      maxR: big ? 132 : 76,
      alpha: 0.92,
      color: '#ff2449',
    });
    shockwavesRef.current.push({
      x,
      y,
      r: 4,
      maxR: big ? 168 : 96,
      alpha: 0.72,
      color: '#ff9eb0',
    });
    if (big) {
      shockwavesRef.current.push({
        x,
        y,
        r: 3,
        maxR: 196,
        alpha: 0.55,
        color: '#ffffff',
      });
    }
  };

  useImperativeHandle(ref, () => ({
    triggerBurst,
    triggerDeepPortalReveal(stageEl: HTMLElement | null, onComplete: () => void) {
      if (!stageEl) {
        onComplete();
        return;
      }
      const r = stageEl.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const sprites = spritesRef.current;

      for (let wave = 0; wave < 2; wave++) {
        const id = window.setTimeout(() => {
          for (let p = 0; p < 18; p++) {
            const ang = (p / 18) * Math.PI * 2 + wave * 0.35;
            const dist = 88 + Math.random() * 24;
            const sx = cx + Math.cos(ang) * dist;
            const sy = cy + Math.sin(ang) * dist;
            if (sprites.length) {
              sparksRef.current.push({
                x: sx,
                y: sy,
                vx: (cx - sx) * 0.07,
                vy: (cy - sy) * 0.07,
                size: 13,
                alpha: 0.95,
                decay: 0.024,
                sprite: sprites[p % sprites.length],
              });
            }
          }
        }, wave * 220);
        timersRef.current.push(id);
      }

      const endId = window.setTimeout(() => {
        triggerBurst(cx, cy, 42, true);
        onComplete();
      }, 620);
      timersRef.current.push(endId);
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
