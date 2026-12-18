// render.js — all DOM rendering: screens, cards, the fox, lanterns, clue.
// Pure presentation: it reads match state and calls back into main.js.

import { ELEMENTS, SPECIALS } from './cards.js';
import { LANTERNS_TO_WIN } from './duel.js';

const ICONS = {
  flame: '<path d="M12 2c1 4-3 5.5-3 9a3.5 3.5 0 0 0 7 0c0-1.5-.8-2.6-1.6-3.6C15.6 8.6 17 10 17 12.5A5 5 0 0 1 7 12.5C7 7.5 11.5 6 12 2z"/>',
  leaf: '<path d="M20 4C11 4 4.5 9 4 18.5c-.1 1 .4 1.5 1.4 1.4C15 19.4 20 13 20 4zM6.5 17.5C8 13 11.5 9.5 16 7c-3.8 3-6.8 6.5-8.3 11z"/>',
  tide: '<path d="M12 3c3.5 4.2 6 7.6 6 10.5a6 6 0 1 1-12 0C6 10.6 8.5 7.2 12 3z"/><path d="M9.5 14a2.8 2.8 0 0 0 2.5 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  paw: '<ellipse cx="12" cy="15.5" rx="4.6" ry="3.8"/><ellipse cx="5.2" cy="10.5" rx="2" ry="2.7" transform="rotate(-18 5.2 10.5)"/><ellipse cx="9.3" cy="7.6" rx="2.1" ry="2.9" transform="rotate(-6 9.3 7.6)"/><ellipse cx="14.7" cy="7.6" rx="2.1" ry="2.9" transform="rotate(6 14.7 7.6)"/><ellipse cx="18.8" cy="10.5" rx="2" ry="2.7" transform="rotate(18 18.8 10.5)"/>',
};

export function icon(name, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">${ICONS[name]}</g></svg>`;
}

/** The fox spirit, drawn as inline SVG. `mood`: sly | pleased | stung | sleepy. */
export function foxSvg(mood = 'sly') {
  const eyes = {
    sly: '<path d="M52 78q7-6 14 0M94 78q7-6 14 0" stroke="#3a2417" stroke-width="4" fill="none" stroke-linecap="round"/>',
    pleased: '<path d="M52 80q7-8 14 0M94 80q7-8 14 0" stroke="#3a2417" stroke-width="4" fill="none" stroke-linecap="round"/>',
    stung: '<circle cx="59" cy="78" r="4.5" fill="#3a2417"/><circle cx="101" cy="78" r="4.5" fill="#3a2417"/>',
    sleepy: '<path d="M52 78q7 5 14 0M94 78q7 5 14 0" stroke="#3a2417" stroke-width="4" fill="none" stroke-linecap="round"/>',
  }[mood];
  const mouth = mood === 'stung'
    ? '<path d="M72 108q8-6 16 0" stroke="#3a2417" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    : '<path d="M68 104q12 9 24 0" stroke="#3a2417" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  return `<svg class="fox" viewBox="0 0 160 150" role="img" aria-label="The fox spirit">
    <path d="M28 62 L18 8 L64 34 Z" fill="#d96f32"/><path d="M132 62 L142 8 L96 34 Z" fill="#d96f32"/>
    <path d="M33 52 L27 22 L54 37 Z" fill="#7a3b1e"/><path d="M127 52 L133 22 L106 37 Z" fill="#7a3b1e"/>
    <path d="M80 28 C116 28 134 54 130 86 C127 112 106 132 80 140 C54 132 33 112 30 86 C26 54 44 28 80 28 Z" fill="#e8843f"/>
    <path d="M80 140 C60 133 44 118 38 98 C52 108 66 112 80 112 C94 112 108 108 122 98 C116 118 100 133 80 140 Z" fill="#fdf3e3"/>
    <ellipse cx="80" cy="98" rx="7" ry="5.5" fill="#3a2417"/>
    ${eyes}${mouth}
    <circle cx="44" cy="94" r="6" fill="#f2a65a" opacity=".65"/><circle cx="116" cy="94" r="6" fill="#f2a65a" opacity=".65"/>
    <path d="M80 28 q3-12 14-14 q-2 10-9 15" fill="#9bc53d"/>
  </svg>`;
}

function lanterns(lit, label) {
  let out = `<div class="lanterns" aria-label="${label}: ${lit} of ${LANTERNS_TO_WIN} lanterns lit">`;
  for (let i = 0; i < LANTERNS_TO_WIN; i++)
    out += `<span class="lantern ${i < lit ? 'lit' : ''}"><span class="flame-dot"></span></span>`;
  return out + '</div>';
}

/** One face-up card. `opts`: { key, small, playable, flipped } */
export function cardHtml(card, opts = {}) {
  const el = ELEMENTS[card.element];
  const special = card.special
    ? `<div class="special"><strong>${SPECIALS[card.special].name}</strong><span>${SPECIALS[card.special].text.split(': ')[1]}</span></div>`
    : '<div class="special plain"><span>steady card, no trick</span></div>';
  const tag = opts.playable
    ? `<button class="card el-${card.element} playable" data-play="${opts.key - 1}" aria-label="Play ${card.name}, ${el.name} power ${card.power}">`
    : `<div class="card el-${card.element} ${opts.small ? 'small' : ''}">`;
  const close = opts.playable ? '</button>' : '</div>';
  return `${tag}
    <div class="card-top">${icon(card.element)}<span class="el-name">${el.name}</span>
      ${opts.key ? `<span class="key-badge">${opts.key}</span>` : ''}</div>
    <div class="power">${card.power}</div>
    <div class="card-name">${card.name}</div>
    <div class="cost">cost ${card.cost} ${el.tag}${card.cost > 1 ? 's' : ''}</div>
    ${special}${close}`;
}

export function cardBackHtml(small = true) {
  return `<div class="card back ${small ? 'small' : ''}" aria-hidden="true">
    <div class="back-paw">${icon('paw', 'icon big')}</div><div class="back-word">FOXFIRE</div></div>`;
}

const FOX_LINES = {
  start: ['"Five cards, four lanterns. Mind my pawprints — mostly."', '"The grove is lit. Shall we?"'],
  playerWin: ['"Hm. The lantern likes you."', '"A lucky gust. It will not repeat."', '"You read that well. Annoying."'],
  foxWin: ['"The pawprint never lies. Except when it does."', '"Another lantern for my tail."', '"Bluffing is just honesty with better timing."'],
  draw: ['"Even. The grove holds its breath."', '"A tie? How diplomatic."'],
  shield: ['"Dew on the grass. Nothing burns, nothing drowns."'],
  gust: ['"You blew my pawprint clean. Rude. Effective, but rude."'],
};

export function foxLine(kind, round = 0) {
  const lines = FOX_LINES[kind] ?? FOX_LINES.start;
  return lines[round % lines.length];
}

function clashHtml(state) {
  const c = state.lastClash;
  if (!c) return `<div class="clash empty"><p>The clash will appear here.<br>Pick a card to answer the pawprint.</p></div>`;
  const r = c.result;
  const verdict = r.shielded ? 'Dew shield — a draw!'
    : r.winner === 'player' ? 'You light a lantern!'
    : r.winner === 'fox' ? 'The fox lights a lantern.' : 'A draw — no lantern.';
  const clueNote = c.clueWasTrue ? 'The pawprint told the truth.' : 'The pawprint was a bluff!';
  return `<div class="clash">
    <div class="clash-side"><div class="clash-who">You</div>${cardHtml(c.playerCard, { small: true })}
      <div class="math">${r.player.parts.join(' ')} = <strong>${r.player.total}</strong></div></div>
    <div class="clash-vs">vs</div>
    <div class="clash-side"><div class="clash-who">Fox</div>
      <div class="flip-in">${cardHtml(c.foxCard, { small: true })}</div>
      <div class="math">${r.fox.parts.join(' ')} = <strong>${r.fox.total}</strong></div></div>
    <div class="clash-verdict"><strong>${verdict}</strong><span>${clueNote}</span></div>
  </div>`;
}

function legendHtml() {
  return `<aside class="legend">
    <h3>How trump works</h3>
    <p class="cycle">${icon('flame')} Flame &gt; ${icon('leaf')} Leaf &gt; ${icon('tide')} Tide &gt; ${icon('flame')} Flame</p>
    <p>Trump card: <strong>+3 power</strong>. ${icon('moon')} Moon is wild — trump against anything, but weak.</p>
    <p><strong>Ember</strong> +2 more if trump · <strong>Dew</strong> turns a loss into a draw · <strong>Gust</strong> (G) verifies the clue.</p>
    <p>First to <strong>4 lanterns</strong>. After 9 rounds most lanterns wins; a tie plays one sudden-death round, and a drawn sudden death goes to the fox.</p>
    <p class="keys">Keys: <kbd>1</kbd>–<kbd>5</kbd> play · <kbd>G</kbd> gust · <kbd>Enter</kbd> next · <kbd>M</kbd> sound</p>
  </aside>`;
}

function clueHtml(state) {
  const el = ELEMENTS[state.clue];
  const gustAvailable = state.phase === 'choose' && !state.clueVerified
    && state.playerHand.some((c) => c.special === 'gust');
  return `<div class="clue el-${state.clue}">
    <span class="clue-paw">${icon('paw', 'icon big')}</span>
    <div class="clue-text">Pawprint clue: the fox's hidden card is
      <strong>${icon(state.clue)} ${el.name}</strong>
      <span class="clue-note">${state.clueVerified
        ? 'Verified by your Gust — this clue is guaranteed true.'
        : 'True 75% of the time. A bluff 25% of the time.'}</span></div>
    ${gustAvailable ? '<button class="gust-btn" data-gust="1">Use Gust scout (G)</button>' : ''}
  </div>`;
}

export function renderTable(root, state, ui) {
  const mood = state.phase === 'reveal'
    ? (state.lastClash.result.winner === 'fox' ? 'pleased' : state.lastClash.result.winner === 'player' ? 'stung' : 'sly')
    : 'sly';
  const line = ui.foxLine ?? foxLine('start', state.round);
  const hand = state.playerHand.map((card, i) =>
    cardHtml(card, { key: i + 1, playable: state.phase === 'choose' })).join('');
  const foxBacks = state.foxHand.map(() => cardBackHtml()).join('')
    + (state.phase === 'choose' ? cardBackHtml() : '');
  root.innerHTML = `
  <header class="topbar">
    <div class="brand">${icon('flame')} Foxfire Duel</div>
    <div class="round-pill">Round ${state.round}${state.round > 9 ? ' · sudden death' : ' of 9'}</div>
    <button class="sound-btn" data-sound="1" aria-label="Toggle sound">Sound ${ui.sound ? 'on' : 'off'} (M)</button>
  </header>
  <main class="arena">
    <section class="fox-panel">
      ${foxSvg(mood)}
      <div class="fox-name">The Fox Spirit</div>
      ${lanterns(state.foxLanterns, 'Fox')}
      <div class="score-num">Fox lanterns: ${state.foxLanterns}</div>
      <div class="fox-hand">${foxBacks}</div>
      <p class="fox-line">${line}</p>
    </section>
    <section class="center">
      ${state.phase === 'choose' ? clueHtml(state) : ''}
      ${clashHtml(state)}
      ${state.phase === 'reveal'
        ? `<button class="primary next-btn" data-next="1">${state.winner ? 'See the result' : 'Next round'} (Enter)</button>` : ''}
    </section>
    ${legendHtml()}
  </main>
  <section class="player-zone">
    <div class="player-head"><span>Your hand — click a card or press 1–5</span>
      ${lanterns(state.playerLanterns, 'You')}<span class="score-num">Your lanterns: ${state.playerLanterns}</span></div>
    <div class="hand">${hand}</div>
  </section>`;
}

export function renderTitle(root, ui) {
  root.innerHTML = `
  <main class="screen title-screen">
    <div class="title-fox">${foxSvg('sly')}</div>
    <h1>Foxfire Duel</h1>
    <p class="hook">Out-read a bluffing fox spirit. Light four lanterns before it does.</p>
    <div class="rules-panel">
      <h2>How to play</h2>
      <ul>
        <li><strong>Flame &gt; Leaf &gt; Tide &gt; Flame.</strong> A trump card gains <strong>+3 power</strong>; Moon is wild trump but weak.</li>
        <li>Each round the fox hides a card and leaves a <strong>pawprint clue</strong> naming its element — <strong>true 75%</strong>, a <strong>bluff 25%</strong>.</li>
        <li>The fox holds 6 cards to your 5 — it is its grove. Play one of yours (click or keys 1–5). Higher total lights a lantern. First to <strong>4 lanterns</strong> wins.</li>
        <li>Specials: <strong>Ember</strong> +2 more if trump, <strong>Dew</strong> turns a loss into a draw, <strong>Gust</strong> verifies the clue.</li>
        <li>After 9 rounds most lanterns wins; a tie plays sudden death, and a drawn sudden death goes to the fox.</li>
      </ul>
    </div>
    <button class="primary big" data-start="1">Start the duel (Enter)</button>
    <button class="sound-btn" data-sound="1">Sound ${ui.sound ? 'on' : 'off'} (M)</button>
  </main>`;
}

export function renderEnd(root, state, ui) {
  const won = state.winner === 'player';
  root.innerHTML = `
  <main class="screen end-screen ${won ? 'win' : 'loss'}">
    <div class="title-fox">${foxSvg(won ? 'sleepy' : 'pleased')}</div>
    <h1>${won ? 'You lit the grove!' : 'The fox keeps the grove.'}</h1>
    <p class="hook">${won
      ? '"Four lanterns. Fine. The grove is yours tonight."'
      : '"Come back when your reading of pawprints improves."'}</p>
    <div class="final-score">
      <div><span>Your lanterns</span>${lanterns(state.playerLanterns, 'You')}<strong>${state.playerLanterns}</strong></div>
      <div><span>Fox lanterns</span>${lanterns(state.foxLanterns, 'Fox')}<strong>${state.foxLanterns}</strong></div>
      <div><span>Rounds played</span><strong class="rounds-num">${state.round}</strong></div>
    </div>
    <button class="primary big" data-start="1">Play again (Enter)</button>
    <button class="sound-btn" data-sound="1">Sound ${ui.sound ? 'on' : 'off'} (M)</button>
  </main>`;
}
