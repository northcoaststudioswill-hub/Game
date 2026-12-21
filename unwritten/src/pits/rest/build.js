// The pit-head, the rest in the Clay Pits: everything in it that keeps still (see ../rest.js for what it does, and
// notes/pits-rest.md for what it is). The level part builds the ground: the pad, level at REST.y inside REST.r, the
// sand road coming in on its west side, the first ramp leaving from its south-east and the stair home coming up
// into its east edge. Everything on the pad is built here, at load, in a handful of batches:
//
//  - what the Makers left (the settling tank and its slaking pan, the sheer-legs over the rim, the bench) is laid
//    stone, in the stratified material of the rest of their work, in one merged mesh;
//  - what the Ouren left (the windbreak of clay blocks, their hearth, baskets, tools, a water jar, and the clay bed in
//    the tank) is drawn in their own material (hollowfolk/material.js), baked into two batches, the big pieces and
//    the small ones (the small ones are not drawn from far off), built in a frame round the rest's centre so the
//    material's fine grain stays crisp;
//  - the prints of hands, pressed into the clay bed and the windbreak's blocks, and the tally pressed into a block,
//    are decals (one merged mesh, and his own print in another, shown once he has laid it there);
//  - sand, chips and wear are instanced. Collision is a few plain boxes and cylinders.
//
// Plain world axes here (layout.js): +x east (toward the pit), -z north. Angles about a point are Math.atan2(dz, dx).

import * as THREE from 'three';
import { makeRng, fbm2, noise3, smoothstep, clamp01, TAU } from '../../core/math.js';
import { ROW, stratify, mergeSed } from '../../world/strata.js';
import { prism, rect } from '../../world/sedgen.js';
import { ceramicMaterial } from '../../hollowfolk/material.js';
import { REST, WAY_IN, LOOP, STAIR, P as PIT, atBearing } from '../plan.js';

export const FY = REST.y;                                   // the pad, level everywhere inside REST.r
const C = REST;
const O = { x: C.x, z: C.z };                                // the Ouren batches' frame: the rest's centre, on the pad

// ------------------------------------------------------------------ where the ways meet the pad (plan.js)

const W_SAND = WAY_IN.find((p) => p.id === 'sand-road'), W_END = WAY_IN.find((p) => p.id === 'rest-west');
/** Where the sand road comes onto the pad (its line from `sand-road` to `rest-west` crossing REST.r, a little in). */
export const ROAD_IN = (() => {
  const ax = W_SAND.x, az = W_SAND.z, dx = W_END.x - ax, dz = W_END.z - az;
  let t = 0; for (; t < 1; t += 0.002) if (Math.hypot(ax + dx * t - C.x, az + dz * t - C.z) < C.r - 0.3) break;
  return { x: ax + dx * t, z: az + dz * t };
})();
export const ROAD_END = { x: W_END.x, z: W_END.z };
/** The head of the first ramp, off the pad's south-east (plan.js LOOP 'rest-east'). */
const L0 = LOOP.find((p) => p.id === 'rest-east');
export const LOOP_HEAD = { ...atBearing(L0.b, L0.r), y: L0.y };
/** The top of the stair home (plan.js STAIR at r1), and the way off it onto the pad (away from the pit). */
export const STAIR_TOP = atBearing(STAIR.b, STAIR.r1);
export const STAIR_OUT = { x: Math.cos(STAIR.b), z: Math.sin(STAIR.b) };
/** Whether (x, z) is in the stair's way: its cut into the pad's edge, and the landing off it, with room each side. */
export function inStairWay(x, z, margin = 0.45) {
  const dx = x - STAIR_TOP.x, dz = z - STAIR_TOP.z, along = dx * STAIR_OUT.x + dz * STAIR_OUT.z, side = -dx * STAIR_OUT.z + dz * STAIR_OUT.x;
  return along > -2.6 && along < 3.2 && Math.abs(side) < STAIR.width / 2 + margin;
}
/** How far (x, z) is inside the pad's edge where the edge is the drop over the pit (the pad stands out past the rim
 *  there); elsewhere the pad's edge runs out onto the rim's sand. */
const padIn = (x, z) => C.r - Math.hypot(x - C.x, z - C.z);

// ------------------------------------------------------------------ where everything stands

/** The Makers' settling tank, long east-west along the pad's north side: its slaking pan at the east end (toward the
 *  hoist), a low wall between, and the long settling tank west of it, where water still stands over a bed of clay.
 *  Outer half-sizes hx, hz; walls `t` thick; `top` its rim above the pad; `div` the dividing wall (local x). */
export const TANK = { x: 371.5, z: 43.9, hx: 1.6, hz: 0.6, t: 0.15, top: 0.55, div: 0.7 };
TANK.in = { x0: -TANK.hx + TANK.t, x1: TANK.div - 0.07, z0: -TANK.hz + TANK.t, z1: TANK.hz - TANK.t };   // the settling tank's inside (local)
TANK.pan = { x0: TANK.div + 0.07, x1: TANK.hx - TANK.t };                                                  // the slaking pan's
export const WATER_Y = FY + 0.40;
/** The clay bed in the settling tank: deep under the water at the east end, shelving up out of it at the west end,
 *  where the Ouren knelt at the wall and pressed their hands into it. Local x, z about the tank. */
export function bedY(lx, lz) {
  return FY + 0.1 + 0.38 * smoothstep(0.55, -1.45, lx) + 0.012 * (fbm2(lx * 6 + 3, lz * 6, 3) - 0.5) - 0.02 * (lz / 0.45) ** 2;
}
/** Where his hand goes (the waterline at the tank's south wall, by its west end), where he kneels to reach it, and
 *  his print (local to the tank: a little west of the hand, straddling the waterline, fingers in toward the water). */
export const HAND = { lx: -0.7, lz: 0.24 };
export const FOCUS = { x: TANK.x + HAND.lx, y: WATER_Y + 0.01, z: TANK.z + HAND.lz };
export const KNEEL = { x: TANK.x - 0.72, z: TANK.z + 1.24 };
export const MINE = { lx: -0.8, lz: 0.2, yaw: 0.15, s: 0.115 };
/** Where he is drawn again: before the tank, facing it. */
export const RESPAWN = { x: 371.7, z: 46.35 };
RESPAWN.yaw = Math.atan2(TANK.x - 0.3 - RESPAWN.x, TANK.z - RESPAWN.z);

/** The sheer-legs: two dressed posts set at the pad's edge where it stands out over the pit, north of the stair,
 *  leaning out over the drop, a capstone across their heads with a groove worn in it by a rope. `a`: the angle
 *  (about the rest's centre) of the place on the edge; feet `r` out from the centre, `spread` apart along the edge. */
export const SHEERS = (() => {
  const a = -0.6, r = 5.9, ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux;
  const M = { x: C.x + ux * r, z: C.z + uz * r }, apex = { x: M.x + ux * 1.15, z: M.z + uz * 1.15, y: FY + 2.95 };
  const feet = [-1, 1].map((k) => ({ x: M.x + tx * 0.85 * k, z: M.z + tz * 0.85 * k }));
  return { a, M, apex, feet, ux, uz, tx, tz, yaw: Math.atan2(-tz, tx) };
})();
/** The Makers' bench: a long dressed block on two short ones, on the south side, facing out over the pit. */
export const BENCH = { x: 372.6, z: 53.3 };
BENCH.yaw = Math.atan2(-(PIT.z - BENCH.z), PIT.x - BENCH.x);     // its front (local +x) toward the pit's middle
/** The Ouren's hearth (a ring of stones round a crystal, dark now) in the lee of their windbreak, which curves round
 *  it on the west, the wind's side, from `a0` to `a1` (angles about the hearth), `R` out. */
export const HEARTH = { x: 369.7, z: 51.9, r0: 0.4 };
export const WINDBREAK = { a0: 3.6, a1: 1.72, R: 1.35, t: 0.17 };
const wb = (a, r = WINDBREAK.R) => ({ x: HEARTH.x + Math.cos(a) * r, z: HEARTH.z + Math.sin(a) * r });
/** The block set on edge at the windbreak's south end, with the tally pressed into it. */
export const TALLY = { ...wb(1.6), a: 1.6 };
export const SEATS = [2.55, 3.45].map((a) => ({ ...wb(a, 0.74), a }));
export const JAR = { ...wb(3.0, 1.08) };
export const BASKETS = [
  { ...wb(1.98, 1.0), kind: 'full', yaw: 0.4 },                  // by the hearth, half full of clay, its carrying band over it
  { x: 369.2, z: 44.05, kind: 'over', yaw: 2.2 },                // on its side at the tank's west end, sand blown into it
  { x: 376.05, z: 44.95, kind: 'ready', yaw: -0.3 },             // by the sheer-legs: filled, its cords laid ready, never carried down
];

/** Walking lines that must stay clear (tests): the road in, the stair's top, the loop's head, where he wakes, and
 *  where he kneels, each to the others. */
export const LINES = [
  ['road-stair', [ROAD_IN.x, ROAD_IN.z], [STAIR_TOP.x, STAIR_TOP.z]], ['road-loop', [ROAD_IN.x, ROAD_IN.z], [LOOP_HEAD.x, LOOP_HEAD.z]],
  ['end-stair', [ROAD_END.x, ROAD_END.z], [STAIR_TOP.x, STAIR_TOP.z]], ['end-loop', [ROAD_END.x, ROAD_END.z], [LOOP_HEAD.x, LOOP_HEAD.z]],
  ['road-end', [ROAD_IN.x, ROAD_IN.z], [ROAD_END.x, ROAD_END.z]], ['stair-loop', [STAIR_TOP.x, STAIR_TOP.z], [LOOP_HEAD.x, LOOP_HEAD.z]],
  ['respawn-road', [RESPAWN.x, RESPAWN.z], [ROAD_IN.x, ROAD_IN.z]], ['respawn-end', [RESPAWN.x, RESPAWN.z], [ROAD_END.x, ROAD_END.z]],
  ['respawn-stair', [RESPAWN.x, RESPAWN.z], [STAIR_TOP.x, STAIR_TOP.z]], ['respawn-loop', [RESPAWN.x, RESPAWN.z], [LOOP_HEAD.x, LOOP_HEAD.z]],
  ['respawn-kneel', [RESPAWN.x, RESPAWN.z], [KNEEL.x, KNEEL.z]], ['kneel-stair', [KNEEL.x, KNEEL.z], [STAIR_TOP.x, STAIR_TOP.z]],
  ['road-kneel', [ROAD_IN.x, ROAD_IN.z], [KNEEL.x, KNEEL.z]],
];

// ------------------------------------------------------------------ their palette

const col = (h) => new THREE.Color(h);
/** Their palette (hollow.js), and what the sun does to unfired clay, and the clay of the pit: wet, drying, dry. */
const PAL = { cream: col('#dccbab'), sand: col('#cdb38c'), ochre: col('#c29a5e'), terra: col('#ad6a48'), rose: col('#c79d8f'), teal: col('#6d9b96'), umber: col('#6c4c37'), dark: col('#4a3a2e'), slate: col('#8f8d84'),
  seam: col('#dcbd93'), pale: col('#e2d7c3'), dust: col('#d6c6a8'), crack: col('#5a4636'), celadon: col('#86ad9c'),
  wet: col('#6e5442'), damp: col('#8f6f55'), dry: col('#c4a986'), block: col('#c8a379') };

// ------------------------------------------------------------------ their make: pieces for the ceramic batches

/** A plain geometry made a piece of their make: paint(lp, ln, c) sets c and may return roughness; faces that look
 *  down take a little occlusion. */
function prim(geo, paint, rough = 0.85) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const Pp = geo.attributes.position, N = geo.attributes.normal, V = Pp.count;
  const colA = new Float32Array(V * 3), ro = new Float32Array(V), aoA = new Float32Array(V), c = new THREE.Color(), lp = new THREE.Vector3(), ln = new THREE.Vector3();
  for (let v = 0; v < V; v++) {
    lp.fromBufferAttribute(Pp, v); ln.fromBufferAttribute(N, v);
    if (typeof paint === 'function') { const r = paint(lp, ln, c); ro[v] = r ?? rough; } else { c.copy(paint); ro[v] = rough; }
    colA[v * 3] = c.r; colA[v * 3 + 1] = c.g; colA[v * 3 + 2] = c.b;
    aoA[v] = ln.y < -0.5 ? 0.55 : 0.95;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colA, 3)); geo.setAttribute('aRough', new THREE.BufferAttribute(ro, 1)); geo.setAttribute('aAO', new THREE.BufferAttribute(aoA, 1));
  return geo;
}

/** Bake pieces [geometry, matrix (in the batch's frame), craze] into one geometry for the ceramic material. */
function bakeCeramic(list) {
  let nv = 0, ni = 0;
  for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), cl = new Float32Array(nv * 3), ro = new Float32Array(nv), ao = new Float32Array(nv), cz = new Float32Array(nv);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let vo = 0, io = 0;
  for (const [g, m, craze = 0.4] of list) {
    const Pp = g.attributes.position, N = g.attributes.normal, n = Pp.count; nm.getNormalMatrix(m);
    for (let i = 0, o = vo * 3; i < n; i++, o += 3) {
      v.fromBufferAttribute(Pp, i).applyMatrix4(m); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z;
    }
    cl.set(g.attributes.color.array, vo * 3); ro.set(g.attributes.aRough.array, vo); ao.set(g.attributes.aAO.array, vo); cz.fill(craze, vo, vo + n);
    if (g.index) { const s = g.index.array; for (let k = 0; k < s.length; k++) idx[io + k] = s[k] + vo; io += s.length; }
    else { for (let k = 0; k < n; k++) idx[io + k] = vo + k; io += n; }
    vo += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(cl, 3)); out.setAttribute('aRough', new THREE.BufferAttribute(ro, 1));
  out.setAttribute('aAO', new THREE.BufferAttribute(ao, 1)); out.setAttribute('aCraze', new THREE.BufferAttribute(cz, 1));
  out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere();
  return out;
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
/** A matrix in the batch's frame for something standing at world (x, z), dy above the pad, turned by yaw. */
function place(x, z, yaw = 0, dy = 0, s = 1, tilt = [0, 0]) {
  _e.set(tilt[0], yaw, tilt[1], 'YXZ'); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_v.set(x - O.x, dy, z - O.z), _q, typeof s === 'number' ? _s.set(s, s, s) : _s.set(s[0], s[1], s[2]));
}
/** Offsets in a thing's own frame (local +x its front, yaw as everywhere: world = (lx c + lz s, -lx s + lz c)). */
const local = (o, lx, lz, yaw = o.yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };

/** A small vessel by lathe. */
function vesselGeo(kind) {
  const prof = {
    tall: [[0, 0], [0.08, 0], [0.13, 0.06], [0.155, 0.16], [0.15, 0.27], [0.11, 0.35], [0.07, 0.39], [0.075, 0.42], [0.062, 0.42], [0.058, 0.39], [0.1, 0.35], [0.14, 0.27], [0.145, 0.16], [0.12, 0.06], [0.07, 0.02], [0, 0.02]],
    cup: [[0, 0], [0.03, 0.0], [0.042, 0.012], [0.048, 0.05], [0.05, 0.072], [0.044, 0.074], [0.041, 0.052], [0.034, 0.016], [0, 0.012]],
    basket: [[0, 0], [0.12, 0], [0.16, 0.03], [0.18, 0.12], [0.185, 0.24], [0.192, 0.268], [0.178, 0.272], [0.17, 0.24], [0.165, 0.12], [0.145, 0.04], [0, 0.03]],
  }[kind];
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), kind === 'cup' ? 12 : 18);
  g.computeVertexNormals(); return g;
}
function vessel(kind, base, o = {}) {
  const g = vesselGeo(kind), seed = o.seed || 0, hTop = { tall: 0.42, cup: 0.074 }[kind];
  return prim(g, (lp, ln, c) => {
    c.copy(base).multiplyScalar(0.92 + 0.16 * noise3(lp.x * 40 + seed, lp.y * 40, lp.z * 40));
    const inside = lp.x * ln.x + lp.z * ln.z < 0;
    if (inside) c.multiplyScalar(0.7);
    if (o.glaze && !inside && lp.y > hTop * (0.35 + 0.1 * Math.sin(Math.atan2(lp.x, lp.z) * 3 + seed))) c.lerp(o.glaze, 0.7);
    if (o.dust && ln.y > 0.3) c.lerp(PAL.dust, o.dust);
    return o.glaze && !inside ? 0.45 : 0.8;
  });
}
/** A basket of their weaving: the strands over and under, ochre and umber, darker inside. */
function basket(seed) {
  const g = vesselGeo('basket');
  return prim(g, (lp, ln, c) => {
    const a = Math.atan2(lp.x, lp.z), k = (Math.floor((a / TAU + 0.5) * 28) + Math.floor(lp.y * 38)) & 1;
    c.copy(k ? PAL.ochre : PAL.sand).lerp(PAL.umber, 0.15 + 0.2 * noise3(lp.x * 30 + seed, lp.y * 30, lp.z * 30));
    if (Math.abs(lp.y - 0.255) < 0.02) c.lerp(PAL.umber, 0.5);                   // the rim, bound round
    if (lp.x * ln.x + lp.z * ln.z < 0) c.multiplyScalar(0.7);
    if (ln.y > 0.4) c.lerp(PAL.dust, 0.25);
    return 0.97;
  });
}
/** A cord (their carrying bands and ties) along points (in the batch's frame). */
const cord = (pts, r = 0.006, shade = PAL.umber) => prim(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x - O.x, y - FY, z - O.z))), Math.max(6, pts.length * 4), r, 4, false), shade, 0.95);

/** Polyhedra and boxes made indexed, for mergeSed. */
function indexed(g) {
  if (g.index) return g;
  const n = g.attributes.position.count, idx = new (n > 65535 ? Uint32Array : Uint16Array)(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

// ------------------------------------------------------------------ hands, and the tally (the decals' textures)

const sminJ = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
const seg = (px, py, ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = clamp01(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)); return Math.hypot(px - ax - dx * t, py - ay - dy * t) - r; };
/** Open hands, pressed flat: in a square u, v in -1..1, the fingers toward +v. Theirs have two or three fingers and a
 *  thumb set apart (hollowfolk/anatomy.js), short and broad; his have four and a thumb, long. */
const HANDS = [
  { palm: [0, -0.26, 0.37, 0.42], fingers: [[-0.13, 0.04, -0.2, 0.66, 0.135], [0.14, 0.04, 0.2, 0.64, 0.135]], thumb: [-0.3, -0.3, -0.7, 0.06, 0.12] },
  { palm: [0, -0.26, 0.41, 0.42], fingers: [[-0.21, 0.04, -0.3, 0.64, 0.112], [0.0, 0.08, 0.0, 0.74, 0.112], [0.21, 0.04, 0.29, 0.63, 0.11]], thumb: [-0.35, -0.3, -0.75, 0.04, 0.11] },
  { palm: [0, -0.36, 0.36, 0.36], fingers: [[-0.25, -0.04, -0.36, 0.52, 0.07], [-0.085, 0.0, -0.11, 0.74, 0.075], [0.085, 0.0, 0.1, 0.78, 0.075], [0.25, -0.04, 0.32, 0.62, 0.068]], thumb: [-0.32, -0.48, -0.8, -0.08, 0.08] },
];
function handSD(k, u, v) {
  const H = HANDS[k], [cx, cy, rx, ry] = H.palm;
  let d = (Math.hypot((u - cx) / rx, (v - cy) / ry) - 1) * Math.min(rx, ry);
  for (const f of H.fingers) d = sminJ(d, seg(u, v, ...f), 0.05);
  return sminJ(d, seg(u, v, ...H.thumb), 0.05);
}
/** The tally: dots pressed with a fingertip, a column for each time they came up, the dots in fives laid out as five
 *  is on a die (four and one in the middle), one five under another; the last column short. */
export const TALLY_COLS = [17, 23, 14, 20, 21, 19, 22, 3];
const TALLY_R = 0.034;                       // a fingertip's dent, in the cell's -1..1
const TALLY_DOTS = [];
{
  const five = [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], d = 0.052;
  TALLY_COLS.forEach((n, c) => {
    const x = -0.84 + c * 0.24;
    for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), [fx, fy] = five[i % 5]; TALLY_DOTS.push([x + fx * d + 0.01 * Math.sin(i * 2.3 + c), 0.74 - g * 0.3 - fy * d + 0.008 * Math.cos(i * 1.7 + c)]); }
  });
}
/** The atlas: four cells side by side (the two kinds of their hands, his, the tally). A height field for each,
 *  made into an alpha map (how much darker) and a normal map (the dent, lit by whatever lights it). Made once. */
let TEX = null;
function printTextures() {
  if (TEX) return TEX;
  const N = 128, W = N * 4, hgt = new Float32Array(W * N);
  for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, d = handSD(k, u, v);
    const dent = smoothstep(0.035, -0.07, d) * (0.75 + 0.25 * smoothstep(0.0, -0.25, d)), rim = 0.28 * Math.exp(-(((d - 0.06) / 0.045) ** 2));
    hgt[j * W + k * N + i] = -dent + rim;
  }
  // the tally: each dot pressed in where it is (a fingertip's round dent)
  for (const [x, y] of TALLY_DOTS) {
    const ci = (x + 1) / 2 * N - 0.5, cj = (y + 1) / 2 * N - 0.5, R = TALLY_R * 1.6 * N / 2;
    for (let j = Math.max(0, Math.floor(cj - R)); j <= Math.min(N - 1, Math.ceil(cj + R)); j++) for (let i = Math.max(0, Math.floor(ci - R)); i <= Math.min(N - 1, Math.ceil(ci + R)); i++) {
      const d = Math.hypot(i - ci, j - cj) / (TALLY_R * N / 2), o = j * W + 3 * N + i;
      if (d < 1.6) hgt[o] = Math.min(hgt[o], -Math.exp(-d * d * 1.3));
    }
  }
  const a = new Uint8Array(W * N * 4), nrm = new Uint8Array(W * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < W; i++) {
    const h = hgt[j * W + i], cell = Math.floor(i / N), i0 = cell * N, il = i - i0;
    const hx = (hgt[j * W + i0 + Math.min(N - 1, il + 1)] - hgt[j * W + i0 + Math.max(0, il - 1)]), hy = (hgt[Math.min(N - 1, j + 1) * W + i] - hgt[Math.max(0, j - 1) * W + i]);
    const s = cell === 3 ? 4 : 5.5, nx = -hx * s, ny = -hy * s, nz = 1, l = Math.hypot(nx, ny, nz), o = (j * W + i) * 4;
    nrm[o] = Math.round((nx / l * 0.5 + 0.5) * 255); nrm[o + 1] = Math.round((ny / l * 0.5 + 0.5) * 255); nrm[o + 2] = Math.round((nz / l * 0.5 + 0.5) * 255); nrm[o + 3] = 255;
    const al = Math.round(255 * clamp01(Math.max(-h, 0) * 0.95 + Math.max(h, 0) * 0.5 + Math.abs(hx) * 2));
    a[o] = a[o + 1] = a[o + 2] = al; a[o + 3] = 255;
  }
  const mk = (d) => { const t = new THREE.DataTexture(d, W, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  return (TEX = { alpha: mk(a), normal: mk(nrm) });
}
/** A decal quad: centre (world), u (right, unit) and v (toward the fingertips, unit) across the surface, half-size s,
 *  atlas cell k; lift(x, z) the surface's height there (or null to keep the corners in the plane). */
function decalQuad(list, cx, cy, cz, u, v, s, k, lift = null) {
  const corners = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
  const base = list.pos.length / 3;
  for (const [a, b, uu, vv] of corners) {
    const x = cx + u[0] * a * s + v[0] * b * s, z = cz + u[2] * a * s + v[2] * b * s;
    const y = lift ? lift(x, z) : cy + u[1] * a * s + v[1] * b * s;
    list.pos.push(x, y, z); list.uv.push((k + uu) / 4, vv);
  }
  list.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);     // facing u × v
}
function decalGeo(list) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(list.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(list.uv, 2)); g.setIndex(list.idx);
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// ------------------------------------------------------------------ build

/**
 * Build the pit-head. Returns the meshes and materials rest.js and fx.js animate, and adds colliders to world.collision.
 */
export function buildRest(world, group) {
  const S = world.strata, M = world.mats || {}, W = world.collision;
  const archMat = M.arch || new THREE.MeshStandardMaterial({ color: '#b39a7c' });
  const stoneMat = M.stone || new THREE.MeshStandardMaterial({ color: '#a08668' });
  const sandCol = (S.colors && S.colors.sand) ? S.colors.sand.clone() : new THREE.Color('#cdb48f');
  const box = (o) => W.addBox({ climbable: false, blocksCamera: false, ...o });
  const cyl = (o) => W.addCylinder({ climbable: false, blocksCamera: false, ...o });
  const big = [], small = [], laid = [];
  const out = { O: new THREE.Vector3(O.x, FY, O.z) };
  const T = TANK, tl = (lx, lz) => [T.x + lx, T.z + lz];          // the tank is laid square to the world

  // ---------------------------------------------------------------- the Makers' settling tank
  {
    const st = { rowH: 0.09, amp: 0.012, erosion: 0.016, fracture: 0.01 };
    const y0 = FY - 0.14, y1 = FY + T.top, h = T.t / 2;
    laid.push(prism(S, { ...st, outline: rect(T.x, T.z - T.hz + h, T.hx, h), y0, y1, seed: 6101 }));
    laid.push(prism(S, { ...st, outline: rect(T.x, T.z + T.hz - h, T.hx, h), y0, y1: y1 - 0.01, seed: 6102 }));
    laid.push(prism(S, { ...st, outline: rect(T.x - T.hx + h, T.z, h, T.hz - T.t), y0, y1, seed: 6103 }));
    laid.push(prism(S, { ...st, outline: rect(T.x + T.hx - h, T.z, h, T.hz - T.t), y0, y1: y1 - 0.02, seed: 6104 }));
    // the low wall between the slaking pan and the tank, its lip worn down in the middle where the slip ran over
    const dz = T.hz - T.t;
    laid.push(prism(S, { ...st, outline: rect(T.x + T.div, T.z - dz * 0.62, 0.07, dz * 0.38), y0, y1: FY + 0.47, seed: 6105 }));
    laid.push(prism(S, { ...st, outline: rect(T.x + T.div, T.z + dz * 0.62, 0.07, dz * 0.38), y0, y1: FY + 0.47, seed: 6106 }));
    laid.push(prism(S, { ...st, outline: rect(T.x + T.div, T.z, 0.07, dz * 0.24), y0, y1: FY + 0.42, seed: 6107 }));
    box({ x: T.x, z: T.z, hx: T.hx, hz: T.hz, y0: FY - 1, y1: FY + T.top, walkable: false, tag: 'pits-tank' });
  }

  // ---------------------------------------------------------------- the sheer-legs over the rim
  {
    const H = SHEERS, up = new THREE.Vector3(0, 1, 0);
    H.feet.forEach((f, k) => {
      const top = new THREE.Vector3(H.apex.x + H.tx * 0.38 * (k ? 1 : -1), H.apex.y - 0.02, H.apex.z + H.tz * 0.38 * (k ? 1 : -1));
      const foot = new THREE.Vector3(f.x, FY - 0.25, f.z), d = top.clone().sub(foot), L = d.length();
      const g = new THREE.BoxGeometry(0.22, L, 0.24, 1, 12, 1).translate(0, L / 2, 0);
      // a little thinner up toward the head, as dressed posts are
      const Pp = g.attributes.position; for (let i = 0; i < Pp.count; i++) { const t = Pp.getY(i) / L, k2 = 1 - 0.18 * t; Pp.setX(i, Pp.getX(i) * k2); Pp.setZ(i, Pp.getZ(i) * k2); }
      g.computeVertexNormals();
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())).translate(foot.x, foot.y, foot.z);
      laid.push(indexed(stratify(g, S, { row: ROW.ARCH, amp: 0.012, erosion: 0.02, seed: 6110 + k, coord: (p) => p.y - FY + 3.3 })));
      cyl({ x: f.x, z: f.z, r: 0.17, y0: FY - 1, y1: FY + 2.6, walkable: false, tag: 'pits-sheers' });
      // their sockets, cut in the rim's rock: a dressed collar round each foot
      laid.push(prism(S, { outline: rect(f.x, f.z, 0.26, 0.26, H.yaw), y0: FY - 0.1, y1: FY + 0.09, rowH: 0.05, amp: 0.008, erosion: 0.015, seed: 6114 + k }));
    });
    // the capstone across their heads, a groove worn in its top by a rope over the drop
    {
      const g = new THREE.BoxGeometry(1.12, 0.26, 0.32, 14, 2, 3), Pp = g.attributes.position;
      for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i), z = Pp.getZ(i); if (y > 0) Pp.setY(i, y - 0.075 * Math.max(0, 1 - (x / 0.13) ** 2) * (0.8 + 0.2 * Math.cos(z * 9))); }
      g.computeVertexNormals();
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(H.apex.x, H.apex.y + 0.11, H.apex.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, H.yaw, 0)), new THREE.Vector3(1, 1, 1)));
      laid.push(indexed(stratify(g, S, { row: ROW.ARCH, amp: 0.01, erosion: 0.02, seed: 6116, coord: (p) => p.y - FY + 3.3 })));
    }
    out.groove = new THREE.Vector3(H.apex.x, H.apex.y + 0.18, H.apex.z);
  }

  // ---------------------------------------------------------------- the Makers' bench, facing out over the pit
  {
    const B = BENCH, c = Math.cos(B.yaw), s = Math.sin(B.yaw);
    for (const lz of [-0.56, 0.56]) laid.push(prism(S, { outline: rect(B.x + lz * s, B.z + lz * c, 0.18, 0.2, B.yaw), y0: FY - 0.1, y1: FY + 0.34, rowH: 0.06, amp: 0.016, erosion: 0.03, seed: 6120 + lz * 10 }));
    laid.push(prism(S, { outline: rect(B.x, B.z, 0.26, 0.82, B.yaw + 0.02), y0: FY + 0.34, y1: FY + 0.47, rowH: 0.07, amp: 0.012, erosion: 0.022, seed: 6122,
      capRow: ROW.FLOOR, capCoord: (p) => Math.abs((p.x - B.x) * c - (p.z - B.z) * s) * 1.6 + 0.3 }));
    box({ x: B.x, z: B.z, hx: 0.27, hz: 0.83, yaw: B.yaw, y0: FY - 1, y1: FY + 0.47, walkable: true, tag: 'pits-bench' });
  }

  // ---------------------------------------------------------------- the clay bed in the tank (theirs: the clay they came for)
  {
    // (finer toward the west end, where it is out of the water and cracked, and his hand goes)
    const I = T.in, nu = 54, nv = 22;
    const g = new THREE.BufferGeometry(), pos = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const lx = I.x0 + (I.x1 - I.x0) * (i / nu) ** 1.7, lz = I.z0 + (I.z1 - I.z0) * j / nv;
      pos.push(T.x + lx - O.x, bedY(lx, lz) - FY, T.z + lz - O.z);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const wy = WATER_Y - FY;
    big.push([prim(g, (lp, ln, c) => {
      const above = lp.y - wy, lx = lp.x + O.x - T.x, lz = lp.z + O.z - T.z;
      if (above < 0) { c.copy(PAL.wet).lerp(PAL.dark, smoothstep(0, -0.2, above) * 0.5); return 0.4; }            // under the water: wet, dark
      // above it: damp at the waterline, drying paler up the shelf, and cracked into plates where it has dried
      c.copy(PAL.damp).lerp(PAL.dry, smoothstep(0.0, 0.07, above));
      const cr = Math.abs(noise3(lx * 26, 0.5, lz * 26) - 0.5) < 0.035 || Math.abs(noise3(lx * 17 + 9, 1.5, lz * 17) - 0.5) < 0.03;
      if (above > 0.035 && cr) c.lerp(PAL.crack, 0.65);
      c.lerp(PAL.dust, 0.25 * smoothstep(0.05, 0.08, above) * noise3(lx * 9, 2, lz * 9));
      return above < 0.025 ? 0.38 : 0.95;
    }), new THREE.Matrix4(), 0.1]);
  }

  // ---------------------------------------------------------------- the slaking pan: dry, its clay dried into curled plates, sand in it
  {
    const px = T.x + (T.pan.x0 + T.pan.x1) / 2, hw = (T.pan.x1 - T.pan.x0) / 2, hd = T.in.z1;
    big.push([prim(new THREE.PlaneGeometry(hw * 2, hd * 2).rotateX(-Math.PI / 2), PAL.crack, 1), place(px, T.z, 0, 0.2), 0.1]);
    const rng = makeRng(6200), plate = new THREE.CylinderGeometry(1, 1, 0.016, 6, 1), d = 0.1;
    for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) {
      const x = (i + (j & 1) * 0.5) * d * 0.866 + (rng() - 0.5) * 0.016, z = j * d * 0.75 + (rng() - 0.5) * 0.016;
      if (Math.abs(x) > hw - 0.04 || Math.abs(z) > hd - 0.04) continue;
      const g = plate.clone(), Pp = g.attributes.position, k = [0, 1, 2, 3, 4, 5].map(() => 0.88 + 0.2 * rng());
      for (let v = 0; v < Pp.count; v++) { const qx = Pp.getX(v), qz = Pp.getZ(v); if (Math.hypot(qx, qz) > 0.5) { const kk = k[Math.round((Math.atan2(qx, qz) / TAU) * 6 + 6) % 6]; Pp.setXYZ(v, qx * kk, Pp.getY(v) + 0.006, qz * kk); } }
      g.computeVertexNormals();
      big.push([prim(g, PAL.terra.clone().lerp(PAL.pale, 0.42 + 0.14 * rng()), 0.97), place(px + x, T.z + z, rng(), 0.212, [d / Math.sqrt(3) * 0.99, 1, d / Math.sqrt(3) * 0.99], [(rng() - 0.5) * 0.08, (rng() - 0.5) * 0.08]), 0.15]);
    }
  }

  // ---------------------------------------------------------------- the windbreak: blocks of their clay, dried in the sun, stacked
  const prints = { pos: [], uv: [], idx: [] };
  {
    const R = WINDBREAK, rng = makeRng(6300), BL = 0.31, BH = 0.135, span = R.a0 - R.a1, len = span * R.R, n = Math.round(len / BL);
    // how many courses still stand along it (0..1 from a0 to a1): four in the middle, fewer toward the ends
    const courses = (t) => Math.max(1, Math.min(4, Math.round(4.6 - 5 * Math.abs(t - 0.45) ** 1.4 - (t < 0.12 ? 1 : 0))));
    const blk = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);
    const block = (seed) => {
      const g = blk.clone(), Pp = g.attributes.position, r = makeRng(seed);
      for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i), z = Pp.getZ(i), corner = Math.abs(x) + Math.abs(y) + Math.abs(z) > 1.2 ? 0.86 : 1; Pp.setXYZ(i, x * corner * (1 + (r() - 0.5) * 0.06), y * corner, z * corner * (1 + (r() - 0.5) * 0.08)); }
      g.computeVertexNormals();
      const tone = 0.9 + 0.16 * r(), hue = r();
      return prim(g, (lp, ln, c) => {
        c.copy(PAL.block).lerp(PAL.terra, 0.25 * hue).multiplyScalar(tone * (0.94 + 0.1 * noise3(lp.x * 9 + seed, lp.y * 9, lp.z * 9)));
        if (ln.y > 0.5) c.lerp(PAL.dust, 0.35);                         // sand settled on the tops
        if (lp.y < -0.3) c.lerp(PAL.umber, 0.18);                       // the foot, darker
        return 0.96;
      });
    };
    const cols = [];
    for (let k = 0; k < 4; k++) {
      const off = (k & 1) * 0.5;
      for (let i = 0; i < n; i++) {
        const t = (i + off + 0.5) / n; if (t > 1) continue;
        if (k >= courses(t)) continue;
        if ((k === 3 && rng() < 0.18) || (k === 2 && rng() < 0.06)) continue;       // gone from the top
        const a = R.a0 - span * t, p = wb(a, R.R + (rng() - 0.5) * 0.02), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)) + (rng() - 0.5) * 0.08;   // its length along the run
        const y = BH * (k + 0.5) + 0.005 * k, sx = BL * (0.92 + rng() * 0.08);
        big.push([block(6310 + k * 40 + i), place(p.x, p.z, yaw, y, [sx, BH * 0.97, R.t]), 0.35]);
        cols.push({ a, k });
        // an open hand pressed into its face toward the hearth, as each one was made (on most of them)
        if (rng() < 0.7) {
          const ix = -Math.cos(a), iz = -Math.sin(a), q = wb(a, R.R - R.t / 2 - 0.004), kind = rng() < 0.5 ? 0 : 1, rot = (rng() - 0.5) * 0.7;
          const ux = iz, uz = -ix, s = 0.055 + rng() * 0.012, sl = (rng() - 0.5) * 0.06;            // u × v faces the hearth
          const u = [ux * Math.cos(rot), Math.sin(rot), uz * Math.cos(rot)], v = [-ux * Math.sin(rot), Math.cos(rot), -uz * Math.sin(rot)];
          decalQuad(prints, q.x + ux * sl, FY + y, q.z + uz * sl, u, v, s, kind);
        }
      }
    }
    // three that fell, one on the lee side, two out in the sand on the wind's side, half drifted over
    for (const [a, r, dy, ry, tl2] of [[2.95, 1.0, 0.06, 0.6, [0.1, 0.25]], [3.35, 1.75, 0.03, 1.9, [0.3, -0.2]], [2.2, 1.8, 0.02, 0.2, [0.05, 0.4]]]) {
      const p = wb(a, r); big.push([block(6390 + a * 10), place(p.x, p.z, ry, dy + BH * 0.4, [BL * 0.95, BH, R.t], tl2), 0.35]);
    }
    // collision: the run in a few straight pieces, as high as it stands
    const pieces = 5;
    for (let i = 0; i < pieces; i++) {
      const t0 = i / pieces, t1 = (i + 1) / pieces, a0 = R.a0 - span * t0, a1 = R.a0 - span * t1, p0 = wb(a0), p1 = wb(a1), cx = (p0.x + p1.x) / 2, cz = (p0.z + p1.z) / 2;
      const hgt = BH * Math.max(courses(t0), courses(t1), courses((t0 + t1) / 2));
      box({ x: cx, z: cz, hx: Math.hypot(p1.x - p0.x, p1.z - p0.z) / 2 + 0.04, hz: R.t / 2 + 0.03, yaw: Math.atan2(-(p1.z - p0.z), p1.x - p0.x), y0: FY - 1, y1: FY + hgt, walkable: false, tag: 'pits-windbreak' });
    }
    out.windTop = [];                                 // where the wind lifts sand off its top (fx.js)
    for (let i = 0; i < 6; i++) { const t = 0.2 + i * 0.12, a = R.a0 - span * t, p = wb(a, R.R + 0.1); out.windTop.push(new THREE.Vector3(p.x, FY + BH * courses(t) + 0.02, p.z)); }
  }

  // ---------------------------------------------------------------- the tally block, set on edge at the windbreak's end
  {
    const a = TALLY.a, yaw = Math.atan2(-Math.cos(a), -Math.sin(a)) + 0.12, hw = 0.2, hh = 0.17, th = 0.09;
    const g = new THREE.BoxGeometry(hw * 2, hh * 2, th, 2, 2, 1);
    { const Pp = g.attributes.position; for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i); if (Math.abs(x) > hw * 0.9 && Math.abs(y) > hh * 0.9) { Pp.setX(i, x * 0.93); Pp.setY(i, y * 0.95); } } g.computeVertexNormals(); }
    big.push([prim(g, (lp, ln, c) => { c.copy(PAL.block).lerp(PAL.pale, 0.2).multiplyScalar(0.95 + 0.08 * noise3(lp.x * 12, lp.y * 12, lp.z * 12)); if (ln.y > 0.5) c.lerp(PAL.dust, 0.4); return 0.95; }), place(TALLY.x, TALLY.z, yaw, hh - 0.01, 1, [-0.05, 0]), 0.35]);
    // its face toward the hearth: the dots
    const c = Math.cos(yaw), s = Math.sin(yaw), nx = s, nz = c;                // local +z (the face toward the hearth) in the world
    const toH = (HEARTH.x - TALLY.x) * nx + (HEARTH.z - TALLY.z) * nz, sg = toH > 0 ? 1 : -1;
    const u = [c * sg, 0, -s * sg], v = [0, 1, 0];
    decalQuad(prints, TALLY.x + nx * sg * (th / 2 + 0.004), FY + hh - 0.01, TALLY.z + nz * sg * (th / 2 + 0.004), u, v, 0.17, 3);
    box({ x: TALLY.x, z: TALLY.z, hx: hw, hz: th / 2 + 0.02, yaw, y0: FY - 1, y1: FY + hh * 2, walkable: false, tag: 'pits-tally' });
  }

  // ---------------------------------------------------------------- their hearth, dark now, and two seats in its lee
  {
    const H = HEARTH, rng = makeRng(6400), st = new THREE.DodecahedronGeometry(0.07, 1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + rng() * 0.15, r = 0.32 + rng() * 0.03, g = st.clone().scale(1.1 + rng() * 0.4, 0.7 + rng() * 0.3, 0.9 + rng() * 0.3);
      big.push([prim(g, (lp, ln, c) => { c.copy(PAL.slate).lerp(PAL.cream, 0.25 + 0.2 * noise3(lp.x * 20 + i, lp.y * 20, lp.z * 20)); if (ln.y > 0.5) c.lerp(PAL.dust, 0.25); return 0.85; }), place(H.x + Math.cos(a) * r, H.z + Math.sin(a) * r, a, 0.03, 1, [(rng() - 0.5) * 0.3, (rng() - 0.5) * 0.3]), 0.2]);
    }
    // the crystal in it: dark, a dull grey-green
    for (let i = 0; i < 6; i++) {
      const h = 0.08 + rng() * 0.11, r = h * 0.17, g = new THREE.CylinderGeometry(r * 0.35, r, h, 6, 1).translate(0, h / 2, 0), tip = new THREE.ConeGeometry(r * 0.35, r * 0.9, 6, 1).translate(0, h + r * 0.45, 0);
      const m = place(H.x + (rng() - 0.5) * 0.12, H.z + (rng() - 0.5) * 0.12, rng() * 6, 0.0, 1, [(rng() - 0.5) * 0.7, (rng() - 0.5) * 0.7]);
      for (const p of [g, tip]) big.push([prim(p, (lp, ln, c) => { c.copy(PAL.slate).lerp(PAL.teal, 0.3).multiplyScalar(0.55 + 0.25 * Math.min(1, lp.y / h)); return 0.35; }), m, 0]);
    }
    cyl({ x: H.x, z: H.z, r: H.r0, y0: FY - 1, y1: FY + 0.1, walkable: true, tag: 'pits-hearth' });
    const seatG = () => prim(new THREE.LatheGeometry([[0, 0.13], [0.12, 0.122], [0.2, 0.135], [0.245, 0.1], [0.26, 0.04], [0.24, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 16).scale(1, 1, 0.85),
      (lp, ln, c) => { c.copy(PAL.cream).lerp(PAL.ochre, 0.3 * noise3(lp.x * 10, lp.y * 10, lp.z * 10)); if (ln.y > 0.7 && lp.y > 0.1) c.lerp(PAL.dark, 0.12); return 0.8; });
    for (const s of SEATS) { big.push([seatG(), place(s.x, s.z, s.a + Math.PI / 2), 0.3]); cyl({ x: s.x, z: s.z, r: 0.25, y0: FY - 1, y1: FY + 0.14, walkable: true, tag: 'pits-seat' }); }
  }

  // ---------------------------------------------------------------- what they carried: baskets, cords, tools, the water jar, a cup
  {
    const rng = makeRng(6500);
    const lump = new THREE.DodecahedronGeometry(0.05, 0);
    const clayLump = (seed) => prim(lump.clone().scale(1 + 0.4 * ((seed * 7) % 1), 0.75, 1), (lp, ln, c) => { c.copy(PAL.terra).lerp(PAL.pale, 0.35 + 0.1 * noise3(lp.x * 40 + seed, lp.y * 40, lp.z * 40)); return 0.97; });
    for (const [i, B] of BASKETS.entries()) {
      const over = B.kind === 'over';
      big.push([basket(i * 7), over ? place(B.x, B.z, B.yaw, 0.17, 1, [0, Math.PI / 2 - 0.06]) : place(B.x, B.z, B.yaw), 0.15]);
      cyl({ x: B.x, z: B.z, r: over ? 0.24 : 0.2, y0: FY - 1, y1: FY + (over ? 0.36 : 0.27), walkable: false, tag: 'pits-basket' });
      if (over) {   // sand blown in at its mouth, run out across the floor
        const [mx, mz] = local({ x: B.x, z: B.z, yaw: B.yaw }, 0.0, 0.0);
        small.push([prim(new THREE.SphereGeometry(0.16, 10, 4, 0, TAU, 0, Math.PI / 2).scale(1, 0.3, 0.8), sandCol, 1), place(mx + 0.12, mz + 0.05, B.yaw, 0.0)]);
        continue;
      }
      // dug clay: a mound in it, dried hard, and lumps
      const full = B.kind === 'ready' ? 0.255 : 0.17;
      big.push([prim(new THREE.SphereGeometry(0.165, 12, 5, 0, TAU, 0, Math.PI / 2).scale(1, 0.4, 1), (lp, ln, c) => { c.copy(PAL.terra).lerp(PAL.pale, 0.3 + 0.15 * noise3(lp.x * 30, lp.y * 30, lp.z * 30)); return 0.97; }), place(B.x, B.z, 0, full - 0.03), 0.1]);
      for (let k = 0; k < 4; k++) { const a = rng() * TAU, r = rng() * 0.09; small.push([clayLump(k + i), place(B.x + Math.cos(a) * r, B.z + Math.sin(a) * r, rng() * 6, full + 0.02, 0.8 + rng() * 0.5, [rng(), rng()])]); }
      // its carrying band: a wide loop from the rim, laid over the clay (it goes round the forehead, the basket on the back)
      const yaw = B.yaw, c = Math.cos(yaw), s = Math.sin(yaw), pts = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10, lx = -0.18 + t * 0.36, lz = 0.1 * Math.sin(t * Math.PI) + 0.12 * Math.sin(t * Math.PI) ** 2; pts.push([B.x + lx * c + lz * s, FY + 0.27 + 0.05 * Math.sin(t * Math.PI), B.z - lx * s + lz * c]); }
      small.push([cord(pts, 0.009, PAL.umber), new THREE.Matrix4()]);
    }
    // the cords laid ready by the basket at the sheer-legs, running to the leg they are tied round
    {
      const B = BASKETS[2], f = SHEERS.feet[0], pts = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([B.x + (f.x - B.x) * t + 0.08 * Math.sin(t * 7), FY + 0.012 + 0.27 * smoothstep(0.85, 1, t) + (t < 0.15 ? 0.25 * (1 - t / 0.15) : 0), B.z + (f.z - B.z) * t + 0.1 * Math.sin(t * 5)]); }
      small.push([cord(pts, 0.007, PAL.umber), new THREE.Matrix4()]);
      // a coil of spare cord on the ground beside it
      const coil = []; for (let k = 0; k <= 40; k++) { const a = k * 0.5, r = 0.07 + k * 0.0012; coil.push([B.x + 0.28 + Math.cos(a) * r, FY + 0.01 + k * 0.0006, B.z + 0.18 + Math.sin(a) * r]); }
      small.push([cord(coil, 0.006, PAL.umber), new THREE.Matrix4()]);
      // the tie round the leg, at their shoulder height (fx.js hangs its loose end and the beads on it)
      const ty = FY + 0.62, top = { x: SHEERS.apex.x - SHEERS.tx * 0.38, y: SHEERS.apex.y - 0.02, z: SHEERS.apex.z - SHEERS.tz * 0.38 };
      const k = (ty - (FY - 0.25)) / (top.y - (FY - 0.25)), lx = f.x + (top.x - f.x) * k, lz = f.z + (top.z - f.z) * k;   // the leg's middle at that height
      const ring = []; for (let j = 0; j <= 14; j++) { const a = j / 14 * TAU; ring.push([lx + Math.cos(a) * 0.12, ty + 0.012 * Math.sin(a * 2), lz + Math.sin(a) * 0.12]); }
      small.push([cord(ring, 0.007, PAL.umber), new THREE.Matrix4()]);
      out.tie = new THREE.Vector3(lx - SHEERS.ux * 0.12, ty - 0.01, lz - SHEERS.uz * 0.12);   // its loose end hangs on the pad's side
      // and the cord itself, from the tie up to the capstone and over its groove (fx.js hangs the rest over the drop)
      { const g = { x: SHEERS.apex.x - SHEERS.ux * 0.15, y: SHEERS.apex.y + 0.19, z: SHEERS.apex.z - SHEERS.uz * 0.15 }, pts = [];
        for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push([lx - SHEERS.ux * 0.1 + (g.x - lx + SHEERS.ux * 0.1) * t, ty + (g.y - ty) * t - 0.06 * Math.sin(t * Math.PI), lz - SHEERS.uz * 0.1 + (g.z - lz + SHEERS.uz * 0.1) * t]); }
        pts.push([SHEERS.apex.x, SHEERS.apex.y + 0.2, SHEERS.apex.z], [SHEERS.apex.x + SHEERS.ux * 0.15, SHEERS.apex.y + 0.13, SHEERS.apex.z + SHEERS.uz * 0.15]);
        small.push([cord(pts, 0.008, PAL.umber), new THREE.Matrix4()]); }
    }
    // their tools against the windbreak: two clay spades (a broad blade of fired clay on a haft), and a digging stick
    for (const [a, lean, yaw2] of [[3.18, 0.27, 0.2], [3.32, 0.29, -0.15]]) {
      const p = wb(a, WINDBREAK.R - 0.3), inward = a + Math.PI, yaw = Math.atan2(-Math.sin(inward), Math.cos(inward)) + yaw2;
      const blade = prim(new THREE.SphereGeometry(1, 10, 6).scale(0.075, 0.115, 0.014).translate(0, 0.1, 0), (lp, ln, c) => { c.copy(PAL.terra).lerp(PAL.dark, lp.y < 0.04 ? 0.2 : 0); if (lp.y < 0.02) c.lerp(PAL.pale, 0.25); return 0.7; });
      const haft = prim(new THREE.CylinderGeometry(0.012, 0.014, 0.5, 6).translate(0, 0.43, 0), (lp, ln, c) => { c.copy(PAL.seam).lerp(PAL.umber, lp.y > 0.6 ? 0.35 : 0.1); return 0.6; });
      const m = place(p.x, p.z, yaw, 0.0, 1, [0, lean]);          // its head back against the blocks
      small.push([blade, m], [haft, m]);
    }
    {
      const B = BASKETS[1], stick = prim(new THREE.CylinderGeometry(0.016, 0.003, 0.62, 6).rotateZ(Math.PI / 2), (lp, ln, c) => { c.copy(PAL.terra).lerp(PAL.umber, 0.3); if (lp.x > 0.2) c.lerp(PAL.pale, 0.3); return 0.7; });
      small.push([stick, place(B.x - 0.3, B.z + 0.5, 1.2, 0.016)]);
    }
    // the water jar, tall and glazed, in the windbreak's shade, a cord round its neck to carry it by
    {
      big.push([vessel('tall', PAL.cream, { seed: 3, glaze: PAL.teal, dust: 0.3 }), place(JAR.x, JAR.z, 0.7, 0, 1.2), 0.45]);
      const ring = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU; ring.push([JAR.x + Math.cos(a) * 0.072 * 1.2, FY + 0.385 * 1.2, JAR.z + Math.sin(a) * 0.072 * 1.2]); }
      small.push([cord(ring, 0.006, PAL.umber), new THREE.Matrix4()]);
      cyl({ x: JAR.x, z: JAR.z, r: 0.18, y0: FY - 1, y1: FY + 0.5, walkable: false, tag: 'pits-jar' });
    }
    // a cup left on the tank's rim, by where they knelt
    small.push([vessel('cup', PAL.celadon, { seed: 11, glaze: PAL.cream }), place(...tl(-1.25, T.hz - T.t / 2), 0.3, T.top - 0.004, 1.15)]);
    // crumbs of clay where the loads were set down: by the baskets, along the way up from the ramp, at the tank
    {
      const spots = [[BASKETS[0].x, BASKETS[0].z, 0.35, 5], [BASKETS[2].x, BASKETS[2].z, 0.4, 6], [T.x + 0.9, T.z + T.hz + 0.25, 0.4, 5], [T.x - 0.7, T.z + T.hz + 0.3, 0.3, 3]];
      for (let k = 1; k < 6; k++) { const t = k / 6; spots.push([LOOP_HEAD.x + (T.x + 0.9 - LOOP_HEAD.x) * t, LOOP_HEAD.z + (T.z + 0.9 - LOOP_HEAD.z) * t, 0.3, 1]); }
      for (const [x, z, r, n] of spots) for (let k = 0; k < n; k++) {
        const a = rng() * TAU, rr = Math.sqrt(rng()) * r, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
        if (padIn(px, pz) < 0.25 || inStairWay(px, pz, 0.3)) continue;
        small.push([clayLump(rng() * 9), place(px, pz, rng() * 6, 0.01, 0.35 + rng() * 0.45, [rng(), rng()])]);
      }
    }
  }

  // ---------------------------------------------------------------- the prints of hands in the clay bed
  {
    // theirs: many, small, three and four fingers; most along the shelf where it comes out of the water, some
    // under it (pressed when the water was lower), the fingers pointing away from the side they knelt at
    const rng = makeRng(6600), list = [];
    for (let i = 0; i < 120 && list.length < 18; i++) {
      const lx = -1.36 + rng() * 1.05, side = rng() < 0.62 ? 1 : -1, lz = side * (0.12 + rng() * 0.22);
      if (Math.hypot(lx - MINE.lx, lz - MINE.lz) < 0.2 || list.some((p) => Math.hypot(p.lx - lx, p.lz - lz) < 0.13)) continue;
      list.push({ lx, lz, yaw: (side > 0 ? 0 : Math.PI) + (rng() - 0.5) * 0.8, s: 0.06 + rng() * 0.012, k: rng() < 0.5 ? 0 : 1 });
    }
    out.prints = list;
    const lift = (x, z) => bedY(x - T.x, z - T.z) + 0.003;
    const add = (L, p, k) => {
      // fingers (v) toward -z for a hand from the south side (yaw 0), turned by yaw
      const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), v = [sy, 0, -cy], u = [cy, 0, sy];
      decalQuad(L, T.x + p.lx, 0, T.z + p.lz, u, v, p.s, k, lift);
    };
    for (const p of list) add(prints, p, p.k);
    const mine = { pos: [], uv: [], idx: [] };
    add(mine, MINE, 2);
    const tex = printTextures();
    const mat = new THREE.MeshStandardMaterial({ color: '#4a3626', roughness: 0.6, transparent: true, alphaMap: tex.alpha, normalMap: tex.normal, normalScale: new THREE.Vector2(1.2, 1.2), opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const pm = new THREE.Mesh(decalGeo(prints), mat); pm.name = 'pits-rest-prints'; pm.renderOrder = 1; pm.receiveShadow = true; group.add(pm); out.printsMesh = pm;
    const mm = new THREE.Mesh(decalGeo(mine), mat.clone()); mm.material.opacity = 0; mm.name = 'pits-rest-his-print'; mm.renderOrder = 1; mm.visible = false; group.add(mm); out.mine = mm;
  }

  // ---------------------------------------------------------------- the water standing in the tank (fx.js draws it and moves it)
  {
    const I = T.in, w = I.x1 - I.x0, d = I.z1 - I.z0;
    out.water = { x: T.x + (I.x0 + I.x1) / 2, z: T.z + (I.z0 + I.z1) / 2, y: WATER_Y, hw: w / 2, hd: d / 2 };
  }

  // ---------------------------------------------------------------- the laid stone
  { const m = new THREE.Mesh(mergeSed(laid), archMat); m.name = 'pits-rest-laid'; m.castShadow = true; m.receiveShadow = true; group.add(m); out.laid = m; }

  // ---------------------------------------------------------------- their two batches, the big pieces and the small
  {
    const cer = ceramicMaterial();
    const mk = (name, list, shadow) => { const m = new THREE.Mesh(bakeCeramic(list), cer); m.position.copy(out.O); m.name = name; m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m; };
    out.big = mk('pits-rest-ouren', big, true);
    out.small = mk('pits-rest-ouren-small', small, false);
  }

  // ---------------------------------------------------------------- the pad: sand, chips, wear
  {
    const rng = makeRng(6700), heaps = [];
    const ok = (x, z, r) => padIn(x, z) > r * 0.5 && !inStairWay(x, z, 0.35 + r * 0.5);
    const sandH = (x, z, rx, rz, h, yaw = 0, k = 1) => { if (ok(x, z, Math.max(rx, rz))) heaps.push([x, z, rx, rz, h, yaw, k]); };
    // the wind comes from the west, over the sand: deep against the windbreak's back, and in its lee a long tail
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, a = WINDBREAK.a0 - (WINDBREAK.a0 - WINDBREAK.a1) * t, p = wb(a, WINDBREAK.R + 0.3 + rng() * 0.1), mid = 1 - Math.abs(t - 0.45) * 1.6;
      sandH(p.x, p.z, 0.3 + rng() * 0.1, 0.45 + rng() * 0.2, 0.1 + 0.14 * mid, -a, 0.98 + rng() * 0.05); }       // (rx out from the hearth, rz along the run)
    for (const t of [0.08, 0.92]) { const a = WINDBREAK.a0 - (WINDBREAK.a0 - WINDBREAK.a1) * t, p = wb(a, WINDBREAK.R); sandH(p.x + 0.5, p.z + (t < 0.5 ? -0.2 : 0.25), 0.55, 0.3, 0.05, 0.2); }
    // along the pad's west edge, either side of where the road comes on (not across it)
    const roadD = (x, z) => { const ax = ROAD_IN.x - 1.5 * (ROAD_END.x - ROAD_IN.x), az = ROAD_IN.z - 1.5 * (ROAD_END.z - ROAD_IN.z), dx = ROAD_END.x - ax, dz = ROAD_END.z - az, t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * 0.62 + (i / 25) * Math.PI * 0.95 + (rng() - 0.5) * 0.06, r = C.r - 0.35 - rng() * 0.3, x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r;
      if (roadD(x, z) < 1.7) continue;
      sandH(x, z, 0.28 + rng() * 0.14, 0.55 + rng() * 0.3, 0.05 + rng() * 0.07, -a, 0.96 + rng() * 0.06);           // (long along the edge)
    }
    // blown in along the road and spread out where it ends
    for (let k = 0; k < 5; k++) { const t = 0.15 + k * 0.2, x = ROAD_IN.x + (ROAD_END.x - ROAD_IN.x) * t + (rng() - 0.5) * 0.6, z = ROAD_IN.z + (ROAD_END.z - ROAD_IN.z) * t; sandH(x + 0.4, z, 0.5 + rng() * 0.3, 0.6, 0.02 + rng() * 0.02, 0.3, 1.03); }
    // against the tank's west end (the wind's side) and in tails in the lee of everything that stands
    sandH(T.x - T.hx - 0.2, T.z, 0.3, 0.7, 0.14, 0, 1);
    for (const [x, z, r] of [[T.x + T.hx, T.z, 0.6], [SHEERS.feet[0].x, SHEERS.feet[0].z, 0.2], [SHEERS.feet[1].x, SHEERS.feet[1].z, 0.2], [BENCH.x, BENCH.z, 0.45], [JAR.x, JAR.z, 0.2], [BASKETS[0].x, BASKETS[0].z, 0.2], [BASKETS[2].x, BASKETS[2].z, 0.2], [HEARTH.x, HEARTH.z, 0.35], [TALLY.x, TALLY.z, 0.2]]) {
      sandH(x + r * 0.6 + 0.3, z, 0.42, r * 0.6 + 0.14, 0.045, 0); sandH(x + r * 0.6 + 0.8, z + 0.04, 0.45, r * 0.4 + 0.1, 0.022, 0);
    }
    // in the slaking pan, and a little in the hearth ring
    sandH(T.x + (T.pan.x0 + T.pan.x1) / 2 - 0.1, T.z - 0.15, 0.3, 0.25, 0.06 + 0.2, 0.4);
    sandH(HEARTH.x - 0.05, HEARTH.z, 0.22, 0.22, 0.04);
    const hemi = new THREE.SphereGeometry(1, 10, 4, 0, TAU, 0, Math.PI / 2);
    const hp = new THREE.InstancedMesh(hemi, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), heaps.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    heaps.forEach(([x, z, rx, rz, h, yaw, k], i) => {
      // (the one in the slaking pan sits on its plates)
      const inPan = x > T.x + T.div && x < T.x + T.hx && Math.abs(z - T.z) < T.hz, y0 = inPan ? FY + 0.2 : FY - 0.012;
      e.set(0, yaw, 0); q.setFromEuler(e); m.compose(v.set(x, y0, z), q, sc.set(rx, inPan ? 0.06 : h, rz)); hp.setMatrixAt(i, m); hp.setColorAt(i, c.copy(sandCol).multiplyScalar(k * (0.95 + rng() * 0.06)));
    });
    hp.receiveShadow = true; hp.castShadow = false; hp.name = 'pits-rest-drifts'; group.add(hp); out.drifts = hp;

    // chips and pebbles about the pad (fewer where feet went: the middle, and the ways across it)
    const chip = stratify(new THREE.DodecahedronGeometry(0.05, 0).scale(1.2, 0.55, 0.9), S, { row: ROW.STONE, amp: 0.005, erosion: 0.01, seed: 6710, coord: (p) => p.y * 5 + 2 });
    const NP = 70, peb = new THREE.InstancedMesh(chip, stoneMat, NP); let n = 0;
    const things = [[T.x, T.z, T.hx + 0.3], [HEARTH.x, HEARTH.z, 1.6], [BENCH.x, BENCH.z, 1.0], [SHEERS.M.x, SHEERS.M.z, 1.0]];
    const onLine = (x, z) => LINES.some(([, a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 0.6; });
    for (let t = 0; t < 900 && n < NP; t++) {
      const a = rng() * TAU, rr = Math.sqrt(rng()) * (C.r - 0.25), x = C.x + Math.cos(a) * rr, z = C.z + Math.sin(a) * rr;
      if (!ok(x, z, 0.1) || things.some(([tx, tz, r]) => Math.hypot(x - tx, z - tz) < r && Math.abs(x - tx) < r)) continue;
      if (onLine(x, z) && rng() < 0.85) continue;
      e.set(rng() * 0.4, rng() * 6.28, rng() * 0.4); q.setFromEuler(e); const s = 0.5 + rng() * 1.3;
      m.compose(v.set(x, FY - 0.004, z), q, sc.set(s, s, s)); peb.setMatrixAt(n++, m);
    }
    peb.count = n; peb.receiveShadow = true; peb.castShadow = false; peb.name = 'pits-rest-chips'; group.add(peb); out.chips = peb;

    // wear: where feet and knees came down a thousand times
    const tex = (() => {
      const nn = 32, d = new Uint8Array(nn * nn * 4);
      for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) {
        const u = (i + 0.5) / nn * 2 - 1, w = (j + 0.5) / nn * 2 - 1, r = Math.hypot(u, w);
        const grain = 0.75 + 0.25 * Math.sin(i * 1.7 + Math.sin(j * 0.9) * 2) * Math.sin(j * 1.3 + i * 0.4);
        d.fill(Math.round(255 * Math.max(0, 1 - r * r) ** 1.4 * grain), (j * nn + i) * 4, (j * nn + i) * 4 + 4);
      }
      const t = new THREE.DataTexture(d, nn, nn, THREE.RGBAFormat); t.needsUpdate = true; return t;
    })();
    const wearList = [
      [KNEEL.x, KNEEL.z - 0.12, 0.5, 0.42, 0],                                        // at the tank, where they knelt to reach the clay
      [T.x + 0.95, T.z + T.hz + 0.35, 0.6, 0.4, 0],                                    // at the slaking pan, where the loads were tipped in
      [HEARTH.x + 0.7, HEARTH.z - 0.1, 0.5, 0.45, 0.3],                                // before the hearth
    ];
    // a trodden way up from the ramp's head to the slaking pan, and from the road to the hearth
    for (let k = 1; k < 6; k++) { const t = k / 6, x = LOOP_HEAD.x + (T.x + 0.95 - LOOP_HEAD.x) * t, z = LOOP_HEAD.z + (T.z + T.hz + 0.5 - LOOP_HEAD.z) * t; if (ok(x, z, 0.4)) wearList.push([x, z, 0.38, 0.6, Math.atan2(T.x - LOOP_HEAD.x, T.z - LOOP_HEAD.z)]); }
    for (let k = 1; k < 4; k++) { const t = k / 4, x = ROAD_END.x + (HEARTH.x + 0.6 - ROAD_END.x) * t, z = ROAD_END.z + (HEARTH.z - 0.5 - ROAD_END.z) * t; wearList.push([x, z, 0.36, 0.5, 0.6]); }
    const wear = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.35, alphaMap: tex, transparent: true, opacity: 0.18, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), wearList.length + 1);
    wearList.forEach(([x, z, sx, sz, yaw], i) => { q.setFromAxisAngle(v.set(0, 1, 0), yaw); m.compose(v.set(x, FY + 0.02, z), q, sc.set(sx, 1, sz)); wear.setMatrixAt(i, m); });
    // and the bench's seat, worn smooth
    q.setFromAxisAngle(v.set(0, 1, 0), BENCH.yaw); m.compose(v.set(BENCH.x, FY + 0.485, BENCH.z), q, sc.set(0.3, 1, 1.0)); wear.setMatrixAt(wearList.length, m);
    wear.receiveShadow = true; wear.renderOrder = 1; wear.name = 'pits-rest-wear'; wear.computeBoundingSphere(); group.add(wear); out.wear = wear;
  }

  return out;
}

/** A soft round dot (no canvas needed). */
export function dotTexture(n = 16, pow = 2) {
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2), a = Math.max(0, 1 - r ** pow);
    d.set([255, 255, 255, Math.round(255 * a)], (j * n + i) * 4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
}
