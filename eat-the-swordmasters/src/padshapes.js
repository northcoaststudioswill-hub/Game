// What everything feels like in the hands, and how several things at once become one. No DOM and no clock, so a test can hold it (test/feel.mjs).
//
// A pad has a heavy weight in the left grip, which is slow and is felt in the arm, and a light one in the right, which is quick and is felt in
// the fingers. Some have two more behind the triggers. A shape is what each of them does: pulses, [when, how long, from, to], in thousandths
// of a second and 0 to 1. s: the heavy one. w: the light one. l, r: the triggers.
//   p: what it is worth. 0 the weather and your own heart. 1 your own cuts, and menus. 2 something you did that matters. 3 an answer: a parry, a
//      wound. 4 a warning. While 3 or 4 is there, whatever is worth less is hardly there at all
//   b: what a phone does instead: on, off, on. Without one it does nothing
// Shapes are told apart by when things happen more than by how hard, because that is all a cheap pad, or one with a single motor, can say.
const at = (n, gap, long, a, z = a) => Array.from({ length: n }, (_, i) => [i * gap, long, a + ((z - a) * i) / (n - 1), a + ((z - a) * i) / (n - 1)]); // prettier-ignore
export const SHAPES = {
  // ---- menus
  tick: { p: 1, w: [[0, 30, 0.2, 0.2]] },
  pick: { p: 1, w: [[0, 30, 0.42, 0.42]], s: [[30, 40, 0.26, 0.2]] },
  // ---- you
  haul: { p: 1, w: [[0, 160, 0, 0.16]], r: [[0, 160, 0.05, 0.4]] }, // a big one on its way back, before it goes. As long as that takes
  draw: { p: 1, w: [[0, 870, 0.04, 0.24]], r: [[0, 870, 0.05, 0.6]] }, // held back, for as long as it is held
  fell: { p: 2, s: [[70, 190, 0.55, 0.05]] }, // whoever it was goes down
  parry: { p: 3, b: 24, s: [[0, 40, 1, 1]], w: [[0, 40, 1, 1], [105, 230, 0.7, 0]], l: [[0, 35, 1, 1]], r: [[0, 35, 1, 1], [105, 150, 0.5, 0]] },
  early: { p: 3, b: 24, w: [[0, 35, 0.6, 0.6], [105, 110, 0.4, 0.1]], s: [[35, 60, 0.75, 0.5]], r: [[0, 35, 0.7, 0.7]] },
  block: { p: 3, s: [[0, 60, 0.7, 0.5], [60, 130, 0.42, 0.3]], w: [[0, 30, 0.45, 0.45]], l: [[0, 70, 0.5, 0.5]] },
  hurt: { p: 3, b: [55, 30, 55], s: [[0, 70, 1, 1], [100, 190, 0.85, 0.1]], w: [[0, 50, 0.8, 0.5]], l: [[0, 60, 0.9, 0.9], [100, 90, 0.6, 0.1]] },
  dead: { p: 3, s: [[0, 170, 1, 0.6], [260, 170, 0.62, 0.3], [560, 280, 0.34, 0]], w: [[0, 60, 1, 0.6]] },
  dash: { p: 1, s: [[0, 110, 0.12, 0.2]] },
  slip: { p: 2, w: [[0, 100, 0.05, 0.4], [135, 40, 0.55, 0.4]], l: [[0, 60, 0.4, 0.2]], r: [[70, 100, 0.2, 0.5]] },
  break: { p: 3, b: [12, 26, 12, 26, 30], w: [[0, 30, 0.9, 0.9], [70, 30, 0.75, 0.75], [135, 30, 0.6, 0.6]], s: [[190, 170, 1, 0.15]], r: at(3, 65, 30, 0.8, 0.5) },
  bite: { p: 3, b: [18, 40, 34], s: [[0, 150, 0.25, 1], [235, 110, 0.75, 0.1]], l: [[0, 150, 0.2, 0.9]], r: [[0, 150, 0.2, 0.9]] },
  burst: { p: 3, s: [[0, 110, 1, 0.5]], w: [[130, 30, 0.8, 0.8], [185, 30, 0.6, 0.6], [270, 30, 0.75, 0.75], [330, 30, 0.45, 0.45]], l: [[130, 30, 0.6, 0.6], [270, 30, 0.6, 0.6]], r: [[185, 30, 0.6, 0.6], [330, 30, 0.6, 0.6]] },
  charge: { p: 1, w: [[0, 130, 0.06, 0.34]], r: [[0, 130, 0.05, 0.4]] },
  ward: { p: 1, w: [[0, 26, 0.42, 0.42], [70, 26, 0.22, 0.22]], r: [[0, 60, 0.5, 0.1]] }, // it is turned aside
  empty: { p: 1, w: [[0, 30, 0.3, 0.3], [120, 30, 0.22, 0.22]] },
  // ---- two heavy blows: it closes on you until it is time (hitclash.js), and then they undo each other
  lock: { p: 3, s: [[0, 440, 0.06, 0.6]], w: [[0, 440, 0, 0.5]], l: [[0, 440, 0.1, 1]], r: [[0, 440, 0.1, 1]] },
  clash: { p: 3, b: [30, 30, 12, 30, 12], s: [[0, 80, 1, 1], [330, 120, 0.4, 0.05]], w: [[0, 80, 1, 1], ...at(3, 70, 30, 0.8, 0.4).map(([t, ...q]) => [t + 125, ...q])], l: [[0, 80, 1, 1]], r: [[0, 80, 1, 1]] },
  // ---- arts: how it leaves you
  wave: { p: 2, s: [[0, 130, 0.2, 0.75], [130, 120, 0.5, 0]], w: [[130, 330, 0.5, 0]], r: [[0, 60, 0.5, 0.5]] },
  thrust: { p: 2, w: [[0, 230, 0.6, 0.4]], s: [[0, 230, 0.5, 0.2]], r: [[0, 220, 0.9, 0.3]] },
  leap: { p: 2, s: [[0, 40, 0.5, 0.2]], w: [[0, 120, 0.35, 0]] },
  slam: { p: 3, s: [[0, 80, 1, 0.9], [80, 300, 0.42, 0]], w: [[0, 35, 0.9, 0.9], [150, 30, 0.6, 0.6], [225, 30, 0.45, 0.45], [300, 30, 0.3, 0.3]], l: [[0, 90, 1, 0.3]], r: [[0, 90, 1, 0.3]] },
  toll: { p: 2, s: [[0, 60, 0.85, 0.6], [160, 60, 0.6, 0.4], [320, 60, 0.38, 0.2]], w: [[60, 90, 0.3, 0.1], [220, 90, 0.22, 0.05]] },
  other: { p: 2, w: [[0, 40, 0.6, 0.6], [160, 40, 0.6, 0.6]], s: [[80, 45, 0.5, 0.5], [240, 45, 0.5, 0.5]], l: [[80, 40, 0.5, 0.5], [240, 40, 0.5, 0.5]], r: [[0, 40, 0.5, 0.5], [160, 40, 0.5, 0.5]] },
  boil: { p: 2, w: at(6, 85, 40, 0.3, 0.55), s: [[0, 60, 0.35, 0.3], [170, 60, 0.3, 0.3], [340, 60, 0.4, 0.3]] },
  pull: { p: 2, s: [[0, 240, 0.1, 0.7]], l: [[0, 240, 0.2, 1]], w: [[250, 35, 0.8, 0.8]] },
  five: { p: 2, w: at(5, 70, 30, 0.35, 0.75), r: at(5, 70, 30, 0.3, 0.7) },
  // ---- somebody with a name
  arrive: { p: 2, s: [[0, 110, 0.5, 0.2], [440, 150, 0.85, 0.3]], w: [[590, 420, 0.3, 0]] },
  phase: { p: 3, w: [[0, 280, 0.05, 0.8]], s: [[280, 90, 1, 0.8], [370, 330, 0.45, 0]], l: [[0, 280, 0, 0.7]], r: [[0, 280, 0, 0.7]] },
  last: { p: 3, s: [[0, 60, 1, 1], [330, 560, 0.7, 0]], w: [[0, 60, 1, 1], [330, 240, 0.35, 0]], l: [[0, 60, 1, 1]], r: [[0, 60, 1, 1]] },
  // ---- after a fight
  grow: { p: 2, s: [[0, 290, 0.04, 0.42]], w: [[130, 160, 0.05, 0.45], [350, 40, 0.65, 0.5]] },
  take: { p: 2, s: [[0, 100, 0.8, 0.4], [170, 60, 0.35, 0.3], [270, 170, 0.9, 0.1]] },
  let: { p: 2, w: [[0, 150, 0.1, 0.36], [150, 420, 0.36, 0]], l: [[0, 300, 0.2, 0]], r: [[0, 300, 0.2, 0]] },
  // ---- nobody's doing
  heart: { p: 0, s: [[0, 60, 0.26, 0.2], [170, 60, 0.18, 0.12]] },
  thunder: { p: 0, s: [[500, 260, 0.6, 0.3], [820, 240, 0.42, 0.16], [1140, 520, 0.26, 0]], w: [[500, 60, 0.22, 0.1]] },
  // ---- Pell: what is caught goes in, and what is let out goes out
  catch: { p: 3, b: 24, w: [[0, 35, 1, 1], [170, 35, 0.8, 0.8]], s: [[0, 35, 0.7, 0.7], [50, 110, 0.1, 0.8]], r: [[0, 35, 1, 1]], l: [[50, 110, 0.1, 0.9]] },
  click: { p: 3, b: [14, 24, 20], w: [[0, 30, 1, 1], [70, 30, 1, 1]], s: [[70, 100, 0.9, 0.3]], l: [[0, 30, 1, 1]], r: [[70, 30, 1, 1]] },
  first: { p: 3, b: [14, 60, 45], s: [[0, 35, 0.5, 0.5], [110, 170, 1, 0.3]], w: [[110, 60, 1, 1], [280, 300, 0.4, 0]], r: [[110, 90, 1, 0.3]] },
  undo: { p: 3, b: [18, 40, 34], w: at(4, 65, 30, 0.5, 0.95), s: [[270, 130, 1, 0.2]], l: [[270, 90, 0.8, 0.2]] },
  // ---- "Feel the marks" (marks, in access.js). The light side is parry and the heavy side is dash, from the knock on. Nothing else is like these
  inP: { p: 4, w: [[0, 32, 0.6, 0.6], [68, 32, 0.6, 0.6]], r: [[0, 32, 0.6, 0.6], [68, 32, 0.6, 0.6]] },
  inD: { p: 4, s: [[0, 36, 0.62, 0.62], [84, 36, 0.62, 0.62]], l: [[0, 36, 0.7, 0.7], [84, 36, 0.7, 0.7]] },
  goP: { p: 4, w: [[0, 50, 1, 1]], r: [[0, 50, 1, 1]] },
  goD: { p: 4, s: [[0, 100, 1, 1]], l: [[0, 100, 1, 1]] },
}; // prettier-ignore
// which of them an art is. A new one is a wave until there is a word for it here
export const ARTS = { cut: 'wave', reed: 'thrust', horse: 'thrust', toad: 'leap', abbot: 'toll', clock: 'toll', thread: 'other', moth: 'other', onion: 'other', joiner: 'other', cook: 'boil', grower: 'boil', puppet: 'pull', clay: 'pull', lamp: 'five', pen: 'five', house: 'slam' }; // prettier-ignore
// ---- a blade, in somebody. S: { w weight, l length, e how keen, two, m } of the sword (SWORDS in audio.js), m: what they are made of (hitdata.js),
// hard: 0 to 1, big: the last blow of a chain
// what the sword itself is made of goes on for a moment once it is in, as { m }. h: how hard this one was, l: how long the sword is
const HILT = {
  iron: (h, l) => ({ s: [[90 * l, 150 * l, 0.3 * h, 0.5 * h]] }),
  wood: (h) => ({ s: [[35, 45, 0.7 * h, 0.5 * h]] }),
  thin: (h) => ({ w: [[0, 160, 0.6 * h, 0]] }),
  fire: (h) => ({ w: [[20, 26, 0.6 * h, 0.6 * h], [75, 26, 0.35 * h, 0.35 * h], [105, 26, 0.5 * h, 0.5 * h]] }),
  glass: (h) => ({ w: [[45, 26, 0.8 * h, 0.8 * h]] }),
  string: (h) => ({ s: [[0, 120, 0.1, 0.6 * h]], r: [[0, 120, 0.2, 0.8 * h]] }),
  rough: (h) => ({ w: [[0, 26, 0.7 * h, 0.7 * h], [42, 26, 0.55 * h, 0.55 * h], [84, 26, 0.4 * h, 0.4 * h]] }),
}; // prettier-ignore
const TAIL = {
  // shut, and it cracks    the grain of it    it rings    it chatters
  shell: (h) => ({ s: [[60, 34, 0.7 * h, 0.7 * h]], w: [[60, 30, 0.8 * h, 0.8 * h]] }),
  wood: (h) => ({ s: [[90, 40, 0.85 * h, 0.7 * h]], w: [[90, 28, 0.5 * h, 0.5 * h]] }),
  bell: (h) => ({ w: [[40, 90 + 200 * h, 0.55 * h, 0]] }),
  glass: (h) => ({ w: [[70, 28, 0.6 * h, 0.6 * h], [140, 28, 0.5 * h, 0.5 * h], [210, 28, 0.35 * h, 0.35 * h]] }),
  // it goes in, and gives
  jelly: (h) => ({ s: [[35, 90 + 90 * h, 0.15, 0.5 * h], [125 + 90 * h, 60, 0.3 * h, 0.05]] }),
  flesh: (h) => ({ s: [[30, 70 + 80 * h, 0.55 * h, 0.1]] }),
  puff: (h) => ({ s: [[90, 160 * h + 40, 0.05, 0.3 * h]] }),
  // strands, one after another
  string: (h) => ({ w: at(4, 55, 26, 0.5 * h, 0.2 * h).map(([t, ...q]) => [t + 30, ...q]) }),
  paper: (h) => ({ w: [[20, 60 + 170 * h, 0.3 * h, 0.5 * h]] }),
  reed: (h) => ({ w: [[65, 28, 0.42 * h, 0.42 * h]] }),
}; // prettier-ignore
export function cut(S, m, hard, big) {
  const e = S.e ?? 0.6,
    k = (big ? 1 : 0.45) * (0.6 + 0.4 * hard),
    T = (TAIL[m] || TAIL.flesh)(k),
    H = HILT[S.m] && HILT[S.m](k, S.l),
    long = (24 + 46 * S.w + 40 * S.l) * (big ? 1.5 : 1),
    o = {
      p: big ? 2 : 1,
      b: big ? 14 : 0,
      s: [[0, long, k * (0.12 + 0.88 * S.w), k * (0.05 + 0.6 * S.w)]],
      w: [[0, 24 + 60 * S.l * e, k * (0.15 + 0.75 * e), k * (0.1 + 0.6 * e * S.l)]],
      r: [[0, 30 + 40 * S.w, k * 0.8, k * 0.3]],
    };
  // two blades are two blows, and one that lands afterwards has to be waited for
  const wait = S.two ? 62 : 0;
  if (wait) ((o.w[0][1] = 28), o.w.push([wait, 28, o.w[0][2], o.w[0][3]]), o.r.push([wait, 28, k * 0.8, k * 0.8]));
  for (const c of 'swr') {
    for (const [t, ...q] of T[c] || []) o[c].push([t + long * 0.6 + wait, ...q]);
    for (const [t, ...q] of (H && H[c]) || []) o[c].push([t + long, ...q]);
  }
  return o;
}
// ---- how much of a motor's time, from a to b, a shape asks for. A pulse shorter than the time between two sendings is still sent
const M = ['s', 'w', 'l', 'r'];
export const long = (S) => S.T ?? (S.T = Math.max(...M.flatMap((c) => (S[c] || []).map((q) => q[0] + q[1]))));
export const level = (S, c, a, b) => {
  let v = 0;
  for (const [t, d, x, y] of S[c] || []) {
    const f = Math.max(a, t),
      g = Math.min(b, t + d);
    if (g > f) v = Math.max(v, (x + ((y - x) * ((f + g) / 2 - t)) / d) * Math.min(1, (g - f) / Math.min(d, (b - a) * 0.55)));
  }
  return v;
};
// ---- everything that is going on, as four numbers
const LAY = 6, // so many at once, and the least of them goes
  REST = 24000, // how long hands take to forget most of what they have had, and
  FULL = 900; // how much of the heavy motor flat out they can have in that time before it is turned down
export class Mixer {
  constructor() {
    this.v = [];
    this.had = 0;
    this.sum = 0; // all there has ever been: for the test
  }
  // k: how hard. one: the same thing again this soon after is the same thing
  play(S, k = 1, stretch = 1, one = S) {
    const o = this.v.find((q) => q.one === one && q.t < 45);
    if (o) return (k * S.p >= o.k * o.S.p && ((o.S = S), (o.k = k)), o);
    const n = { S, k, stretch, one, t: 0 };
    this.v.push(n);
    if (this.v.length > LAY) this.v.splice(this.v.indexOf(this.v.reduce((a, b) => (b.S.p < a.S.p ? b : a))), 1);
    return n;
  }
  get on() {
    return this.v.length > 0;
  }
  stop(S) {
    this.v = S ? this.v.filter((q) => q.S !== S) : [];
  }
  // the next ms of it
  step(ms) {
    const out = [0, 0, 0, 0],
      top = this.v.reduce((m, q) => Math.max(m, q.t < long(q.S) * q.stretch ? q.S.p : 0), 0),
      dull = Math.min(1, FULL / Math.max(1, this.had));
    for (const q of this.v) {
      const p = q.S.p,
        // room for whoever has something to say. An answer or a warning is never turned down as far as the rest for being one too many
        k = q.k * (top === 4 && p < 4 ? 0.12 : top === 3 && p < 3 ? 0.35 : 1) * (p > 2 ? Math.max(0.75, dull) : dull);
      M.forEach((c, i) => (out[i] = Math.max(out[i], k * level(q.S, c, q.t / q.stretch, (q.t + ms) / q.stretch))));
      q.t += ms;
    }
    this.v = this.v.filter((q) => q.t < long(q.S) * q.stretch);
    const E = ms * (out[0] ** 2 + 0.4 * out[1] ** 2 + 0.2 * (out[2] ** 2 + out[3] ** 2));
    this.sum += E;
    this.had = this.had * Math.exp(-ms / REST) + E;
    return out;
  }
  // time in which there was nothing
  rest(ms) {
    this.had *= Math.exp(-ms / REST);
  }
}
