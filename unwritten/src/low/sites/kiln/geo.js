// The kiln's shapes, in the stratified materials (world/strata.js): a chamber's shell of fired brick with ragged
// holes in it, the ribs over its back, arches in the Makers' dressed courses, walls and laid floors in the kiln's own
// frame (plan.js: s up the hill, p across it). Each returns geometry ready for mergeSed.

import * as THREE from 'three';
import { TAU, clamp, clamp01, lerp, noise2, noise3, fbm3 } from '../../../core/math.js';
import { ROW } from '../../../world/strata.js';
import { prism, rect } from '../../../world/sedgen.js';
import { YAW, UX, UZ, wx, wz, profK } from './plan.js';

/** A growing mesh: vertices with their layer coordinate, how open they lie (cavity) and wear. */
export class Skin {
  constructor() { this.p = []; this.e = []; this.i = []; }
  v(x, y, z, h, cav = 0.75, m = 0) { this.p.push(x, y, z); this.e.push(h, cav, m); return this.p.length / 3 - 1; }
  /** a in the kiln's frame. */
  l(s, p, y, h, cav, m) { return this.v(wx(s, p), y, wz(s, p), h, cav, m); }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  done() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(this.e, 3));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeVertexNormals(); return g;
  }
}

/** Points up a chamber's section at even steps along it: [k (how wide), h (0..1 of its height)]. */
function section(a, H, n) {
  const N = 160, P = []; let L = 0;
  for (let i = 0; i <= N; i++) { const x = i / N, k = profK(x); if (i) L += Math.hypot((k - P[i - 1][0]) * a, (x - P[i - 1][1]) * H); P.push([k, x, L]); }
  const out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const t = L * i / n; while (j < N - 1 && P[j + 1][2] < t) j++; const f = clamp01((t - P[j][2]) / (P[j + 1][2] - P[j][2] || 1)); out.push([lerp(P[j][0], P[j + 1][0], f), lerp(P[j][1], P[j + 1][1], f)]); }
  out[n] = [0, 1]; return out;
}

const tri = (x) => { const f = x - Math.floor(x); return f < 0.5 ? f * 2 : 2 - f * 2; };
/** The fired brick's place in the fired-clay column: only its reds, umbers and ochres, up and back down again. */
export const BR0 = 2.02, BR1 = 3.42;
export const brickH = (x) => lerp(BR0, BR1, tri(x));
/** Where ash has run to glass on the brick (the column's turquoise bed, past its darkest one). */
const GLASS = 3.68;

/** A chamber's shell. hole(ds, dp, y, th): the brick there is gone (ds, dp from its middle). yBot: its outside goes
 *  down to there. Brick courses: the fired-clay column, `cy` metres of it to a metre, from `c0`. */
export function shell(strata, C, { hole = () => false, yBot = C.f - 0.6, seg = 60, rows = 22, cy = 0.13, c0 = 0, amp = 0.05, glaze = true, seed = 1, inner = true, soot = 0.5, fire = null } = {}) {
  const K = new Skin(), col = strata.columns[ROW.WOOD], sec = section((C.a + C.b) / 2, C.H, rows), t = C.t, L = [[1, (yBot - C.f) / C.H], ...sec], n = L.length;
  const O = [], I = [];
  for (let j = 0; j < n; j++) {
    const [k, x] = L[j], y = C.f + x * C.H, yi = Math.max(C.f - 0.1, C.f + x * (C.H - t)); O.push([]); I.push([]);
    for (let i = 0; i < seg; i++) {
      const th = i / seg * TAU, c = Math.cos(th), s = Math.sin(th), g = x > 0.4 && glaze ? clamp01((x - 0.86 + 0.42 * (noise2(i * 0.55 + seed * 3, 4.2) - 0.35)) * 9) : 0, h = lerp(brickH(c0 + y * cy + (noise2(i * 0.35 + seed, j * 0.3) - 0.5) * 0.12), GLASS, g);
      const nz = fbm3(c * 3 + seed, y * 0.5, s * 3, 2) - 0.5, d = (col.relief(h) * amp + nz * 0.22) * (k > 0.02 ? 1 : 0), brick = noise3(i * 1.7, j * 2.3, seed) - 0.5;
      O[j].push(K.l(C.s + (C.a * k + d * k) * c, (C.b * k + d * k) * s, y + d * (1 - k) * 0.7, h, clamp01(0.7 + d * 1.6 + brick * 0.34), fire ? fire(C.a * k * c, C.b * k * s, y) : 0));
      if (inner) I[j].push(K.l(C.s + (C.a - t + d * 0.5) * k * c, (C.b - t + d * 0.5) * k * s, yi, brickH(c0 + 0.4 + y * cy * 1.3), clamp01(0.62 + brick * 0.3 - soot * x * 0.75), 0));
    }
  }
  const gone = (i, j) => { if (j >= n - 1 || j < 0) return j >= n - 1; const k = (L[j][0] + L[j + 1][0]) / 2, y = C.f + (L[j][1] + L[j + 1][1]) / 2 * C.H, th = (i + 0.5) / seg * TAU; return hole(Math.cos(th) * C.a * k, Math.sin(th) * C.b * k, y, th); };
  const G = []; for (let j = 0; j < n - 1; j++) { G.push([]); for (let i = 0; i < seg; i++) G[j].push(gone(i, j)); }
  const rim = (a, b, c, d) => { const V = [a, b, c, d].map((v) => K.v(K.p[v * 3], K.p[v * 3 + 1], K.p[v * 3 + 2], K.e[v * 3], 0.62)); K.q(V[0], V[1], V[2], V[3]); };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
    if (G[j][i]) continue; const e = (i + 1) % seg, w = (i + seg - 1) % seg;
    K.q(O[j][i], O[j + 1][i], O[j + 1][e], O[j][e]);
    if (!inner || j === 0) continue;
    K.q(I[j][i], I[j][e], I[j + 1][e], I[j + 1][i]);
    if (G[j][e]) rim(O[j][e], O[j + 1][e], I[j + 1][e], I[j][e]);
    if (G[j][w]) rim(O[j + 1][i], O[j][i], I[j][i], I[j + 1][i]);
    if (j + 1 < n - 1 && G[j + 1][i]) rim(O[j + 1][e], O[j + 1][i], I[j + 1][i], I[j + 1][e]);
    if (j > 1 && G[j - 1][i]) rim(O[j][i], O[j][e], I[j][e], I[j][i]);
  }
  return K.done();
}

/** A piece of chamber C's shell laid up again in other brick, standing a little proud of it: from bearing th, dth round and
 *  from x0 to x1 of its height, its edges toothed. h: its place in the column. */
export function patch(C, th, dth, x0, x1, h, seed = 1, hole = null) {
  const K = new Skin(), n = Math.max(3, Math.round(dth * C.a / 0.62)), m = Math.max(3, Math.round((x1 - x0) * C.H / 0.5)), at = (i, j, o) => { const x = lerp(x0, x1, j / m), k = profK(x), a = th + dth * i / n, y = C.f + x * C.H; return [C.s + (C.a * k + o) * Math.cos(a), (C.b * k + o) * Math.sin(a), y + o * (1 - k)]; };
  const on = (i, j) => i >= 0 && j >= 0 && i < n && j < m && !((i === 0 || i === n - 1 || j === 0 || j === m - 1) && noise2(i * 2.7 + seed, j * 3.1) > 0.52) && !(hole && hole(at(i + 0.5, j + 0.5, 0)[0] - C.s, at(i + 0.5, j + 0.5, 0)[1], at(i + 0.5, j + 0.5, 0)[2]));
  const V = (i, j, o, cav) => { const q = at(i, j, o + (o > 0 ? 0.05 * noise2(i * 1.3 + seed, j * 1.7) : 0)); return K.l(q[0], q[1], q[2], h + 0.05 * noise2(i, j + seed), cav, 0); }, out = 0.17;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (!on(i, j)) continue; K.q(V(i, j, out, 0.8), V(i, j + 1, out, 0.8), V(i + 1, j + 1, out, 0.8), V(i + 1, j, out, 0.8)); for (const [a, b, c, d, e, f] of [[-1, 0, i, j, i, j + 1], [1, 0, i + 1, j + 1, i + 1, j], [0, -1, i + 1, j, i, j], [0, 1, i, j + 1, i + 1, j + 1]]) if (!on(i + a, j + b)) K.q(V(c, d, out, 0.7), V(c, d, -0.2, 0.4), V(e, f, -0.2, 0.4), V(e, f, out, 0.7)); }
  return K.done();
}
/** A rib over a chamber's back at `ds` up the hill of its middle, in dressed stone, broken where hole() says. */
export function rib(strata, C, ds, { hole = () => false, w = 0.5, out = 0.2, sink = 0.35, n = 34, y0 = C.f, seed = 1 } = {}) {
  const K = new Skin(), P = [], u0 = Math.sqrt(Math.max(0, 1 - (ds / C.a) ** 2)), col = strata.columns[ROW.ARCH];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * i / n, dp = -Math.cos(a) * C.b * u0 * 1.0, r = Math.min(1, Math.hypot(ds / C.a, dp / C.b)), y = Math.max(y0, C.f + C.H * Math.pow(Math.max(0, 1 - Math.pow(r, 1.6)), 1 / 2.6));
    P.push([dp, i === 0 || i === n ? y0 : y]);
  }
  let run = null, len = 0;
  for (let i = 0; i <= n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)]; let tp = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tp, ty) || 1; tp /= l; ty /= l;
    if (i) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const np = -ty, ny = tp, gone = hole(ds, P[i][0], P[i][1]);          // (out of the back)
    const h = len * 0.4 + seed, d = col.relief(h) * 0.02, ring = [];
    for (const [side, o] of [[-1, -sink], [-1, out], [1, out], [1, -sink]]) { const e = o + (o > 0 ? d : 0); ring.push(K.l(C.s + ds + side * w / 2, P[i][0] + np * e, P[i][1] + ny * e, h, 0.8, 0)); }
    if (run && !gone) for (let k = 0; k < 3; k++) K.q(run[k], ring[k], ring[k + 1], run[k + 1]);
    if (run && gone) K.q(run[0], run[1], run[2], run[3]);
    if (!run && !gone && i) K.q(ring[3], ring[2], ring[1], ring[0]);
    run = gone ? null : ring;
  }
  const g = K.done(); fixOut(g, wx(C.s + ds, 0), C.f + 1, wz(C.s + ds, 0)); return g;
}
/** Winding set so the faces look away from (x, y, z) on the whole. */
export function fixOut(g, x, y, z) {
  const P = g.attributes.position, N = g.attributes.normal; let s = 0;
  for (let i = 0; i < P.count; i++) s += N.getX(i) * (P.getX(i) - x) + N.getY(i) * (P.getY(i) - y) + N.getZ(i) * (P.getZ(i) - z);
  if (s < 0) flip(g); return g;
}
export function flip(g) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); return g; }

/** An arch in dressed courses: an opening w wide and h high (its head round) in a frame out to `outer(u)`; looks
 *  along (nx, nz) (world). u runs from one foot, over, to the other. outer: null (a band of `band`), or
 *  (u, e) => [across, up]. */
export function arch(strata, { x, z, y, nx, nz, w, h, band = 0.5, depth = 0.6, outer = null, nu = 26, nv = 3, c0 = 0, seed = 1, scale = 1, row = ROW.ARCH, back = false }) {
  const K = new Skin(), hw = w / 2, spring = h - hw, tx = nz, tz = -nx, col = strata.columns[row], legs = 0.5 * spring / (spring + hw * Math.PI / 2);
  const E = (u, o = 0) => {
    if (u < legs) return [-(hw + o), spring * u / legs]; if (u > 1 - legs) return [hw + o, spring * (1 - u) / legs];
    const a = Math.PI * (u - legs) / (1 - 2 * legs); return [-Math.cos(a) * (hw + o), spring + Math.sin(a) * (hw + o)];
  };
  const at = (e, d, hh, cav) => K.v(x + tx * e[0] + nx * d, y + e[1], z + tz * e[0] + nz * d, hh, cav);
  const F = [], B = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu, e = E(u), o = outer ? outer(u, e) : E(u, band); F.push([]); B.push([]);
    for (let j = 0; j <= nv; j++) {
      const v = j / nv, q = [lerp(e[0], o[0], v), lerp(e[1], o[1], v)], L = Math.hypot(o[0] - e[0], o[1] - e[1]), hh = c0 + v * L * scale + 0.02 * noise2(u * 30, seed), d = col.relief(hh) * 0.025;
      F[i].push(at(q, d, hh, 0.78 + d * 4)); if (back) B[i].push(at(q, -depth - d, hh, 0.7));
    }
    F[i].in = [at(e, 0, c0, 0.7), at(e, -depth, c0 + depth * scale, 0.55)]; F[i].out = [at(o, 0, c0 + 1.3, 0.75), at(o, -depth, c0 + 1.3 + depth * scale, 0.7)];
  }
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) { K.q(F[i][j], F[i][j + 1], F[i + 1][j + 1], F[i + 1][j]); if (back) K.q(B[i][j], B[i + 1][j], B[i + 1][j + 1], B[i][j + 1]); }
    K.q(F[i].in[1], F[i].in[0], F[i + 1].in[0], F[i + 1].in[1]); K.q(F[i].out[0], F[i].out[1], F[i + 1].out[1], F[i + 1].out[0]);
  }
  const g = K.done(), N = g.attributes.normal, a = F[(nu / 2) | 0][1]; if (N.getX(a) * nx + N.getZ(a) * nz < 0) flip(g); return g;
}

/** A standing face along a line of [s, p] points, from y0 to y1, looking to the side (os, op). Courses of `row`. */
export function face(strata, pts, y0, y1, os, op, { row = ROW.STONE, seg = 0.8, rowH = 0.36, amp = 0.07, cy = 1, c0 = 0, seed = 1, batter = 0, world = false, m = 0 } = {}) {
  const K = new Skin(), col = strata.columns[row], L = [];
  for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = [pts[k], pts[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / seg)); for (let i = k ? 1 : 0; i <= n; i++) L.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); }
  const nv = Math.max(1, Math.round((y1 - y0) / rowH)), V = [];
  for (const [s, p] of L) {
    const r = [];
    for (let j = 0; j <= nv; j++) {
      const y = lerp(y0, y1, j / nv), X = wx(s, p), Z = wz(s, p), h = world ? y + strata.warp(X, y, Z) : c0 + y * cy, nb = noise3(X * 0.9 + seed, y * 1.3, Z * 0.9) - 0.5;
      const d = j === nv ? 0 : col.relief(h, world ? 0.1 : 0) * amp + nb * amp * 1.6, o = d + batter * (1 - j / nv); r.push(K.l(s + os * o, p + op * o, y, h, clamp01(0.7 + d * 2.2 + nb * 0.25), m));
    }
    V.push(r);
  }
  for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j < nv; j++) K.q(V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]);
  const g = K.done(), N = g.attributes.normal; let d = 0; const ox = os * UX - op * UZ, oz = os * UZ + op * UX; for (let i = 0; i < N.count; i++) d += N.getX(i) * ox + N.getZ(i) * oz; if (d < 0) flip(g); return g;
}

/** A laid floor: a sheet at y over [s0, s1] x [p0, p1], only where in(s, p); joints and wear in its shade. */
export function sheet(strata, s0, s1, p0, p1, y, { seg = 1.0, inside = null, coord = null, wear = null, cav = null, lift = null } = {}) {
  const K = new Skin(), n = Math.max(1, Math.round((s1 - s0) / seg)), m = Math.max(1, Math.round((p1 - p0) / seg)), V = [];
  for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= m; j++) { const s = lerp(s0, s1, i / n), p = lerp(p0, p1, j / m); V[i].push(K.l(s, p, y + (lift ? lift(s, p) : 0), coord ? coord(s, p) : s * 0.31, cav ? cav(s, p) : 0.74 + 0.2 * (noise2(s * 1.1, p * 1.1) - 0.5), wear ? wear(s, p) : 0)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (inside && !inside(lerp(s0, s1, (i + 0.5) / n), lerp(p0, p1, (j + 0.5) / m))) continue; K.q(V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]); }
  const g = K.done(), N = g.attributes.normal; if (N.count && g.index.count && N.getY(g.index.array[0]) < 0) flip(g); return g;
}

/** Paving: every stone its own, laid in courses across the kiln, a little up or down of its neighbour. Over a sheet. */
export function pavers(s0, s1, p0, p1, y, { l = 1.25, w = 0.8, inside = () => true, coord, seed = 1, gap = 0.035, up = 0.03, gone = 0.03 } = {}) {
  const K = new Skin(), n = Math.max(1, Math.round((s1 - s0) / w)), dw = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const a = s0 + i * dw, b = a + dw; let p = p0 - noise2(i * 3.7, seed) * l;
    while (p < p1) {
      const q = p + l * (0.75 + 0.6 * noise2(i * 5.1 + seed, p * 2.3)), c = Math.max(p, p0), d = Math.min(q, p1), r = noise2(i * 7.3 + seed, p * 9.1), r2 = noise2(p * 6.3, i * 4.7 + seed); p = q;
      if (d - c < 0.2 || r < gone * 2.2 || !(inside(a, c) && inside(b, c) && inside(a, d) && inside(b, d))) continue;
      const h = coord((a + b) / 2, (c + d) / 2, r), e = y + (r2 - 0.45) * up, t = (r - 0.5) * up * 0.8, cav = 0.72 + (r2 - 0.5) * 0.35, V = [K.l(a + gap, c + gap, e - t, h, cav), K.l(a + gap, d - gap, e + t, h + 0.02, cav), K.l(b - gap, d - gap, e + t, h + 0.03, cav), K.l(b - gap, c + gap, e - t, h, cav)];
      K.q(V[0], V[1], V[2], V[3]);
    }
  }
  const g = K.done(), N = g.attributes.normal; if (N.count && N.getY(0) < 0) flip(g); return g;
}

/** A block in the kiln's frame (dressed courses), its corners worn. */
export function block(strata, s0, s1, p0, p1, y0, y1, o = {}) {
  const s = (s0 + s1) / 2, p = (p0 + p1) / 2;
  return prism(strata, { row: ROW.ARCH, outline: rect(wx(s, p), wz(s, p), (s1 - s0) / 2, (p1 - p0) / 2, YAW + (o.turn || 0)), y0, y1, rowH: 0.42, maxSeg: 1.5, amp: 0.03, erosion: 0.04, fracture: 0.04, chamfer: 0.07, coord: (q) => q.y * 0.55 + (o.c0 || 0), ...o });
}
void clamp;
