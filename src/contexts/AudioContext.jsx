import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AudioContext = createContext(null);
const AudioTimeContext = createContext({ currentTime: 0, duration: 0, seekTo: () => {} });

const BUCKET_NAME = 'Songs';
const FOLDERS = ['Trending', 'Rap song', 'Old Songs'];
const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;

const STORAGE_KEYS = {
  DISABLED: 'aetherplay_music_disabled',
  VOLUME: 'aetherplay_music_volume',
};

function formatTrackName(filename) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function AudioProvider({ children, isGameplay = false, onlineRoomCode = null }) {
  const audioRef = useRef(null);
  const unlockedRef = useRef(false);
  const channelRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [musicEnabled, setMusicEnabled] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.DISABLED) !== 'true';
  });

  const [volume, setVolume] = useState(() => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEYS.VOLUME));
    return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.45;
  });

  const [currentTrack, setCurrentTrack] = useState(null);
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

  // Single persistent <audio> element at app level
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audio.volume = volume;
    audioRef.current = audio;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleError = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  // Silent one-time autoplay unlock on first user interaction (zero permission popups)
  useEffect(() => {
    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;

      const audio = audioRef.current;
      if (audio) {
        const prevVol = audio.volume;
        audio.muted = true;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio.pause();
            audio.muted = false;
            audio.volume = prevVol;
          }).catch(() => {
            audio.muted = false;
            audio.volume = prevVol;
          });
        } else {
          audio.muted = false;
        }
      }

      try {
        const WebAudioCtx = window.AudioContext || window.webkitAudioContext;
        if (WebAudioCtx) {
          const ctx = new WebAudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
        }
      } catch {
        // ignore
      }
    };

    document.addEventListener('pointerdown', unlock, { once: true, passive: true });
    document.addEventListener('click', unlock, { once: true, passive: true });
    document.addEventListener('touchstart', unlock, { once: true, passive: true });

    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('click', unlock);
      document.removeEventListener('touchstart', unlock);
    };
  }, []);

  // Stop all audio when leaving active gameplay
  useEffect(() => {
    if (!isGameplay && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [isGameplay]);

  // Fetch tracks from public Supabase Storage bucket 'Songs' -> Trending, Rap song, Old Songs (+ root fallback)
  useEffect(() => {
    let cancelled = false;

    async function loadAllFolders() {
      if (!isGameplay) return;

      console.log('[MusicPlayer] Env check:', {
        hasUrl: Boolean(import.meta.env.VITE_SUPABASE_URL),
        hasAnonKey: Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY),
        isSupabaseConfigured,
        online: navigator.onLine,
      });

      if (!navigator.onLine || !isSupabaseConfigured || !supabase) {
        setTracks([]);
        return;
      }

      setLoadingTracks(true);
      setStorageError('');
      try {
        let lastErrorMsg = '';

        const listAndMap = async (folder) => {
          const { data, error } = await supabase.storage.from(BUCKET_NAME).list(folder, {
            limit: 100,
            sortBy: { column: 'name', order: 'asc' },
          });
          console.log(`[MusicPlayer] list("${folder || '/'}"):`, { data, error });

          if (error) {
            lastErrorMsg = error.message || 'Storage permission error';
            return [];
          }
          if (!data) return [];

          return data
            .filter(
              (item) =>
                item.name &&
                item.name !== '.emptyFolderPlaceholder' &&
                AUDIO_EXT_RE.test(item.name)
            )
            .map((file) => {
              const filePath = folder ? `${folder}/${file.name}` : file.name;
              const { data: pub } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
              return {
                id: filePath,
                name: formatTrackName(file.name),
                category: folder || 'Trending',
                url: pub.publicUrl,
              };
            });
        };

        const folderResults = await Promise.all(FOLDERS.map((f) => listAndMap(f)));
        let merged = folderResults.flat();

        // Fallback: also check root of 'Songs' bucket if subfolders are empty
        if (merged.length === 0) {
          const rootFiles = await listAndMap('');
          merged = rootFiles;
        }

        console.log('[MusicPlayer] Final parsed songs count:', merged.length, merged);

        if (!cancelled) {
          if (merged.length === 0 && lastErrorMsg) {
            setStorageError(lastErrorMsg);
          }
          setTracks(merged);
          setCurrentTrack((prev) => prev || merged[0] || null);
        }
      } catch (err) {
        console.error('[MusicPlayer] Unexpected error loading songs:', err);
        if (!cancelled) {
          setStorageError(err?.message || 'Failed to load songs');
          setTracks([]);
        }
      } finally {
        if (!cancelled) setLoadingTracks(false);
      }
    }

    loadAllFolders();
    return () => {
      cancelled = true;
    };
  }, [isGameplay, isOffline]);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    localStorage.setItem(STORAGE_KEYS.VOLUME, String(volume));
  }, [volume]);

  // Broadcast helper for multiplayer rooms
  const broadcastMusicState = useCallback(
    (payload) => {
      if (!onlineRoomCode || !channelRef.current) return;
      channelRef.current.send({
        type: 'broadcast',
        event: 'music_sync',
        payload: {
          ...payload,
          updated_at: Date.now(),
        },
      });
    },
    [onlineRoomCode]
  );

  // Subscribe to Supabase Realtime broadcast channel for room music sync
  useEffect(() => {
    if (!supabase || !onlineRoomCode || !isGameplay) {
      channelRef.current = null;
      return;
    }

    const channel = supabase.channel(`room-music-${onlineRoomCode}`, {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'music_sync' }, ({ payload }) => {
        if (!payload) return;
        const audio = audioRef.current;

        setMusicEnabled(payload.music_enabled);
        localStorage.setItem(STORAGE_KEYS.DISABLED, String(!payload.music_enabled));

        if (!payload.music_enabled) {
          if (audio) audio.pause();
          setIsPlaying(false);
          return;
        }

        if (payload.track_url) {
          const matched = {
            id: payload.track_url,
            name: payload.track_name || 'Unknown Track',
            category: payload.category || 'Trending',
            url: payload.track_url,
          };
          setCurrentTrack(matched);

          if (audio && audio.src !== payload.track_url) {
            audio.src = payload.track_url;
          }
        }

        if (payload.is_playing) {
          setIsPlaying(true);
          if (audio) {
            audio.play().catch(() => setIsPlaying(false));
          }
        } else {
          setIsPlaying(false);
          if (audio) audio.pause();
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [onlineRoomCode, isGameplay]);

  const filteredTracks =
    selectedCategory === 'All'
      ? tracks
      : tracks.filter((t) =>
          selectedCategory === 'Rap'
            ? t.category === 'Rap song'
            : t.category === selectedCategory
        );

  const playTrackObj = useCallback(
    async (track, shouldBroadcast = true) => {
      if (!track || !audioRef.current) return;
      const audio = audioRef.current;

      setMusicEnabled(true);
      localStorage.setItem(STORAGE_KEYS.DISABLED, 'false');
      setCurrentTrack(track);

      if (audio.src !== track.url) {
        audio.src = track.url;
        setCurrentTime(0);
        setDuration(0);
      }

      try {
        await audio.play();
        setIsPlaying(true);
        if (shouldBroadcast) {
          broadcastMusicState({
            music_enabled: true,
            is_playing: true,
            track_url: track.url,
            track_name: track.name,
            category: track.category,
          });
        }
      } catch {
        setIsPlaying(false);
      }
    },
    [broadcastMusicState]
  );

  const togglePlay = async () => {
    const targetTrack = currentTrack || filteredTracks[0] || tracks[0];
    if (!targetTrack || !audioRef.current) return;

    if (!musicEnabled) {
      await playTrackObj(targetTrack, true);
      return;
    }

    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      broadcastMusicState({
        music_enabled: true,
        is_playing: false,
        track_url: targetTrack.url,
        track_name: targetTrack.name,
        category: targetTrack.category,
      });
    } else {
      await playTrackObj(targetTrack, true);
    }
  };

  const nextTrack = () => {
    const list = filteredTracks.length > 0 ? filteredTracks : tracks;
    if (list.length === 0) return;
    const idx = list.findIndex((t) => t.url === currentTrack?.url);
    const next = list[(idx + 1) % list.length];
    playTrackObj(next, true);
  };

  const prevTrack = () => {
    const list = filteredTracks.length > 0 ? filteredTracks : tracks;
    if (list.length === 0) return;
    const idx = list.findIndex((t) => t.url === currentTrack?.url);
    const prev = list[(idx - 1 + list.length) % list.length];
    playTrackObj(prev, true);
  };

  // Auto-advance on track end
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => nextTrack();
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  });

  const seekTo = (timeSec) => {
    if (!audioRef.current || !Number.isFinite(timeSec)) return;
    audioRef.current.currentTime = timeSec;
    setCurrentTime(timeSec);
  };

  const toggleMusicEnabled = () => {
    const nextEnabled = !musicEnabled;
    setMusicEnabled(nextEnabled);
    localStorage.setItem(STORAGE_KEYS.DISABLED, String(!nextEnabled));

    if (!nextEnabled) {
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
      broadcastMusicState({
        music_enabled: false,
        is_playing: false,
        track_url: currentTrack?.url || '',
        track_name: currentTrack?.name || '',
        category: currentTrack?.category || 'Trending',
      });
    } else if (currentTrack) {
      playTrackObj(currentTrack, true);
    } else {
      broadcastMusicState({
        music_enabled: true,
        is_playing: false,
        track_url: '',
        track_name: '',
        category: 'Trending',
      });
    }
  };

  const value = React.useMemo(
    () => ({
      tracks: filteredTracks,
      allTracksCount: tracks.length,
      currentTrack,
      selectedCategory,
      setSelectedCategory,
      loadingTracks,
      storageError,
      isOffline,
      isPlaying,
      volume,
      setVolume,
      musicEnabled,
      togglePlay,
      selectTrack: (track) => playTrackObj(track, true),
      nextTrack,
      prevTrack,
      toggleMusicEnabled,
    }),
    [
      filteredTracks,
      tracks.length,
      currentTrack,
      selectedCategory,
      loadingTracks,
      storageError,
      isOffline,
      isPlaying,
      volume,
      musicEnabled,
      playTrackObj,
    ]
  );

  const timeValue = React.useMemo(
    () => ({ currentTime, duration, seekTo }),
    [currentTime, duration]
  );

  return (
    <AudioContext.Provider value={value}>
      <AudioTimeContext.Provider value={timeValue}>
        {children}
      </AudioTimeContext.Provider>
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}

export function useAudioTime() {
  return useContext(AudioTimeContext);
}
