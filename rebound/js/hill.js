// MISSION HILL: the fourth district, out through a tunnel at Scrap City's north-west corner. Built as a
// descent: the tunnel comes out at the top of the hill (y 0) and the corridor down IS the skate line.
// Bomb Hill runs west down to a hairpin with a bank to carve the turn, the Switchback runs back east
// down to the plaza, and the ravine between them is the Switchback Gap. From the hairpin a grand
// stair set drops south to Mission Plaza and its bell tower, and an aqueduct runs north over the
// courtyard. A mule track climbs back to the top. Built at x -1102..-958, z -202..-58, floor y -14.
import THREE from './three.js';
import { puffGeo, leafMat, wallUV } from './scenery.js';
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
  const stucco = wmat(TX.get('stucco')), terra = wmat(TX.get('pavers'), new THREE.Color(1.45, 1.75, 1.95)), stone = wmat(TX.get('concrete'), 0xd8c8b0);
  const roofTile = toon(0xc0583a), olive = leafMat(0x9ab060), trunk = toon(0x6a5040);
  // ---- the ground: the whole district sits 14 m down; the streets are embankments built up from it
  cw.pits.push({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: F, noMap: true });
  ground(X0, X1, -98, Z1, terra, F, 4);           // Mission Plaza
  ground(X0, X1, Z0, -98, stone, F, 6);           // courtyard, ravine
  // bounds (the east wall has the tunnel mouth at z -135..-127)
  for (const [x0, x1, z0, z1] of [[X0 - 4, X0, Z0 - 4, -184], [X0 - 4, X0, -176, Z1 + 4], [X0 - 4, X1 + 4, Z0 - 4, Z0], [X0 - 4, X1 + 4, Z1, Z1 + 4], [X1, X1 + 4, Z0 - 4, -135], [X1, X1 + 4, -127, Z1 + 4]]) B.aabb(x0, x1, -15, 35, z0, z1, null, { tags: { noCam: true } });
  // white hillside houses round the rim, so the bounds read as a town on a slope
  const r = rng(61), houseGeos = [], roofGeos = [];
  const rim = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) { const w = 7 + r() * 5, d = 7 + r() * 5, hh = 12 + r() * 10, x = x0 + (x1 - x0) * (i + 0.5) / n, z = z0 + (z1 - z0) * (i + 0.5) / n; if (x < -1100 && z > -210 && z < -150) continue; /* the Cistern is under here */ houseGeos.push(new THREE.BoxGeometry(w, hh, d).translate(x, F + hh / 2, z)); roofGeos.push(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 3, 4).rotateY(Math.PI / 4).translate(x, F + hh + 1.5, z)); } };
  rim(X0 - 10, X0 - 10, Z0, Z1, 12); rim(X0, X1, Z0 - 10, Z0 - 10, 12); rim(X0, X1 - 20, Z1 + 10, Z1 + 10, 11);
  rim(X1 + 10, X1 + 10, Z0, -142, 5); rim(X1 + 10, X1 + 10, -120, Z1, 5);
  const hm = new THREE.Mesh(wallUV(mergeGeos(houseGeos), 7, 5), Object.assign(wmat(TX.get('villa'), 0xffffff, { emissive: 0xffffff, emissiveMap: TX.get('villa').userData.glow }), { emissiveIntensity: 1.2 })); hm.matrixAutoUpdate = false; hm.updateMatrix(); scene.add(hm);
  const rm = new THREE.Mesh(mergeGeos(roofGeos), roofTile); rm.matrixAutoUpdate = false; rm.updateMatrix(); scene.add(rm);

  // ---- THE CISTERN (secret): behind the cracked west wall of the courtyard (js/entities.js breaks it), a
  // drop-in ramp into a dry underground cistern 4 m below: banked walls to carve, a forest of pillars, a
  // sump bowl under a hole in the roof, and a pipe across the north side to grind.
  {
    const x0 = -1150, x1 = -1106, z0 = -200, z1 = -160, y = -18, dark = wmat(TX.get('concrete'), 0xb8b0a4);
    cw.pits.push({ x0, x1: X0, z0, z1, y, noMap: true });
    const sx0 = -1136, sx1 = -1120, sz0 = -186, sz1 = -174, sy = -21, w = 1.5;
    ground(x0, x1, z0, sz0, dark, y, 6); ground(x0, x1, sz1, z1, dark, y, 6); ground(x0, sx0, sz0, sz1, dark, y, 6); ground(sx1, x1, sz0, sz1, dark, y, 6);
    for (const [a, b, c, d] of [[x0 - 4, x0, z0 - 4, z1 + 4], [x0 - 4, X0 - 4, z0 - 4, z0], [x0 - 4, X0 - 4, z1, z1 + 4]]) B.aabb(a, b, -20, 10, c, d, dark, { uv: 6, tags: { noCam: true } });
    // the drop-in: flat through the broken wall, then a steep ramp down
    B.aabb(x1, X0, y, F, -184, -176, stucco, { uv: 2 });
    B.ramp(x1 - 4, -180, 4, 4, y, F, Math.PI / 2, stucco, { base: y, uv: 2 });
    // banked walls all round (the east side either side of the drop-in)
    const bh = y + 2.5;
    B.ramp(x0 + 2, (z0 + z1) / 2, (z1 - z0) / 2, 2, y, bh, -Math.PI / 2, dark, { uv: 3 });
    B.ramp((x0 + x1) / 2, z0 + 2, (x1 - x0) / 2, 2, y, bh, Math.PI, dark, { uv: 3 });
    B.ramp((x0 + x1) / 2, z1 - 2, (x1 - x0) / 2, 2, y, bh, 0, dark, { uv: 3 });
    B.ramp(x1 - 2, -192, 8, 2, y, bh, Math.PI / 2, dark, { uv: 3 }); B.ramp(x1 - 2, -168, 8, 2, y, bh, Math.PI / 2, dark, { uv: 3 });
    // the sump: a square bowl, true quarters with coping
    cw.pits.unshift({ x0: sx0, x1: sx1, z0: sz0, z1: sz1, y: sy, noMap: true }); // ahead of the room's pit: the first match wins
    ground(sx0, sx1, sz0, sz1, M.poolDeep, sy, 4);
    B.ramp((sx0 + sx1) / 2, sz0 + w, (sx1 - sx0) / 2, w, sy, y, Math.PI, dark, { profile: 'quarter', uv: 2 });
    B.ramp((sx0 + sx1) / 2, sz1 - w, (sx1 - sx0) / 2, w, sy, y, 0, dark, { profile: 'quarter', uv: 2 });
    B.ramp(sx0 + w, (sz0 + sz1) / 2, (sz1 - sz0) / 2, w, sy, y, -Math.PI / 2, dark, { profile: 'quarter', uv: 2 });
    B.ramp(sx1 - w, (sz0 + sz1) / 2, (sz1 - sz0) / 2, w, sy, y, Math.PI / 2, dark, { profile: 'quarter', uv: 2 });
    // pillars holding up the roof, lamps on them
    for (const [px, pz] of [[-1142, -192], [-1128, -192], [-1114, -192], [-1142, -168], [-1128, -168], [-1114, -168], [-1142, -180]]) {
      B.cyl(px, y, pz, 0.7, F + 4 - y, stucco, { seg: 12 });
      B.add(new THREE.SphereGeometry(0.28, 8, 6), M.lamp, px, y + 3.2, pz + 0.75);
    }
    // the roof, with an oculus over the sump and a shaft of light down through it
    for (const [a, b, c, d] of [[x0 - 4, X0, z0 - 4, sz0], [x0 - 4, X0, sz1, z1 + 4], [x0 - 4, sx0, sz0, sz1], [sx1, X0, sz0, sz1]]) B.aabb(a, b, F + 4, F + 4.6, c, d, dark, { uv: 6, collide: false });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(sx1 - sx0 - 0.4, F + 4 - sy, sz1 - sz0 - 0.4), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.12, depthWrite: false, fog: true }));
    shaft.position.set((sx0 + sx1) / 2, (F + 4 + sy) / 2, (sz0 + sz1) / 2); scene.add(shaft);
    // the pipe across the north side, at grind height
    B.rail([V3(x0 + 4.5, y + 1.1, -190), V3(x1 - 4.5, y + 1.1, -190)], { name: 'Cistern Pipe', r: 0.16, mat: M.pipeRust, postStep: 6 });
    addDecal(TX.graffiti(7), (x0 + x1) / 2, y + 5.4, z0 + 0.05, 12, 3, 0);
    sign('THE CISTERN', '#1d1b22', '#3ff2d6', x0 + 0.1, y + 5.2, -180, 8, 1.4, Math.PI / 2, true);
  }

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
  // ---- the run-out: a flat strip at hairpin level from the hairpin's south edge onto the top of the
  // Switchback, so the hill rides as one line (Bomb Hill, carve the hairpin, roll the Switchback)
  {
    B.aabb(ST2.x0 - 8, ST2.x0, F, PIN.y, ST2.z0, ST2.z1, stone, { uv: 3 });
    B.rail([V3(ST2.x0 - 7.8, PIN.y + 0.06, ST2.z0 + 0.3), V3(ST2.x0 - 7.8, PIN.y + 0.06, ST2.z1 - 0.2)], { posts: false, r: 0.06, name: 'Run-out Ledge' });
    B.rail([V3(ST2.x0 - 7.8, PIN.y + 0.06, ST2.z1 - 0.12), V3(ST2.x0 - 0.2, PIN.y + 0.06, ST2.z1 - 0.12)], { posts: false, r: 0.06, name: 'Run-out Ledge' });
  }
  // ---- Mission Steps: a 5 m stair set from the hairpin down to the plaza, handrails down the middle
  {
    const x0 = PIN.x0, x1 = ST2.x0 - 8, cx = (x0 + x1) / 2;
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
    // a kicker that throws you square into the cracked west wall (the way into the Cistern)
    B.ramp(-1098.2, -180, 2.2, 1.0, F, F + 0.75, -Math.PI / 2, M.ply, { uv: 1 }); B.ramp(-1099.8, -180, 2.2, 0.6, F, F + 0.75, Math.PI / 2, M.ply, { uv: 1 }); // a back side, so it's a hump you can ride out over
    // the old well, with a grindable rim
    B.cyl(-1040, F, -176, 1.6, 0.8, stone, { seg: 16 });
    B.rail(Array.from({ length: 16 }, (_, i) => V3(-1040 + Math.cos(i / 16 * Math.PI * 2) * 1.5, F + 0.84, -176 + Math.sin(i / 16 * Math.PI * 2) * 1.5)), { loop: true, posts: false, r: 0.06, name: 'Well Rim' });
    // olive trees
    for (const [x, z] of [[-1094, -190], [-1094, -165], [-1060, -190], [-1010, -185], [-985, -190], [-1060, -162]]) {
      B.cyl(x, F, z, 0.3, 2.4, trunk, { seg: 6 });
      for (let i = 0; i < 4; i++) B.add(puffGeo([1.7, 1.25, 1.15, 1.0][i], x + i, 0.8), olive, x + (i ? Math.cos(i * 2.1 + z) * 1.1 : 0), F + 3.3 + (i % 2) * 0.5, z + (i ? Math.sin(i * 2.1 + z) * 1.1 : 0));
    }
  }
}
