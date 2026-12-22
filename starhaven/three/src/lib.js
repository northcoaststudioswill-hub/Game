'use strict';
// Starhaven (3D): Chapter 2, the Library (built far off, at x around LX). A round hall of books three storeys tall
// round an open well, galleries joined by ladders, a dome of painted stars at the top where Thane keeps his desk.
// When the city's lights went out the Eclipse's black glass crept in after the dark: it has grown over the ladders
// and across the galleries, and the upper floors have been dark for a long time.
// Her paint here is the ward she learned in the Ash Yard: painted across the black glass, its light softens it and it
// melts away.
// She walks one gallery at a time (lvl 0, 1, 2): the ground under her is that gallery's floor, the railings hold her
// to it, and a ladder takes her up or down.
(function (S) {
  const LX = 1500, RAD = 10.6, INNER = 7.0;
  const L = S.lib = { LX, built: false, lvl: 0, LVY: [0, 4.2, 8.4], armed: false };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  const polar = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
  // the black glass: on which gallery, at what angle round it; melted by a ward painted across it
  L.GLASS = [{ lvl: 0, ang: 0.0, r: 9.6, wide: 0.3 }, { lvl: 1, ang: Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 1, ang: -Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 2, ang: Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 2, ang: -Math.PI / 2, r: 8.8, wide: 0.26 }];
  // the ladders: from a gallery up to the next, at an angle round the wall; the glass that covers each foot
  // the nearest unmelted glass on her gallery within r of her: a ward painted near it is turned to face it
  L.glassNear = (p, r) => { if (!S.world.inLib(p.pos.x)) return null; let best = null, bd = r;
    for (const gl of L.GLASS) { if (gl.melted || Math.abs(L.LVY[gl.lvl] - (p.pos.y || 0)) > 1.5) continue; const [x, z] = polar(gl.r, gl.ang), d = Math.hypot(LX + x - p.pos.x, z - p.pos.z); if (d < bd) { bd = d; best = { x: LX + x, z, d }; } }
    return best; };
  L.LADDERS = [{ from: 0, ang: 0.0, glass: 0 }, { from: 1, ang: Math.PI, glass: -1 }];
  L.height = function (x, z) { const lx = x - LX; if (Math.hypot(lx, z) > RAD + 3) return -12; return L.LVY[L.lvl]; };
  const angOf = (lx, z) => Math.atan2(lx, z);
  L.blocked = function (x, z) {
    const lx = x - LX, r = Math.hypot(lx, z), a = angOf(lx, z);
    for (const g of L.GLASS) if (!g.melted && g.lvl === L.lvl && Math.abs(S.angDiff(a, g.ang)) < g.wide && (g.lvl === 0 ? r > 7.4 : true)) return true;
    return false;
  };
  L.clamp = function (x, z) {
    let lx = x - LX, r = Math.hypot(lx, z) || 1e-4;
    if (r > RAD) { lx *= RAD / r; z *= RAD / r; r = RAD; }
    if (L.lvl > 0 && r < INNER + 0.3) { const k = (INNER + 0.3) / r; lx *= k; z *= k; }   // the railing round the well
    if (L.lvl === 0) for (const [cx, cz, cr] of [[0, 0, 2.4]]) { const dx = lx - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < cr) { lx = cx + dx / (d || 1) * cr; z = cz + dz / (d || 1) * cr; } }   // the great table
    return [LX + lx, z];
  };

  // ---------------------------------------------------------------- the hall
  L.build = function () {
    if (L.built) return; L.built = true; const scene = L.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(LX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    const spines = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2a1c18'; g.fillRect(0, 0, 256, 128);
      const cols = ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#4a2a5a', '#7a5a3a', '#2a2a3a', '#8a6a4a'];
      for (const row of [[4, 58], [66, 120]]) { let x = 2; while (x < 254) { const w = 4 + (x * 7 % 9), h = 40 + (x * 13 % 14); g.fillStyle = cols[(x * 3) % cols.length]; g.fillRect(x, row[1] - h, w, h); g.fillStyle = 'rgba(232,192,112,0.6)'; g.fillRect(x + 1, row[1] - h + 6, w - 2, 2); g.fillRect(x + 1, row[1] - 8, w - 2, 2); x += w + 1; }
        g.fillStyle = '#4a3020'; g.fillRect(0, row[1], 256, 6); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    // the floor of the hall: a wheel of boards round a compass rose
    { const g = new THREE.CircleGeometry(RAD + 0.6, 48); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, S.gfx.texMat('#8a6a4e', 'shingle', 8, 8)); m.receiveShadow = true; put(m, 0, 0, 0.005);
      const rose = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.5, 48), S.gfx.glow('#c8a060')); rose.rotation.x = -Math.PI / 2; put(rose, 0, 0, 0.02); }
    // the wall: books all the way up, three storeys of them
    for (let l = 0; l < 3; l++) { const h = 4.2; const wall = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.9, RAD + 0.9, h, 48, 1, true), new THREE.MeshToonMaterial({ map: spines, side: THREE.BackSide, gradientMap: S.gfx.gmap }));
      put(wall, 0, 0, L.LVY[l] + h / 2); }
    { const crown = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.9, RAD + 0.9, 2, 48, 1, true), S.gfx.texMat('#4a3a5a', 'stone', 8, 1, { side: THREE.BackSide })); put(crown, 0, 0, 13.6); }
    // the dome: deep blue, painted with stars, and the eight-pointed star of the Dusk House at the top
    { const dome = new THREE.Mesh(new THREE.SphereGeometry(RAD + 0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#141a48', side: THREE.BackSide, fog: false })); put(dome, 0, 0, 14.5);
      const pts = []; for (let i = 0; i < 160; i++) { const u = Math.random() * Math.PI * 2, v = Math.random() * 1.3, rr = (RAD + 0.6); pts.push(Math.sin(v) * Math.sin(u) * rr, Math.cos(v) * rr, Math.sin(v) * Math.cos(u) * rr); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff0c8', size: 0.12, fog: false })); put(st, 0, 0, 14.5); }
    // the galleries: rings of floor with a rail round the well
    for (let l = 1; l < 3; l++) { const y = L.LVY[l];
      const fl = new THREE.Mesh(new THREE.RingGeometry(INNER, RAD + 0.9, 48, 1), S.gfx.texMat('#7a5a40', 'shingle', 6, 6, { side: THREE.DoubleSide })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; put(fl, 0, 0, y);
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(INNER, INNER, 0.4, 48, 1, true), S.gfx.texMat('#5a4030', 'shingle', 6, 1, { side: THREE.DoubleSide })); S.gfx.ink(edge, 0.8); put(edge, 0, 0, y - 0.2);
      for (const yy of [0.55, 1.05]) { const rail = M(new THREE.TorusGeometry(INNER, 0.05, 4, 64), '#c8a060', { inkW: 0.5 }); rail.rotation.x = Math.PI / 2; put(rail, 0, 0, y + yy); }
      for (let i = 0; i < 32; i++) { const [px, pz] = polar(INNER, i / 32 * Math.PI * 2); const post = M(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), '#8a6a3a', { ink: false }); put(post, px, pz, y + 0.55); } }
    // the well's orrery: rings of gold, slowly turning, a star at the heart
    { const o = L.orrery = new THREE.Group(); put(o, 0, 0, 7.5);
      for (let i = 0; i < 3; i++) { const ring = M(new THREE.TorusGeometry(1.4 + i * 0.7, 0.04, 6, 48), '#e8c070', { ink: false }); ring.rotation.set(i * 0.7, i * 1.1, 0); o.add(ring); }
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), S.gfx.glow('#fff0c8')); o.add(heart); if (S.gfx.glowSprite) o.add(S.gfx.glowSprite('#ffd890', 3, 0.6)); }
    // the great table, its candles, and lecterns about the floor
    { const t = M(new THREE.CylinderGeometry(2.2, 2.2, 0.16, 32), '#5a3a26', { inkW: 0.8 }); put(t, 0, 0, 0.92); const leg = M(new THREE.CylinderGeometry(0.4, 0.7, 0.9, 12), '#3a2618'); put(leg, 0, 0, 0.45);
      for (let i = 0; i < 6; i++) { const [cx, cz] = polar(1.7, i / 6 * Math.PI * 2); const c = M(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6), '#f4ecdc', { ink: false }); put(c, cx, cz, 1.12); const f = S.gfx.flame(0.075, '#ffa040'); put(f, cx, cz, 1.25); }
      for (let i = 0; i < 4; i++) { const b = M(new THREE.BoxGeometry(0.5, 0.08, 0.36), ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#4a2a5a'][i], { inkW: 0.4 }); const [bx, bz] = polar(1.0, i * 1.7); put(b, bx, bz, 1.04, i); } }
    if (S.gfx.glowSprite) { const warm = S.gfx.glowSprite('#ffb860', 7, 0.35); put(warm, 0, 0, 1.6); }
    // the ladders: rails and rungs up the wall from one gallery to the next
    for (const ld of L.LADDERS) { const [x, z] = polar(RAD - 0.1, ld.ang), y0 = L.LVY[ld.from], y1 = L.LVY[ld.from + 1], g = new THREE.Group(); put(g, x, z, y0, ld.ang);
      for (const sx of [-0.32, 0.32]) { const r = M(new THREE.BoxGeometry(0.07, y1 - y0 + 1.2, 0.07), '#7a5a3a', { inkW: 0.5 }); r.position.set(sx, (y1 - y0 + 1.2) / 2, 0); g.add(r); }
      for (let y = 0.35; y < y1 - y0 + 1; y += 0.38) { const rung = M(new THREE.BoxGeometry(0.64, 0.05, 0.05), '#8a6a4a', { ink: false }); rung.position.set(0, y, 0); g.add(rung); } }
    // the black glass: a thicket of shards across the way, and a violet glow inside it
    const gm = S.gfx.mat('#140c24', { emissive: '#2a1048', ei: 0.8 });
    L.GLASS.forEach(gl => { const g = new THREE.Group(); const [x, z] = polar(gl.r, gl.ang); put(g, x, z, L.LVY[gl.lvl], gl.ang);
      for (let i = 0; i < 9; i++) { const h = 1.2 + (i * 37 % 10) / 10 * 1.6, sh = M(new THREE.ConeGeometry(0.22 + (i % 3) * 0.08, h, 5), '#140c24', { mat: gm, inkCol: '#9a7aff', inkW: 1.0 }); sh.position.set(((i * 53) % 11) / 11 * 3.2 - 1.6, h / 2, ((i * 29) % 7) / 7 * 1.6 - 0.8); sh.rotation.set(((i * 17) % 5 - 2) * 0.12, i, ((i * 23) % 5 - 2) * 0.14); g.add(sh); }
      if (S.gfx.glowSprite) { const gs = S.gfx.glowSprite('#8a5aff', 2.6, 0.35); gs.position.y = 1; g.add(gs); }
      gl.g = g; gl.melt = 0; });
    // a book left open in a dark alcove of the first gallery, and Thane's desk under the dome
    { const [x, z] = polar(9.6, Math.PI * 0.75); const lec = M(new THREE.BoxGeometry(0.6, 1.1, 0.4), '#4a3020', { inkW: 0.6 }); put(lec, x, z, L.LVY[1] + 0.55, Math.PI * 0.75); const bk = M(new THREE.BoxGeometry(0.62, 0.05, 0.42), '#e8dcc0', { inkW: 0.3 }); put(bk, x, z, L.LVY[1] + 1.14, Math.PI * 0.75); L.BOOK = { x: LX + x, z, lvl: 1 }; }
    { const [x, z] = polar(9.0, 0); const desk = M(new THREE.BoxGeometry(2.6, 0.9, 1.1), '#3a2618', { inkW: 0.8 }); put(desk, x, z, L.LVY[2] + 0.45);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), S.gfx.glow('#9ad8ff')); put(lamp, x - 0.8, z, L.LVY[2] + 1.1); if (S.gfx.glowSprite) put(S.gfx.glowSprite('#9ad8ff', 2, 0.5), x - 0.8, z, L.LVY[2] + 1.1);
      for (let i = 0; i < 5; i++) { const pile = M(new THREE.BoxGeometry(0.4, 0.06 * (i + 2), 0.3), ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#7a5a3a'][i], { inkW: 0.3 }); put(pile, x + 0.2 + i * 0.25 - 0.6, z - 0.1, L.LVY[2] + 0.9 + 0.03 * (i + 2), i * 0.3); } L.DESK = { x: LX + x, z: z - 1.4 }; }
    L.furnish();
  };

  // ---------------------------------------------------------------- a library people work in
  // the wall of books broken up by carved piers and arches, with a lamp on each; a pattern laid in the floor and a carpet
  // round the table; reading desks under green lamps, deep chairs, a globe, a card cabinet, ladders on their rail, trolleys
  // and piles of books waiting to go back; runners and benches on the galleries, ivy and pennants down from them
  L.furnish = function () {
    const D = S.decor, W = S.world, R = k => S.rnd(k + 1210), P = D.painter(), G = D.painter(), oak = '#7c543a', dk = '#53362a', lt = '#a8764e', gold = '#d0a458', BK = ['#7a3236', '#345478', '#6a5630', '#44684a', '#5a3568', '#8a5a3a', '#3a3a58', '#a07a4a'];
    const at = (r, a, y) => P.at(LX + Math.sin(a) * r, y, Math.cos(a) * r, a + Math.PI), gl = (r, a, y) => G.at(LX + Math.sin(a) * r, y, Math.cos(a) * r, a + Math.PI);   // from here +z looks in at the middle of the hall
    const clear = (l, a, w) => !L.GLASS.some(g => g.lvl === l && Math.abs(S.angDiff(a, g.ang)) < g.wide + w) && !L.LADDERS.some(d => (d.from === l || d.from + 1 === l) && Math.abs(S.angDiff(a, d.ang)) < 0.2 + w);
    const pile = (x, y, z, n, k) => { for (let i = 0; i < n; i++) { const w = 0.3 + R(k + i) * 0.12, r = (R(k + i * 3) - 0.5) * 0.9, h = 0.05 + R(k + i * 5) * 0.04; P.box(BK[Math.floor(R(k * 3 + i) * 8)], w, h, w * 0.74, x, y + h / 2, z, { ry: r }); P.box('#e8dcc0', w * 0.94, h * 0.66, w * 0.75, x + 0.012, y + h / 2, z, { ry: r }); y += h; } return y; };
    // piers, with an arch from each to the next over the shelves, and a cornice
    for (let l = 0; l < 3; l++) { const y = L.LVY[l]; for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * Math.PI * 2; if (!clear(l, a, 0.03)) continue; at(RAD + 0.78, a, y); P.box(oak, 0.4, 3.9, 0.26, 0, 1.95, 0); P.box(dk, 0.54, 0.34, 0.36, 0, 0.17, 0); P.box(lt, 0.52, 0.2, 0.36, 0, 3.62, 0); P.box(lt, 0.18, 2.9, 0.05, 0, 1.9, 0.14); if (k % 2 === l % 2) { P.box(gold, 0.05, 0.05, 0.26, 0, 2.5, 0.26); P.cyl(gold, 0.09, 0.05, 0.08, 8, 0, 2.52, 0.4); gl(RAD + 0.78, a, y); G.ball('#ffdf9a', 0.1, 0, 2.66, 0.4); } }
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; at(RAD + 0.8, a, y); P.box(dk, 4.3, 0.22, 0.24, 0, 3.92, 0); P.box(gold, 4.3, 0.04, 0.27, 0, 3.8, 0); if (clear(l, a, 0.1)) { P.box(dk, 3.9, 0.12, 0.2, 0, 0.06, 0); if (R(k + l * 20) < 0.7) { const n = 2 + Math.floor(R(k + l * 9) * 3); for (let i = 0; i < n; i++) P.box(BK[(k + i + l) % 8], 0.07, 0.3, 0.22, -0.8 + R(k * 7 + i + l) * 1.6, 1.98, 0.02, { rz: (R(k + i) - 0.5) * 0.5 }); } } } }
    // the floor: a border of darker boards, eight points of pale wood, a carpet
    { const c = document.createElement('canvas'); c.width = c.height = 1024; const q = c.getContext('2d'), m = 512, ring = (r, col, w) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(m, m, r, 0, 6.3); q.stroke(); }, U = 512 / (RAD + 0.9); q.clearRect(0, 0, 1024, 1024); ring(9.7 * U, 'rgba(58,34,30,0.6)', 0.9 * U); ring(9.15 * U, '#c89a58', 0.07 * U); ring(10.2 * U, '#c89a58', 0.07 * U); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; q.fillStyle = i % 2 ? '#c89a58' : '#8a5a7a'; q.save(); q.translate(m + Math.sin(a) * 9.68 * U, m + Math.cos(a) * 9.68 * U); q.rotate(-a + 0.785); q.fillRect(-0.16 * U, -0.16 * U, 0.32 * U, 0.32 * U); q.restore(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, h = 0.18, t = (r, b) => [m + Math.sin(b) * r * U, m + Math.cos(b) * r * U], tri = (b, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(...t(5.6, a)); q.lineTo(...t(8.7, a)); q.lineTo(...t(6.3, b)); q.fill(); }; tri(a - h, 'rgba(214,170,116,0.4)'); tri(a + h, 'rgba(84,48,44,0.5)'); }
      const cr = (r, col) => { q.fillStyle = col; q.beginPath(); q.arc(m, m, r * U, 0, 6.3); q.fill(); }; cr(5.35, '#d0a458'); cr(5.25, '#5a2438'); cr(4.7, '#c89a58'); cr(4.62, '#33285c'); cr(3.7, '#7a3248'); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; q.fillStyle = i % 2 ? '#e8c070' : '#b08ac8'; q.save(); q.translate(m + Math.sin(a) * 4.98 * U, m + Math.cos(a) * 4.98 * U); q.rotate(-a); q.beginPath(); q.moveTo(0, -0.2 * U); q.lineTo(0.13 * U, 0); q.lineTo(0, 0.2 * U); q.lineTo(-0.13 * U, 0); q.fill(); q.restore(); } for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; q.strokeStyle = 'rgba(232,192,112,0.75)'; q.lineWidth = 0.05 * U; q.beginPath(); q.arc(m + Math.sin(a) * 4.15 * U, m + Math.cos(a) * 4.15 * U, 0.3 * U, 0, 6.3); q.stroke(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const f = new THREE.Mesh(new THREE.CircleGeometry(RAD + 0.9, 48), new THREE.MeshToonMaterial({ map: t, transparent: true, gradientMap: S.gfx.gmap, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(LX, 0.014, 0); f.receiveShadow = true; L.scene.add(f); }
    // what stands on the floor of the hall, against the wall between the piers, solid
    const solid = (r, a, hw, hd, h) => { const lx = Math.sin(a) * r, z = Math.cos(a) * r; W.box(LX + lx, z, hw, hd, a, h).lib = 1; };
    for (const [a, k] of [[0.85, 0], [2.25, 1], [-0.85, 2], [-2.25, 3]]) {   // reading desks: a lamp, a book open, a chair pushed back, someone's papers
      at(8.9, a, 0); P.box(oak, 2, 0.08, 0.95, 0, 0.8, 0); P.box(dk, 1.8, 0.14, 0.8, 0, 0.7, 0); for (const x of [-0.88, 0.88]) for (const z of [-0.36, 0.36]) P.box(dk, 0.1, 0.8, 0.1, x, 0.4, z); P.box(oak, 1.96, 0.3, 0.06, 0, 0.98, -0.45);
      P.cyl(gold, 0.1, 0.13, 0.04, 9, -0.62, 0.86, -0.12); P.cyl(gold, 0.02, 0.02, 0.34, 6, -0.62, 1.03, -0.12); P.add(new THREE.CylinderGeometry(0.08, 0.2, 0.15, 10, 1, true), '#3a8a6a', -0.62, 1.24, -0.12); gl(8.9, a, 0); G.cyl('#d8ffd8', 0.16, 0.16, 0.02, 10, -0.62, 1.17, -0.12);
      for (const s of [-1, 1]) P.box('#efe4cc', 0.24, 0.03, 0.34, 0.02 + s * 0.13, 0.865, 0.12, { rz: s * 0.1 }); P.box(BK[k], 0.54, 0.02, 0.37, 0.02, 0.845, 0.12); for (let i = 0; i < 3; i++) P.box('#e4d8bc', 0.2, 0.012, 0.28, 0.55 + i * 0.05, 0.85 + i * 0.01, 0.1, { ry: i * 0.4 }); pile(0.72, 0.84, -0.2, 3 + k % 3, k * 17); P.cyl('#2a2440', 0.05, 0.06, 0.08, 8, 0.36, 0.88, -0.24); P.box('#f4ecdc', 0.02, 0.26, 0.05, 0.38, 1.02, -0.24, { rz: 0.4 });
      const c = 0.2 - k * 0.12; P.box(oak, 0.5, 0.06, 0.48, c, 0.48, 1.02, { ry: c }); P.box(BK[(k + 3) % 8], 0.44, 0.06, 0.42, c, 0.53, 1.02, { ry: c }); P.box(oak, 0.5, 0.62, 0.06, c, 0.86, 1.28, { ry: c }); for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) P.box(dk, 0.05, 0.48, 0.05, c + x, 0.24, 1.02 + z); solid(8.9, a, 1.05, 0.52, 0.9); }
    { const a = 1.55; at(8.9, a, 0); P.cyl(dk, 0.1, 0.42, 0.5, 8, 0, 0.25, 0); P.add(new THREE.TorusGeometry(0.62, 0.045, 5, 24), gold, 0, 1.12, 0, { rx: Math.PI / 2 }); P.add(new THREE.TorusGeometry(0.62, 0.03, 5, 24), gold, 0, 1.12, 0, { rx: 0.3 }); P.add(new THREE.SphereGeometry(0.54, 18, 12), '#3e5f8e', 0, 1.12, 0); for (let k = 0; k < 9; k++) { const u = R(k) * 6.3, v = (R(k + 9) - 0.5) * 2; P.add(new THREE.SphereGeometry(0.16 + R(k + 3) * 0.12, 6, 4), k % 2 ? '#c8a878' : '#8aa46a', Math.sin(u) * Math.cos(v) * 0.45, 1.12 + Math.sin(v) * 0.45, Math.cos(u) * Math.cos(v) * 0.45, { s: 0.9 }); } solid(8.9, a, 0.6, 0.6, 1.7); }   // the globe
    { const a = -1.55; at(9.2, a, 0); P.box(oak, 1.9, 1.35, 0.6, 0, 0.68, 0); P.box(lt, 2.02, 0.08, 0.72, 0, 1.38, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { P.box(dk, 0.27, 0.25, 0.04, -0.75 + i * 0.3, 0.28 + j * 0.3, 0.3); P.box(gold, 0.08, 0.03, 0.04, -0.75 + i * 0.3, 0.28 + j * 0.3, 0.335); } P.box(oak, 0.26, 0.24, 0.3, 0.15, 0.88, 0.46); P.box('#efe4cc', 0.2, 0.05, 0.26, 0.15, 1, 0.46); pile(-0.6, 1.42, 0, 5, 77); P.add(new THREE.SphereGeometry(0.15, 10, 8), '#e8dcc8', 0.6, 1.6, 0); P.cyl('#e8dcc8', 0.08, 0.12, 0.12, 8, 0.6, 1.47, 0); solid(9.2, a, 1, 0.4, 1.5); }   // the card cabinet, one drawer left out
    for (const [a, r, k] of [[1.98, 8.2, 0], [-1.98, 8.2, 1], [2.85, 8.5, 2], [-2.85, 8.5, 3]]) { const ch = S.house.couch(1.15, ['#4a3a72', '#6a3248', '#3a5a62', '#5a4a30'][k], ['#c8a050', '#4a7a72', '#c87a5a', '#7a5a9a'][k]); ch.position.set(LX + Math.sin(a) * r, 0, Math.cos(a) * r); ch.rotation.y = a + Math.PI + (k % 2 ? 0.3 : -0.3); L.scene.add(ch); W.circle(LX + Math.sin(a) * r, Math.cos(a) * r, 0.62, 1).lib = 1; }
    // a trolley of returns, and piles on the floor that have been there longer
    { const a = 0.42; at(8.4, a, 0); for (const y of [0.32, 0.78]) { P.box(oak, 1.2, 0.05, 0.5, 0, y, 0); for (let i = 0; i < 9; i++) { const h = 0.24 + R(i + y * 9) * 0.1; P.box(BK[Math.floor(R(i * 5 + y * 20) * 8)], 0.09, h, 0.34, -0.5 + i * 0.115, y + 0.03 + h / 2, 0, { rz: i === 8 ? -0.3 : 0 }); } } for (const x of [-0.58, 0.58]) { P.box(dk, 0.05, 1.05, 0.5, x, 0.62, 0); for (const z of [-0.2, 0.2]) P.add(new THREE.TorusGeometry(0.08, 0.025, 5, 10), dk, x, 0.09, z, { ry: Math.PI / 2 }); } solid(8.4, a, 0.65, 0.3, 1.1); }
    for (let k = 0; k < 22; k++) { const l = k < 12 ? 0 : k < 17 ? 1 : 2, a = R(k + 30) * Math.PI * 2, r = 9.95 + R(k + 60) * 0.35; if (!clear(l, a, 0.12) || l === 1 && Math.abs(S.angDiff(a, Math.PI * 0.75)) < 0.2) continue; at(r, a, L.LVY[l]); pile(0, 0, 0, 3 + Math.floor(R(k + 90) * 6), k * 31 + 5); if (k % 3 === 0) pile(0.42, 0, 0.1, 2, k * 7); }
    // the galleries: a runner all the way round, a bench at each quarter, a bracket under the floor at every pier
    for (let l = 1; l < 3; l++) { const y = L.LVY[l]; for (const [r0, r1, col] of [[8.05, 9.45, '#5a2438'], [8.15, 8.24, '#c89a58'], [9.26, 9.35, '#c89a58']]) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), S.gfx.mat(col, {})); m.rotation.x = -Math.PI / 2; m.position.set(LX, y + (r1 - r0 > 1 ? 0.012 : 0.018), 0); m.receiveShadow = true; L.scene.add(m); }
      for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * 6.283; at(RAD + 0.6, a, y - 0.3); P.box(oak, 0.2, 0.16, 3.6, 0, -0.02, 1.7); P.box(dk, 0.16, 0.14, 1.5, 0, -0.55, 0.6, { rx: 0.72 }); }
      // pennants of the house hung over the rail, and ivy from pots on it
      for (let k = 0; k < 8; k++) { const a = (k + 0.25) / 8 * 6.283; at(INNER - 0.07, a, y); if (k % 2) { P.box('#4a3a86', 0.8, 1.5, 0.03, 0, -0.35, 0); P.box(gold, 0.86, 0.06, 0.05, 0, 0.4, 0); P.box(gold, 0.8, 0.05, 0.04, 0, -1.02, 0); for (const r of [0, 0.785]) P.box('#efe0b0', 0.26, 0.26, 0.04, 0, -0.3, 0, { rz: r }); } else { P.cyl('#a8644c', 0.16, 0.11, 0.24, 9, 0, 1.2, -0.02); for (let i = 0; i < 26; i++) { const t = R(i + k * 40 + l), q = Math.floor(i / 5) - 2; P.box(['#4a7a5a', '#5c8e62', '#3c6a52'][i % 3], 0.11, 0.12, 0.05, q * 0.11 + Math.sin(i) * 0.05, 1.3 - (i % 5) * 0.24 * (0.5 + t), 0.1 + t * 0.1, { rz: i, rx: 0.4 }); } } } }
    { const m = S.gfx.mesh(P.geo(), '#ffffff', { mat: S.gfx.texMat('#ffffff', 'plaster', 1, 1, { vc: true }), inkW: 0.5 }); L.scene.add(m); const g = S.gfx.mesh(G.geo(), '#ffffff', { ink: false, cast: false, recv: false, mat: new THREE.MeshBasicMaterial({ vertexColors: true }) }); L.scene.add(g); }
    // warm light where the lamps are
    for (let k = 0; k < 8; k++) { const a = (k * 2 + 0.5) / 16 * 6.283, q = S.gfx.glowSprite('#ffb860', 2.4, 0.3); q.position.set(LX + Math.sin(a) * 10.9, 2.7, Math.cos(a) * 10.9); L.scene.add(q); } for (const a of [0.85, 2.25, -0.85, -2.25]) { const q = S.gfx.glowSprite('#c8ffc0', 1.5, 0.35); q.position.set(LX + Math.sin(a) * 8.9 + Math.cos(a) * 0.62, 1.15, Math.cos(a) * 8.9 - Math.sin(a) * 0.62); L.scene.add(q); }
    // the hall's furniture is on the ground floor only: upstairs there is nothing there to walk into
    L.solids = W.colliders.filter(c => c.lib);
  };

  L.setLvl = function (n) { L.lvl = n; for (const c of L.solids || []) c.off = n > 0; };

  // ---------------------------------------------------------------- every frame
  L.tick = function (dt) {
    const p = A().player;
    if (!L.built) return;
    if (L.orrery) { L.orrery.rotation.y += dt * 0.12; L.orrery.children.forEach((c, i) => { if (c.geometry && c.geometry.type === 'TorusGeometry') c.rotation.z += dt * (0.1 + i * 0.05); }); }
    if (!S.world.inLib(p.pos.x)) return;
    // glass melts in a ward's light
    for (const gl of L.GLASS) { if (gl.melted) continue; const [x, z] = polar(gl.r, gl.ang), gx = LX + x;
      const lit = S.ash.wardNear(V(gx, L.LVY[gl.lvl], z), 2.0);
      if (lit) { gl.melt += dt / 1.6; gl.g.scale.setScalar(Math.max(0.05, 1 - gl.melt)); gl.g.position.y = L.LVY[gl.lvl] - gl.melt * 0.6; if (Math.random() < dt * 20) S.fx.mote(V(gx, L.LVY[gl.lvl] + 0.8, z), '#c8a8ff', 0.3, 0.6);
        if (gl.melt >= 1) { gl.melted = true; gl.g.visible = false; S.fx.burst(V(gx, L.LVY[gl.lvl] + 0.8, z), ['#c8a8ff', '#8a5aff', '#ffffff'], 30, 3, 0.25, { life: 0.8 }); S.audio.sfx('crumble'); S.story.event('glassMelt', gl); } } }
    { const de = document.getElementById('darkedge'); if (de && de.style.opacity !== '0') de.style.opacity = 0; }
    if (L.armed && !S.story.busy) p.ink = Math.min(3, (p.ink || 0) + dt * 0.45);   // her paint comes back by itself in here: there is nothing to cut
  };
})(window.SH);
