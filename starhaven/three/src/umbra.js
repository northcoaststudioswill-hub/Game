'use strict';
// Starhaven (3D): the Umbra, the dark between the stars, where the Eclipse keeps what she swallows. Black glass
// with violet light along its edges, islands of it hanging over nothing, stars far below and far above. The cell
// where Wren wakes; Caelum caged on his own shard across the gap; a glass bridge to the Weighing, three altars round
// a pool of dark, each holding a memory; and, once one is given, the way on to the Climb. Built when she arrives.
(function (S) {
  const UZ = -420;
  const U = S.umbra = { UZ, built: false, open: { door: false, north: false }, altars: [], shards: null };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  // where she can stand (local coordinates, z from UZ): the cell, the bridge, the Weighing, and later the way north
  U.walkable = function (x, lz) {
    if (Math.hypot(x, lz) < 4.6) return true;                                         // the cell
    if (Math.abs(x) < 1.05 && lz > 3 && lz < 17 && U.open.door) return true;            // the bridge to the Weighing
    if (Math.hypot(x, lz - 24) < 8.2) return true;                                    // the Weighing
    if (U.open.north && Math.abs(x) < 1.05 && lz > 31 && lz < 45) return true;        // the way to the Climb
    if (U.open.north && Math.hypot(x, lz - 48) < 3.8) return true;
    return false;
  };
  U.height = (x, z) => U.walkable(x, z - UZ) || Math.hypot(x, z - UZ) < 6 || Math.hypot(x + 8.2, z - UZ - 3.2) < 2.4 ? 0 : -40;   // Caelum's shard is ground, but not hers to reach

  const glass = o => S.gfx.mat('#140c24', Object.assign({ emissive: '#1e1038', ei: 0.7 }, o || {}));
  function island(x, lz, r, depth) {   // a slab of black glass with a jagged underside hanging into the void
    const g = new THREE.Group(); g.position.set(x, 0, UZ + lz); S.gfx.scene.add(g);
    const top = M(new THREE.CylinderGeometry(r, r * 0.96, 0.5, 9), '#1a1030', { mat: glass(), inkCol: '#8a6aff', inkW: 1.4 }); top.position.y = -0.25; g.add(top);
    const under = M(new THREE.ConeGeometry(r * 0.95, depth || r * 1.6, 9), '#0e0818', { mat: glass({ flat: true }), inkCol: '#5a3aa8' }); under.rotation.x = Math.PI; under.position.y = -0.5 - (depth || r * 1.6) / 2; g.add(under);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.04, 4, 36), S.gfx.glow('#a080ff')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.01; g.add(rim);
    return g;
  }
  function bridge(lz0, lz1) {
    const g = new THREE.Group(); S.gfx.scene.add(g); const n = Math.round((lz1 - lz0) / 0.9);
    for (let i = 0; i < n; i++) { const s = M(new THREE.BoxGeometry(2.1, 0.22, 0.8), '#1a1030', { mat: glass(), inkCol: '#8a6aff', inkW: 1.1 }); s.position.set(0, -0.12, UZ + lz0 + 0.45 + i * 0.9); g.add(s); }
    for (const sd of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, lz1 - lz0), S.gfx.glow('#a080ff')); l.position.set(sd * 1.05, 0.01, UZ + (lz0 + lz1) / 2); g.add(l); }
    return g;
  }

  U.build = function () {
    if (U.built) return; U.built = true; const scene = S.gfx.scene;
    island(0, 0, 5, 7); island(0, 24, 8.5, 10);
    // the cell: shards of glass grown up all round, but for the way out, which is barred
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if (Math.abs(S.angDiff(a, Math.PI / 2)) < 0.38) continue; const r = 4.7 + (i % 2) * 0.3, t = S.props.thorn(1.2 + (i * 7 % 5) * 0.35); t.position.set(Math.cos(a) * r, -0.2, UZ + Math.sin(a) * r); t.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * 6, -Math.cos(a) * 0.25); scene.add(t); }
    U.bars = new THREE.Group(); scene.add(U.bars);
    for (let i = -2; i <= 2; i++) { const b = M(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 5), '#140c24', { mat: glass({ flat: true }), inkCol: '#8a6aff' }); b.position.set(i * 0.42, 1.5, UZ + 4.8); U.bars.add(b); }
    U.barCol = S.world.box(0, UZ + 4.8, 1.3, 0.3, 0, 3);
    // Caelum, on his own shard across the gap, in a cage of glass
    island(-8.2, 3.2, 2.4, 5);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = M(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 5), '#140c24', { mat: glass({ flat: true }), inkCol: '#8a6aff', inkW: 0.8 }); b.position.set(-8.2 + Math.cos(a) * 1.5, 1.5, UZ + 3.2 + Math.sin(a) * 1.5); scene.add(b); }
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 5, 24), glass()); ring.rotation.x = Math.PI / 2; ring.position.set(-8.2, 3.0, UZ + 3.2); scene.add(ring); }
    U.bridge1 = bridge(4.6, 16.2); U.bridge1.visible = false;
    // the Weighing: three altars round a pool of dark
    { const pool = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: '#000000' })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.02, UZ + 24); scene.add(pool);
      const pr = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.06, 4, 40), S.gfx.glow('#a080ff')); pr.rotation.x = Math.PI / 2; pr.position.set(0, 0.03, UZ + 24); scene.add(pr); U.pool = pool;
      S.world.circle(0, UZ + 24, 2.3, 0.5); }
    const MEM = [['father', '#ffd27a', -2.3], ['paint', '#ff9ab8', -0.75], ['nessa', '#8ae8b0', 0.8]];
    for (const [id, col, a0] of MEM) {
      const a = a0 - Math.PI / 2 + Math.PI, x = Math.cos(a) * 5.6, lz = 24 + Math.sin(a) * 5.6, g = new THREE.Group(); g.position.set(x, 0, UZ + lz); scene.add(g);
      const ped = M(new THREE.CylinderGeometry(0.42, 0.6, 1.1, 7), '#1a1030', { mat: glass({ flat: true }), inkCol: '#8a6aff' }); ped.position.y = 0.55; g.add(ped);
      const bowl = M(new THREE.CylinderGeometry(0.55, 0.3, 0.2, 10), '#1a1030', { mat: glass(), inkCol: '#8a6aff' }); bowl.position.y = 1.2; g.add(bowl);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), S.gfx.glow(col)); orb.position.y = 1.6; g.add(orb);
      const gl = S.gfx.glowSprite(col, 2.6, 0.75); gl.position.y = 1.6; g.add(gl);
      S.world.circle(x, UZ + lz, 0.6, 1.4);
      U.altars.push({ id, col, g, orb, gl, x, z: UZ + lz, y: 1.6 });
    }
    U.bridge2 = bridge(31.6, 44.6); U.bridge2.visible = false; U.climbIsland = island(0, 48, 4, 8); U.climbIsland.visible = false;
    // the void: shards drifting, stars far below and far above, a violet haze
    { const list = []; for (let i = 0; i < 140; i++) { const a = S.rnd(i * 3.3) * Math.PI * 2, r = 14 + S.rnd(i * 5.1) * 60; list.push({ x: Math.cos(a) * r, y: -30 + S.rnd(i * 2.2) * 50, z: UZ + 20 + Math.sin(a) * r, s: 0.4 + S.rnd(i * 7.7) * 2.2, sy: 1.5 + S.rnd(i) * 2, rx: S.rnd(i * 4) * 3, rz: S.rnd(i * 9) * 3 }); }
      U.shards = S.decor.inst(new THREE.OctahedronGeometry(1, 0), '#140c24', list, { mat: glass({ flat: true }), inkCol: '#6a4ad8', cast: false }); }
    { const n = 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, th = Math.random() * 6.28, r = 140 + Math.random() * 40; p[i * 3] = Math.sqrt(1 - u * u) * Math.cos(th) * r; p[i * 3 + 1] = u * r; p[i * 3 + 2] = UZ + 20 + Math.sqrt(1 - u * u) * Math.sin(th) * r; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e8e0ff', size: 0.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.9 })); st.frustumCulled = false; scene.add(st); }
    for (let i = 0; i < 12; i++) { const h = S.gfx.glowSprite(i % 2 ? '#5a2a9a' : '#2a3a8a', 60 + S.rnd(i) * 50, 0.22); h.position.set((S.rnd(i * 3) - 0.5) * 200, -40 + S.rnd(i * 5) * 30, UZ + 20 + (S.rnd(i * 7) - 0.5) * 200); scene.add(h); }
  };
  U.openDoor = function () {
    U.open.door = true; U.barCol.off = true; U.bridge1.visible = true;
    for (const b of U.bars.children) S.fx.burst(new THREE.Vector3(b.position.x, 1.5, b.position.z), ['#a080ff', '#ffffff', '#ffd27a'], 6, 4, 0.2, { life: 0.6, grav: 5 });
    U.bars.visible = false; S.audio.sfx('crack'); S.cam.shake(0.4);
  };
  U.openNorth = function () { U.open.north = true; U.bridge2.visible = true; U.climbIsland.visible = true; S.audio.sfx('stair'); };
  // the memory she gives drifts to the pool and goes out
  U.give = function (id) { const a = U.altars.find(q => q.id === id); if (a) { a.going = 0; } };
  U.tick = function (dt, t) {
    if (!U.built) return;
    if (U.shards) U.shards.rotation.y += dt * 0.004;
    for (const a of U.altars) {
      if (a.going == null) { a.orb.position.y = a.y + Math.sin(t * 1.6 + a.x) * 0.08; continue; }
      a.going += dt * 0.35; const k = Math.min(1, a.going), wp = V(a.x, 1.6, a.z).lerp(V(0, 0.3, UZ + 24), S.smooth(k)); a.orb.position.set(wp.x - a.x, wp.y + Math.sin(k * Math.PI) * 1.5, wp.z - a.z); a.gl.position.copy(a.orb.position);
      a.gl.material.opacity = 0.75 * (1 - k); a.orb.scale.setScalar(1 - k * 0.9); if (k >= 1 && !a.done) { a.done = true; a.orb.visible = false; S.audio.sfx('word'); S.fx.burst(V(0, 0.4, UZ + 24), [a.col, '#2a1450'], 18, 2, 0.25, { up: 1.5, life: 0.9 }); }
    }
  };
})(window.SH);
