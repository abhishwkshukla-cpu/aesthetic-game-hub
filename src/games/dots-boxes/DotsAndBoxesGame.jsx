import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import WinConfetti from '../../components/WinConfetti';
import {
  GRID_BOXES,
  PLAYER_COLORS,
  applyDotsMove,
  createInitialDotsBoxesState,
  pickDotsBotMove,
} from './dotsEngine';

const CELL = 26;
const PAD = 18;
const SVG_SIZE = PAD * 2 + GRID_BOXES * CELL; // 36 + 312 = 348

export default function DotsAndBoxesGame({
  mode, // 'online' | 'ai'
  playersList,
  localPlayerId,
  externalState,
  onPushState,
  onExit,
}) {
  const [localState, setLocalState] = useState(() =>
    mode === 'online' ? externalState : createInitialDotsBoxesState(playersList)
  );
  const state = mode === 'online' ? externalState : localState;

  const [hoveredEdge, setHoveredEdge] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 });

  const commitState = (next) => {
    if (mode === 'online') {
      onPushState(next);
    } else {
      setLocalState(next);
    }
  };

  const activePlayer = state?.players?.[state.currentTurn];
  const isMyTurn =
    state &&
    !state.winnerId &&
    !activePlayer?.isAI &&
    (mode !== 'online' || activePlayer?.id === localPlayerId);

  // Bot AI Turn
  useEffect(() => {
    if (mode !== 'ai' || !state || state.winnerId) return;
    if (!activePlayer?.isAI) return;

    const timer = setTimeout(() => {
      const move = pickDotsBotMove(state);
      if (move) {
        commitState(applyDotsMove(state, activePlayer.id, move.type, move.r, move.c));
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [state, activePlayer, mode]);

  if (!state) return null;

  const handleEdgeSelect = (type, r, c) => {
    if (panRef.current.moved || pinchRef.current.active) return;
    if (!isMyTurn) return;
    const next = applyDotsMove(state, activePlayer.id, type, r, c);
    if (next !== state) {
      commitState(next);
    }
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    panRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!panRef.current.active || pinchRef.current.active) return;
    const dx = e.clientX - panRef.current.startX;
    const dy = e.clientY - panRef.current.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      panRef.current.moved = true;
      setPan({
        x: Math.max(-160, Math.min(160, panRef.current.origX + dx)),
        y: Math.max(-160, Math.min(160, panRef.current.origY + dy)),
      });
    }
  };

  const handlePointerUp = () => {
    panRef.current.active = false;
    setTimeout(() => {
      panRef.current.moved = false;
    }, 30);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(dx, dy),
        startZoom: zoom,
      };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.max(
        1,
        Math.min(2.5, pinchRef.current.startZoom * (dist / (pinchRef.current.startDist || 1)))
      );
      setZoom(nextZoom);
    }
  };

  const handleTouchEnd = () => {
    if (pinchRef.current.active) {
      setTimeout(() => {
        pinchRef.current.active = false;
      }, 60);
    }
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleRestart = () => {
    commitState(createInitialDotsBoxesState(state.players));
  };

  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-hidden w-full flex flex-col justify-between px-3 pt-14 pb-4 text-[#F1F5F9]">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-2 pr-12 shrink-0">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>

        <div className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/10 border border-white/15 truncate max-w-[200px]">
          {state.lastAction}
        </div>
      </div>

      {/* Player Scoreboard (Up to 4 Players) */}
      <div
        className={`grid gap-1.5 mb-2 ${
          state.players.length <= 2
            ? 'grid-cols-2'
            : state.players.length === 3
            ? 'grid-cols-3'
            : 'grid-cols-4'
        }`}
      >
        {state.players.map((p, idx) => {
          const color = PLAYER_COLORS[idx % PLAYER_COLORS.length];
          const isTurn = state.currentTurn === idx && !state.winnerId;
          return (
            <div
              key={p.id}
              className={`rounded-xl px-2 py-1.5 bg-white/[0.06] border flex items-center justify-between gap-1 transition-transform duration-150 ${
                isTurn ? 'border-white ring-2 ring-white/30' : 'border-white/10 opacity-80'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.bg}`} />
                <span className="text-[11px] font-bold truncate">{p.name}</span>
              </div>
              <span className="text-xs font-black shrink-0">{state.scores[p.id] || 0}</span>
            </div>
          );
        })}
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-slate-400">12×12 Grid • Pinch or zoom to tap lines</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white/10 border border-white/15 hover:bg-white/15"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetView}
            className="px-2 py-1 rounded-lg bg-white/10 border border-white/15 text-[10px] font-bold hover:bg-white/15 flex items-center gap-1"
          >
            <Maximize2 className="w-3 h-3" /> {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.3).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white/10 border border-white/15 hover:bg-white/15"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Zoom/Pan 12x12 SVG Board */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="flex-1 min-h-0 w-full rounded-2xl bg-[#12151B] border border-white/15 overflow-hidden relative flex items-center justify-center touch-none select-none shadow-inner"
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          className="w-full max-w-[390px] aspect-square transition-transform duration-75 ease-out origin-center"
        >
          <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="w-full h-full">
            {/* Claimed Boxes */}
            {state.boxes.map((row, r) =>
              row.map((ownerIdx, c) => {
                if (ownerIdx === null) return null;
                const fill = PLAYER_COLORS[ownerIdx % PLAYER_COLORS.length].hex;
                return (
                  <rect
                    key={`box_${r}_${c}`}
                    x={PAD + c * CELL + 2}
                    y={PAD + r * CELL + 2}
                    width={CELL - 4}
                    height={CELL - 4}
                    rx="3"
                    fill={fill}
                    fillOpacity="0.45"
                  />
                );
              })
            )}

            {/* Horizontal Edges + Generous Hitboxes */}
            {state.hLines.map((row, r) =>
              row.map((ownerIdx, c) => {
                const x1 = PAD + c * CELL;
                const y1 = PAD + r * CELL;
                const isDrawn = ownerIdx !== null;
                const isHovered =
                  hoveredEdge?.type === 'h' && hoveredEdge.r === r && hoveredEdge.c === c;
                const strokeColor = isDrawn
                  ? PLAYER_COLORS[ownerIdx % PLAYER_COLORS.length].hex
                  : isHovered && isMyTurn
                  ? 'rgba(255,255,255,0.55)'
                  : 'rgba(255,255,255,0.08)';

                return (
                  <g key={`h_${r}_${c}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x1 + CELL}
                      y2={y1}
                      stroke={strokeColor}
                      strokeWidth={isDrawn ? 3.5 : isHovered ? 3 : 1.2}
                      strokeLinecap="round"
                    />
                    {!isDrawn && (
                      <rect
                        x={x1 + 3}
                        y={y1 - 9}
                        width={CELL - 6}
                        height={18}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredEdge({ type: 'h', r, c })}
                        onMouseLeave={() => setHoveredEdge(null)}
                        onClick={() => handleEdgeSelect('h', r, c)}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* Vertical Edges + Generous Hitboxes */}
            {state.vLines.map((row, r) =>
              row.map((ownerIdx, c) => {
                const x1 = PAD + c * CELL;
                const y1 = PAD + r * CELL;
                const isDrawn = ownerIdx !== null;
                const isHovered =
                  hoveredEdge?.type === 'v' && hoveredEdge.r === r && hoveredEdge.c === c;
                const strokeColor = isDrawn
                  ? PLAYER_COLORS[ownerIdx % PLAYER_COLORS.length].hex
                  : isHovered && isMyTurn
                  ? 'rgba(255,255,255,0.55)'
                  : 'rgba(255,255,255,0.08)';

                return (
                  <g key={`v_${r}_${c}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x1}
                      y2={y1 + CELL}
                      stroke={strokeColor}
                      strokeWidth={isDrawn ? 3.5 : isHovered ? 3 : 1.2}
                      strokeLinecap="round"
                    />
                    {!isDrawn && (
                      <rect
                        x={x1 - 9}
                        y={y1 + 3}
                        width={18}
                        height={CELL - 6}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredEdge({ type: 'v', r, c })}
                        onMouseLeave={() => setHoveredEdge(null)}
                        onClick={() => handleEdgeSelect('v', r, c)}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* 13x13 Crisp Dots */}
            {Array.from({ length: GRID_BOXES + 1 }).map((_, r) =>
              Array.from({ length: GRID_BOXES + 1 }).map((__, c) => (
                <circle
                  key={`dot_${r}_${c}`}
                  cx={PAD + c * CELL}
                  cy={PAD + r * CELL}
                  r="2.6"
                  fill="#F8FAFC"
                />
              ))
            )}
          </svg>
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
