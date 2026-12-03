'use strict';
// Starhaven (3D): the Sun Garden, east of the Dawnhold's court, through an arch in the east wall by Rowan's terrace.
// An upper walk under rose arbours, with the aviary and a swing; steps down to the sundial that has stood at six for
// longer than anyone has counted; the Long Water south of it, the orangery north, a tea table laid for two; and at the
// far end the belvedere, hung out over the cloud with the sun an arm's length off. Nothing in it is needed.
(function (S) {
  const G = S.garden = { built: false, x0: 29, x1: 76, z0: -36, z1: 24, AX: 2, birds: [], fish: [], seen: false };
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const sm = k => { k = S.clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const LOW = -1.5;
  G.inside = (x, lz) => x >= G.x0 && x < G.x1 + 1.5 && lz > G.z0 - 1.5 && lz < G.z1 + 1.5;
  G.isPaved = (x, lz) => x >= 21 && ((x < 66.5 && Math.abs(lz - G.AX) < 2.2) || Math.hypot(x - 50, lz - G.AX) < 5 || (Math.abs(x - 50) < 4.8 && lz > -29.8 && lz < -3) || (Math.abs(x - 50) < 1.9 && lz > 2 && lz < 18.4) || Math.hypot(x - 70.5, lz - G.AX) < 4.7);
  G.height = (x, lz) => { const base = LOW * sm((x - 38) / 5); return G.isPaved(x, lz) ? base : base + Math.max(0, (S.noise2(x * 0.1, lz * 0.1) - 0.5) * 0.6); };
  G.SPOTS = { aviary: [33.5, 8.4], swing: [35.2, -8], sundial: [50, -0.4], water: [54.2, -18], orangery: [50, 17.6], tea: [63, 12.4], belvedere: [70.5, 2] };
  G.build = function () {
    if (G.built) return; G.built = true; const scene = S.gfx.scene, W = S.world, D = S.decor, DZ = S.dawn.DZ, hAt = (x, lz) => W.height(x, DZ + lz);
    const put = (o, x, lz, r, y) => { o.position.set(x, y == null ? hAt(x, lz) : y, DZ + lz); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the ground: lawn and pale gold walks, on a foundation of white stone standing out of the cloud
    { const w = 49.5, d = 63, geo = new THREE.PlaneGeometry(w, d, 72, 92); geo.rotateX(-Math.PI / 2); geo.translate(28.5 + w / 2, 0, DZ - 6);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), lawn = new THREE.Color('#a8d88a'), lawnL = new THREE.Color('#d0eca0'), pave = new THREE.Color('#f6ecd8'), joint = new THREE.Color('#e2d0b0');
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), lz = pos.getZ(i) - DZ; pos.setY(i, G.height(x, lz) - 0.01);
        if (G.isPaved(x, lz)) { c.copy(pave); if ((Math.floor(x * 0.9) + Math.floor(lz * 0.9)) % 2 === 0) c.lerp(joint, 0.35); if (Math.abs(Math.hypot(x - 50, lz - G.AX) - 4.6) < 0.3) c.set('#e8c070'); } else c.copy(lawn).lerp(lawnL, S.noise2(x * 0.4, lz * 0.4));
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const g = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', 'paving', 17, 21.6, { vc: true })); g.receiveShadow = true; scene.add(g);
      const f1 = M(new THREE.BoxGeometry(49, 14, 62.6), '#f2eadc', { inkW: 1.2 }); f1.position.set(53, LOW - 7.12, DZ - 6); scene.add(f1);
      const f2 = M(new THREE.BoxGeometry(11.5, 14, 62.6), '#f2eadc', { ink: false }); f2.position.set(34.2, -7.12, DZ - 6); scene.add(f2); }
    // the arch in the east wall: two piers, a gold bow over them
    { for (const lz of [-1.3, 5.3]) { const p = M(new THREE.BoxGeometry(1.3, 5.4, 1.3), '#fbf6ec'); put(p, 28, lz, 0, 2.7); W.box(28, DZ + lz, 0.65, 0.65, 0, 6); }
      const bow = M(new THREE.TorusGeometry(3.3, 0.32, 6, 18, Math.PI), '#e8c070', { emissive: '#6a4a10', ei: 0.3 }); bow.rotation.y = Math.PI / 2; put(bow, 28, 2, Math.PI / 2, 5.2);
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), S.gfx.glow('#ffd27a')); put(sun, 28, 2, 0, 8.9); }
    // the upper walk: three rose arbours over the path
    { const roses = []; for (const x of [31, 34, 37]) { for (const sd of [-1, 1]) { const p = M(new THREE.CylinderGeometry(0.09, 0.11, 3, 6), '#fbf6ec', { ink: false }); put(p, x, G.AX + sd * 2.4, 0, hAt(x, G.AX) + 1.5); W.circle(x, DZ + G.AX + sd * 2.4, 0.2, 3); }
        const bow = M(new THREE.TorusGeometry(2.4, 0.07, 5, 16, Math.PI), '#fbf6ec', { ink: false }); put(bow, x, G.AX, 0, hAt(x, G.AX) + 3); bow.rotation.y = Math.PI / 2;
        for (let k = 0; k < 22; k++) { const a = k / 21 * Math.PI, sd = Math.cos(a), up = Math.sin(a); roses.push({ x: x + (S.rnd(k * 3 + x) - 0.5) * 0.4, y: hAt(x, G.AX) + 3 + up * 2.4 + (S.rnd(k + x) - 0.5) * 0.2, z: DZ + G.AX + sd * 2.4, s: 0.7 + S.rnd(k * 7 + x) * 0.7, c: ['#ff8aa8', '#ffb8cc', '#fff0f0', '#ff6a90'][k % 4] }); }
        for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) roses.push({ x: x + (S.rnd(k * 5 + x) - 0.5) * 0.3, y: hAt(x, G.AX) + 0.4 + k * 0.4, z: DZ + G.AX + sd * 2.45, s: 0.6 + S.rnd(k + x * 3) * 0.6, c: ['#ff8aa8', '#7ac87a', '#ffb8cc', '#5aa86a'][k % 4] }); }
      D.inst(new THREE.IcosahedronGeometry(0.2, 0), '#ffffff', roses, { ink: false, cast: false }); }
    // the steps down
    for (let i = 0; i < 5; i++) { const x = 38.5 + i, s = M(new THREE.BoxGeometry(1.02, 0.3, 4.6), '#f4ecdc', { inkW: 0.7 }); put(s, x, G.AX, 0, hAt(x + 0.5, G.AX) - 0.13); }
    // the aviary: a gold cage as tall as a house
    { const ax = 33.5, az = 11.2, g = new THREE.Group(); put(g, ax, az); const base = M(new THREE.CylinderGeometry(2.3, 2.4, 0.3, 20), '#fbf6ec'); base.position.y = 0.15; g.add(base);
      const bars = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; bars.push({ x: ax + Math.cos(a) * 2.1, y: 2.3, z: DZ + az + Math.sin(a) * 2.1 }); } D.inst(new THREE.CylinderGeometry(0.03, 0.03, 4, 4), '#e8c070', bars, { ink: false, cast: false });
      for (const y of [0.4, 2.3, 4.3]) { const r = M(new THREE.TorusGeometry(2.1, 0.06, 5, 24), '#e8c070', { ink: false }); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e8c070', wireframe: true })); dome.position.y = 4.3; dome.scale.y = 0.7; g.add(dome);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), S.gfx.glow('#ffd27a')); fin.position.y = 5.95; g.add(fin);
      const tree = M(new THREE.CylinderGeometry(0.06, 0.1, 3.2, 5), '#c8a050', { ink: false }); tree.position.y = 1.9; g.add(tree);
      for (const [y, a, l] of [[1.2, 0.4, 1.3], [2.0, 2.6, 1.2], [2.7, 4.4, 1.1], [3.3, 1.5, 0.9]]) { const br = M(new THREE.CylinderGeometry(0.03, 0.03, l, 4), '#c8a050', { ink: false }); br.rotation.z = Math.PI / 2; br.rotation.y = a; br.position.set(Math.cos(a) * l / 2, y, -Math.sin(a) * l / 2); g.add(br);
        for (let k = 0; k < 2; k++) { const b = M(new THREE.SphereGeometry(0.1, 7, 6), '#ffe27a', { ink: false }); b.scale.set(0.8, 0.9, 1.2); const r = l * (0.5 + k * 0.4); b.position.set(Math.cos(a) * r, y + 0.11, -Math.sin(a) * r); g.add(b); G.birds.push({ b, y: y + 0.11, ph: y * 3 + k * 2 }); } }
      const wren = M(new THREE.SphereGeometry(0.09, 7, 6), '#8a6a4a', { ink: false }); wren.scale.set(0.8, 0.9, 1.2); wren.position.set(1.3, 0.42, 0.9); g.add(wren); const tail = M(new THREE.ConeGeometry(0.03, 0.14, 4), '#6a4a34', { ink: false }); tail.position.set(0, 0.08, -0.1); tail.rotation.x = -0.6; wren.add(tail); G.wrenBird = wren;
      W.circle(ax, DZ + az, 2.4, 6); }
    // the swing: a gold frame, ribbons wound on the ropes, a seat nobody has worn
    { const sx = 33.5, sz = -8, g = new THREE.Group(); put(g, sx, sz); for (const sd of [-1, 1]) { const p = M(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 6), '#e8c070', { ink: false }); p.position.set(0, 1.7, sd * 1.4); g.add(p); W.circle(sx, DZ + sz + sd * 1.4, 0.2, 3.4); }
      const bar = M(new THREE.CylinderGeometry(0.07, 0.07, 3.1, 6), '#e8c070', { ink: false }); bar.rotation.x = Math.PI / 2; bar.position.y = 3.35; g.add(bar);
      const sw = new THREE.Group(); sw.position.y = 3.35; g.add(sw); G.swing = sw; for (const sd of [-1, 1]) { const r = M(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 4), '#ffb8cc', { ink: false }); r.position.set(0, -1.3, sd * 0.45); sw.add(r); }
      const seat = M(new THREE.BoxGeometry(0.45, 0.07, 1.1), '#fbf6ec', { inkW: 0.6 }); seat.position.y = -2.6; sw.add(seat); }
    // the sundial: gold, taller than she is; the shadow lies on six and has worn a groove there
    { const g = new THREE.Group(); put(g, 50, G.AX); const pl = M(new THREE.CylinderGeometry(1.0, 1.2, 0.9, 14), '#fbf6ec'); pl.position.y = 0.45; g.add(pl);
      const face = M(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 28), '#e8c070', { emissive: '#6a4a10', ei: 0.3 }); face.position.y = 0.95; g.add(face);
      const sh = new THREE.Shape(); sh.moveTo(-1.2, 0); sh.lineTo(1.2, 0); sh.lineTo(1.2, 1.9); sh.lineTo(-1.2, 0); const gn = M(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), '#e8c070', { emissive: '#6a4a10', ei: 0.3, inkW: 0.7 }); gn.position.set(0, 1.0, -0.04); g.add(gn);
      const marks = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; marks.push({ x: 50 + Math.cos(a) * 3.6, y: LOW + 0.03, z: DZ + G.AX + Math.sin(a) * 3.6, ry: -a, s: k % 3 ? 0.6 : 1 }); } D.inst(new THREE.BoxGeometry(0.6, 0.04, 0.14), '#e8c070', marks, { ink: false, cast: false });
      const shd = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ color: '#4a3a5a', transparent: true, opacity: 0.35, depthWrite: false })); shd.rotation.x = -Math.PI / 2; put(shd, 47.6, G.AX, 0, LOW + 0.04);
      W.circle(50, DZ + G.AX, 1.5, 3); }
    // the Long Water: so still the sky is in it twice; gold fish in a row, like counted coins
    { const cz = -18, y = LOW; const water = new THREE.Mesh(new THREE.PlaneGeometry(6, 18), S.gfx.mat('#8ad0f0', { op: 0.82 })); water.rotation.x = -Math.PI / 2; put(water, 50, cz, 0, y + 0.12);
      for (const [x, lz, w, d] of [[50, cz - 9.2, 6.8, 0.4], [50, cz + 9.2, 6.8, 0.4], [46.8, cz, 0.4, 18], [53.2, cz, 0.4, 18]]) { const r = M(new THREE.BoxGeometry(w, 0.36, d), '#fbf6ec', { inkW: 0.8 }); put(r, x, lz, 0, y + 0.18); }
      W.box(50, DZ + cz, 3.4, 9.4, 0, 0.7);
      for (let i = 0; i < 7; i++) { const f = M(new THREE.ConeGeometry(0.09, 0.4, 6), '#ffa040', { ink: false }); f.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(f); put(g, 50, cz, 0, y + 0.1); G.fish.push({ g, i }); }
      const pads = []; for (let i = 0; i < 12; i++) pads.push({ x: 47.8 + S.rnd(i * 3 + 1) * 4.4, y: y + 0.14, z: DZ + cz - 8 + S.rnd(i * 7 + 2) * 16, s: 0.5 + (i % 2) * 0.2, sy: 0.05 });
      D.inst(new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, false, 0.3, Math.PI * 1.85), '#5ab070', pads, { ink: false, cast: false }); D.inst(new THREE.SphereGeometry(0.12, 8, 6), '#ffb8d0', pads.filter((p, i) => i % 3 === 0).map(p => ({ x: p.x, y: p.y + 0.1, z: p.z })), { ink: false, cast: false });
      for (const [x, lz] of [[45.7, cz - 11.3], [54.3, cz - 11.3]]) { const u = M(new THREE.CylinderGeometry(0.5, 0.3, 0.9, 10), '#fbf6ec'); put(u, x, lz, 0, y + 0.45); const t = M(new THREE.IcosahedronGeometry(0.6, 1), '#ff8aa8', { flat: true, ink: false }); put(t, x, lz, 0, y + 1.2); W.circle(x, DZ + lz, 0.55, 1.6); } }
    // the orangery: glass and gold against the north wall, every tree in fruit and flower at once
    { const ox = 50, oz = 21, g = new THREE.Group(); put(g, ox, oz, 0, LOW); const glass = new THREE.MeshBasicMaterial({ color: '#d0f0ff', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
      const body = new THREE.Mesh(new THREE.BoxGeometry(13, 3.6, 5), glass); body.position.y = 1.8; g.add(body);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 13, 14, 1, true, 0, Math.PI), glass); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.position.y = 3.6; g.add(roof);
      const ribs = []; for (let i = 0; i <= 6; i++) { const x = -6.5 + i * 13 / 6; if (Math.abs(x) > 0.5 || true) ribs.push({ x: ox + x, y: LOW + 1.8, z: DZ + oz - 2.5 }); }
      D.inst(new THREE.BoxGeometry(0.14, 3.6, 0.14), '#e8c070', ribs, { ink: false, cast: false });
      for (let i = 0; i <= 6; i++) { const r = M(new THREE.TorusGeometry(2.5, 0.06, 4, 12, Math.PI), '#e8c070', { ink: false }); r.position.set(-6.5 + i * 13 / 6, 3.6, 0); r.rotation.y = Math.PI / 2; g.add(r); }
      for (const y of [0.1, 3.6]) { const b = M(new THREE.BoxGeometry(13.2, 0.16, 0.18), '#e8c070', { ink: false }); b.position.set(0, y, -2.5); g.add(b); }
      const door = M(new THREE.BoxGeometry(1.5, 2.8, 0.1), '#e8c070', { emissive: '#6a4a10', ei: 0.25, inkW: 0.6 }); door.position.set(0, 1.4, -2.52); g.add(door);
      W.box(ox, DZ + oz, 6.6, 2.6, 0, 6);
      const tubs = [], heads = [], fruit = []; for (const [x, lz] of [[44.4, 17.2], [47.2, 17.2], [52.8, 17.2], [55.6, 17.2], [45.5, 21.5], [48.5, 21.8], [51.5, 21.8], [54.5, 21.5]]) { tubs.push({ x, y: LOW + 0.35, z: DZ + lz }); heads.push({ x, y: LOW + 2.0, z: DZ + lz, s: 0.8 });
        for (let k = 0; k < 7; k++) { const a = k * 2.4, e = (k % 3) * 0.5 - 0.3; fruit.push({ x: x + Math.cos(a) * 0.78 * Math.cos(e), y: LOW + 2.0 + Math.sin(e) * 0.78, z: DZ + lz + Math.sin(a) * 0.78 * Math.cos(e), c: k % 3 === 2 ? '#fffaf0' : '#ffa030' }); } if (lz < 19) W.circle(x, DZ + lz, 0.5, 3); }
      D.inst(new THREE.BoxGeometry(0.8, 0.7, 0.8), '#fbf6ec', tubs); D.inst(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 5), '#8a6a4a', tubs.map(t => ({ x: t.x, y: t.y + 0.9, z: t.z })), { ink: false, cast: false });
      D.inst(new THREE.IcosahedronGeometry(1, 1), '#4a9a5a', heads, { flat: true }); D.inst(new THREE.SphereGeometry(0.11, 7, 6), '#ffffff', fruit, { ink: false, cast: false }); }
    // the tea table, laid for two under the blossom
    { const tx = 63, tz = 14, g = new THREE.Group(); put(g, tx, tz, 0.3); const top = M(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 18), '#fbf6ec'); top.position.y = 0.82; g.add(top); const leg = M(new THREE.CylinderGeometry(0.07, 0.2, 0.8, 8), '#e8c070', { ink: false }); leg.position.y = 0.4; g.add(leg);
      for (const sd of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(sd * 1.15, 0, 0); ch.rotation.y = sd * -Math.PI / 2; g.add(ch); const seat = M(new THREE.BoxGeometry(0.55, 0.08, 0.55), '#fbf6ec', { inkW: 0.6 }); seat.position.y = 0.5; ch.add(seat); const back = M(new THREE.BoxGeometry(0.55, 0.7, 0.06), '#fbf6ec', { inkW: 0.6 }); back.position.set(0, 0.9, -0.27); ch.add(back);
        for (const [lx, lz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) { const l = M(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 4), '#e8c070', { ink: false }); l.position.set(lx, 0.25, lz); ch.add(l); }
        const cush = M(new THREE.BoxGeometry(0.46, sd > 0 ? 0.11 : 0.05, 0.46), sd > 0 ? '#ffb8cc' : '#e8a8b8', { ink: false }); cush.position.y = 0.58; ch.add(cush);
        const cup = M(new THREE.CylinderGeometry(0.07, 0.05, 0.09, 8), '#fffaf0', { ink: false }); cup.position.set(sd * 0.38, 0.9, 0.1); g.add(cup); }
      const pot = M(new THREE.SphereGeometry(0.16, 10, 8), '#e8c070', { ink: false }); pot.position.set(0, 0.99, -0.2); g.add(pot); const cake = M(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), '#ffd8e0', { ink: false }); cake.position.set(0.05, 0.93, 0.3); g.add(cake);
      G.steam = S.gfx.glowSprite('#ffffff', 0.5, 0.35); G.steam.position.set(0, 1.35, -0.2); g.add(G.steam); W.circle(tx, DZ + tz, 1.5, 1.5); put(S.props.blossomTree(4.8, 77), 65.8, 16, 1); W.circle(65.8, DZ + 16, 0.4, 5); }
    // the belvedere: eight columns and a gold dome, hung out over the cloud toward the sun
    { const bx = 70.5, g = new THREE.Group(); put(g, bx, G.AX, 0, LOW); const fl = M(new THREE.CylinderGeometry(4.7, 4.9, 0.24, 28), '#f6ecd8'); fl.position.y = 0.02; g.add(fl);
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, c = S.props.column(3.4); c.position.set(Math.cos(a) * 4.1, 0.1, Math.sin(a) * 4.1); g.add(c); W.circle(bx + Math.cos(a) * 4.1, DZ + G.AX + Math.sin(a) * 4.1, 0.4, 4); }
      const ring = M(new THREE.TorusGeometry(4.3, 0.24, 6, 28), '#fbf6ec'); ring.rotation.x = Math.PI / 2; ring.position.y = 4.1; g.add(ring);
      const dome = M(new THREE.SphereGeometry(4.5, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e8c070', { emissive: '#6a4a10', ei: 0.25, ink: false, side: THREE.DoubleSide }); dome.position.y = 4.1; dome.scale.y = 0.55; g.add(dome);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), S.gfx.glow('#fff0b0')); fin.position.y = 6.9; g.add(fin); }
    // hedges along the lower walk, blossom trees on the lawns, flowers
    { const hedges = []; for (const sd of [-1, 1]) for (const x of [44.5, 57.5, 60.5, 63.5]) { hedges.push({ x, y: hAt(x, G.AX + sd * 3.2) + 0.45, z: DZ + G.AX + sd * 3.2 }); W.box(x, DZ + G.AX + sd * 3.2, 1.4, 0.5, 0, 1); }
      D.inst(new THREE.BoxGeometry(2.8, 0.9, 1.0), '#5aa86a', hedges);
      [[33.5, -27, 4.6], [31.5, 20, 4.2], [36, -18, 3.8], [45, -31, 4.4], [59, -29, 5], [70, -26, 4.2], [64, -12, 4.6], [72, -9, 3.8], [42.5, 11, 4.4], [71.5, 19, 4.4], [58, 9, 3.6], [41.5, -15, 4.0]].forEach(([x, lz, h], i) => { put(S.props.blossomTree(h, i * 11 + 3, i % 3 ? null : ['#ffe8b0', '#fff4d8', '#ffd8a0']), x, lz, i); W.circle(x, DZ + lz, 0.4, 5); });
      const fl = []; for (let i = 0; i < 420; i++) { const x = S.lerp(G.x0 + 0.5, G.x1 - 1, S.rnd(i * 3.3 + 17)), lz = S.lerp(G.z0 + 1, G.z1 - 1, S.rnd(i * 5.1 + 13)); if (G.isPaved(x, lz) || (Math.abs(x - 50) < 7 && lz > 16)) continue; fl.push({ x, y: hAt(x, lz) + 0.08, z: DZ + lz, c: ['#ff9ab0', '#fff4dc', '#ffd27a', '#c8a8ff'][i % 4] }); }
      D.inst(new THREE.IcosahedronGeometry(0.09, 0), '#ffffff', fl, { ink: false, cast: false }); }
    // the edges: a wall to the north, a balustrade south and east, and beyond it nothing but cloud
    { const wl = S.props.wall(47, 6.5); put(wl, 52.5, 25, 0, LOW); W.box(52.5, DZ + 25, 23.5, 0.5, 0, 6);
      const bal = []; const rail = (x, lz, len, r, y) => { const m = M(new THREE.BoxGeometry(len, 0.18, 0.5), '#fbf6ec'); put(m, x, lz, r, y + 1.0); };
      rail(33.75, G.z0, 9.5, 0, 0); rail(59.5, G.z0, 33, 0, LOW); { const m = M(new THREE.BoxGeometry(5.3, 0.18, 0.5), '#fbf6ec'); put(m, 40.5, G.z0, 0, 0.25); m.rotation.z = -Math.atan2(1.5, 5); }
      rail(G.x1, -6, 60.5, Math.PI / 2, LOW);
      for (let x = 29; x <= 76; x += 1) bal.push({ x, y: hAt(x, G.z0 + 0.5) + 0.45, z: DZ + G.z0 }); for (let lz = G.z0 + 1; lz <= G.z1; lz += 1) bal.push({ x: G.x1, y: LOW + 0.45, z: DZ + lz });
      D.inst(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 7), '#f4ecdc', bal, { ink: false });
      W.box(52.5, DZ + G.z0, 23.8, 0.3, 0, 1.4); W.box(G.x1, DZ - 6, 0.3, 30.3, 0, 1.4); }
  };
  G.tick = function (dt, t) {
    if (!G.built) return; const p = S.actors.player; if (!p || p.pos.x < 10 || !S.world.inDawn(p.pos.z)) return; const DZ = S.dawn.DZ;
    for (const f of G.fish) { const u = ((t * 0.12 + f.i / 7) % 1), lz = -26 + u * 16; f.g.position.set(50 + Math.sin(t * 0.5 + f.i) * 0.25, f.g.position.y, DZ + lz); }
    for (const b of G.birds) { const h = Math.max(0, Math.sin(t * 2.2 + b.ph)); b.b.position.y = b.y + (h > 0.93 ? (h - 0.93) * 2.2 : 0); b.b.rotation.y = Math.sin(t * 0.7 + b.ph) * 1.2; }
    if (G.wrenBird) G.wrenBird.rotation.y = 0.6 + Math.sin(t * 0.4) * 0.3;
    if (G.swing) G.swing.rotation.z = Math.sin(t * 0.9) * 0.06;
    if (G.steam) { G.steam.position.y = 1.3 + ((t * 0.3) % 0.4); G.steam.material.opacity = S.dawn.darken ? 0 : 0.35 * (1 - ((t * 0.3) % 0.4) / 0.4); }
    if (!G.seen && !S.story.busy && p.pos.x > 30.5) { G.seen = true; S.ui.area('THE SUN GARDEN', 'East of the court, over the cloud'); }
  };
})(window.SH);
