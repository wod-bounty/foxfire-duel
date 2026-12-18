// duel.js — match state and round flow. Pure logic, no DOM, so it can be
// exercised headlessly under Node as well as in the browser.
//
// A match: the player holds 5 cards and the fox 6, and draw back up each round. The fox
// commits a hidden card, then leaves a pawprint clue naming an element —
// true 75% of the time, a bluff 25%. Round winner lights a lantern; first
// to 4 lanterns wins. After 9 rounds the side with more lanterns wins; a
// tie goes to a sudden-death 10th round, and if that round is drawn the
// fox (the house spirit) wins.

import { buildDeck, resolveClash } from './cards.js';

export const HAND_SIZE = 5;
export const FOX_HAND_SIZE = 6; // the grove is the fox's home; it holds six
export const LANTERNS_TO_WIN = 4;
export const REGULATION_ROUNDS = 9;
export const CLUE_TRUTH_RATE = 0.75;

/** Small deterministic RNG (mulberry32) so screenshot states can be seeded. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newMatch(seed = (Math.random() * 2 ** 31) >>> 0) {
  const rng = makeRng(seed);
  const state = {
    rng,
    deck: shuffle(buildDeck(), rng),
    discard: [],
    playerHand: [],
    foxHand: [],
    playerLanterns: 0,
    foxLanterns: 0,
    round: 0,
    phase: 'title', // title | choose | reveal | over
    foxCard: null, // committed hidden card for this round
    clue: null, // element named by the pawprint
    clueTrue: false,
    clueVerified: false, // a Gust scout made the clue guaranteed true
    lastClash: null, // { playerCard, foxCard, result, round }
    winner: null, // 'player' | 'fox'
    log: [],
  };
  return state;
}

function draw(state, hand, count = 1) {
  for (let n = 0; n < count; n++) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard.splice(0), state.rng);
      if (state.deck.length === 0) return;
    }
    hand.push(state.deck.pop());
  }
}

function drawUp(state) {
  while (state.playerHand.length < HAND_SIZE) draw(state, state.playerHand);
  while (state.foxHand.length < FOX_HAND_SIZE) draw(state, state.foxHand);
}

/** The fox commits a card: it favours mid-strength cards, saves its best
 *  for when it is behind, and rarely leads with a Moon. */
function foxPick(state) {
  const hand = state.foxHand;
  const behind = state.foxLanterns < state.playerLanterns;
  const scored = hand.map((card) => {
    let score = card.power * 1.5 + state.rng() * 2.2;
    if (card.element === 'moon') score -= 3;
    if (card.special) score += 0.8;
    if (!behind && card.power >= 9) score -= 1.2; // occasionally save the very best
    if (behind) score += card.power * 0.5;
    return { card, score };
  }).sort((a, b) => b.score - a.score);
  const pick = scored[0].card;
  state.foxHand = hand.filter((c) => c.id !== pick.id);
  return pick;
}

function makeClue(state) {
  const truthful = state.rng() < CLUE_TRUTH_RATE;
  if (truthful) {
    state.clue = state.foxCard.element;
    state.clueTrue = true;
  } else {
    const others = ['flame', 'leaf', 'tide', 'moon'].filter((e) => e !== state.foxCard.element);
    state.clue = others[Math.floor(state.rng() * others.length)];
    state.clueTrue = false;
  }
  state.clueVerified = false;
}

/** Begin the next round: draw up, fox commits, clue is left. */
export function startRound(state) {
  state.round += 1;
  drawUp(state);
  state.foxCard = foxPick(state);
  makeClue(state);
  state.phase = 'choose';
  return state;
}

export function startMatch(state) {
  state.playerLanterns = 0;
  state.foxLanterns = 0;
  state.round = 0;
  state.winner = null;
  state.lastClash = null;
  state.log = [];
  drawUp(state);
  return startRound(state);
}

/** Spend a Gust card from the player's hand to verify the clue. The Gust
 *  is discarded and replaced, so the hand stays at five. Returns success. */
export function useGust(state) {
  if (state.phase !== 'choose' || state.clueVerified) return false;
  const gust = state.playerHand.find((c) => c.special === 'gust');
  if (!gust) return false;
  state.playerHand = state.playerHand.filter((c) => c.id !== gust.id);
  state.discard.push(gust);
  draw(state, state.playerHand);
  state.clue = state.foxCard.element;
  state.clueTrue = true;
  state.clueVerified = true;
  return true;
}

function matchWinner(state) {
  if (state.playerLanterns >= LANTERNS_TO_WIN) return 'player';
  if (state.foxLanterns >= LANTERNS_TO_WIN) return 'fox';
  if (state.round >= REGULATION_ROUNDS && state.playerLanterns !== state.foxLanterns)
    return state.playerLanterns > state.foxLanterns ? 'player' : 'fox';
  if (state.round > REGULATION_ROUNDS) // sudden-death round played
    return state.playerLanterns > state.foxLanterns ? 'player' : 'fox';
  return null;
}

/** Player plays hand[index]; resolves the clash and lights a lantern. */
export function playCard(state, index) {
  if (state.phase !== 'choose') return null;
  const playerCard = state.playerHand[index];
  if (!playerCard) return null;
  state.playerHand = state.playerHand.filter((c) => c.id !== playerCard.id);
  const result = resolveClash(playerCard, state.foxCard);
  if (result.winner === 'player') state.playerLanterns += 1;
  if (result.winner === 'fox') state.foxLanterns += 1;
  state.lastClash = { playerCard, foxCard: state.foxCard, result, round: state.round, clueWasTrue: state.clueTrue };
  state.discard.push(playerCard, state.foxCard);
  state.log.push({ round: state.round, winner: result.winner });
  state.phase = 'reveal';
  state.winner = matchWinner(state);
  return state.lastClash;
}

/** Advance from the reveal: either the match ends or a new round begins. */
export function nextStep(state) {
  if (state.phase !== 'reveal') return state;
  if (state.winner) {
    state.phase = 'over';
    return state;
  }
  return startRound(state);
}
