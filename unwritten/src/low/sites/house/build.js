// What stands in the Way-House, a piece at a time (a generator: index.js builds it a few milliseconds a frame): the
// roof and its pillars (roof.js), the floor (floor.js), the hearth and the benches round it, and in the gaps between
// the roads the racks where they left what they carried: jars on a shelf, staffs stood in their holes, jars hung in
// their cords, a wall marked by whoever came through, frames for the back, water. Colliders with each.

import * as THREE from 'three';
import { TAU, lerp, makeRng, smoothstep, noise2, clamp01 } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { prism, rect, revolve, wallStrip, sweep, superSection, butte } from '../../../world/sedgen.js';
import { C, FY, PILLARS, PILLAR_R, HEARTH, BENCH, BENCHES, GAPS, polar, relief, under, floorR, brimR, ceilY, lobe, angD } from './plan.js';
import { roofTop, ceiling, eyeRing, pillar, timbers } from './roof.js';
import { floorTiles, inlays, JARS, CHAMBERS } from './floor.js';
import { smallTown } from './small.js';
import { leftThere, hisMark } from './left.js';
import { Ware, CLAY, lathe, box, stick, JARS_PROF, glazed, coverGeo, smallJarGeo, hungGeo } from './ware.js';

// ------------------------------------------------------------------ the ground under it
/** Sand blown in over the floor's edge on the wind's side, between the long road and the Blank's. */
export function drift(x, z) {
  const a = Math.atan2(z - C.z, x - C.x), r = Math.hypot(x - C.x, z - C.z), k = 1 - smoothstep(0.16, 0.52, angD(a, -2.02));
  return k <= 0 ? 0 : k * 0.5 * smoothstep(8.3, 11.2, r + (noise2(x * 0.9, z * 0.9) - 0.5) * 1.3) * (1 - 0.6 * smoothstep(11.6, 13.6, r));
}
export const PATCH = { id: 'house', x0: C.x - 13.1, z0: C.z - 13.1, x1: C.x + 13.1, z1: C.z + 13.1, k: 4,
  height(x, z, base) { const r = Math.hypot(x - C.x, z - C.z), a = Math.atan2(z - C.z, x - C.x), k = 1 - smoothstep(-0.1, 1.6, r - floorR(a)); return lerp(base, FY + relief(x, z), k) + drift(x, z); },
  mask(x, z) { const r = Math.hypot(x - C.x, z - C.z), a = Math.atan2(z - C.z, x - C.x); return 0.5 * lobe(a) * (1 - smoothstep(0, 2, r - floorR(a))); },
  skip(x, z) { const r = Math.hypot(x - C.x, z - C.z); return r < floorR(Math.atan2(z - C.z, x - C.x)) - 0.4 && drift(x, z) < 0.004; } };

const local = (a, r) => { const [x, z] = polar(a, r); return { x, z, yaw: Math.PI / 2 - a, tx: -Math.sin(a), tz: Math.cos(a), nx: Math.cos(a), nz: Math.sin(a) }; };   // yaw: +x along the brim, +z out

export function* buildHouse(site) {
  const { strata, mats, collision: W } = site.world, out = {}, arch = [], stone = [], wood = [], ware = new Ware(), y = (x, z) => FY + relief(x, z);
  const boxC = (o) => W.addBox({ climbable: false, blocksCamera: false, tag: 'low-house', ...o });

  // ---- the roof
  arch.push(roofTop(strata)); yield; { const g = ceiling(strata); yield; const m = site.mesh(g, mats.arch, { name: 'house-ceiling' }); out.ceiling = m; } yield;
  arch.push(eyeRing(strata)); { const m = site.mesh(mergeSed(arch), mats.arch, { name: 'house-roof' }); out.roof = m; } yield;
  arch.length = 0; for (const P of PILLARS) { arch.push(pillar(strata, P)); W.addCylinder({ x: P.x, z: P.z, r: 0.74, y0: FY - 1, y1: FY + P.h, walkable: false, blocksCamera: false, tag: 'low-house' }); if (P.i % 2) yield; }
  out.pillars = site.mesh(mergeSed(arch), mats.arch, { name: 'house-pillars' }); yield;
  for (const [a, b, y0] of [[EYEC, 3.6, 7.6], [3.6, 5.6, 6.1], [5.6, 7.8, 5.0], [7.8, 9.7, 4.5]]) W.addRing({ x: C.x, z: C.z, rIn: a, rOut: b, y0: FY + y0, y1: FY + y0 + 3, solid: false, tag: 'low-house-roof' });
  for (const g of timbers(strata)) wood.push(g); yield;

  // ---- the floor
  { const g = yield* floorTiles(strata, (x, z) => FY + under(x, z), (x, z) => site.land.T.at(x, z)); yield; const t = [g, inlays(strata, y)]; yield; const m = site.mesh(mergeSed(t), mats.floor, { cast: false, name: 'house-floor' }); out.floor = m; } yield;
  { const m = out.jars = new THREE.InstancedMesh(smallJarGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }), JARS.length), M = new THREE.Matrix4(); m.name = 'house-floor-jars'; m.receiveShadow = true;
    JARS.forEach(([x, z], i) => { M.makeRotationY(i * 1.7); M.scale(_v.set(0.15, 0.13 + 0.012 * Math.sin(i * 2.3), 0.15)); M.setPosition(x, y(x, z) - 0.004, z); m.setMatrixAt(i, M); }); m.computeBoundingSphere(); site.near.add(m); }
  yield; yield* smallTown(ware); yield;
  CHAMBERS.forEach(([x, z, r, yaw, d, h], i) => {      // the fire-box, and each chamber a barrel lying across the hill, a step above the last
    const L = r * 2.1, g = new THREE.CylinderGeometry(0.98, 1.05, L, 10, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2);
    const y0 = y(x, z) + 0.012, shade = i % 2; ware.add(g, [x, y0, z], yaw, [1, h, d], (p, n, c) => { c.copy(CLAY.terra).lerp(CLAY.umber, i ? 0.12 + 0.2 * shade : 0.6); if (Math.abs(p.x) > L / 2 - 0.003) c.lerp(CLAY.ochre, 0.4); });
    ware.add(box(L, 0.08, d * 2.1), [x, y0 - 0.035, z], yaw, 1, CLAY.sand);
    for (const sd of [-1, 1]) ware.add(box(0.012, 0.055, 0.06), [x + Math.cos(yaw) * (L / 2 + 0.002) * sd, y0 + 0.03, z - Math.sin(yaw) * (L / 2 + 0.002) * sd], yaw, 1, CLAY.dark);
  });
  { const [x, z, , , d] = CHAMBERS[CHAMBERS.length - 1]; ware.add(lathe([[0.075, 0], [0.06, 0.2], [0.07, 0.25], [0.045, 0.25], [0.04, 0.1]], 8), [x + d + 0.05, y(x, z) + 0.05, z - 0.06], 0, 1, CLAY.umber); }
  yield;

  // ---- the hearth, and the benches round it
  { const P = [[1.34, -0.1], [1.34, 0.06], [1.27, 0.09], [1.26, 0.27], [1.31, 0.31], [1.29, 0.375], [1.02, 0.36], [0.98, 0.31], [0.98, 0.05]];
    stone.push(revolve(strata, { row: ROW.ARCH, x: C.x, z: C.z, nu: 48, nv: 16, amp: 0.012, erosion: 0.02, seed: 8501, coord: (p) => (p.y - FY) * 1.7 + 3.1, profile: (v, o) => { const f = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)); o[0] = lerp(P[i][0], P[i + 1][0], f - i); o[1] = FY + lerp(P[i][1], P[i + 1][1], f - i); return o; } }));
    const ash = lathe(Array.from({ length: 15 }, (_, i) => [0.99 * (1 - i / 14), 0.1 + 0.09 * Math.sqrt(i / 14) + (i % 2 ? 0.012 : 0)]), 30);
    ware.add(ash, [C.x, FY, C.z], 0, 1, (p, n, c) => { const r = Math.hypot(p.x, p.z); c.copy(CLAY.ash).lerp(CLAY.bone, 0.35 * (Math.round(r / 0.0707) % 2)).lerp(CLAY.dark, 0.35 * (1 - smoothstep(0.1, 0.5, r))); }, 0.25);
    W.addCylinder({ x: C.x, z: C.z, r: 1.3, y0: FY - 1, y1: FY + 0.85, walkable: false, blocksCamera: false, tag: 'low-house' });
    const cv = out.cover = new THREE.Mesh(coverGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); cv.castShadow = cv.receiveShadow = true; cv.name = 'house-cover'; site.near.add(cv); }
  // (pale where people sat, and down the front of it, and at the foot where their heels were; the rest of it darker)
  const sat = (B, x, y, z) => { const a = Math.atan2(z - C.z, x - C.x), r = Math.hypot(x - C.x, z - C.z); let d = 0; for (const q of B.seats) d = Math.max(d, Math.exp(-((angD(a, q) * 2.8 / 0.23) ** 2))); return d * (y > FY + 0.3 ? 1 : r < BENCH.r0 + 0.12 ? 0.75 : 0); };
  BENCHES.forEach((B, i) => {
    const n = Math.ceil((B.a1 - B.a0) * 2.8 / 0.075), R = (BENCH.r0 + BENCH.r1) / 2, path = Array.from({ length: n + 1 }, (_, k) => polar(lerp(B.a0, B.a1, k / n), R));
    stone.push(wallStrip(strata, { row: ROW.ARCH, path, thickness: BENCH.r1 - BENCH.r0, y0: FY - 0.12, rowH: 0.09, amp: 0.016, erosion: 0.022, fracture: 0.02, seed: 8520 + i, coord: (p) => (p.y - FY) * 1.2 + 6.3 + i * 0.31, capLift: -0.012,
      top: (s) => { const a = lerp(B.a0, B.a1, s); let d = 0; for (const q of B.seats) d = Math.max(d, Math.exp(-(((a - q) * R / 0.22) ** 2))); return FY + BENCH.h - 0.062 * d; } }));
    { const g = stone[stone.length - 1], P = g.attributes.position, T = g.attributes.aSed; for (let k = 0; k < P.count; k++) T.setY(k, T.getY(k) * (0.74 + 0.62 * sat(B, P.getX(k), P.getY(k), P.getZ(k)))); }
    const m = Math.max(1, Math.round((B.a1 - B.a0) / 0.4)), da = (B.a1 - B.a0) / m;
    for (let k = 0; k < m; k++) { const o = local(B.a0 + da * (k + 0.5), R); boxC({ x: o.x, z: o.z, hx: Math.tan(da / 2) * R, hz: (BENCH.r1 - BENCH.r0) / 2, yaw: o.yaw, y0: FY - 1, y1: FY + BENCH.h - 0.02 }); }
  });
  yield;

  // ---- jars on a shelf (east-south-east)
  const r = makeRng(8600), put = (kind, x, z, y0, body, glaze, s = 1, o = {}) => ware.add(lathe(JARS_PROF[kind], 20), [x, y0, z], r() * TAU, s, glazed(body, glaze, JARS_PROF[kind][JARS_PROF[kind].length - 3][1], o));
  const slab = (o, hx, hz, y0, y1, seed, row = ROW.ARCH, extra = {}) => stone.push(prism(strata, { row, outline: rect(o.x, o.z, hx, hz, o.yaw), y0, y1, rowH: 0.1, maxSeg: 0.35, amp: 0.016, erosion: 0.024, seed, chamfer: 0.03, coord: (p) => (p.y - FY) * 1.1 + seed * 0.37, ...extra }));
  { const o = local(GAPS.shelf, 8.65), b = local(GAPS.shelf, 8.93); slab(o, 1.15, 0.32, FY - 0.1, FY + 0.46, 8601); slab(b, 1.02, 0.13, FY + 0.3, FY + 0.86, 8602); boxC({ x: o.x, z: o.z, hx: 1.15, hz: 0.4, yaw: o.yaw, y0: FY - 1, y1: FY + 0.88 });
    const on = (u, d) => [o.x + o.tx * u + o.nx * d, o.z + o.tz * u + o.nz * d];
    for (const [u, d, h, k, body, gl, s, op] of [[-0.9, -0.08, 0.46, 'tall', CLAY.cream, CLAY.teal, 0.95, {}], [-0.52, -0.1, 0.46, 'squat', CLAY.terra, null, 0.85, { band: 0.6 }], [-0.1, -0.12, 0.46, 'flask', CLAY.ochre, CLAY.deep, 1, {}], [0.62, -0.09, 0.46, 'tall', CLAY.ochre, CLAY.teal, 0.8, { band: 0.4 }], [0.93, -0.11, 0.46, 'cup', CLAY.cream, CLAY.teal, 1.2, {}],
      [-0.7, 0.28, 0.86, 'cup', CLAY.bone, CLAY.teal, 1.2, {}], [-0.5, 0.27, 0.86, 'cup', CLAY.rose, null, 1.15, {}], [0.05, 0.28, 0.86, 'flask', CLAY.cream, CLAY.teal, 0.82, {}], [0.62, 0.28, 0.86, 'bowl', CLAY.ochre, CLAY.deep, 1.1, {}]]) { const [x, z] = on(u, d); put(k, x, z, FY + h, body, gl, s, op); } }
  // ---- staffs, each in its hole (south)
  { const o = local(GAPS.staffs, 9.5); slab(o, 1.5, 0.3, FY - 0.1, FY + 0.34, 8611); boxC({ x: o.x, z: o.z, hx: 1.5, hz: 0.3, yaw: o.yaw, y0: FY - 1, y1: FY + 0.34 });
    const at = (u, d) => [o.x + o.tx * u + o.nx * d, o.z + o.tz * u + o.nz * d], rail = (h) => { const p = at(-1.52, 0.12), q = at(1.52, 0.12); stick(ware, [p[0], FY + h, p[1]], [q[0], FY + h, q[1]], 0.035, 0.032, CLAY.wood, 6); };
    for (const s of [-1, 1]) { const p = at(1.42 * s, 0.12); stick(ware, [p[0], FY + 0.3, p[1]], [p[0], FY + 1.42, p[1]], 0.05, 0.042, CLAY.wood, 7); } rail(1.28);
    for (let i = 0; i < 9; i++) {
      const u = -1.12 + i * 0.28, [x, z] = at(u, -0.05); ware.add(new THREE.CylinderGeometry(0.052, 0.052, 0.004, 9), [x, FY + 0.342, z], 0, 1, CLAY.dark);
      if (i === 2 || i === 5 || i === 6) continue;                      // some went on
      const L = 1.62 + r.range(-0.18, 0.24), [tx, tz] = at(u + r.range(-0.07, 0.07), 0.09), top = [lerp(x, tx, 1.35), FY + 0.32 + L, lerp(z, tz, 1.35)];
      stick(ware, [x, FY + 0.2, z], top, 0.024, 0.02, i % 2 ? CLAY.wood : CLAY.umber, 6);
      if (i % 3 === 0) ware.add(new THREE.SphereGeometry(0.043, 8, 6), top, 0, 1, CLAY.teal); else if (i % 3 === 1) ware.add(new THREE.TorusGeometry(0.05, 0.011, 5, 10), [top[0], top[1] + 0.05, top[2]], o.yaw, 1, CLAY.terra); else ware.add(lathe([[0.03, -0.09], [0.04, 0], [0.03, 0.08], [0, 0.09]], 7), top, 0, 1, CLAY.bone);
      ware.add(new THREE.CylinderGeometry(0.031, 0.031, 0.16, 7), [lerp(x, top[0], 0.62), lerp(FY + 0.2, top[1], 0.62), lerp(z, top[2], 0.62)], 0, 1, CLAY.dark);       // where the hand went
    } }
  // ---- jars hung in their cords (south-west), swaying (fx.js)
  { const o = local(GAPS.cords, 9.3), n = 3, p = [o.x - o.tx * 1.35, o.z - o.tz * 1.35], q = [o.x + o.tx * 1.35, o.z + o.tz * 1.35]; stick(ware, [p[0], FY + 2.34, p[1]], [q[0], FY + 2.34, q[1]], 0.06, 0.055, CLAY.wood, 8);
    const m = out.hung = new THREE.InstancedMesh(hungGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }), n); m.name = 'house-hung'; m.castShadow = true; m.frustumCulled = false; site.near.add(m);
    out.hungAt = Array.from({ length: n }, (_, i) => ({ x: o.x + o.tx * (i - 1) * 0.44, y: FY + 2.31, z: o.z + o.tz * (i - 1) * 0.44, yaw: o.yaw, ph: i * 1.9, L: 0.86 + (i % 2) * 0.16, v: 0, a: 0 })); }
  yield;
  // ---- the wall everyone marked as they came through (north-west), and the frames they carried on
  { const o = local(GAPS.wall, 9.35); stone.push(prism(strata, { row: ROW.ARCH, outline: rect(o.x, o.z, 1.25, 0.17, o.yaw), y0: FY - 0.15, top: (x, z) => FY + 1.72 + 0.1 * Math.sin((x * o.tx + z * o.tz) * 1.9) , rowH: 0.1, maxSeg: 0.25, amp: 0.008, erosion: 0.012, seed: 8621, coord: (p) => ((p.x - o.x) * o.nx + (p.z - o.z) * o.nz < -0.1 ? bed0(strata) + 0.004 * Math.sin(p.y * 9) : (p.y - FY) * 0.9 + 3.3) }));
    boxC({ x: o.x, z: o.z, hx: 1.25, hz: 0.2, yaw: o.yaw, y0: FY - 1, y1: FY + 1.75, walkable: false, blocksCamera: true });
    out.wall = new THREE.Vector3(o.x - o.nx * 0.25, FY + 1.1, o.z - o.nz * 0.25);
    for (let j = 0; j < 9; j++) { let u = -1.08 + r.range(0, 0.05); const n = j === 8 ? 4 : 99; for (let i = 0; i < n && u < 1.06; i++) {
      const L = r.range(0.07, 0.15), h = FY + 1.55 - j * 0.145, d = -0.182, w = 0.011 - 0.0006 * (8 - Math.min(8, 8 - j + 0)), at = (uu, yy) => [o.x + o.tx * uu + o.nx * d, yy, o.z + o.tz * uu + o.nz * d];
      ware.add(box(L, 0.016, 0.012), at(u + L / 2, h), o.yaw, 1, j < 3 ? CLAY.ochre : CLAY.umber); const k = Math.floor(r() * 4); if (k < 3) ware.add(box(w, 0.04, 0.012), at(u + L * (0.25 + 0.25 * k), h + (r() < 0.5 ? 0.028 : -0.028)), o.yaw, 1, j < 3 ? CLAY.ochre : CLAY.umber); u += L + r.range(0.05, 0.09); if (j === 8) out.last = u;
    } } }
  { const o = local(GAPS.frames, 8.75); for (const s of [-0.42, 0.5]) {
    const x = o.x + o.tx * s, z = o.z + o.tz * s, lean = 0.34, f = (u, v) => [x + o.tx * u + o.nx * Math.sin(lean) * v, FY + 0.02 + Math.cos(lean) * v, z + o.tz * u + o.nz * Math.sin(lean) * v];
    for (const k of [-1, 1]) stick(ware, f(0.24 * k, 0), f(0.17 * k, 1.25), 0.022, 0.018, CLAY.wood, 5); for (const v of [0.22, 0.6, 0.98]) stick(ware, f(-0.23, v), f(0.23, v), 0.016, 0.016, CLAY.umber, 5);
    stick(ware, f(-0.22, 0.22), [f(-0.22, 0.22)[0] - o.nx * 0.28, FY + 0.2, f(-0.22, 0.22)[2] - o.nz * 0.28], 0.016, 0.014, CLAY.wood, 5); stick(ware, f(0.22, 0.22), [f(0.22, 0.22)[0] - o.nx * 0.28, FY + 0.2, f(0.22, 0.22)[2] - o.nz * 0.28], 0.016, 0.014, CLAY.wood, 5);
    const pr = f(0, 1.05); stone.push(butte(strata, { row: ROW.ARCH, x: pr[0] + o.nx * 0.24, z: pr[2] + o.nz * 0.24, y0: FY - 0.1, height: 1.2 + s * 0.1, radius: 0.24, seed: 8640 + (s > 0 ? 1 : 0), rowH: 0.12, segs: 10, amp: 0.02, erosion: 0.03, lobes: 0, profile: [[0, 1.15], [0.9, 0.95], [1, 0.8]], coord: (p) => (p.y - FY) * 0.8 + 1.7 + s, fullH: true })); W.addCylinder({ x: pr[0] + o.nx * 0.24, z: pr[2] + o.nz * 0.24, r: 0.27, y0: FY - 1, y1: FY + 1.1 + s * 0.1, climbable: false, blocksCamera: false, tag: 'low-house' });
  } }
  // ---- water for whoever came in (north-east)
  { const o = local(GAPS.water, 8.8); slab(o, 1.05, 0.42, FY - 0.1, FY + 0.2, 8631); boxC({ x: o.x, z: o.z, hx: 1.05, hz: 0.42, yaw: o.yaw, y0: FY - 1, y1: FY + 0.2 }); const at = (u, d) => [o.x + o.tx * u + o.nx * d, o.z + o.tz * u + o.nz * d];
    { const [x, z] = at(-0.42, 0.04); put('store', x, z, FY + 0.2, CLAY.ochre, CLAY.deep, 1, { from: 0.58, band: 0.52 }); ware.add(lathe([[0.27, 0], [0.26, 0.03], [0.12, 0.07], [0.04, 0.08], [0.045, 0.12], [0, 0.13]], 16), [x, FY + 1.255, z], 0, 1, CLAY.terra); put('cup', x + 0.13, z - 0.06, FY + 1.29, CLAY.cream, CLAY.teal, 1.1); W.addCylinder({ x, z, r: 0.42, y0: FY - 1, y1: FY + 1.25, climbable: false, walkable: false, blocksCamera: false, tag: 'low-house' }); }
    { const [x, z] = at(0.45, 0.02); put('squat', x, z, FY + 0.2, CLAY.rose, CLAY.teal, 1.35, { band: 0.45 }); } { const [x, z] = at(0.84, -0.12); put('bowl', x, z, FY + 0.2, CLAY.cream, CLAY.teal, 1.1); put('bowl', x + 0.02, z + 0.01, FY + 0.235, CLAY.bone, CLAY.deep, 1); } }
  yield;
  yield* leftThere(ware); yield; out.mark = site.mesh(hisMark(out.last), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), { name: 'house-his-mark', cast: false }); out.mark.visible = false; yield;
  { const g = mergeSed(stone); yield; out.stone = site.mesh(g, mats.arch, { name: 'house-stone' }); } yield;
  site.mesh(mergeSed(wood), mats.wood, { name: 'house-timber', cast: false });
  yield;
  site.mesh(yield* ware.made(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), { name: 'house-ware' });
  void sweep; void superSection; void brimR; void ceilY; void clamp01; void PILLAR_R;
  return out;
}
const EYEC = 2.4, _v = new THREE.Vector3();
const bed0 = (strata) => { const c = strata.columns[ROW.ARCH], b = c.beds.find((q) => q.color === 'cream' && q.t > 0.15) || c.beds[0]; return c.y0 + (b.a + b.b) / 2; };
