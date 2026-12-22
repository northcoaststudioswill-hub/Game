/**
 * A room as the rest of the game knows it. Rooms stand a kilometre away from the plaza in the same
 * world coordinates, so a person's position alone says which room they are in, and everything that
 * works on positions works indoors. District passes resolve, los, path, inWalkable, rayLimit and
 * randomPoint on to the room a point lies in; a path between inside and outside goes through the
 * door (District._through).
 *
 * Collision is a rectangle of floor with circles and boxes standing on it. The camera may back out
 * through a wall by OUT metres: that wall is then not drawn, like the open side of a stage.
 */
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0), OUT = 1.35;
export const FAR = 1000; // x of every room

export class Space {
  /** def: { id, name, z, x0, x1, z0, z1 (floor to walk on), top (camera ceiling), planes: [[key, nx, ny, nz, d, depth, out]] } in room coordinates */
  constructor(world, def) {
    this.world = world; this.id = def.id; this.name = def.name; this.o = new THREE.Vector3(FAR, 0, def.z);
    this.x0 = FAR + def.x0; this.x1 = FAR + def.x1; this.z0 = def.z + def.z0; this.z1 = def.z + def.z1; this.top = def.top;
    this.camDist = def.camDist || 4;
    // walls: inward normal, distance; depth: how far things on it stick out
    this.planes = def.planes.map(([key, nx, ny, nz, d, depth = 0.5, out = OUT]) => ({ key, out, nx, ny, nz, d: d - nx * FAR - nz * def.z, depth }));
    this.obstacles = []; this.boxes = []; this.nav = [];
  }
  /** A world point from room coordinates. */
  p(x, z, y = 0) { return new THREE.Vector3(this.o.x + x, y, this.o.z + z); }
  round(x, z, r, low = true) { this.obstacles.push({ x: this.o.x + x, z: this.o.z + z, r, bench: low }); }
  box(x0, z0, x1, z1) { this.boxes.push({ x0: this.o.x + x0, z0: this.o.z + z0, x1: this.o.x + x1, z1: this.o.z + z1 }); }
  /** Waypoints, joined wherever one can be seen from another. */
  waypoints(list) {
    this.nav = list.map(([x, z]) => ({ p: this.p(x, z), e: [] }));
    const N = this.nav;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (this.los(N[i].p, N[j].p, 0.26)) { const d = N[i].p.distanceTo(N[j].p); N[i].e.push([j, d]); N[j].e.push([i, d]); }
  }

  ground() { return { y: 0, n: UP }; }
  inWalkable(x, z, pad = 0) { return x > this.x0 + pad && x < this.x1 - pad && z > this.z0 + pad && z < this.z1 - pad; }
  resolve(v, radius = 0.28, ignoreBench = false) {
    for (let it = 0; it < 3; it++) {
      for (const o of this.obstacles) {
        if (ignoreBench && o.bench) continue;
        const dx = v.x - o.x, dz = v.z - o.z, d = Math.hypot(dx, dz), R = o.r + radius;
        if (d < R && d > 1e-6) { v.x = o.x + (dx / d) * R; v.z = o.z + (dz / d) * R; }
      }
      for (const b of this.boxes) {
        const l = v.x - (b.x0 - radius), r = b.x1 + radius - v.x, n = v.z - (b.z0 - radius), f = b.z1 + radius - v.z;
        if (l <= 0 || r <= 0 || n <= 0 || f <= 0) continue;
        // out by the nearest side that is still floor
        const opt = [[l, -l, 0], [r, r, 0], [n, 0, -n], [f, 0, f]].filter(([, x, z]) => this.inWalkable(v.x + x, v.z + z, radius - 0.02)).sort((a, c) => a[0] - c[0])[0];
        if (opt) { v.x += opt[1]; v.z += opt[2]; }
      }
      v.x = Math.max(this.x0 + radius, Math.min(this.x1 - radius, v.x)); v.z = Math.max(this.z0 + radius, Math.min(this.z1 - radius, v.z));
    }
    return v;
  }
  los(a, b, inflate = 0.3) {
    const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
    for (const o of this.obstacles) {
      const t = L2 > 0 ? Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L2)) : 0;
      const d = Math.hypot(a.x + dx * t - o.x, a.z + dz * t - o.z); if (d < o.r + inflate && !(t === 0 && d > o.r + 0.2)) return false; // walking away from it is fine
    }
    for (const q of this.boxes) {
      let t0 = 0, t1 = 1;
      for (const [s, d, lo, hi] of [[a.x, dx, q.x0 - inflate, q.x1 + inflate], [a.z, dz, q.z0 - inflate, q.z1 + inflate]]) {
        if (Math.abs(d) < 1e-9) { if (s <= lo || s >= hi) { t0 = 2; break; } continue; }
        const u = (lo - s) / d, w = (hi - s) / d; t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w));
      }
      if (t0 < t1) return false;
    }
    return true;
  }
  path(a, b) { return this.world._graph(a, b, this); }
  randomPoint(rng) {
    for (let k = 0; k < 40; k++) { const p = new THREE.Vector3(this.x0 + rng.next() * (this.x1 - this.x0), 0, this.z0 + rng.next() * (this.z1 - this.z0)), q = p.clone(); this.resolve(q, 0.4); if (q.distanceTo(p) < 0.01) return p; }
    return this.inner.clone();
  }

  /** The camera: under the ceiling, over the floor, and no further than a step outside a wall. */
  rayLimit(p, dx, dy, dz, max, margin = 0.3) {
    let best = max;
    if (dy < -1e-4) best = Math.min(best, Math.max(0, (p.y - 0.3) / -dy));
    if (dy > 1e-4) best = Math.min(best, Math.max(0, (this.top - p.y) / dy));
    for (const w of this.planes) {
      const v = w.nx * dx + w.ny * dy + w.nz * dz; if (v > -1e-5) continue;
      best = Math.min(best, Math.max(0, (w.nx * p.x + w.ny * p.y + w.nz * p.z + w.d + w.out - margin) / -v));
    }
    return best;
  }
  /** Is this wall between the camera and the room? */
  hides(w, cam, fwd) {
    const s = w.nx * cam.x + w.ny * cam.y + w.nz * cam.z + w.d;
    return s < 0.05 || (s < w.depth && w.nx * fwd.x + w.ny * fwd.y + w.nz * fwd.z > 0.45);
  }
}
export { OUT };
