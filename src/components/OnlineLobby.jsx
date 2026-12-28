import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Crown, ArrowLeft, Play, CheckCircle2, Circle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { getGameMeta } from '../lib/gameRegistry';

export default function OnlineLobby({
  room,
  players,
  localPlayerId,
  onToggleReady,
  onStartGame,
  onLeave,
}) {
  const { isNight } = useTheme();
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const gameMeta = getGameMeta(room.game_type);
  const isHost = room.host_id === localPlayerId;
  const me = players.find((p) => p.player_id === localPlayerId);
  const inviteUrl = `${window.location.origin}/?room=${room.code}`;

  // Host can start when at least 2 players are connected (or 1+ for Uno if filling bots, though min 2 is standard)
  const canStart = isHost && players.length >= gameMeta.minPlayers;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 glass-panel ${
          isNight ? 'glass-night' : 'glass-day'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onLeave}
            className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-75 hover:opacity-100 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Leave
          </button>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${gameMeta.gradient} text-white`}
          >
            {gameMeta.emoji} {gameMeta.name}
          </span>
        </div>

        {/* Room Code & Invite Link */}
        <div
          className={`rounded-2xl p-4 mb-6 text-center border ${
            isNight ? 'bg-black/25 border-white/10' : 'bg-white/60 border-white'
          }`}
        >
          <p className="text-[11px] uppercase tracking-widest opacity-65 mb-1">Room Code</p>
          <p className="text-3xl sm:text-4xl font-mono font-black tracking-[0.25em] mb-3">
            {room.code}
          </p>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold shadow transition active:scale-95"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Invite Link Copied!' : 'Copy Invite Link'}
          </button>
        </div>

        {/* Connected Players */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-3 opacity-80">
            <span>Connected Players</span>
            <span>
              {players.length} / {room.max_players}
            </span>
          </div>

          <div className="space-y-2.5">
            {players.map((p) => (
              <div
                key={p.player_id}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${
                  isNight ? 'bg-white/5 border-white/10' : 'bg-white/70 border-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {p.is_host && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                  <span className="text-sm font-bold">
                    {p.player_name}
                    {p.player_id === localPlayerId && (
                      <span className="ml-1.5 text-[11px] opacity-60">(You)</span>
                    )}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    p.is_ready ? 'text-emerald-400' : 'opacity-50'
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

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {!isHost && me && (
            <button
              onClick={onToggleReady}
              className={`flex-1 py-3 rounded-2xl text-xs font-bold transition active:scale-95 ${
                me.is_ready
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'bg-indigo-500 text-white shadow-lg'
              }`}
            >
              {me.is_ready ? 'Ready ✓ (Tap to Unready)' : 'Mark as Ready'}
            </button>
          )}

          {isHost && (
            <button
              disabled={!canStart}
              onClick={onStartGame}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white text-sm font-bold shadow-lg flex items-center justify-center gap-2 disabled:opacity-40 transition active:scale-95"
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
