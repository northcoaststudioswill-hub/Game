// MISSION HILL: the fourth district, out through a tunnel at Scrap City's north-west corner. Built as a
// descent: the tunnel comes out at the top of the hill (y 0) and the corridor down IS the skate line.
// Bomb Hill runs west down to a hairpin with a bank to carve the turn, the Switchback runs back east
// down to the plaza, and the ravine between them is the Switchback Gap. From the hairpin a grand
// stair set drops south to Mission Plaza and its bell tower, and an aqueduct runs north over the
// courtyard. A mule track climbs back to the top. Built at x -1102..-958, z -202..-58, floor y -14.
import * as THREE from 'three';
import { mergeGeos } from './builder.js';
import * as TX from './textures.js';
import { world as wmat, toon } from './materials.js';
import { rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const HILL = {
  X0: -1102, X1: -958, Z0: -202, Z1: -58, F: -14,
  ST1: { x0: -1056, x1: -968, z0: -140, z1: -122, lo: -9.5, hi: 0 }, // 6°: steep enough that gravity pulls
  PIN: { x0: -1100, x1: -1056, z0: -150, z1: -112, y: -9.5 },
  ST2: { x0: -1056, x1: -976, z0: -112, z1: -98, lo: -14, hi: -9.5 },
  AQ: { x0: -1080, x1: -1074, z0: -198, z1: -150, y: -9.5 },
};

export function buildHill(scene, cw, B, M, h) {
  const { ground, sign, addDecal } = h;
  const { X0, X1, Z0, Z1, F, ST1, PIN, ST2, AQ } = HILL;
  const stucco = wmat(TX.get('concrete'), 0xf6e8d4), terra = wmat(TX.get('concrete'), 0xf2b48c), stone = wmat(TX.get('concrete'), 0xd8c8b0);
  const roofTile = toon(0xc0583a), olive = toon(0x7a8a4a), trunk = toon(0x6a5040);
  // ---- the ground: the whole district sits 14 m down; the streets are embankments built up from it
  cw.pits.push({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: F, noMap: true });
  ground(X0, X1, -98, Z1, terra, F, 4);           // Mission Plaza
  ground(X0, X1, Z0, -98, stone, F, 6);           // courtyard, ravine
  // bounds (the east wall has the tunnel mouth at z -135..-127)
  for (const [x0, x1, z0, z1] of [[X0 - 4, X0, Z0 - 4, Z1 + 4], [X0 - 4, X1 + 4, Z0 - 4, Z0], [X0 - 4, X1 + 4, Z1, Z1 + 4], [X1, X1 + 4, Z0 - 4, -135], [X1, X1 + 4, -127, Z1 + 4]]) B.aabb(x0, x1, -15, 35, z0, z1, null, { tags: { noCam: true } });
  // white hillside houses round the rim, so the bounds read as a town on a slope
  const r = rng(61), houseGeos = [], roofGeos = [];
  const rim = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) { const w = 7 + r() * 5, d = 7 + r() * 5, hh = 12 + r() * 10, x = x0 + (x1 - x0) * (i + 0.5) / n, z = z0 + (z1 - z0) * (i + 0.5) / n; houseGeos.push(new THREE.BoxGeometry(w, hh, d).translate(x, F + hh / 2, z)); roofGeos.push(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 3, 4).rotateY(Math.PI / 4).translate(x, F + hh + 1.5, z)); } };
  rim(X0 - 10, X0 - 10, Z0, Z1, 12); rim(X0, X1, Z0 - 10, Z0 - 10, 12); rim(X0, X1 - 20, Z1 + 10, Z1 + 10, 11);
  rim(X1 + 10, X1 + 10, Z0, -142, 5); rim(X1 + 10, X1 + 10, -120, Z1, 5);
  const hm = new THREE.Mesh(mergeGeos(houseGeos), new THREE.MeshLambertMaterial({ color: 0xf4ece0 })); hm.matrixAutoUpdate = false; hm.updateMatrix(); scene.add(hm);
  const rm = new THREE.Mesh(mergeGeos(roofGeos), roofTile); rm.matrixAutoUpdate = false; rm.updateMatrix(); scene.add(rm);

  // ---- the top: a landing at tunnel level, and Bomb Hill heading west
  B.aabb(X1 - 10, X1, F, 0, -160, -120, stucco, { uv: 6 });
  sign('MISSION HILL', '#c0583a', '#fff3dc', X1 - 5, 6.6, -131, 10, 1.8, Math.PI / 2, true); // a gantry over the top of the hill
  for (const z of [-140.5, -121.5]) B.box(X1 - 5, 0, z, 0.3, 7.5, 0.3, M.dark, {});
  {
    const S = ST1, cz = (S.z0 + S.z1) / 2;
    B.ramp((S.x0 + S.x1) / 2, cz, (S.z1 - S.z0) / 2, (S.x1 - S.x0) / 2, S.lo, S.hi, Math.PI / 2, M.asphalt, { base: F, uv: 8 });
    for (let x = S.x0 + 6; x < S.x1; x += 10) { const y = S.lo + (S.hi - S.lo) * (x - S.x0) / (S.x1 - S.x0); B.add(new THREE.PlaneGeometry(3, 0.25).rotateX(-Math.PI / 2), M.yellow, x, y + 0.03, cz, 0, 0, Math.atan2(S.hi - S.lo, S.x1 - S.x0)); }
    // north edge: a guard railing over the courtyard drop; south edge: a low curb you can grind or gap off
    B.rail([V3(S.x1 - 0.3, S.hi + 0.9, S.z0 + 0.25), V3(S.x0 + 0.3, S.lo + 0.9, S.z0 + 0.25)], { name: 'Hill Railing', postStep: 4 });
    B.rail([V3(S.x1 - 0.3, S.hi + 0.06, S.z1 - 0.15), V3(S.x0 + 0.3, S.lo + 0.06, S.z1 - 0.15)], { posts: false, r: 0.06, name: 'Hill Curb' });
    for (let x = S.x0 + 12; x < S.x1; x += 18) { const y = S.lo + (S.hi - S.lo) * (x - S.x0) / (S.x1 - S.x0); B.cyl(x, y, S.z0 + 0.8, 0.12, 4.5, M.dark, { seg: 6, collide: false }); B.add(new THREE.SphereGeometry(0.3, 8, 6), M.lamp, x, y + 4.6, S.z0 + 0.8); }
    sign('BOMB HILL', '#1d1b22', '#ffd23f', S.x1 - 4, 3.2, S.z0 + 0.2, 5, 0.9, 0, true);
    B.add(new THREE.BoxGeometry(0.15, 3.2, 0.15), M.dark, S.x1 - 4, 1.6, S.z0 + 0.2);
  }
  // ---- the hairpin: a flat turn with a bank on the outside to carve it
  {
    const P = PIN;
    B.aabb(P.x0, P.x1, F, P.y, P.z0, P.z1, stone, { uv: 6 });
    B.ramp(P.x0 + 2.4, (P.z0 + P.z1) / 2, (P.z1 - P.z0) / 2, 2.4, P.y, P.y + 2.4, -Math.PI / 2, stucco, { uv: 4 });
    addDecal(TX.graffiti(10), P.x0 + 0.1, P.y + 3.6, (P.z0 + P.z1) / 2, 12, 2.2, Math.PI / 2);
  }
  // ---- the Switchback: back east and down to the plaza, a long descending ledge on its plaza side
  {
    const S = ST2, cz = (S.z0 + S.z1) / 2;
    B.ramp((S.x0 + S.x1) / 2, cz, (S.z1 - S.z0) / 2, (S.x1 - S.x0) / 2, S.lo, S.hi, -Math.PI / 2, M.asphalt, { base: F, uv: 8 });
    B.rail([V3(S.x0 + 0.3, S.hi + 0.06, S.z1 - 0.12), V3(S.x1 - 0.3, S.lo + 0.06, S.z1 - 0.12)], { posts: false, r: 0.07, name: 'Switchback Ledge' });
    B.rail([V3(S.x0 + 0.3, S.hi + 0.06, S.z0 + 0.12), V3(S.x1 - 0.3, S.lo + 0.06, S.z0 + 0.12)], { posts: false, r: 0.06, name: 'Hill Curb' });
  }
  // ---- Mission Steps: a 5 m stair set from the hairpin down to the plaza, handrails down the middle
  {
    const x0 = PIN.x0, x1 = ST2.x0, cx = (x0 + x1) / 2;
    B.ramp(cx, (ST2.z0 + ST2.z1) / 2, (x1 - x0) / 2, (ST2.z1 - ST2.z0) / 2, F, PIN.y, Math.PI, stone, { uv: 2 });
    for (let i = 0; i < 20; i++) B.add(new THREE.BoxGeometry(x1 - x0, 0.05, 0.1), M.dark, cx, PIN.y - 0.25 * i - 0.2, ST2.z0 + 0.35 + i * 0.7);
    for (const x of [cx - 8, cx + 8]) B.rail([V3(x, PIN.y + 0.9, ST2.z0 - 1.5), V3(x, PIN.y + 0.9, ST2.z0 + 0.2), V3(x, F + 0.9, ST2.z1 - 0.2), V3(x, F + 0.9, ST2.z1 + 1.2)], { name: 'Mission Handrail', postStep: 3 });
    B.rail([V3(x0 + 0.4, PIN.y + 0.06, ST2.z0 + 0.1), V3(x0 + 0.4, F + 0.06, ST2.z1 - 0.1)], { posts: false, r: 0.06, name: 'Stair Ledge' });
  }
  // ---- Mission Plaza: bell tower on a plinth, ledges, a planter gap, a colonnade along the south
  {
    const tx = -1088, tz = -71;
    B.aabb(tx - 6, tx + 6, F, F + 0.55, tz - 6, tz + 6, stone, { uv: 2 });
    for (const [a, b] of [[[tx - 5.9, tz - 5.95], [tx + 5.9, tz - 5.95]], [[tx + 5.95, tz - 5.9], [tx + 5.95, tz + 5.9]]]) B.rail([V3(a[0], F + 0.6, a[1]), V3(b[0], F + 0.6, b[1])], { posts: false, r: 0.05, name: 'Plinth Ledge' });
    B.aabb(tx - 3.5, tx + 3.5, F + 0.55, F + 16, tz - 3.5, tz + 3.5, stucco, { uv: 4 });
    B.aabb(tx - 4, tx + 4, F + 16, F + 16.5, tz - 4, tz + 4, M.trimCream, { collide: false });
    B.aabb(tx - 3, tx + 3, F + 16.5, F + 21, tz - 3, tz + 3, stucco, { collide: false, uv: 2 });
    B.add(new THREE.ConeGeometry(4.2, 4, 4).rotateY(Math.PI / 4), roofTile, tx, F + 23, tz);
    for (const [ox, oz, yaw] of [[0, 3.02, 0], [3.02, 0, Math.PI / 2], [0, -3.02, Math.PI], [-3.02, 0, -Math.PI / 2]]) B.add(new THREE.PlaneGeometry(2.2, 3), M.dark, tx + ox, F + 18.6, tz + oz, yaw);
    B.add(new THREE.SphereGeometry(1.1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), M.yellow, tx, F + 18.9, tz);
    sign('MISSION PLAZA', '#c0583a', '#fff3dc', tx, F + 13, tz + 3.55, 6.4, 1.1, 0, true);
    // ledges
    for (const [x0, x1, z] of [[-1046, -1022, -88], [-1012, -988, -88], [-1046, -1022, -76], [-1012, -988, -76]]) {
      B.aabb(x0, x1, F, F + 0.5, z - 0.6, z + 0.6, stone, { uv: 2 });
      for (const zz of [z - 0.55, z + 0.55]) B.rail([V3(x0 + 0.1, F + 0.55, zz), V3(x1 - 0.1, F + 0.55, zz)], { posts: false, r: 0.05, name: 'Plaza Ledge' });
    }
    // two raised planters with a gap between
    for (const [x0, w] of [[-978, 6], [-968, 9]]) {
      B.aabb(x0, x0 + w, F, F + 1.1, -80, -70, stone, { uv: 2 });
      B.add(new THREE.BoxGeometry(w - 0.4, 0.05, 9.6), M.grass, x0 + w / 2, F + 1.13, -75);
      B.rail([V3(x0 + 0.1, F + 1.15, -79.9), V3(x0 + w - 0.1, F + 1.15, -79.9)], { posts: false, r: 0.05, name: 'Planter' });
    }
    B.ramp(-979.4, -75, 5, 1.4, F, F + 1.1, Math.PI / 2, stone, { uv: 1 }); // a bank up onto the first planter
    // the colonnade (south wall), columns you weave through
    B.aabb(X0, X1 - 20, F + 4.5, F + 5.2, Z1 - 4, Z1, roofTile, { collide: false, uv: 6 });
    B.aabb(X0, X1 - 20, F, F + 4.5, Z1 - 0.6, Z1, stucco, { uv: 6 });
    for (let x = X0 + 4; x < X1 - 20; x += 7) B.cyl(x, F, Z1 - 3.4, 0.35, 4.5, stucco, { seg: 10 });
    for (let x = X0 + 7.5; x < X1 - 22; x += 14) addDecal(TX.graffiti(Math.abs(Math.floor(x)) % 12), x, F + 2.2, Z1 - 0.65, 5, 2.4, Math.PI);
  }
  // ---- the courtyard and aqueduct: a deck at hairpin height running north on arches
  {
    const A = AQ;
    B.aabb(A.x0, A.x1, A.y - 1, A.y, A.z0, A.z1, stucco, { uv: 4 });
    for (let z = A.z0 + 1; z < A.z1 - 2; z += 8) B.aabb(A.x0, A.x1, F, A.y - 1, z - 0.6, z + 0.6, stucco, { uv: 2 });
    for (const x of [A.x0 + 0.15, A.x1 - 0.15]) B.rail([V3(x, A.y + 0.06, A.z1 - 0.2), V3(x, A.y + 0.06, A.z0 + 0.2)], { posts: false, r: 0.06, name: 'Aqueduct Rail' });
    B.add(new THREE.PlaneGeometry(2, A.z1 - A.z0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4a8aa0, emissive: 0x0a2a34 }), (A.x0 + A.x1) / 2, A.y + 0.01, (A.z0 + A.z1) / 2);
    // the mule track: a long dirt ramp from the courtyard back up to the landing at the top
    B.ramp(-1004, -153, 7, 36, F, 0, Math.PI / 2, M.dirt, { base: F, uv: 6 });
    B.rail([V3(-1039.7, F + 0.9, -159.8), V3(-968.3, 0.9, -159.8)], { name: 'Mule Track Rail', postStep: 4 });
    // a wallride bank along the north wall
    B.ramp(-1030, Z0 + 2.5, 30, 2.5, F, F + 2.6, Math.PI, stucco, { uv: 4 });
    addDecal(TX.graffiti(11), -1030, F + 4.4, Z0 + 0.1, 14, 3, 0);
    // the old well, with a grindable rim
    B.cyl(-1040, F, -176, 1.6, 0.8, stone, { seg: 16 });
    B.rail(Array.from({ length: 16 }, (_, i) => V3(-1040 + Math.cos(i / 16 * Math.PI * 2) * 1.5, F + 0.84, -176 + Math.sin(i / 16 * Math.PI * 2) * 1.5)), { loop: true, posts: false, r: 0.06, name: 'Well Rim' });
    // olive trees
    for (const [x, z] of [[-1094, -190], [-1094, -165], [-1060, -190], [-1010, -185], [-985, -190], [-1060, -162]]) {
      B.cyl(x, F, z, 0.3, 2.4, trunk, { seg: 6 });
      B.add(new THREE.SphereGeometry(2, 8, 6), olive, x, F + 3.4, z);
    }
  }
}
