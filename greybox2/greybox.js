/* Greybox 2: a skeleton-first 3D game engine. Built by build.py from src/ (do not edit greybox.js by hand).
   Needs vendor/three.min.js (global THREE) loaded first, and the game file (game.greybox.js) if the game has one.
   Layers: core (no gameplay) < body (characters) < kits (game systems) < content (packs) < the game.
   See README.md and ARCHITECTURE.md. */
(function () {
  'use strict';
  // The only names every module shares. Everything else goes through gb.
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const smooth = (k) => k * k * (3 - 2 * k);

  // The module registry. build.py sets GB.layer before each module's file.
  const GB = { layer: 'core', defs: [] };
  GB.module = (name, spec, factory) => {
    GB.defs.push({ name, layer: GB.layer, needs: spec.needs || [], uses: spec.uses || [], on: spec.on, factory });
  };

// ===== core/render  (src/core/render.js)
GB.layer = 'core';
/* RENDER: the WebGL renderer, the scene, the camera object, the sky, the sun and the hemisphere light.
   No gameplay. Other modules add to gb.render.scene and draw in the 'render' phase through this module. */
GB.module('render', { needs: [] }, (gb) => {
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const SKY = 0xaab1b8;
  const scene = new T.Scene();
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 40, 150);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 320);
  const hemi = new T.HemisphereLight(0xffffff, 0x6f757c, 1.1);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const sky = { air: scene.background.clone(), fog: scene.fog };

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    gb.emit('resize', w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  // The sun follows what the camera looks at, so the shadow map covers the action.
  function sunAt(x, y, z) { sun.position.set(x + 9, y + 15, z - 7); sun.target.position.set(x, y - 1, z); }
  const stats = { calls: 0, triangles: 0 };
  gb.phase('render', () => {
    renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
  });
  // Anything a game no longer needs: geometry and materials it alone used are freed.
  function dispose(obj) {
    obj.removeFromParent();
    obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  }
  return { canvas, renderer, scene, camera, sun, hemi, sky, sunAt, stats, dispose, SKY,
    kit: { THREE: T, scene, camera, renderStats: () => Object.assign({}, stats) } };
});

// ===== core/level  (src/core/level.js)
GB.layer = 'core';
/* LEVEL: the world everything stands on. Everything is a box or a ramp; one grid tile is 1 metre.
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
  const inWater = (x, z) => POOLS.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) || null;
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
  const C = { GREY: 0x9aa0a7, LIGHT: 0xbcc1c7, DARK: 0x7b8189, WARM: 0xc7ab8a, COOL: 0x8fa6ba, CLIMB: 0x86a873, FLOOR: 0x8c9299 };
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
    const pos = [], uv = [];
    const hole = (x, z) => POOLS.some((q) => x >= q.x0 - 1 && x < q.x1 + 1 && z >= q.z0 - 1 && z < q.z1 + 1) || PITS.some((q) => x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1);
    for (let x = room.x0; x < room.x1; x++) for (let z = room.z0; z < room.z1; z++) {
      if (hole(x, z)) continue;
      const c = [[x, z], [x, z + 1], [x + 1, z + 1], [x + 1, z]];
      for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(c[i][0], 0, c[i][1]); uv.push(c[i][0], -c[i][1]); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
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
    let best = inWater(x, z) ? inWater(x, z).bed : inPit(x, z) ? -50 : 0, under = null;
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
  gb.thing('box', { label: 'Block', place: (s) => { const [x, y, z] = xyz(s.at), [w, h, d] = s.size || [1, 1, 1]; const b = box(x, y, z, w, h, d, s.color, s.climb); if (s.surface) b.solid.surface = s.surface; return b; }, remove: removePiece });
  gb.thing('ramp', { label: 'Ramp', place: (s) => { const [x, y, z] = xyz(s.at), [w, h, run] = s.size || [2, 1, 3]; return ramp(x, y, z, w, h, run, s.dir || '+z', s.color); }, remove: removePiece });
  gb.thing('pool', { label: 'Water', place: (s) => { const [x0, z0, x1, z1] = s.area; return pool(x0, z0, x1, z1, s.depth); }, remove: removePool });
  gb.thing('mover', { label: 'Moving platform', place: (s) => { const [w, h, d] = s.size || [3, 0.3, 3]; return mover(w, h, d, color(s.color), shuttle(s.from, s.to || s.from, s.period, s.wait)); },
    remove: (m) => { MOVERS.splice(MOVERS.indexOf(m), 1); removePiece(m); } });

  return {
    solids, levelMeshes, room, inRoomX, inRoomZ, setRoom, WATER_Y, POOLS, PITS, inPit, inWater, flags, mat, colors: C, build,
    withSurface: (surface, fn) => { const was = build.surface; build.surface = surface; try { return fn(); } finally { build.surface = was; } },
    addMesh, topAt, box, climbBox, ramp, removePiece, pool, pit, mover, shuttle, MOVERS, moverUnder, groundAt, lineClear, probeDown,
    rebuildFloor: () => { floorDirty = true; },
    kit: {
      solids, box: (x, y, z, w, h, d, col, climb) => box(x, y, z, w, h, d, col, climb), climbBox, ramp: (x, y, z, w, h, run, dir, col) => ramp(x, y, z, w, h, run, dir, col),
      mover: (w, h, d, col, path) => mover(w, h, d, color(col), Array.isArray(path) ? shuttle(path[0], path[1], path[2], path[3]) : path),
      pool: (x0, z0, x1, z1, depth) => pool(x0, z0, x1, z1, depth), room: () => Object.assign({}, room)
    }
  };
});

// ===== core/ui  (src/core/ui.js)
GB.layer = 'core';
/* UI: the corner panel (title, stats, status, hints), toasts, the prompt line, menu buttons, touch pad buttons and
   sheets (full-screen cards such as Controls and Tune). Modules add their own buttons; nothing here names them. */
GB.module('ui', { needs: [] }, (gb) => {
  document.title = gb.config.title || 'Greybox';
  $('title').textContent = gb.config.title || 'Greybox';
  let toastTimer = 0;
  function toast(text, seconds) { const el = $('toast'); el.textContent = text; el.hidden = false; toastTimer = seconds || 1.8; gb.emit('toast', text); }
  gb.phase('ui', (dt) => { if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').hidden = true; });
  const line = (id) => (html) => { const el = $(id); if (el.innerHTML !== html) el.innerHTML = html; };

  // tap(el, fn): a press on touch and mouse, and Enter / Space from the keyboard.
  function tap(el, fn) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
  }
  // A menu button: gb.ui.button('bTune', 'Tune', fn, { pin: true }). Pinned buttons stay out of the phone's folded menu.
  // Buttons keep the order they are made in, except `before` (another button's id).
  function button(id, label, fn, opts) {
    opts = opts || {};
    let b = $(id);
    if (!b) {
      b = document.createElement('button'); b.id = id; b.type = 'button';
      $('tools').insertBefore(b, (opts.before && $(opts.before)) || null);
    }
    b.textContent = label;
    if (opts.pin) b.classList.add('pin');
    if (fn) tap(b, fn);
    return b;
  }
  const show = (id, on) => { const b = $(id); if (b) b.style.display = on === false ? 'none' : ''; };
  const lit = (id, on) => { const b = $(id); if (b) b.classList.toggle('on', !!on); };
  tap($('bMenu'), () => {
    const open = !$('tools').classList.contains('open');
    $('tools').classList.toggle('open', open); document.body.classList.toggle('menu-open', open); $('bMenu').textContent = open ? 'Close' : 'Menu';
  });

  // A sheet: a card over the game with a title and a Close button; returns { el, body, open, close, toggle }.
  function sheet(id, title, onOpen) {
    const el = document.createElement('div');
    el.className = 'sheet'; el.id = id; el.hidden = true;
    el.innerHTML = '<div class="card"><header><h1></h1><button type="button">Close</button></header><div class="body"></div></div>';
    el.querySelector('h1').textContent = title;
    el.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });
    document.body.appendChild(el);
    const s = { el, body: el.querySelector('.body'), open() { el.hidden = false; if (onOpen) onOpen(s); gb.emit('sheet', id, true); }, close() { el.hidden = true; gb.emit('sheet', id, false); },
      toggle() { if (el.hidden) s.open(); else s.close(); return !el.hidden; }, get isOpen() { return !el.hidden; } };
    tap(el.querySelector('header button'), () => s.close());
    return s;
  }
  // Floating labels over 3D points (names over heads, joint names): gb.ui.label(text) -> { el, at(vec3), hide() }.
  const tmp = new T.Vector3();
  function label(text, style) {
    const el = document.createElement('span');
    el.textContent = text; if (style) el.style.cssText = style;
    $('labels').appendChild(el);
    return { el, at(v, camera) {
      tmp.copy(v).project(camera);
      const on = tmp.z < 1 && Math.abs(tmp.x) < 1.2 && Math.abs(tmp.y) < 1.2;
      el.style.display = on ? '' : 'none';
      if (on) el.style.transform = 'translate(' + ((tmp.x + 1) / 2 * innerWidth).toFixed(0) + 'px,' + ((1 - tmp.y) / 2 * innerHeight).toFixed(0) + 'px)';
    }, hide() { el.style.display = 'none'; }, remove() { el.remove(); } };
  }
  return { toast, tap, button, show, lit, sheet, label, stats: line('stats'), status: line('status'), hints: line('hints'),
    prompt: (text) => { const el = $('prompt'); el.hidden = !text; if (text && el.textContent !== text) el.textContent = text; },
    kit: { toast, button: (id, label, fn, opts) => button(id, label, fn, opts) } };
});

// ===== core/input  (src/core/input.js)
GB.layer = 'core';
/* INPUT: keyboard + mouse, controllers (up to 4 players) and touch, feeding named actions.
   A module binds its own controls; nothing here knows what a dog or a jump is:

     gb.input.action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, hint: 'jump', held: true })
     gb.input.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: () => canTransform() })

   keys     keyboard codes             pad      controller button (fires on press; on release if the same button
   padHold  button held ~0.5 s                  also has a padHold action)
   touch    { label, slot }: a round button on the touch pad (slot jump | sprint | crouch | roll | extra | extra2),
            or { label, menu: true, pin } a button in the menu; { toggle: true } latches (sprint)
   when     () => bool: the binding only counts while true (one button can mean different things)
   held     also report whether it is held (climbing while jump is down)
   players  'all' (default) or 'one' (only player one: menus, pose mode ...)

   Each frame (phase 'input') every player's state is read: gb.input.player(i) ->
     { mx, my, lookX, lookY, dYaw, dPitch, zoom, pressed(name), held(name), device }
   Player one is the keyboard, mouse, touch and the first free controller; players two to four are controllers. */
GB.module('input', { needs: ['ui', 'render'] }, (gb, me) => {
  const S = me.settings({
    deadzone: { value: 0.16, min: 0.05, max: 0.4, step: 0.01, label: 'Stick dead zone' },
    mouseLook: { value: 0.0045, min: 0.001, max: 0.012, step: 0.0005, label: 'Mouse look speed' },
    touchLook: { value: 0.006, min: 0.002, max: 0.015, step: 0.0005, label: 'Touch look speed' },
    padLook: { value: 2.8, min: 1, max: 5, step: 0.1, label: 'Controller look speed' },
    holdTime: { value: 0.5, min: 0.25, max: 1, step: 0.05, unit: ' s', label: 'Hold time (controller)' }
  });
  const ACTIONS = [];   // in the order they were bound
  const byName = {};
  const newPlayer = (i) => ({ index: i, mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, zoom: 0, device: i ? 'pad' : '', padIndex: -1,
    _pressed: new Set(), _held: new Set(), _queue: new Set(), active: i === 0,
    pressed(n) { return this._pressed.has(n); }, held(n) { return this._held.has(n); }, consume(n) { const h = this._pressed.has(n); this._pressed.delete(n); return h; } });
  const players = [0, 1, 2, 3].map(newPlayer);
  const one = players[0];

  function action(name, opts) {
    const a = Object.assign({ name, keys: [], pad: null, padHold: null, touch: null, when: null, held: false, players: 'all', hint: '', group: '' }, opts);
    if (byName[name]) ACTIONS.splice(ACTIONS.indexOf(byName[name]), 1);
    ACTIONS.push(a); byName[name] = a;
    if (a.touch) makeTouch(a);
    hintsDirty = true;
    return a;
  }
  const live = (a, p) => (a.players === 'all' || p.index === 0) && (!a.when || a.when(p));

  // ---- keyboard
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    setDevice('kbm');
    for (const a of ACTIONS) if (a.keys.includes(e.code) && live(a, one)) one._queue.add(a.name);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  // ---- mouse and touch on the 3D view
  const canvas = gb.render.canvas;
  let dragging = false, lastX = 0, lastY = 0;
  const touch = { stickId: null, lookId: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const STICK_R = 56;
  const stickEl = $('stick'), knobEl = $('knob');
  const pointerLock = { want: true };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus();
    if (e.pointerType === 'mouse') {
      setDevice('kbm');
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (pointerLock.want && canvas.requestPointerLock && !document.pointerLockElement) {
        try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ }
      }
    } else {
      setDevice('touch');
      if (e.clientX < innerWidth * 0.5 && touch.stickId === null) {
        touch.stickId = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = 0; touch.y = 0;
        stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      } else if (touch.lookId === null) { touch.lookId = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY; }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    gb.emit('pointerdown', e);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas) { one.dYaw -= e.movementX * S.mouseLook; one.dPitch += e.movementY * S.mouseLook; }
      else if (dragging) { one.dYaw -= (e.clientX - lastX) * S.mouseLook; one.dPitch += (e.clientY - lastY) * S.mouseLook; lastX = e.clientX; lastY = e.clientY; }
    } else if (e.pointerId === touch.stickId) {
      let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy;
      const len = Math.hypot(dx, dy);
      if (len > STICK_R) { dx *= STICK_R / len; dy *= STICK_R / len; }
      touch.x = dx / STICK_R; touch.y = dy / STICK_R;
      knobEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === touch.lookId) {
      one.dYaw -= (e.clientX - touch.lx) * S.touchLook; one.dPitch += (e.clientY - touch.ly) * S.touchLook;
      touch.lx = e.clientX; touch.ly = e.clientY;
    }
  });
  function pointerEnd(e) {
    gb.emit('pointerup', e);
    if (e.pointerType === 'mouse') dragging = false;
    if (e.pointerId === touch.stickId) { touch.stickId = null; touch.x = touch.y = 0; knobEl.style.transform = ''; stickEl.style.left = ''; stickEl.style.top = ''; }
    if (e.pointerId === touch.lookId) touch.lookId = null;
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { one.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

  // ---- touch buttons, made from the actions that ask for one
  const touchHeld = new Set(), touchLatch = new Set();
  function makeTouch(a) {
    const t = a.touch, id = 'b-' + a.name;
    if (t.menu) {
      gb.ui.button(id, t.label, () => { if (live(a, one)) one._queue.add(a.name); }, { pin: t.pin });
      return;
    }
    let b = $(id);
    if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; $('pad').appendChild(b); }
    b.textContent = t.label; b.className = 'slot-' + (t.slot || 'extra');
    gb.ui.tap(b, () => {
      if (t.toggle) { if (touchLatch.has(a.name)) touchLatch.delete(a.name); else touchLatch.add(a.name); b.classList.toggle('on', touchLatch.has(a.name)); }
      if (live(a, one)) one._queue.add(a.name);
    });
    b.addEventListener('pointerdown', () => touchHeld.add(a.name));
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => touchHeld.delete(a.name));
  }
  const showTouch = (name, on) => { const b = $('b-' + name); if (b) b.hidden = on === false; };

  // ---- controllers
  function gamepads() { try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { return []; } }
  const padState = {};   // per controller index: { prev: [], holdStart: [], holdFired: [] }
  const dz = (v) => { const a = Math.abs(v); return a < S.deadzone ? 0 : Math.sign(v) * (a - S.deadzone) / (1 - S.deadzone); };
  const padNames = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 10: 'L stick click', 11: 'R stick click', 12: 'D-pad up', 13: 'D-pad down', 14: 'D-pad left', 15: 'D-pad right' };
  // Which controller each player has: player one takes the first one not given to another player.
  function assignPads(list) {
    const taken = new Set(players.slice(1).filter((p) => p.active && p.padIndex >= 0).map((p) => p.padIndex));
    if (one.padIndex < 0 || taken.has(one.padIndex) || !list[one.padIndex] || !list[one.padIndex].connected) {
      one.padIndex = -1;
      for (const g of list) if (g && g.connected && !taken.has(g.index)) { one.padIndex = g.index; if (g.mapping === 'standard') break; }
    }
  }
  function readPad(p, list, now) {
    const out = { mx: 0, my: 0, lx: 0, ly: 0 };
    const gp = p.padIndex >= 0 ? list[p.padIndex] : null;
    if (!gp || !gp.connected) return out;
    const st = padState[gp.index] = padState[gp.index] || { prev: [], holdStart: [], holdFired: [] };
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    out.mx = dz(gp.axes[0] || 0); out.my = -dz(gp.axes[1] || 0);
    out.lx = dz(gp.axes[2] || 0); out.ly = dz(gp.axes[3] || 0);
    for (let i = 0; i < gp.buttons.length; i++) {
      const down = b(i), was = !!st.prev[i];
      st.prev[i] = down;
      const holds = ACTIONS.filter((a) => a.padHold === i && live(a, p));
      const taps = ACTIONS.filter((a) => a.pad === i && live(a, p));
      if (down && !was) { st.holdStart[i] = now; st.holdFired[i] = false; if (!holds.length) for (const a of taps) p._queue.add(a.name); }
      if (down && holds.length && !st.holdFired[i] && now - st.holdStart[i] > S.holdTime * 1000) { st.holdFired[i] = true; for (const a of holds) p._queue.add(a.name); }
      if (!down && was && holds.length && !st.holdFired[i]) for (const a of taps) p._queue.add(a.name);
      if (down) for (const a of taps) if (a.held) p._held.add(a.name);
    }
    if (p === one && (out.mx || out.my || out.lx || out.ly || gp.buttons.some((x) => x.pressed))) setDevice('pad');
    if (gp.buttons.some((x) => x.pressed)) gb.emit('padpress', p.index);
    return out;
  }

  // ---- each frame
  gb.phase('input', () => {
    const list = gamepads(), now = performance.now();
    assignPads(list);
    for (const p of players) {
      if (!p.active) continue;
      p._held.clear();
      const pad = readPad(p, list, now);
      let mx = pad.mx, my = pad.my;
      if (p === one) {
        const k = (c) => keys.has(c) ? 1 : 0;
        mx += k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft') + touch.x;
        my += k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - touch.y;
        for (const a of ACTIONS) {
          if (!a.held && !(a.touch && a.touch.toggle)) continue;
          if ((a.keys.some((c) => keys.has(c)) || touchHeld.has(a.name) || touchLatch.has(a.name)) && live(a, p)) p._held.add(a.name);
        }
      }
      const len = Math.hypot(mx, my);
      if (len > 1) { mx /= len; my /= len; }
      p.mx = mx; p.my = my; p.lookX = pad.lx; p.lookY = pad.ly;
      p._pressed = p._queue; p._queue = new Set();
    }
    if (hintsDirty) renderHints();
  });

  // ---- device, hints and the Controls sheet
  let device = '', hintsDirty = true;
  function setDevice(d) {
    if (d === device) return;
    device = d; one.device = d;
    $('touch').hidden = d !== 'touch';
    document.body.classList.toggle('touch', d === 'touch');
    hintsDirty = true;
    gb.emit('device', d);
  }
  const keyName = (c) => c.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('ControlLeft', 'Ctrl').replace(/^Arrow/, '');
  // How to do an action on a device, e.g. 'Space', 'A', 'Hold LB', 'JUMP'; '' if it has no binding there.
  function bindingFor(a, dev) {
    if (dev === 'kbm') return a.keys.length ? a.keys.slice(0, 2).map(keyName).join(' / ') : '';
    if (dev === 'pad') return a.padHold !== null ? 'Hold ' + padNames[a.padHold] : a.pad !== null ? padNames[a.pad] : '';
    if (dev === 'touch') return a.touch ? a.touch.label : '';
    return '';
  }
  const MOVE = { kbm: ['WASD', 'move'], pad: ['L stick', 'move'], touch: ['Thumbs', 'move and look'] };
  function renderHints() {
    hintsDirty = false;
    const dev = device || 'kbm';
    const list = [MOVE[dev]].concat(ACTIONS.filter((a) => a.hint && (!a.when || a.when(one)) && bindingFor(a, dev)).slice(0, 12).map((a) => [bindingFor(a, dev), a.hint]));
    gb.ui.hints(list.map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · '));
  }
  const controls = gb.ui.sheet('controlsSheet', 'Controls', (s) => {
    const rows = ACTIONS.filter((a) => a.hint).map((a) => '<tr><td>' + a.hint + '</td><td>' + (bindingFor(a, 'kbm') || '–') + '</td><td>' + (bindingFor(a, 'pad') || '–') + '</td><td>' + (bindingFor(a, 'touch') || (a.touch ? '' : '–')) + '</td></tr>');
    s.body.innerHTML = '<table><tr><th></th><th>Keyboard</th><th>Controller</th><th>Touch</th></tr><tr><td>move</td><td>WASD</td><td>L stick</td><td>left thumb</td></tr><tr><td>look</td><td>mouse</td><td>R stick</td><td>right thumb</td></tr>' + rows.join('') + '</table>';
  });
  gb.ui.button('bHelp', 'Controls', () => gb.ui.lit('bHelp', controls.toggle()));
  action('controls', { keys: ['KeyH'], pad: 8, players: 'one', hint: '', when: () => true });
  gb.phase('think', () => { if (one.pressed('controls')) gb.ui.lit('bHelp', controls.toggle()); });
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && controls.isOpen) { controls.close(); gb.ui.lit('bHelp', false); } });
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  return {
    look: S, action, actions: () => ACTIONS.map((a) => a.name), player: (i) => players[i || 0], players, one, gamepads, pointerLock,
    get device() { return device; }, setDevice, showTouch, refreshHints: () => { hintsDirty = true; }, bindingFor: (n, dev) => byName[n] ? bindingFor(byName[n], dev || device) : '',
    join: (i, padIndex) => { const p = players[i]; p.active = true; if (padIndex !== undefined) p.padIndex = padIndex; return p; },
    leave: (i) => { if (i > 0) { players[i].active = false; players[i].padIndex = -1; } },
    kit: { bind: (name, opts) => action(name, opts), pressed: (name, i) => players[i || 0].pressed(name), held: (name, i) => players[i || 0].held(name) }
  };
});

// ===== core/camera  (src/core/camera.js)
GB.layer = 'core';
/* CAMERA: a third-person orbit camera. It follows a focus and pulls in when level pieces are in the way.
   What it looks at comes from focus providers, so the camera never names a character, a mount or a pose:

     gb.camera.focus('hero', () => ({ x, y, z, dist?, follow?, behind? }), priority)

   The provider with the highest priority that returns something wins this frame. `behind` (a yaw) swings the
   camera round behind something flying when the player is not steering the camera. Player one's look input steers it. */
GB.module('camera', { needs: ['render', 'level', 'input'] }, (gb, me) => {
  const { camera, scene, sky } = gb.render;
  const S = me.settings({ dist: { value: 4.6, min: 2, max: 12, step: 0.1, unit: ' m', label: 'Camera distance' } });
  const cam = { yaw: Math.PI, pitch: 0.32, dist: S.dist, target: new T.Vector3(0, 1.2, 0), idle: 0, shake: 0, inside: false, minDist: 2, maxDist: 20 };
  const FOCUS = [];
  function focus(name, fn, priority) {
    const i = FOCUS.findIndex((f) => f.name === name); if (i >= 0) FOCUS.splice(i, 1);
    FOCUS.push({ name, fn, priority: priority || 0 }); FOCUS.sort((a, b) => b.priority - a.priority);
  }
  const ray = new T.Raycaster();
  const camDir = new T.Vector3(), camMeshes = { n: -1, list: [] };
  const fogWater = new T.Fog(0x235f78, 0.5, 22), waterColor = new T.Color(0x235f78);

  gb.phase('camera', (dt) => {
    const p = gb.input.one;
    let f = null;
    for (const F of FOCUS) { f = F.fn(); if (f) break; }
    f = f || { x: 0, y: 1.2, z: 0 };
    const steering = p.dYaw || p.dPitch || p.lookX || p.lookY;
    cam.idle = steering ? 0 : cam.idle + dt;
    if (f.behind !== undefined && cam.idle > 0.8) {
      const d = Math.atan2(Math.sin(f.behind + Math.PI - cam.yaw), Math.cos(f.behind + Math.PI - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-1.6 * dt));
      if (f.pitch !== undefined) cam.pitch = damp(cam.pitch, f.pitch, 1, dt);
    }
    cam.yaw += p.dYaw - p.lookX * gb.input.look.padLook * dt;
    cam.pitch = clamp(cam.pitch + p.dPitch + p.lookY * gb.input.look.padLook * 0.7 * dt, -0.45, 1.4);
    p.dYaw = p.dPitch = 0;
    cam.dist = clamp(cam.dist + p.zoom * 0.6, cam.minDist, cam.maxDist); p.zoom = 0;
    const follow = f.follow || 14;
    cam.target.set(damp(cam.target.x, f.x, follow, dt), damp(cam.target.y, f.y, f.followY || 10, dt), damp(cam.target.z, f.z, follow, dt));
    const cp = Math.cos(cam.pitch);
    camDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);
    // Pull in when level pieces are in the way (the floor is tested as a plane, not its thousands of triangles).
    let d = f.dist !== undefined ? f.dist : cam.inside ? Math.min(cam.dist, 4.2) : cam.dist;
    const L = gb.level;
    ray.set(cam.target, camDir); ray.far = d + 0.3;
    if (camMeshes.n !== L.levelMeshes.length) { camMeshes.list = L.levelMeshes.filter((m) => !m.userData.floor); camMeshes.n = L.levelMeshes.length; }
    if (camDir.y < -0.01 && !L.inWater(cam.target.x, cam.target.z) && !L.inPit(cam.target.x, cam.target.z)) d = Math.min(d, Math.max(0.5, cam.target.y / -camDir.y - 0.3));
    const hit = ray.intersectObjects(camMeshes.list, false).find((q) => !q.object.userData.cut && q.object.visible);
    if (hit) d = Math.min(d, Math.max(0.5, hit.distance - 0.3));
    camera.position.copy(cam.target).addScaledVector(camDir, d);
    camera.lookAt(cam.target);
    if (cam.shake > 0.005) {
      camera.position.x += (Math.random() - 0.5) * cam.shake; camera.position.y += (Math.random() - 0.5) * cam.shake;
      cam.shake *= Math.exp(-6 * dt);
    }
    gb.render.sunAt(f.x, f.y, f.z);
    const under = camera.position.y < L.WATER_Y && L.inWater(camera.position.x, camera.position.z);
    scene.fog = under ? fogWater : sky.fog;
    scene.background = under ? waterColor : sky.air;
  });
  // The direction the camera faces on the ground, for moving relative to it.
  const forward = () => ({ x: -Math.sin(cam.yaw), z: -Math.cos(cam.yaw) });
  return { cam, focus, forward, shake: (k) => { cam.shake = Math.max(cam.shake, k); },
    kit: { camera: cam, cameraFocus: (name, fn, priority) => focus(name, fn, priority) } };
});

// ===== core/tune  (src/core/tune.js)
GB.layer = 'core';
/* TUNE: the live settings panel, built from what every running module describes (me.settings). Changes are kept on
   this device for this game, and go into the game file when it is saved (kit.exportGame). The frame-rate line too. */
GB.module('tune', { needs: ['ui', 'input'] }, (gb) => {
  const KEY = 'greybox2-tune:' + (gb.config.title || 'greybox');
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { /* storage blocked */ }
  gb.on('started', () => {   // every module has described its settings by now
    for (const [mod, vals] of Object.entries(stored)) for (const [k, v] of Object.entries(vals)) if (gb.settings[mod] && k in gb.settings[mod].schema) gb.settings[mod].values[k] = v;
  });
  const save = () => {
    const out = {};
    for (const [mod, s] of Object.entries(gb.settings)) for (const [k, v] of Object.entries(s.values)) if (v !== s.schema[k].value) (out[mod] = out[mod] || {})[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (err) { /* storage blocked */ }
  };
  const fmt = (d, v) => typeof v === 'number' ? (+v).toFixed(d.step && d.step < 1 ? (d.step < 0.01 ? 4 : d.step < 0.1 ? 2 : 1) : 0) + (d.unit || '') : String(v);
  const title = (m) => m.charAt(0).toUpperCase() + m.slice(1);
  const sheet = gb.ui.sheet('tuneSheet', 'Tune', (s) => {
    let html = '<p><button type="button" data-reset>Reset all</button></p>';
    for (const [mod, st] of Object.entries(gb.settings)) {
      const rows = Object.entries(st.schema).filter(([, d]) => d.min !== undefined);
      if (!rows.length) continue;
      html += '<h2>' + title(mod) + '</h2>';
      for (const [k, d] of rows) html += '<label class="tslider"><span>' + (d.label || k) + '</span><input type="range" min="' + d.min + '" max="' + d.max + '" step="' + (d.step || 0.01) + '" data-m="' + mod + '" data-k="' + k + '" value="' + st.values[k] + '"><output>' + fmt(d, st.values[k]) + '</output></label>';
    }
    s.body.innerHTML = html;
  });
  sheet.body.addEventListener('input', (e) => {
    const r = e.target; if (!r.dataset.k) return;
    const st = gb.settings[r.dataset.m]; st.values[r.dataset.k] = +r.value;
    r.nextElementSibling.textContent = fmt(st.schema[r.dataset.k], +r.value);
    gb.emit('setting', r.dataset.m, r.dataset.k, +r.value); save();
  });
  sheet.body.addEventListener('click', (e) => {
    if (!e.target.hasAttribute('data-reset')) return;
    for (const st of Object.values(gb.settings)) for (const [k, d] of Object.entries(st.schema)) st.values[k] = d.value;
    save(); sheet.open(); gb.ui.toast('Tuning reset');
  });
  gb.ui.button('bTune', 'Tune', () => gb.ui.lit('bTune', sheet.toggle()));

  // Frames per second, once a second.
  let n = 0, acc = 0;
  const fps = { now: 60 };
  gb.phase('ui', (dt) => {
    n++; acc += dt;
    if (acc >= 1) { fps.now = Math.round(n / acc); n = 0; acc = 0; gb.ui.stats(fps.now + ' fps'); }
  });
  return { sheet, fps, save };
});

  /* ================================================================ BOOT
     Reads the game file, starts the modules it asks for in dependency order, places what the game file holds,
     then runs the loop in phases. Everything a module shares is on gb; everything a game uses is on greybox.kit. */
  const FORMAT = 1;   // the game file format this engine writes; older files are upgraded on load (UPGRADES)
  const ENGINE = '2.0.0-dev';
  const PHASES = ['input', 'think', 'move', 'physics', 'react', 'pose', 'camera', 'render', 'ui'];

  // Game file upgrades: UPGRADES[n] turns a format-n file into format n+1. Add one whenever the format changes,
  // so a game made with an older engine opens in a newer one.
  const UPGRADES = {
    0: (g) => {   // format 0: a greybox v1 config (window.GREYBOX_CONFIG)
      const out = { format: 1, title: g.title, hero: g.hero, modules: Object.assign({}, g.modules), settings: {}, things: [], missions: [], triggers: [] };
      if (g.tune) out.settings.legacyTune = g.tune;
      for (const k of ['forms', 'items', 'assets', 'quality', 'sounds', 'players']) if (g[k] !== undefined) out[k] = g[k];
      return out;
    }
  };
  function upgrade(doc) {
    let g = doc || {};
    if (g.format === undefined) g = Object.assign({ format: Object.keys(g).length ? 0 : FORMAT }, g);
    if (g.format > FORMAT) console.warn('greybox: this game file is from a newer engine (format ' + g.format + '); some of it may be ignored');
    while (g.format < FORMAT) { const up = UPGRADES[g.format]; if (!up) throw new Error('greybox: no upgrade from game file format ' + g.format); g = up(g); }
    return Object.assign({ title: 'Greybox', modules: {}, settings: {}, things: [], missions: [], triggers: [] }, g, { format: FORMAT });
  }

  const BOOT = (() => { try { return new URLSearchParams(location.search).get('boot'); } catch (err) { return null; } })();
  const game = upgrade(BOOT === 'blank' ? {} : window.GREYBOX_GAME || window.GREYBOX_CONFIG);

  // Events: gb.on('knock', fn) ... gb.emit('knock', ...). A listener that throws never stops the others.
  const EVT = {};
  const on = (name, f) => { (EVT[name] = EVT[name] || []).push(f); return f; };
  const off = (name, f) => { const l = EVT[name]; if (l && l.indexOf(f) >= 0) l.splice(l.indexOf(f), 1); };
  const emit = (name, ...a) => { for (const f of (EVT[name] || []).slice()) { try { f(...a); } catch (err) { console.error(err); } } };

  // Loop phases: gb.phase('move', (dt, t) => ...). Each frame runs every phase in PHASES order.
  const RUN = Object.fromEntries(PHASES.map((p) => [p, []]));
  const phase = (name, f) => { if (!RUN[name]) throw new Error('greybox: no phase ' + name + ' (' + PHASES.join(', ') + ')'); RUN[name].push(f); return f; };

  // Things: what a game file places. A module defines a type (gb.thing('box', { place(spec) { ... } })), and
  // gb.place({ type: 'box', ... }) builds one. Things placed from the game file, or by an editor, are recorded in the
  // game file; things a game's code places are not (the code places them again each time it runs).
  const THINGS = {}, PLACED = [];
  const thing = (type, def) => { THINGS[type] = Object.assign({ type }, def); return THINGS[type]; };
  function place(spec, opts) {
    const def = THINGS[spec && spec.type];
    if (!def) { console.warn('greybox: cannot place a ' + (spec && spec.type) + ' (no module defines it, or its module is off)'); return null; }
    const handle = def.place(spec) || {};
    const rec = { spec, handle };
    PLACED.push(rec);
    if (opts && opts.record && game.things.indexOf(spec) < 0) game.things.push(spec);
    emit('place', spec, handle);
    return handle;
  }
  function unplace(specOrHandle) {
    const i = PLACED.findIndex((r) => r.spec === specOrHandle || r.handle === specOrHandle);
    if (i < 0) return false;
    const r = PLACED.splice(i, 1)[0], def = THINGS[r.spec.type];
    if (def.remove) def.remove(r.handle, r.spec);
    const j = game.things.indexOf(r.spec);
    if (j >= 0) game.things.splice(j, 1);
    emit('unplace', r.spec);
    return true;
  }

  // Settings each module describes: me.settings({ jog: { value: 4, min: 2, max: 6, step: 0.1, unit: 'm/s', label: 'Jog speed' } })
  // returns the live values, starting from the game file's settings[module]. The Tune panel and the app are built from SETTINGS.
  const SETTINGS = {};
  function moduleSettings(mod, schema) {
    const s = SETTINGS[mod] = SETTINGS[mod] || { schema: {}, values: {} };
    const given = (game.settings && game.settings[mod]) || {};
    for (const [k, d] of Object.entries(schema)) {
      const def = typeof d === 'object' && d !== null && 'value' in d ? d : { value: d };
      s.schema[k] = def;
      s.values[k] = given[k] !== undefined ? given[k] : def.value;
    }
    return s.values;
  }

  // Which modules run: core and body always; kits unless the game switches them off; content packs only when asked.
  const DEFS = {};
  for (const d of GB.defs) DEFS[d.name] = d;
  const wanted = (d) => d.layer === 'core' || d.layer === 'body' ? true
    : game.modules[d.name] !== undefined ? !!game.modules[d.name] : d.on !== undefined ? d.on : d.layer === 'kits';
  const ON = {};
  for (const d of GB.defs) {   // GB.defs is in dependency order already (build.py), so needs are decided first
    ON[d.name] = wanted(d) && d.needs.every((n) => ON[n]);
    if (wanted(d) && !ON[d.name]) console.info('greybox: ' + d.name + ' is off because it needs ' + d.needs.filter((n) => !ON[n]).join(', '));
  }

  const TIME = { t: 0, frame: 0 };
  const HOLDS = new Set();   // reasons the loop is paused (gb.hold('import', true))
  const gb = {
    config: game, game, modules: ON, on, off, emit, phase, thing, place, unplace, time: TIME, layer: (n) => DEFS[n] && DEFS[n].layer,
    hold: (why, v) => { if (v === false) HOLDS.delete(why); else HOLDS.add(why); return HOLDS.size > 0; },
    settings: SETTINGS, booted: BOOT, engine: ENGINE
  };
  const KIT = {};   // greybox.kit: each module's `kit` export, merged
  for (const d of GB.defs) {
    if (!ON[d.name]) { gb[d.name] = null; continue; }
    const me = { name: d.name, settings: (schema) => moduleSettings(d.name, schema) };
    let out;
    try { out = d.factory(gb, me) || {}; }
    catch (err) { console.error('greybox: module ' + d.name + ' failed to start', err); throw err; }
    gb[d.name] = out;
    if (out.kit) for (const [k, v] of Object.entries(out.kit)) {
      if (k in KIT) console.warn('greybox: kit.' + k + ' is given by two modules; ' + d.name + ' wins');
      Object.defineProperty(KIT, k, Object.getOwnPropertyDescriptor(out.kit, k));
    }
  }
  emit('started');

  // Build the game file's world and things (recorded already, so not recorded again).
  for (const spec of game.things.slice()) { try { place(spec); } catch (err) { console.error('greybox: could not place', spec, err); } }
  emit('placed');

  // The loop. One bad frame never stops the game: the error is reported and the loop carries on.
  const TEST = { hold: false, stepping: false, dt: 1 / 60, render: false };
  let last = performance.now(), frameErrors = 0;
  function frameBody(now) {
    if (TEST.hold && !TEST.stepping) return;
    if (HOLDS.size && !TEST.stepping) { last = now; return; }
    const dt = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);
    last = now;
    TIME.t += dt; TIME.frame++;
    const draw = !TEST.stepping || TEST.render;
    for (const p of PHASES) {
      if (p === 'render' && !draw) continue;
      for (const f of RUN[p]) f(dt, TIME.t);
    }
  }
  function frame(now) {
    try { frameBody(now); }
    catch (err) {
      if (frameErrors++ < 5) setTimeout(() => { throw err; });
      if (TEST.stepping) throw err;
    }
    if (!TEST.stepping) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Test mode: hold the real-time loop, then step frames at a fixed 60 fps, drawing only when asked.
  const test = {
    hold: (v) => { TEST.hold = v !== false; },
    step: (n, opts) => {
      TEST.stepping = true; TEST.render = !!(opts && opts.render);
      try { for (let i = 0; i < (n || 1); i++) frameBody(performance.now()); }
      finally { TEST.stepping = false; TEST.render = false; }
    },
    seconds: (s, opts) => test.step(Math.round(s / TEST.dt), opts)
  };

  // The game file as it is now (things placed from it or by an editor, settings changed in Tune), ready to save.
  function exportGame() {
    const out = JSON.parse(JSON.stringify(game));
    out.format = FORMAT; out.engine = ENGINE;
    out.settings = Object.assign({}, out.settings);
    for (const [mod, s] of Object.entries(SETTINGS)) {
      const changed = Object.fromEntries(Object.entries(s.values).filter(([k, v]) => v !== s.schema[k].value));
      if (Object.keys(changed).length) out.settings[mod] = Object.assign({}, out.settings[mod], changed); else delete out.settings[mod];
    }
    return out;
  }
  KIT.on = on; KIT.off = off;
  KIT.place = (spec) => place(spec, { record: true });
  KIT.unplace = unplace;
  KIT.exportGame = exportGame;
  KIT.gameFile = () => 'window.GREYBOX_GAME = ' + JSON.stringify(exportGame(), null, 1) + ';\n';
  KIT.thingTypes = () => Object.keys(THINGS);
  KIT.settings = () => JSON.parse(JSON.stringify(SETTINGS));
  KIT.set = (mod, key, v) => { const s = SETTINGS[mod]; if (!s || !(key in s.schema)) return false; s.values[key] = v; emit('setting', mod, key, v); return true; };
  KIT.modules = ON;
  KIT.config = game;

  window.greybox = { kit: KIT, gb, test, engine: ENGINE, format: FORMAT, booted: BOOT, upgrade };
})();
