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
  /** Move a dynamic collider (vehicles) without bumping the static version counter. */
  move(c, x, z, rot, y0, y1) {
    c.x = x; c.z = z; if (rot !== undefined) { c.rot = rot; c.cos = Math.cos(rot); c.sin = Math.sin(rot); }
    if (y0 !== undefined) { c.y0 = y0; c.y1 = y1; }
    const i0 = Math.floor((x - c.br) / CELL), i1 = Math.floor((x + c.br) / CELL), j0 = Math.floor((z - c.br) / CELL), j1 = Math.floor((z + c.br) / CELL);
    const id = i0 + ',' + i1 + ',' + j0 + ',' + j1; if (id === c.cellId) return; c.cellId = id;
    for (const k of c.cells || []) { const a = this.grid.get(k); if (a) { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } }
    c.cells = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = this.key(i, j); if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); c.cells.push(k); }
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
  /** If the straight line a→b runs through a building-sized solid, a corner waypoint to walk around it (else null). */
  detour(ax, az, bx, bz, loc, pad = 0.9) {
    const len = Math.hypot(bx - ax, bz - az); if (len < 0.5) return null;
    let best = null, bt = 1, bp = pad;
    for (const c0 of this.near((ax + bx) / 2, (az + bz) / 2, len / 2 + 12, loc, this._tmp4 || (this._tmp4 = []))) {
      // big boxes (buildings) and, with a tighter margin, small solid things too: stalls, benches, tables, trees
      if (c0.walkable || c0.ghost || c0.vehicle || (c0.type !== 'box' && c0.type !== 'circle')) continue;
      const small = c0.br < 2.2;
      if (c0.y1 - c0.y0 < (small ? 0.8 : 1.5) || c0.br < 0.3 || (c0.type === 'circle' && c0.r > 6)) continue;
      const c = c0.type === 'circle' ? (c0._db || (c0._db = { x: c0.x, z: c0.z, hx: c0.r, hz: c0.r, cos: 1, sin: 0 })) : c0, pd = small ? 0.42 : pad;
      if (c0.type === 'circle') { c.x = c0.x; c.z = c0.z; }
      // the destination sits in this thing's margin (a shop window, a seat at a table): don't route round it, walk up to it
      if (this.inBox(bx, bz, c, pd)) continue;
      const t = this.segBox(ax, az, bx, bz, c, pd);
      if (t !== null && t < bt) { bt = t; best = c; bp = pd; }
    }
    if (!best) return null;
    pad = bp;
    const c = best, ex = c.hx + pad + 0.35, ez = c.hz + pad + 0.35;
    let pick = null, pd = Infinity;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const lx = sx * ex, lz = sz * ez, x = c.x + lx * c.cos + lz * c.sin, z = c.z - lx * c.sin + lz * c.cos;
      if (Math.hypot(x - ax, z - az) < 0.6) continue; // already standing on it: go on to the next one round
      if (this.segBox(ax, az, x, z, c, pad) !== null) continue; // can't see that corner directly
      const d = Math.hypot(x - ax, z - az) + Math.hypot(bx - x, bz - z);
      if (d < pd) { pd = d; pick = { x, z }; }
    }
    if (!pick) { // inside the padding: head straight out to the nearest corner
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const lx = sx * ex, lz = sz * ez, x = c.x + lx * c.cos + lz * c.sin, z = c.z - lx * c.sin + lz * c.cos, d = Math.hypot(x - ax, z - az); if (d < pd) { pd = d; pick = { x, z }; } }
    }
    return pick;
  }
  inBox(x, z, c, pad) { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * c.cos - dz * c.sin) < c.hx + pad && Math.abs(dx * c.sin + dz * c.cos) < c.hz + pad; }
  /** Entry fraction of segment a→b into box c grown by pad, or null. */
  segBox(ax, az, bx, bz, c, pad) {
    const tl = (x, z) => { const dx = x - c.x, dz = z - c.z; return [dx * c.cos - dz * c.sin, dx * c.sin + dz * c.cos]; };
    const [x0, z0] = tl(ax, az), [x1, z1] = tl(bx, bz), hx = c.hx + pad, hz = c.hz + pad;
    let t0 = 0, t1 = 1;
    for (const [p, d, h] of [[x0, x1 - x0, hx], [z0, z1 - z0, hz]]) {
      if (Math.abs(d) < 1e-9) { if (p < -h || p > h) return null; continue; }
      let ta = (-h - p) / d, tb = (h - p) / d; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return null;
    }
    return t0 < 1e-3 && (Math.abs(x0) < hx && Math.abs(z0) < hz) ? 0 : t0;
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
  /** Underside of the lowest awning or porch roof over (x,z) above height y (Infinity in the open). */
  coverAt(x, z, y, loc, pad = 0.3) {
    let low = Infinity;
    for (const c of this.near(x, z, 1, loc, this._tmp5 || (this._tmp5 = []))) if (c.cover && c.y0 > y && c.y0 < low && (c.type === 'circle' ? Math.hypot(x - c.x, z - c.z) < c.r + pad : this.inBox(x, z, c, pad))) low = c.y0;
    return low;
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
