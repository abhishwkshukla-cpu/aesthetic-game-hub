import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, SkipForward, Volume2 } from 'lucide-react';
import UnoCard, { UnoCardBack } from './UnoCard';
import {
  COLOR_STYLES,
  UNO_COLORS,
  applyUnoDraw,
  applyUnoPass,
  applyUnoPlay,
  createInitialUnoState,
  isCardPlayable,
  pickAIMove,
} from './unoEngine';

function OpponentFan({ player, cardCount, isTurn }) {
  const visibleCount = Math.min(cardCount, 10);
  const mid = (visibleCount - 1) / 2;

  return (
    <div
      className={`flex flex-col items-center px-3 py-2 rounded-2xl border transition ${
        isTurn
          ? 'bg-white/80 border-[#1F242B] ring-2 ring-[#1F242B]/30 shadow-md scale-[1.03]'
          : 'bg-white/45 border-black/10 opacity-85'
      }`}
    >
      {/* Player Name & Card Count Directly Above Fan */}
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-xs font-bold text-[#1F242B]">{player.name}</span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F242B] text-white">
          {cardCount} {cardCount === 1 ? 'card' : 'cards'}
        </span>
      </div>

      {/* Classic Face-Down Fanned Arc */}
      <div className="relative h-16 sm:h-20 w-36 sm:w-44 flex items-center justify-center">
        <AnimatePresence>
          {Array.from({ length: visibleCount }).map((_, idx) => {
            const offset = idx - mid;
            const rotate = offset * 5.5;
            const x = offset * 10;
            const y = Math.abs(offset) * 1.4;
            return (
              <motion.div
                key={`opp_${player.id}_${idx}`}
                initial={{ opacity: 0, y: -16, scale: 0.8 }}
                animate={{ opacity: 1, x, y, rotate, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.8 }}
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
    <div className="min-h-screen w-full flex flex-col justify-between px-3 sm:px-6 pt-14 pb-5 max-w-5xl mx-auto text-[#1F242B]">
      {/* Minimal Top Bar (Exit + CW/CCW only, leave right space for floating Settings) */}
      <div className="flex items-center justify-between gap-2 mb-3 pr-12">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/70 border border-black/15 text-[#1F242B] hover:bg-white transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="px-3.5 py-2 rounded-full text-xs font-bold bg-white/70 border border-black/15 text-[#1F242B] shadow-sm">
          {state.direction === 1 ? '↻ CW' : '↺ CCW'}
        </div>
      </div>

      {/* Opponents Face-Down Card Fans */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
        {otherPlayers.map((p) => (
          <OpponentFan
            key={p.id}
            player={p}
            cardCount={state.hands[p.id]?.length || 0}
            isTurn={currentPlayer?.id === p.id && !state.winnerId}
          />
        ))}
      </div>

      {/* Center Table: Draw Pile + Discard Pile */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="flex items-center gap-5 sm:gap-8 mb-4">
          <motion.button
            whileHover={isMyTurn && !state.hasDrawnThisTurn ? { scale: 1.04 } : {}}
            whileTap={isMyTurn && !state.hasDrawnThisTurn ? { scale: 0.96 } : {}}
            onClick={handleDraw}
            disabled={!isMyTurn || state.hasDrawnThisTurn}
            className="relative disabled:opacity-55 transition"
          >
            <UnoCardBack size="pile" />
            <span className="mt-1.5 block text-[11px] font-bold text-[#1F242B]">
              {state.hasDrawnThisTurn ? 'Drawn' : `Draw (${state.deck.length})`}
            </span>
          </motion.button>

          {topCard && (
            <div className="flex flex-col items-center">
              <motion.div
                key={topCard.id}
                initial={{ scale: 0.85, y: -16, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              >
                <UnoCard card={topCard} size="pile" />
              </motion.div>
              <span className="mt-1.5 text-[11px] font-bold text-[#1F242B]/75">Discard</span>
            </div>
          )}
        </div>

        {/* Status + Pass Turn Button */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-white/75 border border-black/15 flex items-center gap-2.5 text-xs font-bold text-[#1F242B] shadow-sm">
            <span
              className={`w-3.5 h-3.5 rounded-full ${activeColorStyle.pill} ring-1 ring-black/25`}
            />
            <span>{state.lastAction}</span>
          </div>

          {isMyTurn && state.hasDrawnThisTurn && (
            <button
              onClick={handlePass}
              className="px-4 py-2 rounded-2xl bg-[#1F242B] text-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition"
            >
              <SkipForward className="w-3.5 h-3.5" /> Pass Turn
            </button>
          )}
        </div>
      </div>

      {/* Player Hand & UNO! Button */}
      <div className="mt-2">
        <div className="flex items-center justify-between mb-2 px-1">
          <span
            className={`text-xs font-bold px-3.5 py-1 rounded-full border ${
              isMyTurn
                ? 'bg-[#1F242B] text-white border-[#1F242B]'
                : 'bg-white/60 text-[#1F242B] border-black/15'
            }`}
          >
            {isMyTurn ? 'Your Turn' : `${currentPlayer?.name}'s Turn...`}
          </span>

          {myHand.length <= 2 && !state.winnerId && (
            <button
              onClick={handleCallUno}
              className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider shadow-md flex items-center gap-1.5 transition active:scale-95 ${
                state.unoCalled?.[viewerId]
                  ? 'bg-[#00A651] text-white'
                  : 'bg-[#ED1C24] text-white ring-2 ring-white'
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
            return (
              <motion.button
                key={card.id}
                layout
                whileHover={playable ? { y: -10, scale: 1.04 } : {}}
                whileTap={playable ? { scale: 0.96 } : {}}
                onClick={() => handleCardClick(card)}
                disabled={!playable}
                className={`shrink-0 transition-opacity ${
                  playable ? 'cursor-pointer opacity-100' : 'opacity-45 cursor-not-allowed'
                }`}
              >
                <UnoCard card={card} size="hand" />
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
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              className="rounded-3xl p-6 max-w-xs w-full bg-[#EDE8DC] border border-black/15 shadow-2xl text-center text-[#1F242B]"
            >
              <h3 className="text-base font-bold mb-4">Choose Wild Color</h3>
              <div className="grid grid-cols-2 gap-3">
                {UNO_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleWildColorSelect(c)}
                    className={`py-4 rounded-2xl ${COLOR_STYLES[c].bg} ${
                      c === 'yellow' ? 'text-slate-900' : 'text-white'
                    } font-black text-sm shadow-md active:scale-95 transition border-2 border-white ring-1 ring-black/20`}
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
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="rounded-3xl p-7 max-w-sm w-full bg-[#EDE8DC] border border-black/15 shadow-2xl text-center text-[#1F242B]"
            >
              <Sparkles className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h2 className="text-2xl font-bold mb-1">
                {state.players.find((p) => p.id === state.winnerId)?.name} Wins!
              </h2>
              <p className="text-xs text-slate-600 mb-6">Game Over</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-[#1F242B] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
                <button
                  onClick={onExit}
                  className="flex-1 py-3 rounded-2xl bg-black/10 text-[#1F242B] text-xs font-bold"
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
