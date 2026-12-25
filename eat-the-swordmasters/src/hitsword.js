// How you cut. For every blow of every sword: how the body gathers itself, the way the blade goes, where it is when it lands, how far it
// goes on, and where that leaves it for the next. The rules say when a blow lands (pre) and for how long (act), and nothing here moves
// either: the blade is in the middle of its arc at exactly pre, because that is the moment it is in somebody.
import { V, clamp, lerp, damp, TAU } from './gfx.js';
import { React, HB } from './hitbody.js';
const { sin, cos, PI, abs, max, min, exp, hypot, atan2 } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  out = (u) => 1 - (1 - clamp(u, 0, 1)) ** 2.4,
  // through three places: a at 0, b at 1, c at 2
  way = (L, u) => (u < 1 ? lerp(L[0], L[1], ease(u)) : lerp(L[1], L[2], ease(u - 1)));
// ---- a blow. go: what sort of path. Each list is three places: gathered, landing, and as far as it goes
//   y: how high the hand is     d: how far up or down the blade points     r: how far out the hand is     tw: how far the body turns with it
//   z: leaning forward          x: leaning over, towards where it is going        q: taller or shorter         hop: off the floor
//   wait: how much of the time before it lands is spent gathering                 on: how far past the end it goes
//   two: 1 the other hand does it, 2 both do      off: where the other hand is: back, hilt, out, hip
const sweep = (o) => ({ go: 'sweep', y: [1.2, 0.92, 0.6], d: [0.35, 0, -0.15], r: [0.72, 1.12, 0.95], tw: 0.75, z: [-0.08, 0.14, 0.1], x: 0.12, q: [-0.07, 0.05, -0.03], hop: 0, wait: 0.42, on: 0.22, off: 'back', ...o }), // prettier-ignore
  chop = (o) => ({ go: 'chop', y: [2.0, 1.0, 0.32], d: [0.7, 0.05, -0.5], r: [0.1, 1.15, 1.0], side: 0.3, tw: 0.35, z: [-0.26, 0.32, 0.34], x: 0.04, q: [0.16, -0.08, -0.18], hop: 0.18, wait: 0.55, on: 0.1, off: 'hilt', ...o }), // prettier-ignore
  thrust = (o) => ({ go: 'thrust', y: [1.0, 0.98, 0.96], from: -0.72, to: 1.55, side: 0.42, tw: 0.62, z: [-0.22, 0.36, 0.3], x: 0.05, q: [-0.13, 0.05, 0.02], hop: 0, wait: 0.5, on: 0.12, off: 'back', ...o }), // prettier-ignore
  spin = (o) => ({ go: 'spin', y: [0.9, 0.85, 0.8], d: [0.1, -0.02, 0], r: [0.8, 1.15, 1.1], tw: 1, z: [0.05, 0.05, 0.02], x: 0.18, q: [-0.16, 0.04, 0.02], hop: 0.12, wait: 0.4, on: 0.35, off: 'out', ...o }), // prettier-ignore
  hook = (o) => ({ go: 'hook', y: [1.05, 0.95, 1.1], from: -0.35, to: 1.5, back: -0.35, side: 0.35, tw: 0.7, z: [-0.12, 0.42, -0.36], x: 0.08, q: [-0.08, 0.04, 0.08], hop: 0, wait: 0.4, on: 0.1, off: 'out', ...o }); // prettier-ignore
export const BLOWS = {
  // two cuts and a haul: one falls, one comes back up out of it, and then all of you goes over the top
  drowned: [
    sweep({ y: [1.5, 0.95, 0.45], d: [0.75, 0, -0.3] }),
    sweep({ y: [0.42, 0.9, 1.55], d: [-0.35, 0.08, 0.7], z: [0.14, 0.06, -0.08], q: [-0.16, 0.08, 0.07] }),
    sweep({ y: [2.0, 1.0, 0.28], d: [1.25, 0, -0.45], r: [0.55, 1.25, 1.1], tw: 1.15, z: [-0.3, 0.32, 0.36], x: 0.2, q: [0.18, -0.08, -0.18], hop: 0.2, wait: 0.55, on: 0.3, off: 'hilt' }), // prettier-ignore
  ],
  // drawn like a bow, and let go
  needle: [
    thrust({}),
    thrust({ side: -0.12, y: [1.45, 1.15, 1.05], tw: -0.5, z: [-0.16, 0.3, 0.26], x: -0.06, wait: 0.35 }),
    thrust({ from: -1.05, to: 2.0, y: [0.8, 0.86, 0.8], side: 0.3, tw: 0.95, z: [-0.34, 0.62, 0.56], q: [-0.24, 0.02, -0.08], wait: 0.62, off: 'out' }),
  ],
  // it is heavier than you are. You start it, and then you go where it goes
  penance: [
    sweep({ y: [1.75, 1.0, 0.16], d: [0.95, 0, -0.38], r: [0.6, 1.2, 1.15], tw: 1.25, z: [-0.28, 0.3, 0.4], x: 0.24, q: [0.12, -0.05, -0.16], wait: 0.6, on: 0.55, late: 0.045, off: 'hilt' }), // prettier-ignore
    sweep({ y: [2.15, 1.05, 0.12], d: [1.5, 0.05, -0.42], r: [0.35, 1.25, 1.2], tw: 1.45, z: [-0.36, 0.4, 0.46], x: 0.28, q: [0.22, -0.08, -0.22], hop: 0.26, wait: 0.66, on: 0.6, late: 0.05, off: 'hilt' }), // prettier-ignore
  ],
  // right, left, both, and round
  pair: [
    sweep({ y: [1.35, 0.95, 0.62], tw: 0.55, r: [0.7, 1.1, 0.95], z: [-0.02, 0.18, 0.14], wait: 0.35, off: 'other' }),
    sweep({ two: 1, y: [1.35, 0.95, 0.62], tw: 0.55, r: [0.7, 1.1, 0.95], z: [0.06, 0.18, 0.14], wait: 0.3, off: 'other' }),
    sweep({ two: 2, y: [0.55, 0.95, 1.45], d: [-0.3, 0, 0.55], tw: 0.25, r: [0.75, 1.1, 0.9], z: [0.12, 0.1, -0.06], q: [-0.16, 0.08, 0.1], wait: 0.3 }),
    spin({ two: 2, hop: 0.3, y: [0.75, 0.95, 1.05], q: [-0.2, 0.1, 0.02] }),
  ],
  // struck, like a match. The third is thrown off the end of it
  wick: [
    sweep({ y: [1.55, 1.02, 0.95], d: [0.5, 0.05, 0.2], r: [0.6, 1.15, 0.8], tw: 0.5, z: [-0.05, 0.14, 0.04], wait: 0.45, on: 0.1 }),
    sweep({ y: [0.75, 1.0, 1.45], d: [0.0, 0.05, 0.55], r: [0.6, 1.15, 0.8], tw: 0.5, z: [0.08, 0.1, -0.03], wait: 0.4, on: 0.1 }),
    sweep({ y: [1.9, 1.6, 1.0], d: [1.3, 0.35, -0.05], r: [0.2, 1.1, 1.3], tw: 0.85, z: [-0.4, 0.16, 0.38], q: [0.12, 0.12, -0.08], hop: 0.34, wait: 0.6, on: 0.2, off: 'out' }), // prettier-ignore
  ],
  // nobody finished it, so it does not so much cut as hit. Down from one shoulder, down from the other, and down
  stub: [
    sweep({ y: [1.85, 0.98, 0.42], d: [1.3, 0, -0.5], r: [0.55, 1.15, 0.8], tw: 0.7, z: [-0.12, 0.3, 0.26], q: [0.08, -0.07, -0.1], hop: 0.06, wait: 0.45, on: 0.08 }), // prettier-ignore
    sweep({ y: [1.85, 0.98, 0.42], d: [1.3, 0, -0.5], r: [0.55, 1.15, 0.8], tw: 0.7, z: [-0.08, 0.3, 0.26], q: [0.08, -0.07, -0.1], hop: 0.06, wait: 0.4, on: 0.08 }), // prettier-ignore
    sweep({ y: [2.5, 1.0, 0.2], d: [2.2, 0, -0.6], r: [0.2, 1.2, 0.85], tw: 0.75, z: [-0.36, 0.42, 0.5], q: [0.28, -0.16, -0.32], hop: 0.46, wait: 0.62, on: 0.06, off: 'hilt' }), // prettier-ignore
  ],
  // from the back, like anybody who has ever rowed
  oar: [
    sweep({ y: [0.95, 0.72, 0.6], d: [0.16, -0.12, 0], r: [0.7, 1.0, 0.85], tw: 1.3, z: [0.16, 0.02, -0.16], x: 0.26, q: [-0.12, 0.04, 0.03], wait: 0.55, on: 0.3, off: 'shaft' }), // prettier-ignore
    sweep({ y: [0.95, 0.72, 0.6], d: [0.12, -0.12, 0.05], r: [0.7, 1.0, 0.85], tw: 1.3, z: [0.18, 0.02, -0.16], x: 0.26, q: [-0.12, 0.04, 0.03], wait: 0.5, on: 0.3, off: 'shaft' }), // prettier-ignore
    { go: 'vault', off: 'shaft', z: [0.2, -0.3, 0.3], q: [-0.24, 0.2, -0.2] },
  ],
  // you do not swing it so much as stand in the middle of it
  clapper: [
    spin({ y: [1.35, 1.5, 1.4], r: [0.4, 0.5, 0.45], d: [0.3, 0.1, 0.1], tw: 1, x: 0.3, hop: 0, on: 0.2, pull: 1 }),
    spin({ y: [1.4, 1.55, 1.45], r: [0.4, 0.5, 0.45], d: [0.3, 0.1, 0.1], tw: 1, x: 0.32, hop: 0, on: 0.2, pull: 1 }),
    spin({ y: [1.45, 1.6, 1.5], r: [0.4, 0.5, 0.45], d: [0.3, 0.1, 0.1], tw: 1, x: 0.34, hop: 0, on: 0.2, pull: 1 }),
    chop({ y: [2.0, 1.5, 0.45], d: [0.9, 0.5, -0.4], r: [-0.2, 0.7, 1.15], hop: 0.34, z: [-0.42, 0.22, 0.46], q: [0.24, 0.05, -0.26], wait: 0.6 }),
  ],
  // from the wrist. One hand behind you, please
  reply: [
    sweep({ y: [1.05, 1.0, 1.05], d: [0.15, 0.05, 0.12], r: [0.75, 1.3, 1.05], tw: 0.28, z: [-0.05, 0.1, 0.04], x: 0.03, q: [0.02, 0.05, 0.03], wait: 0.35, on: 0.08, off: 'polite' }), // prettier-ignore
    sweep({ y: [1.12, 1.05, 1.2], d: [0.1, 0.05, 0.3], r: [0.85, 1.3, 1.1], tw: 0.22, z: [0.02, 0.1, 0.05], x: 0.03, q: [0.04, 0.05, 0.04], wait: 0.3, on: 0.06, off: 'polite' }), // prettier-ignore
    sweep({ y: [1.2, 1.0, 0.85], d: [0.3, 0.05, -0.05], r: [0.85, 1.3, 1.1], tw: 0.22, z: [0.02, 0.1, 0.06], x: 0.03, q: [0.04, 0.05, 0.02], wait: 0.3, on: 0.06, off: 'polite' }), // prettier-ignore
    thrust({ from: -0.45, to: 1.85, y: [1.3, 1.02, 1.0], side: 0.2, tw: 0.4, z: [-0.12, 0.5, 0.44], q: [0.1, 0, -0.06], wait: 0.6, off: 'polite' }),
  ],
  // out, round, and what did you say?
  question: [
    hook({}),
    sweep({ y: [1.05, 0.95, 1.05], d: [0.05, 0, 0.1], r: [0.95, 1.25, 0.7], tw: 1.05, z: [0.16, 0.0, -0.12], x: 0.2, wait: 0.35, on: 0.35, off: 'out' }),
    hook({ y: [0.75, 0.75, 1.6], from: 0.2, to: 1.45, back: -0.6, z: [0.1, 0.44, -0.46], q: [-0.18, 0.02, 0.14], hop: 0.2, tw: 0.95, wait: 0.55, off: 'hilt' }),
  ],
  // it is over. It was over some time ago
  after: [
    sweep({ y: [0.8, 0.95, 1.0], d: [-0.1, 0, 0.08], r: [0.45, 1.25, 1.15], tw: 0.5, z: [0.1, 0.12, 0.08], x: 0.06, q: [-0.1, 0.03, 0.03], wait: 0.15, on: 0.03, stay: 1, off: 'hip' }), // prettier-ignore
    sweep({ y: [1.0, 0.95, 0.85], d: [0.08, 0, -0.08], r: [0.8, 1.25, 1.15], tw: 0.5, z: [0.1, 0.12, 0.08], x: 0.06, q: [-0.06, 0.03, 0.03], wait: 0.15, on: 0.03, stay: 1, off: 'hip' }), // prettier-ignore
    sweep({ y: [0.85, 1.0, 1.15], d: [-0.08, 0, 0.12], r: [0.8, 1.25, 1.15], tw: 0.5, z: [0.1, 0.12, 0.08], x: 0.06, q: [-0.06, 0.03, 0.03], wait: 0.15, on: 0.03, stay: 1, off: 'hip' }), // prettier-ignore
    { go: 'sheathe', off: 'hip', z: [0, 0.05, 0.1], q: [0.03, 0, -0.06] },
  ],
}; // prettier-ignore
const ANY = {
  hook: hook({ y: [1.0, 0.9, 1.2], hop: 0.1, z: [-0.2, 0.44, -0.42], wait: 0.45 }),
  round: spin({}),
  slam: chop({ hop: 0.34, z: [-0.3, 0.4, 0.42] }),
  thrust: thrust({ from: -0.9, to: 1.8, z: [-0.3, 0.5, 0.46], tw: 0.8 }),
  flurry: sweep({ y: [1.25, 0.98, 0.8], tw: 0.5, wait: 0.35, z: [0.04, 0.2, 0.18] }),
  breath: { go: 'breath', off: 'out', z: [-0.4, 0.36, 0.34], q: [0.2, -0.02, -0.06] },
  throw: chop({ y: [1.5, 1.35, 1.0], d: [0.4, 0.2, 0], r: [-0.6, 0.8, 1.35], side: 0.2, hop: 0.2, off: 'out' }),
};
// which of them is this? c: the cut, as the rules have it. n: the how manyth of its chain
export function pick(bl, c, n) {
  const L = BLOWS[bl] || BLOWS.drowned;
  if (c.breath) return ANY.breath;
  if (c.vault) return BLOWS.oar[2];
  if (c.call) return BLOWS.after[3];
  if (c.let || c.away) return ANY.throw;
  if (c.hook) return c.heavy ? ANY.hook : BLOWS.question[0];
  if (c.rip) return BLOWS.question[2];
  if (c.multi) return c.thrust ? ANY.thrust : ANY.flurry;
  const heavy = c.heavy ? 1 : 0;
  if (c.thrust) return bl === 'needle' || bl === 'reply' ? (heavy ? L[L.length - 1] : L[n % 2]) : ANY.thrust;
  if (c.a > 5) return bl === 'clapper' ? L[n % 3] : bl === 'pair' ? L[3] : c.slam ? ANY.slam : ANY.round;
  if (c.slam) return L[L.length - 1].go === 'chop' ? L[L.length - 1] : ANY.slam;
  const q = bl === 'penance' ? L[c.flip ? 1 : 0] : heavy ? L[L.length - 1] : L[n % max(1, L.length - 1)];
  return q.go === 'thrust' || q.go === 'vault' || q.go === 'sheathe' || (bl === 'clapper' && c.a < 5)
    ? BLOWS.drowned[heavy ? 2 : c.flip ? 1 : 0]
    : q;
}
const O = () => ({ x: 0, z: 0, tw: 0, y: 0, sq: 0, h: [0, 0, 0], dd: null, ox: 0, oz: 0 });
// one for each of you
export class Hand {
  constructor(rig) {
    this.rig = rig;
    this.re = rig.hitRe = new React(rig);
    this.h = V(0.7, 0.7, 0.2);
    this.d = V(0.3, 0, 0.9);
    this.h2 = V(-0.85, 0.8, 0.25);
    this.d2 = V(0, 0.2, 1);
    this.k = 50;
    this.o = O();
    this.u = 0; // how far along its path the blade is: 0 gathered, 1 landing, 2 done
    this.turn = 0; // where the blade is on its way round, from the middle
    this.id = 0; // one more for every blow
    this.t = 9;
    this.stick = 0; // how long it has been held in somebody
    this.duck = 0; // blows taken on the guard, lately
    this.bow = null; // something small to do when there is time: hitplay.js
    this.look = 0;
    this.run = 0;
    this.off = 'back';
    this.w = { tall: 1.1 };
  }
  // q: what the rig was told. Says whether the blade is on its way somewhere
  step(q, dt0) {
    const re = this.re,
      o = this.o,
      S = this.rig.S,
      st = q.st,
      dt = min(0.05, dt0) * HB.slow;
    if (q.e && q.e.d) {
      // somebody else, in a body like yours
      re.step(q.e, dt0);
      this.off = 'back';
      return false;
    }
    re.tm += dt;
    o.x = o.z = o.tw = o.y = o.sq = 0;
    const t = re.tm,
      v = this.rig.v,
      sp = hypot(v.x, v.z);
    let cut = false,
      loose = 0;
    this.off = 'back';
    if (st === 'atk' && q.c) cut = this.blow(q, dt0, o);
    else {
      this.t = 9;
      this.stick = 0;
      this.u = 0;
      const low = q.sag || 0;
      this.run = damp(this.run, st === 'free' ? clamp(sp / 6, 0, 1) : 0, 10, dt);
      if (st === 'free' || st === 'x' || !st) {
        // weight from side to side, and looking at whatever matters
        const r = this.run,
          g = (this.gait = (this.gait || 0) + dt * (5 + 10 * r)); // a slow walk is a slow one all the way up
        o.x = 0.045 * sin(t * 1.3) * (1 - r) + 0.07 * r * sin(g);
        o.z = 0.14 * r + low * 0.2 + 0.02 * sin(t * 1.9);
        o.y = 0.05 * r * abs(sin(g));
        o.sq = low * (0.05 * sin(t * 6) - 0.05);
        const Y = HB.foe;
        let w = 0;
        if (Y && !HB.still) {
          w = atan2(Y.x - q.x, Y.z - q.z) - q.a;
          w = atan2(sin(w), cos(w));
          w = clamp(w, -0.75, 0.75) * (1 - r * 0.6);
        }
        this.look = damp(this.look, w, 7, dt);
        o.tw = this.look;
      } else if (st === 'guard') {
        // braced, and further back on it each time
        const k = min(1, q.t / 0.05),
          b = this.duck;
        o.z = 0.12 * k - 0.24 * b;
        o.sq = -0.08 * k - 0.1 * b;
        o.x = 0.02 * sin(t * 34) * b * (HB.calm ? 0 : 1);
        this.look = 0;
      } else if (st === 'dash') {
        const k = sin(clamp(q.t / 0.2, 0, 1) * PI);
        o.z = 0.5 * k;
        o.sq = -0.12 * k;
      } else if (st === 'wind') {
        const k = ease(q.t / 0.8);
        o.tw = -0.7 * k;
        o.z = -0.16 * k;
        o.sq = -0.1 * k + (k >= 1 && !HB.calm ? 0.01 * sin(t * 60) : 0);
        this.off = 'out';
      } else if (st === 'hurt') {
        // round, and nearly over
        const u = clamp(q.t / 0.26, 0, 1);
        o.y = 0.28 * sin(u * PI);
        loose = u < 0.7 ? 0.6 * (1 - u) : 0;
      } else if (st === 'cast') {
        const k = sin(clamp(q.t / 0.26, 0, 1) * PI);
        o.sq = 0.16 * k;
        o.z = 0.12 * k;
        this.off = 'out';
      } else if (st === 'eat') {
        const u = clamp((q.t - 0.1) / 0.3, 0, 1);
        o.z = 0.34 * sin(u * PI);
        o.sq = -0.08 * sin(u * PI) + (q.t > 0.42 ? 0.12 * exp(-(q.t - 0.42) * 12) : 0);
      } else if (st === 'reed') {
        o.z = 0.6;
        this.off = 'back';
      } else if (st === 'leap') o.z = 0.3;
    }
    this.duck = max(0, this.duck - dt * 0.55);
    if (this.bow) cut = this.rest(q, dt, o) || cut;
    re.springs(dt, 190, 11);
    re.skid(dt, 0.6, st === 'dash' || st === 'reed' || st === 'dead');
    re.roll = 0;
    re.sum(q.a, 1, 1.0 * S, o, dt);
    re.sq = o.sq;
    re.loose = loose;
    re.feet();
    return cut;
  }
  // ---- one blow. q.t: since it was asked for
  blow(q, dt, o) {
    const c = q.c,
      B = pick(this.rig.bl, c, q.combo || 0),
      T = c.pre + c.act,
      rec = c.rec || 0.24;
    if (q.t < this.t - 0.02 || this.c !== c) {
      this.id++;
      this.c = c;
      this.B = B;
      this.stick = 0;
      this.from = this.turn;
    }
    this.t = q.t;
    this.off = B.off;
    // held in somebody: it goes on through them, slowly
    if (HB.slow < 1 && q.t >= c.pre) this.stick += dt;
    // and now where along the way it is: gathered at 0, in them at 1, through at 2
    const n = c.multi || 1,
      f0 = c.flip ? -1 : 1;
    let f = f0,
      u,
      past = 0;
    if (q.t < c.pre) {
      const w = B.wait ?? 0.4,
        k = q.t / c.pre;
      u = k < w ? 0 : ((k - w) / (1 - w)) ** 2;
      this.gather = min(1, k / w);
    } else if (q.t < T) {
      u = 1 + out(((q.t - c.pre) / c.act) * 1.05) + 0.16 * (1 - exp(-this.stick * 16));
      if (n > 1) {
        // there and back, as many times as the rules cut
        const m = ((q.t - c.pre) / c.act) * n,
          i = min(n - 1, Math.floor(m));
        f = f0 * (i % 2 ? -1 : 1);
        u = 0.55 + 1.45 * out(m - i);
      }
      u = min(2, u);
      this.gather = 1;
    } else {
      u = 2;
      past = (q.t - T) / rec;
      if (n > 1) f = f0 * ((n - 1) % 2 ? -1 : 1);
    }
    this.u = u;
    this.past = past;
    const g = this.gather,
      back = B.stay ? 0 : ease((past - 0.45) / 0.6), // letting go of it
      on = past ? sin(clamp(past / 0.55, 0, 1) * PI) : 0, // further than it meant to
      h = this.h,
      d = this.d,
      A = min(c.a || 2.4, 5.8) / 2,
      side = (B.tw || 0) * f;
    this.k = u < 1 ? (g < 1 ? 60 : 120) : past ? 34 : 130;
    let ub = u; // the body goes first, unless the sword is the heavier of the two
    if (q.t < T) ub = B.late ? max(0, u - B.late * 9 * (u > 0.1 ? 1 : 0)) : min(2, u + 0.22 * (u > 0 ? 1 : 0));
    switch (B.go) {
      case 'sweep': {
        const th0 = -A * 1.12 - 0.1,
          th = (u < 1 ? lerp(th0, 0, u) : lerp(0, A * 1.08, u - 1) + B.on * on) * f,
          r = way(B.r, u);
        this.turn = th;
        o.tw = side * (ub < 1 ? -g * (1 - ub) : (ub - 1) * (1 + 0.25 * on)) * (1 - back);
        o.x = B.x * f * (ub < 1 ? -g * (1 - ub) * 0.6 : ub - 1) * (1 - back);
        // the hand is measured from the body, which has turned
        const a = th - o.tw * 0.85;
        h.set(sin(a) * r, way(B.y, u) - 0.1 * on, cos(a) * r);
        d.set(sin(a * 1.1 + 0.18 * f * (u > 0 && u < 2 ? -1 : 0)), way(B.d, u), cos(a * 1.1));
        break;
      }
      case 'chop': {
        // up, and down in front
        const r = way(B.r, u),
          x = B.side * (u < 1 ? 1 : 1 - 0.7 * (u - 1)),
          p = u < 1 ? lerp(2.2, 0.15, u) : lerp(0.15, -0.55, u - 1) - 0.12 * on;
        this.turn = 0;
        o.tw = B.tw * (u < 1 ? -g * (1 - u) : u - 1) * (1 - back);
        h.set(x, way(B.y, u), r);
        d.set(-0.12 * B.side, sin(p) + B.d[2] * 0.2 * max(0, u - 1), cos(p));
        break;
      }
      case 'thrust': {
        const i = n > 1 ? min(n - 1, Math.floor(((q.t - c.pre) / c.act) * n)) : 0,
          m = u < 1 ? lerp(B.from * g, B.to * 0.72, u) : lerp(B.to * 0.72, B.to, u - 1) + B.on * on;
        this.turn = 0;
        o.tw = B.tw * (ub < 1 ? -g * (1 - ub) : 0.55 * (ub - 1)) * (1 - back);
        h.set(B.side + (n > 1 ? (i - 1) * 0.2 : 0), way(B.y, u), m - 0.9 * back);
        d.set(-0.05 - o.tw * 0.9, 0.03 + (u < 1 ? 0.12 * (1 - u) : 0) + 0.5 * back, 1);
        break;
      }
      case 'hook': {
        const m = u < 1 ? lerp(B.from * g, B.to, u) : lerp(B.to, B.back, ease(min(1, (u - 1) * 1.1)));
        this.turn = 0;
        o.tw = B.tw * (u < 1 ? -g * (1 - u) : (u - 1) * 1.1) * (1 - back);
        h.set(lerp(B.side, B.side + 0.35, max(0, u - 1)), way(B.y, u) + 0.12 * on, m);
        d.set(-0.05 - o.tw * 0.5, u < 1 ? 0.05 : 0.5 * (u - 1), 1);
        break;
      }
      case 'spin': {
        const r = way(B.r, u);
        if (c.whirl || B.pull) {
          // the rules start this one behind you and take it round once: it gets to each of them when it gets to them. You go round with it
          const a = clamp((q.t - c.pre) / c.act, 0, 1),
            from = Math.atan2(sin(this.from), cos(this.from)) * f;
          let th;
          if (q.t < c.pre) th = lerp(from > 0.6 ? from - TAU : from, 0.25 - PI, ease(q.t / c.pre));
          else th = 0.25 - PI + TAU * 1.08 * a + ease(past) * 2.1;
          th *= f;
          this.turn = th;
          this.u = q.t < c.pre ? 0 : a * 2;
          o.tw = th;
          h.set(0, way(B.y, a * 2), r);
          d.set(0, 0.12, 1);
          // it would like to go. You lean the other way
          o.z -= B.x * (q.t < c.pre ? ease(q.t / c.pre) : 1 - 0.6 * past);
          this.k = 60;
          break;
        }
        // round. The blade is half a turn ahead of you to begin with, and by the end you have caught it up
        const full = TAU + 0.5,
          th = (u < 1 ? lerp(-1.1, 0, u) : lerp(0, full, u - 1) + B.on * on) * f,
          b = th * B.tw;
        this.turn = th;
        o.tw = b - (B.tw > 0.9 && past ? TAU * f : 0);
        o.x = 0;
        const a = th - b;
        h.set(sin(a) * r, way(B.y, u), cos(a) * r);
        d.set(sin(a), way(B.d, u), cos(a));
        break;
      }
      case 'vault': {
        // stuck in the floor in front, and you go over it holding on
        const w = u < 1 ? u : 1;
        this.turn = 0;
        o.sq = past ? -0.1 * (1 - back) : 0;
        h.set(0.1, lerp(1.6, 0.75, w), lerp(0.7, 0.95, w) - 1.0 * max(0, u - 1));
        d.set(0, lerp(-0.25, -0.95, w) + 0.5 * max(0, u - 1), lerp(1, 0.42, w) - 0.75 * max(0, u - 1));
        this.k = 40;
        break;
      }
      case 'sheathe': {
        // back along your side, and home
        const w = u < 1 ? ease(u) * 0.7 : 0.7 + 0.3 * ease(u - 1);
        this.turn = 0;
        o.tw = 0.35 * w * (1 - back);
        h.set(lerp(0.9, 0.62, w), lerp(1.0, 0.82, w), lerp(0.9, 0.42, w));
        d.set(lerp(0.5, 0.12, w), lerp(0.1, -0.12, w), lerp(0.8, -1, w));
        this.k = u < 1 ? 46 : 60;
        break;
      }
      case 'breath': {
        this.turn = 0;
        h.set(0.3, u < 1 ? 1.5 : 1.15, u < 1 ? lerp(-0.2, 0.9, u) : 1.15);
        d.set(-0.05, u < 1 ? 0.9 * (1 - u) : 0.05, 1);
        break;
      }
    }
    if (B.z) o.z += (u < 1 ? lerp(B.z[0] * g, B.z[1], ease(ub)) : lerp(B.z[1], B.z[2], ub - 1)) * (1 - back);
    if (B.q) o.sq += (u < 1 ? lerp(B.q[0] * g, B.q[1], u) : lerp(B.q[1], B.q[2], u - 1)) * (1 - back) + 0.05 * on;
    if (B.hop) {
      // off the floor while it is gathering, and down with the blow
      const k = clamp(q.t / c.pre, 0, 1);
      o.y = B.hop * (u < 1 ? sin(min(1, k * 0.62) * PI) : max(0, 0.93 * (1 - (u - 1) * 2.2)));
    }
    // what is let go of comes home by itself
    if (back) {
      h.lerp(HOME, back * 0.75);
      d.lerp(HOMED, back * 0.75);
      this.k = 24;
    }
    // two swords
    if (B.two) {
      this.h2.copy(h);
      this.d2.copy(d);
      if (B.two === 2)
        ((this.h2.x = -h.x), (this.d2.x = -d.x)); // one each side
      else {
        // it was the other hand's turn, and this one keeps out of the way
        h.set(0.75, 0.85, -0.1);
        d.set(0.5, 0.25, -0.7);
        this.k = 40;
      }
      if (B.go === 'spin') {
        const a = Math.atan2(h.x, h.z) + PI;
        this.h2.set(sin(a) * 1.1, 1.05, cos(a) * 1.1);
        this.d2.set(sin(a), 0.05, cos(a));
      }
    } else {
      // out of the way behind, ready
      this.h2.set(-0.72, 0.95, -0.25);
      this.d2.set(-0.5, 0.35, -0.6);
    }
    return true;
  }
  // ---- something to do with your hands when it is over. Any press is more important: whoever set it checks
  rest(q, dt, o) {
    const w = this.bow;
    w.t += dt;
    const u = w.t / w.T;
    if (
      u >= 1 ||
      !(
        q.st === 'free' ||
        (q.st === 'atk' && w.over && q.t > q.c.pre + q.c.act) ||
        (w.how === 'give' && q.st === 'guard') ||
        w.how === 'lock'
      ) ||
      (w.how !== 'parry' && w.how !== 'give' && w.how !== 'lock' && hypot(this.rig.v.x, this.rig.v.z) > 2.5 && u > 0.1)
    )
      return void (this.bow = null);
    const k = ease(min(u, 1 - u) * 5);
    if (w.how === 'parry') {
      // up into it, held there while the two of them press, and then away to one side
      const f = w.s,
        g = ease((u - 0.28) / 0.3),
        l = 0.12 * w.n,
        a = q.a,
        dx = w.x - q.x,
        dz = w.z - q.z,
        // the place they met, from where you stand
        lx = clamp(dx * cos(a) - dz * sin(a), -0.6, 0.6),
        lz = clamp(dx * sin(a) + dz * cos(a), 0.5, 1.2);
      this.h.set(lerp(lx + 0.75 * f, 1.0 * f, g), lerp(w.y - 0.35, 1.05 + l, g), lerp(lz * 0.8, 0.55, g));
      this.d.set(lerp(-0.95 * f, 0.7 * f, g), lerp(0.5, 0.55 + 0.6 * w.n * 0.16, g), lerp(0.2, 0.55, g));
      o.tw += f * lerp(-0.25, 0.75, g) * (1 - ease((u - 0.7) / 0.3));
      o.x += f * 0.14 * g * (1 - ease((u - 0.7) / 0.3));
      o.sq += (w.neat ? 0.1 : 0.05) * sin(u * PI);
      o.y += w.neat && !HB.calm ? 0.1 * sin(clamp((u - 0.25) / 0.4, 0, 1) * PI) : 0;
      this.off = 'out';
      this.k = u < 0.28 ? 110 : 44;
      return true;
    }
    if (w.how === 'lock') {
      // both hands, and everything you have
      const a = q.a,
        dx = w.x - q.x,
        dz = w.z - q.z,
        lz = clamp(dx * sin(a) + dz * cos(a), 0.6, 1.3),
        s = HB.calm ? 0 : 0.03 * sin(w.t * 90);
      this.h.set(0.5 + s, w.y - 0.45, lz * 0.72);
      this.d.set(-0.62, 0.72 + s, 0.42);
      o.z += 0.3;
      o.sq -= 0.13 + s;
      this.off = 'hilt';
      this.k = 70;
      return true;
    }
    if (w.how === 'give') {
      const g = ease(u / 0.18) * (1 - ease((u - 0.55) / 0.45));
      this.h.set(lerp(0.62, 1.05 * w.s, g), lerp(0.85, 0.45, g), lerp(0.72, -0.1, g));
      this.d.set(lerp(-0.9, 0.85 * w.s, g), lerp(0.55, -0.15, g), lerp(0.12, -0.6, g));
      o.tw += w.s * 0.8 * g;
      o.z -= 0.32 * g;
      o.sq -= 0.12 * g;
      this.off = 'out';
      this.k = 60;
      return true;
    }
    if (w.how === 'flick') {
      // dry
      const a = lerp(-1.2, 1.1, ease((u - 0.2) / 0.25));
      this.h.set(0.75 + 0.2 * k, 0.75, 0.35);
      this.d.set(sin(a) * k + 0.3, -0.45 * k, 0.7);
      o.tw += 0.25 * k * sin(a);
      this.k = 40;
    } else if (w.how === 'high') {
      this.h.set(0.35, 1.0 + 0.95 * k, 0.45);
      this.d.set(0.05, 1, 0.1);
      o.sq += 0.1 * k;
      o.z -= 0.1 * k;
      this.k = 26;
    } else if (w.how === 'low') {
      // staying down there a moment
      this.h.set(0.95, 0.35, 0.7);
      this.d.set(0.75, -0.08, 0.6);
      o.sq -= 0.2 * k;
      o.z += 0.22 * k;
      this.k = 30;
    } else if (w.how === 'bow') {
      this.h.set(0.55, 1.0, 0.35);
      this.d.set(0.12, 1, 0.15);
      o.z += 0.5 * k;
      this.off = 'polite';
      this.k = 26;
    } else if (w.how === 'turn') {
      // away from it. You do not need to look
      o.tw += 1.1 * k;
      this.h.set(0.85, 0.62, 0.1);
      this.d.set(0.5, -0.25, -0.8);
      this.k = 24;
    } else if (w.how === 'rest') {
      // on your shoulder, if you had one
      this.h.set(0.62, 1.05, 0.25);
      this.d.set(-0.2, 0.75, -0.75);
      o.x += 0.12 * k;
      this.k = 22;
    } else if (w.how === 'home') {
      this.h.set(0.6, 0.82, 0.38);
      this.d.set(0.12, -0.1, -1);
      o.tw += 0.2 * k;
      this.off = 'hip';
      this.k = 26;
    }
    o.k = k;
    return true;
  }
}
const HOME = V(0.74, 0.62, 0.15),
  HOMED = V(0.35, -0.1, 0.9);
// where the end of the blade goes, for whoever draws it. w: 0 to 1 all the way. Into o: x, y, z from where you stand, facing z. r: how far the rules say it reaches
export function tip(B, c, w, r, o) {
  const f = c.flip ? -1 : 1,
    A = min(c.a || 2.4, 5.9) / 2,
    u = w * 2;
  if (B.go === 'spin') {
    const th = lerp(-0.25, TAU - 0.1, w) * f;
    return o.set(sin(th) * r, way(B.y, u) + 0.1, cos(th) * r);
  }
  if (B.go === 'chop') {
    const p = lerp(1.9, -0.35, w);
    return o.set(B.side * (1 - w * 0.9), max(0.12, 1.0 + sin(p) * r * 0.72), max(0.1, cos(p)) * r);
  }
  const th = lerp(-A, A, w) * f,
    y = way(B.y, u) + way(B.d, u) * 0.95;
  return o.set(sin(th) * r, clamp(y, 0.14, 2.7), cos(th) * r);
}
void damp;
