/* WORLD: solid things, asked quickly. No THREE, no page, no garbage: the player, the crowd, the camera and a witness's eyes all
   ask here, and so do Node tests. Solids are upright boxes that may be turned about the y axis. */
export const STEP_UP = 0.38;
export class Solids {
  constructor(list = []) { this.n = 0; this.d = new Float64Array(9 * Math.max(16, list.length + 32)); this.open = []; this.id = []; this.off = []; this.walk = []; for (const s of list) this.add(s); }
  /* { id, at: [x, y of the underside, z], size: [w, h, d], yaw, open: can be seen and shot through, walk: false if nobody may stand on it } */
  add(s) {
    const i = this.n++; if (i * 9 + 9 > this.d.length) { const g = new Float64Array(this.d.length * 2); g.set(this.d); this.d = g; } const o = i * 9, y = s.yaw || 0, h = Math.hypot(s.size[0], s.size[2]) / 2;
    this.d[o] = s.at[0]; this.d[o + 1] = s.at[1]; this.d[o + 2] = s.at[2]; this.d[o + 3] = s.size[0] / 2; this.d[o + 4] = s.at[1] + s.size[1]; this.d[o + 5] = s.size[2] / 2; this.d[o + 6] = Math.cos(y); this.d[o + 7] = Math.sin(y); this.d[o + 8] = h;
    this.open[i] = !!s.open; this.id[i] = s.id; this.off[i] = false; this.walk[i] = s.walk !== false; return i;
  }
  /* a door opens, a barrel is gone */
  set(id, solid) { for (let i = 0; i < this.n; i++) if (this.id[i] === id) this.off[i] = !solid; }
  /* highest top at or below y, or -Infinity */
  top(x, z, y) { let best = -Infinity; const d = this.d; for (let i = 0; i < this.n; i++) { if (this.off[i] || !this.walk[i]) continue; const o = i * 9, t = d[o + 4]; if (t > y || t <= best) continue; const dx = x - d[o], dz = z - d[o + 2]; if (Math.abs(dx) > d[o + 8] || Math.abs(dz) > d[o + 8]) continue; const c = d[o + 6], s = d[o + 7]; if (Math.abs(dx * c - dz * s) <= d[o + 3] && Math.abs(dx * s + dz * c) <= d[o + 5]) best = t; } return best; }
  /* push an upright cylinder b { x, y, z, r, h } out of everything it stands in. True if it touched */
  push(b, step = STEP_UP) {
    let hit = false; const d = this.d;
    for (let i = 0; i < this.n; i++) {
      if (this.off[i]) continue; const o = i * 9; if (d[o + 4] <= b.y + step || d[o + 1] >= b.y + b.h) continue; const dx = b.x - d[o], dz = b.z - d[o + 2], R = d[o + 8] + b.r; if (dx > R || dx < -R || dz > R || dz < -R) continue;
      const c = d[o + 6], s = d[o + 7], lx = dx * c - dz * s, lz = dx * s + dz * c, hx = d[o + 3], hz = d[o + 5], cx = Math.max(-hx, Math.min(hx, lx)), cz = Math.max(-hz, Math.min(hz, lz)); let px = lx - cx, pz = lz - cz, q = px * px + pz * pz; if (q >= (b.r - 1e-7) * (b.r - 1e-7)) continue;
      if (q > 1e-12) { q = Math.sqrt(q); const k = (b.r - q) / q; px *= k; pz *= k; } else { const ex = hx - Math.abs(lx), ez = hz - Math.abs(lz); if (ex < ez) { px = (ex + b.r) * (lx < 0 ? -1 : 1); pz = 0; } else { pz = (ez + b.r) * (lz < 0 ? -1 : 1); px = 0; } }
      b.x += px * c + pz * s; b.z += -px * s + pz * c; hit = true;
    } return hit;
  }
  /* distance along a line to the first solid, or max. sight: ignore what can be seen through. this.hit is its number, or -1 */
  ray(ox, oy, oz, dx, dy, dz, max, sight = false) {
    let best = max; this.hit = -1; const d = this.d;
    for (let i = 0; i < this.n; i++) {
      if (this.off[i] || (sight && this.open[i])) continue; const o = i * 9, c = d[o + 6], s = d[o + 7], ax = ox - d[o], az = oz - d[o + 2]; let lo = 0, hi = best;
      const lx = ax * c - az * s, lz = ax * s + az * c, vx = dx * c - dz * s, vz = dx * s + dz * c;
      if (Math.abs(vx) < 1e-9) { if (Math.abs(lx) > d[o + 3]) continue; } else { const a = (-d[o + 3] - lx) / vx, b = (d[o + 3] - lx) / vx; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (lo > hi) continue; }
      if (Math.abs(vz) < 1e-9) { if (Math.abs(lz) > d[o + 5]) continue; } else { const a = (-d[o + 5] - lz) / vz, b = (d[o + 5] - lz) / vz; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (lo > hi) continue; }
      if (Math.abs(dy) < 1e-9) { if (oy < d[o + 1] || oy > d[o + 4]) continue; } else { const a = (d[o + 1] - oy) / dy, b = (d[o + 4] - oy) / dy; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (lo > hi) continue; }
      if (lo < best) { best = lo; this.hit = i; }
    } return best;
  }
  /* can a and b see each other? */
  sees(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.sqrt(dx * dx + dy * dy + dz * dz); return l < 1e-6 || this.ray(ax, ay, az, dx / l, dy / l, dz / l, l, true) >= l - 1e-6; }
}
