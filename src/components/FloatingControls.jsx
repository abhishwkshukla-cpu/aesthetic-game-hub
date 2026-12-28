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

const CATEGORIES = ['All', 'Trending', 'Rap', 'Old Songs'];

function formatTime(sec) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function FloatingControls({ visible = false }) {
  const {
    tracks,
    allTracksCount,
    currentTrack,
    selectedCategory,
    setSelectedCategory,
    loadingTracks,
    storageError,
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    musicEnabled,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    seekTo,
    toggleMusicEnabled,
  } = useAudio();

  const [open, setOpen] = useState(false);

  // Only visible during active gameplay
  if (!visible) return null;

  const hasSongs = allTracksCount > 0;

  return (
    <>
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Music Settings"
          className="relative p-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
          {isPlaying && musicEnabled && hasSongs && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="fixed top-16 right-3 sm:right-4 z-50 w-[calc(100vw-1.5rem)] max-w-xs rounded-3xl p-5 bg-[#1C1F24]/95 backdrop-blur-xl border border-white/15 shadow-2xl text-[#F1F5F9]"
            >
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Music className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-white">Music Player</h3>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {loadingTracks ? (
                <div className="rounded-2xl p-5 mb-4 bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-xs text-slate-300">Loading...</p>
                </div>
              ) : !hasSongs ? (
                <div className="rounded-2xl p-5 mb-4 bg-white/[0.04] border border-white/10 flex flex-col items-center justify-center gap-2 text-center">
                  <Music className="w-5 h-5 text-slate-400" />
                  <p className="text-xs font-medium text-slate-300">
                    {storageError
                      ? 'Audio unavailable (check storage permissions)'
                      : 'No songs available'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Current Song Name + Category Badge */}
                  <div className="rounded-2xl p-3.5 mb-3 bg-white/[0.05] border border-white/10">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs font-bold text-white truncate">
                        {!musicEnabled
                          ? 'Music OFF'
                          : currentTrack?.name || 'Select a track'}
                      </p>
                      {currentTrack?.category && musicEnabled && (
                        <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-slate-200">
                          {currentTrack.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex items-center gap-1 mb-3 overflow-x-auto no-scrollbar">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                          selectedCategory === cat
                            ? 'bg-white text-[#1C1F24]'
                            : 'bg-white/10 text-slate-300 hover:bg-white/15'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Progress / Seek Bar */}
                  <div className="mb-3">
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      step="0.5"
                      disabled={!musicEnabled || !duration}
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

                  {/* Previous / Play-Pause / Next */}
                  <div className="flex items-center justify-center gap-4 mb-3.5">
                    <button
                      onClick={prevTrack}
                      disabled={!musicEnabled}
                      className="p-2 rounded-full hover:bg-white/10 disabled:opacity-35 transition active:scale-90 text-white"
                      aria-label="Previous Track"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                      onClick={togglePlay}
                      className="p-3 rounded-full bg-white text-[#1C1F24] shadow-lg transition active:scale-95"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying && musicEnabled ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>

                    <button
                      onClick={nextTrack}
                      disabled={!musicEnabled}
                      className="p-2 rounded-full hover:bg-white/10 disabled:opacity-35 transition active:scale-90 text-white"
                      aria-label="Next Track"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Track List */}
                  <div className="max-h-28 overflow-y-auto no-scrollbar space-y-1 mb-3.5">
                    {tracks.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-2">
                        No songs in {selectedCategory}
                      </p>
                    ) : (
                      tracks.map((t, idx) => (
                        <button
                          key={t.id}
                          onClick={() => selectTrack(t)}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs truncate transition ${
                            currentTrack?.url === t.url
                              ? 'bg-white/15 text-white font-semibold'
                              : 'text-slate-400 hover:bg-white/5'
                          }`}
                        >
                          {idx + 1}. {t.name}
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}

              {/* Volume Slider */}
              <div className="flex items-center gap-3 mb-3.5">
                {volume === 0 || !musicEnabled ? (
                  <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 text-slate-300 shrink-0" />
                )}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  disabled={!musicEnabled}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-white cursor-pointer disabled:opacity-40"
                  aria-label="Music volume"
                />
                <span className="text-[11px] font-mono w-8 text-right text-slate-300">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              {/* Music OFF (Mute All) Toggle */}
              <button
                onClick={toggleMusicEnabled}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                  !musicEnabled
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-500/35'
                    : 'bg-white/10 text-slate-200 border border-white/15 hover:bg-white/15'
                }`}
              >
                <span>{musicEnabled ? 'Music OFF (Mute All)' : 'Music ON'}</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/30">
                  {musicEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
