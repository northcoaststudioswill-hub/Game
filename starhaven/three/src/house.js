'use strict';
// Starhaven (3D): Chapter 2's last night, in the Five's house (built far off, at x around HX): the common room, a
// long table, a hearth, couches, and windows full of the lit city. Iris reads the threads of what is coming; then the
// evening, an hour with each of them; then, at first light, the Dawn at the gate.
(function (S) {
  const HX = 2400, HW = 8, HD = 6;
  const H = S.house = { HX, built: false, threads: [] };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  H.height = (x, z) => 0;
  H.clamp = (x, z) => [S.clamp(x, HX - HW + 0.5, HX + HW - 0.5), S.clamp(z, -HD + 0.5, HD - 0.5)];
  H.build = function () {
    if (H.built) return; H.built = true; const scene = H.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(HX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    const wood = S.gfx.texMat('#7a5a40', 'shingle', 6, 5), plaster = S.gfx.texMat('#8a7088', 'plaster', 4, 2, { side: THREE.BackSide });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), wood); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; put(fl, 0, 0, 0.005);
      const room = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, 5, HD * 2), plaster); put(room, 0, 0, 2.5);
      const rug = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), S.gfx.texMat('#6a2a3a', 'plaster', 2, 2)); rug.rotation.x = -Math.PI / 2; put(rug, -3, 1.5, 0.01);
      for (let i = -3; i <= 3; i++) { const beam = M(new THREE.BoxGeometry(0.25, 0.3, HD * 2), '#4a3020', { inkW: 0.5 }); put(beam, i * 2.3, 0, 4.8); } }
    // the hearth, burning
    { const hb = new THREE.Mesh(new THREE.BoxGeometry(3, 3.2, 0.8), S.gfx.texMat('#6a5a68', 'stone', 2, 2)); S.gfx.ink(hb, 0.8); put(hb, -3, -HD + 0.4, 1.6);
      const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), S.gfx.glow('#ff9a48')); put(mouth, -3, -HD + 0.82, 0.6);
      if (S.gfx.glowSprite) { H.fire = S.gfx.glowSprite('#ffb060', 4, 0.7); put(H.fire, -3, -HD + 1.2, 0.8); } }
    // the long table, its candles and cups; couches round the rug; an armchair with books
    { const t = M(new THREE.BoxGeometry(4.8, 0.14, 1.5), '#5a3a26', { inkW: 0.7 }); put(t, 3.5, -1, 0.86); for (const [x, z] of [[1.4, -1.6], [5.6, -1.6], [1.4, -0.4], [5.6, -0.4]]) { const l = M(new THREE.BoxGeometry(0.12, 0.8, 0.12), '#3a2618', { ink: false }); put(l, x, z, 0.4); }
      for (let i = 0; i < 4; i++) { const c = M(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6), '#f4ecdc', { ink: false }); put(c, 2 + i * 1.1, -1, 1.06); const f = S.gfx.flame(0.07, '#ffa040'); put(f, 2 + i * 1.1, -1, 1.19); }
      for (const [x, z, r] of [[-5.2, 1.5, Math.PI / 2], [-3, 4, Math.PI], [-0.8, 1.5, -Math.PI / 2]]) { const c = new THREE.Group(); put(c, x, z, 0, r); const seat = M(new THREE.BoxGeometry(2.2, 0.45, 0.9), '#4a3a6a', { inkW: 0.6 }); seat.position.y = 0.32; c.add(seat); const back = M(new THREE.BoxGeometry(2.2, 0.7, 0.25), '#4a3a6a', { inkW: 0.6 }); back.position.set(0, 0.7, -0.4); c.add(back); }
      const arm = M(new THREE.BoxGeometry(1, 0.9, 1), '#5a2a3a', { inkW: 0.6 }); put(arm, 6.2, 4.2, 0.45); for (let i = 0; i < 5; i++) { const bk = M(new THREE.BoxGeometry(0.4, 0.08, 0.3), ['#2e4a6a', '#6a2a2e', '#5a4a2a', '#3a5a3a', '#4a2a5a'][i], { inkW: 0.3 }); put(bk, 5.2, 4.6, 0.04 + i * 0.08, i * 0.4); } }
    // windows full of the lit city, and the door up to bed
    for (const x of [-5, 0, 5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ color: '#1a1a4a' })); put(w, x, HD - 0.02, 2.4, Math.PI);
      for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), S.gfx.glow('#ffd27a')); put(l, x - 0.9 + (k * 0.29) % 1.8, HD - 0.04, 1.8 + ((k * 7) % 5) * 0.2, Math.PI); }
      const fr = M(new THREE.BoxGeometry(2.4, 0.1, 0.1), '#4a3020', { ink: false }); put(fr, x, HD - 0.05, 3.35); put(fr.clone(), x, HD - 0.05, 1.45); }
    { const door = M(new THREE.BoxGeometry(1.3, 2.4, 0.1), '#4a3020', { inkW: 0.6 }); put(door, HW - 0.06, 3, 1.2, Math.PI / 2); H.DOOR = { x: HX + HW - 0.8, z: 3 }; }
    if (S.world.circle) { S.world.circle(HX + 3.5, -1, 1.6, 2); S.world.circle(HX - 3, -HD + 0.5, 1.6, 2); }
    { const deco = new THREE.Group(); scene.add(deco); const put = (o, lx, z, y, r) => { o.position.set(HX + lx, y || 0, z); if (r) o.rotation.y = r; deco.add(o); return o; };
    // a lived-in room: dark wainscot round the walls, shelves of books, a mantel, the fire itself, pictures, cloaks by
    // the door, herbs drying from the beams, a wheel of candles over the table; and the furniture solid to walk into
    { const W = S.world, pane = '#4a3020', inside = 0.06;
      for (const [x, z, w, r] of [[0, -HD + inside, HW * 2, 0], [0, HD - inside, HW * 2, Math.PI], [-HW + inside, 0, HD * 2, Math.PI / 2], [HW - inside, 0, HD * 2, -Math.PI / 2]]) {
        const wa = M(new THREE.BoxGeometry(w, 1.1, 0.08), '#4a3428', { ink: false }); put(wa, x, z, 0.55, r); const rail = M(new THREE.BoxGeometry(w, 0.08, 0.14), '#6a4a34', { ink: false }); put(rail, x, z, 1.12, r); }
      // bookshelves on the west wall, either side of the Dusk House's banner
      const shelf = (lx, z) => { const g = new THREE.Group(); put(g, lx, z, 0, Math.PI / 2); const fr = M(new THREE.BoxGeometry(2.4, 2.8, 0.45), '#4a3020', { inkW: 0.6 }); fr.position.y = 1.4; g.add(fr);
        for (let row = 0; row < 4; row++) { let x = -1.05; let i = 0; while (x < 1.0) { const bw = 0.08 + S.rnd(lx * 7 + z * 13 + row * 31 + i) * 0.1, bh = 0.4 + S.rnd(z * 3 + row * 7 + i * 11) * 0.18;
            const bk = M(new THREE.BoxGeometry(bw, bh, 0.3), ['#2e4a6a', '#6a2a2e', '#7a6a3a', '#3a5a3a', '#4a2a5a', '#8a5a3a', '#c8b898'][Math.floor(S.rnd(row * 17 + i * 5 + z) * 7)], { ink: false }); bk.position.set(x + bw / 2, 0.25 + row * 0.66 + bh / 2, 0.1); g.add(bk); x += bw + 0.012; i++; } }
        W.box(HX + lx, z, 0.3, 1.25, 0, 3); };
      shelf(-HW + 0.3, -3.4); shelf(-HW + 0.3, 3.6);
      { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshToonMaterial({ color: '#2a2058', gradientMap: S.gfx.gmap, side: THREE.DoubleSide })); put(bn, -HW + 0.08, 0.1, 2.6, Math.PI / 2);
        const st = new THREE.Mesh(new THREE.CircleGeometry(0.28, 5), new THREE.MeshBasicMaterial({ color: '#d8dcf8' })); put(st, -HW + 0.1, 0.1, 2.9, Math.PI / 2); const rod = M(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), '#c8a050', { ink: false }); rod.rotation.x = Math.PI / 2; put(rod, -HW + 0.12, 0.1, 3.72); }
      // the mantel, and the fire in the hearth: logs, flames, a kettle hook
      { const mt = M(new THREE.BoxGeometry(3.4, 0.14, 0.4), '#5a3a26', { inkW: 0.5 }); put(mt, -3, -HD + 0.95, 1.55);
        for (const [dx, h] of [[-1.3, 0.22], [-1.1, 0.3], [1.2, 0.26]]) { const c = M(new THREE.CylinderGeometry(0.04, 0.04, h, 6), '#f4ecdc', { ink: false }); put(c, -3 + dx, -HD + 0.95, 1.62 + h / 2); put(S.gfx.flame(0.06, '#ffa040'), -3 + dx, -HD + 0.95, 1.62 + h); }
        const clock = M(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), '#c8a050', { inkW: 0.4 }); clock.rotation.x = Math.PI / 2; put(clock, -3, -HD + 0.9, 1.84); const face = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), new THREE.MeshBasicMaterial({ color: '#f4ecdc' })); put(face, -3, -HD + 0.95, 1.84);
        const vase = M(new THREE.CylinderGeometry(0.08, 0.12, 0.3, 8), '#3a6a8a', { inkW: 0.3 }); put(vase, -3.6, -HD + 0.95, 1.77); for (let i = 0; i < 3; i++) { const fl = M(new THREE.SphereGeometry(0.06, 6, 4), ['#e8a8c8', '#f4e0a0', '#c8a8ff'][i], { ink: false }); put(fl, -3.6 + (i - 1) * 0.06, -HD + 0.95, 2.02 + (i % 2) * 0.05); }
        for (let i = 0; i < 3; i++) { const lg = M(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 7), '#5a3a26', { inkW: 0.3 }); lg.rotation.z = Math.PI / 2; lg.rotation.y = (i - 1) * 0.3; put(lg, -3, -HD + 0.6, 0.14 + (i === 2 ? 0.14 : 0)); }
        for (const [dx, sz] of [[-0.3, 0.32], [0.15, 0.4], [0.4, 0.26]]) put(S.gfx.flame(sz, '#ff8a30'), -3 + dx, -HD + 0.6, 0.18);
        const basket = M(new THREE.CylinderGeometry(0.35, 0.28, 0.4, 10), '#8a6a3a', { inkW: 0.4 }); put(basket, -0.9, -HD + 0.7, 0.2); for (let i = 0; i < 4; i++) { const lg = M(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), '#6a4a2a', { ink: false }); lg.rotation.z = 1.3; lg.rotation.y = i * 0.8; put(lg, -0.9, -HD + 0.7, 0.45 + i * 0.05); } W.circle(HX - 0.9, -HD + 0.7, 0.35, 0.6); }
      // pictures on the east wall: the city at night, and the sea
      for (const [z, a, b] of [[-3.6, '#1a1a4a', '#ffd27a'], [-0.6, '#3a6a9a', '#f0e8d8']]) { const fr = M(new THREE.BoxGeometry(0.06, 1.0, 1.4), '#c8a050', { inkW: 0.4 }); put(fr, HW - 0.05, z, 2.5);
        const cv = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshBasicMaterial({ color: a })); put(cv, HW - 0.09, z, 2.5, -Math.PI / 2);
        for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.06 + (k % 2) * 0.1, 0.06), new THREE.MeshBasicMaterial({ color: b })); put(d, HW - 0.1, z - 0.45 + k * 0.17, 2.3 + (k * 7 % 4) * 0.08, -Math.PI / 2); } }
      // cloaks on pegs by the door, and boots under them
      for (let i = 0; i < 4; i++) { const z = 4.6 - i * 0.0 - 0, zz = 0.9 + i * 0.5, peg = M(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 5), '#c8a050', { ink: false }); peg.rotation.z = Math.PI / 2; put(peg, HW - 0.12, zz, 2.0);
        const ck = M(new THREE.ConeGeometry(0.24, 1.1, 6, 1, true), ['#1a1638', '#5a2a3a', '#2a3a2a', '#3a2a5a'][i], { inkW: 0.4, side: THREE.DoubleSide }); ck.scale.set(1, 1, 0.45); put(ck, HW - 0.22, zz, 1.45, Math.PI / 2); const hood = M(new THREE.SphereGeometry(0.13, 8, 6), ['#1a1638', '#5a2a3a', '#2a3a2a', '#3a2a5a'][i], { ink: false }); hood.scale.set(1, 0.8, 0.6); put(hood, HW - 0.2, zz, 2.02); }
      for (let i = 0; i < 3; i++) { const bt = M(new THREE.BoxGeometry(0.28, 0.3, 0.12), '#2a2234', { inkW: 0.3 }); put(bt, HW - 0.3, 1.0 + i * 0.45, 0.15); }
      // herbs drying from the beams, and a wheel of candles over the table
      for (let i = 0; i < 9; i++) { const bx = (i % 7 - 3) * 2.3, z = -4.6 + (i * 5 % 9) * 1.1; if (Math.abs(bx - 3.5) < 2.6 && Math.abs(z + 1) < 1.2) continue; const g = new THREE.Group(); put(g, bx, z, 4.62);
        const st = M(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 3), '#3a2a1a', { ink: false }); st.position.y = -0.2; g.add(st); const bu = M(new THREE.ConeGeometry(0.12, 0.45, 6), ['#6a8a4a', '#8a9a5a', '#a86a6a'][i % 3], { ink: false }); bu.position.y = -0.55; g.add(bu); }
      { const wh = new THREE.Group(); put(wh, 3.5, -1, 3.4); const ring = M(new THREE.TorusGeometry(0.75, 0.05, 6, 24), '#3a2618', { inkW: 0.4 }); ring.rotation.x = Math.PI / 2; wh.add(ring);
        for (let k = 0; k < 4; k++) { const ch = M(new THREE.CylinderGeometry(0.01, 0.01, 1.3, 3), '#2a2a2a', { ink: false }); const a = k / 4 * Math.PI * 2; ch.position.set(Math.sin(a) * 0.37, 0.65, Math.cos(a) * 0.37); ch.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); wh.add(ch); }
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = M(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 6), '#f4ecdc', { ink: false }); c.position.set(Math.sin(a) * 0.75, 0.12, Math.cos(a) * 0.75); wh.add(c); const f = S.gfx.flame(0.06, '#ffa040'); f.position.set(Math.sin(a) * 0.75, 0.22, Math.cos(a) * 0.75); wh.add(f); } }
      // a side table and lamp by the armchair; a plant in the corner; a chest under the window
      { const st = M(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 12), '#5a3a26', { inkW: 0.4 }); put(st, 7.2, 3.0, 0.7); const lg = M(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), '#3a2618', { ink: false }); put(lg, 7.2, 3.0, 0.35);
        const lamp = M(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 10), '#f4e0b0', { ink: false, mat: S.gfx.glow('#ffd890', 0.9) }); put(lamp, 7.2, 3.0, 0.95); W.circle(HX + 7.2, 3.0, 0.38, 1);
        const pot = M(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 10), '#9a5a3a', { inkW: 0.4 }); put(pot, -HW + 0.6, -HD + 0.6, 0.25); for (let i = 0; i < 6; i++) { const lf = M(new THREE.ConeGeometry(0.14, 0.9, 4), '#3a7a4a', { ink: false }); lf.rotation.set((i % 2 ? 0.4 : -0.4), i, (i % 3 - 1) * 0.4); put(lf, -HW + 0.6, -HD + 0.6, 0.85); } W.circle(HX - HW + 0.6, -HD + 0.6, 0.35, 1);
        const chest = M(new THREE.BoxGeometry(1.3, 0.55, 0.6), '#5a3a2a', { inkW: 0.5 }); put(chest, 2.5, HD - 0.45, 0.28); const band = M(new THREE.BoxGeometry(1.34, 0.06, 0.64), '#c8a050', { ink: false }); put(band, 2.5, HD - 0.45, 0.42); W.box(HX + 2.5, HD - 0.45, 0.65, 0.3, 0, 1); }
      // the furniture is solid: the couches, the armchair
      for (const [x, z, r] of [[-5.2, 1.5, Math.PI / 2], [-3, 4, Math.PI], [-0.8, 1.5, -Math.PI / 2]]) W.box(HX + x, z, 1.1, 0.5, r, 1);
      W.box(HX + 6.2, 4.2, 0.5, 0.5, 0, 1); }
    S.gfx.mergeStatic(deco); }
    // the light in here: warm, from the hearth
    if (S.gfx.tier >= 2) { const l = new THREE.PointLight('#ffb070', 2.2, 18, 1.4); put(l, -3, -HD + 1.4, 1.4); }
  };
  // Iris reads the threads: gold lines spread out from her through the air, and in them a little picture of what is coming
  H.vision = function (from, on) {
    for (const t of H.threads) S.gfx.scene.remove(t); H.threads = []; if (!on) return;
    for (let i = 0; i < 14; i++) { const pts = []; const a = i / 14 * Math.PI * 2; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push(V(from.x + Math.sin(a + u * 2) * u * 5, from.y + 1.4 + Math.sin(u * 6 + i) * 0.6 * u, from.z + Math.cos(a + u * 2) * u * 4)); }
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: i % 3 ? '#ffd890' : '#fff4d0', transparent: true, opacity: 0.85 })); S.gfx.scene.add(ln); H.threads.push(ln); }
    // the picture: a cottage with a broken shutter, and iron coming at it from the north
    const pic = new THREE.Group(); pic.position.set(from.x, from.y + 2.2, from.z + 1.5);
    const hut = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.7), S.gfx.glow('#ffe0a0', 0.85)); pic.add(hut); const rf = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 4), S.gfx.glow('#ffcf80', 0.85)); rf.rotation.y = Math.PI / 4; rf.position.y = 0.55; pic.add(rf);
    for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.7, 4), new THREE.MeshBasicMaterial({ color: '#2a2a34' })); sp.position.set(-0.9 + i * 0.3, -0.1, -0.9 - (i % 2) * 0.2); sp.rotation.x = 0.9; pic.add(sp); }
    S.gfx.scene.add(pic); H.threads.push(pic); H.pic = pic;
  };
  H.tick = function (dt) { if (!H.built) return; const t = S.now || 0; if (H.fire) H.fire.scale.setScalar(4 + Math.sin(t * 9) * 0.25 + Math.sin(t * 13) * 0.15); if (H.pic) H.pic.rotation.y += dt * 0.5; for (const ln of H.threads) if (ln.material && ln.material.opacity) ln.material.opacity = 0.6 + Math.sin(t * 3 + ln.id) * 0.25; };
})(window.SH);
