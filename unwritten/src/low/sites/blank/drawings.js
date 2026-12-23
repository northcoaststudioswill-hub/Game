// What stands on the page: places the Makers began to draw at their own size and did not finish. One Wash and one
// Strokes for all of it (drawing.js), and colliders for what was finished enough to stand on or walk into. What is
// only lines he can walk through.
//
//   the road       the flags go on past the last line in colour, then in outline, then as one ruled line
//   the colonnade  six pairs up the square: the first nearly done, the last nothing but where they would have gone
//   the stair      fourteen steps of sixteen; the landing it was for was drawn first, and stands by itself
//   the house      a front, with a door that opens on the box the rest of it was to fill
//   the hill       an outline, with its contours guessed at

import { TAU, clamp01, lerp, makeRng, noise2 } from '../../../core/math.js';
import { LEVEL, WAY, COLS, colX, COL_H, COL_R, STAIR, HOUSE, HILL_OUT, ISLE, VP, sdGap } from './plan.js';
import { INK, PENCIL, FAINT, TERRA, PAPER, SHADE, TEAL, ROSE, OCHRE } from './drawing.js';
import { studies } from './studies.js';

const Y = LEVEL + 0.03;

export function* drawings(W, K, C, S) {
  const r = makeRng(6120);
  yield* road(W, K, r); yield* colonnade(W, K, C, r); yield* stair(W, K, C, r, S); yield* house(W, K, C, r); hill(K, r); yield;
  crossings(K); yield; yield* studies(W, K, C);
}

// ------------------------------------------------------------------ the road, drawn on
function* road(W, K, r) {
  const P = []; let s = 0; for (let i = 0; i < WAY.length; i++) { if (i) s += Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]); P.push([WAY[i][0], WAY[i][1], s]); }
  const at = (d) => { let i = 0; while (i < P.length - 2 && P[i + 1][2] < d) i++; const a = P[i], b = P[i + 1], L = b[2] - a[2], t = (d - a[2]) / L; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  const cols = [PAPER, SHADE, PAPER, OCHRE, TERRA2, PAPER, TEAL2, SHADE];
  for (let d = 0.5, k = 0; d < s; d += 0.98, k++) {
    const [x, z, ux, uz] = at(d), done = 1 - d / 30, hw = 1.6, n = 3, sh = (k & 1) * 0.5;
    for (let i = 0; i < n; i++) {
      const p = -hw + (i + 0.5) * (2 * hw / n) + sh - 0.25; if (r() > 0.3 + 0.8 * done) continue;
      const cx = x - uz * p, cz = z + ux * p, w = hw / n * r.range(0.82, 0.94), l = r.range(0.38, 0.45); if (sdGap(cx, cz) < 0.7) continue;
      const q = [[-w, -l], [w, -l], [w, l], [-w, l]].map(([a, b]) => [cx - uz * a + ux * b, Y, cz + ux * a + uz * b]);
      const f = done * 1.55 + r.range(-0.25, 0.25);
      if (f > 0.25) W.quad(q[0], q[3], q[2], q[1], cols[Math.floor(r() * cols.length)], q.map(() => f + r.range(-0.18, 0.18)));
      if (d < 34) for (let e = 0; e < 4; e++) if (done > 0.35 || r() < 0.65) K.line(up(q[e], 0.012), up(q[(e + 1) % 4], 0.012), done > 0.5 ? PENCIL : FAINT, 0.022, { over: 0.1, al: 0.8 });
    }
    if (k % 12 === 11) yield;
  }
  // its two edges, ruled, over everything, as far as the ring
  for (const sd of [-1, 1]) for (let i = 0; i + 1 < WAY.length - 1; i++) {
    const a = WAY[i], b = WAY[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * sd * 1.75, nz = (b[0] - a[0]) / L * sd * 1.75;
    let run = null; for (let t = 0; t <= 1.0001; t += 0.05) { const x = lerp(a[0], b[0], t) + nx, z = lerp(a[1], b[1], t) + nz, ok = sdGap(x, z) > 0.3; if (ok && !run) run = [x, z]; if ((!ok || t > 0.999) && run) { K.line([run[0], Y + 0.01, run[1]], [x, Y + 0.01, z], PENCIL, 0.028, { over: 0.3 }); run = null; } }
  }
}
const TERRA2 = [0.62, 0.27, 0.15], TEAL2 = [0.3, 0.5, 0.46], up = (p, h) => [p[0], p[1] + h, p[2]];

// ------------------------------------------------------------------ the colonnade
function* colonnade(W, K, C, r) {
  const y0 = LEVEL;
  for (const c of COLS) for (const s of [-1, 1]) {
    const x = colX(c.z) + s * c.half, z = c.z, f = c.fin - (s > 0 ? 0.14 : 0), h = COL_H;
    // construction first: the axis, the hoops it was to be turned on, the box of its foot and head
    K.line([x, y0, z], [x, y0 + h + 0.9, z], FAINT, 0.022, { over: 0.35, live: 0.012 });
    for (const [hy, hr] of [[0.42, 1.12], [1.7, 1.04], [3.2, 0.99], [4.7, 0.92], [h - 0.72, 0.86]]) K.hoop(x, y0 + hy, z, COL_R * hr, f > 0.9 ? PENCIL : FAINT, 0.02, { n: 16, live: f < 0.6 ? 0.02 : 0 });
    if (f < 1.05) for (const e of [-1, 1]) K.line([x + e * COL_R * 1.08, y0 + 0.4, z], [x + e * COL_R * 0.86, y0 + h - 0.5, z], PENCIL, 0.026, { twice: true, off: 0.03, live: 0.012 });
    for (const [a, b, hs] of [[0, 0.36, 0.62], [h - 0.4, h, 0.6]]) {
      const q = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]]; for (let e = 0; e < 4; e++) { const u = q[e], v = q[(e + 1) % 4]; K.line([x + u[0], y0 + a, z + u[1]], [x + v[0], y0 + a, z + v[1]], PENCIL, 0.022, { over: 0.25 }); K.line([x + u[0], y0 + b, z + u[1]], [x + v[0], y0 + b, z + v[1]], PENCIL, 0.024, { over: 0.25 }); K.line([x + u[0], y0 + a, z + u[1]], [x + u[0], y0 + b, z + u[1]], PENCIL, 0.02, { over: 0.08 }); }
    }
    if (f > 0.2) {
      const part = c.k >= 2 && c.k <= 4 ? (c.k - 2) * 2 + (s > 0 ? 1 : 0) : -1, o = { part }, g = (y) => f + 0.55 - 1.0 * (y / h) * (1.35 - f * 0.62);                   // finished from the foot up
      W.box(x, z, 0.62, 0.62, 0, y0 - 0.3, y0 + 0.2, SHADE, (_, y) => g(y - y0) + 0.2, o); W.box(x, z, 0.53, 0.53, 0, y0 + 0.2, y0 + 0.36, PAPER, (_, y) => g(y - y0) + 0.1, o);
      const rows = []; for (let q = 0; q <= 11; q++) { const t = q / 11, yy = 0.36 + t * (h - 0.76); rows.push([y0 + yy, COL_R * (1.1 - 0.24 * t + 0.05 * Math.sin(t * Math.PI)) * (q === 0 ? 1.12 : 1), g(yy)]); }
      W.turned(x, z, rows, PAPER, { seg: 14, part });
      W.turned(x, z, [[y0 + 0.36, COL_R * 1.3, g(0.4)], [y0 + 0.44, COL_R * 1.36, g(0.4)], [y0 + 0.52, COL_R * 1.2, g(0.5)]], TERRA2, { seg: 14, part });
      W.turned(x, z, [[y0 + h - 0.62, COL_R * 0.88, g(h - 0.6)], [y0 + h - 0.5, COL_R * 1.02, g(h - 0.5)], [y0 + h - 0.4, COL_R * 1.32, g(h - 0.4)]], TEAL2, { seg: 14, part });
      W.box(x, z, 0.6, 0.6, 0, y0 + h - 0.4, y0 + h, PAPER, (_, y) => g(y - y0), o);
      C.addCylinder({ x, z, r: 0.6, y0: y0 - 1, y1: y0 + 0.36, climbable: false, tag: 'blank' }); C.addCylinder({ x, z, r: COL_R + 0.08, y0: y0 - 1, y1: y0 + (f > 0.8 ? h : 3), climbable: false, walkable: false, blocksCamera: false, tag: 'blank' });
    }
    yield;
  }
  // what they carry: beams along each side over the first three, and one across the front; then only where they would run
  const top = y0 + COL_H;
  for (const s of [-1, 1]) {
    const X = (z) => colX(z) + s * 3.5; let pz = COLS[0].z + 1.1;
    for (let k = 0; k < 5; k++) {
      const nz = COLS[k + 1].z, f = 1.75 - k * 0.55 - (s > 0 ? 0.35 : 0), x0 = X(pz), x1 = X(nz); if (f > 0.1) W.box((x0 + x1) / 2, (pz + nz) / 2, 0.42, Math.abs(nz - pz) / 2, Math.atan2(x1 - x0, nz - pz), top, top + 0.62, k & 1 ? SHADE : PAPER, (x, y, z) => f - 0.6 * clamp01((pz - z) / 4), { cut: 2 });
      for (const [dx, dy] of [[-0.42, 0], [0.42, 0], [-0.42, 0.62], [0.42, 0.62], [-0.5, 0.8], [0.5, 0.8]]) K.line([x0 + dx, top + dy, pz], [x1 + dx, top + dy, nz], k < 2 ? PENCIL : FAINT, 0.024, { over: k < 3 ? 0.35 : 1.4, live: k > 2 ? 0.02 : 0 });
      pz = nz;
    }
  }
  const z0 = COLS[0].z, xl = colX(z0) - 4.3, xr = colX(z0) + 4.3;
  W.box((xl + xr) / 2 - 0.9, z0, (xr - xl) / 2 - 0.9, 0.46, 0, top + 0.62, top + 1.3, PAPER, (x) => 1.5 - 1.25 * clamp01((x - xl) / (xr - xl)), { cut: 5 });
  W.box((xl + xr) / 2 - 1.4, z0, (xr - xl) / 2 - 1.4, 0.56, 0, top + 1.3, top + 1.52, TERRA2, (x) => 1.35 - 1.3 * clamp01((x - xl) / (xr - xl)), { cut: 5 });
  for (const dz of [-0.46, 0.46]) for (const h of [0.62, 1.3, 1.52]) K.line([xl, top + h, z0 + dz], [xr, top + h, z0 + dz], PENCIL, 0.026, { over: 0.7, twice: h === 1.3 });
  // the lines it was all hung from, on to the point they run to
  for (const s of [-1, 1]) for (const h of [0.36, COL_H, COL_H + 0.62]) { const a = COLS[5], x = colX(a.z) + s * 3.5, t = 0.5; K.path([[x, y0 + h, a.z], [lerp(x, VP.x, t), lerp(y0 + h, y0 + 1.6, t), lerp(a.z, VP.z, t)]], FAINT, 0.02, 0.5, 0.015); }
  K.note(colX(-112) - 5.6, Y, -110.8, 1, 0.1, { rows: 4, s: 1.3 }); yield;
}

// ------------------------------------------------------------------ the stair that stops
function* stair(W, K, C, r, S) {
  const { x, z, yaw, hw, n, rise, going, drawn, gap, pad } = STAIR, dx = Math.sin(yaw), dz = Math.cos(yaw), y0 = LEVEL, P = (u, v, y) => [x + dz * u + dx * v, y, z - dx * u + dz * v];
  for (let k = 0; k < n; k++) {
    const a = k * going, b = a + going, y1 = y0 + (k + 1) * rise, yb = y0 + k * rise, f = 1.65 - 0.085 * k - (k >= drawn - 2 ? 0.25 * (k - drawn + 3) : 0);
    if (k < drawn) {
      W.quad(P(-hw, a, yb), P(hw, a, yb), P(hw, a, y1), P(-hw, a, y1), k % 5 === 2 ? TERRA2 : SHADE, f); W.quad(P(-hw, a, y1), P(hw, a, y1), P(hw, b, y1), P(-hw, b, y1), PAPER, [f + 0.1, f, f - 0.05, f + 0.05]);
      // the mass under it, finished only where the foot is
      for (const s of [-1, 1]) { const q = [P(s * hw, a, y0 - 0.3), P(s * hw, b, y0 - 0.3), P(s * hw, b, y1), P(s * hw, a, y1)], g = (v, h) => f + 0.15 - 0.10 * v + 0.05 * h; W.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), PAPER, s > 0 ? [g(a, 0) - 0.5 * a / 8, g(b, 0) - 0.5 * b / 8, f, f] : [g(b, 0) - 0.5 * b / 8, g(a, 0) - 0.5 * a / 8, f, f]); }
    }
    const col = k < drawn ? PENCIL : FAINT, lv = k < drawn ? 0 : 0.03, o = { over: k < drawn ? 0.08 : 0.25, live: lv };
    K.line(P(-hw, a, y1), P(hw, a, y1), k < drawn ? INK : FAINT, 0.028, o); K.line(P(-hw, a, yb), P(-hw, a, y1), col, 0.022, o); K.line(P(hw, a, yb), P(hw, a, y1), col, 0.022, o);
    for (const s of [-1, 1]) K.line(P(s * hw, a, y1), P(s * hw, b, y1), col, 0.022, o);
  }
  yield;
  const L = drawn * going, H = drawn * rise;
  C.addBox({ x: x + dx * L / 2, z: z + dz * L / 2, hx: hw, hz: L / 2, yaw, y0: y0 - 1, y1: y0 + 0.02, yEnd: y0 + H, steps: drawn, climbable: false, tag: 'blank' });
  // the line every tread was ruled to, on over the gap to the landing; the landing, on one pier, drawn from the top down
  const N = L + gap, c = P(0, N + pad, 0), top = y0 + H;
  for (const s of [-1, 1]) K.line(P(s * hw, 0, y0 + rise), P(s * hw, n * going, y0 + (n + 1) * rise), FAINT, 0.02, { over: 1.2, live: 0.012 });
  W.box(c[0], c[2], pad, pad, yaw, top - 0.34, top, PAPER, 1.6); W.box(c[0], c[2], pad + 0.1, pad + 0.1, yaw, top - 0.46, top - 0.34, TERRA2, 1.4);
  W.box(c[0], c[2], pad * 0.62, pad * 0.62, yaw, top - 4.6, top - 0.46, PAPER, (_, y) => 1.5 - 0.42 * (top - y), { cut: 3 });
  W.box(c[0], c[2], pad * 0.8, pad * 0.8, yaw, top - 0.9, top - 0.46, SHADE, 1.3);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const u = pad * 0.62; K.line(P(a * u, N + pad + b * u, y0), P(a * u, N + pad + b * u, top - 0.4), PENCIL, 0.024, { over: 0.5, twice: true, off: 0.04 }); }
  for (const h of [top, top - 0.34]) for (const [a, b, e, g] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) K.line(P(a * pad, N + pad + b * pad, h), P(e * pad, N + pad + g * pad, h), PENCIL, 0.026, { over: 0.22 });
  for (const s of [-1, 1]) for (let q = 0; q < 6; q++) { const a = L + 0.3 + q * (gap - 0.4) / 6; K.line(P(s * 0.42, a, top), P(s * 0.42, a + 0.5, top), TERRA, 0.024, { over: 0, live: 0.02 }); }
  C.addBox({ x: c[0], z: c[2], hx: pad, hz: pad, yaw, y0: top - 0.5, y1: top, climbable: false, tag: 'blank' });
  C.addBox({ x: c[0], z: c[2], hx: pad * 0.62, hz: pad * 0.62, yaw, y0: y0 - 1, y1: top - 0.5, climbable: false, walkable: false, tag: 'blank' });
  K.note(...P(-hw - 1.9, 0.6, Y), dx, dz, { rows: 4, s: 1.2 });
  S.stairTop = P(0, L - 0.4, top); S.landing = [c[0], top, c[2]]; yield;
}

// ------------------------------------------------------------------ the house with one side
function* house(W, K, C, r) {
  const { x, z, yaw, hw, h, depth, door, win } = HOUSE, nx = Math.sin(yaw), nz = Math.cos(yaw), y0 = LEVEL, T = 0.42;
  const P = (u, v, w) => [x + nz * u - nx * w, y0 + v, z - nx * u - nz * w];                     // u along the front, v up, w back from it
  const fin = (u, v) => 1.8 - 1.75 * clamp01((u + 0.6) / (hw + 0.6)) * (0.45 + 0.55 * v / h) - 0.28 * Math.max(0, v / h - 0.55) - (noise2(u * 0.7 + 3, v * 0.7) - 0.5) * 0.5;
  // the openings, and the wall between them
  const O = [{ u: door.u, w: door.w, y: -0.3, h: door.h + 0.3 }, ...win], us = [-hw, hw], vs = [-0.3, 0.55, 3.35, h]; for (const o of O) { us.push(o.u - o.w / 2, o.u + o.w / 2); vs.push(o.y, o.y + o.h); }
  const uniq = (a) => [...new Set(a.map((v) => +v.toFixed(3)))].sort((a, b) => a - b), U = uniq(us), V = uniq(vs), open = (u, v) => O.some((o) => Math.abs(u - o.u) < o.w / 2 && v > o.y && v < o.y + o.h);
  for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < V.length; j++) {
    const a = U[i], b = U[i + 1], c = V[j], d = V[j + 1]; if (open((a + b) / 2, (c + d) / 2)) continue;
    const F = [fin(a, c), fin(b, c), fin(b, d), fin(a, d)], cut = b - a > 1 ? 2 : 1, part = a > 1.9 ? 6 : -1;
    W.quad(P(a, c, 0), P(b, c, 0), P(b, d, 0), P(a, d, 0), c < 0.5 ? SHADE : PAPER, F, { cut, part }); W.quad(P(b, c, T), P(a, c, T), P(a, d, T), P(b, d, T), PAPER, [F[1] - 0.12, F[0] - 0.12, F[3] - 0.12, F[2] - 0.12], { cut, part });
  }
  yield;
  // its courses, begun
  for (let j = 1; j < 13; j++) { const v = j * 0.5; if (Math.abs(v - 3.35) < 0.2) continue; let u = -hw + r() * 0.8; while (u < hw) { const l = r.range(0.7, 2.4), e = Math.min(hw, u + l); if (!open(u, v) && !open(e, v) && !open((u + e) / 2, v) && r() < 1.15 - 0.6 * clamp01(-u / hw)) { K.line(P(u, v, -0.015), P(e, v, -0.015), FAINT, 0.018, { over: 0, al: 0.7 }); if (r() < 0.6) K.line(P(e, v, -0.015), P(e, v + 0.48, -0.015), FAINT, 0.018, { over: 0, al: 0.7 }); } u = e + r.range(0.1, 0.9); } }
  // the thickness of it, at the openings, the ends and the top; the frames, in terracotta and teal
  const reveal = (o, col) => { const a = o.u - o.w / 2, b = o.u + o.w / 2, c = o.y, d = o.y + o.h, f = (u, v) => fin(u, v) + 0.1; W.quad(P(a, c, T), P(a, c, 0), P(a, d, 0), P(a, d, T), SHADE, f(a, d)); W.quad(P(b, c, 0), P(b, c, T), P(b, d, T), P(b, d, 0), SHADE, f(b, d)); W.quad(P(a, d, 0), P(b, d, 0), P(b, d, T), P(a, d, T), SHADE, f(a, d)); if (o !== O[0]) W.quad(P(a, c, T), P(b, c, T), P(b, c, 0), P(a, c, 0), PAPER, f(a, c));
    const slab = (u0, u1, v0, v1, k) => { const q = 0.07; W.quad(P(u0, v0, -q), P(u1, v0, -q), P(u1, v1, -q), P(u0, v1, -q), k, [fin(u0, v0), fin(u1, v0), fin(u1, v1), fin(u0, v1)].map((e) => e + 0.1)); W.quad(P(u0, v1, -q), P(u1, v1, -q), P(u1, v1, 0), P(u0, v1, 0), k, fin(u0, v1)); W.quad(P(u0, v0, 0), P(u1, v0, 0), P(u1, v0, -q), P(u0, v0, -q), k, fin(u0, v0)); };
    slab(a - 0.18, b + 0.18, d, d + 0.24, col); if (o !== O[0]) slab(a - 0.14, b + 0.14, c - 0.14, c, col);
    for (const v of o === O[0] ? [d, d + 0.24] : [c, d, c - 0.14, d + 0.24]) K.line(P(a - 0.14, v, -0.08), P(b + 0.14, v, -0.08), PENCIL, 0.022, { over: 0.14 }); for (const u of [a, b]) K.line(P(u, Math.max(0, c), -0.02), P(u, d, -0.02), PENCIL, 0.022, { over: 0.14 }); };
  O.forEach((o, i) => reveal(o, i ? TEAL2 : TERRA2)); yield;
  W.quad(P(-hw, -0.3, T), P(-hw, -0.3, 0), P(-hw, h, 0), P(-hw, h, T), SHADE, [1.6, 1.6, 1.1, 1.1]);
  for (let i = 0; i < 8; i++) { const a = -hw - 0.25 + i * 1.42, b = a + 1.42, f = (u) => fin(Math.min(hw, u), h) + 0.2; W.quad(P(a, h, -0.24), P(b, h, -0.24), P(b, h + 0.34, -0.24), P(a, h + 0.34, -0.24), ROSE, [f(a), f(b), f(b), f(a)]); W.quad(P(a, h + 0.34, -0.24), P(b, h + 0.34, -0.24), P(b, h + 0.34, T), P(a, h + 0.34, T), PAPER, f(b)); W.quad(P(a, h, T), P(b, h, T), P(b, h, -0.24), P(a, h, -0.24), SHADE, f(b)); }
  // its lines: the front ruled past its corners, and the box behind it that was to be the rest
  for (const [a, b] of [[P(-hw, 0, -0.02), P(hw, 0, -0.02)], [P(-hw, h, -0.02), P(hw, h, -0.02)], [P(-hw, 3.35, -0.02), P(hw, 3.35, -0.02)], [P(-hw, 0, -0.02), P(-hw, h, -0.02)], [P(hw, 0, -0.02), P(hw, h, -0.02)]]) K.line(a, b, INK, 0.032, { over: 0.9, twice: true, off: 0.035 });
  for (const [a, b] of [[P(-hw, 0, depth), P(hw, 0, depth)], [P(-hw, h, depth), P(hw, h, depth)], [P(-hw, 0, depth), P(-hw, h, depth)], [P(hw, 0, depth), P(hw, h, depth)], [P(-hw, 0, 0), P(-hw, 0, depth)], [P(hw, 0, 0), P(hw, 0, depth)], [P(-hw, h, 0), P(-hw, h, depth)], [P(hw, h, 0), P(hw, h, depth)], [P(-hw, h, depth / 2), P(0, h + 3, depth / 2)], [P(-hw, h, 0), P(0, h + 2.6, depth / 2)], [P(hw, h, 0), P(0, h + 2.6, depth / 2)], [P(-hw, h, depth), P(0, h + 2.6, depth / 2)], [P(hw, h, depth), P(0, h + 2.6, depth / 2)]]) K.line(a, b, PENCIL, 0.026, { over: 0.6, twice: true, off: 0.05, live: 0.015 });
  for (let i = 1; i < 6; i++) { K.line(P(-hw + i * hw / 3, 0.03, 0.4), P(-hw + i * hw / 3, 0.03, depth), FAINT, 0.018); if (i < 5) K.line(P(-hw, 0.03, i * depth / 5), P(hw, 0.03, i * depth / 5), FAINT, 0.018); }
  // inside: a table in outline, and on it one cup, quite finished
  const t = [2.4, 4.1]; for (const [a, b] of [[-0.8, -0.5], [0.8, -0.5], [0.8, 0.5], [-0.8, 0.5]]) K.line(P(t[0] + a, 0, t[1] + b), P(t[0] + a, 0.86, t[1] + b), PENCIL, 0.022, { over: 0.06 });
  W.quad(P(t[0] - 0.8, 0.86, t[1] - 0.5), P(t[0] + 0.8, 0.86, t[1] - 0.5), P(t[0] + 0.8, 0.86, t[1] + 0.5), P(t[0] - 0.8, 0.86, t[1] + 0.5), OCHRE, [0.95, 0.4, 0.2, 0.8], { cut: 3 });
  for (const [a, b, c, d] of [[-0.8, -0.5, 0.8, -0.5], [0.8, -0.5, 0.8, 0.5], [0.8, 0.5, -0.8, 0.5], [-0.8, 0.5, -0.8, -0.5]]) K.line(P(t[0] + a, 0.86, t[1] + b), P(t[0] + c, 0.86, t[1] + d), PENCIL, 0.024, { over: 0.2 });
  const cup = P(t[0] - 0.3, 0.87, t[1] - 0.1); W.turned(cup[0], cup[2], [[cup[1], 0.05, 3], [cup[1] + 0.03, 0.045, 3], [cup[1] + 0.05, 0.085, 3], [cup[1] + 0.15, 0.1, 3]], TEAL2, { seg: 12 }); W.turned(cup[0], cup[2], [[cup[1] + 0.15, 0.1, 3], [cup[1] + 0.12, 0.085, 3], [cup[1] + 0.06, 0.05, 3], [cup[1] + 0.055, 0.001, 3]], TERRA2, { seg: 12 });
  C.addCylinder({ x: P(...[t[0], 0, t[1]])[0], z: P(t[0], 0, t[1])[2], r: 0.62, y0: y0 - 1, y1: y0 + 0.86, climbable: false, tag: 'blank' });
  // the step at the door, and the wall as he walks into it
  const st = P(door.u, 0, -0.5); W.box(st[0], st[2], 1.15, 0.5, yaw, y0 - 0.3, y0 + 0.2, SHADE, 1.5); C.addBox({ x: st[0], z: st[2], hx: 1.15, hz: 0.5, yaw, y0: y0 - 1, y1: y0 + 0.2, climbable: false, tag: 'blank' });
  for (const [a, b] of [[-hw, door.u - door.w / 2], [door.u + door.w / 2, hw]]) { const m = P((a + b) / 2, 0, T / 2); C.addBox({ x: m[0], z: m[2], hx: (b - a) / 2, hz: T / 2, yaw, y0: y0 - 1, y1: y0 + h, climbable: false, walkable: false, tag: 'blank' }); }
  { const m = P(door.u, 0, T / 2); C.addBox({ x: m[0], z: m[2], hx: door.w / 2, hz: T / 2, yaw, y0: y0 + door.h, y1: y0 + h, climbable: false, walkable: false, tag: 'blank' }); }
  // on the back of the front, small, where only somebody inside would see it: the house, whole
  { const S = 0.13, ou = -3.95, ov = 1.35, B = (u, v) => P(ou - u * S, ov + v * S, T + 0.03), b = (a, c, col = INK, w = 0.012) => K.line(B(...a), B(...c), col, w, { over: 0.02, off: 0.006 });
    for (const [a, c] of [[[-hw, 0], [hw, 0]], [[-hw, 0], [-hw, h]], [[hw, 0], [hw, h]], [[-hw - 0.4, h], [hw + 0.4, h]], [[-hw - 0.4, h], [-hw + 1.5, h + 3]], [[hw + 0.4, h], [hw - 1.5, h + 3]], [[-hw + 1.5, h + 3], [hw - 1.5, h + 3]], [[3.4, h + 3], [3.4, h + 4.3]], [[4.2, h + 3], [4.2, h + 4.3]], [[3.3, h + 4.3], [4.3, h + 4.3]], [[hw, 0], [hw + 4.4, 1.1]], [[hw, h], [hw + 4.4, h - 0.4]], [[hw + 4.4, 1.1], [hw + 4.4, h - 0.4]], [[hw - 1.5, h + 3], [hw + 2.8, h + 2.2]], [[hw + 2.8, h + 2.2], [hw + 4.4, h - 0.4]]]) b(a, c);
    for (const o of O) { const e = Math.max(0, o.y), A = o.u - o.w / 2, D = o.u + o.w / 2, q = o.y + o.h; b([A, e], [A, q]); b([D, e], [D, q]); b([A, q], [D, q]); if (e) b([A, e], [D, e]); }
    for (let i = 0; i < 9; i++) b([-7.4 + i * 0.3, -0.5 - i * 0.3], [-4.6 + i * 0.9, -0.5 - i * 0.3], PENCIL, 0.008);
    K.path([[-2.0, 0], [-1.95, 0.9], [-2.0, 1.5], [-1.7, 1.62], [-1.42, 1.5], [-1.45, 0.9], [-1.4, 0]].map((q) => B(...q)), INK, 0.011); K.ring(B(-1.7, 1.88), [nz, 0, -nx], [0, 1, 0], 0.2 * S, 0.24 * S, INK, 0.01, { n: 10 });
    for (let i = 0; i < 5; i++) K.path([[-5.2 + i * 0.5, h + 4.6], [-4.9 + i * 0.6, h + 5.4], [-5.0 + i * 0.5, h + 6.2]].map((q) => B(q[0] + 8.4, q[1])), FAINT, 0.01, 0.6); }
  const nt = P(-hw + 0.4, 2.6, -0.03); K.note(nt[0], nt[1], nt[2], nz, -nx, { rows: 4, s: 0.9, flat: false }); yield;
}

// ------------------------------------------------------------------ the hill
function hill(K, r) {
  const { x, z, rx, rz, h } = HILL_OUT, y0 = LEVEL, form = (a) => 1 + 0.1 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 3 + 4);
  // round it, height by height, less and less sure of itself
  for (let k = 0; k < 8; k++) { const t = k / 8, s = Math.sqrt(1 - t) * (1 - 0.12 * t), P = [], a0 = r() * TAU, sweep = TAU * (k < 2 ? 1.03 : r.range(0.55, 0.85)); for (let i = 0; i <= 40; i++) { const a = a0 + sweep * i / 40, f = form(a) * s; P.push([x + Math.cos(a) * rx * f + t * 1.6, y0 + 0.05 + t * h, z + Math.sin(a) * rz * f]); } K.path(P, k ? FAINT : PENCIL, k ? 0.024 : 0.032, 0.8, 0.02); }
  // its outline, from three places he might stand, each drawn a few times over
  for (const [a, n] of [[0.95, 3], [0.2, 2], [1.75, 2]]) for (let q = 0; q < n; q++) { const P = [], c = Math.cos(a), s = Math.sin(a), e = 1 + (q - 1) * 0.03; for (let i = 0; i <= 28; i++) { const u = -1 + 2 * i / 28, hh = (1 - u * u) * h * e * (1 + 0.09 * Math.sin(u * 5 + a * 3)), f = form(u > 0 ? a : a + Math.PI); P.push([x + c * u * rx * f + (1 - u * u) * 1.6, y0 + Math.max(0.04, hh), z + s * u * rz * f]); } K.path(P, q ? FAINT : INK, q ? 0.028 : 0.05, 0.9, q ? 0.03 : 0.01); }
  // a few strokes of shade down one side, and one small tree on the top, which somebody had wanted to get to
  for (let i = 0; i < 26; i++) { const a = 0.3 + i * 0.045, t = r.range(0.05, 0.55), f = form(a), l = r.range(0.06, 0.14); const p = (tt) => { const ss = Math.sqrt(1 - tt) * f; return [x + Math.cos(a) * rx * ss + tt * 1.6, y0 + tt * h, z + Math.sin(a) * rz * ss]; }; K.line(p(t), p(t + l), PENCIL, 0.03, { al: 0.6 }); }
  const tx = x + 1.4, ty = y0 + h, tz = z; K.path([[tx, ty, tz], [tx + 0.1, ty + 0.9, tz], [tx - 0.05, ty + 1.8, tz]], INK, 0.05); for (let i = 0; i < 9; i++) K.ring([tx + r.range(-0.6, 0.6), ty + r.range(1.6, 2.7), tz + r.range(-0.5, 0.5)], [0.7, 0, 0.7], [0, 1, 0], r.range(0.35, 0.7), r.range(0.25, 0.5), PENCIL, 0.03, { a0: r() * 6, a1: r() * 6 + 5, n: 12 });
}

// ------------------------------------------------------------------ where a line is wanted
function crossings(K) {
  // the edges of a bridge, dotted, each side of what was rubbed out: nobody drew it
  const go = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; for (const s of [-0.62, 0.62]) { for (let d = 0; d < L; d += 0.72) { const e = Math.min(L, d + 0.4), near = sdGap(x0 + ux * d, z0 + uz * d) > 0; K.line([x0 + ux * d - uz * s, Y + 0.02, z0 + uz * d + ux * s], [x0 + ux * e - uz * s, Y + 0.02, z0 + uz * e + ux * s], TERRA, near ? 0.05 : 0.036, { over: 0, live: near ? 0 : 0.03, al: 0.95 }); } } };
  go(703.2, -102.5, 704.1, -110.2); go(ISLE.x, ISLE.z + ISLE.ring + 0.7, ISLE.x, ISLE.z + ISLE.r - 0.8);
  for (const [x, z] of [[703.2, -102.5], [ISLE.x, ISLE.z + ISLE.ring + 0.7]]) K.line([x - 1.3, Y + 0.02, z], [x + 1.3, Y + 0.02, z], TERRA, 0.05, { over: 0.2 });
}
