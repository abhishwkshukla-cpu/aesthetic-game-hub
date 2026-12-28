import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Eye, RotateCcw, Sparkles, Clock, Volume2 } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import {
  COLOR_STYLES,
  UNO_COLORS,
  applyUnoDraw,
  applyUnoPlay,
  createInitialUnoState,
  formatCardLabel,
  isCardPlayable,
  pickAIMove,
} from './unoEngine';

const TURN_SECONDS = 25;

export default function UnoGame({
  mode, // 'online' | 'offline' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const { isNight } = useTheme();

  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialUnoState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [pendingWildCardId, setPendingWildCardId] = useState(null);
  const [privacyLocked, setPrivacyLocked] = useState(mode === 'offline');
  const [timer, setTimer] = useState(TURN_SECONDS);

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  const currentPlayer = state?.players?.[state.currentTurn];

  // Determine whose hand is visible at the bottom
  const viewerId =
    mode === 'online'
      ? localPlayerId
      : mode === 'ai'
      ? state?.players?.[0]?.id
      : currentPlayer?.id;

  const isMyTurn = currentPlayer?.id === viewerId && !state?.winnerId;
  const myHand = (state?.hands?.[viewerId] || []);
  const topCard = state?.discardPile?.[state.discardPile.length - 1];

  // Lock screen between human turns in Offline Pass & Play
  useEffect(() => {
    if (mode === 'offline' && state && !state.winnerId) {
      setPrivacyLocked(true);
    }
  }, [state?.currentTurn, mode]);

  // Turn timer
  useEffect(() => {
    setTimer(TURN_SECONDS);
  }, [state?.currentTurn, state?.discardPile?.length]);

  useEffect(() => {
    if (!state || state.winnerId || privacyLocked) return;
    if (!isMyTurn) return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          const next = applyUnoDraw(state, viewerId);
          commitState(next);
          return TURN_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state, isMyTurn, privacyLocked, viewerId]);

  // Robot AI turn handler
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winnerId) return;
    if (!currentPlayer?.isAI) return;

    const timeout = setTimeout(() => {
      let workingState = state;
      const move = pickAIMove(workingState, currentPlayer.id);
      if (move.type === 'draw') {
        commitState(applyUnoDraw(workingState, currentPlayer.id));
      } else {
        if (move.shouldCallUno) {
          workingState = {
            ...workingState,
            unoCalled: { ...workingState.unoCalled, [currentPlayer.id]: true },
          };
        }
        commitState(applyUnoPlay(workingState, currentPlayer.id, move.cardId, move.chosenColor));
      }
    }, 950);

    return () => clearTimeout(timeout);
  }, [state, currentPlayer, mode]);

  if (!state) return null;

  const handleCardClick = (card) => {
    if (!isMyTurn || privacyLocked) return;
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
    if (!isMyTurn || privacyLocked) return;
    commitState(applyUnoDraw(state, viewerId));
  };

  const handleCallUno = () => {
    if (!viewerId) return;
    commitState({
      ...state,
      unoCalled: { ...state.unoCalled, [viewerId]: true },
      lastAction: `🔥 ${currentPlayer?.id === viewerId ? currentPlayer.name : 'Player'} shouted UNO!`,
    });
  };

  const handleRestart = () => {
    const fresh = createInitialUnoState(state.players);
    commitState(fresh);
    if (mode === 'offline') setPrivacyLocked(true);
  };

  const otherPlayers = state.players.filter((p) => p.id !== viewerId);
  const activeColorStyle = COLOR_STYLES[state.activeColor] || COLOR_STYLES.red;

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-3 sm:px-6 pt-16 pb-6 max-w-5xl mx-auto relative">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          onClick={onExit}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold glass-panel transition active:scale-95 ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold glass-panel flex items-center gap-2 ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>{timer}s</span>
          <span className="opacity-40">•</span>
          <span>{state.direction === 1 ? '↻ CW' : '↺ CCW'}</span>
        </div>
      </div>

      {/* Opponents Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4">
        {otherPlayers.map((p) => {
          const isTurn = currentPlayer?.id === p.id;
          const count = state.hands[p.id]?.length || 0;
          return (
            <div
              key={p.id}
              className={`px-3.5 py-2 rounded-2xl glass-panel flex items-center gap-2.5 transition ${
                isNight ? 'glass-night' : 'glass-day'
              } ${isTurn ? 'ring-2 ring-indigo-400 scale-105' : 'opacity-80'}`}
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white text-xs font-bold flex items-center justify-center">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">{p.name}</p>
                <p className="text-[10px] opacity-70">{count} cards</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Center Table: Deck + Discard Pile + Active Color */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="flex items-center gap-5 sm:gap-8 mb-3">
          {/* Draw Deck */}
          <motion.button
            whileHover={isMyTurn ? { scale: 1.05 } : {}}
            whileTap={isMyTurn ? { scale: 0.95 } : {}}
            onClick={handleDraw}
            disabled={!isMyTurn}
            className="w-24 h-36 sm:w-28 sm:h-40 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 border-2 border-white/25 shadow-2xl flex flex-col items-center justify-center text-white relative disabled:opacity-60"
          >
            <span className="text-xs font-black tracking-widest text-indigo-300">DRAW</span>
            <span className="text-[10px] opacity-60 mt-1">{state.deck.length} left</span>
          </motion.button>

          {/* Discard Pile */}
          {topCard && (
            <motion.div
              key={topCard.id}
              initial={{ scale: 0.8, rotate: -10, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`w-24 h-36 sm:w-28 sm:h-40 rounded-2xl bg-gradient-to-br ${
                COLOR_STYLES[topCard.color]?.bg || activeColorStyle.bg
              } border-2 border-white/50 shadow-2xl flex flex-col items-center justify-center text-white relative`}
            >
              <span className="absolute top-2 left-2.5 text-xs font-black">
                {formatCardLabel(topCard.value)}
              </span>
              <span className="text-3xl sm:text-4xl font-black drop-shadow">
                {formatCardLabel(topCard.value)}
              </span>
              <span className="absolute bottom-2 right-2.5 text-xs font-black">
                {formatCardLabel(topCard.value)}
              </span>
            </motion.div>
          )}
        </div>

        {/* Active Color & Status */}
        <div
          className={`px-4 py-2 rounded-2xl glass-panel flex items-center gap-2.5 text-xs font-semibold ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <span className={`w-3.5 h-3.5 rounded-full ${activeColorStyle.pill} shadow`} />
          <span>{state.lastAction}</span>
        </div>
      </div>

      {/* Player Hand & UNO! Button */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                isMyTurn
                  ? 'bg-emerald-500 text-white shadow'
                  : isNight
                  ? 'bg-white/10 text-slate-300'
                  : 'bg-slate-900/10 text-slate-700'
              }`}
            >
              {isMyTurn ? 'Your Turn!' : `${currentPlayer?.name}'s Turn`}
            </span>
          </div>

          {myHand.length <= 2 && !state.winnerId && (
            <motion.button
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              onClick={handleCallUno}
              className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider shadow-lg flex items-center gap-1.5 ${
                state.unoCalled?.[viewerId]
                  ? 'bg-emerald-500 text-white'
                  : 'bg-gradient-to-r from-rose-500 to-amber-500 text-white'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {state.unoCalled?.[viewerId] ? 'UNO CALLED ✓' : 'UNO!'}
            </motion.button>
          )}
        </div>

        {/* Scrollable Hand */}
        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar py-3 px-1">
          {myHand.map((card) => {
            const playable = isMyTurn && isCardPlayable(card, topCard, state.activeColor);
            const style = COLOR_STYLES[card.color] || COLOR_STYLES.wild;
            return (
              <motion.button
                key={card.id}
                layout
                whileHover={playable ? { y: -12, scale: 1.05 } : {}}
                whileTap={playable ? { scale: 0.95 } : {}}
                onClick={() => handleCardClick(card)}
                disabled={!playable}
                className={`shrink-0 w-16 h-24 sm:w-20 sm:h-28 rounded-2xl bg-gradient-to-br ${
                  style.bg
                } border-2 flex flex-col items-center justify-center text-white relative shadow-lg transition-opacity ${
                  playable
                    ? 'border-white cursor-pointer opacity-100 ring-2 ring-white/50'
                    : 'border-white/25 opacity-45 cursor-not-allowed'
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
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className={`rounded-3xl p-6 max-w-xs w-full glass-panel text-center ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <h3 className="text-base font-extrabold mb-4">Choose Wild Color</h3>
              <div className="grid grid-cols-2 gap-3">
                {UNO_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleWildColorSelect(c)}
                    className={`py-4 rounded-2xl bg-gradient-to-br ${COLOR_STYLES[c].bg} text-white font-bold text-sm shadow-lg active:scale-95 transition`}
                  >
                    {COLOR_STYLES[c].label}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pass & Play Privacy Screen (Offline Mode) */}
      <AnimatePresence>
        {mode === 'offline' && privacyLocked && !state.winnerId && currentPlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrivacyLocked(false)}
            className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center text-white cursor-pointer"
          >
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center mb-5 shadow-2xl">
              <Eye className="w-8 h-8" />
            </div>
            <p className="text-xs uppercase tracking-widest text-indigo-300 mb-2">
              Pass &amp; Play Privacy Shield
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
              Pass device to {currentPlayer.name}
            </h2>
            <p className="text-sm text-slate-300 max-w-xs mb-8">
              Make sure other players aren&apos;t peeking at the screen.
            </p>
            <span className="px-6 py-3 rounded-2xl bg-white text-slate-900 font-bold text-sm shadow-xl">
              Tap anywhere to view cards
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winner Modal */}
      <AnimatePresence>
        {state.winnerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              className={`rounded-3xl p-7 max-w-sm w-full glass-panel text-center ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h2 className="text-2xl font-extrabold mb-1">
                {state.players.find((p) => p.id === state.winnerId)?.name} Wins!
              </h2>
              <p className="text-xs opacity-75 mb-6">What a match of Neon Uno!</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg"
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
