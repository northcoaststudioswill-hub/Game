// The rock's own makers: faces, masses and boulders cut by the beds. The generators in world/sedgen.js displace an even
// grid; these are for country, and build the beds themselves: each member of the master column (a thick hard bed, or a
// packet of thin soft ones) is its own strip of wall, standing out or cut back, with a sharp ledge between it and the
// next, and each hard bed is split along its joints into blocks that stand out by different amounts. So a cliff reads as
// courses from far off, and costs a few triangles a metre. All in world space, all with aSed from the one master column
// (world/strata.js), so a band can be followed from the ground up a wall and across a gap to the next.
//
// (The column is written from y -24 up and does not repeat in code, only in the shader: down here, at -80, asking it for
// its relief gives the same bed every time. So the members are laid out again below it, a span down: MEMBERS.)
//
// `lod`: 1 as he sees it close; larger, coarser (the far mesh).

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, noise2, noise3 } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';

const MEMBERS = new Map();
/** The column's members at least about minT thick: { a, b (layer coordinates), hard 0..1, k }, from a span below its foot up. */
export function members(strata, minT) {
  const key = Math.round(minT * 100); let L = MEMBERS.get(key); if (L) return L;
  const C = strata.columns[ROW.STONE], one = []; let cur = null;
  for (const b of C.beds) {
    const thick = b.hard > 0.7 && b.t > Math.max(0.4, minT * 0.7), t = cur ? cur.b - cur.a : 0;
    // (a thick bed is always its own; the thin ones go together until there is enough of them, or a thick one comes)
    if (cur && (t < minT * 0.45 || (!thick && !cur.thick && t < minT * 1.5))) { cur.hard = (cur.hard * t + b.hard * b.t) / (t + b.t); cur.b = C.y0 + b.b; cur.thick = cur.thick || thick; }
    else one.push(cur = { a: C.y0 + b.a, b: C.y0 + b.b, hard: b.hard, thick });
  }
  for (const m of one) m.hard = m.thick ? Math.max(0.75, m.hard) : m.hard * 0.8;
  L = []; for (const k of [-1, 0]) one.forEach((m, i) => L.push({ a: m.a + k * C.span, b: m.b + k * C.span, hard: m.hard, k: i }));
  MEMBERS.set(key, L); return L;
}
export class Geo {
  constructor() { this.p = []; this.s = []; this.i = []; }
  v(x, y, z, h, cav, sand = 0) { this.p.push(x, y, z); this.s.push(h, cav, sand); return this.p.length / 3 - 1; }
  done() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('aSed', new THREE.BufferAttribute(new Float32Array(this.s), 3));
    g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeVertexNormals(); return g;
  }
}
const _o = [0, 0, 0];
/**
 * The wall itself. cols: [{ x, z, bot, top }]; at(i, y, d, out): where column i is at height y, standing out by d.
 * Returns each column's own standing-out at its top (and .foot: at its foot). `flip` turns it to face the other way.
 */
function wall(G, strata, cols, closed, at, flip, { amp = 0.3, erosion = 0.24, freq = 0.16, fracture = 0.3, minBed = 0.7, seed = 1, limit = 9, coarse = minBed > 1.8 } = {}) {
  const n = cols.length, W = new Float32Array(n), endD = new Float32Array(n), foot = endD.foot = new Float32Array(n), s = seed * 7.3; let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) { const c = cols[i]; W[i] = strata.warp(c.x, (c.bot + c.top) / 2, c.z); lo = Math.min(lo, c.bot + W[i]); hi = Math.max(hi, c.top + W[i]); }
  const M = members(strata, minBed), nn = closed ? n : n - 1, prev = new Float32Array(n), had = new Uint8Array(n), was = new Float32Array(n), wasL = new Float32Array(n);
  const tri = (a, b, c) => { if (flip) G.i.push(a, c, b); else G.i.push(a, b, c); };
  for (const m of M) {
    if (m.b <= lo || m.a >= hi) continue;
    const t = m.b - m.a, rows = coarse ? 2 : t > 1.5 ? 4 : t > 0.8 ? 3 : 2, hard = m.hard, base = (hard - 0.55) * 2.1 * amp, D = new Float32Array(n), B = new Float32Array(n), ya = new Float32Array(n), yb = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const c = cols[i]; ya[i] = clamp(m.a - W[i], c.bot, c.top); yb[i] = clamp(m.b - W[i], c.bot, c.top);
      if (yb[i] - ya[i] < 1e-3) { B[i] = -1; D[i] = prev[i]; continue; }
      // which block of the bed this is, and how far that one stands out
      const j = hard > 0.6 ? Math.floor(noise2(c.x * 0.31 + m.k * 9.7, c.z * 0.31 - m.k * 5.3) * 6.99) : Math.floor(noise2(c.x * 0.19 - m.k * 3.1, c.z * 0.19 + m.k * 7.9) * 3.99); B[i] = j;
      const blk = hard > 0.6 ? ((j * 0.618 + m.k * 0.37) % 1 - 0.55) * fracture * 1.5 : ((j * 0.41 + m.k * 0.23) % 1 - 0.5) * fracture * 0.6;
      D[i] = clamp(base + blk + (noise3(c.x * freq + s, m.a * 0.24, c.z * freq - s) - 0.5) * 2.4 * erosion, -limit, limit);
    }
    // where a hard bed is split, the joint is a corner: the block before it ends at the joint (DL) and the next begins (D)
    const DL = D.slice(), lip = hard > 0.6 && rows > 2 ? 0.16 * amp : 0, lipT = hard > 0.6 && rows > 2 ? 0.11 * amp : 0;
    if (!coarse && hard > 0.6) for (let i = 0; i < n; i++) { const k = i ? i - 1 : closed ? n - 1 : -1; if (k >= 0 && B[i] >= 0 && B[k] >= 0 && B[i] !== B[k] && Math.abs(D[i] - D[k]) > 0.04 && yb[i] < cols[i].top - 1e-3 && yb[k] < cols[k].top - 1e-3) DL[i] = D[k]; }
    // the ledge between this one and the one below
    // (from far off a slope does for it)
    if (!coarse) for (let q = 1; q <= nn; q++) {
      const i = q % n, k = q - 1; if (!closed && q >= n) break; if (B[i] < 0 || B[k] < 0 || !had[i] || !had[k]) continue;
      const put = (c, w0, d) => { const h = ya[c] + W[c], over = D[c] > prev[c]; at(c, ya[c], w0, _o); const a = G.v(_o[0], _o[1], _o[2], h, over ? 0.32 : 0.6); at(c, ya[c], d - lip, _o); G.v(_o[0], _o[1], _o[2], h, over ? 0.55 : 0.9); return a; };
      const a = put(k, was[k], D[k]), b = put(i, wasL[i], DL[i]); tri(a, a + 1, b); tri(b, a + 1, b + 1);
    }
    // its own strip: new vertices wherever the block changes, so the joint is an edge
    let run = null, rb = -2;
    const strip = (i, D0) => {
      const L = [], h0 = ya[i], h1 = yb[i];
      for (let r = 0; r < rows; r++) {
        const v = r / (rows - 1), y = lerp(h0, h1, v); let d = D0;
        if (coarse) { if (r === 0 && had[i]) d = prev[i]; } else if (hard <= 0.6) { d -= amp * 0.42 * Math.sin(v * Math.PI); } else if (rows > 2) d -= 0.1 * amp * (v === 0 ? 1.6 : v === 1 ? 1.1 : 0) - (v > 0 && v < 1 ? 0.12 * amp * (noise3(cols[i].x * 0.7, y * 0.9, cols[i].z * 0.7) - 0.3) : 0);
        if (r === 0 && !had[i]) foot[i] = d;
        at(i, y, d, _o); L.push(G.v(_o[0], _o[1], _o[2], y + W[i], hard > 0.6 ? lerp(0.74, 0.86, v) : lerp(0.66, 0.5, v)));
      }
      return L;
    };
    const quad = (P, Q) => { for (let r = 0; r + 1 < rows; r++) { tri(P[r], P[r + 1], Q[r]); tri(Q[r], P[r + 1], Q[r + 1]); } };
    for (let q = 0; q <= nn; q++) {
      if (!closed && q >= n) break; const i = q % n; if (B[i] < 0) { run = null; continue; }
      if (DL[i] !== D[i] && run) { quad(run, strip(i, DL[i])); quad(strip(i, DL[i]), strip(i, D[i])); run = strip(i, D[i]); rb = B[i]; continue; }
      const next = strip(i, D[i]);
      if (run) quad(run, next);
      run = !coarse && B[i] !== rb && rb >= 0 ? (q < nn ? strip(i, D[i]) : next) : next; rb = B[i];
    }
    for (let i = 0; i < n; i++) if (B[i] >= 0) { prev[i] = D[i]; endD[i] = D[i] - lipT; was[i] = D[i] - lipT; wasL[i] = DL[i] - lipT; had[i] = 1; }
  }
  return endD;
}

/**
 * A cliff along a line of points { x, z, nx, nz (the way it looks), top, bot }.
 * o: back [metres behind the edge], capY(x, z, back, p) -> y, batter (metres it leans back over its height), and the
 *    wall's own (amp, erosion, fracture, minBed, seed). Faces n.
 */
export function face(strata, pts, o = {}) {
  const G = new Geo(), back = o.back || [0.6, 1.3, 2.2], n = pts.length, bt = o.batter ?? 0.25;
  const a = pts[(n - 1) >> 1], b = pts[((n - 1) >> 1) + 1] || a, fl = (b.x - a.x) * a.nz - (b.z - a.z) * a.nx < 0;
  const at = (i, y, d, out) => { const p = pts[i], h = p.top - p.bot, v = h > 0.01 ? (y - p.bot) / h : 0, e = clamp((bt * (0.5 - v) + d) * smoothstep(0, 1, h), -0.8, 0.66); out[0] = p.x + p.nx * e; out[1] = y; out[2] = p.z + p.nz * e; };
  const D = wall(G, strata, pts, false, at, !fl, o);
  // the cap: from the wall's own edge back to where the ground takes over
  let prev = null;
  for (let i = 0; i < n; i++) {
    const p = pts[i], L = []; at(i, p.top, D[i], _o); const ex = _o[0], ez = _o[2]; L.push(G.v(ex, p.top, ez, p.top + strata.warp(ex, p.top, ez), 0.9));
    for (const q of back) { const x = p.x - p.nx * q, z = p.z - p.nz * q, y = o.capY ? o.capY(x, z, q, p) : p.top; L.push(G.v(x, y, z, y + strata.warp(x, y, z), 0.84)); }
    if (prev) for (let r = 0; r + 1 < L.length; r++) { if (fl) G.i.push(prev[r], prev[r + 1], L[r], L[r], prev[r + 1], L[r + 1]); else G.i.push(prev[r], L[r], prev[r + 1], prev[r + 1], L[r], L[r + 1]); }
    prev = L;
  }
  return G.done();
}

/** A closed outline (points [x, z], about its middle) made even: n points round it, its corners eased. */
export function evenLoop(poly, n, ease = 2) {
  let P = poly;
  for (let k = 0; k < ease; k++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; Q.push([lerp(a[0], b[0], 0.22), lerp(a[1], b[1], 0.22)], [lerp(a[0], b[0], 0.78), lerp(a[1], b[1], 0.78)]); } P = Q; }
  const L = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const T = L[P.length], out = []; let i = 0;
  for (let k = 0; k < n; k++) { const s = T * k / n; while (L[i + 1] < s) i++; const a = P[i % P.length], b = P[(i + 1) % P.length], t = (s - L[i]) / (L[i + 1] - L[i] || 1); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }
  let ar = 0; for (let k = 0; k < n; k++) { const a = out[k], b = out[(k + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
  if (ar < 0) out.reverse();
  out.len = T; return out;
}
/**
 * A mass of rock on any outline.
 * o: poly [[x, z]], y0, top (a height, or fn(x, z)), seg (metres round it), ease (how far its corners are rounded: 0..2),
 *    lod, inset(v, a, col) -> metres in from the outline at height v, a of the way round; lean [x, z] metres sideways a metre
 *    up; dome (rise of its top's middle); under (closed underneath, belly metres deep); rings; and the wall's own.
 */
export function mass(strata, o) {
  const lod = o.lod || 1, ease = o.ease ?? 1, G = new Geo(), n = clamp(Math.round(evenLoop(o.poly, 8, ease).len / ((o.seg || 0.9) * lod)), o.min || 6, 160), P = evenLoop(o.poly, n, ease);
  let cx = 0, cz = 0; for (const p of P) { cx += p[0]; cz += p[1]; } cx /= n; cz /= n;
  const topOf = typeof o.top === 'function' ? o.top : () => o.top, lx = o.lean ? o.lean[0] : 0, lz = o.lean ? o.lean[1] : 0, inset = o.inset || (() => 0), rings = o.rings || (lod > 1.5 ? 1 : 2), wp = (x, y, z) => y + strata.warp(x, y, z);
  const cols = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dc = Math.hypot(p[0] - cx, p[1] - cz) || 1; return { x: p[0], z: p[1], nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l, dc, bot: o.y0, top: topOf(p[0], p[1]) }; });
  const at = (i, y, d, out) => {
    const c = cols[i], e = Math.max(d - inset(clamp01((y - c.bot) / (c.top - c.bot || 1)), i / n, c), -c.dc * 0.86); let x = c.x + c.nx * e, z = c.z + c.nz * e;
    // (a deep inset would cross the outline over itself: past a third of the way in, toward the middle instead)
    if (-e > c.dc * 0.34) { const t = clamp01((-e / c.dc - 0.34) / 0.5), k = Math.max(0.1, 1 + e / c.dc); x = lerp(x, cx + (c.x - cx) * k, t); z = lerp(z, cz + (c.z - cz) * k, t); }
    out[0] = x + lx * (y - o.y0); out[1] = y; out[2] = z + lz * (y - o.y0);
  };
  const D = wall(G, strata, cols, true, at, false, { minBed: 0.7 * (lod > 1 ? 4 : 1), ...o });
  // the top: from the wall's own edge in
  const ring = []; for (let i = 0; i < n; i++) {
    at(i, cols[i].top, D[i], _o); const ex = _o[0] - lx * (cols[i].top - o.y0), ez = _o[2] - lz * (cols[i].top - o.y0), L = [];
    for (let r = 0; r <= rings; r++) { const k = r / (rings + 0.6), x = lerp(ex, cx, k), z = lerp(ez, cz, k), y = lerp(cols[i].top, topOf(x, z), k) + (r ? (o.dome ?? 0.3) * Math.sin(k * 1.5) + 0.16 * (noise3(x, 3, z) - 0.5) : 0), X = x + lx * (y - o.y0), Z = z + lz * (y - o.y0); L.push(G.v(X, y, Z, wp(X, y, Z), 0.88)); }
    ring.push(L);
  }
  const ty = topOf(cx, cz) + (o.dome ?? 0.3), tx = cx + lx * (ty - o.y0), tz = cz + lz * (ty - o.y0), mid = G.v(tx, ty, tz, wp(tx, ty, tz), 0.9);
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; for (let r = 0; r < rings; r++) G.i.push(a[r], a[r + 1], b[r], b[r], a[r + 1], b[r + 1]); G.i.push(a[rings], mid, b[rings]); }
  if (o.under) {
    // and underneath: dark, a little belly to it
    const L = []; for (let i = 0; i < n; i++) { at(i, o.y0, D.foot[i], _o); L.push(G.v(_o[0], o.y0, _o[2], wp(_o[0], o.y0, _o[2]), 0.42), G.v(lerp(_o[0], cx, 0.5), o.y0 - (o.belly ?? 0.2) * 0.8, lerp(_o[2], cz, 0.5), o.y0 + 0.4 + strata.warp(cx, o.y0, cz), 0.3)); }
    const m = G.v(cx, o.y0 - (o.belly ?? 0.2), cz, o.y0 + 0.4 + strata.warp(cx, o.y0, cz), 0.26);
    for (let i = 0; i < n; i++) { const a = i * 2, b = ((i + 1) % n) * 2; G.i.push(L[a], L[b], L[a + 1], L[a + 1], L[b], L[b + 1], L[a + 1], L[b + 1], m); }
  }
  return G.done();
}
/** An outline: an oval, its edge wandering. */
export function oval(x, z, rx, rz, yaw = 0, seed = 1, rough = 0.18, n = 12) {
  const c = Math.cos(yaw), s = Math.sin(yaw), out = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + rough * 2 * (noise2(Math.cos(a) * 1.3 + seed * 3.1, Math.sin(a) * 1.3 - seed) - 0.5), lx = Math.cos(a) * rx * k, lz = Math.sin(a) * rz * k; out.push([x + lx * c + lz * s, z - lx * s + lz * c]); }
  return out;
}
/** A fallen block: a piece of a bed come off along its joints, flat-sided, tipped, sunk a little in the ground. y: the ground. */
export function boulder(strata, x, y, z, r, seed, { sy = 0.72, sink = 0.24, yaw = seed * 1.7, stretch = 1.25 } = {}) {
  // a rough block of six sides, its corners cut: few triangles, flat faces (each its own vertices, so its edges are sharp)
  const G = new Geo(), n = r > 0.7 ? 7 : 6, h = r * 2 * sy, c = Math.cos(yaw), s = Math.sin(yaw), tx = 0.5 * (noise2(seed, 1.3) - 0.5), tz = 0.5 * (noise2(seed, 7.7) - 0.5), R = [];
  const lay = noise2(seed, 21) * 3;
  for (const [v, k] of [[0, 0.86], [0.3, 1.04], [0.74, 0.97], [1, 0.66]]) {
    const L = []; for (let i = 0; i < n; i++) {
      const a = (i + 0.7 * (noise2(seed * 1.3, i * 1.7) - 0.5)) / n * TAU, q = r * k * (0.84 + 0.34 * noise2(i * 2.3, seed * 1.1)), lx = Math.cos(a) * q * stretch, lz = Math.sin(a) * q, X = lx * c + lz * s, Z = -lx * s + lz * c;
      L.push([x + X, y + h * (v - sink) + (X * tx + Z * tz) * (0.35 + 0.65 * v) + (v === 1 ? 0.12 * r * (noise2(i * 3.7, seed) - 0.5) : 0), z + Z]);
    } R.push(L);
  }
  const f = (P, cav) => { const v = P.map((p) => G.v(p[0], p[1], p[2], p[1] + strata.warp(p[0], p[1], p[2]) + lay, cav)); for (let k = 1; k + 1 < v.length; k++) G.i.push(v[0], v[k], v[k + 1]); };
  for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f([R[q][i], R[q + 1][i], R[q + 1][j], R[q][j]], [0.6, 0.78, 0.86][q]); }
  f(R[3].slice().reverse(), 0.9); return G.done();
}
/** Walls he meets along a line of points { x, z, nx, nz, top, bot }: a box to each stretch, `th` thick behind the line. */
export function chain(C, pts, { th = 1.6, step = 2, walkable = false, climbable = false, closed = false, tag = 'low-rock', camera = true, y0 = null, lift = 0, sink = 0.05, pad = 0.12 } = {}) {
  const n = pts.length, out = [];
  for (let i = 0; i < (closed ? n : n - 1); i += step) {
    const a = pts[i], b = pts[closed ? (i + step >= n ? 0 : i + step) : Math.min(n - 1, i + step)], l = Math.hypot(b.x - a.x, b.z - a.z); if (l < 0.05) continue;
    let nx = (b.z - a.z) / l, nz = -(b.x - a.x) / l; const k = nx * (a.nx + b.nx) + nz * (a.nz + b.nz) < 0 ? -1 : 1; nx *= k; nz *= k;
    const x = (a.x + b.x) / 2 - nx * (th / 2 - sink), z = (a.z + b.z) / 2 - nz * (th / 2 - sink);
    out.push(C.addBox({ x, z, hx: l / 2 + pad, hz: th / 2, yaw: Math.atan2(nx, nz), y0: y0 ?? Math.min(a.bot, b.bot) - 1, y1: Math.min(a.top, b.top) + lift, walkable, climbable, blocksCamera: camera, tag }));
  }
  return out;
}
/** A closed outline as chain's points: looking out. */
export function ringPts(poly, n, top, bot, grow = 0) {
  const P = evenLoop(poly, n); return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; return { x: p[0] + nx * grow, z: p[1] + nz * grow, nx, nz, top: typeof top === 'function' ? top(p[0], p[1]) : top, bot }; });
}
export { mergeSed };
/** Sand drifted against rock, along the foot of it: points { x, z, nx, nz } (the way it looks), y(x, z) the ground. It
 *  lies in heaps and not all along, deepest on the sides the wind comes to and leaves (along x). z of aSed: ground/mat.js asGround. */
export function drift(strata, pts, y, { h = 0.42, w = 1.7, seed = 1, closed = false, in: into = 0.5 } = {}) {
  const G = new Geo(), n = pts.length; let prev = null, first = null, s = seed * 5.3;
  const join = (a, b) => { for (let r = 0; r + 1 < a.length; r++) G.i.push(a[r], a[r + 1], b[r], b[r], a[r + 1], b[r + 1]); };
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[Math.max(0, i - 1)]; s += Math.hypot(p.x - q.x, p.z - q.z); const k = smoothstep(0.4, 0.72, noise2(s * 0.21, seed * 3.7)) * (0.45 + 0.55 * Math.abs(p.nx)) * (!closed && (i < 1 || i > n - 2) ? 0 : 1);
    if (k < 0.03) { prev = null; if (!i) first = null; continue; }
    const L = [], H = h * (0.4 + 0.6 * k), wd = w * (0.35 + 0.65 * k); for (const [d, v] of [[-into, 1.12], [0.05, 1], [wd * 0.34, 0.5], [wd * 0.72, 0.13], [wd, -0.12]]) { const x = p.x + p.nx * d, z = p.z + p.nz * d, Y = y(x, z) + H * k * v - (v < 0 ? 0.03 : 0); L.push(G.v(x, Y, z, Y + strata.warp(x, Y, z), 0.82, 2 + clamp01(v * 1.3 + 0.15))); }
    if (prev) join(prev, L); if (!i) first = L; prev = L;
  }
  if (closed && first && prev) join(prev, first); if (!G.i.length) return null;
  const g = G.done(), N = g.attributes.normal; let u = 0; for (let i = 0; i < N.count; i++) u += N.getY(i); if (u < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } g.computeVertexNormals(); } return g;
}
