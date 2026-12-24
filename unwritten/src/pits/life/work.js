// The pug-mill's work on the pit floor: the columns of pugged clay it pushes out and leaves lying, the stack of
// them across the stair's foot, the slip it throws, and the rings it sends over the wet floor and the water.
//
// What it is (canon): raw clay dug from the faces was slaked in water and then pugged: put through the mill,
// whose blades cut and knead it and push it out of the die at the front as a column, close and even, fit to throw.
// The columns were stacked at the foot of the stair, to be carried up it to the pit-head. The mill (mill.js) has
// gone on pugging the floor's wet clay with no one to carry anything up: it pushes out a column, leaves it lying,
// comes round to it later and takes it in again. The stack across the stair's foot waits there still, higher than
// a man can reach, close as a wall, and nothing comes for it.
//
//  - A column lying on the floor is cover: a column the mill pushes out at him stops against one in its way.
//    The mill takes in what it rolls over (lying columns, slip on the floor).
//  - The stack across the stair's foot shuts the stair from the floor side until the mill is beaten; then it
//    takes the stack in, piece by piece, and the stair's foot is open (the level part's door is still his to open).
//  - Everything is set back as it was when he rests or comes apart (reset).
//
// Draws: the columns (the stack's, those lying, the one coming out of the die: one instanced draw), the slip on
// the floor (one instanced draw), a gout of slip in the air (one), the rings (one, additive): four. Colliders: one
// box for the stack while it stands.

import * as THREE from 'three';
import { P, FLOOR, STAIR, atBearing } from '../plan.js';
import { columnGeo, patchGeo, ringGeo, blobGeo } from './shapes.js';
import { makeRng, clamp01 } from '../../core/math.js';
import { BOARDS, boardR } from '../level/scenery.js';

/** The stack across the stair's foot: on the floor just inside its edge, the pieces lying across the stair's way
 *  (along `t`), seven high, two deep. */
const SB = STAIR.b;
export const STACK = { ...atBearing(SB, FLOOR.r - 0.75), b: SB, ux: Math.cos(SB), uz: Math.sin(SB), tx: -Math.sin(SB), tz: Math.cos(SB), len: 3.3, courses: 7, deep: 2, d: 0.34, hx: 1.72, hz: 0.42, h: 2.45 };
const COL_R = 0.17;
const MAX_LYING = 7, MAX_PATCH = 8, MAX_RING = 8;

/** Would slip r wide at (x, z) lie over the boards? (Then it lies on top of them, its edge down to the floor.) */
const overBoards = (x, z, r) => { const d = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x), m = r / Math.max(4, d); return b < BOARDS.b0 + 0.06 + m && b > BOARDS.b1 - 0.06 - m && Math.abs(d - boardR(clamp01((b - BOARDS.b0) / (BOARDS.b1 - BOARDS.b0)))) < r + BOARDS.half; };

export class Work {
  constructor(group, ground, world, puffs) {
    this.ground = ground; this.world = world; this.puffs = puffs;
    this.group = new THREE.Group(); this.group.name = 'pits-mill-work'; group.add(this.group); group = this.group;
    const rng = makeRng(7717), C = world && world.collision, S = STACK;
    this.floorY = ground.at(S.x, S.z);
    // the stack: top course first in the list (the order it is taken in, at the end)
    this.logs = [];
    for (let j = S.courses - 1; j >= 0; j--) for (let i = 0; i < S.deep; i++) {
      const off = (i - (S.deep - 1) / 2) * S.d + (rng() - 0.5) * 0.03, slide = (j % 2 ? 0.08 : -0.08) + (rng() - 0.5) * 0.1, len = S.len - 0.1 + rng() * 0.2;
      const cx = S.x + S.ux * off + S.tx * slide, cz = S.z + S.uz * off + S.tz * slide;
      this.logs.push({ x: cx - S.tx * len / 2, z: cz - S.tz * len / 2, y: this.floorY + j * (S.d - 0.03), yaw: Math.atan2(S.tx, S.tz) + (rng() - 0.5) * 0.02, len, cx, cz, state: 'stacked', t: 0 });
    }
    this.stackShape = C ? C.addBox({ x: S.x, z: S.z, hx: S.hx, hz: S.hz, yaw: Math.atan2(S.ux, S.uz), y0: this.floorY - 0.3, y1: this.floorY + S.h, walkable: false, climbable: false, blocksCamera: false, tag: 'pits-stack' }) : null;
    this.lying = [];        // { x, z, yaw, len, y, state: 'lying' | 'going', t, to: { x, z }, last }
    this.out = null;        // the column coming out of the die now: { x, y, z, yaw, len }
    this.patches = [];      // slip on the floor: { x, z, r, t, life }
    this.blob = null;       // a gout of slip in the air: { x0, y0, z0, x1, y1, z1, t, dur, h }
    this.rings = [];        // { x, z, y, r, r0, r1, t, dur, a }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    const N = this.logs.length + MAX_LYING + 1;
    this.colIM = new THREE.InstancedMesh(columnGeo(COL_R), mat, N); this.colIM.name = 'pits-columns';
    const pmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.patchIM = new THREE.InstancedMesh(patchGeo('#cdb79b', 3), pmat, MAX_PATCH); this.patchIM.name = 'pits-slip';
    this.blobMesh = new THREE.Mesh(blobGeo(), mat); this.blobMesh.name = 'pits-slip-gout'; this.blobMesh.visible = false;
    const rmat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
    this.ringIM = new THREE.InstancedMesh(ringGeo(), rmat, MAX_RING); this.ringIM.name = 'pits-rings';
    this.ringIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_RING * 3).fill(1), 3);
    for (const im of [this.colIM, this.patchIM, this.ringIM]) { im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); }
    this.colIM.castShadow = true; this.colIM.receiveShadow = true; this.patchIM.receiveShadow = true;
    group.add(this.blobMesh);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._z = new THREE.Matrix4().makeScale(0, 0, 0); this._c = new THREE.Color();
    this.dirty = true; this.stackDown = false; this.onLast = null;
    this.reset(false);
  }

  // ------------------------------------------------------------------ state
  /** Set back as it was; the stack stands unless `won` (then it is gone, and the last column lies where it was set). */
  reset(won = this.stackDown) {
    for (const L of this.logs) { L.state = won ? 'gone' : 'stacked'; L.t = 0; }
    this.stackDown = !!won; if (this.stackShape) this.stackShape.solid = !won;
    this.lying = this.lying.filter((c) => c.last && won);
    this.out = null; this.patches.length = 0; this.blob = null; this.rings.length = 0;
    this.dirty = true; this._drawAll();
  }

  /** A column broken off and left lying on the floor: from (x, z) along yaw, `len` long. */
  addLying(x, z, yaw, len, last = false) {
    if (len < 0.35) return null;
    if (this.lying.length >= MAX_LYING) { const i = this.lying.findIndex((c) => !c.last); if (i >= 0) this.lying.splice(i, 1); }
    const c = { x, z, yaw, len, y: this.ground.at(x + Math.sin(yaw) * len / 2, z + Math.cos(yaw) * len / 2), state: 'lying', t: 0, last };
    this.lying.push(c); this.dirty = true; return c;
  }
  /** The middle of a lying column. */
  mid(c) { return { x: c.x + Math.sin(c.yaw) * c.len / 2, z: c.z + Math.cos(c.yaw) * c.len / 2 }; }
  /** The nearest column lying within r of (x, z) (by its nearest point), or null. */
  lyingNear(x, z, r) { let best = null, bd = r; for (const c of this.lying) if (c.state === 'lying' && !c.last) { const d = this._segD(c, x, z); if (d < bd) { bd = d; best = c; } } return best; }
  nearestOn(c, x, z) { const ex = Math.sin(c.yaw), ez = Math.cos(c.yaw), t = Math.max(0, Math.min(c.len, (x - c.x) * ex + (z - c.z) * ez)); return { x: c.x + ex * t, z: c.z + ez * t }; }
  _segD(c, x, z) { const ex = Math.sin(c.yaw), ez = Math.cos(c.yaw), t = Math.max(0, Math.min(c.len, (x - c.x) * ex + (z - c.z) * ez)); return Math.hypot(x - c.x - ex * t, z - c.z - ez * t); }
  /** Drawn in toward (x, z) and gone (the mill takes it in). */
  take(c, x, z) { if (!c || c.state !== 'lying') return false; c.state = 'going'; c.t = 0; c.to = { x, z }; this.dirty = true; return true; }
  /** The first column lying across the segment from (ax, az) to (bx, bz) (within `half` of it): { c, at } (at: how
   *  far along the segment), or null. What a column pushed out along it would meet first. */
  firstLyingOnSeg(ax, az, bx, bz, half) {
    const ex = bx - ax, ez = bz - az, L = Math.hypot(ex, ez) || 1, ux = ex / L, uz = ez / L; let best = null, bs = L;
    for (const c of this.lying) {
      if (c.state !== 'lying') continue;
      // the column's own segment, sampled: the nearest of its points to the line, ahead
      for (let k = 0; k <= 6; k++) {
        const px = c.x + Math.sin(c.yaw) * c.len * k / 6, pz = c.z + Math.cos(c.yaw) * c.len * k / 6;
        const u = (px - ax) * ux + (pz - az) * uz; if (u < 0.3 || u >= bs) continue;
        if (Math.abs((px - ax) * uz - (pz - az) * ux) < half + COL_R) { bs = u; best = c; }
      }
    }
    return best ? { c: best, at: bs } : null;
  }

  /** Slip thrown down on the floor at (x, z). */
  addPatch(x, z, r, dur = 6) {
    if (this.patches.length >= MAX_PATCH) this.patches.shift();
    this.patches.push({ x, z, y: this.ground.at(x, z), r, t: 0, dur, yaw: Math.random() * 6.28, lift: overBoards(x, z, r) ? 1 : 0.02 }); this.dirty = true;
  }
  /** Standing in slip on the floor? */
  inPatch(x, z) { for (const p of this.patches) if (Math.hypot(x - p.x, z - p.z) < p.r * this._pk(p)) return true; return false; }
  _pk(p) { return 1 - clamp01(p.t - (p.dur - 1)); }
  /** The mill rolling over slip takes it in. Returns how many. */
  eatPatches(x, z, r) { const n = this.patches.length; this.patches = this.patches.filter((p) => Math.hypot(x - p.x, z - p.z) > r + p.r * 0.5); if (this.patches.length !== n) this.dirty = true; return n - this.patches.length; }

  /** A ring over the floor or the water, from r0 to r1 in `dur` (in: r0 > r1). */
  ring(x, z, y, r0, r1, dur, a = 1) { if (this.rings.length >= MAX_RING) this.rings.shift(); this.rings.push({ x, z, y, r: r0, r0, r1, t: 0, dur, a }); }

  /** Throw a gout of slip from (x0, y0, z0) to land at (x1, y1, z1) after `dur`. */
  throwBlob(x0, y0, z0, x1, y1, z1, dur, h = 2.2) { this.blob = { x0, y0, z0, x1, y1, z1, t: 0, dur, h, x: x0, y: y0, z: z0 }; }

  // ------------------------------------------------------------------ the stack, at the end
  /** The next piece of the stack to take in (top first), or null once it is all gone. */
  nextLog() { return this.logs.find((L) => L.state === 'stacked') || null; }
  takeLog(L, x, z) { L.state = 'going'; L.t = 0; L.to = { x, z }; this.dirty = true; }
  /** The stack is gone: the stair's foot is open. */
  stackGone() { this.stackDown = true; if (this.stackShape) this.stackShape.solid = false; for (const L of this.logs) if (L.state === 'stacked') L.state = 'gone'; this.dirty = true; }

  // ------------------------------------------------------------------ per frame
  /** Returns { landed: the blob's landing point this frame, or null }. */
  update(dt) {
    let landed = null;
    for (let i = this.patches.length - 1; i >= 0; i--) { const p = this.patches[i]; p.t += dt; if (p.t > p.dur) this.patches.splice(i, 1); this.dirty = true; }
    for (let i = this.rings.length - 1; i >= 0; i--) { const R = this.rings[i]; R.t += dt; const u = R.t / R.dur; R.r = R.r0 + (R.r1 - R.r0) * u; if (u >= 1) this.rings.splice(i, 1); }
    for (const c of this.lying) if (c.state === 'going') { c.t += dt; if (c.t >= 0.8) c.state = 'gone'; this.dirty = true; }
    if (this.lying.some((c) => c.state === 'gone')) { this.lying = this.lying.filter((c) => c.state !== 'gone'); this.dirty = true; }
    for (const L of this.logs) if (L.state === 'going') { L.t += dt; if (L.t >= 0.45) L.state = 'gone'; this.dirty = true; }
    const B = this.blob;
    if (B) {
      B.t += dt; const u = clamp01(B.t / B.dur);
      B.x = B.x0 + (B.x1 - B.x0) * u; B.z = B.z0 + (B.z1 - B.z0) * u; B.y = B.y0 + (B.y1 - B.y0) * u + B.h * 4 * u * (1 - u);
      this.blobMesh.position.set(B.x, B.y, B.z); this.blobMesh.visible = true; this.blobMesh.rotation.set(u * 5, u * 3, 0);
      if (this.puffs && Math.random() < dt * 20) this.puffs.spawn(B.x, B.y, B.z, 1, 0.15, 0, 0, 0.5);
      if (u >= 1) { landed = { x: B.x1, y: B.y1, z: B.z1 }; this.blob = null; this.blobMesh.visible = false; }
    }
    this._drawRings();
    if (this.dirty || this.out) this._drawAll();
    return landed;
  }

  _put(im, i, x, y, z, yaw, sx = 1, sy = 1, sz = 1, rx = 0) { this._e.set(rx, yaw, 0); this._q.setFromEuler(this._e); this._m.compose(this._v.set(x, y, z), this._q, this._s.set(sx, sy, sz)); im.setMatrixAt(i, this._m); }

  _drawAll() {
    this.dirty = false;
    let i = 0;
    for (const L of this.logs) {
      if (L.state === 'gone') { this.colIM.setMatrixAt(i++, this._z); continue; }
      if (L.state === 'going') {   // drawn off the stack toward the mill, and into it
        const u = clamp01(L.t / 0.45), x = L.x + (L.to.x - L.cx) * u, z = L.z + (L.to.z - L.cz) * u;
        this._put(this.colIM, i++, x, L.y * (1 - u) + (this.floorY + 0.3) * u, z, L.yaw + u * 0.6, 1 - u * 0.6, 1 - u * 0.6, L.len * (1 - u * 0.8));
        continue;
      }
      this._put(this.colIM, i++, L.x, L.y, L.z, L.yaw, 1, 1, L.len);
    }
    for (let k = 0; k < MAX_LYING; k++) {
      const c = this.lying[k];
      if (!c) { this.colIM.setMatrixAt(i++, this._z); continue; }
      if (c.state === 'going') {
        const u = clamp01(c.t / 0.8), m = this.mid(c), x = c.x + (c.to.x - m.x) * u, z = c.z + (c.to.z - m.z) * u;
        this._put(this.colIM, i++, x, c.y - u * 0.25, z, c.yaw + u * 0.3, 1 - u * 0.5, 1 - u * 0.7, c.len * (1 - u * 0.85));
      } else this._put(this.colIM, i++, c.x, c.y, c.z, c.yaw, 1, 1, c.len);
    }
    const O = this.out;
    if (O && O.len > 0.02) this._put(this.colIM, i++, O.x, O.y, O.z, O.yaw, 1, 1, O.len); else this.colIM.setMatrixAt(i++, this._z);
    this.colIM.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < MAX_PATCH; k++) {
      const p = this.patches[k];
      if (!p) { this.patchIM.setMatrixAt(k, this._z); continue; }
      const grow = clamp01(p.t / 0.15), fade = 1 - clamp01((p.t - p.dur + 1.2) / 1.2), r = p.r * grow * (0.4 + 0.6 * fade);
      this._put(this.patchIM, k, p.x, p.y + 0.02 + 0.055 * p.lift, p.z, p.yaw, r, p.lift, r);
    }
    this.patchIM.instanceMatrix.needsUpdate = true;
  }

  _drawRings() {
    if (!this.rings.length && !this._ringsOn) return;
    this._ringsOn = this.rings.length > 0;
    for (let k = 0; k < MAX_RING; k++) {
      const R = this.rings[k];
      if (!R) { this.ringIM.setMatrixAt(k, this._z); continue; }
      const u = R.t / R.dur, a = R.a * (R.r1 > R.r0 ? 1 - u : Math.min(1, u * 3)) * 0.8;
      this._put(this.ringIM, k, R.x, R.y + 0.04, R.z, 0, Math.max(0.05, R.r), 1, Math.max(0.05, R.r));
      this.ringIM.setColorAt(k, this._c.setRGB(a, a * 0.95, a * 0.88));
    }
    this.ringIM.instanceMatrix.needsUpdate = true; this.ringIM.instanceColor.needsUpdate = true;
  }

  /** For the tests. */
  probe() { return { stacked: this.logs.filter((L) => L.state === 'stacked').length, stackSolid: !!(this.stackShape && this.stackShape.solid), lying: this.lying.length, patches: this.patches.length, rings: this.rings.length, blob: !!this.blob }; }
}
