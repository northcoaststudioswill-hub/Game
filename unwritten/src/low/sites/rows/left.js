// What was put down in the rows and not picked up again, by whoever kept them. All of it is for some one piece of work:
// a jar being mended, a line being set, a level found, an aisle half swept; and things for the ones who did it: a mat
// to kneel on at the head of every row, cups on a bench. Painted clay and wood, one mesh.

import * as THREE from 'three';
import { TAU, makeRng } from '../../../core/math.js';
import { ROWS, LANE, BENCHES, MENDED, PLACES, polar, jarAt } from './field.js';
import { postAt } from './stone.js';
import { Ware, CLAY, lathe, box, stick, glazed, JARS_PROF } from '../house/ware.js';

const STRAW = new THREE.Color('#c9a765'), ROPE = new THREE.Color('#8a6a45'), PALE = new THREE.Color('#e4d6b6');
export function* leftThere(site, J, C) {
  const w = new Ware(), r = makeRng(6061), Y = (x, z) => site.y(x, z), at = (row, k, v, u = 0) => { const R = ROWS[row], a = R.a0 + k * R.da + u / R.R, p = polar(R.R - v, a); p.a = a; return p; };
  const cord = (pts, rad, col, n = 24) => w.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, rad, 5), [0, 0, 0], 0, 1, col);
  const loop = (x, y, z, R, rad, col, tilt = 0) => w.add(new THREE.TorusGeometry(R, rad, 5, 26), [x, y, z], [Math.PI / 2 + tilt, 0, 0], 1, col);
  const mat = (x, z, yaw, hx, hz, col) => { const g = new THREE.BoxGeometry(hx * 2, 0.028, hz * 2, 12, 1, 7), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i) / hx, b = q.getZ(i) / hz, d = Math.min((Math.abs(a) - 0.42) ** 2 * 6, 0.6) + b * b; q.setY(i, q.getY(i) - (q.getY(i) > 0 ? 0.012 * Math.exp(-d * 4) : 0)); q.setX(i, q.getX(i) + 0.012 * Math.sin(b * 9)); } g.computeVertexNormals(); w.add(g, [x, Y(x, z) + 0.02, z], yaw, 1, (p, n, c) => { c.copy(col).multiplyScalar(0.8 + 0.3 * ((Math.floor((p.x + hx) / 0.045) + Math.floor((p.z + hz) / 0.045)) & 1)); if (Math.abs(Math.abs(p.z) - hz * 0.82) < 0.02) c.copy(CLAY.terra); }); };

  // ---- a mat to kneel on, before the first jar of every row
  for (const R of ROWS) { const p = at(R.i, 0, 0.98, r.range(-0.12, 0.1)); mat(p.x, p.z, -p.a + Math.PI / 2 + r.range(-0.2, 0.2), 0.36, 0.23, STRAW); } yield;

  // ---- the jar that was being mended: bound round while the clay took, the cord twisted up with a peg; and beside it what it was done with
  {
    const j = jarAt(MENDED.row, MENDED.k), i = j.id, H = J.h[i], g = J.A[i * 4 + 1], x = J.x[i], y = J.y[i], z = J.z[i]; for (const [v, R] of [[0.5, 0.476], [0.515, 0.478], [0.66, 0.482], [0.675, 0.476], [0.83, 0.335], [0.843, 0.312]]) loop(x, y + H * v, z, R * g + 0.017, 0.009, ROPE, 0.012 * Math.sin(v * 50));
    const fa = Math.atan2(601 - x, 71 - z) + 0.95, R2 = 0.49 * g + 0.035; for (const v of [0.508, 0.668]) { const c = [x + Math.sin(fa) * R2, y + H * v, z + Math.cos(fa) * R2]; w.add(new THREE.CylinderGeometry(0.013, 0.016, 0.24, 6), c, [0.3, fa, 0.6], 1, CLAY.wood); w.add(new THREE.SphereGeometry(0.026, 6, 5), c, 0, 1, ROPE); }
    const s = at(MENDED.row, MENDED.k, 1.35, 1.15), sy = Y(s.x, s.z);                                          // a stool, three-legged
    w.add(lathe([[0, 0.40], [0.13, 0.405], [0.19, 0.42], [0.195, 0.44], [0.18, 0.455], [0.1, 0.44], [0, 0.437]], 18), [s.x, sy, s.z], 0, 1, CLAY.wood); for (let q = 0; q < 3; q++) { const a = q / 3 * TAU + 0.4; stick(w, [s.x + Math.cos(a) * 0.2, sy - 0.03, s.z + Math.sin(a) * 0.2], [s.x + Math.cos(a) * 0.1, sy + 0.42, s.z + Math.sin(a) * 0.1], 0.02, 0.026, CLAY.umber, 6); }
    C.addCylinder({ x: s.x, z: s.z, r: 0.22, y0: sy - 1, y1: sy + 0.44, climbable: false, blocksCamera: false, tag: 'rows' });
    const b = at(MENDED.row, MENDED.k, 0.95, 0.62), by = Y(b.x, b.z); w.add(lathe(JARS_PROF.bowl, 18), [b.x, by, b.z], 0, 1.5, CLAY.terra); w.add(new THREE.SphereGeometry(0.1, 12, 7, 0, TAU, 0, 1.4), [b.x, by + 0.02, b.z], 0, [1, 0.6, 1], PALE); w.add(box(0.05, 0.012, 0.15), [b.x + 0.05, by + 0.085, b.z], [0.3, 0.8, 0.2], 1, CLAY.wood);   // pale clay, thumbed; the rib still in it
    const f = at(MENDED.row, MENDED.k, 1.7, 0.45), fy = Y(f.x, f.z); w.add(lathe(JARS_PROF.squat, 18), [f.x, fy, f.z], 0, 0.9, glazed(CLAY.ochre, CLAY.teal, 0.375, { band: 0.5 })); for (let q = 0; q < 5; q++) loop(b.x + 0.38 - 0.006 * q, by + 0.012 + q * 0.014, b.z + 0.22, 0.09 + 0.012 * (q % 3), 0.008, ROPE);
    for (let q = 0; q < 6; q++) w.add(new THREE.SphereGeometry(0.018 + 0.012 * r(), 6, 4), [b.x + r.range(-0.35, 0.25), by + 0.008, b.z + r.range(-0.3, 0.35)], r() * 3, [1, 0.45, 1], PALE);
  }
  yield;

  // ---- lids, a few, stood against the blocks they belong to
  const lid = (x, y, z, turn, s, k) => w.add(lathe([[0, 0.045], [0.03, 0.05], [0.034, 0.075], [0.02, 0.09], [0.045, 0.045], [0.12, 0.034], [0.205, 0.012], [0.215, 0], [0.19, -0.012], [0, 0.012]], 20), [x, y, z], turn, s, (p, n, c) => { c.copy(k % 3 ? CLAY.terra : CLAY.ochre); const q = Math.hypot(p.x, p.z); if (q > 0.13 && q < 0.16) c.copy(CLAY.bone); });
  let k = 0; for (const p of PLACES) { if (p.fault || r() > 0.034 || p.k < 2) continue; const q = at(p.row, p.k, 0.72, r.range(-0.4, 0.4)), y = Y(q.x, q.z), up = r() < 0.7; if (up) lid(q.x, y + 0.17, q.z, [1.15, Math.PI / 2 - q.a + Math.PI, 0], 1, k++); else lid(q.x - 0, y + 0.02, q.z, [0, r() * 6, 0], 1, k++); if (k > 15) break; } yield;
  // ---- chips of tile let in under a block where it had sunk, to bring it level
  k = 0; for (const p of PLACES) { if (r() > 0.09) continue; const u = r() < 0.5 ? -1 : 1, q = at(p.row, p.k, 0.6, u * 0.72), y = p.top - 0.03; for (let e = 0; e < 2; e++) w.add(box(0.11, 0.013, 0.075), [q.x + 0.01 * e, y - 0.045 + e * 0.018, q.z], [r.range(-0.1, 0.1), -q.a + r.range(-0.3, 0.3), 0.09], 1, e ? CLAY.teal : CLAY.terra); if (++k > 34) break; } yield;

  // ---- a broom: a long one, leant where it was left; and one lying at the end of an aisle with what it had got together
  const broom = (A, B) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d); stick(w, [A[0] + d[0] * 0.17, A[1] + d[1] * 0.17, A[2] + d[2] * 0.17], B, 0.017, 0.014, CLAY.wood, 7); for (let q = 0; q < 16; q++) { const a = q * 2.4, e = 0.1 * Math.sqrt((q + 0.5) / 16); stick(w, [A[0] + Math.cos(a) * e, A[1] + Math.sin(a) * e * 0.5 + 0.02, A[2] + Math.sin(a) * e], [A[0] + d[0] * 0.24 + Math.cos(a) * 0.014, A[1] + d[1] * 0.24, A[2] + d[2] * 0.24 + Math.sin(a) * 0.014], 0.004, 0.007, STRAW, 4); } for (const t of [0.17, 0.19, 0.21]) w.add(new THREE.SphereGeometry(0.028, 8, 5), [A[0] + d[0] * t, A[1] + d[1] * t, A[2] + d[2] * t], 0, 1, ROPE); return L; };
  { const p = postAt(3), y = Y(p.x, p.z), ux = Math.cos(LANE.a), uz = Math.sin(LANE.a), nx = -uz, nz = ux; broom([p.x + ux * 0.55 + nx * 0.05, Y(p.x + ux * 0.55, p.z + uz * 0.55), p.z + uz * 0.55 + nz * 0.05], [p.x + ux * 0.13 + nx * 0.02, y + p.h + 0.42, p.z + uz * 0.13]); }
  { const a = at(7, 15, 2.5), b = at(7, 15, 2.1, 1.7); broom([a.x, Y(a.x, a.z) + 0.03, a.z], [b.x, Y(b.x, b.z) + 0.045, b.z]); const h = at(7, 14, 2.6, 0.9), g = new THREE.SphereGeometry(0.5, 16, 7, 0, TAU, 0, 1.45); w.add(g, [h.x, Y(h.x, h.z) - 0.03, h.z], 0.4, [1, 0.32, 0.8], new THREE.Color('#d2ba8e'), 0.08); }
  yield;

  // ---- the bench: two cups, and a flask between them. The other: a cord with a knot for every row
  { const b = BENCHES[0], y = Y(b.x, b.z) + 0.44, e = (u, v) => [b.x - Math.sin(b.a) * u + Math.cos(b.a) * v, y, b.z + Math.cos(b.a) * u + Math.sin(b.a) * v]; w.add(lathe(JARS_PROF.cup, 16), e(-0.42, 0.02), 0, 1.1, glazed(CLAY.sand, CLAY.teal, 0.08)); w.add(lathe(JARS_PROF.cup, 16), e(0.5, -0.05), 0, 1.1, glazed(CLAY.rose, CLAY.cream, 0.08)); w.add(lathe(JARS_PROF.flask, 18), e(0.06, 0.03), 0, 0.72, glazed(CLAY.terra, CLAY.deep, 0.385, { band: 0.45 })); }
  { const b = BENCHES[1], y = Y(b.x, b.z) + 0.452, P = []; for (let i = 0; i <= 26; i++) { const t = i / 26, u = -0.75 + 1.4 * t, v = 0.13 * Math.sin(t * 11), over = i > 23; P.push([b.x - Math.sin(b.a) * u + Math.cos(b.a) * v, y, b.z + Math.cos(b.a) * u + Math.sin(b.a) * v]); void over; } cord(P, 0.007, ROPE, 60); for (let i = 0; i < 13; i++) { const q = P[1 + i * 2 - (i > 9 ? 1 : 0)]; w.add(new THREE.SphereGeometry(0.02, 7, 5), q, i, [1, 0.8, 1], [2, 5, 8].includes(i) ? CLAY.terra : ROPE); } }
  // ---- the last row's line, still pegged: a cord from its near end along the front of the blocks
  { const n = 12, R = ROWS[n], P = []; for (const k of [-0.7, 13.4]) { const p = at(n, k, 0.66), y = Y(p.x, p.z); w.add(new THREE.CylinderGeometry(0.02, 0.012, 0.42, 6), [p.x, y + 0.12, p.z], [0.12, 0, 0.1], 1, CLAY.wood); loop(p.x, y + 0.2, p.z, 0.022, 0.007, CLAY.terra); } for (let i = 0; i <= 14; i++) { const p = at(n, -0.7 + 14.1 * i / 14, 0.66), y = Y(p.x, p.z), s = Math.sin(i / 14 * Math.PI); P.push([p.x, y + 0.2 - 0.09 * s, p.z]); } cord(P, 0.005, CLAY.terra, 44); void R; }
  // ---- and what a jar was carried on: two poles and a cradle of cord, by the walk's far end
  { const p = polar(53.4, LANE.a), nx = Math.sin(LANE.a), nz = -Math.cos(LANE.a), ux = Math.cos(LANE.a), uz = Math.sin(LANE.a), c = [p.x + nx * 2.75, p.z + nz * 2.75], q = (u, v, y) => { const x = c[0] + ux * u + nx * v, z = c[1] + uz * u + nz * v; return [x, Y(x, z) + y, z]; }; for (const v of [-0.34, 0.34]) stick(w, q(-1.35, v, 0.2), q(1.35, v * 0.94, 0.2), 0.034, 0.03, CLAY.wood, 8); for (const u of [-0.42, 0.42]) { stick(w, q(u, -0.42, 0.2), q(u, 0.42, 0.2), 0.026, 0.026, CLAY.umber, 7); for (const v of [-0.34, 0.34]) { stick(w, q(u, v, -0.05), q(u, v, 0.2), 0.03, 0.028, CLAY.umber, 7); w.add(new THREE.SphereGeometry(0.05, 7, 5), q(u, v, 0.2), 0, 1, ROPE); } } for (let i = 0; i < 6; i++) { const u = -0.36 + i * 0.144; cord([q(u, -0.33, 0.21), q(u * 0.9, -0.14, 0.12), q(u * 0.85, 0.12, 0.115), q(u, 0.33, 0.21)], 0.009, ROPE, 8); }
    mat(c[0] + ux * 1.9, c[1] + uz * 1.9, -LANE.a, 0.34, 0.26, STRAW); C.addBox({ x: c[0], z: c[1], hx: 0.95, hz: 0.42, yaw: -LANE.a, y0: Y(c[0], c[1]) - 1, y1: Y(c[0], c[1]) + 0.2, climbable: false, blocksCamera: false, tag: 'rows' }); }
  yield;
  const m = new THREE.Mesh(yield* w.made(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide })); m.name = 'rows-left'; m.castShadow = m.receiveShadow = true; return m;
}
