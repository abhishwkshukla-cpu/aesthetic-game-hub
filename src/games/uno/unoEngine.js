export const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];

export const COLOR_STYLES = {
  red: {
    hex: '#ED1C24',
    bg: 'bg-[#ED1C24]',
    text: 'text-[#ED1C24]',
    pill: 'bg-[#ED1C24]',
    label: 'Red',
  },
  blue: {
    hex: '#0072BC',
    bg: 'bg-[#0072BC]',
    text: 'text-[#0072BC]',
    pill: 'bg-[#0072BC]',
    label: 'Blue',
  },
  green: {
    hex: '#00A651',
    bg: 'bg-[#00A651]',
    text: 'text-[#00A651]',
    pill: 'bg-[#00A651]',
    label: 'Green',
  },
  yellow: {
    hex: '#FFDE00',
    bg: 'bg-[#FFDE00]',
    text: 'text-[#D97706]',
    pill: 'bg-[#FFDE00]',
    label: 'Yellow',
  },
  wild: {
    hex: '#111827',
    bg: 'bg-[#111827]',
    text: 'text-[#111827]',
    pill: 'bg-[#111827]',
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
    unoPendingPlayerId: null,
    winnerId: null,
    lastAction: `${playersList[0].name}'s turn`,
  };
}

export function isCardPlayable(card, topCard, activeColor, hand = []) {
  if (!card || !topCard) return false;
  if (card.value === 'wild4') {
    // Official Uno Rule: Wild Draw Four is legal ONLY when player holds NO card matching activeColor
    const hasMatchingColor = hand.some((c) => c.color === activeColor);
    return !hasMatchingColor;
  }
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
  if (!isCardPlayable(card, topCard, state.activeColor, hand)) return state;

  const nextHand = hand.filter((c) => c.id !== cardId);
  let nextDeck = [...state.deck];
  let nextDiscard = [...state.discardPile, card];
  let nextDirection = state.direction;
  const nextColor = card.color === 'wild' ? chosenColor || 'red' : card.color;
  const playerCount = state.players.length;
  let step = 1;
  let actionMsg = `${currentPlayer.name} played ${card.value.toUpperCase()}`;

  const nextHands = { ...state.hands, [playerId]: nextHand };
  const nextUnoCalled = { ...state.unoCalled };

  if (nextHand.length === 0) {
    return {
      ...state,
      hands: nextHands,
      deck: nextDeck,
      discardPile: nextDiscard,
      activeColor: nextColor,
      hasDrawnThisTurn: false,
      unoPendingPlayerId: null,
      winnerId: playerId,
      lastAction: `${currentPlayer.name} wins Uno!`,
    };
  }

  // Keep unoCalled[playerId] if player armed UNO! at 2 cards; clear if > 1 card
  if (nextHand.length > 1) {
    nextUnoCalled[playerId] = false;
  }

  let nextPendingUno = state.unoPendingPlayerId;
  if (nextHand.length === 1 && !nextUnoCalled[playerId]) {
    nextPendingUno = playerId;
  } else if (nextPendingUno === playerId && nextHand.length !== 1) {
    nextPendingUno = null;
  }

  if (card.value === 'reverse') {
    if (playerCount === 2) {
      step = 2;
      actionMsg = `${currentPlayer.name} played Reverse (plays again!)`;
    } else {
      nextDirection = state.direction * -1;
      actionMsg = `${currentPlayer.name} reversed direction`;
    }
  } else if (card.value === 'skip') {
    const victimIdx = (state.currentTurn + nextDirection + playerCount) % playerCount;
    const victim = state.players[victimIdx];
    step = 2;
    actionMsg = `${victim.name} was skipped!`;
  } else if (card.value === 'draw2') {
    const victimIdx = (state.currentTurn + nextDirection + playerCount) % playerCount;
    const victim = state.players[victimIdx];
    const res = drawFromDeck(nextDeck, nextDiscard, 2);
    nextHands[victim.id] = [...(nextHands[victim.id] || []), ...res.drawn];
    nextDeck = res.deck;
    nextDiscard = res.discardPile;
    if (victim.id === nextPendingUno) nextPendingUno = null;
    step = 2;
    actionMsg = `${victim.name} drew +2 & skipped`;
  } else if (card.value === 'wild4') {
    const victimIdx = (state.currentTurn + nextDirection + playerCount) % playerCount;
    const victim = state.players[victimIdx];
    const res = drawFromDeck(nextDeck, nextDiscard, 4);
    nextHands[victim.id] = [...(nextHands[victim.id] || []), ...res.drawn];
    nextDeck = res.deck;
    nextDiscard = res.discardPile;
    if (victim.id === nextPendingUno) nextPendingUno = null;
    step = 2;
    actionMsg = `${victim.name} drew +4 & skipped • Color: ${COLOR_STYLES[nextColor].label}`;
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
    unoPendingPlayerId: nextPendingUno,
    lastAction: actionMsg,
  };
}

export function applyUnoDraw(state, playerId) {
  if (state.winnerId || state.hasDrawnThisTurn) return state;
  const currentPlayer = state.players[state.currentTurn];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;

  const res = drawFromDeck(state.deck, state.discardPile, 1);
  const drawnCard = res.drawn[0];
  const nextHand = [...(state.hands[playerId] || []), ...res.drawn];
  const topCard = state.discardPile[state.discardPile.length - 1];
  const canPlayDrawn = drawnCard ? isCardPlayable(drawnCard, topCard, state.activeColor) : false;

  return {
    ...state,
    hands: { ...state.hands, [playerId]: nextHand },
    deck: res.deck,
    discardPile: res.discardPile,
    hasDrawnThisTurn: true,
    autoPassPending: !canPlayDrawn,
    unoCalled: { ...state.unoCalled, [playerId]: false },
    unoPendingPlayerId:
      state.unoPendingPlayerId === playerId ? null : state.unoPendingPlayerId,
    lastAction: canPlayDrawn
      ? `${currentPlayer.name} drew a playable card!`
      : 'No playable card — passing turn...',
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
    autoPassPending: false,
    lastAction: `${currentPlayer.name} passed turn`,
  };
}

export function applyUnoPenaltyCatch(state, targetPlayerId) {
  if (state.winnerId) return state;
  const target = state.players.find((p) => p.id === targetPlayerId);
  if (!target) return state;
  if ((state.hands[targetPlayerId]?.length || 0) !== 1 || state.unoCalled?.[targetPlayerId]) {
    return state;
  }

  const res = drawFromDeck(state.deck, state.discardPile, 2);
  const nextHand = [...(state.hands[targetPlayerId] || []), ...res.drawn];

  return {
    ...state,
    hands: { ...state.hands, [targetPlayerId]: nextHand },
    deck: res.deck,
    discardPile: res.discardPile,
    unoPendingPlayerId: null,
    lastAction: `Caught ${target.name} without UNO! (+2 cards)`,
  };
}

export function pickAIMove(state, aiPlayerId) {
  const hand = state.hands[aiPlayerId] || [];
  const topCard = state.discardPile[state.discardPile.length - 1];
  const playable = hand.filter((c) => isCardPlayable(c, topCard, state.activeColor, hand));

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
  };
}

export function formatCardCorner(value) {
  switch (value) {
    case 'skip':
      return '⊘';
    case 'reverse':
      return '⇄';
    case 'draw2':
      return '+2';
    case 'wild':
      return 'W';
    case 'wild4':
      return '+4';
    default:
      return value;
  }
}
