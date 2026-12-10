/* MAPKINDS: more kinds of level for the generator (kits/levelgen), from the owner's other games, rebuilt from ordinary
   pieces so the editor can change any of them.

     maze       a walled maze carved from the middle, an entrance in the south, the goal flag in the middle, coins in
                the dead ends (from the open-world platformer's maze)
     island     a hilly island: a flat green in the middle, slopes down to a wobbly shore, one mountain, trees and
                rocks scattered where it is walkable, gems to find (from the god game's seeded island)
     tower      a spiral climb round a tall core: platforms rising round it, some moving, some narrow, checkpoints,
                a flag on top (from the open-world platformer's spiral mountain)
     skycourse  stepping stones in the sky that wander off and turn back: moving and bouncing stones, false forks,
                a checkpoint every seventh stone (from the open-world platformer's sky course)
     rooftops   a run across roofs of different heights: gaps to jump, planks over the wide ones, chimneys, tanks,
                ladders back up, a bell tower at the end (from the fantasy action game's rooftops)

     keep       a lock-and-key dungeon: a path of rooms from the entrance to the boss, two doors locked with keys found in
                side rooms, the boss door opened by the key the miniboss guards, treasure rooms off the path; every
                layout is proved finishable before it is used. Rooms come from 18 hand-made templates (pillars, statues,
                braziers, pits with bridges, barriers to break) (from the sailing adventure's dungeons)
     obstacle   one of 45 obstacle courses written as a list of moves (run, bridge, turn, rest, jump, seesaw, sweeper,
                spur, end ...), from the tilt-platformer's course kit at half scale for a runner. "course": "<id>" picks
                one (kit.obstacleCourses() lists them with their theme and difficulty), else the seed picks one.

   "generate": { "kind": "maze", "seed": 3, "size": 50 }, or the Generate sheet, or kit.generate('island', ...). */
GB.module('mapkinds', { needs: ['levelgen'], uses: ['library'] }, (gb) => {
  const LG = gb.levelgen, has = LG.has, r1 = LG.r1;

  // ---- maze: depth-first carving on a grid of cells
  function maze(R, o) {
    const C = 5, N = Math.max(5, Math.min(15, Math.round(o.size / C) | 1)), H = 3, T = 0.5, specs = [], tag = (s) => specs.push(s);
    const ox = o.at[0] - N * C / 2, oz = o.at[1] - N * C / 2, col = R.pick(['#8d949c', '#7d8a96', '#9a8f84']);
    const east = [], south = [];   // walls: east[j][i] between i and i+1, south[j][i] between j and j+1
    for (let j = 0; j < N; j++) { east.push(new Array(N).fill(true)); south.push(new Array(N).fill(true)); }
    const seen = new Uint8Array(N * N), mid = (N - 1) / 2, stack = [[mid, mid]];
    seen[mid * N + mid] = 1;
    while (stack.length) {
      const q = stack[stack.length - 1], i = q[0], j = q[1];
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => { const a = i + d[0], b = j + d[1]; return a >= 0 && b >= 0 && a < N && b < N && !seen[b * N + a]; });
      if (!opts.length) { stack.pop(); continue; }
      const d = R.pick(opts), a = i + d[0], b = j + d[1];
      if (d[0] === 1) east[j][i] = false; if (d[0] === -1) east[j][a] = false;
      if (d[1] === 1) south[j][i] = false; if (d[1] === -1) south[b][i] = false;
      seen[b * N + a] = 1; stack.push([a, b]);
    }
    // walls along z (between columns) and along x (between rows), joined into long boxes
    const run = (len, at, along) => tag({ type: 'box', at, size: along ? [len, H, T] : [T, H, len], color: col });
    for (let i = -1; i < N; i++) {   // vertical lines x = ox + (i + 1) * C
      let j0 = -1;
      for (let j = 0; j <= N; j++) {
        const wall = j < N && (i === -1 || i === N - 1 || east[j][i]);
        if (wall && j0 < 0) j0 = j;
        if (!wall && j0 >= 0) { run((j - j0) * C + T, [r1(ox + (i + 1) * C), 0, r1(oz + (j0 + j) * C / 2)], false); j0 = -1; }
      }
    }
    const door = Math.floor(N / 2);
    for (let j = -1; j < N; j++) {   // horizontal lines z = oz + (j + 1) * C; the entrance is in the last (south) line
      let i0 = -1;
      for (let i = 0; i <= N; i++) {
        const wall = i < N && (j === -1 || (j === N - 1 ? i !== door : south[j][i]));
        if (wall && i0 < 0) i0 = i;
        if (!wall && i0 >= 0) { run((i - i0) * C + T, [r1(ox + (i0 + i) * C / 2), 0, r1(oz + (j + 1) * C)], true); i0 = -1; }
      }
    }
    const cx = (i) => r1(ox + (i + 0.5) * C), cz = (j) => r1(oz + (j + 0.5) * C);
    const walls = (i, j) => (i === N - 1 || east[j][i] ? 1 : 0) + (i === 0 || east[j][i - 1] ? 1 : 0) + (j === N - 1 ? (i === door ? 0 : 1) : south[j][i] ? 1 : 0) + (j === 0 || south[j - 1][i] ? 1 : 0);
    let coins = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (walls(i, j) === 3 && !(i === mid && j === mid) && has('pickup') && coins < 12) { tag({ type: 'pickup', what: 'coin', at: [cx(i), 0, cz(j)], n: 2 }); coins++; }
    if (has('enemy') && o.foes !== false) for (let k = 0; k < Math.round(N / 4); k++) { const i = R.int(0, N - 1), j = R.int(0, Math.max(0, N - 3)); tag({ type: 'enemy', kind: 'biter', at: [cx(i), 0, cz(j)], area: [cx(i) - C, cz(j) - C, cx(i) + C, cz(j) + C] }); }
    if (has('flag')) tag({ type: 'flag', at: [cx(mid), 0, cz(mid)] });
    const start = [cx(door), 0, r1(oz + N * C + 3)];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-maze' });
    return { specs, start, extent: [ox - 2, oz - 2, ox + N * C + 2, oz + N * C + 6], cells: N };
  }

  // ---- island: a seeded height field built as terraces of 2 m columns
  function noise2(R) {   // value noise on a seeded lattice, smooth-stepped
    const P = new Float32Array(256); for (let k = 0; k < 256; k++) P[k] = R();
    const h = (i, j) => P[(i * 57 + j * 131) & 255];
    return (x, z) => {
      const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
      const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
      return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
    };
  }
  function island(R, o) {
    const rad = Math.max(12, o.size / 2), S = 2, STEP = 0.3, specs = [], tag = (s) => specs.push(s), ax = o.at[0], az = o.at[1];
    const n = noise2(R), w1 = R() * 6.28, w2 = R() * 6.28, ma = R() * 6.28, md = rad * (0.45 + R() * 0.15), mx = ax + Math.cos(ma) * md, mz = az + Math.sin(ma) * md, mh = 5 + R() * 3;
    const rim = (a) => rad * (0.82 + 0.1 * Math.sin(a * 2 + w1) + 0.07 * Math.sin(a * 5 + w2));
    const height = (x, z) => {
      const dx = x - ax, dz = z - az, d = Math.hypot(dx, dz), r = rim(Math.atan2(dz, dx));
      if (d > r) return -1;
      const k = d / r, green = Math.max(0, 1 - k / 0.3);
      let y = 0.3 + (1 - k * k) * 2.2 + (n(x / 9, z / 9) - 0.5) * 1.6;
      y = y * (1 - green) + 1.2 * green;                                  // the flat green
      y += mh * Math.exp(-((x - mx) ** 2 + (z - mz) ** 2) / (2 * (rad * 0.22) ** 2));   // the mountain
      y *= Math.min(1, (r - d) / 4 + 0.15);                               // slump to the shore
      return Math.max(STEP, Math.round(y / STEP) * STEP);
    };
    const n0 = Math.ceil(rad / S) + 1, cols = [];
    for (let j = -n0; j <= n0; j++) {   // one row of columns, equal heights joined
      let run = null;
      const flush = () => { if (run) { tag({ type: 'box', at: [r1(run.x0 + (run.n * S) / 2), 0, r1(run.z)], size: [run.n * S, r1(run.y), S], color: run.y > 4 ? '#9a9389' : run.y > 0.6 ? '#7fae5a' : '#d9c48f' }); run = null; } };
      for (let i = -n0; i <= n0; i++) {
        const x = ax + i * S, z = az + j * S, y = height(x, z);
        if (y > 0) cols.push([x, z, y]);
        if (y > 0 && run && run.y === y) run.n++;
        else { flush(); if (y > 0) run = { x0: x - S / 2, z, y, n: 1 }; }
      }
      flush();
    }
    // scatter: trees and rocks where it is fairly flat, gems to find; nothing on the green's centre
    const flat = (x, z, y) => [[S, 0], [-S, 0], [0, S], [0, -S]].every((d) => Math.abs(height(x + d[0], z + d[1]) - y) <= STEP);
    const used = [];
    const free = (x, z, r) => Math.hypot(x - ax, z - az) > 5 && used.every((u) => Math.hypot(u[0] - x, u[1] - z) > r);
    for (let k = 0; k < cols.length && used.length < Math.round(cols.length / 7); k++) {
      const c = R.pick(cols), x = c[0], z = c[1], y = c[2];
      if (!flat(x, z, y) || !free(x, z, 3)) continue;
      used.push([x, z]);
      if (y > 4 || R.chance(0.3)) tag({ type: 'box', at: [r1(x), r1(y), r1(z)], size: [1.4, 0.9, 1.2], color: '#8a8f96' });
      else if (has('tree')) tag({ type: 'tree', at: [r1(x), r1(y), r1(z)] });
    }
    if (has('pickup')) for (let k = 0, g = 0; k < 200 && g < 8; k++) { const c = R.pick(cols); if (!free(c[0], c[1], 2)) continue; used.push([c[0], c[1]]); tag({ type: 'pickup', what: 'gem', at: [r1(c[0]), r1(c[2]), r1(c[1])], n: 1 }); g++; }
    if (has('flag')) tag({ type: 'flag', at: [r1(mx), r1(height(mx, mz)), r1(mz)] });
    const start = [ax, height(ax, az), az];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-island' });
    return { specs, start, extent: [ax - rad - 2, az - rad - 2, ax + rad + 2, az + rad + 2], top: r1(mh) };
  }

  // ---- tower: platforms spiralling up round a core
  function tower(R, o) {
    const specs = [], tag = (s) => specs.push(s), ax = o.at[0], az = o.at[1], n = Math.max(16, Math.round(o.size * 0.8)), rise = 0.85;
    const core = 3.2, H = n * rise + 2, col = R.pick(['#8d949c', '#9a8f84']);
    tag({ type: 'box', at: [ax, 0, az], size: [core * 2, r1(H), core * 2], color: col });
    let a = R() * 6.28, y = 0;
    const ring = (yy) => core + 2.4 + Math.max(0, 1.6 - yy / H * 1.6);
    let last = null;
    for (let k = 1; k <= n; k++) {
      const r = ring(y), kind = k === n ? 'top' : k % 8 === 0 ? 'rest' : R.pick(['pad', 'pad', 'pad', 'narrow', 'mover']);
      a += 2.6 / r; y += rise;
      const x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r, at = [r1(x), r1(y - 0.3), r1(z)];
      if (kind === 'mover' && has('mover')) {
        const t = [-Math.sin(a), Math.cos(a)];
        tag({ type: 'mover', size: [2, 0.3, 2], from: [r1(x - t[0] * 0.8), r1(y - 0.3), r1(z - t[1] * 0.8)], to: [r1(x + t[0] * 0.8), r1(y - 0.3), r1(z + t[1] * 0.8)], period: 3, wait: 0.6, color: '#5ad1ff' });
      } else {
        const w = kind === 'narrow' ? 0.9 : kind === 'rest' || kind === 'top' ? 3.4 : 2.2;
        tag({ type: 'box', at, size: [w, 0.3, w], color: kind === 'top' ? '#ffb020' : kind === 'narrow' ? '#c47a4a' : '#c4ccd4' });
      }
      if (kind === 'rest' && has('checkpoint')) tag({ type: 'checkpoint', at: [r1(x), r1(y), r1(z)], id: 'gen-tower' + k });
      if (has('pickup') && R.chance(0.3)) tag({ type: 'pickup', what: 'coin', at: [r1(x), r1(y + 0.6), r1(z)], n: 1 });
      last = [r1(x), r1(y), r1(z)];
    }
    if (has('flag')) tag({ type: 'flag', at: last });
    const sa = a - (n * 2.6 / ring(0)) - 0.6, start = [r1(ax + Math.cos(sa) * (core + 4)), 0, r1(az + Math.sin(sa) * (core + 4))];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-tower0' });
    const e = core + 6;
    return { specs, start, extent: [ax - e, az - e, ax + e, az + e], top: last[1] };
  }

  // ---- skycourse: stepping stones that wander and turn back towards the middle
  function skycourse(R, o) {
    const specs = [], tag = (s) => specs.push(s), ax = o.at[0], az = o.at[1], n = Math.max(14, Math.round(o.size / 2)), far = o.size * 0.6;
    let x = ax, z = az, y = 0.4, h = R() * 6.28;
    tag({ type: 'box', at: [x, 0, z], size: [5, 0.4, 5], color: '#ffb020' });
    const start = [x, 0.4, z];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-sky0' });
    let minX = x, maxX = x, minZ = z, maxZ = z;
    for (let k = 1; k <= n; k++) {
      if (Math.hypot(x - ax, z - az) > far) h = Math.atan2(az - z, ax - x) + (R() - 0.5) * 0.8; else h += (R() - 0.5) * 1.1;
      const step = 4.4 + R() * 1.2, kind = k === n ? 'end' : R.pick(['stone', 'stone', 'stone', 'mover', 'bounce', 'fork']);
      x += Math.cos(h) * step; z += Math.sin(h) * step; y = Math.min(14, y + (kind === 'bounce' ? 0 : R.int(0, 2) * 0.4));
      if (kind === 'mover' && has('mover')) tag({ type: 'mover', size: [2.4, 0.3, 2.4], from: [r1(x), r1(y - 0.3), r1(z)], to: [r1(x), r1(y + 1.2), r1(z)], period: 3.5, wait: 0.8, color: '#5ad1ff' });
      else if (kind === 'bounce' && has('trampoline')) { tag({ type: 'trampoline', at: [r1(x), r1(y - 0.4), r1(z)], size: [2.4, 0.4, 2.4] }); y += 2.4; x += Math.cos(h) * 3; z += Math.sin(h) * 3; tag({ type: 'box', at: [r1(x), r1(y - 0.4), r1(z)], size: [3, 0.4, 3], color: '#c4ccd4' }); }
      else tag({ type: 'box', at: [r1(x), r1(y - 0.4), r1(z)], size: kind === 'end' ? [5, 0.4, 5] : [2.6, 0.4, 2.6], color: kind === 'end' ? '#ffb020' : '#9fa8b3' });
      if (kind === 'fork') {   // a false fork: a stone off to the side that leads nowhere (with a coin as the bait)
        const fh = h + (R.chance(0.5) ? 1 : -1) * 1.1, fx = x + Math.cos(fh) * 4.6, fz = z + Math.sin(fh) * 4.6;
        tag({ type: 'box', at: [r1(fx), r1(y - 0.4), r1(fz)], size: [2.2, 0.4, 2.2], color: '#9fa8b3' });
        if (has('pickup')) tag({ type: 'pickup', what: 'coin', at: [r1(fx), r1(y), r1(fz)], n: 3 });
      }
      if (k % 7 === 0 && k < n && has('checkpoint')) tag({ type: 'checkpoint', at: [r1(x), r1(y), r1(z)], id: 'gen-sky' + k });
      if (has('pickup') && R.chance(0.35)) tag({ type: 'pickup', what: 'coin', at: [r1(x), r1(y + 0.4), r1(z)], n: 1 });
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    if (has('flag')) tag({ type: 'flag', at: [r1(x), r1(y), r1(z)] });
    return { specs, start, extent: [minX - 6, minZ - 6, maxX + 6, maxZ + 6], top: r1(y) };
  }

  // ---- rooftops: a line of roofs to cross
  function rooftops(R, o) {
    const specs = [], tag = (s) => specs.push(s), ax = o.at[0], az = o.at[1], n = Math.max(5, Math.round(o.size / 8));
    let x = ax - o.size / 2, h = 7 + R.int(0, 2), first = null, last = null, z = az;
    for (let k = 0; k < n; k++) {
      const w = R.int(6, 10), d = R.int(8, 12), gap = k ? 1.4 + R() * 1.4 : 0;
      x += gap + w / 2;
      if (k) h = Math.max(5, Math.min(14, h + R.pick([-2, -1, -0.6, 0, 0.6, 1])));
      z = az + R.int(-2, 2);
      tag({ type: 'box', at: [r1(x), 0, z], size: [w, r1(h), d], color: R.pick(['#9aa0a7', '#b9b1a3', '#8f949a']) });
      tag({ type: 'box', at: [r1(x), r1(h), z - d / 2 + 0.15], size: [w, 0.4, 0.3], color: '#7b8189' });   // a low lip on the far edge
      if (has('ladder')) tag({ type: 'ladder', at: [r1(x), 0, r1(z + d / 2 + 0.1)], height: r1(h), alongX: true });   // the way back up
      if (R.chance(0.6)) tag({ type: 'box', at: [r1(x - w / 2 + 1.2), r1(h), z + 2], size: [0.8, 1.2, 0.8], color: '#9a6a5a' });   // chimney
      if (R.chance(0.4)) tag({ type: 'box', at: [r1(x + w / 2 - 1.6), r1(h), z - 2], size: [1.6, 1.4, 1.6], color: '#c7ab8a' });   // water tank
      if (k && gap > 2.2) tag({ type: 'box', at: [r1(x - w / 2 - gap / 2), r1(Math.min(h, last[1]) - 0.15), z], size: [r1(gap + 1), 0.15, 0.6], color: '#c7ab8a' });   // a plank
      if (has('pickup') && k < n - 1 && R.chance(0.6)) tag({ type: 'pickup', what: 'coin', at: [r1(x), r1(h), z], n: 2 });
      if (k && k % 3 === 0 && has('checkpoint')) tag({ type: 'checkpoint', at: [r1(x), r1(h), z], id: 'gen-roof' + k });
      if (!first) first = [r1(x), r1(h), z];
      last = [r1(x), r1(h), z];
      x += w / 2;
    }
    tag({ type: 'box', at: [last[0], last[1], last[2]], size: [2.4, 4, 2.4], color: '#b9b1a3', climb: true });   // bell tower
    if (has('flag')) tag({ type: 'flag', at: [last[0], r1(last[1] + 4), last[2]] });
    if (has('checkpoint')) tag({ type: 'checkpoint', at: first, id: 'gen-roof0' });
    return { specs, start: first, extent: [ax - o.size / 2 - 4, az - 10, x + 4, az + 10], top: r1(h + 4) };
  }


  // ---- obstacle: a course from a move list (the cursor walks forward, turning 90 degrees at a time)
  function obstacle(R, o) {
    const LIB = gb.library && gb.library.courses;
    if (!LIB) throw new Error('mapkinds: the library has no courses');
    const list = LIB.list, C = (o.course && list.find((q) => q.id === o.course)) || (o.difficulty ? R.pick(list.filter((q) => q.difficulty === o.difficulty).concat([])) || R.pick(list) : R.pick(list));
    const s = LIB.scale || 0.5, TH = 0.4, specs = [], tag = (q) => specs.push(q), WALL = 0.45;
    let px = 0, py = 0, pz = -4 * s, h = 0;
    const fwd = () => [-Math.round(Math.sin(h * Math.PI / 180)), -Math.round(Math.cos(h * Math.PI / 180))];
    const right = () => { const f = fwd(); return [-f[1], f[0]]; };
    const along = () => (Math.abs(fwd()[0]) > 0 ? 'x' : 'z');
    const pad = (cx, top, cz, len, w, col) => { const ax = along() === 'x'; tag({ type: 'box', at: [r1(cx), r1(top - TH), r1(cz)], size: ax ? [r1(len), TH, r1(w)] : [r1(w), TH, r1(len)], color: col || '#9fa8b3' }); };
    const wall = (cx, y0, cz, len, hgt, side, w) => {   // a low wall on one side ('l' or 'r') of a stretch centred at cx, cz
      const r = right(), k = side === 'r' ? 1 : -1, ax = along() === 'x', x = cx + r[0] * k * (w / 2 + 0.1), z = cz + r[1] * k * (w / 2 + 0.1);
      tag({ type: 'box', at: [r1(x), r1(y0), r1(z)], size: ax ? [r1(len), r1(hgt), 0.2] : [0.2, r1(hgt), r1(len)], color: '#7b8189' });
    };
    const coins = (n, L, dy) => { const f = fwd(); for (let i = 1; i <= n && has('pickup'); i++) { const t = i / (n + 1); tag({ type: 'pickup', what: 'coin', at: [r1(px + f[0] * L * t), r1(py + dy * t + 0.3), r1(pz + f[1] * L * t)], n: 1 }); } };
    // a deck from the cursor: flat -> box, sloped -> ramp; then the cursor moves to its end
    const deck = (L, dy, w, walls, col) => {
      L *= s; dy *= s; w *= s;
      const f = fwd(), cx = px + f[0] * L / 2, cz = pz + f[1] * L / 2, lo = Math.min(py, py + dy);
      if (Math.abs(dy) < 0.05) pad(cx, py, cz, L, w, col);
      else {
        const up = dy > 0 ? f : [-f[0], -f[1]], dir = (Math.abs(up[0]) ? (up[0] > 0 ? '+x' : '-x') : (up[1] > 0 ? '+z' : '-z'));
        tag({ type: 'ramp', at: [r1(cx), r1(lo - TH), r1(cz)], size: [r1(w), r1(Math.abs(dy) + TH), r1(L)], dir, color: col || '#9fa8b3' });
      }
      for (const sd of (walls === undefined ? 'lr' : walls).split('')) if (sd === 'l' || sd === 'r') wall(cx, lo, cz, L, Math.abs(dy) + WALL, sd, w);
      const start = [px, py, pz];
      px += f[0] * L; pz += f[1] * L; py += dy;
      return start;
    };
    pad(0, 0, 0, 8 * s, 8 * s, '#ffb020');
    const start = [0, 0, 0];
    let lowest = 0, cp = 0;
    const checkpoint = () => { if (has('checkpoint')) tag({ type: 'checkpoint', at: [r1(px), r1(py), r1(pz)], id: 'gen-obs' + (++cp) }); };
    for (const m of C.moves) {
      const k = m[0], o2 = (typeof m[m.length - 1] === 'object' && m[m.length - 1]) || {};
      if (k === 'run' || k === 'bridge' || k === 'ice' || k === 'belt' || k === 'pipe') {
        const L = m[1], dy = typeof m[2] === 'number' ? m[2] : 0, w = o2.w || (k === 'bridge' ? 2.8 : k === 'belt' ? 4.4 : k === 'pipe' ? 9.6 : 5);
        const a = [px, py, pz];
        deck(L, dy, w, k === 'bridge' ? '' : o2.walls !== undefined ? o2.walls : 'lr', k === 'ice' ? '#bfe3f2' : k === 'belt' ? '#5d636a' : undefined);
        if (o2.c) { const save = [px, py, pz]; px = a[0]; py = a[1]; pz = a[2]; coins(o2.c, L * s, dy * s); px = save[0]; py = save[1]; pz = save[2]; }
      } else if (k === 'seesaw' || k === 'rock') {
        const L = m[1] * s, w = (o2.w || 4.4) * s, f = fwd(), cx = px + f[0] * L / 2, cz = pz + f[1] * L / 2;
        if (k === 'seesaw' && along() === 'x' && has('seesaw')) { tag({ type: 'seesaw', at: [r1(cx), r1(py - 0.11), r1(cz)], length: r1(L), width: r1(w) }); px += f[0] * L; pz += f[1] * L; py -= 1.3 * s; }
        else deck(m[1], 0, o2.w || 4.4, '', '#c7ab8a');
      } else if (k === 'rest') {
        deck(m[1], 0, o2.w || 9, 'lr'); checkpoint();
      } else if (k === 'turn') {
        const W = (o2.w || 7) * s, f = fwd(), cx = px + f[0] * W / 2, cz = pz + f[1] * W / 2;
        pad(cx, py, cz, W, W);
        const turnL = m[1] === 'L';
        tag({ type: 'box', at: [r1(cx + f[0] * (W / 2 + 0.1)), r1(py), r1(cz + f[1] * (W / 2 + 0.1))], size: Math.abs(f[0]) ? [0.2, WALL, r1(W)] : [r1(W), WALL, 0.2], color: '#7b8189' });   // far wall
        h += turnL ? 90 : -90;
        const g = fwd(); px = cx + g[0] * W / 2; pz = cz + g[1] * W / 2;
        if (o2.c && has('pickup')) tag({ type: 'pickup', what: 'coin', at: [r1(cx), r1(py + 0.3), r1(cz)], n: 1 });
      } else if (k === 'sweep') {
        const S = (o2.size || 10) * s, f = fwd(), cx = px + f[0] * S / 2, cz = pz + f[1] * S / 2;
        deck(o2.size || 10, 0, o2.size || 10, 'lr');
        if (has('wreckingball')) tag({ type: 'wreckingball', at: [r1(cx), r1(py + 5), r1(cz)], length: 4.3, swing: 0.9 });
      } else if (k === 'jump') {
        const gap = o2.gap !== undefined ? o2.gap : 8, drop = o2.drop !== undefined ? o2.drop : 8;
        deck(o2.app !== undefined ? o2.app : 18, o2.appDrop !== undefined ? o2.appDrop : -4, 5, 'lr');
        deck(4, 0.8, 5, '', '#ffb020');   // the kicker
        const f = fwd(), dropM = drop * s, gapM = Math.min(gap * s, 3.4 + Math.min(1.6, dropM * 0.35));
        px += f[0] * gapM; pz += f[1] * gapM; py -= dropM;
        const a = [px, py, pz], land = o2.land !== undefined ? o2.land : 22, ld = o2.landDrop !== undefined ? o2.landDrop : -0.6;
        deck(land, ld, o2.w || 6, 'lr');
        if (o2.c !== 0) { const save = [px, py, pz]; px = a[0]; py = a[1]; pz = a[2]; coins(o2.c || 1, land * s, ld * s); px = save[0]; py = save[1]; pz = save[2]; }
      } else if (k === 'spur') {
        const f = fwd(), r = right(), sd = m[1] === 'L' ? -1 : 1, len = (m[2] || 7) * s, P = 6 * s, cx = px + f[0] * P / 2, cz = pz + f[1] * P / 2;
        pad(cx, py, cz, P, P);
        const bx = cx + r[0] * sd * (P / 2 + len / 2), bz = cz + r[1] * sd * (P / 2 + len / 2), cross = Math.abs(f[0]) ? 'z' : 'x';
        tag({ type: 'box', at: [r1(bx), r1(py - TH), r1(bz)], size: cross === 'x' ? [r1(len), TH, r1(4 * s)] : [r1(4 * s), TH, r1(len)], color: '#9fa8b3' });
        if (has('pickup')) tag({ type: 'pickup', what: 'coin', at: [r1(bx + r[0] * sd * len / 2), r1(py + 0.4), r1(bz + r[1] * sd * len / 2)], n: 3 });
        px += f[0] * P; pz += f[1] * P;
      } else if (k === 'end') {
        const W = (o2.w || 11) * s, Lh = 14 * s, f = fwd(), cx = px + f[0] * Lh / 2, cz = pz + f[1] * Lh / 2;
        pad(cx, py, cz, Lh, W, '#ffb020');
        if (has('flag')) tag({ type: 'flag', at: [r1(cx), r1(py), r1(cz)] });
        px = cx; pz = cz;
      }
      lowest = Math.min(lowest, py);
    }
    // lift the whole course so its lowest deck stands above the floor
    const lift = Math.max(0, -lowest + 1.2);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const q of specs) {
      for (const key of ['at', 'from', 'to']) if (q[key]) { q[key][1] = r1(q[key][1] + lift); q[key][0] = r1(q[key][0] + o.at[0]); q[key][2] = r1(q[key][2] + o.at[1]); x0 = Math.min(x0, q[key][0]); x1 = Math.max(x1, q[key][0]); z0 = Math.min(z0, q[key][2]); z1 = Math.max(z1, q[key][2]); }
    }
    const st = [r1(start[0] + o.at[0]), r1(start[1] + lift), r1(start[2] + o.at[1])];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: st, id: 'gen-obs0' });
    if (lift > 0.5) tag({ type: 'box', at: [st[0], 0, st[2]], size: [2, r1(lift - TH), 2], color: '#86a873', climb: true });   // a climbable post up to the start
    return { specs, start: st, extent: [x0 - 8, z0 - 8, x1 + 8, z1 + 8], top: r1(lift), course: C.id, label: C.label };
  }


  // ---- keep: a lock-and-key dungeon from room templates
  function keep(R, o) {
    const LIB = gb.library && gb.library.dungeon;
    if (!LIB) throw new Error('mapkinds: the library has no dungeon rooms');
    const GW = 5, GH = 4, TL = 1.6, RW = 11 * TL, RD = 9 * TL, GAP = 4, CW = RW + GAP, CD = RD + GAP, H = 3.2;
    const D = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }, OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
    const dirOf = (a, b) => (b.x > a.x ? 'E' : b.x < a.x ? 'W' : b.y > a.y ? 'S' : 'N');
    let rooms = null, links = null;
    for (let att = 0; att < 300 && !rooms; att++) {
      const rs = [{ id: 0, x: 2, y: GH - 1, type: 'entrance' }], ls = [];
      const at = (x, y) => rs.find((q) => q.x === x && q.y === y);
      const free = (q) => Object.values(D).map((d) => ({ x: q.x + d[0], y: q.y + d[1] })).filter((p) => p.x >= 0 && p.y >= 0 && p.x < GW && p.y < GH && !at(p.x, p.y));
      let cur = rs[0], ok = true;
      while (rs.length < 7) {
        const opts = free(cur).map((p) => ({ p, k: (p.y - cur.y) * 0.7 + (R() - 0.5) * 1.8 })).sort((a, b) => a.k - b.k);
        if (!opts.length) { ok = false; break; }
        const i = rs.length, n = Object.assign(opts[0].p, { id: i, type: i === 6 ? 'boss' : i === 5 ? 'miniboss' : 'path' });
        rs.push(n); ls.push({ a: cur.id, b: n.id, lock: i === 3 || i === 5 ? 'key' : i === 6 ? 'boss' : null }); cur = n;
      }
      if (!ok) continue;
      const branch = (lo, hi, type) => {
        const cand = []; for (const a of rs.slice(lo, hi + 1)) for (const p of free(a)) cand.push([a, p]);
        if (!cand.length) return false;
        const c = R.pick(cand), n = Object.assign(c[1], { id: rs.length, type });
        rs.push(n); ls.push({ a: c[0].id, b: n.id, lock: null }); return true;
      };
      if (!branch(0, 2, 'key') || !branch(3, 4, 'key')) continue;
      branch(0, 5, 'treasure'); if (R() < 0.5) branch(1, 4, 'treasure');
      // a template for each room that has door mouths where its links are
      let wi = R.int(0, 4), fail = false;
      for (const q of rs) {
        const dirs = ls.filter((l) => l.a === q.id || l.b === q.id).map((l) => dirOf(q, rs[l.a === q.id ? l.b : l.a]));
        const fits = (t) => dirs.every((d) => t.doors.includes(d));
        let fit = [];
        if (q.type !== 'path') fit = LIB.rooms.filter((t) => t.type === q.type && fits(t));
        else for (let k = 0; k < 5 && !fit.length; k++) { const cat = ['veil', 'pit', 'combat', 'hall', 'combat'][wi++ % 5]; fit = LIB.rooms.filter((t) => t.type === cat && fits(t)); }
        if (!fit.length) { fail = true; break; }
        q.tpl = R.pick(fit); q.dirs = dirs;
      }
      if (fail) continue;
      // solvable: walk from the entrance, picking up keys, opening locks
      const seen = new Set([0]); let keys = 0, big = false, changed = true;
      const visited = new Set();
      while (changed) {
        changed = false;
        for (const id of [...seen]) {
          if (!visited.has(id)) { visited.add(id); if (rs[id].type === 'key') keys++; if (rs[id].type === 'miniboss') big = true; }
          for (const l of ls) {
            const other = l.a === id ? l.b : l.b === id ? l.a : -1; if (other < 0 || seen.has(other)) continue;
            if (!l.lock || l.open) { seen.add(other); changed = true; }
            else if (l.lock === 'key' && keys > 0) { keys--; l.open = true; seen.add(other); changed = true; }
            else if (l.lock === 'boss' && big) { l.open = true; seen.add(other); changed = true; }
          }
        }
      }
      for (const l of ls) delete l.open;
      if (seen.has(6)) { rooms = rs; links = ls; }
    }
    if (!rooms) throw new Error('mapkinds: no finishable keep for this seed');
    const specs = [], tag = (q) => specs.push(q), ox = o.at[0] - GW * CW / 2, oz = o.at[1] - GH * CD / 2, wallC = R.pick(['#7d8a96', '#8d949c', '#9a8f84']);
    const rx = (q) => ox + q.x * CW + GAP / 2, rz = (q) => oz + q.y * CD + GAP / 2;   // a room's north-west corner
    const KEYS = ['blue', 'green'];
    let keyNo = 0, start = null, boss = null;
    for (const q of rooms) {
      const x0 = rx(q), z0 = rz(q), rows = q.tpl.rows;
      let keyHere = q.type === 'key' ? KEYS[keyNo++ % 2] : null;
      // walls round the room, with a 3-tile mouth where it links
      const mouth = 3 * TL, side = (len) => (len - mouth) / 2;
      const wallsOf = { N: [x0, z0, true, RW], S: [x0, z0 + RD, true, RW], W: [x0, z0, false, RD], E: [x0 + RW, z0, false, RD] };
      for (const d of ['N', 'S', 'E', 'W']) {
        const w = wallsOf[d], len = w[3], open = q.dirs.includes(d);
        const seg = (from, l) => tag({ type: 'box', at: w[2] ? [r1(w[0] + from + l / 2), 0, r1(w[1])] : [r1(w[0]), 0, r1(w[1] + from + l / 2)], size: w[2] ? [r1(l + 0.4), H, 0.4] : [0.4, H, r1(l + 0.4)], color: wallC });
        if (!open) seg(0, len); else { seg(0, side(len)); seg(len - side(len), side(len)); }
      }
      // what the template puts on each tile
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i], x = r1(x0 + (i + 0.5) * TL), z = r1(z0 + (j + 0.5) * TL);
        if (ch === '#') tag({ type: 'box', at: [x, 0, z], size: [TL * 0.8, H, TL * 0.8], color: '#9aa0a7' });
        else if (ch === 'S') tag({ type: 'box', at: [x, 0, z], size: [TL * 0.7, 2.2, TL * 0.7], color: '#bcc1c7' });
        else if (ch === 'T') { tag({ type: 'box', at: [x, 0, z], size: [0.5, 1.2, 0.5], color: '#7b8189' }); if (has('glow')) tag({ type: 'glow', at: [x, 1.5, z], color: '#ffb060', radius: 8 }); }
        else if (ch === 'U') tag({ type: 'box', at: [x, 0, z], size: [0.6, 0.8, 0.6], color: '#9a6a5a' });
        else if (ch === 'C') {
          if (keyHere && has('key')) { tag({ type: 'key', name: keyHere, at: [x, 0.6, z] }); keyHere = null; }
          else if (has('pickup')) tag({ type: 'pickup', what: q.id % 2 ? 'gem' : 'potion', at: [x, 0.4, z], n: q.id % 2 ? 3 : 1 });
        }
        else if (ch === 'x') start = [x, 0, r1(z - 2 * TL)];
        else if ((ch === 'e' || ch === 'E' || ch === 'M' || ch === 'B') && has('enemy') && o.foes !== false) {
          const area = [r1(x0 + 1), r1(z0 + 1), r1(x0 + RW - 1), r1(z0 + RD - 1)];
          if (ch === 'e') tag({ type: 'enemy', kind: R.pick(['grunt', 'biter', 'archer', 'grunt']), at: [x, 0, z], area });
          else if (ch === 'E') tag({ type: 'enemy', kind: 'brute', at: [x, 0, z], area });
          else if (ch === 'M') { tag({ type: 'enemy', kind: 'brute', name: 'miniboss', at: [x, 0, z], area, override: { health: 140, height: 2.4, colors: { spine: 0x8a4a9a } } }); if (has('key')) tag({ type: 'key', name: 'red', at: [x + TL, 0.6, z] }); }
          else { boss = [x, 0, z]; tag({ type: 'enemy', kind: 'brute', name: 'boss', at: [x, 0, z], area, override: { health: 240, height: 2.7, build: 1.8, damage: 30, colors: { spine: 0xc0503a } } }); }
        }
        else if (ch === 'M' && has('key')) tag({ type: 'key', name: 'red', at: [x, 0.6, z] });
        else if (ch === 'P' && has('hazard')) tag({ type: 'hazard', kind: 'spikes', area: [r1(x - TL / 2), r1(z - TL / 2), r1(x + TL / 2), r1(z + TL / 2)] });
        else if (ch === 'V' && has('breakable')) tag({ type: 'breakable', at: [x, 0, z], size: [TL, 2.6, TL], material: 'glass' });
        else if (ch === 'A' && has('breakable')) tag({ type: 'breakable', at: [x, 0, z], size: [TL, 2.6, TL], material: 'wood' });
      }
      if (q.type === 'boss' && has('flag')) tag({ type: 'flag', at: [r1(x0 + RW / 2), 0, r1(z0 + RD / 2)] });
    }
    // corridors between linked rooms, with locked gates
    let lockNo = 0;
    for (const l of links) {
      const a = rooms[l.a], b = rooms[l.b], d = dirOf(a, b), horiz = d === 'E' || d === 'W';
      const ax0 = rx(a), az0 = rz(a), cx = horiz ? (d === 'E' ? ax0 + RW + GAP / 2 : ax0 - GAP / 2) : ax0 + RW / 2, cz = horiz ? az0 + RD / 2 : (d === 'S' ? az0 + RD + GAP / 2 : az0 - GAP / 2);
      const mouth = 3 * TL;
      for (const k of [-1, 1]) tag({ type: 'box', at: horiz ? [r1(cx), 0, r1(cz + k * (mouth / 2 + 0.2))] : [r1(cx + k * (mouth / 2 + 0.2)), 0, r1(cz)], size: horiz ? [GAP, H, 0.4] : [0.4, H, GAP], color: wallC });
      if (l.lock && has('door')) {
        const name = l.lock === 'boss' ? 'red' : KEYS[lockNo++ % 2];
        tag({ type: 'door', at: [r1(cx), r1(cz)], w: r1(mouth), h: 2.8, alongX: !horiz, style: 'gate', lock: name });
      }
    }
    const e0 = [ox - 2, oz - 2, ox + GW * CW + 2, oz + GH * CD + 2];
    if (!start) { const q = rooms[0]; start = [r1(rx(q) + RW / 2), 0, r1(rz(q) + RD / 2)]; }
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-keep' });
    return { specs, start, extent: e0, rooms: rooms.length, boss };
  }

  LG.addKind('maze', maze, 50);
  LG.addKind('island', island, 56);
  LG.addKind('tower', tower, 30);
  LG.addKind('skycourse', skycourse, 40);
  LG.addKind('rooftops', rooftops, 60);
  LG.addKind('obstacle', obstacle, 60);
  LG.addKind('keep', keep, 90);
  return { maze, island, tower, skycourse, rooftops, obstacle, keep,
    kit: { obstacleCourses: () => (gb.library && gb.library.courses ? gb.library.courses.list.map((q) => ({ id: q.id, label: q.label, world: q.world, difficulty: q.difficulty })) : []) } };
});
