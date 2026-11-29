'use strict';
// Starhaven (3D): the ground and what stands on it. Hollowmere, the last village Below, round its square and its
// well; the road east past the Accord stone; the Winter Wood, its frozen creek, the old star-fall the prospectors
// dug out, and the glade where the low star waits; and beyond the trees, the Horizon. Also collision: the height of
// the ground anywhere, the things you cannot walk through, and a ray for the camera.
(function (S) {
  const W = S.world = { colliders: [], things: {}, areas: [] };
  const X0 = -46, X1 = 150, Z0 = -50, Z1 = 50;   // the edges of what can be walked
  W.bounds = { X0, X1, Z0, Z1 };

  // the named places: an area card shows when she first enters one; each has its own hour of light
  W.AREAS = [
    { id: 'hollowmere', name: 'HOLLOWMERE', sub: 'The last village Below', x0: -46, x1: 26, hour: 'dusk' },
    { id: 'road', name: 'THE EAST ROAD', sub: 'Past the Accord stone', x0: 26, x1: 44, hour: 'dusk' },
    { id: 'wood', name: 'THE WINTER WOOD', sub: 'Three snares, checked at first light', x0: 44, x1: 150, hour: 'wood' },
  ];
  W.areaAt = x => W.AREAS.find(a => x >= a.x0 && x < a.x1) || W.AREAS[0];

  // ---- the height of the ground: gentle snowfields, hills rising at the edges, the creek's cut, the old crater
  const flatSq = (x, z) => { const d = Math.hypot(x, z); return d < 14 ? 1 : d < 22 ? 1 - (d - 14) / 8 : 0; };
  const road = (x, z) => { if (x < 6 || x > 122) return 0; const zc = Math.sin(x * 0.045) * 6 * S.clamp((x - 30) / 30, 0, 1); const d = Math.abs(z - zc); return d < 2.4 ? 1 : d < 5 ? 1 - (d - 2.4) / 2.6 : 0; };
  W.roadZ = x => Math.sin(x * 0.045) * 6 * S.clamp((x - 30) / 30, 0, 1);
  W.height = function (x, z) {
    let h = (S.noise2(x * 0.06, z * 0.06) - 0.5) * 2.4 + (S.noise2(x * 0.18 + 40, z * 0.18) - 0.5) * 0.6;
    // hills close the world in
    const ex = Math.max(0, X0 + 12 - x, x - (X1 - 10)), ez = Math.max(0, Z0 + 12 - z, z - (Z1 - 12));
    h += Math.pow(Math.max(ex, ez), 1.35) * 0.55;
    // the creek, frozen, runs north to south through the wood
    const cx = 64 + Math.sin(z * 0.08) * 3, cd = Math.abs(x - cx); if (cd < 5) h -= (1 - cd / 5) * (1 - cd / 5) * 1.6;
    // the old star-fall, dug out by the Iron King's prospectors
    const kd = Math.hypot(x - 90, z + 26); if (kd < 7) h -= (1 - kd / 7) * 2.2;
    // the glade is a shallow bowl
    const gd = Math.hypot(x - 114, z); if (gd < 12) h = S.lerp(h, -0.3, (1 - gd / 12) * 0.8);
    // the square and the road are trodden flat
    const f = Math.max(flatSq(x, z), road(x, z) * 0.85); h = S.lerp(h, flatSq(x, z) ? 0 : h * 0.3, f);
    return h;
  };
  W.isCreek = (x, z) => Math.abs(x - (64 + Math.sin(z * 0.08) * 3)) < 3.2;

  // ---- colliders: circles {x, z, r, h} and boxes {x, z, hw, hd, rot, h}
  W.circle = (x, z, r, h) => { const c = { x, z, r, h: h || 3 }; W.colliders.push(c); return c; };
  W.box = (x, z, hw, hd, rot, h) => { const c = { x, z, hw, hd, rot: rot || 0, h: h || 4, box: true }; W.colliders.push(c); return c; };
  // push a circle of radius r at (x, z) out of everything solid; returns the corrected position
  W.resolve = function (x, z, r) {
    for (const c of W.colliders) {
      if (c.off) continue;
      if (!c.box) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; } continue; }
      const cs = Math.cos(c.rot), sn = Math.sin(c.rot), lx = (x - c.x) * cs - (z - c.z) * sn, lz = (x - c.x) * sn + (z - c.z) * cs;
      const px = S.clamp(lx, -c.hw, c.hw), pz = S.clamp(lz, -c.hd, c.hd), dx = lx - px, dz = lz - pz, d = Math.hypot(dx, dz);
      if (d < r) {
        let nx, nz; if (d > 1e-4) { nx = px + dx / d * r; nz = pz + dz / d * r; } else { const ox = c.hw - Math.abs(lx), oz = c.hd - Math.abs(lz); if (ox < oz) { nx = Math.sign(lx) * (c.hw + r); nz = lz; } else { nx = lx; nz = Math.sign(lz) * (c.hd + r); } }
        x = c.x + nx * cs + nz * sn; z = c.z - nx * sn + nz * cs;
      }
    }
    x = S.clamp(x, X0 + 4, X1 - 4); z = S.clamp(z, Z0 + 4, Z1 - 4);
    return [x, z];
  };
  // how far a ray from (x, y, z) along (dx, dy, dz) travels before it meets the ground or something tall
  W.ray = function (x, y, z, dx, dy, dz, max) {
    const list = W.nearList || W.colliders;
    for (let t = 0.3; t < max; t += 0.25) {
      const px = x + dx * t, py = y + dy * t, pz = z + dz * t;
      if (py < W.height(px, pz) + 0.25) return t;
      for (const c of list) {
        if (c.off || c.noCam) continue;
        if (c.box) { if (py > c.h) continue; const cs = Math.cos(c.rot), sn = Math.sin(c.rot), lx = (px - c.x) * cs - (pz - c.z) * sn, lz = (px - c.x) * sn + (pz - c.z) * cs; if (Math.abs(lx) < c.hw && Math.abs(lz) < c.hd) return t; continue; }
        const dd = Math.hypot(px - c.x, pz - c.z);
        if (c.camR) {   // a pine: its trunk low down, then the cone of its boughs narrowing to the top
          const top = c.y0 + c.h * 0.78; if (py > top) continue;
          const r = py > c.camY ? c.camR * (1 - (py - c.camY) / Math.max(0.5, top - c.camY)) + 0.4 : c.r + 0.2;
          if (dd < r) return t; continue;
        }
        if (py > c.h) continue; if (dd < c.r) return t;
      }
    }
    return max;
  };

  // ---- build it all
  W.build = function () {
    const scene = S.gfx.scene;
    // the ground: one mesh, coloured by where it is (deep snow, trodden road, the square's packed snow, the ice)
    const sx = X1 - X0 + 40, sz = Z1 - Z0 + 40, nx = 196, nz = 100;
    const geo = new THREE.PlaneGeometry(sx, sz, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), h = W.height(x, z); pos.setY(i, h);
      const n = S.noise2(x * 0.3, z * 0.3);
      c.set('#f6f7ff').lerp(new THREE.Color('#d4d4f4'), n * 0.7);   // snow, lavender in its hollows                              // snow, a little blue in its hollows
      const r = road(x, z); if (r > 0) c.lerp(new THREE.Color('#d8c4c8'), r * 0.6 * (0.7 + n * 0.3));   // the road, trodden grey
      const q = flatSq(x, z); if (q > 0.6) c.lerp(new THREE.Color('#ead8dc'), 0.5);                   // the square
      if (W.isCreek(x, z) && h < -0.6) c.set('#a8d8f0').lerp(new THREE.Color('#d8f0ff'), n);        // ice
      if (h > 3) c.lerp(new THREE.Color('#ffffff'), 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, S.gfx.mat('#ffffff', { vc: true })); ground.receiveShadow = true; scene.add(ground); W.ground = ground;

    const put = (obj, x, z, rot) => { obj.position.set(x, W.height(x, z), z); if (rot) obj.rotation.y = rot; scene.add(obj); return obj; };
    W.put = put;

    // ---- Hollowmere: cottages round the square, facing in
    const homes = [
      { id: 'home', x: -15, z: 9, rot: Math.PI * 0.6, w: 7, d: 5.5, wall: '#f0dcc4', roof: '#d8607a' },        // the Hale cottage: Wren, Nessa, Lissa
      { id: 'corvin', x: 12, z: -13, rot: -Math.PI * 0.18, w: 7.5, d: 6, wall: '#ead8c0', roof: '#5a88c8' },     // Corvin's: the only pawnbroker this side of the river
      { x: -13, z: -12, rot: Math.PI * 0.25, w: 6, d: 5, wall: '#f2e0c8', roof: '#e8a050' },
      { x: 13, z: 12, rot: -Math.PI * 0.8, w: 6, d: 5, wall: '#e8d4bc', roof: '#7a68b8', dark: true },
      { x: 0, z: -20, rot: 0, w: 7, d: 5, wall: '#f0dcc8', roof: '#48a0a0' },
      { x: -24, z: -2, rot: Math.PI * 0.5, w: 6, d: 5, wall: '#e6d2ba', roof: '#c85a6a', dark: true },
      { x: -4, z: 21, rot: Math.PI, w: 6.5, d: 5, wall: '#f2e2cc', roof: '#6a8ad8' },
    ];
    W.homes = [];
    for (const h of homes) {
      const g = S.props.cottage(h); put(g, h.x, h.z, h.rot); W.homes.push(g); if (h.id) W.things[h.id] = g;
      W.box(h.x, h.z, h.w / 2 + 0.3, h.d / 2 + 0.3, -h.rot, 6);
      // a woodpile or a crate by the wall
      const side = S.props[h.dark ? 'crate' : 'woodpile'](); const a = h.rot + Math.PI * 0.5, dx = Math.sin(h.rot) * (h.d / 2 + 0.9), dz = Math.cos(h.rot) * (h.d / 2 + 0.9);
      put(side, h.x + dx + Math.sin(a) * h.w * 0.35, h.z + dz + Math.cos(a) * h.w * 0.35, h.rot); W.circle(side.position.x, side.position.z, 0.7, 1.2);
    }
    // the pawnbroker's sign: a pair of scales hung over his door
    { const g = W.things.corvin, s = new THREE.Group(); s.position.set(-1.2, 3.5, 3.4); g.add(s);
      const bar = S.gfx.mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), '#3a2a20'); s.add(bar);
      const plate = S.gfx.mesh(new THREE.BoxGeometry(0.9, 0.7, 0.06), '#c8a050'); plate.position.set(0.3, -0.5, 0); s.add(plate); }
    // the square: the well, the Accord stone on the way out east, benches, fences along the lanes
    W.things.well = put(S.props.well(), 0, 0); W.circle(0, 0, 1.45, 2.5);
    W.things.stone = put(S.props.accordStone(), 21, -4.5, -Math.PI / 2 + 0.3); W.circle(21, -4.5, 0.8, 3);
    for (const [x, z, r, l] of [[-8, 16, 0.3, 7], [20, 9, -0.9, 6], [-20, 12, 1.1, 8], [-6, -26, 0.1, 9]]) { const f = put(S.props.fence(l), x, z, r); W.box(x, z, l / 2, 0.25, -r, 1.2); }

    // ---- the Winter Wood: pines everywhere except the road, the creek, the crater and the glade
    const pines = [];
    // the wood has paths through it: the road with room either side, a clearing round each snare, the crater, and the
    // glade with the way in from the road. (A wood too thick to see through is a wood the camera gets lost in.)
    const SN = [[50, 12], [79, -15], [99, 17]];
    // five lost names, each in its own small clearing off the paths, for anyone who wanders
    W.names = [[44, -25, 0.6], [55, 31, 2.6], [76, 32, -2.4], [108, -31, 0.2], [133, 22, -2.0]].map(([x, z, r], i) => ({ id: 'n' + i, x, z, r }));
    SN.push(...W.names.map(n => [n.x, n.z]));
    const clear = (x, z) => (x > 20 && x < 126 && Math.abs(z - W.roadZ(x)) < 7.5) || W.isCreek(x, z) || Math.hypot(x - 114, z) < 17 || Math.hypot(x - 90, z + 26) < 10 || flatSq(x, z) > 0 || SN.some(([a, b]) => Math.hypot(x - a, z - b) < 9) || (x > 96 && x < 116 && Math.abs(z) < 8);
    for (let i = 0; i < 900; i++) {
      const x = S.lerp(X0, X1, S.rnd(i * 3.1)), z = S.lerp(Z0, Z1, S.rnd(i * 7.7 + 1));
      const inWood = x > 40, inVillageEdge = x < 40 && (Math.hypot(x, z) > 30);
      if (!(inWood || inVillageEdge) || clear(x, z)) continue;
      if (inWood && S.rnd(i * 1.3) < 0.18) continue;
      const h = 1.6 + S.rnd(i * 5.3) * 1.6 + (x > 60 ? 0.6 : 0);
      pines.push({ x, y: W.height(x, z), z, h, w: 0.85 + S.rnd(i * 9.1) * 0.35, rot: S.rnd(i) * 6 });
      const pc = W.circle(x, z, 0.32, 6 * h); pc.camR = 1.55 * h * (0.85 + S.rnd(i * 9.1) * 0.35) + 0.2; pc.camY = W.height(x, z) + 0.4 * h;   // the boughs' real spread: the lowest tier starts at 0.45 h and reaches 1.5 h wide
      pc.y0 = W.height(x, z);   // she walks round the trunk; the camera keeps clear of the boughs
    }
    W.pines = S.props.pines(pines); scene.add(W.pines);
    // rocks, scattered
    for (let i = 0; i < 40; i++) { const x = S.lerp(30, 140, S.rnd(i * 13.3)), z = S.lerp(-42, 42, S.rnd(i * 17.1)); if (clear(x, z) && !W.isCreek(x, z)) continue; if (Math.abs(z - W.roadZ(x)) < 3) continue; const s = 0.5 + S.rnd(i) * 0.9; put(S.props.rock(s), x, z, S.rnd(i * 3) * 6); W.circle(x, z, s * 0.9, 1); }
    // the frozen creek: an ice sheet, and a fallen log across it where the road crosses
    { const ice = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 110, 1, 30), S.gfx.mat('#b8d4ee', { op: 0.85 })); ice.rotation.x = -Math.PI / 2; ice.position.set(64, -1.05, 0);
      const ip = ice.geometry.attributes.position; for (let i = 0; i < ip.count; i++) { const zz = -ip.getY(i); ip.setX(i, ip.getX(i) + Math.sin(zz * 0.08) * 3); } ice.geometry.computeVertexNormals(); scene.add(ice); W.ice = ice;
      const logZ = W.roadZ(64), log = S.gfx.mesh(new THREE.CylinderGeometry(0.45, 0.5, 9, 9), '#5a4030'); log.rotation.z = Math.PI / 2; log.position.set(64 + Math.sin(logZ * 0.08) * 3, W.height(59.5, logZ) + 0.1, logZ); scene.add(log); }
    // the prospectors' dig: iron stakes round the crater and a broken sledge
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = 90 + Math.cos(a) * 7.6, z = -26 + Math.sin(a) * 7.6; const st = S.gfx.mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 5), '#4a4a58'); st.rotation.z = Math.sin(a) * 0.2; put(st, x, z).position.y += 0.6; }
    { const sl = S.gfx.mesh(new THREE.BoxGeometry(2.2, 0.3, 1.1), '#6a4a30'); put(sl, 85, -21, 0.7).position.y += 0.2; sl.rotation.z = 0.25; W.circle(85, -21, 1.2, 1); W.things.dig = sl; }
    // the snares, three, checked at first light
    W.snares = [
      { id: 's1', x: 50, z: 12, caught: true }, { id: 's2', x: 79, z: -15, caught: false }, { id: 's3', x: 99, z: 17, caught: false },
    ].map(s => { const g = S.props.snare(s.caught); put(g, s.x, s.z, S.rnd(s.x) * 6); return Object.assign(s, { g }); });
    for (const n of W.names) { n.g = S.props.nameStone(n.x * 7 + n.z); put(n.g, n.x, n.z, n.r); W.circle(n.x, n.z, 0.45, 1.3); }
    // the Horizon, beyond the trees to the east: always there
    W.horizon = S.props.horizon(160, 70); W.horizon.position.set(168, -2, 0); W.horizon.rotation.y = -Math.PI / 2; scene.add(W.horizon);
    // drifting snow
    W.snow = makeSnow(); scene.add(W.snow);
  };

  // ---- snow falling round the camera, wherever it goes
  function makeSnow() {
    const n = 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 60; p[i * 3 + 1] = Math.random() * 24; p[i * 3 + 2] = (Math.random() - 0.5) * 60; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); pts.frustumCulled = false; return pts;
  }
  W.tick = function (dt, t) {
    const cam = S.gfx.camera.position, p = W.snow.geometry.attributes.position, a = p.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i + 1] -= dt * (0.9 + (i % 7) * 0.08); a[i] += Math.sin(t * 0.7 + i) * dt * 0.3 + dt * 0.4;
      if (a[i + 1] < cam.y - 8) a[i + 1] += 24;
      if (a[i] - cam.x > 30) a[i] -= 60; if (a[i] - cam.x < -30) a[i] += 60; if (a[i + 2] - cam.z > 30) a[i + 2] -= 60; if (a[i + 2] - cam.z < -30) a[i + 2] += 60;
    }
    p.needsUpdate = true;
    for (const h of W.homes) if (h.userData.smoke) S.props.tickSmoke(h.userData.smoke, dt, t);
    W.horizon.userData.mat.uniforms.t.value = t;
  };
})(window.SH);
