import React, { useEffect, useMemo, useRef } from 'react';

export default function DynamicBackground({ showSceneCharacters = true, isGameplay = false }) {
  const canvasRef = useRef(null);

  // Periodic Shooting Stars (only on Landing / Hub / Lobby)
  useEffect(() => {
    if (isGameplay) return;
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
  }, [isGameplay]);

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

  // Warm Grayish-Yellowish Sketchy Paper Background (Active Gameplay Only)
  if (isGameplay) {
    return (
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#E6E1D3]"
        style={{
          backgroundImage:
            'radial-gradient(circle at center, #EDE8DC 0%, #E0DAC9 65%, #D2CAB7 100%)',
        }}
      >
        {/* Lightweight sketchy paper crosshatch & grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, rgba(31,36,43,0.35) 0px, rgba(31,36,43,0.35) 1px, transparent 1px, transparent 22px),
              repeating-linear-gradient(90deg, rgba(31,36,43,0.25) 0px, rgba(31,36,43,0.25) 1px, transparent 1px, transparent 22px),
              repeating-linear-gradient(45deg, rgba(31,36,43,0.18) 0px, rgba(31,36,43,0.18) 1px, transparent 1px, transparent 9px)
            `,
          }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {/* Full-Screen /landing-bg.jpg Background */}
      <img
        src="/landing-bg.jpg"
        alt="Starry night sky"
        className="w-full h-full object-cover object-[center_82%] fixed inset-0"
      />

      {/* Subtle top-sky readability scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-transparent to-slate-950/35" />

      {/* Dynamic Shooting Stars Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Constant Glowing Moon */}
      <div className="absolute top-6 right-8 sm:top-10 sm:right-20 w-28 h-28 sm:w-36 sm:h-36 opacity-100">
        <svg
          viewBox="0 0 160 160"
          className="w-full h-full overflow-visible drop-shadow-[0_0_26px_rgba(255,248,231,0.55)]"
        >
          <defs>
            <radialGradient id="moonGlowHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0.52" />
              <stop offset="55%" stopColor="#9EC5E3" stopOpacity="0.2" />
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

      {/* Continuously Flowing Crisp Clouds */}
      <div className="absolute inset-x-0 top-0 h-56 overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 260 60"
          className="animate-cloud-flow-1 absolute top-10 left-0 w-56 sm:w-72 opacity-35"
        >
          <path
            d="M15 46 H240 C252 46 258 40 258 33 C258 26 250 21 240 22 C233 11 217 6 201 9 C191 11 183 17 178 23 C166 14 150 12 135 17 C123 21 114 28 111 35 C102 31 90 31 80 34 C68 37 60 42 57 46 Z"
            fill="#CFE8FF"
          />
        </svg>

        <svg
          viewBox="0 0 240 55"
          className="animate-cloud-flow-2 absolute top-24 left-0 w-48 sm:w-64 opacity-25"
        >
          <path
            d="M10 42 H220 C231 42 238 36 238 29 C238 22 229 18 220 19 C213 9 197 5 182 8 C172 10 164 15 159 21 C148 13 132 11 118 16 C106 20 98 27 95 34 C86 30 74 31 64 34 C54 37 47 40 44 42 Z"
            fill="#E2F1FF"
          />
        </svg>

        <svg
          viewBox="0 0 220 50"
          className="animate-cloud-flow-3 absolute top-4 left-0 w-44 sm:w-60 opacity-20"
        >
          <path
            d="M12 40 H202 C212 40 218 35 218 28 C218 22 210 18 201 19 C195 10 181 6 167 9 C158 11 151 16 146 22 C136 14 121 12 108 17 C97 21 90 27 87 34 C79 30 68 30 59 33 C50 36 44 38 41 40 Z"
            fill="#B8DCF5"
          />
        </svg>
      </div>

      {/* Swaying Grass Overlay */}
      {showSceneCharacters && (
        <div className="absolute bottom-0 inset-x-0 h-16 sm:h-20">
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
                fill="#0D1F17"
                opacity="0.78"
                className={b.alt ? 'animate-grass-wave' : 'animate-grass-wave-alt'}
                style={{ animationDelay: b.delay }}
              />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
