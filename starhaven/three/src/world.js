'use strict';
// Starhaven (3D): the ground and what stands on it. Hollowmere, the last village Below, round its square and its
// well; the road east past the Accord stone; the Winter Wood, its frozen creek, the old star-fall the prospectors
// dug out, and the glade where the low star waits; and beyond the trees, the Horizon. Also collision: the height of
// the ground anywhere, the things you cannot walk through, and a ray for the camera.
(function (S) {
  const W = S.world = { colliders: [], things: {}, areas: [] };
  const X0 = -46, X1 = 150, Z0 = -50, Z1 = 50;   // the edges of what can be walked
  W.bounds = { X0, X1, Z0, Z1 };
  // the wood goes on northward past the old hills (between x 54 and 142): Father's hut, the Frozen Tarn, the ridge
  const NZ = 134, cl01 = v => S.smooth(S.clamp(v, 0, 1));
  W.zMax = x => Z1 + (NZ - Z1) * cl01((x - 54) / 10) * cl01((142 - x) / 8);
  W.TARN = { x: 100, z: 94, rx: 24, rz: 17, y: -0.9 }; W.ISLE = { x: 105, z: 91, r: 4.2 }; W.HUT = { x: 72, z: 74 }; W.RIDGE = { x: 126, z: 115, r: 15, h: 7.5 };
  W.tarnD = (x, z) => Math.hypot((x - W.TARN.x) / W.TARN.rx, (z - W.TARN.z) / W.TARN.rz);
  // the ways through the north wood: up from the road to the hut, on to the tarn's shore, round it and up the ridge
  W.NPATHS = [[[84, -2], [85, 14], [83, 30], [84, 46], [82, 58], [80, 68], [80, 77], [84, 84]], [[80, 77], [73.5, 78]], [[84, 84], [79, 100], [85, 113], [92, 120], [110, 120], [118, 110], [124, 110], [126, 115]]];
  W.npathD = (x, z) => { let b = 1e9; for (const P of W.NPATHS) for (let i = 0; i + 1 < P.length; i++) { const ax = P[i][0], az = P[i][1], vx = P[i + 1][0] - ax, vz = P[i + 1][1] - az, t = S.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < b) b = d; } return b; };

  // the named places: an area card shows when she first enters one; each has its own hour of light
  W.AREAS = [
    { id: 'hollowmere', name: 'HOLLOWMERE', sub: 'The last village Below', x0: -46, x1: 26, hour: 'dusk' },
    { id: 'road', name: 'THE EAST ROAD', sub: 'Past the Accord stone', x0: 26, x1: 44, hour: 'dusk' },
    { id: 'wood', name: 'THE WINTER WOOD', sub: 'Three snares, checked at first light', x0: 44, x1: 150, hour: 'wood' },
  ];
  W.DAWN_AREA = { id: 'dawnhold', name: 'THE DAWNHOLD', sub: 'Above the Horizon, where it is always early morning', hour: 'morning' };
  W.inDawn = z => z > 250;   // the Dawnhold is built far off, beyond the fog, and joined to nothing
  W.inStar = x => x > 300;    // Starhaven, the Dusk city, off to the east of everything
  W.STAR_AREA = { id: 'starhaven', name: 'STARHAVEN', sub: 'The Dusk House\'s city, with its lights out', hour: 'starhaven' };
  W.inAsh = x => x > 700 && x < 1100;     // the Ash Yard, Starhaven's burned quarter, further east again
  W.inRing = x => x >= 1100 && x < 1400;
  W.inLib = x => x >= 1400 && x < 1700;
  W.inRoofs = x => x >= 1700 && x < 2000;
  W.inWall = x => x >= 2000 && x < 2300;
  W.inHouse = x => x >= 2300 && x < 2700;
  W.inCot = x => x >= 4700;   // Chapter 5: the inside of the Hale cottage
  W.COT_AREA = { id: 'cottage', name: 'HOME', sub: 'One room, a stove, a table laid for three', hour: 'hearth' };
  W.indoors = x => W.inHouse(x) || W.inCot(x);
  W.inTide = x => x >= 3900 && x < 4700;   // Chapter 3's open country: the Tide's Bay round Halcyon
  W.TIDE_AREA = { id: 'tide', name: 'THE TIDE\'S BAY', sub: 'Halcyon, the Tide House, white stone on the water', hour: 'tide' };
  W.inVault = x => x >= 2700 && x < 3900;   // Chapter 3's Hanging Vault, its floors further east again
  W.VAULT_AREA = { id: 'vault', name: 'THE HANGING VAULT', sub: 'A drowned palace in the clouds', hour: 'starhaven' };   // the Five's house, the common room
  W.HOUSE_AREA = { id: 'house', name: 'THE FIVE\'S HOUSE', sub: 'The common room, the hearth, the last night', hour: 'library' };   // the north wall, the siege
  W.WALL_AREA = { id: 'wall', name: 'THE NORTH WALL', sub: 'Night, and the glass coming up the north face', hour: 'night' };   // the rooftops of Starhaven by night
  W.ROOFS_AREA = { id: 'roofs', name: 'THE ROOFTOPS', sub: 'Starhaven by night, roof to roof behind the spymaster', hour: 'night' };     // the Library, further again
  W.LIB_AREA = { id: 'library', name: 'THE LIBRARY', sub: 'Thane\'s, three storeys of books round an open well', hour: 'library' };   // the Training Ring behind the Five's house, further still
  W.RING_AREA = { id: 'ring', name: 'THE TRAINING RING', sub: 'Behind the Five\'s house, where Garrick teaches', hour: 'starhaven' };
  W.ASH_AREA = { id: 'ashyard', name: 'THE ASH YARD', sub: 'The burned quarter, where the ash gets up and walks', hour: 'ash' };
  W.inUmbra = z => z < -150;  // and the Umbra the other way (it runs from about -460 to -230)
  W.UMBRA_AREA = { id: 'umbra', name: 'THE UMBRA', sub: 'The dark between the stars', hour: 'umbra' };
  W.areaAt = (x, z) => W.inCot(x) ? W.COT_AREA : W.inTide(x) ? W.TIDE_AREA : W.inVault(x) ? W.VAULT_AREA : W.inHouse(x) ? W.HOUSE_AREA : W.inWall(x) ? W.WALL_AREA : W.inRoofs(x) ? W.ROOFS_AREA : W.inLib(x) ? W.LIB_AREA : W.inRing(x) ? W.RING_AREA : W.inAsh(x) ? W.ASH_AREA : W.inStar(x) ? W.STAR_AREA : (z != null && W.inUmbra(z)) ? W.UMBRA_AREA : (z != null && W.inDawn(z)) ? W.DAWN_AREA : W.AREAS.find(a => x >= a.x0 && x < a.x1) || W.AREAS[0];

  // ---- the height of the ground: gentle snowfields, hills rising at the edges, the creek's cut, the old crater
  const flatSq = (x, z) => { const d = Math.hypot(x, z); return d < 14 ? 1 : d < 22 ? 1 - (d - 14) / 8 : 0; };
  const road = (x, z) => { if (x < 6 || x > 122) return 0; const zc = Math.sin(x * 0.045) * 6 * S.clamp((x - 30) / 30, 0, 1); const d = Math.abs(z - zc); return d < 2.4 ? 1 : d < 5 ? 1 - (d - 2.4) / 2.6 : 0; };
  W.roadZ = x => Math.sin(x * 0.045) * 6 * S.clamp((x - 30) / 30, 0, 1);
  // the white Stair, while it stands in the square: its steps are ground. Each step is flat; going up, the body rises
  // in the quarter-step before the riser, so a foot never sinks into the step above (it hovers a moment over the one below)
  W.stair = null;
  W.stairAt = function (x, z) { const s = W.stair; if (!s || Math.abs(z - s.z) > s.half) return null; const u = (x - s.x0) / s.run; if (u < -0.5 || u > s.n - 0.5) return null;
    const k = Math.floor(u), f = u - k, top = i => S.clamp(i, 0, s.n - 1) * s.rise + 0.32; if (k < 0) { if (f > 0.5) return top(0); if (f < 0.25) return null; const r0 = (f - 0.25) / 0.25; return top(0) * r0 * r0 * (3 - 2 * r0); }   // up onto the first step, the same way
    const r = S.clamp((f - 0.25) / 0.25, 0, 1); return top(k) + (k + 1 < s.n ? s.rise * r * r * (3 - 2 * r) : 0); };
  W.height = function (x, z) {
    if (W.stair && x < 700) { const h = W.stairAt(x, z); if (h != null) return h; }
    if (x >= 4700) return 0;
    if (x >= 3900) return S.tide.height(x, z);
    if (x >= 2700) return S.vault.height(x, z);
    if (x >= 2300) return S.house.height(x, z);
    if (x >= 2000) return S.wall.height(x, z);
    if (x >= 1700) return S.roofs.height(x, z);
    if (x >= 1400) return S.lib.height(x, z);
    if (x >= 1100) return S.ring.height(x, z);
    if (x > 700) return S.ash.height(x, z);
    if (x > 300) return S.star.height(x, z);
    if (z > 250) return S.dawn.height(x, z);
    if (z < -150) return S.umbra.height(x, z);
    let h = (S.noise2(x * 0.06, z * 0.06) - 0.5) * 2.4 + (S.noise2(x * 0.18 + 40, z * 0.18) - 0.5) * 0.6;
    // hills close the world in
    const ex = Math.max(0, X0 + 12 - x, x - (X1 - 10)), ez = Math.max(0, Z0 + 12 - z, z - (W.zMax(x) - 12));
    h += Math.pow(Math.min(Math.max(ex, ez), 34), 1.35) * 0.55;
    if (z > 48) {
      // Father's hut stands on trodden level ground; the ridge rises in the north-east; the tarn lies in its bowl, an islet in it
      const hd = Math.hypot(x - W.HUT.x, z - W.HUT.z); if (hd < 9) h = S.lerp(h, 0.15, cl01((9 - hd) / 3));
      const rd = Math.hypot(x - W.RIDGE.x, z - W.RIDGE.z); if (rd < W.RIDGE.r) h += W.RIDGE.h * cl01(1 - rd / W.RIDGE.r);
      const td = W.tarnD(x, z); if (td < 1.3) { h = S.lerp(h, W.TARN.y, cl01((1.3 - td) / 0.3)); const id = Math.hypot(x - W.ISLE.x, z - W.ISLE.z); if (id < W.ISLE.r) h += 1.5 * cl01(1 - id / W.ISLE.r); }
    }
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
  // (cam: asked for a staged camera, which may hang out over the water, a parapet or a rail where she may not walk)
  W.resolve = function (x, z, r, cam) {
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
    if (cam && (W.inTide(x) || W.inWall(x) || W.inRoofs(x) || W.inRing(x))) return [x, z];
    if (W.inCot(x)) { const c = S.cottage.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inTide(x)) { const c = S.tide.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inVault(x)) { /* the Vault's rooms hold her (see W.blocked) */ }
    else if (W.inHouse(x)) { const c = S.house.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inWall(x)) { const c = S.wall.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inRoofs(x)) { const c = S.roofs.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inLib(x)) { const c = S.lib.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inRing(x)) { const c = S.ring.clamp(x, z); x = c[0]; z = c[1]; }
    else if (W.inAsh(x)) { const b = S.ash.bounds, X = S.ash.AX; x = S.clamp(x, X + b.x0, X + b.x1); z = S.clamp(z, b.z0, b.z1); }
    else if (W.inStar(x)) { if (S.low && S.low.open) { const c = S.low.clamp(x, z); x = c[0]; z = c[1]; } else { const b = S.star.bounds, X = S.star.SX; x = S.clamp(x, X + b.x0, X + b.x1); z = S.clamp(z, b.z0, b.z1); }
      { const X = S.star.SX, lx = x - X; if (z > -38.4 && z < 37.4 && Math.abs(lx) < 13.2 && Math.abs(lx) > 5.1) x = X + Math.sign(lx) * 5.1;
        if (Math.abs(lx) > 6.6 && z > 49.3) z = 49.3; }   /* the street, in front of the houses: never round the back of them, nor past the ends of the north wall */ }
    else if (W.inUmbra(z)) { /* the edges of the islands hold her (see W.blocked) */ }
    else if (W.inDawn(z)) { const b = S.dawn.bounds, D = S.dawn.DZ; x = S.clamp(x, b.x0, S.garden.built ? S.garden.x1 - 0.6 : b.x1); z = S.clamp(z, D + b.z0 + (Math.abs(x) < 3.3 ? -0.5 : 0.4), D + b.z1); }   /* past the balustrade only where the Stair comes up, never along behind it */
    else { x = S.clamp(x, X0 + 4, X1 - 4); z = S.clamp(z, Z0 + 4, W.zMax(x) - 4); }
    return [x, z];
  };
  // how far a ray from (x, y, z) along (dx, dy, dz) travels before it meets the ground or something tall
  // the walls the camera must stay inside that are not colliders: rooms, the Library's drum and its floors, the burned
  // quarter's ruins; a point in them stops the camera's ray, so it comes in close instead of going through
  W.camWall = function (x, y, z) {
    if (W.inCot(x)) return S.cottage.camWall(x, y, z);
    if (W.inTide(x)) return S.tide.camWall(x, y, z);
    if (W.inVault(x)) return S.vault.camWall(x, y, z);
    if (W.inWall(x)) { const lx = Math.abs(x - S.wall.WX); return Math.hypot(lx - 23, z) < 3.9 || lx > 23; }   /* the towers at the ends of the walk */
    if (W.inHouse(x)) { const lx = x - S.house.HX; return Math.abs(lx) > 7.6 || Math.abs(z) > 5.6 || y > 4.7; }
    if (W.inLib(x)) { const L = S.lib, lx = x - L.LX, r = Math.hypot(lx, z); if (r > 10.2) return true; const above = L.LVY[L.lvl + 1]; return above != null && r > 7.1 && y > above - 0.35; }
    if (W.inAsh(x) && S.ash.blocked) return y < 5 && S.ash.blocked(x, z);
    if (W.inStar(x) && x < 700 && S.story.step === 'hub') { const lx = x - S.star.SX; if (S.low.open && lx > 12.6 && lx < 124 && z < -27 && z > -104) return lx < 24 && (z > -38.7 || z < -44);   /* the Low Town is open air; only its lane has walls */ return Math.abs(lx) > 12.6 || z > 51.4 || z < -43.6; }   // the city between parts: the street's own edges
    return false;
  };
  // `eye`: asked for the camera, which goes through trees, posts and other thin round things (they thin out for it)
  W.ray = function (x, y, z, dx, dy, dz, max, eye) {
    const list = W.nearList || W.colliders;
    for (let t = 0.3; t < max; t += 0.25) {
      const px = x + dx * t, py = y + dy * t, pz = z + dz * t;
      if (py < W.height(px, pz) + 0.25) return t;
      if (W.camWall(px, py, pz)) return t;
      for (const c of list) {
        if (c.off || c.noCam || (eye && !c.box && (c.camR || c.r < 1.0))) continue;
        if (c.box) { if (c.y0 == null) c.y0 = W.height(c.x, c.z) > -5 ? W.height(c.x, c.z) : 0; if (py > c.y0 + c.h) continue;   /* its height from the ground it stands on (the Lamp Road climbs 8 m) */ const cs = Math.cos(c.rot), sn = Math.sin(c.rot), lx = (px - c.x) * cs - (pz - c.z) * sn, lz = (px - c.x) * sn + (pz - c.z) * cs; if (Math.abs(lx) < c.hw && Math.abs(lz) < c.hd) return t; continue; }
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
  // the village and its wood. Most parts of the story are hundreds of metres from them, and each part opens on a fresh
  // page: there, lite leaves them out (they were half the wait), and only what goes with her anywhere is made.
  W.build = function (lite) {
    const scene = S.gfx.scene; W.put = (obj, x, z, rot) => { obj.position.set(x, W.height(x, z), z); if (rot) obj.rotation.y = rot; scene.add(obj); return obj; };
    if (lite) { W.homes = []; W.names = []; W.snares = []; W.pineList = []; W.den = { x: 129, z: -27, r: -0.7, sx: 0, sz: 0 }; around(); return; }
    // the ground: one mesh, coloured by where it is (deep snow, trodden road, the square's packed snow, the ice)
    const sx = X1 - X0 + 40, sz = NZ - Z0 + 40, nx = 196, nz = 160;
    const geo = new THREE.PlaneGeometry(sx, sz, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + NZ) / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), h = W.height(x, z); pos.setY(i, h);
      const n = S.noise2(x * 0.3, z * 0.3);
      c.set('#f6f7ff').lerp(new THREE.Color('#d4d4f4'), n * 0.7);   // snow, lavender in its hollows                              // snow, a little blue in its hollows
      const r = road(x, z); if (r > 0) c.lerp(new THREE.Color('#d8c4c8'), r * 0.6 * (0.7 + n * 0.3));   // the road, trodden grey
      const q = flatSq(x, z); if (q > 0.6) c.lerp(new THREE.Color('#ead8dc'), 0.5);                   // the square
      if (W.isCreek(x, z) && h < -0.6) c.set('#a8d8f0').lerp(new THREE.Color('#d8f0ff'), n);        // ice
      if (z > 48) { const td = W.tarnD(x, z); if (td < 1.02) c.set('#a8d8f0').lerp(new THREE.Color('#e4f4ff'), n * 0.8 + (td > 0.9 ? 0.3 : 0)); else if (z > 0) { const pd = W.npathD(x, z); if (pd < 1.7) c.lerp(new THREE.Color('#d8c4c8'), (1 - pd / 1.7) * 0.5); } }
      else if (z > 2 && x > 70 && x < 96) { const pd = W.npathD(x, z); if (pd < 1.7) c.lerp(new THREE.Color('#d8c4c8'), (1 - pd / 1.7) * 0.5); }   /* the path north off the road */
      if (h > 3) c.lerp(new THREE.Color('#ffffff'), 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', 'snow', 40, 32, { vc: true }));   /* painted snow over the vertex colours */ ground.receiveShadow = true; scene.add(S.gfx.tiles(ground, 5)); W.ground = ground;   // (drawn in tiles that share its points; kept whole for whoever paints on it later)

    const put = W.put;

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
      W.box(h.x, h.z, h.w / 2 + 0.05, h.d / 2 + 0.05, -h.rot, 6);   // snug to the walls: she stops against a house, not a hand's width short of it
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
    for (const [x, z, r, l] of [[-8, 16, 0.3, 7], [20, 9, -0.9, 6], [-20, 12, 1.1, 8], [-6, -26, 0.1, 9]]) { put(S.props.fence(l), x, z, r); W.box(x, z, l / 2, 0.25, -r, 1.2); }

    // ---- the Winter Wood: pines everywhere except the road, the creek, the crater and the glade
    const pines = [];
    // the wood has paths through it: the road with room either side, a clearing round each snare, the crater, and the
    // glade with the way in from the road. (A wood too thick to see through is a wood the camera gets lost in.)
    const SN = [[50, 12], [79, -15], [99, 17]];
    // five lost names, each in its own small clearing off the paths, for anyone who wanders
    W.den = { x: 129, z: -27, r: -0.7 };   // facing back toward the glade
    SN.push([W.den.x, W.den.z], [W.den.x - 4, W.den.z + 5]);
    W.names = [[44, -25, 0.6], [55, 31, 2.6], [76, 32, -2.4], [108, -31, 0.2], [133, 22, -2.0]].map(([x, z, r], i) => ({ id: 'n' + i, x, z, r }));
    SN.push(...W.names.map(n => [n.x, n.z]));
    const clear = (x, z) => (x > 20 && x < 126 && Math.abs(z - W.roadZ(x)) < 7.5) || W.isCreek(x, z) || Math.hypot(x - 114, z) < 17 || Math.hypot(x - 90, z + 26) < 10 || flatSq(x, z) > 0 || SN.some(([a, b]) => Math.hypot(x - a, z - b) < 9) || (x > 96 && x < 116 && Math.abs(z) < 8) || (z > 2 && W.npathD(x, z) < 4.2) || (z > 48 && (W.tarnD(x, z) < 1.4 || Math.hypot(x - W.HUT.x, z - W.HUT.z) < 9.5 || Math.hypot(x - W.RIDGE.x, z - W.RIDGE.z) < 9 || (Math.hypot(x - W.RIDGE.x, z - W.RIDGE.z) < 16 && z < W.RIDGE.z - 2 && x < W.RIDGE.x + 6)));
    for (let i = 0; i < 1500; i++) {
      const north = i >= 900, x = north ? S.lerp(52, X1, S.rnd(i * 3.1)) : S.lerp(X0, X1, S.rnd(i * 3.1)), z = north ? S.lerp(Z1, NZ + 6, S.rnd(i * 7.7 + 1)) : S.lerp(Z0, Z1, S.rnd(i * 7.7 + 1));
      if (north && z > W.zMax(x) + 6) continue;
      const inWood = x > 40, inVillageEdge = x < 40 && (Math.hypot(x, z) > 30);
      if (!(inWood || inVillageEdge) || clear(x, z)) continue;
      if (inWood && S.rnd(i * 1.3) < 0.18) continue;
      const h = 1.6 + S.rnd(i * 5.3) * 1.6 + (x > 60 ? 0.6 : 0);
      pines.push({ x, y: W.height(x, z), z, h, w: 0.85 + S.rnd(i * 9.1) * 0.35, rot: S.rnd(i) * 6, north });
      const pc = W.circle(x, z, 0.32, 6 * h); pc.camR = 1.55 * h * (0.85 + S.rnd(i * 9.1) * 0.35) + 0.2; pc.camY = W.height(x, z) + 0.4 * h;   // the boughs' real spread: the lowest tier starts at 0.45 h and reaches 1.5 h wide
      pc.y0 = W.height(x, z);   // she walks round the trunk; the camera keeps clear of the boughs
    }
    W.pines = S.props.pines(pines.filter(p => !p.north)); scene.add(W.pines); W.pinesN = S.props.pines(pines.filter(p => p.north)); scene.add(W.pinesN); W.pineList = pines;   /* the north wood's pines are their own batch: not drawn when she is far from them */
    // rocks, scattered
    for (let i = 0; i < 40; i++) { const x = S.lerp(30, 140, S.rnd(i * 13.3)), z = S.lerp(-42, 42, S.rnd(i * 17.1)); if (clear(x, z) && !W.isCreek(x, z)) continue; if (Math.abs(z - W.roadZ(x)) < 3) continue; const s = 0.5 + S.rnd(i) * 0.9; put(S.props.rock(s), x, z, S.rnd(i * 3) * 6); W.circle(x, z, s * 0.9, 1); }
    // the frozen creek: an ice sheet, and a fallen log across it where the road crosses
    { const ice = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 110, 1, 30), S.gfx.mat('#b8d4ee', { op: 0.85 })); ice.rotation.x = -Math.PI / 2; ice.position.set(64, -1.05, 0);
      const ip = ice.geometry.attributes.position; for (let i = 0; i < ip.count; i++) { const zz = -ip.getY(i); ip.setX(i, ip.getX(i) + Math.sin(zz * 0.08) * 3); } ice.geometry.computeVertexNormals(); scene.add(ice); W.ice = ice;
      // the log bridge at the road has snapped and gone through the ice: two halves, their broken ends in the creek
      const logZ = W.roadZ(64), lcx = 64 + Math.sin(logZ * 0.08) * 3;
      for (const sd of [-1, 1]) { const h = S.gfx.mesh(new THREE.CylinderGeometry(0.45, 0.5, 4.4, 9), '#5a4030'); h.rotation.set(0, 0, Math.PI / 2 + sd * 0.28); h.rotation.order = 'YZX'; h.rotation.y = sd * 0.12; h.position.set(lcx + sd * 2.3, W.height(lcx + sd * 2.3, logZ) + 0.1, logZ); scene.add(h);
        const end = S.gfx.mesh(new THREE.ConeGeometry(0.46, 0.5, 9), '#c8a878'); end.position.y = -sd * 2.35; end.rotation.z = sd > 0 ? Math.PI : 0; h.add(end); }   // splintered ends
      // a dead pine on the west bank, leaning out over the creek, held back only by an old line frozen to a stake
      // behind it. Shoot the ice where the line is knotted and it falls across: a new bridge.
      const bz = logZ + 3.2, bcx = 64 + Math.sin(bz * 0.08) * 3, bx = bcx - 4.6, L = 9.6;
      const tree = new THREE.Group(); tree.position.set(bx, W.height(bx, bz) - 0.1, bz); tree.rotation.z = -0.42; scene.add(tree);
      const trunk = S.gfx.mesh(new THREE.CylinderGeometry(0.16, 0.42, L, 9), '#8a7466', { inkW: 1.2 }); trunk.position.y = L / 2; tree.add(trunk);
      for (let i = 0; i < 7; i++) { const y = 2.6 + i * 0.95, br = S.gfx.mesh(new THREE.CylinderGeometry(0.03, 0.07, 1.6 - i * 0.12, 5), '#7a6456'); br.position.set(0, y, 0); br.rotation.set(0, i * 2.2, 1.05 + (i % 2) * 0.2); br.translateY(0.7); tree.add(br); }
      const snow = S.gfx.mesh(new THREE.CylinderGeometry(0.1, 0.3, L * 0.7, 7, 1, true, -1.2, 2.4), '#f4f6ff', { ink: false }); snow.position.set(-0.08, L * 0.55, 0); tree.add(snow);
      W.circle(bx, bz, 0.55, 1.2);   /* only its foot: it leans away above that, and the knot hangs where a straight trunk would be */
      const stake = S.gfx.mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.3, 6), '#4a4a58'); stake.position.set(bx - 3.6, W.height(bx - 3.6, bz) + 0.5, bz); scene.add(stake); W.circle(bx - 3.6, bz, 0.25, 1);
      const rope = S.gfx.mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), '#c8b48a', { ink: false }); scene.add(rope);
      const knot = new THREE.Group(); scene.add(knot);
      const crys = S.gfx.mesh(new THREE.OctahedronGeometry(0.28, 0), '#cfe8ff', { emissive: '#7fb8ff', ei: 0.6 }); crys.scale.set(1, 1.4, 1); knot.add(crys);
      const gl = S.gfx.glowSprite('#bfe4ff', 1.6, 0.7); knot.add(gl);
      W.fallTree = { tree, rope, knot, gl, stake, bx, bz, L, ang: -0.42, vel: 0, state: 'held' };
      placeRope();
      W.bridge = { bz, x0: bx + 0.3, x1: bx + L - 0.6, on: false };
    }
    function placeRope() {
      const f = W.fallTree; f.tree.updateMatrixWorld(true); const top = new THREE.Vector3(0, 3.4, 0).applyMatrix4(f.tree.matrixWorld), st = f.stake.position.clone(); st.y += 0.55;
      const mid = top.clone().lerp(st, 0.5), len = top.distanceTo(st); f.rope.position.copy(mid); f.rope.scale.y = len; f.rope.lookAt(st); f.rope.rotateX(Math.PI / 2);
      f.knot.position.copy(top.clone().lerp(st, 0.28)); f.knotPos = f.knot.position;
    }
    // the prospectors' dig: iron stakes round the crater and a broken sledge
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = 90 + Math.cos(a) * 7.6, z = -26 + Math.sin(a) * 7.6; const st = S.gfx.mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 5), '#4a4a58'); st.rotation.z = Math.sin(a) * 0.2; put(st, x, z).position.y += 0.6; }
    { const sl = S.gfx.mesh(new THREE.BoxGeometry(2.2, 0.3, 1.1), '#6a4a30'); put(sl, 85, -21, 0.7).position.y += 0.2; sl.rotation.z = 0.25; W.circle(85, -21, 1.2, 1); W.things.dig = sl; }
    // the snares, three, checked at first light
    W.snares = [
      { id: 's1', x: 50, z: 12, caught: true }, { id: 's2', x: 79, z: -15, caught: false }, { id: 's3', x: 99, z: 17, caught: false },
    ].map(s => { const g = S.props.snare(s.caught); put(g, s.x, s.z, S.rnd(s.x) * 6); return Object.assign(s, { g }); });
    for (const n of W.names) { n.g = S.props.nameStone(n.x * 7 + n.z); put(n.g, n.x, n.z, n.r); W.circle(n.x, n.z, 0.45, 1.3); }
    // the den: a mound of rock with a black mouth, deep in the north-east of the wood, bones in the snow round it
    { const dx = W.den.x, dz = W.den.z, g = new THREE.Group(); put(g, dx, dz, W.den.r);
      const mound = S.gfx.mesh(new THREE.SphereGeometry(3.6, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), '#8e8cb0', { inkW: 1.4 }); mound.scale.set(1.25, 0.8, 1); g.add(mound);
      const cap = S.gfx.mesh(new THREE.SphereGeometry(3.65, 14, 6, 0, Math.PI * 2, 0, 0.7), '#f4f6ff', { ink: false }); cap.scale.set(1.25, 0.8, 1); g.add(cap);
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.25, 16, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#141022' })); mouth.position.set(0, 0.02, 3.62); g.add(mouth);
      for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, r = 5 + S.rnd(i * 3.3) * 2.5, bone = S.gfx.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5 + S.rnd(i) * 0.3, 5), '#f0eadc', { ink: false }); bone.position.set(Math.sin(a) * r, 0.06, Math.cos(a) * r); bone.rotation.set(Math.PI / 2, 0, S.rnd(i * 7) * 3); g.add(bone); }
      for (let i = 0; i < 6; i++) { const a = Math.PI * 0.6 + i * 0.55, s = 0.6 + S.rnd(i * 5) * 0.6, rk = S.props.rock(s); rk.position.set(Math.sin(a) * 5.2, 0, Math.cos(a) * 5.2); g.add(rk); W.circle(dx + Math.sin(a + W.den.r) * 5.2, dz + Math.cos(a + W.den.r) * 5.2, s * 0.9, 1); }
      W.circle(dx, dz, 4.1, 3);
      // the alpha's ground: a ring of old standing stones round the clearing, claw marks raked in the snow
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3, r = 12, h = 2.2 + S.rnd(i * 4) * 1.6, x = dx + Math.cos(a) * r, z = dz + 6 + Math.sin(a) * r;
        if (Math.hypot(x - dx, z - dz) < 6) continue; const st = S.gfx.mesh(new THREE.BoxGeometry(0.8, h, 0.5), '#9a98b8', { flat: true }); st.position.set(x, W.height(x, z) + h / 2 - 0.2, z); st.rotation.set((S.rnd(i) - 0.5) * 0.2, a, (S.rnd(i * 3) - 0.5) * 0.25); scene.add(st);
        const cap = S.gfx.mesh(new THREE.BoxGeometry(0.85, 0.14, 0.55), '#f4f6ff', { ink: false }); cap.position.y = h / 2 + 0.05; st.add(cap); W.circle(x, z, 0.5, h); }
      { const c = document.createElement('canvas'); c.width = c.height = 128; const g2 = c.getContext('2d'); g2.strokeStyle = 'rgba(120,110,160,0.6)'; g2.lineWidth = 5; g2.lineCap = 'round';
        for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) { g2.beginPath(); g2.moveTo(20 + k * 34 + j * 8, 20 + k * 10); g2.lineTo(30 + k * 34 + j * 8, 100 - k * 6); g2.stroke(); }
        const t = new THREE.CanvasTexture(c); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); const x = dx + (k - 1.5) * 3.2, z = dz + 9 + (k % 2) * 2.5; m.position.set(x, W.height(x, z) + 0.05, z); m.rotation.set(-Math.PI / 2, 0, k); scene.add(m); } }
      // Father's satchel, half under the snow by the mouth
      const sat = new THREE.Group(); sat.position.set(1.6, 0.18, 4.6); sat.rotation.y = 0.5; g.add(sat);
      const bag = S.gfx.mesh(new THREE.BoxGeometry(0.6, 0.36, 0.22), '#7a5038'); sat.add(bag);
      const flap = S.gfx.mesh(new THREE.BoxGeometry(0.62, 0.05, 0.24), '#5a3828'); flap.position.y = 0.19; flap.rotation.x = 0.12; sat.add(flap);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), S.gfx.glow('#d8b060')); buckle.position.set(0, 0.08, 0.12); sat.add(buckle);
      W.den.satchel = sat; sat.updateMatrixWorld(true); const sp = new THREE.Vector3().setFromMatrixPosition(sat.matrixWorld); W.den.sx = sp.x; W.den.sz = sp.z; }
    around();
    paintGround(pines);
    S.north.build();
    S.decor.build(); S.garnish.snow();
  };
  function around() { if (W.snow) return; const scene = S.gfx.scene;
    // the Horizon, beyond the trees to the east: always there
    W.horizon = S.props.horizon(280, 70); W.horizon.position.set(168, -2, 40); W.horizon.rotation.y = -Math.PI / 2; scene.add(W.horizon);
    // drifting snow
    W.snow = makeSnow(); scene.add(W.snow);
    S.sky.build(); S.decor.air();
  }

  // ---- the creek: thin ice everywhere but the fallen pine, once it is down
  W.onBridge = (x, z) => { const b = W.bridge; return b && b.on && Math.abs(z - b.bz) < 0.75 && x > b.x0 - 0.6 && x < b.x1 + 0.6; };
  W.creekBlocked = (x, z) => W.isCreek(x, z) && !W.onBridge(x, z);
  W.blocked = (x, z) => W.inTide(x) ? S.tide.blocked(x, z) : W.inVault(x) ? S.vault.blocked(x, z) : W.inHouse(x) || W.inWall(x) || W.inRoofs(x) ? false : W.inLib(x) ? S.lib.blocked(x, z) : W.inRing(x) ? false : W.inAsh(x) ? S.ash.blocked(x, z) : W.inStar(x) ? (S.star.roofOn && !S.star.onRoof(x, z)) : W.inUmbra(z) ? (!S.actors.player.climb && !S.umbra.walkable(x, z - S.umbra.UZ)) : (!W.inDawn(z) && W.creekBlocked(x, z));   // thin ice Below; the edge of nothing in the Umbra
  W.bridgeY = function (x) {   // the top of the fallen trunk, under her feet
    const f = W.fallTree, th = f.ang, s = S.clamp((x - f.bx) / Math.max(0.2, -Math.sin(th)), 0, f.L);
    return f.tree.position.y + s * Math.cos(th) + (0.42 - 0.26 * s / f.L) / Math.max(0.3, -Math.sin(th));
  };
  W.cutKnot = function () {
    const f = W.fallTree; if (f.state !== 'held') return; f.state = 'falling'; f.rope.visible = false; f.knot.visible = false;
    const tipX = f.bx + f.L * 0.98, dy = W.height(tipX, f.bz) + 0.15 - f.tree.position.y; f.rest = -Math.acos(S.clamp(dy / f.L, -0.3, 0.3));
    S.fx.burst(f.knotPos, ['#cfe8ff', '#ffffff', '#7fb8ff'], 18, 3, 0.18, { life: 0.6, grav: 6, drag: 1.5 }); S.audio.sfx('crack');
  };
  function tickTree(dt) {
    const f = W.fallTree; if (!f || f.state !== 'falling') return;
    f.vel += dt * (1.2 + 9 * Math.abs(Math.sin(f.ang))); f.ang -= f.vel * dt;   // slow to start, then all at once
    if (f.ang <= f.rest) {
      f.ang = f.rest; f.state = 'down'; W.bridge.on = true; f.tree.rotation.z = f.ang;
      for (let i = 0; i < 6; i++) S.fx.burst(new THREE.Vector3(f.bx + 2 + i * 1.3, W.bridgeY(f.bx + 2 + i * 1.3) - 0.2, f.bz), ['#ffffff', '#e8eeff'], 5, 3.5, 0.5, { up: 2, life: 0.8, grav: 5, drag: 2 });
      S.audio.sfx('thud'); S.cam.shake(0.9); S.fx.shockwave(new THREE.Vector3(f.bx + f.L / 2, W.bridgeY(f.bx + f.L / 2), f.bz), '#ffffff', 8, 0.9); if (S.story.event) S.story.event('bridge');
    }
    f.tree.rotation.z = f.ang;
  }

  // ---- the ground, painted once everything stands on it: lanes trodden from the square to every door, wheel ruts
  // down the road, and a cool lavender shadow pooled under each pine
  function paintGround(pines) {
    const geo = W.ground.geometry, pos = geo.attributes.position, col = geo.attributes.color, c = new THREE.Color(), lane = new THREE.Color('#e0c8d2'), rut = new THREE.Color('#c4aab8'), shade = new THREE.Color('#c4c4ec');
    const segs = W.homes.map(h => { const fx = Math.sin(h.rotation.y), fz = Math.cos(h.rotation.y), d = h.userData.d, w = h.userData.w, sx = -w * 0.18;
      const door = [h.position.x + fx * (d / 2 + 0.8) + Math.cos(h.rotation.y) * sx, h.position.z + fz * (d / 2 + 0.8) - Math.sin(h.rotation.y) * sx]; const L = Math.hypot(door[0], door[1]); return [door, [door[0] / L * 9, door[1] / L * 9]]; });
    const dSeg = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], t = S.clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); };
    const grid = {}; for (const p of pines) { const k = Math.floor(p.x / 4) + ',' + Math.floor(p.z / 4); (grid[k] = grid[k] || []).push(p); }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i); c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
      let lk = 0; for (const [a, b] of segs) lk = Math.max(lk, 1 - S.clamp((dSeg(x, z, a, b) - 0.7) / 1.0, 0, 1)); if (lk > 0) c.lerp(lane, lk * 0.55);
      if (x > 24 && x < 122 && !W.isCreek(x, z)) { const dz = Math.abs(Math.abs(z - W.roadZ(x)) - 0.85); if (dz < 0.7) c.lerp(rut, (1 - dz / 0.7) * 0.45); }
      let sh = 0; const gx = Math.floor(x / 4), gz = Math.floor(z / 4);
      for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) for (const p of grid[(gx + ox) + ',' + (gz + oz)] || []) { const d = Math.hypot(p.x - x, p.z - z), r = 1.6 * p.h; if (d < r) sh = Math.max(sh, 1 - d / r); }
      if (sh > 0) c.lerp(shade, sh * 0.55);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }

  // ---- snow falling round the camera, wherever it goes
  function makeSnow() {
    const n = 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 60; p[i * 3 + 1] = Math.random() * 24; p[i * 3 + 2] = (Math.random() - 0.5) * 60; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    // soft round flakes in three sizes: near ones larger and blurrier, so the snow has depth
    const sz = new Float32Array(n); for (let i = 0; i < n; i++) sz[i] = [0.07, 0.11, 0.18][i % 3] * (0.8 + Math.random() * 0.4); g.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { op: { value: 0.9 } },
      vertexShader: 'attribute float sz; varying float vB; varying float vN; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; vB = clamp(1.0 - d / 6.0, 0.0, 1.0); vN = smoothstep(1.8, 5.0, d); gl_PointSize = min(sz * 520.0 / max(d, 0.3) * (1.0 + vB * 0.5), 13.0); }',   /* a flake right at the lens fades away rather than filling the view */
      fragmentShader: 'uniform float op; varying float vB; varying float vN; void main(){ float r = length(gl_PointCoord - 0.5); float a = (1.0 - smoothstep(mix(0.42, 0.12, vB), 0.5, r)) * vN; if (a <= 0.01) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, a * op * mix(1.0, 0.5, vB)); }' });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; return pts;
  }
  W.tick = function (dt, t) {
    const cam = S.gfx.camera.position, p = W.snow.geometry.attributes.position, a = p.array;
    for (let i = 0; i < a.length; i += 3) {
      const gust = Math.max(0, Math.sin(t * 0.13) - 0.7) * 10;   // now and then, a gust
      a[i + 1] -= dt * (0.9 + (i % 7) * 0.08); a[i] += Math.sin(t * 0.7 + i) * dt * 0.3 + dt * (0.4 + gust);
      if (a[i + 1] < cam.y - 8) a[i + 1] += 24;
      if (a[i] - cam.x > 30) a[i] -= 60; if (a[i] - cam.x < -30) a[i] += 60; if (a[i + 2] - cam.z > 30) a[i + 2] -= 60; if (a[i + 2] - cam.z < -30) a[i + 2] += 60;
    }
    p.needsUpdate = true; tickTree(dt); S.decor.tick(dt, t); S.dawn.tick(dt, t);
    W.snow.visible = !W.inDawn(cam.z) && !W.inUmbra(cam.z) && !W.inStar(cam.x);   // no snow falls Above, or in the dark, or in Starhaven (ash does)
    S.garnish.tick(dt, t); S.umbra.tick(dt, t); S.star.tick(dt, t); S.low.tick(dt, t); S.north.tick(dt, t); S.sky.tick(dt, t);
    if (W.fallTree && W.fallTree.state === 'held') { const k = W.fallTree.knot; k.rotation.y += dt * 1.4; W.fallTree.gl.material.opacity = 0.55 + Math.sin(t * 4) * 0.25; }   // the ice on the knot glints
    for (const h of W.homes) if (h.userData.smoke) S.props.tickSmoke(h.userData.smoke, dt, t);
    W.horizon.userData.mat.uniforms.t.value = t;
  };
})(window.SH);
