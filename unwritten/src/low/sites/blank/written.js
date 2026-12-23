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
import { BOARD, PATCH, WAY } from './plan.js';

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
  arch.push(mergeSed(kerb)); yield;
  site.mesh(mergeSed(arch), mats.arch, { name: 'blank-stone' }); site.mesh(mergeSed(wood), mats.wood, { name: 'blank-wood' });
  return y;
}
/** The lines on the drawing stone, that light while he has rested here: ruled ones, and a few that were begun. */
export function boardLines(K, y) {
  const B = BOARD, dx = Math.sin(B.yaw), dz = Math.cos(B.yaw), c = Math.cos(-0.42), s = Math.sin(-0.42), P = (u, v) => [B.x + dz * u + dx * v * c, y + 1.02 - v * s + 0.062, B.z - dx * u + dz * v * c], col = [1, 0.74, 0.42];
  for (let i = -5; i <= 5; i++) { K.line(P(i * 0.19, -0.5), P(i * 0.045, 0.5), col, 0.008, { over: 0.01, off: 0 }); } for (const v of [-0.38, -0.12, 0.08, 0.23, 0.34, 0.42]) K.line(P(-1.0, v), P(1.0, v), col, 0.008, { over: 0.01, off: 0 });
  K.ring(P(0, 0.12), [dz, 0, -dx], [dx * c, -s, dz * c], 0.2, 0.2, col, 0.012, { a1: TAU5, n: 24 });
  K.path([P(-0.02, 0.3), P(-0.03, 0.12), P(0.03, -0.12), P(0.0, -0.32)], col, 0.014);
}
const TAU5 = 5.4;
