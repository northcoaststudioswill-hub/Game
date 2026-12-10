// Lightweight collision world: oriented boxes + circles in XZ with vertical extents, hashed on a grid.
// Used by players, NPCs, wildlife, vehicles and the camera.
const CELL = 16;
export class CollisionWorld {
  constructor() { this.grid = new Map(); this.all = []; this.locBase = { world: null }; }
  key(i, j) { return i * 73856093 ^ j * 19349663; }
  add(c) {
    c.loc = c.loc || 'world';
    if (c.type === 'box') { c.cos = Math.cos(c.rot || 0); c.sin = Math.sin(c.rot || 0); c.br = Math.hypot(c.hx, c.hz); } else c.br = c.r;
    c.y0 = c.y0 ?? -50; c.y1 = c.y1 ?? 50; c.enabled = c.enabled !== false;
    const i0 = Math.floor((c.x - c.br) / CELL), i1 = Math.floor((c.x + c.br) / CELL), j0 = Math.floor((c.z - c.br) / CELL), j1 = Math.floor((c.z + c.br) / CELL);
    c.cells = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = this.key(i, j); if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); c.cells.push(k); }
    this.all.push(c); this.version = (this.version || 0) + 1; return c;
  }
  remove(c) { for (const k of c.cells || []) { const a = this.grid.get(k); if (a) { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } } const i = this.all.indexOf(c); if (i >= 0) this.all.splice(i, 1); this.version = (this.version || 0) + 1; }
  near(x, z, r, loc, out = []) {
    out.length = 0; const seen = new Set();
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = this.grid.get(this.key(i, j)); if (a) for (const c of a) if (c.enabled && c.loc === loc && !seen.has(c)) { seen.add(c); out.push(c); } }
    return out;
  }
  /** Push a circle out of solid colliders. y = feet height; h = body height. Returns true if hit. */
  resolve(p, radius, y, h, loc, ignore) {
    let hit = false; const list = this.near(p.x, p.z, radius + 8, loc, this._tmp || (this._tmp = []));
    for (const c of list) {
      if (c === ignore || c.ghost) continue;
      if (y + 0.3 >= c.y1 || y + h <= c.y0) continue; // standing on top / passing under
      if (c.type === 'circle') {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + radius;
        if (d < m && d > 1e-6) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; hit = true; }
      } else {
        // into box space
        const dx = p.x - c.x, dz = p.z - c.z;
        const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
        const cx = Math.max(-c.hx, Math.min(c.hx, lx)), cz = Math.max(-c.hz, Math.min(c.hz, lz));
        let ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez);
        if (d < radius) {
          let nx, nz, push;
          if (d > 1e-6) { nx = ex / d; nz = ez / d; push = radius - d; }
          else { // inside: shortest exit axis
            const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz);
            if (px < pz) { nx = Math.sign(lx) || 1; nz = 0; push = px + radius; } else { nx = 0; nz = Math.sign(lz) || 1; push = pz + radius; }
          }
          const wx = nx * c.cos + nz * c.sin, wz = -nx * c.sin + nz * c.cos;
          p.x += wx * push; p.z += wz * push; hit = true;
        }
      }
    }
    return hit;
  }
  /** Highest walkable top under (x,z) that is not above y + step. */
  topAt(x, z, y, loc, step = 0.6) {
    let best = -Infinity; const list = this.near(x, z, 1, loc, this._tmp2 || (this._tmp2 = []));
    for (const c of list) {
      if (!c.walkable) continue;
      let top = c.y1;
      if (c.type === 'circle') { if (Math.hypot(x - c.x, z - c.z) > c.r) continue; }
      else { const dx = x - c.x, dz = z - c.z; const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos; if (Math.abs(lx) > c.hx || Math.abs(lz) > c.hz) continue; if (c.ramp) top = c.ramp.lo + Math.max(0, Math.min(1, (lz + c.hz) / c.ramp.len)) * (c.ramp.hi - c.ramp.lo); }
      if (top > y + step) continue;
      if (top > best) best = top;
    }
    return best;
  }
  /** Segment (a→b, 3D) against boxes/circles; returns fraction [0,1] of first hit. Used for camera collision. */
  raycast(ax, ay, az, bx, by, bz, loc, pad = 0.25) {
    let tMin = 1; const mx = (ax + bx) / 2, mz = (az + bz) / 2, r = Math.hypot(bx - ax, bz - az) / 2 + 2;
    for (const c of this.near(mx, mz, r, loc, this._tmp3 || (this._tmp3 = []))) {
      if (c.noCam) continue;
      const steps = 12;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps; if (t >= tMin) break;
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t;
        if (y < c.y0 - pad || y > c.y1 + pad) continue;
        let inside;
        if (c.type === 'circle') inside = Math.hypot(x - c.x, z - c.z) < c.r + pad;
        else { const dx = x - c.x, dz = z - c.z; const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos; inside = Math.abs(lx) < c.hx + pad && Math.abs(lz) < c.hz + pad; }
        if (inside) { tMin = Math.max(0, t - 1 / steps); break; }
      }
    }
    return tMin;
  }
}
