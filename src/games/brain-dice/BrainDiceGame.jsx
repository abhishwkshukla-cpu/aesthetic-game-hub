import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Flame } from 'lucide-react';
import { ANIMAL_IDS, ANIMAL_THEMES, AnimalSvg } from './AnimalSvgs';
import WinConfetti from '../../components/WinConfetti';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialBrainDiceState(playersList) {
  const chosenIds = ANIMAL_IDS.slice(0, 8); // Strictly 4x4 grid (8 pairs = 16 cards)
  const deck = shuffleArray([...chosenIds, ...chosenIds]).map((animalId, idx) => ({
    index: idx,
    symbolId: animalId,
    matched: false,
  }));

  const scores = {};
  const streaks = {};
  for (const p of playersList) {
    scores[p.id] = 0;
    streaks[p.id] = 0;
  }

  return {
    players: playersList.slice(0, 2),
    tiles: deck,
    scores,
    streaks,
    currentTurn: 0,
    flippedIndices: [],
    phase: 'reveal',
    lastAction: 'Glance at the cards...',
    winnerId: null,
  };
}

const MemoryCard = React.memo(function MemoryCard({ tile, isRevealed, isShuffling, canClick, onFlip }) {
  const theme = ANIMAL_THEMES[tile.symbolId] || ANIMAL_THEMES.cat;

  return (
    <button
      type="button"
      onClick={() => onFlip(tile.index)}
      disabled={!canClick}
      style={{ perspective: '800px' }}
      className={`aspect-square relative rounded-xl ${
        canClick ? 'cursor-pointer active:scale-95' : 'cursor-default'
      } ${isShuffling ? 'scale-90' : 'scale-100'} transition-transform duration-150`}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
          transform: isRevealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
        className="w-full h-full relative"
      >
        {/* Front / Hidden Face (rotateY 0deg, 100% solid opaque) */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 rounded-xl bg-[#111827] border-2 border-white/20 flex items-center justify-center shadow-md opacity-100"
        >
          <div className="w-3.5 h-3.5 rounded-full border-2 border-white/35" />
        </div>

        {/* Revealed Animal Face (rotateY 180deg, 100% solid opaque) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            backgroundColor: theme.cardBg,
            borderColor: tile.matched ? '#10B981' : theme.border,
          }}
          className={`absolute inset-0 rounded-xl border-2 flex items-center justify-center shadow-md opacity-100 ${
            tile.matched ? 'ring-2 ring-emerald-400/60' : ''
          }`}
        >
          <AnimalSvg id={tile.symbolId} className="w-8 h-8 sm:w-9 sm:h-9" />
        </div>
      </div>
    </button>
  );
});

export default function BrainDiceGame({
  mode, // 'online' | 'ai'
  playersList,
  initialGrid = '4x4',
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialBrainDiceState(playersList, initialGrid)
  );
  const state = mode === 'online' ? externalState : localState;

  const [aiMemory, setAiMemory] = useState({});

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  // Direct Reveal -> Shuffle -> Play Flow
  useEffect(() => {
    if (!state || state.phase !== 'reveal') return;
    if (mode === 'online' && state.players[0]?.id !== localPlayerId) return;

    const t1 = setTimeout(() => {
      commitState({
        ...state,
        phase: 'shuffling',
        lastAction: 'Shuffling cards...',
      });
    }, 1500);

    return () => clearTimeout(t1);
  }, [state?.phase]);

  useEffect(() => {
    if (!state || state.phase !== 'shuffling') return;
    if (mode === 'online' && state.players[0]?.id !== localPlayerId) return;

    const t2 = setTimeout(() => {
      const remixed = shuffleArray(state.tiles).map((t, idx) => ({
        ...t,
        index: idx,
      }));
      commitState({
        ...state,
        tiles: remixed,
        phase: 'playing',
        lastAction: `${state.players[0]?.name}'s turn — Find a pair!`,
      });
    }, 650);

    return () => clearTimeout(t2);
  }, [state?.phase]);

  // Resolve 2 flipped cards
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
        const points = 10 * nextStreak;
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
          winnerId,
          lastAction: allMatched
            ? 'All pairs matched!'
            : `${activePlayer.name} +${points} pts (${nextStreak}x streak)!`,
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
          lastAction: `No match • ${nextPlayer.name}'s turn`,
        });
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [state?.phase, state?.flippedIndices]);

  // Bot AI Turn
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
    }, 550);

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

  const handleRestart = () => {
    setAiMemory({});
    commitState(createInitialBrainDiceState(state.players));
  };

  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-hidden w-full flex flex-col justify-between px-3 pt-14 pb-4 text-[#F1F5F9]">
      <div className="w-full flex items-center justify-between mb-2 pr-12 shrink-0">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9]">
          {state.lastAction}
        </div>
      </div>

      {/* 2-Player Scoreboard */}
      <div className="w-full grid grid-cols-2 gap-2.5 mb-2 shrink-0">
        {state.players.map((p, idx) => {
          const isActive = state.currentTurn === idx && state.phase !== 'finished';
          return (
            <div
              key={p.id}
              className={`rounded-2xl p-3 bg-white/[0.07] border flex items-center justify-between transition-transform duration-150 ${
                isActive ? 'border-white/70 ring-2 ring-white/25' : 'border-white/15 opacity-75'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F1F5F9] truncate">{p.name}</p>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span>Streak {state.streaks[p.id] || 0}</span>
                </div>
              </div>
              <span className="text-xl font-black text-[#F1F5F9]">{state.scores[p.id] || 0}</span>
            </div>
          );
        })}
      </div>

      {/* Centered 4x4 Monochrome Animal Grid */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden p-3">
        <div className="w-full max-w-[340px] max-h-full aspect-square grid grid-cols-4 gap-2.5">
          {state.tiles.map((tile) => {
            const isRevealed =
              state.phase === 'reveal' ||
              tile.matched ||
              state.flippedIndices.includes(tile.index);
            const canClick =
              isMyTurn && !tile.matched && !state.flippedIndices.includes(tile.index);

            return (
              <MemoryCard
                key={`${tile.index}_${tile.symbolId}`}
                tile={tile}
                isRevealed={isRevealed}
                isShuffling={state.phase === 'shuffling'}
                canClick={canClick}
                onFlip={handleFlipTile}
              />
            );
          })}
        </div>
      </div>

      {/* Winner Modal + Confetti */}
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
                  onClick={() => handleRestart(state.gridSize)}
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
