'use strict';
// Starhaven (3D): the things in the world, built from toon volumes and inked. Hollowmere's cottages (timber and
// stone under snow, a warm window, smoke), the pines of the Winter Wood (drawn many at once), the well, the Accord
// stone, snares, the white Stair that comes down out of the sky, the Horizon's curtain, and the low star.
(function (S) {
  const P = S.props = {};
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);

  // ---- a cottage: stone footing, timber walls, a steep roof heavy with snow, a chimney, a door and a lit window
  // a lit room seen through a window: warm firelight, the shape of a table and a chair, someone moving past
  const interiors = [];
  function interior(seed) {
    const k = Math.abs(Math.round(seed)) % 3; if (interiors[k]) return interiors[k];
    const c = document.createElement('canvas'); c.width = 64; c.height = 56; const g = c.getContext('2d');
    const gr = g.createRadialGradient(k === 1 ? 12 : 50, 44, 2, 32, 30, 50); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(0.45, '#ffb860'); gr.addColorStop(1, '#a8603a'); g.fillStyle = gr; g.fillRect(0, 0, 64, 56);
    g.fillStyle = 'rgba(80,36,30,0.75)'; g.fillRect(8, 38, 34, 4); g.fillRect(12, 42, 3, 12); g.fillRect(36, 42, 3, 12);   // a table
    if (k !== 2) { g.fillRect(46, 30, 3, 24); g.fillRect(46, 30, 10, 3); }                                                        // a chair
    if (k === 0) { g.beginPath(); g.arc(24, 22, 5, 0, 6.3); g.fill(); g.fillRect(19, 27, 10, 14); }                                // someone at the table
    if (k === 2) { g.fillStyle = 'rgba(255,240,180,0.9)'; g.beginPath(); g.arc(22, 34, 3, 0, 6.3); g.fill(); g.fillStyle = 'rgba(80,36,30,0.7)'; g.fillRect(40, 10, 16, 20); }   // a candle; a picture on the wall
    g.fillStyle = 'rgba(60,30,30,0.5)'; g.fillRect(31, 0, 2, 56); g.fillRect(0, 27, 64, 2);                                       // the frame's cross
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (interiors[k] = new THREE.MeshBasicMaterial({ map: t }));
  }
  P.cottage = function (o) {
    const g = new THREE.Group(), w = o.w || 6, d = o.d || 5, h = o.h || 2.8, rh = o.rh || 2.4, wall = o.wall || '#7a5a44', roof = o.roof || '#4a3a48';
    const base = M(new THREE.BoxGeometry(w + 0.3, 0.6, d + 0.3), '#a8a8c8'); base.position.y = 0.3; g.add(base);
    const body = M(new THREE.BoxGeometry(w, h, d), wall, { mat: S.gfx.texMat(wall, 'plaster', 1.5, 1) }); body.position.y = 0.6 + h / 2; g.add(body);
    // timber framing: dark beams on the long walls
    for (const sz of [-1, 1]) for (let i = 0; i <= 3; i++) { const b = M(new THREE.BoxGeometry(0.16, h, 0.12), '#8a5a44', { ink: false }); b.position.set(-w / 2 + i * w / 3, 0.6 + h / 2, sz * (d / 2 + 0.04)); g.add(b); }
    { const b = M(new THREE.BoxGeometry(w, 0.16, 0.12), '#8a5a44', { ink: false }); b.position.set(0, 0.6 + h * 0.55, d / 2 + 0.05); g.add(b); }
    // the gable walls: posts, a rail, braces crossed under it, a shuttered window with snow on its sill (lit, if anyone is home)
    for (const sx of [-1, 1]) { const at = (geo, col, y, z, rx, o2) => { const b = M(geo, col, o2 || { ink: false }); b.position.set(sx * (w / 2 + 0.05), y, z); b.rotation.x = rx || 0; g.add(b); return b; }, lit = !o.dark && sx > 0;
      for (const z of [-d / 2 + 0.08, 0, d / 2 - 0.08]) at(new THREE.BoxGeometry(0.12, z ? h : h * 0.42, 0.18), '#8a5a44', z ? 0.6 + h / 2 : 0.6 + h * 0.21, z);
      at(new THREE.BoxGeometry(0.13, 0.16, d), '#8a5a44', 0.6 + h * 0.44, 0); at(new THREE.BoxGeometry(0.14, 0.2, d + 0.1), '#8a5a44', 0.6 + h - 0.05, 0);
      const bl = Math.hypot(d / 2 - 0.3, h * 0.42), ba = Math.atan2(h * 0.42, d / 2 - 0.3); for (const s of [-1, 1]) at(new THREE.BoxGeometry(0.1, 0.13, bl * 0.92), '#8a5a44', 0.6 + h * 0.21, s * d / 4, s * ba);
      at(new THREE.BoxGeometry(0.1, rh * 0.8, 0.16), '#8a5a44', 0.6 + h + rh * 0.4, 0); for (const s of [-1, 1]) at(new THREE.BoxGeometry(0.1, 0.13, d * 0.36), '#8a5a44', 0.6 + h + rh * 0.32, s * d * 0.17, -s * 0.75);
      const wy = 0.6 + h * 0.7, wn = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), lit ? S.gfx.glow('#ffc878') : S.gfx.glow('#38304c')); wn.position.set(sx * (w / 2 + 0.03), wy, 0); wn.rotation.y = sx * Math.PI / 2; g.add(wn);
      at(new THREE.BoxGeometry(0.08, 0.86, 0.06), '#3a2a20', wy, 0); at(new THREE.BoxGeometry(0.08, 0.06, 0.86), '#3a2a20', wy, 0); at(new THREE.BoxGeometry(0.22, 0.1, 1.1), '#6a4636', wy - 0.46, 0); at(new THREE.SphereGeometry(0.5, 8, 5, 0, 6.3, 0, 1.5), '#f6f8ff', wy - 0.42, 0).scale.set(0.22, 0.2, 1.05);
      for (const s of [-1, 1]) { at(new THREE.BoxGeometry(0.07, 0.92, 0.4), S.shade(roof, 0.9), wy, s * 0.68, 0, { inkW: 0.5 }); for (const yy of [-0.22, 0.22]) at(new THREE.BoxGeometry(0.1, 0.05, 0.34), S.shade(roof, 1.2), wy + yy, s * 0.68); } }
    for (let i = 0; i < Math.floor((w + d) * 1.6); i++) { const u = S.rnd(i * 3 + w), s = i % 2 ? 1 : -1, long = i % 4 < 2, st = M(new THREE.DodecahedronGeometry(0.2 + S.rnd(i * 7) * 0.12, 0), i % 3 ? '#9c9abc' : '#8886a8', { flat: true, inkW: 0.5 }); st.position.set(long ? (u - 0.5) * w : s * (w / 2 + 0.14), 0.2 + S.rnd(i * 5) * 0.25, long ? s * (d / 2 + 0.14) : (u - 0.5) * d); st.scale.set(1.2, 0.8, 1.2); g.add(st); }   // field stones in the footing
    // the roof: a triangular prism, and the snow lying on it a little proud of the slates
    const shape = new THREE.Shape(); shape.moveTo(-w / 2 - 0.5, 0); shape.lineTo(0, rh); shape.lineTo(w / 2 + 0.5, 0); shape.lineTo(-w / 2 - 0.5, 0);
    const rg = new THREE.ExtrudeGeometry(shape, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.8) / 2);
    const r = M(rg, roof, { mat: S.gfx.texMat(roof, 'shingle', 1.4, 1.4) }); r.position.y = 0.6 + h; r.rotation.y = Math.PI / 2; r.scale.x = d / w > 1 ? 1 : 1; g.add(r);
    const sg = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.55, 0.15); s.lineTo(0, rh + 0.16); s.lineTo(w / 2 + 0.55, 0.15); s.lineTo(w / 2 + 0.3, 0.32); s.lineTo(0, rh + 0.02); s.lineTo(-w / 2 - 0.3, 0.32); return s; })(), { depth: d + 0.9, bevelEnabled: false }); sg.translate(0, 0, -(d + 0.9) / 2);
    const snow = M(sg, '#f4f6ff', { ink: false }); snow.position.y = 0.6 + h; snow.rotation.y = Math.PI / 2; g.add(snow);
    // gable ends
    const gab = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(0, rh * 0.95); s.lineTo(d / 2, 0); return s; })());
    for (const sx of [-1, 1]) { const gm = M(gab, wall, { side: THREE.DoubleSide, ink: false }); gm.position.set(sx * (w / 2 + 0.01), 0.6 + h, 0); gm.rotation.y = Math.PI / 2; g.add(gm); }
    // chimney and its smoke
    const ch = M(new THREE.BoxGeometry(0.7, 1.8, 0.7), '#b0a0b0'); ch.position.set(w * 0.25, 0.6 + h + rh * 0.6, -d * 0.2); g.add(ch);
    if (o.smoke !== false) { const sm = P.smoke(); sm.position.set(w * 0.25, 0.6 + h + rh * 0.6 + 1, -d * 0.2); g.add(sm); g.userData.smoke = sm; }
    // the door and the window, on the front (+Z)
    const door = M(new THREE.BoxGeometry(1.0, 1.9, 0.12), '#8a5038'); door.position.set(-w * 0.18, 0.6 + 0.95, d / 2 + 0.06); g.add(door);
    for (const [dx, dy, ww, hh] of [[-0.58, 0.95, 0.14, 2.0], [0.58, 0.95, 0.14, 2.0], [0, 1.98, 1.36, 0.16]]) { const j = M(new THREE.BoxGeometry(ww, hh, 0.2), '#6a4636', { inkW: 0.5 }); j.position.set(-w * 0.18 + dx, 0.6 + dy, d / 2 + 0.08); g.add(j); }   // the door's frame, planks and handle
    for (const dx of [-0.25, 0, 0.25]) { const j = M(new THREE.BoxGeometry(0.02, 1.8, 0.02), '#5a3020', { ink: false }); j.position.set(-w * 0.18 + dx, 1.55, d / 2 + 0.125); g.add(j); } { const kn = M(new THREE.SphereGeometry(0.05, 8, 6), '#e8c070', { ink: false }); kn.position.set(-w * 0.18 + 0.36, 1.5, d / 2 + 0.16); g.add(kn); }
    { const wr = M(new THREE.TorusGeometry(0.24, 0.07, 6, 14), '#3f7a5a', { flat: true, inkW: 0.5 }); wr.position.set(-w * 0.18, 2.05, d / 2 + 0.17); g.add(wr); for (let i = 0; i < 6; i++) { const b = M(new THREE.SphereGeometry(0.035, 6, 5), '#e8485a', { ink: false }); b.position.set(-w * 0.18 + Math.sin(i * 1.05) * 0.24, 2.05 + Math.cos(i * 1.05) * 0.24, d / 2 + 0.24); g.add(b); } const bow = M(new THREE.OctahedronGeometry(0.09, 0), '#e8485a', { inkW: 0.3 }); bow.scale.set(1.7, 0.8, 0.5); bow.position.set(-w * 0.18, 1.8, d / 2 + 0.24); g.add(bow); }   // a wreath for midwinter
    for (const s of [-1, 1]) { const sh = M(new THREE.BoxGeometry(0.4, 0.92, 0.07), S.shade(roof, 0.9), { inkW: 0.5 }); sh.position.set(w * 0.22 + s * 0.72, 0.6 + h * 0.58, d / 2 + 0.09); g.add(sh); } { const bx = M(new THREE.BoxGeometry(1.1, 0.2, 0.26), '#6a4636', { inkW: 0.5 }); bx.position.set(w * 0.22, 0.6 + h * 0.58 - 0.54, d / 2 + 0.18); g.add(bx); const sn = M(new THREE.SphereGeometry(0.5, 8, 5, 0, 6.3, 0, 1.5), '#f6f8ff', { ink: false }); sn.scale.set(1.05, 0.22, 0.26); sn.position.set(w * 0.22, 0.6 + h * 0.58 - 0.45, d / 2 + 0.18); g.add(sn); }
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), o.dark ? S.gfx.glow('#2a2236') : interior(o.x || 0)); win.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.07); g.add(win);
    if (!o.dark) { const pool = S.decor && S.decor.pool ? S.decor.pool(2.6, '#ffb860', 0.4) : null; if (pool) { pool.position.set(w * 0.22, 0.03, d / 2 + 1.4); g.add(pool); } }   // its light lying on the snow
    const fr = M(new THREE.BoxGeometry(1.06, 0.1, 0.1), '#3a2a20', { ink: false }); fr.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.1); g.add(fr);
    const fr2 = M(new THREE.BoxGeometry(0.1, 0.9, 0.1), '#3a2a20', { ink: false }); fr2.position.copy(fr.position); g.add(fr2);
    if (!o.dark) { const gl = S.gfx.glowSprite('#ffb060', 2.2, 0.35); gl.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.4); g.add(gl); g.userData.win = win; g.userData.glow = gl; }
    g.userData.w = w; g.userData.d = d;
    return g;
  };

  // ---- smoke: a few soft puffs that rise, drift and fade, recycled
  P.smoke = function () {
    const g = new THREE.Group(); g.userData.puffs = [];
    if (!P.puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 5; i++) { const gx = 22 + (i % 3) * 10, gy = 24 + (i >> 1) * 8, gr = x.createRadialGradient(gx, gy, 1, gx, gy, 18); gr.addColorStop(0, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); } P.puffTex = new THREE.CanvasTexture(c); }   // a soft, lumpy puff
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.puffTex, color: '#d8d4e4', transparent: true, opacity: 0.4, depthWrite: false })); s.userData.k = i / 6; g.add(s); g.userData.puffs.push(s); }
    return g;
  };
  P.tickSmoke = function (g, dt, t) {
    for (const s of g.userData.puffs) { s.userData.k = (s.userData.k + dt * 0.12) % 1; const k = s.userData.k; s.position.set(Math.sin(t * 0.3 + k * 6) * 0.4 + k * 1.6, k * 5, 0); const sc = 0.6 + k * 2; s.scale.set(sc, sc, 1); s.material.opacity = 0.45 * (1 - k); }
  };

  // ---- pines, many at once: a trunk, three tiers of boughs, and snow on each tier
  P.pines = function (list) {
    const g = new THREE.Group(), n = list.length;
    // fuller pines: four tiers of soft boughs, each with a drooping skirt under it and snow along its top
    const parts = [[new THREE.CylinderGeometry(0.16, 0.24, 1.6, 6), '#7a5440', (t, h) => [0, 0.8 * h, 0, h * 0.9], { ink: true }]];
    const skirt = (rr, hh) => { const gg = new THREE.ConeGeometry(rr, hh, 12, 1, true); const pp = gg.attributes.position; for (let k = 0; k < pp.count; k++) { const yy = pp.getY(k); if (yy < 0) { const a = Math.atan2(pp.getZ(k), pp.getX(k)); pp.setY(k, yy - Math.abs(Math.sin(a * 6)) * hh * 0.16); } } gg.computeVertexNormals(); return gg; };   /* a scalloped hem */
    for (let i = 0; i < 4; i++) {
      const rr = 1.55 - i * 0.3, hh = 1.6 - i * 0.2, y = 1.3 + i * 0.95;
      parts.push([skirt(rr * 1.05, hh), i % 2 ? '#4a9a90' : '#3a8682', (t, h) => [0, y * h, 0, h], { ink: true, tint: true, side: true }]);
      parts.push([new THREE.ConeGeometry(rr * 0.72, hh * 0.8, 10), i % 2 ? '#3a8682' : '#4a9a90', (t, h) => [0, (y + hh * 0.18) * h, 0, h], { tint: true }]);
      parts.push([new THREE.ConeGeometry(rr * 0.8, hh * 0.38, 10), '#eef2fc', (t, h) => [0, (y + hh * 0.36) * h, 0, h], {}]);
    }
    // a whole pine is one shape: its paint, how far each part sways and whether it takes the tree's own tint are laid into the
    // points. (It was thirteen shapes, each drawn for the whole wood, wherever she looked.) Then the wood is cut into squares,
    // so what is behind her, or too far off to throw a shadow here, is not drawn.
    const P0 = [], N0 = [], C0 = [], A0 = [], P1 = [], N1 = [], mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), c = new THREE.Color(), nm = new THREE.Matrix3();
    parts.forEach(([geo, col, place, f], pi) => {
      const [x, y, z, h] = place({}, 1), G = geo.toNonIndexed(), p = G.attributes.position, nn = G.attributes.normal, amp = pi ? 0.05 + Math.floor((pi - 1) / 3) * 0.02 : 0; mtx.compose(pos.set(x, y, z), q.setFromAxisAngle(up, pi * 0.4), sc.set(h, h, h)); nm.getNormalMatrix(mtx); c.set(col);
      for (let i = 0; i < p.count; i++) { A0.push(Math.max(p.getY(i) + 0.8, 0) * amp, f.tint ? 1 : 0); C0.push(c.r, c.g, c.b); v.fromBufferAttribute(p, i).applyMatrix4(mtx); P0.push(v.x, v.y, v.z); if (f.ink) P1.push(v.x, v.y, v.z); v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); N0.push(v.x, v.y, v.z); if (f.ink) N1.push(v.x, v.y, v.z); }
    });
    const F = a => new THREE.Float32BufferAttribute(a, 3), tree = new THREE.BufferGeometry(), line = new THREE.BufferGeometry(); tree.setAttribute('position', F(P0)); tree.setAttribute('normal', F(N0)); tree.setAttribute('color', F(C0)); tree.setAttribute('sway', new THREE.Float32BufferAttribute(A0, 2)); line.setAttribute('position', F(P1)); line.setAttribute('normal', F(N1));
    const im = new THREE.InstancedMesh(tree, S.gfx.swayMat('#ffffff', { soft: 1.5, side: THREE.DoubleSide, laid: true }), n), tint = new THREE.Color(), TINTS = ['#ffffff', '#d8f0ff', '#e8ffe0', '#c8dcf0', '#f0f8ff'];
    list.forEach((t, i) => { sc.set(t.h * (t.w || 1), t.h, t.h * (t.w || 1)); mtx.compose(pos.set(t.x, t.y, t.z), q.setFromAxisAngle(up, t.rot || 0), sc); im.setMatrixAt(i, mtx); im.setColorAt(i, tint.set(TINTS[Math.floor(S.rnd(t.x * 3.7 + t.z) * TINTS.length)])); });   /* each pine a slightly different green */
    im.castShadow = im.receiveShadow = true; S.gfx.inkMany(im, 1.1, null, 1.5); if (im.children[0]) im.children[0].geometry = line; g.add(im); if (n) S.gfx.cells(im, 30);
    return g;
  };

  // ---- the well at the heart of the square
  P.well = function () {
    const g = new THREE.Group();
    const ring = M(new THREE.CylinderGeometry(1.15, 1.25, 0.9, 16, 1, true), '#8a8a9a', { side: THREE.DoubleSide }); ring.position.y = 0.45; g.add(ring);
    const lip = M(new THREE.TorusGeometry(1.18, 0.14, 6, 18), '#a8a8b8'); lip.rotation.x = Math.PI / 2; lip.position.y = 0.9; g.add(lip);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), S.gfx.glow('#1a2240')); water.rotation.x = -Math.PI / 2; water.position.y = 0.3; g.add(water);
    for (const sx of [-1, 1]) { const p = M(new THREE.BoxGeometry(0.18, 2.2, 0.18), '#5a3e2a'); p.position.set(sx * 1.05, 1.1, 0); g.add(p); }
    const beam = M(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 6), '#5a3e2a'); beam.rotation.z = Math.PI / 2; beam.position.y = 2.0; g.add(beam);
    const rs = new THREE.Shape(); rs.moveTo(-1.5, 0); rs.lineTo(0, 0.8); rs.lineTo(1.5, 0); const rf = M(new THREE.ExtrudeGeometry(rs, { depth: 1.2, bevelEnabled: false }), '#d8607a'); rf.position.set(0, 2.15, -0.6); g.add(rf);
    const bucket = M(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 8), '#7a5638'); bucket.position.set(0.3, 1.35, 0); g.add(bucket);
    return g;
  };

  // ---- the Accord stone: white stone that never takes the snow, a sun on one face and a moon on the other
  P.accordStone = function () {
    const g = new THREE.Group();
    const s = M(new THREE.BoxGeometry(1.0, 2.4, 0.5), '#f0f0f8', { inkW: 1.3 }); s.position.y = 1.2; g.add(s);
    const top = M(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 12, 1, false, 0, Math.PI), '#f0f0f8'); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 2.4; g.add(top);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), S.gfx.glow('#d8a040')); sun.position.set(0, 1.7, 0.26); g.add(sun);
    for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.14), S.gfx.glow('#d8a040')); const a = i / 8 * Math.PI * 2; r.position.set(Math.cos(a) * 0.32, 1.7 + Math.sin(a) * 0.32, 0.26); r.rotation.z = a - Math.PI / 2; g.add(r); }
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), S.gfx.glow('#8a9ac8')); moon.position.set(0, 1.7, -0.26); moon.rotation.y = Math.PI; g.add(moon);
    // the words cut under the sun: WHAT IS PUT OUT BELOW IS PAID FOR IN LIGHT, in the sky's script
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#5a5a78'; x.lineWidth = 3; x.lineCap = 'round';
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const bx = 10 + i * 19, by = 14 + r * 22; let h = (r * 31 + i * 7) * 2654435761 >>> 0; const rr = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); x.beginPath(); x.moveTo(bx + rr() * 10, by + rr() * 14); for (let k = 0; k < 3; k++) x.lineTo(bx + rr() * 12, by + rr() * 16); x.stroke(); }
    const words = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); words.position.set(0, 0.85, 0.26); g.add(words);
    return g;
  };

  P.fence = function (len) {
    const g = new THREE.Group(), n = Math.max(2, Math.round(len / 1.6));
    for (let i = 0; i <= n; i++) { const p = M(new THREE.BoxGeometry(0.14, 1.1, 0.14), '#9a7050'); p.position.set(-len / 2 + i * len / n, 0.55, 0); g.add(p); const sn = M(new THREE.BoxGeometry(0.2, 0.1, 0.2), '#f4f6ff', { ink: false }); sn.position.set(p.position.x, 1.14, 0); g.add(sn); }
    for (const y of [0.45, 0.85]) { const r = M(new THREE.BoxGeometry(len, 0.1, 0.08), '#a87a58'); r.position.y = y; g.add(r); }
    return g;
  };
  P.crate = function () { const g = new THREE.Group(); const c = M(new THREE.BoxGeometry(0.8, 0.8, 0.8), '#8a6440'); c.position.y = 0.4; g.add(c); const s = M(new THREE.BoxGeometry(0.82, 0.08, 0.82), '#f4f6ff', { ink: false }); s.position.y = 0.82; g.add(s); return g; };
  P.woodpile = function () { const g = new THREE.Group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const l = M(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 7), i % 2 ? '#7a5638' : '#6a4a30'); l.rotation.x = Math.PI / 2; l.position.set(-0.5 + i * 0.34 + r * 0.17, 0.17 + r * 0.3, 0); g.add(l); } return g; };
  P.rock = function (s) { const r = M(new THREE.DodecahedronGeometry(s, 0), '#a8aacc', { flat: true }); r.scale.y = 0.6; r.position.y = s * 0.25; const g = new THREE.Group(); g.add(r); const sn = M(new THREE.SphereGeometry(s * 0.8, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.35), '#f4f6ff', { ink: false }); sn.position.y = s * 0.3; g.add(sn); return g; };
  // a snare: a bent sapling and a loop of cord, with whatever it caught (or nothing)
  // a lost name: a small leaning stone in the wood, a name cut into it so long ago the snow has nearly worn it
  // away. It glows faintly, the way the Accord stone's words would if anyone could still read them.
  P.nameStone = function (seed) {
    const g = new THREE.Group(), lean = new THREE.Group(); lean.rotation.set(0.12, 0, (seed % 2 ? 1 : -1) * 0.14); g.add(lean);
    const s = M(new THREE.BoxGeometry(0.72, 1.0, 0.26), '#a8a4c8', { inkW: 1.2 }); s.position.y = 0.5; lean.add(s);   // a slab with a rounded head, like a grave marker
    const hd = M(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14, 1, false, 0, Math.PI), '#a8a4c8', { inkW: 1.2 }); hd.rotation.order = 'ZYX'; hd.rotation.set(Math.PI / 2, 0, Math.PI / 2); hd.position.y = 1.0; lean.add(hd);
    const cap = M(new THREE.SphereGeometry(0.37, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f6ff'); cap.scale.set(1, 0.3, 0.42); cap.position.y = 1.2; lean.add(cap);
    for (let i = 0; i < 3; i++) { const m = M(new THREE.SphereGeometry(0.12 + i * 0.03, 7, 5), '#7fae9a', { ink: false }); m.scale.y = 0.5; m.position.set(-0.3 + i * 0.28, 0.06, 0.12 - i * 0.1); g.add(m); }   // moss at its foot
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.lineCap = 'round'; x.shadowColor = '#ffffff'; x.shadowBlur = 6;
    let h = (seed * 2654435761) >>> 0; const rr = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let r = 0; r < 4; r++) { const by = 12 + r * 28; x.beginPath(); x.moveTo(14 + rr() * 10, by + rr() * 8); for (let k = 0; k < 4; k++) x.lineTo(10 + rr() * 44, by + rr() * 20); x.stroke(); }
    const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#b8a8ff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const glyph = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.8), mat); glyph.position.set(0, 0.72, 0.135); lean.add(glyph);
    const glow = S.gfx.glowSprite('#b8a8ff', 1.8, 0.5); glow.position.set(0, 0.7, 0.3); lean.add(glow);
    g.userData = { glyph, glow, mat }; return g;
  };
  P.snare = function (caught) {
    const g = new THREE.Group(); const st = M(new THREE.CylinderGeometry(0.04, 0.05, 1.2, 5), '#5a3e2a'); st.position.y = 0.6; st.rotation.z = 0.5; g.add(st);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 4, 12), S.gfx.glow('#c8b890')); loop.rotation.x = Math.PI / 2; loop.position.set(0.35, 0.05, 0); g.add(loop);
    if (caught) { const r = M(new THREE.SphereGeometry(0.2, 8, 6), '#c8c0b8'); r.scale.set(1.4, 0.8, 0.9); r.position.set(0.35, 0.16, 0); g.add(r); g.userData.rabbit = r; }
    return g;
  };
  // the Horizon: where the sky comes down to the ground, a standing curtain of light
  P.horizon = function (len, h) {
    const geo = new THREE.PlaneGeometry(len, h, 60, 1);
    const mat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, open: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform float t; uniform float open; varying vec2 vU;',
        'void main(){ float x = vU.x * 40.0; float band = 0.5 + 0.5 * sin(x * 1.7 + t * 0.6) * sin(x * 0.53 - t * 0.31);',
        '  float ht = 0.55 + 0.35 * sin(x * 0.37 + t * 0.2); float a = smoothstep(ht, 0.0, vU.y) * (0.18 + 0.3 * band) * (1.0 + open * 1.5);',
        '  vec3 c = mix(vec3(0.6,1.0,0.86), vec3(0.75,0.68,1.0), 0.5 + 0.5 * sin(x * 0.21 + t * 0.15)); c = mix(c, vec3(1.0,0.75,0.85), 0.3 * sin(x * 0.11));',
        '  gl_FragColor = vec4(c * a, a); }'].join('\n'),
    });
    const m = new THREE.Mesh(geo, mat); m.position.y = h / 2; m.userData.mat = mat; return m;
  };
  // the white Stair: steps of stone that never takes the snow, coming down out of the sky one by one
  P.stair = function (n, rise, run) {
    const g = new THREE.Group(); g.userData.steps = [];
    for (let i = 0; i < n; i++) {
      const s = M(new THREE.BoxGeometry(2.6, 0.32, run * 1.05), '#f6f6ff', { inkW: 1.2, emissive: '#fff4dc', ei: 0.35 }); s.position.set(0, i * rise + 0.16, -i * run); s.visible = false; g.add(s); g.userData.steps.push(s);
      if (i % 3 === 0) { const gl = S.gfx.glowSprite('#fff4dc', 4, 0.25); gl.position.set(0, 0.6, 0); s.add(gl); }
    }
    return g;
  };
  // the low star: a ball of white light trailing a veil, humming one note
  P.lowStar = function () {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), S.gfx.glow('#ffffff')); g.add(core);
    const halo = S.gfx.glowSprite('#ffd890', 4.5, 0.95); g.add(halo);   // warm gold, so it reads against the white of the snow
    const halo2 = S.gfx.glowSprite('#b8a8ff', 10, 0.45); g.add(halo2);
    g.userData.veil = [];
    for (let i = 0; i < 8; i++) { const v = S.gfx.glowSprite(i % 2 ? '#cfd6ff' : '#fff6d8', 1.4 - i * 0.12, 0.5 - i * 0.05); g.add(v); g.userData.veil.push(v); }
    const light = new THREE.PointLight('#e8ecff', 2.2, 18, 1.6); g.add(light); g.userData.light = light;
    g.userData.core = core; g.userData.halo = halo;
    return g;
  };
  // a waystone, pale against the dark, its names cut into it (the save points Above; one stands at the edge of the wood)
  P.arrow = function () { const g = new THREE.Group(); const s = M(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), '#8a6a3a', { ink: false }); s.rotation.x = Math.PI / 2; g.add(s); const h = M(new THREE.ConeGeometry(0.05, 0.12, 4), '#c8d0e0', { ink: false }); h.rotation.x = Math.PI / 2; h.position.z = 0.5; g.add(h);
    for (let i = 0; i < 3; i++) { const f = M(new THREE.PlaneGeometry(0.035, 0.14), i ? '#f0f0f8' : '#d8434f', { ink: false, side: THREE.DoubleSide }); f.position.set(Math.sin(i * 2.1) * 0.02, Math.cos(i * 2.1) * 0.02, -0.38); f.rotation.set(Math.PI / 2, 0, i * 2.1); g.add(f); }   /* fletching: one red cock feather, two white */
    return g; };

  // ================================================================ the Dawnhold: white stone, gold, blossom, always early morning
  P.column = function (h) {
    const g = new THREE.Group();
    const base = M(new THREE.CylinderGeometry(0.42, 0.48, 0.3, 14), '#f4ecdc'); base.position.y = 0.15; g.add(base);
    const shaft = M(new THREE.CylinderGeometry(0.28, 0.32, h, 14), '#fbf6ec'); shaft.position.y = 0.3 + h / 2; g.add(shaft);
    const cap = M(new THREE.CylinderGeometry(0.46, 0.3, 0.32, 14), '#f4ecdc'); cap.position.y = 0.3 + h + 0.16; g.add(cap);
    const ring = M(new THREE.TorusGeometry(0.3, 0.035, 5, 16), '#e8c070', { ink: false }); ring.rotation.x = Math.PI / 2; ring.position.y = 0.3 + h - 0.1; g.add(ring);
    return g;
  };
  // an arcade: columns along a line, gold arches between them, a white entablature on top
  P.arcade = function (len, h, n) {
    const g = new THREE.Group(), step = len / n;
    for (let i = 0; i <= n; i++) { const c = P.column(h); c.position.x = -len / 2 + i * step; g.add(c); }
    for (let i = 0; i < n; i++) { const a = M(new THREE.TorusGeometry(step / 2 - 0.3, 0.12, 6, 16, Math.PI), '#e8c070', { inkW: 0.7 }); a.position.set(-len / 2 + (i + 0.5) * step, 0.3 + h - 0.05, 0); g.add(a); }
    const top = M(new THREE.BoxGeometry(len + 1.2, 0.7, 1.1), '#fbf6ec'); top.position.y = 0.3 + h + 0.65; g.add(top);
    const trim = M(new THREE.BoxGeometry(len + 1.3, 0.12, 1.2), '#e8c070', { ink: false }); trim.position.y = 0.3 + h + 1.02; g.add(trim);
    return g;
  };
  // a tree in blossom: a dark curving trunk, clouds of pink and cream, and petals that fall from it
  P.blossomTree = function (h, seed, pal) {
    const g = new THREE.Group(), c = pal || ['#f8b8c8', '#ffdce4', '#fff0f0'];
    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, h * 0.35, 0.1), new THREE.Vector3(-0.2, h * 0.65, -0.1), new THREE.Vector3(0.1, h * 0.85, 0)];
    g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, h * 0.06, 7), '#5a3a3a'));
    for (let i = 0; i < 15; i++) {   /* a denser canopy: more clouds of blossom, small ones tucked among the large */
      const a = S.rnd(seed + i) * 6.3, d = 0.3 + S.rnd(seed * 2 + i) * h * 0.34, r = h * (i < 9 ? 0.18 + S.rnd(seed + i * 3) * 0.12 : 0.1 + S.rnd(seed + i * 3) * 0.06);
      const b = M(new THREE.IcosahedronGeometry(r, 1), c[i % 3], { flat: true }); b.position.set(Math.cos(a) * d, h * (0.78 + S.rnd(seed + i * 5) * 0.25), Math.sin(a) * d); g.add(b);
    }
    S.gfx.mergeStatic(g);   // it sways as one, so it is drawn as one: a trunk and three colours of blossom, not sixteen pieces
    P.swayers = P.swayers || []; P.swayers.push({ g, ph: seed });   // it sways in the wind
    return g;
  };
  // the fountain: a wide basin, a column, a bowl, and water that rises and falls in arcs
  P.fountain = function () {
    const g = new THREE.Group();
    const basin = M(new THREE.CylinderGeometry(3.2, 3.4, 0.7, 28, 1, true), '#f4ecdc', { side: THREE.DoubleSide }); basin.position.y = 0.35; g.add(basin);
    const lip = M(new THREE.TorusGeometry(3.25, 0.18, 6, 32), '#fbf6ec'); lip.rotation.x = Math.PI / 2; lip.position.y = 0.72; g.add(lip);
    const water = new THREE.Mesh(new THREE.CircleGeometry(3.15, 32), S.gfx.mat('#8ac8e8', { op: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.55; g.add(water);
    const col = M(new THREE.CylinderGeometry(0.3, 0.42, 2.2, 12), '#fbf6ec'); col.position.y = 1.1; g.add(col);
    const bowl = M(new THREE.CylinderGeometry(1.1, 0.4, 0.4, 18), '#f4ecdc'); bowl.position.y = 2.3; g.add(bowl);
    const sun = M(new THREE.SphereGeometry(0.32, 12, 10), '#e8c070', { emissive: '#8a6018', ei: 0.5 }); sun.position.y = 2.75; g.add(sun);   // the Dawn's sun, gilt
    const n = 160, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const spray = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#e8f8ff', size: 0.07, transparent: true, opacity: 0.9, depthWrite: false })); spray.frustumCulled = false; g.add(spray);
    g.userData = { spray, n };
    return g;
  };
  P.tickFountain = function (g, t) {
    const U = g.userData, p = U.spray.geometry.attributes.position;
    for (let i = 0; i < U.n; i++) { const k = (t * 0.45 + i / U.n) % 1, a = i * 2.39996, v = 2.2; p.setXYZ(i, Math.cos(a) * k * 2.0, 2.5 + v * k - 3.4 * k * k, Math.sin(a) * k * 2.0); }
    p.needsUpdate = true;
  };
  // a garden wall: white stone, gold along the top, too high to see over
  P.wall = function (len, h) {
    const g = new THREE.Group();
    const w = M(new THREE.BoxGeometry(len, h, 0.8), '#f2eadc'); w.position.y = h / 2; g.add(w);
    const top = M(new THREE.BoxGeometry(len + 0.2, 0.2, 1.0), '#e8c070', { ink: false }); top.position.y = h + 0.1; g.add(top);
    for (let i = 0; i < Math.floor(len / 4); i++) { const p = M(new THREE.BoxGeometry(0.5, h, 0.95), '#e8decc', { ink: false }); p.position.set(-len / 2 + 2 + i * 4, h / 2, 0); g.add(p); }
    // dressed stone: a plinth, a cornice, a capital on each pier; between the piers a blind arch in gold line; and roses,
    // which have been let climb it in places
    { const b = (ww, hh, dd, col, y) => { const m = M(new THREE.BoxGeometry(ww, hh, dd), col, { ink: false }); m.position.y = y; g.add(m); }; b(len + 0.1, 0.45, 1.06, '#dccfb8', 0.22); b(len + 0.1, 0.07, 1.12, '#e8c070', 0.48); b(len + 0.1, 0.16, 0.96, '#fbf4e6', h - 0.34);
      const n = Math.floor(len / 4), arch = new THREE.TorusGeometry(1.0, 0.045, 5, 20, Math.PI), post = new THREE.BoxGeometry(0.09, h * 0.42, 0.07), leaf = new THREE.IcosahedronGeometry(0.3, 0), rose = new THREE.IcosahedronGeometry(0.1, 0);
      for (let i = 0; i < n; i++) { const x0 = -len / 2 + 2 + i * 4; for (const s of [-1, 1]) { const c1 = M(new THREE.BoxGeometry(0.66, 0.2, 0.12), '#e8c070', { ink: false }); c1.position.set(x0, h - 0.55, s * 0.5); g.add(c1);
          if (i === n - 1) continue; const ar = M(arch, '#dcb468', { ink: false }); ar.position.set(x0 + 2, h * 0.58, s * 0.41); g.add(ar); for (const e of [-1, 1]) { const po = M(post, '#dcb468', { ink: false }); po.position.set(x0 + 2 + e, h * 0.58 - h * 0.21, s * 0.41); g.add(po); }
          if (S.rnd(i * 5.3 + s * 2 + len) < 0.42) { const lean = S.rnd(i + s) - 0.5; for (let k = 0; k < 11; k++) { const u = k / 11, y = 0.3 + u * h * 0.86, l = M(leaf, k % 3 ? '#5aa468' : '#7cbc74', { flat: true, inkW: 0.4 }); l.position.set(x0 + 0.5 + lean * u * 2 + (S.rnd(k * 3 + i) - 0.5) * 0.8, y, s * 0.47); l.scale.set(1.1 - u * 0.4, 1 - u * 0.3, 0.42); l.rotation.z = k; l.userData.vine = true; g.add(l); if (k % 2) { const r2 = M(rose, k % 4 === 1 ? '#ff8aa8' : '#fff0e0', { flat: true, inkW: 0.3 }); r2.position.set(l.position.x + 0.14, y + 0.12, s * 0.62); r2.userData.vine = true; g.add(r2); } } } } } }
    return g;
  };
  // the gate: gold bars under an arch, shut
  P.gate = function () {
    const g = new THREE.Group();
    for (let i = -5; i <= 5; i++) { const b = M(new THREE.CylinderGeometry(0.06, 0.06, 4.6 - Math.abs(i) * 0.08, 6), '#e8c070', { inkW: 0.5 }); b.position.set(i * 0.4, 2.3, 0); g.add(b); const tip = M(new THREE.ConeGeometry(0.1, 0.3, 6), '#ffe09a', { ink: false }); tip.position.set(i * 0.4, 4.7 - Math.abs(i) * 0.04, 0); g.add(tip); }
    for (const y of [0.6, 2.6]) { const r = M(new THREE.BoxGeometry(4.6, 0.12, 0.12), '#d8a840', { ink: false }); r.position.y = y; g.add(r); }
    const arch = M(new THREE.TorusGeometry(2.6, 0.35, 8, 20, Math.PI), '#fbf6ec'); arch.position.y = 4.4; g.add(arch);
    const sunM = M(new THREE.CircleGeometry(0.5, 16), '#e8c070', { ink: false, side: THREE.DoubleSide }); sunM.position.set(0, 5.6, 0.2); g.add(sunM);
    return g;
  };
  // her easel, and the painting on it (drawn on a canvas: the winter wood she left, and a cottage with one light)
  P.easel = function () {
    const g = new THREE.Group();
    for (const [x, rz] of [[-0.35, 0.12], [0.35, -0.12]]) { const l = M(new THREE.CylinderGeometry(0.03, 0.035, 1.9, 5), '#7a5a3a'); l.position.set(x, 0.95, 0); l.rotation.z = rz; g.add(l); }
    const back = M(new THREE.CylinderGeometry(0.03, 0.035, 1.8, 5), '#7a5a3a'); back.position.set(0, 0.9, -0.4); back.rotation.x = -0.25; g.add(back);
    const c = document.createElement('canvas'); c.width = 256; c.height = 200; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(0.7, '#a8b8d8'); gr.addColorStop(1, '#eef2fa'); x.fillStyle = gr; x.fillRect(0, 0, 256, 200);
    for (let i = 0; i < 9; i++) { const px = 10 + i * 28 + (i % 2) * 6, h = 60 + (i * 37 % 40); x.fillStyle = '#1c2a3a'; x.beginPath(); x.moveTo(px, 170 - h); x.lineTo(px - 18, 172); x.lineTo(px + 18, 172); x.fill(); }
    x.fillStyle = '#eef2fa'; x.fillRect(0, 168, 256, 32); x.fillStyle = '#3a2a22'; x.fillRect(150, 140, 40, 32); x.fillStyle = '#5a3a3a'; x.beginPath(); x.moveTo(144, 142); x.lineTo(170, 122); x.lineTo(196, 142); x.fill(); x.fillStyle = '#ffd27a'; x.fillRect(164, 150, 10, 9);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; g.userData.paint = x; g.userData.tex = tex;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.MeshBasicMaterial({ map: tex })); art.position.set(0, 1.35, 0.06); art.rotation.x = -0.12; g.add(art);
    const frame = M(new THREE.BoxGeometry(1.08, 0.86, 0.04), '#f4ecdc'); frame.position.set(0, 1.35, 0.03); frame.rotation.x = -0.12; g.add(frame);
    const shelf = M(new THREE.BoxGeometry(1.0, 0.05, 0.16), '#7a5a3a'); shelf.position.set(0, 0.92, 0.08); g.add(shelf);
    return g;
  };
  // the Eclipse's glass: a spike of black glass with a violet edge, grown up out of the ground
  P.thorn = function (h) {
    const g = new THREE.Group();
    const m = M(new THREE.ConeGeometry(h * 0.16, h, 5), '#140c24', { emissive: '#2a1450', ei: 0.6, flat: true, inkCol: '#8a6aff', inkW: 1.2 }); m.position.y = h / 2; g.add(m);
    return g;
  };
  // the Eclipse herself, in the sky: a black disc with a ring of white fire round it
  P.eclipse = function () {
    const g = new THREE.Group();
    const ring = S.gfx.glowSprite('#f0e8ff', 34, 0.9); g.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40), new THREE.MeshBasicMaterial({ color: '#000000', fog: false, side: THREE.DoubleSide })); disc.position.z = 2; disc.renderOrder = 3; g.add(disc);
    const halo = S.gfx.glowSprite('#8a6aff', 60, 0.35); g.add(halo);
    return g;
  };
})(window.SH);
