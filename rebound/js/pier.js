// SALTWATER PIER: the second district, reached through the tunnel at Scrap City's south-east corner.
// A boardwalk plaza with a sunk Sea Bowl and a raised boardwalk, a curling sea-wall wave with a beach
// access cut through it, sand, a long pier over the water with a broken span to gap, a T-head and a
// lighthouse. Built at its real far-off coordinates (x 958..1102, z 58..202); fog hides it from the city.
import THREE from './three.js';
import { palmGeos, leafMat, makeSea, wallUV } from './scenery.js';
import { mergeGeos } from './builder.js';
import * as TX from './textures.js';
import { world as wmat } from './materials.js';
import { rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildPier(scene, cw, B, M, h) {
  const { ground, sign, addDecal } = h;
  const sand = wmat(TX.get('sand')), deckW = wmat(TX.get('wood'), 0xd8b890), prom = wmat(TX.get('tile'), 0xe8dccb);
  const X0 = 958, X1 = 1102, Z0 = 58, Z1 = 202, SEA = 1060;
  // ground: boardwalk plaza, sand, sea floor; the sea is a pit with water over it
  // promenade paving, carved round the Sea Bowl (x 966..994, z 150..178)
  ground(X0, 1010, Z0, 150, prom, 0, 4); ground(X0, 966, 150, 178, prom, 0, 4); ground(994, 1010, 150, 178, prom, 0, 4); ground(X0, 1010, 178, Z1, prom, 0, 4);
  ground(1010, SEA, Z0, Z1, sand, 0, 6);
  cw.pits.push({ x0: SEA, x1: X1 + 2, z0: Z0, z1: Z1, y: -2.5 });
  ground(SEA, X1 + 2, Z0, Z1, M.dark, -2.5, 6);
  scene.add(makeSea(SEA, 130, -0.8)); // the sea (js/scenery.js)
  // bounds: walls round the district, a hole in the west wall for the tunnel mouth (z 127..135)
  for (const [x0, x1, z0, z1] of [[X0 - 4, X0, Z0 - 4, 127], [X0 - 4, X0, 135, Z1 + 4], [X0 - 4, X1 + 4, Z0 - 4, Z0], [X0 - 4, X1 + 4, Z1, Z1 + 4], [X1, X1 + 4, Z0 - 4, Z1 + 4]]) B.aabb(x0, x1, -5, 35, z0, z1, null, { tags: { noCam: true } });
  // low buildings along the landward edges so it reads as a seafront
  const fronts = [[X0 - 14, X0 - 4, Z0 - 20, 124, M.f2], [X0 - 14, X0 - 4, 138, Z1 + 20, M.f4], [X0 - 4, 1050, Z0 - 14, Z0 - 4, M.f1], [X0 - 4, 1050, Z1 + 4, Z1 + 14, M.f3]];
  fronts.forEach(([a, b, c, d, m], i) => B.aabb(a, b, 0, 10 + i * 3, c, d, m, { uv: 8, collide: false }));

  // ---- the Sea Bowl: a 3.6 m square bowl sunk in the plaza, true quarter walls, coping all round
  {
    const x0 = 966, x1 = 994, z0 = 150, z1 = 178, fy = -3.6, w = 1.8;
    cw.pits.push({ x0, x1, z0, z1, y: fy });
    ground(x0, x1, z0, z1, M.poolDeep, fy, 4);
    B.ramp((x0 + x1) / 2, z0 + w, (x1 - x0) / 2, w, fy, 0, Math.PI, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp((x0 + x1) / 2, z1 - w, (x1 - x0) / 2, w, fy, 0, 0, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(x0 + w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, -Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(x1 - w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    // a hip block in the middle of the bowl: banks on all four sides up to a little deck
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hh = fy + 1.2;
    B.aabb(cx - 2, cx + 2, fy, hh, cz - 2, cz + 2, M.pool, { uv: 2 });
    for (const [x, z, yaw, hx] of [[cx, cz - 3.5, Math.PI, 2], [cx, cz + 3.5, 0, 2], [cx - 3.5, cz, -Math.PI / 2, 2], [cx + 3.5, cz, Math.PI / 2, 2]]) B.ramp(x, z, hx, 1.5, fy, hh, yaw, M.pool, { uv: 2 });
    sign('SEA BOWL', '#2f8a8a', '#fff3dc', cx, 2.6, z0 - 2.2, 6, 1.1, 0, true);
    B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, cx - 2.8, 1.3, z0 - 2.3); B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, cx + 2.8, 1.3, z0 - 2.3);
  }
  // ---- the boardwalk: a raised walk along the north side, ramps at both ends, rails both edges
  {
    const y = 1.2;
    B.aabb(966, 1000, 0, y, 70, 78, deckW, { uv: 2 });
    B.ramp(964, 74, 4, 2, 0, y, Math.PI / 2, deckW, { uv: 2 }); B.ramp(1002, 74, 4, 2, 0, y, -Math.PI / 2, deckW, { uv: 2 });
    for (const z of [70.2, 77.8]) B.rail([V3(966.3, y + 0.85, z), V3(999.7, y + 0.85, z)], { name: 'Boardwalk Rail', postBase: y, postStep: 2.5 });
    for (const x of [972, 984, 996]) { B.box(x, y, 76.6, 2.4, 0.45, 0.7, M.wood, { uv: 1 }); }
  }
  // ---- the Clam Shack: a kiosk with a bank up its back onto the roof
  {
    B.aabb(980, 988, 0, 3, 96, 102, M.trimCream, { uv: 2 });
    B.ramp(984, 105.5, 4, 3.5, 0, 3, Math.PI, M.concreteDark, { uv: 2 });
    sign('CLAM SHACK', '#b8433a', '#fff3dc', 984, 2.2, 95.97, 6, 1, Math.PI, true);
    B.aabb(979, 989, 3, 3.15, 94.6, 96.2, M.trimRed, { collide: false }); // awning
  }
  // ---- the sea wall: a long curling quarter facing the plaza, cut for beach access at z 124..136
  {
    for (const [za, zb] of [[88, 124], [136, 172]]) {
      B.ramp(1006.5, (za + zb) / 2, (zb - za) / 2, 1.5, 0, 3, Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3 });
      B.aabb(1008, 1012, 0, 3, za, zb, M.concrete, { uv: 3 });
      B.rail([V3(1011.85, 3.05, za + 0.2), V3(1011.85, 3.05, zb - 0.2)], { posts: false, r: 0.06, name: 'Sea Wall Ledge' });
    }
    addDecal(TX.graffiti(9), 1005.3, 1.6, 100, 8, 2.2, -Math.PI / 2, 0);
    addDecal(TX.graffiti(3), 1005.3, 1.6, 160, 8, 2.2, -Math.PI / 2, 0);
  }
  // ---- the beach: a lifeguard tower, a boat on a trailer, palms
  {
    for (const [x, z] of [[1034, 156], [1037, 156], [1034, 159], [1037, 159]]) B.cyl(x, 0, z, 0.12, 2.6, M.white, { seg: 6 });
    B.aabb(1033, 1038, 2.4, 2.6, 155, 160, M.trimRed, { uv: 1 }); B.aabb(1032.6, 1038.4, 4.6, 4.8, 154.6, 160.4, M.white, { uv: 1, collide: false }); // deck and sunshade
    for (const [x, z] of [[1033.2, 155.2], [1037.8, 155.2], [1033.2, 159.8], [1037.8, 159.8]]) B.cyl(x, 2.6, z, 0.06, 2, M.white, { seg: 5, collide: false });
    B.ramp(1035.5, 163.5, 2.5, 3, 0, 2.6, Math.PI, M.wood, { uv: 1 }); // stairs as a ramp up to the platform
    B.aabb(1018, 1030, 0, 1.3, 98, 101.2, M.white, { uv: 2 }); // boat hull on its trailer
    for (const z of [98.05, 101.15]) B.rail([V3(1018.2, 1.35, z), V3(1029.8, 1.35, z)], { posts: false, r: 0.05, name: 'Gunwale' });
    const r = rng(9), frond = leafMat(0x7ab050, { side: THREE.DoubleSide });
    for (const [x, z] of [[1016, 70], [1044, 80], [1020, 190], [1050, 186], [996, 192], [972, 92]]) {
      const hgt = 5 + r() * 2;
      const p = palmGeos(hgt, x + z); B.add(p.trunk, M.wood, x, 0, z); B.add(p.fronds, frond, x, 0, z);
    }
  }
  // ---- the pier: up from the sand, out over the water, a broken span to gap, a T-head and lighthouse
  {
    const y = 1.4, z0 = 124, z1 = 132;
    B.ramp(1034, 128, 4, 6, 0, y, Math.PI / 2, deckW, { uv: 2 });
    B.aabb(1040, 1066, y - 0.4, y, z0, z1, deckW, { uv: 2 });
    B.aabb(1070, 1098, y - 0.4, y, z0, z1, deckW, { uv: 2 });
    B.aabb(1088, 1098, y - 0.4, y, 114, 142, deckW, { uv: 2 }); // T-head
    B.ramp(1064.5, 128, 3, 1.0, y, y + 0.75, Math.PI / 2, M.ply, { uv: 1, base: y }); // kicker at the broken span
    for (let x = 1044; x <= 1096; x += 6) for (const z of [z0 + 0.4, z1 - 0.4]) if (x < 1065 || x > 1071) B.cyl(x, -2.5, z, 0.25, y + 2.1, M.wood, { seg: 8 });
    for (const z of [z0 + 0.25, z1 - 0.25]) {
      B.rail([V3(1040.3, y + 0.85, z), V3(1065.7, y + 0.85, z)], { name: 'Pier Rail', postBase: y, postStep: 3 });
      B.rail([V3(1070.3, y + 0.85, z), V3(1087.7, y + 0.85, z)], { name: 'Pier Rail', postBase: y, postStep: 3 });
    }
    for (const x of [1050, 1080]) { B.box(x, y, z0 + 0.3, 0.15, 3.6, 0.15, M.dark, { collide: false }); B.add(new THREE.SphereGeometry(0.25, 8, 6), M.lamp, x, y + 3.7, z0 + 0.3); }
    for (const z of [1066, 1070]) B.aabb(z - 0.12, z + 0.12, y - 0.05, y + 0.05, z0, z1, M.hazard, { uv: 1, collide: false });
    // lighthouse on the T-head
    const lx = 1094, lz = 138;
    for (let i = 0; i < 6; i++) B.cyl(lx, y + i * 2.6, lz, 2.2 - i * 0.18, 2.6, i % 2 ? M.white : M.trimRed, { seg: 16, rTop: 2.2 - (i + 1) * 0.18 });
    B.cyl(lx, y + 15.6, lz, 1.3, 1.6, M.glass, { seg: 12, collide: false }); B.add(new THREE.SphereGeometry(0.6, 10, 8), M.neonYel, lx, y + 16.4, lz);
    B.add(new THREE.ConeGeometry(1.6, 1.6, 12), M.trimRed, lx, y + 18, lz);
    sign('SALTWATER PIER', '#1d1b22', '#3ff2d6', 1036.5, 3.9, 128, 8, 1.4, -Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.3, 4.6, 0.3), M.dark, 1036.6, 2.3, 123.6); B.add(new THREE.BoxGeometry(0.3, 4.6, 0.3), M.dark, 1036.6, 2.3, 132.4);
  }
  // ---- distant skyline (landward side only; the sea stays open)
  {
    const r = rng(31), mat = new THREE.MeshBasicMaterial({ color: 0xf0dccf, map: TX.get('farwinPale'), fog: true }), geos = [];
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * 0.55 + (i / 26) * Math.PI * 0.9, d = 120 + r() * 40, w = 12 + Math.floor(r() * 3) * 6, hgt = 24 + Math.floor(r() * 6) * 8;
      const x = 1030 + Math.cos(a) * d, z = 130 + Math.sin(a) * d;
      if (Math.hypot(x - 940, z - 123) < 30) continue; // keep clear of the tunnel
      geos.push(new THREE.BoxGeometry(w, hgt, w).translate(x, hgt / 2 - 2, z));
    }
    const m = new THREE.Mesh(mergeGeos(geos), mat); m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); wallUV(m.geometry, 8, 8);
    // tall palms along the seafront, outside the walls
    const q = rng(14), trunks = [], tops = []; for (const [x0, x1, z0, z1, n] of [[958, 1054, 52.5, 52.5, 11], [958, 1054, 207.5, 207.5, 11]]) for (let i = 0; i < n; i++) { const p = palmGeos(12 + q() * 5, i * 7 + z0), x = x0 + (x1 - x0) * (i + q() * 0.6) / n; trunks.push(p.trunk.translate(x, 0, z0)); tops.push(p.fronds.translate(x, 0, z0)); }
    scene.add(new THREE.Mesh(mergeGeos(trunks), M.wood), new THREE.Mesh(mergeGeos(tops), leafMat(0x6aa858, { side: THREE.DoubleSide })));
  }
}
