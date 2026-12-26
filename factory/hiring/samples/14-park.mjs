// Room graph first, terrain second. Rooms on a jittered lattice, random spanning tree,
// then every dead end gets a second door and ~35% of the unused edges reopen as loops.
// Terrain is a noisy distance field to that graph, cut at a quantile, so the walkable
// fraction is chosen rather than hoped for, and the graph itself is always open.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function bfs(open, S, start) {
  const dist = new Int32Array(S * S).fill(-1), q = new Int32Array(S * S);
  let head = 0, tail = 1;
  q[0] = start; dist[start] = 0;
  while (head < tail) {
    const i = q[head++], x = i % S, d = dist[i] + 1;
    const go = (j) => { if (open[j] && dist[j] < 0) { dist[j] = d; q[tail++] = j; } };
    if (x > 0) go(i - 1);
    if (x < S - 1) go(i + 1);
    if (i >= S) go(i - S);
    if (i < S * (S - 1)) go(i + S);
  }
  return dist;
}
function noise(rand, S, cell) {
  const n = Math.ceil(S / cell) + 2, g = Float32Array.from({ length: n * n }, () => rand() * 2 - 1);
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const gx = x / cell, gy = y / cell, ix = gx | 0, iy = gy | 0, u = s(gx - ix), v = s(gy - iy), k = iy * n + ix;
    return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * v;
  };
}

export function generate(seed, size) {
  const S = Math.max(16, Math.floor(size)), N = S * S, rand = rng(hash(`park:${seed}:${S}`));
  const n = Math.max(3, Math.min(12, Math.round(S / 18))), cell = (S - 2) / n;

  // 1. rooms
  const rooms = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const j = () => 0.5 + (rand() - 0.5) * 0.4;
    rooms.push({ x: Math.floor(1 + (c + j()) * cell), y: Math.floor(1 + (r + j()) * cell), rad: cell * (0.2 + rand() * 0.16), deg: 0 });
  }

  // 2. lattice edges, shuffled; tree, then loops
  const all = [];
  for (let i = 0; i < n * n; i++) {
    if (i % n < n - 1) all.push([i, i + 1]);
    if (i < n * (n - 1)) all.push([i, i + n]);
  }
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const root = rooms.map((_, i) => i), find = (a) => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
  const edges = [], spare = [], add = (e) => { edges.push(e); rooms[e[0]].deg++; rooms[e[1]].deg++; };
  for (const e of all) {
    const a = find(e[0]), b = find(e[1]);
    if (a !== b) { root[a] = b; add(e); } else spare.push(e);
  }
  for (const e of spare) if (rooms[e[0]].deg < 2 || rooms[e[1]].deg < 2 || rand() < 0.35) add(e);

  // 3. distance field
  const segs = [];
  for (const [a, b] of edges) {
    const A = rooms[a], B = rooms[b], bend = cell * 0.25;
    const m = { x: Math.round((A.x + B.x) / 2 + (rand() - 0.5) * bend), y: Math.round((A.y + B.y) / 2 + (rand() - 0.5) * bend) };
    segs.push([A, m], [m, B]);
  }
  const n1 = noise(rand, S, Math.max(3, cell / 2.5)), n2 = noise(rand, S, 3), field = new Float32Array(N).fill(1e9);
  const paint = (x0, y0, x1, y1, m, f) => { // min-blend f over the box grown by m; every tile is within 2 cells of a room
    const xa = Math.max(1, Math.floor(x0 - m)), xb = Math.min(S - 2, Math.ceil(x1 + m));
    const ya = Math.max(1, Math.floor(y0 - m)), yb = Math.min(S - 2, Math.ceil(y1 + m));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const d = f(x, y), i = y * S + x; if (d < field[i]) field[i] = d; }
  };
  for (const R of rooms) paint(R.x, R.y, R.x, R.y, cell * 2, (x, y) => Math.sqrt((x - R.x) ** 2 + (y - R.y) ** 2) - R.rad);
  for (const [A, B] of segs) {
    const vx = B.x - A.x, vy = B.y - A.y, L = vx * vx + vy * vy || 1;
    paint(Math.min(A.x, B.x), Math.min(A.y, B.y), Math.max(A.x, B.x), Math.max(A.y, B.y), cell * 0.7, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - A.x) * vx + (y - A.y) * vy) / L));
      return Math.sqrt((x - A.x - vx * t) ** 2 + (y - A.y - vy * t) ** 2) - 1;
    });
  }
  const inner = new Float32Array((S - 2) * (S - 2));
  for (let y = 1, k = 0; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    inner[k++] = field[y * S + x] += n1(x, y) * cell * 0.13 + n2(x, y) * 0.6;
  }
  inner.sort();

  // 4. cut, force the graph open, drop unreachable pockets
  const at = (p) => p.y * S + p.x, open = new Uint8Array(N);
  let want = 0.48 + rand() * 0.1, reach;
  for (let pass = 0; pass < 6; pass++, want += 0.07) {
    const cut = inner[Math.min(inner.length - 1, Math.floor(want * N))];
    for (let i = 0; i < N; i++) open[i] = field[i] <= cut ? 1 : 0;
    for (const [A, B] of segs) { // 4-connected digital line
      let x = A.x, y = A.y;
      const dx = Math.abs(B.x - x), dy = Math.abs(B.y - y), sx = Math.sign(B.x - x), sy = Math.sign(B.y - y);
      open[y * S + x] = 1;
      for (let ix = 0, iy = 0; ix < dx || iy < dy;) {
        if (iy >= dy || (ix < dx && (ix + 0.5) * dy < (iy + 0.5) * dx)) { x += sx; ix++; } else { y += sy; iy++; }
        open[y * S + x] = 1;
      }
    }
    reach = bfs(open, S, at(rooms[0]));
    let count = 0;
    for (let i = 0; i < N; i++) if (reach[i] < 0) open[i] = 0; else count++;
    if (count >= 0.42 * N) break;
  }

  // 5. spawn on the rim, boss at the far end of the walk, shrines spread between
  const rim = rooms.filter((_, i) => i % n === 0 || i % n === n - 1 || i < n || i >= n * (n - 1));
  const spawn = rim[Math.floor(rand() * rim.length)], ds = bfs(open, S, at(spawn));
  let boss = rooms[0];
  for (const R of rooms) if (ds[at(R)] > ds[at(boss)]) boss = R;
  const near = Int32Array.from(ds), fold = (p) => { const d = bfs(open, S, at(p)); for (let i = 0; i < N; i++) if (d[i] < near[i]) near[i] = d[i]; };
  fold(boss);
  const shrines = [], quota = Math.max(3, Math.min(8, n));
  while (shrines.length < quota) {
    let pick = rooms[0];
    for (const R of rooms) if (near[at(R)] > near[at(pick)]) pick = R;
    if (near[at(pick)] <= 0) break;
    shrines.push({ x: pick.x, y: pick.y });
    fold(pick);
  }

  // 6. biomes: rooms ranked by walk from spawn, split in bands, tiles follow nearest room
  const bands = n >= 4 ? 5 : 3;
  [...rooms].sort((a, b) => ds[at(a)] - ds[at(b)]).forEach((R, k) => { R.biome = 1 + Math.floor((k * bands) / rooms.length); });
  const tiles = new Array(N).fill(0);
  for (let i = 0; i < N; i++) if (open[i]) {
    const x = i % S, y = (i / S) | 0;
    let b = 1, bd = 1e9;
    for (const R of rooms) { const d = (R.x - x) ** 2 + (R.y - y) ** 2; if (d < bd) { bd = d; b = R.biome; } }
    tiles[i] = b;
  }
  return { size: S, tiles, spawn: { x: spawn.x, y: spawn.y }, boss: { x: boss.x, y: boss.y }, shrines };
}
