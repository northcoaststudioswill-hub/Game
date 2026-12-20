// Brann's dome, the rest in Ahn-Meru: everything in it that keeps still (see ../rest.js for what it does, and
// notes/meru-rest.md for what it is). The level part builds the caved shell round it and leaves the floor flat
// and bare inside REST.r; everything inside is built here.
//
// What the Ouren made (Brann's kiln, bench, rack, hearth, pots, tools, beads) is sculpted with their own tools
// (hollowfolk/sdf.js, mesher.js) and drawn in their own material (hollowfolk/material.js), the way the Hollow and
// the Clay Shelf are, so it reads as the same hands' work: all of it baked into two batches, the big pieces and
// the small ones (the small ones are not drawn from far off). What the Makers left (Kolu's song-stone, which is
// of the road's make, and the pieces of the dome's shell that fell in) is laid stone, in one batch. Sand, chips
// and wear are instanced. Collision is a few plain boxes and cylinders.
//
// The Ouren batches are built in a frame of their own round the rest's centre (O, on the floor), so their
// material's fine grain (taken from object space) stays crisp.
//
// Bearings are measured as everywhere in sedgen.js: a = atan2(dx, dz) about the rest's centre, so a = 0 is +z,
// a = ±π is -z, a = -π/2 is -x (toward the way in), a = +π/2 is +x (the door, and the spire beyond it).

import * as THREE from 'three';
import { makeRng, fbm2, TAU } from '../../core/math.js';
import { ROW, stratify, mergeSed } from '../../world/strata.js';
import { meshFieldG, fieldAOG, slice, runSync } from '../../hollowfolk/mesher.js';
import { ellipsoid, cone, tunnel, smin, smax, fbm3, noise3, roundBox, torus } from '../../hollowfolk/sdf.js';
import { ceramicMaterial } from '../../hollowfolk/material.js';
import { REST, DOOR, WAY_IN, LOOP } from '../plan.js';

export const FY = REST.y;                                   // the floor, level everywhere inside REST.r
const C = REST;
export const at = (a, r) => [C.x + Math.sin(a) * r, C.z + Math.cos(a) * r];
export const bearing = (x, z) => Math.atan2(x - C.x, z - C.z);
const P = (a, r, o = {}) => { const [x, z] = at(a, r); return { a, r, x, z, ...o }; };
/** Facing the rest's centre from (x, z), as a yaw for a thing whose front is its local +x (as the Ouren build). */
const yawToCentre = (x, z) => Math.atan2(-(C.z - z), C.x - x);

/** The ways in and out of the dome (the level part cuts them in the shell): bearings, from plan.js. */
const WEST = WAY_IN.find((p) => p.id === 'rest-west'), SOUTH = LOOP.find((p) => p.id === 'rest-north');
export const OPEN = { west: bearing(WEST.x, WEST.z), loop: bearing(SOUTH.x, SOUTH.z), door: bearing(DOOR.x, DOOR.z) };

/** Where everything stands. Brann's kiln at the back, across from the door; the song-stone a little in front of
 *  it; the hearth and the sleeping mats by the way in; the work (bench, wedging slab, clay bin, the cord frame)
 *  between the way in and the way out; the drying rack by the kiln, under the gap where the shell fell; the sherd
 *  bed on the far side, away from the kiln. */
export const KILN = P(2.8, 4.75, { r0: 0.86 });             // r0: the fire-platform's radius
KILN.yaw = yawToCentre(KILN.x, KILN.z);                       // its mouth toward the middle of the dome
KILN.dx = Math.cos(KILN.yaw); KILN.dz = -Math.sin(KILN.yaw);  // the way the mouth looks
export const STONE = P(3.13, 3.6);                            // Kolu's song-stone
export const HEARTH = P(-2.72, 4.35, { r0: 0.42 });
export const MATS = P(-2.98, 5.75);
export const BENCH = P(-1.28, 5.0);
export const SLAB = P(-0.9, 5.15);
export const BIN = P(-1.68, 5.55);
export const FRAME = P(-0.72, 5.75);                           // the cord frame, beside the work
export const RACK = P(2.18, 5.25);
export const BED = P(0.92, 5.7, { r0: 0.46 });                 // the sherd bed
export const JARS = P(0.4, 5.85);
/** The gap where the shell fell in: the light comes down through it onto the rack and the floor in front of it. */
export const GAP = P(2.05, 4.3, { top: 7.2, lean: [0.55, -0.35] });
for (const o of [BENCH, SLAB, FRAME, RACK, MATS]) o.yaw = yawToCentre(o.x, o.z);
/** Where he is drawn again: before the kiln's mouth, facing it. */
export const RESPAWN = { x: KILN.x + KILN.dx * 2.0, z: KILN.z + KILN.dz * 2.0 };
RESPAWN.yaw = Math.atan2(KILN.x - RESPAWN.x, KILN.z - RESPAWN.z);
/** Where he kneels at the stone (the reach puts him about here). */
export const KNEEL = { x: STONE.x + 0.15, z: STONE.z + 0.85 };

/** Walking lines that must stay clear (tests): from each way in to the middle and on, and straight across. */
const inner = (a, r = 6.3) => at(a, r);
export const LINES = [
  ['west-mid', inner(OPEN.west), [C.x, C.z]], ['mid-door', [C.x, C.z], [DOOR.x - 0.5, DOOR.z]], ['mid-loop', [C.x, C.z], inner(OPEN.loop)],
  ['west-door', inner(OPEN.west), [DOOR.x - 0.5, DOOR.z]], ['west-loop', inner(OPEN.west), inner(OPEN.loop)], ['loop-door', inner(OPEN.loop), [DOOR.x - 0.5, DOOR.z]],
  ['respawn-mid', [RESPAWN.x, RESPAWN.z], [C.x, C.z]], ['respawn-west', [RESPAWN.x, RESPAWN.z], inner(OPEN.west)], ['respawn-door', [RESPAWN.x, RESPAWN.z], [DOOR.x - 0.5, DOOR.z]],
  ['respawn-kneel', [RESPAWN.x, RESPAWN.z], [KNEEL.x, KNEEL.z]],
];

const col = (h) => new THREE.Color(h);
/** Their palette (hollow.js), and Brann's own red (roster.js), and what time does to unfired clay. */
const PAL = { cream: col('#dccbab'), sand: col('#cdb38c'), ochre: col('#c29a5e'), terra: col('#ad6a48'), rose: col('#c79d8f'), teal: col('#6d9b96'), umber: col('#6c4c37'), dark: col('#4a3a2e'), slate: col('#8f8d84'),
  brann: col('#b0603f'), brannDeep: col('#984f33'), seam: col('#dcbd93'), pale: col('#e2d7c3'), dust: col('#d6c6a8'), crack: col('#5a4636') };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ their make: pieces for the ceramic batches

/** Mesh a field into a piece of their make (as hollow.js sculpts): paint(x, y, z, n, c) sets c and returns roughness.
 *  A generator, sliced as the mesher is (it yields when mesher.js slice.deadline has passed). */
function* sculpt(f, min, max, cell, paint, aoScale = 0.06) {
  const m = yield* meshFieldG(f, min, max, cell), Pp = m.position, N = m.normal, V = Pp.length / 3;
  const ao = yield* fieldAOG(f, Pp, N, aoScale);
  const colA = new Float32Array(V * 3), ro = new Float32Array(V), aoA = new Float32Array(V), c = new THREE.Color(), n = new THREE.Vector3();
  for (let v = 0; v < V; v++) {
    if ((v & 511) === 0 && performance.now() > slice.deadline) yield;
    n.set(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
    const r = paint(Pp[v * 3], Pp[v * 3 + 1], Pp[v * 3 + 2], n, c);
    c.multiplyScalar(1 - ao[v] * 0.3);
    colA[v * 3] = c.r; colA[v * 3 + 1] = c.g; colA[v * 3 + 2] = c.b; ro[v] = r ?? 0.9; aoA[v] = 1 - ao[v] * 0.85;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Pp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(colA, 3)); g.setAttribute('aRough', new THREE.BufferAttribute(ro, 1)); g.setAttribute('aAO', new THREE.BufferAttribute(aoA, 1));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  return g;
}

/** A plain geometry made a piece of their make: paint(lp, ln, c) sets c and may return roughness; the hollows
 *  (faces that look down, or in toward the axis low down) take a little occlusion. */
function prim(geo, paint, rough = 0.85) {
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
  for (const [g, m, craze = 0.55] of list) {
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
/** A matrix in the batch's frame for something standing at world (x, z), dy above the floor, turned by yaw. */
function place(x, z, yaw = 0, dy = 0, s = 1, tilt = [0, 0]) {
  _e.set(tilt[0], yaw, tilt[1], 'YXZ'); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_v.set(x - C.x, dy, z - C.z), _q, typeof s === 'number' ? _s.set(s, s, s) : _s.set(s[0], s[1], s[2]));
}
/** Offsets in a thing's own frame (local +x its front) to world x, z. */
const local = (o, lx, lz) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };

/** A crack painted on a pot: a wandering line down from its lip at angle th0 (about its axis). */
const crackAt = (lp, th0, y0, y1, w = 0.012) => { const th = Math.atan2(lp.x, lp.z), d = Math.abs(((th - th0 - 0.18 * Math.sin(lp.y * 46 + th0) + 3 * Math.PI) % TAU) - Math.PI); return lp.y > y0 && lp.y < y1 && d * Math.hypot(lp.x, lp.z) < w; };

/** A small vessel by lathe, of the Hollow's two kinds and a tall storage jar. */
function vesselGeo(kind) {
  const prof = {
    jar: [[0, 0], [0.06, 0.0], [0.09, 0.04], [0.1, 0.1], [0.085, 0.16], [0.05, 0.19], [0.045, 0.21], [0.052, 0.22], [0.04, 0.22], [0.035, 0.19], [0.07, 0.16], [0.08, 0.1], [0.075, 0.04], [0.05, 0.015], [0, 0.015]],
    bowl: [[0, 0], [0.07, 0.0], [0.12, 0.03], [0.15, 0.07], [0.152, 0.075], [0.138, 0.072], [0.11, 0.035], [0.06, 0.015], [0, 0.015]],
    tall: [[0, 0], [0.08, 0], [0.13, 0.06], [0.155, 0.16], [0.15, 0.27], [0.11, 0.35], [0.07, 0.39], [0.075, 0.42], [0.062, 0.42], [0.058, 0.39], [0.1, 0.35], [0.14, 0.27], [0.145, 0.16], [0.12, 0.06], [0.07, 0.02], [0, 0.02]],
    cup: [[0, 0], [0.03, 0.0], [0.042, 0.012], [0.048, 0.05], [0.05, 0.072], [0.044, 0.074], [0.041, 0.052], [0.034, 0.016], [0, 0.012]],
  }[kind];
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), kind === 'tall' ? 18 : 14);
  g.computeVertexNormals(); return g;
}

/** A glazed or unfired vessel: base colour, glaze over the top, the inside darker; options for pale (unfired and
 *  gone pale), a crack, and dust. */
function vessel(kind, base, o = {}) {
  const g = vesselGeo(kind), seed = o.seed || 0, hTop = { jar: 0.22, bowl: 0.075, tall: 0.42, cup: 0.074 }[kind];
  const b = base.clone(); if (o.pale) b.lerp(PAL.pale, o.pale);
  return prim(g, (lp, ln, c) => {
    c.copy(b).multiplyScalar(0.92 + 0.16 * noise3(lp.x * 40 + seed, lp.y * 40, lp.z * 40));
    const inside = lp.x * ln.x + lp.z * ln.z < 0;
    if (inside) c.multiplyScalar(o.pale ? 0.86 : 0.7);
    if (o.glaze && !inside && lp.y > hTop * (0.35 + 0.1 * Math.sin(Math.atan2(lp.x, lp.z) * 3 + seed))) c.lerp(o.glaze, 0.7);
    if (o.dust && ln.y > 0.3) c.lerp(PAL.dust, o.dust);
    if (o.crack !== undefined && crackAt(lp, o.crack, hTop * 0.25, hTop * 1.01, 0.009)) c.lerp(PAL.crack, 0.6);
    if (o.crack2 !== undefined && crackAt(lp, o.crack2, hTop * 0.5, hTop * 1.01, 0.007)) c.lerp(PAL.crack, 0.6);
    return o.glaze && !inside ? 0.45 : o.pale ? 0.97 : 0.8;
  });
}

/** Fired beads, the size of a seed, as Brann fires them for every note sung onto a spire name. */
const BEAD_COLS = [PAL.seam, col('#c9a35c'), PAL.teal, PAL.terra, PAL.cream, col('#86ad9c'), PAL.brann];

// ------------------------------------------------------------------ the pieces (their own space, y up from the floor)

/** Brann's kiln: a squat dome on a fire-platform, its mouth at the front (local +x), a smoke hole in the crown, a
 *  band pressed round its shoulder (Hann's is the same make, plainer). */
function kilnField() {
  const dome = ellipsoid(0, 0.36, 0, 0.68, 0.64, 0.64), hollow = ellipsoid(0, 0.36, 0, 0.53, 0.5, 0.49), plat = ellipsoid(0, 0.03, 0, KILN.r0, 0.16, KILN.r0 * 0.96);
  const mouth = tunnel({ c: [0.6, 0.25, 0], rx: 0.21, ry: 0.18, dir: [1, 0, 0], flare: 1.5, half: 0.17, len: 0.28 });
  const smoke = tunnel({ c: [0, 0.97, 0], rx: 0.085, ry: 0.085, dir: [0, 1, 0], flare: 1.6, half: 0.1, len: 0.22 });
  const band = torus(0, 0.6, 0, 0.6, 0.032, 1.1), sill = roundBox(0.72, 0.13, 0, 0.12, 0.04, 0.26, 0.03);
  return (x, y, z) => {
    let v = smax(dome(x, y, z), -hollow(x, y, z), 0.03);
    v = smin(v, band(x, y, z), 0.02);
    v = smin(v, plat(x, y, z), 0.12); v = smin(v, sill(x, y, z), 0.05);
    v = smax(v, -mouth(x, y, z), 0.04); v = smax(v, -smoke(x, y, z), 0.03);
    v += (fbm3(x * 5, y * 5, z * 5) - 0.5) * 0.028;
    return smax(v, -(y + 0.04), 0.02);
  };
}
/** The crack down its back-left (seen from the mouth): a wandering line from the shoulder to the platform. */
const KILN_CRACK = (t) => [2.35 + 0.12 * Math.sin(t * 9) + 0.25 * t, 1.1 - t * 1.05];   // [angle about y, elevation] along t 0..1

/** Brann's bench: a top on two legs, the chamber he was cutting on it, half freed from its block. */
function benchField() {
  const top = roundBox(0, 0.36, 0, 0.64, 0.045, 0.27, 0.035);
  const legs = [cone([-0.5, 0.0, 0.0], [-0.44, 0.34, 0.0], 0.11, 0.07), cone([0.5, 0.0, 0.0], [0.44, 0.34, 0.0], 0.11, 0.07)];
  const block = roundBox(-0.12, 0.48, 0.0, 0.16, 0.1, 0.13, 0.02), form = ellipsoid(-0.12, 0.66, 0.0, 0.12, 0.17, 0.1);
  const chamber = tunnel({ c: [-0.1, 0.67, 0.0], rx: 0.036, ry: 0.05, dir: [0, 0, 1], flare: 0.8, half: 0.1 });
  const stock = [roundBox(0.98, 0.12, -0.3, 0.15, 0.12, 0.13, 0.03, 0.4), roundBox(1.06, 0.11, 0.02, 0.13, 0.11, 0.12, 0.03, -0.2)];
  return (x, y, z) => {
    let v = top(x, y, z);
    // the top worn down along its front edge, where his hands went
    v = smax(v, -ellipsoid(0, 0.43, 0.3, 0.5, 0.045, 0.05)(x, y, z), 0.02);
    for (const l of legs) v = smin(v, l(x, y, z), 0.05);
    let w = smin(block(x, y, z), form(x, y, z), 0.05);
    w = smax(w, -chamber(x, y, z), 0.02);
    w += (fbm3(x * 30, y * 30, z * 30) - 0.5) * 0.008 * smooth(0.5, 0.45, y);
    v = Math.min(v, w);
    for (const s of stock) v = Math.min(v, s(x, y, z) + (fbm3(x * 12, y * 12, z * 12) - 0.5) * 0.02);
    return smax(v, -(y + 0.02), 0.01);
  };
}
/** The drying rack: two slabs on three legs each end, the lower at their knee, the upper at their working height. */
function rackField() {
  const s1 = roundBox(0, 0.295, 0, 0.86, 0.036, 0.24, 0.026), s2 = roundBox(0, 0.615, 0, 0.84, 0.036, 0.21, 0.026);
  const legs = [[-0.76, -0.14], [-0.76, 0.14], [0.76, -0.14], [0.76, 0.14]].map(([x, z]) => cone([x, 0, z], [x * 0.97, 0.62, z * 0.9], 0.055, 0.04));
  return (x, y, z) => { let v = smin(s1(x, y, z), s2(x, y, z), 0.0); for (const l of legs) v = smin(v, l(x, y, z), 0.035); return smax(v + (fbm3(x * 9, y * 9, z * 9) - 0.5) * 0.01, -(y + 0.03), 0.01); };
}
/** The wedging slab: a low block on short feet, its top worn hollow by wedging; on it the last lump he worked,
 *  dried hard, with the heels of his hands still pressed into it. */
function slabField() {
  const top = roundBox(0, 0.24, 0, 0.36, 0.06, 0.25, 0.04), feet = [roundBox(-0.24, 0.09, 0, 0.08, 0.1, 0.19, 0.03), roundBox(0.24, 0.09, 0, 0.08, 0.1, 0.19, 0.03)];
  const lump = ellipsoid(0.02, 0.33, -0.02, 0.13, 0.08, 0.11), heels = [ellipsoid(0.1, 0.395, -0.06, 0.045, 0.03, 0.035), ellipsoid(0.1, 0.395, 0.04, 0.045, 0.03, 0.035)];
  return (x, y, z) => {
    let v = top(x, y, z); for (const f of feet) v = smin(v, f(x, y, z), 0.03);
    v = smax(v, -ellipsoid(0, 0.32, 0, 0.26, 0.05, 0.17)(x, y, z), 0.03);              // worn hollow
    let l = lump(x, y, z) + (fbm3(x * 22, y * 22, z * 22) - 0.5) * 0.012;
    for (const h of heels) l = smax(l, -h(x, y, z), 0.015);
    return smax(Math.min(v, l), -(y + 0.02), 0.01);
  };
}
/** A frame for cords (Umu's chime frame is the same make): two leaning posts and a bowed lintel. */
function frameField() {
  const pA = cone([-0.72, -0.05, 0], [-0.66, 1.3, 0], 0.07, 0.048), pB = cone([0.72, -0.05, 0], [0.66, 1.3, 0], 0.07, 0.048);
  const bar = roundBox(0, 0, 0, 0.82, 0.04, 0.05, 0.028), lintel = (x, y, z) => bar(x, y - 1.31 - 0.05 * (1 - Math.min(1, (x / 0.8) ** 2)), z);
  const feet = [ellipsoid(-0.72, 0.02, 0, 0.15, 0.08, 0.13), ellipsoid(0.72, 0.02, 0, 0.15, 0.08, 0.13)];
  return (x, y, z) => { let v = smin(pA(x, y, z), pB(x, y, z), 0.05); v = smin(v, lintel(x, y, z), 0.06); for (const f of feet) v = smin(v, f(x, y, z), 0.06); return smax(v + (fbm3(x * 12, y * 12, z * 12) - 0.5) * 0.008, -(y + 0.04), 0.01); };
}
/** Their hearth: a low ring of stones round a crystal (they have no fire to warm them, but they like the light). */
function hearthField() {
  const ring = torus(0, 0.05, 0, 0.31, 0.078, 0.8);
  return (x, y, z) => smax(ring(x, y, z) + (fbm3(x * 10, y * 10, z * 10) - 0.5) * 0.03 + 0.02 * Math.sin(Math.atan2(z, x) * 7), -(y + 0.02), 0.01);
}
/** A seat: a low pebble with a dished top, at their sitting height. */
const seatField = (s) => (x, y, z) => smax(smax(ellipsoid(0, 0.0, 0, 0.27 * s, 0.1, 0.23 * s)(x, y, z), -ellipsoid(0, 0.13, 0, 0.17 * s, 0.06, 0.14 * s)(x, y, z), 0.04), -(y + 0.02), 0.01) + (fbm3(x * 10, y * 10, z * 10) - 0.5) * 0.01;
// ------------------------------------------------------------------ laid stone (the Makers')

/** A song-stone of the road's make (gameplay/way.js, descent/rest/build.js): squat, wider at the foot, a groove
 *  round its shoulder. */
function songStone(seed) {
  const pts = [], r0 = 0.29, h = 0.6;
  [[0, r0], [0.12, r0 * 1.02], [0.55, r0 * 0.84], [0.7, r0 * 0.74], [0.74, r0 * 0.66], [0.78, r0 * 0.74], [0.92, r0 * 0.6], [1, r0 * 0.18]]
    .forEach(([v, r]) => pts.push(new THREE.Vector2(r, v * h)));
  const g = new THREE.LatheGeometry(pts, 16), Pp = g.attributes.position;
  for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), z = Pp.getZ(i), k = 1 + (fbm2(x * 3 + seed, z * 3, 2) - 0.5) * 0.18; Pp.setX(i, x * k); Pp.setZ(i, z * k); }
  g.computeVertexNormals();
  return { g, h };
}

/** Polyhedra and boxes made indexed, for mergeSed. */
function indexed(g) {
  if (g.index) return g;
  const n = g.attributes.position.count, idx = new (n > 65535 ? Uint32Array : Uint16Array)(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/** A piece of the dome's shell that fell in: a thick curved plate (a patch of a sphere of radius R), its edges
 *  broken. w, h: its size along the shell; t: thickness. Built round its middle, outer face up. */
function shellPlate(w, h, t, R, seed) {
  const g = new THREE.BoxGeometry(w, t, h, 7, 1, 7), Pp = g.attributes.position;
  for (let i = 0; i < Pp.count; i++) {
    let x = Pp.getX(i), y = Pp.getY(i), z = Pp.getZ(i);
    // a broken outline: pull the rim in by a noise round it
    const a = Math.atan2(z / h, x / w), k = 1 - 0.28 * fbm2(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6, 2) * Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (h / 2)) ** 3;
    x *= k; z *= k;
    // bend onto the sphere: (x, z) are arcs along it, y the depth through the shell
    const r = R + y, u = x / R, v = z / R;
    Pp.setXYZ(i, r * Math.sin(u) * Math.cos(v), r * Math.cos(u) * Math.cos(v) - R, r * Math.sin(v));
  }
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ build

/**
 * Build the rest. Returns the meshes and materials rest.js and fx.js animate, and adds colliders to world.collision.
 */
export function buildRest(world, group) {
  const S = world.strata, M = world.mats || {}, W = world.collision;
  const archMat = M.arch || new THREE.MeshStandardMaterial({ color: '#b39a7c' });
  const stoneMat = M.stone || new THREE.MeshStandardMaterial({ color: '#a08668' });
  const sandCol = (S.colors && S.colors.sand) ? S.colors.sand.clone() : new THREE.Color('#cdb48f');
  const box = (o) => W.addBox({ climbable: false, blocksCamera: false, ...o });
  const cyl = (o) => W.addCylinder({ climbable: false, blocksCamera: false, ...o });
  const big = [], small = [], laid = [];
  const out = { O: new THREE.Vector3(C.x, FY, C.z) };

  const crackPt = (t, out3) => { const [th, el] = KILN_CRACK(t); out3.set(0.68 * Math.cos(el) * Math.cos(th), 0.36 + 0.64 * Math.sin(el), -0.64 * Math.cos(el) * Math.sin(th)); return out3; };
  const cp = new THREE.Vector3(), crackD = (x, y, z) => { let d = 9; for (let k = 0; k <= 24; k++) { crackPt(k / 24, cp); d = Math.min(d, Math.hypot(x - cp.x, y - cp.y, z - cp.z)); } return d; };

  // ---------------------------------------------------------------- the kiln: what is drawn at once (its heat), and its collider
  {
    // the heat in it, once it is woken: a lining in the hollow, the fire-bed of kiln ash, the inside of the
    // mouth, and the crack; one material (its emissive is turned up in fx.js)
    const heat = [];
    const m0 = place(KILN.x, KILN.z, KILN.yaw);
    heat.push(new THREE.SphereGeometry(0.505, 18, 10).scale(1.02, 0.97, 0.94).translate(0, 0.37, 0).applyMatrix4(m0));
    const bed = new THREE.LatheGeometry([[0.47, 0.0], [0.4, 0.035], [0.26, 0.06], [0.1, 0.07], [0, 0.07]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
    heat.push(bed.translate(0, 0.17, 0).applyMatrix4(m0));
    heat.push(new THREE.CylinderGeometry(1, 1, 0.18, 14, 1, true).rotateZ(Math.PI / 2).scale(1, 0.16, 0.19).translate(0.53, 0.25, 0).applyMatrix4(m0));
    {   // the crack: a thin strip a hair off the dome
      const pts = [], nrm = [];
      for (let k = 0; k <= 16; k++) { const p = crackPt(k / 16, new THREE.Vector3()), n = new THREE.Vector3(p.x / 0.68 ** 2, (p.y - 0.36) / 0.64 ** 2, p.z / 0.64 ** 2).normalize(); pts.push(p.addScaledVector(n, 0.012)); nrm.push(n); }
      const pos = [], idx = [];
      for (let k = 0; k <= 16; k++) {
        const p = pts[k], t = (pts[Math.min(16, k + 1)].clone().sub(pts[Math.max(0, k - 1)])).normalize(), s = new THREE.Vector3().crossVectors(t, nrm[k]).normalize().multiplyScalar(0.006 * (1 - 0.6 * Math.abs(k / 8 - 1)));
        pos.push(p.x + s.x, p.y + s.y, p.z + s.z, p.x - s.x, p.y - s.y, p.z - s.z);
        if (k < 16) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      heat.push(g.applyMatrix4(m0));
    }
    const hm = new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.9, emissive: '#ff6a24', emissiveIntensity: 0, side: THREE.DoubleSide });
    const hg = mergeGeos(heat); const heatMesh = new THREE.Mesh(hg, hm); heatMesh.position.copy(out.O); heatMesh.name = 'meru-rest-kiln-heat'; group.add(heatMesh);
    out.heat = hm;
    // where the glow shows: its mouth, and the smoke hole
    out.kilnMouth = new THREE.Vector3(KILN.x + KILN.dx * 0.72, FY + 0.27, KILN.z + KILN.dz * 0.72);
    out.kilnHole = new THREE.Vector3(KILN.x, FY + 1.02, KILN.z);
    cyl({ x: KILN.x, z: KILN.z, r: 0.8, y0: FY - 1, y1: FY + 1.02, walkable: false, tag: 'meru-kiln' });
  }

  // where the cords on the frame hang from its lintel (world), how long each is and how many beads it holds (fx.js hangs them)
  {
    const yaw = FRAME.yaw - Math.PI / 2;
    const c = Math.cos(yaw), s = Math.sin(yaw), list = [[-0.5, 0.62, 23], [-0.28, 0.36, 9], [-0.05, 0.78, 31], [0.2, 0.22, 5], [0.43, 0.52, 17]];
    out.cords = list.map(([lx, len, n], i) => ({ x: FRAME.x + lx * c, z: FRAME.z - lx * s, y: FY + 1.31 - 0.05 * (1 - (lx / 0.8) ** 2) - 0.03, len, n, i, tx: c, tz: -s }));
    out.frameYaw = yaw;
  }

  { const [x, z] = at(JARS.a + 0.2, JARS.r - 0.75); out.tipped = { x, z }; }   // the storage jar gone over (the sand runs out of it)

  // ---------------------------------------------------------------- what they made: sculpted in slices (see rest.js), as the Hollow is
  out.ready = false;
  out.job = (function* () {
    // ---------------------------------------------------------------- the kiln
    {
      const kiln = yield* sculpt(kilnField(), [-0.95, -0.06, -0.92], [0.95, 1.08, 0.92], 0.05, (x, y, z, n, c) => {
        c.copy(PAL.ochre).lerp(PAL.terra, 0.35 + 0.3 * noise3(x * 6, y * 6, z * 6));
        if (y < 0.2) c.lerp(PAL.umber, 0.3);                                                         // the platform, darker clay
        c.lerp(PAL.brann, 0.55 * smooth(0.08, 0.02, Math.abs(y - 0.6)) * smooth(0.5, 0.58, Math.hypot(x, z)));   // the band: Brann's red, run thin
        if (y > 0.45 && y < 0.6 && Math.hypot(x, z) > 0.5 && noise3(x * 14, y * 9, z * 14) > 0.62) c.lerp(PAL.brannDeep, 0.5);   // where the glaze on the band ran
        if (y > 0.6) c.lerp(PAL.slate, smooth(0.6, 0.95, y) * 0.45);                                  // soot, long since gone grey
        c.lerp(PAL.dark, 0.5 * smooth(0.3, 0.45, x) * smooth(0.52, 0.36, y) * smooth(0.36, 0.22, Math.abs(z)));   // the mouth, scorched
        if (Math.hypot(x, z) < 0.5 && y < 0.36 && n.y > 0.4) c.lerp(PAL.dark, 0.85);                   // inside, on the fire-bed
        c.lerp(PAL.dark, 0.6 * smooth(0.82, 0.92, y) * smooth(0.2, 0.1, Math.hypot(x, z)));             // the smoke hole's rim
        if (y > 0.04 && y < 0.26 && n.y > 0.2) c.lerp(PAL.dust, 0.35 * smooth(0.26, 0.05, y));          // sand dust on the platform
        c.lerp(PAL.crack, 0.6 * smooth(0.05, 0.015, crackD(x, y, z)) * smooth(0.15, 0.25, y));         // the crack (its heat-strip draws the line)
        return y > 0.45 && y < 0.65 ? 0.6 : 0.9;
      }, 0.08);
      big.push([kiln, place(KILN.x, KILN.z, KILN.yaw), 0.75]);
      // the mouth-stone that stopped it during a firing, leaning against the platform beside the mouth
      const plug = yield* sculpt(roundBox(0, 0.17, 0, 0.05, 0.17, 0.2, 0.04), [-0.08, -0.02, -0.23], [0.08, 0.36, 0.23], 0.03, (x, y, z, n, c) => { c.copy(PAL.terra).lerp(PAL.dark, n.x > 0.5 ? 0.6 : 0.1); return 0.9; }, 0.04);
      { const [x, z] = local(KILN, 0.66, 0.46); big.push([plug, place(x, z, KILN.yaw + 0.25, -0.02, 1, [0, -0.32]), 0.6]); }
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- the bench, its tools, and the work on it
    {
      const B = BENCH;
      const bench = yield* sculpt(benchField(), [-0.8, -0.04, -0.5], [1.25, 0.9, 0.36], 0.034, (x, y, z, n, c) => {
        if (y > 0.4 && x > -0.32 && x < 0.08) { c.copy(PAL.terra).lerp(PAL.pale, 0.55); if (crackAt({ x: x + 0.12, y, z }, 2.4, 0.55, 0.85, 0.006)) c.copy(PAL.crack); return 0.97; }   // the work: unfired, gone pale, a crack
        if (x > 0.8) { c.copy(PAL.terra).lerp(PAL.pale, 0.45).multiplyScalar(0.95 + 0.1 * noise3(x * 30, y * 30, z * 30)); return 0.97; }   // his clay stock, dried out
        c.copy(PAL.umber).lerp(PAL.sand, 0.3 + 0.25 * noise3(x * 9, y * 9, z * 9));
        if (y > 0.38 && n.y > 0.5) c.lerp(PAL.dust, 0.25 + 0.3 * noise3(x * 7, 0, z * 7));        // sand settled on the top
        if (y > 0.36 && z > 0.2) c.lerp(PAL.dark, 0.2);                                             // the worn front edge, polished dark
        return y > 0.36 && z > 0.2 ? 0.55 : 0.88;
      }, 0.05);
      // its local +z is the front (toward the middle); B.yaw turns local +x to the centre, so turn a quarter more
      const yaw = B.yaw + Math.PI / 2;
      big.push([bench, place(B.x, B.z, yaw), 0.6]);
      box({ x: B.x + 0.22 * Math.cos(yaw), z: B.z - 0.22 * Math.sin(yaw), hx: 1.0, hz: 0.33, yaw, y0: FY - 1, y1: FY + 0.46, walkable: false, tag: 'meru-bench' });
      // on the top: his tools laid out on the right, the beads on the left
      const onTop = (lx, lz, ry = 0, dy = 0, s = 1, tilt = [0, 0]) => { const c = Math.cos(yaw), sn = Math.sin(yaw); return place(B.x + lx * c + lz * sn, B.z - lx * sn + lz * c, yaw + ry, 0.405 + dy, s, tilt); };
      // the chamber-cutter: a hooked blade of fired stone on a short haft
      { const blade = prim(new THREE.TorusGeometry(0.032, 0.005, 4, 10, Math.PI * 1.2).rotateX(Math.PI / 2), PAL.dark, 0.5), haft = prim(new THREE.CylinderGeometry(0.009, 0.011, 0.11, 6).rotateZ(Math.PI / 2).translate(0.075, 0, 0), PAL.seam, 0.7);
        small.push([blade, onTop(0.3, 0.12, 0.3, 0.006)], [haft, onTop(0.3, 0.12, 0.3, 0.006)]); }
      // a rib (a flat crescent he smoothed with), a stylus, a wire between two toggles
      small.push([prim(new THREE.CylinderGeometry(0.042, 0.042, 0.006, 12, 1, false, 0, Math.PI), PAL.cream, 0.6), onTop(0.42, 0.05, 1.1, 0.003)]);
      small.push([prim(new THREE.ConeGeometry(0.006, 0.12, 5).rotateZ(Math.PI / 2), PAL.umber, 0.6), onTop(0.18, 0.18, -0.2, 0.006)]);
      { const wire = prim(new THREE.CylinderGeometry(0.0015, 0.0015, 0.26, 3).rotateZ(Math.PI / 2), PAL.slate, 0.4), tog = prim(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 6), PAL.seam, 0.7);
        small.push([wire, onTop(0.36, -0.12, 0.15, 0.003)], [tog, onTop(0.23, -0.14, 0.15, 0.008, 1, [Math.PI / 2, 0])], [tog, onTop(0.49, -0.1, 0.15, 0.008, 1, [Math.PI / 2, 0])]); }
      // the beads: a little dish of them, fired and waiting, and a cord with the first few strung, laid down
      {
        const dish = vessel('bowl', PAL.cream, { seed: 3, glaze: PAL.teal, dust: 0.3 });
        small.push([dish, onTop(-0.45, 0.08, 0, 0, 0.55)]);
        const rng = makeRng(5100), bead = new THREE.SphereGeometry(0.0085, 6, 4);
        for (let i = 0; i < 16; i++) { const a = rng() * TAU, r = Math.sqrt(rng()) * 0.055; small.push([prim(bead.clone(), BEAD_COLS[i % BEAD_COLS.length], 0.4), onTop(-0.45 + Math.cos(a) * r, 0.08 + Math.sin(a) * r, 0, 0.012 + rng() * 0.006)]); }
        // the cord, in an easy curve across the top, six beads on it and the rest of its length bare
        const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3(-0.33 + t * 0.32, 0.004, -0.02 + 0.08 * Math.sin(t * 3.0))); }
        const curve = new THREE.CatmullRomCurve3(pts), cordG = prim(new THREE.TubeGeometry(curve, 20, 0.0022, 4, false), PAL.umber, 0.9);
        small.push([cordG, onTop(0, 0)]);
        for (let i = 0; i < 6; i++) { const p = curve.getPoint(0.06 + i * 0.045); small.push([prim(bead.clone(), BEAD_COLS[(i * 3) % BEAD_COLS.length], 0.4), onTop(p.x, p.z, 0, 0.009)]); }
      }
      // a cup of slip, dried to a crazed pan in the bottom
      small.push([vessel('cup', PAL.umber, { seed: 9, glaze: PAL.brann }), onTop(0.02, 0.17, 0, 0, 1.2)]);
      // offcuts and curls of dried clay under the bench and at its foot
      { const rng = makeRng(5150), curl = new THREE.DodecahedronGeometry(0.022, 0).scale(1.6, 0.5, 1);
        for (let i = 0; i < 18; i++) { const lx = (rng() - 0.5) * 1.3, lz = (rng() - 0.3) * 0.7; const cc = PAL.terra.clone().lerp(PAL.pale, 0.4 + rng() * 0.3);
          small.push([prim(curl.clone(), cc, 0.95), onTop(lx, lz, rng() * 6, -0.4 + 0.004, 0.6 + rng() * 0.8, [rng() * 0.6, rng() * 0.6])]); } }
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- the wedging slab, the clay bin
    {
      const slab = yield* sculpt(slabField(), [-0.42, -0.04, -0.3], [0.42, 0.44, 0.3], 0.032, (x, y, z, n, c) => {
        if (y > 0.26 && Math.hypot(x - 0.02, z + 0.02) < 0.15) { c.copy(PAL.terra).lerp(PAL.pale, 0.5); if (noise3(x * 40, y * 40, z * 40) > 0.7) c.lerp(PAL.crack, 0.6); return 0.97; }   // the last lump, dried and checked
        c.copy(PAL.slate).lerp(PAL.sand, 0.35 + 0.2 * noise3(x * 8, y * 8, z * 8));
        if (y > 0.25 && n.y > 0.6) c.lerp(PAL.terra, 0.25);                                          // clay worked into the hollow
        return y > 0.25 && n.y > 0.6 ? 0.5 : 0.9;
      }, 0.05);
      big.push([slab, place(SLAB.x, SLAB.z, SLAB.yaw), 0.3]);
      box({ x: SLAB.x, z: SLAB.z, hx: 0.38, hz: 0.27, yaw: SLAB.yaw, y0: FY - 1, y1: FY + 0.31, walkable: true, tag: 'meru-slab' });
      // the clay bin: a wide low trough, the slaked clay in it dried into curled plates
      const bin = prim(new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.31, 0.06], [0.33, 0.2], [0.345, 0.22], [0.32, 0.22], [0.3, 0.19], [0.28, 0.06], [0.2, 0.03], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 22), (lp, ln, c) => {
        c.copy(PAL.umber).lerp(PAL.ochre, 0.3 + 0.2 * noise3(lp.x * 30, lp.y * 30, lp.z * 30)); if (lp.x * ln.x + lp.z * ln.z < 0) c.multiplyScalar(0.75); return 0.85;
      });
      big.push([bin, place(BIN.x, BIN.z, 0.4), 0.5]);
      // under the plates, the dark of the cracks between them
      big.push([prim(new THREE.CircleGeometry(0.29, 20).rotateX(-Math.PI / 2), PAL.crack, 1), place(BIN.x, BIN.z, 0, 0.1), 0.2]);
      { const rng = makeRng(5250), plate = new THREE.CylinderGeometry(1, 1, 0.016, 6, 1), d = 0.1;
        // a honeycomb of plates, as slaked clay dries, each its own shape and its rim curled up a little
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
          const x = (i + (j & 1) * 0.5) * d + (rng() - 0.5) * 0.018, z = j * d * 0.866 + (rng() - 0.5) * 0.018;
          if (Math.hypot(x, z) > 0.25) continue;
          const g = plate.clone(), Pp = g.attributes.position, k = [0, 1, 2, 3, 4, 5].map(() => 0.88 + 0.2 * rng());
          for (let v = 0; v < Pp.count; v++) { const px = Pp.getX(v), pz = Pp.getZ(v), q = Math.hypot(px, pz); if (q > 0.5) { const kk = k[Math.round(((Math.atan2(px, pz) / TAU) * 6 + 6)) % 6]; Pp.setXYZ(v, px * kk, Pp.getY(v) + 0.006, pz * kk); } }
          g.computeVertexNormals();
          big.push([prim(g, PAL.terra.clone().lerp(PAL.pale, 0.36 + 0.14 * rng()), 0.97), place(BIN.x + x, BIN.z + z, 0, 0.112, [d / Math.sqrt(3) * 0.99, 1, d / Math.sqrt(3) * 0.99], [(rng() - 0.5) * 0.06, (rng() - 0.5) * 0.06]), 0.2]);
        } }
      cyl({ x: BIN.x, z: BIN.z, r: 0.35, y0: FY - 1, y1: FY + 0.24, walkable: false, tag: 'meru-bin' });
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- the drying rack, with the work still on it
    {
      const R = RACK;
      const rack = yield* sculpt(rackField(), [-0.95, -0.04, -0.3], [0.95, 0.68, 0.3], 0.04, (x, y, z, n, c) => { c.copy(PAL.umber).lerp(PAL.sand, 0.3 + 0.25 * noise3(x * 9, y * 9, z * 9)); if (n.y > 0.6) c.lerp(PAL.dust, 0.3); return 0.9; }, 0.04);
      const yaw = R.yaw - Math.PI / 2;     // its length along the wall
      big.push([rack, place(R.x, R.z, yaw), 0.5]);
      box({ x: R.x, z: R.z, hx: 0.92, hz: 0.27, yaw, y0: FY - 1, y1: FY + 0.75, walkable: false, tag: 'meru-rack' });
      const on = (lx, lz, y, ry = 0, s = 1, tilt = [0, 0]) => { const c = Math.cos(yaw), sn = Math.sin(yaw); return place(R.x + lx * c + lz * sn, R.z - lx * sn + lz * c, yaw + ry, y, s, tilt); };
      // unfired, set out to dry and never fired: gone pale, cracked, one slumped, one split and a piece off it
      const upper = [['jar', -0.66, 0.0, { crack: 0.9 }], ['bowl', -0.4, 0.02, { crack: 2.2 }], ['jar', -0.12, -0.03, { crack: 4.1, crack2: 1.0 }], ['tall', 0.18, 0.0, { crack: 5.2 }], ['jar', 0.48, 0.03, {}], ['bowl', 0.7, -0.02, { crack: 0.3 }]];
      upper.forEach(([k, lx, lz, o], i) => {
        const v = vessel(k, [PAL.rose, PAL.sand, PAL.terra][i % 3], { seed: 40 + i, pale: 0.6, dust: 0.25, ...o });
        const slump = i === 4 ? [0.12, 0.08] : [0, 0];
        small.push([v, on(lx, lz, 0.652, i * 1.3, k === 'jar' ? (i === 4 ? [1.35, 1.1, 1.35] : 1.3) : k === 'tall' ? 0.85 : 1.1, slump), 0.9]);
      });
      // chambers he had cut and set to dry: rounded hollow forms, each pierced
      const chamberPiece = (seed, rx, ry) => sculpt(((f) => (x, y, z) => smax(f(x, y, z), -tunnel({ c: [0, ry, 0], rx: rx * 0.38, ry: ry * 0.34, dir: [0, 0, 1], flare: 1, half: rx })(x, y, z), 0.01))(
        (x, y, z) => smax(ellipsoid(0, ry, 0, rx, ry, rx * 0.85)(x, y, z) + (fbm3(x * 30 + seed, y * 30, z * 30) - 0.5) * 0.004, -(y + 0.005), 0.005)), [-rx - 0.02, -0.02, -rx], [rx + 0.02, ry * 2 + 0.02, rx], 0.012,
        (x, y, z, n, c) => { c.copy(PAL.terra).lerp(PAL.pale, 0.55).multiplyScalar(0.95 + 0.08 * noise3(x * 50, y * 50, z * 50)); if (crackAt({ x, y, z }, seed, ry * 0.6, ry * 1.6, 0.004)) c.copy(PAL.crack); return 0.97; }, 0.02);
      small.push([yield* chamberPiece(1.3, 0.075, 0.07), on(-0.5, 0.0, 0.33, 0.4)], [yield* chamberPiece(2.9, 0.06, 0.058), on(-0.22, 0.05, 0.33, 1.9)]);
      // the lower shelf: bowls stacked, a jar lying on its side
      for (let k = 0; k < 3; k++) small.push([vessel('bowl', PAL.sand, { seed: 60 + k, pale: 0.6, dust: 0.2, crack: k * 2.1 }), on(0.25, 0, 0.33 + k * 0.03, k, 1 - k * 0.06)]);
      small.push([vessel('jar', PAL.terra, { seed: 70, pale: 0.55, crack: 3.3 }), on(0.58, 0.02, 0.33 + 0.1, 0.5, 1.2, [0, Math.PI / 2])]);
      // one that fell, long ago, and broke on the floor in front: pale pieces of unfired clay
      { const rng = makeRng(5300), [fx, fz] = local({ x: R.x, z: R.z, yaw }, 0.1, 0.45);
        for (let i = 0; i < 6; i++) { const g = new THREE.SphereGeometry(0.06 + rng() * 0.03, 6, 3, rng() * 6, 0.7 + rng() * 0.6, 0.5, 0.8); const geo = prim(g, (lp, ln, c) => { c.copy(PAL.terra).lerp(PAL.pale, 0.55); if (lp.x * ln.x + lp.z * ln.z < 0) c.multiplyScalar(0.8); return 0.97; });
          small.push([geo, place(fx + (rng() - 0.5) * 0.4, fz + (rng() - 0.5) * 0.3, rng() * 6, 0.05, 1, [rng() * 2, rng() * 2])]); } }
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- the hearth, its seats, the mats, the jars
    {
      const H = HEARTH;
      const hearth = yield* sculpt(hearthField(), [-0.44, -0.04, -0.44], [0.44, 0.16, 0.44], 0.03, (x, y, z, n, c) => { c.copy(PAL.slate).lerp(PAL.cream, 0.3 * noise3(x * 12, y * 12, z * 12)); if (n.y > 0.5) c.lerp(PAL.dust, 0.2); return 0.85; }, 0.04);
      big.push([hearth, place(H.x, H.z, 0.3), 0.3]);
      cyl({ x: H.x, z: H.z, r: H.r0, y0: FY - 1, y1: FY + 0.12, walkable: true, tag: 'meru-hearth' });
      // the crystal in it: dark now, a dull grey-green, and a little sand round its foot
      { const rng = makeRng(5400);
        for (let i = 0; i < 7; i++) {
          const h = 0.09 + rng() * 0.11, r = h * 0.17, g = new THREE.CylinderGeometry(r * 0.35, r, h, 6, 1).translate(0, h / 2, 0), tip = new THREE.ConeGeometry(r * 0.35, r * 0.9, 6, 1).translate(0, h + r * 0.45, 0);
          const one = mergeGeos([g, tip]);
          const p = prim(indexed(one), (lp, ln, c) => { c.copy(PAL.slate).lerp(PAL.teal, 0.3).multiplyScalar(0.55 + 0.25 * Math.min(1, lp.y / h)); return 0.35; });
          big.push([p, place(H.x + (rng() - 0.5) * 0.12, H.z + (rng() - 0.5) * 0.12, rng() * 6, 0.0, 1, [(rng() - 0.5) * 0.7, (rng() - 0.5) * 0.7]), 0]);
        } }
      // two seats on the far side, and bowls by it, one with sand blown into it
      const seat = yield* sculpt(seatField(1), [-0.3, -0.04, -0.26], [0.3, 0.12, 0.26], 0.025, (x, y, z, n, c) => { c.copy(PAL.cream).lerp(PAL.ochre, 0.3 * noise3(x * 10, y * 10, z * 10)); if (n.y > 0.7 && y > 0.06) c.lerp(PAL.dark, 0.12); return 0.8; }, 0.03);
      for (const [a, rr] of [[3.5, 0.85], [2.6, 0.9]]) { const x = H.x + Math.sin(a) * rr, z = H.z + Math.cos(a) * rr; big.push([seat, place(x, z, a), 0.3]); }
      for (const [k, colr, a, rr, o] of [['bowl', PAL.teal, 1.2, 0.72, { glaze: PAL.cream, sand: 1 }], ['bowl', PAL.rose, 4.4, 0.7, {}], ['jar', PAL.terra, 0.4, 0.8, { glaze: PAL.brann }], ['cup', PAL.cream, 1.8, 0.62, { glaze: col('#86ad9c') }]]) {
        const x = H.x + Math.sin(a) * rr, z = H.z + Math.cos(a) * rr;
        small.push([vessel(k, colr, { seed: a * 10, dust: 0.25, ...o }), place(x, z, a), 0.6]);
        if (o.sand) small.push([prim(new THREE.SphereGeometry(0.1, 10, 4, 0, TAU, 0, Math.PI / 2).scale(1, 0.25, 1), sandCol, 1), place(x, z, 0, 0.022)]);
      }
      // the mats he slept on: woven, ochre and umber, one half rolled; sand drifted over an edge
      const matG = (rx, rz, seed) => prim(new THREE.CylinderGeometry(1, 1, 0.025, 20, 1).scale(rx, 1, rz).translate(0, 0.0125, 0), (lp, ln, c) => { c.copy(PAL.ochre).multiplyScalar(0.8 + 0.2 * Math.abs(Math.sin(lp.x * 60 + seed))); if (Math.abs(Math.sin(lp.z * 9)) > 0.93) c.lerp(PAL.umber, 0.6); return 0.98; });
      big.push([matG(0.55, 0.4, 1), place(MATS.x, MATS.z, MATS.yaw), 0.1], [matG(0.38, 0.3, 4), place(...local(MATS, 0.1, 0.6), MATS.yaw + 0.3, 0.012), 0.1]);
      { const roll = prim(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 12, 1).rotateX(Math.PI / 2), (lp, ln, c) => { c.copy(PAL.ochre).multiplyScalar(0.75 + 0.25 * Math.abs(Math.sin(Math.atan2(lp.y, lp.x) * 9))); return 0.98; });
        big.push([roll, place(...local(MATS, -0.2, -0.62), MATS.yaw + 0.1, 0.06), 0.1]); }
      // storage jars by the wall, glazed; one has gone over and the sand has run into it
      [[0, 0, 0, PAL.teal, PAL.cream], [0.12, 0.3, 0.5, PAL.umber, PAL.ochre], [-0.13, 0.33, 0.2, PAL.cream, PAL.teal]].forEach(([da, dr, ry, base, glaze], i) => {
        const x = C.x + Math.sin(JARS.a + da) * (JARS.r + dr * 0.3 - 0.15 * i), z = C.z + Math.cos(JARS.a + da) * (JARS.r + dr * 0.3 - 0.15 * i);
        const s = i === 1 ? 1.15 : 1;
        big.push([vessel('tall', base, { seed: 80 + i, glaze, dust: 0.3, crack: i === 2 ? 1.2 : undefined }), place(x, z, ry, 0, s), 0.45]);
        cyl({ x, z, r: 0.17 * s, y0: FY - 1, y1: FY + 0.44 * s, walkable: false, tag: 'meru-jar' });
      });
      { const { x, z } = out.tipped; big.push([vessel('tall', PAL.ochre, { seed: 84, glaze: PAL.brann, dust: 0.35 }), place(x, z, 1.9, 0.145, 0.95, [0, Math.PI / 2 - 0.08]), 0.45]);
        cyl({ x, z, r: 0.22, y0: FY - 1, y1: FY + 0.3, walkable: false, tag: 'meru-jar' }); }
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- the cord frame (its cords hang in fx.js)
    {
      const fr = yield* sculpt(frameField(), [-0.9, -0.06, -0.18], [0.9, 1.42, 0.18], 0.04, (x, y, z, n, c) => { c.copy(PAL.umber).lerp(PAL.ochre, 0.3 + 0.25 * noise3(x * 8, y * 8, z * 8)); if (y < 0.1) c.lerp(PAL.dust, 0.35); return 0.85; }, 0.05);
      const yaw = FRAME.yaw - Math.PI / 2;
      big.push([fr, place(FRAME.x, FRAME.z, yaw), 0.4]);
      box({ x: FRAME.x, z: FRAME.z, hx: 0.8, hz: 0.14, yaw, y0: FY - 1, y1: FY + 1.32, walkable: false, tag: 'meru-frame' });
    }

    // ---------------------------------------------------------------- the sherd bed (somewhere soft, away from the kiln)
    {
      const bed = prim(new THREE.LatheGeometry([[0, 0.07], [0.2, 0.066], [0.36, 0.05], [BED.r0, 0.02], [BED.r0 + 0.02, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24).scale(1, 1, 0.9),
        (lp, ln, c) => { c.copy(PAL.pale).lerp(PAL.dust, 0.3 * noise3(lp.x * 20, 0, lp.z * 20)); return 1; });
      big.push([bed, place(BED.x, BED.z, 0.2), 0.1]);
      { const rng = makeRng(5350), kerb = new THREE.DodecahedronGeometry(0.06, 0);
        for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + rng() * 0.1, x = Math.cos(a) * (BED.r0 + 0.05), z = Math.sin(a) * (BED.r0 * 0.9 + 0.05);
          big.push([prim(kerb.clone().scale(1.1, 0.75, 1), PAL.slate.clone().lerp(PAL.cream, 0.4 * rng()), 0.85), place(BED.x + x * Math.cos(0.2) + z * Math.sin(0.2), BED.z - x * Math.sin(0.2) + z * Math.cos(0.2), rng() * 6, 0.025, 0.8 + rng() * 0.35), 0.1]); } }
      cyl({ x: BED.x, z: BED.z, r: BED.r0 + 0.08, y0: FY - 1, y1: FY + 0.3, walkable: false, tag: 'meru-bed' });
      // three sherds laid on it, face up: curved pieces of glazed clay, the glaze outside, the body inside
      const sherd = (seed, glaze, w, h, R) => {
        const g = new THREE.SphereGeometry(R, 7, 5, -w / R / 2, w / R, Math.PI / 2 - h / R / 2, h / R);     // a patch round -x
      {   // broken edges: the square patch drawn in to an uneven round
        const Pp = g.attributes.position;
        for (let i = 0; i < Pp.count; i++) {
          const ix = i % 8, iy = Math.floor(i / 8), du = ix / 7 * 2 - 1, dv = iy / 5 * 2 - 1, r2 = Math.hypot(du, dv);
          if (r2 < 1e-6) continue;
          const an = Math.atan2(dv, du), sides = 5 + (seed | 0) % 2, sec = TAU / sides, q = ((an + seed * 1.7) % sec + sec) % sec;
          const k = Math.max(Math.abs(du), Math.abs(dv)) / r2 * Math.cos(Math.PI / sides) / Math.cos(q - sec / 2) * (0.82 + 0.3 * fbm2(Math.cos(an) * 2.2 + seed, Math.sin(an) * 2.2, 2));
          const ph = du * k * w / R / 2, th = Math.PI / 2 + dv * k * h / R / 2;
          Pp.setXYZ(i, -R * Math.cos(ph) * Math.sin(th), R * Math.cos(th), R * Math.sin(ph) * Math.sin(th));
        }
        g.computeVertexNormals();
      }
        // thicken it into a closed piece: an outer face, an inner one, and the edge (a sherd shows its body there)
        const inner = g.clone().scale(0.93, 0.93, 0.93); { const ix = inner.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } inner.computeVertexNormals(); }
        const one = mergeGeos([g, inner]);
        return prim(indexed(one), (lp, ln, c) => { const out_ = lp.x * ln.x + lp.y * ln.y + lp.z * ln.z > 0; c.copy(out_ ? glaze : PAL.seam).multiplyScalar(0.92 + 0.12 * noise3(lp.x * 70 + seed, lp.y * 70, lp.z * 70)); return out_ ? 0.32 : 0.85; });
      };
      [[PAL.teal, 0.17, 0.12, 0.2, -0.16, 0.06, 0.4], [col('#d9c7a3'), 0.14, 0.1, 0.18, 0.13, -0.08, 2.2], [col('#86ad9c'), 0.12, 0.08, 0.16, 0.04, 0.2, 4.1]].forEach(([g, w, h, R, lx, lz, ry], i) => {
        // laid with the glaze up: the sphere's patch faces +x, so tip it up onto its back
        small.push([sherd(i * 3.1, g, w, h, R), place(BED.x + lx, BED.z + lz, ry, 0.074 + R * (1 - Math.cos(w / R / 2)) - R, 1, [0, -Math.PI / 2]), 0.7]);
      });
    }

    if (performance.now() > slice.deadline) yield;
    // ---------------------------------------------------------------- their two batches, the big pieces and the small
    const cer = ceramicMaterial();
    const mk = (name, list, shadow) => { const m = new THREE.Mesh(bakeCeramic(list), cer); m.position.copy(out.O); m.name = name; m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m; };
    out.big = mk('meru-rest-ouren', big, true);
    if (performance.now() > slice.deadline) yield;
    out.small = mk('meru-rest-ouren-small', small, false);
    out.ready = true;
  })();

  // ---------------------------------------------------------------- Kolu's song-stone
  {
    const { g, h } = songStone(5500);
    g.rotateY(2.1); g.rotateZ(-0.025); g.translate(STONE.x, FY - 0.04, STONE.z);
    laid.push(indexed(stratify(g, S, { row: ROW.FLOOR, amp: 0.01, erosion: 0.02, fracture: 0.03, seed: 5500, coord: (p) => (p.y - FY) * 2.2 + 3.1 })));
    cyl({ x: STONE.x, z: STONE.z, r: 0.28, y0: FY - 1, y1: FY + h - 0.05, walkable: false, tag: 'meru-stone' });
    out.stoneTop = FY + h - 0.04;
    // a little stack of pebbles at its foot, as at the song-stones up the road, one fallen off it
    out.pebbles = [];
    { const [x, z] = at(STONE.a + 0.09, STONE.r + 0.15); let y = 0; [1.25, 1.05, 0.9, 0.7].forEach((s, k) => { out.pebbles.push([x + (k % 2 ? 0.006 : -0.004), FY + y + 0.018 * s, z, s, k]); y += 0.034 * s; }); out.pebbles.push([x + 0.1, FY + 0.012, z - 0.06, 0.9, 5]); }
  }

  // ---------------------------------------------------------------- pieces of the shell that fell in
  {
    // under the gap and along the wall behind the rack and the kiln, outer face up or leaning on the wall's foot
    const list = [[2.32, 6.35, 1.3, 0.95, 0.24, 0.6, [0.32, 0.1]], [2.55, 6.25, 1.0, 0.75, 0.22, 2.1, [0.5, -0.12]], [2.05, 6.2, 0.8, 0.6, 0.2, 4.0, [0.12, 0.3]]];
    for (const [k, [a, r, w, hh, t, yaw, tilt]] of list.entries()) {
      const g = shellPlate(w, hh, t, 7, 5600 + k * 7);
      const [x, z] = at(a, r), m = new THREE.Matrix4().compose(new THREE.Vector3(x, FY + t * 0.35, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], yaw, tilt[1], 'YXZ')), new THREE.Vector3(1, 1, 1));
      g.applyMatrix4(m);
      laid.push(indexed(stratify(g, S, { row: ROW.ARCH, amp: 0.02, erosion: 0.03, fracture: 0.04, seed: 5600 + k })));
      const hgt = Math.sin(Math.abs(tilt[0])) * hh * 0.5 + t;
      box({ x, z, hx: w * 0.42, hz: hh * 0.42 * Math.cos(tilt[0]), yaw, y0: FY - 1, y1: FY + hgt, walkable: true, climbable: hgt > 0.5, tag: 'meru-shell' });
    }
  }

  // ---------------------------------------------------------------- the laid stone
  { const m = new THREE.Mesh(mergeSed(laid), archMat); m.name = 'meru-rest-laid'; m.castShadow = true; m.receiveShadow = true; group.add(m); out.laid = m; }

  // ---------------------------------------------------------------- the floor: sand, chips, wear
  {
    const rng = makeRng(5700), heaps = [];
    const sandH = (x, z, rx, rz, h, yaw = 0, k = 1) => heaps.push([x, z, rx, rz, h, yaw, k]);
    // under the gap, where it came in with the shell: the biggest heap, and a fan of it in front
    { const [x, z] = at(1.9, 6.35); sandH(x, z, 0.8, 1.2, 0.34, 1.9 + Math.PI / 2, 1.04); }
    sandH(GAP.x - 0.2, GAP.z + 0.2, 0.9, 0.6, 0.06, 1.3, 1.06); sandH(GAP.x - 0.8, GAP.z + 0.6, 0.7, 0.45, 0.03, 1.8, 1.05);
    // along the foot of the shell, all round, but not across the ways in and out or the door
    const open = (a) => [OPEN.west, OPEN.loop, OPEN.door].some((o) => Math.abs(((a - o + 3 * Math.PI) % TAU) - Math.PI) < 0.33);
    const things = [KILN, BENCH, RACK, SLAB, BIN, FRAME, BED, HEARTH, MATS, JARS];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU + rng() * 0.12; if (open(a)) continue;
      const [x, z] = at(a, 6.25 + rng() * 0.15), by = things.some((o) => Math.hypot(x - o.x, z - o.z) < 1.25);
      sandH(x, z, (by ? 0.2 : 0.3) + rng() * 0.15, 0.5 + rng() * 0.35, (by ? 0.07 : 0.1) + rng() * 0.1, a + Math.PI / 2, 0.97 + rng() * 0.06);
    }
    // blown in through the way in, over the threshold
    for (let k = 0; k < 4; k++) { const [x, z] = at(OPEN.west + (rng() - 0.5) * 0.35, 5.6 - k * 0.6); sandH(x, z, 0.4 + rng() * 0.3, 0.5 + rng() * 0.3, 0.025 + rng() * 0.03, rng() * 3); }
    // in the kiln's mouth, round its platform, and tails in the lee of what stands (the wind goes on east)
    { const [x, z] = [KILN.x + KILN.dx * 0.55, KILN.z + KILN.dz * 0.55]; sandH(x, z, 0.18, 0.14, 0.05, -KILN.yaw); }
    for (const [x, z, r] of [[KILN.x, KILN.z, 0.9], [RACK.x, RACK.z, 0.5], [STONE.x, STONE.z, 0.3], [HEARTH.x, HEARTH.z, 0.4], [BED.x, BED.z, 0.5]]) { sandH(x + r * 0.6 + 0.3, z, 0.45, r * 0.6 + 0.15, 0.05); sandH(x + r * 0.6 + 0.85, z + 0.05, 0.5, r * 0.4 + 0.1, 0.025); }
    // over an edge of the mats, and in the tipped jar's mouth, run out across the floor
    sandH(...local(MATS, -0.35, 0.1), 0.35, 0.25, 0.04, MATS.yaw);
    sandH(out.tipped.x + 0.35, out.tipped.z + 0.15, 0.3, 0.2, 0.035, 0.4);
    // the hearth's ring, filled a little
    sandH(HEARTH.x, HEARTH.z, 0.24, 0.24, 0.05);
    const hemi = new THREE.SphereGeometry(1, 10, 4, 0, TAU, 0, Math.PI / 2);
    const hp = new THREE.InstancedMesh(hemi, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), heaps.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    heaps.forEach(([x, z, rx, rz, h, yaw, k], i) => { e.set(0, yaw, 0); q.setFromEuler(e); m.compose(v.set(x, FY - 0.012, z), q, sc.set(rx, h, rz)); hp.setMatrixAt(i, m); hp.setColorAt(i, c.copy(sandCol).multiplyScalar(k * (0.95 + rng() * 0.06))); });
    hp.receiveShadow = true; hp.castShadow = false; hp.name = 'meru-rest-drifts'; group.add(hp); out.drifts = hp;

    // chips and pebbles about the floor (fewer where feet went), and the pebble stack at the stone's foot
    const chip = stratify(new THREE.DodecahedronGeometry(0.05, 0).scale(1.2, 0.55, 0.9), S, { row: ROW.STONE, amp: 0.005, erosion: 0.01, seed: 5710, coord: (p) => p.y * 5 + 2 });
    const NP = 60, peb = new THREE.InstancedMesh(chip, stoneMat, NP + out.pebbles.length); let n = 0;
    const near = (x, z) => [KILN, BENCH, RACK, SLAB, BIN, FRAME, BED, HEARTH, STONE].some((o) => Math.hypot(x - o.x, z - o.z) < 1.0) || Math.hypot(x - RESPAWN.x, z - RESPAWN.z) < 1.0;
    for (let t = 0; t < 500 && n < NP; t++) {
      const a = rng() * TAU, rr = Math.sqrt(rng()) * (C.r - 0.3), x = C.x + Math.sin(a) * rr, z = C.z + Math.cos(a) * rr;
      if (near(x, z) && rng() < 0.85) continue;
      if (rr < 2.5 && rng() < 0.7) continue;                                                   // the middle, where feet went
      e.set(rng() * 0.4, rng() * 6.28, rng() * 0.4); q.setFromEuler(e); const s = 0.5 + rng() * 1.3;
      m.compose(v.set(x, FY - 0.004, z), q, sc.set(s, s, s)); peb.setMatrixAt(n++, m);
    }
    for (const [x, y, z, s, k] of out.pebbles) { e.set(0.3 * k, k * 1.3, 0.2); q.setFromEuler(e); m.compose(v.set(x, y, z), q, sc.set(s * 0.55, s * 0.5, s * 0.55)); peb.setMatrixAt(n++, m); }
    peb.count = n; peb.receiveShadow = true; peb.castShadow = false; peb.name = 'meru-rest-chips'; group.add(peb); out.chips = peb;

    // wear: dark polish where he stood and knelt and sat, a thousand times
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
      [...local({ ...BENCH, yaw: BENCH.yaw }, 0.62, 0), 0.75, 0.5, -BENCH.yaw],                // before the bench, where he stood to cut
      [...local(SLAB, 0.55, 0), 0.5, 0.4, -SLAB.yaw],                                          // at the slab, where he wedged
      [KILN.x + KILN.dx * 1.15, KILN.z + KILN.dz * 1.15, 0.55, 0.45, -KILN.yaw],              // at the kiln's mouth, where he knelt to tend it
      [KNEEL.x, KNEEL.z, 0.45, 0.4, 0.3],                                                      // and at the stone, where whoever rested knelt
      [...local(RACK, 0.55, 0), 0.6, 0.35, -RACK.yaw],
    ];
    // and a trodden way from the bench to the kiln, and from the way in to the hearth
    for (let k = 1; k < 6; k++) { const t = k / 6, x = BENCH.x + (KILN.x - BENCH.x) * t, z = BENCH.z + (KILN.z - BENCH.z) * t; const r = Math.hypot(x - C.x, z - C.z); const s = r < 1.5 ? 0.9 : 1; wearList.push([x, z, 0.4 * s, 0.6, Math.atan2(KILN.x - BENCH.x, KILN.z - BENCH.z)]); }
    for (let k = 0; k < 3; k++) { const [wx, wz] = at(OPEN.west, 5.8); const t = (k + 0.5) / 3, x = wx + (HEARTH.x + 0.8 - wx) * t, z = wz + (HEARTH.z + 0.6 - wz) * t; wearList.push([x, z, 0.4, 0.55, 0.9]); }
    const wear = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.35, alphaMap: tex, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), wearList.length);
    wearList.forEach(([x, z, sx, sz, yaw], i) => { q.setFromAxisAngle(v.set(0, 1, 0), yaw); m.compose(v.set(x, FY + 0.02, z), q, sc.set(sx, 1, sz)); wear.setMatrixAt(i, m); });
    wear.receiveShadow = true; wear.renderOrder = 1; wear.name = 'meru-rest-wear'; wear.computeBoundingSphere(); group.add(wear); out.wear = wear;
  }

  return out;
}

/** Merge plain geometries (position, normal; indexed or not) into one indexed geometry. */
export function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of list) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3);
    const n = g.attributes.position.count;
    if (g.index) { const s = g.index.array; for (let k = 0; k < s.length; k++) idx[io + k] = s[k] + vo; io += s.length; }
    else { for (let k = 0; k < n; k++) idx[io + k] = vo + k; io += n; }
    vo += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1));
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

/** Finish the sliced part of the build at once (tests, and when he turns up before it is done). */
export function finishBuild(built) { if (!built.ready) runSync(built.job); }

