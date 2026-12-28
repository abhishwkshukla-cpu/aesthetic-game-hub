import React, { useEffect, useMemo, useRef, useState } from 'react';
import StarryCoupleScene from './StarryCoupleScene';

const STAR_COLORS = ['#FFFFFF', '#CFE8FF', '#FFF3C4'];
const FLOWER_COLORS = ['#FFE082', '#F8BBD0', '#B3E5FC', '#FFFFFF'];

export default function DynamicBackground({ showSceneCharacters = true }) {
  const canvasRef = useRef(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Mouse / Touch Parallax
  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      const nx = (clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ny = (clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };

    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  // HTML5 Canvas: 190+ Twinkling Stars + Periodic Shooting Stars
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

    // 195 crisp stars
    const stars = Array.from({ length: 195 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.78),
      radius: 0.5 + Math.random() * 1.7,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      baseAlpha: 0.35 + Math.random() * 0.55,
      speed: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const shootingStars = [];
    let nextSpawnTime = performance.now() + 1800;

    const spawnShootingStar = (now) => {
      shootingStars.push({
        x: width * (0.45 + Math.random() * 0.5),
        y: height * (0.04 + Math.random() * 0.28),
        vx: -(7 + Math.random() * 4),
        vy: 3.5 + Math.random() * 2.5,
        length: 95 + Math.random() * 65,
        life: 0,
        maxLife: 45 + Math.random() * 20,
      });
      nextSpawnTime = now + 3000 + Math.random() * 3000;
    };

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      // Draw twinkling stars
      const t = now * 0.001;
      for (const s of stars) {
        const alpha = s.baseAlpha * (0.45 + 0.55 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spawn 1–2 shooting stars every 3–6 seconds
      if (now >= nextSpawnTime && shootingStars.length < 2) {
        spawnShootingStar(now);
      }

      // Draw shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;

        const progress = st.life / st.maxLife;
        const opacity = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;

        const tailX = st.x - st.vx * (st.length / 8);
        const tailY = st.y - st.vy * (st.length / 8);

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        grad.addColorStop(0.25, `rgba(124, 231, 255, ${opacity * 0.7})`);
        grad.addColorStop(1, 'rgba(124, 231, 255, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Crisp bright head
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

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Deterministic 72 Grass Blades across hill crest
  const grassBlades = useMemo(() => {
    return Array.from({ length: 74 }, (_, i) => {
      const x = (i / 73) * 1440;
      const hillY = 148 - Math.sin((x / 1440) * Math.PI) * 34;
      return {
        id: i,
        x,
        y: hillY + 6 + (i % 4) * 3,
        height: 22 + ((i * 17) % 26),
        lean: (i % 2 === 0 ? 1 : -1) * (4 + (i % 5)),
        alt: i % 2 === 0,
        delay: `${(i % 8) * 0.35}s`,
      };
    });
  }, []);

  // 18 Glowing Wildflowers scattered along the hill
  const wildflowers = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const x = 60 + ((i * 79) % 1320);
      const hillY = 148 - Math.sin((x / 1440) * Math.PI) * 34;
      return {
        id: i,
        x,
        y: hillY + 14 + (i % 5) * 9,
        color: FLOWER_COLORS[i % FLOWER_COLORS.length],
        r: 2.2 + (i % 2) * 0.8,
        delay: `${(i % 6) * 0.5}s`,
      };
    });
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      style={{
        background: 'linear-gradient(180deg, #040D1A 0%, #0A1F33 56%, #123244 100%)',
      }}
    >
      {/* Canvas Twinkling Starfield & Shooting Stars (subtle 3px parallax) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -3}px, ${parallax.y * -3}px, 0)`,
        }}
      />

      {/* Glowing Moon & Drifting Clouds (Top Right/Center, 5px parallax) */}
      <div
        className="absolute top-6 right-8 sm:top-10 sm:right-24 w-32 h-32 sm:w-40 sm:h-40 transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -5}px, ${parallax.y * -5}px, 0)`,
        }}
      >
        <svg viewBox="0 0 180 180" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id="moonAmbient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7BAFD4" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#1B3B5A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#1B3B5A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moonCore" cx="38%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E2F1FF" />
              <stop offset="100%" stopColor="#7BAFD4" />
            </radialGradient>
          </defs>
          {/* Ambient Aura */}
          <circle cx="90" cy="90" r="88" fill="url(#moonAmbient)" />
          {/* Soft Outer Halo */}
          <circle cx="90" cy="90" r="46" fill="#7BAFD4" opacity="0.22" />
          {/* Moon Core */}
          <circle cx="90" cy="90" r="34" fill="url(#moonCore)" />
          {/* Subtle Moon Craters */}
          <circle cx="78" cy="80" r="5" fill="#9EC5E3" opacity="0.35" />
          <circle cx="102" cy="92" r="7" fill="#9EC5E3" opacity="0.25" />
          <circle cx="86" cy="105" r="4" fill="#9EC5E3" opacity="0.3" />
        </svg>

        {/* Drifting Semi-Transparent Clouds */}
        <svg
          viewBox="0 0 260 60"
          className="animate-cloud-slow absolute top-14 -left-24 w-56 sm:w-72 opacity-30"
        >
          <path
            d="M15 45 H235 C248 45 255 39 255 32 C255 25 247 20 237 21 C230 11 215 6 198 9 C188 11 180 16 175 22 C164 14 148 11 132 16 C120 19 112 26 109 33 C101 29 90 29 80 32 C68 35 61 40 58 45 Z"
            fill="#8BB8D6"
          />
        </svg>
        <svg
          viewBox="0 0 240 55"
          className="animate-cloud-reverse absolute top-2 -right-14 w-48 sm:w-64 opacity-20"
        >
          <path
            d="M10 42 H220 C231 42 238 36 238 29 C238 22 229 18 220 19 C213 9 197 5 182 8 C172 10 164 15 159 21 C148 13 132 11 118 16 C106 20 98 27 95 34 C86 30 74 31 64 34 C54 37 47 40 44 42 Z"
            fill="#7BAFD4"
          />
        </svg>
      </div>

      {/* Multi-Layer Green Rolling Hill, Swaying Grass & Glowing Flowers */}
      <div
        className="absolute bottom-0 inset-x-0 h-[220px] sm:h-[250px] transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -7}px, ${parallax.y * -4}px, 0)`,
        }}
      >
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="frontHillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2D4C35" />
              <stop offset="45%" stopColor="#1F3A2A" />
              <stop offset="100%" stopColor="#162B20" />
            </linearGradient>
          </defs>

          {/* Back Ridge (Dark Forest Green Shadow) */}
          <path
            d="M0 155 Q360 95 760 135 T1440 120 L1440 240 L0 240 Z"
            fill="#0E2421"
          />

          {/* Main Curved Grassy Slope */}
          <path
            d="M0 148 Q720 82 1440 148 L1440 240 L0 240 Z"
            fill="url(#frontHillGrad)"
          />

          {/* Soft Blue Moonlight Rim Highlight along Crest */}
          <path
            d="M0 148 Q720 82 1440 148"
            stroke="#5D8A73"
            strokeOpacity="0.32"
            strokeWidth="2.5"
            fill="none"
          />

          {/* 74 Animated Wind-Swaying Grass Blades */}
          {grassBlades.map((b) => (
            <path
              key={b.id}
              d={`M${b.x} ${b.y} Q${b.x + b.lean * 0.5} ${b.y - b.height * 0.6} ${
                b.x + b.lean
              } ${b.y - b.height} Q${b.x + b.lean * 0.2} ${b.y - b.height * 0.5} ${
                b.x + 2.5
              } ${b.y} Z`}
              fill="#24422E"
              className={b.alt ? 'animate-grass-wave' : 'animate-grass-wave-alt'}
              style={{ animationDelay: b.delay }}
            />
          ))}

          {/* 18 Glowing Wildflowers */}
          {wildflowers.map((f) => (
            <g
              key={f.id}
              className="animate-flower-pulse"
              style={{ animationDelay: f.delay }}
            >
              <circle cx={f.x} cy={f.y} r={f.r * 3.2} fill={f.color} opacity="0.22" />
              <circle cx={f.x} cy={f.y} r={f.r} fill={f.color} />
            </g>
          ))}
        </svg>

        {/* Detailed Vector Anime Couple Centered-Bottom on the Grass */}
        {showSceneCharacters && (
          <div
            className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 w-[310px] sm:w-[430px] md:w-[480px] transition-transform duration-200 ease-out"
            style={{
              transform: `translate(calc(-50% + ${parallax.x * -10}px), ${parallax.y * -5}px)`,
            }}
          >
            <StarryCoupleScene className="w-full h-auto drop-shadow-[0_10px_18px_rgba(4,13,26,0.55)]" />
          </div>
        )}
      </div>
    </div>
  );
}
