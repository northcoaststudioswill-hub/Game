'use strict';
/* SECOND CHANCE - street life: the city going on around Dez. Cars crossing the far ends of streets (or their lights on
   the far bank, or a long way down below the Rise), a cat on a bin who leaves when he comes close, pigeons on the
   pavement that go up all at once, and rats along the canal and the alleys. None of it is solid and none of it is in
   the way; it is built with each area and goes with it. */
(function () {
  const W = SC.world, G = SC.gfx, v3 = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a);
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (g, w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); g.add(m); return m; };
  const glow = (g, w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); g.add(m); return m; };

  /* ---------- traffic: a car down a line and gone, then another a while later ---------- */
  function carModel(color) {
    const g = new THREE.Group();
    box(g, 1.9, 0.62, 4.5, color, 0, 0.72, 0); box(g, 1.7, 0.56, 2.3, color, 0, 1.27, -0.2); box(g, 1.72, 0.4, 2.0, 0x19224a, 0, 1.27, -0.2);
    [[0.95, 1.4], [-0.95, 1.4], [0.95, -1.4], [-0.95, -1.4]].forEach(p => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 10), mat(0x15151f)); w.rotation.z = Math.PI / 2; w.position.set(p[0], 0.36, p[1]); g.add(w); });
    glow(g, 0.4, 0.16, 0.06, 0xffe9a0, 0.6, 0.78, 2.26); glow(g, 0.4, 0.16, 0.06, 0xffe9a0, -0.6, 0.78, 2.26);
    glow(g, 0.4, 0.16, 0.06, 0xff3b30, 0.6, 0.78, -2.26); glow(g, 0.4, 0.16, 0.06, 0xff3b30, -0.6, 0.78, -2.26);
    return g;
  }
  function lightsOnly() {   // far off: a pair of headlights and nothing else
    const g = new THREE.Group(), s = new THREE.SpriteMaterial({ map: G.tex.glow, color: 0xffe2a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    [-0.7, 0.7].forEach(x => { const sp = new THREE.Sprite(s); sp.position.set(x, 0.8, 2.3); sp.scale.set(1.4, 1.4, 1); g.add(sp); }); return g;
  }
  function traffic(a, b, o) {
    o = o || {}; const cars = [], n = o.n || 2;
    for (let i = 0; i < n; i++) {
      const m = o.far ? lightsOnly() : carModel([0x2a2e38, 0x46282a, 0x34363c, 0x2c3832, 0x5a5650][i % 5]); m.visible = false; G.scene.add(m);
      const lamp = o.far ? null : G.addLamp(0, -99, 0, 0xffe2b0, 0.9, 9); if (lamp) lamp.on = false;
      cars.push({ m, lamp, t: -R(2, 9) - i * 7, dir: i % 2 ? -1 : 1 });
    }
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]), sp = o.speed || 11, y = a[1];
    W.dyn.push((t, dt) => {
      for (const c of cars) {
        c.t += dt; if (c.t < 0) continue;
        const k = c.t * sp / len; if (k > 1) { c.t = -R(o.gap ? o.gap[0] : 6, o.gap ? o.gap[1] : 18); c.dir = Math.random() < 0.5 ? 1 : -1; c.m.visible = false; if (c.lamp) c.lamp.on = false; continue; }
        const f = c.dir > 0 ? k : 1 - k, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f;
        c.m.visible = true; c.m.position.set(x, y, z); c.m.rotation.y = Math.atan2((b[0] - a[0]) * c.dir, (b[2] - a[2]) * c.dir);
        if (c.lamp) { c.lamp.on = true; c.lamp.p.set(x + Math.sin(c.m.rotation.y) * 4, y + 1.2, z + Math.cos(c.m.rotation.y) * 4); }
      }
    });
  }

  /* ---------- a cat on a bin: watches him come, and leaves when he is close ---------- */
  function cat(x, y, z, yaw) {
    const g = new THREE.Group(), C = 0x2c2a30, body = box(g, 0.2, 0.2, 0.42, C, 0, 0.18, 0), head = new THREE.Group();
    head.position.set(0, 0.36, 0.2); g.add(head); box(head, 0.18, 0.16, 0.16, C, 0, 0, 0);
    [-0.06, 0.06].forEach(e => { const ear = box(head, 0.05, 0.08, 0.03, C, e, 0.1, 0); ear.rotation.z = e * 3; });
    [-0.045, 0.045].forEach(e => glow(head, 0.03, 0.02, 0.01, 0xc8e06a, e, 0.02, 0.085));
    const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.2); g.add(tail); const tm = box(tail, 0.04, 0.04, 0.34, C, 0, 0.08, -0.15); tm.rotation.x = -0.6;
    g.position.set(x, y, z); g.rotation.y = yaw; G.scene.add(g);
    const st = { mode: 'sit', t: 0, vx: 0, vz: 0 };
    W.dyn.push((t, dt) => {
      const p = SC.player && SC.player.pos; if (!p || !g.visible) return; st.t += dt;
      tail.rotation.y = Math.sin(t * 1.7) * 0.5;
      const dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz);
      if (st.mode === 'sit') {
        const want = Math.atan2(dx, dz) - g.rotation.y; head.rotation.y = d < 9 ? SC.clamp(Math.atan2(Math.sin(want), Math.cos(want)), -1.1, 1.1) : Math.sin(t * 0.4) * 0.6;
        if (d < 3.2 || (SC.combat && SC.combat.active && d < 9)) { st.mode = 'run'; st.t = 0; const a = Math.atan2(-dx, -dz) + R(-0.5, 0.5); st.vx = Math.sin(a) * 5.5; st.vz = Math.cos(a) * 5.5; g.rotation.y = a; SC.audio.sfx('cat', 0, g.position); }
      } else {
        g.position.x += st.vx * dt; g.position.z += st.vz * dt; g.position.y = Math.max(0, y - st.t * 6) + Math.abs(Math.sin(st.t * 18)) * 0.06;
        body.scale.z = 1 + Math.sin(st.t * 18) * 0.15; if (st.t > 1.6) g.visible = false;
      }
    });
  }
  /* ---------- pigeons on the pavement: pecking, until he comes too close, then up all at once ---------- */
  function pigeons(x, z, n) {
    const birds = []; for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), C = [0x6a6e78, 0x5a5e66, 0x7a7e86][i % 3];
      box(g, 0.12, 0.11, 0.22, C, 0, 0.1, 0); const h = box(g, 0.07, 0.07, 0.08, 0x4a4e58, 0, 0.18, 0.11);
      const wl = box(g, 0.02, 0.02, 0.16, C, 0.07, 0.12, -0.01), wr = box(g, 0.02, 0.02, 0.16, C, -0.07, 0.12, -0.01);
      g.position.set(x + R(-1.2, 1.2), 0, z + R(-1, 1)); g.rotation.y = R(0, 6.3); G.scene.add(g);
      birds.push({ g, h, wl, wr, ph: R(0, 6), fly: false, vx: 0, vy: 0, vz: 0 });
    }
    let up = false, back = 0;
    W.dyn.push((t, dt) => {
      const p = SC.player && SC.player.pos; if (!p) return;
      const d = Math.hypot(p.x - x, p.z - z);
      if (!up && (d < 4 || (SC.combat && SC.combat.active && d < 12))) { up = true; back = 35; SC.audio.sfx('flap', 0, v3(x, 0.5, z)); birds.forEach(b => { b.fly = true; const a = Math.atan2(x - p.x, z - p.z) + R(-0.8, 0.8); b.vx = Math.sin(a) * R(3, 5); b.vz = Math.cos(a) * R(3, 5); b.vy = R(3.5, 5.5); }); }
      if (up) { back -= dt; if (back <= 0 && d > 14) { up = false; birds.forEach(b => { b.fly = false; b.g.visible = true; b.g.position.set(x + R(-1.2, 1.2), 0, z + R(-1, 1)); }); } }
      for (const b of birds) {
        if (b.fly) { if (!b.g.visible) continue; b.g.position.x += b.vx * dt; b.g.position.y += b.vy * dt; b.g.position.z += b.vz * dt; b.vy += 0.6 * dt; b.g.rotation.y = Math.atan2(b.vx, b.vz);
          const f = Math.sin(t * 38 + b.ph) * 0.9; b.wl.rotation.z = f; b.wr.rotation.z = -f; b.wl.position.x = 0.12; b.wr.position.x = -0.12; if (b.g.position.y > 14) b.g.visible = false; }
        else { b.h.position.y = 0.18 - Math.max(0, Math.sin(t * 3 + b.ph * 3)) * 0.08; b.wl.rotation.z = 0; b.wr.rotation.z = 0; b.wl.position.x = 0.07; b.wr.position.x = -0.07;
          if (Math.sin(t * 0.7 + b.ph) > 0.97) b.g.rotation.y += dt * 2; }
      }
    });
  }
  /* ---------- rats: a dash along the foot of a wall, a stop, another dash, and down a drain ---------- */
  function rats(path, n) {
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(); box(g, 0.1, 0.08, 0.24, 0x24222a, 0, 0.05, 0); box(g, 0.06, 0.06, 0.08, 0x24222a, 0, 0.06, 0.15); const tl = box(g, 0.015, 0.015, 0.24, 0x3a3038, 0, 0.04, -0.22);
      g.visible = false; G.scene.add(g);
      const st = { seg: 0, k: 0, wait: R(2, 10) + i * 4, dir: 1 };
      W.dyn.push((t, dt) => {
        if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) { g.visible = true; st.seg = 0; st.k = 0; st.dir = Math.random() < 0.5 ? 1 : -1; } return; }
        const pts = st.dir > 0 ? path : path.slice().reverse(), a = pts[st.seg], b = pts[st.seg + 1]; if (!b) { g.visible = false; st.wait = R(8, 20); return; }
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; st.k += dt * (st.pause > 0 ? 0 : 3.2) / len; if (st.pause > 0) st.pause -= dt;
        if (st.k >= 1) { st.k = 0; st.seg++; st.pause = Math.random() < 0.6 ? R(0.3, 1.2) : 0; return; }
        g.position.set(a[0] + (b[0] - a[0]) * st.k, 0, a[1] + (b[1] - a[1]) * st.k); g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); tl.rotation.y = Math.sin(t * 20) * 0.4;
        const p = SC.player && SC.player.pos; if (p && Math.hypot(p.x - g.position.x, p.z - g.position.z) < 2.2) { g.visible = false; st.wait = R(10, 25); }
      });
    }
  }
  /* ---------- where each lives ---------- */
  /* ---------- steam from a street grate: a slow breath of it, all night ---------- */
  function grate(x, z) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ color: 0x15161a })); g.rotation.x = -Math.PI / 2; g.position.set(x, 0.012, z); G.scene.add(g);
    for (let i = -0.36; i <= 0.37; i += 0.12) { const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.56), new THREE.MeshBasicMaterial({ color: 0x3a3c42 })); bar.rotation.x = -Math.PI / 2; bar.position.set(x + i, 0.014, z); G.scene.add(bar); }
    let k = R(0, 1);
    W.dyn.push((t, dt) => { if (!G.fx || !dt) return; k -= dt; if (k > 0) return; k = R(0.35, 0.7);
      G.fx.spawn({ tex: G.tex.puff, pos: v3(x + R(-0.3, 0.3), 0.1, z + R(-0.2, 0.2)), size: 0.5, grow: 1.6, life: R(2.2, 3.2), color: 0xc8ccd4, alpha: 0.22, vel: v3(R(-0.15, 0.15), R(0.5, 0.8), R(-0.15, 0.15)), hold: 0.3 }); });
  }
  /* ---------- a sheet of newspaper the wind takes down the street now and then ---------- */
  function paper(a, b) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshLambertMaterial({ color: 0xd8d2c0, side: THREE.DoubleSide })); m.visible = false; G.scene.add(m);
    const st = { t: -R(4, 14) }, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    W.dyn.push((t, dt) => { if (!dt) return; st.t += dt; if (st.t < 0) { m.visible = false; return; }
      const k = st.t * 2.4 / len; if (k > 1) { st.t = -R(8, 22); return; }
      m.visible = true; m.position.set(a[0] + (b[0] - a[0]) * k + Math.sin(st.t * 3) * 0.4, 0.15 + Math.abs(Math.sin(st.t * 2.3)) * 0.9, a[1] + (b[1] - a[1]) * k);
      m.rotation.set(st.t * 3.1, st.t * 1.7, st.t * 2.3); });
  }
  SC.life = function (id) {
    const F = SC.flags || {}, night = SC.story && SC.story.night ? SC.story.night() : 'fri';
    // weather and grates: steam on Ferry Street and Canal Street, paper on the wind where the street is long
    if (id === 'block') { grate(6.0, 13.0); grate(-22.0, 11.2); grate(30.0, 12.6); paper([-34, 10.4], [36, 14.6]); }
    if (id === 'canal') { grate(-4.2, 11.8); grate(19.0, 12.2); paper([-36, 14.8], [38, 10.2]); }
    if (id === 'market') paper([2.0, -6], [-2.0, -56]);
    if (id === 'canal') {
      // a cross street beyond the fence at the east end, with traffic; a cat on the crates; pigeons by the stall; rats along the rail
      { const road = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 72), mat(0x24272d)); road.position.set(46, -0.25, 0); G.scene.add(road); }
      traffic([46, 0, -34], [46, 0, 34], { n: 2, gap: [5, 16] });
      cat(28.6, 0.92, 14.6, -2.2);
      if (night !== 'mon' || !F.m_nell) pigeons(8.5, 15.2, 6);
      rats([[-38, 4.75], [-26, 4.75], [-24, 4.75], [-8, 4.75], [6, 4.75], [22, 4.75]], 1); rats([[38, -4.75], [26, -4.75], [12, -4.75], [-6, -4.75], [-22, -4.75]], 1);
    } else if (id === 'block') {
      // over the river, the far bank's road: only headlights at that distance; a cat on the alley bin; pigeons at the landing
      traffic([96, 0.5, -70], [96, 0.5, 90], { n: 3, far: true, speed: 13, gap: [3, 10] });
      cat(-2.5, 1.48, 29.6, 0.4);
      pigeons(50.2, 11.8, 7);
      rats([[-2.9, 22], [-2.9, 28], [-2.9, 34], [-2.4, 40]], 1); rats([[38, -9.6], [42, -9.8], [44.6, -10.6]], 1);
    } else if (id === 'market') {
      cat(-6.2, 1.48, -30.5, 1.2);
      rats([[-7.2, -48], [-7.2, -56], [-7.0, -62], [-4, -66]], 1);
    } else if (id === 'hill') {
      // a long way down, the city's traffic: lights crawling along the streets below the Rise
      traffic([60, -21.6, -60], [60, -21.6, 60], { n: 3, far: true, speed: 9, gap: [2, 8] });
      traffic([-50, -21.6, 50], [-50, -21.6, -50], { n: 3, far: true, speed: 9, gap: [2, 8] });
    }
  };
})();
