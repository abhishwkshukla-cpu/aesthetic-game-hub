import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { PLAYLIST } from '../data/playlist';

const AudioContext = createContext(null);

const STORAGE_KEYS = {
  DISABLED: 'aetherplay_music_disabled',
  VOLUME: 'aetherplay_music_volume',
  TRACK_INDEX: 'aetherplay_music_track_index',
};

export function AudioProvider({ children }) {
  const audioRef = useRef(null);

  const [musicDisabled, setMusicDisabled] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.DISABLED) === 'true';
  });

  const [volume, setVolume] = useState(() => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEYS.VOLUME));
    return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.45;
  });

  const [trackIndex, setTrackIndex] = useState(() => {
    const saved = parseInt(localStorage.getItem(STORAGE_KEYS.TRACK_INDEX), 10);
    return Number.isFinite(saved) && saved >= 0 && saved < PLAYLIST.length ? saved : 0;
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // Initialize single Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = volume;
    audioRef.current = audio;

    const handleEnded = () => {
      setTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    };

    const handleError = () => {
      setAudioError(true);
      setIsPlaying(false);
    };

    const handleCanPlay = () => {
      setAudioError(false);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, []);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    localStorage.setItem(STORAGE_KEYS.VOLUME, String(volume));
  }, [volume]);

  // Sync track source
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRACK_INDEX, String(trackIndex));
    const audio = audioRef.current;
    if (!audio) return;

    const currentTrack = PLAYLIST[trackIndex];
    if (audio.src !== currentTrack.url) {
      audio.src = currentTrack.url;
      setAudioError(false);
      if (isPlaying && !musicDisabled) {
        audio.play().catch(() => setIsPlaying(false));
      }
    }
  }, [trackIndex]);

  // Sync disabled state
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISABLED, String(musicDisabled));
    if (musicDisabled && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [musicDisabled]);

  const togglePlay = async () => {
    if (musicDisabled) {
      setMusicDisabled(false);
    }
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src) {
      audio.src = PLAYLIST[trackIndex].url;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
        setAudioError(false);
      } catch {
        setAudioError(true);
        setIsPlaying(false);
      }
    }
  };

  const nextTrack = () => {
    setTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    if (!musicDisabled && !isPlaying) {
      setIsPlaying(true);
    }
  };

  const prevTrack = () => {
    setTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
    if (!musicDisabled && !isPlaying) {
      setIsPlaying(true);
    }
  };

  const stopAndDisable = () => {
    setMusicDisabled((prev) => !prev);
  };

  return (
    <AudioContext.Provider
      value={{
        playlist: PLAYLIST,
        currentTrack: PLAYLIST[trackIndex],
        trackIndex,
        isPlaying,
        volume,
        setVolume,
        musicDisabled,
        audioError,
        togglePlay,
        nextTrack,
        prevTrack,
        stopAndDisable,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}
