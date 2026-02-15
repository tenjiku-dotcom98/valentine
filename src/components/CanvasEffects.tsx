import React, { useEffect, useRef, useCallback } from 'react';

interface CanvasEffectsProps {
  effect: 'rain' | 'dust' | 'glow' | 'none';
  intensity: number;
  color?: string;
}

interface Particle {
  x: number;
  y: number;
  speed: number;
  size: number;
  opacity: number;
  vx?: number;
  vy?: number;
}

const CanvasEffects: React.FC<CanvasEffectsProps> = ({ effect, intensity, color }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  const createParticles = useCallback((w: number, h: number): Particle[] => {
    const count = Math.floor(intensity * (effect === 'rain' ? 150 : effect === 'dust' ? 40 : 30));
    return Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: effect === 'rain' ? 4 + Math.random() * 6 : 0.3 + Math.random() * 0.7,
      size: effect === 'rain' ? 1.5 : effect === 'dust' ? 1 + Math.random() * 2 : 2 + Math.random() * 4,
      opacity: 0.2 + Math.random() * 0.5,
      vx: effect === 'dust' ? (Math.random() - 0.5) * 0.5 : effect === 'rain' ? 1 : 0,
      vy: effect === 'glow' ? (Math.random() - 0.5) * 0.3 : 0,
    }));
  }, [effect, intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || effect === 'none') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particlesRef.current = createParticles(canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particlesRef.current) {
        ctx.globalAlpha = p.opacity;

        if (effect === 'rain') {
          ctx.strokeStyle = color || 'hsl(200, 40%, 70%)';
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + (p.vx || 0) * 2, p.y + p.speed * 3);
          ctx.stroke();
          p.y += p.speed;
          p.x += p.vx || 0;
          if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
        } else if (effect === 'dust') {
          ctx.fillStyle = color || 'hsl(35, 50%, 70%)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          p.x += p.vx || 0;
          p.y -= p.speed * 0.3;
          p.opacity = 0.1 + Math.sin(Date.now() * 0.001 + p.x) * 0.3;
          if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        } else if (effect === 'glow') {
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          gradient.addColorStop(0, color || 'hsl(35, 80%, 70%)');
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
          p.x += Math.sin(Date.now() * 0.0005 + p.y * 0.01) * 0.3;
          p.y += p.vy || 0;
          p.opacity = 0.15 + Math.sin(Date.now() * 0.002 + p.x * 0.01) * 0.2;
          if (p.y < -20 || p.y > canvas.height + 20) p.vy = -(p.vy || 0);
        }
      }

      ctx.globalAlpha = 1;
      animFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [effect, intensity, color, createParticles]);

  if (effect === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 10 }}
    />
  );
};

export default CanvasEffects;
