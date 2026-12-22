'use strict';
// Starhaven (3D): Chapter 2, Vesper's report. The roofs of Starhaven by night (built far off, at x around OX): a
// line of rooftops of different heights with gaps between, chimneys and lamplit windows below, out to a wide flat
// roof under a bell tower. Vesper, the spymaster, goes ahead of her roof to roof, slipping across the gaps as a
// shadow; she keeps up on the Climb's rules (jump, jump again off nothing, dash). On the last roof he gives his
// report, and the Iron King's glass comes up over the edge to meet them: glasslings.
// Glasslings: cut one down and it shatters; the shards crawl back together and it stands up again, unless a ward is
// painted over them first. Vesper's shadows pin one now and then.
(function (S) {
  const OX = 1800;
  const Rf = S.roofs = { OX, built: false, active: false, fight: false, foes: [], fallY: 0 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  // the roofs: local x, z of the middle, half-width and half-depth, height of the top
  Rf.ROOFS = [[0, 0, 4, 4, 6], [0.5, 9, 3, 2.4, 6.6], [3.5, 16.2, 2.5, 2.5, 7.4], [-1, 23.2, 3, 2, 6.8], [-1, 31, 2.2, 2.2, 8.2], [3, 38, 2.2, 3, 7.6], [0, 50, 7, 7, 8],
    [4.5, 61.5, 2.6, 2.6, 8.4], [0.5, 69, 2.4, 2.4, 7.8], [3.5, 76.5, 2.6, 2.4, 8.6], [0.5, 85, 4, 4, 8.2]];   // past the bell tower: the chase
  Rf.LAST = 6;   // where Vesper leads her; the roofs after it are the chase's
  const onRoof = (r, lx, z) => Math.abs(lx - r[0]) < r[2] && Math.abs(z - r[1]) < r[3];
  Rf.roofAt = (x, z) => { const lx = x - OX; let best = null; for (const r of Rf.ROOFS) if (onRoof(r, lx, z) && (!best || r[4] > best[4])) best = r; return best; };
  Rf.height = function (x, z) { const r = Rf.roofAt(x, z); return r ? r[4] : -20; };
  Rf.groundAt = function (x, z, y) { const lx = x - OX; let g = -Infinity; for (const r of Rf.ROOFS) if (onRoof(r, lx, z) && r[4] <= y + 0.45 && r[4] > g) g = r[4]; return g; };
  Rf.pushOut = function (pos) {   // a roof's side is a wall when she is below its edge
    const lx = pos.x - OX;
    for (const r of Rf.ROOFS) { if (pos.y > r[4] - 0.3) continue; const dx = lx - r[0], dz = pos.z - r[1], ox = r[2] + 0.3 - Math.abs(dx), oz = r[3] + 0.3 - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) pos.x += Math.sign(dx) * ox; else pos.z += Math.sign(dz) * oz; } }
  };
  Rf.onFall = function () { if (!Rf.falling) { Rf.falling = true; S.story.event('roofFall'); } };
  Rf.clamp = function (x, z) { let lx = x - OX; if (Rf.fight) { const r = Rf.ROOFS[6]; lx = S.clamp(lx, r[0] - r[2] + 0.4, r[0] + r[2] - 0.4); z = S.clamp(z, r[1] - r[3] + 0.4, r[1] + r[3] - 0.4); } else { lx = S.clamp(lx, -9, 9); z = S.clamp(z, -4, 90); } return [OX + lx, z]; };
  Rf.blocked = () => false;

  // ---------------------------------------------------------------- the place
  Rf.build = function () {
    if (Rf.built) return; Rf.built = true; const scene = Rf.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(OX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    const wall = S.gfx.texMat('#5a4e6e', 'plaster', 2, 2), tiles = S.gfx.texMat('#3a2c5a', 'shingle', 3, 3);
    Rf.ROOFS.forEach(([x, z, w, d, top], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w * 2, top + 12, d * 2), wall); b.castShadow = true; b.receiveShadow = true; S.gfx.ink(b, 1); put(b, x, z, (top - 12) / 2);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 2 + 0.3, 0.25, d * 2 + 0.3), tiles); cap.receiveShadow = true; S.gfx.ink(cap, 0.8); put(cap, x, z, top - 0.12);
      for (let k = 0; k < 3; k++) for (const y of [top - 3, top - 6]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), S.gfx.glow((i + k) % 3 ? '#ffd27a' : '#ffb860')); put(win, x - w * 0.6 + k * w * 0.6, z - d - 0.02, y, Math.PI); }   // lit windows on the face she runs past
      if (i < 6 && i % 2 === 0) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.6), S.gfx.texMat('#6a5a6a', 'stone', 1, 1)); S.gfx.ink(ch, 0.6); put(ch, x + w * 0.6, z + d * 0.5, top + 0.7); }
    });
    // the bell tower over the last roof, and the city all round, its lamps
    { const r = Rf.ROOFS[6], t = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 3), S.gfx.texMat('#4a3e5e', 'stone', 2, 4)); S.gfx.ink(t, 1.2); put(t, r[0], r[1] + r[3] + 1.8, r[4] + 5);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4, 4), tiles); spire.rotation.y = Math.PI / 4; S.gfx.ink(spire, 1); put(spire, r[0], r[1] + r[3] + 1.8, r[4] + 12);
      const bell = M(new THREE.CylinderGeometry(0.4, 0.8, 1.0, 12, 1, true), '#e8c070', { inkW: 0.6, side: THREE.DoubleSide }); put(bell, r[0], r[1] + r[3] + 1.8, r[4] + 8.2);
      for (const [lx, lz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), S.gfx.glow('#ffd890')); put(lp, r[0] + lx, r[1] + lz, r[4] + 1.1); if (S.gfx.glowSprite) put(S.gfx.glowSprite('#ffc070', 2.2, 0.5), r[0] + lx, r[1] + lz, r[4] + 1.1);
        const post = M(new THREE.CylinderGeometry(0.05, 0.05, 1, 5), '#2a2034', { ink: false }); put(post, r[0] + lx, r[1] + lz, r[4] + 0.5); } }
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = 26 + (i % 4) * 7, h = 6 + (i * 37 % 9), w = 4 + (i % 3) * 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), S.gfx.texMat('#3a3050', 'plaster', 2, 2)); S.gfx.ink(b, 1); put(b, Math.sin(a) * rr, 26 + Math.cos(a) * rr, h / 2 - 4);
      for (let k = 0; k < 2; k++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1), S.gfx.glow('#ffd890')); put(wl, Math.sin(a) * (rr - w / 2 - 0.05), 26 + Math.cos(a) * (rr - w / 2 - 0.05), h - 6 - k * 2.4, a + Math.PI); } }
    // ---- the roofs lived on: a low lip round each, chimney pots, water barrels in a corner, washing strung over the gaps,
    // the spymaster's pigeon coop, weathervanes; and the city round them roofed, not boxes
    Rf.wash = [];
    Rf.ROOFS.forEach(([x, z, w, d, top], i) => {
      for (const [lx, lz, sx, sz] of [[0, -d, w * 2 + 0.3, 0.14], [0, d, w * 2 + 0.3, 0.14], [-w, 0, 0.14, d * 2 + 0.3], [w, 0, 0.14, d * 2 + 0.3]]) { const lip = M(new THREE.BoxGeometry(sx, 0.16, sz), '#4a3a62', { inkW: 0.4 }); put(lip, x + lx, z + lz, top + 0.08); }
      if (i < 6) { const cx = x - w * 0.65, cz = z - d * 0.55; for (let k = 0; k < 2; k++) { const bar = M(new THREE.CylinderGeometry(0.28, 0.3, 0.7, 10), k ? '#6a4a3a' : '#5a3e30', { inkW: 0.5 }); put(bar, cx + k * 0.62, cz, top + 0.35);
          const hoop = M(new THREE.TorusGeometry(0.29, 0.025, 4, 14), '#2a2030', { ink: false }); hoop.rotation.x = Math.PI / 2; put(hoop, cx + k * 0.62, cz, top + 0.5); } }
      if (i < 6 && i % 2 === 0) for (let k = 0; k < 2; k++) { const pot = M(new THREE.CylinderGeometry(0.1, 0.13, 0.4, 8), '#8a5a4a', { ink: false }); put(pot, x + w * 0.6 + (k - 0.5) * 0.24, z + d * 0.5, top + 1.6); }
      if (i < 6 || (i > 6 && i < 10)) { const n = Rf.ROOFS[i + 1], ax = OX + x + w * 0.7, az = z + d, bx = OX + n[0] + n[2] * 0.7, bz = n[1] - n[3], y0 = top + 2.6, y1 = n[4] + 2.6;   // a washing line over the gap
        const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(ax + (bx - ax) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 0.5, az + (bz - az) * u)); }
        S.gfx.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#c8b8d8' })));
        for (let k = 0; k < 4; k++) { const u = 0.2 + k * 0.2, p = pts[Math.round(u * 12)], cl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), new THREE.MeshToonMaterial({ color: ['#e8dcc8', '#c86a8a', '#8aa8d8', '#f0d890'][(i + k) % 4], side: THREE.DoubleSide, gradientMap: S.gfx.gmap }));
          cl.position.set(p.x, p.y - 0.3, p.z); cl.rotation.y = Math.atan2(bx - ax, bz - az) + Math.PI / 2; S.gfx.scene.add(cl); Rf.wash.push({ m: cl, ph: i * 3 + k }); } } });
    { const r = Rf.ROOFS[3], g = new THREE.Group(); put(g, -3.4, 23.2, r[4]);   // Vesper's pigeons, where the curiosity says
      const coop = M(new THREE.BoxGeometry(1.0, 0.8, 1.2), '#6a4a3a', { inkW: 0.6 }); coop.position.y = 0.4; g.add(coop); const rf = M(new THREE.ConeGeometry(0.95, 0.45, 4), '#3a2c5a', { inkW: 0.5 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 1.2); rf.position.y = 1.02; g.add(rf);
      for (let k = 0; k < 4; k++) { const hole = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), new THREE.MeshBasicMaterial({ color: '#1a1020' })); hole.position.set(0.51, 0.55, -0.35 + (k % 2) * 0.7); hole.rotation.y = Math.PI / 2; if (k < 2) g.add(hole); }
      for (let k = 0; k < 3; k++) { const b = new THREE.Group(), bd = M(new THREE.SphereGeometry(0.09, 8, 6), '#a8a8b8', { ink: false }); bd.scale.set(1, 0.9, 1.4); b.add(bd); const hd = M(new THREE.SphereGeometry(0.05, 6, 5), '#8a8a9a', { ink: false }); hd.position.set(0, 0.07, 0.1); b.add(hd); b.position.set(0.2 - k * 0.3, 1.18 + (k % 2) * 0.02, 0.2 - k * 0.15); b.rotation.y = k; g.add(b); } }
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = 26 + (i % 4) * 7, h = 6 + (i * 37 % 9), w = 4 + (i % 3) * 2;   // the city's roofs: pitched, some with a weathervane
      const pr = M(new THREE.ConeGeometry(w * 0.74, 2 + (i % 3), 4), ['#3a2c5a', '#2e2a4a', '#4a3060'][i % 3], { inkW: 0.8 }); pr.rotation.y = Math.PI / 4; put(pr, Math.sin(a) * rr, 26 + Math.cos(a) * rr, h - 4 + (2 + (i % 3)) / 2);
      if (i % 5 === 0) { const vn = M(new THREE.BoxGeometry(0.6, 0.06, 0.06), '#c8a060', { ink: false }); put(vn, Math.sin(a) * rr, 26 + Math.cos(a) * rr, h - 4 + 2 + (i % 3) + 0.6); } }
    { const deco = new THREE.Group(); scene.add(deco); const put = (o, lx, z, y, r) => { o.position.set(OX + lx, y || 0, z); if (r) o.rotation.y = r; deco.add(o); return o; };
    // ---- more on each roof: a skylight with the room's light coming up through it, pots of herbs on the lip, moss and
    // a few slipped slates, a vent pipe; dormers out of the walls below the tops, with a lit window each, so the
    // gaps between are not plain cliffs; puddles on the big roofs (all of it flat or low enough to step over)
    Rf.ROOFS.forEach(([x, z, w, d, top], i) => {
      if (w >= 2.4 && d >= 2.2) { const sx = x - w * 0.42, sz = z + d * 0.5, fw = Math.min(1.4, w * 0.45), fd = Math.min(1.0, d * 0.4);
        const fr = M(new THREE.BoxGeometry(fw + 0.16, 0.18, fd + 0.16), '#3a2a44', { inkW: 0.5 }); put(fr, sx, sz, top + 0.09);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), S.gfx.glow(i % 2 ? '#ffd27a' : '#ffc070', 0.85)); gl.rotation.x = -Math.PI / 2; put(gl, sx, sz, top + 0.185);
        const mul = M(new THREE.BoxGeometry(0.04, 0.03, fd), '#2a2034', { ink: false }); put(mul, sx, sz, top + 0.19); const mul2 = M(new THREE.BoxGeometry(fw, 0.03, 0.04), '#2a2034', { ink: false }); put(mul2, sx, sz, top + 0.19);
        if (S.gfx.glowSprite) put(S.gfx.glowSprite('#ffc070', 1.6, 0.35), sx, sz, top + 0.5); }
      for (let k = 0; k < (i === 6 || i === 10 ? 4 : 2); k++) { const cx = x + (k % 2 ? 1 : -1) * (w - 0.3), cz = z + (k < 2 ? 1 : -1) * (d - 0.3) * (k % 2 ? -1 : 1);   // herbs in pots at the corners
        if (i < 6 && k === 0 && Math.abs(cx - (x - w * 0.65)) < 0.9 && Math.abs(cz - (z - d * 0.55)) < 0.9) continue;
        const pot = M(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10), '#a05a3a', { inkW: 0.4 }); put(pot, cx, cz, top + 0.15);
        for (let j = 0; j < 4; j++) { const lf = M(new THREE.ConeGeometry(0.07, 0.32, 4), j % 2 ? '#4a8a4a' : '#5a9a5a', { ink: false }); lf.rotation.z = (j - 1.5) * 0.35; put(lf, cx + (j - 1.5) * 0.06, cz, top + 0.42); }
        if ((i + k) % 3 === 0) { const fl = M(new THREE.SphereGeometry(0.05, 6, 4), ['#e88aa8', '#f0d890', '#b89aff'][(i + k) % 3], { ink: false }); put(fl, cx, cz + 0.05, top + 0.58); } }
      for (let k = 0; k < 3; k++) { const mx = x + (S.rnd(i * 7 + k) - 0.5) * w * 1.5, mz = z + (S.rnd(i * 7 + k + 3) - 0.5) * d * 1.5;   // moss and slipped slates
        const ms = new THREE.Mesh(new THREE.CircleGeometry(0.35 + S.rnd(i + k * 5) * 0.3, 9), new THREE.MeshToonMaterial({ color: k % 2 ? '#3a4a46' : '#2e3e40' })); ms.rotation.x = -Math.PI / 2; ms.scale.set(1.3, 0.7, 1); put(ms, mx, mz, top + 0.005 + k * 0.001);
        const sl = M(new THREE.BoxGeometry(0.34, 0.03, 0.22), '#2e2448', { inkW: 0.3 }); sl.rotation.z = 0.15; put(sl, mx + 0.5, mz - 0.3, top + 0.02, S.rnd(i + k) * 3); }
      if (i % 3 === 1) { const vp = M(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8), '#5a5a6a', { inkW: 0.4 }); put(vp, x + w * 0.75, z - d * 0.7, top + 0.35); const cap = M(new THREE.ConeGeometry(0.16, 0.14, 8), '#5a5a6a', { ink: false }); put(cap, x + w * 0.75, z - d * 0.7, top + 0.76); }
      if ((i === 6 || i === 10) && 1) for (const [px, pz, sc] of [[-0.35, 0.3, 1.2], [0.4, -0.45, 0.8]]) { const pd = new THREE.Mesh(new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: '#3a3a6a', transparent: true, opacity: 0.5, depthWrite: false })); pd.rotation.x = -Math.PI / 2; pd.scale.set(sc * 1.2, sc * 0.7, 1); put(pd, x + px * w, z + pz * d, top + 0.012); }
      // dormers on the wall facing the way she comes (the -z side), and on the sides of the wider ones
      const dorm = (dx, dz, ry) => { const g = new THREE.Group(); put(g, dx, dz, top - 2.2, ry);
        const bx = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.9), wall); S.gfx.ink(bx, 0.6); bx.position.z = 0.45; g.add(bx);
        const rf = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.6, 4), tiles); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.75); S.gfx.ink(rf, 0.5); rf.position.set(0, 0.9, 0.45); g.add(rf);
        const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), S.gfx.glow((i % 2) ? '#ffd27a' : '#ffb860')); wn.position.set(0, -0.05, 0.91); g.add(wn);
        const sill = M(new THREE.BoxGeometry(0.78, 0.06, 0.12), '#3a2a44', { ink: false }); sill.position.set(0, -0.44, 0.95); g.add(sill); };
      dorm(x + w * 0.35, z - d, Math.PI); if (w >= 3) dorm(x + w, z + d * 0.2, Math.PI / 2); if (w >= 3 && i !== 6) dorm(x - w, z - d * 0.3, -Math.PI / 2);
    });
    // and all of it standing on something: the streets ten metres down, cobbled, lamplit, a tree here and there, handcarts
    // left out for the night; and the town going on street after street past the first houses
    { const T = S.town, G0 = -4.2, near = [], R = k => S.rnd(k + 880); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = 26 + (i % 4) * 7; near.push([Math.sin(a) * rr, 26 + Math.cos(a) * rr, 4 + (i % 3) * 2]); }
      const roof = (x, z, m) => Rf.ROOFS.some(r => Math.abs(x - r[0]) < r[2] + m && Math.abs(z - r[1]) < r[3] + m), taken = (x, z, m) => roof(x, z, m) || near.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] * 0.7 + m), gy = (X, z) => { const d = Math.max(0, Math.hypot(X - OX, (z - 40) * 0.8) - 40); return G0 - Math.min(4, d * 0.06) + (S.noise2(X * 0.05, z * 0.05) - 0.5) * Math.min(1.6, d * 0.1); };
      T.land(OX, 40, gy, 240, 270, { a: '#5e5888', b: '#46406c' });
      const hs = T.rows(OX - 92, OX + 92, -66, 146, { y: (x, z) => gy(x, z) - 0.2, step: 10.4, street: 19, seed: 27, lit: 0.45, s: 0.92, far: (X, z) => Math.hypot(X - OX, z - 40) > 74, keep: (X, z) => { const x = X - OX; return !taken(x, z, 5.5) && !(Math.abs(x) < 15 && z > -14 && z < 100) && Math.hypot(x, z - 40) < 108; } }); T.houses(hs, { seed: 6 });
      const la = [], tr = [], P = S.decor.painter(); for (let k = 0; k < 90; k++) { const x = (R(k) - 0.5) * 84, z = -22 + R(k + 100) * 128; if (taken(x, z, 1.4) || hs.some(h => Math.hypot(h.x - OX - x, h.z - z) < 5.5)) continue; if (k % 4) { if (!la.some(q => Math.hypot(q[0] - OX - x, q[2] - z) < 9)) la.push([OX + x, gy(OX + x, z), z]); } else if (k % 8) tr.push([OX + x, gy(OX + x, z), z, 0.8 + R(k + 7) * 0.4]); else { P.at(OX + x, gy(OX + x, z), z, R(k + 3) * 6); P.box('#7a5a48', 1.1, 0.3, 1.9, 0, 0.7, 0); for (const s of [-1, 1]) { P.add(new THREE.TorusGeometry(0.42, 0.07, 5, 12), '#4a3830', s * 0.64, 0.42, 0.2, { ry: Math.PI / 2 }); P.box('#4a3830', 0.08, 0.08, 1.4, s * 0.4, 0.56, 1.5, { rx: 0.3 }); } for (let j = 0; j < 5; j++) P.ball(['#c87a5a', '#d8b060', '#7a9a6a'][j % 3], 0.24, -0.3 + (j % 3) * 0.3, 0.95, -0.5 + j * 0.22); } }
      T.lamps(la); T.trees(tr); P.box('#46406c', 0.02, 0.02, 0.02, 0, 0, 0).done({ cast: false, inkW: 0.4 }); }
    // the houses round about, no longer blank: rows of windows on the faces she can see (most lit, some shuttered), a
    // band of stone under the eaves, timbers, a chimney, a dormer in the pitch of the roof
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = 26 + (i % 4) * 7, h = 6 + (i * 37 % 9), w = 4 + (i % 3) * 2, bx = Math.sin(a) * rr, bz = 26 + Math.cos(a) * rr, top = h - 4, rh = 2 + (i % 3), near = Rf.ROOFS.some(r => Math.abs(bx - r[0]) < w / 2 + r[2] + 4 && Math.abs(bz - r[1]) < w / 2 + r[3] + 4);   /* close to the roofs she runs: nothing standing out of it for the camera to back into */
      const band = M(new THREE.BoxGeometry(w + 0.3, 0.3, w + 0.3), '#6a5c86', { inkW: 0.5 }); put(band, bx, bz, top - 0.1);
      for (const [nx, nz] of [[bx > 0 ? -1 : 1, 0], [0, bz > 26 ? -1 : 1]]) { const ry = Math.atan2(nx, nz), n = Math.floor(w / 1.7), side = (t, y, o, e) => put(o, bx + nx * (w / 2 + e) + nz * t, bz + nz * (w / 2 + e) - nx * t, y, ry);
        for (const s of [-1, 1]) side(s * (w / 2 - 0.12), top - h / 2, M(new THREE.BoxGeometry(0.22, h, 0.08), '#2a2038', { ink: false }), 0.03);
        for (let row = 0; row < 3; row++) { const y = top - 1.5 - row * 2.1; if (y < -7) break; side(0, y + 1.02, M(new THREE.BoxGeometry(w, 0.1, 0.07), '#2a2038', { ink: false }), 0.03);
          for (let k = 0; k < n; k++) { const t = (k - (n - 1) / 2) * 1.6, lit = S.rnd(i * 13 + k * 5 + row * 3 + (nx ? 40 : 0)); if (lit < 0.12) continue;
            side(t, y, M(new THREE.BoxGeometry(0.92, 1.22, 0.08), '#2a2038', { ink: false }), 0.05); side(t, y, new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), lit > 0.42 ? S.gfx.glow(lit > 0.75 ? '#ffd890' : '#ffb868') : S.gfx.glow('#34305e')), 0.11);
            side(t, y, M(new THREE.BoxGeometry(0.05, 1.0, 0.03), '#2a2038', { ink: false }), 0.12); side(t, y - 0.66, M(new THREE.BoxGeometry(1.0, 0.08, 0.2), '#7a6c96', { ink: false }), 0.12);
            if (lit > 0.86) side(t, y - 0.56, M(new THREE.BoxGeometry(0.8, 0.16, 0.18), ['#c86a8a', '#5a9a5a', '#d8a850'][k % 3], { ink: false }), 0.18); } }
        if (near) continue; const dn = new THREE.Group(); dn.add(M(new THREE.BoxGeometry(0.95, 0.9, 1.0), '#5a4e6e', { inkW: 0.5 })); const dr = M(new THREE.ConeGeometry(0.8, 0.5, 4), '#2e2448', { inkW: 0.4 }); dr.rotation.y = Math.PI / 4; dr.position.y = 0.7; dn.add(dr); const dw = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.55), S.gfx.glow('#ffd27a')); dw.position.z = 0.52; dn.add(dw);
        side(0, top + rh * 0.3, dn, -w * 0.17); }
      if (near) continue; const ch = M(new THREE.BoxGeometry(0.55, 1.7, 0.55), '#5a4a5e', { inkW: 0.5 }); put(ch, bx + w * 0.2, bz + w * 0.18, top + rh * 0.62); const cp = M(new THREE.BoxGeometry(0.72, 0.14, 0.72), '#7a6a7e', { ink: false }); put(cp, bx + w * 0.2, bz + w * 0.18, top + rh * 0.62 + 0.9); }
    // and somebody's evening left out on each roof she crosses: a telescope on its legs, chairs and a table with a candle,
    // a mattress of cushions for looking at stars, beehives (all against an edge, out of her way)
    const tele = (x, z, y) => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, l = M(new THREE.CylinderGeometry(0.025, 0.03, 1.0, 5), '#6a4a3a', { ink: false }); l.position.set(Math.sin(a) * 0.2, 0.47, Math.cos(a) * 0.2); l.rotation.set(-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); g.add(l); } const t = M(new THREE.CylinderGeometry(0.1, 0.07, 0.95, 10), '#d8a850', { inkW: 0.5 }); t.rotation.x = 0.85; t.position.y = 1.1; g.add(t); const r = M(new THREE.TorusGeometry(0.1, 0.025, 5, 12), '#8a5a3a', { ink: false }); r.position.set(0, 1.38, 0.33); r.rotation.x = -0.7; g.add(r); put(g, x, z, y, 0.8); };
    const cosy = (x, z, y) => { const g = new THREE.Group(), t = M(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12), '#8a5a3a', { inkW: 0.4 }); t.position.y = 0.5; g.add(t); const lg = M(new THREE.CylinderGeometry(0.04, 0.06, 0.5, 6), '#5a3a2a', { ink: false }); lg.position.y = 0.25; g.add(lg); const cd = M(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 7), '#fff0d8', { ink: false }); cd.position.y = 0.59; g.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), S.gfx.glow('#ffd890')); fl.position.y = 0.7; g.add(fl);
      for (const s of [-1, 1]) { const st = M(new THREE.BoxGeometry(0.34, 0.06, 0.34), '#7a4a3a', { inkW: 0.4 }); st.position.set(s * 0.55, 0.3, 0); g.add(st); const bk = M(new THREE.BoxGeometry(0.05, 0.45, 0.34), '#7a4a3a', { inkW: 0.4 }); bk.position.set(s * 0.71, 0.5, 0); g.add(bk); const cu = M(new THREE.BoxGeometry(0.3, 0.07, 0.3), s > 0 ? '#c86a8a' : '#6a8ac8', { ink: false }); cu.position.set(s * 0.55, 0.36, 0); g.add(cu); } put(g, x, z, y, 0.4); };
    const nest = (x, z, y) => { const g = new THREE.Group(), rug = M(new THREE.BoxGeometry(1.5, 0.03, 1.0), '#6a3a6a', { inkW: 0.3 }); rug.position.y = 0.02; g.add(rug); ['#c86a8a', '#d8a850', '#6a8ac8', '#5a9a8a'].forEach((c, k) => { const m = M(new THREE.SphereGeometry(0.22, 9, 7), c, { inkW: 0.3 }); m.scale.set(1.15, 0.5, 0.9); m.position.set(-0.48 + k * 0.33, 0.13, 0.25 - (k % 2) * 0.35); g.add(m); }); put(g, x, z, y, 0.2); };
    const hive = (x, z, y) => { for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { const b = M(new THREE.BoxGeometry(0.5 - j * 0.02, 0.24, 0.5 - j * 0.02), ['#e8d8a8', '#d8b868', '#e8c888'][j], { inkW: 0.4 }); put(b, x + k * 0.68, z, y + 0.13 + j * 0.25); } };
    { const T = i => Rf.ROOFS[i], e = (i, sx, sz) => [T(i)[0] + sx * (T(i)[2] - 0.7), T(i)[1] + sz * (T(i)[3] - 0.7), T(i)[4]]; tele(...e(1, 1, 0.7)); cosy(...e(2, 1, -0.2)); hive(...e(3, 0.55, 1)); nest(...e(5, 0.7, -0.75)); tele(...e(6, 1, 0.2)); cosy(...e(6, 1, -0.45)); nest(...e(6, -1, -0.35)); cosy(...e(8, 0.9, 0.5)); hive(...e(10, 0.75, 0.3)); }
    S.gfx.mergeStatic(deco); }
    // paper lanterns let go from the streets below, drifting up over the city
    if (S.gfx.glowSprite) { Rf.sky = []; for (let i = 0; i < 16; i++) { const g = S.gfx.glowSprite(['#ffb060', '#ffd890', '#ff9a7a'][i % 3], 1.1, 0.8); S.gfx.scene.add(g); Rf.sky.push({ g, a: S.rnd(i) * 6.28, r: 17 + S.rnd(i + 20) * 26, ph: S.rnd(i + 40) }); } }
    // Vesper's ring: a faint violet circle at his feet so she can find him in the dark
    Rf.vring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.85, 32), new THREE.MeshBasicMaterial({ color: '#8a6aff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); Rf.vring.rotation.x = -Math.PI / 2; S.gfx.scene.add(Rf.vring);
  };

  // ---------------------------------------------------------------- Vesper, going on ahead
  Rf.vI = 0;   // the roof he is on
  Rf.vesperTick = function (dt) {
    const v = A().npcs.find(n => n.id === 'vesper'), p = A().player; if (!v || v.hidden) return;
    const r = Rf.ROOFS[Rf.vI], want = V(OX + r[0], r[4], r[1]);
    if (Rf.hop) {   // across the gap as a shadow: he fades, a smear of dark crosses, he is there
      Rf.hop.t += dt; const k = Math.min(1, Rf.hop.t / 0.7); v.pos.lerpVectors(Rf.hop.from, want, k); v.pos.y += Math.sin(k * Math.PI) * 1.2; v.yFix = v.pos.y;
      v.fig.group.visible = k > 0.85 || k < 0.15; if (Math.random() < dt * 40) S.fx.mote(V(v.pos.x, v.pos.y + 1, v.pos.z), '#140c24', 0.5, 0.6);
      if (k >= 1) { Rf.hop = null; v.fig.group.visible = true; } }
    else { v.yFix = r[4]; v.pos.y = r[4]; if (Math.random() < dt * 5) S.fx.mote(V(v.pos.x + (Math.random() - 0.5), v.pos.y + 0.2, v.pos.z + (Math.random() - 0.5)), '#1a1030', 0.4, 0.9); }   // shadows that move on their own
    if (Rf.vring) { Rf.vring.position.set(v.pos.x, v.pos.y + 0.03, v.pos.z); Rf.vring.visible = !Rf.fight; Rf.vring.material.opacity = 0.4 + Math.sin((S.now || 0) * 3) * 0.2; }
    if (!Rf.active || Rf.fight || S.story.busy) return; Rf.since = (Rf.since || 0) + dt;
    // he goes on when she has caught him up
    const d = Math.hypot(p.pos.x - v.pos.x, p.pos.z - v.pos.z); v.yaw = Math.atan2(p.pos.x - v.pos.x, p.pos.z - v.pos.z);
    if (!Rf.hop && d < 4.5 && Rf.vI < Rf.LAST && !p.air && Rf.since > 1.2) {   /* (not the moment the talking stops) */ Rf.wait = (Rf.wait || 0) + dt; if (Rf.wait > 0.6) { Rf.wait = 0; Rf.hop = { t: 0, from: v.pos.clone() }; Rf.vI++; S.audio.sfx('swing'); S.story.event('vesperHop', Rf.vI); } }
    if (d > 15 && !Rf.toldFar) { Rf.toldFar = true; S.story.event('roofFar'); }
    // where she last stood safely, for a fall
    const rr = Rf.roofAt(p.pos.x, p.pos.z); if (rr && !p.air && Math.abs(p.pos.y - rr[4]) < 0.1) Rf.lastRoof = rr;
    if (rr === Rf.ROOFS[6] && !p.air && Rf.vI === 6 && !Rf.hop) S.story.event('roofArrive');
  };

  // ---------------------------------------------------------------- glasslings
  const gm = () => S.gfx.mat('#1a1230', { emissive: '#2a1450', ei: 0.7 });
  function glassModel() {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const torso = M(new THREE.IcosahedronGeometry(0.42, 0), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 1 }); torso.scale.set(0.9, 1.3, 0.8); torso.position.y = 1.0; body.add(torso);
    const head = M(new THREE.OctahedronGeometry(0.22, 0), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 1 }); head.position.y = 1.65; body.add(head);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), S.gfx.glow('#c8a8ff').clone()); core.position.set(0, 1.05, 0.25); body.add(core);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), S.gfx.glow('#ffffff')); eye.position.set(0, 1.68, 0.18); body.add(eye);
    const arms = [-1, 1].map(sd => { const a = M(new THREE.ConeGeometry(0.09, 1.1, 4), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 0.8 }); a.position.set(sd * 0.45, 1.05, 0.1); a.rotation.set(-0.6, 0, sd * 0.3); body.add(a); return a; });
    const legs = [-1, 1].map(sd => { const l = M(new THREE.ConeGeometry(0.1, 0.8, 4), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 0.8 }); l.rotation.x = Math.PI; l.position.set(sd * 0.2, 0.4, 0); body.add(l); return l; });
    g.userData = { body, arms, legs, core }; return g;
  }
  // an arena: where glasslings fight (the last roof, or the north wall): its floor, how it holds them, who is counted
  Rf.ROOF_ARENA = { y: () => Rf.ROOFS[6][4], clamp: (x, z) => { const c = Rf.clamp(x, z); return [c[0], c[1], c[0] !== x || c[1] !== z]; }, foes: () => Rf.foes };
  Rf.spawn = function (lx, z, arena, ox) {
    arena = arena || Rf.ROOF_ARENA; const g = glassModel(); S.gfx.scene.add(g);
    const w = { id: 'w' + A().wolves.length, kind: 'glassling', mod: Rf, arena, g, pos: V((ox == null ? OX : ox) + lx, arena.y(), z), yaw: 0, hp: 2, maxHp: 2, state: 'climb', t: 0, st: 0, aggro: true, aimY: 1, h: 1.7, size: 0.9, shards: null };
    A().wolves.push(w); arena.foes().push(w); return w;
  };
  Rf.glassModel = glassModel;
  Rf.updateFoe = function (w, dt) {
    const p = A().player, g = w.g, U = g.userData, ar = w.arena || Rf.ROOF_ARENA, fy = ar.y(); w.t += dt; const el = w.t - w.st;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz); w.parryWin = false;
    const wind = 0.7 * S.diff().windup, coil = Math.max(0.7, 0.9 * S.diff().windup);   // (and the spin is always long enough coming to run out from under)
    if (w.state === 'climb') { g.position.y = fy - 1.8 + Math.min(1, el / 0.9) * 1.8; if (el > 0.9) { w.state = 'stalk'; w.st = w.t; } }
    else if (w.state === 'stalk') { w.yaw = S.dampAng(w.yaw, face, 7, dt); if (d > 1.9) { const sp = 3.0; w.pos.x += dx / d * sp * dt; w.pos.z += dz / d * sp * dt; }
      if (d < 2.6 && el > 1.0 + (parseInt(w.id.slice(1)) % 3) * 0.35 && !A().wolves.some(q => q !== w && (q.kind === 'glassling' || q.vault) && A().attacking(q))) if (whirls(w)) { w.state = 'coil'; w.st = w.t; w.sore = false; w.yaw0 = w.yaw; S.fx.warn(w, coil, { col: '#ffb040' }); S.fx.zone(w, coil, WHIRL); A().tellGold(); S.audio.sfx('whet'); } else { w.state = 'windup'; w.st = w.t; S.fx.warn(w, wind); S.audio.sfx('draw'); } }   // one at a time
    else if (w.state === 'windup') { w.yaw = S.dampAng(w.yaw, face, 10, dt); U.arms.forEach((a, i) => { a.rotation.x = -0.6 - Math.min(1, el / wind) * 1.6; }); if (el > wind - 0.3) w.parryWin = true;
      if (el > wind) { w.state = 'strike'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); } }
    else if (w.state === 'strike') { if (el < 0.1) w.parryWin = true; U.arms.forEach(a => { a.rotation.x = -2.2 + Math.min(1, el / 0.2) * 2.6; }); if (el < 0.2) { w.pos.x += Math.sin(w.yaw) * 6 * dt; w.pos.z += Math.cos(w.yaw) * 6 * dt; }
      if (!w.hitDone && el > 0.12) { w.hitDone = true; if (d < 1.7 && (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d > 0.4 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(Math.sin(w.yaw), Math.cos(w.yaw)); }
      if (el > 0.45) { w.state = 'stalk'; w.st = w.t; U.arms.forEach(a => { a.rotation.x = -0.6; }); } }
    // the other thing it does, when it has been cut and lived, or every so often: it folds down, winds itself round, its arms
    // out like shears, and then it is all edges, all the way round. There is no parrying that and no getting behind it: back
    // off the disc of light on the floor, or roll out through it, and then it is spun out, and cannot lift its arms
    else if (w.state === 'coil') { const k = S.brig.ease.anticip(el / coil); w.yaw = w.yaw0 - 1.7 * k; U.body.position.y = -0.3 * k; U.body.rotation.x = 0.18 * k; U.arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.set(-0.6 + 0.5 * k, 0, sd * (0.3 + 1.2 * k)); a.position.x = sd * (0.45 + 0.3 * k); }); if (Math.random() < dt * 30) { const a = w.t * 9; S.fx.mote(V(w.pos.x + Math.sin(a) * 1.1, fy + 0.7, w.pos.z + Math.cos(a) * 1.1), '#ffe0a0', 0.14, 0.3); }
      if (el > coil) { w.state = 'whirl'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('whirl'); S.fx.slash(w.pos, w.yaw0, { a0: -1.7, a1: -1.7 + Math.PI * 1.98, tilt: 0, r0: 0.8, r1: WHIRL - 0.1, y: 0.85, dur: 0.2, col: '#c8a8ff' }); S.fx.shockwave(V(w.pos.x, fy + 0.08, w.pos.z), '#e0c8ff', WHIRL, 0.4); } }
    else if (w.state === 'whirl') { const k = Math.min(1, el / 0.36); w.yaw = w.yaw0 - 1.7 + S.brig.ease.snap(k) * Math.PI * 4; U.body.position.y = -0.15; U.body.rotation.x = 0;
      if (!w.hitDone && el < 0.26 && A().swept(-1.7, Math.PI * 1.98, el / 0.2, S.angDiff(w.yaw0, face)) && d < WHIRL && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry' && !p.air) { w.hitDone = true; A().hurtPlayer(dx / d, dz / d, { k: 1.35 }); }
      if (el > 0.4) { w.state = 'spent'; w.st = w.t; } }
    else if (w.state === 'spent') { const k = Math.max(0, 1 - el / SPENT); U.body.position.y = -0.18 * Math.min(1, k * 3); U.body.rotation.x = 0.35 * Math.min(1, k * 3); U.body.rotation.z = Math.sin(w.t * 9) * 0.16 * k; w.yaw += Math.sin(w.t * 6) * dt * 1.5 * k; U.arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.set(-0.1 + Math.sin(w.t * 7 + i) * 0.15 * k, 0, sd * 0.12); a.position.x = sd * 0.45; });
      if (el > SPENT) { w.state = 'stalk'; w.st = w.t; unfold(U); } }
    else if (w.state === 'stagger' || w.state === 'bound' || w.state === 'hurt') { A().thrown(w, dt, 5.8, ar.clamp); if (w.state === 'bound' || w.state === 'stagger') U.body.rotation.z = Math.sin(w.t * 30) * (w.state === 'bound' ? 0.08 : 0.15);
      if (w.state !== 'bound') { const k = Math.max(0, 1 - Math.max(0, el) / 0.32) * Math.min(1.5, w.hitW || 1), sn = Math.sin(w.yaw), cs = Math.cos(w.yaw), hx = w.kx0 || 0, hz = w.kz0 || 0; U.body.rotation.x = (hx * sn + hz * cs) * 0.5 * k; if (w.state === 'hurt') U.body.rotation.z = -(hx * cs - hz * sn) * 0.5 * k + Math.sin(w.t * 34) * 0.06 * k; U.arms.forEach((a, i) => { a.rotation.x = -0.6 - 0.9 * k; a.rotation.z = (i ? 1 : -1) * (0.3 + 0.7 * k); }); }   // bent the way the blow sent it, its arms flung up
      if (el > (w.state === 'bound' ? 2.2 : w.state === 'stagger' ? 1.1 : 0.3)) { w.state = 'stalk'; w.st = w.t; unfold(U); if (w.bind) { S.gfx.scene.remove(w.bind); w.bind = null; } } }
    else if (w.state === 'shattered') {   // the shards crawl back together, unless the light gets them
      const k = S.clamp((el - 2.4) / 1.2, 0, 1);
      const fl = Math.min(1, el / 0.3); w.shards.forEach(s => { if (fl < 1) { s.m.position.lerpVectors(s.from, s.out, 1 - (1 - fl) * (1 - fl)); s.m.position.y += Math.sin(fl * Math.PI) * 0.45; s.m.rotation.x += dt * 14; } else s.m.position.lerpVectors(s.out, w.pos.clone().setY(fy + 0.2), k * k); s.m.rotation.y += dt * 4; });   // flung the way the blow went; then, slowly, back
      const lit = S.ash.wardNear(w.pos, 2.4) || w.broken;   // a ward's light over the shards (or Thane's word) and they are gone for good
      if (lit) goneForGood(w);
      else if (k >= 1) { w.shards.forEach(s => S.gfx.scene.remove(s.m)); w.shards = null; w.hp = 2; w.state = 'stalk'; w.st = w.t; w.sore = false; unfold(U); g.visible = true; w.noTarget = false; S.fx.burst(V(w.pos.x, fy + 1, w.pos.z), ['#8a5aff', '#1a1230'], 16, 2.5, 0.2, { life: 0.5 }); S.audio.sfx('ashRise'); S.story.event('glassReform', w); } }
    else if (w.state === 'dead') { if (!w.gone && el > 0.3) { w.gone = true; S.gfx.scene.remove(g); } return; }
    // stay on the roof
    const c = ar.clamp(w.pos.x, w.pos.z); w.pos.x = c[0]; w.pos.z = c[1]; w.pos.y = fy;
    if (w.state !== 'climb') g.position.set(w.pos.x, w.pos.y, w.pos.z); else { g.position.x = w.pos.x; g.position.z = w.pos.z; }
    g.rotation.y = w.yaw; w.warned = w.state === 'windup' || w.state === 'coil'; U.core.material.color.set(w.state === 'windup' ? '#ffffff' : w.state === 'coil' || w.state === 'whirl' ? '#ffd070' : '#c8a8ff');
    U.legs.forEach((l, i) => { l.rotation.z = (w.state === 'stalk' && d > 1.9) ? Math.sin(w.t * 14 + i * Math.PI) * 0.4 : 0; });
  };
  const WHIRL = 2.35, SPENT = 1.0, unfold = U => { U.body.position.y = 0; U.body.rotation.set(0, 0, 0); U.arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.set(-0.6, 0, sd * 0.3); a.position.x = sd * 0.45; }); };
  Rf.WHIRL = WHIRL; Rf.turnN = 0;
  // which of the two it is: one she has cut and let live always spins; else every third turn, whichever of them has it
  function whirls(w) { if (w.sore) return true; if (w.next) { const n = w.next; w.next = null; return n === 'whirl'; } return ++Rf.turnN % 3 === 0; }
  function goneForGood(w) { w.state = 'dead'; w.dead = true; w.st = w.t; w.shards.forEach(s => { S.fx.burst(s.m.position, ['#c8a8ff', '#ffffff', '#ffe8a0'], 10, 2, 0.15, { life: 0.5 }); S.gfx.scene.remove(s.m); }); S.audio.sfx('crumble'); S.story.event('glassDead', w); }
  Rf.onParry = function (w, p) { w.state = 'stagger'; w.st = w.t; w.struck = null; S.fx.unwarn(w); const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; w.kx = dx / d * 4; w.kz = dz / d * 4; w.kx0 = dx / d; w.kz0 = dz / d; w.hitW = 1; };
  Rf.hurt = function (w, dmg, nx, nz, o) {
    if (w.dead || w.state === 'shattered' || w.state === 'climb') return false;
    w.hp -= dmg; S.fx.flash(w.g, 0.09); if (!(o && o.kb)) S.audio.sfx('hit'); S.fx.burst(V(w.pos.x, w.pos.y + 1.1, w.pos.z), ['#c8a8ff', '#ffffff'], 8, 3, 0.12, { life: 0.3 }); const kw = o && o.kb ? o.kb / 5 : 1;
    if (w.hp > 0) { if (w.bind) { S.gfx.scene.remove(w.bind); w.bind = null; } S.fx.unwarn(w); w.state = 'hurt'; w.st = w.t; w.sore = true; w.struck = null; w.kx0 = nx; w.kz0 = nz; w.hitW = kw; w.kx = nx * 4.2 * kw; w.kz = nz * 4.2 * kw; return true; }   // (thrown as hard as the blow)
    // shattered: the body flies into shards on the roof
    const ar = w.arena || Rf.ROOF_ARENA, fy = ar.y(); w.state = 'shattered'; w.st = w.t; w.g.visible = false; w.noTarget = true; S.fx.unwarn(w); if (S.cam.lock === w) S.cam.lock = null; S.audio.sfx('crumble');
    if (w.bind) { S.gfx.scene.remove(w.bind); w.bind = null; }
    w.shards = [0, 1, 2].map(i => { const a = i / 3 * Math.PI * 2 + Math.random(), m = M(new THREE.ConeGeometry(0.12, 0.45, 4), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 0.8 }); m.position.set(w.pos.x, fy + 0.6, w.pos.z); S.gfx.scene.add(m);
      const out = V(w.pos.x + Math.sin(a) * (0.6 + Math.random() * 0.5) + nx * 0.7 * kw, fy + 0.2, w.pos.z + Math.cos(a) * (0.6 + Math.random() * 0.5) + nz * 0.7 * kw); const cl = ar.clamp(out.x, out.z); out.x = cl[0]; out.z = cl[1]; return { m, out, from: V(w.pos.x, fy + 0.9, w.pos.z) }; }); S.fx.chips(V(w.pos.x, fy + 1.1, w.pos.z), 'glass', 16, 3.6 + kw, V(nx, 0.3, nz), fy);
    S.fx.burst(V(w.pos.x, fy + 1, w.pos.z), ['#c8a8ff', '#1a1230', '#ffffff'], 24, 4, 0.2, { life: 0.6 }); S.story.event('glassShatter', w); if (w.broken) goneForGood(w); return true;
  };
  // Vesper's shadows: every few seconds they pin one glassling where it stands
  Rf.fightTick = function (dt) {
    if (!Rf.fight) return; Rf.bindT = (Rf.bindT || 4) - dt; if (Rf.bindT > 0) return; Rf.bindT = 6 + Math.random() * 2; Rf.bindOne(Rf.foes);
  };
  Rf.bindOne = function (foes) {
    const p = A().player, live = foes.filter(w => !w.dead && (w.state === 'stalk' || w.state === 'windup' || w.state === 'coil')).sort((a, b) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) - Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z));
    const w = live[0]; if (!w) return; S.fx.unwarn(w); unfold(w.g.userData); w.state = 'bound'; w.st = w.t; w.kx = w.kz = 0;
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 20), new THREE.MeshBasicMaterial({ color: '#0e0818', transparent: true, opacity: 0.85 })); b.rotation.x = Math.PI / 2; b.position.set(w.pos.x, w.pos.y + 0.9, w.pos.z); S.gfx.scene.add(b); w.bind = b;
    S.fx.burst(b.position, ['#0e0818', '#4a3a7a'], 14, 2, 0.25, { life: 0.6 }); S.audio.sfx('thud'); S.story.event('vesperBind', w);
  };
  // ---------------------------------------------------------------- the chase: one glassling with Vesper's report, roof to roof
  Rf.startChase = function () {
    const g = glassModel(); S.gfx.scene.add(g); const r = Rf.ROOFS[6]; Rf.chase = { i: 6, g, pos: V(OX + r[0], r[4], r[1] + r[3] - 1.5), hop: null, t: 0 };
    const pk = M(new THREE.BoxGeometry(0.3, 0.2, 0.22), '#c8a060', { inkW: 0.4 }); pk.position.set(0.35, 1.1, 0.2); g.add(pk); g.position.copy(Rf.chase.pos);
  };
  Rf.chaseTick = function (dt) {
    const c = Rf.chase; if (!c || c.done) return; const p = A().player; c.t += dt; const g = c.g, U = g.userData;
    if (c.hop) { c.hop.t += dt; const k = Math.min(1, c.hop.t / 0.75), r = Rf.ROOFS[c.i], to = V(OX + r[0], r[4], r[1]); c.pos.lerpVectors(c.hop.from, to, k); c.pos.y += Math.sin(k * Math.PI) * 2.2; if (k >= 1) c.hop = null; }
    else if (!S.story.busy) { const d = Math.hypot(p.pos.x - c.pos.x, p.pos.z - c.pos.z), pr = Rf.roofAt(p.pos.x, p.pos.z), pi = pr ? Rf.ROOFS.indexOf(pr) : -1;
      if (c.i < Rf.ROOFS.length - 1 && (d < 6 || pi >= c.i) && c.t > 0.6) { c.from = c.i; c.i++; c.hop = { t: 0, from: c.pos.clone() }; c.t = 0; S.audio.sfx('crack'); }
      else if (c.i === Rf.ROOFS.length - 1 && pi === c.i && !p.air) { c.done = true; S.story.event('chaseCornered'); } }
    g.position.copy(c.pos); g.rotation.y = Math.atan2(p.pos.x - c.pos.x, p.pos.z - c.pos.z) + (c.hop ? Math.PI : 0); U.legs.forEach((l, i) => { l.rotation.x = Math.PI + Math.sin(S.now * 14 + i * Math.PI) * 0.5; }); if (Math.random() < dt * 20) S.fx.mote(V(c.pos.x, c.pos.y + 1, c.pos.z), '#c8a8ff', 0.2, 0.4);
  };
  Rf.endChase = function () { if (Rf.chase && Rf.chase.g) S.gfx.scene.remove(Rf.chase.g); };
  Rf.tick = function (dt) { for (const l of Rf.sky || []) { const k = ((S.now || 0) * 0.013 + l.ph) % 1, a = l.a + k * 0.5; l.g.position.set(OX + Math.sin(a) * l.r, -4 + k * 34, 40 + Math.cos(a) * l.r * 1.7); l.g.material.opacity = 0.8 * Math.min(1, k * 6, (1 - k) * 4); } if (Rf.wash) { const t = S.now || 0; for (const w of Rf.wash) w.m.rotation.x = Math.sin(t * 2.3 + w.ph) * 0.28 * (0.6 + S.wind(t)); } for (const w of A().wolves) if (w.bind && !w.dead) w.bind.position.set(w.pos.x, w.pos.y + 0.9, w.pos.z); if (!Rf.built) return; Rf.vesperTick(dt); Rf.fightTick(dt); Rf.chaseTick(dt); };
})(window.SH);
