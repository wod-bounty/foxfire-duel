// shots.js — deterministic scenes for screenshots: ?shot=title|table|win|loss
// Each builds a real match state and renders it through the normal renderer,
// so screenshots show exactly what a player sees.

import { makeCard, resolveClash } from './cards.js';
import { newMatch } from './duel.js';

function baseState() {
  const s = newMatch(20261218);
  s.playerHand = [
    makeCard('flame', 7), makeCard('leaf', 4), makeCard('tide', 9),
    makeCard('moon', 3), makeCard('tide', 5),
  ];
  s.foxHand = [makeCard('leaf', 6), makeCard('flame', 5), makeCard('tide', 8), makeCard('leaf', 3), makeCard('moon', 2)];
  return s;
}

/** Rich mid-duel table: partly lit lanterns, a clue, last clash math, full hand. */
function tableState() {
  const s = baseState();
  s.phase = 'choose';
  s.round = 5;
  s.playerLanterns = 3;
  s.foxLanterns = 2;
  const playerCard = makeCard('flame', 7);
  const foxCard = makeCard('leaf', 8);
  s.lastClash = {
    playerCard, foxCard, round: 4, clueWasTrue: true,
    result: resolveClash(playerCard, foxCard), // 7 +3 trump = 10 vs 8
  };
  s.foxCard = makeCard('tide', 6); // hidden; clue says Tide
  s.clue = 'tide';
  s.clueTrue = true;
  s.clueVerified = false;
  return s;
}

function endState(winner) {
  const s = baseState();
  s.phase = 'over';
  s.winner = winner;
  s.round = 8;
  s.playerLanterns = winner === 'player' ? 4 : 2;
  s.foxLanterns = winner === 'player' ? 2 : 4;
  return s;
}

/** Returns { state, foxLine } for a shot name, or null for normal play. */
export function shotState(name) {
  switch (name) {
    case 'title': { const s = baseState(); s.phase = 'title'; return { state: s }; }
    case 'table': return { state: tableState(), foxLine: '"Three lanterns each would be polite. I am not polite."' };
    case 'win': return { state: endState('player') };
    case 'loss': return { state: endState('fox') };
    default: return null;
  }
}
