// What was left in the town, house by house: only things that were used, where they were last put down. Each open
// house has its work in it (a potter's, a loom, a bread oven, a wash-place, stores), one has a hearth and a low shelf.
// What he can look at closely says what it is and no more.

import * as THREE from 'three';
import { makeRng, clamp01, TAU } from '../../../core/math.js';
import { PLOTS, TOWER, yawAt, at } from './shape.js';
import { inPlot, quarter } from './build.js';
import { Blocks, wallRun } from './mason.js';
import { lookAt } from '../site.js';
import * as V from './voices.js';

const JAR = (r, h, lid) => [[r * 0.52, 0], [r * 0.88, h * 0.22], [r, h * 0.46], [r * 0.9, h * 0.66], [r * 0.5, h * 0.88], [r * 0.6, h], ...(lid ? [[r * 0.58, h * 1.05], [r * 0.18, h * 1.08], [r * 0.15, h * 1.17], [0, h * 1.17]] : [[r * 0.42, h * 0.97], [0, h * 0.8]])];
const BOWL = (r, h) => [[r * 0.4, 0], [r * 0.8, h * 0.45], [r, h], [r * 0.9, h], [r * 0.6, h * 0.45], [0, h * 0.3]];
const HEAP = (r, h) => [[r * 1.2, 0], [r * 0.95, h * 0.25], [r * 0.8, h * 0.6], [r * 0.45, h * 0.92], [0, h]];

const MODEL = { a: 112, r: 50.2 };
/** env, bins as build.js. Returns { looks: [{ id, p, title, text, r }] }. */
export function* things(env, bins, box) {
  const looks = [], rng = makeRng(8181);
  for (const P of PLOTS) {
    if (P.kind !== 'house') yield;
    const B = bins.small[quarter(P.a)], yaw = yawAt(P.a), y = P.y + 0.045, hw = P.w / 2, L = (lx, lz) => inPlot(P, lx, lz), r = makeRng(40 + P.i * 31);
    const bx = (lx, lz, hx, hz, y0, y1, o = {}) => { const [x, z] = L(lx, lz); B.box(x, z, hx, hz, yaw + (o.turn || 0), y + y0, y + y1, { h: 90 + P.i * 1.37 + y0, ch: 0.025, ...o }); };
    const tu = (lx, lz, y0, prof, n, o = {}) => { const [x, z] = L(lx, lz), big = prof.reduce((m, q) => Math.max(m, q[0]), 0); B.turned(x, z, y + y0, prof, big > 0.3 ? n : big > 0.17 ? Math.min(n, 9) : big > 0.07 ? 7 : 6, { h: 1 + r() * 9, hs: 2.2, k: 0.8, yaw: r() * 6, ...o }); };
    const solid = (lx, lz, hx, hz, h, o) => { const [x, z] = L(lx, lz); box({ x, z, hx, hz, yaw, y0: y - 1, y1: y + h, blocksCamera: false, walkable: h < 0.6, ...o }); };
    const look = (id, lx, lz, up, title, text, R = 1.5) => { const [x, z] = L(lx, lz); looks.push({ id, p: new THREE.Vector3(x, y + up, z), title, text, r: R }); };
    const shelf = (lx, w, h, d = 0.17) => { bx(lx, 0.02 + d, w, d, h, h + 0.07, { bottom: true, m: 0.2 }); for (const s of [-1, 1]) bx(lx + s * w * 0.72, 0.1, 0.05, 0.12, h - 0.2, h, { bottom: true }); };
    const hearth = (lx, lz) => {
      bx(lx, lz, 0.62, 0.5, -0.05, 0.07, { m: 0.4 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2; if (i === 7) continue; const [x, z] = L(lx + Math.cos(a) * 0.36, lz + Math.sin(a) * 0.32); B.box(x, z, 0.12, 0.075, yaw - a + Math.PI / 2, y + 0.06, y + 0.19 + r() * 0.04, { h: 90 + i * 0.6, ch: 0.025 }); }
      const [x, z] = L(lx, lz); const K = bins.dark, o = 7; for (let i = 0; i < o; i++) { const a = i / o * TAU, b = (i + 1) / o * TAU; K.quad([x, y + 0.085, z], [x, y + 0.085, z], [x + Math.cos(a) * 0.27, y + 0.08, z + Math.sin(a) * 0.27], [x + Math.cos(b) * 0.27, y + 0.08, z + Math.sin(b) * 0.27], [0, 1, 0], 0, 0, 0, 0); }
    };
    if (P.kind === 'house') {
      // by the door: a seat, or a jar or two, or nothing
      const dl = P.door, f = P.front, side = dl > 0 ? -1 : 1, k = r();
      if (k < 0.5 && P.k < 2) { const lx = dl + side * 1.35; bx(lx, f + 0.3, 0.62, 0.2, 0.3, 0.42, { bottom: true, m: 0.35 }); for (const s of [-1, 1]) bx(lx + s * 0.42, f + 0.3, 0.08, 0.16, -0.05, 0.31); solid(lx, f + 0.3, 0.62, 0.2, 0.42); }
      if (k > 0.3) { const n = r.int(1, 2); for (let i = 0; i < n; i++) { const R = r.range(0.17, 0.25), lx = -side * -1 * (0.95 + i * 0.5) * -1 + dl; if (Math.abs(lx) < hw + 0.2) tu(lx, f + 0.3 + i * 0.12, -0.01, JAR(R, R * 2.5, r() < 0.4), 10); } }
      continue;
    }
    const id = P.id;
    if (id === 'garden') {
      // beds edged with stone, a path between them, a jar for watering
      for (const sg of [-1, 1]) { const w = hw - 0.62, cx = sg * (w / 2 + 0.36), hx = w / 2 - 0.02; for (const cz of [0.95, 2.6]) { if (cz + 0.7 > P.d - 0.4) continue; bx(cx, cz, hx, 0.68, -0.05, 0.2, { ch: 0.05 }); bx(cx, cz, hx - 0.1, 0.56, 0.19, 0.215, { ch: 0, h: 44.6 }); for (let i = 0; i < 3; i++) bx(cx, cz - 0.36 + i * 0.36, hx - 0.14, 0.1, 0.2, 0.275, { ch: 0.05, h: 44.2 }); solid(cx, cz, hx, 0.68, 0.24); } }
      tu(0.05, 0.5, 0, JAR(0.2, 0.42), 10, { lean: 0.0 }); continue;
    }
    if (id === 'bench') {
      const w = hw - 0.7; for (const [i, s] of [-0.5, 0.5].entries()) bx(s * w, 0.62, w * 0.5 - 0.006, 0.26, 0.36, 0.5, { h: 92.2 + i, bottom: true, m: 0.3, ch: 0.05 }); bx(0, 0.24, w, 0.13, 0.36, 0.92, { h: 95, ch: 0.05 }); for (const s of [-0.9, -0.3, 0.3, 0.9]) bx(s * w, 0.62, 0.1, 0.2, -0.05, 0.37); solid(0, 0.5, w, 0.38, 0.5);
      // (two hollows worn in it, close together: shallow dishes of darker stone)
      for (const s of [0.2, 0.68]) tu(s, 0.64, 0.496, [[0.21, 0.006], [0.17, 0.004], [0, 0.002]], 14, { h: 93.4, k: 0.42, m: 0.9, sx: 1.15 });
      tu(-0.7, 0.62, 0.5, BOWL(0.11, 0.075), 12); look('bench', 0.4, 0.9, 0.8, 'The bench', 'A long bench with its back to the wall, and the whole town below it. Two hollows are worn in the seat, close together.', 1.7); continue;
    }
    if (id === 'jars') {
      bx(0, 0.5, hw - 0.62, 0.36, -0.05, 0.3, { h: 93, ch: 0.05 }); solid(0, 0.5, hw - 0.62, 0.42, 1.1); const n = 8, w = (hw - 0.95) * 2 / (n - 1);
      for (let i = 0; i < n; i++) { const lx = -hw + 0.95 + i * w, R = 0.25 + 0.02 * ((i * 3) % 3); tu(lx, 0.5, 0.295, [[0.29, 0], [0.27, 0.025], [0.2, 0.03], [0.17, 0.004]], 14, { h: 96, k: 0.6 }); if (i !== 5) tu(lx, 0.5, 0.31, JAR(R, 0.78 + 0.05 * (i % 2), true), 12, { h: 0.6 + i * 1.7, hs: 3 }); }
      bx(hw - 0.75, 2.5, 0.32, 0.5, -0.05, 0.42, { h: 91, ch: 0.05, m: 0.3 }); tu(hw - 0.75, 2.35, 0.42, BOWL(0.17, 0.1), 12); tu(hw - 0.72, 2.74, 0.42, BOWL(0.1, 0.08), 10); solid(hw - 0.75, 2.5, 0.32, 0.5, 0.42);
      look('jars', 0.35, 1.0, 0.9, 'The jars', 'Seven jars on a long stone, each in a ring worn to fit it. The eighth ring is empty, and worn as deep as the others.', 1.9); continue;
    }
    if (id === 'loom') {
      // two posts and a beam, the threads gone, the weights hanging or fallen in their row
      const lz = 1.0; for (const s of [-1, 1]) { bx(s * 1.15, lz, 0.09, 0.1, -0.05, 1.75, { h: 90 + s }); bx(s * 1.15, lz, 0.2, 0.32, -0.05, 0.12, { h: 95 }); } bx(0, lz, 1.4, 0.075, 1.6, 1.76, { bottom: true, h: 97 }); bx(0, lz, 1.2, 0.05, 0.95, 1.03, { bottom: true, h: 92 }); solid(0, lz, 1.35, 0.14, 1.7, { walkable: false });
      for (let i = 0; i < 12; i++) { const lx = -0.95 + i * 0.173, up = [2, 5, 6, 10].includes(i) ? 0 : 0.42 + (i % 3) * 0.02; if (up) { bx(lx, lz + 0.05, 0.006, 0.006, up + 0.12, 1.6, { ch: 0, h: 46 }); tu(lx, lz + 0.05, up, [[0.03, 0], [0.055, 0.02], [0.05, 0.1], [0.018, 0.15], [0, 0.152]], 8, { h: 3 + i }); } else tu(lx + r.range(-0.05, 0.05), lz + 0.16 + r() * 0.2, 0, [[0.03, 0], [0.055, 0.02], [0.05, 0.1], [0.018, 0.15], [0, 0.152]], 8, { h: 3 + i }); }
      bx(0.2, lz + 0.95, 0.34, 0.2, 0.28, 0.38, { bottom: true, m: 0.4, ch: 0.04 }); for (const s of [-1, 1]) bx(0.2 + s * 0.22, lz + 0.95, 0.07, 0.16, -0.05, 0.29); solid(0.2, lz + 0.95, 0.34, 0.2, 0.38);
      shelf(hw - 1.1, 0.55, 1.0); for (let i = 0; i < 3; i++) tu(hw - 1.4 + i * 0.3, 0.2, 1.07, [[0.09, 0], [0.1, 0.05], [0.09, 0.14], [0.05, 0.16], [0, 0.16]], 9); continue;
    }
    if (id === 'halved') {
      // a wall down the middle of it, of other stone than the house's; and the middle of the wall taken out again
      const f = P.d - 0.42, run = (z0, z1, up0, up1, sd) => { const p = L(0, z0), q = L(0, z1), c = L(0, (z0 + z1) / 2); bins.arch[quarter(P.a)].push(...wallRun(env.strata, { ax: p[0], az: p[1], bx: q[0], bz: q[1], th: 0.27, y0: y - 0.3, top: (t) => y + up0 + (up1 - up0) * t + 0.12 * Math.sin(t * 9 + sd), seg: 0.6, rowH: 0.36, seed: 700 + sd, h: 96.2 })); box({ x: c[0], z: c[1], hx: 0.14, hz: (z1 - z0) / 2, yaw, y0: y - 1, y1: y + 1.4, walkable: false, blocksCamera: false }); };
      run(0, 1.05, 2.0, 1.7, 1); run(2.5, f, 1.55, 1.45, 2); for (const [z, h0] of [[1.09, 1.5], [2.46, 1.3]]) bx(0, z, 0.15, 0.09, -0.05, h0, { h: 97.5, m: 0.6, ch: 0.075 }); bx(0, 1.78, 0.24, 0.6, -0.05, 0.055, { h: 95, m: 0.8, ch: 0.04 });
      // a hearth on each side of it: one used to the last; the other stopped with a slab, and a jar stood on the slab
      const s = P.door > 0 ? 1 : -1; hearth(-s * 1.75, 1.75); tu(-s * 1.75, 1.75, 0.17, JAR(0.19, 0.32), 12, { h: 45, k: 0.4 }); hearth(s * 1.95, 1.0); bx(s * 1.95, 1.0, 0.46, 0.42, 0.18, 0.27, { h: 92.4, ch: 0.04, bottom: true }); tu(s * 1.95, 0.98, 0.27, JAR(0.24, 0.62, true), 12, { h: 3, hs: 3 }); solid(s * 1.95, 1.0, 0.5, 0.46, 0.8, { walkable: false });
      for (const [a, b, q] of [[-0.95, 1.25, 0.2], [-0.95, 2.2, 0.21], [-1.75, 2.62, 0.2], [-2.45, 1.95, 0.17]]) bx(s * a, b, q, q * 1.05, -0.05, 0.14, { h: 91 + b, m: 0.5, ch: 0.05, turn: a * 0.7 + b });
      shelf(-s * 1.55, 0.8, 1.05); for (let i = 0; i < 4; i++) tu(-s * 1.55 - 0.5 + i * 0.33, 0.2, 1.12, i % 2 ? BOWL(0.12, 0.08) : JAR(0.1, 0.2), 9); shelf(s * 0.98, 0.4, 1.05); tu(s * 0.86, 0.2, 1.12, BOWL(0.12, 0.08), 9); tu(s * 1.14, 0.2, 1.12, BOWL(0.12, 0.08), 9);
      look('halved', 0, 1.78, 0.9, 'The wall', 'Somebody built a wall down the middle of this house, from the back to the front, and there is a hearth on each side of it. Later the middle of the wall was taken out again. The edges of the gap are worn round.', 1.5); continue;
    }
    if (id === 'store') {
      for (const [lx, lz, R] of [[-hw + 0.85, 0.6, 0.42], [-hw + 1.75, 0.55, 0.38], [-hw + 0.8, 1.6, 0.36], [hw - 0.85, 0.6, 0.44]]) { tu(lx, lz, -0.02, JAR(R, R * 2.7, r() < 0.6), 14, { hs: 3 }); const [x, z] = L(lx, lz); env.col.addCylinder({ x, z, r: R, y0: y - 1, y1: y + R * 2.6, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
      // one gone over, and broken where it fell
      { const [x, z] = L(hw - 1.5, 1.7); for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * 0.42; B.box(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.09 + r() * 0.1, 0.07 + r() * 0.06, r() * 3, y - 0.01, y + 0.035 + r() * 0.03, { h: 2 + r() * 5, ch: 0.012, tiltX: r.range(-0.2, 0.2), tiltZ: r.range(-0.2, 0.2) }); } }
      shelf(0.15, 0.8, 0.95); shelf(0.15, 0.8, 1.42); for (let i = 0; i < 5; i++) { tu(-0.5 + i * 0.32, 0.2, 1.02, i % 2 ? JAR(0.09, 0.2) : BOWL(0.12, 0.08), 10); if (i !== 1) tu(-0.48 + i * 0.32, 0.2, 1.49, i % 2 ? BOWL(0.11, 0.09) : JAR(0.08, 0.17), 10); } continue;
    }
    if (id === 'potter') {
      // the wheel: a heavy disc low down for the foot, a small one above it for the clay
      const wx = -0.6, wz = 1.7; tu(wx, wz, -0.02, [[0.16, 0], [0.12, 0.1], [0.09, 0.14]], 10, { h: 91 }); tu(wx, wz, 0.13, [[0.2, 0], [0.62, 0.005], [0.64, 0.04], [0.62, 0.1], [0.1, 0.11], [0.075, 0.13], [0.07, 0.5], [0.26, 0.52], [0.28, 0.56], [0.26, 0.6], [0, 0.605]], 20, { h: 93, hs: 1.6 }); tu(wx, wz, 0.735, HEAP(0.13, 0.12), 12, { h: 44.5, k: 0.6 }); { const [x, z] = L(wx, wz); env.col.addCylinder({ x, z, r: 0.6, y0: y - 1, y1: y + 0.7, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
      bx(wx, wz + 1.0, 0.42, 0.17, -0.05, 0.4, { h: 95, m: 0.4, ch: 0.05 }); solid(wx, wz + 1.0, 0.42, 0.17, 0.4);
      // the drying shelf: soft heaps, in a row
      shelf(0.9, 1.5, 0.86, 0.2); for (let i = 0; i < 7; i++) tu(-0.36 + i * 0.41, 0.22, 0.93, HEAP(0.13 - 0.012 * (i % 3), 0.075 + 0.02 * (i % 2)), 11, { h: 44.2 + i * 0.05, k: 0.55, sx: 1 + 0.12 * (i % 3) });
      // and the fired ones, stacked by the wall; the clay pit
      for (let i = 0; i < 4; i++) tu(hw - 0.72, 1.5 + (i % 2) * 0.42, (i >> 1) * 0.17, BOWL(0.2, 0.17), 12); for (let i = 0; i < 3; i++) tu(hw - 0.75, 2.5, i * 0.05, BOWL(0.17, 0.1), 12, { h: 4 + i }); bx(-hw + 0.85, 0.75, 0.42, 0.5, -0.05, 0.36, { ch: 0.05 }); bx(-hw + 0.85, 0.75, 0.3, 0.38, 0.35, 0.37, { ch: 0, h: 44.5, k: 0.5 }); solid(-hw + 0.85, 0.75, 0.42, 0.5, 0.36);
      look('potter', 0.9, 0.7, 0.9, 'The potter\u2019s shelf', 'Seven soft heaps in a row. They were pots, put up here to dry before they were fired. The water has made them clay again.', 1.8); continue;
    }
    if (id === 'home') {
      hearth(0.75, 2.0); const [hx, hz] = L(0.75, 2.0); void hx; void hz; tu(0.75, 2.0, 0.17, JAR(0.17, 0.3), 12, { h: 45, k: 0.4 });
      // a low table, bowls where they were set round it, and a flat stone to sit on at each: two large and one small
      bx(-0.95, 1.55, 0.52, 0.4, 0.26, 0.35, { h: 97, m: 0.4, ch: 0.04, bottom: true }); for (const s of [-1, 1]) bx(-0.95 + s * 0.36, 1.55, 0.08, 0.3, -0.05, 0.27); solid(-0.95, 1.55, 0.52, 0.4, 0.35);
      for (const [a, b, q] of [[-1.24, 1.55, 0.115], [-0.66, 1.62, 0.115], [-0.95, 1.33, 0.075]]) tu(a, b, 0.35, BOWL(q, q * 0.75), 12); bx(-1.8, 1.55, 0.2, 0.24, -0.05, 0.13, { h: 91, m: 0.5, ch: 0.05 }); bx(-0.1, 1.6, 0.2, 0.24, -0.05, 0.13, { h: 92, m: 0.5, ch: 0.05, turn: 0.2 }); bx(-0.95, 0.88, 0.15, 0.15, -0.05, 0.17, { h: 94.5, m: 0.5, ch: 0.04 });
      // the shelves: two for the house, and one low down
      shelf(1.75, 0.95, 1.05); shelf(1.75, 0.95, 1.5); for (let i = 0; i < 5; i++) { tu(1.0 + i * 0.37, 0.2, 1.12, i === 2 ? JAR(0.12, 0.27, true) : BOWL(0.13, 0.09), 11); if (i !== 3) tu(1.02 + i * 0.36, 0.2, 1.57, i % 2 ? JAR(0.1, 0.22) : JAR(0.12, 0.2, true), 11); }
      shelf(1.75, 0.8, 0.4, 0.13); for (let i = 0; i < 9; i++) { const k = i / 8, R = 0.026 + 0.022 * k; tu(1.1 + i * 0.162, 0.17, 0.47, i === 0 ? HEAP(0.026, 0.03) : i < 3 ? BOWL(R, R * 1.1) : JAR(R, R * (1.7 + 0.8 * k)), 9, { h: 1.2 + i * 2.1, lean: i < 5 ? (i % 2 ? 0.18 : -0.12) : 0 }); }
      // where the bed was: a raised place with a rim
      bx(-hw + 1.05, 0.62, 0.62, 0.44, -0.05, 0.26, { h: 93.3, ch: 0.05, m: 0.2 }); solid(-hw + 1.05, 0.62, 0.62, 0.44, 0.26);
      // the lines on the doorpost
      { const n = yaw + Math.PI / 2, f = P.d - 0.21, face = P.door + 0.72 + 0.1 - 0.143, hs = [0.6, 0.69, 0.75, 0.84, 0.9, 0.97, 1.02, 1.1, 1.17, 1.22, 1.3]; void n; for (const [i, h] of hs.entries()) { const w = 0.05 + 0.03 * (i % 3), c = -0.02 + 0.03 * ((i * 5) % 3 - 1), a = L(face, f + c - w), b = L(face, f + c + w), nx = -Math.cos(yaw), nz = Math.sin(yaw); bins.dark.quad([a[0], y + h, a[1]], [b[0], y + h + 0.004, b[1]], [b[0], y + h + 0.02, b[1]], [a[0], y + h + 0.018, a[1]], [nx, 0, nz], 0, 0, 0, 0); }
        look('doorpost', P.door + 0.6, f, 0.95, 'The doorpost', 'Eleven lines cut in the doorpost, one above another. The lowest is just over your knee. The highest is at your chest.', 1.05); }
      look('pots', 1.75, 0.55, 0.6, 'The row of pots', 'Nine pots on the lowest shelf, each smaller than a cup. The first is hardly a pot. The last would hold water.', 1.45); continue;
    }
    if (id === 'bath') {
      // a tank with steps down into it, still full; three spouts over it, a drain, a row of flat stones
      const w = hw - 0.75; for (const [lx, lz, hx, hz] of [[0, 0.22, w, 0.16], [0, 2.02, w, 0.16], [-w + 0.14, 1.12, 0.14, 0.75], [w - 0.14, 1.12, 0.14, 0.75]]) bx(lx, lz, hx, hz, -0.05, 0.5, { ch: 0.06, m: lz > 2 ? 0.5 : 0.1 }); bx(0, 1.12, w - 0.2, 0.76, -0.05, 0.02, { ch: 0, h: 96, k: 0.5 }); bx(-w + 0.5, 1.12, 0.24, 0.74, 0, 0.24, { ch: 0.04, m: 0.3 });
      solid(0, 0.2, w, 0.18, 0.5); solid(0, 2.02, w, 0.18, 0.5); solid(-w + 0.14, 1.12, 0.16, 0.9, 0.5); solid(w - 0.14, 1.12, 0.16, 0.9, 0.5);
      for (const s of [-1, 0, 1]) { bx(s * 0.95, 0.16, 0.1, 0.2, 0.86, 0.95, { bottom: true, h: 95 }); bx(s * 0.95, 0.03, 0.2, 0.06, 0.7, 1.12, { h: 97 }); } this_water(bins, L, -w + 0.28, w - 0.28, 0.38, 1.86, y + 0.4);
      for (let i = 0; i < 3; i++) bx(-1.2 + i * 1.2, 2.75, 0.34, 0.26, -0.05, 0.1, { h: 92 + i, m: 0.5, ch: 0.05, turn: 0.06 * (i - 1) }); tu(w - 0.3, 2.02, 0.5, BOWL(0.12, 0.09), 11); tu(w - 0.72, 2.0, 0.5, [[0.07, 0], [0.09, 0.03], [0.06, 0.07], [0, 0.075]], 9, { sx: 1.4 }); continue;
    }
    if (id === 'bake') {
      // the oven: a dome of clay on a block, its mouth black; the table; the stone for grinding
      const ox = -0.9, oz = 0.95; bx(ox, oz, 0.95, 0.85, -0.05, 0.62, { h: 91, ch: 0.06 }); tu(ox, oz - 0.02, 0.6, [[0.86, 0], [0.88, 0.16], [0.8, 0.42], [0.6, 0.64], [0.3, 0.76], [0.14, 0.78], [0.13, 0.86], [0.1, 0.86], [0.09, 0.78]], 18, { h: 3.3, hs: 1.2, yaw: 0 }); solid(ox, oz, 0.95, 0.85, 1.4, { walkable: false });
      { const K = bins.dark, z = oz + 0.84, W = 0.27, q = (u, v) => { const [x, zz] = L(ox + u, z + 0.02 - 0.0); return [x, y + v, zz]; }; const nn = [Math.sin(yaw), 0, Math.cos(yaw)]; K.quad(q(-W, 0.63), q(W, 0.63), q(W, 0.83), q(-W, 0.83), nn, 0, 0, 0, 0); K.quad(q(-W, 0.83), q(W, 0.83), q(W * 0.5, 0.98), q(-W * 0.5, 0.98), nn, 0, 0, 0, 0); }
      for (const s of [-1, 1]) bx(ox + s * 0.34, oz + 0.82, 0.08, 0.12, 0.6, 0.9, { h: 96, ch: 0.03 }); bx(ox, oz + 0.82, 0.3, 0.12, 0.96, 1.1, { h: 97, ch: 0.05, bottom: true });
      bx(ox, oz + 1.35, 0.42, 0.3, -0.05, 0.05, { h: 98.5, m: 0.8, ch: 0.04 }); tu(ox, oz + 1.32, 0.045, [[0.24, 0.008], [0.2, 0.004], [0, 0.002]], 12, { h: 99, k: 0.4, m: 0.9, sx: 1.2 });
      bx(1.4, 0.75, 0.75, 0.4, 0.5, 0.62, { h: 94, m: 0.4, ch: 0.04, bottom: true }); for (const s of [-1, 1]) bx(1.4 + s * 0.52, 0.75, 0.1, 0.3, -0.05, 0.51); solid(1.4, 0.75, 0.75, 0.4, 0.62, { walkable: false }); tu(1.15, 0.72, 0.62, [[0.2, 0], [0.24, 0.03], [0.24, 0.07], [0.2, 0.08], [0.05, 0.05], [0, 0.05]], 14, { h: 95 }); for (let i = 0; i < 3; i++) tu(1.62 + i * 0.16, 0.62 + (i % 2) * 0.2, 0.62, BOWL(0.09, 0.06), 10);
      bx(1.5, 2.4, 0.26, 0.4, -0.05, 0.24, { h: 97, m: 0.5, ch: 0.05, tiltZ: -0.12 }); tu(1.5, 2.36, 0.26, [[0.05, 0], [0.07, 0.03], [0.05, 0.07], [0, 0.075]], 9, { sx: 3 }); solid(1.5, 2.4, 0.26, 0.4, 0.28);
      { const [sx, sz] = L(ox, oz + 1.33); looks.feet = { x: sx, z: sz, y }; } look('oven', ox, oz + 1.0, 0.9, 'The oven', 'The mouth of the oven is black inside. The stone in front of it has a dip worn in it, the width of two feet side by side.', 1.6); continue;
    }
    void clamp01; void rng;
  }
  yield;
  // the little town: on the far rim, past the works, where no road goes
  { const [x, z] = at(MODEL.a, MODEL.r), Y = env.ground(x, z), yaw = yawAt(MODEL.a), c = Math.cos(yaw), s = Math.sin(yaw), B = bins.small[3], b = (lx, lz, hx, hz, y0, y1, o = {}) => B.box(x + lx * c + lz * s, z - lx * s + lz * c, hx, hz, yaw, Y + y0, Y + y1, { h: 92.6 + y0 * 3, ch: 0.02, m: 0.25, ...o });
    for (let i = 0; i < 5; i++) { const R = 0.95 - i * 0.16, w = 0.082, top = 0.62 - i * 0.105; for (const q of [-1, 1]) { b(q * (R - w), 0, w, R, -0.4, top); b(0, q * (R - w), R - 2 * w, w, -0.4, top); } } b(0, 0, 0.16, 0.16, -0.4, 0.08, { h: 98 });
    for (const [i, u] of [-0.62, -0.38, -0.05, 0.22, 0.55, -0.45, 0.1, 0.4].entries()) { const k = i < 5 ? 0 : 1; b(u * (1 - k * 0.2), 0.79 - k * 0.16 - 0.16, 0.05, 0.04, 0.4 - k * 0.1, 0.6 - k * 0.105, { h: 91 + i }); }
    B.turned(x + 0.3 * c + 0.3 * s, z - 0.3 * s + 0.3 * c, Y + 0.2, [[0.045, 0], [0.04, 0.42], [0.055, 0.44], [0, 0.5]], 7, { h: 1.2 }); box({ x, z, hx: 0.97, hz: 0.97, yaw, y0: Y - 1, y1: Y + 0.6, blocksCamera: false }); looks.push({ id: 'model', p: new THREE.Vector3(x, Y + 0.8, z), r: 2.1, title: 'The little town', text: 'A town he could step over, cut out of one stone: four steps, and a round floor at the bottom. Its tower is a peg, and turns in its hole. Everything on it is worn with handling.' }); }
  // the tower's head: a clay bell on a beam, a stool
  { const B = bins.small[2], T = TOWER; env.col.addCylinder({ x: T.x, z: T.z, r: 0.34, y0: T.top + 1.25, y1: T.top + 2.3, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); B.box(T.x, T.z, 1.9, 0.09, 0.4, T.top + 2.2, T.top + 2.38, { h: 93, bottom: true }); B.turned(T.x, T.z, T.top + 1.32, [[0.36, 0], [0.335, 0.06], [0.28, 0.32], [0.23, 0.56], [0.12, 0.68], [0.05, 0.7], [0.045, 0.9], [0, 0.9]], 16, { h: 1.0, hs: 2 }); B.turned(T.x, T.z, T.top + 1.32, [[0.3, 0.0], [0.25, 0.3], [0.1, 0.6], [0, 0.62]], 12, { h: 46, k: 0.3 }); B.turned(T.x, T.z, T.top + 1.2, [[0, 0], [0.06, 0.02], [0.06, 0.1], [0.015, 0.14], [0.012, 0.6]], 8, { h: 95 }); { const x = T.x - 1.35, z = T.z + 0.7; B.box(x, z, 0.24, 0.2, 0.5, T.top, T.top + 0.4, { h: 95, m: 0.5, ch: 0.05 }); B.turned(x + 0.5, z + 0.35, T.top, BOWL(0.1, 0.075), 10, { h: 2 }); } }
  return { looks };
}
/** Still water in a tank: goes in its own small sheet (Things.pools). */
function this_water(bins, L, x0, x1, z0, z1, y) { (bins.pools = bins.pools || []).push([L(x0, z0), L(x1, z0), L(x1, z1), L(x0, z1), y]); }

// ------------------------------------------------------------------ jars that came up off their shelves, shut, and float
const FLOATS = [[-112, 33], [-88, 30.5], [-70, 40.2], [-140, 40], [-30, 33.6], [-52, 24.6], [-150, 23.5], [110, 41], [30, 39]];
export class Floats {
  constructor(site, group, mat, ground) {
    const B = new Blocks(); B.turned(0, 0, -0.22, JAR(0.2, 0.5, true), 9, { h: 0.6, hs: 3 }); const m = this.mesh = new THREE.InstancedMesh(B.build(), mat, FLOATS.length); m.name = 'low-town-floats'; m.castShadow = true; m.frustumCulled = false; group.add(m);
    this.at = FLOATS.map(([a, r], i) => { const [x, z] = at(a, r); return { x, z, g: ground(x, z), a: i * 2.1, s: 0.8 + 0.13 * (i % 4), low: false }; }); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this.still = false; void site;
  }
  update(time, level) {
    if (this.still) return; let all = true;
    for (let i = 0; i < this.at.length; i++) {
      const f = this.at[i], floor = f.g + 0.17 * f.s, on = level - 0.02 > floor; if (on) all = false;
      const k = on ? 1 : 0, dx = Math.sin(time * 0.11 + f.a) * 0.5, dz = Math.cos(time * 0.09 + f.a * 1.7) * 0.5; if (on) { f.dx = dx; f.dz = dz; }
      this._e.set(on ? 0.18 + 0.07 * Math.sin(time * 1.1 + f.a) : 1.42, f.a + (on ? time * 0.03 : 0), on ? 0.08 * Math.sin(time * 0.83 + f.a * 2) : 0.1); this._q.setFromEuler(this._e); this._s.setScalar(f.s);
      this._p.set(f.x + (f.dx || 0), on ? level - 0.02 + 0.025 * Math.sin(time * 1.3 + f.a) : f.g + 0.2 * f.s, f.z + (f.dz || 0)); void k; this._m.compose(this._p, this._q, this._s); this.mesh.setMatrixAt(i, this._m);
    }
    this.mesh.instanceMatrix.needsUpdate = true; if (all) this.still = true;
  }
}

/** The looks, and the bell in the tower's head. answer(): what is down in the court hears it. */
export function registerThings(site, I, game, looks, answer) {
  for (const l of looks) I.add({ id: 'low-town-' + l.id, position: l.p, radius: l.r, prompt: lookAt(l.title), onInteract: () => site.toast(l.title, l.text, 7) });
  const T = TOWER, p = new THREE.Vector3(T.x, T.top + 1.3, T.z); let n = 0;
  I.add({ id: 'low-town-bell', position: p, radius: 1.7, prompt: 'Strike the bell', onInteract: () => game.controller.startInteract(p, 0.8, () => {
    V.bell(game.sound, p); if (game.rings) game.rings.spawn(new THREE.Vector3(T.x, T.top + 0.05, T.z), new THREE.Vector3(0, 1, 0), 2.2); if (!n++) site.toast('The bell', 'A clay bell, for calling down to the gate. From here they could see the gate, and the gutter all the way round, and read the water against the marks on the tower.', 8); if (answer) answer();
  }) });
}
