// JUNCTION YARD: the fifth district, a freight and passenger rail yard out past the south-west tunnel
// (whose city mouth sits under the Freeway to Nowhere's dead end: the road was meant to go this way).
// Built at its real far-off coordinates (x -1902..-1758, z 58..202); fog hides it from everywhere else.
// The tunnel lets out on the yard road heading west. North of the road, in order: Platform 1 under a
// split canopy, four tracks with an island platform between them (boxcars on one, a tanker and a flatcar
// on another, the hump on the north one), the footbridge over all of it, and the turntable with its
// roundhouse in the north-west corner. South of the road: the station with a bank along its front, and
// the loading dock. Lines: Platform Edge → Platform to Platform → island → Boxcar Hop down the train;
// footbridge rail over the tracks → drop to the canopy; hump rail over the crest; carve the turntable.
import THREE from './three.js';
import { wallUV } from './scenery.js';
import { mergeGeos } from './builder.js';
import * as TX from './textures.js';
import { world as wmat, toon } from './materials.js';
import { rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const YARD = {
  X0: -1902, X1: -1758, Z0: 58, Z1: 202,
  PLAT: { x0: -1880, x1: -1800, z0: 121, z1: 126.5, h: 1.1 },   // Platform 1, along the yard road
  ISLE: { x0: -1880, x1: -1806, z0: 108, z1: 114, h: 1.1 },     // the island platform between the tracks
  TRACKS: [92, 99, 104, 118.5],                                    // hump, boxcars, tanker + flatcar, open (between the platforms)
  CARS: [[-1874, -1862], [-1859.5, -1847.5], [-1845, -1835]], CAR: { z0: 97.5, z1: 100.5, h: 4.2 },
  TANK: { x0: -1872, x1: -1858, z: 104, h: 3.95 }, FLAT: { x0: -1855, x1: -1839, z0: 102.8, z1: 105.2, h: 1.3 },
  FB: { x0: -1834, x1: -1830, z0: 86, z1: 119.5, y: 7.5, sl: 9 }, // footbridge deck (3.3 m over the boxcar roofs), stair half-length
  CAN: [[-1878, -1850], [-1828, -1802]], CANY: 4.5,              // canopy roofs over Platform 1
  HUMP: { x0: -1812, xa: -1794, xb: -1788, x1: -1770, y: 2.0 }, // up, crest, down (on the north track)
  TT: { x: -1868, z: 72, h: 9, y: -1.0 },                        // turntable pit (half size h)
  DOCK: { x0: -1890, x1: -1800, z0: 168, z1: 176, h: 1.2 },
  // the Engine Shed (secret): behind the roundhouse's cracked middle stall door, out through the west wall
  SHED: { x0: -1940, x1: -1894, z0: 60, z1: 88, door: -1883.5, dz0: 68.3, dz1: 75.7, roof: 10 },
  PIT: { x0: -1934, x1: -1906, z0: 77, z1: 83, y: -1.5 },        // the inspection trench, banked like a mini halfpipe
  LOCO: { z: 72, nose: -1906, cab: -1919, tender: -1923, tail: -1934 },
};

export function buildYard(scene, cw, B, M, h) {
  const { ground, sign, addDecal } = h;
  const { X0, X1, Z0, Z1, PLAT, ISLE, TRACKS, CARS, CAR, TANK, FLAT, FB, CAN, CANY, HUMP, TT, DOCK, SHED } = YARD;
  const ballast = wmat(TX.get('concrete'), 0xb4a898), slab = wmat(TX.get('concrete'), 0xd8d0c8), steel = toon(0x5a6068), sleeper = toon(0x5a4030);
  const paint = [wmat(TX.get('metal'), 0xb8433a), wmat(TX.get('metal'), 0x3a6a8a), wmat(TX.get('metal'), 0xc89a3a)];
  const tankM = toon(0x2a2a32), red = toon(0xb8433a);

  // ---- ground: ballast over the track field and the roundhouse yard, slab platforms, asphalt road and dock apron
  ground(X0, X1, 127, 137, M.asphalt, 0, 6);                          // the yard road from the tunnel
  ground(X0, X1, 137, Z1, M.asphalt, 0, 8);                           // station frontage and dock apron
  ground(X0, X1, 84, 127, ballast, 0, 6);                             // track field
  ground(X0, TT.x - TT.h, Z0, 84, ballast, 0, 6); ground(TT.x + TT.h, X1, Z0, 84, ballast, 0, 6);
  ground(TT.x - TT.h, TT.x + TT.h, Z0, TT.z - TT.h, ballast, 0, 6); ground(TT.x - TT.h, TT.x + TT.h, TT.z + TT.h, 84, ballast, 0, 6);
  for (let x = X1 - 4; x > X0; x -= 8) B.add(new THREE.PlaneGeometry(3, 0.25).rotateX(-Math.PI / 2), M.yellow, x, 0.015, 131);
  // bounds, with the tunnel mouth in the east wall at z 127..135
  for (const [x0, x1, z0, z1] of [[X0 - 4, X0, Z0 - 4, SHED.z0], [X0 - 4, X0, SHED.z1, Z1 + 4], [X0 - 4, X1 + 4, Z0 - 4, Z0], [X0 - 4, X1 + 4, Z1, Z1 + 4], [X1, X1 + 4, Z0 - 4, 127], [X1, X1 + 4, 135, Z1 + 4]]) B.aabb(x0, x1, -5, 35, z0, z1, null, { tags: { noCam: true } });
  // brick sheds and grain silos round the edge, so the bounds read as the yard's walls
  {
    const r = rng(77), shed = [], silo = [];
    const rim = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n, z = z0 + (z1 - z0) * (i + 0.5) / n, w = 9 + r() * 6, hh = 8 + r() * 10; if (r() < 0.35) for (let k = 0; k < 3; k++) silo.push(new THREE.CylinderGeometry(3, 3, hh + 6, 14).translate(x + (k - 1) * 6.2 * (x0 === x1 ? 0 : 1), (hh + 6) / 2, z + (k - 1) * 6.2 * (x0 === x1 ? 1 : 0))); else shed.push(new THREE.BoxGeometry(x0 === x1 ? 10 : w, hh, x0 === x1 ? w : 10).translate(x, hh / 2, z)); } };
    const rim0 = rim; // the west wall's first two sheds give way to the Engine Shed
    const rimW = (x0, x1, z0, z1, n) => { const k = shed.length, j = silo.length; rim0(x0, x1, z0, z1, n); for (const arr of [[shed, k], [silo, j]]) for (let i = arr[0].length - 1; i >= arr[1]; i--) { arr[0][i].computeBoundingBox(); const bb = arr[0][i].boundingBox; if (bb.max.z > SHED.z0 - 1 && bb.min.z < SHED.z1 + 1) arr[0].splice(i, 1); } };
    rimW(X0 - 10, X0 - 10, Z0, Z1, 9); rim(X0, X1, Z0 - 10, Z0 - 10, 9); rim(X0, X1, Z1 + 10, Z1 + 10, 9);
    rim(X1 + 10, X1 + 10, Z0, 118, 4); rim(X1 + 10, X1 + 10, 146, Z1, 4);
    const a = new THREE.Mesh(wallUV(mergeGeos(shed), 8, 8), M.f1); const b = new THREE.Mesh(wallUV(mergeGeos(silo), 4, 4), wmat(TX.get('metal'), 0xe8dcd0));
    for (const m of [a, b]) { m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
  }

  // ---- the tracks: sleepers and rails along x. Only the open north-side track (z 118) and the hump track
  // are grindable end to end; the others are dressing under the parked cars.
  const sleepers = [];
  for (const z of TRACKS) for (let x = X0 + 6; x < X1 - 6; x += 1.4) sleepers.push(new THREE.BoxGeometry(0.28, 0.1, 2.6).translate(x, 0.05, z));
  { const m = new THREE.Mesh(mergeGeos(sleepers), sleeper); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; scene.add(m); }
  const railY = 0.16;
  for (const z of [TRACKS[1], TRACKS[2]]) for (const dz of [-0.72, 0.72]) B.add(new THREE.BoxGeometry(X1 - X0 - 12, 0.12, 0.09), steel, (X0 + X1) / 2, 0.1, z + dz);
  for (const dz of [-0.72, 0.72]) B.rail([V3(X0 + 6, railY, TRACKS[3] + dz), V3(X1 - 6, railY, TRACKS[3] + dz)], { posts: false, r: 0.05, name: 'Track Rail', mat: steel });

  // ---- the hump: the north track climbs a 2 m hump and drops off the far side (a hump yard sorts cars by
  // rolling them over it). Ride it for air off the crest, or grind the rails up and over.
  {
    const z = TRACKS[0], hw = 2.2;
    B.ramp((HUMP.xb + HUMP.x1) / 2, z, hw, (HUMP.x1 - HUMP.xb) / 2, 0, HUMP.y, -Math.PI / 2, ballast, { uv: 2 }); // rises west from x1 to xb
    B.aabb(HUMP.xa, HUMP.xb, 0, HUMP.y, z - hw, z + hw, ballast, { uv: 2 });
    B.ramp((HUMP.x0 + HUMP.xa) / 2, z, hw, (HUMP.xa - HUMP.x0) / 2, 0, HUMP.y, Math.PI / 2, ballast, { uv: 2 }); // rises east from x0 to xa
    for (let x = HUMP.x0 + 0.7; x < HUMP.x1; x += 1.4) { const y = x < HUMP.xa ? (x - HUMP.x0) / (HUMP.xa - HUMP.x0) * HUMP.y : x < HUMP.xb ? HUMP.y : (HUMP.x1 - x) / (HUMP.x1 - HUMP.xb) * HUMP.y; B.add(new THREE.BoxGeometry(0.28, 0.1, 2.6), sleeper, x, y + 0.05, z); }
    for (const dz of [-0.72, 0.72]) B.rail([V3(X0 + 6, railY, z + dz), V3(HUMP.x0, railY, z + dz), V3(HUMP.xa, HUMP.y + railY, z + dz), V3(HUMP.xb, HUMP.y + railY, z + dz), V3(HUMP.x1, railY, z + dz), V3(X1 - 6, railY, z + dz)], { posts: false, r: 0.05, name: 'Hump Rail', mat: steel });
    // the hump signal: a post with a red lamp
    B.cyl(HUMP.xb + 1, 0, z - 3.2, 0.12, 4.2, M.dark, { seg: 8 });
    B.add(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4a3a }), HUMP.xb + 1, 4.3, z - 3.2);
    sign('HUMP', '#1d1b22', '#ffd23f', HUMP.xb + 1.13, 3.4, z - 3.2, 1.6, 0.6, Math.PI / 2, false);
  }

  // ---- Platform 1, along the road: a long ledge on its track side, benches, ramps at both ends
  const platform = (P, edges) => {
    B.aabb(P.x0, P.x1, 0, P.h, P.z0, P.z1, slab, { uv: 4 });
    const cz = (P.z0 + P.z1) / 2, hz = (P.z1 - P.z0) / 2;
    B.ramp(P.x1 + 3, cz, hz, 3, 0, P.h, -Math.PI / 2, slab, { uv: 2 }); B.ramp(P.x0 - 3, cz, hz, 3, 0, P.h, Math.PI / 2, slab, { uv: 2 });
    for (const z of edges) {
      B.rail([V3(P.x0 + 0.3, P.h + 0.04, z), V3(P.x1 - 0.3, P.h + 0.04, z)], { posts: false, r: 0.06, name: 'Platform Edge' });
      B.add(new THREE.BoxGeometry(P.x1 - P.x0, 0.02, 0.4), M.yellow, (P.x0 + P.x1) / 2, P.h + 0.012, z + (z < cz ? 0.5 : -0.5)); // the yellow line
    }
  };
  platform(PLAT, [PLAT.z0 + 0.1]);
  for (const x of [-1872, -1862, -1822, -1812]) { B.aabb(x, x + 3, PLAT.h, PLAT.h + 0.45, 125.6, 126.2, M.wood, { uv: 1 }); B.rail([V3(x + 0.15, PLAT.h + 0.47, 125.9), V3(x + 2.85, PLAT.h + 0.47, 125.9)], { posts: false, r: 0.04, name: 'Bench' }); }
  // the split canopy (the footbridge stair rises through the gap): skateable roofs with ledges on the track side
  for (const [x0, x1] of CAN) {
    B.aabb(x0, x1, CANY - 0.3, CANY, PLAT.z0 - 0.5, PLAT.z1 + 0.3, M.roof, { uv: 4 });
    B.aabb(x0 - 0.05, x1 + 0.05, CANY - 0.55, CANY - 0.3, PLAT.z0 - 0.55, PLAT.z0 - 0.45, red, { uv: 1, collide: false });
    B.rail([V3(x0 + 0.3, CANY + 0.05, PLAT.z0 - 0.35), V3(x1 - 0.3, CANY + 0.05, PLAT.z0 - 0.35)], { posts: false, r: 0.05, name: 'Canopy Edge' });
    for (let x = x0 + 3; x < x1 - 1.5; x += 8) B.cyl(x, PLAT.h, 125.2, 0.16, CANY - 0.3 - PLAT.h, M.dark, { seg: 8 });
  }
  sign('PLATFORM 1', '#2f4a6a', '#f4f1ea', -1864, 3.4, PLAT.z0 - 0.48, 3.6, 0.7, Math.PI, false);
  // the island platform between the boxcars and the tanker: edges on both sides, a shelter in the middle
  platform(ISLE, [ISLE.z0 + 0.1, ISLE.z1 - 0.1]);
  B.aabb(-1848, -1840, ISLE.h + 2.6, ISLE.h + 2.85, 109.5, 112.5, M.roof, { uv: 2 });
  for (const x of [-1847.5, -1840.5]) for (const z of [110, 112]) B.cyl(x, ISLE.h, z, 0.1, 2.6, M.dark, { seg: 6, collide: false });
  sign('PLATFORM 2', '#2f4a6a', '#f4f1ea', -1844, ISLE.h + 2.2, 111, 3.4, 0.6, 0, false);

  // ---- the boxcars: three cars parked on track 2, 2.5 m apart; a loading ramp up to the east car's roof
  CARS.forEach(([x0, x1], i) => {
    B.aabb(x0, x1, 0.9, CAR.h, CAR.z0, CAR.z1, paint[i], { uv: 3, collide: false });
    B.aabb(x0 + 1, x1 - 1, 0, 0.9, CAR.z0 + 0.4, CAR.z1 - 0.4, M.dark, { uv: 1, collide: false }); // trucks underneath
    B.aabb(x0, x1, 0, CAR.h, CAR.z0, CAR.z1, null); // one solid collider: no pocket under the car
    B.aabb(x0 + 0.4, x1 - 0.4, CAR.h, CAR.h + 0.06, (CAR.z0 + CAR.z1) / 2 - 0.35, (CAR.z0 + CAR.z1) / 2 + 0.35, M.wood, { uv: 1, collide: false }); // roof walk
    for (const xx of [x0 + 2, x1 - 2]) for (const z of [CAR.z0 - 0.02, CAR.z1 + 0.02]) B.add(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 14).rotateX(Math.PI / 2), M.dark, xx, 0.45, z);
    B.add(new THREE.PlaneGeometry(3, 2.6), M.dark, (x0 + x1) / 2, 2.5, CAR.z1 + 0.01); // sliding door
  });
  addDecal(TX.graffiti(3), (CARS[1][0] + CARS[1][1]) / 2, 2.6, CAR.z1 + 0.03, 9, 2.2, 0);
  addDecal(TX.graffiti(9), (CARS[0][0] + CARS[0][1]) / 2, 2.6, CAR.z0 - 0.03, 9, 2.2, Math.PI);
  B.ramp(CARS[2][1] + 7, (CAR.z0 + CAR.z1) / 2, (CAR.z1 - CAR.z0) / 2, 7, 0, CAR.h, -Math.PI / 2, M.ply, { uv: 2 });
  for (const z of [CAR.z0 + 0.1, CAR.z1 - 0.1]) B.rail([V3(CARS[2][1] + 13.8, 0.05, z), V3(CARS[2][1] + 0.2, CAR.h + 0.05, z)], { posts: false, r: 0.05, name: 'Ramp Edge' });

  // ---- track 3: a tanker (a ballast pile at its west end gets you on top) and a low flatcar
  {
    const T = TANK, len = T.x1 - T.x0, cx = (T.x0 + T.x1) / 2;
    B.add(new THREE.CylinderGeometry(1.45, 1.45, len, 20).rotateZ(Math.PI / 2), tankM, cx, 2.5, T.z);
    for (const s of [-1, 1]) B.add(new THREE.SphereGeometry(1.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-s * Math.PI / 2), tankM, cx + s * len / 2, 2.5, T.z);
    B.aabb(T.x0, T.x1, 0, 1.1, T.z - 1.2, T.z + 1.2, M.dark, { uv: 1 }); // frame and trucks
    // the round barrel as three stacked colliders: full width low down, narrowing to the top walk
    B.aabb(T.x0 - 0.8, T.x1 + 0.8, 1.1, 2.9, T.z - 1.4, T.z + 1.4, null); B.aabb(T.x0 - 0.4, T.x1 + 0.4, 2.9, 3.6, T.z - 0.95, T.z + 0.95, null); B.aabb(T.x0, T.x1, 3.6, T.h, T.z - 0.45, T.z + 0.45, null);
    B.rail([V3(T.x0 - 0.7, T.h + 0.02, T.z), V3(T.x1 + 0.6, T.h + 0.02, T.z)], { posts: false, r: 0.07, name: 'Tanker Top', mat: M.pipe });
    B.cyl(cx, T.h - 0.1, T.z, 0.45, 0.35, M.dark, { seg: 12, collide: false }); // hatch
    B.ramp(T.x0 - 0.8 - 4.5, T.z, 1.6, 4.5, 0, T.h, Math.PI / 2, ballast, { uv: 2 }); // ballast pile up to the tanker's end
    const F = FLAT;
    B.aabb(F.x0, F.x1, 0, F.h, F.z0, F.z1, M.wood, { uv: 3 });
    B.aabb(F.x0 + 1, F.x1 - 1, 0, 0.7, F.z0 + 0.2, F.z1 - 0.2, M.dark, { uv: 1, collide: false });
    for (const z of [F.z0 + 0.06, F.z1 - 0.06]) B.rail([V3(F.x0 + 0.2, F.h + 0.03, z), V3(F.x1 - 0.2, F.h + 0.03, z)], { posts: false, r: 0.05, name: 'Flatcar Edge', mat: steel });
    // its load: a long steel beam down the middle, in line with the tanker's top walk
    const bz = (F.z0 + F.z1) / 2;
    B.aabb(F.x0 + 0.8, F.x1 - 0.8, F.h, F.h + 0.3, bz - 0.2, bz + 0.2, steel, { uv: 1 });
    B.rail([V3(F.x0 + 0.9, F.h + 0.33, bz), V3(F.x1 - 0.9, F.h + 0.33, bz)], { posts: false, r: 0.05, name: 'Steel Beam', mat: steel });
  }

  // ---- the footbridge: stairs up from Platform 1, a 33 m deck over all four tracks, stairs down to the turntable
  {
    const F = FB, top = F.y, cx = (F.x0 + F.x1) / 2, L = F.sl * 2;
    B.aabb(F.x0, F.x1, top - 0.5, top, F.z0, F.z1, M.concreteDark, { uv: 6 });                   // deck
    B.aabb(F.x0, F.x1, PLAT.h, top, F.z1, PLAT.z1, M.concreteDark, { uv: 3 });                    // south landing on Platform 1
    B.ramp(F.x0 - F.sl, 124, 2, F.sl, PLAT.h, top, Math.PI / 2, slab, { uv: 2, base: PLAT.h });         // the stair up, rising east
    B.aabb(F.x0, F.x1, 0, top, 82, F.z0, M.concreteDark, { uv: 3 });                              // north landing
    B.ramp(F.x0 - F.sl, 84, 2, F.sl, 0, top, Math.PI / 2, slab, { uv: 2 });                             // the stair down to the turntable yard
    for (const [z, y0] of [[122.15, PLAT.h], [82.15, 0]]) { // stair treads and a handrail down each
      for (let i = 0; i < 24; i++) B.add(new THREE.BoxGeometry(0.08, 0.04, 3.8), M.dark, F.x0 - L + 0.4 + i * 0.75, y0 + (top - y0) * (0.4 + i * 0.75) / L + 0.01, z + 1.85);
      B.rail([V3(F.x0 - L - 0.5, y0 + 0.9, z), V3(F.x0 - L, y0 + 0.9, z), V3(F.x0, top + 0.9, z)], { name: 'Stair Rail', postStep: 3, postBase: y0 });
    }
    // the stairs arrive on the west side of each landing, so that rail stops short of them
    for (const [x, za, zb] of [[F.x0 + 0.15, F.z0 + 0.2, PLAT.z0 + 0.8], [F.x1 - 0.15, F.z0 - 3.8, PLAT.z1 - 0.2]]) B.rail([V3(x, top + 0.9, za), V3(x, top + 0.9, zb)], { name: 'Footbridge Rail', postBase: top, postStep: 3 });
    for (const z of [95.2, 106.7, 116]) B.cyl(cx, 0, z, 0.35, top - 0.5, M.concrete, { seg: 10 });
    // signal heads hung under the deck, one per track
    TRACKS.forEach((z, i) => { B.box(cx, top - 1.4, z, 0.5, 0.9, 0.4, M.dark, { collide: false }); B.add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x5aff6a : 0xff4a3a }), cx + 0.26, top - 1.0, z); });
    sign('JUNCTION YARD', '#1d1b22', '#ff8a2f', F.x1 + 0.08, top - 1.0, (F.z0 + F.z1) / 2 + 6, 7, 1.2, Math.PI / 2, false);
  }

  // ---- the turntable: a round pit with a bridge across it, banks to carve, and the roundhouse fanned round it
  {
    const { x, z, h: hh, y } = TT, w = 1.8;
    cw.pits.push({ x0: x - hh, x1: x + hh, z0: z - hh, z1: z + hh, y });
    ground(x - hh, x + hh, z - hh, z + hh, slab, y, 4);
    B.ramp(x, z - hh + w, hh, w, y, 0, Math.PI, slab, { profile: 'quarter', uv: 2 });
    B.ramp(x, z + hh - w, hh, w, y, 0, 0, slab, { profile: 'quarter', uv: 2 });
    B.ramp(x - hh + w, z, hh, w, y, 0, -Math.PI / 2, slab, { profile: 'quarter', uv: 2 });
    B.ramp(x + hh - w, z, hh, w, y, 0, Math.PI / 2, slab, { profile: 'quarter', uv: 2 });
    B.aabb(x - hh, x + hh, y, 0, z - 1, z + 1, steel, { uv: 3 }); // the bridge, flush with the yard
    for (const zz of [z - 0.92, z + 0.92]) B.rail([V3(x - hh + 0.3, 0.05, zz), V3(x + hh - 0.3, 0.05, zz)], { posts: false, r: 0.06, name: 'Turntable Bridge', mat: steel });
    B.cyl(x, 0, z, 0.8, 0.12, M.dark, { seg: 14, collide: false });
    B.add(new THREE.RingGeometry(hh * 1.42 + 0.1, hh * 1.42 + 0.9, 48).rotateX(-Math.PI / 2), M.concreteDark, x, 0.02, z); // stone ring, outside the pit's corners
    // roundhouse stalls fanned west and north of the pit, tracks running out to them
    for (const deg of [140, 160, 200, 220, 240]) { // 180 is the Engine Shed's corridor, built below
      const a = deg * Math.PI / 180, cxs = x + Math.cos(a) * 20, czs = z + Math.sin(a) * 20, yaw = Math.PI / 2 - a;
      B.box(cxs, 0, czs, 7.4, 7.5, 9, M.brick, { yaw, uv: 3 });
      B.add(new THREE.PlaneGeometry(4.4, 5.2), M.dark, x + Math.cos(a) * 15.47, 2.6, z + Math.sin(a) * 15.47, -Math.PI / 2 - a);
      B.add(new THREE.BoxGeometry(7.8, 0.4, 9.4), M.roof, cxs, 7.7, czs, yaw);
      for (const s of [-0.72, 0.72]) B.add(new THREE.BoxGeometry(0.09, 0.12, 2.2), steel, x + Math.cos(a) * 14.3 - Math.sin(a) * s, 0.06, z + Math.sin(a) * 14.3 + Math.cos(a) * s, yaw);
    }
    sign('ROUNDHOUSE', '#2a2530', '#f4f1ea', x + Math.cos(Math.PI) * 15.4, 6.2, z, 5, 0.9, Math.PI / 2, false);
  }

  // ---- the coaling tower: the yard's landmark, on legs north of the hump
  {
    const x = -1784, z = 74;
    for (const dx of [-3.6, 3.6]) for (const dz of [-3.6, 3.6]) B.cyl(x + dx, 0, z + dz, 0.45, 7, M.concreteDark, { seg: 10 });
    B.aabb(x - 4.5, x + 4.5, 7, 19, z - 4.5, z + 4.5, M.concreteDark, { uv: 6, collide: false });
    B.aabb(x - 5, x + 5, 19, 20, z - 5, z + 5, M.dark, { uv: 2, collide: false });
    B.add(new THREE.BoxGeometry(1.4, 0.6, 7).rotateX(-0.5), M.rust, x, 6.4, z + 7.4); // chute toward the hump track
    addDecal(TX.graffiti(7), x + 4.55, 12, z, 8, 3, Math.PI / 2);
  }

  // ---- the station: brick, with a bank along its front for a long wallride, a clock, ledges by the doors
  {
    const x0 = -1882, x1 = -1810, z0 = 140, z1 = 158;
    B.aabb(x0, x1, 0, 8, z0, z1, M.brick, { uv: 8 });
    B.aabb(x0 - 0.3, x1 + 0.3, 8, 8.6, z0 - 0.3, z1 + 0.3, M.trimCream, { uv: 3, collide: false });
    B.ramp((x0 + x1) / 2, z0 - 1.5, (x1 - x0) / 2 - 6, 1.5, 0, 1.4, 0, M.concrete, { uv: 3 });
    B.add(new THREE.CircleGeometry(1.4, 24), M.white, (x0 + x1) / 2, 6.2, z0 - 0.04, Math.PI);
    for (const a of [0, 1.2]) B.add(new THREE.BoxGeometry(0.12, 1.1, 0.05).translate(0, 0.5, 0), M.dark, (x0 + x1) / 2, 6.2, z0 - 0.08, Math.PI, 0, a);
    for (const x of [x0 + 2.5, x1 - 5.5]) { B.aabb(x, x + 3, 0, 0.5, z0 - 4.8, z0 - 3.4, M.concrete, { uv: 1 }); B.rail([V3(x + 0.15, 0.52, z0 - 4.1), V3(x + 2.85, 0.52, z0 - 4.1)], { posts: false, r: 0.05, name: 'Station Ledge' }); }
    sign('JUNCTION', '#1d1b22', '#ffd23f', (x0 + x1) / 2, 4.6, z0 - 0.05, 9, 1.4, Math.PI, false);
    for (let x = x0 + 8; x < x1 - 4; x += 8) if (Math.abs(x - (x0 + x1) / 2) > 6) B.add(new THREE.PlaneGeometry(2.2, 3), M.dark, x, 3.6, z0 - 0.03, Math.PI);
  }

  // ---- the loading dock: a long dock edge to grind, ramps at both ends, plywood kickers in front
  {
    const D = DOCK;
    B.aabb(D.x0, D.x1, 0, D.h, D.z0, D.z1, M.concreteDark, { uv: 6 });
    B.aabb(D.x0, D.x1, 0, 10, D.z1, D.z1 + 14, M.f2, { uv: 8 });
    B.ramp(D.x1 + 3, (D.z0 + D.z1) / 2, (D.z1 - D.z0) / 2, 3, 0, D.h, -Math.PI / 2, M.concrete, { uv: 2 }); B.ramp(D.x0 - 3, (D.z0 + D.z1) / 2, (D.z1 - D.z0) / 2, 3, 0, D.h, Math.PI / 2, M.concrete, { uv: 2 });
    B.rail([V3(D.x0 + 0.3, D.h + 0.03, D.z0 + 0.08), V3(D.x1 - 0.3, D.h + 0.03, D.z0 + 0.08)], { posts: false, r: 0.06, name: 'Dock Edge', mat: M.yellow });
    for (let x = D.x0 + 6; x < D.x1; x += 10) B.aabb(x, x + 0.8, 0.2, 1.0, D.z0 - 0.3, D.z0, M.dark, { uv: 1, collide: false }); // bumpers
    for (let x = D.x0 + 8; x < D.x1; x += 14) B.add(new THREE.PlaneGeometry(4, 4.4), M.dark, x + 3, D.h + 2.4, D.z1 + 0.01, Math.PI); // roller doors
    for (const x of [-1868, -1836]) B.ramp(x, D.z0 - 6, 1.4, 1.4, 0, 0.8, 0, M.ply, { uv: 1 });
    addDecal(TX.graffiti(4), -1845, 6.5, D.z1 - 0.02, 12, 3, Math.PI);
  }

  // ---- the Engine Shed (secret): the roundhouse's middle stall is a corridor, its door cracked (entities.js
  // holds the door). A kicker off the turntable bridge throws you into it. Inside: a long brick shed out
  // through the yard's west wall, the inspection trench as a mini halfpipe, and an old locomotive: ride the
  // plank up onto the Boiler, hop the cab to the Tender.
  {
    const S = SHED, P = YARD.PIT, L = YARD.LOCO, w = 1.6, brick = M.brick, H = S.roof;
    // the corridor through the stall
    for (const [z0, z1] of [[S.dz0, S.dz0 + 0.6], [S.dz1 - 0.6, S.dz1]]) B.aabb(S.x1, S.door, 0, 7.5, z0, z1, brick, { uv: 3 });
    B.aabb(S.x1, S.door, 7.5, 7.9, S.dz0 - 0.2, S.dz1 + 0.2, M.roof, { uv: 3 });
    B.aabb(S.door - 0.8, S.door, 5, 7.5, S.dz0, S.dz1, brick, { uv: 2 }); // the lintel over the door
    for (const s of [-0.72, 0.72]) B.add(new THREE.BoxGeometry(S.door - L.tail, 0.12, 0.09), steel, (S.door + L.tail) / 2, 0.06, L.z + s); // track in from the turntable
    B.ramp(S.door + 4.5, (S.dz0 + S.dz1) / 2, 2, 1.2, 0, 0.8, -Math.PI / 2, M.ply, { uv: 1 }); // the kicker at the door...
    B.ramp(S.door + 1.7, (S.dz0 + S.dz1) / 2, 2, 1.6, 0, 0.8, Math.PI / 2, M.ply, { uv: 1 });  // ...with a back slope, so the way out rolls over it
    // the shed: brick walls (an opening onto the corridor), a roof with two skylight strips; the roof box is invisible but solid
    B.aabb(S.x0 - 0.6, S.x1, 0, H, S.z0 - 0.6, S.z0, brick, { uv: 8 }); B.aabb(S.x0 - 0.6, S.x1, 0, H, S.z1, S.z1 + 0.6, brick, { uv: 8 });
    B.aabb(S.x0 - 0.6, S.x0, 0, H, S.z0, S.z1, brick, { uv: 8 });
    B.aabb(S.x1 - 0.6, S.x1, 0, H, S.z0, S.dz0 + 0.6, brick, { uv: 4 }); B.aabb(S.x1 - 0.6, S.x1, 0, H, S.dz1 - 0.6, S.z1, brick, { uv: 4 });
    B.aabb(S.x1 - 0.6, S.x1, 7.5, H, S.dz0 + 0.6, S.dz1 - 0.6, brick, { uv: 2 });
    B.aabb(S.x0 - 0.6, S.x1, H, H + 0.5, S.z0 - 0.6, S.z1 + 0.6, null, { tags: { noCam: true } });
    for (const [z0, z1] of [[S.z0 - 0.6, 63], [69, 75], [83, S.z1 + 0.6]]) B.aabb(S.x0 - 0.6, S.x1, H, H + 0.4, z0, z1, M.roof, { uv: 4, collide: false });
    for (let x = S.x0 + 3; x < S.x1; x += 4) for (const [z, d] of [[66, 6.4], [79, 8.4]]) B.add(new THREE.BoxGeometry(0.12, 0.12, d), steel, x, H + 0.2, z); // glazing bars, resting on the roof strips
    ground(S.x0, X0, S.z0, P.z0, M.concrete, 0, 4); ground(S.x0, X0, P.z1, S.z1, M.concrete, 0, 4);
    ground(S.x0, P.x0, P.z0, P.z1, M.concrete, 0, 4); ground(P.x1, X0, P.z0, P.z1, M.concrete, 0, 4);
    // the inspection trench: four quarter banks round a narrow floor, lips to grind
    cw.pits.push({ x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, y: P.y });
    const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, hx = (P.x1 - P.x0) / 2, hz = (P.z1 - P.z0) / 2;
    ground(P.x0, P.x1, P.z0, P.z1, slab, P.y, 4);
    B.ramp(cx, P.z0 + w, hx, w, P.y, 0, Math.PI, slab, { profile: 'quarter', uv: 2 });
    B.ramp(cx, P.z1 - w, hx, w, P.y, 0, 0, slab, { profile: 'quarter', uv: 2 });
    B.ramp(P.x0 + w, cz, hz, w, P.y, 0, -Math.PI / 2, slab, { profile: 'quarter', uv: 2 });
    B.ramp(P.x1 - w, cz, hz, w, P.y, 0, Math.PI / 2, slab, { profile: 'quarter', uv: 2 });
    for (const z of [P.z0 + 0.08, P.z1 - 0.08]) B.rail([V3(P.x0 + 0.5, 0.03, z), V3(P.x1 - 0.5, 0.03, z)], { posts: false, r: 0.05, name: 'Trench Lip', mat: M.yellow });
    // the locomotive: frame, boiler (rail along its top), cab, tender (rails along both edges), plank up to the nose
    const z = L.z, red2 = toon(0x7a2a24), gold = toon(0xc89a3a);
    B.aabb(L.tail, L.nose, 0, 0.95, z - 1.4, z + 1.4, tankM, { uv: 2 });
    for (let x = L.tail + 1.4; x < L.nose; x += 2.4) for (const s of [-1.45, 1.45]) B.add(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 16).rotateX(Math.PI / 2), red, x, 0.62, z + s);
    B.add(new THREE.CylinderGeometry(1.05, 1.05, L.nose - L.cab, 20).rotateZ(Math.PI / 2), tankM, (L.cab + L.nose) / 2, 2.0, z);
    B.aabb(L.cab, L.nose, 0.95, 2.6, z - 0.9, z + 0.9, null); // kept under the rail, so you leave the plank into the air and catch the Boiler
    B.add(new THREE.CylinderGeometry(1.08, 1.08, 0.25, 20).rotateZ(Math.PI / 2), gold, L.nose + 0.1, 2.0, z);
    B.add(new THREE.CircleGeometry(0.35, 16), toon(0xfff0b0, { emissive: 0x8a7a30 }), L.nose + 0.24, 2.2, z, Math.PI / 2);
    B.rail([V3(L.cab + 2.5, 3.08, z), V3(L.nose - 0.3, 3.08, z)], { posts: false, r: 0.06, name: 'Boiler', mat: gold }); // ends short of the cab: room to pop
    B.aabb(L.tender, L.cab, 0.95, 3.3, z - 1.4, z + 1.4, red2, { uv: 2 });
    B.aabb(L.tender - 0.2, L.cab + 0.3, 3.3, 3.5, z - 1.6, z + 1.6, tankM, { uv: 2 });
    for (const s of [-1.41, 1.41]) B.add(new THREE.PlaneGeometry(1.4, 1.2), M.dark, (L.tender + L.cab) / 2, 2.7, z + s, s > 0 ? 0 : Math.PI);
    B.aabb(L.tail, L.tender - 0.4, 0.95, 2.8, z - 1.4, z + 1.4, tankM, { uv: 3 });
    B.rail([V3(L.tail + 0.3, 2.83, z), V3(L.tender - 0.7, 2.83, z)], { posts: false, r: 0.06, name: 'Tender Rail', mat: steel }); // the coal rail along the tender's spine
    B.ramp(L.nose + 3.5, z, 1.0, 3.5, 0, 3.0, -Math.PI / 2, M.ply, { uv: 1 });
    B.aabb(-1930, -1920, 0, 0.9, S.z0 + 0.6, S.z0 + 1.8, M.dark, { uv: 2 }); // the workbench along the north wall
    B.rail([V3(-1929.7, 0.92, S.z0 + 1.7), V3(-1920.3, 0.92, S.z0 + 1.7)], { posts: false, r: 0.05, name: 'Workbench', mat: steel });
    sign('ENGINE SHED', '#2a2530', '#ffd23f', S.x0 + 0.08, 7.2, 72, 8, 1.3, Math.PI / 2, false);
    addDecal(TX.graffiti(5), S.x1 - 26, 5.5, S.z0 + 0.02, 12, 3.5, 0);
  }
}
