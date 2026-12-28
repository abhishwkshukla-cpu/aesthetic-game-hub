import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Crown, ArrowLeft, Play, CheckCircle2, Circle } from 'lucide-react';
import { getGameMeta } from '../lib/gameRegistry';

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
            {copied ? 'Invite Link Copied!' : 'Copy Invite Link'}
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-3 text-slate-300">
            <span>Connected Players</span>
            <span>
              {players.length} / {room.max_players}
            </span>
          </div>

          <div className="space-y-2.5">
            {players.map((p) => (
              <div
                key={p.player_id}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border bg-white/[0.04] border-white/10"
              >
                <div className="flex items-center gap-2.5">
                  {p.is_host && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                  <span className="text-sm font-bold text-white">
                    {p.player_name}
                    {p.player_id === localPlayerId && (
                      <span className="ml-1.5 text-[11px] text-slate-400">(You)</span>
                    )}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    p.is_ready ? 'text-emerald-400' : 'text-slate-500'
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
            ))}
          </div>
        </div>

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
              {me.is_ready ? 'Ready ✓ (Tap to Unready)' : 'Mark as Ready'}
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
