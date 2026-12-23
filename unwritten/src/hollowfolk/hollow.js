// The Listening Hollow: a small Hollowfolk outpost in the lee of the western mesa.
//
// Everything here is sculpted with the same distance-field tools as the Hollowfolk themselves, so
// their architecture reads as made by their hands, in their material: a curved dwelling with round
// apertures, an open gathering ring around a listening stone, Brann's sculptural workbench, the
// Resonant Spire (a stack of chambers the wind sounds through), a mineral garden, and a sheltering
// slab of rock. Small objects are at their scale (about knee height to the player). Paths of stepping
// stones, and pierced standing stones on the valley path, lead the way here. Far out on the plain,
// larger spires hint that the Hollow is not alone.
//
// Building is sliced (see mesher.js): call update(budgetMs) each frame until `ready`.

import * as THREE from 'three';
import { levels } from '../world/lod.js';
import { meshFieldG, fieldAOG, slice } from './mesher.js';
import { ellipsoid, ellipsoidR, cone, tunnel, smin, smax, rot, fbm3, noise3, roundBox, torus } from './sdf.js';
import { ceramicMaterial } from './material.js';
import { lowY } from '../world/distant.js';

const TAU = Math.PI * 2;
const C = (h) => new THREE.Color(h);
const PAL = { cream: C('#dccbab'), sand: C('#cdb38c'), ochre: C('#c29a5e'), terra: C('#ad6a48'), rose: C('#c79d8f'), teal: C('#6d9b96'), umber: C('#6c4c37'), dark: C('#4a3a2e'), slate: C('#8f8d84') };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The plan, in world coordinates (x, z) and facing (yaw: the way a thing's front looks). */
export const HOLLOW = {
  center: [-12.7, 9.3],
  dwelling: { x: -15.0, z: 11.5, rot: 0.76 },                      // door (local +x) toward the gathering ring
  gather: { x: -12.6, z: 9.2, r: 1.65 },
  bench: { x: -10.4, z: 6.6, yaw: -0.5 },
  spire: { x: -14.8, z: 14.9 },
  garden: { x: -10.2, z: 12.5 },
  shelter: { x: -17.3, z: 6.1, yaw: 0.5 },
  // standing places for the Hollowfolk (where activities happen)
  spots: {
    door: [-13.7, 10.3], ring: [-12.0, 8.6], benchFront: [-10.66, 7.08], pile: [-9.3, 7.7], spireBase: [-14.25, 14.0],
    garden: [-11.4, 11.6], gardenFar: [-9.2, 13.4], shelter: [-16.6, 6.5], lookout: [-10.0, 4.4],
  },
  // pierced standing stones that lead from the valley path (each looks toward the spire)
  signs: [[-8.3, 1.9], [-3.4, 6.9], [-10.3, 3.0]],
  steps: [[-8.6, 1.2], [-9.0, 2.2], [-9.5, 3.0], [-10.1, 4.0], [-10.6, 4.9], [-11.2, 5.9], [-11.8, 7.0], [-12.2, 8.0],
    [-13.4, 10.0], [-13.9, 10.7], [-12.9, 10.4], [-13.3, 11.4], [-13.7, 12.3], [-14.1, 13.2], [-11.8, 10.3], [-11.1, 11.0], [-10.6, 11.7],
    [-13.9, 8.6], [-14.9, 8.0], [-15.8, 7.3]],
};

/**
 * The Clay Shelf: Hann's household, on the terrace just outside the Bright Door (the Waking Chamber),
 * where the best clay is, under the first layer. Two dwellings backed into the eastern bank, a kiln,
 * a drying rack of unfired pots, the clay pit and its spoil heap, a hearth ring, and Umu's chimes.
 */
export const CAMP = {
  hearth: { x: 11.6, z: 30.4, r: 1.2 },
  homeA: { x: 15.0, z: 33.6, s: 1.0 },          // Hann's
  homeB: { x: 15.5, z: 27.1, s: 0.8 },          // Umu's and Darra's
  kiln: { x: 11.3, z: 35.5 },
  rack: { x: 12.7, z: 25.9, yaw: 0.08 },
  pit: { x: 9.2, z: 26.3, r: 1.05 },
  heap: { x: 7.7, z: 25.5 },
  chimes: { x: 8.4, z: 33.7, yaw: 0.12 },
  brightDoor: [0, 45.5],
};
{
  const H = CAMP.hearth, at = (o, d) => { const dx = H.x - o.x, dz = H.z - o.z, l = Math.hypot(dx, dz); return [o.x + dx / l * d, o.z + dz / l * d]; };
  for (const k of ['homeA', 'homeB']) { const o = CAMP[k]; o.rot = Math.atan2(-(H.z - o.z), H.x - o.x); o.door = at(o, 1.75 * o.s); }
  CAMP.seats = [0, 1, 2].map((i) => { const a = 0.5 + i * 2.05; return [H.x + Math.cos(a) * H.r, H.z + Math.sin(a) * H.r, Math.atan2(-Math.cos(a), -Math.sin(a))]; });
}
Object.assign(HOLLOW.spots, {
  doorA: CAMP.homeA.door, doorB: CAMP.homeB.door, pit: [CAMP.pit.x + 0.35, CAMP.pit.z + 1.05], heap: [CAMP.heap.x + 0.6, CAMP.heap.z + 0.5],
  kilnFront: [CAMP.kiln.x + 0.05, CAMP.kiln.z - 1.05], rackFront: [CAMP.rack.x, CAMP.rack.z + 0.7], chimes: [CAMP.chimes.x + 0.05, CAMP.chimes.z - 0.55],
  brightWatch: [5.5, 32.4], shelfEdge: [8.4, 24.5], tree: [8.0, 29.2],
  campSeat0: CAMP.seats[0], campSeat1: CAMP.seats[1], campSeat2: CAMP.seats[2],
});

/** Little pierced markers beside the track between the Hollow and the Shelf: [x, z, scale]. */
/** One of Hiv's pierced stones the frost split, brought to Brann's bench in two pieces to be mended. */
export const MEND = { x: -9.2, z: 5.6, yaw: -0.64 };
const TRACK_MARKS = [[2.45, 10.0, 0.7], [7.35, 16.1, 0.62], [9.6, 24.3, 0.75]];

/** Buildings are crazed far less than people: the crackle is sized for a body, not a house. */
function craze(mesh, k) { const a = mesh.geometry.attributes.aCraze; a.array.fill(k); a.needsUpdate = true; }

/** Paint helpers: banded sediment colour (their clay is dug from these layers). */
function bands(y, x, z, seed, list, freq = 5) {
  const t = y * freq + (fbm3(x * 0.8 + seed, y * 0.8, z * 0.8) - 0.5) * 1.6;
  const i = Math.floor(t), f = t - i;
  const a = list[((i % list.length) + list.length) % list.length], b = list[(((i + 1) % list.length) + list.length) % list.length];
  return _c.copy(a).lerp(b, smooth(0.82, 1, f));
}
const _c = new THREE.Color();

/** Mesh a field into a ceramic object. paint(x,y,z,n,c) sets c and returns roughness. */
function* sculpt(f, min, max, cell, paint, aoScale = 0.08) {
  const m = yield* meshFieldG(f, min, max, cell);
  const P = m.position, N = m.normal, V = P.length / 3;
  const ao = yield* fieldAOG(f, P, N, aoScale);
  const col = new Float32Array(V * 3), ro = new Float32Array(V), aoA = new Float32Array(V);
  const c = new THREE.Color(), n = new THREE.Vector3();
  for (let v = 0; v < V; v++) {
    if ((v & 511) === 0 && performance.now() > slice.deadline) yield;
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    n.set(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
    const r = paint(x, y, z, n, c);
    c.multiplyScalar(1 - ao[v] * 0.3);
    col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
    ro[v] = r ?? 0.9; aoA[v] = 1 - ao[v] * 0.85;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aRough', new THREE.BufferAttribute(ro, 1));
  g.setAttribute('aAO', new THREE.BufferAttribute(aoA, 1));
  g.setAttribute('aCraze', new THREE.BufferAttribute(new Float32Array(V).fill(0.55), 1));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, ceramicMaterial());
  mesh.castShadow = true; mesh.receiveShadow = true;
  return levels(mesh, { rel: [0.04, 0.09] });
}

// ------------------------------------------------------------------ the pieces (local space, y up from the ground)

/** The dwelling: a bean-shaped shell with a second, smaller lobe; a rolled doorway, round windows, an oculus. */
function dwellingField() {
  const outer = ellipsoid(0, 0.5, 0, 1.32, 1.2, 1.12), lobe = ellipsoid(-0.55, 0.38, 0.92, 0.72, 0.74, 0.62);
  const innerA = ellipsoid(0, 0.5, 0, 1.18, 1.06, 0.98), innerB = ellipsoid(-0.55, 0.38, 0.92, 0.6, 0.62, 0.5);
  const footing = ellipsoid(0.05, 0.0, 0.15, 1.55, 0.16, 1.45);
  const door = tunnel({ c: [1.18, 0.40, 0.0], rx: 0.44, ry: 0.3, dir: [1, 0, 0], flare: 1.4, half: 0.18, len: 0.36 });
  const lip = torus(0, 0, 0, 0.42, 0.06);                                       // rolled rim around the door (local to door)
  const wins = [[0.55, 0.95, -0.78, 0.16], [-0.35, 1.05, -0.92, 0.12], [-0.9, 0.62, 1.35, 0.14], [0.6, 0.85, 0.8, 0.13], [-1.15, 0.55, -0.4, 0.15]]
    .map(([x, y, z, r]) => { const d = Math.hypot(x, y - 0.4, z); return tunnel({ c: [x, y, z], rx: r, ry: r, dir: [x / d, (y - 0.4) / d, z / d], flare: 1.2, half: 0.12, len: 0.26 }); });
  const oculus = tunnel({ c: [-0.1, 1.68, 0.05], rx: 0.2, ry: 0.2, dir: [0, 1, 0], flare: 1.2, half: 0.12, len: 0.26 });
  return (x, y, z) => {
    let v = smin(outer(x, y, z), lobe(x, y, z), 0.25);
    if (v > 0.35) return Math.min(v, footing(x, y, z));
    v = smax(v, -smin(innerA(x, y, z), innerB(x, y, z), 0.2), 0.04);
    v = smin(v, footing(x, y, z), 0.18);
    // door lip: a torus around the doorway in the yz plane
    const dl = Math.hypot(Math.hypot((y - 0.40) / 1.45, z / 1.0) - 0.36, (x - 1.25) * 1.2) - 0.055;
    v = smin(v, dl, 0.06);
    v = smax(v, -door(x, y, z), 0.05);
    for (const w of wins) v = smax(v, -w(x, y, z), 0.04);
    v = smax(v, -oculus(x, y, z), 0.04);
    v += (fbm3(x * 4, y * 4, z * 4) - 0.5) * 0.025;
    return smax(v, -(y + 0.05), 0.02);                                         // nothing below the ground
  };
}

/** A kiln: a squat dome on a fire-platform, a mouth at the front (local +x), a smoke hole in the top. */
function kilnField() {
  const dome = ellipsoid(0, 0.32, 0, 0.62, 0.6, 0.58), inner = ellipsoid(0, 0.32, 0, 0.48, 0.46, 0.44), plat = ellipsoid(0, 0.02, 0, 0.82, 0.14, 0.78);
  const mouth = tunnel({ c: [0.55, 0.22, 0], rx: 0.2, ry: 0.17, dir: [1, 0, 0], flare: 1.5, half: 0.16, len: 0.26 });
  const smoke = tunnel({ c: [0, 0.88, 0], rx: 0.09, ry: 0.09, dir: [0, 1, 0], flare: 1.6, half: 0.1, len: 0.2 });
  return (x, y, z) => {
    let v = smax(dome(x, y, z), -inner(x, y, z), 0.03);
    v = smin(v, plat(x, y, z), 0.12);
    v = smax(v, -mouth(x, y, z), 0.04); v = smax(v, -smoke(x, y, z), 0.03);
    v += (fbm3(x * 5, y * 5, z * 5) - 0.5) * 0.03;
    return smax(v, -(y + 0.04), 0.02);
  };
}
/** The drying rack: a slab on three legs, at their working height. */
function rackField() {
  const slab = roundBox(0, 0.34, 0, 0.8, 0.035, 0.24, 0.025);
  const legs = [[-0.68, 0], [0.68, 0], [0, 0.12]].map(([x, z]) => cone([x, 0, z], [x * 0.95, 0.32, z], 0.07, 0.05));
  return (x, y, z) => { let v = slab(x, y, z); for (const l of legs) v = smin(v, l(x, y, z), 0.04); return smax(v + (fbm3(x * 9, y * 9, z * 9) - 0.5) * 0.01, -(y + 0.03), 0.01); };
}
/** The spoil heap from the clay pit: wet lumps, slumped. */
function heapField() {
  const lumps = [[0, 0.05, 0, 0.75, 0.32, 0.6], [0.35, 0.18, 0.15, 0.3, 0.22, 0.28], [-0.3, 0.14, -0.2, 0.32, 0.2, 0.3], [0.05, 0.3, -0.05, 0.25, 0.16, 0.22]].map((a) => ellipsoid(...a));
  return (x, y, z) => { let v = 1e9; for (const l of lumps) v = smin(v, l(x, y, z), 0.12); return smax(v + (fbm3(x * 6, y * 6, z * 6) - 0.5) * 0.07, -(y + 0.03), 0.02); };
}
/** Umu's chime frame: two leaning posts and a bowed lintel the tubes hang from (taller than they are). */
function chimeFrameField() {
  const pA = cone([-0.85, -0.05, 0], [-0.78, 1.72, 0], 0.075, 0.05), pB = cone([0.85, -0.05, 0], [0.78, 1.72, 0], 0.075, 0.05);
  const bar = roundBox(0, 0, 0, 0.98, 0.045, 0.055, 0.03), lintel = (x, y, z) => bar(x, y - 1.72 - 0.06 * (1 - Math.min(1, (x / 0.95) ** 2)), z);
  const feet = [ellipsoid(-0.85, 0.02, 0, 0.16, 0.08, 0.14), ellipsoid(0.85, 0.02, 0, 0.16, 0.08, 0.14)];
  return (x, y, z) => { let v = smin(pA(x, y, z), pB(x, y, z), 0.05); v = smin(v, lintel(x, y, z), 0.06); for (const f of feet) v = smin(v, f(x, y, z), 0.06); return smax(v + (fbm3(x * 12, y * 12, z * 12) - 0.5) * 0.008, -(y + 0.04), 0.01); };
}
/** The hearth: a low ring of stones round a glowing crystal (they have no fire to warm them, but they like the light). */
function hearthField() {
  const ring = torus(0, 0.05, 0, 0.3, 0.075, 0.8);
  return (x, y, z) => smax(ring(x, y, z) + (fbm3(x * 10, y * 10, z * 10) - 0.5) * 0.03 + 0.02 * Math.sin(Math.atan2(z, x) * 7), -(y + 0.02), 0.01);
}

/** The Resonant Spire: chambers stacked and turned, each pierced, tapering to a ring. */
function spireField() {
  const segs = [], holes = [];
  let y = 0.0;
  for (let i = 0; i < 7; i++) {
    const r = 0.62 * Math.pow(0.86, i), h = r * 1.15, a = i * 1.9;
    const cx = Math.sin(i * 1.3) * 0.06, cz = Math.cos(i * 1.7) * 0.06;
    segs.push(ellipsoid(cx, y + h * 0.5, cz, r, h * 0.62, r * 0.92));
    holes.push(tunnel({ c: [cx, y + h * 0.5, cz], rx: r * 0.42, ry: r * 0.32, dir: [Math.sin(a), 0, Math.cos(a)], flare: 1.0, half: r }));
    y += h * 0.82;
  }
  const top = y, crown = torus(0, top + 0.18, 0, 0.22, 0.055, 1.0), stem = cone([0, 0, 0], [0, top, 0], 0.32, 0.08);
  const root = ellipsoid(0, 0, 0, 0.95, 0.22, 0.9);
  const field = (x, y, z) => {
    let v = smin(stem(x, y, z), root(x, y, z), 0.3);
    for (let i = 0; i < segs.length; i++) v = smin(v, segs[i](x, y, z), 0.12);
    v = smin(v, crown(x, y, z), 0.05);
    if (v < 0.1) for (const h of holes) v = smax(v, -h(x, y, z), 0.05);
    v += (fbm3(x * 5, y * 5, z * 5) - 0.5) * 0.02;
    return smax(v, -(y + 0.05), 0.02);
  };
  field.top = top;
  return field;
}

/** The listening stone at the centre of the gathering ring: squat, pierced side to side, a cupped top. */
function listeningStoneField() {
  const body = ellipsoid(0, 0.3, 0, 0.34, 0.36, 0.3), base = ellipsoid(0, 0.02, 0, 0.42, 0.1, 0.38);
  const hole = tunnel({ c: [0, 0.34, 0], rx: 0.1, ry: 0.11, dir: [1, 0, 0], flare: 1.4, half: 0.3 });
  const cup = ellipsoid(0, 0.7, 0, 0.18, 0.1, 0.16);
  return (x, y, z) => {
    let v = smin(body(x, y, z), base(x, y, z), 0.12);
    v = smax(v, -hole(x, y, z), 0.03); v = smax(v, -cup(x, y, z), 0.03);
    return smax(v + (fbm3(x * 9, y * 9, z * 9) - 0.5) * 0.012, -(y + 0.03), 0.01);
  };
}

/** A seat: a low pebble with a dished top, at their sitting height. */
const seatField = (s) => (x, y, z) => smax(smax(ellipsoid(0, 0.0, 0, 0.27 * s, 0.1, 0.23 * s)(x, y, z), -ellipsoid(0, 0.13, 0, 0.17 * s, 0.06, 0.14 * s)(x, y, z), 0.04), -(y + 0.02), 0.01) + (fbm3(x * 10, y * 10, z * 10) - 0.5) * 0.01;
export const SEAT_H = 0.075;

/** Brann's workbench, with a chamber sculpture half freed from its block, offcuts and stock. */
function benchField() {
  const top = roundBox(0, 0.36, 0, 0.62, 0.045, 0.26, 0.035);
  const legs = [cone([-0.48, 0.0, 0.0], [-0.42, 0.34, 0.0], 0.11, 0.07), cone([0.48, 0.0, 0.0], [0.42, 0.34, 0.0], 0.11, 0.07)];
  // the work: a torso form rising out of a rough block, its chamber begun
  const block = roundBox(0.1, 0.48, 0.0, 0.16, 0.1, 0.13, 0.02);
  const form = ellipsoid(0.1, 0.66, 0.0, 0.12, 0.17, 0.1);
  const chamber = tunnel({ c: [0.13, 0.66, 0.0], rx: 0.035, ry: 0.05, dir: [0, 0, 1], flare: 0.8, half: 0.1 });
  const chips = [[-0.35, 0.4, 0.08, 0.04], [-0.28, 0.4, -0.1, 0.03], [0.5, 0.4, 0.12, 0.035], [-0.2, 0.02, 0.4, 0.05], [0.3, 0.02, 0.42, 0.04], [0.65, 0.02, -0.3, 0.06]]
    .map(([x, y, z, r]) => ellipsoid(x, y + r * 0.6, z, r * 1.3, r, r * 1.1));
  const stock = [roundBox(1.05, 0.12, -0.35, 0.16, 0.12, 0.13, 0.03, 0.4), roundBox(1.15, 0.12, 0.0, 0.14, 0.12, 0.12, 0.03, -0.2), roundBox(1.1, 0.33, -0.2, 0.13, 0.1, 0.11, 0.03, 0.9)];
  const f = (x, y, z) => {
    let v = top(x, y, z);
    for (const l of legs) v = smin(v, l(x, y, z), 0.05);
    let w = smin(block(x, y, z), form(x, y, z), 0.05);
    w = smax(w, -chamber(x, y, z), 0.02);
    w += (fbm3(x * 30, y * 30, z * 30) - 0.5) * 0.008 * smooth(0.5, 0.45, y);      // rough where it is still block
    v = Math.min(v, w);
    for (const c of chips) v = Math.min(v, c(x, y, z));
    for (const s of stock) v = Math.min(v, s(x, y, z) + (fbm3(x * 12, y * 12, z * 12) - 0.5) * 0.02);
    return smax(v, -(y + 0.02), 0.01);
  };
  return f;
}

/** The shelter: a slab of layered rock across a boulder and a column, a nest of mats beneath. */
function shelterField() {
  const slab = ellipsoidR(0, 1.55, 0, 1.55, 0.2, 1.1, rot(0.2, 0.05, 0.04));
  const boulder = ellipsoid(-1.05, 0.55, 0.1, 0.7, 0.85, 0.75);
  const column = cone([1.1, 0, -0.2], [1.0, 1.45, -0.15], 0.3, 0.22);
  const mats = [ellipsoid(0.1, 0.02, 0.15, 0.55, 0.04, 0.42), ellipsoid(0.55, 0.03, -0.35, 0.36, 0.035, 0.3)];
  const f = (x, y, z) => {
    let v = smin(slab(x, y, z), boulder(x, y, z), 0.25);
    v = smin(v, column(x, y, z), 0.18);
    v += (fbm3(x * 2.5, y * 2.5, z * 2.5) - 0.5) * 0.09;
    for (const m of mats) v = Math.min(v, m(x, y, z));
    return smax(v, -(y + 0.05), 0.02);
  };
  return f;
}

/** The mineral garden: a curved kerb holding a bed of mineral nodules (crystals are added separately). */
function gardenField() {
  const kerb = [];
  for (let i = 0; i < 14; i++) {
    const a0 = -2.2 + i * 0.34, a1 = a0 + 0.34;
    kerb.push(cone([Math.cos(a0) * 1.1, 0.06, Math.sin(a0) * 0.85], [Math.cos(a1) * 1.1, 0.06, Math.sin(a1) * 0.85], 0.075, 0.075));
  }
  const bed = ellipsoid(0, -0.02, 0, 1.0, 0.07, 0.78);
  const nod = [];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.25 + (i % 3) * 0.22; nod.push(ellipsoid(Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.8, 0.09, 0.07 + (i % 2) * 0.03, 0.08)); }
  return (x, y, z) => {
    let v = bed(x, y, z);
    for (const k of kerb) v = smin(v, k(x, y, z), 0.03);
    for (const n of nod) v = smin(v, n(x, y, z), 0.02);
    return smax(v + (fbm3(x * 8, y * 8, z * 8) - 0.5) * 0.012, -(y + 0.02), 0.01);
  };
}

/** A pierced standing stone (a sign): the hole frames the spire when you stand on the path. */
function signField(seed) {
  const s = ellipsoid(0, 0.48, 0, 0.2, 0.52, 0.12), foot = ellipsoid(0, 0.04, 0, 0.26, 0.1, 0.2);
  const hole = tunnel({ c: [0, 0.66, 0], rx: 0.065, ry: 0.065, dir: [0, 0, 1], flare: 1.6, half: 0.12 });
  const pebbles = [[0.24, 0.05, 0.1, 0.07], [-0.22, 0.04, -0.12, 0.06], [0.05, 0.04, 0.24, 0.05]].map(([x, y, z, r]) => ellipsoid(x, y, z, r * 1.2, r * 0.8, r));
  return (x, y, z) => {
    let v = smin(s(x, y, z), foot(x, y, z), 0.08);
    v = smax(v, -hole(x, y, z), 0.02);
    for (const p of pebbles) v = Math.min(v, p(x, y, z));
    return smax(v + (fbm3(x * 9 + seed, y * 9, z * 9) - 0.5) * 0.02, -(y + 0.03), 0.01);
  };
}

/** A small vessel (bowl or jar) by lathe: their utensils are made the way their bodies are, round and pierced. */
export function vessel(kind, color, seed) {
  const pts = [];
  const prof = kind === 'jar'
    ? [[0, 0], [0.06, 0.0], [0.09, 0.04], [0.1, 0.1], [0.085, 0.16], [0.05, 0.19], [0.045, 0.21], [0.052, 0.22], [0.04, 0.22], [0.035, 0.19], [0.07, 0.16], [0.08, 0.1], [0.075, 0.04], [0.05, 0.015], [0, 0.015]]
    : [[0, 0], [0.07, 0.0], [0.12, 0.03], [0.15, 0.07], [0.152, 0.075], [0.138, 0.072], [0.11, 0.035], [0.06, 0.015], [0, 0.015]];
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 20);
  g.computeVertexNormals();
  const n = g.attributes.position.count, col = new Float32Array(n * 3), ro = new Float32Array(n).fill(0.75), ao = new Float32Array(n);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const y = g.attributes.position.getY(i), x = g.attributes.position.getX(i), z = g.attributes.position.getZ(i);
    c.copy(color).multiplyScalar(0.9 + 0.2 * noise3(x * 60 + seed, y * 60, z * 60));
    const inside = g.attributes.normal.getY(i) > 0.5 && y < 0.07;
    if (inside) c.multiplyScalar(0.7);
    col.set([c.r, c.g, c.b], i * 3); ao[i] = inside ? 0.6 : 0.95;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aRough', new THREE.BufferAttribute(ro, 1)); g.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
  g.setAttribute('aCraze', new THREE.BufferAttribute(new Float32Array(ro.length).fill(0.8), 1));
  const m = new THREE.Mesh(g, ceramicMaterial()); m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Crystals: tapered six-sided prisms in clusters, muted mineral colours, a little smoother than clay. */
function crystals(clusters) {
  const geos = [];
  for (const cl of clusters) {
    for (let i = 0; i < cl.n; i++) {
      const h = cl.h * (0.5 + 0.5 * Math.random()), r = h * 0.16;
      const g = new THREE.CylinderGeometry(r * 0.35, r, h, 6, 1);
      g.translate(0, h / 2, 0);
      const tip = new THREE.ConeGeometry(r * 0.35, r * 0.9, 6, 1); tip.translate(0, h + r * 0.45, 0);
      const one = mergeGeos([g, tip]);
      one.rotateZ((Math.random() - 0.5) * 0.8); one.rotateX((Math.random() - 0.5) * 0.8); one.rotateY(Math.random() * TAU);
      one.translate(cl.x + (Math.random() - 0.5) * cl.s, 0, cl.z + (Math.random() - 0.5) * cl.s);
      const nn = one.attributes.position.count, col = new Float32Array(nn * 3), ro = new Float32Array(nn).fill(0.38), ao = new Float32Array(nn);
      const c = new THREE.Color();
      for (let k = 0; k < nn; k++) { const y = one.attributes.position.getY(k); c.copy(cl.c).multiplyScalar(0.75 + 0.35 * Math.min(1, y / (h + r))); col.set([c.r, c.g, c.b], k * 3); ao[k] = 0.7 + 0.3 * Math.min(1, y / h); }
      one.setAttribute('color', new THREE.BufferAttribute(col, 3)); one.setAttribute('aRough', new THREE.BufferAttribute(ro, 1)); one.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
      one.setAttribute('aCraze', new THREE.BufferAttribute(new Float32Array(nn), 1));
      geos.push(one);
    }
  }
  const m = new THREE.Mesh(mergeGeos(geos), ceramicMaterial()); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function mergeGeos(list) {
  const flat = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const names = Object.keys(flat[0].attributes);
  const out = new THREE.BufferGeometry();
  for (const n of names) {
    const size = flat[0].attributes[n].itemSize, total = flat.reduce((a, g) => a + g.attributes[n].count, 0);
    const arr = new Float32Array(total * size); let o = 0;
    for (const g of flat) { arr.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
    out.setAttribute(n, new THREE.BufferAttribute(arr, size));
  }
  if (!out.attributes.normal) out.computeVertexNormals();
  return out;
}

// ------------------------------------------------------------------ the site

export class ListeningHollow {
  /** world: { collision, group } from the First Stratum. */
  constructor(world, opts = {}) {
    this.world = world; this.detail = opts.detail ?? 1;
    // seats round the gathering ring (where the Hollowfolk sit), as [x, z, facing yaw]
    this.seats = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, G = HOLLOW.gather; this.seats.push([G.x + Math.cos(a) * G.r, G.z + Math.sin(a) * G.r, Math.atan2(-Math.cos(a), -Math.sin(a))]); }
    this.group = new THREE.Group(); this.group.name = 'ListeningHollow';
    world.group.add(this.group);
    this.ready = false; this.spent = 0;
    const W = world.collision;
    this.ground = (x, z) => W.terrain(x, z);
    this.colliders();
    this.job = this.build();
  }

  /** Simple collision for the player (Hollowfolk steer with the same world). */
  colliders() {
    const W = this.world.collision, H = HOLLOW, g = this.ground;
    const D = H.dwelling, dc = Math.cos(D.rot), ds = Math.sin(D.rot);
    W.addCylinder({ x: D.x, z: D.z, r: 1.3, y1: g(D.x, D.z) + 1.6, walkable: false, climbable: false, tag: 'hollow' });
    W.addCylinder({ x: D.x - 0.55 * dc + 0.92 * ds, z: D.z + 0.55 * ds + 0.92 * dc, r: 0.68, y1: g(D.x, D.z) + 1.1, walkable: false, climbable: false, tag: 'hollow' });
    const S = H.spire; W.addCylinder({ x: S.x, z: S.z, r: 0.62, y1: g(S.x, S.z) + 4.4, walkable: false, climbable: false, tag: 'hollow' });
    const G = H.gather; W.addCylinder({ x: G.x, z: G.z, r: 0.36, y1: g(G.x, G.z) + 0.72, tag: 'hollow' });
    const B = H.bench; W.addBox({ x: B.x, z: B.z, hx: 0.66, hz: 0.3, yaw: B.yaw, y1: g(B.x, B.z) + 0.42, tag: 'hollow' });
    const Sh = H.shelter, c = Math.cos(Sh.yaw), s = Math.sin(Sh.yaw);
    const loc = (lx, lz) => [Sh.x + lx * c + lz * s, Sh.z - lx * s + lz * c];
    const [bx, bz] = loc(-1.05, 0.1); W.addCylinder({ x: bx, z: bz, r: 0.68, y1: g(Sh.x, Sh.z) + 1.3, tag: 'hollow' });
    const [cx, cz] = loc(1.05, -0.18); W.addCylinder({ x: cx, z: cz, r: 0.26, y1: g(Sh.x, Sh.z) + 1.45, walkable: false, climbable: false, tag: 'hollow' });
    W.addCylinder({ x: Sh.x, z: Sh.z, r: 1.1, y0: g(Sh.x, Sh.z) + 1.36, y1: g(Sh.x, Sh.z) + 1.76, tag: 'hollow' });
    for (const [x, z] of H.signs) W.addCylinder({ x, z, r: 0.2, y1: g(x, z) + 0.98, walkable: false, climbable: false, tag: 'hollow' });
    { const M = MEND, mx = M.x - Math.sin(M.yaw) * 0.5, mz = M.z - Math.cos(M.yaw) * 0.5;   // it lies along its local -z
      W.addBox({ x: mx, z: mz, hx: 0.24, hz: 0.52, yaw: M.yaw, y1: g(mx, mz) + 0.26, tag: 'hollow' }); }
    for (const [x, z, k] of TRACK_MARKS) W.addCylinder({ x, z, r: 0.2 * k, y1: g(x, z) + 0.98 * k, walkable: false, climbable: false, tag: 'hollow' });
    // the Clay Shelf
    const K = CAMP;
    for (const k of ['homeA', 'homeB']) { const o = K[k]; W.addCylinder({ x: o.x, z: o.z, r: 1.28 * o.s, y1: g(o.x, o.z) + 1.6 * o.s, walkable: false, climbable: false, tag: 'camp' }); }
    W.addCylinder({ x: K.kiln.x, z: K.kiln.z, r: 0.62, y1: g(K.kiln.x, K.kiln.z) + 0.9, walkable: false, climbable: false, tag: 'camp' });
    W.addBox({ x: K.rack.x, z: K.rack.z, hx: 0.8, hz: 0.24, yaw: K.rack.yaw, y1: g(K.rack.x, K.rack.z) + 0.42, tag: 'camp' });
    W.addCylinder({ x: K.heap.x, z: K.heap.z, r: 0.65, y1: g(K.heap.x, K.heap.z) + 0.4, tag: 'camp' });
    const cc = Math.cos(K.chimes.yaw), cs = Math.sin(K.chimes.yaw);
    for (const sx of [-0.82, 0.82]) W.addCylinder({ x: K.chimes.x + sx * cc, z: K.chimes.z - sx * cs, r: 0.09, y1: g(K.chimes.x, K.chimes.z) + 1.75, walkable: false, climbable: false, blocksCamera: false, tag: 'camp' });
    // the hearth ring and its seats: low, stepped over or sat on
    W.addCylinder({ x: K.hearth.x, z: K.hearth.z, r: 0.4, y1: g(K.hearth.x, K.hearth.z) + 0.14, blocksCamera: false, tag: 'camp' });
    for (const [x, z] of K.seats) W.addCylinder({ x, z, r: 0.3, y1: g(x, z) + 0.15, blocksCamera: false, tag: 'camp' });
  }

  /** A pot put down somewhere: jars stand in the way (of him and of them); bowls are stepped over. */
  pot(kind, color, seed, x, z, yaw) {
    const v = this.put(vessel(kind, color, seed), x, z, yaw);
    if (kind === 'jar') this.world.collision.addCylinder({ x, z, r: 0.11, y1: this.ground(x, z) + 0.24, walkable: false, climbable: false, blocksCamera: false, tag: 'pot' });
    return v;
  }

  /** Place an object at (x,z) on the ground, turned by yaw. */
  put(obj, x, z, yaw = 0, dy = 0) { obj.position.set(x, this.ground(x, z) + dy, z); obj.rotation.y = yaw; this.group.add(obj); return obj; }

  *build() {
    const H = HOLLOW, d = this.detail, q = (c) => c / d;
    // the spire first: it is what you see from far away
    const sp = spireField(); this.spireTop = sp.top;
    const spire = yield* sculpt(sp, [-1, -0.06, -1], [1, sp.top + 0.35, 1], q(0.045), (x, y, z, n, c) => {
      c.copy(bands(y, x, z, 3, [PAL.cream, PAL.ochre, PAL.cream, PAL.terra, PAL.sand, PAL.teal], 2.2)); return 0.85;
    });
    this.put(spire, H.spire.x, H.spire.z, 0.4);
    yield* this.camp();
    // the dwelling
    const dw = yield* sculpt(dwellingField(), [-1.8, -0.06, -1.6], [1.6, 1.9, 1.75], q(0.04), (x, y, z, n, c) => {
      c.copy(bands(y, x, z, 5, [PAL.sand, PAL.cream, PAL.ochre, PAL.cream, PAL.rose], 3.0));
      const inner = Math.hypot(x / 1.18, (y - 0.5) / 1.06, z / 0.98) < 1.02 && n.y < 0.9;
      if (inner) c.lerp(PAL.umber, 0.45);
      if (x > 1.05 && Math.hypot((y - 0.4) / 1.45, z) < 0.5) c.lerp(PAL.terra, 0.55);   // the doorway's rim
      return 0.88;
    });
    this.put(dw, H.dwelling.x, H.dwelling.z, H.dwelling.rot); craze(dw, 0.18);
    // gathering ring
    const ls = yield* sculpt(listeningStoneField(), [-0.5, -0.05, -0.5], [0.5, 0.8, 0.5], q(0.02), (x, y, z, n, c) => { c.copy(bands(y, x, z, 9, [PAL.slate, PAL.cream, PAL.slate, PAL.sand], 6)); return 0.8; }, 0.05);
    this.put(ls, H.gather.x, H.gather.z, 0.2);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.3, s = 0.85 + 0.3 * ((i * 7) % 3) / 2;
      const seat = yield* sculpt(seatField(s), [-0.35, -0.03, -0.3], [0.35, 0.16, 0.3], q(0.025), (x, y, z, n, c) => { c.copy(i % 2 ? PAL.ochre : PAL.sand).multiplyScalar(0.92 + 0.1 * noise3(x * 20, y * 20, z * 20 + i)); return 0.9; }, 0.05);
      this.put(seat, H.gather.x + Math.cos(a) * H.gather.r, H.gather.z + Math.sin(a) * H.gather.r, -a);
    }
    // workbench
    const bench = yield* sculpt(benchField(), [-0.8, -0.04, -0.6], [1.35, 0.9, 0.65], q(0.018), (x, y, z, n, c) => {
      if (y > 0.4 && x > -0.08 && x < 0.28) c.copy(PAL.terra).lerp(PAL.rose, smooth(0.5, 0.8, y));        // the work, his clay
      else if (x > 0.85) c.copy(bands(y, x, z, 2, [PAL.cream, PAL.ochre], 14));                                // stock blocks
      else c.copy(PAL.umber).lerp(PAL.sand, 0.35 + 0.2 * noise3(x * 8, y * 8, z * 8));
      return 0.9;
    }, 0.05);
    this.put(bench, H.bench.x, H.bench.z, H.bench.yaw);
    // shelter
    const sh = yield* sculpt(shelterField(), [-1.9, -0.06, -1.4], [1.9, 1.95, 1.4], q(0.045), (x, y, z, n, c) => {
      if (y < 0.08 && Math.abs(x) < 1) { c.copy(PAL.ochre).multiplyScalar(0.8 + 0.2 * Math.abs(Math.sin(x * 60))); return 1; }   // woven mats
      c.copy(bands(y, x, z, 7, [PAL.terra, PAL.sand, PAL.rose, PAL.cream, PAL.terra, PAL.ochre], 7)); return 0.95;
    });
    this.put(sh, H.shelter.x, H.shelter.z, H.shelter.yaw);
    // garden
    const gd = yield* sculpt(gardenField(), [-1.3, -0.05, -1.05], [1.3, 0.22, 1.05], q(0.025), (x, y, z, n, c) => {
      const kerb = Math.hypot(x / 1.1, z / 0.85) > 0.9;
      c.copy(kerb ? PAL.cream : PAL.umber).lerp(PAL.dark, kerb ? 0 : 0.2);
      if (!kerb && y > 0.0) c.copy([PAL.rose, PAL.teal, PAL.ochre][Math.floor(noise3(x * 6, 0, z * 6) * 2.99)]);
      return kerb ? 0.9 : 0.7;
    }, 0.04);
    this.put(gd, H.garden.x, H.garden.z, 0.3);
    const cr = crystals([
      { x: 0.35, z: -0.2, n: 5, h: 0.32, s: 0.2, c: C('#7fa9a3') }, { x: -0.4, z: 0.15, n: 4, h: 0.24, s: 0.18, c: C('#c9a0a2') },
      { x: 0.0, z: 0.42, n: 3, h: 0.2, s: 0.12, c: C('#d2b57e') }, { x: -0.1, z: -0.45, n: 4, h: 0.28, s: 0.15, c: C('#9fb7b0') }]);
    this.put(cr, H.garden.x, H.garden.z, 0.3, -0.01);
    yield;
    // vessels and small things at their scale
    const things = [['jar', PAL.terra, -13.45, 10.55], ['bowl', PAL.cream, -13.35, 11.75], ['jar', PAL.ochre, -16.2, 6.9], ['bowl', PAL.rose, -16.0, 5.6], ['bowl', PAL.teal, -16.45, 5.9], ['bowl', PAL.sand, -11.15, 13.3], ['jar', PAL.cream, -10.3, 5.5]];
    things.forEach(([k, col, x, z], i) => this.pot(k, col, i, x, z, i));
    // stepping stones
    const stone = yield* sculpt((x, y, z) => smax(ellipsoid(0, 0, 0, 0.2, 0.05, 0.16)(x, y, z) + (fbm3(x * 14, y * 14, z * 14) - 0.5) * 0.012, -(y + 0.01), 0.01), [-0.25, -0.03, -0.2], [0.25, 0.08, 0.2], 0.022, (x, y, z, n, c) => { c.copy(PAL.cream).lerp(PAL.sand, noise3(x * 10, 0, z * 10)); return 0.92; }, 0.03);
    const inst = new THREE.InstancedMesh(stone.geometry, stone.material, H.steps.length);
    const m4 = new THREE.Matrix4(), qn = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    H.steps.forEach(([x, z], i) => { const s = 0.85 + ((i * 37) % 10) / 25; qn.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7); sc.set(s, 1, s); ps.set(x, this.ground(x, z) + 0.005, z); inst.setMatrixAt(i, m4.compose(ps, qn, sc)); });
    inst.receiveShadow = true; this.group.add(inst);
    // signs on the valley path: each pierced so that its hole frames the spire
    for (let i = 0; i < H.signs.length; i++) {
      const [x, z] = H.signs[i];
      const sg = yield* sculpt(signField(i), [-0.35, -0.04, -0.35], [0.35, 1.02, 0.35], q(0.02), (px, py, pz, n, c) => { c.copy(bands(py, px, pz, i, [PAL.cream, PAL.terra, PAL.cream, PAL.teal], 9)); return 0.88; }, 0.04);
      this.put(sg, x, z, Math.atan2(H.spire.x - x, H.spire.z - z));
      if (i === 0) {
        // the split stone by Brann's bench: one of Hiv's, laid flat on its face, the frost-crack round its
        // middle and a daub of Hann's clay already pressed into it (Brann "mends Hiv's pierced stones when
        // the frost splits them")
        const M = MEND;
        const a = new THREE.Mesh(sg.geometry, sg.material); a.rotation.order = 'YXZ'; a.rotation.x = -Math.PI / 2; a.castShadow = a.receiveShadow = true;
        const seam = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 6, 28), new THREE.MeshStandardMaterial({ color: PAL.dark, roughness: 1 }));
        seam.position.set(0, 0.4, 0); seam.rotation.x = Math.PI / 2; seam.scale.set(0.2, 0.125, 0.2);
        const daub = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshStandardMaterial({ color: PAL.ochre, roughness: 0.95 }));
        daub.position.set(0.05, 0.41, 0.1); daub.scale.set(1.4, 1.0, 0.5); daub.castShadow = true;
        a.add(seam, daub);
        this.put(a, M.x, M.z, M.yaw, 0.1);
        this.mendStone = { stone: a, seam, daub };
      }
      // the same, smaller, marking the Ouren's own track up to the Clay Shelf
      if (i === H.signs.length - 1) for (const [tx, tz, k] of TRACK_MARKS) {
        const m = new THREE.Mesh(sg.geometry, sg.material); m.castShadow = m.receiveShadow = true; m.scale.setScalar(k);
        this.put(m, tx, tz, Math.atan2(H.spire.x - tx, H.spire.z - tz));
      }
    }
    // larger settlements, far out on the plain below the northern edge
    yield* this.distant();
    this.ready = true;
  }

  /** The Clay Shelf (CAMP), on the terrace by the Bright Door. */
  *camp() {
    const K = CAMP, q = (c) => c / this.detail;
    const dwPaint = (seed, list) => (x, y, z, n, c) => {
      c.copy(bands(y, x, z, seed, list, 3.2));
      if (Math.hypot(x / 1.18, (y - 0.5) / 1.06, z / 0.98) < 1.02 && n.y < 0.9) c.lerp(PAL.umber, 0.45);
      if (x > 1.05 && Math.hypot((y - 0.4) / 1.45, z) < 0.5) c.lerp(PAL.terra, 0.55);
      return 0.9;
    };
    const dA = yield* sculpt(dwellingField(), [-1.8, -0.06, -1.6], [1.6, 1.9, 1.75], q(0.055), dwPaint(11, [PAL.ochre, PAL.sand, PAL.terra, PAL.ochre, PAL.umber]));
    this.put(dA, K.homeA.x, K.homeA.z, K.homeA.rot); craze(dA, 0.18);
    const dB = yield* sculpt(dwellingField(), [-1.8, -0.06, -1.6], [1.6, 1.9, 1.75], q(0.06), dwPaint(12, [PAL.cream, PAL.rose, PAL.cream, PAL.slate, PAL.sand]));
    dB.scale.setScalar(K.homeB.s); this.put(dB, K.homeB.x, K.homeB.z, K.homeB.rot); craze(dB, 0.18);
    const kiln = yield* sculpt(kilnField(), [-0.9, -0.06, -0.85], [0.9, 1.0, 0.85], q(0.032), (x, y, z, n, c) => {
      c.copy(bands(y, x, z, 21, [PAL.terra, PAL.umber, PAL.terra, PAL.rose], 6));
      if (y > 0.55) c.lerp(PAL.dark, smooth(0.55, 0.9, y) * 0.6);                             // soot
      if (x > 0.35 && y < 0.45 && Math.abs(z) < 0.3) c.lerp(PAL.dark, 0.7);                       // the mouth, scorched
      return 0.95;
    }, 0.05);
    this.kilnMesh = this.put(kiln, K.kiln.x, K.kiln.z, Math.atan2(-(K.hearth.z - K.kiln.z), K.hearth.x - K.kiln.x)); craze(kiln, 0.3);
    const rack = yield* sculpt(rackField(), [-0.9, -0.04, -0.32], [0.9, 0.42, 0.32], q(0.02), (x, y, z, n, c) => { c.copy(PAL.umber).lerp(PAL.sand, 0.3 + 0.25 * noise3(x * 9, y * 9, z * 9)); return 0.9; }, 0.04);
    this.put(rack, K.rack.x, K.rack.z, K.rack.yaw);
    // unfired pots drying on the rack: paler than fired ones
    [[-0.6, 'jar'], [-0.33, 'bowl'], [-0.08, 'jar'], [0.2, 'jar'], [0.45, 'bowl'], [0.66, 'jar']].forEach(([dx, k], i) => {
      const v = vessel(k, [PAL.rose, PAL.sand, PAL.terra][i % 3].clone().lerp(PAL.cream, 0.35), 40 + i), c = Math.cos(K.rack.yaw), sn = Math.sin(K.rack.yaw);
      v.scale.setScalar(k === 'jar' ? 1.3 : 1.1);
      this.put(v, K.rack.x + dx * c, K.rack.z - dx * sn, i * 1.3, 0.37);
    });
    const heap = yield* sculpt(heapField(), [-0.9, -0.05, -0.75], [0.9, 0.5, 0.75], q(0.03), (x, y, z, n, c) => { c.copy(PAL.terra).lerp(PAL.umber, 0.35 + 0.3 * noise3(x * 7, y * 7, z * 7)); return 0.98; }, 0.05);
    this.put(heap, K.heap.x, K.heap.z, 0.6, -0.04);
    const frame = yield* sculpt(chimeFrameField(), [-1.05, -0.06, -0.2], [1.05, 1.9, 0.2], q(0.018), (x, y, z, n, c) => { c.copy(bands(y, x, z, 31, [PAL.cream, PAL.teal, PAL.cream, PAL.slate], 5)); return 0.85; }, 0.04);
    this.put(frame, K.chimes.x, K.chimes.z, K.chimes.yaw);
    const hearth = yield* sculpt(hearthField(), [-0.42, -0.04, -0.42], [0.42, 0.16, 0.42], q(0.015), (x, y, z, n, c) => { c.copy(PAL.slate).lerp(PAL.cream, 0.3 * noise3(x * 12, y * 12, z * 12)); return 0.85; }, 0.04);
    this.put(hearth, K.hearth.x, K.hearth.z, 0);
    const glowStone = crystals([{ x: 0, z: 0, n: 5, h: 0.22, s: 0.12, c: C('#f0c07a') }, { x: 0.05, z: -0.04, n: 3, h: 0.14, s: 0.08, c: C('#e9a070') }]);
    this.put(glowStone, K.hearth.x, K.hearth.z, 0, -0.01);
    for (let i = 0; i < 3; i++) {
      const [x, z, f] = K.seats[i];
      const seat = yield* sculpt(seatField(0.9 + 0.1 * i), [-0.35, -0.03, -0.3], [0.35, 0.16, 0.3], q(0.025), (px, py, pz, n, c) => { c.copy(i % 2 ? PAL.terra : PAL.ochre).multiplyScalar(0.92 + 0.1 * noise3(px * 20, py * 20, pz * 20 + i)); return 0.9; }, 0.05);
      this.put(seat, x, z, -f);
    }
    // the little things of a household: bowls by the doors, a jar of slip by the pit, a stack of chamber blanks
    const things = [['bowl', PAL.ochre, K.homeA.door[0] + 0.4, K.homeA.door[1] + 0.35], ['jar', PAL.terra, K.homeA.door[0] - 0.35, K.homeA.door[1] + 0.5],
      ['bowl', PAL.teal, K.homeB.door[0] + 0.3, K.homeB.door[1] - 0.35], ['jar', PAL.cream, K.pit.x + 1.3, K.pit.z - 0.5], ['bowl', PAL.rose, K.hearth.x - 0.9, K.hearth.z + 0.55], ['jar', PAL.slate, K.kiln.x - 0.9, K.kiln.z - 0.4]];
    things.forEach(([k, col, x, z], i) => this.pot(k, col, 60 + i, x, z, i * 2.1));
    yield;
  }

  /** Big spires and domes on the lowlands: other, larger Hollowfolk places, seen only as silhouettes. */
  *distant() {
    const sites = [[-330, -520, 1.0], [-260, -610, 0.7], [-380, -640, 0.8], [240, -820, 1.2], [300, -760, 0.75]];
    const big = spireField();
    const geo = (yield* sculpt(big, [-1, -0.06, -1], [1, big.top + 0.35, 1], 0.09, (x, y, z, n, c) => { c.copy(bands(y, x, z, 1, [PAL.cream, PAL.ochre, PAL.terra], 1.5)); return 0.95; })).geometry;
    const dome = (yield* sculpt(dwellingField(), [-1.8, -0.06, -1.6], [1.6, 1.9, 1.75], 0.09, (x, y, z, n, c) => { c.copy(bands(y, x, z, 2, [PAL.sand, PAL.cream], 2)); return 0.95; })).geometry;
    const mat = ceramicMaterial();
    sites.forEach(([x, z, k], i) => {
      for (let j = 0; j < 4; j++) {
        const a = j * 2.1 + i, r = j * 26 * k, y = lowY(x + Math.cos(a) * r, z + Math.sin(a) * r);
        const s = new THREE.Mesh(j % 2 ? dome : geo, mat);
        const sz = (j % 2 ? 16 : 13) * k * (1 - j * 0.12);
        s.scale.setScalar(sz); s.position.set(x + Math.cos(a) * r, y - 2, z + Math.sin(a) * r); s.rotation.y = a;
        this.group.add(s);
      }
    });
  }

  /** Build for up to `ms` milliseconds; true when everything is in place. */
  update(ms) {
    if (this.ready) return true;
    const t = performance.now(); slice.deadline = t + ms;
    let r;
    do r = this.job.next(); while (!r.done && performance.now() < slice.deadline);
    slice.deadline = Infinity; this.spent += performance.now() - t;
    if (r.done) this.ready = true;
    return this.ready;
  }

  /** World position of a named spot, on the ground. */
  spot(name, out = new THREE.Vector3()) { const s = HOLLOW.spots[name]; return out.set(s[0], this.ground(s[0], s[1]), s[1]); }
}

/** Hiv's split stone, mended with the blue clay and stood up again by the bench (stories.js). */
ListeningHollow.prototype.raiseStone = function (now = true) {
  const M = this.mendStone; if (!M || M.up) return false;
  M.up = true;
  const a = M.stone;
  M.seam.material.color.set('#3f6f86'); M.seam.scale.set(0.205, 0.09, 0.205);
  M.daub.visible = false;
  const y0 = a.position.y;
  if (!now) { a.rotation.x = 0; a.position.y = y0 - 0.1; return true; }
  M.t = 0;
  M.anim = (dt) => { M.t += dt; const k = Math.min(1, M.t / 2.5), e = k * k * (3 - 2 * k); a.rotation.x = -Math.PI / 2 * (1 - e); a.position.y = y0 - 0.1 * e; return k < 1; };
  return true;
};
