import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function DynamicBackground({ showSceneCharacters = true }) {
  const stars = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => ({
      id: i,
      left: `${((i * 37 + 11) % 96) + 2}%`,
      top: `${((i * 53 + 5) % 68) + 2}%`,
      size: i % 5 === 0 ? 2.5 : i % 2 === 0 ? 1.8 : 1.2,
      delay: (i % 9) * 0.4,
      duration: 2.8 + (i % 4) * 0.9,
    }));
  }, []);

  const grassBlades = useMemo(() => {
    return Array.from({ length: 44 }, (_, i) => ({
      id: i,
      x: i * 33 + (i % 3) * 6,
      height: 28 + ((i * 19) % 34),
      width: 4 + (i % 3),
      alt: i % 2 === 0,
      hasFlower: i % 7 === 2,
      delay: `${(i % 6) * 0.35}s`,
    }));
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-b from-[#06080D] via-[#0B0D12] to-[#111520]">
      {/* Subtle atmospheric moonlit haze */}
      <div className="absolute -top-24 right-1/4 w-[32rem] h-[32rem] rounded-full bg-slate-400/[0.04] blur-3xl" />

      {/* Crisp Twinkling Stars */}
      {stars.map((star) => (
        <motion.span
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
          }}
          animate={{
            opacity: [0.18, 0.9, 0.18],
            scale: [0.85, 1.15, 0.85],
          }}
          transition={{
            duration: star.duration,
            delay: star.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Subtle Diagonal Shooting Stars */}
      <div
        className="animate-shooting-star-1 absolute top-[12%] right-[18%] w-28 h-[1.5px] rounded-full"
        style={{
          background: 'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)',
        }}
      />
      <div
        className="animate-shooting-star-2 absolute top-[22%] right-[42%] w-20 h-[1px] rounded-full"
        style={{
          background: 'linear-gradient(90deg, rgba(226,232,240,0.85) 0%, rgba(226,232,240,0) 100%)',
        }}
      />

      {/* Detailed Softly Glowing Moon + Drifting Clouds */}
      <div className="absolute top-10 right-8 sm:top-12 sm:right-20 w-24 h-24 sm:w-32 sm:h-32">
        {/* Outer soft moon glow */}
        <div className="absolute inset-0 rounded-full bg-slate-200/15 blur-2xl scale-150" />
        {/* Moon disc */}
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_0_28px_rgba(226,232,240,0.35)]">
          <defs>
            <radialGradient id="moonGrad" cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill="url(#moonGrad)" />
          {/* Subtle lunar craters */}
          <circle cx="44" cy="42" r="7" fill="#CBD5E1" opacity="0.45" />
          <circle cx="72" cy="52" r="10" fill="#CBD5E1" opacity="0.32" />
          <circle cx="52" cy="76" r="5" fill="#CBD5E1" opacity="0.4" />
          <circle cx="76" cy="78" r="4" fill="#CBD5E1" opacity="0.3" />
        </svg>

        {/* Semi-transparent aesthetic clouds drifting across/in front of moon */}
        <motion.svg
          viewBox="0 0 220 70"
          animate={{ x: [-26, 22, -26] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-8 -left-12 w-40 sm:w-52 opacity-45"
        >
          <path
            d="M25 55 H185 C198 55 206 46 206 36 C206 26 197 19 187 20 C183 8 171 2 158 4 C149 5 142 11 138 18 C131 11 120 8 109 11 C97 14 89 23 87 33 C82 30 75 29 68 31 C58 34 52 42 52 50 C44 47 34 48 25 55 Z"
            fill="#1E293B"
          />
        </motion.svg>

        <motion.svg
          viewBox="0 0 200 60"
          animate={{ x: [20, -24, 20] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-2 -right-8 w-36 sm:w-44 opacity-35"
        >
          <path
            d="M20 50 H175 C186 50 193 43 193 34 C193 25 185 19 175 20 C170 10 158 5 146 8 C137 10 131 16 128 23 C121 16 109 14 98 18 C89 22 83 30 82 38 C76 35 68 35 61 38 C53 41 48 46 47 50 Z"
            fill="#0F172A"
          />
        </motion.svg>
      </div>

      {/* Foreground Horizon Wall, Two Silhouette Characters & Swaying Grass */}
      {showSceneCharacters && (
        <div className="absolute bottom-0 inset-x-0 h-44 sm:h-52">
          {/* Boy Silhouette (Left Side, looking up toward the moon/sky) */}
          <svg
            viewBox="0 0 120 180"
            className="animate-breathe absolute bottom-8 left-3 sm:left-[10%] w-20 sm:w-28 h-auto text-[#06070A]"
          >
            {/* Head tilted slightly up */}
            <circle cx="62" cy="36" r="13" fill="currentColor" />
            {/* Hair tuft */}
            <path d="M50 32 C49 21 62 18 72 24 C75 27 76 31 74 35 C68 29 56 30 50 32 Z" fill="currentColor" />
            {/* Neck & Jacket Torso */}
            <path
              d="M55 47 L67 48 L74 72 L72 114 L46 114 L47 68 Z"
              fill="currentColor"
            />
            {/* Arm in pocket / relaxed */}
            <path d="M48 64 L40 94 L46 106 L52 104 L48 92 L54 70 Z" fill="currentColor" />
            {/* Legs */}
            <path d="M48 112 L44 176 L55 176 L58 124 L65 176 L75 176 L70 112 Z" fill="currentColor" />
          </svg>

          {/* Girl Silhouette (Right Side, looking up toward the moon/sky) */}
          <svg
            viewBox="0 0 120 180"
            className="animate-breathe absolute bottom-8 right-3 sm:right-[10%] w-20 sm:w-28 h-auto text-[#06070A]"
          >
            {/* Head tilted slightly up */}
            <circle cx="58" cy="38" r="12" fill="currentColor" />
            {/* Flowing Hair in Wind */}
            <path
              d="M64 30 C76 28 84 40 86 58 C88 68 82 74 76 70 C74 56 70 46 62 42 Z"
              fill="currentColor"
              className="animate-hair"
            />
            {/* Dress / Coat Silhouette */}
            <path
              d="M52 49 L64 49 L69 78 L78 126 L40 126 L46 78 Z"
              fill="currentColor"
            />
            {/* Legs */}
            <path d="M49 124 L47 176 L55 176 L57 124 Z" fill="currentColor" />
            <path d="M61 124 L63 176 L71 176 L68 124 Z" fill="currentColor" />
          </svg>

          {/* Minimalist Dark Horizon Ledge */}
          <div className="absolute bottom-0 inset-x-0 h-10 bg-[#050609] border-t border-white/[0.04]" />

          {/* Layered Swaying Grass Blades & Small Wildflowers */}
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="absolute bottom-0 inset-x-0 w-full h-16 sm:h-20"
          >
            {grassBlades.map((blade) => (
              <g
                key={blade.id}
                className={blade.alt ? 'animate-grass-alt' : 'animate-grass'}
                style={{ animationDelay: blade.delay }}
              >
                <path
                  d={`M${blade.x} 90 Q${blade.x + blade.width} ${90 - blade.height * 0.6} ${
                    blade.x + blade.width * 1.4
                  } ${90 - blade.height} Q${blade.x + blade.width * 0.4} ${
                    90 - blade.height * 0.5
                  } ${blade.x + blade.width} 90 Z`}
                  fill="#07090D"
                />
                {blade.hasFlower && (
                  <circle
                    cx={blade.x + blade.width * 1.4}
                    cy={90 - blade.height}
                    r="2.2"
                    fill="#94A3B8"
                    opacity="0.55"
                  />
                )}
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
