import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Crown, ArrowLeft, Play, CheckCircle2, Circle, UserPlus } from 'lucide-react';
import { getGameMeta } from '../lib/gameRegistry';

const AVATAR_COLORS = [
  'bg-[#ED1C24]/25 border-[#ED1C24]/60 text-rose-200',
  'bg-[#0072BC]/25 border-[#0072BC]/60 text-sky-200',
  'bg-[#00A651]/25 border-[#00A651]/60 text-emerald-200',
  'bg-[#FFDE00]/20 border-[#FFDE00]/60 text-amber-200',
];

export default function OnlineLobby({
  room,
  players,
  localPlayerId,
  onToggleReady,
  onStartGame,
  onLeave,
}) {
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const gameMeta = getGameMeta(room.game_type);
  const isHost = room.host_id === localPlayerId;
  const me = players.find((p) => p.player_id === localPlayerId);
  const inviteUrl = `${window.location.origin}/?room=${room.code}`;
  const canStart = isHost && players.length >= gameMeta.minPlayers;

  const emptySlotsCount = Math.max(0, room.max_players - players.length);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg rounded-3xl p-6 sm:p-8 glass-panel"
      >
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onLeave}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Leave
          </button>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white border border-white/10">
            {gameMeta.emoji} {gameMeta.name}
          </span>
        </div>

        {/* Room Code & Copy Invite Link */}
        <div className="rounded-2xl p-4 mb-6 text-center border bg-black/30 border-white/10">
          <p className="text-[11px] uppercase tracking-widest text-slate-400 mb-1">Room Code</p>
          <p className="text-3xl sm:text-4xl font-mono font-black tracking-[0.25em] text-white mb-3">
            {room.code}
          </p>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#0B0D12] hover:bg-slate-200 text-xs font-bold shadow transition active:scale-95"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Invite Link'}
          </button>
        </div>

        {/* Player Profile Cards + Empty Waiting Slots */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-3 text-slate-300">
            <span>Players</span>
            <span>
              {players.length} / {room.max_players}
            </span>
          </div>

          <div className="space-y-2.5">
            {players.map((p, idx) => {
              const avatarStyle = AVATAR_COLORS[idx % AVATAR_COLORS.length];
              return (
                <div
                  key={p.player_id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl border bg-white/[0.05] border-white/12"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full border flex items-center justify-center font-bold text-sm shrink-0 ${avatarStyle}`}
                    >
                      {p.player_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white truncate">
                          {p.player_name}
                        </span>
                        {p.is_host && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {p.player_id === localPlayerId ? 'You' : p.is_host ? 'Host' : 'Player'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                      p.is_ready ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {p.is_ready ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Ready
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" /> Waiting
                      </>
                    )}
                  </span>
                </div>
              );
            })}

            {/* Empty Waiting Slots */}
            {Array.from({ length: emptySlotsCount }).map((_, idx) => (
              <div
                key={`empty_${idx}`}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-slate-500"
              >
                <div className="w-9 h-9 rounded-full border border-dashed border-white/15 flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4 opacity-50" />
                </div>
                <span className="text-xs font-medium">Waiting for player...</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lobby Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {!isHost && me && (
            <button
              onClick={onToggleReady}
              className={`flex-1 py-3 rounded-2xl text-xs font-bold transition active:scale-95 ${
                me.is_ready
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-white text-[#0B0D12]'
              }`}
            >
              {me.is_ready ? 'Ready ✓' : 'Mark as Ready'}
            </button>
          )}

          {isHost && (
            <button
              disabled={!canStart}
              onClick={onStartGame}
              className="flex-1 py-3.5 rounded-2xl bg-white text-[#0B0D12] hover:bg-slate-200 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 transition active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              {canStart
                ? 'Start Game'
                : `Waiting for Players (${players.length}/${gameMeta.minPlayers})`}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
