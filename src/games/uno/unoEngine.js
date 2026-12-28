export const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];

export const COLOR_STYLES = {
  red: {
    bg: 'bg-[#B91C1C]',
    ring: 'ring-red-400',
    pill: 'bg-[#B91C1C]',
    label: 'Red',
  },
  blue: {
    bg: 'bg-[#1D4ED8]',
    ring: 'ring-blue-400',
    pill: 'bg-[#1D4ED8]',
    label: 'Blue',
  },
  green: {
    bg: 'bg-[#15803D]',
    ring: 'ring-emerald-400',
    pill: 'bg-[#15803D]',
    label: 'Green',
  },
  yellow: {
    bg: 'bg-[#CA8A04]',
    ring: 'ring-amber-300',
    pill: 'bg-[#CA8A04]',
    label: 'Yellow',
  },
  wild: {
    bg: 'bg-[#272B38]',
    ring: 'ring-slate-300',
    pill: 'bg-[#272B38]',
    label: 'Wild',
  },
};

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createDeck() {
  const deck = [];
  let uid = 0;

  for (const color of UNO_COLORS) {
    deck.push({ id: `c_${uid++}`, color, value: '0' });
    for (let n = 1; n <= 9; n++) {
      deck.push({ id: `c_${uid++}`, color, value: String(n) });
      deck.push({ id: `c_${uid++}`, color, value: String(n) });
    }
    for (const action of ['skip', 'reverse', 'draw2']) {
      deck.push({ id: `c_${uid++}`, color, value: action });
      deck.push({ id: `c_${uid++}`, color, value: action });
    }
  }

  for (let i = 0; i < 4; i++) {
    deck.push({ id: `c_${uid++}`, color: 'wild', value: 'wild' });
    deck.push({ id: `c_${uid++}`, color: 'wild', value: 'wild4' });
  }

  return shuffle(deck);
}

export function createInitialUnoState(playersList) {
  let deck = createDeck();
  const hands = {};

  for (const p of playersList) {
    hands[p.id] = deck.slice(0, 7);
    deck = deck.slice(7);
  }

  let firstIdx = deck.findIndex((c) => c.color !== 'wild');
  if (firstIdx === -1) firstIdx = 0;
  const firstCard = deck[firstIdx];
  deck.splice(firstIdx, 1);

  return {
    players: playersList,
    hands,
    deck,
    discardPile: [firstCard],
    activeColor: firstCard.color === 'wild' ? 'red' : firstCard.color,
    currentTurn: 0,
    direction: 1,
    hasDrawnThisTurn: false,
    unoCalled: {},
    winnerId: null,
    lastAction: `${playersList[0].name}'s turn`,
  };
}

export function isCardPlayable(card, topCard, activeColor) {
  if (!card || !topCard) return false;
  if (card.color === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === topCard.value) return true;
  return false;
}

function drawFromDeck(deck, discardPile, count) {
  let currentDeck = [...deck];
  let currentDiscard = [...discardPile];
  const drawn = [];

  for (let i = 0; i < count; i++) {
    if (currentDeck.length === 0) {
      if (currentDiscard.length <= 1) break;
      const top = currentDiscard[currentDiscard.length - 1];
      currentDeck = shuffle(currentDiscard.slice(0, -1));
      currentDiscard = [top];
    }
    const card = currentDeck.pop();
    if (card) drawn.push(card);
  }

  return { drawn, deck: currentDeck, discardPile: currentDiscard };
}

export function applyUnoPlay(state, playerId, cardId, chosenColor = null) {
  if (state.winnerId) return state;
  const currentPlayer = state.players[state.currentTurn];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;

  const hand = state.hands[playerId] || [];
  const cardIndex = hand.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) return state;

  const card = hand[cardIndex];
  const topCard = state.discardPile[state.discardPile.length - 1];
  if (!isCardPlayable(card, topCard, state.activeColor)) return state;

  let nextHand = hand.filter((c) => c.id !== cardId);
  let nextDeck = [...state.deck];
  let nextDiscard = [...state.discardPile, card];
  let nextDirection = state.direction;
  const nextColor = card.color === 'wild' ? chosenColor || 'red' : card.color;
  const playerCount = state.players.length;
  let step = 1;
  let actionMsg = `${currentPlayer.name} played ${card.value.toUpperCase()}`;

  // Mandatory UNO! check when down to 1 card
  const nextUnoCalled = { ...state.unoCalled };
  if (nextHand.length === 1 && !nextUnoCalled[playerId]) {
    const res = drawFromDeck(nextDeck, nextDiscard, 2);
    nextHand = [...nextHand, ...res.drawn];
    nextDeck = res.deck;
    nextDiscard = res.discardPile;
    actionMsg = `${currentPlayer.name} forgot UNO! (+2 penalty)`;
  }

  if (nextHand.length !== 1) {
    nextUnoCalled[playerId] = false;
  }

  if (nextHand.length === 0) {
    return {
      ...state,
      hands: { ...state.hands, [playerId]: nextHand },
      deck: nextDeck,
      discardPile: nextDiscard,
      activeColor: nextColor,
      hasDrawnThisTurn: false,
      winnerId: playerId,
      lastAction: `${currentPlayer.name} wins Uno!`,
    };
  }

  const nextHands = { ...state.hands, [playerId]: nextHand };

  if (card.value === 'reverse') {
    if (playerCount === 2) {
      step = 2; // In 2-player mode, Reverse acts like Skip -> turn returns to current player
      actionMsg = `${currentPlayer.name} played Reverse (plays again!)`;
    } else {
      nextDirection = state.direction * -1;
      actionMsg = `${currentPlayer.name} reversed direction`;
    }
  } else if (card.value === 'skip') {
    step = 2;
    actionMsg = `${currentPlayer.name} skipped next player`;
  } else if (card.value === 'draw2') {
    const victimIdx = (state.currentTurn + nextDirection + playerCount) % playerCount;
    const victim = state.players[victimIdx];
    const res = drawFromDeck(nextDeck, nextDiscard, 2);
    nextHands[victim.id] = [...(nextHands[victim.id] || []), ...res.drawn];
    nextDeck = res.deck;
    nextDiscard = res.discardPile;
    step = 2;
    actionMsg = `${currentPlayer.name} hit ${victim.name} with +2!`;
  } else if (card.value === 'wild4') {
    const victimIdx = (state.currentTurn + nextDirection + playerCount) % playerCount;
    const victim = state.players[victimIdx];
    const res = drawFromDeck(nextDeck, nextDiscard, 4);
    nextHands[victim.id] = [...(nextHands[victim.id] || []), ...res.drawn];
    nextDeck = res.deck;
    nextDiscard = res.discardPile;
    step = 2;
    actionMsg = `${currentPlayer.name} played Wild +4 (${COLOR_STYLES[nextColor].label}) on ${victim.name}!`;
  } else if (card.value === 'wild') {
    actionMsg = `${currentPlayer.name} chose ${COLOR_STYLES[nextColor].label}`;
  }

  const nextTurn = (state.currentTurn + step * nextDirection + playerCount * 2) % playerCount;

  return {
    ...state,
    hands: nextHands,
    deck: nextDeck,
    discardPile: nextDiscard,
    activeColor: nextColor,
    currentTurn: nextTurn,
    direction: nextDirection,
    hasDrawnThisTurn: false,
    unoCalled: nextUnoCalled,
    lastAction: actionMsg,
  };
}

export function applyUnoDraw(state, playerId) {
  if (state.winnerId || state.hasDrawnThisTurn) return state;
  const currentPlayer = state.players[state.currentTurn];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;

  const res = drawFromDeck(state.deck, state.discardPile, 1);
  const nextHand = [...(state.hands[playerId] || []), ...res.drawn];

  return {
    ...state,
    hands: { ...state.hands, [playerId]: nextHand },
    deck: res.deck,
    discardPile: res.discardPile,
    hasDrawnThisTurn: true,
    unoCalled: { ...state.unoCalled, [playerId]: false },
    lastAction: `${currentPlayer.name} drew a card`,
  };
}

export function applyUnoPass(state, playerId) {
  if (state.winnerId || !state.hasDrawnThisTurn) return state;
  const currentPlayer = state.players[state.currentTurn];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;

  const playerCount = state.players.length;
  const nextTurn = (state.currentTurn + state.direction + playerCount) % playerCount;

  return {
    ...state,
    currentTurn: nextTurn,
    hasDrawnThisTurn: false,
    lastAction: `${currentPlayer.name} passed turn`,
  };
}

export function pickAIMove(state, aiPlayerId) {
  const hand = state.hands[aiPlayerId] || [];
  const topCard = state.discardPile[state.discardPile.length - 1];
  const playable = hand.filter((c) => isCardPlayable(c, topCard, state.activeColor));

  if (playable.length === 0) {
    return state.hasDrawnThisTurn ? { type: 'pass' } : { type: 'draw' };
  }

  const nonWild = playable.find((c) => c.color !== 'wild');
  const chosen = nonWild || playable[0];

  const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
  for (const c of hand) {
    if (c.color !== 'wild') counts[c.color]++;
  }
  const bestColor = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

  return {
    type: 'play',
    cardId: chosen.id,
    chosenColor: chosen.color === 'wild' ? bestColor : null,
    shouldCallUno: hand.length === 2,
  };
}

export function formatCardLabel(value) {
  switch (value) {
    case 'skip':
      return '⊘';
    case 'reverse':
      return '⇄';
    case 'draw2':
      return '+2';
    case 'wild':
      return '★';
    case 'wild4':
      return '+4';
    default:
      return value;
  }
}
