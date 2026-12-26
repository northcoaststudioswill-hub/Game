// Sable Whitcomb: rooms on a jittered lattice. Spanning tree first (the long way round),
// then loops go exactly where the current detour is longest (the shortcut that makes you laugh).
function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generate(seed, size) {
  const R = rng(seed), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const S = size, floor = new Uint8Array(S * S);
  const clamp = v => Math.max(1, Math.min(S - 2, v));
  const carve = (x, y) => { floor[clamp(y) * S + clamp(x)] = 1; };
  const n = Math.max(3, Math.round(S / 9)), cell = (S - 2) / n;

  // rooms
  const rooms = [];
  for (let gy = 0; gy < n; gy++) for (let gx = 0; gx < n; gx++) {
    const at = g => clamp(Math.floor(1 + (g + 0.35 + R() * 0.3) * cell));
    rooms.push({ x: at(gx), y: at(gy) });
  }
  for (const r of rooms) {
    const w = Math.floor(cell * (0.15 + R() * 0.27)), h = Math.floor(cell * (0.15 + R() * 0.27));
    const round = R() < 0.4;
    for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++)
      if (!round || Math.abs(x) + Math.abs(y) <= Math.max(w, h)) carve(r.x + x, r.y + y);
  }

  // spanning tree (union-find over shuffled lattice edges)
  const edges = [];
  for (let i = 0; i < n * n; i++) {
    if (i % n < n - 1) edges.push([i, i + 1]);
    if (i + n < n * n) edges.push([i, i + n]);
  }
  for (let i = edges.length - 1; i > 0; i--) { const j = ri(0, i); [edges[i], edges[j]] = [edges[j], edges[i]]; }
  const up = rooms.map((_, i) => i), find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  const adj = rooms.map(() => []), spare = [];
  const link = ([a, b]) => {
    adj[a].push(b); adj[b].push(a);
    const A = rooms[a], B = rooms[b], wide = S >= 24 && R() < 0.5 ? 1 : 0;
    let { x, y } = A; const horizFirst = R() < 0.5;
    const put = () => { carve(x, y); if (wide) { carve(x + 1, y); carve(x, y + 1); carve(x + 1, y + 1); } };
    const goX = () => { while (x !== B.x) { x += Math.sign(B.x - x); put(); } };
    const goY = () => { while (y !== B.y) { y += Math.sign(B.y - y); put(); } };
    put(); if (horizFirst) { goX(); goY(); } else { goY(); goX(); }
  };
  for (const e of edges) { const a = find(e[0]), b = find(e[1]); if (a !== b) { up[a] = b; link(e); } else spare.push(e); }

  // shortcuts: repeatedly open the wall that saves the most rooms of walking
  const hops = (a, b) => {
    const d = new Int32Array(n * n).fill(-1), q = [a]; d[a] = 0;
    for (let i = 0; i < q.length; i++) { if (q[i] === b) break; for (const k of adj[q[i]]) if (d[k] < 0) { d[k] = d[q[i]] + 1; q.push(k); } }
    return d[b];
  };
  const shortcuts = [];
  for (let k = Math.max(2, Math.round(n * 1.2)); k > 0 && spare.length; k--) {
    let best = 0, bd = -1;
    spare.forEach((e, i) => { const d = hops(e[0], e[1]); if (d > bd) { bd = d; best = i; } });
    const [e] = spare.splice(best, 1), A = rooms[e[0]], B = rooms[e[1]];
    link(e);
    shortcuts.push({ from: { ...A }, to: { ...B }, roomsSaved: bd - 1 });
  }

  // erode walls touching floor until roomy enough (never disconnects anything)
  let count = 0; for (const f of floor) count += f;
  const goal = Math.ceil(S * S * 0.45);
  for (let guard = 0; count < goal && guard < 200; guard++)
    for (let y = 1; y < S - 1 && count < goal; y++) for (let x = 1; x < S - 1 && count < goal; x++) {
      const i = y * S + x;
      if (!floor[i] && (floor[i - 1] || floor[i + 1] || floor[i - S] || floor[i + S]) && R() < 0.08) { floor[i] = 1; count++; }
    }

  // placement by true walking distance
  const walk = p => {
    const d = new Int32Array(S * S).fill(-1), q = new Int32Array(S * S); let t = 1;
    q[0] = p.y * S + p.x; d[q[0]] = 0;
    for (let h = 0; h < t; h++) for (const j of [q[h] - 1, q[h] + 1, q[h] - S, q[h] + S])
      if (floor[j] && d[j] < 0) { d[j] = d[q[h]] + 1; q[t++] = j; }
    return d;
  };
  const spawn = rooms[[0, n - 1, n * (n - 1), n * n - 1][ri(0, 3)]];
  const near = new Int32Array(S * S).fill(1 << 30);
  const absorb = p => { const d = walk(p); for (let i = 0; i < d.length; i++) near[i] = Math.min(near[i], d[i]); };
  const farthest = () => rooms.reduce((b, r) => near[r.y * S + r.x] > near[b.y * S + b.x] ? r : b);
  absorb(spawn);
  const boss = farthest(); absorb(boss);
  const shrines = [];
  for (let k = Math.max(3, Math.min(8, Math.round(S / 20))); k > 0; k--) { const s = farthest(); shrines.push({ ...s }); absorb(s); }

  // biomes: wobbly Voronoi; the site tiles are the points of interest, so all biomes exist
  const sites = [spawn, boss, ...shrines].map((p, i) => ({ ...p, b: i < 5 ? i + 1 : ri(1, 5) }));
  const p1 = R() * 6.28, p2 = R() * 6.28, amp = S / 30, f = 18 / S;
  const tiles = new Array(S * S).fill(0);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (floor[y * S + x]) {
    const wx = x + Math.sin(y * f + p1) * amp, wy = y + Math.sin(x * f + p2) * amp;
    let bd = Infinity, b = 1;
    for (const s of sites) { const d = (s.x - wx) ** 2 + (s.y - wy) ** 2; if (d < bd) { bd = d; b = s.b; } }
    tiles[y * S + x] = b;
  }
  for (const s of sites) tiles[s.y * S + s.x] = s.b;
  return { size: S, tiles, spawn: { ...spawn }, boss: { ...boss }, shrines, shortcuts };
}
