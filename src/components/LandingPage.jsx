import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Smartphone, Bot, Sparkles, WifiOff, Wifi } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 24 } },
};

export default function LandingPage({ playerName, onPlayerNameChange, onSelectMode, isOnline }) {
  const { isNight } = useTheme();

  const modes = [
    {
      id: 'online',
      title: 'Play Online',
      subtitle: 'Multiplayer Lobby & Invite Link',
      description: 'Create a 6-char room code, share the link, and play live via Supabase Realtime.',
      icon: Globe,
      gradient: 'from-indigo-500 to-cyan-500',
      badge: 'Realtime',
    },
    {
      id: 'offline',
      title: 'Play Offline',
      subtitle: 'Pass & Play (Same Device)',
      description: 'Zero internet needed. Includes privacy shield between Uno turns for college & travel.',
      icon: Smartphone,
      gradient: 'from-fuchsia-500 to-rose-500',
      badge: 'No Internet',
    },
    {
      id: 'ai',
      title: 'Play with Robot',
      subtitle: 'Solo vs Smart AI Bots',
      description: 'Challenge offline AI opponents in Uno, Chess, or Brain Memory Dice anytime.',
      icon: Bot,
      gradient: 'from-amber-500 to-orange-500',
      badge: 'Solo AI',
    },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-16 sm:py-20">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-4xl flex flex-col items-center"
      >
        {/* Status Pill */}
        <motion.div
          variants={cardVariants}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium mb-5 glass-panel ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>PWA Ready • Installable Offline Hub</span>
          <span className="opacity-40">|</span>
          {isOnline ? (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <Wifi className="w-3 h-3" /> Online
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-400">
              <WifiOff className="w-3 h-3" /> Offline Mode
            </span>
          )}
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          variants={cardVariants}
          className={`text-4xl sm:text-6xl font-extrabold tracking-tight text-center mb-3 ${
            isNight ? 'text-white' : 'text-slate-900'
          }`}
        >
          Aether
          <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent">
            Play
          </span>
        </motion.h1>

        <motion.p
          variants={cardVariants}
          className={`text-sm sm:text-base text-center max-w-md mb-6 ${
            isNight ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          Uno, Chess &amp; Brain Memory Dice — crafted with glassmorphism, chill audio, and instant
          offline or multiplayer play.
        </motion.p>

        {/* Player Nickname Pill */}
        <motion.div
          variants={cardVariants}
          className={`w-full max-w-xs mb-8 rounded-2xl p-1.5 flex items-center glass-panel ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Enter your nickname..."
            className={`w-full bg-transparent px-3.5 py-2 text-sm font-medium outline-none placeholder:opacity-55 ${
              isNight ? 'text-white' : 'text-slate-800'
            }`}
          />
        </motion.div>

        {/* 3 Main Menu Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full">
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <motion.button
                key={mode.id}
                variants={cardVariants}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectMode(mode.id)}
                className={`group text-left rounded-3xl p-6 glass-panel transition-all relative overflow-hidden ${
                  isNight
                    ? 'glass-night hover:border-white/30'
                    : 'glass-day hover:border-white'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`p-3 rounded-2xl bg-gradient-to-br ${mode.gradient} text-white shadow-lg`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                      isNight ? 'bg-white/10 text-slate-200' : 'bg-slate-900/10 text-slate-700'
                    }`}
                  >
                    {mode.badge}
                  </span>
                </div>

                <h2 className="text-lg font-bold mb-1">{mode.title}</h2>
                <p className="text-xs font-semibold text-indigo-400 mb-2">{mode.subtitle}</p>
                <p className="text-xs opacity-75 leading-relaxed">{mode.description}</p>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
