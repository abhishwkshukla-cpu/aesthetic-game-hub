import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, SkipForward, Volume2 } from 'lucide-react';
import {
  COLOR_STYLES,
  UNO_COLORS,
  applyUnoDraw,
  applyUnoPass,
  applyUnoPlay,
  createInitialUnoState,
  formatCardLabel,
  isCardPlayable,
  pickAIMove,
} from './unoEngine';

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

  // Bot Turn Reliability: plays cleanly after 800ms and always returns turn
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winnerId) return;
    if (!currentPlayer?.isAI) return;

    const timeout = setTimeout(() => {
      let workingState = state;
      const move = pickAIMove(workingState, currentPlayer.id);

      if (move.type === 'draw') {
        commitState(applyUnoDraw(workingState, currentPlayer.id));
      } else if (move.type === 'pass') {
        commitState(applyUnoPass(workingState, currentPlayer.id));
      } else {
        if (move.shouldCallUno) {
          workingState = {
            ...workingState,
            unoCalled: { ...workingState.unoCalled, [currentPlayer.id]: true },
          };
        }
        commitState(applyUnoPlay(workingState, currentPlayer.id, move.cardId, move.chosenColor));
      }
    }, 800);

    return () => clearTimeout(timeout);
  }, [state, currentPlayer, mode]);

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
    if (!viewerId) return;
    commitState({
      ...state,
      unoCalled: { ...state.unoCalled, [viewerId]: true },
      lastAction: `${state.players.find((p) => p.id === viewerId)?.name || 'Player'} called UNO!`,
    });
  };

  const handleRestart = () => {
    setPendingWildCardId(null);
    commitState(createInitialUnoState(state.players));
  };

  const otherPlayers = state.players.filter((p) => p.id !== viewerId);
  const activeColorStyle = COLOR_STYLES[state.activeColor] || COLOR_STYLES.red;

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-3 sm:px-6 pt-16 pb-6 max-w-5xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold glass-panel hover:bg-white/10 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold glass-panel hover:bg-white/10 transition active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" /> New Game
          </button>
          <div className="px-3.5 py-2 rounded-full text-xs font-bold glass-panel">
            {state.direction === 1 ? '↻ CW' : '↺ CCW'}
          </div>
        </div>
      </div>

      {/* Opponents Row */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4">
        {otherPlayers.map((p) => {
          const isTurn = currentPlayer?.id === p.id;
          const count = state.hands[p.id]?.length || 0;
          return (
            <div
              key={p.id}
              className={`px-3.5 py-2 rounded-2xl glass-panel flex items-center gap-2.5 transition ${
                isTurn ? 'ring-2 ring-white scale-105' : 'opacity-75'
              }`}
            >
              <div className="w-7 h-7 rounded-full bg-white/15 text-white text-xs font-bold flex items-center justify-center">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-tight">{p.name}</p>
                <p className="text-[10px] text-slate-400">{count} cards</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Center Table: Draw Deck + Discard Pile + Pass Button */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="flex items-center gap-5 sm:gap-8 mb-4">
          {/* Draw Deck */}
          <motion.button
            whileHover={isMyTurn && !state.hasDrawnThisTurn ? { scale: 1.04 } : {}}
            whileTap={isMyTurn && !state.hasDrawnThisTurn ? { scale: 0.96 } : {}}
            onClick={handleDraw}
            disabled={!isMyTurn || state.hasDrawnThisTurn}
            className="w-24 h-36 sm:w-28 sm:h-40 rounded-2xl bg-[#161A25] border-2 border-white/20 shadow-2xl flex flex-col items-center justify-center text-white disabled:opacity-50 transition"
          >
            <span className="text-xs font-bold tracking-widest text-slate-200">
              {state.hasDrawnThisTurn ? 'DRAWN' : 'DRAW'}
            </span>
            <span className="text-[10px] text-slate-400 mt-1">{state.deck.length} left</span>
          </motion.button>

          {/* Discard Pile */}
          {topCard && (
            <motion.div
              key={topCard.id}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={`w-24 h-36 sm:w-28 sm:h-40 rounded-2xl ${
                COLOR_STYLES[topCard.color]?.bg || activeColorStyle.bg
              } border-2 border-white/40 shadow-2xl flex flex-col items-center justify-center text-white relative`}
            >
              <span className="absolute top-2 left-2.5 text-xs font-black">
                {formatCardLabel(topCard.value)}
              </span>
              <span className="text-3xl sm:text-4xl font-black">
                {formatCardLabel(topCard.value)}
              </span>
              <span className="absolute bottom-2 right-2.5 text-xs font-black">
                {formatCardLabel(topCard.value)}
              </span>
            </motion.div>
          )}
        </div>

        {/* Status + Pass Turn Button when drawn */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl glass-panel flex items-center gap-2.5 text-xs font-semibold">
            <span className={`w-3.5 h-3.5 rounded-full ${activeColorStyle.pill} border border-white/40`} />
            <span>{state.lastAction}</span>
          </div>

          {isMyTurn && state.hasDrawnThisTurn && (
            <button
              onClick={handlePass}
              className="px-4 py-2 rounded-2xl bg-white text-[#0B0D12] text-xs font-bold flex items-center gap-1.5 shadow-lg active:scale-95 transition"
            >
              <SkipForward className="w-3.5 h-3.5" /> Pass Turn
            </button>
          )}
        </div>
      </div>

      {/* Player Hand & UNO! Button */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              isMyTurn ? 'bg-white text-[#0B0D12]' : 'bg-white/10 text-slate-300'
            }`}
          >
            {isMyTurn ? 'Your Turn' : `${currentPlayer?.name}'s Turn...`}
          </span>

          {myHand.length <= 2 && !state.winnerId && (
            <button
              onClick={handleCallUno}
              className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider shadow-lg flex items-center gap-1.5 transition active:scale-95 ${
                state.unoCalled?.[viewerId]
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#B91C1C] text-white ring-2 ring-white/50'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {state.unoCalled?.[viewerId] ? 'UNO CALLED ✓' : 'UNO!'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar py-3 px-1">
          {myHand.map((card) => {
            const playable = isMyTurn && isCardPlayable(card, topCard, state.activeColor);
            const style = COLOR_STYLES[card.color] || COLOR_STYLES.wild;
            return (
              <motion.button
                key={card.id}
                layout
                whileHover={playable ? { y: -10, scale: 1.04 } : {}}
                whileTap={playable ? { scale: 0.96 } : {}}
                onClick={() => handleCardClick(card)}
                disabled={!playable}
                className={`shrink-0 w-16 h-24 sm:w-20 sm:h-28 rounded-2xl ${
                  style.bg
                } border-2 flex flex-col items-center justify-center text-white relative shadow-lg transition-opacity ${
                  playable
                    ? 'border-white cursor-pointer opacity-100'
                    : 'border-white/20 opacity-40 cursor-not-allowed'
                }`}
              >
                <span className="absolute top-1.5 left-2 text-[10px] font-black">
                  {formatCardLabel(card.value)}
                </span>
                <span className="text-xl sm:text-2xl font-black">
                  {formatCardLabel(card.value)}
                </span>
                <span className="absolute bottom-1.5 right-2 text-[10px] font-black">
                  {formatCardLabel(card.value)}
                </span>
              </motion.button>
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
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              className="rounded-3xl p-6 max-w-xs w-full glass-panel text-center"
            >
              <h3 className="text-base font-bold text-white mb-4">Choose Wild Color</h3>
              <div className="grid grid-cols-2 gap-3">
                {UNO_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleWildColorSelect(c)}
                    className={`py-4 rounded-2xl ${COLOR_STYLES[c].bg} text-white font-bold text-sm shadow-lg active:scale-95 transition border border-white/20`}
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
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="rounded-3xl p-7 max-w-sm w-full glass-panel text-center"
            >
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h2 className="text-2xl font-bold text-white mb-1">
                {state.players.find((p) => p.id === state.winnerId)?.name} Wins!
              </h2>
              <p className="text-xs text-slate-400 mb-6">Game Over</p>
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
