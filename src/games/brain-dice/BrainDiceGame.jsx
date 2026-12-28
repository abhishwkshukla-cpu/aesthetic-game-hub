import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Dices, Flame } from 'lucide-react';
import WinConfetti from '../../components/WinConfetti';

// Solid Off-White High-Contrast Dice Pips & Geometric SVGs
const DICE_FACES = [
  { id: 'pip-1', type: 'pips', count: 1 },
  { id: 'pip-4', type: 'pips', count: 4 },
  { id: 'pip-6', type: 'pips', count: 6 },
  { id: 'diamond', type: 'svg', shape: 'diamond' },
  { id: 'star', type: 'svg', shape: 'star' },
  { id: 'crown', type: 'svg', shape: 'crown' },
  { id: 'bolt', type: 'svg', shape: 'bolt' },
  { id: 'hexagon', type: 'svg', shape: 'hexagon' },
];

const PIP_LAYOUTS = {
  1: ['top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'],
  4: ['top-2.5 left-2.5', 'top-2.5 right-2.5', 'bottom-2.5 left-2.5', 'bottom-2.5 right-2.5'],
  6: [
    'top-2 left-2.5',
    'top-2 right-2.5',
    'top-1/2 left-2.5 -translate-y-1/2',
    'top-1/2 right-2.5 -translate-y-1/2',
    'bottom-2 left-2.5',
    'bottom-2 right-2.5',
  ],
};

function DiceSymbolSvg({ face }) {
  if (face.type === 'pips') {
    const positions = PIP_LAYOUTS[face.count] || PIP_LAYOUTS[1];
    return (
      <div className="w-full h-full relative">
        {positions.map((pos, idx) => (
          <span
            key={idx}
            className={`absolute ${pos} w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#0F172A]`}
          />
        ))}
      </div>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9 text-[#0F172A]">
      {face.shape === 'diamond' && (
        <polygon points="18,4 31,18 18,32 5,18" fill="currentColor" />
      )}
      {face.shape === 'star' && (
        <polygon
          points="18,3 22.5,12.5 33,14 25.5,21.5 27.2,32 18,27 8.8,32 10.5,21.5 3,14 13.5,12.5"
          fill="currentColor"
        />
      )}
      {face.shape === 'crown' && (
        <path
          d="M5 26 L7 12 L14 19 L18 9 L22 19 L29 12 L31 26 Z M6 28 H30"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {face.shape === 'bolt' && (
        <polygon points="20,3 8,20 17,20 15,33 28,16 19,16" fill="currentColor" />
      )}
      {face.shape === 'hexagon' && (
        <polygon
          points="18,4 30,11 30,25 18,32 6,25 6,11"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialBrainDiceState(playersList) {
  const deck = shuffleArray([...DICE_FACES, ...DICE_FACES]).map((item, idx) => ({
    index: idx,
    symbolId: item.id,
    bg: item.bg,
    type: item.type,
    count: item.count,
    shape: item.shape,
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
    phase: 'memorize',
    lastAction: 'Memorize the dice!',
    winnerId: null,
  };
}

export default function BrainDiceGame({
  mode, // 'online' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialBrainDiceState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [memorizeCountdown, setMemorizeCountdown] = useState(3);
  const [aiMemory, setAiMemory] = useState({});
  const [rollingDie, setRollingDie] = useState(false);

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  useEffect(() => {
    if (!state || state.phase !== 'memorize') return;
    setMemorizeCountdown(3);

    const t1 = setTimeout(() => setMemorizeCountdown(2), 1000);
    const t2 = setTimeout(() => setMemorizeCountdown(1), 2000);
    const t3 = setTimeout(() => {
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
            ? 'All dice matched!'
            : `${activePlayer.name} matched +${points} pts (${nextStreak}x combo)!`,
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

  useEffect(() => {
    if (mode !== 'ai' || !state || state.phase !== 'playing') return;
    const activePlayer = state.players[state.currentTurn];
    if (!activePlayer?.isAI) return;

    const timer = setTimeout(() => {
      const unmatched = state.tiles.filter(
        (t) => !t.matched && !state.flippedIndices.includes(t.index)
      );
      if (unmatched.length === 0) return;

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
        for (const [, indices] of Object.entries(aiMemory)) {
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
        lastAction: `${activePlayer.name} rolled a ${rolled}x Multiplier!`,
      });
    }, 450);
  };

  const handleRestart = () => {
    setAiMemory({});
    commitState(createInitialBrainDiceState(state.players));
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 pt-14 pb-6 max-w-2xl mx-auto text-[#F1F5F9]">
      <div className="w-full flex items-center justify-between mb-4 pr-12">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <motion.button
          animate={rollingDie ? { rotate: [0, 180, 360], scale: [1, 1.15, 1] } : {}}
          onClick={handleRollDice}
          disabled={!isMyTurn}
          className="px-4 py-2 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] flex items-center gap-2 transition active:scale-95"
        >
          <Dices className="w-4 h-4 text-amber-400" />
          <span>Multiplier: {state.diceMultiplier}x</span>
        </motion.button>
      </div>

      <div className="w-full grid grid-cols-2 gap-3 mb-4">
        {state.players.map((p, idx) => {
          const isActive = state.currentTurn === idx && state.phase !== 'finished';
          return (
            <div
              key={p.id}
              className={`rounded-2xl p-3.5 bg-white/[0.07] border flex items-center justify-between transition ${
                isActive ? 'border-white/60 ring-2 ring-white/20 scale-[1.02]' : 'border-white/15 opacity-75'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-[#F1F5F9] truncate">{p.name}</p>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span>Streak {state.streaks[p.id] || 0}</span>
                </div>
              </div>
              <span className="text-2xl font-black text-[#F1F5F9]">{state.scores[p.id] || 0}</span>
            </div>
          );
        })}
      </div>

      <div className="mb-4 px-4 py-2 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] text-center">
        {state.phase === 'memorize'
          ? `Memorize the dice! Hiding in ${memorizeCountdown}s...`
          : state.lastAction}
      </div>

      <div className="w-full max-w-[380px] grid grid-cols-4 gap-2.5 sm:gap-3">
        {state.tiles.map((tile) => {
          const isRevealed =
            state.phase === 'memorize' ||
            tile.matched ||
            state.flippedIndices.includes(tile.index);

          return (
            <motion.button
              key={tile.index}
              whileHover={!isRevealed && isMyTurn ? { scale: 1.04, y: -2 } : {}}
              whileTap={!isRevealed && isMyTurn ? { scale: 0.94 } : {}}
              onClick={() => handleFlipTile(tile.index)}
              className="aspect-square relative"
            >
              <motion.div
                animate={{ rotateY: isRevealed ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full relative"
              >
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 rounded-2xl border-2 border-slate-700 bg-[#2A2E35] flex items-center justify-center shadow-[0_5px_0_rgba(11,13,18,0.6)]"
                >
                  <span className="text-lg text-slate-400 font-black">?</span>
                </div>

                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className={`absolute inset-0 rounded-2xl bg-[#F1F5F9] border-2 border-slate-800 flex items-center justify-center shadow-[0_5px_0_rgba(15,23,42,0.45)] ${
                    tile.matched ? 'opacity-70 ring-2 ring-emerald-500' : ''
                  }`}
                >
                  <DiceSymbolSvg face={tile} />
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {state.winnerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          >
            {state.winnerId !== 'draw' && <WinConfetti />}
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              className="relative z-10 rounded-3xl p-7 max-w-sm w-full glass-panel text-center"
            >
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h2 className="text-2xl font-bold text-white mb-1">
                {state.winnerId === 'draw'
                  ? "It's a Tie!"
                  : `${state.players.find((p) => p.id === state.winnerId)?.name} Wins!`}
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                {state.players.map((p) => `${p.name}: ${state.scores[p.id]}`).join(' • ')}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-white text-[#0B0D12] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
                <button
                  onClick={onExit}
                  className="flex-1 py-3 rounded-2xl bg-white/10 text-white text-xs font-bold"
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
