// All sound can be made here, from nothing. samples.js has recordings for some of it, and is asked first. Starts on the first click or key press.
// The notes are in score.js, the instruments in voices.js. This file plays them, makes the effects, and keeps room for the warnings.
import { wideSound } from './widesound.js';
import { hitSound, HITBOOST, HITPRI } from './hitsound.js'; // what blows, breaks and falls add
import { liveSound } from './livesound.js';
import { THEMES, MAP, AIR, compile, sting as stingOf } from './score.js';
import './roadscore.js';
import './talescore.js';
import { band, RATE } from './voices.js';
import { BLADES } from './data.js';
import * as Smp from './samples.js';
export { Smp as samples };
const rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const vol = { music: 0.6, sfx: 0.8, voice: 0.8 };
const MUS = 0.44,
  SFX = 2.3;
let E = null, // the running engine: one audio context and everything hanging off it
  off = false, // rendering offline, for tests
  boost = 1,
  onPlay = []; // who wants to know what is played
const want = { id: 'tide', l: 0, place: 'surf', low: false, hush: false, heat: 0.5 };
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
    Smp.open(E.ac);
  } catch (e) {
    E = null;
    mute = 1; // there is not going to be any
  }
}
let mute = 0;
// it has been asked to start, and the browser has not let it
export const asleep = () => (!E && !mute) || (!!E && !off && E.ac.state !== 'running' && !want.away);
// this life of the page is over (shipshell.js): give the machine its sound back
export function bye() {
  if (E) E.ac.close().catch(() => {});
  E = null;
}
export function setVol() {
  if (!E) return;
  const t = E.ac.currentTime;
  E.out.channelCount = vol.mono ? 1 : 2; // for somebody who hears with one ear
  E.out.channelCountMode = vol.mono ? 'explicit' : 'max';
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
  onPlay.push(f);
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
// the story's own (taleplay.js). A page, a stick in wet sand, something put down where you said you would leave it
const TALE = {
  page(t) {
    nz(t, 0.24, 2400, { f2: 5200, g: 0.16, q: 0.7, a: 0.07 });
    nz(t + 0.2, 0.05, 1500, { g: 0.2, q: 0.9, a: 0.002 });
  },
  scratch(t) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.1 + rnd(0, 0.02), 0.085, rnd(1500, 2100), { f2: rnd(1900, 2700), g: 0.2, q: 2.2, a: 0.02 });
  },
  leave(t) {
    tone(210, t, 0.09, { f2: 150, g: 0.4, w: 'triangle', a: 0.001 });
    nz(t, 0.04, 900, { g: 0.24, q: 1.4 });
    [440, 587].forEach((f, i) => tone(f, t + 0.14 + i * 0.07, 0.7, { g: 0.1, a: 0.02 }));
  },
}; // prettier-ignore
// what each of them has to say about it, as it goes. Short, and none of it dignified
const CRY = {
  // a squawk
  skit: (t, p) => (tone(980 * p, t, 0.06, { f2: 1420, g: 0.16, w: 'sawtooth', a: 0.004 }), tone(1300 * p, t + 0.06, 0.09, { f2: 760, g: 0.14, w: 'sawtooth' })),
  // a honk, all the way down its neck
  spear: (t, p) => [1, 1.5].forEach((m, i) => tone(370 * m * p, t, 0.34, { f2: 175 * m, g: 0.15 / (i + 1), w: 'sawtooth', a: 0.015 })),
  // out, like a light
  jelly: (t, p) => (tone(620 * p, t, 0.36, { f2: 210, g: 0.2, a: 0.02 }), tone(930 * p, t + 0.02, 0.2, { f2: 340, g: 0.07, a: 0.02 })),
  // a grunt, and the suction letting go
  shell(t, p) {
    tone(150 * p, t, 0.13, { f2: 104, g: 0.26, w: 'sawtooth', a: 0.01 });
    tone(230 * p, t + 0.17, 0.05, { f2: 620, g: 0.24, a: 0.002 });
  },
  eel: (t, p) => (nz(t, 0.16, 4200 * p, { f2: 1500, g: 0.3, q: 3, a: 0.01 }), tone(420 * p, t + 0.12, 0.09, { f2: 700, g: 0.12 }), tone(520 * p, t + 0.2, 0.08, { f2: 300, g: 0.1 })),
  // somebody in there
  bell: (t, p) => (tone(247 * p, t, 0.24, { f2: 239, g: 0.24, w: 'triangle', a: 0.001 }), tone(131 * p, t + 0.12, 0.24, { f2: 98, g: 0.2, w: 'sawtooth', a: 0.05 })),
  // one last snap
  clam: (t, p) => [0, 0.1].forEach((d, i) => (nz(t + d, 0.016, 2400 * p, { g: 0.5, q: 1, a: 0.001 }), tone((520 - i * 160) * p, t + d, 0.04, { f2: 230, g: 0.24, w: 'square', a: 0.001 }))),
  // spines, settling
  urchin(t, p) {
    for (let i = 0; i < 7; i++) tone((1900 - i * 130) * p * rnd(0.95, 1.05), t + i * 0.028, 0.03, { g: 0.12, w: 'triangle', a: 0.001 });
    tone(1150 * p, t + 0.21, 0.08, { f2: 1650, g: 0.1 });
  },
  // tut, tut, and a sigh
  nurse(t, p) {
    [0, 0.09].forEach((d) => nz(t + d, 0.02, 1900 * p, { g: 0.42, q: 5, a: 0.001 }));
    tone(440 * p, t + 0.18, 0.28, { f2: 262, g: 0.14, w: 'triangle', a: 0.05 });
  },
  // a long way down, and embarrassed about it
  huff(t, p) {
    for (let i = 0; i < 9; i++) tone((300 - i * 17) * p, t + i * 0.052, 0.045, { f2: (262 - i * 17) * p, g: 0.2 - i * 0.012, w: 'sawtooth', a: 0.004 });
  },
  angler: (t, p) => (tone(210 * p, t, 0.17, { f2: 84, g: 0.32, a: 0.01 }), tone(1760 * p, t + 0.2, 0.18, { f2: 1700, g: 0.1, w: 'triangle' })),
}; // prettier-ignore
// ---- the student. Everything it does is a size smaller than yours, and higher, so that there is never a doubt whose it was
const KID = {
  kcut: (t, p) => nz(t, 0.08, 2300 * p, { f2: 4200, g: 0.16, q: 2.2, a: 0.02 }),
  khit(t, p, o) {
    nz(t, 0.02, 3800, { g: 0.4, q: 0.8, a: 0.001 });
    tone(420 * p, t, 0.05, { f2: 210, g: 0.34, w: 'triangle', a: 0.001 });
    body(MAT[o.k], t, p * 1.35, 0.24);
  },
  kparry(t, p) {
    [1240, 1860].forEach((f, i) => tone(f * p, t, 0.22 - i * 0.06, { g: 0.16 / (i + 1), w: 'triangle', a: 0.001 }));
    nz(t, 0.02, 5200, { g: 0.26, a: 0.001 });
  },
  khop(t, p) {
    tone(300 * p, t, 0.09, { f2: 720, g: 0.2 });
    nz(t, 0.09, 1200 * p, { f2: 3000, g: 0.12, q: 1.4, a: 0.01 });
  },
  // it would like it known that it did not hurt
  kouch(t, p) {
    tone(620 * p, t, 0.16, { f2: 340, g: 0.26, w: 'triangle', a: 0.002 });
    nz(t, 0.05, 900, { g: 0.3, q: 2 });
    tone(510 * p, t + 0.17, 0.1, { f2: 430, g: 0.12, w: 'triangle' });
  },
  kcall(t) {
    [659, 880].forEach((f, i) => tone(f, t + i * 0.075, 0.14, { g: 0.16, w: 'triangle' }));
  },
  // both of you, at the same time, on purpose
  kboth(t, p, o) {
    strike(t, p, profile(o.w), 1, 0.8);
    strike(t + 0.012, p * 1.5, { w: 0.2, l: 0.4, m: 'thin' }, 0, 0.4);
    [523, 784, 1047].forEach((f, i) => tone(f, t + 0.03 + i * 0.02, 0.6, { g: 0.13 / (i + 1), w: 'triangle' }));
  },
}; // prettier-ignore
// ---- along the coast
const ROAD = {
  // a letter, going out. And one arriving, all of it at once
  posted(t, p) {
    nz(t, 0.07, 3200 * p, { f2: 5200, g: 0.2, q: 0.8, a: 0.01 });
    tone(290, t + 0.06, 0.05, { f2: 210, g: 0.26, w: 'triangle' });
  },
  delivered(t) {
    tone(240, t, 0.12, { f2: 90, g: 0.6, a: 0.001 });
    nz(t, 0.05, 1500, { f2: 600, g: 0.6, q: 0.8, a: 0.001 });
    for (let i = 0; i < 7; i++) nz(t + 0.04 + i * 0.032, 0.05, rnd(2600, 5200), { g: 0.26, q: 0.7, a: 0.004 });
  },
  lettercut(t) {
    nz(t, 0.09, 4200, { f2: 6400, g: 0.5, q: 0.9, a: 0.002 });
    nz(t + 0.08, 0.05, 2400, { g: 0.3, q: 0.8 });
  },
  // where there was floor there is sea
  sank(t) {
    tone(190, t, 0.34, { f2: 58, g: 0.5 });
    nz(t, 0.5, 1700, { f2: 320, g: 0.6, q: 0.7, a: 0.03 });
    for (let i = 0; i < 5; i++) tone(rnd(260, 520), t + 0.2 + i * 0.07, 0.07, { f2: rnd(560, 900), g: 0.1 });
  },
  flow: (t) => (nz(t, 0.9, 420, { f2: 1500, g: 0.34, q: 0.8, a: 0.35 }), nz(t + 0.5, 0.6, 2600, { f2: 1100, g: 0.14, q: 0.6, a: 0.2 })),
  // timber, all of it, thinking about it
  groan(t) {
    tone(92, t, 0.9, { f2: 128, g: 0.26, w: 'sawtooth', a: 0.25 });
    tone(187, t + 0.05, 0.8, { f2: 251, g: 0.12, w: 'sawtooth', a: 0.3 });
    nz(t + 0.2, 0.5, 420, { f2: 760, g: 0.24, q: 8, a: 0.2 });
  },
  gale: (t) => (nz(t, 1.0, 500, { f2: 1900, g: 0.42, q: 2.2, a: 0.4 }), nz(t + 0.1, 0.8, 2400, { f2: 3600, g: 0.1, q: 3, a: 0.4 })),
  puffed: (t, p) => (tone(130 * p, t, 0.1, { f2: 260, g: 0.4 }), nz(t, 0.34, 900, { f2: 2700, g: 0.5, q: 0.9, a: 0.03 })),
  splash(t) {
    tone(230, t, 0.08, { f2: 90, g: 0.5, a: 0.001 });
    nz(t, 0.42, 2600, { f2: 700, g: 0.7, q: 0.6, a: 0.004 });
    for (let i = 0; i < 6; i++) tone(rnd(700, 1500), t + 0.16 + i * rnd(0.03, 0.06), 0.03, { f2: rnd(900, 1900), g: 0.06 });
  },
  // links, one after another. n: how many
  chain(t, p, o) {
    for (let i = 0; i < (o.n || 6); i++) {
      const u = t + i * 0.036 + rnd(0, 0.01);
      [1, 1.47].forEach((m) => tone(rnd(1050, 1400) * m * p, u, 0.07, { g: 0.12, w: 'triangle', a: 0.001 }));
      nz(u, 0.014, 3600, { g: 0.2, a: 0.001 });
    }
    tone(160, t, 0.1, { f2: 90, g: 0.3 });
  },
  snap(t) {
    nz(t, 0.03, 2600, { g: 1.0, q: 0.6, a: 0.001 });
    tone(330, t, 0.3, { f2: 146, g: 0.3, w: 'sawtooth', a: 0.001 });
    nz(t + 0.02, 0.2, 1400, { f2: 3800, g: 0.3, q: 2, a: 0.01 });
  },
  // an umbrella, the wrong way
  inside(t) {
    nz(t, 0.05, 1900, { f2: 3600, g: 0.6, q: 1, a: 0.002 });
    tone(196, t + 0.03, 0.22, { f2: 392, g: 0.24, w: 'triangle' });
    for (let i = 0; i < 4; i++) nz(t + 0.09 + i * 0.04, 0.03, rnd(2200, 3800), { g: 0.24, q: 1.4 });
  },
  // it has held its breath as long as it can
  gasp: (t) => (nz(t, 0.26, 1100, { f2: 2700, g: 0.5, q: 2.6, a: 0.1 }), tone(470, t + 0.02, 0.2, { f2: 700, g: 0.08, a: 0.05 })),
  shutup: (t, p) => (tone(260 * p, t, 0.07, { f2: 170, g: 0.6, w: 'triangle', a: 0.001 }), nz(t, 0.03, 1500, { g: 0.5, q: 1.4, a: 0.001 }), tone(130, t + 0.05, 0.08, { f2: 90, g: 0.4 })),
  // your own noise, a moment later, from over there
  aped: (t) => [0, 0.09].forEach((d, i) => tone(740 - i * 110, t + d, 0.12, { f2: 880 - i * 260, g: 0.16, w: 'triangle' })),
  landfall(t) {
    tone(120, t, 0.9, { f2: 36, g: 0.62 });
    tone(340, t, 0.12, { f2: 140, g: 0.4, w: 'triangle', a: 0.001 });
    nz(t, 0.9, 900, { f2: 180, g: 0.6, q: 0.6, a: 0.002 });
    for (let i = 0; i < 7; i++) nz(t + 0.2 + i * 0.08, 0.06, rnd(400, 1600), { g: 0.2, q: 2 });
  },
  // four of them, in the right order, going like anything. n: how many strides
  hooves(t, p, o) {
    for (let j = 0; j < (o.n || 2); j++)
      [0, 0.075, 0.15].forEach((d, i) => {
        tone((300 - i * 30) * p, t + d + j * 0.27, 0.05, { f2: 130, g: 0.5, w: 'triangle', a: 0.001 });
        nz(t + d + j * 0.27, 0.03, 900, { g: 0.34, q: 1.6, a: 0.001 });
      });
  },
  // two fingers in the mouth, and somebody a mile away looks up. Well under the glint, so that nobody ever ducks because of it
  whistling: (t) => (
    tone(830, t, 0.12, { f2: 1320, g: 0.14, a: 0.02 }), tone(1320, t + 0.13, 0.26, { f2: 930, g: 0.14, a: 0.02 }), nz(t, 0.36, 1300, { g: 0.07, q: 6, a: 0.03 })
  ),
  bugle: (t) => [0, 0.09, 0.18, 0.3].forEach((d, i) => tone([392, 392, 523, 659][i], t + d, i === 3 ? 0.4 : 0.09, { g: 0.13, w: 'sawtooth', a: 0.008 })),
  door(t) {
    tone(150, t, 0.2, { f2: 58, g: 0.62, a: 0.001 });
    tone(390, t, 0.07, { f2: 180, g: 0.6, w: 'triangle', a: 0.001 });
    nz(t, 0.06, 1400, { f2: 500, g: 0.7, q: 0.8, a: 0.001 });
    tone(1250, t + 0.07, 0.04, { g: 0.12, w: 'triangle' });
  },
  key: (t) => (nz(t, 0.02, 3400, { g: 0.3 }), tone(1180, t, 0.05, { g: 0.16, w: 'triangle' }), tone(880, t + 0.09, 0.05, { g: 0.16, w: 'triangle' }), [294, 440, 587].forEach((f, i) => tone(f, t + 0.2 + i * 0.05, 0.9, { g: 0.11, a: 0.02 }))),
}; // prettier-ignore
// the rare ones: one for each thing payoff.js and the people in the fight do
const MORE = {
  // the blow that ends a room, or a master: one clean edge, and then nothing at all
  last(t) {
    nz(t, 0.05, 7000, { g: 0.55, q: 0.4 });
    nz(t + 0.01, 0.5, 2600, { f2: 260, g: 0.34, q: 0.9 });
    tone(150, t, 0.6, { f2: 33, g: 0.6 });
    tone(420, t, 0.12, { f2: 160, g: 0.4, w: 'triangle', a: 0.001 });
    [1480, 2220].forEach((f, i) => tone(f, t + 0.02, 1.1 - i * 0.3, { f2: f * 0.975, g: 0.06 / (i + 1) }));
  },
  // sword shaken dry
  flick(t) {
    nz(t, 0.09, 2200, { f2: 5200, g: 0.22, q: 1.6, a: 0.02 });
    for (let i = 0; i < 4; i++) tone(rnd(700, 1300), t + 0.1 + i * 0.035, 0.03, { f2: rnd(300, 500), g: 0.05 });
  },
  // that would have been the end of you
  near(t) {
    tone(92, t, 0.16, { f2: 50, g: 0.5 });
    tone(320, t, 0.06, { f2: 150, g: 0.3, w: 'triangle' });
    tone(86, t + 0.2, 0.2, { f2: 46, g: 0.4 });
    tone(290, t + 0.2, 0.07, { f2: 140, g: 0.24, w: 'triangle' });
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
    swing: 2.6,
    glint: 5.2,
    red: 6.6,
    dash: 3.4,
    slip: 2.0,
    shot: 3.6,
    eat: 1.3,
    hit: 3.1,
    ward: 2.4,
    block: 2,
    empty: 1.0,
    charge: 2.2,
    heal: 2,
    kill: 1.8,
    heavy: 2.0,
    parry: 1.9,
    tech: 1.7,
    hurt: 1.8,
    step: 4,
    inside: 1.7,
    count: 5,
    ui: 4.6,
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
    kcut: 2.4,
    khit: 2.3,
    kparry: 1.5,
    khop: 1.7,
    kouch: 1.6,
    posted: 1.8,
    delivered: 2.0,
    lettercut: 2.2,
    chain: 1.7,
    whistling: 1.8,
    aped: 1.7,
    gasp: 1.6,
    flow: 1.7,
    scratch: 1.6,
    page: 1.8,
    fin: 1.3,
    snap: 2.0,
    gale: 1.8,
    landfall: 0.85,
    splash: 1.3,
    shutup: 0.9,
  };
const CAP = 14;
const HOT = { parry: 0.12, hurt: 0.14, break: 0.2, heavy: 0.05, near: 0.3, bite: 0.08, hit: 0.015 };
// ---- swords. What one sounds like is four numbers, so a new one has a voice the day it is made
//   w  weight, 0 a needle to 1 a door      l  length, 0 a stub to 1 a lance
//   m  what it is made of: steel, thin, iron, bone, wood, glass, stone, shell, water, fire, string, paper, rough
//   e  how keen the edge is, 0 to 1 (0.6)  two  seconds between the first and second blade, if there are two
// Put it here, or on the sword itself as `snd: { w, l, m }` in data.js. A sword with neither is worked out from how hard and how far it hits.
export const SWORDS = {
  drowned: { w: 0.5, l: 0.5, m: 'steel' },
  needle: { w: 0.16, l: 0.95, m: 'thin', e: 0.95 },
  penance: { w: 1, l: 0.62, m: 'iron', e: 0.3 },
  pair: { w: 0.14, l: 0.2, m: 'steel', e: 0.8, two: 0.042 },
  wick: { w: 0.42, l: 0.4, m: 'fire' },
  stub: { w: 0.36, l: 0.06, m: 'rough', e: 0.35 },
  // the five from wideblades.js. This is the weight and the bite; widesound.js lays what is peculiar to each over it
  oar: { w: 0.92, l: 0.9, m: 'wood', e: 0.2 },
  clapper: { w: 0.8, l: 0.8, m: 'iron', e: 0.25 },
  reply: { w: 0.18, l: 0.45, m: 'glass', e: 0.95 },
  question: { w: 0.45, l: 0.5, m: 'string', e: 0.6 },
  after: { w: 0.38, l: 0.6, m: 'steel', e: 0.85 },
};
const guessed = {};
export function profile(k) {
  if (SWORDS[k]) return SWORDS[k];
  const B = BLADES[k];
  if (!B) return SWORDS.drowned;
  if (B.snd) return B.snd;
  if (guessed[k]) return guessed[k];
  const C = B.combo || [],
    big = (f) => Math.max(...C.map(f), 0);
  return (guessed[k] = {
    w: clamp(big((c) => c.dmg || 0) / 34 + big((c) => c.pre || 0) * 1.1 - 0.2, 0, 1),
    l: clamp((big((c) => c.r || 0) - 2) / 2.6, 0, 1),
    m: C.some((c) => c.shot) ? 'fire' : C.every((c) => c.thrust) && C.length ? 'thin' : 'steel',
  });
}
const mix = (a, b, u) => a + (b - a) * u;
// what each metal, and everything that is not metal, goes on doing after it has hit something: [how high, how long, how loud, ratios]
const RINGS = {
  steel: [1, 0.26, 1, [1, 2.76, 5.4]],
  thin: [1.7, 0.34, 0.8, [1, 2.01, 3.9]],
  iron: [0.42, 0.5, 1.5, [1, 1.71, 2.6]],
  bone: [0.9, 0.05, 1.4, [1, 2.2]],
  wood: [0.62, 0.06, 1.7, [1, 1.62]],
  glass: [2.1, 0.5, 0.9, [1, 2.32, 4.25]],
  stone: [0.55, 0.05, 1.6, [1, 1.38]],
  shell: [1.25, 0.07, 1.3, [1, 1.5, 2.9]],
  water: [0.5, 0.12, 0.6, [1]],
  fire: [0.7, 0.16, 0.6, [1, 2.4]],
  string: [0.5, 0.42, 0.9, [1, 1.5, 2]],
  paper: [1, 0.03, 0.3, [1]],
  rough: [0.76, 0.1, 1.2, [1, 1.93]],
};
// one sword, meeting something. big: a heavy one. Four things at once and all of them now: the edge, the bite, the weight, and what rings after
function strike(t, p, S, big, k = 1) {
  const e = S.e ?? 0.6,
    w = clamp(S.w + (big ? 0.28 : 0), 0, 1.2),
    R = RINGS[S.m] || RINGS.steel,
    f = mix(1500, 620, S.l) * mix(1.25, 0.72, S.w) * R[0] * p;
  // the edge: over before you know it was there, and it is why it sounds sharp
  nz(t, 0.012 + 0.01 * (1 - e), mix(3200, 6400, e), { g: (0.34 + 0.5 * e) * k, q: 0.7, a: 0.0008 });
  // the bite: through it, not against it
  nz(t, mix(0.045, 0.1, w), mix(2300, 1150, w) * p, { f2: mix(900, 340, w), g: mix(0.5, 0.85, w) * k, q: 0.9, a: 0.001 });
  // the weight: once for a chest and once for a telephone
  tone(mix(230, 116, w) * p, t, mix(0.08, 0.3, w), { f2: mix(84, 37, w), g: mix(0.36, 0.95, w) * k, a: 0.001 });
  tone(mix(520, 330, w) * p, t, mix(0.04, 0.085, w), { f2: mix(230, 140, w), g: mix(0.3, 0.52, w) * k, w: 'triangle', a: 0.001 });
  // and it rings, a little, on the way out
  R[3].forEach((m, i) => tone(f * m, t + 0.002, (R[1] * (big ? 1.4 : 1)) / (1 + i * 0.5), { g: (0.085 * R[2] * k) / (1 + i * 0.9), a: 0.001 }));
  if (S.m === 'fire') for (let i = 0; i < 3; i++) nz(t + 0.03 + i * rnd(0.02, 0.05), 0.02, rnd(1800, 4200), { g: 0.2 * k, q: 1.6 });
  if (S.m === 'rough') nz(t + 0.004, 0.09, 820 * p, { f2: 520, g: 0.5 * k, q: 7 }); // it does not cut so much as insist
  if (S.m === 'water') nz(t + 0.015, 0.2, 700, { f2: 2600, g: 0.4 * k, q: 1.5 });
} // prettier-ignore
// how much of the thump each kind of body gives back, and then what it says for itself
const GIVE = { shell: 0.6, jelly: 0.75, reed: 0.5, bell: 0.4, glass: 0.4, wood: 0.62, string: 0.5, paper: 0.32, puff: 0.45 };
function body(mat, t, p, k) {
  // what the blade meets
  if (mat === 'shell') {
    // a crack, and then the piece coming off
    tone(1320 * p, t, 0.035, { f2: 820, g: 0.62 * k, w: 'triangle', a: 0.001 });
    tone(2210 * p, t, 0.022, { g: 0.4 * k, w: 'triangle', a: 0.001 });
    nz(t, 0.05, 1900 * p, { g: 0.6 * k, q: 2.2, a: 0.001 });
    tone(1700 * p, t + 0.055, 0.03, { f2: 1200, g: 0.2 * k, w: 'triangle' });
  } else if (mat === 'jelly') {
    // it goes in, and it is some time before it comes out
    tone(360 * p, t, 0.2, { f2: 88, g: 0.62 * k });
    nz(t + 0.005, 0.2, 300 * p, { f2: 1250, g: 0.8 * k, q: 6 });
    tone(210 * p, t + 0.1, 0.12, { f2: 440, g: 0.26 * k });
  } else if (mat === 'reed') {
    // dry, hollow, snapped
    nz(t, 0.022, 4300 * p, { g: 1.0 * k, q: 0.8, a: 0.001 });
    tone(880 * p, t, 0.03, { f2: 560, g: 0.5 * k, w: 'triangle', a: 0.001 });
    nz(t + 0.028, 0.045, 2500 * p, { g: 0.46 * k, q: 3 });
    tone(1240 * p, t + 0.03, 0.03, { f2: 900, g: 0.2 * k, w: 'triangle' });
  } else if (mat === 'bell') {
    [1, 2.4, 4.1].forEach((m, i) => tone(560 * m * p, t, 0.5 - i * 0.12, { g: (0.42 * k) / (i + 1), a: 0.001 }));
    nz(t, 0.02, 4200, { g: 0.4 * k });
  } else if (mat === 'glass') {
    [1, 2.7, 5.1].forEach((m, i) => tone(1320 * m * p, t + i * 0.006, 0.26 - i * 0.06, { g: (0.3 * k) / (i + 1), a: 0.001 }));
    for (let i = 0; i < 4; i++) tone(rnd(2600, 5200), t + 0.03 + i * rnd(0.012, 0.03), 0.05, { g: 0.07 * k });
  } else if (mat === 'wood') {
    tone(470 * p, t, 0.075, { f2: 400, g: 0.85 * k, a: 0.001 });
    tone(1130 * p, t, 0.03, { g: 0.45 * k, a: 0.001 });
    nz(t, 0.018, 2000, { g: 0.4 * k });
  } else if (mat === 'string') {
    // a string that did not want to be touched
    tone(247 * p, t, 0.34, { f2: 233, g: 0.32 * k, w: 'sawtooth', a: 0.001 });
    tone(494 * p, t, 0.24, { f2: 470, g: 0.24 * k, w: 'triangle' });
    nz(t, 0.02, 3000, { g: 0.5 * k });
  } else if (mat === 'paper') {
    nz(t, 0.13, 5200 * p, { f2: 2100, g: 1.0 * k, q: 0.5, a: 0.002 });
    nz(t + 0.05, 0.07, 6200, { f2: 3800, g: 0.6 * k, q: 0.8 });
  } else if (mat === 'puff') {
    // a full bag, and the air it lets go of
    tone(230 * p, t, 0.1, { f2: 390, g: 0.6 * k });
    nz(t + 0.02, 0.22, 1500 * p, { f2: 620, g: 0.75 * k, q: 1.2, a: 0.02 });
  } else {
    // only meat
    nz(t, 0.13, 380 * p, { f2: 240, g: 0.9 * k, q: 2 });
    nz(t + 0.012, 0.05, 1300, { f2: 600, g: 0.5 * k, q: 1.4 });
  }
}
// air, getting out of the way. n: 0 and 1 are there and back, 2 is the heavy one. pre: how long until it lands, so that it is loudest just before
function whoosh(S, n, t, p, pre) {
  const e = S.e ?? 0.6,
    w = clamp(S.w + (n === 2 ? 0.26 : 0), 0, 1.2),
    T = Math.max(0.07, (pre || mix(0.04, 0.17, S.w)) + mix(0.05, 0.12, w) * (n === 2 ? 1.6 : 1)),
    a = Math.min(T * 0.62, pre ? pre * 0.85 : T),
    lo = mix(1500, 210, w) * mix(1.12, 0.86, S.l) * p,
    hi = lo * mix(2.3, 3.6, S.l) * (n === 1 ? 1.24 : 1),
    g = mix(0.2, 0.26, w) * (n === 2 ? 1.35 : 1);
  // one way it opens, and the other way it closes
  nz(t, T, n === 1 ? hi : lo, { f2: n === 1 ? lo * 1.35 : hi, g, q: mix(2.6, 1.1, w), a });
  if (w > 0.35) nz(t, T * 1.1, lo * 0.5, { f2: lo * 1.1, g: g * 0.7 * w, q: 2, a: a * 1.05 });
  if (S.l > 0.7) tone(mix(900, 420, w) * p, t + a * 0.4, T * 0.8, { f2: mix(2100, 880, w), g: 0.028 * e, a: a * 0.6 });
  if (w > 0.8) tone(70 * p, t, T * 1.15, { f2: 112, g: 0.07 * w, a });
  if (S.m === 'fire') for (let i = 0; i < 4; i++) nz(t + rnd(0.01, T * 0.7), 0.02, rnd(2400, 5200), { g: 0.1, q: 2 });
  if (S.m === 'rough') nz(t, T, 420, { f2: 640, g: g * 0.7, q: 7, a });
  if (S.m === 'glass' || S.m === 'thin') nz(t + a * 0.3, T * 0.7, 5200 * p, { f2: 7600, g: 0.07, q: 5, a: a * 0.5 });
  if (S.m === 'water') nz(t, T * 1.2, 500, { f2: 1700, g: g * 0.7, q: 4, a });
  if (S.m === 'string') tone(196 * p, t, T * 1.4, { f2: 247, g: 0.04, w: 'sawtooth', a });
  if (S.two) nz(t + S.two, T, (n === 1 ? lo : hi) * 1.25, { f2: (n === 1 ? hi : lo) * 1.3, g: g * 0.55, q: 2.2, a });
} // prettier-ignore
const SCALE = [0, 2, 4, 5, 7, 9, 12];
const FXS = {
  // yours by sword (w), theirs by body (k). n: 0 or 1 alternates, 2 is the heavy one
  swing(t, p, o) {
    if (!o.k) return WS.whoosh[o.w] ? WS.whoosh[o.w](o.n || 0, t, p, o) : whoosh(profile(o.w), o.n || 0, t, p, o.pre); // widesound.js has the newer ones
    const m = MAT[o.k];
    if (m === 'shell' || m === 'flesh') nz(t, 0.22, 330 * p, { f2: 1000, g: 0.3, q: 1.1, a: 0.03 });
    else if (m === 'jelly') nz(t, 0.18, 500 * p, { f2: 1500, g: 0.24, q: 3.5, a: 0.03 });
    else if (m === 'bell' || m === 'glass') {
      nz(t, 0.14, 1200 * p, { f2: 3000, g: 0.18, q: 2, a: 0.02 });
      tone(740 * p, t, 0.2, { g: 0.03 });
    } else nz(t, 0.13, 1300 * p, { f2: 3200, g: 0.2, q: 1.9, a: 0.02 });
  },
  // w: whose sword (yours), k: whose body
  hit(t, p, o) {
    const m = MAT[o.k],
      S = profile(o.w),
      v = p * rnd(0.97, 1.04) * (o.n === 1 ? 1.07 : 1);
    strike(t, v, S, 0, 0.56 * (0.5 + 0.5 * (GIVE[m] ?? 1)));
    body(m, t, v, 0.62);
    if (S.two) strike(t + S.two, v * 1.12, S, 0, 0.27);
  },
  heavy(t, p, o) {
    const m = MAT[o.k],
      S = profile(o.w);
    strike(t, p * 0.96, S, 1, 0.84 * (0.62 + 0.38 * (GIVE[m] ?? 1)));
    body(m, t + 0.004, p * 0.84, 0.72);
    if (S.two) strike(t + S.two, p * 1.08, S, 1, 0.3);
    // what it did to them, a moment later
    nz(t + 0.05, 0.16, 520 * p, { f2: 170, g: 0.3, q: 2.4 });
  },
  // climbs a scale while you keep parrying
  parry(t, p, o) {
    const f = 620 * Math.pow(2, SCALE[clamp((o.n || 1) - 1, 0, 6)] / 12);
    [1, 2.76, 4.07, 5.4, 8.1].forEach((m, i) =>
      tone(f * m, t, 0.55 - i * 0.07, { g: 0.24 / (i + 1), w: i ? 'sine' : 'triangle' }),
    );
    nz(t, 0.05, 6000, { g: 0.46, q: 0.5, a: 0.001 });
    nz(t, 0.03, 1700, { g: 0.5, q: 0.8, a: 0.001 });
    tone(300, t, 0.06, { f2: 150, g: 0.34, w: 'triangle', a: 0.001 });
    tone(130, t, 0.16, { f2: 52, g: 0.42 });
    if (WS.met[o.w]) WS.met[o.w](t, p); // widesound.js
  },
  // off the shell: nothing went in
  ward(t, p) {
    [1, 1.52, 2.77].forEach((m, i) => tone(640 * m * p, t, 0.13 - i * 0.03, { g: 0.24 / (i + 1), w: 'triangle', a: 0.001 }));
    nz(t, 0.03, 3600, { g: 0.4, a: 0.001 });
    tone(230 * p, t, 0.06, { f2: 170, g: 0.26 });
  },
  // held up too soon: it stops it, and it is not nice
  block(t, p) {
    tone(196 * p, t, 0.17, { g: 0.3, w: 'square', f2: 138, a: 0.001 });
    [1, 1.41].forEach((m) => tone(415 * m * p, t, 0.12, { g: 0.13, w: 'triangle', a: 0.001 }));
    nz(t, 0.07, 1300, { g: 0.45, q: 0.7, a: 0.001 });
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
  // wet, off the floor, and down again
  dash(t, p) {
    tone(150 * p, t, 0.07, { f2: 420, g: 0.24 });
    nz(t, 0.19, 520 * p, { f2: 2300, g: 0.3, q: 0.9, a: 0.018 });
    nz(t + 0.005, 0.1, 340 * p, { f2: 900, g: 0.3, q: 6 });
    nz(t + 0.15, 0.07, 280 * p, { f2: 180, g: 0.22, q: 4 });
  },
  // it went through where you were
  slip(t) {
    tone(740, t, 0.3, { f2: 1660, g: 0.11, a: 0.02 });
    tone(1110, t + 0.04, 0.26, { f2: 2490, g: 0.05, a: 0.02 });
    nz(t, 0.2, 1800, { f2: 5200, g: 0.1, q: 3, a: 0.04 });
  },
  hurt(t, p) {
    tone(230 * p, t, 0.3, { f2: 62, g: 0.42, w: 'sawtooth', a: 0.001 });
    tone(120 * p, t, 0.2, { f2: 46, g: 0.5, a: 0.001 });
    nz(t, 0.05, 1500, { f2: 500, g: 0.6, q: 0.8, a: 0.001 });
    // you are mostly soup
    nz(t + 0.03, 0.2, 380 * p, { f2: 1100, g: 0.5, q: 5 });
  },
  // whatever was holding them up. A crack for the small speakers, and the floor for the rest
  break(t) {
    nz(t, 0.05, 2600, { f2: 700, g: 0.9, q: 0.6, a: 0.001 });
    tone(620, t, 0.09, { f2: 210, g: 0.5, w: 'triangle', a: 0.001 });
    tone(118, t, 0.55, { f2: 31, g: 0.62 });
    nz(t + 0.02, 0.4, 3200, { f2: 260, g: 0.5, q: 0.6 });
    for (let i = 0; i < 5; i++) tone(rnd(1100, 2600), t + 0.05 + i * rnd(0.03, 0.05), 0.045, { g: 0.13, w: 'triangle' });
  },
  // big, close, and no manners
  eat(t) {
    for (let i = 0; i < 4; i++) {
      const f = rnd(260, 520);
      nz(t + i * 0.085, 0.1, f, { f2: f * rnd(2, 3.2), g: 0.5, q: 6, a: 0.012 });
      tone(f * 0.7, t + i * 0.085 + 0.03, 0.05, { f2: f * 1.4, g: 0.2 });
    }
    tone(170, t + 0.36, 0.14, { f2: 82, g: 0.4 });
  },
  bite(t, p, o) {
    // it closes
    nz(t, 0.045, 2300, { f2: 700, g: 1.3, q: 0.8, a: 0.001 });
    tone(430, t, 0.07, { f2: 170, g: 0.8, w: 'triangle', a: 0.001 });
    tone(120, t, 0.26, { f2: 42, g: 0.62 });
    if (o.k) body(MAT[o.k], t + 0.012, p * 0.8, 0.4);
    // it chews, once
    nz(t + 0.09, 0.2, 320, { f2: 1050, g: 0.6, q: 7 });
    // it is gone
    tone(200, t + 0.25, 0.07, { f2: 330, g: 0.12 });
    tone(330, t + 0.32, 0.13, { f2: 96, g: 0.17 });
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
    nz(t, 0.045, 1500 * p, { f2: 500, g: 0.5, q: 0.8, a: 0.001 });
    nz(t + 0.02, 0.3, 480 * p, { f2: 120, g: 0.5, q: 2 });
    tone(170 * p, t, 0.25, { f2: 44, g: 0.4 });
    tone(360 * p, t, 0.1, { f2: 130, g: 0.24, w: 'triangle' });
    body(MAT[o.k], t + 0.04, p * 0.7, 0.5);
    const cry = CRY[o.k] || WS.cry[o.k];
    if (cry) {
      // well under the warnings: somebody else is always about to hit you
      const b = boost;
      boost *= 0.5;
      cry(t + 0.05, p, o);
      boost = b;
    }
    // whatever they were made of, landing
    for (let i = 0; i < 3; i++) nz(t + 0.17 + i * rnd(0.05, 0.08), 0.05, rnd(260, 620) * p, { g: 0.2, q: 4 });
  },
  boom(t, p) {
    tone(110 * p, t, 0.36, { f2: 34, g: 0.6 });
    tone(390 * p, t, 0.09, { f2: 150, g: 0.62, w: 'triangle', a: 0.001 });
    nz(t, 0.05, 1900, { f2: 700, g: 0.6, q: 0.7, a: 0.001 });
    nz(t, 0.28, 900, { f2: 170, g: 0.7, q: 0.8, a: 0.001 });
    for (let i = 0; i < 3; i++) nz(t + 0.12 + i * 0.05, 0.05, rnd(500, 1300), { g: 0.14, q: 2 });
  },
  // three of these, and then it is your turn
  knock(t, p) {
    tone(172 * p, t, 0.16, { f2: 118, g: 0.7 });
    tone(410 * p, t, 0.05, { f2: 300, g: 0.3, w: 'triangle' });
    nz(t, 0.05, 900 * p, { g: 0.4, q: 2 });
  },
  shot(t, p) {
    tone(620 * p, t, 0.15, { f2: 270, g: 0.18, w: 'triangle' });
    tone(930 * p, t, 0.07, { f2: 520, g: 0.07 });
    nz(t, 0.09, 1500 * p, { f2: 3200, g: 0.16, q: 1.6 });
  },
  charge(t) {
    tone(660, t, 0.14, { g: 0.1 });
    tone(990, t + 0.07, 0.2, { g: 0.1 });
  },
  heal(t) {
    [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.05, 0.25, { g: 0.08 }));
  },
  // you reached for something, and it was not there
  empty(t) {
    tone(165, t, 0.06, { g: 0.16, w: 'square' });
    tone(123, t + 0.075, 0.09, { g: 0.18, w: 'square' });
    nz(t, 0.03, 700, { g: 0.12, q: 2 });
  },
  // a wet foot going down, on whatever there is here
  step(t, p) {
    const k = want.place;
    nz(t, 0.045, rnd(260, 420), { g: 0.2, q: 3 });
    tone(rnd(300, 380), t + 0.012, 0.03, { f2: rnd(480, 700), g: 0.035 });
    if (k === 'surf' || k === 'reeds' || k === 'gulls') nz(t + 0.004, 0.05, rnd(2600, 3600), { g: 0.045, q: 0.7, a: 0.01 });
    else if (k === 'drips' || k === 'hollow') tone(rnd(900, 1100) * p, t, 0.02, { g: 0.03, w: 'triangle' });
    else if (k === 'bubbles') tone(rnd(240, 300), t + 0.03, 0.05, { f2: 620, g: 0.04 });
    else if (k === 'creaks' || k === 'rope') nz(t, 0.05, rnd(900, 1200), { g: 0.05, q: 5 });
    else if (k === 'heights' || k === 'draught') nz(t, 0.02, rnd(1700, 2300), { g: 0.06, q: 1.4 });
  },
  // a fingertip, on wood
  ui(t) {
    tone(620, t, 0.05, { f2: 540, g: 0.13, w: 'triangle', a: 0.001 });
    nz(t, 0.012, 2600, { g: 0.1, q: 1.4, a: 0.001 });
  },
  ok(t) {
    tone(392, t, 0.1, { g: 0.13, w: 'triangle', a: 0.001 });
    tone(587, t + 0.05, 0.18, { g: 0.13, w: 'triangle' });
    nz(t, 0.014, 2200, { g: 0.12, q: 1.2, a: 0.001 });
  },
  gong(t) {
    [1, 1.48, 2.3, 3.1, 4.6].forEach((m, i) =>
      tone(110 * m, t, 2.4 - i * 0.36, { g: [0.24, 0.17, 0.14, 0.09, 0.06][i], a: 0.004 }),
    );
    nz(t, 0.05, 1200, { g: 0.3, q: 0.8, a: 0.001 });
    nz(t, 0.7, 900, { f2: 300, g: 0.16 });
  },
  win(t) {
    [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.09, 0.5, { g: 0.13, w: 'triangle' }));
  },
};
const WS = wideSound(tone, nz, rnd);
Object.assign(FXS, MORE, TALE, KID, ROAD, WS, hitSound(tone, nz, rnd), liveSound(tone, nz));
Object.assign(PRI, HITPRI);
Object.assign(BOOST, {
  whit: 0.95, // over the top of a hit that already has its weight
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
  ...HITBOOST,
});
// o: n strength or count, w your sword, k whose body, x where in the arena, at delay
export function play(k, o = {}) {
  if (k in HOT) spike = Math.min(0.5, spike + HOT[k]);
  if (!off) onPlay.forEach((f) => f(k, o, E ? E.x : 0));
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
  // a recording if there is one, from this very moment, and as much of the made-up one as it wants underneath
  const R = Smp.fx(ac, out, t, k, o, profile(o.w), o.k && MAT[o.k]);
  boost = (BOOST[k] || 1) * (R ? R.under : 1);
  if (boost) FXS[k](t, rnd(0.94, 1.07), o);
  if (R) V.end = Math.max(V.end, R.end);
  E.voices.push(V);
  // the warnings clear their own space
  if (k === 'glint' || k === 'red') {
    dip(E.duck, t, k === 'red' ? 0.3 : 0.42, 0.2, 0.12);
    dip(E.fx, t, 0.38, 0.16, 0.06);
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
  const air = AIR[f];
  f = MAP[f] || f;
  const known = !!THEMES[f];
  want.id = known ? f : 'other';
  want.l = l;
  if (!l) want.heat = 0.5;
  if (air || (known && l < 2 && (THEMES[f].at || PLACES.has(f)))) want.place = air || AIR[f] || THEMES[f].amb;
}
const PLACES = new Set('tide reeds abbey weir deep stair shore under coast spit ring bank cross house rest'.split(' '));
// how hot the fight is, 0 to 1. The drums lean in, the bass starts to run and the pad gets out of the way; when it cools down it is the tune again
export function heat(v) {
  want.heat = clamp(v, 0, 1);
}
// worked out from the fight itself, a little at a time. dt in seconds
let hot = 0.5,
  spike = 0;
export function follow(sim, dt) {
  const M = sim.enemies.find((e) => e.master && e.st !== 'dead'),
    n = sim.enemies.reduce((a, e) => a + (e.st !== 'dead' && e.st !== 'kneel' ? (e.elite || e.d.heavy ? 1.5 : 1) : 0), 0),
    busy = sim.enemies.some((e) => e.atk) ? 0.08 : 0;
  spike *= Math.exp(-dt / 2.4);
  const to = M ? 0.34 + 0.42 * (1 - M.hp / M.max) + 0.1 * (M.phase - 1) + busy : n ? 0.2 + 0.14 * Math.min(5, n) + busy : 0.1;
  hot += (clamp(to + spike, 0, 1) - hot) * (1 - Math.exp(-dt / 1.6));
  heat(hot);
}
export const now = () => ({ ...want, bar: E && E.song ? Math.floor(E.song.st / E.song.c.T.bar) : 0 });
// a short piece on top, in the key of whatever is playing
export function sting(k) {
  if (!live()) return;
  const t = E.ac.currentTime + 0.02,
    s = stingOf(k, want.id);
  if (t < (E.stingEnd || 0) && k.startsWith('chain')) return;
  const R = Smp.sting(E.ac, E.stingBus, t, k);
  if (R) {
    E.stingEnd = t + R;
    dip(E.rest, t, 0.16, Math.max(s.duck || 0, R * 0.7), 0.5);
    return R;
  }
  E.stingEnd = t + s.len;
  if (s.duck) dip(E.rest, t, 0.16, s.duck, 0.5);
  for (const n of s.L) note(n.i, n.m, t + n.t, n.d, n.v * 1.15, E.stingBus);
  return s.len;
}
const LAG = 0.2;
const BUS = { lead: 'tune', canon: 'tune', over: 'tune', under: 'tune', double: 'tune', pad: 'hold', inner: 'hold', comp: 'hold', bass: 'hold', drive: 'drum', drum: 'drum' }; // prettier-ignore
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
    // the tune, what holds it up, and what drives it, each on its own string
    const bus = {};
    for (const k of ['tune', 'hold', 'drum']) {
      bus[k] = E.ac.createGain();
      bus[k].connect(g);
    }
    S = E.song = { id: want.id, c: compile(want.id), st: 0, next: T + (S ? 0.35 : 0.06), g, bus };
  }
  // recorded, and playing by itself. The beat is still counted, for whoever wants to know what bar it is
  const rec = Smp.tune(E.ac, E.rest, T, want.id, want.l, want.heat);
  if (S.rec !== rec) {
    if (rec || S.rec) S.g.gain.setTargetAtTime(rec ? 0 : THEMES[want.id].gain || 1, T, rec === 1 ? 0.5 : 0.05);
    S.rec = rec;
  }
  const c = S.c;
  // fell behind (a hitch, a hidden tab): skip ahead in time with the beat rather than play a pile of late notes
  if (S.next < T) {
    const n = Math.ceil((T - S.next) / c.step);
    S.next += n * c.step;
    S.st = (S.st + n) % c.steps;
  }
  const h = want.l ? want.heat : 0.5;
  if (S.h === undefined || Math.abs(S.h - h) > 0.04 || S.hl !== !!want.l) {
    S.h = h;
    S.hl = !!want.l;
    S.bus.tune.gain.setTargetAtTime(0.9 + 0.18 * h, T, 0.5);
    S.bus.hold.gain.setTargetAtTime(1.06 - 0.12 * h, T, 0.5);
    S.bus.drum.gain.setTargetAtTime(want.l ? 0.62 + 0.66 * h : 1, T, 0.4);
  }
  while (S.next < T + LAG) {
    const t = S.next;
    for (const e of c.ev[S.st]) {
      if (rec || e.l > want.l || (e.x && h < e.x)) continue;
      if (E.lite && (e.r === 'inner' || e.r === 'under' || e.r === 'double' || e.r === 'pad' || e.i === 'ds')) continue;
      // calm: the tune is played gently
      const soft = want.l === 0 ? 0.72 : e.r === 'lead' && want.l === 1 ? 0.8 : 1;
      note(e.i, e.m, t, e.n * c.step, e.v * soft, S.bus[BUS[e.r]], e.p);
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
  // along the coast
  gulls: { f: 520, q: 0.5, g: 0.1, sw: 0.09, ev: 'gull', gap: [5, 14] },
  wind: { f: 900, q: 1.1, g: 0.09, sw: 0.05, ev: 'gust', gap: [4, 9] },
  rope: { f: 380, q: 0.7, g: 0.1, sw: 0.16, ev: 'rope', gap: [2.5, 6] },
  clock: { f: 260, q: 0.6, g: 0.05, sw: 0.07, ev: 'tick', gap: [0.98, 1.02] },
  // in the scabbard, on the last night, and above the chair
  rain: { f: 3400, q: 0.5, g: 0.03, sw: 0.13, ev: 'patter', gap: [0.15, 0.6] },
  snaps: { f: 420, q: 0.5, g: 0.08, sw: 0.1, ev: 'fire', gap: [0.4, 2.2] },
  draught: { f: 640, q: 4, g: 0.1, sw: 0.09, ev: 'gust', gap: [5, 11] },
  hollow: { f: 150, q: 1.2, g: 0.15, sw: 0.04, ev: 'far', gap: [6, 13] },
};
const some = (n, f) => {
  for (let i = 0; i < n; i++) f(i);
};
const AIRS = {
  rustle: (t) => some(4, (i) => nz(t + i * rnd(0.05, 0.09), 0.12, rnd(2600, 5000), { g: 0.05, q: 1.5, a: 0.04 })),
  drip(t) {
    const f = rnd(700, 1300);
    [0, 0.17, 0.34].forEach((d, i) => tone(f, t + d, 0.06, { f2: f * 1.5, g: 0.07 / (1 + i * 1.6) }));
  },
  creak: (t) => tone(rnd(160, 240), t, 0.5, { f2: rnd(200, 300), g: 0.03, w: 'sawtooth', a: 0.2 }),
  bubble: (t) =>
    some(1 + Math.random() * 4, (i) => {
      const f = rnd(240, 560);
      tone(f, t + i * 0.08, 0.07, { f2: f * 1.9, g: 0.05 });
    }),
  chain: (t) => some(3, (i) => tone(rnd(1500, 2100), t + i * rnd(0.07, 0.12), 0.08, { g: 0.012, w: 'triangle' })),
  // two or three, each a bit lower, a long way off
  gull(t) {
    const f = rnd(1150, 1500);
    some(2 + Math.random() * 2, (i) => {
      tone(f * (1 - i * 0.05), t + i * 0.34, 0.26, { f2: f * 0.68, g: 0.016, a: 0.05, w: 'triangle' });
      tone(f * 2.02 * (1 - i * 0.05), t + i * 0.34, 0.2, { f2: f * 1.4, g: 0.005, a: 0.05 });
    });
  },
  gust: (t) => nz(t, rnd(1.6, 2.8), rnd(420, 700), { f2: rnd(900, 1500), g: 0.06, q: 5, a: 0.9 }),
  rope(t) {
    tone(rnd(110, 150), t, 0.42, { f2: rnd(150, 190), g: 0.035, w: 'sawtooth', a: 0.18 });
    nz(t + 0.5, 0.25, 420, { f2: 260, g: 0.05, q: 2, a: 0.08 });
  },
  tick(t) {
    const up = (AIRS.n = !AIRS.n);
    tone(up ? 1900 : 1560, t, 0.02, { g: 0.02, w: 'triangle' });
    nz(t, 0.012, 4200, { g: 0.03 });
  },
  patter: (t) => some(3, (i) => nz(t + i * rnd(0.02, 0.08), 0.02, rnd(2200, 5200), { g: 0.05, q: 3 })),
  fire(t) {
    nz(t, 0.018, rnd(1400, 3400), { g: 0.09, q: 1 });
    if (Math.random() < 0.4) nz(t + rnd(0.05, 0.12), 0.012, rnd(2400, 4600), { g: 0.05, q: 1 });
  },
  // something that size, moving, on another floor
  far(t) {
    tone(rnd(52, 66), t, 1.5, { f2: 44, g: 0.09, a: 0.3 });
    nz(t + 0.1, 0.9, 240, { f2: 140, g: 0.05, q: 2, a: 0.3 });
  },
};
function ambience(T) {
  const k = want.place,
    P = PLACE[k],
    rec = Smp.air(E.ac, E.place, T, k);
  if (rec) {
    if (E.amb) {
      E.amb.g.gain.setTargetAtTime(0, T, 0.8);
      E.amb.s.stop(T + 5);
      E.amb.w.stop(T + 5);
      E.amb = null;
    }
    return;
  }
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
    E.amb.next = Math.max(E.amb.next, T - 1) + rnd(...P.gap);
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
    AIRS[P.ev](t);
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
  const back = Smp.aside();
  fill(play, tick, music, sting);
  back();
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
