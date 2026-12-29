import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Hash, X, ArrowRight } from 'lucide-react';

export default function NamePromptModal({
  actionType, // 'online' | 'ai' | 'join' | 'invite'
  initialName = '',
  presetRoomCode = '',
  loading = false,
  error = '',
  onCancel,
  onSubmit,
}) {
  const [name, setName] = useState(initialName);
  const [roomCode, setRoomCode] = useState(presetRoomCode);
  const [validationError, setValidationError] = useState('');

  const needsRoomCode = actionType === 'join';
  const trimmedName = name.trim();
  const trimmedCode = roomCode.trim().toUpperCase();

  const canSubmit =
    trimmedName.length > 0 && (!needsRoomCode || trimmedCode.length >= 4) && !loading;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!trimmedName) {
      setValidationError('Please enter your name');
      return;
    }
    if (needsRoomCode && trimmedCode.length < 4) {
      setValidationError('Please enter a valid room code');
      return;
    }
    setValidationError('');
    onSubmit({ name: trimmedName, roomCode: trimmedCode });
  };

  const title =
    actionType === 'invite'
      ? `You're invited to Room #${presetRoomCode}`
      : actionType === 'join'
      ? 'Join with Invite Code'
      : actionType === 'online'
      ? 'Play Online'
      : 'Play with Bot';

  return (
    <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-5">
      <motion.form
        onSubmit={handleFormSubmit}
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xs rounded-3xl p-6 bg-[#131822]/95 border border-white/15 shadow-2xl text-white"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold">{title}</h2>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-xs text-slate-300 mb-4">
          Enter your name to continue into the game.
        </p>

        {/* Mandatory Name Input */}
        <div className="rounded-2xl px-3.5 py-1 bg-white/[0.06] border border-white/15 focus-within:border-white/45 transition flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            maxLength={18}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="Enter your name"
            className="w-full bg-transparent py-2 text-sm font-medium text-white placeholder:text-slate-400 outline-none"
          />
        </div>

        {/* Room Code Input (when Join with Invite Code is clicked) */}
        {needsRoomCode && (
          <div className="rounded-2xl px-3.5 py-1 bg-white/[0.06] border border-white/15 focus-within:border-white/45 transition flex items-center gap-2 mb-3">
            <Hash className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              maxLength={6}
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value.toUpperCase());
                if (validationError) setValidationError('');
              }}
              placeholder="Room Code (e.g. ABC123)"
              className="w-full bg-transparent py-2 text-sm font-mono font-bold tracking-widest uppercase text-white placeholder:text-slate-400 placeholder:font-sans placeholder:tracking-normal placeholder:font-normal outline-none"
            />
          </div>
        )}

        {(validationError || error) && (
          <p className="text-xs text-rose-300 font-medium mb-3">{validationError || error}</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full py-3 rounded-2xl bg-white text-[#0B0D12] hover:bg-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 transition active:scale-[0.98]"
        >
          <span>{loading ? 'Joining...' : needsRoomCode || actionType === 'invite' ? 'Join Room' : 'Continue'}</span>
          {!loading && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </motion.form>
    </div>
  );
}
