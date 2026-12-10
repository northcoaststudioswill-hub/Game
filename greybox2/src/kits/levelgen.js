/* LEVELGEN: levels from a seed, made of ordinary things, so the editor can move, change or delete any piece after.
   The same seed always gives the same level.

     dungeon   rooms joined by corridors; a start, enemies and loot in the rooms, the last room locked with its key
               somewhere before it, a flag to reach at the end
     town      blocks of buildings on a street grid, trees and lamps on the pavements, a shop on the square
     course    a run of platforms climbing into the air: gaps, ramps, moving platforms, coins, checkpoints, a flag on top
     arena     a ring of walls with cover, pillars, hearts, and enemies round the edge

   Game file (built at start, again each run: not written into the things list):
     "generate": { "kind": "dungeon", "seed": 7, "at": [0, 0], "size": 48 }   (or a list of them)
   The Generate sheet (F9, Menu > Generate) builds one where you stand, or at the editor's cursor, and those pieces go into
   the game file like anything placed by hand. kit.generate(kind, { seed, at, size, record, start }) -> { id, count, start },
   kit.levelSpecs(kind, opts) -> the things without placing them, kit.clearGenerated(id) (no id: all). Pieces of a level
   carry "gen": "<kind>:<seed>". Pieces whose kit is off are left out (no enemy kit: no enemies). */
GB.module('levelgen', { needs: ['level', 'ui', 'input', 'hero', 'motion'], uses: ['editor'] }, (gb) => {
  const L = gb.level, I = gb.input;
  const has = (t) => !!(gb.kit.thingDef && gb.kit.thingDef(t));
  function rng(seed) {   // mulberry32
    let a = (seed >>> 0) || 1;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (list) => list[Math.floor(r() * list.length)];
    r.chance = (p) => r() < p;
    return r;
  }
  const r1 = (v) => Math.round(v * 100) / 100;
  const WALLS = ['#8d949c', '#7d8a96', '#9a8f84'];

  // ---- dungeon: rooms on a grid of 2 m cells, joined in a chain by L-shaped corridors
  function dungeon(R, o) {
    const S = 2, N = Math.max(10, Math.round(o.size / S)), ox = o.at[0] - N * S / 2, oz = o.at[1] - N * S / 2;
    const grid = new Uint8Array(N * N), at = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? 0 : grid[j * N + i]);
    const rooms = [];
    for (let k = 0; k < 120 && rooms.length < Math.max(4, Math.round(N / 3.2)); k++) {
      const w = R.int(3, 6), d = R.int(3, 6), i = R.int(1, N - w - 2), j = R.int(1, N - d - 2);
      if (rooms.some((q) => i < q.i + q.w + 2 && i + w + 2 > q.i && j < q.j + q.d + 2 && j + d + 2 > q.j)) continue;
      rooms.push({ i, j, w, d, cx: i + (w >> 1), cz: j + (d >> 1) });
    }
    // a chain from the first room, nearest next each time: the last room is the far end
    const chain = [rooms.shift()];
    while (rooms.length) { const c = chain[chain.length - 1]; rooms.sort((a, b) => Math.hypot(a.cx - c.cx, a.cz - c.cz) - Math.hypot(b.cx - c.cx, b.cz - c.cz)); chain.push(rooms.shift()); }
    const inRoom = (q, i, j) => i >= q.i && i < q.i + q.w && j >= q.j && j < q.j + q.d;
    for (const q of chain) for (let j = q.j; j < q.j + q.d; j++) for (let i = q.i; i < q.i + q.w; i++) grid[j * N + i] = 1;
    let door = null;
    const carve = (a, b, last) => {
      let i = a.cx, j = a.cz; const path = [];
      const xFirst = R.chance(0.5);
      const stepX = () => { while (i !== b.cx) { i += Math.sign(b.cx - i); path.push([i, j, 'x']); } };
      const stepZ = () => { while (j !== b.cz) { j += Math.sign(b.cz - j); path.push([i, j, 'z']); } };
      if (xFirst) { stepX(); stepZ(); } else { stepZ(); stepX(); }
      for (const p of path) if (!grid[p[1] * N + p[0]]) grid[p[1] * N + p[0]] = 2;
      if (last) {   // the door: the last corridor cell before the last room
        for (let k = 0; k < path.length; k++) if (inRoom(b, path[k][0], path[k][1])) { const p = path[k - 1]; if (p && grid[p[1] * N + p[0]] === 2) door = p; break; }
      }
    };
    for (let k = 1; k < chain.length; k++) carve(chain[k - 1], chain[k], k === chain.length - 1);
    if (chain.length > 4) carve(chain[1], chain[chain.length - 3], false);   // one loop, away from the end
    const specs = [], tag = (s) => specs.push(s);
    const cx = (i) => r1(ox + i * S + S / 2), cz = (j) => r1(oz + j * S + S / 2);
    // walls: every empty cell touching a floor, merged into long blocks
    const wall = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (at(i, j)) continue;
      for (let dj = -1; dj <= 1 && !wall[j * N + i]; dj++) for (let di = -1; di <= 1; di++) if (at(i + di, j + dj)) { wall[j * N + i] = 1; break; }
    }
    const H = 3, col = R.pick(WALLS);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (wall[j * N + i] !== 1) continue;
      let w = 1; while (i + w < N && wall[j * N + i + w] === 1) w++;
      let d = 1; while (j + d < N) { let ok = true; for (let k = 0; k < w; k++) if (wall[(j + d) * N + i + k] !== 1) { ok = false; break; } if (!ok) break; d++; }
      for (let jj = j; jj < j + d; jj++) for (let ii = i; ii < i + w; ii++) wall[jj * N + ii] = 2;
      tag({ type: 'box', at: [r1(ox + (i + w / 2) * S), 0, r1(oz + (j + d / 2) * S)], size: [w * S, H, d * S], color: col });
    }
    const first = chain[0], last = chain[chain.length - 1];
    const start = [cx(first.cx), 0, cz(first.cz)];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-start' });
    const lockName = 'gen' + o.seed;
    if (door && has('door') && has('key') && chain.length > 2) {
      tag({ type: 'door', at: [cx(door[0]), cz(door[1])], w: S, h: H, alongX: door[2] === 'z', lock: lockName, id: 'gen-door' });
      const kr = chain[R.int(1, chain.length - 2)];
      tag({ type: 'key', name: lockName, at: [cx(kr.cx), 0.6, cz(kr.cz)] });
    }
    chain.forEach((q, k) => {
      if (k === 0) return;
      const spot = () => [cx(R.int(q.i, q.i + q.w - 1)), 0, cz(R.int(q.j, q.j + q.d - 1))];
      if (has('enemy') && k < chain.length - 1) {
        const n = R.int(1, Math.min(3, 1 + (k >> 1)));
        for (let e = 0; e < n; e++) tag({ type: 'enemy', kind: k > chain.length / 2 && R.chance(0.3) ? 'brute' : R.pick(['grunt', 'grunt', 'archer']), at: spot(), yaw: r1(R() * 6.28), area: [cx(q.i), cz(q.j), cx(q.i + q.w - 1), cz(q.j + q.d - 1)] });
      }
      if (has('pickup')) for (let c = R.int(0, 2); c > 0; c--) tag({ type: 'pickup', what: R.chance(0.8) ? 'coin' : R.pick(['herb', 'gem', 'scrap']), at: spot(), n: R.int(1, 5) });
      if (has('heart') && R.chance(0.3)) tag({ type: 'heart', at: spot(), amount: 25 });
    });
    if (has('flag')) tag({ type: 'flag', at: [cx(last.cx), 0, cz(last.cz)] });
    return { specs, start, extent: [ox, oz, ox + N * S, oz + N * S], rooms: chain.length };
  }

  // ---- town: blocks on a street grid
  function town(R, o) {
    const B = 16, ROAD = 8, n = Math.max(1, Math.round(o.size / (B + ROAD))), span = n * (B + ROAD) - ROAD;
    const ox = o.at[0] - span / 2, oz = o.at[1] - span / 2, specs = [], tag = (s) => specs.push(s);
    const square = [n >> 1, n >> 1];
    for (let bj = 0; bj < n; bj++) for (let bi = 0; bi < n; bi++) {
      const x0 = ox + bi * (B + ROAD), z0 = oz + bj * (B + ROAD);
      tag({ type: 'box', at: [r1(x0 + B / 2), 0, r1(z0 + B / 2)], size: [B, 0.15, B], color: '#b9bcbf', surface: 'concrete' });   // the pavement
      if (bi === square[0] && bj === square[1]) {   // the square: a shop and trees
        if (has('shop')) tag({ type: 'shop', at: [r1(x0 + B / 2), 0.15, r1(z0 + B / 2 - 2)], yaw: 0, name: 'Market' });
        if (has('tree')) for (const q of [[2.5, 2.5], [B - 2.5, 2.5], [2.5, B - 2.5], [B - 2.5, B - 2.5]]) tag({ type: 'tree', at: [r1(x0 + q[0]), 0.15, r1(z0 + q[1])] });
        if (has('checkpoint')) tag({ type: 'checkpoint', at: [r1(x0 + B / 2), 0.15, r1(z0 + B / 2 + 3)], id: 'gen-square' });
        continue;
      }
      const split = R.chance(0.6), parts = split ? [[1, 1, B / 2 - 0.5, B - 1], [B / 2 + 0.5, 1, B - 1, B - 1]] : [[1.5, 1.5, B - 1.5, B - 1.5]];
      for (const p of parts) {
        const h = R.int(2, 7) * 3;
        if (has('building')) tag({ type: 'building', area: [r1(x0 + p[0]), r1(z0 + p[1]), r1(x0 + p[2]), r1(z0 + p[3])], height: h });
        else tag({ type: 'box', at: [r1(x0 + (p[0] + p[2]) / 2), 0.15, r1(z0 + (p[1] + p[3]) / 2)], size: [r1(p[2] - p[0]), h, r1(p[3] - p[1])], color: R.pick(WALLS), climb: true });
      }
      if (has('lamp') && R.chance(0.7)) tag({ type: 'lamp', at: [r1(x0 - 0.8), r1(z0 + B / 2)] });
      if (has('tree') && R.chance(0.5)) tag({ type: 'tree', at: [r1(x0 + B / 2), 0, r1(z0 - 1.2)] });
    }
    const sq = [ox + square[0] * (B + ROAD) + B / 2, oz + square[1] * (B + ROAD) + B / 2 + 3];
    return { specs, start: [r1(sq[0]), 0.15, r1(sq[1])], extent: [ox, oz, ox + span, oz + span], blocks: n * n };
  }

  // ---- course: platforms climbing away in a wandering line
  function course(R, o) {
    const steps = Math.max(8, Math.round(o.size / 3)), specs = [], tag = (s) => specs.push(s);
    let x = o.at[0], z = o.at[1], y = 0, yaw = R() * 6.28;
    const pad = (px, top, pz, w, d, col) => tag({ type: 'box', at: [r1(px), r1(top - 0.4), r1(pz)], size: [r1(w), 0.4, r1(d)], color: col || '#9fa8b3' });
    pad(x, 0.4, z, 5, 5, '#ffb020'); y = 0.4;
    const start = [r1(x), 0.4, r1(z)];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-course0' });
    let minX = x, maxX = x, minZ = z, maxZ = z;
    for (let k = 1; k <= steps; k++) {
      yaw += (R() - 0.5) * 1.2;
      const kind = k === steps ? 'end' : R.pick(['pad', 'pad', 'pad', 'gap', 'ramp', 'mover', 'stairs']);
      const gap = kind === 'gap' ? R.int(3, 4) : kind === 'mover' ? 7 : R.int(2, 3);
      const dx = Math.sin(yaw), dz = Math.cos(yaw);
      const rise = kind === 'ramp' ? 0 : R.int(-1, 3) * 0.4;
      const nx = x + dx * (gap + 3), nz = z + dz * (gap + 3), ny = Math.max(0.4, y + rise);
      if (kind === 'mover' && has('mover')) {
        const mx = x + dx * 5, mz = z + dz * 5;
        tag({ type: 'mover', size: [2.6, 0.3, 2.6], from: [r1(mx - dx * 1.5), r1(y - 0.3), r1(mz - dz * 1.5)], to: [r1(mx + dx * 1.5), r1(ny - 0.3), r1(mz + dz * 1.5)], period: 4, wait: 0.8, color: '#5ad1ff' });
      }
      if (kind === 'ramp') {   // a ramp up to a higher pad, laid along the nearest axis
        const ax = Math.abs(dx) > Math.abs(dz), dir = ax ? (dx > 0 ? '+x' : '-x') : (dz > 0 ? '+z' : '-z');
        const h = 1.6, mx = x + (ax ? Math.sign(dx) * 4.5 : 0), mz = z + (ax ? 0 : Math.sign(dz) * 4.5);
        tag({ type: 'ramp', at: [r1(mx), r1(y), r1(mz)], size: [3, h, 4], dir });
        x = mx + (ax ? Math.sign(dx) * 4 : 0); z = mz + (ax ? 0 : Math.sign(dz) * 4); y += h;
        pad(x, y, z, 4, 4);
      } else if (kind === 'stairs') {
        for (let s = 1; s <= 3; s++) pad(x + dx * s * 1.6, y + s * 0.4, z + dz * s * 1.6, 1.8, 1.8, '#c4ccd4');
        x += dx * 6.4; z += dz * 6.4; y += 1.6; pad(x, y, z, 3.5, 3.5);
      } else {
        x = nx; z = nz; y = ny;
        pad(x, y, z, kind === 'end' ? 5 : R.int(2, 4) + 0.5, kind === 'end' ? 5 : R.int(2, 4) + 0.5, kind === 'end' ? '#ffb020' : undefined);
      }
      if (has('pickup') && R.chance(0.5)) tag({ type: 'pickup', what: 'coin', at: [r1(x), r1(y), r1(z)], n: 1 });
      if (has('checkpoint') && k % 6 === 0 && k < steps) tag({ type: 'checkpoint', at: [r1(x), r1(y), r1(z)], id: 'gen-course' + k });
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    if (has('flag')) tag({ type: 'flag', at: [r1(x), r1(y), r1(z)] });
    return { specs, start, extent: [minX - 6, minZ - 6, maxX + 6, maxZ + 6], top: r1(y) };
  }

  // ---- arena: a ring wall, cover, enemies round the edge
  function arena(R, o) {
    const rad = Math.max(10, o.size / 2), specs = [], tag = (s) => specs.push(s), [ax, az] = o.at;
    const segs = Math.round(rad * 0.9), col = R.pick(WALLS);
    for (let k = 0; k < segs; k++) {   // blocks round the ring (each turned square to the axes: their size covers the arc)
      const a = (k + 0.5) / segs * Math.PI * 2, len = 2 * Math.PI * rad / segs + 0.6;
      const w = Math.abs(Math.cos(a)) * len + Math.abs(Math.sin(a)) * 1, d = Math.abs(Math.sin(a)) * len + Math.abs(Math.cos(a)) * 1;
      tag({ type: 'box', at: [r1(ax + Math.sin(a) * rad), 0, r1(az + Math.cos(a) * rad)], size: [r1(Math.max(1, w)), 2.5, r1(Math.max(1, d))], color: col });
    }
    for (let k = 0, n = R.int(5, 9); k < n; k++) {
      const a = R() * 6.28, d = R() * (rad - 4) + 2.5, tall = R.chance(0.35);
      tag({ type: 'box', at: [r1(ax + Math.sin(a) * d), 0, r1(az + Math.cos(a) * d)], size: tall ? [1.2, 4, 1.2] : [r1(R.int(2, 4)), 1.1, 1], color: tall ? '#c4ccd4' : '#8b6f4e', climb: tall });
    }
    // nothing starts inside the cover: step round the ring (then inwards) until clear of every box
    const inBox = (x, z, pad) => specs.some((q) => q.type === 'box' && Math.abs(x - q.at[0]) < q.size[0] / 2 + pad && Math.abs(z - q.at[2]) < q.size[2] / 2 + pad);
    const clear = (a, d, pad) => { for (let i = 0; i < 24; i++) { const aa = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.12, dd = d - Math.floor(i / 8) * 1.2, x = ax + Math.sin(aa) * dd, z = az + Math.cos(aa) * dd; if (!inBox(x, z, pad)) return [r1(x), r1(z), aa]; } return [r1(ax + Math.sin(a) * d), r1(az + Math.cos(a) * d), a]; };
    if (has('heart')) for (let k = 0; k < 2; k++) { const p = clear(R() * 6.28, rad * 0.5, 0.5); tag({ type: 'heart', at: [p[0], 0, p[1]], amount: 30, respawn: 20 }); }
    if (has('enemy')) for (let k = 0, n = R.int(3, 5); k < n; k++) {
      const p = clear(k / n * Math.PI * 2 + R() * 0.5, rad - 3, 0.7);
      tag({ type: 'enemy', kind: R.pick(['grunt', 'grunt', 'archer', 'brute']), at: [p[0], 0, p[1]], yaw: r1(p[2] + Math.PI), area: [r1(ax - rad + 2), r1(az - rad + 2), r1(ax + rad - 2), r1(az + rad - 2)] });
    }
    const start = [ax, 0, az];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-arena' });
    return { specs, start, extent: [ax - rad - 2, az - rad - 2, ax + rad + 2, az + rad + 2] };
  }
  const KINDS = { dungeon, town, course, arena };
  const SIZES = { dungeon: 48, town: 72, course: 40, arena: 30 };

  // ---- materials (core/materials): each kind's own floor and block textures; the coloured marks (start, finish,
  // moving platforms) keep their colours so they still read at a glance
  const STYLE = {
    dungeon: { floor: 'cobble', box: 'stone' }, keep: { floor: 'stone', box: 'brick' }, maze: { floor: 'dirt', box: 'hedge' },
    town: { floor: 'asphalt', box: 'concrete' }, arena: { floor: 'sand', box: 'stone', colors: { '#8b6f4e': 'planks', '#c4ccd4': 'stone' } },
    island: { floor: 'water', box: 'grass', colors: { '#d9c48f': 'sand', '#9a9389': 'stone', '#8a8f96': 'stone' } },
    course: { floor: 'grass', box: 'concrete' }, tower: { floor: 'grass', box: 'brick', colors: { '#c4ccd4': 'planks', '#c47a4a': 'planks' } },
    skycourse: { floor: 'meadow', box: 'stone' }, obstacle: { floor: 'grass', box: 'tiles', colors: { '#c7ab8a': 'planks', '#bfe3f2': 'ice', '#5d636a': 'metal', '#7b8189': 'metal' } },
    rooftops: { floor: 'asphalt', box: 'concrete', colors: { '#9a6a5a': 'brick', '#c7ab8a': 'planks', '#7b8189': 'brick', '#b9b1a3': 'brick' } }
  };
  const KEEP_COLOUR = ['#ffb020', '#5ad1ff', '#86a873', '#ffd166'];
  function dress(kind, out) {
    const st = STYLE[kind]; if (!st) return;
    for (const q of out.specs) {
      if ((q.type !== 'box' && q.type !== 'ramp') || q.material) continue;
      const c = String(q.color || '').toLowerCase();
      if (KEEP_COLOUR.includes(c) || q.climb) continue;
      q.material = (st.colors && st.colors[c]) || st.box;
    }
    const e = out.extent; if (st.floor && e) out.specs.unshift({ type: 'floor', area: [e[0], e[1], e[2], e[3]], material: st.floor });
  }
  function levelSpecs(kind, opts) {
    const make = KINDS[kind]; if (!make) throw new Error('levelgen: kind is one of ' + Object.keys(KINDS).join(', '));
    const o = Object.assign({ seed: 1, at: [0, 0], size: SIZES[kind] }, opts || {});
    if (o.at.length === 3) o.at = [o.at[0], o.at[2]];
    const out = make(rng(o.seed * 7919 + kind.length), o), id = kind + ':' + o.seed;
    if (o.materials !== false && gb.things && gb.things('floor')) dress(kind, out);
    for (const s of out.specs) s.gen = id;
    return Object.assign(out, { id, kind, seed: o.seed });
  }
  const BUILT = [];   // { id, specs }
  function generate(kind, opts) {
    opts = opts || {};
    const out = levelSpecs(kind, opts), [x0, z0, x1, z1] = out.extent, rm = L.room;
    if (x0 < rm.x0 || z0 < rm.z0 || x1 > rm.x1 || z1 > rm.z1) L.setRoom({ x0: Math.min(rm.x0, Math.floor(x0 - 4)), z0: Math.min(rm.z0, Math.floor(z0 - 4)), x1: Math.max(rm.x1, Math.ceil(x1 + 4)), z1: Math.max(rm.z1, Math.ceil(z1 + 4)) });
    const record = opts.record !== false;
    for (const s of out.specs) gb.place(s, { record });
    BUILT.push({ id: out.id, specs: out.specs });
    if (opts.start !== false) { const h = gb.hero.hero; if (h) gb.motion.teleport(h, out.start[0], out.start[1] + 0.1, out.start[2]); }
    gb.emit('generated', out.id, out.specs.length);
    return { id: out.id, count: out.specs.length, start: out.start, rooms: out.rooms, blocks: out.blocks, top: out.top };
  }
  function clearGenerated(id) {
    let n = 0;
    for (const r of gb.placed()) if (r.spec.gen && (!id || r.spec.gen === id)) { gb.unplace(r.spec); n++; }
    for (let i = BUILT.length - 1; i >= 0; i--) if (!id || BUILT[i].id === id) BUILT.splice(i, 1);
    return n;
  }
  // ---- from the game file: built fresh each run, not written into the things list
  gb.on('started', () => { for (const g of [].concat(gb.config.generate || [])) generate(g.kind, Object.assign({ record: false, start: g.start !== undefined ? g.start : false }, g)); });

  // ---- the Generate sheet
  const sheet = gb.ui.sheet('gensheet', 'Generate a level', () => render(), { top: true });
  const G = { kind: 'dungeon', seed: 1, size: 1 };
  function render() {
    const b = (a, label, on) => '<button type="button" data-a="' + a + '" class="' + (on ? 'on' : '') + '">' + label + '</button>';
    sheet.body.innerHTML =
      '<div class="row">' + Object.keys(KINDS).map((k) => b('kind:' + k, k.charAt(0).toUpperCase() + k.slice(1), G.kind === k)).join('') + '</div>' +
      '<div class="row">Seed ' + b('seed:-', '−') + ' <b>' + G.seed + '</b> ' + b('seed:+', '+') + b('seed:r', 'Random') + ' Size ' + ['Small', 'Medium', 'Large'].map((s, i) => b('size:' + i, s, G.size === i)).join('') + '</div>' +
      '<div class="row">' + b('build', 'Build it here') + b('clear', 'Clear generated') + '</div>' +
      '<p class="note">Builds round ' + (gb.kit.editing && gb.kit.editing() ? 'the cursor' : 'where you stand') + '. The pieces go into the game file: change them in the editor (F2), then Save file. ' + BUILT.length + ' built so far.</p>';
  }
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const [a, v] = el.dataset.a.split(':');
    if (a === 'kind') G.kind = v;
    if (a === 'seed') G.seed = v === 'r' ? 1 + Math.floor(Math.random() * 9999) : Math.max(1, G.seed + (v === '+' ? 1 : -1));
    if (a === 'size') G.size = +v;
    if (a === 'build') {
      const p = gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos;
      const r = generate(G.kind, { seed: G.seed, size: Math.round(SIZES[G.kind] * [0.7, 1, 1.4][G.size]), at: [Math.round(p.x), Math.round(p.z)], start: !(gb.kit.editing && gb.kit.editing()) });
      gb.ui.toast('Built ' + G.kind + ' ' + G.seed + ': ' + r.count + ' pieces');
    }
    if (a === 'clear') gb.ui.toast('Removed ' + clearGenerated() + ' pieces');
    render();
  });
  I.action('generate', { keys: ['F9'], hint: 'generate a level', players: 'one', touch: { label: 'Generate', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('generate')) sheet.toggle(); });
  // other kits add kinds: gb.levelgen.addKind(name, (R, o) => ({ specs, start, extent }), size)
  const addKind = (name, make, size) => { KINDS[name] = make; SIZES[name] = size || 40; };
  return { KINDS, levelSpecs, generate, clearGenerated, rng, addKind, has, r1,
    kit: {
      generate: (kind, opts) => generate(kind, opts), levelSpecs: (kind, opts) => levelSpecs(kind, opts).specs, clearGenerated: (id) => clearGenerated(id),
      levelKinds: () => Object.keys(KINDS), generated: () => BUILT.map((b) => ({ id: b.id, count: b.specs.length }))
    } };
});
