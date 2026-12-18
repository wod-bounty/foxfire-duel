// audio.js — tiny WebAudio sound effects, generated in code. No audio files.

let ctx = null;
let enabled = true;

export function soundEnabled() { return enabled; }
export function toggleSound() { enabled = !enabled; return enabled; }

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  if (!enabled) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  click() { tone(660, 0, 0.08, 'triangle', 0.06); },
  play() { tone(392, 0, 0.14, 'triangle'); tone(587, 0.07, 0.16, 'triangle'); },
  flip() { tone(880, 0, 0.1, 'sine', 0.07); tone(1175, 0.06, 0.14, 'sine', 0.07); },
  gust() { tone(523, 0, 0.2, 'sine', 0.08); tone(784, 0.1, 0.24, 'sine', 0.08); tone(1047, 0.2, 0.3, 'sine', 0.06); },
  lantern() { tone(784, 0, 0.25, 'sine'); tone(988, 0.12, 0.35, 'sine'); },
  lose() { tone(330, 0, 0.25, 'triangle', 0.09); tone(262, 0.16, 0.4, 'triangle', 0.09); },
  draw() { tone(494, 0, 0.2, 'sine', 0.08); tone(494, 0.18, 0.25, 'sine', 0.08); },
  victory() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.45, 'triangle')); },
  defeat() { [440, 392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.09)); },
};
