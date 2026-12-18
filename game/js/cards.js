// cards.js — element data, deck construction, and the pure power math.
// Foxfire Duel: Flame > Leaf > Tide > Flame. A trump card gains +3.
// Moon is wild: it counts as trump against anything except another Moon,
// but its printed power is low.

export const ELEMENTS = {
  flame: { name: 'Flame', beats: 'leaf', color: '#e4572e', soft: '#f7a072', tag: 'spark' },
  leaf:  { name: 'Leaf',  beats: 'tide', color: '#4c956c', soft: '#9bc53d', tag: 'seed' },
  tide:  { name: 'Tide',  beats: 'flame', color: '#277da1', soft: '#6ec1d8', tag: 'drop' },
  moon:  { name: 'Moon',  beats: null,   color: '#7b6d9e', soft: '#cdbfe8', tag: 'glimmer' },
};

export const SPECIALS = {
  ember: { name: 'Ember', text: 'Ember: +2 more if trump.' },
  dew:   { name: 'Dew',   text: 'Dew shield: a loss becomes a draw.' },
  gust:  { name: 'Gust',  text: 'Gust scout: press G to verify the clue.' },
};

const NAMES = {
  flame: ['Cinder', 'Kindling', 'Lanternwick', 'Bonfire', 'Foxspark', 'Emberlyn', 'Pyre', 'Sunmane'],
  leaf:  ['Sprout', 'Fern', 'Briar', 'Willowshade', 'Thicket', 'Mossveil', 'Eldergrove', 'Canopy'],
  tide:  ['Puddle', 'Ripple', 'Brook', 'Rainveil', 'Undertow', 'Moonpool', 'Cascade', 'Deepcurrent'],
  moon:  ['Pale Crescent', 'Half Moon', 'Silver Gibbous', 'Quiet Full Moon'],
};

// Which printed cards carry a special (two copies of each special in the deck).
const SPECIAL_AT = { 'flame-6': 'ember', 'flame-8': 'ember', 'tide-5': 'dew', 'tide-7': 'dew', 'leaf-4': 'gust', 'leaf-7': 'gust' };

let nextId = 1;
export function makeCard(element, power) {
  const names = NAMES[element];
  const idx = element === 'moon' ? power - 1 : power - 2;
  return {
    id: nextId++,
    element,
    power,
    name: names[Math.max(0, Math.min(names.length - 1, idx))],
    special: SPECIAL_AT[`${element}-${power}`] ?? null,
    cost: Math.max(1, Math.ceil(power / 3)),
  };
}

/** A fresh 28-card deck: Flame/Leaf/Tide 2–9, Moon 1–4. */
export function buildDeck() {
  const deck = [];
  for (const el of ['flame', 'leaf', 'tide'])
    for (let p = 2; p <= 9; p++) deck.push(makeCard(el, p));
  for (let p = 1; p <= 4; p++) deck.push(makeCard('moon', p));
  return deck;
}

/** True when card `a` is trump against card `b`. */
export function isTrump(a, b) {
  if (a.element === 'moon') return b.element !== 'moon';
  if (b.element === 'moon') return false;
  return ELEMENTS[a.element].beats === b.element;
}

/**
 * Effective power of `card` against `foe`, with the arithmetic spelled out
 * for the clash display, e.g. { total: 10, parts: ['7', '+3 trump'] }.
 */
export function effectivePower(card, foe) {
  const parts = [String(card.power)];
  let total = card.power;
  if (isTrump(card, foe)) {
    total += 3;
    parts.push(card.element === 'moon' ? '+3 wild trump' : '+3 trump');
    if (card.special === 'ember') { total += 2; parts.push('+2 ember'); }
  }
  return { total, parts, trump: isTrump(card, foe) };
}

/**
 * Resolve one clash. Returns { winner: 'player'|'fox'|'draw', player, fox,
 * shielded } where player/fox are effectivePower results. A Dew card that
 * would lose turns the loss into a draw.
 */
export function resolveClash(playerCard, foxCard) {
  const player = effectivePower(playerCard, foxCard);
  const fox = effectivePower(foxCard, playerCard);
  let winner = player.total > fox.total ? 'player' : player.total < fox.total ? 'fox' : 'draw';
  let shielded = false;
  if (winner === 'fox' && playerCard.special === 'dew') { winner = 'draw'; shielded = true; }
  if (winner === 'player' && foxCard.special === 'dew') { winner = 'draw'; shielded = true; }
  return { winner, player, fox, shielded };
}
