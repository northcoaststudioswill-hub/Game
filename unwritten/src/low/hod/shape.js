// What he can stand on, bump into and hold of the Hod, while it walks, leans and shakes: shapes for physics/colliders.js that
// ask the thing itself where it is (its matrix), instead of being boxes put where it was.

import * as THREE from 'three';
import { Shape, CylinderShape } from '../../physics/colliders.js';
import { BODY, LOAD } from './plan.js';

const FAR = 9, _p = new THREE.Vector3(), _d = new THREE.Vector3();

/** A thing with a matrix: a point of the world in its space, and the height of its surface over a place in the plan. */
export class Frame {
  constructor() { this.m = new THREE.Matrix4(); this.i = new THREE.Matrix4(); this.l = new THREE.Vector3(); this.px = NaN; this.pz = NaN; this.y = 0; this.rev = 0; this.was = -1; }
  set(m) { this.m.copy(m); this.i.copy(m).invert(); this.rev++; }
  local(x, y, z, out = _p) { return out.set(x, y, z).applyMatrix4(this.i); }
  /** The top of it over (x, z): its height in the world; this.l is that point in its own space. */
  over(x, z, top) {
    if (x === this.px && z === this.pz && this.was === this.rev) return this.y;
    const e = this.m.elements, l = this.l, c = e[5] || 1; let y = e[13] + top(0, 0) * c;
    for (let k = 0; k < 4; k++) { this.local(x, y, z, l); const d = (top(l.x, l.z) - l.y) * (1 / c); y += d; if (Math.abs(d) < 1e-4) break; }
    this.local(x, y, z, l); this.px = x; this.pz = z; this.was = this.rev; this.y = y; return y;
  }
  /** A direction of its own, in the world's plan: into s.gx, s.gz. */
  aim(s, x, z) { _d.set(x, 0, z).transformDirection(this.m); const l = Math.hypot(_d.x, _d.z) || 1; s.gx = _d.x / l; s.gz = _d.z / l; }
}

/** Its back. Stood on; not a wall. */
export class Back extends Shape {
  constructor(hill, frame) { super({ solid: false, climbable: false, tag: 'hod' }); this.h = hill; this.f = new Frame(); this.src = frame; this.top_ = (x, z) => hill.back(x, z); this.yMax = 1e9; this.br = 10; }
  sync(m) { this.f.set(m); const e = m.elements; this.x = e[12]; this.z = e[14]; this.y1 = e[13] + BODY.y1; }
  sd(x, z) { this.f.over(x, z, this.top_); const l = this.f.l; return Math.hypot(l.x, l.z) - this.h.edge(Math.atan2(l.x, l.z)); }
  top(x, z) { return this.f.over(x, z, this.top_); }
  /** For the camera: is the point in the rock of it? */
  hits(x, y, z, r) { const l = this.f.local(x, y, z); if (l.y < BODY.y0 - 0.4 - r || l.y > BODY.y1 + 0.35 + r) return false; const a = Math.atan2(l.x, l.z); return Math.hypot(l.x, l.z) < this.h.r(a, Math.min(BODY.y1 - 0.01, Math.max(BODY.y0, l.y))) + r; }
}
/** Its flanks: a wall, wherever they come as low as he is. `who.y`: his feet. */
export class Flank extends Shape {
  constructor(hill, who) { super({ walkable: false, climbable: false, tag: 'hod' }); this.h = hill; this.who = who; this.f = new Frame(); this.y0 = -1e9; this.yMax = 1e9; this.br = 10; }
  sync(m) { this.f.set(m); const e = m.elements; this.x = e[12]; this.z = e[14]; }
  sd(x, z) {
    const l = this.f.local(x, this.who.y + 1.5, z), lo = l.y; if (lo > BODY.y1 + 0.7 || lo < BODY.y0 - 0.1) return FAR;
    const a = Math.atan2(l.x, l.z), y = Math.min(BODY.y1 - 0.01, Math.max(BODY.y0 + 0.02, lo)); this.f.aim(this, l.x, l.z); return Math.max(-0.14, Math.hypot(l.x, l.z) - this.h.r(a, y));      // (never far in: come down on him, it shoves him out over a few frames, not in one)
  }
  hits() { return false; }
}
/** The bed on its back: a block to go round, to get up on, and to stand on; wherever it has got to. */
export class Slab extends Shape {
  constructor() { super({ tag: 'hod' }); this.f = new Frame(); this.h = LOAD.y1 - LOAD.y0; this.top_ = () => this.h; this.br = 5.2; this.yMax = 0; }
  sync(m) { this.f.set(m); const e = m.elements; this.x = e[12]; this.z = e[14]; this.y0 = e[13] - 1.2; this.yMax = e[13] + this.h + 1.6; }
  sd(x, z) {
    this.f.over(x, z, this.top_); const l = this.f.l, qx = Math.abs(l.x) - LOAD.hx, qz = Math.abs(l.z) - LOAD.hz;
    if (qx > 0 && qz > 0) { const d = Math.hypot(qx, qz); this.f.aim(this, Math.sign(l.x) * qx, Math.sign(l.z) * qz); return d; }
    if (qx > qz) { this.f.aim(this, Math.sign(l.x) || 1, 0); return qx; } this.f.aim(this, 0, Math.sign(l.z) || 1); return qz;
  }
  top(x, z) { return this.f.over(x, z, this.top_); }
  hits(x, y, z, r) { const l = this.f.local(x, y, z); return l.y > -r && l.y < this.h + r && Math.abs(l.x) < LOAD.hx + r && Math.abs(l.z) < LOAD.hz + r; }
}
/** A foot, a knee, the head: a post that is moved. */
export function post(r) { const s = new CylinderShape({ x: 0, z: 0, r, y0: -1e4, y1: -1e4, walkable: false, climbable: false, blocksCamera: false, tag: 'hod' }); s.put = (x, y0, y1, z) => { s.x = x; s.z = z; s.y0 = y0; s.y1 = s.yMax = y1; }; return s; }
