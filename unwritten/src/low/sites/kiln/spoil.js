// What a kiln stands in: what came out of it, and what was brought to it. Ash and clinker raked out and tipped down the
// hill, with every pot that failed; the sleepers of the carriers' way beside it, and a load that did not get up; wood
// split and stacked by the stoke-holes it was for; and in the yard the clay as it was dug, the ring it was trodden in, and the
// boxes made of it set out on boards to dry. Everything repeated goes into the instanced kinds furniture() already draws.

import * as THREE from 'three';
import { TAU, clamp01, lerp, makeRng, noise2, smoothstep } from '../../../core/math.js';
import { revolve } from '../../../world/sedgen.js';
import { ROW } from '../../../world/strata.js';
import { CH, TERR, TIPS, YARD, YAW, terrW, tipH, onEll, wx, wz } from './plan.js';
import { Skin, block, brickH } from './geo.js';
import { mark } from './fired.js';

/** Yields; geos: sheets and blocks in the fired material. Returns the lists furniture() adds to its own. */
export function* spoil(site, geos, out) {
  const S = site.world.strata, rng = makeRng(4242), G = (s, p) => site.y(wx(s, p), wz(s, p)), C = site.world.collision, L = { bricks: [], saggars: [], logs: [], sherds: [], raw: [] };
  const sheet = (n, m, f, z, cav = 0.8) => { const K = new Skin(), V = []; for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= m; j++) { const [s, p, y, q, k = 1] = f(i / n, j / m); V[i].push(K.l(s, p, y, k, cav, q ?? z)); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) K.q(V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]); const g = K.done(); let up = 0; for (let i = 0; i < g.attributes.normal.count; i++) up += g.attributes.normal.getY(i); if (up < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } geos.push(g); };
  const sherd = (s, p, y, k = 1, tone = 0) => L.sherds.push({ s, p, y, ry: rng() * TAU, rx: (rng() - 0.5) * 1.5, rz: (rng() - 0.5) * 1.5, k: k * (0.6 + rng() * 0.9), ...(tone > 0.72 ? { r: 0.62, g: 1.25, b: 1.5 } : tone > 0.5 ? { r: 1.3, g: 1.6, b: 1.9 } : {}) });

  // ---- the tips
  for (const T of TIPS) {
    const W = terrW(T.s) + 0.25, wide = (v) => T.w * (0.85 + 0.75 * v);
    sheet(15, 12, (u, v) => { const du = (u - 0.5) * 2.7, e = v * 1.25, s = T.s + du * wide(e), p = T.d * (W - 0.7 + e * T.l), edge = Math.max(Math.abs(du) - 0.7, (e - 0.7) * 1.1, 0), n = noise2(s * 0.9, p * 0.9), k = clamp01(1.05 - edge * 1.75); return [s, p, G(s, p) + 0.05 + 0.18 * (n - 0.2) * k, 2.05 + 0.85 * clamp01(1.05 - e + (n - 0.5) * 0.8), k]; });
    for (let i = 0; i < T.n; i++) { const e = Math.pow(rng(), 0.7) * 1.15, du = (rng() + rng() - 1) * 1.05, s = T.s + du * wide(e), p = T.d * (W - 0.2 + e * T.l), y = G(s, p) + 0.1; const r = rng(); if (r < 0.62) sherd(s, p, y, 1, rng()); else if (r < 0.9) L.bricks.push({ s, p, y: y + 0.02, ry: rng() * TAU, rx: rng() - 0.5, rz: rng() - 0.5, k: 0.55 + rng() * 0.7, r: 0.8, g: 0.8, b: 0.8 }); else L.saggars.push({ s, p, y: y + 0.12, k: 1.5 + rng() * 0.5, rx: Math.PI / 2 + (rng() - 0.5) * 0.7, rz: rng() - 0.5 }); }
    yield;
  }
  // ---- raked out of the fire-mouth, to either side of it, and trodden through the yard
  for (const d of [-1, 1]) sheet(9, 8, (u, v) => { const a = lerp(-0.9, 1.1, u), r = v * 4.6, s = 7.6 - Math.cos(a) * r, p = d * (4.6 + Math.sin(a) * r * 0.9), n = noise2(s * 1.1, p * 1.1); return [s, p, YARD + 0.30 * (1 - v) * (0.5 + n) + 0.05, 2.1 + 0.75 * clamp01(1 - v + (n - 0.5)), clamp01(1.3 - v * 1.3) * (u === 0 || u === 1 ? 0 : 1)]; });
  for (let i = 0; i < 26; i++) { const d = i & 1 ? 1 : -1, s = 7.4 - rng() * 4, p = d * (4.4 + rng() * 3.4); if (rng() < 0.6) sherd(s, p, YARD + 0.08, 0.8, rng()); else L.bricks.push({ s, p, y: YARD + 0.1, ry: rng() * TAU, k: 0.5 + rng() * 0.5, r: 0.7, g: 0.7, b: 0.72 }); }
  // the yard, trodden: clay carried through it on their feet
  sheet(22, 24, (u, v) => { const s = lerp(-9, 20.5, u), p = lerp(-15.5, 16.5, v), q = Math.abs(p - 0.5), a = Math.min(1, u * 5, (1 - Math.abs(v - 0.5) * 2) * 4), n = noise2(s * 0.35 + 5, p * 0.35); return [s, p, G(s, p) + 0.03, 4.15 + 0.6 * n + (q < 3 ? 0.12 : 0), clamp01(a * (0.34 + 0.75 * n))]; });
  // and what the wind has laid along the foot of the masonry, all the way up
  for (const d of [-1, 1]) sheet(60, 3, (u, v) => { const s = lerp(20.6, 91, u), n = noise2(s * 0.42, d * 5), w = (0.9 + 2.2 * n), p = d * (terrW(s) + 0.1 + v * w), h = 0.62 * n * (1 - v) * (1 - v); return [s, p, G(s, p) + 0.04 + h, 4.3 + 0.5 * noise2(s * 1.3, v * 3), clamp01((1.25 - v * 1.2) * (n > 0.26 ? 1 : n * 3)) * (u === 0 || u === 1 ? 0 : 1)]; });
  yield;

  // ---- the carriers' way up the north side: sleepers let into the hill, ash trodden between them
  { const s0 = 20.5, s1 = 57, P = (s) => -17.6 - 6.2 * smoothstep(20, 31, s) + 5.4 * smoothstep(48, 57, s) - 0.5 * noise2(s * 0.3, 8); let i = 0;
    sheet(36, 4, (u, v) => { const s = lerp(s0 - 3.5, s1, u), p = P(Math.max(s, 20)) + (v - 0.5) * 2.5; return [s, p, G(s, p) + 0.05, 2.08 + 0.3 * noise2(s, p), clamp01(4 * v * (1 - v) * 1.15) * Math.min(1, u * 8, (1 - u) * 8)]; });
    for (let s = s0; s < s1; s += 0.92, i++) { if (noise2(s * 2.1, 5) < 0.2) continue; const p = P(s); L.logs.push({ s, p, y: G(s, p) - 0.055, ry: YAW + Math.PI / 2 + (rng() - 0.5) * 0.16, rx: rng() * TAU, k: 0.92, kx: 0.62 + rng() * 0.1, ky: 0.9, kz: 0.9 }); }
    // the load that did not get up: a sled of split wood, run back against a sleeper and gone over on its side
    const s = 39.6, p = P(39.6) - 0.1, y = G(s, p), tip = 0.42; for (const [a, b] of [[-0.55, 0], [0.55, 0.42]]) L.logs.push({ s, p: p + a, y: y + 0.16 + b, ry: YAW + 0.18, rx: 0.3, rz: 0.12, k: 0.8, kx: 0.9 }); for (let k = 0; k < 3; k++) L.logs.push({ s: s - 0.8 + k * 0.8, p, y: y + 0.52, ry: YAW + 0.18 + Math.PI / 2, rz: -tip, k: 0.5, kx: 0.85 }); for (let j = 0; j < 9; j++) L.logs.push({ s: s + (rng() - 0.5) * 0.3, p: p - 0.5 + (j % 4) * 0.32 + (j > 3 ? 0.16 : 0), y: y + 0.66 + (j % 4) * 0.13 + (j > 3 ? 0.28 : 0), ry: YAW + 0.18 + (rng() - 0.5) * 0.08, rx: rng() * TAU, rz: 0.12, k: 0.78, kx: 0.78 }); for (const [a, b, r] of [[-1.6, -1.6, 0.9], [-2.3, -0.9, 2.1], [0.6, -1.9, 0.2]]) L.logs.push({ s: s + a, p: p + b, y: G(s + a, p + b) + 0.12, ry: r, rx: rng() * 6, k: 0.78, kx: 0.78 });
    C.addBox({ x: wx(s, p), z: wz(s, p), hx: 1.35, hz: 0.8, yaw: YAW, y0: y - 1, y1: y + 1.05, tag: 'low-kiln', blocksCamera: false }); out.push({ id: 'load', p: new THREE.Vector3(wx(s, p), y + 0.9, wz(s, p)), r: 2.2, title: 'The load', text: 'Split wood for the upper holes, still tied down to its sled. It got this far. The rope it was pulled by is laid along the top, coiled.' });
    L.coil = { x: wx(s + 0.3, p + 0.2), y: y + 1.12, z: wz(s + 0.3, p + 0.2) }; }
  yield;

  // ---- wood by the stoke-holes, split small, where he does not have to go by
  const rick = (s, p, len, n, y) => { for (let j = 0; j < n; j++) for (let i = 0; i < len; i++) { if (j > n - 3 && noise2(i * 1.7 + s, j) > 0.5) continue; L.logs.push({ s: s + (rng() - 0.5) * 0.1, p: p + (i - (len - 1) / 2) * 0.27 + (j % 2) * 0.13, y: y + 0.13 + j * 0.235, ry: YAW + (rng() - 0.5) * 0.06, rx: rng() * TAU, k: 0.64, kx: 0.62, ky: 0.95 + rng() * 0.2, kz: 0.95 + rng() * 0.2 }); } C.addBox({ x: wx(s, p), z: wz(s, p), hx: 0.68, hz: len * 0.135 + 0.1, yaw: YAW, y0: y - 1, y1: y + 0.1 + (n - 1) * 0.235, tag: 'low-kiln', blocksCamera: false }); };
  rick(23.6, -11.2, 7, 6, TERR[0].y); rick(25.6, -11.6, 5, 4, TERR[0].y); rick(36.0, -11.0, 7, 7, TERR[1].y); rick(37.9, -11.3, 6, 4, TERR[1].y); rick(63.0, 12.55, 3, 5, TERR[3].y); rick(72.6, -13.6, 8, 7, TERR[4].y); rick(74.6, -14.0, 6, 5, TERR[4].y);
  // and what was swept out of the holes, under each haunch
  for (const [k, d, s] of [[1, -1, 27.4], [2, -1, 40.6], [3, 1, 49.2], [4, 1, 60.6], [5, -1, 80.4], [5, 1, 73.4]]) { const c = CH[k], y = TERR[k - 1].y, e = onEll(c, Math.asin(0.96) * d, 0).p; sheet(8, 4, (u, v) => { const n = noise2(u * 5 + k, v * 3); return [s + (u - 0.5) * 5.4, e + d * (-0.5 + v * 2.0 * (0.6 + 0.6 * n)), y + (0.55 * (1 - v) * (1 - v) * (0.4 + n) + 0.05) * (1 - Math.pow(Math.abs(u - 0.5) * 2, 4)) + 0.01, 2.0 + 0.8 * n * (1 - 0.6 * v), clamp01(1.25 - v * 1.25) * (u === 0 || u === 1 ? 0 : 1)]; }); for (let i = 0; i < 9; i++) { const a = s + (rng() - 0.5) * 5, b = e + d * (0.2 + rng() * 1.3); if (rng() < 0.6) sherd(a, b, y + 0.12, 0.8, rng()); else L.bricks.push({ s: a, p: b, y: y + 0.13, ry: rng() * TAU, rz: rng() - 0.5, k: 0.6 + rng() * 0.4, r: 0.85, g: 0.82, b: 0.8 }); } }
  yield;

  // ---- the clay: as it was dug and carried, cut into on its near side; the ring it was trodden in; the boxes drying
  { const s = -3.6, p = 14.6, g = G(s, p); sheet(26, 9, (u, v) => { const a = u * TAU, n = noise2(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + v), lump = noise2(Math.cos(a) * v * 7 + 9, Math.sin(a) * v * 7), r = 2.9 * v * (0.85 + 0.35 * n), P = p + Math.sin(a) * r * 0.85, cut = P < p - 0.55 && Math.cos(a) > -0.75 ? 1 : 0, k = Math.max(0, 1 - v * v); let h = (1.45 * k * (0.75 + 0.5 * n) + 0.42 * (lump - 0.4) * Math.min(1, k * 3)); if (cut) h = Math.min(h, 0.5 * Math.floor(k * 3) / 3 + 0.12); return [s + Math.cos(a) * r, P, g + h - (v === 1 ? 0.05 : 0), cut ? 4.05 : 4.2 + 0.7 * lump, v === 1 ? 0.1 : 1]; });
    // (its foot is trodden up on to, a step at a time, and not waded through)
    for (const [r, h] of [[1.7, 1.0], [2.15, 0.5], [2.6, 0.24]]) C.addCylinder({ x: wx(s, p + 0.4), z: wz(s, p + 0.4), r, y0: g - 1, y1: g + h, tag: 'low-kiln', blocksCamera: false }); }
  { const s = -1.2, p = 9.9, g = G(s, p), x = wx(s, p), z = wz(s, p); geos.push(revolve(S, { x, y: g, z, row: ROW.WOOD, nu: 22, nv: 5, profile: (v) => [[1.95, g - 0.3], [1.9, g + 0.3], [1.84, g + 0.46], [1.62, g + 0.5], [1.5, g + 0.44], [1.45, g + 0.12]][Math.round(v * 5)], coord: (q) => brickH(0.2 + q.y * 0.5), amp: 0.03, erosion: 0.04 }));
    sheet(18, 4, (u, v) => { const a = u * TAU, r = 1.48 * v; return [s + Math.cos(a) * r, p + Math.sin(a) * r, g + 0.2 + 0.05 * Math.sin(a * 9 + v * 6) * v - (v < 0.2 ? 0.05 : 0), 4.05]; });
    for (let i = 0; i < 2; i++) L.logs.push({ s: s + 1.2 + i * 1.6, p: p + 1.6 - i * 0.1, y: g + 0.5 - i * 0.34, ry: YAW + 0.1, rz: 0.24, k: 0.5, kx: 1.0 });
    C.addCylinder({ x, z, r: 1.92, y0: g - 1, y1: g + 0.45, tag: 'low-kiln', blocksCamera: false }); out.push({ id: 'ring', p: new THREE.Vector3(x, g + 0.7, z), r: 2.4, title: 'The treading ring', text: 'Clay was trodden soft in here, round and round. It dried with the prints in it. They all go the one way, and the last of them step out over the rim on the side toward the kiln.' }); }
  for (const [s, p, n] of [[4.6, 13.0, 5], [4.6, 14.7, 4], [8.6, 13.5, 4]]) { const g = G(s, p), w = n * 0.43 + 0.1; geos.push(mark(block(S, s - w, s + w, p - 0.5, p + 0.5, g + 0.42, g + 0.52, { row: ROW.WOOD, amp: 0.01, erosion: 0.02, rowH: 0.2, maxSeg: 3, coord: () => 2.2 }), 0)); for (const q of [-0.8, 0.8]) geos.push(block(S, s + q * w - 0.2, s + q * w + 0.2, p - 0.4, p + 0.4, g - 0.3, g + 0.43, { row: ROW.WOOD, rowH: 0.4, maxSeg: 2, coord: () => 2.6 }));
    for (let i = 0; i < n; i++) { const r = noise2(i * 3.1 + s, p); if (r > 0.70) continue; const two = r < 0.36 ? 2 : 1; for (let j = 0; j < two; j++) L.saggars.push({ s: s + (i - (n - 1) / 2) * 0.86, p: p + (rng() - 0.5) * 0.08, y: g + 0.52 + j * 0.46, k: 1.3, r: 1.2, g: 1.45, b: 1.8 }); }
    C.addBox({ x: wx(s, p), z: wz(s, p), hx: w, hz: 0.5, yaw: YAW, y0: g - 1, y1: g + 0.52, tag: 'low-kiln', blocksCamera: false }); }
  yield;
  // ---- the hill beside it: its own rock showing where the terraces were cut in, and a few that rolled
  site.rocks = [[27.5, -18.4, 1.1], [29.0, -19.9, 0.7], [44.5, 20.5, 1.3], [46.4, 22.6, 0.8], [60.5, -20.0, 1.2], [62.6, -22.0, 0.7], [66.5, 21.0, 1.5], [83.0, -21.6, 1.4], [85.6, -23.4, 0.8], [28.0, 19.0, 1.0], [13.5, -17.0, 0.9], [36.5, 25.0, 0.8]].map(([s, p, k]) => ({ s, p, k, y: G(s, p) }));
  // three bowls that came out of the fire as one, stood up on the tail of the low tip
  { const T = TIPS[0], s = T.s - 2.6, p = T.d * (terrW(T.s) + T.l + 1.5), y = G(s, p); L.waster = { s, p, y }; out.push({ id: 'waster', p: new THREE.Vector3(wx(s, p), y + 0.5, wz(s, p)), r: 1.9, title: 'Three bowls', text: 'They sank into one another in the fire and came out as one. Everything else here was thrown. These were carried down and set upright.' }); }
  void tipH; return L;
}
