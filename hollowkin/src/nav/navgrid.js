// Navigation derived directly from the density field.
// A node exists in a 1-unit cell when there is a floor surface inside it with enough
// clearance for a Hollowkin body. Excavation re-derives only nodes inside the changed AABB,
// so newly dug passages become navigable immediately and sealed ones stop being so.
import { WORLD } from '../config.js';

const DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

class Heap {
  constructor() { this.items = []; this.prio = []; }
  get size() { return this.items.length; }
  push(it, p) {
    const a = this.items, b = this.prio; a.push(it); b.push(p);
    let i = a.length - 1;
    while (i > 0) { const pa = (i - 1) >> 1; if (b[pa] <= p) break; a[i] = a[pa]; b[i] = b[pa]; i = pa; }
    a[i] = it; b[i] = p;
  }
  pop() {
    const a = this.items, b = this.prio; const top = a[0];
    const lastI = a.pop(), lastP = b.pop();
    if (a.length) {
      let i = 0; const n = a.length;
      while (true) {
        let l = 2 * i + 1, r = l + 1, m = i, mp = lastP;
        if (l < n && b[l] < mp) { m = l; mp = b[l]; }
        if (r < n && b[r] < mp) { m = r; mp = b[r]; }
        if (m === i) break;
        a[i] = a[m]; b[i] = b[m]; i = m;
      }
      a[i] = lastI; b[i] = lastP;
    }
    return top;
  }
}

export class NavGrid {
  constructor(field) {
    this.field = field;
    this.W = WORLD.SX; this.H = WORLD.SY; this.D = WORLD.SZ;
    this.h = new Float32Array(this.W * this.H * this.D).fill(NaN);
    this.g = new Float32Array(this.h.length);
    this.parent = new Int32Array(this.h.length);
    this.stamp = new Uint32Array(this.h.length);
    this.closed = new Uint32Array(this.h.length);
    this.gen = 1;
    this.stats = { updates: 0, nodesUpdated: 0, paths: 0, expansions: 0, failed: 0 };
    this.version = 0;
  }
  id(x, y, z) { return x + this.W * (y + this.H * z); }
  xyz(id) { const x = id % this.W, t = (id - x) / this.W, y = t % this.H, z = (t - y) / this.H; return [x, y, z]; }
  pos(id) { const [x, y, z] = this.xyz(id); return { x: x + 0.5, y: this.h[id], z: z + 0.5 }; }
  walkable(id) { return id >= 0 && !Number.isNaN(this.h[id]); }

  computeNode(x, y, z) {
    const f = this.field, cx = x + 0.5, cz = z + 0.5;
    let prevSolid = f.sample(cx, y + 1.0, cz) > 0;
    if (prevSolid) return NaN;
    for (let yy = y + 0.875; yy >= y - 0.001; yy -= 0.125) {
      const s = f.sample(cx, yy, cz) > 0;
      if (s) {
        // refine
        let a = yy, b = yy + 0.125;
        for (let it = 0; it < 5; it++) { const m = (a + b) / 2; if (f.sample(cx, m, cz) > 0) a = m; else b = m; }
        const hh = (a + b) / 2;
        if (!this.clear(cx, hh, cz)) return NaN;
        const gr = f.gradient(cx, hh, cz);
        if (-gr.y < 0.3) return NaN;                       // too steep to stand on
        return hh;
      }
    }
    return NaN;
  }
  // Geometric clearance test (sign samples, independent of SDF accuracy): a body ~0.8 wide, ~1.0 tall.
  clear(cx, hh, cz) {
    const f = this.field;
    if (f.sample(cx, hh + 0.55, cz) > -0.3) return false;
    if (f.sample(cx, hh + 1.0, cz) > 0) return false;
    let blocked = 0;
    if (f.sample(cx + 0.38, hh + 0.6, cz) > 0) blocked++;
    if (f.sample(cx - 0.38, hh + 0.6, cz) > 0) blocked++;
    if (f.sample(cx, hh + 0.6, cz + 0.38) > 0) blocked++;
    if (f.sample(cx, hh + 0.6, cz - 0.38) > 0) blocked++;
    return blocked <= 1;
  }
  build() {
    for (let z = 0; z < this.D; z++) for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++)
      this.h[this.id(x, y, z)] = this.computeNode(x, y, z);
    this.version++;
  }
  // Re-derive nodes in a world-space AABB (called after terrain modification).
  update(aabb) {
    const x0 = Math.max(0, Math.floor(aabb.x0 - 1.5)), x1 = Math.min(this.W - 1, Math.floor(aabb.x1 + 1.5));
    const y0 = Math.max(0, Math.floor(aabb.y0 - 2)), y1 = Math.min(this.H - 1, Math.floor(aabb.y1 + 1.5));
    const z0 = Math.max(0, Math.floor(aabb.z0 - 1.5)), z1 = Math.min(this.D - 1, Math.floor(aabb.z1 + 1.5));
    let n = 0;
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { this.h[this.id(x, y, z)] = this.computeNode(x, y, z); n++; }
    this.stats.updates++; this.stats.nodesUpdated += n; this.version++;
  }

  // Nearest walkable node to a world point (searching a small neighbourhood).
  nearest(px, py, pz, radius = 2) {
    const bx = Math.floor(px), by = Math.floor(py), bz = Math.floor(pz);
    let best = -1, bd = 1e9;
    for (let dz = -radius; dz <= radius; dz++) for (let dy = -radius - 1; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const x = bx + dx, y = by + dy, z = bz + dz;
      if (x < 0 || y < 0 || z < 0 || x >= this.W || y >= this.H || z >= this.D) continue;
      const id = this.id(x, y, z); const hh = this.h[id];
      if (Number.isNaN(hh)) continue;
      const d = Math.hypot(x + 0.5 - px, (hh - py) * 1.5, z + 0.5 - pz);
      if (d < bd) { bd = d; best = id; }
    }
    return best;
  }

  // Enumerate traversable neighbours of node id. cb(nid, cost)
  neighbors(id, cb) {
    const [x, y, z] = this.xyz(id); const h0 = this.h[id];
    const f = this.field;
    for (let d = 0; d < 8; d++) {
      const nx = x + DIRS[d][0], nz = z + DIRS[d][1];
      if (nx < 0 || nz < 0 || nx >= this.W || nz >= this.D) continue;
      const diag = d >= 4;
      let bestId = -1, bestDh = 1e9;
      for (let dy = -2; dy <= 1; dy++) {
        const ny = y + dy; if (ny < 0 || ny >= this.H) continue;
        const nid = this.id(nx, ny, nz); const hh = this.h[nid];
        if (Number.isNaN(hh)) continue;
        const dh = hh - h0;
        const maxUp = diag ? 1.35 : 1.15; // six-limbed climbers manage steep steps
        // symmetric: never step down a ledge you couldn't climb back up (no one-way traps)
        if (dh > maxUp || dh < -maxUp) continue;
        if (Math.abs(dh) < Math.abs(bestDh)) { bestDh = dh; bestId = nid; }
      }
      if (bestId < 0) continue;
      if (diag) { // no corner cutting
        if (!this.columnNear(x + DIRS[d][0], y, z, h0) || !this.columnNear(x, y, z + DIRS[d][1], h0)) continue;
      }
      const mx = x + 0.5 + DIRS[d][0] * 0.5, mz = z + 0.5 + DIRS[d][1] * 0.5;
      const my = Math.max(h0, h0 + bestDh) + 0.6;
      if (f.sample(mx, my, mz) > -0.2 || f.sample(mx, my + 0.35, mz) > 0) continue;
      const cost = (diag ? 1.414 : 1) + Math.abs(bestDh) * 0.6 + (bestDh > 0.4 ? 0.4 : 0);
      cb(bestId, cost);
    }
  }
  columnNear(x, y, z, h0) {
    if (x < 0 || z < 0 || x >= this.W || z >= this.D) return false;
    for (let dy = -1; dy <= 1; dy++) {
      const ny = y + dy; if (ny < 0 || ny >= this.H) continue;
      const hh = this.h[this.id(x, ny, z)];
      if (!Number.isNaN(hh) && Math.abs(hh - h0) < 1.0) return true;
    }
    return false;
  }

  // A* between world points. Returns array of {x,y,z} or null.
  findPath(from, to, maxExpand = 40000) {
    const s = this.nearest(from.x, from.y, from.z, 2), t = this.nearest(to.x, to.y, to.z, 2);
    if (s < 0 || t < 0) { this.stats.failed++; return null; }
    const conn = this.connectivity(s, t);
    if (conn === 0) { this.stats.failed++; this.stats.rejected = (this.stats.rejected || 0) + 1; return null; }
    if (conn === 1) maxExpand = Math.min(maxExpand, 6000); // labels are stale: try, but cheaply
    return this.pathBetween(s, t, maxExpand);
  }
  pathBetween(s, t, maxExpand = 40000) {
    this.stats.paths++;
    if (s === t) return [this.pos(s)];
    const gen = ++this.gen;
    const [tx, ty, tz] = this.xyz(t);
    const heap = new Heap();
    this.g[s] = 0; this.stamp[s] = gen; this.parent[s] = -1;
    heap.push(s, 0);
    let exp = 0;
    while (heap.size) {
      const cur = heap.pop();
      if (this.closed[cur] === gen) continue;
      this.closed[cur] = gen;
      if (cur === t) return this.reconstruct(t);
      if (++exp > maxExpand) break;
      const gc = this.g[cur];
      this.neighbors(cur, (nid, cost) => {
        if (this.closed[nid] === gen) return;
        const ng = gc + cost;
        if (this.stamp[nid] !== gen || ng < this.g[nid]) {
          this.stamp[nid] = gen; this.g[nid] = ng; this.parent[nid] = cur;
          const [x, y, z] = this.xyz(nid);
          heap.push(nid, ng + Math.hypot(x - tx, (y - ty) * 0.8, z - tz) * 1.05);
        }
      });
    }
    this.stats.expansions += exp; this.stats.failed++;
    return null;
  }
  // Undirected connected components of the walk graph (union-find), relabelled lazily and at most
  // every 300 ms while terrain is changing. Used only to reject searches that cannot succeed:
  // nodes created since the last labelling are "unknown" and never cause a rejection.
  labelComponents() {
    const N = this.h.length;
    if (!this.comp) this.comp = new Int32Array(N);
    const par = this.comp; par.fill(-1);
    const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
    for (let i = 0; i < N; i++) if (!Number.isNaN(this.h[i])) par[i] = i;
    for (let i = 0; i < N; i++) if (par[i] >= 0) this.neighbors(i, (j) => { const a = find(i), b = find(j); if (a !== b) par[a] = b; });
    for (let i = 0; i < N; i++) if (par[i] >= 0) par[i] = find(i);
    this.compVersion = this.version; this.compT = performance.now();
    this.stats.labels = (this.stats.labels || 0) + 1;
  }
  // 2 = same component, 0 = certainly disconnected, 1 = unknown (labels stale while terrain changes)
  connectivity(s, t) {
    if (this.compVersion !== this.version && (!this.comp || performance.now() - this.compT > 150)) this.labelComponents();
    const a = this.comp[s], b = this.comp[t];
    if (a < 0 || b < 0) return 1;
    if (a === b) return 2;
    return this.compVersion === this.version ? 0 : 1;
  }
  mayConnect(s, t) { return this.connectivity(s, t) !== 0; }
  reconstruct(t) {
    const out = []; let c = t;
    while (c >= 0) { out.push(this.pos(c)); c = this.parent[c]; }
    out.reverse();
    return out;
  }
  // Dijkstra flood from a point until predicate(nodeId, pos) is true. Returns {path, id} or null.
  search(from, predicate, maxExpand = 12000) {
    const s = this.nearest(from.x, from.y, from.z, 2);
    if (s < 0) return null;
    const gen = ++this.gen;
    const heap = new Heap();
    this.g[s] = 0; this.stamp[s] = gen; this.parent[s] = -1; heap.push(s, 0);
    let exp = 0;
    while (heap.size) {
      const cur = heap.pop();
      if (this.closed[cur] === gen) continue;
      this.closed[cur] = gen;
      if (predicate(cur, this.pos(cur))) return { id: cur, path: this.reconstruct(cur), cost: this.g[cur] };
      if (++exp > maxExpand) break;
      const gc = this.g[cur];
      this.neighbors(cur, (nid, cost) => {
        if (this.closed[nid] === gen) return;
        const ng = gc + cost;
        if (this.stamp[nid] !== gen || ng < this.g[nid]) { this.stamp[nid] = gen; this.g[nid] = ng; this.parent[nid] = cur; heap.push(nid, ng); }
      });
    }
    return null;
  }
  countWalkable() { let n = 0; for (let i = 0; i < this.h.length; i++) if (!Number.isNaN(this.h[i])) n++; return n; }
}
