// okafor. All sound is synthesised here: powered tools, servos, pressure, bad signal. Nothing plays before the first tap.
import { G, on, clamp } from './state.js';
let ac = null, out, bus, noise, amb = null, bossGain = null, coldGain = null, beat = 0;
const last = {};
export function initAudio() {
  on('boss:start', () => { duck(.4); }); addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener('pointerdown', unlock, { passive: true }); addEventListener('keydown', unlock);
}
export function unlock() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    ac = new C(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(ac.destination); bus = ac.createGain(); bus.gain.value = .8; bus.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ambient();
  } catch { ac = null; }
}
const duck = v => { if (amb) { amb.gain.setTargetAtTime(v, ac.currentTime, .6); } };
function env(g, t, v, d, atk = .004) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + atk + d); }
// tone: type, from Hz, to Hz, seconds, volume, delay
const T = (o, type, f0, f1, d, v, w = 0, atk) => { const t = ac.currentTime + w, a = ac.createOscillator(), g = ac.createGain(); a.type = type; a.frequency.setValueAtTime(f0 * o.rate, t); a.frequency.exponentialRampToValueAtTime(Math.max(18, f1 * o.rate), t + d); env(g, t, v * o.vol, d, atk); a.connect(g).connect(o.dst); a.start(t); a.stop(t + d + .1); };
// noise: filter, from Hz, to Hz, Q, seconds, volume, delay
const N = (o, type, f0, f1, q, d, v, w = 0, atk) => { const t = ac.currentTime + w, a = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); a.buffer = noise; a.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0 * o.rate, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * o.rate), t + d); env(g, t, v * o.vol, d, atk); a.connect(f).connect(g).connect(o.dst); a.start(t, Math.random()); a.stop(t + d + .1); };
const S = {
  swing: o => { N(o, 'bandpass', 700, 3200, 1.6, .15, .32); T(o, 'sawtooth', 190, 420, .11, .07); },
  swingBig: o => { N(o, 'bandpass', 240, 1500, 1.2, .26, .5); T(o, 'sawtooth', 70, 210, .22, .16); },
  hit: o => { N(o, 'lowpass', 5200, 300, .8, .12, .75); T(o, 'square', 210, 55, .1, .3); T(o, 'triangle', 1500, 700, .07, .12); },
  hitBig: o => { N(o, 'lowpass', 6800, 120, .8, .3, 1); T(o, 'sine', 150, 32, .34, .9); T(o, 'sawtooth', 900, 90, .16, .22); N(o, 'highpass', 3800, 7000, 1, .35, .14, .05); },
  block: o => { T(o, 'square', 1240, 1180, .16, .13); T(o, 'triangle', 2210, 2100, .3, .16); N(o, 'highpass', 3500, 5000, 1, .08, .3); },
  slam: o => { T(o, 'sine', 95, 26, .5, 1); N(o, 'lowpass', 1600, 70, .7, .5, .7); },
  hurt: o => { T(o, 'sine', 130, 45, .22, .8); N(o, 'lowpass', 2600, 200, .8, .2, .7); T(o, 'square', 620, 300, .13, .09, .03); },
  stagger: o => { T(o, 'sawtooth', 420, 60, .55, .22); T(o, 'square', 90, 40, .4, .2, .06); },
  kill: o => { T(o, 'sawtooth', 300, 30, .7, .25); N(o, 'bandpass', 2400, 200, 1.4, .5, .4); for (let i = 0; i < 4; i++) T(o, 'square', 900 - i * 170, 500 - i * 90, .04, .1, .08 + i * .09); },
  die: o => { T(o, 'sawtooth', 220, 24, 1.6, .4); T(o, 'sine', 880, 878, 1.7, .16, .25); N(o, 'lowpass', 1400, 60, .7, 1.1, .5); },
  tell: o => { T(o, 'square', 380, 760, .2, .075); T(o, 'sine', 190, 380, .24, .16); },
  alert: o => { T(o, 'square', 520, 520, .06, .1); T(o, 'square', 780, 780, .09, .1, .08); },
  roll: o => { N(o, 'bandpass', 1800, 420, .8, .26, .4); T(o, 'sine', 120, 60, .16, .25, .16); },
  dodge: o => { T(o, 'sine', 1200, 2100, .16, .12); N(o, 'highpass', 4200, 8000, 1, .13, .14); },
  step: o => { N(o, 'lowpass', 620 + Math.random() * 260, 110, .8, .07, .5); },
  echoHit: o => { T(o, 'sine', 940, 310, .3, .2); N(o, 'bandpass', 3000, 900, 6, .24, .35); },
  echoEnd: o => { for (let i = 0; i < 6; i++) T(o, 'sine', 1320 / (1 + i * .22), 1320 / (1 + i * .26), .32, .12, i * .07); N(o, 'bandpass', 4200, 500, 3, .7, .16); },
  pickup: o => { T(o, 'triangle', 660, 660, .07, .16); T(o, 'triangle', 990, 990, .12, .16, .06); },
  level: o => { [262, 392, 523, 784].forEach((f, i) => T(o, 'triangle', f, f, .5, .16, i * .08)); N(o, 'highpass', 2200, 6500, 1, .5, .08); },
  heal: o => { N(o, 'highpass', 5200, 2200, 1, .35, .16); T(o, 'sine', 330, 495, .4, .22); },
  flask: o => { T(o, 'square', 1500, 1500, .03, .1); N(o, 'highpass', 6000, 3000, 1, .3, .2, .18); },
  no: o => { T(o, 'square', 170, 160, .07, .13); T(o, 'square', 130, 120, .1, .13, .09); },
  lock: o => { T(o, 'square', 1400, 1400, .025, .1); T(o, 'square', 1900, 1900, .03, .1, .05); },
  click: o => N(o, 'highpass', 3000, 2000, 1, .03, .35),
  paper: o => { for (let i = 0; i < 5; i++) N(o, 'bandpass', 3600, 2800, 2, .025, .25, i * .035); },
  tear: o => { for (let i = 0; i < 12; i++) N(o, 'highpass', 2400 + i * 160, 3000, .8, .035, .28 + Math.random() * .14, i * .024); },
  rest: o => { T(o, 'sine', 98, 98, 2.2, .3, 0, .3); T(o, 'sine', 147, 147, 2, .2, .12, .3); T(o, 'sine', 247, 247, 1.8, .12, .3, .3); N(o, 'highpass', 4000, 2400, 1, .8, .1); },
  clank: o => { [310, 517, 893].forEach(f => T(o, 'square', f, f * .97, .22, .1)); N(o, 'lowpass', 2500, 300, 1, .12, .5); },
  door: o => { T(o, 'sawtooth', 52, 88, 1.1, .3, 0, .1); N(o, 'lowpass', 500, 1200, 1, 1, .4); T(o, 'square', 300, 250, .1, .2, 1.0); },
  break: o => { N(o, 'lowpass', 4200, 140, .8, .4, .8); T(o, 'square', 160, 50, .2, .2); [620, 480, 350].forEach((f, i) => T(o, 'triangle', f, f * .7, .1, .16, .05 + i * .06)); },
  ice: o => { [2300, 3100, 2700, 3700].forEach((f, i) => T(o, 'triangle', f, f * .96, .1, .1, i * .035)); N(o, 'highpass', 5000, 7000, 1, .15, .25); },
  build: o => { T(o, 'sawtooth', 240, 520, .16, .12); N(o, 'lowpass', 1900, 220, 1, .14, .6, .14); T(o, 'square', 110, 80, .12, .22, .14); },
  hearth: o => { T(o, 'sawtooth', 40, 110, .9, .3, 0, .2); N(o, 'lowpass', 220, 1300, 1, .9, .4, 0, .3); T(o, 'sine', 220, 220, .8, .1, .5); },
  tick: o => T(o, 'square', 1100, 1100, .018, .08),
  raid: o => { for (let i = 0; i < 3; i++) { T(o, 'sawtooth', 330, 440, .32, .18, i * .5); T(o, 'sawtooth', 220, 294, .32, .12, i * .5); } },
  roar: o => { T(o, 'sawtooth', 120, 36, 1.5, .5, 0, .06); T(o, 'square', 61, 27, 1.5, .35); N(o, 'bandpass', 700, 180, .8, 1.3, .7); T(o, 'sawtooth', 730, 160, .9, .12, .1); },
  weld: o => { for (let i = 0; i < 9; i++) N(o, 'highpass', 3000 + Math.random() * 2400, 5200, 1, .05, .35, i * .05 + Math.random() * .02); T(o, 'sawtooth', 100, 104, .5, .16); },
  broadcast: o => { for (let i = 0; i < 9; i++) T(o, 'square', 500 + Math.random() * 1500, 300 + Math.random() * 1400, .06, .12, i * .075); T(o, 'sine', 62, 58, 1.2, .5); N(o, 'bandpass', 1800, 900, 5, 1, .3); },
  win: o => { [98, 147, 196, 294, 392].forEach((f, i) => T(o, 'sawtooth', f, f, 2.6 - i * .2, .1, i * .16, .25)); T(o, 'sine', 49, 49, 3, .5, 0, .2); },
};
export function sfx(name, { x, z, vol = 1, rate = 1 } = {}) {
  if (!ac || ac.state !== 'running' || !S[name] || !G.settings.sound) return; const now = ac.currentTime; if (now - (last[name] || 0) < .035) return;
  let pan = 0; if (x != null) { const dx = x - G.cam.x, dz = z - G.cam.z, d = Math.hypot(dx, dz); vol *= clamp(1.25 - d / 26, 0, 1); pan = clamp(dx / 16, -.8, .8); } if (vol < .03) return; last[name] = now;
  let dst = bus; if (pan && ac.createStereoPanner) { dst = ac.createStereoPanner(); dst.pan.value = pan; dst.connect(bus); setTimeout(() => dst.disconnect(), 4000); }
  try { S[name]({ dst, vol: vol * G.settings.sound, rate: rate * (.96 + Math.random() * .08) }); } catch {}
}
function ambient() { // airless moon: what you hear is your own suit, and the wreck through your boots
  amb = ac.createGain(); amb.gain.value = 0; amb.connect(bus); amb.gain.setTargetAtTime(.6, ac.currentTime, 3);
  for (const [f, v, lf] of [[41, .16, .05], [61.7, .07, .083], [82.6, .035, .031]]) { const a = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); a.type = 'sawtooth'; a.frequency.value = f; g.gain.value = v; l.frequency.value = lf; lg.gain.value = v * .6; l.connect(lg).connect(g.gain); const lp = ac.createBiquadFilter(); lp.frequency.value = 170; a.connect(lp).connect(g).connect(amb); a.start(); l.start(); }
  const h = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); h.buffer = noise; h.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .6; g.gain.value = .02; h.connect(f).connect(g).connect(amb); h.start();
  coldGain = ac.createGain(); coldGain.gain.value = 0; coldGain.connect(bus); const c = ac.createBufferSource(), cf = ac.createBiquadFilter(); c.buffer = noise; c.loop = true; cf.type = 'highpass'; cf.frequency.value = 3400; c.connect(cf).connect(coldGain); c.start();
}
export function updateAudio(real) {
  if (!ac || ac.state !== 'running') return; const p = G.player, b = G.enemies.find(e => e.boss && e.awake && !e.dead);
  coldGain.gain.setTargetAtTime(G.mode !== 'title' && p.heat < 30 ? (30 - p.heat) / 30 * .05 : 0, ac.currentTime, .5);
  if (b && !p.dead) { beat -= real; if (beat <= 0) { const q = b.phase2 ? .34 : .44; beat = q; b.bar = ((b.bar || 0) + 1) % 16; const o = { dst: bus, vol: G.settings.sound, rate: 1 }, i = b.bar, root = b.phase2 ? 46.2 : 41.2; T(o, 'sine', i % 4 === 0 ? 90 : 62, 34, .2, i % 4 === 0 ? .5 : .2); T(o, 'sawtooth', root * [1, 1, 1.5, 1, 1.06, 1, 1.5, 1.33][i % 8], root, q * .8, .13); if (i % 8 === 6 || b.phase2 && i % 2) N(o, 'highpass', 5200, 4200, 1, .05, .13); if (i === 0) T(o, 'triangle', root * 6, root * 5.66, 1.6, .06, 0, .3); } }
  else if (amb && amb.low !== undefined) duck(.6);
}
