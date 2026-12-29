export const GRID_BOXES = 12; // 12x12 boxes = 13x13 dots

export const PLAYER_COLORS = [
  { hex: '#EF4444', bg: 'bg-[#EF4444]', ring: 'ring-[#EF4444]', name: 'Red' },
  { hex: '#3B82F6', bg: 'bg-[#3B82F6]', ring: 'ring-[#3B82F6]', name: 'Blue' },
  { hex: '#10B981', bg: 'bg-[#10B981]', ring: 'ring-[#10B981]', name: 'Green' },
  { hex: '#F59E0B', bg: 'bg-[#F59E0B]', ring: 'ring-[#F59E0B]', name: 'Yellow' },
];

export function createInitialDotsBoxesState(playersList) {
  // hLines: 13 rows x 12 cols -> null or playerIndex (0..3)
  const hLines = Array.from({ length: GRID_BOXES + 1 }, () =>
    Array(GRID_BOXES).fill(null)
  );
  // vLines: 12 rows x 13 cols -> null or playerIndex (0..3)
  const vLines = Array.from({ length: GRID_BOXES }, () =>
    Array(GRID_BOXES + 1).fill(null)
  );
  // boxes: 12 rows x 12 cols -> null or playerIndex (0..3)
  const boxes = Array.from({ length: GRID_BOXES }, () =>
    Array(GRID_BOXES).fill(null)
  );

  const scores = {};
  for (const p of playersList) {
    scores[p.id] = 0;
  }

  return {
    players: playersList,
    hLines,
    vLines,
    boxes,
    scores,
    currentTurn: 0,
    lastLine: null, // { type: 'h'|'v', r, c }
    winnerId: null,
    lastAction: `${playersList[0].name}'s turn`,
  };
}

function countBoxSides(hLines, vLines, r, c) {
  let count = 0;
  if (hLines[r][c] !== null) count++;
  if (hLines[r + 1][c] !== null) count++;
  if (vLines[r][c] !== null) count++;
  if (vLines[r][c + 1] !== null) count++;
  return count;
}

export function applyDotsMove(state, playerId, type, r, c) {
  if (state.winnerId) return state;
  const activePlayer = state.players[state.currentTurn];
  if (!activePlayer || activePlayer.id !== playerId) return state;

  if (type === 'h' && state.hLines[r]?.[c] !== null) return state;
  if (type === 'v' && state.vLines[r]?.[c] !== null) return state;

  const nextH = state.hLines.map((row) => [...row]);
  const nextV = state.vLines.map((row) => [...row]);
  const nextBoxes = state.boxes.map((row) => [...row]);

  const pIdx = state.currentTurn;
  if (type === 'h') nextH[r][c] = pIdx;
  else nextV[r][c] = pIdx;

  // Check adjacent boxes completed by this line
  const candidates = [];
  if (type === 'h') {
    if (r > 0) candidates.push([r - 1, c]);
    if (r < GRID_BOXES) candidates.push([r, c]);
  } else {
    if (c > 0) candidates.push([r, c - 1]);
    if (c < GRID_BOXES) candidates.push([r, c]);
  }

  let claimedCount = 0;
  for (const [br, bc] of candidates) {
    if (nextBoxes[br][bc] === null && countBoxSides(nextH, nextV, br, bc) === 4) {
      nextBoxes[br][bc] = pIdx;
      claimedCount++;
    }
  }

  const nextScores = {
    ...state.scores,
    [activePlayer.id]: (state.scores[activePlayer.id] || 0) + claimedCount,
  };

  // Check if all 144 boxes are claimed
  let totalClaimed = 0;
  for (let br = 0; br < GRID_BOXES; br++) {
    for (let bc = 0; bc < GRID_BOXES; bc++) {
      if (nextBoxes[br][bc] !== null) totalClaimed++;
    }
  }

  const allDone = totalClaimed === GRID_BOXES * GRID_BOXES;
  let winnerId = null;

  if (allDone) {
    let bestScore = -1;
    let winners = [];
    for (const p of state.players) {
      const sc = nextScores[p.id] || 0;
      if (sc > bestScore) {
        bestScore = sc;
        winners = [p.id];
      } else if (sc === bestScore) {
        winners.push(p.id);
      }
    }
    winnerId = winners.length === 1 ? winners[0] : 'draw';
  }

  // Extra turn if a box was claimed!
  const nextTurn =
    claimedCount > 0 ? state.currentTurn : (state.currentTurn + 1) % state.players.length;
  const nextPlayer = state.players[nextTurn];

  return {
    ...state,
    hLines: nextH,
    vLines: nextV,
    boxes: nextBoxes,
    scores: nextScores,
    currentTurn: nextTurn,
    lastLine: { type, r, c },
    winnerId,
    lastAction: allDone
      ? 'Board complete!'
      : claimedCount > 0
      ? `${activePlayer.name} +${claimedCount} box! Extra turn`
      : `${nextPlayer.name}'s turn`,
  };
}

export function pickDotsBotMove(state) {
  const available = [];
  const scoringMoves = [];
  const safeMoves = [];

  const evalLine = (type, r, c) => {
    const adj = [];
    if (type === 'h') {
      if (r > 0) adj.push([r - 1, c]);
      if (r < GRID_BOXES) adj.push([r, c]);
    } else {
      if (c > 0) adj.push([r, c - 1]);
      if (c < GRID_BOXES) adj.push([r, c]);
    }
    let completes = false;
    let createsThird = false;
    for (const [br, bc] of adj) {
      const sides = countBoxSides(state.hLines, state.vLines, br, bc);
      if (sides === 3) completes = true;
      if (sides === 2) createsThird = true;
    }
    if (completes) scoringMoves.push({ type, r, c });
    else if (!createsThird) safeMoves.push({ type, r, c });
    available.push({ type, r, c });
  };

  for (let r = 0; r <= GRID_BOXES; r++) {
    for (let c = 0; c < GRID_BOXES; c++) {
      if (state.hLines[r][c] === null) evalLine('h', r, c);
    }
  }
  for (let r = 0; r < GRID_BOXES; r++) {
    for (let c = 0; c <= GRID_BOXES; c++) {
      if (state.vLines[r][c] === null) evalLine('v', r, c);
    }
  }

  if (scoringMoves.length > 0) {
    return scoringMoves[Math.floor(Math.random() * scoringMoves.length)];
  }
  if (safeMoves.length > 0) {
    return safeMoves[Math.floor(Math.random() * safeMoves.length)];
  }
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }
  return null;
}
