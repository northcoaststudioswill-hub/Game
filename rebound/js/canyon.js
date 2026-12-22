// COYOTE DAM: the third district, out in the desert through a second tunnel at Scrap City's north-east
// corner. A drained reservoir with mellow banks and a 7 m dam wall, a pipeline straight across it, a
// catwalk out to the valve tower, the Last Chance gas station, a sandstone spine, and the Sundown Motel
// with a drained pool under its balcony. Built at its real far-off coordinates (x 1758..1902,
// z -202..-58); fog hides it from everywhere else.
import THREE from './three.js';
import { mergeGeos } from './builder.js';
import * as TX from './textures.js';
import { world as wmat } from './materials.js';
import { rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const CANYON = {
  X0: 1758, X1: 1902, Z0: -202, Z1: -58,
  RES: { x0: 1800, x1: 1880, z0: -192, z1: -150, y: -4 }, DAM: { x0: 1880, x1: 1890, y: 3 },
  SHOP: { x0: 1778, x1: 1790, z0: -178, z1: -166, h: 3.4 }, CANOPY: { x0: 1760, x1: 1774, z0: -176, z1: -160, y: 3.2 },
  POOL: { x0: 1830, x1: 1856, z0: -100, z1: -84, y: -2.8 }, WALK: { x0: 1802, x1: 1894, z0: -76, z1: -72, y: 3 },
};

export function buildCanyon(scene, cw, B, M, h) {
  const { ground, sign, addDecal } = h;
  const { X0, X1, Z0, Z1, RES, DAM, SHOP, CANOPY, POOL, WALK } = CANYON;
  const sand = wmat(TX.get('desert')), stone = wmat(TX.get('concrete'), 0xe0a070), deck = wmat(TX.get('tile'), 0xf0e4d0);
  const damC = wmat(TX.get('concrete'), 0xd8d0c4);
  // ---- ground: the road through the middle, desert either side, carved round the reservoir and the pool
  ground(X0, X1, -137, -125, M.asphalt, 0, 6);
  ground(X0, RES.x0, Z0, -137, sand, 0, 6); ground(RES.x0, RES.x1, Z0, RES.z0, sand, 0, 6); ground(RES.x0, RES.x1, RES.z1, -137, sand, 0, 6); ground(RES.x1, X1, Z0, -137, sand, 0, 6);
  ground(X0, X1, -125, -106, sand, 0, 6); ground(X0, 1822, -106, Z1, sand, 0, 6); ground(1864, X1, -106, Z1, sand, 0, 6); ground(1822, 1864, -78, Z1, sand, 0, 6);
  ground(1822, POOL.x0, POOL.z0, POOL.z1, deck, 0, 4); ground(POOL.x1, 1864, POOL.z0, POOL.z1, deck, 0, 4); ground(1822, 1864, -106, POOL.z0, deck, 0, 4); ground(1822, 1864, POOL.z1, -78, deck, 0, 4);
  for (let x = X0 + 4; x < X1; x += 8) B.add(new THREE.PlaneGeometry(3, 0.25).rotateX(-Math.PI / 2), M.yellow, x, 0.015, -131);
  // bounds, with a hole in the west wall for the tunnel mouth (z -135..-127)
  for (const [x0, x1, z0, z1] of [[X0 - 4, X0, Z0 - 4, -135], [X0 - 4, X0, -127, Z1 + 4], [X0 - 4, X1 + 4, Z0 - 4, Z0], [X0 - 4, X1 + 4, Z1, Z1 + 4], [X1, X1 + 4, Z0 - 4, Z1 + 4]]) B.aabb(x0, x1, -5, 35, z0, z1, null, { tags: { noCam: true } });
  // red canyon walls round the edge so the bounds read as cliffs
  const cliffs = [[X0 - 16, X0 - 4, Z0 - 20, -138, stone], [X0 - 16, X0 - 4, -124, Z1 + 20, stone], [X0 - 4, X1 + 16, Z0 - 16, Z0 - 4, stone], [X0 - 4, X1 + 16, Z1 + 4, Z1 + 16, stone], [X1 + 4, X1 + 16, Z0 - 4, Z1 + 4, stone]];
  // built of rock columns, stepped back as they rise, in banded sandstone (js/textures.js strata)
  const strata = wmat(TX.get('strata')), rk = rng(72), rock = [];
  for (const [a, b, c, d] of cliffs) { const alongX = b - a > d - c, L = alongX ? b - a : d - c, inner = alongX ? (c < -130 ? d : c) : (a < 1830 ? b : a), out = alongX ? (c < -130 ? -1 : 1) : (a < 1830 ? -1 : 1);
    for (let row = 0; row < 3; row++) for (let t = -4; t < L + 4; t += 6.5 + rk() * 2.5) { const r0 = 5.4 + rk() * 2.2, hh = 8 + row * 7 + rk() * (6 + row * 3), off = inner + out * (r0 * 0.9 + row * 5), x = alongX ? a + t : off, z = alongX ? off : c + t;
      if (x < X0 + 2 && Math.abs(z + 131) < 13 + r0) continue; // the tunnel mouth
      rock.push(new THREE.CylinderGeometry(r0 * 0.86, r0, hh, 6 + Math.floor(rk() * 3)).rotateY(rk() * 6).translate(x, hh / 2 - 0.5, z)); } }
  { const g = mergeGeos(rock), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i)) / 22, P.getY(i) / 22); const m = new THREE.Mesh(g, strata); m.matrixAutoUpdate = false; m.receiveShadow = true; scene.add(m); }

  // ---- the reservoir: mellow banks on three sides, the dam's 7 m wall on the east
  {
    const { x0, x1, z0, z1, y } = RES, w = 3, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    cw.pits.push({ x0, x1, z0, z1, y });
    ground(x0, x1, z0, z1, wmat(TX.get('cracked'), 0xd8ccb8), y, 6);
    B.ramp(cx, z0 + w, (x1 - x0) / 2, w, y, 0, Math.PI, damC, { uv: 4 });
    B.ramp(cx, z1 - w, (x1 - x0) / 2, w, y, 0, 0, damC, { uv: 4 });
    B.ramp(x0 + w, cz, (z1 - z0) / 2, w, y, 0, -Math.PI / 2, damC, { uv: 4 });
    // the dam: a 7 m bank up to a walkway 3 m above the desert, ramps up at both ends
    B.ramp(x1 - 4, cz, (z1 - z0) / 2, 4, y, DAM.y, Math.PI / 2, damC, { uv: 4 });
    B.aabb(DAM.x0, DAM.x1, 0, DAM.y, z0, z1, damC, { uv: 4 });
    B.ramp(1881, z1 + 4, 9, 4, 0, DAM.y, Math.PI, damC, { uv: 2 }); B.ramp(1881, z0 - 4, 9, 4, 0, DAM.y, 0, damC, { uv: 2 });
    B.rail([V3(DAM.x1 - 0.2, DAM.y + 0.9, z0 + 0.3), V3(DAM.x1 - 0.2, DAM.y + 0.9, z1 - 0.3)], { name: 'Dam Rail', postBase: DAM.y, postStep: 3 });
    B.rail([V3(DAM.x0 + 0.05, DAM.y + 0.05, z0 + 0.3), V3(DAM.x0 + 0.05, DAM.y + 0.05, z1 - 0.3)], { posts: false, r: 0.06, name: 'Dam Lip' });
    // valve tower in the middle-west, reached by a catwalk off the west rim
    const tx = 1830, tz = -162, tr = 2.2;
    B.cyl(tx, y, tz, tr, 5, damC, { seg: 20 });
    B.rail(Array.from({ length: 20 }, (_, i) => V3(tx + Math.cos(i / 20 * Math.PI * 2) * (tr - 0.1), 1.05, tz + Math.sin(i / 20 * Math.PI * 2) * (tr - 0.1))), { loop: true, posts: false, r: 0.07, name: 'Valve Tower' });
    B.cyl(tx, 1, tz, 0.5, 0.6, M.rust, { seg: 10, collide: false }); B.add(new THREE.TorusGeometry(0.55, 0.08, 6, 16).rotateX(Math.PI / 2), M.trimRed, tx, 1.7, tz);
    B.aabb(1798, tx - tr + 0.2, 0.8, 1.0, tz - 1, tz + 1, M.metal, { uv: 1 });
    B.ramp(1796.5, tz, 1, 1.5, 0, 1.0, Math.PI / 2, M.metal, { uv: 1 });
    for (const z of [tz - 0.95, tz + 0.95]) B.rail([V3(1798.2, 1.85, z), V3(tx - tr - 0.1, 1.85, z)], { name: 'Catwalk Rail', postBase: 1.0, postStep: 3 });
    for (let x = 1806; x < tx - 3; x += 7) B.cyl(x, y, tz, 0.15, 4.8, M.metal, { seg: 6, collide: false });
    // the pipeline: straight across at rail height, on stilts from the floor
    const pz = -180, py = 1.1;
    B.rail([V3(1784, py, pz), V3(1877, py, pz)], { posts: false, r: 0.3, name: 'Pipeline', mat: M.pipeRust });
    for (let x = 1784; x < 1876; x += 8) { const g = x > x0 + 1 && x < x1 - 1 ? y : 0; B.cyl(x, g, pz, 0.14, py - 0.3 - g, M.dark, { seg: 6, collide: false }); }
    B.add(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 10).rotateZ(Math.PI / 2), M.dark, 1784, py, pz);
    // graffiti on the dam's outer face
    addDecal(TX.graffiti(5), DAM.x1 + 0.05, 1.5, cz, 14, 2.6, Math.PI / 2);
    sign('COYOTE DAM', '#2a2530', '#ffd23f', DAM.x0 + 5, DAM.y + 3.4, z1 + 6, 7, 1.3, Math.PI, true);
    B.add(new THREE.BoxGeometry(0.25, 3.4, 0.25), M.dark, DAM.x0 + 2, DAM.y + 1.7, z1 + 6); B.add(new THREE.BoxGeometry(0.25, 3.4, 0.25), M.dark, DAM.x0 + 8, DAM.y + 1.7, z1 + 6);
  }
  // ---- Last Chance gas station: a shop with a bank onto its roof, a canopy to gap onto, pump islands
  {
    const S = SHOP, C = CANOPY;
    B.aabb(S.x0, S.x1, 0, S.h, S.z0, S.z1, M.trimCream, { uv: 3 });
    B.aabb(S.x0 - 0.2, S.x1 + 0.2, S.h, S.h + 0.25, S.z0 - 0.2, S.z0, M.trimRed, { uv: 1 }); // back parapet only
    B.ramp((S.x0 + S.x1) / 2, S.z1 + 3.5, (S.x1 - S.x0) / 2, 3.5, 0, S.h, Math.PI, M.concreteDark, { uv: 2 });
    B.aabb(C.x0, C.x1, C.y - 0.35, C.y, C.z0, C.z1, M.white, { uv: 2 });
    B.aabb(C.x0 - 0.05, C.x1 + 0.05, C.y - 0.7, C.y - 0.35, C.z0 - 0.05, C.z1 + 0.05, M.trimRed, { uv: 2, collide: false });
    for (const z of [C.z0 + 0.15, C.z1 - 0.15]) B.rail([V3(C.x0 + 0.2, C.y + 0.05, z), V3(C.x1 - 0.2, C.y + 0.05, z)], { posts: false, r: 0.05, name: 'Canopy Ledge' });
    for (const [x, z] of [[C.x0 + 2, C.z0 + 2], [C.x1 - 2, C.z0 + 2], [C.x0 + 2, C.z1 - 2], [C.x1 - 2, C.z1 - 2]]) B.cyl(x, 0, z, 0.22, C.y - 0.35, M.white, { seg: 8 });
    for (const z of [-172, -164]) {
      B.aabb(1763, 1771, 0, 0.3, z - 0.6, z + 0.6, M.concrete, { uv: 1 });
      B.rail([V3(1763.1, 0.32, z - 0.55), V3(1770.9, 0.32, z - 0.55)], { posts: false, r: 0.04, name: 'Pump Island' });
      B.box(1767, 0.3, z, 0.7, 1.5, 0.6, M.trimRed, { uv: 1 });
    }
    sign('LAST CHANCE', '#b8433a', '#fff3dc', (S.x0 + S.x1) / 2, S.h - 0.8, S.z1 + 0.03, 8, 1.1, 0, true);
    // the tall roadside price sign
    B.cyl(1768, 0, -145, 0.25, 8, M.dark, { seg: 8 });
    sign('GAS  ·  EATS', '#1d1b22', '#ff8a2f', 1768, 8.6, -145, 6, 1.6, 0, true);
    sign('GAS  ·  EATS', '#1d1b22', '#ff8a2f', 1768, 8.6, -145.02, 6, 1.6, Math.PI, true);
  }
  // ---- Mesa Spine: two sandstone banks meeting at a ridge, and a boulder ledge
  {
    B.ramp(1780, -97, 7, 2, 0, 1.6, 0, stone, { uv: 2 }); B.ramp(1780, -93, 7, 2, 0, 1.6, Math.PI, stone, { uv: 2 });
    B.aabb(1772, 1788, 0, 0.55, -116, -113.5, stone, { uv: 2 });
    B.rail([V3(1772.1, 0.6, -113.55), V3(1787.9, 0.6, -113.55)], { posts: false, r: 0.05, name: 'Boulder Ledge' });
  }
  // ---- the Sundown Motel: two floors, a balcony walkway with a railing, a drained pool below it
  {
    const W = WALK;
    B.aabb(1800, 1896, 0, 6.4, -72, -60, M.f2, { uv: 6 });
    B.aabb(1799.6, 1896.4, 6.4, 6.8, -72.4, -59.6, M.roof, { collide: false });
    B.aabb(W.x0, W.x1, W.y - 0.2, W.y, W.z0, W.z1, M.concreteDark, { uv: 2 });
    B.ramp(1797, (W.z0 + W.z1) / 2, 2, 5, 0, W.y, Math.PI / 2, M.concreteDark, { uv: 2 });
    B.rail([V3(W.x0 + 0.3, W.y + 0.85, W.z0 + 0.15), V3(W.x1 - 0.3, W.y + 0.85, W.z0 + 0.15)], { name: 'Motel Railing', postBase: W.y, postStep: 3 });
    for (let x = W.x0 + 4; x < W.x1; x += 12) B.cyl(x, 0, W.z0 + 0.3, 0.14, W.y - 0.2, M.white, { seg: 6 });
    for (let x = 1806; x < 1894; x += 6) { B.add(new THREE.PlaneGeometry(1.1, 2.1), M.trimTeal, x, 1.05, -72.02, Math.PI); B.add(new THREE.PlaneGeometry(1.1, 2.1), M.trimTeal, x, W.y + 1.05, -72.02, Math.PI); }
    // the pool: drained, true quarter walls with coping, a tiled deck, loungers
    const P = POOL, w = 1.4;
    cw.pits.push({ x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, y: P.y });
    ground(P.x0, P.x1, P.z0, P.z1, M.poolDeep, P.y, 4);
    B.ramp((P.x0 + P.x1) / 2, P.z0 + w, (P.x1 - P.x0) / 2, w, P.y, 0, Math.PI, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp((P.x0 + P.x1) / 2, P.z1 - w, (P.x1 - P.x0) / 2, w, P.y, 0, 0, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(P.x0 + w, (P.z0 + P.z1) / 2, (P.z1 - P.z0) / 2, w, P.y, 0, -Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(P.x1 - w, (P.z0 + P.z1) / 2, (P.z1 - P.z0) / 2, w, P.y, 0, Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    for (const x of [1868, 1872, 1876]) B.box(x, 0, -90, 1, 0.4, 2.2, M.white, { uv: 1 });
    // the roadside sign
    for (const x of [1806, 1820]) B.cyl(x, 0, -118, 0.25, 6, M.dark, { seg: 8 });
    sign('SUNDOWN MOTEL', '#ff4fa3', '#fff3dc', 1813, 6.8, -118, 14, 2, Math.PI, true);
    sign('SUNDOWN MOTEL', '#ff4fa3', '#fff3dc', 1813, 6.8, -117.98, 14, 2, 0, true);
    sign('VACANCY', '#1d1b22', '#3ff2d6', 1813, 5.3, -118.02, 5, 0.8, Math.PI, true);
  }
  // ---- the water tower (a landmark you can see from the whole district)
  {
    const x = 1884, z = -104;
    for (const [a, b] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) B.cyl(x + a, 0, z + b, 0.25, 10, M.metal, { seg: 6 });
    B.cyl(x, 10, z, 4, 5, M.white, { seg: 18, collide: false });
    B.add(new THREE.ConeGeometry(4.3, 2, 18), M.trimRed, x, 16, z);
    sign('COYOTE', '#f4f1ea', '#b8433a', x, 12.5, z + 4.02, 6, 1.4, 0, false);
  }
  // ---- desert dressing: saguaros and rocks round the edges (kept off the lines)
  {
    const r = rng(53);
    for (const [x, z] of [[1764, -124], [1792, -64], [1762, -86], [1898, -120], [1898, -148], [1764, -194], [1794, -198], [1898, -196], [1830, -64], [1868, -64]]) {
      const hgt = 3 + r() * 2.5;
      B.cyl(x, 0, z, 0.35, hgt, M.grass, { seg: 8 });
      B.cyl(x + 0.5, hgt * 0.45, z, 0.22, hgt * 0.35, M.grass, { seg: 6, collide: false });
      B.cyl(x - 0.5, hgt * 0.55, z, 0.22, hgt * 0.3, M.grass, { seg: 6, collide: false });
    }
  }
  // ---- distant mesas (all round; the tunnel side stays clear)
  {
    const r = rng(41), mat = strata, geos = [];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, d = 130 + r() * 50, w = 20 + r() * 30, hgt = 14 + r() * 26;
      const x = 1830 + Math.cos(a) * d, z = -130 + Math.sin(a) * d;
      if (Math.hypot(x - 1740, z + 123) < 40) continue;
      geos.push(new THREE.CylinderGeometry(w * 0.4, w * 0.55, hgt, 7).translate(x, hgt / 2 - 2, z));
    }
    const mg = mergeGeos(geos), P = mg.attributes.position, U = mg.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i)) / 30, P.getY(i) / 26);
    const m = new THREE.Mesh(mg, mat); m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m);
  }
}
