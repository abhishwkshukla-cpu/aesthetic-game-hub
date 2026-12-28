import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Bot, Wifi, WifiOff } from 'lucide-react';

export default function LandingPage({ playerName, onPlayerNameChange, onSelectMode, isOnline }) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 pb-24 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md flex flex-col items-center text-center"
      >
        {/* Minimalist Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium mb-4 glass-panel text-slate-300">
          <span>PWA Ready</span>
          <span className="opacity-30">|</span>
          {isOnline ? (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <Wifi className="w-3 h-3" /> Online
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-300">
              <WifiOff className="w-3 h-3" /> Offline Ready
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-2">
          Game Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mb-6 max-w-xs">
          Uno, Chess &amp; Memory Dice — play online with friends or offline with smart bots.
        </p>

        {/* Nickname Input */}
        <div className="w-full max-w-xs mb-6 rounded-2xl p-1 glass-panel">
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Enter nickname..."
            className="w-full bg-transparent px-4 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 outline-none text-center"
          />
        </div>

        {/* ONLY 2 Main Buttons */}
        <div className="w-full space-y-3">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('online')}
            className="w-full rounded-2xl p-4 glass-panel hover:bg-white/[0.08] hover:border-white/20 transition flex items-center gap-4 text-left"
          >
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Play Online</h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                  Multiplayer
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Create a lobby &amp; share invite link via Supabase
              </p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('ai')}
            className="w-full rounded-2xl p-4 glass-panel hover:bg-white/[0.08] hover:border-white/20 transition flex items-center gap-4 text-left"
          >
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Play with Bot</h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                  100% Offline
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Instant solo play against smart AI — no internet needed
              </p>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
