// Footpaths: finds a way on foot from one place to another round tables, fences, crates and walls (A* over a half-metre
// grid, worked out only where it's needed). Residents used to steer round buildings only, and got stuck on everything smaller.
const CELL = 0.5, KEEP = 45, MAXN = 3000, STEP = 90; // at most STEP squares looked at in a frame, so a long way round never causes a hitch
const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

export class Paths {
  constructor(world, loc = 'world') { this.world = world; this.loc = loc; this.seen = new Map(); this.age = 0; this.queue = []; }
  update(dt) { this.age += dt; if (this.age > KEEP) { this.age = 0; this.seen.clear(); } // things get built, moved and parked: look again now and then
    const job = this.queue[0]; if (job) { const r = job.it.next(); if (r.done) { this.queue.shift(); job.done(r.value); } } }
  /** Work a route out over the next few frames, then call back with it (or null). */
  ask(ax, az, bx, bz, done) { this.queue.push({ it: this.search(ax, az, bx, bz), done }); }
  key(i, j) { return (i + 4096) * 8192 + j + 4096; }
  /** Height you'd stand at in a cell, or null if you can't (or shouldn't: nobody strolls over the fountain or along a bench). */
  cell(i, j) {
    const k = this.key(i, j); let v = this.seen.get(k); if (v !== undefined) return v;
    if (this.loc !== 'world') { const x = i * CELL, z = j * CELL, C = this.world.col, q = this.q || (this.q = { x: 0, z: 0 }); q.x = x; q.z = z; v = C.resolve(q, 0.27, 0, 1.6, this.loc) || C.topAt(x, z, 0.9, this.loc) > 0.3 ? null : 0; this.seen.set(k, v); return v; }
    const W = this.world, x = i * CELL, z = j * CELL, h = W.height(x, z), y = Math.max(h, W.col.topAt(x, z, Math.max(h, 0) + 0.9, 'world'));
    const q = this.q || (this.q = { x: 0, z: 0 }); q.x = x; q.z = z;
    v = y < 0.15 || (h > 0.2 && y - h > 0.45 && !this.deck(x, z)) || W.col.resolve(q, 0.36, y, 1.6, 'world') ? null : y; this.seen.set(k, v); return v;
  }
  /** On a long walkway (the pier, where it runs out over the sand): that's ground, not furniture. */
  deck(x, z) { return this.world.col.near(x, z, 1, 'world', this.near1 || (this.near1 = [])).some((c) => c.walkable && c.type !== 'circle' && Math.max(c.hx, c.hz) >= 8 && Math.min(c.hx, c.hz) >= 1.2 && Math.abs((x - c.x) * c.cos - (z - c.z) * c.sin) <= c.hx && Math.abs((x - c.x) * c.sin + (z - c.z) * c.cos) <= c.hz); }
  /** Straight there, nothing in the way? */
  clear(ax, az, bx, bz) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4); let py = null;
    for (let i = 0; i <= n; i++) { const y = this.cell(Math.round((ax + (bx - ax) * i / n) / CELL), Math.round((az + (bz - az) * i / n) / CELL)); if (y === null || (py !== null && Math.abs(y - py) > 0.7)) return false; py = y; }
    return true;
  }
  /** Corner points from a to b ([x, z] each, b last), or null if there's no way through. */
  find(ax, az, bx, bz) { const it = this.search(ax, az, bx, bz); for (;;) { const r = it.next(); if (r.done) return r.value; } }
  * search(ax, az, bx, bz) {
    if (this.clear(ax, az, bx, bz)) return [[bx, bz]];
    const near = (x, z) => { const i = Math.round(x / CELL), j = Math.round(z / CELL); if (this.cell(i, j) !== null) return [i, j]; let best = null, bd = 9; for (let r = 1; r <= 4; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r || this.cell(i + a, j + b) === null) continue; const d = Math.hypot(a, b); if (d < bd) { bd = d; best = [i + a, j + b]; } } return best; };
    const s = near(ax, az), t = near(bx, bz); if (!s || !t) return null;
    const open = [], came = new Map(), cost = new Map(), done = new Set(), H = (i, j) => Math.hypot(i - t[0], j - t[1]) * 1.25;
    const push = (e) => { let c = open.length; open.push(e); while (c > 0) { const p = (c - 1) >> 1; if (open[p][0] <= open[c][0]) break; [open[p], open[c]] = [open[c], open[p]]; c = p; } };
    const pop = () => { const r = open[0], l = open.pop(); if (open.length) { open[0] = l; let c = 0; for (;;) { const a = c * 2 + 1, b = a + 1; let m = c; if (a < open.length && open[a][0] < open[m][0]) m = a; if (b < open.length && open[b][0] < open[m][0]) m = b; if (m === c) break; [open[m], open[c]] = [open[c], open[m]]; c = m; } } return r; };
    const sk = this.key(s[0], s[1]), tk = this.key(t[0], t[1]); cost.set(sk, 0); push([H(...s), s[0], s[1]]); let n = 0, found = sk === tk;
    while (open.length && !found && n++ < MAXN) {
      if (n % STEP === 0) yield;
      const [, i, j] = pop(), k = this.key(i, j); if (done.has(k)) continue; done.add(k); if (k === tk) { found = true; break; }
      const y = this.cell(i, j), g = cost.get(k);
      for (const [di, dj, w] of DIRS) {
        const a = i + di, b = j + dj, kk = this.key(a, b); if (done.has(kk)) continue; const y2 = this.cell(a, b); if (y2 === null || Math.abs(y2 - y) > 0.55) continue;
        if (di && dj && (this.cell(i + di, j) === null || this.cell(i, j + dj) === null)) continue; // no squeezing through corners
        const c = g + w; if (c < (cost.get(kk) ?? 1e9)) { cost.set(kk, c); came.set(kk, [i, j, k]); push([c + H(a, b), a, b]); }
      }
    }
    if (!found) return null;
    const pts = [[t[0] * CELL, t[1] * CELL]]; let k = tk; while (came.has(k)) { const [i, j, p] = came.get(k); pts.push([i * CELL, j * CELL]); k = p; } pts.reverse();
    // pull the string tight: keep only the corners
    const out = []; let i = 0; while (i < pts.length - 1) { let m = i + 1; for (let q = Math.min(pts.length - 1, i + 40); q > m; q -= 2) if (this.clear(pts[i][0], pts[i][1], pts[q][0], pts[q][1])) { m = q; break; } out.push(pts[m]); i = m; }
    if (!out.length) out.push(pts[0]); if (Math.hypot(out[out.length - 1][0] - bx, out[out.length - 1][1] - bz) < 0.8) out[out.length - 1] = [bx, bz]; else out.push([bx, bz]);
    return out;
  }
}
