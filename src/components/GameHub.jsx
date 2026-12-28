import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bot, Globe, Play, Hash } from 'lucide-react';
import { GAMES } from '../lib/gameRegistry';

export default function GameHub({
  mode, // 'online' | 'ai'
  playerName,
  onBack,
  onLaunchBotGame,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  onlineError,
  onlineLoading,
}) {
  const [joinCode, setJoinCode] = useState('');
  const [unoBotCount, setUnoBotCount] = useState(2);

  const handleCardClick = (gameId) => {
    if (mode === 'online') {
      onCreateOnlineRoom(gameId);
    } else {
      onLaunchBotGame(gameId, {
        playerCount: gameId === 'uno' ? unoBotCount : 2,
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold glass-panel hover:bg-white/10 transition active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold glass-panel flex items-center gap-2">
            {mode === 'online' ? (
              <>
                <Globe className="w-3.5 h-3.5 text-slate-300" />
                <span>Play Online</span>
              </>
            ) : (
              <>
                <Bot className="w-3.5 h-3.5 text-slate-300" />
                <span>Play with Bot (Offline)</span>
              </>
            )}
          </div>
        </div>

        {/* Join Room Box for Online Mode Only */}
        {mode === 'online' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-2xl p-4 sm:p-5 glass-panel flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            <div>
              <h3 className="text-sm font-bold text-white">Have an Invite Code?</h3>
              <p className="text-xs text-slate-400">Enter a 6-character room code to join friends.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border bg-black/30 border-white/15">
                <Hash className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABC123"
                  className="w-24 bg-transparent text-sm font-mono font-bold tracking-widest uppercase outline-none text-white"
                />
              </div>
              <button
                disabled={joinCode.trim().length < 4 || onlineLoading}
                onClick={() => onJoinOnlineRoom(joinCode)}
                className="px-4 py-2.5 rounded-xl bg-white text-[#0B0D12] text-xs font-bold shadow-md disabled:opacity-40 transition active:scale-95"
              >
                {onlineLoading ? 'Joining...' : 'Join Room'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Only show Supabase errors in Online Mode — never in Play with Bot */}
        {mode === 'online' && onlineError && (
          <div className="mb-5 rounded-2xl p-3.5 bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-medium">
            {onlineError}
          </div>
        )}

        {/* Uno Bot Player Count Selector */}
        {mode === 'ai' && (
          <div className="mb-5 rounded-2xl px-4 py-3 glass-panel flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-300">Uno Match Size:</span>
            <div className="flex items-center gap-2">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  onClick={() => setUnoBotCount(count)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    unoBotCount === count
                      ? 'bg-white text-[#0B0D12]'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {count}P ({count - 1} {count - 1 === 1 ? 'Bot' : 'Bots'})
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
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              className="rounded-3xl p-6 glass-panel flex flex-col justify-between hover:border-white/20 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-2xl">
                    {game.emoji}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-slate-300">
                    Max {game.maxPlayers}P
                  </span>
                </div>

                <h2 className="text-xl font-bold text-white mb-1.5">{game.name}</h2>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">{game.tagline}</p>
              </div>

              <button
                disabled={mode === 'online' && onlineLoading}
                onClick={() => handleCardClick(game.id)}
                className="w-full py-3 rounded-2xl bg-white text-[#0B0D12] hover:bg-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {mode === 'online' ? 'Create Lobby' : 'Play vs Bot'}
              </button>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-6">
          Playing as <span className="font-semibold text-slate-300">{playerName || 'Player 1'}</span>
        </p>
      </div>
    </div>
  );
}
