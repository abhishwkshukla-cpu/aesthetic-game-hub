import React, { useEffect, useState } from 'react';
import { AudioProvider } from './contexts/AudioContext';
import DynamicBackground from './components/DynamicBackground';
import FloatingControls from './components/FloatingControls';
import LandingPage from './components/LandingPage';
import GameHub from './components/GameHub';
import OnlineLobby from './components/OnlineLobby';
import UnoGame from './games/uno/UnoGame';
import ChessGame, { createInitialChessState } from './games/chess/ChessGame';
import BrainDiceGame, { createInitialBrainDiceState } from './games/brain-dice/BrainDiceGame';
import DotsAndBoxesGame from './games/dots-boxes/DotsAndBoxesGame';
import { createInitialDotsBoxesState } from './games/dots-boxes/dotsEngine';
import { createInitialUnoState } from './games/uno/unoEngine';
import { getSavedPlayerName, savePlayerName } from './lib/supabaseClient';
import { useOnlineRoom } from './hooks/useOnlineRoom';

export default function App() {
  const [playerName, setPlayerName] = useState(() => getSavedPlayerName() || 'Player 1');
  const [screen, setScreen] = useState('landing'); // 'landing' | 'hub' | 'lobby' | 'game'
  const [selectedMode, setSelectedMode] = useState('ai'); // 'online' | 'ai'
  const [botGame, setBotGame] = useState(null); // { gameId, playersList, memoryGrid }
  const [onlineMemoryGrid, setOnlineMemoryGrid] = useState('4x4');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const online = useOnlineRoom();

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Auto-join if URL has ?room=XXXXXX
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setSelectedMode('online');
      online.joinRoom(roomParam, playerName).then((ok) => {
        if (ok) setScreen('lobby');
        else setScreen('hub');
      });
    }
  }, []);

  // Transition from lobby to game automatically when room status becomes 'playing'
  useEffect(() => {
    if (online.room?.status === 'playing' && screen === 'lobby') {
      setScreen('game');
    }
  }, [online.room?.status, screen]);

  const handlePlayerNameChange = (name) => {
    setPlayerName(name);
    savePlayerName(name);
  };

  const handleSelectMode = (mode) => {
    setSelectedMode(mode);
    setScreen('hub');
  };

  const handleLaunchBotGame = (gameId, { playerCount, memoryGrid = '4x4' }) => {
    const baseName = playerName.trim() || 'You';
    const playersList = [{ id: 'p1', name: baseName, isAI: false }];

    for (let i = 2; i <= playerCount; i++) {
      playersList.push({
        id: `bot_${i}`,
        name: `Bot ${i - 1}`,
        isAI: true,
      });
    }

    setBotGame({ gameId, playersList, memoryGrid });
    setScreen('game');
  };

  const handleCreateOnlineRoom = async (gameId, maxPlayers, opts = {}) => {
    if (opts.memoryGrid) setOnlineMemoryGrid(opts.memoryGrid);
    const code = await online.createRoom(gameId, playerName, maxPlayers);
    if (code) setScreen('lobby');
  };

  const handleJoinOnlineRoom = async (code) => {
    const ok = await online.joinRoom(code, playerName);
    if (ok) setScreen('lobby');
  };

  const handleStartOnlineGame = async () => {
    if (!online.room) return;
    const playersList = online.players.map((p) => ({
      id: p.player_id,
      name: p.player_name,
      isAI: false,
    }));

    let initialState = {};
    if (online.room.game_type === 'uno') {
      initialState = createInitialUnoState(playersList);
    } else if (online.room.game_type === 'chess') {
      initialState = createInitialChessState(playersList);
    } else if (online.room.game_type === 'brain-dice') {
      initialState = createInitialBrainDiceState(playersList, onlineMemoryGrid);
    } else if (online.room.game_type === 'dots-boxes') {
      initialState = createInitialDotsBoxesState(playersList);
    }

    await online.startOnlineGame(initialState);
    setScreen('game');
  };

  const handleExitGame = async () => {
    if (selectedMode === 'online') {
      await online.leaveRoom();
      setScreen('landing');
    } else {
      setBotGame(null);
      setScreen('hub');
    }
  };

  const activeGameId =
    selectedMode === 'online' ? online.room?.game_type : botGame?.gameId;

  const isGameplay = screen === 'game';
  const activeOnlineRoomCode = selectedMode === 'online' ? online.room?.code : null;

  return (
    <AudioProvider isGameplay={isGameplay} onlineRoomCode={activeOnlineRoomCode}>
      <div className="min-h-screen w-full bg-[#07090d] flex justify-center">
        <div className="max-w-[430px] w-full min-h-[100dvh] mx-auto relative overflow-x-hidden shadow-2xl bg-[#07090d] isolate">
          <DynamicBackground isGameplay={isGameplay} />
          <FloatingControls visible={isGameplay} />

          <div className="relative z-10 min-h-[100dvh]">
            {screen === 'landing' && (
              <LandingPage
                playerName={playerName}
                onPlayerNameChange={handlePlayerNameChange}
                onSelectMode={handleSelectMode}
                isOnline={isOnline}
              />
            )}

            {screen === 'hub' && (
              <GameHub
                mode={selectedMode}
                playerName={playerName}
                onBack={() => setScreen('landing')}
                onLaunchBotGame={handleLaunchBotGame}
                onCreateOnlineRoom={handleCreateOnlineRoom}
                onJoinOnlineRoom={handleJoinOnlineRoom}
                onlineError={online.error}
                onlineLoading={online.loading}
              />
            )}

            {screen === 'lobby' && (
              <OnlineLobby
                room={online.room}
                players={online.players}
                localPlayerId={online.localPlayerId}
                onToggleReady={online.toggleReady}
                onStartGame={handleStartOnlineGame}
                onLeave={async () => {
                  await online.leaveRoom();
                  setScreen('hub');
                }}
              />
            )}

            {screen === 'game' && activeGameId === 'uno' && (
              <UnoGame
                mode={selectedMode}
                playersList={botGame?.playersList}
                localPlayerId={online.localPlayerId}
                externalState={online.gameState}
                onPushState={online.pushGameState}
                onExit={handleExitGame}
              />
            )}

            {screen === 'game' && activeGameId === 'chess' && (
              <ChessGame
                mode={selectedMode}
                playersList={botGame?.playersList}
                localPlayerId={online.localPlayerId}
                externalState={online.gameState}
                onPushState={online.pushGameState}
                onExit={handleExitGame}
              />
            )}

            {screen === 'game' && activeGameId === 'brain-dice' && (
              <BrainDiceGame
                mode={selectedMode}
                playersList={botGame?.playersList}
                initialGrid={botGame?.memoryGrid || '4x4'}
                localPlayerId={online.localPlayerId}
                externalState={online.gameState}
                onPushState={online.pushGameState}
                onExit={handleExitGame}
              />
            )}

            {screen === 'game' && activeGameId === 'dots-boxes' && (
              <DotsAndBoxesGame
                mode={selectedMode}
                playersList={botGame?.playersList}
                localPlayerId={online.localPlayerId}
                externalState={online.gameState}
                onPushState={online.pushGameState}
                onExit={handleExitGame}
              />
            )}
          </div>
        </div>
      </div>
    </AudioProvider>
  );
}
