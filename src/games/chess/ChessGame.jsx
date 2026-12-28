import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Crown, Undo2, Flag, ArrowUpDown } from 'lucide-react';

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
    fenHistory: [chess.fen()],
    moveHistory: [],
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

  const capturedByWhite = [];
  const capturedByBlack = [];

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
    let score = Math.random() * 12;
    if (move.captured) score += PIECE_VALUES[move.captured] || 100;
    if (move.promotion) score += PIECE_VALUES[move.promotion] || 800;
    if (['d4', 'd5', 'e4', 'e5'].includes(move.to)) score += 30;

    chess.move(move);
    if (chess.isCheckmate()) score += 100000;
    else if (chess.inCheck()) score += 55;
    chess.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export default function ChessGame({
  mode, // 'online' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialChessState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [selectedSquare, setSelectedSquare] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null);
  const [manualFlip, setManualFlip] = useState(false);

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  const chess = useMemo(() => new Chess(state?.fen || undefined), [state?.fen]);
  const turn = chess.turn();
  const whitePlayer = state?.players?.[0];
  const blackPlayer = state?.players?.[1];
  const currentPlayer = turn === 'w' ? whitePlayer : blackPlayer;

  const myColor =
    mode === 'online'
      ? whitePlayer?.id === localPlayerId
        ? 'w'
        : 'b'
      : 'w';

  const isMyTurn = !state?.winner && turn === myColor && !currentPlayer?.isAI;

  const legalTargets = useMemo(() => {
    if (!selectedSquare) return [];
    return chess.moves({ square: selectedSquare, verbose: true });
  }, [chess, selectedSquare]);

  // Bot move execution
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
    } else if (nextChess.isStalemate()) {
      winner = 'draw';
      statusText = 'Draw by Stalemate!';
    } else if (nextChess.isThreefoldRepetition()) {
      winner = 'draw';
      statusText = 'Draw by Threefold Repetition!';
    } else if (nextChess.isInsufficientMaterial()) {
      winner = 'draw';
      statusText = 'Draw by Insufficient Material!';
    } else if (nextChess.isDraw()) {
      winner = 'draw';
      statusText = 'Draw (50-move rule)!';
    } else {
      const nextP = nextChess.turn() === 'w' ? whitePlayer : blackPlayer;
      statusText = nextChess.inCheck()
        ? `Check! ${nextP?.name}'s turn`
        : `${nextP?.name}'s turn`;
    }

    const nextHistory = [...(state.fenHistory || [state.fen]), nextChess.fen()];
    const nextMoves = [...(state.moveHistory || []), result.san];

    setSelectedSquare(null);
    setPendingPromotion(null);
    commitState({
      ...state,
      fen: nextChess.fen(),
      fenHistory: nextHistory,
      moveHistory: nextMoves,
      lastMove: { from, to },
      winner,
      statusText,
    });
  };

  const handleSquareClick = (squareName) => {
    if (!isMyTurn) return;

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

  const handleUndo = () => {
    if (mode !== 'ai' || state.winner) return;
    const hist = state.fenHistory || [];
    // Undo both Bot's move and Player's move (or 1 move if Bot hasn't moved yet)
    if (hist.length < 2) return;
    const stepsBack = turn === 'w' && hist.length >= 3 ? 2 : 1;
    const nextHistory = hist.slice(0, hist.length - stepsBack);
    const nextMoves = (state.moveHistory || []).slice(0, Math.max(0, (state.moveHistory?.length || 0) - stepsBack));
    const prevFen = nextHistory[nextHistory.length - 1];

    setSelectedSquare(null);
    setPendingPromotion(null);
    commitState({
      ...state,
      fen: prevFen,
      fenHistory: nextHistory,
      moveHistory: nextMoves,
      lastMove: null,
      winner: null,
      statusText: `${whitePlayer.name} (White) to move`,
    });
  };

  const handleResign = () => {
    if (state.winner) return;
    const resigningPlayer = myColor === 'w' ? whitePlayer : blackPlayer;
    const winningColor = myColor === 'w' ? 'b' : 'w';
    const winnerPlayer = winningColor === 'w' ? whitePlayer : blackPlayer;

    commitState({
      ...state,
      winner: winningColor,
      statusText: `${resigningPlayer.name} resigned — ${winnerPlayer.name} wins!`,
    });
  };

  const handleRestart = () => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    commitState(createInitialChessState(state.players));
  };

  const { capturedByWhite, capturedByBlack } = getCapturedPieces(chess);
  const board = chess.board();
  const baseFlip = mode === 'online' && myColor === 'b';
  const flipBoard = manualFlip ? !baseFlip : baseFlip;
  const rows = flipBoard ? [...board].reverse() : board;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const displayFiles = flipBoard ? [...files].reverse() : files;

  const canUndo = mode === 'ai' && !state.winner && (state.fenHistory?.length || 0) >= 3 && isMyTurn;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 pt-14 pb-6 max-w-3xl mx-auto text-[#1F242B]">
      {/* Top Action Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3 pr-12">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/70 border border-black/15 text-[#1F242B] hover:bg-white transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/70 border border-black/15 text-[#1F242B] shadow-sm">
          {state.statusText}
        </div>
      </div>

      {/* Control Buttons Row */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2 mb-3">
        {mode === 'ai' && (
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/70 border border-black/15 text-[#1F242B] hover:bg-white disabled:opacity-40 transition active:scale-95 shadow-sm"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
        )}

        <button
          onClick={() => setManualFlip((f) => !f)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/70 border border-black/15 text-[#1F242B] hover:bg-white transition active:scale-95 shadow-sm"
        >
          <ArrowUpDown className="w-3.5 h-3.5" /> Flip Board
        </button>

        {!state.winner && (
          <button
            onClick={handleResign}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/70 border border-black/15 text-rose-700 hover:bg-rose-50 transition active:scale-95 shadow-sm"
          >
            <Flag className="w-3.5 h-3.5" /> Resign
          </button>
        )}
      </div>

      {/* Top Player + Captured */}
      <div className="w-full max-w-[420px] mx-auto rounded-2xl px-4 py-2 mb-2 bg-white/70 border border-black/15 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full border ${
              flipBoard ? 'bg-white border-slate-500' : 'bg-[#1F242B] border-black/40'
            }`}
          />
          <span className="text-xs font-bold text-[#1F242B]">
            {flipBoard ? whitePlayer?.name : blackPlayer?.name}
          </span>
        </div>
        <div className="flex items-center gap-0.5 text-base leading-none">
          {(flipBoard ? capturedByWhite : capturedByBlack).map((p, i) => (
            <span key={i}>{PIECE_SYMBOLS[p]}</span>
          ))}
        </div>
      </div>

      {/* Matte Chess Board (Strictly Square & Mobile-First) */}
      <div className="w-full max-w-[420px] mx-auto aspect-square rounded-2xl p-1.5 bg-[#EDE8DC] border-2 border-[#1F242B]/30 shadow-xl">
        <div className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden border border-[#1F242B]/25">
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
                    isLight ? 'bg-[#F7F3E9]' : 'bg-[#6B655B]'
                  } ${isSelected ? 'ring-2 ring-inset ring-[#1F242B] bg-amber-200/80' : ''} ${
                    isLastMove && !isSelected ? 'bg-amber-300/45' : ''
                  } ${isKingInCheck ? 'bg-rose-500/80' : ''}`}
                >
                  {isLegalTarget && !cell && (
                    <span className="w-3 h-3 rounded-full bg-[#1F242B]/35" />
                  )}
                  {isLegalTarget && cell && (
                    <span className="absolute inset-1 rounded-full border-2 border-[#1F242B]/55" />
                  )}

                  {cell && (
                    <span
                      className={`text-2xl sm:text-4xl leading-none ${
                        cell.color === 'w'
                          ? 'text-white [text-shadow:0_1px_2px_rgba(11,13,18,0.85)]'
                          : 'text-[#1F242B] [text-shadow:0_1px_1px_rgba(255,255,255,0.25)]'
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
      <div className="w-full max-w-[420px] mx-auto rounded-2xl px-4 py-2 mt-2 bg-white/70 border border-black/15 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full border ${
              flipBoard ? 'bg-[#1F242B] border-black/40' : 'bg-white border-slate-500'
            }`}
          />
          <span className="text-xs font-bold text-[#1F242B]">
            {flipBoard ? blackPlayer?.name : whitePlayer?.name}
          </span>
        </div>
        <div className="flex items-center gap-0.5 text-base leading-none">
          {(flipBoard ? capturedByBlack : capturedByWhite).map((p, i) => (
            <span key={i}>{PIECE_SYMBOLS[p]}</span>
          ))}
        </div>
      </div>

      {/* Clear Move History Panel Below Board */}
      <div className="w-full max-w-[420px] mx-auto rounded-2xl p-3 mt-2 bg-white/70 border border-black/15 shadow-sm">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#1F242B] mb-2">
          <span>Move History</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-white border border-black/40" />
              {whitePlayer?.name}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#1F242B]" />
              {blackPlayer?.name}
            </span>
          </div>
        </div>

        {!state.moveHistory || state.moveHistory.length === 0 ? (
          <p className="text-[11px] text-slate-500 text-center py-1">No moves yet</p>
        ) : (
          <div className="max-h-28 overflow-y-auto no-scrollbar space-y-1 text-xs font-mono">
            {Array.from({ length: Math.ceil(state.moveHistory.length / 2) }).map((_, turnIdx) => {
              const whiteMove = state.moveHistory[turnIdx * 2];
              const blackMove = state.moveHistory[turnIdx * 2 + 1];
              return (
                <div
                  key={turnIdx}
                  className="grid grid-cols-[2rem_1fr_1fr] items-center gap-2 px-2 py-1 rounded-lg bg-black/[0.04]"
                >
                  <span className="text-slate-500">{turnIdx + 1}.</span>
                  <span className="text-[#1F242B] font-bold truncate">
                    <span className="text-[10px] font-sans text-slate-500 mr-1">
                      {whitePlayer?.name}:
                    </span>
                    {whiteMove}
                  </span>
                  {blackMove ? (
                    <span className="text-[#1F242B] font-bold truncate">
                      <span className="text-[10px] font-sans text-slate-500 mr-1">
                        {blackPlayer?.name}:
                      </span>
                      {blackMove}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Promotion Picker Modal */}
      <AnimatePresence>
        {pendingPromotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="rounded-3xl p-5 glass-panel text-center">
              <h3 className="text-sm font-bold text-white mb-3">Promote Pawn</h3>
              <div className="flex gap-3">
                {['q', 'r', 'b', 'n'].map((p) => (
                  <button
                    key={p}
                    onClick={() => executeMove(pendingPromotion.from, pendingPromotion.to, p)}
                    className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 text-3xl flex items-center justify-center transition text-white"
                  >
                    {PIECE_SYMBOLS[`${turn}${p}`]}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winner / Draw Modal */}
      <AnimatePresence>
        {state.winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              className="rounded-3xl p-7 max-w-sm w-full glass-panel text-center"
            >
              {state.winner === 'draw' ? (
                <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              ) : (
                <Crown className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              )}
              <h2 className="text-xl font-bold text-white mb-1">{state.statusText}</h2>
              <p className="text-xs text-slate-400 mb-6">Game Over</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl bg-white text-[#0B0D12] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Rematch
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
