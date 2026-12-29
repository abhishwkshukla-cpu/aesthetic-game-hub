export const GAMES = [
  {
    id: 'uno',
    name: 'Uno',
    tagline: '108-card classic, Wild +4, UNO! callouts & smart bots',
    maxPlayers: 4,
    minPlayers: 2,
    emoji: '🃏',
  },
  {
    id: 'chess',
    name: 'Chess',
    tagline: 'Full legal rules, castling, en passant, promotion & AI',
    maxPlayers: 2,
    minPlayers: 2,
    emoji: '♟️',
  },
  {
    id: 'brain-dice',
    name: 'Memory Match',
    tagline: 'Monochrome animal pairs, quick reveal & shuffle challenge',
    maxPlayers: 2,
    minPlayers: 2,
    emoji: '🐾',
  },
  {
    id: 'dots-boxes',
    name: 'Dots & Boxes',
    tagline: '12×12 grid, strategic box captures & up to 4 players',
    maxPlayers: 4,
    minPlayers: 2,
    emoji: '⬜',
  },
];

export function getGameMeta(gameId) {
  return GAMES.find((g) => g.id === gameId) || GAMES[0];
}
