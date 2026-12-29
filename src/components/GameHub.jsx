import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bot, Globe, Play } from 'lucide-react';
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
          className="absolute w-10 h-14 rounded-xl bg-white p-[2px] shadow-lg select-none"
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
                isTarget ? 'bg-amber-200/75' : isLight ? 'bg-[#E7E5DF]' : 'bg-[#7D8597]'
              }`}
            >
              {isTarget && <span className="w-2.5 h-2.5 rounded-full bg-slate-900/40" />}
            </div>
          );
        })}

        <motion.span
          animate={{ y: hovered ? -38 : [0, -18, 0] }}
          transition={
            hovered
              ? { type: 'spring', stiffness: 280, damping: 18 }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="absolute bottom-1 left-[52px] text-2xl text-white [text-shadow:0_1px_3px_rgba(11,13,18,0.9)] select-none"
        >
          ♙
        </motion.span>
        <motion.span
          animate={{ y: hovered ? -2 : [0, -3, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1 left-2 text-2xl text-[#0B0D12] select-none"
        >
          ♞
        </motion.span>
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
            <span key={pIdx} className={`absolute ${pos} w-2 h-2 rounded-full bg-[#0B0D12]`} />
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
        <motion.div
          animate={{ opacity: hovered ? 0.35 : 0.15 }}
          transition={{ duration: 0.2 }}
          className="absolute top-3 left-3 w-7 h-7 bg-blue-500 rounded-sm"
        />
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
  onlineError,
  onlineLoading,
}) {
  const [unoCount, setUnoCount] = useState(2);
  const [dotsCount, setDotsCount] = useState(2);
  const [memoryGrid, setMemoryGrid] = useState('4x4');
  const [hoveredGame, setHoveredGame] = useState(null);

  const handleCardClick = (gameId) => {
    const maxP =
      gameId === 'uno' ? unoCount : gameId === 'dots-boxes' ? dotsCount : 2;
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
    <div className="min-h-[100dvh] w-full flex flex-col px-4 py-10">
      <div className="w-full">
        {/* Clean Top Bar */}
        <div className="flex items-center justify-between mb-5">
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

        {mode === 'online' && onlineError && (
          <div className="mb-4 rounded-2xl p-3.5 bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-medium">
            {onlineError}
          </div>
        )}

        {/* Vertical Scrollable Game Cards with Per-Game Player Count */}
        <div className="grid grid-cols-1 gap-4">
          {GAMES.map((game, idx) => {
            const isHovered = hoveredGame === game.id;
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                onHoverStart={() => setHoveredGame(game.id)}
                onHoverEnd={() => setHoveredGame(null)}
                onClick={() => handleCardClick(game.id)}
                className="cursor-pointer rounded-3xl p-5 glass-panel flex flex-col justify-between border border-white/10 hover:border-white/35 hover:shadow-[0_0_24px_rgba(255,255,255,0.12)] transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-white">{game.name}</h2>

                    {game.id === 'uno' || game.id === 'dots-boxes' ? (
                      <div
                        className="flex items-center gap-1 bg-white/10 p-0.5 rounded-full"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {[2, 3, 4].map((c) => {
                          const active =
                            game.id === 'uno' ? unoCount === c : dotsCount === c;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() =>
                                game.id === 'uno' ? setUnoCount(c) : setDotsCount(c)
                              }
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
                                active
                                  ? 'bg-white text-[#0B0D12]'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {c}P
                            </button>
                          );
                        })}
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

                  <div className="my-3 rounded-2xl bg-black/25 border border-white/5 py-2">
                    {game.id === 'uno' && <UnoPreview hovered={isHovered} />}
                    {game.id === 'chess' && <ChessPreview hovered={isHovered} />}
                    {game.id === 'brain-dice' && <DicePreview hovered={isHovered} />}
                    {game.id === 'dots-boxes' && <DotsBoxesPreview hovered={isHovered} />}
                  </div>

                  <p className="text-xs text-slate-300/85 leading-relaxed mb-4">
                    {game.tagline}
                  </p>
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

        <p className="text-center text-[11px] text-slate-400 mt-5">
          Playing as <span className="font-semibold text-white">{playerName}</span>
        </p>
      </div>
    </div>
  );
}
