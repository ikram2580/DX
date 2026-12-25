import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface PortalFxHandle {
  triggerDualEyeFireForge: (headerEl: HTMLElement | null, onReveal: () => void) => void;
}

interface FireParticle {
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

function makeFireSprite(core: string, mid: string, outer: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 40;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(20, 20, 1, 20, 20, 20);
  grad.addColorStop(0, core);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.68, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 40, 40);
  return c;
}

export const PortalFxCanvas = forwardRef<PortalFxHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FireParticle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const spritesRef = useRef<HTMLCanvasElement[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    spritesRef.current = [
      makeFireSprite('#fff9e6', 'rgba(255, 162, 24, 0.96)', 'rgba(224, 16, 20, 0.42)'),
      makeFireSprite('#ffffff', 'rgba(255, 42, 32, 0.98)', 'rgba(180, 4, 12, 0.4)'),
      makeFireSprite('#ffe0b0', 'rgba(255, 96, 16, 0.94)', 'rgba(196, 10, 16, 0.36)'),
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

      const prevOp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.955;
        p.vy *= 0.955;
        p.vy -= 0.04; // subtle upward flame lift
        p.alpha -= p.decay;
        p.size *= 0.992;
        if (p.alpha <= 0.02 || p.size <= 1.5) {
          list.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.drawImage(p.sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }

      ctx.globalCompositeOperation = prevOp;

      const waves = shockwavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += 3.6;
        w.alpha = 1 - w.r / w.maxR;
        if (w.alpha <= 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 2.2;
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
      timersRef.current = [];
    };
  }, []);

  useImperativeHandle(ref, () => ({
    triggerDualEyeFireForge(headerEl: HTMLElement | null, onReveal: () => void) {
      if (!headerEl) {
        onReveal();
        return;
      }

      // Clear any previous scheduled burst waves
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];

      const rect = headerEl.getBoundingClientRect();
      // Approximate glowing red-eye positions inside the header video frame
      const leftEyeX = rect.left + rect.width * 0.34;
      const rightEyeX = rect.left + rect.width * 0.68;
      const eyeY = rect.top + rect.height * 0.45;
      // Forge midpoint where both fire streams collide to create the number
      const forgeX = rect.left + rect.width * 0.5;
      const forgeY = rect.top + rect.height * 0.58;
      const sprites = spritesRef.current;

      const emitEyeStream = (originX: number, originY: number, count: number) => {
        if (!sprites.length) return;
        const dx = forgeX - originX;
        const dy = forgeY - originY;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        for (let i = 0; i < count; i++) {
          const speed = (dist / 16) * (0.72 + Math.random() * 0.58);
          const spread = (Math.random() - 0.5) * 1.9;
          particlesRef.current.push({
            x: originX + (Math.random() - 0.5) * 10,
            y: originY + (Math.random() - 0.5) * 8,
            vx: ux * speed - uy * spread,
            vy: uy * speed + ux * spread - Math.random() * 0.8,
            size: 14 + Math.random() * 14,
            alpha: 0.96,
            decay: 0.026 + Math.random() * 0.016,
            sprite: sprites[i % sprites.length],
          });
        }
      };

      const emitForgeExplosion = () => {
        if (!sprites.length) return;
        for (let i = 0; i < 46; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 7.2;
          particlesRef.current.push({
            x: forgeX,
            y: forgeY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.6,
            size: 12 + Math.random() * 18,
            alpha: 1,
            decay: 0.022 + Math.random() * 0.02,
            sprite: sprites[i % sprites.length],
          });
        }
        shockwavesRef.current.push({
          x: forgeX,
          y: forgeY,
          r: 8,
          maxR: 112,
          alpha: 0.92,
          color: '#ff3018',
        });
        shockwavesRef.current.push({
          x: forgeX,
          y: forgeY,
          r: 4,
          maxR: 152,
          alpha: 0.72,
          color: '#ffb020',
        });
      };

      // Staggered dual-eye fire stream waves leading into the forged number
      const waveOffsets = [0, 110, 220, 340, 460];
      waveOffsets.forEach((delay) => {
        const id = window.setTimeout(() => {
          emitEyeStream(leftEyeX, eyeY, 10);
          emitEyeStream(rightEyeX, eyeY, 10);
        }, delay);
        timersRef.current.push(id);
      });

      // Center collision burst & reveal number ball
      const revealId = window.setTimeout(() => {
        emitForgeExplosion();
        onReveal();
      }, 640);
      timersRef.current.push(revealId);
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
