// What stands on the written side of the line, and is stone: the drawing stone, where he rests, and the kerb.
//
// The drawing stone: a block to stand at with a dressed board on it, sloped to be drawn on, facing the page; a straight-
// edge lying on it, a pot of styluses, a seat worn to a hollow. The kerb: one course of set blocks along the last line,
// the last thing the Makers laid here in stone. A few have sunk and one or two were never laid.

import * as THREE from 'three';
import { stratify, ROW } from '../../../world/strata.js';
import { prism, rect, circle, mergeSed, revolve } from '../../../world/sedgen.js';
import { makeRng, noise2 } from '../../../core/math.js';
import { lineZ } from '../../plan.js';
import { BOARD, PATCH, WAY, LEVEL, PEG, VP, GROVE, ARCADE, HANDS, JARROW, STAIR, COLS, colX, sdGap, weights } from './plan.js';

/** A tilted slab: middle, half sizes, pitch about its own cross axis. */
function slab(strata, x, y, z, hx, hy, hz, yaw, pitch, o = {}) {
  const g = new THREE.BoxGeometry(hx * 2, hy * 2, hz * 2, 6, 2, 5), sed = o.sed ?? 0;
  g.applyMatrix4(new THREE.Matrix4().makeRotationX(pitch)).applyMatrix4(new THREE.Matrix4().makeRotationY(yaw)).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z));
  return stratify(g, strata, { row: o.row ?? ROW.ARCH, amp: 0.004, erosion: 0.006, coord: (p) => (p.y - y) * (o.k ?? 1) + sed });
}
export function* stoneside(site, C) {
  const { strata, mats } = site.world, B = BOARD, T = (x, z) => site.y(x, z), y = T(B.x, B.z), dx = Math.sin(B.yaw), dz = Math.cos(B.yaw), P = (u, v) => [B.x + dz * u + dx * v, B.z - dx * u + dz * v];
  const arch = [], wood = [];
  // block, board, lip
  { const [x, z] = P(0, 0.06); arch.push(prism(strata, { outline: rect(x, z, 0.86, 0.36, B.yaw), y0: y - 0.5, y1: y + 0.16, rowH: 0.1, maxSeg: 0.4, amp: 0.02, erosion: 0.02, seed: 31, row: ROW.ARCH }));
    arch.push(prism(strata, { outline: rect(x, z, 0.62, 0.24, B.yaw), y0: y + 0.16, y1: y + 0.86, rowH: 0.09, maxSeg: 0.4, amp: 0.03, erosion: 0.02, seed: 32, row: ROW.ARCH })); }
  const [bx, bz] = P(0, 0); arch.push(slab(strata, bx, y + 1.02, bz, 1.12, 0.055, 0.62, B.yaw, -0.42, { sed: 1.62, k: 0.4 }));
  { const [x, z] = P(0, -0.6); arch.push(slab(strata, x, y + 0.80, z, 1.12, 0.045, 0.045, B.yaw, -0.42, { sed: 0.4 })); }
  yield;
  // the straightedge across it, and the pot with what they drew with
  wood.push(slab(strata, bx, y + 1.10, bz, 0.95, 0.012, 0.045, B.yaw + 0.16, -0.42, { row: ROW.WOOD, sed: 0.2 }));
  { const [x, z] = P(0.98, 0.78), gy = T(x, z); arch.push(revolve(strata, { x, z, nu: 18, nv: 9, amp: 0.004, erosion: 0.004, seed: 3, profile: (v) => (v < 0.75 ? [0.13 + 0.07 * Math.sin(v / 0.75 * 2.6), gy - 0.03 + 0.42 * v / 0.75] : [0.16 - 0.03 * (v - 0.75) * 4, gy + 0.39 - 0.18 * (v - 0.75) * 4]), coord: (p) => p.y * 1.5 }));
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, g = new THREE.CylinderGeometry(0.009, 0.006, 0.62, 5, 3).applyMatrix4(new THREE.Matrix4().makeRotationZ(0.16)).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).applyMatrix4(new THREE.Matrix4().makeTranslation(x + Math.cos(a) * 0.05, gy + 0.42, z - Math.sin(a) * 0.05)); wood.push(stratify(g, strata, { row: ROW.WOOD, amp: 0, erosion: 0, coord: (p) => p.y + i })); }
    C.addCylinder({ x, z, r: 0.2, y0: gy - 0.5, y1: gy + 0.42, climbable: false, blocksCamera: false, tag: 'blank' }); }
  // the seat behind it
  { const [x, z] = P(0.15, -1.75), gy = T(x, z); arch.push(prism(strata, { outline: circle(x, z, 0.34, 14), y0: gy - 0.4, y1: gy + 0.42, top: (px, pz) => gy + 0.42 - 0.05 * Math.max(0, 1 - Math.hypot(px - x, pz - z) / 0.3), rowH: 0.08, amp: 0.03, erosion: 0.02, seed: 8, row: ROW.ARCH })); C.addCylinder({ x, z, r: 0.34, y0: gy - 1, y1: gy + 0.42, climbable: false, tag: 'blank' }); }
  C.addBox({ x: bx, z: bz, hx: 0.95, hz: 0.42, yaw: B.yaw, y0: y - 1, y1: y + 1.05, climbable: false, walkable: false, blocksCamera: false, tag: 'blank' });
  yield;
  // ---- the kerb
  const r = makeRng(77), kerb = []; let n = 0;
  for (let x = PATCH.x0 + 5; x < PATCH.x1 - 5;) {
    const l = r.range(0.95, 1.5), m = x + l / 2, z = lineZ(m), slope = Math.atan2(lineZ(m + 0.5) - lineZ(m - 0.5), 1), road = Math.abs(m - WAY[0][0]) < 2.6, keep = noise2(m * 0.21, 4) - 0.22 - 0.5 * Math.max(0, Math.abs(m - 702) / 44 - 0.55);
    if (r() < 0.05 || keep < 0) { x += l; continue; }
    const top = T(m, z) + (road ? 0.045 : r.range(-0.01, 0.13)) - (r() < 0.12 ? 0.08 : 0);
    kerb.push(prism(strata, { outline: rect(m, z + 0.16 + r.range(-0.03, 0.03), l / 2 - 0.025, 0.2, -slope + r.range(-0.025, 0.025)), y0: top - 0.4, y1: top, rowH: 0.2, maxSeg: 0.8, amp: 0.012, erosion: 0.02, seed: 200 + n++, row: ROW.ARCH }));
    x += l; if (n % 12 === 11) yield;
  }
  arch.push(mergeSed(kerb)); yield; yield* leftOnIt(site, arch, wood, C); yield;
  site.mesh(mergeSed(arch), mats.arch, { name: 'blank-stone' }); yield; site.mesh(mergeSed(wood), mats.wood, { name: 'blank-wood' });
  return y;
}
/** What is lying on the page and is not drawn: the stones that hold its edge down, and what they worked with and put down. */
function* leftOnIt(site, arch, wood, C) {
  const { strata } = site.world, r = makeRng(4410), L = LEVEL + 0.02;
  // the weights: river stones and squared ones, each with a turn of cord round it that somebody lifted it by
  for (const w of weights()) {
    const y = site.y(w.x, w.z), s = r.range(0.24, 0.4), sq = w.k % 3 === 1, h = s * r.range(0.62, 0.95);
    if (sq) arch.push(prism(strata, { outline: rect(w.x, w.z, s * 1.15, s * 0.72, r() * 3), y0: y - 0.12, y1: y + h, rowH: 0.12, maxSeg: 0.3, amp: 0.03, erosion: 0.03, seed: 500 + w.k, row: ROW.ARCH }));
    else arch.push(revolve(strata, { x: w.x, z: w.z, nu: 14, nv: 8, amp: 0.05, erosion: 0.04, seed: 500 + w.k, profile: (v) => [Math.max(0.002, s * 1.2 * Math.sin(Math.PI * (0.08 + 0.92 * v)) ** 0.7), y - 0.1 + (h + 0.1) * (0.5 - 0.5 * Math.cos(Math.PI * v))], coord: (p) => p.y * 2 + w.k * 0.37 }));
    if (w.k % 4 === 3) arch.push(prism(strata, { outline: circle(w.x + 0.1, w.z - 0.05, s * 0.55, 9), y0: y + h - 0.02, y1: y + h + 0.16, rowH: 0.08, amp: 0.03, erosion: 0.03, seed: 600 + w.k, row: ROW.ARCH }));
    C.addCylinder({ x: w.x, z: w.z, r: s, y0: y - 1, y1: y + h, climbable: false, blocksCamera: false, tag: 'blank' });
    if (w.k % 6 === 5) yield;
  }
  yield;
  const box = (x, y, z, hx, hy, hz, yaw, o) => slab(strata, x, y, z, hx, hy, hz, yaw, 0, { row: ROW.WOOD, ...o });
  const pole = (x, y, z, l, r0, yaw, tilt, k = 0) => { const g = new THREE.CylinderGeometry(r0, r0 * 0.7, l, 6, 3).applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2 - tilt)).applyMatrix4(new THREE.Matrix4().makeRotationY(yaw)).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z)); wood.push(stratify(g, strata, { row: ROW.WOOD, amp: 0, erosion: 0, coord: (p) => p.y * 0.6 + k })); };
  // a board to kneel on, on two feet: beside the first things they were at
  for (const [x, z, a] of [[GROVE[0].x - 2.0, GROVE[0].z + 0.3, 1.4], [ARCADE.x + 2.5, ARCADE.z0 - 11.4, -1.5], [HANDS[2].x + 2.6, HANDS[2].z + 0.9, 0.4], [JARROW.x + 16.6, JARROW.z + 1.7, 0.1], [colX(COLS[3].z) + 5.4, COLS[3].z, 1.5]]) { wood.push(box(x, L + 0.09, z, 0.42, 0.018, 0.2, a, { sed: x % 1 })); const c = Math.cos(a), s = Math.sin(a); for (const e of [-0.3, 0.3]) wood.push(box(x + c * e, L + 0.035, z - s * e, 0.03, 0.036, 0.18, a, { sed: 0.4 })); }
  yield;
  // bowls the washes were mixed in, in twos and threes; what is left in them dried to a skin
  const bowl = (x, z, k, y = L) => { const R0 = 0.1 + 0.05 * r(); arch.push(revolve(strata, { x, z, nu: 14, nv: 9, amp: 0.002, erosion: 0.002, seed: k, profile: (v) => (v < 0.6 ? [R0 * (0.5 + 0.5 * Math.sin(v / 0.6 * 1.57)), y - 0.01 + 0.1 * v / 0.6] : v < 0.7 ? [R0 * 0.93, y + 0.095] : [Math.max(0.002, R0 * 0.9 * (1 - (v - 0.7) / 0.3)), y + 0.05 - 0.01 * (v - 0.7)]), coord: (p) => (Math.hypot(p.x - x, p.z - z) < R0 * 0.8 && p.y > y + 0.03 ? k * 0.83 : 1.4 + p.y) })); };
  for (const [x, z, n] of [[GROVE[0].x - 2.7, GROVE[0].z - 0.4, 3], [GROVE[1].x - 2.2, GROVE[1].z + 0.8, 2], [ARCADE.x + 2.9, ARCADE.z0 - 9.8, 3], [HANDS[2].x + 3.3, HANDS[2].z + 0.2, 2], [STAIR.x + 3.4, STAIR.z - 1.2, 2], [colX(COLS[1].z) + 4.9, COLS[1].z + 0.7, 2]]) for (let i = 0; i < n; i++) bowl(x + (i % 2) * 0.33, z + i * 0.27, i + Math.round(x)); yield;
  // styluses, worn to stubs, where they rolled; a long rule, two; the dividers they struck the arcs with, open as they were
  for (const [x, z] of [[GROVE[0].x - 1.7, GROVE[0].z + 0.8], [GROVE[2].x - 1.9, GROVE[2].z], [GROVE[6].x - 1.4, GROVE[6].z + 0.5], [ARCADE.x + 2.2, ARCADE.z0 - 12.3], [ARCADE.x + 1.8, ARCADE.z0 - 27], [HANDS[0].x + 1.6, HANDS[0].z + 1.2], [HANDS[2].x + 1.5, HANDS[2].z + 1.7], [JARROW.x + 6.2, JARROW.z + 1.5], [JARROW.x + 17.4, JARROW.z + 1.1], [700.8, -124.5]]) for (let i = 0; i < 2; i++) pole(x + i * 0.21, L + 0.014, z + i * 0.13, 0.12 + r() * 0.2, 0.012, r() * 6, 0, i);
  wood.push(box(ARCADE.x + 1.7, L + 0.02, ARCADE.z0 - 19.5, 2.1, 0.014, 0.05, Math.PI / 2 + 0.07, { sed: 0.3 }), box(724.3, L + 0.02, -131, 1.5, 0.014, 0.045, 0.7, { sed: 0.7 }));
  { const x = ARCADE.x + 2.0, z = ARCADE.z0 - 3.4 * ARCADE.span; for (const e of [-1, 1]) pole(x + 0.03, L + 0.52, z + e * 0.3, 1.2, 0.022, Math.PI / 2 * -e, 1.05, e); wood.push(box(x + 0.03, L + 1.05, z, 0.05, 0.07, 0.05, 0.3, { sed: 0.1 })); C.addCylinder({ x, z, r: 0.42, y0: L - 1, y1: L + 1.0, climbable: false, blocksCamera: false, tag: 'blank' }); }
  yield;
  // the peg every ruled line was struck from, and the cord still tied to it, let lie
  { const { x, z } = PEG, y = site.y(x, z), g = new THREE.CylinderGeometry(0.05, 0.035, 0.7, 9, 5).applyMatrix4(new THREE.Matrix4().makeRotationX(0.12)).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y + 0.24, z)); wood.push(stratify(g, strata, { row: ROW.WOOD, amp: 0.004, erosion: 0.004, coord: (p) => p.y * 1.4 }));
    const P = [], n = 44; for (let i = 0; i <= n; i++) { const t = i / n, a = 0.32 + 1.0 * t, d = 0.05 + 13.5 * t, px = x + Math.sin(a) * d + 0.5 * Math.sin(t * 9) * t, pz = z + Math.cos(a) * d * 0.34 + 0.35 * Math.sin(t * 14) * t; P.push(new THREE.Vector3(px, Math.max(site.y(px, pz), sdGap(px, pz) > 0 ? -1e3 : 0) + (i < 3 ? 0.3 - i * 0.12 : 0.035), pz)); }
    for (let q = 0; q < 3; q++) { const c = new THREE.TorusGeometry(0.056, 0.011, 5, 12).applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2 + 0.1 * q)).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y + 0.27 + q * 0.02, z)); wood.push(stratify(c, strata, { row: ROW.WOOD, amp: 0, erosion: 0, coord: () => 1.9 })); }
    const c = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 88, 0.012, 5); wood.push(stratify(c, strata, { row: ROW.WOOD, amp: 0, erosion: 0, coord: (p) => 1.8 + 0.1 * Math.sin(p.x * 40) })); }
  void VP;
}
/** The lines on the drawing stone, that light while he has rested here: ruled ones, and a few that were begun. */
export function boardLines(K, y) {
  const B = BOARD, dx = Math.sin(B.yaw), dz = Math.cos(B.yaw), c = Math.cos(-0.42), s = Math.sin(-0.42), P = (u, v) => [B.x + dz * u + dx * v * c, y + 1.02 - v * s + 0.062, B.z - dx * u + dz * v * c], col = [1, 0.74, 0.42];
  for (let i = -5; i <= 5; i++) { K.line(P(i * 0.19, -0.5), P(i * 0.045, 0.5), col, 0.008, { over: 0.01, off: 0 }); } for (const v of [-0.38, -0.12, 0.08, 0.23, 0.34, 0.42]) K.line(P(-1.0, v), P(1.0, v), col, 0.008, { over: 0.01, off: 0 });
  K.ring(P(0, 0.12), [dz, 0, -dx], [dx * c, -s, dz * c], 0.2, 0.2, col, 0.012, { a1: TAU5, n: 24 });
  K.path([P(-0.02, 0.3), P(-0.03, 0.12), P(0.03, -0.12), P(0.0, -0.32)], col, 0.014);
}
const TAU5 = 5.4;
