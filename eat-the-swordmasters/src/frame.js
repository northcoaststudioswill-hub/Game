// Where the fight camera stands. It never turns and it is never the player's job: it finds the nearest place from which you, whoever
// is attacking and the ground they are about to hit can all be seen, clear of the thumbs. No three.js in here, so node can check it.
import { clamp, damp } from './num.js';
import { off } from './roadsim.js';
let land = null; // the ground, when it is not the usual oval
const PITCH = 0.743,
  s = Math.sin(PITCH),
  c = Math.cos(PITCH),
  T = Math.tan((18 * Math.PI) / 180),
  EYE = 0.6;
export const DIR = [0, s, c]; // from what is looked at towards the camera
// the part of the screen nothing covers, in units of half a screen: left, right, bottom, top
export function clear(w, h, o = {}) {
  const px = (n) => (2 * n) / w,
    py = (n) => (2 * n) / h,
    r = { l: -1 + px(14), r: 1 - px(14), b: -1 + py(20), t: 1 - py(h > w ? 96 : 34) },
    k = (o.size || 1) * (h < 420 ? 0.97 : 1);
  if (o.touch && w > h) {
    // lying down, the buttons take a side
    const m = px(28 + 192 * k);
    if (!o.one) o.left ? (r.l = -1 + m) : (r.r = 1 - m);
    // and the other thumb has a corner
    if (!o.one) o.left ? (r.r = 1 - px(64)) : (r.l = -1 + px(64));
  } else if (o.touch) r.b = -1 + py(o.one ? 110 : 30 + 175 * k);
  if (o.boss) o.touch ? (r.t = 1 - py(h > w ? 158 : 66)) : (r.b = -1 + py(h * 0.034 + 72));
  // and nothing of what is being taught stands behind the words that teach it
  if (o.tip) o.touch ? (h > w ? (r.t = 1 - py(196)) : (r.b = -1 + py(84))) : (r.b = -1 + py(h * 0.15 + 62));
  return r;
}
// is there a look-point from which all of these fit, from this far away? null if not
function fit(P, L, asp, R, want = null) {
  let q0 = -99,
    q1 = 99;
  for (const p of P) {
    const A = (p[1] - EYE) * c - p[2] * s,
      B = -(p[1] - EYE) * s - p[2] * c;
    q1 = Math.min(q1, (R.t * T * (L + B) - A) / (s - R.t * T * c));
    q0 = Math.max(q0, (R.b * T * (L + B) - A) / (s - R.b * T * c));
  }
  if (q0 > q1) return null;
  const at = (q) => {
    let a = -99,
      b = 99;
    for (const p of P) {
      const D = (L - (p[1] - EYE) * s - (p[2] - q) * c) * T * asp;
      a = Math.max(a, p[0] - R.r * D);
      b = Math.min(b, p[0] - R.l * D);
    }
    return [a, b];
  };
  // stood where we would like to stand; or, as a last resort, wherever takes in the most
  const [a, b] = at(want ? clamp(want(L), q0, q1) : q1);
  if (a > b) return null;
  return { q0, q1, at };
}
const near = (P, lo, hi, asp, R, want) => {
  if (fit(P, lo, asp, R, want)) return lo;
  if (!fit(P, hi, asp, R, want)) return 0;
  for (let i = 0; i < 9; i++) {
    const m = (lo + hi) / 2;
    fit(P, m, asp, R, want) ? (hi = m) : (lo = m);
  }
  return hi;
};
// a body, as the few points that have to be in the picture
// above the chair people are taller
const TALLER = { clock: 3.8, joiner: 4.3, grower: 3.1, onion: 3.2, nod: 2.7 };
const bodyPts = (x, z, r, h) => [
  [x - r, 0.6, z],
  [x + r, 0.6, z],
  [x, 0, z + r * 0.6],
  [x, h, z],
];
// the ground near you that a mark covers
function ground(m, p, out) {
  const put = (x, z) => {
    if ((land ? off(land, x, z, true) < 0.3 : Math.hypot(x / 11, z / 7.6) <= 1.02) && Math.hypot(x - p.x, z - p.z) < 4.6)
      out.push([x, 0, z]);
  };
  if (m.t === 'line') {
    const S = Math.sin(m.a0),
      C = Math.cos(m.a0),
      f = (p.x - m.x) * S + (p.z - m.z) * C;
    for (const d of [-3.6, 0, 3.6]) {
      const u = clamp(f + d, 0, m.len);
      for (const k of [-0.5, 0.5]) put(m.x + S * u + C * m.w * k, m.z + C * u - S * m.w * k);
    }
  } else {
    const A = m.t === 'disc' ? Math.PI * 2 : m.a;
    for (let i = 0; i < 7; i++) {
      const a = m.a0 + (i / (m.t === 'disc' ? 7 : 6) - 0.5) * A;
      put(m.x + Math.sin(a) * m.r, m.z + Math.cos(a) * m.r);
    }
  }
}
export class Frame {
  constructor() {
    this.x = this.z = 0;
    this.L = 15;
    this.lost = []; // attackers who could not be fitted in this time
  }
  // o: { w, h, touch, left, size, boss, tip }
  update(sim, dt, o) {
    land = sim.A && sim.A.id ? sim.A : null;
    const p = sim.p,
      asp = o.w / o.h,
      R = clear(o.w, o.h, o),
      wide = clamp(1.55 / asp, 1, 1.9),
      must = bodyPts(p.x, p.z, 0.8, 1.9),
      G = sim.glint;
    let sx = p.x * 0.55,
      sz = p.z * 0.8,
      n = 1,
      far = 3;
    const Q = [];
    for (const e of sim.enemies) {
      if (e.st === 'dead') continue;
      sx += e.x * 0.35;
      sz += e.z * 0.35;
      n += 0.35;
      far = Math.max(far, Math.hypot(e.x - p.x, e.z - p.z));
      const A = e.atk,
        on = A && (e.st === 'pre' || e.st === 'glint' || e.st === 'act'),
        x = on && A.s.echo ? e.ex : e.x,
        z = on && A.s.echo ? e.ez : e.z,
        h = e.k === 'house' ? 5.6 : e.k === 'horse' ? 3.4 : e.k === 'rest' ? 3.6 : TALLER[e.k] || (e.master ? 2.8 : 1.9),
        P = bodyPts(x, z, e.r + 0.35, Math.min(5.6, h));
      let w = 30 + Math.hypot(x - p.x, z - p.z);
      if (on) {
        w = e.st === 'pre' ? 10 - e.t : G - e.t;
        if (A.s.both) P.push(...bodyPts(e.ex, e.ez, e.r + 0.35, h));
        if (A.move) P.push([A.move.x1, 0, A.move.z1]);
        if (A.shape) ground(A.shape, p, P);
      } else if (e.st === 'idle' && e.cool < 0.5) w = 20 + e.cool;
      else if (e.st === 'broken' && !e.bit) w = 15;
      Q.push({ w, P, on, e });
    }
    // the student, when it is what this is about
    for (const q of sim.inView || (sim.kid && sim.kid.st === 'now' ? [sim.kid] : []))
      Q.push({ w: 11, P: bodyPts(q.x, q.z, 0.6, 2) });
    for (const q of sim.after) Q.push({ w: q.T - q.t, P: ground2(q.shape, p) });
    for (const q of sim.zones) Q.push({ w: q.T - q.t, P: ground2({ t: 'disc', x: q.x, z: q.z, r: q.r, a0: 0 }, p) });
    for (const q of sim.shots) if (!q.own) Q.push({ w: 25, P: [[q.x, 1, q.z]] });
    Q.sort((a, b) => a.w - b.w);
    const base = 16.6 * (0.77 + clamp(far, 3, 11) * 0.03) * wide,
      cap = Math.max(base, asp < 0.8 ? 50 : asp < 1.3 ? 36 : 24);
    // the clear part of the screen is where the fight belongs
    const px = clamp((sx / n) * 1.1, land ? -land.x * 0.6 : -5, land ? land.x * 0.6 : 5),
      pz = clamp(sz / n, -3, 4.6),
      mid = (R.l + R.r) / 2,
      my = (R.b + R.t) / 2,
      want = (L) => pz + (my * L * T) / (s - my * T * c);
    let P = must,
      L = near(P, base, cap, asp, R, want) || base;
    this.lost.length = 0;
    for (const q of Q) {
      if (!q.P.length) continue;
      const M = P.concat(q.P),
        l = near(M, L, cap, asp, R, want);
      if (l) {
        P = M;
        L = l;
      } else if (q.on) this.lost.push(q.e);
    }
    // out at once, back in slowly, and never for the sake of a hand's breadth
    if (L > this.L) this.L = damp(this.L, L * 1.015, 5.5, dt);
    else if (L < this.L * 0.96) this.L = damp(this.L, L, 1.1, dt);
    const f = fit(P, Math.max(L, this.L), asp, R) || fit(must, this.L, asp, R);
    let tx = px - mid * this.L * T * asp,
      tz = want(this.L);
    if (f) {
      tz = clamp(tz, f.q0, f.q1);
      let [a, b] = f.at(tz);
      if (a > b) {
        // step back until the widest pair fits
        let u = tz,
          v = f.q1;
        for (let i = 0; i < 8; i++) {
          const m = (u + v) / 2,
            [i0, i1] = f.at(m);
          i0 > i1 ? (u = m) : (v = m);
        }
        tz = v;
        [a, b] = f.at(tz);
      }
      tx = clamp(tx, a, b);
    }
    this.x = damp(this.x, tx, 4.6, dt);
    this.z = damp(this.z, tz, 5, dt);
    // whatever else is still on its way, you are never the one left out
    const y = fit(must, this.L, asp, R);
    if (y) {
      this.z = clamp(this.z, y.q0, y.q1);
      const [a, b] = y.at(this.z);
      if (a < b) this.x = clamp(this.x, a, b);
    }
  }
}
const ground2 = (m, p) => {
  const L = [];
  ground(m, p, L);
  return L;
};
