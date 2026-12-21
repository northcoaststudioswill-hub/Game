// The Setter's work: the rows of set ware round the spire's foot, and the bungs it has stacked across the ways out:
// west (plan.js SHORTCUT 'arena-west'), and east, where the Makers' road leaves the spire floor (level/ground.js
// ROAD_EAST, on to the Clay Pits).
//
// What it is (canon): a kiln is set before it is fired. The ware goes in in rows, each piece stood on a stilt so
// it does not stick to the floor, close but not touching, and the round clay boxes ware is fired in are stacked
// one on another into bungs. The Setter (setter.js) has gone on doing it with whatever it finds on the spire
// floor: pieces of the domes' fired shells stood on their edges, squared stones, each on a stilt, in neat curved
// rows round the spire's foot, as if for a firing that never comes. Across the way out west, and across the road
// out east, it has stacked its bungs higher than a man can reach, close as a wall.
//
//  - The rows are knee to waist high, a fence he can jump. A peel swung at him catches on a piece in its way and
//    knocks it down; a scoop run in under him takes a piece in its way instead of him. They are cover.
//  - His blows knock pieces down too (a stand-in in the game's strikeable list passes them on; never a target).
//  - The Setter sets back what is knocked down when it can (setter.js 'mend'), and slowly fills its rows' last
//    places from the heap of what it has gathered by the spire's foot.
//  - Everything is set back as it was when he rests or comes apart (reset). Beaten, the Setter sets its last
//    piece, and the bungs across both ways come down (topple): the way home west, and the road on east.
//
// Draws: one instanced draw each for the stilts, the shell pieces, the stones and the bungs' boxes (both stacks),
// and one for the heap: five. Colliders: one cylinder for each place in a row (solid while something stands in
// it) and one for each bung.

import * as THREE from 'three';
import { A, ARENA } from '../plan.js';
import { stiltGeo, sherdGeo, stoneGeo, saggarGeo, mergeGeos } from './shapes.js';
import { makeRng, clamp01 } from '../../core/math.js';

/** The rows, as arcs about the spire (math angle a: x = A.x + cos a * r, z = A.z + sin a * r). None in the drop
 *  zone under the fallen top's broken end (a ≈ 0.66), none across the way west (a = π). */
export const ROWS = [
  { r: 16.8, a0: 1.38, a1: 1.86 },
  { r: 13.0, a0: 2.18, a1: 2.6 },
  { r: 16.8, a0: 3.58, a1: 4.06 },
  { r: 13.4, a0: 4.45, a1: 4.86 },
  { r: 16.5, a0: 5.22, a1: 5.7 },
  { r: 12.2, a0: 5.92, a1: 6.26 },
];
/** What it has gathered, by the spire's foot (west), and where it stands to work at dusk. */
export const HEAP = { a: 3.32, r: 10.7 };
/** The bungs across the way west: an arc of them at the spire floor's edge, centred on the way out (plan.js
 *  SHORTCUT 'arena-west'), a little wider than it each side. */
const WEST = Math.atan2(36.9 - A.z, 281.5 - A.x);
export const BUNGS = { r: 18.7, a0: WEST - 0.19, a1: WEST + 0.19, n: 10, levels: 7, boxH: 0.37, boxR: 0.29 };
/** And the same across the road east, where it leaves the spire floor between domes 8 and 0 (level/ground.js
 *  ROAD_EAST.a, at the floor's edge): the same make, a little wider (the road is wider than the way west). */
const EAST = Math.atan2(34.18 - A.z, 318.7 - A.x);
export const BUNGS_EAST = { ...BUNGS, a0: EAST - 0.21, a1: EAST + 0.21, n: 11 };
/** Both stacks: is the bearing `a` (math angle about A) across one of them (with `pad`)? Returns it, or null. */
export const STACKS = [BUNGS, BUNGS_EAST];
export function stackAt(a, pad = 0) {
  for (const B of STACKS) { const m = (B.a0 + B.a1) / 2, d = Math.atan2(Math.sin(a - m), Math.cos(a - m)); if (Math.abs(d) < (B.a1 - B.a0) / 2 + pad) return B; }
  return null;
}
export const polar = (a, r) => ({ x: A.x + Math.cos(a) * r, z: A.z + Math.sin(a) * r });
const SPACING = 0.9, STILT = 0.05;

export class Rows {
  constructor(group, ground, world, puffs) {
    this.ground = ground; this.world = world; this.puffs = puffs;
    this.group = new THREE.Group(); this.group.name = 'meru-rows'; group.add(this.group); group = this.group;
    const rng0 = makeRng(6151), C = world && world.collision; let rng = rng0;
    this.slots = [];
    ROWS.forEach((R, ri) => {
      const n = Math.max(3, Math.round((R.a1 - R.a0) * R.r / SPACING)), da = (R.a1 - R.a0) / (n - 1);
      R.slots = [];
      for (let i = 0; i < n; i++) {
        const a = R.a0 + da * i, p = polar(a, R.r), y = ground.at(p.x, p.z);
        const kind = rng() < 0.72 ? 'sherd' : 'stone', h = kind === 'sherd' ? 0.82 + rng() * 0.24 : 0.5 + rng() * 0.14;
        const s = { k: this.slots.length, row: ri, i, a, r: R.r, x: p.x, z: p.z, y, yaw: Math.atan2(Math.cos(a), Math.sin(a)) + (rng() - 0.5) * 0.08,
          kind, h, w: 0.5 + rng() * 0.14, init: i < n - 2 ? 'set' : 'gone', state: 'set', fall: 0, dir: 1, lieYaw: 0, held: null };
        s.shape = C ? C.addCylinder({ x: p.x, z: p.z, r: 0.22, y0: y - 0.1, y1: y + STILT + h, walkable: false, blocksCamera: false, tag: 'meru-row' }) : null;
        this.slots.push(s); R.slots.push(s);
      }
    });
    // the bungs: the stack across the way west, then the one across the road east
    this.bungs = [];
    let nb = 0; const rngE = makeRng(6157);   // (the east stack draws on its own, so the west and the heap are as they were)
    for (const B of STACKS) for (let k = 0, rng = B === BUNGS ? rng0 : rngE; k < B.n; k++) {
      const a = B.a0 + (B.a1 - B.a0) * k / (B.n - 1), p = polar(a, B.r), y = ground.at(p.x, p.z), boxes = [];
      for (let j = 0; j < B.levels; j++) boxes.push({ y: y + j * B.boxH, yaw: rng() * 6.28, fx: 0, fz: 0, roll: 0, delay: j * 0.07 + k * 0.045 + rng() * 0.05, d: 0.6 + j * 0.42 + rng() * 0.5, side: (rng() - 0.5) * 1.4 });
      const b = { k: nb++, a, x: p.x, z: p.z, y, boxes, state: 'up', t: 0, stack: B === BUNGS ? 'west' : 'east' };
      b.shape = C ? C.addCylinder({ x: p.x, z: p.z, r: 0.34, y0: y - 0.2, y1: y + B.levels * B.boxH + 0.4, walkable: false, climbable: false, blocksCamera: false, tag: 'meru-bung' }) : null;
      this.bungs.push(b);
    }
    // draws
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
    const N = this.slots.length + 4;
    this.stiltIM = new THREE.InstancedMesh(stiltGeo(0.14, '#d6bf98', STILT, true), mat, N); this.stiltIM.name = 'meru-row-stilts';
    this.sherdIM = new THREE.InstancedMesh(sherdGeo(1, 0.55, 77), mat, N); this.sherdIM.name = 'meru-row-sherds';
    this.stoneIM = new THREE.InstancedMesh(stoneGeo(0.3, 1, 0.24), mat, N); this.stoneIM.name = 'meru-row-stones';
    this.boxIM = new THREE.InstancedMesh(saggarGeo(BUNGS.boxR, BUNGS.boxH), mat, this.bungs.length * BUNGS.levels); this.boxIM.name = 'meru-bungs';
    for (const im of [this.stiltIM, this.sherdIM, this.stoneIM, this.boxIM]) { im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); }
    this.sherdIM.castShadow = true; this.boxIM.frustumCulled = false;
    // the heap of what it has gathered (static): a few shell pieces and stones lying any way
    const hp = polar(HEAP.a, HEAP.r), hy = ground.at(hp.x, hp.z), hg = [];
    this.heap = { x: hp.x, z: hp.z, y: hy };
    for (let i = 0; i < 9; i++) {
      const g = i % 3 === 2 ? stoneGeo(0.3, 0.45, 0.24) : sherdGeo(0.7 + rng() * 0.3, 0.5, 90 + i);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(hp.x + (rng() - 0.5) * 1.3, hy + 0.05 + i * 0.02, hp.z + (rng() - 0.5) * 1.3), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2 + rng() * 0.6, rng() * 6.28, rng() - 0.5)), new THREE.Vector3(1, 1, 1));
      g.applyMatrix4(m); hg.push(g);
    }
    for (let i = 0; i < 4; i++) { const g = stiltGeo(0.14, '#d6bf98', STILT, true); g.translate(hp.x + (rng() - 0.5) * 1.6, hy + 0.01, hp.z + (rng() - 0.5) * 1.6); hg.push(g); }
    this.heapMesh = new THREE.Mesh(mergeGeos(hg), mat); this.heapMesh.name = 'meru-heap'; this.heapMesh.castShadow = true; this.heapMesh.receiveShadow = true; group.add(this.heapMesh);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._z = new THREE.Matrix4().makeScale(0, 0, 0);
    this.dirty = true; this.anim = 0; this.near = null; this.knocked = 0; this.onKnock = null; this.toppled = false;
    this.proxy = this._makeProxy();
    this.reset(false);
  }

  // ------------------------------------------------------------------ state
  /** Set back as it was; the bungs stand unless `bungsDown`. */
  reset(bungsDown = this.toppled) {
    for (const s of this.slots) { s.state = s.init; s.fall = 0; s.held = null; this._solid(s); }
    if (bungsDown) this.down(true); else for (const b of this.bungs) { b.state = 'up'; b.t = 0; if (b.shape) b.shape.solid = true; }
    this.toppled = !!bungsDown; this.dirty = true; this._drawAll();
  }
  _solid(s) { if (s.shape) s.shape.solid = s.state === 'set'; }

  /** A piece knocked over toward (dx, dz) (outward or inward of its row, whichever that is nearer). */
  knock(s, dx = 0, dz = 0, sound = null) {
    if (!s || s.state !== 'set') return false;
    const ox = Math.cos(s.a), oz = Math.sin(s.a);
    s.dir = dx * ox + dz * oz >= 0 ? 1 : -1; s.state = 'down'; s.fall = 0; s.lieYaw = s.yaw + (Math.random() - 0.5) * 0.5;
    this._solid(s); this.anim = Math.max(this.anim, 0.6); this.knocked++;
    if (this.puffs) this.puffs.spawn(s.x, s.y + 0.3, s.z, 6, 0.6, ox * s.dir * 0.5, oz * s.dir * 0.5, 1);
    if (this.onKnock) this.onKnock(s, sound);
    return true;
  }
  /** Every piece standing within r of (x, z), knocked away from there. Returns how many. */
  knockNear(x, z, r, sound = null) {
    let n = 0; for (const s of this.slots) if (s.state === 'set' && Math.hypot(s.x - x, s.z - z) < r) { if (this.knock(s, s.x - x, s.z - z, sound)) n++; }
    return n;
  }
  /** Lifted off the floor by the Setter (it is carrying it). */
  take(s) { s.state = 'held'; this._solid(s); this.dirty = true; }
  /** Set (back) in its place. */
  place(s) { s.state = 'set'; s.fall = 0; this._solid(s); this.dirty = true; this.anim = Math.max(this.anim, 0.1); }
  /** Dropped where it stands (a carried piece let fall). */
  drop(s) { s.state = 'down'; s.fall = 1; s.dir = 1; s.lieYaw = s.yaw; this._solid(s); this.dirty = true; }

  /** The bungs come down: outward (west, and east), box by box. `instant`: already lying (restored). */
  down(instant = false) {
    this.toppled = true;
    for (const b of this.bungs) { if (b.shape) b.shape.solid = false; if (instant) { b.state = 'down'; b.t = 9; } else if (b.state === 'up') { b.state = 'fall'; b.t = 0; } }
    this.anim = Math.max(this.anim, instant ? 0.05 : 2.6); this.dirty = true;
  }

  // ------------------------------------------------------------------ questions
  count(state) { let n = 0; for (const s of this.slots) if (s.state === state) n++; return n; }
  /** The nearest place in a row with nothing in it (his place, if it is setting him), or null. */
  emptyNear(x, z) { let best = null, bd = 1e9; for (const s of this.slots) if (s.state === 'gone') { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best; }
  /** The nearest piece lying knocked down within r, or null. */
  downNear(x, z, r) { let best = null, bd = r; for (const s of this.slots) if (s.state === 'down' && s.fall >= 1) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best; }
  /** The next place to fill from the heap: the first empty place, row by row. */
  nextWork() { for (const s of this.slots) if (s.state === 'gone') return s; return null; }
  /** The first piece standing at least `minTop` tall on the segment from (ax, az) to (bx, bz) (within `half` of
   *  it, nearer than the end): what a scoop would meet before him. */
  firstOnSeg(ax, az, bx, bz, half = 0.35, minTop = 0) {
    const ex = bx - ax, ez = bz - az, L = Math.hypot(ex, ez) || 1; let best = null, bs = L;
    for (const s of this.slots) {
      if (s.state !== 'set' || STILT + s.h < minTop) continue;
      const u = ((s.x - ax) * ex + (s.z - az) * ez) / L; if (u < 0.2 || u >= bs) continue;
      if (Math.abs((s.x - ax) * ez - (s.z - az) * ex) / L < half + 0.22) { bs = u; best = s; }
    }
    return best;
  }
  /** The first piece a peel swung round (cx, cz) from bearing b0 by `sweep` radians (signed; bearing =
   *  atan2(dx, dz)) between radii r0 and r1 would meet, standing at least minTop tall: { s, at } (at: the
   *  share of the sweep), or null. */
  firstOnArc(cx, cz, b0, sweep, r0, r1, minTop) {
    let best = null, bu = 1;
    for (const s of this.slots) {
      if (s.state !== 'set' || STILT + s.h < minTop) continue;
      const dx = s.x - cx, dz = s.z - cz, d = Math.hypot(dx, dz); if (d < r0 || d > r1 + 0.2) continue;
      let db = Math.atan2(dx, dz) - b0; db = Math.atan2(Math.sin(db), Math.cos(db));
      const u = db / sweep; if (u >= 0 && u < bu) { bu = u; best = s; }
    }
    return best ? { s: best, at: bu } : null;
  }
  standing(s) { return s && s.state === 'set'; }
  top(s) { return s.y + STILT + s.h; }

  // ------------------------------------------------------------------ his blows
  _makeProxy() {
    const R = this;
    return {
      name: 'meru-rows', group: new THREE.Group(), attention: { enabled: false }, mode: null,
      alive: false, state: 'down',                 // never a target for Focus, soft targeting or the ray
      get x() { return R.near ? R.near.x : 1e6; }, get z() { return R.near ? R.near.z : 1e6; },
      get y0() { return R.near ? R.near.y : -1e6; }, get top() { return R.near ? R.top(R.near) : -1e6; },
      strike: (p, dx, dz, power, ray = false) => {
        if (ray) return false;
        const r = Math.min(1.2, 0.36 + 0.12 * power); let hit = false;
        for (const s of R.slots) {
          if (s.state !== 'set' || p.y > R.top(s) + 0.25 || p.y < s.y - 0.3) continue;
          if (Math.hypot(p.x - s.x, p.z - s.z) < r && R.knock(s, dx, dz, 'blow')) hit = true;
        }
        return hit;
      },
      update() {},
    };
  }

  // ------------------------------------------------------------------ per frame
  update(dt, P) {
    // the piece nearest him (where a shockwave looks for the rows)
    if (P && Math.abs(P.x - A.x) + Math.abs(P.z - A.z) > 40) this.near = null;
    else if (P) { let best = null, bd = 6; for (const s of this.slots) if (s.state === 'set') { const d = Math.abs(s.x - P.x) + Math.abs(s.z - P.z); if (d < bd) { bd = d; best = s; } } this.near = best; }
    if (this.anim > 0) {
      this.anim -= dt; this.dirty = true;
      for (const s of this.slots) if (s.state === 'down' && s.fall < 1) s.fall = Math.min(1, s.fall + dt / 0.38);
      for (const b of this.bungs) if (b.state === 'fall') { b.t += dt; if (b.t > 2.4) b.state = 'down'; }
    }
    if (this.dirty) this._drawAll();
  }

  _put(im, i, x, y, z, yaw, rx = 0, sx = 1, sy = 1, sz = 1, rz = 0) {
    this._e.set(rx, yaw, rz); this._q.setFromEuler(this._e);
    this._m.compose(this._v.set(x, y, z), this._q, this._s.set(sx, sy, sz)); im.setMatrixAt(i, this._m);
  }

  _drawAll() {
    this.dirty = false;
    for (const s of this.slots) this._drawSlot(s);
    const B = BUNGS;   // (both stacks are the same make)
    for (const b of this.bungs) b.boxes.forEach((o, j) => {
      const i = b.k * B.levels + j;
      if (b.state === 'up') { this._put(this.boxIM, i, b.x, o.y, b.z, o.yaw); return; }
      // falling outward (away from the spire), each box from its height to the floor, rolling onto its side
      const ox = Math.cos(b.a), oz = Math.sin(b.a), tx = -oz, tz = ox;
      const u = clamp01((b.t - o.delay) / 0.75), e = u * u;
      const x = b.x + ox * o.d * e + tx * o.side * e, z = b.z + oz * o.d * e + tz * o.side * e;
      const g = this.ground.at(x, z), y = o.y + (g + B.boxR - o.y) * e + Math.sin(u * Math.PI) * 0.2;
      this._put(this.boxIM, i, x, y, z, b.a + o.side, (Math.PI / 2) * Math.min(1, u * 1.4), 1, 1, 1, 0);
    });
    for (const im of [this.stiltIM, this.sherdIM, this.stoneIM, this.boxIM]) im.instanceMatrix.needsUpdate = true;
  }

  _drawSlot(s) {
    const i = s.k;
    if (s.state === 'gone') { this.stiltIM.setMatrixAt(i, this._z); this.sherdIM.setMatrixAt(i, this._z); this.stoneIM.setMatrixAt(i, this._z); return; }
    if (s.state === 'held' && s.held) {
      // on the Setter's peels: lying flat, the stilt under it
      const H = s.held; this._put(this.stiltIM, i, H.x, H.y, H.z, H.yaw);
      const im = s.kind === 'sherd' ? this.sherdIM : this.stoneIM, other = s.kind === 'sherd' ? this.stoneIM : this.sherdIM;
      this._put(im, i, H.x, H.y + 0.1, H.z, H.yaw, Math.PI / 2, s.kind === 'sherd' ? s.w / 0.55 : 1, s.h, 1);
      other.setMatrixAt(i, this._z); return;
    }
    if (s.state === 'held') return;
    this._put(this.stiltIM, i, s.x, s.y, s.z, s.yaw);
    const fall = s.state === 'down' ? s.fall : 0, rx = s.dir * (Math.PI / 2) * fall * fall;
    // lying, it rests on the floor beside its stilt (a stone on its side, a shell piece on its back)
    const y = s.y + STILT * (1 - fall) + fall * (s.kind === 'sherd' ? 0.02 : 0.13);
    const ox = Math.cos(s.a) * s.dir * fall * 0.12, oz = Math.sin(s.a) * s.dir * fall * 0.12;
    if (s.kind === 'sherd') { this._put(this.sherdIM, i, s.x + ox, y, s.z + oz, s.state === 'down' ? s.lieYaw : s.yaw, rx, s.w / 0.55, s.h, 1); this.stoneIM.setMatrixAt(i, this._z); }
    else { this._put(this.stoneIM, i, s.x + ox, y, s.z + oz, s.state === 'down' ? s.lieYaw : s.yaw, rx, 1, s.h, 1); this.sherdIM.setMatrixAt(i, this._z); }
  }

  /** Where a carried piece is drawn this frame (setter.js), or null to stop. */
  holdAt(s, x, y, z, yaw) { if (!s) return; s.held = { x, y, z, yaw }; this.dirty = true; }

  /** For the tests. */
  probe() { return { set: this.count('set'), down: this.count('down'), gone: this.count('gone'), held: this.count('held'), bungs: this.bungs.map((b) => b.state), solidBungs: this.bungs.filter((b) => b.shape && b.shape.solid).length }; }
}
