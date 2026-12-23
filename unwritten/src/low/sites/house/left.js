// What was put down in the Way-House by people who meant to pick it up again: each thing where its work was being done,
// and the work part way. A game on the bench, a staff half shaped and its shavings, a sandal being mended, a ball of
// cord run off the end of a bench, the rake for the ash. And the pale rings on the shelf where jars had stood.

import * as THREE from 'three';
import { TAU, makeRng } from '../../../core/math.js';
import { C, FY, BENCH, HEARTH, GAPS, polar } from './plan.js';
import { Ware, CLAY, lathe, box, stick, JARS_PROF, glazed } from './ware.js';

const TOP = FY + BENCH.h - 0.012, R = (BENCH.r0 + BENCH.r1) / 2;
/** Where the game lies: house.js lets him look at it. */
export const GAME = (() => { const [x, z] = polar(3.69, R); return { x, y: TOP, z }; })();

export function* leftThere(w) {
  const r = makeRng(8700), cyl = (ra, h, n = 10, rb = ra) => new THREE.CylinderGeometry(ra, rb, h, n), ball = (s, n = 7) => new THREE.SphereGeometry(s, n, Math.max(4, n - 2));
  const at = (a, rr, y, u = 0) => { const [x, z] = polar(a, rr); return [x - Math.sin(a) * u, y, z + Math.cos(a) * u]; };
  // a game: two rows of hollows in a slab of clay, and pebbles in some of them; one lies beside the board
  { const a = 3.69, yaw = Math.PI / 2 - a + 0.12, c = Math.cos(yaw), s = Math.sin(yaw), q = (u, v, y) => [GAME.x + u * c + v * s, y, GAME.z - u * s + v * c], N = [[3, 1, 0, 2, 4], [0, 2, 1, 0, 3]];
    w.add(box(0.36, 0.026, 0.17), q(0, 0, TOP + 0.013), yaw, 1, (p, n, k) => { k.copy(CLAY.terra); if (Math.abs(p.x) > 0.175 || Math.abs(p.z) > 0.08) k.lerp(CLAY.bone, 0.35); }, 0.3);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.066, v = (j - 0.5) * 0.078; w.add(new THREE.TorusGeometry(0.025, 0.005, 4, 12), q(u, v, TOP + 0.027), [Math.PI / 2, yaw, 0], 1, CLAY.rose); w.add(cyl(0.023, 0.002, 10), q(u, v, TOP + 0.0275), 0, 1, CLAY.dark);
      for (let m = 0; m < N[j][i]; m++) { const e = m * 2.2 + i, d = N[j][i] > 1 ? 0.011 : 0; w.add(ball(0.0085, 6), q(u + Math.cos(e) * d, v + Math.sin(e) * d, TOP + 0.034), e, [1, 0.75, 1.1], (m + i + j) % 3 ? CLAY.bone : CLAY.deep); } }
    w.add(ball(0.0095, 6), q(0.235, 0.05, TOP + 0.007), 0, [1, 0.75, 1], CLAY.bone); }
  yield;
  // a staff part shaped, against the bench by the rack it was for: its bark half off, the blade beside it, the shavings
  { const a = 1.845, f = at(a, 2.33, FY + 0.02), t = at(1.87, 2.83, FY + 1.28), m = f.map((v, i) => v + (t[i] - v) * 0.45); stick(w, f, m, 0.029, 0.027, CLAY.umber, 8); stick(w, m, t, 0.022, 0.02, CLAY.cream, 8);
    { const p = at(1.77, 2.72, TOP + 0.006); w.add(box(0.11, 0.011, 0.028), p, 0.7, 1, CLAY.dark); w.add(box(0.05, 0.02, 0.022), [p[0] - 0.06, p[1] + 0.003, p[2] + 0.05], 0.7, 1, CLAY.wood); }
    for (let i = 0; i < 22; i++) { const p = at(1.82 + r.range(-0.15, 0.12), 2.3 + r.range(-0.22, 0.13), FY + 0.012 + r() * 0.012); w.add(new THREE.TorusGeometry(r.range(0.014, 0.028), 0.0035, 3, 7, r.range(2.2, 5)), p, [r.range(1, 2.1), r() * TAU, 0], [1, 1, 2.6], i % 4 ? CLAY.cream : CLAY.sand); } }
  yield;
  // a sandal mended and one still to do, by the seats that look to the Rows
  { const sole = (p, yaw, k) => { w.add(cyl(0.052, 0.014, 14), p, yaw, [0.86, 1, 1.25 * 1], CLAY.sand); const f = 0.1, c = Math.cos(yaw), s = Math.sin(yaw); w.add(cyl(0.045, 0.014, 14), [p[0] - s * f, p[1], p[2] - c * f], yaw, [0.8, 1, 1.2], CLAY.sand); w.add(box(0.07, 0.013, 0.12), [p[0] - s * f / 2, p[1], p[2] - c * f / 2], yaw, 1, CLAY.sand);
      if (k) { w.add(new THREE.TorusGeometry(0.045, 0.0055, 4, 10, Math.PI), [p[0] + s * 0.015, p[1] + 0.004, p[2] + c * 0.015], yaw, 1, CLAY.umber); w.add(new THREE.TorusGeometry(0.04, 0.0055, 4, 10, Math.PI), [p[0] - s * 0.1, p[1] + 0.004, p[2] - c * 0.1], yaw, 1, CLAY.umber); } else { stick(w, [p[0], p[1] + 0.008, p[2]], [p[0] + 0.1, FY + 0.006, p[2] + 0.12], 0.005, 0.004, CLAY.umber, 4); w.add(new THREE.TorusGeometry(0.03, 0.004, 4, 9, 4.4), [p[0] + 0.12, FY + 0.008, p[2] + 0.14], [Math.PI / 2, 0, 0], 1, CLAY.umber); } };
    sole(at(2.6, 2.42, FY + 0.012), 0.9, true); sole(at(2.52, 2.34, FY + 0.012), 1.5, false); }
  // a ball of cord on the bench's end, and the end of it over the edge and along the floor
  { const p = at(-1.13, 2.78, TOP + 0.05); w.add(ball(0.052, 12), p, 0, 1, CLAY.sand, 0.5); for (let i = 0; i < 6; i++) w.add(new THREE.TorusGeometry(0.052, 0.0042, 4, 16), p, [i * 0.62, i * 1.3, 0], 1, i % 2 ? CLAY.umber : CLAY.ochre);
    let q = [p[0], TOP + 0.004, p[2]]; for (const [a, rr, y] of [[-1.155, 2.72, TOP + 0.003], [-1.19, 2.7, FY + 0.34], [-1.205, 2.69, FY + 0.01], [-1.27, 2.62, FY + 0.006], [-1.31, 2.48, FY + 0.006], [-1.26, 2.36, FY + 0.006]]) { const n = at(a, rr, y); stick(w, q, n, 0.0042, 0.0042, CLAY.umber, 4); q = n; } }
  yield;
  // a mat folded where someone liked it, a bowl with its spoon, a cup and the ring another left
  w.add(box(0.34, 0.022, 0.3), at(-0.7, R, TOP - 0.04), Math.PI / 2 + 0.7, 1, (p, n, k) => { const s = Math.floor((p.x + 0.17) / 0.034); k.copy(s % 5 === 1 ? CLAY.teal : s % 2 ? CLAY.ochre : CLAY.sand); }, 0.25); w.add(box(0.33, 0.02, 0.15), at(-0.7, R + 0.06, TOP - 0.02), Math.PI / 2 + 0.7, 1, (p, n, k) => { const s = Math.floor((p.x + 0.17) / 0.034); k.copy(s % 5 === 1 ? CLAY.teal : s % 2 ? CLAY.ochre : CLAY.sand); }, 0.25);
  { const p = at(1.545, 2.84, TOP); w.add(lathe(JARS_PROF.bowl, 18), p, 0, 0.95, glazed(CLAY.cream, CLAY.teal, 0.07, { from: 0.75 })); stick(w, [p[0] - 0.05, p[1] + 0.03, p[2]], [p[0] + 0.13, p[1] + 0.085, p[2] + 0.03], 0.0075, 0.006, CLAY.wood, 5); w.add(ball(0.018), [p[0] - 0.055, p[1] + 0.03, p[2]], 0, [1.3, 0.45, 1], CLAY.wood); }
  w.add(lathe(JARS_PROF.cup, 16), at(0.47, 2.74, TOP), 1, 1.15, glazed(CLAY.rose, CLAY.deep, 0.08)); w.add(new THREE.TorusGeometry(0.043, 0.0035, 3, 20), at(0.5, 2.9, TOP + 0.001), [Math.PI / 2, 0, 0], [1, 1, 0.3], CLAY.umber);
  // the rake for the ash, set down along the kerb; and a small pot at the edge of the heat
  { const p = at(-0.55, 1.42, FY + 0.03), q = at(0.1, 1.52, FY + 0.035); stick(w, p, q, 0.013, 0.011, CLAY.wood, 6); w.add(box(0.2, 0.05, 0.016), p, 0.4, 1, CLAY.terra); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.034; w.add(box(0.012, 0.045, 0.014), [p[0] + Math.cos(0.4) * u, FY + 0.018, p[2] - Math.sin(0.4) * u + 0.018], 0.4, 1, CLAY.terra); }
    const o = at(0.62, 1.17, FY + HEARTH.h + 0.004); w.add(lathe(JARS_PROF.squat, 18), o, 0.6, 0.42, (c0, n, k) => { k.copy(CLAY.terra).lerp(CLAY.dark, 0.75 * Math.max(0, 1 - c0.y / 0.24)); if (c0.x * n.x + c0.z * n.z < -0.01) k.copy(CLAY.dark); }); }
  yield;
  // the shelf: pale rings in the dust where jars had stood, a comb, and a jar's foot kept for the glaze on it
  { const o = polar(GAPS.shelf, 8.65), a = GAPS.shelf, on = (u, d, h) => [o[0] - Math.sin(a) * u + Math.cos(a) * d, FY + h, o[1] + Math.cos(a) * u + Math.sin(a) * d];
    for (const [u, d, h, s] of [[0.27, -0.1, 0.462, 0.105], [-0.3, 0.3, 0.862, 0.052], [0.34, 0.28, 0.862, 0.075]]) { w.add(new THREE.CylinderGeometry(s, s, 0.002, 20), on(u, d, h), 0, 1, CLAY.bone); w.add(new THREE.TorusGeometry(s, 0.003, 3, 22), on(u, d, h), [Math.PI / 2, 0, 0], [1, 1, 0.4], CLAY.umber); }
    const p = on(0.3, -0.22, 0.462); w.add(box(0.075, 0.007, 0.018), p, 0.5, 1, CLAY.bone); for (let i = 0; i < 8; i++) w.add(box(0.004, 0.006, 0.034), [p[0] + Math.cos(0.5) * (i - 3.5) * 0.009 + 0.011, p[1], p[2] - Math.sin(0.5) * (i - 3.5) * 0.009 + 0.021], 0.5, 1, CLAY.bone);
    w.add(lathe([[0, 0], [0.075, 0], [0.105, 0.035], [0.112, 0.06], [0.1, 0.05], [0.07, 0.012], [0, 0.01]], 18), on(-0.86, 0.3, 0.862), 0, 1, (c0, n, k) => k.copy(c0.y > 0.03 ? CLAY.teal : CLAY.ochre)); }
  // by the water: a dipper, hung on the store jar's shoulder
  { const [x, z] = polar(GAPS.water, 8.35); w.add(lathe([[0, 0], [0.04, 0.003], [0.058, 0.03], [0.06, 0.055], [0.053, 0.055], [0.05, 0.03], [0, 0.012]], 14), [x, FY + 0.0, z], 0, 1, CLAY.ochre); stick(w, [x + 0.055, FY + 0.045, z], [x + 0.32, FY + 0.03, z + 0.1], 0.009, 0.007, CLAY.wood, 5); }
}
/** His own mark, after the last of theirs: u metres along the wall. Fresh cut, so it is pale. */
export function hisMark(u) {
  const w = new Ware(), a = GAPS.wall, [x, z] = polar(a, 9.35), d = -0.183, h = FY + 1.55 - 8 * 0.145, at = (uu, y) => [x - Math.sin(a) * uu + Math.cos(a) * d, y, z + Math.cos(a) * uu + Math.sin(a) * d];
  w.add(box(0.13, 0.015, 0.012), at(u + 0.075, h), Math.PI / 2 - a, 1, CLAY.bone); w.add(box(0.011, 0.046, 0.013), at(u + 0.105, h), Math.PI / 2 - a, 1, CLAY.bone); return w.geometry();
}
void C;
