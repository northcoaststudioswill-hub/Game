// Collision world: analytic colliders (yawed boxes, cylinders, profiled ramps),
// pits in the base ground, and grind rails. Predictable by design: everything is
// a footprint with a height function, so ground, walls, ceilings and camera rays
// all come from the same data.
import * as THREE from 'three';
import { clamp } from './util.js';

const _n = new THREE.Vector3();

export class Collider {
  constructor(o) {
    this.type = o.type || 'box'; // box | ramp | cyl
    this.x = o.x || 0; this.z = o.z || 0;
    this.y0 = o.y0 ?? 0; this.y1 = o.y1 ?? 1;
    this.hx = o.hx || 0.5; this.hz = o.hz || 0.5; this.r = o.r || 0.5;
    this.setYaw(o.yaw || 0);
    this.profile = o.profile || 'linear'; // linear | quarter
    this.tags = o.tags || {};
    this.enabled = true;
    this.ref = o.ref || null;
    this.vel = new THREE.Vector3(); // set by moving platforms
    this.br = this.type === 'cyl' ? this.r : Math.hypot(this.hx, this.hz);
    if (this.type === 'ramp' && this.profile === 'quarter') {
      const d = this.hz * 2, H = this.y1 - this.y0;
      this.R = (d * d + H * H) / (2 * H);
    }
  }
  setYaw(y) { this.yaw = y; this.c = Math.cos(y); this.s = Math.sin(y); }
  toLocal(x, z) { const dx = x - this.x, dz = z - this.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  dirToWorld(lx, lz) { return [lx * this.c + lz * this.s, -lx * this.s + lz * this.c]; }
  inside(lx, lz) { return this.type === 'cyl' ? lx * lx + lz * lz <= this.r * this.r : Math.abs(lx) <= this.hx && Math.abs(lz) <= this.hz; }
  // local-space height (lz already clamped for ramps)
  hLocal(lz) {
    if (this.type !== 'ramp') return this.y1;
    const d = this.hz * 2, H = this.y1 - this.y0;
    const u = clamp((lz + this.hz) / d, 0, 1);
    if (this.profile === 'quarter') {
      const uu = u * d;
      return this.y0 + this.R - Math.sqrt(Math.max(0, this.R * this.R - uu * uu));
    }
    return this.y0 + H * u;
  }
  slopeLocal(lz) { // dh/dlz
    if (this.type !== 'ramp') return 0;
    const d = this.hz * 2;
    if (this.profile === 'quarter') {
      const uu = clamp((lz + this.hz), 0, d);
      return uu / Math.sqrt(Math.max(1e-3, this.R * this.R - uu * uu));
    }
    return (this.y1 - this.y0) / d;
  }
  heightAt(x, z) {
    const [lx, lz] = this.toLocal(x, z);
    if (!this.inside(lx, lz)) return null;
    return this.hLocal(lz);
  }
  normalAt(x, z, out) {
    if (this.type !== 'ramp') return out.set(0, 1, 0);
    const [, lz] = this.toLocal(x, z);
    const k = this.slopeLocal(lz);
    const [wx, wz] = this.dirToWorld(0, -k);
    return out.set(wx, 1, wz).normalize();
  }
  // uphill direction in world space (ramps)
  upDir(out) { const [wx, wz] = this.dirToWorld(0, 1); return out.set(wx, 0, wz); }
}

export class Rail {
  constructor(points, opts = {}) {
    this.points = points.map((p) => p.clone());
    this.loop = !!opts.loop; this.name = opts.name || '';
    if (this.loop) this.points.push(this.points[0].clone());
    this.segs = [];
    let s = 0;
    for (let i = 0; i < this.points.length - 1; i++) {
      const a = this.points[i], b = this.points[i + 1];
      const d = b.clone().sub(a); const len = d.length();
      if (len < 1e-4) continue;
      this.segs.push({ a, b, dir: d.divideScalar(len), len, s0: s });
      s += len;
    }
    this.length = s;
    this.box = new THREE.Box3().setFromPoints(this.points).expandByVector(new THREE.Vector3(1.5, 2.6, 1.5)); // tall: rails are caught from the top of an ollie
    this.enabled = true;
    this.tags = opts.tags || {};
    this.ref = opts.ref || null;
    this.name = opts.name || 'Rail';
  }
  nearest(p, out) {
    let best = Infinity;
    for (const sg of this.segs) {
      const t = clamp(_n.copy(p).sub(sg.a).dot(sg.dir), 0, sg.len);
      const q = _n.copy(sg.dir).multiplyScalar(t).add(sg.a);
      const dx = p.x - q.x, dz = p.z - q.z;
      const d = dx * dx + dz * dz;
      if (d < best) { best = d; out.s = sg.s0 + t; out.point.copy(q); out.seg = sg; out.dy = p.y - q.y; }
    }
    out.dist = Math.sqrt(best);
    return out;
  }
  segAt(s) {
    if (this.loop) s = ((s % this.length) + this.length) % this.length;
    for (const sg of this.segs) if (s <= sg.s0 + sg.len) return sg;
    return this.segs[this.segs.length - 1];
  }
  pointAt(s, out) {
    if (this.loop) s = ((s % this.length) + this.length) % this.length;
    const sg = this.segAt(s);
    return out.copy(sg.dir).multiplyScalar(clamp(s - sg.s0, 0, sg.len)).add(sg.a);
  }
}

export class CollisionWorld {
  constructor() {
    this.colliders = [];
    this.rails = [];
    this.pits = []; // {x0,x1,z0,z1,y}
    this.anchors = []; // goo hooks: points Sticky Moxie can swing from
    this.groundY = 0;
  }
  add(o) { const c = o instanceof Collider ? o : new Collider(o); this.colliders.push(c); return c; }
  remove(c) { const i = this.colliders.indexOf(c); if (i >= 0) this.colliders.splice(i, 1); }
  addRail(points, opts) { const r = new Rail(points, opts); this.rails.push(r); return r; }
  removeRail(r) { const i = this.rails.indexOf(r); if (i >= 0) this.rails.splice(i, 1); }

  baseGround(x, z) {
    for (const p of this.pits) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p.y;
    return this.groundY;
  }

  // Highest walkable surface at (x,z) not above yMax.
  ground(x, z, yMax, out) {
    let best = this.baseGround(x, z), col = null;
    for (const c of this.colliders) {
      if (!c.enabled || c.tags.noGround) continue;
      const dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz > c.br * c.br) continue;
      const h = c.heightAt(x, z);
      if (h !== null && h <= yMax && h > best) { best = h; col = c; }
    }
    out.y = best; out.col = col;
    if (col) col.normalAt(x, z, out.normal); else out.normal.set(0, 1, 0);
    return out;
  }

  // Push a vertical capsule (feet at p) out of walls. Returns number of contacts and fills info.
  collide(p, vel, radius, height, stepH, info) {
    info.hits = 0; info.normal.set(0, 0, 0); info.col = null; info.ceiling = false; info.ceilCol = null; info.top = 0; info.ramp = null;
    for (let iter = 0; iter < 2; iter++) {
      for (const c of this.colliders) {
        if (!c.enabled || c.tags.ghost) continue;
        const dx0 = p.x - c.x, dz0 = p.z - c.z, rr = c.br + radius;
        if (dx0 * dx0 + dz0 * dz0 > rr * rr) continue;
        if (c.y0 >= p.y + height) continue;
        let lx, lz;
        if (c.type === 'cyl') { lx = dx0; lz = dz0; } else[lx, lz] = c.toLocal(p.x, p.z);
        // closest point in footprint
        let cx, cz;
        if (c.type === 'cyl') {
          const d = Math.hypot(lx, lz);
          if (d > c.r) { cx = lx / d * c.r; cz = lz / d * c.r; } else { cx = lx; cz = lz; }
        } else { cx = clamp(lx, -c.hx, c.hx); cz = clamp(lz, -c.hz, c.hz); }
        // back-to-back ramps (a spine): the backs meet, so neither back face is a wall
        if (c.type === 'ramp' && c.tags.openBack && lz > c.hz) continue;
        // riding a quarter (or in vert air off one): the deck built behind its coping isn't a wall. The
        // body's radius reaches past the lip before the wheels do, and catching the deck's edge there
        // stopped Kip halfway up a true quarter and popped him out below the coping.
        const q = info.onRamp;
        if (q && c !== q && c.type !== 'ramp' && c.y1 <= q.y1 + 0.2 && c.y1 >= q.y1 - 0.6) {
          let wx = cx, wz = cz;
          if (c.type !== 'cyl') { const [ax, az] = c.dirToWorld(cx, cz); wx = ax; wz = az; }
          const [, qz] = q.toLocal(c.x + wx, c.z + wz);
          if (qz >= q.hz - 0.05) continue;
        }
        const top = c.hLocal(cz);
        if (top <= p.y + stepH) continue;
        let ddx = lx - cx, ddz = lz - cz;
        let d2 = ddx * ddx + ddz * ddz;
        if (d2 > radius * radius) continue;
        // ceiling: a surface whose underside is above our feet and we are under it
        if (c.y0 > p.y + stepH && d2 < 1e-6 && !c.tags.noCeil) {
          if (vel.y > 0) vel.y = 0;
          p.y = Math.min(p.y, c.y0 - height);
          info.ceiling = true; info.ceilCol = c;
          continue;
        }
        // inside a ramp's footprint and under its surface: ride up onto it (fast entries
        // into quarter pipes) or, if it's too tall here, slide back out the low side.
        // Never resolve through the tall back face.
        if (c.type === 'ramp' && d2 < 1e-6) {
          if (top - p.y < 1.2) {
            p.y = top;
            c.normalAt(p.x, p.z, _n);
            const vn = vel.x * _n.x + vel.y * _n.y + vel.z * _n.z;
            if (vn < 0) { const sp = Math.hypot(vel.x, vel.y, vel.z); vel.x -= _n.x * vn; vel.y -= _n.y * vn; vel.z -= _n.z * vn; const k = sp / (Math.hypot(vel.x, vel.y, vel.z) || 1); vel.x *= k; vel.y *= k; vel.z *= k; }
            info.ramp = c;
            continue;
          }
          // nearest of the low end and the two sides (never the back)
          const low = lz + c.hz, left = c.hx + lx, right = c.hx - lx;
          const m = Math.min(low, left, right);
          const push = m + radius;
          const [wx, wz] = m === low ? c.dirToWorld(0, -1) : m === left ? c.dirToWorld(-1, 0) : c.dirToWorld(1, 0);
          p.x += wx * push; p.z += wz * push;
          const vn = vel.x * wx + vel.z * wz;
          if (vn < 0) { vel.x -= wx * vn; vel.z -= wz * vn; info.impact = -vn; }
          info.hits++; info.normal.set(wx, 0, wz); info.col = c; info.top = top;
          continue;
        }
        // centre already over a solid's top while falling, just below its lip: settle onto
        // it rather than being shoved a metre sideways (read as a teleport)
        if (d2 < 1e-6 && vel.y <= 0.5 && top - p.y < 0.7) {
          p.y = top; if (vel.y < 0) vel.y = 0; info.top = top;
          continue;
        }
        let nx, nz, push;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2); nx = ddx / d; nz = ddz / d; push = radius - d;
        } else if (c.type === 'cyl') {
          const d = Math.hypot(lx, lz) || 1e-4; nx = lx / d; nz = lz / d; push = c.r - d + radius;
        } else {
          const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz);
          if (px < pz) { nx = Math.sign(lx) || 1; nz = 0; push = px + radius; } else { nx = 0; nz = Math.sign(lz) || 1; push = pz + radius; }
        }
        let wx = nx, wz = nz;
        if (c.type !== 'cyl') [wx, wz] = c.dirToWorld(nx, nz);
        p.x += wx * push; p.z += wz * push;
        const vn = vel.x * wx + vel.z * wz;
        if (vn < 0) { vel.x -= wx * vn; vel.z -= wz * vn; info.impact = -vn; }
        info.hits++; info.normal.set(wx, 0, wz); info.col = c; info.top = top;
      }
    }
    return info.hits;
  }

  // Ray against colliders that block the camera. Returns hit distance or maxD.
  raycast(o, d, maxD, skipSmall = true) {
    let best = maxD;
    for (const c of this.colliders) {
      if (!c.enabled || c.tags.noCam) continue;
      if (skipSmall && c.br < 1.2 && c.y1 - c.y0 < 2) continue;
      // transform ray into local space
      const ox = o.x - c.x, oz = o.z - c.z;
      let lox, loz, ldx, ldz;
      if (c.type === 'cyl') { lox = ox; loz = oz; ldx = d.x; ldz = d.z; }
      else {
        lox = ox * c.c - oz * c.s; loz = ox * c.s + oz * c.c;
        ldx = d.x * c.c - d.z * c.s; ldz = d.x * c.s + d.z * c.c;
      }
      const hx = c.type === 'cyl' ? c.r : c.hx, hz = c.type === 'cyl' ? c.r : c.hz;
      const top = c.type === 'ramp' ? (c.y0 + c.y1) * 0.5 : c.y1;
      let tmin = 0, tmax = best;
      const slab = (o1, d1, lo, hi) => {
        if (Math.abs(d1) < 1e-8) return o1 >= lo && o1 <= hi;
        let t1 = (lo - o1) / d1, t2 = (hi - o1) / d1;
        if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        return tmin <= tmax;
      };
      if (!slab(lox, ldx, -hx, hx)) continue;
      if (!slab(loz, ldz, -hz, hz)) continue;
      if (!slab(o.y, d.y, c.y0, top)) continue;
      if (tmin > 0 && tmin < best) best = tmin;
    }
    return best;
  }

  // aim (optional, horizontal unit-ish vector): where the player is heading/steering.
  // With parallel rails in reach, the one the player is moving towards wins over a
  // marginally closer one they're leaving behind.
  nearestRail(p, maxDist, out, filter, aim = null) {
    let best = null, bestScore = Infinity;
    const tmp = { point: new THREE.Vector3(), s: 0, dist: 0, seg: null, dy: 0 };
    for (const r of this.rails) {
      if (!r.enabled) continue;
      if (!r.box.containsPoint(p)) continue;
      if (filter && !filter(r)) continue;
      r.nearest(p, tmp);
      if (tmp.dist >= maxDist) continue;
      let score = tmp.dist;
      if (aim) {
        const dx = tmp.point.x - p.x, dz = tmp.point.z - p.z, h = Math.hypot(dx, dz);
        if (h > 0.08) score -= 0.4 * (dx * aim.x + dz * aim.z) / h * Math.min(1, h / 0.4);
        // and a rail running along the line of travel beats one crossing it
        const sd = tmp.seg.dir, sh = Math.hypot(sd.x, sd.z);
        if (sh > 0.2) score -= 0.35 * Math.abs(sd.x * aim.x + sd.z * aim.z) / sh;
      }
      if (score < bestScore) {
        bestScore = score; best = r; out.dist = tmp.dist; out.s = tmp.s; out.point.copy(tmp.point); out.seg = tmp.seg; out.dy = tmp.dy; out.rail = r;
      }
    }
    return best;
  }
}

export function makeGroundInfo() { return { y: 0, col: null, normal: new THREE.Vector3(0, 1, 0) }; }
export function makeHitInfo() { return { hits: 0, normal: new THREE.Vector3(), col: null, ceiling: false, ceilCol: null, top: 0, impact: 0 }; }
