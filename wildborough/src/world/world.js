// Builds the region from layout data: terrain, buildings, props, vegetation (instanced) and colliders.
import * as THREE from 'three';
import { GroundCover } from './groundcover.js';
import { createTerrain, ROAD_POINTS } from './terrain.js';
import { CollisionWorld } from './collision.js';
import { BUILDINGS, PROPS, PLACES, ZONES, WORLD, PADS, DISCOVERIES, COMMONS } from './layout.js';
import { createBuilding } from '../gen/building.js';
import { createProp } from '../gen/props.js';
import { createTree, createShrub, createRock, createFlowers, createGrass, createCrystal } from '../gen/nature.js';
import { bakeStatic, group, lowPoly } from '../gen/geo.js';
import { rng, dist, segDist, smoothstep } from '../core/util.js';
import { layUV } from '../render/surfaces.js';
import { M } from '../render/materials.js';

export const PROP_COLLIDE = { workbench: ['box', 1.1, 0.5, 1.02], fountain: ['circle', 3.4, 1.0], picnicTable: ['box', 0.95, 0.95, 0.8], telescope: ['circle', 0.3, 1.7], birdbath: ['circle', 0.5, 0.98], deckChair: ['box', 0.32, 0.55, 0.9], board: ['box', 1.1, 0.3, 2.5], bench: ['box', 1.0, 0.35, 0.9], lamppost: ['circle', 0.25, 4], planter: ['box', 1.0, 0.5, 0.7], mailbox: ['circle', 0.3, 1.3], stall: ['box', 1.2, 0.6, 1.0], signpost: ['circle', 0.15, 2.5], crate: ['box', 0.42, 0.42, 0.72], barrel: ['circle', 0.42, 0.9], fence: ['box', 1.55, 0.1, 1.1], tablet: ['box', 0.8, 0.25, 2.3], column: ['circle', 0.55, 5], ruinArch: null, obelisk: ['box', 1.2, 1.2, 8], gate: ['box', 5.5, 1.0, 9], lighthouse: ['circle', 3.2, 20], raceFlag: ['circle', 0.1, 3], pier: null, cafeTable: ['circle', 1.0, 0.95], hedge: ['box', 1.5, 0.45, 1.0], flowerbed: ['box', 1.25, 0.55, 0.32], mast: ['circle', 0.14, 5.3], streetTree: ['circle', 0.8, 0.5], washline: null, bunting: null, fountainWater: null };
// Round 41: a prop on a slope used to sit at the ground height under its middle, so on a hillside one end of a bench
// or picnic table hung in the air. It now sits at the lowest ground under its footprint (never more than 0.35 m below
// the middle), so its legs touch the ground on the low side and dig in a little on the high side. Seats, the
// colliders and the people who sit on it all use the same height.
const NO_SEAT = new Set(['pier', 'fountain', 'fountainWater', 'gate', 'lighthouse', 'bunting', 'washline', 'ruinArch']);
// The lowest ground in a ring of radius r round (x, z), never more than cap below the middle: for a round base (a
// plinth, a brazier) set on a slope, so its edge rests on the ground instead of hanging over the low side.
export function groundUnder(H, x, z, r, cap = 0.5) {
  const y0 = H(x, z); let lo = y0;
  for (let k = 0; k < 8; k++) lo = Math.min(lo, H(x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r));
  return Math.max(lo, y0 - cap);
}
// old standing stones may sink as deep as the slope needs: on a hillside they read as half-buried, not floating
const BURY = new Set(['obelisk', 'column', 'tablet']);
export function propBaseY(H, type, x, z, rot = 0, cfg = {}) {
  const y0 = H(x, z);
  const c = !NO_SEAT.has(type) && PROP_COLLIDE[type]; if (!c) return y0 - 0.05;
  const pts = [];
  if (c[0] === 'circle') { const r = c[1] * 0.85; for (let k = 0; k < 8; k++) pts.push([x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r]); }
  else {
    let hx = c[1], hz = c[2]; if (cfg && cfg.len && (type === 'hedge' || type === 'flowerbed')) { hx = cfg.len / 2; if (type === 'flowerbed') hz = (cfg.wid || 1.1) / 2; }
    const co = Math.cos(rot), si = Math.sin(rot); hx *= 0.9; hz *= 0.9;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const ax = a * hx, az = b * hz; pts.push([x + ax * co + az * si, z - ax * si + az * co]); }
  }
  let lo = y0; for (const [px, pz] of pts) lo = Math.min(lo, H(px, pz));
  return Math.max(lo, y0 - (BURY.has(type) ? 9 : 0.35)) - 0.05;
}

/** Turn a prototype Group into InstancedMeshes for many transforms. */
export function instanceProto(proto, transforms, parent) {
  proto.updateMatrixWorld(true); const ims = [];
  const list = []; proto.traverse((o) => { if (o.isMesh) list.push(o); });
  const m = new THREE.Matrix4();
  for (const o of list) {
    const im = new THREE.InstancedMesh(o.geometry, o.material, transforms.length);
    transforms.forEach((t, i) => { im.setMatrixAt(i, m.multiplyMatrices(t, o.matrixWorld)); });
    im.castShadow = o.castShadow; im.receiveShadow = true; im.computeBoundingSphere();
    im.userData.local = o.matrixWorld.clone();
    // the shadow pass draws only the nearest instances (see VegetationCull: instances are sorted by distance)
    im.onBeforeShadow = function () { if (this.userData.shadowCount !== undefined) { this.userData.mainCount = this.count; this.count = this.userData.shadowCount; } };
    im.onAfterShadow = function () { if (this.userData.mainCount !== undefined) { this.count = this.userData.mainCount; this.userData.mainCount = undefined; } };
    parent.add(im); ims.push(im);
  }
  return ims;
}
/** Distance culling for scattered vegetation: each kind keeps only the instances within its radius of a viewer.
 *  Instanced meshes can't be frustum-culled per instance, so without this every tree in the valley is drawn
 *  in every view and every shadow pass. */
const SHADOW_R2 = 64 * 64;
/** Past this, a tree or bush is drawn from its far copy (fewer segments). From the town square only about one
 *  triangle in fifteen of the scattered trees lies nearer than this, so the far copies carry most of the load. */
const FAR_R2 = 78 * 78;
export class VegetationCull {
  constructor() { this.sets = []; this.last = []; this.m = new THREE.Matrix4(); }
  add(ims, transforms, R, far) {
    const xz = new Float32Array(transforms.length * 2);
    transforms.forEach((t, i) => { xz[i * 2] = t.elements[12]; xz[i * 2 + 1] = t.elements[14]; });
    if (far) for (const im of far) { im.userData.shadowCount = 0; im.castShadow = false; }
    this.sets.push({ ims, far, transforms, xz, R2: R * R, n: transforms.length, key: '' });
  }
  /** Most instances drawn this frame, near and far copies together (for tests and the quality meter). */
  drawn() { let n = 0; for (const s of this.sets) n += s.ims[0].count + (s.far ? s.far[0].count : 0); return n; }
  /** points: [{x, z}] of viewers in the world. Cheap enough to run a few times a second. */
  update(points, force, far = Infinity) {
    far = Math.ceil(far / 25) * 25; // weather eases the haze in and out; recount only when it crosses a 25 m step
    const lim2 = (far + 12) * (far + 12);
    const moved = force || far !== this.lastFar || points.length !== this.last.length || points.some((p, i) => Math.hypot(p.x - this.last[i].x, p.z - this.last[i].z) > 6);
    if (!moved) return false;
    this.last = points.map((p) => ({ x: p.x, z: p.z })); this.lastFar = far;
    for (const s of this.sets) {
      // nearest first, so the shadow pass can draw just the first few (shadows only exist near the players)
      const keep = [], d2s = [];
      for (let i = 0; i < s.n; i++) {
        const x = s.xz[i * 2], z = s.xz[i * 2 + 1]; let best = Infinity;
        for (const p of points) { const dx = x - p.x, dz = z - p.z, d = dx * dx + dz * dz; if (d < best) best = d; }
        // and past the haze's far edge nothing shows anyway (rain and mist pull it to under 100 m)
        if (best < s.R2 && best < lim2) { keep.push(i); d2s[i] = best; }
      }
      keep.sort((a, b) => d2s[a] - d2s[b]);
      let near = 0; while (near < keep.length && d2s[keep[near]] < SHADOW_R2) near++;
      let split = keep.length; if (s.far) { split = near; while (split < keep.length && d2s[keep[split]] < FAR_R2) split++; }
      const fill = (ims, from, to) => { for (const im of ims) {
        for (let j = from; j < to; j++) im.setMatrixAt(j - from, this.m.multiplyMatrices(s.transforms[keep[j]], im.userData.local));
        im.count = to - from; im.visible = to > from; im.instanceMatrix.needsUpdate = true;
        if (to > from) im.computeBoundingSphere();
      } };
      fill(s.ims, 0, split); for (const im of s.ims) im.userData.shadowCount = near;
      if (s.far) fill(s.far, split, keep.length);
    }
    return true;
  }
}

export function createWorld(scene) {
  const t0 = performance.now();
  const terrain = createTerrain();
  const col = new CollisionWorld();
  const root = group(scene, { name: 'world' });
  root.add(terrain.mesh, terrain.roads, terrain.water);
  const H = terrain.height;
  const occupied = [[COMMONS.x, COMMONS.z, COMMONS.r + 2], ...COMMONS.clear]; // [x,z,r] for scatter avoidance

  // ---- buildings
  const buildings = {};
  const staticG = group(root, { name: 'static' });
  function placeBuilding(def, overrides = {}) {
    const old = buildings[def.id];
    if (old) { old.obj.parent && old.obj.parent.remove(old.obj); col.remove(old.collider); for (const k of old.extra || []) col.remove(k); }
    // street detail: a shop front is never seen closer than its doorstep, where two corner steps read as round as three
    const b = lowPoly(() => createBuilding({ seed: def.id.length * 13, lit: def.id, shop: def.id, ...def.cfg, ...overrides }), 0.8);
    const gy = Math.min(H(def.x, def.z), H(def.x + 3, def.z + 3), H(def.x - 3, def.z - 3)) - 0.1;
    b.root.position.set(def.x, gy, def.z); b.root.rotation.y = def.rot;
    bakeStatic(b.root);
    (def.property ? root : staticG).add(b.root);
    const c = Math.cos(def.rot), s = Math.sin(def.rot);
    const toWorld = (lx, lz) => ({ x: def.x + lx * c + lz * s, z: def.z - lx * s + lz * c });
    const entry = { def, obj: b.root, door: toWorld(b.door.x, b.door.z), doorFace: def.rot, work: toWorld(b.work.x, b.work.z), y: gy, height: b.height };
    entry.collider = col.add({ type: 'box', x: def.x, z: def.z, hx: def.cfg.w / 2 + 0.35, hz: def.cfg.d / 2 + 0.35, rot: def.rot, y0: gy - 1, y1: gy + b.height + 4, id: def.id });
    // parts that stand proud of the walls: porch posts, shop counters, front planters, corner towers
    const bc = b.cfg, W = bc.w, D = bc.d, dz = D / 2, y0 = gy - 1, ex = entry.extra = [];
    const circ = (lx, lz, r, h) => { const q = toWorld(lx, lz); ex.push(col.add({ type: 'circle', x: q.x, z: q.z, r, y0, y1: gy + h })); };
    if (bc.porch) for (const sd of [-1, 1]) circ(sd * W * 0.32, dz + 2.3, 0.2, 3.4);
    if (bc.planters) for (const sd of [-1, 1]) circ(sd * (W / 2 - 0.7), dz + 0.65, 0.5, 1.1);
    if (bc.counter) { const q = toWorld(W * 0.25 + 0.5, dz + 1.7); ex.push(col.add({ type: 'box', x: q.x, z: q.z, hx: 1.35, hz: 0.45, rot: def.rot, y0, y1: gy + 1.35 })); }
    for (const q of b.solid || []) { const at = toWorld(q[1], q[2]); ex.push(col.add(q[0] === 'box' ? { type: 'box', x: at.x, z: at.z, hx: q[3], hz: q[4], rot: def.rot, y0, y1: gy + q[5], noCam: true } : { type: 'circle', x: at.x, z: at.z, r: q[3], y0, y1: gy + q[4], noCam: true })); }
    // awnings and porch roofs: nobody bumps into them, but the camera has to stay on your side of them (cover = lowest edge)
    const lid = (lz, hx, hz, y, hy) => { const q = toWorld(0, lz); ex.push(col.add({ type: 'box', x: q.x, z: q.z, hx, hz, rot: def.rot, y0: gy + y - hy, y1: gy + y + hy, ghost: true, cover: true })); };
    if (bc.awning) lid(dz + 0.9, W / 2, 0.95, 0.4 + bc.floorH * 0.92, 0.28);
    if (bc.porch) lid(dz + 1.3, W * 0.375, 1.4, 3.45, 0.3);
    if (bc.tower) circ(-W / 2 + 0.8, -D / 2 + 0.8, 1.35, b.height + 4);
    // front step and porch deck are surfaces you walk up onto, not through
    const walk = (lx, lz, hx, hz, top) => { const q = toWorld(lx, lz); ex.push(col.add({ type: 'box', x: q.x, z: q.z, hx, hz, rot: def.rot, y0, y1: top, walkable: true })); };
    walk(0, dz + 0.6, 1.2, 0.6, gy + 0.305);
    if (bc.porch) { walk(0, dz + 1.3, W * 0.35, 1.2, gy + 0.45); walk(0, dz + 2.8, 0.9, 0.3, gy + 0.22); }
    buildings[def.id] = entry;
    occupied.push([def.x, def.z, Math.max(def.cfg.w, def.cfg.d) * 0.75 + 3]);
    return entry;
  }
  for (const def of BUILDINGS) placeBuilding(def, def.id === 'home' ? { condition: 0.15 } : def.id === 'workshop' ? { condition: 0.3 } : {});

  // ---- props (static, baked) + dynamic ones kept separately
  const dynamicProps = {};
  for (const [type, x, z, rot, cfg] of PROPS) {
    const p = lowPoly(() => createProp(type, cfg), 0.8);
    const y = type === 'pier' ? 1.0 : propBaseY(H, type, x, z, rot, cfg);
    p.position.set(x, y, z); p.rotation.y = rot;
    const keep = ['fountain', 'gate'].includes(type);
    (keep ? root : staticG).add(p);
    if (keep) dynamicProps[type] = p;
    const pc0 = PROP_COLLIDE[type];
    const pc = pc0 && cfg.len && (type === 'hedge' || type === 'flowerbed') ? [pc0[0], cfg.len / 2, type === 'flowerbed' ? (cfg.wid || 1.1) / 2 : pc0[2], pc0[3]] : pc0;
    if (pc) col.add(pc[0] === 'circle' ? { type: 'circle', x, z, r: pc[1], y0: y - 1, y1: y + pc[2], walkable: type === 'fountain' } : { type: 'box', x, z, hx: pc[1], hz: pc[2], rot, y0: y - 1, y1: y + pc[3], walkable: ['crate', 'bench', 'planter', 'stall', 'flowerbed', 'streetTree', 'cafeTable'].includes(type) });
    // café parasols, stall canopies and street-tree crowns: the camera keeps to your side of them (see lid() above)
    const cap = type === 'cafeTable' ? [1.13, 2.3, 2.67] : type === 'streetTree' ? [1.55 * (cfg.size || 0.75), 0.4 + 1.8 * (cfg.size || 0.75), 0.4 + 4.1 * (cfg.size || 0.75)] : null;
    if (cap) col.add({ type: 'circle', x, z, r: cap[0], y0: y + cap[1], y1: y + cap[2], ghost: true, cover: true });
    if (type === 'stall') col.add({ type: 'box', x, z, hx: 1.25, hz: 0.71, rot, y0: y + 1.85, y1: y + 3.07, ghost: true, cover: true });
    if (type === 'ruinArch') for (const k of [-1, 1]) col.add({ type: 'box', x: x + Math.cos(rot) * 2.1 * k, z: z - Math.sin(rot) * 2.1 * k, hx: 0.55, hz: 0.72, rot, y0: y - 1, y1: y + 5 });
    if (type === 'pier') col.add({ type: 'box', x, z: z + (cfg.length || 16) / 2, hx: 1.5, hz: (cfg.length || 16) / 2 + 0.5, rot: 0, y0: -5, y1: y + 0.08, walkable: true, ghost: true });
    occupied.push([x, z, type === 'lighthouse' ? 6 : type === 'gate' ? 8 : 2]);
  }
  // plaza: porcelain tile disc
  const plaza = new THREE.Mesh(layUV(new THREE.CylinderGeometry(15, 15.4, 0.3, 64), (x, y, z) => [x, z]), M('paving', 'cream'));
  plaza.position.set(6, 4.0, 10); plaza.receiveShadow = true; staticG.add(plaza);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(6 + i * 3.6, 0.18, 6, 64), M('ceramic', ['terracotta', 'teal', 'mustard'][i])); r.rotation.x = Math.PI / 2; r.position.set(6, 4.16, 10); staticG.add(r); }
  col.add({ type: 'circle', x: 6, z: 10, r: 15, y0: 3, y1: 4.15, walkable: true, ghost: true });
  // ruins plateau paving
  const pave = new THREE.Mesh(layUV(new THREE.CylinderGeometry(20, 20.6, 0.4, 64), (x, y, z) => [x, z]), M('paving', 'bone')); pave.position.set(-132, 36.05, -184); pave.receiveShadow = true; staticG.add(pave);
  for (const [r, c] of [[19.6, 'stone'], [12, 'slate'], [5.2, 'slate']]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 6, 72), M('stone', c)); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.5; ring.position.set(-132, 36.25, -184); ring.receiveShadow = true; staticG.add(ring); }
  col.add({ type: 'circle', x: -132, z: -184, r: 20, y0: 35, y1: 36.25, walkable: true, ghost: true });
  // discovery set-pieces that are static
  const crystal = createCrystal({ seed: 4, size: 1.3 }); crystal.position.set(-66, H(-66, -118), -118); staticG.add(crystal);
  for (let i = 0; i < 4; i++) { const c2 = createCrystal({ seed: 9 + i, size: 0.6 }); const a = i * 1.7; c2.position.set(-66 + Math.cos(a) * 3, H(-66 + Math.cos(a) * 3, -118 + Math.sin(a) * 3), -118 + Math.sin(a) * 3); staticG.add(c2); }
  col.add({ type: 'circle', x: -66, z: -118, r: 1.2, y0: H(-66, -118) - 1, y1: H(-66, -118) + 2 });
  // merged per square of ground rather than as one piece for the whole valley, so the camera and the sun's shadow
  // pass can skip the squares they can't see. As one piece, a phone drew every shop and fence in the valley, twice.
  const CH = 32, chunks = new Map();
  for (const ch of [...staticG.children]) {
    const k = Math.floor(ch.position.x / CH) + ',' + Math.floor(ch.position.z / CH);
    let cg = chunks.get(k); if (!cg) { cg = group(staticG, { name: 'chunk ' + k }); chunks.set(k, cg); }
    cg.add(ch);
  }
  for (const cg of chunks.values()) bakeStatic(cg);
  // squares lost in the haze (past the fog's far edge from everyone outside) are skipped: in rain or mist that's most of the valley
  const squares = [...chunks].map(([k, cg]) => { const [i, j] = k.split(',').map(Number); return { cg, x: (i + 0.5) * CH, z: (j + 0.5) * CH }; });
  const cullStatic = (pts, far) => { const lim = far + CH * 0.75; for (const q of squares) { let on = false; for (const p of pts) if (Math.hypot(p.x - q.x, p.z - q.z) < lim) { on = true; break; } if (q.cg.visible !== on) q.cg.visible = on; } };

  // ---- vegetation scatter (deterministic), rendered as instances
  const r = rng(WORLD.seed);
  const near = (x, z, pad = 0) => occupied.some(([ox, oz, or]) => dist(x, z, ox, oz) < or + pad);
  const nearRoad = (x, z, w) => { for (const pts of Object.values(ROAD_POINTS)) for (let i = 0; i < pts.length - 1; i += 1) { if (Math.abs(pts[i][0] - x) > 40 || Math.abs(pts[i][1] - z) > 40) continue; if (segDist(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]).d < w) return true; } return false; };
  const kinds = {};
  const add = (key, make, x, z, s, rot) => { (kinds[key] || (kinds[key] = { make, list: [] })).list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, H(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(s, s, s))); };
  const treeKinds = (x, z, h) => {
    if (h < 2.5) return null;
    if (z > 70 && h < 5) return 'palm';
    if (h > 26) return r() < 0.8 ? 'cone' : null;
    if (x > 70 && z < 30) return r() < 0.5 ? 'round' : r() < 0.6 ? 'cone' : r() < 0.6 ? 'mushroom' : 'willow';
    if (x < -80) return r() < 0.3 ? 'blossom' : r() < 0.3 ? 'round' : null;
    return r() < 0.5 ? 'round' : r() < 0.5 ? 'blossom' : 'cone';
  };
  for (let i = 0; i < 4200; i++) {
    const x = (r() - 0.5) * (WORLD.size - 30), z = (r() - 0.5) * (WORLD.size - 30), h = H(x, z);
    if (h < 0.8 || near(x, z, 2) || nearRoad(x, z, 6)) continue;
    const forest = x > 70 && z < 30 && x < 240 ? 1 : 0;
    const townDist = dist(x, z, 6, 10);
    const density = forest ? 0.55 : townDist < 70 ? 0.05 : z < -150 ? 0.25 : x < -80 ? 0.12 : 0.18;
    const roll = r();
    if (roll < density * 0.45) {
      const k = treeKinds(x, z, h); if (!k) continue;
      if (PADS.some(([px, pz, pr]) => dist(x, z, px, pz) < pr) && k !== 'palm') { if (r() < 0.85) continue; }
      const v = Math.floor(r() * 3);
      add('tree_' + k + v, () => createTree({ kind: k, seed: 40 + v * 7 + k.length }), x, z, 0.8 + r() * 0.5, r() * 6.28);
      col.add({ type: 'circle', x, z, r: 0.45, y0: h - 1, y1: h + 6, noCam: true, tree: k });
    } else if (roll < density * 0.45 + 0.08) {
      const v = Math.floor(r() * 3);
      add('shrub' + v, () => createShrub({ seed: 5 + v, flowers: v === 1 ? 'coral' : v === 2 ? 'butter' : null }), x, z, 0.7 + r() * 0.6, r() * 6.28);
    } else if (roll < density * 0.45 + 0.1) {
      const v = Math.floor(r() * 4); const s = 0.6 + r() * 1.6;
      add('rock' + v, () => createRock({ seed: 3 + v, moss: v % 2 === 0, color: h > 25 ? 'slate' : 'stone' }), x, z, s, r() * 6.28);
      if (s > 1.1) col.add({ type: 'circle', x, z, r: s * 0.8, y0: h - 1, y1: h + s * 0.6, walkable: true });
    } else if (roll < density * 0.45 + 0.2 && h < 26) {
      const v = Math.floor(r() * 5);
      if (x < -60 || r() < 0.4) add('flowers' + v, () => createFlowers({ seed: v, color: ['coral', 'butter', 'lilac', 'white', 'sky'][v], count: 7 }), x, z, 1 + r() * 0.5, r() * 6.28);
      else add('grass' + (v % 2), () => createGrass({ seed: v, color: v % 2 ? 'fern' : 'moss' }), x, z, 1 + r(), r() * 6.28);
    }
  }
  const veg = group(root, { name: 'vegetation' });
  const cull = new VegetationCull();
  const RANGE = { tree: 330, rock: 230, shrub: 170, flowers: 95, grass: 85 };
  // each kind's parts are merged per material first (a round tree was six spheres and a trunk, each its own draw),
  // and anything that reaches past the near ring also gets a far copy with fewer segments
  const proto = (make) => { const g = make(); g.updateMatrixWorld(true); return bakeStatic(g); };
  for (const [key, k] of Object.entries(kinds)) {
    const R = RANGE[Object.keys(RANGE).find((r) => key.startsWith(r))] || 200;
    cull.add(instanceProto(proto(k.make), k.list, veg), k.list, R, R > 120 ? instanceProto(lowPoly(() => proto(k.make)), k.list, veg) : null);
  }

  // ---- ground cover: dense grass + wildflowers near players, kept off buildings, props, plaza and paving
  const blocked = (x, z) => {
    if (Math.hypot(x + 13, z - 64) < 2.1) return true; // the picnic blanket
    if (dist(x, z, 6, 10) < 15.8 || dist(x, z, -132, -184) < 21.2) return true;
    for (const [bx, bz, hx, hz] of COMMONS.bare) if (Math.abs(x - bx) < hx && Math.abs(z - bz) < hz) return true;
    const list = col.grid.get(col.key(Math.floor(x / 16), Math.floor(z / 16))); if (!list) return false;
    let gy = null;
    for (const c of list) {
      if (!c.enabled || c.loc !== 'world') continue;
      if (c.y0 > (gy ?? (gy = H(x, z))) + 1.2) continue; // floating things (the Aerie) don't shade out the grass
      if (c.type === 'circle') { if (dist(x, z, c.x, c.z) < c.r + 0.15) return true; }
      else { const dx = x - c.x, dz = z - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos; if (Math.abs(lx) < c.hx + 0.15 && Math.abs(lz) < c.hz + 0.15) return true; }
    }
    return false;
  };
  const ground = new GroundCover(root, terrain, blocked, () => col.version);

  // ---- places resolve
  const places = {};
  for (const [k, v] of Object.entries(PLACES)) places[k] = { x: v[0], z: v[1] };
  for (const [id, b] of Object.entries(buildings)) places[id] = { x: b.work.x, z: b.work.z, door: b.door, building: id };

  console.log('[WB] world built in', Math.round(performance.now() - t0), 'ms');
  return { root, terrain, col, buildings, places, height: H, placeBuilding, dynamicProps, zones: ZONES, vegCull: cull, ground, cullStatic };
}
