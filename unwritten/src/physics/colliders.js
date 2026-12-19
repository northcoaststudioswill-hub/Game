// Simplified collision world, fully independent of render geometry.
// A terrain height function plus a flat list of plan-view shapes with vertical
// extents: boxes (optionally ramps / stairs), cylinders and ring walls.
// Everything the game needs is answered from here: ground height, wall
// push-out, ledge queries, and camera sweeps.

import { clamp } from '../core/math.js';

const BIG = 1e9;

class Shape {
  constructor(o) {
    this.y0 = o.y0 ?? -BIG; this.y1 = o.y1 ?? 0;
    this.walkable = o.walkable !== false;       // can stand on top
    this.climbable = o.climbable !== false && this.walkable;
    this.solid = o.solid !== false;             // blocks movement
    this.blocksCamera = o.blocksCamera !== false;
    this.tag = o.tag || '';
    this.gx = 0; this.gz = 0;
  }
  top() { return this.y1; }
}

export class BoxShape extends Shape {
  /** o: x,z,hx,hz,yaw,y0,y1 [,yEnd: top height at local +z for ramps] [,steps: n for stairs] */
  constructor(o) {
    super(o);
    this.x = o.x; this.z = o.z; this.hx = o.hx; this.hz = o.hz;
    this.c = Math.cos(o.yaw || 0); this.s = Math.sin(o.yaw || 0);
    this.yEnd = o.yEnd ?? null; this.steps = o.steps || 0;
    this.br = Math.hypot(o.hx, o.hz);
    this.yMax = Math.max(this.y1, this.yEnd ?? -BIG);
  }
  sd(x, z) {
    const dx = x - this.x, dz = z - this.z;
    const lx = dx * this.c - dz * this.s, lz = dx * this.s + dz * this.c;
    const qx = Math.abs(lx) - this.hx, qz = Math.abs(lz) - this.hz;
    let d, nx, nz;
    if (qx > 0 && qz > 0) { d = Math.hypot(qx, qz); nx = Math.sign(lx) * qx / d; nz = Math.sign(lz) * qz / d; }
    else if (qx > qz) { d = qx; nx = Math.sign(lx) || 1; nz = 0; }
    else { d = qz; nx = 0; nz = Math.sign(lz) || 1; }
    this.gx = nx * this.c + nz * this.s; this.gz = -nx * this.s + nz * this.c;
    return d;
  }
  top(x, z, foot) {
    if (this.yEnd === null) return this.y1;
    const dx = x - this.x, dz = z - this.z;
    let t = clamp(((dx * this.s + dz * this.c) + this.hz) / (2 * this.hz), 0, 1);
    if (this.steps && foot) t = Math.min(1, (Math.floor(t * this.steps) + 1) / this.steps);
    return this.y1 + (this.yEnd - this.y1) * t;
  }
}

export class CylinderShape extends Shape {
  constructor(o) { super(o); this.x = o.x; this.z = o.z; this.r = o.r; this.br = o.r; this.yMax = this.y1; }
  sd(x, z) {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz) || 1e-6;
    this.gx = dx / d; this.gz = dz / d;
    return d - this.r;
  }
}

/** Annular wall with a door gap (the awakening chamber inside its butte). */
export class RingShape extends Shape {
  constructor(o) {
    super(o); this.x = o.x; this.z = o.z; this.rIn = o.rIn; this.rOut = o.rOut;
    this.gapAngle = o.gapAngle ?? 0; this.gapHalf = o.gapHalf ?? 0;   // angle measured as atan2(dx, dz)
    this.br = o.rOut; this.yMax = this.y1; this.walkable = false; this.climbable = false;
  }
  sd(x, z) {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz) || 1e-6;
    if (this.gapHalf > 0) {
      let a = Math.atan2(dx, dz) - this.gapAngle;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) * d < this.gapHalf && d > this.rIn - 1.5) return BIG;
    }
    const a = this.rIn - d, b = d - this.rOut;
    if (b > a) { this.gx = dx / d; this.gz = dz / d; return b; }
    this.gx = -dx / d; this.gz = -dz / d; return a;
  }
}

export class CollisionWorld {
  constructor() { this.shapes = []; this.terrain = () => 0; this.domes = []; this.bounds = null; }

  setTerrain(fn) { this.terrain = fn; }
  add(shape) { this.shapes.push(shape); return shape; }
  addBox(o) { return this.add(new BoxShape(o)); }
  addCylinder(o) { return this.add(new CylinderShape(o)); }
  addRing(o) { return this.add(new RingShape(o)); }
  /** Interior ceiling for the camera: ellipsoidal dome over (x,z) with floor yBase. */
  addDome(o) { this.domes.push(o); }

  /** Highest standable surface at (x,z) not above yMax. `foot` asks for decorative detail (individual stair treads). */
  groundHeight(x, z, yMax = BIG, foot = false) {
    let h = this.terrain(x, z);
    for (const s of this.shapes) {
      if (!s.walkable) continue;
      const dx = x - s.x, dz = z - s.z;
      if (dx * dx + dz * dz > s.br * s.br) continue;
      if (s.sd(x, z) > 0) continue;
      const t = s.top(x, z, foot);
      if (t > h && t <= yMax) h = t;
    }
    return h;
  }

  /** Pushes a vertical capsule out of walls. Returns true when something was hit; hit normal in this.hitX/hitZ. */
  resolve(pos, radius, height, stepUp) {
    let hit = false;
    for (let iter = 0; iter < 3; iter++) {
      let any = false;
      for (const s of this.shapes) {
        if (!s.solid) continue;
        const dx = pos.x - s.x, dz = pos.z - s.z, rr = s.br + radius;
        if (dx * dx + dz * dz > rr * rr) continue;
        if (s.y0 >= pos.y + height) continue;
        if (s.yMax <= pos.y + (s.walkable ? stepUp : 0.05)) continue;   // what cannot be stood on cannot be stepped onto
        const d = s.sd(pos.x, pos.z);
        if (d >= radius) continue;
        const gx = s.gx, gz = s.gz;
        if (s.walkable && s.top(pos.x - gx * Math.max(d, 0), pos.z - gz * Math.max(d, 0)) <= pos.y + stepUp) continue;
        const push = radius - d;
        pos.x += gx * push; pos.z += gz * push;
        this.hitX = gx; this.hitZ = gz; hit = any = true;
      }
      if (!any) break;
    }
    if (this.bounds) this.bounds(pos, radius);
    return hit;
  }

  /** Terrain too steep to walk up: cancel the uphill part of a move from (ox, oz). Cliffs then need no colliders. */
  limitSlope(pos, ox, oz) {
    const k = this.slopeLimit; if (!k) return false;
    const T = this.terrain, h = T(pos.x, pos.z);
    if (pos.y > h + 0.5) return false;
    const e = 0.3, gx = (T(pos.x + e, pos.z) - T(pos.x - e, pos.z)) / (2 * e), gz = (T(pos.x, pos.z + e) - T(pos.x, pos.z - e)) / (2 * e);
    const g = Math.hypot(gx, gz); if (g < k) return false;
    const nx = gx / g, nz = gz / g, d = (pos.x - ox) * nx + (pos.z - oz) * nz;
    if (d <= 0) return false;
    pos.x -= nx * d; pos.z -= nz * d; this.hitX = -nx; this.hitZ = -nz;
    return true;
  }

  /** Looks for a climbable top in front of the character. Returns {top, x, z, nx, nz} or null. */
  findLedge(pos, fx, fz, radius, minH, maxH) {
    let best = null, bestD = BIG;
    for (const reach of [0.25, 0.5]) {
      const px = pos.x + fx * (radius + reach), pz = pos.z + fz * (radius + reach);
      for (const s of this.shapes) {
        if (!s.climbable) continue;
        const dx = px - s.x, dz = pz - s.z;
        if (dx * dx + dz * dz > s.br * s.br) continue;
        if (s.sd(px, pz) > 0) continue;
        const top = s.top(px, pz), h = top - pos.y;
        if (h < minH || h > maxH) continue;
        const d0 = s.sd(pos.x, pos.z);
        if (d0 < -0.1 || d0 > radius + 0.7) continue;
        const nx = s.gx, nz = s.gz;
        if (nx * fx + nz * fz > -0.35) continue;                 // must roughly face the wall
        // the top must be free: nothing else standing on it right at the edge
        const ex = pos.x - nx * (d0 + 0.3), ez = pos.z - nz * (d0 + 0.3);
        if (this.groundHeight(ex, ez, top + 2.0) > top + 0.3) continue;
        if (d0 < bestD) { bestD = d0; best = { top, x: pos.x - nx * d0, z: pos.z - nz * d0, nx, nz }; }
      }
      if (best) break;
    }
    return best;
  }

  /** True if a sphere at p intersects anything (camera probe). */
  blocked(x, y, z, r) {
    if (y < this.terrain(x, z) + r) return true;
    for (const s of this.shapes) {
      if (!s.blocksCamera) continue;
      const dx = x - s.x, dz = z - s.z, rr = s.br + r;
      if (dx * dx + dz * dz > rr * rr) continue;
      if (y < s.y0 - r) continue;
      if (s.sd(x, z) >= r) continue;
      if (y > s.top(x, z) + r) continue;
      return true;
    }
    return false;
  }

  /** Sweeps a sphere from a to b; returns the furthest free fraction of the segment. */
  cameraCast(ax, ay, az, bx, by, bz, r) {
    // interior ceilings: if the start is under a dome, stay inside it
    let dome = null;
    for (const d of this.domes) { if (Math.hypot(ax - d.x, az - d.z) < d.r && ay < d.yBase + d.h) dome = d; }
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const steps = Math.max(2, Math.ceil(len / 0.2));
    let lastFree = 0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t;
      let hit = this.blocked(x, y, z, r);
      if (!hit && dome) {
        const dx = (x - dome.x) / (dome.r - r), dz = (z - dome.z) / (dome.r - r), dy = Math.max(0, y - dome.yBase) / (dome.h - r);
        if (dx * dx + dz * dz + dy * dy > 1) hit = !dome.exit || !dome.exit(x, y, z);
      }
      if (hit) {
        // refine between lastFree and t
        let lo = lastFree, hi = t;
        for (let k = 0; k < 4; k++) {
          const m = (lo + hi) / 2;
          const mx = ax + (bx - ax) * m, my = ay + (by - ay) * m, mz = az + (bz - az) * m;
          if (this.blocked(mx, my, mz, r)) hi = m; else lo = m;
        }
        return lo;
      }
      lastFree = t;
    }
    return 1;
  }
}
