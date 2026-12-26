// Wheel-shaped world: spawn and shrines sit on a ring road, the boss spire is the
// off-centre hub reached by several spokes, so every route is part of a loop.
// Biomes: 1 landing flats, 2-6 shrine territories, 7 boss caldera. 0 = blocked.

function hashSeed(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

function makeRng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(rng) {
  const N = 64;
  const lattice = Float64Array.from({ length: N * N }, rng);
  const at = (x, y) => lattice[(y & (N - 1)) * N + (x & (N - 1))];
  const value = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const top = at(xi, yi) * (1 - u) + at(xi + 1, yi) * u;
    const bottom = at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u;
    return top * (1 - v) + bottom * v;
  };
  return (x, y) => value(x, y) * 0.6 + value(x * 2 + 17, y * 2 + 31) * 0.28 + value(x * 4 + 5, y * 4 + 47) * 0.12;
}

export function generate(seed, size = 128) {
  size = Math.max(16, Math.floor(size));
  const rng = makeRng(hashSeed(seed));
  const noise = makeNoise(rng);
  const c = (size - 1) / 2;
  const clamp = (v) => Math.max(2, Math.min(size - 3, Math.round(v)));
  const polar = (angle, r) => ({ x: clamp(c + Math.cos(angle) * r * size), y: clamp(c + Math.sin(angle) * r * size) });

  // Landmarks: boss is always across the map centre from spawn.
  const start = rng() * Math.PI * 2;
  const spawn = polar(start, 0.4);
  const boss = polar(start + Math.PI + (rng() - 0.5) * 0.5, 0.2);
  const count = size < 32 ? 3 : 4 + Math.floor(rng() * 2);
  const step = (Math.PI * 2) / (count + 1);
  const shrines = [];
  for (let i = 1; i <= count; i++) {
    shrines.push(polar(start + step * (i + (rng() - 0.5) * 0.35), 0.36 + rng() * 0.07));
  }

  // Roads are carved unconditionally, so all landmarks are connected by construction.
  const road = new Uint8Array(size * size);
  const stamp = (cx, cy, r) => {
    for (let y = Math.max(1, Math.floor(cy - r)); y <= Math.min(size - 2, Math.ceil(cy + r)); y++)
      for (let x = Math.max(1, Math.floor(cx - r)); x <= Math.min(size - 2, Math.ceil(cx + r)); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) road[y * size + x] = 1;
  };
  const width = Math.max(1, size / 80);
  const carve = (a, b) => {
    const bend = (rng() - 0.5) * 0.5;
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
    const my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
    const n = size * 4;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const x = s * s * a.x + 2 * s * t * mx + t * t * b.x;
      const y = s * s * a.y + 2 * s * t * my + t * t * b.y;
      stamp(Math.max(1, Math.min(size - 2, Math.round(x))), Math.max(1, Math.min(size - 2, Math.round(y))), width);
    }
  };
  const ring = [spawn, ...shrines];
  ring.forEach((p, i) => carve(p, ring[(i + 1) % ring.length]));
  const skip = Math.floor(rng() * count);
  shrines.forEach((p, i) => { if (i !== skip) carve(p, boss); });
  stamp(spawn.x, spawn.y, Math.max(1.5, size / 26));
  stamp(boss.x, boss.y, Math.max(1.5, size / 16));
  for (const p of shrines) stamp(p.x, p.y, Math.max(1.5, size / 32));

  // Open the lowest-noise ground until the target share of the map is walkable.
  const cells = size * size;
  const freq = 9 / size;
  const field = new Float64Array(cells);
  const interior = [];
  for (let y = 1; y < size - 1; y++)
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      field[i] = noise(x * freq, y * freq);
      interior.push(field[i]);
    }
  interior.sort((a, b) => a - b);
  const cut = interior[Math.floor(interior.length * (0.5 + rng() * 0.08))];

  // Keep only ground reachable from spawn; sealed pockets become rock.
  const tiles = new Array(cells).fill(0);
  const first = spawn.y * size + spawn.x;
  const queue = [first];
  tiles[first] = 1;
  for (let q = 0; q < queue.length; q++)
    for (const d of [1, -1, size, -size]) {
      const j = queue[q] + d;
      const x = j % size, y = (j / size) | 0;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || tiles[j]) continue;
      if (road[j] || field[j] < cut) { tiles[j] = 1; queue.push(j); }
    }

  // Each landmark owns a noise-warped territory, so the ground tells you which one is near.
  const sites = [{ ...spawn, biome: 1 }, { ...boss, biome: 7 }, ...shrines.map((p, i) => ({ ...p, biome: i + 2 }))];
  for (const i of queue) {
    const x = i % size, y = (i / size) | 0;
    let best = Infinity;
    for (const s of sites) {
      const direct = Math.hypot(x - s.x, y - s.y);
      const warp = (noise(x * freq + s.biome * 11, y * freq + 23) - 0.5) * Math.min(direct, size * 0.25);
      if (direct + warp < best) { best = direct + warp; tiles[i] = s.biome; }
    }
  }
  return { size, tiles, spawn, boss, shrines };
}
