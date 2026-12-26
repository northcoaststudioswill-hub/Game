// Ravi Thornbury: warped fBm terrain -> droplet erosion -> flood line by quantile -> repair -> shortcuts.
// Only integer hashing and + - * / floor, so every client gets identical terrain from the same seed.
function hashSeed(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
function rngFrom(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function lattice(h, x, y) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ h;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
function noise(h, x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = lattice(h, x0, y0), b = lattice(h, x0 + 1, y0);
  const c = lattice(h, x0, y0 + 1), d = lattice(h, x0 + 1, y0 + 1);
  return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v;
}
function fbm(h, x, y, oct) {
  let s = 0, a = 0.5;
  for (let i = 0; i < oct; i++) { s += a * noise(h + i * 7919, x, y); x *= 2; y *= 2; a /= 2; }
  return s;
}

export function generate(seed, size) {
  const n = size, N = n * n, h = hashSeed(seed), rnd = rngFrom(h);
  const D = [1, -1, n, -n];
  const inner = i => { const x = i % n, y = (i - x) / n; return x > 0 && y > 0 && x < n - 1 && y < n - 1; };
  const cells = [];
  for (let i = 0; i < N; i++) if (inner(i)) cells.push(i);

  // 1. Height: domain-warped fBm.
  const H = new Float64Array(N).fill(9);
  const f = 1 / Math.max(5, Math.min(13, n / 8));
  for (const i of cells) {
    const x = (i % n) * f, y = Math.floor(i / n) * f;
    const wx = noise(h ^ 0x51ab, x * 0.6, y * 0.6), wy = noise(h ^ 0x9e37, x * 0.6, y * 0.6);
    H[i] = fbm(h, x + wx * 2, y + wy * 2, 4);
  }
  // 2. Erosion: droplets run downhill, cutting channels, dropping silt in pits.
  for (let k = Math.floor(N / 5); k > 0; k--) {
    let p = cells[Math.floor(rnd() * cells.length)];
    for (let s = 0; s < 24; s++) {
      let q = p;
      for (const d of D) if (H[p + d] < H[q]) q = p + d;
      if (q === p) { H[p] += 0.004; break; }
      H[p] -= Math.min(0.012, (H[p] - H[q]) * 0.5);
      p = q;
    }
  }
  // 3. Flood line: lowest 56% of the interior is walkable, before repairs.
  const sorted = cells.map(i => H[i]).sort((a, b) => a - b);
  const line = sorted[Math.floor(sorted.length * 0.56)];
  const open = new Uint8Array(N), cut = new Uint8Array(N);
  for (const i of cells) if (H[i] < line) open[i] = 1;

  const Q = new Int32Array(N);
  function walk(sources) {
    const dist = new Int32Array(N).fill(-1);
    let a = 0, b = 0;
    for (const s of sources) { dist[s] = 0; Q[b++] = s; }
    while (a < b) {
      const p = Q[a++];
      for (const d of D) if (open[p + d] && dist[p + d] < 0) { dist[p + d] = dist[p] + 1; Q[b++] = p + d; }
    }
    return { dist, last: Q[b - 1], count: b };
  }

  // 4. Repair: silt up tiny pockets, tunnel every other basin to the main one.
  const seen = new Uint8Array(N), pools = [];
  for (const i of cells) {
    if (!open[i] || seen[i]) continue;
    const { count } = walk([i]), pool = Array.from(Q.subarray(0, count));
    for (const p of pool) seen[p] = 1;
    pools.push(pool);
  }
  pools.sort((a, b) => b.length - a.length);
  const minPool = Math.max(4, Math.floor(N / 700));
  pools.forEach((p, k) => { if (k && p.length < minPool) for (const c of p) open[c] = 0; });
  for (;;) {
    const main = walk([pools[0][0]]).dist;
    const from = new Int32Array(N).fill(-1);
    let a = 0, b = 0, hit = -1;
    for (const i of cells) if (main[i] >= 0) { from[i] = i; Q[b++] = i; }
    while (a < b && hit < 0) {
      const p = Q[a++];
      for (const d of D) {
        const q = p + d;
        if (from[q] >= 0 || !inner(q)) continue;
        from[q] = p; Q[b++] = q;
        if (open[q]) { hit = q; break; }
      }
    }
    if (hit < 0) break;
    for (let p = from[hit]; from[p] !== p; p = from[p]) { open[p] = 1; cut[p] = 1; }
  }

  // 5. Shortcuts: breach the thin wall that hides the longest detour, repeatedly.
  const root = walk([pools[0][0]]).last;
  for (let k = Math.max(3, Math.round(n / 10)); k > 0; k--) {
    const { dist } = walk([root]);
    let best = Math.max(10, n / 5), bp = -1, bd = 0, bl = 0;
    for (const p of cells) {
      if (!open[p]) continue;
      for (const d of [1, n]) {
        let q = p + d, l = 0;
        while (l < 5 && inner(q) && !open[q]) { q += d; l++; }
        if (!l || !inner(q) || !open[q]) continue;
        const gain = Math.abs(dist[p] - dist[q]) - l * 2;
        if (gain > best) { best = gain; bp = p; bd = d; bl = l; }
      }
    }
    if (bp < 0) break;
    for (let j = 1; j <= bl; j++) { open[bp + bd * j] = 1; cut[bp + bd * j] = 1; }
  }

  // 6. Spawn and boss at the ends of the map's longest walk, each with standing room.
  const clear = (c, r) => {
    const cx = c % n, cy = Math.floor(c / n);
    for (const i of cells) {
      const x = (i % n) - cx, y = Math.floor(i / n) - cy;
      if (x * x + y * y <= r * r) open[i] = 1;
    }
  };
  const a0 = walk([root]).last;
  clear(a0, 2);
  clear(walk([a0]).last, Math.max(2, Math.min(5, Math.floor(n / 20))));
  const spawn = walk([a0]).last, field = walk([spawn]), boss = field.last;

  // 7. Shrines: one a short run from the boss, the rest spread by farthest-point sampling.
  const shrines = [], want = Math.max(3, Math.min(8, Math.round(n / 16)));
  const toBoss = walk([boss]).dist, run = Math.max(3, Math.floor(n / 8));
  const near = cells.find(i => toBoss[i] === run && i !== spawn);
  if (near !== undefined) shrines.push(near);
  while (shrines.length < want) shrines.push(walk([spawn, boss, ...shrines]).last);

  // 8. Biomes: strata bands from altitude + moisture, split by quantile so all four exist.
  const tiles = new Array(N).fill(0), M = new Float64Array(N), walkable = cells.filter(i => open[i]);
  for (const i of walkable) M[i] = fbm(h ^ 0x7f4a7c15, (i % n) * f * 0.5, Math.floor(i / n) * f * 0.5, 3) + H[i] * 0.25;
  const m = walkable.map(i => M[i]).sort((a, b) => a - b);
  const t = [0.27, 0.53, 0.78].map(q => m[Math.floor(m.length * q)]);
  // 1 silt flats, 2 fungal shelf, 3 basalt, 4 glass dunes, 5 breached wall (shortcut)
  for (const i of walkable) tiles[i] = cut[i] ? 5 : 1 + (M[i] >= t[0]) + (M[i] >= t[1]) + (M[i] >= t[2]);

  const xy = i => ({ x: i % n, y: Math.floor(i / n) });
  return { size: n, tiles, spawn: xy(spawn), boss: xy(boss), shrines: shrines.map(xy) };
}
