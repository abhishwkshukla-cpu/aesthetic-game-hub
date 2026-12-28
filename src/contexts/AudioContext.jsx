import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AudioContext = createContext(null);

const STORAGE_KEYS = {
  DISABLED: 'aetherplay_music_disabled',
  VOLUME: 'aetherplay_music_volume',
  TRACK_INDEX: 'aetherplay_music_track_index',
};

const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;

function formatTrackName(filename) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

export function AudioProvider({ children }) {
  const audioRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);

  const [musicDisabled, setMusicDisabled] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.DISABLED) === 'true';
  });

  const [volume, setVolume] = useState(() => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEYS.VOLUME));
    return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.45;
  });

  const [trackIndex, setTrackIndex] = useState(() => {
    const saved = parseInt(localStorage.getItem(STORAGE_KEYS.TRACK_INDEX), 10);
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Track online/offline status
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Fetch songs from Supabase Storage bucket 'songs'
  useEffect(() => {
    let cancelled = false;

    async function loadSongs() {
      if (!navigator.onLine || !isSupabaseConfigured || !supabase) {
        setTracks([]);
        return;
      }

      setLoadingTracks(true);
      try {
        const { data, error } = await supabase.storage.from('songs').list('', {
          limit: 100,
          sortBy: { column: 'name', order: 'asc' },
        });

        if (error || !data || cancelled) {
          setTracks([]);
          return;
        }

        const audioFiles = data.filter(
          (item) => item.name && AUDIO_EXT_RE.test(item.name) && item.id !== null
        );

        const resolved = audioFiles.map((file) => {
          const { data: pub } = supabase.storage.from('songs').getPublicUrl(file.name);
          return {
            id: file.id || file.name,
            name: formatTrackName(file.name),
            filename: file.name,
            url: pub.publicUrl,
          };
        });

        if (!cancelled) {
          setTracks(resolved);
          setTrackIndex((prev) => (prev < resolved.length ? prev : 0));
        }
      } catch {
        if (!cancelled) setTracks([]);
      } finally {
        if (!cancelled) setLoadingTracks(false);
      }
    }

    loadSongs();
    return () => {
      cancelled = true;
    };
  }, [isOffline]);

  // Initialize Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    audioRef.current = audio;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      setTrackIndex((prev) => (tracks.length > 0 ? (prev + 1) % tracks.length : 0));
    };
    const handleError = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [tracks.length]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    localStorage.setItem(STORAGE_KEYS.VOLUME, String(volume));
  }, [volume]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRACK_INDEX, String(trackIndex));
    const audio = audioRef.current;
    if (!audio || tracks.length === 0) return;

    const current = tracks[trackIndex];
    if (current && audio.src !== current.url) {
      audio.src = current.url;
      setCurrentTime(0);
      setDuration(0);
      if (isPlaying && !musicDisabled) {
        audio.play().catch(() => setIsPlaying(false));
      }
    }
  }, [trackIndex, tracks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISABLED, String(musicDisabled));
    if (musicDisabled && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [musicDisabled]);

  const currentTrack = tracks[trackIndex] || null;

  const togglePlay = async () => {
    if (!currentTrack) return;
    if (musicDisabled) setMusicDisabled(false);

    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src) audio.src = currentTrack.url;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const selectTrack = async (index) => {
    if (index < 0 || index >= tracks.length) return;
    if (musicDisabled) setMusicDisabled(false);
    setTrackIndex(index);
    setIsPlaying(true);
    const audio = audioRef.current;
    if (audio) {
      audio.src = tracks[index].url;
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const nextTrack = () => {
    if (tracks.length === 0) return;
    setTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const prevTrack = () => {
    if (tracks.length === 0) return;
    setTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const seekTo = (timeSec) => {
    if (!audioRef.current || !Number.isFinite(timeSec)) return;
    audioRef.current.currentTime = timeSec;
    setCurrentTime(timeSec);
  };

  const stopAndDisable = () => {
    setMusicDisabled((prev) => !prev);
  };

  return (
    <AudioContext.Provider
      value={{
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
