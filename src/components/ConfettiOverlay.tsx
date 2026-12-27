import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface ConfettiHandle {
  launch: (count?: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  life: number;
  maxLife: number;
}

const COLORS = ['#DC2626', '#F59E0B', '#16A34A', '#2563EB', '#EA580C', '#FACC15'];

export const ConfettiOverlay = forwardRef<ConfettiHandle>(function ConfettiOverlay(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const list = particlesRef.current;

    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= 1;

      const alpha = Math.max(0, Math.min(1, p.life / 24));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      ctx.restore();

      if (p.life <= 0) {
        list.splice(i, 1);
      }
    }

    if (list.length > 0) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
    }
  };

  useImperativeHandle(ref, () => ({
    launch(count = 75) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < count; i++) {
        const life = 68 + Math.random() * 44;
        particlesRef.current.push({
          x: w * 0.5 + (Math.random() - 0.5) * 140,
          y: h * 0.44 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 16,
          vy: -(Math.random() * 11 + 4),
          size: Math.random() * 8 + 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life,
          maxLife: life,
        });
      }
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999]"
    />
  );
});
