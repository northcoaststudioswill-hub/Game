// The Hod's body: Sedimentary Reality, walking. One surface function (Hill) makes the mesh, tells his hands where the rock
// is and tells the ground where its back is, so what is seen, held and stood on are the same thing.
//
// Everything is in its own space: x to its left, y up from its middle, z the way it goes. Each piece is a stack of real
// beds out of the master column (world/strata.js), each its own strip of wall with a sharp ledge to the next.

import * as THREE from 'three';
import { TAU, lerp, clamp01, smoothstep, noise2, noise3 } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { rowed } from '../wild/mats.js';
import { members, Geo } from '../forms/rock.js';
import { BODY, STACKS, LOAD, THIGH, SHIN, ANKLE } from './plan.js';

/** Beds between two layer heights, as local heights: [{ a, b, hard, k }]. */
export function bedsOf(strata, h0, y0, y1, minT) {
  const out = []; for (const m of members(strata, minT)) { const a = Math.max(y0, m.a - h0 + y0), b = Math.min(y1, m.b - h0 + y0); if (b - a > 0.04) out.push({ a, b, hard: m.hard, k: m.k }); } return out;
}
const PROFILE = [[0, 0.66], [0.12, 0.86], [0.42, 1], [0.78, 0.985], [1, 0.9]];
function profile(t) { t = clamp01(t); for (let i = 1; i < PROFILE.length; i++) if (t <= PROFILE[i][0]) { const a = PROFILE[i - 1], b = PROFILE[i], u = (t - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], u * u * (3 - 2 * u)); } return PROFILE[PROFILE.length - 1][1]; }

/** The body's own surface: a hill's flank all the way round, by the angle round it (0: ahead, +: to its left) and the height. */
export class Hill {
  constructor(strata) { this.beds = bedsOf(strata, BODY.bed, BODY.y0, BODY.y1, 0.4); this.rest = this.beds.reduce((q, b) => (b.hard > 0.75 && b.b < 1.4 && b.b > -0.6 ? b : q), null); }
  plan(a) { const s = Math.abs(Math.sin(a)) / BODY.hx, c = Math.abs(Math.cos(a)) / BODY.hz; return Math.pow(Math.pow(s, 2.7) + Math.pow(c, 2.7), -1 / 2.7); }
  bed(y) { const B = this.beds; for (const b of B) if (y <= b.b) return b; return B[B.length - 1]; }
  /** The gullies water has cut down its flanks: 0 none .. 1 the bed of one. */
  gully(a) { const n = noise2(Math.sin(a) * 2.7 + 11.3, Math.cos(a) * 2.7 + 4.1), k = 1 - Math.abs(n - 0.5) * 9; return k > 0 ? k * k * (3 - 2 * k) : 0; }
  /** How far a bed stands out where it is: the bed's own hardness, and the block of it this is, cut along its joints. */
  out(b, a) { const j = b.hard > 0.7 ? Math.floor(noise2(Math.sin(a) * 4.1 + b.k * 9.7, Math.cos(a) * 4.1 - b.k * 5.3) * 6.99) : Math.floor(noise2(Math.sin(a) * 2.4 - b.k * 3.1, Math.cos(a) * 2.4 + b.k * 7.9) * 3.99); return (b.hard - 0.55) * 0.5 + ((j * 0.618 + b.k * 0.37) % 1 - 0.5) * 0.2 + (noise3(Math.sin(a) * 3, b.k * 0.7, Math.cos(a) * 3) - 0.5) * 0.35 - this.gully(a) * (b.hard > 0.7 ? 0.42 : 0.8); }
  r(a, y, b = this.bed(y)) { return this.plan(a) * profile((y - BODY.y0) / (BODY.y1 - BODY.y0)) + this.out(b, a); }
  at(a, y, out, off = 0) { const r = this.r(a, y) + off; return out.set(Math.sin(a) * r, y, Math.cos(a) * r); }
  /** Which way the flank looks there, in plan (smooth: the outline's, not each block's). */
  normal(a, out) { const e = 0.04, r0 = this.plan(a - e), r1 = this.plan(a + e), tx = Math.sin(a + e) * r1 - Math.sin(a - e) * r0, tz = Math.cos(a + e) * r1 - Math.cos(a - e) * r0, l = Math.hypot(tx, tz) || 1; return out.set(-tz / l, 0, tx / l); }
  /** Metres along the flank a radian is worth. */
  per(a) { const e = 0.04, r0 = this.plan(a - e), r1 = this.plan(a + e); return Math.hypot(Math.sin(a + e) * r1 - Math.sin(a - e) * r0, Math.cos(a + e) * r1 - Math.cos(a - e) * r0) / (2 * e); }
  edge(a) { return this.r(a, BODY.y1 - 0.01); }
  /** Its back: a low dome. q: how far out, 0 the middle .. 1 the edge. */
  back(x, z) { const q = Math.min(1, Math.hypot(x, z) / this.edge(Math.atan2(x, z))); return BODY.y1 + 0.34 * (1 - q * q) + 0.05 * (noise2(x * 0.9, z * 0.9) - 0.5) * (1 - q); }
}

const H = (h) => rowed(ROW.STONE, h);
/** A stack of beds about the y axis: R(a, y, bed) -> metres out; top(x, z) and foot(x, z) close it. */
function stack(G, beds, h0, n, R, { top = null, foot = null, rings = 5, cx = 0, cz = 0, flat = 0.9 } = {}) {
  const y0 = beds[0].a, P = (a, y, b) => { const r = R(a, y, b); return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; }, c = (y) => h0 + (y - y0); let up = null;
  const quad = (A, B) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; G.i.push(A[i], A[j], B[i], A[j], B[j], B[i]); } };
  beds.forEach((b, q) => {
    const mid = b.b - b.a > 0.7 ? [0.33, 0.7] : [0.5], ys = [b.a + 0.004, ...mid.map((t) => lerp(b.a, b.b, t)), b.b - 0.004], L = [];
    ys.forEach((y, k) => { const row = []; for (let i = 0; i < n; i++) { const p = P(i / n * TAU, y, b); row.push(G.v(p[0], p[1], p[2], H(c(y)), k === 0 ? 0.5 : k === ys.length - 1 ? 0.97 : 0.78 + 0.1 * (b.hard > 0.7 ? 1 : 0))); } L.push(row); });
    for (let k = 0; k + 1 < L.length; k++) quad(L[k], L[k + 1]);
    // the ledge (or the overhang) between this bed and the one under it: its own vertices, so its edge is sharp
    if (up) { const A = [], B = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, p = P(a, up.y, up.b), s = P(a, ys[0], b); A.push(G.v(p[0], up.y, p[2], H(c(up.y - 0.02)), 0.93)); B.push(G.v(s[0], ys[0], s[2], H(c(up.y - 0.02)), 0.5)); } quad(A, B); }
    up = { y: ys[ys.length - 1], b };
  });
  const lid = (f, y, b, flip, cav) => {
    const h = c(y) - (flip ? 0 : 0.03), L = []; for (let r = 0; r <= rings; r++) { const row = [], k = 1 - r / rings; for (let i = 0; i < (r === rings ? 1 : n); i++) { const p = P(i / n * TAU, y, b), x = cx + (p[0] - cx) * k, z = cz + (p[2] - cz) * k; row.push(G.v(x, r ? f(x, z) : y, z, H(flip ? h + (y - f(x, z)) * 2.6 + 0.5 * noise2(x * 0.7, z * 0.7) : h + (r ? 0.05 * noise2(x, z) : 0)), cav)); } L.push(row); }
    for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = L[r][i], b2 = L[r][j]; if (r === rings - 1) { const m = L[rings][0]; if (flip) G.i.push(a, m, b2); else G.i.push(a, b2, m); } else { const d = L[r + 1][i], e = L[r + 1][j]; if (flip) G.i.push(a, d, b2, b2, d, e); else G.i.push(a, b2, d, b2, e, d); } }
  };
  lid(top || (() => up.y), up.y, up.b, false, flat); lid(foot || (() => y0), beds[0].a + 0.004, beds[0], true, 0.32);
}

/** The hill itself, its back and belly. */
export function bodyGeo(strata, hill) {
  const G = new Geo();
  stack(G, hill.beds, BODY.bed, 84, (a, y, b) => hill.r(a, y, b), { top: (x, z) => hill.back(x, z), foot: (x, z) => { const q = Math.hypot(x, z) / hill.r(Math.atan2(x, z), BODY.y0 + 0.01); return BODY.y0 - 0.5 * (1 - q * q); }, rings: 7 });
  // what is left on its rump of the ground it was cut from: two stacks, each under a hard cap (plan.js STACKS)
  for (const s of STACKS) { const y = hill.back(s.x, s.z) - 0.12, B = bedsOf(strata, s.bed, y, y + s.h + 0.12, 0.1); stack(G, B, s.bed, 12, (a, q, b) => { const t = (q - y) / s.h; return s.r * lerp(1.25, 0.72, smoothstep(0, 0.75, t)) * (t > 0.78 ? 1.5 : 1) + (b.hard - 0.5) * 0.16 + 0.12 * (noise3(Math.sin(a) * 2 + s.x, b.k, Math.cos(a) * 2) - 0.5); }, { rings: 2, cx: s.x, cz: s.z }); }
  return G.done();
}
/** The bed on its back, in its own space (its foot at y 0). */
export const loadR = (a) => { const s = Math.abs(Math.sin(a)) / LOAD.hx, c = Math.abs(Math.cos(a)) / LOAD.hz; return Math.pow(Math.pow(s, 9) + Math.pow(c, 9), -1 / 9); };
export function loadGeo(strata) {
  const G = new Geo(), h = LOAD.y1 - LOAD.y0, B = bedsOf(strata, LOAD.bed, 0, h, 0.12);
  // (points every so far along its sides, not every so many degrees: it is a slab)
  stack(G, B, LOAD.bed, 64, (a, y, b) => loadR(a) - 0.02 + (b.hard - 0.5) * 0.12 + 0.1 * (noise3(Math.sin(a) * 5, b.k, Math.cos(a) * 5) - 0.5), { top: (x, z) => h + 0.04 * (noise2(x * 2, z * 2) - 0.5), rings: 6 }); return G.done();
}
function pillar(strata, h0, len, r, n, minT, sq = 1) {
  const G = new Geo(), B = bedsOf(strata, h0, 0, len, minT);
  stack(G, B, h0, n, (a, y, b) => r(y / len) * (1 + (sq - 1) * Math.abs(Math.cos(a))) + (b.hard - 0.5) * 0.24 + 0.16 * (((Math.floor(noise2(Math.sin(a) * 2 + b.k * 3.3, Math.cos(a) * 2 + b.k) * 4.99) * 0.618 + b.k * 0.37) % 1) - 0.5), { rings: 2 });
  return G.done();
}
/** A leg's two lengths, each standing on its lower end, and its foot, flat, with a rim worn round. */
export const thighGeo = (st) => pillar(st, 40.4, THIGH - 0.5, (t) => lerp(0.98, 1.6, smoothstep(0, 1, t)), 16, 0.3, 1.12);
export const shinGeo = (st) => pillar(st, 53.0, SHIN - 0.55, (t) => 1.12 - 0.22 * Math.sin(t * Math.PI) - 0.12 * t, 14, 0.3);
export const footGeo = (st) => pillar(st, 44.3, ANKLE, (t) => lerp(1.62, 1.12, smoothstep(0.25, 1, t)), 18, 0.2);
/** A joint's plates, about the pin they turn on (y), with gaps between them for what is lit inside. */
export const jointGeo = (st) => { const G = new Geo(), w = [[-0.98, -0.72, 0.78], [-0.6, -0.3, 0.98], [-0.18, 0.18, 1.04], [0.3, 0.6, 0.98], [0.72, 0.98, 0.78]]; w.forEach(([a, b, r], i) => stack(G, [{ a, b, hard: 1, k: i }], 47 + a * 1.4, 16, (q, y) => r + (y > (a + b) / 2 ? -0.03 : 0.02), { rings: 1, flat: 0.45 })); return G.done(); };
/** One drum of its neck. */
export const neckGeo = (st) => { const g = pillar(st, 3.0, 0.98, (t) => 1.02 - 0.24 * Math.abs(t - 0.5), 14, 0.16); g.translate(0, -0.49, 0); return g; };
/** Its head: a long flat block, the tamper it closed the beds with; heavier behind than before. */
export function headGeo(st) {
  const G = new Geo(), h0 = 23.7, B = bedsOf(st, h0, -0.75, 0.85, 0.16);
  stack(G, B, h0, 34, (a, y, b) => { const s = Math.abs(Math.sin(a)) / 1.25, c = Math.abs(Math.cos(a)) / 1.95, t = clamp01((y + 0.75) / 1.6), r = Math.pow(Math.pow(s, 4.5) + Math.pow(c, 4.5), -1 / 4.5); return r * (1.06 - 0.3 * t * t * (0.6 + 0.4 * Math.max(0, Math.cos(a)))) + (b.hard - 0.5) * 0.14 + 0.05 * (noise3(Math.sin(a) * 3, b.k, Math.cos(a) * 3) - 0.5); }, { rings: 3, cz: 0.55 });
  return G.done();
}
