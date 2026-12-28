import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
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
import { useTheme } from '../contexts/ThemeContext';
import { useAudio } from '../contexts/AudioContext';

export default function FloatingControls() {
  const { isNight, toggleTheme } = useTheme();
  const {
    currentTrack,
    isPlaying,
    volume,
    setVolume,
    musicDisabled,
    audioError,
    togglePlay,
    nextTrack,
    prevTrack,
    stopAndDisable,
  } = useAudio();

  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Top-right floating pill */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 flex items-center gap-2">
        <button
          onClick={toggleTheme}
          aria-label="Toggle Day or Night theme"
          className={`p-2.5 rounded-full glass-panel transition-transform active:scale-95 ${
            isNight ? 'glass-night hover:bg-slate-800/70' : 'glass-day hover:bg-white/80'
          }`}
        >
          {isNight ? (
            <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
          )}
        </button>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Audio and Settings"
          className={`relative p-2.5 rounded-full glass-panel transition-transform active:scale-95 ${
            isNight ? 'glass-night hover:bg-slate-800/70' : 'glass-day hover:bg-white/80'
          }`}
        >
          <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
          {isPlaying && !musicDisabled && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </div>

      {/* Settings & Music Popover */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className={`fixed top-16 right-3 sm:right-4 z-50 w-[calc(100vw-1.5rem)] max-w-xs rounded-3xl p-5 glass-panel ${
                isNight ? 'glass-night' : 'glass-day'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                    <Music className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold leading-tight">Chill Audio</h3>
                    <p className="text-[11px] opacity-70">Retro Bollywood &amp; Lo-Fi</p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Track Info */}
              <div
                className={`rounded-2xl p-3.5 mb-4 border ${
                  isNight
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/60 border-white/80'
                }`}
              >
                <p className="text-xs font-semibold truncate">
                  {musicDisabled ? 'Music Disabled' : currentTrack.title}
                </p>
                <p className="text-[11px] opacity-70 truncate mt-0.5">
                  {musicDisabled ? 'Toggle below to re-enable' : currentTrack.artist}
                </p>
                {audioError && !musicDisabled && (
                  <p className="text-[10px] text-amber-400 mt-1">
                    Stream unavailable offline — game works 100% offline.
                  </p>
                )}
              </div>

              {/* Transport Controls */}
              <div className="flex items-center justify-center gap-4 mb-4">
                <button
                  onClick={prevTrack}
                  disabled={musicDisabled}
                  className="p-2.5 rounded-full hover:bg-white/15 disabled:opacity-35 transition active:scale-90"
                  aria-label="Previous track"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={togglePlay}
                  disabled={musicDisabled}
                  className="p-3.5 rounded-full bg-gradient-to-tr from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 disabled:opacity-40 transition active:scale-95"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>

                <button
                  onClick={nextTrack}
                  disabled={musicDisabled}
                  className="p-2.5 rounded-full hover:bg-white/15 disabled:opacity-35 transition active:scale-90"
                  aria-label="Next track"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-3 mb-4">
                {volume === 0 || musicDisabled ? (
                  <VolumeX className="w-4 h-4 opacity-60 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 opacity-80 shrink-0" />
                )}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  disabled={musicDisabled}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer disabled:opacity-40"
                  aria-label="Music volume"
                />
                <span className="text-[11px] font-mono w-8 text-right opacity-75">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              {/* Stop / Disable Music Toggle */}
              <button
                onClick={stopAndDisable}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                  musicDisabled
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/25 hover:bg-rose-500/25'
                }`}
              >
                <span>{musicDisabled ? 'Enable Background Music' : 'Stop & Disable Music'}</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/15">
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
