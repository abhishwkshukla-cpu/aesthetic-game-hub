import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Crown } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const PIECE_SYMBOLS = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚',
};

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

export function createInitialChessState(playersList) {
  const chess = new Chess();
  return {
    fen: chess.fen(),
    players: playersList, // [White, Black]
    lastMove: null,
    winner: null, // 'w' | 'b' | 'draw' | null
    statusText: `${playersList[0].name} (White) to move`,
  };
}

function getCapturedPieces(chess) {
  const start = {
    w: { p: 8, n: 2, b: 2, r: 2, q: 1 },
    b: { p: 8, n: 2, b: 2, r: 2, q: 1 },
  };
  const current = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
  };

  for (const row of chess.board()) {
    for (const sq of row) {
      if (sq && sq.type !== 'k') {
        current[sq.color][sq.type]++;
      }
    }
  }

  const capturedByWhite = []; // black pieces missing
  const capturedByBlack = []; // white pieces missing

  for (const type of ['q', 'r', 'b', 'n', 'p']) {
    for (let i = 0; i < start.b[type] - current.b[type]; i++) {
      capturedByWhite.push(`b${type}`);
    }
    for (let i = 0; i < start.w[type] - current.w[type]; i++) {
      capturedByBlack.push(`w${type}`);
    }
  }

  return { capturedByWhite, capturedByBlack };
}

function pickBestChessAIMove(fen) {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    let score = Math.random() * 15; // slight variety
    if (move.captured) {
      score += PIECE_VALUES[move.captured] || 100;
    }
    if (move.promotion) {
      score += PIECE_VALUES[move.promotion] || 800;
    }
    // Center control bonus
    if (['d4', 'd5', 'e4', 'e5'].includes(move.to)) score += 35;

    chess.move(move);
    if (chess.isCheckmate()) score += 100000;
    else if (chess.inCheck()) score += 60;
    chess.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export default function ChessGame({
  mode, // 'online' | 'offline' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const { isNight } = useTheme();
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialChessState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [selectedSquare, setSelectedSquare] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to }

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  const chess = useMemo(() => new Chess(state?.fen || undefined), [state?.fen]);
  const turn = chess.turn(); // 'w' | 'b'
  const whitePlayer = state?.players?.[0];
  const blackPlayer = state?.players?.[1];
  const currentPlayer = turn === 'w' ? whitePlayer : blackPlayer;

  const myColor =
    mode === 'online'
      ? whitePlayer?.id === localPlayerId
        ? 'w'
        : 'b'
      : mode === 'ai'
      ? 'w'
      : turn;

  const isMyTurn = !state?.winner && turn === myColor && !currentPlayer?.isAI;

  // Legal target squares for selected square
  const legalTargets = useMemo(() => {
    if (!selectedSquare) return [];
    return chess.moves({ square: selectedSquare, verbose: true });
  }, [chess, selectedSquare]);

  // AI turn
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winner) return;
    if (!currentPlayer?.isAI) return;

    const timer = setTimeout(() => {
      const move = pickBestChessAIMove(state.fen);
      if (move) {
        executeMove(move.from, move.to, move.promotion || 'q');
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [state, currentPlayer, mode]);

  if (!state) return null;

  const executeMove = (from, to, promotion = 'q') => {
    const nextChess = new Chess(state.fen);
    const result = nextChess.move({ from, to, promotion });
    if (!result) return;

    let winner = null;
    let statusText = '';

    if (nextChess.isCheckmate()) {
      winner = turn;
      statusText = `Checkmate! ${currentPlayer?.name} wins!`;
    } else if (nextChess.isDraw() || nextChess.isStalemate()) {
      winner = 'draw';
      statusText = 'Draw / Stalemate!';
    } else {
      const nextP = nextChess.turn() === 'w' ? whitePlayer : blackPlayer;
      statusText = nextChess.inCheck()
        ? `Check! ${nextP?.name}'s turn`
        : `${nextP?.name}'s turn`;
    }

    setSelectedSquare(null);
    setPendingPromotion(null);
    commitState({
      ...state,
      fen: nextChess.fen(),
      lastMove: { from, to },
      winner,
      statusText,
    });
  };

  const handleSquareClick = (squareName) => {
    if (!isMyTurn) return;

    // If clicking a legal target from selectedSquare
    const targetMove = legalTargets.find((m) => m.to === squareName);
    if (selectedSquare && targetMove) {
      if (targetMove.promotion) {
        setPendingPromotion({ from: selectedSquare, to: squareName });
      } else {
        executeMove(selectedSquare, squareName);
      }
      return;
    }

    const piece = chess.get(squareName);
    if (piece && piece.color === turn) {
      setSelectedSquare(squareName === selectedSquare ? null : squareName);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleRestart = () => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    commitState(createInitialChessState(state.players));
  };

  const { capturedByWhite, capturedByBlack } = getCapturedPieces(chess);
  const board = chess.board();
  const flipBoard = mode === 'online' && myColor === 'b';
  const rows = flipBoard ? [...board].reverse() : board;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const displayFiles = flipBoard ? [...files].reverse() : files;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 pt-16 pb-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-3">
        <button
          onClick={onExit}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold glass-panel transition active:scale-95 ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div
          className={`px-4 py-1.5 rounded-full text-xs font-bold glass-panel ${
            isNight ? 'glass-night' : 'glass-day'
          }`}
        >
          {state.statusText}
        </div>
      </div>

      {/* Top Player + Captured */}
      <div
        className={`w-full rounded-2xl px-4 py-2.5 mb-2.5 glass-panel flex items-center justify-between ${
          isNight ? 'glass-night' : 'glass-day'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-slate-900 border border-white/40" />
          <span className="text-xs font-bold">
            {flipBoard ? whitePlayer?.name : blackPlayer?.name}
          </span>
        </div>
        <div className="flex items-center gap-0.5 text-base leading-none">
          {(flipBoard ? capturedByWhite : capturedByBlack).map((p, i) => (
            <span key={i}>{PIECE_SYMBOLS[p]}</span>
          ))}
        </div>
      </div>

      {/* Chess Board */}
      <div
        className={`w-full max-w-[440px] aspect-square rounded-2xl p-2 glass-panel shadow-2xl ${
          isNight ? 'glass-night' : 'glass-day'
        }`}
      >
        <div className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden border border-black/20">
          {rows.map((row, rIdx) => {
            const actualRow = flipBoard ? rIdx + 1 : 8 - rIdx;
            const cols = flipBoard ? [...row].reverse() : row;

            return cols.map((cell, cIdx) => {
              const fileChar = displayFiles[cIdx];
              const squareName = `${fileChar}${actualRow}`;
              const isLight = (actualRow + files.indexOf(fileChar)) % 2 === 1;

              const isSelected = selectedSquare === squareName;
              const isLegalTarget = legalTargets.some((m) => m.to === squareName);
              const isLastMove =
                state.lastMove?.from === squareName || state.lastMove?.to === squareName;
              const isKingInCheck =
                chess.inCheck() && cell?.type === 'k' && cell?.color === turn;

              return (
                <button
                  key={squareName}
                  onClick={() => handleSquareClick(squareName)}
                  className={`relative flex items-center justify-center select-none transition-colors ${
                    isLight ? 'bg-[#f4ead5]' : 'bg-[#b78963]'
                  } ${isSelected ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-300/60' : ''} ${
                    isLastMove && !isSelected ? 'bg-amber-300/45' : ''
                  } ${isKingInCheck ? 'bg-rose-500/75' : ''}`}
                >
                  {/* Legal Move Indicator */}
                  {isLegalTarget && !cell && (
                    <span className="w-3 h-3 rounded-full bg-indigo-600/45" />
                  )}
                  {isLegalTarget && cell && (
                    <span className="absolute inset-1 rounded-full border-2 border-indigo-600/60" />
                  )}

                  {/* Piece */}
                  {cell && (
                    <span
                      className={`text-2xl sm:text-4xl leading-none drop-shadow-sm ${
                        cell.color === 'w'
                          ? 'text-white [text-shadow:0_1px_3px_rgba(15,23,42,0.85)]'
                          : 'text-slate-900 [text-shadow:0_1px_1px_rgba(255,255,255,0.35)]'
                      }`}
                    >
                      {PIECE_SYMBOLS[`${cell.color}${cell.type}`]}
                    </span>
                  )}
                </button>
              );
            });
          })}
        </div>
      </div>

      {/* Bottom Player + Captured */}
      <div
        className={`w-full rounded-2xl px-4 py-2.5 mt-2.5 glass-panel flex items-center justify-between ${
          isNight ? 'glass-night' : 'glass-day'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-white border border-slate-400" />
          <span className="text-xs font-bold">
            {flipBoard ? blackPlayer?.name : whitePlayer?.name}
          </span>
        </div>
        <div className="flex items-center gap-0.5 text-base leading-none">
          {(flipBoard ? capturedByBlack : capturedByWhite).map((p, i) => (
            <span key={i}>{PIECE_SYMBOLS[p]}</span>
          ))}
        </div>
      </div>

      {/* Promotion Modal */}
      <AnimatePresence>
        {pendingPromotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              className={`rounded-3xl p-5 glass-panel text-center ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <h3 className="text-sm font-extrabold mb-3">Promote Pawn</h3>
              <div className="flex gap-3">
                {['q', 'r', 'b', 'n'].map((p) => (
                  <button
                    key={p}
                    onClick={() => executeMove(pendingPromotion.from, pendingPromotion.to, p)}
                    className="w-14 h-14 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/40 text-3xl flex items-center justify-center transition"
                  >
                    {PIECE_SYMBOLS[`${turn}${p}`]}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winner Modal */}
      <AnimatePresence>
        {state.winner && (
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
              {state.winner === 'draw' ? (
                <Sparkles className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
              ) : (
                <Crown className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              )}
              <h2 className="text-xl font-extrabold mb-1">{state.statusText}</h2>
              <p className="text-xs opacity-75 mb-6">Game Over</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" /> Rematch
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
