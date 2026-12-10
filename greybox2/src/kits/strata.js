/* STRATA: layered canyon rock. One rock column per seed (thick hard sandstone beds, packets of thin soft shale, green
   and turquoise mineral seams, dark mudstone) drives both the shape and the colour: hard beds stand out as ledges,
   soft beds weather back, and the colour bands sit exactly on the ledges. Rock is drawn as one mesh per piece with
   vertex colours (no textures), dusty on top; the collision is a few hidden climbable boxes, so she can climb the
   sides and stand on top.
     { "type": "butte",  "at": [x, z], "radius": 6, "height": 12, "seed": 1, "palette": "desert" }   a flat-topped rock
     { "type": "mesa",   "at": [x, z], "radius": 14, "height": 9 }                                    a wide one
     { "type": "hoodoo", "at": [x, z], "radius": 1.4, "height": 7 }                                   a thin pillar with a cap rock
     { "type": "rockwall", "from": [x, z], "to": [x, z], "height": 8, "thick": 3 }                    a canyon wall
     { "type": "canyon", "area": [x0, z0, x1, z1], "n": 8, "seed": 1 }                                buttes, hoodoos and walls round an area
   Palettes: desert, dusk (verdigris), ember (salt and ember), red, pale. The prompter adds a canyon for canyon, mesa,
   butte, badlands, desert rock and red rock words. Kit: rockColumn(seed, palette) -> beds, strataPieces(). */
GB.module('strata', { needs: ['level', 'render'] }, (gb) => {
  const L = gb.level, scene = gb.render.scene;
  const PAL = {
    desert: { cream: '#e6dac1', ochre: '#c6a468', terracotta: '#b0705a', rose: '#c9a199', turquoise: '#62a09a', green: '#839b7b', umber: '#66503f', shadow: '#3a2c25', sand: '#d9c7a4', bone: '#eee6d4' },
    dusk: { cream: '#dcd6c2', ochre: '#b98a52', terracotta: '#96564a', rose: '#b98f9a', turquoise: '#4c9a9c', green: '#6a9480', umber: '#4b3d3a', shadow: '#2a2426', sand: '#c9bb9d', bone: '#e6e1d0' },
    ember: { cream: '#f0e4cf', ochre: '#d6a054', terracotta: '#c26243', rose: '#d6a79a', turquoise: '#74aaa0', green: '#93a57c', umber: '#6a4a35', shadow: '#3b2a20', sand: '#e3cda6', bone: '#f6eedd' },
    red: { cream: '#e8b48c', ochre: '#c9783f', terracotta: '#a8452c', rose: '#c9775f', turquoise: '#5f9d93', green: '#7f8f62', umber: '#5e3424', shadow: '#33190f', sand: '#d9925f', bone: '#f0cfb0' },
    pale: { cream: '#ece8dd', ochre: '#cfc0a0', terracotta: '#b9a08e', rose: '#d0bdb4', turquoise: '#8fb3ad', green: '#a3ae96', umber: '#8a7d6e', shadow: '#5a5048', sand: '#e0d6c2', bone: '#f5f2ea' }
  };
  const rngOf = (seed) => { let s = (Math.abs(Math.floor(seed || 1)) % 2147483646) + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    r.range = (a, b) => a + r() * (b - a); r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = (a) => a[Math.floor(r() * a.length)]; return r; };
  const h1 = (x) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
  const n1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u; };
  const n2 = (x, y) => n1(x + n1(y * 1.7) * 7.3) * 0.6 + n1(y * 2.3 + x * 0.37) * 0.4;
  // ---- the column: beds bottom to top over [0, span)
  const COLS = new Map();
  function column(seed, palette) {
    const key = seed + '|' + palette; if (COLS.has(key)) return COLS.get(key);
    const r = rngOf(seed * 7919 + 13), P = PAL[palette] || PAL.desert, beds = [];
    let y = 0;
    const span = 40;
    while (y < span) {
      const m = r();
      if (m < 0.34) { const t = r.range(0.6, 1.6); beds.push({ t, hard: r.range(0.78, 1), c: r.pick(['cream', 'sand', 'ochre', 'cream', 'bone']), tone: r.range(-0.06, 0.06) }); y += t; }
      else if (m < 0.8) { const n = r.int(3, 7), fam = r.pick([['terracotta', 'umber', 'ochre'], ['rose', 'terracotta', 'cream'], ['ochre', 'sand', 'umber'], ['terracotta', 'rose', 'sand']]);
        for (let i = 0; i < n && y < span; i++) { const t = r.range(0.1, 0.3); beds.push({ t, hard: r.range(0.12, 0.6), c: r.pick(fam), tone: r.range(-0.1, 0.08) }); y += t; } }
      else if (m < 0.92) { const t = r.range(0.1, 0.22), c = r.pick(['turquoise', 'green', 'turquoise', 'rose']);
        beds.push({ t: t * 0.5, hard: 0.7, c: 'bone', tone: 0 }, { t, hard: 0.35, c, tone: r.range(-0.05, 0.05) }, { t: t * 0.5, hard: 0.7, c: 'bone', tone: 0 }); y += t * 2; }
      else { const t = r.range(0.25, 0.55); beds.push({ t, hard: r.range(0, 0.2), c: r.pick(['umber', 'shadow', 'umber']), tone: r.range(-0.04, 0.06) }); y += t; }
    }
    let a = 0; for (const b of beds) { b.a = a; a += b.t; b.b = a; b.col = new T.Color(P[b.c]).multiplyScalar(1 + b.tone); }
    const col = { beds, span: a, dust: new T.Color(P.sand), P };
    COLS.set(key, col); return col;
  }
  function bedAt(col, y) {
    const u = ((y % col.span) + col.span) % col.span, B = col.beds;
    let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (B[m].b <= u) lo = m + 1; else hi = m; }
    return { bed: B[lo], t: (u - B[lo].a) / B[lo].t };
  }
  // -1 deep recess .. +1 proud ledge; thin beds are left to the colour
  function relief(col, y) {
    const { bed, t } = bedAt(col, y); if (bed.t < 0.12) return 0;
    const s = 2 * t - 1, s2 = s * s, plateau = 1 - s2 * s2 * s2;
    return (2 * bed.hard - 1) * plateau - 0.35 * (1 - plateau);
  }
  // ---- a piece: an elliptical rock revolved round a centre, pushed in and out by the column
  // shape(yN) -> radius factor at height 0..1 (1 = full radius)
  const SHAPES = {
    butte: (y) => (y < 0.06 ? 1.12 - y * 2 : 1 - y * 0.08),
    mesa: (y) => (y < 0.05 ? 1.08 - y * 1.6 : 1 - y * 0.05),
    hoodoo: (y) => (y > 0.86 ? 1.55 : 0.75 + 0.25 * Math.cos(y * 9) * (1 - y) + (y < 0.1 ? 0.4 * (0.1 - y) * 10 : 0)),
    wall: (y) => 1 - y * 0.18
  };
  const PIECES = [];
  function build(s, kind) {
    const seed = s.seed || 1, pal = s.palette || 'desert', col = column(seed, pal), r = rngOf(seed * 31 + 7);
    let cx, cz, A, B, yaw, H;
    if (kind === 'wall') {
      const f = s.from || [0, 0], to = s.to || [10, 0];
      cx = (f[0] + to[0]) / 2; cz = (f[1] + to[1]) / 2; A = Math.max(1, Math.hypot(to[0] - f[0], to[1] - f[1]) / 2); B = (s.thick || 3) / 2; yaw = Math.atan2(to[1] - f[1], to[0] - f[0]); H = s.height || 8;
    } else {
      const at = s.at || [0, 0]; cx = at[0]; cz = at[at.length - 1];
      const R = s.radius || { butte: 6, mesa: 14, hoodoo: 1.4 }[kind]; A = R * (s.stretch || r.range(1, 1.35)); B = R; yaw = s.yaw != null ? s.yaw : r() * 6.283; H = s.height || { butte: 12, mesa: 9, hoodoo: 7 }[kind];
    }
    const base = L.base ? L.base(cx, cz) : 0, shape = SHAPES[kind], off = r() * 40;   // where in the column this rock starts
    const segs = Math.max(20, Math.min(64, Math.round((A + B) * 3))), dy = H > 10 ? 0.16 : 0.12, rings = Math.ceil(H / dy) + 1;
    const ledge = Math.min(0.28, 0.025 * (A + B) + 0.1);
    const pos = [], colr = [], idx = [], cy = Math.cos(yaw), sy = Math.sin(yaw), c = new T.Color();
    const ring = (i) => i * (segs + 1);
    for (let i = 0; i < rings; i++) {
      const y = Math.min(H, i * dy), yN = y / H, rel = relief(col, y + off), bd = bedAt(col, y + off).bed;
      for (let j = 0; j <= segs; j++) {
        const th = (j / segs) * Math.PI * 2, yb = Math.floor((y + off) * 0.7) * 1.3, n = (n2(th * 2.3 + off, y * 0.12) - 0.5) + (n2(th * 7.1 + yb, yb) - 0.5) * 0.45, crack = Math.pow(Math.abs(Math.sin(th * 5 + off + yb * 0.3)), 30) * 0.5;
        // offsets in metres, so a long thin wall gets the same ledges as a round butte (not stretched along it)
        const sh = shape(yN), d = n * 0.18 * B * sh + rel * ledge - crack * (rel > 0.3 ? 1 : 0);
        const lx = Math.cos(th) * (A * sh + d), lz = Math.sin(th) * (B * sh + d);
        pos.push(cx + lx * cy - lz * sy, base + y, cz + lx * sy + lz * cy);
        const lam = 1 + (n1((y + off) * 22) - 0.5) * 0.12 + (rel < -0.2 ? -0.12 : rel > 0.5 ? 0.05 : 0);
        c.copy(bd.col).multiplyScalar(lam); if (yN > 0.97) c.lerp(col.dust, 0.6); if (y < 0.4) c.lerp(col.dust, 0.5 * (1 - y / 0.4));
        colr.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = ring(i) + j, b = a + 1, d = ring(i + 1) + j, e = d + 1; idx.push(a, d, b, b, d, e); }
    // the top: a dusty cap (a fan from the middle of the last ring)
    const top = pos.length / 3, last = ring(rings - 1);
    pos.push(cx, base + H, cz); c.copy(col.dust).lerp(bedAt(col, H + off).bed.col, 0.3); colr.push(c.r, c.g, c.b);
    for (let j = 0; j < segs; j++) idx.push(top, last + j + 1, last + j);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true }));
    mesh.castShadow = mesh.receiveShadow = true; mesh.userData.strata = kind; scene.add(mesh);
    // collision: hidden climbable boxes along the long axis, a little inside the rock
    const boxes = [], n = Math.max(1, Math.round(A / B)), topK = kind === 'hoodoo' ? 0.8 : 0.78;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : -A + B + (i / (n - 1)) * (2 * A - 2 * B), w = 2 * B * topK * (n === 1 ? Math.min(1.2, A / B) : 1);
      const bx = cx + u * cy, bz = cz + u * sy, ww = kind === 'hoodoo' ? 2 * B * 0.8 : w;
      const b = L.box(bx, base, bz, ww, H, kind === 'hoodoo' ? ww : 2 * B * topK, 0x9a8a70, true);
      b.mesh.visible = false; b.solid.surface = 'stone'; boxes.push(b);
    }
    const piece = { kind, mesh, boxes, at: [cx, base, cz], H };
    PIECES.push(piece);
    return piece;
  }
  function remove(p) {
    if (!p) return; if (p.mesh) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); }
    for (const b of p.boxes || []) L.removePiece(b);
    const i = PIECES.indexOf(p); if (i >= 0) PIECES.splice(i, 1);
  }
  for (const kind of ['butte', 'mesa', 'hoodoo']) gb.thing(kind, { label: kind[0].toUpperCase() + kind.slice(1), place: (s) => build(s, kind), remove });
  gb.thing('rockwall', { label: 'Rock wall', place: (s) => build(s, 'wall'), remove });
  // a canyon: walls on two sides and buttes and hoodoos scattered round the edge of an area, kept off its middle
  gb.thing('canyon', { label: 'Canyon', place: (s) => {
    const a = s.area || [-30, -30, 30, 30], r = rngOf((s.seed || 1) * 101), out = [], pal = s.palette || 'desert';
    const cx = (a[0] + a[2]) / 2, cz = (a[1] + a[3]) / 2, rx = (a[2] - a[0]) / 2, rz = (a[3] - a[1]) / 2;
    const n = s.n || 8, keep = s.keep || [];
    const free = (x, z, rad) => !keep.some((k) => x > k[0] - rad && x < k[2] + rad && z > k[1] - rad && z < k[3] + rad);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + r.range(-0.3, 0.3), kind = r() < 0.25 ? 'hoodoo' : r() < 0.2 ? 'mesa' : 'butte', rad = kind === 'hoodoo' ? r.range(1, 1.8) : kind === 'mesa' ? r.range(8, 12) : r.range(3.5, 7);
      let x = 0, z = 0, ok = false;   // walk out along the angle until it clears the kept boxes (stays inside the area)
      for (let f = r.range(0.6, 0.8); f <= 1.001 && !ok; f += 0.05) { x = cx + Math.cos(ang) * rx * f; z = cz + Math.sin(ang) * rz * f; ok = free(x, z, rad + 2); }
      if (!ok) continue;
      out.push(build({ at: [x, z], radius: rad, height: kind === 'hoodoo' ? r.range(5, 9) : r.range(7, 16), seed: (s.seed || 1) * 17 + i, palette: pal }, kind));
    }
    if (s.walls !== false) for (const side of [-1, 1]) {
      const z = cz + side * (rz + 3);
      out.push(build({ from: [a[0] - 2, z], to: [a[2] + 2, z], height: r.range(10, 16), thick: r.range(3, 5), seed: (s.seed || 1) * 7 + side + 3, palette: pal }, 'wall'));
    }
    return { many: out };
  }, remove: (h) => { for (const p of (h && h.many) || []) remove(p); } });
  return { PIECES, column, relief, kit: {
    rockColumn: (seed, palette) => column(seed || 1, palette || 'desert').beds.map((b) => ({ from: +b.a.toFixed(2), to: +b.b.toFixed(2), color: b.c, hard: +b.hard.toFixed(2) })),
    strataPieces: () => PIECES.map((p) => ({ kind: p.kind, at: p.at.map((v) => +v.toFixed(1)), height: +p.H.toFixed(1), boxes: p.boxes.length }))
  } };
});
