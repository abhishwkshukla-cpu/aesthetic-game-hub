import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, getLocalPlayerId } from '../lib/supabaseClient';
import { getGameMeta } from '../lib/gameRegistry';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function useOnlineRoom() {
  const localPlayerId = getLocalPlayerId();
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [gameStateRow, setGameStateRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRoomSnapshot = useCallback(async (code) => {
    if (!supabase || !code) return;
    const cleanCode = code.trim().toUpperCase();

    const [{ data: roomData, error: roomErr }, { data: playerData }, { data: stateData }] =
      await Promise.all([
        supabase.from('rooms').select('*').eq('code', cleanCode).maybeSingle(),
        supabase
          .from('room_players')
          .select('*')
          .eq('room_code', cleanCode)
          .order('seat_index', { ascending: true }),
        supabase.from('game_states').select('*').eq('room_code', cleanCode).maybeSingle(),
      ]);

    if (roomErr) {
      setError(roomErr.message);
      return;
    }
    if (!roomData) {
      setError(`Room "${cleanCode}" not found.`);
      setRoom(null);
      return;
    }

    setRoom(roomData);
    setPlayers(playerData || []);
    setGameStateRow(stateData || null);
    setError('');
  }, []);

  // Subscribe to Realtime changes for the active room
  useEffect(() => {
    if (!supabase || !room?.code) return;
    const code = room.code;

    const channel = supabase
      .channel(`room-${code}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${code}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            setRoom(null);
          } else {
            setRoom(payload.new);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_players', filter: `room_code=eq.${code}` },
        () => {
          supabase
            .from('room_players')
            .select('*')
            .eq('room_code', code)
            .order('seat_index', { ascending: true })
            .then(({ data }) => {
              if (data) setPlayers(data);
            });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'game_states', filter: `room_code=eq.${code}` },
        (payload) => {
          if (payload.new) {
            setGameStateRow((prev) => {
              if (prev && payload.new.version < prev.version) return prev;
              if (
                prev &&
                prev.version === payload.new.version &&
                prev.updated_at <= payload.new.updated_at
              ) {
                return prev;
              }
              return payload.new;
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room?.code]);

  const createRoom = async (gameType, playerName, customMaxPlayers = null) => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Online multiplayer is currently unavailable. Try Solo practice!');
      return null;
    }
    setLoading(true);
    setError('');
    try {
      const code = generateRoomCode();
      const meta = getGameMeta(gameType);
      const maxPlayers =
        (gameType === 'uno' || gameType === 'dots-boxes') && customMaxPlayers
          ? customMaxPlayers
          : meta.maxPlayers;

      const { data: roomData, error: roomErr } = await supabase
        .from('rooms')
        .insert({
          code,
          game_type: gameType,
          status: 'waiting',
          host_id: localPlayerId,
          max_players: maxPlayers,
        })
        .select()
        .single();

      if (roomErr) throw roomErr;

      const { error: playerErr } = await supabase.from('room_players').insert({
        room_code: code,
        player_id: localPlayerId,
        player_name: playerName || 'Host',
        is_host: true,
        is_ready: true,
        seat_index: 0,
      });

      if (playerErr) throw playerErr;

      const url = new URL(window.location.href);
      url.searchParams.set('room', code);
      window.history.replaceState({}, '', url.toString());

      await fetchRoomSnapshot(code);
      return code;
    } catch (err) {
      setError(err.message || 'Failed to create room');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async (code, playerName) => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Online multiplayer is currently unavailable. Try Solo practice!');
      return false;
    }
    setLoading(true);
    setError('');
    try {
      const cleanCode = code.trim().toUpperCase();
      const { data: roomData, error: roomErr } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', cleanCode)
        .maybeSingle();

      if (roomErr) throw roomErr;
      if (!roomData) {
        setError(`Room "${cleanCode}" does not exist.`);
        return false;
      }

      const { data: existingPlayers } = await supabase
        .from('room_players')
        .select('*')
        .eq('room_code', cleanCode)
        .order('seat_index', { ascending: true });

      const alreadyIn = existingPlayers?.find((p) => p.player_id === localPlayerId);
      if (!alreadyIn) {
        if ((existingPlayers?.length || 0) >= roomData.max_players) {
          setError('Lobby is full.');
          return false;
        }
        const nextSeat = existingPlayers?.length || 0;
        const { error: joinErr } = await supabase.from('room_players').insert({
          room_code: cleanCode,
          player_id: localPlayerId,
          player_name: playerName || `Player ${nextSeat + 1}`,
          is_host: false,
          is_ready: false,
          seat_index: nextSeat,
        });
        if (joinErr) throw joinErr;
      }

      const url = new URL(window.location.href);
      url.searchParams.set('room', cleanCode);
      window.history.replaceState({}, '', url.toString());

      await fetchRoomSnapshot(cleanCode);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to join room');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const toggleReady = async () => {
    if (!supabase || !room) return;
    const me = players.find((p) => p.player_id === localPlayerId);
    if (!me) return;

    await supabase
      .from('room_players')
      .update({ is_ready: !me.is_ready })
      .eq('room_code', room.code)
      .eq('player_id', localPlayerId);
  };

  const startOnlineGame = async (initialState) => {
    if (!supabase || !room) return;
    await supabase.from('game_states').upsert({
      room_code: room.code,
      game_type: room.game_type,
      state: initialState,
      version: 1,
      updated_at: new Date().toISOString(),
    });

    await supabase
      .from('rooms')
      .update({ status: 'playing', updated_at: new Date().toISOString() })
      .eq('code', room.code);
  };

  const pushGameState = async (nextState) => {
    if (!supabase || !room) return;
    const nextVersion = (gameStateRow?.version || 0) + 1;
    const nowIso = new Date().toISOString();

    // Optimistic UI update: instant response with zero round-trip lag
    setGameStateRow({
      room_code: room.code,
      game_type: room.game_type,
      state: nextState,
      version: nextVersion,
      updated_at: nowIso,
    });

    await supabase.from('game_states').upsert({
      room_code: room.code,
      game_type: room.game_type,
      state: nextState,
      version: nextVersion,
      updated_at: nowIso,
    });
  };

  const leaveRoom = async () => {
    if (supabase && room) {
      await supabase
        .from('room_players')
        .delete()
        .eq('room_code', room.code)
        .eq('player_id', localPlayerId);
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
    setRoom(null);
    setPlayers([]);
    setGameStateRow(null);
    setError('');
  };

  return {
    localPlayerId,
    room,
    players,
    gameState: gameStateRow?.state || null,
    loading,
    error,
    setError,
    createRoom,
    joinRoom,
    toggleReady,
    startOnlineGame,
    pushGameState,
    leaveRoom,
    fetchRoomSnapshot,
  };
}
