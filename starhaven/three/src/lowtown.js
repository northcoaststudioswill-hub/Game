'use strict';
// Starhaven (3D): the Low Town, Chapter 2's city opened up. East of the foot of the Lamp Road, through an arch: the
// Night Market round the Star Well; south of it the hill of the Star-Watch, with the city's bell and the whole of
// Starhaven laid out below; east down the steps the Lantern Quay on the river Dusk, where people float lights for the
// names they cannot say; and over the bridge the Wishing Tree in its garden. Built when she comes out into the city
// between Chapter 2's parts (the story opens it); Chapter 1's street is left exactly as it was.
(function (S) {
  const L = S.low = { open: false, built: false, lamps: [], boats: [], zoneSeen: {} };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const sm = k => S.smooth(S.clamp(k, 0, 1));
  const QY = -2.2, TREE = [106, -52], WELL = [41, -51], BELL = [41, -93];
  // where she can walk: rectangles (in the city's own x, and z), each with the height of its ground
  const hill = (lx, z) => 7 * sm((-66 - z) / 20);
  const garden = (lx, z) => QY + 1.3 * sm(1 - Math.hypot(lx - TREE[0], z - TREE[1]) / 11);
  const RECTS = [
    { id: 'steps', x0: 57.4, x1: 62.8, z0: -54, z1: -48, h: (lx) => QY * S.clamp((lx - 57.7) / 4.8, 0, 1) },
    { id: 'bridge', x0: 70.8, x1: 92.2, z0: -52.7, z1: -49.3, h: (lx) => QY + Math.sin(S.clamp((lx - 71) / 21, 0, 1) * Math.PI) * 1.5 },
    { id: 'lane', x0: 13, x1: 24.2, z0: -43.6, z1: -38.9, h: () => 0 },
    { id: 'market', x0: 24, x1: 57.6, z0: -66, z1: -36.6, h: () => 0 },
    { id: 'watch', x0: 26, x1: 56, z0: -98, z1: -65.9, h: hill },
    { id: 'quay', x0: 59.4, x1: 71, z0: -82, z1: -30, h: () => QY },
    { id: 'garden', x0: 92, x1: 118, z0: -78, z1: -28, h: garden }];
  const ROAD = { id: 'road', x0: -13, x1: 13, z0: -44, z1: 52 };
  L.QY = QY; L.TREE = TREE; L.WELL = WELL; L.BELL = BELL;
  L.rectAt = (lx, z, m) => { m = m || 0; for (const r of RECTS) if (lx >= r.x0 - m && lx <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m) return r; return null; };
  L.height = (lx, z) => { if (lx < 12.4 || z > -28) return null; const r = L.rectAt(lx, z) || L.rectAt(lx, z, 0.7); return r ? r.h(lx, z) : null; };
  L.clamp = function (x, z) {
    const X = S.star.SX, lx = x - X; let bx = lx, bz = z, bd = 1e9;
    for (const r of [ROAD].concat(RECTS)) { const cx = S.clamp(lx, r.x0, r.x1), cz = S.clamp(z, r.z0, r.z1), d = (cx - lx) * (cx - lx) + (cz - z) * (cz - z); if (d < bd) { bd = d; bx = cx; bz = cz; if (d === 0) break; } }
    return [X + bx, bz];
  };
  // the part of the Low Town she is standing in (a card names each the first time)
  const ZONES = { market: ['THE NIGHT MARKET', 'Everything for sale but names'], watch: ['THE STAR-WATCH', 'The city\'s bell, and all of Starhaven below'],
    quay: ['THE LANTERN QUAY', 'On the river Dusk, where the lights are floated'], garden: ['THE WISHING TREE', 'Over the bridge, in its garden'] };
  L.ZONES = ZONES;
  L.zone = (lx, z) => { const r = L.rectAt(lx, z); return r && ZONES[r.id] ? r.id : null; };
  // the seven paper lanterns that went out with the names; she paints the light back into each
  L.LANTERNS = [[54.5, -39.5], [45.5, -61], [31, -77], [52.5, -95.5], [66, -78.5], [97, -33], [114, -71]];

  // what the stalls sell. Each is a boarded counter with a cloth over its front, its awning cut in scallops, and its own
  // trade laid out on it: lanterns, cloth, pies, books, fruit, the palmist's table, crockery, flowers. All of it one shape.
  function stalls(list) {
    const P = S.decor.painter(), X = S.star.SX, W = S.world, R = S.rnd, wood = '#7a5844', dark = '#57402f', C = ['#ffb060', '#ff8a6a', '#ffe08a', '#c8a0ff', '#8ad0ff'];
    const lathe = (col, pts, x, y, z, o) => P.add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 9), col, x, y, z, o);
    const basket = (x, z, col, y) => { lathe('#a8814e', [[0, 0], [0.24, 0], [0.31, 0.3], [0.33, 0.3], [0.33, 0.35], [0.28, 0.35], [0.27, 0.27], [0, 0.27]], x, y || 0, z); if (col) for (let k = 0; k < 7; k++) P.ball(col[k % col.length], 0.095, x + Math.sin(k * 2.4) * (k ? 0.16 : 0), (y || 0) + 0.34 + (k ? 0 : 0.08), z + Math.cos(k * 2.4) * (k ? 0.16 : 0)); };
    const flower = (x, y, z, c, s) => { for (let k = 0; k < 5; k++) P.add(new THREE.OctahedronGeometry(0.045 * s, 0), c, x + Math.sin(k * 1.257) * 0.05 * s, y, z + Math.cos(k * 1.257) * 0.05 * s, { sy: 0.6, ry: k }); P.add(new THREE.OctahedronGeometry(0.035 * s, 0), '#ffd040', x, y + 0.02, z); };
    const TRADE = [
      () => { for (let k = 0; k < 5; k++) { const x = -0.98 + k * 0.49, r = k % 2 ? 0.13 : 0.17, tall = k % 2; P.add(new THREE.SphereGeometry(r, 9, 6), C[k], x, 1.1 + r * (tall ? 1.4 : 0.9), 0.05 + (k % 2) * 0.16, { sy: tall ? 1.45 : 0.9 }); for (const s of [-1, 1]) P.cyl(dark, r * 0.5, r * 0.5, 0.04, 7, x, 1.1 + r * (tall ? 1.4 : 0.9) * (1 + s * 0.97), 0.05 + (k % 2) * 0.16); }
        for (let k = 0; k < 4; k++) { const x = -0.95 + k * 0.63; P.cyl(dark, 0.008, 0.008, 0.3, 3, x, 2.3, 0.85); P.add(new THREE.SphereGeometry(0.12, 8, 6), C[(k + 2) % 5], x, 2.05, 0.85, { sy: 1.2 }); } },   // Maris: paper lanterns, squat and tall, and more hung up to show
      () => { const c = ['#c8506a', '#4a6ad8', '#d8a03a', '#6a9a7a', '#8a5ab8', '#e8dcc8']; for (let k = 0; k < 6; k++) { const x = -0.9 + (k % 3) * 0.62, y = 1.13 + Math.floor(k / 3) * 0.2; P.cyl(c[k], 0.11, 0.11, 0.56, 9, x + Math.floor(k / 3) * 0.28, y, 0.02, { rz: Math.PI / 2 }); P.cyl('#e8dcc8', 0.03, 0.03, 0.62, 5, x + Math.floor(k / 3) * 0.28, y, 0.02, { rz: Math.PI / 2 }); }
        for (let k = 0; k < 4; k++) P.box(c[(k + 2) % 6], 0.44, 0.065, 0.34, 0.98, 1.05 + k * 0.066, 0.26, { ry: (k % 2 - 0.5) * 0.12 }); P.box(c[4], 0.5, 0.9, 0.03, -0.75, 0.72, 0.53); },   // bolts of cloth, and a length let down over the front
      () => { for (let k = 0; k < 6; k++) { const x = -0.95 + (k % 3) * 0.5, z = k < 3 ? 0.26 : -0.16; lathe('#c88a48', [[0, 0], [0.15, 0], [0.2, 0.08], [0.21, 0.1], [0.12, 0.15], [0, 0.17]], x, 1.02, z); P.cyl('#8a4a2a', 0.03, 0.03, 0.03, 6, x, 1.19, z); }
        lathe('#4a4a58', [[0, 0], [0.2, 0], [0.24, 0.16], [0.22, 0.3], [0.25, 0.32], [0.2, 0.33], [0.19, 0.27], [0, 0.26]], 0.86, 1.02, 0.05); P.cyl(dark, 0.015, 0.015, 0.5, 4, 0.94, 1.4, 0.05, { rz: -0.5 }); for (let k = 0; k < 3; k++) P.add(new THREE.SphereGeometry(0.11, 7, 5), '#d8a060', 0.5 + k * 0.16, 1.06, 0.36, { sx: 1.4, sy: 0.7, ry: 0.5 }); },   // Hob: pies, a pot of something, three loaves
      () => { for (let k = 0; k < 11; k++) { const h = 0.27 + R(k * 3) * 0.13, t = 0.07 + R(k * 5) * 0.05; P.box(['#7a3040', '#2f4a7a', '#3f6a50', '#8a6a30', '#4a3a6a'][k % 5], t, h, 0.24, -1.05 + k * 0.115, 1.02 + h / 2, -0.1, { rz: k === 10 ? -0.28 : 0 }); }
        for (let k = 0; k < 3; k++) P.box(['#8a6a30', '#7a3040', '#2f4a7a'][k], 0.36, 0.07, 0.26, 0.42, 1.06 + k * 0.072, 0.02, { ry: 0.3 * k }); P.box('#f2ead6', 0.26, 0.03, 0.34, -0.63, 1.04, 0.3, { rz: 0.09 }); P.box('#f2ead6', 0.26, 0.03, 0.34, -0.37, 1.04, 0.3, { rz: -0.09 });
        for (let k = 0; k < 5; k++) P.cyl('#e8dcb8', 0.045, 0.045, 0.42, 7, 0.98 + (k % 2) * 0.05, 1.06 + Math.floor(k / 2) * 0.085, 0.1 + (k % 2) * 0.1, { rx: Math.PI / 2, rz: 0.3 }); },   // books, one open, and charts rolled up
      () => { const c = [['#d8503a', '#c84038'], ['#e8a840', '#f0b850'], ['#7a4a9a', '#6a3a8a'], ['#8ab04a', '#9ac05a']]; for (let i = 0; i < 4; i++) { const x = -0.93 + i * 0.62; P.box(wood, 0.56, 0.16, 0.66, x, 1.1, 0.08, { rx: 0.22 }); for (let k = 0; k < 9; k++) P.ball(c[i][k % 2], 0.088, x - 0.17 + (k % 3) * 0.17, 1.22 - (Math.floor(k / 3) - 1) * 0.045, 0.08 + (Math.floor(k / 3) - 1) * 0.19); } },   // fruit, in sloping boxes
      () => { P.box('#4a3a7a', 2.6, 0.03, 1.12, 0, 1.03, 0); for (const s of [-1, 1]) P.box('#4a3a7a', 0.03, 0.45, 1.12, s * 1.3, 0.82, 0); P.cyl('#c8a050', 0.1, 0.14, 0.08, 9, 0, 1.08, 0.12); P.add(new THREE.SphereGeometry(0.17, 12, 9), '#cfe0ff', 0, 1.28, 0.12); for (let k = 0; k < 5; k++) P.box(k % 2 ? '#e8dcc8' : '#c8a8e8', 0.13, 0.012, 0.2, 0.52 + k * 0.1, 1.055 + k * 0.004, 0.24, { ry: 0.5 - k * 0.25 }); for (let k = 0; k < 4; k++) { const h = 0.14 + (k % 3) * 0.07; P.cyl('#f4ecdc', 0.035, 0.04, h, 6, -0.95 + k * 0.14, 1.05 + h / 2, -0.12 + (k % 2) * 0.2); P.ball('#ffd070', 0.026, -0.95 + k * 0.14, 1.09 + h, -0.12 + (k % 2) * 0.2, { sy: 1.7 }); } },   // Sister Quill's table: the ball, the cards, the candles
      () => { const c = ['#5a7ab0', '#c87a50', '#e0d4bc', '#5a8a7a']; for (let k = 0; k < 5; k++) lathe(c[k % 4], k % 2 ? [[0, 0], [0.09, 0], [0.16, 0.14], [0.13, 0.26], [0.06, 0.32], [0.09, 0.38], [0.05, 0.38], [0, 0.3]] : [[0, 0], [0.11, 0], [0.14, 0.2], [0.09, 0.3], [0.12, 0.34], [0.08, 0.34], [0, 0.28]], -1.0 + k * 0.32, 1.02, -0.12); for (let k = 0; k < 5; k++) lathe(c[(k + 1) % 4], [[0, 0], [0.06, 0], [0.15, 0.09], [0.13, 0.09], [0.05, 0.03], [0, 0.03]], -0.9 + k * 0.38, 1.02 + (k === 4 ? 0.05 : 0), 0.3); for (let k = 0; k < 4; k++) P.cyl(c[2], 0.17, 0.1, 0.03, 10, 0.92, 1.04 + k * 0.035, -0.08); },   // jars, bowls and a stack of plates
      () => { const c = ['#ff8aa8', '#fff6e4', '#ffcf6a', '#c0a0ff', '#ff9a7a']; for (let i = 0; i < 5; i++) { const x = -0.98 + i * 0.49, z = i % 2 ? 0.2 : -0.02; lathe(i % 2 ? '#8a8aa8' : '#7a5a62', [[0, 0], [0.13, 0], [0.18, 0.28], [0.15, 0.28], [0, 0.24]], x, 1.02, z); for (let k = 0; k < 3; k++) P.ball('#4f8a5a', 0.13, x + Math.sin(k * 2.1) * 0.08, 1.38, z + Math.cos(k * 2.1) * 0.08); for (let k = 0; k < 5; k++) flower(x + Math.sin(k * 1.257 + i) * 0.13, 1.52 - (k % 2) * 0.05, z + Math.cos(k * 1.257 + i) * 0.13, c[(i + (k > 3 ? 1 : 0)) % 5], 1.1); } }];   // buckets of flowers
    list.forEach(([lx, z, ry, c], i) => { P.at(X + lx, 0, z, ry);
      for (let k = 0; k < 6; k++) P.box(k % 2 ? wood : '#6e4e3c', 0.405, 0.9, 0.86, -1.03 + k * 0.412, 0.47, 0); P.box(dark, 2.62, 0.08, 1.08, 0, 0.98, 0); P.box(dark, 2.5, 0.1, 0.9, 0, 0.06, 0);
      P.box(c, 2.54, 0.2, 0.03, 0, 0.88, 0.55); for (let k = 0; k < 8; k++) P.add(new THREE.CircleGeometry(0.16, 8, Math.PI, Math.PI), k % 2 ? '#f0e8dc' : c, -1.11 + k * 0.317, 0.785, 0.556);   // the cloth, and its scalloped edge; the same again along the awning
      for (let k = 0; k < 6; k++) { P.add(new THREE.CircleGeometry(0.21, 9, Math.PI, Math.PI), k % 2 ? c : '#f0e8dc', -1.05 + k * 0.42, 2.42, 1.2); P.add(new THREE.CircleGeometry(0.21, 9, Math.PI, Math.PI), k % 2 ? c : '#f0e8dc', -1.05 + k * 0.42, 2.42, 1.19, { ry: Math.PI }); }
      P.cyl(dark, 0.03, 0.03, 2.5, 5, 0, 2.42, 1.17, { rz: Math.PI / 2 });
      TRADE[i % 8]();
      if (i !== 5) { const s = i % 2 ? 1 : -1, sx = s * 1.72, x = X + lx + sx * Math.cos(ry), zz = z - sx * Math.sin(ry); W.circle(x, zz, 0.34, 1);   // and what would not fit on it, beside it
        if (i % 3 === 0) basket(sx, 0, i === 6 ? ['#e0d4bc'] : [C[i % 5], C[(i + 1) % 5]]); else if (i % 3 === 1) { P.add(S.decor.barrelGeo().clone(), '#8a5e44', sx, 0.5, 0); if (i === 4) basket(sx, 0, ['#d8503a', '#e8a840'], 0.95); } else { P.ball('#a8967e', 0.3, sx, 0.24, 0.05, { sy: 0.85 }); P.ball('#b8a890', 0.24, sx + 0.1, 0.2, 0.42, { sy: 0.85 }); P.cyl('#8a7660', 0.07, 0.11, 0.12, 7, sx, 0.52, 0.05); } } });
    P.done({ inkW: 0.5 });
  }
  L.build = function () {
    if (L.built) return; L.built = true; S.sky.wideStar(); const X = S.star.SX, scene = S.gfx.scene, W = S.world, D = S.decor, kit = S.star.kit;
    const hAt = (lx, z) => { const h = L.height(lx, z); return h == null ? 0 : h; };
    const put = (o, lx, z, ry, y) => { o.position.set(X + lx, y == null ? hAt(lx, z) : y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
    const glowS = (col, size, op, lx, y, z) => { const g = S.gfx.glowSprite(col, size, op); g.position.set(X + lx, y, z); scene.add(g); return g; };
    // ---- the ground, a sheet for each piece, coloured by what it is
    const ground = (r, step, tex, rep, colour, pad) => {
      pad = pad == null ? 0.7 : pad; const w = r.x1 - r.x0 + pad * 2, d = r.z1 - r.z0 + pad * 2, geo = new THREE.PlaneGeometry(w, d, Math.max(2, Math.round(w / step)), Math.max(2, Math.round(d / step)));
      geo.rotateX(-Math.PI / 2); geo.translate(X + (r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), lx = x - X; pos.setY(i, r.h(S.clamp(lx, r.x0, r.x1), S.clamp(z, r.z0, r.z1)) - 0.012);
        c.set(colour(lx, z)); c.multiplyScalar(0.9 + S.noise2(x * 0.5, z * 0.5) * 0.2); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const g = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', tex, rep[0], rep[1], { vc: true })); g.receiveShadow = true; scene.add(g); return g; };
    const R = id => RECTS.find(r => r.id === id);
    ground(R('lane'), 1.4, 'cobble', [8, 3], () => '#6a6a8a');
    ground(R('market'), 1.5, 'cobble', [26, 22], (lx, z) => { const d = Math.hypot(lx - WELL[0], z - WELL[1]); return Math.abs(d - 5.2) < 0.4 ? '#b0a8d0' : d < 5.2 ? '#8a86a8' : Math.abs(d - 11) < 0.3 ? '#9a94b8' : '#6e6c8c'; });
    ground(R('watch'), 1.3, 'paving', [10, 10], (lx, z) => Math.abs(lx - 41) < 2.3 || z < -86 ? '#8a86a4' : '#3e5a52');
    ground(R('steps'), 0.4, 'paving', [2, 3], (lx) => Math.floor(lx * 2.5) % 2 ? '#a8a4c0' : '#8581a0', 0.1);
    ground(R('quay'), 1.6, 'paving', [4, 18], (lx) => lx > 69.6 ? '#a8a4c0' : '#737090');
    ground(R('garden'), 1.3, 'grass', [8, 14], (lx, z) => { const d = Math.hypot(lx - TREE[0], z - TREE[1]); return Math.abs(d - 7.5) < 0.9 || (Math.abs(z + 51) < 1.3 && lx < 99) ? '#a89c90' : d < 4 ? '#4a6a5c' : '#3a5e4a'; });
    // the land round it all, dark and far down, so no edge looks out on nothing; and the river Dusk through the middle
    { const far = new THREE.Mesh(new THREE.CircleGeometry(230, 40), S.gfx.mat('#1c1c34', { flat: true })); far.rotation.x = -Math.PI / 2; far.position.set(X + 60, -4.2, -60); scene.add(far);
      const river = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 300), new THREE.MeshBasicMaterial({ color: '#16204e' })); river.rotation.x = -Math.PI / 2; river.position.set(X + 81.4, QY - 1.0, -60); scene.add(river); L.river = river;
      const sheen = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 300), new THREE.MeshBasicMaterial({ color: '#5a6ad8', transparent: true, opacity: 0.16, depthWrite: false })); sheen.rotation.x = -Math.PI / 2; sheen.position.set(X + 81.4, QY - 0.96, -60); scene.add(sheen); L.sheen = sheen; }
    // a standing wall: from the bottom up to wherever the ground is, along a line (the hill's sides, the quay's back)
    const curtain = (ax, az, bx, bz, y0, top, col, n) => {
      n = n || 16; const pts = [], idx = []; for (let i = 0; i <= n; i++) { const u = i / n, lx = ax + (bx - ax) * u, z = az + (bz - az) * u; pts.push(X + lx, y0, z, X + lx, top(lx, z), z); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, S.gfx.mat(col, { flat: true })); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; scene.add(m); return m; };
    curtain(57.8, -99, 57.8, -66, QY - 1.2, (lx, z) => hill(lx, z) + 0.02, '#4a4868');
    curtain(57.8, -66, 57.8, -54, QY - 1.2, () => 0.02, '#4a4868', 4); curtain(57.8, -48, 57.8, -36, QY - 1.2, () => 0.02, '#4a4868', 4);
    curtain(25.2, -99, 25.2, -66, -4.2, (lx, z) => hill(lx, z) + 0.02, '#3a3a56'); curtain(25.2, -98.8, 57.8, -98.8, -4.2, () => 7.02, '#3a3a56', 4);
    curtain(71.2, -82.6, 71.2, -29.4, QY - 1.4, () => QY + 0.02, '#5a5878', 4); curtain(91.8, -78.6, 91.8, -27.4, QY - 1.4, () => QY + 0.02, '#3e5248', 4);
    curtain(58.8, -82.6, 71.2, -82.6, QY - 1.4, () => QY + 0.02, '#5a5878', 2); curtain(58.8, -29.4, 71.2, -29.4, QY - 1.4, () => QY + 0.02, '#5a5878', 2);
    // the quay's back wall, all sixty metres of it: piers, a string course and a coping that climbs with the hill; between the
    // piers the boatmen's stores (a round-headed door, a lit window, a shutter, a niche with a lamp for the river), rings, bills, ivy
    { const P = D.painter(), st = '#6a6890', lt = '#a49ec0', dk = '#33304e', wood = ['#6a4a3c', '#3c4a72', '#5a3a5a', '#4a5a54'], wx = 57.88, lamps = [], top = z => z < -66 ? hill(57.8, z) : 0.02, ivy = [];
      const bay = (z0, z1, n0) => { const N = Math.max(1, Math.round((z1 - z0) / 4.7)), w = (z1 - z0) / N;
        for (let i = 0; i <= N; i++) { const z = z0 + i * w, h = top(z) - QY; P.at(X + wx, QY, z, Math.PI / 2); P.box(st, 0.62, h, 0.34, 0, h / 2, 0.1); P.box(lt, 0.8, 0.2, 0.5, 0, Math.min(h, 2.5) + 0.02, 0.12); P.box(dk, 0.74, 0.34, 0.46, 0, 0.17, 0.12); if (h > 3.4) P.box(lt, 0.8, 0.22, 0.52, 0, h + 0.05, 0.1); }
        for (let i = 0; i < N; i++) { const z = z0 + (i + 0.5) * w, hA = top(z0 + i * w) - QY, hB = top(z0 + (i + 1) * w) - QY, h = Math.min(hA, hB), k = (i + n0) % 5; P.at(X + wx, QY, z, Math.PI / 2);
          P.box(st, w, 0.4, 0.14, 0, 0.2, 0.03); if (h > 2.4) P.box(lt, w, 0.14, 0.16, 0, 2.42, 0.04); P.box(lt, Math.hypot(w, hA - hB), 0.2, 0.44, 0, (hA + hB) / 2 + 0.06, 0.06, { rz: Math.atan2(hA - hB, w) });   /* (its own x runs back up the quay) */
          for (let q = 0; q < 9; q++) { const bx = (S.rnd(q * 3 + i * 17 + n0) - 0.5) * (w - 1), by = 0.6 + S.rnd(q * 7 + i * 5 + n0) * Math.max(0.6, h - 1.1); if (k < 3 && Math.abs(bx) < 1.25 && by < 2.3) continue; P.box(q % 3 ? '#54527a' : '#5e5c84', 0.5 + S.rnd(q + i) * 0.35, 0.2, 0.05, bx, by, 0.01); }   /* stones that show */
          if (k === 0 || k === 2) { const c = wood[(i + n0) % 4]; P.box(lt, 1.72, 1.7, 0.16, 0, 0.85, 0.02); P.arch(lt, 0.76, 0.11, 0.2, 0, 1.45, 0.04); P.add(new THREE.CircleGeometry(0.72, 14, 0, Math.PI), c, 0, 1.45, 0.125); P.box(c, 1.42, 1.45, 0.1, 0, 0.73, 0.08); for (const q of [-0.47, 0, 0.47]) P.box(dk, 0.03, 1.4, 0.02, q, 0.72, 0.14); for (const y of [0.35, 1.15]) P.box('#2a2838', 1.3, 0.07, 0.03, 0, y, 0.145); P.ball('#e8c070', 0.05, 0.5, 0.75, 0.18); P.box(st, 1.9, 0.14, 0.6, 0, 0.07, 0.24); }
          else if (k === 1) { P.box(lt, 1.3, 1.24, 0.12, 0, 1.45, 0.04); P.box('#ffd890', 1.04, 0.98, 0.03, 0, 1.45, 0.11); for (const q of [-0.27, 0.27]) P.box(dk, 0.05, 1, 0.05, q, 1.45, 0.13); P.box(dk, 1.06, 0.05, 0.05, 0, 1.5, 0.13); P.box(lt, 1.5, 0.12, 0.34, 0, 0.78, 0.12); for (const s of [-1, 1]) P.box(wood[(i + n0 + 1) % 4], 0.5, 1.1, 0.06, s * 0.94, 1.45, 0.08); for (let q = 0; q < 6; q++) P.ball(q % 2 ? '#5f9e78' : ['#f08aa0', '#c8a8ff', '#ffe08a'][(i + q) % 3], 0.12, -0.55 + q * 0.22, 0.96 + (q % 2) * 0.05, 0.24); lamps.push([z, 1.45]); }
          else if (k === 3) { P.arch(lt, 0.42, 0.09, 0.2, 0, 1.5, 0.05); P.box(dk, 0.8, 0.9, 0.05, 0, 1.12, 0.02); P.add(new THREE.CircleGeometry(0.4, 12, 0, Math.PI), dk, 0, 1.5, 0.05); P.box(lt, 1, 0.12, 0.34, 0, 0.66, 0.1); P.cyl('#2a2838', 0.1, 0.12, 0.08, 7, 0, 0.76, 0.14); P.box('#ffd890', 0.14, 0.24, 0.14, 0, 0.92, 0.14); lamps.push([z, 0.95]); for (const s of [-1, 1]) { P.add(new THREE.TorusGeometry(0.14, 0.03, 5, 10), '#2a2838', s * 1.5, 0.95, 0.08); P.box('#2a2838', 0.1, 0.1, 0.1, s * 1.5, 1.1, 0.05); } }
          else { for (let q = 0; q < 5; q++) P.add(new THREE.PlaneGeometry(0.5, 0.66), ['#e8dcc0', '#d8c8e8', '#c8706a', '#6a8ac0', '#e0b860'][(q + i) % 5], -1 + q * 0.5, 1.35 + (q % 2) * 0.3, 0.06 + q * 0.006, { rz: (S.rnd(q + i * 3) - 0.5) * 0.2 }); ivy.push({ x: X + wx + 0.1, y: QY, z: z + 0.9, face: Math.PI / 2, w: 1.5, h: Math.min(h + 0.3, 5.5), seed: 60 + i + n0 }); }
          if (h > 4.6) { P.box(lt, 1.1, 1.3, 0.1, 0, 3.75, 0.03); P.box(k % 2 ? '#ffd890' : '#4a4878', 0.84, 1.04, 0.03, 0, 3.75, 0.09); P.box(dk, 0.05, 1.06, 0.05, 0, 3.75, 0.11); P.box(dk, 0.86, 0.05, 0.05, 0, 3.75, 0.11); P.box(lt, 1.3, 0.12, 0.3, 0, 3.05, 0.1); } } };
      bay(-82.4, -66.4, 0); bay(-65.6, -54.6, 3); bay(-47.4, -36.2, 1); P.done(); D.ivy(ivy); for (const [z, y] of lamps) glowS('#ffcf8a', 2.2, 0.55, wx + 0.35, QY + y, z); }
    // ---- houses: the same Dusk townhouses, along the market's north and west sides and behind the quay
    const batch = new kit.Batch(), pal = [['#5c5a7e', '#2c3a72'], ['#6a6690', '#3c2c66'], ['#50547a', '#263a6a'], ['#666284', '#30305e'], ['#746a8e', '#4a2c5e']];
    const house = (lx, z, ry, i, y, floors, flank) => { const [wall, roof] = pal[i % pal.length];
      kit.townhouse(batch, new THREE.Matrix4().compose(V(X + lx, y || 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(1, 1, 1)), { w: 5.9, d: 6, floors: floors || 2 + (i % 3 === 0 ? 1 : 0), wall, roof, lamp: 0, seed: i + 3, banner: false, flank: flank || 0, plain: i >= 8 });
      const side = Math.abs(Math.sin(ry)) > 0.5; W.box(X + lx, z, side ? 3.2 : 3.1, side ? 3.1 : 3.2, 0, 9); };
    for (let i = 0; i < 5; i++) house(27.6 + i * 6.15, -33.3, Math.PI, i, 0, 0, i === 4 ? -1 : 0);
    for (let i = 0; i < 3; i++) house(20.7, -48.6 - i * 6.15, Math.PI / 2, i + 5, 0, 0, i === 0 ? -1 : 0);
    for (let i = 0; i < 4; i++) house(22.2, -70 - i * 7.2, Math.PI / 2, i + 8, hill(26, -70 - i * 7.2) - 0.4);
    for (let i = 0; i < 4; i++) house(63 + (i % 2) * 0.6, -26.2, Math.PI, i + 12, QY, 2);
    for (let i = 0; i < 2; i++) house(62.4 + i * 6.2, -85.9, 0, i + 16, QY, 2, i ? 1 : -1);
    batch.flush(scene); if (batch.windows[0]) batch.windows[0].material = S.gfx.glow('#ffcf8a');
    // the lane off the Lamp Road: walls either side, and an arch with the Low Town's name over it
    { const wallM = '#4e4e6c';
      const n = M(new THREE.BoxGeometry(12.6, 4.6, 0.7), wallM); put(n, 17.9, -38.3, 0, 2.3); W.box(X + 17.9, -38.3, 6.3, 0.4, 0, 5);
      const s = M(new THREE.BoxGeometry(22, 4.6, 0.7), wallM); put(s, 13.2, -44.4, 0, 2.3); W.box(X + 13.2, -44.4, 11, 0.4, 0, 5);
      const w2 = M(new THREE.BoxGeometry(0.7, 4.6, 6.2), wallM); put(w2, 24.1, -47.4, 0, 2.3);
      for (const z of [-43.6, -38.9]) { const p = M(new THREE.BoxGeometry(0.8, 4.4, 0.8), '#6a6690'); put(p, 14.2, z, 0, 2.2); }
      const top = M(new THREE.BoxGeometry(1.0, 0.9, 5.6), '#6a6690'); put(top, 14.2, -41.25, 0, 4.6);
      for (const sd of [-1, 1]) { const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2 * 96 / 512), new THREE.MeshBasicMaterial({ map: kit.sign('THE LOW TOWN'), fog: false })); sign.rotation.y = sd * Math.PI / 2; put(sign, 14.2 + sd * 0.52, -41.25, sd * Math.PI / 2, 4.6); }
      glowS('#ffd890', 2.6, 0.7, 14.2, 3.7, -41.25);
      // the lane's two walls: blind arches between pilasters, a coping, two lanterns, old bills pasted one over another, and ivy
      const P = D.painter(), st = '#6e6a8e', lt = '#a49ec0', dk = '#3c3a5a', bills = ['#e8dcc0', '#d8c8e8', '#c8706a', '#6a8ac0', '#e0b860'];
      for (const [lx, z, ry, w, at0] of [[17.9, -38.65, Math.PI, 12.6, [-4.2, 0, 4.2]], [18.8, -44.05, 0, 10.6, [-3.4, 0, 3.4]], [24.45, -47.4, Math.PI / 2, 6.2, [-1.55, 1.55]]]) { P.at(X + lx, 0, z, ry); P.box(st, w, 0.45, 0.16, 0, 0.22, 0.06); P.box(lt, w + 0.1, 0.22, 0.95, 0, 4.7, -0.33); P.box(st, w, 0.14, 0.18, 0, 4.1, 0.05);
        at0.forEach((x, i) => { P.box(dk, 1.9, 2.0, 0.04, x, 1.45, 0.01); P.add(new THREE.CircleGeometry(0.95, 14, 0, Math.PI), dk, x, 2.45, 0.035); P.arch(lt, 1.03, 0.1, 0.2, x, 2.45, 0.04); for (const s of [-1, 1]) P.box(lt, 0.2, 2.1, 0.2, x + s * 1.03, 1.45, 0.04); P.box(lt, 0.26, 0.42, 0.28, x, 3.5, 0.05);
          for (let k = 0; k < 4; k++) if ((i + k + (ry ? 1 : 0)) % 3) P.add(new THREE.PlaneGeometry(0.44, 0.58), bills[(i * 2 + k) % 5], x - 0.55 + (k % 3) * 0.5, 1.35 + (k % 2) * 0.52, 0.05 + k * 0.006, { rz: (S.rnd(k + i * 7 + lx) - 0.5) * 0.2 }); });
        for (let i = 0; i < at0.length - 1; i++) { const x = (at0[i] + at0[i + 1]) / 2; P.box(st, 0.5, 4.0, 0.2, x, 2.05, 0.06); P.box(lt, 0.64, 0.18, 0.28, x, 4.1, 0.08); if (at0.length > 2 && i === (ry ? 1 : 0)) { P.box('#2a2838', 0.06, 0.06, 0.5, x, 3.1, 0.34); P.cyl('#2a2838', 0.02, 0.17, 0.14, 6, x, 3.02, 0.55); P.box('#ffd890', 0.17, 0.26, 0.17, x, 2.82, 0.55); P.box('#2a2838', 0.22, 0.05, 0.22, x, 2.67, 0.55); glowS('#ffcf8a', 2.4, 0.7, ry ? lx - x : lx + x, 2.82, ry ? z - 0.55 : z + 0.55); } } }
      P.done(); D.ivy([{ x: X + 23.3, y: 0, z: -38.7, face: Math.PI, w: 1.7, h: 4.6, seed: 31 }, { x: X + 15.4, y: 0, z: -44.0, face: 0, w: 1.4, h: 4.2, seed: 32 }, { x: X + 24.0, y: 0, z: -52.9, face: Math.PI / 2, w: 1.1, h: 5.2, seed: 33 }, { x: X + 33.9, y: 0, z: -36.55, face: Math.PI, w: 1.3, h: 5.4, seed: 34 }]); }
    // ---- the Night Market: the Star Well in the middle, stalls round it under striped awnings, lanterns strung to it
    { const g = new THREE.Group(); put(g, WELL[0], WELL[1]);
      const basin = M(new THREE.CylinderGeometry(2.5, 2.7, 0.7, 20), '#8a86a8'); basin.position.y = 0.35; g.add(basin);
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.25, 24), S.gfx.glow('#5a7aff', 0.85)); water.rotation.x = -Math.PI / 2; water.position.y = 0.66; g.add(water);
      const col = M(new THREE.CylinderGeometry(0.28, 0.4, 3.2, 8), '#a8a4c8'); col.position.y = 1.9; g.add(col);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), S.gfx.glow('#fff0c0')); star.position.y = 4.1; star.scale.y = 1.4; g.add(star); L.wellStar = star;
      const gl = S.gfx.glowSprite('#ffe8a0', 6, 0.6); gl.position.y = 4.1; g.add(gl); L.wellGlow = gl; W.circle(X + WELL[0], WELL[1], 2.75, 2); }
    const STALLS = [[30, -45.5, 0.5, '#c8506a'], [36.5, -41.5, 0.15, '#4a6ad8'], [45.5, -41.5, -0.15, '#d8a03a'], [52, -45.5, -0.5, '#6a4ab8'], [53.5, -57, -1.9, '#3a9a8a'], [47, -62, -2.8, '#c8506a'], [35, -62, 2.8, '#d8a03a'], [28.5, -57, 1.9, '#4a6ad8']];
    for (const st of STALLS) st[2] = Math.atan2(WELL[0] - st[0], WELL[1] - st[1]);   /* every stall faces the Star Well */
    L.STALLS = STALLS;
    { const posts = [], awn = [], awn2 = [], hang = [], cols = ['#ffb060', '#ff8a6a', '#ffe08a', '#c8a0ff', '#8ad0ff'];
      STALLS.forEach(([lx, z, ry, c], i) => { const cs = Math.cos(ry), sn = Math.sin(ry), at = (dx, dz) => [X + lx + dx * cs + dz * sn, z - dx * sn + dz * cs];
        { const [x, zz] = at(0, 0); W.box(x, zz, 1.3, 0.55, ry, 1.2); }
        for (const [dx, dz] of [[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]]) { const [x, zz] = at(dx, dz); posts.push({ x, y: 1.25, z: zz }); }
        for (let k = 0; k < 6; k++) { const [x, zz] = at(-1.05 + k * 0.42, 0.25); (k % 2 ? awn : awn2).push({ x, y: 2.62 + 0.0, z: zz, ry, rx: 0.22, c: k % 2 ? c : '#f0e8dc' }); }
        { const [x, zz] = at(0, 0.75); hang.push({ x, y: 2.15, z: zz, c: cols[i % 5] }); glowS(cols[i % 5], 2.2, 0.5, x - X, 2.15, zz); } });
      stalls(STALLS);
      D.inst(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 5), '#3a2a2a', posts, { ink: false });
      const am = new THREE.MeshLambertMaterial({ color: '#ffffff' }); D.inst(new THREE.BoxGeometry(0.42, 0.06, 1.9), '#ffffff', awn, { ink: false, mat: am }); D.inst(new THREE.BoxGeometry(0.42, 0.06, 1.9), '#ffffff', awn2, { ink: false, mat: am });
      // lanterns strung from the Star Well out to six poles, sagging, every colour the market has
      const poles = [], lines = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.52, px = WELL[0] + Math.sin(a) * 12.5, pz = WELL[1] + Math.cos(a) * 12.5; poles.push({ x: X + px, y: 2.6, z: pz });
        const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12, lx = WELL[0] + (px - WELL[0]) * u, z = WELL[1] + (pz - WELL[1]) * u, y = 4.6 + (5.2 - 4.6) * u - Math.sin(u * Math.PI) * 1.1; pts.push(V(X + lx, y, z)); if (j > 0 && j < 12) hang.push({ x: X + lx, y: y - 0.22, z, c: cols[(j + k) % 5], s: 0.8 }); }
        lines.push(pts); }
      D.inst(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 6), '#2a2838', poles);
      for (const pts of lines) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#22202e' })));
      L.hang = D.inst(new THREE.SphereGeometry(0.17, 8, 6), '#ffffff', hang, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }) }); L.hang.scale.y = 1; }
    // barrels and crates about the market; a balustrade where the ground drops to the quay
    { const crates = [], barrels = [], bal = [], rail = [];
      for (const [lx, z] of [[26, -38.5], [27.2, -38.2], [26.4, -64.6], [56, -37.6], [55.2, -64.8], [49, -38], [33, -65]]) crates.push({ x: X + lx, y: 0.35, z, ry: lx });
      for (const [lx, z] of [[25.2, -52], [25.3, -53.1], [56.6, -38.8], [41, -65.4], [42.1, -65.2]]) barrels.push({ x: X + lx, y: 0.5, z });
      for (let z = -65.6; z <= -36.8; z += 1.2) { if (z > -54.3 && z < -47.7) continue; bal.push({ x: X + 57.75, y: 0.5, z }); }
      rail.push({ x: X + 57.75, y: 1.02, z: -60, sz: 12 / 11.6 }, { x: X + 57.75, y: 1.02, z: -42.2, sz: 1 });
      D.inst(D.crateGeo(), '#ffffff', crates, { mat: D.tinted('#8a6a58'), inkW: 0.7 }); D.inst(D.barrelGeo(), '#ffffff', barrels, { mat: D.tinted('#8a5e44'), inkW: 0.7 });
      D.inst(new THREE.CylinderGeometry(0.09, 0.12, 1.0, 6), '#a8a4c8', bal, { ink: false }); D.inst(new THREE.BoxGeometry(0.26, 0.12, 11.6), '#a8a4c8', rail); }
    // ---- the Star-Watch: a path up between dark gardens, the bell under its dome, rails round the top, a spyglass
    { const trees = [], tops = [], lampP = [], bal = [], rails = [], cols = [], bench = [];
      for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, lx = 41 + sd * (5 + S.rnd(i * 3) * 9), z = -68.5 - S.rnd(i * 7) * 16, y = hill(lx, z), s = 0.8 + S.rnd(i) * 0.6; trees.push({ x: X + lx, y: y + 0.6 * s, z, s }); tops.push({ x: X + lx, y: y + 2.2 * s, z, s, c: ['#2e5a5a', '#3a4a7a', '#34605a'][i % 3] }); W.circle(X + lx, z, 0.3, 3); }
      D.inst(new THREE.CylinderGeometry(0.12, 0.16, 1.2, 5), '#3a2a2a', trees, { ink: false });
      D.inst(new THREE.ConeGeometry(1.0, 3.0, 7), '#ffffff', tops, { mat: new THREE.MeshLambertMaterial({ color: '#ffffff' }) });
      for (const z of [-69, -76, -83]) for (const sd of [-1, 1]) { const lx = 41 + sd * 2.9, y = hill(lx, z); lampP.push({ x: X + lx, y: y + 1.3, z }); L.lamps.push(glowS('#ffd890', 2.6, 0.75, lx, y + 2.75, z)); W.circle(X + lx, z, 0.15, 2.6); }
      D.inst(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 6), '#2a2838', lampP);
      for (let lx = 26.3; lx <= 55.8; lx += 1.3) bal.push({ x: X + lx, y: 7.5, z: -98.1 });
      for (let z = -97; z <= -86; z += 1.3) { bal.push({ x: X + 26.2, y: 7.5, z }, { x: X + 55.9, y: 7.5, z }); }
      D.inst(new THREE.CylinderGeometry(0.09, 0.12, 1.0, 6), '#a8a4c8', bal, { ink: false });
      rails.push({ x: X + 41, y: 8.02, z: -98.1, sx: 29.8 }, { x: X + 26.2, y: 8.02, z: -92, sx: 12.2, ry: Math.PI / 2 }, { x: X + 55.9, y: 8.02, z: -92, sx: 12.2, ry: Math.PI / 2 });
      D.inst(new THREE.BoxGeometry(1, 0.12, 0.26), '#a8a4c8', rails);
      // the bell: six columns, a dome, and the bell itself, bronze, with its rope
      const g = new THREE.Group(); put(g, BELL[0], BELL[1], 0, 7);
      const base = M(new THREE.CylinderGeometry(3.3, 3.5, 0.3, 18), '#9a96b4'); base.position.y = 0.15; g.add(base);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; cols.push({ x: X + BELL[0] + Math.sin(a) * 2.8, y: 7 + 2.3, z: BELL[1] + Math.cos(a) * 2.8 }); W.circle(X + BELL[0] + Math.sin(a) * 2.8, BELL[1] + Math.cos(a) * 2.8, 0.3, 4); }
      D.inst(new THREE.CylinderGeometry(0.22, 0.26, 4.0, 8), '#c8c4dc', cols);
      const ringT = M(new THREE.CylinderGeometry(3.2, 3.2, 0.35, 18), '#c8c4dc'); ringT.position.y = 4.45; g.add(ringT);
      const dome = M(new THREE.SphereGeometry(3.1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#2c3a72'); dome.position.y = 4.6; dome.scale.y = 0.8; g.add(dome);
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), S.gfx.glow('#e8e8ff')); fin.position.y = 7.5; g.add(fin);
      const bell = new THREE.Group(); bell.position.y = 4.3; g.add(bell); L.bell = bell;
      const body = M(new THREE.CylinderGeometry(0.35, 0.85, 1.2, 14, 1, true), '#b88a3a'); body.position.y = -0.9; bell.add(body);
      const cap = M(new THREE.SphereGeometry(0.36, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#b88a3a'); cap.position.y = -0.3; bell.add(cap);
      const clap = M(new THREE.SphereGeometry(0.14, 8, 6), '#5a4020', { ink: false }); clap.position.y = -1.5; bell.add(clap);
      const rope = M(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 4), '#c8b890', { ink: false }); rope.position.set(0.5, 1.9, 0); g.add(rope);
      L.bellGlow = glowS('#ffd890', 5, 0.35, BELL[0], 10.4, BELL[1]);
      // a brass spyglass on a stand, pointed at the palace; benches looking north over the city
      const sp = new THREE.Group(); put(sp, 51, -88.4, 0, 7); const leg = M(new THREE.CylinderGeometry(0.05, 0.09, 1.2, 6), '#2a2838'); leg.position.y = 0.6; sp.add(leg);
      const tube = M(new THREE.CylinderGeometry(0.07, 0.11, 1.1, 8), '#c8a050'); tube.rotation.x = Math.PI / 2 - 0.25; tube.position.set(0, 1.3, 0.1); sp.add(tube); W.circle(X + 51, -88.4, 0.25, 1.5);
      for (const lx of [33, 47]) { bench.push({ x: X + lx, y: 7.5, z: -87.4 }); W.box(X + lx, -87.4, 1.1, 0.3, 0, 0.8); }
      D.inst(new THREE.BoxGeometry(2.2, 0.12, 0.5), '#4a4a68', bench); }
    // what grows on it: rough grass and small night flowers either side of the path, and in the Wishing Tree's garden over the river
    { const grass = [], fl = [], R = S.rnd, put1 = (lx, z, i, y) => { if (i % 9) grass.push({ x: X + lx, y: y - 0.02, z, ry: R(i) * 6.28, s: 0.95 + R(i * 3) * 1.0, c: i % 2 ? '#9cc4b0' : '#86a8b4' }); else fl.push({ x: X + lx, y: y + 0.26 + R(i * 5) * 0.1, z, ry: R(i) * 6.28, rx: (R(i * 3) - 0.5) * 0.6, s: 1 + R(i * 13) * 0.5, c: ['#e8e0ff', '#b8a8ff', '#ffe6a8', '#a8d0ff'][i % 4] }); };
      for (let i = 0; i < 1050; i++) { const k = i - i % 6, lx = 26.4 + R(k * 3.3) * 29.2 + (R(i * 7.1) - 0.5) * 2.6, z = -67 - R(k * 5.7) * 18.4 + (R(i * 9.3) - 0.5) * 2.6; if (Math.abs(lx - 41) < 2.7 || lx < 26 || lx > 56 || z > -66.6 || z < -85.8) continue; put1(lx, z, i, hill(lx, z)); }
      for (let i = 0; i < 700; i++) { const k = i - i % 6, lx = 93 + R(k * 3.7) * 24.5 + (R(i * 7.3) - 0.5) * 2.4, z = -77 + R(k * 6.1) * 48 + (R(i * 9.7) - 0.5) * 2.4, d = Math.hypot(lx - TREE[0], z - TREE[1]); if (lx < 92.4 || lx > 117.8 || z < -77.8 || z > -28.2 || Math.abs(d - 7.5) < 1.1 || d < 1.6 || (Math.abs(z + 51) < 1.6 && lx < 99.5)) continue; put1(lx, z, i, garden(lx, z)); }
      S.garnish.meadow(grass, fl); }
    // ---- the steps down, and the Lantern Quay: bollards, coils, nets, lamps, and boats on the river with a light in each
    { const boll = [], lampP = [], crates = [], side = [];
      // the stair runs out onto the quay between two low walls that step down with it
      for (const z of [-54.2, -47.8]) { for (let k = 0; k < 6; k++) side.push({ x: X + 58.1 + k * 0.85, y: -0.45 - k * 0.38, z }); W.box(X + 60.3, z, 2.5, 0.2, 0, 3); }
      D.inst(new THREE.BoxGeometry(0.85, 2.2, 0.4), '#8a86a8', side);
      for (let z = -80; z <= -32; z += 6) { if (Math.abs(z + 51) < 3) continue; boll.push({ x: X + 70.5, y: QY + 0.3, z }); W.circle(X + 70.5, z, 0.22, 0.8); }
      D.inst(new THREE.CylinderGeometry(0.16, 0.2, 0.6, 8), '#2a2838', boll);
      for (const z of [-76, -62, -40, -33]) { lampP.push({ x: X + 60.4, y: QY + 1.3, z }); L.lamps.push(glowS('#ffd890', 2.8, 0.75, 60.4, QY + 2.75, z)); W.circle(X + 60.4, z, 0.15, 2.6); }
      D.inst(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 6), '#2a2838', lampP);
      for (const [lx, z] of [[61, -36], [61.8, -35.6], [61.3, -36.9], [68, -80], [67, -80.6], [60.6, -68]]) { crates.push({ x: X + lx, y: QY + 0.35, z, ry: z }); }
      D.inst(D.crateGeo(), '#ffffff', crates, { mat: D.tinted('#8a6a58'), inkW: 0.7 }); W.box(X + 61.4, -36.2, 1, 0.9, 0, 1); W.box(X + 67.5, -80.3, 1, 0.6, 0, 1);
      const net = M(new THREE.ConeGeometry(0.9, 1.5, 7, 1, true), '#8a9aa8', { ink: false }); put(net, 68.6, -37, 0, QY + 0.75);
      for (const [z, ry, col] of [[-36, 0.1, '#6a3a4a'], [-44, -0.05, '#3a4a7a'], [-60, 0.08, '#4a6a5a'], [-68, -0.1, '#7a5a3a'], [-76, 0.04, '#5a3a6a']]) {
        const b = new THREE.Group(); b.position.set(X + 73.4, QY - 0.95, z); b.rotation.y = ry; scene.add(b);
        const hull = M(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), col); hull.scale.set(0.95, 0.7, 2.5); hull.position.y = 0.55; b.add(hull);
        const deck = M(new THREE.BoxGeometry(1.5, 0.08, 3.6), '#8a6a4a', { ink: false }); deck.position.y = 0.5; b.add(deck);
        const mast = M(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 5), '#3a2a2a', { ink: false }); mast.position.set(0, 1.6, -0.4); b.add(mast);
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), S.gfx.glow('#ffc870')); lan.position.set(0, 2.5, -0.4); b.add(lan);
        const gl = S.gfx.glowSprite('#ffc870', 2.4, 0.6); gl.position.set(0, 2.5, -0.4); b.add(gl); L.boats.push({ g: b, ph: z, y: QY - 0.95 }); } }
    // lights set afloat on the Dusk, one for every name somebody cannot say; they come down the river and under the bridge
    { const n = 46, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = X + 75.5 + S.rnd(i * 5) * 15.5; p[i * 3 + 1] = QY - 0.88; p[i * 3 + 2] = -150 + S.rnd(i * 9) * 180; }
      geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); L.floats = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd080', size: 0.42, transparent: true, opacity: 0.95, depthWrite: false, fog: false })); L.floats.frustumCulled = false; scene.add(L.floats); }
    // ---- the bridge: an arch of planks over the river, rails, a lamp at each end
    { const planks = [], posts = [], seg = 14; for (let i = 0; i < seg; i++) { const u = (i + 0.5) / seg, lx = 71 + u * 21, y = QY + Math.sin(u * Math.PI) * 1.5, slope = Math.cos(u * Math.PI) * Math.PI * 1.5 / 21; planks.push({ x: X + lx, y: y - 0.16, z: -51, rz: Math.atan(slope) });
        for (const z of [-52.9, -49.1]) posts.push({ x: X + lx, y: y + 0.45, z }); }
      D.inst(new THREE.BoxGeometry(1.62, 0.28, 3.9), '#7a5a40', planks); D.inst(new THREE.BoxGeometry(0.12, 1.0, 0.12), '#4a3020', posts, { ink: false });
      for (const z of [-52.9, -49.1]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V(X + 71 + u * 21, QY + Math.sin(u * Math.PI) * 1.5 + 0.95, z)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a1c14' }))); }
      for (const lx of [71.6, 91.4]) for (const z of [-53.1, -48.9]) { const p = M(new THREE.CylinderGeometry(0.07, 0.1, 2.4, 6), '#2a2838'); put(p, lx, z, 0, QY + 1.2); L.lamps.push(glowS('#ffb860', 2.4, 0.7, lx, QY + 2.55, z)); }
      for (const lx of [76, 87]) { const pier = M(new THREE.BoxGeometry(0.9, 2.6, 3.4), '#5a5878', { ink: false }); put(pier, lx, -51, 0, QY - 0.9); } }
    // ---- the garden: the Wishing Tree on its mound, hung with lights and paper; stone lanterns; a pond; blossom trees
    { const g = new THREE.Group(); put(g, TREE[0], TREE[1], 0, garden(TREE[0], TREE[1]));
      const trunk = M(new THREE.CylinderGeometry(0.55, 1.0, 5.2, 9), '#4a3440'); trunk.position.y = 2.6; g.add(trunk);
      for (const [dx, dy, dz, r] of [[1.6, 3.6, 0.4, 0.3], [-1.5, 3.9, -0.6, 0.28], [0.3, 4.2, 1.6, 0.26], [-0.4, 4.0, -1.7, 0.26]]) { const br = M(new THREE.CylinderGeometry(r * 0.6, r, 3.2, 6), '#4a3440', { ink: false }); br.position.set(dx, dy + 1, dz); br.rotation.set(dz * 0.3, 0, -dx * 0.35); g.add(br); }
      const leaf = [], wish = [], lan = [];
      for (const [dx, dy, dz, r, c] of [[0, 7.4, 0, 3.4, '#8a7ad8'], [3.2, 6.4, 0.8, 2.6, '#a08ae8'], [-3.0, 6.6, -1.0, 2.7, '#7a6ac8'], [0.6, 6.2, 3.2, 2.5, '#b8a0f0'], [-0.8, 6.3, -3.3, 2.5, '#9484e0'], [2.2, 8.2, -2.0, 2.2, '#b8a0f0'], [-2.2, 8.3, 2.0, 2.2, '#a08ae8']]) leaf.push({ x: X + TREE[0] + dx, y: g.position.y + dy, z: TREE[1] + dz, s: r, c });
      D.inst(new THREE.IcosahedronGeometry(1, 1), '#ffffff', leaf, { mat: new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }) });
      for (let i = 0; i < 26; i++) { const a = S.rnd(i * 3) * Math.PI * 2, r = 1.6 + S.rnd(i * 7) * 3.6, y = g.position.y + 3.6 + S.rnd(i * 11) * 1.6; lan.push({ x: X + TREE[0] + Math.sin(a) * r, y, z: TREE[1] + Math.cos(a) * r, s: 0.7 + S.rnd(i) * 0.5, c: ['#ffd080', '#ffb0a0', '#fff0c0', '#c8b0ff'][i % 4] }); }
      for (let i = 0; i < 40; i++) { const a = S.rnd(i * 5 + 1) * Math.PI * 2, r = 1.2 + S.rnd(i * 13) * 4, y = g.position.y + 3.0 + S.rnd(i * 17) * 1.8; wish.push({ x: X + TREE[0] + Math.sin(a) * r, y, z: TREE[1] + Math.cos(a) * r, ry: a, rz: (S.rnd(i) - 0.5) * 0.5 }); }
      D.inst(new THREE.SphereGeometry(0.16, 8, 6), '#ffffff', lan, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }) });
      D.inst(new THREE.PlaneGeometry(0.1, 0.34), '#f4ecdc', wish, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#f4ecdc', side: THREE.DoubleSide }) });
      L.treeGlow = glowS('#c8b0ff', 16, 0.3, TREE[0], g.position.y + 6.5, TREE[1]); W.circle(X + TREE[0], TREE[1], 1.1, 6);
      // stone lanterns round the path, benches, a pond with lights on it, small blossom trees along the edges, a shrine
      const toro = [], cap = [], bench = [], bt = [], bl = [];
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, lx = TREE[0] + Math.sin(a) * 8.8, z = TREE[1] + Math.cos(a) * 8.8, y = garden(lx, z); toro.push({ x: X + lx, y: y + 0.55, z }); cap.push({ x: X + lx, y: y + 1.45, z }); L.lamps.push(glowS('#ffcf8a', 1.8, 0.7, lx, y + 1.15, z)); W.circle(X + lx, z, 0.3, 1.6); }
      D.inst(new THREE.CylinderGeometry(0.14, 0.22, 1.1, 6), '#8a8aa0', toro); D.inst(new THREE.ConeGeometry(0.45, 0.4, 6), '#6a6a84', cap);
      for (const [lx, z, ry] of [[110.5, -45.5, -2.2], [101, -58.5, 0.9], [112, -57, -1.0]]) { bench.push({ x: X + lx, y: garden(lx, z) + 0.5, z, ry }); W.circle(X + lx, z, 0.8, 0.8); }
      D.inst(new THREE.BoxGeometry(2.2, 0.12, 0.5), '#5a4a5a', bench);
      for (let i = 0; i < 12; i++) { const e = i % 4, lx = e === 0 ? 93.5 + S.rnd(i) * 2 : e === 1 ? 116.5 : 94 + S.rnd(i * 3) * 22, z = e === 2 ? -76.5 : e === 3 ? -29.5 : -74 + S.rnd(i * 7) * 42, s = 0.8 + S.rnd(i * 2) * 0.5; if (Math.abs(z + 51) < 3 && lx < 96) continue;
        bt.push({ x: X + lx, y: garden(lx, z) + 1.0 * s, z, s }); bl.push({ x: X + lx, y: garden(lx, z) + 2.5 * s, z, s: 1.25 * s, c: ['#e8a0c8', '#f0b8d8', '#d890c0'][i % 3] }); W.circle(X + lx, z, 0.3, 3); }
      D.inst(new THREE.CylinderGeometry(0.1, 0.16, 2.0, 5), '#4a3440', bt, { ink: false });
      D.inst(new THREE.IcosahedronGeometry(1, 1), '#ffffff', bl, { mat: new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }) });
      const pond = new THREE.Mesh(new THREE.CircleGeometry(4, 28), new THREE.MeshBasicMaterial({ color: '#1a2a5e' })); pond.rotation.x = -Math.PI / 2; put(pond, 100, -36.5, 0, QY + 0.03);
      const rim = M(new THREE.TorusGeometry(4.05, 0.16, 6, 28), '#8a8aa0', { ink: false }); rim.rotation.x = Math.PI / 2; put(rim, 100, -36.5, 0, QY + 0.08);
      L.lilies = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 1 + (i % 3) * 0.9, s = glowS(['#ffd080', '#ffb0c8', '#c8b0ff'][i % 3], 0.9, 0.85, 100 + Math.sin(a) * r, QY + 0.16, -36.5 + Math.cos(a) * r); L.lilies.push({ s, a, r }); }
      const sh = new THREE.Group(); put(sh, 112.5, -72.5, -0.5, QY); const sb = M(new THREE.BoxGeometry(1.5, 0.5, 1.0), '#8a8aa0'); sb.position.y = 0.25; sh.add(sb);
      const sn = M(new THREE.BoxGeometry(1.1, 1.3, 0.7), '#2a2440'); sn.position.y = 1.15; sh.add(sn); const sr = M(new THREE.ConeGeometry(1.1, 0.7, 4), '#2c3a72'); sr.position.y = 2.15; sr.rotation.y = Math.PI / 4; sh.add(sr);
      for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), S.gfx.glow('#ffc060')); f.position.set(-0.36 + i * 0.24, 0.62, 0.42); sh.add(f); } W.box(X + 112.5, -72.5, 0.9, 0.7, -0.5, 2.5); }
    // fireflies in the garden and over the hill's dark gardens
    { const n = 70, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3); L.flyBase = [];
      for (let i = 0; i < n; i++) { const hillSide = i % 4 === 0, lx = hillSide ? 28 + S.rnd(i * 3) * 26 : 93 + S.rnd(i * 3) * 24, z = hillSide ? -68 - S.rnd(i * 7) * 16 : -77 + S.rnd(i * 7) * 48, y = hAt(lx, z) + 0.6 + S.rnd(i * 11) * 2.4; L.flyBase.push([X + lx, y, z]); p[i * 3] = X + lx; p[i * 3 + 1] = y; p[i * 3 + 2] = z; }
      geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); L.flies = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#e8ffb0', size: 0.14, transparent: true, opacity: 0.9, depthWrite: false })); L.flies.frustumCulled = false; scene.add(L.flies); }
    // the city going on beyond every edge: dark towers with a lit window, so the Low Town sits inside Starhaven
    { const tow = [], roofs = [], win = [];
      for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2, rr = 78 + S.rnd(i * 5) * 46, lx = 66 + Math.sin(a) * rr * 1.05, z = -62 + Math.cos(a) * rr * 0.92; if (lx < 22 && z > -60) continue; if (Math.abs(lx - 81.4) < 13) continue;
        const h = 9 + S.rnd(i * 3) * 18, r = 1.6 + S.rnd(i) * 2.2; tow.push({ x: X + lx, y: -4 + h / 2, z, sx: r, sz: r, sy: h }); roofs.push({ x: X + lx, y: -4 + h + r * 1.1, z, sx: r * 1.3, sz: r * 1.3, sy: r * 2.2 }); if (i % 2 === 0) win.push({ x: X + lx - Math.sin(a) * (r + 0.1), y: -4 + h * (0.45 + S.rnd(i * 9) * 0.35), z: z - Math.cos(a) * (r + 0.1), c: i % 3 ? '#ffcf8a' : '#8a9aff' }); }
      D.inst(new THREE.CylinderGeometry(1, 1.1, 1, 8), '#2a2a46', tow, { ink: false, cast: false }); D.inst(new THREE.ConeGeometry(1, 1, 8), '#1e2a52', roofs, { ink: false, cast: false });
      D.inst(new THREE.SphereGeometry(0.3, 6, 4), '#ffffff', win, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }) });
      // far banks: a dark line of trees east of the garden and along the river
      const tr = []; for (let i = 0; i < 40; i++) { const e = i % 3, lx = e === 0 ? 120.5 + S.rnd(i) * 5 : 92.5 + S.rnd(i * 3) * 30, z = e === 0 ? -82 + S.rnd(i * 7) * 58 : e === 1 ? -81 - S.rnd(i * 5) * 6 : -25 + S.rnd(i * 5) * 6; tr.push({ x: X + lx, y: QY + 2.2, z, s: 1 + S.rnd(i * 2) * 0.8, c: ['#22403c', '#2a3a5a', '#1e3a3a'][i % 3] }); }
      D.inst(new THREE.ConeGeometry(1.5, 5, 7), '#ffffff', tr, { ink: false, cast: false, mat: new THREE.MeshLambertMaterial({ color: '#ffffff' }) }); }
    // two more cats (the city's cats are everywhere): one on the market's crates, one watching the boats
    for (const [lx, z, y, r, col] of [[26.4, -64.6, 0.7, 0.9, '#e8e0d0'], [69.6, -34.5, QY + 0.2, 1.7, '#d88a3a']]) { const g = kit.cat(col); g.position.set(X + lx, y, z); g.rotation.y = r; scene.add(g); S.star.cats.push({ g, x: X + lx, z, ph: z, col }); }
    // the seven dark paper lanterns, each on its post
    L.paper = L.LANTERNS.map(([lx, z]) => { const y = hAt(lx, z), g = new THREE.Group(); g.position.set(X + lx, y, z); scene.add(g);
      const post = M(new THREE.CylinderGeometry(0.04, 0.06, 1.7, 5), '#2a2838', { ink: false }); post.position.y = 0.85; g.add(post);
      const arm = M(new THREE.BoxGeometry(0.5, 0.04, 0.04), '#2a2838', { ink: false }); arm.position.set(0.22, 1.68, 0); g.add(arm);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 8), S.gfx.mat('#6a6878', { flat: true })); body.position.set(0.44, 1.4, 0); g.add(body); S.gfx.ink(body, 0.6);
      const glow = S.gfx.glowSprite('#ffd890', 2.6, 0); glow.position.set(0.44, 1.4, 0); g.add(glow); W.circle(X + lx, z, 0.15, 1.7);
      return { g, body, glow, lx, z, x: X + lx, y, lit: false }; });
  };
  // a paper lantern takes her light (quiet: already lit when she comes back to the city)
  L.lightPaper = function (i, quiet) {
    const p = L.paper && L.paper[i]; if (!p || p.lit) return; p.lit = true; p.body.material = S.gfx.glow(['#ffd890', '#ffb0a0', '#c8b0ff', '#a8e0ff'][i % 4]); p.glow.material.opacity = 0.8;
    if (!quiet) { const at = V(p.x + 0.44, p.y + 1.4, p.z); S.fx.burst(at, ['#ffd890', '#fff4dc', '#c8a8ff'], 18, 2.2, 0.2, { life: 0.8 }); S.fx.shockwave(at, '#ffd890', 2.4, 0.6, true); S.audio.sfx('chime'); }
  };
  // the bell, rung: it swings, and the light under the dome answers
  L.ring = function () { L.bellT = 0; S.audio.sfx('bell'); };
  L.tick = function (dt, t) {
    if (!L.built || !L.open) return; const p = S.actors.player; if (!p || p.pos.x < 300 || p.pos.x > 700) return;
    for (const b of L.boats) { b.g.position.y = b.y + Math.sin(t * 1.1 + b.ph) * 0.07; b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * 0.04; }
    { const a = L.floats.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 2] -= dt * (0.55 + (i % 7) * 0.05); a[i] += Math.sin(t * 0.4 + i) * dt * 0.08; if (a[i + 2] < -150) a[i + 2] += 180; } L.floats.geometry.attributes.position.needsUpdate = true; L.floats.material.opacity = 0.8 + Math.sin(t * 3) * 0.15; }
    { const a = L.flies.geometry.attributes.position.array, B0 = L.flyBase; for (let i = 0; i < B0.length; i++) { a[i * 3] = B0[i][0] + Math.sin(t * 0.5 + i) * 1.2; a[i * 3 + 1] = B0[i][1] + Math.sin(t * 0.8 + i * 2) * 0.5; a[i * 3 + 2] = B0[i][2] + Math.cos(t * 0.4 + i * 1.7) * 1.2; } L.flies.geometry.attributes.position.needsUpdate = true; L.flies.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.35; }
    if (L.wellStar) { L.wellStar.rotation.y = t * 0.6; L.wellGlow.material.opacity = 0.5 + Math.sin(t * 1.7) * 0.12; }
    for (const l of L.lilies || []) { l.a += dt * 0.12; l.s.position.x = S.star.SX + 100 + Math.sin(l.a) * l.r; l.s.position.z = -36.5 + Math.cos(l.a) * l.r; }
    if (L.treeGlow) L.treeGlow.material.opacity = 0.26 + Math.sin(t * 0.9) * 0.06;
    if (L.bellT != null) { L.bellT += dt; const k = Math.max(0, 1 - L.bellT / 5); L.bell.rotation.z = Math.sin(L.bellT * 5.2) * 0.42 * k; L.bellGlow.material.opacity = 0.35 + k * 0.5; if (L.bellT > 5) { L.bellT = null; L.bell.rotation.z = 0; } }
    for (const q of L.paper || []) if (q.lit) q.glow.scale.setScalar(2.6 + Math.sin(t * 2.4 + q.z) * 0.2);
    // open country for a city: while she is in the Low Town the haze stands further off, so the hill has its view
    { const f = S.gfx.scene.fog, lx = p.pos.x - S.star.SX, inLow = lx > 13.5 && p.pos.z < -30; if (L.fogHour !== S.story.hourNow || !L.fog0) { L.fogHour = S.story.hourNow; L.fog0 = { near: f.near, far: f.far }; L.fogK = 0; }
      const want = L.farView ? 2.6 : inLow ? 1 : 0; L.fogK += (want - L.fogK) * Math.min(1, dt * (L.farView ? 6 : 1.5)); f.near = L.fog0.near * (1 + L.fogK * 0.8); f.far = L.fog0.far * (1 + L.fogK * 1.3); S.gfx.syncInkFog(); }
    // the name of each part of it, the first time she walks in
    const zn = L.zone(p.pos.x - S.star.SX, p.pos.z); if (zn && zn !== L.zoneNow && !L.zoneSeen[zn] && !S.story.busy) { L.zoneSeen[zn] = 1; S.ui.area(ZONES[zn][0], ZONES[zn][1]); } L.zoneNow = zn;
  };
})(window.SH);
