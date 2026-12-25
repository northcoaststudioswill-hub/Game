// What a pad says, made into what a pad means. No DOM in here, so test/pads.mjs reads it in node. One PadRead for each pad there is; input.js and duo.js share them.
// Buttons are numbered as browsers number them, 0 to 16. 17 and 18 are the pictures of the two sticks and never a button, so whatever a browser has after 16
// (Share, paddles) is 3 further on: raw 17 is 20. A button that a map does not mention is 40 and its own number.
// A map says where everything is on a pad that will not say so itself: { 0: 3 } button 3 is the bottom one. [axis, rest, end]: an axis, from where it
// lies to where it goes. [axis, value]: one of the eight ways of a cross that is all on one axis. lx ly rx ry are the sticks, to the right and down
const { abs, hypot, min, max, round } = Math;
export const XTRA = 20,
  OWN = 40;
export const goodCode = (c) => Number.isInteger(c) && c >= 0 && c < 64 && (c < 17 || c >= XTRA);
const n10 = (a, b) => Object.fromEntries(a.map((k, i) => [k, b[i]])),
  trig = (l, r) => ({ 6: [l, -1, 1], 7: [r, -1, 1] }),
  stick = (x, y) => ({ lx: [0, 0, 1], ly: [1, 0, 1], rx: [x, 0, 1], ry: [y, 0, 1] }),
  cross = (x, y) => ({ 12: [y, 0, -1], 13: [y, 0, 1], 14: [x, 0, -1], 15: [x, 0, 1] }),
  hat = (a) => ({ 12: [a, -1], 15: [a, -0.4286], 13: [a, 0.1429], 14: [a, 0.7143] }),
  gap = n10([0, 1, 2, 3, 4, 5], [0, 1, 3, 4, 6, 7]);
// pads that are known, by how many buttons and axes they have when a browser hands them over as they came
const KNOWN = [
  // Linux, by a wire or its own dongle
  [(b, a) => a === 8 && b < 14, { ...n10([0, 1, 2, 3, 4, 5, 8, 9, 16, 10, 11], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), ...trig(2, 5), ...stick(3, 4), ...cross(6, 7) }],
  // Linux, without a wire
  [(b, a) => a === 8, { ...gap, ...n10([8, 9, 16, 10, 11], [10, 11, 12, 13, 14]), ...trig(5, 4), ...stick(2, 3), ...cross(6, 7) }],
  // a Mac, by a wire
  [(b, a) => a === 6 && b > 14, { ...n10([0, 1, 2, 3, 4, 5, 10, 11, 9, 8, 16, 12, 13, 14, 15], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]), ...trig(2, 5), ...stick(3, 4) }],
  // a Mac, without
  [(b, a) => a === 10 && b > 14, { ...gap, ...n10([9, 10, 11, 16, 8], [11, 13, 14, 15, 16]), ...trig(4, 3), ...stick(2, 5), ...hat(9) }],
]; // prettier-ignore
const XB = /045e|xbox|x-box|xinput|microsoft/i;
// taught: what somebody has told us about this very pad. That comes before anything it says of itself
export const mapOf = (g, taught) =>
  (taught && taught[g.id]) ||
  (g.mapping !== '' || !XB.test(g.id) ? null : (KNOWN.find(([f]) => f(g.buttons.length, g.axes.length)) || [])[1]) ||
  null;
// is it all the way there without anybody's help?
export const sure = (g, taught) => g.mapping === 'standard' || !!mapOf(g, taught);
const val = (b) => (b ? (b.value > 0 ? b.value : b.pressed ? 1 : 0) : 0),
  HAT = 3.5; // eight ways, from -1 to 1
export function find(g, m) {
  if (m == null) return 0;
  if (!Array.isArray(m)) return val(g.buttons[m]);
  const v = g.axes[m[0]] || 0;
  if (m.length === 3) return max(-1, min(1, (v - m[1]) / (m[2] - m[1])));
  const at = (v + 1) * HAT,
    d = abs(round(at) - round((m[1] + 1) * HAT)) % 8;
  return abs(v) < 1.05 && abs(at - round(at)) < 0.2 && min(d, 8 - d) < 2 ? 1 : 0;
}
// a stick: where it is, where it lies when nobody holds it, and what that comes to
class Stick {
  constructor() {
    Object.assign(this, { x: 0, y: 0, cx: 0, cy: 0, sx: 0, sy: 0, t: 0, ox: 0, oy: 0, m: 0, live: 0, armed: 0 });
  }
  read(x, y, F, now, idle) {
    this.x = x;
    this.y = y;
    // lying quite still, a little to one side, for longer than a thumb can: that is where it lives
    if (!idle || hypot(x - this.sx, y - this.sy) > 0.02) ((this.sx = x), (this.sy = y), (this.t = now));
    else if (now - this.t > 2500 && hypot(x, y) < 0.34) ((this.cx = this.sx), (this.cy = this.sy));
    const dx = x - this.cx,
      dy = y - this.cy,
      d = hypot(dx, dy),
      l = d && d / max(0.5, 1 - (this.cx * dx + this.cy * dy) / d), // there is less room to go on the side it leans to
      m = min(l, hypot(x, y)) <= F.dead ? 0 : min(1, (l - F.dead) / (F.full - F.dead));
    this.m = m;
    this.ox = m && (dx / d) * m;
    this.oy = m && (dy / d) * m;
    // has it been pushed, just now? Not: is it over to one side
    const was = this.live;
    if (m < 0.15) ((this.armed = 1), (this.live = 0));
    else if (m > 0.3 && this.armed) this.live = 1;
    return !was && this.live ? 1 : 0;
  }
  // from the middle, whatever the dead zone
  get far() {
    return hypot(this.x - this.cx, this.y - this.cy);
  }
}
export class PadRead {
  constructor(g) {
    this.id = g.id;
    this.index = g.index;
    this.b = []; // is it down
    this.v = []; // and how far
    this.n = []; // how often it has been pressed. Whoever is listening keeps their own count of what they have heard, so nothing is lost and nothing twice
    this.l = new Stick();
    this.r = new Stick();
    this.t = 0; // how often anything at all has been touched
    this.zero = {};
    this.away = 0;
  }
  // F: { dead, full, trig }
  read(g, map, F, now) {
    this.g = g;
    this.map = map;
    this.away = 0;
    const V = [];
    if (map) {
      const used = new Set(Object.values(map));
      for (let i = 0; i < 17; i++) {
        const m = map[i];
        // an axis that has not been touched yet says 0, wherever it really is
        if (Array.isArray(m) && m.length === 3 && abs(m[1]) > 0.5) {
          const z = g.axes[m[0]] || 0;
          if (z) this.zero[m[0]] = 1;
          V[i] = this.zero[m[0]] ? max(0, find(g, m)) : 0;
        } else V[i] = max(0, find(g, m));
      }
      g.buttons.forEach((b, i) => i < 24 && !used.has(i) && (V[OWN + i] = val(b)));
    } else g.buttons.forEach((b, i) => i < 40 && (V[i < 17 ? i : i + 3] = val(b)));
    let any = 0;
    for (let i = 0; i < V.length; i++) {
      const v = V[i] || 0,
        was = !!this.b[i],
        T = i === 6 || i === 7 ? F.trig : 0.4,
        // in at one place, and out again a good deal before it: a finger is never quite still
        on = v >= (was ? max(T * 0.65, T - 0.15) : T);
      if (on && !was) ((this.n[i] = (this.n[i] || 0) + 1), this.t++);
      any = any || on;
      this.b[i] = on;
    }
    this.v = V;
    const a = (k, i) => (map ? find(g, map[k]) : g.axes[i] || 0);
    this.t += this.l.read(a('lx', 0), a('ly', 1), F, now, !any) + this.r.read(a('rx', 2), a('ry', 3), F, now, !any);
  }
}
// ---- being told. Whoever holds it is asked for one thing after another. step(g, now) while it goes on; it is over when done
const FACE = 'of the four on the right';
export const ASK = [
  [0, `The bottom one ${FACE}`], [1, `The right one ${FACE}`], [2, `The left one ${FACE}`], [3, `The top one ${FACE}`],
  [4, 'The left shoulder'], [5, 'The right shoulder'], [6, 'The left trigger, all the way'], [7, 'The right trigger, all the way'],
  [8, 'The small one left of the middle'], [9, 'The small one right of the middle'],
  ['lx', 'Push the left stick to the right'], ['ly', 'Pull the left stick towards you'], [10, 'Press the left stick in'],
  ['rx', 'Push the right stick to the right'], ['ry', 'Pull the right stick towards you'], [11, 'Press the right stick in'],
  [12, 'Up, on the cross'], [15, 'Right, on the cross'], [13, 'Down, on the cross'], [14, 'Left, on the cross'],
]; // prettier-ignore
export class Teach {
  constructor() {
    this.i = 0;
    this.map = {};
    this.g = null; // whichever pad is pressed first is the one it is about
    this.rest = null;
    this.got = null;
    this.t = this.since = 0;
    this.seen = {};
  }
  get done() {
    return this.i >= ASK.length;
  }
  // they have not got one
  skip(now) {
    this.i++;
    this.got = null;
    this.since = now;
  }
  step(L, now) {
    if (this.done) return;
    this.since ||= now;
    for (const g of this.g ? L.filter((q) => q.id === this.g.id) : L) if (this.look(g, now)) return;
  }
  look(g, now) {
    const S = (this.seen[g.index] ||= { a: g.axes.map(() => 9), t: now, rest: null }),
      ax = g.axes.slice(),
      dn = g.buttons.map((b) => val(b) > 0.4);
    if (ax.some((v, i) => abs(v - S.a[i]) > 0.04)) ((S.a = ax), (S.t = now));
    const quiet = now - S.t > 160;
    // first of all, nobody touching anything
    if (!S.rest) {
      if (quiet && !dn.some(Boolean)) S.rest = ax;
      return false;
    }
    const k = ASK[this.i][0],
      st = typeof k === 'string',
      G = this.got;
    if (!G) {
      const taken = Object.values(this.map),
        b = st ? -1 : dn.findIndex((v, i) => v && !taken.includes(i)),
        way = (i) => Math.sign(ax[i] - S.rest[i]),
        a = !st && k < 6 ? -1 : ax.findIndex((v, i) => abs(v - S.rest[i]) > (st ? 0.6 : 0.4) && !taken.some((m) => m[0] === i && (st || m.length < 3 ? abs(m[1] - v) < 0.1 || st : Math.sign(m[2] - m[1]) === way(i)))); // prettier-ignore
      if (b < 0 && a < 0) return false;
      this.got = { b, a, end: a < 0 ? 0 : ax[a], g };
      this.g = g;
      return true;
    }
    // while it is held: a trigger may be a button first and an axis a moment later
    if (G.a < 0 && (k === 6 || k === 7)) G.a = ax.findIndex((v, i) => abs(v - S.rest[i]) > 0.4 && !Object.values(this.map).some((m) => m[0] === i)); // prettier-ignore
    if (G.a >= 0 && abs(ax[G.a] - S.rest[G.a]) > abs(G.end - S.rest[G.a])) G.end = ax[G.a];
    if ((G.b >= 0 && dn[G.b]) || !quiet || (G.a >= 0 && abs(ax[G.a] - G.end) < 0.3)) return true;
    // let go of, and lying where it lies, which may not be where it seemed to before it was ever touched
    if (G.a >= 0) {
      const r = ax[G.a];
      S.rest[G.a] = r;
      this.map[k] = abs(r) > 1.05 ? [G.a, +G.end.toFixed(3)] : [G.a, +r.toFixed(3), +G.end.toFixed(3)];
    } else this.map[k] = G.b;
    this.skip(now);
    return true;
  }
}
// whatever was saved, if it makes sense
export function cleanMaps(o) {
  const r = {};
  if (o && typeof o === 'object' && !Array.isArray(o))
    for (const id of Object.keys(o).slice(-8)) {
      const m = {};
      for (const [k] of ASK) {
        const v = o[id] && o[id][k];
        if (Number.isInteger(v) ? v >= 0 && v < 64 : Array.isArray(v) && (v.length === 2 || (v.length === 3 && v[1] !== v[2])) && v.every(Number.isFinite) && Number.isInteger(v[0]) && v[0] >= 0) m[k] = v; // prettier-ignore
      }
      if (id.length < 200 && Object.keys(m).length) r[id] = m;
    }
  return Object.keys(r).length ? r : null;
}
