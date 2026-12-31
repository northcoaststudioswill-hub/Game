/* Seeded chance. Nobody calls Math.random (a test greps for it). Each department asks for its own named stream,
   so one more spark in the rain never changes how a fight goes. Streams are saved, so a fight replays exactly. */
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export class Rng {
  constructor(seed) { this.s = seed >>> 0; }
  /* 0 to 1 */
  next() { let t = this.s = (this.s + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  range(a, b) { return a + (b - a) * this.next(); }
  int(n) { return Math.floor(this.next() * n); }
  pick(list) { return list[this.int(list.length)]; }
}
export function makeRng(seed) {
  const streams = new Map(); let base = seed >>> 0;
  const rng = name => { let r = streams.get(name); if (!r) streams.set(name, r = new Rng(base ^ hash(name))); return r; };
  rng.seed = () => base;
  rng.reset = s => { if (s !== undefined) base = s >>> 0; for (const [n, r] of streams) r.s = (base ^ hash(n)) >>> 0; };
  rng.save = () => ({ base, s: Object.fromEntries([...streams].map(([n, r]) => [n, r.s])) });
  rng.load = o => { base = o.base >>> 0; rng.reset(); for (const n in o.s) rng(n).s = o.s[n] >>> 0; };
  return rng;
}
