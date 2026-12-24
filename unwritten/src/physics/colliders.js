// Simplified collision world, fully independent of render geometry.
// A terrain height function plus a flat list of plan-view shapes with vertical
// extents: boxes (optionally ramps / stairs), cylinders and ring walls.
// Everything the game needs is answered from here: ground height, wall
// push-out, ledge queries, and camera sweeps.
//
// The shapes are found through a uniform grid over the plan (built lazily, again whenever the list of shapes
// changes), so a query only looks at the shapes near it, in the same order as the list, and answers exactly
// what a scan of every shape would. A shape that moves after it was indexed (its x, z or br set) is from then
// on looked at by every query, with the few too big or too far out to grid. Change a shape's extent only
// through x, z and br (not hx, hz or r alone).

import { clamp } from '../core/math.js';

const BIG = 1e9;
const CELL = 4;                 // grid cell, metres
const GRID_MAX_BR = 40;         // a shape wider than this is looked at by every query instead of gridded
const GRID_FAR = 1e5;           // and so is one out past here (moved out of the way, say)
const MARGIN = 1.0;             // resolve: how far he may be pushed before the nearby set is looked for again

export class Shape {
  constructor(o) {
    this._x = 0; this._z = 0; this._br = 0; this._cw = null; this._i = -1; this._always = false;
    this.y0 = o.y0 ?? -BIG; this.y1 = o.y1 ?? 0;
    this.walkable = o.walkable !== false;       // can stand on top
    this.climbable = o.climbable !== false && this.walkable;
    this.solid = o.solid !== false;             // blocks movement
    this.blocksCamera = o.blocksCamera !== false;
    this.tag = o.tag || '';
    this.gx = 0; this.gz = 0;
  }
  top() { return this.y1; }
  // where it is in plan: setting any of these after it is indexed tells its world it has moved
  get x() { return this._x; }
  set x(v) { this._x = v; if (this._cw) this._cw._moved(this); }
  get z() { return this._z; }
  set z(v) { this._z = v; if (this._cw) this._cw._moved(this); }
  get br() { return this._br; }
  set br(v) { this._br = v; if (this._cw) this._cw._moved(this); }
}

const FADES = /^(low-)?(town|kiln)/;                         // (the Drowned Town's and the kiln's materials: low/sites/town/mats.js, kiln/build.js)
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
  constructor() {
    this.shapes = []; this.terrain = () => 0; this.domes = []; this.bounds = null;
    // the grid (see _index): cell lists of shape indices, ascending, in one array
    this._n = -1; this._first = null; this._last = null; this._indexed = [];
    this._gx = 0; this._gz = 0; this._nx = 0; this._nz = 0; this._inv = 1 / CELL;
    this._off = new Int32Array(1); this._ids = new Int32Array(0);
    this._always = [];                          // shapes every query looks at (too big, too far out, or moved)
    this._mark = new Uint32Array(0); this._stamp = 0; this._cand = new Int32Array(256);
  }

  setTerrain(fn) { this.terrain = fn; }
  add(shape) { this.shapes.push(shape); return shape; }
  addBox(o) { return this.add(new BoxShape(o)); }
  addCylinder(o) { return this.add(new CylinderShape(o)); }
  addRing(o) { return this.add(new RingShape(o)); }
  /** Interior ceiling for the camera: ellipsoidal dome over (x,z) with floor yBase. */
  addDome(o) { this.domes.push(o); }
  /** The grid is rebuilt on its own when shapes are added or taken out; call this after changing the list some other way. */
  invalidate() { this._n = -1; }

  // ---- the grid
  /** Rebuilt whenever the list changes (its length, or its first or last shape). */
  _check() {
    const S = this.shapes, n = S.length;
    if (n !== this._n || S[0] !== this._first || S[n - 1] !== this._last) this._index();
  }
  _index() {
    const S = this.shapes, n = S.length;
    for (const s of this._indexed) s._cw = null;
    this._indexed = S.slice(); this._n = n; this._first = S[0]; this._last = S[n - 1];
    this._always.length = 0;
    if (this._mark.length < n) this._mark = new Uint32Array(Math.max(64, n * 2));
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const s = S[i]; s._cw = this; s._i = i;
      const r = s._br, far = !(Math.abs(s._x) < GRID_FAR && Math.abs(s._z) < GRID_FAR);
      s._always = far || !(r <= GRID_MAX_BR);
      if (s._always) { this._always.push(s); continue; }
      if (s._x - r < x0) x0 = s._x - r; if (s._x + r > x1) x1 = s._x + r;
      if (s._z - r < z0) z0 = s._z - r; if (s._z + r > z1) z1 = s._z + r;
    }
    if (!(x1 >= x0)) { x0 = x1 = z0 = z1 = 0; }
    let cell = CELL;
    while (((x1 - x0) / cell + 2) * ((z1 - z0) / cell + 2) > 65536) cell *= 2;
    const inv = this._inv = 1 / cell;
    this._gx = x0 - 0.5; this._gz = z0 - 0.5;
    const nx = this._nx = Math.floor((x1 - this._gx) * inv) + 2, nz = this._nz = Math.floor((z1 - this._gz) * inv) + 2;
    const off = this._off = new Int32Array(nx * nz + 1);
    const pass = (fill) => {
      for (let i = 0; i < n; i++) {
        const s = S[i]; if (s._always) continue;
        const r = s._br + 0.01;                 // a hair over, so rounding never leaves a touching point out
        const ia = Math.floor((s._x - r - this._gx) * inv), ib = Math.floor((s._x + r - this._gx) * inv);
        const ja = Math.floor((s._z - r - this._gz) * inv), jb = Math.floor((s._z + r - this._gz) * inv);
        for (let j = ja; j <= jb; j++) for (let k = ia; k <= ib; k++) { const c = j * nx + k; if (fill) fill[off[c] + this._fillN[c]++] = i; else off[c + 1]++; }
      }
    };
    pass(null);
    for (let c = 0; c < nx * nz; c++) off[c + 1] += off[c];
    this._ids = new Int32Array(off[nx * nz]); this._fillN = new Int32Array(nx * nz);
    pass(this._ids);
    this._fillN = null;
  }
  /** A shape moved after it was indexed: from now on every query looks at it (its old cells stay, harmlessly). */
  _moved(s) { if (!s._always && this._indexed[s._i] === s) { s._always = true; this._always.push(s); } }
  /** The cell holding (x, z), or -1 when it is off the grid. */
  _cell(x, z) {
    const i = Math.floor((x - this._gx) * this._inv), j = Math.floor((z - this._gz) * this._inv);
    return i < 0 || j < 0 || i >= this._nx || j >= this._nz ? -1 : j * this._nx + i;
  }
  /** Every shape that could reach within r of (x, z), once each, in list order: their indices, in this._cand. */
  _gather(x, z, r) {
    const inv = this._inv, nx = this._nx, off = this._off, ids = this._ids;
    if (++this._stamp >= 0xffffffff) { this._mark.fill(0); this._stamp = 1; }
    const st = this._stamp, mark = this._mark;
    const ia = Math.max(0, Math.floor((x - r - this._gx) * inv)), ib = Math.min(nx - 1, Math.floor((x + r - this._gx) * inv));
    const ja = Math.max(0, Math.floor((z - r - this._gz) * inv)), jb = Math.min(this._nz - 1, Math.floor((z + r - this._gz) * inv));
    let cand = this._cand, m = 0;
    const room = this.shapes.length;
    if (cand.length < room) cand = this._cand = new Int32Array(Math.max(256, room * 2));
    for (let j = ja; j <= jb; j++) for (let k = ia; k <= ib; k++) {
      const c = j * nx + k;
      for (let q = off[c], e = off[c + 1]; q < e; q++) { const i = ids[q]; if (mark[i] !== st) { mark[i] = st; cand[m++] = i; } }
    }
    for (const s of this._always) { const i = s._i; if (mark[i] !== st) { mark[i] = st; cand[m++] = i; } }
    // in list order, as a scan of them all would meet them
    if (m < 48) { for (let a = 1; a < m; a++) { const v = cand[a]; let b = a - 1; while (b >= 0 && cand[b] > v) { cand[b + 1] = cand[b]; b--; } cand[b + 1] = v; } }
    else cand.subarray(0, m).sort();
    return m;
  }

  /** Highest standable surface at (x,z) not above yMax. `foot` asks for decorative detail (individual stair treads). */
  groundHeight(x, z, yMax = BIG, foot = false) {
    let h = this.terrain(x, z);
    this._check();
    const S = this.shapes, c = this._cell(x, z);
    // (the highest of them, so neither order nor a shape met twice matters here)
    if (c >= 0) {
      const ids = this._ids;
      for (let q = this._off[c], e = this._off[c + 1]; q < e; q++) {
        const s = S[ids[q]];
        if (!s.walkable) continue;
        const dx = x - s.x, dz = z - s.z;
        if (dx * dx + dz * dz > s.br * s.br) continue;
        if (s.sd(x, z) > 0) continue;
        const t = s.top(x, z, foot);
        if (t > h && t <= yMax) h = t;
      }
    }
    for (const s of this._always) {
      if (!s.walkable) continue;
      const dx = x - s.x, dz = z - s.z;
      if (dx * dx + dz * dz > s.br * s.br) continue;
      if (s.sd(x, z) > 0) continue;
      const t = s.top(x, z, foot);
      if (t > h && t <= yMax) h = t;
    }
    return h;
  }

  /** One wall's push on the capsule (resolve's inner step): true when it pushed. */
  _push(s, pos, radius, height, stepUp) {
    if (!s.solid) return false;
    const dx = pos.x - s.x, dz = pos.z - s.z, rr = s.br + radius;
    if (dx * dx + dz * dz > rr * rr) return false;
    if (s.y0 >= pos.y + height) return false;
    if (s.yMax <= pos.y + (s.walkable ? stepUp : 0.05)) return false;   // what cannot be stood on cannot be stepped onto (movement part)
    const d = s.sd(pos.x, pos.z);
    if (d >= radius) return false;
    const gx = s.gx, gz = s.gz;
    if (s.walkable && s.top(pos.x - gx * Math.max(d, 0), pos.z - gz * Math.max(d, 0)) <= pos.y + stepUp) return false;
    const push = radius - d;
    pos.x += gx * push; pos.z += gz * push;
    this.hitX = gx; this.hitZ = gz;
    return true;
  }

  /** Pushes a vertical capsule out of walls. Returns true when something was hit; hit normal in this.hitX/hitZ. */
  resolve(pos, radius, height, stepUp) {
    let hit = false;
    this._check();
    const S = this.shapes;
    for (let iter = 0; iter < 3; iter++) {
      let any = false;
      // only the shapes near where he is: while a push keeps him within MARGIN of here, nothing else can reach
      // him; once one takes him further, the rest of the list is looked at in full, in order, as before
      const cx = pos.x, cz = pos.z, m = this._gather(cx, cz, radius + MARGIN), cand = this._cand;
      for (let k = 0; k < m; k++) {
        if (!this._push(S[cand[k]], pos, radius, height, stepUp)) continue;
        hit = any = true;
        if (Math.abs(pos.x - cx) > MARGIN || Math.abs(pos.z - cz) > MARGIN) {
          for (let i = cand[k] + 1; i < S.length; i++) if (this._push(S[i], pos, radius, height, stepUp)) hit = any = true;
          break;
        }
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
    this._check();
    const S = this.shapes;
    for (const reach of [0.25, 0.5]) {
      const px = pos.x + fx * (radius + reach), pz = pos.z + fz * (radius + reach);
      const m = this._gather(px, pz, 0), cand = this._cand;   // (groundHeight, called below, does not touch it)
      for (let k = 0; k < m; k++) {
        const s = S[cand[k]];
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
  blocked(x, y, z, r, all = false) {
    if (y < this.terrain(x, z) + r) return true;
    this._check();
    const S = this.shapes, inv = this._inv, nx = this._nx, off = this._off, ids = this._ids;
    // (any one will do, so neither order nor a shape met twice matters)
    const ia = Math.max(0, Math.floor((x - r - this._gx) * inv)), ib = Math.min(nx - 1, Math.floor((x + r - this._gx) * inv));
    const ja = Math.max(0, Math.floor((z - r - this._gz) * inv)), jb = Math.min(this._nz - 1, Math.floor((z + r - this._gz) * inv));
    for (let j = ja; j <= jb; j++) for (let k = ia; k <= ib; k++) {
      const c = j * nx + k;
      for (let q = off[c], e = off[c + 1]; q < e; q++) if (this._blocks(S[ids[q]], x, y, z, r, all)) return true;
    }
    for (const s of this._always) if (this._blocks(s, x, y, z, r, all)) return true;
    return false;
  }
  _blocks(s, x, y, z, r, all) {
    if (s.hits) return s.hits(x, y, z, r);                    // (something that moves and leans: it knows its own shape. low/hod/shape.js)
    // (a flight's treads stand up to a whole step over the line its ground is: the camera keeps over them)
    if (all && !s.blocksCamera && FADES.test(s.tag)) return false;
    if (!s.blocksCamera && !all && !(s.steps && s.yEnd !== null)) return false;
    const dx = x - s.x, dz = z - s.z, rr = s.br + r;
    if (dx * dx + dz * dz > rr * rr) return false;
    if (y < s.y0 - r) return false;
    if (s.sd(x, z) >= r) return false;
    if (!s.blocksCamera && !all) return y < s.top(x, z) + Math.abs(s.y1 - s.yEnd) / s.steps + 0.12 && y > s.top(x, z) - 1;
    if (y > s.top(x, z) + r) return false;
    return true;
  }

  /** The first thing at all on the way from a to b (those the camera goes through as well, but for the places whose walls
   *  thin away before it of themselves), as a fraction of it; 1: nothing.
   *  Looked for from `skip` metres on. */
  firstBetween(ax, ay, az, bx, by, bz, r, skip = 0.5) {
    const len = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil((len - skip) / 0.16);
    for (let i = 0; i <= n; i++) { const t = Math.min(1, (skip + i * 0.16) / len); if (this.blocked(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, r, true)) return t; }
    return 1;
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
