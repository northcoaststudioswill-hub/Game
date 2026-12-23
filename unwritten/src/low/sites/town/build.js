// The town's fabric, laid in order down the bowl: the terraces' walls, the stairs, the houses against the walls, the
// paving, the tower with its stair, the works and their causeway, the gutter round the rim. Geometry goes into a few
// batches by where it stands; what he walks on or into goes to the collision world with it.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, fbm2, noise2 } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { prism, rect, butte, revolve, disc } from '../../../world/sedgen.js';
import {
  C, D, RIM, T1, T3, T4, COURT, COURT_R, A0, A1, at, yawAt, polar, edgeR, cornerA, CORNERS, EDGE_TOP, EDGE_BOT, STAIRS, TOWER, towerStep, WORKS, CAUSEWAY, worksAt, GUTTER, GUTTER_L, gutterAt, BOARDS, BREACH, PLOTS, inTown,
} from './shape.js';
import { Blocks, wallFace, wallRun } from './mason.js';

/** Which batch a bearing's stone goes in: west, north, east, and the works' side. */
export const quarter = (a) => (a < -128 ? 0 : a < -80 ? 1 : a <= 20 ? 2 : 3);
const LEVEL_IN = [0.7, 0.9];

/** env: { strata, col, ground(x, z) }. bins: { arch: [[], [], [], []], floor: [], stone: [], dark: Blocks }. Yields between pieces. */
export function* fabric(env, bins) {
  const { strata, col } = env, box = (o) => col.addBox({ climbable: false, tag: 'low-town', ...o });
  const small = bins.small;                                       // Blocks, one a quarter

  // ---------------------------------------------------------------- the terraces' walls
  for (let k = 0; k < 4; k++) for (let i = 0; i < CORNERS; i++) {
    const a0 = cornerA(i), a1 = cornerA(i + 1), am = (a0 + a1) / 2, r0 = edgeR(k, a0 + 1e-3), r1 = edgeR(k, a1 - 1e-3);
    const [ax, az] = at(a0, r0 - LEVEL_IN[0]), [bx, bz] = at(a1, r1 - LEVEL_IN[0]), [ox, oz] = at(a0, r0 + LEVEL_IN[1]), [px, pz] = at(a1, r1 + LEVEL_IN[1]);
    const L = Math.hypot(bx - ax, bz - az); let nx = -(bz - az) / L, nz = (bx - ax) / L; if (nx * (C.x - ax) + nz * (C.z - az) < 0) { nx = -nx; nz = -nz; }
    const top = EDGE_TOP[k] + 0.03, bot = EDGE_BOT[k];
    bins.arch[quarter(am)].push(wallFace(strata, { ax, az, bx, bz, nx, nz, y0: bot - 0.35, y1: top, back: 1.65, seed: 20 + k * 11 + i }));
    const mx = (ax + bx + ox + px) / 4, mz = (az + bz + oz + pz) / 4;
    box({ x: mx, z: mz, hx: L / 2 + 0.2, hz: 0.8, yaw: Math.atan2(nx, nz), y0: bot - 1, y1: top, climbable: top - bot < 2.3 });
    // a stone at the corner, over the joint
    if (i) { const [cx, cz] = at(a0, r0 + 0.12); small[quarter(a0)].box(cx, cz, 0.44, 0.94, yawAt(a0), bot - 0.3, top + 0.07, { h: 90 + bot, ch: 0.05, m: 0.15 }); }
    if (i % 3 === 2) yield;
  }
  // the ends of the terraces: a wall across each, down to the bare rock, and rock heaped at its foot
  for (const [a, sg] of [[A0 - 0.9, -1], [A1 + 0.9, 1]]) for (let k = 0; k < 4; k++) {
    const rOut = edgeR(k, a) + (k ? -0.6 : 1.2), rIn = k < 3 ? edgeR(k + 1, a) - 0.75 : COURT_R + 0.4, [ax, az] = at(a, rOut), [bx, bz] = at(a, rIn), L = rOut - rIn, y = yawAt(a) - sg * Math.PI / 2, top = EDGE_BOT[k] + 0.55; let low = 0;
    for (const t of [0, 0.5, 1]) low = Math.min(low, env.ground(...at(a + sg * 2.2, lerp(rOut, rIn, t))));
    if (k < 3) {
      const q = quarter(a), nx = -Math.sin(y), nz = -Math.cos(y);
      bins.arch[q].push(wallFace(strata, { ax, az, bx, bz, nx, nz, y0: low - 0.6, y1: top, back: 0.62, seed: 70 + k + sg })); bins.arch[q].push(...wallRun(strata, { ax: ax - nx * 0.42, az: az - nz * 0.42, bx: bx - nx * 0.42, bz: bz - nz * 0.42, th: 0.5, y0: EDGE_BOT[k] - 0.3, top: () => top - 0.02, seg: 1.4, rowH: 0.5, seed: 77 + k }));
      box({ x: (ax + bx) / 2 - nx * 0.3, z: (az + bz) / 2 - nz * 0.3, hx: L / 2, hz: 0.4, yaw: y, y0: low - 1, y1: top, walkable: false });
    }
    for (let i = 0; i < (k === 3 ? 0 : 2); i++) {
      const [x1, z1] = at(a + sg * (3.2 + 2.6 * i + k), lerp(rOut, rIn, 0.25 + 0.5 * i)), R = 1.5 + 0.8 * noise2(k * 3.1 + i, sg * 5), g = env.ground(x1, z1), H = 1.0 + 1.5 * noise2(i * 5.3, k + sg * 2);
      bins.stone.push(butte(strata, { x: x1, z: z1, y0: g - 1.4, height: H + 1.4, radius: R, rowH: 0.42, segs: 13, amp: 0.3, erosion: 0.14, fracture: 0.12, seed: 300 + k * 7 + i + (sg > 0 ? 50 : 0), lobes: 0.55, lobeFreq: 1.9, sz: 1.5, yaw: i * 1.3 + k, profile: [[0, 1.3], [0.55, 1.0], [0.8, 0.82], [1, 0.7]], capRows: 2, capRise: 0.02 }));
      col.addCylinder({ x: x1, z: z1, r: R * 0.92, y0: g - 2, y1: g + H, walkable: H < 1.4, climbable: H < 2, tag: 'low-town' });
    }
  }
  yield;
  // the court's wall, all the way round but for the gate's mouth
  { const n = 20, a0 = WORKS.a + Math.asin((WORKS.mouthW + 0.1) / COURT_R) / D, span = 360 - 2 * (a0 - WORKS.a);
    for (let i = 0; i < n; i++) {
      const b0 = a0 + span * i / n, b1 = a0 + span * (i + 1) / n, am = (b0 + b1) / 2, [ax, az] = at(b0, COURT_R - 0.7), [bx, bz] = at(b1, COURT_R - 0.7), L = Math.hypot(bx - ax, bz - az), y = yawAt(am);
      const q = am > 154 ? am - 360 : am;
      bins.arch[quarter(q)].push(wallFace(strata, { ax, az, bx, bz, nx: Math.sin(y), nz: Math.cos(y), y0: COURT - 0.35, y1: T4 + 0.03, back: 1.75, seed: 90 + i, seg: 1.4 }));
      const [mx, mz] = at(am, COURT_R + 0.15); box({ x: mx, z: mz, hx: L / 2 + 0.3, hz: 0.85, yaw: y, y0: COURT - 1, y1: T4 + 0.03, climbable: true });
    }
    // the channel's two sides
    for (const sg of [-1, 1]) {
      const [ax, az] = at(WORKS.a, COURT_R - 0.5, sg * WORKS.mouthW), [bx, bz] = at(WORKS.a, WORKS.r - WORKS.hz + 0.3, sg * WORKS.mouthW), L = Math.hypot(bx - ax, bz - az), y = WORKS.yaw + (sg > 0 ? -Math.PI / 2 : Math.PI / 2);
      bins.arch[3].push(wallFace(strata, { ax, az, bx, bz, nx: Math.sin(y), nz: Math.cos(y), y0: COURT - 0.35, y1: T4 + 0.03, back: 0.9, seed: 120 + sg }));
      const [mx, mz] = at(WORKS.a, COURT_R + 1.0, sg * (WORKS.mouthW + 0.45)); box({ x: mx, z: mz, hx: 0.45, hz: L / 2 + 0.3, yaw: WORKS.yaw, y0: COURT - 1, y1: T4 + 0.03, climbable: true });
    } }
  yield;

  // ---------------------------------------------------------------- the stairs
  for (const S of STAIRS) {
    const rise = (S.top - S.bot) / S.n, yaw = yawAt(S.a), B = small[quarter(S.a)];
    for (let i = 0; i < S.n - 1; i++) {
      const y = S.top - rise * (i + 1), [x, z] = at(S.a, S.r, 0, (i + 0.5) * S.run);
      // (each tread worn down a little in the middle: laid as three stones, the middle one lower)
      for (const [m, w, dy] of [[-1, 0.3, 0], [0, 0.4, -0.035], [1, 0.3, 0]]) { const lx = m * S.w * 0.7, [sx, sz] = at(S.a, S.r, lx, (i + 0.5) * S.run), low = S.k ? noise2(i * 0.9 + S.a, m * 2.3 + S.k) : 0, slump = low > 0.62 ? (low - 0.62) * 0.42 : 0, tip = slump ? (noise2(i * 3.1, S.a) - 0.5) * 0.34 : 0; B.box(sx, sz, S.w * w - 0.01 - slump * 0.2, S.run / 2 + 0.005 - slump * 0.15, yaw + tip * 0.35, i > 2 ? y - rise * 2.2 : S.bot - 0.2, y + dy - slump, { tiltX: m * -slump * 0.35, tiltZ: tip, h: 90 + y, ch: m ? 0 : 0.035, k: m ? 0.74 : 0.8, m: m ? 0 : 0.2 }); }
      void x; void z;
    }
    const [mx, mz] = at(S.a, S.r, 0, S.len / 2); box({ x: mx, z: mz, hx: S.w, hz: S.len / 2, yaw, y0: S.bot - 1, y1: S.top, yEnd: S.bot, steps: S.n });
    // its cheeks: a low wall down each side
    for (const sg of [-1, 1]) {
      const p = at(S.a, S.r, sg * (S.w + 0.17), -0.1), q = at(S.a, S.r, sg * (S.w + 0.17), S.len + 0.05), t0 = S.top + 0.42, t1 = S.bot + 0.55;
      bins.arch[quarter(S.a)].push(...wallRun(strata, { ax: p[0], az: p[1], bx: q[0], bz: q[1], th: 0.34, y0: S.bot - 0.3, top: (t) => lerp(t0, t1, clamp01(t * 1.04)) + (t < 0.1 || t > 0.93 ? 0.12 : 0), seg: 0.7, rowH: 0.6, seed: 140 + S.a }));
      const [cx, cz] = at(S.a, S.r, sg * (S.w + 0.17), S.len / 2); box({ x: cx, z: cz, hx: 0.17, hz: S.len / 2 + 0.1, yaw, y0: S.bot - 1, y1: t0, yEnd: t1, walkable: false, blocksCamera: false });
    }
  }
  yield;

  // ---------------------------------------------------------------- the houses
  for (const P of PLOTS) { house(env, bins, P, box); if (P.i % 2) yield; }
  yield;

  // ---------------------------------------------------------------- the paving
  const rng = makeRng(6120), F = bins.floor;
  const lay = (a, r, w, l, y, h, n) => {
    if (rng() < 0.1) return; const [x, z] = at(a, r), sink = rng() < 0.12 ? rng.range(0.02, 0.05) : 0;
    F.box(x, z, w / 2 - 0.025, l / 2 - 0.025, yawAt(a) + rng.range(-0.02, 0.02), y - 0.05, y + 0.035 - sink + rng.range(0, 0.012), { h, hs: 2, ch: y > T1 - 0.1 && n < 3 ? 0.022 : 0, k: rng.range(0.66, 0.8), tiltX: rng.range(-0.008, 0.008), tiltZ: rng.range(-0.01, 0.01) });
  };
  for (let k = 0; k < 4; k++) {
    const y = EDGE_BOT[k], plots = PLOTS.filter((p) => p.k === k), nr = [7, 7, 5, 4][k], W = nr > 6 ? 1.24 : nr > 4 ? 1.3 : 1.16;
    for (let n = 0; n < nr; n++) {
      const rm = (k < 3 ? edgeR(k + 1, -90) : COURT_R) + 1.2 + n * W; let a = A0 + 0.6 + (n & 1) * 0.9;
      while (a < A1 - 1) {
        const l = rng.range(1.05, 1.75), da = l / rm / D, am = a + da / 2, rr = (k < 3 ? edgeR(k + 1, am) : COURT_R) + 1.2 + n * W; a += da;
        if (rr + W / 2 > edgeR(k, am) - 0.62) continue;
        if (plots.some((p) => { const s = (am - p.a) * D * rr; return Math.abs(s) < p.w / 2 + l * 0.42 && rr > p.r - p.d - 0.3; })) continue;
        if (Math.hypot(at(am, rr)[0] - TOWER.x, at(am, rr)[1] - TOWER.z) < TOWER.r + 0.5) continue;
        if (k === 0 && noise2(am * 0.13, n * 0.4 + 5) < 0.22) continue;
        lay(am, rr, l, W, y, am * 0.021 + n * 0.37 + k * 1.3, n);
      }
      yield;
    }
  }
  // the court: a round of beds in the floor, ring in ring, with four worn blocks standing on it
  bins.floorBig.push(disc(strata, { x: C.x, z: C.z, y: COURT, r: COURT_R - 0.55, r0: 0, rings: 7, nu: 48, offset: 0.4 }));
  { const [x, z] = at(WORKS.a, 0); void x; void z; const p = at(WORKS.a, COURT_R + 1.6); F.box(p[0], p[1], WORKS.mouthW - 0.02, 2.6, WORKS.yaw, COURT - 0.2, COURT + 0.004, { h: 2.1, ch: 0 }); }
  yield;
  yield* tower(env, bins, box);
  yield* works(env, bins, box);
  yield* gutter(env, bins, box);
}

// ------------------------------------------------------------------ a house
/** Houses whose roofs have lost their top courses, and how much of them (plots, by number). */
const FALLEN = { 3: 0.42, 11: 0.55, 20: 0.5, 24: 0.36, 32: 0.6 };
/** The plan's own frame: lx along the terrace, lz out from the back wall toward the street. */
const inPlot = (P, lx, lz) => at(P.a, P.r, lx, lz);
export { inPlot };
function house(env, bins, P, box) {
  const { strata } = env, q = quarter(P.a), A = bins.arch[q], B = bins.small[q], yaw = yawAt(P.a), r = makeRng(900 + P.i * 17), y = P.y, hw = P.w / 2, L = (lx, lz) => inPlot(P, lx, lz);
  P.seed = 900 + P.i * 17;
  if (P.kind === 'house') {
    const H = r.range(2.45, 2.85) - (P.k === 2 ? 0.15 : 0), [x, z] = L(0, P.d / 2 - 0.1), h = 90 + P.i * 1.37;
    A.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, hw, P.d / 2 + 0.1, yaw), y0: y - 0.35, y1: y + H, rowH: 0.7, maxSeg: 1.3, chamfer: 0.12, amp: 0.055, erosion: 0.11, fracture: 0.10, seed: P.seed, coord: (p) => p.y + h, cap: false, scale: (v) => 1.02 - 0.05 * v }));
    // the roof: laid as they laid land, course on course, each set in from the one under it
    const n = r.int(5, 7), full = r.range(1.05, 1.5), gone = FALLEN[P.i] || 0, RH = full * (1 - gone), stepK = (v) => { const u = Math.floor(v * (1 - gone) * n + 1e-3) / n; return 1.0 - 0.74 * u * u * 0.4 - 0.74 * u * 0.6; };
    A.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, hw + 0.28, P.d / 2 + 0.36, yaw), y0: y + H - 0.05, y1: y + H + RH, rowH: full / (n * 2) + 1e-4, maxSeg: 1.7, chamfer: 0.16, amp: 0.03, erosion: 0.09, fracture: 0.06, seed: P.seed + 1, minBed: 0.5, scale: stepK, coord: (p) => (p.y - y - H) * 0.8 + h + r.range(0, 0.0) + 2.2 * (P.i % 3), capRings: 1 }));
    P.eave = y + H - 0.03;
    // (the top courses gone from a few, and what is left of them: one slid to the edge, the rest in the street)
    if (gone) { const g = makeRng(P.i * 7 + 5), top = y + H + RH; for (let i = 0; i < 7; i++) { const on = i < 3, [sx, sz] = L((g() - 0.5) * P.w * (on ? 0.5 : 1.1), on ? P.d * (0.35 + 0.4 * g()) : P.d + 0.9 + g() * 0.8); B.box(sx, sz, 0.3 + g() * 0.35, 0.2 + g() * 0.14, yaw + (g() - 0.5) * (on ? 0.7 : 3), (on ? top - 0.06 : y - 0.05), (on ? top + 0.13 : y + 0.15 + g() * 0.1), { h: h + 3 + g() * 2, ch: 0.05, tiltX: (g() - 0.5) * (on ? 0.16 : 0.5), tiltZ: on ? 0.1 : (g() - 0.5) * 0.4 }); } }
    if (r() < 0.7 && !gone) { const lx = r.range(-0.25, 0.25) * P.w, [cx, cz] = L(lx, P.d * 0.42); B.turned(cx, cz, y + H + RH * 0.45, [[0.24, 0], [0.22, 0.5], [0.17, 0.85], [0.21, 0.98], [0.15, 1.0], [0.13, 0.6]], 9, { h: h + 1, hs: 0.8 }); }
    // the door and a window or two: dark, their frames standing proud
    const dl = r.range(-0.24, 0.24) * P.w, front = P.d + 0.06, dy = y + 1.92, side = dl > 0 ? -1 : 1;
    dark(bins.dark, L, yaw, dl, front, 0.52, y, dy); frame(B, L, yaw, dl, front, 0.52, y, dy, h, true);
    const wl = dl + side * hw * r.range(0.72, 0.9); if (Math.abs(wl) < hw - 0.5) { dark(bins.dark, L, yaw, wl, front, 0.26, y + 1.0, y + 1.62); frame(B, L, yaw, wl, front, 0.26, y + 1.0, y + 1.62, h + 0.7, false); }
    box({ x, z, hx: hw + 0.02, hz: P.d / 2 + 0.12, yaw, y0: y - 1, y1: y + H + RH * 0.55, walkable: false, blocksCamera: false });   // (a street is narrow: seen from inside, a house's walls are not drawn, so the eye may go back into it as far as the terrace's wall; what is then between the eye and him is thinned, mats.js CUT)
    P.door = dl; P.front = front; return;
  }
  if (P.kind === 'open') {
    // roofless: the side walls run out from the terrace's wall, the front has a doorway and a window, worn down unevenly
    const h = 90 + P.i * 1.37, dl = P.id === 'home' ? -1.1 : (r() < 0.5 ? -1 : 1) * r.range(0.6, 1.0), half = 0.72, s1 = r() * 9, ruin = (v) => y + 1.55 + 0.75 * fbm2(v * 1.7 + s1, P.i * 3.3, 2) + 0.35 * smoothstep(0.75, 1, Math.abs(v));
    const run = (l0, z0, l1, z1, top, sd) => { const p = L(l0, z0), e = L(l1, z1); A.push(...wallRun(strata, { ax: p[0], az: p[1], bx: e[0], bz: e[1], y0: y - 0.3, top, seg: 1.0, rowH: 0.62, seed: P.seed + sd, h })); };
    const wall = (l0, z0, l1, z1, y1) => { const p = L(l0, z0), e = L(l1, z1), len = Math.hypot(e[0] - p[0], e[1] - p[1]); box({ x: (p[0] + e[0]) / 2, z: (p[1] + e[1]) / 2, hx: 0.21, hz: len / 2 + 0.05, yaw: Math.atan2(e[0] - p[0], e[1] - p[1]), y0: y - 1, y1, walkable: false, blocksCamera: false }); };
    const f = P.d - 0.21, sw = hw - 0.21, back = (t) => y + lerp(2.45, ruin(1) - y, smoothstep(0, 0.5, t)) - 0.25 * fbm2(t * 6, s1, 2);
    for (const sg of [-1, 1]) { run(sg * sw, -0.2, sg * sw, P.d, (t) => back(t), sg + 2); wall(sg * sw, -0.2, sg * sw, P.d, y + 1.9); }
    // (a window in the longer front wall: the wall dips to its sill)
    const long = dl > 0 ? -1 : 1, x0 = -sw, x1 = sw;
    for (const [p0, p1] of [[x0, dl - half], [dl + half, x1]]) if (p1 - p0 > 0.3) {
      const isLong = (p0 + p1) / 2 * long > 0 && p1 - p0 > 2;
      run(p0, f, p1, f, (t) => { const lx = lerp(p0, p1, t), w = isLong ? smoothstep(0.62, 0.5, Math.abs(t - 0.5) * (p1 - p0)) : 0; return lerp(ruin(lx / hw), y + 0.95, w); }, 7 + p0); wall(p0, f, p1, f, y + (isLong ? 1.5 : 1.8));
    }
    // the doorway: jambs, and its sill worn in the middle
    for (const sg of [-1, 1]) { const [x, z] = L(dl + sg * (half + 0.1), f); B.box(x, z, 0.14, 0.27, yaw, y - 0.1, y + 1.75 + 0.2 * r(), { h: h + 3, hs: 0.9, ch: 0.04 }); }
    { const [x, z] = L(dl, f); B.box(x, z, half, 0.26, yaw, y - 0.1, y + 0.07, { h: h + 5, ch: 0.04, m: 0.35 }); }
    // the floor: beaten clay in level beds, with a border
    const N = Math.round(P.w / 1.1); for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { if (r() < 0.05) continue; const w = (P.w - 0.84) / N, d = (P.d - 0.42) / 3, [x, z] = L(-hw + 0.42 + (i + 0.5) * w, 0.02 + (j + 0.5) * d); bins.floor.box(x, z, w / 2 - 0.012, d / 2 - 0.012, yaw, y - 0.05, y + 0.045, { h: 3.1 + P.i * 0.61 + ((i + j) & 1) * 0.42, ch: 0.012, k: 0.7 + r() * 0.1 }); }
    P.door = dl; P.front = f; return;
  }
  // a yard: a low wall round a plot, open to the street in the middle
  const h = 90 + P.i * 1.37, sw = hw - 0.17, f = P.d - 0.17, low = (t) => y + 0.62 + 0.1 * noise2(t * 5 + P.i, 3), sides = [[-sw, 0, -sw, P.d], [sw, 0, sw, P.d], [-sw, f, -0.8, f], [0.8, f, sw, f]];
  for (const [i, [l0, z0, l1, z1]] of sides.entries()) { const p = L(l0, z0), e = L(l1, z1), len = Math.hypot(e[0] - p[0], e[1] - p[1]); A.push(...wallRun(strata, { ax: p[0], az: p[1], bx: e[0], bz: e[1], th: 0.34, y0: y - 0.3, top: low, seg: 1.2, rowH: 0.6, seed: P.seed + i, h })); box({ x: (p[0] + e[0]) / 2, z: (p[1] + e[1]) / 2, hx: 0.17, hz: len / 2, yaw: Math.atan2(e[0] - p[0], e[1] - p[1]), y0: y - 1, y1: y + 0.68, blocksCamera: false, climbable: true }); }
}
function dark(K, L, yaw, lx, lz, hw, y0, y1) { const n = [Math.sin(yaw), 0, Math.cos(yaw)], a = L(lx - hw, lz + 0.02), b = L(lx + hw, lz + 0.02); K.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n, 0, 0, 0, 0); }
function frame(B, L, yaw, lx, lz, hw, y0, y1, h, sill) {
  for (const sg of [-1, 1]) { const [x, z] = L(lx + sg * (hw + 0.09), lz); B.box(x, z, 0.1, 0.13, yaw, y0 - 0.05, y1, { h, hs: 0.8, ch: 0.02, back: false }); }
  { const [x, z] = L(lx, lz + 0.01); B.box(x, z, hw + 0.3, 0.17, yaw, y1, y1 + 0.24, { h: h + 2.6, ch: 0.03, bottom: true, back: false }); }
  { const [x, z] = L(lx, lz + (sill ? 0.18 : 0.04)); B.box(x, z, hw + (sill ? 0.16 : 0.12), sill ? 0.3 : 0.16, yaw, y0 - (sill ? 0.25 : 0.12), y0 + (sill ? 0.1 : 0), { h: h + 4.1, ch: 0.04, m: sill ? 0.3 : 0, back: false }); }
}

// ------------------------------------------------------------------ the tower
function* tower(env, bins, box) {
  const { strata, col } = env, T = TOWER, B = bins.small[2], y0 = T4 - 0.6, H = T.top - y0;
  bins.arch[2].push(revolve(strata, { x: T.x, z: T.z, nu: 20, nv: 30, amp: 0.05, erosion: 0.03, seed: 501, minBed: 0.1, coord: (p) => p.y + 90, profile: (v, o) => { const y = y0 + v * H; o[0] = T.r + 0.16 * (1 - v) + (v > 0.975 ? 0.14 : 0); o[1] = y; return o; } }));
  bins.floorBig.push(disc(strata, { x: T.x, z: T.z, y: T.top + 0.01, r: T.r + 0.12, rings: 3, nu: 22, offset: 1.1 }));
  col.addCylinder({ x: T.x, z: T.z, r: T.r + 0.02, y0: y0 - 1, y1: T.top, climbable: false, tag: 'low-town' });
  yield;
  // the stair wound round it: each tread a long stone built into the wall
  for (let i = 0; i < T.steps; i++) {
    const s = towerStep(i), rm = T.r + T.out / 2 - 0.02, x = T.x + Math.cos(s.a) * rm, z = T.z + Math.sin(s.a) * rm, yaw = Math.atan2(-Math.sin(s.a), Math.cos(s.a));   // (local x out from the wall)
    B.box(x, z, T.out / 2 + 0.1, 0.27, yaw, s.y - 0.36, s.y, { h: 90 + s.y, ch: 0.04, bottom: true, k: 0.76, m: 0.15 });
    box({ x, z, hx: T.out / 2 + 0.1, hz: 0.27, yaw, y0: s.y - 0.4, y1: s.y, blocksCamera: false });
  }
  // the scale up its side, that was read from the shore: a course of long and short marks, one each half metre
  const face = -112 * D;
  for (let i = 0; i < 31; i++) {
    const y = T4 + 0.5 + i * 0.5; if (y > T.top - 0.5) break; const long = i % 4 === 0, w = long ? 0.62 : i % 2 ? 0.2 : 0.34, da = -0.2 + w / T.r / 2;
    const a = face + da, r = T.r + 0.16 * (1 - (y - y0) / H) + 0.03; B.box(T.x + Math.cos(a) * r, T.z + Math.sin(a) * r, w / 2, 0.08, yawOf(a), y - 0.055, y + 0.055, { h: long ? 1.18 : 0.2, hs: 0.2, ch: 0.02, bottom: true, k: 0.95 });
  }
  { const a = face - 0.24, r = T.r + 0.1; for (let y = T4 + 0.2; y < T.top - 0.6; y += 1.5) B.box(T.x + Math.cos(a) * r, T.z + Math.sin(a) * r, 0.05, 0.1, yawOf(a), y, y + 1.5, { h: 1.9, hs: 0, ch: 0.01, k: 0.9 }); }
  yield;
  // its head: a parapet, open where the stair comes up, four posts, and a stepped cap over them
  const end = towerStep(T.steps - 1).a, gap = 0.5;
  for (let i = 0; i < 9; i++) {
    const a0 = end + gap + (TAU - 2 * gap) * i / 9, a1 = end + gap + (TAU - 2 * gap) * (i + 1) / 9, r = T.r - 0.04, top = i === 5 ? 0.45 : 0.86;
    const p = [T.x + Math.cos(a0) * r, T.z + Math.sin(a0) * r], q = [T.x + Math.cos(a1) * r, T.z + Math.sin(a1) * r], am = (a0 + a1) / 2;
    B.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(p[0] - q[0], p[1] - q[1]) / 2 + 0.04, 0.13, yawOf(am), T.top - 0.05, T.top + top, { h: 90 + T.top, ch: 0.05 });
  }
  col.addRing({ x: T.x, z: T.z, rIn: T.r - 0.2, rOut: T.r + 0.1, y0: T.top - 0.1, y1: T.top + 0.8, gapAngle: Math.atan2(Math.cos(end), Math.sin(end)), gapHalf: 0.95, blocksCamera: false, tag: 'low-town' });
  for (let i = 0; i < 4; i++) { const a = end + TAU * (i + 0.5) / 4, r = T.r - 0.3, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; B.box(x, z, 0.17, 0.17, yawOf(a), T.top, T.top + 2.5, { h: 91 + i, ch: 0.03 }); col.addCylinder({ x, z, r: 0.2, y0: T.top - 0.1, y1: T.top + 2.5, walkable: false, blocksCamera: false, climbable: false, tag: 'low-town' }); }
  const cap = 7, nc = cap * 2 + 1; bins.arch[2].push(revolve(strata, { x: T.x, z: T.z, nu: 20, nv: nc, amp: 0.02, erosion: 0.03, seed: 509, coord: (p) => (p.y - T.top) * 0.9 + 93, profile: (v, o) => {
    const j = Math.round(v * nc), k = Math.floor((j - 1) / 2); if (j === 0) { o[0] = 0.2; o[1] = T.top + 2.5; return o; }
    o[0] = Math.max(0.03, (T.r + 0.32) * (1 - k / cap)); o[1] = T.top + 2.5 + 2.1 * (k + ((j - 1) & 1)) / cap; return o; } }));
  // a slit of a window every turn of the stair
  for (const [a, y] of [[-150, -80.5], [-20, -76.8], [100, -73.4], [-118, -71.6]]) { const n = [Math.cos(a * D), 0, Math.sin(a * D)], r = T.r + 0.13, t = [-n[2] * 0.14, 0, n[0] * 0.14], c = [T.x + n[0] * r, y, T.z + n[2] * r]; bins.dark.quad([c[0] - t[0], y, c[2] - t[2]], [c[0] + t[0], y, c[2] + t[2]], [c[0] + t[0], y + 0.9, c[2] + t[2]], [c[0] - t[0], y + 0.9, c[2] - t[2]], n, 0, 0, 0, 0); B.box(c[0], c[2], 0.3, 0.1, yawOf(a * D), y + 0.9, y + 1.08, { h: 92.2, bottom: true }); B.box(c[0], c[2], 0.26, 0.12, yawOf(a * D), y - 0.14, y, { h: 92.2, bottom: true }); }
  yield;
}
/** The yaw whose local z looks out along bearing a (radians). */
const yawOf = (a) => Math.atan2(Math.cos(a), Math.sin(a));

// ------------------------------------------------------------------ the works
function* works(env, bins, box) {
  const { strata, col } = env, W = WORKS, A = bins.arch[3], B = bins.small[3], y0 = COURT - 0.6, my = COURT + W.mouthH, lw = (W.hx - W.mouthW) / 2, pier = (x, z, hx, hz, a, b, seed, o = {}) => A.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, hx, hz, W.yaw), y0: a, y1: b, rowH: 0.42, maxSeg: 1.1, chamfer: 0.12, amp: 0.05, erosion: 0.03, seed, minBed: 0.1, coord: (p) => p.y + 90, ...o }));
  for (const sg of [-1, 1]) { const [x, z] = worksAt(sg * (W.mouthW + lw), 0); pier(x, z, lw, W.hz, y0, my + 0.1, 540 + sg); box({ x, z, hx: lw, hz: W.hz, yaw: W.yaw, y0: y0 - 1, y1: my, walkable: false }); }
  pier(W.x, W.z, W.hx, W.hz, my, W.deck, 545, { scale: (v) => 1 - 0.035 * v + (v > 0.965 ? 0.05 : 0), rowH: 0.36, capRings: 3 });
  box({ x: W.x, z: W.z, hx: W.hx, hz: W.hz, yaw: W.yaw, y0: my, y1: W.deck });
  yield;
  // over the mouth, long stones; a cornice under the deck
  { const [x, z] = worksAt(0, W.hz + 0.05); B.box(x, z, W.mouthW + 0.75, 0.24, W.yaw, my - 0.05, my + 0.6, { h: 92, bottom: true, ch: 0.06 }); B.box(...worksAt(0, W.hz + 0.02), W.mouthW + 0.3, 0.2, W.yaw, my + 0.7, my + 0.95, { h: 94.4, bottom: true }); }
  { const p = worksAt(0, -1.3), n = [Math.sin(W.yaw), 0, Math.cos(W.yaw)], a = worksAt(-W.mouthW, -1.3), b = worksAt(W.mouthW, -1.3); void p; bins.dark.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], my + 0.2, b[1]], [a[0], my + 0.2, a[1]], n, 0, 0, 0, 0); const c = worksAt(-W.mouthW, W.hz - 0.4), d = worksAt(W.mouthW, W.hz - 0.4); bins.dark.quad([a[0], my - 0.01, a[1]], [b[0], my - 0.01, b[1]], [d[0], my - 0.01, d[1]], [c[0], my - 0.01, c[1]], [0, -1, 0], 0, 0, 0, 0); }
  { const [x, z] = worksAt(0, -1.0); box({ x, z, hx: W.mouthW + 0.1, hz: 0.3, yaw: W.yaw, y0: y0 - 1, y1: my, walkable: false }); }
  // the deck's edge: a low wall on three sides, a gap for the trough's beam
  const par = (l0, z0, l1, z1, h = 0.55) => { const p = worksAt(l0, z0), q = worksAt(l1, z1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, yaw = Math.atan2(q[0] - p[0], q[1] - p[1]); B.box(x, z, 0.17, L / 2, yaw, W.deck - 0.05, W.deck + h, { h: 91.3, ch: 0.05 }); box({ x, z, hx: 0.17, hz: L / 2, yaw, y0: W.deck - 0.5, y1: W.deck + h, blocksCamera: false, climbable: false, walkable: false }); };
  const e = W.hx - 0.24, f = W.hz - 0.24; par(-e, f, e, f); par(e, -f, e, f); par(-e, 0.4, -e, f); par(CAUSEWAY.hw + 0.2, -f, e, -f);
  yield;
  // the frame over the shaft: two posts and a heavy beam, and an arm from it out over the water
  for (const sg of [-1, 1]) { const [x, z] = worksAt(sg * 1.25, 0.2); pier(x, z, 0.32, 0.38, W.deck - 0.1, W.deck + 4.3, 552 + sg, { rowH: 0.3, maxSeg: 0.5, chamfer: 0.05, amp: 0.025, scale: (v) => 1.08 - 0.12 * v }); col.addCylinder({ x, z, r: 0.42, y0: W.deck - 1, y1: W.deck + 4.3, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
  { const [x, z] = worksAt(-0.9, 0.2); B.box(x, z, 3.5, 0.34, W.yaw, W.deck + 4.25, W.deck + 4.85, { h: 95.2, bottom: true, ch: 0.07 }); const [x2, z2] = worksAt(0, 0.2); B.box(x2, z2, 1.9, 0.44, W.yaw, W.deck + 4.85, W.deck + 5.15, { h: 96.4, bottom: true, ch: 0.06 }); B.box(x2, z2, 1.2, 0.3, W.yaw, W.deck + 5.15, W.deck + 5.4, { h: 97, ch: 0.06 }); }
  // the shaft's rim, dark in the middle
  for (const [lx, lz, hx, hz] of [[0, -0.42, 0.95, 0.16], [0, 0.82, 0.95, 0.16]]) { const [x, z] = worksAt(lx, lz); B.box(x, z, hx, hz, W.yaw, W.deck - 0.05, W.deck + 0.22, { h: 93, ch: 0.04 }); }
  { const q = [[-0.9, -0.3], [0.9, -0.3], [0.9, 0.7], [-0.9, 0.7]].map(([a, b]) => { const [x, z] = worksAt(a, b); return [x, W.deck + 0.02, z]; }); bins.dark.quad(...q, [0, 1, 0], 0, 0, 0, 0); }
  { const [x, z] = worksAt(0, 0.2); box({ x, z, hx: 0.95, hz: 0.75, yaw: W.yaw, y0: W.deck - 1, y1: W.deck + 1.2, walkable: false, blocksCamera: false }); }
  // the causeway: a road's width on three piers
  const V = CAUSEWAY, rm = (V.r0 + V.r1) / 2, [cx, cz] = at(W.a, rm);
  A.push(prism(strata, { row: ROW.ARCH, outline: rect(cx, cz, V.hw, (V.r1 - V.r0) / 2, W.yaw), y0: V.y - 0.85, y1: V.y, rowH: 0.3, maxSeg: 1.4, chamfer: 0.05, amp: 0.03, erosion: 0.03, seed: 560, coord: (p) => p.y + 90 })); box({ x: cx, z: cz, hx: V.hw, hz: (V.r1 - V.r0) / 2, yaw: W.yaw, y0: V.y - 0.85, y1: V.y });
  for (const [i, r] of V.piers.entries()) { const [x, z] = at(W.a, r), g = Math.min(env.ground(x, z), env.ground(...at(W.a, r - 1.2))); pier(x, z, 1.15, 0.75, g - 0.7, V.y - 0.8, 565 + i, { scale: (v) => 1.12 - 0.16 * v + 0.38 * smoothstep(0.93 - 0.02 * i, 1, v), rowH: 0.4 }); box({ x, z, hx: 1.15, hz: 0.75, yaw: W.yaw, y0: g - 2, y1: V.y - 0.9, walkable: false }); }
  { const [x, z] = at(W.a, rm, V.hw - 0.14); B.box(x, z, 0.14, (V.r1 - V.r0) / 2 - 0.3, W.yaw, V.y - 0.03, V.y + 0.2, { h: 92.7, ch: 0.05 }); }
  yield;
}

// ------------------------------------------------------------------ the gutter
export const GUTTER_Y = { floor: -73.92, water: -73.8, top: -73.62, half: 0.2 };
/** Where slabs lie over it, so that he walks across: [from, to] in metres along it. */
export const COVERS = (() => { const near = (a) => { const p = at(a, 47.6); let b = 1e9, s = 0; for (const q of GUTTER) { const d = Math.hypot(q.x - p[0], q.z - p[1]); if (d < b) { b = d; s = q.s; } } return s; }; const s0 = near(-45), b = near(BREACH.a); return [[5.5, 8.5], [s0 - 1.9, s0 + 1.9], [b - 6.5, b - 0.9], [b + 0.9, b + 6.5]]; })();
function* gutter(env, bins, box) {
  const { strata } = env, Y = GUTTER_Y, B = bins.small, n = Math.ceil(GUTTER_L / 2.1);
  const prof = [[-0.36, -74.35], [-0.34, Y.top], [-0.2, Y.top], [-0.18, Y.floor], [0.18, Y.floor], [0.2, Y.top], [0.34, Y.top], [0.36, -74.35]], NR = [[-1, 0], [0, 1], [1, 0], [0, 1], [-1, 0], [0, 1], [1, 0]];
  const G = new Blocks(); void strata;
  const P = []; for (let i = 0; i <= n; i++) P.push(gutterAt(GUTTER_L * i / n));
  // (each cross-section square to the mean of its neighbours' headings, so bends close)
  const F = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: p.x, z: p.z, px: (b.z - a.z) / l, pz: -(b.x - a.x) / l }; });
  for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) {
    const [o0, y0] = prof[k], [o1, y1] = prof[k + 1], a = F[i], b = F[i + 1], [nr, ny] = NR[k], v = (f, o, y) => [f.x + f.px * o, y, f.z + f.pz * o];
    const h = (y) => 90 + y + (k === 3 ? 0.4 : 0), d = k === 3 ? 0.4 : k === 0 || k === 6 ? 0.55 : 0.78;
    G.quad(v(a, o0, y0), v(b, o0, y0), v(b, o1, y1), v(a, o1, y1), [a.px * nr, ny, a.pz * nr], h(y0), h(y0), h(y1), h(y1), d);
  }
  bins.arch[2].push(G.build());
  yield;
  // slabs over it, and what carries it over the slip
  const rng = makeRng(77);
  for (const [s0, s1] of COVERS) { const m = Math.round((s1 - s0) / 0.95); for (let i = 0; i < m; i++) { const q = gutterAt(lerp(s0, s1, (i + 0.5) / m)); B[2].box(q.x, q.z, 0.62, (s1 - s0) / m / 2 - 0.02, Math.atan2(q.ux, q.uz) + rng.range(-0.02, 0.02), Y.top - 0.01, Y.top + 0.1 + rng.range(-0.01, 0.01), { h: 91 + rng(), ch: 0.03, bottom: true }); } }
  // (a step up to each run of them, at both ends, both sides)
  for (const [i, [s0, s1]] of COVERS.entries()) for (const sg of [-1, 1]) for (const e of i < 2 ? [0.5] : i === 2 ? [0.1] : [0.9]) { const q = gutterAt(lerp(s0, s1, e)), x = q.x - q.uz * 0.86 * sg, z = q.z + q.ux * 0.86 * sg, yaw = Math.atan2(q.ux, q.uz), h = i < 2 ? 0.9 : 0.5; B[2].box(x, z, 0.25, h, yaw, -74.4, -73.78, { h: 92.3 + sg, ch: 0.04, m: 0.2 }); box({ x, z, hx: 0.25, hz: h, yaw, y0: -75, y1: -73.78, blocksCamera: false }); }
  for (let s = 0; s < GUTTER_L - 5; s += 3.2) { const q = gutterAt(s + 1.6), cover = COVERS.some(([a, b]) => s + 1.6 > a - 0.8 && s + 1.6 < b + 0.8); box({ x: q.x, z: q.z, hx: cover ? 0.62 : 0.36, hz: 1.68, yaw: Math.atan2(q.ux, q.uz), y0: -75, y1: cover ? Y.top + 0.1 : Y.top, blocksCamera: false }); }
  { const b = (COVERS[2][1] + COVERS[3][0]) / 2; for (const ds of [-4.4, -1.5, 1.5, 4.4]) { const q = gutterAt(b + ds), g = env.ground(q.x, q.z); if (g > -74.4) continue; B[2].box(q.x, q.z, 0.42, 0.34, Math.atan2(q.ux, q.uz), g - 0.6, -74.3, { h: 88, ch: 0.05 }); B[2].box(q.x, q.z, 0.62, 0.46, Math.atan2(q.ux, q.uz), -74.42, -74.12, { h: 95, ch: 0.05, bottom: true }); box({ x: q.x, z: q.z, hx: 0.42, hz: 0.34, yaw: Math.atan2(q.ux, q.uz), y0: g - 1, y1: -74.1, walkable: false }); }
    const mid = gutterAt(b); B[2].box(mid.x, mid.z, 0.44, 5.4, Math.atan2(mid.ux, mid.uz), -74.4, -74.1, { h: 90, bottom: true, ch: 0.02 }); }
  yield;
}
void clamp; void RIM; void T1; void T3; void polar; void BOARDS; void inTown; void THREE;
