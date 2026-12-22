// Everybody has a voice, and nobody has words. Each body speaks a babble of its own, one syllable for each syllable on the page, and
// the line is written out at the speed it is said. One press finishes the line, the next goes on. The same line always sounds the same.
// pace() is plain arithmetic, so node can check it; sound() needs the audio engine and is quietly skipped without it.
import { mouth, listen, vol } from './audio.js';
import { voice } from './samples.js';

// f: how high, in Hz. r: syllables a second. w: what the throat is. sz: size of the mouth, which moves the vowels up or down.
// rng: how many semitones it wanders. x: anything that body does and no other. k: what a consonant is made of
export const VOICES = {
  reed: { f: 300, r: 10.0, w: 'sawtooth', sz: 1.22, rng: 5, q: 9, k: 'clack', x: 'shake' },
  toad: { f: 74, r: 7.1, w: 'sawtooth', sz: 0.6, rng: 3, q: 4, k: 'wet', x: 'croak' },
  abbot: { f: 98, r: 7.4, w: 'triangle', sz: 0.72, rng: 4, q: 5, k: 'none', x: 'hollow' },
  cook: { f: 208, r: 12.1, w: 'triangle', sz: 0.95, rng: 7, q: 4, k: 'wet', x: 'bubble' },
  thread: { f: 370, r: 11.1, w: 'sawtooth', sz: 1.12, rng: 5, q: 6, k: 'pluck', x: 'both' },
  thread2: { f: 277, r: 11.1, w: 'square', sz: 1.0, rng: 4, q: 6, k: 'pluck', x: 'both' },
  puppet: { f: 466, r: 13.2, w: 'square', sz: 1.35, rng: 9, q: 5, k: 'clack', x: 'jerk' },
  puppet2: { f: 58, r: 6.1, w: 'sine', sz: 0.5, rng: 2, q: 2, k: 'none', x: 'huge' },
  lamp: { f: 494, r: 8.4, w: 'sine', sz: 1.1, rng: 7, q: 2, k: 'glass', x: 'glass' },
  moth: { f: 262, r: 10.3, w: 'sawtooth', sz: 1.15, rng: 12, q: 5, k: 'air', x: 'swoop' },
  first: { f: 116, r: 7.1, w: 'sawtooth', sz: 0.82, rng: 3, q: 5, k: 'none', x: 'crowd' },
  pell: { f: 233, r: 13.7, w: 'sawtooth', sz: 1.05, rng: 6, q: 11, k: 'clack', x: 'tube' },
  // those who only sit on the stair
  skit: { f: 740, r: 12.4, w: 'triangle', sz: 2.1, rng: 6, q: 6, k: 'clack', x: 'jerk' },
  jelly: { f: 330, r: 8.4, w: 'sine', sz: 0.9, rng: 8, q: 4, k: 'wet', x: 'swoop' },
  clam: { f: 165, r: 11.1, w: 'square', sz: 0.8, rng: 4, q: 5, k: 'clack', x: 'jerk' },
  shell: { f: 131, r: 10.0, w: 'sawtooth', sz: 0.75, rng: 4, q: 5, k: 'clack', x: 'hollow' },
  spear: { f: 247, r: 9.0, w: 'triangle', sz: 1.15, rng: 3, q: 5, k: 'air', x: 'shake' },
  elder: { f: 87, r: 6.6, w: 'sawtooth', sz: 0.66, rng: 3, q: 5, k: 'wet', x: 'crowd' },
};
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
// somebody new still has a voice, and always the same one
export function voiceOf(k) {
  if (VOICES[k]) return VOICES[k];
  const h = hash(String(k)),
    pick = (L, n) => L[(h >> n) % L.length];
  return {
    f: 90 * Math.pow(2, ((h % 1000) / 1000) * 2.3),
    r: 8 + ((h >> 10) % 50) / 10,
    w: pick(['sawtooth', 'triangle', 'square'], 16),
    sz: 0.7 + ((h >> 6) % 70) / 100,
    rng: 3 + ((h >> 13) % 6),
    q: 5,
    k: pick(['clack', 'wet', 'air', 'none'], 19),
    x: pick(['shake', 'jerk', 'hollow', 'swoop'], 22),
  };
}
const LONGEST = 4.6, // seconds. nobody makes a speech
  READ = 52; // letters a second, for what nobody says out loud
// which letters are said out loud. With quotes in it, only what is between them
function spoken(text, all) {
  const on = new Array(text.length).fill(!!all);
  if (/["“”]/.test(text)) {
    let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"' || c === '“' || c === '”') {
        on[i] = false;
        q = c === '“' ? true : c === '”' ? false : !q;
      } else on[i] = q;
    }
  }
  return on;
}
// when each letter appears and each syllable is said. { at: seconds for every letter, S: [{ t, d, v, c, end, up, loud }], T }
export function pace(who, text, all = true) {
  const V = who ? voiceOf(who) : null,
    on = V ? spoken(text, all) : [],
    at = new Float32Array(text.length),
    S = [],
    beat = V ? 1 / V.r : 0;
  let t = 0;
  for (const m of text.matchAll(/\S+\s*/g)) {
    const w = m[0],
      i0 = m.index,
      core = w.trim();
    if (!V || !on[i0 + (/^["“'‘]/.test(core) ? 1 : 0)]) {
      for (let i = 0; i < w.length; i++) at[i0 + i] = t += 1 / READ;
      if (/[.!?]["”’]?$/.test(core)) t += 0.16;
      continue;
    }
    // vowels in a row are one syllable, and an e on the end is usually not one
    let G = [...core.matchAll(/[aeiouy]+/gi)];
    if (G.length > 1 && /[^aeiouyl]e[^a-z]*$/i.test(core)) G.pop();
    if (!G.length) G = [{ 0: 'u', index: 0 }];
    const n = G.length,
      len = core.length / n,
      d = beat * (0.72 + 0.075 * Math.min(6, len));
    G.forEach((g, j) => {
      S.push({
        t: t + j * d,
        d,
        v: g[0][0].toLowerCase(),
        c: j ? core[Math.max(0, g.index - 1)] : core.replace(/^\W+/, '')[0] || '',
        i: i0 + g.index,
        first: !j,
      });
    });
    for (let i = 0; i < w.length; i++) at[i0 + i] = t + Math.min(1, i / core.length) * n * d;
    t += n * d + beat * 0.16;
    const L = S[S.length - 1],
      e = core.match(/[.,;:!?…]["”’]?$/);
    if (e) {
      const c = e[0][0];
      L.end = c !== ',';
      L.up = c === '?';
      L.loud = c === '!';
      t += c === ',' ? 0.1 : 0.22;
    }
  }
  if (S.length) S[S.length - 1].end = true;
  // a long speech is a quick one
  const k = t > LONGEST ? LONGEST / t : 1;
  if (k < 1) {
    for (let i = 0; i < at.length; i++) at[i] *= k;
    S.forEach((s) => ((s.t *= k), (s.d *= k)));
  }
  return { at, S, T: t * k, who };
}
const VOW = { a: [800, 1250], e: [520, 1850], i: [340, 2300], o: [500, 880], u: [340, 760], y: [360, 2100] };
let now = null; // what is being said: { g }
export function hush() {
  if (!now) return;
  const g = now.g;
  now = null;
  try {
    g.gain.cancelScheduledValues(0);
    g.gain.setTargetAtTime(0, g.context.currentTime, 0.012);
    setTimeout(() => g.disconnect(), 120);
  } catch (e) {}
}
// say all of it, starting now. Everything is scheduled at once, so a slow frame cannot make anybody stammer
export function sound(P, text = '') {
  const M = mouth();
  if (!M || !P.S.length || vol.voice <= 0) return false;
  const { ac, out, noise } = M,
    V = voiceOf(P.who),
    t0 = M.t + 0.03,
    g = ac.createGain();
  let s = hash(text) || 7;
  const R = () => (s = (Math.imul(s, 16807) >>> 0) % 2147483647) / 2147483647;
  hush();
  g.gain.value = LEVEL[P.who] ?? 0.55;
  g.connect(out);
  now = { g };
  listen(P.T);
  // somebody real, if there is a recording of them
  if (voice(ac, g, t0, P.who, hash(text), P.T)) {
    g.gain.setValueAtTime(1, t0);
    g.gain.setTargetAtTime(0, t0 + P.T, 0.05);
    return true;
  }
  const node = (o, f, type) => {
    const n = ac.createBiquadFilter();
    n.type = type || 'bandpass';
    n.frequency.value = f;
    n.Q.value = o;
    return n;
  };
  const osc = (w, f, f2, t, d, to, v, curve) => {
    const o = ac.createOscillator(),
      a = ac.createGain();
    o.type = w;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.9);
    if (curve) curve(o, a);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(v, t + Math.min(0.025, d * 0.25));
    a.gain.setValueAtTime(v, t + d * 0.55);
    a.gain.linearRampToValueAtTime(0.0001, t + d);
    o.connect(a);
    a.connect(to);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  const puff = (t, d, f, q, v, to = g) => {
    const b = ac.createBufferSource(),
      a = ac.createGain(),
      n = node(q, f);
    b.buffer = noise;
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(v, t + 0.004);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    b.connect(n);
    n.connect(a);
    a.connect(to);
    b.start(t, R() * 1.2);
    b.stop(t + d + 0.01);
  };
  const x = V.x;
  let line = 0; // the tune of the sentence falls as it goes, and starts again after a stop
  for (const y of P.S) {
    const t = t0 + y.t,
      long = y.end ? 1.35 : 1,
      d = Math.max(0.05, y.d * (x === 'jerk' ? 0.62 : 0.94) * long);
    line = Math.max(-0.45, line - 0.06);
    let semi = (R() - 0.5) * V.rng + line * V.rng + (y.first ? 0.8 : 0);
    if (x === 'swoop' && R() < 0.3) semi += V.rng * 0.4;
    const f = V.f * Math.pow(2, semi / 12) * (y.loud ? 1.12 : 1),
      f2 = f * (y.up ? 1.38 : y.end ? 0.78 : x === 'swoop' ? 1.16 : x === 'bubble' ? 1.12 : 0.96),
      v = (y.loud ? 1.3 : 1) * (0.8 + 0.3 * R());
    if (y.end) line = 0.35;
    // the mouth: two bumps where the vowel is, and a little of the plain throat so that it is never thin
    const [a, b] = VOW[y.v] || VOW.u,
      in_ = ac.createGain(),
      F1 = node(V.q * 0.5, Math.min(6000, a * V.sz)),
      F2 = node(V.q, Math.min(7000, b * V.sz)),
      g2 = ac.createGain(),
      dry = ac.createGain();
    g2.gain.value = 0.7;
    dry.gain.value = V.w === 'sine' ? 0.8 : 0.16;
    in_.connect(F1);
    in_.connect(F2);
    in_.connect(dry);
    F1.connect(g);
    F2.connect(g2);
    g2.connect(g);
    dry.connect(g);
    const wob = (hz, dep) => (o, amp) => {
      const l = ac.createOscillator(),
        m = ac.createGain();
      l.frequency.value = hz;
      m.gain.value = dep;
      l.connect(m);
      m.connect(o.frequency);
      l.start(t);
      l.stop(t + d + 0.02);
    };
    if (x === 'croak') {
      // a row of clicks run together
      osc(V.w, f, f2, t, d, in_, v, wob(27, f * 0.45));
      osc('square', f * 0.5, f2 * 0.5, t, d, in_, v * 0.5);
    } else if (x === 'shake') osc(V.w, f, f2, t, d, in_, v, wob(9, f * 0.03));
    else if (x === 'crowd') for (const k of [1, 1.007, 1.5]) osc(V.w, f * k, f2 * k, t, d * 1.15, in_, v * 0.5);
    else if (x === 'both') {
      osc(V.w, f, f2, t, d * 0.8, in_, v * 0.8);
      osc('triangle', f * 1.5, f2 * 1.5, t + 0.03, d * 0.7, in_, v * 0.4);
    } else if (x === 'glass') {
      osc('sine', f, f2, t, d * 1.5, in_, v);
      osc('sine', f * 3.01, f2 * 3.01, t, d * 0.7, in_, v * 0.22);
    } else if (x === 'huge') {
      osc('sawtooth', f, f2, t, d * 1.3, in_, v);
      osc('sine', f * 2, f2 * 2, t, d * 1.3, g, v * 0.5);
    } else osc(V.w, f, f2, t, d, in_, v);
    if (x === 'hollow') osc('sine', f * 2, f2 * 2, t + 0.02, d * 1.5, g, v * 0.22);
    if (x === 'bubble' && R() < 0.4) osc('sine', 300 + 300 * R(), 900, t + d * 0.4, 0.06, g, 0.2);
    if (x === 'tube') osc('square', f * 2, f2 * 2, t, d, F1, v * 0.35);
    // what the tongue does, if there is one
    const hard = /[ptkbdgcqx]/i.test(y.c),
      soft = /[sfhvzwj]/i.test(y.c),
      z = hard ? 1 : soft ? 0.7 : 0.25;
    if (V.k === 'clack' && hard) puff(t - 0.008, 0.022, 2300 * V.sz, 2, 0.9);
    else if (V.k === 'wet') puff(t - 0.005, 0.04, 500 + 700 * R(), 6, 0.6 * z);
    else if (V.k === 'pluck') puff(t, 0.014, 3200, 1, 0.5 * z);
    else if (V.k === 'glass' && hard) osc('sine', 2637, 2600, t, 0.07, g, 0.1);
    else if (V.k === 'air') puff(t - 0.01, 0.05 + 0.04 * z, 2600 * V.sz, 0.8, 0.34 * z);
    else if (soft) puff(t - 0.01, 0.05, 3400 * V.sz, 1, 0.16);
  }
  return true;
}
// evened out from measured loudness (test/voices.mjs -v)
export const LEVEL = {
  reed: 0.85,
  toad: 0.62,
  abbot: 0.77,
  cook: 0.55,
  thread: 0.69,
  thread2: 0.45,
  puppet: 0.33,
  puppet2: 0.25,
  lamp: 0.14,
  moth: 0.63,
  first: 0.69,
  pell: 0.69,
  skit: 0.47,
  jelly: 0.18,
  clam: 0.52,
  shell: 0.7,
  spear: 0.72,
  elder: 0.68,
};

// ---- writing it out
// One line of text in one element. The letters are all there from the start, so nothing moves and a screen reader gets the whole line.
export class Teller {
  constructor() {
    this.L = [];
    this.i = 0;
    this.plain = false; // write everything at once
    this.onBeat = null; // a syllable: who, how strongly
  }
  // items: [{ el, who, text, all, wait }] said one after another. onBeat(who, k) for every syllable
  tell(items, onBeat) {
    this.stop();
    this.onBeat = onBeat || null;
    this.L = items.map((q) => {
      const a = document.createElement('span'),
        b = document.createElement('span');
      b.className = 'unsaid';
      b.textContent = q.text;
      q.el.replaceChildren(a, b);
      q.el.classList.toggle('unsaid', !!q.wait || !!q.hide);
      return { ...q, a, b, P: pace(q.who, q.text, q.all !== false), t: -(q.wait || 0), n: 0, s: 0 };
    });
    this.i = 0;
    if (this.plain) {
      // still heard, but nobody has to wait for it
      const f = this.L.find((q) => q.P.S.length);
      this.finish(true);
      if (f) sound(f.P, f.text);
    } else this.update(0);
  }
  get busy() {
    return this.i < this.L.length;
  }
  update(dt) {
    const q = this.L[this.i];
    if (!q) return;
    q.t += dt;
    if (q.t < 0) return;
    if (!q.on) {
      q.on = true;
      q.el.classList.remove('unsaid');
      sound(q.P, q.text);
    }
    let n = q.n;
    while (n < q.text.length && q.P.at[n] <= q.t) n++;
    if (n !== q.n) {
      q.n = n;
      q.a.textContent = q.text.slice(0, n);
      q.b.textContent = q.text.slice(n);
    }
    while (q.s < q.P.S.length && q.P.S[q.s].t <= q.t) {
      const y = q.P.S[q.s++];
      this.onBeat && this.onBeat(q.who, y.loud ? 1.6 : y.first ? 1 : 0.6);
    }
    if (n >= q.text.length && q.t >= q.P.T) this.i++;
  }
  // all of it, now. quiet: leave the voice alone
  finish(keep) {
    for (const q of this.L) {
      q.a.textContent = q.text;
      q.b.textContent = '';
      q.el.classList.remove('unsaid');
    }
    this.i = this.L.length;
    if (!keep) hush();
  }
  stop() {
    if (this.busy) this.finish();
    else hush();
    this.L = [];
    this.i = 0;
  }
}
