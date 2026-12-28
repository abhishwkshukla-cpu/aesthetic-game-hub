import React, { useEffect, useMemo, useRef } from 'react';

const FLOWER_COLORS = ['#FFE082', '#F8BBD0', '#B3E5FC', '#FFFFFF'];

export default function DynamicBackground({ showSceneCharacters = true }) {
  const canvasRef = useRef(null);

  // Periodic Shooting Stars (every 4–7 seconds)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const shootingStars = [];
    let nextSpawnTime = performance.now() + 2000;

    const spawnShootingStar = (now) => {
      shootingStars.push({
        x: width * (0.45 + Math.random() * 0.48),
        y: height * (0.04 + Math.random() * 0.26),
        vx: -(7.5 + Math.random() * 3.5),
        vy: 3.4 + Math.random() * 2.2,
        length: 110 + Math.random() * 60,
        life: 0,
        maxLife: 46 + Math.random() * 18,
      });
      nextSpawnTime = now + 4000 + Math.random() * 3000;
    };

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      if (now >= nextSpawnTime && shootingStars.length < 2) {
        spawnShootingStar(now);
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;

        const progress = st.life / st.maxLife;
        const opacity = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);

        const tailX = st.x - st.vx * (st.length / 8);
        const tailY = st.y - st.vy * (st.length / 8);

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        grad.addColorStop(0.25, `rgba(124, 231, 255, ${opacity * 0.7})`);
        grad.addColorStop(1, 'rgba(124, 231, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.shadowColor = '#7CE7FF';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Delicate grass blades & glowing wildflowers along the bottom edge
  const grassBlades = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => ({
      id: i,
      x: (i / 63) * 1440,
      height: 28 + ((i * 19) % 34),
      lean: (i % 2 === 0 ? 1 : -1) * (4 + (i % 5)),
      alt: i % 2 === 0,
      delay: `${(i % 7) * 0.35}s`,
    }));
  }, []);

  const wildflowers = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: 50 + ((i * 81) % 1340),
      y: 78 + (i % 4) * 9,
      color: FLOWER_COLORS[i % FLOWER_COLORS.length],
      r: 2.4 + (i % 2) * 0.9,
      delay: `${(i % 6) * 0.45}s`,
    }));
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {/* Full-Screen /landing-bg.jpg Background */}
      <img
        src="/landing-bg.jpg"
        alt="Starry night meadow"
        className="w-full h-full object-cover object-center fixed inset-0"
      />

      {/* Subtle top-sky readability scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-transparent to-slate-950/35" />

      {/* Dynamic Shooting Stars Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Dynamic Animated Moon & Drifting Clouds Overlay (Top Right) */}
      <div className="absolute top-6 right-8 sm:top-10 sm:right-20 w-28 h-28 sm:w-36 sm:h-36">
        <div className="w-full h-full animate-[pulse_6s_ease-in-out_infinite]">
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full overflow-visible drop-shadow-[0_0_28px_rgba(255,248,231,0.55)]"
          >
            <defs>
              <radialGradient id="moonGlowHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#9EC5E3" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1B3B5A" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="moonCoreWarm" cx="38%" cy="38%" r="68%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#FFF8E7" />
                <stop offset="100%" stopColor="#D8E8F8" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="80" r="78" fill="url(#moonGlowHalo)" />
            <circle cx="80" cy="80" r="32" fill="url(#moonCoreWarm)" />
            <circle cx="69" cy="72" r="4.5" fill="#CBD5E1" opacity="0.3" />
            <circle cx="91" cy="82" r="6.5" fill="#CBD5E1" opacity="0.22" />
            <circle cx="76" cy="95" r="3.5" fill="#CBD5E1" opacity="0.25" />
          </svg>
        </div>

        {/* 2 Semi-Transparent Drifting Clouds */}
        <svg
          viewBox="0 0 240 55"
          className="animate-cloud-slow absolute top-12 -left-20 w-52 sm:w-64 opacity-30"
        >
          <path
            d="M15 44 H220 C232 44 238 38 238 31 C238 24 230 19 220 20 C214 10 199 6 184 9 C174 11 167 16 162 22 C151 14 136 12 122 17 C110 21 102 27 99 34 C91 30 80 30 70 33 C59 36 52 40 49 44 Z"
            fill="#CFE8FF"
          />
        </svg>
        <svg
          viewBox="0 0 220 50"
          className="animate-cloud-reverse absolute top-2 -right-10 w-44 sm:w-56 opacity-20"
        >
          <path
            d="M10 40 H200 C210 40 217 34 217 28 C217 21 209 17 200 18 C194 9 180 5 166 8 C156 10 149 15 144 21 C134 13 119 11 106 16 C95 20 88 26 85 33 C77 29 66 30 57 33 C48 36 42 38 39 40 Z"
            fill="#E2F1FF"
          />
        </svg>
      </div>

      {/* Swaying Wildflower Foreground Overlay (Bottom Edge) */}
      {showSceneCharacters && (
        <div className="absolute bottom-0 inset-x-0 h-28 sm:h-32">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            {grassBlades.map((b) => (
              <path
                key={b.id}
                d={`M${b.x} 120 Q${b.x + b.lean * 0.5} ${120 - b.height * 0.6} ${
                  b.x + b.lean
                } ${120 - b.height} Q${b.x + b.lean * 0.2} ${120 - b.height * 0.5} ${
                  b.x + 2.5
                } 120 Z`}
                fill="#1D3826"
                opacity="0.72"
                className={b.alt ? 'animate-grass-wave' : 'animate-grass-wave-alt'}
                style={{ animationDelay: b.delay }}
              />
            ))}

            {wildflowers.map((f) => (
              <g
                key={f.id}
                className="animate-flower-pulse"
                style={{ animationDelay: f.delay }}
              >
                <circle cx={f.x} cy={f.y} r={f.r * 3.4} fill={f.color} opacity="0.28" />
                <circle cx={f.x} cy={f.y} r={f.r} fill={f.color} />
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
