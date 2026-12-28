import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  Music,
} from 'lucide-react';
import { useAudio } from '../contexts/AudioContext';

function formatTime(sec) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function FloatingControls() {
  const {
    tracks,
    currentTrack,
    trackIndex,
    loadingTracks,
    isOffline,
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    musicDisabled,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    seekTo,
    stopAndDisable,
  } = useAudio();

  const [open, setOpen] = useState(false);

  const hasSongs = tracks.length > 0;

  return (
    <>
      {/* Top-right floating settings/audio button */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Audio and Settings"
          className="relative p-2.5 rounded-full glass-panel hover:bg-white/10 transition active:scale-95"
        >
          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          {isPlaying && !musicDisabled && hasSongs && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </div>

      {/* Music & Settings Popover */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="fixed top-16 right-3 sm:right-4 z-50 w-[calc(100vw-1.5rem)] max-w-xs rounded-3xl p-5 glass-panel"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Music className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white leading-tight">Music Player</h3>
                    <p className="text-[11px] text-slate-400">Supabase Storage • songs</p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Empty / Offline States */}
              {isOffline ? (
                <div className="rounded-2xl p-4 mb-4 bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-xs font-semibold text-slate-300">
                    No songs available offline
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Bot games work 100% offline.
                  </p>
                </div>
              ) : loadingTracks ? (
                <div className="rounded-2xl p-4 mb-4 bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-xs text-slate-400">Loading songs...</p>
                </div>
              ) : !hasSongs ? (
                <div className="rounded-2xl p-4 mb-4 bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-xs font-semibold text-slate-300">No songs added yet</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Upload MP3s to the public <code className="text-slate-300">songs</code> bucket.
                  </p>
                </div>
              ) : (
                <>
                  {/* Now Playing */}
                  <div className="rounded-2xl p-3.5 mb-3 bg-white/[0.04] border border-white/10">
                    <p className="text-xs font-semibold text-white truncate">
                      {musicDisabled ? 'Music Muted / Disabled' : currentTrack?.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Track {trackIndex + 1} of {tracks.length}
                    </p>
                  </div>

                  {/* Seek / Progress Bar */}
                  <div className="mb-3">
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      step="0.5"
                      disabled={musicDisabled || !duration}
                      value={currentTime}
                      onChange={(e) => seekTo(parseFloat(e.target.value))}
                      className="w-full accent-white cursor-pointer disabled:opacity-40"
                      aria-label="Seek audio"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-0.5">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>

                  {/* Transport Controls */}
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <button
                      onClick={prevTrack}
                      disabled={musicDisabled}
                      className="p-2 rounded-full hover:bg-white/10 disabled:opacity-35 transition active:scale-90 text-white"
                      aria-label="Previous track"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                      onClick={togglePlay}
                      disabled={musicDisabled}
                      className="p-3 rounded-full bg-white text-[#0B0D12] shadow-lg disabled:opacity-40 transition active:scale-95"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>

                    <button
                      onClick={nextTrack}
                      disabled={musicDisabled}
                      className="p-2 rounded-full hover:bg-white/10 disabled:opacity-35 transition active:scale-90 text-white"
                      aria-label="Next track"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Track List */}
                  <div className="max-h-28 overflow-y-auto no-scrollbar space-y-1 mb-4">
                    {tracks.map((t, idx) => (
                      <button
                        key={t.id}
                        onClick={() => selectTrack(idx)}
                        className={`w-full text-left px-3 py-1.5 rounded-xl text-xs truncate transition ${
                          idx === trackIndex
                            ? 'bg-white/15 text-white font-semibold'
                            : 'text-slate-400 hover:bg-white/5'
                        }`}
                      >
                        {idx + 1}. {t.name}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* Volume Slider */}
              <div className="flex items-center gap-3 mb-4">
                {volume === 0 || musicDisabled ? (
                  <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 text-slate-300 shrink-0" />
                )}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  disabled={musicDisabled}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-white cursor-pointer disabled:opacity-40"
                  aria-label="Music volume"
                />
                <span className="text-[11px] font-mono w-8 text-right text-slate-300">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              {/* Mute / Disable Toggle */}
              <button
                onClick={stopAndDisable}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                  musicDisabled
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-white/10 text-slate-200 border border-white/10 hover:bg-white/15'
                }`}
              >
                <span>{musicDisabled ? 'Enable Music' : 'Mute & Disable Music'}</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/30">
                  {musicDisabled ? 'OFF' : 'ON'}
                </span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
