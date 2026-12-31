// audio.js (voss): everything synthesised. Powered tools, servos, pressure, a drained sea. Never throws; silent until unlock().
import { G, clamp, damp, on } from './state.js';
import { input } from './input.js';
let volume = 1, ac = null, out = null, wet = null, white = null, brown = null, amb = null, voices = 0;
const last = {}, rnd = (a, b) => a + Math.random() * (b - a);
export const debug = { error: '', get ctx() { return ac; }, get bus() { return out; }, names: () => Object.keys(S) };

/** 0..1, from the options menu. */
export function setVolume(v) { volume = clamp(+v || 0); if (out) out.gain.setTargetAtTime(.75 * volume, ac.currentTime, .05); if (wet) wet.gain.setTargetAtTime(.5 * volume, ac.currentTime, .05); }
export function init() {
  if (typeof document !== 'undefined' && document.addEventListener) for (const e of ['pointerdown', 'keydown', 'touchend', 'click']) document.addEventListener(e, unlock, true);
                        // sounds that belong to other people's actions, by event
  const at = (o, r = 60) => o && G.player && Math.hypot(o.x - G.player.x, o.z - G.player.z) < r;
  on('placed', ({ piece: p }) => at(p, 40) && sfx('build', p)); on('upgraded', ({ piece: p }) => at(p, 40) && sfx('forge', p)); on('repaired', ({ piece: p }) => at(p, 30) && sfx('forge', p)); on('door', ({ piece: p }) => at(p, 30) && sfx('door', p)); on('locked', ({ piece: p }) => at(p, 20) && sfx('locked', p));
  on('beep', (c) => at(c) && sfx('beep', { x: c.x, z: c.z, far: true })); on('blast', (c) => sfx('blast', { x: c.x, z: c.z, far: true })); on('pieceGone', ({ piece: p }) => at(p) && sfx('break', p));
  on('crafted', ({ actor }) => actor === G.player && sfx('craft')); on('looted', ({ actor }) => actor === G.player && sfx('scrap')); on('denied', () => sfx('deny')); on('horn', () => { sfx('siren', { gain: .9 }); setTimeout(() => sfx('siren', { gain: .75 }), 7000); });
  on('wave', () => sfx('thunder', { gain: .9 })); on('waveHit', (d) => { const o = d.actor || d; sfx('waveHit', { gain: d.actor === G.player || d.plot === G.player?.plot ? 1.3 : .5 }); }); on('splash', (d) => sfx('splash', { x: d.x, z: d.z, gain: .4 + (d.k || .5) }));
  on('bump', (d) => sfx('bump', { x: d.x, z: d.z, far: true, gain: clamp(.35 + (d.speed || 1) * .3, .3, 1.4) })); on('lifted', ({ h }) => sfx('groan', { x: h.x, z: h.z, far: true, gain: 1.2 })); on('landed', ({ h }) => sfx('aground', { x: h.x, z: h.z, far: true }));
}
export function unlock() {                    // called from the first tap
  try {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ac.resume?.().catch?.(() => {});
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .16; comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = .75 * volume; out.connect(comp);
    white = noiseBuf(2, false); brown = noiseBuf(4, true);
    const len = ac.sampleRate * 1.8 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);          // a wide steel basin
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * .5; }
    const cv = ac.createConvolver(); cv.buffer = ir; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; wet = ac.createGain(); wet.gain.value = .5 * volume; wet.connect(lp).connect(cv).connect(comp);
    document.addEventListener('visibilitychange', () => { document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });
    startAmbience();
  } catch { ac = null; }
}
function noiseBuf(s, isBrown) { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (isBrown) { v = (v + .02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; } return b; }

// ---- two voices are enough for everything: a pitched one and a noise one
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(bus, type, f0, f1, d, v, o = {}) {
  const t = ac.currentTime + (o.at || 0), n = ac.createOscillator(), g = ac.createGain(); n.type = type; n.frequency.setValueAtTime(f0, t); n.frequency.exponentialRampToValueAtTime(Math.max(8, f1), t + d);
  let head = n; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.lp, t); f.frequency.exponentialRampToValueAtTime(o.lp1 || o.lp, t + d); n.connect(f); head = f; }
  if (o.fm) { const m = ac.createOscillator(), mg = ac.createGain(); m.type = o.fmType || 'sine'; m.frequency.value = o.fm; mg.gain.value = o.dev || f0 * .5; m.connect(mg).connect(n.frequency); m.start(t); m.stop(t + d + .1); }
  head.connect(g).connect(bus); env(g, t, o.a || .003, d, v); n.start(t); n.stop(t + (o.a || .003) + d + .05); voices++; n.onended = () => { voices--; };
}
function hiss(bus, type, f0, f1, d, v, o = {}) {
  const t = ac.currentTime + (o.at || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = o.brown ? brown : white; n.loop = true; f.type = type; f.Q.value = o.q || .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  n.connect(f).connect(g).connect(bus); env(g, t, o.a || .002, d, v); n.start(t, Math.random() * 1.5); n.stop(t + (o.a || .002) + d + .05); voices++; n.onended = () => { voices--; };
}
const metal = (b, f, d, v, at = 0) => { for (const [r, k] of [[1, 1], [1.51, .7], [2.32, .6], [3.17, .4], [4.68, .3]]) tone(b, 'sine', f * r, f * r * .985, d * (1.1 - k * .3), v * k * .4, { at }); };
const thump = (b, f, d, v, at = 0) => tone(b, 'sine', f, f * .34, d, v, { at });

const wpn = () => G.player?.weapon || 'cutter';
const S = {
  // tools: ignition, travel, discharge
  swing: (b, p) => { const w = wpn(); if (w === 'maul') { hiss(b, 'bandpass', 260 * p, 900 * p, .24, .5, { q: 1.2, a: .05 }); tone(b, 'sawtooth', 58 * p, 96 * p, .2, .22, { lp: 700 }); } else if (w !== 'cutter' && w !== 'pike') { hiss(b, 'bandpass', 500 * p, 1500 * p, .13, .34, { q: .9, a: .03 }); hiss(b, 'highpass', 2200, 3600, .08, .06, { a: .03 }); } else if (w === 'pike') { tone(b, 'square', 420 * p, 1300 * p, .1, .07, { lp: 3000, fm: 90, dev: 160 }); hiss(b, 'highpass', 2600, 5200, .13, .22, { a: .02 }); } else { tone(b, 'sawtooth', 150 * p, 92 * p, .2, .22, { lp: 2200, lp1: 500, fm: 47, dev: 26 }); hiss(b, 'bandpass', 1900 * p, 700 * p, .17, .42, { q: 1.4, a: .03 }); } },
  swingHeavy: (b, p) => { tone(b, 'sawtooth', 70 * p, 210 * p, .26, .3, { lp: 900, lp1: 3200, fm: 38, dev: 22 }); hiss(b, 'bandpass', 420 * p, 1700 * p, .27, .6, { q: 1, a: .07 }); },
  hit: (b, p) => { thump(b, 170 * p, .15, .8); hiss(b, 'bandpass', 3400 * p, 900, .09, .8, { q: .7 }); metal(b, 410 * p, .2, .3); tone(b, 'sawtooth', 1500 * p, 160, .09, .2, { lp: 4200 }); },
  hitHeavy: (b, p) => { thump(b, 120 * p, .36, 1.1); hiss(b, 'lowpass', 5200, 260, .26, .95); metal(b, 230 * p, .55, .42); tone(b, 'sawtooth', 900 * p, 60, .2, .3, { lp: 3000 }); hiss(b, 'highpass', 4200, 6800, .3, .16, { at: .06 }); },
  hurt: (b, p) => { thump(b, 135 * p, .2, .9); hiss(b, 'bandpass', 1100, 340, .16, .8); tone(b, 'square', 880, 830, .09, .07, { at: .05, lp: 2400 }); },
  hurtHeavy: (b) => { thump(b, 88, .5, 1.2); hiss(b, 'lowpass', 2600, 130, .4, 1); hiss(b, 'highpass', 3000, 6500, .7, .2, { at: .08 }); tone(b, 'square', 880, 840, .1, .09, { at: .1, lp: 2400 }); tone(b, 'square', 880, 840, .1, .09, { at: .28, lp: 2400 }); },
  block: (b, p) => { metal(b, 640 * p, .5, .6); hiss(b, 'highpass', 3800, 2400, .08, .6); thump(b, 210, .1, .5); },
  dodge: (b) => { tone(b, 'sine', 620, 1560, .2, .22); tone(b, 'triangle', 1240, 2300, .26, .1, { at: .03 }); },
  roll: (b, p) => { hiss(b, 'highpass', 1700 * p, 4200, .2, .3, { a: .02 }); hiss(b, 'lowpass', 520, 170, .28, .7, { at: .16 }); },      // cold-gas jet, then the suit lands
  step: (b, p) => { hiss(b, 'lowpass', 1100 * p, 260, .07, .26); thump(b, 82 * p, .06, .22); hiss(b, 'bandpass', 3800 * p, 3000, .04, .06, { at: .02 }); },
  heal: (b) => { hiss(b, 'highpass', 5200, 1800, .5, .2, { a: .1 }); tone(b, 'sine', 240, 480, .6, .2, { at: .3, a: .15 }); tone(b, 'sine', 360, 720, .6, .12, { at: .42, a: .15 }); },
  overdraw: (b) => { tone(b, 'sawtooth', 52, 34, .7, .6, { lp: 420, fm: 11, dev: 9 }); tone(b, 'sawtooth', 900, 140, .3, .16, { lp: 2600 }); hiss(b, 'bandpass', 180, 90, .6, .6, { q: 2 }); },
  spent: (b) => { tone(b, 'sawtooth', 210, 46, .8, .3, { lp: 1300, lp1: 160 }); hiss(b, 'bandpass', 1900, 480, .7, .28, { q: 1.4, a: .05 }); },
  empty: (b) => { tone(b, 'square', 190, 180, .05, .12, { lp: 1500 }); tone(b, 'square', 150, 140, .07, .12, { at: .07, lp: 1500 }); },
  deny: (b) => S.empty(b), lock: (b) => { tone(b, 'sine', 1320, 1320, .05, .14); tone(b, 'sine', 1980, 1980, .08, .12, { at: .05 }); }, tick: (b, p) => tone(b, 'sine', 1500 * p, 1400 * p, .03, .1),
  swap: (b) => { tone(b, 'square', 130, 330, .12, .13, { lp: 1800 }); metal(b, 900, .12, .2, .1); hiss(b, 'highpass', 3000, 5000, .1, .12, { at: .1 }); },
  // honest work: a trunk is hollow, ore is hard, a barrel rings. The sweet note climbs with the streak
  chop: (b, p) => { thump(b, 150 * p, .13, .95); hiss(b, 'bandpass', 1500 * p, 420, .07, 1, { q: .9 }); hiss(b, 'highpass', 3600, 2200, .035, .5); tone(b, 'triangle', 420 * p, 210, .1, .35); tone(b, 'sine', 268 * p, 250, .22, .16); },
  sweet: (b, p) => { tone(b, 'triangle', 523 * p, 523 * p, .3, .24); tone(b, 'sine', 1046 * p, 1046 * p, .42, .13, { at: .012 }); tone(b, 'sine', 1569 * p, 1569 * p, .2, .06, { at: .02 }); hiss(b, 'highpass', 5200, 7600, .07, .16); },
  timber: (b, p) => { for (let i = 0; i < 5; i++) hiss(b, 'bandpass', rnd(900, 2200), 500, .05, .5, { at: i * .07 * rnd(.7, 1.3), q: 2 }); tone(b, 'sawtooth', 190 * p, 58, .75, .3, { lp: 900, fm: 21, dev: 40, at: .1 }); thump(b, 62, .6, 1.3, .86); hiss(b, 'lowpass', 1300, 120, .7, .9, { at: .86 }); hiss(b, 'highpass', 2600, 4200, .5, .14, { at: .9 }); },
  rustle: (b, p) => { for (let i = 0; i < 3; i++) hiss(b, 'bandpass', 2400 * p * rnd(.8, 1.3), 4200, .08, .42, { at: i * .045, a: .015, q: 1.4 }); },
  mine: (b, p) => { metal(b, 620 * p, .17, .5); thump(b, 175 * p, .09, .8); hiss(b, 'highpass', 4200, 2400, .05, .8); hiss(b, 'bandpass', 1300, 700, .12, .4, { at: .04, q: 1.5 }); },
  crumble: (b) => { thump(b, 88, .32, 1); for (let i = 0; i < 7; i++) { hiss(b, 'bandpass', rnd(500, 1700), 300, .06, .55, { at: i * .05 * rnd(.6, 1.4), q: 2 }); } metal(b, 330, .3, .2, .08); },
  clank: (b, p) => { metal(b, 205 * p, .5, .8); thump(b, 120 * p, .12, .7); hiss(b, 'bandpass', 2600, 1200, .05, .6); },
  bang: (b, p) => { metal(b, 128 * p, .7, .85); thump(b, 78 * p, .28, 1.1); hiss(b, 'lowpass', 2400, 300, .12, .7); },
  // guns: a crack, a body, a tail that the basin gives back
  pipegun: (b, p) => { hiss(b, 'lowpass', 9000, 380, .2, 1.7); thump(b, 118 * p, .34, 1.7); hiss(b, 'bandpass', 900, 240, .5, .9, { at: .02 }); metal(b, 240 * p, .25, .3, .02); hiss(b, 'lowpass', 900, 90, 1.1, .5, { at: .08, a: .05 }); },
  rifle: (b, p) => { hiss(b, 'highpass', 2400, 900, .05, 1.8); hiss(b, 'bandpass', 2600 * p, 420, .16, 1.3); thump(b, 150 * p, .2, 1.4); tone(b, 'sawtooth', 1300 * p, 90, .07, .4, { lp: 5000 }); hiss(b, 'lowpass', 1500, 110, 1.5, .5, { at: .06, a: .04 }); metal(b, 1150, .12, .14, .12); },
  reload: (b, p) => { metal(b, 700 * p, .06, .4); hiss(b, 'highpass', 3000, 3600, .04, .4); metal(b, 460 * p, .08, .36, .42); metal(b, 900 * p, .05, .4, .86); thump(b, 260, .06, .5, .88); hiss(b, 'highpass', 2600, 4200, .06, .3, { at: .9 }); },
  aim: (b) => { tone(b, 'square', 760, 1180, .32, .1, { lp: 3200, a: .05 }); tone(b, 'square', 1500, 1500, .05, .12, { at: .4, lp: 4000 }); },
  beep: (b, p) => { tone(b, 'square', 1700 * p, 1700 * p, .07, .22, { lp: 4200 }); }, blast: (b) => { hiss(b, 'lowpass', 7000, 90, 1.1, 2); thump(b, 62, 1.1, 2); metal(b, 96, 1.3, .7, .05); hiss(b, 'lowpass', 700, 60, 2.6, .7, { at: .2, a: .1 }); },
  craft: (b) => { metal(b, 560, .12, .4); metal(b, 760, .16, .4, .13); tone(b, 'triangle', 660, 990, .22, .2, { at: .26 }); }, door: (b) => { tone(b, 'sawtooth', 90, 170, .3, .24, { lp: 900, fm: 17, dev: 10 }); thump(b, 130, .1, .7, .28); }, locked: (b) => { metal(b, 330, .12, .5); tone(b, 'square', 210, 170, .16, .16, { at: .08, lp: 1300 }); }, eat: (b) => { for (let i = 0; i < 3; i++) hiss(b, 'bandpass', 1300, 700, .06, .4, { at: i * .14, q: 1.4 }); },
  // machines
  alert: (b, p) => { tone(b, 'square', 330 * p, 520 * p, .1, .16, { lp: 1900 }); tone(b, 'square', 520 * p, 260 * p, .2, .16, { at: .12, lp: 1700, fm: 31, dev: 40 }); },
  tell: (b, p) => { tone(b, 'sawtooth', 120 * p, 460 * p, .36, .17, { lp: 1300, lp1: 3000, a: .04, fm: 24, dev: 12 }); },              // servo spinning up: the strike is coming
  spit: (b, p) => { hiss(b, 'bandpass', 700 * p, 2600, .16, .7, { q: 2 }); thump(b, 240, .12, .5); },
  die: (b, p) => { tone(b, 'sawtooth', 340 * p, 32, .95, .3, { lp: 2100, lp1: 200, fm: 17, dev: 30 }); hiss(b, 'highpass', 5200, 1300, .9, .26, { at: .08 }); metal(b, 190 * p, .5, .3, .42); thump(b, 90, .3, .7, .42); },
  playerDie: (b) => { tone(b, 'sawtooth', 160, 24, 2.4, .4, { lp: 900, lp1: 90 }); hiss(b, 'highpass', 4000, 900, 2, .24, { a: .1 }); for (let i = 0; i < 3; i++) tone(b, 'sine', 740, 730, .16, .14, { at: .5 + i * .42 }); tone(b, 'sine', 740, 736, 1.6, .12, { at: 1.8 }); },
  slam: (b, p) => { thump(b, 74 * p, .7, 1.3); hiss(b, 'lowpass', 1500, 90, .6, 1); metal(b, 120 * p, .7, .3); },
  servo: (b, p) => { tone(b, 'sawtooth', 62 * p, 150 * p, .8, .3, { lp: 500, lp1: 1500, a: .1, fm: 19, dev: 8 }); hiss(b, 'bandpass', 900, 1500, .7, .14, { a: .1, q: 3 }); },
  craneStep: (b, p) => { thump(b, 60 * p, .4, .9); metal(b, 150 * p, .4, .24); hiss(b, 'highpass', 2400, 4200, .3, .1, { at: .12 }); },
  launch: (b) => { hiss(b, 'bandpass', 240, 1300, .5, .9, { a: .05 }); thump(b, 110, .3, .8); metal(b, 260, .5, .3); },
  legBreak: (b) => { metal(b, 170, 1.2, .8); hiss(b, 'lowpass', 6000, 300, .5, 1); thump(b, 95, .5, 1.1); tone(b, 'sawtooth', 800, 70, .6, .24, { at: .1, lp: 2200 }); },
  topple: (b) => { tone(b, 'sawtooth', 190, 36, 1, .5, { lp: 800, fm: 13, dev: 24 }); metal(b, 98, 1.5, .7, .4); },
  // the sea, the houses, the line
  siren: (b) => { for (let i = 0; i < 2; i++) { tone(b, 'sawtooth', 116, 311, 1.9, .5, { lp: 1500, a: .5, at: i * 3.1 }); tone(b, 'sawtooth', 311, 116, 1.6, .5, { lp: 1500, a: .02, at: 1.75 + i * 3.1 }); tone(b, 'square', 117, 313, 1.9, .16, { lp: 900, a: .5, at: i * 3.1 }); } },
  waveHit: (b) => { hiss(b, 'lowpass', 5200, 90, 2.6, 2.2, { a: .02 }); hiss(b, 'lowpass', 420, 50, 3.4, 1.8, { brown: true }); thump(b, 48, 1.4, 1.8); hiss(b, 'highpass', 2600, 1200, 2.2, .5, { at: .25, a: .2 }); },
  splash: (b, p) => { hiss(b, 'bandpass', 1500 * p, 420, .4, .9, { q: .7 }); thump(b, 120 * p, .18, .6); hiss(b, 'highpass', 3800, 2000, .55, .22, { at: .08, a: .05 }); },
  plop: (b, p) => { tone(b, 'sine', 420 * p, 150, .12, .4); hiss(b, 'bandpass', 1900, 800, .2, .4); },
  swimStroke: (b, p) => { hiss(b, 'bandpass', 700 * p, 1500, .38, .4, { q: .8, a: .12 }); },
  bump: (b, p) => { thump(b, 58 * p, .6, 1.6); metal(b, 92 * p, 1.1, .7, .02); hiss(b, 'lowpass', 1800, 140, .4, .9); tone(b, 'sawtooth', 210 * p, 74, .8, .22, { lp: 700, fm: 9, dev: 30, at: .1 }); },
  groan: (b, p) => { tone(b, 'sawtooth', 96 * p, 61 * p, 1.5, .24, { lp: 460, fm: 7, dev: 14, a: .3 }); tone(b, 'triangle', 233 * p, 171 * p, .9, .1, { at: .5, a: .25, fm: 11, dev: 18 }); },
  aground: (b) => { hiss(b, 'lowpass', 900, 120, 1.3, 1.2, { a: .1 }); thump(b, 52, .8, 1.5, .5); metal(b, 118, .9, .5, .52); },
  thunder: (b) => { hiss(b, 'lowpass', 300, 45, 4, 1.7, { brown: true, a: .3 }); hiss(b, 'lowpass', 700, 60, 2.4, .8, { at: .5, a: .1 }); thump(b, 40, 2, .8, .2); },
  lineFire: (b, p) => { hiss(b, 'highpass', 1800, 5200, .16, .9); thump(b, 210 * p, .12, 1); for (let i = 0; i < 9; i++) metal(b, 1500 - i * 60, .03, .22, .05 + i * .045); },
  hookHouse: (b, p) => { metal(b, 290 * p, .8, 1.1); metal(b, 447 * p, .5, .6, .03); thump(b, 110, .2, 1.1); hiss(b, 'bandpass', 3400, 1500, .07, .8); }, hookSmall: (b, p) => { metal(b, 620 * p, .3, .7); thump(b, 190, .1, .7); },
  haul: (b, p) => { for (let i = 0; i < 6; i++) { metal(b, 880 * p, .04, .3, i * .07); thump(b, 160, .04, .3, i * .07); } tone(b, 'sawtooth', 74 * p, 118 * p, .5, .22, { lp: 900, a: .06 }); },
  taut: (b, p) => { tone(b, 'triangle', 98 * p, 131 * p, .7, .5, { fm: 5, dev: 6 }); tone(b, 'sine', 392 * p, 523 * p, .5, .12, { a: .05 }); }, lineBack: (b) => { hiss(b, 'bandpass', 1500, 4200, .3, .35, { a: .05 }); metal(b, 900, .06, .3, .3); },
  strain: (b, p) => { tone(b, 'sawtooth', 150 * p, 210 * p, .4, .34, { lp: 900, fm: 13, dev: 40, a: .05 }); metal(b, 310 * p, .25, .4, .1); hiss(b, 'bandpass', 900 * p, 500, .2, .3, { q: 3 }); },
  doorOff: (b) => { hiss(b, 'lowpass', 6000, 260, .45, 1.4); metal(b, 150, .9, 1); metal(b, 233, .6, .7, .06); thump(b, 82, .5, 1.5); tone(b, 'sawtooth', 700, 90, .35, .4, { lp: 2600 }); },
  lineCut: (b, p) => { tone(b, 'sawtooth', 640 * p, 70, .3, .6, { lp: 3200 }); hiss(b, 'highpass', 2500, 6500, .16, .8); metal(b, 380 * p, .4, .5, .04); }, jump: (b, p) => { hiss(b, 'highpass', 1500 * p, 3600, .14, .22, { a: .02 }); thump(b, 130, .07, .3); },
  climb: (b) => { hiss(b, 'bandpass', 900, 500, .5, .5, { a: .05 }); metal(b, 260, .2, .4, .18); }, jumpLand: (b, p) => { thump(b, 92 * p, .14, .8); metal(b, 180 * p, .2, .3); },
  horn: (b, p) => { for (const r of [1, 1.498, 2.01]) tone(b, 'sawtooth', 73 * r * p, 69 * r * p, 2, .34 / r, { lp: 900, lp1: 420, a: .14 }); },
  bossDown: (b) => { thump(b, 50, 1.6, 1.3); hiss(b, 'lowpass', 3000, 60, 2.2, .9); metal(b, 82, 2.4, .7, .1); tone(b, 'sine', 146.8, 146.8, 3.2, .24, { at: 1, a: .4 }); tone(b, 'sine', 220, 220, 3.2, .2, { at: 1.3, a: .4 }); },
  // the body that walks home, the reactor, the base
  huskWake: (b, p) => { tone(b, 'sine', 220 * p, 208 * p, 1.4, .24, { a: .3, fm: 6, dev: 9 }); tone(b, 'sawtooth', 55 * p, 82 * p, 1, .3, { lp: 600, a: .2 }); hiss(b, 'bandpass', 700, 1600, .9, .26, { q: 3, a: .3 }); },
  huskDown: (b) => { tone(b, 'sine', 440, 110, 1.8, .26); tone(b, 'sine', 293.7, 293.7, 2.2, .2, { at: .25, a: .2 }); hiss(b, 'highpass', 5000, 1500, 1.3, .22); },
  huskHome: (b) => { for (let i = 0; i < 3; i++) { thump(b, 115, .2, .9, i * .42); metal(b, 210, .3, .34, i * .42); } },
  hearth: (b) => { tone(b, 'sawtooth', 36, 110, 1.3, .4, { lp: 260, lp1: 1500, a: .3 }); tone(b, 'sine', 220, 330, 1.7, .22, { at: .6, a: .4 }); hiss(b, 'bandpass', 300, 1500, 1, .3, { a: .4 }); },
  feed: (b) => { metal(b, 520, .14, .3); tone(b, 'sine', 165, 330, .5, .24, { at: .1, a: .08 }); }, rest: (b) => { tone(b, 'sine', 146.8, 146.8, 2, .2, { a: .2 }); tone(b, 'sine', 220, 220, 2, .15, { at: .18, a: .2 }); tone(b, 'sine', 293.7, 293.7, 2.2, .12, { at: .4, a: .2 }); },
  build: (b, p) => { metal(b, 330 * p, .2, .5); thump(b, 140, .14, .7); tone(b, 'square', 1700, 2300, .07, .05, { at: .1 }); }, break: (b) => { hiss(b, 'lowpass', 3600, 200, .5, .9); metal(b, 190, .7, .5); thump(b, 84, .3, .8); },
  scrap: (b, p) => { metal(b, 760 * p, .18, .36); hiss(b, 'bandpass', 4200, 2000, .1, .36); }, wood: (b, p) => S.scrap(b, p * .7), forge: (b) => { for (let i = 0; i < 3; i++) { metal(b, 480 + i * 90, .3, .4, i * .16); hiss(b, 'highpass', 4000, 6000, .1, .3, { at: i * .16 }); } },
};

export function sfx(name, o = {}) {            // o: {x,z,gain,pitch}
  if (!ac || ac.state !== 'running' || voices > 90 || !S[name]) return;
  const t = ac.currentTime; if (t - (last[name] ?? -1) < .035) return; last[name] = t;
  try {
    let v = o.gain ?? 1, pan = 0; const p = G.player, c = G.camera;
    if (o.x !== undefined && p) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > (o.far ? 170 : 60)) return; v *= 1 / (1 + Math.pow(d / (o.far ? 34 : 11), 1.6)); const e = c.matrixWorld.elements; pan = clamp((dx * e[0] + dz * e[2]) / Math.max(6, d), -.8, .8); }
    const g = ac.createGain(); g.gain.value = v; let tail = g;
    if (pan && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = pan; g.connect(s); tail = s; }
    tail.connect(out); const w = ac.createGain(); w.gain.value = .32; tail.connect(w).connect(wet);
    S[name](g, (o.pitch ?? 1) * (.95 + Math.random() * .1)); setTimeout(() => { tail.disconnect(); w.disconnect(); }, 6000);
  } catch (e) { debug.error = name + ': ' + e.message; }                      // sound is never worth a crash
}

// ---- ambience: wind, the Mast's drone, a tool hum in your hand, and a pulse when something wants you dead
function startAmbience() {
  const loop = (buf, type, f, q, v) => { const n = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = v; n.connect(k).connect(g).connect(out); n.start(); return { k, g }; };
  const osc = (type, f, lp, v) => { const n = ac.createOscillator(), k = ac.createBiquadFilter(), g = ac.createGain(); n.type = type; n.frequency.value = f; k.type = 'lowpass'; k.frequency.value = lp; g.gain.value = v; n.connect(k).connect(g).connect(out); n.start(); return { n, k, g }; };
  amb = { wind: loop(brown, 'bandpass', 420, .6, .16), air: loop(white, 'bandpass', 2600, 1.4, .006), d1: osc('sawtooth', 36.7, 130, .1), d2: osc('sawtooth', 36.95, 160, .08), hum: osc('sawtooth', 92, 380, 0), step: 0, next: 0, ping: 6, heat: 0 };
}
const loop2 = (buf, type, f, q) => { const n = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; n.connect(k).connect(g).connect(out); n.start(); return { n, k, g }; };
const BASS = [36.7, 0, 36.7, 36.7, 0, 43.65, 36.7, 0], BOSS = [36.7, 36.7, 0, 36.7, 43.65, 0, 55, 49];
let padTry = 0;
export function update(dt) {                    // ambience follows G.night, combat, boss
  if (input.device === 'pad' && (!ac || ac.state !== 'running') && (padTry -= dt) < 0) { padTry = 1; unlock(); }
  if (!ac || !amb || ac.state !== 'running') return;
  const t = ac.currentTime, p = G.player, set = (a, v, k = .4) => a.setTargetAtTime(v, t, k);
  let foes = 0; if (G.mode === 'play') for (const e of G.enemies) if (!e.dead && e.state === 'fight') foes++;
  const boss = G.boss && !G.boss.dead ? 1 : 0; amb.heat = damp(amb.heat, boss ? 1 : foes ? .6 : 0, foes || boss ? 3 : .7, dt);
  const gust = .6 + .4 * Math.sin(t * .23) * Math.sin(t * .11 + 1);
  set(amb.wind.g.gain, .17 * gust + G.night * .07); set(amb.wind.k.frequency, 300 + 260 * gust - G.night * 90); set(amb.air.g.gain, .004 + G.night * .008);
  const near = p ? clamp(1 - Math.hypot(p.x, p.z) / 180) : 0; set(amb.d1.g.gain, .06 + near * .1); set(amb.d2.g.gain, .05 + near * .1); set(amb.d1.k.frequency, 110 + near * 130);
  const c = p?.act, live = c?.type === 'atk'; set(amb.hum.g.gain, G.mode === 'play' ? (live ? .09 : .012) : 0, .04); set(amb.hum.n.frequency, ({ cutter: 98, maul: 55, pike: 147 }[wpn()] || 70) * (live && c.phase === 0 ? 1.5 : 1), .06); set(amb.hum.k.frequency, live ? 1100 : 300, .05);
  if ((amb.ping -= dt) < 0) { amb.ping = 13 + Math.random() * 9; const b = ac.createGain(); b.gain.value = .5; b.connect(wet); tone(b, 'sine', 587.3, 584, 2.2, .12, { a: .02 }); tone(b, 'sine', 440, 438, 2.6, .07, { at: .5, a: .02 }); setTimeout(() => b.disconnect(), 7000); }
  // the sea: a floor of rain, and a roar you hear before you see the reason
  amb.rain ||= loop2(white, 'bandpass', 3300, .5); amb.roar ||= loop2(brown, 'lowpass', 160, .4); const roofed = G.sheltered ? .35 : 1, f = G.tide === 'horn' || G.tide === 'wave' ? clamp(1 - Math.max(0, (G.eta ?? 20)) / 24) : 0, on = G.mode === 'title' ? .5 : 1;
  set(amb.rain.g.gain, (.022 + .012 * gust) * roofed * on); set(amb.rain.k.frequency, G.sheltered ? 900 : 3300); set(amb.roar.g.gain, (G.tide === 'high' ? .34 + .12 * Math.sin(t * .7) : f * f * 1.7 + .05) * on, .25); set(amb.roar.k.frequency, 130 + f * 620);
  if ((amb.crack = (amb.crack ?? 14) - dt) < 0) { amb.crack = 24 + Math.random() * 30; sfx('thunder', { gain: .3 + Math.random() * .35 }); G.flashT = t; } if (G.tide === 'high' && p?.deck != null && (amb.gr = (amb.gr ?? 4) - dt) < 0) { amb.gr = 5 + Math.random() * 7; sfx('groan', { gain: .35 + Math.random() * .3 }); }
  if (p?.swim && Math.hypot(p.vx || 0, p.vz || 0) > .5 && (amb.st = (amb.st ?? 0) - dt) < 0) { amb.st = .62; sfx('swimStroke'); }
  if (amb.heat > .06) {
    if (amb.next < t - .3) amb.next = t; const beat = 60 / (boss ? 124 : 100) / 2;
    while (amb.next < t + .08) {
      const i = amb.step++ % 8, f = (boss ? BOSS : BASS)[i], at = Math.max(0, amb.next - t), v = amb.heat;
      if (f) tone(out, 'sawtooth', f * 2, f * 2 * .98, .16, .2 * v, { at, lp: 260 + 420 * v, q: 5 });
      if (i % 4 === 0) thump(out, 92, .16, .42 * v, at); if (boss && i % 2) hiss(out, 'highpass', 5200, 7000, .035, .07 * v, { at }); if (boss && i === 4) metal(out, 164, .2, .16, at);
      amb.next += beat;
    }
  } else amb.next = 0;
}
