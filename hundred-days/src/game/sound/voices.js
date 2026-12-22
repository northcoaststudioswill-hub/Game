/**
 * Voices for porcelain people. Nobody in the city says a word you could write down: each has a reed, a
 * small bellows and a throat of glazed clay, and speaks in syllables on a scale around the Heartwell's D.
 *
 * Who someone is decides the instrument (size and build the pitch, trade the reed, age the breath and
 * the tremble, nerves the pace, wear the rattle); what is being said decides the tune: sentences fall,
 * questions lift, a dash stops short, an ellipsis runs down like a spring.
 */
import { clamp, finish, hz, makeRng, puff, ring, rms, seam, TAU } from './dsp.js';

// vowels: three formants and how open the mouth is
const VOWEL = { a: [760, 1250, 2600, 1], e: [520, 1850, 2550, 0.85], i: [330, 2250, 3000, 0.7], o: [500, 880, 2450, 0.95], u: [350, 760, 2300, 0.75] };
const VK = Object.keys(VOWEL);
/** What a trade does to a voice. tilt: brightness of the reed; ring: glaze; clack: the valve; pace: syllables a second. */
const TRADE = {
  worker:     { st: -3, tilt: 1.05, ring: 0.05, clack: 0.35, breath: 0.03, two: 0, pace: 6.2, sway: 1, len: 0.15 },
  merchant:   { st: 0, tilt: 0.8, ring: 0.05, clack: 0.12, breath: 0.02, two: 9, pace: 7.4, sway: 1.7, len: 0.15 },
  scholar:    { st: 2, tilt: 0.95, ring: 0.1, clack: 0.5, breath: 0.03, two: 0, pace: 7.8, sway: 0.7, len: 0.1 },
  soldier:    { st: -2, tilt: 0.55, ring: 0.03, clack: 0.25, breath: 0.01, two: 0, pace: 5.8, sway: 0.6, len: 0.12 },
  nightwatch: { st: -4, tilt: 0.9, ring: 0.04, clack: 0.15, breath: 0.05, two: 0, pace: 5.1, sway: 0.8, len: 0.17 },
  elder:      { st: -1, tilt: 1.25, ring: 0.08, clack: 0.15, breath: 0.12, two: 0, pace: 4.6, sway: 1, len: 0.19 },
  youth:      { st: 7, tilt: 1.3, ring: 0.3, clack: 0.2, breath: 0.02, two: 0, pace: 8.4, sway: 1.6, len: 0.11 },
  aristocrat: { st: 1, tilt: 1.5, ring: 0.45, clack: 0.05, breath: 0.02, two: 3, pace: 5.4, sway: 1.2, len: 0.18 },
  outcast:    { st: -3, tilt: 0.75, ring: 0.02, clack: 0.3, breath: 0.16, two: 26, pace: 5, sway: 0.9, len: 0.15 },
  courier:    { st: 4, tilt: 1.05, ring: 0.18, clack: 0.18, breath: 0.04, two: 0, pace: 6.8, sway: 1.2, len: 0.13 },
};
const SCALE = [0, 2, 4, 7, 9]; // D major pentatonic: whoever speaks, the city stays in tune
const step = (d) => SCALE[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5);

/** The instrument in someone's throat, from their DNA. */
export function throat(dna, arch) {
  const b = dna.body || {}, p = dna.persona || {}, k = dna.condition || {}, T = TRADE[arch] || TRADE.worker, r = makeRng((dna.seed || 1) * 131 + 7);
  const size = ((b.height ?? 1.72) - 1.72) / 0.28, st = T.st - size * 4 + ((b.figure ?? 0.4) - 0.4) * 9 - ((b.build ?? 0.5) - 0.5) * 5 + ((p.age ?? 0.3) > 0.75 ? 1.5 : 0) + r.range(-1.5, 1.5);
  // the nearest note of the scale, and a few cents of one's own
  let best = 0; for (let d = -8; d < 14; d++) if (Math.abs(step(d) - (st + 5)) < Math.abs(step(best) - (st + 5))) best = d;
  return {
    T, seed: dna.seed || 1, deg: clamp(best, -3, 9), cents: r.range(-14, 14), size: 1 / (1 + size * 0.1 - ((b.figure ?? 0.4) - 0.4) * 0.16),
    tilt: T.tilt * r.range(0.9, 1.12), two: T.two && T.two * r.range(0.8, 1.3), breath: T.breath + (p.age ?? 0.3) * 0.04, flutter: Math.max(0, (p.age ?? 0.3) - 0.6) * 0.8 + (p.anxiety ?? 0.3) * 0.12,
    rattle: (k.wear ?? 0.2) * 0.5, pace: T.pace * (0.9 + 0.25 * (p.vigor ?? 0.5)) * r.range(0.94, 1.06), sway: T.sway * (0.75 + 0.5 * (p.confidence ?? 0.5)), len: T.len, crack: arch === 'outcast' ? 0.25 : 0,
  };
}

/** One syllable: a reed through a throat that opens and closes. Rendered at the speaker's own pitch. */
export function* syllable(sr, V, i) {
  const r = makeRng(V.seed * 17 + i * 101), v = VOWEL[VK[(i + V.seed) % 5]], w = VOWEL[VK[(i * 2 + 1 + V.seed) % 5]];
  const f0 = hz(50 + step(V.deg) + V.cents / 100), L = V.len * r.range(0.95, 1.35) + 0.05, o = new Float32Array(Math.ceil((L + 0.12) * sr)), n1 = Math.floor(L * sr);
  // the throat, at five moments: closed, open, held, on to the next vowel, closed
  const K = 5, form = (f, u, k) => { let s = 0; for (let j = 0; j < 3; j++) { const F = (v[j] + (w[j] - v[j]) * u * 0.45) * V.size * (k === 0 && j === 0 ? 0.55 : 1), bw = [90, 130, 220][j]; s += [1, 0.6, 0.32][j] / (1 + ((f - F) / bw) ** 2); } return s + 0.04; };
  const env = [0, 1, 0.85, 0.6, 0], when = [0, 0.16, 0.45, 0.78, 1];
  // all the harmonics of a reed share one phase, so each is had from the two before it: sin(hx) = 2 cos x sin((h-1)x) - sin((h-2)x)
  for (const [det, g] of V.two ? [[-V.two, 0.6], [V.two, 0.55]] : [[0, 1]]) {
    const fb = f0 * 2 ** (det / 1200), H = Math.min(38, Math.floor(Math.min(6200, sr * 0.45) / (fb * 1.02))), A = Array.from({ length: K }, (_, k) => Float64Array.from({ length: H }, (_, h) => (env[k] * form((h + 1) * fb, when[k], k) / (h + 1) ** V.tilt) * g * (h % 4 > 1 ? -1 : 1)));
    const c = (TAU * fb) / sr; let ph = r.next() * TAU, k = 0;
    for (let n = 0; n < n1; n++) {
      const u = n / n1; while (k < K - 2 && u > when[k + 1]) k++;
      const m = (u - when[k]) / (when[k + 1] - when[k]), s = m * m * (3 - 2 * m), a = A[k], b = A[k + 1];
      ph += c * (1 + 0.012 * Math.sin(u * 3 + i) + V.flutter * 0.012 * Math.sin((n / sr) * TAU * 7.3)); if (V.crack && u > 0.5 && u < 0.62) ph += c * 0.5;
      const w2 = 2 * Math.cos(ph); let s1 = 0, s0 = Math.sin(ph), y = 0;
      for (let h = 0; h < H; h++) { y += (a[h] + (b[h] - a[h]) * s) * s0; const t = w2 * s0 - s1; s1 = s0; s0 = t; }
      o[n] += y;
    }
    yield;
  }
  let top = 0; for (let n = 0; n < n1; n++) { if (V.flutter) o[n] *= 1 - V.flutter * (0.35 + 0.35 * Math.sin((n / sr) * TAU * 7.3)); top = Math.max(top, Math.abs(o[n])); }
  yield* puff(o, sr, r, { dur: L, amp: V.breath * 3 * top, lo: 500, hi: 4500, att: L * 0.3, curve: 2 });
  yield* puff(o, sr, r, { dur: 0.007, amp: V.T.clack * top, lo: 700, hi: 6000 }); yield* ring(o, sr, 1500 + (V.seed % 7) * 130, V.T.clack * 0.25 * top, 0.02);
  yield* ring(o, sr, f0 * 4.02 > 5000 ? f0 * 2 : f0 * 4.02, V.T.ring * top, 0.2, { at: 0.004 }); yield* ring(o, sr, f0 * 10.8, V.T.ring * 0.3 * top, 0.07, { at: 0.004 });
  if (V.rattle > 0.15) for (let k = 0; k < 4; k++) yield* puff(o, sr, r, { at: 0.02 + k * 0.021 + r.next() * 0.004, dur: 0.005, amp: V.rattle * 0.5 * top, lo: 2200, hi: 8000 });
  return rms(finish(o, sr, { tail: 0.03 }), 0.13);
}

/** A crowd, all talking at once and none of it to you: `n` throats over `secs`, joined into a loop. */
export function* babble(sr, secs, n, seed, size = 1) {
  const o = new Float32Array(Math.ceil(sr * secs)), r = makeRng(seed), kinds = Object.keys(TRADE);
  for (let p = 0; p < n; p++) {
    const V = throat({ seed: seed + p * 37, body: { height: 1.55 + r.next() * 0.4, figure: r.next(), build: r.next() }, persona: { age: r.next(), vigor: r.next(), confidence: r.next(), anxiety: r.next() } }, kinds[p % (kinds.length - 1)]);
    V.size *= size; const syl = []; for (let i = 0; i < 4; i++) syl.push(yield* syllable(sr, V, i));
    const g = 0.4 + 0.6 * r.next();
    for (let t = r.next() * 1.5; t < secs - 0.4;) { // a phrase, then someone else's turn
      const len = 3 + r.int(0, 7); for (let k = 0; k < len && t < secs - 0.4; k++) {
        const s = r.pick(syl), rate = 2 ** (step(Math.round((1 - k / len) * 2.4 * r.next())) / 12), at = Math.floor(t * sr);
        for (let i = 0, x = 0; x < s.length - 1 && at + i < o.length; i++, x += rate) { const j = x | 0; o[at + i] += (s[j] + (s[j + 1] - s[j]) * (x - j)) * g; }
        t += (1 / V.pace) * r.range(0.8, 1.4);
      }
      yield; t += r.range(0.5, 3.2);
    }
  }
  const out = seam(o, sr, 0.7); let z = 0, y = 0; for (let i = 0; i < out.length; i++) { z += (out[i] - z) * 0.32; y += (z - y) * 0.32; out[i] = y; }
  return rms(out, 0.1);
}

/* ------------------------------------------------------------ speech */

/** A line as syllables: where in the text each falls, and what tune it has. */
export function score(line, V, mood = 0) {
  const out = [], parts = line.match(/[^.?!…—,;:]+[.?!…—,;:]*/g) || [line]; let at = 0, sent = 0;
  for (const part of parts) {
    const end = part.match(/[.?!…—,;:]+[”"’]*\s*$/)?.[0] || '', re = /[aeiouy]+/gi, syl = []; let m, last = -9;
    while ((m = re.exec(part))) {
      const word = part.slice(part.lastIndexOf(' ', m.index) + 1), wl = word.search(/[\s.,;:?!…—]|$/), first = m.index - (part.lastIndexOf(' ', m.index) + 1) <= 2;
      if (/^e$/i.test(m[0]) && /^e(\W|$)/.test(part.slice(m.index)) && !first) continue; // a silent e
      if (m.index - last < 2) continue; last = m.index;
      syl.push({ at: at + m.index, big: first && wl > 3, cap: word.length > 2 && wl > 2 && word.slice(0, wl) === word.slice(0, wl).toUpperCase() && /[A-Z]/.test(word[1]), v: 'aeiou'.indexOf(m[0][0].toLowerCase()) });
    }
    const ask = end.includes('?'), shout = end.includes('!'), trail = end.includes('…'), cut = end.includes('—'), open = !ask && !shout && !trail && /[,;:]/.test(end), n = syl.length;
    syl.forEach((s, i) => {
      const u = n > 1 ? i / (n - 1) : 1, high = (1.6 - 0.5 * Math.min(sent, 2)) * V.sway;
      let d = high * (1 - u) * 1.3 + (s.big ? 0.9 * V.sway : 0) + (((V.seed + s.at * 7) % 3) - 1) * 0.5, g = 0.8 + (s.big ? 0.25 : 0), len = 1, slide = -0.25;
      if (ask) { d = d * 0.5 + (u > 0.6 ? (u - 0.6) * 9 : 0); if (i === n - 1) { slide = 2.5; len = 1.25; } }
      if (shout) { d += 1.6; g *= 1.3; }
      if (trail) { d -= u * 2.2; g *= 1 - u * 0.5; len = 1 + u * 0.5; slide = -0.6 - u; }
      if (open && i === n - 1) { d += 1; slide = 0.5; }
      if (!ask && !open && !trail && !cut && i === n - 1) { d = Math.min(d, 0) - 0.6; len = 1.3; slide = -1.2; }
      if (s.cap) { g *= 1.3; d += 1.4; }
      if (mood < 0) { d = d * 0.55 - 1; g *= 0.8; slide -= 0.4; } else if (mood > 0) d *= 1.15;
      out.push({ ...s, deg: Math.round(d), gain: g, len, slide });
    });
    at += part.length; if (!open && !cut) sent = /\S/.test(end) ? sent + 1 : sent;
  }
  return out;
}

const SR = 24000;
export class Voices {
  constructor(sound) { this.S = sound; this.cast = new Map(); this.line = null; this.phrase = []; this.until = 0; }
  /** Someone's throat, made the first time they speak. */
  who(dna, arch) {
    const key = dna.id || dna.seed; let v = this.cast.get(key);
    if (!v) { v = { V: throat(dna, arch), syl: [], dna }; this.cast.set(key, v); }
    return v;
  }
  _take(v, i) { // rendered on the spot: well under a millisecond or two
    i %= 6; if (v.syl[i]) return v.syl[i];
    const g = syllable(SR, v.V, i); let r; do r = g.next(); while (!r.done);
    const b = new AudioBuffer({ length: r.value.length, numberOfChannels: 1, sampleRate: SR }); b.copyToChannel(r.value, 0); return (v.syl[i] = b);
  }
  _say(v, s, t, gain, { pan = 0, lp = 0, to, energy = 1 } = {}) {
    const M = this.S.mix, tired = clamp((0.55 - energy) / 0.45, 0, 1), rate = 2 ** ((step(Math.max(-4, v.V.deg + s.deg)) - step(v.V.deg)) / 12) * this.S.sag * (1 - tired * 0.06);
    const b = this._take(v, Math.max(0, s.v ?? 0) + (s.big ? 1 : 0)), dur = b.duration / rate;
    const h = M.play(b, { t, rate, gain: gain * s.gain * (1 - tired * 0.3), pan, lp: lp || (tired ? 4200 - tired * 2200 : 0), to: to || M.voice, slide: s.slide - tired * 1.4, dur: dur * Math.min(1, s.len), rel: 0.05, pri: 4 });
    this.until = Math.max(this.until, t + dur); return h;
  }

  /** The conversation panel is writing `line`, and has got as far as character n. */
  follow(dna, arch, line, n, o) {
    const now = this.S.ctx.currentTime;
    if (this.line?.text !== line || this.line.dna !== dna) { this.hush(); const v = this.who(dna, arch); this.line = { text: line, dna, v, syl: score(line, v.V, o.mood), i: 0, next: 0 }; }
    const L = this.line, gap = 1 / (L.v.V.pace * (0.72 + 0.28 * (o.energy ?? 1)));
    let s = null; while (L.i < L.syl.length && L.syl[L.i].at < n) { const c = L.syl[L.i]; if (now >= L.next - 0.03 && (!s || c.big)) s = c; L.i++; if (now < L.next - 0.03) break; }
    if (s) { L.last = this._say(L.v, s, now + 0.01, 0.5, o); L.next = now + gap * (s.big ? 1.1 : 0.92) * s.len; }
  }
  /** A few syllables without a line to read: a greeting across the plaza, someone waking. */
  mumble(dna, arch, n, gain, o = {}) {
    const v = this.who(dna, arch), t0 = Math.max(this.S.ctx.currentTime + 0.05, o.t || 0), r = makeRng((performance.now() | 0) + v.V.seed); let t = t0;
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 1, big = i === 0 || r.next() < 0.35, s = { deg: Math.round((1 - u) * 1.6 * v.V.sway + (big ? 0.8 : 0) - (i === n - 1 ? 0.8 : 0) + (o.ask && i === n - 1 ? 3 : 0)), gain: big ? 1 : 0.8, len: i === n - 1 ? 1.2 : 1, slide: i === n - 1 ? (o.ask ? 2 : -1) : -0.2, v: r.int(0, 4), big }; const h = this._say(v, s, t, gain, o); if (h) this.phrase.push(h); t += (1 / v.V.pace) * r.range(0.85, 1.3); }
  }
  /** The rest of the line was shown at once: whoever was speaking stops. */
  hush() { const now = this.S.ctx?.currentTime ?? 0; for (const h of this.phrase) if (h.end > now) h.stop(0.03); this.phrase.length = 0; if (this.line) this.line.i = 1e9; }
  get speaking() { return this.S.ctx && this.S.ctx.currentTime < this.until + 0.25; }
}
