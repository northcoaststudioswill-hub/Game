// The small town in the floor's bowl: the Drowned Town itself (town/shape.js) at one to thirty across the ground and a
// little over half that in its heights. Its four terraces, its round court, the stairs, the houses that have roofs and
// those that have none, the tower, the works at the end of their causeway, the gutter round the rim. Whoever has been
// there can find the street he came down by. Painted clay, all of it in the house's one batch of wares.

import * as THREE from 'three';
import { TAU, lerp, noise2 } from '../../../core/math.js';
import { FY, K, BOWL, townY } from './plan.js';
import { CLAY, box } from './ware.js';
import * as T from '../town/shape.js';

const D = Math.PI / 180, P = (a, r, lx = 0, lz = 0) => { const [x, z] = T.at(a, r, lx, lz); return [BOWL.x + (x - T.C.x) * K, BOWL.z + (z - T.C.z) * K]; };

/** A roof hipped at both ends: hx, hz half sizes, h high. Its sides are flat, so each takes the light its own way. */
function hip(hx, hz, h) {
  const r = Math.max(0, hx - hz), A = [-hx, 0, -hz], B = [hx, 0, -hz], C = [hx, 0, hz], E = [-hx, 0, hz], R = [-r, h, 0], S = [r, h, 0];
  const f = [C, S, R, C, R, E, A, R, S, A, S, B, B, S, C, E, R, A], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(f.flat(), 3)); g.computeVertexNormals(); return g;
}
/** The bowl: rings of points on the town's own ground, with two rings at each terrace's edge so that it is a step. */
function bowl(from, to) {
  const NA = 108, out = [], cc = [], c = new THREE.Color(), rows = [];
  for (let i = from; i <= to; i++) {
    const a = -205.9 + (i % NA) / NA * 360, e = [0, 1, 2, 3].map((k) => (a <= T.A1 && a >= T.A0 ? T.edgeR(k, a) : [46, 37, 28.5, 21][k])), q = 0.1;
    rows.push([[0.01, 2], [9, 2], [T.COURT_R - q, 2], [T.COURT_R + q, 1], [(T.COURT_R + e[3]) / 2, 0], [e[3] - q, 0], [e[3] + q, 1], [(e[3] + e[2]) / 2, 0], [e[2] - q, 0], [e[2] + q, 1], [(e[2] + e[1]) / 2, 0], [e[1] - q, 0], [e[1] + q, 1], [(e[1] + e[0]) / 2, 0], [e[0] - q, 0], [e[0] + q, 1], [e[0] + 1.1, 3], [e[0] + 3.2, 3], [e[0] + 3.5, 3]]
      .map(([r, k], j, L) => {
        const [x, z] = T.at(a, r), p = P(a, r), y = j === L.length - 1 ? -0.06 : k === 3 ? townY(T.RIM) : townY(T.height(x, z, T.RIM)), n = noise2(p[0] * 9, p[1] * 9), bed = Math.floor((y + 0.4) * 34) % 3;      // (the bare side in beds, as the rock is)
        if (T.inTown(a) > 0.5) { c.copy(k === 1 ? CLAY.umber : k === 3 ? CLAY.ochre : k === 2 ? CLAY.bone : CLAY.cream); if (k === 1) c.lerp(CLAY.ochre, 0.45); } else c.copy(k === 3 ? CLAY.ochre : k === 2 ? CLAY.bone : [CLAY.sand, CLAY.rose, CLAY.cream][bed]);
        if (k === 2 && r > 5) c.lerp(CLAY.sand, 0.5); c.multiplyScalar(0.92 + 0.16 * n); return [p[0], y, p[1], c.r, c.g, c.b];
      }));
  }
  const M = rows[0].length, put = (q) => { out.push(q[0], q[1], q[2]); cc.push(q[3], q[4], q[5]); };
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < M; j++) { const A = rows[i][j], B = rows[i][j + 1], E = rows[i + 1][j + 1], F = rows[i + 1][j]; for (const q of [A, E, B, A, F, E]) put(q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.computeVertexNormals(); return { g, cc };
}

export function* smallTown(ware) {
  for (let k = 0; k < 9; k++) { const { g, cc } = bowl(k * 12, k * 12 + 12); let i = 0; ware.add(g, [0, FY, 0], 0, 1, (p, n, c) => { c.setRGB(cc[i], cc[i + 1], cc[i + 2]); i += 3; }, 0.12); yield; }
  const y = (h) => FY + townY(h), yaw = (a) => T.yawAt(a), put = (g, a, r, yy, c, s = 1, lx = 0, lz = 0, m = 0.1) => { const [x, z] = P(a, r, lx, lz); ware.add(g, [x, yy, z], yaw(a), s, c, m); };
  // the houses: shut ones under their roofs, open ones with a floor to see, yards with a low wall round them
  for (let i = 0; i < T.PLOTS.length; i++) {
    const q = T.PLOTS[i]; if (i % 8 === 7) yield;
    const hx = q.w * K / 2, hz = q.d * K / 2, y0 = y(q.y) - 0.004, h = 0.058 + 0.014 * ((i * 7) % 4) / 3, w = 0.011, wall = [CLAY.cream, CLAY.bone, CLAY.sand][i % 3];
    if (q.kind === 'house') { put(box(hx * 2, h, hz * 2), q.a, q.r, y0 + h / 2, wall); put(hip(hx + 0.012, hz + 0.012, 0.062), q.a, q.r, y0 + h, (p, n, c) => c.copy(i % 5 === 2 ? CLAY.rose : CLAY.terra).multiplyScalar(0.86 + 0.34 * n.z + 0.2 * n.x), 1, 0, 0, 0.3); put(box(0.022, 0.036, 0.004), q.a, q.r, y0 + 0.018, CLAY.dark, 1, 0, q.d / 2); if (i % 2) put(box(0.014, 0.012, 0.004), q.a, q.r, y0 + 0.042, CLAY.dark, 1, q.w * 0.28, q.d / 2); continue; }
    const H = q.kind === 'yard' ? 0.02 : h * 0.8; put(box(hx * 2, H, w), q.a, q.r, y0 + H / 2, wall, 1, 0, -q.d / 2); for (const s of [-1, 1]) { put(box(w, H, hz * 2), q.a, q.r, y0 + H / 2, wall, 1, s * q.w / 2); put(box(hx * 0.68, H * 0.8, w), q.a, q.r, y0 + H * 0.4, wall, 1, s * q.w * 0.33, q.d / 2); }
    if (q.kind === 'open') { put(box(hx * 0.5, 0.012, hz * 0.4), q.a, q.r, y0 + 0.008, CLAY.umber, 1, q.w * 0.18, -q.d * 0.16); } else put(box(hx * 1.3, 0.006, hz), q.a, q.r, y0 + 0.004, CLAY.teal);
  } yield;
  // the stairs, three treads for their many
  for (const S of T.STAIRS) for (let k = 0; k < 3; k++) { const h = lerp(townY(S.top), townY(S.bot), (k + 0.6) / 3), L = S.len / 3; put(box(S.w * 2 * K, 0.05, L * K * 1.02), S.a, S.r - L * (k + 0.5), FY + h - 0.025, k % 2 ? CLAY.sand : CLAY.bone); }
  yield;
  // the tower and the stair wound round it; the works; the causeway on its piers; the gutter round it all
  { const W = T.TOWER, [x, z] = P(W.a, W.d), y0 = y(W.base) - 0.02, y1 = y(W.top), H = y1 - y0; ware.add(new THREE.CylinderGeometry(W.r * K * 0.9, W.r * K, H, 14), [x, y0 + H / 2, z], 0, 1, (p, n, c) => c.copy(Math.abs(p.y - H * 0.36) < 0.012 ? CLAY.teal : CLAY.cream)); ware.add(new THREE.CylinderGeometry(0.001, W.r * K * 1.25, 0.07, 14), [x, y1 + 0.034, z], 0, 1, CLAY.terra);
    for (let i = 0; i < 27; i++) { const s = T.towerStep(i * 2), h = FY + townY(s.y), r = (W.r + W.out / 2) * K; ware.add(box(0.05, 0.014, 0.03), [x + Math.cos(s.a) * r, h, z + Math.sin(s.a) * r], -s.a, 1, CLAY.ochre); } }
  { const W = T.WORKS, C = T.CAUSEWAY, yd = y(W.deck), yb = y(T.COURT), h = yd - yb; for (const s of [-1, 1]) put(box((W.hx - W.mouthW) * K, h, W.hz * 2 * K), W.a, W.r, yb + h / 2, CLAY.ochre, 1, s * (W.hx + W.mouthW) / 2); put(box(W.hx * 2 * K, 0.05, W.hz * 2 * K), W.a, W.r, yd - 0.025, CLAY.sand);
    { const [x, z] = P(W.a, W.r); ware.add(new THREE.TorusGeometry(0.055, 0.011, 5, 16), [x, yd + 0.055, z], yaw(W.a), 1, CLAY.umber); }
    const m = (C.r0 + C.r1) / 2; put(box(C.hw * 2 * K, 0.026, (C.r1 - C.r0) * K), W.a, m, yd - 0.013, CLAY.cream); for (const r of C.piers) { const g = y(T.height(...T.at(W.a, r), T.RIM)) - 0.03; put(box(0.06, yd - g, 0.04), W.a, r, (yd + g) / 2, CLAY.ochre); } }
  yield;
  { const G = T.GUTTER, q = (p) => [BOWL.x + (p.x - T.C.x) * K, BOWL.z + (p.z - T.C.z) * K]; for (let i = 0; i + 2 < G.length; i += 2) { const a = q(G[i]), b = q(G[Math.min(G.length - 1, i + 2)]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; ware.add(box(0.022, 0.02, L + 0.004), [(a[0] + b[0]) / 2, FY + 0.05, (a[1] + b[1]) / 2], Math.atan2(b[0] - a[0], b[1] - a[1]), 1, CLAY.teal); } }
  void TAU; void D;
}
