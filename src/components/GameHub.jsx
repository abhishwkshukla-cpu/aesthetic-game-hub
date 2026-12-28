import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, Bot, Globe, Play, Hash } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { GAMES } from '../lib/gameRegistry';

export default function GameHub({
  mode, // 'online' | 'offline' | 'ai'
  playerName,
  onBack,
  onLaunchOfflineGame,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  onlineError,
  onlineLoading,
}) {
  const { isNight } = useTheme();
  const [joinCode, setJoinCode] = useState('');
  const [unoPlayerCount, setUnoPlayerCount] = useState(2);

  const modeLabel =
    mode === 'online'
      ? 'Online Multiplayer Hub'
      : mode === 'offline'
      ? 'Offline Pass & Play Hub'
      : 'Solo vs Robot AI Hub';

  const handleCardClick = (gameId) => {
    if (mode === 'online') {
      onCreateOnlineRoom(gameId);
    } else {
      onLaunchOfflineGame(gameId, {
        isAI: mode === 'ai',
        playerCount: gameId === 'uno' ? unoPlayerCount : 2,
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-4xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold glass-panel transition active:scale-95 ${
              isNight ? 'glass-night hover:bg-white/10' : 'glass-day hover:bg-white/80'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold glass-panel flex items-center gap-2 ${
              isNight ? 'glass-night' : 'glass-day'
            }`}
          >
            {mode === 'online' && <Globe className="w-3.5 h-3.5 text-cyan-400" />}
            {mode === 'offline' && <Users className="w-3.5 h-3.5 text-rose-400" />}
            {mode === 'ai' && <Bot className="w-3.5 h-3.5 text-amber-400" />}
            <span>{modeLabel}</span>
          </div>
        </div>

        {/* Join Room Box for Online Mode */}
        {mode === 'online' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 rounded-3xl p-4 sm:p-5 glass-panel flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 ${
              isNight ? 'glass-night' : 'glass-day'
            }`}
          >
            <div>
              <h3 className="text-sm font-bold">Have an Invite Code?</h3>
              <p className="text-xs opacity-70">Enter a 6-character room code to join friends.</p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border ${
                  isNight ? 'bg-black/25 border-white/15' : 'bg-white/70 border-slate-200'
                }`}
              >
                <Hash className="w-4 h-4 opacity-50" />
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABC123"
                  className="w-24 bg-transparent text-sm font-mono font-bold tracking-widest uppercase outline-none"
                />
              </div>
              <button
                disabled={joinCode.trim().length < 4 || onlineLoading}
                onClick={() => onJoinOnlineRoom(joinCode)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-bold shadow-md disabled:opacity-40 transition active:scale-95"
              >
                {onlineLoading ? 'Joining...' : 'Join Room'}
              </button>
            </div>
          </motion.div>
        )}

        {onlineError && (
          <div className="mb-5 rounded-2xl p-3.5 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-medium">
            {onlineError}
          </div>
        )}

        {/* Uno Player Count Selector (for Offline/AI) */}
        {mode !== 'online' && (
          <div
            className={`mb-5 rounded-2xl px-4 py-3 glass-panel flex flex-wrap items-center justify-between gap-3 ${
              isNight ? 'glass-night' : 'glass-day'
            }`}
          >
            <span className="text-xs font-semibold">
              {mode === 'offline' ? 'Uno Pass & Play Players:' : 'Uno Robot Match Players:'}
            </span>
            <div className="flex items-center gap-2">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  onClick={() => setUnoPlayerCount(count)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    unoPlayerCount === count
                      ? 'bg-indigo-500 text-white shadow'
                      : isNight
                      ? 'bg-white/10 hover:bg-white/20'
                      : 'bg-slate-900/10 hover:bg-slate-900/20'
                  }`}
                >
                  {count}P
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3 Game Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {GAMES.map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`rounded-3xl p-6 glass-panel flex flex-col justify-between ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${game.gradient} flex items-center justify-center text-2xl shadow-lg`}
                  >
                    {game.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      isNight ? 'bg-white/10' : 'bg-slate-900/10'
                    }`}
                  >
                    Max {game.maxPlayers}P
                  </span>
                </div>

                <h2 className="text-xl font-extrabold mb-1.5">{game.name}</h2>
                <p className="text-xs opacity-75 leading-relaxed mb-6">{game.tagline}</p>
              </div>

              <button
                disabled={onlineLoading}
                onClick={() => handleCardClick(game.id)}
                className={`w-full py-3 rounded-2xl bg-gradient-to-r ${game.gradient} text-white text-xs font-bold shadow-lg flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50`}
              >
                <Play className="w-4 h-4 fill-current" />
                {mode === 'online' ? 'Create Lobby' : 'Play Now'}
              </button>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-[11px] opacity-60 mt-6">
          Playing as <span className="font-bold">{playerName || 'Guest'}</span>
        </p>
      </div>
    </div>
  );
}
