// The kiln as it is seen close to: the fire-box's shell, the five chambers' and everything round them, in a few merged meshes.
// A generator, a piece at a time (site.js). plan.js says where; collide.js is what stops him.

import * as THREE from 'three';
import { TAU, clamp01, lerp, makeRng, noise2, noise3 } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { prism, circle, revolve, butte } from '../../../world/sedgen.js';
import { sedimentMaterial } from '../../../world/sedimentMaterial.js';
import { paint, mergeGeos, saggarGeo } from '../../../meru/life/shapes.js';
import { CH, TERR, STEPS, DOORS, PIT, STOKES, STACKS, BAGS, BAG, CRACK, FLIGHT, FLUE, FLUEUP, STACK, ROCK, DOOR, YARD, BROW, YAW, NOTCH, UX, UZ, terrW, terrY, ellR, wx, wz, onEll, profH } from './plan.js';
import { shell, patch, rib, arch, face, sheet, pavers, block, brickH } from './geo.js';
import { firedBrick, coursed, stain } from './fired.js';
import { spoil } from './spoil.js';
import { slabs } from './collide.js';
import { hearthParts } from './stoker.js';
import { seatParts, potParts } from './rest.js';

const n3 = (s, p, y, k = 0.8) => noise3(s * k, y * k, p * k) - 0.5;
const door = (id) => DOORS.find((d) => d.id === id);
/** Is (ds, dp) in the slot of door D of chamber C, w wide? */
const inSlot = (C, D, ds, dp, grow = 0.1) => { const as = Math.cos(D.th) * C.a, ap = Math.sin(D.th) * C.b, l = Math.hypot(as, ap); return (ds * as + dp * ap) / l > 1 && Math.abs(-ds * ap + dp * as) / l < D.w / 2 + grow; };

/** Where the brick of chamber k is gone. */
export function holeOf(k) {
  const C = CH[k], N = CH[k + 1], doors = DOORS.filter((d) => d.k === k), st = STOKES[k] || [];
  return (ds, dp, y) => {
    const s = C.s + ds, h = y - C.f;
    if (N && ds > 0 && ellR(N, s, dp) < 0.95 && y > C.f - 0.2) return true;
    for (const D of doors) if (y > D.y0 - 0.3 && y < D.y1 + 0.35 && D.id !== 'side1' && inSlot(C, D, ds, dp, 0.25)) return true;
    if (h > C.H * 0.7) for (const q of st) if (Math.hypot(ds - q[0], dp - q[1]) < 0.62) return true;
    const n = n3(s, dp, y) * 1.6;
    if (k === 1) {
      if (dp > 0 && Math.abs(ds) < 2.9 + n * 0.6 && h > -0.1) return true;                     // the fallen side
      if (dp > -0.6 + n && h > 2.7 + 0.5 * Math.max(0, Math.abs(ds) - 3) + n) return true;
    }
    if (k === 2 && ds > CRACK.d0 + n * 0.3 && ds < CRACK.d1 + n * 0.3 && h > 2.6 + 0.35 * Math.abs(dp) * 0.5 + n) return true;
    if (k === 4 && ds > 1.5 + n * 0.7 && h > 4.6 + n * 0.8) return true;
    if (k === 5 && h > 4 && Math.hypot(ds / C.a, dp / C.b) < 0.46 + n * 0.07) return true;
    return false;
  };
}
/** Where each chamber has been mended, in whatever brick there was that year: from what bearing, how far round, from and to what
 *  height (of its own), and the brick's place in the column. */
const PATCHED = [[[2.2, 0.5, 0.2, 0.42, 3.36], [-1.75, 0.45, 0.42, 0.66, 2.2]], [[-1.5, 0.42, 0.22, 0.5, 3.4], [-2.35, 0.36, 0.5, 0.7, 2.12]], [[1.5, 0.3, 0.42, 0.62, 3.36], [-1.95, 0.5, 0.2, 0.46, 2.2], [-1.2, 0.34, 0.5, 0.72, 3.3]], [[1.3, 0.5, 0.18, 0.48, 3.4], [2.0, 0.3, 0.5, 0.7, 2.14], [-1.9, 0.34, 0.46, 0.66, 3.3]], [[1.25, 0.5, 0.24, 0.52, 2.16], [1.95, 0.4, 0.44, 0.66, 3.38], [-1.35, 0.4, 0.4, 0.6, 3.34]], [[0.5, 0.34, 0.2, 0.46, 3.4], [2.0, 0.3, 0.3, 0.52, 2.18], [-1.5, 0.36, 0.22, 0.5, 3.36], [-2.4, 0.26, 0.4, 0.6, 2.2], [-0.8, 0.3, 0.36, 0.56, 3.3]]];
/** The slots in each floor that the breath is drawn up through: a row of them along the middle, burning beneath. */
export const GRATES = [];
for (const [k, a, b] of [[0, 11.2, 18.6], [1, 24.4, 31.2], [2, 36.4, 43.2], [4, 57.4, 63.6], [5, 70.4, 74.6], [5, 81.4, 85.6]]) for (let s = a; s < b; s += 1.24) GRATES.push({ k, s, p: 0, hs: 0.2, hp: k === 5 ? 0.9 : 1.15 });
const inGrate = (k, s, p) => { for (const g of GRATES) if (g.k === k && Math.abs(s - g.s) < g.hs && Math.abs(p - g.p) < g.hp) return true; return false; };
/** It has to be made out from across the whole country: the haze lies on it half as thick as on the land. */
function clearer(m) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
      float kFog = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth * 0.2); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, kFog);
    #endif`); };
  m.customProgramCacheKey = () => 'low-kiln' + key; return m;
}
/** The fired brick: the fired-clay column under a dark, hot tint. */
export function mats(world) {
  const S = world.shared, M = (o) => clearer(sedimentMaterial(S, o));
  return {
    ashy: firedBrick(M({ row: ROW.WOOD, dust: 0.16, lam: 21, wobble: 0.3, tint: new THREE.Color(1.0, 0.8, 0.68) }), true),      // (the same, and what lies on the ground)
    brick: firedBrick(M({ row: ROW.WOOD, dust: 0.16, lam: 21, wobble: 0.3, tint: new THREE.Color(1.0, 0.8, 0.68) })),
    dressed: M({ row: ROW.ARCH, dust: 0.14, glow: 0.2, lam: 90, wobble: 0.22, grain: 0.7, tint: new THREE.Color(0.98, 0.95, 0.9) }),
    laid: M({ row: ROW.FLOOR, dust: 0.12, lam: 60, wobble: 0.1, tint: new THREE.Color(0.84, 0.78, 0.7) }),
    stone: coursed(sedimentMaterial(S, { row: ROW.STONE, dust: 0.42, lam: 46, varnish: 0.7 })),
  };
}
const nrm = (C, s, p) => { const a = s / (C.a * C.a), b = p / (C.b * C.b), l = Math.hypot(a, b); return [a / l, b / l]; };
const world2 = (os, op) => [os * UX - op * UZ, os * UZ + op * UX];

export function* build(site, group) {
  const world = site.world, S = world.strata, M = site.M = mats(world), rng = makeRng(907);
  const add = (geos, mat, name, o = {}) => site.mesh(mergeSed(geos), mat, { name: 'low-kiln-' + name, parent: group, ...o });

  // ---- the chambers
  const brick = [], arches = [], fired = [];
  for (let k = 0; k < 6; k++) {
    const C = CH[k], big = k === 5;
    brick.push(shell(S, C, { hole: holeOf(k), yBot: k ? CH[k - 1].f - 0.6 : YARD - 0.8, seg: big ? 66 : k ? 54 : 44, rows: big ? 21 : 18, seed: k * 7 + 1, c0: k * 0.37, amp: 0.08, fire: stain(k) }));
    yield;
    for (const [i, [th, dth, x0, x1, h]] of PATCHED[k].entries()) brick.push(patch(C, th, dth, x0, x1, h, k * 5 + i, holeOf(k)));
    const hole = holeOf(k), hr = (ds, dp, y) => hole(ds, dp, y - 0.05);
    for (const ds of k === 0 ? [-3.2, -0.6] : big ? [-7.6, -5.2, 5.4, 7.8] : [-4.3, -1.5, 3.1]) {
      if (k === 1 && ds > -1) continue;
      const C1 = CH[k + 1]; if (C1 && ellR(C1, C.s + ds, 0) < 1 && ds > 3) continue;
      arches.push(rib(S, C, ds, { hole: k === 2 && ds > 3 ? () => false : hr, w: big ? 0.7 : 0.55, out: 0.24, y0: k ? terrY(C.s + ds) - 0.3 : YARD, seed: k + ds }));
    }
    // the rings of the stoke-holes, and a lid pulled off one or two
    for (const [i, q] of (STOKES[k] || []).entries()) {
      const y = C.f + C.H * profH(Math.hypot(q[0] / C.a, q[1] / C.b)), x = wx(C.s + q[0], q[1]), z = wz(C.s + q[0], q[1]);
      arches.push(revolve(S, { x, y: y - 0.62, z, row: ROW.ARCH, nu: 14, nv: 4, profile: (v) => { const q = [[0.56, 0], [0.56, 0.86], [0.74, 0.94], [0.92, 0.86], [0.95, 0]][Math.round(v * 4)]; return [q[0], y - 0.62 + q[1]]; }, coord: (p) => p.y * 1.4 + i, amp: 0.02, erosion: 0.03 }));
      if (i % 2 === 0) fired.push(prism(S, { row: ROW.WOOD, outline: circle(wx(C.s + q[0] - 1.1, q[1] + Math.sign(q[1]) * 1.15), wz(C.s + q[0] - 1.1, q[1] + Math.sign(q[1]) * 1.15), 0.74, 14), y0: y - 1.5, y1: y - 0.55, rowH: 0.3, amp: 0.02, coord: (p) => 2.6 + (p.y - y) * 0.2 }));
    }
    yield;
  }

  // ---- its doors, framed in dressed courses
  for (const D of DOORS) {
    if (D.id === 'mouth' || D.id === 'side1') continue;
    const C = CH[D.k], q = onEll(C, D.th, 0), [ns, np] = nrm(C, q.s - C.s, q.p), [nx, nz] = world2(ns, np), hy = Math.max(D.y0, C.f - 3), h = D.y1 - D.y0 + 0.15, back = 1.1;
    arches.push(arch(S, { x: wx(q.s + ns * 0.28, q.p + np * 0.28), z: wz(q.s + ns * 0.28, q.p + np * 0.28), y: hy, nx, nz, w: D.w, h, band: 0.55, depth: back + 0.45, seed: D.k + 3, c0: D.k * 0.7, scale: 1.4, back: true }));
  }
  // 5's south door has a slab in it, hung in a stone frame it goes up in
  {
    const D = door('damper5'), C = CH[5], s = C.s + Math.cos(D.th) * C.a, p = Math.sin(D.th) * C.b + 0.75, y = C.f;
    for (const sd of [-1, 1]) arches.push(block(S, s + sd * 1.72 - 0.34, s + sd * 1.72 + 0.34, p - 0.5, p + 0.5, y - 0.4, y + 7.0, { c0: sd + 2, scale: (v) => 1 - v * 0.12 }));
    arches.push(block(S, s - 2.2, s + 2.2, p - 0.55, p + 0.55, y + 6.9, y + 7.5, { c0: 1.2 }));
    const g = mergeGeos([paint(new THREE.BoxGeometry(2.86, 3.5, 0.3).translate(0, 1.75, 0), '#a5614a', 0.08, 5), paint(new THREE.BoxGeometry(2.9, 0.3, 0.36).translate(0, 0.9, 0), '#4f978d', 0.05, 6), paint(new THREE.BoxGeometry(2.9, 0.16, 0.36).translate(0, 2.7, 0), '#dccba4', 0.05, 7), paint(new THREE.BoxGeometry(0.14, 3.4, 0.14).translate(0, 5.1, 0), '#6f523b', 0.1, 8)]);
    site.slab = site.mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), { name: 'low-kiln-slab', parent: group }); site.slab.position.set(wx(s, p), y - 0.1, wz(s, p)); site.slab.rotation.y = YAW; site.slabY = y - 0.1;
  }
  // the fire-mouth: a great front of dressed stone stood against the fire-box, stepped up to its crown
  {
    const s = 9.45, W = 5.0, T = 8.4, w = 4.4, h = 4.95, [nx, nz] = world2(-1, 0);
    arches.push(arch(S, { x: wx(s, 0), z: wz(s, 0), y: YARD + 0.3, nx, nz, w, h, depth: 1.8, nu: 34, nv: 6, scale: 0.7, back: true, outer: (u, e) => {
      const a = (u - 0.5) * 2, k = Math.abs(a); if (k > 0.62) return [Math.sign(a) * W, lerp(T - 2.3, -0.8, (k - 0.62) / 0.38)];
      const x = a / 0.62 * W, st = Math.abs(x) < 1.7 ? T : Math.abs(x) < 3.2 ? T - 1.1 : T - 2.2; return [x, st]; } }));
    arches.push(arch(S, { x: wx(s - 0.42, 0), z: wz(s - 0.42, 0), y: YARD + 0.3, nx, nz, w, h, band: 0.8, depth: 0.6, nu: 30, scale: 1.6, c0: 2.2 }));
    arches.push(block(S, STEPS.mouth.s0, STEPS.mouth.s1, -2.9, 2.9, YARD - 0.8, STEPS.mouth.y1));
    for (const sd of [-1, 1]) { arches.push(block(S, 7.6, 11.2, sd * 5.7 - 0.8, sd * 5.7 + 0.8, YARD - 0.8, YARD + 5.0, { c0: 1, scale: (v) => 1 - v * 0.12 })); arches.push(block(S, 7.3, 11.3, sd * 5.7 - 1.0, sd * 5.7 + 1.0, YARD + 4.95, YARD + 5.4, { c0: 3 })); }
  }
  yield;

  // ---- what he climbs, and the walls he climbs them by
  const skipB = { mouth: 1 };
  for (const k of Object.keys(STEPS)) if (!skipB[k]) { const B = STEPS[k]; arches.push(block(S, B.s0, B.s1, B.p0, B.p1, B.y0, B.y1, { c0: B.s0 * 0.3 })); }
  // flying buttresses the length of it, north and south, but where he goes
  for (let k = 1; k < 6; k++) for (const sd of [-1, 1]) for (const ds of k === 5 ? [-4.5, 1.2, 6.2] : [0.6]) {
    const C = CH[k]; if ((k === 1 || k === 2) && sd > 0) continue; if (k === 3 && sd < 0) continue; if (k === 4 && sd < 0) continue; if (k === 5 && sd > 0 && ds < 6 && ds > 0) continue; if (k === 5 && sd > 0 && ds > 6) continue;
    const e = Math.sqrt(1 - (ds / C.a) ** 2) * C.b, s0 = C.s + ds - 0.75, s1 = C.s + ds + 0.75;
    [[1.9, 2.6], [1.15, 4.6], [0.5, 6.2]].forEach(([o, h], i) => { const q0 = sd > 0 ? e - C.t + 0.15 : -e - o, q1 = sd > 0 ? e + o : -e + C.t - 0.15; fired.push(block(S, s0 + i * 0.12, s1 - i * 0.12, q0, q1, C.f - 0.8, C.f + h - 0.3, { row: ROW.WOOD, rowH: 0.8, maxSeg: 1.7, coord: (q) => brickH(0.1 + k * 0.3 + q.y * 0.16), amp: 0.07 })); arches.push(block(S, s0 + i * 0.12 - 0.1, s1 - i * 0.12 + 0.1, sd > 0 ? q0 : q0 - 0.1, sd > 0 ? q1 + 0.1 : q1, C.f + h - 0.32, C.f + h, { c0: i * 0.7 + k, rowH: 0.3 })); });
    if (sd > 0) yield;
  }
  { const F = FLIGHT, n = F.n; for (let i = 0; i < n; i++) arches.push(block(S, lerp(F.s0, F.s1, i / n), lerp(F.s0, F.s1, (i + 1) / n) + 0.1, F.p0, F.p1, F.y0 - 0.6, lerp(F.y0, F.y1, (i + 1) / n), { rowH: 0.9, maxSeg: 1.4, coord: (q) => q.y * 0.8 })); }
  for (const sd of [1, -1]) { const F = FLUEUP, n = F.n, q = (i) => sd * lerp(F.p0, F.p1, i / n); for (let i = 0; i < n; i++) arches.push(block(S, F.s0, F.s1, Math.min(q(i), q(i + 1)) - 0.05, Math.max(q(i), q(i + 1)) + 0.05, BROW - 0.6, lerp(F.y0, F.y1, (i + 1) / n), { rowH: 0.9, maxSeg: 1.4, coord: (q) => q.y * 0.8 })); }
  // the flue: a covered way of brick from 5's back to the stack, a rib over it every so often
  fired.push(block(S, 87.9, FLUE.s1 + 1, FLUE.p0 + 0.1, FLUE.p1 - 0.1, BROW - 6, FLUE.y1 - 0.5, { row: ROW.WOOD, coord: (q) => brickH(q.y * 0.2) }));
  arches.push(block(S, FLUE.s0 - 0.4, FLUE.s1 + 1, FLUE.p0 - 0.1, FLUE.p1 + 0.1, FLUE.y1 - 0.62, FLUE.y1, { c0: 0.6 }));
  for (const s of [89.2, 91.4 + 1.9]) arches.push(block(S, s - 0.3, s + 0.3, FLUE.p0 - 0.35, FLUE.p1 + 0.35, BROW - 2, FLUE.y1 + 0.001, { c0: s }));
  yield;

  // ---- the terraces: faces of coursed stone, copings, laid floors
  const stone = [], laid = [];
  for (const [i, T] of TERR.entries()) {
    const low = i ? TERR[i - 1].y : YARD;
    for (const [s0, s1, p0, p1, y, edge] of slabs(i)) {
      const out = p1 > 0 ? p1 : p0, sd = out > 0 ? 1 : -1, notch = y < T.y - 0.5;
      const ins = (g) => (s, p) => !(i < 5 && ellR(CH[i + 1], s, p) < g) && !(i < 4 && ellR(CH[i + 2], s, p) < g);
      laid.push(sheet(S, s0, s1, p0, p1, y - 0.05, { seg: 1.6, inside: ins(0.9), coord: () => 3.1, cav: () => 0.25 }));
      laid.push(pavers(s0, s1, p0, p1, y, { inside: ins(0.96), seed: i * 3 + (sd > 0 ? 1 : 2), coord: (s, p, r) => (r > 0.82 ? 1.72 : r < 0.3 ? 3.55 : 3.3) + r * 0.2 }));
      yield;
      if (edge && !notch) {
        stone.push(face(S, [[s0, out], [s1, out]], y - (i === 0 ? 5 : 6.4), y, 0, sd, { world: true, amp: 0.12, batter: 0.35, seg: 1.1, rowH: 0.45, seed: i, m: 1 }));
        for (let s = s0; s < s1 - 0.4; s += 2.1) { const e = Math.min(s1, s + 2.0), up = noise2(s * 0.8, sd * 3) > 0.32 ? 0.16 : -0.1; arches.push(block(S, s, e, out - sd * 0.55 - 0.45, out - sd * 0.55 + 0.45, y - 0.5, y + up * 0.7, { rowH: 0.6, maxSeg: 2.4, c0: s * 0.2, turn: (noise2(s, 7) - 0.5) * 0.04 })); }
      }
    }
    // the front, facing down the hill, with a coping along its top
    const W = terrW(T.s0 + 0.1) - 0.45, sf = T.s0 - 0.75;
    const spans = i === 5 ? [[-W, FLIGHT.p0], [FLIGHT.p1, W]] : [[-W, -3.6], [3.6, W]];
    for (const [a, b] of spans) {
      stone.push(face(S, [[sf, a], [sf, b]], low - 0.6, T.y, -1, 0, { world: true, amp: 0.12, batter: 0.25, seg: 1.1, rowH: 0.45, seed: i + 20, m: 1 }));
      for (let p = a; p < b - 0.4; p += 1.9) { const e = Math.min(b, p + 1.82); if (i < 5 && (ellR(CH[Math.min(5, i + 1)], sf + 0.3, (p + e) / 2) < 1.0 || (i && ellR(CH[i], sf + 0.3, (p + e) / 2) < 1))) continue; arches.push(block(S, sf - 0.12, sf + 0.75, p, e, T.y - 0.42, T.y + 0.02, { rowH: 0.5, maxSeg: 2.4, c0: p * 0.3 })); }
    }
    yield;
  }
  // the step gone from 4's north terrace: its two broken faces
  for (const [s, o] of [[NOTCH.s0, 1], [NOTCH.s1, -1]]) stone.push(face(S, [[s, -13.05], [s, -5.4]], NOTCH.y - 0.3, TERR[3].y, o, 0, { world: true, amp: 0.2, seg: 0.6, rowH: 0.3, seed: 77, m: 1 }));
  add(laid, M.laid, 'laid', { cast: false }); yield;

  // ---- the floors inside
  const floors = [];
  for (let k = 0; k < 6; k++) {
    const C = CH[k], P = k === 3, ins = (s, p) => ellR(C, s, p, 0.2) < 1 && !(P && s > PIT.s0 && s < PIT.s1);
    const run = (s0, s1) => {
      floors.push(sheet(S, s0, s1, -C.b, C.b, C.f - 0.05, { seg: 1.1, inside: ins, coord: () => 3.5, cav: () => 0.12 }));
      floors.push(pavers(s0, s1, -C.b, C.b, C.f, { l: 1.15, w: 0.62, seed: k * 5 + 2, inside: (s, p) => ins(s, p) && !inGrate(k, s, p), gone: 0.02, coord: (s, p, r) => brickH(0.12 + r * 0.55 + k * 0.1) }));
    };
    if (P) { run(C.s - C.a, PIT.s0); run(PIT.s1, C.s + C.a); } else run(C.s - C.a, C.s + C.a);
  }
  // 3's pit: its two lips, in brick
  for (const [s, o] of [[PIT.s0, 1], [PIT.s1, -1]]) floors.push(face(S, [[s, -8], [s, 8]], PIT.y - 0.5, CH[3].f, o, 0, { row: ROW.WOOD, seg: 0.8, rowH: 0.3, cy: 1.5 }));
  for (const q of STACKS) floors.push(prism(S, { row: ROW.WOOD, outline: circle(wx(q.s, q.p), wz(q.s, q.p), q.r, 16), y0: PIT.y - 0.6, y1: q.y1, rowH: 0.12, amp: 0.09, erosion: 0.03, coord: (p) => brickH(p.y * 0.7 + q.s) }));
  for (const b of BAGS) floors.push(block(S, b.s - BAG.t, b.s, b.p0, b.p1, CH[4].f - 0.3, CH[4].f + BAG.h, { row: ROW.WOOD, rowH: 0.2, amp: 0.05, erosion: 0.08, top: null, coord: (q) => brickH(q.y * 0.5 + b.p0) }));
  site.looks = []; const more = yield* spoil(site, floors, site.looks);
  add(floors, M.ashy, 'floors', { cast: false }); yield;

  // ---- the stack
  brickStack(S, arches, fired); yield;

  // ---- rock that shows on the hill beside it
  for (const [i, q] of site.rocks.entries()) { const x = wx(q.s, q.p), z = wz(q.s, q.p), r = 1.25 * q.k, h = 1.7 * q.k; stone.push(butte(S, { x, z, y0: q.y - 0.7, height: h + 0.7, radius: r, sx: 1.5, sz: 0.9, seed: 60 + i, rot: i * 1.3, leanX: 0.16 * Math.sin(i * 2.4), leanZ: 0.14 * Math.cos(i * 1.7), profile: [[0, 1.16], [0.4, 1.05], [0.62, 0.86], [0.8, 0.8], [1, 0.62]], lobes: 0.55, lobeFreq: 2.1, amp: 0.34, erosion: 0.4, fracture: 0.5, rowH: 0.3, segLen: 0.55, capRows: 2 })); world.collision.addCylinder({ x, z, r: r * 1.1, y0: q.y - 1, y1: q.y + h * 0.9, tag: 'low-kiln', blocksCamera: false }); }
  yield;
  // ---- the rock on the brow and its door
  rockAndDoor(site, S, stone, arches, group, more); yield;
  hearthParts(world, fired, arches); yield; seatParts(world, arches); yield;
  add([...brick, ...fired], M.brick, 'shells'); yield;
  add(arches, M.dressed, 'dressed'); yield;
  add(stone, M.stone, 'stone'); yield;
  yield* furniture(site, group, rng, more);
}

function brickStack(S, out, fired) {
  const x = wx(STACK.s, 0), z = wz(STACK.s, 0), H = STACK.H, y = STACK.y0;
  const prof = (v) => { const h = v * H; let r = lerp(STACK.r, STACK.r1, Math.pow(v, 0.8)); if (h < 1.6) r += 0.55; else if (h < 2.2) r += 0.3; for (const b of [7.2, 13.4, 19]) if (Math.abs(h - b) < 0.36) r += 0.26; if (v > 0.93) r += (v - 0.93) * 9; return [r, y + h]; };
  const g = revolve(S, { x, y, z, row: ROW.WOOD, nu: 22, nv: 46, profile: prof, coord: (p) => { const h = p.y - y; for (const b of [7.2, 13.4, 19]) if (Math.abs(h - b) < 0.4) return b === 13.4 ? 3.68 : 2.72; return h > H * 0.93 ? 3.68 : brickH(h * 0.09 + 0.1); }, amp: 0.09, erosion: 0.07, fracture: 0.05, fullH: true });
  fired.push(g);
  fired.push(revolve(S, { x, y, z, row: ROW.WOOD, nu: 16, nv: 3, inside: true, profile: (v) => [lerp(STACK.r1 + 0.32, STACK.r1 - 0.35, v), y + H * lerp(1, 0.86, v)], coord: (p) => p.y * 0.5, amp: 0, erosion: 0 }));
  // eight feet round it, on the brow
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39, s = STACK.s + Math.cos(a) * 3.9, p = Math.sin(a) * 3.9; if (Math.abs(p) < 1.7 && s < STACK.s) continue; out.push(block(S, s - 0.5, s + 0.5, p - 0.5, p + 0.5, BROW - 0.6, BROW + 2.6, { turn: -a, c0: i, scale: (v) => 1 - v * 0.3 })); }
}

function rockAndDoor(site, S, stone, dressed, group, more) {
  const x = wx(ROCK.s, ROCK.p), z = wz(ROCK.s, ROCK.p), co = (p) => p.y + S.warp(p.x, p.y, p.z), D = DOOR, zf = D.z, fw = 2.5, fh = 7.2, pale = () => 0.12;
  // the hill's last rock: a leaning mass and a lower one behind it
  stone.push(butte(S, { x: x + 0.6, z: z + 1.0, y0: BROW - 3, height: 15.5, radius: 6.0, sx: 1.25, sz: 0.98, seed: 43, leanZ: 0.06, leanX: 0.05, profile: [[0, 1.14], [0.22, 1.04], [0.5, 1.0], [0.72, 0.84], [0.88, 0.74], [1, 0.42]], lobes: 0.34, lobeFreq: 1.7, amp: 0.42, erosion: 0.3, fracture: 0.34, rowH: 0.5, segLen: 0.85 }));
  stone.push(butte(S, { x: x + 6.4, z: z + 3.2, y0: BROW - 5, height: 10.5, radius: 4.0, sx: 1.1, sz: 1.2, seed: 12, profile: [[0, 1.2], [0.6, 1.0], [1, 0.5]], lobes: 0.36, amp: 0.36, erosion: 0.26, fracture: 0.3, rowH: 0.55, segLen: 0.9 }));
  // the face cut back flat in it, of one pale bed, with the doorway let into that: straight jambs, a straight head
  const box = (x0, x1, y0, y1, z0, z1, o = {}) => dressed.push(prism(S, { row: ROW.ARCH, outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, rowH: 0.7, maxSeg: 1.0, amp: 0, erosion: 0.004, chamfer: 0.05, coord: pale, ...o }));
  const hw = D.w / 2, g = 0.07;
  box(D.x - fw, D.x - hw - g, BROW - 1, BROW + D.h + g, zf, zf + 3); box(D.x + hw + g, D.x + fw, BROW - 1, BROW + D.h + g, zf, zf + 3);
  box(D.x - fw, D.x + fw, BROW + D.h + g, BROW + fh, zf, zf + 3);
  box(D.x - fw - 0.02, D.x + fw + 0.02, BROW + fh, BROW + fh + 0.5, zf - 0.22, zf + 3);
  // the slab: one leaf, its face an arm's length in, a plain margin worked round it; the seam is heat.js's light
  const leaf = new THREE.BoxGeometry(D.w, D.h, 0.4, 1, 1, 1); leaf.translate(D.x, BROW + D.h / 2 + 0.01, zf + 0.62);
  const pan = new THREE.BoxGeometry(D.w - 0.5, D.h - 0.5, 0.06); pan.translate(D.x, BROW + D.h / 2 + 0.01, zf + 0.4);
  site.mesh(mergeGeos([paint(leaf, '#bdb3a0', 0.02, 3), paint(pan, '#cbc2b0', 0.02, 4), ...potParts(site.world), ...[0, 1].map((i) => paint(new THREE.TorusGeometry(0.2 - i * 0.03, 0.035, 4, 12).rotateX(Math.PI / 2).translate(more.coil.x + i * 0.02, more.coil.y + i * 0.06, more.coil.z), '#8f7752', 0.2, 6 + i))].map((g) => { g.deleteAttribute('uv'); return g; })), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }), { name: 'low-kiln-plain', parent: group });
  for (const [i, d] of [[0, 1.1], [1, 2.2]]) dressed.push(prism(S, { row: ROW.ARCH, outline: [[D.x - 1.8 - i * 0.5, zf - d], [D.x + 1.8 + i * 0.5, zf - d], [D.x + 1.8 + i * 0.5, zf + 0.6], [D.x - 1.8 - i * 0.5, zf + 0.6]], y0: BROW - 0.6, y1: BROW + 0.09 - i * 0.05, rowH: 0.3, amp: 0, erosion: 0.004, coord: () => 0.12 + i * 1.7 }));
  void co;
}

/** Thinned out, a dot at a time, where it stands right before the camera: big ware in small rooms would fill the view. */
function thinNear(m) {
  m.onBeforeCompile = (S) => {
    S.fragmentShader = S.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float nk = smoothstep(1.1, 3.0, length(vViewPosition)); vec2 q = mod(gl_FragCoord.xy, 4.0); q = floor(q);
        float b = mod(q.x * 2.0 + q.y * 3.0 + floor(q.x * 0.5) * 1.0 + floor(q.y * 0.5) * 2.0, 4.0) * 0.25 + mod(q.x + q.y * 2.0, 4.0) * 0.0625 + 0.03; if (b > nk) discard; }`);
  };
}

/** What the firing left: saggars, ware, cordwood, bricks. Each kind one draw. */
function* furniture(site, group, rng, more) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), glaze = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34 });
  thinNear(mat); thinNear(glaze);
  const inst = (geo, m, list, name) => { const I = new THREE.InstancedMesh(geo, m, list.length), T = new THREE.Object3D(), c = new THREE.Color(); list.forEach((q, i) => { T.position.set(wx(q.s, q.p), q.y, wz(q.s, q.p)); T.rotation.set(q.rx || 0, q.ry ?? rng() * TAU, q.rz || 0, 'YXZ'); T.scale.set((q.k || 1) * (q.kx || 1), (q.k || 1) * (q.ky || 1), (q.k || 1) * (q.kz || 1)); T.updateMatrix(); I.setMatrixAt(i, T.matrix); const t = 0.86 + rng() * 0.26; I.setColorAt(i, c.setRGB(t * (q.r || 1), t * (q.g || 1), t * (q.b || 1))); }); I.name = 'low-kiln-' + name; I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); group.add(I); return I; };
  const C = site.world.collision, cyl = (s, p, r, y0, y1, o = {}) => C.addCylinder({ x: wx(s, p), z: wz(s, p), r, y0, y1, tag: 'low-kiln', blocksCamera: false, ...o });

  // saggars: the round clay boxes the ware was fired in, stacked in the yard and through the chambers
  const sag = [], col = (s, p, n, y, k = 2) => { for (let i = 0; i < n; i++) sag.push({ s: s + (rng() - 0.5) * 0.12, p: p + (rng() - 0.5) * 0.12, y: y + i * 0.36 * k * 0.98, k }); cyl(s, p, 0.29 * k + 0.05, y - 0.5, y + n * 0.36 * k, n > 2 ? { walkable: false, climbable: false } : {}); };
  for (const [s, p, n] of [[14.6, 13.6, 5], [16.0, 13.9, 6], [15.2, 12.3, 3], [17.4, 13.3, 6], [16.7, 12.2, 2], [18.5, 12.6, 4], [18.9, 10.9, 6], [18.6, 9.4, 3]]) col(s, p, n, YARD);
  for (const [s, p, n] of [[24.6, -4.6, 3], [26.1, -5.8, 5], [27.8, -6.3, 4], [29.5, -5.9, 2], [31.0, -4.6, 4], [25.3, 4.7, 2]]) col(s, p, n, CH[1].f);
  for (const [s, p, n] of [[36.0, -4.6, 4], [38.0, -6.0, 5], [40.2, -6.2, 3], [42.6, -4.6, 2], [35.6, 4.2, 3]]) col(s, p, n, CH[2].f);
  for (const [s, p, n] of [[45.9, 4.6, 3], [46.4, -4.9, 4], [55.2, 4.4, 5]]) col(s, p, n, CH[3].f);
  for (const [s, p, n] of [[57.6, 4.2, 4], [57.2, 2.4, 2], [66.4, -3.6, 5], [64.8, -5.4, 3]]) col(s, p, n, CH[4].f);
  for (const [s, p, n] of [[78.8, -10.0, 3], [70.6, -6.3, 4], [85.4, -6.4, 5], [86.4, 4.9, 4], [72.2, 7.9, 2]]) col(s, p, n, CH[5].f, 2.0);
  // fallen ones
  for (const [s, p, y] of [[20.0, 13.6, YARD], [13.4, 11.5, YARD], [30.0, 6.2, CH[1].f], [31.3, 9.0, CH[1].f], [27.0, 7.9, CH[1].f]]) sag.push({ s, p, y: y + 0.5, k: 1.9, rx: Math.PI / 2 - 0.05 });
  sag.push(...more.saggars); inst(saggarGeo(), mat, sag, 'saggars'); yield;
  // what broke: pieces of the walls of jars, red or glazed
  { const g = new THREE.PlaneGeometry(0.34, 0.26, 3, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setXYZ(i, x + a.getY(i) * 0.25, a.getY(i) * (1 - Math.abs(x) * 1.3), -x * x * 1.6); } g.deleteAttribute('uv'); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }); inst(paint(g, '#a8694e', 0.16, 4), m, more.sherds, 'sherds').castShadow = false; yield; }

  // the ware: tall jars and wide bowls, glazed, still set out as they were for the fire
  const lathe = (P, seg, cs) => { const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), seg), n = g.attributes.position.count, A = new Float32Array(n * 3), c = new THREE.Color(), t = new THREE.Color(); for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i); c.set(cs[0]); for (let q = 1; q < cs.length; q += 2) if (y > cs[q]) c.lerp(t.set(cs[q + 1]), clamp01((y - cs[q]) / 0.12)); A.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(A, 3)); g.deleteAttribute('uv'); return g; };
  const jarG = lathe([[0.22, 0], [0.3, 0.05], [0.42, 0.5], [0.44, 0.85], [0.33, 1.2], [0.17, 1.42], [0.15, 1.6], [0.22, 1.7], [0.16, 1.68], [0.1, 1.5]], 14, ['#a5664a', 0.42, '#5b968c', 1.1, '#e2d4b4']);
  const bowlG = lathe([[0.2, 0], [0.22, 0.1], [0.5, 0.3], [0.78, 0.62], [0.74, 0.62], [0.45, 0.34], [0, 0.22]], 16, ['#94573f', 0.2, '#d8c49a', 0.45, '#4f8d86']);
  const jars = [], bowls = [], J = (s, p, y, k = 1) => { jars.push({ s, p, y, k }); cyl(s, p, 0.42 * k, y, y + 1.6 * k, { walkable: false, climbable: false });   // (nor the camera's: it is thinned before it)
  }, B = (s, p, y, k = 1, o = {}) => bowls.push({ s, p, y, k, ...o });
  J(23.6, -3.4, CH[1].f, 1.35); J(28.9, -4.4, CH[1].f, 1.2); J(32.3, -2.8, CH[1].f, 1.4); J(24.0, 3.6, CH[1].f, 1.1); B(26.6, -3.2, CH[1].f, 1.2); B(30.6, -2.6, CH[1].f, 1); B(30.6, -2.6, CH[1].f + 0.34, 0.9);
  J(41.2, -4.6, CH[2].f, 1.3); J(43.8, -3.0, CH[2].f, 1.2); B(39.0, -4.2, CH[2].f, 1.3); J(37.4, 5.2, CH[2].f, 1.0);
  J(54.9, 2.4, CH[3].f, 1.3); J(56.0, 1.2, CH[3].f, 1.1); 
  J(62.9, -5.6, CH[4].f, 1.3); J(66.6, -1.4, CH[4].f, 1.4); J(64.0, 5.4, CH[4].f, 1.1); B(65.0, -2.6, CH[4].f, 1.3); B(57.5, -1.8, CH[4].f, 1.1);
  for (let i = 0; i < 13; i++) { const a = -2.35 + i * 0.128 * 1.5, q = onEll(CH[5], a, 1.9); if (i !== 5) J(q.s, q.p, CH[5].f, 1.1 + 0.35 * noise2(i, 3)); }
  B(86.2, 2.8, CH[5].f, 1.3); B(86.9, 1.2, CH[5].f, 1.0);
  for (const q of [[19.0, 8.2], [19.4, 7.4]]) B(q[0], q[1], YARD, 1.2);
  { const w = more.waster; for (let i = 0; i < 3; i++) B(w.s + i * 0.05, w.p - i * 0.04, w.y + 0.04 + i * 0.17, 0.8 - i * 0.05, { rx: 0.1 + i * 0.13, rz: i * 0.1, ry: 1 + i, ky: 1 - i * 0.12 }); }
  inst(jarG, glaze, jars, 'jars'); inst(bowlG, glaze, bowls, 'bowls'); yield;

  // cordwood: billets as long as he is, stacked between posts in the yard, and one row by the mouth
  const log = mergeGeos([paint(new THREE.CylinderGeometry(0.2, 0.22, 3.2, 7, 1).rotateZ(Math.PI / 2), '#7a5c44', 0.3, 5), ...[-1.605, 1.605].map((x) => paint(new THREE.CircleGeometry(0.19, 7).rotateY(x > 0 ? Math.PI / 2 : -Math.PI / 2).translate(x, 0, 0), '#d8bd90', 0.12, 7))]);
  const logs = [], rowOf = (s, p0, p1, n) => { for (let j = 0; j < n; j++) for (let i = 0, p = p0 + (j % 2) * 0.2; p < p1 - 0.2 * (j % 2); p += 0.41, i++) { if (j > n - 3 && noise2(p * 1.7, s + j) > 0.45) continue; logs.push({ s: s + (rng() - 0.5) * 0.24, p, y: YARD + 0.2 + j * 0.36, ry: YAW + (rng() - 0.5) * 0.04, rx: rng() * TAU, k: 1, ky: 0.92 + rng() * 0.16, kz: 0.92 + rng() * 0.16 }); } C.addBox({ x: wx(s, (p0 + p1) / 2), z: wz(s, (p0 + p1) / 2), hx: 1.6, hz: (p1 - p0) / 2 + 0.2, yaw: YAW, y0: YARD - 1, y1: YARD + 0.1 + (n - 1) * 0.36, tag: 'low-kiln' }); };
  rowOf(16.2, -13.6, -8.6, 8); rowOf(12.4, -13.4, -10.2, 5); for (const [s, p, r] of [[13.6, -8.2, 0.7], [11.6, -8.4, 1.5], [9.2, -8.6, 0.2]]) logs.push({ s, p, y: YARD + 0.2, ry: YAW + r, k: 1 });
  logs.push(...more.logs); inst(log, mat, logs, 'logs'); yield;

  // bricks: under every place the kiln has come down
  const bg = new THREE.BoxGeometry(0.52, 0.19, 0.27, 2, 1, 1), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setXYZ(i, bp.getX(i) + (noise3(bp.getX(i) * 9, bp.getY(i) * 9, 2) - 0.5) * 0.1, bp.getY(i) + (noise3(bp.getX(i) * 7, 4, bp.getZ(i) * 9) - 0.5) * 0.07, bp.getZ(i) + (noise3(3, bp.getY(i) * 9, bp.getZ(i) * 9) - 0.5) * 0.08);
  bg.computeVertexNormals(); const bricks = [];
  const heap = (s, p, r, n, y, up = 0.4) => { for (let i = 0; i < n; i++) { const a = rng() * TAU, d = Math.sqrt(rng()) * r, f = 1 - d / r; bricks.push({ s: s + Math.cos(a) * d, p: p + Math.sin(a) * d, y: y + 0.1 + f * up * rng(), ry: rng() * TAU, rx: (rng() - 0.5) * 0.8 * (f + 0.2), rz: (rng() - 0.5) * 0.9 * (f + 0.2), k: 0.8 + rng() * 0.9, r: 0.9, g: 0.85, b: 0.8 }); } };
  heap(24.2, 9.4, 1.6, 26, TERR[0].y, 0.9); heap(31.6, 7.6, 1.5, 22, TERR[0].y, 0.8); heap(28.2, 8.6, 2.6, 16, TERR[0].y, 0.1); heap(31.4, 4.4, 1.2, 14, CH[1].f, 0.6); heap(24.9, 5.6, 1.0, 10, CH[1].f, 0.5);
  heap(41.0, 0.5, 2.6, 34, CH[2].f, 0.8); heap(45.7, 2.6, 0.9, 10, CH[3].f, 0.5); heap(58.6, -9.6, 1.3, 16, NOTCH.y, 0.5); heap(66.2, -2.6, 1.6, 16, CH[4].f, 0.4); heap(71.8, -7.4, 1.4, 14, CH[5].f, 0.5); heap(84.0, 7.6, 1.4, 14, CH[5].f, 0.5); heap(8.0, 8.0, 1.2, 10, YARD, 0.3); heap(13.2, 5.6, 1.0, 9, YARD, 0.4); bricks.push(...more.bricks);
  inst(paint(bg, '#94644e', 0.22, 9), mat, bricks, 'bricks');
}
