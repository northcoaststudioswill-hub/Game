'use strict';
// Starhaven (3D): the north of the Winter Wood, past where the hills used to close it in. A path leaves the road and
// climbs through the pines to Father's hunting hut; beyond it the Frozen Tarn in its bowl, an islet with a cairn, a
// boat caught in the ice, the frozen fall the creek comes down from; deer on the far shore, who do not stay; and a
// ridge in the north-east with the whole wood, the village's lights and the Horizon to look at. None of it needed.
(function (S) {
  const N = S.north = { built: false, deer: [], seen: false };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  N.SPOTS = { door: [72, 76.3], block: [76.6, 71.6], hole: [93, 99], boat: [88.5, 88], cairn: [105, 91], fall: [101, 110.2], ridge: [126, 115] };
  N.build = function () {
    if (N.built) return; N.built = true; const W = S.world, scene = S.gfx.scene, D = S.decor, T = W.TARN, hAt = (x, z) => W.height(x, z); const n0 = scene.children.length;
    const put = (o, x, z, ry, y) => { o.position.set(x, y == null ? hAt(x, z) : y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
    // ---- Father's hut: logs, a snow-loaded roof, a cold chimney, the door facing the tarn
    { const g = new THREE.Group(); put(g, W.HUT.x, W.HUT.z, 0, 0.15);
      const body = M(new THREE.BoxGeometry(4.4, 2.4, 3.6), '#6a4a34'); body.position.y = 1.2; g.add(body);
      for (let i = 0; i < 5; i++) { const lg = M(new THREE.CylinderGeometry(0.17, 0.17, 4.7, 7), '#5a3c28', { ink: false }); lg.rotation.z = Math.PI / 2; lg.position.set(0, 0.3 + i * 0.47, 1.82); g.add(lg); }
      const sh = new THREE.Shape(); sh.moveTo(-2.6, 0); sh.lineTo(0, 1.9); sh.lineTo(2.6, 0); sh.lineTo(-2.6, 0);
      const roof = M(new THREE.ExtrudeGeometry(sh, { depth: 4.3, bevelEnabled: false }), '#f4f6ff'); roof.position.set(0, 2.4, -2.15); g.add(roof);
      const eave = M(new THREE.BoxGeometry(5.3, 0.14, 4.4), '#4a3020', { ink: false }); eave.position.y = 2.38; g.add(eave);
      const door = M(new THREE.BoxGeometry(1.0, 1.8, 0.1), '#4a3020', { inkW: 0.6 }); door.position.set(0, 0.9, 1.84); g.add(door); N.door = door;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshBasicMaterial({ color: '#2a2a4a' })); win.position.set(1.35, 1.4, 1.83); g.add(win);
      const chim = M(new THREE.BoxGeometry(0.7, 1.6, 0.7), '#8a88a8'); chim.position.set(-1.3, 3.5, -0.6); g.add(chim);
      for (let i = 0; i < 6; i++) { const ic = M(new THREE.ConeGeometry(0.05, 0.3 + (i % 3) * 0.15, 4), '#d8f0ff', { ink: false }); ic.rotation.x = Math.PI; ic.position.set(-2.2 + i * 0.9, 2.2 - (i % 3) * 0.07, 2.18); g.add(ic); }
      W.box(W.HUT.x, W.HUT.z, 2.3, 1.9, 0, 4);
      // the woodpile under its own little roof of snow, the block and the axe left in it, a rack for skins
      const logs = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) logs.push({ x: W.HUT.x - 3.9, y: 0.35 + r * 0.3, z: W.HUT.z - 1.2 + k * 0.32 + r * 0.16, rz: Math.PI / 2 });
      D.inst(new THREE.CylinderGeometry(0.15, 0.15, 1.1, 6), '#7a5a3a', logs, { ink: false }); const cap = M(new THREE.BoxGeometry(1.2, 0.14, 2.2), '#f4f6ff', { ink: false }); put(cap, W.HUT.x - 3.9, W.HUT.z - 0.4, 0, 1.25); W.box(W.HUT.x - 3.9, W.HUT.z - 0.4, 0.6, 1.1, 0, 1.3);
      const [bx, bz] = N.SPOTS.block; const blk = M(new THREE.CylinderGeometry(0.4, 0.45, 0.55, 9), '#6a4a34'); put(blk, bx, bz, 0, hAt(bx, bz) + 0.27);
      const haft = M(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), '#8a6a4a', { ink: false }); haft.rotation.z = 0.7; put(haft, bx + 0.25, bz, 0, hAt(bx, bz) + 0.85); const head = M(new THREE.BoxGeometry(0.22, 0.14, 0.05), '#9a9ab0', { ink: false }); put(head, bx - 0.02, bz, 0, hAt(bx, bz) + 0.6); W.circle(bx, bz, 0.5, 1);
      const rack = new THREE.Group(); put(rack, W.HUT.x + 4.4, W.HUT.z + 0.8, 0.3); for (const sx of [-0.9, 0.9]) { const p = M(new THREE.CylinderGeometry(0.05, 0.06, 1.7, 5), '#5a3c28', { ink: false }); p.position.set(sx, 0.85, 0); rack.add(p); }
      const bar = M(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 5), '#5a3c28', { ink: false }); bar.rotation.z = Math.PI / 2; bar.position.y = 1.6; rack.add(bar);
      for (const [sx, c] of [[-0.45, '#b8a890'], [0.4, '#8a7a6a']]) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.95), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); sk.position.set(sx, 1.1, 0); rack.add(sk); } W.circle(W.HUT.x + 4.4, W.HUT.z + 0.8, 0.9, 1.7); }
    // ---- the Frozen Tarn: a sheet of ice with the sky in it, cracks, reeds at the edge, crystals standing out of it
    { const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#bfe4f8', transparent: true, opacity: 0.55, depthWrite: false })); ice.rotation.x = -Math.PI / 2; ice.scale.set(T.rx * 1.02, T.rz * 1.02, 1); ice.position.set(T.x, T.y + 0.06, T.z); scene.add(ice); N.ice = ice;
      const cr = []; for (let i = 0; i < 9; i++) { const a = S.rnd(i * 3) * 6.28, r = 0.2 + S.rnd(i * 7) * 0.6, x = T.x + Math.cos(a) * r * T.rx, z = T.z + Math.sin(a) * r * T.rz; if (Math.hypot(x - W.ISLE.x, z - W.ISLE.z) < 6) continue; let px = x, pz = z, dir = S.rnd(i) * 6.28; const pts = [V(px, T.y + 0.09, pz)];
          for (let k = 0; k < 5; k++) { dir += (S.rnd(i * 11 + k) - 0.5) * 1.4; px += Math.cos(dir) * 1.6; pz += Math.sin(dir) * 1.6; pts.push(V(px, T.y + 0.09, pz)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.8 }))); }
      const reeds = [], crystals = [];
      for (let i = 0; i < 90; i++) { const a = S.rnd(i * 5 + 2) * 6.28, r = 1.0 + S.rnd(i * 9) * 0.12, x = T.x + Math.cos(a) * r * T.rx, z = T.z + Math.sin(a) * r * T.rz; if (W.npathD(x, z) < 2) continue; reeds.push({ x, y: hAt(x, z) + 0.45, z, rz: (S.rnd(i) - 0.5) * 0.4, s: 0.7 + S.rnd(i * 3) * 0.7 }); }
      D.inst(new THREE.CylinderGeometry(0.012, 0.02, 0.9, 3), '#b89a6a', reeds, { ink: false, cast: false });
      for (let i = 0; i < 16; i++) { const a = S.rnd(i * 13) * 6.28, r = 0.85 + S.rnd(i * 3) * 0.3, x = T.x + Math.cos(a) * r * T.rx, z = T.z + Math.sin(a) * r * T.rz, s = 0.5 + S.rnd(i * 5) * 0.9; if (W.npathD(x, z) < 2.5) continue; crystals.push({ x, y: hAt(x, z) + 0.5 * s, z, s, rz: (S.rnd(i * 2) - 0.5) * 0.6, ry: i }); W.circle(x, z, 0.3 * s, 1.2); }
      D.inst(new THREE.OctahedronGeometry(0.42, 0), '#bfe8ff', crystals.map(c => Object.assign({ sy: 2.4 }, c)), { mat: new THREE.MeshBasicMaterial({ color: '#c8ecff', transparent: true, opacity: 0.85 }), ink: false, cast: false });
      // the boat, caught where it was moored when the tarn froze; and a hole cut for fishing, skinned over
      const [bx, bz] = N.SPOTS.boat, b = new THREE.Group(); put(b, bx, bz, 0.7, T.y - 0.1); b.rotation.z = 0.12;
      const hull = M(new THREE.SphereGeometry(1, 12, 8), '#6a4a34'); hull.scale.set(0.8, 0.42, 2.0); hull.position.y = 0.3; b.add(hull);
      const seat = M(new THREE.BoxGeometry(1.3, 0.07, 0.3), '#8a6a4a', { ink: false }); seat.position.y = 0.42; b.add(seat); const sn = M(new THREE.SphereGeometry(0.62, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f6ff', { ink: false }); sn.scale.set(1.05, 0.45, 2.7); sn.position.y = 0.52; b.add(sn); W.circle(bx, bz, 1.5, 1);
      const [hx, hz] = N.SPOTS.hole; const hole = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), new THREE.MeshBasicMaterial({ color: '#1a2a52' })); hole.rotation.x = -Math.PI / 2; put(hole, hx, hz, 0, T.y + 0.1);
      const rim = M(new THREE.TorusGeometry(0.6, 0.09, 5, 18), '#f4f6ff', { ink: false }); rim.rotation.x = Math.PI / 2; put(rim, hx, hz, 0, T.y + 0.12);
      const stool = M(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 8), '#6a4a34'); put(stool, hx + 1.0, hz + 0.3, 0, T.y + 0.26); W.circle(hx + 1.0, hz + 0.3, 0.3, 0.6); }
    // the islet: a dead birch, and a cairn somebody built with care
    { const [cx, cz] = N.SPOTS.cairn, y = hAt(cx, cz); for (let i = 0; i < 5; i++) { const s = 0.5 - i * 0.08, r = M(new THREE.DodecahedronGeometry(s, 0), i % 2 ? '#a8aacc' : '#9494b8', { flat: true }); r.scale.y = 0.6; put(r, cx + (i % 2 ? 0.04 : -0.04), cz, i, y + 0.15 + i * 0.36); }
      W.circle(cx, cz, 0.6, 2); const tx = cx - 2.2, tz = cz + 1.2, tr = M(new THREE.CylinderGeometry(0.1, 0.2, 4.2, 6), '#e8e4ec'); put(tr, tx, tz, 0, hAt(tx, tz) + 2.1); tr.rotation.z = 0.08;
      for (const [dy, a, l] of [[2.6, 0.8, 1.5], [3.2, -0.9, 1.3], [3.7, 0.5, 1.0], [2.1, -0.6, 1.1]]) { const br = M(new THREE.CylinderGeometry(0.03, 0.06, l, 4), '#e8e4ec', { ink: false }); br.position.set(Math.sin(a) * l * 0.4, dy - 2.1, 0); br.rotation.z = -a; tr.add(br); } W.circle(tx, tz, 0.3, 4);
      N.cairnGlow = S.gfx.glowSprite('#c8e0ff', 3, 0); N.cairnGlow.position.set(cx, y + 2.2, cz); scene.add(N.cairnGlow); }
    // the frozen fall: a face of rock on the north shore, the creek stopped in the act of coming down it
    { const [fx, fz] = N.SPOTS.fall, g = new THREE.Group(); put(g, fx, fz + 3.4, 0, T.y);
      for (const [dx, w, h, c] of [[-4.2, 4, 6.5, '#8e8cb0'], [0, 5.5, 8, '#9a98b8'], [4.4, 4.2, 6, '#8e8cb0'], [-7.6, 3.4, 4, '#a8aacc'], [7.8, 3.4, 4.4, '#a8aacc']]) { const r = M(new THREE.DodecahedronGeometry(1, 0), c, { flat: true }); r.scale.set(w / 2, h / 2, 2.2); r.position.set(dx, h * 0.4, 0.6 + Math.abs(dx) * 0.1); g.add(r);
        const cp = M(new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f6ff', { ink: false }); cp.scale.set(w / 2 * 0.9, 0.5, 2); cp.position.set(dx, h * 0.86, 0.6 + Math.abs(dx) * 0.1); g.add(cp); }
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.2, 6, 1), new THREE.MeshBasicMaterial({ color: '#c8ecff', transparent: true, opacity: 0.9, side: THREE.DoubleSide })); const fp = fall.geometry.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fp.getX(i) * 2.2) * 0.25); fall.position.set(0, 3.5, -1.55); g.add(fall); N.fall = fall;
      const ic = []; for (let i = 0; i < 22; i++) { const u = S.rnd(i * 3), l = 0.8 + S.rnd(i * 7) * 2.2; ic.push({ x: fx - 1.7 + u * 3.4, y: T.y + 7 - S.rnd(i * 5) * 3.6 - l / 2, z: fz + 1.75 - S.rnd(i) * 0.2, sy: l, rx: Math.PI }); }
      D.inst(new THREE.ConeGeometry(0.13, 1, 5), '#e4f6ff', ic, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#e4f6ff', transparent: true, opacity: 0.92 }) });
      N.fallGlow = S.gfx.glowSprite('#a8d8ff', 9, 0.35); N.fallGlow.position.set(fx, T.y + 3.4, fz + 1.4); scene.add(N.fallGlow); W.box(fx, fz + 3.6, 9.5, 2.2, 0, 8); }
    // the ridge: a standing stone at the top, a log to sit on, facing south over everything
    { const R = W.RIDGE, y = hAt(R.x, R.z); const st = M(new THREE.BoxGeometry(0.8, 2.6, 0.5), '#9a98b8', { flat: true }); put(st, R.x + 2.4, R.z + 1.6, 0.4, y + 1.1); st.rotation.z = 0.07; W.circle(R.x + 2.4, R.z + 1.6, 0.5, 2.6);
      const cap = M(new THREE.BoxGeometry(0.85, 0.14, 0.55), '#f4f6ff', { ink: false }); cap.position.y = 1.35; st.add(cap);
      const lg = M(new THREE.CylinderGeometry(0.28, 0.3, 2.6, 8), '#6a4a34'); lg.rotation.z = Math.PI / 2; put(lg, R.x - 3.4, R.z + 1.2, 1.3, hAt(R.x - 3.4, R.z + 1.2) + 0.28); W.box(R.x - 3.4, R.z + 1.2, 1.3, 0.3, 1.3, 0.6); }
    // ---- deer on the far shore: three, grazing where the snow is thin; they lift their heads, and then they are gone
    for (const [x, z, s, col] of [[117, 88, 1.1, '#a8825a'], [119.5, 91.5, 0.9, '#b8926a'], [116, 93.5, 0.75, '#c0a078']]) {
      const g = new THREE.Group(), body = M(new THREE.CapsuleGeometry(0.3, 0.9, 4, 8), col, { inkW: 0.8 }); body.rotation.x = Math.PI / 2; body.position.y = 1.0; g.add(body);
      const neck = new THREE.Group(); neck.position.set(0, 1.15, 0.55); g.add(neck); const nk = M(new THREE.CylinderGeometry(0.11, 0.16, 0.7, 6), col, { ink: false }); nk.position.y = 0.3; neck.add(nk);
      const head = M(new THREE.BoxGeometry(0.2, 0.22, 0.42), col, { inkW: 0.6 }); head.position.set(0, 0.68, 0.12); neck.add(head);
      for (const sd of [-1, 1]) { const ear = M(new THREE.ConeGeometry(0.06, 0.2, 4), col, { ink: false }); ear.position.set(sd * 0.14, 0.82, 0); ear.rotation.z = -sd * 0.6; neck.add(ear);
        if (s > 1) for (let k = 0; k < 3; k++) { const an = M(new THREE.CylinderGeometry(0.015, 0.025, 0.4 + k * 0.1, 4), '#e8dcc8', { ink: false }); an.position.set(sd * (0.1 + k * 0.08), 1.0 + k * 0.06, -0.05 - k * 0.05); an.rotation.z = -sd * (0.3 + k * 0.25); neck.add(an); } }
      const tail = M(new THREE.SphereGeometry(0.09, 6, 5), '#f4f0e8', { ink: false }); tail.position.set(0, 1.12, -0.68); g.add(tail);
      const legs = []; for (const [lx, lz] of [[-0.16, 0.42], [0.16, 0.42], [-0.16, -0.42], [0.16, -0.42]]) { const hip = new THREE.Group(); hip.position.set(lx, 0.82, lz); g.add(hip); const l = M(new THREE.CylinderGeometry(0.045, 0.035, 0.82, 5), S.shade(col, 0.8), { ink: false }); l.position.y = -0.41; hip.add(l); legs.push(hip); }
      g.scale.setScalar(s); g.position.set(x, hAt(x, z), z); g.rotation.y = S.rnd(x) * 6; scene.add(g);
      N.deer.push({ g, neck, legs, hx: x, hz: z, x, z, yaw: g.rotation.y, state: 'graze', t: S.rnd(z) * 5, ph: x }); }
    // everything above goes in one group, so the whole north wood can be left undrawn when she is nowhere near it
    N.root = new THREE.Group(); for (const o of scene.children.slice(n0)) N.root.add(o); if (W.pinesN) N.root.add(W.pinesN); scene.add(N.root);
  };
  N.tick = function (dt, t) {
    if (!N.built) return; const p = S.actors.player; if (!p) return; const near = p.pos.x < 300 && p.pos.z < 200 && Math.hypot(Math.max(0, 52 - p.pos.x), Math.max(0, 50 - p.pos.z)) < 105;
    if (N.root.visible !== near) N.root.visible = near; if (!near || p.pos.z < 30) return; const W = S.world;
    for (const d of N.deer) { d.t += dt; const dx = d.x - p.pos.x, dz = d.z - p.pos.z, dist = Math.hypot(dx, dz);
      if (d.state === 'graze') { const look = dist < 24; d.neck.rotation.x = S.damp(d.neck.rotation.x, look ? -0.1 : 1.15 + Math.sin(t * 1.3 + d.ph) * 0.08, 4, dt); if (look) d.yaw = S.dampAng(d.yaw, Math.atan2(-dx, -dz), 2, dt);
        for (const l of d.legs) l.rotation.x = S.damp(l.rotation.x, 0, 6, dt);
        if (dist < 13) { d.state = 'flee'; d.t = 0; d.fy = Math.atan2(dx, dz) + (S.rnd(d.ph + t) - 0.5) * 0.6; S.audio.sfx('step'); } }
      else if (d.state === 'flee') { d.yaw = S.dampAng(d.yaw, d.fy, 8, dt); const sp = 10; let nx = d.x + Math.sin(d.yaw) * sp * dt, nz = d.z + Math.cos(d.yaw) * sp * dt;
        if (nz > W.zMax(nx) - 6 || nx > 142 || nx < 60 || nz < 56) d.fy += Math.PI * 0.6 * dt * 6; else { d.x = nx; d.z = nz; }
        d.neck.rotation.x = S.damp(d.neck.rotation.x, 0.25, 6, dt); const sw = Math.sin(d.t * 16); d.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? sw : -sw) * 0.9; }); d.g.position.y = W.height(d.x, d.z) + Math.abs(Math.sin(d.t * 16)) * 0.25;
        if (d.t > 2.2 && dist > 26) { d.state = 'wait'; d.t = 0; } }
      else if (d.state === 'wait') { d.neck.rotation.x = S.damp(d.neck.rotation.x, -0.1, 4, dt); d.yaw = S.dampAng(d.yaw, Math.atan2(-dx, -dz), 2, dt); for (const l of d.legs) l.rotation.x = S.damp(l.rotation.x, 0, 6, dt); if (dist < 13) { d.state = 'flee'; d.t = 0; d.fy = Math.atan2(dx, dz); } else if (d.t > 9 && dist > 30) { d.state = 'graze'; d.t = 0; } }
      d.g.position.x = d.x; d.g.position.z = d.z; if (d.state !== 'flee') d.g.position.y = W.height(d.x, d.z); d.g.rotation.y = d.yaw; }
    if (N.fallGlow) N.fallGlow.material.opacity = 0.3 + Math.sin(t * 1.3) * 0.08;
    // the first time she comes over the rise and sees the tarn, it is named
    if (!N.seen && !S.story.busy && p.pos.z > 62 && p.pos.x > 56) { N.seen = true; S.ui.area('THE FROZEN TARN', 'North of the road, where Father hunted'); }
  };
})(window.SH);
