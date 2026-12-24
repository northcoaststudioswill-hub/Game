/**
 * Arrangements: which instruments play which part of which tune, when.
 *
 * arrange() turns a tune, its chords and a list of parts into timed notes, with a performer's timing: the
 * phrase leans forward in the middle and eases at its ends, notes are never quite together or equally
 * loud. Every performance is seeded afresh, so no two are the same recording.
 *
 * CUES are generators of sections. A section is { ev, len }, { rest: seconds }, or the end. State is read
 * when a section is asked for, so long cues (the rescue, the lamp run, the vigil) change as they go.
 */
import { clamp, makeRng } from './dsp.js';
import { bassOf, CHAPTER, chords, COUNTER, HURRY, midi, MINOR, ROUND, SPRING, THEME, tune, UNSENT, VIGIL, voices } from './score.js';

/**
 * o: { t: tune text, c: chord text, meter, bpm, parts, seed, rit: how much the end eases, shape, counter }
 * part: { k, i: instrument, v: loudness 0..1, oct, p: pan, L: layer, from, to: bars }
 *   mel     the tune (skip: pitch classes whose tines are broken: the pin clicks and nothing sounds)
 *   counter the second line      pad    inner voices held, common notes tied (n: which voices)
 *   block   chords struck        chop   chords on the given beats        bass   on: beats
 *   arp     the chord unrolled   fill   a few notes up the chord where the tune rests
 *   drone   fixed notes          hit    percussion on given beats        notes  written out
 */
export function arrange(o) {
  const { meter = 3, bpm, parts, seed = 1, rit = 0.12, loose = 1 } = o, r = makeRng(seed * 2654435 + 11), mel = o.t ? tune(o.t, meter) : [], C = chords(o.c, meter),
    // a tune that is only played an octave down needs the inner parts out of its way, and fewer of them
    tunes = parts.filter((p) => p.k === 'mel'), low = tunes.length > 0 && tunes.every((p) => p.oct === -1), V = voices(C, low ? mel.map((n) => ({ ...n, m: n.m - 12 })) : mel, o.lead || (low ? { n: 2, lo: 50, hi: 66 } : undefined)), bars = Math.round((C[C.length - 1].b + C[C.length - 1].d) / meter);
  // tempo: seconds at every quarter of a beat
  const Q = 4, N = bars * meter * Q, clock = new Float64Array(N + 1);
  for (let q = 0; q < N; q++) { const bar = q / (Q * meter), ph = (bar % 4) / 4, last = bars - bar; let k = 1 - 0.035 * Math.sin(ph * Math.PI) * loose + 0.04 * loose * Math.max(0, ph - 0.8) * 5 * 0.5; if (last < 1.4) k += rit * (1.4 - last) / 1.4; clock[q + 1] = clock[q] + (60 / bpm / Q) * k * (o.slow ? 1 + o.slow * bar / bars : 1); }
  const at = (b) => { const q = clamp(b * Q, 0, N), i = Math.min(N - 1, q | 0); return clock[i] + (clock[i + 1] - clock[i]) * (q - i); };
  const ev = [], put = (p, b, d, m, v, extra) => {
    const bar = b / meter; if (bar < (p.from ?? 0) - 1e-6 || bar >= (p.to ?? 99) - 1e-6) return;
    const t = at(b), j = loose * (p.tight ? 0.002 : 0.007);
    ev.push({ t: Math.max(0, t + r.gauss() * j + (extra?.lag || 0)), d: Math.max(0.05, at(b + d) - t), i: p.i, m: m + 12 * (p.oct || 0), v: v * (p.v ?? 0.5) * (1 + r.gauss() * 0.05 * loose), p: p.p || 0, L: p.L, lp: p.lp, att: p.att, rel: p.rel, k: p.k });
  };
  const beat = (b) => (Math.abs(b % meter) < 0.01 ? 1 : 0.86), arc = (b) => 0.86 + 0.16 * Math.sin((((b / meter) % 8) / 8) * Math.PI);
  for (const p of parts) {
    if (p.k === 'mel' || p.k === 'counter') {
      const line = p.k === 'mel' ? mel : tune(o.counter, meter);
      for (const n of line) {
        if (p.skip?.includes(n.m % 12)) { put({ ...p, i: 'tick', oct: 0, v: (p.v ?? 0.5) * 0.35 }, n.b, 0.1, 60, 0.8); continue; }
        if (p.thin && r.next() < p.thin && n.b % meter) continue;
        put(p, n.b, n.d * (p.leg ?? 1.02), n.m, beat(n.b) * arc(n.b) * (0.9 + (n.m - 74) * 0.008));
        if (p.echo && n.d >= 2) put({ ...p, v: (p.v ?? 0.5) * 0.4, p: -(p.p || 0.3) }, n.b + 1, 0.9, n.m + 12, 0.8);
      }
    } else if (p.k === 'pad') {
      const open = new Map(); // a note both chords share is held through
      C.forEach((c, i) => { const now = V[i].filter((_, k) => !p.n || p.n.includes(k)); for (const [m, s] of [...open]) if (!now.includes(m)) { put(p, s, c.b - s, m, 0.9 * arc(s)); open.delete(m); } for (const m of now) if (!open.has(m)) open.set(m, c.b); });
      for (const [m, s] of open) put(p, s, bars * meter - s, m, 0.9 * arc(s));
    } else if (p.k === 'block') C.forEach((c, i) => V[i].forEach((m, k) => (!p.n || p.n.includes(k)) && put(p, c.b, c.d * (p.leg ?? 1), m, 0.85 * arc(c.b), { lag: k * (p.roll ?? 0.012) })));
    else if (p.k === 'chop') for (let b = 0; b < bars * meter - 0.01; b += meter) for (const q of p.on) { const i = C.findLastIndex((c) => c.b <= b + q + 1e-6); if (p.thin && r.next() < p.thin) continue; V[i].forEach((m, k) => (!p.n || p.n.includes(k)) && put(p, b + q, p.len ?? 0.6, m, (q ? 0.7 : 0.85) * arc(b), { lag: k * 0.006 })); }
    else if (p.k === 'bass') {
      let i = -1; for (let b = 0; b < bars * meter - 0.01; b += meter) for (const q of p.on || [0]) { const j = C.findLastIndex((c) => c.b <= b + q + 1e-6), c = C[j]; if (p.on && p.on.length > 1 && q && j === i && p.alt) { put(p, b + q, p.len ?? 1, bassOf(c) + (c.pcs.includes((c.bass + 7) % 12) ? (bassOf(c) > 44 ? -5 : 7) : 0), 0.75); continue; } i = j; put(p, b + q, p.len ?? Math.min(c.d, meter - q), bassOf(c), beat(b + q)); }
      if (!p.on || p.on.length === 1) for (const c of C) if (c.b % meter > 0.01) put(p, c.b, c.d, bassOf(c), 0.85); // chords that change inside the bar
    } else if (p.k === 'arp') {
      const div = p.div ?? 0.5, pat = p.pat || [0, 1, 2, 3, 2, 1];
      for (let b = p.off || 0; b < bars * meter - 0.01; b += div) { const c = C.findLastIndex((x) => x.b <= b + 1e-6), set = [bassOf(C[c]) + 12, ...V[c]].sort((a, z) => a - z), k = pat[Math.round((b % meter) / div) % pat.length]; if (k < 0 || (p.thin && r.next() < p.thin)) continue; put(p, b, p.len ?? div * 1.6, set[k % set.length] + 12 * Math.floor(k / set.length), (b % meter < 0.01 ? 0.95 : b % 1 < 0.01 ? 0.8 : 0.66) * arc(b)); }
    } else if (p.k === 'fill') for (const bar of p.bars) { const c = C.findLastIndex((x) => x.b <= bar * meter + 1e-6), set = [...V[c], V[c][0] + 12, V[c][1] + 12]; (p.at || [1, 1.5, 2, 2.5]).forEach((q, k) => put(p, bar * meter + q, 0.9, set[(k + 1) % 5], 0.7 + 0.08 * k)); }
    else if (p.k === 'drone') for (const m of p.m) put({ ...p, p: (p.p || 0) + (m % 2 ? 0.2 : -0.2) }, p.b ?? 0, p.d ?? bars * meter, m, 0.9);
    else if (p.k === 'hit') for (let bar = 0; bar < bars; bar++) for (const q of p.on) if (!p.every || bar % p.every === (p.ph || 0)) put({ ...p, tight: 1 }, bar * meter + q, 0.2, 60 + (p.tune || 0), (q ? 0.75 : 1) * (0.85 + r.next() * 0.2));
    else if (p.k === 'notes') for (const [b, m, d, v = 1] of p.list) put(p, b, d, typeof m === 'string' ? midi(m) : m, v);
  }
  ev.sort((a, b) => a.t - b.t);
  return { ev, len: clock[N], mel, C, V };
}

/* ------------------------------------------------------------ the theme, in the plaza */

/** The missing D: who supplies it, if anyone. */
const answer = (K, inst, v = 0.5) => (K.answer ? [{ k: 'notes', i: inst, v, list: [[21, K.answer[0], 3], [21.02, K.answer[1], 3, 0.8]] }] : []);
/** Broken tines, more of them as the reserve falls: F first, then B flat, then the high D. */
export const broken = (R) => (R > 0.46 ? [] : R > 0.36 ? [5] : R > 0.24 ? [5, 10] : [5, 10, 0]);

/** Parts for a chapter at an hour. sect: A, B or Z (the last A, with its empty bar). */
function dress(ch, tod, sect, r, R) {
  const K = CHAPTER[ch], alt = r.next() < 0.5, ans = (i, v) => (sect === 'Z' ? answer(K, i, v) : []);
  const box = (v = 0.52, x) => ({ k: 'mel', i: 'mbox', v, p: 0.12, ...x }), P = (v = 0.6, x) => ({ k: 'mel', i: 'piano', v, p: -0.05, ...x });
  const str = (v = 0.3, x) => ({ k: 'pad', i: 'strings', v, p: -0.15, ...x });
  if (tod === 'night' && ch !== 5) return [{ k: 'mel', i: ch === 4 || ch === 6 ? 'piano' : 'celesta', v: 0.4, thin: 0.15, p: 0.1 }, { k: 'pad', i: 'glass', v: 0.24, n: [1, 2], p: 0.2 }, { k: 'bass', i: 'piano', v: 0.34 }, ...ans('piano', 0.36)];
  switch (ch) {
    case 1: return tod === 'morning'
      ? [box(0.55), { k: 'bass', i: 'pluck', v: 0.5, p: -0.2 }, alt ? { k: 'chop', i: 'pluck', v: 0.26, on: [1, 2], p: -0.3 } : { k: 'arp', i: 'pluck', v: 0.28, pat: [-1, 1, 2, 3, 2, 1], p: -0.3 }, { k: 'fill', i: 'celesta', v: 0.32, bars: sect === 'A' ? [3, 7] : [3], oct: 1, p: 0.35 }, ...(sect !== 'A' ? [str(0.2)] : []), ...ans('piano', 0.55)]
      : tod === 'evening'
        ? [{ k: 'mel', i: 'celesta', v: 0.5, p: 0.1 }, str(0.28), { k: 'bass', i: 'piano', v: 0.42 }, { k: 'arp', i: 'piano', v: 0.24, pat: [-1, 1, 2, 3, 2, 1], p: -0.15 }, ...ans('piano', 0.5)]
        : [P(0.62), { k: 'arp', i: 'pluck', v: 0.32, pat: [0, 1, 2, 3, 2, 1], p: -0.28 }, { k: 'bass', i: 'pluck', v: 0.42, p: -0.1 }, str(0.2, { n: [0, 1] }), ...(sect === 'B' ? [{ k: 'counter', i: 'strings', v: 0.4, p: 0.2 }] : [{ k: 'fill', i: 'mbox', v: 0.3, bars: [7], oct: 1, p: 0.3 }]), ...ans('strings', 0.5)];
    case 2: return tod === 'evening'
      ? [box(0.48), { k: 'pad', i: 'harm', v: 0.24, p: -0.1 }, { k: 'bass', i: 'pluck', v: 0.42 }, ...ans('harm', 0.35)]
      : [P(0.6), { k: 'arp', i: 'pluck', v: 0.3, pat: alt ? [0, 2, 1, 3, 2, 1] : [0, 1, 3, 2, 1, 2], p: -0.25 }, { k: 'bass', i: 'piano', v: 0.4 }, { k: 'hit', i: 'knock', v: 0.12, on: [1], every: 2, p: 0.5 }, { k: 'hit', i: 'gear', v: 0.08, on: [2.5], every: 4, ph: 3, p: 0.5 }, ...(sect === 'B' ? [{ k: 'pad', i: 'harm', v: 0.18, p: 0.1 }] : []), { k: 'fill', i: 'celesta', v: 0.26, bars: [7], oct: 1, p: 0.3 }, ...ans('piano', 0.5)];
    case 3: return tod === 'evening'
      ? [{ k: 'mel', i: 'brass', v: 0.52, oct: -1, p: 0.1, lp: 1700 }, { k: 'pad', i: 'harm', v: 0.17, n: [0, 1], p: -0.1 }, { k: 'bass', i: 'pluck', v: 0.4 }, ...ans('piano', 0.45)]
      : [P(0.56, { oct: sect === 'B' ? 0 : -1 }), str(0.26, { n: [0, 1] }), { k: 'bass', i: 'pluck', v: 0.42, p: -0.15 }, { k: 'chop', i: 'piano', v: 0.2, on: [1, 2], thin: 0.12, p: 0.15 }, ...ans('piano', 0.45)];
    case 4: return tod === 'evening'
      ? [{ k: 'mel', i: 'celesta', v: 0.44, p: 0.1 }, { k: 'pad', i: 'choir', v: 0.24 }, { k: 'bass', i: 'strings', v: 0.3, p: -0.1 }, ...ans('piano', 0.4)]
      : [box(0.58), str(0.22), { k: 'bass', i: 'piano', v: 0.4 }, ...(sect === 'B' ? [{ k: 'mel', i: 'strings', v: 0.26, oct: -1, p: -0.2 }] : [{ k: 'arp', i: 'piano', v: 0.2, pat: [-1, -1, 1, 2, 3, 2], p: -0.15 }]), ...ans('piano', 0.42)];
    case 5: return [box(tod === 'night' ? 0.34 : 0.42, { skip: broken(R), thin: 0.06 }), { k: 'drone', i: tod === 'evening' ? 'choir' : 'glass', v: 0.16, m: tod === 'evening' ? [50, 57] : [62, 69] }, ...(alt ? [{ k: 'notes', i: 'piano', v: 0.32, list: [[0, 'D2', 3], [12, 'D3', 3, 0.8]] }] : [{ k: 'notes', i: 'strings', v: 0.2, list: [[6, 'Bb2', 6], [12, 'A2', 6]] }])];
    default: return tod === 'evening'
      ? [{ k: 'mel', i: 'choir', v: 0.6, oct: -1, p: 0.05 }, { k: 'pad', i: 'harm', v: 0.18, p: -0.1 }, { k: 'bass', i: 'strings', v: 0.3 }, ...ans('piano', 0.45)]
      : [P(0.64), { k: 'block', i: 'piano', v: 0.31, roll: 0.03, p: -0.12 }, { k: 'bass', i: 'piano', v: 0.42 }, str(0.18, { n: [0, 1] }), ...(sect !== 'A' ? [{ k: 'mel', i: 'brass', v: 0.2, oct: -1, p: 0.2, lp: 1200 }] : []), ...ans('brass', 0.32)];
  }
}
export const partOfDay = (h) => (h < 5.5 || h >= 21 ? 'night' : h < 10.5 ? 'morning' : h < 17 ? 'day' : 'evening');
const pace = { morning: 1, day: 0.97, evening: 0.88, night: 0.78 };

/** One eight-bar section of the theme as a chapter plays it. */
export function theme(ch, sect, { tod = 'morning', R = 1, seed = 1, parts, bpm, rit = 0.12, ...o } = {}) {
  const K = CHAPTER[ch], r = makeRng(seed * 97 + 5);
  return arrange({ t: K.t[sect], c: (sect === 'Z' ? K.Z : null) || K[sect === 'Z' ? 'A' : sect], bpm: bpm || K.bpm * pace[tod], counter: COUNTER[sect === 'Z' ? 'A' : sect], parts: parts || dress(ch, tod, sect, r, R), seed, rit: sect === 'Z' ? 0.3 : rit, ...o });
}
/** Only the winding-up: the first two bars, left in the air. */
const motif = (ch, tod, seed, inst) => { const minor = ch === 4 || ch === 5; return arrange({ t: minor ? 'D5:1 A5:2 | Bb5:1 A5:2' : 'D5:1 A5:2 | B5:1 A5:2', c: minor ? 'D5 | Bbmaj7' : 'D | Bm7', bpm: CHAPTER[ch].bpm * 0.8, seed, rit: 0.4, parts: [{ k: 'mel', i: inst, v: 0.4 }, { k: 'bass', i: 'piano', v: 0.3 }] }); };

/* ------------------------------------------------------------ cues */

const at = (S, k, d) => (S && S[k] !== undefined ? S[k] : d);
/** The long silence between visits, in seconds. */
export const silence = (R, r) => 40 + 60 * r + (1 - R) * (70 + 90 * r);

export const CUES = {
  /** A visit: the theme comes by for a phrase or three and goes away again. */
  world: { need: (s) => ({ 1: ['mbox', 'pluck', 'piano', 'celesta', 'strings'], 2: ['piano', 'pluck', 'mbox', 'harm', 'celesta', 'knock', 'gear'], 3: ['piano', 'pluck', 'strings', 'harm', 'brass'], 4: ['mbox', 'strings', 'piano', 'celesta', 'choir'], 5: ['mbox', 'glass', 'piano', 'tick', 'strings', 'choir'], 6: ['piano', 'strings', 'brass', 'choir', 'harm'] }[s.ch].concat(partOfDay(s.hour) === 'night' ? ['glass', 'celesta'] : [])),
    *play(s) {
      const { ch, R, seed } = s, tod = partOfDay(s.hour), r = makeRng(seed * 131 + ch), roll = r.next(), o = (k) => ({ tod, R, seed: seed * 7 + k });
      if ((ch <= 2 && tod === 'morning' && roll < 0.3) || (ch === 3 && tod === 'morning' && roll < 0.12)) { yield* round(s, ch === 1 ? ['A', 'B', 'A'] : ['A', 'B'], o(9).seed); return; }
      if (tod === 'night') { yield theme(ch, 'A', { ...o(1), rit: 0.3 }); if (roll < 0.4 && ch !== 5) { yield { rest: 4 + r.next() * 5 }; yield theme(ch, 'Z', o(2)); } return; }
      if (ch === 5) { if (roll < 0.35) { yield motif(ch, tod, seed, 'mbox'); return; } yield theme(ch, 'A', { ...o(1), rit: 0.5 }); if (roll > 0.7) { yield { rest: 7 + r.next() * 6 }; yield theme(ch, 'Z', { ...o(2), slow: 0.35 }); } return; }
      const form = roll < 0.22 ? 'A' : roll < 0.5 ? 'BZ' : roll < 0.8 ? 'AZ' : 'ABZ';
      for (let i = 0; i < form.length; i++) { yield theme(ch, form[i], o(i + 1)); if (i < form.length - 1 && r.next() < 0.3) yield { rest: 1.2 }; }
    } },

  title: { need: () => ['piano', 'mbox', 'glass', 'strings', 'celesta'],
    *play(s) {
      // a dark theatre: the box is found, wound, and after a while the strings remember it
      for (let n = 0; ; n++) {
        const seed = s.seed + n * 11, m = 74;
        yield arrange({ t: THEME.A, c: CHAPTER[1].A, bpm: m, seed, rit: 0.25, parts: [{ k: 'mel', i: n % 2 ? 'piano' : 'mbox', v: 0.5, p: 0.1 }, { k: 'pad', i: 'glass', v: 0.2, n: [1, 2] }, { k: 'bass', i: 'piano', v: 0.38 }] });
        yield arrange({ t: THEME.B, c: CHAPTER[2].B, bpm: m, seed: seed + 1, counter: COUNTER.B, parts: [{ k: 'mel', i: 'piano', v: 0.58 }, { k: 'arp', i: 'piano', v: 0.24, pat: [-1, 1, 2, 3, 2, 1], p: -0.2 }, { k: 'pad', i: 'strings', v: 0.26 }, { k: 'bass', i: 'piano', v: 0.42 }] });
        yield arrange({ t: THEME.Z, c: CHAPTER[6].Z, bpm: m * 0.96, seed: seed + 2, rit: 0.4, counter: COUNTER.A, parts: [{ k: 'mel', i: 'mbox', v: 0.52, p: 0.1 }, { k: 'pad', i: 'strings', v: 0.3 }, { k: 'counter', i: 'strings', v: 0.3, p: 0.2 }, { k: 'bass', i: 'piano', v: 0.4 }, ...answer(CHAPTER[1], 'piano', 0.5)] });
        yield { rest: 14 };
        yield arrange({ t: UNSENT.B, c: UNSENT.cB, bpm: 62, seed: seed + 3, rit: 0.35, parts: [{ k: 'mel', i: 'celesta', v: 0.38 }, { k: 'pad', i: 'glass', v: 0.18, n: [0, 2] }, { k: 'bass', i: 'piano', v: 0.32 }] });
        yield { rest: 22 };
      }
    } },

  /** Over black: two bars, and the number on the dial. A new chapter gets the whole first phrase half. */
  card: { need: (s) => ['piano', s.ch === 5 ? 'mbox' : s.ch === 6 ? 'choir' : 'strings', 'mbox', 'celesta'],
    *play(s) {
      const K = CHAPTER[s.ch], minor = K.t === MINOR, T = K.t.A.split('|'), H = K.A.split('|'), n = s.chapterDay ? 4 : 2, pad = s.ch === 6 ? 'choir' : 'strings';
      yield arrange({ t: T.slice(0, n).join('|').replace(/\s$/, ''), c: H.slice(0, n).join('|'), bpm: K.bpm * 0.86, seed: s.seed, rit: 0.45, parts: [{ k: 'mel', i: s.ch % 2 ? 'mbox' : 'piano', v: 0.55, skip: s.ch === 5 ? broken(s.R) : null }, ...(s.ch === 5 ? [] : [{ k: 'pad', i: pad, v: s.chapterDay ? 0.3 : 0.2 }]), { k: 'bass', i: 'piano', v: 0.45 }] });
      if (minor || s.ch === 3) return; yield arrange({ c: 'D', bpm: 60, seed: s.seed + 1, parts: [{ k: 'notes', i: 'celesta', v: 0.24, list: [[0.2, 'F#5', 2], [0.7, 'A5', 2, 0.8]] }] });
    } },

  sad: { need: () => ['piano', 'strings', 'glass'],
    *play(s) {
      yield { rest: 1.5 };
      for (let n = 0; ; n++) {
        const part = n % 2 ? 'B' : 'A', K = part === 'A' ? 'cA' : 'cB', seed = s.seed + n;
        yield arrange({ t: UNSENT[part], c: UNSENT[K], bpm: 58, seed, rit: 0.35, parts: [{ k: 'mel', i: 'piano', v: 0.42, oct: n % 4 === 2 ? 1 : 0 }, { k: 'pad', i: n % 3 === 1 ? 'glass' : 'strings', v: n % 3 === 1 ? 0.2 : 0.2, n: [0, 1] }, { k: 'bass', i: 'piano', v: 0.32 }] });
        yield { rest: 6 + n * 3 };
      }
    } },
  warm: { need: () => ['piano', 'pluck', 'celesta', 'strings'],
    *play(s) {
      yield { rest: 1.2 };
      for (let n = 0; ; n++) {
        const K = CHAPTER[s.ch === 6 ? 6 : 2];
        yield arrange({ t: n % 2 ? K.t.A : K.t.B, c: n % 2 ? K.A : K.B, bpm: 74, seed: s.seed + n, rit: 0.25, parts: [{ k: 'mel', i: n % 2 ? 'celesta' : 'piano', v: 0.4 }, { k: 'arp', i: 'pluck', v: 0.22, pat: [0, -1, 2, 1, 3, 2], p: -0.25 }, { k: 'pad', i: 'strings', v: 0.16, n: [0, 1] }] });
        yield { rest: 7 + n * 3 };
      }
    } },

  /** Someone has run down. Layers: base, drive (the cart is close), call (nearly there). */
  rescue: { need: () => ['pluck', 'drum', 'tick', 'piano', 'strings', 'brass'], urgent: true,
    *play(s) {
      for (let n = 0; ; n++) {
        const H = HURRY[n % 3], half = H.slice((n % 2) * 4, (n % 2) * 4 + 4), hold = at(s.live, 'hold', false), low = n % 2 ? [0, 3, 1, 3, 0, 3, 2, 3] : [0, 2, 1, 2, 3, 2, 1, 2];
        const call = [[[0, 'D4', 2], [2, 'A4', 2], [4, 'Bb4', 1.5], [5.5, 'A4', 0.5], [6, 'F4', 2]], [[8, 'G4', 1.5], [9.5, 'F4', 0.5], [10, 'E4', 2], [12, 'A4', 4]]][n % 2];
        yield arrange({ c: half.join('|'), meter: 4, bpm: 138 + 4 * at(s.live, 'urge', 0), seed: s.seed + n, rit: 0, loose: 0.4, lead: { n: 3, lo: 55, hi: 70 }, parts: [
          { k: 'arp', i: 'pluck', v: 0.42, pat: low, p: -0.2, len: 0.45, L: 'base' }, { k: 'bass', i: 'pluck', v: 0.5, on: [0, 2.5], len: 0.8, L: 'base' }, { k: 'hit', i: 'drum', v: 0.42, on: n % 4 === 3 ? [0, 1.5, 3] : [0, 2.5], L: 'base' },
          { k: 'hit', i: 'tick', v: 0.2, on: [0, 1, 2, 3], p: 0.35, L: 'base' }, { k: 'hit', i: 'tick', v: 0.12, on: [0.5, 1.5, 2.5, 3.5], p: -0.35, L: 'drive', tune: -3 },
          { k: 'chop', i: 'strings', v: 0.42, on: n % 2 ? [0, 1.5, 3] : [0, 0.5, 2, 3], len: 0.22, L: 'drive', p: 0.15, att: 0.03, rel: 0.12 }, { k: 'bass', i: 'piano', v: 0.4, on: [0], len: 2, oct: -1, L: 'drive' },
          { k: 'notes', i: 'brass', v: 0.42, list: call.map(([b, m, d]) => [b % 16, m, d]), lp: 1700, L: 'call', p: -0.1 }, ...(hold ? [{ k: 'arp', i: 'piano', v: 0.3, div: 0.25, pat: [0, 1, 2, 3, 4, 5, 6, 7], len: 0.4, p: 0.2, L: 'base' }] : [])] });
      }
    } },
  saved: { need: () => ['strings', 'celesta', 'piano', 'brass'], urgent: true, *play(s) { yield arrange({ t: 'A5:1 B5:.5 C#6:.5 D6:1 | D6:2 r:1', c: 'A7 | D', bpm: 84, seed: s.seed, rit: 0.4, loose: 0.6, parts: [{ k: 'mel', i: 'celesta', v: 0.5 }, { k: 'pad', i: 'strings', v: 0.36 }, { k: 'pad', i: 'brass', v: 0.22, lp: 1500 }, { k: 'bass', i: 'piano', v: 0.5 }] }); } },
  late: { need: () => ['strings', 'piano'], urgent: true, *play(s) { yield arrange({ t: 'F4:1 E4:1 D4:1 | D4:2 r:1', c: 'Gm | D5', bpm: 58, seed: s.seed, rit: 0.5, parts: [{ k: 'mel', i: 'piano', v: 0.42 }, { k: 'pad', i: 'strings', v: 0.26, n: [0, 1] }, { k: 'bass', i: 'piano', v: 0.4 }] }); } },

  /** The lamp round: every lamp that catches brings another player in. Layers l0..l5. */
  lamp: { need: () => ['pluck', 'mbox', 'piano', 'strings', 'celesta', 'brass', 'tick', 'knock'], urgent: true,
    *play(s) {
      const F = ['A', 'A', 'B', 'A', 'B', 'B'];
      for (let n = 0; ; n++) {
        const k = F[n % 6], arp = n % 3 === 1 ? [0, 1, 2, 3, 2, 1] : n % 3 === 2 ? [0, 2, 1, 3, 1, 2] : [0, 1, 2, 0, 2, 3];
        yield arrange({ t: ROUND[k], c: ROUND['c' + k], bpm: 164, seed: s.seed + n, rit: 0, loose: 0.5, parts: [
          { k: 'bass', i: 'pluck', v: 0.5, on: [0, 1.5], alt: 1, len: 1, L: 'l0' }, { k: 'arp', i: 'pluck', v: 0.26, pat: arp, p: -0.3, L: 'l0' }, { k: 'hit', i: 'tick', v: 0.13, on: [0, 1.5], p: 0.3, L: 'l0' },
          { k: 'mel', i: n % 4 === 3 ? 'piano' : 'mbox', v: 0.5, p: 0.1, L: 'l1' }, { k: 'hit', i: 'knock', v: 0.2, on: [1, 2.5], p: -0.4, L: 'l2' }, { k: 'pad', i: 'strings', v: 0.26, L: 'l3' }, { k: 'mel', i: 'celesta', v: 0.24, oct: 1, p: 0.4, L: 'l4' }, { k: 'mel', i: 'brass', v: 0.28, oct: -1, lp: 1500, p: -0.15, L: 'l5' }] });
      }
    } },
  /** Over the roofs, and going well (move/): the courier's own round, a part at a time as she finds her stride. */
  run: { need: () => ['pluck', 'mbox', 'celesta', 'strings', 'tick', 'knock'],
    *play(s) {
      const F = ['A', 'A', 'B', 'A', 'B', 'A'];
      for (let n = 0; ; n++) {
        const k = F[n % 6], late = s.R < 0.3; // late on there are fewer to play it
        yield arrange({ t: ROUND[k], c: ROUND['c' + k], bpm: 156, seed: s.seed + n, rit: 0, loose: 0.4, parts: [
          { k: 'bass', i: 'pluck', v: 0.42, on: [0, 1.5], alt: 1, len: 1, L: 'r0' }, { k: 'arp', i: 'pluck', v: 0.2, pat: [[-1, 1, 2, -1, 3, 2], [0, 2, 1, 3, 1, 2]][n % 2], p: -0.3, L: 'r0' }, { k: 'hit', i: 'tick', v: 0.1, on: [0, 1.5], p: 0.3, L: 'r0' },
          { k: 'mel', i: 'mbox', v: 0.42, p: 0.1, L: 'r1' }, { k: 'hit', i: 'knock', v: 0.14, on: [1, 2.5], p: -0.4, L: 'r1' }, ...(late ? [] : [{ k: 'pad', i: 'strings', v: 0.2, L: 'r2' }]), { k: 'mel', i: 'celesta', v: 0.2, oct: 1, p: 0.4, L: 'r2' }] });
      }
    } },
  lamped: { need: () => ['pluck', 'mbox', 'strings', 'celesta'], urgent: true, *play(s) { yield arrange({ t: 'E5:1 F#5:.5 G5:.5 F#5:.5 E5:.5 | D5:1 A5:.5 D6:1.5', c: 'Em:1.5 A7:1.5 | D', bpm: 150, seed: s.seed, rit: 0.5, parts: [{ k: 'mel', i: 'mbox', v: 0.55 }, { k: 'mel', i: 'celesta', v: 0.3, oct: 1 }, { k: 'pad', i: 'strings', v: 0.34 }, { k: 'bass', i: 'pluck', v: 0.5, on: [0, 1.5] }] }); } },

  /** Every tenth day at noon: the plaza stands in a ring. Horns, bells and a slow drum. */
  winding: { need: () => ['brass', 'strings', 'drum', 'harm', 'choir'],
    *play(s) {
      const ch = s.ch, K = CHAPTER[ch], big = s.R > 0.45;
      yield { rest: 10 };
      yield arrange({ t: K.t.A, c: K.A, bpm: 66, seed: s.seed, rit: 0.2, parts: [{ k: 'mel', i: 'brass', v: 0.4, oct: -1, lp: 1700 }, { k: 'pad', i: 'harm', v: 0.24 }, { k: 'bass', i: 'strings', v: 0.36 }, { k: 'hit', i: 'drum', v: 0.3, on: [0] }] });
      if (big) yield arrange({ t: K.t.Z, c: K.Z || K.A, bpm: 64, seed: s.seed + 1, rit: 0.35, parts: [{ k: 'mel', i: 'choir', v: 0.42, oct: -1 }, { k: 'mel', i: 'brass', v: 0.24, oct: -1, lp: 1300 }, { k: 'pad', i: 'strings', v: 0.32 }, { k: 'bass', i: 'strings', v: 0.38 }, { k: 'hit', i: 'drum', v: 0.32, on: [0, 2] }, ...answer(K, 'brass', 0.4)] });
    } },

  /** Halfway: lanterns. The same tune with its fourth raised, so that nothing pulls downward. */
  lantern: { need: () => ['celesta', 'glass', 'choir', 'pluck', 'piano', 'mbox'],
    *play(s) {
      const up = (t) => t.replace(/G5/g, 'G#5');
      for (let n = 0; ; n++) {
        yield arrange({ t: up(THEME.A), c: 'D | D | E7/D | D | Bm7 | A/C# | E7/D:2 A:1 | D', bpm: 68, seed: s.seed + n * 3, rit: 0.25, parts: [{ k: 'mel', i: n % 2 ? 'mbox' : 'celesta', v: 0.44, echo: 1 }, { k: 'pad', i: 'choir', v: 0.24 }, { k: 'arp', i: 'pluck', v: 0.22, pat: [0, 1, 2, 3, 4, 3], p: -0.25 }] });
        yield arrange({ t: up(THEME.B), c: 'Bm | F#m7 | E7/G# | E | A | D | E7 | A', bpm: 68, seed: s.seed + n * 3 + 1, rit: 0.2, parts: [{ k: 'mel', i: 'choir', v: 0.36, oct: -1 }, { k: 'arp', i: 'celesta', v: 0.2, pat: [0, 1, 2, 3, 4, 5], p: 0.25 }, { k: 'pad', i: 'glass', v: 0.2, n: [1, 2] }, { k: 'bass', i: 'piano', v: 0.36 }] });
        yield { rest: 9 + n * 5 };
      }
    } },

  /** The last evening. A hymn, a chord to every note, for throats that were never meant to sing. */
  vigil: { need: () => ['choir', 'harm', 'piano', 'strings', 'mbox'],
    *play(s) {
      for (let n = 0; ; n++) {
        const seed = s.seed + n * 5, bpm = 54, lead = { n: 2, lo: 52, hi: 69 };
        const hymn = (k, x) => arrange({ t: THEME[k].replace(/([A-G]#?)(\d)/g, (_, a, o) => a + (o - 1)), c: VIGIL[k], bpm, seed: seed + x, rit: 0.4, lead: { n: 2, lo: 50, hi: 66 }, parts: x === 0 && n % 2 === 0 ? [{ k: 'mel', i: 'harm', v: 0.3 }, { k: 'pad', i: 'harm', v: 0.24 }, { k: 'bass', i: 'harm', v: 0.3 }] : [{ k: 'mel', i: 'choir', v: 0.46, p: 0.15 }, { k: 'pad', i: 'choir', v: 0.32, p: -0.2 }, { k: 'bass', i: 'choir', v: 0.36, p: -0.05 }, { k: 'pad', i: 'harm', v: 0.12 }, ...(k === 'Z' ? [{ k: 'notes', i: 'piano', v: 0.4, list: [[21, 'D3', 3], [21, 'D2', 3]] }] : [])] });
        yield hymn('A', 0); yield { rest: 3 }; yield hymn('A', 1); yield hymn('B', 2); yield hymn('Z', 3); yield { rest: 16 };
        yield arrange({ t: THEME.A, c: CHAPTER[6].A, bpm: 52, seed: seed + 4, rit: 0.5, parts: [{ k: 'mel', i: 'mbox', v: 0.36 }, { k: 'bass', i: 'piano', v: 0.3 }], lead }); yield { rest: 24 };
      }
    } },

  /** In the tavern, once the music box is back: heard through the air, from where it stands. */
  tavern: { need: () => ['mbox', 'pluck', 'harm', 'knock'], source: true,
    *play(s) {
      for (let n = 0; ; n++) {
        const wal = (t, c, x, bpm, extra = []) => arrange({ t, c, bpm, seed: s.seed + n * 7 + x, rit: 0.08, loose: 1.2, parts: [{ k: 'mel', i: 'mbox', v: 0.6, skip: broken(s.R) }, { k: 'bass', i: 'pluck', v: 0.5 }, { k: 'chop', i: x % 2 ? 'harm' : 'pluck', v: x % 2 ? 0.16 : 0.26, on: [1, 2], len: 0.5 }, ...extra] });
        yield wal(SPRING.A, SPRING.cA, 0, 146); yield wal(SPRING.B, SPRING.cB, 1, 146); yield wal(SPRING.A, SPRING.cA, 2, 148, [{ k: 'hit', i: 'knock', v: 0.16, on: [1, 2] }]); if (n % 2 === 0) { yield wal(SPRING.B, SPRING.cB, 3, 148); yield wal(SPRING.A, SPRING.cA, 5, 138); }
        yield { rest: 14 };
        yield wal(THEME.A, CHAPTER[1].A, 1, 126); yield wal(THEME.B, CHAPTER[1].B, 2, 126); yield wal(THEME.Z, CHAPTER[1].A, 3, 120, answer(CHAPTER[1], 'harm', 0.3)); yield { rest: 24 };
      }
    } },
  /** One last dance: the theme as a waltz, under a lamp. */
  dance: { need: () => ['mbox', 'pluck', 'harm', 'strings', 'celesta'], source: true, urgent: true,
    *play(s) { const p = (x) => [{ k: 'mel', i: 'mbox', v: 0.58 }, { k: 'bass', i: 'pluck', v: 0.52 }, { k: 'chop', i: 'harm', v: 0.18, on: [1, 2], len: 0.55 }, ...x]; yield arrange({ t: THEME.B, c: CHAPTER[1].B, bpm: 132, seed: s.seed, rit: 0.05, parts: p([]) }); yield arrange({ t: THEME.Z, c: CHAPTER[1].A, bpm: 128, seed: s.seed + 1, rit: 0.4, parts: p([{ k: 'pad', i: 'strings', v: 0.2 }, ...answer(CHAPTER[1], 'pluck', 0.55)]) }); } },
};

const round = function* (s, form, seed) {
  for (let i = 0; i < form.length; i++) yield arrange({ t: ROUND[form[i]], c: ROUND['c' + form[i]], bpm: 138, seed: seed + i, rit: i === form.length - 1 ? 0.35 : 0.05, parts: [{ k: 'mel', i: i % 2 ? 'mbox' : 'piano', v: 0.52, p: 0.1 }, { k: 'bass', i: 'pluck', v: 0.46, on: [0, 1.5], alt: 1, len: 1 }, { k: 'arp', i: 'pluck', v: 0.24, pat: [-1, 1, 2, -1, 3, 2], p: -0.3 }, ...(i ? [{ k: 'pad', i: 'strings', v: 0.16, n: [0, 1] }] : [])] });
};

/* ------------------------------------------------------------ endings */

const Z8 = THEME.Z.split('|').slice(0, 7).join('|');
/** By the id the campaign gives the ending (script.js). */
export const ENDINGS = {
  // Many hands: everyone plays, and the tune at last takes the D for itself, at the top
  hands: { need: ['mbox', 'celesta', 'piano', 'strings', 'brass', 'choir', 'pluck', 'drum', 'harm'], *play(seed) {
    const K = CHAPTER[1];
    yield arrange({ t: THEME.A, c: K.A, bpm: 80, seed, parts: [{ k: 'mel', i: 'mbox', v: 0.52 }, { k: 'bass', i: 'piano', v: 0.42 }, { k: 'pad', i: 'strings', v: 0.18, n: [0, 1] }] });
    yield arrange({ t: THEME.B, c: K.B, bpm: 86, seed: seed + 1, counter: COUNTER.B, parts: [{ k: 'mel', i: 'piano', v: 0.6 }, { k: 'arp', i: 'pluck', v: 0.32, pat: [0, 1, 2, 3, 2, 1], p: -0.25 }, { k: 'pad', i: 'strings', v: 0.3 }, { k: 'counter', i: 'brass', v: 0.24, lp: 1500, p: 0.2 }, { k: 'bass', i: 'piano', v: 0.45 }] });
    yield arrange({ t: `${Z8} | D6:3`, c: K.A, bpm: 84, seed: seed + 2, rit: 0.5, counter: COUNTER.A, parts: [{ k: 'mel', i: 'mbox', v: 0.6, p: 0.1 }, { k: 'mel', i: 'celesta', v: 0.3, p: 0.3 }, { k: 'mel', i: 'brass', v: 0.34, oct: -1, lp: 1900, p: -0.2 }, { k: 'mel', i: 'choir', v: 0.26, oct: -1 }, { k: 'pad', i: 'strings', v: 0.36 }, { k: 'arp', i: 'pluck', v: 0.34, pat: [0, 1, 2, 3, 2, 1], p: -0.3 }, { k: 'bass', i: 'piano', v: 0.52 }, { k: 'hit', i: 'drum', v: 0.3, on: [0] }] });
    yield arrange({ t: 'D5:1 A5:2 | B5:1 A5:2 | D6:3', c: 'D | G/D | D', bpm: 66, seed: seed + 3, rit: 0.6, parts: [{ k: 'mel', i: 'mbox', v: 0.44 }, { k: 'pad', i: 'strings', v: 0.24 }, { k: 'bass', i: 'piano', v: 0.4 }] });
  } },
  // A few more days: the tune still can't finish, but the Heartwell does it for it
  days: { need: ['piano', 'mbox', 'strings', 'pluck'], *play(seed) {
    yield arrange({ t: THEME.B, c: CHAPTER[2].B, bpm: 72, seed, parts: [{ k: 'mel', i: 'piano', v: 0.54 }, { k: 'arp', i: 'pluck', v: 0.26, pat: [0, 1, 2, 3, 2, 1], p: -0.2 }, { k: 'pad', i: 'strings', v: 0.22 }] });
    yield arrange({ t: THEME.Z, c: CHAPTER[1].A, bpm: 68, seed: seed + 1, rit: 0.5, parts: [{ k: 'mel', i: 'mbox', v: 0.5 }, { k: 'pad', i: 'strings', v: 0.26 }, { k: 'bass', i: 'piano', v: 0.4 }, { k: 'notes', i: 'strings', v: 0.5, list: [[21, 'D3', 3], [21, 'D2', 3]] }] });
  } },
  // One more, then: the courier's own spring. A solo box, slower and slower; it stops on the E
  spring: { need: ['mbox', 'glass', 'choir'], *play(seed) {
    yield arrange({ t: THEME.A, c: CHAPTER[6].A, bpm: 62, seed, rit: 0.2, slow: 0.2, parts: [{ k: 'mel', i: 'mbox', v: 0.52 }] });
    yield arrange({ t: THEME.Z, c: CHAPTER[6].A, bpm: 50, seed: seed + 1, rit: 1.2, slow: 0.7, parts: [{ k: 'mel', i: 'mbox', v: 0.44 }] });
    yield { rest: 5 }; yield arrange({ c: 'D | D', bpm: 40, seed: seed + 2, parts: [{ k: 'notes', i: 'glass', v: 0.4, list: [[0, 'D5', 6], [1, 'A5', 5, 0.7], [2, 'D6', 4, 0.6]] }, { k: 'notes', i: 'choir', v: 0.24, list: [[2, 'D4', 4]] }] });
  } },
  // Return to sender: nobody asked, so nobody plays it through
  nobody: { need: ['piano', 'tick'], *play(seed) {
    yield arrange({ t: 'D5:1 A5:2 | r:3', c: 'D5 | D5', bpm: 52, seed, parts: [{ k: 'mel', i: 'piano', v: 0.42 }] }); yield { rest: 3 };
    yield arrange({ t: 'D5:1 A5:2 | B5:1 A5:1 F#5:1 | r:3', c: 'D5 | Bm | Bm', bpm: 50, seed: seed + 1, parts: [{ k: 'mel', i: 'piano', v: 0.38 }, { k: 'bass', i: 'piano', v: 0.26 }] }); yield { rest: 4 };
    yield arrange({ t: 'G5:1 F#5:1 E5:1 | r:3', c: 'Em7 | Em7', bpm: 46, seed: seed + 2, rit: 0.6, parts: [{ k: 'mel', i: 'piano', v: 0.34 }] });
  } },
  // The List: in good order. No one leans on anything
  list: { need: ['harm', 'piano', 'tick'], *play(seed) {
    yield arrange({ t: THEME.A, c: CHAPTER[3].A, bpm: 66, seed, loose: 0.1, rit: 0, parts: [{ k: 'mel', i: 'harm', v: 0.32 }, { k: 'pad', i: 'harm', v: 0.24 }, { k: 'bass', i: 'harm', v: 0.3 }, { k: 'hit', i: 'tick', v: 0.12, on: [0, 1, 2] }] });
    yield arrange({ t: THEME.Z, c: CHAPTER[3].A, bpm: 66, seed: seed + 1, loose: 0.1, rit: 0.1, parts: [{ k: 'mel', i: 'piano', v: 0.44 }, { k: 'pad', i: 'harm', v: 0.2, to: 7 }, { k: 'bass', i: 'piano', v: 0.36, to: 7 }, { k: 'notes', i: 'piano', v: 0.4, list: [[21, 'B2', 3]] }] });
  } },
  // The same for everyone: they all slow down together, and stop together, on an open fifth
  shares: { need: ['strings', 'pluck', 'harm', 'mbox', 'choir'], *play(seed) {
    yield arrange({ t: THEME.A, c: CHAPTER[6].A, bpm: 74, seed, slow: 0.25, parts: [{ k: 'mel', i: 'mbox', v: 0.46 }, { k: 'mel', i: 'strings', v: 0.26, oct: -1 }, { k: 'arp', i: 'pluck', v: 0.3, pat: [0, 1, 2, 3, 2, 1] }, { k: 'pad', i: 'harm', v: 0.18 }] });
    yield arrange({ t: `${Z8} | r:3`, c: 'D | G/B | Em7 | A/C# | Bm | F#m | G A | D5', bpm: 58, seed: seed + 1, slow: 1, rit: 0.6, parts: [{ k: 'mel', i: 'mbox', v: 0.42 }, { k: 'mel', i: 'choir', v: 0.26, oct: -1 }, { k: 'arp', i: 'pluck', v: 0.26, pat: [0, 1, 2, 3, 2, 1] }, { k: 'pad', i: 'strings', v: 0.26 }] });
  } },
  // Whoever needs it: warm, plain, and it ends with an amen
  need: { need: ['piano', 'strings', 'choir', 'brass'], *play(seed) {
    yield arrange({ t: THEME.B, c: CHAPTER[6].B, bpm: 64, seed, counter: COUNTER.B, parts: [{ k: 'mel', i: 'piano', v: 0.54 }, { k: 'block', i: 'piano', v: 0.3, roll: 0.03 }, { k: 'bass', i: 'piano', v: 0.4 }, { k: 'counter', i: 'strings', v: 0.36, p: 0.2 }] });
    yield arrange({ t: THEME.Z, c: CHAPTER[6].Z, bpm: 60, seed: seed + 1, rit: 0.6, parts: [{ k: 'mel', i: 'choir', v: 0.4, oct: -1 }, { k: 'mel', i: 'piano', v: 0.36 }, { k: 'pad', i: 'strings', v: 0.34 }, { k: 'bass', i: 'strings', v: 0.36 }, { k: 'notes', i: 'brass', v: 0.34, lp: 1500, list: [[21, 'D4', 3], [21, 'D3', 3]] }] });
  } },
};
