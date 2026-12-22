'use strict';
// Starhaven (3D): the rest of the town. Every place in the city used to end in plain boxes with a yellow square on them,
// standing on nothing. This is one kit for what is beyond the edge, so that all of it is built as well as what she walks
// in: five kinds of house with gables, dormers, chimneys, doors, shutters and sills, streets of them on their own ground,
// lamps along the streets, trees in the yards; and a burnt version, for the Ash Yard. All instanced: a whole quarter is
// about a dozen draws.
(function (S) {
  const T = S.town = {}, rnd = k => S.rnd(k);
  const shapes = {}, slots = {};   // slots: where the windows are on each kind, so that each can be lit or dark
  // a roof with two slopes: ridge along z, eaves either side
  const gable = (w, h, d) => { const g = new THREE.BufferGeometry(), a = w / 2, b = d / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([-a, 0, b, a, 0, b, 0, h, b, a, 0, -b, -a, 0, -b, 0, h, -b, a, 0, b, a, 0, -b, 0, h, -b, a, 0, b, 0, h, -b, 0, h, b, -a, 0, -b, -a, 0, b, 0, h, b, -a, 0, -b, 0, h, b, 0, h, -b, -a, 0, -b, a, 0, -b, a, 0, b, -a, 0, -b, a, 0, b, -a, 0, b], 3)); g.computeVertexNormals(); return g; };
  const WALL = '#ffffff', TRIM = '#e6dcf0', ROOF = '#5b62a6', RIDGE = '#474c8c', DARK = '#3a3654', WOOD = '#6e5a68', PANE = '#4a4a78', SHUT = '#7480b8';
  function kind(id) {
    if (shapes[id]) return shapes[id]; const P = S.decor.painter(), at = slots[id] = [];
    // one window: a frame, a dark pane, a sill, sometimes shutters; and its place kept, for a light behind it
    const win = (side, u, y, w, h, off, shut) => { const ry = side * Math.PI / 2, s = Math.sin(ry), c = Math.cos(ry), put = (col, ww, hh, dd, du, dy, dz) => { const lx = u + du, lz = off + dz; P.box(col, ww, hh, dd, lx * c + lz * s, y + dy, -lx * s + lz * c, { ry }); };
      put(TRIM, w + 0.24, h + 0.24, 0.08, 0, 0, 0.02); put(PANE, w, h, 0.06, 0, 0, 0.05); put(TRIM, w + 0.36, 0.1, 0.22, 0, -h / 2 - 0.12, 0.08); if (shut) for (const q of [-1, 1]) put(SHUT, w * 0.5, h + 0.06, 0.07, q * (w * 0.78), 0, 0.05);
      at.push([u * c + (off + 0.095) * s, y, -u * s + (off + 0.095) * c, ry, w, h]); };
    const chim = (x, y, z, h) => { P.box('#b09aa8', 0.7, h, 0.7, x, y + h / 2, z); P.box(TRIM, 0.9, 0.16, 0.9, x, y + h, z); for (const q of [-0.17, 0.17]) P.cyl('#a8705c', 0.11, 0.14, 0.4, 6, x + q, y + h + 0.26, z); };
    const door = (u, off) => { P.box(TRIM, 1.4, 2.5, 0.12, u, 1.2, off + 0.03); P.box(WOOD, 1.06, 2.2, 0.12, u, 1.1, off + 0.07); P.box('#a8a0b8', 1.7, 0.2, 0.7, u, 0.1, off + 0.35); };
    if (id === 'tall') {   // narrow, gable to the street, three floors and a loft
      P.box(WALL, 5, 9, 7, 0, 4.5, 0); P.box('#b8aec8', 5.16, 0.9, 7.16, 0, 0.45, 0); for (const y of [3.1, 6.1]) P.box(TRIM, 5.2, 0.16, 7.2, 0, y, 0); P.add(gable(5, 3.6, 7), WALL, 0, 9, 0); for (const s of [-1, 1]) P.box(ROOF, 4.7, 0.24, 7.7, s * 1.5, 10.78, 0, { rz: -s * 0.964 }); P.box(RIDGE, 0.34, 0.3, 7.8, 0, 12.66, 0); chim(1.4, 9.6, -2, 3);
      for (const s of [0, 2]) { for (const y of [4.6, 7.5]) for (const u of [-1.25, 1.25]) win(s, u, y, 0.9, 1.5, 3.5, y < 6); win(s, 0, 10.3, 0.8, 1.1, 3.5); } win(0, -1.2, 1.9, 1.3, 1.4, 3.5); win(2, 0, 1.9, 1.2, 1.4, 3.5); door(1.1, 3.5); for (const s of [1, 3]) for (const y of [4.6, 7.5]) win(s, 0.6, y, 0.9, 1.3, 2.5); }
    else if (id === 'wide') {   // broad, eaves to the street, two floors, dormers in the roof
      P.box(WALL, 9, 6, 6, 0, 3, 0); P.box('#b8aec8', 9.16, 0.8, 6.16, 0, 0.4, 0); P.box(TRIM, 9.2, 0.16, 6.2, 0, 3.1, 0); P.add(gable(6, 3.4, 9), WALL, 0, 6, 0, { ry: Math.PI / 2 }); for (const s of [-1, 1]) P.box(ROOF, 9.8, 0.24, 5, 0, 7.6, s * 1.76, { rx: s * 0.848 }); P.box(RIDGE, 9.9, 0.3, 0.34, 0, 9.42, 0); chim(-3.6, 7.4, 0.4, 2.8); chim(3.7, 7.4, -0.4, 2.5);
      for (const s of [0, 2]) { for (const u of [-3.2, -1.1, 1.1, 3.2]) win(s, u, 4.55, 0.95, 1.4, 3, true); for (const u of [-3.1, 3.1]) win(s, u, 1.75, 1.2, 1.4, 3); } win(2, 0, 1.75, 1.2, 1.4, 3); door(0, 3); for (const s of [1, 3]) win(s, 0, 4.6, 0.9, 1.4, 4.5);
      for (const x of [-2.2, 2.2]) for (const s of [-1, 1]) { P.box(WALL, 1.4, 1.5, 1.8, x, 7.5, s * 1.7); P.add(gable(1.8, 0.9, 2.2), ROOF, x, 8.2, s * 1.7); win(s > 0 ? 0 : 2, s * x, 7.6, 0.7, 0.85, 2.6); } }
    else if (id === 'hip') {   // square, a hipped roof with a lantern on top
      P.box(WALL, 7, 7.4, 7, 0, 3.7, 0); P.box('#b8aec8', 7.16, 0.9, 7.16, 0, 0.45, 0); P.box(TRIM, 7.24, 0.2, 7.24, 0, 3.7, 0); P.box(TRIM, 7.5, 0.24, 7.5, 0, 7.4, 0); P.add(new THREE.CylinderGeometry(1.1, 5.7, 3.2, 4, 1), ROOF, 0, 9.1, 0, { ry: Math.PI / 4 }); P.box(TRIM, 1.3, 1, 1.3, 0, 11.1, 0); P.add(new THREE.ConeGeometry(1.2, 1.2, 4), RIDGE, 0, 12.2, 0, { ry: Math.PI / 4 }); chim(2.5, 7.6, 1.6, 2.8);
      for (let s = 0; s < 4; s++) { for (const u of [-2.1, 0, 2.1]) win(s, u, 5.4, 0.95, 1.6, 3.5, u !== 0); for (const u of [-2.1, 2.1]) win(s, u, 2, 1.1, 1.5, 3.5); } door(0, 3.5); at.push([0, 11.1, 0.67, 0, 0.8, 0.6], [0, 11.1, -0.67, Math.PI, 0.8, 0.6]); }
    else if (id === 'shop') {   // low, a wing at the side, an awning over the window
      P.box(WALL, 7, 3.6, 5.4, 0, 1.8, 0); P.add(gable(5.4, 2.8, 7), WALL, 0, 3.6, 0, { ry: Math.PI / 2 }); for (const s of [-1, 1]) P.box(ROOF, 7.7, 0.24, 4.4, 0, 4.9, s * 1.6, { rx: s * 0.8 }); P.box(RIDGE, 7.8, 0.28, 0.32, 0, 6.44, 0); P.box(WALL, 3, 2.6, 4, 4.9, 1.3, 0.2); P.box(ROOF, 3.6, 0.22, 4.7, 5, 2.9, 0.2, { rz: -0.26 }); chim(-2.4, 4.8, -0.6, 2.5);
      win(0, -1.7, 1.8, 2, 1.4, 2.7); win(2, -1.6, 1.9, 1.2, 1.3, 2.7); win(2, 1.6, 1.9, 1.2, 1.3, 2.7); win(3, 0, 4.4, 0.8, 1, 3.5); win(1, 0, 4.4, 0.8, 1, 3.5); win(0, 4.9, 1.4, 0.9, 1, 2.2); door(1.7, 2.7); for (let k = 0; k < 5; k++) P.box(k % 2 ? '#f0e4ea' : '#b8688c', 0.54, 0.08, 1.3, -2.78 + k * 0.54, 2.85, 3.3, { rx: 0.42 }); }
    else if (id === 'tower') {   // a stair tower: a ring of stone at each floor, a balcony under the cap
      P.cyl(WALL, 1.9, 2.3, 16, 8, 0, 8, 0); for (const y of [4.4, 8.8, 13.2]) P.cyl(TRIM, 2.24, 2.24, 0.24, 8, 0, y, 0); P.cyl(TRIM, 2.7, 2.1, 0.7, 8, 0, 15.9, 0); P.cyl(WALL, 1.7, 1.7, 1.9, 8, 0, 17, 0); P.add(new THREE.ConeGeometry(2.6, 4.6, 8), ROOF, 0, 20.2, 0); P.cyl(TRIM, 0.05, 0.05, 1.2, 4, 0, 23, 0);
      for (let s = 0; s < 4; s++) { win(s, 0, 6.6 + s * 0.9, 0.7, 1.3, 1.98); win(s, 0, 11 - s * 0.5, 0.7, 1.3, 1.86); at.push([Math.sin(s * Math.PI / 2) * 1.62, 17.1, Math.cos(s * Math.PI / 2) * 1.62, s * Math.PI / 2, 0.8, 1]); } }
    else if (id === 'burnt') {   // what a fire leaves of a tall one: three walls stepped down, holes for windows, two rafters, a chimney still standing
      const w = '#ffffff', k = '#2c2428'; for (const [x, z, ww, dd, h] of [[-2.35, -1.2, 0.3, 4.6, 8.2], [-2.35, 2.3, 0.3, 2.4, 5.4], [2.35, -2, 0.3, 3, 6.2], [2.35, 1.4, 0.3, 3.8, 3.4], [-1.2, -3.4, 2.4, 0.3, 9], [1.2, -3.4, 2.4, 0.3, 7], [-1.7, 3.4, 1.5, 0.3, 4.6], [1.6, 3.4, 1.7, 0.3, 2.8]]) { P.box(w, ww, h, dd, x, h / 2, z); P.box('#8c8492', ww + 0.05, 0.3, dd + 0.05, x, h, z, { rz: ww > dd ? 0.05 : 0, rx: dd > ww ? 0.05 : 0 }); }
      P.box('#c0b4bc', 0.9, 11, 0.9, 1.7, 5.5, -2.7); P.box('#8c8492', 1.1, 0.3, 1.1, 1.7, 11, -2.7); for (const [x, y, z, l, a] of [[-0.4, 5.6, -0.6, 6, 0.3], [0.6, 4.4, 0.8, 5.4, -0.4], [0, 3, 1.8, 4.8, 0.14]]) P.box(k, l, 0.26, 0.26, x, y, z, { rz: a, ry: a * 0.4 }); P.add(new THREE.SphereGeometry(2.4, 9, 5, 0, 6.29, 0, 1.57), '#8a7c84', 0.4, 0, 1.2, { sy: 0.45 });
      for (const [x, y, z, ry] of [[-1.2, 5, -3.24, 0], [1.1, 5, -3.24, 0], [-1.2, 5, -3.56, Math.PI], [1.1, 5, -3.56, Math.PI], [-2.51, 4.8, -1.4, -Math.PI / 2], [-2.51, 2, -1.4, -Math.PI / 2], [2.51, 3.9, -2.1, Math.PI / 2], [-1.7, 2.3, 3.56, 0]]) { const s = Math.sin(ry), c = Math.cos(ry); P.box('#1c161c', 0.95, 1.5, 0.04, x, y, z, { ry }); at.push([x + s * 0.03, y, z + c * 0.03, ry, 0.8, 1.3]); } }
    return (shapes[id] = P.geo());
  }
  T.kind = kind;
  // houses: [{ x, y, z, ry, k: which kind, s, c: the wall's tint, far: too far off for an outline, lit: how many of its windows are lit, 0..1 }]
  // o: { glow: [colours], ink, cast, seed }. Gives back { windows, lit(on) }.
  T.houses = function (list, o) {
    o = o || {}; const by = {}, out = { meshes: [], windows: null }, gl = [], cols = o.glow || ['#ffd27a', '#ffc060', '#ffe0a0', '#ffb870']; let n = (o.seed || 0) * 53;
    const low = S.gfx.tier < 2; if (low) list = list.filter((h, i) => !h.far || i % 2);   // a small machine: half of what is far off, and no outlines on any of it
    for (const h of list) { const b = h.k + (h.far ? '|far' : ''); (by[b] = by[b] || []).push(h); kind(h.k); const s = h.s || 1, sn = Math.sin(h.ry || 0), cs = Math.cos(h.ry || 0); for (const w of slots[h.k]) if (rnd(n++) < (h.lit == null ? 0.45 : h.lit)) gl.push({ x: h.x + (w[0] * cs + w[2] * sn) * s, y: h.y + w[1] * s, z: h.z + (-w[0] * sn + w[2] * cs) * s, ry: (h.ry || 0) + w[3], sx: w[4] * s, sy: w[5] * s, c: cols[Math.floor(rnd(n + 7) * cols.length)] }); }
    for (const k in by) out.meshes.push(S.decor.inst(shapes[k.split('|')[0]], '#ffffff', by[k], { mat: S.gfx.texMat('#ffffff', /burnt|tower/.test(k) ? 'stone' : 'plaster', 1, 1, { vc: true }), ink: !low && !/far/.test(k), inkW: o.ink || 0.9, cast: !!o.cast }));
    if (gl.length) out.windows = S.decor.inst(new THREE.PlaneGeometry(1, 1), '#ffffff', gl, { mat: new THREE.MeshBasicMaterial({ color: '#ffffff' }), ink: false, cast: false });
    out.lit = on => { if (out.windows) out.windows.visible = on; return out; }; return out;
  };
  // streets of houses filling a rectangle, each facing its street; keep(x, z) says where one may stand
  // far(x, z): which of them are too far to outline
  // o: { y: height or (x, z) => height, step, street, pal, lit, seed, mix: [kinds], keep, s }
  T.rows = function (x0, x1, z0, z1, o) {
    const out = [], pal = o.pal || ['#8a80a8', '#7a78a0', '#9a88a4', '#74709a', '#a08e9c'], mix = o.mix || ['tall', 'wide', 'hip', 'tall', 'shop', 'wide', 'tall', 'tower'], st = o.street || 17, step = o.step || 9.6; let i = (o.seed || 1) * 131, row = 0;
    for (let z = z0; z <= z1; z += st / 2, row++) for (let x = x0 + (row % 2) * 2; x <= x1; x += step) { i += 7; const X = x + (rnd(i) - 0.5) * 1.6, Z = z + (rnd(i + 1) - 0.5) * 1.4; if (o.keep && !o.keep(X, Z) || rnd(i + 2) < 0.07) continue;
      out.push({ x: X, y: typeof o.y === 'function' ? o.y(X, Z) : o.y || 0, z: Z, ry: (row % 2 ? 0 : Math.PI) + (rnd(i + 3) - 0.5) * 0.12, k: mix[Math.floor(rnd(i + 4) * mix.length)], s: (o.s || 1) * (0.9 + rnd(i + 5) * 0.24), c: pal[Math.floor(rnd(i + 6) * pal.length)], lit: o.lit, far: o.far ? o.far(X, Z) : false }); }
    return out;
  };
  // the ground under it, going out until the air closes: worn paler along the streets, never one flat colour
  T.land = function (x, z, y, w, d, o) {
    o = o || {}; const nx = Math.min(70, Math.round(w / 4)), nz = Math.min(70, Math.round(d / 4)), geo = new THREE.PlaneGeometry(w, d, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate(x, 0, z); const p = geo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(o.a || '#5a567e'), b = new THREE.Color(o.b || '#46426a'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); p.setY(i, typeof y === 'function' ? y(X, Z) : y + (o.rough ? (S.noise2(X * 0.045, Z * 0.045) - 0.5) * o.rough : 0)); c.copy(a).lerp(b, S.clamp(S.noise2(X * 0.08 + 3, Z * 0.08) * 1.5 - 0.25, 0, 1)); c.toArray(col, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', o.tex || 'cobble', w / (o.tile || 4), d / (o.tile || 4), { vc: true })); m.receiveShadow = true; S.gfx.scene.add(m); return m;
  };
  // street lamps: a post with a bracket, its flame, and a pool of light on the ground under it. [[x, y, z]]
  T.lamps = function (list, o) {
    o = o || {}; if (!shapes.lamp) { const P = S.decor.painter(); P.cyl('#ffffff', 0.06, 0.09, 3.6, 6, 0, 1.8, 0); P.cyl('#ffffff', 0.2, 0.26, 0.3, 6, 0, 0.15, 0); P.box('#ffffff', 0.46, 0.06, 0.46, 0, 3.62, 0); P.add(new THREE.ConeGeometry(0.36, 0.34, 4), '#ffffff', 0, 4.38, 0, { ry: Math.PI / 4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) P.box('#ffffff', 0.04, 0.56, 0.04, a * 0.19, 3.92, b * 0.19); shapes.lamp = P.geo(); }
    const at = list.map(q => ({ x: q[0], y: q[1], z: q[2] })), col = o.col || '#ffd890'; S.decor.inst(shapes.lamp, '#2c2840', at, { mat: S.decor.tinted('#2c2840'), inkW: 0.5, cast: false });
    const fl = S.decor.inst(new THREE.OctahedronGeometry(0.2, 0), col, at.map(q => ({ x: q.x, y: q.y + 3.92, z: q.z, sy: 1.4 })), { mat: S.gfx.glow(col), ink: false, cast: false });
    const g = new THREE.CircleGeometry(2.6, 20); g.rotateX(-Math.PI / 2); const po = S.decor.inst(g, col, at.map(q => ({ x: q.x, y: q.y + 0.04, z: q.z })), { mat: new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending }), ink: false, cast: false });
    return { lit: on => { fl.visible = po.visible = on; } };
  };
  // trees in the yards between: round, or bare. [[x, y, z, size]]
  T.trees = function (list, o) {
    o = o || {}; const id = o.bare ? 'bare' : 'tree'; if (!shapes[id]) { const P = S.decor.painter(); if (o.bare) { P.cyl('#ffffff', 0.12, 0.26, 3, 6, 0, 1.5, 0); for (let k = 0; k < 7; k++) { const a = k * 2.4, t = 0.55 + (k % 3) * 0.16; P.add(new THREE.CylinderGeometry(0.03, 0.09, 1.9 - k * 0.1, 5).translate(0, 0.9 - k * 0.05, 0), '#ffffff', 0, 1.5 + k * 0.24, 0, { ry: a, rx: t }); } } else { P.cyl('#6a5a6a', 0.14, 0.24, 2, 6, 0, 1, 0); for (const [x, y, z, r] of [[0, 3.2, 0, 1.4], [0.9, 2.6, 0.3, 0.95], [-0.8, 2.7, -0.4, 1], [0.1, 4.1, -0.2, 0.9]]) P.ball('#ffffff', r, x, y, z); } shapes[id] = P.geo(); }
    return S.decor.inst(shapes[id], '#ffffff', list.map((q, i) => ({ x: q[0], y: q[1], z: q[2], s: q[3] || 1, ry: i * 1.7, c: (o.cols || ['#4f7a72', '#5a6f8e', '#48706a'])[i % (o.cols || [1, 1, 1]).length] })), { mat: S.decor.tinted('#ffffff'), inkW: 0.6, cast: false });
  };
})(window.SH);
