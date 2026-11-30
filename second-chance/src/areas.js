'use strict';
/* SECOND CHANCE - areas: the places of Part Two. Each is built when you walk into it and taken away when you leave,
   the way the old adventure games swap rooms at a door: Canal Street, the market under the arches, and the Long Night
   Chapel with its crypt. Part One's block is an area too (world.js), used for the dawn on the Meridian roof.
   Coordinates: x runs east, z runs south, y is up; a yaw of PI faces north. */
(function () {
  const G = SC.gfx, W = SC.world, PI = Math.PI;
  let waterTex, puddleTex;

  /* ---------- shared pieces ---------- */
  function water(x0, z0, x1, z1, y) {
    waterTex = waterTex || G.canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(91); g.fillStyle = '#0a0d12'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { const yy = rnd() * h, x = rnd() * w, l = 16 + rnd() * 44; g.strokeStyle = rnd() < 0.7 ? 'rgba(80,92,110,0.5)' : 'rgba(190,200,215,0.42)'; g.lineWidth = 1 + rnd() * 1.4; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + l, yy); g.stroke(); }
    }, true);
    const t = waterTex.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / 8, (z1 - z0) / 8);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ map: t }));
    m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); G.scene.add(m);
    W.dyn.push(tt => { t.offset.x = tt * 0.012; t.offset.y = Math.sin(tt * 0.3) * 0.02; });
    return m;
  }
  /* a lamp's light lying on the water in a long broken streak */
  function streak(x, y, z, color, len) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, len), new THREE.MeshBasicMaterial({ map: G.tex.shaft, color, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.rotation.x = -PI / 2; m.position.set(x, y + 0.02, z); m.renderOrder = 3; G.scene.add(m);
    W.dyn.push(t => { m.material.opacity = 0.16 + 0.07 * Math.sin(t * 2.3 + x); m.scale.x = 0.8 + 0.3 * Math.sin(t * 1.7 + z); });
  }
  function puddles(list) {
    puddleTex = puddleTex || G.canvasTex(128, 128, (g, w, h) => {
      const r = g.createRadialGradient(64, 64, 8, 64, 64, 60); r.addColorStop(0, 'rgba(6,8,12,0.85)'); r.addColorStop(0.75, 'rgba(10,13,18,0.6)'); r.addColorStop(1, 'rgba(10,13,18,0)');
      g.fillStyle = r; g.beginPath(); g.ellipse(64, 64, 60, 42, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(200,210,225,0.35)'; g.lineWidth = 1.6; [[40, 52, 22], [70, 74, 18], [58, 60, 26]].forEach(p => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + p[2], p[1] - 2); g.stroke(); });
    });
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: puddleTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    list.forEach(p => { const m = new THREE.Mesh(geo, mat); m.position.set(p[0], (p[4] || 0) + 0.03, p[1]); m.scale.set(p[2], 1, p[3]); m.rotation.y = (p[0] * 7 + p[1]) % 3; m.renderOrder = 2; G.scene.add(m); });
  }
  /* a bare bulb on a cord, and the light it throws */
  function bulb(K, x, y, z, color, power, radius, cord) {
    K.cyl('flat', x, y + (cord || 0.6) / 2 + 0.1, z, 0.01, 0.01, cord || 0.6, 0x15151f, { outline: 0 });
    K.D('glow', x, y, z, 0.16, 0.2, 0.16, color, { outline: 0 });
    G.addLamp(x, y - 0.2, z, color, power, radius);
  }
  /* an arch over a doorway, drawn as a ring of brick: span w, springing at y0, centre x, face at z */
  function arch(K, x, y0, z, w, depth, color) {
    const n = 9, r = w / 2;
    for (let k = 0; k < n; k++) {
      const a0 = PI * k / n, a1 = PI * (k + 1) / n, p0 = [x - Math.cos(a0) * r, y0 + Math.sin(a0) * r * 0.8], p1 = [x - Math.cos(a1) * r, y0 + Math.sin(a1) * r * 0.8];
      K.D('brick', (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.08, 0.42, depth, color, { rz: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), outline: 0 });
    }
  }
  /* iron railing along x at z (or along z at x), with posts; the camera sees through it, nobody walks through it */
  function railX(K, x0, x1, z, h) {
    h = h || 1.15; K.solid(x0, z - 0.08, x1, z + 0.08, -0.5, h + 0.1, { cam: false });
    K.D('metal', (x0 + x1) / 2, h, z, x1 - x0, 0.07, 0.07, 0x23262c, { outline: 0 }); K.D('metal', (x0 + x1) / 2, h * 0.45, z, x1 - x0, 0.05, 0.05, 0x23262c, { outline: 0 });
    for (let x = x0; x <= x1 + 0.01; x += 1.6) K.D('metal', x, h / 2, z, 0.07, h, 0.07, 0x1b1e23, { outline: 0 });
  }
  function railZ(K, z0, z1, x, h) {
    h = h || 1.15; K.solid(x - 0.08, z0, x + 0.08, z1, -0.5, h + 0.1, { cam: false });
    K.D('metal', x, h, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, 0x23262c, { outline: 0 }); K.D('metal', x, h * 0.45, (z0 + z1) / 2, 0.05, 0.05, z1 - z0, 0x23262c, { outline: 0 });
    for (let z = z0; z <= z1 + 0.01; z += 1.6) K.D('metal', x, h / 2, z, 0.07, h, 0.07, 0x1b1e23, { outline: 0 });
  }
  /* a lit window or shopfront set into a wall: face at z (north or south facing) */
  function shopfront(K, cx, z, w, h, y, color, face) {
    K.D('glow', cx, y + h / 2, z + face * 0.02, w, h, 0.04, color, { outline: 0 });
    for (let x = cx - w / 2; x <= cx + w / 2 + 0.01; x += w / 4) K.D('flat', x, y + h / 2, z + face * 0.05, 0.09, h, 0.06, 0x101114, { outline: 0 });
    K.D('flat', cx, y + h + 0.08, z + face * 0.05, w + 0.2, 0.16, 0.08, 0x101114, { outline: 0 });
    G.addLamp(cx, y + h * 0.6, z + face * 1.2, color, 0.7, Math.max(5, w * 0.9));
  }
  SC.areaKit = { water, streak, puddles, bulb, arch, railX, railZ, shopfront };

  /* ================= CANAL STREET ================= */
  W.AREAS.canal = {
    name: 'CANAL STREET', limits: [-42, -36, 42, 36],
    spawns: { rise: [-39.2, 0, 12, PI / 2], passage: [15, 0, -14.5, 0], start: [-6.4, 0, 10.6, PI], arch: [-17, 0, -14.2, 0], cross: [-9.2, 0, 9.4, PI], bridge: [-27, 0, 7.5, PI], diner: [-32, 0, 14.4, PI], lock: [17.5, 0, -9.6, PI / 2] },
    exits: [{ to: 'market', at: 'arch', box: [-18.8, -20, -15.2, -17.2], label: 'THE ARCHES' }, { to: 'diner', at: 'door', box: [-33, 15.5, -31, 16.4], label: 'OWL DINER', when: () => SC.flags && SC.flags.sunday && !SC.flags.monday },
      { to: 'hill', at: 'stair', box: [-40.9, 10.8, -40.1, 13.2], label: 'THE RISE', when: () => SC.flags && SC.flags.midnight }],
    dry: (x, z, y) => !(z > -3.95 && z < 3.95 && y < 0.6 && !(x > -30 && x < -24) && !(x > 23.25 && x < 24.75)),
    underRoof: (x, y, z) => (x > -21.6 && x < -12.4 && y < 6.9) || (x > -18.9 && x < -15.1 && z < -16.2),
    surface: (x, y, z) => (Math.abs(z) < 4.6 && ((x > -30 && x < -24) || (x > 23.2 && x < 24.8))) ? 'metal' : 'wet',
    build(K) {
      const { B, D, cyl, building, sign, lamp, car, crateStatic, barrelFire, solid } = K;
      const ASPH = 0x34383f, WALK = 0x62666e, STONE = 0x4a4440;
      // after midnight on Monday, a stair goes up out of the west wall where there was only brick
      if (SC.flags && SC.flags.midnight) {
        // a doorway of warm light in the end wall, and beyond it a stair that climbs away over the city into the sky
        D('glow', -40.97, 1.35, 12, 0.04, 2.7, 2.2, 0x6a5238, { outline: 0 }); D('flat', -40.9, 2.8, 12, 0.2, 0.2, 2.8, 0x8a8478, { outline: 0.03 });
        [10.75, 13.25].forEach(z => D('flat', -40.9, 1.4, z, 0.2, 2.8, 0.25, 0x8a8478, { outline: 0.03 }));
        for (let i = 0; i < 26; i++) { const x = -41.3 - i * 0.55, top = 0.22 + i * 0.34; D('concrete', x, top / 2, 12, 0.56, top, 2.4, 0x6e695f, { outline: 0.02 }); }
        [10.75, 13.25].forEach(z => { for (let i = 0; i < 26; i += 2) { const x = -41.3 - i * 0.55, y = 0.22 + i * 0.34; D('metal', x, y + 0.55, z, 0.05, 1.1, 0.05, 0x1f2228, { outline: 0 }); }
          D('metal', -48.2, 5.1, z, 14.4, 0.07, 0.07, 0x1f2228, { outline: 0, rz: Math.atan2(0.34, -0.55) }); });
        [[-45.2, 2.6], [-51.8, 6.8]].forEach(q => { D('flat', q[0], q[1] + 1.6, 13.6, 0.08, 3.2, 0.08, 0x1f2228, { outline: 0.02 }); D('glow', q[0], q[1] + 3.3, 13.6, 0.3, 0.36, 0.3, 0xffd9a0, { outline: 0 }); G.addLamp(q[0], q[1] + 3.1, 13.2, 0xffcf90, 1.2, 9); });
        G.addLamp(-40.2, 2.2, 12, 0xffd9a0, 1.0, 7);
        sign('THE RISE', -40.85, 3.3, 12, PI / 2, 2.0, 0.42, '#e8e2d0', '#15161a'); }
      // the two banks, and the cut of the canal between them
      D('asphalt', 0, -0.25, -19.8, 86, 0.5, 31.6, ASPH, { outline: 0 });
      D('asphalt', 0, -0.25, 19.8, 86, 0.5, 31.6, ASPH, { outline: 0 });
      B('concrete', -43, -16.3, 43, -14, 0, 0.14, WALK, { outline: 0 });
      B('concrete', -43, 14, 43, 16.3, 0, 0.14, WALK, { outline: 0 });
      B('brick', -43, -4.6, 43, -4, -3.2, 0.1, STONE, { outline: 0 }); B('brick', -43, 4, 43, 4.6, -3.2, 0.1, STONE, { outline: 0 });
      D('flat', 0, -3.4, 0, 86, 0.4, 8.2, 0x050608, { outline: 0 });
      const pound = water(-43, -4, 22, 4, -1.3); water(22, -4, 31, 4, -2.3); water(31, -4, 43, 4, -0.8);
      for (let x = -40; x < 42; x += 9) D('flat', x, 0.012, -9.2, 3, 0.02, 0.18, 0xc8c2ae, { outline: 0 });
      for (let x = -40; x < 42; x += 9) D('flat', x + 4, 0.012, 9.2, 3, 0.02, 0.18, 0xc8c2ae, { outline: 0 });
      [-4.3, 4.3].forEach(z => { railX(K, -43, -30.3, z); railX(K, -23.7, 23.15, z); railX(K, 24.85, 43, z); });

      // the lift bridge, down for the night: a steel deck, trusses either side, the counterweight frame and the operator's cabin
      D('metal', -27, -0.1, 0, 6.2, 0.2, 9.4, 0x3a3e45, { outline: 0 });
      for (let z = -4.2; z <= 4.21; z += 0.7) D('flat', -27, 0.005, z, 5.9, 0.02, 0.05, 0x23262c, { outline: 0 });
      [-30.15, -23.85].forEach(x => {
        solid(x - 0.12, -4.6, x + 0.12, 4.6, -0.5, 1.7, { cam: false });
        D('metal', x, 1.55, 0, 0.2, 0.2, 9.3, 0x262a30, { outline: 0 }); D('metal', x, 0.15, 0, 0.2, 0.3, 9.3, 0x262a30, { outline: 0 });
        for (let k = 0; k < 8; k++) { const z = -4.4 + k * 1.1 + 0.55; D('metal', x, 0.85, z, 0.07, 1.6, 0.07, 0x262a30, { rx: k % 2 ? 0.75 : -0.75, outline: 0 }); }
      });
      B('metal', -31.7, 4.7, -30.5, 6.3, 0, 9.6, 0x262a30); B('metal', -23.5, 4.7, -22.3, 6.3, 0, 9.6, 0x262a30);
      D('metal', -27, 9.35, 5.5, 9.6, 0.5, 1.5, 0x262a30); D('concrete', -27, 7.7, 5.5, 5.2, 2.6, 1.3, 0x46433f);
      sign('LIFT BRIDGE', -27, 7.7, 4.83, PI, 3.4, 0.7, '#d8d2c0', '#15161a');
      B('wood', -21.3, 6.8, -18.9, 9.2, 0, 2.8, 0x34402f); D('roof', -20.1, 2.95, 8, 2.9, 0.2, 2.9, 0x202328);
      D('glow', -20.1, 1.8, 6.78, 1.4, 0.7, 0.04, 0xffd59a, { outline: 0 }); G.addLamp(-20.1, 1.8, 6.0, 0xffd59a, 0.7, 5);
      sign('BRIDGE', -20.1, 2.45, 6.76, PI, 1.2, 0.3, '#ffd59a', '#15161a');
      cyl('metal', -24.4, 0.9, 5.5, 0.12, 0.12, 1.8, 0x23262c, { outline: 0 }); D('glow', -24.4, 1.9, 5.5, 0.2, 0.2, 0.2, 0xff2a20, { outline: 0 });

      // the lock: two pairs of gates, a walkway across the lower gate, balance beams on both banks, the keeper's house
      [22, 31].forEach(x => { D('wood', x, -1.4, 0, 0.5, 3.2, 8, 0x241a12, { outline: 0 }); D('metal', x, 0.05, 0, 0.6, 0.12, 8, 0x262a30, { outline: 0 }); });
      B('wood', 23.3, -4.3, 24.7, 4.3, -0.3, 0.02, 0x4a3a2a, { outline: 0 });
      railZ(K, -4.3, 4.3, 23.25, 1.05); railZ(K, -4.3, 4.3, 24.75, 1.05);
      [[22, -1], [22, 1], [31, -1], [31, 1]].forEach(p => { D('wood', p[0], 0.85, p[1] * 6.3, 0.34, 0.34, 4.4, 0x241a12, { rx: p[1] * 0.1, outline: 0 }); solid(p[0] - 0.2, p[1] > 0 ? 4.6 : -8.5, p[0] + 0.2, p[1] > 0 ? 8.5 : -4.6, 0, 1.05, { cam: false }); });
      [[26.5, -5.6], [26.5, 5.6]].forEach(p => { cyl('metal', p[0], 0.45, p[1], 0.35, 0.42, 0.9, 0x262a30, { seg: 10 }); solid(p[0] - 0.4, p[1] - 0.4, p[0] + 0.4, p[1] + 0.4, 0, 0.9, { cam: false }); });
      sign('LOCK 4', 26.5, 1.25, -4.55, 0, 1.4, 0.45, '#d8d2c0', '#15161a');

      // the barge waiting in the cut for Sunday: built on its own, so that when the pound runs out it can settle in the mud
      const root = W.areaRoot, n0 = root ? root.children.length : 0, bb = new G.Batch();
      bb.box('flat', 9.5, -1.05, 0, 15.5, 0.9, 4.5, 0x1a1d22, { outline: 0 }); bb.box('flat', 9.5, -0.5, 0, 15.2, 0.22, 4.1, 0x262a30, { outline: 0 });
      bb.box('flat', 8.6, -0.1, 0, 10.6, 0.7, 3.6, 0x3e3c32, { outline: 0 });
      for (let x = 4; x < 14; x += 1.5) bb.box('flat', x, 0.27, 0, 0.1, 0.06, 3.7, 0x23262c, { outline: 0 });
      bb.box('wood', 15.7, 0.45, 0, 2.2, 1.7, 3, 0x34342e, { outline: 0 }); bb.box('glow', 15.7, 0.7, 1.52, 1.2, 0.5, 0.03, 0x8a7a5a, { outline: 0 });
      bb.box('metal', 15.7, 2.2, 0, 0.1, 2.2, 0.1, 0x23262c, { outline: 0 });
      sign('SHEPHERD', 9.5, -0.75, 2.27, 0, 3, 0.45, '#cfc9b8', '#1a1d22');
      const barge = new THREE.Group(); bb.build(barge); G.scene.add(barge);
      if (root) root.children.slice(n0).forEach(o => { if (o !== barge) barge.attach(o); });
      const bargeLamp = G.addLamp(15.7, 2.6, 0, 0xffe0b0, 0.6, 6);
      /* the lock run down: the pound drops a metre and the barge goes with it, and stays there */
      this.drain = function (k) { pound.position.y = -1.3 - 1.15 * k; barge.position.y = -1.15 * k; if (bargeLamp && bargeLamp.p) bargeLamp.p.y = 2.6 - 1.15 * k; };
      this.drain(0);
      // the el: brick arches on the north bank, a steel deck over everything, iron columns to the south
      B('metal', -21.6, -35.5, -12.4, 35.5, 7, 8.1, 0x202328, { outline: 0 });
      [-21.6, -12.4].forEach(x => { D('metal', x, 7.25, 0, 0.25, 1.9, 71, 0x1b1e22, { outline: 0 }); for (let z = -34; z < 35; z += 2.2) D('metal', x, 7.25, z, 0.32, 1.9, 0.12, 0x23262c, { outline: 0 }); });
      for (let z = -34; z < 35; z += 3) D('metal', -17, 6.85, z, 9.2, 0.3, 0.3, 0x1b1e22, { outline: 0 });
      [12, 23, 33].forEach(z => [-21, -13].forEach(x => { B('metal', x - 0.32, z - 0.32, x + 0.32, z + 0.32, 0, 7, 0x262a30); D('metal', x, 6.7, z, 0.9, 0.4, 0.9, 0x23262c, { outline: 0 }); }));
      [10, 22].forEach(z => bulb(K, -17, 6.3, z, 0xffd9a0, 0.8, 9, 0.5));
      // the arches themselves, with the market lit inside
      const ARCH = 0x4e3830;
      B('brick', -22.3, -35.5, -18.9, -16.3, 0, 7, ARCH); B('brick', -15.1, -35.5, -11.6, -16.3, 0, 7, ARCH);
      B('brick', -18.9, -35.5, -15.1, -20.2, 0, 7, ARCH); B('brick', -18.9, -20.2, -15.1, -16.3, 4.3, 7, ARCH);
      arch(K, -17, 3.4, -16.2, 3.8, 0.5, 0x3e2a24);
      D('glow', -17, 1.9, -20.1, 3.6, 3.8, 0.06, 0x6a4a30, { outline: 0 }); D('flat', -17, 1.6, -20.0, 1.2, 3.2, 0.05, 0x15100c, { outline: 0 });
      sign('THE ARCHES · MARKET', -17, 5.4, -16.1, 0, 3.6, 0.65, '#ffd59a', '#15100c');
      G.addLamp(-17, 2.6, -17.6, 0xffc98a, 1.1, 7);
      // west of the arches: a closed bank and a tenement
      building(-43, -35.5, -22.3, -16.3, 12, 0x4a4644, 0x302c2a);
      shopfront(K, -33, -16.3, 6, 1.6, 0.8, 0xffe2b0, 1); sign('PALACE CAFE', -33, 3.2, -16.25, 0, 3.4, 0.6, '#ffe2b0', '#15161a');

      // the Long Night Chapel: brick, a stepped gable, a red rose window, a tower and a soup line
      const CH = 0x625850;
      B('brick', -10, -35.5, 12, -16.3, 0, 11.5, CH, { outline: 0 });
      for (let i = 0; i < 5; i++) D('brick', 0.5, 11.5 + i * 1.05 + 0.52, -16.6, 20 - i * 4.2, 1.05, 0.6, CH, { outline: 0 });
      [-9.2, -3.9, 4.9, 11.2].forEach(x => B('brick', x - 0.6, -16.3, x + 0.6, -15.6, 0, 8.6, 0x564c44, { outline: 0 }));
      B('brick', 8.4, -20.5, 12, -16.3, 0, 19, 0x5a5048, { outline: 0 }); cyl('roof', 10.2, 22.4, -18.4, 0.05, 2.5, 7, 0x24242a, { seg: 8 });
      D('glow', 10.2, 16, -16.24, 1.2, 1.9, 0.05, 0x5a3a2a, { outline: 0 });
      cyl('flat', 0.5, 8.4, -16.32, 2.75, 2.75, 0.1, 0x101114, { rx: PI / 2, seg: 28, outline: 0 }); cyl('glow', 0.5, 8.4, -16.26, 2.4, 2.4, 0.1, 0x9a1c14, { rx: PI / 2, seg: 28, outline: 0 });
      for (let k = 0; k < 6; k++) D('flat', 0.5, 8.4, -16.18, 0.14, 4.8, 0.06, 0x101114, { rz: k * PI / 6, outline: 0 });
      cyl('flat', 0.5, 8.4, -16.17, 0.6, 0.6, 0.08, 0x101114, { rx: PI / 2, seg: 16, outline: 0 });
      D('wood', 0.5, 1.95, -16.26, 2.9, 3.9, 0.12, 0x24180f, { outline: 0 }); D('flat', 0.5, 1.95, -16.2, 0.08, 3.9, 0.08, 0x101114, { outline: 0 });
      D('glow', 0.5, 4.15, -16.25, 2.9, 0.35, 0.05, 0xffb070, { outline: 0 });
      B('concrete', -3.2, -16.3, 4.2, -15.0, 0, 0.17, 0x56544f, { outline: 0 }); B('concrete', -2.6, -16.3, 3.6, -15.6, 0.17, 0.33, 0x56544f, { outline: 0 });
      sign('LONG NIGHT CHAPEL', 0.5, 5.15, -16.0, 0, 6.6, 0.85, '#e8e2d0', '#15161a');
      D('wood', -6.6, 0.95, -14.6, 1.5, 1.6, 0.08, 0x24180f, { rx: -0.1, outline: 0 }); [-0.6, 0.6].forEach(o => D('wood', -6.6 + o, 0.6, -14.45, 0.06, 1.2, 0.06, 0x24180f, { rz: o * 0.2, outline: 0 }));
      sign('HOT FOOD · ALL WELCOME', -6.6, 1.15, -14.53, 0, 1.4, 0.5, '#e8e2d0', '#15161a');
      solid(-7.4, -14.8, -5.8, -14.3, 0, 1.7, { cam: false });
      G.addLamp(0.5, 4.4, -15.0, 0xffd9a0, 1.3, 9); G.addLamp(0.5, 8.4, -14.0, 0xff3324, 0.55, 12);
      // east: a terrace of houses, then the lock-keeper's
      building(12, -35.5, 30, -16.3, 9, 0x524c48, 0x36322e);
      [15, 20, 25].forEach(x => { B('concrete', x - 0.8, -16.3, x + 0.8, -15.3, 0, 0.3, 0x56544f, { outline: 0 }); D('wood', x, 1.4, -16.25, 1.0, 2.2, 0.08, 0x2a2018, { outline: 0 }); });
      shopfront(K, 22.5, -16.3, 1.4, 1.0, 4.2, 0xffd59a, 1);
      building(30, -35.5, 43, -16.3, 6.5, 0x48504a, 0x30362f);
      D('wood', 35, 1.3, -16.25, 1.1, 2.4, 0.08, 0x24180f, { outline: 0 }); shopfront(K, 38.4, -16.3, 1.6, 1.1, 1.2, 0xffd59a, 1);
      sign('LOCK-KEEPER', 35, 3.0, -16.22, 0, 2.4, 0.5, '#d8d2c0', '#15161a'); G.addLamp(35, 2.7, -15.4, 0xffe0b0, 0.9, 7);

      // the south bank: a diner, the station stairs, a laundromat, a rope works, all facing the water
      building(-43, 16.3, -22.3, 35.5, 8, 0x464a52, 0x2c3036);
      shopfront(K, -32, 16.3, 13, 1.8, 0.7, 0xffe2b0, -1); sign('OWL DINER', -32, 3.3, 16.22, PI, 4, 0.9, '#ffb070', '#15161a'); G.addLamp(-32, 3.3, 15.2, 0xff9a50, 0.6, 8);
      D('wood', -32, 1.2, 16.2, 1.3, 2.4, 0.1, 0x2a1c12, { outline: 0 }); D('glow', -32, 1.75, 16.14, 0.8, 0.6, 0.03, 0xffd59a, { outline: 0 });
      building(-21.4, 19.5, -12.6, 35.5, 6.2, 0x403c3a, 0x2c2826);
      B('brick', -12, 16.3, -8.6, 19.5, 0, 3.6, 0x4a3a32); D('metal', -10.3, 1.5, 16.22, 2.4, 3.0, 0.06, 0x1b1e22, { outline: 0 });
      for (let x = -11.4; x < -9.2; x += 0.25) D('metal', x, 1.5, 16.18, 0.05, 3.0, 0.05, 0x2a2e34, { outline: 0 });
      sign('CANAL ST. · EL', -10.3, 3.2, 16.2, PI, 2.8, 0.5, '#d8d2c0', '#15161a'); G.addLamp(-10.3, 3.4, 15.4, 0xffe0b0, 0.8, 6);
      building(-8.6, 16.3, 10, 35.5, 11, 0x4c5056, 0x32363c);
      shopfront(K, 0, 16.3, 8, 1.7, 0.7, 0xd8e8f0, -1); sign('WASH & DRY', 0, 3.1, 16.22, PI, 3.2, 0.6, '#cfe6ff', '#15161a');
      building(10, 16.3, 30, 35.5, 7, 0x484440, 0x2e2a26); sign('MERCER ROPE & SAIL', 20, 4.6, 16.22, PI, 6, 0.8, '#d8d2c0', '#15161a');
      [16, 24].forEach(x => D('wood', x, 1.6, 16.22, 3, 3.2, 0.08, 0x2a2420, { outline: 0 }));
      building(30, 16.3, 43, 35.5, 9, 0x3c4046, 0x282b30);
      // the coffee stall under the el, open all night
      B('wood', -18.7, 8.7, -15.3, 9.15, 0, 1.05, 0x3a2a1c); D('wood', -17, 1.09, 8.9, 3.6, 0.08, 0.7, 0x24180f, { outline: 0 });
      B('wood', -18.8, 8.7, -18.6, 10.9, 0, 2.6, 0x3a2a1c); B('wood', -15.4, 8.7, -15.2, 10.9, 0, 2.6, 0x3a2a1c); B('flat', -18.8, 10.8, -15.2, 11, 0, 2.6, 0x24180f, { outline: 0 });
      D('roof', -17, 2.75, 9.8, 4.2, 0.12, 2.8, 0x5a2a24, { rx: -0.12 }); solid(-19.1, 8.3, -14.9, 11.3, 2.55, 2.95);
      cyl('metal', -16.2, 1.45, 9.4, 0.2, 0.2, 0.7, 0x7c828c, { seg: 10 }); [-17.6, -17.2].forEach(x => cyl('flat', x, 1.2, 8.95, 0.06, 0.05, 0.13, 0xd8d2c0, { seg: 8, outline: 0 }));
      sign('COFFEE · ALL NIGHT', -17, 2.25, 8.66, PI, 2.4, 0.42, '#ffd59a', '#15100c'); G.addLamp(-17, 2.2, 9.6, 0xffd9a0, 1.3, 8);
      barrelFire(-35.5, 10.5); G.addLamp(-35.5, 1.2, 10.5, 0xff8a2a, 1.2, 7, 0.5);
      barrelFire(33.4, -13.2); G.addLamp(33.4, 1.2, -13.2, 0xff8a2a, 1.0, 6, 0.5);

      // the street: lamps along the water, parked cars, crates, a hydrant, the fences at either end
      [-36, -7, 13, 36].forEach(x => { lamp(x, -5.2, 0, -1); lamp(x + 3, 5.2, 0, 1); });
      [-36, -7, 13, 36].forEach(x => { streak(x, -1.3, -2.0, 0xffd8a8, 4); streak(x + 3, -1.3, 2.0, 0xffd8a8, 4); });
      streak(0.5, -1.3, -1.5, 0xff3a2a, 3); streak(-32, -1.3, 2.2, 0xffc890, 3);
      car(-36, -12.6, true, 0x34363c); car(18, -12.6, true, 0x2c3832); car(-3, 12.6, true, 0x46282a); car(27, 12.6, true, 0x2a2e38);
      crateStatic(28.6, 14.6, 0.9); crateStatic(29.5, 14.7, 0.7); crateStatic(28.7, 14.6, 0.6, 0.9, 0x8a6a48);
      cyl('flat', -4.6, 0.45, -14.6, 0.18, 0.22, 0.9, 0x8a1f24, {}); solid(-4.85, -14.85, -4.35, -14.35, 0, 0.9, { cam: false });
      [[-40.8, -16.3, -4.6], [-40.8, 4.6, 16.3], [40.8, -16.3, -4.6], [40.8, 4.6, 16.3]].forEach(f => { B('wood', f[0] - 0.2, f[1], f[0] + 0.2, f[2], 0, 2.4, 0x3a2e22, { outline: 0 }); });
      sign('DETOUR', -40.55, 1.8, -10, PI / 2, 2, 0.5, '#15161a', '#d8c060'); sign('CANAL AUTHORITY · NO ENTRY', 40.55, 1.8, 10, -PI / 2, 4, 0.5, '#d8d2c0', '#15161a');
      // a low mist on the water, drifting east; thicker on Sunday when the rain has stopped
      const mist = []; for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.puff || G.tex.glow, color: 0xb8c4d4, transparent: true, opacity: 0, depthWrite: false, fog: true }));
        sp.position.set(-40 + i * 5.3, -0.6 + (i % 3) * 0.25, (i % 2 ? 1.6 : -1.6)); sp.scale.set(7, 2.2, 1); sp.renderOrder = 5; G.scene.add(sp); mist.push(sp); }
      W.dyn.push(t => { const thick = G.tod.id === 'sunday' || G.tod.id === 'monday' ? 0.2 : G.tod.id === 'night' ? 0.09 : 0.05;
        mist.forEach((sp, i) => { sp.position.x = -42 + ((i * 5.3 + t * 0.35) % 84); sp.material.opacity = thick * (0.7 + 0.3 * Math.sin(t * 0.3 + i)) * Math.min(1, (42 - Math.abs(sp.position.x)) / 6); sp.material.rotation = Math.sin(t * 0.1 + i) * 0.2; }); });
      puddles([[-30, -9, 3.4, 2], [-12, -7.5, 2.6, 1.6], [6, -10.5, 3, 1.8], [19, -7.2, 2.4, 1.6], [-26, 9.6, 3, 2], [-4, 7.4, 2.6, 1.7], [16, 10.4, 3.2, 1.9], [33, 7.6, 2.2, 1.5]]);
    }
  };

  /* ================= UNDER THE ARCHES: the market inside the el's viaduct, and Bell Lane behind it ================= */
  W.AREAS.market = {
    name: 'UNDER THE ARCHES', limits: [-9, -76, 11, 4],
    spawns: { arch: [0, 0, -2.4, PI], bell: [7.6, 0, -65, -PI / 2], chute: [4.6, 0, -68.2, 0], cross: [-3, 0, -65.5, 0], gate: [3, 0, -72.9, 0] },
    exits: [{ to: 'canal', at: 'arch', box: [-2.4, 0.9, 2.4, 2.8], label: 'CANAL STREET' },
      { to: 'canal', at: 'passage', box: [1.9, -74.4, 4.1, -73.7], label: 'THE PASSAGE', when: () => SC.flags && SC.flags.gang_done }],
    underRoof: (x, y, z) => z > -58.4 && z < 0.6,
    surface: (x, y, z) => z > -58.4 && z < 0.6 ? 'conc' : 'wet',
    build(K) {
      const { B, D, cyl, sign, crateStatic, solid, dumpster } = K;
      const BR = 0x4e3830, FL = 0x3e3a36;
      D('concrete', 0, -0.25, -36, 18, 0.5, 80, FL, { outline: 0 });
      for (let z = -57; z < 0; z += 2) D('flat', 0, 0.006, z, 13.6, 0.01, 0.05, 0x2a2622, { outline: 0 });
      B('brick', -8.2, -58.4, -7.2, 0.6, 0, 7, BR, { outline: 0 }); B('brick', 7.2, -58.4, 8.2, 0.6, 0, 7, BR, { outline: 0 });
      B('brick', -8.2, 0.6, -2.4, 1.4, 0, 7, BR, { outline: 0 }); B('brick', 2.4, 0.6, 8.2, 1.4, 0, 7, BR, { outline: 0 }); B('brick', -2.4, 0.6, 2.4, 1.4, 3.6, 7, BR, { outline: 0 });
      arch(K, 0, 2.6, 1.0, 4.8, 0.9, 0x3e2a24);
      D('asphalt', 0, -0.25, 3.2, 10, 0.5, 4, 0x34383f, { outline: 0 }); B('flat', -5, 4.2, 5, 4.6, 0, 5, 0x07080a, { outline: 0 });
      solid(-2.4, 2.9, 2.4, 3.1, 0, 3, {});
      // the vault: an arc of brick over the whole hall, ribs every six metres, a slab above it for the camera
      B('brick', -8.2, -58.4, 8.2, 0.6, 6.5, 7, BR, { outline: 0 });
      const vault = (z, d, col, t) => { const n = 8; for (let k = 0; k < n; k++) { const a0 = -PI / 2 + PI * k / n, a1 = -PI / 2 + PI * (k + 1) / n, p0 = [Math.sin(a0) * 7.2, 4.0 + Math.cos(a0) * 2.4], p1 = [Math.sin(a1) * 7.2, 4.0 + Math.cos(a1) * 2.4];
        D('brick', (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.1, t, d, col, { rz: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), outline: 0 }); } };
      vault(-28.9, 59, 0x46322a, 0.3);
      // the vault as the camera knows it: steps of solid following the curve, so the lens stays under the brick
      [[5.0, 4.2], [3.2, 5.3], [1.4, 6.0], [0, 6.3]].forEach(v => { solid(v[0], -58.4, 8.2, 0.6, v[1], 7, {}); solid(-8.2, -58.4, -v[0], 0.6, v[1], 7, {}); });
      for (let z = -57; z < 0; z += 6) vault(z, 0.5, 0x3a2822, 0.5);
      [-12, -24, -36, -48].forEach(z => { B('metal', -0.28, z - 0.28, 0.28, z + 0.28, 0, 6.5, 0x23262c); D('metal', 0, 0.2, z, 0.7, 0.4, 0.7, 0x1b1e22, { outline: 0 }); });
      for (let z = -2; z > -57; z -= 2.2) D('glow', (z % 4.4 === 0 ? 0.6 : -0.6), 4.5 + Math.sin(z) * 0.1, z, 0.12, 0.14, 0.12, 0xffd08a, { outline: 0 });
      D('flat', 0, 4.65, -29, 0.02, 0.02, 56, 0x15151f, { outline: 0 });
      [-6, -20, -34, -48].forEach(z => G.addLamp(0, 4.2, z, 0xffcf90, 0.85, 12.5));

      // a stall against a wall. side -1: west wall, the counter faces east. side 1: east wall, faces west.
      const stall = (side, z0, z1, name, col, light) => {
        const xw = side * 7.2, xf = side * 4.4, cx = (xw + xf) / 2, zc = (z0 + z1) / 2, w = z1 - z0;
        B('wood', Math.min(xf, xf + side * 0.5), z0, Math.max(xf, xf + side * 0.5), z1, 0, 1.0, 0x3a2a1c, { outline: 0 });
        D('wood', xf + side * 0.25, 1.04, zc, 0.7, 0.08, w + 0.1, 0x24180f, { outline: 0 });
        [z0, z1].forEach(z => D('wood', xf, 1.45, z, 0.1, 2.9, 0.1, 0x24180f, { outline: 0 }));
        for (let i = 0; i < Math.round(w / 0.8); i++) D('flat', cx, 2.95, z0 + 0.4 + i * 0.8, 3.2, 0.06, 0.8, i % 2 ? 0xcfc8b4 : col, { rz: side * 0.16, outline: 0 });
        solid(Math.min(xw, xf) - 0.2, z0, Math.max(xw, xf) + 0.2, z1, 2.7, 3.3);   // the awning, to the camera
        sign(name, xf + side * 0.02, 2.35, zc, side < 0 ? PI / 2 : -PI / 2, Math.min(w - 0.2, 3.4), 0.42, '#ffd59a', '#15100c');
        G.addLamp(xf - side * 0.8, 2.3, zc, light || 0xffd08a, 0.9, 6);
        K.D('glow', xf + side * 0.4, 2.55, zc, 0.14, 0.16, 0.14, light || 0xffd08a, { outline: 0 });
      };
      // bread (where the Rourke boy waits), fish, second-hand coats, radios, the pawnbroker, a pie cart
      stall(-1, -10.4, -5.8, 'RUSZ BAKERY', 0x6a3a24);
      for (let i = 0; i < 9; i++) cyl('flat', -4.55 - (i % 3) * 0.15, 1.16, -10 + i * 0.46, 0.11, 0.13, 0.3, 0xb4864e, { rz: PI / 2, seg: 8, outline: 0 });
      stall(1, -20.4, -15.6, 'FRESH FISH', 0x2a4a5a, 0xe0e8f0);
      D('flat', 4.7, 1.08, -18, 0.6, 0.06, 4.4, 0xdfe8ec, { outline: 0 }); for (let i = 0; i < 10; i++) D('flat', 4.65, 1.14, -19.8 + i * 0.4, 0.42, 0.05, 0.14, 0x9aa6b0, { ry: 0.2, outline: 0 });
      stall(-1, -30.4, -23.8, 'SECOND HAND', 0x3a4a3a);
      B('flat', -6.9, -30, -5.2, -24.2, 0, 1.85, 0x23262c, { vis: false }); D('metal', -6.05, 1.85, -27.1, 0.05, 0.05, 5.8, 0x23262c, { outline: 0 });
      const coats = [0x3a3f4c, 0x5a4a3a, 0x2e2a28, 0x6a5a4a, 0x46322a, 0x34383f];
      for (let i = 0; i < 14; i++) D('flat', -6.05 + (i % 2) * 0.15, 1.15, -29.7 + i * 0.4, 0.5, 1.35, 0.32, coats[i % coats.length], { ry: (i % 3 - 1) * 0.12, outline: 0 });
      stall(-1, -46.4, -40.4, 'RADIO REPAIR', 0x3a3a52, 0xb0d0ff);
      for (let i = 0; i < 6; i++) { D('wood', -6.5, 1.35 + (i % 2) * 0.5, -45.6 + (i >> 1) * 2, 0.6, 0.4, 0.8, 0x4a3a2a, { outline: 0 }); D('glow', -6.18, 1.35 + (i % 2) * 0.5, -45.6 + (i >> 1) * 2, 0.02, 0.12, 0.35, 0xffc070, { outline: 0 }); }
      // Ida's: a booth with a grille, a lamp, three gold balls
      B('wood', 4.4, -36.4, 7.2, -36.2, 0, 2.8, 0x2a2018, { outline: 0 }); B('wood', 4.4, -30.2, 7.2, -30.0, 0, 2.8, 0x2a2018, { outline: 0 });
      B('wood', 4.3, -36.2, 4.5, -30.2, 0, 1.0, 0x2a2018, { outline: 0 }); B('wood', 4.3, -36.2, 4.5, -30.2, 2.2, 2.8, 0x2a2018, { outline: 0 });
      solid(4.3, -36.2, 4.5, -30.2, 1.0, 2.2, { cam: false }); for (let z = -36; z < -30.2; z += 0.22) D('metal', 4.4, 1.6, z, 0.04, 1.2, 0.04, 0x8a7a50, { outline: 0 });
      D('roof', 5.8, 2.85, -33.2, 3, 0.12, 6.6, 0x24180f, {}); solid(4.2, -36.5, 7.3, -29.9, 2.8, 3.0); sign('IDA KRUPA · PAWN · LOANS', 4.25, 3.3, -33.2, -PI / 2, 4, 0.5, '#ffd59a', '#15100c');
      [-0.3, 0, 0.3].forEach((o, i) => { const g = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), G.toon({ color: 0xb8902a })); g.position.set(4.1, 3.9 - (i === 1 ? 0.25 : 0), -33.2 + o); G.scene.add(g); });
      G.addLamp(5.6, 2.2, -33.2, 0xffd08a, 1.0, 6);
      for (let i = 0; i < 8; i++) D('flat', 6.8, 0.6 + (i % 4) * 0.45, -35.6 + (i >> 2) * 4.8, 0.3, 0.3, 0.6, [0x8a7a50, 0x5a5a60, 0x6a3a24][i % 3], { outline: 0 });
      stall(1, -50.4, -46.0, 'HOT PIES', 0x5a3a24);
      // cover in the aisle: a stack of crates, a handcart, some baskets
      crateStatic(-1.6, -19.6, 1.4); crateStatic(-1.5, -19.5, 0.9, 1.4, 0x8a6a48); crateStatic(-2.7, -19.3, 0.9);
      B('wood', 2.4, -27.9, 3.8, -26.1, 0.3, 1.1, 0x4a3a2a); [[2.4, -27.6], [2.4, -26.4]].forEach(p => cyl('flat', p[0], 0.35, p[1], 0.35, 0.35, 0.08, 0x15151f, { rz: PI / 2, seg: 10, outline: 0 }));
      crateStatic(-2.2, -42.6, 1.0); crateStatic(-1.3, -42.9, 0.8, 0, 0x8a6a48);
      [[3.2, -52.6], [3.9, -53.2], [-3.4, -12.8]].forEach(p => { cyl('wood', p[0], 0.3, p[1], 0.32, 0.26, 0.6, 0x6a5030, { seg: 10 }); solid(p[0] - 0.32, p[1] - 0.32, p[0] + 0.32, p[1] + 0.32, 0, 0.6, { cam: false }); });

      // the north arch, out into Bell Lane: open sky, rain, the chapel's side wall with the vestry door and its bell
      B('brick', -8.2, -59.2, -2.4, -58.4, 0, 7, BR, { outline: 0 }); B('brick', 2.4, -59.2, 8.2, -58.4, 0, 7, BR, { outline: 0 }); B('brick', -2.4, -59.2, 2.4, -58.4, 3.6, 7, BR, { outline: 0 });
      arch(K, 0, 2.6, -58.8, 4.8, 0.9, 0x3e2a24);
      D('asphalt', 0, -0.25, -66.5, 22, 0.5, 15, 0x34383f, { outline: 0 });
      B('brick', -9.2, -74.4, -8.2, -59.2, 0, 9, 0x464040, { outline: 0 }); B('brick', -9.2, -75.4, 11.2, -74.4, 0, 9, 0x403a38, { outline: 0 });
      B('brick', 9.6, -74.4, 10.6, -59.2, 0, 12, 0x625850, { outline: 0 });
      D('wood', 9.54, 1.35, -65, 0.1, 2.7, 1.7, 0x24180f, { outline: 0 }); D('glow', 9.5, 2.15, -65, 0.03, 0.3, 0.42, 0xffb070, { outline: 0 });
      for (let k = -1; k <= 1; k++) D('metal', 9.48, 2.15, -65 + k * 0.12, 0.03, 0.34, 0.03, 0x15151f, { outline: 0 });
      D('metal', 9.3, 3.15, -63.9, 0.3, 0.06, 0.06, 0x23262c, { outline: 0 }); cyl('metal', 9.15, 2.95, -63.9, 0.05, 0.15, 0.25, 0x8a7a50, { seg: 10 });
      sign('VESTRY', 9.48, 3.4, -65, -PI / 2, 1.6, 0.4, '#d8d2c0', '#15161a');
      G.addLamp(8.6, 3.1, -65, 0xffd59a, 1.1, 8);
      D('metal', 5.4, 0.03, -70.4, 1.5, 0.06, 1.5, 0x262a30, { outline: 0 }); D('flat', 5.4, 0.07, -70.4, 0.05, 0.02, 1.5, 0x101114, { outline: 0 });
      dumpster(-6.8, -70, true, 0x2e3a34); crateStatic(-7.2, -61.4, 0.9); crateStatic(-6.3, -61.2, 0.7);
      K.lamp(-8.0, -67, 1, 0);
      puddles([[-1, -63, 2.6, 1.7], [4, -69, 2.2, 1.4], [-4, -71.5, 2.4, 1.5]]);
      sign('BELL LANE', -8.1, 3.4, -63, PI / 2, 2.2, 0.45, '#d8d2c0', '#15161a');
      // the passage behind the chapel, out to Canal Street: a door in the north wall, barred until the lane is cleared
      D('wood', 3, 1.3, -74.35, 1.5, 2.6, 0.1, 0x2a1c12, { outline: 0 }); D('metal', 3, 1.3, -74.28, 1.6, 0.1, 0.06, 0x23262c, { outline: 0 });
      sign('THE PASSAGE', 3, 2.95, -74.3, 0, 1.8, 0.36, '#d8d2c0', '#15161a');
      K.barrelFire(5.6, -70.6); G.addLamp(5.6, 1.2, -70.6, 0xff8a2a, 1.1, 6.5, 0.5);
    }
  };

  /* ================= THE LONG NIGHT CHAPEL: the vestry on the ground floor (y 6), the nave beyond a grille, the crypt below ================= */
  W.AREAS.chapel = {
    name: 'THE LONG NIGHT CHAPEL', limits: [-10.5, -30.5, 20.5, 0.5],
    spawns: { vestry: [15.4, 6, -2.4, -PI / 2], crypt: [10, 0, -8, PI] },
    exits: [{ to: 'market', at: 'bell', box: [19.45, -3.9, 20.1, -2.1], y: 5, label: 'BELL LANE' }],
    underRoof: () => true,
    surface: (x, y) => y > 5 ? 'wood' : 'conc',
    build(K) {
      const { B, D, cyl, sign, solid, ramp, rails, slabWithHoles, door } = K;
      const BR = 0x4e4440, WOOD = 0x3a2a1c;
      // the crypt: floor, walls, piers, three rows of crates
      D('concrete', 5, -0.25, -15, 32, 0.5, 32, 0x34322f, { outline: 0 });
      B('brick', -10.8, -31, 20.8, -30, 0, 15, BR, { outline: 0 }); B('brick', -10.8, 0, 20.8, 1, 0, 15, BR, { outline: 0 });
      B('brick', -10.8, -30, -10, 0, 0, 15, BR, { outline: 0 }); B('brick', 20, -30, 20.8, 0, 0, 15, BR, { outline: 0 });
      // iron columns rather than brick piers: something to hide behind that the camera can see past in a low room
      [[-3, -9], [7, -9], [-3, -1.6]].forEach(p => { B('metal', p[0] - 0.16, p[1] - 0.16, p[0] + 0.16, p[1] + 0.16, 0, 5.6, 0x262a30, { outline: 0, s: { cam: false } }); D('metal', p[0], 5.35, p[1], 0.6, 0.3, 0.6, 0x1e2126, { outline: 0 }); D('metal', p[0], 0.12, p[1], 0.5, 0.24, 0.5, 0x1e2126, { outline: 0 }); });
      slabWithHoles('wood', -10, -30, 20, 0, 5.6, 6, 0x3a2c20, [[15, -13, 18, -4]], []);
      for (let z = -28; z < 0; z += 4) D('wood', 5, 5.45, z, 30, 0.3, 0.3, 0x24180f, { outline: 0 });
      const CR = [0xa58050, 0x93703f, 0xb48a58];
      [-18.5, -22.5, -26.5].forEach((z, r) => {
        B('crate', -8.6, z - 0.5, 11.1, z + 0.5, 0, 1.0, 0xa58050, { vis: false });
        for (let i = 0; i < 20; i++) {
          const x = -8.1 + i * 0.97, c = CR[(i + r) % 3];
          D('crate', x, 0.48, z, 0.92, 0.96, 0.92, c, { ry: ((i * 7 + r) % 5 - 2) * 0.02, outline: 0 });
          [-0.22, 0, 0.22].forEach(o => D('flat', x + o, 0.965, z + 0.1, 0.07, 0.01, 0.07, 0x0a0a0c, { outline: 0 }));
          [-0.22, 0, 0.22].forEach(o => D('flat', x + o, 0.62, z + 0.465, 0.07, 0.07, 0.01, 0x0a0a0c, { outline: 0 }));
        }
      });
      // the shipping order on a post, the tin box on a trestle, the coal chute
      B('wood', 3.8, -15.9, 4.2, -15.5, 0, 5.6, 0x2a2018, { outline: 0 }); D('flat', 4, 1.65, -15.47, 0.42, 0.56, 0.02, 0xd8d2c0, { outline: 0 });
      B('wood', -8.4, -3.4, -5.8, -1.8, 0, 0.82, WOOD, { outline: 0 }); D('metal', -7.1, 0.92, -2.6, 0.55, 0.18, 0.38, 0x5a5e66, {});
      D('metal', -9.4, 2.4, -28.4, 0.9, 5.2, 1.6, 0x262a30, { rz: -0.42 }); D('flat', -8.2, 0.25, -28.4, 1.8, 0.5, 1.8, 0x0c0c0e, { outline: 0 });
      [[-4, 4.9, -6], [9, 4.9, -9], [3, 4.9, -21], [-6, 4.9, -27], [13, 4.9, -1.5], [-8, 4.9, -14], [12, 4.9, -24]].forEach(p => bulb(K, p[0], p[1], p[2], 0xffd9a0, 1.7, 11, 0.5));
      // the stairs up to the vestry, railed, with a gate at the top
      ramp('wood', 15, -13, 18, -4, 0, 0, 6, 'z', 0x3a2c20, { steps: true }); rails(15, -13, 18, -4, 0, 6, 'z');
      solid(14.85, -13, 15.05, -4.4, 6, 7.2, { cam: false }); solid(17.95, -13, 18.15, -4.4, 6, 7.2, { cam: false }); solid(15, -13.15, 18, -12.95, 6, 7.2, { cam: false });
      [[15, 'z'], [18, 'z']].forEach(r => D('metal', r[0], 7.05, -8.7, 0.06, 0.06, 8.6, 0x23262c, { outline: 0 })); D('metal', 16.5, 7.05, -13.05, 3, 0.06, 0.06, 0x23262c, { outline: 0 });
      const gateMat = G.toon({ color: 0x2a2d33 });
      door('cryptgate', new THREE.BoxGeometry(3, 2.3, 0.08), gateMat, 16.5, 7.15, -4.1, solid(15, -4.3, 18, -3.9, 6, 8.3), new THREE.Vector3(0, 2.6, 0));
      for (let x = 15.2; x < 18; x += 0.3) D('metal', x, 7.15, -4.06, 0.04, 2.2, 0.04, 0x15151f, { outline: 0 });

      // the vestry: walls, a grille into the nave, a desk with a lamp, robes, a shelf of hats, the door to Bell Lane
      B('brick', 9.8, -14, 10.2, -9, 6, 10.6, BR, { outline: 0 }); B('brick', 9.8, -5, 10.2, 0, 6, 10.6, BR, { outline: 0 });
      B('brick', 9.8, -9, 10.2, -5, 6, 7, BR, { outline: 0 }); B('brick', 9.8, -9, 10.2, -5, 9.2, 10.6, BR, { outline: 0 });
      solid(9.8, -9, 10.2, -5, 7, 9.2, { cam: false }); for (let z = -8.8; z < -5; z += 0.32) D('metal', 10, 8.1, z, 0.06, 2.2, 0.06, 0x15151f, { outline: 0 });
      for (let y = 7.4; y < 9.2; y += 0.6) D('metal', 10, y, -7, 0.05, 0.05, 4, 0x15151f, { outline: 0 });
      B('brick', 10, -14.4, 20, -14, 6, 10.6, BR, { outline: 0 }); B('wood', 10, -14.4, 20, 0, 10.6, 11, 0x2a2018, { outline: 0 });
      D('wood', 19.92, 7.35, -3, 0.08, 2.7, 1.7, 0x24180f, { outline: 0 }); D('glow', 19.9, 8.2, -3, 0.03, 0.28, 0.4, 0xffb070, { outline: 0 });
      B('wood', 11.2, -3.2, 13.8, -1.2, 6, 6.82, 0x2e1e12, { outline: 0 }); B('wood', 11.4, -0.9, 12.2, -0.3, 6, 6.5, 0x24180f, { outline: 0 });
      cyl('metal', 12.0, 7.0, -2.6, 0.08, 0.12, 0.35, 0x3a4a3a, { seg: 8 }); D('glow', 12.0, 7.3, -2.6, 0.32, 0.12, 0.32, 0xffe0a0, { outline: 0 });
      D('flat', 12.9, 6.86, -2.0, 0.6, 0.04, 0.4, 0xd8d2c0, { ry: 0.2, outline: 0 }); D('flat', 12.6, 6.9, -2.5, 0.42, 0.12, 0.3, 0x7a5a2c, { outline: 0 });
      G.addLamp(12.1, 7.5, -2.4, 0xffd59a, 1.3, 8);
      B('wood', 10.6, -13.9, 14.4, -13.0, 6, 8.6, 0x24180f, { outline: 0 }); for (let i = 0; i < 6; i++) D('flat', 11.0 + i * 0.6, 7.5, -12.9, 0.5, 1.9, 0.06, 0x3a3a42, { outline: 0 });
      D('wood', 19.6, 7.7, -10, 0.6, 0.06, 4.2, 0x24180f, { outline: 0 }); D('wood', 19.6, 8.5, -10, 0.6, 0.06, 4.2, 0x24180f, { outline: 0 });
      for (let i = 0; i < 9; i++) { const z = -11.8 + (i % 5) * 0.85, y = i < 5 ? 7.73 : 8.53; cyl('flat', 19.55, y + 0.05, z, 0.24, 0.24, 0.03, [0x2a2a30, 0x3a3226, 0x1e2228][i % 3], { seg: 12, outline: 0 }); cyl('flat', 19.55, y + 0.17, z, 0.13, 0.15, 0.2, [0x2a2a30, 0x3a3226, 0x1e2228][i % 3], { seg: 12, outline: 0 }); }
      sign('HATS ARE KEPT', 19.88, 9.05, -10, -PI / 2, 1.6, 0.32, '#d8d2c0', '#15161a');
      D('wood', 19.85, 8.3, -6.4, 0.1, 1.8, 0.5, 0x2e1e12, { outline: 0 }); cyl('flat', 19.78, 8.6, -6.4, 0.18, 0.18, 0.03, 0xd8d2c0, { rz: PI / 2, seg: 16, outline: 0 });
      G.addLamp(16, 9.6, -9, 0xffd9a0, 0.6, 9);

      // the nave, seen through the grille: pews of the faithful, a pulpit, the rose window from inside
      for (let z = -4; z > -28; z -= 2.6) { D('wood', -5.2, 6.45, z, 8.4, 0.9, 0.5, 0x24180f, { outline: 0 }); D('wood', 4.6, 6.45, z, 9.2, 0.9, 0.5, 0x24180f, { outline: 0 }); }
      B('wood', 4.2, -15.6, 7.4, -13.4, 6, 7.4, 0x2e1e12, { outline: 0, s: { cam: false } }); D('wood', 5.8, 7.9, -14.5, 1.0, 0.1, 0.8, 0x2e1e12, { rz: 0.2, outline: 0 });
      cyl('flat', 0, 11.4, -0.12, 2.6, 2.6, 0.1, 0x101114, { rx: PI / 2, seg: 28, outline: 0 }); cyl('glow', 0, 11.4, -0.18, 2.3, 2.3, 0.1, 0x7a1810, { rx: PI / 2, seg: 28, outline: 0 });
      [[-8, -10], [-8, -20], [8, -24]].forEach(p => { cyl('flat', p[0], 7.0, p[1], 0.12, 0.16, 2, 0xd8d2c0, { seg: 8 }); D('glow', p[0], 8.1, p[1], 0.08, 0.22, 0.08, 0xffd080, { outline: 0 }); });
      G.addLamp(5.8, 9, -14.5, 0xffc070, 1.1, 10); G.addLamp(-4, 12, -10, 0xffd9a0, 0.8, 14); G.addLamp(-4, 12, -22, 0xffd9a0, 0.7, 14); G.addLamp(0, 10, -2, 0xff3324, 0.4, 10);
      B('wood', -10, -30, 9.8, 0, 15, 15.4, 0x1e1610, { outline: 0 });
    }
  };
  /* ================= THE OWL DINER: a counter, stools, three booths, coffee that has been on since six ================= */
  /* ---------- Monday: the Rise, a hill the city does not have ----------
     It climbs where the map says flat: a courtyard, then three lanes in switchbacks, each landing higher than the last,
     iron railings over a drop with the city's lights a long way down, and at the top a house with its lights on.
     Lane 1 runs north, up to the first landing (3.2 m); lane 2 east, to the second (6.4 m), where an iron gate shuts
     the way on; lane 3 back west, to the garden and the house (9.6 m). The fog is thick at the bottom and thins. */
  W.AREAS.hill = {
    name: 'THE RISE', limits: [-15, -33, 39, 35],
    spawns: { stair: [0, 0, 30.5, PI], landB: [32, 6.4, 2, PI], top: [0, 9.6, -9, PI], door: [-3, 9.6, -16.8, 0] },
    exits: [{ to: 'canal', at: 'rise', box: [-1.6, 33.4, 1.6, 34.4], label: 'CANAL STREET' }, { to: 'house', at: 'hall', box: [-3.8, -19.0, -2.2, -18.1], y: 9.6, label: 'THE HOUSE', when: () => SC.flags && SC.flags.m_door }],
    dry: () => true, underRoof: () => false, surface: () => 'conc',
    build(K) {
      const { B, D, cyl, building, sign, solid, ramp } = K, STONE = 0x6e695f, PALE = 0x8a8478, IRON = 0x1f2228, HOUSE = 0x4a4252, BASE = 0x3a3440;
      // the ground under everything, and the city's lights a long way down off the east and west edges
      D('concrete', 11.1, -0.3, 1, 52.2, 0.6, 70, 0x2a2826, { outline: 0 });   // only under the Rise itself: past the railings, nothing for a long way down
      const lights = G.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); const rnd = SC.seeded(404);
        for (let i = 0; i < 1400; i++) { const x = rnd() * w, y = rnd() * h, r = rnd() < 0.08 ? 2.2 : 1.1, warm = rnd() < 0.8; g.fillStyle = warm ? 'rgba(255,' + (170 + (rnd() * 60 | 0)) + ',90,' + (0.35 + rnd() * 0.6) + ')' : 'rgba(170,200,255,' + (0.3 + rnd() * 0.5) + ')'; g.fillRect(x, y, r, r); }
        g.strokeStyle = 'rgba(255,190,110,0.18)'; for (let i = 0; i < 26; i++) { g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + (rnd() - 0.5) * 140); g.stroke(); } }, true);
      [[95, 0, 110, 150], [-75, 0, 110, 150]].forEach(c => { const m = new THREE.Mesh(new THREE.PlaneGeometry(c[2], c[3]), new THREE.MeshBasicMaterial({ map: lights, fog: false })); m.rotation.x = -PI / 2; m.position.set(c[0], -22, c[1]); G.scene.add(m); });
      // a gas lamp on a post, at whatever height the ground is there
      const gas = (x, y, z) => { solid(x - 0.14, z - 0.14, x + 0.14, z + 0.14, y, y + 3.2, { cam: false }); cyl('metal', x, y + 1.6, z, 0.06, 0.09, 3.2, IRON, { outline: 0.02 });
        D('flat', x, y + 3.25, z, 0.42, 0.06, 0.42, IRON, { outline: 0.02 }); D('glow', x, y + 3.05, z, 0.3, 0.36, 0.3, 0xffd9a0, { outline: 0 }); G.addLamp(x, y + 2.9, z, 0xffcf90, 1.15, 9); };
      const railX = (x0, x1, z, y) => { solid(x0, z - 0.1, x1, z + 0.1, y - 0.5, y + 1.15, { cam: false }); D('metal', (x0 + x1) / 2, y + 1.1, z, x1 - x0, 0.07, 0.07, IRON, { outline: 0 }); for (let x = x0; x <= x1 + 0.01; x += 0.5) D('metal', x, y + 0.55, z, 0.04, 1.1, 0.04, IRON, { outline: 0 }); };
      const railZ = (z0, z1, x, y) => { solid(x - 0.1, z0, x + 0.1, z1, y - 0.5, y + 1.15, { cam: false }); D('metal', x, y + 1.1, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, IRON, { outline: 0 }); for (let z = z0; z <= z1 + 0.01; z += 0.5) D('metal', x, y + 0.55, z, 0.04, 1.1, 0.04, IRON, { outline: 0 }); };
      const house = (x0, z0, x1, z1, y, h, face) => { solid(x0, z0, x1, z1, 0, y + h); B('brick', x0, z0, x1, z1, 0, y + h, BASE, { outline: 0.08, col: false }); B('roof', x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3, y + h, y + h + 0.3, 0x2a2630, { outline: 0, col: false });
        // windows on the face toward the lane: most dark, a few lit
        const rnd = SC.seeded(Math.round(x0 * 13 + z0 * 7));
        for (const f of face) { const along = f === 'n' || f === 's', a0 = along ? x0 : z0, a1 = along ? x1 : z1, fz = f === 's' ? z1 + 0.02 : f === 'n' ? z0 - 0.02 : 0, fx = f === 'e' ? x1 + 0.02 : f === 'w' ? x0 - 0.02 : 0;
          for (let u = a0 + 1.2; u < a1 - 0.8; u += 2.4) for (let yy = Math.max(y, 0) + 1.6; yy < y + h - 1; yy += 2.8) { const lit = rnd() < 0.22;
            // a lit window has a curtain half across it, and a sill under it
            if (along) { D(lit ? 'glow' : 'flat', u, yy, fz, 1.0, 1.4, 0.04, lit ? 0xffcf90 : 0x14161c, { outline: 0 }); D('flat', u, yy - 0.76, fz + (f === 's' ? 0.05 : -0.05), 1.2, 0.08, 0.12, 0x2a2630, { outline: 0 }); if (lit) D('flat', u - 0.28, yy, fz + (f === 's' ? 0.01 : -0.01), 0.42, 1.4, 0.02, 0x5a3a30, { outline: 0 }); }
            else { D(lit ? 'glow' : 'flat', fx, yy, u, 0.04, 1.4, 1.0, lit ? 0xffcf90 : 0x14161c, { outline: 0 }); D('flat', fx + (f === 'e' ? 0.05 : -0.05), yy - 0.76, u, 0.12, 0.08, 1.2, 0x2a2630, { outline: 0 }); if (lit) D('flat', fx + (f === 'e' ? 0.01 : -0.01), yy, u - 0.28, 0.02, 1.4, 0.42, 0x5a3a30, { outline: 0 }); } } } };
      // a front door on a lane: a dark door, a lit fanlight over it, a number
      const door = (x, y, z, f) => { const ax = f === 'e' || f === 'w', o = f === 's' || f === 'e' ? 0.04 : -0.04;
        if (ax) { D('wood', x + o, y + 1.1, z, 0.06, 2.2, 1.0, 0x2a1810, { outline: 0.02 }); D('glow', x + o, y + 2.42, z, 0.04, 0.26, 0.8, 0xffd9a0, { outline: 0 }); D('metal', x + o * 1.6, y + 1.1, z + 0.32, 0.04, 0.06, 0.06, 0x8a7a4a, { outline: 0 }); }
        else { D('wood', x, y + 1.1, z + o, 1.0, 2.2, 0.06, 0x2a1810, { outline: 0.02 }); D('glow', x, y + 2.42, z + o, 0.8, 0.26, 0.04, 0xffd9a0, { outline: 0 }); D('metal', x + 0.32, y + 1.1, z + o * 1.6, 0.06, 0.06, 0.04, 0x8a7a4a, { outline: 0 }); } };
      const lane1 = z => 3.2 * (24 - z) / 16, lane2 = x => 3.2 + (x - 9) / 18 * 3.2, lane3 = x => 9.6 - (x - 7) / 20 * 3.2;
      // the courtyard at the bottom, and the arch you came up through
      D('flat', 0, 0.01, 29, 14, 0.02, 10, 0x4a4640, { outline: 0 });
      house(-16, 24, -7, 35, 0, 9, 'e'); house(7, 24, 16, 35, 0, 9, 'w'); solid(-7, 34.4, 7, 35, 0, 6);
      B('brick', -7, 34.4, -1.7, 35, 0, 6, PALE, { outline: 0.06, col: false }); B('brick', 1.7, 34.4, 7, 35, 0, 6, PALE, { outline: 0.06, col: false }); B('brick', -1.7, 34.4, 1.7, 35, 3.4, 6, PALE, { outline: 0.06, col: false });
      D('flat', 0, 1.7, 34.75, 3.4, 3.4, 0.05, 0x0a0b0e, { outline: 0 });
      sign('THE RISE', 0, 4.4, 34.35, PI, 3.2, 0.6, '#e8e2d0', '#15161a');
      gas(-5.5, 0, 26); gas(5.5, 0, 31);
      // lane 1, north, up to the first landing
      ramp('concrete', -3, 8, 3, 24, 0, 3.2, 0, 'z', STONE, { steps: true });
      house(-16, 2, -3, 24, 0, 11, 'e'); house(3, 8, 30, 24, 0, 10, 'ws');
      // the first landing, and lane 2, east, up to the second
      B('concrete', -3, 2, 9, 8, 0, 3.2, STONE, { outline: 0.05 }); gas(-1.8, 3.2, 3.2);
      // the lanes, lived in: lamps up each one, front doors with their fanlights lit, a bench on the first landing
      gas(2.55, lane1(15.5), 15.5); gas(18, lane2(18), 7.55); gas(17, lane3(17), -6.45);
      door(-3, lane1(18.5), 18.5, 'e'); door(3, lane1(12.5), 12.5, 'w'); door(14, lane2(14), 8, 'n'); door(23, lane2(23), 8, 'n'); door(12, lane2(12), 2, 's'); door(21, lane3(21), -6, 'n'); door(11, lane3(11), -6, 'n');
      { const bx = 6.2, bz = 7.3, by = 3.2; D('wood', bx, by + 0.46, bz, 1.9, 0.07, 0.48, 0x4a3020, { outline: 0.02 }); D('wood', bx, by + 0.82, bz + 0.22, 1.9, 0.42, 0.06, 0x4a3020, { outline: 0.02 });
        [-0.8, 0.8].forEach(o => D('metal', bx + o, by + 0.23, bz, 0.06, 0.46, 0.44, IRON, { outline: 0 })); solid(bx - 0.95, bz - 0.25, bx + 0.95, bz + 0.3, by, by + 0.5, { cam: false }); }
      ramp('concrete', 9, 2, 27, 8, 0, 3.2, 6.4, 'x', STONE, { steps: true });
      // the block between lanes 2 and 3, and the houses that face both
      house(7, -6, 27, 2, 0, 13, 'sn');
      // west of that, the houses stop at the top's height: their roofs are the front of the summit, fenced at the edge
      B('brick', -15, -6, 7, 2, 0, 9.6, BASE, { outline: 0.08 }); D('flat', -4, 9.61, -2, 22, 0.02, 8, 0x5a564e, { outline: 0 });
      { const rnd = SC.seeded(77); for (let x = -13.8; x < 6; x += 2.4) for (let yy = 4.8; yy < 9; yy += 2.8) { const lit = rnd() < 0.25; D(lit ? 'glow' : 'flat', x, yy, 2.02, 1.0, 1.4, 0.04, lit ? 0xffcf90 : 0x14161c, { outline: 0 }); } }
      railX(-15, 7, 1.8, 9.6);
      // the second landing: a railing over the drop, the gate on to lane 3
      B('concrete', 27, -12, 37, 8, 0, 6.4, STONE, { outline: 0.05 }); railZ(-12, 8, 37, 6.4); railX(27, 37, 8, 6.4); railX(27.5, 37, -12, 6.4); gas(35.8, 6.4, 6.6); gas(35.8, 6.4, -10.6);
      const gsol = solid(27.1, -12, 27.5, -6, 6.4, 9.2), gate = new THREE.Group(); gate.position.set(27.3, 6.4, -9);
      for (let k = -2.8; k <= 2.8; k += 0.35) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.6, 0.05), G.mats ? G.mats.metal || new THREE.MeshLambertMaterial({ color: IRON }) : new THREE.MeshLambertMaterial({ color: IRON })); m.position.set(0, 1.3, k); gate.add(m); }
      [0.15, 1.35, 2.55].forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 5.9), new THREE.MeshLambertMaterial({ color: IRON })); m.position.set(0, y, 0); gate.add(m); });
      gate.children.forEach(m => { m.material = new THREE.MeshLambertMaterial({ color: IRON }); }); G.scene.add(gate);
      W.hillGate = { sol: gsol, g: gate, k: 0, open: false };
      W.dyn.push((t, dt) => { const H = W.hillGate; if (!H || !H.open || H.k >= 1) return; H.k = Math.min(1, H.k + (dt || 0.016) * 0.8); H.g.rotation.y = -SC.smooth(H.k) * 1.5; H.g.position.z = -9 - SC.smooth(H.k) * 2.2; H.g.position.x = 27.3 - SC.smooth(H.k) * 1.6; });
      // lane 3, west, up to the top
      ramp('concrete', 7, -12, 27, -6, 0, 9.6, 6.4, 'x', STONE, { steps: true }); ramp('concrete', 7, -12.35, 27, -12.0, 0, 10.6, 7.4, 'x', STONE); solid(7, -12.6, 27, -12.35, 0, 12, { cam: false });   // a parapet that climbs with the lane
      // the top: a garden behind an iron fence, and the house
      B('concrete', -15, -33, 7, -6, 0, 9.6, PALE, { outline: 0.05 }); railZ(-33, 1.8, -15, 9.6); solid(-15, -33.6, 7.4, -33, 0, 14); solid(7, -33, 7.6, -12.35, 0, 13); B('brick', 7, -33, 7.4, -12.35, 9.6, 11.2, PALE, { outline: 0.05, col: false }); gas(4.8, 9.6, -7.4); gas(-12.8, 9.6, -8);
      D('flat', -4, 9.61, -24, 21, 0.02, 17, 0x3a4436, { outline: 0 });
      railX(-15, -4.2, -15.5, 9.6); railX(-1.8, 7, -15.5, 9.6);
      [-4.2, -1.8].forEach(x => { cyl('metal', x, 9.6 + 1.3, -15.5, 0.09, 0.09, 2.6, IRON, { outline: 0.02 }); D('glow', x, 9.6 + 2.7, -15.5, 0.18, 0.18, 0.18, 0xffd9a0, { outline: 0 }); });
      solid(-12, -32, 6, -19, 9.6, 20); B('brick', -12, -32, 6, -19, 9.6, 19, HOUSE, { outline: 0.1, col: false }); B('roof', -12.6, -32.6, 6.6, -18.4, 19, 19.5, 0x23202a, { outline: 0, col: false });
      for (let x = -10.5; x < 5; x += 2.6) [11.8, 15.4].forEach((y, r) => { const lit = (x > -6 && x < 0) || (r === 1 && x > 2); D(lit ? 'glow' : 'flat', x, y, -18.97, 1.1, 1.6, 0.04, lit ? 0xffd9a0 : 0x101218, { outline: 0 }); if (lit) D('flat', x, y, -18.94, 0.06, 1.6, 0.03, 0x3a3020, { outline: 0 }); });
      D('wood', -3, 9.6 + 1.25, -18.95, 1.4, 2.5, 0.08, 0x2a1810, { outline: 0.03 }); D('glow', -3, 9.6 + 2.75, -18.9, 0.5, 0.18, 0.05, 0xffd9a0, { outline: 0 });
      G.addLamp(-3, 9.6 + 2.4, -17.6, 0xffd9a0, 1.1, 7); B('concrete', -4.6, -18.95, -1.4, -17.8, 9.6, 9.9, PALE, { outline: 0.03 });
      // the fog: thick at the bottom, thinning as you climb
      W.dyn.push(() => { if (W.areaId !== 'hill' || !SC.player) return; const y = SC.player.pos.y; G.scene.fog.density = SC.lerp(0.036, 0.012, SC.clamp(y / 9.6, 0, 1)); });
    }
  };
  /* ---------- Monday: inside the house at the top of the Rise ----------
     A tall hall with a clock that stopped at a quarter to twelve, a stair up through it, and at the top, open to the hall
     over a gallery rail, the study: walls of ledgers, a great desk, a window full of the city. */
  W.AREAS.house = {
    name: 'THE HOUSE ON THE RISE', limits: [-8, -20.6, 8, 9.8],
    spawns: { hall: [0, 0, 6.4, PI], study: [0, 3.6, -11.6, PI] },
    exits: [{ to: 'hill', at: 'door', box: [-1.2, 9.6, 1.2, 10.2], label: 'THE RISE' }],
    underRoof: () => true, dry: () => true, surface: () => 'wood',
    build(K) {
      const { B, D, cyl, solid, ramp } = K, WALL = 0x6a5a56, DARK = 0x1a1418, WOOD = 0x4a2e1e, PAPER = 0xe8dcc0;
      // floor, walls, ceiling: a box the camera stays inside
      D('wood', 0, -0.05, -5.4, 16.8, 0.1, 31.2, 0x4a3424, { outline: 0 });
      B('brick', -8.6, -21.4, -8, 10.6, 0, 9, WALL, { outline: 0 }); B('brick', 8, -21.4, 8.6, 10.6, 0, 9, WALL, { outline: 0 });
      B('brick', -8.6, -21.4, 8.6, -20.8, 0, 9, WALL, { outline: 0 }); B('brick', -8.6, 10, -1.2, 10.6, 0, 9, WALL, { outline: 0 }); B('brick', 1.2, 10, 8.6, 10.6, 0, 9, WALL, { outline: 0 });
      B('brick', -1.2, 10, 1.2, 10.6, 2.8, 9, WALL, { outline: 0 }); D('wood', 0, 1.4, 10.3, 2.3, 2.8, 0.12, 0x2a1810, { outline: 0.03 }); solid(-1.2, 10.1, 1.2, 10.6, 0, 2.8);   // the front door, shut behind him
      B('flat', -8.6, -21.4, 8.6, 10.6, 8.6, 8.9, 0x15121a, { outline: 0 });
      // the hall: a runner on the boards, portraits gone dark, the clock that stopped
      D('flat', 0, 0.012, 3, 2.6, 0.02, 13, 0x5a1e22, { outline: 0 });
      B('wood', -7.9, 3.2, -7.1, 4.4, 0, 2.6, WOOD, { outline: 0.04 }); cyl('glow', -7.08, 2.05, 3.8, 0.34, 0.34, 0.04, PAPER, { seg: 20, rz: PI / 2 });
      D('flat', -7.05, 2.12, 3.8, 0.02, 0.26, 0.03, 0x15121a, { outline: 0, rx: 0.2 }); D('flat', -7.05, 1.98, 3.86, 0.02, 0.03, 0.2, 0x15121a, { outline: 0 });
      [[-7.96, 3.4, -0.5], [7.96, 3.4, 1], [7.96, 3.4, 6], [-7.96, 3.4, 7.4]].forEach((f, i) => { const o = f[0] < 0 ? 0.04 : -0.04;
        D('wood', f[0], f[1], f[2], 0.06, 1.7, 1.3, 0x6a5020, { outline: 0.03 }); D('flat', f[0] + o, f[1], f[2], 0.04, 1.5, 1.1, 0x241a14, { outline: 0 });
        // a face in each, gone dark with the varnish: just the pale of it, and the collar
        D('flat', f[0] + o * 1.5, f[1] + 0.18, f[2], 0.02, 0.42, 0.32, [0x5a4a3c, 0x4a4038, 0x5a4840, 0x4a3c34][i], { outline: 0 }); D('flat', f[0] + o * 1.5, f[1] - 0.3, f[2], 0.02, 0.3, 0.6, 0x15121a, { outline: 0 }); });
      // the hall table, with lilies; she said it smelled of lilies and ink
      B('wood', 6.9, 3.0, 7.9, 4.6, 0, 0.9, WOOD, { outline: 0.04 }); cyl('flat', 7.4, 1.15, 3.8, 0.12, 0.09, 0.5, 0x2a3a40, { seg: 10, outline: 0.02 });
      for (let k = 0; k < 5; k++) { const a = k * 1.26; cyl('flat', 7.4 + Math.sin(a) * 0.12, 1.55, 3.8 + Math.cos(a) * 0.12, 0.015, 0.015, 0.5, 0x3a5a30, { seg: 4, outline: 0 }); D('glow', 7.4 + Math.sin(a) * 0.2, 1.85, 3.8 + Math.cos(a) * 0.2, 0.16, 0.12, 0.16, 0xf2eee0, { outline: 0 }); }
      D('flat', 7.3, 0.93, 4.3, 0.3, 0.05, 0.22, PAPER, { outline: 0.01 });
      // a coat stand by the door with somebody's hat still on it, and the umbrella stand
      cyl('wood', -6.8, 0.95, 8.9, 0.05, 0.06, 1.9, WOOD, { seg: 6, outline: 0.02 }); [0, 1.57, 3.14, 4.71].forEach(a => D('wood', -6.8 + Math.sin(a) * 0.2, 1.8, 8.9 + Math.cos(a) * 0.2, 0.04, 0.04, 0.3, WOOD, { outline: 0, rx: 0.6 }));
      cyl('flat', -6.8, 1.98, 8.9, 0.2, 0.22, 0.14, 0x2a2a30, { seg: 12, outline: 0.02 }); cyl('flat', -6.8, 1.92, 8.9, 0.3, 0.3, 0.02, 0x2a2a30, { seg: 12, outline: 0 }); solid(-7.05, 8.65, -6.55, 9.15, 0, 1.9, { cam: false });
      cyl('metal', -7.3, 0.35, 7.8, 0.16, 0.16, 0.7, 0x3a3a40, { seg: 10, outline: 0.02 }); [-0.06, 0.06].forEach(o => cyl('flat', -7.3 + o, 0.85, 7.8, 0.02, 0.02, 0.6, 0x15121a, { seg: 4, outline: 0, rz: o * 2 }));
      // ledgers, stacked on the floor at the foot of the stair, waiting to go up
      [[-3.0, -1.4, 5], [3.1, -1.6, 4], [-3.3, -0.6, 3]].forEach((q, i) => { for (let k = 0; k < q[2]; k++) D('flat', q[0] + (k % 2 ? 0.04 : -0.03), 0.07 + k * 0.13, q[1] + (k % 3) * 0.02, 0.62, 0.12, 0.44, ['#3a1e1a', '#1e2a22', '#2a2230', '#4a3a24'].map(c => parseInt(c.slice(1), 16))[(k + i) % 4], { outline: 0.01, ry: (k % 2 ? 0.08 : -0.05) }); });
      cyl('metal', 0, 7.4, 3, 0.02, 0.02, 2.4, 0x23262c, { seg: 4, outline: 0 }); cyl('glow', 0, 6.1, 3, 0.6, 0.3, 0.4, 0xffd9a0, { seg: 10 }); G.addLamp(0, 5.6, 3, 0xffcf90, 1.5, 15);
      // sconces down both walls of the hall
      [[-7.9, 0.5], [-7.9, 7.5], [7.9, 0.5], [7.9, 7.5], [-7.9, -6], [7.9, -6]].forEach(q => { D('glow', q[0] + (q[0] < 0 ? 0.08 : -0.08), 2.6, q[1], 0.1, 0.3, 0.2, 0xffd9a0, { outline: 0 }); G.addLamp(q[0] + (q[0] < 0 ? 0.8 : -0.8), 2.6, q[1], 0xffcf90, 0.8, 7); });
      // the stair, up through the hall to the study, with a rail that climbs beside it
      ramp('wood', -2, -10, 2, -2, 0, 3.6, 0, 'z', 0x4a3020, { steps: true });
      ramp('wood', -2.3, -10, -2, -2, 0, 4.6, 1.0, 'z', WOOD); ramp('wood', 2, -10, 2.3, -2, 0, 4.6, 1.0, 'z', WOOD);
      // the study: the floor above the back of the hall, open to it over a gallery rail
      B('wood', -8, -20.8, 8, -10, 0, 3.6, 0x2a1c14, { outline: 0.05 }); D('flat', 0, 3.612, -15.4, 15.8, 0.02, 10.6, 0x3a2a20, { outline: 0 });
      [[-8, -2.3], [2.3, 8]].forEach(r => { solid(r[0], -10.12, r[1], -9.9, 3.6, 4.75, { cam: false }); D('wood', (r[0] + r[1]) / 2, 4.7, -10, r[1] - r[0], 0.08, 0.12, WOOD, { outline: 0 }); for (let x = r[0] + 0.2; x < r[1]; x += 0.45) D('wood', x, 4.15, -10, 0.05, 1.1, 0.05, WOOD, { outline: 0 }); });
      // walls of ledgers, floor to ceiling, east and west
      const spines = G.canvasTex(512, 256, (g, w, h) => { const rnd = SC.seeded(1729); g.fillStyle = '#120e0c'; g.fillRect(0, 0, w, h);
        for (let row = 0; row < 4; row++) { let x = 0; while (x < w) { const bw = 8 + rnd() * 14, c = ['#3a1e1a', '#1e2a22', '#2a2230', '#4a3a24', '#1a1a20'][Math.floor(rnd() * 5)]; g.fillStyle = c; g.fillRect(x, row * 64 + 6, bw - 1, 54); g.fillStyle = 'rgba(220,190,120,0.5)'; g.fillRect(x + 2, row * 64 + 14, bw - 5, 2); g.fillRect(x + 2, row * 64 + 46, bw - 5, 2); x += bw; } } }, true);
      [[-7.95, PI / 2], [7.95, -PI / 2]].forEach(q => { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.8), new THREE.MeshLambertMaterial({ map: spines })); m.rotation.y = q[1]; m.position.set(q[0], 6.1, -15.4); G.scene.add(m); });
      // the window, full of the city, and the desk in front of it
      const city = G.canvasTex(512, 256, (g, w, h) => { const rnd = SC.seeded(88); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a0c14'); gr.addColorStop(1, '#1a1622'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 700; i++) { const y = h * 0.45 + rnd() * h * 0.55; g.fillStyle = 'rgba(255,' + (170 + (rnd() * 60 | 0)) + ',90,' + (0.3 + rnd() * 0.6) + ')'; g.fillRect(rnd() * w, y, 1.6, 1.6); } }, true);
      { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.8), new THREE.MeshBasicMaterial({ map: city })); m.position.set(0, 6.0, -20.75); G.scene.add(m);
        for (let k = -1; k <= 1; k++) D('wood', k * 2, 6.0, -20.7, 0.1, 3.9, 0.08, WOOD, { outline: 0 }); D('wood', 0, 6.0, -20.7, 6.1, 0.1, 0.08, WOOD, { outline: 0 }); D('wood', 0, 8.0, -20.7, 6.4, 0.2, 0.12, WOOD, { outline: 0 }); D('wood', 0, 4.0, -20.7, 6.4, 0.2, 0.12, WOOD, { outline: 0 }); }
      B('wood', -1.8, -17.6, 1.8, -16.3, 3.6, 4.42, 0x2a1810, { outline: 0.04 }); D('flat', 0, 4.43, -16.95, 3.7, 0.03, 1.4, 0x1a2a1e, { outline: 0 });
      D('flat', 0.1, 4.47, -16.8, 1.1, 0.06, 0.75, PAPER, { outline: 0.01 }); D('flat', -0.42, 4.5, -16.8, 0.05, 0.03, 0.75, 0x5a1e22, { outline: 0 });
      cyl('metal', 1.3, 4.7, -17.1, 0.05, 0.08, 0.5, 0x8a7a4a, { seg: 8, outline: 0 }); cyl('glow', 1.3, 5.02, -17.1, 0.18, 0.24, 0.2, 0x7aa088, { seg: 10 }); G.addLamp(1.1, 4.9, -16.6, 0xffd9a0, 1.1, 6);
      B('wood', -0.5, -19.7, 0.5, -19.0, 3.6, 5.3, 0x3a1e1a, { outline: 0.03 }); B('wood', -0.5, -15.3, 0.5, -14.6, 3.6, 4.1, 0x3a1e1a, { outline: 0.03 });
      G.addLamp(-5.5, 7, -15, 0xffcf90, 0.9, 11); G.addLamp(5.5, 7, -15, 0xffcf90, 0.9, 11);
    }
  };
  W.AREAS.diner = {
    name: 'THE OWL DINER', limits: [-8.6, -4.6, 8.6, 4.6],
    spawns: { door: [0, 0, -3.7, 0] },
    exits: [{ to: 'canal', at: 'diner', box: [-1, -5.3, 1, -4.45], label: 'CANAL STREET' }],
    underRoof: () => true, dry: () => true,
    surface: () => 'wood',
    build(K) {
      const { B, D, cyl, sign, solid } = K, WALL = 0x5a5046, CH = 0x9aa0a8;
      // a checker floor, cream walls gone yellow, a ceiling low enough to touch
      D('concrete', 0, -0.25, 0, 19, 0.5, 11, 0x2a2622, { outline: 0 });
      for (let x = -8.5; x < 9; x++) for (let z = -4.5; z < 5; z++) if ((Math.round(x + 8.5) + Math.round(z + 4.5)) % 2) D('flat', x, 0.004, z, 1, 0.01, 1, 0xc8c0aa, { outline: 0 });
      B('brick', -9.4, -5.4, -0.8, -5, 0, 1.0, WALL, { outline: 0 }); B('brick', 0.8, -5.4, 9.4, -5, 0, 1.0, WALL, { outline: 0 }); B('brick', -9.4, -5.4, 9.4, -5, 2.6, 3.9, WALL, { outline: 0 });
      B('brick', -9.4, -5.4, -8.2, -5, 1.0, 2.6, WALL, { outline: 0 }); B('brick', 8.2, -5.4, 9.4, -5, 1.0, 2.6, WALL, { outline: 0 });
      B('brick', -1.2, -5.4, -0.8, -5, 1.0, 2.6, WALL, { outline: 0 }); B('brick', 0.8, -5.4, 1.2, -5, 1.0, 2.6, WALL, { outline: 0 });
      solid(-8.2, -5.4, -1.2, -5, 1.0, 2.6); solid(1.2, -5.4, 8.2, -5, 1.0, 2.6);   // glass: the camera stays in the room
      B('brick', -9.4, 5, 9.4, 5.4, 0, 3.9, WALL, { outline: 0 }); B('brick', -9.4, -5, -9, 5, 0, 3.9, WALL, { outline: 0 }); B('brick', 9, -5, 9.4, 5, 0, 3.9, WALL, { outline: 0 });
      B('flat', -9.4, -5.4, 9.4, 5.4, 3.9, 4.1, 0x1e1c1a, { outline: 0 });
      [-4.9, 4.9].forEach(x => D('flat', x, 0.5, -4.98, 8.2, 1.0, 0.04, 0x3a2a24, { outline: 0 }));
      // the front windows, the canal outside them, the door (the way out)
      [[-4.7, 7], [4.7, 7]].forEach(w => { D('glow', w[0], 1.8, -5.12, w[1], 1.6, 0.03, 0x1c2838, { outline: 0 }); for (let k = -3; k <= 3; k++) D('flat', w[0] + k * w[1] / 6.3, 1.8, -5.02, 0.06, 1.6, 0.05, 0x101114, { outline: 0 }); D('flat', w[0], 2.62, -5.02, w[1] + 0.2, 0.08, 0.08, CH, { outline: 0 }); });
      [-6.8, -3.4, 3.4, 6.8].forEach(x => D('glow', x, 2.0, -5.1, 0.05, 0.04, 0.02, 0xffd59a, { outline: 0 }));
      D('wood', 0, 1.2, -5.15, 1.6, 2.4, 0.06, 0x2a1c12, { outline: 0 }); D('glow', 0, 1.75, -5.1, 0.9, 0.6, 0.03, 0x24303e, { outline: 0 });
      sign('OPEN ALL NIGHT', 4.7, 3.05, -4.94, 0, 2.6, 0.42, '#ff9a50', '#15161a');
      // the counter, with chrome, and seven stools in front of it
      B('wood', -7.6, 1.0, 2.6, 1.8, 0, 1.0, 0x3a2420, { outline: 0 }); D('flat', -2.5, 1.04, 1.34, 10.5, 0.08, 1.1, 0xd8d0bc, { outline: 0 }); D('metal', -2.5, 0.95, 0.8, 10.4, 0.06, 0.04, CH, { outline: 0 });
      D('metal', -2.5, 0.12, 0.95, 10.4, 0.1, 0.1, CH, { outline: 0 });
      [-6.8, -5.4, -4.0, -2.6, -1.2, 0.2, 1.6].forEach(x => { cyl('metal', x, 0.34, 0.35, 0.05, 0.05, 0.68, CH, { seg: 8, outline: 0 }); cyl('flat', x, 0.72, 0.35, 0.24, 0.24, 0.1, 0x7a2420, { seg: 14 }); cyl('metal', x, 0.02, 0.35, 0.22, 0.22, 0.04, CH, { seg: 12, outline: 0 }); solid(x - 0.2, 0.15, x + 0.2, 0.55, 0, 0.75, { cam: false }); });
      [-6.2, -3.6, -0.6].forEach(x => { cyl('flat', x, 1.15, 1.3, 0.05, 0.04, 0.12, 0xe8e2d0, { seg: 8, outline: 0 }); });
      cyl('glow', 1.6, 1.36, 1.35, 0.32, 0.32, 0.5, 0xd8c8a0, { seg: 14 }); cyl('flat', 1.6, 1.63, 1.35, 0.33, 0.06, 0.06, 0xd8d0bc, { seg: 14, outline: 0 });
      // behind it: the back bar, coffee urns, the pass to the kitchen, a menu board
      B('wood', -7.6, 4.3, 2.6, 5, 0, 1.0, 0x2e1e18, { outline: 0 }); D('flat', -2.5, 1.04, 4.65, 10.2, 0.06, 0.74, 0x9a948a, { outline: 0 });
      [-6.4, -5.6].forEach(x => { cyl('metal', x, 1.5, 4.6, 0.26, 0.26, 0.9, 0xb8bcc4, { seg: 14 }); cyl('flat', x, 1.98, 4.6, 0.1, 0.18, 0.08, 0x23262c, { seg: 10, outline: 0 }); });
      D('glow', -2, 1.85, 4.96, 3.2, 0.85, 0.04, 0xffc070, { outline: 0 }); D('flat', -2, 1.4, 4.9, 3.4, 0.08, 0.3, CH, { outline: 0 });
      sign('PIE · CHOPS · EGGS ANY WAY · COFFEE 10c', -2, 3.0, 4.94, PI, 6.4, 0.5, '#e8e2d0', '#15161a');
      D('glow', 1.6, 1.45, 4.62, 1.4, 0.7, 0.6, 0x8a6a4a, { outline: 0 }); for (let i = 0; i < 3; i++) cyl('flat', 1.2 + i * 0.4, 1.3, 4.6, 0.16, 0.16, 0.08, 0xb4864e, { seg: 12, outline: 0 });
      G.addLamp(-2, 2.0, 3.6, 0xffc070, 1.1, 7);
      // three booths down the east side; the back one is in the corner, out of the light
      [-3.2, -0.2, 2.8].forEach((zc, i) => {
        B('wood', 4.8, zc - 0.42, 8.4, zc + 0.42, 0, 0.74, 0x3a2420, { outline: 0 }); D('flat', 6.6, 0.76, zc, 3.7, 0.04, 0.9, 0xd8d0bc, { outline: 0 });
        [-1, 1].forEach(sd => { const z = zc + sd * 1.0; B('wood', 4.6, z - 0.28, 8.8, z + 0.28, 0, 0.46, 0x6a2420, { outline: 0 }); B('wood', 4.6, z + sd * 0.28, 8.8, z + sd * 0.4, 0, 1.3, 0x5a1e1a, { outline: 0 }); });
        cyl('flat', 6.6, 0.84, zc - 0.1, 0.05, 0.05, 0.12, 0xe8e2d0, { seg: 8, outline: 0 });
        if (i < 2) { K.D('glow', 8.85, 1.9, zc, 0.1, 0.22, 0.22, 0xffd59a, { outline: 0 }); G.addLamp(8.2, 1.9, zc, 0xffd59a, 0.75, 4.5); }
        else G.addLamp(8.2, 1.7, zc, 0xb08060, 0.35, 3.5);
      });
      // the west end: a jukebox, a telephone, a coat stand
      B('wood', -8.9, -3.9, -8.2, -2.9, 0, 1.5, 0x3a2420, { outline: 0 }); D('glow', -8.18, 1.05, -3.4, 0.04, 0.6, 0.7, 0xff9a50, { outline: 0 }); cyl('glow', -8.5, 1.5, -3.4, 0.5, 0.5, 0.7, 0xffb070, { rz: PI / 2, seg: 16, outline: 0 });
      G.addLamp(-7.6, 1.2, -3.4, 0xff9a50, 0.8, 4.5);
      D('metal', -8.95, 1.6, -0.6, 0.1, 0.6, 0.35, 0x23262c, { outline: 0 }); cyl('flat', -8.85, 1.7, -0.6, 0.05, 0.05, 0.3, 0x15151f, { seg: 8, outline: 0 });
      cyl('wood', -8.4, 0.9, 2.6, 0.04, 0.04, 1.8, 0x2a1c12, { seg: 6, outline: 0 }); D('flat', -8.4, 1.4, 2.6, 0.5, 0.9, 0.3, 0x3a3f4c, { outline: 0 }); solid(-8.6, 2.4, -8.2, 2.8, 0, 1.8, { cam: false });
      // light: pendants over the counter, a tube behind it
      [-6, -2.6, 0.8].forEach(x => { cyl('flat', x, 3.55, 0.2, 0.01, 0.01, 0.7, 0x15151f, { seg: 4, outline: 0 }); cyl('flat', x, 3.15, 0.2, 0.06, 0.32, 0.22, 0x2a2c30, { seg: 12, outline: 0 }); D('glow', x, 3.03, 0.2, 0.2, 0.04, 0.2, 0xffe0a8, { outline: 0 }); G.addLamp(x, 2.8, 0.2, 0xffd9a0, 0.9, 5.5); });
      G.addLamp(0, 2.6, -3, 0xd8d0c0, 0.45, 8);
    }
  };
  /* ---------- Wednesday: the Hall of Justice, after hours ----------
     Where Dez Calloway was somebody. A marble lobby with the night desk, a clock over the back wall that stopped at
     eleven forty-seven, the records room behind a cage door, and up the stair, along the gallery, his old office and the
     judge's chambers. Built like the house on the Rise: a box the camera stays inside. */
  W.AREAS.court = {
    name: 'THE HALL OF JUSTICE', limits: [-11.4, -24.4, 11.4, 9.4],
    spawns: { door: [0, 0, 7.6, PI], records: [-5.3, 0, -7.4, PI], office: [9.4, 4.2, -11.4, PI], gallery: [2.4, 4.2, -11.4, PI] },
    exits: [{ to: 'canal', at: 'start', box: [-1.2, 8.5, 1.2, 9.6], label: 'CANAL STREET', when: () => SC.flags && SC.flags.w_out }],
    underRoof: () => true, dry: () => true, surface: (x, y, z) => (y > 3 ? 'wood' : (x < -1.5 && z < -9.2) ? 'conc' : 'marble'),
    build(K) {
      const { B, D, cyl, solid, ramp, sign } = K, WALL = 0x6a665e, WALL2 = 0x58544c, DARK = 0x15121a, WOOD = 0x4a2e1e, PAPER = 0xe8dcc0, STONE = 0xb8b0a0;
      // marble: big squares, pale and grey, worn down the middle where sixty years of people walked to the desk
      D('concrete', 0, -0.05, -5, 23.6, 0.1, 29.6, 0x7a766c, { outline: 0 });
      for (let x = -10.4; x < 11; x += 2) for (let z = -18.4; z < 9; z += 2) if ((Math.round((x + 10.4) / 2) + Math.round((z + 18.4) / 2)) % 2) D('flat', x, 0.004, z, 2, 0.01, 2, 0x9a958a, { outline: 0 });
      D('flat', 0, 0.012, 1.6, 2.4, 0.02, 15, 0x3a1e22, { outline: 0 });   // the runner, from the door to the back
      // walls, the front with its door, the ceiling
      B('brick', -12, -20, -11.4, 10, 0, 9, WALL, { outline: 0 }); B('brick', 11.4, -20, 12, 10, 0, 9, WALL, { outline: 0 });
      B('brick', -12, -20, 0.1, -19.4, 0, 9, WALL, { outline: 0 }); B('brick', 1.5, -20, 12, -19.4, 0, 9, WALL, { outline: 0 }); B('brick', 0.1, -20, 1.5, -19.4, 6.8, 9, WALL, { outline: 0 });   // the back wall, with the judge's door in it
      B('brick', -12, 9.4, -1.4, 10, 0, 9, WALL, { outline: 0 }); B('brick', 1.4, 9.4, 12, 10, 0, 9, WALL, { outline: 0 }); B('brick', -1.4, 9.4, 1.4, 10, 3.4, 9, WALL, { outline: 0 });
      [-0.66, 0.66].forEach(x => D('wood', x, 1.7, 9.55, 1.26, 3.4, 0.12, 0x2a1810, { outline: 0.03 })); D('glow', 0, 2.9, 9.5, 2.2, 0.5, 0.04, 0x24303e, { outline: 0 }); solid(-1.4, 9.4, 1.4, 10, 0, 3.4);
      B('flat', -12, -20, 12, 10, 9, 9.3, DARK, { outline: 0 });
      // skirting, and a dado of dark wood all round the lobby
      [[-11.36, 1], [11.36, -1]].forEach(q => { D('wood', q[0], 0.6, -5, 0.08, 1.2, 28.8, 0x3a2418, { outline: 0 }); D('wood', q[0], 1.22, -5, 0.12, 0.06, 28.8, 0x5a3a24, { outline: 0 }); });
      // tall windows down both sides, the night in them
      [[-11.36, 6], [-11.36, 0.2], [11.36, 6], [11.36, 0.2], [11.36, -5.6]].forEach(w => { const o = w[0] < 0 ? 0.03 : -0.03;
        D('glow', w[0], 5.0, w[1], 0.04, 4.6, 1.7, 0x2e3e58, { outline: 0 }); D('flat', w[0] + o, 5.0, w[1], 0.05, 4.6, 0.08, 0x101114, { outline: 0 });
        for (let y = 3.2; y < 7.6; y += 1.15) D('flat', w[0] + o, y, w[1], 0.05, 0.06, 1.7, 0x101114, { outline: 0 });
        G.addLamp(w[0] + (w[0] < 0 ? 1.6 : -1.6), 4.4, w[1], 0x8aa0c8, 0.45, 7); });
      // moonlight through the west and east windows: a long pale shaft each, and where it lands, a pale square on the marble
      [[-11.3, 6], [-11.3, 0.2], [11.3, 6], [11.3, 0.2]].forEach((w, i) => { const sd = w[0] < 0 ? 1 : -1;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6.8), new THREE.MeshBasicMaterial({ map: G.tex.shaft, color: 0x9ab4e0, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
        m.position.set(w[0] + sd * 2.2, 2.6, w[1]); m.rotation.z = sd * 0.7; m.renderOrder = 6; G.scene.add(m);
        W.dyn.push(t => { m.material.opacity = 0.14 + 0.03 * Math.sin(t * 0.21 + i * 1.7); });
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), new THREE.MeshBasicMaterial({ color: 0x8aa0c8, transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        f.rotation.x = -PI / 2; f.position.set(w[0] + sd * 4.6, 0.03, w[1]); f.renderOrder = 3; G.scene.add(f); });
      // the columns, three each side
      [-4.6, 4.6].forEach(x => [5.6, 0.6, -4.4].forEach(z => { cyl('concrete', x, 4.5, z, 0.42, 0.46, 9, STONE, { seg: 14, outline: 0.03 });
        D('concrete', x, 0.2, z, 1.2, 0.4, 1.2, 0x9a9488, { outline: 0.03 }); D('concrete', x, 8.8, z, 1.2, 0.4, 1.2, 0x9a9488, { outline: 0.03 }); solid(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0, 9, { cam: false }); }));
      // the night desk: a counter, a green lamp, a register, pigeonholes behind
      B('wood', -9.6, 0.6, -7.8, 4.4, 0, 1.1, 0x3a2418, { outline: 0.04 }); D('flat', -8.7, 1.13, 2.5, 1.95, 0.05, 3.95, 0x2a3a2e, { outline: 0 });
      D('flat', -8.5, 1.18, 1.6, 0.7, 0.06, 0.5, PAPER, { outline: 0.01 }); D('flat', -8.5, 1.21, 1.6, 0.04, 0.03, 0.5, 0x5a1e22, { outline: 0 });
      cyl('metal', -8.9, 1.35, 3.4, 0.04, 0.07, 0.4, 0x8a7a4a, { seg: 8, outline: 0 }); cyl('glow', -8.9, 1.6, 3.4, 0.16, 0.22, 0.16, 0x5a9070, { seg: 10 }); G.addLamp(-8.4, 1.8, 3.0, 0xffd9a0, 1.1, 6);
      D('wood', -11.25, 2.2, 2.5, 0.2, 1.8, 3.4, 0x3a2418, { outline: 0.02 });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { D('flat', -11.12, 1.5 + r * 0.42, 1.0 + c * 0.6, 0.04, 0.34, 0.5, 0x15121a, { outline: 0 }); if ((r * 6 + c) % 3 === 0) D('flat', -11.08, 1.42 + r * 0.42, 1.0 + c * 0.6, 0.04, 0.16, 0.36, PAPER, { outline: 0 }); }
      // benches for people waiting to be called, east side
      [3.2, -0.6].forEach(z => { B('wood', 6.8, z - 0.3, 10.6, z + 0.3, 0, 0.48, 0x4a2e1e, { outline: 0.03 }); D('wood', 8.7, 0.95, z + 0.28, 3.8, 0.7, 0.08, 0x4a2e1e, { outline: 0.02 }); });
      // the back wall: EQUAL JUSTICE UNDER LAW, and the clock that stopped at eleven forty-seven
      sign('EQUAL JUSTICE UNDER LAW', 0, 6.4, -19.32, 0, 9.4, 0.62, '#d8c89a', '#15121a');
      cyl('glow', 0, 7.9, -19.3, 0.78, 0.78, 0.06, PAPER, { seg: 28, rx: PI / 2 }); cyl('wood', 0, 7.9, -19.34, 0.88, 0.88, 0.04, 0x3a2418, { seg: 28, rx: PI / 2, outline: 0.02 });
      { const hand = (ang, len, w) => D('flat', Math.sin(ang) * len / 2, 7.9 + Math.cos(ang) * len / 2, -19.24, w, len, 0.02, DARK, { outline: 0, rz: -ang });
        hand(-PI * 2 * (13 / 720), 0.42, 0.07); hand(-PI * 2 * (13 / 60), 0.66, 0.04); }
      // the records room: a cage door in a low wall, and behind it the cabinets
      B('brick', -11.4, -9.4, -6.0, -9.0, 0, 3.6, WALL2, { outline: 0.03 }); B('brick', -4.6, -9.4, -1.5, -9.0, 0, 3.6, WALL2, { outline: 0.03 }); B('brick', -6.0, -9.4, -4.6, -9.0, 2.6, 3.6, WALL2, { outline: 0.03 });
      sign('RECORDS', -3.1, 2.9, -8.96, 0, 2.2, 0.42, '#d8c89a', '#15121a');
      { const gsol = solid(-6.0, -9.35, -4.6, -9.05, 0, 2.6), gate = new THREE.Group(), IRON = 0x34363c, mt = new THREE.MeshLambertMaterial({ color: IRON }); gate.position.set(-6.0, 0, -9.2);
        for (let k = 0.1; k <= 1.35; k += 0.16) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.5, 0.035), mt); m.position.set(k, 1.27, 0); gate.add(m); }
        for (let y = 0.1; y <= 2.5; y += 0.3) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.025, 0.025), mt); m.position.set(0.7, y, 0); gate.add(m); }
        G.scene.add(gate); W.courtGate = { sol: gsol, g: gate, k: 0, open: false };
        W.dyn.push((t, dt) => { const H = W.courtGate; if (!H || !H.open || H.k >= 1) return; H.k = Math.min(1, H.k + (dt || 0.016) * 1.2); H.g.rotation.y = SC.smooth(H.k) * 1.6; }); }
      B('metal', -11.4, -18.6, -10.6, -10.2, 0, 2.4, 0x4a4e48, { outline: 0.03 }); B('metal', -10.6, -19.4, -2.2, -18.6, 0, 2.4, 0x4a4e48, { outline: 0.03 });
      B('metal', -8.8, -14.6, -4.6, -13.8, 0, 2.0, 0x4a4e48, { outline: 0.03 });
      for (let x = -10.2; x < -2.4; x += 0.84) for (let y = 0.35; y < 2.3; y += 0.5) D('flat', x, y, -18.56, 0.7, 0.36, 0.04, 0x5a5e58, { outline: 0 });
      for (let z = -18.2; z < -10.4; z += 0.84) for (let y = 0.35; y < 2.3; y += 0.5) D('flat', -10.56, y, z, 0.04, 0.36, 0.7, 0x5a5e58, { outline: 0 });
      B('wood', -4.2, -12.2, -2.2, -11.0, 0, 0.9, 0x3a2418, { outline: 0.04 }); D('flat', -3.3, 0.94, -11.6, 0.9, 0.08, 0.62, 0x3a1e1a, { outline: 0.01 }); D('flat', -3.1, 0.99, -11.6, 0.5, 0.02, 0.5, PAPER, { outline: 0 });
      [[-9.6, -12.4], [-7.4, -16.6], [-2.8, -16.2]].forEach((q, i) => { for (let k = 0; k < 3 + i; k++) D('flat', q[0] + (k % 2 ? 0.04 : -0.03), 0.1 + k * 0.2, q[1], 0.6, 0.18, 0.44, [0xb8ac8a, 0x9a8e70, 0xc8bc9a][k % 3], { outline: 0.01, ry: k % 2 ? 0.1 : -0.06 }); });
      cyl('flat', -6.4, 3.3, -14.2, 0.01, 0.01, 1.2, DARK, { seg: 4, outline: 0 }); cyl('glow', -6.4, 2.66, -14.2, 0.12, 0.12, 0.16, 0xffe8c0, { seg: 8 }); G.addLamp(-6.4, 2.4, -14.2, 0xffe0b0, 1.1, 8);
      // the upper floor at the back: a gallery over the lobby, the judge's chambers, and his old office at the east end
      B('wood', -1.5, -19.4, 11.4, -10, 0, 4.2, 0x2a1c14, { outline: 0.05 }); D('flat', 4.95, 4.212, -14.7, 12.9, 0.02, 9.4, 0x3a2a20, { outline: 0 });
      ramp('wood', 7.4, -10, 11.4, -2, 0, 4.2, 0, 'z', 0x4a3020, { steps: true });
      ramp('wood', 7.1, -10, 7.4, -2, 0, 5.2, 1.0, 'z', WOOD);
      solid(-1.5, -10.12, 7.1, -9.9, 4.2, 5.35, { cam: false }); D('wood', 2.8, 5.3, -10, 8.6, 0.08, 0.12, WOOD, { outline: 0 }); for (let x = -1.3; x < 7.1; x += 0.45) D('wood', x, 4.75, -10, 0.05, 1.1, 0.05, WOOD, { outline: 0 });
      solid(-1.8, -19.4, -1.5, -10, 4.2, 5.35, { cam: false }); D('wood', -1.6, 5.3, -14.7, 0.12, 0.08, 9.4, WOOD, { outline: 0 });
      // his office: a partition with a door in it, his name on the glass under fresh paint
      B('brick', 3.4, -13.8, 8.4, -13.4, 4.2, 7.4, WALL2, { outline: 0.03 }); B('brick', 9.8, -13.8, 11.4, -13.4, 4.2, 7.4, WALL2, { outline: 0.03 }); B('brick', 8.4, -13.8, 9.8, -13.4, 6.6, 7.4, WALL2, { outline: 0.03 });
      B('brick', 3.2, -19.4, 3.6, -13.8, 4.2, 7.4, WALL2, { outline: 0.03 });
      D('glow', 6.0, 5.8, -13.36, 2.6, 0.9, 0.03, 0x8a8678, { outline: 0 }); sign('ASST. DISTRICT ATTORNEY', 6.0, 5.8, -13.33, 0, 2.4, 0.3, '#3a3a40', '#a8a496');
      D('flat', 6.0, 6.12, -13.32, 2.0, 0.22, 0.02, 0xa8a496, { outline: 0 });   // the name above it, painted out
      B('wood', 6.4, -18.0, 9.4, -16.8, 4.2, 5.0, 0x3a2418, { outline: 0.04 }); D('flat', 7.9, 5.02, -17.4, 2.9, 0.03, 1.1, 0x2a3a2e, { outline: 0 });
      D('flat', 7.4, 5.06, -17.2, 0.6, 0.05, 0.42, PAPER, { outline: 0.01 }); cyl('metal', 8.9, 5.2, -17.6, 0.04, 0.06, 0.32, 0x8a7a4a, { seg: 8, outline: 0 }); cyl('glow', 8.9, 5.42, -17.6, 0.14, 0.18, 0.14, 0x5a9070, { seg: 10 }); G.addLamp(8.6, 5.6, -16.6, 0xffd9a0, 1.0, 6);
      B('wood', 7.6, -18.9, 8.2, -18.3, 4.2, 5.1, 0x3a1e1a, { outline: 0.03 });   // his chair, pushed in
      // the briefcase with brass corners, on the floor by the desk where somebody put it eleven years ago
      D('flat', 9.9, 4.42, -17.0, 0.7, 0.42, 0.16, 0x3a2216, { outline: 0.02 }); [-0.32, 0.32].forEach(o => D('metal', 9.9 + o, 4.42, -17.0, 0.06, 0.44, 0.18, 0xb89a4a, { outline: 0 }));
      B('metal', 10.4, -19.3, 11.3, -18.3, 4.2, 5.8, 0x4a4e48, { outline: 0.03 }); [4.6, 5.1, 5.6].forEach(y => D('flat', 10.85, y, -18.26, 0.6, 0.3, 0.04, 0x5a5e58, { outline: 0 }));
      [[4.4, -18.6], [4.8, -18.2], [5.4, -18.8]].forEach((q, i) => B('wood', q[0] - 0.3, q[1] - 0.25, q[0] + 0.3, q[1] + 0.25, 4.2 + i * 0, 4.6 + (i === 1 ? 0.4 : 0), 0x8a7458, { outline: 0.02 }));
      cyl('wood', 10.9, 5.15, -14.4, 0.04, 0.05, 1.9, WOOD, { seg: 6, outline: 0.02 }); cyl('flat', 10.9, 6.12, -14.4, 0.2, 0.22, 0.14, 0x2a2a30, { seg: 12, outline: 0.02 }); cyl('flat', 10.9, 6.06, -14.4, 0.3, 0.3, 0.02, 0x2a2a30, { seg: 12, outline: 0 }); solid(10.7, -14.6, 11.1, -14.2, 4.2, 6.1, { cam: false });
      // his window, full of the city; the same city, eleven years older
      const city = G.canvasTex(256, 128, (g, w, h) => { const rnd = SC.seeded(311); g.fillStyle = '#0c0e16'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,' + (170 + (rnd() * 60 | 0)) + ',90,' + (0.3 + rnd() * 0.6) + ')'; g.fillRect(rnd() * w, h * 0.4 + rnd() * h * 0.6, 1.5, 1.5); } }, true);
      { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ map: city })); m.position.set(7.4, 6.2, -19.34); G.scene.add(m); D('wood', 7.4, 6.2, -19.3, 0.08, 1.9, 0.06, WOOD, { outline: 0 }); D('wood', 7.4, 6.2, -19.3, 2.7, 0.08, 0.06, WOOD, { outline: 0 }); }
      // the judge's chambers, along the gallery: a door, a name painted over
      { const dsol = solid(0.1, -19.75, 1.5, -19.45, 4.2, 6.8), door = new THREE.Group(), dm = new THREE.MeshLambertMaterial({ color: 0x2a1810 }); door.position.set(0.1, 4.2, -19.6);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.08), dm); leaf.position.set(0.7, 1.3, 0); door.add(leaf);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshLambertMaterial({ color: 0xb89a4a })); knob.position.set(1.22, 1.2, 0.07); door.add(knob);
        G.scene.add(door); W.chambersDoor = { sol: dsol, g: door, k: 0, open: false };
        W.dyn.push((t, dt) => { const H = W.chambersDoor; if (!H || !H.open || H.k >= 1) return; H.k = Math.min(1, H.k + (dt || 0.016) * 1.1); H.g.rotation.y = -SC.smooth(H.k) * 1.7; }); }
      // the judge's chambers, behind it: a small panelled room the county forgot to empty
      B('wood', -1.4, -24.4, 3.4, -19.4, 0, 4.2, 0x2a1c14, { outline: 0.05 }); D('flat', 1.0, 4.212, -21.9, 4.8, 0.02, 5.0, 0x3a1e1a, { outline: 0 });
      B('wood', -2.0, -24.4, -1.4, -19.4, 4.2, 7.6, 0x3a2418, { outline: 0 }); B('wood', 3.4, -24.4, 4.0, -19.4, 4.2, 7.6, 0x3a2418, { outline: 0 }); B('wood', -2.0, -25.0, 4.0, -24.4, 4.2, 7.6, 0x3a2418, { outline: 0 });
      B('flat', -2.0, -25.0, 4.0, -19.4, 7.6, 7.9, 0x15121a, { outline: 0 });
      B('wood', -0.4, -23.5, 2.0, -22.7, 4.2, 5.0, 0x2a1810, { outline: 0.04 }); D('flat', 0.8, 5.02, -23.1, 2.3, 0.03, 0.7, 0x2a3a2e, { outline: 0 });
      D('flat', 1.4, 5.25, -23.2, 0.26, 0.36, 0.04, 0xb89a4a, { outline: 0.01, rx: -0.2 }); D('flat', 1.4, 5.25, -23.18, 0.2, 0.28, 0.02, 0x8a8070, { outline: 0 });   // a photograph in a brass frame
      B('wood', 0.5, -24.3, 1.1, -23.8, 4.2, 5.3, 0x3a1e1a, { outline: 0.03 });   // his chair
      cyl('glow', 0.0, 5.18, -23.0, 0.12, 0.16, 0.14, 0x5a9070, { seg: 10 }); G.addLamp(0.6, 5.8, -22.2, 0xffd9a0, 1.1, 6);
      B('wood', 2.4, -21.4, 3.3, -20.6, 4.2, 5.1, 0x4a2e1e, { outline: 0.03 }); cyl('glow', 2.85, 5.32, -21.0, 0.08, 0.11, 0.42, 0x6a2a24, { seg: 10 });   // a side table, a decanter of port
      for (let r = 0; r < 4; r++) D('flat', -1.32, 4.6 + r * 0.7, -22.0, 0.1, 0.5, 3.6, [0x3a1e1a, 0x1e2a22, 0x2a2230, 0x4a3a24][r], { outline: 0 });   // shelves of law reports
      { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: city })); m.position.set(1.0, 6.2, -24.34); G.scene.add(m); }
      sign('CHAMBERS', 0.8, 7.2, -19.3, 0, 1.6, 0.3, '#d8c89a', '#15121a');
      B('wood', -1.45, -19.2, 0.0, -18.8, 4.2, 4.7, 0x4a2e1e, { outline: 0.02 }); D('wood', -0.72, 4.95, -18.95, 1.4, 0.5, 0.06, 0x4a2e1e, { outline: 0 });   // a bench outside, for whoever was waiting on him
      // light: chandeliers over the lobby, low and warm; most of it is off at this hour
      [[0, 4], [0, -3]].forEach((q, i) => { cyl('metal', q[0], 8.2, q[1], 0.02, 0.02, 1.6, 0x23262c, { seg: 4, outline: 0 }); cyl('glow', q[0], 7.3, q[1], 0.7, 0.4, 0.4, 0xffd9a0, { seg: 12 }); G.addLamp(q[0], 6.8, q[1], 0xffcf90, i ? 1.2 : 1.6, 14); });
      G.addLamp(5.4, 7.4, -15, 0xffcf90, 0.8, 11); G.addLamp(-6, 6.6, -14, 0xffcf90, 0.5, 10);
    }
  };
  /* dawn on the Meridian roof uses Part One's block, with a place to stand */
  W.AREAS.block.spawns = { roof: [21, 11, -31, PI / 2], ferry: [-6, 0, 13.5, 0], landing: [45.6, 0, 9.2, PI / 2] };
  W.AREAS.block.name = 'THE MERIDIAN ROOF';
})();
