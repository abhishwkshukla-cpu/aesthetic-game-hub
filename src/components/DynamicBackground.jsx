import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

export default function DynamicBackground() {
  const { isNight } = useTheme();

  // Deterministic starfield for Night mode
  const stars = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => ({
      id: i,
      left: `${((i * 37 + 13) % 96) + 2}%`,
      top: `${((i * 53 + 7) % 75) + 2}%`,
      size: (i % 3) + 1.5,
      delay: (i % 7) * 0.45,
      duration: 2.5 + (i % 4) * 0.8,
    }));
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-1000">
      <AnimatePresence mode="wait">
        {isNight ? (
          <motion.div
            key="night-sky"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-gradient-to-br from-[#060818] via-[#13113c] to-[#1e1b4b]"
          >
            {/* Ambient nebula glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-fuchsia-700/15 blur-3xl" />

            {/* Twinkling stars */}
            {stars.map((star) => (
              <motion.span
                key={star.id}
                className="absolute rounded-full bg-white"
                style={{
                  left: star.left,
                  top: star.top,
                  width: star.size,
                  height: star.size,
                  boxShadow: '0 0 8px rgba(255,255,255,0.8)',
                }}
                animate={{
                  opacity: [0.2, 0.95, 0.2],
                  scale: [0.85, 1.2, 0.85],
                }}
                transition={{
                  duration: star.duration,
                  delay: star.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Softly glowing moon */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-16 left-8 sm:top-20 sm:left-16 w-20 h-20 sm:w-24 sm:h-24 rounded-full"
            >
              <div className="absolute inset-0 rounded-full bg-indigo-200/30 blur-2xl scale-150" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-slate-100 via-indigo-100 to-indigo-300 shadow-[0_0_45px_rgba(199,210,254,0.65)] overflow-hidden">
                <div className="absolute top-3 left-4 w-4 h-4 rounded-full bg-indigo-200/50" />
                <div className="absolute bottom-5 right-5 w-6 h-6 rounded-full bg-indigo-200/40" />
                <div className="absolute top-10 right-3 w-3 h-3 rounded-full bg-indigo-200/45" />
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="day-sky"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-gradient-to-br from-sky-200 via-indigo-100 to-rose-100"
          >
            {/* Soft pastel horizon glow */}
            <div className="absolute -bottom-32 -left-24 w-[30rem] h-[30rem] rounded-full bg-amber-200/40 blur-3xl" />
            <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full bg-pink-200/40 blur-3xl" />

            {/* Warm glowing sun */}
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-14 left-8 sm:top-16 sm:left-16 w-20 h-20 sm:w-24 sm:h-24 rounded-full"
            >
              <div className="absolute inset-0 rounded-full bg-amber-300/50 blur-2xl scale-150" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-amber-200 via-amber-300 to-orange-300 shadow-[0_0_50px_rgba(251,191,36,0.7)]" />
            </motion.div>

            {/* Floating clouds */}
            <motion.div
              animate={{ x: [0, 35, 0], y: [0, -6, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-24 right-10 sm:right-24 w-40 sm:w-56 h-14 rounded-full bg-white/65 blur-[1px] shadow-sm"
            >
              <div className="absolute -top-6 left-8 w-20 h-20 rounded-full bg-white/75" />
              <div className="absolute -top-8 right-10 w-24 h-24 rounded-full bg-white/70" />
            </motion.div>

            <motion.div
              animate={{ x: [0, -28, 0], y: [0, 8, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-24 left-6 sm:left-20 w-48 sm:w-64 h-16 rounded-full bg-white/55 blur-[1px]"
            >
              <div className="absolute -top-7 left-10 w-24 h-24 rounded-full bg-white/65" />
              <div className="absolute -top-5 right-12 w-20 h-20 rounded-full bg-white/60" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
