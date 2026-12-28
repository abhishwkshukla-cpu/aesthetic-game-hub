import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Bot, Wifi, WifiOff } from 'lucide-react';

export default function LandingPage({ playerName, onPlayerNameChange, onSelectMode, isOnline }) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start px-4 pt-12 sm:pt-16 pb-64">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md flex flex-col items-center text-center"
      >
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium mb-3 glass-panel text-slate-200">
          <span>PWA Ready</span>
          <span className="opacity-35">|</span>
          {isOnline ? (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Wifi className="w-3 h-3" /> Online
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-300">
              <WifiOff className="w-3 h-3" /> Offline Ready
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-1.5 drop-shadow">
          Game Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mb-5 max-w-xs">
          Uno, Chess &amp; Memory Dice — play online with friends or offline with smart bots.
        </p>

        {/* Nickname Input */}
        <div className="w-full max-w-xs mb-5 rounded-2xl p-1 glass-panel">
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Enter nickname..."
            className="w-full bg-transparent px-4 py-2 text-sm font-medium text-white placeholder:text-slate-400 outline-none text-center"
          />
        </div>

        {/* 2 Main Buttons Positioned in Upper-Middle */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('online')}
            className="rounded-2xl p-4 glass-panel hover:bg-white/[0.1] hover:border-white/25 transition flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight">Play Online</h2>
              <p className="text-[11px] text-slate-300 mt-0.5 truncate">Multiplayer lobby</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('ai')}
            className="rounded-2xl p-4 glass-panel hover:bg-white/[0.1] hover:border-white/25 transition flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight">Play with Bot</h2>
              <p className="text-[11px] text-slate-300 mt-0.5 truncate">100% offline AI</p>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
