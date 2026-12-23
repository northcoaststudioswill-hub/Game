// The loose things' shapes (scatter.js): each one geometry (position, normal, aSed), flat-sided, a few dozen triangles.
// Local: y up from the ground, x down the wind. aSed.x: metres of column from the bed it lies at; z: 2 and more, sand.

import * as THREE from 'three';
import { TAU, lerp, makeRng } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { rowed } from '../wild/mats.js';

class G {
  constructor() { this.p = []; this.s = []; this.i = []; }
  face(P, h, cav, z = 0) { const o = this.p.length / 3; for (const q of P) { this.p.push(q[0], q[1], q[2]); this.s.push(typeof h === 'function' ? h(q) : h, typeof cav === 'function' ? cav(q) : cav, typeof z === 'function' ? z(q) : z); } for (let k = 1; k + 1 < P.length; k++) this.i.push(o, o + k, o + k + 1); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(this.s, 3)); g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
/** A chip of a bed: n sides, its top a little smaller, tipped, sunk. */
function chip(g, r, x, z, R, h, n, lay, { sink = 0.25, tip = 0.3, yaw = r() * TAU, sx = 1.3 } = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), tx = (r() - 0.5) * tip, tz = (r() - 0.5) * tip, A = [], B = [];
  for (let i = 0; i < n; i++) { const a = (i + 0.55 * (r() - 0.5)) / n * TAU, q = R * (0.8 + 0.35 * r()), u = Math.cos(a) * q * sx, v = Math.sin(a) * q, k = 0.7 + 0.18 * r(); for (const [L, m, y] of [[A, 1, -h * sink], [B, k, h * (1 - sink)]]) { const X = (u * c + v * s) * m, Z = (v * c - u * s) * m; L.push([x + X, y + (X * tx + Z * tz), z + Z]); } }
  g.face(B.slice().reverse(), lay + h * 0.5, 0.92); for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.face([A[i], B[i], B[j], A[j]], (q) => lay + q[1] * 0.8, (q) => (q[1] < h * 0.3 ? 0.5 : 0.78)); }
}
/** A handful of gravel: chips of several beds, thick in the middle. */
export function gravelGeo() { const g = new G(), r = makeRng(311); for (let k = 0; k < 8; k++) { const a = k * 2.4, d = 0.52 * Math.sqrt(k / 8) + 0.04 * r(); chip(g, r, Math.cos(a) * d, Math.sin(a) * d, lerp(0.034, 0.1, r() * r()) * (k ? 1 : 1.35), 0.03 + 0.05 * r(), 4 + (k & 1), [0, 0, 0.4, -0.7, 0, 1.6, -1.3, 0.2][k]); } return g.done(); }
/** One block come off a bed, with what the wind has laid in its lee. */
export function blockGeo() {
  const g = new G(), r = makeRng(97), n = 6, R = []; for (const [y, k] of [[-0.12, 0.98], [0.13, 1.04], [0.32, 0.7]]) R.push(Array.from({ length: n }, (_, i) => { const a = (i + 0.4 * (r() - 0.5)) / n * TAU, q = 0.33 * k * (0.86 + 0.26 * r()); return [Math.cos(a) * q * 1.2, y + (y > 0.2 ? 0.08 * (r() - 0.5) : 0), Math.sin(a) * q]; }));
  const h = (q) => q[1] * 0.9; for (let b = 0; b < 2; b++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.face([R[b][i], R[b + 1][i], R[b + 1][j], R[b][j]], h, (q) => (q[1] < 0 ? 0.46 : 0.82)); } g.face(R[2].slice().reverse(), h, 0.94);
  chip(g, r, -0.42, 0.3, 0.09, 0.09, 4, 0.05); chip(g, r, 0.02, -0.5, 0.07, 0.07, 4, 0);
  // the tail: a low ridge going down to nothing, two sides of it
  const T = [[0.24, 0.17, 0], [0.62, 0.115, 0.02], [1.35, 0.0, 0.05]], w = [0.3, 0.27, 0.03]; const sd = (q) => (q[1] > -0.02 ? 2.7 : 2); const e = (i, s) => [T[i][0] + (i ? 0 : -0.1), -0.03, T[i][2] + s * w[i]];
  for (let i = 0; i < 2; i++) { g.face([T[i], T[i + 1], e(i + 1, -1), e(i, -1)], h, 0.84, sd); g.face([e(i, 1), e(i + 1, 1), T[i + 1], T[i]], h, 0.84, sd); }
  // (and a little banked up before it)
  g.face([[-0.72, -0.03, 0.02], [-0.3, -0.03, 0.4], [-0.27, 0.07, 0]], h, 0.84, sd); g.face([[-0.72, -0.03, 0.02], [-0.27, 0.07, 0], [-0.3, -0.03, -0.4]], h, 0.84, sd); return g.done();
}
/** The edge of a bed where it comes out of the slope: slabs along it (z), broken apart, looking down the slope (+x), and
 *  what has come off them below. Its back goes into the ground. */
export function ledgeGeo() {
  const g = new G(), r = makeRng(53); let z = -0.84;
  for (let k = 0; k < 4; k++) {
    const L = [0.5, 0.3, 0.52, 0.36][k], x = [0.08, -0.03, 0.03, 0.12][k] * 1.4, h = [0.06, 0.045, 0.055, 0.03][k], z1 = z + L - 0.02, d = -0.4, j = (r() - 0.5) * 0.12, y0 = -0.16, a = [x, h, z], b = [x + j, h - 0.01, z1], ka = [x - 0.05, y0, z + 0.02], kb = [x + j - 0.05, y0, z1 - 0.02], c = [d, h - 0.06, z1], e = [d, h - 0.05, z];
    const H = (q) => (q[1] > 0 ? -0.04 : -0.2); g.face([e, c, b, a], (q) => q[1], 0.86, 2); g.face([ka, a, b, kb], H, (q) => (q[1] > 0 ? 0.86 : 0.42)); g.face([kb, b, c, [d, y0, z1]], H, 0.62); g.face([[d, y0, z], e, a, ka], H, 0.62); z += L + 0.01;
  }
  chip(g, r, 0.32, -0.42, 0.11, 0.09, 5, -0.05); chip(g, r, 0.46, 0.3, 0.075, 0.06, 4, -0.05); chip(g, r, 0.27, 0.62, 0.09, 0.08, 4, -0.05); return g.done();
}
/** Plates of dried clay that have curled up off the ground at their edges. */
export function plateGeo() {
  const g = new G(), r = makeRng(29); for (const [x, z, R] of [[0, 0, 0.2], [0.36, 0.09, 0.17], [-0.2, 0.33, 0.18], [0.16, -0.36, 0.17], [-0.36, -0.12, 0.14], [0.2, 0.42, 0.12]]) {
    const n = 6, P = [], a0 = r() * TAU, tilt = r() * TAU, lift = 0.035 + 0.045 * r(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, q = R * (0.86 + 0.24 * r()); P.push([x + Math.cos(a) * q, 0.016 + lift * (0.45 + 0.55 * Math.cos(a - tilt)), z + Math.sin(a) * q]); }
    const c = [x, 0.006, z]; for (let i = 0; i < n; i++) { const b = P[i], d = P[(i + 1) % n]; g.face([c, d, b], 0, (q) => (q === c ? 0.72 : 0.98), 0.7); g.face([[b[0], b[1] - 0.022, b[2]], b, d, [d[0], d[1] - 0.022, d[2]]], 0, 0.3, 0.3); }
  } return g.done();
}
/** Broken ware: curved bits of the wall of a jar, glazed on the one side. teal, clay: layer heights in the arch row. */
export function sherdGeo(teal, clay) {
  const g = new G(), r = makeRng(83); for (const [x, z, s] of [[0, 0, 0.12], [0.2, 0.13, 0.08], [-0.16, 0.2, 0.09], [0.08, -0.24, 0.07], [-0.24, -0.12, 0.06]]) {
    const yaw = r() * TAU, c = Math.cos(yaw), q = Math.sin(yaw), tp = (r() - 0.5) * 0.5, up = r() < 0.7, cv = s * 0.35, t = rowed(ROW.ARCH, up ? teal : clay), P = [[-1, -0.7], [-0.9, 0.8], [0.05, 0.65 + 0.3 * r()], [1, 0.7], [0.85, -0.9], [0, -0.75]].map(([u, v]) => { const X = u * s, Z = v * s * 0.8, y = 0.012 + (up ? cv * (1 - u * u) : cv * u * u) + Math.abs(tp) * s * 0.5 + tp * X; return [x + X * c + Z * q, y, z + Z * c - X * q]; });
    g.face([P[0], P[1], P[2], P[5]], t, 0.95); g.face([P[5], P[2], P[3], P[4]], t, 0.95); const D = P.map((p) => [p[0], p[1] - 0.02, p[2]]); for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; g.face([D[i], D[j], P[j], P[i]].reverse(), rowed(ROW.ARCH, clay), 0.62); }
  } return g.done();
}
