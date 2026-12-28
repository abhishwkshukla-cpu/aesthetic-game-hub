import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, SkipForward, Volume2, AlertTriangle } from 'lucide-react';
import UnoCard, { UnoCardBack } from './UnoCard';
import {
  COLOR_STYLES,
  UNO_COLORS,
  applyUnoDraw,
  applyUnoPass,
  applyUnoPenaltyCatch,
  applyUnoPlay,
  createInitialUnoState,
  isCardPlayable,
  pickAIMove,
} from './unoEngine';

function OpponentSeat({ player, cardCount, isTurn, compact = false }) {
  const visibleCount = Math.min(cardCount, compact ? 6 : 9);
  const mid = (visibleCount - 1) / 2;

  return (
    <div
      className={`flex flex-col items-center px-2.5 py-1.5 rounded-2xl border transition ${
        isTurn
          ? 'bg-white/15 border-white/60 ring-2 ring-white/25 shadow-lg'
          : 'bg-white/[0.05] border-white/10 opacity-85'
      }`}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[11px] sm:text-xs font-bold text-[#F1F5F9] truncate max-w-[70px] sm:max-w-[110px]">
          {player.name}
        </span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white text-[#1C1F24]">
          {cardCount}
        </span>
      </div>

      <div
        className={`relative flex items-center justify-center ${
          compact ? 'h-12 w-20 sm:h-16 sm:w-28' : 'h-14 w-32 sm:h-16 sm:w-40'
        }`}
      >
        <AnimatePresence>
          {Array.from({ length: visibleCount }).map((_, idx) => {
            const offset = idx - mid;
            const rotate = offset * (compact ? 7 : 5.5);
            const x = offset * (compact ? 7 : 10);
            const y = Math.abs(offset) * 1.2;
            return (
              <motion.div
                key={`opp_${player.id}_${idx}`}
                initial={{ opacity: 0, y: -12, scale: 0.8 }}
                animate={{ opacity: 1, x, y, rotate, scale: compact ? 0.82 : 0.92 }}
                exit={{ opacity: 0, y: 14, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                style={{ zIndex: idx + 1 }}
                className="absolute"
              >
                <UnoCardBack size="mini" />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function UnoGame({
  mode, // 'online' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialUnoState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [pendingWildCardId, setPendingWildCardId] = useState(null);

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  const currentPlayer = state?.players?.[state.currentTurn];
  const viewerId = mode === 'online' ? localPlayerId : state?.players?.[0]?.id;
  const isMyTurn = currentPlayer?.id === viewerId && !state?.winnerId;
  const myHand = state?.hands?.[viewerId] || [];
  const topCard = state?.discardPile?.[state.discardPile.length - 1];

  // Bot Turn Execution
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winnerId) return;
    if (!currentPlayer?.isAI) return;

    const timeout = setTimeout(() => {
      const move = pickAIMove(state, currentPlayer.id);
      if (move.type === 'draw') {
        commitState(applyUnoDraw(state, currentPlayer.id));
      } else if (move.type === 'pass') {
        commitState(applyUnoPass(state, currentPlayer.id));
      } else {
        commitState(applyUnoPlay(state, currentPlayer.id, move.cardId, move.chosenColor));
      }
    }, 800);

    return () => clearTimeout(timeout);
  }, [state, currentPlayer, mode]);

  // Bot automatically calls UNO! 450ms after dropping to 1 card (85% chance)
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winnerId) return;
    const pendingId = state.unoPendingPlayerId;
    if (!pendingId) return;
    const pendingPlayer = state.players.find((p) => p.id === pendingId);
    if (!pendingPlayer?.isAI || state.unoCalled?.[pendingId]) return;

    if (Math.random() < 0.85) {
      const t = setTimeout(() => {
        commitState({
          ...state,
          unoCalled: { ...state.unoCalled, [pendingId]: true },
          unoPendingPlayerId: null,
          lastAction: `${pendingPlayer.name} called UNO!`,
        });
      }, 450);
      return () => clearTimeout(t);
    }
  }, [state?.unoPendingPlayerId, mode]);

  if (!state) return null;

  const handleCardClick = (card) => {
    if (!isMyTurn) return;
    if (!isCardPlayable(card, topCard, state.activeColor)) return;

    if (card.color === 'wild') {
      setPendingWildCardId(card.id);
    } else {
      commitState(applyUnoPlay(state, viewerId, card.id));
    }
  };

  const handleWildColorSelect = (color) => {
    if (!pendingWildCardId) return;
    const cardId = pendingWildCardId;
    setPendingWildCardId(null);
    commitState(applyUnoPlay(state, viewerId, cardId, color));
  };

  const handleDraw = () => {
    if (!isMyTurn || state.hasDrawnThisTurn) return;
    commitState(applyUnoDraw(state, viewerId));
  };

  const handlePass = () => {
    if (!isMyTurn || !state.hasDrawnThisTurn) return;
    commitState(applyUnoPass(state, viewerId));
  };

  const handleCallUno = () => {
    if (!viewerId || myHand.length !== 1) return;
    commitState({
      ...state,
      unoCalled: { ...state.unoCalled, [viewerId]: true },
      unoPendingPlayerId:
        state.unoPendingPlayerId === viewerId ? null : state.unoPendingPlayerId,
      lastAction: `${state.players.find((p) => p.id === viewerId)?.name || 'Player'} called UNO!`,
    });
  };

  const handleCatchUno = () => {
    if (!state.unoPendingPlayerId || state.unoPendingPlayerId === viewerId) return;
    commitState(applyUnoPenaltyCatch(state, state.unoPendingPlayerId));
  };

  const handleRestart = () => {
    setPendingWildCardId(null);
    commitState(createInitialUnoState(state.players));
  };

  // Arrange opponents clockwise around table: Top, Left, Right
  const viewerIdx = Math.max(0, state.players.findIndex((p) => p.id === viewerId));
  const orderedOpponents = [];
  for (let i = 1; i < state.players.length; i++) {
    orderedOpponents.push(state.players[(viewerIdx + i) % state.players.length]);
  }

  let leftSeat = null;
  let topSeat = null;
  let rightSeat = null;

  if (orderedOpponents.length === 1) {
    topSeat = orderedOpponents[0];
  } else if (orderedOpponents.length === 2) {
    leftSeat = orderedOpponents[0];
    rightSeat = orderedOpponents[1];
  } else if (orderedOpponents.length >= 3) {
    leftSeat = orderedOpponents[0];
    topSeat = orderedOpponents[1];
    rightSeat = orderedOpponents[2];
  }

  const activeColorStyle = COLOR_STYLES[state.activeColor] || COLOR_STYLES.red;
  const canCatchOpponent =
    state.unoPendingPlayerId &&
    state.unoPendingPlayerId !== viewerId &&
    !state.unoCalled?.[state.unoPendingPlayerId] &&
    (state.hands[state.unoPendingPlayerId]?.length || 0) === 1;

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col justify-between px-2 sm:px-6 pt-14 pb-3 max-w-5xl mx-auto text-[#F1F5F9]">
      {/* Minimal Top Bar */}
      <div className="flex items-center justify-between gap-2 pr-12 shrink-0">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9]">
          {state.direction === 1 ? '↻ CW' : '↺ CCW'}
        </div>
      </div>

      {/* Top Opponent Seat (2P or 4P) */}
      <div className="flex justify-center shrink-0 min-h-[10px]">
        {topSeat && (
          <OpponentSeat
            player={topSeat}
            cardCount={state.hands[topSeat.id]?.length || 0}
            isTurn={currentPlayer?.id === topSeat.id && !state.winnerId}
          />
        )}
      </div>

      {/* Middle Table Row: Left Seat | Center Draw & Discard | Right Seat */}
      <div className="flex items-center justify-between gap-1 sm:gap-4 my-auto">
        <div className="shrink-0 flex justify-start">
          {leftSeat && (
            <OpponentSeat
              player={leftSeat}
              cardCount={state.hands[leftSeat.id]?.length || 0}
              isTurn={currentPlayer?.id === leftSeat.id && !state.winnerId}
              compact
            />
          )}
        </div>

        {/* Center Draw & Discard Piles */}
        <div className="flex flex-col items-center justify-center mx-auto">
          <div className="flex items-center gap-3 sm:gap-6 mb-2.5">
            <motion.button
              whileHover={isMyTurn && !state.hasDrawnThisTurn ? { scale: 1.04 } : {}}
              whileTap={isMyTurn && !state.hasDrawnThisTurn ? { scale: 0.96 } : {}}
              onClick={handleDraw}
              disabled={!isMyTurn || state.hasDrawnThisTurn}
              className="flex flex-col items-center disabled:opacity-55 transition scale-90 sm:scale-100"
            >
              <UnoCardBack size="pile" />
              <span className="mt-1 text-[10px] font-bold text-slate-300">
                {state.hasDrawnThisTurn ? 'Drawn' : `Draw (${state.deck.length})`}
              </span>
            </motion.button>

            {topCard && (
              <div className="flex flex-col items-center scale-90 sm:scale-100">
                <motion.div
                  key={topCard.id}
                  initial={{ scale: 0.85, y: -14, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                >
                  <UnoCard card={topCard} size="pile" />
                </motion.div>
                <span className="mt-1 text-[10px] font-bold text-slate-400">Discard</span>
              </div>
            )}
          </div>

          {/* Status Pill + Pass / Catch UNO */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2 text-[11px] font-semibold text-[#F1F5F9]">
              <span className={`w-3 h-3 rounded-full ${activeColorStyle.pill} ring-1 ring-white/50`} />
              <span className="max-w-[180px] sm:max-w-xs truncate">{state.lastAction}</span>
            </div>

            {isMyTurn && state.hasDrawnThisTurn && (
              <button
                onClick={handlePass}
                className="px-3 py-1.5 rounded-xl bg-white text-[#1C1F24] text-[11px] font-bold flex items-center gap-1 shadow active:scale-95 transition"
              >
                <SkipForward className="w-3.5 h-3.5" /> Pass
              </button>
            )}

            {canCatchOpponent && (
              <button
                onClick={handleCatchUno}
                className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#1C1F24] text-[11px] font-black flex items-center gap-1 shadow active:scale-95 transition"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Catch UNO!
              </button>
            )}
          </div>
        </div>

        <div className="shrink-0 flex justify-end">
          {rightSeat && (
            <OpponentSeat
              player={rightSeat}
              cardCount={state.hands[rightSeat.id]?.length || 0}
              isTurn={currentPlayer?.id === rightSeat.id && !state.winnerId}
              compact
            />
          )}
        </div>
      </div>

      {/* Bottom Human Player Hand & Strict 1-Card UNO! Button */}
      <div className="shrink-0">
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${
              isMyTurn
                ? 'bg-white text-[#1C1F24] border-white'
                : 'bg-white/10 text-slate-300 border-white/15'
            }`}
          >
            {isMyTurn ? 'Your Turn' : `${currentPlayer?.name}'s Turn...`}
          </span>

          {/* Strict 1-Card Rule: Only shown when hand.length === 1 */}
          {myHand.length === 1 && !state.winnerId && (
            <button
              onClick={handleCallUno}
              disabled={Boolean(state.unoCalled?.[viewerId])}
              className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider shadow-lg flex items-center gap-1.5 transition active:scale-95 ${
                state.unoCalled?.[viewerId]
                  ? 'bg-[#00A651] text-white'
                  : 'bg-[#ED1C24] text-white ring-2 ring-white animate-pulse'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {state.unoCalled?.[viewerId] ? 'UNO CALLED ✓' : 'UNO!'}
            </button>
          )}
        </div>

        <div className="w-full overflow-x-auto overflow-y-visible flex flex-nowrap items-end gap-0 px-4 py-5 touch-pan-x scroll-smooth no-scrollbar">
          {myHand.map((card, idx) => {
            const playable = isMyTurn && isCardPlayable(card, topCard, state.activeColor);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={!playable}
                style={{ zIndex: idx + 1 }}
                className={`relative shrink-0 opacity-100 ${
                  idx > 0 ? '-ml-5 sm:-ml-4' : ''
                } transition-transform duration-150 hover:z-50 focus:z-50 ${
                  playable
                    ? 'cursor-pointer -translate-y-1 hover:-translate-y-4 active:-translate-y-4 rounded-2xl ring-2 ring-white/85 shadow-[0_0_16px_rgba(255,255,255,0.28)]'
                    : 'brightness-[0.82] cursor-not-allowed'
                }`}
              >
                <UnoCard card={card} size="hand" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Wild Color Picker Modal */}
      <AnimatePresence>
        {pendingWildCardId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              className="rounded-3xl p-6 max-w-xs w-full bg-[#1C1F24] border border-white/15 shadow-2xl text-center text-[#F1F5F9]"
            >
              <h3 className="text-base font-bold mb-4">Choose Wild Color</h3>
              <div className="grid grid-cols-2 gap-3">
                {UNO_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleWildColorSelect(c)}
                    className={`py-4 rounded-2xl ${COLOR_STYLES[c].bg} ${
                      c === 'yellow' ? 'text-slate-900' : 'text-white'
                    } font-black text-sm shadow-md active:scale-95 transition border-2 border-white`}
                  >
                    {COLOR_STYLES[c].label}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winner Modal */}
      <AnimatePresence>
        {state.winnerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="rounded-3xl p-7 max-w-sm w-full bg-[#1C1F24] border border-white/15 shadow-2xl text-center text-[#F1F5F9]"
            >
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h2 className="text-2xl font-bold mb-1">
                {state.players.find((p) => p.id === state.winnerId)?.name} Wins!
              </h2>
              <p className="text-xs text-slate-400 mb-6">Game Over</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-white text-[#1C1F24] text-xs font-bold flex items-center justify-center gap-1.5"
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
