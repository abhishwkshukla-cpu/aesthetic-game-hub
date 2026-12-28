import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Dices, Flame } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const SYMBOLS = [
  { id: 'gem', icon: '💎', bg: 'from-cyan-400 to-blue-500' },
  { id: 'star', icon: '🌟', bg: 'from-amber-400 to-orange-500' },
  { id: 'flame', icon: '🔥', bg: 'from-rose-500 to-red-600' },
  { id: 'clover', icon: '🍀', bg: 'from-emerald-400 to-teal-500' },
  { id: 'moon', icon: '🌙', bg: 'from-indigo-400 to-violet-600' },
  { id: 'sakura', icon: '🌸', bg: 'from-pink-400 to-fuchsia-500' },
  { id: 'bolt', icon: '⚡', bg: 'from-yellow-400 to-amber-500' },
  { id: 'crown', icon: '👑', bg: 'from-purple-400 to-pink-500' },
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialBrainDiceState(playersList) {
  const deck = shuffleArray([...SYMBOLS, ...SYMBOLS]).map((item, idx) => ({
    index: idx,
    symbolId: item.id,
    icon: item.icon,
    bg: item.bg,
    matched: false,
  }));

  const scores = {};
  const streaks = {};
  for (const p of playersList) {
    scores[p.id] = 0;
    streaks[p.id] = 0;
  }

  return {
    players: playersList,
    tiles: deck,
    scores,
    streaks,
    currentTurn: 0,
    flippedIndices: [],
    diceMultiplier: 1,
    phase: 'memorize', // 'memorize' | 'playing' | 'resolving' | 'finished'
    lastAction: 'Memorize the symbols!',
    winnerId: null,
  };
}

export default function BrainDiceGame({
  mode, // 'online' | 'offline' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const { isNight } = useTheme();
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialBrainDiceState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [memorizeCountdown, setMemorizeCountdown] = useState(3);
  const [aiMemory, setAiMemory] = useState({}); // { symbolId: [indices] }
  const [rollingDie, setRollingDie] = useState(false);

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  // Memorize countdown phase
  useEffect(() => {
    if (!state || state.phase !== 'memorize') return;
    setMemorizeCountdown(3);

    const t1 = setTimeout(() => setMemorizeCountdown(2), 1000);
    const t2 = setTimeout(() => setMemorizeCountdown(1), 2000);
    const t3 = setTimeout(() => {
      // Only host (or offline player) transitions phase
      if (mode !== 'online' || state.players[0]?.id === localPlayerId) {
        commitState({
          ...state,
          phase: 'playing',
          diceMultiplier: Math.floor(Math.random() * 3) + 1,
          lastAction: `${state.players[0]?.name}'s turn — Roll & Match!`,
        });
      }
    }, 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [state?.phase]);

  // Resolve 2 flipped tiles
  useEffect(() => {
    if (!state || state.phase !== 'resolving' || state.flippedIndices.length !== 2) return;
    if (mode === 'online' && state.players[state.currentTurn]?.id !== localPlayerId) return;

    const timer = setTimeout(() => {
      const [i1, i2] = state.flippedIndices;
      const t1 = state.tiles[i1];
      const t2 = state.tiles[i2];
      const activePlayer = state.players[state.currentTurn];

      if (t1.symbolId === t2.symbolId) {
        const nextTiles = state.tiles.map((t, idx) =>
          idx === i1 || idx === i2 ? { ...t, matched: true } : t
        );
        const nextStreak = (state.streaks[activePlayer.id] || 0) + 1;
        const points = 10 * nextStreak * state.diceMultiplier;
        const nextScores = {
          ...state.scores,
          [activePlayer.id]: (state.scores[activePlayer.id] || 0) + points,
        };
        const allMatched = nextTiles.every((t) => t.matched);

        let winnerId = null;
        if (allMatched) {
          const [p1, p2] = state.players;
          if (nextScores[p1.id] > nextScores[p2.id]) winnerId = p1.id;
          else if (nextScores[p2.id] > nextScores[p1.id]) winnerId = p2.id;
          else winnerId = 'draw';
        }

        commitState({
          ...state,
          tiles: nextTiles,
          scores: nextScores,
          streaks: { ...state.streaks, [activePlayer.id]: nextStreak },
          flippedIndices: [],
          phase: allMatched ? 'finished' : 'playing',
          diceMultiplier: Math.floor(Math.random() * 3) + 1,
          winnerId,
          lastAction: allMatched
            ? 'All pairs matched!'
            : `✨ ${activePlayer.name} matched +${points} pts (${nextStreak}x combo)!`,
        });
      } else {
        const nextTurn = (state.currentTurn + 1) % state.players.length;
        const nextPlayer = state.players[nextTurn];
        commitState({
          ...state,
          streaks: { ...state.streaks, [activePlayer.id]: 0 },
          flippedIndices: [],
          currentTurn: nextTurn,
          phase: 'playing',
          diceMultiplier: Math.floor(Math.random() * 3) + 1,
          lastAction: `No match! ${nextPlayer.name}'s turn`,
        });
      }
    }, 850);

    return () => clearTimeout(timer);
  }, [state?.phase, state?.flippedIndices]);

  // Robot AI Turn
  useEffect(() => {
    if (mode !== 'ai' || !state || state.phase !== 'playing') return;
    const activePlayer = state.players[state.currentTurn];
    if (!activePlayer?.isAI) return;

    const timer = setTimeout(() => {
      const unmatched = state.tiles.filter(
        (t) => !t.matched && !state.flippedIndices.includes(t.index)
      );
      if (unmatched.length === 0) return;

      // Check AI memory for a known pair
      let pickIdx = null;
      if (state.flippedIndices.length === 1) {
        const firstTile = state.tiles[state.flippedIndices[0]];
        const known = aiMemory[firstTile.symbolId] || [];
        const matchCandidate = known.find(
          (idx) => idx !== firstTile.index && !state.tiles[idx].matched
        );
        if (matchCandidate !== undefined && Math.random() < 0.8) {
          pickIdx = matchCandidate;
        }
      } else {
        for (const [sym, indices] of Object.entries(aiMemory)) {
          const valid = indices.filter((idx) => !state.tiles[idx].matched);
          if (valid.length >= 2 && Math.random() < 0.75) {
            pickIdx = valid[0];
            break;
          }
        }
      }

      if (pickIdx === null) {
        pickIdx = unmatched[Math.floor(Math.random() * unmatched.length)].index;
      }

      handleFlipTile(pickIdx, true);
    }, 650);

    return () => clearTimeout(timer);
  }, [state, mode]);

  if (!state) return null;

  const activePlayer = state.players[state.currentTurn];
  const isMyTurn =
    state.phase === 'playing' &&
    !activePlayer?.isAI &&
    (mode !== 'online' || activePlayer?.id === localPlayerId);

  const handleFlipTile = (index, fromAI = false) => {
    if (!fromAI && !isMyTurn) return;
    if (state.phase !== 'playing') return;
    const tile = state.tiles[index];
    if (!tile || tile.matched || state.flippedIndices.includes(index)) return;

    // Record in AI memory
    setAiMemory((prev) => {
      const list = prev[tile.symbolId] || [];
      if (list.includes(index)) return prev;
      return { ...prev, [tile.symbolId]: [...list, index] };
    });

    const nextFlipped = [...state.flippedIndices, index];
    commitState({
      ...state,
      flippedIndices: nextFlipped,
      phase: nextFlipped.length === 2 ? 'resolving' : 'playing',
    });
  };

  const handleRollDice = () => {
    if (!isMyTurn || rollingDie) return;
    setRollingDie(true);
    setTimeout(() => {
      setRollingDie(false);
      const rolled = Math.floor(Math.random() * 3) + 1;
      commitState({
        ...state,
        diceMultiplier: rolled,
        lastAction: `🎲 ${activePlayer.name} rolled a ${rolled}x Multiplier!`,
      });
    }, 450);
  };

  const handleRestart = () => {
    setAiMemory({});
    commitState(createInitialBrainDiceState(state.players));
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 pt-16 pb-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <button
          onClick={onExit}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold glass-panel transition active:scale-95 ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <motion.button
          animate={rollingDie ? { rotate: [0, 180, 360], scale: [1, 1.15, 1] } : {}}
          onClick={handleRollDice}
          disabled={!isMyTurn}
          className={`px-4 py-2 rounded-full text-xs font-bold glass-panel flex items-center gap-2 transition active:scale-95 ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <Dices className="w-4 h-4 text-amber-400" />
          <span>Multiplier: {state.diceMultiplier}x</span>
        </motion.button>
      </div>

      {/* Scoreboard */}
      <div className="w-full grid grid-cols-2 gap-3 mb-4">
        {state.players.map((p, idx) => {
          const isActive = state.currentTurn === idx && state.phase !== 'finished';
          return (
            <div
              key={p.id}
              className={`rounded-2xl p-3.5 glass-panel flex items-center justify-between transition ${
                isNight ? 'glass-night' : 'glass-day'
              } ${isActive ? 'ring-2 ring-amber-400 scale-[1.02]' : 'opacity-80'}`}
            >
              <div>
                <p className="text-xs font-bold truncate">{p.name}</p>
                <div className="flex items-center gap-1 text-[11px] opacity-75 mt-0.5">
                  <Flame className="w-3 h-3 text-orange-400" />
                  <span>Streak {state.streaks[p.id] || 0}</span>
                </div>
              </div>
              <span className="text-2xl font-black text-amber-400">{state.scores[p.id] || 0}</span>
            </div>
          );
        })}
      </div>

      {/* Status Banner */}
      <div
        className={`mb-4 px-4 py-2 rounded-full text-xs font-bold glass-panel text-center ${
          isNight ? 'glass-night' : 'glass-day'
        }`}
      >
        {state.phase === 'memorize'
          ? `👀 Memorize the symbols! Hiding in ${memorizeCountdown}s...`
          : state.lastAction}
      </div>

      {/* 4x4 3D-Styled Dice Grid */}
      <div className="w-full max-w-[380px] grid grid-cols-4 gap-2.5 sm:gap-3">
        {state.tiles.map((tile) => {
          const isRevealed =
            state.phase === 'memorize' ||
            tile.matched ||
            state.flippedIndices.includes(tile.index);

          return (
            <motion.button
              key={tile.index}
              whileHover={!isRevealed && isMyTurn ? { scale: 1.05, y: -2 } : {}}
              whileTap={!isRevealed && isMyTurn ? { scale: 0.94 } : {}}
              onClick={() => handleFlipTile(tile.index)}
              className="aspect-square perspective-1000 relative"
            >
              <motion.div
                animate={{ rotateY: isRevealed ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full relative"
              >
                {/* Back of Die (Hidden) */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className={`absolute inset-0 rounded-2xl border-2 flex items-center justify-center shadow-[0_6px_0_rgba(0,0,0,0.25)] ${
                    isNight
                      ? 'bg-gradient-to-br from-indigo-900/90 to-slate-900 border-white/20'
                      : 'bg-gradient-to-br from-white/90 to-indigo-100 border-white'
                  }`}
                >
                  <span className="text-lg opacity-35 font-black">?</span>
                </div>

                {/* Front of Die (Revealed) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${
                    tile.bg
                  } border-2 border-white/60 flex items-center justify-center shadow-[0_6px_0_rgba(0,0,0,0.2)] ${
                    tile.matched ? 'opacity-70 ring-2 ring-emerald-300' : ''
                  }`}
                >
                  <span className="text-3xl sm:text-4xl drop-shadow">{tile.icon}</span>
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      {/* Winner Modal */}
      <AnimatePresence>
        {state.winnerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className={`rounded-3xl p-7 max-w-sm w-full glass-panel text-center ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h2 className="text-2xl font-extrabold mb-1">
                {state.winnerId === 'draw'
                  ? "It's a Tie!"
                  : `${state.players.find((p) => p.id === state.winnerId)?.name} Wins!`}
              </h2>
              <p className="text-xs opacity-75 mb-6">
                Final Score: {state.players.map((p) => `${p.name}: ${state.scores[p.id]}`).join(' • ')}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
                <button
                  onClick={onExit}
                  className="flex-1 py-3 rounded-2xl bg-white/15 text-xs font-bold"
                >
                  Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
