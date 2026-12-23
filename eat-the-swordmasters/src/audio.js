// All sound is made here, from nothing: no files. Starts on the first click or key press.
// The notes are in score.js, the instruments in voices.js. This file plays them, makes the effects, and keeps room for the warnings.
import { wideSound } from './widesound.js';
import { THEMES, compile, sting as stingOf } from './score.js';
import { band, RATE } from './voices.js';
const rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const vol = { music: 0.6, sfx: 0.8, voice: 0.8 };
const MUS = 0.44,
  SFX = 2.3;
let E = null, // the running engine: one audio context and everything hanging off it
  off = false, // rendering offline, for tests
  boost = 1,
  onPlay = null;
const want = { id: 'tide', l: 0, place: 'surf', low: false, hush: false };
let raw = null;

function engine(ac) {
  raw = raw || band();
  const g = (v, to) => {
      const n = ac.createGain();
      n.gain.value = v;
      if (to) n.connect(to);
      return n;
    },
    cp = ac.createDynamicsCompressor(),
    e = { ac, voices: [], last: {}, duckT: 0, song: null, amb: null, x: 0, lite: false, buf: {} };
  // only catches pile-ups; everything is mixed to sit under it
  cp.threshold.value = -9;
  cp.knee.value = 6;
  cp.ratio.value = 12;
  cp.attack.value = 0.002;
  cp.release.value = 0.12;
  // and this rounds off the last few peaks a limiter is too slow for
  const sh = ac.createWaveShaper(),
    cv = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) {
    const x = i / 512 - 1,
      a = Math.abs(x);
    cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27));
  }
  sh.curve = cv;
  cp.connect(sh);
  sh.connect(ac.destination);
  e.out = g(0.62, cp);
  e.mus = g(0, e.out);
  e.sfx = g(0, e.out);
  // the warnings have their own way out, which nothing ever turns down
  e.cue = g(1, e.sfx);
  e.fx = g(1, e.sfx);
  // people talking. babble.js makes what goes in here
  e.say = g(0, e.out);
  e.lp = ac.createBiquadFilter();
  e.lp.type = 'lowpass';
  e.lp.frequency.value = 16000;
  e.lp.Q.value = 0.4;
  e.lp.connect(e.mus);
  e.duck = g(1, e.lp);
  e.rest = g(1, e.duck); // steps back for a sting
  e.place = g(1, e.mus);
  e.stingBus = g(1, e.mus);
  const n = ac.sampleRate;
  e.noise = ac.createBuffer(1, n * 2, n);
  const d = e.noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // the noise is also looped for wind and surf, so its ends have to meet
  for (let i = 0; i < 2000; i++) d[d.length - 2000 + i] = d[d.length - 2000 + i] * (1 - i / 2000) + d[i] * 0 + d[0] * (i / 2000);
  for (const k in raw)
    e.buf[k] = raw[k].map((r) => {
      const b = ac.createBuffer(1, r.b.length, RATE);
      b.getChannelData(0).set(r.b);
      return { b, m: r.m, loop: r.loop };
    });
  return e;
}
const live = () => E && (off || E.ac.state === 'running');
export function start() {
  if (E) {
    if (E.ac.state !== 'running' && !want.away) E.ac.resume().catch(() => {});
    return;
  }
  try {
    E = engine(new (window.AudioContext || window.webkitAudioContext)());
    setVol();
  } catch (e) {
    E = null;
  }
}
export function setVol() {
  if (!E) return;
  const t = E.ac.currentTime;
  E.mus.gain.setTargetAtTime(vol.music * MUS * (want.hush ? 0.5 : 1), t, 0.03);
  E.sfx.gain.setTargetAtTime(vol.sfx * SFX, t, 0.03);
  E.say.gain.setTargetAtTime(vol.voice * SAY, t, 0.03);
}
const SAY = 1;
// what babble.js needs to speak: where, when and some noise. Null when nothing can be heard
export const mouth = () => (live() ? { ac: E.ac, out: E.say, noise: E.noise, t: E.ac.currentTime } : null);
// step back a little while somebody is talking
export function listen(sec) {
  if (live()) dip(E.duck, E.ac.currentTime, 0.6, sec, 0.3);
}
// the tab went away or came back
export function away(on) {
  want.away = on;
  if (E) (on ? E.ac.suspend() : E.ac.resume()).catch(() => {});
}
const tone_ = () => {
  if (!E) return;
  E.lp.frequency.setTargetAtTime(want.hush ? 700 : want.low ? 1500 : 16000, E.ac.currentTime, 0.15);
};
// near death the music goes under water and a heart comes in
export function low(on) {
  if (want.low !== on) {
    want.low = on;
    tone_();
  }
}
// paused: the music keeps going, in the next room
export function hush(on) {
  if (want.hush !== on) {
    want.hush = on;
    tone_();
    setVol();
  }
}
// a slow machine: leave out the notes nobody will miss
export function lite(on) {
  if (E) E.lite = on;
}
export const onSound = (f) => {
  onPlay = f;
};
// where the next effects come from, in arena units from the middle of the screen
export function from(x) {
  if (E) E.x = Number.isFinite(x) ? x : 0;
}

// ---- small parts the effects are built from
let V = null; // the voice being built
function tone(f, t, d, o = {}) {
  const g = E.ac.createGain(),
    s = E.ac.createOscillator();
  s.type = o.w || 'sine';
  s.frequency.setValueAtTime(f, t);
  if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || d));
  env(g, t, d, o);
  s.connect(g);
  g.connect(V.out);
  s.start(t);
  s.stop(t + d + 0.02);
  V.end = Math.max(V.end, t + d);
}
function env(g, t, d, o) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime((o.g || 0.3) * boost, t + (o.a || 0.003));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
}
function nz(t, d, f, o = {}) {
  const s = E.ac.createBufferSource(),
    b = E.ac.createBiquadFilter(),
    g = E.ac.createGain();
  s.buffer = E.noise;
  b.type = o.ty || 'bandpass';
  b.frequency.setValueAtTime(f, t);
  if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  b.Q.value = o.q || 1;
  env(g, t, d, o);
  s.connect(b);
  b.connect(g);
  g.connect(V.out);
  s.start(t, Math.random() * 1.2);
  s.stop(t + d + 0.02);
  V.end = Math.max(V.end, t + d);
}
// one note on one of the instruments
const ATT = { organ: 0.09, hum: 0.09, reed: 0.02, horn: 0.035 },
  REL = { organ: 0.14, hum: 0.16, reed: 0.06, horn: 0.1 },
  LEV = {
    gut: 0.62,
    bass: 0.6,
    wood: 0.5,
    glass: 0.42,
    bell: 0.3,
    reed: 0.2,
    organ: 0.12,
    hum: 0.34,
    horn: 0.34,
    dk: 0.62,
    dt: 0.36,
    ds: 0.13,
    dw: 0.2,
    dc: 0.13,
    dm: 0.5,
    db: 0.26,
  };
function note(i, m, t, d, v, to, pan = 0) {
  const R = E.buf[i];
  let r = R[0];
  for (const q of R) if (Math.abs(q.m - m) < Math.abs(r.m - m)) r = q;
  const s = E.ac.createBufferSource(),
    g = E.ac.createGain(),
    G = LEV[i] * v,
    k = i[0] === 'd' && i !== 'dm' ? 1 : Math.pow(2, (m - r.m) / 12);
  s.buffer = r.b;
  s.playbackRate.value = k;
  if (r.loop) {
    const a = ATT[i],
      z = REL[i];
    s.loop = true;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(G, t + a);
    const e = Math.max(t + a + 0.01, t + d - 0.03);
    g.gain.linearRampToValueAtTime(G * 0.8, e);
    g.gain.linearRampToValueAtTime(0, e + z);
    s.start(t, Math.random() * 0.4);
    s.stop(e + z + 0.01);
  } else {
    g.gain.value = G;
    s.start(t);
  }
  s.connect(g);
  if (pan && E.ac.createStereoPanner) {
    const p = E.ac.createStereoPanner();
    p.pan.value = pan * 0.45;
    g.connect(p);
    p.connect(to);
  } else g.connect(to);
}

// ---- effects
// What a body is made of, by enemy or master id. Anything new sounds like flesh until it is listed here.
export const MAT = {
  skit: 'reed',
  spear: 'reed',
  reed: 'reed',
  jelly: 'jelly',
  eel: 'jelly',
  nurse: 'jelly',
  shell: 'shell',
  clam: 'shell',
  urchin: 'shell',
  abbot: 'shell',
  bell: 'bell',
  cook: 'bell',
  puppet: 'wood',
  thread: 'string',
  lamp: 'glass',
  first: 'flesh',
  toad: 'flesh',
  moth: 'paper',
  hat: 'reed',
  guest: 'reed',
  nobody: 'reed',
  second: 'glass',
  snatch: 'paper',
  post: 'wood',
  huff: 'puff',
  angler: 'jelly',
  half: 'string',
  pell: 'wood',
  doze: 'puff',
  cask: 'wood',
  pod: 'reed',
  pea: 'reed',
  crock: 'shell',
  ladle: 'bell',
  drum: 'wood',
  stitch: 'string',
  kite: 'paper',
  snuff: 'bell',
  pane: 'glass',
  nettle: 'reed',
  plank: 'wood',
  bunting: 'puff',
};
// the rare ones: one for each thing payoff.js and the people in the fight do
const MORE = {
  // the blow that ends a room, or a master: one clean edge, and then nothing at all
  last(t) {
    nz(t, 0.05, 7000, { g: 0.55, q: 0.4 });
    nz(t + 0.01, 0.5, 2600, { f2: 260, g: 0.34, q: 0.9 });
    tone(64, t, 0.7, { f2: 31, g: 0.85 });
    tone(1480, t + 0.02, 0.9, { f2: 1440, g: 0.05 });
  },
  // sword shaken dry
  flick(t) {
    nz(t, 0.09, 2200, { f2: 5200, g: 0.22, q: 1.6, a: 0.02 });
    for (let i = 0; i < 4; i++) tone(rnd(700, 1300), t + 0.1 + i * 0.035, 0.03, { f2: rnd(300, 500), g: 0.05 });
  },
  // that would have been the end of you
  near(t) {
    tone(58, t, 0.16, { f2: 44, g: 0.7 });
    tone(55, t + 0.2, 0.2, { f2: 40, g: 0.55 });
    tone(2350, t, 1.0, { f2: 2330, g: 0.045, a: 0.05 });
  },
  clean(t) {
    [523, 784, 1047, 1568].forEach((f, i) => tone(f, t + i * 0.075, 0.7 - i * 0.08, { g: 0.13, w: 'triangle' }));
    nz(t, 0.05, 900, { g: 0.6, q: 0.8 });
    tone(96, t, 0.2, { f2: 60, g: 0.6 });
  },
  // something new on your body
  grow(t, p) {
    for (let i = 0; i < 6; i++) nz(t + i * 0.055, 0.08, 220 + i * 150, { f2: 420 + i * 260, g: 0.36, q: 6 });
    tone(110 * p, t, 0.42, { f2: 330, g: 0.22 });
    tone(196, t + 0.36, 0.16, { f2: 392, g: 0.26, w: 'triangle' });
  },
  found(t) {
    nz(t, 0.7, 900, { f2: 6200, g: 0.2, q: 1.8, a: 0.3 });
    [587, 880, 1175].forEach((f, i) => tone(f, t + 0.55 + i * 0.02, 1.2 - i * 0.2, { g: 0.16 / (i + 1) }));
  },
  lid(t, p, o) {
    const n = o.n || 0;
    [1, 2.31, 3.9].forEach((m, i) => tone((430 + n * 9) * m, t, 0.16 - i * 0.03, { g: (0.2 * (1 - n * 0.045)) / (i + 1) }));
    nz(t, 0.02, 3800, { g: 0.16 });
  },
  string(t, p, o) {
    const f = [523, 494, 440, 392, 262][o.n || 0] || 262;
    tone(f, t, 0.3, { f2: f * 0.7, g: 0.2, w: 'sawtooth' });
    tone(f * 2, t, 0.12, { g: 0.1, w: 'triangle' });
    nz(t, 0.03, 4400, { g: 0.4 });
  },
  glow(t) {
    [294, 440, 587].forEach((f, i) => tone(f, t + i * 0.04, 1.3 - i * 0.2, { g: 0.1, a: 0.12 }));
  },
  // one person, clapping
  clap(t) {
    [0, 0.21, 0.42, 0.66].forEach((d, i) => {
      nz(t + d, 0.05, 1500 + 90 * i, { g: 0.4, q: 1.1 });
      nz(t + d + 0.012, 0.07, 900, { g: 0.2, q: 1 });
    });
  },
  // a sword coming down out of the sky into the boards
  blade(t, p, o) {
    const f = 700 + (o.n || 0) * 74;
    nz(t, 0.06, 2600, { g: 0.4, q: 0.7 });
    [1, 2.76, 5.4].forEach((m, i) => tone(f * m, t, 0.4 - i * 0.1, { g: 0.12 / (i + 1) }));
    tone(110, t, 0.12, { f2: 50, g: 0.4 });
  },
  // each master going down
  fin(t, p, o) {
    const k = o.k;
    if (k === 'reed') for (let i = 0; i < 9; i++) nz(t + i * 0.024, 0.05, rnd(2400, 4600), { g: 0.55, q: 1.4 });
    else if (k === 'toad') {
      tone(70, t, 1.0, { f2: 168, g: 0.32, w: 'sawtooth', a: 0.3 });
      nz(t, 1.0, 180, { f2: 700, g: 0.2, q: 5, a: 0.4 });
    } else if (k === 'abbot')
      [0, 0.3, 0.62].forEach((d, i) =>
        [1, 2.4, 3.7].forEach((m, j) => tone((220 - i * 32) * m, t + d, 1.2 - j * 0.3, { g: 0.2 / (j + 1) })),
      );
    else if (k === 'thread') {
      tone(247, t, 0.72, { f2: 392, g: 0.13, w: 'sawtooth', a: 0.05 });
      tone(249, t, 0.72, { f2: 397, g: 0.13, w: 'sawtooth', a: 0.05 });
    } else if (k === 'cook') for (let i = 0; i < 9; i++) tone(rnd(160, 380), t + i * 0.09, 0.09, { f2: rnd(420, 760), g: 0.18 });
    else if (k === 'puppet') tone(98, t, 0.5, { f2: 73, g: 0.4, w: 'triangle' });
    else if (k === 'lamp') {
      nz(t, 0.3, 1800, { f2: 200, g: 0.3, q: 0.8 });
      tone(880, t, 0.5, { f2: 220, g: 0.1 });
    } else if (k === 'moth') nz(t, 0.7, 340, { f2: 1200, g: 0.4, q: 0.6, a: 0.12 });
    else if (k === 'first') tone(41, t, 1.9, { f2: 36, g: 0.26, a: 0.2 });
    else if (k === 'pell') {
      nz(t, 0.14, 900, { f2: 3200, g: 0.3, q: 2 });
      tone(330, t + 0.16, 0.06, { g: 0.3, w: 'square' });
    } else tone(110, t, 0.8, { f2: 82, g: 0.4, w: 'triangle' });
  },
  // ---- people, in the middle of a fight
  // somebody with a name walks in: a knock, then their note
  guest(t) {
    for (const d of [0, 0.17]) (tone(180, t + d, 0.09, { f2: 120, g: 0.45, w: 'triangle' }), nz(t + d, 0.03, 1100, { g: 0.3 }));
    [147, 220, 370].forEach((f, i) => tone(f, t + 0.36, 1.5 - i * 0.3, { g: 0.24 / (i + 1) }));
  },
  left(t) {
    nz(t, 0.35, 500, { f2: 3400, g: 0.3, q: 1.2, a: 0.03 });
    tone(330, t, 0.3, { f2: 880, g: 0.12 });
    tone(880, t + 0.3, 0.12, { f2: 660, g: 0.07 });
  },
  // his spare hands reaching in from above
  hands(t) {
    for (let i = 0; i < 4; i++) tone(392 - i * 41, t + i * 0.07, 0.16, { g: 0.15, w: 'triangle' });
    nz(t, 0.3, 700, { f2: 260, g: 0.24, q: 2 });
  },
  // the big one: a long way up, and coming
  hand(t) {
    tone(520, t, 1.1, { f2: 74, g: 0.16, a: 0.1 });
    nz(t, 1.1, 1600, { f2: 200, g: 0.24, q: 1.4, a: 0.5 });
  },
  walkon(t) {
    [392, 523, 659, 523, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.12, { g: 0.13, w: 'square' }));
  },
  ally(t, p) {
    nz(t, 0.16, 900 * p, { f2: 3800, g: 0.34, q: 1.4, a: 0.02 });
    tone(587, t + 0.1, 0.4, { g: 0.1 });
    tone(150, t + 0.08, 0.2, { f2: 60, g: 0.4 });
  },
  bow(t) {
    [659, 587, 494, 523].forEach((f, i) => tone(f, t + i * 0.1, 0.3, { g: 0.1, w: 'triangle' }));
    for (let i = 0; i < 12; i++) nz(t + 0.2 + i * 0.05 + rnd(0, 0.03), 0.03, rnd(1200, 2000), { g: 0.13, q: 1 });
  },
  flowers(t) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.045, 0.06, rnd(3000, 5200), { g: 0.12, q: 1.2 });
    [784, 988, 1175].forEach((f, i) => tone(f, t + i * 0.06, 0.26, { g: 0.07 }));
  },
  // all of the wind-up, and then: no
  feint(t) {
    nz(t, 0.12, 1600, { f2: 500, g: 0.24, q: 1.6, a: 0.01 });
    tone(440, t + 0.03, 0.12, { f2: 415, g: 0.1, w: 'triangle' });
    tone(330, t + 0.14, 0.14, { f2: 311, g: 0.1, w: 'triangle' });
  },
  reel(t) {
    for (let i = 0; i < 7; i++) nz(t + i * 0.026, 0.018, 2600 + i * 160, { g: 0.3, q: 2 });
    tone(160, t, 0.22, { f2: 420, g: 0.2 });
  },
  burst(t) {
    tone(260, t, 0.05, { f2: 520, g: 0.4 });
    nz(t + 0.03, 0.32, 1400, { f2: 240, g: 0.5, q: 0.6 });
    tone(92, t + 0.03, 0.28, { f2: 40, g: 0.6 });
  },
  slam(t) {
    tone(74, t, 0.42, { f2: 28, g: 0.9 });
    nz(t, 0.12, 420, { f2: 1200, g: 0.4, q: 3 });
    nz(t + 0.06, 0.3, 700, { f2: 160, g: 0.4, q: 1 });
  },
  curtain(t) {
    nz(t, 0.4, 500, { f2: 1700, g: 0.4, q: 0.6, a: 0.05 });
    nz(t + 0.1, 0.28, 2600, { g: 0.12, q: 0.8 });
    tone(130, t, 0.22, { f2: 65, g: 0.4 });
  },
  poised(t) {
    tone(294, t, 0.3, { g: 0.12, a: 0.04 });
    tone(587, t + 0.1, 0.34, { g: 0.1 });
    nz(t + 0.08, 0.06, 4200, { g: 0.1 });
  },
  turn(t, p) {
    [1, 2.31].forEach((m) => tone(520 * m * p, t, 0.2, { f2: 640 * m * p, g: 0.09 / m }));
    nz(t, 0.12, 1800, { f2: 3000, g: 0.14, q: 2 });
  },
  // cutting a tongue that has been left out
  tongue(t, p) {
    nz(t, 0.1, 380 * p, { f2: 1500, g: 0.5, q: 5 });
    tone(640 * p, t, 0.14, { f2: 210, g: 0.2, w: 'triangle' });
  },
  // the big ones walking. Felt more than heard
  tread(t, p, o) {
    const m = MAT[o.k];
    tone((m === 'shell' || m === 'bell' ? 96 : 78) * p, t, 0.09, { f2: 46, g: 0.22 });
    if (m === 'shell' || m === 'wood') nz(t, 0.025, 1500 * p, { g: 0.08 });
    else if (m === 'reed') nz(t, 0.05, 2800 * p, { g: 0.07 });
    else nz(t, 0.05, 420 * p, { g: 0.1, q: 3 });
  },
};
const CUES = { glint: 1, red: 1, inside: 1, count: 1 },
  // importance when the voices run out. Warnings and what happens to you are never dropped.
  PRI = {
    glint: 9,
    red: 9,
    inside: 8,
    count: 8,
    parry: 8,
    hurt: 8,
    break: 7,
    bite: 6,
    block: 6,
    gong: 6,
    heavy: 5,
    tech: 5,
    dash: 5,
    kill: 4,
    step: 0,
    tread: 0,
    lid: 2,
    last: 7,
    near: 7,
    fin: 6,
    hand: 7,
    guest: 6,
    burst: 5,
    slam: 5,
    shot: 2,
    swing: 3,
  },
  // evened out from measured loudness (test/audio.mjs). After a parry, the warnings are the loudest things there are.
  BOOST = {
    swing: 4.6,
    glint: 5.2,
    red: 5,
    dash: 3,
    slip: 3.2,
    shot: 3.6,
    eat: 4,
    hit: 1.8,
    ward: 1.8,
    block: 2,
    empty: 2,
    charge: 2.2,
    heal: 2,
    kill: 1.8,
    heavy: 1.4,
    parry: 1.9,
    tech: 1.7,
    hurt: 1.8,
    step: 4,
    inside: 1.7,
    count: 5,
    ui: 2,
    ok: 2,
    boom: 1.2,
    flick: 3.4,
    lid: 2,
    string: 2.2,
    clap: 2.4,
    left: 2.2,
    hands: 1.5,
    walkon: 1.5,
    bow: 1.6,
    flowers: 1.5,
    feint: 2.1,
    reel: 1.8,
    poised: 1.4,
    turn: 3,
    tongue: 3.2,
    guest: 0.85,
    fin: 1.3,
  };
const CAP = 14;
function body(mat, t, p, k) {
  // what the blade meets
  if (mat === 'shell') {
    tone(1150 * p, t, 0.05, { f2: 700, g: 0.3 * k, w: 'triangle' });
    tone(1710 * p, t, 0.035, { g: 0.2 * k, w: 'triangle' });
    nz(t, 0.09, 900 * p, { g: 0.4 * k, q: 3 });
  } else if (mat === 'jelly') {
    tone(300 * p, t, 0.16, { f2: 95, g: 0.34 * k });
    nz(t + 0.01, 0.16, 340 * p, { f2: 1100, g: 0.45 * k, q: 6 });
  } else if (mat === 'reed') {
    nz(t, 0.03, 3600 * p, { g: 0.6 * k, q: 0.8 });
    nz(t + 0.025, 0.05, 1700 * p, { g: 0.5 * k, q: 3 });
    tone(520 * p, t, 0.05, { f2: 260, g: 0.2 * k, w: 'triangle' });
  } else if (mat === 'bell') {
    [1, 2.4, 4.1].forEach((m, i) => tone(640 * m * p, t, 0.34 - i * 0.08, { g: (0.17 * k) / (i + 1) }));
    nz(t, 0.03, 4200, { g: 0.3 * k });
  } else if (mat === 'glass') {
    [1, 2.7, 5.1].forEach((m, i) => tone(1250 * m * p, t + i * 0.008, 0.2 - i * 0.05, { g: (0.15 * k) / (i + 1) }));
    nz(t, 0.03, 5200, { g: 0.3 * k });
  } else if (mat === 'wood') {
    tone(610 * p, t, 0.07, { f2: 520, g: 0.36 * k });
    tone(980 * p, t, 0.04, { g: 0.2 * k });
    nz(t, 0.03, 2200, { g: 0.35 * k });
  } else if (mat === 'string') {
    tone(330 * p, t, 0.22, { f2: 318, g: 0.16 * k, w: 'sawtooth' });
    tone(494 * p, t + 0.01, 0.16, { g: 0.1 * k, w: 'triangle' });
    nz(t, 0.04, 2600, { g: 0.4 * k });
  } else if (mat === 'paper') {
    nz(t, 0.1, 3000 * p, { f2: 1500, g: 0.5 * k, q: 0.6 });
    nz(t + 0.03, 0.05, 5200, { g: 0.3 * k });
  } else if (mat === 'puff') {
    // a full bag, and the air it lets go of
    tone(210 * p, t, 0.09, { f2: 330, g: 0.26 * k });
    nz(t + 0.03, 0.17, 1500 * p, { f2: 700, g: 0.42 * k, q: 1.2, a: 0.02 });
  } else {
    nz(t, 0.12, 420 * p, { g: 0.5 * k, q: 2 });
    nz(t, 0.04, 2400, { g: 0.35 * k, q: 0.7 });
  }
}
function whoosh(w, n, t, p, o = {}) {
  if (WS.whoosh[w]) return WS.whoosh[w](n, t, p, o); // widesound.js
  const up = n === 1 ? 1.16 : 1;
  if (w === 'needle') {
    nz(t, n === 2 ? 0.17 : 0.1, 2300 * p * up, { f2: 5400, g: 0.2, q: 2.6, a: 0.02 });
    if (n === 2) tone(900, t, 0.12, { f2: 1900, g: 0.03 });
  } else if (w === 'penance') {
    nz(t, 0.3, 240 * p * up, { f2: 950, g: 0.17, q: 1.1, a: 0.1 });
    tone(74 * p, t + 0.04, 0.26, { f2: 118, g: 0.05, a: 0.08 });
  } else if (w === 'pair') {
    nz(t, 0.08, 1500 * p * up, { f2: 3300, g: 0.17, q: 1.8, a: 0.012 });
    nz(t + 0.045, 0.08, 2000 * p * up, { f2: 4000, g: 0.13, q: 1.8, a: 0.012 });
  } else if (w === 'wick') {
    nz(t, 0.17, 700 * p * up, { f2: 2100, g: 0.2, q: 1.1, a: 0.03 });
    for (let i = 0; i < 3; i++) nz(t + rnd(0.02, 0.18), 0.02, rnd(2600, 5200), { g: 0.16, q: 2 });
  } else {
    nz(t, n === 2 ? 0.24 : 0.16, 760 * p * up, { f2: n === 2 ? 2000 : 2500, g: n === 2 ? 0.28 : 0.2, q: 1.4, a: 0.035 });
    nz(t + 0.03, 0.12, 300 * p, { f2: 620, g: 0.1, q: 4 });
  }
}
const SCALE = [0, 2, 4, 5, 7, 9, 12];
const FXS = {
  // yours by sword (w), theirs by body (k). n: 0 or 1 alternates, 2 is the heavy one
  swing(t, p, o) {
    if (!o.k) return whoosh(o.w, o.n || 0, t, p, o);
    const m = MAT[o.k];
    if (m === 'shell' || m === 'flesh') nz(t, 0.22, 330 * p, { f2: 1000, g: 0.3, q: 1.1, a: 0.03 });
    else if (m === 'jelly') nz(t, 0.18, 500 * p, { f2: 1500, g: 0.24, q: 3.5, a: 0.03 });
    else if (m === 'bell' || m === 'glass') {
      nz(t, 0.14, 1200 * p, { f2: 3000, g: 0.18, q: 2, a: 0.02 });
      tone(740 * p, t, 0.2, { g: 0.03 });
    } else nz(t, 0.13, 1300 * p, { f2: 3200, g: 0.2, q: 1.9, a: 0.02 });
  },
  hit(t, p, o) {
    tone(170 * p, t, 0.12, { f2: 62, g: 0.42, w: 'triangle' });
    body(MAT[o.k], t, p * rnd(0.96, 1.05), 0.8);
  },
  heavy(t, p, o) {
    nz(t, 0.1, 1700, { g: 0.4, q: 0.6 });
    tone(128 * p, t, 0.26, { f2: 38, g: 0.75 });
    body(MAT[o.k], t + 0.012, p * 0.84, 1.15);
  },
  // climbs a scale while you keep parrying
  parry(t, p, o) {
    const f = 620 * Math.pow(2, SCALE[clamp((o.n || 1) - 1, 0, 6)] / 12);
    [1, 2.76, 4.07, 5.4, 8.1].forEach((m, i) =>
      tone(f * m, t, 0.55 - i * 0.07, { g: 0.24 / (i + 1), w: i ? 'sine' : 'triangle' }),
    );
    nz(t, 0.05, 6000, { g: 0.5, q: 0.5 });
    tone(120, t, 0.16, { f2: 50, g: 0.5 });
    if (WS.met[o.w]) WS.met[o.w](t, p); // widesound.js
  },
  ward(t, p) {
    tone(420 * p, t, 0.14, { g: 0.16, w: 'square' });
    nz(t, 0.05, 3000, { g: 0.3 });
  },
  block(t, p) {
    tone(220 * p, t, 0.15, { g: 0.26, w: 'square', f2: 150 });
    nz(t, 0.08, 1500, { g: 0.3 });
  },
  // gold: two clean high notes, going up. You can answer it.
  glint(t) {
    nz(t, 0.012, 5200, { g: 0.2, q: 0.8, a: 0.001 });
    tone(1975, t, 0.2, { g: 0.13, a: 0.002 });
    tone(2960, t + 0.045, 0.24, { g: 0.12, a: 0.002 });
  },
  // red: a low rasp with a falling edge that small speakers can still carry. You cannot.
  red(t) {
    tone(196, t, 0.32, { g: 0.2, w: 'sawtooth', f2: 233 });
    tone(277, t, 0.32, { g: 0.15, w: 'sawtooth', f2: 311 });
    tone(1180, t, 0.1, { g: 0.09, w: 'square', f2: 740 });
    tone(1180, t + 0.11, 0.12, { g: 0.09, w: 'square', f2: 700 });
  },
  // optional: marks for the ear
  count(t, p, o) {
    if (o.red) tone(740, t, 0.07, { g: 0.12, w: 'square', f2: 520 });
    else tone(2640, t, 0.05, { g: 0.12, w: 'triangle' });
  },
  inside(t) {
    tone(415, t, 0.09, { g: 0.12, w: 'square' });
    tone(392, t + 0.1, 0.09, { g: 0.12, w: 'square' });
  },
  dash(t, p) {
    nz(t, 0.2, 480 * p, { f2: 1700, g: 0.28, q: 0.9, a: 0.02 });
    tone(240 * p, t, 0.12, { f2: 90, g: 0.16 });
    nz(t + 0.13, 0.07, 300 * p, { g: 0.18, q: 5 });
  },
  slip(t) {
    tone(880, t, 0.25, { f2: 1760, g: 0.12 });
  },
  hurt(t, p) {
    tone(210 * p, t, 0.3, { f2: 60, g: 0.5, w: 'sawtooth' });
    nz(t, 0.2, 500, { g: 0.5, q: 0.7 });
  },
  break(t) {
    tone(90, t, 0.6, { f2: 30, g: 0.8 });
    nz(t, 0.35, 3800, { f2: 300, g: 0.45, q: 0.6 });
    for (let i = 0; i < 4; i++) tone(rnd(900, 2400), t + 0.03 + i * 0.035, 0.05, { g: 0.09, w: 'triangle' });
  },
  eat(t) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.07, 0.09, rnd(250, 700), { f2: rnd(150, 900), g: 0.4, q: 5 });
  },
  bite(t) {
    tone(110, t, 0.3, { f2: 40, g: 0.8 });
    nz(t, 0.18, 700, { f2: 160, g: 0.7, q: 3 });
    nz(t + 0.09, 0.2, 340, { f2: 900, g: 0.4, q: 7 });
    tone(190, t + 0.24, 0.16, { f2: 420, g: 0.16 });
  },
  tech(t, p, o) {
    nz(t, 0.4, 400, { f2: 3200, g: 0.34, q: 0.8 });
    if (o.id === 'abbot') [1, 1.5, 2.4].forEach((m, i) => tone(147 * m, t, 1.1 - i * 0.25, { g: 0.3 / (i + 1) }));
    else if (o.id === 'reed') nz(t, 0.2, 1500, { f2: 6000, g: 0.4, q: 1.6 });
    else if (o.id === 'cook') for (let i = 0; i < 6; i++) tone(rnd(220, 520), t + i * 0.05, 0.07, { f2: rnd(500, 900), g: 0.14 });
    else if (o.id === 'puppet') [262, 247, 196].forEach((f, i) => tone(f, t + i * 0.05, 0.3, { g: 0.16, w: 'triangle' }));
    else if (o.id === 'lamp') [988, 1175, 1318, 1480, 1760].forEach((f, i) => tone(f, t + i * 0.05, 0.2, { g: 0.08 }));
    else if (o.id === 'thread') [330, 332, 495].forEach((f) => tone(f, t, 0.5, { g: 0.11, w: 'triangle' }));
    else tone(110, t, 0.45, { f2: 420, g: 0.26, w: 'sawtooth' });
  },
  kill(t, p, o) {
    nz(t, 0.3, 500 * p, { f2: 120, g: 0.42, q: 2 });
    tone(150 * p, t, 0.25, { f2: 40, g: 0.4 });
    body(MAT[o.k], t + 0.05, p * 0.7, 0.6);
  },
  boom(t, p) {
    tone(80 * p, t, 0.4, { f2: 30, g: 0.8 });
    nz(t, 0.25, 600, { f2: 120, g: 0.4 });
  },
  // three of these, and then it is your turn
  knock(t, p) {
    tone(172 * p, t, 0.16, { f2: 118, g: 0.7 });
    tone(410 * p, t, 0.05, { f2: 300, g: 0.3, w: 'triangle' });
    nz(t, 0.05, 900 * p, { g: 0.4, q: 2 });
  },
  shot(t, p) {
    tone(520 * p, t, 0.14, { f2: 260, g: 0.14, w: 'triangle' });
    nz(t, 0.06, 1800 * p, { g: 0.08 });
  },
  charge(t) {
    tone(660, t, 0.14, { g: 0.1 });
    tone(990, t + 0.07, 0.2, { g: 0.1 });
  },
  heal(t) {
    [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.05, 0.25, { g: 0.08 }));
  },
  empty(t) {
    tone(140, t, 0.1, { g: 0.2, w: 'square' });
  },
  // a wet foot going down
  step(t, p) {
    nz(t, 0.045, rnd(260, 420), { g: 0.2, q: 3 });
    tone(rnd(300, 380), t + 0.012, 0.03, { f2: rnd(480, 700), g: 0.035 });
  },
  ui(t) {
    tone(520, t, 0.07, { g: 0.1, w: 'triangle' });
  },
  ok(t) {
    tone(392, t, 0.1, { g: 0.13, w: 'triangle' });
    tone(587, t + 0.05, 0.16, { g: 0.13, w: 'triangle' });
  },
  gong(t) {
    [1, 1.48, 2.3, 3.1].forEach((m, i) => tone(98 * m, t, 2.4 - i * 0.4, { g: 0.32 / (i + 1) }));
    nz(t, 0.7, 900, { f2: 200, g: 0.2 });
  },
  win(t) {
    [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.09, 0.5, { g: 0.13, w: 'triangle' }));
  },
};
const WS = wideSound(tone, nz, rnd);
Object.assign(FXS, MORE, WS);
Object.assign(BOOST, {
  whit: 1.5,
  wcry: 1.7,
  wbonk: 1.6,
  wclose: 2.4,
  wreply: 1.6,
  wbump: 1.5,
  wturn: 3,
  wcall: 2.4,
  wsplash: 1.6,
  wbell: 1.2,
  wbreak: 1.6,
});
// o: n strength or count, w your sword, k whose body, x where in the arena, at delay
export function play(k, o = {}) {
  if (onPlay && !off) onPlay(k, o, E ? E.x : 0);
  if (!live() || !FXS[k]) return;
  const ac = E.ac,
    now = ac.currentTime,
    t = (o.at || 0) + now + 0.001,
    cue = CUES[k],
    pr = PRI[k] ?? 4;
  // the same sound twice in one frame is only louder, not better
  const gap = t - (E.last[k] ?? -9);
  if (gap < 0.028 && gap > -0.001) return;
  E.last[k] = t;
  E.voices = E.voices.filter((v) => v.end > now);
  if (E.voices.length >= CAP) {
    let j = 0;
    E.voices.forEach((v, i) => {
      const w = E.voices[j];
      if (v.pr < w.pr || (v.pr === w.pr && v.end < w.end)) j = i;
    });
    if (E.voices[j].pr > pr) return;
    const w = E.voices.splice(j, 1)[0];
    w.out.gain.setTargetAtTime(0, now, 0.006);
    w.stolen = 1;
  }
  const out = ac.createGain(),
    x = clamp((o.x ?? E.x) / 10, -1, 1) * 0.65;
  out.gain.value = gap < 0.11 && !cue ? 0.6 : 1;
  if (Math.abs(x) > 0.03 && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = x;
    out.connect(p);
    p.connect(cue ? E.cue : E.fx);
  } else out.connect(cue ? E.cue : E.fx);
  V = { out, pr, k, end: t };
  boost = BOOST[k] || 1;
  FXS[k](t, rnd(0.94, 1.07), o);
  E.voices.push(V);
  // the warnings clear their own space
  if (k === 'glint' || k === 'red') {
    dip(E.duck, t, k === 'red' ? 0.3 : 0.42, 0.2, 0.12);
    dip(E.fx, t, 0.5, 0.14, 0.06);
    dip(E.place, t, 0.3, 0.2, 0.2);
  } else if (k === 'parry' || k === 'hurt' || k === 'break') dip(E.duck, t, 0.55, 0.12, 0.1);
}
function dip(n, t, v, hold, back) {
  n.gain.cancelScheduledValues(t);
  n.gain.setTargetAtTime(v, t, 0.008);
  n.gain.setTargetAtTime(1, t + hold, back);
}
// everything but what you are hearing right now holds its breath. The warnings do not go through here, so they never wait
export function breath(sec = 0.4) {
  if (!live()) return;
  const t = E.ac.currentTime;
  dip(E.rest, t, 0.03, sec, 0.22);
  dip(E.place, t, 0.03, sec, 0.3);
}
export const voices = () => (E ? E.voices.filter((v) => v.end > E.ac.currentTime).length : 0);

// ---- music
// f: any id in score.js. A floor keeps its place (surf, reeds, drips) under its masters. l: 0 calm, 1 fight, 2 master, 3 second lesson
export function music(f, l = 0) {
  const known = !!THEMES[f];
  want.id = known ? f : 'other';
  want.l = l;
  if (known && l < 2 && ['tide', 'reeds', 'abbey', 'weir', 'deep', 'stair', 'shore', 'under'].includes(f))
    want.place = THEMES[f].amb;
}
export const now = () => ({ ...want, bar: E && E.song ? Math.floor(E.song.st / E.song.c.T.bar) : 0 });
// a short piece on top, in the key of whatever is playing
export function sting(k) {
  if (!live()) return;
  const t = E.ac.currentTime + 0.02,
    s = stingOf(k, want.id);
  if (t < (E.stingEnd || 0) && k.startsWith('chain')) return;
  E.stingEnd = t + s.len;
  if (s.duck) dip(E.rest, t, 0.16, s.duck, 0.5);
  for (const n of s.L) note(n.i, n.m, t + n.t, n.d, n.v * 1.15, E.stingBus);
  return s.len;
}
const LAG = 0.2;
export function tick(at) {
  if (!live()) return;
  const T = at ?? E.ac.currentTime;
  let S = E.song;
  if (!S || S.id !== want.id) {
    if (S) {
      S.g.gain.setTargetAtTime(0, T, 0.16);
      const old = S.g;
      if (!off) setTimeout(() => old.disconnect(), 1500);
    }
    const g = E.ac.createGain();
    g.gain.value = THEMES[want.id].gain || 1;
    g.connect(E.rest);
    S = E.song = { id: want.id, c: compile(want.id), st: 0, next: T + (S ? 0.35 : 0.06), g };
  }
  const c = S.c;
  // fell behind (a hitch, a hidden tab): skip ahead in time with the beat rather than play a pile of late notes
  if (S.next < T) {
    const n = Math.ceil((T - S.next) / c.step);
    S.next += n * c.step;
    S.st = (S.st + n) % c.steps;
  }
  while (S.next < T + LAG) {
    const t = S.next;
    for (const e of c.ev[S.st]) {
      if (e.l > want.l) continue;
      if (E.lite && (e.r === 'inner' || e.r === 'double' || e.r === 'pad' || e.i === 'ds')) continue;
      // calm: the tune is played gently
      const soft = want.l === 0 ? 0.72 : e.r === 'lead' && want.l === 1 ? 0.8 : 1;
      note(e.i, e.m, t, e.n * c.step, e.v * soft, S.g, e.p);
    }
    const B = c.T.bar;
    if (want.low && want.l && (S.st % B === 0 || S.st % B === 3)) {
      const o = E.ac.createGain();
      o.gain.value = 0.9;
      o.connect(E.stingBus);
      note('dk', 60, t, 1, S.st % B ? 0.5 : 0.8, o);
    }
    S.next += c.step;
    S.st = (S.st + 1) % c.steps;
  }
  ambience(T);
}

// ---- the places. A bed of filtered noise that breathes, and a small thing now and then.
const PLACE = {
  surf: { f: 460, q: 0.5, g: 0.11, sw: 0.11 },
  reeds: { f: 2500, q: 0.7, g: 0.035, sw: 0.21, ev: 'rustle', gap: [2, 6] },
  drips: { f: 240, q: 0.8, g: 0.07, sw: 0.06, ev: 'drip', gap: [1.2, 4] },
  creaks: { f: 620, q: 3, g: 0.05, sw: 0.13, ev: 'creak', gap: [2.5, 7] },
  bubbles: { f: 170, q: 0.9, g: 0.14, sw: 0.08, ev: 'bubble', gap: [1, 3.5] },
  heights: { f: 820, q: 1.8, g: 0.06, sw: 0.07, ev: 'chain', gap: [4, 9] },
  boil: { f: 300, q: 0.8, g: 0.08, sw: 0.3, ev: 'bubble', gap: [0.3, 1] },
};
function ambience(T) {
  const k = want.place,
    P = PLACE[k];
  if (!E.amb || E.amb.k !== k) {
    if (E.amb) {
      const o = E.amb;
      o.g.gain.setTargetAtTime(0, T, 0.5);
      o.s.stop(T + 3);
      o.w.stop(T + 3);
    }
    const ac = E.ac,
      s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      g = ac.createGain(),
      sw = ac.createGain(),
      w = ac.createOscillator(),
      wg = ac.createGain();
    s.buffer = E.noise;
    s.loop = true;
    b.type = 'bandpass';
    b.frequency.value = P.f;
    b.Q.value = P.q;
    sw.gain.value = 0.6;
    w.frequency.value = P.sw;
    wg.gain.value = 0.4;
    w.connect(wg);
    wg.connect(sw.gain);
    g.gain.setValueAtTime(0, T);
    g.gain.setTargetAtTime(P.g, T, 0.8);
    s.connect(b);
    b.connect(sw);
    sw.connect(g);
    g.connect(E.place);
    s.start(T);
    w.start(T);
    E.amb = { k, s, g, w, next: T + 2 };
  }
  if (P.ev && T > E.amb.next) {
    E.amb.next = T + rnd(...P.gap);
    const out = E.ac.createGain(),
      t = T + 0.02;
    V = { out, end: t };
    boost = 1;
    let to = E.place;
    if (E.ac.createStereoPanner) {
      to = E.ac.createStereoPanner();
      to.pan.value = rnd(-0.7, 0.7);
      to.connect(E.place);
    }
    out.connect(to);
    if (P.ev === 'rustle')
      for (let i = 0; i < 4; i++) nz(t + i * rnd(0.05, 0.09), 0.12, rnd(2600, 5000), { g: 0.05, q: 1.5, a: 0.04 });
    if (P.ev === 'drip') {
      const f = rnd(700, 1300);
      [0, 0.17, 0.34].forEach((d, i) => tone(f, t + d, 0.06, { f2: f * 1.5, g: 0.07 / (1 + i * 1.6) }));
    }
    if (P.ev === 'creak') tone(rnd(160, 240), t, 0.5, { f2: rnd(200, 300), g: 0.03, w: 'sawtooth', a: 0.2 });
    if (P.ev === 'bubble')
      for (let i = 0; i < 1 + Math.random() * 4; i++) {
        const f = rnd(240, 560);
        tone(f, t + i * 0.08, 0.07, { f2: f * 1.9, g: 0.05 });
      }
    if (P.ev === 'chain')
      for (let i = 0; i < 3; i++) tone(rnd(1500, 2100), t + i * rnd(0.07, 0.12), 0.08, { g: 0.012, w: 'triangle' });
  }
}

// ---- for the tests: render without ears
// returns the finished samples of both channels
export async function render(sec, fill, o = {}) {
  const keep = E,
    kw = { ...want },
    kv = { ...vol };
  E = engine(new OfflineAudioContext(2, 44100 * sec, 44100));
  Object.assign(want, { id: 'tide', l: 0, place: 'surf', low: false, hush: false });
  if (o.vol) Object.assign(vol, o.vol);
  E.mus.gain.value = vol.music * MUS;
  E.sfx.gain.value = vol.sfx * SFX;
  E.say.gain.value = vol.voice * SAY;
  off = true;
  const ac = E.ac;
  if (o.quiet) E.place.disconnect();
  fill(play, tick, music, sting);
  off = false;
  E = keep;
  Object.assign(want, kw);
  Object.assign(vol, kv);
  const r = await ac.startRendering();
  return [r.getChannelData(0), r.getChannelData(1)];
}
// peak and loudness, so levels can be checked without ears
export async function measure(sec, fill, o) {
  const [l, r] = await render(sec, fill, o);
  let pk = 0,
    e = 0,
    n = 0,
    z = 0,
    best = 0;
  // loudest 50 ms, which is nearer to how loud a short sound seems than its average
  const W = 2205;
  let win = 0;
  for (let i = 0; i < l.length; i++) {
    const v = Math.max(Math.abs(l[i]), Math.abs(r[i])),
      q = (l[i] * l[i] + r[i] * r[i]) / 2;
    if (v > pk) pk = v;
    if (v > 0.002) {
      e += q;
      n++;
    }
    win += q;
    if (i >= W) win -= (l[i - W] * l[i - W] + r[i - W] * r[i - W]) / 2;
    if (win > best) best = win;
    if (i && l[i] > 0 !== l[i - 1] > 0) z++;
  }
  const dB = (x) => +(10 * Math.log10(x + 1e-9)).toFixed(1);
  return {
    peak: +pk.toFixed(2),
    db: dB(e / Math.max(1, n)),
    top: dB(best / W),
    sec: +(n / 44100).toFixed(2),
    hz: Math.round(z / 2 / Math.max(0.01, n / 44100)),
  };
}
