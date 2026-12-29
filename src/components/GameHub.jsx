import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bot, Globe, Play, Hash } from 'lucide-react';
import { GAMES } from '../lib/gameRegistry';

function UnoPreview({ hovered }) {
  const cards = [
    { bg: 'bg-[#ED1C24]', text: 'text-white', label: '7', baseRot: -16, hoverRot: -28, baseX: -26, hoverX: -40, z: 1 },
    { bg: 'bg-[#0072BC]', text: 'text-white', label: '⇄', baseRot: -8, hoverRot: -14, baseX: -13, hoverX: -20, z: 2 },
    { bg: 'bg-[#00A651]', text: 'text-white', label: '+2', baseRot: 0, hoverRot: 0, baseX: 0, hoverX: 0, z: 3 },
    { bg: 'bg-[#FFDE00]', text: 'text-slate-900', label: '9', baseRot: 8, hoverRot: 14, baseX: 13, hoverX: 20, z: 4 },
    { bg: 'bg-[#111827]', text: 'text-white', label: '+4', baseRot: 16, hoverRot: 28, baseX: 26, hoverX: 40, z: 5 },
  ];

  return (
    <div className="relative h-24 w-full flex items-center justify-center overflow-hidden">
      {cards.map((c, idx) => (
        <motion.div
          key={c.label}
          style={{ zIndex: c.z }}
          animate={{
            rotate: hovered ? c.hoverRot : [c.baseRot - 2, c.baseRot + 2, c.baseRot - 2],
            x: hovered ? c.hoverX : c.baseX,
            y: hovered ? -4 : [0, -2, 0],
          }}
          transition={
            hovered
              ? { type: 'spring', stiffness: 260, damping: 18 }
              : { duration: 3.2 + idx * 0.25, repeat: Infinity, ease: 'easeInOut' }
          }
          className={`absolute w-10 h-14 rounded-xl bg-white p-[2px] shadow-lg select-none`}
        >
          <div className={`w-full h-full rounded-[10px] ${c.bg} flex items-center justify-center ${c.text} font-black text-xs`}>
            {c.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ChessPreview({ hovered }) {
  const squares = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="relative h-24 w-full flex items-center justify-center">
      <div className="grid grid-cols-4 grid-rows-2 w-44 h-20 rounded-xl overflow-hidden border border-white/20 shadow-lg relative">
        {squares.map((idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const isLight = (row + col) % 2 === 0;
          const isTarget = hovered && idx === 1;
          return (
            <div
              key={idx}
              className={`flex items-center justify-center transition-colors ${
                isTarget
                  ? 'bg-amber-200/75'
                  : isLight
                  ? 'bg-[#E7E5DF]'
                  : 'bg-[#7D8597]'
              }`}
            >
              {isTarget && <span className="w-2.5 h-2.5 rounded-full bg-slate-900/40" />}
            </div>
          );
        })}

        {/* Gliding Pawn */}
        <motion.span
          animate={{
            x: hovered ? 0 : [0, 0, 0],
            y: hovered ? -38 : [0, -18, 0],
          }}
          transition={
            hovered
              ? { type: 'spring', stiffness: 280, damping: 18 }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="absolute bottom-1 left-[52px] text-2xl text-white [text-shadow:0_1px_3px_rgba(11,13,18,0.9)] select-none"
        >
          ♙
        </motion.span>

        {/* Subtle Knight */}
        <motion.span
          animate={{ y: hovered ? -2 : [0, -3, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1 left-2 text-2xl text-[#0B0D12] select-none"
        >
          ♞
        </motion.span>

        {/* Subtle King */}
        <span className="absolute bottom-1 right-3 text-2xl text-white [text-shadow:0_1px_3px_rgba(11,13,18,0.9)] select-none">
          ♔
        </span>
      </div>
    </div>
  );
}

function DicePreview({ hovered }) {
  const dice = [
    { pips: 5, delay: 0, rot: -12, x: -24 },
    { pips: 3, delay: 0.4, rot: 10, x: 24 },
  ];

  const pipPositions = {
    3: ['top-2 left-2', 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2', 'bottom-2 right-2'],
    5: [
      'top-2 left-2',
      'top-2 right-2',
      'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
      'bottom-2 left-2',
      'bottom-2 right-2',
    ],
  };

  return (
    <div className="relative h-24 w-full flex items-center justify-center">
      {dice.map((d, idx) => (
        <motion.div
          key={idx}
          animate={
            hovered
              ? { rotate: d.rot + 360, y: -4, x: d.x * 1.15 }
              : {
                  rotate: [d.rot - 5, d.rot + 5, d.rot - 5],
                  y: [0, -6, 0],
                  x: d.x,
                }
          }
          transition={
            hovered
              ? { type: 'spring', stiffness: 200, damping: 16 }
              : { duration: 3.4, delay: d.delay, repeat: Infinity, ease: 'easeInOut' }
          }
          className="absolute w-12 h-12 rounded-xl bg-white/95 border border-white shadow-[0_6px_0_rgba(148,163,184,0.45)] relative"
        >
          {pipPositions[d.pips].map((pos, pIdx) => (
            <span
              key={pIdx}
              className={`absolute ${pos} w-2 h-2 rounded-full bg-[#0B0D12]`}
            />
          ))}
        </motion.div>
      ))}
    </div>
  );
}

function DotsBoxesPreview({ hovered }) {
  return (
    <div className="relative h-24 w-full flex items-center justify-center">
      <div className="grid grid-cols-3 gap-3 relative p-2">
        {/* Highlighted Box */}
        <motion.div
          animate={{ opacity: hovered ? 0.35 : 0.15 }}
          transition={{ duration: 0.2 }}
          className="absolute top-3 left-3 w-7 h-7 bg-blue-500 rounded-sm"
        />
        {/* Sample Lines */}
        <div className="absolute top-3 left-3 w-7 h-0.5 bg-red-400" />
        <div className="absolute top-3 left-3 w-0.5 h-7 bg-blue-400" />
        <motion.div
          animate={{ scaleX: hovered ? 1 : 0.3 }}
          transition={{ duration: 0.2 }}
          className="absolute top-10 left-3 w-7 h-0.5 bg-emerald-400 origin-left"
        />
        <div className="absolute top-3 left-10 w-0.5 h-7 bg-amber-400" />

        {Array.from({ length: 9 }).map((_, idx) => (
          <span key={idx} className="w-2 h-2 rounded-full bg-white/90 z-10" />
        ))}
      </div>
    </div>
  );
}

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
  const [playerCount, setPlayerCount] = useState(2);
  const [memoryGrid, setMemoryGrid] = useState('4x4'); // '4x4' | '4x6'
  const [hoveredGame, setHoveredGame] = useState(null);

  const visibleGames =
    playerCount > 2
      ? GAMES.filter((g) => g.id === 'uno' || g.id === 'dots-boxes')
      : GAMES;

  const handleCardClick = (gameId) => {
    const maxP = gameId === 'uno' || gameId === 'dots-boxes' ? playerCount : 2;
    if (mode === 'online') {
      onCreateOnlineRoom(gameId, maxP, { memoryGrid });
    } else {
      onLaunchBotGame(gameId, {
        playerCount: maxP,
        memoryGrid,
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
                <span>Solo Practice</span>
              </>
            )}
          </div>
        </div>

        {/* Join Room Box for Online Mode */}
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

        {mode === 'online' && onlineError && (
          <div className="mb-5 rounded-2xl p-3.5 bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-medium">
            {onlineError}
          </div>
        )}

        {/* Player Count Selector (Both Online & Bot Modes) */}
        <div className="mb-5 rounded-2xl px-4 py-3 glass-panel flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-300">Players:</span>
          <div className="flex items-center gap-2">
            {[2, 3, 4].map((count) => (
              <button
                key={count}
                onClick={() => setPlayerCount(count)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  playerCount === count
                    ? 'bg-white text-[#0B0D12]'
                    : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                {count}P
              </button>
            ))}
          </div>
        </div>

        {/* Animated Game Cards (Clean 1-Col Mobile Shell) */}
        <div className="grid grid-cols-1 gap-4">
          {visibleGames.map((game, idx) => {
            const isHovered = hoveredGame === game.id;
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                whileHover={{ y: -4 }}
                onHoverStart={() => setHoveredGame(game.id)}
                onHoverEnd={() => setHoveredGame(null)}
                onClick={() => handleCardClick(game.id)}
                className="cursor-pointer rounded-3xl p-5 glass-panel flex flex-col justify-between border border-white/10 hover:border-white/35 hover:shadow-[0_0_26px_rgba(255,255,255,0.12)] transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-white">{game.name}</h2>
                    {game.id === 'uno' || game.id === 'dots-boxes' ? (
                      <div
                        className="flex items-center gap-1 bg-white/10 p-0.5 rounded-full"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {[2, 3, 4].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setPlayerCount(c)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
                              playerCount === c
                                ? 'bg-white text-[#0B0D12]'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {c}P
                          </button>
                        ))}
                      </div>
                    ) : game.id === 'brain-dice' ? (
                      <div
                        className="flex items-center gap-1 bg-white/10 p-0.5 rounded-full"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {['4x4', '4x6'].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setMemoryGrid(g)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
                              memoryGrid === g
                                ? 'bg-white text-[#0B0D12]'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                        2P
                      </span>
                    )}
                  </div>

                  {/* Live Animated Visual Area */}
                  <div className="my-3 rounded-2xl bg-black/25 border border-white/5 py-2">
                    {game.id === 'uno' && <UnoPreview hovered={isHovered} />}
                    {game.id === 'chess' && <ChessPreview hovered={isHovered} />}
                    {game.id === 'brain-dice' && <DicePreview hovered={isHovered} />}
                    {game.id === 'dots-boxes' && <DotsBoxesPreview hovered={isHovered} />}
                  </div>

                  <p className="text-xs text-slate-300/85 leading-relaxed mb-5">{game.tagline}</p>
                </div>

                <button
                  type="button"
                  disabled={mode === 'online' && onlineLoading}
                  className="w-full py-3 rounded-2xl bg-white text-[#0B0D12] hover:bg-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {mode === 'online' ? 'Create Lobby' : 'Play'}
                </button>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-6">
          Playing as <span className="font-semibold text-white">{playerName || 'Player 1'}</span>
        </p>
      </div>
    </div>
  );
}
