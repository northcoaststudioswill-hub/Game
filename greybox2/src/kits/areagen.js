/* AREAGEN: quick levels from sliders, watched as they change. Paths wind out from a start, open areas (plazas and
   parks) sit along them, building plots fill the ground beside the paths, trees and lamps fill the rest. The same seed
   and sliders always give the same area.

     sliders   seed (and a dice), size (m), paths, path width, wiggle, building density, plot size, floors (tallest
               building), trees, open areas, path material
   The Area sheet (Menu > Area, = key) rebuilds the grey box live as a slider moves, seen from above or round the hero.
   Keep puts the pieces into the game file like anything placed by hand (change them in the editor after). Close
   without Keep and the preview goes away.
   Game file: "generate": { "kind": "area", "seed": 4, "paths": 3, "density": 0.7, ... } (any slider by its name).
   kit.areaSpecs(opts) -> the things, kit.areaPreview(opts), kit.areaKeep() -> count, kit.areaOptions() -> the sliders.
   Hills, Water and Cliffs put terrain under it all (kits/terrain): plots, open areas and the start are levelled, paths
   follow the land, trees and lamps stay out of the water and off steep ground.
   Biome (forest, pine, snow, beach, desert, meadow, swamp, park, rocky) swaps the trees for that biome's plants and
   lays its ground cover over the open ground (kits/nature); Buildings: village puts houses on the plots (kits/houses). */
GB.module('areagen', { needs: ['levelgen', 'level', 'ui', 'input', 'hero', 'camera', 'motion', 'render'], uses: ['editor', 'terrain'] }, (gb) => {
  const LG = gb.levelgen, L = gb.level, r1 = LG.r1;
  const SLIDERS = [
    ['seed', 'Seed', 1, 9999, 1, 1], ['size', 'Size', 40, 160, 4, 80], ['paths', 'Paths', 1, 8, 1, 3], ['width', 'Path width', 2, 10, 0.5, 4],
    ['wiggle', 'Wiggle', 0, 1, 0.05, 0.4], ['density', 'Buildings', 0, 1, 0.05, 0.6], ['plot', 'Plot size', 6, 22, 1, 10], ['floors', 'Floors', 1, 10, 1, 4],
    ['trees', 'Trees', 0, 1, 0.05, 0.4], ['open', 'Open areas', 0, 5, 1, 2],
    ['hills', 'Hills', 0, 1, 0.05, 0], ['water', 'Water', 0, 1, 0.05, 0], ['cliffs', 'Cliffs', 0, 1, 0.05, 0]
  ];
  const PATH_MATS = ['cobble', 'dirt', 'asphalt', 'planks', 'sand', 'stone'];
  const BIOME_CH = ['none', 'forest', 'pine', 'snow', 'beach', 'desert', 'meadow', 'swamp', 'park', 'rocky'], STYLE_CH = ['blocks', 'village'];
  const TREE_OF = { forest: ['oak', 'oak', 'birch', 'round'], pine: ['pine'], snow: ['snowpine'], beach: ['palm'], desert: ['cactus'], meadow: ['round', 'oak'], swamp: ['dead', 'round'], park: ['round', 'oak'], rocky: ['pine', 'boulder'] };
  const GROUND_OF = { snow: 'snow', beach: 'sand', desert: 'sand' };
  const DEF = { pathMat: 'cobble', ground: 'grass', biome: 'none', style: 'blocks' };
  for (const s of SLIDERS) DEF[s[0]] = s[5];
  const WALL = ['#9a8f84', '#b9b1a3', '#8d949c', '#9a6a5a', '#7d8a96'];

  // ---- the area itself: a grid of 1 m cells (0 empty, 1 path, 2 open area, 3 plot, 4 tree)
  function area(R, o0) {
    const o = Object.assign({}, DEF, o0), C = 1, N = Math.max(12, Math.round(o.size / C)), half = N * C / 2;
    const ox = o.at[0] - half, oz = o.at[1] - half, G = new Uint8Array(N * N);
    const at = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? 255 : G[j * N + i]), set = (i, j, v) => { if (i >= 0 && j >= 0 && i < N && j < N) G[j * N + i] = v; };
    const X = (i) => ox + i * C, Z = (j) => oz + j * C;
    const clampC = (v) => Math.max(3, Math.min(N - 4, Math.round(v)));
    const start = [N >> 1, N >> 1], ends = [], lines = [];
    // path ends round the start, spread out, the first ones far
    for (let k = 0; k < o.paths; k++) {
      const a = (k / o.paths) * Math.PI * 2 + (R() - 0.5) * (Math.PI / o.paths), rad = N * (0.3 + R() * 0.17);
      ends.push([clampC(start[0] + Math.cos(a) * rad), clampC(start[1] + Math.sin(a) * rad)]);
    }
    const w = o.width / C / 2;   // half width in cells
    function stamp(x, y, v, r) { for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r + 0.25) set(i, j, v); }
    function line(a, b) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / 8)), px = -(b[1] - a[1]) / (len || 1), pz = (b[0] - a[0]) / (len || 1);
      const off = [0]; for (let k = 1; k < n; k++) off.push((R() * 2 - 1) * o.wiggle * len * 0.22);
      off.push(0);
      const sm = off.map((v, k) => (k === 0 || k === n ? 0 : (off[k - 1] + v * 2 + off[k + 1]) / 4));
      const pts = sm.map((v, k) => [a[0] + (b[0] - a[0]) * k / n + px * v, a[1] + (b[1] - a[1]) * k / n + pz * v]);
      for (let k = 0; k < pts.length - 1; k++) {
        const p = pts[k], q = pts[k + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), steps = Math.max(1, Math.ceil(d * 2));
        for (let s = 0; s <= steps; s++) stamp(p[0] + (q[0] - p[0]) * s / steps, p[1] + (q[1] - p[1]) * s / steps, 1, w);
      }
      lines.push(pts);
      return pts;
    }
    ends.forEach((e, k) => {   // most paths leave the start; some branch off an earlier path
      let from = start;
      if (k > 0 && lines.length && R() < 0.35) { const pl = lines[Math.floor(R() * lines.length)]; from = pl[Math.floor(pl.length / 2)].map(Math.round); }
      line(from, e);
    });
    // open areas: at the path ends first, then by the paths
    const opens = [];
    for (let k = 0; k < o.open; k++) {
      let c = ends[k];
      if (!c) { const pl = lines[Math.floor(R() * lines.length)]; c = pl[1 + Math.floor(R() * (pl.length - 2))].map(Math.round); }
      const hw = R.int(4, 8), hd = R.int(4, 8), kind = k % 2 === 0 ? 'plaza' : 'park';
      const r = [clampC(c[0] - hw), clampC(c[1] - hd), clampC(c[0] + hw), clampC(c[1] + hd)];
      for (let j = r[1]; j <= r[3]; j++) for (let i = r[0]; i <= r[2]; i++) set(i, j, 2);
      opens.push({ r, kind });
    }
    // the start: a small square where the paths meet
    for (let j = start[1] - 2; j <= start[1] + 2; j++) for (let i = start[0] - 2; i <= start[0] + 2; i++) if (at(i, j) === 0) set(i, j, 1);
    // building plots beside the paths
    const plots = [], pc = Math.max(3, Math.round(o.plot / C));
    const nearPath = (i0, j0, i1, j1) => { for (let j = j0 - 2; j <= j1 + 2; j++) for (let i = i0 - 2; i <= i1 + 2; i++) { if (i >= i0 && i <= i1 && j >= j0 && j <= j1) continue; const v = at(i, j); if (v === 1 || v === 2) return true; } return false; };
    const free = (i0, j0, i1, j1) => { for (let j = j0 - 2; j <= j1 + 2; j++) for (let i = i0 - 2; i <= i1 + 2; i++) { const v = at(i, j); if (i >= i0 && i <= i1 && j >= j0 && j <= j1 ? v !== 0 : v === 3 || ((v === 1 || v === 2) && i >= i0 - 1 && i <= i1 + 1 && j >= j0 - 1 && j <= j1 + 1)) return false; } return true; };
    const order = []; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) order.push(j * N + i);
    for (let k = order.length - 1; k > 0; k--) { const m = Math.floor(R() * (k + 1)), t = order[k]; order[k] = order[m]; order[m] = t; }
    for (const id of order) {
      if (G[id]) continue;
      const i0 = id % N, j0 = (id / N) | 0, pw = pc + R.int(-1, 1), pd = pc + R.int(-1, 1), i1 = i0 + pw - 1, j1 = j0 + pd - 1;
      if (i1 >= N - 1 || j1 >= N - 1 || !free(i0, j0, i1, j1) || !nearPath(i0, j0, i1, j1)) continue;
      const keep = R() < o.density;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) set(i, j, keep ? 3 : 5);   // 5: a skipped plot stays open ground
      if (keep) plots.push([i0, j0, i1, j1]);
    }
    for (let q = 0; q < G.length; q++) if (G[q] === 5) G[q] = 0;
    // ---- the pieces
    const specs = [], tag = (s) => specs.push(s), has = LG.has;
    const ext = [r1(ox), r1(oz), r1(ox + N * C), r1(oz + N * C)];
    // hills under it all: towns on flattened spots, paths along the land, nothing growing in the water
    let land = null;
    if (o.hills > 0 && gb.terrain) {
      const flats = plots.map((p) => [r1(X(p[0]) - 1), r1(Z(p[1]) - 1), r1(X(p[2] + 1) + 1), r1(Z(p[3] + 1) + 1)])
        .concat(opens.map((op) => [r1(X(op.r[0])), r1(Z(op.r[1])), r1(X(op.r[2] + 1)), r1(Z(op.r[3] + 1))]))
        .concat([[r1(X(start[0] - 3)), r1(Z(start[1] - 3)), r1(X(start[0] + 4)), r1(Z(start[1] + 4))]]);
      const ts = { type: 'terrain', seed: o.seed, area: ext, hills: o.hills, rough: 0.5, water: o.water, cliffs: o.cliffs, flats,
        paths: lines.map((pl) => ({ pts: pl.map((q) => [r1(X(q[0]) + 0.5), r1(Z(q[1]) + 0.5)]), width: o.width })) };
      tag(ts);
      land = gb.terrain.heights(ts);
    }
    const dry = (x, z) => { if (!land) return true; const h = gb.terrain.sample(land, x, z), e = 0.6, sl = Math.hypot(gb.terrain.sample(land, x + e, z) - gb.terrain.sample(land, x - e, z), gb.terrain.sample(land, x, z + e) - gb.terrain.sample(land, x, z - e)) / (2 * e); return h > L.WATER_Y + 0.3 && sl < 0.9; };
    const biome = o.biome && o.biome !== 'none' && has('plant') ? o.biome : null, village = o.style === 'village' && has('house');
    tag({ type: 'floor', area: ext, material: biome && GROUND_OF[biome] && o.ground === 'grass' ? GROUND_OF[biome] : o.ground });
    // paths and open areas as floor patches, merged into rectangles
    function merge(v, fn) {
      const done = new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        if (G[j * N + i] !== v || done[j * N + i]) continue;
        let ww = 1; while (i + ww < N && G[j * N + i + ww] === v && !done[j * N + i + ww]) ww++;
        let dd = 1; while (j + dd < N) { let ok = true; for (let k = 0; k < ww; k++) if (G[(j + dd) * N + i + k] !== v || done[(j + dd) * N + i + k]) { ok = false; break; } if (!ok) break; dd++; }
        for (let jj = j; jj < j + dd; jj++) for (let ii = i; ii < i + ww; ii++) done[jj * N + ii] = 1;
        fn([r1(X(i)), r1(Z(j)), r1(X(i + ww)), r1(Z(j + dd))]);
      }
    }
    merge(1, (a) => tag({ type: 'floor', area: a, material: o.pathMat, layer: 1 }));
    for (const op of opens) {
      const a = [r1(X(op.r[0])), r1(Z(op.r[1])), r1(X(op.r[2] + 1)), r1(Z(op.r[3] + 1))], cx = r1((a[0] + a[2]) / 2), cz = r1((a[1] + a[3]) / 2);
      if (village && op.kind === 'plaza' && has('square') && a[2] - a[0] >= 8 && a[3] - a[1] >= 8) { tag({ type: 'square', area: a, material: 'cobble', seed: R.int(1, 9999) }); continue; }
      if (village && op.kind === 'park' && has('garden') && R() < 0.6) { tag({ type: 'floor', area: a, material: 'meadow', layer: 2 }); tag({ type: 'garden', area: [r1(a[0] + 1), r1(a[1] + 1), r1(a[2] - 1), r1(a[3] - 1)], kind: R.pick(['flowers', 'vegetables', 'orchard', 'herbs']), fence: R() < 0.5, seed: R.int(1, 9999) }); continue; }
      tag({ type: 'floor', area: a, material: op.kind === 'plaza' ? 'stone' : 'meadow', layer: 2 });
      if (op.kind === 'park' && has('tree')) for (let k = 0; k < 2 + Math.round(o.trees * 4); k++) { const at2 = [r1(a[0] + 1 + R() * (a[2] - a[0] - 2)), 0, r1(a[1] + 1 + R() * (a[3] - a[1] - 2))]; tag(biome ? { type: 'plant', kind: R.pick(['round', 'oak', 'bush', 'flowers']), at: at2, seed: R.int(1, 99999) } : { type: 'tree', at: at2 }); }
      if (op.kind === 'plaza' && has('lamp')) { tag({ type: 'lamp', at: [r1(a[0] + 0.8), r1(a[1] + 0.8)] }); tag({ type: 'lamp', at: [r1(a[2] - 0.8), r1(a[3] - 0.8)] }); }
      if (op.kind === 'plaza') tag({ type: 'box', at: [cx, 0, cz], size: [1.6, 0.6, 1.6], color: '#9a9389', material: 'stone' });   // a plinth to meet at
    }
    for (const p of plots) {
      const x0 = r1(X(p[0]) + 0.2), z0 = r1(Z(p[1]) + 0.2), x1 = r1(X(p[2] + 1) - 0.2), z1 = r1(Z(p[3] + 1) - 0.2), h = R.int(1, Math.max(1, o.floors)) * 3;
      if (village) {
        const yard = Math.min(1.2, (x1 - x0) * 0.12); tag({ type: 'house', area: [r1(x0 + yard), r1(z0 + yard), r1(x1 - yard), r1(z1 - yard)], seed: R.int(1, 9999), floors: Math.min(3, Math.max(1, Math.round(h / 3))), inside: (o.inside === undefined ? R() < 0.35 : o.inside) || undefined, yard: has('decor') || undefined });
        // some gardens get a fence, its gate on the side toward the nearest path (where the door is)
        if (has('fence') && R() < (o.fences === undefined ? 0.4 : o.fences) && x1 - x0 > 6 && z1 - z0 > 6) {
          const cx = (p[0] + p[2]) / 2, cz = (p[1] + p[3]) / 2; let g = null, bd = 1e9;
          for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (G[j * N + i] === 1) { const d = Math.hypot(i - cx, j - cz); if (d < bd) { bd = d; g = [r1(X(i) + 0.5), r1(Z(j) + 0.5)]; } }
          tag({ type: 'fence', area: [x0, z0, x1, z1], gate: g || true, style: R.pick(['picket', 'wood', 'hedge', 'stone']) });
        }
      }
      else if (has('building')) tag({ type: 'building', area: [x0, z0, x1, z1], height: h });
      else tag({ type: 'box', at: [r1((x0 + x1) / 2), 0, r1((z0 + z1) / 2)], size: [r1(x1 - x0), h, r1(z1 - z0)], color: R.pick(WALL), material: 'brick' });
    }
    // trees on the open ground, kept off the paths' edges; lamps along the paths
    if (has('tree')) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      if (G[j * N + i] !== 0 || R() > o.trees * 0.022) continue;
      let ok = true; for (let dj = -2; dj <= 2 && ok; dj++) for (let di = -2; di <= 2; di++) if (at(i + di, j + dj) !== 0) { ok = false; break; }
      if (ok) { const tx = r1(X(i) + 0.5 + R()), tz = r1(Z(j) + 0.5 + R()); if (!dry(tx, tz)) continue; set(i, j, 4); tag(biome ? { type: 'plant', kind: R.pick(TREE_OF[biome] || ['oak']), at: [tx, 0, tz], seed: R.int(1, 99999) } : { type: 'tree', at: [tx, 0, tz] }); }
    }
    if (has('lamp')) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      if (G[j * N + i] !== 0 || at(i + 1, j) !== 1 && at(i - 1, j) !== 1 && at(i, j + 1) !== 1 && at(i, j - 1) !== 1) continue;
      if (R() < 0.012 && dry(X(i) + 0.5, Z(j) + 0.5)) tag({ type: 'lamp', at: [r1(X(i) + 0.5), r1(Z(j) + 0.5)] });
    }
    // the biome's ground cover (bushes, rocks, flowers ...) over the open ground, kept out of the plots
    if (biome && has('scatter') && o.trees > 0) tag({ type: 'scatter', biome, area: ext, density: Math.min(1, o.trees * 0.6), seed: R.int(1, 9999), keep: plots.map((p) => [r1(X(p[0]) - 1), r1(Z(p[1]) - 1), r1(X(p[2] + 1) + 1), r1(Z(p[3] + 1) + 1)]) });
    // villagers walking the longest paths there and back (kits/walkers); "people": 0 for an empty village
    const people = o.people === undefined ? 0.5 : o.people;
    if (village && people > 0 && has('walkers')) for (const pl of lines.slice().sort((a, b) => b.length - a.length).slice(0, 2)) {
      if (pl.length < 3) continue;
      const pts = pl.map((q) => [r1(X(q[0]) + 0.5), r1(Z(q[1]) + 0.5)]), route = pts.concat(pts.slice(1, -1).reverse().map((q) => [r1(q[0] + 0.8), r1(q[1] + 0.8)]));
      tag({ type: 'walkers', route, count: Math.max(1, Math.round(1 + people * 4)), opts: { talk: true } });
    }
    const sx = r1(X(start[0]) + 0.5), sz = r1(Z(start[1]) + 0.5);
    if (has('checkpoint')) tag({ type: 'checkpoint', at: [sx, 0, sz], id: 'gen-start' });
    return { specs, start: [sx, land ? r1(gb.terrain.sample(land, sx, sz)) : 0, sz], extent: ext, stats: { paths: lines.length, buildings: plots.length, open: opens.length, trees: specs.filter((s) => s.type === 'tree' || s.type === 'plant').length, hills: !!land } };
  }
  LG.addKind('area', area, 80);

  // ---- preview and keep
  const P = { o: Object.assign({}, DEF), on: false, view: 'top', at: [0, 0], kept: 0, last: null, timer: 0 };
  const optsFor = (o) => { const q = {}; for (const k of Object.keys(DEF)) q[k] = o[k] !== undefined ? o[k] : DEF[k]; for (const k of ['inside', 'fences', 'people']) if (o[k] !== undefined) q[k] = o[k]; return q; };
  const specsFor = (o) => LG.levelSpecs('area', Object.assign(optsFor(o), { at: o.at || P.at, materials: false }));
  function grow(e) {
    const rm = L.room;
    if (e[0] < rm.x0 || e[1] < rm.z0 || e[2] > rm.x1 || e[3] > rm.z1) L.setRoom({ x0: Math.min(rm.x0, Math.floor(e[0] - 4)), z0: Math.min(rm.z0, Math.floor(e[1] - 4)), x1: Math.max(rm.x1, Math.ceil(e[2] + 4)), z1: Math.max(rm.z1, Math.ceil(e[3] + 4)) });
  }
  function clearPreview() { let n = 0; for (const r of gb.placed()) if (r.spec.gen === 'area:preview') { gb.unplace(r.spec); n++; } P.last = null; return n; }
  function preview(o) {
    if (o) Object.assign(P.o, o);
    clearPreview();
    const out = specsFor(P.o);
    grow(out.extent);
    for (const s of out.specs) { s.gen = 'area:preview'; gb.place(s, { record: false }); }
    P.last = out;
    return out.stats;
  }
  function keep() {
    if (!P.last) preview();
    const out = P.last, id = 'area:' + P.o.seed + ':' + (++P.kept);
    clearPreview();
    for (const s of out.specs) { s.gen = id; gb.place(s, { record: true }); }
    const h = gb.hero.hero; if (h) gb.motion.teleport(h, out.start[0], out.start[1] + 0.2, out.start[2]);
    gb.emit('generated', id, out.specs.length);
    return out.specs.length;
  }

  // ---- the sheet: sliders, a dice, the view, Keep
  const css = document.createElement('style');
  css.textContent = '#areaSheet { inset: auto 0 0 0; align-items: flex-end; }' +
    '#areaSheet .card { max-height: 46vh; overflow: auto; width: 100%; max-width: 760px; }' +
    '@media (orientation: landscape) and (max-height: 560px) { #areaSheet { inset: 0 0 0 auto; width: min(340px, 46%); align-items: stretch; } #areaSheet .card { max-height: 100vh; } }' +
    '#areaSheet .ag { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 4px 12px; }' +
    '#areaSheet label { display: flex; flex-direction: column; font-size: 12px; color: #c9d1d9; }' +
    '#areaSheet label b { float: right; color: #fff; font-weight: 600; }' +
    '#areaSheet input[type=range] { width: 100%; height: 28px; touch-action: pan-y; accent-color: #ffb020; }' +
    '#areaSheet .row { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }' +
    '#areaSheet .row button { min-height: 36px; padding: 0 12px; }' +
    '#areaSheet .row button.on { background: #ffb020; color: #111; }' +
    '#areaSheet .stats { font-size: 12px; color: #9aa4ae; }';
  document.head.appendChild(css);
  const sheet = gb.ui.sheet('areaSheet', 'Area', () => openSheet(), { top: true });
  const fmt = (k, v) => (k === 'size' || k === 'width' || k === 'plot' ? v + ' m' : k === 'wiggle' || k === 'density' || k === 'trees' || k === 'hills' || k === 'water' || k === 'cliffs' ? Math.round(v * 100) + '%' : String(v));
  function render(stats) {
    const o = P.o, btn = (a, label, on) => '<button type="button" data-a="' + a + '" class="' + (on ? 'on' : '') + '">' + label + '</button>';
    sheet.body.innerHTML = '<div class="row">' + btn('dice', 'Dice') + btn('view', P.view === 'top' ? 'View: above' : 'View: around') + btn('keep', 'Keep') + btn('cancel', 'Cancel') + '</div>' +
      '<div class="ag">' + SLIDERS.map((s) => '<label>' + s[1] + ' <span><b data-v="' + s[0] + '">' + fmt(s[0], o[s[0]]) + '</b></span><input type="range" data-k="' + s[0] + '" min="' + s[2] + '" max="' + s[3] + '" step="' + s[4] + '" value="' + o[s[0]] + '"></label>').join('') + '</div>' +
      '<div class="row">' + PATH_MATS.map((m) => btn('mat:' + m, m.charAt(0).toUpperCase() + m.slice(1), o.pathMat === m)).join('') + '</div>' +
      '<div class="row">' + BIOME_CH.map((m) => btn('biome:' + m, m.charAt(0).toUpperCase() + m.slice(1), (o.biome || 'none') === m)).join('') + '</div>' +
      '<div class="row">' + STYLE_CH.map((m) => btn('style:' + m, m === 'blocks' ? 'Blocks' : 'Village houses', (o.style || 'blocks') === m)).join('') + '</div>' +
      '<p class="stats">' + (stats ? stats.paths + ' paths · ' + stats.buildings + ' buildings · ' + stats.open + ' open areas · ' + stats.trees + ' trees' : '') + '</p>';
  }
  function openSheet() {
    if (!P.on) {
      P.on = true;
      const p = gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos;
      P.at = [Math.round(p.x), Math.round(p.z)];
      gb.freeze('areagen');
      P.pitch = gb.camera.cam.pitch;
      render(preview());
    } else render(P.last && P.last.stats);
  }
  function closeSheet(kept) {
    if (!P.on) return;
    P.on = false; clearTimeout(P.timer);
    if (!kept) clearPreview();
    gb.freeze('areagen', false); restoreAir();
    gb.camera.cam.pitch = P.pitch;
  }
  gb.on('sheet', (id, open) => { if (id === 'areaSheet' && !open) closeSheet(false); });
  sheet.body.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    P.o[k] = +e.target.value;
    const v = sheet.body.querySelector('[data-v="' + k + '"]'); if (v) v.textContent = fmt(k, P.o[k]);
    clearTimeout(P.timer);
    P.timer = setTimeout(() => { const st = preview(); const el = sheet.body.querySelector('.stats'); if (el) el.textContent = st.paths + ' paths · ' + st.buildings + ' buildings · ' + st.open + ' open areas · ' + st.trees + ' trees'; }, 160);
  });
  sheet.body.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a;
    if (a === 'dice') { P.o.seed = 1 + Math.floor(Math.random() * 9999); render(preview()); }
    else if (a === 'view') { P.view = P.view === 'top' ? 'round' : 'top'; render(P.last && P.last.stats); }
    else if (a.startsWith('mat:')) { P.o.pathMat = a.slice(4); render(preview()); }
    else if (a.startsWith('biome:')) { P.o.biome = a.slice(6); render(preview()); }
    else if (a.startsWith('style:')) { P.o.style = a.slice(6); render(preview()); }
    else if (a === 'keep') { const n = keep(); P.on && closeSheet(true); sheet.close(); gb.ui.toast('Kept the area: ' + n + ' pieces (change them in the editor)'); }
    else if (a === 'cancel') sheet.close();
  });
  // the camera while the sheet is open: high over the middle, or round it
  // the camera while the sheet is open: high over the middle (or round it), fitted into the part of the screen the
  // sheet leaves free
  const card = () => sheet.el.querySelector('.card');
  // the haze pushed back while looking from high up, and the far edge of the view with it
  const fog = gb.render.sky.fog, cam3 = gb.render.camera;
  function clearAir(d) {
    if (!P.air) P.air = { near: fog.near, far: fog.far, cfar: cam3.far };
    fog.near = Math.max(P.air.near, d * 1.2); fog.far = Math.max(P.air.far, d * 2.5);
    if (cam3.far < d * 2.6) { cam3.far = d * 2.6; cam3.updateProjectionMatrix(); }
  }
  function restoreAir() { if (!P.air) return; fog.near = P.air.near; fog.far = P.air.far; if (cam3.far !== P.air.cfar) { cam3.far = P.air.cfar; cam3.updateProjectionMatrix(); } P.air = null; }
  gb.camera.focus('areagen', () => {
    if (!P.on || !P.last) return null;
    const e = P.last.extent, size = Math.max(e[2] - e[0], e[3] - e[1]), cam = gb.camera.cam, cx = (e[0] + e[2]) / 2, cz = (e[1] + e[3]) / 2;
    const iw = innerWidth, ih = innerHeight, r = card().getBoundingClientRect(), side = r.left > iw * 0.3 && r.height > ih * 0.6;
    const W = side ? r.left : iw, H = side ? ih : Math.max(ih * 0.4, r.top);
    if (P.view === 'top') {
      cam.yaw = Math.PI; cam.pitch = 1.4;
      const d = size * 1.3 * ih / (1.04 * Math.min(W, H)), ppm = ih / (1.04 * d);
      clearAir(d);
      return { x: cx + (W / 2 - iw / 2) / ppm, y: 1, z: cz - (ih / 2 - H / 2) / ppm, dist: d, follow: 30, followY: 30 };
    }
    cam.pitch = 0.5; cam.yaw += 0.003; clearAir(size * 0.8 * ih / Math.min(W, H));
    return { x: cx, y: 2, z: cz, dist: size * 0.8 * ih / Math.min(W, H), follow: 30, followY: 30 };
  }, 100);
  gb.input.action('areagen', { keys: ['Equal'], hint: 'area generator', players: 'one', touch: { label: 'Area', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('areagen')) sheet.toggle(); });
  return { area, preview, keep, clearPreview, SLIDERS,
    kit: {
      areaSpecs: (o) => specsFor(o || {}).specs, areaPreview: (o) => { if (!P.on) { P.at = (o && o.at) || P.at; } return preview(o); },
      areaKeep: () => keep(), areaClear: () => clearPreview(), areaOpen: () => sheet.open(),
      areaOptions: () => SLIDERS.map((s) => ({ name: s[0], label: s[1], min: s[2], max: s[3], step: s[4], value: s[5] })).concat([{ name: 'pathMat', label: 'Path', choices: PATH_MATS.slice() }, { name: 'biome', label: 'Biome', choices: BIOME_CH.slice() }, { name: 'style', label: 'Buildings', choices: STYLE_CH.slice() }])
    } };
});
