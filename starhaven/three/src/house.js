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
      for (let i = 0; i < 4; i++) { const c = M(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6), '#f4ecdc', { ink: false }); put(c, 2 + i * 1.1, -1, 1.06); const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), S.gfx.glow('#ffc060')); put(f, 2 + i * 1.1, -1, 1.23); }
      for (const [x, z, r] of [[-5.2, 1.5, Math.PI / 2], [-3, 4, Math.PI], [-0.8, 1.5, -Math.PI / 2]]) { const c = new THREE.Group(); put(c, x, z, 0, r); const seat = M(new THREE.BoxGeometry(2.2, 0.45, 0.9), '#4a3a6a', { inkW: 0.6 }); seat.position.y = 0.32; c.add(seat); const back = M(new THREE.BoxGeometry(2.2, 0.7, 0.25), '#4a3a6a', { inkW: 0.6 }); back.position.set(0, 0.7, -0.4); c.add(back); }
      const arm = M(new THREE.BoxGeometry(1, 0.9, 1), '#5a2a3a', { inkW: 0.6 }); put(arm, 6.2, 4.2, 0.45); for (let i = 0; i < 5; i++) { const bk = M(new THREE.BoxGeometry(0.4, 0.08, 0.3), ['#2e4a6a', '#6a2a2e', '#5a4a2a', '#3a5a3a', '#4a2a5a'][i], { inkW: 0.3 }); put(bk, 5.2, 4.6, 0.04 + i * 0.08, i * 0.4); } }
    // windows full of the lit city, and the door up to bed
    for (const x of [-5, 0, 5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ color: '#1a1a4a' })); put(w, x, HD - 0.02, 2.4, Math.PI);
      for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), S.gfx.glow('#ffd27a')); put(l, x - 0.9 + (k * 0.29) % 1.8, HD - 0.04, 1.8 + ((k * 7) % 5) * 0.2, Math.PI); }
      const fr = M(new THREE.BoxGeometry(2.4, 0.1, 0.1), '#4a3020', { ink: false }); put(fr, x, HD - 0.05, 3.35); put(fr.clone(), x, HD - 0.05, 1.45); }
    { const door = M(new THREE.BoxGeometry(1.3, 2.4, 0.1), '#4a3020', { inkW: 0.6 }); put(door, HW - 0.06, 3, 1.2, Math.PI / 2); H.DOOR = { x: HX + HW - 0.8, z: 3 }; }
    if (S.world.circle) { S.world.circle(HX + 3.5, -1, 1.6, 2); S.world.circle(HX - 3, -HD + 0.5, 1.6, 2); }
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
