// What the land between the places was for (plan.js): the walls of fields nobody has turned, the holes of a fence, the
// gutter that watered them, and what the kiln spoiled, tipped off the back of its road. Long low things: they draw the
// eye across the empty ground and lead it somewhere. Generators, as the rock's are (forms.js steps them). B: see there.

import { TAU, lerp, clamp, smoothstep, makeRng, noise2 } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { Geo, drift } from '../forms/rock.js';
import { rowed } from '../wild/mats.js';
import { bed } from '../wild/shapes.js';
import { WALLS, HOLES, GUTTER, HEAPS } from './plan.js';

/** Points every `step` metres along a line of [x, z], eased round its corners: { x, z, ux, uz, s }. */
export function walk(P, step) {
  const Q = [], g = (i) => P[clamp(i, 0, P.length - 1)]; let s = 0, next = 0, px = P[0][0], pz = P[0][1];
  for (let i = 0; i < P.length - 1; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.1);
    for (let k = 1; k <= n; k++) { const t = k / n, cr = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t), x = cr(0), z = cr(1), l = Math.hypot(x - px, z - pz) || 1e-6; s += l; if (s >= next) { Q.push({ x, z, ux: (x - px) / l, uz: (z - pz) / l, s }); next += step; } px = x; pz = z; } }
  Q.len = s; return Q;
}
/** A squared stone, its corners knocked about: ten triangles, no underside. */
export function stone(G, st, x, y, z, hx, hy, hz, yaw, tip, lay, r, row = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw), j = () => 1 + 0.32 * (r() - 0.5), P = []; for (const v of [-1, 1]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const u = a * hx * j() * (v > 0 ? 0.9 : 1), w = b * hz * j() * (v > 0 ? 0.88 : 1); P.push([x + u * c + w * s, y + v * hy * j() + u * tip, z - u * s + w * c]); }
  const h = lay + (row ? 0 : y + st.warp(x, y, z)), f = (q, cv) => { const o = q.map((k) => G.v(...P[k], rowed(row, h + (k > 3 ? hy : -hy)), k > 3 ? cv : cv - 0.3)); G.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); };
  f([7, 6, 5, 4], 0.94); f([0, 4, 5, 1], 0.8); f([1, 5, 6, 2], 0.8); f([2, 6, 7, 3], 0.8); f([3, 7, 4, 0], 0.8);
}
export function* wall(B, i) {
  const W = WALLS[i], P = walk(W.pts, 0.5), r = makeRng(1200 + i * 31), st = B.strata; let G = new Geo(), run = [];
  const flush = () => { if (run.length > 3) for (const sd of [1, -1]) { const d = drift(st, run.map((p) => ({ x: p.x - p.uz * sd * 0.2, z: p.z + p.ux * sd * 0.2, nx: -p.uz * sd, nz: p.ux * sd })), B.y, { h: W.h * 0.85, w: 1.5, seed: 40 + i * 2 + sd, in: 0.16 }); if (d) B.stone.push(d); } run = []; };
  for (let k = 0; k < P.length; k++) {
    const p = P[k], g = W.gates.some((q) => Math.abs(p.s - q * P.len) < 1.3), post = W.gates.some((q) => Math.abs(Math.abs(p.s - q * P.len) - 1.55) < 0.26), yaw = Math.atan2(-p.uz, p.ux), y = B.y(p.x, p.z);
    // how much of it still stands here: whole for a few metres, then down to its footing, then a gap where it was robbed for something
    const q = noise2(p.s * 0.085, i * 9.1), up = smoothstep(0.24, 0.62, q); if (g) { flush(); continue; } if (post) { stone(G, st, p.x, y + 0.45, p.z, 0.17, 0.62, 0.2, yaw, 0.1 * (r() - 0.5), 1.4, r); B.C.addBox({ x: p.x, z: p.z, hx: 0.2, hz: 0.22, yaw, y0: y - 1, y1: y + 1.05, walkable: false, climbable: false, blocksCamera: false, tag: 'low-wall' }); continue; }
    if (q < 0.2) { flush(); if (r() < 0.4) stone(G, st, p.x + r() - 0.5, y + 0.04, p.z + r() - 0.5, 0.2, 0.12, 0.15, r() * TAU, 0.2, r(), r); continue; }
    run.push(p); const n = up > 0.75 ? 3 : up > 0.3 ? 2 : 1;
    for (let c = 0; c < n; c++) { if (c && r() < 0.16) continue; const h = W.h / 3 * (0.44 + 0.12 * r()), o = (c & 1 ? 0.25 : 0) + (r() - 0.5) * 0.08; stone(G, st, p.x + p.ux * o + p.uz * (r() - 0.5) * 0.1, y - 0.05 + W.h / 3 * (c + 0.5), p.z + p.uz * o - p.ux * (r() - 0.5) * 0.1, 0.25 + 0.05 * r(), h, (c ? 0.17 : 0.22) + 0.05 * r(), yaw + (r() - 0.5) * 0.16, (r() - 0.5) * 0.12, r.pick([0, 0, 0.4, 1.1, -0.6]), r); }
    if (r() < 0.34) { const sd = r() < 0.5 ? 1 : -1, d = 0.5 + 0.9 * r(), x = p.x - p.uz * sd * d, z = p.z + p.ux * sd * d; stone(G, st, x, B.y(x, z) + 0.02, z, 0.16 + 0.1 * r(), 0.11, 0.14, r() * TAU, (r() - 0.5) * 0.5, r(), r); }
    if (k % 4 === 0 && n > 1 && P[k + 4]) { const m = P[k + 2], ym = Math.max(B.y(m.x, m.z), y); B.C.addBox({ x: m.x, z: m.z, hx: 1.02, hz: 0.24, yaw: Math.atan2(-m.uz, m.ux), y0: ym - 1, y1: ym + Math.min(0.46, W.h / 3 * n - 0.05), walkable: true, climbable: false, blocksCamera: false, tag: 'low-wall' }); }
    if (k % 24 === 23) yield;
  }
  flush(); B.stone.push(G.done()); yield;
}
/** A post's hole: a ring of what was dug out, gone low; the dark inside; the stones that packed it. */
export function* holes(B, i) {
  const H = HOLES[i], r = makeRng(1300 + i * 17), G = new Geo(), st = B.strata, dark = bed(st, ROW.STONE, 'shadow');
  for (let k = 0; k < H.n; k++) {
    const t = k / (H.n - 1), x = lerp(H.a[0], H.b[0], t) + (r() - 0.5) * 0.3, z = lerp(H.a[1], H.b[1], t) + (r() - 0.5) * 0.3, y = B.y(x, z), full = k !== H.stump && noise2(k * 0.9, i * 5 + 2) < 0.24, n = 15, R = [[0, 0.05], [0.21, 0.05], [0.26, 0.13], [0.44, 0.075], [0.72, 0.034], [1.05, 0.014]], L = [];
    for (let a = 0; a < n; a++) L.push(R.map(([q, h], m) => { const e = a / n * TAU, w = q * (1 + (m < 3 ? 0.2 : 0.9) * (noise2(Math.cos(e) * 1.5 + k * 5, Math.sin(e) * 1.5) - 0.5)), X = x + Math.cos(e) * w, Z = z + Math.sin(e) * w, Y = B.y(X, Z) + h, pit = m < 2 && !full; return G.v(X, Y, Z, pit ? dark : Y + st.warp(X, Y, Z), pit ? 0.02 : 0.8, pit ? 0 : [2, 2, 2.05, 2.5, 3.25, 4][m]); }));
    for (let a = 0; a < n; a++) { const p = L[a], q = L[(a + 1) % n]; for (let m = 0; m < 5; m++) G.i.push(p[m], q[m], p[m + 1], q[m], q[m + 1], p[m + 1]); }
    for (let a = 0; a < 3; a++) if (r() < 0.7) { const e = r() * TAU, d = 0.24 + 0.16 * r(); stone(G, st, x + Math.cos(e) * d, y + 0.05, z + Math.sin(e) * d, 0.09, 0.07, 0.065, e, 0.3 * (r() - 0.5), 1.2 * r(), r); }
    if (!full) for (let a = 0; a < 5; a++) { const e = r() * TAU, d = 0.32 + 0.6 * r() * r(), b = 0.022 + 0.035 * r(), X = x + Math.cos(e) * d, Z = z + Math.sin(e) * d; stone(G, st, X, B.y(X, Z) + 0.03, Z, b * 1.3, b, b, r() * TAU, r() - 0.5, 0.9 * r(), r); }      // (clods, where it was thrown out)
    if (k === H.stump) { stone(G, st, x, y + 0.36, z, 0.1, 0.5, 0.09, 0.4, 0.16, r() + 2, r, ROW.WOOD); B.C.addCylinder({ x, z, r: 0.14, y0: y - 1, y1: y + 0.8, walkable: false, climbable: false, blocksCamera: false, tag: 'low-wall' }); }
    if (k % 5 === 4) yield;
  }
  B.road.push(G.done());
}
/** The gutter: slabs on edge either side, a floor of slabs between where the sand has not come in; the trough it ran to. */
export function* gutter(B) {
  const P = walk(GUTTER, 0.8), r = makeRng(1400), G = new Geo(), st = B.strata;
  for (let k = 0; k < P.length; k++) {
    const p = P[k], yaw = Math.atan2(-p.uz, p.ux), q = noise2(p.s * 0.09, 2.2), gone = q < 0.3;
    for (const sd of [1, -1]) { if (gone || r() < 0.14) continue; const x = p.x - p.uz * sd * 0.36, z = p.z + p.ux * sd * 0.36, o = r() < 0.1 ? 0.5 : 0; stone(G, st, x, B.y(x, z) + 0.05 - 0.1 * smoothstep(0.5, 0.3, q), z, 0.37, 0.15, 0.065 + 0.02 * r(), yaw + (r() - 0.5) * 0.1 + o, (r() - 0.5) * 0.09, 0.9, r); }
    if (q > 0.5 && r() < 0.8) stone(G, st, p.x, B.y(p.x, p.z) - 0.04, p.z, 0.36, 0.06, 0.28, yaw, 0, -0.4, r);
    if (k % 30 === 29) yield;
  }
  // the trough: one block, hollowed; the sand is up to its lip on the one side
  const e = P[P.length - 1], x = e.x + e.ux * 1.1, z = e.z + e.uz * 1.1, y = B.y(x, z), yaw = Math.atan2(-e.uz, e.ux), c = Math.cos(yaw), s = Math.sin(yaw), at = (u, w) => [x + u * c + w * s, z - u * s + w * c];
  for (const [u, w, hx, hz] of [[0, 0.46, 1.05, 0.13], [0, -0.46, 1.05, 0.13], [0.95, 0, 0.12, 0.4], [-0.95, 0, 0.12, 0.4]]) { const [X, Z] = at(u, w); stone(G, st, X, y + 0.18, Z, hx, u < 0 ? 0.2 : 0.3, hz, yaw, 0.02, 0.7, r); }
  { const [X, Z] = at(0, 0); stone(G, st, X, y + 0.02, Z, 0.9, 0.1, 0.36, yaw, 0, 0.3, r); } B.C.addBox({ x, z, hx: 1.1, hz: 0.6, yaw, y0: y - 1, y1: y + 0.46, walkable: true, climbable: false, blocksCamera: false, tag: 'low-wall' });
  for (let k = 0; k < 6; k++) { const [X, Z] = at(-0.5 + (k === 5 ? 0.07 : 0), 0.325); stone(G, st, X, y + 0.3 - 0.035 * Math.min(k, 4) - (k === 5 ? 0.012 : 0), Z, 0.16, 0.004, 0.006, yaw, 0, bed(st, ROW.STONE, 'shadow') - y - st.warp(X, y, Z), r); }      // (five cuts, the lowest cut twice)
  B.stone.push(G.done()); yield;
}
/** A heap of what the kiln spoiled: rings and bases of the clay boxes the ware was fired in, slumped pots, props, all
 *  gone hard together; sand up its west side, and on it a way worn up by whoever tipped the last of it. */
export function* heap(B, i) {
  const [x, z, R, H] = HEAPS[i], r = makeRng(1500 + i * 13), G = new Geo(), st = B.strata, y0 = B.y(x, z), clay = [bed(st, ROW.ARCH, 'terracotta'), bed(st, ROW.ARCH, 'ochre'), bed(st, ROW.ARCH, 'rose')], teal = bed(st, ROW.ARCH, 'turquoise'), spoil = bed(st, ROW.STONE, 'umber');
  const top = (X, Z) => { const d = Math.hypot(X - x, (Z - z) * 1.18) / R, a = Math.atan2(Z - z, X - x); return y0 + H * Math.max(0, 1 - d * d) * (0.82 + 0.4 * noise2(X * 0.7 + 3, Z * 0.7)) * (1 + 0.16 * Math.cos(a)) - 0.25 * smoothstep(0.85, 1.1, d); }, n = 32, m = 9, L = [];
  for (let a = 0; a < n; a++) { const e = a / n * TAU, q = []; for (let k = 0; k <= m; k++) { const d = k / m * R * 1.22 * (0.8 + 0.42 * noise2(Math.cos(e) * 1.6 + i * 7, Math.sin(e) * 1.6)), X = x + Math.cos(e) * d, Z = z + Math.sin(e) * d / 1.18, g = B.y(X, Z), Y = Math.max(top(X, Z), g + 0.02) + 0.2 * noise2(a * 3.1, k * 2.3) * smoothstep(m - 1, m - 4, k), sand = k >= m - 2 ? 1 : smoothstep(0.35, 0.75, -Math.cos(e) * 0.6 + 0.4 * noise2(X * 0.5, Z * 0.5) + 0.35 * k / m); q.push(G.v(X, Y, Z, spoil + 0.12 * (noise2(X * 0.9, Z * 0.9) - 0.5), sand > 0.45 ? 0.84 : 0.55 + 0.3 * noise2(X * 2, Z * 2), k === m ? 4 : k === m - 1 ? 3.3 : 2 + sand * 0.72)); } L.push(q); }
  for (let a = 0; a < n; a++) { const p = L[a], q = L[(a + 1) % n]; for (let k = 0; k < m; k++) G.i.push(p[k], q[k], p[k + 1], q[k], q[k + 1], p[k + 1]); } yield;
  // the boxes: rings, whole and half, on their sides and their edges, thicker toward the top of the heap; a slumped jar or two
  const ring = (X, Y, Z, rr, h, arc, tilt, yaw, lay, slump = 0) => { const N = Math.max(4, Math.round(arc / TAU * 11)), cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), sn = Math.sin(tilt), T = 0.86, V = (e, q, v) => { const u = Math.cos(e) * rr * q + slump * v * v * 0.2, w = Math.sin(e) * rr * q, y1 = v * h * ct + w * sn, w1 = w * ct - v * h * sn; return [X + u * cy + w1 * sy, Y + y1, Z - u * sy + w1 * cy]; };
    let P = null; for (let k = 0; k <= N; k++) { const e = k / N * arc, chipd = 1 - 0.25 * noise2(k * 1.9, lay * 7 + X), Q = [[1, 0], [1, chipd], [T, chipd], [T, 0]].map(([q, v]) => V(e, q, v)); if (P) for (const [a, b, cv] of [[0, 1, 0.85], [1, 2, 0.95], [2, 3, 0.35]]) { const o = [P[a], P[b], Q[b], Q[a]].map((p, u) => G.v(...p, rowed(ROW.ARCH, lay + (u === 1 || u === 2 ? 0.02 : 0)), cv)); G.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); } P = Q; } };
  for (let k = 0, N = Math.round(R * R * 2.1); k < N; k++) { const a = k * 2.39996, d = R * 0.94 * Math.sqrt((k + 0.4) / N), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d / 1.18, Y = Math.max(top(X, Z), B.y(X, Z)), q = r(), rr = 0.13 + 0.13 * r(); if (r() < 0.3 * smoothstep(0.2, 1, -Math.cos(a))) continue;
    ring(X, Y - 0.05, Z, rr, 0.12 + 0.16 * r(), q < 0.3 ? TAU : TAU * (0.25 + 0.5 * r()), (r() - 0.5) * (q < 0.5 ? 1 : 2.4), r() * TAU, q > 0.86 ? teal : clay[k % 3], q > 0.86 ? 1 : 0); if (k % 12 === 11) yield; }
  for (let k = 0; k < R * 5; k++) { const a = r() * TAU, d = R * (0.86 + 0.4 * r() * r()), b = 0.035 + 0.07 * r() * r(), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d / 1.18; stone(G, st, X, Math.max(top(X, Z), B.y(X, Z)) + b * 0.5, Z, b * 1.4, b, b * 1.1, r() * TAU, r() - 0.5, spoil - y0 + 0.3 * (r() - 0.5), r); }      // (what has rolled off it)
  // (props: the straight clay bars that held the shelves up)
  for (let k = 0; k < R * 2; k++) { const a = r() * TAU, d = R * (0.3 + 0.8 * r()), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; stone(G, st, X, Math.max(top(X, Z), B.y(X, Z)) + 0.03, Z, 0.3 + 0.1 * r(), 0.045, 0.045, r() * TAU, (r() - 0.5) * 0.6, clay[k % 3], r, ROW.ARCH); }
  B.road.push(G.done());
  for (let k = 0; k < 4; k++) { const h = H * [0.24, 0.5, 0.74, 0.9][k]; B.C.addCylinder({ x, z, r: R * Math.sqrt(Math.max(0.05, 1 - [0.3, 0.55, 0.78, 0.94][k])) , y0: y0 - 1, y1: y0 + h, walkable: true, climbable: false, blocksCamera: false, tag: 'low-heap' }); }
  yield;
}
