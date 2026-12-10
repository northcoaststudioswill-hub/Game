/* TERRAIN: hills, valleys, lakes and cliffs under the level, from a few numbers (the same numbers always give the
   same land). Flat spots for towns and smooth paths that follow the land are cut in; things placed at ground level
   (y 0, or [x, z]) are lifted onto the hills, blocks and buildings onto the lowest ground under them.
   Game file: "terrain": { "seed": 3, "area": [x0, z0, x1, z1], "hills": 0.6, "rough": 0.5, "water": 0.3, "cliffs": 0.2,
     "flats": [[x0, z0, x1, z1], ...], "paths": [{ "pts": [[x, z], ...], "width": 4 }] }   (or a { type: 'terrain', ... } thing)
     hills   0..1  how high the land goes (up to 16 m)      rough  0..1  big rolling shapes .. many small bumps
     water   0..1  how much of the low land is lake         cliffs 0..1  the land in steps with steep sides (walls)
   Walking: slopes steeper than about 48 degrees are walls (gb.level.terrain.maxSlope).
   kit.terrain(opts) sets it (null takes it away), kit.terrainOptions(), kit.heightAt(x, z), kit.slopeAt(x, z).
   Event: terrain (the height map, or null). */
GB.module('terrain', { needs: ['level'] }, (gb) => {
  const L = gb.level;
  const DEF = { seed: 1, hills: 0.5, rough: 0.5, water: 0, cliffs: 0, cell: 1 };
  const MAXH = 16;

  // seeded value noise: smooth, repeatable, no tables to ship
  function hash(i, j, s) { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, z, s) {
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  }
  function fbm(x, z, s, oct, gain) { let f = 0, amp = 1, sum = 0, fr = 1; for (let k = 0; k < oct; k++) { f += vnoise(x * fr, z * fr, s + k * 31) * amp; sum += amp; amp *= gain; fr *= 2.03; } return f / sum; }

  // The height map for some options over an area: { x0, z0, cell, nx, nz, h }.
  function heights(o0) {
    const o = Object.assign({}, DEF, o0), rm = L.room, a = o.area || [rm.x0, rm.z0, rm.x1, rm.z1];
    const cell = o.cell || 1, x0 = Math.floor(a[0]), z0 = Math.floor(a[1]);
    const nx = Math.max(2, Math.ceil((a[2] - x0) / cell)), nz = Math.max(2, Math.ceil((a[3] - z0) / cell)), W = nx + 1;
    const h = new Float32Array(W * (nz + 1)), H = MAXH * clamp(o.hills, 0, 1);
    const scale = lerp(1 / 70, 1 / 22, clamp(o.rough, 0, 1)), oct = 3 + Math.round(o.rough * 2), gain = lerp(0.42, 0.58, o.rough);
    const steps = o.cliffs > 0 ? Math.max(2, Math.round(lerp(3, 6, o.cliffs))) : 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * cell, z = z0 + j * cell;
      let f = fbm(x * scale + 17.3, z * scale - 9.1, o.seed, oct, gain);
      f = (f - 0.3) / 0.5; f = f < 0 ? f * 0.7 : Math.min(f, 1);   // spread the middle out: real valleys (a little below 0) and real tops
      if (steps) {   // terraces: flat shelves joined by steep risers (cliffs), sharper as the slider goes up
        const t = f * steps, k = Math.floor(t), r = t - k, edge = lerp(0.5, 0.12, o.cliffs);
        f = (k + smooth(clamp((r - (1 - edge)) / edge, 0, 1))) / steps;
      }
      h[j * W + i] = f * H;
    }
    // water: drop the land so that part of the low ground is under the water line
    if (o.water > 0 && H > 0) {
      const sorted = Array.from(h).sort((p, q) => p - q), lvl = sorted[Math.floor(clamp(o.water, 0, 1) * 0.45 * (sorted.length - 1))];
      for (let k = 0; k < h.length; k++) { h[k] -= lvl - L.WATER_Y + 0.02; if (h[k] < L.WATER_Y) h[k] = L.WATER_Y - (L.WATER_Y - h[k]) * 2.6; }   // lake beds sink away from the shore
    }
    // the edges ease back to the ground the walls stand on
    const fade = Math.min(10, Math.min(nx, nz) * cell / 6);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const e = Math.min(i, nx - i, j, nz - j) * cell, k = smooth(clamp(e / fade, 0, 1));
      h[j * W + i] *= k;
    }
    const G = { x0, z0, cell, nx, nz, h };
    const at = (x, z) => sample(G, x, z);
    // paths: a smooth line along the land, kept out of the water, the ground eased into it on both sides
    for (const p of o.paths || []) {
      const pts = densify(p.pts || p, cell), wd = (p.width || 4) / 2;
      if (pts.length < 2) continue;
      const raw = pts.map((q) => at(q[0], q[1])), prof = raw.map((_, k) => {
        let s = 0, n = 0; for (let m = Math.max(0, k - 8); m <= Math.min(raw.length - 1, k + 8); m++) { s += raw[m]; n++; }
        return Math.max(s / n, L.WATER_Y + 0.35);
      });
      blendTo(G, (x, z) => { const q = nearestOn(pts, x, z); return q.d < wd + 3 ? { y: prof[q.k], w: 1 - smooth(clamp((q.d - wd) / 3, 0, 1)) } : null; }, pts, wd + 3);
    }
    // flats: each spot levelled to the ground's average there (never under the water), eased in over 4 m. Where the
    // easing of two spots overlaps, the one a cell is more inside wins, so every spot stays flat.
    const FL = (o.flats || []).map((f) => {
      const [fx0, fz0, fx1, fz1] = f; let s = 0, n = 0;
      for (let z = fz0; z <= fz1; z += cell) for (let x = fx0; x <= fx1; x += cell) { s += at(x, z); n++; }
      return { r: f, y: f[4] !== undefined ? f[4] : Math.max(n ? s / n : 0, L.WATER_Y + 0.6) };
    });
    if (FL.length) {
      const m = 4, best = new Float32Array(h.length), tgt = new Float32Array(h.length);
      for (const q of FL) {
        const [fx0, fz0, fx1, fz1] = q.r;
        forArea(G, fx0 - m, fz0 - m, fx1 + m, fz1 + m, (k, x, z) => {
          const dx = Math.max(fx0 - x, 0, x - fx1), dz = Math.max(fz0 - z, 0, z - fz1), w = 1 - smooth(clamp(Math.hypot(dx, dz) / m, 0, 1));
          if (w > best[k]) { best[k] = w; tgt[k] = q.y; }
        });
      }
      for (let k = 0; k < h.length; k++) if (best[k] > 0) h[k] = lerp(h[k], tgt[k], best[k]);
    }
    return G;
  }
  function sample(G, x, z) {
    const fx = clamp((x - G.x0) / G.cell, 0, G.nx), fz = clamp((z - G.z0) / G.cell, 0, G.nz), W = G.nx + 1;
    const i = Math.min(G.nx - 1, Math.floor(fx)), j = Math.min(G.nz - 1, Math.floor(fz)), u = fx - i, v = fz - j, h = G.h;
    const a = h[j * W + i], b = h[j * W + i + 1], c = h[(j + 1) * W + i], d = h[(j + 1) * W + i + 1];
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  function forArea(G, ax0, az0, ax1, az1, fn) {
    const W = G.nx + 1, i0 = Math.max(0, Math.floor((ax0 - G.x0) / G.cell)), i1 = Math.min(G.nx, Math.ceil((ax1 - G.x0) / G.cell));
    const j0 = Math.max(0, Math.floor((az0 - G.z0) / G.cell)), j1 = Math.min(G.nz, Math.ceil((az1 - G.z0) / G.cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * W + i, G.x0 + i * G.cell, G.z0 + j * G.cell);
  }
  function densify(pts, step) {
    const out = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const p = pts[k], q = pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
      for (let s = 0; s < n; s++) out.push([p[0] + (q[0] - p[0]) * s / n, p[1] + (q[1] - p[1]) * s / n]);
    }
    if (pts.length) out.push(pts[pts.length - 1]);
    return out;
  }
  function nearestOn(pts, x, z) { let best = { d: Infinity, k: 0 }; for (let k = 0; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - x, pts[k][1] - z); if (d < best.d) best = { d, k }; } return best; }
  function blendTo(G, f, pts, reach) {
    let ax0 = Infinity, az0 = Infinity, ax1 = -Infinity, az1 = -Infinity;
    for (const p of pts) { ax0 = Math.min(ax0, p[0]); az0 = Math.min(az0, p[1]); ax1 = Math.max(ax1, p[0]); az1 = Math.max(az1, p[1]); }
    forArea(G, ax0 - reach, az0 - reach, ax1 + reach, az1 + reach, (k, x, z) => { const q = f(x, z); if (q) G.h[k] = lerp(G.h[k], q.y, q.w); });
  }

  // ---- the live terrain
  let current = null;
  function setTerrain(o) {
    if (!o) { current = null; L.setTerrain(null); return null; }
    const G = heights(o);
    current = Object.assign({}, o);
    L.setTerrain(G);
    if (o.area) { const rm = L.room, e = o.area; if (e[0] < rm.x0 || e[1] < rm.z0 || e[2] > rm.x1 || e[3] > rm.z1) L.setRoom({ x0: Math.min(rm.x0, Math.floor(e[0])), z0: Math.min(rm.z0, Math.floor(e[1])), x1: Math.max(rm.x1, Math.ceil(e[2])), z1: Math.max(rm.z1, Math.ceil(e[3])) }); }
    return G;
  }
  // the game file's terrain goes in before anything is placed, so everything lands on it
  const fileT = gb.config.terrain || (gb.config.things || []).find((s) => s && s.type === 'terrain');
  if (fileT) setTerrain(fileT);
  gb.thing('terrain', { label: 'Terrain (hills)', place: (s) => { if (!current || JSON.stringify(current) !== JSON.stringify(s)) setTerrain(s); return { spec: s }; },
    remove: (h) => { if (current && h.spec && JSON.stringify(current) === JSON.stringify(h.spec)) setTerrain(null); } });

  // ---- things at ground level are lifted onto the land
  const H = (x, z) => L.heightAt(x, z);
  function lowest(x0, z0, x1, z1) { let m = Infinity; for (let z = z0; z <= z1 + 1e-6; z += Math.max(0.5, (z1 - z0) / 6)) for (let x = x0; x <= x1 + 1e-6; x += Math.max(0.5, (x1 - x0) / 6)) m = Math.min(m, H(x, z)); return m === Infinity ? H(x0, z0) : m; }
  const FOOTPRINT = { box: true, ramp: true };
  gb.placeHooks.pre.push((s) => {
    if (!L.terrain.on || !s || s.type === 'terrain' || s.type === 'floor' || !Array.isArray(s.at) || s.at.length < 3 || s.at[1] !== 0) return null;
    const [x, , z] = s.at;
    let y;
    if (FOOTPRINT[s.type] && Array.isArray(s.size)) {
      const alongX = s.type === 'ramp' && (s.dir || '+z')[1] === 'x', ex = (alongX ? s.size[2] : s.size[0]) / 2, ez = (s.type === 'ramp' ? (alongX ? s.size[0] : s.size[2]) : s.size[2]) / 2;
      y = lowest(x - ex, z - ez, x + ex, z + ez);
    }
    else y = H(x, z);
    if (Math.abs(y) < 1e-3) return null;
    return Object.assign({}, s, { at: [s.at[0], y, s.at[2]] });
  });
  gb.placeHooks.post.push((s, h, built) => {   // city pieces placed by [x, z] or an area: move what they built
    if (!L.terrain.on || !h || !Array.isArray(h.groups) || !Array.isArray(h.solids)) return;
    let y = 0;
    if (Array.isArray(s.area)) y = lowest(s.area[0], s.area[1], s.area[2], s.area[3]);
    else if (Array.isArray(s.at) && s.at.length === 2) y = H(s.at[0], s.at[1]);
    else return;
    if (Math.abs(y) < 1e-3) return;
    for (const g of h.groups) g.position.y += y;
    for (const q of h.solids) { q.y0 += y; q.y1 += y; }
  });

  return { heights, setTerrain, sample, fbm,
    kit: {
      terrain: (o) => { const G = setTerrain(o); return G ? { cells: G.nx * G.nz, water: L.terrain.water } : null; },
      terrainNow: () => (current ? Object.assign({}, current) : null),
      terrainOptions: () => [{ name: 'hills', min: 0, max: 1 }, { name: 'rough', min: 0, max: 1 }, { name: 'water', min: 0, max: 1 }, { name: 'cliffs', min: 0, max: 1 }, { name: 'seed', min: 1, max: 9999 }]
    } };
});
