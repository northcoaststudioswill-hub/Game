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
  // the Climb: shards of the broken stair hung over nothing, each with its own height (local z); and far below the
  // middle of it, the cells
  U.PLATS = [[0, 53.3, 1.6, 0.9], [2.6, 57.2, 1.4, 1.9], [0, 61.2, 1.6, 3.3], [-3, 64.6, 1.4, 3.7], [-3, 74.9, 1.7, 3.7], [0.6, 78.2, 1.4, 4.9], [4.2, 81.6, 1.4, 6.0], [2, 87.4, 3.5, 7.0], [-3, 69.2, 5.6, -9]]
    .map(([x, lz, r, top]) => ({ x, z: UZ + lz, lz, r, top }));
  U.PLATS[5].crumble = true;   // this one won't hold her for long
  U.CELLS = U.PLATS[8]; U.SUMMIT = U.PLATS[7];
  // the Swallowing Dark's road: straight slabs north from the summit, with gaps to jump, to double jump and to dash,
  // to an island where a door of light stands. Boxes in local z; all at the summit's height
  U.ROAD = [[90.4, 110], [113, 130], [135, 150], [156.5, 172]].map(([a, b]) => ({ x0: -1.8 + 2, x1: 1.8 + 2, z0: UZ + a, z1: UZ + b, top: 7, box: true }));
  U.DOOR = { x: 2, z: UZ + 178, lz: 178, r: 5, top: 7 };
  U.road = false;
  const onBox = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
  const baseH = (x, z) => U.walkable(x, z - UZ) || Math.hypot(x, z - UZ) < 6 || Math.hypot(x + 8.2, z - UZ - 3.2) < 2.4 ? 0 : -40;   // Caelum's shard is ground, but not hers to reach
  U.height = function (x, z) { let h = baseH(x, z); if (U.open.north) for (const p of U.PLATS) if (!p.gone && Math.hypot(x - p.x, z - p.z) < p.r && p.top > h) h = p.top;
    if (U.road) { for (const b of U.ROAD) if (!b.gone && onBox(b, x, z)) h = Math.max(h, b.top); if (Math.hypot(x - U.DOOR.x, z - U.DOOR.z) < U.DOOR.r) h = Math.max(h, U.DOOR.top); } return h; };
  // the ground under her feet in the Climb: the highest surface at (x, z) that is not above her (with a little step)
  U.groundAt = function (x, z, y) {
    let g = -Infinity; if (baseH(x, z) === 0 && y > -0.6) g = 0;
    for (const p of U.PLATS) if (!p.gone && Math.hypot(x - p.x, z - p.z) < p.r && p.top <= y + 0.45 && p.top > g) g = p.top;
    if (U.road) { for (const b of U.ROAD) if (!b.gone && onBox(b, x, z) && b.top <= y + 0.45 && b.top > g) g = b.top; if (Math.hypot(x - U.DOOR.x, z - U.DOOR.z) < U.DOOR.r && U.DOOR.top <= y + 0.45) g = Math.max(g, U.DOOR.top); }
    return g;
  };
  U.pushOut = function (pos) {   // the sides of a shard are walls when she is below its top
    for (const p of U.PLATS) { if (p.gone || pos.y > p.top - 0.3 || pos.y < p.top - 2.4) continue; const dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz), m = p.r + 0.3; if (d < m && d > 1e-4) { pos.x = p.x + dx / d * m; pos.z = p.z + dz / d * m; } }
  };

  const glass = o => S.gfx.mat('#140c24', Object.assign({ emissive: '#1e1038', ei: 0.7 }, o || {}));
  let isl = 0;
  function island(x, lz, r, depth, y, open) {   // a slab of black glass with a jagged underside hanging into the void
    const g = new THREE.Group(); g.position.set(x, y || 0, UZ + lz); S.gfx.scene.add(g);
    const top = M(new THREE.CylinderGeometry(r, r * 0.96, 0.5, 9), '#1a1030', { mat: glass(), inkCol: '#8a6aff', inkW: 1.4 }); top.position.y = -0.25; g.add(top);
    const under = M(new THREE.ConeGeometry(r * 0.95, depth || r * 1.6, 9), '#0e0818', { mat: glass({ flat: true }), inkCol: '#5a3aa8' }); under.rotation.x = Math.PI; under.position.y = -0.5 - (depth || r * 1.6) / 2; g.add(under);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.04, 4, 36), S.gfx.glow('#a080ff')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.01; g.add(rim);
    S.ruin.island(g, r, ++isl * 1.37, open);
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
    U.climbParts = U.PLATS.map((p, i) => { const g = island(p.x, p.lz, p.r, i === 8 ? 6 : i === 7 ? 6 : 2.2 + p.r, p.top); g.visible = false; return g; });
    // the cells: Rowan's cage, a wall scratched with a tally, a shaft of light to rise by
    { const c = U.CELLS, cx = c.x - 2.6, cz = c.z + 2.0; U.rowanCage = { x: cx, z: cz };
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = M(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 5), '#140c24', { mat: glass({ flat: true }), inkCol: '#8a6aff', inkW: 0.8 }); b.position.set(cx + Math.cos(a) * 1.3, c.top + 1.4, cz + Math.sin(a) * 1.3); scene.add(b); U.climbParts.push(b); b.visible = false; }
      const lift = S.gfx.glowSprite('#c8b8ff', 3, 0.55); lift.scale.set(2.2, 16, 1); lift.position.set(c.x + 2.4, c.top + 7, c.z - 3.2); scene.add(lift); lift.visible = false; U.climbParts.push(lift); U.lift = { x: c.x + 2.4, z: c.z - 3.2, s: lift };
      S.world.circle(cx, cz, 1.4, 3).h = 3;
      // the tally: days scratched into a slab of glass, more than anyone could count
      const tc = document.createElement('canvas'); tc.width = 256; tc.height = 128; const tg = tc.getContext('2d'); tg.strokeStyle = 'rgba(200,180,255,0.75)'; tg.lineWidth = 2;
      for (let i = 0; i < 120; i++) { const gx = 8 + (i % 24) * 10, gy = 10 + Math.floor(i / 24) * 22; if (i % 5 === 4) { tg.beginPath(); tg.moveTo(gx - 40, gy + 14); tg.lineTo(gx + 2, gy + 2); tg.stroke(); } else { tg.beginPath(); tg.moveTo(gx, gy); tg.lineTo(gx + 1, gy + 16); tg.stroke(); } }
      const slab = M(new THREE.BoxGeometry(4, 2.4, 0.3), '#140c24', { mat: glass({ flat: true }), inkCol: '#8a6aff' }); slab.position.set(c.x - 1.2, c.top + 1.2, c.z + 4.6); scene.add(slab); U.climbParts.push(slab); slab.visible = false;
      const tally = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tc), transparent: true })); tally.position.set(c.x - 1.2, c.top + 1.2, c.z + 4.44); tally.rotation.y = Math.PI; scene.add(tally); U.climbParts.push(tally); tally.visible = false;
      }   // (no collider: it would reach up through the stair above)
    S.ruin.build(U);
    // the ruins of something that stood here before the dark: broken arches, and chains hanging into nothing
    for (const [x, y, lz, r, s] of [[-14, -6, 10, 0.5, 1.2], [13, -3, 30, -0.8, 1.5], [-18, 2, 40, 1.4, 1.0], [16, -10, 6, 2.2, 1.8], [-10, -14, 34, 0.2, 2.2]]) {
      const g = new THREE.Group(); g.position.set(x, y, UZ + lz); g.rotation.set(0.2, r, 0.35); g.scale.setScalar(s); scene.add(g);
      const arch = M(new THREE.TorusGeometry(2.2, 0.3, 6, 18, Math.PI * 0.8), '#1a1030', { mat: glass({ flat: true }), inkCol: '#8a6aff' }); g.add(arch);
      for (const sd of [-1, 1]) { const p = M(new THREE.BoxGeometry(0.55, 3.2, 0.55), '#1a1030', { mat: glass({ flat: true }), inkCol: '#8a6aff' }); p.position.set(sd * 2.2, -1.6, 0); p.rotation.z = sd * 0.08; g.add(p); } }
    U.chains = [];
    for (const [x, lz, len] of [[-6, 12, 12], [6.5, 20, 16], [-5, 36, 14], [7, 66, 18], [-8, 80, 20]]) { const g = new THREE.Group(); g.position.set(x, 14, UZ + lz); scene.add(g);
      for (let i = 0; i < len; i++) { const l = M(new THREE.TorusGeometry(0.16, 0.04, 4, 8), '#2a2040', { ink: false }); l.position.y = -i * 0.28; l.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(l); } U.chains.push({ g, ph: lz }); }
    // the void: shards drifting, stars far below and far above, a violet haze
    { const list = []; for (let i = 0; i < 140; i++) { const a = S.rnd(i * 3.3) * Math.PI * 2, r = 14 + S.rnd(i * 5.1) * 60; list.push({ x: Math.cos(a) * r, y: -30 + S.rnd(i * 2.2) * 50, z: UZ + 20 + Math.sin(a) * r, s: 0.4 + S.rnd(i * 7.7) * 2.2, sy: 1.5 + S.rnd(i) * 2, rx: S.rnd(i * 4) * 3, rz: S.rnd(i * 9) * 3 }); }
      U.shards = S.decor.inst(new THREE.OctahedronGeometry(1, 0), '#140c24', list, { mat: glass({ flat: true }), inkCol: '#6a4ad8', cast: false }); }
    { const n = 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, th = Math.random() * 6.28, r = 140 + Math.random() * 40; p[i * 3] = Math.sqrt(1 - u * u) * Math.cos(th) * r; p[i * 3 + 1] = u * r; p[i * 3 + 2] = UZ + 20 + Math.sqrt(1 - u * u) * Math.sin(th) * r; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e8e0ff', size: 0.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.9 })); st.frustumCulled = false; scene.add(st); }
    for (let i = 0; i < 12; i++) { const h = S.gfx.glowSprite(i % 2 ? '#5a2a9a' : '#2a3a8a', 60 + S.rnd(i) * 50, 0.22); h.position.set((S.rnd(i * 3) - 0.5) * 200, -40 + S.rnd(i * 5) * 30, UZ + 20 + (S.rnd(i * 7) - 0.5) * 200); scene.add(h); }
  };
  // names, drifting in the void like whispers: everything the Eclipse has swallowed, slowly coming apart
  U.addWhispers = function () {
    const NAMES = ['TOVE', 'HALDEN', 'ILKA', 'OSKAR', 'MAREN', 'SORREL', 'ASHE', 'BRIAR', 'ELOWEN', 'CASS', 'DAWN', 'NELL', 'THEA', 'ROOK', 'MIRA', 'IVO'];
    U.whispers = NAMES.map((nm, i) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = 'italic 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = '#a080ff'; g.shadowBlur = 12; g.fillStyle = '#e8e0ff'; g.fillText(nm.split('').join(' '), 128, 32);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, fog: false })); s.scale.set(4, 1, 1); S.gfx.scene.add(s);
      return { s, a: i / NAMES.length * Math.PI * 2, r: 12 + (i % 4) * 5, y: -2 + (i % 5) * 2.2, ph: i * 1.7, sp: 0.02 + (i % 3) * 0.01 }; });
  };
  // the eye: something vast, far out in the dark, watching; it blinks, slowly, and follows her
  U.addEye = function () {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.save(); g.beginPath(); g.moveTo(8, 64); g.quadraticCurveTo(128, -30, 248, 64); g.quadraticCurveTo(128, 158, 8, 64); g.closePath(); g.clip();
    const sc = g.createRadialGradient(128, 64, 10, 128, 64, 130); sc.addColorStop(0, '#3a2a5a'); sc.addColorStop(1, '#0a0614'); g.fillStyle = sc; g.fillRect(0, 0, 256, 128);
    const ir = g.createRadialGradient(128, 64, 4, 128, 64, 46); ir.addColorStop(0, '#ffffff'); ir.addColorStop(0.25, '#e8d8ff'); ir.addColorStop(0.6, '#8a5ad8'); ir.addColorStop(1, '#2a1450'); g.fillStyle = ir; g.beginPath(); g.arc(128, 64, 46, 0, 6.3); g.fill();
    g.fillStyle = '#05020a'; g.beginPath(); g.ellipse(128, 64, 7, 34, 0, 0, 6.3); g.fill(); g.restore();
    g.strokeStyle = 'rgba(200,170,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 64); g.quadraticCurveTo(128, -30, 248, 64); g.quadraticCurveTo(128, 158, 8, 64); g.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.position.set(-30, 18, UZ + 150); S.gfx.scene.add(m); const halo = S.gfx.glowSprite('#7a4ad8', 110, 0.35); halo.position.copy(m.position); S.gfx.scene.add(halo); U.eye = { m, halo, t: 0 };
    // nebula, in more colours than violet: a rose cloud, a teal one, a deep blue
    for (const [x, y, z, s, col] of [[60, -20, 40, 140, '#a03a7a'], [-80, 10, 90, 160, '#2a7a8a'], [20, -50, -40, 180, '#2a2a9a'], [-40, 40, 160, 120, '#7a3ab0']]) { const n = S.gfx.glowSprite(col, s, 0.28); n.position.set(x, y, UZ + z); S.gfx.scene.add(n); }
    // glints on the floating glass: sparks that catch and let go of the light
    U.glints = []; for (let i = 0; i < 40; i++) { const a = S.rnd(i * 9.1) * Math.PI * 2, r = 14 + S.rnd(i * 4.3) * 50, gl = S.gfx.glowSprite('#ffffff', 0.9, 0); gl.position.set(Math.cos(a) * r, -20 + S.rnd(i * 2.9) * 40, UZ + 20 + Math.sin(a) * r); S.gfx.scene.add(gl); U.glints.push({ gl, ph: S.rnd(i) * 20, sp: 0.3 + S.rnd(i * 7) * 0.5 }); }
  };
  // crystals of violet light growing out of the islands' edges
  U.addCrystals = function () {
    const list = []; const ring = (cx, lz, r, n, seed) => { for (let i = 0; i < n; i++) { const a = S.rnd(seed + i) * Math.PI * 2, rr = r * (0.82 + S.rnd(seed * 3 + i) * 0.14); list.push({ x: cx + Math.cos(a) * rr, y: 0.15, z: UZ + lz + Math.sin(a) * rr, s: 0.6 + S.rnd(seed + i * 7) * 0.7, sy: 1.6 + S.rnd(i + seed) * 1.6, rx: (S.rnd(i * 5) - 0.5) * 0.7, rz: (S.rnd(i * 9) - 0.5) * 0.7 }); } };
    ring(0, 24, 8.3, 14, 40); ring(-8.2, 3.2, 2.3, 5, 70);
    S.decor.inst(new THREE.OctahedronGeometry(0.18, 0), '#c8b0ff', list, { emissive: '#7a5ae8', ei: 0.9, flat: true, inkW: 0.6, cast: false });
    list.filter((c, i) => i % 3 === 0).forEach(c => { const g = S.gfx.glowSprite('#a888ff', 1.6, 0.4); g.position.set(c.x, c.y + 0.3, c.z); S.gfx.scene.add(g); });
  };
  // the Eclipse, glimpsed: a tall dark shape over the pool, a black sun ringed with fire behind her head
  U.showVael = function (on) {
    if (!U.vaelShape) { const g = new THREE.Group(); g.position.set(0, 0, UZ + 24); S.gfx.scene.add(g);
      const robe = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#05030a', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); robe.position.y = 5; g.add(robe);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshBasicMaterial({ color: '#05030a', transparent: true, opacity: 0.9 })); head.position.y = 8.3; g.add(head);
      const halo = S.gfx.glowSprite('#f0e8ff', 5, 0.9); halo.position.set(0, 8.4, -0.3); g.add(halo); const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshBasicMaterial({ color: '#000000' })); disc.position.set(0, 8.4, -0.25); g.add(disc);
      for (const sd of [-1, 1]) { const e = S.gfx.glowSprite('#ffffff', 0.35, 1); e.position.set(sd * 0.17, 8.35, 0.45); g.add(e); }
      U.vaelShape = g; g.userData.k = 0; }
    U.vaelShape.userData.on = on;
  };
  U.openDoor = function () {
    U.open.door = true; U.barCol.off = true; U.bridge1.visible = true;
    for (const b of U.bars.children) S.fx.burst(new THREE.Vector3(b.position.x, 1.5, b.position.z), ['#a080ff', '#ffffff', '#ffd27a'], 6, 4, 0.2, { life: 0.6, grav: 5 });
    U.bars.visible = false; S.audio.sfx('crack'); S.cam.shake(0.4);
  };
  U.openNorth = function () { U.open.north = true; U.bridge2.visible = true; U.climbIsland.visible = true; for (const g of U.climbParts) g.visible = true; S.ruin.show(true); S.audio.sfx('stair'); };
  // the road, the door of light at its end, and the dark that eats it
  U.buildRoad = function () {
    if (U.roadBuilt) return; U.roadBuilt = true; U.road = true; const scene = S.gfx.scene;
    for (const b of U.ROAD) { const g = new THREE.Group(); scene.add(g); b.g = g; const len = b.z1 - b.z0, n = Math.round(len / 1.5);
      for (let i = 0; i < n; i++) { const s = M(new THREE.BoxGeometry(b.x1 - b.x0, 0.45, len / n - 0.06), '#1a1030', { mat: glass(), inkCol: '#8a6aff', inkW: 1.1 }); s.position.set((b.x0 + b.x1) / 2, b.top - 0.22, b.z0 + (i + 0.5) * len / n); s.userData.drop = 0; g.add(s); }
      for (const sx of [b.x0, b.x1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), S.gfx.glow('#a080ff')); l.position.set(sx, b.top + 0.01, (b.z0 + b.z1) / 2); g.add(l); } }
    island(U.DOOR.x, U.DOOR.lz, U.DOOR.r, 7, U.DOOR.top);
    { const d = new THREE.Group(); d.position.set(U.DOOR.x, U.DOOR.top, U.DOOR.z + 2.5); scene.add(d); U.door = d;   // a door of light: an arch, and white morning pouring through it
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.14, 8, 24, Math.PI), S.gfx.glow('#fff6dc')); arch.position.y = 2.4; d.add(arch);
      for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.28), S.gfx.glow('#fff6dc')); p.position.set(sd * 1.6, 1.2, 0); d.add(p); }
      const fill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4), new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); fill.position.y = 2.0; d.add(fill);
      const gl = S.gfx.glowSprite('#fff4dc', 16, 0.8); gl.position.y = 2; d.add(gl);
      for (let k = 0; k < 6; k++) { const sh = S.decor.shaft(22, 1.4, '#fff4dc', 0.3); sh.position.set((k - 2.5) * 0.6, 2, -10); sh.rotation.set(Math.PI / 2 - 0.12, 0, (k - 2.5) * 0.06); d.add(sh); } }   // light pouring out of the door, back down the road
    // the dark: a wall of black, with eyes
    const dk = new THREE.Group(); scene.add(dk); U.dark = { g: dk, z: UZ + 80, speed: 4.6, eyes: [], on: false };
    for (let i = 0; i < 26; i++) { const s = S.gfx.glowSprite('#000000', 8 + (i % 5) * 3, 0.95); s.material.blending = THREE.NormalBlending; s.material.color.set('#05020c'); s.position.set((S.rnd(i * 3) - 0.5) * 12, (S.rnd(i * 7) - 0.3) * 10, -S.rnd(i * 5) * 6); dk.add(s); }
    const core = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), new THREE.MeshBasicMaterial({ color: '#030108', side: THREE.DoubleSide })); core.position.set(0, 2, -3); dk.add(core);
    for (let i = 0; i < 16; i++) { const e = new THREE.Group(); e.position.set((S.rnd(i * 11) - 0.5) * 10, (S.rnd(i * 13) - 0.2) * 7, 0.4); dk.add(e);
      for (const sd of [-1, 1]) { const ey = S.gfx.glowSprite(i % 4 ? '#e8e0ff' : '#ff6a9a', 0.7, 1); ey.position.x = sd * 0.35; e.add(ey); } U.dark.eyes.push({ e, ph: i * 1.7 }); }
    // tendrils: chains of black reaching forward out of it, writhing, feeling for her
    U.dark.tendrils = []; for (let i = 0; i < 9; i++) { const t = new THREE.Group(); dk.add(t); const segs = [];
      for (let k = 0; k < 10; k++) { const r = 0.55 * (1 - k / 11), s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: '#05020c' })); t.add(s); segs.push(s); }
      const tip = S.gfx.glowSprite('#8a5ad8', 0.9, 0.6); segs[segs.length - 1].add(tip);
      U.dark.tendrils.push({ segs, x: (i - 4) * 1.3, y: -1 + (i % 3) * 2.2, ph: i * 1.3, len: 5 + (i % 4) * 1.5 }); }
    dk.visible = false;
  };
  U.tickDark = function (dt, t, player) {
    const D = U.dark; if (!D || !D.on) return 0;
    D.speed = Math.min(5.6, D.speed + dt * 0.05); D.z += D.speed * dt; D.g.position.set(2, 7, D.z); D.g.visible = true;
    for (const e of D.eyes) { const bl = Math.sin(t * 1.3 + e.ph) > 0.93; e.e.scale.set(1, bl ? 0.1 : 1, 1); }
    for (const td of D.tendrils || []) td.segs.forEach((s, k) => { const u = k / td.segs.length, reach = td.len * (0.8 + Math.sin(t * 1.7 + td.ph) * 0.25);
      s.position.set(td.x + Math.sin(t * 2.3 + td.ph + u * 4) * u * 1.4, td.y + Math.cos(t * 1.9 + td.ph + u * 3) * u * 1.1, 0.5 + u * reach); });
    for (const b of U.ROAD) for (const s of b.g.children) if (s.userData.drop != null && s.position.z < D.z - 1) { s.userData.drop += dt; s.position.y -= s.userData.drop * 9 * dt; s.rotation.x += dt * 0.6; }   // the road falls away behind
    for (const b of U.ROAD) if (b.z1 < D.z - 1) b.gone = true;
    const lead = player.pos.z - D.z; D.growlT = (D.growlT || 0) - dt; if (lead < 7 && D.growlT <= 0) { D.growlT = 0.6 + lead * 0.25; S.audio.sfx('growl'); if (lead < 3) S.cam.shake(0.25); }   // the nearer it is, the more often you hear it
    for (const e of D.eyes) e.e.children.forEach(s => s.material.color.set(lead < 3 ? '#ff4a7a' : '#e8e0ff'));
    return lead;   // how far ahead of it she is
  };
  // glasslings: little crawlers of black glass on the cells' floor, circling, sharp to touch
  U.glasslings = [];
  U.addGlasslings = function () {
    for (let i = 0; i < 2; i++) { const g = new THREE.Group(); S.gfx.scene.add(g);
      const body = M(new THREE.OctahedronGeometry(0.42, 0), '#140c24', { mat: glass({ flat: true }), inkCol: '#a080ff' }); body.scale.set(1, 0.6, 1.3); body.position.y = 0.4; g.add(body);
      for (let k = 0; k < 4; k++) { const l = M(new THREE.ConeGeometry(0.06, 0.6, 4), '#140c24', { mat: glass({ flat: true }), ink: false }); l.position.set((k % 2 ? 1 : -1) * 0.32, 0.2, (k < 2 ? 1 : -1) * 0.2); l.rotation.z = (k % 2 ? -1 : 1) * 2.4; g.add(l); }
      for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), S.gfx.glow('#ff5a8a')); e.position.set(sd * 0.12, 0.5, 0.5); g.add(e); }
      U.glasslings.push({ g, a: i * Math.PI, r: 2.6 + i * 1.2, sp: 0.8 - i * 0.25, pos: g.position }); }
  };
  // the memory she gives drifts to the pool and goes out
  U.give = function (id) { const a = U.altars.find(q => q.id === id); if (a) { a.going = 0; } };
  U.tick = function (dt, t) {
    if (!U.built) return;
    if (!U.whispers) { U.addWhispers(); U.addCrystals(); U.addEye(); }
    if (U.eye && S.actors.player) { const e = U.eye, pl0 = S.actors.player; e.t += dt; const cyc = e.t % 9, blink = cyc > 8.4 ? 1 - Math.abs(Math.sin((cyc - 8.4) / 0.6 * Math.PI)) : 1; e.m.scale.y = Math.max(0.04, blink);
      e.m.lookAt(pl0.pos.x, pl0.pos.y + 1, pl0.pos.z); e.halo.material.opacity = 0.25 + Math.sin(t * 0.7) * 0.08; }   // it blinks, and it follows her
    for (const g of U.glints || []) g.gl.material.opacity = Math.pow(Math.max(0, Math.sin(t * g.sp + g.ph)), 18) * 0.95;
    const cam = S.gfx.camera.position;
    for (const w of U.whispers) { w.a += dt * w.sp; const op = Math.max(0, Math.sin(t * 0.25 + w.ph)) * 0.55; w.s.material.opacity = cam.z < -150 ? op : 0;
      w.s.position.set(Math.cos(w.a) * w.r, w.y + Math.sin(t * 0.3 + w.ph) * 0.8, UZ + 20 + Math.sin(w.a) * w.r * 1.6); }
    if (U.vaelShape) { const v = U.vaelShape, k = v.userData.k = S.clamp(v.userData.k + (v.userData.on ? dt : -dt) * 0.8, 0, 1); v.visible = k > 0.01; v.scale.setScalar(0.6 + k * 0.4); v.position.y = -3 + k * 3; v.children.forEach(c => { if (c.material) c.material.opacity = (c.material.userData.op0 = c.material.userData.op0 || c.material.opacity) * k; }); v.lookAt(cam.x, v.position.y, cam.z); }
    const pl = S.actors.player;
    for (const gl of U.glasslings) { gl.a += dt * gl.sp; const c = U.CELLS; gl.pos.set(c.x + Math.cos(gl.a) * gl.r, c.top + Math.abs(Math.sin(t * 9 + gl.a)) * 0.05, c.z + Math.sin(gl.a) * gl.r); gl.g.rotation.y = -gl.a + (gl.sp > 0 ? 0 : Math.PI);
      if (pl && Math.hypot(pl.pos.x - gl.pos.x, pl.pos.z - gl.pos.z) < 0.8 && Math.abs(pl.pos.y - gl.pos.y) < 1) { const dx = pl.pos.x - gl.pos.x, dz = pl.pos.z - gl.pos.z, d = Math.hypot(dx, dz) || 1; S.actors.hurtPlayer(dx / d, dz / d); } }
    // the crumbling shard: it shivers when she lands on it, then falls; a while later the dark puts it back
    for (const p of U.PLATS) if (p.crumble && U.climbParts) { const g = U.climbParts[U.PLATS.indexOf(p)];
      const on = pl && pl.climb && !pl.air && !p.gone && Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z) < p.r && Math.abs(pl.pos.y - p.top) < 0.1;
      if (on) { p.shake = (p.shake || 0) + dt; if (p.shake < dt * 1.5) S.audio.sfx('crack'); }
      if (p.shake > 0 && !p.gone) { g.position.x = p.x + Math.sin(t * 60) * 0.05 * Math.min(1, p.shake); if (!on) p.shake = Math.max(0, p.shake - dt * 0.3); if (p.shake > 0.9) { p.gone = true; p.fallT = 0; S.audio.sfx('crack'); S.fx.burst(V(p.x, p.top, p.z), ['#8a6aff', '#140c24'], 12, 2, 0.2, { life: 0.6, grav: 6 }); } }
      if (p.gone) { p.fallT += dt; g.position.y = p.top - p.fallT * p.fallT * 6; g.rotation.z = p.fallT * 0.6; if (p.fallT > 3.2) { p.gone = false; p.shake = 0; g.position.set(p.x, p.top, p.z); g.rotation.z = 0; } } }
    if (U.lift && U.lift.s.visible) U.lift.s.material.opacity = 0.4 + Math.sin(t * 3) * 0.15;
    S.ruin.tick(dt, t);
    if (U.shards) U.shards.rotation.y += dt * 0.004;
    for (const c of U.chains || []) c.g.rotation.z = Math.sin(t * 0.4 + c.ph) * 0.06;
    for (const a of U.altars) {
      if (a.going == null) { a.orb.position.y = a.y + Math.sin(t * 1.6 + a.x) * 0.08; continue; }
      a.going += dt * 0.35; const k = Math.min(1, a.going), wp = V(a.x, 1.6, a.z).lerp(V(0, 0.3, UZ + 24), S.smooth(k)); a.orb.position.set(wp.x - a.x, wp.y + Math.sin(k * Math.PI) * 1.5, wp.z - a.z); a.gl.position.copy(a.orb.position);
      a.gl.material.opacity = 0.75 * (1 - k); a.orb.scale.setScalar(1 - k * 0.9); if (k >= 1 && !a.done) { a.done = true; a.orb.visible = false; S.audio.sfx('word'); S.fx.burst(V(0, 0.4, UZ + 24), [a.col, '#2a1450'], 18, 2, 0.25, { up: 1.5, life: 0.9 }); }
    }
  };
})(window.SH);
