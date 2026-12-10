/* NAV: path-finding for anything with a brain. A grid over the room (half-metre cells) marks where a body can walk:
   not inside a block taller than a step, not off a cliff (terrain steeper than maxSlope), not into a pit; water can be
   crossed but costs more (swimming is slow). A* finds the way round, then the path is pulled straight where the line is
   clear. The grid rebuilds by itself when blocks, terrain or the room change.

     gb.nav.steer(c, x, z, speed)   walks c towards (x, z) by its intent, round walls and cliffs; returns the distance
                                     left in a straight line (enemies, the dog and cast brains use it)
     gb.nav.path([x, z], [x, z])     the way as [[x, z], ...] (null when there is none)
     gb.nav.clear(x0, z0, x1, z1)    is the straight line walkable?

   Characters near each other step apart a little (no walking through each other).
   Kit: kit.navPath(x0, z0, x1, z1), kit.navWalkable(x, z), kit.navInfo(). Event: 'navBuilt'. */
GB.module('nav', { needs: ['level', 'character'] }, (gb) => {
  const L = gb.level;
  const G = { cell: 0.5, x0: 0, z0: 0, nx: 0, nz: 0, cost: null, sig: '', builds: 0, ms: 0 };
  let dirty = true, sigT = 0, plansThisFrame = 0;
  const BLOCK = 255;
  const IGN = new Set();   // solids left out for a while (kits/checker: doors whose key she can reach)
  const moving = (o) => IGN.has(o) || L.MOVERS.some((m) => m.solid === o);
  // A signature of everything that changes where one can walk (checked once a second).
  function signature() {
    const r = L.room, S = L.solids;
    let s = 0;
    for (let i = 0; i < S.length; i++) { const o = S[i]; if (moving(o)) continue; s = (s * 31 + Math.round(o.x0) * 7 + Math.round(o.z1) * 13 + Math.round(o.y1 * 2)) % 1e9; }
    return [r.x0, r.x1, r.z0, r.z1, S.length, s, L.POOLS.length, L.PITS.length, L.terrain.on ? L.terrain.nx + ':' + L.terrain.h.length : 0].join(',');
  }
  function build() {
    const t0 = performance.now(), r = L.room;
    const area = (r.x1 - r.x0) * (r.z1 - r.z0);
    G.cell = area > 40000 ? 1 : 0.5;
    G.x0 = r.x0; G.z0 = r.z0; G.nx = Math.ceil((r.x1 - r.x0) / G.cell); G.nz = Math.ceil((r.z1 - r.z0) / G.cell);
    const n = G.nx * G.nz, cost = new Uint8Array(n), floor = new Float32Array(n), c = G.cell;
    const T_ = L.terrain;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
      const x = G.x0 + (i + 0.5) * c, z = G.z0 + (j + 0.5) * c, k = j * G.nx + i;
      if (L.inPit(x, z)) { cost[k] = BLOCK; continue; }
      const w = L.inWater(x, z);
      floor[k] = w ? w.bed : L.heightAt(x, z);
      cost[k] = w ? 4 : 1;
      if (T_.on && !w) { const g = L.gradAt(x, z); if (Math.hypot(g[0], g[1]) > T_.maxSlope) cost[k] = BLOCK; }
    }
    // blocks: anything taller than a step and low enough to walk into (bridges overhead are fine); ramps are walkable
    const pad = 0.12;
    for (const s of L.solids) {
      if (s.ramp || moving(s)) continue;
      const i0 = Math.max(0, Math.floor((s.x0 - pad - G.x0) / c)), i1 = Math.min(G.nx - 1, Math.floor((s.x1 + pad - G.x0) / c));
      const j0 = Math.max(0, Math.floor((s.z0 - pad - G.z0) / c)), j1 = Math.min(G.nz - 1, Math.floor((s.z1 + pad - G.z0) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * G.nx + i, f = floor[k];
        if (s.y1 > f + 0.5 && s.y0 < f + 1.6) cost[k] = BLOCK;
      }
    }
    G.cost = cost; G.floor = floor; G.builds++; G.ms = Math.round(performance.now() - t0);
    dirty = false;
    gb.emit('navBuilt', G);
  }
  const ensure = () => { if (dirty || !G.cost) build(); };
  gb.on('placed', () => { dirty = true; });
  gb.on('terrain', () => { dirty = true; });
  gb.phase('think', (dt) => {
    plansThisFrame = 0;
    if ((sigT -= dt) > 0) return;
    sigT = 1;
    const s = signature();
    if (s !== G.sig) { G.sig = s; dirty = true; }
  });
  const cellOf = (x, z) => [Math.floor((x - G.x0) / G.cell), Math.floor((z - G.z0) / G.cell)];
  const inGrid = (i, j) => i >= 0 && j >= 0 && i < G.nx && j < G.nz;
  const costAt = (i, j) => (inGrid(i, j) ? G.cost[j * G.nx + i] : BLOCK);
  const centre = (i, j) => [G.x0 + (i + 0.5) * G.cell, G.z0 + (j + 0.5) * G.cell];
  function walkable(x, z) { ensure(); const q = cellOf(x, z); return costAt(q[0], q[1]) < BLOCK; }
  // The nearest open cell to (i, j), searching outwards a few rings.
  function open(i, j) {
    if (costAt(i, j) < BLOCK) return [i, j];
    for (let r = 1; r <= 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      if (costAt(i + di, j + dj) < BLOCK) return [i + di, j + dj];
    }
    return null;
  }
  // Is the straight line clear (every cell along it open, and not swimming unless we started wet)?
  function lineOpen(ax, az, bx, bz, wet) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (G.cell * 0.5));
    for (let s = 1; s <= n; s++) {
      const t = s / n, q = cellOf(ax + (bx - ax) * t, az + (bz - az) * t), k = costAt(q[0], q[1]);
      if (k === BLOCK || (k > 1 && !wet)) return false;
    }
    return true;
  }
  // A* over the grid (8 ways, no cutting corners), with a binary heap.
  let gScore = null, came = null, closed = null, stamp = null, heapK = null, heapF = null, run = 0;
  function search(a, b, limit) {
    const n = G.nx * G.nz;
    if (!gScore || gScore.length !== n) { gScore = new Float32Array(n); came = new Int32Array(n); closed = new Uint32Array(n); stamp = new Uint32Array(n); heapK = new Int32Array(n * 2); heapF = new Float32Array(n * 2); run = 0; }
    run++;
    const W = G.nx, start = a[1] * W + a[0], goal = b[1] * W + b[0];
    const h = (k) => { const dx = Math.abs(k % W - b[0]), dz = Math.abs(((k / W) | 0) - b[1]); return dx + dz - 0.586 * Math.min(dx, dz); };
    let size = 0;
    const push = (k, f) => { let i = size++; while (i > 0) { const p = (i - 1) >> 1; if (heapF[p] <= f) break; heapK[i] = heapK[p]; heapF[i] = heapF[p]; i = p; } heapK[i] = k; heapF[i] = f; };
    const pop = () => {
      const top = heapK[0], lk = heapK[--size], lf = heapF[size];
      let i = 0;
      for (;;) { let c = i * 2 + 1; if (c >= size) break; if (c + 1 < size && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= lf) break; heapK[i] = heapK[c]; heapF[i] = heapF[c]; i = c; }
      heapK[i] = lk; heapF[i] = lf; return top;
    };
    stamp[start] = run; gScore[start] = 0; came[start] = -1; push(start, h(start));
    let seen = 0;
    while (size > 0) {
      const k = pop();
      if (closed[k] === run) continue;
      closed[k] = run;
      if (k === goal) break;
      if (++seen > limit || size >= heapK.length - 8) return null;
      const i = k % W, j = (k / W) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj, c = costAt(ni, nj);
        if (c === BLOCK) continue;
        if (di && dj && (costAt(i + di, j) === BLOCK || costAt(i, j + dj) === BLOCK)) continue;   // no cutting corners
        const nk = nj * W + ni;
        if (closed[nk] === run) continue;
        const g = gScore[k] + (di && dj ? 1.414 : 1) * c;
        if (stamp[nk] === run && g >= gScore[nk]) continue;
        stamp[nk] = run; gScore[nk] = g; came[nk] = k;
        push(nk, g + h(nk));
      }
    }
    if (closed[goal] !== run) return null;
    const cells = [];
    for (let k = goal; k !== -1; k = came[k]) cells.push(k);
    cells.reverse();
    return cells;
  }
  function path(from, to, opts) {
    ensure();
    const o = opts || {};
    const a0 = cellOf(from[0], from[1]), b0 = cellOf(to[0], to[1]);
    const a = open(a0[0], a0[1]), b = open(b0[0], b0[1]);
    if (!a || !b) return null;
    const cells = search(a, b, o.limit || 30000);
    if (!cells) return null;
    const pts = cells.map((k) => centre(k % G.nx, (k / G.nx) | 0));
    if (b[0] === b0[0] && b[1] === b0[1]) pts[pts.length - 1] = [to[0], to[1]];
    // pull it straight: skip every point the line from the last kept one can see past
    const wet = costAt(a[0], a[1]) > 1, out = [];
    let cur = [from[0], from[1]], i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !lineOpen(cur[0], cur[1], pts[j][0], pts[j][1], true)) j--;
      out.push(pts[j]); cur = pts[j]; i = j;
    }
    if (!out.length) out.push(pts[pts.length - 1]);
    out.wet = wet;
    return out;
  }
  // Walk a character towards (x, z): straight when the line is open, else along a path (re-planned as the goal moves).
  function steer(c, x, z, speed, opts) {
    const P = c.state, I = c.intent, p = P.pos, o = opts || {};
    I.world = true;
    const dd = Math.hypot(x - p.x, z - p.z);
    if (dd < (o.near || 0.3)) { I.wx = I.wz = 0; return dd; }
    ensure();
    const N = c.nav || (c.nav = { pts: null, i: 0, gx: 0, gz: 0, t: 0, chk: 0, direct: true, stuck: 0, lx: p.x, lz: p.z });
    const now = gb.time.t, dt = Math.min(0.1, Math.max(0, now - (N.at === undefined ? now - 1 / 60 : N.at))); N.at = now;
    N.t += dt; N.chk -= dt;
    if (N.chk <= 0) {
      N.chk = 0.25;
      const here = cellOf(p.x, p.z), wet = costAt(here[0], here[1]) > 1;
      N.direct = lineOpen(p.x, p.z, x, z, wet) || costAt(here[0], here[1]) === BLOCK && dd < 1.5;
      // no headway for a while: plan again
      N.stuck = Math.hypot(p.x - N.lx, p.z - N.lz) < 0.1 ? N.stuck + 0.25 : 0; N.lx = p.x; N.lz = p.z;
    }
    let tx = x, tz = z;
    if (!N.direct) {
      const moved = Math.hypot(x - N.gx, z - N.gz);
      if ((!N.pts || moved > 1.5 || N.t > 2 || N.stuck > 1) && plansThisFrame < 4) {
        plansThisFrame++; N.t = 0; N.stuck = 0; N.gx = x; N.gz = z;
        N.pts = path([p.x, p.z], [x, z]); N.i = 0;
      }
      if (N.pts && N.pts.length) {
        while (N.i < N.pts.length - 1 && Math.hypot(N.pts[N.i][0] - p.x, N.pts[N.i][1] - p.z) < 0.45) N.i++;
        // already see past the next point? skip it
        if (N.i < N.pts.length - 1 && lineOpen(p.x, p.z, N.pts[N.i + 1][0], N.pts[N.i + 1][1], true)) N.i++;
        tx = N.pts[N.i][0]; tz = N.pts[N.i][1];
      }
    } else N.pts = null;
    let dx = tx - p.x, dz = tz - p.z;
    const d = Math.hypot(dx, dz) || 1;
    dx /= d; dz /= d;
    // step apart from anyone close (not the one being chased)
    if (o.avoid !== false) {
      let ax = 0, az = 0;
      for (const q of gb.character.ALL) {
        if (q === c || q.off || !q.state || q === o.target) continue;
        const ox = p.x - q.state.pos.x, oz = p.z - q.state.pos.z, od = Math.hypot(ox, oz);
        if (od > 0.01 && od < 0.9 && Math.abs(p.y - q.state.pos.y) < 1.5) { const k = (0.9 - od) / 0.9; ax += ox / od * k; az += oz / od * k; }
      }
      dx += ax * 0.8; dz += az * 0.8;
      const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    }
    const slow = o.arrive ? Math.min(1, dd / o.arrive) : 1;
    I.wx = dx * speed * slow; I.wz = dz * speed * slow;
    return dd;
  }
  const clear = (ax, az, bx, bz) => { ensure(); return lineOpen(ax, az, bx, bz, true); };
  const ignore = (list) => { IGN.clear(); for (const o of list || []) IGN.add(o); dirty = true; };
  return { path, steer, walkable, clear, grid: G, ignore,
    kit: {
      navPath: (x0, z0, x1, z1) => path([x0, z0], [x1, z1]),
      navWalkable: (x, z) => walkable(x, z),
      navInfo: () => { ensure(); let open_ = 0; for (let k = 0; k < G.cost.length; k++) if (G.cost[k] < BLOCK) open_++; return { cell: G.cell, nx: G.nx, nz: G.nz, open: open_, builds: G.builds, ms: G.ms }; }
    } };
});
