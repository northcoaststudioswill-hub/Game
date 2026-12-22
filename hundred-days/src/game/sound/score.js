/**
 * The score. Everything is in and around D, because the Heartwell hums a low D and the whole city is
 * tuned to it; as the reserve falls the hum goes flat, and the music goes with it (Sound.sag).
 *
 * THE HEARTWELL'S THEME, 3/4, AABA' of eight-bar phrases. The tune winds itself up in leaps (D up to A,
 * then D up to the octave) and runs down again by step, and it stops one note short: the last bar is
 * E, over A7, and then nothing. The D that would finish it isn't the tune's to give. In the good years
 * something else in the city supplies it (the piano, the Heartwell); in the long quiet nobody does;
 * in one ending the tune takes it for itself, an octave up.
 *
 *   A   D A.  | B A F# | G. F# E | C#. E | D A D' | C#'. B A | G F# E | F#..        (then it rests)
 *   B   F# B. | C#' B A | G D'.  | E' D' B | A. B C#' | D'. A | B G E  | C# E A      (winding back up)
 *   A'  as A, but the last bar is empty: the missing D
 *
 * Harmony, bar by bar (each chapter below has its own):
 *   I    The Last Parcel   D  Bm7  G  A | D  A/C#  Em7 A7  D        bright: every bar turns
 *   II   Small Repairs     D  Gmaj7/D  Em7  A | Bm  F#m  G A7  D    a pedal D, someone at a bench
 *   III  Fair Shares       Bm7  Gmaj7  Em  F#m7 | D/F#  F#m  Em7 F#7  Bm   the same tune in the relative
 *                          minor: nothing in it has changed but who it is for. It ends on B, not D.
 *   IV   Halfway           Dm  Bb  Gm  A | Dm  F/C  Gm A7  Dm       the tune itself turns minor
 *   V    The Long Quiet    D5  Bbmaj7  Gm6  A5 | D5  F  Gm6  D5     bare fifths, tines missing
 *   VI   Last Post         D  G/B  Em7  A/C# | Bm  F#m  Em7 A  D    home again, slower, as a hymn;
 *                          it closes G/D to D, an amen
 *   Vigil, a chord to every note, the bass climbing as the tune comes down:
 *       D D/F#. | G A Bm | Em. D A/C# | A. A7/G | D/F# D Bm | A. G D/F# | G D/A A7 | G/D D
 *
 * THE ROUND, 6/8, for the lamp run and brisk mornings: the courier's own tune, mixolydian (C natural).
 * UNSENT, 3/4, for the hard conversations: the theme's first leap upside down (A falling to D), with one
 * borrowed chord, Gm6, where it hurts.
 * THE SLACK SPRING, 3/4 in B minor: what the music box in the tavern knows by heart, besides the theme.
 *
 * Inner parts are not written out: voices() below leads them, choosing for each chord the voicing that
 * moves least, keeps out of the melody's way, and has no parallel fifths or octaves. tools/sound.sh
 * check prints every chord it chose and tests the rules.
 */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = (s) => NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
/** "F#5" to MIDI. */
export const midi = (s) => { const m = /^([A-G][#b]?)(\d)$/.exec(s); return pc(m[1]) + 12 * (+m[2] + 1); };

/** Melody text to [{b, m, d}]: note:beats, bars marked with | (only checked, not needed), r for a rest. */
export function tune(text, meter) {
  const out = []; let b = 0;
  text.split('|').forEach((bar, i) => {
    let n = 0; for (const w of bar.trim().split(/\s+/)) { const [p, d] = w.split(':'), L = +d; if (p !== 'r') out.push({ b: b + n, m: midi(p), d: L, bar: i }); n += L; }
    if (Math.abs(n - meter) > 1e-6) throw new Error(`bar ${i + 1} has ${n} beats: ${bar}`); b += meter;
  });
  return out;
}

const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 5: [0, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], m6: [0, 3, 7, 9], m7b5: [0, 3, 6, 10], add9: [0, 2, 4, 7] };
/** Chord text to [{b, d, root, pcs, bass}]: one or two chords a bar, or chord:beats. */
export function chords(text, meter) {
  const out = []; let b = 0;
  for (const bar of text.split('|')) {
    const w = bar.trim().split(/\s+/); let n = 0;
    w.forEach((s, i) => { const [name, d] = s.split(':'), m = /^([A-G][#b]?)([a-z0-9]*?)(?:\/([A-G][#b]?))?$/.exec(name); if (!m || !QUAL[m[2]]) throw new Error('chord ' + s); const L = d ? +d : w.length === 1 ? meter : meter === 3 ? (i ? 1 : 2) : meter / w.length, r = pc(m[1]); out.push({ name, b: b + n, d: L, root: r, pcs: QUAL[m[2]].map((x) => (r + x) % 12), bass: m[3] ? pc(m[3]) : r, third: QUAL[m[2]][1] }); n += L; });
    if (Math.abs(n - meter) > 1e-6) throw new Error('chord bar ' + bar); b += meter;
  }
  return out;
}

/** The tunes. */
export const THEME = {
  A: 'D5:1 A5:2 | B5:1 A5:1 F#5:1 | G5:1.5 F#5:.5 E5:1 | C#5:2 E5:1 | D5:1 A5:1 D6:1 | C#6:1.5 B5:.5 A5:1 | G5:1 F#5:1 E5:1 | F#5:2 r:1',
  B: 'F#5:1 B5:2 | C#6:1 B5:1 A5:1 | G5:1 D6:2 | E6:1 D6:1 B5:1 | A5:1.5 B5:.5 C#6:1 | D6:2 A5:1 | B5:1 G5:1 E5:1 | C#5:1 E5:1 A5:1',
  Z: 'D5:1 A5:2 | B5:1 A5:1 F#5:1 | G5:1.5 F#5:.5 E5:1 | C#5:2 E5:1 | D5:1 A5:1 D6:1 | C#6:1.5 B5:.5 A5:1 | G5:1 F#5:1 E5:1 | r:3',
};
export const MINOR = { // the tune in D minor: the C is natural on the way down, sharp when it leads home
  A: 'D5:1 A5:2 | Bb5:1 A5:1 F5:1 | G5:1.5 F5:.5 E5:1 | C#5:2 E5:1 | D5:1 A5:1 D6:1 | C6:1.5 Bb5:.5 A5:1 | G5:1 F5:1 E5:1 | F5:2 r:1',
  B: 'F5:1 Bb5:2 | C6:1 Bb5:1 A5:1 | G5:1 D6:2 | E6:1 D6:1 Bb5:1 | A5:1.5 B5:.5 C#6:1 | D6:2 A5:1 | Bb5:1 G5:1 E5:1 | C#5:1 E5:1 A5:1',
  Z: 'D5:1 A5:2 | Bb5:1 A5:1 F5:1 | G5:1.5 F5:.5 E5:1 | C#5:2 E5:1 | D5:1 A5:1 D6:1 | C6:1.5 Bb5:.5 A5:1 | G5:1 F5:1 E5:1 | r:3',
};
/** A second line for the long versions: it moves when the tune holds still. */
const COUNTER = {
  A: 'r:1 F#4:1 E4:1 | D4:2 C#4:1 | B3:2 D4:1 | E4:1 A4:1 G4:1 | F#4:2 G4:1 | A4:3 | B4:2 A4:1 | A4:2 r:1',
  B: 'D4:2 E4:1 | F#4:3 | B4:2 A4:1 | G4:3 | E4:2 G4:1 | F#4:2 A4:1 | G4:2 B4:1 | A4:2 G4:1',
};

/** The six chapters: tempo, mode, and what is under the tune. */
export const CHAPTER = [null,
  { bpm: 96, t: THEME, A: 'D | Bm7 | G | A | D | A/C# | Em7 A7 | D', B: 'Bm | F#m7 | G | Em7 | A7 | D | G | A7', counter: true, answer: ['D4', 'D3'] },
  { bpm: 88, t: THEME, A: 'D | Gmaj7/D | Em7 | A | Bm | F#m | G A7 | D', B: 'Gmaj7 | F#m7 | Em7 | Em7/G | A7 | D/F# | G | A7', counter: false, answer: ['D4', 'D3'] },
  { bpm: 78, t: THEME, A: 'Bm7 | Gmaj7 | Em | F#m7 | D/F# | F#m | Em7 F#7 | Bm', B: 'Bm | F#m | G | Em7 | F#m7 | D | G | F#m7', counter: false, answer: ['B3', 'B2'] },
  { bpm: 72, t: MINOR, A: 'Dm | Bbmaj7 | Gm | A | Dm | F/C | Gm A7 | Dm', B: 'Bb | F | Gm | Em7b5 | A7 | Dm | Gm:1 Em7b5:2 | A7', counter: false, answer: ['D4', 'D3'] },
  { bpm: 58, t: MINOR, A: 'D5 | Bbmaj7 | Gm6 | A5 | D5 | F | Gm6 | D5', B: 'Bb | F | Gm | Em7b5 | A5 | D5 | Gm6 | A5', counter: false, answer: null },
  { bpm: 66, t: THEME, A: 'D | G/B | Em7 | A/C# | Bm | F#m | Em7 A | D', B: 'Bm | F#m | G | Em7 | A | D/F# | G | A7', Z: 'D | G/B | Em7 | A/C# | Bm | F#m | Em7 A | G/D:1.5 D:1.5', counter: true, answer: ['D4', 'D3'] },
];
export const VIGIL = {
  A: 'D:1 D/F#:2 | G:1 A:1 Bm:1 | Em:1.5 D:.5 A/C#:1 | A:2 A7/G:1 | D/F#:1 D:1 Bm:1 | A:1.5 G:.5 D/F#:1 | G:1 D/A:1 A7:1 | D',
  B: 'Bm:1 G:2 | A:1 G:1 D/F#:1 | Em:1 Bm:2 | A/C#:1 D:1 Em/G:1 | F#m:1.5 Em:.5 A:1 | Bm:2 D/F#:1 | G:1 Em:1 A/C#:1 | F#m:1 A/C#:1 A7:1',
  Z: 'D:1 D/F#:2 | G:1 A:1 Bm:1 | Em:1.5 D:.5 A/C#:1 | A:2 A7/G:1 | D/F#:1 D:1 Bm:1 | A:1.5 G:.5 D/F#:1 | G:1 D/A:1 A7:1 | G/D:1.5 D:1.5',
};

export const ROUND = {
  A: 'D5:1 F#5:.5 A5:1 F#5:.5 | G5:1 E5:.5 C5:1 E5:.5 | D5:1 B4:.5 G4:1 B4:.5 | A4:1.5 A4:.5 B4:.5 C#5:.5 | D5:1 F#5:.5 A5:1 B5:.5 | C6:1 B5:.5 G5:1 E5:.5 | D5:1 G5:.5 F#5:1 E5:.5 | D5:2 r:1',
  B: 'B5:1.5 A5:1 G5:.5 | A5:1 F#5:.5 D5:1.5 | G5:1 F#5:.5 E5:1 D5:.5 | C#5:1 E5:.5 A4:1.5 | B4:1 D5:.5 G5:1 B5:.5 | A5:1 F#5:.5 D5:1 F#5:.5 | E5:1 F#5:.5 G5:.5 F#5:.5 E5:.5 | D5:2 r:1',
  cA: 'D | C | Em7 | A | D | C | G:1.5 A7:1.5 | D', cB: 'G | D | Em | A | Em7 | D/F# | Em:1.5 A7:1.5 | D',
};
export const UNSENT = {
  A: 'A5:1 D5:2 | C#5:1 D5:1 F#5:1 | E5:1.5 F#5:.5 G5:1 | F#5:2 r:1 | B5:1 E5:2 | D5:1 E5:1 G5:1 | F#5:1.5 E5:.5 D5:1 | E5:2 r:1',
  B: 'A5:1 D5:2 | C#5:1 D5:1 F#5:1 | E5:1.5 F#5:.5 A5:1 | G5:2 r:1 | B5:1 G5:1 D5:1 | C#5:1 E5:1 F#5:1 | D5:2 C#5:1 | D5:2 r:1',
  cA: 'D/F# | Bm | Em7 | D/A | G | Gm6 | D/A | A7sus4:1.5 A7:1.5', cB: 'Bm7 | Gmaj7 | F#m7 | Em7 | G | A | Bm:2 A:1 | D',
};
export const SPRING = {
  A: 'B4:1 D5:1 F#5:1 | E5:1.5 D5:.5 C#5:1 | D5:1 B4:1 G4:1 | A#4:2 F#4:1 | B4:1 D5:1 F#5:1 | A5:1.5 G5:.5 F#5:1 | E5:1 C#5:1 A#4:1 | B4:2 r:1',
  B: 'F#5:1 A5:2 | G5:1 F#5:1 E5:1 | D5:1 E5:1 F#5:1 | G5:2 B5:1 | A5:1 F#5:1 D5:1 | G5:1 E5:1 C#5:1 | D5:1 F#5:.5 E5:.5 C#5:1 | B4:2 r:1',
  cA: 'Bm | A/C# | Em7 | F#7 | G | D | F#7 | Bm', cB: 'D | A7 | Bm | Em | D/F# | A7 | Bm:1 F#7:2 | Bm',
};
/** The rescue: no tune, only a spring being asked for more. 4/4. */
export const HURRY = [['Dm', 'Dm', 'Bbmaj7', 'Bbmaj7', 'Gm', 'Gm', 'A7sus4', 'A7'], ['Dm', 'F/C', 'Bb', 'F/A', 'Gm', 'Dm/F', 'Em7b5', 'A7'], ['Dm', 'C', 'Bb', 'C', 'Dm/F', 'Gm', 'A7sus4', 'A7']];

/**
 * The winding rhythm plays the theme itself, one note to a beat. However many beats there are, it ends
 * with the last run down to D: this is the one place where the player supplies the missing note.
 */
const HEAD = [['D5', 'D'], ['A5', 'D/F#'], ['B5', 'Bm'], ['A5', 'Bm'], ['F#5', 'Bm'], ['G5', 'G'], ['F#5', 'G'], ['E5', 'Em'], ['C#5', 'A'], ['E5', 'A/C#'], ['D5', 'D'], ['A5', 'D/F#'], ['D6', 'D'], ['C#6', 'A/C#'], ['B5', 'G/B']];
const TAIL = [['A5', 'D/A'], ['G5', 'Em7'], ['F#5', 'Bm'], ['E5', 'A7'], ['D5', 'D']];
export function winding(n) {
  const list = n <= 5 ? TAIL.slice(-n) : [...HEAD.slice(0, Math.min(15, n - 5)), ...TAIL];
  while (list.length < n) list.unshift(...HEAD.slice(0, Math.min(10, n - list.length))); // a very long turn goes round again
  const C = chords(list.map(([, c]) => c).join(' | '), 1), V = voices(C, list.map(([m], i) => ({ b: i, m: midi(m), d: 1 })));
  return list.map(([m], i) => ({ m: midi(m), v: V[i], bass: bassOf(C[i]) }));
}

/** Where the bass sits: between low F# and the F# below middle C. */
export const bassOf = (c, lo = 38) => { let b = c.bass; while (b < lo) b += 12; return b; };

/**
 * Lead the inner voices: for each chord choose n notes between lo and hi, below the tune, by the cheapest
 * path through all the chords at once (Viterbi over every spacing).
 */
export function voices(C, mel = [], { n = 3, lo = 53, hi = 71 } = {}) {
  const opts = C.map((c) => {
    const under = mel.filter((m) => m.b < c.b + c.d - 1e-6 && m.b + m.d > c.b + 1e-6), top = Math.min(hi, ...under.map((m) => m.m - 1), 99), bass = bassOf(c), first = under[0]?.m;
    const pool = []; for (let m = Math.min(lo, top - 12); m <= top; m++) if (c.pcs.includes(((m % 12) + 12) % 12) && m > bass) pool.push(m);
    const out = [], pick = (i, a) => {
      if (a.length === n) {
        const pcs = new Set(a.map((m) => m % 12)); let cost = 0;
        for (let k = 1; k < n; k++) { const g = a[k] - a[k - 1]; if (g < 3) cost += 3; if (g > 12) cost += 4; }
        const have = new Set([...pcs, c.bass, ...(first ? [first % 12] : [])]), third = c.pcs[1];
        if (c.third === 3 || c.third === 4) { if (!have.has(third)) cost += 9; const twice = a.filter((m) => m % 12 === third).length + (first !== undefined && first % 12 === third ? 1 : 0) + (c.bass === third ? 1 : 0); cost += Math.max(0, twice - 1) * (c.third === 4 ? 5 : 2); }
        if (c.pcs[3] !== undefined && !have.has(c.pcs[3])) cost += 4; if (!have.has(c.root)) cost += 4;
        cost += (n - pcs.size) * 1.5 + Math.abs(a.reduce((s, m) => s + m, 0) / n - Math.min(62, top - 5)) * 0.25;
        out.push({ a, cost, bass, first }); return;
      }
      for (let k = i; k < pool.length; k++) pick(k + 1, [...a, pool[k]]);
    };
    pick(0, []); if (!out.length) out.push({ a: pool.length ? pool.slice(-n) : [bass + 12], cost: 50, bass, first });
    return out;
  });
  const lastOf = (c) => mel.filter((m) => m.b < c.b + c.d - 1e-6 && m.b + m.d > c.b + 1e-6).pop()?.m;
  let best = opts[0].map((o) => ({ o, c: o.cost, from: null }));
  for (let i = 1; i < opts.length; i++) {
    const L = lastOf(C[i - 1]);
    best = opts[i].map((o) => { let w = null; for (const p of best) { const c = p.c + move(p.o, o, L) + o.cost; if (!w || c < w.c) w = { o, c, from: p }; } return w; });
  }
  let e = best.reduce((a, b) => (b.c < a.c ? b : a)); const path = []; while (e) { path.unshift(e.o.a); e = e.from; } return path;
}
/** All the parts of one chord, bass to tune. */
const parts = (o, mel) => [o.bass, ...o.a, ...(mel ?? o.first ? [mel ?? o.first] : [])];
function move(p, o, lastMel) {
  let c = 0; const n = Math.min(p.a.length, o.a.length);
  for (let k = 0; k < n; k++) { const d = Math.abs(o.a[k] - p.a[k]); c += d * 0.5 + (d > 4 ? (d - 4) * 1.2 : 0); }
  return c + parallels(parts(p, lastMel), parts(o)).length * 14;
}
/** Pairs of parts that move together in fifths or octaves. */
export function parallels(a, b) {
  const out = []; if (a.length !== b.length) return out;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const x = (a[j] - a[i]) % 12, y = (b[j] - b[i]) % 12; if (x === y && (x === 0 || x === 7) && a[i] !== b[i] && a[j] !== b[j] && Math.sign(b[i] - a[i]) === Math.sign(b[j] - a[j])) out.push([i, j, x]); }
  return out;
}

export { COUNTER };
