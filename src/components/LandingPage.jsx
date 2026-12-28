import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Bot, User } from 'lucide-react';

export default function LandingPage({ playerName, onPlayerNameChange, onSelectMode }) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-between items-center px-5 pt-10 pb-8">
      {/* Top Section: Title, Subtitle & Sleek Glassy Name Input */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full flex flex-col items-center text-center"
      >
        <h1 className="text-4xl font-bold tracking-tight text-white mb-1 [text-shadow:0_2px_16px_rgba(0,0,0,0.7)]">
          Game Hub
        </h1>
        <p className="text-xs text-slate-200/90 mb-5 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
          Uno, Chess &amp; Memory Dice
        </p>

        {/* Ultra-Subtle Player Name Input (6% opacity, brightens on focus) */}
        <div className="w-full max-w-xs rounded-2xl px-3.5 py-1 bg-white/[0.06] backdrop-blur-[2px] border border-white/15 focus-within:bg-[#12263a]/85 focus-within:border-white/40 focus-within:shadow-[0_0_20px_rgba(255,255,255,0.18)] transition duration-150 flex items-center gap-2">
          <User className="w-4 h-4 text-white/80 shrink-0" />
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Enter your name"
            className="w-full bg-transparent py-2 pr-6 text-sm font-medium text-white placeholder:text-slate-300/75 outline-none text-center [text-shadow:0_1px_4px_rgba(0,0,0,0.75)]"
          />
        </div>
      </motion.div>

      {/* Open Middle Spacer: Keeps UFO & Beam Completely Unobstructed */}
      <div className="flex-1 min-h-[140px]" />

      {/* Bottom Section: Two Mode Cards over Lower Third */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full grid grid-cols-2 gap-3"
      >
        <button
          type="button"
          onClick={() => onSelectMode('online')}
          className="rounded-2xl p-3.5 bg-white/[0.06] backdrop-blur-[2px] border border-white/15 hover:bg-white/20 active:bg-white/25 hover:border-white/40 hover:shadow-[0_0_22px_rgba(255,255,255,0.16)] transition duration-150 flex items-center gap-2.5 text-left active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
              Play Online
            </h2>
            <p className="text-[11px] text-slate-200/85 mt-0.5 truncate [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
              Play with friends
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectMode('ai')}
          className="rounded-2xl p-3.5 bg-white/[0.06] backdrop-blur-[2px] border border-white/15 hover:bg-white/20 active:bg-white/25 hover:border-white/40 hover:shadow-[0_0_22px_rgba(255,255,255,0.16)] transition duration-150 flex items-center gap-2.5 text-left active:scale-[0.98]"
        >
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
              Play with Bot
            </h2>
            <p className="text-[11px] text-slate-200/85 mt-0.5 truncate [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
              Solo practice
            </p>
          </div>
        </button>
      </motion.div>
    </div>
  );
}
