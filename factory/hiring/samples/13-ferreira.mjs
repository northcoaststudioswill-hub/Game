// One event explains the whole map: a hull came down. It left a glassed crater (boss), a wreckage
// scar pointing back along its approach, and survivors camped (shrines) far from both.
// Biomes: 0 rock, 1 ash flats, 2 flooded lowland, 3 wreck scar, 4 crater glass, 5 survivor camp.
function rngFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function noise(rng, size, cell) {
  const n = Math.ceil(size / cell) + 2;
  const g = Array.from({ length: n * n }, rng);
  const s = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, u = s(X - i), v = s(Y - j), k = j * n + i;
    return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * v;
  };
}

// Multi-source walking distance; -1 = unreachable.
function walk(open, size, sources) {
  const d = new Int32Array(size * size).fill(-1), q = new Int32Array(size * size);
  let head = 0, tail = 0;
  for (const s of sources) if (d[s] < 0) { d[s] = 0; q[tail++] = s; }
  while (head < tail) {
    const c = q[head++], x = c % size;
    const go = n => { if (open[n] && d[n] < 0) { d[n] = d[c] + 1; q[tail++] = n; } };
    if (x > 0) go(c - 1);
    if (x < size - 1) go(c + 1);
    if (c >= size) go(c - size);
    if (c < size * (size - 1)) go(c + size);
  }
  return d;
}

function attempt(seed, size, salt) {
  const rng = rngFrom(`${seed}|${size}|${salt}`), N = size * size;
  const clamp = v => Math.max(1, Math.min(size - 2, v));

  // Places: a jittered lattice of clearings.
  const k = Math.max(3, Math.round(size / 13)), step = size / k, nodes = [];
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) nodes.push({
    x: clamp(Math.floor((i + 0.25 + rng() * 0.5) * step)),
    y: clamp(Math.floor((j + 0.25 + rng() * 0.5) * step)),
    r: step * (0.3 + rng() * 0.45),
  });
  const at = p => p.y * size + p.x;

  // Routes: random spanning tree, then 45% of the unused links return as loops.
  const links = [];
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
    if (i < k - 1) links.push([j * k + i, j * k + i + 1]);
    if (j < k - 1) links.push([j * k + i, j * k + i + k]);
  }
  for (let i = links.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [links[i], links[j]] = [links[j], links[i]];
  }
  const root = nodes.map((_, i) => i);
  const find = a => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
  const road = new Uint8Array(N);
  const dig = (x, y) => { x = clamp(x); y = clamp(y); road[y * size + x] = 1; };
  for (const [a, b] of links) {
    const ra = find(a), rb = find(b);
    if (ra === rb && rng() > 0.45) continue;
    root[ra] = rb;
    let { x, y } = nodes[a]; const t = nodes[b];
    dig(x, y);
    while (x !== t.x || y !== t.y) {
      const dx = t.x - x, dy = t.y - y;
      if (rng() * (Math.abs(dx) + Math.abs(dy)) < Math.abs(dx)) x += Math.sign(dx); else y += Math.sign(dy);
      dig(x, y); dig(x + 1, y); dig(x, y + 1);
    }
  }

  // The impact: a corner clearing, with the scar trailing back across the map centre.
  const crater = nodes[(rng() < 0.5 ? 0 : k - 1) * k + (rng() < 0.5 ? 0 : k - 1)];
  const tx = size * (0.4 + rng() * 0.2) - crater.x, ty = size * (0.4 + rng() * 0.2) - crater.y;
  const tl = Math.hypot(tx, ty) || 1, ux = tx / tl, uy = ty / tl;
  const craterR = size * 0.17, scarW = Math.max(1.5, size * 0.045), scarL = size * 0.85;

  // Ground: closest to a clearing opens first; the quantile fixes total openness.
  const fine = noise(rng, size, Math.max(3, size / 22)), broad = noise(rng, size, Math.max(4, size / 5));
  const score = new Float64Array(N).fill(Infinity), inner = [];
  for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
    let best = 1e9;
    for (const n of nodes) {
      const dx = x - n.x, dy = y - n.y, q = (dx * dx + dy * dy) / (n.r * n.r);
      if (q < best) best = q;
    }
    best = Math.sqrt(best);
    const c = y * size + x;
    score[c] = road[c] ? -1 : best + fine(x, y) * 1.3;
    inner.push(score[c]);
  }
  inner.sort((a, b) => a - b);
  let dist, open, count = 0;
  for (let want = 0.52; want < 0.8; want += 0.05) {
    const cut = inner[Math.min(inner.length - 1, Math.floor(want * N))];
    open = score.map(s => (s <= cut ? 1 : 0));
    dist = walk(open, size, [at(crater)]);
    count = 0;
    for (let c = 0; c < N; c++) if (dist[c] >= 0) count++;
    if (count >= 0.45 * N) break;
  }

  const tiles = new Array(N).fill(0);
  for (let c = 0; c < N; c++) if (dist[c] >= 0) {
    const x = c % size, y = (c - x) / size, dx = x - crater.x, dy = y - crater.y;
    const along = dx * ux + dy * uy, off = Math.abs(dx * uy - dy * ux);
    tiles[c] = Math.hypot(dx, dy) < craterR ? 4
      : along > 0 && along < scarL && off < scarW * (0.6 + fine(x, y) * 0.8) ? 3
      : broad(x, y) > 0.52 ? 2 : 1;
  }

  // Spawn at the clearing with the longest walk to the crater; camps as far from everything as possible.
  const pick = d => nodes.reduce((a, b) => (d[at(b)] > d[at(a)] ? b : a));
  const spawn = pick(dist), taken = [at(crater), at(spawn)], shrines = [];
  for (let i = 0; i < 3 + Math.floor(size / 48); i++) {
    const d = walk(tiles, size, taken), s = pick(d);
    if (d[at(s)] <= 0) break;
    shrines.push({ x: s.x, y: s.y }); taken.push(at(s));
    const r = Math.max(1, Math.round(size / 45));
    for (let y = Math.max(0, s.y - r); y <= Math.min(size - 1, s.y + r); y++)
      for (let x = Math.max(0, s.x - r); x <= Math.min(size - 1, s.x + r); x++)
        if (tiles[y * size + x]) tiles[y * size + x] = 5;
  }
  const kinds = new Set(tiles); kinds.delete(0);
  const ok = dist[at(spawn)] >= size / 2 && shrines.length >= 3 && kinds.size >= 3
    && count >= 0.4 * N && count <= 0.8 * N;
  return { ok, map: { size, tiles, spawn: { x: spawn.x, y: spawn.y }, boss: { x: crater.x, y: crater.y }, shrines } };
}

export function generate(seed, size = 128) {
  let last;
  for (let salt = 0; salt < 12; salt++) {
    last = attempt(seed, size, salt);
    if (last.ok) break;
  }
  return last.map;
}
