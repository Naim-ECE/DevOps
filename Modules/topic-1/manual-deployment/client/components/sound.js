// Synthesized sound effects (Web Audio). No audio files, so nothing to download. Starts after the first tap or key press.
let ctx = null, master = null, noiseBuf = null, active = 0, lastHover = 0, muted = false;
const listeners = new Set();
if (typeof window !== 'undefined') { try { muted = localStorage.getItem('ss_muted') === '1'; } catch {} }

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC({ latencyHint: 'interactive' });
  master = ctx.createGain(); master.gain.value = .55;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp); comp.connect(ctx.destination);
  return ctx;
}
export function unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); }
const noise = () => {
  if (!noiseBuf) { const n = Math.floor(ctx.sampleRate * .6); noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  return noiseBuf;
};
function tone(freq, { type = 'sine', dur = .12, gain = .2, at = 0, to = null, attack = .005 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03); active++;
  o.onended = () => { active--; g.disconnect(); };
}
function hiss({ dur = .15, gain = .15, at = 0, freq = 1200, q = 1, type = 'bandpass', to = null } = {}) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .03); active++;
  s.onended = () => { active--; g.disconnect(); };
}
const SOUNDS = {
  click: () => tone(900, { type: 'triangle', dur: .07, gain: .1, to: 650 }),
  hover: () => { const n = performance.now(); if (n - lastHover < 90) return; lastHover = n; tone(1400, { dur: .04, gain: .035 }); },
  pop: () => tone(500, { dur: .09, gain: .12, to: 900 }),
  place: (mine) => tone(mine ? 540 : 420, { type: 'triangle', dur: .09, gain: .16, to: mine ? 300 : 240 }),
  flip: () => hiss({ dur: .12, gain: .08, freq: 2500, to: 900 }),
  tick: () => tone(1000, { dur: .04, gain: .07 }),
  go: () => tone(1320, { type: 'square', dur: .16, gain: .06 }),
  correct: () => { tone(660, { type: 'triangle', dur: .12, gain: .15 }); tone(990, { type: 'triangle', dur: .18, gain: .15, at: .09 }); },
  wrong: () => tone(150, { type: 'square', dur: .2, gain: .07, to: 100 }),
  whack: () => { hiss({ dur: .1, gain: .2, freq: 300, type: 'lowpass' }); tone(110, { dur: .15, gain: .25, to: 50 }); },
  dice: () => { for (let k = 0; k < 4; k++) hiss({ dur: .04, gain: .11, at: k * .055, freq: 1800 + k * 300, type: 'highpass' }); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: .3, gain: .15, at: i * .09 })); tone(1568, { dur: .5, gain: .1, at: .4 }); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone(f, { type: 'sawtooth', dur: .3, gain: .06, at: i * .14 })); },
  draw: () => { tone(440, { type: 'triangle', dur: .15, gain: .12 }); tone(440, { type: 'triangle', dur: .2, gain: .12, at: .17 }); },
  sparkle: () => { const f = 1100 + Math.random() * 1400; tone(f, { dur: .35, gain: .06 }); tone(f * 1.5, { dur: .25, gain: .035, at: .03 }); },
  notify: () => { tone(784, { type: 'triangle', dur: .1, gain: .13 }); tone(1175, { type: 'triangle', dur: .2, gain: .13, at: .1 }); },
};
export function play(name, arg) {
  if (muted || typeof window === 'undefined') return;
  const c = ensure();
  if (!c) return;
  if (c.state !== 'running') { if (c.state === 'suspended') c.resume(); return; }
  if (active > 12 && name !== 'win' && name !== 'lose') return; // never pile up voices
  try { SOUNDS[name]?.(arg); } catch {}
}
export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('ss_muted', v ? '1' : '0'); } catch {}
  listeners.forEach((f) => f(v));
  if (!v) { unlock(); setTimeout(() => play('click'), 60); }
}
export const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
if (typeof window !== 'undefined') {
  const u = () => { unlock(); window.removeEventListener('pointerdown', u, true); window.removeEventListener('keydown', u, true); };
  window.addEventListener('pointerdown', u, true); window.addEventListener('keydown', u, true);
}
