// main.js — wiring: input (mouse + keyboard), screen flow, sound cues.

import { newMatch, startMatch, playCard, nextStep, useGust } from './duel.js';
import { renderTable, renderTitle, renderEnd, foxLine } from './render.js';
import { sfx, toggleSound, soundEnabled } from './audio.js';
import { shotState } from './shots.js';

const root = document.getElementById('app');
const ui = { sound: soundEnabled(), foxLine: null };
let state = newMatch();

// Screenshot states render one fixed scene; normal play starts at the title.
const shot = new URLSearchParams(location.search).get('shot');
const shotScene = shot ? shotState(shot) : null;
if (shotScene) {
  state = shotScene.state;
  ui.foxLine = shotScene.foxLine ?? null;
}

function render() {
  ui.sound = soundEnabled();
  if (state.phase === 'title') renderTitle(root, ui);
  else if (state.phase === 'over') renderEnd(root, state, ui);
  else renderTable(root, state, ui);
}

function start() {
  state = newMatch();
  startMatch(state);
  ui.foxLine = foxLine('start', 0);
  sfx.click();
  render();
}

function play(index) {
  const clash = playCard(state, index);
  if (!clash) return;
  sfx.play();
  setTimeout(() => sfx.flip(), 120);
  const r = clash.result;
  if (r.shielded) { ui.foxLine = foxLine('shield', state.round); sfx.draw(); }
  else if (r.winner === 'player') { ui.foxLine = foxLine('playerWin', state.round); sfx.lantern(); }
  else if (r.winner === 'fox') { ui.foxLine = foxLine('foxWin', state.round); sfx.lose(); }
  else { ui.foxLine = foxLine('draw', state.round); sfx.draw(); }
  render();
}

function advance() {
  nextStep(state);
  if (state.phase === 'over') {
    if (state.winner === 'player') sfx.victory(); else sfx.defeat();
  } else {
    ui.foxLine = null;
    sfx.click();
  }
  render();
}

function gust() {
  if (useGust(state)) {
    ui.foxLine = foxLine('gust', state.round);
    sfx.gust();
    render();
  }
}

root.addEventListener('click', (event) => {
  const playBtn = event.target.closest('[data-play]');
  if (playBtn) return play(Number(playBtn.dataset.play));
  if (event.target.closest('[data-start]')) return start();
  if (event.target.closest('[data-next]')) return advance();
  if (event.target.closest('[data-gust]')) return gust();
  if (event.target.closest('[data-sound]')) { toggleSound(); sfx.click(); render(); }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleSound(); render(); return; }
  if (key === 'enter') {
    if (state.phase === 'title' || state.phase === 'over') start();
    else if (state.phase === 'reveal') advance();
    return;
  }
  if (state.phase !== 'choose') return;
  if (key >= '1' && key <= '5') play(Number(key) - 1);
  else if (key === 'g') gust();
});

render();
