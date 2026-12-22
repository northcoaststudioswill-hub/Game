// RUST FLATS: the old freight edge of town, out past the west tunnel. Everything here was first built
// inside Scrap City (REBOUND), then moved out when Kip & Moxie filled those streets: the Rustway (an
// elevated freight line with a collapsed span and a long hill), the Settling Tank at the hill's foot, the
// Substation (a secret behind a cracked wall), Gutter Garage (a three-level car park that gaps onto the
// Rustway), the Skyview Drive-In, the Freeway to Nowhere, the Box Yard and the Spillway storm ditch.
// They keep their old layout: the code below still speaks city coordinates, and every call goes through
// a builder that shifts it by (DX, DZ). gaps.js, goals.js, entities.js and the bots use the same shift.
import THREE from './three.js';
import { wallUV } from './scenery.js';
import * as TX from './textures.js';
import { world as wmat } from './materials.js';
import { rng } from './util.js';
import { mergeGeos } from './builder.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const FLATS = { DX: -2688, DZ: 51 };
export const toFlats = (x, z) => [x + FLATS.DX, z + FLATS.DZ];
// a predicate in city coordinates, tested against a world position in the Flats
export const inFlats = (f) => (p) => f({ x: p.x - FLATS.DX, y: p.y, z: p.z - FLATS.DZ });

// a Builder that adds (dx, dz) to everything it places
function shifted(B, dx, dz) {
  const off = new THREE.Vector3(dx, 0, dz);
  const f = {
    add: (g, m, x = 0, y = 0, z = 0, ...r) => B.add(g, m, x + dx, y, z + dz, ...r),
    box: (x, y0, z, ...r) => B.box(x + dx, y0, z + dz, ...r),
    aabb: (x0, x1, y0, y1, z0, z1, ...r) => B.aabb(x0 + dx, x1 + dx, y0, y1, z0 + dz, z1 + dz, ...r),
    ramp: (x, z, ...r) => B.ramp(x + dx, z + dz, ...r),
    cyl: (x, y0, z, ...r) => B.cyl(x + dx, y0, z + dz, ...r),
    rail: (pts, o) => B.rail(pts.map((p) => p.clone().add(off)), o),
  };
  return new Proxy(B, { get: (t, k) => f[k] || (typeof t[k] === 'function' ? t[k].bind(t) : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
}

export function buildFlats(scene, cw0, B0, M, h) {
  const { DX, DZ } = FLATS;
  const B = shifted(B0, DX, DZ);
  const ground = (x0, x1, z0, z1, ...r) => h.ground(x0 + DX, x1 + DX, z0 + DZ, z1 + DZ, ...r);
  const sign = (t, bg, fg, x, y, z, ...r) => h.sign(t, bg, fg, x + DX, y, z + DZ, ...r);
  const addDecal = (tex, x, y, z, ...r) => h.addDecal(tex, x + DX, y, z + DZ, ...r);
  const cw = { pits: { push: (p) => cw0.pits.push({ ...p, x0: p.x0 + DX, x1: p.x1 + DX, z0: p.z0 + DZ, z1: p.z1 + DZ }) } };

  // ---- the ground: asphalt and gravel over the whole lot, carved round the Settling Tank (x 82..102,
  // z 70..94) and the Spillway (x -50..70, z 106..120); bounds with the tunnel mouth in the east wall
  const lot = wmat(TX.get('gravel'), 0xc8b8a0);
  ground(-128, 128, -128, 70, M.asphalt, 0, 6);
  ground(-128, 82, 70, 106, M.asphalt, 0, 6); ground(102, 128, 70, 106, M.asphalt, 0, 6); ground(82, 102, 94, 106, M.asphalt, 0, 6);
  ground(126, 140, 60, 100, M.asphalt, 0.006, 6); // under the east wall's gap, out to the tunnel's floor
  ground(-128, -50, 106, 128, lot, 0, 8); ground(70, 128, 106, 128, lot, 0, 8); ground(-50, 70, 120, 128, lot, 0, 8);
  for (const [x0, x1, z0, z1] of [[-132, 132, -132, -128], [-132, 132, 128, 132], [-132, -128, -128, 128], [128, 132, -128, 75], [128, 132, 85, 128]]) B.aabb(x0, x1, -5, 35, z0, z1, null, { tags: { noCam: true } });
  for (const [z0, z1] of [[44, 75], [85, 116]]) B.aabb(128, 129, 0, 6.6, z0, z1, M.concreteDark, { uv: 3, collide: false }); // a retaining wall either side of the tunnel mouth
  // brick sheds and gas holders round the rim (no collision: the bounds sit inside them)
  {
    const r = rng(91), geos = [], holders = [];
    for (let i = 0; i < 26; i++) {
      const side = i % 4, t = -120 + ((i * 37) % 240), w = 10 + r() * 8, hh = 8 + r() * 12;
      const [x, z] = side === 0 ? [t, -138] : side === 1 ? [t, 138] : side === 2 ? [-138, t] : [138, t];
      if (side === 3 && Math.abs(z - 80) < 18) continue; // the tunnel mouth
      if (r() < 0.25) holders.push(new THREE.CylinderGeometry(7, 7, hh + 4, 18).translate(x + DX, (hh + 4) / 2, z + DZ));
      else geos.push(new THREE.BoxGeometry(side < 2 ? w : 10, hh, side < 2 ? 10 : w).translate(x + DX, hh / 2, z + DZ));
    }
    for (const [list, mat] of [[geos, M.brick], [holders, M.metal]]) { if (!list.length) continue; const m = new THREE.Mesh(wallUV(mergeGeos(list), 6, 6), mat); m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
  }
  sign('RUST FLATS', '#5a3a2a', '#ffd23f', 125.5, 7.2, 80, 9, 1.4, -Math.PI / 2, true);

  // ------------------------------------------------------------ The Rustway (abandoned elevated freight line)
  // One long line linking the skatepark to the Deep End: a ramp up by the park, a deck east along the
  // construction fence, a corner south past the junkyard with a collapsed span to gap, then a long
  // downhill that runs straight through the pool's gate. You can ride underneath it too.
  {
    const H = 3.5, T = 0.5; // deck top and slab thickness
    const slab = (x0, x1, z0, z1) => {
      B.aabb(x0, x1, H - T, H, z0, z1, M.concreteDark, { uv: 3 });
      // rusty girders under the long edges (visual only)
      if (x1 - x0 > z1 - z0) { B.aabb(x0, x1, H - T - 0.35, H - T, z0, z0 + 0.3, M.rust, { uv: 2, collide: false }); B.aabb(x0, x1, H - T - 0.35, H - T, z1 - 0.3, z1, M.rust, { uv: 2, collide: false }); }
      else { B.aabb(x0, x0 + 0.3, H - T - 0.35, H - T, z0, z1, M.rust, { uv: 2, collide: false }); B.aabb(x1 - 0.3, x1, H - T - 0.35, H - T, z0, z1, M.rust, { uv: 2, collide: false }); }
    };
    const pillars = (pts) => { for (const [x, z] of pts) B.cyl(x, 0, z, 0.38, H - T, M.rust, { seg: 10 }); };
    // west ramp up (rises toward +x), beside the skatepark's south end
    B.ramp(25, 36, 2.2, 5, 0, H, Math.PI / 2, M.concreteDark, { uv: 3 });
    // east leg along the construction fence
    slab(30, 60, 33.8, 38.2);
    pillars([[34, 34.6], [34, 37.4], [42, 34.6], [42, 37.4], [50, 34.6], [50, 37.4], [57.5, 34.6], [57.5, 37.4]]);
    // south leg past the junkyard, with a collapsed span (z 55..58.5) to gap
    slab(55.8, 60.2, 38.2, 55); slab(55.8, 60.2, 58.5, 78);
    pillars([[56.4, 46], [59.6, 46], [56.4, 53.8], [59.6, 53.8], [56.4, 59.7], [59.6, 59.7], [56.4, 68], [59.6, 68], [56.4, 76], [59.6, 76]]);
    // broken ends: a lip of rebar and a hazard board on each side of the hole
    for (const z of [55, 58.5]) B.aabb(55.8, 60.2, H, H + 0.08, z - 0.15, z + 0.15, M.hazard, { uv: 1, collide: false });
    // the east turn and the hill: 3.5 m down over 14 m, straight at the Deep End's gate
    slab(54.5, 62, 78, 86.5); // a wide corner pad: room to carve (or powerslide) the turn
    pillars([[55.2, 85.8], [61.3, 85.8], [61.3, 78.7]]);
    B.ramp(69, 82.5, 4, 7, 0, H, -Math.PI / 2, M.concreteDark, { uv: 3 }); // as wide as the corner pad
    // a launch kicker in the south half of the pool gate: hit it off the hill to fly into the bowl
    B.ramp(77.2, 83.1, 1.0, 0.9, 0, 0.7, Math.PI / 2, M.ply, { uv: 1 });
    // freight tracks down the middle (low grind rails) and side rails
    const track = (a, b) => B.rail([a, b], { posts: false, r: 0.06, name: 'Freight Track', mat: M.pipeRust });
    track(V3(30.5, H + 0.08, 35.3), V3(59.5, H + 0.08, 35.3)); track(V3(30.5, H + 0.08, 36.7), V3(56, H + 0.08, 36.7));
    track(V3(57.3, H + 0.08, 38.5), V3(57.3, H + 0.08, 54.6)); track(V3(58.7, H + 0.08, 38.5), V3(58.7, H + 0.08, 54.6));
    track(V3(57.3, H + 0.08, 58.9), V3(57.3, H + 0.08, 84)); track(V3(58.7, H + 0.08, 58.9), V3(58.7, H + 0.08, 80.5));
    B.rail([V3(31, H + 0.85, 33.95), V3(59.8, H + 0.85, 33.95)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    B.rail([V3(60.05, H + 0.85, 39), V3(60.05, H + 0.85, 54.6)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    B.rail([V3(60.05, H + 0.85, 58.9), V3(60.05, H + 0.85, 77.8)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    // a handrail down the hill (its south edge)
    B.rail([V3(62, H + 0.85, 86.35), V3(75.6, 0.85, 86.35)], { name: 'Hill Rail', postBase: 0, postStep: 2.5 });
    // dressing: a signal gantry over the deck, a sign at the bottom of the ramp up
    B.box(46, H, 33.9, 0.3, 3.2, 0.3, M.dark); B.box(46, H, 38.1, 0.3, 3.2, 0.3, M.dark);
    B.box(46, H + 3.2, 36, 0.4, 0.4, 4.6, M.dark, { collide: false });
    for (const [z, c] of [[35, M.neonPink], [37, M.neonYel]]) B.add(new THREE.SphereGeometry(0.2, 10, 8), c, 46.25, H + 3.08, z); // hung from the crossbar
    sign('THE RUSTWAY', '#5a3a2a', '#ffd23f', 22.7, 2.2, 31.5, 5, 1, Math.PI, false);
    B.add(new THREE.BoxGeometry(0.25, 3, 0.25), M.dark, 20.4, 1.5, 31.6); B.add(new THREE.BoxGeometry(0.25, 3, 0.25), M.dark, 25, 1.5, 31.6);
    addDecal(TX.graffiti(3), 59.95 + 0.27, 1.5, 70, 6, 2.4, Math.PI / 2);
  }


  // ------------------------------------------------------------ The Settling Tank (where the Rustway's hill runs out)
  // An old water-works tank sunk into the ground, the same shape as the city's Deep End (quarter walls all
  // round, a low spine across the middle) so the Rustway's Express Drop still has somewhere to land.
  {
    const x0 = 82, x1 = 102, z0 = 70, z1 = 94, fy = -3.2, w = 1.6; // w = depth/2: a true quarter circle, vertical at the coping
    cw.pits.push({ x0, x1, z0, z1, y: fy });
    ground(x0, x1, z0, z1, M.concreteDark, fy, 4);
    // all four walls run the full length; where they overlap the higher surface wins: square-pool corners
    B.ramp((x0 + x1) / 2, z0 + w, (x1 - x0) / 2, w, fy, 0, Math.PI, M.concrete, { profile: 'quarter', uv: 3 });
    B.ramp((x0 + x1) / 2, z1 - w, (x1 - x0) / 2, w, fy, 0, 0, M.concrete, { profile: 'quarter', uv: 3 });
    B.ramp(x0 + w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, -Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3 });
    B.ramp(x1 - w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3 });
    // a tile band just under the coping, like a real pool
    for (const [x, z, ww, yaw] of [[(x0 + x1) / 2, z0 + 0.02, x1 - x0, 0], [(x0 + x1) / 2, z1 - 0.02, x1 - x0, Math.PI], [x0 + 0.02, (z0 + z1) / 2, z1 - z0, Math.PI / 2], [x1 - 0.02, (z0 + z1) / 2, z1 - z0, -Math.PI / 2]]) {
      B.add(new THREE.PlaneGeometry(ww, 0.35), M.rust, x, -0.2, z, yaw);
    }
    // spine across the middle (back-to-back quarters), with its own grindable top
    const sz = (z0 + z1) / 2, sh = fy + 1.3;
    B.ramp((x0 + x1) / 2, sz - 1.1, 6, 1.1, fy, sh, 0, M.concrete, { profile: 'quarter', uv: 2, coping: false, tags: { openBack: true } });
    B.ramp((x0 + x1) / 2, sz + 1.1, 6, 1.1, fy, sh, Math.PI, M.concrete, { profile: 'quarter', uv: 2, coping: false, tags: { openBack: true } });
    B.rail([V3((x0 + x1) / 2 - 5.8, sh + 0.04, sz), V3((x0 + x1) / 2 + 5.8, sh + 0.04, sz)], { posts: false, r: 0.07, name: 'Tank Spine' });
    B.add(new THREE.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2), M.dark, 92, fy + 0.02, 90);
    // pool deck paving (four strips round the hole), loungers, a lifeguard chair, a fence and the sign
    ground(76, 108, 64, z0, M.concrete, 0.01, 4); ground(76, 108, z1, 102, M.concrete, 0.01, 4);
    ground(76, x0, z0, z1, M.concrete, 0.01, 4); ground(x1, 108, z0, z1, M.concrete, 0.01, 4);
    for (const [a, b, c, d] of [[75, 109, 63, 63.4], [75, 109, 102.6, 103], [108.6, 109, 63, 103]]) B.aabb(a, b, 0, 1.3, c, d, M.metal, { uv: 2 });
    B.aabb(75, 75.4, 0, 1.3, 63, 76, M.metal, { uv: 2 }); B.aabb(75, 75.4, 0, 1.3, 88, 103, M.metal, { uv: 2 }); // gate gap on the city side
    B.rail([V3(75.2, 1.35, 63.2), V3(75.2, 1.35, 76)], { posts: false, name: 'Tank Fence' });
    B.rail([V3(75.2, 1.35, 88), V3(75.2, 1.35, 102.8)], { posts: false, name: 'Tank Fence' });
    sign('SETTLING TANK', '#5a3a2a', '#ffd23f', 75.0, 3.2, 82, 8, 1.4, -Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.3, 3.2, 0.3), M.dark, 75.1, 1.6, 78.3); B.add(new THREE.BoxGeometry(0.3, 3.2, 0.3), M.dark, 75.1, 1.6, 85.7);
  }


  // ------------------------------------------------------------ The Substation (secret DIY spot, east edge)
  // A walled-off old power substation that locals turned into a DIY spot. The only way in is the
  // cracked section of its west wall (z -40..-34, an entities.js breakable): wall-plant it, or hit it
  // heavy. Inside: a mini ramp with decks, transformer ledges, a kinked bus-bar rail and a bank-to-wall.
  {
    const x0 = 103, x1 = 126, z0 = -52, z1 = -14, WH = 4.5;
    ground(x0, x1, z0, z1, M.concrete, 0.01, 4);
    // perimeter walls (the cracked gap in the west wall is filled by the breakable)
    B.aabb(x0, x0 + 0.6, 0, WH, z0, -40, M.brick, { uv: 3 }); B.aabb(x0, x0 + 0.6, 0, WH, -34, z1, M.brick, { uv: 3 });
    B.aabb(x0, x1, 0, WH, z0, z0 + 0.6, M.brick, { uv: 3 }); B.aabb(x0, x1, 0, WH, z1 - 0.6, z1, M.brick, { uv: 3 });
    B.aabb(125.4, x1, 0, WH, z0, z1, M.brick, { uv: 3 });
    for (const z of [-51.6, -14.4]) B.aabb(x0, x1, WH, WH + 0.25, z - 0.25, z + 0.25, M.metal, { uv: 2, collide: false }); // razor-wire capping (visual)
    // mini ramp across the north end: two true quarters (1.8 m) facing over a 9 m flat, with decks
    const mh = 1.8, mz = -47;
    B.ramp(107.9, mz, 3.5, 0.9, 0, mh, -Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.ramp(118.9, mz, 3.5, 0.9, 0, mh, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.aabb(103.6, 107, 0, mh, -51.4, -43.5, M.ply, { uv: 2 }); B.aabb(119.8, 125.4, 0, mh, -51.4, -43.5, M.ply, { uv: 2 });
    B.ramp(122.6, -40.75, 2.8, 2.75, 0, mh, Math.PI, M.ply, { uv: 2 }); // roll-in ramp up onto the east deck
    // transformer ledges and the bus bar between them
    B.aabb(107, 110.5, 0, 1.0, -30, -27, M.trimTeal, { uv: 1 }); B.aabb(115, 118.5, 0, 1.0, -22, -19, M.trimTeal, { uv: 1 });
    B.rail([V3(107.1, 1.04, -27.02), V3(110.4, 1.04, -27.02)], { posts: false, r: 0.05, name: 'Transformer Ledge' });
    B.rail([V3(115.1, 1.04, -19.02), V3(118.4, 1.04, -19.02)], { posts: false, r: 0.05, name: 'Transformer Ledge' });
    for (const [x, z] of [[108.75, -30], [116.75, -22]]) { // cooling fins on the north face (low, visual); tops stay clean ledges
      for (let i = -3; i <= 3; i++) B.add(new THREE.BoxGeometry(0.08, 0.75, 0.3), M.dark, x + i * 0.45, 0.45, z - 0.15);
    }
    B.rail([V3(112.8, 0.55, -33), V3(112.8, 1.25, -25), V3(112.8, 1.25, -17)], { name: 'Bus Bar', postStep: 2, mat: M.pipeRust });
    // bank-to-wall along the east wall: carve up it, then wallride the wall above
    B.ramp(123.8, -24, 8, 1.6, 0, 2.0, Math.PI / 2, M.concreteDark, { uv: 3 });
    // dressing: a hanging work lamp, warning signs, DIY paint, cable spool
    sign('DANGER  ·  KEEP OUT', '#f2c230', '#1d1b22', x0 - 0.02, 3.2, -45, 5, 0.9, -Math.PI / 2, false);
    sign('THE SUBSTATION', '#1d1b22', '#3ff2d6', 125.38, 3.4, -32, 7, 1.2, -Math.PI / 2, true);
    addDecal(TX.graffiti(5), x0 + 0.62, 1.6, -24, 7, 2.6, Math.PI / 2);
    addDecal(TX.graffiti(1), 114, 1.6, z1 - 0.62, 6, 2.4, Math.PI);
    B.cyl(110, 0, -37, 0.9, 0.9, M.wood, { seg: 14 });
    B.add(new THREE.SphereGeometry(0.25, 10, 8), M.lamp, 113.5, 3.6, -38); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), M.dark, 113.5, 4.2, -38); B.aabb(103.6, 125.4, 4.62, 4.72, -38.05, -37.95, M.dark, { uv: 1, collide: false }); // work lamp on a cable across the yard
    // street side: a kicker lined up square with the cracked section, for a wall plant
    B.ramp(99.4, -37, 2.2, 1.0, 0, 0.75, Math.PI / 2, M.ply, { uv: 1 });
  }

  // ------------------------------------------------------------ Gutter Garage (three-level car park, north-east lot)
  // Ground floor open on all sides; a ramp at the east end climbs to level 2, a ramp at the west end
  // climbs to the roof. The roof has a quarter pipe, a curb, ledges, and a kicker at the west parapet
  // that gaps onto the Rustway deck (Garage to Rustway). Level 2's west edge is open: drop off it.
  {
    const x0 = 66, x1 = 122, z0 = 36, z1 = 58, L2 = 3.5, L3 = 7, T = 0.4;
    const slab = (a, b, y, c, d) => { B.aabb(a, b, y - T, y, c, d, M.concreteDark, { uv: 3 }); B.aabb(a, b, y - T - 0.05, y - T, c, d, M.dark, { uv: 2, collide: false }); };
    slab(x0, x1, L2, z0, 52.5); slab(x0, 100, L2, 52.5, z1); // level 2, open above ramp A
    slab(x0, x1, L3, 41.5, z1); slab(88, x1, L3, z0, 41.5); // roof, open above ramp B
    B.ramp(108, 55.25, 2.75, 8, 0, L2, -Math.PI / 2, M.concreteDark, { uv: 3 }); // ramp A: street → level 2 (enter at the east end)
    B.ramp(80, 38.75, 2.75, 8, L2, L3, Math.PI / 2, M.concreteDark, { uv: 3, base: L2 }); // ramp B: level 2 → roof
    // columns (kept clear of the ramps)
    for (const x of [70, 80, 90, 100, 110, 118]) for (const z of [40, 47, 54]) {
      if (!(x >= 100 && x <= 116 && z > 52)) B.cyl(x, 0, z, 0.35, L2 - T, M.concrete, { seg: 10 });
      if (!(x >= 72 && x <= 88 && z < 42) && !(x >= 100 && z > 52)) B.cyl(x, L2, z, 0.35, L3 - L2 - T, M.concrete, { seg: 10 });
    }
    // level 2 guard rails (grindable) on the north and south edges
    B.rail([V3(88.5, L2 + 0.9, 36.25), V3(121.7, L2 + 0.9, 36.25)], { name: 'Garage Rail', postBase: L2, postStep: 3 });
    B.rail([V3(66.3, L2 + 0.9, 57.75), V3(99.7, L2 + 0.9, 57.75)], { name: 'Garage Rail', postBase: L2, postStep: 3 });
    // roof parapets with a grindable ledge on top; a gap in the west parapet for the kicker
    const par = (a, b, c, d) => B.aabb(a, b, L3, L3 + 0.8, c, d, M.concrete, { uv: 2 });
    par(88, x1, z0, z0 + 0.3); par(x0, x1, z1 - 0.3, z1); par(x1 - 0.3, x1, z0, z1); par(x0, x0 + 0.3, 41.5, 44); par(x0, x0 + 0.3, 50, z1);
    B.rail([V3(88.2, L3 + 0.84, 36.15), V3(121.85, L3 + 0.84, 36.15)], { posts: false, r: 0.06, name: 'Garage Ledge' });
    B.rail([V3(66.15, L3 + 0.84, 57.85), V3(121.85, L3 + 0.84, 57.85)], { posts: false, r: 0.06, name: 'Garage Ledge' });
    // roof: a kicker aimed west at the Rustway, a curb, a quarter pipe against the east parapet
    B.ramp(68.2, 47, 3, 1.2, L3, L3 + 0.4, -Math.PI / 2, M.ply, { uv: 1, base: L3 });
    // a loading platform bolted to the Rustway's east side: the landing for the roof gap
    B.aabb(60.2, 64.6, L2 - 0.4, L2, 41, 53, M.concreteDark, { uv: 3 });
    for (const [x, z] of [[64, 41.6], [64, 52.4]]) B.cyl(x, 0, z, 0.3, L2 - 0.4, M.rust, { seg: 8 });
    B.aabb(64.45, 64.6, L2, L2 + 0.2, 41, 53, M.hazard, { uv: 1, collide: false });
    B.aabb(95, 105, L3, L3 + 0.45, 46, 48, M.concrete, { uv: 1 });
    for (const z of [46.02, 47.98]) B.rail([V3(95.1, L3 + 0.47, z), V3(104.9, L3 + 0.47, z)], { posts: false, r: 0.05, name: 'Roof Curb' });
    B.ramp(120.5, 47, 7, 1.2, L3, L3 + 2.4, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2, base: L3 });
    // parked cars (ollie them) and a curb on the ground floor, more cars on level 2
    for (const [x, y, z] of [[75, 0, 44], [86, 0, 50.5], [96, 0, 41], [92, L2, 44], [111, L2, 40], [70, L2, 50]]) B.box(x, y, z, 1.8, 1.4, 3.6, M.car, { uv: 4 });
    B.aabb(100, 112, 0, 0.35, 45.5, 46.5, M.concrete, { uv: 1 });
    for (const z of [45.52, 46.48]) B.rail([V3(100.1, 0.37, z), V3(111.9, 0.37, z)], { posts: false, r: 0.05, name: 'Parking Curb' });
    // bay lines on each deck, a neon sign on the south face, arrows on the ramps
    for (const y of [0.02, L2 + 0.01, L3 + 0.01]) for (let x = 70; x < 120; x += 4) B.add(new THREE.PlaneGeometry(0.15, 3).rotateX(-Math.PI / 2), M.white, x, y, 42.5);
    ground(x0, x1, z0, z1, M.concrete, 0.012, 4);
    for (const y of [L2 - T - 0.1, L3 - T - 0.1]) for (let x = 73; x < 120; x += 8) for (const z of [43.5, 50.5]) B.add(new THREE.BoxGeometry(2.4, 0.06, 0.22), M.lamp, x, y, z); // strip lights
    sign('GUTTER GARAGE', '#1d1b22', '#ff4fa3', 94, 5.25, 58.06, 9, 1.4, 0, true);
    sign('UP', '#f2c230', '#1d1b22', 121.9, 1.6, 55.25, 1.6, 0.8, Math.PI / 2, false);
    addDecal(TX.graffiti(6), 66.1, 1.7, 47, 6, 2.4, -Math.PI / 2);
  }

  // ------------------------------------------------------------ The Skyview Drive-In (west strip: the Starlite's old rival, shut for years)
  // A dead drive-in cinema: six rows of car humps to pump and hop, a giant screen with a bank at its base
  // (bank-to-wallride), a snack bar you can ramp onto, and a projector wire rail strung down over the humps.
  {
    const x0 = -125, x1 = -103, z0 = -58, z1 = 44, xc = (x0 + x1) / 2;
    ground(x0, x1, z0, z1, M.asphalt, 0.01, 6);
    // the screen: a tall wall facing the lot, on a dark frame
    B.aabb(x0 + 1, x1 - 1, 0, 9, -57.4, -56.6, M.dark, { uv: 3, tags: { screen: true } });
    sign('CLOSED  ·  THANKS FOR 40 YEARS', '#f4f1ea', '#2a2530', xc, 5.2, -56.58, 18, 7, 0, false);
    for (const x of [x0 + 2, xc, x1 - 2]) B.aabb(x - 0.2, x + 0.2, 0, 9.4, -58.6, -57.4, M.dark, { uv: 2, collide: false });
    B.ramp(xc, -54.8, 10, 1.8, 0, 1.6, Math.PI, M.concreteDark, { uv: 3 }); // bank into the screen's base
    // car humps: back-to-back banks across the lot
    for (const z of [-44, -34, -24, -14, -4, 6]) {
      B.ramp(xc, z - 1.5, 8.5, 1.5, 0, 0.6, 0, M.concrete, { uv: 3 }); B.ramp(xc, z + 1.5, 8.5, 1.5, 0, 0.6, Math.PI, M.concrete, { uv: 3 });
      B.add(new THREE.PlaneGeometry(17, 0.3).rotateX(-Math.PI / 2), M.yellow, xc, 0.615, z); // painted crest
      for (const x of [x0 + 1.4, x1 - 1.4]) { B.cyl(x, 0, z, 0.08, 1.2, M.metal, { seg: 6 }); B.box(x, 1.2, z, 0.5, 0.35, 0.3, M.trimRed, { collide: false }); } // speaker posts
    }
    // snack bar / projection booth, with a ramp up its south side and ledges round the roof
    const sh = 3.2;
    B.aabb(-120, -108, 0, sh, 16, 30, M.f3, { uv: 4 });
    B.ramp(-114, 33, 5.8, 3, 0, sh, Math.PI, M.concreteDark, { uv: 3 });
    for (const [a, b, c, d] of [[-120, -119.7, 16, 30], [-108.3, -108, 16, 30]]) B.aabb(a, b, sh, sh + 0.5, c, d, M.concrete, { uv: 1 });
    B.rail([V3(-119.85, sh + 0.54, 16.4), V3(-119.85, sh + 0.54, 29.8)], { posts: false, r: 0.05, name: 'Snack Bar Ledge' });
    B.rail([V3(-108.15, sh + 0.54, 16.4), V3(-108.15, sh + 0.54, 29.8)], { posts: false, r: 0.05, name: 'Snack Bar Ledge' });
    sign('SNACK BAR', '#b8433a', '#ffd23f', -114, 2.3, 15.97, 6, 1.1, Math.PI, true);
    B.add(new THREE.BoxGeometry(1.2, 0.8, 1.2), M.dark, -117.5, sh + 0.4, 18); // the projector, aimed at the screen
    // the projector wire: from a pole on the booth roof, down over three rows of humps
    B.cyl(-114, sh, 16.6, 0.12, 1.5, M.dark, { seg: 8 }); B.cyl(-114, 0, -9, 0.12, 1.4, M.dark, { seg: 8 });
    B.rail([V3(-114, sh + 1.3, 17), V3(-114, 1.4, -9)], { posts: false, r: 0.06, name: 'Projector Wire', mat: M.pipeRust });
    // marquee by the south entrance
    sign('SKYVIEW DRIVE-IN', '#1d1b22', '#ff4fa3', -105.5, 4.6, 40, 8, 1.4, -Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.3, 5.2, 0.3), M.dark, -105.4, 2.6, 36.4); B.add(new THREE.BoxGeometry(0.3, 5.2, 0.3), M.dark, -105.4, 2.6, 43.6);
    // a chain-link fence along the Galleria side, with gaps at both ends
    B.aabb(x1 - 0.2, x1, 0, 1.6, -50, 34, M.metal, { uv: 2 });
  }

  // ------------------------------------------------------------ Freeway to Nowhere (south-west corner)
  // An unfinished elevated highway stub: a 34 m on-ramp climbs west to a 5 m deck that just stops, with a
  // vert quarter where the road should go on. Guard rails run the full length. Under the deck, locals
  // poured a DIY spot: a concrete hump and a manual pad between the pillars.
  {
    const z0 = 108, z1 = 116, FH = 5, T = 0.6;
    B.ramp(-73, 112, 4, 17, 0, FH, -Math.PI / 2, M.concreteDark, { uv: 4 }); // on-ramp, x -56 → -90
    B.aabb(-118, -90, FH - T, FH, z0, z1, M.concreteDark, { uv: 4 });
    for (const x of [-94, -102, -110, -114.5]) for (const z of [109, 115]) B.cyl(x, 0, z, 0.5, FH - T, M.concrete, { seg: 12 });
    for (const z of [z0 + 0.3, z1 - 0.3]) {
      B.aabb(-117.9, -90, FH, FH + 0.8, z - 0.2, z + 0.2, M.concrete, { uv: 2 }); // jersey barrier on the deck
      B.rail([V3(-56.6, 0.85, z), V3(-90, FH + 0.85, z), V3(-117.7, FH + 0.85, z)], { posts: false, r: 0.06, name: 'Guard Rail' }); // one rail, ramp to road's end
      for (let x = -59; x > -90; x -= 3) { const h = (-56.6 - x) / 33.4 * FH; B.add(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), B.railMat, x, h + 0.42, z); } // posts up the ramp
    }
    B.ramp(-116.4, 112, 3.6, 1.6, FH, FH + 3.2, -Math.PI / 2, M.concrete, { profile: 'quarter', uv: 2, base: FH }); // the end of the road
    for (let x = -92; x > -116; x -= 4) B.add(new THREE.PlaneGeometry(2, 0.2).rotateX(-Math.PI / 2), M.white, x, FH + 0.01, 112);
    // overhead sign gantry
    B.box(-100, FH + 0.8, z0 + 0.3, 0.3, 4.6, 0.3, M.dark, { collide: false }); B.box(-100, FH + 0.8, z1 - 0.3, 0.3, 4.6, 0.3, M.dark, { collide: false });
    B.box(-100, FH + 5.2, 112, 0.4, 0.3, 8, M.dark, { collide: false });
    sign('ROAD ENDS  ·  NO EXIT', '#2f6a3a', '#f4f1ea', -99.78, FH + 4.4, 112, 6, 1.3, Math.PI / 2, false);
    // the DIY underneath
    B.ramp(-101.6, 112, 3, 1.4, 0, 0.9, -Math.PI / 2, M.concrete, { uv: 2 }); B.ramp(-104.4, 112, 3, 1.4, 0, 0.9, Math.PI / 2, M.concrete, { uv: 2 }); // a hump across the lane
    B.aabb(-97.5, -93, 0, 0.32, 110.8, 113.2, M.concrete, { uv: 1 });
    for (const z of [110.82, 113.18]) B.rail([V3(-97.4, 0.34, z), V3(-93.1, 0.34, z)], { posts: false, r: 0.05, name: 'DIY Ledge' });
    addDecal(TX.graffiti(2), -110, 2.2, 108.98, 3, 2, Math.PI);
    addDecal(TX.graffiti(8), -94, 2.2, 115.02, 3, 2, 0);
    sign('FREEWAY TO NOWHERE', '#1d1b22', '#ffd23f', -54, 2.6, 106, 6.5, 1.1, Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.1, 1.3, 103); B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.1, 1.3, 109);
  }

  // ------------------------------------------------------------ The Box Yard (stacked containers, east strip)
  // Shipping containers by the east wall: ramp onto a long one-high row, a plank ramp up its back to a
  // two-high, two-wide stack, and a crane cable rail that runs from the stack top down to the street.
  {
    const ct = (c) => wmat(TX.get('metal'), c);
    const CH = 2.6, cols = [ct(0xe0705a), ct(0x5ab8b0), ct(0xf2c860), ct(0x9aa3ad), ct(0x7a8ad8), ct(0xd8905a)];
    const box = (x0, x1, y0, z0, z1, m) => { B.aabb(x0, x1, y0, y0 + CH, z0, z1, m, { uv: 2 }); B.aabb(x0 + 0.05, x1 - 0.05, y0 + CH, y0 + CH + 0.04, z0 + 0.05, z1 - 0.05, M.dark, { uv: 1, collide: false }); };
    // row A: three containers end to end along x, one high
    for (let i = 0; i < 3; i++) box(100 + i * 5.4, 105.4 + i * 5.4, 0, 22.75, 25.25, cols[i]);
    for (let i = 0; i < 3; i++) box(100 + i * 5.4, 105.4 + i * 5.4, 0, 20.25, 22.75, cols[i + 3]); // two deep
    B.ramp(102.7, 27.65, 1.25, 2.4, 0, CH, Math.PI, M.ply, { uv: 1 }); // up onto row A from the south
    B.ramp(112.1, 24, 1.25, 4.1, CH, CH * 2, Math.PI / 2, M.ply, { uv: 1, base: CH }); // plank ramp up to the stack
    // row B: two wide, two high, five long (z -4.75..25.25)
    for (let i = 0; i < 5; i++) for (const [xa, xb] of [[116.2, 118.7], [118.7, 121.2]]) { box(xa, xb, 0, -4.75 + i * 6, 1.25 + i * 6, cols[(i + (xa > 117 ? 1 : 0)) % 6]); box(xa, xb, CH, -4.75 + i * 6, 1.25 + i * 6, cols[(i + 3) % 6]); }
    // loose containers to hop between
    box(102.75, 105.25, 0, -1, 5, cols[1]); box(105, 111, 0, -7.25, -4.75, cols[2]); box(105, 111, CH, -7.25, -4.75, cols[0]);
    // the crane: legs, a beam, and a cable rail from the stack top down to the street
    for (const z of [7.5, 12.5]) { B.box(100, 0, z, 0.6, 12, 0.6, M.yellow, {}); B.box(124.4, 0, z, 0.6, 12, 0.6, M.yellow, { collide: false }); B.box(112.2, 12, z, 25, 0.8, 0.8, M.yellow, { collide: false, uv: 2 }); }
    B.box(116.4, 11.2, 10, 1.6, 0.8, 5.8, M.dark, { collide: false }); // trolley
    B.rail([V3(116.4, CH * 2 + 0.9, 10), V3(99, 1.0, 10)], { posts: false, r: 0.06, name: 'Crane Cable', mat: M.dark });
    B.cyl(99, 0, 10, 0.15, 1.0, M.dark, { seg: 8 });
    B.add(new THREE.CylinderGeometry(0.05, 0.05, 5.4, 6), M.dark, 116.4, CH * 2 + 3.5, 10); // hoist line
    sign('BOX YARD', '#2f8a8a', '#fff3dc', 100, 4.2, 25.3, 5, 1, 0, true);
  }


  // ------------------------------------------------------------ The Spillway (storm ditch, south edge)
  // A 120 m sunken storm ditch: steep concrete banks both sides, a flat bottom, rounded ends. Drop in off
  // any lip. A hump in the middle, a low rail on the floor, a footbridge across with rails, and a culvert.
  {
    const x0 = -50, x1 = 70, z0 = 106, z1 = 120, D = -2.4, bw = 2.0, xc = (x0 + x1) / 2;
    cw.pits.push({ x0, x1, z0, z1, y: D });
    ground(x0, x1, z0, z1, M.concreteDark, D, 4);
    B.ramp(xc, z0 + bw, (x1 - x0) / 2, bw, D, 0, Math.PI, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(xc, z1 - bw, (x1 - x0) / 2, bw, D, 0, 0, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(x0 + bw, (z0 + z1) / 2, (z1 - z0) / 2, bw, D, 0, -Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(x1 - bw, (z0 + z1) / 2, (z1 - z0) / 2, bw, D, 0, Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    // the hump: two short banks back to back across the floor
    B.ramp(0, 113, 5, 1.4, D, D + 0.7, Math.PI / 2, M.concrete, { uv: 2 }); B.ramp(2.8, 113, 5, 1.4, D, D + 0.7, -Math.PI / 2, M.concrete, { uv: 2 });
    // a low flat bar on the floor and a culvert mouth in the north bank
    B.rail([V3(-34, D + 0.5, 113), V3(-14, D + 0.5, 113)], { name: 'Ditch Rail', postStep: 2.5 });
        B.add(new THREE.CircleGeometry(0.9, 16), M.dark, 28, D + 1.25, 107.05, 0, -0.5); B.add(new THREE.TorusGeometry(0.95, 0.14, 6, 18), M.concrete, 28, D + 1.25, 107.1, 0, -0.5);
    // footbridge across at x 40, 1.2 m above the street, ramps up on each side, rails both edges
    const fy = 1.2;
    B.aabb(38.2, 41.8, fy - 0.3, fy, 105, 121, M.metal, { uv: 2 });
    B.ramp(40, 102.5, 1.8, 2.5, 0, fy, 0, M.metal, { uv: 2 }); B.ramp(40, 123.5, 1.8, 2.5, 0, fy, Math.PI, M.metal, { uv: 2 });
    for (const x of [38.3, 41.7]) B.rail([V3(x, fy + 0.9, 105.2), V3(x, fy + 0.9, 120.8)], { name: 'Footbridge Rail', postBase: fy, postStep: 2 });
    for (const z of [108.6, 117.4]) B.cyl(40, D, z, 0.3, fy - D - 0.3, M.dark, { seg: 8 });
    // lamps along the north lip, the sign, some paint on the banks
    for (let x = -40; x <= 60; x += 20) { B.box(x + 3, 0, 103.4, 0.2, 4.6, 0.2, M.dark, {}); B.add(new THREE.SphereGeometry(0.28, 10, 8), M.lamp, x + 3, 4.7, 103.4); }
    sign('THE SPILLWAY', '#1d1b22', '#3ff2d6', -52.5, 2.8, 102, 6, 1.1, Math.PI / 4, true);
    B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.6, 1.3, 99.9); B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -50.4, 1.3, 104.1);
    addDecal(TX.graffiti(7), -20, D + 1.0, z1 - 1.0, 7, 1.8, Math.PI, -0.75);
    addDecal(TX.graffiti(4), 52, D + 1.0, z0 + 1.0, 7, 1.8, 0, 0.75);
  }

}
