/* LEVEL: the world everything stands on. Everything is a box or a ramp; one grid tile is 1 metre. Under them, the
   ground: flat at 0, or a height map (terrain, filled by kits/terrain: gb.level.setTerrain, heightAt, gradAt, base).
   Each piece registers a collider in `solids`. Water and pits cut holes in the floor. No gameplay.

   Things it can place (game file or kit.place):
     { type: 'box',   at: [x, y, z], size: [w, h, d], color, climb, surface }   x, z = centre, y = underside
     { type: 'ramp',  at: [x, y, z], size: [w, h, run], dir: '+x' | '-x' | '+z' | '-z', color }
     { type: 'pool',  area: [x0, z0, x1, z1], depth }                             water with rims and a bed
     { type: 'mover', size: [w, h, d], from: [x, y, z], to: [x, y, z], period, wait, color }   a platform that goes and comes back */
GB.module('level', { needs: ['render'] }, (gb) => {
  const { scene, renderer } = gb.render;
  const solids = [];
  const levelMeshes = [];
  const room = Object.assign({ x0: -40, x1: 40, z0: -40, z1: 40 }, gb.config.room || {});
  const inRoomX = (v, r) => clamp(v, room.x0 + r, room.x1 - r), inRoomZ = (v, r) => clamp(v, room.z0 + r, room.z1 - r);
  const WATER_Y = -0.35;   // the water surface
  const POOLS = [];        // { x0, x1, z0, z1, bed }
  const PITS = [];         // holes in the floor for anything below street level
  const inPit = (x, z) => PITS.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  const poolAt = (x, z) => POOLS.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) || null;
  // Terrain: an optional height map under everything (kits/terrain fills it). Off, the ground is flat at 0.
  // h holds (nx + 1) * (nz + 1) corner heights, `cell` metres apart, from (x0, z0).
  const terrain = { on: false, x0: 0, z0: 0, cell: 1, nx: 0, nz: 0, h: null, maxSlope: 1.1, water: false, tint: true };
  function heightAt(x, z) {
    if (!terrain.on) return 0;
    const fx = clamp((x - terrain.x0) / terrain.cell, 0, terrain.nx), fz = clamp((z - terrain.z0) / terrain.cell, 0, terrain.nz);
    const i = Math.min(terrain.nx - 1, Math.floor(fx)), j = Math.min(terrain.nz - 1, Math.floor(fz)), u = fx - i, v = fz - j, W = terrain.nx + 1, h = terrain.h;
    const a = h[j * W + i], b = h[j * W + i + 1], c = h[(j + 1) * W + i], d = h[(j + 1) * W + i + 1];
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);   // the same two triangles the floor draws
  }
  // The uphill direction and steepness at (x, z): [dh/dx, dh/dz].
  function gradAt(x, z) {
    if (!terrain.on) return [0, 0];
    const e = terrain.cell * 0.5;
    return [(heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e)];
  }
  function setTerrain(t) {
    if (!t) { terrain.on = false; terrain.h = null; }
    else Object.assign(terrain, { on: true, maxSlope: 1.1, tint: true }, t);
    if (terrain.on) { let lo = Infinity; for (let k = 0; k < terrain.h.length; k++) if (terrain.h[k] < lo) lo = terrain.h[k]; terrain.water = lo < WATER_Y - 0.05; }
    else terrain.water = false;
    floorDirty = true; buildLake();
    gb.emit('terrain', terrain.on ? terrain : null);
  }
  // Water: a pool, or terrain below the water line (its bed is the terrain itself).
  const inWater = (x, z) => poolAt(x, z) || (terrain.water && heightAt(x, z) < WATER_Y - 0.05 ? { bed: heightAt(x, z), terrain: true } : null);
  // The open ground under (x, z) before any solid: the terrain (or 0), far below in a pit or a pool (the pool's bed is a solid).
  const base = (x, z) => (inPit(x, z) || poolAt(x, z) ? -100 : heightAt(x, z));
  let lakeMesh = null;
  function buildLake() {
    if (lakeMesh) { gb.render.dispose(lakeMesh); lakeMesh = null; }
    if (!terrain.on || !terrain.water) return;
    const w = terrain.nx * terrain.cell, d = terrain.nz * terrain.cell;
    lakeMesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: 0x3f8fb5, roughness: 0.15, transparent: true, opacity: 0.6, depthWrite: false }));
    lakeMesh.rotation.x = -Math.PI / 2; lakeMesh.position.set(terrain.x0 + w / 2, WATER_Y, terrain.z0 + d / 2);
    lakeMesh.userData.water = true;
    scene.add(lakeMesh);
  }
  const flags = { skipThin: false };   // collision ignores thin things (fences, rails) while something squeezes through

  const gridTex = (function () {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#5d646c'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
    g.globalAlpha = 0.3; g.lineWidth = 1;
    g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke();
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.colorSpace = T.SRGBColorSpace;
    return t;
  })();
  const mats = {};
  const mat = (color) => mats[color] || (mats[color] = new T.MeshStandardMaterial({ color, map: gridTex, roughness: 0.92 }));
  const C = { GREY: 0x9aa0a7, LIGHT: 0xbcc1c7, DARK: 0x7b8189, WARM: 0xc7ab8a, COOL: 0x8fa6ba, CLIMB: 0x86a873, ROUGH: 0x9c8466, FLOOR: 0x8c9299 };
  const COLOR_SURF = { [C.WARM]: 'wood' };
  const build = { surface: null };   // while a builder runs: the surface its solids get (gb.level.withSurface)
  const color = (c) => typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c;

  function addMesh(geo, col) {
    const m = new T.Mesh(geo, mat(col));
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m); levelMeshes.push(m);
    gb.emit('levelMesh', m);
    return m;
  }

  // The top of a solid at (x, z): flat, or along a ramp, or a solid's own topAt (a seesaw).
  function topAt(s, x, z) {
    if (s.topAt) return s.topAt(x, z);
    if (!s.ramp) return s.y1;
    let t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    if (s.ramp.sign < 0) t = 1 - t;
    return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
  }

  // x, z = centre of the footprint; y = the underside.
  function box(x, y, z, w, h, d, col, climb) {
    const geo = new T.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
    col = color(col) || C.GREY;
    const mesh = addMesh(geo, climb && !col ? C.CLIMB : col);
    mesh.position.set(x, y + h / 2, z);
    const solid = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: null, climb: !!climb, mesh };
    const sf = build.surface || COLOR_SURF[col];
    if (sf) solid.surface = sf;
    solids.push(solid);
    return { mesh, solid };
  }
  const climbBox = (x, y, z, w, h, d) => box(x, y, z, w, h, d, C.CLIMB, true);

  // A wedge `run` long that climbs `h` towards dir ('+x', '-x', '+z', '-z'), `w` wide.
  function ramp(x, y, z, w, h, run, dir, col) {
    const pos = [], uvs = [];
    const A = [-w / 2, 0, -run / 2], B = [w / 2, 0, -run / 2], Cc = [-w / 2, 0, run / 2], D = [w / 2, 0, run / 2], E = [-w / 2, h, run / 2], F = [w / 2, h, run / 2];
    const slope = Math.hypot(run, h) / run;
    const tri = (a, b, c, uvf) => { for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); const q = uvf(p); uvs.push(q[0], q[1]); } };
    const quad = (a, b, c, d, uvf) => { tri(a, b, c, uvf); tri(a, c, d, uvf); };
    quad(A, E, F, B, (p) => [p[0], p[2] * slope]);
    quad(Cc, D, F, E, (p) => [p[0], p[1]]);
    quad(A, B, D, Cc, (p) => [p[0], p[2]]);
    tri(A, Cc, E, (p) => [p[2], p[1]]);
    tri(B, F, D, (p) => [p[2], p[1]]);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const mesh = addMesh(geo, color(col) || C.LIGHT);
    mesh.position.set(x, y, z);
    mesh.rotation.y = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[dir];
    const alongX = dir[1] === 'x';
    const hx = (alongX ? run : w) / 2, hz = (alongX ? w : run) / 2;
    const solid = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: y, y1: y + h, ramp: { axis: dir[1], sign: dir[0] === '+' ? 1 : -1 }, mesh };
    if (build.surface) solid.surface = build.surface;
    solids.push(solid);
    return { mesh, solid };
  }

  // Take a piece back out (its mesh and its collider).
  function removePiece(p) {
    if (!p) return;
    const i = solids.indexOf(p.solid); if (i >= 0) solids.splice(i, 1);
    const j = levelMeshes.indexOf(p.mesh); if (j >= 0) levelMeshes.splice(j, 1);
    if (p.mesh) gb.render.dispose(p.mesh);
  }

  // The floor: one mesh of 1 m cells at height 0 over the room, with holes for water (and its 1 m rims) and pits.
  let floorMesh = null, floorDirty = true;
  function buildFloor() {
    floorDirty = false;
    if (floorMesh) { gb.render.dispose(floorMesh); levelMeshes.splice(levelMeshes.indexOf(floorMesh), 1); }
    const pos = [], uv = [], idx = [];
    const hole = (x, z) => POOLS.some((q) => x >= q.x0 - 1 && x < q.x1 + 1 && z >= q.z0 - 1 && z < q.z1 + 1) || PITS.some((q) => x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1);
    // one vertex per metre corner (shared, so a hilly floor gets smooth shading), two triangles per cell
    const W = room.x1 - room.x0 + 1;
    for (let z = room.z0; z <= room.z1; z++) for (let x = room.x0; x <= room.x1; x++) { pos.push(x, heightAt(x, z), z); uv.push(x, -z); }
    for (let z = room.z0; z < room.z1; z++) for (let x = room.x0; x < room.x1; x++) {
      if (hole(x, z)) continue;
      const a = (z - room.z0) * W + (x - room.x0), b = a + 1, c = a + W, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    floorMesh = new T.Mesh(geo, mat(C.FLOOR));
    floorMesh.receiveShadow = true; floorMesh.userData.floor = true;
    scene.add(floorMesh); levelMeshes.push(floorMesh);
    gb.emit('floor', floorMesh);
  }
  // The outer walls (can't be grabbed or climbed).
  let walls = [];
  function buildWalls() {
    for (const w of walls) removePiece(w);
    const wx = (room.x0 + room.x1) / 2, wz = (room.z0 + room.z1) / 2, ww = room.x1 - room.x0 + 2, wd = room.z1 - room.z0;
    walls = [box(wx, 0, room.z1 + 0.5, ww, 3, 1, C.DARK), box(wx, 0, room.z0 - 0.5, ww, 3, 1, C.DARK),
      box(room.x1 + 0.5, 0, wz, 1, 3, wd, C.DARK), box(room.x0 - 0.5, 0, wz, 1, 3, wd, C.DARK)];
    for (const w of walls) w.solid.edge = true;
  }
  // A bigger room (a content pack that adds a city): the floor and walls follow.
  function setRoom(r) { Object.assign(room, r); floorDirty = true; if (walls.length) buildWalls(); }

  // Water: rim walls, a bed and the surface. Swimming reads gb.level.inWater.
  function pool(x0, z0, x1, z1, depth) {
    const q = { x0, x1, z0, z1, bed: -(depth || 3) };
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, dp = -q.bed;
    q.pieces = [box(x0 - 0.5, q.bed, cz, 1, dp, d + 2, C.DARK), box(x1 + 0.5, q.bed, cz, 1, dp, d + 2, C.DARK),
      box(cx, q.bed, z0 - 0.5, w, dp, 1, C.DARK), box(cx, q.bed, z1 + 0.5, w, dp, 1, C.DARK), box(cx, q.bed - 0.5, cz, w, 0.5, d, C.COOL)];
    q.surfaceMesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: 0x3f8fb5, roughness: 0.15, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }));
    q.surfaceMesh.rotation.x = -Math.PI / 2; q.surfaceMesh.position.set(cx, WATER_Y, cz);
    scene.add(q.surfaceMesh);
    POOLS.push(q); floorDirty = true;
    return q;
  }
  function removePool(q) {
    const i = POOLS.indexOf(q); if (i < 0) return;
    POOLS.splice(i, 1); for (const p of q.pieces) removePiece(p); gb.render.dispose(q.surfaceMesh); floorDirty = true;
  }
  function pit(x0, z0, x1, z1) { const q = { x0, z0, x1, z1 }; PITS.push(q); floorDirty = true; return q; }

  // Moving platforms: each follows path(time) -> [x, y, z] (y = the underside). Riders move with it (gb.level.movers).
  const MOVERS = [];
  function mover(w, h, d, col, path) {
    const [x, y, z] = path(0);
    const b = box(x, y, z, w, h, d, col || C.WARM);
    const m = Object.assign(b, { h, path, at: [x, y, z], delta: new T.Vector3() });
    MOVERS.push(m);
    return m;
  }
  // A path between two points that waits at each end: the data form, so a game file can hold it.
  function shuttle(from, to, period, wait) {
    period = period || 8; wait = wait || 0;
    return (t) => {
      const k = (t % period) / period, wk = Math.min(0.45, wait / period);
      const u = k < wk ? 0 : k < 0.5 ? (k - wk) / (0.5 - wk) : k < 0.5 + wk ? 1 : 1 - (k - 0.5 - wk) / (0.5 - wk);
      const s = smooth(clamp(u, 0, 1));
      return [lerp(from[0], to[0], s), lerp(from[1], to[1], s), lerp(from[2], to[2], s)];
    };
  }
  gb.phase('physics', (dt, t) => {
    for (const m of MOVERS) {
      const [x, y, z] = m.path(t);
      m.delta.set(x - m.at[0], y - m.at[1], z - m.at[2]);
      const w = m.solid.x1 - m.solid.x0, d = m.solid.z1 - m.solid.z0;
      m.solid.x0 = x - w / 2; m.solid.x1 = x + w / 2; m.solid.z0 = z - d / 2; m.solid.z1 = z + d / 2; m.solid.y0 = y; m.solid.y1 = y + m.h;
      m.mesh.position.set(x, y + m.h / 2, z);
      m.at = [x, y, z];
    }
  });
  const moverUnder = (s) => MOVERS.find((m) => m.solid === s) || null;

  // Collision helpers everything uses.
  // The highest walkable top under (x, z) at or below `y + step`, from the floor (0, unless water or a pit) up.
  function groundAt(x, z, y, r, step) {
    r = r || 0; step = step === undefined ? 0.45 : step;
    const pw = poolAt(x, z);
    let best = pw ? pw.bed : inPit(x, z) ? -50 : heightAt(x, z), under = null;
    for (const s of solids) {
      if (x + r <= s.x0 || x - r >= s.x1 || z + r <= s.z0 || z - r >= s.z1) continue;
      const top = topAt(s, clamp(x, s.x0, s.x1), clamp(z, s.z0, s.z1));
      if (top <= y + step && top >= best) { best = top; under = s; }
    }
    return { y: best, solid: under };
  }
  const ray = new T.Raycaster();
  // Is the line from a to b clear of level pieces? (line of sight, sound occlusion)
  function lineClear(a, b, pad) {
    const dir = new T.Vector3().subVectors(b, a), len = dir.length();
    if (len < 1e-4) return true;
    ray.set(a, dir.divideScalar(len)); ray.far = Math.max(0, len - (pad || 0));
    return !ray.intersectObjects(levelMeshes, false).some((h) => h.object.visible && !h.object.userData.floor);
  }
  // A probe straight down from (x, y, z): the first level piece hit, or null.
  const down = new T.Vector3(0, -1, 0);
  function probeDown(x, y, z, far) {
    ray.set(new T.Vector3(x, y, z), down); ray.far = far || 50;
    const h = ray.intersectObjects(levelMeshes, false).find((q) => q.object.visible);
    return h ? h.point.y : null;
  }

  gb.on('started', () => { buildWalls(); });
  gb.phase('physics', () => { if (floorDirty) buildFloor(); });
  gb.on('placed', () => { if (floorDirty) buildFloor(); });

  // Things.
  const xyz = (a) => a || [0, 0, 0];
  gb.thing('box', { label: 'Block', place: (s) => {
    const [x, y, z] = xyz(s.at), [w, h, d] = s.size || [1, 1, 1];
    const b = box(x, y, z, w, h, d, s.color || (s.rough ? C.ROUGH : undefined), s.climb);
    if (s.surface) b.solid.surface = s.surface;
    if (s.rough) b.solid.rough = true;   // a rough wall: anyone can climb it
    return b;
  }, remove: removePiece });
  gb.thing('ramp', { label: 'Ramp', place: (s) => { const [x, y, z] = xyz(s.at), [w, h, run] = s.size || [2, 1, 3]; return ramp(x, y, z, w, h, run, s.dir || '+z', s.color); }, remove: removePiece });
  gb.thing('pool', { label: 'Water', place: (s) => { const [x0, z0, x1, z1] = s.area; return pool(x0, z0, x1, z1, s.depth); }, remove: removePool });
  gb.thing('mover', { label: 'Moving platform', place: (s) => { const [w, h, d] = s.size || [3, 0.3, 3]; return mover(w, h, d, color(s.color), shuttle(s.from, s.to || s.from, s.period, s.wait)); },
    remove: (m) => { MOVERS.splice(MOVERS.indexOf(m), 1); removePiece(m); } });

  return {
    solids, levelMeshes, room, inRoomX, inRoomZ, setRoom, WATER_Y, POOLS, PITS, inPit, inWater, poolAt, flags, mat, colors: C, build,
    terrain, heightAt, gradAt, setTerrain, base,
    withSurface: (surface, fn) => { const was = build.surface; build.surface = surface; try { return fn(); } finally { build.surface = was; } },
    addMesh, topAt, box, climbBox, ramp, removePiece, pool, removePool, pit, mover, shuttle, MOVERS, moverUnder, groundAt, lineClear, probeDown,
    rebuildFloor: () => { floorDirty = true; },
    kit: {
      solids, box: (x, y, z, w, h, d, col, climb) => box(x, y, z, w, h, d, col, climb), climbBox, ramp: (x, y, z, w, h, run, dir, col) => ramp(x, y, z, w, h, run, dir, col),
      mover: (w, h, d, col, path) => mover(w, h, d, color(col), Array.isArray(path) ? shuttle(path[0], path[1], path[2], path[3]) : path),
      pool: (x0, z0, x1, z1, depth) => pool(x0, z0, x1, z1, depth), room: () => Object.assign({}, room),
      heightAt: (x, z) => heightAt(x, z), slopeAt: (x, z) => Math.hypot(...gradAt(x, z))
    }
  };
});
