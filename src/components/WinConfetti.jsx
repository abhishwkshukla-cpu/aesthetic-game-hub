import React, { useEffect, useRef } from 'react';

const COLORS = ['#ED1C24', '#0072BC', '#00A651', '#FFDE00', '#F8FAFC', '#A855F7'];

export default function WinConfetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const parent = canvas.parentElement;
    const width = (canvas.width = parent ? parent.clientWidth : window.innerWidth);
    const height = (canvas.height = parent ? parent.clientHeight : window.innerHeight);

    const particles = Array.from({ length: 85 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 60,
      y: height * 0.38,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      w: 6 + Math.random() * 5,
      h: 4 + Math.random() * 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      alpha: 1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravity
        p.vx *= 0.99;
        p.rot += p.vRot;
        if (p.y > height * 0.85) {
          p.alpha = Math.max(0, p.alpha - 0.03);
        }

        if (p.alpha > 0 && p.y < height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive) {
        animId = requestAnimationFrame(render);
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-50"
    />
  );
}
