// HIDDEN SPOTS: places in Scrap City that nobody points you to. Each one is built for a different way of
// moving, and finding it (standing in it for the first time) pays 25 bolts and logs it in Pause → Records
// and on the map.
//   · The Overpass: Rivet Road's flyover was never finished. Ride up the on-ramp, grind the barriers and
//     jump the missing span onto the stub (the Overpass Gap), then drop onto the diner roof.
//   · Under the Bridge: a DIY spot poured by hand under the overpass deck: a quarter pipe, a hip, a ledge
//     and a fire barrel.
//   · The Lockup: a locked-up storage shed south of the plaza with a cracked skylight. Climb the drainpipe,
//     smash through the skylight in Heavy form, and there's a private mini ramp inside. The door unlocks
//     from the inside on the way out.
//   · The Crow's Nest: the water tower on the Lockup's roof. Only a big Rubber bounce reaches its catwalk;
//     its railing is a loop you can grind round and round.
//   · Billboard Row: three billboards stacked up the east edge of town. Crates up to the first; jump for
//     the ladder to the second; swing from the goo hook (or big-jump the gap) up to the third.
//   · The Perch: a sign on a pole, out on its own. The way there is a long Crystal glide off the top
//     billboard.
// The world pieces are built into the city's merged meshes (buildSpots, from js/world.js); the skylight and
// the shed door are their own meshes because they change.
import * as THREE from 'three';
import { toon } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LIP_NAMES = ['Axle Stall', 'Rock to Fakie', 'Blunt Stall', 'Disaster', 'Handplant'];
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
const inBox = (b, p) => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1 && p.z >= b.z0 && p.z <= b.z1;

// the Overpass: deck A runs z 72..87 (on-ramp z 87..101), the missing span z 67..72, the stub z 62..67
export const OVER = { x0: 50, x1: 58, y: 5, ramp0: 101, a0: 87, a1: 72, b0: 67, b1: 62 };
// the Lockup: a shed 16 × 14 m, 6 m tall; skylight in the roof; door in the south wall
export const LOCK = { x0: -34, x1: -18, z0: 12, z1: 26, h: 6, sky: [-26, 19], door: [-28, -24] };
// the water tower on the Lockup roof
export const TOWER = { x: -21.8, z: 16, deck: 10.8, r: 3.6, tank: 2.1 };
// Billboard Row: catwalks on the west side of three panels (x 122..124), behind the half-court, each higher than the last
export const BOARDS = [{ z0: 50, z1: 58, h: 3.8 }, { z0: 39, z1: 48, h: 7 }, { z0: 27.5, z1: 34, h: 8.6 }];
export const PERCH = { x: 107, z: 22, y: 6, r: 1.3 }; // ~18 m off the top billboard: past a big jump, inside a Crystal glide

export const SPOTS = [
  { id: 'overpass', name: 'The Overpass', area: 'Rivet Road, by the diner', hint: "The road up there was never finished. Find the on-ramp.", at: [54, 5, 80], zone: box(50, 58, 4.8, 8, 62, 88) },
  { id: 'diy', name: 'Under the Bridge', area: 'under the Overpass', hint: 'Somebody poured concrete under the overpass deck.', at: [54, 0, 79], zone: box(50.2, 57.8, -0.5, 3.5, 72.5, 86.5) },
  { id: 'lockup', name: 'The Lockup', area: 'south of the plaza', hint: 'A shed south of the plaza with a cracked skylight. Something heavy might get through.', at: [-26, 0, 19], zone: box(-33.6, -18.4, -0.5, 4, 12.4, 25.6) },
  { id: 'nest', name: "The Crow's Nest", area: 'the Lockup roof', hint: 'The water tower on the Lockup roof. Too high to climb; maybe bounce?', at: [TOWER.x, TOWER.deck, TOWER.z], zone: box(TOWER.x - 3.4, TOWER.x + 3.4, TOWER.deck - 0.3, TOWER.deck + 3, TOWER.z - 3.4, TOWER.z + 3.4) },
  { id: 'boards', name: 'Billboard Row', area: 'east edge, by the bleachers', hint: 'Three billboards on the east edge. The top one has a view.', at: [123, BOARDS[2].h, 33], zone: box(121.6, 124.2, BOARDS[2].h - 0.3, BOARDS[2].h + 3, BOARDS[2].z0, BOARDS[2].z1) },
  { id: 'engine', name: 'Engine No. 9', area: 'the Rail Yard', hint: 'The old engine at the end of the Rail Yard. Her cab roof is a long way from the platform.', at: [120.2, 4.8, 118.5], zone: box(117.8, 122.7, 4.6, 8, 116.8, 120.2) },
  { id: 'screen', name: 'The Big Screen', area: 'the Starlite Drive-In', hint: 'The top of the drive-in screen. There is a way up round the back.', at: [-86, 13, 124], zone: box(-100, -72, 12.7, 16, 123.3, 124.7) },
  { id: 'roof', name: 'Top of the World', area: 'the tallest warehouse roof', hint: 'The tallest warehouse north of the canal has something on its roof.', at: [-20, 18.4, -101], zone: box(-34.3, 0.3, 18.2, 23, -112.3, -89.7) },
  { id: 'reservoir', name: 'The Old Reservoir', area: 'behind the canal\'s outflow pipe', hint: 'The big pipe at the east end of the canal has a rusted grate on it. Something heavy might knock it in.', at: [110, -4, -66], zone: box(96, 124, -4.6, -1.5, -86, -64) },
  { id: 'perch', name: 'The Perch', area: 'a sign on a pole, east side', hint: 'A sign on a pole, out on its own. You would have to fly there.', at: [PERCH.x, PERCH.y, PERCH.z], zone: box(PERCH.x - PERCH.r - 0.3, PERCH.x + PERCH.r + 0.3, PERCH.y - 0.3, PERCH.y + 3, PERCH.z - PERCH.r - 0.3, PERCH.z + PERCH.r + 0.3) },
];

// ------------------------------------------------------------------ the world pieces
export function buildSpots(ctx) {
  const { B, M, scene, cw, hdr, sign } = ctx;
  const pipes = cw.pipes || (cw.pipes = []);
  const steel = toon(0x3a4250), grey = toon(0x8e8a92), fire = hdr(0xff8a30, 2.6), stripe = M.hazard;
  const refs = {};

  // ---------------------------------------------------------- The Overpass
  {
    const { x0, x1, y, ramp0, a0, a1, b0, b1 } = OVER, cx = (x0 + x1) / 2, hx = (x1 - x0) / 2, th = 0.6;
    // the on-ramp: an earth bank faced in concrete, rising north (toward -z)
    B.ramp(cx, (ramp0 + a0) / 2, hx, (ramp0 - a0) / 2, 0, y, Math.PI, M.concrete, { uv: 3 });
    // deck A and the stub, each a slab on pillars
    for (const [za, zb] of [[a1, a0], [b1, b0]]) {
      B.aabb(x0, x1, y - th, y, za, zb, M.concrete, { uv: 3 });
      B.aabb(x0 - 0.05, x1 + 0.05, y - th - 0.5, y - th, za, zb, steel, { uv: 2, collide: false }); // girder band under the deck
      for (const z of [za + 1.2, zb - 1.2]) for (const x of [x0 + 0.8, x1 - 0.8]) B.cyl(x, 0, z, 0.42, y - th - 0.5, M.concreteDark, { seg: 10 });
    }
    // jersey barriers along both edges of deck A, the on-ramp and the stub; their tops grind
    const barrier = (x, za, zb, ya, yb, name) => {
      const len = Math.abs(zb - za), zc = (za + zb) / 2, yc = (ya + yb) / 2, pitch = Math.atan2(yb - ya, za - zb);
      B.add(new THREE.BoxGeometry(0.42, 0.8, len), M.concreteDark, x, yc + 0.4, zc, 0, pitch);
      if (ya === yb) B.box(x, ya, zc, 0.42, 0.8, len, null);
      B.rail([V3(x, ya + 0.84, za), V3(x, yb + 0.84, zb)], { posts: false, r: 0.06, name, mat: M.pipe });
    };
    for (const x of [x0 + 0.25, x1 - 0.25]) {
      barrier(x, a0, a1 + 0.2, y, y, 'Overpass Barrier');
      barrier(x, b0 - 0.2, b1 + 0.4, y, y, 'Overpass Barrier');
      // the ramp's barriers climb with it (rail only: the wedge underneath is the bank)
      B.rail([V3(x, 0.84, ramp0 - 0.4), V3(x, y + 0.84, a0)], { posts: false, r: 0.06, name: 'On-Ramp Rail', mat: M.pipe });
      B.add(new THREE.BoxGeometry(0.42, 0.8, Math.hypot(ramp0 - a0, y)), M.concreteDark, x, y / 2 + 0.4, (ramp0 + a0) / 2, 0, Math.atan2(y, ramp0 - a0));
    }
    // the broken edge: a lip of cracked slab kicking up, rebar sticking out of both ends
    B.ramp(cx, a1 + 0.9, hx - 0.7, 0.9, y, y + 0.45, Math.PI, M.concreteDark, { uv: 1, base: y - th });
    const rebar = new THREE.CylinderGeometry(0.025, 0.025, 1.1, 5);
    for (let i = 0; i < 9; i++) {
      const x = x0 + 0.9 + i * 0.78;
      B.add(rebar, M.rust, x, y - 0.25, a1 - 0.35, 0, -0.9 - (i % 3) * 0.25);
      B.add(rebar, M.rust, x + 0.3, y - 0.25, b0 + 0.35, 0, 0.9 + (i % 2) * 0.3);
    }
    // centre line on the deck and the ramp
    for (let z = a1 + 2; z < a0 - 1; z += 3) B.add(new THREE.PlaneGeometry(0.18, 1.4).rotateX(-Math.PI / 2), M.yellow, cx, y + 0.015, z);
    // road closed: a striped sawhorse at the foot of the ramp (to one side, so the lane stays open)
    B.aabb(x0 + 0.9, x0 + 3.1, 0.75, 1.0, ramp0 + 1.2, ramp0 + 1.4, stripe, { uv: 1, collide: false });
    for (const x of [x0 + 1.1, x0 + 2.9]) B.add(new THREE.BoxGeometry(0.08, 1.0, 0.08), M.dark, x, 0.5, ramp0 + 1.3);
    sign('ROAD CLOSED', '#f2c230', '#1a1030', x0 + 2, 1.45, ramp0 + 1.42, 2.2, 0.5, 0);
    sign('RIVET RD FLYOVER · PHASE 2 · FUNDING PENDING', '#2f6b4a', '#f4f1ea', cx, y + 2.6, a0 - 0.6, 6.4, 0.8, 0, false);
    B.add(new THREE.BoxGeometry(0.16, 2.0, 0.16), steel, x0 + 1.2, y + 1.6, a0 - 0.6); B.add(new THREE.BoxGeometry(0.16, 2.0, 0.16), steel, x1 - 1.2, y + 1.6, a0 - 0.6);

    // ------------------------------------------------------ Under the Bridge (DIY)
    // a hand-poured quarter backed onto the bank, a hip in the middle, a ledge and a fire barrel
    B.ramp(cx, a0 - 1.0, hx - 1.4, 1.0, 0, 1.5, 0, M.concrete, { profile: 'quarter', uv: 2 });
    B.ramp(cx + 1.6, 78.6, 1.2, 1.4, 0, 0.7, Math.PI / 2, M.concrete, { uv: 2 });
    B.ramp(cx - 1.6, 78.6, 1.2, 1.4, 0, 0.7, -Math.PI / 2, M.concrete, { uv: 2 });
    B.rail([V3(cx, 0.72, 77.2), V3(cx, 0.72, 80.0)], { posts: false, r: 0.05, name: 'Hip', mat: M.pipe });
    B.aabb(x0 + 1.4, x0 + 1.9, 0, 0.5, 74, 83, M.concreteDark, { uv: 2 });
    B.rail([V3(x0 + 1.9, 0.52, 74), V3(x0 + 1.9, 0.52, 83)], { posts: false, r: 0.04, name: 'DIY Ledge', mat: M.pipe });
    B.cyl(x1 - 1.7, 0, 74.2, 0.36, 0.9, M.rust, { seg: 12 });
    B.add(new THREE.ConeGeometry(0.28, 0.5, 7), fire, x1 - 1.7, 1.12, 74.2);
    sign('DIY OR DIE', '#1a1030', '#ff4fa3', cx, 3.4, a0 - 0.02, 3.6, 0.8, Math.PI, true);
    refs.fire = V3(x1 - 1.7, 1.3, 74.2);
  }

  // ---------------------------------------------------------- The Lockup
  {
    const { x0, x1, z0, z1, h } = LOCK, t = 0.4, [sx, sz] = LOCK.sky, [d0, d1] = LOCK.door;
    const wall = M.brick, rh = 0.4;
    B.aabb(x0, x1, 0, h, z0, z0 + t, wall, { uv: 4 });
    B.aabb(x0, x0 + t, 0, h, z0, z1, wall, { uv: 4 });
    B.aabb(x1 - t, x1, 0, h, z0, z1, wall, { uv: 4 });
    B.aabb(x0, d0, 0, h, z1 - t, z1, wall, { uv: 4 });
    B.aabb(d1, x1, 0, h, z1 - t, z1, wall, { uv: 4 });
    B.aabb(d0, d1, 3.4, h, z1 - t, z1, wall, { uv: 4 });
    // the roof, round a 4 m skylight; a low parapet; a lit strip inside
    B.aabb(x0, x1, h, h + rh, z0, sz - 2, M.roof, { uv: 3 });
    B.aabb(x0, x1, h, h + rh, sz + 2, z1, M.roof, { uv: 3 });
    B.aabb(x0, sx - 2, h, h + rh, sz - 2, sz + 2, M.roof, { uv: 3 });
    B.aabb(sx + 2, x1, h, h + rh, sz - 2, sz + 2, M.roof, { uv: 3 });
    for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.25], [x0, x1, z1 - 0.25, z1], [x0, x0 + 0.25, z0, z1], [x1 - 0.25, x1, z0, z1]]) B.aabb(a, b, h + rh, h + rh + 0.35, c, d, M.concreteDark, { uv: 2 });
    for (const x of [x0 + 3, x1 - 3]) B.add(new THREE.BoxGeometry(0.25, 0.08, z1 - z0 - 3), M.lamp, x, h - 0.08, (z0 + z1) / 2);
    sign('LOCK-IT-UP STORAGE', '#b8433a', '#fff3dc', (d0 + d1) / 2, 4.4, z1 + 0.02, 6, 0.9, 0, false);
    sign('NO ENTRY · KEY HOLDER ONLY', '#f4f1ea', '#b8433a', d1 + 1.6, 1.6, z1 + 0.02, 1.8, 0.5, 0, false);
    // a drainpipe up the west wall (climbable: listed in cw.pipes like the city's)
    const pz = 15;
    B.add(new THREE.CylinderGeometry(0.07, 0.07, h + rh - 0.3, 8), M.pipe, x0 - 0.12, (h + rh) / 2, pz);
    B.add(new THREE.CylinderGeometry(0.17, 0.09, 0.3, 8), M.pipe, x0 - 0.14, h + rh - 0.2, pz);
    pipes.push({ x: x0 - 0.12, z: pz, y0: 0, y1: h + rh + 0.35, top: h + rh, nx: -1, nz: 0 });
    // inside: a mini ramp (two quarters facing across the shed), a flat bar and a crate of spray cans
    B.ramp(x0 + t + 1.3, (z0 + z1) / 2, (z1 - z0) / 2 - t - 0.3, 1.3, 0, 1.8, -Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.ramp(x1 - t - 1.3, (z0 + z1) / 2, (z1 - z0) / 2 - t - 0.3, 1.3, 0, 1.8, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.rail([V3(-29, 0.42, 16.2), V3(-23, 0.42, 16.2)], { name: 'Flat Bar', mat: M.pipe, postStep: 3 });
    B.box(-20.2, 0, 24.4, 1.0, 0.6, 0.7, M.wood, { uv: 1 });
    // the skylight (cracked glass in a frame) and the roll-up door: their own meshes
    const glass = new THREE.Mesh(new THREE.BoxGeometry(4, 0.12, 4), new THREE.MeshLambertMaterial({ color: 0x8fd0e8, transparent: true, opacity: 0.55, emissive: 0x0d2a34 }));
    glass.position.set(sx, h + rh - 0.1, sz); scene.add(glass);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.16), steel), f2 = frame.clone(); frame.position.set(sx, h + rh - 0.05, sz); f2.rotation.y = Math.PI / 2; f2.position.copy(frame.position);
    scene.add(frame, f2);
    const skyCol = cw.add({ type: 'box', x: sx, z: sz, y0: h, y1: h + rh, hx: 2, hz: 2, tags: { weak: true } });
    refs.sky = { m: [glass, frame, f2], col: skyCol };
    const door = new THREE.Mesh(new THREE.BoxGeometry(d1 - d0, 3.4, 0.14), new THREE.MeshLambertMaterial({ color: 0x9aa3ad }));
    door.position.set((d0 + d1) / 2, 1.7, z1 - 0.2); scene.add(door);
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(d1 - d0, 0.04, 0.03), toon(0x5c6470)); s.position.set(0, -1.5 + i * 0.42, 0.08); door.add(s); }
    const doorCol = cw.add({ type: 'box', x: (d0 + d1) / 2, z: z1 - 0.2, y0: 0, y1: 3.4, hx: (d1 - d0) / 2, hz: 0.2, tags: {} });
    refs.door = { m: door, col: doorCol };
  }

  // ---------------------------------------------------------- The Crow's Nest (water tower on the Lockup)
  {
    const { x, z, deck, r, tank } = TOWER, base = LOCK.h + 0.4;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.cyl(x + a * 1.5, base, z + b * 1.5, 0.14, deck - base, steel, { seg: 8, cr: 0.18 });
    for (const y of [base + 1.6, base + 3.3]) for (const [a, b, yaw] of [[0, -1.5, 0], [0, 1.5, 0], [-1.5, 0, Math.PI / 2], [1.5, 0, Math.PI / 2]]) B.add(new THREE.BoxGeometry(3, 0.08, 0.08), steel, x + a, y, z + b, yaw);
    B.cyl(x, deck - 0.2, z, r, 0.2, M.metal, { seg: 24 }); // the catwalk round the tank
    B.cyl(x, deck, z, tank, 3.0, M.wood, { seg: 20 });
    B.add(new THREE.ConeGeometry(tank + 0.25, 1.4, 20), M.trimRed, x, deck + 3.7, z);
    for (const y of [deck + 0.6, deck + 2.3]) B.add(new THREE.TorusGeometry(tank + 0.03, 0.05, 6, 24).rotateX(Math.PI / 2), steel, x, y, z);
    // the railing: a loop to grind, with posts
    const ring = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ring.push(V3(x + Math.cos(a) * (r - 0.12), deck + 0.95, z + Math.sin(a) * (r - 0.12))); }
    B.rail(ring, { loop: true, r: 0.05, name: 'Tower Railing', mat: steel, postBase: deck, postStep: 1.3 });
    sign('SUDS', '#e8d8b0', '#2f8a8a', x, deck + 1.6, z + tank + 0.03, 2.2, 0.8, 0, false);
  }

  // ---------------------------------------------------------- Billboard Row
  {
    const faces = [['MOXIE COLA · IT BOUNCES BACK', '#ff4fa3', '#fff3dc'], ['SPOKE & SPATULA · OPEN ALL NIGHT', '#2f8a8a', '#ffd23f'], ['GILT HOLDINGS · A BRIGHTER CITY', '#1a1030', '#ffd23f']];
    BOARDS.forEach((b, i) => {
      const { z0, z1, h } = b, zc = (z0 + z1) / 2, len = z1 - z0;
      // two steel legs, the panel, the catwalk and its rail
      for (const z of [z0 + 0.6, z1 - 0.6]) B.box(124.3, 0, z, 0.5, h + 4.2, 0.5, steel, { uv: 1 });
      B.aabb(124.0, 124.6, h + 0.6, h + 4.2, z0, z1, M.ply, { uv: 2 });
      sign(faces[i][0], faces[i][1], faces[i][2], 123.98, h + 2.4, zc, len - 0.4, 3.2, -Math.PI / 2, i === 2);
      B.aabb(122.0, 124.0, h - 0.2, h, z0, z1, M.metal, { uv: 2 });
      for (const z of [z0 + 0.6, z1 - 0.6]) B.add(new THREE.BoxGeometry(1.8, 0.08, 0.08), steel, 123, h - 0.5, z); // brackets
      B.rail([V3(122.1, h + 1.0, z0 + 0.15), V3(122.1, h + 1.0, z1 - 0.15)], { r: 0.04, name: 'Catwalk Rail', mat: steel, postBase: h, postStep: 2 });
      for (let k = 0; k < 4; k++) B.add(new THREE.ConeGeometry(0.12, 0.25, 6).rotateZ(Math.PI), hdr(0xfff0c0, 2.2), 122.8, h + 0.3, z0 + 1 + k * (len - 2) / 3); // footlights
    });
    // crates up to the first catwalk
    B.box(123.4, 0, 61.6, 1.8, 1.3, 1.8, M.wood, { uv: 1 });
    B.box(123.4, 0, 59.5, 1.8, 2.6, 1.8, M.wood, { uv: 1 });
    // a ladder from the second catwalk's level hangs off its south leg: jump from the first catwalk to grab it
    const L = BOARDS[1], lz = L.z1 + 0.15;
    for (const dx of [-0.25, 0.25]) B.add(new THREE.BoxGeometry(0.05, L.h + 1 - 3.2, 0.05), M.pipe, 123.1 + dx, (L.h + 1 + 3.2) / 2, lz);
    for (let y = 3.5; y < L.h + 1; y += 0.35) B.add(new THREE.BoxGeometry(0.5, 0.04, 0.04), M.pipe, 123.1, y, lz);
    pipes.push({ x: 123.1, z: lz, y0: 3.2, y1: L.h + 0.4, top: L.h, nx: 0, nz: 1 });
    // a goo hook between the second and the top catwalk
    const gooKnob = toon(0x9be22d, { emissive: 0x1f4a08 }), hy = BOARDS[2].h + 3.6, hz = (BOARDS[1].z0 + BOARDS[2].z1) / 2;
    const legZ = BOARDS[2].z1 - 0.6; // an arm off the top billboard's leg holds the hook out over the gap
    B.add(new THREE.BoxGeometry(0.14, 0.14, hz - legZ + 0.1), steel, 124.3, hy + 0.6, (hz + legZ) / 2);
    B.add(new THREE.BoxGeometry(1.3, 0.14, 0.14), steel, 123.7, hy + 0.6, hz);
    B.add(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6), M.dark, 123.1, hy + 0.32, hz);
    B.add(new THREE.TorusGeometry(0.2, 0.05, 6, 14), M.pipe, 123.1, hy + 0.05, hz);
    B.add(new THREE.SphereGeometry(0.17, 12, 8), gooKnob, 123.1, hy - 0.12, hz);
    cw.anchors.push(V3(123.1, hy, hz));
  }

  // ---------------------------------------------------------- The Perch
  {
    const { x, z, y, r } = PERCH;
    B.cyl(x, 0, z, 0.22, y - 0.25, M.dark, { seg: 10, cr: 0.26 });
    B.cyl(x, y - 0.25, z, r, 0.25, M.metal, { seg: 16 });
    B.add(new THREE.TorusGeometry(r, 0.05, 6, 20).rotateX(Math.PI / 2), M.yellow, x, y + 0.02, z);
    sign('THE PERCH · PIGEONS ONLY', '#f2c230', '#1a1030', x + 0.06, y + 1.3, z, 2.4, 0.6, Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.1, 1.3, 0.1), M.dark, x, y + 0.65, z);
  }

  cw.spotRefs = refs;
  return refs;
}

// ------------------------------------------------------------------ discovery, the skylight and the door
export class Spots {
  constructor(game) {
    this.g = game; this.list = SPOTS; this.s = { found: {}, sky: false, door: false };
    this.refs = game.world.spotRefs || {};
    this.t = 0; this.chain = new Set(); this.lap = 0; this.lapA = null;
    // a lip trick inside the Lockup (City Goal)
    const prev = game.combo.onAdd;
    game.combo.onAdd = (name, v) => { prev?.(name, v); if (LIP_NAMES.includes(name) && inBox(SPOTS[2].zone, game.player.pos)) game.goals?.complete('lockLip'); };
    // a faint gold shimmer over each spot until it's found
    this.marks = SPOTS.map((sp) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd23f).multiplyScalar(1.8), transparent: true, opacity: 0.8 }));
      m.rotation.x = Math.PI / 2; m.position.set(sp.at[0], sp.at[1] + 0.08, sp.at[2]); game.scene.add(m); return m;
    });
  }
  get found() { return SPOTS.filter((s) => this.s.found[s.id]).length; }
  get total() { return SPOTS.length; }

  update(dt) {
    this.t += dt;
    const g = this.g, P = g.player;
    SPOTS.forEach((sp, i) => { const m = this.marks[i]; m.visible = !this.s.found[sp.id]; if (m.visible) { m.rotation.z = this.t * 0.8; m.scale.setScalar(1 + Math.sin(this.t * 3 + i) * 0.1); } });
    if (g.cine?.on || g.dlg || P.locked) return;
    for (const sp of SPOTS) if (!this.s.found[sp.id] && inBox(sp.zone, P.pos) && P.state !== 'air') this.find(sp.id);
    // the Lockup's door opens from the inside
    if (!this.s.door && inBox(SPOTS[2].zone, P.pos)) this.openDoor(true);
    this.goalWatch(P);
  }
  // City Goals at the spots: a full lap of the tower railing; all three catwalks in one combo
  goalWatch(P) {
    const g = this.g, rail = P.state === 'grind' ? P.rail : null;
    if (!g.combo.active) this.chain.clear();
    if (rail?.name === 'Catwalk Rail') { this.chain.add(rail); if (this.chain.size >= 3) g.goals?.complete('boardRails'); }
    if (rail?.name === 'Tower Railing') {
      const a = Math.atan2(P.pos.z - TOWER.z, P.pos.x - TOWER.x);
      if (this.lapA !== null) { let d = a - this.lapA; d = Math.atan2(Math.sin(d), Math.cos(d)); this.lap += d; }
      this.lapA = a;
      if (Math.abs(this.lap) >= Math.PI * 2) g.goals?.complete('nestLap');
    } else { this.lap = 0; this.lapA = null; }
  }
  find(id) {
    const sp = SPOTS.find((s) => s.id === id), g = this.g; if (!sp || this.s.found[id]) return;
    this.s.found[id] = 1;
    g.addBolts?.(25, V3(...sp.at));
    g.celebrate?.();
    g.hud.toast(`HIDDEN SPOT ${this.found}/${this.total}: ${sp.name}`, 'good');
    if (this.found === this.total) setTimeout(() => { g.addBolts?.(100, g.player.pos.clone()); g.hud.toast('Every hidden spot found! +100 bolts. Kip has skated EVERY spot.', 'good'); }, 1800);
    g.save?.();
  }
  // a heavy landing (js/entities.js impact) on the skylight smashes it
  impact(pos, kind) {
    if (this.s.sky || kind !== 'meteor') return;
    const [sx, sz] = LOCK.sky;
    if (Math.abs(pos.x - sx) < 2.4 && Math.abs(pos.z - sz) < 2.4 && pos.y > LOCK.h - 0.5 && pos.y < LOCK.h + 1.5) this.smash(true);
  }
  smash(fx) {
    this.s.sky = true; const r = this.refs.sky; if (!r) return;
    r.col.enabled = false; for (const m of r.m) m.visible = false;
    if (fx) { const g = this.g; g.fx?.burst?.(V3(LOCK.sky[0], LOCK.h, LOCK.sky[1]), 0x8fd0e8, 24, 7); g.audio?.smash?.(); g.fx?.addShake?.(0.5); g.hud.toast('CRASH! Straight through the skylight.'); g.save?.(); }
  }
  openDoor(fx) {
    this.s.door = true; const r = this.refs.door; if (!r) return;
    r.col.enabled = false; r.m.position.y = 3.25; r.m.scale.y = 0.08;
    if (fx) this.g.hud.toast('The Lockup door rolls up from the inside.');
  }
  // Pause → City Goals: found spots by name; the rest as a hint
  render() {
    const el = document.querySelector('#spotList'); if (!el) return;
    el.innerHTML = SPOTS.map((sp) => this.s.found[sp.id]
      ? `<li class="done"><i>✔</i><span>${sp.name} <small>(${sp.area})</small></span><b>25</b></li>`
      : `<li><i></i><span>??? <small>${sp.hint}</small></span><b>25</b></li>`).join('');
    document.querySelector('#spotCount').textContent = `${this.found}/${this.total}`;
  }
  serialize() { return { found: { ...this.s.found }, sky: this.s.sky, door: this.s.door }; }
  load(s) {
    this.s = { found: { ...(s?.found || {}) }, sky: !!s?.sky, door: !!s?.door };
    const r = this.refs;
    if (r.sky) { r.sky.col.enabled = !this.s.sky; for (const m of r.sky.m) m.visible = !this.s.sky; }
    if (r.door) { if (this.s.door) this.openDoor(false); else { r.door.col.enabled = true; r.door.m.position.y = 1.7; r.door.m.scale.y = 1; } }
  }
}
