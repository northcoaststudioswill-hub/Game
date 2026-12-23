// More of what was begun on the page, away from the square, in every state of finish; and the pieces of it that draw
// themselves on a little as he comes up to them, and slip back to a ghost of their lines when he has gone.
//
//   the arcade   five arches down the west side: one built up in wash, one with its ring of stones, one still on the timbers
//                it was to be turned over, one struck with a cord, one only measured
//   the trees    seven of the one tree, set out on a line to the vanishing point, each with less of it done
//   the jar      drawn nine times over, lying on the page, till it was the one that stands in the Rows
//   the hand     tried three times on the ground by the ring, life size to something eleven metres high
//   the stance   two feet marked on the page and a staff of heads: where whoever they drew from stood
//   the ghosts   a road that went another way, and a square that was wider: rubbed out, and still there if you look
//
// `Studies` says how far on each piece is (U.uFill, drawing.js NEAR). Once the figure on the island is finished they stay done.

import { TAU, clamp, clamp01, lerp, makeRng } from '../../../core/math.js';
import { LEVEL, ARCADE, GROVE, JARROW, HANDS, STANCE, VP, ISLE, COLS, colX, sdGap } from './plan.js';
import { INK, PENCIL, FAINT, TERRA, PAPER, SHADE, TEAL, ROSE, OCHRE, NEAR } from './drawing.js';

const Y = LEVEL + 0.035, LEAF = 7.4, OLIVE = [0.56, 0.58, 0.36], DEEP = [0.36, 0.47, 0.37], TERRA2 = [0.62, 0.27, 0.15];
/** Part numbers: trees 3 to 6, arches 2 to 4, the last hand, him, the last jar. */
export const TREE = NEAR, ARCH = NEAR + 4, HAND = NEAR + 7, HIM = NEAR + 8, JAR = NEAR + 9;
/** Where each comes on: all of it within `r0` metres, none beyond `r1`. */
export const LIVE = [
  ...GROVE.slice(3).map((t, i) => ({ part: TREE + i, x: t.x, z: t.z, r0: 7, r1: 13, s: 2 })),
  ...[2, 3, 4].map((k, i) => ({ part: ARCH + i, x: ARCADE.x, z: ARCADE.z0 - (k + 0.5) * ARCADE.span, r0: 7, r1: 13, s: 2 })),
  { part: HAND, x: HANDS[2].x, z: HANDS[2].z, r0: 5, r1: 9, s: 1 }, { part: JAR, x: JARROW.x + 8 * JARROW.d, z: JARROW.z + 0.6, r0: 3.4, r1: 7, s: 1 },
];

export function* studies(W, K, C) {
  const r = makeRng(3391);
  yield* arcade(W, K, C, r); for (const t of GROVE) { tree(W, K, C, t, makeRng(700 + t.k)); if (t.k % 2) yield; } yield; jars(W, K, r); yield; hands(W, K, r); yield; stance(K); ghosts(K, r); yield;
}

// ------------------------------------------------------------------ the arcade
function* arcade(W, K, C, r) {
  const { x, z0, span, n, pier: p, spring, h } = ARCADE, R = span / 2 - p, y0 = LEVEL, crown = spring + R;
  const pierAt = (i) => z0 - i * span, box4 = (q, fn) => { for (let e = 0; e < 4; e++) fn(q[e], q[(e + 1) % 4]); };
  for (let i = 0; i <= n; i++) {                     // the piers
    const z = pierAt(i), f = [1.7, 1.45, 1.05, 0.42, -1, -1][i];
    if (f > 0) {
      const g = (y) => f + 0.35 - (i < 2 ? 0.05 : 0.62) * (y - y0) / spring;
      W.box(x, z, p + 0.16, p + 0.16, 0, y0 - 0.2, y0 + 0.26, SHADE, (_, y) => g(y)); W.box(x, z, p, p, 0, y0 + 0.26, y0 + spring - 0.3, PAPER, (_, y) => g(y), { cut: 3 }); W.box(x, z, p + 0.14, p + 0.14, 0, y0 + spring - 0.3, y0 + spring, TERRA2, (_, y) => g(y) - 0.1);
      C.addBox({ x, z, hx: p + 0.1, hz: p + 0.1, yaw: 0, y0: y0 - 1, y1: y0 + spring, climbable: false, walkable: false, blocksCamera: false, tag: 'blank' });
    }
    const live = i > 2 ? 0.02 : 0, q = [[-p, -p], [p, -p], [p, p], [-p, p]];
    if (i < 5) for (const [a, b] of [[0.0, 0.16], [spring - 0.3, 0.14], [spring, 0.14]]) box4(q, (u, v) => K.line([x + u[0] + Math.sign(u[0]) * b, y0 + a + 0.03, z + u[1] + Math.sign(u[1]) * b], [x + v[0] + Math.sign(v[0]) * b, y0 + a + 0.03, z + v[1] + Math.sign(v[1]) * b], i < 3 ? PENCIL : FAINT, 0.024, { over: 0.25, live }));
    else box4(q, (u, v) => K.line([x + u[0], Y, z + u[1]], [x + v[0], Y, z + v[1]], FAINT, 0.02, { over: 0.4 }));
    if (i < 5) for (const u of q) K.line([x + u[0], y0, z + u[1]], [x + u[0], y0 + (i === 4 ? 1.7 : spring), z + u[1]], i < 3 ? PENCIL : FAINT, 0.024, { over: 0.2, live, twice: i === 3 });
    K.line([x - 1.3, Y, z], [x + 1.3, Y, z], TERRA, 0.026, { over: 0 });                                         // its middle, ticked on the ground
  }
  yield;
  for (let a = 0; a < n; a++) {
    const zc = pierAt(a) - span / 2, part = a > 1 ? ARCH + a - 2 : -1, o = { part }, f = [1.7, 1.15, 1.2, 0.9, 0.55][a], M = 14, at = (t, rad, dx) => { const q = Math.PI * t; return [x + dx, y0 + spring + Math.sin(q) * rad, zc + Math.cos(q) * rad]; }, V = 0.52;
    if (part >= 0) K.begin(part);
    // struck: the arc and the ring of stones over it, from a mark at the springing; then each joint, to the same mark
    for (const dx of a < 3 ? [p, -p] : [p]) for (const rad of [R, R + V]) { const P = []; for (let q = 0; q <= 26; q++) P.push(at(q / 26, rad, dx * 1.01)); K.path(P, a < 3 ? INK : PENCIL, 0.034, 0.9, a > 2 ? 0.02 : 0); if (a) { const Q = []; for (let q = -2; q <= 22; q++) Q.push(at(q / 26 + 0.03, rad * 1.008, dx * 1.01)); K.path(Q, FAINT, 0.022, 0.6, 0.015); } }
    if (a < 4) for (let q = 0; q <= 13; q++) K.line(at(q / 13, R, p * 1.01), at(q / 13, R + V, p * 1.01), PENCIL, 0.024, { over: a > 1 ? 0.5 : 0.03 });
    K.line([x + p, y0 + spring, zc - 0.3], [x + p, y0 + spring, zc + 0.3], TERRA, 0.03, { over: 0 }); K.line([x + p, y0 + spring - 0.3, zc], [x + p, y0 + spring + 0.3, zc], TERRA, 0.03, { over: 0 });
    if (a > 1) for (let q = 1; q < 6; q++) K.line([x + p, y0 + spring, zc], at(q / 6, R, p), FAINT, 0.018, { over: 0, live: 0.01 });
    if (a === 2) {                                     // the timbers it was to be turned over
      for (const dx of [-0.4, 0.4]) { const L = (y1, z1, y2, z2, w = 0.05) => K.line([x + dx, y0 + y1, zc + z1], [x + dx, y0 + y2, zc + z2], PENCIL, w, { over: 0.15, twice: true, off: 0.04 }); L(spring - 0.1, -R, spring - 0.1, R); L(0, -R + 0.15, spring, -R + 0.15); L(0, R - 0.15, spring, R - 0.15); L(spring, -R * 0.62, crown - 0.75, 0); L(spring, R * 0.62, crown - 0.75, 0); L(spring, 0, crown - 0.1, 0); L(0, 0, spring, 0); } }
    // the wall over it
    if (a < 4) for (const [y, c] of [[h - 0.42, PENCIL], [h, a < 2 ? INK : PENCIL]]) for (const dx of a < 2 ? [p, -p] : [p]) K.line([x + dx * 1.12, y0 + y, zc + span / 2], [x + dx * 1.12, y0 + y, zc - span / 2], c, 0.03, { over: 0.6, twice: a > 1, off: 0.03 });
    if (a < 3) for (let j = 0; j < 4; j++) for (let q = 0; q < 5; q++) { const y = spring + 0.55 + j * 0.68, z = zc + span / 2 - 0.3 - q * 1.5 - (j & 1) * 0.7; if (Math.hypot(y - spring, z - zc) < R + V + 0.1 || Math.hypot(y - spring, z - 1.1 - zc) < R + V + 0.1 || y > h - 0.5) continue; K.line([x + p * 1.01, y0 + y, z], [x + p * 1.01, y0 + y, z - 1.1], FAINT, 0.018, { over: 0 }); }
    if (part >= 0) K.end();
    // the wash
    const fin = (y, z) => f + 0.35 - (a < 1 ? 0 : 0.55) * clamp01((pierAt(a) - z) / span) - (a < 1 ? 0.2 : 0.75) * clamp01((y - y0 - spring) / (h - spring)) * (a ? 1.1 : 0.4);
    for (let q = 0; q < M; q++) {
      const t0 = q / M, t1 = (q + 1) / M, e = (P, d = 0) => fin(P[1], P[2]) + d;
      for (const s of [1, -1]) {
        const A = at(t0, R, p * s), B = at(t1, R, p * s), A2 = at(t0, R + V, p * s), B2 = at(t1, R + V, p * s), out = 0.03 * s, w = (P) => [P[0] + out, P[1], P[2]], ord = (l) => (s > 0 ? l : [l[1], l[0], l[3], l[2]]);
        const Q = ord([w(A), w(B), w(B2), w(A2)]); W.quad(...Q, q % 2 ? OCHRE : [0.84, 0.75, 0.6], Q.map((P) => e(P, a === 1 ? 0.55 : 0.15)), o);       // a ring of stones, tone and tone about
        const top = y0 + h - 0.42, T0 = [A2[0], top, A2[2]], T1 = [B2[0], top, B2[2]]; if (Math.max(A2[1], B2[1]) < top) { const S = ord([A2, B2, T1, T0]); W.quad(...S, PAPER, S.map((P) => e(P)), o); } }
      const A = at(t0, R, p), B = at(t1, R, p), A3 = at(t0, R, -p), B3 = at(t1, R, -p); W.quad(A, A3, B3, B, SHADE, [e(A, 0.2), e(A3, 0.2), e(B3, 0.2), e(B, 0.2)], o);
    }
    for (const s of [1, -1]) { const zp = zc + s * (span / 2 - (p - V) / 2), hw = (p - V) / 2 + 0.01; W.box(x, zp, p, hw, 0, y0 + spring, y0 + h - 0.42, PAPER, (_, y, z) => fin(y, z), { ...o, cut: 2 }); }
    W.box(x, zc, p + 0.12, span / 2, 0, y0 + h - 0.42, y0 + h, TERRA2, (_, y, z) => fin(y, z) + (a === 1 ? -0.2 : 0.1), { ...o, cut: 4 }); yield;
  }
  { const z = pierAt(0) - span / 2; K.line([x + 2.1, Y, pierAt(0) - p], [x + 2.1, Y, pierAt(1) + p], TERRA, 0.026, { over: 0 }); for (const e of [pierAt(0) - p, pierAt(1) + p]) K.line([x + 1.9, Y, e + 0.2], [x + 2.3, Y, e - 0.2], TERRA, 0.026, { over: 0 }); K.note(x + 2.6, Y, z + 0.4, 0, -1, { rows: 3, s: 1.1 }); }
}

// ------------------------------------------------------------------ the trees
function tree(W, K, C, t, r) {
  const { x, z, k, s } = t, y0 = LEVEL, part = k > 2 ? TREE + k - 3 : -1, H = 4.6 * s, f = [1.7, 1.5, 0.95, 1.5, 1.35, 1.2, 1.1][k], o = { part }, lean = 0.5 * s;
  // the one tree: a trunk that leans out and forks, boughs, and its leaf in flat beds
  const trunk = [[0, 0, 0, 0.3], [0.06, 0.5, 0.02, 0.2], [0.16, 1.4, 0.05, 0.15], [0.42, 2.4, 0.0, 0.13]], boughs = [[[0.42, 2.4, 0, 0.1], [0.0, 3.2, 0.2, 0.075], [-0.9, 3.9, 0.3, 0.045], [-1.5, 4.2, 0.2, 0.02]], [[0.42, 2.4, 0, 0.1], [0.95, 3.2, -0.15, 0.08], [1.5, 4.1, -0.2, 0.05], [2.0, 4.6, 0.1, 0.02]], [[0.72, 2.85, -0.1, 0.07], [0.8, 3.6, -0.7, 0.05], [0.4, 4.4, -1.2, 0.025]], [[0.2, 2.8, 0.1, 0.06], [0.5, 3.7, 0.7, 0.045], [0.9, 4.5, 1.1, 0.02]]];
  const beds = [[-1.45, 4.25, 0.25, 1.15, 0.34], [1.95, 4.75, 0.05, 1.3, 0.36], [0.35, 4.6, -1.2, 1.1, 0.32], [0.85, 4.75, 1.05, 1.05, 0.3], [0.35, 5.25, 0, 1.45, 0.36]], P = (q) => [x + q[0] * s + lean * 0, y0 + q[1] * s, z + q[2] * s];
  K.line([x - 0.6, Y, z], [x + 0.6, Y, z], TERRA, 0.026, { over: 0 }); K.line([x, Y, z - 0.6], [x, Y, z + 0.6], TERRA, 0.026, { over: 0 });
  if (part >= 0) K.begin(part);
  K.path([...trunk, ...boughs[1].slice(1)].map((q) => P([q[0], q[1], q[2]])), INK, 0.055, 0.85, 0.01);          // the one line it all hangs on
  if (k < 6) for (const L of [trunk, ...boughs]) { const n = L === trunk ? 2 : 1; for (let e = 0; e < n; e++) K.path(L.map((q) => P([q[0] + (e ? -1 : 1) * q[3] * 1.05, q[1], q[2] + 0.02])), PENCIL, 0.03, 0.85, k > 2 ? 0.012 : 0); }
  for (let b = 0; b < beds.length - (k > 4 ? 2 : 0); b++) { const [bx, by, bz, br, bh] = beds[b], c = P([bx, by, bz]); K.ring(c, [1, 0, 0], [0, 0, 1], br * s, br * s * 0.85, k < 3 ? PENCIL : FAINT, 0.024, { n: 14, live: 0.015 }); if (k < 6) { const Q = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = 1 + 0.12 * Math.abs(Math.sin(i * 1.7 + b)); Q.push([c[0] + Math.cos(a) * br * s * q, c[1] + (Math.sin(a) > 0 ? Math.sin(a) * bh * 1.7 : Math.sin(a) * bh * 0.5) * s * q, c[2] + 0.1 * Math.sin(i)]); } K.path(Q, PENCIL, 0.03, 0.8, 0.012); } }
  K.path(Array.from({ length: 13 }, (_, i) => [x + 0.35 * s + Math.cos(i / 12 * Math.PI) * 3.2 * s, y0 + (4.5 + Math.sin(i / 12 * Math.PI) * 1.4) * s, z]), FAINT, 0.022, 0.5, 0.015);
  if (part >= 0) K.end();
  const bark = [0.72, 0.5, 0.36], g = (y) => f + 0.6 - 0.75 * y / H * (k === 2 ? 1.7 : 1);
  W.tube(trunk.map((q) => [...P(q), q[3] * s, g(q[1])]), bark, { seg: 8, part }); if (k !== 2) for (const L of boughs) W.tube(L.map((q) => [...P(q), q[3] * s, g(q[1])]), bark, { seg: 6, part });
  // its leaf, laid in flat, darker under
  beds.forEach(([bx, by, bz, br, bh], b) => { if ((k === 1 && b > 2) || k === 2 || (k > 3 && b > 6 - k)) return; const c = P([bx, by, bz]), e = LEAF + (k === 1 ? -0.55 + 0.1 * b : f - 1.35), base = W.count; for (const [dy, m] of [[0.9, 0.05], [0.8, 0.45], [0.35, 0.86], [0, 1], [-0.28, 0.8], [-0.3, 0.05]]) for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, rr = br * m * (1 + 0.13 * Math.sin(a * 5 + b * 2) + 0.07 * Math.sin(a * 9 + b)) * s, ny = dy > 0.3 ? 0.9 : dy < -0.1 ? -0.9 : 0.1, nr = Math.sqrt(1 - ny * ny); W.vert(c[0] + Math.cos(a) * rr, c[1] + dy * bh * s, c[2] + Math.sin(a) * rr * 0.86, Math.cos(a) * nr, ny, Math.sin(a) * nr, dy < 0 ? DEEP : b % 2 ? OLIVE : [0.64, 0.62, 0.38], e - 0.35 * m * (dy <= 0 ? 0.8 : 0.3), part); } for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { const q = base + j * 13 + i, u = q + 13; W.i.push(q, q + 1, u, q + 1, u + 1, u); } });
  if (k < 3) C.addCylinder({ x: x + 0.05, z, r: 0.27 * s, y0: y0 - 1, y1: y0 + 2.2, climbable: false, walkable: false, blocksCamera: false, tag: 'blank' });
  if (k === 0) K.note(x - 2.7, Y, z + 1.6, 1, 0, { rows: 3, s: 1 });
}

// ------------------------------------------------------------------ the jar, nine times
/** Half widths up the jar, foot to rim, a jar one and a half metres high (rows/jars.js). */
const PROF = [[0.21, 0], [0.262, 0.07], [0.342, 0.2], [0.425, 0.36], [0.478, 0.52], [0.488, 0.62], [0.455, 0.725], [0.37, 0.81], [0.262, 0.865], [0.198, 0.895], [0.2, 0.952], [0.244, 0.988], [0.226, 1]];
function jars(W, K, r) {
  for (let i = 0; i < 9; i++) {
    const cx = JARROW.x + i * JARROW.d, zb = JARROW.z + 0.75, H = 1.55, w = 1 - i / 8, last = i === 8;
    // how far out each still was: too fat, too high in the shoulder, too narrow in the foot, and less so each time
    const wd = (rr, v) => rr * (1 + w * (0.42 * Math.sin(i * 2.3 + 0.7) * Math.exp(-(((v - 0.5) / 0.25) ** 2)) + 0.3 * Math.cos(i * 1.7) * Math.exp(-(((v - 0.05) / 0.14) ** 2)) + 0.5 * Math.sin(i * 3.1) * Math.exp(-(((v - 0.94) / 0.08) ** 2)))), hh = H * (1 + 0.16 * w * Math.sin(i * 1.9)), P = (u, v) => [cx + u, Y, zb - v * hh];
    if (last) K.begin(JAR);
    K.line(P(0, -0.12), P(0, 1.14), FAINT, 0.016, { over: 0.05 }); for (const [rr, v] of [PROF[0], PROF[5], PROF[9], PROF[11]]) K.ring(P(0, v), [1, 0, 0], [0, 0, 1], wd(rr, v), wd(rr, v) * 0.16, FAINT, 0.014, { n: 16 });
    for (const s of [1, -1]) for (let e = 0; e < (i < 6 ? 2 : 1); e++) K.path(PROF.map(([rr, v]) => P(s * wd(rr, v) * (1 + e * 0.03) + (r() - 0.5) * 0.012, v)), last || i > 5 ? INK : PENCIL, last ? 0.03 : 0.022, e ? 0.5 : 0.9);
    if (i > 2) for (const v of [0.735, 0.697]) { const e = wd(v > 0.7 ? 0.45 : 0.47, v); K.path([P(-e, v), P(-e * 0.4, v - 0.02), P(e * 0.4, v - 0.02), P(e, v)], PENCIL, 0.018, 0.8); }
    if (last) { K.line(P(-0.05, 0.6), P(0.05, 0.6), PENCIL, 0.016, { over: 0 }); for (let q = 0; q < 3; q++) K.line(P(-0.035, 0.585 - q * 0.02), P(0.035, 0.585 - q * 0.02), PENCIL, 0.012, { over: 0 }); K.end(); }
    // measured across, and crossed out
    if (i < 8) { K.line(P(-0.62, 0.6), P(0.62, 0.6), TERRA, 0.012, { over: 0 }); if (i % 3 !== 2) K.line(P(-0.5, 1.02), P(0.55, 0.0), i % 2 ? TERRA : PENCIL, 0.026, { over: 0.1 }); }
    if (i === 5 || last) for (let j = 0; j + 1 < PROF.length; j++) { const [a, va] = PROF[j], [b, vb] = PROF[j + 1], q = (u, v) => { const p = P(u, v); return [p[0], LEVEL + 0.03, p[2]]; }, m = (va + vb) / 2, col = m < 0.24 ? [0.66, 0.4, 0.29] : Math.abs(m - 0.75) < 0.05 ? [0.9, 0.86, 0.72] : TEAL, e = last ? 1.6 : 1.25 - 1.1 * m; W.quad(q(-wd(a, va), va), q(wd(a, va), va), q(wd(b, vb), vb), q(-wd(b, vb), vb), col, [e, e - (last ? 0 : 0.5), e - (last ? 0 : 0.5), e], { part: last ? JAR : -1, cut: 2 }); }
  }
  K.note(JARROW.x - 1.7, Y, JARROW.z + 0.5, 1, 0, { rows: 4, s: 0.9 });
}

// ------------------------------------------------------------------ the hand
const FING = [[-0.36, 1.02, 0.92, -0.16, 0.115], [-0.12, 1.12, 1.1, -0.04, 0.12], [0.13, 1.1, 1.02, 0.07, 0.115], [0.36, 0.98, 0.8, 0.2, 0.1]];   // u, v at the knuckle; length; angle; half width
function hands(W, K, r) {
  HANDS.forEach((h, n) => {
    const S = 1.45, c = Math.cos(h.a), s = Math.sin(h.a), P = (u, v, y = Y) => [h.x + (c * u + s * v) * S, y, h.z + (-s * u + c * v) * S], last = n === 2, col = n ? PENCIL : FAINT;
    if (last) K.begin(HAND);
    // the palm, a box with its corners taken off; the wrist going off to nothing
    K.path([[-0.42, -0.9], [-0.4, -0.1], [-0.52, 0.5], [-0.48, 1.0], [-0.24, 1.14], [0.0, 1.2], [0.25, 1.15], [0.47, 0.96], [0.5, 0.4], [0.38, -0.1], [0.36, -0.9]].map((q) => P(q[0], q[1])), last ? INK : col, 0.04, 0.9); if (n < 2) for (const e of [[[-0.55, -0.1], [-0.5, 1.12]], [[0.5, -0.1], [0.55, 1.1]], [[-0.6, 1.1], [0.6, 1.1]], [[-0.55, 0.0], [0.55, 0.0]], [[0, -1], [0, 2.4]]]) K.line(P(...e[0]), P(...e[1]), FAINT, 0.024, { over: 0.3, live: n ? 0 : 0.015 });
    const digit = (u, v, L, a, w, th) => {
      const da = n === 1 && !th ? 0.12 * (u + 0.3) : 0, q = a + da, ca = Math.cos(q), sa = Math.sin(q), D = (x, y) => P(u + ca * x + sa * y, v - sa * x + ca * y), l = L * (n === 0 ? 0.86 : n === 1 && u > 0.2 ? 1.18 : 1);
      if (n === 0) { K.line(D(0, 0), D(0, l), PENCIL, 0.034, { over: 0.1, twice: true, off: 0.03 }); for (const t of [0, 0.45, 0.75, 1]) K.ring(D(0, l * t), [1, 0, 0], [0, 0, 1], w * S * 1.15, w * S * 1.15, FAINT, 0.022, { n: 10 }); return; }
      const out = []; for (const e of [[-1, -0.05], [-1.04, 0.3], [-0.96, 0.46], [-1.0, 0.6], [-0.86, 0.8], [-0.78, 0.93]]) out.push(D(e[0] * w, e[1] * l)); for (let i = 1; i < 6; i++) { const b = Math.PI * (1 - i / 6); out.push(D(Math.cos(b) * w * 0.76, l * 0.93 + Math.sin(b) * w * 0.85)); } for (const e of [[0.78, 0.93], [0.88, 0.8], [1.0, 0.6], [0.96, 0.46], [1.05, 0.3], [1, 0]]) out.push(D(e[0] * w, e[1] * l));
      K.path(out, last ? INK : col, 0.036, 0.9); for (const t of [0.44, 0.74]) K.path([D(-w * 0.7, l * t), D(0, l * (t - 0.018)), D(w * 0.7, l * t)], PENCIL, 0.022, 0.8);
      if (last) { K.path([D(-w * 0.5, l * 0.86), D(-w * 0.5, l * 0.98), D(0, l * 1.02), D(w * 0.5, l * 0.98), D(w * 0.5, l * 0.86)], PENCIL, 0.02, 0.8); W.quad(D(-w, 0).map(dn), D(w, 0).map(dn), D(w * 0.8, l).map(dn), D(-w * 0.8, l).map(dn), ROSE2, [1.4, 1.2, 0.85, 1.0], { part: HAND, cut: 3 }); }
    };
    for (const [u, v, L, a, w] of FING) digit(u, v, L, a, w); digit(-0.42, 0.18, 0.95, n === 1 ? -1.25 : -0.72, 0.135, true);
    if (last) { for (const L of [[[-0.3, 0.05], [-0.12, 0.4], [-0.1, 0.8]], [[-0.38, 0.62], [0.0, 0.74], [0.42, 0.6]], [[-0.2, 0.86], [0.15, 0.94], [0.44, 0.8]]]) K.path(L.map((q) => P(q[0], q[1])), PENCIL, 0.024, 0.8); W.quad(P(-0.42, -0.5).map(dn), P(0.4, -0.5).map(dn), P(0.48, 1.05).map(dn), P(-0.48, 1.05).map(dn), ROSE2, [0.4, 0.3, 1.2, 1.4], { part: HAND, cut: 4 }); K.end(); K.note(...P(0.9, 0.4), c, -s, { rows: 3, s: 1.2 }); }
    else K.line(P(-0.9, -0.4), P(0.9, 1.9), n ? TERRA : PENCIL, 0.05, { over: 0.4, twice: true, off: 0.06 });
  });
}
const ROSE2 = [0.88, 0.7, 0.56], dn = (v, i) => (i === 1 ? LEVEL + 0.03 : v);

// ------------------------------------------------------------------ where they stood to be drawn
/** Half of a person standing, seen from in front: [out, up] in heads and tails of one and four fifths of a metre. */
const MAN = [[0, 1.0], [0.035, 0.99], [0.05, 0.95], [0.045, 0.9], [0.03, 0.865], [0.035, 0.84], [0.12, 0.815], [0.145, 0.77], [0.16, 0.66], [0.175, 0.57], [0.185, 0.48], [0.175, 0.44], [0.155, 0.46], [0.15, 0.56], [0.125, 0.67], [0.105, 0.72], [0.09, 0.62], [0.1, 0.52], [0.105, 0.42], [0.09, 0.29], [0.085, 0.2], [0.06, 0.05], [0.09, 0.0], [0.03, 0.0], [0.035, 0.1], [0.03, 0.25], [0.012, 0.44]];
function stance(K) {
  const { x, z, yaw } = STANCE, c = Math.cos(yaw), s = Math.sin(yaw), H = 1.82, P = (u, v, y) => [x + c * u + s * v, LEVEL + y, z - s * u + c * v];
  for (const e of [-1, 1]) { const F = [[0.0, -0.13], [0.045, -0.1], [0.045, 0.0], [0.06, 0.09], [0.045, 0.15], [0, 0.17], [-0.04, 0.14], [-0.045, 0.04], [-0.035, -0.09], [0, -0.13]]; for (let q = 0; q < 2; q++) K.path(F.map(([u, v]) => P(e * 0.13 + e * u * (1.15 + q * 0.12), v * (1.15 + q * 0.08), 0.03)), q ? FAINT : INK, 0.02, 0.9); }
  K.hoop(x, LEVEL + 0.03, z, 0.62, PENCIL, 0.022, { n: 26 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + yaw; K.line([x + Math.cos(a) * 0.5, LEVEL + 0.03, z + Math.sin(a) * 0.5], [x + Math.cos(a) * 0.95, LEVEL + 0.03, z + Math.sin(a) * 0.95], TERRA, 0.024, { over: 0 }); }
  // the staff, ticked in heads
  K.line(P(1.15, -0.5, 0), P(1.15, -0.5, H * 1.12), PENCIL, 0.03, { over: 0.05, twice: true }); for (let i = 0; i <= 8; i++) K.line(P(1.15, -0.5, H * i / 8), P(i % 4 ? 1.27 : 1.42, -0.5, H * i / 8), i % 4 ? PENCIL : TERRA, 0.022, { over: 0 });
  K.line(P(-1.0, -0.5, H), P(1.15, -0.5, H), FAINT, 0.016, { over: 0.1, live: 0.01 }); K.note(...P(1.5, 0.5, 0.03), c, -s, { rows: 3, s: 0.8 });
  // whoever stood here, behind the marks: only when somebody does
  K.begin(HIM); for (const e of [1, -1]) K.path(MAN.map(([u, v]) => P(e * u * H * 0.98, -0.52, 0.02 + v * H)), INK, 0.03, 0.95, 0.004); for (const [v, w] of [[0.815, 0.14], [0.44, 0.11], [0.62, 0.095]]) K.line(P(-w * H, -0.52, v * H), P(w * H, -0.52, v * H), PENCIL, 0.018, { over: 0.05 }); K.path([[0, 0.86], [0.01, 0.7], [-0.01, 0.5], [0.0, 0.44]].map(([u, v]) => P(u * H, -0.52, v * H)), TERRA, 0.024, 0.9); K.end();
}

// ------------------------------------------------------------------ rubbed out, and still there
function ghosts(K, r) {
  const g = (P, w = 0.05, a = 0.2) => K.path(P.filter(([x, z]) => sdGap(x, z) > 0.4).map(([x, z]) => [x, Y - 0.005, z]), FAINT, w, a);
  // a road that went the other way about, to where the trees are now
  for (const s of [-1.6, 1.6]) g(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [lerp(704, 735, t * t) + s, lerp(-111.5, -140, t)]; }), 0.06, 0.24);
  for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15, x = lerp(704, 735, t * t), z = lerp(-111.5, -140, t); g([[x - 1.6, z], [x + 1.6, z]], 0.04, 0.17); }
  // a wider square: its columns' feet, and the line they stood on
  for (const s of [-1, 1]) { for (const c of COLS) { const x = colX(c.z) + s * 9.5; for (const q of [0.62, 0.4]) K.hoop(x, Y - 0.005, c.z, q, FAINT, 0.03, { al: 0.2, n: 14 }); } const a = COLS[0], b = COLS[5]; g([[colX(a.z) + s * 9.5, a.z + 2], [colX(b.z) + s * 9.5, b.z - 1]], 0.035, 0.18); }
  // the island, smaller, and to one side; and the cells it had
  for (const q of [10.5, 12.2]) K.ring([ISLE.x - 3.1, Y - 0.005, ISLE.z + 1.4], [1, 0, 0], [0, 0, 1], q, q, FAINT, 0.05, { al: 0.16, n: 40 });
  // on the way to the vanishing point: where it had been put first
  for (let i = 0; i < 7; i++) { const x = 731 + i * 2.7; g([[x, -146], [lerp(x, VP.x + 16, 0.55), lerp(-146, VP.z, 0.55)]], 0.03, 0.15); } void r;
}

// ------------------------------------------------------------------ how far on each is
export class Studies {
  constructor(site) { this.site = site; this.f = new Float32Array(LIVE.length); this._s = 0; this.him = 0; this.stillT = 0; this.stance = STANCE; }
  update(dt, ctx) {
    const S = this.site, U = S.U.uFill.value, p = ctx.pos, c = ctx.c, done = S.fight.done && S.fight.revealT < 0; this._s -= dt; let grew = null;
    LIVE.forEach((q, i) => {
      const d = Math.hypot(p.x - q.x, p.z - q.z), want = done ? 1 : clamp01((q.r1 - d) / (q.r1 - q.r0)), f = this.f[i], n = f < want ? Math.min(want, f + dt * (done ? 0.12 : 0.3)) : Math.max(want, f - dt * 0.075); if (n > f + 1e-4 && d < 16 && f < 0.9) grew = q; this.f[i] = n; U[q.part] = n;
    });
    if (grew && this._s <= 0) { this._s = 0.34 + 0.2 * Math.random(); _at.x = grew.x; _at.y = LEVEL + grew.s; _at.z = grew.z; ctx.sound.scratch(_at, 4); }
    // the two feet marked on the page: somebody stands in them, and keeps still
    const kept = S.has('lowBlankStood'), at = Math.hypot(p.x - STANCE.x, p.z - STANCE.z) < 0.55 && Math.abs(p.y - LEVEL) < 0.5; this.stillT = at && c.state === 'ground' && c.speed < 0.15 ? this.stillT + dt : 0;
    const w = kept ? 1 : clamp01((this.stillT - 0.8) / 4.5); if (w > this.him && this._s <= 0 && this.him < 0.95) { this._s = 0.25; _at.x = STANCE.x; _at.y = LEVEL + 1; _at.z = STANCE.z; ctx.sound.scratch(_at, 4); }
    this.him = w > this.him ? Math.min(w, this.him + dt * 0.4) : Math.max(w, this.him - dt * 0.35); U[HIM] = this.him;
    if (this.him >= 0.99 && !kept) { S.flag('lowBlankStood'); S.toast('Where they stood', 'Two feet marked on the page, and a staff beside them ticked off in heads. You stood in them and kept still, and it drew you. You come up to the same mark as whoever it was.', 8); }
  }
}
const _at = { x: 0, y: 0, z: 0 }; void clamp;
