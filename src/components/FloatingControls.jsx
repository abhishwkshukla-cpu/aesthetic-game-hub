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
import { useAudio, useAudioTime } from '../contexts/AudioContext';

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
    volume,
    setVolume,
    musicEnabled,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    toggleMusicEnabled,
  } = useAudio();
  const { currentTime, duration, seekTo } = useAudioTime();

  const [open, setOpen] = useState(false);

  // Only visible during active gameplay
  if (!visible) return null;

  const hasSongs = allTracksCount > 0;

  return (
    <>
      <div className="absolute top-3 right-3 z-50">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Music Settings"
          className="p-2.5 rounded-full bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition active:scale-95"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 z-50 bg-black/50"
            />

            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-14 right-3 z-50 w-[calc(100%-1.5rem)] max-w-xs rounded-3xl p-5 bg-[#1C1F24]/95 border border-white/15 shadow-2xl text-[#F1F5F9]"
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

              {/* Always render Category Filter Tabs */}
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

              {loadingTracks ? (
                <div className="rounded-2xl p-5 mb-4 bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-xs text-slate-300">Loading songs...</p>
                </div>
              ) : !hasSongs ? (
                <div className="rounded-2xl p-5 mb-4 bg-white/[0.04] border border-white/10 flex flex-col items-center justify-center gap-2 text-center">
                  <Music className="w-5 h-5 text-slate-400" />
                  <p className="text-xs font-medium text-slate-300">
                    {storageError ? `Error: ${storageError}` : 'No songs available'}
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

              {/* Unambiguous Room Music ON / OFF Toggle */}
              <button
                onClick={toggleMusicEnabled}
                role="switch"
                aria-checked={musicEnabled}
                className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-between transition border ${
                  musicEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                <span>
                  {musicEnabled ? 'Room Music: ON' : 'Room Music: OFF (Muted for All)'}
                </span>
                <span
                  className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                    musicEnabled ? 'bg-emerald-500 justify-end' : 'bg-slate-600 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow" />
                </span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
