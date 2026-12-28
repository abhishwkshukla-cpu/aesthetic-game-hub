export const GAMES = [
  {
    id: 'uno',
    name: 'Neon Uno',
    tagline: 'Classic cards, Wild +4 & UNO! callouts',
    maxPlayers: 4,
    minPlayers: 2,
    gradient: 'from-rose-500 via-fuchsia-500 to-indigo-500',
    accent: 'text-rose-400',
    emoji: '🃏',
  },
  {
    id: 'chess',
    name: 'Aether Chess',
    tagline: 'Full legal rules, matte board & AI',
    maxPlayers: 2,
    minPlayers: 2,
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    accent: 'text-emerald-400',
    emoji: '♟️',
  },
  {
    id: 'brain-dice',
    name: 'Brain Memory Dice',
    tagline: 'Memorize symbols, roll & combo match',
    maxPlayers: 2,
    minPlayers: 2,
    gradient: 'from-amber-500 via-orange-500 to-pink-500',
    accent: 'text-amber-400',
    emoji: '🎲',
  },
];

export function getGameMeta(gameId) {
  return GAMES.find((g) => g.id === gameId) || GAMES[0];
}
