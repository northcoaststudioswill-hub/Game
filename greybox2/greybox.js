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
  // Raycasts (picking, the camera's wall check, ground probes) see every layer: the batcher moves the meshes it draws
  // for them onto a layer the camera skips, and they must still be found.
  for (const fn of ['intersectObject', 'intersectObjects']) {
    const orig = T.Raycaster.prototype[fn];
    T.Raycaster.prototype[fn] = function (...a) { this.layers.enableAll(); return orig.apply(this, a); };
  }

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
  const BEFORE = [];   // run just before each draw (the batcher): gb.render.beforeDraw(fn(dt))
  gb.phase('render', (dt) => {
    for (const f of BEFORE) f(dt);
    renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
  });
  // Anything a game no longer needs: geometry and materials it alone used are freed.
  function dispose(obj) {
    obj.removeFromParent();
    obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  }
  return { canvas, renderer, scene, camera, sun, hemi, sky, sunAt, stats, dispose, SKY, beforeDraw: (f) => BEFORE.push(f),
    kit: { THREE: T, scene, camera3d: camera, renderStats: () => Object.assign({}, stats) } };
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
  // opts.side: docked down the right side instead of over the middle, so the game stays in view (builders).
  // opts.top: a short strip across the top, so the stick, the pad and the middle of the screen stay free (the editor).
  function sheet(id, title, onOpen, opts) {
    const el = document.createElement('div');
    el.className = 'sheet' + (opts && opts.side ? ' side' : '') + (opts && opts.top ? ' top' : ''); el.id = id; el.hidden = true;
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

// ===== core/batch  (src/core/batch.js)
GB.layer = 'core';
/* BATCH: the same picture in far fewer draw calls, and the quality setting (from greybox v22's 33-batch.js).
   Just before each draw:
     - meshes that share a geometry and a material (every joint ball and bone of every skeleton, lamp posts, car
       wheels) are drawn as one instanced batch per pair;
     - meshes that have not moved for a second, near the top of the scene (level blocks, buildings, street pieces) are
       merged into one mesh per material per 48 m cell. One that later moves, changes material or hides leaves its
       cell for good and the cell is rebuilt.
   The original meshes stay where they were, on a layer the camera does not draw, so game code, raycasts, picking,
   swapping and hiding all keep working on them. Transparent, skinned and multi-material meshes are drawn as usual.
   A mesh can opt out with userData.noBatch, or count as moving with userData.dynamic. "batching": false in the game
   file turns it off. Quality (the Quality button, or "quality" in the game file): auto, high, medium, low. Only
   shadows change: their map size, softness and reach. Auto picks from the device and steps down if the frame rate
   stays under 50. */
GB.module('batch', { needs: ['render', 'ui'] }, (gb) => {
  const { scene, renderer, sun } = gb.render;
  const BATCH = { on: gb.config.batching !== false, groups: new Map(), cells: new Map(), root: new T.Group(), frame: 0, calls: 0 };
  BATCH.root.name = 'batches';
  scene.add(BATCH.root);
  const HIDDEN_LAYER = 1;
  // (raycasts see every layer: runtime/prelude.js), so picking and the camera's wall check still find the originals
  const STILL_TIME = 1, CELL = 48;   // still for a second: merge it
  function batchable(o) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.noBatch || o.parent === BATCH.root) return false;
    const m = o.material;
    if (!m || Array.isArray(m) || m.transparent || m.visible === false || o.morphTargetInfluences) return false;
    const g = o.geometry;
    if (!g || !g.attributes.position) return false;   // face groups only matter with a material array
    return true;
  }
  const keyOf = (o) => o.geometry.id + '|' + o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
  function depthOf(o) { let d = 0; for (let p = o.parent; p && p !== scene; p = p.parent) d++; return d; }
  // ---- instanced groups
  function groupFor(o, key) {
    let G = BATCH.groups.get(key);
    if (!G) { G = { key, geo: o.geometry, mat: o.material, cast: o.castShadow, recv: o.receiveShadow, mesh: null, cap: 0, n: 0 }; BATCH.groups.set(key, G); }
    return G;
  }
  function ensureCap(G, n) {
    if (G.mesh && G.cap >= n) return;
    if (G.mesh) { BATCH.root.remove(G.mesh); G.mesh.dispose(); }
    G.cap = Math.max(16, Math.ceil(n * 1.5));
    G.mesh = new T.InstancedMesh(G.geo, G.mat, G.cap);
    G.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    G.mesh.frustumCulled = false; G.mesh.castShadow = G.cast; G.mesh.receiveShadow = G.recv;
    BATCH.root.add(G.mesh);
  }
  // ---- static cells
  const attrSig = (g) => Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize).join(',') + (g.index ? 'i' : 'n');
  function cellFor(o, key) {
    const e = o.matrixWorld.elements, ck = key + '|' + attrSig(o.geometry) + '|' + Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL);
    let C = BATCH.cells.get(ck);
    if (!C) { C = { key: ck, mat: o.material, cast: o.castShadow, recv: o.receiveShadow, members: new Set(), mesh: null, dirty: true }; BATCH.cells.set(ck, C); }
    return C;
  }
  const nMt = new T.Matrix3(), vBt = new T.Vector3();
  const GET = [T.BufferAttribute.prototype.getX, T.BufferAttribute.prototype.getY, T.BufferAttribute.prototype.getZ, T.BufferAttribute.prototype.getW];
  function buildCell(C) {
    if (C.mesh) { BATCH.root.remove(C.mesh); C.mesh.geometry.dispose(); C.mesh = null; }
    C.dirty = false;
    if (!C.members.size) return;
    const list = [...C.members], first = list[0].geometry, names = Object.keys(first.attributes);
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const out = {};
    for (const n of names) out[n] = new Float32Array(nv * first.attributes[n].itemSize);
    const index = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const o of list) {
      const g = o.geometry, cnt = g.attributes.position.count;
      nMt.getNormalMatrix(o.matrixWorld);
      for (const n of names) {
        const a = g.attributes[n], s = a.itemSize, dst = out[n];
        for (let i = 0; i < cnt; i++) {
          if (n === 'position') { vBt.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); dst[(vo + i) * 3] = vBt.x; dst[(vo + i) * 3 + 1] = vBt.y; dst[(vo + i) * 3 + 2] = vBt.z; }
          else if (n === 'normal') { vBt.fromBufferAttribute(a, i).applyMatrix3(nMt).normalize(); dst[(vo + i) * 3] = vBt.x; dst[(vo + i) * 3 + 1] = vBt.y; dst[(vo + i) * 3 + 2] = vBt.z; }
          else for (let k = 0; k < s; k++) dst[(vo + i) * s + k] = GET[k].call(a, i);
        }
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) index[io++] = g.index.getX(i) + vo;
      else for (let i = 0; i < cnt; i++) index[io++] = vo + i;
      vo += cnt;
    }
    const geo = new T.BufferGeometry();
    for (const n of names) geo.setAttribute(n, new T.BufferAttribute(out[n], first.attributes[n].itemSize));
    geo.setIndex(new T.BufferAttribute(index, 1));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    C.mesh = new T.Mesh(geo, C.mat);
    C.mesh.castShadow = C.cast; C.mesh.receiveShadow = C.recv; C.mesh.matrixAutoUpdate = false;
    BATCH.root.add(C.mesh);
  }
  // A mesh's record: how long it has been still, and where it is drawn from.
  function rec(o) {
    let r = o.userData._b;
    if (!r) { r = o.userData._b = { m: new Float64Array(16), still: 0, cell: null, dyn: depthOf(o) > 3 || !!(o.userData.dynamic || (o.parent && o.parent.userData.dynamic)), geo: 0, mat: 0, ver: -1, seen: 0, key: '' }; r.m.set(o.matrixWorld.elements); }
    return r;
  }
  function sameMatrix(r, o) { const a = r.m, b = o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return false; return true; }
  function leaveCell(o, r) { if (r.cell) { r.cell.members.delete(o); r.cell.dirty = true; r.cell = null; } r.dyn = true; }
  const seenList = [];
  function batchFrame(dt) {
    if (!BATCH.on) return;
    BATCH.frame++;
    for (const c of scene.children) c.matrixWorldAutoUpdate = c.visible;   // hidden forms, parked creatures: skipped (code that asks for a world position still gets a fresh one)
    scene.updateMatrixWorld();
    scene.matrixWorldAutoUpdate = false;   // done once here, not again in render
    for (const G of BATCH.groups.values()) G.n = 0;
    seenList.length = 0;
    const f = BATCH.frame;
    scene.traverseVisible((o) => {
      if (o === BATCH.root) return;
      if (!batchable(o)) { if (o.userData._b) { leaveCell(o, o.userData._b); o.layers.set(0); o.userData._b = null; } return; }
      if (o.parent === BATCH.root) return;
      const r = rec(o);
      r.seen = f;
      if (o.layers.mask !== 1 << HIDDEN_LAYER) o.layers.set(HIDDEN_LAYER);
      const moved = !sameMatrix(r, o), changed = r.geo !== o.geometry.id || r.mat !== o.material.id || r.ver !== o.geometry.attributes.position.version;
      if (moved) r.m.set(o.matrixWorld.elements);
      if (r.cell) { if (moved || changed) leaveCell(o, r); else return; }   // drawn by its cell
      if (changed || !r.key) r.key = keyOf(o);
      r.geo = o.geometry.id; r.mat = o.material.id; r.ver = o.geometry.attributes.position.version;
      r.still = moved || changed ? 0 : r.still + (dt || 0.016);
      if (!r.dyn && r.still >= STILL_TIME) { const C = cellFor(o, o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0)); C.members.add(o); C.dirty = true; r.cell = C; return; }
      seenList.push(o);
    });
    // anything in a cell that was not seen (hidden itself or by a parent) leaves it
    for (const C of BATCH.cells.values()) for (const o of C.members) if (o.userData._b.seen !== f) leaveCell(o, o.userData._b);
    for (const o of seenList) { const G = groupFor(o, o.userData._b.key); G.n++; }
    for (const G of BATCH.groups.values()) { if (G.n) ensureCap(G, G.n); G.i = 0; }
    for (const o of seenList) { const G = BATCH.groups.get(o.userData._b.key); G.mesh.instanceMatrix.array.set(o.matrixWorld.elements, 16 * G.i++); }
    for (const [k, G] of BATCH.groups) {
      if (!G.mesh) continue;
      G.mesh.count = G.n; G.mesh.visible = G.n > 0;
      if (G.n) G.mesh.instanceMatrix.needsUpdate = true;
      else if (BATCH.frame % 600 === 0) { BATCH.root.remove(G.mesh); G.mesh.dispose(); BATCH.groups.delete(k); }   // long unused
    }
    for (const C of BATCH.cells.values()) if (C.dirty) buildCell(C);
    for (const C of BATCH.cells.values()) C.mesh && C.mesh.updateMatrixWorld();
  }
  function batchStats() {
    let inst = 0, cells = 0, merged = 0;
    for (const G of BATCH.groups.values()) if (G.n) { inst++; }
    for (const C of BATCH.cells.values()) if (C.mesh) { cells++; merged += C.members.size; }
    return { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, instancedBatches: inst, staticCells: cells, mergedMeshes: merged };
  }

  // ---- quality: shadows only
  const QUALITY = {
    high: { map: 2048, type: T.PCFSoftShadowMap, reach: 1 },
    medium: { map: 1024, type: T.PCFShadowMap, reach: 0.8 },
    low: { map: 512, type: T.PCFShadowMap, reach: 0.6 }
  };
  const QL = { want: 'auto', tier: 'high', fps: 60, slowT: 0, steppedT: 0, baseCam: null };
  try { QL.want = localStorage.getItem('greybox-quality') || gb.config.quality || 'auto'; } catch (err) { QL.want = gb.config.quality || 'auto'; }
  function autoTier() {
    const phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    if (phone) return cores >= 8 && mem >= 6 ? 'medium' : 'low';
    return cores >= 4 ? 'high' : 'medium';
  }
  function applyQuality(tier) {
    const q = QUALITY[tier];
    QL.tier = tier;
    const sc = sun.shadow.camera;
    if (!QL.baseCam) QL.baseCam = { l: sc.left, r: sc.right, t: sc.top, b: sc.bottom, far: sc.far };
    sc.left = QL.baseCam.l * q.reach; sc.right = QL.baseCam.r * q.reach; sc.top = QL.baseCam.t * q.reach; sc.bottom = QL.baseCam.b * q.reach;
    sc.updateProjectionMatrix();
    if (sun.shadow.mapSize.x !== q.map) { sun.shadow.mapSize.set(q.map, q.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    renderer.shadowMap.type = q.type; renderer.shadowMap.needsUpdate = true;
    if ($('bQuality')) $('bQuality').textContent = 'Quality: ' + (QL.want === 'auto' ? 'auto (' + tier + ')' : tier);
  }
  function setQuality(want) {
    QL.want = want;
    try { localStorage.setItem('greybox-quality', want); } catch (err) { /* storage blocked */ }
    QL.slowT = 0;
    applyQuality(want === 'auto' ? autoTier() : want);
  }
  function qualityTick(dt) {   // auto: a lower tier after 4 s under 50 fps
    if (dt <= 0) return;
    QL.fps = lerp(QL.fps, 1 / dt, 0.05);
    if (QL.want !== 'auto' || document.hidden) return;
    QL.steppedT += dt;
    QL.slowT = QL.fps < 50 ? QL.slowT + dt : 0;
    if (QL.slowT > 4 && QL.steppedT > 6 && QL.tier !== 'low') {
      applyQuality(QL.tier === 'high' ? 'medium' : 'low');
      QL.slowT = 0; QL.steppedT = 0;
    }
  }
  gb.ui.button('bQuality', 'Quality', () => { const order = ['auto', 'high', 'medium', 'low']; setQuality(order[(order.indexOf(QL.want) + 1) % order.length]); gb.ui.toast('Quality: ' + QL.want + (QL.want === 'auto' ? ' (' + QL.tier + ')' : '') + ' (shadows)'); });
  setQuality(QL.want);
  gb.render.beforeDraw((dt) => { qualityTick(dt); batchFrame(dt); });
  return { BATCH, batchStats, setQuality, quality: QL,
    kit: { batchStats, setQuality: (q) => setQuality(q), quality: () => ({ want: QL.want, tier: QL.tier, fps: Math.round(QL.fps) }), batching: (on) => { if (on !== undefined) { BATCH.on = !!on; if (!BATCH.on) { scene.matrixWorldAutoUpdate = true; scene.traverse((o) => { if (o.userData._b) { o.layers.set(0); o.userData._b = null; } }); for (const C of BATCH.cells.values()) { if (C.mesh) BATCH.root.remove(C.mesh); } BATCH.cells.clear(); for (const G of BATCH.groups.values()) if (G.mesh) G.mesh.visible = false; } } return BATCH.on; } } };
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
    solids, levelMeshes, room, inRoomX, inRoomZ, setRoom, WATER_Y, POOLS, PITS, inPit, inWater, flags, mat, colors: C, build,
    withSurface: (surface, fn) => { const was = build.surface; build.surface = surface; try { return fn(); } finally { build.surface = was; } },
    addMesh, topAt, box, climbBox, ramp, removePiece, pool, removePool, pit, mover, shuttle, MOVERS, moverUnder, groundAt, lineClear, probeDown,
    rebuildFloor: () => { floorDirty = true; },
    kit: {
      solids, box: (x, y, z, w, h, d, col, climb) => box(x, y, z, w, h, d, col, climb), climbBox, ramp: (x, y, z, w, h, run, dir, col) => ramp(x, y, z, w, h, run, dir, col),
      mover: (w, h, d, col, path) => mover(w, h, d, color(col), Array.isArray(path) ? shuttle(path[0], path[1], path[2], path[3]) : path),
      pool: (x0, z0, x1, z1, depth) => pool(x0, z0, x1, z1, depth), room: () => Object.assign({}, room)
    }
  };
});

// ===== core/input  (src/core/input.js)
GB.layer = 'core';
/* INPUT: keyboard + mouse, controllers (up to 4 players) and touch, feeding named actions.
   A module binds its own controls; nothing here knows what a dog or a jump is:

     gb.input.action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, hint: 'jump', held: true })
     gb.input.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: () => canTransform() })

   keys     keyboard codes             pad      controller button (fires on press; on release if the same button
   priority on a button several actions share, the most important live one wins (padWhen: live on the controller only when)
   padHold  button held ~0.5 s                  also has a padHold action)
   touch    { label, slot }: a round button on the touch pad (slot jump | sprint | crouch | roll | extra | extra2),
            or { label, menu: true, pin } a button in the menu; { toggle: true } latches (sprint)
   when     () => bool: the binding only counts while true (one button can mean different things)
   mouse    a mouse button (0 left, 2 right); with mouseLocked: true only while the pointer is locked (so a drag to look
            is not a click)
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
    const a = Object.assign({ name, keys: [], pad: null, padHold: null, mouse: null, mouseLocked: false, touch: null, when: null, padWhen: null, priority: 0, held: false, players: 'all', hint: '', group: '' }, opts);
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
  const mouseDown = new Set();
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus();
    if (e.pointerType === 'mouse') {
      mouseDown.add(e.button);
      for (const a of ACTIONS) if (a.mouse === e.button && (!a.mouseLocked || document.pointerLockElement === canvas) && live(a, one)) one._queue.add(a.name);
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
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mouseDown.delete(e.button); });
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
    if (one.padIndex === -2) return;   // player one gave her controller to another player and stays on the keyboard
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
      let taps = ACTIONS.filter((a) => a.pad === i && live(a, p) && (!a.padWhen || a.padWhen(p)));
      if (taps.length > 1) { const top = Math.max(...taps.map((a) => a.priority || 0)); taps = taps.filter((a) => (a.priority || 0) === top); }   // a shared button: the most important live action wins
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
    const list = gamepads(), now = gb.time.t * 1000;   // game time, so holds work the same when stepped or paused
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
          if ((a.keys.some((c) => keys.has(c)) || touchHeld.has(a.name) || touchLatch.has(a.name) || (a.mouse !== null && mouseDown.has(a.mouse))) && live(a, p)) p._held.add(a.name);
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
  const keyName = (c) => c.replace(/^Key|^Digit/, '').replace(/^Shift(Left|Right)$/, 'Shift').replace(/^Control(Left|Right)$/, 'Ctrl').replace(/^Arrow/, '');
  // How to do an action on a device, e.g. 'Space', 'A', 'Hold LB', 'JUMP'; '' if it has no binding there.
  function bindingFor(a, dev) {
    if (dev === 'kbm') return [...new Set(a.keys.map(keyName).concat(a.mouse === 0 ? ['click'] : a.mouse === 2 ? ['right mouse'] : []))].slice(0, 2).join(' / ');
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
    kit: { bind: (name, opts) => action(name, opts), pressed: (name, i) => players[i || 0].pressed(name), actionHeld: (name, i) => players[i || 0].held(name) }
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

// ===== core/sound  (src/core/sound.js)
GB.layer = 'core';
/* SOUND: synthesised with Web Audio, so the engine ships no files; a game can swap any sound for its own recordings
   (kit.sound, or `sounds` in the game file). Sounds with a position come from where they happen: louder near, panned,
   muffled behind walls and between indoors and out (gb.sound.SFX.inside is the room the camera is in, set by the
   interiors kit). Footsteps, landings and impacts change with the surface and with the weight of whatever makes them.
   It starts after the first key, click, tap or controller button. M mutes. */
GB.module('sound', { needs: ['render', 'level', 'ui', 'input'] }, (gb) => {
  const { camera } = gb.render;
  const SFX = { ctx: null, master: null, noise: null, on: true, bus: null, files: {}, pending: [], volume: 0.6, hrtf: false, inside: null };
  try { SFX.on = localStorage.getItem('greybox-sound') !== 'off'; } catch (err) { /* storage blocked */ }
  function audioUnlock() {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        SFX.ctx = new AC();
        SFX.master = SFX.ctx.createGain(); SFX.master.gain.value = SFX.volume; SFX.master.connect(SFX.ctx.destination);
        const n = SFX.ctx.createBuffer(1, SFX.ctx.sampleRate, SFX.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        SFX.noise = n;
        for (const f of SFX.pending.splice(0)) f();   // sound files that arrived before audio could start
      } catch (err) { SFX.ctx = null; return; }
    }
    if (SFX.ctx.state === 'suspended') SFX.ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', audioUnlock, true);
  window.addEventListener('keydown', audioUnlock, true);
  function envelope(g, t0, dur, vol) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    o.connect(g); g.connect(SFX.bus || SFX.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function hiss(dur, vol, filter, f0, f1, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = SFX.noise; src.loop = true;
    f.type = filter; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    src.connect(f); f.connect(g); g.connect(SFX.bus || SFX.master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
  }
  // Where a sound comes from: a panner (and a muffling filter when a wall or the building's shell is in the way).
  const sndV = new T.Vector3();
  function spatial(pos) {
    if (!SFX.ctx) return false;   // audio not started yet (no key, click or tap so far)
    if (!pos) return null;
    const c = SFX.ctx, lp = camera.position, d = sndV.set(pos.x, pos.y, pos.z).distanceTo(lp);
    if (d > 90) return false;   // too far to hear
    const pan = c.createPanner();
    pan.panningModel = SFX.hrtf ? 'HRTF' : 'equalpower';
    pan.distanceModel = 'inverse'; pan.refDistance = 3; pan.rolloffFactor = 1.1; pan.maxDistance = 90;
    if (pan.positionX) { pan.positionX.value = pos.x; pan.positionY.value = pos.y; pan.positionZ.value = pos.z; } else pan.setPosition(pos.x, pos.y, pos.z);
    pan.connect(SFX.master);
    const inside = SFX.inside, there = inside && pos.x > inside.x0 && pos.x < inside.x1 && pos.z > inside.z0 && pos.z < inside.z1;
    const blocked = (inside && !there) || (d > 2 && d < 45 && !gb.level.lineClear(sndV.clone().setY(pos.y + 0.3), lp));
    if (!blocked) return pan;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.5;
    const g = c.createGain(); g.gain.value = 0.55;
    f.connect(g); g.connect(pan);
    return f;
  }
  function updateListener() {   // the ears are the camera's
    if (!SFX.ctx) return;
    const L = SFX.ctx.listener, p = camera.position, f = sndV.set(0, 0, -1).applyQuaternion(camera.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    if (L.positionX) {
      const t = SFX.ctx.currentTime;
      L.positionX.setValueAtTime(p.x, t); L.positionY.setValueAtTime(p.y, t); L.positionZ.setValueAtTime(p.z, t);
      L.forwardX.setValueAtTime(f.x, t); L.forwardY.setValueAtTime(f.y, t); L.forwardZ.setValueAtTime(f.z, t);
      L.upX.setValueAtTime(u.x, t); L.upY.setValueAtTime(u.y, t); L.upZ.setValueAtTime(u.z, t);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  // A game's own recordings: kit.sound('step:grass', ['sounds/grass1.ogg', 'sounds/grass2.ogg'], { volume, vary }).
  function loadSound(name, srcs, opts) {
    srcs = Array.isArray(srcs) ? srcs : [srcs];
    const entry = SFX.files[name] = { buffers: [], volume: (opts && opts.volume) || 1, vary: opts && opts.vary !== undefined ? opts.vary : 0.06 };
    return Promise.all(srcs.map((src) => (src instanceof ArrayBuffer ? Promise.resolve(src) : fetch(src).then((r) => { if (!r.ok) throw new Error(src + ': ' + r.status); return r.arrayBuffer(); }))
      .then((buf) => new Promise((res, rej) => {
        const decode = () => SFX.ctx.decodeAudioData(buf, (b) => { entry.buffers.push(b); res(b); }, rej);
        if (SFX.ctx) decode(); else SFX.pending.push(decode);
      }))))
      .catch((err) => { console.warn('greybox kit.sound ' + name + ':', err.message || err, location.protocol === 'file:' ? '(serve the folder to load files)' : ''); });
  }
  function playFile(entry, k, pos) {
    const c = SFX.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = entry.buffers[Math.floor(Math.random() * entry.buffers.length)];
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * entry.vary;
    g.gain.value = entry.volume * k;
    src.connect(g); g.connect(SFX.bus || SFX.master); src.start();
  }
  const fileFor = (...names) => { for (const n of names) { const e = n && SFX.files[n]; if (e && e.buffers.length) return e; } return null; };
  function sfx(name, k, pos) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    k = k === undefined ? 1 : k;
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor(name);
      if (file) playFile(file, k, pos); else synth(name, k);
    } finally { SFX.bus = null; }
  }
  function synth(name, k) {
    switch (name) {
      case 'step': hiss(0.07, 0.05 * k, 'lowpass', 900, 400); break;
      case 'pawstep': hiss(0.04, 0.025 * k, 'lowpass', 2000, 1000); break;
      case 'thud': hiss(0.14, 0.12 * k, 'lowpass', 260, 110); break;
      case 'jump': tone(260, 440, 0.12, 'triangle', 0.06 * k); break;
      case 'land': hiss(0.16, 0.05 + 0.12 * k, 'lowpass', 420, 140); break;
      case 'splash': hiss(0.5, 0.15 * k, 'bandpass', 2000, 450); break;
      case 'bark': tone(600, 380, 0.09, 'sawtooth', 0.05); hiss(0.07, 0.04, 'bandpass', 1400, 900); tone(560, 360, 0.08, 'sawtooth', 0.04, 0.15); break;
      case 'roar': tone(130, 70, 1.2, 'sawtooth', 0.08); hiss(1.1, 0.08, 'lowpass', 800, 200); break;
      case 'flap': hiss(0.2, 0.06 * k, 'lowpass', 520, 160); break;
      case 'ring': [880, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.28, 'sine', 0.06, i * 0.07)); break;
      case 'flag': tone(660, 662, 0.12, 'triangle', 0.07); tone(990, 992, 0.28, 'triangle', 0.07, 0.1); break;
      case 'all': [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.35, 'triangle', 0.07, i * 0.12)); break;
      case 'throw': hiss(0.25, 0.05, 'highpass', 600, 2600); break;
      case 'bounce': tone(720, 480, 0.06, 'sine', 0.05 * k); break;
      case 'whoosh': hiss(0.3, 0.06, 'bandpass', 380, 1500); break;
      case 'whistle': tone(1400, 2300, 0.18, 'sine', 0.05); tone(2300, 1700, 0.25, 'sine', 0.05, 0.2); break;
      case 'zip': hiss(0.7, 0.05, 'bandpass', 900, 2400); tone(300, 620, 0.7, 'sawtooth', 0.012); break;
      case 'grab': tone(220, 170, 0.06, 'square', 0.025); break;
      case 'click': tone(1200, 1200, 0.03, 'square', 0.02); break;
      case 'morph': tone(lerp(900, 300, clamp(k, 0, 1.5) / 1.5), lerp(300, 1100, clamp(k, 0, 1.5) / 1.5), 1.1, 'sine', 0.06);
        tone(1320, 2640, 1.0, 'triangle', 0.015, 0.1); hiss(1.1, 0.04, 'highpass', 3000, 7000); break;
      case 'stretch': tone(180, 620, 0.22, 'sawtooth', 0.025 * k); tone(240, 820, 0.2, 'sine', 0.04 * k); break;
      case 'snap': tone(900, 300, 0.07, 'square', 0.03 * k); hiss(0.05, 0.06 * k, 'highpass', 2000, 900); break;
      case 'pop': hiss(0.09, 0.14 * k, 'bandpass', 1800, 600); tone(500, 120, 0.08, 'sine', 0.07 * k); break;
      case 'creak': tone(140, 190, 0.32, 'sawtooth', 0.02 * k); tone(150, 120, 0.28, 'square', 0.008 * k, 0.05); break;
      case 'clang': tone(420, 400, 0.6, 'triangle', 0.07 * k); tone(1130, 1100, 0.45, 'sine', 0.035 * k); hiss(0.08, 0.08 * k, 'highpass', 3000, 1200); break;
      case 'crack': for (let i = 0; i < 4; i++) hiss(0.035, 0.09 * k, 'highpass', 2600, 1100, i * 0.07 + Math.random() * 0.03); tone(190, 80, 0.12, 'square', 0.025 * k, 0.05); break;
      case 'honk': tone(392, 392, 0.22, 'square', 0.03); tone(494, 494, 0.22, 'square', 0.025); tone(392, 392, 0.3, 'square', 0.03, 0.28); tone(494, 494, 0.3, 'square', 0.025, 0.28); break;
      case 'squeak': tone(2600, 3400, 0.07, 'sine', 0.05); tone(2900, 3600, 0.06, 'sine', 0.04, 0.1); break;
      case 'bonk': tone(240, 90, 0.2, 'sine', 0.12 * k); hiss(0.15, 0.1 * k, 'lowpass', 600, 150); break;
      case 'skid': hiss(0.38, 0.06, 'bandpass', 2600, 700); break;
      case 'boing': tone(180, 520, 0.3, 'sine', 0.08); tone(90, 260, 0.3, 'triangle', 0.04); break;
      case 'clack': tone(1600, 1100, 0.04, 'square', 0.03 * k); hiss(0.05, 0.04 * k, 'highpass', 2500, 1500); break;
      case 'thunk': hiss(0.12, 0.09 * k, 'lowpass', 380, 140); tone(140, 90, 0.1, 'sine', 0.06 * k); break;
      case 'kick': hiss(0.06, 0.07 * k, 'lowpass', 900, 300); tone(320, 180, 0.06, 'sine', 0.05 * k); break;
      case 'hiss': hiss(0.7, 0.07, 'highpass', 3000, 5000); break;
      case 'screech': tone(1900, 1300, 0.5, 'sawtooth', 0.04); tone(2400, 1600, 0.45, 'square', 0.015, 0.05); break;
    }
  }
  function toggleSound() {
    SFX.on = !SFX.on;
    try { localStorage.setItem('greybox-sound', SFX.on ? 'on' : 'off'); } catch (err) { /* storage blocked */ }
    gb.ui.button('bSound', SFX.on ? 'Sound: on' : 'Sound: off');
    if (SFX.on) { audioUnlock(); sfx('click'); }
  }


  // ---- surfaces, weight, footsteps, landings, impacts
  const SURF_REGIONS = [];   // floor areas that are not concrete: { x0, z0, x1, z1, surface } (kit.surface)
  function surfaceAt(x, y, z) {
    if (gb.level.inWater(x, z) && y < gb.level.WATER_Y + 0.35) return 'water';
    let best = null, top = -Infinity;
    for (const s of gb.level.solids) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const t = gb.level.topAt(s, x, z);
      if (t <= y + 0.25 && t > top) { top = t; best = s; }
    }
    if (best && top > -0.05) return best.surface || (best.prop ? 'wood' : 'concrete');
    for (const r of SURF_REGIONS) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 && (r.y0 === undefined || y >= r.y0) && (r.y1 === undefined || y <= r.y1)) return r.surface;
    return 'concrete';
  }
  // Weight in hero units (an adult human is 1): lower and louder as it goes up.
  const wPitch = (w) => clamp(Math.pow(w, -0.2), 0.55, 1.8), wVol = (w) => clamp(Math.pow(w, 0.35), 0.3, 2.2);
  function stepSynth(surface, k, pf, paw) {
    const d = paw ? 0.6 : 1;
    switch (surface) {
      case 'wood': tone(190 * pf, 140 * pf, 0.08 * d, 'triangle', 0.045 * k); hiss(0.05 * d, 0.03 * k, 'bandpass', 900 * pf, 600 * pf); break;
      case 'metal': tone(520 * pf, 505 * pf, 0.2 * d, 'triangle', 0.028 * k); tone(1340 * pf, 1320 * pf, 0.13 * d, 'sine', 0.013 * k); hiss(0.04 * d, 0.04 * k, 'highpass', 3000, 1500); break;
      case 'grass': hiss(0.13 * d, 0.035 * k, 'bandpass', 2600 * pf, 1500 * pf); hiss(0.05 * d, 0.02 * k, 'lowpass', 400 * pf, 200 * pf); break;
      case 'gravel': for (let i = 0; i < 4; i++) hiss(0.022 * d, 0.04 * k, 'bandpass', (2600 + Math.random() * 2200) * pf, 1400 * pf, i * 0.013 + Math.random() * 0.01); break;
      case 'water': hiss(0.2 * d, 0.06 * k, 'bandpass', 1500 * pf, 600 * pf); tone(420 * pf, 760 * pf, 0.06, 'sine', 0.02 * k, 0.03); break;
      default: hiss(0.065 * d, 0.05 * k, 'lowpass', 1400 * pf, 500 * pf); tone(130 * pf, 90 * pf, 0.045 * d, 'sine', 0.022 * k);   // concrete
    }
  }
  // A footfall at pos: weight in hero units, pace 0 (walk) .. 1 (sprint), paw for animals.
  function footstep(pos, weight, pace, paw) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, k = (0.55 + 0.6 * (pace || 0)) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor((paw ? 'paw:' : 'step:') + surface, paw ? 'paw' : 'step');
      if (file) playFile(file, k, pos);
      else { stepSynth(surface, k, pf, paw); if (w > 4) tone(70 * pf, 40, 0.16, 'sine', 0.05 * Math.min(2, w / 6)); }   // the big ones shake the ground
    } finally { SFX.bus = null; }
  }
  // Landing from a fall: impact speed (m/s down), weight.
  function landSound(pos, impact, weight) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, hard = clamp((impact - 3) / 10, 0, 1.5), k = (0.6 + hard) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('land:' + surface, 'land');
      if (file) { playFile(file, k, pos); return; }
      stepSynth(surface, k, pf); stepSynth(surface, k * 0.8, pf * 0.95);
      tone(110 * pf, 55 * pf, 0.14 + 0.1 * hard, 'sine', (0.05 + 0.06 * hard) * wVol(w));   // the body's weight arriving
      if (hard > 0.6) hiss(0.18, 0.08 * hard, 'lowpass', 380 * pf, 120 * pf);
      if (surface === 'metal' && hard > 0.3) tone(300 * pf, 290 * pf, 0.6, 'triangle', 0.04 * hard);
      if (surface === 'wood' && hard > 0.3) tone(95 * pf, 80 * pf, 0.3, 'triangle', 0.05 * hard);
    } finally { SFX.bus = null; }
  }
  // Something hitting something: speed (m/s), mass (kg-ish), material of the thing: wood, metal, ball, heavy, body, soft.
  function impactSound(pos, speed, mass, material) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running' || speed < 1) return;
    const k = clamp(speed / 8, 0.15, 1.3) * clamp(Math.pow(mass || 1, 0.3), 0.4, 2), pf = clamp(Math.pow(mass || 1, -0.15), 0.6, 1.6);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('impact:' + material, 'impact');
      if (file) { playFile(file, k, pos); return; }
      switch (material) {
        case 'wood': tone(240 * pf, 160 * pf, 0.1, 'triangle', 0.06 * k); hiss(0.08, 0.07 * k, 'bandpass', 1000 * pf, 500 * pf); break;
        case 'metal': tone(700 * pf, 680 * pf, 0.45, 'triangle', 0.05 * k); tone(1870 * pf, 1850 * pf, 0.3, 'sine', 0.02 * k); hiss(0.05, 0.06 * k, 'highpass', 3500, 1800); break;
        case 'ball': tone(520 * pf, 380 * pf, 0.07, 'sine', 0.06 * k); break;
        case 'heavy': tone(90 * pf, 50 * pf, 0.25, 'sine', 0.12 * k); hiss(0.18, 0.1 * k, 'lowpass', 300, 100); break;
        case 'body': tone(150 * pf, 70 * pf, 0.16, 'sine', 0.09 * k); hiss(0.12, 0.08 * k, 'lowpass', 700, 180); break;
        default: hiss(0.1, 0.07 * k, 'lowpass', 600 * pf, 200 * pf);
      }
    } finally { SFX.bus = null; }
  }
  // A slide or skid along the ground, by surface.
  function scrapeSound(pos, k) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), f = { metal: 3200, wood: 1300, grass: 2400, gravel: 2800, water: 1200 }[surface] || 2000;
    const bus = spatial(pos);
    if (bus === false || !SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    SFX.bus = bus;
    try { const file = fileFor('scrape:' + surface, 'scrape'); if (file) playFile(file, k, pos); else { hiss(0.38, 0.06 * k, 'bandpass', f * 1.3, f * 0.35); if (surface === 'metal') tone(900, 700, 0.35, 'sawtooth', 0.01 * k); } }
    finally { SFX.bus = null; }
  }

  gb.on('padpress', () => { if (!SFX.ctx || SFX.ctx.state !== 'running') audioUnlock(); });   // controller players start the sound too
  gb.phase('render', updateListener);
  gb.ui.button('bSound', SFX.on ? 'Sound: on' : 'Sound: off', toggleSound);
  gb.input.action('mute', { keys: ['KeyM'], players: 'one' });
  gb.phase('think', () => { if (gb.input.one.pressed('mute')) toggleSound(); });
  for (const [name, files] of Object.entries(gb.config.sounds || {})) loadSound(name, files);
  return { SFX, audioUnlock, sfx, tone, hiss, spatial, loadSound, footstep, landSound, impactSound, scrapeSound, surfaceAt, SURF_REGIONS, toggleSound,
    kit: { sound: (name, src, opts) => loadSound(name, src, opts), sfx: (name, k, pos) => sfx(name, k, pos), footstep, impact: (pos, speed, mass, material) => impactSound(pos, speed, mass, material),
      surfaceAt: (x, y, z) => surfaceAt(x, y, z),
      surface: (area, kind) => {   // a box (what kit.box returns), a solid, or a floor area { x0, z0, x1, z1 }
        const solid = area && (area.solid || ('x0' in area && 'y1' in area ? area : null));
        if (solid) solid.surface = kind; else if (area) SURF_REGIONS.push(Object.assign({}, area, { surface: kind }));
        return kind;
      },
      volume: (v) => { if (v !== undefined) { SFX.volume = v; if (SFX.master) SFX.master.gain.value = v; } return SFX.volume; } } };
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

// ===== body/rig  (src/body/rig.js)
GB.layer = 'body';
/* RIG: skeletons. A humanoid rig for any body type (woman, man, child, elder, or your own numbers), built as joints
   and bones any number of times: each character gets its own. Rest pose: standing, arms at the sides, facing +Z;
   +X is the character's left. J = a joint you can rotate, E = an end point (bone tip). Offsets in metres from the parent.

     gb.rig.humanoid(body)          -> { defs, scale, K, W, R, body }   the joint list for a body (see BODIES)
     gb.rig.build(spec, colors)     -> { rig, nodes, jointList, solePoints }   a skeleton in the scene */
GB.module('rig', { needs: ['render'] }, (gb) => {
  const { scene } = gb.render;
  // Every body keeps the same leg chain, so all the animation lines up; proportions come from the torso, head, arms
  // and widths, then the whole rig is scaled to the height.
  const BODIES = {
    woman: { height: 1.68, build: 0.45, shoulder: 0.148, clavX: 0.033, pelvisSide: 0.072, hipX: 0.05, thighIn: 0.012, jointK: 1, headK: 1, spineK: 1, armK: 1, lumbar: 1, stoop: 0, movement: 'normal' },
    man: { height: 1.8, build: 0.55, shoulder: 0.172, clavX: 0.036, pelvisSide: 0.058, hipX: 0.046, thighIn: 0.004, jointK: 1.12, headK: 1, spineK: 1.04, armK: 1.04, lumbar: 0.5, stoop: 0, movement: 'normal' },
    child: { height: 1.2, build: 0.4, shoulder: 0.13, clavX: 0.03, pelvisSide: 0.062, hipX: 0.045, thighIn: 0.006, jointK: 0.95, headK: 1.38, spineK: 1.16, armK: 0.9, lumbar: 1.2, stoop: 0, movement: 'nimble' },
    elder: { height: 1.65, build: 0.55, shoulder: 0.152, clavX: 0.034, pelvisSide: 0.066, hipX: 0.048, thighIn: 0.008, jointK: 1.05, headK: 1, spineK: 0.98, armK: 1, lumbar: 0.3, stoop: 1, movement: 'heavy' }
  };
  const COLORS = { spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 };
  const FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  const TOE_LEN = [1, 0.85, 0.8, 0.72, 0.62];
  const SIDES = [['L', 1], ['R', -1]];
  const SOLE = 0.025;   // from the heel and ball-of-foot points down to the ground

  // A body from a config ({ body: 'man', height, build, ... }): the named body with the overrides on top.
  function body(cfg) {
    cfg = cfg || {};
    const B = Object.assign({}, BODIES[cfg.body] || BODIES.woman, cfg, { body: BODIES[cfg.body] ? cfg.body : 'woman' });
    B.colors = Object.assign({}, COLORS, cfg.colors || {});
    return B;
  }
  function humanoid(cfg) {
    const H = body(cfg);
    const K = H.height / 1.68, W = 0.92 + 0.16 * H.build, R = H.jointK * (0.9 + 0.2 * H.build);
    const defs = [];
    const J = (name, parent, x, y, z, r, side) => defs.push({ name, parent, p: [x, y, z], r: r * R, side: side || 0, end: false });
    const E = (name, parent, x, y, z, side) => defs.push({ name, parent, p: [x, y, z], r: 0, side: side || 0, end: true });
    const sK = H.spineK, lum = H.lumbar, stoop = H.stoop, hK = H.headK, aK = H.armK;
    J('pelvis', null, 0, 0, 0, 0.055);
    J('spine1', 'pelvis', 0, 0.09 * sK, 0.012 * lum, 0.042);
    J('spine2', 'spine1', 0, 0.11 * sK, 0.006 * lum, 0.04);
    J('spine3', 'spine2', 0, 0.11 * sK, -0.01 * lum + 0.03 * stoop, 0.04);
    J('spine4', 'spine3', 0, 0.11 * sK, -0.008 * lum + 0.045 * stoop, 0.04);
    J('neck', 'spine4', 0, 0.13 * sK, 0.012 + 0.05 * stoop, 0.03);
    J('head', 'neck', 0, 0.09, 0.006 + 0.02 * stoop, 0.036 * hK);
    E('headTop', 'head', 0, 0.2 * hK, 0);
    for (const [S, s] of SIDES) {
      // The shoulder girdle as in a real skeleton: the collar bone hinges at the breastbone; its outer end meets the
      // shoulder blade, which glides over the ribs and carries the socket. Two end points draw the blade itself.
      J('clavicle' + S, 'spine4', s * H.clavX * W, 0.075 * sK, 0.03, 0.027, s);
      J('scapula' + S, 'clavicle' + S, s * H.shoulder * 0.81 * W, 0.012, -0.02, 0.022, s);
      E('bladeTop' + S, 'scapula' + S, -s * 0.075, -0.005, -0.055, s);
      E('bladeTip' + S, 'scapula' + S, -s * 0.055, -0.15, -0.06, s);
      J('shoulder' + S, 'scapula' + S, s * H.shoulder * 0.19 * W, -0.012, -0.01, 0.04, s);
      J('elbow' + S, 'shoulder' + S, 0, -0.29 * aK, 0, 0.033, s);
      J('forearm' + S, 'elbow' + S, 0, -0.13 * aK, 0, 0.024, s);   // forearm twist: the radius rolling over the ulna turns the palm
      J('wrist' + S, 'forearm' + S, 0, -0.13 * aK, 0, 0.026, s);
      J('hand' + S, 'wrist' + S, 0, -0.045, 0, 0.022, s);
      for (const [n, z, k] of FINGERS) {
        J(n + '1' + S, 'hand' + S, 0, -0.045, z, 0.012, s);
        J(n + '2' + S, n + '1' + S, 0, -0.04 * k, 0, 0.011, s);
        J(n + '3' + S, n + '2' + S, 0, -0.026 * k, 0, 0.01, s);
        E(n + 'Tip' + S, n + '3' + S, 0, -0.02 * k, 0, s);
      }
      J('thumb1' + S, 'hand' + S, -s * 0.004, 0.012, 0.034, 0.013, s);
      J('thumb2' + S, 'thumb1' + S, 0, -0.026, 0.022, 0.012, s);
      J('thumb3' + S, 'thumb2' + S, 0, -0.024, 0.014, 0.011, s);
      E('thumbTip' + S, 'thumb3' + S, 0, -0.02, 0.008, s);
      J('pelvisSide' + S, 'pelvis', s * H.pelvisSide * W, -0.015, 0, 0.035, s);
      J('hip' + S, 'pelvisSide' + S, s * H.hipX * W, -0.065, 0, 0.046, s);
      J('knee' + S, 'hip' + S, -s * H.thighIn, -0.43, 0, 0.04, s);   // thighs angle in a little toward the knees
      J('ankle' + S, 'knee' + S, s * H.thighIn / 3, -0.42, 0, 0.032, s);
      E('heel' + S, 'ankle' + S, 0, -0.05, -0.055, s);
      J('foot' + S, 'ankle' + S, 0, -0.05, 0.13, 0.025, s);   // ball of the foot
      for (let i = 0; i < 5; i++) {                              // toe 1 = big toe
        const k = TOE_LEN[i], t = 'toe' + (i + 1);
        J(t + 'a' + S, 'foot' + S, s * (-0.032 + i * 0.017), 0, 0.02, 0.011, s);
        J(t + 'b' + S, t + 'a' + S, 0, 0, 0.03 * k, 0.01, s);
        E(t + 'Tip' + S, t + 'b' + S, 0, 0, 0.022 * k, s);
      }
    }
    // Rest height: the pelvis stands 1.0 up (the leg chain), plus the spine, neck, head and skull above it.
    const scale = H.height / (1.0 + ['spine1', 'spine2', 'spine3', 'spine4', 'neck', 'head', 'headTop'].reduce((h, n) => h + defs.find((d) => d.name === n).p[1], 0));
    return { defs, scale, K, W, R, body: H, headK: hK, joints: defs.filter((d) => !d.end).length };
  }

  // A skeleton in the scene: joints as balls in the side colours, bones that taper toward the child joint, a block skull.
  const ball = new T.SphereGeometry(1, 14, 10), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
  ball.userData.shared = boneGeo.userData.shared = true;
  function build(spec, colors) {
    colors = Object.assign({}, COLORS, colors || spec.body.colors || {});
    const rig = new T.Group();
    rig.scale.setScalar(spec.scale);
    scene.add(rig);
    const nodes = {}, jointList = [], byName = {};
    for (const d of spec.defs) byName[d.name] = d;
    const boneMat = new T.MeshStandardMaterial({ color: colors.bone, roughness: 0.55 });
    const jointMat = { '0': new T.MeshStandardMaterial({ color: colors.spine, roughness: 0.45 }), '1': new T.MeshStandardMaterial({ color: colors.left, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: colors.right, roughness: 0.45 }) };
    const up = new T.Vector3(0, 1, 0);
    for (const d of spec.defs) {
      const g = new T.Group();
      g.name = d.name;
      g.position.set(d.p[0], d.p[1], d.p[2]);
      const parent = d.parent ? nodes[d.parent] : rig;
      parent.add(g);
      nodes[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jointMat[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); jointList.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3(d.p[0], d.p[1], d.p[2]), len = v.length();
        g.userData.restP = v.clone();   // the rest offset, so a limb can stretch
        const pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(boneGeo, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        parent.add(b);
        g.userData.bone = b;
      }
    }
    if (nodes.head) {   // a block skull with a nose, so the facing reads at a glance
      const hK = spec.headK || 1;
      const skull = new T.Mesh(new T.BoxGeometry(0.17 * hK, 0.21 * hK, 0.2 * hK), new T.MeshStandardMaterial({ color: colors.skull, roughness: 0.55 }));
      skull.position.set(0, 0.105 * hK, 0.012); skull.castShadow = true;
      const nose = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.05), jointMat['0']);
      nose.position.set(0, 0.075 * hK, 0.125 * hK);
      nodes.head.add(skull, nose);
    }
    const solePoints = ['heelL', 'heelR', 'footL', 'footR', 'toe1TipL', 'toe1TipR'].map((n) => nodes[n]).filter(Boolean);
    return { rig, nodes, jointList, solePoints, colors };
  }
  return { BODIES, COLORS, FINGERS, SIDES, SOLE, body, humanoid, build };
});

// ===== body/character  (src/body/character.js)
GB.layer = 'body';
/* CHARACTER: the one character type. The hero, players two to four, and (as they are ported) the crew, the walkers
   and the creatures are all characters:

     Character = skeleton (gb.rig) + state (what the body is doing, gb.motion) + animation (gb.motion)
               + brain (who drives it: a player's controls, an AI, a replay)

   gb.character.make({ name, body, colors, brain, at: [x, y, z], yaw }) builds one; every running body module gives it
   its parts (gb.on('character', c => ...)). A brain is a function (c, dt) that fills c.intent each frame:
     { mx, my (stick, camera-relative) | wx, wz (a world direction), sprint, up, down, jump, crouch, roll, kick, flop,
       walk, emote (0-8 or false), emoteNext, reset, pressed(action) }
   Traits kits change: c.k (legs, tail, wings, grip: 0..1 partial shifts), c.stride (stilts), c.weight (1 = an adult). */
GB.module('character', { needs: ['rig', 'render', 'input', 'camera', 'ui'] }, (gb) => {
  const ALL = [];
  const blankIntent = () => ({ mx: 0, my: 0, wx: null, wz: null, sprint: false, up: false, down: false, jump: false, crouch: false, roll: false, kick: false,
    flop: false, walk: false, emote: false, emoteNext: false, reset: false, world: false, pressed: () => false, held: () => false });
  let ids = 0;
  // Skeletons other than the humanoid (gb.creatures registers the Shiba, spider, eagle ...): body.species picks one.
  const RIG_MAKERS = {};
  function partsFor(cfg, colors) {
    const mk = cfg.species && RIG_MAKERS[cfg.species];
    if (mk) return mk(cfg, colors);
    const spec = gb.rig.humanoid(cfg);
    return { spec, parts: gb.rig.build(spec, colors) };
  }
  function make(opts) {
    opts = opts || {};
    const { spec, parts } = partsFor(Object.assign({}, opts.body && typeof opts.body === 'object' ? opts.body : { body: opts.body }, opts.colors ? { colors: opts.colors } : {}), opts.colors);
    const c = Object.assign(parts, {
      id: ++ids, name: opts.name || 'character ' + ids, spec, K: spec.K, W: spec.W, scale: spec.scale,
      brain: opts.brain || null, intent: blankIntent(), k: { legs: 0, tail: 0, wings: 0, grip: 0 }, stride: 1, flags: {},
      weight: spec.K * spec.K * spec.K * spec.W, player: opts.player === undefined ? -1 : opts.player, off: false, data: {},
      bodyCfg: Object.assign({}, opts.body && typeof opts.body === 'object' ? opts.body : { body: opts.body }, opts.colors ? { colors: opts.colors } : {})
    });
    c.moves = c.bodyCfg.moves || null;   // the design's own moves (speed, jump, climb, strength, can)
    if (c.moves && c.moves.strength) c.weight *= c.moves.strength;
    ALL.push(c);
    gb.emit('character', c, opts);   // body modules give it a state, an animation ...
    if (c.state && opts.at) { c.state.pos.set(opts.at[0], opts.at[1] || 0, opts.at[2]); c.state.visY = c.state.pos.y; }
    if (c.state && opts.yaw !== undefined) c.state.yaw = opts.yaw;
    return c;
  }
  // A new body for a character (the character builder): same place, same state, a fresh skeleton.
  function rebuild(c, bodyCfg, colors) {
    const cfg = Object.assign({}, bodyCfg && typeof bodyCfg === 'object' ? bodyCfg : { body: bodyCfg }, colors ? { colors } : {});
    const { spec, parts } = partsFor(cfg, colors || cfg.colors);
    parts.rig.position.copy(c.rig.position); parts.rig.rotation.copy(c.rig.rotation); parts.rig.visible = c.rig.visible;
    gb.render.dispose(c.rig);
    Object.assign(c, parts, { spec, K: spec.K, W: spec.W, scale: spec.scale, weight: spec.K * spec.K * spec.K * spec.W * ((cfg.moves && cfg.moves.strength) || 1), bodyCfg: cfg, moves: cfg.moves || null });
    gb.emit('rebuild', c);
    return c;
  }
  function remove(c) {
    const i = ALL.indexOf(c); if (i < 0) return;
    ALL.splice(i, 1); gb.emit('characterGone', c);
    gb.render.dispose(c.rig);
  }
  // A brain for a player: reads gb.input.player(i) into the intent. Camera-relative, like the old hero.
  function playerBrain(i) {
    return (c) => {
      const p = gb.input.player(i), I = c.intent;
      I.world = false; I.mx = p.mx; I.my = p.my;
      I.sprint = p.held('sprint'); I.up = p.held('jump'); I.down = p.held('crouch');
      for (const n of ['jump', 'crouch', 'roll', 'kick', 'flop', 'walk', 'emoteNext', 'reset']) I[n] = p.pressed(n);
      I.emote = false;
      for (let e = 0; e < 9; e++) if (p.pressed('emote' + (e + 1))) I.emote = e;
      I.pressed = (n) => p.pressed(n); I.held = (n) => p.held(n);
    };
  }
  // Each frame, every character's brain decides what it wants (after the controls are read, before anything moves).
  gb.phase('think', (dt) => { for (const c of ALL) if (!c.off && c.brain) c.brain(c, dt); });
  // The world direction a character wants to go, from its intent (camera-relative for players).
  function wish(c) {
    const I = c.intent;
    if (I.world) { const mag = Math.min(1, Math.hypot(I.wx, I.wz)); return { wx: I.wx, wz: I.wz, mag }; }
    const yaw = gb.camera.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const wx = fx * I.my + rx * I.mx, wz = fz * I.my + rz * I.mx;
    return { wx, wz, mag: Math.min(1, Math.hypot(wx, wz)) };
  }
  // Emotes every humanoid knows (1-9 and the Emote button), shared by the movement and the pose code.
  const EMOTES = ['wave', 'cheer', 'sit', 'dance', 'point', 'bow', 'lie', 'tpose', 'mine', 'shoulders', 'fan', 'lounge', 'command'];
  const EMOTE_LABEL = { wave: 'Wave', cheer: 'Cheer', sit: 'Sit', dance: 'Dance', point: 'Point', bow: 'Bow', lie: 'Lie down', tpose: 'T-pose',
    mine: 'My pose', shoulders: 'Shoulder roll', fan: 'Fan dance', lounge: 'Lounge', command: 'Command', pet: 'Pet', throw: 'Throw', pant: 'Catching breath' };
  const EMOTE_DUR = { pant: 2.4, wave: 2.6, cheer: 2.2, point: 2.6, bow: 2.2, stretch: 3, lookHand: 2.6, shrug: 1.8, shoulders: 2.8, fan: 5.4, command: 1.8, pet: 2.6, throw: 0.55 };
  const SAVED = { human: null };   // poses saved in pose mode, by character kind ('mine')
  try { SAVED.human = JSON.parse(localStorage.getItem('greybox-pose-human') || 'null'); } catch (err) { /* storage blocked */ }

  // Speech bubbles over a character's head ("Oof!").
  const bubbles = [];
  function say(c, text, seconds) {
    let b = bubbles.find((q) => q.c === c);
    if (!b) { b = { c, label: gb.ui.label('', 'background:#fff;color:#14181d;font:700 12px system-ui,sans-serif;padding:3px 7px;border-radius:10px'), t: 0 }; bubbles.push(b); }
    b.label.el.textContent = text; b.t = seconds || 1.4;
  }
  const headPos = new T.Vector3();
  gb.phase('ui', (dt) => {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.t -= dt;
      if (b.t <= 0 || !b.c.nodes.head) { b.label.remove(); bubbles.splice(i, 1); continue; }
      b.c.nodes.head.getWorldPosition(headPos); headPos.y += 0.35 * b.c.K;
      b.label.at(headPos, gb.render.camera);
      b.label.el.style.transform += ' translate(-50%,-100%)';
    }
  });
  return { ALL, make, rebuild, remove, rigMaker: (species, fn) => { RIG_MAKERS[species] = fn; }, species: () => Object.keys(RIG_MAKERS), playerBrain, wish, blankIntent, EMOTES, EMOTE_LABEL, EMOTE_DUR, SAVED, say,
    kit: { characters: () => ALL.slice(), makeCharacter: (opts) => make(opts) } };
});

// ===== body/motion  (src/body/motion)
GB.layer = 'body';
/* MOTION: how every humanoid character moves and is posed: running, jumping, climbing, vaulting, hanging, wall-runs,
   swimming, rolls, kicks, emotes, knock-backs, stumbles and the ragdoll. One module in parts (move, pose, ragdoll,
   reactions), because they share each character's state on every line.

   Each frame every character runs through the same code: the module binds the character it is working on
   (P = its state, anim, nodes, rig, input = its intent, TUNE = its own numbers) for the call, then lets go.

   Kits and content join in through hooks, so this module never names them:
     gb.motion.attach({ name, try(c, ctx) -> bool, update(c, dt) -> bool, pose(c, dt, t) -> bool })
         something that takes over a character's movement while it holds on (ziplines, poles, bars, a tail hang, riding)
     gb.motion.hook(name, fn)   'speed' (c, top) -> top · 'jump' (c, v) -> v · 'landSoft' (c) -> extra softness ·
         'grabAny' (c) -> bool (any wall climbs: gecko grip) · 'crawl' (c) -> bool (stretch: jump at a wall to crawl it) ·
         'knockGuard' (c, dx, dz, heavy) -> true to stop a knock · 'land' (c, speed) -> true to fall through (breakables) ·
         'kick' (c, x, z, fx, fz) -> true if it hit something · 'hazard' (c) -> { vx, vz, heavy } something about to hit it ·
         'glide' (c, wx, wz, mag, dt) · 'narrow' (c) -> extra beam width · 'handsBusy' (c) -> drop what it carries ·
         'act' (c, act, dt) an act's own per-frame code (netted ...) · 'reset' (c)
     gb.motion.poseAct(type, fn(c, dt, t))   the pose for an act type ('netted' ...)
     gb.motion.lookAt(fn(c, consider))       things worth looking at (consider(x, y, z, range))
     gb.motion.afterPose(fn(c, dt, t))       layers over the finished pose (items in hand ...) */
GB.module('motion', { needs: ['character', 'rig', 'render', 'level', 'sound', 'camera', 'ui'] }, (gb, me) => {
  const S = me.settings({
    walk: { value: 1.6, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Walk speed' },
    jog: { value: 4.0, min: 2, max: 6, step: 0.1, unit: ' m/s', label: 'Jog speed' },
    sprint: { value: 6.5, min: 4, max: 9, step: 0.1, unit: ' m/s', label: 'Sprint speed' },
    sprintMax: { value: 7.6, min: 5, max: 11, step: 0.1, unit: ' m/s', label: 'Top sprint speed' },
    crouchSpeed: { value: 1.6, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Crouch speed' },
    jumpV: { value: 6.2, min: 4, max: 9, step: 0.1, label: 'Jump strength' },
    gravity: { value: 18, min: 9, max: 30, step: 0.5, label: 'Gravity' },
    bonk: { value: 3.0, min: 1, max: 6, step: 0.1, unit: ' m/s', label: 'Stagger off walls above' },
    knockdown: { value: 5.6, min: 3, max: 9, step: 0.1, unit: ' m/s', label: 'Knocked flat by walls above' },
    breath: { value: 20, min: 5, max: 60, step: 1, unit: ' s', label: 'Air on a dive' },
    climbUp: { value: 1.7, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Climb speed' },
    climbSide: { value: 1.4, min: 0.6, max: 3, step: 0.1, unit: ' m/s', label: 'Climb sideways' },
    reach: { value: 2.25, min: 1.6, max: 3, step: 0.05, unit: ' m', label: 'Ledge grab from a jump' },
    vault: { value: 1.3, min: 0.8, max: 2, step: 0.05, unit: ' m', label: 'Ledge pull-up standing' },
    catJump: { value: 0.4, min: 0, max: 1, step: 0.05, label: 'Cat legs: extra jump' },
    glideSink: { value: 2.2, min: 0.5, max: 5, step: 0.1, unit: ' m/s', label: 'Glide: sink speed' },
    glideSpeed: { value: 10, min: 5, max: 16, step: 0.5, unit: ' m/s', label: 'Glide: forward speed' },
    tripChance: { value: 0.3, min: 0, max: 1, step: 0.05, label: 'Trip sprinting down steps' },
    radius: { value: 0.3 }, step: { value: 0.32 }, standH: { value: 1.68 }, crouchH: { value: 1.2 }
  });
  const { SIDES, FINGERS, SOLE } = gb.rig;
  const L = gb.level, { solids } = L;
  const { sfx, footstep, landSound, impactSound, scrapeSound } = gb.sound;
  const { EMOTES, EMOTE_LABEL, EMOTE_DUR, SAVED } = gb.character;
  const cam = gb.camera.cam, camera = gb.render.camera;
  const toast = (text) => gb.ui.toast(text);
  const v3 = new T.Vector3();
  const probe = { pos: new T.Vector3(), vel: new T.Vector3() };   // a point to ask the ground about

  // Each character's own numbers: the settings, shaped by its body (size, build, nimble / normal / heavy).
  const MOVE_STYLE = { nimble: { speed: 1.1, jump: 1.08 }, normal: { speed: 1, jump: 1 }, heavy: { speed: 0.84, jump: 0.86 } };
  function tuneFor(c) {
    const t = c.tune || (c.tune = {}), B = c.spec.body, K = c.K, mv = MOVE_STYLE[B.movement] || MOVE_STYLE.normal;
    Object.assign(t, S);
    for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) t[k] = S[k] * mv.speed * (0.8 + 0.2 * K);
    t.jumpV = S.jumpV * mv.jump * Math.sqrt(K);
    t.standH = B.height; t.crouchH = B.height * 0.715;
    t.radius = 0.3 * (0.75 + 0.25 * K) * c.W;
    t.reach = S.reach * K; t.vault = S.vault * K; t.step = S.step * (0.7 + 0.3 * K);
    const mv2 = c.moves || {};   // the design's own moves: speed, jump, climb (multipliers)
    if (mv2.speed) for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) t[k] *= mv2.speed;
    if (mv2.jump) t.jumpV *= mv2.jump;
    if (mv2.climb) { t.climbUp = S.climbUp * mv2.climb; t.climbSide = S.climbSide * mv2.climb; }
    if (c.creature) { t.radius = c.state.cfg.radius; t.standH = c.state.cfg.height; t.step = c.state.cfg.step; }
    if (c.tuneOverride) Object.assign(t, c.tuneOverride);
    return t;
  }

  // The character being worked on, and its parts under the names the movement and pose code uses.
  let C = null, P = null, anim = null, rig = null, nodes = null, jointList = null, solePoints = null, input = null, TUNE = null;
  let RIG_SCALE = 1, HERO_K = 1, HERO_W = 1, RD = null, REACT = null;
  function bind(c) {
    const prev = C;
    C = c; P = c.state; anim = c.anim; rig = c.rig; nodes = c.nodes; jointList = c.jointList; solePoints = c.solePoints;
    input = c.intent; TUNE = tuneFor(c); RIG_SCALE = c.scale; HERO_K = c.K; HERO_W = c.W; RD = c.rd; REACT = c.react;
    return prev;
  }
  // Run fn(...) as character c, then put back whoever was bound before (calls can nest across characters).
  function as(c, fn) {
    const prev = bind(c);
    try { return fn(); } finally { if (prev) bind(prev); else C = null; }
  }
  const say = (text) => gb.character.say(C, text);
  // Moves a design can switch off (its `moves.can`): doubleJump, wallJump, wallRun, vault, ledgeHang, climb, roll, slide, kick.
  const MOVES = ['doubleJump', 'wallJump', 'wallRun', 'vault', 'ledgeHang', 'climb', 'roll', 'slide', 'kick'];
  const can = (m) => !(C.moves && C.moves.can && C.moves.can[m] === false);
  const shiftK = (n) => C.k[n] || 0;
  const heroWeight = () => C.weight;

  // Hooks (see the top).
  const ATTACH = [], HOOKS = {}, POSE_ACTS = {}, LOOKS = [], AFTER = [];
  const hook = (name, fn) => { (HOOKS[name] = HOOKS[name] || []).push(fn); return fn; };
  const any = (name, ...a) => { for (const f of HOOKS[name] || []) if (f(C, ...a)) return true; return false; };
  const fold = (name, v, ...a) => { for (const f of HOOKS[name] || []) v = f(C, v, ...a); return v; };
  const sum = (name, ...a) => { let v = 0; for (const f of HOOKS[name] || []) v += f(C, ...a) || 0; return v; };
  const first = (name, ...a) => { for (const f of HOOKS[name] || []) { const r = f(C, ...a); if (r) return r; } return null; };
  const handsBusy = () => { for (const f of HOOKS.handsBusy || []) f(C); };
  const carrying = () => !!(P.carry);
  /* ---------------------------------------------------------------- MOVE (from greybox v22 09-player) */
  const newPlayer = () => ({ pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, grounded: true, crouch: false, wantCrouch: false,
              swim: false, climb: null, mantle: null, climbCool: 0, visY: 0, coyote: 0, jumpBuffer: 0,
              act: null, idleT: 0, narrow: false, zip: null, zipCool: 0, carry: null,
              jumpKind: 'stand', lead: 1, airJumps: 1, airT: 0, sprintT: 0, walkMode: false, teeter: false,
              brace: 0, pushT: 0, vault: null, form: 'human', formCr: null });
  const FIDGETS = ['stretch', 'lookHand', 'shrug', 'shoulders'];
  const SWIM_FLOAT = 1.35;   // a swimmer's feet sit this far below the surface; head and shoulders stay out
  const shake = (k) => { if (C.player === 0) gb.camera.shake(k); };
  const ptoast = (t) => { if (C.player >= 0) toast(t); };
  const POLES = [], BARS = [], ZIPS = [];   // added by the blocks kit (kit.pole, kit.bar, kit.zipline)

  function spawn() {
    const at = C.respawn || C.home;   // back at the last checkpoint (or where it started)
    if (at) { P.pos.set(at.x, at.y, at.z); P.yaw = at.yaw || 0; } else { P.pos.set(0, 0, 0); P.yaw = 0; }
    P.vel.set(0, 0, 0); P.visY = P.pos.y; P.crouch = P.wantCrouch = P.swim = false; P.grounded = true;
    P.climb = P.mantle = P.act = P.zip = P.vault = P.hang = P.wallrun = P.pole = P.bar = null; P.air = 1; P.idleT = 0; P.sprintT = 0;
    RD.on = false; RD.from = null; C.attached = null;
    for (const f of HOOKS.reset || []) f(C);
    if (C.player === 0) { cam.yaw = P.yaw + Math.PI; cam.pitch = 0.32; }
  }

  const lowAct = () => P.act && (P.act.type === 'roll' || P.act.type === 'slide' || P.act.type === 'bonk' || P.act.type === 'vault');
  const bodyH = () => C.creature ? C.state.cfg.height : (P.swim ? 0.8 : P.act && (P.act.type === 'roll' || P.act.type === 'slide') ? 0.9 : P.crouch ? TUNE.crouchH : TUNE.standH);   // a swimmer lies flat

  function canStand() {
    for (const s of solids) {
      const nx = clamp(P.pos.x, s.x0, s.x1), nz = clamp(P.pos.z, s.z0, s.z1);
      if (Math.hypot(P.pos.x - nx, P.pos.z - nz) >= TUNE.radius - 0.04) continue;
      if (s.y0 > P.pos.y + TUNE.step && s.y0 < P.pos.y + TUNE.standH) return false;
    }
    return true;
  }

  // Collision helpers. A body is anything with pos and vel; R = radius, h = height, step = tallest ledge it walks up.
  // Push the body circle out of anything too tall to step onto.
  function collideWalls(b, R, h, step) {
    for (let pass = 0; pass < 2; pass++) {
      for (const s of solids) {
        if (L.flags.skipThin && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 0.25) continue;
        const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
        const dx = b.pos.x - nx, dz2 = b.pos.z - nz, d2 = dx * dx + dz2 * dz2;
        if (d2 >= R * R) continue;
        if (L.topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2), push = (R - d) / d;
          b.pos.x += dx * push; b.pos.z += dz2 * push;
        } else {
          // Centre is inside the footprint: leave by the nearest side.
          const l = b.pos.x - s.x0, r = s.x1 - b.pos.x, bk = b.pos.z - s.z0, f = s.z1 - b.pos.z;
          const m = Math.min(l, r, bk, f);
          if (m === l) b.pos.x = s.x0 - R; else if (m === r) b.pos.x = s.x1 + R;
          else if (m === bk) b.pos.z = s.z0 - R; else b.pos.z = s.z1 + R;
        }
      }
    }
  }

  function groundBelow(b, R, step) {
    let g = L.inWater(b.pos.x, b.pos.z) || L.inPit(b.pos.x, b.pos.z) ? -100 : 0;   // the lake bed is a solid, so the open floor stops at its rim
    const e = R * 0.5;   // lets the body overhang a ledge a little before falling
    for (const s of solids) {
      if (b.pos.x < s.x0 - e || b.pos.x > s.x1 + e || b.pos.z < s.z0 - e || b.pos.z > s.z1 + e) continue;
      const top = L.topAt(s, b.pos.x, b.pos.z);
      if (top <= b.pos.y + step + 1e-3 && top > g) g = top;
    }
    return g;
  }

  function hitCeiling(b, R, h) {
    if (b.vel.y <= 0) return;
    for (const s of solids) {
      const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
      if (Math.hypot(b.pos.x - nx, b.pos.z - nz) >= R * 0.9) continue;
      if (s.y0 > b.pos.y + 0.5 && s.y0 < b.pos.y + h) { b.pos.y = s.y0 - h; b.vel.y = 0; }
    }
  }

  /* Climbing. Walk or jump into a green wall to grab it, then the stick moves you up, down and along it.
     At the top you pull yourself over. Any other ledge you can reach (TUNE.reach above your feet in a jump,
     TUNE.vault when standing, or the pool rim while swimming) you grab and pull up onto. */
  const smoothWall = (s) => s.surface === 'metal' || s.breakable || s.mesh && s.mesh.material && s.mesh.material.transparent;   // glass and metal can't be climbed
  function tryGrab(dx, dz) {
    for (const s of solids) {
      if (s.ramp || s.edge) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > TUNE.radius + 0.08 || d < 1e-4) continue;
      if (s.prop && P.grounded) continue;   // walking into a crate pushes it; jump to climb onto it
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);   // face normal
      if (dx * nx + dz * nz > -0.5) continue;                                                     // must push into it
      const rise = s.y1 - P.pos.y;
      const crawl = !s.climb && !s.prop && !P.grounded && !any('grabAny') && any('crawl');   // stretch: jump at any wall to crawl it
      const rough = (s.rough || (C.moves && C.moves.climbAnywhere && !smoothWall(s))) && !s.prop && can('climb');   // rough walls; a design that climbs anything
      if (((s.climb && can('climb')) || rough || (any('grabAny') && !s.prop) || crawl) && !P.swim && rise > 1.0 && s.y0 <= P.pos.y + 0.5) {   // gecko grip: any wall
        P.climb = { s, nx, nz, phase: 0, stretchy: crawl };
        sfx('grab');
        P.vel.set(0, 0, 0); P.crouch = P.wantCrouch = false;
        return true;
      }
      const reach = P.swim ? TUNE.reach : P.grounded ? TUNE.vault : TUNE.reach + 0.35 * HERO_K;   // in the air, arms up: fingertips reach further
      if (rise > TUNE.step && rise <= reach && (P.grounded || P.swim || P.vel.y < 3)) {
        if (!P.grounded && !P.swim && !s.prop && rise > 1.35 * HERO_K && s.y1 - s.y0 > 0.5) { if (!can('ledgeHang')) continue; startHang(s, nx, nz); return true; }   // a high ledge: catch it and hang
        if (!headroom(s, nx0 - nx * 0.35, nz0 - nz * 0.35)) continue;
        startMantle(nx0 - nx * 0.35, s.y1, nz0 - nz * 0.35, Math.atan2(-nx, -nz));
        return true;
      }
    }
    return false;
  }
  /* Parkour. Ledge hang: hanging by the fingertips from a ledge she jumped for (or lowered onto by crouch-walking off an
     edge). Stick sideways shimmies, up or jump pulls up, crouch drops, back + jump kicks away from the wall.
     Wall-run: jumping at speed alongside a wall she runs along it for a moment; jump kicks off it. */
  const HANG_DROP = () => 1.95 * HERO_K;   // ledge top to her feet while hanging
  function startHang(s, nx, nz) {
    P.hang = { s, nx, nz, t: 0, phase: 0 };
    P.vel.set(0, 0, 0); P.act = null; P.crouch = P.wantCrouch = false; P.glide = false;
    P.yaw = Math.atan2(-nx, -nz);
    placeOnFace(P.hang);
    P.pos.y = s.y1 - HANG_DROP(); P.visY = P.pos.y;
    sfx('grab', 1, P.pos); shake(0.05);
  }
  function placeOnFace(h) {
    const s = h.s, R = TUNE.radius;
    if (h.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.25, s.z1 - 0.25); P.pos.x = (h.nx > 0 ? s.x1 : s.x0) + h.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.25, s.x1 - 0.25); P.pos.z = (h.nz > 0 ? s.z1 : s.z0) + h.nz * R; }
  }
  // Round a corner: on the face with outward normal (h.nx, h.nz), pushed past its end along the face, she swings round
  // onto the neighbouring face of the same block. True when she turned.
  function wrapCorner(h, side, margin) {
    const s = h.s, m = margin;
    if (h.nx) {
      const xE = h.nx > 0 ? s.x1 : s.x0;
      if (side > 0 ? P.pos.z > s.z1 - m : P.pos.z < s.z0 + m) {
        const nz = P.pos.z > (s.z0 + s.z1) / 2 ? 1 : -1;
        h.nx = 0; h.nz = nz; P.pos.x = xE - Math.sign(xE - (s.x0 + s.x1) / 2) * (m + 0.05); P.pos.z = (nz > 0 ? s.z1 : s.z0);
        return true;
      }
    } else {
      const zE = h.nz > 0 ? s.z1 : s.z0;
      if (side > 0 ? P.pos.x > s.x1 - m : P.pos.x < s.x0 + m) {
        const nx = P.pos.x > (s.x0 + s.x1) / 2 ? 1 : -1;
        h.nz = 0; h.nx = nx; P.pos.z = zE - Math.sign(zE - (s.z0 + s.z1) / 2) * (m + 0.05); P.pos.x = (nx > 0 ? s.x1 : s.x0);
        return true;
      }
    }
    return false;
  }
  // Which way along the face (in x or z) a sideways push goes: +1 towards the face's larger coordinate.
  const alongSign = (h, rx, rz, side) => Math.sign(h.nx ? rz * side : rx * side);
  function updateHang(dt) {
    const h = P.hang, s = h.s;
    h.t += dt;
    const fx = -h.nx, fz = -h.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = her right
    const side = input.mx * 1.2;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    if (Math.abs(side) > 0.3 && wrapCorner(h, alongSign(h, rx, rz, side), 0.25)) { P.yaw = Math.atan2(-h.nx, -h.nz); sfx('grab', 0.5, P.pos); }   // round the corner
    placeOnFace(h);
    h.phase += Math.abs(side) * dt * 4;
    P.pos.y = s.y1 - HANG_DROP(); P.visY = P.pos.y;
    P.vel.set(rx * side, 0, rz * side); P.grounded = false; P.airT = 0;
    if (Math.abs(input.my) < 0.3) h.ready = true;   // the stick must come back once before it pulls up (she may have walked off holding it)
    if (h.t < 0.2) return;
    if (input.jump && input.my < -0.5) {   // kick away from the wall
      P.hang = null; P.vel.set(h.nx * 5, 6.5, h.nz * 5); P.yaw = Math.atan2(h.nx, h.nz); P.climbCool = 0.5; P.airJumps = 1; sfx('jump', 1, P.pos);
    } else if ((input.jump || (h.ready && input.my > 0.5)) && headroom(s, P.pos.x - h.nx * 0.65, P.pos.z - h.nz * 0.65)) {   // pull up
      P.hang = null; startMantle(P.pos.x - h.nx * (TUNE.radius + 0.35), s.y1, P.pos.z - h.nz * (TUNE.radius + 0.35), P.yaw);
    } else if (input.crouch || input.down) {   // let go
      P.hang = null; P.vel.set(h.nx * 0.5, 0, h.nz * 0.5); P.climbCool = 0.5;
    }
  }
  // Crouch-walking off an edge she stands on: turn and lower into a hang on it.
  function tryDropHang(dx, dz) {
    const R = TUNE.radius;
    for (const s of solids) {
      if (s.ramp || s.prop || P.pos.x < s.x0 || P.pos.x > s.x1 || P.pos.z < s.z0 || P.pos.z > s.z1 || Math.abs(s.y1 - P.pos.y) > 0.06) continue;
      const nx = Math.abs(dx) >= Math.abs(dz) ? Math.sign(dx) : 0, nz = nx ? 0 : Math.sign(dz);
      const edge = nx ? (nx > 0 ? s.x1 - P.pos.x : P.pos.x - s.x0) : (nz > 0 ? s.z1 - P.pos.z : P.pos.z - s.z0);
      if (edge > R + 0.1) continue;
      probe.pos.set(P.pos.x + nx * (R + 0.4), P.pos.y, P.pos.z + nz * (R + 0.4));
      if (groundBelow(probe, 0.05, 0.05) > P.pos.y - 1.6) continue;   // not much of a drop: just step down
      P.pos.x += nx * edge; P.pos.z += nz * edge;
      startHang(s, nx, nz);
      return true;
    }
    return false;
  }
  function tryWallRun() {
    const R = TUNE.radius, sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 5 || P.vel.y < -4 || P.wallRunCool > 0 || P.glide) return false;
    const vx = P.vel.x / sp, vz = P.vel.z / sp;
    for (const s of solids) {
      if (s.ramp || s.prop || s.climb || s.edge) continue;
      if (s.y1 < P.pos.y + 1.8 || s.y0 > P.pos.y + 0.4) continue;   // a wall taller than her
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.25 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (Math.abs(vx * nx + vz * nz) > 0.45) continue;   // running along it, not at it
      const tx = nx ? 0 : Math.sign(vx), tz = nx ? Math.sign(vz) : 0;
      P.wallrun = { s, nx, nz, tx, tz, t: 0, speed: Math.max(sp, 6.5), side: (tx * nz - tz * nx) > 0 ? 1 : -1 };
      P.act = null; P.vel.y = Math.max(P.vel.y, 3.2);
      sfx('step', 1, P.pos);
      return true;
    }
    return false;
  }
  function updateWallRun(dt) {
    const w = P.wallrun, s = w.s, R = TUNE.radius;
    w.t += dt;
    P.vel.x = w.tx * w.speed; P.vel.z = w.tz * w.speed;
    P.vel.y -= 9 * dt;   // a long, flat arc
    P.pos.addScaledVector(P.vel, dt);
    if (w.nx) P.pos.x = (w.nx > 0 ? s.x1 : s.x0) + w.nx * R; else P.pos.z = (w.nz > 0 ? s.z1 : s.z0) + w.nz * R;
    P.visY = P.pos.y; P.grounded = false; P.yaw = Math.atan2(w.tx, w.tz);
    const off = w.nx ? (P.pos.z < s.z0 || P.pos.z > s.z1) : (P.pos.x < s.x0 || P.pos.x > s.x1);
    const g = groundBelow(P, R, 0.05);
    if (input.jump) {   // kick off the wall, up and out
      P.wallrun = null; P.wallRunCool = 0.4;
      P.vel.set(w.tx * w.speed * 0.85 + w.nx * 5, 7, w.tz * w.speed * 0.85 + w.nz * 5); P.airJumps = 1; P.flingT = 0.6;
      P.yaw = Math.atan2(P.vel.x, P.vel.z); sfx('jump', 1, P.pos);
      return;
    }
    if (w.t > 1.1 || off || P.pos.y <= g || input.crouch) { P.wallrun = null; P.wallRunCool = 0.6; P.flingT = 0.4; if (P.pos.y <= g) { P.pos.y = g; P.grounded = true; } }
    if (Math.floor(w.t * 9) !== Math.floor((w.t - dt) * 9)) sfx('step', 0.8, P.pos);
  }
  /* Poles (kit.pole) to climb and spin round, horizontal bars (kit.bar) to swing on. */
  function tryPoleOrBar() {
    if (P.poleCool > 0) return false;
    for (const p of POLES) {
      const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.6 || P.pos.y + 1.2 < p.y0 || P.pos.y > p.y1 - 0.8) continue;
      P.pole = { p, a: Math.atan2(dx, dz), y: P.pos.y };
      P.vel.set(0, 0, 0); P.act = null; sfx('grab', 1, P.pos);
      return true;
    }
    const hands = P.pos.y + 1.95 * HERO_K;
    for (const b of BARS) {
      if (P.grounded) break;   // bars are caught with a jump
      const along = b.alongX ? P.pos.x - b.x : P.pos.z - b.z, off = b.alongX ? P.pos.z - b.z : P.pos.x - b.x;
      if (Math.abs(along) > b.len / 2 - 0.2 || Math.abs(off) > 0.55 || Math.abs(hands - b.y) > 0.45) continue;
      const nx = b.alongX ? 0 : 1, nz = b.alongX ? 1 : 0;   // the swing plane's horizontal direction
      const L = 1.15 * HERO_K, vPerp = P.vel.x * nx + P.vel.z * nz;
      P.bar = { b, along, th: Math.asin(clamp(off / L, -0.9, 0.9)), w: vPerp / L, nx, nz, L };
      P.vel.set(0, 0, 0); P.act = null; sfx('grab', 1, P.pos); sfx('clang', 0.3, P.pos);
      return true;
    }
    return false;
  }
  function updatePole(dt) {
    const o = P.pole, p = o.p;
    o.a += input.mx * 2.6 * dt;
    o.y = clamp(o.y + (input.down ? -3.5 : input.my * 1.8) * dt, p.y0 - 0.2, p.y1 - 2.0 * HERO_K);
    P.pos.set(p.x + Math.sin(o.a) * 0.32, o.y, p.z + Math.cos(o.a) * 0.32); P.visY = P.pos.y;
    P.yaw = o.a + Math.PI; P.grounded = false; P.vel.set(0, input.my * 1.8, 0);
    if (input.jump) {   // leap off, away from the pole
      P.pole = null; P.poleCool = 0.4;
      P.vel.set(Math.sin(o.a) * 6, 6.5, Math.cos(o.a) * 6); P.yaw = o.a; P.airJumps = 1; P.flingT = 0.5; sfx('jump', 1, P.pos);
    } else if (o.y <= p.y0 - 0.15 && groundBelow(P, TUNE.radius, 0.3) >= o.y - 0.05) { P.pole = null; P.grounded = true; P.poleCool = 0.4; }
  }
  function updateBar(dt) {
    const o = P.bar, b = o.b;
    // a pendulum about the bar; the stick pumps it in the direction it is already going
    const pump = input.my * Math.sign(o.w || 1) * 4.5;
    o.w += (-(TUNE.gravity / o.L) * Math.sin(o.th) + pump * Math.cos(o.th)) * dt;
    o.w *= Math.exp(-0.15 * dt);
    o.th = clamp(o.th + o.w * dt, -2.6, 2.6);
    o.along = clamp(o.along + input.mx * (b.alongX ? 1 : -1) * 1.2 * dt, -b.len / 2 + 0.25, b.len / 2 - 0.25);
    const hx = b.alongX ? b.x + o.along : b.x, hz = b.alongX ? b.z : b.z + o.along;
    const r = 1.95 * HERO_K;   // hands to feet
    P.pos.set(hx + o.nx * Math.sin(o.th) * r, b.y - Math.cos(o.th) * r, hz + o.nz * Math.sin(o.th) * r);
    P.visY = P.pos.y; P.grounded = false;
    P.yaw = Math.atan2(o.nx, o.nz);
    if (input.jump || input.down) {   // let go: fly off along the swing
      const v = o.w * o.L * 1.35;
      P.bar = null; P.poleCool = 0.4;
      P.vel.set(o.nx * Math.cos(o.th) * v, Math.abs(Math.sin(o.th) * v) * 0.6 + (input.jump ? 4 : 0), o.nz * Math.cos(o.th) * v);
      P.yaw = Math.atan2(P.vel.x, P.vel.z); P.airJumps = 1; P.flingT = 1;
      if (input.jump) sfx('jump', 1, P.pos);
    }
  }
  // Nothing sitting on top of the ledge where you would stand up.
  function headroom(ledge, x, z) {
    for (const s of solids) {
      if (s === ledge || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      if (s.y0 < ledge.y1 + TUNE.standH && s.y1 > ledge.y1 + 0.05) return false;
    }
    return true;
  }
  function startMantle(x, y, z, yaw) {
    sfx('grab');
    P.mantle = { from: P.pos.clone(), to: new T.Vector3(x, y, z), t: 0 };
    P.yaw = yaw; P.swim = false; P.climb = null; P.vel.set(0, 0, 0);
  }
  function updateMantle(dt) {
    const m = P.mantle;
    m.t = Math.min(1, m.t + dt / 0.5);
    const up = Math.min(1, m.t * 1.6), over = clamp((m.t - 0.45) / 0.55, 0, 1);
    P.pos.set(lerp(m.from.x, m.to.x, over), lerp(m.from.y, m.to.y, up * up * (3 - 2 * up)), lerp(m.from.z, m.to.z, over));
    P.visY = P.pos.y;
    if (m.t >= 1) {
      P.mantle = null; P.grounded = true; P.vel.set(0, 0, 0);
      if (m.over) { P.vel.set(m.over.fx * 3, 2.5, m.over.fz * 3); P.grounded = false; P.flingT = 0.5; }   // and down the far side
    }
  }
  function updateClimb(dt) {
    const c = P.climb, s = c.s, R = TUNE.radius;
    const fx = -c.nx, fz = -c.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = your right
    const fast = c.stretchy ? 1.7 : 1, up = input.my * TUNE.climbUp * fast, side = input.mx * TUNE.climbSide * fast;
    P.pos.y += up * dt;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    if (Math.abs(side) > 0.3 && wrapCorner(c, alongSign(c, rx, rz, side), 0.2)) { P.yaw = Math.atan2(-c.nx, -c.nz); return; }   // round the corner, next frame on the new face
    if (c.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.2, s.z1 - 0.2); P.pos.x = (c.nx > 0 ? s.x1 : s.x0) + c.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.2, s.x1 - 0.2); P.pos.z = (c.nz > 0 ? s.z1 : s.z0) + c.nz * R; }
    P.vel.set(rx * side, up, rz * side);
    P.yaw = Math.atan2(fx, fz);
    c.phase += dt * (Math.abs(input.my) + Math.abs(input.mx)) * 5;
    P.grounded = false;
    if (P.pos.y + 1.55 >= s.y1) {
      P.pos.y = s.y1 - 1.55;
      if (input.my > 0.3) {
        const depth = c.nx ? s.x1 - s.x0 : s.z1 - s.z0;
        if (depth < 0.7 && headroom(s, P.pos.x + fx * (R + depth / 2), P.pos.z + fz * (R + depth / 2))) {   // a thin wall: up and over it
          startMantle(P.pos.x + fx * (R + depth / 2), s.y1, P.pos.z + fz * (R + depth / 2), P.yaw); P.mantle.over = { fx, fz }; return;
        }
        startMantle(P.pos.x + fx * (R + 0.35), s.y1, P.pos.z + fz * (R + 0.35), P.yaw); return;
      }
    }
    const g = groundBelow(P, R, TUNE.step);
    if (P.pos.y <= g) {
      P.pos.y = g;
      if (input.my < -0.3) { P.climb = null; P.grounded = true; }   // stepped off at the bottom
    }
    if (input.jump) {   // kick off backwards
      P.climb = null; P.vel.set(c.nx * 4.5, 5.5, c.nz * 4.5); P.yaw = Math.atan2(c.nx, c.nz); P.climbCool = 0.4;
    } else if (input.crouch) {   // let go
      P.climb = null; P.vel.set(c.nx, 0, c.nz); P.climbCool = 0.5;
    }
    P.visY = P.pos.y;
  }

  // Touching a wall in the air (for wall jumps): returns its outward normal.
  function wallContact() {
    for (const s of solids) {
      if (s.ramp) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > TUNE.radius + 0.15 || d < 1e-4) continue;
      if (s.y1 < P.pos.y + 1.0 || s.y0 > P.pos.y + 1.2) continue;
      return Math.abs(ox) >= Math.abs(oz) ? [Math.sign(ox), 0] : [0, Math.sign(oz)];
    }
    return null;
  }
  // Standing on something narrow (the balance beam, a post): arms go out for balance.
  function narrowUnder() {
    for (const s of solids) {
      const e = (shiftK('tail') > 0.6 ? 0.2 : 0) + sum('narrow');
      if (s.ramp || P.pos.x < s.x0 - e || P.pos.x > s.x1 + e || P.pos.z < s.z0 - e || P.pos.z > s.z1 + e) continue;
      if (Math.abs(s.y1 - P.pos.y) < 0.05 && s.y1 > 0.15 && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 1.1) return s;
    }
    return false;
  }

  // Hanging from a zipline: gravity along the cable, minus a little drag.
  function updateZip(dt) {
    const z = P.zip;
    z.v = clamp(z.v + (-z.line.dir.y * 18 - 0.6) * dt, 1.5, 18);
    z.s += z.v * dt;
    P.pos.copy(z.line.A).addScaledVector(z.line.dir, z.s); P.pos.y -= (1.96 * HERO_K);
    P.vel.copy(z.line.dir).multiplyScalar(z.v);
    P.yaw = Math.atan2(z.line.dir.x, z.line.dir.z);
    P.visY = P.pos.y; P.grounded = false;
    if (z.s >= z.line.len - 0.3 || input.jump || input.crouch) {   // let go
      if (input.jump) P.vel.y = 4.5;
      P.zip = null; P.zipCool = 0.6;
    }
  }
  function tryZip() {
    const hands = v3.set(P.pos.x, P.pos.y + (1.96 * HERO_K), P.pos.z);
    for (const line of ZIPS) {
      const s = clamp(hands.clone().sub(line.A).dot(line.dir), 0, line.len - 1);
      const cx = line.A.x + line.dir.x * s, cy = line.A.y + line.dir.y * s, cz = line.A.z + line.dir.z * s;
      if (Math.hypot(hands.x - cx, hands.y - cy, hands.z - cz) < 0.55) {
        P.zip = { line, s, v: Math.max(2, P.vel.x * line.dir.x + P.vel.z * line.dir.z) };
        P.act = null; P.climb = null;
        sfx('zip');
        return true;
      }
    }
    return false;
  }

  // Knocked back by a wall or by something hitting you. Heavy: flat on your back, then up again.
  function knock(dx, dz, heavy) {
    if (any('knockGuard', dx, dz, heavy)) return;   // mid-dodge, a raised shield or a guard: it misses
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    if (P.carry) handsBusy();
    if (heavy) {   // knocked flat: the body goes limp and the physics takes over
      if (hitRagdoll(dx * 3.5 + P.vel.x * 0.2, 2.2, dz * 3.5 + P.vel.z * 0.2, 3) === 'ragdoll') { sfx('bonk', 1, P.pos); say('Oof!'); shake(0.35); }
      return;
    }
    P.yaw = Math.atan2(-dx, -dz);   // face what hit you, so you fall away from it
    P.act = { type: 'bonk', heavy, t: 0, dur: heavy ? 2.4 : 0.6 };
    P.vel.set(dx * (heavy ? 3 : 2), heavy ? 2.5 : 0, dz * (heavy ? 3 : 2));
    if (heavy) P.grounded = false;
    sfx('bonk', heavy ? 1 : 0.5, P.pos);
    say(heavy ? 'Oof!' : 'Ow!');
    cam.shake = heavy ? 0.35 : 0.12;
  }
  // Speed vault: running at a low, thin obstacle carries you over it instead of stopping you.
  function tryVault(dx, dz, sp) {
    const R = TUNE.radius;
    for (const s of solids) {
      if (s.ramp || s.edge || s.prop || s.climb) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.12 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (dx * nx + dz * nz > -0.6) continue;
      const rise = s.y1 - P.pos.y, depth = nx ? s.x1 - s.x0 : s.z1 - s.z0;
      const kong = depth > 1.6;   // deep cover: a kong vault, diving over it on both hands (sprinting only)
      if (rise < 0.35 || rise > 1.25 || depth > (sp > 5.5 ? 3.2 : 1.6)) continue;
      const lx = nx0 - nx * (depth + R + 0.35), lz = nz0 - nz * (depth + R + 0.35);
      if (lx !== L.inRoomX(lx, R) || lz !== L.inRoomZ(lz, R)) continue;
      probe.pos.set(lx, s.y1 + 0.05, lz);
      const gl = groundBelow(probe, R, 0.05);
      let blocked = false;   // something standing where you would land?
      for (const o of solids) {
        if (o === s) continue;
        if (lx > o.x0 - R && lx < o.x1 + R && lz > o.z0 - R && lz < o.z1 + R && o.y0 < gl + 1.8 && o.y1 > gl + 0.35) { blocked = true; break; }
      }
      if (blocked) continue;
      const dur = clamp((depth + 1.2) / sp, 0.35, kong ? 0.75 : 0.6);
      P.vault = { fx: P.pos.x, fy: P.pos.y, fz: P.pos.z, tx: lx, ty: gl, tz: lz, top: s.y1 + (kong ? 0.25 : 0), speed: sp, dx: -nx, dz: -nz, t: 0, dur, kong };
      P.act = { type: 'vault', t: 0, dur };
      P.yaw = Math.atan2(-nx, -nz);
      sfx('whoosh');
      return true;
    }
    return false;
  }
  function updateVault(dt) {
    const v = P.vault;   // keeps its own clock, so nothing else clearing P.act can break it
    v.t += dt;
    const k = clamp(v.t / v.dur, 0, 1);
    const base = lerp(v.fy, v.ty, k);
    P.pos.set(lerp(v.fx, v.tx, k), base + Math.max(0, v.top + 0.1 - base) * Math.sin(Math.PI * k), lerp(v.fz, v.tz, k));
    P.vel.set(v.dx * v.speed, 0, v.dz * v.speed);
    P.visY = P.pos.y; P.grounded = false;
    if (k >= 1) { P.vault = null; if (P.act && P.act.type === 'vault') P.act = null; P.vel.set(v.dx * v.speed * 0.9, 0, v.dz * v.speed * 0.9); }
  }
  function doKick() {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), cx = P.pos.x + fx * 0.75, cz = P.pos.z + fz * 0.75;
    let hit = false;
    if (any('kick', cx, cz, fx, fz)) hit = true;   // whatever can be kicked says so (props, people, switches ...)
    sfx(hit ? 'kick' : 'whoosh', 0.8);
  }

  function updatePlayer(dt) {
    if (input.reset || P.pos.y < -20) spawn();
    if (P.carry && (P.swim || P.climb || P.zip || P.mantle)) handsBusy();   // you need your hands
    if (P.zip) return updateZip(dt);
    P.zipCool = Math.max(0, P.zipCool - dt);
    if (!P.grounded && !P.swim && P.zipCool === 0 && tryZip()) return;
    if (P.mantle) return updateMantle(dt);
    if (P.climb) return updateClimb(dt);
    if (P.hang) return updateHang(dt);
    if (P.pole) return updatePole(dt);
    if (P.bar) return updateBar(dt);
    P.poleCool = Math.max(0, (P.poleCool || 0) - dt);
    if (P.wallrun) return updateWallRun(dt);
    P.wallRunCool = Math.max(0, (P.wallRunCool || 0) - dt);
    if (P.vault) return updateVault(dt);
    if (RD.on) return updateRagdoll(dt);
    if (C.attached) { if (C.attached.update(C, dt) !== false) return; C.attached = null; }   // held on to something (a tail hang, a ride ...)
    for (const a of ATTACH) if (a.try && a.try(C)) { C.attached = a; return; }
    if (input.flop && !P.swim && !P.carry) {   // go limp on purpose
      const f = Math.hypot(P.vel.x, P.vel.z) < 1 ? 1.5 : 0;
      startRagdoll(P.vel.x + Math.sin(P.yaw) * f, P.grounded ? 1 : P.vel.y, P.vel.z + Math.cos(P.yaw) * f, -1.5);
      say('Whoa');
      return;
    }
    if (input.walk) { P.walkMode = !P.walkMode; ptoast(P.walkMode ? 'Walking' : 'Jogging'); }

    // Emotes: a number key / d-pad picks one, the emote button steps through them.
    let ei = typeof input.emote === 'number' ? input.emote : -1;
    if (input.emoteNext) ei = (EMOTES.indexOf(P.act && P.act.name) + 1) % EMOTES.length;
    if (EMOTES[ei] === 'mine' && !SAVED.human) {
      if (input.emoteNext) ei = (ei + 1) % EMOTES.length;   // cycling: skip it
      else { ptoast('Save a pose in pose mode first (P)'); ei = -1; }
    }
    if (ei >= 0 && ei < EMOTES.length && P.grounded && !P.swim && !lowAct()) {
      P.act = { type: 'emote', name: EMOTES[ei], t: 0 };
      ptoast(EMOTE_LABEL[EMOTES[ei]]);
      input.crouch = false;
    }
    const knocked = P.act && P.act.type === 'bonk';

    // Crouch toggles; you stay down while something is overhead. Crouch while sprinting slides instead.
    if (input.crouch && !P.swim && !knocked) {
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (P.grounded && sp > 5 && !P.wantCrouch && !lowAct() && can('slide')) {
        P.act = { type: 'slide', t: 0, dur: 0.85, v0: sp };
        sfx('whoosh');
        P.vel.x *= 8.5 / sp; P.vel.z *= 8.5 / sp;
      } else P.wantCrouch = !P.wantCrouch;
    }
    P.crouch = !P.swim && (P.wantCrouch || !canStand());

    // Move relative to the camera.
    const { wx, wz, mag } = gb.character.wish(C);
    const sp0 = Math.hypot(P.vel.x, P.vel.z);
    // Sprinting keeps building speed for a couple of seconds.
    P.sprintT = input.sprint && sp0 > 5.5 && P.grounded ? P.sprintT + dt : Math.max(0, P.sprintT - dt * 0.5);
    let top = P.swim ? (input.sprint ? 3.2 : 2.2) : P.crouch ? TUNE.crouchSpeed
      : input.sprint ? lerp(TUNE.sprint, TUNE.sprintMax, clamp((P.sprintT - 1) / 1.5, 0, 1))
      : P.walkMode ? TUNE.walk : TUNE.jog;
    top *= 1 - 0.6 * (anim.land || 0);   // a hard landing slows you for a moment
    if (!P.swim && !P.crouch) top = fold('speed', top * (1 + 0.22 * shiftK('legs')) * C.stride);   // cat legs run faster; so do stilts
    if (P.glide) top = TUNE.glideSpeed * 0.9;
    const rate = P.grounded ? 12 : P.swim ? 4 : 3;
    // Slopes: running downhill speeds her up, uphill slows her, and a steep slope pulls her down it.
    P.slope = 0;
    if (P.grounded && !P.swim && !P.climb) {
      const e = 0.3, gAt = (x, z) => { probe.pos.set(x, P.pos.y + 0.4, z); return groundBelow(probe, 0.01, 0.8); };
      const gx = (gAt(P.pos.x + e, P.pos.z) - gAt(P.pos.x - e, P.pos.z)) / (2 * e), gz = (gAt(P.pos.x, P.pos.z + e) - gAt(P.pos.x, P.pos.z - e)) / (2 * e);
      if (Math.abs(gx) + Math.abs(gz) > 0.05 && Math.abs(gx) < 1.5 && Math.abs(gz) < 1.5) {
        const along = sp0 > 0.5 ? (P.vel.x * gx + P.vel.z * gz) / sp0 : 0;   // + uphill, - downhill
        P.slope = along;
        top *= clamp(1 - 1.2 * along, 0.55, 1.6);
        if (!lowAct()) { P.vel.x -= gx * 2.2 * dt; P.vel.z -= gz * 2.2 * dt; }
      }
    }

    // Q / RB / ROLL: roll on the ground (in the move direction), flip in the air, kick when standing still.
    const kickNow = can('kick') && (input.kick || (input.roll && mag < 0.2 && sp0 < 0.5 && P.grounded));
    if (kickNow && P.grounded && !P.swim && !lowAct() && !P.carry) { P.act = { type: 'kick', t: 0, dur: 0.5, hit: false }; }
    else if (input.roll && !P.swim && !lowAct() && can('roll')) {
      if (mag > 0.2) P.yaw = Math.atan2(wx, wz);
      if (P.grounded && !P.crouch) {
        P.act = { type: 'roll', t: 0, dur: 0.6 };
        sfx('whoosh');
        const rs = Math.max(7.5, sp0 * 1.05);   // rolling out of a sprint keeps the sprint
        P.vel.x = Math.sin(P.yaw) * rs; P.vel.z = Math.cos(P.yaw) * rs;
      } else if (!P.grounded) P.act = { type: 'flip', t: 0, dur: 0.55 };
    }
    // Reversing at full speed: skid to a stop first, then turn round.
    P.fastT = sp0 > 5 ? 0 : (P.fastT || 0) + dt;   // how long since you were at full speed
    if (P.grounded && !P.act && P.fastT < 0.25 && sp0 > 2 && mag > 0.5 && (wx * Math.sin(P.yaw) + wz * Math.cos(P.yaw)) / mag < -0.4) {
      if (shiftK('tail') > 0.6) {   // the tail swings out and she pivots instead of skidding
        const sp = sp0 * 0.85;
        P.vel.x = wx / mag * sp; P.vel.z = wz / mag * sp; P.yaw = Math.atan2(wx, wz);
        gb.emit('tailKick', C); sfx('whoosh', 0.5);
      } else {
        P.act = { type: 'skid', t: 0, dur: 0.38, wx, wz };
        scrapeSound(P.pos, 1);
      }
    }
    if (P.act) {
      P.act.t += dt;
      const d = P.act.dur || EMOTE_DUR[P.act.name] || Infinity;
      const cancel = P.act.type === 'emote' && (mag > 0.3 || input.jump || input.crouch || !P.grounded || P.swim);
      if (P.act.type === 'kick' && !P.act.hit && P.act.t > 0.17) { P.act.hit = true; doKick(); }
      if (P.act.type === 'wallcatch') updateWallCatch(dt);
      else for (const f of HOOKS.act || []) f(C, P.act, dt);   // an act's own code from a kit (netted ...)
      if (P.act && (P.act.t >= d || cancel)) {
        if (P.act.type === 'skid') P.yaw = Math.atan2(P.act.wx, P.act.wz);
        if (P.act.type === 'slide' && mag > 0.5 && P.grounded) {   // slide to stand: up and running, speed kept
          const sp1 = Math.max(Math.hypot(P.vel.x, P.vel.z), P.act.v0 * 0.85);
          P.vel.x = wx / mag * sp1; P.vel.z = wz / mag * sp1; if (input.sprint) P.sprintT = Math.max(P.sprintT, 1.5);
          P.wantCrouch = false; anim.land = 0;
        }
        const dazed = P.act.type === 'bonk' && P.act.dazed;
        P.act = dazed ? { type: 'dazed', t: 0, dur: 1.5 } : null;   // a big hit: a moment to shake it off
        if (dazed) say('Ugh...');
      }
    }
    // Rolls, slides, skids and knockbacks carry their own speed; a wall jump briefly ignores steering.
    const T0 = P.act && P.act.type;
    const locked = T0 === 'roll' || T0 === 'slide' || T0 === 'walljump' || T0 === 'skid' || T0 === 'bonk' || T0 === 'kick' || T0 === 'stumble' || T0 === 'wallcatch' || T0 === 'dazed' || T0 === 'netted' || T0 === 'heroland' || T0 === 'dodge' || T0 === 'lunge' || T0 === 'handplant';
    if (locked) {
      const k = Math.exp(-({ slide: 1.6, roll: 0.35, walljump: 0, skid: 7, bonk: P.grounded ? 5 : 0, kick: 10, stumble: 3, wallcatch: 0, dazed: 8, netted: 20, heroland: 20, dodge: 0, lunge: 0, handplant: 9 }[T0]) * dt);   // a roll keeps its speed
      P.vel.x *= k; P.vel.z *= k;
    } else {
      P.flingT = P.grounded ? 0 : Math.max(0, (P.flingT || 0) - dt);
      const steer = P.flingT > 0 ? rate * 0.06 : rate;   // flung (a slingshot, a swing let go): steer gently, keep the speed
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (P.grounded && sp > 4.5 && mag > 0.3 && !P.crouch && !P.carry) {   // at speed she carves: the turn is limited, the speed carries
        const cur = Math.atan2(P.vel.x, P.vel.z), d = Math.atan2(Math.sin(Math.atan2(wx, wz) - cur), Math.cos(Math.atan2(wx, wz) - cur));
        const turn = (2.4 + 20 / sp) * dt, ang = cur + clamp(d, -turn, turn), nsp = damp(sp, top * mag, 3, dt);
        P.vel.x = Math.sin(ang) * nsp; P.vel.z = Math.cos(ang) * nsp;
      } else if (!P.grounded && !P.swim) {   // in the air: steer, but don't brake below the speed she already has
        const keep = Math.max(top, sp * 0.995);
        if (mag > 0.05) { P.vel.x = damp(P.vel.x, wx * keep, steer, dt); P.vel.z = damp(P.vel.z, wz * keep, steer, dt); }
        else { P.vel.x *= Math.exp(-0.4 * dt); P.vel.z *= Math.exp(-0.4 * dt); }
      } else {
        P.vel.x = damp(P.vel.x, wx * top, steer, dt);
        P.vel.z = damp(P.vel.z, wz * top, steer, dt);
      }
      if (mag > 0.05) {
        const want = Math.atan2(wx, wz);
        let d = want - P.yaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        P.yaw += d * (1 - Math.exp(-12 * dt));
      }
    }

    // Stand still long enough and you fidget; stop after a long sprint and you get your breath back.
    const still = P.grounded && !P.act && !P.crouch && mag < 0.05 && Math.hypot(P.vel.x, P.vel.z) < 0.4;
    if (still && P.sprintT > 4) { P.act = { type: 'emote', name: 'pant', t: 0 }; P.sprintT = 0; say('Phew'); }
    P.idleT = still ? P.idleT + dt : Math.min(P.idleT, 0);
    if (P.idleT > 8) {
      P.idleT = -Math.random() * 4;
      P.act = { type: 'emote', name: FIDGETS[Math.floor(Math.random() * FIDGETS.length)], t: 0 };
    }

    // Jumps: standing, running, a sprinting long jump, a higher jump from a crouch, a wall jump, and one more in the air.
    P.jumpBuffer = input.jump ? 0.12 : Math.max(0, P.jumpBuffer - dt);
    P.coyote = P.grounded ? 0.1 : Math.max(0, P.coyote - dt);
    const noJump = P.swim || (P.act && (P.act.type === 'roll' || P.act.type === 'bonk' || P.act.type === 'skid' || P.act.type === 'wallcatch' || P.act.type === 'dazed' || P.act.type === 'netted'));
    if (!noJump && P.jumpBuffer > 0 && P.coyote > 0) {
      const crouchJump = P.wantCrouch;
      if (canStand()) P.crouch = P.wantCrouch = false;
      if (!P.crouch) {
        const sp = Math.hypot(P.vel.x, P.vel.z);
        P.jumpKind = crouchJump ? 'high' : sp > 5.8 ? 'long' : sp > 2.5 ? 'run' : 'stand';
        P.vel.y = TUNE.jumpV * (crouchJump ? 1.3 : sp > 5.8 ? 1.03 : 1) * (1 + TUNE.catJump * shiftK('legs'));   // cat legs spring higher
        if (P.jumpKind === 'long') { P.vel.x *= 1.08; P.vel.z *= 1.08; }
        P.vel.y = fold('jump', P.vel.y, crouchJump);   // a kit's spring (stretchy legs ...)
        P.lead = Math.sin(anim.phase) > 0 ? 1 : -1;
        P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.airT = 0;
        sfx('jump');
        if (P.act && (P.act.type === 'slide' || P.act.type === 'kick')) P.act = null;   // slide jump keeps the slide's speed
      }
    } else if (!noJump && P.jumpBuffer > 0 && !P.grounded) {
      const n = can('wallJump') ? wallContact() : null;   // wall jump: kick off whatever wall you are touching
      if (n) {
        P.vel.set(n[0] * 5.5, 6.8, n[1] * 5.5);
        sfx('jump');
        P.yaw = Math.atan2(n[0], n[1]); P.jumpBuffer = 0; P.climbCool = 0.3;
        P.act = { type: 'walljump', t: 0, dur: 0.25 };
      } else if (P.airJumps > 0 && !P.act && can('doubleJump')) {   // double jump
        P.vel.y = TUNE.jumpV * 0.95 * (1 + 0.3 * shiftK('legs')); P.airJumps = 0; P.jumpBuffer = 0;
        if (mag > 0.2) { P.vel.x = wx * Math.max(top, 3); P.vel.z = wz * Math.max(top, 3); P.yaw = Math.atan2(wx, wz); }
        P.act = { type: 'djump', t: 0, dur: 0.5 };
        sfx('jump', 1.3);
      }
    }

    // Things moving fast enough knock you over: thrown crates, balls, a galloping ocelot.
    if (!knocked) {
      const hz = first('hazard');   // something coming at her fast enough to knock her (a thrown crate, a galloping ocelot)
      if (hz) knock(hz.vx, hz.vz, hz.heavy);
    }

    // Horizontal move in small steps so fast movement cannot tunnel through thin walls.
    const ox = P.pos.x, oz = P.pos.z, preSp = Math.hypot(P.vel.x, P.vel.z);
    const steps = Math.max(1, Math.ceil(preSp * dt / (TUNE.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * dt / steps; P.pos.z += P.vel.z * dt / steps;
      collideWalls(P, TUNE.radius, bodyH(), TUNE.step);
    }
    const lim = TUNE.radius;   // the perimeter walls are only 3 m tall, so keep everyone inside the arena
    P.pos.x = L.inRoomX(P.pos.x, lim); P.pos.z = L.inRoomZ(P.pos.z, lim);
    const moved = dt > 0 ? Math.hypot(P.pos.x - ox, P.pos.z - oz) / dt : preSp;
    P.climbCool = Math.max(0, P.climbCool - dt);
    if (mag > 0.3 && P.grounded && preSp > 3 && !locked && !P.carry && can('vault') && tryVault(wx / mag, wz / mag, preSp)) return;
    if (mag > 0.3 && !P.crouch && !locked && P.climbCool === 0 && tryGrab(wx / mag, wz / mag)) { P.act = null; return; }
    if (mag > 0.3 && P.grounded && P.crouch && !locked && !P.carry && P.climbCool === 0 && can('ledgeHang') && tryDropHang(wx / mag, wz / mag)) return;
    if (!P.swim && !locked && !P.carry && (POLES.length || BARS.length) && (!P.grounded || mag > 0.3) && tryPoleOrBar()) return;
    if (!P.grounded && !P.swim && !locked && !P.carry && P.airT > 0.05 && can('wallRun') && tryWallRun()) return;
    // Ran into a wall: stagger back, or at a sprint, go down. Walking into one, you put your hands on it.
    const blocked = preSp > 0.5 && moved < preSp * 0.35;
    if (blocked && P.grounded && !locked && preSp > TUNE.bonk && !P.swim) knock(-P.vel.x, -P.vel.z, preSp > TUNE.knockdown);   // in the air you wall-jump instead
    P.pushT = Math.max(0, P.pushT - dt);
    P.brace = damp(P.brace, (blocked && mag > 0.3 && !P.act) || P.pushT > 0 ? 1 : 0, 10, dt);

    // Vertical move: gravity (or floating), ceilings, then the ground.
    const wasGrounded = P.grounded;
    const floatY = L.WATER_Y - SWIM_FLOAT;
    if (P.swim) {
      // At the surface: jump kicks you up and out. Hold crouch to dive, hold jump to swim back up.
      const surf = P.pos.y > floatY - 0.3, under = P.pos.y < floatY - 0.5;
      if (input.jump && surf) { P.vel.y = 7.5; P.swim = false; }
      else if (under && mag > 0.2 && !input.up && !input.down) {   // underwater: swim where the camera looks, up and down too
        const pitch = clamp(-camera.getWorldDirection(probe.pos).y, -1, 1);
        P.vel.y = damp(P.vel.y, -pitch * top * 1.2 * mag, 4, dt);
      } else P.vel.y = damp(P.vel.y, input.down ? -2.5 : (input.up && !surf) ? 2.5 : (under && P.air > 0 ? 0.25 : clamp((floatY - P.pos.y) * 3, -2, 2)), 5, dt);
      // breath: a long dive runs her out of air, then she has to kick for the surface
      const headUnder = P.pos.y + 1.45 * HERO_K < L.WATER_Y;
      P.air = headUnder ? Math.max(0, P.air - dt / TUNE.breath) : Math.min(1, P.air + dt * 0.8);
      if (P.air <= 0) { P.vel.y = Math.max(P.vel.y, 3); if (!P.gasp) { P.gasp = true; ptoast('Out of air!'); sfx('splash', 0.4, P.pos); } }
      if (!headUnder && P.gasp) { P.gasp = false; say('Haah!'); }
      if (input.roll && under && (P.dashCD || 0) <= 0) {   // a strong stroke: a burst where she faces
        const d = camera.getWorldDirection(probe.pos).clone();
        P.vel.set(d.x * 6, d.y * 6, d.z * 6); P.dashCD = 0.8; sfx('whoosh', 0.8, P.pos);
      }
    } else { P.vel.y -= TUNE.gravity * dt; P.air = Math.min(1, (P.air === undefined ? 1 : P.air) + dt); }
    P.dashCD = Math.max(0, (P.dashCD || 0) - dt);
    if (!P.swim) for (const f of HOOKS.glide || []) f(C, wx, wz, mag, dt);
    P.pos.y += P.vel.y * dt;
    hitCeiling(P, TUNE.radius, bodyH());
    const g = groundBelow(P, TUNE.radius, TUNE.step);
    if (!P.swim && L.inWater(P.pos.x, P.pos.z) && P.pos.y < floatY - 0.1 && P.vel.y <= 0 && g < floatY - 0.1) {
      sfx('splash', clamp(-P.vel.y / 8, 0.3, 1), P.pos);
      P.swim = true; P.vel.y *= 0.3; P.wantCrouch = P.crouch = false;
      if (P.act && P.act.type !== 'emote') P.act = null;
    }
    if (P.swim && (g > floatY + 0.05 || !L.inWater(P.pos.x, P.pos.z))) P.swim = false;   // waded out up the beach
    if (P.swim) {
      if (P.pos.y < g) P.pos.y = g;
      P.grounded = false; P.airJumps = 1;
    } else {
      const snap = wasGrounded && P.vel.y <= 0 && P.pos.y - g <= TUNE.step + 0.05;   // stick to stairs and ramps going down
      if (P.vel.y <= 0 && (P.pos.y <= g || snap)) {
        if (wasGrounded && P.pos.y - g > 0.12 && Math.hypot(P.vel.x, P.vel.z) > 6.2 && !P.act && Math.random() < TUNE.tripChance) P.tripNow = true;   // sprinting down steps
        if (!wasGrounded) {   // landing: the harder the fall, the deeper the squash
          const soft = 1 + 0.8 * shiftK('legs') + sum('landSoft');   // cat legs (or stretching legs) soak up big drops
          const impact = -P.vel.y / soft, sp = Math.hypot(P.vel.x, P.vel.z);
          if (any('land', -P.vel.y)) { P.vel.y *= 0.5; P.pos.y += 0.05; return; }   // straight through it
          gb.emit('landed', C, impact, mag > 0.3 && can('roll'));   // how hard (kits/health: falls hurt; a roll out of it hurts less)
          if (P.act && (P.act.type === 'flip' || P.act.type === 'walljump' || P.act.type === 'djump')) P.act = null;
          const steer = mag > 0.3 && can('roll');   // holding a direction as she lands: roll out of it that way
          if (((impact > 11 && sp > 2) || (impact > 15 && impact < 24 && steer)) && !P.act) {   // break the fall with a roll
            P.act = { type: 'roll', t: 0, dur: 0.6 };
            if (steer) { const rs = Math.max(sp, 4.5); P.vel.x = wx / mag * rs; P.vel.z = wz / mag * rs; }
            P.yaw = Math.atan2(P.vel.x, P.vel.z); P.vel.x *= 1.2; P.vel.z *= 1.2;
            anim.land = 0.15; sfx('whoosh'); landSound(P.pos, impact * 0.6, heroWeight());
          } else if (impact > 7.5 && impact <= 15 && sp > 1 && sp < 4.5 && !P.act && !P.carry) {   // hands first: palms down, then up
            P.act = { type: 'handplant', t: 0, dur: 0.55, fx: P.vel.x / sp, fz: P.vel.z / sp };
            P.yaw = Math.atan2(P.vel.x, P.vel.z); landSound(P.pos, impact, heroWeight()); impactSound(P.pos, impact * 0.5, heroWeight() * 20, 'soft');
          } else if (impact > 15 && !P.act) {   // standing (or tumbling): it puts you on the floor
            startRagdoll(P.vel.x, -impact * 0.25, P.vel.z, 0);
            sfx('bonk', 1, P.pos); impactSound(P.pos, impact, heroWeight() * 60, 'body'); say('Oof!'); shake(0.4);
            return;
          } else {
            anim.land = Math.max(anim.land || 0, clamp((impact - 5) / 9, 0, 1));
            if (impact > 3) landSound(P.pos, impact, heroWeight());
            if (impact > 9.5 && sp < 2.5 && !P.act && !P.carry) {   // a big drop standing still: the hero landing, one knee and a fist down
              P.act = { type: 'heroland', t: 0, dur: 0.85 }; shake(0.3); sfx('thunk', 1, P.pos);
            }
            P.edgeLand = true;   // check the footing once she is down
          }
        }
        P.pos.y = g; P.vel.y = Math.min(P.vel.y, 0); if (P.pos.y <= g) P.vel.y = 0; P.grounded = true; P.airJumps = 1; P.airT = 0;
      } else { P.grounded = false; P.airT += dt; }
    }
    P.narrow = P.grounded && narrowUnder();
    if (P.narrow && shiftK('tail') > 0.6 && !P.act && (mag < 0.1 || Math.abs((P.narrow.x1 - P.narrow.x0 > P.narrow.z1 - P.narrow.z0 ? wz : wx) / mag) < 0.6)) {
      const s = P.narrow;   // the tail keeps her on the rail: drift back to its centre line unless she steers off it
      if (s.x1 - s.x0 > s.z1 - s.z0) P.pos.z = damp(P.pos.z, (s.z0 + s.z1) / 2, 10, dt); else P.pos.x = damp(P.pos.x, (s.x0 + s.x1) / 2, 10, dt);
    }
    if (P.tripNow) { P.tripNow = false; if (P.grounded) stumble('trip', Math.sin(P.yaw), Math.cos(P.yaw), 1.2); }
    if (P.edgeLand) {   // landed right on a lip: wobble and catch her balance
      P.edgeLand = false;
      const sp = Math.hypot(P.vel.x, P.vel.z), fx = sp > 0.3 ? P.vel.x / sp : Math.sin(P.yaw), fz = sp > 0.3 ? P.vel.z / sp : Math.cos(P.yaw);
      probe.pos.set(P.pos.x + fx * 0.32, P.pos.y + 0.05, P.pos.z + fz * 0.32);
      if (P.grounded && shiftK('tail') < 0.6 && P.pos.y - groundBelow(probe, 0.05, 0.3) > 0.6) { P.vel.x *= 0.2; P.vel.z *= 0.2; stumble('edge', -fx, -fz, 0.4); }
    }
    // At the edge of a drop, standing still: wobble.
    P.teeter = false;
    if (P.grounded && !P.act && Math.hypot(P.vel.x, P.vel.z) < 0.4) {
      probe.pos.set(P.pos.x + Math.sin(P.yaw) * 0.45, P.pos.y + 0.05, P.pos.z + Math.cos(P.yaw) * 0.45);
      P.teeter = P.pos.y - groundBelow(probe, 0.05, 0.3) > 1.0 && shiftK('tail') < 0.6;   // the tail keeps her steady at an edge
    }

    // Stairs change height in jumps; the visible body eases between them.
    P.visY = P.grounded ? damp(P.visY, P.pos.y, 18, dt) : P.pos.y;
  }

  /* ---------------------------------------------------------------- POSE (from greybox v22 11-pose)
     Procedural animation: every joint is reset, then idle, walk/run, crouch and air poses are layered on.
     Axis cheat sheet for the rest pose: rotation.x swings a limb forward (negative) or back (positive),
     rotation.y twists, rotation.z raises an arm sideways / curls the fingers. */
  const newAnim = () => ({ phase: 0, gait: 0, run: 0, air: 0, crouch: 0, pelvisH: 1.005 });

  function pose(dt, t) {
    rig.rotation.x = 0;   // only a bar swing tips the whole body
    if (C.attached && C.attached.pose && C.attached.pose(C, dt, t) !== false) return;   // something it holds on to poses it (a ride ...)
    if (RD.on) return poseRagdoll();
    if (P.zip) return poseZip(dt, t);
    if (P.climb) return poseClimb(dt, t);
    if (P.hang) return poseHang(dt, t);
    if (P.pole) return posePole(dt, t);
    if (P.bar) return poseBar(dt, t);
    if (P.wallrun && !anim.inWallRun) return poseWallRun(dt, t);
    if (P.mantle) return poseMantle(dt, t);
    if (P.swim) return poseSwim(dt, t);
    if (P.act && (P.act.type === 'roll' || P.act.type === 'flip')) return poseRoll(dt, t);
    if (P.act && P.act.type === 'slide') return poseSlide(dt, t);
    if (P.act && P.act.type === 'emote') return poseEmote(dt, t);
    if (P.act && P.act.type === 'bonk') return P.act.variant === 'kip' ? poseKipup(dt, t) : P.act.variant === 'kneel' ? poseGetupKneel(dt, t)
      : P.act.front ? poseGetupFront(dt, t) : P.act.heavy ? poseKnockdown(dt, t) : poseStagger(dt, t);
    if (P.act && P.act.type === 'stumble') return poseStumble(dt, t);
    if (P.act && P.act.type === 'wallcatch') return poseWallCatch(dt, t);
    if (P.act && P.act.type === 'dazed') return poseDazed(dt, t);
    if (P.act && POSE_ACTS[P.act.type]) return POSE_ACTS[P.act.type](C, dt, t);   // an act a kit added (netted ...)
    if (P.vault) return poseVault(dt, t);
    if (P.act && P.act.type === 'kick') return poseKick(dt, t);
    if (P.act && P.act.type === 'heroland') return poseHeroLand(dt, t);
    if (P.act && P.act.type === 'skid') return poseSkid(dt, t);
    const sp = Math.hypot(P.vel.x, P.vel.z);
    anim.gait = damp(anim.gait, P.grounded ? clamp(sp / 1.2, 0, 1) : 0, 10, dt);
    anim.run = damp(anim.run, clamp((sp - 3) / 3.5, 0, 1), 6, dt);
    anim.air = damp(anim.air, P.grounded ? 0 : 1, 12, dt);
    anim.crouch = damp(anim.crouch, P.crouch ? 1 : 0, 10, dt);
    anim.land = Math.max(0, (anim.land || 0) - dt * 2.5);
    anim.balance = damp(anim.balance || 0, P.narrow ? (shiftK('tail') > 0.6 ? 0.3 : 1) : 0, 6, dt);   // with the tail balancing, the arms relax
    if (sp > 0.05) anim.phase += dt * Math.PI * 2 * (0.85 + 0.2 * sp);
    const stepIdx = Math.floor(anim.phase / Math.PI);   // one footfall per half stride
    if (stepIdx !== anim.stepIdx && anim.gait > 0.5 && P.grounded) footstep((stepIdx % 2 ? nodes.footL : nodes.footR).getWorldPosition(new T.Vector3()), heroWeight(), anim.run);
    anim.stepIdx = stepIdx;
    const { gait, run, air, phase } = anim;
    const cr = Math.max(anim.crouch, anim.land * 0.85);
    // Walk: short steps, little knee lift, loose arms. Sprint: lean in, high knees, pumping arms.
    const walk = clamp(1 - (sp - 1.4) / 1.6, 0, 1) * gait, sprint = clamp((sp - 6.2) / 1.2, 0, 1) * gait;
    // Lean into turns, forward when speeding up and back when slowing down.
    const turn = Math.atan2(Math.sin(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw)), Math.cos(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw))) / Math.max(dt, 1e-4);
    const accel = (sp - (anim.prevSp || 0)) / Math.max(dt, 1e-4);
    anim.prevYaw = P.yaw; anim.prevSp = sp;
    anim.lean = damp(anim.lean || 0, P.grounded ? clamp(-turn * sp * 0.02, -0.35, 0.35) : 0, 6, dt);
    anim.accLean = damp(anim.accLean || 0, P.grounded ? clamp(accel * 0.025, -0.25, 0.2) : 0, 6, dt);
    anim.airT = P.grounded ? 0 : (anim.airT || 0) + dt;
    anim.brace = P.brace;
    const N = nodes;

    for (const j of jointList) j.rotation.set(0, 0, 0);

    const sw = Math.sin(phase), cw = Math.cos(phase);
    const breath = Math.sin(t * 1.6);
    const rising = clamp(P.vel.y / TUNE.jumpV, -1, 1);

    // Pelvis, the four back joints, neck and head.
    N.pelvis.rotation.set(0.06 * run * gait + 0.12 * sprint + 0.4 * cr - 0.12 * air + anim.accLean + 0.12 * anim.brace,
      -0.14 * sw * gait * (1 - 0.4 * walk), 0.05 * cw * gait + anim.lean);
    for (let i = 1; i <= 4; i++) {
      N['spine' + i].rotation.set(
        0.035 * run * gait + 0.04 * sprint + 0.075 * cr + 0.012 * breath * (i > 1 ? 1 : 0),
        0.075 * sw * gait,
        -0.0125 * cw * gait);
    }
    const lookIdle = 0.18 * Math.sin(t * 0.45) * (1 - gait) * (1 - air);
    N.neck.rotation.set(-0.3 * cr - 0.07 * run * gait, -0.08 * sw * gait + lookIdle * 0.4, 0);
    N.head.rotation.set(-0.3 * cr - 0.07 * run * gait + 0.12 * air * rising, -0.08 * sw * gait + lookIdle * 0.6, 0);
    // The head turns toward where the camera looks, or toward the camera when it is in front of you.
    const cy = C.player === 0 ? cam.yaw : P.yaw + Math.PI, camF = cy + Math.PI;   // only player one follows the camera with her eyes
    let dl = Math.atan2(Math.sin(camF - P.yaw), Math.cos(camF - P.yaw));
    if (Math.abs(dl) > 2.2) dl = Math.atan2(Math.sin(cy - P.yaw), Math.cos(cy - P.yaw));
    let pitchTo = 0;
    const lt = lookTarget();   // something worth looking at nearby wins over the camera
    if (lt) {
      dl = Math.atan2(Math.sin(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw), Math.cos(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw));
      pitchTo = clamp(Math.atan2(lt.y - (P.visY + 1.6), Math.hypot(lt.x - P.pos.x, lt.z - P.pos.z)), -0.6, 0.6);
    }
    anim.look = damp(anim.look || 0, clamp(dl, -1.1, 1.1) * (1 - 0.7 * gait), 4, dt);
    anim.lookUp = damp(anim.lookUp || 0, pitchTo * (1 - 0.5 * gait), 4, dt);
    N.neck.rotation.y += anim.look * 0.4;
    N.head.rotation.y += anim.look * 0.45;
    N.neck.rotation.x -= anim.lookUp * 0.4;
    N.head.rotation.x -= anim.lookUp * 0.5;

    for (const [S, s] of SIDES) {
      const q = s > 0 ? phase : phase + Math.PI;
      const sn = Math.sin(q), cs = Math.cos(q);

      // Leg: hip, knee, ankle, ball of the foot, toes.
      const A = (0.42 + 0.38 * run) * gait * (1 - 0.4 * cr);
      let thigh = -A * sn - 0.12 * run * gait - 1.15 * cr;
      let knee = 0.08 * gait + (0.75 + 0.75 * run + 0.5 * sprint) * (1 - 0.55 * walk) * gait * Math.pow(Math.max(0, cs), 1.2) + 2.0 * cr;
      thigh -= 0.25 * sprint * Math.max(0, -sn);   // high knees
      const ap = airLegs(s, rising, t);
      thigh = lerp(thigh, ap[0], air);
      knee = lerp(knee, ap[1], air);
      let ankle = clamp(-(thigh + knee) * lerp(0.62, 1, cr), -0.95, 0.7);
      ankle = lerp(ankle, 0.45, air);
      const heelLift = Math.max(0, thigh + knee + ankle);
      const ballBend = lerp(-heelLift * 0.9, 0.25, air);
      N['pelvisSide' + S].rotation.set(thigh * 0.06, 0, s * 0.04 * cs * gait);
      N['hip' + S].rotation.set(thigh, 0, s * (0.02 + 0.06 * cr));
      N['knee' + S].rotation.x = knee;
      N['ankle' + S].rotation.x = ankle;
      N['foot' + S].rotation.x = ballBend;
      for (let i = 1; i <= 5; i++) {
        const wiggle = 0.05 * Math.sin(t * 2.1 + i * 1.3 + s) * (1 - gait);
        N['toe' + i + 'a' + S].rotation.set(ballBend * 0.25 + wiggle, s * (i - 3) * 0.03, 0);
        N['toe' + i + 'b' + S].rotation.x = 0.12 + 0.35 * air + heelLift * 0.2;
      }

      // Arm: collar bone, shoulder, elbow, wrist, then every finger joint. Arms swing against the legs.
      const armA = (0.3 + 0.55 * run + 0.3 * sprint) * gait * (1 - 0.3 * walk);
      const swing = armA * s * sw;
      N['clavicle' + S].rotation.set(0, swing * 0.18, s * (0.03 * breath + 0.25 * air));
      N['scapula' + S].rotation.set(0, swing * 0.15, s * 0.02 * breath);   // the blade glides round the ribs with the swing
      N['shoulder' + S].rotation.set(
        lerp(swing - 0.08 * run * gait - 0.25 * cr + 0.95 * anim.crouch * (1 - gait) - 0.55 * (anim.land || 0), airArm(s, rising, t), air),   // crouched still: arms swing back, loaded to jump
        0,
        s * (0.09 + 0.05 * run * gait + 0.12 * cr + 0.75 * air + anim.balance * (1.25 + 0.12 * Math.sin(t * 2.3 + s))));
      N['elbow' + S].rotation.x = -(0.18 + (0.25 + 0.95 * run + 0.3 * sprint) * gait * (1 - 0.6 * walk) + 0.3 * gait * Math.max(0, -s * sw) + 0.55 * cr + 0.5 * air);
      N['wrist' + S].rotation.set(-0.08, 0, -s * 0.1);
      const curl = 0.22 + 0.95 * run * gait + 0.25 * cr + 0.07 * Math.sin(t * 1.3 + s * 2) + (P.jumpKind === 'high' || P.jumpKind === 'stand' ? 0.8 * air : 0);   // fists in the air
      FINGERS.forEach(([n], i) => {
        const c = curl * (1 + i * 0.1);
        N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
        N[n + '2' + S].rotation.z = -s * c * 1.1;
        N[n + '3' + S].rotation.z = -s * c * 0.7;
      });
      N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
      N['thumb2' + S].rotation.x = curl * 0.45;
      N['thumb3' + S].rotation.x = curl * 0.45;
    }
    if (anim.brace > 0.02 && !P.carry) {   // hands flat on the wall (or the crate you are pushing)
      const b = anim.brace;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(N['shoulder' + S].rotation.x, -1.45, b), 0, lerp(N['shoulder' + S].rotation.z, s * 0.25, b));
        N['elbow' + S].rotation.x = lerp(N['elbow' + S].rotation.x, -0.4, b);
        N['wrist' + S].rotation.x = 0.9 * b;
        curlFingers(S, s, 0.1);
      }
    }
    if (P.teeter) {   // wobbling at the edge: arms windmill, one foot comes up
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.5 + 1.4 * Math.sin(t * 9 + (s > 0 ? 0 : Math.PI)), 0, s * 1.0);
        N['elbow' + S].rotation.x = -0.2;
      }
      N.pelvis.rotation.x += 0.15 * Math.sin(t * 4.5);
      N.hipR.rotation.x = -0.35; N.kneeR.rotation.x = 0.6;
    }
    if (P.carry) {   // arms out front, holding it
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.15, 0, s * 0.35);
        N['elbow' + S].rotation.x = -0.55;
        N['wrist' + S].rotation.set(0, 0, 0);
        curlFingers(S, s, 0.4);
      }
    }

    plantFeet(dt);
  }

  // Leg and arm angles in the air, by the kind of jump: [thigh, knee] and the shoulder swing.
  function airLegs(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') { const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI); return [lerp(-0.6, -1.7, k), lerp(0.9, 2.3, k)]; }
    if (anim.airT > 0.8 && P.vel.y < -9) return [-0.6 + 0.6 * Math.sin(t * 10 + s * 1.6), 0.8 + 0.5 * Math.sin(t * 10 + s * 1.6 + 1)];   // flailing
    switch (P.jumpKind) {
      case 'run': return lead ? [-1.1 + 0.2 * rising, 1.0] : [0.45, 1.5];
      case 'long': {   // run in the air, then both legs out front for the landing
        if (rising < -0.4) return [-1.35, 0.35];
        const q = t * 9 + (s > 0 ? 0 : Math.PI);
        return [-0.5 - 0.6 * Math.sin(q), 0.9 + 0.6 * Math.max(0, Math.cos(q))];
      }
      case 'high': {   // pushed out straight at take-off, tucked tight at the top, feet reaching forward to land
        const tk = clamp(1 - Math.abs(rising) * 1.2, 0, 1), reach = clamp(-rising * 1.6 - 0.3, 0, 1);
        return [lerp(-1.3 * tk - 0.2, -1.25, reach), lerp(0.2 + 1.9 * tk, 0.7, reach)];
      }
      default: return [(s > 0 ? -0.8 : -0.2) + 0.25 * rising, s > 0 ? 1.25 : 0.6];
    }
  }
  function airArm(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') return -2.4 * Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI) - 0.4;
    if (anim.airT > 0.8 && P.vel.y < -9) return -(t * 12 + (s > 0 ? 0 : Math.PI)) % (Math.PI * 2);   // windmilling
    switch (P.jumpKind) {
      case 'run': return lead ? 0.6 : -0.9;
      case 'long': return rising < -0.4 ? -1.2 : -1.3 + 1.2 * Math.sin(t * 9 + (s > 0 ? Math.PI : 0));
      // The arm-swing jump (after Marey's photographs): arms drive up through take-off, overhead at the top,
      // then swing forward to meet the landing.
      case 'high': return rising > 0 ? lerp(-2.9, -2.4, rising) : lerp(-2.9, -1.2, clamp(-rising * 1.5, 0, 1));
      default: return rising > 0 ? -0.6 - 1.3 * rising : lerp(-1.4, -1.0, clamp(-rising, 0, 1));
    }
  }

  // Ran into something: hands up to the face, rocking back a step.
  function poseStagger(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.3 * k;
    N.neck.rotation.x = -0.3 * k; N.head.rotation.set(-0.2 * k, 0.2 * Math.sin(t * 20) * k, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-1.3 * k, 0, s * 0.2 * k);
      N['elbow' + S].rotation.x = -2.1 * k;
      curlFingers(S, s, 0.3);
    }
    N.hipR.rotation.x = 0.35 * k; N.kneeR.rotation.x = 0.4 * k; N.hipL.rotation.x = -0.2 * k;
    plantFeet(dt);
  }
  // Flat on your back: fall (0-0.45 s), lie there dazed (to 1.4 s), sit up and get to your feet (to 2.4 s).
  function poseKnockdown(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    if (tt < 0.45) {
      const f = smooth(tt / 0.45);
      N.pelvis.rotation.x = -1.5 * f;
      pelvisY = lerp(1.0, 0.16, f);
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-2.2 * (1 - f) - 0.5, 0, s * (0.5 + 0.8 * f));
        N['elbow' + S].rotation.x = -0.5;
        N['hip' + S].rotation.set(-0.5 * f, 0, s * 0.2 * f);
        N['knee' + S].rotation.x = 0.4 * f;
      }
    } else if (tt < 1.4) {
      N.pelvis.rotation.x = -Math.PI / 2;
      pelvisY = 0.14;
      N.neck.rotation.y = 0.4 * Math.sin(t * 3); N.head.rotation.y = 0.3 * Math.sin(t * 3);   // seeing stars
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-0.2, 0, s * 1.2);
        N['elbow' + S].rotation.x = -0.3;
        N['hip' + S].rotation.set(0, 0, s * 0.25);
        curlFingers(S, s, 0.2);
      }
    } else {
      const g = clamp((tt - 1.4) / 1.0, 0, 1);
      if (g < 0.5) {   // sit up, knees up, hands behind
        const k = smooth(g / 0.5);
        N.pelvis.rotation.x = lerp(-Math.PI / 2, -0.35, k);
        pelvisY = lerp(0.14, 0.2, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.6 * k, 0, s * 0.15);
          N['knee' + S].rotation.x = 2.1 * k;
          N['shoulder' + S].rotation.set(0.6 * k - 0.2 * (1 - k), 0, s * lerp(1.2, 0.3, k));
          N['elbow' + S].rotation.x = -0.2;
        }
      } else {   // push up to standing
        const k = smooth((g - 0.5) / 0.5);
        N.pelvis.rotation.x = lerp(-0.35, 0, k) + 0.4 * Math.sin(k * Math.PI);
        pelvisY = lerp(0.2, 1.0, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(lerp(-1.6, 0, k), 0, s * 0.15 * (1 - k));
          N['knee' + S].rotation.x = lerp(2.1, 0.05, k);
          N['ankle' + S].rotation.x = -0.4 * Math.sin(k * Math.PI);
          N['shoulder' + S].rotation.set(lerp(0.6, 0, k), 0, s * lerp(0.3, 0.09, k));
        }
      }
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Face down: push up onto your knees, bring a foot forward, stand.
  function poseGetupFront(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    const a = smooth(clamp((tt - 0.3) / 0.6, 0, 1)), b2 = smooth(clamp((tt - 0.9) / 0.5, 0, 1)), c = smooth(clamp((tt - 1.4) / 0.8, 0, 1));
    N.pelvis.rotation.x = lerp(lerp(Math.PI / 2, 0.25, a), 0, c);
    pelvisY = lerp(lerp(lerp(0.13, 0.5, a), 0.56, b2), 1.0, c);
    N.neck.rotation.x = lerp(-0.6, 0, a);
    for (const [S, s] of SIDES) {
      const front = s > 0;   // the left foot comes forward
      N['shoulder' + S].rotation.set(lerp(lerp(-1.1, -0.3, a), 0, c), 0, s * lerp(0.45, 0.09, a));
      N['elbow' + S].rotation.x = lerp(lerp(-1.5, -0.1, a), -0.18, c);
      N['hip' + S].rotation.x = lerp(front ? lerp(-0.25 * a, -1.5, b2) : -0.25 * a + 0.1 * b2, 0, c);
      N['knee' + S].rotation.x = lerp(lerp(0.1, 1.6, a), 0.05, c);
      N['ankle' + S].rotation.x = front ? lerp(0, 0.1, b2) * (1 - c) : lerp(0.5, 0, c);
      curlFingers(S, s, 0.2);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Speed vault: a hand on the top, legs tucked and swung to the side.
  // On a pole: arms round it, legs gripping, hands sliding as she climbs.
  function posePole(dt, t) {
    const N = nodes, o = P.pole;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw; N.pelvis.position.y = 1.0;
    N.pelvis.rotation.x = -0.15;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-0.9, 0, s * 0.25); N['knee' + S].rotation.x = 1.3; N['ankle' + S].rotation.x = -0.3;
      N['shoulder' + S].rotation.set(-2.2, 0, s * 0.15); N['elbow' + S].rotation.x = -0.6;
    }
    rig.updateMatrixWorld(true);
    const climb = Math.sin(o.y * 4);
    for (const [S, s] of SIDES) {
      reachHand(S, new T.Vector3(o.p.x, P.pos.y + (1.6 + 0.15 * s * climb) * HERO_K, o.p.z), 1);
      curlFingers(S, s, 1.2);
    }
  }
  // Swinging on a bar: arms straight up, the body a pendulum; a little pike on the forward swing.
  function poseBar(dt, t) {
    const N = nodes, o = P.bar;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.rotation.order = 'YXZ';
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(-o.th, Math.atan2(o.nx, o.nz), 0); N.pelvis.position.y = 1.0;
    const pike = clamp(o.w * 0.25, -0.6, 0.6);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-3.05, 0, s * 0.12); N['elbow' + S].rotation.x = -0.05;
      N['hip' + S].rotation.x = -Math.max(0, pike) * 0.9 + Math.max(0, -pike) * 0.4; N['knee' + S].rotation.x = 0.1 + Math.max(0, -pike) * 0.5;
      N['ankle' + S].rotation.x = 0.5;
    }
    rig.updateMatrixWorld(true);
    const b = o.b, hx = b.alongX ? b.x + o.along : b.x, hz = b.alongX ? b.z : b.z + o.along;
    for (const [S, s] of SIDES) {
      const lat = s * 0.2;
      reachHand(S, new T.Vector3(hx + (b.alongX ? lat : 0), b.y, hz + (b.alongX ? 0 : lat)), 1);
      curlFingers(S, s, 1.3);
    }
  }
  // Hanging from a ledge by the fingertips: arms up, hands on the edge, legs hanging (and swinging a little as she shimmies).
  function poseHang(dt, t) {
    const N = nodes, h = P.hang, sh = Math.sin(h.phase * 2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
    N.pelvis.rotation.set(-0.08, 0, 0.05 * sh);
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.3;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(0.15 + 0.2 * Math.sin(t * 1.3 + s), 0, s * 0.05 * sh);
      N['knee' + S].rotation.x = 0.25 + 0.15 * Math.sin(t * 1.3 + s + 1);
      N['ankle' + S].rotation.x = 0.4;
      N['shoulder' + S].rotation.set(-2.9, 0, s * 0.18);
      N['elbow' + S].rotation.x = -0.15;
    }
    rig.updateMatrixWorld(true);
    const rx = h.nz, rz = -h.nx;   // along the face (her left)
    for (const [S, s] of SIDES) {   // hands onto the edge, hand over hand while shimmying
      const lat = s * (0.22 + 0.06 * Math.sin(h.phase * 2 + (s > 0 ? 0 : Math.PI)));
      const tgt = new T.Vector3(P.pos.x - h.nx * (TUNE.radius - 0.02) + rx * lat, h.s.y1 + 0.02, P.pos.z - h.nz * (TUNE.radius - 0.02) + rz * lat);
      reachHand(S, tgt, 1);
      N['wrist' + S].rotation.x = 0.6;
      curlFingers(S, s, 1.3);
    }
  }
  // Running along a wall: the normal run, leaning off the wall, the inside arm out for balance.
  function poseWallRun(dt, t) {
    const w = P.wallrun, g = P.grounded;
    anim.inWallRun = true; P.grounded = true;
    try { pose(dt, t); } finally { P.grounded = g; anim.inWallRun = false; }
    rig.rotation.z = 0;
    nodes.pelvis.rotation.z += -w.side * 0.45;
    nodes.spine3.rotation.z += -w.side * 0.12;
    const S = w.side > 0 ? 'L' : 'R', s = S === 'L' ? 1 : -1;
    nodes['shoulder' + S].rotation.set(-0.4, 0, s * 1.3);
  }
  function poseVault(dt, t) {
    const N = nodes, k = clamp(P.vault.t / P.vault.dur, 0, 1), w = Math.sin(k * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    if (P.vault.kong) {   // kong: dive forward onto both hands, legs tucked through, push off
      const plant = clamp(k / 0.45, 0, 1), push = clamp((k - 0.45) / 0.55, 0, 1);
      N.pelvis.rotation.set(1.1 * w, 0, 0);
      for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
      N.neck.rotation.x = -0.6 * w; N.head.rotation.x = -0.5 * w;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(-2.2, -0.9, push) * w - 0.3 * (1 - w), 0, s * 0.2);
        N['elbow' + S].rotation.x = -0.1; N['wrist' + S].rotation.x = 1.1 * plant * (1 - push);
        N['hip' + S].rotation.set(-1.9 * w, 0, -s * 0.15); N['knee' + S].rotation.x = 2.1 * w;
        curlFingers(S, s, 0.1);
      }
      rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(1.0, 0.75, w);
      return;
    }
    N.pelvis.rotation.set(0.35 * w, 0.4 * w, -0.3 * w);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.05 * w;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.3 * w, 0, -0.6 * w);
      N['knee' + S].rotation.x = 1.6 * w;
    }
    N.shoulderL.rotation.set(-0.5 * w, 0, 0.1); N.elbowL.rotation.x = -0.1; N.wristL.rotation.x = 0.9 * w;   // hand on the top
    N.shoulderR.rotation.set(-0.8 * w, 0, -1.0 * w); N.elbowR.rotation.x = -0.4;
    curlFingers('L', 1, 0.1); curlFingers('R', -1, 0.3);
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.85, w);
  }
  // Hero landing: down on the left knee, right foot planted, right fist on the ground, then up.
  function poseHeroLand(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), d = k < 0.7 ? 1 : 1 - smooth((k - 0.7) / 0.3);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(0.55 * d, 0.15 * d, 0);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * d;
    N.neck.rotation.x = lerp(0.3, -0.5, smooth(clamp((k - 0.35) / 0.3, 0, 1))) * d; N.head.rotation.x = -0.2 * d;
    N.hipL.rotation.set(-0.2 * d, 0, 0.1 * d); N.kneeL.rotation.x = 2.2 * d; N.ankleL.rotation.x = 0.6 * d; N.footL.rotation.x = 0.6 * d;   // knee down
    N.hipR.rotation.set(-1.6 * d, 0, -0.15 * d); N.kneeR.rotation.x = 1.9 * d; N.ankleR.rotation.x = -0.2 * d;   // foot planted
    N.shoulderR.rotation.set(-0.9 * d, 0, -0.25 * d); N.elbowR.rotation.x = -0.2 * d; curlFingers('R', -1, 1.4);   // fist down
    N.shoulderL.rotation.set(0.7 * d, 0, 0.55 * d); N.elbowL.rotation.x = -0.5 * d; curlFingers('L', 1, 0.3);   // arm back
    plantFeet(dt);
  }
  // Front kick with the right leg.
  function poseKick(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const wind = clamp(tt / 0.15, 0, 1), strike = clamp((tt - 0.15) / 0.12, 0, 1), back = clamp((tt - 0.3) / 0.2, 0, 1);
    const hip = lerp(lerp(0, 0.4, wind), -1.6, strike) * (1 - back);
    const knee = lerp(lerp(0, 1.3, wind), 0.1, strike) * (1 - back);
    N.hipR.rotation.x = hip; N.kneeR.rotation.x = knee; N.ankleR.rotation.x = 0.4 * strike * (1 - back);
    N.pelvis.rotation.x = -0.18 * strike * (1 - back);
    N.hipL.rotation.x = 0.1; N.kneeL.rotation.x = 0.15;
    N.shoulderL.rotation.set(-0.6, 0, 0.3); N.shoulderR.rotation.set(0.6 * strike * (1 - back), 0, -0.4);
    N.elbowL.rotation.x = -1.2; N.elbowR.rotation.x = -1.0;
    curlFingers('L', 1, 1); curlFingers('R', -1, 1);
    plantFeet(dt);
  }
  // Skidding to a stop: leaning back, front heel dug in, arms out.
  function poseSkid(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI * 0.5 + 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.35 * k;
    N.hipL.rotation.x = -0.7 * k; N.kneeL.rotation.x = 0.15; N.ankleL.rotation.x = -0.35 * k;
    N.hipR.rotation.x = 0.25 * k; N.kneeR.rotation.x = 0.9 * k;
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.set(-0.4, 0, s * 0.9 * k); N['elbow' + S].rotation.x = -0.4; }
    plantFeet(dt);
  }

  // The nearest thing worth a look: the dog, the ocelot, a creature, or something rolling past.
  const lookPos = new T.Vector3();
  function lookTarget() {
    let best = null, bd = Infinity;
    const fwdX = Math.sin(P.yaw), fwdZ = Math.cos(P.yaw);
    const consider = (x, y, z, range) => {
      const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.8 || d > range || (dx * fwdX + dz * fwdZ) / d < -0.3) return;
      if (d < bd) { bd = d; best = { x, y, z }; }
    };
    for (const f of LOOKS) f(C, consider);   // the dog, the ocelot, creatures, things rolling past: each says where it is
    for (const o of gb.character.ALL) if (o !== C && !o.off && o.nodes.head) { lookPos.setFromMatrixPosition(o.nodes.head.matrixWorld); consider(lookPos.x, lookPos.y, lookPos.z, 6); }
    return best;
  }

  // Plant whichever foot is lowest on the ground. This is what makes the hips bob and the crouch sink.
  /* Shoulder rhythm, run after every human pose: as an arm rises, part of the lift comes from the shoulder blade
     rotating upward and the collar bone lifting (roughly 1 degree of blade for every 2 at the shoulder socket, as in a
     real shoulder), and a forward reach slides the blade round the ribs. The socket gives up the same amount, so the
     arm ends up where the pose put it. Twisting the wrist is shared with the forearm, where the palm really turns. */
  function shoulderRhythm() {
    if (RD.on || P.form !== 'human') return;
    const N = nodes;
    for (const [S, s] of SIDES) {
      const sh = N['shoulder' + S], sc = N['scapula' + S], cl = N['clavicle' + S];
      const abd = Math.max(0, sh.rotation.z * s), flex = Math.max(0, -sh.rotation.x);
      const up = 0.33 * abd, lift = 0.12 * Math.max(0, abd - 1.3);
      sc.rotation.z += s * up; cl.rotation.z += s * lift; sh.rotation.z -= s * (up + lift);
      const fwd = 0.25 * Math.min(flex, 1.6);
      sc.rotation.y -= s * fwd * 0.6; sc.rotation.z += s * 0.15 * Math.max(0, flex - 1.2);
      sh.rotation.z -= s * 0.15 * Math.max(0, flex - 1.2);
      const fa = N['forearm' + S], wr = N['wrist' + S];
      fa.rotation.y += wr.rotation.y * 0.7; wr.rotation.y *= 0.3;
    }
  }

  function plantFeet(dt, lift) {
    const N = nodes;
    rig.position.set(P.pos.x, 0, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0;
    rig.updateMatrixWorld(true);
    let low = Infinity;
    for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]);
    anim.pelvisH = damp(anim.pelvisH, (SOLE - low) / RIG_SCALE, 30, dt);   // world height -> the rig's own units
    N.pelvis.position.y = anim.pelvisH + (lift || 0);
    rig.position.y = P.visY;
  }

  // Forward roll on the ground, front flip in the air: tuck into a ball and turn a full circle.
  function poseRoll(dt, t) {
    const N = nodes, a = P.act, k = clamp(a.t / a.dur, 0, 1);
    const ease = k * k * (3 - 2 * k), tuck = Math.pow(Math.sin(k * Math.PI), 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = ease * Math.PI * 2;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.3 * tuck;
    N.neck.rotation.x = 0.6 * tuck; N.head.rotation.x = 0.3 * tuck;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.9 * tuck, 0, s * 0.15 * tuck);
      N['knee' + S].rotation.x = 2.3 * tuck;
      N['ankle' + S].rotation.x = 0.5 * tuck;
      N['shoulder' + S].rotation.set(-1.3 * tuck, 0, s * 0.25 * tuck);
      N['elbow' + S].rotation.x = -1.7 * tuck;
      curlFingers(S, s, tuck);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, a.type === 'roll' ? 0.5 : 0.9, tuck);
  }

  // Baseball slide: lean back, lead leg out straight, trailing leg folded under.
  function poseSlide(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.75 * w;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
    N.neck.rotation.x = 0.35 * w;
    N.hipL.rotation.x = -0.85 * w; N.kneeL.rotation.x = 0.1 * w; N.ankleL.rotation.x = 0.3 * w;
    N.hipR.rotation.x = -0.15 * w; N.kneeR.rotation.x = 1.9 * w; N.ankleR.rotation.x = 0.5 * w;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(0.6 * w, 0, s * 0.5 * w);
      N['elbow' + S].rotation.x = -0.3 * w;
      curlFingers(S, s, 0.3);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.42, w);
  }

  // Emotes and idle fidgets. Each starts from the relaxed standing pose and blends in and out.
  function poseEmote(dt, t) {
    const N = nodes, e = P.act, tt = e.t, d = EMOTE_DUR[e.name] || Infinity;
    const w = Math.min(1, tt * 3) * Math.min(1, (d - tt) * 3);
    const breath = Math.sin(t * 1.6);
    let seated = 0, lift = 0;   // seated: a fixed pelvis height instead of standing on the feet
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.z = s * 0.09; N['elbow' + S].rotation.x = -0.18; curlFingers(S, s, 0.25); }
    N.spine2.rotation.x = 0.012 * breath;
    switch (e.name) {
      case 'wave':
        N.clavicleR.rotation.z = -0.2;
        N.shoulderR.rotation.set(-0.25, 0, -2.55);
        N.elbowR.rotation.x = -0.35 - 0.45 * (0.5 + 0.5 * Math.sin(tt * 11));
        N.wristR.rotation.z = 0.2 * Math.sin(tt * 11);
        curlFingers('R', -1, 0.05);
        N.neck.rotation.y = -0.15; N.head.rotation.z = -0.12;
        break;
      case 'cheer': {
        const hop = Math.max(0, Math.sin(tt * 7));
        lift = 0.16 * hop;
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.25;
          N['shoulder' + S].rotation.set(-0.3, 0, s * 2.75);
          N['elbow' + S].rotation.x = -0.35;
          curlFingers(S, s, 1.2);
          N['knee' + S].rotation.x = 0.25 * (1 - hop);
          N['ankle' + S].rotation.x = 0.5 * hop;
        }
        N.head.rotation.x = -0.35;
        break;
      }
      case 'dance': {
        const b = tt * Math.PI * 4, sway = Math.sin(b / 2), bob = Math.abs(Math.sin(b));   // two beats a second
        N.pelvis.rotation.set(0.05, 0.3 * sway, 0.12 * sway);
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(0.02, -0.06 * sway, -0.05 * sway);
        N.neck.rotation.set(0.15 * Math.sin(b), 0, 0.1 * sway);
        for (const [S, s] of SIDES) {
          const ph = s > 0 ? sway : -sway;
          N['hip' + S].rotation.set(-0.3 - 0.2 * bob, 0, s * 0.12);
          N['knee' + S].rotation.x = 0.55 + 0.35 * bob;
          N['ankle' + S].rotation.x = -0.25 - 0.15 * bob;
          N['shoulder' + S].rotation.set(-1.0 - 0.9 * ph, 0, s * 0.45);
          N['elbow' + S].rotation.x = -1.5 + 0.4 * ph;
          curlFingers(S, s, 0.9);
        }
        break;
      }
      case 'point':
        N.shoulderR.rotation.set(-1.5, 0, -0.05);
        N.elbowR.rotation.x = -0.05;
        curlFingers('R', -1, 1.2);
        N.index1R.rotation.set(0, 0, 0); N.index2R.rotation.z = 0; N.index3R.rotation.z = 0;
        N.shoulderL.rotation.set(0.25, -0.6, 0.75); N.elbowL.rotation.x = -1.6;   // other hand on the hip
        N.pelvis.rotation.y = 0.1;
        break;
      case 'bow': {
        const a = Math.sin(Math.min(1, tt / d) * Math.PI);
        N.pelvis.rotation.x = 0.35 * a;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.18 * a;
        N.neck.rotation.x = 0.25 * a;
        N.hipL.rotation.x = -0.35 * a; N.hipR.rotation.x = -0.35 * a;   // keeps the legs upright under the tipped pelvis
        N.shoulderR.rotation.set(-0.7, 0.6, -0.2); N.elbowR.rotation.x = -1.7;   // hand across the belly
        N.shoulderL.rotation.set(0.45, 0, 0.15); N.elbowL.rotation.x = -1.2;    // hand behind the back
        break;
      }
      case 'sit':   // cross-legged on the floor
        seated = 0.17;
        N.pelvis.rotation.x = -0.1;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.06;
        N.neck.rotation.x = 0.05 + 0.02 * breath;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.45, -s * 0.45, s * 0.85);
          N['knee' + S].rotation.x = 2.35;
          N['ankle' + S].rotation.x = 0.4;
          N['shoulder' + S].rotation.set(-0.55, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.55;
          N['wrist' + S].rotation.x = 0.3;
          curlFingers(S, s, 0.4);
        }
        break;
      case 'lie':   // on the back, hands behind the head, one knee up
        seated = 0.13;
        N.pelvis.rotation.x = -Math.PI / 2;
        N.spine1.rotation.x = -0.02 * breath;
        N.neck.rotation.x = 0.35;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-0.2, 0, s * 2.7);
          N['elbow' + S].rotation.x = -2.3;
          curlFingers(S, s, 0.3);
        }
        N.hipR.rotation.x = -0.9; N.kneeR.rotation.x = 1.7; N.ankleR.rotation.x = -0.4;
        N.ankleL.rotation.x = 0.5;
        break;
      case 'tpose':   // every joint at zero, arms straight out: the rig's reference pose
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.z = s * Math.PI / 2;
          N['elbow' + S].rotation.x = 0;
          curlFingers(S, s, 0);
        }
        N.spine2.rotation.x = 0;
        break;
      case 'stretch':
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = -0.05;
        N.neck.rotation.x = -0.3;
        lift = 0.04;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-2.9, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.3;
          N['ankle' + S].rotation.x = 0.35;
          curlFingers(S, s, 0.6);
        }
        break;
      case 'lookHand':
        N.shoulderR.rotation.set(-1.1, 0, -0.2);
        N.elbowR.rotation.x = -1.6;
        curlFingers('R', -1, 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(tt * 3)));
        N.neck.rotation.set(0.2, -0.25, 0); N.head.rotation.x = 0.45;
        break;
      case 'mine':
        for (const [n, r] of Object.entries(SAVED.human || {})) if (N[n]) N[n].rotation.set(r[0], r[1], r[2]);
        break;
      case 'pet': {   // squat down and stroke the dog's head
        const stroke = Math.sin(tt * 6);
        N.pelvis.rotation.x = 0.25;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.1;
        N.neck.rotation.x = 0.3;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.75, 0, s * 0.25); N['knee' + S].rotation.x = 2.35; N['ankle' + S].rotation.x = -0.75;
        }
        N.shoulderR.rotation.set(-1.05 + 0.12 * stroke, 0, -0.15); N.elbowR.rotation.x = -0.35; N.wristR.rotation.x = 0.4;
        curlFingers('R', -1, 0.15);
        N.shoulderL.rotation.set(-0.5, 0, 0.3); N.elbowL.rotation.x = -1.2;   // forearm resting on the knee
        break;
      }
      case 'throw': {   // overarm throw: arm back, then whip forward
        const k = clamp(tt / d, 0, 1), a = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65;
        N.pelvis.rotation.y = 0.4 * (1 - 2 * k);
        N.spine3.rotation.y = 0.3 * (1 - 2 * k);
        N.shoulderR.rotation.set(lerp(-0.4, -2.7, a), 0, -0.4); N.elbowR.rotation.x = -1.4 * a - 0.2;
        N.shoulderL.rotation.set(-0.9 * a, 0, 0.4);
        N.hipL.rotation.x = -0.35; N.kneeL.rotation.x = 0.2; N.hipR.rotation.x = 0.2;
        curlFingers('R', -1, 0.9 * a);
        break;
      }
      case 'pant': {   // hands on knees, getting your breath back
        const br = Math.sin(t * 7);
        N.pelvis.rotation.x = 0.5;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 + 0.03 * br;
        N.neck.rotation.x = -0.35; N.head.rotation.x = -0.2;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.x = -0.5; N['knee' + S].rotation.x = 0.45; N['ankle' + S].rotation.x = -0.1;
          N['shoulder' + S].rotation.set(-0.95, 0, s * 0.2); N['elbow' + S].rotation.x = -0.2; curlFingers(S, s, 0.5);
        }
        break;
      }
      case 'fan': {   // after a long-exposure photo of a fan dancer: wide open, one arm overhead, a hand behind the head, turning
        const KEYS = [
          { pelvis: [0, 0.5, 0], spine3: [-0.08, 0.15, 0], neck: [0.1, 0.2, 0.1], shoulderL: [0.15, 0, 1.55], shoulderR: [0.15, 0, -1.4], elbowL: [-0.1, 0, 0], elbowR: [-0.2, 0, 0],
            wristL: [0, 0, 0.4], wristR: [0, 0, -0.5], hipL: [0.35, 0, 0.1], kneeL: [0.4, 0, 0], ankleL: [0.5, 0, 0], hipR: [-0.1, 0, -0.05], kneeR: [0.15, 0, 0] },
          { pelvis: [0, -0.15, 0], spine3: [-0.2, -0.1, 0], neck: [-0.45, 0, 0], shoulderR: [-0.2, 0, -2.95], elbowR: [-0.05, 0, 0], wristR: [0.3, 0, 0],
            shoulderL: [0.5, 0, 0.7], elbowL: [-0.3, 0, 0], wristL: [0, 0, 0.6], hipL: [-0.2, 0, 0], kneeL: [0.6, 0, 0], ankleL: [0.7, 0, 0], ankleR: [0.6, 0, 0] },
          { pelvis: [0, -0.55, 0], spine3: [0.06, -0.2, 0.08], neck: [0.2, -0.3, -0.15], shoulderL: [-0.6, 0, 2.5], elbowL: [-2.3, 0, 0], wristL: [0.3, 0, 0],
            shoulderR: [-0.1, 0.2, -1.35], elbowR: [-0.25, 0, 0], wristR: [0, 0, -0.7], hipR: [0.3, 0, -0.1], kneeR: [0.35, 0, 0], ankleR: [0.4, 0, 0], kneeL: [0.2, 0, 0] }];
        const u = tt / 1.8, i0 = Math.floor(u) % 3, i1 = (i0 + 1) % 3, f = smooth(u - Math.floor(u));
        const names = new Set(Object.keys(KEYS[0]).concat(Object.keys(KEYS[1]), Object.keys(KEYS[2])));
        for (const n of names) {
          const a = KEYS[i0][n] || [0, 0, 0], b = KEYS[i1][n] || [0, 0, 0];
          N[n].rotation.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f));
        }
        for (const [S, s] of SIDES) { curlFingers(S, s, 0.15); FINGERS.forEach(([n], k) => { N[n + '1' + S].rotation.z = s * (k - 1.5) * 0.12; }); }   // fingers fanned
        break;
      }
      case 'lounge':   // after a druid lounging in a tree: leaning back on one elbow, a hand behind the head, one knee up
        seated = 0.2;
        N.pelvis.rotation.x = -0.6;
        N.spine2.rotation.x = 0.05 + 0.015 * breath; N.spine4.rotation.x = 0.1;
        N.neck.rotation.set(0.4, 0.25, 0.12);
        N.shoulderR.rotation.set(-0.3, 0, -2.6); N.elbowR.rotation.x = -2.3; curlFingers('R', -1, 0.3);   // hand behind the head
        N.shoulderL.rotation.set(0.75, 0, 0.35); N.elbowL.rotation.x = -0.9; N.wristL.rotation.x = -0.9; curlFingers('L', 1, 0.1);   // propped on the elbow
        N.hipL.rotation.set(-1.75, 0, 0.15); N.kneeL.rotation.x = 2.0; N.ankleL.rotation.x = -0.2;   // knee up
        N.hipR.rotation.set(-1.0, 0.1, -0.05); N.kneeR.rotation.x = 0.25 + 0.06 * Math.sin(t * 0.8); N.ankleR.rotation.x = 0.35;   // the other leg out, idly moving
        break;
      case 'command': {   // after a druid calling on nature: one arm thrust out, palm open, fingers clawed and spread, body twisting into it
        const k = smooth(clamp(tt / 0.3, 0, 1)), shake = 0.03 * Math.sin(tt * 47) * k;
        N.pelvis.rotation.y = -0.25 * k;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.y = -0.1 * k;
        N.neck.rotation.y = -0.15 * k; N.head.rotation.x = -0.1 * k;
        N.clavicleR.rotation.y = 0.2 * k;
        N.shoulderR.rotation.set(-1.45 * k, 0, -0.35 * k); N.elbowR.rotation.x = -0.12 * k; N.wristR.rotation.set(-0.9 * k + shake, 0, 0);
        N.forearmR.rotation.y = 0.9 * k;   // palm turned out
        N.shoulderL.rotation.set(0.6 * k, 0, 0.55 * k); N.elbowL.rotation.x = -0.9 * k; N.wristL.rotation.x = -0.6 * k;
        for (const [S, s] of SIDES) {
          curlFingers(S, s, S === 'R' ? 0.7 * k : 0.5 * k);
          FINGERS.forEach(([n], j) => { N[n + '1' + S].rotation.z = s * (j - 1.5) * 0.25 * k; N[n + '1' + S].rotation.x = -0.35 * k; });
          N['hip' + S].rotation.set(-0.15 * k, 0, s * 0.18 * k); N['knee' + S].rotation.x = 0.3 * k;
        }
        lift = -0.04 * k;
        break;
      }
      case 'shoulders': {   // a slow shoulder roll: up, back, down, forward, twice
        const a = tt / d * Math.PI * 4, k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.set(0, -s * 0.22 * Math.cos(a) * k, s * 0.3 * Math.max(0, Math.sin(a)) * k);   // forward and back, up
          N['scapula' + S].rotation.set(0.25 * Math.sin(a) * k, s * 0.3 * Math.cos(a) * k, -s * 0.15 * Math.sin(a) * k);
          N['shoulder' + S].rotation.set(0.05, 0, s * 0.08);
          N['elbow' + S].rotation.x = -0.15;
          curlFingers(S, s, 0.3);
        }
        N.neck.rotation.x = 0.1 * Math.sin(a) * k; N.head.rotation.x = -0.05 * Math.sin(a) * k;
        N.spine4.rotation.x = -0.06 * Math.cos(a) * k;
        break;
      }
      case 'shrug': {
        const k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.35 * k;
          N['scapula' + S].rotation.set(-0.15 * k, s * 0.2 * k, -s * 0.15 * k);   // blades ride up and in
          N['shoulder' + S].rotation.set(-0.3, 0, s * 0.35);
          N['elbow' + S].rotation.x = -1.5;
          N['wrist' + S].rotation.y = -s * 0.8;
          curlFingers(S, s, 0.1);
        }
        N.head.rotation.z = 0.15 * k; N.neck.rotation.x = -0.1;
        break;
      }
    }
    if (w < 1) for (const j of jointList) { j.rotation.x *= w; j.rotation.y *= w; j.rotation.z *= w; }
    if (seated) {
      rig.position.set(P.pos.x, P.visY, P.pos.z);
      rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(anim.pelvisH, seated, w);
    } else plantFeet(dt, lift * w);
  }

  function curlFingers(S, s, curl) {
    const N = nodes;
    FINGERS.forEach(([n], i) => {
      const c = curl * (1 + i * 0.1);
      N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
      N[n + '2' + S].rotation.z = -s * c * 1.1;
      N[n + '3' + S].rotation.z = -s * c * 0.7;
    });
    N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
    N['thumb2' + S].rotation.x = curl * 0.45;
    N['thumb3' + S].rotation.x = curl * 0.45;
  }

  // Treading water when still; front crawl when moving.
  function poseSwim(dt, t) {
    const N = nodes, sp = Math.hypot(P.vel.x, P.vel.y, P.vel.z);
    anim.swimMove = damp(anim.swimMove || 0, clamp(sp / 1.4, 0, 1), 4, dt);
    anim.phase += dt * Math.PI * 2 * 0.55;
    const m = anim.swimMove, crawl = m > 0.5, ph = anim.phase, tr = t * 2.4;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(lerp(0.15, 1.35, m) + clamp(-P.vel.y * 0.25, -0.4, 0.5) * m, 0.12 * Math.sin(ph) * m, 0);   // nose down to dive
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(lerp(0.02, -0.06, m), 0.05 * Math.sin(ph) * m, 0);
    N.neck.rotation.x = lerp(-0.12, -0.75, m);
    N.head.rotation.x = lerp(-0.1, -0.35, m);
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI);
      if (crawl) {   // each arm turns a full circle, half a turn behind the other
        N['shoulder' + S].rotation.set(-a, 0, s * 0.15);
        N['elbow' + S].rotation.x = -0.3 - 0.6 * Math.max(0, Math.sin(a));
        N['hip' + S].rotation.x = 0.3 * Math.sin(ph * 3 + s * 1.5);
        N['knee' + S].rotation.x = 0.2 + 0.25 * Math.max(0, Math.sin(ph * 3 + s * 1.5));
        N['ankle' + S].rotation.x = 0.7;
      } else {       // sculling hands, slow cycling legs
        N['shoulder' + S].rotation.set(-0.35 + 0.15 * Math.sin(tr), 0.35 * s * Math.sin(tr), s * 0.85);
        N['elbow' + S].rotation.x = -0.9;
        N['wrist' + S].rotation.set(0, 0, -s * 0.3 * Math.sin(tr));
        N['hip' + S].rotation.x = -0.45 + 0.35 * Math.sin(tr * 0.6 + s * 1.6);
        N['knee' + S].rotation.x = 0.9 + 0.4 * Math.cos(tr * 0.6 + s * 1.6);
        N['ankle' + S].rotation.x = 0.3;
      }
      curlFingers(S, s, 0.15);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 1.2, m);
  }

  // Hanging from a zipline: both hands on the handle, legs swinging with the speed.
  function poseZip(dt, t) {
    const N = nodes, v = P.zip.v, sw = Math.sin(t * 2.2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.06 * sw - 0.02 * v;
    for (const [S, s] of SIDES) {
      N['clavicle' + S].rotation.z = s * 0.2;
      N['shoulder' + S].rotation.set(-3.0, 0, s * 0.12);
      N['elbow' + S].rotation.x = -0.15;
      curlFingers(S, s, 1.2);
      N['hip' + S].rotation.x = -0.35 - 0.02 * v - 0.15 * sw * (s > 0 ? 1 : 0.7);
      N['knee' + S].rotation.x = 0.45 + 0.1 * sw;
      N['ankle' + S].rotation.x = 0.4;
    }
    N.neck.rotation.x = -0.15;
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
  }

  // On a climbing wall: hands reach up in turn, feet step up, body close to the wall.
  function poseClimb(dt, t) {
    const N = nodes, ph = P.climb.phase;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.12;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.04;
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.25;
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI), reachUp = 0.5 + 0.5 * Math.sin(a);
      N['clavicle' + S].rotation.z = s * 0.15 * reachUp;
      N['shoulder' + S].rotation.set(-2.3 - 0.5 * reachUp, 0, s * 0.35);
      N['elbow' + S].rotation.x = -1.1 + 0.8 * reachUp;
      N['wrist' + S].rotation.x = -0.3;
      N['hip' + S].rotation.set(-0.35 - 0.7 * (1 - reachUp), 0, s * 0.25);
      N['knee' + S].rotation.x = 0.5 + 1.0 * (1 - reachUp);
      N['ankle' + S].rotation.x = -0.25;
      curlFingers(S, s, 0.9);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0.98;
  }

  // Pulling up onto a ledge: arms push down, a knee comes up onto the edge.
  function poseMantle(dt, t) {
    const N = nodes, k = P.mantle.t, push = Math.sin(Math.min(1, k * 1.3) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.5 * push;
    N.neck.rotation.x = -0.3 * push;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(lerp(-2.6, -0.4, k), 0, s * 0.3);
      N['elbow' + S].rotation.x = -1.2 * push;
      N['hip' + S].rotation.x = s > 0 ? -1.4 * push : -0.3 * push;
      N['knee' + S].rotation.x = s > 0 ? 1.8 * push : 0.6 * push;
      curlFingers(S, s, 0.7);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(0.95, 1.0, k);
  }

  // Sitting astride the mount's back, leaning in with speed and in flight.

  // Two-bone reach: turn the shoulder and elbow so the hand gets to a point (poles, bars, ledges, held items).
  const vI = new T.Vector3(), vJ = new T.Vector3(), vK = new T.Vector3(), qI = new T.Quaternion(), qJ = new T.Quaternion();
  function reachHand(S, target, w) {
    if (w <= 0.001) return;
    const chain = [nodes['elbow' + S], nodes['shoulder' + S]], eff = nodes['hand' + S];
    const before = chain.map((j) => j.quaternion.clone());
    for (let k = 0; k < 6; k++) {
      for (const j of chain) {
        j.updateMatrixWorld(true);
        const jp = j.getWorldPosition(vI), ep = eff.getWorldPosition(vJ.clone());
        const a = ep.sub(jp).normalize(), b = vK.subVectors(target, jp).normalize();
        if (a.dot(b) > 0.9999) continue;
        const dq = qI.setFromUnitVectors(a, b);
        const wq = j.getWorldQuaternion(qJ.clone());
        const pq = j.parent.getWorldQuaternion(new T.Quaternion()).invert();
        j.quaternion.copy(pq.multiply(dq.multiply(wq)));
      }
    }
    if (w < 1) chain.forEach((j, i) => j.quaternion.copy(before[i].slerp(j.quaternion.clone(), w)));
    chain[1].updateMatrixWorld(true);
  }
  /* ---------------------------------------------------------------- RAGDOLL (from greybox v22 12-ragdoll)
     Point masses at the main joints, held together by distance constraints, falling under gravity and bouncing off
     the level. Each frame the skeleton's bones are aimed at the points, so the whole 77-joint rig flops with them. */
  const RD_NODES = ['pelvis', 'spine2', 'spine4', 'neck', 'head', 'headTop', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR',
                    'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'footL', 'footR'];
  const RD_BONES = [['pelvis', 'spine2'], ['spine2', 'spine4'], ['spine4', 'neck'], ['neck', 'head'], ['head', 'headTop'],
                    ['spine4', 'shoulderL'], ['spine4', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'],
                    ['pelvis', 'hipL'], ['pelvis', 'hipR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
  const RD_BRACES = [['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['shoulderL', 'hipL'], ['shoulderR', 'hipR'], ['shoulderL', 'hipR'], ['shoulderR', 'hipL'],
                     ['spine2', 'shoulderL'], ['spine2', 'shoulderR'], ['spine2', 'hipL'], ['spine2', 'hipR'], ['neck', 'shoulderL'], ['neck', 'shoulderR'],
                     ['headTop', 'spine4'], ['pelvis', 'spine4']];
  // Which bone points at which particle when the skeleton is posed from the ragdoll (parents first).
  const RD_AIM = [['spine1', 'spine2', 'spine2'], ['spine2', 'spine3', 'mid'], ['spine3', 'spine4', 'spine4'], ['spine4', 'neck', 'neck'],
                  ['neck', 'head', 'head'], ['head', 'headTop', 'headTop']];
  for (const S of ['L', 'R']) {
    RD_AIM.push(['clavicle' + S, 'scapula' + S, 'shoulder' + S], ['scapula' + S, 'shoulder' + S, 'shoulder' + S], ['shoulder' + S, 'elbow' + S, 'elbow' + S],
                ['elbow' + S, 'forearm' + S, 'wrist' + S], ['forearm' + S, 'wrist' + S, 'wrist' + S],
                ['pelvisSide' + S, 'hip' + S, 'hip' + S], ['hip' + S, 'knee' + S, 'knee' + S], ['knee' + S, 'ankle' + S, 'ankle' + S], ['ankle' + S, 'foot' + S, 'foot' + S]);
  }
  // Each character's ragdoll state (RD while it is bound), with the rest directions of its own bones.
  function newRagdoll(spec) {
    const rest = {};
    for (const d of spec.defs) rest[d.name] = new T.Vector3(d.p[0], d.p[1], d.p[2]).normalize();
    return { on: false, pts: {}, list: [], cons: [], t: 0, still: 0, from: null, restDir: rest };
  }
  const rdTmp = new T.Vector3(), rdTmp2 = new T.Vector3(), rdQ = new T.Quaternion(), rdM = new T.Matrix4();
  function startRagdoll(vx, vy, vz, spin) {
    if (RD.on) return;
    P.tailHang = null; rig.rotation.x = 0;
    if (P.carry) handsBusy();
    P.vault = null; P.climb = null; P.mantle = null; P.zip = null;
    gb.render.scene.updateMatrixWorld();
    const h = 1 / 120;
    RD.pts = {}; RD.list = [];
    for (const n of RD_NODES) {
      const p = new T.Vector3().setFromMatrixPosition(nodes[n].matrixWorld);
      const upper = ['head', 'headTop', 'neck', 'spine4', 'shoulderL', 'shoulderR'].includes(n);
      const l = Math.hypot(vx, vz) || 1;
      const ex = upper ? vx / l * spin : 0, ez = upper ? vz / l * spin : 0;   // spin: the top half goes over faster
      const q = { n, p, o: p.clone().sub(rdTmp.set(vx + ex, vy, vz + ez).multiplyScalar(h)), r: n === 'pelvis' || n.startsWith('spine') ? 0.12 : n.startsWith('head') ? 0.1 : 0.06 };
      RD.pts[n] = q; RD.list.push(q);
    }
    RD.cons = [...RD_BONES.map((c) => [c[0], c[1], 1]), ...RD_BRACES.map((c) => [c[0], c[1], 0.5])].map(([a, b, k]) => ({ a: RD.pts[a], b: RD.pts[b], k, L: RD.pts[a].p.distanceTo(RD.pts[b].p) }));
    RD.on = true; RD.t = 0; RD.still = 0; RD.from = null; RD.impact = Math.hypot(vx, vy, vz);
    P.act = { type: 'ragdoll', t: 0 };
    P.grounded = false;
  }
  function rdCollide(q) {
    const R = q.r, p = q.p, fall = (q.o.y - p.y) * 120;   // how fast it was coming down (m/s)
    let hitGround = false;
    const lim = R;
    if (p.x !== L.inRoomX(p.x, lim)) p.x = L.inRoomX(p.x, lim);
    if (p.z !== L.inRoomZ(p.z, lim)) p.z = L.inRoomZ(p.z, lim);
    if (!L.inWater(p.x, p.z) && !L.inPit(p.x, p.z) && p.y < R) { p.y = R; hitGround = true; }
    for (const s of solids) {
      if (p.x < s.x0 - R || p.x > s.x1 + R || p.z < s.z0 - R || p.z > s.z1 + R) continue;
      if (s.ramp) {
        const top = L.topAt(s, clamp(p.x, s.x0, s.x1), clamp(p.z, s.z0, s.z1));
        if (p.y < top + R && p.y > s.y0) { p.y = top + R; hitGround = true; }
        continue;
      }
      if (p.y < s.y0 - R || p.y > s.y1 + R) continue;
      // Push out through the nearest face.
      const pen = [[p.x - (s.x0 - R), 'x', s.x0 - R], [(s.x1 + R) - p.x, 'x', s.x1 + R], [(s.y1 + R) - p.y, 'y', s.y1 + R],
                   [p.y - (s.y0 - R), 'y', s.y0 - R], [p.z - (s.z0 - R), 'z', s.z0 - R], [(s.z1 + R) - p.z, 'z', s.z1 + R]];
      let best = pen[0];
      for (const e of pen) if (e[0] < best[0]) best = e;
      p[best[1]] = best[2];
      if (best[1] === 'y' && best[2] === s.y1 + R) hitGround = true;
    }
    if (hitGround) { q.o.x = lerp(q.o.x, p.x, 0.35); q.o.z = lerp(q.o.z, p.z, 0.35); }   // friction
    if (hitGround && fall > 2.5 && R > 0.05) { const now = performance.now(); if (!(q.sndT > now)) { q.sndT = now + 250; impactSound(p, fall, R > 0.09 ? 25 : 8, 'body'); } }   // the body meeting the floor
    if (L.inWater(p.x, p.z) && p.y < L.WATER_Y) { q.o.lerp(p, 0.08); p.y += 0.0006; }   // water: drag and lift
  }
  function updateRagdoll(dt) {
    const h = 1 / 120, steps = Math.min(8, Math.max(1, Math.round(dt / h)));
    RD.t += dt; if (P.act) P.act.t = RD.t;
    if (RD.t < 0.6 && RD.pts.wristL) {   // the arms go out to catch the fall: wrists pulled ahead and down, the way she is going
      const pel = RD.pts.pelvis, vx = pel.p.x - pel.o.x, vz = pel.p.z - pel.o.z, l = Math.hypot(vx, vz);
      if (l > 1e-4) for (const w of [RD.pts.wristL, RD.pts.wristR]) { w.p.x += vx / l * 0.0016; w.p.z += vz / l * 0.0016; w.p.y -= 0.0008; }
    }
    let fastest = 0;
    for (let k = 0; k < steps; k++) {
      for (const q of RD.list) {
        const vx = (q.p.x - q.o.x) * 0.996, vy = (q.p.y - q.o.y) * 0.996, vz = (q.p.z - q.o.z) * 0.996;
        q.o.copy(q.p);
        q.p.x += vx; q.p.y += vy - TUNE.gravity * h * h; q.p.z += vz;
      }
      for (let it = 0; it < 6; it++) {
        for (const c of RD.cons) {
          rdTmp.subVectors(c.b.p, c.a.p);
          const d = rdTmp.length() || 1e-6, diff = (d - c.L) / d * 0.5 * c.k;
          c.a.p.addScaledVector(rdTmp, diff); c.b.p.addScaledVector(rdTmp, -diff);
        }
        if (it % 2 === 1) for (const q of RD.list) rdCollide(q);
      }
    }
    for (const q of RD.list) fastest = Math.max(fastest, q.p.distanceTo(q.o) / h);
    const pel = RD.pts.pelvis.p;
    P.pos.set(pel.x, 0, pel.z);
    P.pos.y = groundBelow({ pos: rdTmp2.set(pel.x, pel.y, pel.z) }, 0.1, 0.5);
    P.visY = P.pos.y;
    P.vel.set((pel.x - RD.pts.pelvis.o.x) / h, 0, (pel.z - RD.pts.pelvis.o.z) / h);
    RD.still = fastest < 0.4 ? RD.still + dt : 0;
    if (L.inWater(pel.x, pel.z) && pel.y < L.WATER_Y + 0.15) {   // landed in water: just start swimming
      endRagdoll(true);
      P.swim = true; P.pos.y = L.WATER_Y - SWIM_FLOAT; P.visY = P.pos.y; P.act = null;
      return;
    }
    if (C.out) return;   // out cold (a crew member beaten): stays down
    if ((RD.still > 0.5 && RD.t > 1) || RD.t > 5 || (input.jump && RD.t > 0.8)) endRagdoll(false);
  }
  // Back on your feet: which way you landed decides how you get up.
  function endRagdoll(quiet) {
    const pts = RD.pts;
    const x = rdTmp.subVectors(pts.shoulderL.p, pts.shoulderR.p), y = rdTmp2.subVectors(pts.spine4.p, pts.pelvis.p);
    const fwd = new T.Vector3().crossVectors(x, y);
    const faceUp = fwd.y > 0, onSide = Math.abs(fwd.y) < 0.4 * fwd.length();   // lying on her side
    const ax = (pts.ankleL.p.x + pts.ankleR.p.x) / 2 - pts.pelvis.p.x, az = (pts.ankleL.p.z + pts.ankleR.p.z) / 2 - pts.pelvis.p.z;
    // Remember the limp pose so the get-up can blend out of it.
    const from = new Map();
    for (const [j] of RD_AIM) from.set(nodes[j], nodes[j].quaternion.clone());
    RD.from = { q: from, pelvisQ: nodes.pelvis.getWorldQuaternion(new T.Quaternion()), pelvisP: nodes.pelvis.getWorldPosition(new T.Vector3()) };
    RD.on = false;
    P.yaw = faceUp ? Math.atan2(ax, az) : Math.atan2(-ax, -az);   // on your back you get up facing your feet; face down, facing your head
    P.vel.set(0, 0, 0); P.grounded = true;
    // How she gets up depends on how she landed and how hard: a kip-up off her back after a fast fall, rolling up to
    // her knees, or the push-up / sit-up; a big hit leaves her dazed for a moment after.
    const r = Math.random(), hard = (RD.impact || 0) > 9;
    let variant = '';
    if (faceUp && (RD.impact || 0) > 6 && r < 0.45) variant = 'kip';
    else if (onSide || r < (faceUp ? 0.7 : 0.5)) variant = 'kneel';   // from her side she always rolls up to her knees
    const start = variant === 'kip' ? 1.0 : variant === 'kneel' ? 0.25 : faceUp ? 1.4 : 0.25;
    const dur = variant === 'kip' ? 2.15 : variant === 'kneel' ? 2.1 : faceUp ? 2.4 : 2.2;
    P.act = quiet ? null : { type: 'bonk', heavy: true, front: !faceUp, variant, dazed: hard, t: start, dur, blendT: 0 };
  }
  // Pose the skeleton from the particles.
  function poseRagdoll() {
    const N = nodes, pts = RD.pts;
    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    rig.updateMatrixWorld(true);
    const xa = rdTmp.subVectors(pts.hipL.p, pts.hipR.p).normalize();
    const ya = rdTmp2.subVectors(pts.spine2.p, pts.pelvis.p).normalize();
    const za = new T.Vector3().crossVectors(xa, ya).normalize();
    ya.crossVectors(za, xa).normalize();
    N.pelvis.quaternion.setFromRotationMatrix(rdM.makeBasis(xa, ya, za));
    N.pelvis.position.copy(pts.pelvis.p).multiplyScalar(1 / RIG_SCALE);
    N.pelvis.updateWorldMatrix(false, false);
    const target = new T.Vector3(), jw = new T.Vector3();
    for (const [jn, cn, tn] of RD_AIM) {
      const j = N[jn];
      j.quaternion.identity();
      j.updateWorldMatrix(false, false);
      if (tn === 'mid') target.addVectors(pts.spine2.p, pts.spine4.p).multiplyScalar(0.5); else target.copy(pts[tn].p);
      jw.setFromMatrixPosition(j.matrixWorld);
      rdQ.setFromRotationMatrix(j.parent.matrixWorld).invert();
      const dLocal = target.sub(jw).applyQuaternion(rdQ);
      if (dLocal.lengthSq() > 1e-8) j.quaternion.setFromUnitVectors(RD.restDir[cn], dLocal.normalize());
      j.updateWorldMatrix(false, false);
    }
    for (const [S, s] of SIDES) curlFingers(S, s, 0.35);   // limp hands
    anim.pelvisH = 1.0;
  }
  // For a moment after getting up starts, slide from the limp pose into the get-up pose.
  const blendQ = new T.Quaternion();
  function blendFromRagdoll(dt) {
    const a = P.act;
    if (!RD.from || a.blendT === undefined) return;
    a.blendT += dt;
    const w = 1 - smooth(clamp(a.blendT / 0.4, 0, 1));
    if (w <= 0) { RD.from = null; return; }
    for (const [j, q] of RD.from.q) { blendQ.copy(j.quaternion); j.quaternion.copy(q).slerp(blendQ, 1 - w); }
    rig.updateMatrixWorld(true);
    const rigQ = rig.getWorldQuaternion(new T.Quaternion()).invert();
    const fromLocalQ = rigQ.clone().multiply(RD.from.pelvisQ);
    N_pelvisBlend(fromLocalQ, rig.worldToLocal(RD.from.pelvisP.clone()), w);
  }
  function N_pelvisBlend(fromQ, fromP, w) {
    const pel = nodes.pelvis;
    blendQ.copy(pel.quaternion);
    pel.quaternion.copy(fromQ).slerp(blendQ, 1 - w);
    pel.position.lerp(fromP, w);
  }

  /* ---------------------------------------------------------------- REACTIONS (from greybox v22 10-reactions)
     Flinch: when something is about to hit her (a car in her lane, the wrecking ball, a thrown crate or ball, the
       galloping ocelot, the spider at a run) she throws her forearms up in front of her face, turns her head and
       shoulders away and dips. It layers over whatever she is doing; it does not stop her.
     Stumbles: a shove from someone walking into her or the dog barging past, tripping when she sprints down steps,
       and wobbling at the lip after landing right on an edge.
     Wall catch: knocked toward a wall, she gets her hands out and catches herself on it instead of going limp.
     Get-ups: after a fall she gets up differently depending on how she landed and how hard: the push-up and sit-up
       from before, rolling up to her knees and stepping up, a kip-up from her back after a fast fall, and a dazed
       moment with a hand to her head after a big hit. */
  const newReact = () => ({ flinch: 0, dir: new T.Vector3(), threatT: 0, stumbleCool: 0 });   // each character's (REACT while bound)
  function incomingThreat() {
    if (P.form !== 'human' || RD.on || C.riding || P.swim || P.climb || P.zip || C.attached || P.mantle) return null;
    const px = P.pos.x, pz = P.pos.z, py = P.pos.y;
    const closing = (bx, bz, vx, vz, maxT) => {   // time until something at (bx, bz) moving (vx, vz) reaches her, if it is coming at her
      const rx = px - bx, rz = pz - bz, d = Math.hypot(rx, rz) || 1e-3, c = (vx * rx + vz * rz) / d;
      return c > 2 && d / c < maxT ? { dx: -rx / d, dz: -rz / d } : null;
    };
    // whatever can come at her says so (cars, the wrecking ball, thrown things, the ocelot, a running spider ...)
    for (const f of HOOKS.threat || []) { const t = f(C, px, py, pz, closing); if (t) return t; }
    return null;
  }
  function updateReactions(dt) {
    const th = incomingThreat();
    if (th) { REACT.dir.set(th.dx, 0, th.dz); REACT.threatT = 0.35; }   // keep bracing a moment after it passes
    else REACT.threatT -= dt;
    REACT.flinch = damp(REACT.flinch, REACT.threatT > 0 ? 1 : 0, REACT.threatT > 0 ? 18 : 5, dt);
    REACT.stumbleCool = Math.max(0, REACT.stumbleCool - dt);
  }
  // The flinch, laid over the finished pose: forearms up, head turned and tucked, shoulders up, knees giving.
  function poseFlinch() {
    const w = REACT.flinch;
    if (w < 0.01 || P.form !== 'human' || RD.on || P.tailHang) return;
    const N = nodes, L = (node, x, y, z) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
    const rel = Math.atan2(REACT.dir.x, REACT.dir.z) - P.yaw, side = Math.sin(rel), turn = side >= 0 ? -1 : 1;   // turn away from the side it comes from
    for (let i = 2; i <= 4; i++) L(N['spine' + i], 0.12, turn * 0.22, 0);
    L(N.neck, 0.45, turn * 0.5, 0); L(N.head, 0.25, turn * 0.3, 0);
    for (const [S, s] of SIDES) {
      L(N['clavicle' + S], 0, 0, s * 0.3);
      L(N['shoulder' + S], -1.65, s * 0.1, s * 0.3);
      L(N['elbow' + S], -2.15, 0, 0); L(N['wrist' + S], 0.4, 0, 0);
      curlFingers(S, s, lerp(0.3, 0.8, w));
    }
    if (P.grounded) {
      rig.updateMatrixWorld(true);
      let before = Infinity; for (const p of solePoints) before = Math.min(before, p.matrixWorld.elements[13]);
      for (const [S] of SIDES) { N['hip' + S].rotation.x -= 0.35 * w; N['knee' + S].rotation.x += 0.6 * w; N['ankle' + S].rotation.x -= 0.25 * w; }
      rig.updateMatrixWorld(true);
      let after = Infinity; for (const p of solePoints) after = Math.min(after, p.matrixWorld.elements[13]);
      N.pelvis.position.y += (before - after) / RIG_SCALE;   // keep the feet on the ground as the knees give
    }
  }
  // Stumbles: kind 'shove' (pushed from (dx, dz)), 'trip' (pitched forward) or 'edge' (wobbling at a lip).
  function stumble(kind, dx, dz, push) {
    if (P.form !== 'human' || RD.on || P.act || !P.grounded || REACT.stumbleCool > 0 || P.swim || P.climb || C.attached) return false;
    const l = Math.hypot(dx, dz) || 1;
    P.act = { type: 'stumble', kind, t: 0, dur: kind === 'edge' ? 0.9 : 0.5, dx: dx / l, dz: dz / l };
    P.vel.x += dx / l * push; P.vel.z += dz / l * push;
    REACT.stumbleCool = 1.2;
    if (kind !== 'edge') footstep(P.pos, heroWeight(), 1);
    if (kind === 'shove' && push > 2) say('Hey!');
    return true;
  }
  function poseStumble(dt, t) {
    const N = nodes, a = P.act, u = clamp(a.t / a.dur, 0, 1), k = Math.sin(u * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const rel = Math.atan2(a.dx, a.dz) - P.yaw, fwd = Math.cos(rel), side = Math.sin(rel);   // the push in her own frame
    if (a.kind === 'edge') {   // arms windmilling, leaning back from the drop, one foot up
      N.pelvis.rotation.x = -0.18 * k;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-((t * 13 + (s > 0 ? 0 : Math.PI)) % (Math.PI * 2)) * k, 0, s * 0.6 * k);
        N['elbow' + S].rotation.x = -0.3 * k;
      }
      N.hipR.rotation.x = -0.6 * k; N.kneeR.rotation.x = 0.8 * k;
      N.neck.rotation.x = 0.2 * k;
    } else {
      const pitch = a.kind === 'trip' ? 0.45 : 0.3 * fwd;   // lurch the way she is pushed
      N.pelvis.rotation.set(pitch * k, 0, -side * 0.25 * k);
      N.spine3.rotation.x = 0.1 * k; N.neck.rotation.x = -0.25 * k;
      for (const [S, s] of SIDES) {   // arms thrown out to catch her balance
        N['shoulder' + S].rotation.set((a.kind === 'trip' ? -1.1 : -0.5) * k, 0, s * (0.5 + 0.3 * Math.abs(side)) * k);
        N['elbow' + S].rotation.x = -0.5 * k;
        curlFingers(S, s, 0.1);
      }
      const step = fwd >= 0 ? 'L' : 'R', back = step === 'L' ? 'R' : 'L';   // a catch step
      N['hip' + step].rotation.x = -0.6 * k; N['knee' + step].rotation.x = 0.5 * k;
      N['hip' + back].rotation.x = 0.35 * k; N['knee' + back].rotation.x = 0.6 * k;
    }
    plantFeet(dt);
  }
  // Wall catch: about to be thrown into a wall, she braces on it with both hands instead.
  function tryWallCatch(vx, vy, vz) {
    const h = Math.hypot(vx, vz);
    if (P.form !== 'human' || P.swim || P.climb || P.zip || h < 2 || h > 14 || vy > 7) return false;
    const ux = vx / h, uz = vz / h, y = P.pos.y + 1.2;
    for (let d = 0.35; d <= 1.6; d += 0.1) {
      const x = P.pos.x + ux * d, z = P.pos.z + uz * d;
      for (const s of solids) {
        if (s.prop || s.ramp || s.tilt || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || y < s.y0 || y > s.y1) continue;
        const nx = Math.abs(ux) > Math.abs(uz) ? -Math.sign(ux) : 0, nz = nx ? 0 : -Math.sign(uz);   // the face she is thrown at
        if (P.carry) handsBusy();
        P.act = { type: 'wallcatch', t: 0, dur: 1.0, nx, nz, hitT: Math.max(0.05, (d - 0.35) / h), hit: false };
        P.vel.set(vx * 0.9, Math.min(vy, 2), vz * 0.9);
        P.yaw = Math.atan2(-nx, -nz);
        return true;
      }
    }
    return false;
  }
  function hitRagdoll(vx, vy, vz, spin) {   // a hit that would throw her: catch herself on a wall if there is one
    if (tryWallCatch(vx, vy, vz)) return 'caught';
    startRagdoll(vx, vy, vz, spin);
    return 'ragdoll';
  }
  function updateWallCatch(dt) {   // called from the act block while she is bracing
    const a = P.act;
    if (!a.hit && a.t >= a.hitT) { a.hit = true; sfx('thunk', 0.9); sfx('grab'); say('Ugh!'); shake(0.15); }
    if (a.hit) { P.vel.x *= Math.exp(-14 * dt); P.vel.z *= Math.exp(-14 * dt); }
    if (a.t > 0.65 && !a.pushed) { a.pushed = true; P.vel.x = a.nx * 1.3; P.vel.z = a.nz * 1.3; }   // push off the wall
  }
  function poseWallCatch(dt, t) {
    const N = nodes, a = P.act, c = smooth(clamp((a.t - a.hitT + 0.2) / 0.2, 0, 1)), absorb = a.hit ? Math.sin(clamp((a.t - a.hitT) / 0.5, 0, 1) * Math.PI) : 0;
    const off = smooth(clamp((a.t - 0.65) / 0.3, 0, 1));
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = (0.2 + 0.15 * absorb) * (1 - off);
    N.neck.rotation.set(0.2 * absorb, 0.55 * c * (1 - off), 0);   // face turned aside
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(lerp(-0.4, -1.45, c) * (1 - off), 0, s * 0.35 * (1 - off));
      N['elbow' + S].rotation.x = lerp(-0.3, -0.35 - 1.1 * absorb, c) * (1 - off) - 0.18 * off;   // elbows give as she lands on the wall
      N['wrist' + S].rotation.x = -1.0 * c * (1 - off);   // palms flat
      curlFingers(S, s, 0.05 + 0.2 * off);
    }
    N.hipR.rotation.x = -0.35 * c * (1 - off); N.kneeR.rotation.x = 0.55 * c * (1 - off);
    plantFeet(dt);
  }
  // Get-up variants.
  function poseGetupKneel(dt, t) {   // roll up onto the knees, one foot forward, stand
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const a = smooth(clamp((tt - 0.3) / 0.6, 0, 1)), b = smooth(clamp((tt - 1.0) / 0.45, 0, 1)), c = smooth(clamp((tt - 1.5) / 0.6, 0, 1));
    const lying = P.act.front ? Math.PI / 2 : -Math.PI / 2;
    N.pelvis.rotation.x = lerp(lerp(lying, 0.15, a), 0, c);
    const pelvisY = lerp(lerp(0.14, 0.52, a), 1.0, c);
    for (let i = 1; i <= 3; i++) N['spine' + i].rotation.x = lerp(0.25 * a, 0.05, b) * (1 - c);   // bent over the knees, then up
    for (const [S, s] of SIDES) {
      const lead = s > 0;
      N['hip' + S].rotation.x = lerp(lead ? lerp(0, -1.5, b) : 0, 0, c);
      N['knee' + S].rotation.x = lerp(1.55 * a, 0.05, c);
      N['ankle' + S].rotation.x = lead ? 0 : lerp(0.5 * a, 0, c);
      N['shoulder' + S].rotation.set(lerp(lerp(0, -0.9, a), lead ? -0.6 : -0.3, b) * (1 - c), 0, s * 0.15);
      N['elbow' + S].rotation.x = lerp(-0.3, lead ? -1.2 : -0.4, b) * (1 - c) - 0.18 * c;   // a hand on the knee to push up
      curlFingers(S, s, 0.3);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY; anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  function poseKipup(dt, t) {   // from her back after a fast fall: rock back, snap the legs over and land on her feet
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const a = smooth(clamp((tt - 1.0) / 0.35, 0, 1)), b = smooth(clamp((tt - 1.35) / 0.3, 0, 1)), c = smooth(clamp((tt - 1.7) / 0.45, 0, 1));
    N.pelvis.rotation.x = lerp(lerp(-Math.PI / 2, -2.3, a), 0.25, b) * (1 - c);
    const pelvisY = lerp(lerp(lerp(0.14, 0.24, a), 0.55, b), 1.0, c);
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.x = lerp(lerp(0, -2.2, a), -0.6, b) * (1 - c);
      N['knee' + S].rotation.x = lerp(lerp(0.2, 1.4, a), 1.8, b) * (1 - c) + 0.05 * c;
      N['shoulder' + S].rotation.set(lerp(lerp(-0.2, -2.6, a), -0.9, b) * (1 - c), 0, s * lerp(0.3, 0.6, a) * (1 - c));   // hands by the ears, then thrown forward
      N['elbow' + S].rotation.x = lerp(lerp(-0.3, -2.2, a), -0.4, b) * (1 - c) - 0.18 * c;
      curlFingers(S, s, 0.4);
    }
    if (a > 0.5 && b < 0.1 && !P.act.snap) { P.act.snap = true; sfx('whoosh'); }
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY; anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  function poseDazed(dt, t) {   // a hand to her head, head rolling, swaying
    const N = nodes, k = Math.min(1, P.act.t * 4) * Math.min(1, (P.act.dur - P.act.t) * 3), r = t * 3.2;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.z = 0.06 * Math.sin(r * 0.7) * k;
    N.spine3.rotation.x = 0.1 * k;
    N.neck.rotation.set((0.15 + 0.12 * Math.sin(r)) * k, 0.25 * Math.cos(r) * k, 0.12 * Math.sin(r) * k);
    N.shoulderR.rotation.set(-2.3 * k, 0, -0.5 * k); N.elbowR.rotation.x = -2.3 * k; N.wristR.rotation.x = 0.4 * k;
    N.shoulderL.rotation.set(-0.2 * k, 0, 0.35 * k); N.elbowL.rotation.x = -0.4 * k;
    for (const [S, s] of SIDES) { N['knee' + S].rotation.x = 0.12 * k; curlFingers(S, s, 0.3); }
    plantFeet(dt);
  }


  /* ---------------------------------------------------------------- FEET ON THE GROUND
     After the pose, each foot finds the ground under it. Standing across a step or at a lip, the hips drop so the
     lower foot reaches its ground and the other knee bends; a foot that would go into a step lifts onto it (while
     walking too, so feet never sink into stairs). The leg is bent with a two-joint reach that keeps the knee hinging
     forward, and the foot keeps the angle it had. */
  const fk = { a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), ax: new T.Vector3(), probe: { pos: new T.Vector3() } };
  function groundAtFoot(x, z, top) {
    fk.probe.pos.set(x, top, z);
    return groundBelow(fk.probe, 0.03, 0);
  }
  // Bend the leg so the ankle gets to `target` (world): the knee bend comes from the hip-to-target distance (law of
  // cosines), then the hip turns to point the leg at it.
  function reachFoot(S, target) {
    const knee = nodes['knee' + S], hip = nodes['hip' + S], ankle = nodes['ankle' + S];
    hip.updateMatrixWorld(true);
    const hp = hip.getWorldPosition(new T.Vector3()), kp = knee.getWorldPosition(new T.Vector3()), ap = ankle.getWorldPosition(new T.Vector3());
    const L1 = hp.distanceTo(kp), L2 = kp.distanceTo(ap), D = clamp(hp.distanceTo(target), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
    const bend = Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));   // 0 = straight
    knee.rotation.set(Math.max(0.02, bend), 0, 0);
    for (let it = 0; it < 2; it++) {   // point the leg (hip to ankle) at the target
      hip.updateMatrixWorld(true);
      const h = hip.getWorldPosition(fk.a), from = ankle.getWorldPosition(fk.b).sub(h).normalize(), to = fk.c.subVectors(target, h).normalize();
      if (from.dot(to) > 0.99999) break;
      const dq = fk.q2.setFromUnitVectors(from, to);
      const wq = hip.getWorldQuaternion(new T.Quaternion()), pq = hip.parent.getWorldQuaternion(new T.Quaternion()).invert();
      hip.quaternion.copy(pq.multiply(dq.multiply(wq)));
    }
    hip.updateMatrixWorld(true);
  }
  const footBusy = () => !P.grounded || P.swim || RD.on || C.attached || P.climb || P.mantle || P.hang || P.zip || P.pole || P.bar || P.vault || P.wallrun ||
    P.teeter || (P.act && ['roll', 'slide', 'flip', 'bonk', 'stumble', 'kick', 'wallcatch', 'netted'].includes(P.act.type));
  function plantOnGround(dt) {
    const N = nodes;
    anim.ikDrop = anim.ikDrop || 0;
    if (footBusy() || !N.ankleL) { anim.ikDrop = damp(anim.ikDrop, 0, 12, dt); if (anim.ikDrop > 0.002) { N.pelvis.position.y -= anim.ikDrop / RIG_SCALE; } return; }
    rig.updateMatrixWorld(true);
    const stand = clamp(1 - (anim.gait || 0) * 1.5, 0, 1), feet = {};
    for (const [S] of SIDES) {
      const ank = N['ankle' + S].getWorldPosition(new T.Vector3());
      let sole = Infinity, g = -Infinity;
      for (const n of ['heel' + S, 'foot' + S, 'toe1Tip' + S]) if (N[n]) {   // the highest ground under heel, ball or toes
        const q = N[n].getWorldPosition(fk.a);
        sole = Math.min(sole, q.y); g = Math.max(g, groundAtFoot(q.x, q.z, P.visY + 0.5));
      }
      feet[S] = { ank, rest: ank.y - sole + SOLE, g: clamp(g, P.visY - 0.5, P.visY + 0.5) };
    }
    // The hips drop for the lower foot while standing.
    const low = Math.min(feet.L.g, feet.R.g) - P.visY;
    anim.ikDrop = damp(anim.ikDrop, clamp(-low, 0, 0.45) * stand, 14, dt);
    if (anim.ikDrop > 0.002) {
      N.pelvis.position.y -= anim.ikDrop / RIG_SCALE;
      rig.updateMatrixWorld(true);
      for (const [S] of SIDES) N['ankle' + S].getWorldPosition(feet[S].ank);
    }
    for (const [S] of SIDES) {
      const f = feet[S], want = f.g + f.rest - SOLE;   // the ankle's height with that foot flat on its own ground
      let ty = f.ank.y;
      if (f.ank.y < want - 0.005) ty = want;                      // never into the ground
      else if (stand > 0) ty = lerp(f.ank.y, Math.max(want, f.ank.y - 0.45), stand);   // standing: down onto it
      if (Math.abs(ty - f.ank.y) < 0.004) continue;
      const footQ = N['ankle' + S].getWorldQuaternion(new T.Quaternion());
      reachFoot(S, new T.Vector3(f.ank.x, ty, f.ank.z));
      const pq = N['ankle' + S].parent.getWorldQuaternion(new T.Quaternion()).invert();   // the foot keeps its angle
      N['ankle' + S].quaternion.copy(pq.multiply(footQ));
    }
  }

  /* ---------------------------------------------------------------- HANDS FIRST
     A medium drop while moving slowly: she lands crouched, palms on the ground ahead, and pushes back up. */
  POSE_ACTS.handplant = (c, dt, t) => {
    const N = nodes, a = P.act, k = a.t / a.dur, down = k < 0.25 ? smooth(k / 0.25) : 1 - smooth(clamp((k - 0.45) / 0.55, 0, 1));
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(0, P.yaw, 0);
    N.pelvis.position.y = lerp(1.0, 0.5, down);
    N.pelvis.rotation.x = 0.9 * down;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * down;
    N.neck.rotation.x = -0.6 * down; N.head.rotation.x = -0.3 * down;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.9 * down, 0, s * 0.18 * down); N['knee' + S].rotation.x = 2.1 * down; N['ankle' + S].rotation.x = -0.35 * down;
    }
    rig.updateMatrixWorld(true);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    for (const [S, s] of SIDES) {
      reachHand(S, new T.Vector3(P.pos.x + fx * 0.45 * C.K + rx * s * 0.2, P.visY + lerp(0.9, 0.05, down) * C.K, P.pos.z + fz * 0.45 * C.K + rz * s * 0.2), down);
      N['wrist' + S].rotation.x = -1.2 * down;
      curlFingers(S, s, 0.05);
    }
  };

  /* ---------------------------------------------------------------- EACH CHARACTER, EACH FRAME */
  // A new character gets a body state, an animation state, a ragdoll and reactions.
  gb.on('character', (c, opts) => {
    c.state = newPlayer(); c.anim = newAnim(); c.rd = newRagdoll(c.spec); c.react = newReact();
    c.home = opts && opts.at ? { x: opts.at[0], y: opts.at[1] || 0, z: opts.at[2], yaw: opts.yaw || 0 } : null;
    c.selfMoving = opts && opts.selfMoving !== undefined ? opts.selfMoving : true;   // false: someone else moves it (posed only)
    as(c, () => spawn());
  });
  gb.on('rebuild', (c) => {   // a new body: its own bones to flop; back from a creature to a person: a person's state again
    c.rd = newRagdoll(c.spec); c.anim.pelvisH = 1.005;
    if (!(c.bodyCfg && c.bodyCfg.species) && c.state && c.state.creature) {
      const p = c.state.pos.clone(), y = c.state.yaw;
      c.state = newPlayer(); c.state.pos.copy(p); c.state.yaw = y; c.state.visY = p.y; c.anim = newAnim(); c.selfMoving = true; c.creature = null;
    }
  });
  gb.on('characterGone', (c) => { if (c.rd) c.rd.on = false; });
  gb.phase('move', (dt) => {
    for (const c of gb.character.ALL) if (!c.off && c.selfMoving && c.state) as(c, () => { updatePlayer(dt); updateReactions(dt); });
  });
  gb.phase('pose', (dt, t) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || c.posedBy || c.creature) continue;   // posedBy: a kit draws it some other way (a beast form)
      as(c, () => {
        pose(dt, t); poseFlinch(); shoulderRhythm(); plantOnGround(dt);
        for (const f of AFTER) f(c, dt, t);
      });
    }
  });

  const handsOff = (c) => as(c, () => handsBusy());
  // A creature knocked or hit: no human skeleton to fling, so it is shoved and tumbles (gb.creatures moves it).
  const shove = (c, vx, vy, vz) => { const P = c.state; P.vel.set(vx, Math.max(vy, P.vel.y), vz); if (vy > 0.5) { P.grounded = false; if (P.state === 'wall') { P.state = 'land'; P.wall = null; } } };
  return {
    S, tuneFor, as, POLES, BARS, ZIPS,
    attach: (a) => { ATTACH.push(a); return a; },
    // Put a character into an attachment directly (sitting down, gripping a crate, catching a rope); release lets go.
    hold: (c, a) => { c.attached = a; c.state.act = null; c.state.vel.set(0, 0, 0); handsOff(c); }, release: (c) => { c.attached = null; }, hook, poseAct: (type, fn) => { POSE_ACTS[type] = fn; }, lookAt: (fn) => LOOKS.push(fn), afterPose: (fn) => AFTER.push(fn),
    // Things kits do to a character (each binds it first).
    spawn: (c) => c.creature ? shove(c, 0, 0, 0) : as(c, () => spawn()),
    // Each says 'struck' first: something else hit this character (a wall it ran into does not count).
    knock: (c, dx, dz, heavy) => (gb.emit('struck', c, heavy ? 2 : 1), heavy && gb.emit('knocked', c), c.creature) ? shove(c, dx * (heavy ? 5 : 2.5), heavy ? 3 : 1.5, dz * (heavy ? 5 : 2.5)) : as(c, () => knock(dx, dz, heavy)),
    stumble: (c, kind, dx, dz, push) => (gb.emit('struck', c, 1), c.creature) ? shove(c, dx * (push || 1), 0.5, dz * (push || 1)) : as(c, () => stumble(kind, dx, dz, push)),
    ragdoll: (c, vx, vy, vz, spin) => (gb.emit('struck', c, 2), c.creature) ? shove(c, vx, vy, vz) : as(c, () => startRagdoll(vx, vy, vz, spin === undefined ? 2 : spin)),
    hitRagdoll: (c, vx, vy, vz, spin) => (gb.emit('struck', c, 2), gb.emit('knocked', c), c.creature) ? shove(c, vx, vy, vz) : as(c, () => hitRagdoll(vx, vy, vz, spin)),
    endRagdoll: (c) => as(c, () => { if (c.rd.on) endRagdoll(true); }),
    teleport: (c, x, y, z) => c.creature ? (c.state.pos.set(x, y, z), c.state.vel.set(0, 0, 0), c.state.visY = y, c.state.state = 'land', c.state.wall = null) : as(c, () => { if (RD.on) { RD.on = false; RD.from = null; P.act = null; } C.attached = null; P.climb = P.hang = P.mantle = P.zip = P.pole = P.bar = P.wallrun = P.vault = null; P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.visY = y; }),
    groundBelow: (b, R, step) => groundBelow(b, R, step), collideWalls: (b, R, h, step) => collideWalls(b, R, h, step),
    reachHand: (c, S, target, w) => as(c, () => reachHand(S, target, w)), curlFingers: (c, S, s, curl) => as(c, () => curlFingers(S, s, curl)),
    tryGrab: (c, dx, dz) => as(c, () => tryGrab(dx, dz)), bodyH: (c) => as(c, () => bodyH()), headroom: (ledge, x, z) => headroom(ledge, x, z), canStand: (c) => as(c, () => canStand()),
    EMOTES, SWIM_FLOAT, MOVES
  };
});

// ===== body/creatures  (src/body/creatures)
GB.layer = 'body';
/* CREATURES: four-legged, bird and snake bodies as characters (from greybox v22's creatures.js and creatures module):
   the Shiba, the rat, the giant flying ocelot, the giant spider, the eagle and the snake. Each is a character like the
   hero (a brain drives it, players can be one, the builder makes them) with its own skeleton, its own movement
   (walking, galloping, jumping, swimming, flying, walking up walls) and its own animation.

     gb.character.make({ body: { species: 'shiba', size: 1, colors } })    or a cast design with species

   Rigs: standing on all fours, facing +Z, Y up, +X the creature's left; J = a joint, E = an end point; offsets written
   at house-pet size and multiplied by the rig's scale. */
GB.module('creatures', { needs: ['character', 'motion', 'rig', 'level', 'sound', 'render', 'camera', 'ui'] }, (gb) => {
  const { SIDES } = gb.rig;
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, footstep } = gb.sound;
  function make(scale, fn) {
    const defs = [];
    const add = (end) => (group, name, parent, x, y, z, r, side) =>
      defs.push({ group, name, parent, p: [x * scale, y * scale, z * scale], r: (r || 0) * scale, side: side || 0, end });
    fn(add(false), add(true));
    return defs;
  }
  const TOE_X = [-0.024, -0.008, 0.008, 0.024];

  /* ------------------------------------------------------------ Shiba Inu: 72 joints, about 40 cm at the shoulder */
  const shiba = make(1, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and neck', TL = 'Tail', F = 'Front leg', R = 'Hind leg';
    J(B, 'pelvis', null, 0, 0.40, -0.17, 0.026);
    J(B, 'spine1', 'pelvis', 0, 0.01, 0.085, 0.022);
    J(B, 'spine2', 'spine1', 0, 0.005, 0.085, 0.022);
    J(B, 'spine3', 'spine2', 0, 0, 0.085, 0.022);
    J(B, 'spine4', 'spine3', 0, -0.005, 0.085, 0.024);

    J(H, 'neck1', 'spine4', 0, 0.04, 0.06, 0.02);
    J(H, 'neck2', 'neck1', 0, 0.07, 0.05, 0.019);
    J(H, 'head', 'neck2', 0, 0.06, 0.04, 0.022);
    E(H, 'nose', 'head', 0, -0.02, 0.10);
    J(H, 'jaw', 'head', 0, -0.035, 0.02, 0.012);
    E(H, 'chin', 'jaw', 0, -0.01, 0.07);

    // The curled tail: five joints rolling up and forward over the back.
    J(TL, 'tail1', 'pelvis', 0, 0.03, -0.05, 0.015);
    J(TL, 'tail2', 'tail1', 0, 0.06, -0.03, 0.014);
    J(TL, 'tail3', 'tail2', 0, 0.06, 0.01, 0.013);
    J(TL, 'tail4', 'tail3', 0, 0.04, 0.045, 0.012);
    J(TL, 'tail5', 'tail4', 0, 0, 0.05, 0.011);
    E(TL, 'tailTip', 'tail5', 0, -0.03, 0.03);

    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.04, 0.05, -0.01, 0.01, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.005, 0.035, 0.005, 0.008, s);
      E(H, 'earTip' + S, 'ear2' + S, 0, 0.03, 0.005, 0, s);

      J(F, 'scapula' + S, 'spine4', s * 0.05, 0.02, 0, 0.018, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.01, -0.10, 0.05, 0.02, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.10, -0.06, 0.018, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.14, 0.01, 0.015, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.05, 0.015, 0.013, s);
      J(F, 'dewclaw' + S, 'wrist' + S, -s * 0.014, -0.02, 0.004, 0.006, s);
      E(F, 'dewclawTip' + S, 'dewclaw' + S, -s * 0.004, -0.014, 0.004, 0, s);
      TOE_X.forEach((x, i) => {
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x, -0.012, 0.02, 0.007, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.008, 0.02, 0.006, s);
        E(F, t + 'Tip' + S, t + 'b' + S, 0, -0.004, 0.012, 0, s);
      });

      J(R, 'pelvisSide' + S, 'pelvis', s * 0.04, -0.01, 0, 0.016, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.02, -0.04, -0.01, 0.022, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.12, 0.07, 0.019, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.11, -0.10, 0.015, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.09, 0.02, 0.013, s);
      TOE_X.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x, -0.012, 0.02, 0.007, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.008, 0.02, 0.006, s);
        E(R, t + 'Tip' + S, t + 'b' + S, 0, -0.004, 0.012, 0, s);
      });
    }
  });

  /* ------------------------------------------------------------ Giant flying ocelot: 121 joints
     A cat skeleton at 4.5x, plus a pair of bat-style wings rooted on the back above the shoulders.
     Wings are spread in the rest pose. */
  const ocelot = make(4.5, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and neck', TL = 'Tail', F = 'Front leg', R = 'Hind leg', W = 'Wing';
    J(B, 'pelvis', null, 0, 0.44, -0.28, 0.027);
    const up = [0.01, 0.01, 0, -0.005, -0.01];
    for (let i = 1; i <= 5; i++) J(B, 'spine' + i, i === 1 ? 'pelvis' : 'spine' + (i - 1), 0, up[i - 1], 0.085, 0.023);

    J(H, 'neck1', 'spine5', 0, 0.03, 0.06, 0.021);
    J(H, 'neck2', 'neck1', 0, 0.045, 0.05, 0.02);
    J(H, 'neck3', 'neck2', 0, 0.045, 0.04, 0.019);
    J(H, 'head', 'neck3', 0, 0.04, 0.035, 0.023);
    E(H, 'nose', 'head', 0, -0.015, 0.085);
    J(H, 'jaw', 'head', 0, -0.035, 0.015, 0.012);
    E(H, 'chin', 'jaw', 0, -0.008, 0.06);

    // Long counterweight tail: eight joints, drooping then lifting at the tip.
    const tail = [[0, -0.07], [-0.03, -0.07], [-0.04, -0.065], [-0.04, -0.06], [-0.02, -0.07], [0, -0.075], [0.025, -0.07], [0.04, -0.06]];
    tail.forEach((o, i) => J(TL, 'tail' + (i + 1), i === 0 ? 'pelvis' : 'tail' + i, 0, o[0], o[1], 0.016 - i * 0.001));
    E(TL, 'tailTip', 'tail8', 0, 0.04, -0.04);

    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.04, 0.045, -0.015, 0.01, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.008, 0.03, 0, 0.008, s);
      E(H, 'earTip' + S, 'ear2' + S, 0, 0.02, 0, 0, s);

      J(F, 'scapula' + S, 'spine5', s * 0.055, 0.015, 0, 0.019, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.01, -0.11, 0.05, 0.021, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.11, -0.065, 0.019, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.15, 0.01, 0.016, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.055, 0.02, 0.015, s);
      J(F, 'dewclaw' + S, 'wrist' + S, -s * 0.016, -0.02, 0.006, 0.006, s);
      E(F, 'dewclawTip' + S, 'dewclaw' + S, -s * 0.004, -0.014, 0.008, 0, s);
      TOE_X.forEach((x, i) => {                      // third joint per toe is the retractable claw
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x * 1.15, -0.013, 0.022, 0.008, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.01, 0.02, 0.007, s);
        J(F, t + 'claw' + S, t + 'b' + S, 0, -0.002, 0.014, 0.005, s);
        E(F, t + 'Tip' + S, t + 'claw' + S, 0, -0.008, 0.012, 0, s);
      });

      J(R, 'pelvisSide' + S, 'pelvis', s * 0.045, -0.01, 0, 0.017, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.02, -0.04, -0.01, 0.023, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.14, 0.085, 0.02, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.13, -0.11, 0.016, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.085, 0.02, 0.015, s);
      TOE_X.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x * 1.15, -0.013, 0.022, 0.008, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.01, 0.02, 0.007, s);
        J(R, t + 'claw' + S, t + 'b' + S, 0, -0.002, 0.014, 0.005, s);
        E(R, t + 'Tip' + S, t + 'claw' + S, 0, -0.008, 0.012, 0, s);
      });

      // Wing: a second arm. Base, shoulder, elbow, wrist, a thumb claw and three long membrane fingers.
      J(W, 'wingBase' + S, 'spine4', s * 0.05, 0.05, 0, 0.018, s);
      J(W, 'wingShoulder' + S, 'wingBase' + S, s * 0.06, 0.04, -0.01, 0.02, s);
      const k = 0.55;   // wing size relative to a bat-proportioned wing
      J(W, 'wingElbow' + S, 'wingShoulder' + S, s * 0.30 * k, 0.10 * k, -0.06 * k, 0.017, s);
      J(W, 'wingWrist' + S, 'wingElbow' + S, s * 0.32 * k, -0.04 * k, 0.10 * k, 0.015, s);
      J(W, 'wingThumb' + S, 'wingWrist' + S, s * 0.03, 0, 0.06, 0.008, s);
      E(W, 'wingThumbTip' + S, 'wingThumb' + S, s * 0.01, -0.01, 0.04, 0, s);
      const fingers = [
        [[0.30, 0, 0.02], [0.26, -0.02, -0.03], [0.20, -0.03, -0.05], [0.12, -0.02, -0.04]],
        [[0.22, -0.01, -0.14], [0.20, -0.02, -0.14], [0.15, -0.02, -0.12], [0.08, -0.01, -0.08]],
        [[0.08, -0.01, -0.22], [0.05, -0.02, -0.20], [0.03, -0.02, -0.15], [0.01, -0.01, -0.10]]
      ];
      fingers.forEach((f, i) => {
        const n = 'wingF' + (i + 1);
        J(W, n + 'a' + S, 'wingWrist' + S, s * f[0][0] * k, f[0][1] * k, f[0][2] * k, 0.011, s);
        J(W, n + 'b' + S, n + 'a' + S, s * f[1][0] * k, f[1][1] * k, f[1][2] * k, 0.01, s);
        J(W, n + 'c' + S, n + 'b' + S, s * f[2][0] * k, f[2][1] * k, f[2][2] * k, 0.009, s);
        E(W, n + 'Tip' + S, n + 'c' + S, s * f[3][0] * k, f[3][1] * k, f[3][2] * k, 0, s);
      });
    }
  });


  /* ------------------------------------------------------------ Giant spider: 65 joints, about 1 m at the body, 4 m across the legs
     Eight legs of six joints each (coxa, femur, patella, tibia, metatarsus, tarsus), two fangs, two four-joint palps. */
  const SPIDER_ANG = [55, 22, -18, -50];   // leg 1 points forward and out, leg 4 back and out (degrees from the side)
  const SPIDER_K = [1.15, 1.0, 1.0, 1.15];  // front and back legs are longer
  const spider = make(1, (J, E) => {
    const B = 'Body', F = 'Fangs and palps', G = 'Legs';
    J(B, 'cephalothorax', null, 0, 0.9, 0.1, 0.13);
    J(B, 'pedicel', 'cephalothorax', 0, 0, -0.3, 0.06);
    J(B, 'abdomen1', 'pedicel', 0, 0.06, -0.22, 0.11);
    J(B, 'abdomen2', 'abdomen1', 0, 0.04, -0.38, 0.13);
    J(B, 'spinnerets', 'abdomen2', 0, -0.06, -0.34, 0.05);
    E(B, 'abdomenTip', 'spinnerets', 0, -0.03, -0.08);
    for (const [S, s] of SIDES) {
      J(F, 'chelicera' + S, 'cephalothorax', s * 0.06, -0.05, 0.26, 0.045, s);
      J(F, 'fang' + S, 'chelicera' + S, 0, -0.12, 0.05, 0.03, s);
      E(F, 'fangTip' + S, 'fang' + S, -s * 0.01, -0.07, -0.03, s);
      J(F, 'palp1' + S, 'cephalothorax', s * 0.11, -0.04, 0.22, 0.035, s);
      J(F, 'palp2' + S, 'palp1' + S, s * 0.1, 0.08, 0.12, 0.03, s);
      J(F, 'palp3' + S, 'palp2' + S, s * 0.04, -0.06, 0.12, 0.028, s);
      J(F, 'palp4' + S, 'palp3' + S, 0, -0.12, 0.06, 0.025, s);
      E(F, 'palpTip' + S, 'palp4' + S, 0, -0.08, 0.03, s);
      for (let i = 1; i <= 4; i++) {
        const a = SPIDER_ANG[i - 1] * Math.PI / 180, dx = s * Math.cos(a), dz = Math.sin(a), k = SPIDER_K[i - 1];
        const L = (n) => 'leg' + i + n + S;
        J(G, L('Coxa'), 'cephalothorax', s * 0.11, -0.03, 0.14 - (i - 1) * 0.1, 0.05, s);
        J(G, L('Femur'), L('Coxa'), dx * 0.12, -0.02, dz * 0.12, 0.045, s);
        J(G, L('Patella'), L('Femur'), dx * 0.55 * k, 0.45, dz * 0.55 * k, 0.04, s);
        J(G, L('Tibia'), L('Patella'), dx * 0.18 * k, 0.02, dz * 0.18 * k, 0.035, s);
        J(G, L('Metatarsus'), L('Tibia'), dx * 0.42 * k, -0.6, dz * 0.42 * k, 0.03, s);
        J(G, L('Tarsus'), L('Metatarsus'), dx * 0.22 * k, -0.55, dz * 0.22 * k, 0.025, s);
        E(G, L('Tip'), L('Tarsus'), dx * 0.14 * k, -0.2, dz * 0.14 * k, s);
      }
    }
  });

  /* ------------------------------------------------------------ Eagle: 76 joints, built at 1.6x a golden eagle (about 3 m wingspan)
     Five neck joints, a fanned tail, wings with an alula, five primary and four secondary feathers, and taloned feet. */
  const eagle = make(1.6, (J, E) => {
    const B = 'Body and tail', H = 'Neck and head', W = 'Wing', L = 'Leg and talons';
    J(B, 'pelvis', null, 0, 0.42, -0.05, 0.03);
    J(B, 'spine1', 'pelvis', 0, 0.03, 0.08, 0.028);
    J(B, 'spine2', 'spine1', 0, 0.04, 0.08, 0.028);
    J(B, 'spine3', 'spine2', 0, 0.05, 0.06, 0.03);
    const neck = [[0.05, 0.03], [0.05, 0.02], [0.05, 0.01], [0.04, 0.02], [0.03, 0.03]];
    neck.forEach((o, i) => J(H, 'neck' + (i + 1), i ? 'neck' + i : 'spine3', 0, o[0], o[1], 0.022 - i * 0.001));
    J(H, 'head', 'neck5', 0, 0.02, 0.03, 0.026);
    E(H, 'beakTip', 'head', 0, -0.03, 0.1);
    J(H, 'beakLower', 'head', 0, -0.03, 0.03, 0.012);
    E(H, 'beakLowerTip', 'beakLower', 0, -0.005, 0.06);
    J(B, 'tail1', 'pelvis', 0, 0.01, -0.08, 0.022);
    J(B, 'tail2', 'tail1', 0, -0.01, -0.06, 0.02);
    for (let i = 1; i <= 5; i++) {
      const x = (i - 3) * 0.035, sd = Math.sign(x);
      J(B, 'tailFeather' + i, 'tail2', x * 0.4, 0, -0.02, 0.01, sd);
      E(B, 'tailFeatherTip' + i, 'tailFeather' + i, x * 1.6, -0.01, -0.22, sd);
    }
    for (const [S, s] of SIDES) {
      J(W, 'wingShoulder' + S, 'spine3', s * 0.07, 0.03, 0, 0.026, s);
      J(W, 'wingElbow' + S, 'wingShoulder' + S, s * 0.26, 0, -0.04, 0.022, s);
      J(W, 'wingWrist' + S, 'wingElbow' + S, s * 0.27, 0, 0.03, 0.018, s);
      J(W, 'wingHand' + S, 'wingWrist' + S, s * 0.12, 0, 0, 0.015, s);
      E(W, 'wingTip' + S, 'wingHand' + S, s * 0.14, 0, -0.02, s);
      J(W, 'alula' + S, 'wingWrist' + S, s * 0.02, 0.01, 0.02, 0.008, s);
      E(W, 'alulaTip' + S, 'alula' + S, s * 0.06, 0, 0.03, s);
      for (let i = 1; i <= 5; i++) {
        J(W, 'primary' + i + S, 'wingHand' + S, s * 0.02 * i, 0, -0.01, 0.009, s);
        E(W, 'primaryTip' + i + S, 'primary' + i + S, s * (0.3 - i * 0.035), 0, -0.06 - i * 0.055, s);
      }
      for (let i = 1; i <= 4; i++) {
        J(W, 'secondary' + i + S, 'wingElbow' + S, s * (0.05 + i * 0.05), 0, -0.01, 0.009, s);
        E(W, 'secondaryTip' + i + S, 'secondary' + i + S, s * 0.01, 0, -0.24, s);
      }
      J(L, 'hip' + S, 'pelvis', s * 0.06, -0.02, 0.02, 0.025, s);
      J(L, 'knee' + S, 'hip' + S, 0, -0.1, 0.06, 0.022, s);
      J(L, 'ankle' + S, 'knee' + S, 0, -0.13, -0.05, 0.018, s);
      J(L, 'foot' + S, 'ankle' + S, 0, -0.13, 0.03, 0.016, s);
      [-0.45, 0, 0.45].forEach((a, i) => {
        const dx = s * Math.sin(a), dz = Math.cos(a), n = 'toe' + (i + 1);
        J(L, n + 'a' + S, 'foot' + S, dx * 0.02, -0.01, dz * 0.02, 0.01, s);
        J(L, n + 'b' + S, n + 'a' + S, dx * 0.04, -0.005, dz * 0.04, 0.009, s);
        J(L, n + 'c' + S, n + 'b' + S, dx * 0.03, -0.005, dz * 0.03, 0.008, s);
        E(L, n + 'Talon' + S, n + 'c' + S, dx * 0.02, -0.02, dz * 0.02, s);
      });
      J(L, 'halluxA' + S, 'foot' + S, 0, -0.01, -0.02, 0.01, s);
      J(L, 'halluxB' + S, 'halluxA' + S, 0, -0.005, -0.035, 0.009, s);
      E(L, 'halluxTalon' + S, 'halluxB' + S, 0, -0.02, -0.02, s);
    }
  });

  /* ------------------------------------------------------------ Snake: 34 joints, about 5.7 m long
     Thirty body joints running back from the neck, plus neck, head, jaw and a forked tongue. */
  const SNAKE_N = 30;
  const snake = make(1, (J, E) => {
    const B = 'Body', H = 'Head';
    J(B, 'spine1', null, 0, 0.09, 0, 0.075);
    for (let i = 2; i <= SNAKE_N; i++) J(B, 'spine' + i, 'spine' + (i - 1), 0, 0, -0.19, 0.075 * (1 - (i - 1) / SNAKE_N * 0.75));
    E(B, 'tailTip', 'spine' + SNAKE_N, 0, 0, -0.16);
    J(H, 'neck', 'spine1', 0, 0.005, 0.16, 0.065);
    J(H, 'head', 'neck', 0, 0.01, 0.12, 0.06);
    E(H, 'snout', 'head', 0, -0.01, 0.15);
    J(H, 'jaw', 'head', 0, -0.035, 0.02, 0.025);
    E(H, 'jawTip', 'jaw', 0, 0, 0.13);
    J(H, 'tongue', 'head', 0, -0.025, 0.12, 0.01);
    E(H, 'tongueTip', 'tongue', 0, 0, 0.1);
  });


  /* ------------------------------------------------------------ Rat: 81 joints, built at 2.5x life size (about 17 cm at the shoulder)
     Same leg layout as the Shiba, plus a ten-joint tail and three whiskers a side. */
  const RAT_TOE = [-0.009, -0.003, 0.003, 0.009];
  const rat = make(2.5, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and whiskers', TL = 'Tail', F = 'Front leg', R = 'Hind leg';
    J(B, 'pelvis', null, 0, 0.055, -0.07, 0.012);
    J(B, 'spine1', 'pelvis', 0, 0.008, 0.04, 0.011);
    J(B, 'spine2', 'spine1', 0, 0.006, 0.04, 0.011);
    J(B, 'spine3', 'spine2', 0, 0.002, 0.04, 0.011);
    J(B, 'spine4', 'spine3', 0, -0.004, 0.035, 0.011);
    J(H, 'neck1', 'spine4', 0, 0.008, 0.025, 0.009);
    J(H, 'neck2', 'neck1', 0, 0.008, 0.02, 0.009);
    J(H, 'head', 'neck2', 0, 0.004, 0.015, 0.01);
    E(H, 'nose', 'head', 0, -0.01, 0.045);
    J(H, 'jaw', 'head', 0, -0.012, 0.008, 0.005);
    E(H, 'chin', 'jaw', 0, -0.003, 0.03);
    for (let i = 1; i <= 10; i++) J(TL, 'tail' + i, i === 1 ? 'pelvis' : 'tail' + (i - 1), 0, i === 1 ? -0.004 : -0.001, -0.022, 0.007 - i * 0.0005);
    E(TL, 'tailTip', 'tail10', 0, 0, -0.022);
    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.012, 0.012, -0.004, 0.004, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.004, 0.01, 0, 0.003, s);
      E(H, 'earTip' + S, 'ear2' + S, s * 0.002, 0.008, 0, s);
      [0.006, 0, -0.006].forEach((y, i) => {
        J(H, 'whisker' + (i + 1) + S, 'head', s * 0.008, -0.006, 0.035, 0.002, s);
        E(H, 'whiskerTip' + (i + 1) + S, 'whisker' + (i + 1) + S, s * 0.035, y, 0.004 - i * 0.004, s);
      });
      J(F, 'scapula' + S, 'spine4', s * 0.012, -0.004, 0, 0.006, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.004, -0.018, 0.008, 0.006, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.016, -0.008, 0.005, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.016, 0.004, 0.004, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.006, 0.006, 0.004, s);
      RAT_TOE.forEach((x, i) => {
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x, -0.002, 0.006, 0.0025, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.002, 0.005, 0.002, s);
        E(F, t + 'Tip' + S, t + 'b' + S, 0, -0.001, 0.004, s);
      });
      J(R, 'pelvisSide' + S, 'pelvis', s * 0.012, -0.002, 0, 0.005, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.004, -0.008, 0, 0.007, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.018, 0.014, 0.006, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.016, -0.016, 0.005, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.01, 0.008, 0.004, s);
      RAT_TOE.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x * 1.2, -0.002, 0.008, 0.0025, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.002, 0.007, 0.002, s);
        E(R, t + 'Tip' + S, t + 'b' + S, 0, -0.001, 0.005, s);
      });
    }
  });

  // Blocks that make a skeleton read at a glance: a skull (and snout) on the head, plus any extra body blocks.
  function addCreatureShapes(c, N, mat) {
    const k = c.scale || 1, out = [];
    const head = N[c.headNode || 'head'], at = c.skullAt || [0, 0.012, 0.005];
    const skull = new T.Mesh(new T.BoxGeometry(c.skull[0] * k, c.skull[1] * k, c.skull[2] * k), mat);
    skull.position.set(at[0] * k, at[1] * k, at[2] * k);
    head.add(skull); out.push(skull);
    if (c.snout) {
      const snout = new T.Mesh(new T.BoxGeometry(c.snout[0] * k, c.snout[1] * k, c.snout[2] * k), mat);
      snout.position.set(0, -0.012 * k, (at[2] + c.skull[2] / 2 + c.snout[2] / 2) * k);
      head.add(snout); out.push(snout);
    }
    for (const b of c.blobs || []) {
      const m = new T.Mesh(new T.BoxGeometry(b.size[0] * k, b.size[1] * k, b.size[2] * k), mat);
      m.position.set(b.at[0] * k, b.at[1] * k, b.at[2] * k);
      N[b.node].add(m); out.push(m);
    }
    return out;
  }
  const RIGS = [
    {
      id: 'shiba', name: 'Shiba Inu', defs: shiba,
      blurb: 'A small, square-built dog with a curled tail and pricked ears. Built at real size.',
      ruler: 0.5, grid: 0.1, gridLabel: '10 cm',
      skull: [0.085, 0.075, 0.09], snout: [0.045, 0.04, 0.075],
      groups: ['Head and neck', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg'],
      notes: {
        'Head and neck': 'Two neck joints, a jaw, and two joints per ear so the ears can pin back.',
        'Back and pelvis': 'Four back joints, matching the humanoid.',
        'Tail': 'Five joints, curled over the back at rest. Unroll them for a relaxed or scared tail.',
        'Front leg': 'Shoulder blade, shoulder, elbow, wrist, paw, a dewclaw and four two-joint toes.',
        'Hind leg': 'Pelvis side, hip, knee, hock (the backward-pointing ankle), paw and four two-joint toes.'
      }
    },
    {
      id: 'ocelot', name: 'Giant flying ocelot', defs: ocelot,
      blurb: 'A cat skeleton scaled 4.5 times, with a pair of bat-style wings rooted above the shoulders.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      skull: [0.085, 0.07, 0.085], snout: [0.045, 0.035, 0.05], scale: 4.5, membrane: true,
      groups: ['Head and neck', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg', 'Wing'],
      notes: {
        'Head and neck': 'Three neck joints for a longer reach, a jaw, and two joints per ear.',
        'Back and pelvis': 'Five back joints: a cat\'s spine has to arch and stretch further than a dog\'s.',
        'Tail': 'Eight joints. In flight it works as a rudder.',
        'Front leg': 'As the Shiba, plus a third joint on every toe for the retractable claw.',
        'Hind leg': 'Pelvis side, hip, knee, hock, paw and four three-joint toes.',
        'Wing': 'A second arm: base, shoulder, elbow, wrist, a thumb claw and three three-joint fingers that spread the membrane.'
      }
    },
    {
      id: 'spider', name: 'Giant spider', defs: spider,
      blurb: 'Eight six-jointed legs spanning about 4 m, with the body a metre off the ground. It can walk up walls.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      headNode: 'cephalothorax', skull: [0.3, 0.16, 0.42], skullAt: [0, 0.02, 0.02],
      blobs: [{ node: 'abdomen2', size: [0.5, 0.42, 0.62], at: [0, 0.03, -0.08] }],
      minor: '(Femur|Tibia|Metatarsus|Tarsus|palp[2-4]|fang|chelicera)',
      groups: ['Body', 'Fangs and palps', 'Legs'],
      notes: {
        'Body': 'Cephalothorax (head and chest in one), the narrow pedicel waist, a two-joint abdomen and the spinnerets.',
        'Fangs and palps': 'Two chelicerae with fangs, and two four-joint pedipalps it feels around with.',
        'Legs': 'Four legs a side: coxa, femur, patella (the knee, the highest point), tibia, metatarsus and tarsus.'
      }
    },
    {
      id: 'eagle', name: 'Eagle', defs: eagle,
      blurb: 'A golden eagle at 1.6 times life size: about 1.3 m tall and 3 m across the wings.',
      ruler: 1.8, grid: 0.5, gridLabel: '50 cm', scale: 1.6,
      skull: [0.05, 0.05, 0.07], snout: [0.025, 0.03, 0.05],
      minor: '(toe|hallux|primary[2-4]|secondary[2-3]|alula|tailFeather[2-4]|neck[2-4])',
      groups: ['Neck and head', 'Body and tail', 'Wing', 'Leg and talons'],
      notes: {
        'Neck and head': 'Five neck joints so the head can stay level while the body tilts, a head and a lower beak.',
        'Body and tail': 'Pelvis and three back joints, two tail joints and five tail feathers that fan out to steer.',
        'Wing': 'Shoulder, elbow, wrist and hand, the alula (a thumb), five primary and four secondary feathers.',
        'Leg and talons': 'Hip, knee, ankle and foot, three forward toes of three joints and a two-joint back toe, each with a talon.'
      }
    },
    {
      id: 'snake', name: 'Snake', defs: snake,
      blurb: 'A 5.7 m snake: thirty body joints from the neck to the tip of the tail.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      skull: [0.11, 0.07, 0.13], snout: [0.08, 0.05, 0.07],
      minor: '(spine([2-9]|1[0-9]|2[0-9]|30)$|tongue)',
      groups: ['Head', 'Body'],
      notes: {
        'Head': 'Neck, head, a hinged jaw and a tongue that flicks.',
        'Body': 'Thirty joints. A sideways wave travelling down them is how it slithers and swims.'
      }
    },
    {
      id: 'rat', name: 'Rat', defs: rat,
      blurb: 'A rat at 2.5 times life size: about 17 cm at the shoulder and 75 cm from nose to tail tip.',
      ruler: 0.5, grid: 0.1, gridLabel: '10 cm', scale: 2.5,
      skull: [0.025, 0.022, 0.03], snout: [0.016, 0.014, 0.028],
      minor: '(Toe|whisker|ear2|tail([2-9]|10))',
      groups: ['Head and whiskers', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg'],
      notes: {
        'Head and whiskers': 'Two neck joints, a head and jaw, two joints per ear and three whiskers a side.',
        'Back and pelvis': 'Pelvis and four back joints, arched at rest.',
        'Tail': 'Ten joints, almost as long as the body.',
        'Front leg': 'Shoulder blade, shoulder, elbow, wrist, paw and four two-joint toes.',
        'Hind leg': 'Pelvis side, hip, knee, hock, paw and four longer two-joint toes.'
      }
    }
  ];

  /* ---------------------------------------------------------------- SPECIES: how each one moves (from greybox v22) */
  const quadPlant = (margin) => ({ plant: ['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR', 'hockL', 'hockR', 'elbowL', 'elbowR', 'pelvis'], plantMargin: margin });
  const SPECIES = {
    shiba: { bone: 0xe7b47c, pose: 'quad', walk: 2.5, run: 8.5, jumpV: 5.6, radius: 0.28, height: 0.55, step: 0.3, pivot: 0.4, swim: 2.4, floatDepth: 0.3, mass: 0.4, turn: 9, camH: 0.6, camDist: 3, tailWag: 0.4, ...quadPlant(0.015) },
    spider: { bone: 0x6b5a4c, pose: 'spider', walk: 2.2, run: 5.5, jumpV: 7.5, radius: 0.6, height: 1.1, step: 0.45, pivot: 0.9, climbAny: true, wallSpeed: 2.0, swim: 1.5, floatDepth: 0.6, mass: 3, turn: 7, camH: 1.0, camDist: 6,
      plant: [1, 2, 3, 4].flatMap((i) => ['leg' + i + 'TipL', 'leg' + i + 'TipR']) },
    rat: { bone: 0x9a8f86, pose: 'quad', walk: 2.0, run: 6.0, jumpV: 4.5, radius: 0.12, height: 0.2, step: 0.17, pivot: 0.14, swim: 1.5, floatDepth: 0.08, mass: 0.15, turn: 12, camH: 0.25, camDist: 2.2, stride: 1.8, tailWag: 0.1, ...quadPlant(0.006) },
    snake: { bone: 0x8a9a5b, pose: 'snake', walk: 1.8, run: 4.0, jumpV: 0, radius: 0.3, height: 0.35, step: 0.22, pivot: 0.09, swim: 2.2, floatDepth: 0.05, mass: 1, turn: 3, camH: 0.5, camDist: 5 },
    eagle: { bone: 0xd9c7a3, pose: 'eagle', walk: 1.0, run: 2.2, jumpV: 5, radius: 0.35, height: 1.3, step: 0.3, pivot: 0.672, flier: true, flySpeed: 11, flyFast: 20, lift: 6, dive: 10, swim: 1.2, floatDepth: 0.25, mass: 1, turn: 6,
      camH: 1.0, camDist: 6.5, plant: ['toe2TalonL', 'toe2TalonR', 'halluxTalonL', 'halluxTalonR'], plantMargin: 0.01 },
    ocelot: { bone: 0xe9dcc0, pose: 'quad', walk: 6, run: 14, jumpV: 10, radius: 1.1, height: 2.6, step: 0.6, pivot: 1.98, flier: true, flySpeed: 13, flyFast: 24, lift: 8, dive: 12, swim: 5, floatDepth: 1.75, mass: 8, turn: 5,
      camH: 3.0, camDist: 10, stepSound: 'thud', tailWag: 0.1, ...quadPlant(0.05) }
  };
  // A species at another size: lengths scale with it, speeds a little, weight with its volume.
  function sized(base, k) {
    if (!k || k === 1) return Object.assign({}, base);
    const c = Object.assign({}, base);
    for (const f of ['radius', 'height', 'step', 'pivot', 'floatDepth', 'camH', 'camDist']) c[f] = base[f] * k;
    for (const f of ['walk', 'run', 'flySpeed', 'flyFast', 'swim', 'wallSpeed']) if (c[f]) c[f] = base[f] * Math.sqrt(k);
    if (c.jumpV) c.jumpV = base.jumpV * Math.sqrt(k);
    c.mass = base.mass * k * k * k;
    return c;
  }

  // One controller for all three: walking, swimming, flying (eagle) and walking up walls (spider).
  function wallTouch(cr, R, dx, dz) {
    for (const s of L.solids) {
      if (s.ramp || s.edge) continue;
      const nx0 = clamp(cr.pos.x, s.x0, s.x1), nz0 = clamp(cr.pos.z, s.z0, s.z1);
      const ox = cr.pos.x - nx0, oz = cr.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.1 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (dx * nx + dz * nz > -0.5) continue;
      if (s.y1 - cr.pos.y < cr.cfg.step + 0.3 || s.y0 > cr.pos.y + 0.3) continue;
      return { s, nx, nz };
    }
    return null;
  }
  function stepWall(cr, it, dt) {
    const w = cr.wall, s = w.s, R = cr.cfg.radius;
    const fx = -w.nx, fz = -w.nz, rx = w.nz, rz = -w.nx;   // facing the wall; rx, rz = to the right along it
    const up = it.wx * fx + it.wz * fz, side = it.wx * rx + it.wz * rz, sp = cr.cfg.wallSpeed * (it.run ? 1.6 : 1);
    cr.pos.y += up * sp * dt;
    cr.pos.x += rx * side * sp * dt; cr.pos.z += rz * side * sp * dt;
    if (w.nx) { cr.pos.z = clamp(cr.pos.z, s.z0 + 0.1, s.z1 - 0.1); cr.pos.x = (w.nx > 0 ? s.x1 : s.x0) + w.nx * R; }
    else { cr.pos.x = clamp(cr.pos.x, s.x0 + 0.1, s.x1 - 0.1); cr.pos.z = (w.nz > 0 ? s.z1 : s.z0) + w.nz * R; }
    cr.vel.set(rx * side * sp, up * sp, rz * side * sp);
    cr.climbSpeed = Math.hypot(up, side) * sp;
    cr.yaw = Math.atan2(fx, fz); cr.grounded = true; cr.visY = cr.pos.y;
    if (cr.pos.y >= s.y1 - 0.15) {   // over the top
      cr.pos.set(cr.pos.x + fx * (R + 0.35), s.y1, cr.pos.z + fz * (R + 0.35));
      cr.state = 'land'; cr.wall = null; cr.visY = cr.pos.y; cr.vel.set(0, 0, 0);
      return;
    }
    const g = M.groundBelow(cr, R, cr.cfg.step);
    if (cr.pos.y <= g) { cr.pos.y = g; if (up < -0.3) { cr.state = 'land'; cr.wall = null; } }
    if (it.jump) { cr.state = 'land'; cr.wall = null; cr.vel.set(w.nx * 4, 5, w.nz * 4); cr.grounded = false; }
  }
  function stepCritter(cr, it, dt) {
    const c = cr.cfg, floatY = L.WATER_Y - c.floatDepth;
    if (cr.state === 'wall') return stepWall(cr, it, dt);
    const prevYaw = cr.yaw;
    if (it.mag > 0.05) {
      const d = Math.atan2(Math.sin(Math.atan2(it.wx, it.wz) - cr.yaw), Math.cos(Math.atan2(it.wx, it.wz) - cr.yaw));
      cr.yaw += d * (1 - Math.exp(-(cr.state === 'fly' ? 2.5 : c.turn) * dt));
    }
    cr.turn = damp(cr.turn, Math.atan2(Math.sin(cr.yaw - prevYaw), Math.cos(cr.yaw - prevYaw)) / Math.max(dt, 1e-4), 6, dt);
    const hx = Math.sin(cr.yaw), hz = Math.cos(cr.yaw);
    const ux = it.mag > 1e-3 ? it.wx / it.mag : 0, uz = it.mag > 1e-3 ? it.wz / it.mag : 0;
    if (cr.override) {   // a power is steering (web zip, dive, pounce): keep its velocity, just fall
      if (cr.state === 'land') cr.vel.y -= 18 * dt;
    } else if (cr.state === 'land') {
      const sp = (it.run ? c.run : c.walk) * it.mag * (cr.squeeze > 0 ? 1.5 : 1), rate = cr.grounded ? 8 : 1.5;
      if (cr.swinging) { cr.vel.x += ux * sp * 0.9 * dt; cr.vel.z += uz * sp * 0.9 * dt; }   // on the tail rope: pump, don't steer
      else { cr.vel.x = damp(cr.vel.x, ux * sp, rate, dt); cr.vel.z = damp(cr.vel.z, uz * sp, rate, dt); }
      if (it.jump) {
        if (cr.grounded && c.jumpV) { cr.vel.y = c.jumpV; cr.grounded = false; sfx('jump', 0.5, cr.pos); }
        else if (!cr.grounded && c.flier) { cr.state = 'fly'; cr.vel.y = Math.max(cr.vel.y, 3); }
      }
      if (cr.state === 'land') cr.vel.y -= 18 * dt;
    } else if (cr.state === 'fly') {
      const sp = it.mag * (it.run ? c.flyFast : c.flySpeed);
      cr.vel.x = damp(cr.vel.x, hx * sp, 1.8, dt); cr.vel.z = damp(cr.vel.z, hz * sp, 1.8, dt);
      const vy = it.up ? c.lift : it.down ? -c.dive : it.vy !== undefined ? it.vy : it.mag > 0.1 ? -0.6 : 0;
      cr.vel.y = damp(cr.vel.y, vy, 2.5, dt);
    } else {   // swimming
      const sp = c.swim * it.mag;
      cr.vel.x = damp(cr.vel.x, ux * sp, 3, dt); cr.vel.z = damp(cr.vel.z, uz * sp, 3, dt);
      const atTop = cr.pos.y > floatY - 0.3;
      if (it.jump && atTop) {
        if (c.flier) { cr.state = 'fly'; cr.vel.y = 6; } else { cr.state = 'land'; cr.vel.y = c.jumpV || 5; }
        cr.grounded = false;
      } else cr.vel.y = damp(cr.vel.y, it.down ? -Math.max(2.5, c.swim * 0.8) : clamp((floatY - cr.pos.y) * 3, -2, 2), 5, dt);   // hold crouch: dive under
      if (cr.stuckT > 0.4) { cr.vel.y = 6.5; cr.state = 'land'; cr.stuckT = 0; }   // scramble out at the edge
    }
    const R = c.radius, ox = cr.pos.x, oz = cr.pos.z;
    const hs = Math.hypot(cr.vel.x, cr.vel.z), steps = Math.max(1, Math.ceil(hs * dt / (R * 0.5)));
    L.flags.skipThin = cr.squeeze > 0;   // the squeezing rat slips through fences and rails
    for (let i = 0; i < steps; i++) {
      cr.pos.x += cr.vel.x * dt / steps; cr.pos.z += cr.vel.z * dt / steps;
      M.collideWalls(cr, R, c.height, c.step);
    }
    L.flags.skipThin = false;
    const lim = R;
    cr.pos.x = L.inRoomX(cr.pos.x, lim); cr.pos.z = L.inRoomZ(cr.pos.z, lim);
    cr.lastMoved = dt > 0 ? Math.hypot(cr.pos.x - ox, cr.pos.z - oz) / dt : 0;
    cr.stuckT = it.mag > 0.3 && cr.lastMoved < 0.3 ? cr.stuckT + dt : 0;
    if (c.climbAny && cr.state === 'land' && it.mag > 0.3) {
      const w = wallTouch(cr, R, ux, uz);
      if (w) { cr.state = 'wall'; cr.wall = w; cr.vel.set(0, 0, 0); return; }
    }
    const wasGrounded = cr.grounded;
    cr.pos.y += cr.vel.y * dt;
    if (cr.pos.y > 45) { cr.pos.y = 45; cr.vel.y = Math.min(cr.vel.y, 0); }
    if (cr.vel.y > 0) for (const s of L.solids) {   // a ceiling stops it
      if (Math.hypot(cr.pos.x - clamp(cr.pos.x, s.x0, s.x1), cr.pos.z - clamp(cr.pos.z, s.z0, s.z1)) >= R * 0.9) continue;
      if (s.y0 > cr.pos.y + 0.5 && s.y0 < cr.pos.y + c.height) { cr.pos.y = s.y0 - c.height; cr.vel.y = 0; }
    }
    const g = M.groundBelow(cr, R, c.step);
    const wet = L.inWater(cr.pos.x, cr.pos.z);
    if (cr.state !== 'swim' && wet && cr.pos.y < floatY - 0.1 && cr.vel.y <= 0 && g < floatY - 0.1) {
      cr.state = 'swim'; cr.vel.y *= 0.3; cr.grounded = false; sfx('splash', 0.5, cr.pos);
    }
    if (cr.state === 'swim') {
      if (!wet || g > floatY + 0.05) cr.state = 'land';
      else { if (cr.pos.y < g) cr.pos.y = g; cr.grounded = false; }
    }
    if (cr.state === 'fly') {
      if (cr.pos.y <= g && cr.vel.y <= 0) { cr.state = 'land'; cr.pos.y = g; cr.vel.y = 0; cr.grounded = true; }
      else cr.grounded = false;
    } else if (cr.state === 'land') {
      const snap = wasGrounded && cr.vel.y <= 0 && cr.pos.y - g <= c.step + 0.05;
      if (cr.vel.y <= 0 && (cr.pos.y <= g || snap)) { cr.pos.y = g; cr.vel.y = 0; cr.grounded = true; }
      else cr.grounded = false;
    }
    if (cr.pos.y < -20) { const h = cr.home || { x: 0, y: 0, z: 0 }; cr.pos.set(h.x, h.y + 0.5, h.z); cr.vel.set(0, 0, 0); cr.state = 'land'; }
    cr.visY = cr.grounded ? damp(cr.visY, cr.pos.y, 14, dt) : cr.pos.y;
    cr.pitch = damp(cr.pitch, cr.state === 'fly' ? -Math.atan2(cr.vel.y, hs + 4) * 0.8 : 0, 5, dt);
    cr.roll = damp(cr.roll, cr.state === 'fly' ? clamp(-cr.turn * 0.35, -0.7, 0.7) : 0, 4, dt);
  }

  // A press of the special key (Q / RB / ROLL) while playing one of them.
  function critterSpecial(cr) {
    const kind = cr.c.id;
    if (kind === 'spider' && cr.state === 'land') { cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; sfx('hiss', 1, cr.pos); }
    if (kind === 'eagle') { cr.act = { name: 'screech', t: 0, dur: 0.8 }; sfx('screech', 1, cr.pos); }
    if (kind === 'shiba') { cr.act = { name: 'bark', t: 0, dur: 0.6 }; sfx('bark', 1, cr.pos); gb.character.say(cr.char, 'Woof!'); }
    if (kind === 'rat') { cr.act = { name: 'bark', t: 0, dur: 0.5 }; sfx('squeak', 1, cr.pos); gb.character.say(cr.char, 'Squeak!'); }
    if (kind === 'ocelot') {   // the dash: a pounce on land, a barrel roll in the air, a burst of speed in the water
      if ((cr.dashCool || 0) > 0) return;
      const fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw);
      if (cr.state === 'land' && cr.grounded) { cr.vel.x += fx * 9; cr.vel.z += fz * 9; cr.vel.y = 7; cr.grounded = false; }
      else if (cr.state === 'fly') { cr.spin = 1e-4; cr.vel.x += fx * 10; cr.vel.z += fz * 10; }
      else if (cr.state === 'swim') { cr.vel.x += fx * 7; cr.vel.z += fz * 7; }
      cr.dashCool = 0.9; cr.act = null; sfx('whoosh', 1, cr.pos);
    }
    if (kind === 'snake') {
      cr.act = { name: 'strike', t: 0, dur: 0.5 };
      cr.vel.x += Math.sin(cr.yaw) * 5; cr.vel.z += Math.cos(cr.yaw) * 5; sfx('hiss', 1, cr.pos);
    }
  }

  /* ---------------------------------------------------------------- POSES (from greybox v22) */
  function setupSpider(cr) {
    cr.legAxis = {};
    for (const [S] of SIDES) for (let i = 1; i <= 4; i++) {
      const d = cr.c.defs.find((q) => q.name === 'leg' + i + 'Patella' + S).p;
      cr.legAxis['leg' + i + S] = new T.Vector3(-d[2], 0, d[0]).normalize();
    }
  }
  // Spider: alternating tetrapod gait (legs 1 and 3 on one side move with 2 and 4 on the other).
  function spiderPose(cr, dt, t) {
    const N = cr.N, A = cr.A, wall = cr.state === 'wall', R = cr.cfg.radius;
    const hs = wall ? cr.climbSpeed : Math.hypot(cr.vel.x, cr.vel.z);
    const onSomething = wall || cr.grounded || cr.state === 'swim';
    A.gait = damp(A.gait, onSomething ? clamp(hs / 0.6, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, onSomething ? 0 : 1, 8, dt);
    A.phase += dt * Math.PI * 2 * (1.3 + 0.55 * hs);
    A.w = damp(A.w, cr.act && cr.act.name === 'rear' ? 1 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      for (let i = 1; i <= 4; i++) {
        const L = (n) => N['leg' + i + n + S], ax = cr.legAxis['leg' + i + S];
        const q = A.phase + ((i + (s > 0 ? 0 : 1)) % 2) * Math.PI;
        const swing = Math.sin(q) * 0.38 * A.gait, lift = Math.max(0, Math.cos(q)) * 0.55 * A.gait;
        const twitch = 0.04 * Math.sin(t * 1.7 + i * 2 + s) * (1 - A.gait);
        L('Coxa').rotation.y = -s * (swing + twitch);
        L('Femur').quaternion.setFromAxisAngle(ax, lift + 0.35 * A.air + (i === 1 ? 1.1 : i === 2 ? 0.45 : 0) * A.w);
        L('Tibia').quaternion.setFromAxisAngle(ax, -0.5 * lift - (i <= 2 ? 0.4 : 0) * A.w);
        L('Metatarsus').quaternion.setFromAxisAngle(ax, -0.2 * lift);
      }
      N['palp1' + S].rotation.y = 0.25 * Math.sin(A.phase + s) * (0.4 + A.gait);
      N['palp2' + S].rotation.x = -0.7 * A.w;
      N['fang' + S].rotation.set(-0.6 * A.w, 0, s * 0.3 * A.w);
    }
    N.abdomen1.rotation.x = 0.05 * Math.sin(A.phase * 2) * A.gait - 0.35 * A.w;
    if (wall) {   // belly to the wall, head up
      const w = cr.wall;
      cr.root.position.set(cr.pos.x + w.nx * (0.85 - R), cr.pos.y + 0.6, cr.pos.z + w.nz * (0.85 - R));
      cr.root.rotation.set(-Math.PI / 2, cr.yaw, 0);
      cr.body.position.y = -cr.cfg.pivot;
      A.lowH = 0;
      return;
    }
    plantCritter(cr, dt, -0.35 * A.w);
  }
  const EPITCH = { sit: -0.45, pet: -0.45, paw: -0.45, groom: -0.42, beg: -1.15, rear: -0.8, roar: -0.12, bow: 0.3, stretch: 0.3 };
  function plantCritter(cr, dt, extraPitch, rollZ) {
    const A = cr.A, c = cr.cfg;
    cr.root.position.set(cr.pos.x, cr.visY + c.pivot, cr.pos.z);
    cr.root.rotation.set(cr.pitch + extraPitch, cr.yaw, cr.roll + (rollZ || 0));
    cr.body.position.y = -c.pivot;
    if (cr.grounded && cr.plant.length) {
      cr.root.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of cr.plant) low = Math.min(low, p.matrixWorld.elements[13] - m);
      A.lowH = damp(A.lowH, cr.visY - low, 20, dt);
    } else A.lowH = damp(A.lowH, 0, 10, dt);
    cr.body.position.y = -c.pivot + A.lowH;
  }
  // Eagle: flaps to climb, glides to cruise, folds its wings on the ground, tail fans in flight.
  function eaglePose(cr, dt, t) {
    const N = cr.N, A = cr.A, flying = cr.state === 'fly', hs = Math.hypot(cr.vel.x, cr.vel.z);
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.gait = damp(A.gait, cr.state === 'land' && cr.grounded ? clamp(hs / 0.5, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, cr.state === 'land' && !cr.grounded ? 1 : 0, 8, dt);
    const climbing = flying && (cr.vel.y > 1 || hs < 4);
    A.flapAmp = damp(A.flapAmp, flying ? (climbing ? 0.9 : cr.vel.y < -3 ? 0.05 : 0.22) : A.air * 0.6, 3, dt);
    A.flap += dt * Math.PI * 2 * (climbing ? 2.6 : 1.6);
    const beat = Math.floor(A.flap / (Math.PI * 2));
    if (beat !== A.beat && A.flapAmp > 0.4) sfx('flap', 0.5, cr.pos);
    A.beat = beat;
    A.phase += dt * Math.PI * 2 * (1.6 + 1.2 * hs);
    const act = cr.act ? cr.act.name : '';
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    const open = clamp(A.fly + A.air * 0.7 + (act === 'screech' ? 0.5 : 0), 0, 1), fold = 1 - open;
    const amp = A.flapAmp, wb = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
    for (const [S, s] of SIDES) {
      N['wingShoulder' + S].rotation.set(0, s * lerp(0.12 * amp * Math.cos(A.flap), 1.25, fold), s * lerp(0.12 + amp * wb, -0.2, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.4 * amp * bend, 2.5, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.45 * amp * bend, 2.6, fold);
      for (let i = 1; i <= 5; i++) N['primary' + i + S].rotation.y = s * lerp((i - 3) * 0.06 * (1 - bend * amp), 0.15, fold);
      const q = A.phase + (s > 0 ? 0 : Math.PI), lift = Math.max(0, Math.cos(q)) * A.gait;
      N['hip' + S].rotation.x = -0.35 * Math.sin(q) * A.gait - 0.2 * lift + A.fly * 1.3;
      N['knee' + S].rotation.x = 0.4 * lift - A.fly * 0.3;
      N['ankle' + S].rotation.x = -0.5 * lift + A.fly * 1.1;
      for (let i = 1; i <= 3; i++) { N['toe' + i + 'a' + S].rotation.x = A.fly * 0.8; N['toe' + i + 'b' + S].rotation.x = A.fly * 0.6; }
    }
    for (let i = 1; i <= 5; i++) N['tailFeather' + i].rotation.y = (i - 3) * 0.2 * A.fly;
    N.tail1.rotation.x = 0.3 * cr.pitch;
    const look = cr.state === 'land' ? 0.6 * Math.sin(t * 0.5) * (1 - A.gait) : 0;
    const bodyPitch = cr.pitch + 0.55 * A.fly;
    N.neck1.rotation.x = 0.35 * A.fly; N.neck2.rotation.x = -0.15;
    N.neck4.rotation.y = look * 0.5;
    N.head.rotation.set(-bodyPitch * 0.8 - 0.1, look * 0.5, 0);
    if (act === 'screech') { N.beakLower.rotation.x = 0.6; N.neck1.rotation.x -= 0.3; N.head.rotation.x -= 0.3; }
    if (act === 'preen') {   // beak into the wing feathers
      const k = Math.sin(Math.min(1, cr.act.t / cr.act.dur) * Math.PI);
      N.neck1.rotation.x += 0.6 * k; N.neck2.rotation.y = 0.9 * k; N.neck3.rotation.y = 0.6 * k; N.head.rotation.x += 0.5 * k + 0.1 * Math.sin(t * 9) * k;
    }
    plantCritter(cr, dt, 0.55 * A.fly);
  }
  // Snake: a sideways wave runs down the body; coils up when resting; rears and opens its jaw when threatened.
  function snakePose(cr, dt, t) {
    const N = cr.N, A = cr.A, hs = Math.hypot(cr.vel.x, cr.vel.z), act = cr.act ? cr.act.name : '';
    A.move = damp(A.move, clamp(hs / 0.8, 0, 1), 4, dt);
    A.phase += dt * (hs * 3.3 + 0.6);
    A.coil = damp(A.coil, act === 'coil' ? 1 : 0, 2.5, dt);
    A.raise = damp(A.raise, act === 'threat' ? 1 : act === 'coil' ? 0.45 : act === 'strike' ? 0.8 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 2; i <= 30; i++) {
      const wave = Math.sin(A.phase - i * 0.55) * (0.26 * A.move + 0.04);
      N['spine' + i].rotation.y = lerp(wave, 0.42 - i * 0.006, A.coil);
    }
    for (let i = 2; i <= 5; i++) N['spine' + i].rotation.x = -0.22 * A.raise;   // the raised front curves back down to the ground
    N.neck.rotation.set(0.2 * A.raise, -0.15 * Math.sin(A.phase) * A.move, 0);
    N.head.rotation.x = 0.1 * A.raise;
    N.jaw.rotation.x = act === 'threat' ? 0.5 + 0.2 * Math.sin(t * 12) : act === 'strike' ? 0.9 : 0;
    N.tongue.rotation.x = (t % 2.2) < 0.35 ? 0.15 * Math.sin(t * 40) : 0;
    cr.root.position.set(cr.pos.x, cr.visY + cr.cfg.pivot + 0.55 * A.raise, cr.pos.z);
    cr.root.rotation.set(0, cr.yaw, 0);
    cr.body.position.y = -cr.cfg.pivot;
  }
  // Four-legged animal animation shared by the Shiba, rat and ocelot forms: walk and trot blending into a gallop,
  // a swimming paddle, a jump pose, wings that fold or beat (ocelot), a wagging tail, twitching whiskers (rat).
  const QUAD_TROT = { hindL: 0, frontR: 0, hindR: 0.5, frontL: 0.5 };
  const QUAD_GALLOP = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  // The gallop is driven by the spine (after a puppy run cycle): bunched up with all four feet under the body, then
  // fully stretched out in the reach. Neck counters, the tail and ears lag behind.
  function gallopFlex(N, ph, run, gait) {
    const k = run * gait;
    if (k < 0.01) return;
    const g = Math.sin(ph);   // +1 gathered, -1 stretched
    for (let i = 1; N['spine' + i]; i++) N['spine' + i].rotation.x += 0.1 * g * k;
    if (N.neck1) N.neck1.rotation.x -= 0.16 * g * k;
    for (let i = 1; N['tail' + i]; i++) N['tail' + i].rotation.x += 0.22 * Math.sin(ph - 0.8 - i * 0.3) * k;
    for (const S of ['L', 'R']) if (N['ear1' + S]) N['ear1' + S].rotation.x += 0.35 * Math.sin(ph - 1.3) * k;
  }
  function quadPose(cr, dt, t) {
    const N = cr.N, A = cr.A, c = cr.cfg, hs = Math.hypot(cr.vel.x, cr.vel.z);
    const flying = cr.state === 'fly', swimming = cr.state === 'swim', onLand = cr.state === 'land';
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.swim = damp(A.swim, swimming ? 1 : 0, 5, dt);
    A.air = damp(A.air, onLand && !cr.grounded ? 1 : 0, 8, dt);
    A.gait = damp(A.gait, onLand && cr.grounded ? clamp(hs / (0.4 * c.walk), 0, 1) : 0, 8, dt);
    A.run = damp(A.run, clamp((hs - c.walk * 1.2) / Math.max(0.1, c.run - c.walk * 1.2), 0, 1), 5, dt);
    A.phase += dt * Math.PI * 2 * (swimming ? 1.2 : (0.9 + 0.35 * hs / c.walk) * (c.stride || 1));
    const step = Math.floor(A.phase / Math.PI);
    if (step !== A.beat && A.gait > 0.5) footstep(cr.pos, cr.cfg.mass || 1, A.run, true);
    A.beat = step;
    const ea = cr.act, name = ea ? ea.name : '';
    A.w = damp(A.w, ea ? 1 : 0, 7, dt);
    A.wag = damp(A.wag, hs > 0.5 || name === 'bark' ? 1 : 0.4, 3, dt);
    A.ePitch = damp(A.ePitch, ea ? (EPITCH[name] || 0) : 0, 5, dt);
    // Roll over turns a full circle along the body; play dead lies on its side (the feet find the ground again).
    const rollK = name === 'rollover' ? clamp(ea.t / ea.dur, 0, 1) : 0;
    A.rollZ = cr.spin > 0 ? -Math.PI * 2 * smooth(cr.spin) : name === 'rollover' ? Math.PI * 2 * smooth(rollK) : damp((A.rollZ || 0) % (Math.PI * 2), name === 'dead' ? Math.PI / 2 : 0, 6, dt);
    const ph = A.phase;
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 1; N['spine' + i]; i++) {
      N['spine' + i].rotation.set(0.07 * Math.sin(ph + i * 0.4) * A.run * A.gait, 0.04 * Math.sin(ph) * A.gait * (1 - A.run) + 0.05 * Math.sin(ph - i * 0.5) * A.swim, 0);
    }
    N.neck1.rotation.x = -0.4 * A.swim + 0.25 * A.fly - 0.1 * A.run * A.gait;
    N.head.rotation.x = 0.35 * A.swim - 0.25 * A.fly - cr.pitch * 0.6;
    let tn = 0;
    while (N['tail' + (tn + 1)]) tn++;
    for (let i = 1; i <= tn; i++) {
      N['tail' + i].rotation.set(lerp(0, i <= tn / 2 ? -0.1 : 0.12, A.fly) + 0.05 * Math.sin(t * 1.2 - i * 0.5) * (1 - A.gait),
        (c.tailWag || 0.15) * A.wag * Math.sin(t * (6 + 6 * A.wag) - i * 0.6) + 0.25 * Math.sin(t * 3.2 - i * 0.8) * A.swim + 0.15 * cr.roll * A.fly, 0);
    }
    for (const [S, s] of SIDES) {
      if (N['ear1' + S]) N['ear1' + S].rotation.set(-0.5 * A.swim - 0.3 * A.run - 0.5 * A.fly, 0, s * 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.9 + s * 2)), 8));
      for (let i = 1; N['whisker' + i + S]; i++) N['whisker' + i + S].rotation.y = s * 0.15 * Math.sin(t * 14 + i * 1.7);
      for (const end of ['front', 'hind']) {
        const key = end + S, q = ph + Math.PI * 2 * lerp(QUAD_TROT[key], QUAD_GALLOP[key], A.run);
        const amp = (0.45 + 0.42 * A.run) * A.gait, sq = Math.sin(q), lift = Math.max(0, Math.cos(q)) * A.gait * (0.8 + 0.4 * A.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = A.swim;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -amp * sq - 0.6 * A.air + 1.0 * A.fly + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * A.air - 0.9 * A.fly;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.5 * A.air + 0.8 * A.fly + 0.8 * Math.max(0, Math.cos(pq)) * pd;
        } else {
          N['hip' + S].rotation.x = -amp * sq - 0.2 * lift + 0.6 * A.air + 1.0 * A.fly + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.5 * A.air - 0.3 * A.fly + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.5 * A.air + 0.4 * A.fly;
        }
        for (let i = 1; i <= 4; i++) N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.4 * (A.swim + A.fly);
      }
      if (N['wingShoulder' + S]) {   // the ocelot's wings: beating in the air, folded on the back otherwise
        const fold = 1 - clamp(A.fly + 0.6 * A.air, 0, 1), amp = A.flapAmp, beat = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
        N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
        N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(A.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
        N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
        N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      }
    }
    if (N.wingShoulderL) {
      const climbing = flying && (cr.vel.y > 1 || hs < 5);
      A.flapAmp = damp(A.flapAmp, flying ? (cr.vel.y < -3 ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
      const before = Math.floor(A.flap / (Math.PI * 2));
      A.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
      if (Math.floor(A.flap / (Math.PI * 2)) !== before && A.flapAmp > 0.3) sfx('flap', A.flapAmp, cr.pos);
    }
    // Emotes, tricks and specials, blended in (from greybox v22's dog and mount).
    if (A.w > 0.01) {
      const w = A.w, nm = name || A.lastE || '', tt = ea ? ea.t : 99, dur = ea ? ea.dur : 1, sp = cr.id;
      if (name) A.lastE = name;
      const L2 = (node, x, y, z) => { if (!node) return; node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
      const env = () => Math.sin(Math.min(1, tt / (isFinite(dur) ? dur : 1)) * Math.PI);
      let tails = 0; while (N['tail' + (tails + 1)]) tails++;
      const sitBase = () => {
        for (const [S, s] of SIDES) {
          L2(N['hip' + S], -0.75, 0, s * 0.1); L2(N['knee' + S], 1.9, 0, 0); L2(N['hock' + S], -1.55, 0, 0); L2(N['hindPaw' + S], 0.4, 0, 0);
          L2(N['shoulder' + S], 0.45, 0, 0); L2(N['elbow' + S], 0, 0, 0); L2(N['wrist' + S], 0, 0, 0);
        }
        L2(N.neck1, 0.3, 0, 0); L2(N.head, 0.2, 0, 0);
      };
      if (['sit', 'pet', 'paw', 'beg', 'groom'].includes(nm)) {
        sitBase();
        if (sp !== 'shiba') { L2(N.tail1, 0.6, 0, 0); for (let i = 2; i <= tails; i++) L2(N['tail' + i], 0.05, 0.22, 0); }   // the tail wraps round the feet
        if (nm === 'pet') { L2(N.neck1, -0.1, 0, 0); L2(N.head, -0.25, 0, 0.15 * Math.sin(t * 3)); for (const [S] of SIDES) L2(N['ear1' + S], -0.5, 0, 0); }
        if (nm === 'paw') { L2(N.shoulderR, -1.2 + 0.15 * Math.sin(t * 5), 0, 0); L2(N.elbowR, -0.4, 0, 0); L2(N.wristR, 0.4, 0, 0); L2(N.head, 0.15, 0, 0.25); }   // a front paw offered, head tilted
        if (nm === 'beg') { for (const [S] of SIDES) { L2(N['shoulder' + S], 0.3, 0, 0); L2(N['elbow' + S], -1.7, 0, 0); L2(N['wrist' + S], 1.2, 0, 0); } L2(N.neck1, 0.65, 0, 0); L2(N.head, 0.35, 0, 0.1 * Math.sin(t * 2)); }   // up tall, paws curled
        if (nm === 'groom') { const lick = Math.sin(t * 7); L2(N.shoulderL, -1.25, 0, 0); L2(N.elbowL, -1.4, 0, 0); L2(N.wristL, 1.0, 0, 0); L2(N.neck1, 0.55, 0, 0); L2(N.neck2, 0.3, 0.2, 0); L2(N.head, 0.45 + 0.12 * lick, 0.15, 0); L2(N.jaw, 0.15 + 0.1 * lick, 0, 0); }
      } else if (nm === 'bark' || nm === 'roar') {
        const o = env();
        L2(N.neck1, -0.4 * o, 0, 0); L2(N.neck2, -0.15 * o, 0, 0); L2(N.head, -0.2 * o, 0, 0); L2(N.jaw, 0.7 * o, 0, 0);
        if (nm === 'roar') { for (const [S] of SIDES) L2(N['ear1' + S], -0.7 * o, 0, 0); for (let i = 2; i <= tails; i++) L2(N['tail' + i], -0.05, 0.35 * Math.sin(t * 9 - i * 0.7) * o, 0); }
      } else if (nm === 'rear') {   // front paws bat the air, hind legs under the body
        for (const [S, s] of SIDES) {
          L2(N['shoulder' + S], -1.2 + 0.55 * Math.sin(t * 6 + s * 1.5), 0, 0); L2(N['elbow' + S], -0.6 + 0.4 * Math.sin(t * 6 + s * 1.5 + 1), 0, 0); L2(N['wrist' + S], 0.9, 0, 0);
          L2(N['hip' + S], 0.55, 0, 0); L2(N['knee' + S], 0.35, 0, 0); L2(N['hock' + S], -0.2, 0, 0);
        }
        L2(N.neck1, 0.45, 0, 0); L2(N.head, 0.2, 0, 0); L2(N.jaw, 0.5 * (0.5 + 0.5 * Math.sin(t * 3)), 0, 0); L2(N.tail1, 0.7, 0, 0);
      } else if (nm === 'lie') {   // the sphinx: front legs forward on the ground, hind legs folded, chin down
        for (const [S, s] of SIDES) {
          L2(N['shoulder' + S], 0.9, 0, 0); L2(N['elbow' + S], -2.4, 0, 0); L2(N['wrist' + S], 0.5, 0, 0);
          L2(N['hip' + S], -1.25, 0, s * 0.22); L2(N['knee' + S], 2.1, 0, 0); L2(N['hock' + S], -1.7, 0, 0); L2(N['hindPaw' + S], 0.4, 0, 0);
        }
        L2(N.neck1, sp === 'shiba' ? 0.25 : -0.1, 0, 0); L2(N.head, sp === 'shiba' ? 0.35 : 0.1, sp === 'shiba' ? 0.3 : 0, 0);
        for (let i = 2; i <= tails; i++) L2(N['tail' + i], 0, 0.2, 0);
      } else if (nm === 'stretch' || nm === 'bow') {   // the play bow: chest down, rear up (a big yawn when it stretches)
        for (const [S] of SIDES) { L2(N['shoulder' + S], -1.15, 0, 0); L2(N['elbow' + S], -0.25, 0, 0); L2(N['wrist' + S], 0.5, 0, 0); L2(N['hip' + S], -0.3, 0, 0); L2(N['knee' + S], 0.05, 0, 0); }
        for (let i = 1; N['spine' + i]; i++) L2(N['spine' + i], -0.07, 0, 0);
        L2(N.neck1, -0.35, 0, 0); L2(N.head, -0.1, 0, 0); L2(N.jaw, nm === 'stretch' ? 0.7 * env() : 0.25 + 0.2 * Math.sin(t * 9), 0, 0);
      } else if (nm === 'shake') {   // wet-dog shake from nose to tail
        const k = Math.max(0, 1 - tt / (isFinite(dur) ? dur : 1.2)), f = t * 30;
        for (let i = 1; N['spine' + i]; i++) L2(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        L2(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); L2(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
        for (const [S, s] of SIDES) L2(N['ear1' + S], 0, 0, s * 0.5 * k * Math.sin(f + s));
        for (let i = 1; i <= tails; i++) L2(N['tail' + i], 0, 0.4 * k * Math.sin(f - i), 0);
      } else if (nm === 'rollover') {   // legs tucked while it rolls
        for (const [S] of SIDES) { L2(N['shoulder' + S], 0.8, 0, 0); L2(N['elbow' + S], -1.6, 0, 0); L2(N['wrist' + S], 1.2, 0, 0); L2(N['hip' + S], -0.9, 0, 0); L2(N['knee' + S], 1.6, 0, 0); L2(N['hock' + S], -1.2, 0, 0); }
        L2(N.neck1, 0.2, 0, 0);
      } else if (nm === 'dead') {   // on its side, legs stiff, tongue out, tail limp
        for (const [S] of SIDES) { L2(N['shoulder' + S], -0.25, 0, 0); L2(N['hip' + S], 0.25, 0, 0); }
        L2(N.neck1, 0.2, 0, 0); L2(N.head, 0.15, 0, 0); L2(N.jaw, 0.3, 0, 0);
        for (let i = 1; i <= Math.min(5, tails); i++) L2(N['tail' + i], 0.3, 0, 0);
      } else if (nm === 'mine') {   // a pose saved in pose mode for this species
        for (const [n, r] of Object.entries((gb.character.SAVED && gb.character.SAVED[sp]) || {})) if (N[n]) L2(N[n], r[0], r[1], r[2]);
      }
    }
    gallopFlex(N, A.phase, A.run, A.gait);
    plantCritter(cr, dt, A.ePitch, A.rollZ || 0);
    if (cr.membrane) updateFormMembrane(cr);
  }
  // A wing membrane for a form with the ocelot's wings, rebuilt from its joints every frame.
  function addFormMembrane(cr) {
    cr.membraneTris = [];
    for (const S of ['L', 'R']) {
      const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => n + S);
      const W = 'wingWrist' + S, E = 'wingElbow' + S, SH = 'wingShoulder' + S, BK = 'spine1';
      for (let i = 0; i < fan.length - 1; i++) cr.membraneTris.push([W, fan[i], fan[i + 1]]);
      cr.membraneTris.push([W, fan[fan.length - 2], E], [E, fan[fan.length - 2], BK], [SH, E, BK]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(cr.membraneTris.length * 9), 3));
    cr.membrane = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xd9c9a8, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
    cr.membrane.frustumCulled = false;
    cr.membrane.visible = false;
    scene.add(cr.membrane);
  }
  function updateFormMembrane(cr) {
    cr.root.updateMatrixWorld(true);
    const arr = cr.membrane.geometry.attributes.position.array;
    let k = 0;
    for (const tri of cr.membraneTris) for (const n of tri) { const e = cr.N[n].matrixWorld.elements; arr[k++] = e[12]; arr[k++] = e[13]; arr[k++] = e[14]; }
    cr.membrane.geometry.attributes.position.needsUpdate = true;
    cr.membrane.geometry.computeVertexNormals();
  }

  /* ---------------------------------------------------------------- CREATURES AS CHARACTERS */
  const RIG_BY_ID = Object.fromEntries(RIGS.map((r) => [r.id, r]));
  const POSES = { quad: (cr, dt, t) => quadPose(cr, dt, t), spider: (cr, dt, t) => spiderPose(cr, dt, t), eagle: (cr, dt, t) => eaglePose(cr, dt, t), snake: (cr, dt, t) => snakePose(cr, dt, t) };
  const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6), UP = new T.Vector3(0, 1, 0);
  ball.userData.shared = boneGeo.userData.shared = true;
  // The skeleton: joints in the side colours, bones in the species' (or the design's) bone colour, block skull shapes.
  function buildRig(cfg, colors) {
    const rig = RIG_BY_ID[cfg.species], sp = SPECIES[cfg.species], k = cfg.size || 1;
    const col = Object.assign({}, gb.rig.COLORS, { bone: sp.bone }, cfg.colors || {}, colors || {});
    const root = new T.Group(); root.rotation.order = 'YXZ';
    const body = new T.Group(); root.add(body); scene.add(root);
    if (k !== 1) body.scale.setScalar(k);
    const boneMat = new T.MeshStandardMaterial({ color: col.bone, roughness: 0.6 });
    const jm = { '0': new T.MeshStandardMaterial({ color: col.spine, roughness: 0.45 }), '1': new T.MeshStandardMaterial({ color: col.left, roughness: 0.45 }), '-1': new T.MeshStandardMaterial({ color: col.right, roughness: 0.45 }) };
    const N = {}, joints = [], byName = {};
    for (const d of rig.defs) {
      byName[d.name] = d;
      const g = new T.Group(); g.name = d.name; g.position.fromArray(d.p);
      (d.parent ? N[d.parent] : body).add(g); N[d.name] = g;
      if (!d.end) { const m = new T.Mesh(ball, jm[d.side]); m.scale.setScalar(d.r); m.castShadow = true; g.add(m); joints.push(g); }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(boneGeo, boneMat); b.scale.set(pr, len, pr); b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(UP, v.normalize()); b.castShadow = true; N[d.parent].add(b);
      }
    }
    for (const m of addCreatureShapes(rig, N, boneMat)) m.castShadow = true;
    return { root, body, N, joints, rig, colors: col };
  }
  for (const id of Object.keys(SPECIES)) gb.character.rigMaker(id, (cfg, colors) => {
    const b = buildRig(cfg, colors), c = sized(SPECIES[cfg.species], cfg.size || 1);
    const spec = { body: { height: c.height, movement: 'normal', species: cfg.species, colors: b.colors }, defs: b.rig.defs, scale: 1, K: c.height / 1.68, W: 1, headK: 1 };
    return { spec, parts: { rig: b.root, nodes: b.N, jointList: b.joints, solePoints: [], colors: b.colors, creatureParts: b } };
  });
  // The creature's own state (it stands in for a person's in c.state, so everything that reads pos, vel, yaw,
  // grounded and visY works the same).
  function becomeCreature(c) {
    const cfgD = c.bodyCfg, b = c.creatureParts, old = c.state;
    const cfg = sized(SPECIES[cfgD.species], cfgD.size || 1);
    const cr = { creature: true, id: cfgD.species, c: b.rig, cfg, N: b.N, joints: b.joints, root: b.root, body: b.body, label: b.rig.name, char: c,
      pos: old ? old.pos.clone() : new T.Vector3(), vel: new T.Vector3(), yaw: old ? old.yaw : 0, state: 'land', grounded: true, visY: old ? old.pos.y : 0,
      pitch: 0, roll: 0, turn: 0, wall: null, act: null, lastMoved: 0, stuckT: 0, climbSpeed: 0, home: c.home,
      A: { gait: 0, air: 0, phase: 0, lowH: 0, w: 0, fly: 0, flap: 0, flapAmp: 0, move: 0, coil: 0, raise: 0, beat: 0, run: 0, swim: 0, wag: 0, ePitch: 0 },
      carry: null, crouch: false, swimming: false };
    Object.defineProperty(cr, 'swim', { get: () => cr.state === 'swim' });
    cr.plant = (cfg.plant || []).map((n) => [b.N[n], cfg.plantMargin || 0.02]).filter((q) => q[0]);
    if (cfgD.species === 'spider') setupSpider(cr);
    if (b.rig.membrane) { addFormMembrane(cr); cr.membrane.visible = true; }
    c.state = cr; c.creature = cr; c.selfMoving = false;
    c.K = cfg.height / 1.68; c.weight = cfg.mass;
  }
  gb.on('character', (c) => { if (c.bodyCfg && c.bodyCfg.species) becomeCreature(c); });
  gb.on('rebuild', (c) => { if (c.bodyCfg && c.bodyCfg.species) { if (c.creature && c.creature.membrane) gb.render.dispose(c.creature.membrane); becomeCreature(c); } });
  gb.on('characterGone', (c) => { if (c.creature && c.creature.membrane) gb.render.dispose(c.creature.membrane); });

  // A four-legged creature's emotes (v22's ocelot list; the small ones bark instead of roaring). Sit and lie hold until it moves.
  const CRITTER_EMOTES = (cr) => [cr.cfg.mass >= 4 ? 'roar' : 'bark', 'rear', 'sit', 'lie', 'stretch', 'shake', 'mine'];
  const EMOTE_DUR = { roar: 1.8, bark: 0.6, rear: 2.2, stretch: 2.4, shake: 1.4 };
  // Each frame: the brain's intent moves it, its special (roll / Q / RB) does its thing, and it is posed.
  gb.phase('move', (dt) => {
    for (const ch of gb.character.ALL) {
      const cr = ch.creature;
      if (!cr || ch.off) continue;
      const I = ch.intent, w = gb.character.wish(ch);
      const it = { wx: w.wx, wz: w.wz, mag: w.mag, run: !!I.sprint, jump: !!I.jump, up: !!I.up, down: !!I.down };
      if (I.vy !== undefined) it.vy = I.vy;
      if (I.roll) critterSpecial(cr);
      cr.dashCool = Math.max(0, (cr.dashCool || 0) - dt);
      if (cr.spin > 0) { cr.spin += dt / 0.7; if (cr.spin >= 1) cr.spin = 0; }   // a barrel roll
      // Emotes for a creature someone plays (or rides): the number keys pick one, the emote button steps through them.
      if (cr.cfg.pose === 'quad' && (typeof I.emote === 'number' || I.emoteNext)) {
        const list = CRITTER_EMOTES(cr), cur = cr.act ? list.indexOf(cr.act.name) : -1;
        let n = typeof I.emote === 'number' ? list[I.emote] : list[(cur + 1) % list.length];
        if (n === 'mine' && !(gb.character.SAVED && gb.character.SAVED[cr.id])) { if (ch.player === 0 || ch.mount) gb.ui.toast('Save a ' + cr.id + ' pose in pose mode first (P)'); n = null; }
        if (n && (n === 'roar' || n === 'bark' || (cr.state === 'land' && cr.grounded))) {
          cr.act = { name: n, t: 0, dur: EMOTE_DUR[n] || Infinity };
          if (n === 'roar' || n === 'bark') sfx(n, 1, cr.pos);
          gb.emit('creatureEmote', ch, n);
        }
      }
      if (cr.id === 'snake' && I.crouch) cr.act = cr.act && cr.act.name === 'coil' ? null : { name: 'coil', t: 0, dur: Infinity, lock: true };
      if (I.reset || cr.pos.y < -20) { const h = ch.home || { x: 0, y: 0, z: 0 }; cr.pos.set(h.x, h.y, h.z); cr.vel.set(0, 0, 0); cr.state = 'land'; cr.wall = null; }
      if (cr.act) {
        cr.act.t += dt;
        if (cr.act.t >= cr.act.dur || (cr.act.dur === Infinity && it.mag > 0.3 && (ch.player >= 0 || (ch.mount && ch.mount.rider)))) cr.act = null;
        else if (cr.act.lock) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
      }
      stepCritter(cr, it, dt);
    }
  });
  gb.phase('pose', (dt, t) => { for (const ch of gb.character.ALL) if (ch.creature && !ch.off) POSES[ch.creature.cfg.pose](ch.creature, dt, t); });
  // The camera keeps a creature player at its own height and distance.
  gb.camera.focus('creatureHero', () => {
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!h || !h.creature) return null;
    const cr = h.creature, flying = cr.state === 'fly';
    return { x: cr.pos.x, y: cr.visY + cr.cfg.camH, z: cr.pos.z, dist: Math.max(gb.camera.cam.dist, cr.cfg.camDist), behind: flying && Math.hypot(cr.vel.x, cr.vel.z) > 4 ? cr.yaw : undefined, pitch: flying ? 0.22 - cr.pitch * 0.5 : undefined };
  }, 5);

  return { SPECIES, RIGS, RIG_BY_ID, sized, buildRig, addCreatureShapes,
    kit: { species: () => Object.keys(SPECIES) } };
});

// ===== body/hero  (src/body/hero.js)
GB.layer = 'body';
/* HERO: player one's character, made from the game file's `hero` ({ body, height, build, colors, movement }), with
   the controls every humanoid player has and the camera following her. Players two to four are the same kind of
   character on other controllers (kits/players). */
GB.module('hero', { needs: ['character', 'motion', 'input', 'camera', 'ui'] }, (gb) => {
  const I = gb.input;
  // The body's own controls. Kits add theirs (transform, items, powers ...) the same way.
  I.action('jump', { keys: ['Space'], pad: 0, held: true, hint: 'jump, again in the air', touch: { label: 'JUMP', slot: 'jump' } });
  I.action('sprint', { keys: ['ShiftLeft', 'ShiftRight'], pad: 7, held: true, hint: 'sprint', touch: { label: 'SPRINT', slot: 'sprint', toggle: true } });
  I.action('crouch', { keys: ['KeyC', 'ControlLeft'], pad: 1, held: true, hint: 'crouch / slide', touch: { label: 'CROUCH', slot: 'crouch' } });
  I.action('roll', { keys: ['KeyQ'], pad: 5, hint: 'roll (standing: kick)', touch: { label: 'ROLL', slot: 'roll' } });
  I.action('kick', { keys: ['KeyF'], hint: 'kick' });
  I.action('walk', { keys: ['KeyZ'], hint: 'walk / jog' });
  I.action('flop', { keys: ['KeyX'], pad: 10, hint: 'flop' });
  I.action('reset', { keys: ['KeyR'], padHold: 9, players: 'one', hint: 'reset', touch: { label: 'Reset', menu: true } });
  for (let e = 1; e <= 9; e++) I.action('emote' + e, { keys: ['Digit' + e], pad: [12, 15, 13, 14][e - 1] === undefined ? null : [12, 15, 13, 14][e - 1], hint: e === 1 ? 'emotes (1-9, d-pad)' : '' });
  I.action('emoteNext', { keys: [], pad: 11, hint: 'next emote', touch: { label: 'Emote', menu: true } });

  const H = gb.config.hero || {};
  const spawnAt = gb.config.spawn || [0, 0, 0];
  const hero = gb.character.make({ name: 'hero', body: H, colors: H.colors, brain: gb.character.playerBrain(0), player: 0, at: spawnAt, yaw: gb.config.spawnYaw || 0 });
  if (H.movement) hero.spec.body.movement = H.movement;

  // The camera follows her: chest height, lower when she crouches.
  gb.camera.focus('hero', () => {
    if (hero.off) return null;
    const P = hero.state;
    return { x: P.pos.x, y: P.visY + lerp(1.3, 0.95, hero.anim.crouch || 0) * hero.K, z: P.pos.z };
  }, 0);
  gb.camera.cam.dist *= 0.8 + 0.2 * hero.K;
  gb.camera.cam.yaw = (gb.config.spawnYaw || 0) + Math.PI;

  return { hero,
    kit: {
      hero, get player() { return hero.state; }, nodes: hero.nodes,
      heroPosition: () => hero.state.pos.clone(),
      teleport: (x, y, z) => gb.motion.teleport(hero, x, y, z),
      respawn: () => gb.motion.spawn(hero),
      say: (text) => gb.character.say(hero, text)
    } };
});

// ===== kits/abilities  (src/kits/abilities.js)
GB.layer = 'kits';
/* ABILITIES: what a player can do, locked and unlocked as the game goes (from greybox v22's kit.unlock / kit.lock):
   rewards, story beats, a training level that teaches one thing at a time.
     kit.unlock('shift', 'wings') · kit.lock('power', 'vine') · kit.abilities() -> ['shift:legs', 'form:shiba', ...]
   Kinds and names: shift (legs, wings, grip, tail), form (shiba, spider, rat, snake, eagle, ocelot) and power (snare,
   launch, wall, vine, form: a beast form's own command). The game file says what players start with; anything it
   leaves out starts locked, and a kind it does not mention is all unlocked:
     "abilities": { "shifts": ["legs"], "forms": ["shiba", "eagle"], "powers": ["snare"] }
   A locked shift, form or power says "not unlocked yet" when tried. kit.unlock(kind, name, c) and kit.lock(...) take a
   character (default: every player). */
GB.module('abilities', { needs: ['character', 'ui'] }, (gb) => {
  const ALL = { shift: ['legs', 'wings', 'grip', 'tail'], form: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'], power: ['snare', 'launch', 'wall', 'vine', 'form'] };
  const PLURAL = { shift: 'shifts', form: 'forms', power: 'powers' };
  const start = gb.config.abilities || null;
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.ghost);
  function setUp(c) {   // what this player starts with, from the game file
    if (c.locked || c.ghost) return;
    c.locked = new Set();
    if (!start) return;
    for (const [kind, names] of Object.entries(ALL)) {
      const have = start[PLURAL[kind]];
      if (Array.isArray(have)) for (const n of names) if (!have.includes(n)) c.locked.add(kind + ':' + n);
    }
  }
  const check = (kind, name) => { if (!ALL[kind]) throw new Error('kit.unlock: kind is shift, form or power'); if (!ALL[kind].includes(name)) throw new Error('kit.unlock: no ' + kind + ' called ' + name + ' (' + ALL[kind].join(', ') + ')'); };
  function unlock(kind, name, c) {
    check(kind, name);
    for (const q of c ? [c] : players()) { setUp(q); q.locked.delete(kind + ':' + name); }
    gb.emit('unlock', kind, name);
  }
  function lock(kind, name, c) {
    check(kind, name);
    for (const q of c ? [c] : players()) {
      setUp(q); q.locked.add(kind + ':' + name);
      if (kind === 'shift' && q.shift && q.shift.on && q.shift.on[name] && gb.kit.shift) gb.kit.shift(name, false, q);
    }
    gb.emit('lock', kind, name);
  }
  function abilities(c) {
    c = c || players()[0]; if (!c) return [];
    setUp(c);
    const out = [];
    for (const [kind, names] of Object.entries(ALL)) for (const n of names) if (!c.locked.has(kind + ':' + n)) out.push(kind + ':' + n);
    return out;
  }
  gb.on('placed', () => { for (const c of players()) setUp(c); });
  gb.on('character', (c) => { if (c.player >= 0) setUp(c); });
  gb.phase('input', () => { for (const c of players()) if (!c.locked) setUp(c); });   // players who join later
  return { kit: { unlock: (kind, name, c) => unlock(kind, name, c), lock: (kind, name, c) => lock(kind, name, c), abilities: (c) => abilities(c) } };
});

// ===== kits/cast  (src/kits/cast.js)
GB.layer = 'kits';
/* CAST: a game's characters as data. Designs live in the game file's `cast` (made with the character builder or by
   hand), and characters are things placed from them, each with a simple brain:

     "cast": { "guard": { "name": "Guard", "body": "man", "height": 1.9, "build": 0.8, "colors": { ... }, "movement": "heavy" } }
     { "type": "character", "design": "guard", "at": [x, y, z], "yaw": 0, "brain": "patrol", "route": [[x, z], ...] }

   Brains: 'idle' (stands, fidgets), 'skittish' / 'soar' / 'coil' (the spider, eagle and snake behaviours), 'wander' (strolls round its spot, or `area` [x0, z0, x1, z1]), 'patrol' (walks
   `route` on a loop), 'follow' (keeps near the hero; `run` to keep up). A game adds its own with
   kit.brain(name, (opts) => (c, dt) => { c.intent.world = true; c.intent.wx = ...; c.intent.wz = ...; }), where opts is the
   placed thing (so a brain can read its own fields). */
GB.module('cast', { needs: ['character', 'motion', 'hero', 'sound'] }, (gb) => {
  const game = gb.game;
  game.cast = game.cast || {};
  const BRAINS = {};
  const go = (c, tx, tz, speed) => {   // walk (speed ~0.4), jog (~1) towards a point; true when there
    const I = c.intent, P = c.state, dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz);
    I.world = true;
    if (d < 0.4) { I.wx = I.wz = 0; return true; }
    const k = Math.min(1, d) * speed / d;
    I.wx = dx * k; I.wz = dz * k;
    return false;
  };
  BRAINS.idle = () => (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; };
  BRAINS.wander = (opts) => {
    const st = { t: 0, tx: 0, tz: 0 };
    return (c, dt) => {
      const home = c.home || { x: 0, z: 0 }, a = opts.area || [home.x - 5, home.z - 5, home.x + 5, home.z + 5];
      if ((st.t -= dt) <= 0) { st.tx = lerp(a[0], a[2], Math.random()); st.tz = lerp(a[1], a[3], Math.random()); st.t = 4 + Math.random() * 6; }
      go(c, st.tx, st.tz, opts.speed || 0.4);
    };
  };
  BRAINS.patrol = (opts) => {
    const route = opts.route || [], st = { i: 0, wait: 0 };
    return (c, dt) => {
      if (!route.length) return BRAINS.idle()(c);
      if (st.wait > 0) { st.wait -= dt; c.intent.world = true; c.intent.wx = c.intent.wz = 0; return; }
      const [x, z] = route[st.i];
      if (go(c, x, z, opts.speed || 0.45)) { st.i = (st.i + 1) % route.length; st.wait = opts.pause || 0; }
    };
  };
  BRAINS.follow = (opts) => (c) => {
    const h = gb.hero.hero.state.pos, P = c.state, d = Math.hypot(h.x - P.pos.x, h.z - P.pos.z), near = opts.distance || 2;
    const I = c.intent;
    I.sprint = d > 8;
    if (d < near) { I.world = true; I.wx = I.wz = 0; return; }
    go(c, h.x, h.z, d > 5 || opts.run ? 1 : 0.5);
    I.jump = h.y > P.pos.y + 0.6 && P.grounded && Math.random() < 0.05;   // hop up after her
  };
  // Creature behaviours (from greybox v22): the spider rears up and flees when someone comes close, the eagle soars
  // in circles and drops onto perches, the snake coils up, hisses and slithers off.
  const rnd = (a, b) => a + Math.random() * (b - a);
  const toward = (c, x, z, mag) => { const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz) || 1; c.intent.world = true; c.intent.wx = dx / d * mag; c.intent.wz = dz / d * mag; return d; };
  const still = (c) => { c.intent.world = true; c.intent.wx = c.intent.wz = 0; c.intent.jump = c.intent.sprint = false; c.intent.vy = undefined; };
  const someoneNear = (c, r) => gb.character.ALL.some((o) => o !== c && !o.off && o.state && Math.hypot(o.state.pos.x - c.state.pos.x, o.state.pos.z - c.state.pos.z) < r && Math.abs(o.state.pos.y - c.state.pos.y) < 2.5 && !o.creature);
  const nearest = (c) => { let b = null, bd = Infinity; for (const o of gb.character.ALL) { if (o === c || o.creature || !o.state) continue; const d = o.state.pos.distanceTo(c.state.pos); if (d < bd) { bd = d; b = o; } } return b; };
  BRAINS.skittish = (opts) => {
    const ai = { mode: 'wander', t: 0, target: null };
    return (c, dt) => {
      const cr = c.creature, h = c.home || { x: 0, z: 0 }, home = opts.area || [h.x - 8, h.z - 8, h.x + 8, h.z + 8];
      still(c); ai.t += dt;
      if (!cr) return;
      if ((ai.mode === 'wander' || ai.mode === 'rest') && cr.state === 'land' && someoneNear(c, 4.5)) { ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; gb.sound.sfx('hiss', 1, cr.pos); }
      if (ai.mode === 'wander') {
        if (!ai.target || ai.t > 9 || cr.stuckT > 2) { ai.target = [rnd(home[0], home[2]), rnd(home[1], home[3])]; ai.t = 0; }
        if (toward(c, ai.target[0], ai.target[1], 0.55) < 1) { ai.mode = 'rest'; ai.t = 0; ai.dur = rnd(2, 4); }
      } else if (ai.mode === 'rest') { if (ai.t > ai.dur) { ai.mode = 'wander'; ai.target = null; } }
      else if (ai.mode === 'threat') { const o = nearest(c); if (o) toward(c, o.state.pos.x, o.state.pos.z, 0.06); if (ai.t > 1.3) { ai.mode = 'flee'; ai.t = 0; } }
      else if (ai.mode === 'flee') { const o = nearest(c); if (o) toward(c, cr.pos.x * 2 - o.state.pos.x, cr.pos.z * 2 - o.state.pos.z, 1); c.intent.sprint = true; if (ai.t > 3) { ai.mode = 'wander'; ai.target = null; } }
    };
  };
  BRAINS.soar = (opts) => {
    const ai = { mode: 'perched', t: 0, dur: rnd(4, 8), perch: 0 };
    return (c, dt) => {
      const cr = c.creature, I = c.intent;
      still(c); ai.t += dt;
      if (!cr) return;
      const h = c.home || { x: 0, y: 0, z: 0 }, ci = opts.circle || { x: h.x, z: h.z, r: 18, y: h.y + 16 }, perches = opts.perches || [[h.x, h.y, h.z]];
      if (ai.mode === 'soar') {
        if (cr.state !== 'fly') I.jump = true;
        const a = Math.atan2(cr.pos.z - ci.z, cr.pos.x - ci.x) + 0.55;
        toward(c, ci.x + Math.cos(a) * ci.r, ci.z + Math.sin(a) * ci.r, 0.8);
        I.vy = clamp((ci.y - cr.pos.y) * 0.6, -4, 5);
        if (ai.t > ai.dur && perches.length) { ai.mode = 'approach'; ai.perch = (ai.perch + 1) % perches.length; ai.t = 0; }
      } else if (ai.mode === 'approach') {
        const p = perches[ai.perch];
        if (cr.state !== 'fly') { ai.mode = 'perched'; ai.t = 0; ai.dur = rnd(10, 18); }
        else {
          const d = toward(c, p[0], p[2], 1);
          if (d > 3) { const m = clamp(d / 15, 0.25, 1); I.wx *= m; I.wz *= m; I.vy = clamp((p[1] + 5 - cr.pos.y) * 0.8, -6, 6); } else { I.wx *= 0.15; I.wz *= 0.15; I.vy = -3.5; }
          if (ai.t > 40) { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); }
        }
      } else if (ai.mode === 'perched') {
        if (cr.state === 'land' && ai.t > 3 && !cr.act && Math.random() < dt * 0.15) { cr.act = { name: Math.random() < 0.5 ? 'preen' : 'screech', t: 0, dur: 1.5 }; if (cr.act.name === 'screech') gb.sound.sfx('screech', 1, cr.pos); }
        if (ai.t > ai.dur || someoneNear(c, 5)) { ai.mode = 'takeoff'; ai.t = 0; cr.act = null; }
      } else if (ai.mode === 'takeoff') { I.jump = true; if (cr.state === 'fly') { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); } }
    };
  };
  BRAINS.coil = (opts) => {
    const ai = { mode: 'start', t: 0, target: null };
    return (c, dt) => {
      const cr = c.creature, h = c.home || { x: 0, z: 0 }, home = opts.area || [h.x - 6, h.z - 6, h.x + 6, h.z + 6];
      still(c); ai.t += dt;
      if (!cr) return;
      if (ai.mode === 'start') { ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(4, 8); cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true }; }
      if (ai.mode !== 'threat' && ai.mode !== 'flee' && someoneNear(c, 3.5)) { ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'threat', t: 0, dur: 1.6, lock: true }; gb.sound.sfx('hiss', 1, cr.pos); }
      if (ai.mode === 'wander') {
        if (!ai.target) ai.target = [rnd(home[0], home[2]), rnd(home[1], home[3])];
        if (toward(c, ai.target[0], ai.target[1], 0.6) < 1.2 || ai.t > 25 || cr.stuckT > 3) { ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(6, 10); ai.target = null; if (cr.state === 'land') cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true }; }
      } else if (ai.mode === 'coil') { if (ai.t > ai.dur) { ai.mode = 'wander'; ai.t = 0; cr.act = null; } }
      else if (ai.mode === 'threat') { if (ai.t > 1.6) { ai.mode = 'flee'; ai.t = 0; } }
      else if (ai.mode === 'flee') { const o = nearest(c); if (o) toward(c, cr.pos.x * 2 - o.state.pos.x, cr.pos.z * 2 - o.state.pos.z, 1); c.intent.sprint = true; if (ai.t > 2.5) { ai.mode = 'wander'; ai.t = 0; ai.target = null; } }
    };
  };
  const brain = (name, opts) => { const B = BRAINS[name || 'idle'] || BRAINS.idle; return B(opts || {}); };

  // A design: its body, colours and movement, from the game file's cast (or given inline).
  const designOf = (spec) => Object.assign({}, typeof spec.design === 'string' ? game.cast[spec.design] || {} : spec.design || {},
    ...['body', 'species', 'size', 'height', 'build', 'colors', 'movement', 'name'].filter((k) => spec[k] !== undefined).map((k) => ({ [k]: spec[k] })));
  function spawn(spec) {
    const d = designOf(spec), at = spec.at || [0, 0, 0];
    const c = gb.character.make({ name: spec.name || d.name || spec.design || 'character', body: d, colors: d.colors, at, yaw: spec.yaw || 0,
      brain: brain(spec.brain, spec) });
    if (d.movement) c.spec.body.movement = d.movement;
    c.design = typeof spec.design === 'string' ? spec.design : null;
    return c;
  }
  gb.thing('character', { label: 'Character', place: (s) => spawn(s), remove: (c) => gb.character.remove(c) });

  return { BRAINS, brain, spawn, designOf,
    kit: {
      design: (id, cfg) => { if (cfg) game.cast[id] = cfg; return game.cast[id]; },
      designs: () => Object.assign({}, game.cast),
      spawnCharacter: (spec) => spawn(spec),
      // v22's kit.spawnCritter: a creature with its own behaviour (opts: area / circle / perches / any thing field)
      spawnCritter: (kind, x, y, z, opts) => gb.kit.place(Object.assign({ type: 'character', design: { species: kind }, at: [x, y || 0, z],
        brain: { spider: 'skittish', eagle: 'soar', snake: 'coil' }[kind] || 'wander' }, opts || {})),
      brain: (name, maker) => { BRAINS[name] = maker; return name; }
    } };
});

// ===== kits/assets  (src/kits/assets.js)
GB.layer = 'kits';
/* ASSETS: the path from greybox to real art (from greybox v22's 33-assets.js), for any character. Needs
   vendor/GLTFLoader.js (the page loads it).
     kit.attachModel(target, src, { boneMap, scale, rotate, offset, form }): a rigged glTF / GLB model driven by a
       greybox skeleton, so every move, emote, ragdoll and transformation still works. target: 'hero', a character,
       a character's name, 'design:<cast id>' (every character of that design), 'dog' or 'mount' (the first of
       each). form: the body the model is for (default: the body it has now); a character that changes form shows
       the model made for the form it is in. boneMap: { modelBoneName: 'greyboxJoint', ... } or 'mixamo';
       unmapped model bones keep their bind pose.
     kit.swapPiece(target, src, { fit, stretch, rotate, scale }): a model in place of a grey piece, keeping its
       collision. target: a city piece name like 'building:Office tower', a placed thing's spec, a prop, an
       interior, a box (what kit.box returns), a mesh or a list of meshes.
     kit.loadModel(src): the raw glTF (src: a URL, a File / Blob or an ArrayBuffer).
     0 or the View button: model / skeleton / both, to check a match.
   The game file's "assets" load at start: { "hero": { "url", "boneMap" }, "forms": { "shiba": { "url" } },
   "designs": { "guard": { "url", "boneMap" } }, "dog": {...}, "mount": {...}, "pieces": [{ "target", "url" }] }.
   A .glb dropped onto the page goes on player one (Mixamo names unless the game file says otherwise), or to
   kit.onModelDrop if the game set one. A page opened from disk cannot load files by URL: serve the folder or drop it in. */
GB.module('assets', { needs: ['render', 'character', 'hero', 'ui', 'input'], uses: ['cast'] }, (gb) => {
  const { scene } = gb.render, game = gb.game;
  const ASSET = { loader: null, rigs: [], view: 'model', dropFn: null };
  function loadModel(src) {
    return new Promise((resolve, reject) => {
      if (!T.GLTFLoader) return reject(new Error('vendor/GLTFLoader.js is not loaded'));
      const Ld = ASSET.loader || (ASSET.loader = new T.GLTFLoader());
      if (src instanceof ArrayBuffer) return Ld.parse(src, '', resolve, reject);
      if (typeof src === 'object' && src && src.asset) return Ld.parse(JSON.stringify(src), '', resolve, reject);   // a glTF as data
      if (typeof Blob !== 'undefined' && src instanceof Blob) return src.arrayBuffer().then((buf) => Ld.parse(buf, '', resolve, reject), reject);
      Ld.load(src, resolve, undefined, () => reject(new Error('Could not load ' + src + (location.protocol === 'file:' ? ' (a page opened from disk cannot load files: serve the folder, e.g. python3 -m http.server, or drop the file onto the page)' : ''))));
    });
  }
  const formOf = (c) => (c.creature ? c.creature.id : 'human');
  function characterOf(name) {
    if (!name || name === 'hero') return [gb.hero.hero];
    if (name.isObject3D === undefined && name.state && name.rig) return [name];   // a character
    if (typeof name === 'string' && name.startsWith('design:')) return gb.character.ALL.filter((c) => c.design === name.slice(7));
    if (name === 'dog') { const d = gb.character.ALL.find((c) => c.dog); return d ? [d] : []; }
    if (name === 'mount') { const m = gb.character.ALL.find((c) => c.mount); return m ? [m] : []; }
    return gb.character.ALL.filter((c) => c.name === name);
  }
  // The character's own grey meshes (not the shift bones grown onto it), so model view can hide just these.
  function greyMeshes(c) {
    const out = [];
    (function collect(o) { if (o.userData.shift) return; if (o.isMesh) out.push(o); for (const k of o.children) collect(k); })(c.creature ? c.creature.body : c.rig);
    if (c.creature && c.creature.membrane) out.push(c.creature.membrane);
    return out;
  }
  const heightOf = (c) => (c.creature ? c.creature.cfg.height : (c.bodyCfg && c.bodyCfg.height) || 1.68 * (c.K || 1));
  // Ready-made name maps. Mixamo's names (also the usual names from Blender's Rigify export and many store models).
  const BONE_MAPS = {
    mixamo: { Hips: 'pelvis', Spine: 'spine1', Spine1: 'spine2', Spine2: 'spine4', Neck: 'neck', Head: 'head',
      LeftShoulder: 'clavicleL', LeftArm: 'shoulderL', LeftForeArm: 'elbowL', LeftHand: 'wristL',
      RightShoulder: 'clavicleR', RightArm: 'shoulderR', RightForeArm: 'elbowR', RightHand: 'wristR',
      LeftUpLeg: 'hipL', LeftLeg: 'kneeL', LeftFoot: 'ankleL', LeftToeBase: 'footL',
      RightUpLeg: 'hipR', RightLeg: 'kneeR', RightFoot: 'ankleR', RightToeBase: 'footR' }
  };
  for (const S of ['Left', 'Right']) for (const [f, g] of [['Thumb', 'thumb'], ['Index', 'index'], ['Middle', 'middle'], ['Ring', 'ring'], ['Pinky', 'pinky']])
    for (let i = 1; i <= 3; i++) BONE_MAPS.mixamo[S + 'Hand' + f + i] = g + i + S[0];
  // A model bone by name: exact, or ignoring case, punctuation and a prefix ('mixamorig:Hips' loads as 'mixamorigHips').
  const normName = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  function findBone(model, name) {
    const exact = model.getObjectByName(name);
    if (exact) return exact;
    const want = normName(name);
    let hit = null, tail = null;
    model.traverse((o) => { if (hit || !o.name) return; const n = normName(o.name); if (n === want) hit = o; else if (!tail && n.endsWith(want)) tail = o; });
    return hit || tail;
  }
  const qA = new T.Quaternion(), qB = new T.Quaternion(), qC = new T.Quaternion(), vA = new T.Vector3(), vB = new T.Vector3();
  const childDir = (o, out) => {   // the way a joint or bone points: toward its first child with an offset
    const k = o.children.find((q) => !q.isMesh && q.position.lengthSq() > 1e-8);
    return k ? out.copy(k.position).normalize() : null;
  };
  // Pair each model bone with its joint, at rest. Done again whenever the character's skeleton is rebuilt.
  function bind(R) {
    const c = R.c, N = c.nodes, root = c.rig, model = R.model, map = R.map;
    R.rig = root; R.grey = greyMeshes(c); R.pairs = []; R.missing = [];
    model.position.set(0, 0, 0); model.quaternion.identity();
    model.updateMatrixWorld(true);
    if (!R.sized) {   // size: the model's height to the body's, unless a scale is given
      const size = new T.Box3().setFromObject(model).getSize(new T.Vector3());
      model.scale.setScalar(R.opts.scale || (size.y > 1e-4 ? heightOf(c) / size.y : 1));
      R.sized = true; model.updateMatrixWorld(true);
    }
    // Rest poses: the greybox rig with every joint at zero, the model in its bind pose, both in their roots' space.
    for (const b of R.restBones) b.o.quaternion.copy(b.q);
    model.updateMatrixWorld(true);
    const saved = new Map();
    for (const j of Object.values(N)) { saved.set(j, j.quaternion.clone()); j.quaternion.identity(); }
    root.updateMatrixWorld(true);
    const rootInv = root.getWorldQuaternion(new T.Quaternion()).invert(), modelInv = model.getWorldQuaternion(new T.Quaternion()).invert();
    for (const [boneName, jointName] of Object.entries(map)) {
      const bone = findBone(model, boneName), joint = N[jointName];
      if (!bone || !joint) { if (joint && R.named && /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(boneName)) continue;   // a ready-made map's fingers: fine if the model has none
        R.missing.push(!bone ? 'model bone ' + boneName : 'joint ' + jointName); continue; }
      const qj0 = rootInv.clone().multiply(joint.getWorldQuaternion(new T.Quaternion()));
      const qb0 = modelInv.clone().multiply(bone.getWorldQuaternion(new T.Quaternion()));
      const gd = childDir(joint, vA), md = childDir(bone, vB);   // line the bone up with the joint at rest, so only motion is copied
      let align = new T.Quaternion();
      if (gd && md) align = new T.Quaternion().setFromUnitVectors(md.applyQuaternion(qb0).normalize(), gd.applyQuaternion(qj0).normalize());
      let depth = 0; for (let o = bone; o && o !== model; o = o.parent) depth++;
      R.pairs.push({ bone, joint, qj0inv: qj0.clone().invert(), qb0: align.multiply(qb0), depth, hips: jointName === 'pelvis' || (jointName === 'spine1' && !map.pelvis) });
    }
    for (const [j, q] of saved) j.quaternion.copy(q);
    R.pairs.sort((a, b) => a.depth - b.depth);
  }
  async function attachModel(target, src, opts) {
    opts = opts || {};
    const list = characterOf(target);
    if (!list.length) throw new Error('kit.attachModel: no character ' + target);
    const map = typeof opts.boneMap === 'string' ? BONE_MAPS[opts.boneMap] : opts.boneMap || (list[0].creature ? {} : BONE_MAPS.mixamo);
    if (!map) throw new Error('kit.attachModel: no bone map called ' + opts.boneMap + ' (' + Object.keys(BONE_MAPS).join(', ') + ')');
    const out = [];
    for (const c of list) {
      const gltf = await loadModel(src), model = gltf.scene;
      model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } o.userData.noBatch = true; });
      scene.add(model);
      const restBones = []; model.traverse((o) => restBones.push({ o, q: o.quaternion.clone() }));
      const R = { c, form: opts.form || formOf(c), model, map, named: typeof opts.boneMap === 'string' || !opts.boneMap, opts, restBones,
        rotate: (opts.rotate || 0) * Math.PI / 180, offset: new T.Vector3(...(opts.offset || [0, 0, 0])) };
      ASSET.rigs = ASSET.rigs.filter((q) => { if (q.c === c && q.form === R.form) { gb.render.dispose(q.model); return false; } return true; });   // one model per character and form
      ASSET.rigs.push(R);
      if (formOf(c) === R.form) bind(R);
      out.push(R);
      if (R.missing && R.missing.length) console.warn('greybox kit.attachModel: not found:', R.missing.join(', '));
    }
    gb.ui.show('bView', true);
    const miss = out[0].missing ? out[0].missing.length : 0;
    gb.ui.toast('Model attached to ' + (typeof target === 'string' ? target : target.name || 'hero') + (miss ? ' (' + miss + ' names not found: see console)' : ''));
    return out.length === 1 ? out[0] : out;
  }
  function detachModel(R) {
    const i = ASSET.rigs.indexOf(R); if (i < 0) return false;
    ASSET.rigs.splice(i, 1); gb.render.dispose(R.model); if (R.grey) for (const m of R.grey) m.visible = true;
    return true;
  }
  gb.on('rebuild', (c) => { for (const R of ASSET.rigs) if (R.c === c) { R.pairs = null; if (formOf(c) === R.form) bind(R); } });
  gb.on('characterGone', (c) => { for (const R of ASSET.rigs.slice()) if (R.c === c) detachModel(R); });
  // Every frame, after the skeletons are posed: copy each joint's motion onto its bone.
  gb.phase('pose', () => {
    for (const R of ASSET.rigs) {
      const c = R.c, on = !c.off && !c.morph && formOf(c) === R.form && c.rig.visible;
      if (on && (!R.pairs || R.rig !== c.rig)) bind(R);
      R.model.visible = on && ASSET.view !== 'skeleton';
      if (R.grey) { const showGrey = ASSET.view !== 'model' || !on; for (const m of R.grey) if (formOf(c) === R.form) m.visible = showGrey; }
      if (!on) continue;
      const root = c.rig;
      root.updateMatrixWorld(true);
      const rootQ = root.getWorldQuaternion(qC);
      R.model.position.copy(root.getWorldPosition(vA)).add(R.offset);
      R.model.quaternion.copy(rootQ).multiply(qA.setFromAxisAngle(vB.set(0, 1, 0), R.rotate));
      R.model.updateMatrixWorld(true);
      const rootInv = rootQ.clone().invert(), modelQ = R.model.quaternion.clone();
      for (const p of R.pairs) {   // the joint's turn from rest, in the rig's own space, applied to the bone's (aligned) rest
        const qj = rootInv.clone().multiply(p.joint.getWorldQuaternion(qA));
        const want = modelQ.clone().multiply(qj.multiply(p.qj0inv).multiply(p.qb0));
        const parentQ = p.bone.parent.getWorldQuaternion(qB);
        p.bone.quaternion.copy(parentQ.invert().multiply(want));
        if (p.hips) p.bone.position.copy(p.bone.parent.worldToLocal(p.joint.getWorldPosition(vA)));   // the hips go where the pelvis goes
        p.bone.updateMatrixWorld(true);
      }
    }
  });
  function toggleView(v) {
    if (!ASSET.rigs.length) { gb.ui.toast('No model attached yet'); return ASSET.view; }
    ASSET.view = v || { model: 'skeleton', skeleton: 'both', both: 'model' }[ASSET.view];
    const b = document.getElementById('bView'); if (b) b.textContent = 'View: ' + ASSET.view;
    gb.ui.toast('View: ' + ASSET.view);
    return ASSET.view;
  }
  gb.ui.button('bView', 'View: model', () => toggleView()); gb.ui.show('bView', false);
  gb.input.action('modelView', { keys: ['Digit0'], hint: 'model / skeleton view', players: 'one', when: () => ASSET.rigs.length > 0 });
  gb.phase('input', () => { if (gb.input.one.pressed('modelView')) toggleView(); });
  // ---- a model in place of a grey piece: the grey meshes hide; their collision stays
  function meshesOf(target) {
    let meshes = [], interior = null, prop = null;
    const collect = (o) => o.traverse((q) => { if (q.isMesh) meshes.push(q); });
    if (typeof target === 'string') {
      const g = gb.kit.cityPieces ? gb.kit.cityPieces().find((q) => q.name === target) : null;
      if (!g) throw new Error('kit.swapPiece: no city piece called ' + target + ' (kit.cityPieces() lists them)');
      collect(g);
    } else if (Array.isArray(target)) meshes = target.map((m) => m.mesh || m);
    else if (target && target.type && gb.kit.placed) {   // a placed thing's spec
      const r = gb.kit.placed().find((q) => q.spec === target);
      if (!r) throw new Error('kit.swapPiece: that thing is not placed');
      return meshesOf(r.handle);
    } else if (target && target.k && target.mesh) { prop = target; meshes = [target.mesh]; }
    else if (target && target.meshes && target.x0 !== undefined) { interior = target; meshes = target.meshes.map((e) => e.m); }
    else if (target && target.mesh) meshes = [target.mesh];
    else if (target && target.isObject3D) collect(target);
    return { meshes, interior, prop };
  }
  async function swapPiece(target, src, opts) {
    opts = opts || {};
    const { meshes, interior, prop } = meshesOf(target);
    if (!meshes.length) throw new Error('kit.swapPiece: nothing to replace');
    const gltf = await loadModel(src), model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const box3 = new T.Box3();   // fit the model into the grey piece's box, standing on its base
    for (const m of meshes) { m.updateMatrixWorld(true); box3.expandByObject(m); }
    const want = box3.getSize(new T.Vector3()), bottom = new T.Vector3((box3.min.x + box3.max.x) / 2, box3.min.y, (box3.min.z + box3.max.z) / 2);
    model.rotation.y = (opts.rotate || 0) * Math.PI / 180;
    model.updateMatrixWorld(true);
    const hs = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    if (opts.scale) model.scale.setScalar(opts.scale);
    else if (opts.fit !== false) {
      const k = [want.x / Math.max(hs.x, 1e-4), want.y / Math.max(hs.y, 1e-4), want.z / Math.max(hs.z, 1e-4)];
      if (opts.stretch) model.scale.set(k[0], k[1], k[2]); else model.scale.setScalar(Math.min(...k));
    }
    model.updateMatrixWorld(true);
    const fitted = new T.Box3().setFromObject(model), fc = new T.Vector3((fitted.min.x + fitted.max.x) / 2, fitted.min.y, (fitted.min.z + fitted.max.z) / 2);
    model.position.add(bottom.sub(fc));
    if (meshes.length === 1 && !interior) {   // one mesh (a prop, a box): the model rides on it, so it moves, rolls and hides with it
      const m = meshes[0];
      m.material = m.material.clone(); m.material.visible = false;
      m.attach(model);
    } else {
      scene.add(model);
      for (const m of meshes) { m.visible = false; m.userData.swapped = true; m.userData.swapModel = model; }
      if (interior) interior.model = model;
    }
    model.userData.swapFor = prop || interior || target;
    gb.emit('swapPiece', target, model);
    return model;
  }
  // ---- a .glb / .gltf dropped onto the page
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(glb|gltf)$/i.test(q.name));
    if (!f) return;
    e.preventDefault();
    if (ASSET.dropFn) ASSET.dropFn(f);
    else { const c = gb.character.ALL.find((q) => q.player === 0) || gb.hero.hero; const A = game.assets || {}; attachModel(c, f, (c === gb.hero.hero && A.hero) || { boneMap: c.creature ? {} : 'mixamo' }).catch((err) => gb.ui.toast(String(err.message || err))); }
  });
  // ---- the game file's models, at start
  gb.on('placed', () => {
    const A = game.assets; if (!A) return;
    const fail = (what) => (err) => { gb.ui.toast(what + ': ' + (err.message || err)); console.warn(err); };
    if (A.hero && A.hero.url) attachModel('hero', A.hero.url, A.hero).catch(fail('hero model'));
    for (const [form, a] of Object.entries(A.forms || {})) if (a.url) attachModel('hero', a.url, Object.assign({ form }, a)).catch(fail(form + ' model'));
    for (const [id, a] of Object.entries(A.designs || {})) if (a.url) attachModel('design:' + id, a.url, a).catch(fail(id + ' model'));
    if (A.dog && A.dog.url) attachModel('dog', A.dog.url, A.dog).catch(fail('dog model'));
    if (A.mount && A.mount.url) attachModel('mount', A.mount.url, A.mount).catch(fail('mount model'));
    for (const p of A.pieces || []) swapPiece(p.target, p.url, p).catch(fail(p.target));
  });
  return { ASSET, BONE_MAPS, bind,
    kit: {
      loadModel: (src) => loadModel(src), attachModel: (target, src, opts) => attachModel(target, src, opts), detachModel: (R) => detachModel(R),
      swapPiece: (target, src, opts) => swapPiece(target, src, opts), boneMaps: BONE_MAPS, modelView: (v) => (v ? toggleView(v) : ASSET.view),
      onModelDrop: (f) => { ASSET.dropFn = f; }, models: () => ASSET.rigs.map((R) => ({ character: R.c.name, form: R.form, bones: R.pairs ? R.pairs.length : 0, visible: R.model.visible }))
    } };
});

// ===== kits/blocks  (src/kits/blocks.js)
GB.layer = 'kits';
/* BLOCKS: movement pieces for any level. The moves themselves live in body/motion (every character can use them);
   this kit builds the pieces and tells the motion code where they are.

   Things (game file or kit.place):
     { type: 'zipline',    from: [x, y, z], to: [x, y, z] }              jump up and grab it; it carries you down
     { type: 'pole',       at: [x, y0, z], height }                       climb it and spin round it
     { type: 'bar',        at: [x, y, z], length, alongX, posts }         swing on it, let go to fly
     { type: 'ladder',     at: [x, y0, z], height, alongX }               climb it
     { type: 'trampoline', at: [x, y, z], size: [w, h, d], bounce }       land on it and it throws you up */
GB.module('blocks', { needs: ['level', 'motion', 'character', 'sound', 'render'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render;
  const METAL = 0x7b8189;
  function zipline(a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const dir = B.clone().sub(A), len = dir.length();
    dir.normalize();
    const cable = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, len, 6), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.4 }));
    cable.position.copy(A).add(B).multiplyScalar(0.5);
    cable.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    scene.add(cable);
    const posts = [];
    for (const end of [A, B]) {   // a post at each end
      const post = new T.Mesh(new T.BoxGeometry(0.12, 2.6, 0.12), L.mat(L.colors.DARK));
      post.position.set(end.x, end.y - 1.1, end.z); post.castShadow = true;
      scene.add(post); posts.push(post);
    }
    const z = { A, B, dir, len, meshes: [cable, ...posts] };
    M.ZIPS.push(z);
    return z;
  }
  function pole(x, z, height, y0) {
    y0 = y0 || 0;
    const m = L.addMesh(new T.CylinderGeometry(0.05, 0.05, height, 10), METAL);
    m.position.set(x, y0 + height / 2, z);
    const p = { x, z, y0, y1: y0 + height, mesh: m, meshes: [m] };
    M.POLES.push(p);
    return p;
  }
  function bar(x, y, z, length, alongX, posts) {
    const m = L.addMesh(new T.CylinderGeometry(0.035, 0.035, length, 10), METAL);
    m.position.set(x, y, z); m.rotation.set(alongX ? 0 : Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    const pieces = [];
    if (posts !== false) for (const e of [-1, 1]) {   // uprights at both ends (solid: something to run into)
      const px = alongX ? x + e * length / 2 : x, pz = alongX ? z : z + e * length / 2;
      pieces.push(L.box(px, 0, pz, 0.12, y + 0.06, 0.12, METAL));
    }
    const b = { x, y, z, len: length, alongX: !!alongX, mesh: m, meshes: [m], pieces };
    M.BARS.push(b);
    return b;
  }
  function ladder(x, z, height, alongX, y0) {
    y0 = y0 || 0;
    const w = 0.55, made = L.box(x, y0, z, alongX ? w : 0.1, height, alongX ? 0.1 : w, L.colors.CLIMB, true);
    made.mesh.visible = false;   // the solid is what she climbs; rails and rungs are what you see
    made.solid.ladder = true; made.solid.surface = 'metal';
    const col = 0x8a6f4d, meshes = [];
    for (const e of [-1, 1]) { const r = L.addMesh(new T.BoxGeometry(0.05, height, 0.05), col); r.position.set(x + (alongX ? e * w / 2 : 0), y0 + height / 2, z + (alongX ? 0 : e * w / 2)); meshes.push(r); }
    for (let y = 0.3; y < height; y += 0.3) { const r = L.addMesh(new T.BoxGeometry(alongX ? w : 0.04, 0.04, alongX ? 0.04 : w), col); r.position.set(x, y0 + y, z); meshes.push(r); }
    made.meshes = meshes;
    return made;
  }
  const BOUNCERS = [];
  function trampoline(x, y, z, w, h, d, bounce) {
    const b = L.box(x, y, z, w, h || 0.4, d, L.colors.COOL);
    b.solid.bounce = bounce || 13;
    BOUNCERS.push(b.solid);
    return b;
  }
  // Anyone landing on a trampoline goes back up (after the move, so the landing has happened).
  function bounceOn(s0) {
    for (const s of BOUNCERS) {
      if (s0.pos.x > s.x0 && s0.pos.x < s.x1 && s0.pos.z > s.z0 && s0.pos.z < s.z1 && Math.abs(s0.pos.y - s.y1) < 0.08 && s0.vel.y <= 0.01) {
        s0.vel.y = s.bounce; s0.grounded = false; s0.pos.y = s.y1 + 0.01; s0.coyote = 0;
        gb.sound.sfx('boing', 1, s0.pos);
        return true;
      }
    }
    return false;
  }
  gb.phase('physics', () => {
    if (!BOUNCERS.length) return;
    for (const c of gb.character.ALL) if (!c.off && c.state && c.state.grounded && !c.riding) bounceOn(c.state);
  });

  // Taking a piece out again (an editor removing it).
  const dropMeshes = (o) => { for (const m of o.meshes || []) { L.levelMeshes.splice(L.levelMeshes.indexOf(m), 1); gb.render.dispose(m); } };
  const out = (list, o) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); };
  gb.thing('zipline', { label: 'Zipline', place: (s) => zipline(s.from, s.to), remove: (z) => { out(M.ZIPS, z); for (const m of z.meshes) gb.render.dispose(m); } });
  gb.thing('pole', { label: 'Pole', place: (s) => pole(s.at[0], s.at[2], s.height || 4, s.at[1]), remove: (p) => { out(M.POLES, p); dropMeshes(p); } });
  gb.thing('bar', { label: 'Swing bar', place: (s) => bar(s.at[0], s.at[1], s.at[2], s.length || 3, s.alongX, s.posts), remove: (b) => { out(M.BARS, b); dropMeshes(b); for (const p of b.pieces) L.removePiece(p); } });
  gb.thing('ladder', { label: 'Ladder', place: (s) => ladder(s.at[0], s.at[2], s.height || 3, s.alongX, s.at[1]), remove: (l) => { dropMeshes(l); L.removePiece(l); } });
  gb.thing('trampoline', { label: 'Trampoline', place: (s) => { const [w, h, d] = s.size || [3, 0.4, 3]; return trampoline(s.at[0], s.at[1], s.at[2], w, h, d, s.bounce); },
    remove: (b) => { out(BOUNCERS, b.solid); L.removePiece(b); } });

  return { zipline, pole, bar, ladder, trampoline, BOUNCERS,
    kit: { zipline: (a, b) => zipline(a, b), pole: (x, z, height, y0) => pole(x, z, height, y0), bar: (x, y, z, length, alongX, posts) => bar(x, y, z, length, alongX, posts),
      ladder: (x, z, height, alongX, y0) => ladder(x, z, height, alongX, y0), trampoline: (x, y, z, w, h, d, bounce) => trampoline(x, y, z, w, h, d, bounce) } };
});

// ===== kits/editor  (src/kits/editor.js)
GB.layer = 'kits';
/* EDITOR: build and change the level in the running game, made for a phone first (from the "Level editor on phone"
   card). Edit (the menu button, or F2) freezes the world and puts a cursor on the ground:
     move the cursor (or what is picked) with the stick / WASD; drag the right side (or the mouse) to look round;
     tap a thing to pick it (it gets a box round it); the panel then moves it up and down, turns it, sizes it,
     changes its kind (a crate to a ball, a bench to a chair), copies or deletes it;
     Add places any thing type at the cursor; Undo steps back; Play goes back to the game with the changes in it.
   Everything edited is the game file's `things`, so Save file downloads the new game.greybox.js (or Copy puts it on
   the clipboard), and Keep stores it on this device: index.html?boot=draft opens the kept one. Things a content pack
   or the game's code places are not in the game file; Copy pack into file (on the panel) adds the pack's things to it
   so they can be edited too. */
GB.module('editor', { needs: ['render', 'ui', 'input', 'camera', 'level', 'character', 'hero'] }, (gb) => {
  const L = gb.level, { scene } = gb.render, I = gb.input;
  const EXTRAS = [];   // other kits add rows to the panel for what is picked: { html(spec, rec), act(action, spec, rec, ED) -> new spec }
  const ED = { on: false, cursor: new T.Vector3(0, 0, 0), sel: null, undo: [], acc: new T.Vector3(), moveT: 0, grid: 0.5 };
  // ---- the cursor and the selection box
  const cursor = new T.Group();
  const ring = new T.Mesh(new T.RingGeometry(0.32, 0.4, 32), new T.MeshBasicMaterial({ color: 0xffb020, side: T.DoubleSide, depthTest: false, transparent: true }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10;
  const stem = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 6), new T.MeshBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true }));
  stem.position.y = 0.5; stem.renderOrder = 10;
  cursor.add(ring, stem); cursor.visible = false;
  cursor.traverse((o) => { o.userData.noBatch = true; o.userData.editorUI = true; });
  scene.add(cursor);
  const selBox = new T.Box3Helper(new T.Box3(), 0xffb020); selBox.visible = false; selBox.userData.noBatch = true; selBox.userData.editorUI = true; scene.add(selBox);
  // ---- what a placed thing is made of (whatever its module returned for it)
  function objectsOf(h) {
    const out = [];
    const add = (v) => { if (v && v.isObject3D && !out.includes(v)) out.push(v); };
    if (!h) return out;
    add(h);
    for (const v of Object.values(h)) {
      add(v);
      if (Array.isArray(v)) for (const e of v) { add(e); if (e && typeof e === 'object') { add(e.mesh); add(e.m); add(e.g); add(e.root); } }
    }
    return out;
  }
  function boxOf(h) {
    const b = new T.Box3();
    for (const o of objectsOf(h)) if (o.parent) b.expandByObject(o);
    if (b.isEmpty() && h && h.state && h.state.pos) b.setFromCenterAndSize(h.state.pos.clone().setY(h.state.pos.y + 0.8), new T.Vector3(0.6, 1.7, 0.6));
    if (b.isEmpty() && h && h.pos && h.pos.isVector3) b.setFromCenterAndSize(h.pos.clone(), new T.Vector3(0.5, 0.5, 0.5));
    return b;
  }
  const records = () => gb.kit.placed();
  function pickAt(x, y) {
    const ray = new T.Raycaster(), ndc = new T.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, gb.render.camera);
    const owner = new Map();
    for (const r of records()) for (const o of objectsOf(r.handle)) owner.set(o, r);
    const hits = ray.intersectObjects(scene.children, true);
    for (const hit of hits) {
      if (hit.object.userData.editorUI || !hit.object.visible) continue;
      for (let o = hit.object; o; o = o.parent) if (owner.has(o)) return owner.get(o);
    }
    return null;
  }
  // ---- changing a spec
  const snap = (v) => Math.round(v / ED.grid) * ED.grid;
  function moveSpec(s, dx, dy, dz) {
    const n = JSON.parse(JSON.stringify(s));
    const shift = (a) => { if (!Array.isArray(a) || typeof a[0] !== 'number') return; if (a.length >= 3) { a[0] += dx; a[1] += dy; a[2] += dz; } else if (a.length === 2) { a[0] += dx; a[1] += dz; } };
    for (const k of ['at', 'from', 'to']) shift(n[k]);
    if (Array.isArray(n.area)) { n.area[0] += dx; n.area[2] += dx; n.area[1] += dz; n.area[3] += dz; }
    if (Array.isArray(n.route)) n.route.forEach((p) => { p[0] += dx; p[1] += dz; });
    if (typeof n.x0 === 'number') { n.x0 += dx; n.x1 += dx; n.z0 += dz; n.z1 += dz; if (typeof n.y === 'number') n.y += dy; }
    if (Array.isArray(n.stairs)) { n.stairs[0] += dx; n.stairs[2] += dx; n.stairs[1] += dz; n.stairs[3] += dz; }
    if (Array.isArray(n.walls)) n.walls.forEach((w) => { w[0] += dx; w[2] += dx; w[1] += dz; w[3] += dz; });
    if (Array.isArray(n.furniture)) n.furniture.forEach((f) => { f[1] += dx; f[2] += dz; });
    return n;
  }
  const DIRS = ['+z', '+x', '-z', '-x'];
  function turnSpec(s) {
    const n = JSON.parse(JSON.stringify(s));
    if (n.dir) n.dir = DIRS[(DIRS.indexOf(n.dir) + 1) % 4];
    else if ('alongX' in n || ['bar', 'ladder', 'door', 'zipline'].includes(n.type)) n.alongX = !n.alongX;
    else n.yaw = Math.round((((n.yaw || 0) + Math.PI / 4) % (Math.PI * 2)) * 1e4) / 1e4;
    if (Array.isArray(n.size) && !n.dir && n.type !== 'mover' && n.size.length === 3 && n.type === 'box') { const w = n.size[0]; n.size[0] = n.size[2]; n.size[2] = w; delete n.yaw; }   // a box turns by swapping its sides
    return n;
  }
  function sizeSpec(s, axis, d) {
    const n = JSON.parse(JSON.stringify(s));
    const i = { w: 0, h: 1, d: 2 }[axis];
    if (Array.isArray(n.size)) n.size[i] = Math.max(0.1, Math.round((n.size[i] + d) * 100) / 100);
    else if (axis === 'h' && typeof n.height === 'number') n.height = Math.max(0.5, n.height + d);
    else if (axis === 'h' && typeof n.length === 'number') n.length = Math.max(0.5, n.length + d);
    else if (typeof n.r === 'number') n.r = Math.max(0.3, n.r + d * 0.5);
    else if (Array.isArray(n.area)) { if (axis === 'w') n.area[2] += d; if (axis === 'd') n.area[3] += d; if (axis === 'h') n.depth = Math.max(1, (n.depth || 3) + d); }
    else if (typeof n.size === 'number' || n.type === 'character' || n.type === 'dog' || n.type === 'mount') n.size = Math.max(0.3, Math.round(((n.size || 1) + d * 0.2) * 100) / 100);
    else return null;
    return n;
  }
  function apply(oldSpec, newSpec, note) {
    if (!newSpec) { gb.ui.toast('That does not change'); return; }
    const h = gb.kit.replace(oldSpec, newSpec);
    ED.undo.push({ kind: 'replace', from: oldSpec, to: newSpec });
    select(records().find((r) => r.spec === newSpec) || null);
    if (note) gb.ui.toast(note);
    return h;
  }
  function select(r) {
    ED.sel = r;
    selBox.visible = !!r;
    if (r) { selBox.box.copy(boxOf(r.handle)); const c = selBox.box.getCenter(new T.Vector3()); ED.cursor.set(c.x, selBox.box.min.y, c.z); }
    render();
  }
  // ---- adding: a sensible first spec for each type, at the cursor
  function defaultSpec(type, at) {
    const [x, y, z] = [snap(at.x), Math.max(0, Math.round(at.y * 2) / 2), snap(at.z)];
    const D = {
      box: { at: [x, y, z], size: [2, 1, 2] }, ramp: { at: [x, y, z], size: [2, 1, 3], dir: '+z' }, pool: { area: [x - 3, z - 3, x + 3, z + 3], depth: 3 },
      mover: { size: [3, 0.3, 3], from: [x, y, z], to: [x, y + 4, z], period: 8, wait: 1 }, zipline: { from: [x, y + 5, z], to: [x + 10, y + 2, z] },
      pole: { at: [x, y, z], height: 4 }, bar: { at: [x, y + 2.4, z], length: 3, alongX: true }, ladder: { at: [x, y, z], height: 4, alongX: true },
      trampoline: { at: [x, y, z], size: [3, 0.4, 3] }, rope: { at: [x, y + 6, z], length: 5 }, seat: { kind: 'bench', at: [x, y, z], yaw: 0 },
      prop: { kind: 'crate', at: [x, y, z] }, pins: { at: [x, z] }, dominoes: { from: [x, z], count: 16 }, seesaw: { at: [x, y + 1, z] }, wreckingball: { at: [x, y + 9, z] },
      character: { design: { name: 'Person', body: 'woman' }, at: [x, y, z], brain: 'wander' }, item: { item: 'bat', at: [x, y, z] },
      door: { at: [x, z], alongX: true }, key: { name: 'red', at: [x, y, z] }, switch: { at: [x, y, z], id: 'switch' + Math.floor(Math.random() * 1000) },
      lift: { at: [x, z], size: [3, 3], from: 0, to: 4 }, breakable: { at: [x, y, z], size: [2, 2, 0.2], material: 'glass' }, checkpoint: { at: [x, y, z], name: 'Checkpoint' },
      crew: { role: 'scout', at: [x, y, z], route: [[x, z], [x + 6, z]] }, interior: { preset: 'shop', at: [x, z] }, ring: { at: [x, y + 3, z], r: 2 }, flag: { at: [x, y, z] },
      dog: { at: [x, y, z] }, mount: { species: 'ocelot', at: [x, y, z] }
    };
    return Object.assign({ type }, D[type] || { at: [x, y, z] });
  }
  function add(type) {
    const s = defaultSpec(type, ED.cursor);
    const h = gb.kit.place(s);
    if (!h) { gb.ui.toast('Could not place a ' + type); return; }
    ED.undo.push({ kind: 'add', spec: s });
    select(records().find((r) => r.spec === s) || null);
    gb.ui.toast('Added ' + ((gb.kit.thingDef(type) || {}).label || type));
  }
  function remove() {
    const r = ED.sel; if (!r) return;
    const i = gb.game.things.indexOf(r.spec);
    gb.kit.unplace(r.spec);
    ED.undo.push({ kind: 'remove', spec: r.spec, index: i });
    select(null); gb.ui.toast('Deleted');
  }
  function duplicate() {
    const r = ED.sel; if (!r) return;
    const s = moveSpec(r.spec, 1, 0, 1);
    gb.kit.place(s); ED.undo.push({ kind: 'add', spec: s });
    select(records().find((q) => q.spec === s) || null); gb.ui.toast('Copied');
  }
  function undo() {
    const u = ED.undo.pop();
    if (!u) { gb.ui.toast('Nothing to undo'); return; }
    if (u.kind === 'add') gb.kit.unplace(u.spec);
    if (u.kind === 'remove') { gb.kit.place(u.spec); const g = gb.game.things, j = g.indexOf(u.spec); if (j >= 0 && u.index >= 0) { g.splice(j, 1); g.splice(u.index, 0, u.spec); } }
    if (u.kind === 'replace') gb.kit.replace(u.to, u.from);
    select(null); gb.ui.toast('Undone');
  }
  function cycleField(field) {
    const r = ED.sel; if (!r) return;
    const def = gb.kit.thingDef(r.spec.type), opts = def && def.fields && def.fields[field];
    if (!opts) return;
    const n = JSON.parse(JSON.stringify(r.spec));
    n[field] = opts[(opts.indexOf(n[field]) + 1) % opts.length];
    apply(r.spec, n, field + ': ' + n[field]);
  }
  // ---- saving
  function fileText() { return gb.kit.gameFile(); }
  function download() {
    const blob = new Blob([fileText()], { type: 'text/javascript' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'game.greybox.js'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    gb.ui.toast('Saved game.greybox.js');
  }
  function copy() {
    const text = fileText();
    try { navigator.clipboard.writeText(text).then(() => gb.ui.toast('Game file copied'), () => gb.ui.toast('Could not copy')); } catch (err) { gb.ui.toast('Could not copy'); }
  }
  function keep() {
    try { localStorage.setItem('greybox-draft', JSON.stringify(gb.kit.exportGame())); gb.ui.toast('Kept on this device (open with ?boot=draft)'); } catch (err) { gb.ui.toast('Could not keep it'); }
  }
  function copyPacks() {   // content packs' things into the game file, and the packs switched off, so they can be edited
    let n = 0;
    for (const r of records()) if (!r.saved) { gb.game.things.push(r.spec); n++; }
    for (const name of Object.keys(gb.modules)) if (gb.layer(name) === 'content' && gb.modules[name] && name !== 'dog' && name !== 'mount' && gb[name] && gb[name].THINGS) gb.game.modules[name] = false;
    gb.ui.toast(n + ' things now in the game file');
  }
  // ---- the panel
  const panel = gb.ui.sheet('editor', 'Edit level', null, { top: true });
  panel.el.querySelector('header button').textContent = 'Play';
  function render() {
    const r = ED.sel, b = [];
    const btn = (a, label, extra) => '<button type="button" data-a="' + a + '"' + (extra || '') + '>' + label + '</button>';
    if (r) {
      const def = gb.kit.thingDef(r.spec.type) || {};
      b.push('<p><b>' + (def.label || r.spec.type) + '</b>' + (r.saved ? '' : ' (from a pack or code: not in the game file)') + '</p>');
      b.push('<div class="row">' + btn('up', 'Up') + btn('down', 'Down') + btn('turn', 'Turn') + '</div>');
      b.push('<div class="row">' + btn('w+', 'Wider') + btn('w-', 'Narrower') + btn('h+', 'Taller') + btn('h-', 'Shorter') + btn('d+', 'Deeper') + btn('d-', 'Shallower') + '</div>');
      if (def.fields) b.push('<div class="row">' + Object.keys(def.fields).map((f) => btn('field:' + f, f + ': ' + (r.spec[f] || def.fields[f][0]))).join('') + '</div>');
      for (const x of EXTRAS) { const html = x.html(r.spec, r); if (html) b.push(html); }
      b.push('<div class="row">' + btn('dup', 'Copy') + btn('del', 'Delete') + btn('none', 'Done') + '</div>');
      b.push('<p class="hint">The stick (or WASD) moves it. Tap another thing to pick it.</p>');
    } else b.push('<p class="hint">Tap a thing to pick it. The stick (or WASD) moves the cursor; Up / Down raise it.</p><div class="row">' + btn('cup', 'Cursor up') + btn('cdown', 'Cursor down') + '</div>');
    b.push('<h2>Add at the cursor</h2><div class="row">' + gb.kit.thingTypes().filter((t) => t !== 'world').map((t) => btn('add:' + t, ((gb.kit.thingDef(t) || {}).label || t))).join('') + '</div>');
    b.push('<h2>File</h2><div class="row">' + btn('undo', 'Undo') + btn('save', 'Save file') + btn('copy', 'Copy') + btn('keep', 'Keep on device') + btn('packs', 'Copy pack into file') + '</div>');
    panel.body.innerHTML = b.join('');
  }
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, r = ED.sel;
    if (a.startsWith('x:')) {   // a panel extra (kits/brains ...): it gives back the changed spec
      for (const x of EXTRAS) { const n = r && x.act(a.slice(2), r.spec, r, ED); if (n) return apply(r.spec, n); }
      return;
    }
    if (a.startsWith('add:')) return add(a.slice(4));
    if (a.startsWith('field:')) return cycleField(a.slice(6));
    if (a === 'undo') return undo();
    if (a === 'save') return download();
    if (a === 'copy') return copy();
    if (a === 'keep') return keep();
    if (a === 'packs') return copyPacks();
    if (a === 'cup') { ED.cursor.y += ED.grid; return; }
    if (a === 'cdown') { ED.cursor.y = Math.max(-10, ED.cursor.y - ED.grid); return; }
    if (!r) return;
    if (a === 'up') return apply(r.spec, moveSpec(r.spec, 0, ED.grid, 0));
    if (a === 'down') return apply(r.spec, moveSpec(r.spec, 0, -ED.grid, 0));
    if (a === 'turn') return apply(r.spec, turnSpec(r.spec));
    if (/^[whd][+-]$/.test(a)) return apply(r.spec, sizeSpec(r.spec, a[0], a[1] === '+' ? ED.grid : -ED.grid));
    if (a === 'dup') return duplicate();
    if (a === 'del') return remove();
    if (a === 'none') return select(null);
  });
  // ---- on and off
  function toggle(on) {
    on = on === undefined ? !ED.on : !!on;
    if (on === ED.on) return ED.on;
    ED.on = on;
    gb.freeze('edit', on);
    cursor.visible = on;
    if (on) {
      const h = gb.hero.hero.state.pos; ED.cursor.set(snap(h.x), Math.max(0, Math.round(h.y * 2) / 2), snap(h.z + 2));
      ED.view = { dist: gb.camera.cam.dist, pitch: gb.camera.cam.pitch };
      gb.camera.cam.dist = Math.max(gb.camera.cam.dist, 9); gb.camera.cam.pitch = 0.6;
      select(null); panel.open();
    } else { select(null); panel.close(); if (ED.view) { gb.camera.cam.dist = ED.view.dist; gb.camera.cam.pitch = ED.view.pitch; } }
    document.body.classList.toggle('editing', on);
    gb.emit('editing', on);
    return ED.on;
  }
  gb.on('sheet', (id, open) => { if (id === 'editor' && !open && ED.on) toggle(false); });
  I.action('edit', { keys: ['F2'], hint: 'edit the level', players: 'one', touch: { label: 'Edit', menu: true } });
  I.action('editUp', { keys: ['Space'], players: 'one', when: () => ED.on });
  I.action('editDown', { keys: ['KeyC'], players: 'one', when: () => ED.on });
  I.action('editDelete', { keys: ['Delete', 'Backspace'], players: 'one', when: () => ED.on });
  I.action('editUndo', { keys: ['KeyZ'], players: 'one', when: () => ED.on });
  let down = null;
  gb.on('pointerdown', (e) => { if (ED.on) down = { x: e.clientX, y: e.clientY }; });
  gb.on('pointerup', (e) => {
    if (!ED.on || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down = null; return; }
    down = null;
    select(pickAt(e.clientX, e.clientY));
  });
  gb.phase('ui', (dt) => {
    const p = I.one;
    if (p.pressed('edit')) toggle();
    if (!ED.on) return;
    if (p.pressed('editDelete')) remove();
    if (p.pressed('editUndo')) undo();
    // the stick moves the cursor, or what is picked (in grid steps)
    const yaw = gb.camera.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const mx = p.mx, my = -p.my, sp = 6 * dt;
    const dx = (fx * my + rx * mx) * sp, dz = (fz * my + rz * mx) * sp;
    if (ED.sel) {
      ED.acc.x += dx; ED.acc.z += dz;
      if (p.pressed('editUp')) ED.acc.y += ED.grid;
      if (p.pressed('editDown')) ED.acc.y -= ED.grid;
      const sx = Math.trunc(ED.acc.x / ED.grid) * ED.grid, sy = Math.trunc(ED.acc.y / ED.grid) * ED.grid, sz = Math.trunc(ED.acc.z / ED.grid) * ED.grid;
      ED.moveT -= dt;
      if ((sx || sy || sz) && ED.moveT <= 0) {
        ED.acc.x -= sx; ED.acc.y -= sy; ED.acc.z -= sz; ED.moveT = 0.08;
        const r = ED.sel, n = moveSpec(r.spec, sx, sy, sz), prev = ED.undo[ED.undo.length - 1];
        gb.kit.replace(r.spec, n);
        if (prev && prev.kind === 'replace' && prev.to === r.spec && prev.moving) prev.to = n; else ED.undo.push({ kind: 'replace', from: r.spec, to: n, moving: true });
        select(records().find((q) => q.spec === n) || null);
      }
    } else {
      ED.cursor.x += dx; ED.cursor.z += dz;
      if (p.pressed('editUp')) ED.cursor.y += ED.grid;
      if (p.pressed('editDown')) ED.cursor.y = Math.max(-10, ED.cursor.y - ED.grid);
      ED.cursor.x = L.inRoomX(ED.cursor.x, 0.2); ED.cursor.z = L.inRoomZ(ED.cursor.z, 0.2);
    }
    cursor.position.set(snap(ED.cursor.x), ED.cursor.y + 0.02, snap(ED.cursor.z));
    if (ED.sel) { selBox.box.copy(boxOf(ED.sel.handle)); }
  });
  gb.camera.focus('editor', () => ED.on ? { x: cursor.position.x, y: cursor.position.y + 0.5, z: cursor.position.z, follow: 12, followY: 12 } : null, 85);
  return { ED, toggle, objectsOf, moveSpec, turnSpec, sizeSpec, extra: (x) => { EXTRAS.push(x); return x; }, refresh: () => render(),
    kit: {
      edit: (on) => toggle(on), editing: () => ED.on, editAdd: (type) => add(type), editPick: (spec) => select(records().find((r) => r.spec === spec) || null),
      editPickAt: (x, y) => select(pickAt(x, y)), editSelected: () => (ED.sel ? ED.sel.spec : null), editCursor: (x, y, z) => { if (x !== undefined) ED.cursor.set(x, y, z); return ED.cursor.clone(); },
      editMove: (dx, dy, dz) => ED.sel && apply(ED.sel.spec, moveSpec(ED.sel.spec, dx, dy, dz)), editTurn: () => ED.sel && apply(ED.sel.spec, turnSpec(ED.sel.spec)),
      editSize: (axis, d) => ED.sel && apply(ED.sel.spec, sizeSpec(ED.sel.spec, axis, d)), editDelete: () => remove(), editUndo: () => undo(), editDuplicate: () => duplicate(),
      editKeep: () => keep()
    } };
});

// ===== kits/brains  (src/kits/brains.js)
GB.layer = 'kits';
/* BRAINS: give characters their behaviour in the level editor (the "Brain and path editor" card). Pick a character
   (or a crew member, a dog) in Edit and the panel shows:
     Brain: idle, wander, patrol, follow, skittish, soar, coil, or a game's own (kit.brain) - tap to change it
     Route: Add point puts the next patrol point at the cursor; Clear route starts again (patrol brains and crew walk it)
     Area: Area here makes its wander area round the cursor (8 x 8 m; Bigger / Smaller)
     Speed: Slower / Faster; Pause: how long it waits at each route point
   In Edit, every character's route is drawn on the ground (orange line, a ball at each point) and wander areas as
   boxes, so you can see who goes where. Play to watch them do it. */
GB.module('brains', { needs: ['render', 'editor', 'cast', 'level'] }, (gb) => {
  const { scene } = gb.render, L = gb.level;
  const BRAINFUL = ['character', 'crew'];   // things whose brain is set by the spec (crew have their own; routes only)
  const brainNames = () => Object.keys(gb.cast.BRAINS);
  const r2 = (v) => Math.round(v * 2) / 2;
  gb.editor.extra({
    html(spec) {
      if (!BRAINFUL.includes(spec.type)) return '';
      const b = (a, label) => '<button type="button" data-a="x:' + a + '">' + label + '</button>';
      const h = [];
      if (spec.type === 'character') h.push('<div class="row">' + b('brain', 'Brain: ' + (spec.brain || 'idle')) + b('slower', 'Slower') + b('faster', 'Faster') + (spec.speed ? ' <span class="note">speed ' + spec.speed + '</span>' : '') + '</div>');
      h.push('<div class="row">' + b('point', 'Add point') + b('clear', 'Clear route') + ' <span class="note">' + (spec.route ? spec.route.length + ' points' : 'no route') + '</span>' + b('pause', 'Pause: ' + (spec.pause || 0) + ' s') + '</div>');
      if (spec.type === 'character') h.push('<div class="row">' + b('area', 'Area here') + b('bigger', 'Bigger') + b('smaller', 'Smaller') + (spec.area ? ' <span class="note">' + (spec.area[2] - spec.area[0]) + ' x ' + (spec.area[3] - spec.area[1]) + ' m</span>' : '') + '</div>');
      return h.join('');
    },
    act(a, spec, rec, ED) {
      if (!BRAINFUL.includes(spec.type)) return null;
      const n = JSON.parse(JSON.stringify(spec)), cx = r2(ED.cursor.x), cz = r2(ED.cursor.z);
      if (a === 'brain') { const list = brainNames(); n.brain = list[(list.indexOf(n.brain || 'idle') + 1) % list.length]; if (n.brain === 'patrol' && !n.route) n.route = [[r2(spec.at[0]), r2(spec.at[2])]]; }
      else if (a === 'point') { n.route = (n.route || []).concat([[cx, cz]]); if (n.type === 'character' && n.brain !== 'patrol') n.brain = 'patrol'; }
      else if (a === 'clear') delete n.route;
      else if (a === 'pause') n.pause = ((n.pause || 0) + 1) % 6;
      else if (a === 'slower') n.speed = Math.max(0.1, Math.round(((n.speed || 0.45) - 0.1) * 100) / 100);
      else if (a === 'faster') n.speed = Math.min(1, Math.round(((n.speed || 0.45) + 0.1) * 100) / 100);
      else if (a === 'area') { n.area = [cx - 4, cz - 4, cx + 4, cz + 4]; n.brain = n.brain === 'skittish' || n.brain === 'coil' ? n.brain : 'wander'; }
      else if (a === 'bigger' || a === 'smaller') { if (!n.area) return null; const d = a === 'bigger' ? 2 : -2; if (n.area[2] - n.area[0] + 2 * d < 2) return null; n.area = [n.area[0] - d, n.area[1] - d, n.area[2] + d, n.area[3] + d]; }
      else return null;
      return n;
    }
  });
  // ---- routes and areas drawn on the ground while editing
  const group = new T.Group(); group.visible = false; scene.add(group);
  const lineMat = new T.LineBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true }), areaMat = new T.LineBasicMaterial({ color: 0x3d95ff, depthTest: false, transparent: true });
  const dotGeo = new T.SphereGeometry(0.14, 10, 8), dotMat = new T.MeshBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true });
  let sig = '';
  function rebuild() {
    for (const o of group.children.slice()) { group.remove(o); if (o.geometry && o.geometry !== dotGeo) o.geometry.dispose(); }
    for (const r of gb.kit.placed()) {
      const s = r.spec;
      if (!BRAINFUL.includes(s.type)) continue;
      const y = (p) => L.groundAt(p[0], p[1], 50, 0.1, 100).y + 0.08;
      if (s.route && s.route.length) {
        const pts = s.route.map((p) => new T.Vector3(p[0], y(p), p[1]));
        if (s.route.length > 1) pts.push(pts[0].clone());   // a loop
        const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), lineMat); ln.renderOrder = 9; group.add(ln);
        for (const p of pts.slice(0, s.route.length)) { const d = new T.Mesh(dotGeo, dotMat); d.position.copy(p); d.renderOrder = 9; group.add(d); }
      }
      if (s.area) {
        const [x0, z0, x1, z1] = s.area, yy = y([(x0 + x1) / 2, (z0 + z1) / 2]);
        const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map((q) => new T.Vector3(q[0], yy, q[1]));
        const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), areaMat); ln.renderOrder = 9; group.add(ln);
      }
    }
    group.traverse((o) => { o.userData.noBatch = true; o.userData.editorUI = true; });
  }
  gb.phase('ui', () => {
    const on = gb.kit.editing();
    group.visible = on;
    if (!on) return;
    const s = JSON.stringify(gb.kit.placed().filter((r) => BRAINFUL.includes(r.spec.type)).map((r) => [r.spec.route, r.spec.area]));
    if (s !== sig) { sig = s; rebuild(); }
  });
  return { kit: { brainNames: () => brainNames(), routeLines: () => group.children.length } };
});

// ===== kits/builder  (src/kits/builder.js)
GB.layer = 'kits';
/* BUILDER: the character builder. Menu > Character opens a panel down the side: pick the hero or a cast design,
   shape the body (preset, height, build, shoulders, hips, head, arms, spine, posture, joints), its colours and how it
   moves, and watch it change live. Save writes it into the game file (`hero`, or `cast`); Place one puts a character
   of that design in the world (recorded in the game file); Game file shows the whole file to copy into a new game.
   B opens it on the keyboard. */
GB.module('builder', { needs: ['cast', 'character', 'hero', 'camera', 'ui', 'input', 'rig', 'motion', 'creatures'] }, (gb) => {
  const game = gb.game, hero = gb.hero.hero;
  const FIELDS = [   // [key, label, min, max, step]
    ['height', 'Height', 1.0, 2.3, 0.01, ' m'], ['build', 'Build (slim .. heavy)', 0, 1, 0.01, ''],
    ['shoulder', 'Shoulder width', 0.11, 0.2, 0.002, ''], ['pelvisSide', 'Hip width', 0.04, 0.09, 0.001, ''],
    ['headK', 'Head size', 0.8, 1.6, 0.01, ''], ['armK', 'Arm length', 0.8, 1.25, 0.01, ''], ['spineK', 'Spine length', 0.85, 1.25, 0.01, ''],
    ['lumbar', 'Lower back curve', 0, 1.5, 0.05, ''], ['stoop', 'Stoop', 0, 1, 0.05, ''], ['jointK', 'Joint size', 0.7, 1.5, 0.01, '']
  ];
  const MOVE_FIELDS = [['speed', 'Speed', 0.6, 1.6], ['jump', 'Jump', 0.6, 1.6], ['climb', 'Climbing', 0.5, 2], ['strength', 'Strength (weight in a shove)', 0.5, 4]];
  const MOVE_NAMES = { doubleJump: 'double jump', wallJump: 'wall jump', wallRun: 'wall-run', vault: 'vault', ledgeHang: 'ledge hang', climb: 'climb green walls', roll: 'roll', slide: 'slide', kick: 'kick' };
  const COLOR_KEYS = [['spine', 'Spine and centre'], ['left', 'Left side'], ['right', 'Right side'], ['bone', 'Bones'], ['skull', 'Skull']];
  const hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
  const st = { who: 'hero', cfg: null, preview: null };

  // What is being edited: the hero's config, or a cast design (with a preview character standing in front of her).
  const full = (cfg) => {
    if (cfg.species) return { species: cfg.species, size: cfg.size || 1, name: cfg.name, colors: Object.assign({}, gb.rig.COLORS, { bone: gb.creatures.SPECIES[cfg.species].bone }, cfg.colors || {}), moves: JSON.parse(JSON.stringify(cfg.moves || {})) };
    const b = gb.rig.body(cfg); return Object.assign(b, { colors: Object.assign({}, b.colors), moves: JSON.parse(JSON.stringify(cfg.moves || {})) });
  };
  function load(who) {
    st.who = who;
    const src = who === 'hero' ? game.hero || {} : game.cast[who] || {};
    st.cfg = full(src);
    if (src.name) st.cfg.name = src.name;
    if (src.movement) st.cfg.movement = src.movement;
    if (st.preview) { gb.character.remove(st.preview); st.preview = null; }
    if (who !== 'hero') {
      const P = hero.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      st.preview = gb.cast.spawn({ design: who, at: [P.pos.x + fx * 2.2, P.pos.y, P.pos.z + fz * 2.2], yaw: P.yaw + Math.PI, brain: 'idle' });
    }
    render();
  }
  const target = () => st.preview || hero;
  // The parts of the config worth keeping: only what differs from the body preset, plus colours and movement.
  function compact(cfg) {
    if (cfg.species) {   // a creature: its species, size and colours
      const o = { species: cfg.species }, base = Object.assign({}, gb.rig.COLORS, { bone: gb.creatures.SPECIES[cfg.species].bone }), colors = {};
      if (cfg.size && Math.abs(cfg.size - 1) > 1e-3) o.size = +(+cfg.size).toFixed(2);
      for (const [k] of COLOR_KEYS) if (cfg.colors[k] !== base[k]) colors[k] = cfg.colors[k];
      if (Object.keys(colors).length) o.colors = colors;
      if (cfg.name) o.name = cfg.name;
      return o;
    }
    const base = gb.rig.BODIES[cfg.body] || gb.rig.BODIES.woman, out = { body: cfg.body };
    for (const [k] of FIELDS) if (Math.abs((cfg[k] || 0) - (base[k] || 0)) > 1e-6) out[k] = +(+cfg[k]).toFixed(3);
    const colors = {};
    for (const [k] of COLOR_KEYS) if (cfg.colors[k] !== gb.rig.COLORS[k]) colors[k] = cfg.colors[k];
    if (Object.keys(colors).length) out.colors = colors;
    if (cfg.movement && cfg.movement !== base.movement) out.movement = cfg.movement;
    if (cfg.name) out.name = cfg.name;
    const mv = cfg.moves || {}, keep = {};
    for (const [k] of MOVE_FIELDS) if (mv[k] !== undefined && Math.abs(mv[k] - 1) > 1e-6) keep[k] = +(+mv[k]).toFixed(2);
    const off = Object.keys(mv.can || {}).filter((k) => mv.can[k] === false);
    if (off.length) keep.can = Object.fromEntries(off.map((k) => [k, false]));
    if (mv.climbAnywhere) keep.climbAnywhere = true;
    if (mv.stretch) keep.stretch = true;
    if (mv.powers === false) keep.powers = false;
    if (Object.keys(keep).length) out.moves = keep;
    return out;
  }
  function apply() {
    const c = target(), cfg = compact(st.cfg);
    gb.character.rebuild(c, cfg, st.cfg.colors);
    if (!st.cfg.species) c.spec.body.movement = st.cfg.movement;
  }
  function save() {
    const cfg = compact(st.cfg);
    if (st.who === 'hero') game.hero = cfg; else game.cast[st.who] = cfg;
    gb.emit('designSaved', st.who, cfg);
    gb.ui.toast(st.who === 'hero' ? 'Hero saved to the game file' : (cfg.name || st.who) + ' saved to the game file');
  }

  const panel = gb.ui.sheet('builderSheet', 'Character', () => render(), { side: true });
  function render() {
    if (!st.cfg) st.cfg = full(game.hero || {});
    const cfg = st.cfg, ids = Object.keys(game.cast);
    let h = '<div class="row"><select data-who>' + ['hero'].concat(ids).map((id) => '<option value="' + id + '"' + (id === st.who ? ' selected' : '') + '>' +
      (id === 'hero' ? 'Hero (player one)' : (game.cast[id].name || id)) + '</option>').join('') + '<option value="+">+ New design</option></select>';
    if (st.who !== 'hero') h += '<input type="text" data-name value="' + (cfg.name || st.who).replace(/"/g, '&quot;') + '" aria-label="Name" size="12">';
    h += '</div><h2>Body</h2><div class="row">' + Object.keys(gb.rig.BODIES).map((b) => '<button type="button" data-body="' + b + '" class="' + (!cfg.species && cfg.body === b ? 'on' : '') + '">' + b + '</button>').join('') + '</div>';
    h += '<div class="row">' + Object.keys(gb.creatures.SPECIES).map((sp) => '<button type="button" data-species="' + sp + '" class="' + (cfg.species === sp ? 'on' : '') + '">' + sp + '</button>').join('') + '</div>';
    if (cfg.species) h += '<label class="tslider"><span>Size</span><input type="range" min="0.4" max="3" step="0.05" data-size value="' + (cfg.size || 1) + '"><output>×' + (+(cfg.size || 1)).toFixed(2) + '</output></label>';
    for (const [k, label, lo, hi, step, unit] of cfg.species ? [] : FIELDS) {
      h += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="' + step + '" data-k="' + k + '" value="' + cfg[k] + '"><output>' + (+cfg[k]).toFixed(step < 0.01 ? 3 : 2) + unit + '</output></label>';
    }
    h += '<h2>Moves</h2><div class="row">' + ['nimble', 'normal', 'heavy'].map((m) => '<button type="button" data-move="' + m + '" class="' + (cfg.movement === m ? 'on' : '') + '">' + m + '</button>').join('') + '</div>';
    const mv = cfg.moves || {};
    for (const [k, label, lo, hi] of cfg.species ? [] : MOVE_FIELDS) {
      const v = mv[k] === undefined ? 1 : mv[k];
      h += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="0.05" data-mv="' + k + '" value="' + v + '"><output>×' + (+v).toFixed(2) + '</output></label>';
    }
    if (!cfg.species) h += '<div class="row"><button type="button" data-anywhere class="' + (mv.climbAnywhere ? 'on' : '') + '">climb any wall</button><button type="button" data-stretchy class="' + (mv.stretch ? 'on' : '') + '">stretchy limbs</button><button type="button" data-powers class="' + (mv.powers === false ? '' : 'on') + '">druid powers</button></div>';
    if (!cfg.species) h += '<div class="row">' + gb.motion.MOVES.map((m) => '<button type="button" data-can="' + m + '" class="' + (mv.can && mv.can[m] === false ? '' : 'on') + '">' + MOVE_NAMES[m] + '</button>').join('') + '</div>';
    h += '<h2>Colours</h2><div class="swatch">' + COLOR_KEYS.map(([k, label]) => '<input type="color" data-c="' + k + '" value="' + hex(cfg.colors[k]) + '"><span>' + label + '</span>').join('') + '</div>';
    h += '<h2>Keep it</h2><div class="row"><button type="button" data-act="save">Save to game file</button>' + (st.who !== 'hero' ? '<button type="button" data-act="place">Place one here</button>' : '') +
      '<button type="button" data-act="file">Game file</button><button type="button" data-act="reset">Reset</button></div>';
    h += '<p class="note">Saved designs and placed characters go into the game file; copy it into a new game\'s game.greybox.js to start from this cast.</p><textarea data-file hidden readonly aria-label="Game file"></textarea>';
    panel.body.innerHTML = h;
  }
  let pending = 0;
  const rebuildSoon = () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; apply(); }); };
  panel.body.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.k) { st.cfg[el.dataset.k] = +el.value; const f = FIELDS.find((q) => q[0] === el.dataset.k); el.nextElementSibling.textContent = (+el.value).toFixed(f[4] < 0.01 ? 3 : 2) + f[5]; rebuildSoon(); }
    if (el.dataset.c) { st.cfg.colors[el.dataset.c] = parseInt(el.value.slice(1), 16); rebuildSoon(); }
    if (el.hasAttribute('data-size')) { st.cfg.size = +el.value; el.nextElementSibling.textContent = '×' + (+el.value).toFixed(2); rebuildSoon(); }
    if (el.dataset.mv) { st.cfg.moves = st.cfg.moves || {}; st.cfg.moves[el.dataset.mv] = +el.value; el.nextElementSibling.textContent = '×' + (+el.value).toFixed(2); rebuildSoon(); }
    if (el.hasAttribute('data-name')) st.cfg.name = el.value;
  });
  panel.body.addEventListener('change', (e) => {
    const el = e.target;
    if (!el.hasAttribute('data-who')) return;
    if (el.value === '+') {
      let n = 1; while (game.cast['design' + n]) n++;
      game.cast['design' + n] = { name: 'Design ' + n, body: 'man' };
      load('design' + n);
    } else load(el.value);
  });
  panel.body.addEventListener('click', (e) => {
    const el = e.target.closest('button'); if (!el) return;
    if (el.dataset.species) { const keep = st.cfg.name; st.cfg = full({ species: el.dataset.species }); if (keep) st.cfg.name = keep; apply(); render(); }
    if (el.dataset.body) { const keep = { colors: st.cfg.colors, name: st.cfg.name }; st.cfg = Object.assign(full({ body: el.dataset.body }), { colors: keep.colors }); if (keep.name) st.cfg.name = keep.name; apply(); render(); }
    if (el.dataset.move) { st.cfg.movement = el.dataset.move; target().spec.body.movement = el.dataset.move; render(); }
    if (el.dataset.can) {
      const mv = st.cfg.moves = st.cfg.moves || {}; mv.can = mv.can || {};
      if (mv.can[el.dataset.can] === false) delete mv.can[el.dataset.can]; else mv.can[el.dataset.can] = false;
      el.classList.toggle('on', mv.can[el.dataset.can] !== false); apply();
    }
    if (el.hasAttribute('data-stretchy')) { const mv = st.cfg.moves = st.cfg.moves || {}; mv.stretch = !mv.stretch; el.classList.toggle('on', mv.stretch); apply(); }
    if (el.hasAttribute('data-powers')) { const mv = st.cfg.moves = st.cfg.moves || {}; if (mv.powers === false) delete mv.powers; else mv.powers = false; el.classList.toggle('on', mv.powers !== false); apply(); }
    if (el.hasAttribute('data-anywhere')) { const mv = st.cfg.moves = st.cfg.moves || {}; mv.climbAnywhere = !mv.climbAnywhere; el.classList.toggle('on', mv.climbAnywhere); apply(); }
    if (el.dataset.act === 'save') save();
    if (el.dataset.act === 'reset') { st.cfg = full(st.cfg.species ? { species: st.cfg.species } : { body: st.cfg.body }); if (st.who !== 'hero') st.cfg.name = (game.cast[st.who] || {}).name; apply(); render(); }
    if (el.dataset.act === 'place') {
      save();
      const P = hero.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      gb.place({ type: 'character', design: st.who, at: [+(P.pos.x + fx * 1.5).toFixed(2), +P.pos.y.toFixed(2), +(P.pos.z + fz * 1.5).toFixed(2)], yaw: +(P.yaw + Math.PI).toFixed(2), brain: 'wander' }, { record: true });
      gb.ui.toast('Placed');
    }
    if (el.dataset.act === 'file') {
      const ta = panel.body.querySelector('[data-file]'), txt = gb.kit.gameFile();
      ta.hidden = false; ta.value = txt; ta.select();
      try { navigator.clipboard.writeText(txt).then(() => gb.ui.toast('Game file copied')); } catch (err) { /* selected instead */ }
    }
  });
  // The camera comes in on whoever is being built.
  gb.camera.focus('builder', () => {
    if (!panel.isOpen) return null;
    const c = target(), P = c.state, yaw = gb.camera.cam.yaw, off = innerWidth > 700 ? 0.75 * c.K : 0;   // the panel covers the right: frame it left of centre
    return { x: P.pos.x + Math.cos(yaw) * off, y: P.visY + 1.0 * c.K, z: P.pos.z - Math.sin(yaw) * off, dist: 2.8 + 0.6 * c.K };
  }, 50);
  const toggle = () => {
    const open = panel.toggle();
    gb.ui.lit('bBuilder', open);
    if (open) { load('hero'); gb.input.pointerLock.want = false; if (document.exitPointerLock) document.exitPointerLock(); }
    else { gb.input.pointerLock.want = true; if (st.preview) { gb.character.remove(st.preview); st.preview = null; } }
  };
  gb.ui.button('bBuilder', 'Character', toggle, { pin: true });
  gb.input.action('builder', { keys: ['KeyB'], players: 'one', hint: 'character builder' });
  gb.phase('think', () => { if (gb.input.one.pressed('builder')) toggle(); });
  gb.on('sheet', (id, open) => { if (id === 'builderSheet' && !open && st.preview) { gb.character.remove(st.preview); st.preview = null; gb.ui.lit('bBuilder', false); gb.input.pointerLock.want = true; } });
  return { open: () => { if (!panel.isOpen) toggle(); }, load, state: st, kit: { builder: (who) => { if (!panel.isOpen) toggle(); if (who) load(who); } } };
});

// ===== kits/interact  (src/kits/interact.js)
GB.layer = 'kits';
/* INTERACT: anything in the world can offer an action to whoever is near it. The nearest one in front of a player's
   character shows a prompt ("E  Pick up crate") and the interact button (E, controller X, the USE button) does it.

     gb.interact.add({ name, pos: () => ({ x, y, z }), radius, prompt: (c) => 'Sit', use: (c) => ..., when: (c) => bool, priority })

   `when` decides if it is on offer to that character right now; `priority` breaks ties (higher wins, e.g. dropping
   what you carry beats picking up something else). Every character can interact: AI brains press 'interact' too. */
GB.module('interact', { needs: ['character', 'input', 'ui', 'motion'] }, (gb) => {
  const LIST = [];
  function add(o) { const it = Object.assign({ radius: 1.4, priority: 0, facing: true }, o); LIST.push(it); return it; }
  function remove(it) { const i = LIST.indexOf(it); if (i >= 0) LIST.splice(i, 1); }
  // The best offer for a character: near, roughly in front, highest priority then nearest.
  function best(c) {
    const P = c.state;
    if (!P || c.off) return null;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    let pick = null, score = -Infinity;
    for (const it of LIST) {
      if (c.creature && !it.creatures) continue;   // most things are for hands: a creature only uses what says it can
      if (it.when && !it.when(c)) continue;
      const p = it.pos ? it.pos(c) : P.pos;
      if (!p) continue;
      const dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > it.radius || Math.abs((p.y || 0) - P.pos.y) > (it.height || 1.6)) continue;
      if (it.facing && d > 0.35 && (dx * fx + dz * fz) / d < -0.25) continue;   // not behind her
      const sc = it.priority * 100 - d;
      if (sc > score) { score = sc; pick = it; }
    }
    return pick;
  }
  gb.input.action('interact', { keys: ['KeyE'], pad: 2, hint: 'use / pick up / sit', touch: { label: 'USE', slot: 'extra' } });
  const offer = new Map();
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      const it = best(c);
      offer.set(c, it);
      if (it && c.intent.pressed('interact')) { it.use(c); gb.emit('interact', c, it); offer.set(c, best(c)); }
    }
    // Player one's prompt.
    const hero = gb.character.ALL.find((c) => c.player === 0), it = hero && offer.get(hero);
    const key = gb.input.bindingFor('interact');
    let text = '';
    if (it) { try { text = typeof it.prompt === 'function' ? it.prompt(hero) : it.prompt; } catch (err) { text = ''; } }
    gb.ui.prompt(text ? (key ? key + '  ' : '') + text : '');
    gb.input.showTouch('interact', !!it);
  });
  // Look and reach: what is on offer draws the eye, and the nearer hand reaches for it when it is close and she is
  // standing (a full reach for a moment when she uses it). An interactable says where to reach with reachAt(c), or
  // reaches for its pos unless that is the character's own place (sitting down, putting something down).
  const reachPoint = (c, it) => {
    if (!it || it.reach === false) return null;
    const p = it.reachAt ? it.reachAt(c) : it.pos ? it.pos(c) : null;
    if (!p || p === c.state.pos) return null;
    return new T.Vector3(p.x, (p.y || 0) + (it.reachY === undefined ? 0.45 : it.reachY), p.z);
  };
  gb.motion.lookAt((c, consider) => { const r = reachPoint(c, offer.get(c)); if (r) consider(r.x, r.y, r.z, 4); });
  gb.on('interact', (c) => { c.reachPulse = 0.35; });
  const sh = new T.Vector3();
  gb.motion.afterPose((c, dt) => {
    const P = c.state, it = offer.get(c), r = reachPoint(c, it);
    let want = 0, S = 'R';
    if (r && P.grounded && !P.carry && !c.attached && !P.act && Math.hypot(P.vel.x, P.vel.z) < 1.5) {
      const dl = c.nodes.shoulderL.getWorldPosition(sh).distanceTo(r), dr = c.nodes.shoulderR.getWorldPosition(sh).distanceTo(r);
      S = dl < dr ? 'L' : 'R';
      const d = Math.min(dl, dr), arm = 0.62 * c.K;
      want = clamp(2.1 - d / arm, 0, 0.75);   // within a step: the arm stretches towards it
    }
    if (c.reachPulse > 0) { c.reachPulse -= dt; want = r ? 1 : want; }
    c.reachW = damp(c.reachW || 0, want, 8, dt);
    if (c.reachW > 0.02 && r) { c.reachSide = S; gb.motion.reachHand(c, S, r, c.reachW); }
  });
  return { add, remove, best, offer: (c) => offer.get(c) || null, LIST,
    kit: { interactable: (o) => add(o), removeInteractable: (it) => remove(it) } };
});

// ===== kits/items  (src/kits/items.js)
GB.layer = 'kits';
/* ITEMS: weapons and tools as small skeletons, drawn like everything else: joints and bones (from greybox v22). Each
   item has grips (where hands lock on), sockets (tip, muzzle, nock) and, where it bends, moving joints: the baton
   telescopes, the bow's limbs flex as the string draws, chains and nunchucks swing on physics. Any character can carry
   them: one in hand, the rest in holsters on the back and hips or in a pocket.
     Pick up: interact (E / X / USE).  Use: F / click (pointer locked) / X with nothing to pick up / ITEM USE.
     Aim or guard (hold): right mouse / LT / AIM.  Throw it: T / RB while aiming.  Next item: Tab / d-pad right / ITEM.
   Things: { type: 'item', item: 'bat', at: [x, y, z], yaw }.  The game file's items.start (and a design's items) are
   carried from the start. Other kits add targets with gb.items.target((c) => [{ kind, o, pos, r, h, hit(dir, force, opts, by) }]). */
GB.module('items', { needs: ['level', 'motion', 'character', 'sound', 'render', 'ui', 'input', 'interact', 'camera', 'rig', 'hero'] }, (gb) => {
  const L = gb.level, M = gb.motion, { sfx, impactSound } = gb.sound;
  // The character being worked on (as in body/motion): its state, skeleton and items.
  let C = null, P = null, nodes = null, rig = null, RIG_SCALE = 1, HERO_K = 1, ITEMS = null, input = null;
  function bind(c) {
    const prev = C;
    C = c; P = c.state; nodes = c.nodes; rig = c.rig; RIG_SCALE = c.scale; HERO_K = c.K; ITEMS = c.items || (c.items = newItems()); input = c.intent;
    return prev;
  }
  function as(c, fn) { const prev = bind(c); try { return fn(); } finally { if (prev) bind(prev); else C = null; } }
  const ptoast = (t) => { if (!C || C.player >= 0) gb.ui.toast(t); };
  const shake = (k) => { if (C && C.player === 0) gb.camera.shake(k); };

  const ITEM_MAT = { joint: new T.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.45 }), bone: new T.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.55 }),
    string: new T.MeshStandardMaterial({ color: 0xffd166, roughness: 0.6 }) };
  const IGEO = { ball: new T.SphereGeometry(1, 10, 8), bone: new T.CylinderGeometry(1, 1, 1, 6) };
  const UPV = new T.Vector3(0, 1, 0);
  /* Item definitions, in the hand's frame with the main grip at the origin: +z runs out of the thumb side of her fist
     (forward with the arm hanging), +y back up toward her elbow, x across the palm. joints: [name, parent, [x, y, z], radius].
     kind: melee | bow | gun | shield | rope | light | phone | chain.  hand: 'R' or 'L'.  aim: the axis that points at
     what she aims at; up: the axis kept upright while aiming.  grip2: a joint for the other hand.  tip: where hits land.
     holster: back | hip | pocket.  mass in kg. */
  const ITEM_TYPES = {
    baton: { name: 'Baton', kind: 'melee', hand: 'R', mass: 0.6, holster: 'hip', thick: 0.011, tip: 'tip', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['butt', null, [0, 0, -0.07], 0.016], ['grip', null, [0, 0, 0], 0.014], ['seg1', 'grip', [0, 0, 0.2], 0.012], ['seg2', 'seg1', [0, 0, 0.17], 0.01], ['tip', 'seg2', [0, 0, 0.15], 0.014]],
      bonePairs: [['butt', 'grip']], telescope: ['seg1', 'seg2', 'tip'] },
    crowbar: { name: 'Crowbar', kind: 'melee', hand: 'R', mass: 1.6, holster: 'back', thick: 0.012, tip: 'claw', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['heel', null, [0, 0.01, -0.12], 0.014], ['grip', null, [0, 0, 0], 0.012], ['grip2', null, [0, 0, -0.09], 0.011], ['bend', 'grip', [0, 0, 0.5], 0.014],
        ['claw', 'bend', [0, 0.05, 0.07], 0.016], ['clawTip', 'claw', [0, 0.06, -0.01], 0.01]], bonePairs: [['heel', 'grip']] },
    bat: { name: 'Bat', kind: 'melee', hand: 'R', mass: 0.95, holster: 'back', thick: 0.016, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['knob', null, [0, 0, -0.14], 0.022], ['grip2', null, [0, 0, -0.08], 0.014], ['grip', null, [0, 0, 0], 0.014], ['taper', 'grip', [0, 0, 0.3], 0.02],
        ['barrel', 'taper', [0, 0, 0.22], 0.032], ['end', 'barrel', [0, 0, 0.12], 0.032]], bonePairs: [['knob', 'grip']] },
    pipe: { name: 'Pipe', kind: 'melee', hand: 'R', mass: 2.2, holster: 'back', thick: 0.017, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['cap', null, [0, 0, -0.12], 0.022], ['grip2', null, [0, 0, -0.07], 0.017], ['grip', null, [0, 0, 0], 0.017], ['joint', 'grip', [0, 0, 0.38], 0.024], ['end', 'joint', [0, 0, 0.3], 0.026]],
      bonePairs: [['cap', 'grip']] },
    bow: { name: 'Compound bow', kind: 'bow', hand: 'L', mass: 1.8, holster: 'back', thick: 0.012, tip: 'nock', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.55, power: 32,
      joints: [['riser', null, [0, 0, 0], 0.018], ['upper', 'riser', [0, 0.02, 0.17], 0.015], ['upperLimb', 'upper', [0, 0.07, 0.2], 0.012], ['camTop', 'upperLimb', [0, 0.05, 0.08], 0.022],
        ['lower', 'riser', [0, 0.02, -0.17], 0.015], ['lowerLimb', 'lower', [0, 0.07, -0.2], 0.012], ['camBottom', 'lowerLimb', [0, 0.05, -0.08], 0.022],
        ['nock', 'riser', [0, 0.25, 0], 0.012], ['sight', 'riser', [0.01, -0.06, 0.06], 0.008]],
      strings: [['camTop', 'nock'], ['nock', 'camBottom']], flex: [['upper', 1], ['lower', -1]] },
    slingshot: { name: 'Slingshot', kind: 'bow', hand: 'L', mass: 0.3, holster: 'hip', thick: 0.01, tip: 'pouch', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.4, power: 22, ammo: 'stone',
      joints: [['grip', null, [0, 0, 0], 0.013], ['yoke', 'grip', [0, 0, 0.07], 0.013], ['forkL', 'yoke', [0.045, -0.01, 0.07], 0.01], ['forkR', 'yoke', [-0.045, -0.01, 0.07], 0.01],
        ['pouch', 'grip', [0, 0.05, 0.13], 0.016]], strings: [['forkL', 'pouch'], ['pouch', 'forkR']] },
    taser: { name: 'Taser', kind: 'gun', hand: 'R', mass: 0.5, holster: 'hip', thick: 0.012, tip: 'muzzle', aim: [0, -1, 0], up: [0, 0, 1], range: 8, reload: 2,
      joints: [['grip', null, [0, 0, 0], 0.014], ['top', 'grip', [0, 0.01, 0.06], 0.013], ['muzzle', 'top', [0, -0.15, 0.01], 0.016], ['trigger', 'grip', [0, -0.03, 0.03], 0.008]] },
    shield: { name: 'Riot shield', kind: 'shield', hand: 'L', mass: 3.5, holster: 'back', thick: 0.01, tip: 'top', aim: [1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.014], ['strap', 'grip', [0.02, 0.22, 0], 0.012], ['mid', 'grip', [0.07, 0.14, 0], 0.012],
        ['top', 'mid', [0, 0, 0.42], 0.014], ['bottom', 'mid', [0, 0, -0.42], 0.014],
        ['tl', 'top', [0, 0.28, 0], 0.016], ['tr', 'top', [0, -0.28, 0], 0.016], ['bl', 'bottom', [0, 0.28, 0], 0.016], ['br', 'bottom', [0, -0.28, 0], 0.016],
        ['ml', 'mid', [0, 0.28, 0], 0.012], ['mr', 'mid', [0, -0.28, 0], 0.012]],
      bonePairs: [['tl', 'ml'], ['ml', 'bl'], ['tr', 'mr'], ['mr', 'br'], ['bl', 'br'], ['tl', 'tr']] },
    rope: { name: 'Rope and hook', kind: 'rope', hand: 'R', mass: 1.2, holster: 'hip', thick: 0.008, tip: 'hook', aim: [0, 0, 1], up: [0, 1, 0], range: 14, links: 10, linkLen: 0.12,
      joints: [['grip', null, [0, 0, 0], 0.014], ['hook', null, [0, 0, 0], 0.02], ['prongA', 'hook', [0.05, 0, 0.04], 0.01], ['prongB', 'hook', [-0.05, 0, 0.04], 0.01], ['prongC', 'hook', [0, 0.05, 0.04], 0.01]] },
    flashlight: { name: 'Flashlight', kind: 'light', hand: 'R', mass: 0.4, holster: 'hip', thick: 0.014, tip: 'lens', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['tail', null, [0, 0, -0.07], 0.015], ['grip', null, [0, 0, 0], 0.015], ['head', 'grip', [0, 0, 0.12], 0.022], ['lens', 'head', [0, 0, 0.04], 0.026]], bonePairs: [['tail', 'grip']] },
    phone: { name: 'Phone', kind: 'phone', hand: 'R', mass: 0.2, holster: 'pocket', thick: 0.006, tip: 'lens', aim: [-1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.008], ['c1', 'grip', [0, 0.0, 0.08], 0.008], ['c2', 'grip', [0, 0, -0.07], 0.008], ['c3', 'c1', [0, 0.07, 0], 0.008], ['c4', 'c2', [0, 0.07, 0], 0.008], ['lens', 'c1', [-0.006, 0.015, -0.015], 0.006]],
      bonePairs: [['c3', 'c4']] },
    chain: { name: 'Chain', kind: 'chain', hand: 'R', mass: 1.4, holster: 'hip', thick: 0.008, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 12, linkLen: 0.085, linkR: 0.014,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.05], 0.014]] },
    nunchucks: { name: 'Nunchucks', kind: 'chain', hand: 'R', mass: 0.7, holster: 'hip', thick: 0.014, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 3, linkLen: 0.04, linkR: 0.01, stick: 0.3,
      joints: [['butt', null, [0, 0, -0.08], 0.017], ['grip', null, [0, 0, 0], 0.015], ['ring', 'grip', [0, 0, 0.22], 0.015]], bonePairs: [['butt', 'grip']] },
    whip: { name: 'Cable whip', kind: 'chain', hand: 'R', mass: 0.8, holster: 'hip', thick: 0.012, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 18, linkLen: 0.15, linkR: 0.008, lash: true,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.18], 0.014]] }
  };
  const IW = { list: [], world: [], shots: [], useFns: [] };   // every item there is, those lying in the world, shots in flight
  const newItems = () => ({ carried: [], hand: null, act: null, aim: 0, aiming: false, guard: 0, combo: 0, comboT: 0, draw: 0, pile: null, flash: 0, grapple: null, stow: false });
  const vI = new T.Vector3(), vJ = new T.Vector3(), vK = new T.Vector3(), qI = new T.Quaternion(), qJ = new T.Quaternion(), mI = new T.Matrix4(), mJ = new T.Matrix4();

  // ---------- building an item's skeleton
  function placeBone(mesh, a, b, r) {   // a bone mesh from a to b (vectors in the same space)
    const d = vI.subVectors(b, a), len = d.length();
    mesh.visible = len > 1e-4;
    if (!mesh.visible) return;
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(UPV, d.multiplyScalar(1 / len));
    mesh.scale.set(r, len, r);
  }
  function makeItem(type) {
    const def = ITEM_TYPES[type];
    if (!def) throw new Error('kit item: ' + Object.keys(ITEM_TYPES).join(', '));
    const root = new T.Group(), J = {}, bones = [];
    root.name = 'item:' + type;
    for (const [name, parent, pos, r] of def.joints) {
      const g = new T.Group(); g.name = name; g.position.set(...pos); g.userData.rest = g.position.clone();
      (parent ? J[parent] : root).add(g); J[name] = g;
      const ball = new T.Mesh(IGEO.ball, ITEM_MAT.joint); ball.scale.setScalar(r); ball.castShadow = true; g.add(ball);
      if (parent) { const b = new T.Mesh(IGEO.bone, ITEM_MAT.bone); b.castShadow = true; J[parent].add(b); bones.push({ mesh: b, a: J[parent], b: g, local: true }); }
    }
    for (const [a, b] of def.bonePairs || []) { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; root.add(m); bones.push({ mesh: m, a: J[a], b: J[b] }); }
    const strings = (def.strings || []).map(([a, b]) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.string); root.add(m); return { mesh: m, a: J[a], b: J[b] }; });
    const it = { type, def, root, J, bones, strings, state: 'world', pos: new T.Vector3(), vel: new T.Vector3(), spin: new T.Vector3(), rot: new T.Euler(0, 0, 0, 'YXZ'),
      grounded: false, ext: def.telescope ? 0 : 1, draw: 0, light: false, cd: 0, id: IW.list.length };
    if (def.kind === 'chain' || def.kind === 'rope') makeChain(it);
    gb.render.scene.add(root);
    IW.list.push(it);
    refreshItem(it);
    return it;
  }
  // Bones follow their joints (the baton telescopes, the bow string moves with the nock).
  function refreshItem(it) {
    it.root.updateMatrixWorld(true);
    if (it.def.telescope) {   // segments slide inside each other
      const e = 0.18 + 0.82 * it.ext;
      for (const n of it.def.telescope) it.J[n].position.copy(it.J[n].userData.rest).multiplyScalar(e);
    }
    for (const b of it.bones) {
      if (b.local) placeBone(b.mesh, vJ.set(0, 0, 0), b.b.position, it.def.thick);
      else placeBone(b.mesh, b.a.getWorldPosition(vJ).applyMatrix4(mI.copy(it.root.matrixWorld).invert()), b.b.getWorldPosition(vK).applyMatrix4(mI), it.def.thick);
    }
    for (const s of it.strings) {
      it.root.updateMatrixWorld(true);
      mI.copy(it.root.matrixWorld).invert();
      placeBone(s.mesh, s.a.getWorldPosition(vJ).applyMatrix4(mI), s.b.getWorldPosition(vK).applyMatrix4(mI), 0.003);
    }
  }
  // ---------- chains (chain, nunchucks, whip, rope): links on verlet physics, pinned to the ring joint
  function makeChain(it) {
    const d = it.def, n = d.links + (d.stick ? 2 : 0) + 1;
    it.pts = []; it.prev = [];
    for (let i = 0; i < n; i++) { it.pts.push(new T.Vector3(0, -100, 0)); it.prev.push(new T.Vector3(0, -100, 0)); }
    it.lens = [];
    for (let i = 0; i < n - 1; i++) it.lens.push(d.stick && i >= n - 3 ? (i === n - 2 ? d.stick : d.linkLen) : d.linkLen);
    if (d.stick) it.lens[n - 2] = d.stick;   // the last segment is the second nunchuck stick
    it.cg = new T.Group(); it.cg.userData.dynamic = true; gb.render.scene.add(it.cg);
    it.cBalls = it.pts.map((p, i) => { const m = new T.Mesh(IGEO.ball, ITEM_MAT.joint); m.scale.setScalar(i === n - 1 ? (d.stick ? 0.017 : d.linkR * 1.6) : d.linkR); m.castShadow = true; it.cg.add(m); return m; });
    it.cBones = it.lens.map((l, i) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; it.cg.add(m); return m; });
    it.settled = false;
  }
  function chainAnchor(it, out) { return (it.J.ring || it.J.hook || it.J.grip).getWorldPosition(out); }
  function stepChain(it, dt, opts) {
    const P0 = chainAnchor(it, vK), n = it.pts.length;
    if (!it.settled || it.pts[0].y < -50) { for (let i = 0; i < n; i++) { it.pts[i].set(P0.x, P0.y - i * 0.05, P0.z); it.prev[i].copy(it.pts[i]); } it.settled = true; }
    const g = 9.8 * dt * dt, damping = 0.985;
    for (let i = 1; i < n; i++) {
      const p = it.pts[i], q = it.prev[i], vx = (p.x - q.x) * damping, vy = (p.y - q.y) * damping, vz = (p.z - q.z) * damping;
      q.copy(p); p.x += vx; p.y += vy - g; p.z += vz;
    }
    if (opts && opts.whirl) {   // spun overhead: the links pulled round in a flat circle
      const R = it.lens.reduce((a, b) => a + b, 0) * 0.9, ang = opts.whirl;
      for (let i = 1; i < n; i++) {
        const f = i / (n - 1), a = ang - f * 0.9;
        vJ.set(P0.x + Math.cos(a) * R * f, P0.y + 0.05 * f, P0.z + Math.sin(a) * R * f);
        it.pts[i].lerp(vJ, 0.35);
      }
    }
    it.prev[0].copy(it.pts[0]); it.pts[0].copy(P0);
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < n - 1; i++) {
        const a = it.pts[i], b = it.pts[i + 1], d = vJ.subVectors(b, a), l = d.length() || 1e-6, diff = (l - it.lens[i]) / l;
        if (i === 0) b.addScaledVector(d, -diff);
        else { a.addScaledVector(d, diff * 0.5); b.addScaledVector(d, -diff * 0.5); }
      }
    }
    // the floor and walls stop the links
    for (let i = 1; i < n; i++) {
      const p = it.pts[i];
      const gy = M.groundBelow({ pos: p }, 0, 0.3) + 0.012;
      if (p.y < gy) { p.y = gy; it.prev[i].x = lerp(it.prev[i].x, p.x, 0.3); it.prev[i].z = lerp(it.prev[i].z, p.z, 0.3); }
      if (insideSolid(p.x, p.y, p.z)) { p.x = it.prev[i].x; p.z = it.prev[i].z; }
    }
    drawChain(it);
  }
  function drawChain(it) {
    const n = it.pts.length;
    for (let i = 0; i < n; i++) it.cBalls[i].position.copy(it.pts[i]);
    for (let i = 0; i < n - 1; i++) placeBone(it.cBones[i], it.pts[i], it.pts[i + 1], it.def.stick && i === n - 2 ? 0.014 : it.def.thick * 0.6);
  }
  const chainTipSpeed = (it, dt) => it.pts ? vJ.subVectors(it.pts[it.pts.length - 1], it.prev[it.pts.length - 1]).length() / Math.max(dt, 1e-4) : 0;

  // ---------- where items sit: hand, holster, world
  // Holsters, in their joint's frame (x her left, y up, z forward): where the item's middle (back) or grip (hips,
  // pocket) sits, which way its long axis runs and which way its flat side faces.
  const HOLSTER = {
    back0: { joint: 'spine3', at: [0.0, 0.0, -0.17], long: [0.5, -1, 0], face: [0, 0, -1], centre: true },
    back1: { joint: 'spine3', at: [0.0, 0.0, -0.21], long: [-0.5, -1, 0], face: [0, 0, -1], centre: true },
    hipR: { joint: 'pelvisSideR', at: [-0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [-1, 0, 0] },
    hipL: { joint: 'pelvisSideL', at: [0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [1, 0, 0] },
    pocket: { joint: 'pelvisSideR', at: [-0.09, -0.06, 0.07], long: [0, -1, 0], face: [0, 0, 1] }
  };
  const itemLong = (d) => d.long || (d.kind === 'gun' ? [0, -1, 0] : [0, 0, 1]);
  const itemFace = (d) => d.face || (d.kind === 'shield' || d.kind === 'phone' ? [1, 0, 0] : d.kind === 'gun' ? [0, 0, 1] : [0, 1, 0]);
  function itemMid(it) {   // the middle of the item along its long axis, in its own frame
    const L = new T.Vector3(...itemLong(it.def)).normalize();
    let lo = Infinity, hi = -Infinity;
    it.root.updateMatrixWorld(true);
    const inv = it.root.matrixWorld.clone().invert();
    for (const j of Object.values(it.J)) { const d = j.getWorldPosition(new T.Vector3()).applyMatrix4(inv).dot(L); lo = Math.min(lo, d); hi = Math.max(hi, d); }
    return L.multiplyScalar((lo + hi) / 2);
  }
  function basisQuat(a, b, A, B) {   // the turn taking local axes a, b onto A, B
    a = new T.Vector3(...a).normalize(); b = new T.Vector3(...b); b.sub(a.clone().multiplyScalar(b.dot(a))).normalize();
    A = new T.Vector3(...A).normalize(); B = new T.Vector3(...B); B.sub(A.clone().multiplyScalar(B.dot(A))).normalize();
    const L = new T.Matrix4().makeBasis(a, b, a.clone().cross(b)), W = new T.Matrix4().makeBasis(A, B, A.clone().cross(B));
    return new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));
  }
  function holsterSlot(it) {   // the slot this item would take among what she carries
    const h = it.def.holster;
    if (h === 'pocket') return 'pocket';
    const used = ITEMS.carried.filter((o) => o !== it && o.slot).map((o) => o.slot);
    if (h === 'back') { if (!used.includes('back0')) return 'back0'; if (!used.includes('back1')) return 'back1'; }
    if (!used.includes('hipR')) return 'hipR';
    if (!used.includes('hipL')) return 'hipL';
    if (!used.includes('back0')) return 'back0';
    if (!used.includes('back1')) return 'back1';
    return null;
  }
  function seat(it, where) {   // parent the item's skeleton to her hand or a holster
    it.root.scale.setScalar(1 / RIG_SCALE);
    if (where === 'hand') {
      nodes['hand' + it.def.hand].add(it.root);
      it.root.position.set(0, -0.05, 0.01); it.root.quaternion.identity();
      return;
    }
    const h = HOLSTER[where] || HOLSTER.back1;
    const mid = h.centre ? (it.mid || (it.mid = itemMid(it))) : new T.Vector3();
    nodes[h.joint].add(it.root);
    it.root.quaternion.copy(basisQuat(itemLong(it.def), itemFace(it.def), h.long, h.face));
    it.root.position.set(...h.at).sub(mid.clone().applyQuaternion(it.root.quaternion).multiplyScalar(1 / RIG_SCALE));
  }
  function inHand(it) { return ITEMS.hand === it; }
  function setHand(it) {   // draw an item (or null: empty hands), holstering what she held
    const old = ITEMS.hand;
    if (old === it) return;
    if (old) { old.slot = holsterSlot(old) || 'back1'; seat(old, old.slot); old.state = 'holster'; if (old.def.telescope) old.extT = 0; if (old.light) setLight(old, false); }
    ITEMS.hand = it; ITEMS.act = null; ITEMS.combo = 0; ITEMS.draw = 0;
    if (it) { it.slot = null; it.state = 'hand'; seat(it, 'hand'); sfx(it.def.telescope ? 'snap' : 'grab', 0.6); if (it.def.telescope) sfx('clack', 0.8); }
    refreshUI();
  }
  function cycleItem() {
    const order = [null, ...ITEMS.carried];
    const i = order.indexOf(ITEMS.hand);
    setHand(order[(i + 1) % order.length]);
    ptoast(ITEMS.hand ? ITEMS.hand.def.name : 'Hands free');
  }
  function pickUpItem(it) {
    if (ITEMS.carried.includes(it)) return;
    if (!holsterSlot(it) && ITEMS.hand) dropItem(ITEMS.hand, false);   // no room: swap it for what she holds
    ITEMS.carried.push(it); it.vel.set(0, 0, 0);
    IW.world.splice(IW.world.indexOf(it), 1);
    setHand(it);
    ptoast(it.def.name);
    sfx('grab');
    for (const f of IW.useFns) f({ item: it.type, action: 'pickup', hits: [] });
    gb.emit('pickup', it.type);
  }
  function toWorld(it) {   // out of her hands into the level, keeping where it is
    it.root.updateMatrixWorld(true);
    it.root.getWorldPosition(it.pos);
    const q = it.root.getWorldQuaternion(qI);
    it.rot.setFromQuaternion(q, 'YXZ');
    gb.render.scene.add(it.root); it.root.scale.setScalar(1);
    it.root.position.copy(it.pos); it.root.quaternion.copy(q);
    const i = ITEMS.carried.indexOf(it);
    if (i >= 0) ITEMS.carried.splice(i, 1);
    if (ITEMS.hand === it) { ITEMS.hand = null; ITEMS.act = null; }
    it.slot = null; it.state = 'world'; it.grounded = false; it.flying = false; it.thrower = null;
    if (!IW.world.includes(it)) IW.world.push(it);
    if (it.light) setLight(it, false);
    refreshUI();
  }
  function dropItem(it, scatter) {
    toWorld(it);
    it.vel.set(P.vel.x * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0), scatter ? 2 + Math.random() : 0.5, P.vel.z * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0));
    it.spin.set(Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 4 - 2);
  }
  // Placed in the level by a game: kit.item(type, x, y, z).
  function placeItem(type, x, y, z, yaw) {
    const it = makeItem(type);
    it.pos.set(x, y, z); it.rot.set(0, yaw || 0, 0);
    it.home = it.pos.clone(); it.homeYaw = yaw || 0;   // R puts it back here
    IW.world.push(it);
    settleItem(it);
    return it;
  }
  const itemMaterial = (it) => it.def.material || (/bat|bow|slingshot|nunchucks/.test(it.type) ? 'wood' : 'metal');
  function itemLift(it) {   // the thickest joint, so it rests on the floor rather than in it
    let r = 0.01;
    for (const [, , , rad] of it.def.joints) r = Math.max(r, rad);
    return r;
  }
  function settleItem(it) {   // lying flat on whatever is below
    const g = M.groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.6);
    it.pos.y = g + 0.03; it.grounded = true; it.vel.set(0, 0, 0); it.spin.set(0, 0, 0);
    const yaw = it.rot.y;
    it.root.quaternion.copy(new T.Quaternion().setFromAxisAngle(UPV, yaw).multiply(basisQuat(itemLong(it.def), itemFace(it.def), [0, 0, 1], [0, 1, 0])));
    it.rot.setFromQuaternion(it.root.quaternion, 'YXZ');
    it.pos.y = g + itemLift(it);
    it.root.position.copy(it.pos);
  }
  function nearestItem(maxD) {
    let best = null, bd = maxD;
    for (const it of IW.world) {
      if (it.flying) continue;
      const d = Math.hypot(it.pos.x - P.pos.x, it.pos.z - P.pos.z);
      if (d < bd && Math.abs(it.pos.y - P.pos.y) < 1.5) { bd = d; best = it; }
    }
    return best ? { it: best, d: bd } : null;
  }

  // ---------- targets and hits
  // Things items can hit: every other character, and whatever other kits register (props, pins, breakables, levers).
  // A target: { kind, o, pos, r, h, hit(dir, force, opts, by) }; o.vel (if it has one) lets a hook yank it.
  const TARGETS = [];
  const charTarget = (c) => ({ kind: 'character', o: c, pos: c.state.pos, r: 0.3 * c.K, h: 1.7 * c.K,
    hit: (dir, force, opts) => {
      if (force > 9) M.hitRagdoll(c, dir.x * force * 0.6, 2.5, dir.z * force * 0.6, 3);
      else if (force > 5 || (opts && opts.daze)) M.knock(c, dir.x, dir.z, force > 7);
      else M.stumble(c, 'shove', dir.x, dir.z, force * 0.4);
      if (opts && opts.stun) c.stunT = Math.max(c.stunT || 0, opts.stun);
    } });
  function itemTargets() {
    const L = [];
    for (const c of gb.character.ALL) if (c !== C && !c.off && c.state && !c.posedBy) L.push(charTarget(c));
    for (const f of TARGETS) for (const t of f(C) || []) L.push(t);
    return L;
  }
  // Auto-aim without aiming: the nearest target in front, within 12 m.
  function snareAim() {
    let best = null, bd = 12;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    for (const t of itemTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.3 || d > bd || (dx * fx + dz * fz) / d < 0.8) continue;
      bd = d; best = t;
    }
    return best;
  }
  const insideSolid = (x, y, z) => L.solids.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y > q.y0 && y < L.topAt(q, x, z));
  function segPointDist(a, b, p) {
    const ab = vJ.subVectors(b, a), t = clamp(vK.subVectors(p, a).dot(ab) / Math.max(ab.lengthSq(), 1e-8), 0, 1);
    return vK.copy(a).addScaledVector(ab, t).distanceTo(p);
  }
  // A hit on one target with a push (m/s for something of 1 kg) and how stunning it is.
  function itemHit(t, dir, force, opts) {
    opts = opts || {};
    if (t.hit) t.hit(dir, force, opts, C);
    else if (t.o && t.o.vel) { const v = force / Math.max(0.3, t.mass || 1); t.o.vel.x += dir.x * v; t.o.vel.z += dir.z * v; t.o.vel.y += Math.min(4, v * 0.35); }
    if (t.silent) return;
    sfx(opts.sound || 'thunk', clamp(force / 8, 0.3, 1), t.pos);
    impactSound(t.pos, force, t.kind === 'character' ? 60 : 5, t.material || (t.kind === 'character' ? 'body' : 'wood'));
  }

  // ---------- her body frame, aim and reaching
  function bodyPoint(r, u, f, out) {   // her right, up, forward from her feet, scaled to her height
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), k = HERO_K;
    return out.set(P.pos.x + (-fz * r + fx * f) * k, P.visY + u * k, P.pos.z + (fx * r + fz * f) * k);
  }
  function bodyDir(r, u, f, out) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); return out.set(-fz * r + fx * f, u, fx * r + fz * f).normalize(); }
  const aimRay = { o: new T.Vector3(), d: new T.Vector3(), point: new T.Vector3(), target: null };
  function updateAimRay() {   // player one: from the camera through the screen's centre, past her; others: where they face
    const camera = gb.render.camera;
    if (C.player === 0) { camera.getWorldDirection(aimRay.d); aimRay.o.copy(camera.position); }
    else { aimRay.d.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); aimRay.o.set(P.pos.x, P.visY + 1.4 * HERO_K, P.pos.z).addScaledVector(aimRay.d, -1); }
    const start = Math.max(0, vJ.set(P.pos.x, P.visY + 1.3, P.pos.z).sub(aimRay.o).dot(aimRay.d));
    aimRay.target = null;
    let hitD = 40;
    for (let d = start + 0.3; d < 40; d += 0.25) {
      const x = aimRay.o.x + aimRay.d.x * d, y = aimRay.o.y + aimRay.d.y * d, z = aimRay.o.z + aimRay.d.z * d;
      if (y < M.groundBelow({ pos: vJ.set(x, y, z) }, 0, 0) - 0.01 || insideSolid(x, y, z)) { hitD = d; break; }
    }
    aimRay.point.copy(aimRay.o).addScaledVector(aimRay.d, hitD);
    let bestD = hitD;
    for (const t of itemTargets()) {   // something close to the line wins
      vJ.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z);
      const along = vJ.clone().sub(aimRay.o).dot(aimRay.d);
      if (along < start || along > bestD) continue;
      const off = vK.copy(aimRay.o).addScaledVector(aimRay.d, along).distanceTo(vJ);
      if (off < t.r + 0.35 + along * 0.015) { bestD = along; aimRay.target = t; aimRay.point.copy(vJ); }
    }
  }
  // Reach: turn shoulder and elbow so the hand lands on a point (a few rounds of cyclic coordinate descent).
  function reachHand(S, target, w) {
    if (w <= 0.001) return;
    const chain = [nodes['elbow' + S], nodes['shoulder' + S]], eff = nodes['hand' + S];
    const before = chain.map((j) => j.quaternion.clone());
    for (let k = 0; k < 6; k++) {
      for (const j of chain) {
        j.updateMatrixWorld(true);
        const jp = j.getWorldPosition(vI), ep = eff.getWorldPosition(vJ.clone());
        const a = ep.sub(jp).normalize(), b = vK.subVectors(target, jp).normalize();
        if (a.dot(b) > 0.9999) continue;
        const dq = qI.setFromUnitVectors(a, b);
        const wq = j.getWorldQuaternion(qJ.clone());
        const pq = j.parent.getWorldQuaternion(new T.Quaternion()).invert();
        j.quaternion.copy(pq.multiply(dq.multiply(wq)));
      }
    }
    if (w < 1) chain.forEach((j, i) => j.quaternion.copy(before[i].slerp(j.quaternion.clone(), w)));
    chain[1].updateMatrixWorld(true);
  }
  // Turn the wrist so the item's aim axis points along dir, with its up axis as near world up (or `upW`) as it goes.
  function aimItem(it, dirW, upW, w) {
    if (w <= 0.001) return;
    const wrist = nodes['wrist' + it.def.hand];
    wrist.parent.updateMatrixWorld(true);
    const a = vI.set(...it.def.aim).normalize(), u0 = vJ.set(...it.def.up);
    const u = u0.sub(a.clone().multiplyScalar(u0.dot(a))).normalize();
    const L = mI.makeBasis(a, u, a.clone().cross(u));
    const D = dirW.clone().normalize(), U0 = (upW || UPV).clone();
    let U = U0.sub(D.clone().multiplyScalar(U0.dot(D)));
    if (U.lengthSq() < 1e-6) U = bodyDir(0, 0, 1, new T.Vector3());
    U.normalize();
    const W = mJ.makeBasis(D, U, D.clone().cross(U));
    const itemQ = new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));   // item world rotation wanted
    const seatQ = it.root.quaternion, handQ = nodes['hand' + it.def.hand].quaternion;   // item in hand, hand on wrist
    const wristW = itemQ.multiply(seatQ.clone().invert()).multiply(handQ.clone().invert());
    const want = wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wristW);
    wrist.quaternion.slerp(want, w);
    wrist.updateMatrixWorld(true);
  }

  // ---------- poses: keyframes of hand position and item direction in her body frame
  const K = (hand, dir, twist, up) => ({ hand, dir, twist: twist || 0, up: up || null });
  const MELEE = {
    idle: K([0.2, 0.86, 0.16], [0.05, -0.25, 1]),
    guard: K([0.1, 1.28, 0.34], [-0.65, 0.75, 0.2], -0.15),
    swingA: [K([0.42, 1.38, -0.02], [0.65, 0.55, -0.5], 0.55), K([0.05, 1.18, 0.52], [0, 0.05, 1], 0), K([-0.32, 1.02, 0.3], [-0.95, -0.15, 0.25], -0.6)],
    swingB: [K([-0.22, 1.3, 0.12], [-0.8, 0.35, -0.35], -0.5), K([0.12, 1.18, 0.52], [0.2, 0.05, 1], 0), K([0.48, 1.06, 0.12], [0.95, -0.1, 0.05], 0.55)],
    over: [K([0.12, 1.78, -0.04], [0, 0.6, -0.8], 0.15), K([0.05, 1.2, 0.5], [0, -0.1, 1], 0), K([0.04, 0.78, 0.4], [0, -0.92, 0.35], -0.05)],
    bash: [K([-0.05, 1.2, 0.18], [0, 0, 1], 0.3), K([-0.02, 1.22, 0.62], [0, 0, 1], -0.2), K([-0.04, 1.2, 0.42], [0, 0, 1], 0)]
  };
  const lerp3 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  function keyAt(keys, f, from) {   // three keys: wind-up, strike, follow-through; f 0..1
    from = from || keys[0];
    if (f < 0.4) { const g = smooth(f / 0.4); return K(lerp3(from.hand, keys[0].hand, g), lerp3(from.dir, keys[0].dir, g), lerp(from.twist, keys[0].twist, g)); }
    if (f < 0.6) { const g = smooth((f - 0.4) / 0.2); return K(lerp3(keys[0].hand, keys[1].hand, g), lerp3(keys[0].dir, keys[1].dir, g), lerp(keys[0].twist, keys[1].twist, g)); }
    const g = smooth((f - 0.6) / 0.4); return K(lerp3(keys[1].hand, keys[2].hand, g), lerp3(keys[1].dir, keys[2].dir, g), lerp(keys[1].twist, keys[2].twist, g));
  }
  const mirror = (k) => K([-k.hand[0], k.hand[1], k.hand[2]], [-k.dir[0], k.dir[1], k.dir[2]], -k.twist, k.up);
  const busyBody = () => P.climb || P.hang || P.pole || P.bar || P.swim || P.zip || P.mantle || C.riding || C.rd.on || P.carry || C.attached ||
    (P.act && /^(roll|flip|slide|bonk|netted|wallcatch|stumble|dazed|vault)$/.test(P.act.type));
  function holdPose() {   // where the hand and item should be this frame, or null to leave the arm alone
    const it = ITEMS.hand, d = it.def, a = ITEMS.act, g = ITEMS.guard;
    if (a && a.keys) return keyAt(a.keys, a.t / a.dur, a.from);
    if (d.kind === 'bow' || d.kind === 'gun' || d.kind === 'light' || d.kind === 'rope') {
      if (ITEMS.aim > 0.05) return null;   // aiming: handled by the aim solver
      if (d.kind === 'bow') return K([0.22, 0.92, 0.12], [0, -0.25, 1]);
      return K([0.2, 0.92, 0.2], [0, -0.35, 1]);
    }
    if (d.kind === 'shield') return g > 0.05 ? K(lerp3([-0.24, 0.98, 0.1], [-0.06, 1.24, 0.42], g), lerp3([-1, 0, 0.3], [0, 0, 1], g), -0.2 * g) : K([-0.24, 0.98, 0.1], [-1, 0, 0.3]);
    if (d.kind === 'phone') return ITEMS.aim > 0.05 ? K(lerp3([0.12, 1.05, 0.25], [0.05, 1.5, 0.36], ITEMS.aim), [0, 0, 1]) : K([0.12, 1.05, 0.25], [0, 0.4, 1]);
    if (d.kind === 'chain') return ITEMS.aim > 0.05 ? K([0.12, 1.85, 0.05], [0, 1, 0.1]) : K([0.2, 0.9, 0.14], [0.05, -0.5, 1]);
    return g > 0.05 ? K(lerp3(MELEE.idle.hand, MELEE.guard.hand, g), lerp3(MELEE.idle.dir, MELEE.guard.dir, g), MELEE.guard.twist * g) : MELEE.idle;
  }
  function poseItem(dt, t) {
    const it = ITEMS.hand;
    if (!it || ITEMS.stow) return;
    const d = it.def, S = d.hand, O = S === 'R' ? 'L' : 'R';
    rig.updateMatrixWorld(true);
    const target = new T.Vector3(), dirW = new T.Vector3();
    let key = holdPose();
    if (key) {
      if (S === 'L' && d.kind !== 'shield') key = mirror(key);
      // body twist into the swing
      if (key.twist) for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += key.twist * 0.18;
      rig.updateMatrixWorld(true);
      bodyPoint(...key.hand, target); bodyDir(...key.dir, dirW);
      reachHand(S, target, 1);
      aimItem(it, dirW, d.kind === 'shield' ? null : bodyDir(0, 1, 0, new T.Vector3()), 1);
    } else {   // aiming a bow, slingshot, taser, flashlight or hook along the aim ray
      const sh = nodes['shoulder' + S].getWorldPosition(new T.Vector3());
      dirW.subVectors(aimRay.point, sh).normalize();
      for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += (S === 'L' ? 0.12 : -0.05) * ITEMS.aim;
      rig.updateMatrixWorld(true);
      target.copy(sh).addScaledVector(dirW, (d.kind === 'bow' ? 0.56 : 0.5) * HERO_K);
      reachHand(S, target, ITEMS.aim);
      aimItem(it, dirW, null, ITEMS.aim);
    }
    M.curlFingers(C, S, S === 'L' ? 1 : -1, d.kind === 'phone' ? 0.6 : 1.1);
    // the other hand: on the second grip, the string, or steadying the gun
    it.root.updateMatrixWorld(true);
    let off = null;
    if (d.grip2 && !(ITEMS.act && ITEMS.act.oneHand)) off = it.J[d.grip2].getWorldPosition(new T.Vector3());
    if (d.kind === 'bow' && ITEMS.aim > 0.05) off = (it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()).addScaledVector(dirW, -(0.14 + 0.5 * ITEMS.draw) * HERO_K).add(vK.set(0, 0.04, 0));
    if (d.kind === 'gun' && ITEMS.aim > 0.3) off = it.J.grip.getWorldPosition(new T.Vector3()).add(bodyDir(0, -0.4, -0.2, new T.Vector3()).multiplyScalar(0.05));
    if (off) { reachHand(O, off, d.kind === 'bow' ? 1 : 0.9); M.curlFingers(C, O, O === 'L' ? 1 : -1, 1); }
    // moving parts
    if (d.telescope) { it.ext = damp(it.ext, 1, 14, dt); }
    if (d.kind === 'bow') {
      const pull = ITEMS.aim > 0.05 ? ITEMS.draw : 0;
      for (const [n, s] of d.flex || []) it.J[n].rotation.x = -s * 0.28 * pull;
      const nock = it.J[d.tip];
      if (pull > 0.01) {
        const hand = nodes['hand' + O].getWorldPosition(new T.Vector3());
        it.root.updateMatrixWorld(true);
        const want = nock.parent.worldToLocal(hand);
        nock.position.copy(nock.userData.rest.clone().lerp(want, clamp(pull * 1.6, 0, 1)));
      } else nock.position.copy(nock.userData.rest);
    }
    refreshItem(it);
  }
  // Holstered items' moving parts rest (the baton collapses).
  function restHolstered(dt) {
    for (const it of ITEMS.carried) if (it !== ITEMS.hand || ITEMS.stow) {
      if (it.def.telescope && it.ext > 0.001) { it.ext = damp(it.ext, 0, 14, dt); refreshItem(it); }
      const nk = it.def.kind === 'bow' && it.J[it.def.tip];
      if (nk && nk.position.distanceToSquared(nk.userData.rest) > 1e-8) { nk.position.copy(nk.userData.rest); for (const [n] of it.def.flex || []) it.J[n].rotation.x = 0; refreshItem(it); }
    }
  }

  // ---------- using items
  function strike(kind) {   // a melee swing: light (combo of three) or heavy from guard
    const it = ITEMS.hand, m = it.def.mass, slow = Math.sqrt(Math.max(0.5, m));
    let keys, dur;
    if (kind === 'bash') { keys = MELEE.bash; dur = 0.45; }
    else if (kind === 'heavy') { keys = MELEE.over; dur = 0.75 * slow; }
    else { keys = [MELEE.swingA, MELEE.swingB, MELEE.over][ITEMS.combo % 3]; dur = 0.38 * slow; ITEMS.combo++; ITEMS.comboT = 0.9; }
    ITEMS.act = { type: 'swing', kind, keys, from: kind === 'bash' ? null : ITEMS.guard > 0.5 ? MELEE.guard : MELEE.idle, t: 0, dur, hit: new Set(), heavy: kind === 'heavy', blocked: false, oneHand: it.def.grip2 && kind !== 'heavy' && keys !== MELEE.over };
    sfx('whoosh', clamp(0.4 + m * 0.2, 0.4, 1));
  }
  function swingHits(dt) {   // during the strike window, the grip-to-tip line sweeps the targets
    const a = ITEMS.act, it = ITEMS.hand, d = it.def;
    const f = a.t / a.dur;
    if (f < 0.36 || f > 0.72 || a.blocked) return;
    it.root.updateMatrixWorld(true);
    let A, B;
    if (d.kind === 'chain') { A = it.pts[Math.floor(it.pts.length / 2)].clone(); B = it.pts[it.pts.length - 1].clone(); }
    else { A = it.J.grip.getWorldPosition(new T.Vector3()); B = (d.tip ? it.J[d.tip] : it.J.grip).getWorldPosition(new T.Vector3()); }
    if (d.kind === 'shield') { A = bodyPoint(0, 0.9, 0.45, new T.Vector3()); B = bodyPoint(0, 1.6, 0.6, new T.Vector3()); }
    // the tip meets a wall: a jarring stop
    if (d.kind !== 'chain' && insideSolid(B.x, B.y, B.z)) {
      a.blocked = true; sfx('clang', 0.9, B); shake(0.12 + d.mass * 0.03);
      a.t = Math.min(a.t, a.dur * 0.62); a.dur = a.t + 0.18;
      SPARKS.push({ pos: B.clone(), t: 0 });
      return;
    }
    const fwd = bodyDir(0, 0, 1, new T.Vector3()), force = (a.heavy ? 9 : 5.5) * Math.sqrt(d.mass) + (d.kind === 'chain' ? chainTipSpeed(it, dt) * 0.4 : 0), hits = [];
    for (const t of itemTargets()) {
      if (a.hit.has(t.o)) continue;
      vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
      const c = vJ.clone();
      if (segPointDist(A, B, c) > t.r + Math.max(0.2, t.h * 0.4)) continue;
      a.hit.add(t.o);
      itemHit(t, fwd, d.kind === 'shield' ? 8 : force, { sound: a.heavy ? 'crack' : 'thunk', daze: a.heavy ? 2 : 0 });
      hits.push(t.kind);
      shake(a.heavy ? 0.2 : 0.08);
    }
    if (hits.length) for (const fn of IW.useFns) fn({ item: it.type, action: a.kind, hits });
  }
  function fireShot(kind) {   // an arrow, a stone or taser prongs, from the item's tip toward the aim point
    const it = ITEMS.hand, d = it.def;
    it.root.updateMatrixWorld(true);
    const from = (d.kind === 'gun' ? it.J.muzzle : it.J[d.tip]).getWorldPosition(new T.Vector3());
    if (d.kind === 'bow') from.copy((it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()));
    if (!ITEMS.aiming) {   // a quick shot at whatever is in front (auto-aim like the powers)
      const t = snareAim();
      aimRay.target = t;
      if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.3, 12, aimRay.point);
    }
    const dir = vJ.subVectors(aimRay.point, from).normalize();
    if (kind === 'prongs') {
      IW.shots.push({ owner: C, kind, pos: from.clone(), from: from.clone(), vel: dir.clone().multiplyScalar(40), t: 0, life: 1.4, range: d.range, item: it, wire: true, stuck: null });
      sfx('click', 1); sfx('hiss', 0.6);
      return;
    }
    const sp = d.power * (ITEMS.aiming ? 0.35 + 0.65 * ITEMS.draw : 0.6);
    const shot = { owner: C, kind: d.ammo || 'arrow', pos: from.clone(), vel: dir.clone().multiplyScalar(sp), t: 0, life: 9, item: it, stuck: null };
    const g = new T.Group();
    const n = shot.kind === 'arrow' ? 3 : 1;
    for (let i = 0; i < n; i++) { const b = new T.Mesh(IGEO.ball, i === 0 ? ITEM_MAT.joint : ITEM_MAT.bone); b.scale.setScalar(i === 0 ? 0.014 : 0.009); b.position.z = -i * 0.32; g.add(b); }
    if (n > 1) { const bone = new T.Mesh(IGEO.bone, ITEM_MAT.bone); placeBone(bone, new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -0.66), 0.005); g.add(bone); }
    gb.render.scene.add(g); shot.g = g;
    IW.shots.push(shot);
    sfx('snap', 0.8); sfx('whoosh', 0.5);
  }
  function updateShots(dt) {
    for (let i = IW.shots.length - 1; i >= 0; i--) {
      const s = IW.shots[i];
      if (s.owner && s.owner !== C && s.owner.state) { as(s.owner, () => stepShot(s, i, dt)); continue; }
      stepShot(s, i, dt);
    }
  }
  function stepShot(s, i, dt) {
    {
      s.t += dt;
      if (s.wire) {   // taser prongs on wires
        if (!s.stuck) {
          s.pos.addScaledVector(s.vel, dt);
          const out = s.pos.distanceTo(s.from) > s.range || insideSolid(s.pos.x, s.pos.y, s.pos.z);
          for (const t of itemTargets()) {
            if (t.kind === 'car' || t.kind === 'topple') continue;
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (vJ.distanceTo(s.pos) < t.r + t.h * 0.5 + 0.1) {
              s.stuck = t; s.t = 0; s.life = 1.1;
              itemHit(t, s.vel.clone().normalize(), 1.5, { stun: 3, daze: 4, sound: 'hiss' });
              if (t.kind === 'ped') t.o.vel.set(0, 0.5, 0);
              for (const fn of IW.useFns) fn({ item: 'taser', action: 'fire', hits: [t.kind] });
              break;
            }
          }
          if (out && !s.stuck) { s.stuck = 'miss'; s.t = 0; s.life = 0.35; }
        } else if (s.stuck !== 'miss') s.pos.set(s.stuck.pos.x, s.stuck.pos.y + s.stuck.h * 0.5, s.stuck.pos.z);
        if (s.t > s.life && s.stuck) IW.shots.splice(i, 1);
        return;
      }
      if (!s.stuck) {
        s.vel.y -= (s.kind === 'arrow' ? 4 : 9.8) * dt;
        const steps = Math.ceil(s.vel.length() * dt / 0.15);
        for (let k = 0; k < steps && !s.stuck; k++) {
          s.pos.addScaledVector(s.vel, dt / steps);
          for (const t of itemTargets()) {
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (Math.hypot(vJ.x - s.pos.x, vJ.z - s.pos.z) < t.r + 0.08 && Math.abs(vJ.y - s.pos.y) < t.h * 0.5 + 0.1) {
              itemHit(t, s.vel.clone().normalize(), s.kind === 'arrow' ? 7 : 4.5, { sound: 'thunk' });
              for (const fn of IW.useFns) fn({ item: s.item.type, action: 'fire', hits: [t.kind] });
              if (s.kind === 'arrow') { s.stuck = t; s.offset = s.pos.clone().sub(t.pos); } else { s.vel.multiplyScalar(-0.3); }
              break;
            }
          }
          const gy = M.groundBelow({ pos: vJ.set(s.pos.x, s.pos.y + 0.2, s.pos.z) }, 0, 0.3);
          if (!s.stuck && (insideSolid(s.pos.x, s.pos.y, s.pos.z) || s.pos.y < gy)) {
            if (s.kind === 'arrow') { s.stuck = 'wall'; sfx('thunk', 0.5); }
            else if (s.vel.length() > 3) { s.pos.addScaledVector(s.vel, -dt / steps); s.vel.y = Math.abs(s.vel.y) * 0.4; s.vel.x *= 0.6; s.vel.z *= 0.6; sfx('clack', 0.4); }
            else { s.stuck = 'floor'; }
          }
        }
      } else if (s.stuck && s.stuck.pos) s.pos.copy(s.stuck.pos).add(s.offset);
      s.g.position.copy(s.pos);
      if (!s.stuck || s.stuck.pos) { if (s.vel.lengthSq() > 0.01 && !s.stuck) s.g.lookAt(vJ.copy(s.pos).add(s.vel)); }
      if (s.t > s.life) { gb.render.scene.remove(s.g); IW.shots.splice(i, 1); }
    }
  }
  const SPARKS = [];
  // The rope's hook: thrown along the aim; it catches a ledge and pulls her up, or snags something and yanks it to her.
  function throwHook() {
    const it = ITEMS.hand;
    it.root.updateMatrixWorld(true);
    const from = it.J.grip.getWorldPosition(new T.Vector3());
    let goal = null, target = null;
    if (ITEMS.aiming) { target = aimRay.target; goal = aimRay.point.clone(); }
    else target = snareAim();
    if (target && target.kind === 'car') target = null;
    if (target) goal = new T.Vector3(target.pos.x, target.pos.y + target.h * 0.5, target.pos.z);
    if (!goal) goal = bodyPoint(0, 4, 9, new T.Vector3());
    if (goal.distanceTo(from) > it.def.range) goal.sub(from).setLength(it.def.range).add(from);
    if (!target && vineSurface(goal)) {   // on a wall: the hook flies on up and catches its top edge, if that is within 4 m
      const p = goal.clone().add(new T.Vector3(goal.x - from.x, 0, goal.z - from.z).setLength(0.15));
      for (let up = 0; up < 4; up += 0.1) if (!insideSolid(p.x, p.y + up, p.z)) { if (up > 0) { goal.set(p.x, p.y + up - 0.15, p.z); var edge = true; } break; }
    }
    ITEMS.grapple = { state: 'out', tip: from.clone(), goal, target, item: it, t: 0, anchored: (typeof edge !== 'undefined' && edge) || !target && insideSolid(goal.x + 0.0, goal.y, goal.z) || !target && !!vineSurface(goal) };
    sfx('whoosh', 0.8); sfx('stretch', 0.5);
  }
  function vineSurface(p) { for (const [dx, dy, dz] of [[0, -0.2, 0], [0.2, 0, 0], [-0.2, 0, 0], [0, 0, 0.2], [0, 0, -0.2]]) if (insideSolid(p.x + dx, p.y + dy, p.z + dz)) return true; return false; }
  function updateGrapple(dt) {
    const G = ITEMS.grapple;
    if (!G) return;
    G.t += dt;
    const it = G.item, hand = it.J.grip.getWorldPosition(new T.Vector3());
    const move = (goal, sp) => { const d = G.tip.distanceTo(goal); if (d <= sp * dt) { G.tip.copy(goal); return true; } G.tip.lerp(goal, sp * dt / d); return false; };
    if (ITEMS.hand !== it || C.rd.on || C.posedBy || P.swim) G.state = 'back';
    if (G.state === 'out') {
      const goal = G.target ? vJ.set(G.target.pos.x, G.target.pos.y + G.target.h * 0.5, G.target.pos.z) : G.goal;
      if (move(goal, 32)) {
        if (G.target) {
          const t = G.target, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
          const mass = t.kind === 'prop' ? t.o.k.mass : t.kind === 'critter' ? t.o.cfg.mass : 1, k = Math.min(1.4, 2.2 / Math.sqrt(mass || 1));
          if (t.kind === 'character') M.hitRagdoll(t.o, dx / dd * 9 * k, 4 * k, dz / dd * 9 * k, 2);
          else if (t.yank) t.yank(dx / dd, dz / dd, k);
          else if (t.o.vel) { t.o.vel.set(dx / dd * 10 * k, 4 * k, dz / dd * 10 * k); if ('grounded' in t.o) t.o.grounded = false; if (t.o.state === 'wall') { t.o.state = 'land'; t.o.wall = null; } }
          sfx('grab'); sfx('snap', 0.8);
          for (const fn of IW.useFns) fn({ item: 'rope', action: 'yank', hits: [t.kind] });
          G.state = 'back';
        } else if (G.anchored || vineSurface(G.tip)) { G.state = 'pull'; G.t = 0; sfx('clang', 0.6); }
        else { G.state = 'back'; sfx('clack', 0.4); }
      }
    } else if (G.state === 'pull') {
      const to = new T.Vector3().subVectors(G.goal, P.pos).add(vK.set(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || G.t > 1.8 || (P.grounded && G.t > 0.35)) {
        G.state = 'back';
        const hx = G.goal.x - P.pos.x, hz = G.goal.z - P.pos.z, hl = Math.hypot(hx, hz) || 1;
        if (!P.grounded && G.anchored && hl < 1.6) {   // at the wall: in against it and catch the ledge (or climb on)
          const bx = P.pos.x, bz = P.pos.z;
          P.pos.x = G.goal.x - hx / hl * (M.tuneFor(C).radius + 0.17); P.pos.z = G.goal.z - hz / hl * (M.tuneFor(C).radius + 0.17);
          if (M.tryGrab(C, hx / hl, hz / hl)) return;
          P.pos.x = bx; P.pos.z = bz;
        }
        P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5);
      }
      else { P.vel.copy(to.multiplyScalar(13 / d)); P.grounded = false; P.act = null; P.glide = false; }
    } else if (G.state === 'back') { if (move(hand, 30)) ITEMS.grapple = null; }
  }
  function grappleChain() {   // the rope from her hand to the hook
    const G = ITEMS.grapple;
    if (!G) return null;
    const a = G.item.J.grip.getWorldPosition(new T.Vector3()), b = G.state === 'pull' ? G.goal : G.tip, n = 12, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) { const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f); p.y -= Math.sin(f * Math.PI) * Math.min(0.5, d * 0.05) * (G.state === 'pull' ? 0.2 : 1); out.push(p); }
    return out;
  }
  function setLight(it, on) {
    it.light = on;
    if (on && !it.spot) {
      it.spot = new T.SpotLight(0xfff4d6, 30, 22, 0.32, 0.45, 1.5);
      it.spot.position.set(0, 0, 0); it.J.lens.add(it.spot);
      it.spot.target.position.set(0, 0, 1); it.J.lens.add(it.spot.target);
      const cone = new T.Mesh(new T.ConeGeometry(0.9, 6, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide }));
      cone.rotation.x = -Math.PI / 2; cone.position.z = 3; it.J.lens.add(cone); it.cone = cone;
    }
    if (it.spot) { it.spot.visible = on; it.cone.visible = on; }
    sfx('click', 0.8);
  }
  function lightDazzle(dt) {   // a flashlight beam in someone's face dazzles them for a moment
    const it = ITEMS.hand;
    if (!it || !it.light) return;
    const from = it.J.lens.getWorldPosition(new T.Vector3()), dir = vJ.set(0, 0, 1).applyQuaternion(it.J.lens.getWorldQuaternion(qI)).clone();
    for (const c of gb.character.ALL) {
      if (c === C || c.off || !c.nodes.head) continue;
      const eye = c.nodes.head.getWorldPosition(vK), d = eye.distanceTo(from);
      if (d > 12) continue;
      if (eye.clone().sub(from).normalize().dot(dir) < 0.96 || !L.lineClear(from, eye)) continue;
      if (!(c.dazzleT > 0)) { sfx('hiss', 0.4, eye); gb.emit('dazzle', c, C); }
      c.dazzleT = 1.5;
    }
  }
  function takePhoto() {
    ITEMS.flash = 1;
    sfx('click', 1); sfx('pop', 0.4);
    updateAimRay();
    const seen = [];
    const camera = gb.render.camera, camF = new T.Vector3(); camera.getWorldDirection(camF);
    for (const t of itemTargets()) { vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z); const v = vJ.clone().sub(camera.position); if (v.length() < 30 && v.normalize().dot(camF) > 0.9) seen.push(t.kind); }
    ptoast('Photo' + (seen.length ? ': ' + seen.length + ' in frame' : ''));
    for (const fn of IW.useFns) fn({ item: 'phone', action: 'photo', hits: seen });
  }
  function useItem() {
    const it = ITEMS.hand;
    if (!it || ITEMS.act || it.cd > 0) return;
    const d = it.def;
    if (d.kind === 'melee' || d.kind === 'chain') {
      if (d.lash && ITEMS.aiming) return lashYank();
      return strike(ITEMS.aiming ? 'heavy' : 'light');
    }
    if (d.kind === 'shield') return strike('bash');
    if (d.kind === 'bow') {
      if (ITEMS.aiming && ITEMS.draw < 0.15) return;   // still drawing
      fireShot('arrow'); ITEMS.draw = 0; it.cd = 0.35; return;
    }
    if (d.kind === 'gun') { fireShot('prongs'); it.cd = d.reload; ptoast('Taser: reloading'); return; }
    if (d.kind === 'rope') { if (ITEMS.grapple) return; throwHook(); it.cd = 0.6; return; }
    if (d.kind === 'light') { setLight(it, !it.light); for (const fn of IW.useFns) fn({ item: it.type, action: it.light ? 'on' : 'off', hits: [] }); return; }
    if (d.kind === 'phone') { takePhoto(); it.cd = 0.4; }
  }
  function lashYank() {   // the cable whip, aimed: it wraps what she aims at and pulls it in
    const it = ITEMS.hand;
    strike('light');
    const t = aimRay.target;
    const me = C;
    if (t && t.kind !== 'car' && t.pos.distanceTo(P.pos) < 4.2) setTimeout(() => as(me, () => {
      const dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
      if (t.kind === 'character') M.hitRagdoll(t.o, dx / dd * 6, 3, dz / dd * 6, 2); else if (t.yank) t.yank(dx / dd, dz / dd, 0.8); else if (t.o.vel) { t.o.vel.set(dx / dd * 8, 3.5, dz / dd * 8); if ('grounded' in t.o) t.o.grounded = false; }
      sfx('crack', 1); for (const fn of IW.useFns) fn({ item: it.type, action: 'yank', hits: [t.kind] });
    }), 180);
  }
  function throwItem() {   // the held item, thrown at the aim (or whatever is in front)
    const it = ITEMS.hand;
    if (!it || ITEMS.act) return;
    if (!ITEMS.aiming) { const t = snareAim(); aimRay.target = t; if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.4, 10, aimRay.point); }
    if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
    toWorld(it);
    const sp = clamp(17 / Math.sqrt(it.def.mass + 0.3), 6, 18);
    const dir = vJ.subVectors(aimRay.point, it.pos).normalize();
    it.vel.copy(dir).multiplyScalar(sp); it.vel.y += 2.2;
    it.spin.set(it.def.kind === 'shield' ? 0 : 14, it.def.kind === 'shield' ? 18 : 0, 0);
    it.flying = true; it.thrower = C; it.hit = new Set();
    sfx('throw');
  }
  function updateWorldItems(dt) {
    for (const it of IW.world) {
      if (it.thrower && it.thrower.state && C !== it.thrower) { as(it.thrower, () => updateWorldItem(it, dt)); continue; }
      updateWorldItem(it, dt);
    }
  }
  function updateWorldItem(it, dt) {
    {
      if (it.grounded && !it.flying) {   // lying still: its chain settles, then sleeps until something moves it
        if (it.pts && (it.sleepT || 0) < 1.5) { const before = it.pts[it.pts.length - 1].clone(); stepChain(it, dt); it.sleepT = before.distanceTo(it.pts[it.pts.length - 1]) < 1e-3 ? (it.sleepT || 0) + dt : 0; }
        return;
      }
      it.sleepT = 0;
      it.vel.y -= 14 * dt;
      it.pos.addScaledVector(it.vel, dt);
      it.rot.x += it.spin.x * dt; it.rot.y += it.spin.y * dt; it.rot.z += it.spin.z * dt;
      if (it.flying) {   // a thrown item hits what it meets
        for (const t of itemTargets()) {
          if (it.hit.has(t.o)) continue;
          vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
          if (Math.hypot(vJ.x - it.pos.x, vJ.z - it.pos.z) < t.r + 0.25 && Math.abs(vJ.y - it.pos.y) < t.h * 0.5 + 0.25) {
            it.hit.add(t.o);
            itemHit(t, it.vel.clone().normalize(), Math.min(12, it.vel.length() * Math.sqrt(it.def.mass) * 0.6), { sound: 'thunk', daze: 1 });
            for (const fn of IW.useFns) fn({ item: it.type, action: 'throw', hits: [t.kind] });
            it.vel.multiplyScalar(-0.25); it.flying = false;
          }
        }
      }
      if (insideSolid(it.pos.x, it.pos.y, it.pos.z)) { impactSound(it.pos, it.vel.length(), it.def.mass * 4, itemMaterial(it)); it.pos.addScaledVector(it.vel, -dt); it.vel.x *= -0.3; it.vel.z *= -0.3; it.flying = false; }
      const gy = M.groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.5);
      if (it.pos.y < gy + itemLift(it) && it.vel.y < 0) {
        if (Math.abs(it.vel.y) > 1.5) impactSound(it.pos, Math.abs(it.vel.y), it.def.mass * 4, itemMaterial(it));
        if (Math.abs(it.vel.y) > 3) { it.vel.y = -it.vel.y * 0.3; it.vel.x *= 0.5; it.vel.z *= 0.5; it.spin.multiplyScalar(0.5); }
        else { it.flying = false; it.rot.y = Math.atan2(it.vel.x, it.vel.z) || it.rot.y; settleItem(it); }
      }
      if (it.pos.y < -30) { const h = gb.character.ALL[0].state; it.pos.set(h.pos.x, h.pos.y + 1, h.pos.z); it.vel.set(0, 0, 0); }
      it.root.position.copy(it.pos); it.root.rotation.copy(it.rot);
      if (it.pts) stepChain(it, dt);
    }
  }

  // Blocking: a raised shield (or a guard with a melee item) takes a knock from the front.
  function itemBlocks(dx, dz) {
    const it = ITEMS.hand;
    if (!it || ITEMS.stow || C.posedBy) return false;
    const shield = it.def.kind === 'shield', g = ITEMS.guard;
    if (g < 0.5 || !(shield || it.def.kind === 'melee' || it.def.kind === 'chain')) return false;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), l = Math.hypot(dx, dz) || 1;
    return (-dx * fx - dz * fz) / l > (shield ? 0.2 : 0.5);   // the push comes from in front of her
  }
  function blockKnock(dx, dz, heavy) {   // called from knock(): true when the item took it
    if (!itemBlocks(dx, dz)) return false;
    const it = ITEMS.hand, shield = it.def.kind === 'shield';
    sfx(shield ? 'thunk' : 'clang', 1); shake(heavy ? 0.25 : 0.1);
    const l = Math.hypot(dx, dz) || 1;
    P.vel.x = dx / l * (heavy ? 3 : 1.2); P.vel.z = dz / l * (heavy ? 3 : 1.2);
    if (heavy && !shield) { dropItem(it, true); gb.character.say(C, 'Ugh!'); return false; }   // a car is too much for a bat
    if (heavy) M.stumble(C, 'push', dx, dz, 2);
    SPARKS.push({ pos: it.J[it.def.tip || 'grip'].getWorldPosition(new T.Vector3()), t: 0 });
    return true;
  }
  function shieldUp() { return ITEMS.hand && !ITEMS.stow && ITEMS.hand.def.kind === 'shield' && ITEMS.guard > 0.5; }

  // ---------- each frame
  function updateItems(dt) {
    const it = ITEMS.hand, human = !C.posedBy;
    // changing shape: everything drops in a pile; back as herself nearby, she gathers it up
    if (!human && ITEMS.carried.length) { ITEMS.pile = { pos: P.pos.clone(), items: [...ITEMS.carried] }; for (const o of [...ITEMS.carried]) dropItem(o, true); ITEMS.hand = null; }
    if (human && ITEMS.wasHuman === false && ITEMS.pile) {
      if (ITEMS.pile.pos.distanceTo(P.pos) < 6) {
        const back = ITEMS.pile.items.filter((o) => IW.world.includes(o) && o.pos.distanceTo(P.pos) < 8);
        for (const o of back) pickUpItem(o);
        if (back.length) { setHand(back[0]); ptoast('Picked her things back up'); }
      }
      ITEMS.pile = null;
    }
    ITEMS.wasHuman = human;
    for (const o of ITEMS.carried) o.cd = Math.max(0, o.cd - dt);
    ITEMS.comboT -= dt; if (ITEMS.comboT <= 0) ITEMS.combo = 0;
    ITEMS.flash = Math.max(0, ITEMS.flash - dt * 4);
    if (C.player === 0) flashEl.style.opacity = ITEMS.flash.toFixed(2);
    const stow = !!it && (busyBody() || !human);   // hands busy: the held item rides in its holster for now
    if (stow !== ITEMS.stow && it) { ITEMS.stow = stow; seat(it, stow ? (holsterSlot(it) || 'back1') : 'hand'); if (stow && it.light) setLight(it, false); }
    if (!it) ITEMS.stow = false;
    if (C.rd.on && it && P.vel.length() > 6) dropItem(it, true);   // thrown hard enough, she loses her grip
    const canUse = human && it && !ITEMS.stow;
    ITEMS.aiming = canUse && (input.held('aim') || !!input.aim);
    ITEMS.aim = damp(ITEMS.aim, ITEMS.aiming ? 1 : 0, 12, dt);
    ITEMS.guard = damp(ITEMS.guard, ITEMS.aiming && it && (it.def.kind === 'melee' || it.def.kind === 'shield' || it.def.kind === 'chain') ? 1 : 0, 14, dt);
    if (canUse && ITEMS.aiming) {
      updateAimRay();
      P.yaw = Math.atan2(aimRay.d.x, aimRay.d.z);   // turn to face the aim
      if (it.def.kind === 'bow') ITEMS.draw = Math.min(1, ITEMS.draw + dt / (0.45 + it.def.draw * Math.sqrt(it.def.mass)));
      if (ITEMS.guard > 0.5 || it.def.kind === 'bow') { P.vel.x *= Math.exp(-6 * dt); P.vel.z *= Math.exp(-6 * dt); }   // guarding and drawing: slow steps
    } else ITEMS.draw = Math.max(0, ITEMS.draw - dt * 3);
    if (ITEMS.act) { ITEMS.act.t += dt; swingHits(dt); if (ITEMS.act.t >= ITEMS.act.dur) ITEMS.act = null; }
    if (canUse) lightDazzle(dt);
    updateGrapple(dt);
    for (const o of ITEMS.carried) if (o.pts) stepChain(o, dt, inHand(o) && ITEMS.aiming && !ITEMS.stow ? { whirl: gb.time.t * 14 } : null);
    if (ITEMS.aiming && it && it.pts && !ITEMS.stow) {   // a whirling chain hits what it passes
      const tip = it.pts[it.pts.length - 1];
      for (const t of itemTargets()) {
        vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
        if (vJ.distanceTo(tip) < t.r + 0.25 && !(t.o.whirlT > gb.time.t)) { t.o.whirlT = gb.time.t + 0.5; itemHit(t, vJ.clone().sub(P.pos).setY(0).normalize(), 5 * Math.sqrt(it.def.mass), { sound: 'clack' }); }
      }
    }
    restHolstered(dt);
  }
  // The rope while thrown, sparks off a blocked swing: drawn as joints with the powers' chain renderer when present.
  function itemChains() {
    const out = [];
    const g = grappleChain();
    if (g) out.push(g.map((p, i) => [p, i === g.length - 1 ? 0.03 : 0.012]));
    for (const s of IW.shots) if (s.wire) out.push([[s.from.copy(s.item.J.muzzle.getWorldPosition(new T.Vector3())), 0.006], [s.pos.clone(), 0.014]]);
    for (const s of SPARKS) { const k = 1 - s.t / 0.25; for (let i = 0; i < 3; i++) out.push([[s.pos.clone(), 0.02 * k], [s.pos.clone().add(new T.Vector3(Math.sin(i * 2.1 + s.t * 30), 0.6, Math.cos(i * 2.1)).multiplyScalar(0.2 * (1 - k) + 0.05)), 0.008 * k]]); }
    return out;
  }

  // ---------- joining the engine
  const flashEl = document.createElement('div');
  flashEl.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:6';
  document.body.appendChild(flashEl);
  const cross = document.createElement('div');
  cross.style.cssText = 'position:fixed;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 2px #000;pointer-events:none;display:none;z-index:5';
  document.body.appendChild(cross);
  const hasHand = (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.items && c.items.hand); };
  const hasAny = (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.items && c.items.carried.length); };
  const I = gb.input;
  I.action('use', { keys: [], mouse: 0, mouseLocked: true, hint: 'use the item', when: hasHand, touch: { label: 'USE', slot: 'use2' } });
  I.action('aim', { mouse: 2, pad: 6, held: true, hint: 'aim / guard (hold)', touch: { label: 'AIM', slot: 'aim' } });   // with empty hands too (stretch aims)
  I.action('itemThrow', { keys: ['KeyT'], hint: 'throw the item', when: hasHand });
  I.action('itemNext', { keys: ['Tab'], pad: 15, priority: 1, hint: 'next item', when: hasAny, touch: { label: 'ITEM', slot: 'item' } });
  function refreshUI() {
    const h = gb.character.ALL.find((c) => c.player === 0), it = h && h.items;
    I.showTouch('use', !!(it && it.hand)); I.showTouch('aim', !!(it && it.hand)); I.showTouch('itemNext', !!(it && it.carried.length));
    I.refreshHints();
  }
  // Each frame: for everyone, what they do with their items (before the body moves, so a used kick is not a kick).
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state) continue;
      as(c, () => {
        const it = ITEMS.hand, I2 = c.intent;
        if (I2.pressed('itemNext')) { cycleItem(); if (I2.emote === 1) I2.emote = false; }
        if (!it || ITEMS.stow || C.posedBy) return;
        const offer = gb.interact.offer(c);
        if (I2.pressed('use') || I2.use || (I2.kick && !P.carry) || (I2.pressed('interact') && !offer)) { I2.kick = false; useItem(); }
        if (I2.pressed('itemThrow') || I2.throwItem || (I2.roll && ITEMS.aiming)) { I2.roll = false; throwItem(); }
      });
    }
  });
  gb.phase('react', (dt) => {
    for (const c of gb.character.ALL) if (!c.off && c.state && c.items && (c.items.carried.length || c.items.grapple || c.items.pile)) as(c, () => updateItems(dt));
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (h) as(h, () => { updateShots(dt); updateWorldItems(dt); });
    else { updateShots(dt); updateWorldItems(dt); }
    for (let i = SPARKS.length - 1; i >= 0; i--) { SPARKS[i].t += dt; if (SPARKS[i].t > 0.25) SPARKS.splice(i, 1); }
    const hi = h && h.items && h.items.hand;
    cross.style.display = hi && h.items.aim > 0.5 && !/melee|shield/.test(hi.def.kind) ? 'block' : 'none';
  });
  M.afterPose((c, dt, t) => { if (c.items && c.items.hand) as(c, () => poseItem(dt, t)); });
  M.hook('knockGuard', (c, dx, dz, heavy) => !!(c.items && c.items.hand) && as(c, () => blockKnock(dx, dz, heavy)));
  // The rope's line, taser wires and sparks: drawn as joints and bones.
  const lineMeshes = [];
  gb.phase('pose', () => {
    let n = 0;
    const draw = (a, b, r) => {
      let m = lineMeshes[n];
      if (!m) { m = new T.Mesh(IGEO.bone, ITEM_MAT.string); gb.render.scene.add(m); lineMeshes.push(m); }
      m.visible = true; placeBone(m, a, b, r); n++;
    };
    for (const c of gb.character.ALL) if (c.items && c.items.grapple) as(c, () => { const g = grappleChain(); for (let i = 0; i + 1 < g.length; i++) draw(g[i], g[i + 1], 0.008); });
    for (const s of IW.shots) if (s.wire) draw(s.item.J.muzzle.getWorldPosition(new T.Vector3()), s.pos, 0.004);
    for (const s of SPARKS) { const k = 1 - s.t / 0.25; for (let i = 0; i < 3; i++) draw(s.pos, s.pos.clone().add(new T.Vector3(Math.sin(i * 2.1 + s.t * 30), 0.6, Math.cos(i * 2.1)).multiplyScalar(0.2 * (1 - k) + 0.05)), 0.006 * k + 0.001); }
    for (let i = n; i < lineMeshes.length; i++) lineMeshes[i].visible = false;
  });
  // Pick up: what lies near offers itself to whoever is there.
  const nearFor = (c) => { const r = as(c, () => nearestItem(1.4)); return r ? r.it : null; };
  gb.interact.add({ name: 'item', radius: 99, facing: false, priority: 0.5, pos: (c) => { const it = !c.state.carry && nearFor(c); return it ? it.pos : null; },
    reachAt: (c) => { const it = nearFor(c); return it ? it.pos : null; }, reachY: 0.05,
    prompt: (c) => 'Pick up the ' + nearFor(c).def.name.toLowerCase(), use: (c) => { const it = nearFor(c); if (it) as(c, () => pickUpItem(it)); } });
  // Give a character what its design (or the game file, for the hero) says it carries.
  function giveTo(c, type, drawIt) {
    return as(c, () => {
      const it = makeItem(type);
      ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster';
      if (drawIt !== false && !ITEMS.hand) setHand(it);
      refreshUI();
      return it;
    });
  }
  gb.on('character', (c) => { c.items = newItems(); for (const type of (c.bodyCfg && c.bodyCfg.items) || []) giveTo(c, type, false); });
  gb.on('characterGone', (c) => { if (c.items) as(c, () => { for (const o of [...c.items.carried]) dropItem(o, true); }); });
  gb.on('rebuild', (c) => {
    if (!c.items) return;
    if (c.creature) {   // no hands now (a beast form): everything drops in a pile, picked up again when she is herself nearby
      as(c, () => { if (ITEMS.carried.length) { ITEMS.pile = { pos: P.pos.clone(), items: [...ITEMS.carried] }; for (const o of [...ITEMS.carried]) dropItem(o, true); ITEMS.hand = null; } });
      return;
    }
    as(c, () => {
      for (const o of c.items.carried) seat(o, o === c.items.hand && !c.items.stow ? 'hand' : o.slot || 'back1');
      if (ITEMS.pile && ITEMS.pile.pos.distanceTo(P.pos) < 6) {
        const back = ITEMS.pile.items.filter((o) => IW.world.includes(o) && o.pos.distanceTo(P.pos) < 8);
        for (const o of back) pickUpItem(o);
        if (back.length) { setHand(back[0]); ptoast('Picked her things back up'); }
      }
      ITEMS.pile = null;
    });
  });
  gb.on('started', () => {
    const cfg = gb.config.items || {}, hero = gb.hero.hero;
    for (const type of cfg.start || []) giveTo(hero, type, false);
    for (const [type, x, y, z, yaw] of cfg.world || []) placeItem(type, x, y, z, yaw);
  });
  M.hook('reset', (c) => { if (c.items) { c.items.act = null; c.items.grapple = null; } });
  gb.thing('item', { label: 'Item', fields: { item: Object.keys(ITEM_TYPES) }, place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; return placeItem(s.item || 'bat', x, y, z, s.yaw); },
    remove: (it) => { const i = IW.world.indexOf(it); if (i >= 0) IW.world.splice(i, 1); gb.render.dispose(it.root); if (it.cg) gb.render.dispose(it.cg); } });
  const heroOr = (c) => c || gb.hero.hero;
  // For other kits that aim and hit (stretch): the same targets, aim ray, body frame and hits, as a character.
  const forChar = { targets: (c) => as(c, () => itemTargets()), aim: (c) => as(c, () => { updateAimRay(); return aimRay; }), bodyPoint: (c, r, u, f, out) => as(c, () => bodyPoint(r, u, f, out)),
    hit: (c, t, dir, force, opts) => as(c, () => itemHit(t, dir, force, opts)), pickUp: (c, it) => as(c, () => pickUpItem(it)), insideSolid: (x, y, z) => insideSolid(x, y, z), handsFree: (c) => !(c.items && c.items.hand && !c.items.stow) };
  // For other kits (the crew): drop what a character holds; is it guarding with a melee item?
  const dropHeld = (c, scatter) => as(c, () => { const it = ITEMS.hand; if (it) dropItem(it, scatter); return it ? it.type : null; });
  const guarding = (c) => !!(c.items && c.items.hand && !c.items.stow && c.items.guard > 0.5 && /melee|chain/.test(c.items.hand.def.kind));
  return { IW, ITEM_TYPES, makeItem, placeItem, giveTo, target: (fn) => TARGETS.push(fn), as, forChar, dropHeld, guarding,
    kit: {
      item: (type, x, y, z, yaw) => placeItem(type, x, y, z, yaw),
      give: (type, drawIt, c) => giveTo(heroOr(c), type, drawIt),
      take: (type, c) => as(heroOr(c), () => { const it = ITEMS.carried.find((o) => o.type === type); if (!it) return false; if (ITEMS.hand === it) setHand(null); ITEMS.carried.splice(ITEMS.carried.indexOf(it), 1); it.root.removeFromParent(); if (it.cg) it.cg.removeFromParent(); refreshUI(); return true; }),
      held: (c) => { const h = heroOr(c).items; return h && h.hand ? h.hand.type : null; },
      inventory: (c) => (heroOr(c).items ? heroOr(c).items.carried.map((o) => o.type) : []),
      draw: (type, c) => as(heroOr(c), () => setHand(type ? ITEMS.carried.find((o) => o.type === type) || null : null)),
      useItem: (c) => as(heroOr(c), () => useItem()),
      defineItem: (name, def) => { ITEM_TYPES[name] = Object.assign({ name, kind: 'melee', hand: 'R', mass: 1, holster: 'hip', thick: 0.012, aim: [0, 0, 1], up: [0, 1, 0] }, def); return ITEM_TYPES[name]; },
      itemTypes: () => Object.keys(ITEM_TYPES), onItemUse: (f) => { IW.useFns.push(f); return f; }, worldItems: () => IW.world.slice()
    } };
});

// ===== kits/combat  (src/kits/combat.js)
GB.layer = 'kits';
/* COMBAT: lock-on fighting movement (from greybox v22's 24-combat.js), for every player.
     Lock on (Caps Lock, D-pad up, LOCK): face the nearest person or creature ahead, strafe round them with the stick,
       and the camera keeps you both in view. Press again (or let them get away) to let go; press with another in view
       to switch.
     While locked:  roll (Q, RB, ROLL) dodges: a quick sidestep in the stick's direction, untouchable for a moment;
                    kick (F) from 2 to 5 m lunges in and strikes (a kick, or a swing of what she holds).
     Knocked back:  roll or jump during the stagger breakfalls into a roll and she is straight back up.
   Targets are every other character and whatever kits register with gb.items.target (the city's people ...). A brain
   can fight too: c.intent.lock = true locks on, like a player pressing LOCK. */
GB.module('combat', { needs: ['character', 'motion', 'input', 'camera', 'render', 'sound', 'rig', 'hero', 'ui'], uses: ['items'] }, (gb) => {
  const M = gb.motion, { SIDES } = gb.rig, { sfx } = gb.sound;
  const st = (c) => c.combat || (c.combat = { target: null, invuln: 0 });
  const humanoid = (c) => c.state && !c.creature && !c.off;
  function targetsFor(c) {
    const list = gb.items ? gb.items.forChar.targets(c) : gb.character.ALL.filter((o) => o !== c && !o.off && o.state).map((o) => ({ kind: 'character', o, pos: o.state.pos, r: 0.3, h: 1.7 }));
    return list.filter((t) => t.kind !== 'prop' && t.kind !== 'car' && t.kind !== 'pins' && t.kind !== 'breakable' && t.kind !== 'switch' && !(t.o && t.o.riding));
  }
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;   // where the player looks (the camera faces -z)
  function pickLock(c, skip) {
    const P = c.state, yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let best = null, bs = Infinity;
    for (const t of targetsFor(c)) {
      if (skip && t.o === skip.o) continue;
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 16 || d < 0.5 || Math.abs(t.pos.y - P.pos.y) > 5) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.3 && d > 3) continue;
      const s = d * (2.2 - cos) * (t.o && t.o.role ? 0.6 : 1);   // security staff first
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function toggleLock(c) {
    const S = st(c), next = pickLock(c, S.target);
    if (S.target && (!next || next.o === S.target.o)) { S.target = null; sfx('click', 0.5); return; }
    S.target = next || null;
    if (S.target) sfx('click', 1); else if (c.player === 0) gb.ui.toast('Nobody to lock on to');
  }
  const lockValid = (c) => { const t = st(c).target; if (!t) return false; const o = t.o; return !(o.off || o.alive === false || o.state === 'down' || (o.rd && o.rd.on) || t.pos.distanceTo(c.state.pos) > 22); };

  // D-pad up locks on when someone is in reach (or to let go), else it is the first emote (as in v22).
  gb.input.action('lock', { keys: ['CapsLock'], pad: 12, priority: 1, hint: 'lock on', touch: { label: 'LOCK', slot: 'lock' }, group: 'Fighting',
    padWhen: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && humanoid(c) && ((c.combat && c.combat.target) || pickLock(c))); } });
  // Before movement: lock-on, breakfalls, dodges and lunges read the intent and turn it into moves.
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (!humanoid(c)) continue;
      const P = c.state, I = c.intent, S = st(c);
      if (c.attached || c.riding || c.posedBy) { S.target = null; continue; }
      if ((I.pressed && I.pressed('lock')) || I.lock) { I.lock = false; toggleLock(c); }
      if (S.target && !lockValid(c)) S.target = null;
      const T0 = P.act && P.act.type;
      if (T0 === 'bonk' && !P.act.heavy && P.act.t > 0.12 && (I.roll || I.jump) && P.grounded) {   // breakfall: out of a stagger into a roll
        const back = Math.atan2(P.vel.x, P.vel.z);
        P.act = { type: 'roll', t: 0, dur: 0.5 }; P.yaw = back;
        P.vel.x = Math.sin(back) * 6; P.vel.z = Math.cos(back) * 6;
        I.roll = false; I.jump = false; S.invuln = 0.3;
        sfx('whoosh', 1, P.pos); gb.character.say(c, 'Hup!');
        continue;
      }
      const t = S.target;
      if (!t || !P.grounded || P.swim || P.climb || P.hang || c.rd.on) continue;
      if (I.roll && (!P.act || P.act.type === 'emote')) {   // dodge
        const w = gb.character.wish(c);
        let dx = w.wx, dz = w.wz;
        if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(P.yaw); dz = -Math.cos(P.yaw); }   // no direction: hop back
        const l = Math.hypot(dx, dz);
        P.act = { type: 'dodge', t: 0, dur: 0.32, dx: dx / l, dz: dz / l };
        P.vel.x = dx / l * 8; P.vel.z = dz / l * 8;
        S.invuln = 0.32; I.roll = false;
        sfx('whoosh', 0.8, P.pos);
        continue;
      }
      const d = Math.hypot(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
      if (I.kick && d > 2 && d < 5 && !P.carry && (!P.act || P.act.type === 'emote')) {   // lunge in, then strike
        const armed = !!(gb.items && c.items && c.items.hand && !c.items.stow);
        P.act = { type: 'lunge', t: 0, dur: Math.min(0.32, (d - 1.1) / 11), item: armed };
        S.lunge = { t: 0, dur: P.act.dur, item: armed };
        I.kick = false;
        sfx('whoosh', 1, P.pos);
      }
    }
  });
  // After movement: the lunge carries her in, the dodge slides, she squares up to the target, the camera follows.
  gb.phase('react', (dt) => {
    for (const c of gb.character.ALL) {
      if (!humanoid(c) || !c.combat) continue;
      const P = c.state, S = c.combat, t = S.target;
      S.invuln = Math.max(0, S.invuln - dt);
      if (S.lunge) {
        S.lunge.t += dt;
        const tp = t ? t.pos : null;
        if (tp) { const dx = tp.x - P.pos.x, dz = tp.z - P.pos.z, l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 11; P.vel.z = dz / l * 11; P.yaw = Math.atan2(dx, dz); }
        if (S.lunge.t >= S.lunge.dur || (tp && Math.hypot(tp.x - P.pos.x, tp.z - P.pos.z) < 1.1) || !P.act || P.act.type !== 'lunge') {
          const withItem = S.lunge.item; S.lunge = null;
          if (P.act && P.act.type === 'lunge') P.act = null;
          P.vel.multiplyScalar(0.3);
          if (withItem) gb.kit.useItem(c); else P.act = { type: 'kick', t: 0.1, dur: 0.45, hit: false };
        }
      }
      if (P.act && P.act.type === 'dodge') { const k = 1 - P.act.t / P.act.dur * 0.6; P.vel.x = P.act.dx * 8 * k; P.vel.z = P.act.dz * 8 * k; }
      if (!t || !lockValid(c)) { if (t) S.target = null; continue; }
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z;
      if (!P.act || P.act.type === 'emote' || P.act.type === 'kick') P.yaw = Math.atan2(dx, dz);   // squared up to them
      if (c.player === 0) {   // the camera eases round behind her, looking past her at them
        const cam = gb.camera.cam, want = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
        cam.yaw += d * (1 - Math.exp(-4 * dt));
      }
    }
  });
  // Untouchable mid-dodge.
  M.hook('knockGuard', (c) => !!(c.combat && c.combat.invuln > 0));
  // Poses: the dodge crouches and leans, the lunge reaches; locked on, hips turn to where she moves, chest on the target.
  M.afterPose((c) => {
    if (!c.combat || c.creature) return;
    const P = c.state, N = c.nodes;
    if (P.act && P.act.type === 'dodge') {
      const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI), lat = P.act.dx * Math.cos(P.yaw) - P.act.dz * Math.sin(P.yaw);
      N.pelvis.rotation.z += -lat * 0.35 * k; N.pelvis.rotation.x += 0.25 * k;
      for (const [S] of SIDES) { N['hip' + S].rotation.x -= 0.5 * k; N['knee' + S].rotation.x += 0.9 * k; }
      return;
    }
    if (P.act && P.act.type === 'lunge') { N.pelvis.rotation.x += 0.35; N.shoulderR.rotation.x -= 0.6; return; }
    if (!c.combat.target || !P.grounded) return;
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 0.5) return;
    const rel = Math.atan2(Math.sin(Math.atan2(P.vel.x, P.vel.z) - P.yaw), Math.cos(Math.atan2(P.vel.x, P.vel.z) - P.yaw));
    const turn = clamp(rel, -1.2, 1.2) * 0.5 * Math.min(1, sp / 2);
    N.pelvis.rotation.y += turn;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.y -= turn / 4;
    if (!(c.items && c.items.hand && !c.items.stow)) for (const [S] of SIDES) { N['shoulder' + S].rotation.x -= 0.35; N['elbow' + S].rotation.x -= 0.8; }   // hands up, ready
  });
  // A ring over player one's target.
  const marker = document.createElement('div');
  marker.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #ffb020;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:5';
  document.body.appendChild(marker);
  const mv = new T.Vector3();
  gb.phase('ui', () => {
    const h = gb.character.ALL.find((c) => c.player === 0), t = h && h.combat && h.combat.target;
    if (!t) { marker.style.display = 'none'; return; }
    mv.set(t.pos.x, t.pos.y + (t.h || 1) + 0.25, t.pos.z).project(gb.render.camera);
    marker.style.display = mv.z < 1 ? 'block' : 'none';
    marker.style.left = ((mv.x + 1) / 2 * innerWidth).toFixed(1) + 'px'; marker.style.top = ((1 - mv.y) / 2 * innerHeight).toFixed(1) + 'px';
  });
  return { targetsFor, pickLock,
    kit: {
      lockOn: (c, on) => { c = c || gb.hero.hero; const S = st(c); if (on === false) S.target = null; else S.target = pickLock(c); return !!S.target; },
      lockTarget: (c) => { const t = st(c || gb.hero.hero).target; return t ? t.o : null; }
    } };
});

// ===== kits/props  (src/kits/props.js)
GB.layer = 'kits';
/* PROPS: things to push, kick, stack, carry and throw (from greybox v22). Crates are boxes everyone collides with and
   can stand on; balls roll and bounce; pins and dominoes stand until something knocks them, then tip into the next.
   Any character can pick up a small crate or a ball (interact), carry it, throw it (T, controller LT, THROW) and
   kick things. Big crates are pushed by walking into them, or gripped (interact) to push and pull.

   Things: { type: 'prop', kind: 'crate' | 'bigcrate' | 'beachball' | 'bowlingball', at: [x, y, z] }
           { type: 'pins', at: [x, z] }   ten-pin triangle, pointing +x        { type: 'dominoes', from: [x, z], count, curve } */
GB.module('props', { needs: ['level', 'motion', 'character', 'hero', 'sound', 'render', 'ui', 'interact', 'input', 'rig'], uses: ['items'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, impactSound } = gb.sound, { SIDES } = gb.rig;
  const PROPS = [];
  const stripes = (function () {   // beach ball texture
    const c = document.createElement('canvas'); c.width = 256; c.height = 16;
    const g = c.getContext('2d'), cols = ['#e8553f', '#f4f1ea', '#3d95ff', '#f4f1ea', '#ffb020', '#f4f1ea'];
    cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / cols.length, 0, 256 / cols.length + 1, 16); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const PROP_KIND = {
    crate: { shape: 'box', size: [0.9, 0.9, 0.9], mass: 1, carry: true, color: 0xc7ab8a },
    bigcrate: { shape: 'box', size: [1.6, 1.6, 1.6], mass: 5, carry: false, color: 0xa88f70 },
    beachball: { shape: 'ball', r: 0.45, mass: 0.25, carry: true, bounce: 0.75, kick: 1.7, lift: 0.35, roll: 0.8 },
    bowlingball: { shape: 'ball', r: 0.2, mass: 3, carry: true, bounce: 0.15, kick: 1.2, lift: 0.02, roll: 0.2 }
  };
  function addProp(kind, x, y, z) {
    const k = PROP_KIND[kind];
    const p = { kind, k, pos: new T.Vector3(x, y, z), vel: new T.Vector3(), home: [x, y, z], grounded: false, carried: false, solid: null };
    if (k.shape === 'box') {
      p.hx = k.size[0] / 2; p.hy = k.size[1] / 2; p.hz = k.size[2] / 2;
      p.mesh = new T.Mesh(new T.BoxGeometry(...k.size), L.mat(k.color));
      p.solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, ramp: null, climb: false, prop: p };
      L.solids.push(p.solid);
    } else {
      p.r = k.r;
      p.mesh = new T.Mesh(new T.SphereGeometry(k.r, 24, 16), kind === 'beachball'
        ? new T.MeshStandardMaterial({ map: stripes, roughness: 0.5 })
        : new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.25, metalness: 0.1 }));
    }
    p.mesh.castShadow = true; p.mesh.receiveShadow = true;
    scene.add(p.mesh);
    PROPS.push(p);
    syncProp(p);
    return p;
  }
  function syncProp(p) {
    if (p.solid) {
      const s = p.solid;
      s.x0 = p.pos.x - p.hx; s.x1 = p.pos.x + p.hx; s.z0 = p.pos.z - p.hz; s.z1 = p.pos.z + p.hz; s.y0 = p.pos.y; s.y1 = p.pos.y + p.hy * 2;
    }
    p.mesh.position.set(p.pos.x, p.pos.y + (p.hy || p.r), p.pos.z);
  }
  function resetProp(p) { p.pos.set(...p.home); p.vel.set(0, 0, 0); syncProp(p); }

  // Everyone who can push props: every character on foot, plus bodies other kits register (the mount, the dog ...).
  const PUSHERS = [];
  function pushers() {
    const list = [];
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || c.riding || P.zip || P.climb || c.rd.on || c.posedBy || c.attached) continue;
      list.push({ b: P, R: M.tuneFor(c).radius, h: M.bodyH(c), mass: c.weight, c });
    }
    for (const f of PUSHERS) for (const q of f() || []) list.push(q);
    return list;
  }
  function pushProps() {
    const list = pushers();
    for (const p of PROPS) {
      if (p.carried) continue;
      for (const q of list) {
        const b = q.b, bv = b.vel, speed = Math.hypot(bv.x, bv.z);
        if (speed < 0.2) continue;
        if (p.solid) {   // crate: slides along the push, slower the heavier it is
          const s = p.solid, nx0 = clamp(b.pos.x, s.x0, s.x1), nz0 = clamp(b.pos.z, s.z0, s.z1);
          const ox = b.pos.x - nx0, oz = b.pos.z - nz0, d = Math.hypot(ox, oz);
          if (d > q.R + 0.08 || b.pos.y + 0.1 > s.y1 || b.pos.y + q.h < s.y0) continue;   // standing on it doesn't push it
          let nx = d > 1e-4 ? -ox / d : bv.x / speed, nz = d > 1e-4 ? -oz / d : bv.z / speed;
          if (Math.abs(nx) > Math.abs(nz)) { nx = Math.sign(nx); nz = 0; } else { nz = Math.sign(nz); nx = 0; }
          const into = bv.x * nx + bv.z * nz;
          if (into <= 0) continue;
          const want = into * Math.min(1, q.mass / p.k.mass) * 0.95, cur = p.vel.x * nx + p.vel.z * nz;
          if (cur < want) { p.vel.x += nx * (want - cur); p.vel.z += nz * (want - cur); }
          if (q.c) b.pushT = 0.15;   // hands on the crate
        } else {   // ball: a kick, bigger for heavier kickers and lighter balls
          const cy = p.pos.y + p.r, dx = p.pos.x - b.pos.x, dz = p.pos.z - b.pos.z, d = Math.hypot(dx, dz);
          if (d > q.R + p.r || cy - p.r > b.pos.y + q.h || cy + p.r < b.pos.y) continue;
          const nx = d > 1e-4 ? dx / d : bv.x / speed, nz = d > 1e-4 ? dz / d : bv.z / speed;
          const rel = (bv.x - p.vel.x) * nx + (bv.z - p.vel.z) * nz;
          if (rel <= 0) continue;
          const f = rel * p.k.kick * Math.min(1.5, q.mass / p.k.mass);
          p.vel.x += nx * f; p.vel.z += nz * f; p.vel.y += rel * p.k.lift * 3;
          const sp2 = Math.hypot(p.vel.x, p.vel.z);
          if (sp2 > 22) { p.vel.x *= 22 / sp2; p.vel.z *= 22 / sp2; }
          p.pos.x = b.pos.x + nx * (q.R + p.r + 0.01); p.pos.z = b.pos.z + nz * (q.R + p.r + 0.01);
          sfx('kick', clamp(rel / 6, 0.2, 1), p.pos);
        }
      }
    }
  }
  const overlapsBox = (p, o, topSlack) => p.pos.x - p.hx < o.x1 && p.pos.x + p.hx > o.x0 && p.pos.z - p.hz < o.z1 && p.pos.z + p.hz > o.z0 &&
    p.pos.y + p.hy * 2 > o.y0 + 0.02 && p.pos.y < o.y1 - topSlack;
  function stepCrate(p, dt) {
    const s = p.solid;
    const wet = L.inWater(p.pos.x, p.pos.z) && p.pos.y < L.WATER_Y - p.hy * 0.9;
    if (wet) {   // crates float
      p.vel.y = damp(p.vel.y, (L.WATER_Y - p.hy * 1.1 - p.pos.y) * 3, 3, dt);
      p.vel.x *= Math.exp(-1.5 * dt); p.vel.z *= Math.exp(-1.5 * dt);
    } else p.vel.y -= 18 * dt;
    for (const ax of ['x', 'z']) {   // slide one axis at a time and stop at whatever is in the way
      const v = p.vel[ax];
      if (Math.abs(v) < 1e-4) continue;
      p.pos[ax] += v * dt;
      for (const o of L.solids) {
        if (o === s || o.ramp || !overlapsBox(p, o, 0.12)) continue;
        if (ax === 'x') p.pos.x = v > 0 ? o.x0 - p.hx - 1e-3 : o.x1 + p.hx + 1e-3;
        else p.pos.z = v > 0 ? o.z0 - p.hz - 1e-3 : o.z1 + p.hz + 1e-3;
        if (o.prop) o.prop.vel[ax] += v * 0.7 * Math.min(1, p.k.mass / o.prop.k.mass);   // shove the next crate along
        if (Math.abs(v) > 3) impactSound(p.pos, Math.abs(v), p.k.mass * 15, 'wood');
        p.vel[ax] *= -0.1;
        break;
      }
    }
    const lim = Math.max(p.hx, p.hz);
    p.pos.x = L.inRoomX(p.pos.x, lim); p.pos.z = L.inRoomZ(p.pos.z, lim);
    p.pos.y += p.vel.y * dt;
    let g = L.inWater(p.pos.x, p.pos.z) || L.inPit(p.pos.x, p.pos.z) ? -100 : 0;
    const reach = Math.max(0.15, -p.vel.y * dt + 0.05);
    for (const o of L.solids) {
      if (o === s || p.pos.x - p.hx >= o.x1 || p.pos.x + p.hx <= o.x0 || p.pos.z - p.hz >= o.z1 || p.pos.z + p.hz <= o.z0) continue;
      const top = o.ramp ? L.topAt(o, clamp(p.pos.x, o.x0, o.x1), clamp(p.pos.z, o.z0, o.z1)) : o.y1;
      if (top <= p.pos.y + reach && top > g) g = top;
      if (p.vel.y > 0 && o.y0 >= p.pos.y + p.hy * 2 - 0.1 && o.y0 < p.pos.y + p.hy * 2 + 0.05) { p.vel.y = 0; p.pos.y = o.y0 - p.hy * 2; }
    }
    if (p.pos.y <= g) {
      if (p.vel.y < -4) impactSound(p.pos, -p.vel.y, p.k.mass * 15, 'wood');
      p.pos.y = g; p.vel.y = 0; p.grounded = true;
    } else p.grounded = false;
    if (p.grounded) { p.vel.x *= Math.exp(-6 * dt); p.vel.z *= Math.exp(-6 * dt); }
  }
  const rollAxis = new T.Vector3();
  function stepBall(p, dt) {
    const wet = L.inWater(p.pos.x, p.pos.z) && p.pos.y < L.WATER_Y - p.r;
    if (wet) {
      p.vel.y = damp(p.vel.y, (L.WATER_Y - p.r * 1.2 - p.pos.y) * 4, 4, dt);
      p.vel.x *= Math.exp(-1.2 * dt); p.vel.z *= Math.exp(-1.2 * dt);
    } else p.vel.y -= 18 * dt;
    const px = p.pos.x, pz = p.pos.z;
    p.pos.addScaledVector(p.vel, dt);
    const bx = p.pos.x, bz = p.pos.z;
    M.collideWalls(p, p.r, p.r * 2, 0.05);
    if (p.pos.x !== bx) { p.vel.x *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.x) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    if (p.pos.z !== bz) { p.vel.z *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.z) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    const lim = p.r;
    if (p.pos.x !== L.inRoomX(p.pos.x, lim)) { p.pos.x = L.inRoomX(p.pos.x, lim); p.vel.x *= -p.k.bounce; }
    if (p.pos.z !== L.inRoomZ(p.pos.z, lim)) { p.pos.z = L.inRoomZ(p.pos.z, lim); p.vel.z *= -p.k.bounce; }
    if (p.vel.y > 0) for (const s of L.solids) {   // a ceiling stops it
      if (Math.hypot(p.pos.x - clamp(p.pos.x, s.x0, s.x1), p.pos.z - clamp(p.pos.z, s.z0, s.z1)) >= p.r * 0.9) continue;
      if (s.y0 > p.pos.y + 0.5 * p.r && s.y0 < p.pos.y + p.r * 2) { p.pos.y = s.y0 - p.r * 2; p.vel.y = 0; }
    }
    const g = M.groundBelow(p, p.r * 0.5, Math.max(0.05, -p.vel.y * dt + 0.05));
    if (p.pos.y < g) {
      p.pos.y = g;
      if (p.vel.y < -1.5) { impactSound(p.pos, -p.vel.y, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); p.vel.y *= -p.k.bounce; }
      else p.vel.y = 0;
    }
    p.grounded = p.pos.y - g < 0.03;
    if (p.grounded) { p.vel.x *= Math.exp(-p.k.roll * dt); p.vel.z *= Math.exp(-p.k.roll * dt); }
    const moved = Math.hypot(p.pos.x - px, p.pos.z - pz);   // roll the mesh to match
    if (moved > 1e-5) { rollAxis.set(p.pos.z - pz, 0, -(p.pos.x - px)).normalize(); p.mesh.rotateOnWorldAxis(rollAxis, moved / p.r); }
  }
  function updateProps(dt) {
    pushProps();
    for (const p of PROPS) {
      if (p.carried) continue;
      if (p.solid) stepCrate(p, dt); else stepBall(p, dt);
      if (p.pos.y < -20) resetProp(p);
      syncProp(p);
    }
  }

  // Carrying: one thing at a time, held out in front.
  function holdPos(c, p) {
    const P = c.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), reach = M.tuneFor(c).radius + 0.12 + (p.hz || p.r);
    p.pos.set(P.pos.x + fx * reach, P.visY + 1.05 * c.K - (p.hy || p.r), P.pos.z + fz * reach);
  }
  function pickUp(c, p) {
    const P = c.state;
    if (P.carry) drop(c, false);
    P.carry = p; p.carried = c; p.vel.set(0, 0, 0);
    if (p.solid) L.solids.splice(L.solids.indexOf(p.solid), 1);
    sfx('grab', 1, P.pos);
  }
  function drop(c, throwIt) {
    const P = c.state, p = P.carry;
    if (!p) return;
    P.carry = null; p.carried = false;
    holdPos(c, p);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    if (throwIt) {
      if (p.kind === 'bowlingball') { p.pos.y = P.pos.y + 0.05; p.vel.set(fx * 9, 0, fz * 9); }   // bowl it along the ground
      else p.vel.set(fx * 8 + P.vel.x * 0.5, 4.5, fz * 8 + P.vel.z * 0.5);
      sfx('throw', 1, P.pos);
      if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
      gb.emit('thrown', c, p);   // a dog may fetch it
    } else p.vel.set(P.vel.x, 0, P.vel.z);
    if (p.solid) L.solids.push(p.solid);
    syncProp(p);
  }

  const TOPPLE = [];
  function addToppler(set, x, z, h, w, d, yaw, color) {
    const pivot = new T.Group();
    pivot.position.set(x, 0, z);
    const geo = set !== 'dominoes' ? new T.CylinderGeometry(w * 0.3, w * 0.5, h, 12) : new T.BoxGeometry(d, h, w);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }));
    m.position.y = h / 2; m.rotation.y = yaw; m.castShadow = true;
    pivot.add(m); scene.add(pivot);
    const tp = { set, pivot, base: new T.Vector3(x, 0, z), h, w, state: 'up', ang: 0, angV: 0, dx: 0, dz: 0 };
    TOPPLE.push(tp);
    return tp;
  }
  let clackT = 0;
  function toppleStart(tp, dx, dz, speed) {
    if (tp.state !== 'up') return;
    const l = Math.hypot(dx, dz) || 1;
    tp.dx = dx / l; tp.dz = dz / l; tp.state = 'falling'; tp.angV = clamp(speed * 0.8, 1, 6);
    if (clackT <= 0) { sfx('clack', clamp(speed / 5, 0.3, 1)); clackT = 0.05; }
  }
  const tAxis = new T.Vector3();
  const TSET = { pins: { t: 0, said: false }, dominoes: { t: 0, said: false } };
  // Everything moving that can knock a pin or a domino: characters, props, and what other kits register.
  const HITTERS = [];
  function hitters() {
    const H = [];
    const add = (pos, vel, r, h) => H.push({ pos, vel, r, h });
    for (const c of gb.character.ALL) if (!c.off && c.state && !c.riding && !c.posedBy) add(c.state.pos, c.state.vel, M.tuneFor(c).radius, 1.6 * c.K);
    for (const p of PROPS) if (!p.carried) add(p.pos, p.vel, p.r || Math.max(p.hx, p.hz), (p.hy || p.r) * 2);
    for (const f of HITTERS) for (const h of f() || []) H.push(h);
    return H;
  }
  function updateTopplers(dt) {
    clackT -= dt;
    const H = hitters();
    for (const tp of TOPPLE) {
      if (tp.state === 'up') {
        for (const h of H) {
          const sp = Math.hypot(h.vel.x, h.vel.z);
          if (sp < 0.7 || h.pos.y > tp.h || h.pos.y + h.h < 0) continue;
          if (Math.hypot(tp.base.x - h.pos.x, tp.base.z - h.pos.z) > h.r + tp.w * 0.5 + 0.05) continue;
          let dx = h.vel.x, dz = h.vel.z;
          if (tp.nb) {   // a domino falls toward whichever neighbour the hit points at, so the run follows its curve
            let best = 0.3;
            for (const o of tp.nb) {
              const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z, l = Math.hypot(vx, vz), dot = (vx * h.vel.x + vz * h.vel.z) / (l * sp);
              if (dot > best) { best = dot; dx = vx; dz = vz; }
            }
          }
          toppleStart(tp, dx, dz, sp);
          break;
        }
      } else if (tp.state === 'falling') {
        tp.angV += 1.5 * 18 / tp.h * Math.sin(tp.ang + 0.05) * dt;   // a falling rod speeds up as it tips
        tp.ang = Math.min(Math.PI / 2, tp.ang + tp.angV * dt);
        tAxis.set(tp.dz, 0, -tp.dx);
        tp.pivot.quaternion.setFromAxisAngle(tAxis, tp.ang);
        // Anything standing inside the arc its top has swept through gets knocked on.
        const reach = tp.h * Math.sin(tp.ang);
        for (const o of TOPPLE) {
          if (o === tp || o.state !== 'up') continue;
          const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z;
          const along = vx * tp.dx + vz * tp.dz, lateral = Math.abs(vx * tp.dz - vz * tp.dx);
          if (along <= 0 || along > reach || tp.h * Math.cos(Math.asin(clamp(along / tp.h, 0, 1))) > o.h) continue;
          if (lateral > (o.set === 'dominoes' ? 0.3 : 0.16)) continue;
          if (o.set === 'dominoes') toppleStart(o, o.base.x - tp.base.x, o.base.z - tp.base.z, tp.angV * 0.7 + 1);
          else toppleStart(o, tp.dx + (Math.random() - 0.5) * 0.6, tp.dz + (Math.random() - 0.5) * 0.6, tp.angV * 0.6 + 1);
        }
        if (tp.ang >= Math.PI / 2) tp.state = 'down';
      }
    }
    // Count the pins after a bowl, then set everything back up.
    for (const set of ['pins', 'dominoes']) {
      const group = TOPPLE.filter((q) => q.set === set), st = TSET[set];
      const down = group.filter((q) => q.state !== 'up').length;
      if (!down) { st.t = 0; st.said = false; continue; }
      st.t += dt;
      if (set === 'pins' && st.t > 5 && !st.said) { st.said = true; gb.ui.toast(down === group.length ? 'Strike!' : down + (down === 1 ? ' pin' : ' pins')); if (down === group.length) sfx('all'); }
      const allDown = down === group.length && group.every((q) => q.state === 'down');
      if ((set === 'pins' && st.t > 8) || (set === 'dominoes' && ((allDown && st.t > 4) || st.t > 30))) {
        for (const q of group) { q.state = 'up'; q.ang = q.angV = 0; q.pivot.quaternion.identity(); }
        if (set === 'pins') for (const b of PROPS) if (b.kind === 'bowlingball' && !b.carried) resetProp(b);
        st.t = 0; st.said = false;
      }
    }
  }

  // ---- joining the body: carrying, kicking, things flying at people, things worth a look
  M.hook('handsBusy', (c) => { if (c.state.carry) drop(c, false); });
  M.hook('kick', (c, cx, cz, fx, fz) => {
    let hit = false;
    const P = c.state;
    for (const p of PROPS) {
      if (p.carried) continue;
      const size = p.r || Math.max(p.hx, p.hz), top = p.pos.y + (p.hy || p.r) * 2;
      if (Math.hypot(p.pos.x - cx, p.pos.z - cz) > size + 0.5 || p.pos.y > P.pos.y + 1 || top < P.pos.y) continue;
      if (p.solid) { const v = 5.5 / p.k.mass; p.vel.x += fx * v; p.vel.z += fz * v; }
      else if (p.kind === 'beachball') p.vel.set(fx * 13, 5, fz * 13);
      else { p.vel.x += fx * 6; p.vel.z += fz * 6; }
      hit = true;
    }
    for (const tp of TOPPLE) if (tp.state === 'up' && Math.hypot(tp.base.x - cx, tp.base.z - cz) < 0.7) { toppleStart(tp, fx, fz, 4); hit = true; }
    return hit;
  });
  M.hook('hazard', (c) => {   // a crate or ball coming at her fast enough knocks her over
    const P = c.state;
    for (const pr of PROPS) {
      if (pr.carried) continue;
      const rvx = pr.vel.x - P.vel.x, rvz = pr.vel.z - P.vel.z, rel = Math.hypot(rvx, rvz), size = pr.r || Math.max(pr.hx, pr.hz);
      if (rel < 6 || Math.hypot(pr.pos.x - P.pos.x, pr.pos.z - P.pos.z) > size + M.tuneFor(c).radius + 0.1) continue;
      if (pr.pos.y > P.pos.y + 1.7 || pr.pos.y + (pr.hy || pr.r) * 2 < P.pos.y) continue;
      if ((P.pos.x - pr.pos.x) * rvx + (P.pos.z - pr.pos.z) * rvz <= 0) continue;
      return { vx: rvx, vz: rvz, heavy: rel > 9 };
    }
    return null;
  });
  M.hook('threat', (c, px, py, pz, closing) => {
    for (const p of PROPS) {
      if (p.carried || Math.hypot(p.vel.x, p.vel.z) < 6 || Math.abs(p.pos.y - py) > 2) continue;
      const t = closing(p.pos.x, p.pos.z, p.vel.x, p.vel.z, 0.45); if (t) return t;
    }
    return null;
  });
  M.lookAt((c, consider) => { for (const pr of PROPS) if (!pr.carried && Math.hypot(pr.vel.x, pr.vel.z) > 1) consider(pr.pos.x, pr.pos.y + 0.3, pr.pos.z, 10); });
  // Hands off it when she needs them (swimming, climbing, a zipline ...).
  gb.phase('move', () => {
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (P && P.carry && (P.swim || P.climb || P.zip || P.mantle || P.hang || P.pole || P.bar || c.attached || c.rd.on)) drop(c, false);
    }
  });
  gb.phase('physics', (dt) => { updateProps(dt); updateTopplers(dt); });
  gb.phase('pose', () => { for (const c of gb.character.ALL) if (c.state && c.state.carry) { holdPos(c, c.state.carry); syncProp(c.state.carry); } });

  // ---- interact: pick up, put down; throw
  const nearestFor = (c, maxD) => {
    const P = c.state; let best = null, bd = maxD;
    for (const p of PROPS) {
      if (!p.k.carry || p.carried) continue;
      const d = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z) - (p.r || p.hx);
      if (d < bd && Math.abs(p.pos.y - P.pos.y) < 1.4) { bd = d; best = p; }
    }
    return best;
  };
  const NAME = { crate: 'crate', bigcrate: 'big crate', beachball: 'beach ball', bowlingball: 'bowling ball' };
  gb.interact.add({ name: 'put down', priority: 5, facing: false, radius: 99, pos: (c) => c.state.carry ? c.state.pos : null,
    prompt: (c) => 'Put down the ' + NAME[c.state.carry.kind], use: (c) => drop(c, false) });
  gb.interact.add({ name: 'pick up', radius: 99, facing: false, pos: (c) => { const p = !c.state.carry && c.state.grounded && nearestFor(c, 1.4); return p ? p.pos : null; },
    reachAt: (c) => { const p = nearestFor(c, 1.4); return p ? { x: p.pos.x, y: p.pos.y + (p.hy || p.r) * 2, z: p.pos.z } : null; }, reachY: 0,
    prompt: (c) => 'Pick up the ' + NAME[nearestFor(c, 1.4).kind], use: (c) => { const p = nearestFor(c, 1.4); if (p) pickUp(c, p); } });
  gb.input.action('throw', { keys: ['KeyT'], pad: 6, hint: 'throw', when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.state.carry); }, touch: { label: 'THROW', slot: 'extra2' } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) if (c.state && c.state.carry && c.intent.pressed('throw')) drop(c, true);
    const h = gb.character.ALL.find((q) => q.player === 0);
    gb.input.showTouch('throw', !!(h && h.state.carry));
  });

  // ---- gripping a big crate: both hands on it, push it away or pull it back (interact to let go)
  const faceOf = (c, p) => {   // the crate's face she is at: its outward normal
    const P = c.state, s = p.solid, ox = P.pos.x - clamp(P.pos.x, s.x0, s.x1), oz = P.pos.z - clamp(P.pos.z, s.z0, s.z1);
    return Math.abs(ox) >= Math.abs(oz) ? { nx: Math.sign(ox) || 1, nz: 0 } : { nx: 0, nz: Math.sign(oz) || 1 };
  };
  const nearBig = (c) => {
    const P = c.state, R = M.tuneFor(c).radius;
    for (const p of PROPS) {
      if (p.k.carry || !p.solid || p.carried || p.gripped) continue;
      const s = p.solid, d = Math.hypot(P.pos.x - clamp(P.pos.x, s.x0, s.x1), P.pos.z - clamp(P.pos.z, s.z0, s.z1));
      if (d < R + 0.45 && Math.abs(s.y0 - P.pos.y) < 0.4) return p;
    }
    return null;
  };
  const GRIP = {
    name: 'grip',
    update(c, dt) {
      const P = c.state, g = c.grip, p = g.p, I = c.intent, w = gb.character.wish(c), R = M.tuneFor(c).radius;
      g.t += dt;
      // Only along the face's normal: forward pushes, back pulls. Heavier crates go slower.
      const along = -(w.wx * g.nx + w.wz * g.nz), speed = 1.7 / Math.pow(p.k.mass, 0.25);
      g.v = damp(g.v, Math.abs(along) > 0.25 ? Math.sign(along) * speed * Math.min(1, Math.abs(along) * 1.5) : 0, 8, dt);
      p.vel.x = -g.nx * g.v; p.vel.z = -g.nz * g.v;
      const s = p.solid;
      const fx = g.nx > 0 ? s.x1 : g.nx < 0 ? s.x0 : clamp(P.pos.x, s.x0 + 0.3, s.x1 - 0.3), fz = g.nz > 0 ? s.z1 : g.nz < 0 ? s.z0 : clamp(P.pos.z, s.z0 + 0.3, s.z1 - 0.3);
      P.pos.x = fx + g.nx * (R + 0.08); P.pos.z = fz + g.nz * (R + 0.08);
      const ox = P.pos.x, oz = P.pos.z;
      M.collideWalls(P, R, M.bodyH(c), M.tuneFor(c).step);
      if (Math.hypot(P.pos.x - ox, P.pos.z - oz) > 0.02 && g.v < 0) { p.vel.set(0, 0, 0); g.v = 0; }   // backed into something: can't pull further
      P.vel.set(-g.nx * g.v, 0, -g.nz * g.v); P.yaw = Math.atan2(-g.nx, -g.nz); P.grounded = true; P.visY = damp(P.visY, P.pos.y, 18, dt);
      g.phase += Math.abs(g.v) * dt * 5;
      if (Math.abs(g.v) > 0.3 && Math.floor(g.phase / Math.PI) !== g.step) { g.step = Math.floor(g.phase / Math.PI); gb.sound.footstep(P.pos, c.weight, 0.3); if (g.step % 2) gb.sound.scrapeSound(p.pos, 0.35); }
      if ((g.t > 0.3 && (I.jump || I.pressed('interact'))) || !p.grounded || Math.abs(s.y0 - P.pos.y) > 0.4) { letGoGrip(c); return false; }
      return true;
    },
    pose(c, dt, t) {
      const g = c.grip, P = c.state, Nd = c.nodes, rig = c.rig;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(0, P.yaw, 0);
      const push = clamp(g.v / 1.2, -1, 1), lean = push > 0 ? 0.35 * push : 0.25 * push, sw = Math.sin(g.phase), k = Math.min(1, Math.abs(g.v) / 0.8);
      Nd.pelvis.position.y = 0.97 - 0.05 * Math.abs(push);
      Nd.pelvis.rotation.x = 0.25 + lean;
      for (let i = 1; i <= 4; i++) Nd['spine' + i].rotation.x = 0.04 + lean * 0.15;
      Nd.neck.rotation.x = -0.25 - lean * 0.3; Nd.head.rotation.x = -0.1;
      for (const [S, s] of SIDES) {
        const ph = s > 0 ? sw : -sw;
        Nd['hip' + S].rotation.x = -0.35 - lean * 0.6 + 0.45 * ph * k;
        Nd['knee' + S].rotation.x = 0.45 + 0.35 * Math.max(0, -ph) * k;
        Nd['ankle' + S].rotation.x = -0.1;
      }
      rig.updateMatrixWorld(true);
      const s0 = g.p.solid, y = Math.min(s0.y1 - 0.15, P.visY + 1.15 * c.K), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      const fx = P.pos.x - g.nx * (M.tuneFor(c).radius + 0.06), fz = P.pos.z - g.nz * (M.tuneFor(c).radius + 0.06);
      for (const [S, s] of SIDES) {
        M.reachHand(c, S, new T.Vector3(fx + rx * s * 0.22, y, fz + rz * s * 0.22), 1);
        M.curlFingers(c, S, s, 0.15);
      }
      return true;
    }
  };
  function letGoGrip(c) { const g = c.grip; if (!g) return; g.p.gripped = null; g.p.vel.set(0, 0, 0); M.release(c); c.grip = null; }
  gb.interact.add({ name: 'grip', radius: 99, facing: false, pos: (c) => !c.attached && !c.state.carry && c.state.grounded && nearBig(c) ? c.state.pos : null,
    reachAt: (c) => { const p = nearBig(c); if (!p) return null; const s = p.solid, P = c.state; return { x: clamp(P.pos.x, s.x0, s.x1), y: s.y0 + 1.1 * c.K, z: clamp(P.pos.z, s.z0, s.z1) }; }, reachY: 0,
    prompt: 'Grip the big crate (push / pull)', use: (c) => {
      const p = nearBig(c); if (!p) return;
      const f = faceOf(c, p);
      c.grip = { p, nx: f.nx, nz: f.nz, v: 0, t: 0, phase: 0, step: 0 }; p.gripped = c;
      M.hold(c, GRIP); gb.sound.sfx('grab', 0.6, c.state.pos);
    } });
  M.hook('reset', (c) => { if (c.grip) letGoGrip(c); });

  // Items hit props (a push by force over mass) and knock pins over.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const p of PROPS) if (!p.carried) out.push({ kind: 'prop', o: p, pos: p.pos, r: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2, material: p.kind === 'bowlingball' ? 'heavy' : p.r ? 'ball' : 'wood',
      hit: (dir, force) => { const v = force / Math.max(0.3, p.k.mass); p.vel.x += dir.x * v; p.vel.z += dir.z * v; p.vel.y += Math.min(4, v * 0.35); p.grounded = false; } });
    for (const tp of TOPPLE) if (tp.state === 'up') out.push({ kind: 'topple', o: tp, pos: tp.base, r: 0.2, h: tp.h, hit: (dir, force) => toppleStart(tp, dir.x, dir.z, Math.min(6, force * 0.6)) });
    return out;
  });

  // ---- things
  const KINDS = Object.keys(PROP_KIND);
  gb.thing('prop', { label: 'Prop', fields: { kind: KINDS }, place: (s) => addProp(s.kind || 'crate', ...(s.at || [0, 0, 0])),
    remove: (p) => { PROPS.splice(PROPS.indexOf(p), 1); if (p.solid && L.solids.indexOf(p.solid) >= 0) L.solids.splice(L.solids.indexOf(p.solid), 1); gb.render.dispose(p.mesh); } });
  gb.thing('pins', { label: 'Bowling pins', place: (s) => {
    const [x, z] = s.at || [0, 0], made = [];
    for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) made.push(addToppler('pins', x + row * 0.3, z + (k - row / 2) * 0.3, 0.45, 0.12, 0, 0, 0xf4f1ea));
    return made;
  }, remove: (made) => { for (const tp of made) { TOPPLE.splice(TOPPLE.indexOf(tp), 1); gb.render.dispose(tp.pivot); } } });
  gb.thing('dominoes', { label: 'Domino run', place: (s) => {
    const [x0, z0] = s.from || [0, 0], n = s.count || 24, curve = s.curve === undefined ? 1.2 : s.curve, made = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 0.55, z = z0 + curve * Math.sin(i * 0.35), tz = curve * 0.35 * Math.cos(i * 0.35);
      made.push(addToppler('dominoes', x, z, 1.0, 0.12, 0.5, Math.atan2(0.55, tz * 0.55), i % 2 ? 0x2b3138 : 0xf4f1ea));
    }
    made.forEach((q, i) => { q.nb = [made[i - 1], made[i + 1]].filter(Boolean); });
    return made;
  }, remove: (made) => { for (const tp of made) { TOPPLE.splice(TOPPLE.indexOf(tp), 1); gb.render.dispose(tp.pivot); } } });

  return { PROPS, PROP_KIND, TOPPLE, addProp, resetProp, syncProp, pickUp, drop, holdPos, toppleStart, stepCrate,
    pusher: (fn) => PUSHERS.push(fn), hitter: (fn) => HITTERS.push(fn),
    kit: { addProp: (kind, x, y, z) => addProp(kind, x, y, z), props: () => PROPS.slice(), pickUp: (p, c) => pickUp(c || gb.hero.hero, p), drop: (throwIt, c) => drop(c || gb.hero.hero, throwIt) } };
});

// ===== kits/levelkit  (src/kits/levelkit.js)
GB.layer = 'kits';
/* LEVEL KIT: doors, keys, switches, lifts, breakables, rivers and boats (from greybox v22), for every character.

   Things (game file or kit.place):
     { type: 'door', at: [x, z], y0, w, h, alongX, style: 'slide' | 'gate', lock: 'red' | 'switch:<id>', auto, id }
         opens when someone comes near, unless locked: a key's name (anyone carrying that key unlocks it), or a switch
     { type: 'key', name: 'red', at: [x, y, z] }                    walk over it to pick it up
     { type: 'switch', at: [x, y, z], yaw, id, toggle, on }         a lever: E (interact) or a kick pulls it
     { type: 'lift', at: [x, z], size: [w, d], from: y0, to: y1, switch: '<id>', speed }   rises while its switch is on (or by itself)
     { type: 'breakable', at: [x, y, z], size: [w, h, d], material: 'wood' | 'glass' | 'concrete', strength, id }
         breaks from kicks, hard landings, sprinting into glass, thrown props
     { type: 'river', area: [x0, z0, x1, z1], depth, current: [vx, vz] }   water whose current pushes swimmers and boats
     { type: 'boat', at: [x, z], size: [w, d] }                     a raft that floats and drifts with the current
   Events (kit.on): 'unlock' (doorId, character), 'switch' (id, on, character), 'break' (id, material), 'key' (name, character) */
GB.module('levelkit', { needs: ['level', 'motion', 'character', 'sound', 'render', 'ui', 'interact', 'camera'], uses: ['props', 'items'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, impactSound } = gb.sound;
  const LK = { doors: [], keys: [], switches: [], lifts: [], breaks: [], debris: [], boats: [], rivers: [], noteT: 0 };
  const LOCK_MAT = { locked: new T.MeshStandardMaterial({ color: 0xe24b3b, emissive: 0x4a0f0a }), open: new T.MeshStandardMaterial({ color: 0x3ccf6a, emissive: 0x0a3a18 }) };
  const KEY_COLORS = { red: 0xe24b3b, blue: 0x3d95ff, green: 0x3ccf6a, gold: 0xffb020, yellow: 0xffd166, purple: 0xb36bff };
  const hasKey = (c, name) => !!(c.keys && c.keys.has(name));
  const toastFor = (c, text) => { if (c.player >= 0) gb.ui.toast(text); };

  // ---- keys: a small key that turns in the air; walking over it picks it up
  function key(name, x, y, z) {
    const g = new T.Group(), col = KEY_COLORS[name] || 0xffb020, mat = new T.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.6, emissive: col, emissiveIntensity: 0.15 });
    const ring = new T.Mesh(new T.TorusGeometry(0.07, 0.022, 8, 16), mat), shaft = new T.Mesh(new T.BoxGeometry(0.03, 0.22, 0.03), mat), bit = new T.Mesh(new T.BoxGeometry(0.07, 0.03, 0.03), mat);
    ring.position.y = 0.16; shaft.position.y = 0.01; bit.position.set(0.04, -0.07, 0); g.add(ring, shaft, bit);
    g.position.set(x, (y || 0) + 0.7, z); scene.add(g);
    const K = { name, g, x, y: y || 0, z, taken: null };
    LK.keys.push(K);
    return K;
  }
  function takeKey(c, K) {
    K.taken = c; K.g.visible = false;
    (c.keys = c.keys || new Set()).add(K.name);
    sfx('ring', 0.7, c.state.pos); toastFor(c, 'Got the ' + K.name + ' key');
    gb.emit('key', K.name, c); keyLine();
  }
  const keyLine = () => { const h = gb.character.ALL.find((c) => c.player === 0); gb.ui.status(h && h.keys && h.keys.size ? 'Keys: ' + [...h.keys].join(', ') : ''); };

  // ---- doors and gates
  function door(x, z, opts) {
    opts = opts || {};
    const w = opts.w || 1.2, h = opts.h || 2.2, y0 = opts.y0 || 0, alongX = opts.alongX !== false, style = opts.style || 'slide';
    const made = L.box(x, y0, z, alongX ? w : 0.15, h, alongX ? 0.15 : w, opts.color || (style === 'gate' ? 0x7b8189 : L.colors.WARM));
    const lamp = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), opts.lock ? LOCK_MAT.locked : LOCK_MAT.open);
    lamp.position.set(0, h * 0.05, alongX ? 0.1 : 0); made.mesh.add(lamp);
    const d = Object.assign({ x, z, y0, w, h, alongX, style, lock: opts.lock || null, unlocked: !opts.lock, auto: opts.auto !== false, open: 0, lamp, id: opts.id || 'door' + LK.doors.length }, made);
    d.base = Object.assign({}, made.solid);
    LK.doors.push(d);
    return d;
  }
  function doorWantsOpen(d) {
    if (d.lock && d.lock.startsWith('switch:')) return !!(LK.switches.find((s) => s.id === d.lock.slice(7)) || {}).on;
    let near = false;
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || Math.hypot(P.pos.x - d.x, P.pos.z - d.z) > 2.3 || Math.abs(P.pos.y - d.y0) > 2) continue;
      if (!d.unlocked) {
        if (hasKey(c, d.lock)) { d.unlocked = true; d.lamp.material = LOCK_MAT.open; toastFor(c, 'Unlocked'); sfx('click', 1, d.mesh.position); gb.emit('unlock', d.id, c); }
        else if (c.player >= 0 && LK.noteT <= 0) { gb.ui.toast('Locked' + (d.lock ? ': needs the ' + d.lock + ' key' : '')); sfx('clack', 0.8, d.mesh.position); LK.noteT = 3; }
      }
      near = true;
    }
    return d.unlocked && (!d.auto || near);
  }
  function updateDoor(d, dt) {
    const want = doorWantsOpen(d) ? 1 : 0, was = d.open;
    d.open = damp(d.open, want, 5, dt);
    if (Math.abs(d.open - was) < 1e-4) return;
    const s = d.solid, b = d.base, k = d.open;
    if (d.style === 'gate') { s.y0 = b.y0 + k * d.h; s.y1 = b.y1 + k * d.h; d.mesh.position.y = d.y0 + d.h / 2 + k * d.h; }   // bars rise
    else {   // a slide door moves along its own line
      const off = k * (d.w - 0.1);
      if (d.alongX) { s.x0 = b.x0 + off; s.x1 = b.x1 + off; d.mesh.position.x = d.x + off; } else { s.z0 = b.z0 + off; s.z1 = b.z1 + off; d.mesh.position.z = d.z + off; }
    }
    if ((was < 0.05 && want) || (was > 0.95 && !want)) sfx(d.style === 'gate' ? 'creak' : 'whoosh', 0.6, d.mesh.position);
  }

  // ---- switches: a lever on a post
  function lever(x, y, z, opts) {
    opts = opts || {};
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = opts.yaw || 0;
    const base = new T.Mesh(new T.BoxGeometry(0.3, 0.9, 0.2), new T.MeshStandardMaterial({ color: 0x7b8189 })); base.position.y = 0.45;
    const pivot = new T.Group(); pivot.position.set(0, 0.9, 0.12);
    const arm = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.45, 8), new T.MeshStandardMaterial({ color: 0xdfe3e6 })); arm.position.y = 0.22;
    const knob = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ color: 0x2ec4b6 })); knob.position.y = 0.46;
    pivot.add(arm, knob); g.add(base, pivot); scene.add(g);
    for (const m of [base, arm, knob]) m.castShadow = true;
    const s = { id: opts.id || 'switch' + LK.switches.length, x, y, z, on: !!opts.on, toggle: opts.toggle !== false, onChange: opts.onChange, g, pivot, ang: 0, t: 0, pos: new T.Vector3(x, y, z) };
    LK.switches.push(s);
    return s;
  }
  function flip(s, on, c) {
    s.on = on === undefined ? !s.on : on; s.t = 0;
    sfx('clack', 1, s.pos); sfx('click', 0.6, s.pos);
    if (!c || c.player >= 0) gb.ui.toast(s.on ? 'On' : 'Off');
    if (s.onChange) s.onChange(s.on, gb.kit);
    gb.emit('switch', s.id, s.on, c || null);
  }
  const nearSwitch = (c, r) => {
    const P = c.state; let best = null, bd = r;
    for (const s of LK.switches) { const d = Math.hypot(s.x - P.pos.x, s.z - P.pos.z); if (d < bd && Math.abs(s.y - P.pos.y) < 1.5) { bd = d; best = s; } }
    return best;
  };
  gb.interact.add({ name: 'lever', radius: 99, priority: 2, pos: (c) => { const s = nearSwitch(c, 1.6); return s ? s.pos : null; },
    reachAt: (c) => { const s = nearSwitch(c, 1.6); if (!s) return null; s.pivot.children[1].getWorldPosition(tmpV); return { x: tmpV.x, y: tmpV.y, z: tmpV.z }; }, reachY: 0,
    prompt: (c) => nearSwitch(c, 1.6).on ? 'Pull the lever back' : 'Pull the lever', use: (c) => { const s = nearSwitch(c, 1.6); if (s) flip(s, undefined, c); } });
  const tmpV = new T.Vector3();

  // ---- lifts: a platform that rises while its switch is on (or rides up and down by itself without one)
  function lift(x, z, w, d, y0, y1, opts) {
    opts = opts || {};
    const Lf = { y: y0, y0, y1, speed: opts.speed || 2, sw: opts.switch || null, last: null };
    Lf.mover = L.mover(w, 0.3, d, opts.color || L.colors.WARM, (t) => {
      const dt = Lf.last === null ? 0 : Math.min(0.05, t - Lf.last); Lf.last = t;
      const up = Lf.sw ? !!(LK.switches.find((s) => s.id === Lf.sw) || {}).on : (t % 12) < 6;
      Lf.y += clamp((up ? y1 : y0) - Lf.y, -Lf.speed * dt, Lf.speed * dt);
      return [x, Lf.y, z];
    });
    LK.lifts.push(Lf);
    return Lf;
  }

  // ---- breakables
  const BREAK_MAT = { wood: { color: 0xb8925f, strength: 7 }, glass: { color: 0x9fd3e6, strength: 2.5 }, concrete: { color: 0x9aa0a7, strength: 14 } };
  function breakable(x, y, z, w, h, d, opts) {
    opts = opts || {};
    const mat = opts.material || 'wood', BM = BREAK_MAT[mat] || BREAK_MAT.wood;
    const made = L.box(x, y, z, w, h, d, BM.color);
    if (mat === 'glass') { made.mesh.material = made.mesh.material.clone(); made.mesh.material.transparent = true; made.mesh.material.opacity = 0.45; }
    made.solid.surface = mat === 'glass' ? 'concrete' : mat; made.solid.breakable = true;
    const B = Object.assign({ x, y, z, w, h, d, mat, strength: opts.strength || BM.strength, damage: 0, broken: false, pos: new T.Vector3(x, y, z), id: opts.id || 'break' + LK.breaks.length }, made);
    made.solid.breakRef = B;
    LK.breaks.push(B);
    return B;
  }
  function damage(B, force, from) {
    if (B.broken) return false;
    B.damage += force;
    if (B.damage < B.strength) { impactSound(B.pos, force * 1.5, 30, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy'); gb.camera.shake(0.05); return false; }
    B.broken = true;
    const i = L.solids.indexOf(B.solid); if (i >= 0) L.solids.splice(i, 1);
    const j = L.levelMeshes.indexOf(B.mesh); if (j >= 0) L.levelMeshes.splice(j, 1);
    B.mesh.visible = false; B.mesh.removeFromParent();
    const n = Math.min(26, 6 + Math.round(B.w * B.h * B.d * 10)), src = from || B.pos, BM = BREAK_MAT[B.mat];
    const geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshStandardMaterial({ color: BM.color, transparent: B.mat === 'glass', opacity: B.mat === 'glass' ? 0.6 : 1 });
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(geo, mat), sc = (B.mat === 'glass' ? 0.06 : 0.12) * (0.5 + Math.random());
      m.scale.set(sc, sc * (0.5 + Math.random()), sc); m.castShadow = true;
      const p = new T.Vector3(B.x + (Math.random() - 0.5) * B.w, B.y + Math.random() * B.h, B.z + (Math.random() - 0.5) * B.d);
      const out = p.clone().sub(src).setY(0).normalize();
      m.position.copy(p); scene.add(m);
      LK.debris.push({ m, vel: new T.Vector3(out.x * (2 + Math.random() * 3), 2 + Math.random() * 3, out.z * (2 + Math.random() * 3)), spin: new T.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8), t: 0 });
    }
    sfx('crack', 1, B.pos); impactSound(B.pos, 10, 60, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy');
    if (B.mat === 'glass') sfx('pop', 1, B.pos);
    gb.camera.shake(0.2);
    gb.emit('break', B.id, B.mat);
    return true;
  }
  function updateDebris(dt) {
    for (let i = LK.debris.length - 1; i >= 0; i--) {
      const c = LK.debris[i];
      c.t += dt; c.vel.y -= 14 * dt;
      c.m.position.addScaledVector(c.vel, dt);
      c.m.rotation.x += c.spin.x * dt; c.m.rotation.y += c.spin.y * dt; c.m.rotation.z += c.spin.z * dt;
      const g = M.groundBelow({ pos: c.m.position }, 0.02, 0.4);
      if (c.m.position.y < g + 0.04) { c.m.position.y = g + 0.04; c.vel.y *= -0.3; c.vel.x *= 0.6; c.vel.z *= 0.6; c.spin.multiplyScalar(0.6); }
      if (c.t > 6) { c.m.removeFromParent(); LK.debris.splice(i, 1); }
    }
  }
  M.hook('kick', (c, cx, cz) => {
    let hit = false;
    for (const B of LK.breaks) if (!B.broken && Math.hypot(clamp(cx, B.solid.x0, B.solid.x1) - cx, clamp(cz, B.solid.z0, B.solid.z1) - cz) < 0.45 && B.solid.y0 < c.state.pos.y + 1) { damage(B, 6 * c.weight, c.state.pos); hit = true; }
    for (const s of LK.switches) if (Math.hypot(s.x - cx, s.z - cz) < 0.8) { flip(s, undefined, c); hit = true; }
    return hit;
  });
  M.hook('land', (c, impact) => {   // a hard landing on something breakable goes through it
    if (impact < 6) return false;
    const P = c.state;
    for (const B of LK.breaks) {
      if (B.broken || P.pos.x < B.solid.x0 || P.pos.x > B.solid.x1 || P.pos.z < B.solid.z0 || P.pos.z > B.solid.z1 || Math.abs(B.solid.y1 - P.pos.y) > 0.3) continue;
      return damage(B, impact * c.weight, P.pos);
    }
    return false;
  });

  // ---- rivers and boats
  function river(x0, z0, x1, z1, depth, current) { const q = L.pool(x0, z0, x1, z1, depth); q.current = current || null; LK.rivers.push(q); return q; }
  function boat(x, z, w, d, opts) {
    opts = opts || {};
    const B = { x, z, vx: 0, vz: 0, w: w || 2.5, d: d || 3.5, last: null };
    B.mover = L.mover(B.w, 0.3, B.d, opts.color || L.colors.WARM, (t) => {
      const dt = B.last === null ? 0 : Math.min(0.05, t - B.last); B.last = t;
      const q = L.inWater(B.x, B.z), c = q && q.current;
      if (c) { B.vx = damp(B.vx, c[0], 0.6, dt); B.vz = damp(B.vz, c[1], 0.6, dt); }
      B.x += B.vx * dt; B.z += B.vz * dt;
      if (q) {   // stay in the water: bump off the banks; a river carries it back to the start
        if (B.x - B.w / 2 < q.x0) { B.x = q.x0 + B.w / 2; B.vx = Math.abs(B.vx) * 0.3; } if (B.x + B.w / 2 > q.x1) { B.x = q.x1 - B.w / 2; B.vx = -Math.abs(B.vx) * 0.3; }
        if (B.z - B.d / 2 < q.z0) { B.z = q.z0 + B.d / 2; B.vz = Math.abs(B.vz) * 0.3; } if (B.z + B.d / 2 > q.z1) { B.z = q.z1 - B.d / 2; B.vz = -Math.abs(B.vz) * 0.3; }
        if (c && opts.loop !== false && (B.x + B.w / 2 >= q.x1 - 0.01 || B.x - B.w / 2 <= q.x0 + 0.01 || B.z + B.d / 2 >= q.z1 - 0.01 || B.z - B.d / 2 <= q.z0 + 0.01) && Math.hypot(B.vx, B.vz) < 0.3) {
          B.x = c[0] > 0 ? q.x0 + B.w / 2 + 0.1 : c[0] < 0 ? q.x1 - B.w / 2 - 0.1 : B.x; B.z = c[1] > 0 ? q.z0 + B.d / 2 + 0.1 : c[1] < 0 ? q.z1 - B.d / 2 - 0.1 : B.z;
        }
      }
      return [B.x, L.WATER_Y - 0.15 + 0.04 * Math.sin(t * 1.7), B.z];
    });
    LK.boats.push(B);
    return B;
  }

  // ---- each frame
  gb.phase('react', (dt) => {
    LK.noteT -= dt;
    for (const d of LK.doors) updateDoor(d, dt);
    for (const s of LK.switches) { s.ang = damp(s.ang, s.on ? -0.7 : 0.7, 10, dt); s.pivot.rotation.x = s.ang; s.t += dt; if (!s.toggle && s.on && s.t > 1) { s.on = false; gb.emit('switch', s.id, false, null); } }
    for (const K of LK.keys) {
      if (K.taken) continue;
      K.g.rotation.y += dt * 2; K.g.position.y = K.y + 0.7 + 0.08 * Math.sin(gb.time.t * 2.5);
      for (const c of gb.character.ALL) { const P = c.state; if (!c.off && P && Math.hypot(P.pos.x - K.x, P.pos.z - K.z) < 0.7 && Math.abs(P.pos.y - K.y) < 1.2) { takeKey(c, K); break; } }
    }
    updateDebris(dt);
    for (const c of gb.character.ALL) {   // sprinting into glass or thin wood goes through it; currents push swimmers
      const P = c.state; if (c.off || !P) continue;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (sp > 5.5) for (const B of LK.breaks) {
        if (B.broken) continue;
        const nx = clamp(P.pos.x, B.solid.x0, B.solid.x1), nz = clamp(P.pos.z, B.solid.z0, B.solid.z1);
        if (Math.hypot(P.pos.x - nx, P.pos.z - nz) > M.tuneFor(c).radius + 0.25 || P.pos.y > B.solid.y1 - 0.2 || P.pos.y + 1 < B.solid.y0) continue;
        if (damage(B, sp * (B.mat === 'glass' ? 1.2 : 0.6) * Math.max(1, c.weight * 0.6), P.pos)) P.vel.multiplyScalar(0.85);
      }
      const q = L.inWater(P.pos.x, P.pos.z);
      if (q && q.current && P.swim) { P.pos.x += q.current[0] * dt; P.pos.z += q.current[1] * dt; }
    }
    if (gb.props) for (const p of gb.props.PROPS) {   // thrown props break things, and float off on currents
      if (p.carried) continue;
      const sp = Math.hypot(p.vel.x, p.vel.z), r = p.r || Math.max(p.hx, p.hz);
      if (sp > 4) for (const B of LK.breaks) {
        if (B.broken) continue;
        const nx = clamp(p.pos.x, B.solid.x0, B.solid.x1), nz = clamp(p.pos.z, B.solid.z0, B.solid.z1);
        if (Math.hypot(p.pos.x - nx, p.pos.z - nz) < r + 0.1 && p.pos.y < B.solid.y1 && p.pos.y + r * 2 > B.solid.y0) { if (damage(B, sp * p.k.mass * (B.mat === 'glass' ? 2 : 1), p.pos)) p.vel.multiplyScalar(0.6); }
      }
      const pq = L.inWater(p.pos.x, p.pos.z);
      if (pq && pq.current && p.pos.y < L.WATER_Y + 0.2) { p.pos.x += pq.current[0] * dt; p.pos.z += pq.current[1] * dt; }
    }
  });

  // Items break breakables and flip levers.
  if (gb.items) gb.items.target((by) => LK.breaks.filter((B) => !B.broken).map((B) => ({ kind: 'breakable', o: B, pos: B.pos, r: Math.max(B.w, B.d) / 2, h: B.h, silent: true,
    hit: (dir, force) => damage(B, force, by ? by.state.pos : B.pos) })).concat(LK.switches.map((sw) => ({ kind: 'switch', o: sw, pos: sw.pos, r: 0.25, h: 1.2, silent: true, hit: () => flip(sw, undefined, by) }))));

  // ---- things
  const out = (list, o) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); };
  gb.thing('door', { label: 'Door', place: (s) => door(s.at[0], s.at[1], s), remove: (d) => { out(LK.doors, d); L.removePiece(d); } });
  gb.thing('key', { label: 'Key', place: (s) => key(s.name || 'gold', ...(s.at || [0, 0, 0])), remove: (K) => { out(LK.keys, K); gb.render.dispose(K.g); } });
  gb.thing('switch', { label: 'Lever', place: (s) => lever(...(s.at || [0, 0, 0]), s), remove: (sw) => { out(LK.switches, sw); gb.render.dispose(sw.g); } });
  gb.thing('lift', { label: 'Lift', place: (s) => { const [w, d] = s.size || [3, 3]; return lift(s.at[0], s.at[1], w, d, s.from || 0, s.to === undefined ? 4 : s.to, s); },
    remove: (Lf) => { out(LK.lifts, Lf); L.MOVERS.splice(L.MOVERS.indexOf(Lf.mover), 1); L.removePiece(Lf.mover); } });
  gb.thing('breakable', { label: 'Breakable', place: (s) => { const [w, h, d] = s.size || [1, 2, 1]; return breakable(...(s.at || [0, 0, 0]), w, h, d, s); }, remove: (B) => { out(LK.breaks, B); if (!B.broken) L.removePiece(B); } });
  gb.thing('river', { label: 'River', place: (s) => { const [x0, z0, x1, z1] = s.area; return river(x0, z0, x1, z1, s.depth, s.current); }, remove: (q) => { out(LK.rivers, q); L.removePool(q); } });
  gb.thing('boat', { label: 'Boat', place: (s) => { const [w, d] = s.size || [2.5, 3.5]; return boat(s.at[0], s.at[1], w, d, s); }, remove: (B) => { out(LK.boats, B); L.MOVERS.splice(L.MOVERS.indexOf(B.mover), 1); L.removePiece(B.mover); } });

  return { LK, door, key, lever, flip, lift, breakable, damage, river, boat, hasKey,
    kit: { door: (x, z, opts) => door(x, z, opts), key: (name, x, y, z) => key(name, x, y, z), switch: (x, y, z, opts) => lever(x, y, z, opts),
      setSwitch: (id, on) => { const s = LK.switches.find((q) => q.id === id); if (s) flip(s, on); return !!s; },
      lift: (x, z, w, d, y0, y1, opts) => lift(x, z, w, d, y0, y1, opts), breakable: (x, y, z, w, h, d, opts) => breakable(x, y, z, w, h, d, opts),
      river: (x0, z0, x1, z1, depth, current) => river(x0, z0, x1, z1, depth, current), boat: (x, z, w, d, opts) => boat(x, z, w, d, opts),
      giveKey: (name, c) => { const ch = c || gb.character.ALL[0]; (ch.keys = ch.keys || new Set()).add(name); keyLine(); } } };
});

// ===== kits/crew  (src/kits/crew.js)
GB.layer = 'kits';
/* CREW: a security firm's field crew that hunts shapeshifters (from greybox v22's 25-crew.js and 25-security.js).
   Crew members are full characters (they run, climb, get knocked down and go limp like anyone), placed as things:

     { "type": "crew", "role": "scout" | "tech", "at": [x, y, z], "route": [[x, z], ...], "item": "baton", "hp": 3, "keys": ["red"] }

   Seeing her: a crew member who sees something no person should do (a beast form, a transformation, a partial shift,
     a glide, a tail hang, a power used) within 25 m with a clear line of sight, or who is hit by her, goes on alert
     ("!") and radios everyone within 35 m.
   Scout: runs her down, flanks, strikes with a readable wind-up (dodge it, block it, or take the knock), throws stones
     from range, knocks a melee item out of a guard, hops over low cover, goes through doors (locked ones with a key
     in its keys) and pulls the lever of a gate in its way. One crew member attacks at a time.
   Tech: keeps 11-19 m away with a tablet and sends a camera drone. If the drone tracks her for 4 s on the ground in
     human form, away from bystanders, it drops a capture net (mash jump, roll or kick to rip free, or tear it with a
     power). A Tech throws a jammer that blocks powers, shifts and transformations within 6 m for 5 s, and once she
     fights back, fires a telegraphed taser.
   Hits on them: a Scout takes 3, a Tech 2 (a heavy hit counts twice); before that, a hit staggers them. Down for good,
     they stay down. Losing them: out of sight for 4 s (6 for a Tech), they search where she was last seen ("?"),
     then calm down and go back to their route. */
GB.module('crew', { needs: ['character', 'motion', 'level', 'sound', 'render', 'ui', 'camera', 'rig', 'hero'], uses: ['items', 'cast', 'levelkit'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const ROLE = {
    scout: { hp: 3, run: 1, walk: 0.35, reach: 1.7, windup: 0.5, throwCD: 4, colors: { spine: 0x5a4fcf, bone: 0xd9dcef } },
    tech: { hp: 2, run: 0.8, walk: 0.3, reach: 1.5, windup: 0.6, colors: { spine: 0x2a8f86, bone: 0xdcefed } }
  };
  const CREW = [], STONES = [], DRONES = [], WIRES = [];
  const W = { token: 0, hostileT: 0 };
  const JAM = { on: false, pos: new T.Vector3(), from: new T.Vector3(), t: 0, life: 5, r: 6, flying: false };
  JAM.puck = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.22), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }));
  JAM.ring = new T.Mesh(new T.RingGeometry(5.85, 6, 64), new T.MeshBasicMaterial({ color: 0x2a8f86, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }));
  JAM.ring.rotation.x = -Math.PI / 2; JAM.puck.visible = JAM.ring.visible = false; JAM.puck.castShadow = true;
  scene.add(JAM.puck, JAM.ring);
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state);
  // Something no person should do.
  function suspicious(c) {
    const P = c.state, k = c.k || {};
    return !!c.creature || !!c.morph || !!P.glide || !!P.tailHang || gb.time.t - (c.lastPowerT || -99) < 2 ||
      (k.wings || 0) > 0.5 || (k.tail || 0) > 0.5 || (k.legs || 0) > 0.5 || (k.grip || 0) > 0.5;
  }
  gb.on('power', (c) => { c.lastPowerT = gb.time.t; });
  gb.on('snared', (t, by) => { if (by) by.lastPowerT = gb.time.t; if (t.o && t.o.crewMember) hostile(t.o, by); });
  const bystandersNear = (pos, r) => gb.character.ALL.filter((o) => !o.off && o.state && o.player < 0 && !o.crewMember && !o.creature && Math.hypot(o.state.pos.x - pos.x, o.state.pos.z - pos.z) < r).length +
    (gb.kit.pedestrians ? gb.kit.pedestrians().filter((p) => p.state !== 'down' && Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) < r).length : 0);
  function radio(from, at) {   // everyone within 35 m hears where she is
    for (const q of CREW) {
      const S = q.crewMember;
      if (q.off || S.out || q.state.pos.distanceTo(from) > 35) continue;
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'alert'; S.t = 0; S.lastSeen.copy(at); }
    }
  }
  function hostile(c, by) { W.hostileT = 20; if (by && by.state) radio(c.state.pos, by.state.pos); }
  const mark = (c, text) => gb.character.say(c, text);

  // ---- seeing
  function sense(c, dt) {
    const S = c.crewMember;
    S.losT -= dt;
    if (S.losT <= 0) {
      S.losT = 0.2; S.sees = null;
      const eye = new T.Vector3(c.state.pos.x, c.state.pos.y + 1.6, c.state.pos.z);
      let bd = 25;
      for (const h of players()) {
        const hp = new T.Vector3(h.state.pos.x, h.state.pos.y + 1, h.state.pos.z), d = eye.distanceTo(hp);
        const ang = Math.atan2(hp.x - eye.x, hp.z - eye.z) - c.state.yaw;
        if (d < bd && (S.mode !== 'patrol' || d < 5 || Math.cos(ang) > 0.35) && L.lineClear(eye, hp)) { bd = d; S.sees = h; }
      }
    }
    const h = S.sees, recognised = h && (suspicious(h) || W.hostileT > 0 || S.mode === 'chase');
    if (h && recognised) {
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'alert'; S.t = 0; mark(c, '!'); sfx('whistle', 0.6, c.state.pos); radio(c.state.pos, h.state.pos); }
      S.target = h; S.lastSeen.copy(h.state.pos); S.unseen = 0;
    } else if (S.mode === 'chase') {
      S.unseen += dt;
      if (S.unseen > (S.role === 'tech' ? 6 : 4)) { S.mode = 'search'; S.t = 0; mark(c, '?'); }
    }
  }
  // ---- the brains
  const go = (c, x, z, speed) => { const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); c.intent.world = true; if (d < 0.3) { c.intent.wx = c.intent.wz = 0; return d; } c.intent.wx = dx / d * speed; c.intent.wz = dz / d * speed; return d; };
  function crewBrain(c, dt) {
    const S = c.crewMember, I = c.intent, P = c.state, R = ROLE[S.role];
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false;
    if (S.out || c.rd.on || (P.act && (P.act.type === 'bonk' || P.act.type === 'stumble'))) { if (P.act && P.act.type === 'bonk' && gb.time.t - (S.struckT || -9) > 0.5) S.bumpT = gb.time.t; return; }   // ran into something: step round it next
    S.t += dt;
    sense(c, dt);
    if (S.mode === 'patrol') {
      if (!S.route.length) return;
      const [x, z] = S.route[S.wp];
      if (go(c, x, z, R.walk) < 0.5) S.wp = (S.wp + 1) % S.route.length;
      return;
    }
    if (S.mode === 'alert') { P.yaw = Math.atan2(S.lastSeen.x - P.pos.x, S.lastSeen.z - P.pos.z); if (S.t > 0.6) { S.mode = 'chase'; S.t = 0; } return; }
    if (S.mode === 'search') {
      if (go(c, S.lastSeen.x, S.lastSeen.z, 0.6) > 1.2 && S.t < 10) return;
      P.yaw += dt * 1.6;
      if (S.t > 13) { S.mode = 'patrol'; S.target = null; }
      return;
    }
    // chase
    const h = S.target;
    if (!h || h.off) { S.mode = 'search'; S.t = 0; return; }
    const hp = h.riding ? h.riding.creature.pos : h.state.pos, dx = hp.x - P.pos.x, dz = hp.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    if (S.atk) { attack(c, dt, d, dx, dz); return; }
    if (S.role === 'tech') return techBrain(c, dt, h, d, dx, dz);
    S.throwCD -= dt;
    if (S.throwCD <= 0 && d > 6 && d < 14 && S.sees && W.token <= 0) { S.atk = { kind: 'throw', t: 0, windup: 0.55 }; W.token = 1.4; S.throwCD = R.throwCD; return; }
    if (d < R.reach + 0.2 && W.token <= 0 && !(h.state.act && h.state.act.type === 'netted')) { S.atk = { kind: 'strike', t: 0, windup: R.windup }; W.token = 1.3; return; }
    if (d < R.reach) { P.yaw = Math.atan2(dx, dz); return; }   // waiting their turn
    const f = clamp((d - 2) / 6, 0, 1) * 0.6, s = S.side;   // flank: in from one side, straight in at the end
    const fx = dx / d * Math.cos(f * s) - dz / d * Math.sin(f * s), fz = dz / d * Math.cos(f * s) + dx / d * Math.sin(f * s);
    if (gb.time.t - (S.bumpT || -9) < 0.9) {   // just bumped into something: step sideways round it, at a walk
      I.wx = (fx * 0.3 - fz * S.side) * R.walk * 2; I.wz = (fz * 0.3 + fx * S.side) * R.walk * 2; I.sprint = false;
      if (gb.time.t - S.bumpT > 0.85) S.side = -S.side;
      return;
    }
    I.wx = fx * R.run; I.wz = fz * R.run; I.sprint = d > 4;
    // The level: a gate between them with its lever nearby gets pulled; blocked, they head for a door or hop over.
    const LK = gb.levelkit && gb.levelkit.LK;
    if (LK && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) findLeverInWay(c, h);
    if (S.lever) {
      const sw = S.lever, ddx = sw.x - P.pos.x, ddz = sw.z - P.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 1.1) { if (!sw.on) gb.levelkit.flip(sw, true, c); S.lever = null; } else { I.wx = ddx / dd * R.run; I.wz = ddz / dd * R.run; return; }
    }
    if (S.viaDoor) {
      const q = S.viaDoor, ddx = q.x - P.pos.x, ddz = q.z - P.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 0.6 || S.t > 40) S.viaDoor = null; else { I.wx = ddx / dd * R.run; I.wz = ddz / dd * R.run; return; }
    }
    const moved = Math.hypot(P.vel.x, P.vel.z);
    S.stuckT = moved < 0.5 ? (S.stuckT || 0) + dt : 0;
    if (S.stuckT > 0.4 && P.grounded) {   // blocked: a door near? through it; otherwise hop over the cover
      const side = (q, p) => (q.alongX ? Math.sign(p.z - q.z) : Math.sign(p.x - q.x));
      const door = LK && LK.doors.filter((q) => Math.hypot(q.x - P.pos.x, q.z - P.pos.z) < 9 && side(q, P.pos) !== side(q, h.state.pos) && (q.open > 0.5 || q.unlocked || gb.levelkit.hasKey(c, q.lock)))
        .sort((a, b) => Math.hypot(a.x - P.pos.x, a.z - P.pos.z) - Math.hypot(b.x - P.pos.x, b.z - P.pos.z))[0];   // a way through to her side
      if (door) S.viaDoor = door; else I.jump = true;
      S.stuckT = 0;
    }
  }
  function findLeverInWay(c, h) {   // a gate between them, worked by a lever on this side
    const LK = gb.levelkit.LK, p = c.state.pos;
    for (const d of LK.doors) {
      if (!d.lock || !String(d.lock).startsWith('switch:') || d.open > 0.5 || Math.hypot(d.x - p.x, d.z - p.z) > 4) continue;
      const side = (q) => (d.alongX ? Math.sign(q.z - d.z) : Math.sign(q.x - d.x));
      if (side(p) === side(h.state.pos)) continue;   // she is on this side anyway
      const s = LK.switches.find((q) => q.id === d.lock.slice(7));
      if (s && Math.hypot(s.x - p.x, s.z - p.z) < 12) { c.crewMember.lever = s; return; }
    }
  }
  function techBrain(c, dt, h, d, dx, dz) {
    const S = c.crewMember, P = c.state, I = c.intent;
    P.yaw = Math.atan2(dx, dz);
    if (d > 19) { I.wx = dx / d * 0.6; I.wz = dz / d * 0.6; }   // close in
    else if (d < 11) { I.wx = -dx / d * 0.6; I.wz = -dz / d * 0.6; }   // keep away
    if (!S.drone || !S.drone.alive) { S.droneCD = (S.droneCD || 0) - dt; if (S.droneCD <= 0) launchDrone(c); }
    S.jamCD = (S.jamCD || 4) - dt;
    if (S.jamCD <= 0 && S.sees && d < 16 && !JAM.on && bystandersNear(h.state.pos, 8) < 3) { throwJammer(c, h); S.jamCD = 14; }
    S.taserCD = (S.taserCD || 3) - dt;   // the net first; the taser once she fights back
    if (!S.atk && S.taserCD <= 0 && S.sees && W.hostileT > 0 && d > 3 && d < 10 && W.token <= 0 && !h.creature) { S.atk = { kind: 'taser', t: 0, windup: 0.7 }; W.token = 1.6; }
  }
  // A telegraphed strike, throw or taser shot: wind up (she can see it coming), then it lands, then a moment to recover.
  function attack(c, dt, d, dx, dz) {
    const S = c.crewMember, A = S.atk, R = ROLE[S.role], h = S.target, P = c.state;
    A.t += dt; P.yaw = Math.atan2(dx, dz);
    if (A.t >= A.windup && !A.done) {
      A.done = true;
      const from = new T.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z), to = h.state.pos.clone().add(new T.Vector3(0, 1, 0));
      if (A.kind === 'throw') {
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.clone().sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;   // lobbed
        const m = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); m.castShadow = true; m.userData.noBatch = true; scene.add(m);
        STONES.push({ m, pos: from, vel: v, t: 0, by: c }); sfx('throw', 0.8, P.pos);
      } else if (A.kind === 'taser') {
        WIRES.push({ from, to, t: 0 }); sfx('click', 1, P.pos); sfx('hiss', 0.7, P.pos);
        const guarded = (h.combat && h.combat.invuln > 0) || !L.lineClear(from, to) || (h.items && h.items.hand && h.items.hand.type === 'shield' && !h.items.stow);
        if (guarded) { if (h.player === 0) gb.ui.toast('Blocked the taser'); }
        else if (h.state.grounded && !h.rd.on && !h.creature) { h.state.act = { type: 'dazed', t: 0, dur: 1.4 }; h.state.vel.set(0, 0, 0); gb.character.say(h, 'Agh!'); if (h.player === 0) gb.ui.toast('Tased!'); }
      } else if (d < R.reach + 0.5) {
        if (S.role === 'scout' && gb.items && gb.items.guarding(h) && Math.random() < 0.35 && !(h.combat && h.combat.invuln > 0)) {   // knocked out of her guard
          gb.items.dropHeld(h, true); sfx('clang', 1, h.state.pos); if (h.player === 0) gb.ui.toast('Disarmed!');
        } else M.knock(h, dx / d, dz / d, false);
        sfx('whoosh', 0.8, P.pos);
      }
      else sfx('whoosh', 0.5, P.pos);   // missed: she got away
    }
    if (A.t > A.windup + 0.7) S.atk = null;
  }
  // ---- hits on crew: a few before they go down for good
  gb.on('struck', (c) => { if (c.crewMember) c.crewMember.struckT = gb.time.t; });   // hit by someone or something (not a wall they ran into)
  function checkHit(c) {
    const S = c.crewMember, P = c.state, hitNow = c.rd.on || (P.act && (P.act.type === 'bonk' || P.act.type === 'stumble'));
    if (hitNow && !S.wasHit && gb.time.t > S.hitUntil && gb.time.t - (S.struckT || -9) < 0.5) {
      S.hitUntil = gb.time.t + 0.25;
      const heavy = c.rd.on || (P.act && P.act.heavy);
      S.hp -= heavy ? 2 : 1; S.atk = null;
      if (gb.items && c.items && c.items.hand && (heavy || Math.random() < 0.4)) gb.items.dropHeld(c, true);   // hit hard: they drop what they hold
      const by = players().sort((a, b) => a.state.pos.distanceTo(P.pos) - b.state.pos.distanceTo(P.pos))[0];
      hostile(c, by);
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'chase'; S.target = by; S.t = 0; }
      if (S.hp <= 0 && !S.out) {
        S.out = true; c.out = true;
        if (!c.rd.on) M.ragdoll(c, P.vel.x, 1, P.vel.z, 2);
        gb.emit('crewDown', c, S.role);
      }
    }
    S.wasHit = hitNow;
  }

  // ---- drones, nets and the jammer
  function launchDrone(c) {
    const S = c.crewMember, g = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(0.34, 0.1, 0.34), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.5 })); g.add(body);
    for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const r = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.02, 10), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); r.position.set(x, 0.07, z); g.add(r); }
    g.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; });
    scene.add(g);
    const d = { g, alive: true, pos: new T.Vector3(c.state.pos.x, c.state.pos.y + 2, c.state.pos.z), vel: new T.Vector3(), owner: c, track: 0, netCD: 0 };
    DRONES.push(d); S.drone = d; S.droneCD = 12;
    sfx('whoosh', 0.6, c.state.pos);
  }
  function droneBreak(d) { if (!d.alive) return; d.alive = false; d.fallV = 0; sfx('crack', 1, d.pos); gb.emit('droneDown', d); }
  function updateDrone(d, dt) {
    if (!d.alive) {   // falling
      d.fallV = (d.fallV || 0) - 18 * dt; d.pos.y += d.fallV * dt;
      const g = L.groundAt(d.pos.x, d.pos.z, d.pos.y + 0.5, 0.2, 1).y;
      if (d.pos.y <= g) { d.pos.y = g; d.deadT = (d.deadT || 0) + dt; if (d.deadT > 8) { gb.render.dispose(d.g); DRONES.splice(DRONES.indexOf(d), 1); return; } }
      d.g.position.copy(d.pos); d.g.rotation.z = 0.6; return;
    }
    const S = d.owner.crewMember, h = S.target;
    d.netCD = Math.max(0, d.netCD - dt);
    if (S.out || !h || S.mode === 'patrol') { const o = d.owner.state.pos; d.pos.lerp(new T.Vector3(o.x, o.y + 2.2, o.z), 1 - Math.exp(-2 * dt)); d.track = 0; }
    else {
      const hp = h.state.pos, want = new T.Vector3(hp.x, hp.y + 4, hp.z);
      d.pos.lerp(want, 1 - Math.exp(-1.6 * dt));
      const tracking = Math.hypot(hp.x - d.pos.x, hp.z - d.pos.z) < 3 && L.lineClear(d.pos, hp.clone().setY(hp.y + 1));
      if (tracking) S.lastSeen.copy(hp), S.unseen = 0;
      const canNet = tracking && h.state.grounded && !h.creature && !h.riding && !h.rd.on && d.netCD <= 0 && !(h.state.act && h.state.act.type === 'netted') && bystandersNear(hp, 8) < 3;
      d.track = canNet ? d.track + dt : 0;
      if (d.track > 4) { netHer(h); d.track = 0; d.netCD = 10; }
    }
    d.g.position.copy(d.pos); d.g.position.y += 0.05 * Math.sin(gb.time.t * 6); d.g.rotation.y += dt * 0.5;
    // a crate, ball or the wrecking ball knocks it out of the air
    if (gb.kit.props) for (const p of gb.kit.props()) if (!p.carried && p.vel.length() > 5 && p.pos.distanceTo(d.pos) < (p.r || p.hx || 0.5) + 0.4) droneBreak(d);
  }
  function netHer(h) {
    const P = h.state;
    P.act = { type: 'netted', t: 0, dur: Infinity, mash: 0 }; P.vel.set(0, 0, 0);
    sfx('whoosh', 1, P.pos); sfx('thunk', 0.8, P.pos);
    if (h.player === 0) gb.ui.toast('Netted! Mash jump to rip free');
    gb.emit('netted', h);
  }
  function throwJammer(c, h) {
    JAM.flying = true; JAM.on = false; JAM.t = 0;
    JAM.from.set(c.state.pos.x, c.state.pos.y + 1.4, c.state.pos.z); JAM.pos.copy(h.state.pos); JAM.fly = 0;
    JAM.puck.visible = true; sfx('throw', 0.8, c.state.pos);
  }
  function updateJam(dt) {
    if (JAM.flying) {
      JAM.fly += dt / 0.7;
      const k = Math.min(1, JAM.fly), p = new T.Vector3().lerpVectors(JAM.from, JAM.pos, k); p.y += Math.sin(k * Math.PI) * 2.5;
      JAM.puck.position.copy(p);
      if (k >= 1) { JAM.flying = false; JAM.on = true; JAM.t = 0; JAM.ring.visible = true; JAM.ring.position.set(JAM.pos.x, JAM.pos.y + 0.03, JAM.pos.z); sfx('click', 1, JAM.pos); }
    } else if (JAM.on) {
      JAM.t += dt;
      JAM.ring.material.opacity = 0.35 + 0.25 * Math.sin(gb.time.t * 6);
      if (JAM.t > JAM.life) { JAM.on = false; JAM.puck.visible = JAM.ring.visible = false; }
    }
    for (const c of gb.character.ALL) c.jammed = JAM.on && JAM.t > 0.6 && !!c.state && Math.hypot(c.state.pos.x - JAM.pos.x, c.state.pos.z - JAM.pos.z) < JAM.r;
  }
  // ---- the frame
  gb.phase('think', (dt) => {
    W.token = Math.max(0, W.token - dt); W.hostileT = Math.max(0, W.hostileT - dt);
    for (const c of players()) {   // a net: mash jump, roll or kick to rip free
      const P = c.state;
      if (!P.act || P.act.type !== 'netted' || P.act.dur !== Infinity) continue;
      if (c.intent.jump || c.intent.roll || c.intent.kick) { P.act.mash++; c.intent.jump = c.intent.roll = c.intent.kick = false; sfx('stretch', 0.5, P.pos); }
      if (P.act.mash >= 6) { P.act = null; sfx('snap', 1, P.pos); if (c.player === 0) gb.ui.toast('Ripped free!'); }
    }
  });
  gb.phase('react', (dt) => {
    for (const c of CREW) if (!c.off) checkHit(c);
    for (let i = STONES.length - 1; i >= 0; i--) {   // thrown stones
      const s = STONES[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      let done = s.t > 3 || s.pos.y < L.groundAt(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.05, 0.3).y;
      for (const h of players()) {
        const P = h.state;
        if (done || Math.hypot(P.pos.x - s.pos.x, P.pos.z - s.pos.z) > 0.45 || s.pos.y < P.pos.y || s.pos.y > P.pos.y + 1.8) continue;
        const l = Math.hypot(s.vel.x, s.vel.z) || 1;
        M.knock(h, s.vel.x / l, s.vel.z / l, false); sfx('bonk', 0.8, P.pos); done = true;
      }
      if (done) { gb.render.dispose(s.m); STONES.splice(i, 1); }
    }
    for (const d of DRONES.slice()) updateDrone(d, dt);
    updateJam(dt);
    for (let i = WIRES.length - 1; i >= 0; i--) if ((WIRES[i].t += dt) > 0.4) WIRES.splice(i, 1);
  });
  // Poses: netted (curled on the ground), and the wind-up before a strike, throw or taser shot.
  M.poseAct('netted', (c) => {
    const N = c.nodes, P = c.state;
    for (const j of c.jointList) j.rotation.set(0, 0, 0);
    c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0);
    const wr = 0.15 * Math.sin(gb.time.t * 14) * (P.act.mash ? 1 : 0.3);
    N.pelvis.position.y = 0.45 / c.scale; N.pelvis.rotation.x = 0.4;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.25 + wr * 0.3;
    for (const [S, s] of gb.rig.SIDES) {
      N['hip' + S].rotation.x = -1.6; N['knee' + S].rotation.x = 2.2;
      N['shoulder' + S].rotation.set(-2.4 + wr, 0, s * 0.4); N['elbow' + S].rotation.x = -1.3;
    }
    return true;
  });
  M.afterPose((c) => {
    const S = c.crewMember;
    if (!S || !S.atk || S.atk.done) return;
    const k = clamp(S.atk.t / S.atk.windup, 0, 1), N = c.nodes;
    if (S.atk.kind === 'taser') { N.shoulderR.rotation.set(-1.45 * k, 0, -0.1); N.elbowR.rotation.x = -0.05; }
    else { N.shoulderR.rotation.set(-2.4 * k, 0, -0.3 * k); N.elbowR.rotation.x = -0.4 * k; }   // the arm drawn back
  });
  function makeCrew(s) {
    const role = ROLE[s.role] ? s.role : 'scout', R = ROLE[role], at = s.at || [0, 0, 0];
    const design = Object.assign({ name: role === 'tech' ? 'Tech' : 'Scout', body: 'man', colors: R.colors }, typeof s.design === 'object' ? s.design : (gb.cast && s.design ? gb.config.cast[s.design] : {}) || {});
    const c = gb.character.make({ name: s.name || design.name, body: design, colors: design.colors, at, yaw: s.yaw || 0, brain: crewBrain });
    c.crewMember = { role, mode: 'patrol', t: 0, hp: s.hp || R.hp, route: s.route || [[at[0], at[2]]], wp: 0, losT: 0, sees: null, unseen: 0, lastSeen: new T.Vector3(),
      atk: null, throwCD: 2, side: Math.random() < 0.5 ? 1 : -1, hitUntil: 0, wasHit: false, out: false, target: null };
    if (s.item && gb.items) gb.kit.give(s.item, true, c);
    if (s.keys) c.keys = new Set(s.keys);   // keys they carry: locked doors open for them
    CREW.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = CREW.indexOf(c); if (i >= 0) CREW.splice(i, 1); if (c.crewMember && c.crewMember.drone) droneBreak(c.crewMember.drone); });
  gb.thing('crew', { label: 'Crew member', fields: { role: ['scout', 'tech'] }, place: (s) => makeCrew(s), remove: (c) => gb.character.remove(c) });
  // Drones are targets for items, lock-on and powers: snared, yanked or hit, they break.
  if (gb.items) gb.items.target(() => DRONES.filter((d) => d.alive).map((d) => ({ kind: 'drone', o: d, pos: d.pos, r: 0.35, h: 0.2, hit: () => droneBreak(d), snare: () => droneBreak(d) })));
  return { CREW, DRONES, JAM, suspicious, droneBreak,
    kit: {
      securityTech: (route, opts) => gb.kit.place(Object.assign({ type: 'crew', role: 'tech', at: [route[0][0], 0, route[0][1]], route }, opts || {})),   // v22's kit.securityTech
      crew: (role, x, z, opts) => gb.kit.place(Object.assign({ type: 'crew', role, at: [x, 0, z] }, opts || {})),
      crewMembers: () => CREW.map((c) => ({ name: c.name, role: c.crewMember.role, mode: c.crewMember.mode, hp: c.crewMember.hp, out: c.crewMember.out, c })),
      drones: () => DRONES.filter((d) => d.alive).length,
      jammed: (c) => !!(c || gb.hero.hero).jammed,
      suspicious: (c) => suspicious(c || gb.hero.hero)
    } };
});

// ===== kits/missions  (src/kits/missions.js)
GB.layer = 'kits';
/* MISSIONS: saving, checkpoints, missions, dialogue and triggers (from greybox v22's save and missions, plus triggers
   as data so a game file can say what happens without code).

   Save (kit.save / kit.load / Menu > Save, Load): where the hero is, her body and what she carries, her keys, the
   level kit's state, the last checkpoint, mission progress and the game's own kit.data. Kept on the device by slot.

   Things:     { type: 'checkpoint', at: [x, y, z], name, id, yaw }    touch it: it's where players come back to; autosaves
   Game file:  "missions": [{ id, title, giver: [x, y, z], steps: [{ text, goal, time, lines, items }] }]
                 goals: { reach: [x, y, z], radius } · { pickup: 'bat' } · { key: 'red' } · { switch: 'id' } (on) ·
                        { break: 'id' } · { knock: 3 } (people knocked down) · { wait: 5 } · { talk: true } (its lines end)
                 lines: [{ who: 'Radio', text: '...' }] (who 'me' speaks over the hero's head) · items: [['bat', x, y, z]]
               "triggers": [{ when: { ... }, do: [ ... ], once: true }]
                 when: { switch: 'id', on: true } · { enter: [x0, z0, x1, z1] } · { missionDone: 'id' } · { missionStart: 'id' } ·
                       { break: 'id' } · { key: 'red' } · { checkpoint: 'id' } · { start: true }
                 do:   { toast } · { say } · { dialogue: [...] } · { startMission } · { setSwitch: ['id', true] } · { give: 'bat' } ·
                       { teleport: [x, y, z] } · { place: { type, ... } } · { sound: 'ring' } · { unlock: 'doorId' } · { emit: 'name' }
   Events (kit.on): save, load, checkpoint, missionStart, missionStep, missionDone, missionFail, trigger */
GB.module('missions', { needs: ['character', 'motion', 'hero', 'ui', 'sound', 'render', 'camera', 'input'], uses: ['items', 'levelkit', 'cast'] }, (gb) => {
  const game = gb.game, { scene, camera } = gb.render, { sfx } = gb.sound;
  const hero = () => gb.hero.hero;
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.off);
  const SAVE = { data: {}, checkpoints: [], cpId: null, respawn: null, key: (slot) => 'greybox2-save:' + (game.title || 'greybox') + ':' + (slot || 'auto') };

  // ---- save and load
  function snapshot() {
    const h = hero(), P = h.state, lk = gb.levelkit && gb.levelkit.LK;
    return {
      v: 2, time: Date.now(), pos: [P.pos.x, P.pos.y, P.pos.z], yaw: P.yaw, body: h.bodyCfg || null,
      items: h.items ? { carried: h.items.carried.map((i) => i.type), hand: h.items.hand ? h.items.hand.type : null } : null,
      keys: h.keys ? [...h.keys] : [],
      level: lk ? { switches: lk.switches.map((s) => s.on), doors: lk.doors.map((d) => d.unlocked), broken: lk.breaks.map((b) => b.broken), keys: lk.keys.map((k) => !!k.taken) } : null,
      checkpoint: SAVE.respawn ? { at: SAVE.respawn, id: SAVE.cpId } : null,
      missions: Object.fromEntries(Object.entries(MISSIONS.all).map(([id, m]) => [id, { state: m.state, step: m.step }])),
      active: MISSIONS.active ? MISSIONS.active.id : null, fired: TRIG.map((t) => !!t.fired),
      data: JSON.parse(JSON.stringify(SAVE.data))
    };
  }
  function saveGame(slot) {
    const s = snapshot();
    try { localStorage.setItem(SAVE.key(slot), JSON.stringify(s)); } catch (err) { gb.ui.toast('Could not save (storage blocked)'); return null; }
    gb.emit('save', slot || 'auto', s);
    return s;
  }
  function readSave(slot) { try { return JSON.parse(localStorage.getItem(SAVE.key(slot)) || 'null'); } catch (err) { return null; } }
  function loadGame(slot) {
    const s = typeof slot === 'object' && slot ? slot : readSave(slot);
    if (!s) return false;
    const h = hero();
    if (s.body && JSON.stringify(s.body) !== JSON.stringify(h.bodyCfg)) gb.character.rebuild(h, s.body, s.body.colors);
    gb.motion.teleport(h, s.pos[0], s.pos[1], s.pos[2]); h.state.yaw = s.yaw;
    if (s.items && gb.items) {
      gb.kit.draw(null, h);
      for (const t of gb.kit.inventory(h)) gb.kit.take(t, h);
      for (const t of s.items.carried) gb.items.giveTo(h, t, false);
      if (s.items.hand) gb.kit.draw(s.items.hand, h);
    }
    h.keys = new Set(s.keys || []);
    const lk = gb.levelkit && gb.levelkit.LK;
    if (s.level && lk) {
      (s.level.switches || []).forEach((on, i) => { if (lk.switches[i]) lk.switches[i].on = on; });
      (s.level.doors || []).forEach((u, i) => { const d = lk.doors[i]; if (d && u) d.unlocked = true; });
      (s.level.broken || []).forEach((b, i) => { if (b && lk.breaks[i] && !lk.breaks[i].broken) gb.levelkit.damage(lk.breaks[i], 1e9); });
      (s.level.keys || []).forEach((taken, i) => { const K = lk.keys[i]; if (K && taken) { K.taken = h; K.g.visible = false; } });
    }
    if (s.checkpoint) { setRespawn(s.checkpoint.at, s.checkpoint.id); }
    for (const [id, st] of Object.entries(s.missions || {})) { const m = MISSIONS.all[id]; if (m) { m.state = st.state; m.step = st.step; } }
    MISSIONS.active = null;
    if (s.active && MISSIONS.all[s.active]) { const m = MISSIONS.all[s.active]; MISSIONS.active = m; m.state = 'active'; enterStep(m); }
    (s.fired || []).forEach((f, i) => { if (TRIG[i]) TRIG[i].fired = f; });
    SAVE.data = s.data || {};
    gb.camera.cam.yaw = s.yaw + Math.PI;
    gb.emit('load', s);
    return true;
  }

  // ---- checkpoints: a post with a joint on top, lit amber once it is the one
  const CP_MAT = { off: new T.MeshStandardMaterial({ color: 0x9aa0a7, roughness: 0.5 }), on: new T.MeshStandardMaterial({ color: 0xffb020, emissive: 0x5a3a00, roughness: 0.4 }) };
  function setRespawn(at, id) {
    SAVE.respawn = at; SAVE.cpId = id;
    for (const c of players()) c.respawn = { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 };
    for (const o of SAVE.checkpoints) o.ball.material = o.id === id ? CP_MAT.on : CP_MAT.off;
  }
  gb.on('playerJoined', (slot, c) => { if (SAVE.respawn) c.respawn = { x: SAVE.respawn[0], y: SAVE.respawn[1], z: SAVE.respawn[2], yaw: SAVE.respawn[3] || 0 }; });
  function checkpoint(x, y, z, opts) {
    opts = opts || {};
    const g = new T.Group();
    const post = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 1.4, 8), CP_MAT.off); post.position.y = 0.7;
    const ball = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), CP_MAT.off); ball.position.y = 1.5;
    post.castShadow = ball.castShadow = true;
    g.add(post, ball); g.position.set(x, y, z); scene.add(g);
    const c = { id: opts.id || 'cp' + SAVE.checkpoints.length, x, y, z, r: opts.radius || 1.5, yaw: opts.yaw || 0, ball, g, name: opts.name || '' };
    SAVE.checkpoints.push(c);
    return c;
  }
  function touchCheckpoint(c) {
    setRespawn([c.x, c.y, c.z, c.yaw], c.id);
    gb.ui.toast('Checkpoint' + (c.name ? ': ' + c.name : '')); sfx('ring', 0.6, c.g.position);
    if (!game.save || game.save.auto !== false) saveGame('auto');
    gb.emit('checkpoint', c.id);
  }

  // ---- missions
  const MISSIONS = { all: {}, active: null, giver: [] };
  function defineMission(spec) {
    if (!spec || !spec.id || !Array.isArray(spec.steps)) throw new Error('kit.mission: { id, title, steps: [...] }');
    const m = Object.assign({ title: spec.id }, spec, { state: 'ready', step: 0, t: 0, count: 0, timeLeft: null });
    MISSIONS.all[m.id] = m;
    if (spec.giver) {   // a blue post that starts it when a player walks up to it
      const [x, y, z] = spec.giver;
      const c = checkpoint(x, y, z, { id: 'giver:' + m.id }); c.giverFor = m.id; c.ball.material = new T.MeshStandardMaterial({ color: 0x3d95ff, emissive: 0x0a2a5a });
      SAVE.checkpoints.pop(); MISSIONS.giver.push(c);
    }
    return m;
  }
  function startMission(id) {
    const m = MISSIONS.all[id];
    if (!m) throw new Error('kit.startMission: no mission ' + id);
    if (MISSIONS.active && MISSIONS.active !== m) failMission('Replaced by ' + m.title, true);
    m.state = 'active'; m.step = 0; MISSIONS.active = m;
    gb.ui.toast(m.title); sfx('flag', 1);
    gb.emit('missionStart', m.id);
    if (m.onStart) m.onStart(gb.kit);
    enterStep(m);
  }
  const stepOf = (m) => m.steps[m.step];
  function enterStep(m) {
    const s = stepOf(m);
    m.t = 0; m.count = 0; m.timeLeft = s.time || null;
    if (s.items && gb.items) for (const [type, x, y, z] of s.items) gb.items.placeItem(type, x, y, z);
    if (s.lines) playDialogue(s.lines);
    if (s.onStart) s.onStart(gb.kit);
    gb.emit('missionStep', m.id, m.step);
    renderMission();
  }
  function stepDone(m) {
    const s = stepOf(m);
    if (s.onDone) s.onDone(gb.kit);
    sfx('ring', 0.8);
    m.step++;
    if (m.step >= m.steps.length) {
      m.state = 'done'; MISSIONS.active = null;
      gb.ui.toast(m.title + ': complete!'); sfx('all');
      const P = hero().state; if (P.grounded && !P.act && !hero().creature) P.act = { type: 'emote', name: 'cheer', t: 0 };
      gb.emit('missionDone', m.id);
      if (m.onComplete) m.onComplete(gb.kit);
      renderMission();
      return;
    }
    enterStep(m);
  }
  function failMission(reason, quiet) {
    const m = MISSIONS.active;
    if (!m) return;
    m.state = 'failed'; MISSIONS.active = null;
    if (!quiet) { gb.ui.toast(m.title + ' failed' + (reason ? ': ' + reason : '')); sfx('bonk', 0.6); }
    gb.emit('missionFail', m.id, reason);
    if (m.onFail) m.onFail(gb.kit, reason);
    renderMission();
  }
  const anyPlayer = (fn) => players().some(fn);
  function goalMet(m) {
    const s = stepOf(m), g = s.goal || (s.lines ? { talk: true } : {});
    if (g.reach) { const [x, y, z] = g.reach, r = g.radius || 2; return anyPlayer((c) => Math.hypot(c.state.pos.x - x, c.state.pos.z - z) < r && Math.abs(c.state.pos.y - (y || 0)) < Math.max(2.5, r)); }
    if (g.pickup) return anyPlayer((c) => !!(c.items && c.items.carried.some((i) => i.type === g.pickup)));
    if (g.key) return anyPlayer((c) => !!(c.keys && c.keys.has(g.key)));
    if (g.switch) { const sw = gb.levelkit && gb.levelkit.LK.switches.find((q) => q.id === g.switch); return !!(sw && sw.on === (g.on !== false)); }
    if (g.break) { const B = gb.levelkit && gb.levelkit.LK.breaks.find((q) => q.id === g.break); return !!(B && B.broken); }
    if (g.knock) return m.count >= g.knock;
    if (g.talk) return !DLG.lines.length;
    if (g.check) return !!g.check(gb.kit, m);
    if (g.wait) return m.t >= g.wait;
    return false;
  }
  gb.on('knocked', (c) => { const m = MISSIONS.active; if (m && c.player < 0 && stepOf(m).goal && stepOf(m).goal.knock) m.count++; });

  // ---- dialogue: lines one after another in a subtitle box; 'me' / 'hero' lines also over her head
  const DLG = { lines: [], t: 0 };
  function playDialogue(lines) { DLG.lines = lines.map((l) => (typeof l === 'string' ? { who: '', text: l } : l)); DLG.t = 0; showLine(); }
  function showLine() {
    const l = DLG.lines[0];
    if (!l) { ui.dlg.hidden = true; return; }
    ui.dlg.hidden = false; ui.dlg.innerHTML = (l.who ? '<b>' + l.who + ':</b> ' : '') + l.text;
    if (l.who === 'me' || l.who === 'hero') gb.character.say(hero(), l.text, Math.max(2, l.text.length * 0.06));
  }
  function updateDialogue(dt) {
    if (!DLG.lines.length) return;
    DLG.t += dt;
    const l = DLG.lines[0], dur = l.time || Math.max(2, l.text.length * 0.06);
    if (DLG.t >= dur) { DLG.lines.shift(); DLG.t = 0; showLine(); }
  }

  // ---- triggers: when something happens, do things (data in the game file)
  const TRIG = [], ACTIONS = {};
  function trigger(spec) { const t = Object.assign({ once: true, fired: false, inside: false }, spec); TRIG.push(t); return t; }
  function run(t, why) {
    if (t.once && t.fired) return;
    t.fired = true;
    for (const a of [].concat(t.do || [])) {
      try {
        if (a.toast) gb.ui.toast(a.toast);
        if (a.say) gb.character.say(hero(), a.say);
        if (a.dialogue) playDialogue(a.dialogue);
        if (a.startMission) startMission(a.startMission);
        if (a.setSwitch && gb.kit.setSwitch) gb.kit.setSwitch(a.setSwitch[0], a.setSwitch[1]);
        if (a.unlock && gb.levelkit) { const d = gb.levelkit.LK.doors.find((q) => q.id === a.unlock); if (d) { d.unlocked = true; d.lock = null; } }
        if (a.give && gb.items) gb.items.giveTo(hero(), a.give);
        if (a.teleport) gb.motion.teleport(hero(), a.teleport[0], a.teleport[1], a.teleport[2]);
        if (a.place) gb.place(a.place);
        if (a.sound) sfx(a.sound, 1);
        if (a.emit) gb.emit(a.emit, t);
        for (const [k, fn] of Object.entries(ACTIONS)) if (a[k] !== undefined) fn(a, t);   // actions other kits add (scenes ...)
      } catch (err) { console.error('greybox trigger', err); }
    }
    gb.emit('trigger', t, why);
  }
  const whenIs = (key) => TRIG.filter((t) => t.when && t.when[key] !== undefined);
  gb.on('switch', (id, on) => { for (const t of whenIs('switch')) if (t.when.switch === id && (t.when.on === undefined || t.when.on === on)) run(t); });
  gb.on('missionDone', (id) => { for (const t of whenIs('missionDone')) if (t.when.missionDone === id) run(t); });
  gb.on('missionStart', (id) => { for (const t of whenIs('missionStart')) if (t.when.missionStart === id) run(t); });
  gb.on('break', (id) => { for (const t of whenIs('break')) if (t.when.break === id) run(t); });
  gb.on('key', (name) => { for (const t of whenIs('key')) if (t.when.key === name) run(t); });
  gb.on('checkpoint', (id) => { for (const t of whenIs('checkpoint')) if (t.when.checkpoint === id) run(t); });

  // ---- each frame
  gb.phase('react', (dt) => {
    for (const c of players()) {
      const P = c.state;
      for (const cp of SAVE.checkpoints) if (cp.id !== SAVE.cpId && Math.hypot(P.pos.x - cp.x, P.pos.z - cp.z) < cp.r && Math.abs(P.pos.y - cp.y) < 2) touchCheckpoint(cp);
      for (const g of MISSIONS.giver) {
        const m = MISSIONS.all[g.giverFor];
        g.g.visible = m.state !== 'active' && m.state !== 'done';
        if (g.g.visible && Math.hypot(P.pos.x - g.x, P.pos.z - g.z) < 1.4 && Math.abs(P.pos.y - g.y) < 2 && !MISSIONS.active) startMission(m.id);
      }
    }
    for (const t of whenIs('enter')) {
      const [x0, z0, x1, z1] = t.when.enter, inside = anyPlayer((c) => c.state.pos.x >= x0 && c.state.pos.x <= x1 && c.state.pos.z >= z0 && c.state.pos.z <= z1);
      if (inside && !t.inside) run(t, 'enter');
      t.inside = inside;
    }
    updateDialogue(dt);
    const m = MISSIONS.active;
    if (!m) { ui.panel.hidden = true; ui.mark.style.display = 'none'; return; }
    m.t += dt;
    if (m.timeLeft !== null) { m.timeLeft -= dt; if (m.timeLeft <= 0) { failMission('out of time'); return; } }
    if (goalMet(m)) { stepDone(m); return; }
    renderMission();
    const g = stepOf(m).goal || {}, at = g.reach || g.at;   // the waypoint, pinned to the screen edge when off screen
    if (!at) { ui.mark.style.display = 'none'; return; }
    const v = new T.Vector3(at[0], (at[1] || 0) + 2, at[2]).project(camera);
    let x = (v.x + 1) / 2, y = (1 - v.y) / 2;
    if (v.z > 1) { x = 1 - x; y = 0.92; }
    x = clamp(x, 0.04, 0.96); y = clamp(y, 0.1, 0.96);
    ui.mark.style.display = 'block'; ui.mark.style.left = (x * innerWidth).toFixed(0) + 'px'; ui.mark.style.top = (y * innerHeight).toFixed(0) + 'px';
    const h = hero().state.pos;
    ui.mark.textContent = Math.round(Math.hypot(h.x - at[0], h.z - at[2])) + ' m';
  });
  function renderMission() {
    const m = MISSIONS.active;
    if (!m) { ui.panel.hidden = true; return; }
    const s = stepOf(m), g = s.goal || {};
    ui.panel.hidden = false;
    const extra = g.knock ? ' (' + m.count + ' / ' + g.knock + ')' : '', time = m.timeLeft !== null ? ' · ' + Math.max(0, m.timeLeft).toFixed(0) + ' s' : '';
    ui.panel.innerHTML = '<b>' + m.title + '</b><br>' + (s.text || '') + extra + time;
  }
  const ui = (() => {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:rgba(20,24,29,.78);color:#eef1f4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 12px;font-size:13px;line-height:1.35;text-align:center;max-width:min(420px,70vw);z-index:6;pointer-events:none';
    panel.hidden = true; document.body.appendChild(panel);
    const mark = document.createElement('div');
    mark.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);background:#3d95ff;color:#fff;font:700 11px system-ui,sans-serif;padding:2px 6px;border-radius:6px;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:6';
    document.body.appendChild(mark);
    const dlg = document.createElement('div');
    dlg.style.cssText = 'position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,24,29,.85);color:#eef1f4;border-radius:8px;padding:8px 14px;font-size:14px;max-width:min(560px,80vw);z-index:6;pointer-events:none';
    dlg.hidden = true; document.body.appendChild(dlg);
    return { panel, mark, dlg };
  })();
  gb.ui.button('bSave', 'Save', () => { if (saveGame('manual')) gb.ui.toast('Saved'); });
  gb.ui.button('bLoad', 'Load', () => { gb.ui.toast(loadGame('manual') ? 'Loaded' : 'No save yet'); });

  // ---- from the game file
  gb.thing('checkpoint', { label: 'Checkpoint', place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; return checkpoint(x, y, z, s); },
    remove: (c) => { SAVE.checkpoints.splice(SAVE.checkpoints.indexOf(c), 1); gb.render.dispose(c.g); } });
  gb.on('placed', () => {
    for (const m of game.missions || []) defineMission(m);
    for (const t of game.triggers || []) trigger(t);
    for (const t of whenIs('start')) run(t, 'start');
  });
  const AREAS = [];
  function areaTrigger(area, onEnter, onLeave, show) {
    const A = Object.assign({ y0: -Infinity, y1: Infinity }, area, { onEnter, onLeave, inside: false });
    if (show) {
      const y = 0.03, pts = [[A.x0, A.z0], [A.x1, A.z0], [A.x1, A.z1], [A.x0, A.z1], [A.x0, A.z0]].map((q) => new T.Vector3(q[0], y, q[1]));
      A.line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffb020 })); A.line.userData.noBatch = true; scene.add(A.line);
    }
    AREAS.push(A);
    return { remove: () => { const i = AREAS.indexOf(A); if (i >= 0) AREAS.splice(i, 1); if (A.line) gb.render.dispose(A.line); } };
  }
  gb.phase('react', () => {
    for (const A of AREAS) {
      const who = players().find((c) => { const p = c.riding ? c.riding.creature.pos : c.state.pos; return p.x >= A.x0 && p.x <= A.x1 && p.z >= A.z0 && p.z <= A.z1 && p.y >= A.y0 && p.y <= A.y1; });
      if (who && !A.inside && A.onEnter) A.onEnter(gb.kit, who);
      if (!who && A.inside && A.onLeave) A.onLeave(gb.kit);
      A.inside = !!who;
    }
  });
  // The game file's missions and triggers again, after an editor changed them (progress starts over).
  function reload() {
    if (MISSIONS.active) failMission('', true);
    for (const g of MISSIONS.giver) gb.render.dispose(g.g);
    MISSIONS.giver.length = 0;
    for (const k of Object.keys(MISSIONS.all)) delete MISSIONS.all[k];
    TRIG.length = 0; DLG.lines = []; showLine();
    for (const m of game.missions || []) defineMission(JSON.parse(JSON.stringify(m)));
    for (const t of game.triggers || []) trigger(JSON.parse(JSON.stringify(t)));
    renderMission();
  }

  return { SAVE, MISSIONS, TRIG, saveGame, loadGame, readSave, checkpoint, defineMission, startMission, failMission, playDialogue, trigger, reload, runTrigger: (t, why) => run(t, why), action: (name, fn) => { ACTIONS[name] = fn; },
    kit: {
      save: (slot) => saveGame(slot), load: (slot) => loadGame(slot), hasSave: (slot) => !!readSave(slot),
      clearSave: (slot) => { try { localStorage.removeItem(SAVE.key(slot)); } catch (err) { /* storage blocked */ } },
      get data() { return SAVE.data; }, set data(v) { SAVE.data = v || {}; },
      checkpoint: (x, y, z, opts) => checkpoint(x, y, z, opts),
      mission: (spec) => defineMission(spec), startMission: (id) => startMission(id), failMission: (reason) => failMission(reason),
      missionState: (id) => { const m = MISSIONS.all[id]; return m ? { state: m.state, step: m.step, title: m.title } : null; },
      activeMission: () => MISSIONS.active ? MISSIONS.active.id : null, dialogue: (lines) => playDialogue(lines),
      // kit.trigger(spec) a data trigger; or v22's kit.trigger(area, onEnter, onLeave, show): code called when a player
      // walks into an area { x0, x1, z0, z1, y0?, y1? } and out of it (show: draw its outline on the ground)
      trigger: (spec, onEnter, onLeave, show) => (spec && spec.x0 !== undefined ? areaTrigger(spec, onEnter, onLeave, show) : trigger(spec)), reloadStory: () => reload()
    } };
});

// ===== kits/health  (src/kits/health.js)
GB.layer = 'kits';
/* HEALTH: hit points, damage, death and coming back, for every character. A game switches it on with
   "modules": { "health": true } and can tune it in the game file:

     "health": { "players": 100, "others": 50, "falls": true, "respawn": 2.5, "invincible": 1, "drop": "heart" }

   What hurts: anything that knocks, staggers or flings a character (a hit, a kick, a thrown crate, a car, the wrecking
   ball, a crew strike: lighter knocks hurt less), hard landings (a roll out of it halves it), hazard areas, and falling
   out of the world. After a hit there is a moment of invincibility (the body flickers). At 0 a character dies: it goes
   limp; a player comes back at the last checkpoint after a moment with full health (and a game can say otherwise); others
   stay down (and may drop a heart, with the inventory kit). A design can set its own "health" (cast or builder).
     { "type": "hazard", "area": [x0, z0, x1, z1], "y": 0, "dps": 25, "kind": "fire" | "spikes" | "acid" }   hurts while inside
     { "type": "heart", "at": [x, y, z], "amount": 25 }                                                    walk over it to heal
   kit.damage(c, amount, from), kit.heal(c, amount), kit.health(c) -> { hp, max, dead }, kit.setMaxHealth(c, max),
   kit.kill(c), kit.revive(c). Events: 'hurt' (c, amount, from), 'healed' (c, amount), 'died' (c, from), 'revived' (c). */
GB.module('health', { needs: ['character', 'motion', 'level', 'render', 'sound', 'ui', 'camera', 'hero'], on: false }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const CFG = Object.assign({ players: 100, others: 50, falls: true, respawn: 2.5, invincible: 1, drop: null }, gb.config.health || {});
  const HAZARDS = [], HEARTS = [];
  const isPlayer = (c) => c.player >= 0;
  function hp(c) {   // a character's health, set up the first time it is asked for
    if (!c.hp) {
      const own = (c.bodyCfg && c.bodyCfg.health) || (c.crewMember ? 30 * c.crewMember.hp : 0);
      const max = own || (isPlayer(c) ? CFG.players : c.creature ? Math.round(CFG.others * Math.max(0.3, Math.min(3, c.creature.cfg.mass))) : CFG.others);
      c.hp = { hp: max, max, dead: false, inv: 0, deadT: 0, last: null };
    }
    return c.hp;
  }
  function damage(c, amount, from) {
    if (!c || c.off || c.ghost || !(amount > 0)) return 0;
    const H = hp(c);
    if (H.dead || H.inv > 0) return 0;
    H.hp = Math.max(0, H.hp - amount); H.last = from || null;
    H.inv = isPlayer(c) ? CFG.invincible : 0.25;
    gb.emit('hurt', c, amount, from);
    if (isPlayer(c) && c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, Math.min(0.5, amount / 60));
    if (H.hp <= 0) die(c, from);
    return amount;
  }
  function heal(c, amount) {
    const H = hp(c);
    if (H.dead) return 0;
    const got = Math.min(H.max - H.hp, amount === undefined ? H.max : amount);
    H.hp += got;
    if (got > 0) gb.emit('healed', c, got);
    return got;
  }
  function die(c, from) {
    const H = hp(c);
    if (H.dead) return;
    H.dead = true; H.deadT = 0;
    const P = c.state;
    if (c.riding && gb.kit.dismount) gb.kit.dismount(c);
    c.out = true;   // stays down (the ragdoll does not get up by itself)
    if (!c.creature) { if (!c.rd.on) M.ragdoll(c, P.vel.x * 0.5, 1, P.vel.z * 0.5, 2); }
    else { c.creature.act = { name: 'dead', t: 0, dur: Infinity, lock: true }; }
    c.deadBrain = c.brain; c.brain = (q) => { q.intent.world = true; q.intent.wx = q.intent.wz = 0; q.intent.jump = false; };
    sfx('bonk', 1, P.pos);
    if (c.player === 0) gb.ui.toast(isPlayer(c) ? 'Down!' : '');
    gb.emit('died', c, from);
    if (!isPlayer(c) && CFG.drop && gb.kit.dropLoot) gb.kit.dropLoot(CFG.drop, P.pos);
  }
  function revive(c, keepPlace) {
    const H = hp(c);
    H.dead = false; H.hp = H.max; H.inv = CFG.invincible * 1.5; c.out = false;
    if (c.deadBrain) { c.brain = c.deadBrain; c.deadBrain = null; }
    if (c.creature) c.creature.act = null;
    else if (c.rd.on) M.endRagdoll(c);
    if (!keepPlace) {   // back at the last checkpoint (or where it started)
      if (c.creature) { const at = c.respawn || c.home || { x: 0, y: 0, z: 0 }; M.teleport(c, at.x, at.y, at.z); } else M.spawn(c);
    }
    gb.emit('revived', c);
  }
  // ---- what hurts
  const STRUCK = { 1: 8, 2: 20 };   // a stagger or knock; a heavy knock, a fling or a hit into the ragdoll
  gb.on('struck', (c, level) => damage(c, STRUCK[level] || 8, 'hit'));
  gb.on('landed', (c, impact, rolled) => { if (CFG.falls && impact > 12) damage(c, (impact - 12) * (rolled ? 2.5 : 5), 'fall'); });
  const hazardMat = { fire: 0xe2603b, spikes: 0x5d646c, acid: 0x7fc23b };
  function hazard(s) {
    const [x0, z0, x1, z1] = s.area || [-1, -1, 1, 1], y = s.y || 0, kind = s.kind || 'fire';
    const m = new T.Mesh(new T.BoxGeometry(x1 - x0, 0.06, z1 - z0), new T.MeshStandardMaterial({ color: hazardMat[kind] || 0xe2603b, emissive: kind === 'fire' ? 0x5a1a00 : 0x000000, roughness: 0.6 }));
    m.position.set((x0 + x1) / 2, y + 0.03, (z0 + z1) / 2); m.userData.noBatch = true; scene.add(m);
    const H = { x0, z0, x1, z1, y, dps: s.dps || 25, kind, mesh: m };
    HAZARDS.push(H);
    return H;
  }
  function heart(s) {
    const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0x4a0010, roughness: 0.4 });
    for (const sx of [-1, 1]) { const b = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), mat); b.position.set(sx * 0.1, 0.08, 0); g.add(b); }
    const tip = new T.Mesh(new T.ConeGeometry(0.19, 0.26, 12), mat); tip.rotation.z = Math.PI; tip.position.y = -0.1; g.add(tip);
    const [x, y, z] = s.at || [0, 0, 0];
    g.position.set(x, y + 0.6, z); g.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; o.userData.dynamic = true; }); scene.add(g);
    const Hh = { g, x, y, z, amount: s.amount || 25, taken: false, respawn: s.respawn || 0, t: 0 };
    HEARTS.push(Hh);
    return Hh;
  }
  // ---- each frame
  gb.phase('react', (dt, t) => {
    for (const c of gb.character.ALL) {
      if (c.off || c.ghost || !c.state) continue;
      const H = hp(c), P = c.state, b = c.riding ? c.riding.creature : P;
      if (H.inv > 0) { H.inv -= dt; if (c.rig) c.rig.visible = H.inv <= 0 || Math.floor(H.inv * 12) % 2 === 0 || !!c.morph; if (H.inv <= 0 && c.rig) c.rig.visible = !c.morph; }
      if (H.dead) {
        H.deadT += dt;
        if (isPlayer(c) && CFG.respawn !== false && H.deadT > CFG.respawn) revive(c);
        continue;
      }
      if (b.pos.y < -30) { damage(c, H.max, 'fell'); hp(c).inv = 0; continue; }   // out of the world
      for (const z of HAZARDS) if (b.pos.x > z.x0 && b.pos.x < z.x1 && b.pos.z > z.z0 && b.pos.z < z.z1 && b.pos.y < z.y + 1 && b.pos.y > z.y - 0.5) {
        H.inv = 0; damage(c, z.dps * dt, z.kind); H.inv = 0;   // steady harm: no invincibility in between
        if (Math.random() < dt * 3) sfx(z.kind === 'fire' ? 'hiss' : 'thunk', 0.4, b.pos);
      }
      if (H.hp < H.max) for (const h of HEARTS) {
        if (h.taken) continue;
        if (Math.hypot(b.pos.x - h.x, b.pos.z - h.z) < 0.8 && Math.abs(b.pos.y - h.y) < 1.5) { heal(c, h.amount); h.taken = true; h.g.visible = false; sfx('ring', 0.8, b.pos); if (c.player === 0) gb.ui.toast('+' + h.amount); }
      }
    }
    for (const h of HEARTS) {
      if (!h.taken) { h.g.rotation.y = t * 2; h.g.position.y = h.y + 0.6 + 0.08 * Math.sin(t * 3); }
      else if (h.respawn && (h.t += dt) > h.respawn) { h.taken = false; h.t = 0; h.g.visible = true; }
    }
  });
  const out = (list, o, obj) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); gb.render.dispose(obj); };
  gb.thing('hazard', { label: 'Hazard', fields: { kind: ['fire', 'spikes', 'acid'] }, place: (s) => hazard(s), remove: (h) => out(HAZARDS, h, h.mesh) });
  gb.thing('heart', { label: 'Heart', place: (s) => heart(s), remove: (h) => out(HEARTS, h, h.g) });
  return { damage, heal, hp, die, revive, heart, HAZARDS, HEARTS,
    kit: {
      damage: (c, amount, from) => damage(c || gb.hero.hero, amount, from), heal: (c, amount) => heal(c || gb.hero.hero, amount),
      health: (c) => { const H = hp(c || gb.hero.hero); return { hp: Math.round(H.hp * 10) / 10, max: H.max, dead: H.dead }; },
      setMaxHealth: (c, max) => { const H = hp(c || gb.hero.hero); H.max = max; H.hp = Math.min(H.hp, max); },
      kill: (c) => { const H = hp(c || gb.hero.hero); H.inv = 0; damage(c || gb.hero.hero, H.hp, 'kill'); }, revive: (c) => revive(c || gb.hero.hero)
    } };
});

// ===== kits/hud  (src/kits/hud.js)
GB.layer = 'kits';
/* HUD: what a game shows on screen, styled once and reused. Each part appears only when the game uses it:
     health bars        each player's, under the corner panel (with kits/health on); a small bar over anyone hurt lately
     damage numbers     float up from whoever was hurt ("-8"), and heals in green
     minimap            a radar of the level round player one, turning with the camera: walls, players, others, the
                        objective ("hud": { "minimap": true } in the game file, or kit.hudMinimap(true))
     objective arrow    points at a place on the screen edge when it is off screen, with the distance (kit.hudObjective)
     counters           a labelled number in the corner panel: coins, keys, score (kit.hudCounter('coins', 'Coins', 12))
   "hud": { "health": true, "minimap": false, "damageNumbers": true, "enemyBars": true, "accent": "#ffb020" } turns parts
   off or on and sets the accent colour. Missions' waypoints are drawn by kits/missions; the minimap shows them too. */
GB.module('hud', { needs: ['ui', 'render', 'character', 'level', 'camera', 'hero'], uses: ['health', 'missions'] }, (gb) => {
  const { camera } = gb.render, L = gb.level;
  const CFG = Object.assign({ health: true, minimap: false, damageNumbers: true, enemyBars: true, accent: '#ffb020' }, gb.config.hud || {});
  const css = document.createElement('style');
  css.textContent = `
  #hud { position: fixed; left: max(12px, env(safe-area-inset-left, 0px)); top: calc(10px + env(safe-area-inset-top, 0px)); z-index: 4; pointer-events: none; display: flex; flex-direction: column; gap: 6px; font: 600 12px system-ui, sans-serif; color: #eef1f4; }
  #hud .bar { width: 180px; height: 12px; border-radius: 6px; background: rgba(20,24,29,.7); border: 1px solid rgba(255,255,255,.18); overflow: hidden; position: relative; }
  #hud .bar i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #ff5a52, ${CFG.accent}); transition: width .15s; }
  #hud .bar b { position: absolute; inset: 0; text-align: center; font-size: 9px; line-height: 12px; text-shadow: 0 1px 2px #000; }
  #hud .row { display: flex; gap: 6px; align-items: center; } #hud .tag { font-size: 10px; opacity: .85; width: 18px; }
  #hud .counter { background: rgba(20,24,29,.7); border-radius: 6px; padding: 2px 8px; width: max-content; } #hud .counter em { color: ${CFG.accent}; font-style: normal; }
  #hud canvas { border-radius: 50%; background: rgba(20,24,29,.6); border: 1px solid rgba(255,255,255,.2); }
  .hudnum { position: fixed; left: 0; top: 0; font: 800 15px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 3px #000, 0 0 2px #000; pointer-events: none; z-index: 5; will-change: transform; }
  .hudnum.heal { color: #6fe08a; } .hudnum.big { font-size: 19px; color: ${CFG.accent}; }
  .hudfoe { position: fixed; left: 0; top: 0; width: 42px; height: 5px; margin-left: -21px; background: rgba(20,24,29,.75); border-radius: 3px; overflow: hidden; pointer-events: none; z-index: 5; }
  .hudfoe i { display: block; height: 100%; background: #ff5a52; }
  #hudarrow { position: fixed; left: 0; top: 0; transform: translate(-50%, -50%); pointer-events: none; z-index: 5; display: none; text-align: center; font: 700 11px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px #000; }
  #hudarrow span { display: block; width: 0; height: 0; margin: 0 auto 2px; border-left: 9px solid transparent; border-right: 9px solid transparent; border-bottom: 16px solid ${CFG.accent}; }
  body.editing #hud, body.scene #hud { display: none; }
  @media (max-width: 600px) { body.touch #hud { top: calc(56px + env(safe-area-inset-top, 0px)); } #hud .bar { width: 130px; } }`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'hud'; document.body.appendChild(root);
  // the corner panel sits above: the HUD goes under it
  const place = () => { const info = document.getElementById('info'); if (info && innerWidth > 600) root.style.top = (info.getBoundingClientRect().bottom + 6) + 'px'; };
  // ---- health bars
  const bars = new Map();
  const healthOn = () => CFG.health && gb.kit.health && gb.modules.health;
  function updateBars() {
    if (!healthOn()) { for (const [, b] of bars) b.el.remove(); bars.clear(); return; }
    const players = gb.character.ALL.filter((c) => c.player >= 0 && !c.ghost);
    for (const [c, b] of bars) if (!players.includes(c)) { b.el.remove(); bars.delete(c); }
    players.sort((a, b) => a.player - b.player).forEach((c) => {
      let b = bars.get(c);
      if (!b) { const el = document.createElement('div'); el.className = 'row'; el.innerHTML = '<span class="tag">P' + (c.player + 1) + '</span><div class="bar"><i></i><b></b></div>'; root.prepend(el); b = { el, fill: el.querySelector('i'), text: el.querySelector('b'), key: '' }; bars.set(c, b); }
      const H = gb.kit.health(c), key = H.hp + '/' + H.max + H.dead;
      if (key !== b.key) { b.key = key; b.fill.style.width = (100 * H.hp / H.max).toFixed(1) + '%'; b.text.textContent = H.dead ? 'down' : Math.ceil(H.hp) + ' / ' + H.max; }
      b.el.querySelector('.tag').style.display = players.length > 1 ? '' : 'none';
    });
  }
  // ---- damage numbers and bars over the hurt
  const NUMS = [], FOES = new Map(), tmp = new T.Vector3();
  const headOf = (c) => { const b = c.riding ? c.riding.creature : c.state; return tmp.set(b.pos.x, (b.visY !== undefined ? b.visY : b.pos.y) + (c.creature ? c.creature.cfg.height + 0.3 : 1.95 * (c.K || 1)), b.pos.z); };
  const toScreen = (v) => { const p = v.clone().project(camera); return p.z < 1 ? [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight] : null; };
  function number(c, text, kind) {
    if (!CFG.damageNumbers) return;
    const el = document.createElement('div'); el.className = 'hudnum' + (kind ? ' ' + kind : ''); el.textContent = text; document.body.appendChild(el);
    NUMS.push({ el, at: headOf(c).clone().add(new T.Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)), t: 0 });
  }
  gb.on('hurt', (c, amount) => {
    if (amount < 0.5) return;   // steady harm (fire) shows as a bar, not a cloud of numbers
    number(c, '-' + Math.round(amount), amount >= 20 ? 'big' : '');
    if (c.player < 0 && CFG.enemyBars) FOES.set(c, Object.assign(FOES.get(c) || {}, { t: 0 }));
  });
  gb.on('healed', (c, amount) => { if (amount >= 1) number(c, '+' + Math.round(amount), 'heal'); });
  function updateFloaters(dt) {
    for (let i = NUMS.length - 1; i >= 0; i--) {
      const n = NUMS[i]; n.t += dt; n.at.y += dt * 0.8;
      const s = toScreen(n.at);
      if (n.t > 1.1 || !s) { n.el.remove(); NUMS.splice(i, 1); continue; }
      n.el.style.opacity = String(Math.min(1, 2.2 - n.t * 2)); n.el.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + s[1].toFixed(0) + 'px) translate(-50%,-50%)';
    }
    for (const [c, f] of FOES) {
      f.t += dt;
      const H = healthOn() && !c.off ? gb.kit.health(c) : null, s = H && !H.dead && f.t < 4 ? toScreen(headOf(c)) : null;
      if (!f.el) { f.el = document.createElement('div'); f.el.className = 'hudfoe'; f.el.innerHTML = '<i></i>'; document.body.appendChild(f.el); }
      if (!s) { if (!H || H.dead || f.t >= 4 || c.off) { f.el.remove(); FOES.delete(c); } else f.el.style.display = 'none'; continue; }
      f.el.style.display = ''; f.el.firstChild.style.width = (100 * H.hp / H.max).toFixed(0) + '%';
      f.el.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + (s[1] - 8).toFixed(0) + 'px)';
    }
  }
  // ---- counters
  const COUNTERS = new Map();
  function counter(id, label, value) {
    let k = COUNTERS.get(id);
    if (value === null) { if (k) { k.el.remove(); COUNTERS.delete(id); } return; }
    if (!k) { const el = document.createElement('div'); el.className = 'counter'; root.appendChild(el); k = { el }; COUNTERS.set(id, k); }
    k.label = label; k.value = value; k.el.innerHTML = label + ' <em>' + value + '</em>';
    return value;
  }
  // ---- the objective arrow (a place a game points at), and the minimap
  let objective = null;
  const arrow = document.createElement('div'); arrow.id = 'hudarrow'; arrow.innerHTML = '<span></span><b></b>'; document.body.appendChild(arrow);
  function updateArrow() {
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!objective || !h) { arrow.style.display = 'none'; return; }
    const v = new T.Vector3(objective.at[0], (objective.at[1] || 0) + 1.5, objective.at[2]).project(camera);
    const on = v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.88;
    let x = v.x, y = v.y; if (v.z > 1) { x = -x; y = -y; }
    const k = Math.max(Math.abs(x) / 0.9, Math.abs(y) / 0.85, 1); x /= k; y /= k;
    arrow.style.display = 'block';
    arrow.style.left = ((x + 1) / 2 * innerWidth).toFixed(0) + 'px'; arrow.style.top = ((1 - y) / 2 * innerHeight).toFixed(0) + 'px';
    arrow.firstChild.style.transform = on ? 'rotate(180deg)' : 'rotate(' + (Math.atan2(x, y) * 180 / Math.PI).toFixed(0) + 'deg)';
    const p = h.state.pos;
    arrow.lastChild.textContent = (objective.label ? objective.label + ' · ' : '') + Math.round(Math.hypot(p.x - objective.at[0], p.z - objective.at[2])) + ' m';
  }
  const map = { on: !!CFG.minimap, cv: null, range: 40, size: 120 };
  function updateMinimap() {
    if (!map.on) { if (map.cv) { map.cv.remove(); map.cv = null; } return; }
    if (!map.cv) { map.cv = document.createElement('canvas'); map.cv.width = map.cv.height = map.size * 2; map.cv.style.width = map.cv.style.height = map.size + 'px'; root.appendChild(map.cv); }
    const g = map.cv.getContext('2d'), S = map.size * 2, h = gb.character.ALL.find((c) => c.player === 0); if (!h) return;
    const p = h.riding ? h.riding.creature.pos : h.state.pos, yaw = gb.camera.cam.yaw, k = S / 2 / map.range;
    g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); g.clip();
    g.translate(S / 2, S / 2); g.rotate(yaw - Math.PI);   // up on the map is where the camera looks
    const at = (x, z) => [(x - p.x) * k, (z - p.z) * k];
    g.fillStyle = 'rgba(190,196,204,.55)';
    for (const s of L.solids) {
      if (s.y1 - s.y0 < 0.6 || s.y1 < p.y - 6 || s.y0 > p.y + 6 || s.vehicle) continue;
      const [x0, z0] = at(s.x0, s.z0), [x1, z1] = at(s.x1, s.z1);
      if (Math.max(Math.abs(x0), Math.abs(x1), Math.abs(z0), Math.abs(z1)) > S) continue;
      g.fillRect(x0, z0, x1 - x0, z1 - z0);
    }
    g.fillStyle = 'rgba(63,143,181,.55)';
    for (const q of L.POOLS) { const [x0, z0] = at(q.x0, q.z0), [x1, z1] = at(q.x1, q.z1); g.fillRect(x0, z0, x1 - x0, z1 - z0); }
    const dot = (x, z, r, col) => { const [a, b] = at(x, z); g.fillStyle = col; g.beginPath(); g.arc(a, b, r, 0, Math.PI * 2); g.fill(); };
    for (const c of gb.character.ALL) {
      if (c.off || c.ghost || !c.state || c === h) continue;
      const b = c.riding ? c.riding.creature.pos : c.state.pos;
      const foe = c.crewMember || c.enemy, dead = healthOn() && gb.kit.health(c).dead;
      if (!dead) dot(b.x, b.z, c.player >= 0 ? 5 : 3.5, c.player >= 0 ? '#3d95ff' : foe ? '#ff5a52' : '#d8dde3');
    }
    const goal = objective ? objective.at : (gb.missions && gb.missions.MISSIONS.active && (() => { const m = gb.missions.MISSIONS.active, g2 = m.steps[m.step] && m.steps[m.step].goal; return g2 && (g2.reach || g2.at); })());
    if (goal) { const [a, b] = at(goal[0], goal[2]), d = Math.hypot(a, b), lim = S / 2 - 10, f = d > lim ? lim / d : 1; g.fillStyle = CFG.accent; g.beginPath(); g.arc(a * f, b * f, 6, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(S / 2, S / 2 - 9); g.lineTo(S / 2 - 6, S / 2 + 6); g.lineTo(S / 2 + 6, S / 2 + 6); g.closePath(); g.fill();   // you, facing up
  }
  gb.phase('ui', (dt) => { place(); updateBars(); updateFloaters(dt); updateArrow(); updateMinimap(); });
  return { counter, number,
    kit: {
      hudCounter: (id, label, value) => counter(id, label, value), hudObjective: (at, label) => { objective = at ? { at, label } : null; },
      hudMinimap: (on, range) => { map.on = on === undefined ? !map.on : !!on; if (range) map.range = range; return map.on; }, hudNumber: (c, text) => number(c || gb.hero.hero, text)
    } };
});

// ===== kits/economy  (src/kits/economy.js)
GB.layer = 'kits';
/* ECONOMY: money, a pouch of goods, pickups, shops, crafting and loot. On by default; a game tunes it in the game file:

     "economy": {
       "currency": "Coins", "start": 0, "magnet": 2.5,
       "goods":   { "potion": { "label": "Potion", "price": 10, "heal": 40, "color": "#ff5a7a" }, "herb": { "price": 2 } },
       "recipes": [ { "make": "potion", "from": { "herb": 2 }, "n": 1 } ],
       "loot":    { "grunt": [ { "what": "coin", "n": [2, 5] }, { "what": "potion", "chance": 0.2 } ] }
     }

   Goods are stackable things in the pouch (materials, potions, gems); items (bat, bow...) are the items kit's weapons
   and tools, and a shop or a pickup can hand those out too. A good with "heal" can be used (kit.useGood) to heal.
   Things:
     { "type": "pickup", "what": "coin" | a good | an item, "at": [x, y, z], "n": 1, "respawn": 0 }   walk over it
     { "type": "shop", "at": [x, y, z], "yaw": 0, "name": "Market", "sells": ["potion", "bat"], "buys": true }
     { "type": "workbench", "at": [x, y, z], "yaw": 0 }                                                crafting
   Enemies drop their kind's loot when they die (loot[kind], or the enemy kind's own "loot").
   kit.money(c), kit.earn(n, c), kit.spend(n, c) -> bool, kit.giveGood(name, n, c), kit.goods(c), kit.hasGood(name, n, c),
   kit.takeGood(name, n, c), kit.useGood(name, c), kit.buy(name, c), kit.sell(name, c), kit.craft(name, c),
   kit.canCraft(name, c), kit.recipes(), kit.defineGood(name, def), kit.dropLoot(table | [entries], pos), kit.pickup(what, x, y, z, n),
   kit.openShop(name), kit.openCrafting(). Events: 'money' (c, total, change), 'goods' (c, name, count), 'bought' (c, name),
   'sold' (c, name), 'crafted' (c, name), 'picked' (c, what, n). Money and goods of the players go into the save. */
GB.module('economy', { needs: ['character', 'level', 'render', 'sound', 'ui', 'hero', 'interact'], uses: ['missions', 'items', 'health', 'hud'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const CFG = Object.assign({ currency: 'Coins', start: 0, magnet: 2.5, goods: {}, recipes: [], loot: {} }, gb.config.economy || {});
  const GOODS = Object.assign({
    coin: { label: 'Coin', price: 1, color: '#ffd166' },
    gem: { label: 'Gem', price: 25, color: '#5ad1ff' },
    potion: { label: 'Potion', price: 12, heal: 40, color: '#ff5a7a' },
    herb: { label: 'Herb', price: 2, color: '#7fc23b' },
    scrap: { label: 'Scrap', price: 3, color: '#9aa3ab' }
  }, CFG.goods);
  const RECIPES = CFG.recipes.length ? CFG.recipes.slice() : [{ make: 'potion', from: { herb: 2 }, n: 1 }];
  const LOOT = Object.assign({
    grunt: [{ what: 'coin', n: [2, 5] }, { what: 'herb', chance: 0.3 }],
    archer: [{ what: 'coin', n: [3, 6] }, { what: 'scrap', chance: 0.4 }],
    brute: [{ what: 'coin', n: [6, 12] }, { what: 'gem', chance: 0.25 }, { what: 'potion', chance: 0.3 }],
    biter: [{ what: 'coin', n: [1, 3] }]
  }, CFG.loot);
  const label = (name) => (GOODS[name] && GOODS[name].label) || (name.charAt(0).toUpperCase() + name.slice(1));
  const isItem = (name) => !GOODS[name] && gb.items && gb.kit.itemTypes && gb.kit.itemTypes().includes(name);
  const heroOr = (c) => c || gb.hero.hero;

  // ---- the wallet and the pouch; the players' live in the save data so a save keeps them
  function purse(c) {
    if (c.player >= 0 && gb.missions) {
      const D = gb.missions.SAVE.data, E = D.economy || (D.economy = {});
      return E[c.player] || (E[c.player] = { money: CFG.start, goods: {} });
    }
    return c.purse || (c.purse = { money: 0, goods: {} });
  }
  if (!gb.missions) for (const c of gb.character.ALL) if (c.player >= 0) c.purse = { money: CFG.start, goods: {} };
  function showMoney() {
    const h = gb.hero.hero; if (!h || !gb.kit.hudCounter) return;
    if (!gb.config.economy && !purse(h).money && !showMoney.on) return;   // no wallet in the corner until there is money
    showMoney.on = true;
    gb.kit.hudCounter('money', CFG.currency, purse(h).money);
  }
  function earn(c, n) {
    const W = purse(c); W.money = Math.max(0, W.money + n);
    gb.emit('money', c, W.money, n); if (c === gb.hero.hero) showMoney();
    return W.money;
  }
  function spend(c, n) { if (purse(c).money < n) return false; earn(c, -n); return true; }
  function giveGood(c, name, n) {
    if (name === 'coin') return earn(c, n === undefined ? 1 : n);
    const G = purse(c).goods; G[name] = (G[name] || 0) + (n === undefined ? 1 : n);
    if (G[name] <= 0) delete G[name];
    gb.emit('goods', c, name, G[name] || 0);
    return G[name] || 0;
  }
  const count = (c, name) => purse(c).goods[name] || 0;
  function takeGood(c, name, n) { n = n === undefined ? 1 : n; if (count(c, name) < n) return false; giveGood(c, name, -n); return true; }
  function useGood(c, name) {
    const g = GOODS[name]; if (!g || !count(c, name)) return false;
    if (g.heal && gb.health) { const H = gb.health.hp(c); if (H.dead || H.hp >= H.max) return false; takeGood(c, name); gb.health.heal(c, g.heal); sfx('ring', 0.6, c.state.pos); return true; }
    if (g.use) { takeGood(c, name); gb.emit('usedGood', c, name); return true; }
    return false;
  }
  // gain anything: money, a good or an item
  function gain(c, what, n) {
    if (isItem(what)) { for (let i = 0; i < (n || 1); i++) gb.kit.give(what, false, c); }
    else giveGood(c, what, n === undefined ? 1 : n);
    gb.emit('picked', c, what, n || 1);
  }
  // ---- buying, selling, crafting
  const price = (name, sh) => (sh && sh.prices && sh.prices[name] !== undefined ? sh.prices[name] : GOODS[name] ? GOODS[name].price || 1 : (gb.config.economy && gb.config.economy.itemPrices && gb.config.economy.itemPrices[name]) || 20);
  function buy(c, name, sh) {
    const p = price(name, sh);
    if (!spend(c, p)) { if (c.player === 0) gb.ui.toast('Not enough ' + CFG.currency.toLowerCase()); return false; }
    gain(c, name, 1); sfx('ring', 0.7, c.state.pos); gb.emit('bought', c, name);
    return true;
  }
  function sell(c, name, sh) {
    if (!takeGood(c, name)) return false;
    earn(c, Math.max(1, Math.floor(price(name, sh) / 2))); gb.emit('sold', c, name);
    return true;
  }
  const recipe = (name) => RECIPES.find((r) => r.make === name);
  function canCraft(c, name) { const r = recipe(name); return !!r && Object.entries(r.from).every((q) => count(c, q[0]) >= q[1]); }
  function craft(c, name) {
    const r = recipe(name); if (!r || !canCraft(c, name)) return false;
    for (const q of Object.entries(r.from)) takeGood(c, q[0], q[1]);
    gain(c, r.make, r.n || 1); sfx('ring', 0.8, c.state.pos); gb.emit('crafted', c, name);
    if (c.player === 0) gb.ui.toast('Made ' + label(name));
    return true;
  }
  // ---- pickups: a coin spins, a good is a little box in its colour, an item lies as a crate
  const PICKUPS = [], GEO = { coin: new T.CylinderGeometry(0.16, 0.16, 0.04, 16), box: new T.BoxGeometry(0.26, 0.26, 0.26) };
  const MATS = {};
  const mat = (col) => MATS[col] || (MATS[col] = new T.MeshStandardMaterial({ color: new T.Color(col), emissive: new T.Color(col).multiplyScalar(0.25), roughness: 0.35, metalness: 0.2 }));
  function pickup(what, x, y, z, n, opts) {
    opts = opts || {};
    const coin = what === 'coin', g = GOODS[what];
    const m = new T.Mesh(coin ? GEO.coin : GEO.box, mat(coin ? '#ffd166' : g ? g.color || '#d0d4d8' : '#c28a4a'));
    if (coin) m.rotation.x = Math.PI / 2;
    const grp = new T.Group(); grp.add(m); grp.position.set(x, y + 0.5, z);
    grp.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; o.userData.dynamic = true; }); scene.add(grp);
    const p = { what, n: n || 1, g: grp, x, y, z, taken: false, respawn: opts.respawn || 0, t: 0, vel: opts.vel || null, age: 0, magnet: !!opts.vel };
    PICKUPS.push(p);
    return p;
  }
  function dropLoot(table, pos) {
    const list = Array.isArray(table) ? table : typeof table === 'string' ? (LOOT[table] || [{ what: table }]) : [];
    const out = [];
    for (const e of list) {
      if (e.chance !== undefined && Math.random() > e.chance) continue;
      let n = Array.isArray(e.n) ? e.n[0] + Math.floor(Math.random() * (e.n[1] - e.n[0] + 1)) : (e.n || 1);
      if (e.what === 'heart') { if (gb.health && gb.health.heart) gb.health.heart({ at: [pos.x, pos.y, pos.z], amount: e.amount || 20 }); continue; }
      const pieces = e.what === 'coin' ? Math.min(n, 6) : n, each = e.what === 'coin' ? Math.ceil(n / pieces) : 1;
      for (let i = 0; i < pieces; i++, n -= each) {
        const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 1.5;
        out.push(pickup(e.what, pos.x, pos.y, pos.z, Math.min(each, n), { vel: new T.Vector3(Math.cos(a) * s, 4 + Math.random() * 2, Math.sin(a) * s) }));
      }
    }
    return out;
  }
  gb.on('died', (c) => {
    if (!c.enemy || !c.state) return;
    const t = c.enemy.K && c.enemy.K.loot ? c.enemy.K.loot : LOOT[c.enemy.kind];
    if (t) dropLoot(t, c.state.pos);
  });
  gb.phase('react', (dt, t) => {
    const players = gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state && !(gb.health && gb.health.hp(c).dead));
    for (const p of PICKUPS) {
      if (p.taken) { if (p.respawn && (p.t += dt) > p.respawn) { p.taken = false; p.t = 0; p.g.visible = true; } continue; }
      p.age += dt;
      if (p.vel) {   // flung out of a fallen enemy: a hop and a bounce to rest
        p.vel.y -= 18 * dt; p.x += p.vel.x * dt; p.z += p.vel.z * dt; p.y += p.vel.y * dt;
        const gy = gb.level.groundAt(p.x, p.z, p.y + 0.5, 0, 1).y;
        if (p.y < gy) { p.y = gy; if (p.vel.y < -2) { p.vel.y *= -0.35; p.vel.x *= 0.5; p.vel.z *= 0.5; } else p.vel = null; }
      }
      p.g.position.set(p.x, p.y + 0.5 + (p.vel ? 0 : 0.08 * Math.sin(t * 3 + p.x)), p.z); p.g.rotation.y = t * 2.5;
      if (p.age < 0.4) continue;
      for (const c of players) {
        const b = c.riding ? c.riding.creature : c.state, d = Math.hypot(b.pos.x - p.x, b.pos.z - p.z);
        if (p.magnet && CFG.magnet && d < CFG.magnet && d > 0.3 && Math.abs(b.pos.y - p.y) < 2) { const k = Math.min(1, dt * 8 / d); p.x += (b.pos.x - p.x) * k; p.z += (b.pos.z - p.z) * k; p.y += (b.pos.y - p.y) * k; }
        if (d < 0.8 && Math.abs(b.pos.y - p.y) < 1.6) {
          gain(c, p.what, p.n); p.taken = true; p.g.visible = false;
          sfx('ring', p.what === 'coin' ? 0.5 : 0.8, b.pos);
          if (c.player === 0 && p.what !== 'coin') gb.ui.toast('+' + (p.n > 1 ? p.n + ' ' : '') + label(p.what));
          break;
        }
      }
    }
    for (let i = PICKUPS.length - 1; i >= 0; i--) { const p = PICKUPS[i]; if (p.taken && !p.respawn && !p.thing) { gb.render.dispose(p.g); PICKUPS.splice(i, 1); } }
  });
  // ---- shops and workbenches: a booth to walk up to; interact opens its sheet
  const SHOPS = [], wood = new T.MeshStandardMaterial({ color: 0x9a7048, roughness: 0.8 });
  function booth(s, top) {
    const [x, y, z] = s.at || [0, 0, 0], g = new T.Group();
    const desk = new T.Mesh(new T.BoxGeometry(2, 1, 0.8), wood); desk.position.y = 0.5; g.add(desk);
    if (top) {
      const awn = new T.Mesh(new T.BoxGeometry(2.2, 0.1, 1.2), new T.MeshStandardMaterial({ color: new T.Color(s.color || '#e2603b'), roughness: 0.7 })); awn.position.set(0, 2.3, -0.1); g.add(awn);
      for (const sx of [-1, 1]) { const post = new T.Mesh(new T.BoxGeometry(0.08, 2.3, 0.08), wood); post.position.set(sx * 0.95, 1.15, -0.3); g.add(post); }
    } else { const vice = new T.Mesh(new T.BoxGeometry(0.3, 0.25, 0.3), mat('#5d646c')); vice.position.set(0.6, 1.12, 0); g.add(vice); }
    g.position.set(x, y, z); g.rotation.y = s.yaw || 0;
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); scene.add(g);
    const fx = Math.sin(s.yaw || 0), fz = Math.cos(s.yaw || 0), hw = Math.abs(fz) * 1 + Math.abs(fx) * 0.4, hd = Math.abs(fx) * 1 + Math.abs(fz) * 0.4;
    const solid = { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, y0: y, y1: y + 1, ramp: null, climb: false };
    gb.level.solids.push(solid);
    const S = { spec: s, g, solid, name: s.name || (top ? 'Shop' : 'Workbench'), sells: s.sells || Object.keys(GOODS).filter((k) => k !== 'coin'), buys: s.buys !== false, prices: s.prices, craft: !top };
    S.it = gb.interact.add({ name: S.name, pos: () => ({ x: x + fx * 0.9, y: y + 0.9, z: z + fz * 0.9 }), radius: 1.8, facing: false, prompt: () => (top ? 'Shop: ' + S.name : 'Craft'), use: (c) => { if (c.player === 0) open(S); } });
    SHOPS.push(S);
    return S;
  }
  const sheet = gb.ui.sheet('shopSheet', 'Shop', () => render());
  let cur = null;
  function open(S) { cur = S; sheet.el.querySelector('h1').textContent = S.craft ? 'Crafting' : S.name; sheet.open(); }
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    const h = gb.hero.hero, W = purse(h), out = [];
    out.push('<p class="note">' + esc(CFG.currency) + ': <b>' + W.money + '</b>' + Object.entries(W.goods).map((q) => ' · ' + esc(label(q[0])) + ' ' + q[1]).join('') + '</p>');
    if (cur && !cur.craft) {
      out.push('<div class="row">' + cur.sells.map((n) => '<button type="button" data-a="buy" data-n="' + esc(n) + '"' + (W.money < price(n, cur) ? ' disabled' : '') + '>' + esc(label(n)) + ' · ' + price(n, cur) + '</button>').join('') + '</div>');
      const own = Object.keys(W.goods).filter((n) => GOODS[n]);
      if (cur.buys && own.length) out.push('<p class="note">Sell</p><div class="row">' + own.map((n) => '<button type="button" data-a="sell" data-n="' + esc(n) + '">' + esc(label(n)) + ' · ' + Math.max(1, Math.floor(price(n, cur) / 2)) + '</button>').join('') + '</div>');
    } else {
      out.push('<div class="row">' + RECIPES.map((r) => '<button type="button" data-a="craft" data-n="' + esc(r.make) + '"' + (canCraft(h, r.make) ? '' : ' disabled') + '>' + esc(label(r.make)) + ' ← ' + Object.entries(r.from).map((q) => q[1] + ' ' + esc(label(q[0]))).join(' + ') + '</button>').join('') + '</div>');
    }
    const usable = Object.keys(W.goods).filter((n) => GOODS[n] && (GOODS[n].heal || GOODS[n].use));
    if (usable.length) out.push('<p class="note">Use</p><div class="row">' + usable.map((n) => '<button type="button" data-a="use" data-n="' + esc(n) + '">' + esc(label(n)) + '</button>').join('') + '</div>');
    sheet.body.innerHTML = out.join('');
  }
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const h = gb.hero.hero, a = el.dataset.a, n = el.dataset.n;
    if (a === 'buy') buy(h, n, cur); if (a === 'sell') sell(h, n, cur); if (a === 'craft') craft(h, n); if (a === 'use') useGood(h, n);
    render();
  });
  const removeBooth = (S) => { gb.interact.remove(S.it); const k = gb.level.solids.indexOf(S.solid); if (k >= 0) gb.level.solids.splice(k, 1); const i = SHOPS.indexOf(S); if (i >= 0) SHOPS.splice(i, 1); gb.render.dispose(S.g); };
  gb.thing('pickup', { label: 'Pickup', fields: { what: ['coin', ...Object.keys(GOODS).filter((k) => k !== 'coin')] }, place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; const p = pickup(s.what || 'coin', x, y, z, s.n, { respawn: s.respawn }); p.thing = true; return p; },
    remove: (p) => { const i = PICKUPS.indexOf(p); if (i >= 0) PICKUPS.splice(i, 1); gb.render.dispose(p.g); } });
  gb.thing('shop', { label: 'Shop', place: (s) => booth(s, true), remove: removeBooth });
  gb.thing('workbench', { label: 'Workbench', place: (s) => booth(s, false), remove: removeBooth });
  gb.on('load', () => showMoney());
  gb.phase('ui', () => { if (!showMoney.done && gb.hero.hero) { showMoney.done = true; showMoney(); } });
  return { GOODS, RECIPES, LOOT, PICKUPS, SHOPS, purse, earn, spend, gain, dropLoot,
    kit: {
      money: (c) => purse(heroOr(c)).money, earn: (n, c) => earn(heroOr(c), n), spend: (n, c) => spend(heroOr(c), n),
      giveGood: (name, n, c) => giveGood(heroOr(c), name, n), goods: (c) => Object.assign({}, purse(heroOr(c)).goods),
      hasGood: (name, n, c) => count(heroOr(c), name) >= (n === undefined ? 1 : n), takeGood: (name, n, c) => takeGood(heroOr(c), name, n),
      useGood: (name, c) => useGood(heroOr(c), name), buy: (name, c) => buy(heroOr(c), name, cur), sell: (name, c) => sell(heroOr(c), name, cur),
      craft: (name, c) => craft(heroOr(c), name), canCraft: (name, c) => canCraft(heroOr(c), name), recipes: () => RECIPES.map((r) => Object.assign({}, r)),
      addRecipe: (r) => { RECIPES.push(r); return r; }, defineGood: (name, def) => (GOODS[name] = Object.assign({ label: label(name), price: 1 }, def)),
      lootTable: (kind, list) => { LOOT[kind] = list; }, dropLoot: (table, pos) => dropLoot(table, pos || heroOr().state.pos).length,
      pickup: (what, x, y, z, n) => { const p = pickup(what, x, y, z, n); p.thing = true; return p; }, pickups: () => PICKUPS.filter((p) => !p.taken).map((p) => ({ what: p.what, n: p.n, at: [p.x, p.y, p.z] })),
      openShop: (name) => { const S = SHOPS.find((q) => !q.craft && (!name || q.name === name)); if (S) open(S); return !!S; },
      openCrafting: () => { open(SHOPS.find((q) => q.craft) || { craft: true, name: 'Crafting' }); }, closeShop: () => sheet.close()
    } };
});

// ===== kits/enemies  (src/kits/enemies.js)
GB.layer = 'kits';
/* ENEMIES: a general enemy kit for any game. Kinds are data in the game file; enemies are things:

     "enemies": { "grunt": { "body": "man", "colors": { "spine": "#c0503a" }, "sight": 18, "fov": 120, "hearing": 12,
                             "attack": "melee" | "ranged" | "charge" | "bite", "damage": 12, "reach": 1.6, "windup": 0.45,
                             "speed": 1, "health": 40, "flee": 0.25, "group": "camp", "item": "baton" } }
     { "type": "enemy", "kind": "grunt", "at": [x, y, z], "route": [[x, z], ...], "area": [x0, z0, x1, z1], "post": true }
       route: patrols it · area: wanders in it · post: stands guard where it is (and turns to look round)
     A kind can be a creature: "species": "spider" (its bite lunges and knocks).

   Senses: sight (range, a cone, a clear line), hearing (noise: running, hard landings, fights, kit.noise(at, loud)), and
   being hit. Seen: it goes on alert (a "!") and raises the alarm in its group within 30 m. Lost: it searches where
   you were last seen ("?"), then goes back. Fighting: at most two attack at once (per group); the rest circle at a
   distance and wait their turn. melee: a telegraphed swing (wind-up, then the hit) · ranged: lobs a stone from range
   and keeps its distance · charge: a running ram that flings · bite: a lunge. Hurt below its flee share of health
   (with kits/health), it runs, then comes back. Events: 'enemyAlert' (c), 'enemyAttack' (c, kind), 'enemyLost' (c). */
GB.module('enemies', { needs: ['character', 'motion', 'level', 'sound', 'render', 'ui', 'hero'], uses: ['health', 'items', 'cast'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const KINDS = Object.assign({
    grunt: { body: 'man', colors: { spine: 0xc0503a }, sight: 18, fov: 120, hearing: 12, attack: 'melee', damage: 12, reach: 1.6, windup: 0.45, speed: 1, health: 40, flee: 0 },
    archer: { body: 'woman', colors: { spine: 0x7a5ac0 }, sight: 24, fov: 110, hearing: 10, attack: 'ranged', damage: 10, reach: 14, windup: 0.6, speed: 0.9, health: 30, flee: 0.3 },
    brute: { body: 'man', height: 2.1, build: 1.4, colors: { spine: 0x5d646c }, sight: 14, fov: 100, hearing: 10, attack: 'charge', damage: 25, reach: 2, windup: 0.7, speed: 0.8, health: 90, flee: 0 },
    biter: { species: 'spider', sight: 12, fov: 200, hearing: 14, attack: 'bite', damage: 10, reach: 1.6, windup: 0.35, speed: 1, health: 25, flee: 0.4 }
  }, gb.config.enemies || {});
  const ENEMIES = [], STONES = [], NOISES = [];
  const healthOn = () => !!(gb.modules.health && gb.health);
  const targets = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state && !(healthOn() && gb.health.hp(c).dead));
  const posOf = (c) => (c.riding ? c.riding.creature.pos : c.state.pos);
  const mark = (c, text) => gb.character.say(c, text);
  function noise(at, loud) { NOISES.push({ at: at.clone ? at.clone() : new T.Vector3(at[0], at[1], at[2]), loud: loud || 10, t: 0 }); }
  // Players make noise: running, hard landings, fights.
  gb.on('landed', (c, impact) => { if (c.player >= 0 && impact > 6) noise(c.state.pos, impact); });
  gb.on('struck', (c) => { noise(c.state.pos, 12); if (c.enemy) hostile(c); });
  gb.on('hurt', (c) => { if (c.enemy) hostile(c); });   // hurt any way at all: it turns on the nearest player
  // ---- seeing and hearing
  function sense(c, dt) {
    const E = c.enemy, K = E.K, P = c.state;
    E.losT -= dt;
    if (E.losT <= 0) {
      E.losT = 0.2; E.sees = null;
      const eye = new T.Vector3(P.pos.x, P.pos.y + (c.creature ? c.creature.cfg.height : 1.6), P.pos.z);
      let bd = K.sight;
      for (const h of targets()) {
        const hp = posOf(h), tp = new T.Vector3(hp.x, hp.y + 1, hp.z), d = eye.distanceTo(tp);
        if (d > bd) continue;
        const ang = Math.atan2(tp.x - eye.x, tp.z - eye.z) - P.yaw, cos = Math.cos(Math.atan2(Math.sin(ang), Math.cos(ang)));
        const inCone = E.mode !== 'patrol' && E.mode !== 'guard' && E.mode !== 'wander' ? true : cos > Math.cos((K.fov || 120) * Math.PI / 360) || d < 3;
        if (inCone && L.lineClear(eye, tp)) { bd = d; E.sees = h; }
      }
    }
    if (E.sees) { E.target = E.sees; E.lastSeen.copy(posOf(E.sees)); E.unseen = 0; if (isCalm(E)) alert(c); return; }
    // hearing
    for (const n of NOISES) if (n.t < 0.1 && isCalm(E) && n.at.distanceTo(P.pos) < K.hearing * Math.min(2, n.loud / 10)) { E.lastSeen.copy(n.at); E.mode = 'search'; E.t = 0; mark(c, '?'); }
    if (E.mode === 'chase') { E.unseen += dt; if (E.unseen > 4) { E.mode = 'search'; E.t = 0; mark(c, '?'); gb.emit('enemyLost', c); } }
  }
  const isCalm = (E) => E.mode === 'patrol' || E.mode === 'guard' || E.mode === 'wander' || E.mode === 'search';
  function alert(c) {
    const E = c.enemy; E.mode = 'alert'; E.t = 0; mark(c, '!'); sfx('whistle', 0.5, c.state.pos); gb.emit('enemyAlert', c);
    for (const o of ENEMIES) {   // the alarm: its group, within 30 m
      const F = o.enemy;
      if (o === c || o.off || F.dead || F.group !== E.group || o.state.pos.distanceTo(c.state.pos) > 30) continue;
      if (isCalm(F)) { F.mode = 'alert'; F.t = 0; F.target = E.target; F.lastSeen.copy(E.lastSeen); }
    }
  }
  function hostile(c) {
    const E = c.enemy; if (E.dead) return;
    const near = targets().sort((a, b) => posOf(a).distanceTo(c.state.pos) - posOf(b).distanceTo(c.state.pos))[0];
    if (near && isCalm(E)) { E.target = near; E.lastSeen.copy(posOf(near)); alert(c); }
  }
  // ---- the brain
  const groupAttackers = (g) => ENEMIES.filter((o) => !o.off && o.enemy.group === g && o.enemy.atk).length;
  function brain(c, dt) {
    const E = c.enemy, K = E.K, I = c.intent, P = c.state, sp = K.speed || 1;
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined;
    if (E.dead || c.rd.on || (P.act && /bonk|stumble|dazed|netted/.test(P.act.type))) { E.atk = null; return; }
    E.t += dt;
    sense(c, dt);
    const go = (x, z, s) => { const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) return d; I.wx = dx / d * s; I.wz = dz / d * s; return d; };
    if (healthOn() && K.flee > 0 && E.mode !== 'flee' && E.target) { const H = gb.health.hp(c); if (H.hp < H.max * K.flee && !E.fled) { E.mode = 'flee'; E.t = 0; E.fled = true; E.atk = null; mark(c, '!!'); } }
    switch (E.mode) {
      case 'patrol': { if (!E.route.length) { E.mode = 'guard'; break; } const [x, z] = E.route[E.wp]; if (go(x, z, 0.35 * sp) < 0.5) { E.wp = (E.wp + 1) % E.route.length; } return; }
      case 'wander': {
        if (!E.goal || E.t > 8) { const a = E.area; E.goal = [lerp(a[0], a[2], Math.random()), lerp(a[1], a[3], Math.random())]; E.t = 0; }
        if (go(E.goal[0], E.goal[1], 0.3 * sp) < 0.6) E.goal = null; return;
      }
      case 'guard': P.yaw = E.home.yaw + 0.6 * Math.sin(E.t * 0.4); return;   // stands its post, looking round
      case 'alert': { const lp = E.lastSeen; P.yaw = Math.atan2(lp.x - P.pos.x, lp.z - P.pos.z); if (E.t > 0.5) { E.mode = E.target ? 'chase' : 'search'; E.t = 0; } return; }
      case 'search': {
        if (go(E.lastSeen.x, E.lastSeen.z, 0.6 * sp) > 1.2 && E.t < 10) return;
        P.yaw += dt * 1.5;
        if (E.t > 13) { E.mode = E.calm; E.t = 0; E.target = null; }   // back to what it was doing
        return;
      }
      case 'flee': {
        const h = E.target ? posOf(E.target) : E.lastSeen, dx = P.pos.x - h.x, dz = P.pos.z - h.z, d = Math.hypot(dx, dz) || 1;
        I.wx = dx / d * sp; I.wz = dz / d * sp; I.sprint = true;
        if (E.t > 5) { E.mode = 'chase'; E.t = 0; }
        return;
      }
    }
    // chase and fight
    const h = E.target;
    if (!h || h.off || (healthOn() && gb.health.hp(h).dead)) { E.mode = 'search'; E.t = 0; E.atk = null; return; }
    const hp = posOf(h), dx = hp.x - P.pos.x, dz = hp.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    if (E.atk) return attack(c, dt, h, d, dx, dz);
    E.cool -= dt;
    const ranged = K.attack === 'ranged', want = ranged ? K.reach * 0.6 : K.reach * 0.8;
    const myTurn = groupAttackers(E.group) < 2 && E.cool <= 0;
    if (ranged) {
      if (d < 4) { I.wx = -dx / d * sp; I.wz = -dz / d * sp; I.sprint = true; return; }   // too close: back off
      if (d < K.reach && myTurn && E.sees) { E.atk = { t: 0 }; P.yaw = Math.atan2(dx, dz); return; }
      if (d > want) { I.wx = dx / d * sp * 0.8; I.wz = dz / d * sp * 0.8; }
      return;
    }
    if (d < K.reach + (K.attack === 'charge' ? 5 : 0.2) && myTurn) { E.atk = { t: 0 }; P.yaw = Math.atan2(dx, dz); return; }
    if (!myTurn && d < 5) {   // not its turn: circle round at a distance
      const tx = -dz / d * E.side, tz = dx / d * E.side, out = d < 3.2 ? -0.6 : d > 4.2 ? 0.6 : 0;
      I.wx = (tx + dx / d * out) * 0.5 * sp; I.wz = (tz + dz / d * out) * 0.5 * sp; P.yaw = Math.atan2(dx, dz); return;
    }
    I.wx = dx / d * sp; I.wz = dz / d * sp; I.sprint = d > 5;
    const moved = Math.hypot(P.vel.x, P.vel.z);
    E.stuckT = moved < 0.4 ? (E.stuckT || 0) + dt : 0;
    if (E.stuckT > 0.5 && P.grounded) { I.jump = true; E.stuckT = 0; }
  }
  // A telegraphed attack: the wind-up (you can see it coming), then it lands; then a moment before the next.
  function attack(c, dt, h, d, dx, dz) {
    const E = c.enemy, K = E.K, A = E.atk, P = c.state, cr = c.creature;
    A.t += dt;
    if (K.attack !== 'charge' || !A.done) P.yaw = Math.atan2(dx, dz);
    const hit = (force, heavy) => {
      if ((h.combat && h.combat.invuln > 0)) return;
      if (healthOn()) gb.health.damage(h, K.damage, c);
      if (h.creature) M.ragdoll(h, dx / d * force, heavy ? 4 : 2, dz / d * force); else if (heavy) M.ragdoll(h, dx / d * force, 4, dz / d * force, 3); else M.stumble(h, 'shove', dx / d, dz / d, 2);
      if (healthOn() && h.hp) h.hp.inv = Math.max(h.hp.inv, 0.6);
    };
    if (A.t >= K.windup && !A.done) {
      A.done = true; gb.emit('enemyAttack', c, K.attack);
      if (K.attack === 'ranged') {
        const from = new T.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z), to = posOf(h).clone().add(new T.Vector3(0, 1, 0));
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.clone().sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;
        const m = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshStandardMaterial({ color: 0x8a8f96 })); m.castShadow = true; m.userData.noBatch = true; scene.add(m);
        STONES.push({ m, pos: from, vel: v, t: 0, by: c }); sfx('throw', 0.8, P.pos);
      } else if (K.attack === 'charge') { A.charge = 0.6; sfx('whoosh', 1, P.pos); }
      else if (K.attack === 'bite' && cr) { cr.vel.x += dx / d * 7; cr.vel.z += dz / d * 7; cr.vel.y = 3; cr.grounded = false; A.lunge = 0.5; sfx('hiss', 1, P.pos); }
      else if (d < K.reach + 0.5) { hit(5, false); sfx('whoosh', 0.8, P.pos); } else sfx('whoosh', 0.5, P.pos);
    }
    if (A.charge > 0) {   // the ram: straight at where she was, flinging what it meets
      A.charge -= dt; c.intent.world = true; c.intent.wx = Math.sin(P.yaw); c.intent.wz = Math.cos(P.yaw); c.intent.sprint = true;
      if (d < 1.4 && !A.landed) { A.landed = true; hit(10, true); sfx('thunk', 1, P.pos); }
    }
    if (A.lunge > 0) { A.lunge -= dt; if (d < 1.2 && !A.landed) { A.landed = true; hit(4, false); } }
    if (A.t > K.windup + 0.8) { E.atk = null; E.cool = 0.6 + Math.random() * 0.8; }
  }
  // ---- stones, noises, the dead
  gb.phase('react', (dt) => {
    for (let i = NOISES.length - 1; i >= 0; i--) if ((NOISES[i].t += dt) > 0.2) NOISES.splice(i, 1);
    for (const c of targets()) { const P = c.state; if (!c.creature && Math.hypot(P.vel.x, P.vel.z) > 6 && P.grounded && Math.random() < dt * 4) noise(P.pos, 6); }   // running is heard
    for (let i = STONES.length - 1; i >= 0; i--) {
      const s = STONES[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      let done = s.t > 3 || s.pos.y < L.groundAt(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.05, 0.3).y;
      for (const h of targets()) {
        const p = posOf(h);
        if (done || Math.hypot(p.x - s.pos.x, p.z - s.pos.z) > 0.5 || s.pos.y < p.y || s.pos.y > p.y + 1.9) continue;
        if (h.combat && h.combat.invuln > 0) { done = true; continue; }
        const l = Math.hypot(s.vel.x, s.vel.z) || 1;
        if (healthOn()) gb.health.damage(h, s.by.enemy.K.damage, s.by);
        M.stumble(h, 'shove', s.vel.x / l, s.vel.z / l, 1.5); sfx('bonk', 0.8, p); done = true;
      }
      if (done) { gb.render.dispose(s.m); STONES.splice(i, 1); }
    }
  });
  gb.on('died', (c) => { if (c.enemy) { c.enemy.dead = true; c.enemy.atk = null; } });
  gb.on('revived', (c) => { if (c.enemy) { c.enemy.dead = false; c.enemy.mode = c.enemy.calm; } });
  // ---- making one
  function makeEnemy(s) {
    const K = Object.assign({}, KINDS[s.kind] || KINDS.grunt, s.override || {}), at = s.at || [0, 0, 0];
    const body = K.species ? { species: K.species, size: K.size || 1, health: K.health } : { body: K.body || 'man', colors: K.colors, health: K.health };
    if (!K.species) { if (K.height) body.height = K.height; if (K.build) body.build = K.build; }
    const c = gb.character.make({ name: s.name || (s.kind || 'grunt'), body, colors: K.colors, at, yaw: s.yaw || 0, brain });
    const calm = s.route && s.route.length > 1 ? 'patrol' : s.area ? 'wander' : 'guard';
    c.enemy = { kind: s.kind || 'grunt', K, mode: calm, calm, t: 0, route: s.route || [], wp: 0, area: s.area || [at[0] - 6, at[2] - 6, at[0] + 6, at[2] + 6], home: { yaw: s.yaw || 0 },
      group: s.group || K.group || 'all', losT: 0, sees: null, target: null, unseen: 0, lastSeen: new T.Vector3(), atk: null, cool: 0, side: Math.random() < 0.5 ? 1 : -1, dead: false };
    if (K.item && gb.items) gb.kit.give(K.item, true, c);
    ENEMIES.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = ENEMIES.indexOf(c); if (i >= 0) ENEMIES.splice(i, 1); });
  gb.thing('enemy', { label: 'Enemy', fields: { kind: Object.keys(KINDS) }, place: (s) => makeEnemy(s), remove: (c) => gb.character.remove(c) });
  // Enemies' wind-up: the arm drawn back (people) before the swing or throw.
  M.afterPose((c) => {
    const E = c.enemy; if (!E || !E.atk || E.atk.done || c.creature) return;
    const k = clamp(E.atk.t / E.K.windup, 0, 1), N = c.nodes;
    N.shoulderR.rotation.set(-2.4 * k, 0, -0.3 * k); N.elbowR.rotation.x = -0.4 * k;
    if (E.K.attack === 'charge') { N.pelvis.rotation.x += 0.4 * k; N.spine2.rotation.x += 0.3 * k; }
  });
  return { ENEMIES, KINDS, noise,
    kit: {
      enemy: (kind, x, z, opts) => gb.kit.place(Object.assign({ type: 'enemy', kind, at: [x, 0, z] }, opts || {})),
      enemies: () => ENEMIES.filter((c) => !c.off).map((c) => ({ name: c.name, kind: c.enemy.kind, mode: c.enemy.mode, attacking: !!c.enemy.atk, dead: c.enemy.dead, c })),
      enemyKind: (name, def) => { if (def) KINDS[name] = Object.assign({}, KINDS.grunt, def); return KINDS[name]; },
      noise: (at, loud) => noise(Array.isArray(at) ? new T.Vector3(...at) : at, loud)
    } };
});

// ===== kits/forms  (src/kits/forms.js)
GB.layer = 'kits';
/* FORMS: shapeshifting (from greybox v22). A person turns into a creature (the Shiba, spider, rat, snake, eagle or
   giant flying ocelot) and back. The skeleton reshapes in place: every joint of the old skeleton slides to a matching
   joint of the new one (heads to heads, arms to front legs or wings, legs to legs, spines and tails to spines and tails,
   left to left), the new bones stretching as they go, while she keeps moving. What she carries drops in a pile; back
   as herself nearby, she picks it up again.
     N / hold LB / Transform: the next form · U: back to herself
   A design's moves.forms lists the forms it may take (all of them if it doesn't say); the game file's forms limits
   the whole game. */
GB.module('forms', { needs: ['character', 'creatures', 'motion', 'sound', 'render', 'ui', 'input', 'camera'], uses: ['props'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const ORDER = ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'];
  const NAME = { human: 'yourself again', shiba: 'a Shiba', spider: 'a giant spider', rat: 'a rat', snake: 'a snake', eagle: 'an eagle', ocelot: 'a giant flying ocelot' };
  const REGION_FALLBACK = { wing: ['arm', 'body'], arm: ['body'], leg: ['body'], tail: ['body'], head: ['body'], body: ['head'] };
  function regionOf(n) {
    if (/head|skull|neck|jaw|ear|beak|chelicera|fang|palp|tongue|snout|whisker|nose/i.test(n)) return 'head';
    if (/tail/i.test(n)) return 'tail';
    if (/wing|primary|secondary|alula/i.test(n)) return 'wing';
    if (/^leg[12]|clavicle|shoulder|elbow|forearm|wrist|hand|index|middle|ring|pinky|thumb|scapula|front|dewclaw/i.test(n)) return 'arm';
    if (/^leg[34]|pelvisSide|hip|knee|ankle|foot|toe|hock|hind|hallux/i.test(n)) return 'leg';
    return 'body';
  }
  const SIDE_COL = { '0': new T.Color(0xffb020), '1': new T.Color(0x3d95ff), '-1': new T.Color(0xff5a52) };
  // Every joint of a character's skeleton as posed now: world position, side, size, parent, body region.
  function snapshot(c) {
    c.rig.updateMatrixWorld(true);
    const info = Object.fromEntries(c.spec.defs.map((d) => [d.name, d]));
    return c.jointList.map((j) => { const d = info[j.name] || {}; return { name: j.name, parent: d.parent, side: d.side || 0, r: (d.r || 0.02) * (c.creature ? 1 : c.scale) * (c.creature && c.bodyCfg.size ? c.bodyCfg.size : 1), region: regionOf(j.name), pos: new T.Vector3().setFromMatrixPosition(j.matrixWorld) }; });
  }
  function normalise(list, yaw, origin) {   // positions in the body's own frame, scaled to a 0..1 box
    const c = Math.cos(-yaw), sn = Math.sin(-yaw), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const q of list) {
      const x = q.pos.x - origin.x, z = q.pos.z - origin.z;
      q.n = [x * c + z * sn, q.pos.y - origin.y, -x * sn + z * c];
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q.n[k]); hi[k] = Math.max(hi[k], q.n[k]); }
    }
    for (const q of list) q.n = q.n.map((v, k) => (v - lo[k]) / Math.max(1e-3, hi[k] - lo[k]));
    return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  }
  function bestMatch(q, pool) {
    let cands = pool.filter((o) => o.region === q.region);
    for (const fb of REGION_FALLBACK[q.region]) { if (cands.length) break; cands = pool.filter((o) => o.region === fb); }
    if (!cands.length) cands = pool;
    const same = cands.filter((o) => o.side === q.side || o.side === 0 || q.side === 0);
    if (same.length) cands = same;
    let best = cands[0], bd = Infinity;
    for (const o of cands) { const d = (o.n[0] - q.n[0]) ** 2 + (o.n[1] - q.n[1]) ** 2 + (o.n[2] - q.n[2]) ** 2; if (d < bd) { bd = d; best = o; } }
    return best;
  }
  // Stand a freshly built skeleton up at rest where the character is, so its joints can be measured.
  function standAtRest(c) {
    const P = c.state;
    if (c.creature) { const cr = c.creature; cr.root.position.set(P.pos.x, P.visY + cr.cfg.pivot, P.pos.z); cr.root.rotation.set(0, P.yaw, 0); cr.body.position.y = -cr.cfg.pivot; }
    else { c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0); c.nodes.pelvis.position.y = 1.0; }
  }
  const MORPH_TIME = 0.6;
  const ballGeo = new T.SphereGeometry(1, 10, 8), boneGeo = new T.CylinderGeometry(1, 1, 1, 6), UP = new T.Vector3(0, 1, 0);
  const allowed = (c) => {
    const game = gb.config.forms, mine = c.moves && c.moves.forms;
    return ORDER.filter((f) => (!game || game.includes(f)) && (!mine || mine.includes(f)) && !(c.locked && c.locked.has('form:' + f)));   // locked: kits/abilities
  };
  const formOf = (c) => (c.creature ? c.creature.id : 'human');
  function transform(c, form) {
    if (c.morph || formOf(c) === form || c.rd.on) return false;
    if (c.jammed) { if (c.player === 0) gb.ui.toast('Jammed!'); return false; }   // a crew jammer (kits/crew) blocks it
    if (form !== 'human' && !allowed(c).includes(form)) return false;
    if (!c.formHome) c.formHome = Object.assign({}, c.bodyCfg);   // her own body, to come back to
    const P = c.state, pos = P.pos.clone(), yaw = P.yaw, from = formOf(c);
    const A = snapshot(c);
    gb.emit('transform', c, form);
    const cfg = form === 'human' ? c.formHome : { species: form, colors: c.formHome.colors, name: c.formHome.name };
    if (c.state.carry && gb.props) gb.props.drop(c, false);
    gb.character.rebuild(c, cfg, cfg.colors);
    standAtRest(c);
    const B = snapshot(c);
    c.rig.visible = false; if (c.creature && c.creature.membrane) c.creature.membrane.visible = false;
    const size = Math.max(normalise(A, yaw, pos), normalise(B, yaw, pos), 0.4);
    const pairs = [], used = new Set();
    for (const a of A) { const b = bestMatch(a, B); used.add(b); pairs.push([a, b]); }
    for (const b of B) if (!used.has(b)) pairs.push([bestMatch(b, A), b]);
    const srcIdx = {}, tgtIdx = {};
    pairs.forEach(([a, b], i) => { if (i < A.length && srcIdx[a.name] === undefined) srcIdx[a.name] = i; if (tgtIdx[b.name] === undefined) tgtIdx[b.name] = i; });
    const srcLinks = [], tgtLinks = [];
    A.forEach((a, i) => { if (a.parent && srcIdx[a.parent] !== undefined) srcLinks.push([i, srcIdx[a.parent]]); });
    B.forEach((b) => { if (b.parent && tgtIdx[b.parent] !== undefined) tgtLinks.push([tgtIdx[b.name], tgtIdx[b.parent]]); });
    const boneSet = (links, fade) => { const im = new T.InstancedMesh(boneGeo, new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55, transparent: fade, opacity: 1 }), Math.max(1, links.length)); im.frustumCulled = false; im.castShadow = true; scene.add(im); return im; };
    const mesh = new T.InstancedMesh(ballGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), pairs.length);
    mesh.frustumCulled = false; mesh.castShadow = true; scene.add(mesh);
    c.morph = { t: 0, from, to: form, pairs, mesh, size, srcLinks, tgtLinks, srcLines: boneSet(srcLinks, true), tgtLines: boneSet(tgtLinks, false), start: pos, yaw0: yaw,
      pts: pairs.map(() => new T.Vector3()), rad: pairs.map(() => 0.01), cracked: false };
    sfx('crack', 1, pos); sfx('creak', 0.9, pos);
    if (c.player === 0) gb.camera.shake(0.08);
    if (c.player >= 0) gb.ui.toast('You are ' + NAME[form]);
    return true;
  }
  const mP = new T.Vector3(), mM = new T.Matrix4(), mQ = new T.Quaternion(), mS = new T.Vector3(), mC = new T.Color(), mD = new T.Vector3(), turn = new T.Quaternion();
  function stepMorph(c, dt) {
    const m = c.morph, spread = 0.1, travel = MORPH_TIME - spread, P = c.state;
    m.t += dt;
    turn.setFromAxisAngle(UP, P.yaw - m.yaw0);
    let done = true;
    m.pairs.forEach(([a, b], i) => {
      const k = clamp((m.t - (1 - a.n[1]) * spread) / travel, 0, 1), e = smooth(k), strain = Math.sin(Math.PI * e);   // the head end goes a touch first
      if (k < 1) done = false;
      mP.lerpVectors(a.pos, b.pos, e);
      mP.x += Math.sin(m.t * 61 + i) * m.size * 0.004 * strain; mP.y += Math.sin(m.t * 53 + i * 1.7) * m.size * 0.004 * strain;   // a strained tremor
      mP.sub(m.start).applyQuaternion(turn).add(mD.set(P.pos.x, P.visY, P.pos.z));   // carried along as she moves
      m.pts[i].copy(mP);
      const r = lerp(a.r, b.r, e) * (1 + 0.25 * strain);
      m.rad[i] = r;
      m.mesh.setMatrixAt(i, mM.compose(mP, mQ.identity(), mS.set(r, r, r)));
      m.mesh.setColorAt(i, mC.copy(SIDE_COL[a.side] || SIDE_COL['0']).lerp(SIDE_COL[b.side] || SIDE_COL['0'], e));
    });
    m.mesh.instanceMatrix.needsUpdate = true;
    if (m.mesh.instanceColor) m.mesh.instanceColor.needsUpdate = true;
    const fill = (im, links) => {
      links.forEach(([i, j], k) => {
        const a = m.pts[i], b = m.pts[j];
        mD.subVectors(a, b);
        const len = mD.length(), r = Math.max(0.002, Math.min(m.rad[i], m.rad[j]) * 0.6);
        mQ.setFromUnitVectors(UP, len > 1e-6 ? mD.multiplyScalar(1 / len) : UP);
        im.setMatrixAt(k, mM.compose(mP.addVectors(a, b).multiplyScalar(0.5), mQ, mS.set(r, Math.max(len, 1e-4), r)));
      });
      im.count = links.length; im.instanceMatrix.needsUpdate = true;
    };
    fill(m.srcLines, m.srcLinks); fill(m.tgtLines, m.tgtLinks);
    const prog = clamp(m.t / MORPH_TIME, 0, 1);
    m.srcLines.material.opacity = 1 - prog;
    if (!m.cracked && prog > 0.55) { m.cracked = true; sfx('crack', 0.7, P.pos); }
    if (done) {
      for (const o of [m.mesh, m.srcLines, m.tgtLines]) { o.removeFromParent(); o.material.dispose(); o.dispose(); }
      c.morph = null; c.rig.visible = true;
      if (c.creature && c.creature.membrane) c.creature.membrane.visible = true;
    }
  }
  // The skeleton stays hidden while it reshapes; the morph joints are drawn instead.
  gb.phase('pose', (dt) => { for (const c of gb.character.ALL) if (c.morph) { c.rig.visible = false; stepMorph(c, dt); } });
  const I = gb.input;
  const canAny = (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.formHome !== false && allowed(c).length); };
  I.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: canAny, touch: { label: 'Transform', menu: true, pin: true } });
  I.action('unmorph', { keys: ['KeyU'], hint: 'back to yourself', when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.formHome && c.creature); } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (c.off || c.morph || c.player < 0) continue;
      const I2 = c.intent;
      if (I2.pressed('transform')) {
        const list = ['human'].concat(allowed(c)), i = list.indexOf(formOf(c));
        if (list.length < 2) gb.ui.toast('No forms'); else transform(c, list[(i + 1) % list.length]);
      } else if (I2.pressed('unmorph') && c.creature && c.formHome) transform(c, 'human');
    }
  });
  return { ORDER, transform, formOf, allowed,
    kit: { transform: (form, c) => transform(c || gb.character.ALL[0], form), form: (c) => formOf(c || gb.character.ALL[0]) } };
});

// ===== kits/goals  (src/kits/goals.js)
GB.layer = 'kits';
/* GOALS: rings to pass through (in the sky for a flyer or a mount, in the water for a swimmer) and flags on high
   tops (from greybox v22's 28-goals.js). Anyone a player controls collects them, riding or in any form.

     { "type": "ring", "at": [x, y, z], "r": 3, "toward": [x, y, z] }   the hole faces `toward` (the next ring)
     { "type": "flag", "at": [x, y, z] }                                  y = the top it stands on

   Found ones are remembered in this browser (per game title) and count in kit.goals(); missions can wait for them
   (gb.on('goal', (kind, n, total) => ...)). The Tune panel's "Clear rings and flags" starts again. */
GB.module('goals', { needs: ['render', 'character', 'sound', 'ui'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const RINGS = [], FLAGS = [];
  const GOAL = 0xffb020, GOT = 0x45c46a;
  const key = 'greybox-goals:' + (gb.config.title || 'game');
  let saved = { rings: [], flags: [] };
  try { saved = JSON.parse(localStorage.getItem(key) || 'null') || saved; } catch (err) { /* nothing saved */ }
  const idOf = (list, at) => list.length + ':' + at.map((v) => Math.round(v * 10) / 10).join(',');
  function mark(item, got) {
    item.got = got;
    const m = item.mesh ? item.mesh.material : item.cloth.material;
    m.color.setHex(got ? GOT : GOAL); m.emissive.setHex(got ? 0x0f3a1c : 0x5a3a00);
    if (item.mesh) m.opacity = got ? 0.35 : 1;
  }
  function addRing(s) {
    const [x, y, z] = s.at, r = s.r || 3;
    const mesh = new T.Mesh(new T.TorusGeometry(r, Math.max(0.09, r * 0.07), 8, 40),
      new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.4, transparent: true, opacity: 1 }));
    mesh.position.set(x, y, z);
    if (s.toward) mesh.rotation.y = Math.atan2(s.toward[0] - x, s.toward[2] - z);
    scene.add(mesh);
    const R = { mesh, r, got: false, id: idOf(RINGS, s.at) };
    RINGS.push(R);
    if (saved.rings.includes(R.id)) mark(R, true);
    return R;
  }
  function addFlag(s) {
    const [x, y, z] = s.at, g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.5 });
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 6), new T.MeshStandardMaterial({ color: 0x2b3138 }));
    pole.position.y = 0.8;
    const cloth = new T.Mesh(new T.BoxGeometry(0.6, 0.38, 0.03), m);
    cloth.position.set(0.3, 1.38, 0); cloth.userData.dynamic = true;
    pole.castShadow = cloth.castShadow = true;
    g.add(pole, cloth); g.position.set(x, y, z);
    scene.add(g);
    const F = { g, cloth, got: false, id: idOf(FLAGS, s.at) };
    FLAGS.push(F);
    if (saved.flags.includes(F.id)) mark(F, true);
    return F;
  }
  function save() {
    saved = { rings: RINGS.filter((q) => q.got).map((q) => q.id), flags: FLAGS.filter((q) => q.got).map((q) => q.id) };
    try { localStorage.setItem(key, JSON.stringify(saved)); } catch (err) { /* storage blocked */ }
  }
  const count = () => ({ rings: RINGS.filter((q) => q.got).length, flags: FLAGS.filter((q) => q.got).length, totalRings: RINGS.length, totalFlags: FLAGS.length });
  function found(kind, c) {
    save();
    const n = count(), got = n.rings + n.flags, total = n.totalRings + n.totalFlags;
    gb.emit('goal', kind, got, total, c);
    if (got === total) {
      setTimeout(() => { gb.ui.toast('All ' + total + ' found!'); sfx('all'); }, 900);
      const P = c.state;
      if (!c.creature && !c.riding && P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
    }
  }
  function clear() { for (const q of RINGS) mark(q, false); for (const q of FLAGS) mark(q, false); save(); gb.ui.toast('Rings and flags cleared'); }
  const centre = new T.Vector3();
  gb.phase('react', (dt, t) => {
    for (const f of FLAGS) f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + f.g.position.x);
    for (const c of gb.character.ALL) {
      if (c.player < 0 || c.off || !c.state) continue;
      const riding = !!c.riding, b = riding ? c.riding.creature : c.state;
      const up = riding ? 0 : c.creature ? c.creature.cfg.height * 0.5 : 1.0 * (c.K || 1);
      centre.set(b.pos.x, (b.visY !== undefined ? b.visY : b.pos.y) + up, b.pos.z);
      const slack = riding ? 1.4 : 0.5;
      for (const r of RINGS) {
        if (r.got || centre.distanceTo(r.mesh.position) > r.r + slack) continue;
        mark(r, true); gb.ui.toast('Ring ' + RINGS.filter((q) => q.got).length + ' of ' + RINGS.length); sfx('ring'); found('ring', c);
      }
      for (const f of FLAGS) {
        if (f.got) continue;
        const fx = f.g.position.x - centre.x, fz = f.g.position.z - centre.z, fy = f.g.position.y + 0.8 - centre.y;
        if (Math.hypot(fx, fz) < (riding ? 2.6 : 1.4) && Math.abs(fy) < (riding ? 2.5 : 1.6)) {
          mark(f, true); gb.ui.toast('Flag ' + FLAGS.filter((q) => q.got).length + ' of ' + FLAGS.length); sfx('flag'); found('flag', c);
        }
      }
    }
  });
  const removeFrom = (list, o, obj) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); gb.render.dispose(obj); };
  gb.thing('ring', { label: 'Ring', place: (s) => addRing(s), remove: (R) => removeFrom(RINGS, R, R.mesh) });
  gb.thing('flag', { label: 'Flag', place: (s) => addFlag(s), remove: (F) => removeFrom(FLAGS, F, F.g) });
  return { RINGS, FLAGS, clear,
    kit: { goals: () => count(), clearGoals: () => clear(), ring: (x, y, z, r, toward) => gb.kit.place({ type: 'ring', at: [x, y, z], r, toward }), flag: (x, y, z) => gb.kit.place({ type: 'flag', at: [x, y, z] }) } };
});

// ===== kits/importer  (src/kits/importer.js)
GB.layer = 'kits';
/* IMPORTER: bring a world made in another game into greybox, as a thing in the game file.

     { "type": "world", "grid": ["....##..", ...], "legend": { "#": "wall", "~": "water" }, "colors": { "#": "#7b8189" },
       "cell": 1, "spawn": [col, row], "climbable": false }

   Tile kinds: floor, grass, path, sand, wall, building, water, tree, bush, rock, object, void (a space is void).
   A world is a thing like any other: the game file places it, and removing it takes every piece away again.

     kit.worldFromGrid(world)       place a tile world (recorded in the game file; it replaces the last one)
     kit.worldFromImage(src, opts)  read a picture of a world (URL, File, Blob or canvas) by colour into tiles, then place it:
                                    blue water, greens grass and trees, browns paths, greys walls
     kit.gridFromImage(src, opts)   just the tiles, to look at or edit first
     kit.bootImport(world)          open it as a NEW game in a window over this one (this one pauses; Close comes back)
     kit.bootImportImage(src)       the same from a picture. Dropping a picture on the page does this, and so does
                                    the Import button (a file picker, so it works on a phone)
   node import_game.js other-game.html plays another HTML game, takes its world and writes a greybox game with it. */
GB.module('importer', { needs: ['level', 'ui', 'hero', 'motion'] }, (gb) => {
  const L = gb.level;
  const KIND = { floor: 1, grass: 1, path: 1, sand: 1, wall: 1, building: 1, water: 1, tree: 1, bush: 1, rock: 1, void: 1, object: 1 };
  const KIND_H = { wall: 3, building: 4.5, rock: 0.9, bush: 0.7, object: 1 };
  const KIND_COL = { floor: '#9aa0a7', grass: '#7fae5a', path: '#c8ab7a', sand: '#d9c48f', wall: '#7b8189', building: '#b9b1a3', rock: '#8a8f96', bush: '#4f8a3e', object: '#c0503a' };
  const KIND_CH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
  const STATE = { last: null, spec: null };

  // ---- a tile grid into boxes and pools
  function build(W) {
    const grid = W.grid, legend = W.legend || {}, colors = W.colors || {}, cell = W.cell || 1;
    if (!Array.isArray(grid) || !grid.length) throw new Error('world: grid is an array of strings');
    const rows = grid.length, cols = Math.max(...grid.map((r) => r.length));
    const off = W.at || [0, 0];
    const ox = off[0] - cols * cell / 2, oz = off[1] - rows * cell / 2;   // centred on `at` (the room's middle)
    const kindAt = (c, r) => { const ch = (grid[r] || '')[c]; if (ch === undefined || ch === ' ') return 'void'; const k = legend[ch] || (KIND[ch] ? ch : 'floor'); return KIND[k] ? k : 'floor'; };
    const colAt = (c, r) => { const ch = (grid[r] || '')[c]; return colors[ch] || KIND_COL[kindAt(c, r)] || '#9aa0a7'; };
    const pieces = [], pools = [], stats = {};
    const box = (x, y, z, w, h, d, col) => { const b = L.box(x, y, z, w, h, d, col); pieces.push(b); return b; };
    // run-length boxes row by row: the same kind and colour side by side become one
    for (let r = 0; r < rows; r++) {
      let c = 0;
      while (c < cols) {
        const k = kindAt(c, r), col = colAt(c, r);
        let e = c + 1;
        while (e < cols && kindAt(e, r) === k && colAt(e, r) === col) e++;
        const x = ox + (c + e) / 2 * cell, z = oz + (r + 0.5) * cell, w = (e - c) * cell;
        stats[k] = (stats[k] || 0) + (e - c);
        if (KIND_H[k]) {
          const made = box(x, 0, z, w, (W.heights && W.heights[k]) || KIND_H[k], cell, col);
          if (k === 'bush') made.solid.surface = 'grass';
          if (k === 'wall' || k === 'building') made.solid.climb = !!W.climbable;
        } else if (k !== 'void' && k !== 'water' && k !== 'tree') {
          const made = box(x, 0, z, w, 0.04, cell, col);
          made.solid.surface = k === 'grass' ? 'grass' : k === 'path' || k === 'sand' ? 'gravel' : 'concrete';
        } else if (k === 'tree') box(x, 0, z, w, 0.04, cell, KIND_COL.grass).solid.surface = 'grass';
        c = e;
      }
    }
    // trees: one every other tile of a patch, so a forest is not a wall
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (kindAt(c, r) === 'tree' && (r + c) % 2 === 0) {
      const x = ox + (c + 0.5) * cell, z = oz + (r + 0.5) * cell;
      box(x, 0, z, 0.35 * cell, 2.6, 0.35 * cell, L.colors.WARM);
      box(x, 2.6, z, 1.6 * cell, 1.8, 1.6 * cell, colors[(grid[r] || '')[c]] || '#4f8a3e');
    }
    // water: the biggest rectangles of water tiles, each cut into the floor; tiny puddles stay floor
    const used = grid.map(() => new Array(cols).fill(false));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (used[r][c] || kindAt(c, r) !== 'water') continue;
      let e = c; while (e + 1 < cols && kindAt(e + 1, r) === 'water' && !used[r][e + 1]) e++;
      const rowFree = (rr) => { for (let k = c; k <= e; k++) if (kindAt(k, rr) !== 'water' || used[rr][k]) return false; return true; };
      let b = r; while (b + 1 < rows && rowFree(b + 1)) b++;
      for (let rr = r; rr <= b; rr++) for (let k = c; k <= e; k++) used[rr][k] = true;
      if ((e - c + 1) * (b - r + 1) < 4 || pools.length > 24) { for (let rr = r; rr <= b; rr++) box(ox + (c + e + 1) / 2 * cell, 0, oz + (rr + 0.5) * cell, (e - c + 1) * cell, 0.04, cell, KIND_COL.sand); continue; }
      pools.push(L.pool(ox + c * cell, oz + r * cell, ox + (e + 1) * cell, oz + (b + 1) * cell, W.waterDepth || 2.5));
    }
    // spawn: the given tile, or the walkable tile nearest the middle
    let sp = W.spawn;
    if (!sp) {
      let best = null, bd = Infinity;
      const walk = (k) => k === 'floor' || k === 'grass' || k === 'path' || k === 'sand';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (walk(kindAt(c, r))) { const d = Math.hypot(c - cols / 2, r - rows / 2); if (d < bd) { bd = d; best = [c, r]; } }
      sp = best || [cols / 2, rows / 2];
    }
    const spawn = [ox + (sp[0] + 0.5) * cell, 0.05, oz + (sp[1] + 0.5) * cell];
    return { pieces, pools, info: { rows, cols, cell, stats, pools: pools.length, spawn } };
  }
  function unbuild(h) {
    if (!h) return;
    for (const p of h.pieces) L.removePiece(p);
    for (const q of h.pools) L.removePool(q);
    if (STATE.last === h) STATE.last = STATE.spec = null;
  }
  function moveHeroTo(h) {   // the hero (and where she comes back to) goes to the world's spawn
    const [x, y, z] = h.info.spawn, hero = gb.hero.hero;
    hero.respawn = { x, y, z, yaw: 0 };
    gb.motion.teleport(hero, x, y, z);
  }
  gb.thing('world', { label: 'Imported world',
    place: (s) => {
      const h = build(s);
      STATE.last = h; STATE.spec = s;
      if (s.moveHero !== false) moveHeroTo(h);
      gb.emit('import', h.info);
      return h;
    },
    remove: unbuild });

  function worldFromGrid(W, opts) {
    const spec = Object.assign({ type: 'world' }, W, opts || {});
    delete spec.picture; delete spec.how;
    if (STATE.spec) gb.kit.unplace(STATE.spec);   // another import replaces the last one
    gb.kit.place(spec);
    return STATE.last.info;
  }

  // ---- reading a picture of a world (import_game.js reads this same code from here)
  function classify(r, g, b) {   // a colour to a kind of ground
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, v = mx, s = mx ? (mx - mn) / mx : 0;
    let h = 0;
    if (mx !== mn) { const d = (mx - mn) * 255; h = mx * 255 === r ? ((g - b) / d) % 6 : mx * 255 === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    if (v < 0.12) return 'void';
    if (s > 0.25 && h >= 185 && h <= 250 && v > 0.3) return 'water';
    if (s > 0.22 && h >= 65 && h <= 165) return v < 0.42 ? 'tree' : 'grass';
    if (s > 0.15 && h >= 18 && h < 65) return v > 0.75 && s < 0.35 ? 'sand' : v > 0.4 ? 'path' : 'wall';
    if (s < 0.14) return v > 0.82 ? 'floor' : 'wall';
    if (s > 0.45 && v > 0.45) return 'object';
    return 'floor';
  }
  function gridFromPixels(data, w, h, opts) {
    opts = opts || {};
    const maxCells = opts.maxCells || 64, px = opts.cellPx || Math.max(1, Math.ceil(Math.max(w, h) / maxCells));
    const cols = Math.floor(w / px), rows = Math.floor(h / px), grid = [], colors = {}, legend = {}, palette = new Map();
    const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!$%&*+-/<=>?@^_|';
    const KCH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let c = 0; c < cols; c++) {
        let R = 0, G = 0, B = 0, n = 0;
        for (let y = r * px; y < (r + 1) * px; y += Math.max(1, px >> 2)) for (let x = c * px; x < (c + 1) * px; x += Math.max(1, px >> 2)) { const i = (y * w + x) * 4; R += data[i]; G += data[i + 1]; B += data[i + 2]; n++; }
        R /= n; G /= n; B /= n;
        const kind = classify(R, G, B);
        const q = (v) => Math.min(255, Math.round(v / 24) * 24);   // quantised, so similar colours share a block
        const hex = '#' + [q(R), q(G), q(B)].map((v) => v.toString(16).padStart(2, '0')).join('');
        const key = kind + hex;
        if (!palette.has(key)) { const ch = kind === 'void' ? ' ' : palette.size < CH.length ? CH[palette.size] : KCH[kind]; palette.set(key, ch); if (ch !== ' ') { legend[ch] = kind; colors[ch] = hex; } }
        line += palette.get(key);
      }
      grid.push(line);
    }
    return { grid, legend, colors, cell: opts.cell || 1 };
  }
  function imageToCanvas(src) {
    return new Promise((resolve, reject) => {
      if (src && src.getContext) return resolve(src);
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); resolve(c); };
      img.onerror = () => reject(new Error('Could not load the picture' + (location.protocol === 'file:' ? ' (a page opened from disk cannot read files by name: drop the picture onto the page instead)' : '')));
      img.src = (typeof Blob !== 'undefined' && src instanceof Blob) ? URL.createObjectURL(src) : src;
    });
  }
  async function gridFromImage(src, opts) {
    const c = await imageToCanvas(src);
    return gridFromPixels(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height, opts);
  }
  const worldFromImage = async (src, opts) => worldFromGrid(await gridFromImage(src, opts), opts);

  /* Booting an import: a new copy of the engine in a window over this one (this page with ?boot=import, which starts
     blank), so the running game is left exactly as it was. This one holds still underneath; Close (or Escape) comes
     back. The world goes over by message, which works from disk too. */
  const BOOTED = { wrap: null, iframe: null, world: null };
  function bootImport(world, opts) {
    if (BOOTED.wrap) closeImport();
    const W = Object.assign({}, world, opts || {});
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0c0f12';
    const f = document.createElement('iframe');
    f.allow = 'gamepad; autoplay; fullscreen';
    f.title = 'Imported world';
    f.style.cssText = 'width:100%;height:100%;border:0;display:block';
    f.src = location.pathname + '?boot=import';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close'; close.id = 'bImportClose';
    close.style.cssText = 'position:absolute;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:61;padding:8px 14px';
    close.addEventListener('click', closeImport);
    wrap.append(f, close); document.body.appendChild(wrap);
    Object.assign(BOOTED, { wrap, iframe: f, world: W });
    gb.hold('import', true);
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (err) { /* from disk: focus by tapping */ } });
    gb.ui.toast('Booting the imported world');
    return f;
  }
  function closeImport() {
    if (!BOOTED.wrap) return;
    BOOTED.wrap.remove(); BOOTED.wrap = BOOTED.iframe = null;
    gb.hold('import', false);
    gb.ui.toast('Back');
  }
  const bootImportImage = async (src, opts) => bootImport(await gridFromImage(src, opts), opts);
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'greybox-ready' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) e.source.postMessage({ type: 'greybox-world', world: BOOTED.world }, '*');
    else if (d.type === 'greybox-close' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) closeImport();
    else if (d.type === 'greybox-world' && gb.booted === 'import' && !STATE.last) {   // we are the booted copy: build what we were sent
      const r = worldFromGrid(d.world);
      gb.ui.toast('Imported: ' + r.cols + ' x ' + r.rows + ' tiles');
    }
  });
  if (gb.booted === 'import') {   // tell whoever booted us we are ready for the world; Escape asks to close
    setTimeout(() => { try { if (window.parent !== window) window.parent.postMessage({ type: 'greybox-ready' }, '*'); } catch (err) { /* not in a window */ } }, 0);
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'greybox-close' }, '*'); });
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && BOOTED.wrap) closeImport(); });
  const fromFile = (f) => (gb.booted === 'import' ? worldFromImage(f) : bootImportImage(f)).catch((err) => gb.ui.toast(String(err.message || err)));
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {   // a picture dropped on the page: its world, as a new game (or here, if this is one)
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(png|jpe?g|webp|gif)$/i.test(q.name));
    if (!f) return;
    e.preventDefault(); fromFile(f);
  });
  gb.ui.button('bImport', 'Import', () => {   // a file picker: on a phone, a picture from Photos or Files
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.addEventListener('change', () => { if (inp.files && inp.files[0]) fromFile(inp.files[0]); });
    inp.click();
  });

  return { build, classify, gridFromPixels, KIND_CH,
    kit: {
      worldFromGrid, worldFromImage, gridFromImage, classifyColor: classify, gridFromPixels,
      bootImport, bootImportImage, closeImport,
      importedWorld: () => STATE.last && STATE.last.info
    } };
});

// ===== kits/seats  (src/kits/seats.js)
GB.layer = 'kits';
/* SEATS: sit on things. Benches, chairs and stools to sit on (interact: Sit), and any edge with a drop in front of it:
   walk to the lip until she wobbles and interact sits her on it with her legs over the side, swinging. Move, jump or
   interact again to get up. Any character can sit; an AI brain presses 'interact' like a player.

   Things: { type: 'seat', kind: 'bench' | 'chair' | 'stool', at: [x, y, z], yaw, width } */
GB.module('seats', { needs: ['level', 'motion', 'character', 'interact', 'rig', 'sound', 'render'] }, (gb) => {
  const L = gb.level, M = gb.motion, { SIDES } = gb.rig;
  const SEATS = [];
  const WOOD = L.colors.WARM, METAL = 0x5d646c;
  // x, y, z = the middle of the seat's footprint on the ground; the seat faces yaw (0 = +z).
  function seatPiece(kind, x, y, z, yaw, width) {
    const h = kind === 'stool' ? 0.62 : 0.46, w = width || (kind === 'bench' ? 1.8 : 0.5), d = kind === 'bench' ? 0.45 : 0.45;
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0;
    const part = (gw, gh, gd, px, py, pz, col) => { const m = new T.Mesh(new T.BoxGeometry(gw, gh, gd), L.mat(col)); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    part(w, 0.06, d, 0, h - 0.03, 0, WOOD);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(0.05, h - 0.06, 0.05, sx * (w / 2 - 0.05), (h - 0.06) / 2, sz * (d / 2 - 0.05), METAL);
    if (kind !== 'stool') { part(w, 0.45, 0.05, 0, h + 0.25, -d / 2 + 0.02, WOOD); part(0.05, 0.45, 0.05, -(w / 2 - 0.05), h + 0.2, -d / 2 + 0.02, METAL); part(0.05, 0.45, 0.05, w / 2 - 0.05, h + 0.2, -d / 2 + 0.02, METAL); }
    gb.render.scene.add(g);
    // A solid seat to stand on (its footprint, turned to the nearest axis).
    const along = Math.abs(Math.sin(yaw || 0)) > 0.7, sw = along ? d : w, sd = along ? w : d;
    const solid = { x0: x - sw / 2, x1: x + sw / 2, z0: z - sd / 2, z1: z + sd / 2, y0: y, y1: y + h, ramp: null, surface: 'wood', seat: true };
    L.solids.push(solid);
    const S = { kind, x, y, z, yaw: yaw || 0, h, w, d, g, solid, takers: new Set() };
    SEATS.push(S);
    return S;
  }
  // Where on the seat a character sits: the free spot nearest to it along the seat.
  function spotFor(S, c) {
    const P = c.state, ax = Math.cos(S.yaw), az = -Math.sin(S.yaw);   // along the seat
    const along = clamp((P.pos.x - S.x) * ax + (P.pos.z - S.z) * az, -S.w / 2 + 0.3, S.w / 2 - 0.3);
    return { x: S.x + ax * along + Math.sin(S.yaw) * 0.12, z: S.z + az * along + Math.cos(S.yaw) * 0.12, top: S.y + S.h, yaw: S.yaw };
  }
  const nearSeat = (c) => {
    const P = c.state; let best = null, bd = 1.3;
    for (const S of SEATS) {
      const sp = spotFor(S, c), d = Math.hypot(sp.x - P.pos.x, sp.z - P.pos.z);
      if (d < bd && Math.abs(P.pos.y - S.y) < 0.6) { bd = d; best = S; }
    }
    return best;
  };

  // Sitting is an attachment: it holds her in place and poses her until she gets up.
  const SIT = {
    name: 'sit',
    update(c, dt) {
      const P = c.state, o = c.sit;
      o.t += dt;
      P.pos.set(o.x, o.ground, o.z); P.visY = o.ground; P.yaw = o.yaw; P.vel.set(0, 0, 0); P.grounded = true; P.airJumps = 1;
      const I = c.intent, moved = Math.hypot(I.world ? I.wx || 0 : I.mx, I.world ? I.wz || 0 : I.my) > 0.5;
      if (o.t > 0.5 && (moved || I.jump || I.pressed('interact'))) standUp(c);
      return true;
    },
    pose(c, dt, t) {
      const o = c.sit, N = c.nodes, P = c.state;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      const k = clamp(o.t / 0.45, 0, 1), e = k * k * (3 - 2 * k);   // easing down onto it
      c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0);
      const hipDrop = 0.08 * c.scale + 0.03;
      N.pelvis.position.y = lerp(1.0, (o.top - o.ground + hipDrop) / c.scale, e);
      N.pelvis.position.z = lerp(0, -0.06, e);
      const swing = o.ledge ? 0.25 * Math.sin(t * 1.7) : 0;
      N.pelvis.rotation.x = -0.12 * e;
      for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = (o.ledge ? 0.05 : 0.08) * e;
      N.neck.rotation.set(0.05, 0.35 * Math.sin(t * 0.37) * e, 0);
      N.head.rotation.set(o.ledge ? 0.25 : 0.05, 0.25 * Math.sin(t * 0.37 + 0.6) * e, 0);
      for (const [S, s] of SIDES) {
        N['hip' + S].rotation.set(-1.5 * e, 0, s * 0.06 * e);
        const knee = o.ledge ? 1.35 + (s > 0 ? swing : -swing) : 1.55;
        N['knee' + S].rotation.x = knee * e;
        N['ankle' + S].rotation.x = (o.ledge ? 0.35 : -0.05) * e;
        if (o.ledge) { N['shoulder' + S].rotation.set(0.35 * e, 0, s * 0.3 * e); N['elbow' + S].rotation.x = -0.1 * e; N['wrist' + S].rotation.x = -1.2 * e; }
        else { N['shoulder' + S].rotation.set(-0.45 * e, 0, s * 0.12 * e); N['elbow' + S].rotation.x = -1.0 * e; N['wrist' + S].rotation.x = 0.2 * e; }
        M.curlFingers(c, S, s, 0.25);
      }
      return true;
    }
  };
  function sitOn(c, spot) {
    const P = c.state;
    c.sit = Object.assign({ t: 0, ground: P.pos.y }, spot);
    M.hold(c, SIT);
    gb.sound.sfx('thunk', 0.25, P.pos);
  }
  function standUp(c) {
    const P = c.state, o = c.sit;
    M.release(c);
    if (o.seat) { o.seat.takers.delete(c); P.pos.set(o.x + Math.sin(o.yaw) * 0.45, o.ground, o.z + Math.cos(o.yaw) * 0.45); }
    else P.pos.set(o.x - Math.sin(o.yaw) * 0.35, o.ground, o.z - Math.cos(o.yaw) * 0.35);   // back from the lip
    P.visY = P.pos.y; c.sit = null;
  }
  gb.interact.add({ name: 'sit', radius: 99, facing: false, priority: 1,
    pos: (c) => { const S = !c.attached && !c.state.carry && c.state.grounded && nearSeat(c); return S ? c.state.pos : null; },
    prompt: (c) => { const S = nearSeat(c); return 'Sit on the ' + (S ? S.kind : 'seat'); },
    use: (c) => { const S = nearSeat(c); if (!S) return; const sp = spotFor(S, c); S.takers.add(c); sitOn(c, Object.assign(sp, { seat: S, ground: S.y })); } });
  // Any edge with a drop in front: she wobbles at the lip (teeter), so offer to sit there.
  gb.interact.add({ name: 'sit on the edge', radius: 99, facing: false,
    pos: (c) => c.state.teeter && !c.attached && !c.state.carry ? c.state.pos : null,
    prompt: 'Sit on the edge',
    use: (c) => { const P = c.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); sitOn(c, { x: P.pos.x + fx * 0.12, z: P.pos.z + fz * 0.12, top: P.pos.y, ground: P.pos.y, yaw: P.yaw, ledge: true }); } });
  gb.thing('seat', { label: 'Seat', fields: { kind: ['bench', 'chair', 'stool'] }, place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; return seatPiece(s.kind || 'bench', x, y, z, s.yaw, s.width); },
    remove: (S) => { SEATS.splice(SEATS.indexOf(S), 1); L.solids.splice(L.solids.indexOf(S.solid), 1); gb.render.dispose(S.g); for (const c of S.takers) if (c.sit) standUp(c); } });
  return { SEATS, sitOn, standUp, seat: seatPiece,
    kit: { seat: (kind, x, y, z, yaw, width) => seatPiece(kind, x, y, z, yaw, width), sit: (c) => { const S = nearSeat(c || gb.character.ALL[0]); if (S) sitOn(c || gb.character.ALL[0], Object.assign(spotFor(S, c || gb.character.ALL[0]), { seat: S, ground: S.y })); } } };
});

// ===== kits/streets  (src/kits/streets.js)
GB.layer = 'kits';
/* STREETS: city pieces for any level (from greybox v22's city and its kit.building, kit.car ...). Grey blocks, one
   grid tile = 1 m, green = climbable. Each piece is a group named "kind:name" (kit.cityPieces() lists them), so it can
   be swapped for real art (kit.swapPiece) without touching its collision. The city content pack is built from these.

     { "type": "building", "area": [x0, z0, x1, z1], "height": 12, "pipes": [["s", 2]], "balconies": ["w"],
       "door": ["s", 3], "roof": [[3, 4, "ac"], [5, 6, "tank"]], "parapet": 0.5, "color": "#bcc1c7" }
           pipes: a face ('n', 's', 'e', 'w') and where along it: a climbing drainpipe to the roof · balconies: a slab every
           floor on those faces · roof: [x, z, kind] from the corner (ac, vent, access, antenna, tank, helipad)
     { "type": "fireescape", "at": [x, z], "face": "s", "floors": 4 }   switchback stairs up a wall
     { "type": "car", "at": [x, z], "alongX": false, "color": "#8a96a3", "truck": false }   parked; rats and snakes fit under
     { "type": "tree", "at": [x, z] } · { "type": "lamp", "at": [x, z] } · { "type": "trafficlight", "at": [x, z], "arm": [1, 0] }
   kit.building(x0, z0, x1, z1, height, opts), kit.fireEscape(x, z, face, floors), kit.car(x, z, alongX, color, truck),
   kit.tree(x, z, y), kit.lamp(x, z), kit.bench(x, z, alongX) (a seat you can sit on) do the same from code. */
GB.module('streets', { needs: ['level', 'render'], uses: ['seats'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const { GREY, LIGHT, DARK, WARM, COOL, CLIMB } = L.colors;
  const levelMeshes = L.levelMeshes, addMesh = (geo, col) => L.addMesh(geo, col);
  const SURF_OF = {};   // colours that are a surface of their own (the park lawn, the site's dirt)
  function box(x, y, z, w, h, d, col, climb) {
    const b = L.box(x, y, z, w, h, d, col, climb);
    if (SURF_OF[col] && !b.solid.surface) b.solid.surface = SURF_OF[col];
    return b;
  }
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const PIECES = [];
  const PAVE = 0xb0b5bb, ASPHALT_PAINT = 0xe6e2d3, PARK = 0xa7ad9b, DIRT = 0x9e978a, CANOPY = 0xb4baa8;
  const CAR_COLS = [0x8a96a3, 0xa39a8a, 0x7d8790, 0xb0a79a, 0x96a39a];
  const TL_MAT = { ns: new T.MeshBasicMaterial({ color: 0x3ccf6a }), ew: new T.MeshBasicMaterial({ color: 0xe24b3b }) };   // lamps for each direction (the city's life runs them)
  const PIECE_SURF = { 'fire escape': 'metal', car: 'metal', truck: 'metal', containers: 'metal', crane: 'metal', 'traffic light': 'metal', 'street lamp': 'metal',
    'bus stop': 'metal', hydrant: 'metal', fence: 'metal', materials: 'metal', bench: 'wood', plank: 'wood', bandstand: 'wood', playground: 'wood', tree: 'wood' };
  function piece(kind, name, fn) {
    const before = levelMeshes.length;
    L.withSurface(PIECE_SURF[kind] || null, fn);
    const g = new T.Group();
    g.name = kind + ':' + name; g.userData = { kind, name };
    scene.add(g);
    for (const m of levelMeshes.slice(before)) g.attach(m);
    PIECES.push(g);
    return g;
  }
  // Paint and other flat or see-through details: a mesh with no collider.
  function deco(x, y, z, w, h, d, color) {
    const m = addMesh(new T.BoxGeometry(w, h, d), color);
    m.position.set(x, y + h / 2, z); m.castShadow = false;
    return m;
  }
  // Many identical paint marks in one draw call: [[x, z, w, d], ...] at road level.
  function paint(name, marks, color) {
    piece('paint', name, () => {
      const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color, roughness: 0.9 }), marks.length);
      const M4 = new T.Matrix4(), q = new T.Quaternion();
      marks.forEach(([x, z, w, d], i) => im.setMatrixAt(i, M4.compose(new T.Vector3(x, 0.006, z), q, new T.Vector3(w, 0.012, d))));
      im.receiveShadow = true;
      scene.add(im); levelMeshes.push(im);
    });
  }
  // A building on its block (base at pavement height). o.color, o.parapet, o.pipes: faces with a green climbing
  // pipe ('n', 's', 'e', 'w' with an offset along the face), o.balconies: faces with a balcony every floor.
  function building(name, x0, z0, x1, z1, h, o) {
    o = o || {};
    return piece('building', name, () => {
      const y = 0.15, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = y + h, t = 0.3, ph = o.parapet === undefined ? 0.5 : o.parapet;
      box(cx, y, cz, w, h, d, o.color || GREY);
      if (ph > 0) {   // a low wall round the roof
        box(cx, top, z0 + t / 2, w, ph, t, DARK); box(cx, top, z1 - t / 2, w, ph, t, DARK);
        box(x0 + t / 2, top, cz, t, ph, d - 2 * t, DARK); box(x1 - t / 2, top, cz, t, ph, d - 2 * t, DARK);
      }
      for (const [f, at] of o.pipes || []) {   // drainpipes you can climb all the way to the roof
        const hh = top + ph - y;
        if (f === 's') box(x0 + at, y, z0 - 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'n') box(x0 + at, y, z1 + 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'w') box(x0 - 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
        if (f === 'e') box(x1 + 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
      }
      for (const f of o.balconies || []) {   // a balcony slab every floor, to land on and rest
        for (let fy = y + 3.5; fy < top - 1.5; fy += 3.5) {
          if (f === 's') box(cx, fy, z0 - 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'n') box(cx, fy, z1 + 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'w') box(x0 - 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
          if (f === 'e') box(x1 + 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
        }
      }
      for (const [rx, rz, kind] of o.roof || []) roofProp(x0 + rx, top, z0 + rz, kind);
      if (o.door) {   // a dark doorway on the street side (paint only: the buildings are solid)
        const [f, at] = o.door;
        if (f === 's') deco(x0 + at, y, z0 - 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'n') deco(x0 + at, y, z1 + 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'w') deco(x0 - 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
        if (f === 'e') deco(x1 + 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
      }
    });
  }
  function roofProp(x, y, z, kind) {
    if (kind === 'ac') box(x, y, z, 2, 1.2, 1.4, LIGHT);                       // air-conditioning unit
    if (kind === 'vent') box(x, y, z, 0.8, 0.9, 0.8, DARK);
    if (kind === 'access') { box(x, y, z, 2.6, 2.6, 2.6, GREY); deco(x, y, z + 1.33, 1, 2.1, 0.06, 0x5d636a); }   // stair hut
    if (kind === 'antenna') { box(x, y, z, 0.25, 7, 0.25, DARK); deco(x, y + 5, z, 1.6, 0.08, 0.08, DARK); }
    if (kind === 'tank') {   // water tower on legs: climb the legs or jump to the tank
      for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(x + lx, y, z + lz, 0.2, 2.4, 0.2, DARK);
      box(x, y + 2.4, z, 2.6, 2.8, 2.6, WARM);
      box(x, y + 5.2, z, 1.6, 0.6, 1.6, WARM);
    }
    if (kind === 'helipad') deco(x, y + 0.01, z, 6, 0.02, 6, ASPHALT_PAINT);
  }
  // A fire escape: switchback stairs up a wall, landings at each end. face = which wall it hangs on.
  function fireEscape(name, x, z, face, floors) {
    piece('fire escape', name, () => {
      const run = 4, lw = 1.2, lane = 1.1, rise = 3, y = 0.15;
      for (let i = 0; i < floors; i++) {
        const yb = y + i * rise, up = i % 2 === 0;   // even flights climb one way on the outer lane, odd ones back on the inner lane
        if (face === 's' || face === 'n') {   // runs along x
          const out = face === 's' ? -1 : 1, zl = z + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(x + lw + run / 2, yb, zl, lane, rise, run, up ? '+x' : '-x', LIGHT);
          const lx = up ? x + lw + run + lw / 2 : x + lw / 2;
          box(lx, yb + rise - 0.2, z + out * lane, lw, 0.2, lane * 2, CLIMB, true);
        } else {   // runs along z
          const out = face === 'w' ? -1 : 1, xl = x + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(xl, yb, z + lw + run / 2, lane, rise, run, up ? '+z' : '-z', LIGHT);
          const lz = up ? z + lw + run + lw / 2 : z + lw / 2;
          box(x + out * lane, yb + rise - 0.2, lz, lane * 2, 0.2, lw, CLIMB, true);
        }
      }
    });
  }
  function car(name, x, z, alongX, color, big) {
    piece(big ? 'truck' : 'car', name, () => {
      const L = big ? 7 : 4.3, W = big ? 2.4 : 1.8, w = alongX ? L : W, d = alongX ? W : L;
      box(x, 0.28, z, w, big ? 1.3 : 0.8, d, color);   // body (rats and snakes fit underneath)
      if (big) box(x + (alongX ? L * 0.14 : 0), 1.58, z + (alongX ? 0 : L * 0.14), alongX ? L * 0.7 : W, 2, alongX ? W : L * 0.7, LIGHT);   // box body
      else box(x, 1.08, z, alongX ? 2.2 : 1.6, 0.62, alongX ? 1.6 : 2.2, color);   // cabin
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const px = alongX ? a * L * 0.32 : b * W * 0.45, pz = alongX ? b * W * 0.45 : a * L * 0.32;
        deco(x + px, 0, z + pz, alongX ? 0.62 : 0.24, 0.6, alongX ? 0.24 : 0.62, 0x4a5057);
      }
    });
  }

  function lamp(x, z) {
    piece('street lamp', 'lamp ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.16, 5.5, 0.16, DARK);
      deco(x, 5.55, z, 1.2, 0.12, 0.3, DARK);
    });
  }
  function trafficLight(x, z, armX, armZ) {
    piece('traffic light', 'light ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.2, 4.6, 0.2, DARK);
      deco(x + armX * 1.5, 4.5, z + armZ * 1.5, Math.abs(armX) * 3 + 0.12, 0.12, Math.abs(armZ) * 3 + 0.12, DARK);
      deco(x + armX * 2.8, 3.5, z + armZ * 2.8, 0.35, 1, 0.35, 0x5d636a);
      const lampM = new T.Mesh(new T.BoxGeometry(0.4, 0.3, 0.4), armX ? TL_MAT.ns : TL_MAT.ew);   // the arm reaches over the street it controls
      lampM.position.set(x + armX * 2.8, 3.4, z + armZ * 2.8); scene.add(lampM); levelMeshes.push(lampM);
    });
  }
  function tree(x, z, y) {
    y = y || 0.15;
    piece('tree', 'tree ' + x + ',' + z, () => {
      box(x, y, z, 0.45, 3.2, 0.45, WARM);
      box(x, y + 3.2, z, 3.2, 2.4, 3.2, CANOPY);
    });
  }
  function bench(x, z, alongX) {
    piece('bench', 'bench ' + x + ',' + z, () => box(x, 0.15, z, alongX ? 1.8 : 0.5, 0.45, alongX ? 0.5 : 1.8, WARM));
  }

  SURF_OF[PARK] = 'grass'; SURF_OF[DIRT] = 'gravel';
  // A piece remembers what it added, so an editor can take it away again.
  function tracked(fn) {
    const s0 = L.solids.length, p0 = PIECES.length;
    fn();
    return { solids: L.solids.slice(s0), groups: PIECES.slice(p0) };
  }
  function untrack(h) {
    for (const s of h.solids) { const i = L.solids.indexOf(s); if (i >= 0) L.solids.splice(i, 1); }
    for (const g of h.groups) {
      const i = PIECES.indexOf(g); if (i >= 0) PIECES.splice(i, 1);
      g.traverse((m) => { const j = levelMeshes.indexOf(m); if (j >= 0) levelMeshes.splice(j, 1); });
      gb.render.dispose(g);
    }
  }
  const col = (c) => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);
  let n = 0;
  const optsOf = (s) => Object.assign({}, s, { color: s.color !== undefined ? col(s.color) : undefined });
  const xz = (a) => (a.length >= 3 ? [a[0], a[2], a[1]] : [a[0], a[1], undefined]);   // [x, z] or [x, y, z]
  gb.thing('building', { label: 'Building', place: (s) => { const [x0, z0, x1, z1] = s.area || [0, 0, 8, 8]; return tracked(() => building(s.name || 'building ' + (++n), x0, z0, x1, z1, s.height || 9, optsOf(s))); }, remove: untrack });
  gb.thing('fireescape', { label: 'Fire escape', fields: { face: ['s', 'w', 'n', 'e'] }, place: (s) => { const [x, z] = xz(s.at || [0, 0]); return tracked(() => fireEscape('fire escape ' + (++n), x, z, s.face || 's', s.floors || 3)); }, remove: untrack });
  gb.thing('car', { label: 'Parked car', place: (s) => { const [x, z] = xz(s.at || [0, 0]); n++; return tracked(() => car((s.truck ? 'truck ' : 'car ') + n, x, z, !!s.alongX, s.color !== undefined ? col(s.color) : CAR_COLS[n % CAR_COLS.length], !!s.truck)); }, remove: untrack });
  gb.thing('tree', { label: 'Tree', place: (s) => { const [x, z, y] = xz(s.at || [0, 0]); return tracked(() => tree(x, z, y || 0)); }, remove: untrack });
  gb.thing('lamp', { label: 'Street lamp', place: (s) => { const [x, z] = xz(s.at || [0, 0]); return tracked(() => lamp(x, z)); }, remove: untrack });
  gb.thing('trafficlight', { label: 'Traffic light', place: (s) => { const [x, z] = xz(s.at || [0, 0]), arm = s.arm || [1, 0]; return tracked(() => trafficLight(x, z, arm[0], arm[1])); }, remove: untrack });
  return { PIECES, piece, deco, paint, building, roofProp, fireEscape, car, lamp, trafficLight, tree, bench, box, ramp, SURF_OF, TL_MAT, CAR_COLS, PAVE, ASPHALT_PAINT, PARK, DIRT, CANOPY,
    kit: {
      cityPieces: () => PIECES.slice(),
      building: (x0, z0, x1, z1, h, opts) => gb.kit.place(Object.assign({ type: 'building', area: [x0, z0, x1, z1], height: h }, opts || {})),
      fireEscape: (x, z, face, floors) => gb.kit.place({ type: 'fireescape', at: [x, z], face, floors }),
      car: (x, z, alongX, color, truck) => gb.kit.place({ type: 'car', at: [x, z], alongX: !!alongX, color, truck: !!truck }),
      tree: (x, z, y) => gb.kit.place({ type: 'tree', at: y ? [x, y, z] : [x, z] }), lamp: (x, z) => gb.kit.place({ type: 'lamp', at: [x, z] }),
      bench: (x, z, alongX) => gb.kit.place({ type: 'seat', kind: 'bench', at: [x, 0, z], yaw: alongX ? 0 : Math.PI / 2 })
    } };
});

// ===== kits/interiors  (src/kits/interiors.js)
GB.layer = 'kits';
/* INTERIORS: enterable buildings (from greybox v22's 33-interiors.js; the body is ported by tools/port_interiors.py).
   An interior is a hollow building on a footprint, one or more storeys high: walls with door and window openings
   (doors swing open as she comes near), a ledge under each window outside, floor slabs with a stairwell and
   switchback stairs between storeys (and up onto the roof), partition walls with doorways, and greybox furniture.
   Inside, walls between the camera and her fade and the storeys above her are hidden, so she is always in view.

     { "type": "interior", "x0": 0, "z0": 0, "x1": 12, "z1": 9, "floors": 2, "doors": [["s", 1.6]], ... }   (fields below)
     { "type": "interior", "preset": "apartment" | "walkup" | "shop" | "subway", "at": [x, z], "floors": 4, "length": 30 }

   kit.interior(spec) builds one from code; kit.furniture(type, x, y, z, rot) places a piece on its own. */
GB.module('interiors', { needs: ['level', 'render', 'character', 'streets'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const { GREY, LIGHT, DARK, WARM } = L.colors;
  const levelMeshes = L.levelMeshes;
  const box = (x, y, z, w, h, d, col, climb) => L.box(x, y, z, w, h, d, col, climb);
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const climbBox = (x, y, z, w, h, d) => L.box(x, y, z, w, h, d, L.colors.CLIMB, true);
  const CLIMB = L.colors.CLIMB;
  const fireEscape = (name, x, z, face, floors) => gb.streets.fireEscape(name, x, z, face, floors);
  const INTERIORS = [], DOORS = [];
  let INSIDE = null;   // the interior the hero is in right now, if any
  const FLOOR_H = 3.2, WALL_T = 0.25;
  // Register a mesh with an interior so the cutaway can fade or hide it (it gets its own material for that).
  function iAdd(I, made, kind, level) {
    const m = made.mesh || made;
    m.material = m.material.clone(); m.material.transparent = true;
    const c = new T.Vector3(); new T.Box3().setFromObject(m).getCenter(c);
    I.meshes.push({ m, kind, level, c });
    return made;
  }
  // A wall along one side of a storey, with openings. along: 'x' or 'z'; fixed: its x (or z) centre line;
  // a, b: where it starts and ends along the axis; gaps: [{ at, w, sill, h }] with at measured from a.
  function iWall(I, along, fixed, a, b, y, h, gaps, level, color, ext) {
    const L = b - a, seg = (s0, s1, y0, hh) => {
      if (s1 - s0 < 0.02 || hh < 0.02) return;
      const mid = a + (s0 + s1) / 2, len = s1 - s0;
      const made = along === 'x' ? box(mid, y0, fixed, len, hh, WALL_T, color) : box(fixed, y0, mid, WALL_T, hh, len, color);
      iAdd(I, made, ext ? 'ext' : 'wall', level);
    };
    let s = 0;
    for (const g of [...gaps].sort((p, q) => p.at - q.at)) {
      const g0 = clamp(g.at - g.w / 2, 0, L), g1 = clamp(g.at + g.w / 2, 0, L);
      seg(s, g0, y, h);
      if (g.sill > 0) seg(g0, g1, y, g.sill);                                    // below a window
      if (g.sill + g.h < h) seg(g0, g1, y + g.sill + g.h, h - g.sill - g.h);      // the lintel above
      s = g1;
    }
    seg(s, L, y, h);
  }
  // A swinging door in a gap: a panel hinged at one side, opening as she comes near. No collider.
  function iDoor(I, along, fixed, a, at, w, y, level) {
    const pivot = new T.Group(), panel = new T.Mesh(new T.BoxGeometry(w - 0.06, 2.12, 0.05), new T.MeshStandardMaterial({ color: WARM, roughness: 0.6, transparent: true }));
    panel.position.set((w - 0.06) / 2, 1.06, 0); panel.castShadow = true;
    pivot.add(panel);
    if (along === 'x') pivot.position.set(a + at - w / 2, y, fixed); else { pivot.position.set(fixed, y, a + at - w / 2); pivot.rotation.y = -Math.PI / 2; }
    pivot.userData.base = pivot.rotation.y;
    scene.add(pivot);
    const centre = along === 'x' ? new T.Vector3(a + at, y + 1, fixed) : new T.Vector3(fixed, y + 1, a + at);
    DOORS.push({ pivot, centre, open: 0 });
    I.meshes.push({ m: panel, kind: 'door', level, c: centre });
  }
  // Greybox furniture: [type, x, z, rot] with rot 0 or 90 (degrees). Every piece is solid.
  const FURNITURE = {
    table: [[0, 0.68, 0, 1.4, 0.06, 0.8], [-0.62, 0, -0.32, 0.06, 0.68, 0.06], [0.62, 0, -0.32, 0.06, 0.68, 0.06], [-0.62, 0, 0.32, 0.06, 0.68, 0.06], [0.62, 0, 0.32, 0.06, 0.68, 0.06]],
    bed: [[0, 0, 0, 1.5, 0.45, 2.0], [0, 0, -0.95, 1.5, 0.9, 0.1]],
    sofa: [[0, 0, 0, 2.0, 0.45, 0.85], [0, 0, -0.35, 2.0, 0.85, 0.2], [-0.92, 0, 0, 0.16, 0.65, 0.85], [0.92, 0, 0, 0.16, 0.65, 0.85]],
    counter: [[0, 0, 0, 2.4, 0.9, 0.6]],
    shelf: [[-0.88, 0, 0, 0.04, 2.0, 0.4], [0.88, 0, 0, 0.04, 2.0, 0.4], [0, 0.02, 0, 1.8, 0.04, 0.4], [0, 0.6, 0, 1.8, 0.04, 0.4], [0, 1.2, 0, 1.8, 0.04, 0.4], [0, 1.8, 0, 1.8, 0.04, 0.4]],
    desk: [[0, 0.72, 0, 1.4, 0.05, 0.7], [-0.6, 0, 0, 0.12, 0.72, 0.6], [0.6, 0, 0, 0.12, 0.72, 0.6]],
    chair: [[0, 0, 0, 0.45, 0.45, 0.45], [0, 0.45, -0.2, 0.45, 0.5, 0.06]],
    fridge: [[0, 0, 0, 0.8, 1.8, 0.7]],
    tub: [[0, 0, 0, 0.75, 0.55, 1.7]],
    toilet: [[0, 0, 0, 0.42, 0.42, 0.6], [0, 0, -0.32, 0.42, 0.8, 0.18]],
    crates: [[0, 0, 0, 0.9, 0.9, 0.9], [0.95, 0, 0.1, 0.9, 0.9, 0.9], [0.45, 0.9, 0.05, 0.9, 0.9, 0.9]],
    bench: [[0, 0, 0, 1.8, 0.45, 0.5]],
    pillar: [[0, 0, 0, 0.6, 5.5, 0.6]]
  };
  function iFurniture(I, type, x, y, z, rot, level) {
    const parts = FURNITURE[type];
    if (!parts) throw new Error('kit furniture: ' + Object.keys(FURNITURE).join(', '));
    const turn = Math.abs(rot || 0) % 180 === 90, out = [];
    for (const [px, py, pz, w, h, d] of parts) {
      const made = turn ? box(x + pz, y + py, z + px, d, h, w, type === 'pillar' ? GREY : WARM) : box(x + px, y + py, z + pz, w, h, d, type === 'pillar' ? GREY : WARM);
      if (I) iAdd(I, made, 'furn', level);
      out.push(made.mesh);
    }
    return out;   // its meshes, e.g. for kit.swapPiece
  }
  // Switchback stairs in a rectangular stairwell [x0, z0, x1, z1] from storey 0 up through `flights` storeys.
  // Its long side is the run; landings 1.2 m deep at both ends stay part of each floor. Flights arrive at alternate
  // ends, so put doorways off the stairwell at both landings (or at the end each storey arrives at).
  function iStairs(I, sw, base, flights, H) {
    const alongX = sw[2] - sw[0] >= sw[3] - sw[1], LAND = 1.2;
    const a0 = alongX ? sw[0] : sw[1], a1 = alongX ? sw[2] : sw[3], c0 = alongX ? sw[1] : sw[0], c1 = alongX ? sw[3] : sw[2];
    const run = a1 - a0 - 2 * LAND, lane = (c1 - c0) / 2;
    for (let i = 0; i < flights; i++) {
      const up = i % 2 === 0, cl = up ? c0 + lane / 2 : c1 - lane / 2, mid = a0 + LAND + run / 2;
      if (alongX) ramp(mid, base + i * H, cl, lane - 0.05, H, run, up ? '+x' : '-x', LIGHT);
      else ramp(cl, base + i * H, mid, lane - 0.05, H, run, up ? '+z' : '-z', LIGHT);
      I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: i, c: new T.Vector3(alongX ? mid : cl, base + i * H + H / 2, alongX ? cl : mid) });
      levelMeshes[levelMeshes.length - 1].material = levelMeshes[levelMeshes.length - 1].material.clone();
      levelMeshes[levelMeshes.length - 1].material.transparent = true;
    }
    return { alongX, a0: a0 + LAND, a1: a1 - LAND, c0, c1 };   // the hole each upper floor leaves for the flights
  }
  // A floor slab over the footprint with an optional rectangular hole.
  function iSlab(I, x0, z0, x1, z1, y, hole, level, kind) {
    const add = (ax, az, bx, bz) => { if (bx - ax > 0.02 && bz - az > 0.02) iAdd(I, box((ax + bx) / 2, y - 0.2, (az + bz) / 2, bx - ax, 0.2, bz - az, LIGHT), kind || 'slab', level); };
    if (!hole) return add(x0, z0, x1, z1);
    const [hx0, hz0, hx1, hz1] = hole;
    add(x0, z0, x1, hz0); add(x0, hz1, x1, z1); add(x0, hz0, hx0, hz1); add(hx1, hz0, x1, hz1);
  }
  /* kit.interior(spec): spec fields (positions in metres, world space; faces 'n' (+z), 's' (-z), 'e' (+x), 'w' (-x);
     `at` is measured along the face from its west or south end):
       x0, z0, x1, z1   the footprint;   y: base height (default 0);   floors: storeys (default 1);   floorH (default 3.2)
       doors:     [[face, at, width?]]            ground-floor doorways to the outside
       windows:   [[face, at, floor?, width?]]    window openings (floor index, or leave it out for every storey)
       ledges:    true for a ledge under every window outside
       stairs:    [x0, z0, x1, z1] a stairwell (at least 2.4 x 5 m) with switchback stairs up every storey and onto the roof
       walls:     [[ax, az, bx, bz, floor, [doorAt, ...]]]  partition walls (axis-aligned) with doorways
       furniture: [[type, x, z, floor?, rot?]]    table, bed, sofa, counter, shelf, desk, chair, fridge, tub, toilet, crates, bench, pillar
       openings:  [[face, at, width, sill, height, floor?]]  any other hole in an outside wall
       roof:      false for no roof slab;   parapet: roof wall height (default 0.5);   swingDoors: false for open doorways
       color:     wall colour */
  function kitInterior(spec) {
    const sp = Object.assign({ y: 0, floors: 1, floorH: FLOOR_H, doors: [], windows: [], ledges: false, walls: [], furniture: [], roof: true, parapet: 0.5, swingDoors: true, color: GREY }, spec);
    const { x0, z0, x1, z1, y, floors, floorH: H } = sp;
    const I = { x0, z0, x1, z1, y, floors, H, meshes: [], name: sp.name || 'interior' };
    INTERIORS.push(I);
    const stair = sp.stairs ? iStairs(I, sp.stairs, y, sp.roof ? floors : floors - 1, H) : null;
    const hole = stair ? (stair.alongX ? [stair.a0, stair.c0, stair.a1, stair.c1] : [stair.c0, stair.a0, stair.c1, stair.a1]) : null;
    const faces = { s: ['x', z0 + WALL_T / 2, x0, x1], n: ['x', z1 - WALL_T / 2, x0, x1], w: ['z', x0 + WALL_T / 2, z0, z1], e: ['z', x1 - WALL_T / 2, z0, z1] };
    for (let f = 0; f < floors; f++) {
      const fy = y + f * H, wh = H - (f < floors - 1 || sp.roof ? 0.2 : 0);
      for (const [face, [along, fixed, a, b]] of Object.entries(faces)) {
        const gaps = [];
        if (f === 0) for (const [df, at, w] of sp.doors) if (df === face) gaps.push({ at, w: w || 1.1, sill: 0, h: 2.2, door: true });
        for (const [wf, at, fl, w] of sp.windows) if (wf === face && (fl === undefined || fl === null || fl === f)) gaps.push({ at, w: w || 1.2, sill: 0.9, h: 1.2 });
        for (const [of, at, w, sill, h, fl] of sp.openings || []) if (of === face && (fl || 0) === f) gaps.push({ at, w, sill: sill || 0, h, open: true });
        iWall(I, along, fixed, a, b, fy, wh, gaps, f, sp.color, true);
        for (const g of gaps) {
          if (g.door && sp.swingDoors) iDoor(I, along, fixed + (face === 's' || face === 'w' ? 0 : 0), a, g.at, g.w, fy, f);
          if (!g.door && !g.open && sp.ledges) {   // a ledge outside, under the window
            const out = face === 's' || face === 'w' ? -1 : 1, lx = along === 'x' ? a + g.at : fixed + out * (WALL_T / 2 + 0.17), lz = along === 'x' ? fixed + out * (WALL_T / 2 + 0.17) : a + g.at;
            iAdd(I, box(lx, fy + g.sill - 0.15, lz, along === 'x' ? g.w + 0.4 : 0.34, 0.15, along === 'x' ? 0.34 : g.w + 0.4, LIGHT), 'ext', f);
          }
        }
      }
      if (f > 0) iSlab(I, x0, z0, x1, z1, fy, hole, f);
      for (const [ax, az, bx, bz, wf, doorsAt] of sp.walls) {
        if ((wf || 0) !== f) continue;
        const alongX = Math.abs(bx - ax) >= Math.abs(bz - az);
        const gaps = (doorsAt || []).map((at) => ({ at, w: 1.0, sill: 0, h: 2.2, door: true }));
        if (alongX) iWall(I, 'x', az, Math.min(ax, bx), Math.max(ax, bx), fy, wh, gaps, f, LIGHT, false);
        else iWall(I, 'z', ax, Math.min(az, bz), Math.max(az, bz), fy, wh, gaps, f, LIGHT, false);
        if (sp.swingDoors) for (const g of gaps) iDoor(I, alongX ? 'x' : 'z', alongX ? az : ax, alongX ? Math.min(ax, bx) : Math.min(az, bz), g.at, g.w, fy, f);
      }
    }
    for (const [type, fx, fz, fl, rot] of sp.furniture) iFurniture(I, type, fx, y + (fl || 0) * H, fz, rot, fl || 0);
    if (sp.roof) {
      const top = y + floors * H;
      iSlab(I, x0, z0, x1, z1, top, hole, floors, 'roof');
      if (sp.parapet > 0) {
        const t = 0.25, ph = sp.parapet;
        for (const b of [box((x0 + x1) / 2, top, z0 + t / 2, x1 - x0, ph, t, DARK), box((x0 + x1) / 2, top, z1 - t / 2, x1 - x0, ph, t, DARK),
                         box(x0 + t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK), box(x1 - t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK)]) iAdd(I, b, 'roof', floors);
      }
    }
    return I;
  }
  // The cutaway and the doors, every frame.
  function updateInteriors(dt) {
    const hc = gb.character.ALL.find((c) => c.player === 0);
    if (!hc || !hc.state) return;
    const h = hc.riding ? hc.riding.creature.pos : hc.state.pos, camera = gb.render.camera;
    INSIDE = INTERIORS.find((I) => h.x > I.x0 + 0.05 && h.x < I.x1 - 0.05 && h.z > I.z0 + 0.05 && h.z < I.z1 - 0.05 && h.y > I.y - 0.6 && h.y < I.y + I.floors * I.H - 0.3) || null;
    const camPos = camera.position;
    for (const I of INTERIORS) {
      const inside = I === INSIDE;
      if (I.model) I.model.visible = !inside;
      const level = inside ? Math.floor((h.y - I.y + 0.6) / I.H) : 99;
      const tx = camPos.x - h.x, tz = camPos.z - h.z, tl = Math.hypot(tx, tz) || 1;
      for (const e of I.meshes) {
        let hide = false, fade = false;
        if (inside) {
          if (e.level > level) hide = true;   // everything above her storey
          else if (e.level === level && (e.kind === 'ext' || e.kind === 'wall' || e.kind === 'door' || e.kind === 'furn')) {
            const dx = e.c.x - h.x, dz = e.c.z - h.z, along = (dx * tx + dz * tz) / tl, lat = Math.abs(dx * tz - dz * tx) / tl;
            fade = along > 0.4 && lat < 3.5 + along * 0.5;   // between her and the camera
          }
        }
        e.m.visible = !hide;
        e.m.userData.cut = hide || fade;
        if (e.m.userData.swapped) {   // replaced by a model (kit.swapPiece)
          if (I.model) e.m.visible = inside && !hide;   // a whole-building model: the grey rooms show only from inside
          else { e.m.visible = false; if (e.m.userData.swapModel) e.m.userData.swapModel.visible = !hide; }
        }
        const want = fade ? 0.12 : 1;
        e.m.material.opacity = damp(e.m.material.opacity, want, 10, dt);
        e.m.material.depthWrite = e.m.material.opacity > 0.9;
      }
    }
    for (const d of DOORS) {   // swing open when she (or anyone she is playing) comes near
      const near = Math.hypot(h.x - d.centre.x, h.z - d.centre.z) < 1.8 && Math.abs(h.y + 1 - d.centre.y) < 1.6;
      d.open = damp(d.open, near ? 1 : 0, 6, dt);
      d.pivot.rotation.y = d.pivot.userData.base + d.open * 1.45;
    }
  }
  // Pits: holes in the city floor for anything below street level (the subway). The floor is rebuilt round them.
  const addPit = (x0, z0, x1, z1) => L.pit(Math.floor(x0), Math.floor(z0), Math.ceil(x1), Math.ceil(z1));

  // Ready-made interiors (x, z: the south-west corner of the footprint).
  function presetApartment(x, z) {   // two storeys: a lobby with the stairs, and a flat upstairs (its door opens off the
    // stair landing) with a window onto a fire escape
    const I = kitInterior({ name: 'apartment', x0: x, z0: z, x1: x + 12, z1: z + 9, floors: 2, stairs: [x + 0.3, z + 0.3, x + 2.9, z + 8.7], ledges: true,
      doors: [['s', 1.6]], windows: [['s', 6, 1], ['s', 9.5, 1], ['e', 4.5, 1], ['n', 10.8, 1], ['s', 7], ['e', 4.5, 0]],
      walls: [[x + 3.1, z, x + 3.1, z + 9, 1, [8.1]], [x + 8.2, z + 4.6, x + 8.2, z + 9, 1, [2.2]], [x + 8.2, z + 4.6, x + 12, z + 4.6, 1, [1.9]], [x + 3.1, z + 4.6, x + 6, z + 4.6, 1, []]],
      furniture: [['sofa', x + 5.6, z + 1.4, 1, 0], ['table', x + 6.4, z + 3.2, 1, 0], ['counter', x + 6.8, z + 8.4, 1, 0], ['fridge', x + 5.2, z + 8.35, 1, 0],
                  ['bed', x + 10.4, z + 7.6, 1, 90], ['tub', x + 11.2, z + 2.6, 1, 0], ['toilet', x + 9.2, z + 0.7, 1, 0], ['bench', x + 7, z + 1, 0, 0]] });
    fireEscape('apartment fire escape', x + 5, z + 9, 'n', 2);
    return I;
  }
  function presetWalkUp(x, z, floors) {   // a walk-up: stairs at one end, a corridor, two rooms a storey, the roof on top
    floors = floors || 4;
    const walls = [], furniture = [];
    for (let f = 0; f < floors; f++) {
      walls.push([x + 10.7, z, x + 10.7, z + 10, f, [0.9, 9.1]], [x, z + 5, x + 10.7, z + 5, f, [8]]);   // doorways at both stair landings (flights arrive at alternate ends)
      furniture.push(['desk', x + 3, z + 1.2, f, 0], ['bed', x + 2, z + 8, f, 90], ['shelf', x + 7, z + 9.5, f, 0]);
    }
    const windows = [];
    for (const at of [2.5, 6.5]) windows.push(['s', at], ['n', at]);
    return kitInterior({ name: 'walk-up', x0: x, z0: z, x1: x + 14, z1: z + 10, floors, stairs: [x + 11, z + 0.3, x + 13.7, z + 9.7], ledges: true,
      doors: [['s', 12.3]], windows, walls, furniture });
  }
  function presetShop(x, z) {   // a corner shop: a glass front, a counter, aisles of shelves, a back room with a door to the alley
    const furniture = [['counter', x + 9.6, z + 2, 0, 90]];
    for (const ax of [2.5, 5, 7.5]) furniture.push(['shelf', x + ax, z + 3.5, 0, 90], ['shelf', x + ax, z + 5.4, 0, 90]);
    furniture.push(['crates', x + 2, z + 8, 0, 0], ['crates', x + 9.5, z + 8.2, 0, 0]);
    return kitInterior({ name: 'shop', x0: x, z0: z, x1: x + 12, z1: z + 10, floors: 1, doors: [['s', 6], ['n', 6]],
      windows: [['s', 2.5, 0, 3], ['s', 9.5, 0, 3]], walls: [[x, z + 7, x + 12, z + 7, 0, [3]]], furniture, color: 0x8fa6ba });
  }
  function presetSubway(x, z, length) {   // stairs down from the street to a platform under it, with a track trench and pillars
    const L = length || 30, D = 5.5, Wd = 9;
    addPit(x, z, x + L, z + Wd);
    const sz0 = z + 5.6, sz1 = z + 8.4;
    const I = kitInterior({ name: 'subway', x0: x, z0: z, x1: x + L, z1: z + Wd, y: -D, floors: 1, floorH: D, roof: false, swingDoors: false, color: DARK,
      openings: [['e', (sz0 + sz1) / 2 - z, sz1 - sz0, 0, D]] });   // where the stairs come down from the street
    // the floor down there, lower along the tracks
    iAdd(I, box(x + L / 2, -D - 0.3, z + (Wd + 3.2) / 2, L, 0.3, Wd - 3.2, LIGHT), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 1.6, L, 0.3, 3.2, GREY), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 3.2, L, 1.2, 0.15, DARK), 'wall', 0);   // the platform edge
    for (const rz of [0.9, 2.3]) iAdd(I, box(x + L / 2, -D - 1.2, z + rz, L, 0.12, 0.1, 0x6d737a), 'furn', 0);   // rails
    for (let px = x + 4; px < x + L - 2; px += 6) iFurniture(I, 'pillar', px, -D, z + 5.2, 0, 0);
    for (let bx = x + 7; bx < x + L - 4; bx += 6) iFurniture(I, 'bench', bx, -D, z + 7.6, 0, 0);
    // stairs from the street at the east end, and the street over the rest of it
    const sx0 = x + L - 9;
    ramp(x + L - 4.5, -D, (sz0 + sz1) / 2, sz1 - sz0, D, 9, '+x', LIGHT);   // up to street level at the east edge
    I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: 0, c: new T.Vector3(x + L - 4.5, -D / 2, (sz0 + sz1) / 2) });
    const cover = (ax, az, bx, bz) => iAdd(I, box((ax + bx) / 2, -0.3, (az + bz) / 2, bx - ax, 0.3, bz - az, 0x8c9299), 'slab', 1);
    cover(x, z, x + L, sz0); cover(x, sz1, x + L, z + Wd); cover(x, sz0, sx0, sz1);
    // a low wall round the stairs up top, so nobody walks into the hole
    for (const b of [box(sx0 + 4.5, 0, sz0 - 0.1, 9, 1, 0.2, DARK), box(sx0 + 4.5, 0, sz1 + 0.1, 9, 1, 0.2, DARK), box(sx0 - 0.1, 0, (sz0 + sz1) / 2, 0.2, 1, sz1 - sz0 + 0.4, DARK)]) iAdd(I, b, 'roof', 1);
    // the entrance canopy at street level
    for (const b of [box(x + L + 0.4, 0, sz0 - 0.1, 0.15, 2.6, 0.15, DARK), box(x + L + 0.4, 0, sz1 + 0.1, 0.15, 2.6, 0.15, DARK), box(x + L - 0.6, 2.6, (sz0 + sz1) / 2, 2.4, 0.15, sz1 - sz0 + 0.6, LIGHT)]) iAdd(I, b, 'roof', 1);
    I.floors = 1; I.H = D;
    return I;
  }
  const PRESETS = { apartment: (s) => presetApartment(s.at[0], s.at[1]), walkup: (s) => presetWalkUp(s.at[0], s.at[1], s.floors), 'walk-up': (s) => presetWalkUp(s.at[0], s.at[1], s.floors),
    shop: (s) => presetShop(s.at[0], s.at[1]), subway: (s) => presetSubway(s.at[0], s.at[1], s.length) };
  gb.thing('interior', { label: 'Building', fields: { preset: Object.keys(PRESETS) },
    place: (s) => s.preset ? PRESETS[s.preset](Object.assign({ at: [0, 0] }, s)) : kitInterior(s) });
  gb.phase('camera', (dt) => updateInteriors(dt));
  return { INTERIORS, DOORS, kitInterior, FURNITURE,
    kit: {
      interior: (spec) => kitInterior(spec),
      interiorPreset: (name, x, z, opts) => PRESETS[name](Object.assign({ at: [x, z] }, opts || {})),
      furniture: (type, x, y, z, rot) => iFurniture(null, type, x, y || 0, z, rot, 0),
      furnitureTypes: () => Object.keys(FURNITURE),
      inside: () => (INSIDE ? INSIDE.name : null)
    } };
});

// ===== kits/levelgen  (src/kits/levelgen.js)
GB.layer = 'kits';
/* LEVELGEN: levels from a seed, made of ordinary things, so the editor can move, change or delete any piece after.
   The same seed always gives the same level.

     dungeon   rooms joined by corridors; a start, enemies and loot in the rooms, the last room locked with its key
               somewhere before it, a flag to reach at the end
     town      blocks of buildings on a street grid, trees and lamps on the pavements, a shop on the square
     course    a run of platforms climbing into the air: gaps, ramps, moving platforms, coins, checkpoints, a flag on top
     arena     a ring of walls with cover, pillars, hearts, and enemies round the edge

   Game file (built at start, again each run: not written into the things list):
     "generate": { "kind": "dungeon", "seed": 7, "at": [0, 0], "size": 48 }   (or a list of them)
   The Generate sheet (F9, Menu > Generate) builds one where you stand, or at the editor's cursor, and those pieces go into
   the game file like anything placed by hand. kit.generate(kind, { seed, at, size, record, start }) -> { id, count, start },
   kit.levelSpecs(kind, opts) -> the things without placing them, kit.clearGenerated(id) (no id: all). Pieces of a level
   carry "gen": "<kind>:<seed>". Pieces whose kit is off are left out (no enemy kit: no enemies). */
GB.module('levelgen', { needs: ['level', 'ui', 'input', 'hero', 'motion'], uses: ['editor'] }, (gb) => {
  const L = gb.level, I = gb.input;
  const has = (t) => !!(gb.kit.thingDef && gb.kit.thingDef(t));
  function rng(seed) {   // mulberry32
    let a = (seed >>> 0) || 1;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (list) => list[Math.floor(r() * list.length)];
    r.chance = (p) => r() < p;
    return r;
  }
  const r1 = (v) => Math.round(v * 100) / 100;
  const WALLS = ['#8d949c', '#7d8a96', '#9a8f84'];

  // ---- dungeon: rooms on a grid of 2 m cells, joined in a chain by L-shaped corridors
  function dungeon(R, o) {
    const S = 2, N = Math.max(10, Math.round(o.size / S)), ox = o.at[0] - N * S / 2, oz = o.at[1] - N * S / 2;
    const grid = new Uint8Array(N * N), at = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? 0 : grid[j * N + i]);
    const rooms = [];
    for (let k = 0; k < 120 && rooms.length < Math.max(4, Math.round(N / 3.2)); k++) {
      const w = R.int(3, 6), d = R.int(3, 6), i = R.int(1, N - w - 2), j = R.int(1, N - d - 2);
      if (rooms.some((q) => i < q.i + q.w + 2 && i + w + 2 > q.i && j < q.j + q.d + 2 && j + d + 2 > q.j)) continue;
      rooms.push({ i, j, w, d, cx: i + (w >> 1), cz: j + (d >> 1) });
    }
    // a chain from the first room, nearest next each time: the last room is the far end
    const chain = [rooms.shift()];
    while (rooms.length) { const c = chain[chain.length - 1]; rooms.sort((a, b) => Math.hypot(a.cx - c.cx, a.cz - c.cz) - Math.hypot(b.cx - c.cx, b.cz - c.cz)); chain.push(rooms.shift()); }
    const inRoom = (q, i, j) => i >= q.i && i < q.i + q.w && j >= q.j && j < q.j + q.d;
    for (const q of chain) for (let j = q.j; j < q.j + q.d; j++) for (let i = q.i; i < q.i + q.w; i++) grid[j * N + i] = 1;
    let door = null;
    const carve = (a, b, last) => {
      let i = a.cx, j = a.cz; const path = [];
      const xFirst = R.chance(0.5);
      const stepX = () => { while (i !== b.cx) { i += Math.sign(b.cx - i); path.push([i, j, 'x']); } };
      const stepZ = () => { while (j !== b.cz) { j += Math.sign(b.cz - j); path.push([i, j, 'z']); } };
      if (xFirst) { stepX(); stepZ(); } else { stepZ(); stepX(); }
      for (const p of path) if (!grid[p[1] * N + p[0]]) grid[p[1] * N + p[0]] = 2;
      if (last) {   // the door: the last corridor cell before the last room
        for (let k = 0; k < path.length; k++) if (inRoom(b, path[k][0], path[k][1])) { const p = path[k - 1]; if (p && grid[p[1] * N + p[0]] === 2) door = p; break; }
      }
    };
    for (let k = 1; k < chain.length; k++) carve(chain[k - 1], chain[k], k === chain.length - 1);
    if (chain.length > 4) carve(chain[1], chain[chain.length - 3], false);   // one loop, away from the end
    const specs = [], tag = (s) => specs.push(s);
    const cx = (i) => r1(ox + i * S + S / 2), cz = (j) => r1(oz + j * S + S / 2);
    // walls: every empty cell touching a floor, merged into long blocks
    const wall = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (at(i, j)) continue;
      for (let dj = -1; dj <= 1 && !wall[j * N + i]; dj++) for (let di = -1; di <= 1; di++) if (at(i + di, j + dj)) { wall[j * N + i] = 1; break; }
    }
    const H = 3, col = R.pick(WALLS);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (wall[j * N + i] !== 1) continue;
      let w = 1; while (i + w < N && wall[j * N + i + w] === 1) w++;
      let d = 1; while (j + d < N) { let ok = true; for (let k = 0; k < w; k++) if (wall[(j + d) * N + i + k] !== 1) { ok = false; break; } if (!ok) break; d++; }
      for (let jj = j; jj < j + d; jj++) for (let ii = i; ii < i + w; ii++) wall[jj * N + ii] = 2;
      tag({ type: 'box', at: [r1(ox + (i + w / 2) * S), 0, r1(oz + (j + d / 2) * S)], size: [w * S, H, d * S], color: col });
    }
    const first = chain[0], last = chain[chain.length - 1];
    const start = [cx(first.cx), 0, cz(first.cz)];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-start' });
    const lockName = 'gen' + o.seed;
    if (door && has('door') && has('key') && chain.length > 2) {
      tag({ type: 'door', at: [cx(door[0]), cz(door[1])], w: S, h: H, alongX: door[2] === 'z', lock: lockName, id: 'gen-door' });
      const kr = chain[R.int(1, chain.length - 2)];
      tag({ type: 'key', name: lockName, at: [cx(kr.cx), 0.6, cz(kr.cz)] });
    }
    chain.forEach((q, k) => {
      if (k === 0) return;
      const spot = () => [cx(R.int(q.i, q.i + q.w - 1)), 0, cz(R.int(q.j, q.j + q.d - 1))];
      if (has('enemy') && k < chain.length - 1) {
        const n = R.int(1, Math.min(3, 1 + (k >> 1)));
        for (let e = 0; e < n; e++) tag({ type: 'enemy', kind: k > chain.length / 2 && R.chance(0.3) ? 'brute' : R.pick(['grunt', 'grunt', 'archer']), at: spot(), yaw: r1(R() * 6.28), area: [cx(q.i), cz(q.j), cx(q.i + q.w - 1), cz(q.j + q.d - 1)] });
      }
      if (has('pickup')) for (let c = R.int(0, 2); c > 0; c--) tag({ type: 'pickup', what: R.chance(0.8) ? 'coin' : R.pick(['herb', 'gem', 'scrap']), at: spot(), n: R.int(1, 5) });
      if (has('heart') && R.chance(0.3)) tag({ type: 'heart', at: spot(), amount: 25 });
    });
    if (has('flag')) tag({ type: 'flag', at: [cx(last.cx), 0, cz(last.cz)] });
    return { specs, start, extent: [ox, oz, ox + N * S, oz + N * S], rooms: chain.length };
  }

  // ---- town: blocks on a street grid
  function town(R, o) {
    const B = 16, ROAD = 8, n = Math.max(1, Math.round(o.size / (B + ROAD))), span = n * (B + ROAD) - ROAD;
    const ox = o.at[0] - span / 2, oz = o.at[1] - span / 2, specs = [], tag = (s) => specs.push(s);
    const square = [n >> 1, n >> 1];
    for (let bj = 0; bj < n; bj++) for (let bi = 0; bi < n; bi++) {
      const x0 = ox + bi * (B + ROAD), z0 = oz + bj * (B + ROAD);
      tag({ type: 'box', at: [r1(x0 + B / 2), 0, r1(z0 + B / 2)], size: [B, 0.15, B], color: '#b9bcbf', surface: 'concrete' });   // the pavement
      if (bi === square[0] && bj === square[1]) {   // the square: a shop and trees
        if (has('shop')) tag({ type: 'shop', at: [r1(x0 + B / 2), 0.15, r1(z0 + B / 2 - 2)], yaw: 0, name: 'Market' });
        if (has('tree')) for (const q of [[2.5, 2.5], [B - 2.5, 2.5], [2.5, B - 2.5], [B - 2.5, B - 2.5]]) tag({ type: 'tree', at: [r1(x0 + q[0]), 0.15, r1(z0 + q[1])] });
        if (has('checkpoint')) tag({ type: 'checkpoint', at: [r1(x0 + B / 2), 0.15, r1(z0 + B / 2 + 3)], id: 'gen-square' });
        continue;
      }
      const split = R.chance(0.6), parts = split ? [[1, 1, B / 2 - 0.5, B - 1], [B / 2 + 0.5, 1, B - 1, B - 1]] : [[1.5, 1.5, B - 1.5, B - 1.5]];
      for (const p of parts) {
        const h = R.int(2, 7) * 3;
        if (has('building')) tag({ type: 'building', area: [r1(x0 + p[0]), r1(z0 + p[1]), r1(x0 + p[2]), r1(z0 + p[3])], height: h });
        else tag({ type: 'box', at: [r1(x0 + (p[0] + p[2]) / 2), 0.15, r1(z0 + (p[1] + p[3]) / 2)], size: [r1(p[2] - p[0]), h, r1(p[3] - p[1])], color: R.pick(WALLS), climb: true });
      }
      if (has('lamp') && R.chance(0.7)) tag({ type: 'lamp', at: [r1(x0 - 0.8), r1(z0 + B / 2)] });
      if (has('tree') && R.chance(0.5)) tag({ type: 'tree', at: [r1(x0 + B / 2), 0, r1(z0 - 1.2)] });
    }
    const sq = [ox + square[0] * (B + ROAD) + B / 2, oz + square[1] * (B + ROAD) + B / 2 + 3];
    return { specs, start: [r1(sq[0]), 0.15, r1(sq[1])], extent: [ox, oz, ox + span, oz + span], blocks: n * n };
  }

  // ---- course: platforms climbing away in a wandering line
  function course(R, o) {
    const steps = Math.max(8, Math.round(o.size / 3)), specs = [], tag = (s) => specs.push(s);
    let x = o.at[0], z = o.at[1], y = 0, yaw = R() * 6.28;
    const pad = (px, top, pz, w, d, col) => tag({ type: 'box', at: [r1(px), r1(top - 0.4), r1(pz)], size: [r1(w), 0.4, r1(d)], color: col || '#9fa8b3' });
    pad(x, 0.4, z, 5, 5, '#ffb020'); y = 0.4;
    const start = [r1(x), 0.4, r1(z)];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-course0' });
    let minX = x, maxX = x, minZ = z, maxZ = z;
    for (let k = 1; k <= steps; k++) {
      yaw += (R() - 0.5) * 1.2;
      const kind = k === steps ? 'end' : R.pick(['pad', 'pad', 'pad', 'gap', 'ramp', 'mover', 'stairs']);
      const gap = kind === 'gap' ? R.int(3, 4) : kind === 'mover' ? 7 : R.int(2, 3);
      const dx = Math.sin(yaw), dz = Math.cos(yaw);
      const rise = kind === 'ramp' ? 0 : R.int(-1, 3) * 0.4;
      const nx = x + dx * (gap + 3), nz = z + dz * (gap + 3), ny = Math.max(0.4, y + rise);
      if (kind === 'mover' && has('mover')) {
        const mx = x + dx * 5, mz = z + dz * 5;
        tag({ type: 'mover', size: [2.6, 0.3, 2.6], from: [r1(mx - dx * 1.5), r1(y - 0.3), r1(mz - dz * 1.5)], to: [r1(mx + dx * 1.5), r1(ny - 0.3), r1(mz + dz * 1.5)], period: 4, wait: 0.8, color: '#5ad1ff' });
      }
      if (kind === 'ramp') {   // a ramp up to a higher pad, laid along the nearest axis
        const ax = Math.abs(dx) > Math.abs(dz), dir = ax ? (dx > 0 ? '+x' : '-x') : (dz > 0 ? '+z' : '-z');
        const h = 1.6, mx = x + (ax ? Math.sign(dx) * 4.5 : 0), mz = z + (ax ? 0 : Math.sign(dz) * 4.5);
        tag({ type: 'ramp', at: [r1(mx), r1(y), r1(mz)], size: [3, h, 4], dir });
        x = mx + (ax ? Math.sign(dx) * 4 : 0); z = mz + (ax ? 0 : Math.sign(dz) * 4); y += h;
        pad(x, y, z, 4, 4);
      } else if (kind === 'stairs') {
        for (let s = 1; s <= 3; s++) pad(x + dx * s * 1.6, y + s * 0.4, z + dz * s * 1.6, 1.8, 1.8, '#c4ccd4');
        x += dx * 6.4; z += dz * 6.4; y += 1.6; pad(x, y, z, 3.5, 3.5);
      } else {
        x = nx; z = nz; y = ny;
        pad(x, y, z, kind === 'end' ? 5 : R.int(2, 4) + 0.5, kind === 'end' ? 5 : R.int(2, 4) + 0.5, kind === 'end' ? '#ffb020' : undefined);
      }
      if (has('pickup') && R.chance(0.5)) tag({ type: 'pickup', what: 'coin', at: [r1(x), r1(y), r1(z)], n: 1 });
      if (has('checkpoint') && k % 6 === 0 && k < steps) tag({ type: 'checkpoint', at: [r1(x), r1(y), r1(z)], id: 'gen-course' + k });
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    if (has('flag')) tag({ type: 'flag', at: [r1(x), r1(y), r1(z)] });
    return { specs, start, extent: [minX - 6, minZ - 6, maxX + 6, maxZ + 6], top: r1(y) };
  }

  // ---- arena: a ring wall, cover, enemies round the edge
  function arena(R, o) {
    const rad = Math.max(10, o.size / 2), specs = [], tag = (s) => specs.push(s), [ax, az] = o.at;
    const segs = Math.round(rad * 0.9), col = R.pick(WALLS);
    for (let k = 0; k < segs; k++) {   // blocks round the ring (each turned square to the axes: their size covers the arc)
      const a = (k + 0.5) / segs * Math.PI * 2, len = 2 * Math.PI * rad / segs + 0.6;
      const w = Math.abs(Math.cos(a)) * len + Math.abs(Math.sin(a)) * 1, d = Math.abs(Math.sin(a)) * len + Math.abs(Math.cos(a)) * 1;
      tag({ type: 'box', at: [r1(ax + Math.sin(a) * rad), 0, r1(az + Math.cos(a) * rad)], size: [r1(Math.max(1, w)), 2.5, r1(Math.max(1, d))], color: col });
    }
    for (let k = 0, n = R.int(5, 9); k < n; k++) {
      const a = R() * 6.28, d = R() * (rad - 4) + 2.5, tall = R.chance(0.35);
      tag({ type: 'box', at: [r1(ax + Math.sin(a) * d), 0, r1(az + Math.cos(a) * d)], size: tall ? [1.2, 4, 1.2] : [r1(R.int(2, 4)), 1.1, 1], color: tall ? '#c4ccd4' : '#8b6f4e', climb: tall });
    }
    if (has('heart')) for (let k = 0; k < 2; k++) { const a = R() * 6.28; tag({ type: 'heart', at: [r1(ax + Math.sin(a) * rad * 0.5), 0, r1(az + Math.cos(a) * rad * 0.5)], amount: 30, respawn: 20 }); }
    if (has('enemy')) for (let k = 0, n = R.int(3, 5); k < n; k++) {
      const a = k / n * Math.PI * 2 + R() * 0.5;
      tag({ type: 'enemy', kind: R.pick(['grunt', 'grunt', 'archer', 'brute']), at: [r1(ax + Math.sin(a) * (rad - 3)), 0, r1(az + Math.cos(a) * (rad - 3))], yaw: r1(a + Math.PI), area: [r1(ax - rad + 2), r1(az - rad + 2), r1(ax + rad - 2), r1(az + rad - 2)] });
    }
    const start = [ax, 0, az];
    if (has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'gen-arena' });
    return { specs, start, extent: [ax - rad - 2, az - rad - 2, ax + rad + 2, az + rad + 2] };
  }
  const KINDS = { dungeon, town, course, arena };
  const SIZES = { dungeon: 48, town: 72, course: 40, arena: 30 };

  function levelSpecs(kind, opts) {
    const make = KINDS[kind]; if (!make) throw new Error('levelgen: kind is one of ' + Object.keys(KINDS).join(', '));
    const o = Object.assign({ seed: 1, at: [0, 0], size: SIZES[kind] }, opts || {});
    if (o.at.length === 3) o.at = [o.at[0], o.at[2]];
    const out = make(rng(o.seed * 7919 + kind.length), o), id = kind + ':' + o.seed;
    for (const s of out.specs) s.gen = id;
    return Object.assign(out, { id, kind, seed: o.seed });
  }
  const BUILT = [];   // { id, specs }
  function generate(kind, opts) {
    opts = opts || {};
    const out = levelSpecs(kind, opts), [x0, z0, x1, z1] = out.extent, rm = L.room;
    if (x0 < rm.x0 || z0 < rm.z0 || x1 > rm.x1 || z1 > rm.z1) L.setRoom({ x0: Math.min(rm.x0, Math.floor(x0 - 4)), z0: Math.min(rm.z0, Math.floor(z0 - 4)), x1: Math.max(rm.x1, Math.ceil(x1 + 4)), z1: Math.max(rm.z1, Math.ceil(z1 + 4)) });
    const record = opts.record !== false;
    for (const s of out.specs) gb.place(s, { record });
    BUILT.push({ id: out.id, specs: out.specs });
    if (opts.start !== false) { const h = gb.hero.hero; if (h) gb.motion.teleport(h, out.start[0], out.start[1] + 0.1, out.start[2]); }
    gb.emit('generated', out.id, out.specs.length);
    return { id: out.id, count: out.specs.length, start: out.start, rooms: out.rooms, blocks: out.blocks, top: out.top };
  }
  function clearGenerated(id) {
    let n = 0;
    for (const r of gb.placed()) if (r.spec.gen && (!id || r.spec.gen === id)) { gb.unplace(r.spec); n++; }
    for (let i = BUILT.length - 1; i >= 0; i--) if (!id || BUILT[i].id === id) BUILT.splice(i, 1);
    return n;
  }
  // ---- from the game file: built fresh each run, not written into the things list
  gb.on('started', () => { for (const g of [].concat(gb.config.generate || [])) generate(g.kind, Object.assign({ record: false, start: g.start !== undefined ? g.start : false }, g)); });

  // ---- the Generate sheet
  const sheet = gb.ui.sheet('gensheet', 'Generate a level', () => render(), { top: true });
  const G = { kind: 'dungeon', seed: 1, size: 1 };
  function render() {
    const b = (a, label, on) => '<button type="button" data-a="' + a + '" class="' + (on ? 'on' : '') + '">' + label + '</button>';
    sheet.body.innerHTML =
      '<div class="row">' + Object.keys(KINDS).map((k) => b('kind:' + k, k.charAt(0).toUpperCase() + k.slice(1), G.kind === k)).join('') + '</div>' +
      '<div class="row">Seed ' + b('seed:-', '−') + ' <b>' + G.seed + '</b> ' + b('seed:+', '+') + b('seed:r', 'Random') + ' Size ' + ['Small', 'Medium', 'Large'].map((s, i) => b('size:' + i, s, G.size === i)).join('') + '</div>' +
      '<div class="row">' + b('build', 'Build it here') + b('clear', 'Clear generated') + '</div>' +
      '<p class="note">Builds round ' + (gb.kit.editing && gb.kit.editing() ? 'the cursor' : 'where you stand') + '. The pieces go into the game file: change them in the editor (F2), then Save file. ' + BUILT.length + ' built so far.</p>';
  }
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const [a, v] = el.dataset.a.split(':');
    if (a === 'kind') G.kind = v;
    if (a === 'seed') G.seed = v === 'r' ? 1 + Math.floor(Math.random() * 9999) : Math.max(1, G.seed + (v === '+' ? 1 : -1));
    if (a === 'size') G.size = +v;
    if (a === 'build') {
      const p = gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos;
      const r = generate(G.kind, { seed: G.seed, size: Math.round(SIZES[G.kind] * [0.7, 1, 1.4][G.size]), at: [Math.round(p.x), Math.round(p.z)], start: !(gb.kit.editing && gb.kit.editing()) });
      gb.ui.toast('Built ' + G.kind + ' ' + G.seed + ': ' + r.count + ' pieces');
    }
    if (a === 'clear') gb.ui.toast('Removed ' + clearGenerated() + ' pieces');
    render();
  });
  I.action('generate', { keys: ['F9'], hint: 'generate a level', players: 'one', touch: { label: 'Generate', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('generate')) sheet.toggle(); });
  return { KINDS, levelSpecs, generate, clearGenerated, rng,
    kit: {
      generate: (kind, opts) => generate(kind, opts), levelSpecs: (kind, opts) => levelSpecs(kind, opts).specs, clearGenerated: (id) => clearGenerated(id),
      levelKinds: () => Object.keys(KINDS), generated: () => BUILT.map((b) => ({ id: b.id, count: b.specs.length }))
    } };
});

// ===== kits/quests  (src/kits/quests.js)
GB.layer = 'kits';
/* QUESTS: a quest log, on-screen objectives, achievements and progress that lasts across saves.

   Game file:
     "quests": [ { "id": "pests", "title": "Pest control", "text": "Clear the yard.", "after": "otherQuest" (starts when it ends;
                   with no "after" it starts at once unless "auto": false), "goals": [ ... ], "reward": { ... } } ]
       goals:  { "defeat": "grunt" | "any", "n": 3 } · { "collect": "coin" | a good | an item, "n": 10 } · { "reach": [x, y, z], "radius": 3 }
               { "craft": "potion" } · { "buy": "bat" } · { "mission": "id" } (that mission done) · { "event": "name", "n": 1 }
               { "flag": "name" } (kit.questFlag) — each can carry its own "text"
       reward: { "money": 20, "goods": { "potion": 1 }, "items": ["bat"], "unlock": ["shift:wings"], "toast": "..." }
     "achievements": [ { "id": "first", "title": "First blood", "text": "...", "when": { "stat": "defeated", "n": 1 } | { "quest": "id" } |
                         { "event": "name" }, "unlock": ["form:eagle"] } ]
   Quests, their counts and quest rewards' unlocks belong to the save. Achievements, lifetime stats (defeated, collected,
   crafted, bought, deaths, quests) and forever-unlocks are kept on the device apart from any save, so they last.
   One quest is tracked: its goals sit on screen under the corner panel and a place to reach gets the HUD's arrow.
   The journal (J, Menu > Journal) lists quests, missions, achievements and stats; tap a quest to track it.
   kit.quest(spec), kit.startQuest(id), kit.quests() -> [{ id, title, state, goals: [{ text, have, n, done }] }],
   kit.trackQuest(id), kit.questFlag(name), kit.completeQuest(id), kit.achieve(id), kit.achievements(), kit.stat(name),
   kit.addStat(name, n), kit.unlockForever(kind, name), kit.resetProgress(), kit.journal(open).
   Events: 'questStart' (id), 'questProgress' (id, goal), 'questDone' (id), 'achievement' (id). */
GB.module('quests', { needs: ['character', 'ui', 'hero', 'input', 'sound'], uses: ['missions', 'economy', 'hud', 'abilities', 'items'] }, (gb) => {
  const I = gb.input, { sfx } = gb.sound, game = gb.game;
  const hero = () => gb.hero.hero;
  // ---- lasting progress, kept on the device apart from the saves
  const PKEY = 'greybox2-progress:' + (game.title || 'greybox');
  const blank = () => ({ achievements: {}, stats: {}, unlocks: [] });
  let PROG = blank();
  try { PROG = Object.assign(blank(), JSON.parse(localStorage.getItem(PKEY) || 'null') || {}); } catch (err) { /* storage blocked */ }
  const keep = () => { try { localStorage.setItem(PKEY, JSON.stringify(PROG)); } catch (err) { /* storage blocked */ } };
  function addStat(name, n) { PROG.stats[name] = (PROG.stats[name] || 0) + (n === undefined ? 1 : n); keep(); checkAchievements(); return PROG.stats[name]; }
  const ACH = (gb.config.achievements || []).slice();
  function achieve(id) {
    if (PROG.achievements[id]) return false;
    const a = ACH.find((q) => q.id === id) || { id, title: id };
    PROG.achievements[id] = Date.now(); keep();
    for (const u of [].concat(a.unlock || [])) { const p = u.split(':'); unlockForever(p[0], p[1]); }
    gb.ui.toast('★ ' + (a.title || id), 2.5); sfx('ring', 1);
    gb.emit('achievement', id);
    return true;
  }
  function checkAchievements(ev) {
    for (const a of ACH) {
      if (PROG.achievements[a.id] || !a.when) continue;
      const w = a.when;
      if (w.stat && (PROG.stats[w.stat] || 0) >= (w.n || 1)) achieve(a.id);
      else if (w.quest && Q.all[w.quest] && Q.all[w.quest].state === 'done') achieve(a.id);
      else if (w.event && ev === w.event) achieve(a.id);
    }
  }
  function unlockForever(kind, name) {
    const k = kind + ':' + name;
    if (!PROG.unlocks.includes(k)) { PROG.unlocks.push(k); keep(); }
    if (gb.kit.unlock) gb.kit.unlock(kind, name);
  }
  gb.phase('ui', function applyOnce() { if (applyOnce.done || !hero()) return; applyOnce.done = true; if (gb.kit.unlock) for (const k of PROG.unlocks) { const p = k.split(':'); gb.kit.unlock(p[0], p[1]); } });

  // ---- quests; their state lives in the save's data so a save keeps it
  const Q = { all: {}, order: [], tracked: null };
  const store = () => { if (!gb.missions) return Q.local || (Q.local = {}); const D = gb.missions.SAVE.data; return D.quests || (D.quests = {}); };
  const st = (id) => store()[id] || (store()[id] = { state: 'hidden', have: [] });
  function goalText(g) {
    if (g.text) return g.text;
    const L = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    if (g.defeat) return 'Defeat ' + (g.defeat === 'any' ? 'enemies' : g.defeat + (g.n > 1 ? 's' : ''));
    if (g.collect) return 'Collect ' + (g.collect === 'coin' ? 'coins' : g.collect);
    if (g.reach) return 'Go to the marker';
    if (g.craft) return 'Craft ' + g.craft;
    if (g.buy) return 'Buy ' + g.buy;
    if (g.mission) return 'Finish ' + ((gb.missions && gb.missions.MISSIONS.all[g.mission] && gb.missions.MISSIONS.all[g.mission].title) || g.mission);
    if (g.event) return L(g.event);
    if (g.flag) return L(g.flag);
    return 'Goal';
  }
  function defineQuest(spec) {
    if (!spec || !spec.id) throw new Error('kit.quest: { id, title, goals: [...] }');
    const q = Object.assign({ title: spec.id, text: '', goals: [], reward: null }, spec);
    q.goals = q.goals.map((g) => Object.assign({ n: 1 }, g));
    if (!Q.all[q.id]) Q.order.push(q.id);
    Q.all[q.id] = q;
    return q;
  }
  const view = (id) => { const q = Q.all[id], s = st(id); return { id, title: q.title, text: q.text, state: s.state, goals: q.goals.map((g, i) => ({ text: goalText(g), have: Math.min(g.n, s.have[i] || 0), n: g.n, done: (s.have[i] || 0) >= g.n })) }; };
  function startQuest(id) {
    const q = Q.all[id]; if (!q) return false;
    const s = st(id); if (s.state !== 'hidden') return false;
    s.state = 'active'; s.have = q.goals.map(() => 0);
    if (!Q.tracked || st(Q.tracked).state !== 'active') Q.tracked = id;
    gb.ui.toast('New quest: ' + q.title, 2.2); gb.emit('questStart', id);
    q.goals.forEach((g, i) => { if (g.mission && gb.missions && gb.missions.MISSIONS.all[g.mission] && gb.missions.MISSIONS.all[g.mission].state === 'done') s.have[i] = g.n; });
    checkDone(id); renderTrack();
    return true;
  }
  function progress(match, amount) {   // add to every active goal that match(goal) says counts
    for (const id of Q.order) {
      const q = Q.all[id], s = st(id); if (s.state !== 'active') continue;
      let moved = false;
      q.goals.forEach((g, i) => { if ((s.have[i] || 0) < g.n && match(g)) { s.have[i] = Math.min(g.n, (s.have[i] || 0) + (amount || 1)); moved = true; gb.emit('questProgress', id, i); if (s.have[i] >= g.n && !q.goals.every((g2, k) => (s.have[k] || 0) >= g2.n)) { sfx('ring', 0.5); gb.ui.toast('✓ ' + goalText(g)); } } });
      if (moved) checkDone(id);
    }
    renderTrack();
  }
  function checkDone(id) {
    const q = Q.all[id], s = st(id);
    if (s.state !== 'active' || !q.goals.every((g, i) => (s.have[i] || 0) >= g.n)) return;
    complete(id);
  }
  function complete(id) {
    const q = Q.all[id], s = st(id); if (!q || s.state === 'done') return false;
    s.state = 'done'; s.have = q.goals.map((g) => g.n);
    const R = q.reward || {}, h = hero(), got = [];
    if (R.money && gb.kit.earn) { gb.kit.earn(R.money, h); got.push(R.money + ' ' + ((gb.config.economy && gb.config.economy.currency) || 'coins').toLowerCase()); }
    if (R.goods && gb.kit.giveGood) for (const [n, k] of Object.entries(R.goods)) { gb.kit.giveGood(n, k, h); got.push(k + ' ' + n); }
    for (const it of R.items || []) if (gb.kit.give) { gb.kit.give(it, false, h); got.push(it); }
    for (const u of [].concat(R.unlock || [])) { const p = u.split(':'); if (gb.kit.unlock) gb.kit.unlock(p[0], p[1]); (s.unlocks || (s.unlocks = [])).push(u); got.push(p[1]); }
    gb.ui.toast(R.toast || ('Quest done: ' + q.title + (got.length ? ' · ' + got.join(', ') : '')), 2.8); sfx('ring', 1);
    addStat('quests');
    gb.emit('questDone', id);
    if (Q.tracked === id) Q.tracked = Q.order.find((k) => st(k).state === 'active') || null;
    for (const k of Q.order) if (Q.all[k].after === id) startQuest(k);
    checkAchievements(); renderTrack();
    return true;
  }
  // ---- what counts
  gb.on('died', (c) => {
    if (c.player >= 0) { addStat('deaths'); return; }
    if (!c.enemy) return;
    addStat('defeated');
    progress((g) => g.defeat && (g.defeat === 'any' || g.defeat === c.enemy.kind));
  });
  gb.on('picked', (c, what, n) => { if (c.player < 0) return; addStat('collected', n); progress((g) => g.collect === what, n); });
  gb.on('crafted', (c, name) => { if (c.player < 0) return; addStat('crafted'); progress((g) => g.craft === name); });
  gb.on('bought', (c, name) => { if (c.player < 0) return; addStat('bought'); progress((g) => g.buy === name); });
  gb.on('missionDone', (id) => progress((g) => g.mission === id));
  const WATCH = new Set();   // any named event can be a goal or an achievement
  const watchEvents = () => {
    const names = [];
    for (const q of Object.values(Q.all)) for (const g of q.goals) if (g.event) names.push(g.event);
    for (const a of ACH) if (a.when && a.when.event) names.push(a.when.event);
    for (const n of names) if (!WATCH.has(n)) { WATCH.add(n); gb.on(n, () => { progress((g) => g.event === n); checkAchievements(n); }); }
  };
  gb.phase('react', () => {   // places to reach
    const ps = gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state);
    for (const id of Q.order) {
      const q = Q.all[id], s = st(id); if (s.state !== 'active') continue;
      q.goals.forEach((g, i) => {
        if (!g.reach || (s.have[i] || 0) >= g.n) return;
        const [x, y, z] = g.reach, r = g.radius || 2.5;
        if (ps.some((c) => Math.hypot(c.state.pos.x - x, c.state.pos.z - z) < r && Math.abs(c.state.pos.y - (y || 0)) < 3)) progress((g2) => g2 === g, g.n);
      });
    }
    // the arrow points at the tracked quest's next place to go
    if (gb.kit.hudObjective) {
      const q = Q.tracked && Q.all[Q.tracked], s = q && st(q.id);
      const g = q && s.state === 'active' && q.goals.find((g2, i) => g2.reach && (s.have[i] || 0) < g2.n);
      const key = g ? g.reach.join(',') : '';
      if (key !== Q.arrow) { Q.arrow = key; if (g) gb.kit.hudObjective(g.reach, goalText(g)); else if (Q.hadArrow) gb.kit.hudObjective(null); Q.hadArrow = !!g; }
    }
  });
  // ---- the tracked quest on screen
  const css = document.createElement('style');
  css.textContent = `#questtrack { position: fixed; right: max(12px, env(safe-area-inset-right, 0px)); top: calc(64px + env(safe-area-inset-top, 0px)); z-index: 4; pointer-events: none;
    background: rgba(20,24,29,.72); color: #fff; border-radius: 8px; padding: 6px 10px; font: 600 12px system-ui, sans-serif; max-width: 220px; }
  #questtrack b { display: block; color: #ffb020; margin-bottom: 2px; } #questtrack div.done { opacity: .5; text-decoration: line-through; }
  body.editing #questtrack, body.scene #questtrack { display: none; }
  @media (max-width: 600px) { #questtrack { top: auto; bottom: calc(200px + env(safe-area-inset-bottom, 0px)); right: 8px; max-width: 160px; font-size: 11px; } }
  #journal .q { border-left: 3px solid #ffb020; padding: 4px 8px; margin: 6px 0; } #journal .q.done { border-color: #6fe08a; opacity: .75; } #journal .q.on { background: rgba(255,176,32,.12); }
  #journal .goal.done { text-decoration: line-through; opacity: .6; } #journal .ach { opacity: .45; } #journal .ach.got { opacity: 1; }`;
  document.head.appendChild(css);
  const track = document.createElement('div'); track.id = 'questtrack'; track.hidden = true; document.body.appendChild(track);
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function renderTrack() {
    const q = Q.tracked && Q.all[Q.tracked];
    if (!q || st(q.id).state !== 'active') { track.hidden = true; return; }
    const v = view(q.id);
    track.hidden = false;
    track.innerHTML = '<b>' + esc(v.title) + '</b>' + v.goals.map((g) => '<div class="' + (g.done ? 'done' : '') + '">' + esc(g.text) + (g.n > 1 ? ' ' + g.have + '/' + g.n : '') + '</div>').join('');
  }
  // ---- the journal
  const sheet = gb.ui.sheet('journal', 'Journal', () => renderJournal());
  function renderJournal() {
    const h = [], ids = Q.order.filter((id) => st(id).state !== 'hidden');
    const act = ids.filter((id) => st(id).state === 'active'), done = ids.filter((id) => st(id).state === 'done');
    const qhtml = (id) => { const v = view(id); return '<div class="q ' + (v.state === 'done' ? 'done' : '') + (Q.tracked === id ? ' on' : '') + '" data-q="' + esc(id) + '"><b>' + esc(v.title) + '</b>' + (v.text ? '<div class="note">' + esc(v.text) + '</div>' : '') +
      v.goals.map((g) => '<div class="goal ' + (g.done ? 'done' : '') + '">• ' + esc(g.text) + (g.n > 1 ? ' ' + g.have + '/' + g.n : '') + '</div>').join('') + '</div>'; };
    h.push('<p class="note">Quests' + (act.length > 1 ? ' (tap one to follow it)' : '') + '</p>');
    h.push(act.length ? act.map(qhtml).join('') : '<p class="note">Nothing to do right now.</p>');
    if (done.length) h.push('<p class="note">Done</p>' + done.map(qhtml).join(''));
    const M = gb.missions && Object.values(gb.missions.MISSIONS.all);
    if (M && M.length) h.push('<p class="note">Missions</p>' + M.map((m) => '<div class="q ' + (m.state === 'done' ? 'done' : '') + '"><b>' + esc(m.title) + '</b> <span class="note">' + esc(m.state === 'active' ? (m.steps[m.step] && m.steps[m.step].text) || 'on it' : m.state) + '</span></div>').join(''));
    if (ACH.length) h.push('<p class="note">Achievements ' + Object.keys(PROG.achievements).filter((k) => ACH.some((a) => a.id === k)).length + '/' + ACH.length + '</p>' + ACH.map((a) => '<div class="ach ' + (PROG.achievements[a.id] ? 'got' : '') + '">' + (PROG.achievements[a.id] ? '★ ' : '☆ ') + esc(a.title || a.id) + (a.text ? ' <span class="note">' + esc(a.text) + '</span>' : '') + '</div>').join(''));
    const S = Object.entries(PROG.stats);
    if (S.length) h.push('<p class="note">All-time: ' + S.map((q) => esc(q[0]) + ' ' + q[1]).join(' · ') + '</p>');
    sheet.body.innerHTML = h.join('');
  }
  gb.ui.tap(sheet.body, (e) => { const el = e.target.closest('[data-q]'); if (!el || st(el.dataset.q).state !== 'active') return; Q.tracked = el.dataset.q; renderTrack(); renderJournal(); });
  I.action('journal', { keys: ['KeyJ'], hint: 'quest journal', players: 'one', touch: { label: 'Journal', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('journal')) sheet.toggle(); });

  // ---- from the game file, and back from a save
  for (const s of gb.config.quests || []) defineQuest(s);
  watchEvents();
  gb.phase('ui', function startOnce() {
    if (startOnce.done || !hero()) return; startOnce.done = true;
    for (const id of Q.order) { const q = Q.all[id]; if (q.auto !== false && !q.after && st(id).state === 'hidden') startQuest(id); }
    checkAchievements(); renderTrack();
  });
  gb.on('load', () => {
    for (const id of Q.order) { const q = Q.all[id]; if (q.auto !== false && !q.after && st(id).state === 'hidden') startQuest(id); }   // a save from before the quest existed
    for (const id of Q.order) { const s = st(id); for (const u of s.unlocks || []) { const p = u.split(':'); if (gb.kit.unlock) gb.kit.unlock(p[0], p[1]); } }
    if (!Q.tracked || st(Q.tracked).state !== 'active') Q.tracked = Q.order.find((k) => st(k).state === 'active') || null;
    renderTrack();
  });
  return { Q, PROG, startQuest, complete, achieve, addStat,
    kit: {
      quest: (spec) => { const q = defineQuest(spec); watchEvents(); if (q.auto !== false && !q.after && hero()) startQuest(q.id); return q.id; },
      startQuest: (id) => startQuest(id), completeQuest: (id) => complete(id), quests: () => Q.order.map(view),
      trackQuest: (id) => { if (Q.all[id]) { Q.tracked = id; renderTrack(); } return Q.tracked; }, trackedQuest: () => Q.tracked,
      questFlag: (name) => progress((g) => g.flag === name),
      achieve: (id) => achieve(id), achievements: () => ACH.map((a) => ({ id: a.id, title: a.title || a.id, got: !!PROG.achievements[a.id] })),
      addAchievement: (a) => { ACH.push(a); watchEvents(); checkAchievements(); },
      stat: (name) => PROG.stats[name] || 0, addStat: (name, n) => addStat(name, n),
      unlockForever: (kind, name) => unlockForever(kind, name), forever: () => PROG.unlocks.slice(),
      resetProgress: () => { PROG = blank(); keep(); }, journal: (open) => (open === false ? sheet.close() : sheet.open())
    } };
});

// ===== kits/menus  (src/kits/menus.js)
GB.layer = 'kits';
/* MENUS: a title screen, a pause menu, settings, save slots and credits. A game switches them on with
   "modules": { "menus": true } and can say more in the game file:

     "menus": { "title": true, "subtitle": "A short game", "slots": 3, "pause": true, "credits": ["Made by ...", "Music: ..."] }

   Title: Continue (the newest save), New game, Load, Settings, Credits. The world holds still behind it.
   Pause (Escape / P, controller Start, the Pause button): Resume, Save, Load, Journal (with the quest kit), Back to the
   checkpoint, Settings, Quit to title. Settings: sound, volume, look speed, camera distance, picture quality; kept on the
   device. kit.openMenu('title' | 'pause' | 'settings' | 'save' | 'load' | 'credits'), kit.closeMenu(), kit.menu() -> the
   screen showing or null, kit.menuSettings(). Events: 'menu' (screen | null), 'newGame'. */
GB.module('menus', { needs: ['ui', 'input', 'sound', 'camera', 'hero', 'motion'], uses: ['missions', 'quests', 'batch', 'health'], on: false }, (gb) => {
  const I = gb.input, SFX = gb.sound.SFX, game = gb.game;
  const CFG = Object.assign({ title: true, subtitle: '', slots: 3, pause: true, credits: [] }, gb.config.menus || {});
  const KEY = 'greybox2-menus:' + (game.title || 'greybox');
  const SET = { volume: 0.6, look: 1 };
  try { Object.assign(SET, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (err) { /* storage blocked */ }
  const keepSet = () => { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (err) { /* storage blocked */ } };
  const LOOKS = ['mouseLook', 'touchLook', 'padLook'];
  function applySettings() {
    SFX.volume = SET.volume; if (SFX.master) SFX.master.gain.value = SET.volume;
    const s = gb.settings.input; if (s) for (const k of LOOKS) s.values[k] = s.schema[k].value * SET.look;
  }
  gb.on('started', applySettings);
  const css = document.createElement('style');
  css.textContent = `#gbmenu { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
    background: radial-gradient(ellipse at center, rgba(16,20,26,.55), rgba(8,10,13,.88)); color: #fff; font: 600 14px system-ui, sans-serif; text-align: center;
    padding: calc(16px + env(safe-area-inset-top, 0px)) 16px calc(16px + env(safe-area-inset-bottom, 0px)); box-sizing: border-box; overflow: auto; }
  #gbmenu h1 { font-size: clamp(30px, 9vw, 64px); margin: 0; letter-spacing: .02em; text-shadow: 0 3px 12px #000; }
  #gbmenu h2 { font-size: 20px; margin: 0 0 6px; } #gbmenu .sub { opacity: .75; margin: 0 0 14px; }
  #gbmenu button { min-width: 220px; min-height: 46px; font: 700 16px system-ui, sans-serif; color: #fff; background: rgba(40,46,54,.9); border: 1px solid rgba(255,255,255,.18);
    border-radius: 10px; padding: 8px 18px; cursor: pointer; } #gbmenu button:focus, #gbmenu button:hover { border-color: var(--accent, #ffb020); outline: none; }
  #gbmenu button.main { background: var(--accent, #ffb020); color: #14181d; } #gbmenu button[disabled] { opacity: .4; }
  #gbmenu .set { display: flex; align-items: center; gap: 8px; } #gbmenu .set button { min-width: 46px; } #gbmenu .set span { min-width: 150px; }
  #gbmenu .credits p { margin: 4px 0; opacity: .85; }
  body.menu-up #touch, body.menu-up #hud, body.menu-up #questtrack, body.menu-up #prompt { display: none !important; }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'gbmenu'; el.hidden = true; document.body.appendChild(el);
  let screen = null, back = null, sel = 0;
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const slotName = (i) => (i === 'auto' ? 'auto' : 'slot' + i);
  const read = (slot) => (gb.missions ? gb.missions.readSave(slot) : null);
  const when = (s) => (s ? new Date(s.time).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  function newest() {
    let best = null;
    for (const k of ['auto', ...Array.from({ length: CFG.slots }, (_, i) => slotName(i + 1))]) { const s = read(k); if (s && (!best || s.time > best.s.time)) best = { k, s }; }
    return best;
  }
  const B = (a, label, cls, off) => '<button type="button" data-a="' + a + '" class="' + (cls || '') + '"' + (off ? ' disabled' : '') + '>' + esc(label) + '</button>';
  function render() {
    const h = [];
    if (screen === 'title') {
      h.push('<h1>' + esc(game.title || 'Greybox') + '</h1>' + (CFG.subtitle ? '<p class="sub">' + esc(CFG.subtitle) + '</p>' : '<p class="sub"></p>'));
      const n = newest();
      if (n) h.push(B('continue', 'Continue', 'main'));
      h.push(B('new', 'New game', n ? '' : 'main'));
      if (gb.missions) h.push(B('load', 'Load'));
      h.push(B('settings', 'Settings'));
      if (CFG.credits.length) h.push(B('credits', 'Credits'));
    } else if (screen === 'pause') {
      h.push('<h2>Paused</h2>' + B('resume', 'Resume', 'main'));
      if (gb.missions) h.push(B('save', 'Save') + B('load', 'Load'));
      if (gb.kit.journal) h.push(B('journal', 'Journal'));
      h.push(B('checkpoint', 'Back to the checkpoint'));
      h.push(B('settings', 'Settings'));
      if (CFG.title) h.push(B('quit', 'Quit to title'));
    } else if (screen === 'save' || screen === 'load') {
      h.push('<h2>' + (screen === 'save' ? 'Save to' : 'Load') + '</h2>');
      const slots = (screen === 'load' ? ['auto'] : []).concat(Array.from({ length: CFG.slots }, (_, i) => i + 1));
      for (const i of slots) { const s = read(slotName(i)); h.push(B('slot:' + i, (i === 'auto' ? 'Autosave' : 'Slot ' + i) + ' · ' + (s ? when(s) : 'empty'), '', screen === 'load' && !s)); }
      h.push(B('back', 'Back'));
    } else if (screen === 'settings') {
      const st = gb.settings.camera;
      h.push('<h2>Settings</h2>' + B('sound', 'Sound: ' + (SFX.on ? 'on' : 'off')));
      const row = (k, label, v) => '<div class="set">' + B(k + ':-', '−') + '<span>' + label + ' ' + v + '</span>' + B(k + ':+', '+') + '</div>';
      h.push(row('volume', 'Volume', Math.round(SET.volume * 100) + '%'));
      h.push(row('look', 'Look speed', SET.look.toFixed(1) + '×'));
      if (st) h.push(row('dist', 'Camera', st.values.dist.toFixed(1) + ' m'));
      if (gb.kit.setQuality) h.push(B('quality', 'Picture: ' + gb.kit.quality().want));
      h.push(B('back', 'Back', 'main'));
    } else if (screen === 'credits') {
      h.push('<h2>Credits</h2><div class="credits">' + CFG.credits.map((l) => '<p>' + esc(l) + '</p>').join('') + '<p>Made with Greybox</p></div>' + B('back', 'Back', 'main'));
    }
    el.innerHTML = h.join('');
    const bs = el.querySelectorAll('button:not([disabled])'); sel = Math.min(sel, bs.length - 1);
    if (bs[sel] && !document.body.classList.contains('touch')) bs[sel].focus({ preventScroll: true });
  }
  function open(s, from) {
    if (s !== 'title' && s !== 'pause' && !screen) back = null; else if (from) back = from;
    screen = s; sel = 0; el.hidden = false; document.body.classList.add('menu-up');
    gb.freeze('menu', true); if (document.pointerLockElement) document.exitPointerLock();
    render(); gb.emit('menu', s);
  }
  function close() {
    screen = null; back = null; el.hidden = true; document.body.classList.remove('menu-up');
    gb.freeze('menu', false); gb.emit('menu', null);
  }
  const up = () => (back ? open(back) : close());
  function act(a) {
    const h = gb.hero.hero;
    if (a === 'continue') { const n = newest(); if (n) gb.kit.load(n.k); close(); }
    else if (a === 'new') { close(); gb.emit('newGame'); }
    else if (a === 'resume') close();
    else if (a === 'save' || a === 'load' || a === 'settings' || a === 'credits') open(a, screen);
    else if (a === 'back') up();
    else if (a.startsWith('slot:')) {
      const k = slotName(a.slice(5) === 'auto' ? 'auto' : +a.slice(5));
      if (screen === 'save') { if (gb.kit.save(k)) gb.ui.toast('Saved'); render(); }
      else if (gb.kit.load(k)) { close(); gb.ui.toast('Loaded'); }
    }
    else if (a === 'journal') { close(); gb.kit.journal(true); }
    else if (a === 'checkpoint') { close(); if (gb.health && gb.health.hp(h).dead) gb.health.revive(h); else gb.motion.spawn(h); }
    else if (a === 'quit') { close(); location.reload(); }
    else if (a === 'sound') { gb.sound.toggleSound(); render(); }
    else if (a === 'quality') { const Q = ['auto', 'high', 'medium', 'low']; gb.kit.setQuality(Q[(Q.indexOf(gb.kit.quality().want) + 1) % Q.length]); render(); }
    else if (/^(volume|look|dist):/.test(a)) {
      const [k, d] = a.split(':'), s = d === '+' ? 1 : -1;
      if (k === 'volume') SET.volume = Math.max(0, Math.min(1, Math.round((SET.volume + s * 0.1) * 10) / 10));
      if (k === 'look') SET.look = Math.max(0.4, Math.min(2.5, Math.round((SET.look + s * 0.1) * 10) / 10));
      if (k === 'dist') { const c = gb.settings.camera; c.values.dist = Math.max(c.schema.dist.min, Math.min(c.schema.dist.max, c.values.dist + s * 0.5)); }
      keepSet(); applySettings(); render();
    }
  }
  gb.ui.tap(el, (e) => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled) { gb.sound.audioUnlock(); act(b.dataset.a); } });
  // the controller and keys work the menu too: up and down to choose, A / Enter to press, B / Escape to go back
  const openSheet = () => !!document.querySelector('.sheet:not([hidden])');
  I.action('pause', { keys: ['Escape', 'KeyP'], pad: 9, players: 'one', hint: 'pause', priority: 3, touch: { label: 'Pause', menu: true, pin: true },
    when: () => CFG.pause && !screen && !openSheet() && !document.body.classList.contains('scene') && !document.body.classList.contains('editing') && !(gb.kit.watching && gb.kit.watching() !== null) });
  const pads = { 12: -1, 13: 1, 0: 'ok', 1: 'back', 9: 'back' }, prevPad = {};
  gb.phase('input', () => {
    if (!screen) { if (I.one.pressed('pause')) open('pause'); return; }
    for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) {
      if (!gp) continue;
      for (const [i, what] of Object.entries(pads)) {
        const down = gp.buttons[i] && gp.buttons[i].pressed, k = gp.index + ':' + i;
        if (down && !prevPad[k]) nav(what);
        prevPad[k] = down;
      }
    }
  });
  function nav(what) {
    const bs = [...el.querySelectorAll('button:not([disabled])')];
    if (what === 'ok') { if (bs[sel]) act(bs[sel].dataset.a); return; }
    if (what === 'back') { if (screen === 'title') return; if (screen === 'pause') close(); else up(); return; }
    sel = (sel + what + bs.length) % bs.length; if (bs[sel]) bs[sel].focus({ preventScroll: true });
  }
  window.addEventListener('keydown', (e) => {
    if (!screen) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); nav('back'); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); nav(1); } else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); nav(-1); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); nav('ok'); }
  }, true);
  if (CFG.title && !/[?&](boot|notitle)=/.test(location.search)) open('title');
  return { open, close,
    kit: {
      openMenu: (s) => open(s || 'pause'), closeMenu: () => close(), menu: () => screen,
      menuSettings: () => Object.assign({ sound: SFX.on, quality: gb.kit.quality ? gb.kit.quality().want : null }, SET)
    } };
});

// ===== kits/physics  (src/kits/physics.js)
GB.layer = 'kits';
/* PHYSICS: bodies bump into each other by weight (from greybox v22): characters shove each other aside, someone much
   heavier knocks you down, and other kits register their bodies (the mount, the dog, creatures) to join in. A seesaw
   tips by the weight on each end and flings whoever is on the high end; a wrecking ball swings forever.

   Things: { type: 'seesaw', at: [x, y, z], length, width }        y = the pivot's height
           { type: 'wreckingball', at: [x, y, z], length, swing }  x, y, z = where the chain hangs from; it swings along x */
GB.module('physics', { needs: ['level', 'motion', 'character', 'sound', 'render', 'camera'], uses: ['props'] }, (gb) => {
  const LV = gb.level, M = gb.motion, { scene } = gb.render, { sfx } = gb.sound;
  const BODIES = [];   // providers of other bodies: () => [{ b, R, h, m, cr }]
  function bodies() {
    const list = [];
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || c.riding || c.rd.on || P.zip || P.climb || P.mantle || c.posedBy || c.attached) continue;
      list.push({ b: P, R: M.tuneFor(c).radius, h: M.bodyH(c), m: c.weight, c });
    }
    for (const f of BODIES) for (const q of f() || []) list.push(q);
    return list;
  }
  const PROPS = () => gb.props ? gb.props.PROPS : [];
  function collideBodies(dt) {
    for (const c of gb.character.ALL) if (c.state) c.state.bumpT = Math.max(0, (c.state.bumpT || 0) - dt);
    const L = bodies();
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const A = L[i], B = L[j], a = A.b, b = B.b;
      if (a.pos.y >= b.pos.y + B.h * 0.8 || b.pos.y >= a.pos.y + A.h * 0.8) continue;   // one is on top of the other
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = A.R + B.R;
      if (d >= min) continue;
      const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, pen = min - d, wa = B.m / (A.m + B.m), wb = 1 - wa;
      a.pos.x -= nx * pen * wa; a.pos.z -= nz * pen * wa;
      b.pos.x += nx * pen * wb; b.pos.z += nz * pen * wb;
      const vn = (b.vel.x - a.vel.x) * nx + (b.vel.z - a.vel.z) * nz;
      if (vn >= 0) continue;
      const imp = -1.25 * vn / (1 / A.m + 1 / B.m);   // slightly bouncy
      a.vel.x -= nx * imp / A.m; a.vel.z -= nz * imp / A.m;
      b.vel.x += nx * imp / B.m; b.vel.z += nz * imp / B.m;
      bumped(A, B, -vn, -nx, -nz); bumped(B, A, -vn, nx, nz);
      if (-vn > 2.5) sfx('thunk', clamp(-vn / 10, 0.2, 0.9), a.pos);
    }
  }
  function bumped(Q, O, sp, nx, nz) {   // nx, nz: the way Q is shoved
    const heavier = O.m / Q.m;   // weights in hero units: an adult is 1
    if (Q.c && Q.b.bumpT <= 0 && heavier >= 2 && sp > 3.5) { Q.b.bumpT = 1.2; M.knock(Q.c, nx, nz, sp > 6.5 && heavier >= 3); }   // something much heavier
    else if (Q.c && sp > 1.5 && heavier < 2 && heavier > 0.25) M.stumble(Q.c, 'shove', nx, nz, 1.2 * Math.min(1.5, heavier));   // someone barging past
    else if (Q.cr && sp > 4 && O.m > Q.m * 2) { Q.b.vel.y = Math.max(Q.b.vel.y, 2 + sp * 0.25); Q.b.grounded = false; }   // little ones get bowled into the air
  }


  // ---- the seesaw: a plank on a pivot; its solid is a tilted ramp (topAt)
  const SEESAWS = [];
  function seesaw(px, py, pz, half, w) {
    const S = { px, py, pz, half: half || 3.2, th: 0.22, w: w || 1.6, ang: -0.28, angV: 0, max: 0.28, I: 30, on: new Map(), vy: new Map() };
    S.base = LV.box(S.px, 0, S.pz, 0.45, S.py - S.th / 2 - 0.01, 1.1, LV.colors.DARK);
    S.mesh = LV.addMesh(new T.BoxGeometry(S.half * 2, S.th, S.w), LV.colors.WARM);
    S.mesh.position.set(S.px, S.py, S.pz);
    S.solid = { x0: 0, x1: 0, z0: S.pz - S.w / 2, z1: S.pz + S.w / 2, y0: 0, y1: 0, ramp: { axis: 'x', sign: 1 }, climb: false, surface: 'wood',
      topAt: (x) => S.py + S.th / 2 / Math.cos(S.ang) + (clamp(x, S.solid.x0, S.solid.x1) - S.px) * Math.tan(S.ang) };
    LV.solids.push(S.solid);
    SEESAWS.push(S); syncSeesaw(S);
    return S;
  }
  function syncSeesaw(S) {
    const c = Math.cos(S.ang), sn = Math.abs(Math.sin(S.ang));
    S.solid.x0 = S.px - S.half * c; S.solid.x1 = S.px + S.half * c;
    S.solid.y0 = S.py - S.th / 2 - S.half * sn; S.solid.y1 = S.py + S.th / 2 / c + S.half * sn;
    S.mesh.rotation.z = S.ang;
  }
  function seesawRiders(S) {
    const L = bodies().filter((q) => q.b.grounded).map((q) => ({ b: q.b, m: q.m, c: q.c }));
    for (const p of PROPS()) if (!p.carried && p.grounded) L.push({ b: p, m: p.k.mass });
    const s = S.solid;
    return L.filter((q) => q.b.pos.x > s.x0 && q.b.pos.x < s.x1 && q.b.pos.z > s.z0 && q.b.pos.z < s.z1 && Math.abs(q.b.pos.y - LV.topAt(s, q.b.pos.x, q.b.pos.z)) < 0.15);
  }
  function updateSeesaw(S, dt) {
    const riders = seesawRiders(S);
    let I = S.I, torque = 0;
    const now = new Map();
    for (const q of riders) {
      const r = q.b.pos.x - S.px;
      I += q.m * r * r; torque += q.m * r;
      now.set(q.b, true);
      const vy = S.vy.get(q.b) || 0;   // just landed: its fall kicks the plank
      if (!S.on.has(q.b) && vy < -1.5) S.kick = (S.kick || 0) + q.m * vy * r * 1.3;
    }
    S.angV += -9.8 * torque * Math.cos(S.ang) / I * dt + (S.kick || 0) / I;
    S.kick = 0;
    S.angV *= Math.exp(-0.6 * dt);
    S.ang += S.angV * dt;
    if (Math.abs(S.ang) >= S.max) {   // hits the stop: whoever is on the rising end keeps going up
      const sign = Math.sign(S.ang);
      S.ang = sign * S.max;
      if (S.angV * sign > 0) {
        const w = Math.abs(S.angV);
        if (w > 0.5) {
          for (const q of riders) {
            const r = q.b.pos.x - S.px;
            if (r * sign <= 0.3) continue;
            q.b.vel.y = w * Math.abs(r) * 1.6 + 1.5; q.b.vel.x += sign * w * 0.6; q.b.grounded = false;
            if (q.c) { q.b.coyote = 0; q.b.jumpKind = 'high'; }
          }
          sfx('thunk', clamp(w / 3, 0.3, 1), S.mesh.position); sfx('boing', 1, S.mesh.position);
        } else if (w > 0.15) sfx('thunk', 0.4);
        S.angV *= -0.15;
      }
    } else if (Math.abs(S.angV) > 0.4 && Math.random() < dt * 3) sfx('creak', 0.4, S.mesh.position);
    syncSeesaw(S);
    for (const q of riders) if (q.b.grounded) q.b.pos.y = LV.topAt(S.solid, q.b.pos.x, q.b.pos.z);   // riders move with the plank
    S.on = now;
    S.vy = new Map(bodies().map((q) => [q.b, q.b.vel.y]).concat(PROPS().map((p) => [p, p.vel.y])));
  }

  // The wrecking ball: a pendulum that never stops. It ragdolls the skeleton and sends everything else flying.
  const WRECKS = [];
  function wreckingBall(ax, ay, az, len, swing) {
    const W = { ax, ay, az, L: len || 8.4, r: 0.8, th: swing || 0.95, amp: swing || 0.95, w: 0, pos: new T.Vector3(), vel: new T.Vector3(), cool: new Map() };
    W.pieces = [];
    for (const x of [-8.3, 8.3]) W.pieces.push(LV.box(W.ax + x, 0, W.az, 0.5, W.ay, 0.5, LV.colors.DARK));   // posts
    W.pieces.push(LV.box(W.ax, W.ay, W.az, 17.1, 0.45, 0.5, LV.colors.DARK));   // the beam
    W.ball = new T.Mesh(new T.SphereGeometry(W.r, 28, 18), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.3, metalness: 0.6 }));
    W.ball.castShadow = true; scene.add(W.ball);
    W.chain = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), new T.MeshStandardMaterial({ color: 0x55606b, roughness: 0.4, metalness: 0.5 }));
    W.chain.castShadow = true; scene.add(W.chain);
    WRECKS.push(W);
    return W;
  }
  function updateWreck(W, dt) {
    const g = 9.8;
    for (let i = 0; i < 4; i++) { W.w += -(g / W.L) * Math.sin(W.th) * dt / 4; W.th += W.w * dt / 4; }
    // Keep it swinging at the same height forever (a little motor at the top).
    const E = 0.5 * W.L * W.L * W.w * W.w + g * W.L * (1 - Math.cos(W.th)), E0 = g * W.L * (1 - Math.cos(W.amp));
    if (Math.abs(W.w) > 0.2) W.w *= 1 + clamp((E0 - E) / E0, -0.05, 0.05) * 0.5;
    W.pos.set(W.ax + Math.sin(W.th) * W.L, W.ay - Math.cos(W.th) * W.L, W.az);
    W.vel.set(Math.cos(W.th) * W.L * W.w, Math.sin(W.th) * W.L * W.w, 0);
    W.ball.position.copy(W.pos);
    W.chain.position.set((W.ax + W.pos.x) / 2, (W.ay + W.pos.y) / 2, W.az);
    W.chain.scale.y = W.L - W.r * 0.8; W.chain.rotation.z = W.th;
    if (Math.abs(W.th) < 0.05 && Math.random() < 0.5) sfx('whoosh', 0.3, W.pos);
    for (const [k, t] of W.cool) { if (t - dt <= 0) W.cool.delete(k); else W.cool.set(k, t - dt); }
    const L = bodies();
    for (const p of PROPS()) if (!p.carried) L.push({ b: p, R: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2, m: p.k.mass, prop: true });
    for (const q of L) {
      const b = q.b, cy = clamp(W.pos.y, b.pos.y + q.R * 0.5, b.pos.y + q.h - q.R * 0.5);
      const dx = b.pos.x - W.pos.x, dy = cy - W.pos.y, dz = b.pos.z - W.pos.z, d = Math.hypot(dx, dy, dz);
      if (d >= W.r + q.R) continue;
      const hd = Math.hypot(dx, dz) || 1, nx = dx / hd, nz = dz / hd;
      b.pos.x = W.pos.x + nx * Math.max(hd, W.r + q.R + 0.02); b.pos.z = W.pos.z + nz * Math.max(hd, W.r + q.R + 0.02);
      if (W.cool.has(b)) continue;
      W.cool.set(b, 0.8);
      const k = 1 / Math.sqrt(Math.max(0.5, q.m / 2)), sp = Math.abs(W.vel.x);
      const vx = (W.vel.x * 1.3 + nx * 3) * k, vy = (3 + sp * 0.6) * k, vz = (nz * 4 + Math.sign(dz || 1) * sp * 0.25) * k;
      sfx('clang', clamp(sp / 8, 0.3, 1), W.pos);
      if (q.c) { M.hitRagdoll(q.c, vx, vy, vz, 5); gb.character.say(q.c, 'Whoa!'); if (q.c.player === 0) gb.camera.shake(0.5); continue; }
      b.vel.set(vx, vy, vz);
      if ('grounded' in b) b.grounded = false;
      if (q.cr && q.cr.state === 'fly') q.cr.state = 'land';
    }
  }

  // A wrecking ball is something to flinch from.
  M.hook('threat', (c, px, py, pz, closing) => {
    for (const W of WRECKS) if (Math.abs(W.pos.y - (py + 1)) < 2.5) { const t = closing(W.pos.x, W.pos.z, W.vel.x, W.vel.z, 0.6); if (t && Math.hypot(W.pos.x - px, W.pos.z - pz) < 5) return t; }
    return null;
  });
  gb.phase('react', (dt) => { collideBodies(dt); for (const S of SEESAWS) updateSeesaw(S, dt); for (const W of WRECKS) updateWreck(W, dt); });
  if (gb.props) gb.props.hitter(() => WRECKS.map((W) => ({ pos: W.pos, vel: W.vel, r: W.r, h: W.r * 2 })));
  gb.thing('seesaw', { label: 'Seesaw', place: (s) => { const [x, y, z] = s.at || [0, 1, 0]; return seesaw(x, y || 1, z, (s.length || 6.4) / 2, s.width); },
    remove: (S) => { SEESAWS.splice(SEESAWS.indexOf(S), 1); LV.removePiece(S.base); LV.removePiece({ solid: S.solid, mesh: S.mesh }); } });
  gb.thing('wreckingball', { label: 'Wrecking ball', place: (s) => { const [x, y, z] = s.at || [0, 9.6, 0]; return wreckingBall(x, y, z, s.length, s.swing); },
    remove: (W) => { WRECKS.splice(WRECKS.indexOf(W), 1); for (const p of W.pieces) LV.removePiece(p); gb.render.dispose(W.ball); gb.render.dispose(W.chain); } });
  return { bodies, BODIES, body: (fn) => BODIES.push(fn), SEESAWS, WRECKS, seesaw, wreckingBall,
    kit: { seesaw: (x, y, z, length, width) => seesaw(x, y, z, (length || 6.4) / 2, width), wreckingBall: (x, y, z, length, swing) => wreckingBall(x, y, z, length, swing) } };
});

// ===== kits/playas  (src/kits/playas.js)
GB.layer = 'kits';
/* PLAY AS: player one takes over any character in the world (from greybox v22's 30-play-as.js, now any character
   through the character type): ] (or Play as) switches to the nearest one she is not playing, in turn; the one she
   left goes back to its own brain (the hero stands and waits). A creature plays with its own body: the spider walks
   up walls, the eagle flies. kit.playAs(c) takes over a given one; kit.playAs() goes back to the hero. */
GB.module('playas', { needs: ['character', 'input', 'ui', 'camera', 'hero', 'sound'] }, (gb) => {
  const idle = (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined; };
  const current = () => gb.character.ALL.find((c) => c.player === 0 && !c.off);
  function take(c) {
    const was = current();
    if (!c || c === was || c.off) return false;
    if (c.player > 0) return false;   // someone else's
    if (was) {
      if (was.riding && gb.kit.dismount) gb.kit.dismount(was);
      was.player = -1; was.brain = was.ownBrain !== undefined ? was.ownBrain : idle; was.ownBrain = undefined;
      was.intent.world = true; was.intent.wx = was.intent.wz = 0;
    }
    if (c.mount && c.mount.rider) return false;
    c.ownBrain = c.brain; c.brain = gb.character.playerBrain(0); c.player = 0;
    if (c.dog) c.dog.mode = 'follow';
    gb.camera.cam.dist = c.creature ? Math.max(gb.camera.cam.dist, c.creature.cfg.camDist * 0.8) : gb.camera.cam.dist;
    gb.ui.toast('Playing as ' + (c === gb.hero.hero ? 'yourself' : c.name || 'them'));
    gb.sound.sfx('click');
    gb.emit('playAs', c, was);
    return true;
  }
  function next() {
    const me = current() || gb.hero.hero, p = me.state.pos;
    const list = gb.character.ALL.filter((c) => c !== me && !c.off && c.state && c.player < 1 && !c.out && !(c.mount && c.mount.rider))
      .sort((a, b) => a.state.pos.distanceTo(p) - b.state.pos.distanceTo(p));
    const pick = me !== gb.hero.hero && list[0] && list[0].state.pos.distanceTo(p) > 30 ? gb.hero.hero : list[0];
    return take(pick || gb.hero.hero);
  }
  gb.input.action('playAs', { keys: ['BracketRight'], hint: 'play as the nearest character', players: 'one', when: () => !gb.frozen, touch: { label: 'Play as', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('playAs')) next(); });
  // The camera follows whoever player one plays (creatures and riders have their own, higher focus).
  gb.camera.focus('playAs', () => {
    const c = current();
    if (!c || c === gb.hero.hero || c.creature || !c.state) return null;
    return { x: c.state.pos.x, y: c.state.visY + 1.3 * c.K, z: c.state.pos.z };
  }, 2);
  return { take, next, kit: { playAs: (c) => take(c || gb.hero.hero), playing: () => current(), playNext: () => next() } };
});

// ===== kits/players  (src/kits/players.js)
GB.layer = 'kits';
/* PLAYERS: up to four on one screen. Player one is the keyboard, mouse, touch and the first controller. Any other
   controller joins by pressing Menu (or the Players button adds one); each new player is a full character with the
   hero's moves, made from the game file's cast (or the hero's body in their own colours). On their controller: View
   changes their character, holding Menu leaves. The camera frames everyone and pulls back as they spread out;
   someone too far away is brought back beside player one. */
GB.module('players', { needs: ['character', 'input', 'camera', 'ui', 'hero', 'motion', 'render'], uses: ['cast'] }, (gb) => {
  const I = gb.input, MAX = 4;
  const SLOT_COLORS = [null,
    { spine: 0x2ec4b6, left: 0xb36bff, right: 0xffd166 },
    { spine: 0xff6fb5, left: 0x7cd65a, right: 0x5ad1ff },
    { spine: 0xf4f1ea, left: 0xff8a3d, right: 0x8f7bff }];
  const TAG = ['', '#2ec4b6', '#ff6fb5', '#f4f1ea'];
  const slots = [null, null, null, null];   // the character of each joined player (slot 0 is the hero)
  const labels = [];
  const designs = () => {   // what a player can be: the cast's designs, then the hero's body
    const cast = (gb.config.cast) || {};
    return Object.keys(cast).map((id) => ({ id, cfg: cast[id] })).concat([{ id: null, cfg: gb.config.hero || {} }]);
  };
  function bodyFor(slot, pick) {
    const list = designs(), d = list[pick % list.length];
    const cfg = Object.assign({}, d.cfg);
    cfg.colors = Object.assign({}, d.cfg.colors || {}, d.id ? {} : SLOT_COLORS[slot]);
    return { cfg, id: d.id };
  }
  function join(slot, padIndex) {
    if (slots[slot] || slot < 1 || slot >= MAX) return null;
    const h = gb.hero.hero.state, a = (slot - 1) * 2.1 - 2.1 + 1.2, fx = Math.cos(h.yaw), fz = -Math.sin(h.yaw);
    const b = bodyFor(slot, slot - 1);
    I.join(slot, padIndex);
    const c = gb.character.make({ name: 'player ' + (slot + 1), body: b.cfg, colors: b.cfg.colors, brain: gb.character.playerBrain(slot), player: slot,
      at: [h.pos.x + fx * a, h.pos.y + 0.2, h.pos.z + fz * a], yaw: h.yaw });
    if (b.cfg.movement) c.spec.body.movement = b.cfg.movement;
    c.pick = slot - 1; c.design = b.id;
    slots[slot] = c;
    labels[slot] = gb.ui.label('P' + (slot + 1), 'font:800 12px system-ui,sans-serif;background:none;color:' + TAG[slot] + ';text-shadow:0 0 3px #000');
    gb.ui.toast('Player ' + (slot + 1) + ' joined' + (padIndex >= 0 ? ' (controller ' + (padIndex + 1) + ')' : ''));
    gb.emit('playerJoined', slot, c);
    refresh();
    return c;
  }
  function leave(slot) {
    const c = slots[slot];
    if (!c) return;
    gb.character.remove(c); slots[slot] = null;
    labels[slot].remove(); labels[slot] = null;
    I.leave(slot);
    gb.ui.toast('Player ' + (slot + 1) + ' left');
    gb.emit('playerLeft', slot);
    refresh();
  }
  const count = () => 1 + slots.filter(Boolean).length;
  const freeSlot = () => { for (let i = 1; i < MAX; i++) if (!slots[i]) return i; return -1; };
  const usedPads = () => new Set(I.players.filter((p) => p.active && p.padIndex >= 0).map((p) => p.padIndex));
  // The Players button: add a player on a free controller (if player one is on the keyboard, the controller she isn't
  // using counts), or say what is needed.
  function addPlayer() {
    const slot = freeSlot();
    if (slot < 0) { gb.ui.toast('Four players already'); return; }
    const pads = [...I.gamepads()].filter((g) => g && g.connected), used = usedPads();
    let pad = pads.find((g) => !used.has(g.index));
    if (!pad && I.device !== 'pad') pad = pads.find((g) => g.index === I.one.padIndex);   // player one is on the keyboard: take hers
    if (!pad) { gb.ui.toast('Connect another controller, then press its Menu button'); return; }
    if (pad.index === I.one.padIndex) I.one.padIndex = -2;   // player one keeps the keyboard
    join(slot, pad.index);
  }
  function refresh() { gb.ui.button('bPlayers', count() > 1 ? 'Players: ' + count() : 'Add player'); }
  gb.ui.button('bPlayers', 'Add player', addPlayer);

  // A controller nobody has pressing Menu (Start) joins.
  const prevMenu = {};
  gb.phase('input', () => {
    const used = usedPads();
    for (const g of I.gamepads()) {
      if (!g || !g.connected) continue;
      const menu = !!(g.buttons[9] && g.buttons[9].pressed), was = prevMenu[g.index];
      prevMenu[g.index] = menu;
      if (menu && !was && !used.has(g.index) && freeSlot() > 0) join(freeSlot(), g.index);
    }
  });
  // Their own controls: View changes character, holding Menu leaves.
  I.action('nextLook', { pad: 8, when: (p) => p.index > 0 });
  I.action('leave', { padHold: 9, when: (p) => p.index > 0 });
  gb.phase('think', () => {
    for (let i = 1; i < MAX; i++) {
      const c = slots[i]; if (!c) continue;
      const p = I.player(i);
      if (p.pressed('leave')) { leave(i); continue; }
      if (p.pressed('nextLook')) {
        c.pick = (c.pick + 1) % designs().length;
        const b = bodyFor(i, c.pick);
        gb.character.rebuild(c, b.cfg, b.cfg.colors); c.design = b.id;
        gb.ui.toast('Player ' + (i + 1) + ': ' + (b.cfg.name || b.id || 'hero body'));
      }
    }
  });
  // Keep everyone in one view: someone too far away comes back beside player one.
  gb.phase('physics', () => {
    const h = gb.hero.hero.state;
    for (let i = 1; i < MAX; i++) {
      const c = slots[i]; if (!c) continue;
      const P = c.state;
      if (Math.hypot(P.pos.x - h.pos.x, P.pos.z - h.pos.z) > 28 || P.pos.y < -20) {
        gb.motion.teleport(c, h.pos.x - Math.sin(h.yaw) * 1.5, h.pos.y + 0.5, h.pos.z - Math.cos(h.yaw) * 1.5);
        gb.ui.toast('Player ' + (i + 1) + ' caught up');
      }
    }
  });
  // The shared camera: aimed at the middle of everyone, far enough back to see them all.
  gb.camera.focus('players', () => {
    if (count() < 2) return null;
    const all = [gb.hero.hero].concat(slots.filter(Boolean));
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y = 0;
    for (const c of all) { const P = c.state; x0 = Math.min(x0, P.pos.x); x1 = Math.max(x1, P.pos.x); z0 = Math.min(z0, P.pos.z); z1 = Math.max(z1, P.pos.z); y += P.visY + 1.2 * c.K; }
    const spread = Math.hypot(x1 - x0, z1 - z0);
    return { x: (x0 + x1) / 2, y: y / all.length, z: (z0 + z1) / 2, dist: Math.max(gb.camera.cam.dist, 3 + spread * 0.85) };
  }, 10);
  const head = new T.Vector3();
  gb.phase('ui', () => {
    for (let i = 1; i < MAX; i++) {
      const c = slots[i], L = labels[i]; if (!c || !L) continue;
      c.nodes.head.getWorldPosition(head); head.y += 0.4 * c.K;
      L.at(head, gb.render.camera);
      L.el.style.transform += ' translate(-50%,-100%)';
    }
  });
  return { slots, join, leave, count, addPlayer,
    kit: { players: () => count(), addPlayer: (padIndex) => { const s = freeSlot(); return s > 0 ? join(s, padIndex === undefined ? -1 : padIndex) : null; }, removePlayer: (n) => leave(n - 1), playerChar: (n) => n === 1 ? gb.hero.hero : slots[n - 1] } };
});

// ===== kits/posemode  (src/kits/posemode.js)
GB.layer = 'kits';
/* POSE MODE (from greybox v22): P (or hold View) freezes the world. Pick any joint of any character, people and
   creatures alike (tap or click it, or step through), and turn it on X, Y and Z. Save keeps it: a person's pose plays
   as emote 9 ("My pose") and goes into the game file's poses; Copy gives the JSON. J shows the hero's joint names.
     Keys: [ ] joint · Tab next character · WASD turn X / Y · Q E turn Z (Shift: fine) · Backspace reset joint · P / Esc done
     Controller: d-pad left / right joint · d-pad up next character · stick turns X / Y · LB RB turn Z · A reset · B done */
GB.module('posemode', { needs: ['character', 'input', 'ui', 'camera', 'render'] }, (gb) => {
  const I = gb.input, PM = { on: false, ci: 0, idx: 0, held: { x: 0, y: 0, z: 0 } };
  const chars = () => gb.character.ALL.filter((c) => !c.off && c.jointList && c.jointList.length);
  const sel = () => { const cs = chars(), c = cs[PM.ci % cs.length]; return c ? { c, j: c.jointList[PM.idx % c.jointList.length] } : null; };
  const selMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55 });
  let selBall = null;
  function highlight(on) {
    if (selBall) { selBall.material = selBall.userData.mat; selBall.scale.setScalar(selBall.userData.r); selBall = null; }
    const s = on && sel(); if (!s) return;
    const b = s.j.children.find((o) => o.isMesh);
    if (!b) return;
    b.userData.mat = b.material; b.userData.r = b.scale.x; b.material = selMat; b.scale.setScalar(b.userData.r * 1.9); selBall = b;
  }
  function select(ci, idx) {
    const cs = chars(); if (!cs.length) return;
    PM.ci = ((ci % cs.length) + cs.length) % cs.length;
    const n = cs[PM.ci].jointList.length;
    PM.idx = ((idx % n) + n) % n;
    highlight(true); render();
  }
  const panel = gb.ui.sheet('poseSheet', 'Pose mode', () => render(), { side: true });
  const deg = (v) => Math.round(v * 180 / Math.PI) + '°';
  function render() {
    const s = sel(); if (!s) return;
    const r = s.j.rotation, who = s.c === gb.character.ALL[0] ? 'Hero' : s.c.name;
    panel.body.innerHTML = '<div class="row"><button type="button" data-a="char">' + who + '</button><button type="button" data-a="prev">‹</button><b style="flex:1;text-align:center;color:var(--accent);font-family:var(--mono)">' + s.j.name + '</b><button type="button" data-a="next">›</button></div>' +
      ['x', 'y', 'z'].map((ax) => '<div class="row"><b style="width:16px">' + ax.toUpperCase() + '</b><button type="button" data-axis="' + ax + '" data-dir="-1">−</button><output style="flex:1;text-align:center">' + deg(r[ax]) + '</output><button type="button" data-axis="' + ax + '" data-dir="1">+</button></div>').join('') +
      '<div class="row"><button type="button" data-a="resetJ">Reset joint</button><button type="button" data-a="resetAll">Reset all</button><button type="button" data-a="mirror">Mirror L→R</button></div>' +
      '<div class="row"><button type="button" data-a="save">Save as my pose</button><button type="button" data-a="copy">Copy JSON</button></div><textarea data-json hidden readonly aria-label="Pose JSON"></textarea>' +
      '<p class="note">Tap a joint to pick it. WASD / stick turn it, Q E / LB RB on Z, [ ] / d-pad step through.</p>';
  }
  function toggle(on) {
    PM.on = on === undefined ? !PM.on : on;
    gb.freeze('pose', PM.on);
    gb.ui.lit('bPose', PM.on);
    if (PM.on) { panel.open(); I.pointerLock.want = false; if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock(); select(PM.ci, PM.idx); }
    else { panel.close(); highlight(false); I.pointerLock.want = true; }
  }
  gb.on('sheet', (id, open) => { if (id === 'poseSheet' && !open && PM.on) toggle(false); });
  function poseData(c) {
    const data = {};
    for (const j of c.jointList) { const r = j.rotation; if (Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.z) > 1e-4) data[j.name] = [r.x, r.y, r.z].map((v) => +v.toFixed(4)); }
    return data;
  }
  panel.body.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const s = sel(); if (!s) return;
    const a = b.dataset.a;
    if (a === 'prev') select(PM.ci, PM.idx - 1);
    if (a === 'next') select(PM.ci, PM.idx + 1);
    if (a === 'char') select(PM.ci + 1, 0);
    if (a === 'resetJ') { s.j.rotation.set(0, 0, 0); render(); }
    if (a === 'resetAll') { for (const j of s.c.jointList) j.rotation.set(0, 0, 0); render(); }
    if (a === 'mirror') {   // every left joint onto its right twin, mirrored
      const by = {}; for (const j of s.c.jointList) by[j.name] = j;
      for (const j of s.c.jointList) { const tw = /L$/.test(j.name) && by[j.name.slice(0, -1) + 'R']; if (tw) tw.rotation.set(j.rotation.x, -j.rotation.y, -j.rotation.z); }
      gb.ui.toast('Mirrored left to right');
    }
    if (a === 'save') {
      const data = poseData(s.c), key = s.c.creature ? s.c.creature.id : 'human';
      gb.character.SAVED[key] = data;
      try { localStorage.setItem('greybox-pose-' + key, JSON.stringify(data)); } catch (err) { /* this visit only */ }
      (gb.game.poses = gb.game.poses || {})[key] = data;
      gb.ui.toast(key === 'human' ? 'Saved: press 9 to strike it' : 'Saved');
    }
    if (a === 'copy') {
      const json = JSON.stringify({ character: s.c.creature ? s.c.creature.id : 'human', rotations: poseData(s.c) }), ta = panel.body.querySelector('[data-json]');
      ta.hidden = false; ta.value = json; ta.select();
      try { navigator.clipboard.writeText(json).then(() => gb.ui.toast('Pose JSON copied')); } catch (err) { /* selected */ }
    }
  });
  panel.body.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-axis]'); if (b) { e.preventDefault(); PM.held[b.dataset.axis] = +b.dataset.dir; } });
  window.addEventListener('pointerup', () => { PM.held.x = PM.held.y = PM.held.z = 0; });
  // Tap or click a joint to pick it.
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let down = null;
  gb.on('pointerdown', (e) => { if (PM.on) down = { x: e.clientX, y: e.clientY }; });
  gb.on('pointerup', (e) => {
    if (!PM.on || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, gb.render.camera);
    let best = null;
    chars().forEach((c, ci) => c.jointList.forEach((j, idx) => { const m = j.children.find((o) => o.isMesh); const h = m && ray.intersectObject(m, false)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, ci, idx }; }));
    if (best) select(best.ci, best.idx);
  });
  // Controls while posing (player one only).
  I.action('pose', { keys: ['KeyP'], padHold: 8, players: 'one', hint: 'pose mode' });
  gb.on('started', () => { for (const [k, v] of Object.entries(gb.game.poses || {})) gb.character.SAVED[k] = v; });   // poses saved in the game file
  const on = () => PM.on;
  for (const [n, k, pad] of [['posePrev', 'BracketLeft', 14], ['poseNext', 'BracketRight', 15], ['poseChar', 'Tab', 12], ['poseReset', 'Backspace', 0], ['poseDone', 'Escape', 1]]) I.action(n, { keys: [k], pad, players: 'one', when: on });
  I.action('poseZp', { keys: ['KeyE'], pad: 5, held: true, players: 'one', when: on });
  I.action('poseZm', { keys: ['KeyQ'], pad: 4, priority: 2, held: true, players: 'one', when: on });
  I.action('poseFine', { keys: ['ShiftLeft', 'ShiftRight'], held: true, players: 'one', when: on });
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  gb.phase('ui', (dt) => {
    const p = I.one;
    if (p.pressed('pose')) toggle();
    if (!PM.on) return;
    if (p.pressed('posePrev')) select(PM.ci, PM.idx - 1);
    if (p.pressed('poseNext')) select(PM.ci, PM.idx + 1);
    if (p.pressed('poseChar')) select(PM.ci + 1, 0);
    if (p.pressed('poseDone')) { toggle(false); return; }
    const s = sel(); if (!s) return;
    if (p.pressed('poseReset')) s.j.rotation.set(0, 0, 0);
    const rate = (p.held('poseFine') ? 0.35 : 1.4) * dt, r = s.j.rotation;
    const dx = p.my + PM.held.x, dy = p.mx + PM.held.y, dzz = (p.held('poseZp') ? 1 : 0) - (p.held('poseZm') ? 1 : 0) + PM.held.z;
    if (dx || dy || dzz) {
      r.x = wrap(r.x + rate * dx); r.y = wrap(r.y + rate * dy); r.z = wrap(r.z + rate * dzz);
      const outs = panel.body.querySelectorAll('output'); if (outs.length === 3) ['x', 'y', 'z'].forEach((ax, i) => { outs[i].textContent = deg(r[ax]); });
    }
  });
  // The camera orbits the picked joint.
  const jp = new T.Vector3();
  gb.camera.focus('pose', () => { if (!PM.on) return null; const s = sel(); if (!s) return null; s.j.getWorldPosition(jp); return { x: jp.x, y: jp.y, z: jp.z, dist: 1.4 + 1.6 * (s.c.K || 1), follow: 20, followY: 20 }; }, 80);

  // Joint names over the hero (J).
  let labels = null;
  I.action('jointNames', { keys: ['KeyJ'], players: 'one', hint: 'joint names', touch: { label: 'Joint names', menu: true } });
  gb.phase('ui', () => {
    if (I.one.pressed('jointNames')) {
      if (labels) { for (const l of labels) l.label.remove(); labels = null; gb.ui.lit('b-jointNames', false); }
      else { const h = gb.character.ALL[0]; labels = h.jointList.filter((j) => !/^(index|middle|ring|pinky|thumb|toe)/.test(j.name)).map((j) => ({ j, label: gb.ui.label(j.name) })); gb.ui.lit('b-jointNames', true); }
    }
    if (labels) for (const l of labels) l.label.at(l.j.getWorldPosition(jp), gb.render.camera);
  });
  gb.ui.button('bPose', 'Pose mode', () => toggle());
  return { PM, toggle, select, poseData, kit: { poseMode: (v) => toggle(v), posing: () => PM.on } };
});

// ===== kits/powers  (src/kits/powers.js)
GB.layer = 'kits';
/* POWERS: the druid's powers and each beast form's command (from greybox v22's 24-powers.js), for every player.
   Command (G, D-pad down, POWER) does what fits the moment, with her calling gesture:
     in the air                  -> Vine: something to grab ahead is yanked to her; otherwise it hooks the wall or
                                    ledge ahead and reels her to it
     sprinting                   -> Root wall: a climbable thicket across her path for 7 s (cars stop for it)
     crouching                   -> Root launch: a thick root punches up under her and throws her about 5 m up
     aiming at something (14 m)  -> Root snare: roots wrap it and hold it where it is for 4 s
   In a beast's form, Command uses its body:
     spider: web (wrap what is in front for 5 s, or zip to the wall ahead)   snake: constrict (hold what is in reach)
     ocelot: pounce (a huge leap that bowls over everything where it lands)   rat: squeeze (flat and fast for 3 s)
     eagle: dive and grab (carry a crate, ball, small creature or person; Command again drops it)
   Roots and silk are drawn like everything else: chains of joints and bones. A design turns powers off with
   moves.powers = false (the builder's "druid powers" switch). Targets come from gb.items.target, so content (the city's
   people and cars) can be snared: a target may give snare(seconds) to be held its own way. */
GB.module('powers', { needs: ['character', 'motion', 'input', 'camera', 'render', 'sound', 'level', 'ui', 'rig', 'hero'], uses: ['items', 'creatures', 'props'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const SNARE_CD = 3, LAUNCH_CD = 4, SNARE_TIME = 4, VINE_CD = 1.5, WALL_CD = 6, WALL_LIFE = 7, FORM_CD = 2.5;
  const ROOTS = [], HOLDS = [], WALLS = [];
  const MAX = 480;
  const chainMesh = (color, boneColor, seg) => {
    const j = new T.InstancedMesh(new T.SphereGeometry(1, seg + 2, seg), new T.MeshStandardMaterial({ color, roughness: 0.6 }), MAX);
    const b = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, seg), new T.MeshStandardMaterial({ color: boneColor, roughness: 0.6 }), MAX);
    for (const m of [j, b]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; m.userData.noBatch = true; scene.add(m); }
    return { j, b };
  };
  const WOOD = chainMesh(0x9a7a4e, 0xe8e2d4, 6), SILK = chainMesh(0xf4f2ec, 0xf8f7f2, 5);
  const pw = (c) => c.powers || (c.powers = { snareCD: 0, launchCD: 0, wallCD: 0, vineCD: 0, formCD: 0, vine: null, carry: null, squeeze: 0, pounce: null });
  const unlocked = (c, name) => !(c.locked && c.locked.has('power:' + name));   // kits/abilities locks and unlocks them
  const hasPowers = (c) => c.player >= 0 && !(c.moves && c.moves.powers === false) && !(c.formHome && c.formHome.moves && c.formHome.moves.powers === false);
  const insideSolid = (x, y, z) => L.solids.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y > q.y0 && y < L.topAt(q, x, z));
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;
  const handPos = (c, out) => { const n = c.nodes && (c.nodes.handR || c.nodes.wristR); if (n) { n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); } return out.copy(c.state.pos).setY(c.state.pos.y + 1.2); };

  // ---- what can be held: characters, crates and balls, and whatever content registers (people, cars, drones)
  function targetsFor(c) {
    let list;
    if (gb.items) list = gb.items.forChar.targets(c);
    else list = gb.character.ALL.filter((o) => o !== c && !o.off && o.state).map((o) => ({ kind: 'character', o, pos: o.state.pos, r: 0.3, h: 1.7 }));
    return list.filter((t) => ['character', 'prop', 'ped', 'car', 'drone'].includes(t.kind) && !(t.o && (t.o.riding || t.o.carried || t.o.heldBy)));
  }
  function aimFor(c, range, cone) {
    const P = c.state, yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let best = null, bs = Infinity;
    for (const t of targetsFor(c)) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > range || d < 0.4 || Math.abs(t.pos.y - P.pos.y) > 4 || HOLDS.some((h) => h.t.o === t.o)) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < (cone || 0.55) && d > 3) continue;
      const s = d * (2.2 - cos);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  const radiusOf = (t) => t.r || 0.4, heightOf = (t) => t.h || 1;
  // Hold a target where it is (roots, silk or coils).
  function hold(t, secs, by, look) {
    if (t.snare) { t.snare(secs, by); }
    else {
      const o = t.o;
      if (o.state && o.state.pos) {   // a character
        const P = o.state;
        P.vel.set(0, 0, 0);
        if (o.creature) { o.creature.act = null; if (P.state === 'wall' || P.state === 'fly') { P.state = 'land'; P.wall = null; } }
        else if (!o.rd.on) P.act = { type: 'netted', t: 0, dur: secs };
      } else if (o.vel) o.vel.set(0, 0, 0);
    }
    const pos = t.pos;
    HOLDS.push({ t, life: secs, age: 0, anchor: pos.clone(), look, by });
    const n = t.kind === 'car' ? 7 : t.kind === 'prop' ? 4 : 5, a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) ROOTS.push({ type: 'snare', t: 0, life: secs, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 7, silk: look === 'silk', coil: look === 'coil' });
    gb.emit('snared', t, by);
  }
  function yank(t, c, k) {   // pulled hard toward c
    const P = c.state, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1;
    const mass = t.kind === 'prop' ? (t.o.k ? t.o.k.mass : 1) : t.o.weight || 1, s = Math.min(1.4, 2.2 / Math.sqrt(mass)) * (k || 1);
    const vx = dx / d * 11 * s, vz = dz / d * 11 * s, vy = 4.5 * s;
    if (t.kind === 'character') {
      if (t.o.creature) M.ragdoll(t.o, vx, vy, vz);
      else M.stumble(t.o, 'shove', dx / d, dz / d, 3);
    } else if (t.hit && !t.o.vel) t.hit({ x: dx / d, y: 0, z: dz / d }, 8, {}, c);
    else if (t.kind === 'ped' && t.hit) t.hit({ x: dx / d, y: 0, z: dz / d }, 8, {}, c);
    else if (t.o.vel) { t.o.vel.set(vx, vy, vz); if ('grounded' in t.o) t.o.grounded = false; }
  }
  const gesture = (c) => { const P = c.state; if (P.grounded && !P.carry && !P.swim && (!P.act || P.act.type === 'emote')) P.act = { type: 'emote', name: 'command', t: 0 }; };
  const note = (c, text) => { if (c.player === 0) gb.ui.toast(text); };

  // ---- the druid's powers
  function command(c) {
    const P = c.state, S = pw(c), I = c.intent;
    if (c.jammed) return note(c, 'Jammed!');
    if (c.creature) return unlocked(c, 'form') ? formCommand(c) : note(c, 'Not unlocked yet');
    if (P.act && P.act.type === 'netted') { P.act = null; sfx('crack', 1, P.pos); sfx('snap', 1, P.pos); note(c, 'Roots tear free!'); ROOTS.push({ type: 'column', t: 0, life: 0.8, base: P.pos.clone(), seg: 6 }); return; }
    if (c.riding || c.rd.on || c.attached) return;
    if (!P.grounded && !P.swim && !P.climb && !P.zip && !P.mantle) {
      if (!unlocked(c, 'vine')) return note(c, 'Vine: not unlocked yet');
      if (S.vineCD > 0 || S.vine) return note(c, 'Vine: ' + S.vineCD.toFixed(1) + ' s');
      return vineCast(c);
    }
    if (I.sprint && P.grounded && !P.swim) {
      if (!unlocked(c, 'wall')) return note(c, 'Root wall: not unlocked yet');
      if (S.wallCD > 0) return note(c, 'Root wall: ' + S.wallCD.toFixed(1) + ' s');
      gesture(c); return rootWall(c);
    }
    if ((P.crouch || I.down) && P.grounded && !P.swim) {
      if (!unlocked(c, 'launch')) return note(c, 'Root launch: not unlocked yet');
      if (S.launchCD > 0) return note(c, 'Root launch: ' + S.launchCD.toFixed(1) + ' s');
      return rootLaunch(c);
    }
    if (!unlocked(c, 'snare')) return note(c, 'Root snare: not unlocked yet');
    const t = aimFor(c, 14);
    if (!t) { if (gb.kit.callMount && gb.kit.callMount(c)) return; return note(c, 'Nothing to snare'); }   // nothing to snare: call the mount (content/mount)
    if (S.snareCD > 0) return note(c, 'Root snare: ' + S.snareCD.toFixed(1) + ' s');
    gesture(c);
    S.snareCD = SNARE_CD;
    hold(t, SNARE_TIME, c, 'roots');
    P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    sfx('crack', 1, P.pos); sfx('creak', 1, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.1);
  }
  function rootLaunch(c) {
    const P = c.state, S = pw(c);
    S.launchCD = LAUNCH_CD;
    ROOTS.push({ type: 'column', t: 0, life: 1.6, base: P.pos.clone(), seg: 6 });
    P.crouch = P.wantCrouch = false;
    P.vel.y = 13.5; P.vel.x += Math.sin(P.yaw) * 2; P.vel.z += Math.cos(P.yaw) * 2;
    P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.jumpKind = 'high'; P.act = null;
    sfx('crack', 1, P.pos); sfx('jump', 1.2, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.3);
    gb.emit('power', c, 'launch');
  }
  function rootWall(c) {
    const P = c.state, S = pw(c);
    S.wallCD = WALL_CD;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), alongX = Math.abs(fz) >= Math.abs(fx);   // facing along z: the wall runs along x
    const cx = P.pos.x + fx * 3, cz = P.pos.z + fz * 3, y = L.groundAt(cx, cz, P.pos.y + 1, 0.3, 1.5).y;
    const W = 4.6, D = 0.7, H = 2.5;
    const solid = { x0: cx - (alongX ? W / 2 : D / 2), x1: cx + (alongX ? W / 2 : D / 2), z0: cz - (alongX ? D / 2 : W / 2), z1: cz + (alongX ? D / 2 : W / 2),
      y0: y, y1: y, ramp: null, climb: true, rootWall: true, surface: 'wood' };
    L.solids.push(solid);
    WALLS.push({ t: 0, life: WALL_LIFE, cx, cz, y, W, H, alongX, solid, seed: Math.random() * 10 });
    if (P.act && P.act.type !== 'emote') P.act = null;
    P.vel.multiplyScalar(0.5);
    sfx('crack', 1, P.pos); sfx('creak', 1, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.25);
    gb.emit('power', c, 'wall');
  }
  function hookFrom(from, range, yaw0) {   // the nearest wall or ledge ahead and up from a point
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = yaw0 + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const co = Math.cos(el), dx = fx * co, dy = Math.sin(el), dz = fz * co;
        for (let d = 0.8; d < range; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function vineCast(c, silk) {
    const P = c.state, S = pw(c), yaw = viewYaw(c);
    S.vineCD = silk ? FORM_CD : VINE_CD;
    const from = handPos(c, new T.Vector3());
    const V = S.vine = { state: 'shoot', tip: from.clone(), from: from.clone(), goal: new T.Vector3(), target: null, t: 0, silk: !!silk };
    V.target = aimFor(c, 14);
    if (V.target && V.target.kind === 'car') V.target = null;   // too heavy to yank: grapple instead
    if (!V.target) {
      const hk = hookFrom(from, 15, yaw);
      if (!hk) { V.goal.set(P.pos.x - Math.sin(yaw) * 10, P.pos.y + 4, P.pos.z - Math.cos(yaw) * 10); V.miss = true; }
      else { V.goal.copy(hk); V.miss = false; }
    }
    if (!c.creature) P.yaw = Math.atan2(-Math.sin(yaw), -Math.cos(yaw));
    sfx('stretch', 1, P.pos); sfx('whoosh', 0.6, P.pos);
    gb.emit('power', c, 'vine');
  }
  function updateVine(c, dt) {   // before her movement, so a pull carries her
    const S = pw(c), V = S.vine, P = c.state;
    if (!V) return;
    V.t += dt;
    const hand = c.creature ? P.pos.clone().setY(P.pos.y + 0.3) : handPos(c, new T.Vector3());
    const move = (goal, sp) => { const d = V.tip.distanceTo(goal); if (d <= sp * dt) { V.tip.copy(goal); return true; } V.tip.lerp(goal, sp * dt / d); return false; };
    if ((c.rd && c.rd.on) || P.swim) V.state = 'back';
    if (V.state === 'shoot') {
      const t = V.target, goal = t ? new T.Vector3(t.pos.x, t.pos.y + heightOf(t) * 0.5, t.pos.z) : V.goal;
      if (!move(goal, 45)) { V.from.copy(hand); return; }
      if (t) { yank(t, c); sfx('snap', 1, P.pos); V.state = 'back'; }
      else if (V.miss) { V.state = 'back'; sfx('snap', 0.5, P.pos); }
      else { V.state = 'pull'; V.t = 0; sfx('thunk', 0.6, P.pos); }
    } else if (V.state === 'pull') {   // reel her in toward the hook
      const to = new T.Vector3().subVectors(V.goal, P.pos).add(new T.Vector3(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || V.t > 1.6 || (P.grounded && V.t > 0.3)) { V.state = 'back'; P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5); }   // pop up to grab the ledge
      else { P.vel.copy(to.multiplyScalar(16 / d)); P.grounded = false; if (!c.creature) { P.act = null; P.glide = false; } else P.state = 'land'; }
    } else if (V.state === 'back') { if (move(hand, 40)) S.vine = null; }
    V.from.copy(hand);
  }
  function vinePoints(V) {
    const a = V.from, b = V.state === 'pull' ? V.goal : V.tip, n = 10, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f);
      p.y -= Math.sin(f * Math.PI) * Math.min(0.6, d * 0.05) * (V.state === 'pull' ? 0.3 : 1);
      out.push([p, lerp(0.03, 0.02, f)]);
    }
    return out;
  }

  // ---- in a beast's form
  function formCommand(c) {
    const S = pw(c), cr = c.creature, id = cr.id;
    if (S.carry) return dropCarry(c);
    if (S.formCD > 0) return note(c, 'Ready in ' + S.formCD.toFixed(1) + ' s');
    if (id === 'spider') {
      const t = aimFor(c, 5, 0.4);
      if (t) { hold(t, 5, c, 'silk'); sfx('stretch', 1, cr.pos); S.formCD = FORM_CD; return; }
      return vineCast(c, true);
    }
    if (id === 'snake') {
      const t = aimFor(c, 2.8, 0.3);
      if (!t) return note(c, 'Nothing in reach');
      cr.pos.lerp(t.pos, 0.5); hold(t, 4, c, 'coil'); cr.act = { name: 'coil', t: 0, dur: 4, lock: true }; sfx('hiss', 1, cr.pos); S.formCD = FORM_CD; return;
    }
    if (id === 'ocelot' || id === 'shiba') {   // pounce
      if (cr.state !== 'land') return;
      const t = aimFor(c, 12, 0.6), yaw = cr.yaw;
      const to = t ? t.pos : new T.Vector3(cr.pos.x + Math.sin(yaw) * 9, cr.pos.y, cr.pos.z + Math.cos(yaw) * 9);
      const dx = to.x - cr.pos.x, dz = to.z - cr.pos.z, d = Math.max(2, Math.hypot(dx, dz)), air = 0.9;
      cr.vel.set(dx / air, 9, dz / air); cr.grounded = false; cr.yaw = Math.atan2(dx, dz);
      S.pounce = { t: 0, d, vx: dx / air, vz: dz / air }; S.formCD = FORM_CD; sfx('roar', 1, cr.pos); return;
    }
    if (id === 'rat') { S.squeeze = 3; sfx('squeak', 1, cr.pos); S.formCD = 4; return; }
    if (id === 'eagle') {
      const t = targetsFor(c).filter((q) => (q.kind === 'prop' && q.o.k && q.o.k.carry) || (q.kind === 'character' && q.o.creature && (q.o.weight || 1) <= 1.2) || (q.kind === 'ped' && q.carry))
        .map((q) => [q, Math.hypot(q.pos.x - cr.pos.x, q.pos.z - cr.pos.z)]).filter(([q, d]) => d < 12 && q.pos.y < cr.pos.y + 1).sort((a, b) => a[1] - b[1])[0];
      if (!t) return note(c, 'Nothing to grab');
      S.carry = { t: t[0], swoop: 0 }; t[0].o.heldBy = c; if (t[0].kind === 'prop') t[0].o.carried = c; if (t[0].carry) t[0].carry(true); sfx('screech', 1, cr.pos); S.formCD = 1; return;
    }
    note(c, 'This form has no command yet');
  }
  function dropCarry(c) {
    const S = pw(c), o = S.carry.t.o;
    o.heldBy = null; if (o.carried === c) o.carried = false; if (S.carry.t.carry) S.carry.t.carry(false); if (o.vel) o.vel.copy(c.creature.vel); if (o.state && o.state.vel) o.state.vel.copy(c.creature.vel);
    S.carry = null; sfx('flap', 1, c.creature.pos);
  }
  function updateForm(c, dt) {
    const S = pw(c), cr = c.creature;
    if (!cr) { S.squeeze = 0; S.pounce = null; if (S.carry) { const o = S.carry.t.o; o.heldBy = null; if (o.carried === c) o.carried = false; S.carry = null; } return; }
    if (S.squeeze > 0) {   // flat and fast
      S.squeeze -= dt;
      if (!S.squeezeBase) S.squeezeBase = { run: cr.cfg.run, walk: cr.cfg.walk };
      cr.cfg.run = S.squeezeBase.run * 1.6; cr.cfg.walk = S.squeezeBase.walk * 1.6;
      cr.body.scale.y = cr.body.scale.x * 0.55;
      if (S.squeeze <= 0) { Object.assign(cr.cfg, S.squeezeBase); S.squeezeBase = null; cr.body.scale.y = cr.body.scale.x; }
    }
    if (S.pounce) {   // where it lands, everything goes over
      S.pounce.t += dt;
      if (!cr.grounded || S.pounce.t < 0.25) { cr.vel.x = S.pounce.vx; cr.vel.z = S.pounce.vz; }   // the leap keeps its speed until it lands
      if (S.pounce.t > 0.25 && cr.grounded) {
        S.pounce = null; sfx('thud', 1, cr.pos);
        if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.35);
        for (const t of targetsFor(c)) {
          const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > cr.cfg.radius + 2.2 || Math.abs(t.pos.y - cr.pos.y) > 2) continue;
          const nx = dx / (d || 1), nz = dz / (d || 1);
          if (t.kind === 'character') { if (t.o.creature) M.ragdoll(t.o, nx * 5, 3, nz * 5); else M.knock(t.o, nx, nz, true); }
          else if (t.hit) t.hit({ x: nx, y: 0, z: nz }, 9, {}, c);
          else if (t.o.vel) t.o.vel.set(nx * 6, 3, nz * 6);
        }
      }
    }
    if (S.carry) {   // in the talons
      const o = S.carry.t.o, at = new T.Vector3(cr.pos.x, cr.pos.y - 0.45, cr.pos.z);
      if (o.state && o.state.pos) { o.state.pos.copy(at); o.state.vel.set(0, 0, 0); if (o.creature) { o.creature.visY = at.y; o.creature.grounded = false; } }
      else if (o.isPed) { o.pos.copy(at); o.pos.y -= 1.75 * (o.scale || 1); o.vel.set(0, 0, 0); }   // a person hangs from the talons by the shoulders
      else if (o.pos) { o.pos.copy(at); o.pos.y -= (o.hy || o.r || 0.3) * 2; if (o.vel) o.vel.set(0, 0, 0); if (gb.props) gb.props.syncProp(o); }
    }
  }

  // ---- the frame
  gb.input.action('power', { keys: ['KeyG'], pad: 4, hint: 'power (in the air: vine, sprinting: wall, crouched: launch, aimed: snare)', touch: { label: 'POWER', slot: 'power' }, group: 'Powers',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && hasPowers(c)); } });
  gb.phase('think', (dt) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || !hasPowers(c)) continue;
      const S = pw(c);
      for (const k of ['snareCD', 'launchCD', 'wallCD', 'vineCD', 'formCD']) S[k] = Math.max(0, S[k] - dt);
      if ((c.intent.pressed && c.intent.pressed('power')) || c.intent.power) { c.intent.power = false; command(c); }
      updateVine(c, dt);
      updateForm(c, dt);
    }
  });
  const rM = new T.Matrix4(), rQ = new T.Quaternion(), rS = new T.Vector3(), rD = new T.Vector3(), rUp = new T.Vector3(0, 1, 0), rMid = new T.Vector3();
  function rootPoints(r) {
    const g = smooth(clamp(r.t / 0.35, 0, 1)) * (1 - smooth(clamp((r.t - r.life + 0.5) / 0.5, 0, 1)));   // burst out, sink back
    const out = [];
    if (r.type === 'column') {
      const h = 2.6 * g;
      for (let i = 0; i < r.seg; i++) { const f = i / (r.seg - 1); out.push([new T.Vector3(r.base.x + 0.12 * Math.sin(f * 4 + r.t * 3), r.base.y + h * f, r.base.z + 0.12 * Math.cos(f * 4)), lerp(0.16, 0.07, f)]); }
      return out;
    }
    const t = r.target, c = t.pos, h = heightOf(t) * 0.95, R0 = radiusOf(t) + 0.9;
    for (let i = 0; i < r.seg; i++) {
      const f = i / (r.seg - 1), reach = f * g;
      const ang = r.a + r.spin * (reach * (r.coil ? 6 : 3.2) + 0.08 * Math.sin(r.t * 9 + i));   // spiralling round it, twitching as it holds
      const rad = lerp(R0, radiusOf(t) + 0.06, Math.min(1, reach * 1.4));
      out.push([new T.Vector3(c.x + Math.cos(ang) * rad, c.y + h * reach, c.z + Math.sin(ang) * rad), lerp(r.silk ? 0.035 : 0.07, 0.03, f)]);
    }
    return out;
  }
  function wallChains(w) {   // a thicket: crossing roots rising out of the ground
    const g = smooth(clamp(w.t / 0.4, 0, 1)) * (1 - smooth(clamp((w.t - w.life + 0.6) / 0.6, 0, 1))), H = w.H * g, out = [];
    w.solid.y1 = w.y + H;   // the collider grows and sinks with it
    for (let i = 0; i < 7; i++) {
      const u = (i / 6 - 0.5) * w.W, lean = (i % 2 ? 1 : -1) * 0.9, chain = [];
      for (let k = 0; k < 6; k++) {
        const f = k / 5, along = u + lean * f + 0.15 * Math.sin(w.seed + i * 2.1 + f * 5), side = 0.18 * Math.sin(w.seed + i + f * 7);
        const x = w.alongX ? w.cx + along : w.cx + side, z = w.alongX ? w.cz + side : w.cz + along;
        chain.push([new T.Vector3(x, w.y + H * f, z), lerp(0.11, 0.045, f)]);
      }
      out.push(chain);
    }
    return out;
  }
  gb.phase('react', (dt) => {
    // whatever is held stays where it was caught
    for (let i = HOLDS.length - 1; i >= 0; i--) {
      const h = HOLDS[i], o = h.t.o;
      h.age += dt;
      if (h.age >= h.life || o.off) { HOLDS.splice(i, 1); if (o.state && o.state.act && o.state.act.type === 'netted') o.state.act = null; continue; }
      if (h.t.snare) continue;   // content holds its own
      const p = o.state && o.state.pos ? o.state : o;
      p.pos.x = h.anchor.x; p.pos.z = h.anchor.z; if (p.pos.y > h.anchor.y) p.pos.y = h.anchor.y;
      if (p.vel) p.vel.set(0, Math.min(0, p.vel.y), 0);
    }
    for (let i = WALLS.length - 1; i >= 0; i--) { const w = WALLS[i]; w.t += dt; if (w.t >= w.life) { L.solids.splice(L.solids.indexOf(w.solid), 1); WALLS.splice(i, 1); } }
    for (let i = ROOTS.length - 1; i >= 0; i--) { const r = ROOTS[i]; r.t += dt; if (r.t >= r.life) ROOTS.splice(i, 1); }
  });
  gb.phase('pose', () => {
    const wood = [], silk = [];
    for (const r of ROOTS) (r.silk ? silk : wood).push(rootPoints(r));
    for (const w of WALLS) wood.push(...wallChains(w));
    for (const c of gb.character.ALL) if (c.powers && c.powers.vine) (c.powers.vine.silk ? silk : wood).push(vinePoints(c.powers.vine));
    for (const [chains, mesh] of [[wood, WOOD], [silk, SILK]]) {
      let nj = 0, nb = 0;
      for (const pts of chains) pts.forEach(([p, rad], k) => {
        if (nj < MAX) mesh.j.setMatrixAt(nj++, rM.compose(p, rQ.identity(), rS.setScalar(rad)));
        if (k && nb < MAX) {
          const q = pts[k - 1][0]; rD.subVectors(p, q); const len = rD.length();
          rQ.setFromUnitVectors(rUp, len > 1e-6 ? rD.multiplyScalar(1 / len) : rUp);
          mesh.b.setMatrixAt(nb++, rM.compose(rMid.addVectors(p, q).multiplyScalar(0.5), rQ, rS.set(rad * 0.75, Math.max(len, 1e-4), rad * 0.75)));
        }
      });
      mesh.j.count = nj; mesh.b.count = nb; mesh.j.instanceMatrix.needsUpdate = true; mesh.b.instanceMatrix.needsUpdate = true;
    }
  });
  M.hook('reset', (c) => { if (c.powers) { c.powers.vine = null; } });
  return { WALLS, HOLDS, hold, command,
    kit: {
      power: (c) => command(c || gb.hero.hero),
      powerState: (c) => { const S = pw(c || gb.hero.hero); return { snare: S.snareCD, launch: S.launchCD, wall: S.wallCD, vine: S.vineCD, form: S.formCD, vining: S.vine ? S.vine.state : null, carrying: !!S.carry, squeeze: S.squeeze > 0 }; },
      snared: () => HOLDS.map((h) => h.t.o),
      rootWalls: () => WALLS.length
    } };
});

// ===== kits/replay  (src/kits/replay.js)
GB.layer = 'kits';
/* REPLAY: record a run and play it back as a ghost (the "Replay and playtest" card).
     Record (the menu, or F6) starts and stops recording player one: where the body is and how every joint is turned,
       30 times a second (up to 3 minutes). A recording stops by itself if her body changes (a transformation).
     Ghost (F7) plays the last recording as a see-through copy running beside you: race yourself, or compare two
       ways up a wall. It loops until you press Ghost again.
     Watch (F8) is for playtesting: the world holds still and the camera follows the recording from the start, so you
       can see what a player did; the stick scrubs back and forth; Watch again (or Escape) stops.
   Recordings are kept on this device by name (kit.saveRecording / kit.loadRecording); a game can ship one in its game
   file's "ghosts" (kit.recordingData() gives it as data) and play it with kit.ghost(name). */
GB.module('replay', { needs: ['render', 'ui', 'input', 'camera', 'character', 'hero'] }, (gb) => {
  const { scene } = gb.render, game = gb.game;
  const HZ = 30, MAX = HZ * 180;
  const RP = { rec: null, last: null, ghost: null, watch: null };
  const player = () => gb.character.ALL.find((c) => c.player === 0 && !c.off);
  const bodyKey = (c) => (c.creature ? c.creature.id : 'human') + ':' + c.jointList.length;
  // ---- recording: per frame the rig's place and turn, then each joint's quaternion (and the pelvis height)
  function start() {
    const c = player(); if (!c || c.morph) return false;
    RP.rec = { c, key: bodyKey(c), body: JSON.parse(JSON.stringify(c.bodyCfg || {})), colors: c.bodyCfg && c.bodyCfg.colors, names: c.jointList.map((j) => j.name), frames: [], t: 0, acc: 0 };
    gb.ui.toast('Recording'); gb.ui.lit('b-record', true);
    return true;
  }
  function stop(why) {
    const r = RP.rec; if (!r) return null;
    RP.rec = null; gb.ui.lit('b-record', false);
    if (r.frames.length < 3) { gb.ui.toast('Too short to keep'); return null; }
    RP.last = { key: r.key, body: r.body, names: r.names, hz: HZ, frames: r.frames };
    gb.ui.toast('Recorded ' + (r.frames.length / HZ).toFixed(1) + ' s' + (why ? ' (' + why + ')' : ''));
    gb.emit('recorded', RP.last);
    return RP.last;
  }
  function capture(c) {
    const rig = c.rig, f = [rig.position.x, rig.position.y, rig.position.z, rig.quaternion.x, rig.quaternion.y, rig.quaternion.z, rig.quaternion.w];
    const pel = c.nodes.pelvis || c.nodes.spine1; f.push(pel ? pel.position.y : 0);
    for (const j of c.jointList) f.push(j.quaternion.x, j.quaternion.y, j.quaternion.z, j.quaternion.w);
    return f.map((v) => Math.round(v * 1e4) / 1e4);
  }
  gb.phase('ui', (dt) => {
    const r = RP.rec; if (!r) return;
    if (r.c.off || bodyKey(r.c) !== r.key || r.c.morph) { stop('her body changed'); return; }
    r.acc += dt;
    while (r.acc >= 1 / HZ) { r.acc -= 1 / HZ; r.frames.push(capture(r.c)); }
    if (r.frames.length >= MAX) stop('3 minutes');
  });
  // ---- a ghost: a see-through skeleton built from the recording's body, posed frame by frame
  function makeGhostRig(rec) {
    const c = gb.character.make({ name: 'ghost', body: rec.body, colors: rec.body.colors, at: [0, -50, 0], brain: null });
    c.ghost = true; c.off = true;   // not in the world: nothing collides with it, nothing moves it
    c.rig.visible = true;
    c.rig.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.material.depthWrite = false; } o.userData.noBatch = true; o.castShadow = false; });
    return c;
  }
  function applyFrame(c, rec, fi) {
    const fr = rec.frames[clamp(Math.floor(fi), 0, rec.frames.length - 1)], fr2 = rec.frames[clamp(Math.floor(fi) + 1, 0, rec.frames.length - 1)], k = fi - Math.floor(fi);
    const v = (i) => fr[i] + (fr2[i] - fr[i]) * k;
    c.rig.position.set(v(0), v(1), v(2)); c.rig.quaternion.set(v(3), v(4), v(5), v(6)).normalize();
    const pel = c.nodes.pelvis || c.nodes.spine1; if (pel) pel.position.y = v(7);
    c.jointList.forEach((j, n) => { const b = 8 + n * 4; j.quaternion.set(v(b), v(b + 1), v(b + 2), v(b + 3)).normalize(); });
    return [v(0), v(1), v(2)];
  }
  function ghost(rec) {
    if (RP.ghost) { gb.character.remove(RP.ghost.c); RP.ghost = null; gb.ui.toast('Ghost gone'); return false; }
    rec = typeof rec === 'string' ? load(rec) || (game.ghosts || {})[rec] : rec || RP.last;
    if (!rec) { gb.ui.toast('Record a run first (Record)'); return false; }
    RP.ghost = { c: makeGhostRig(rec), rec, t: 0 };
    gb.ui.toast('Ghost: ' + (rec.frames.length / HZ).toFixed(1) + ' s run');
    return true;
  }
  // Watch: the world holds still; the camera follows the recording; the stick scrubs.
  function watch(on) {
    on = on === undefined ? !RP.watch : !!on;
    if (!on) { if (RP.watch) { gb.character.remove(RP.watch.c); RP.watch = null; gb.freeze('watch', false); } return false; }
    const rec = RP.last; if (!rec) { gb.ui.toast('Record a run first (Record)'); return false; }
    RP.watch = { c: makeGhostRig(rec), rec, t: 0, speed: 1 };
    RP.watch.c.rig.traverse((o) => { if (o.material) o.material.opacity = 0.9; });
    gb.freeze('watch', true); gb.ui.toast('Watching the recording: the stick scrubs, Watch again stops');
    return true;
  }
  const wpos = new T.Vector3();
  gb.phase('pose', (dt) => {   // after everyone else is posed
    if (RP.ghost) { const g = RP.ghost; g.t = (g.t + dt * HZ) % g.rec.frames.length; applyFrame(g.c, g.rec, g.t); }
  });
  gb.phase('camera', (dt) => {   // watching runs while the world is frozen (camera runs then)
    const w = RP.watch; if (!w) return;
    const p = gb.input.one, scrub = p.mx;
    w.t = clamp(w.t + dt * HZ * (Math.abs(scrub) > 0.2 ? scrub * 4 : w.speed), 0, w.rec.frames.length - 1);
    const at = applyFrame(w.c, w.rec, w.t); wpos.set(at[0], at[1], at[2]);
    gb.ui.status('Watching: ' + (w.t / HZ).toFixed(1) + ' / ' + (w.rec.frames.length / HZ).toFixed(1) + ' s');
  });
  gb.camera.focus('watch', () => (RP.watch ? { x: wpos.x, y: wpos.y + 1.2, z: wpos.z } : null), 70);
  // ---- keeping recordings
  const KEY = (name) => 'greybox-rec:' + (game.title || 'game') + ':' + name;
  function save(name) { if (!RP.last) return false; try { localStorage.setItem(KEY(name || 'last'), JSON.stringify(RP.last)); return true; } catch (err) { gb.ui.toast('Too big to keep on this device'); return false; } }
  function load(name) { try { const r = JSON.parse(localStorage.getItem(KEY(name || 'last')) || 'null'); if (r) RP.last = r; return r; } catch (err) { return null; } }
  // ---- controls
  const I = gb.input;
  I.action('record', { keys: ['F6'], hint: 'record a run', players: 'one', touch: { label: 'Record', menu: true } });
  I.action('ghost', { keys: ['F7'], hint: 'race your ghost', players: 'one', touch: { label: 'Ghost', menu: true } });
  I.action('watch', { keys: ['F8'], hint: 'watch the recording', players: 'one', touch: { label: 'Watch', menu: true } });
  I.action('watchStop', { keys: ['Escape'], pad: 1, players: 'one', when: () => !!RP.watch });
  gb.phase('input', () => {
    const p = I.one;
    if (p.pressed('record')) { if (RP.rec) { stop(); save('last'); } else start(); }
    if (p.pressed('ghost')) ghost();
    if (p.pressed('watch') || (RP.watch && p.pressed('watchStop'))) watch();
  });
  return { RP,
    kit: {
      record: (on) => (on === false ? stop() : start()), recording: () => !!RP.rec, recorded: () => (RP.last ? { seconds: RP.last.frames.length / HZ, frames: RP.last.frames.length } : null),
      ghost: (rec) => ghost(rec), ghostOn: () => !!RP.ghost, ghostAt: () => (RP.ghost ? RP.ghost.c.rig.position.clone() : null),
      watch: (on) => watch(on), watching: () => (RP.watch ? RP.watch.t / HZ : null),
      saveRecording: (name) => save(name), loadRecording: (name) => !!load(name), recordingData: () => (RP.last ? JSON.parse(JSON.stringify(RP.last)) : null)
    } };
});

// ===== kits/ropes  (src/kits/ropes.js)
GB.layer = 'kits';
/* ROPES: hanging ropes with real physics (a chain of points that sways and settles). Jump at one to catch it, and the
   rope becomes a pendulum with her as the weight: push the stick to pump the swing in any direction, hold sprint and
   push up or down to climb, hold crouch to slide down, jump to let go and fly off with the swing's speed. The part of
   the rope below her hands hangs free and trails behind. Any character can swing.

   Things: { type: 'rope', at: [x, y, z], length }   at = where it hangs from */
GB.module('ropes', { needs: ['level', 'motion', 'character', 'sound', 'render', 'rig', 'camera'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { SIDES } = gb.rig;
  const ROPES = [];
  const N = 18, G = 18;
  const ropeMat = new T.MeshStandardMaterial({ color: 0xa8875a, roughness: 0.9 });
  const segGeo = new T.CylinderGeometry(0.028, 0.028, 1, 6);
  segGeo.userData.shared = true;
  const up = new T.Vector3(0, 1, 0), tmp = new T.Vector3(), tmp2 = new T.Vector3();

  function rope(x, y, z, length) {
    const len = length || 6, seg = len / (N - 1);
    const R = { A: new T.Vector3(x, y, z), len, seg, pts: [], old: [], meshes: [], holder: null, grabIdx: 0 };
    for (let i = 0; i < N; i++) { R.pts.push(new T.Vector3(x, y - i * seg, z)); R.old.push(R.pts[i].clone()); }
    for (let i = 0; i < N - 1; i++) { const m = new T.Mesh(segGeo, ropeMat); m.castShadow = true; scene.add(m); R.meshes.push(m); }
    R.hook = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 0.12), L.mat(L.colors.DARK)); R.hook.position.set(x, y + 0.06, z); scene.add(R.hook);
    ROPES.push(R);
    return R;
  }
  // The rope settles under gravity; where she holds it, it is pinned taut from the top to her hands.
  function stepRope(R, dt) {
    const pts = R.pts, old = R.old, h = R.holder;
    for (let i = 1; i < N; i++) {
      const p = pts[i], o = old[i];
      const vx = (p.x - o.x) * 0.985, vy = (p.y - o.y) * 0.985, vz = (p.z - o.z) * 0.985;
      o.copy(p);
      p.x += vx; p.y += vy - G * dt * dt; p.z += vz;
    }
    pts[0].copy(R.A);
    if (h) {   // taut from the top to her hands
      const H = h.hand, k = R.grabIdx;
      for (let i = 1; i <= k; i++) { pts[i].lerpVectors(R.A, H, i / k); old[i].copy(pts[i]); }
    }
    for (let it = 0; it < 8; it++) {
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        tmp.subVectors(b, a);
        const d = tmp.length() || 1e-6, diff = (d - R.seg) / d;
        const pinA = i === 0 || (h && i <= R.grabIdx), pinB = h && i + 1 <= R.grabIdx;
        if (pinA && pinB) continue;
        if (pinA) b.addScaledVector(tmp, -diff); else if (pinB) a.addScaledVector(tmp, diff);
        else { a.addScaledVector(tmp, diff * 0.5); b.addScaledVector(tmp, -diff * 0.5); }
      }
      for (let i = 1; i < N; i++) if (pts[i].y < 0.03 && !L.inWater(pts[i].x, pts[i].z)) pts[i].y = 0.03;   // lies on the floor
    }
    for (let i = 0; i < N - 1; i++) {   // the drawn segments follow the points
      const m = R.meshes[i], a = pts[i], b = pts[i + 1];
      tmp.subVectors(b, a); const d = tmp.length();
      m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, Math.max(d, 1e-3), 1);
      if (d > 1e-5) m.quaternion.setFromUnitVectors(up, tmp.divideScalar(d));
    }
  }
  // The nearest point on a rope to p: { R, i (segment), d, at }.
  function nearest(p) {
    let best = null;
    for (const R of ROPES) {
      if (R.holder) continue;
      for (let i = 0; i < N - 1; i++) {
        const a = R.pts[i], b = R.pts[i + 1];
        tmp.subVectors(b, a); const l2 = tmp.lengthSq() || 1e-6;
        const k = clamp(tmp2.subVectors(p, a).dot(tmp) / l2, 0, 1);
        const q = a.clone().addScaledVector(tmp, k), d = q.distanceTo(p);
        if (!best || d < best.d) best = { R, i: i + k, d, at: q };
      }
    }
    return best;
  }

  // Swinging: an attachment. The hands are a pendulum weight on a rope of length r from the top.
  const SWING = {
    name: 'rope',
    try(c) {
      const P = c.state;
      if (P.grounded || P.swim || c.rd.on || (c.ropeCool || 0) > 0 || !ROPES.length) return false;
      const hand = new T.Vector3(P.pos.x, P.pos.y + 1.96 * c.K, P.pos.z), n = nearest(hand);
      if (!n || n.d > 0.55 || n.i < 1.5) return false;
      const R = n.R, k = Math.max(2, Math.round(n.i));
      R.grabIdx = k;
      c.rope = { R, r: k * R.seg, hand: n.at.clone(), vel: P.vel.clone(), t: 0, climb: 0 };
      R.holder = c.rope; R.holderChar = c;
      P.act = null; P.vel.set(0, 0, 0);
      gb.sound.sfx('grab', 1, P.pos);
      return true;
    },
    update(c, dt) {
      const P = c.state, o = c.rope, R = o.R, I = c.intent;
      o.t += dt;
      const w = gb.character.wish(c);
      // Climb (sprint + stick up / down) or slide down (crouch).
      let climb = 0;
      if (I.down) climb = -2.6; else if (I.sprint) climb = w.mag > 0.2 ? clamp(I.world ? 0 : I.my, -1, 1) * 1.3 : 0;
      o.climb = climb;
      o.r = clamp(o.r - climb * dt, R.seg * 2, R.len - 0.3);
      R.grabIdx = Math.max(2, Math.min(N - 2, Math.round(o.r / R.seg)));
      // Pendulum: gravity, a little drag, and pumping: the stick adds speed in the direction the swing is already
      // going (as on a real rope), or starts a swing from still.
      const hs = Math.hypot(o.vel.x, o.vel.z), along = hs > 0.6 ? (w.wx * o.vel.x + w.wz * o.vel.z) / hs : w.mag;
      const pump = I.sprint || along <= 0 ? 0 : 7 * along;
      o.vel.y -= G * dt;
      if (pump) { const k = hs > 0.6 ? pump / hs : pump / Math.max(w.mag, 1e-3); o.vel.x += (hs > 0.6 ? o.vel.x : w.wx) * k * dt; o.vel.z += (hs > 0.6 ? o.vel.z : w.wz) * k * dt; }
      o.vel.multiplyScalar(Math.exp(-0.12 * dt));
      o.hand.addScaledVector(o.vel, dt);
      tmp.subVectors(o.hand, R.A); const d = tmp.length() || 1e-6;
      tmp.divideScalar(d);
      o.hand.copy(R.A).addScaledVector(tmp, o.r);           // stay on the sphere of the rope's length
      o.vel.addScaledVector(tmp, -o.vel.dot(tmp));          // no speed along the rope
      // Her body hangs below her hands, along the rope.
      const dir = tmp.clone().negate();                      // from the hands up to the top, reversed: down the rope
      const feet = o.hand.clone().addScaledVector(dir, 1.96 * c.K);
      P.pos.copy(feet); P.visY = feet.y; P.vel.copy(o.vel); P.grounded = false; P.airJumps = 1;
      if (w.mag > 0.3 && !I.sprint) {   // she turns to face where she pumps
        const d = Math.atan2(Math.sin(Math.atan2(w.wx, w.wz) - P.yaw), Math.cos(Math.atan2(w.wx, w.wz) - P.yaw));
        P.yaw += d * (1 - Math.exp(-3 * dt));
      }
      // Let go: jump (with the swing's speed), or her feet touch the ground.
      const g = M.groundBelow(P, 0.2, 0.3);
      if ((I.jump && o.t > 0.15) || feet.y <= g + 0.02) {
        letGo(c, I.jump);
        if (feet.y <= g + 0.02) { P.pos.y = g; P.grounded = true; }
        return false;
      }
      if (Math.floor(o.t * 2) !== Math.floor((o.t - dt) * 2) && o.vel.length() > 5) gb.sound.sfx('whoosh', 0.3, P.pos);
      return true;
    },
    pose(c, dt, t) {
      const o = c.rope, P = c.state, Nd = c.nodes, rig = c.rig;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      tmp.subVectors(o.R.A, o.hand).normalize();            // up the rope
      const tilt = new T.Quaternion().setFromUnitVectors(up, tmp), face = new T.Quaternion().setFromAxisAngle(up, P.yaw);
      rig.position.set(P.pos.x, P.visY, P.pos.z);
      rig.quaternion.copy(tilt).multiply(face);
      Nd.pelvis.position.set(0, 1.0, 0);
      const kick = clamp(o.vel.dot(tmp2.set(Math.sin(P.yaw), 0, Math.cos(P.yaw))) / 6, -1, 1);   // legs swing with the arc
      const shin = o.climb ? 0.5 + 0.4 * Math.sin(t * 9) : 0.35;
      for (const [S, s] of SIDES) {
        Nd['hip' + S].rotation.set(-0.25 - 0.35 * kick + (o.climb ? 0.3 * s * Math.sin(t * 9) : 0), 0, s * 0.03);
        Nd['knee' + S].rotation.x = shin + 0.3 * Math.max(0, kick);
        Nd['ankle' + S].rotation.x = 0.2;
        Nd['shoulder' + S].rotation.set(-2.9, 0, s * 0.12);
        Nd['elbow' + S].rotation.x = -0.25;
      }
      Nd.neck.rotation.x = -0.2; Nd.head.rotation.x = -0.15;
      rig.updateMatrixWorld(true);
      const climbOff = o.climb ? 0.08 * Math.sin(t * 9) : 0;
      M.reachHand(c, 'R', o.hand.clone().addScaledVector(tmp, 0.02 + climbOff), 1);
      M.reachHand(c, 'L', o.hand.clone().addScaledVector(tmp, 0.16 - climbOff), 1);
      for (const [S, s] of SIDES) M.curlFingers(c, S, s, 1.3);
      return true;
    }
  };
  function letGo(c, jumped) {
    const o = c.rope, P = c.state, R = o.R;
    R.holder = null; R.holderChar = null;
    // the rope keeps its swing: its points get her speed
    for (let i = 1; i < N; i++) R.old[i].copy(R.pts[i]).addScaledVector(o.vel, -1 / 60);
    M.release(c); c.rope = null; c.ropeCool = 0.4;
    c.rig.rotation.set(0, P.yaw, 0);
    P.vel.copy(o.vel);
    if (jumped) { P.vel.y = Math.max(P.vel.y, 0) + 4.5; P.vel.x *= 1.15; P.vel.z *= 1.15; P.flingT = 1; gb.sound.sfx('jump', 1, P.pos); }
    P.airJumps = 1;
  }
  M.attach(SWING);
  gb.phase('physics', (dt) => {
    for (const c of gb.character.ALL) if (c.ropeCool > 0) c.ropeCool -= dt;
    for (const R of ROPES) stepRope(R, dt);
  });
  M.hook('reset', (c) => { if (c.rope) { c.rope.R.holder = null; c.rope = null; c.rig.rotation.set(0, 0, 0); } });
  gb.thing('rope', { label: 'Rope', place: (s) => { const [x, y, z] = s.at || [0, 6, 0]; return rope(x, y, z, s.length); },
    remove: (R) => { ROPES.splice(ROPES.indexOf(R), 1); for (const m of R.meshes) m.removeFromParent(); gb.render.dispose(R.hook); if (R.holderChar) letGo(R.holderChar, false); } });
  return { ROPES, rope, kit: { rope: (x, y, z, length) => rope(x, y, z, length) } };
});

// ===== kits/scenes  (src/kits/scenes.js)
GB.layer = 'kits';
/* SCENES: camera shots and character moves played as short cutscenes, for intros and story beats (the "Camera and
   cutscenes" card). A scene is data in the game file:

     "scenes": { "intro": { "shots": [
       { "cam": [x, y, z], "look": [x, y, z], "time": 3, "lines": [{ "who": "Radio", "text": "..." }],
         "moves": [{ "who": "Guard", "to": [x, z], "run": false }], "emote": { "who": "me", "name": "wave" } } ] } }

   Each shot holds its camera for `time` seconds, easing from the last one; its lines play as dialogue, its moves send
   characters (by name, or "me") walking, and its emote plays. While a scene plays, players' controls wait and black
   bars frame the picture; Skip (or Escape) ends it. kit.playScene('intro'); a trigger can do { "scene": "intro" } and
   wait for { "sceneDone": "intro" }.
   Making one: Scenes (the menu button, or F4) opens the scene sheet: New scene, then for each shot stand the camera
   where you want it (in Edit it orbits the cursor) and press Add shot here; add lines, and Move: pick who and
   it walks to the cursor. Play tries it from the start. */
GB.module('scenes', { needs: ['render', 'ui', 'input', 'camera', 'character', 'hero'], uses: ['missions', 'editor'] }, (gb) => {
  const game = gb.game, { camera } = gb.render;
  game.scenes = game.scenes || {};
  const SC = { on: null, shot: 0, t: 0, from: null, moving: [], saved: [] };
  // ---- the letterbox
  const bars = ['top', 'bottom'].map((side) => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:0;right:0;' + side + ':0;height:0;background:#000;z-index:15;transition:height .4s;pointer-events:none';
    document.body.appendChild(el); return el;
  });
  const skip = document.createElement('button');
  skip.type = 'button'; skip.textContent = 'Skip'; skip.hidden = true;
  skip.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:16';
  document.body.appendChild(skip); gb.ui.tap(skip, () => stop(true));
  const named = (who) => who === 'me' || who === 'hero' ? gb.hero.hero : gb.character.ALL.find((c) => c.name === who);
  function play(name) {
    const s = game.scenes[name];
    if (!s || !s.shots || !s.shots.length) { gb.ui.toast('No scene ' + name); return false; }
    if (SC.on) stop(true);
    SC.on = name; SC.shot = -1; SC.t = 0;
    SC.from = { pos: camera.position.clone(), look: gb.camera.cam.target.clone() };
    for (const c of gb.character.ALL) if (c.player >= 0) { SC.saved.push([c, c.brain]); c.brain = (q) => { q.intent.world = true; q.intent.wx = q.intent.wz = 0; q.intent.jump = false; }; }
    bars.forEach((b) => { b.style.height = '11vh'; }); skip.hidden = false;
    document.body.classList.add('scene');
    nextShot();
    gb.emit('sceneStart', name);
    return true;
  }
  function nextShot() {
    const s = game.scenes[SC.on];
    if (SC.shot >= 0) { const cur = s.shots[SC.shot]; SC.from = { pos: new T.Vector3(...cur.cam), look: new T.Vector3(...cur.look) }; }
    SC.shot++; SC.t = 0;
    if (SC.shot >= s.shots.length) return stop(false);
    const sh = s.shots[SC.shot];
    if (sh.lines && gb.missions) gb.missions.playDialogue(sh.lines);
    for (const m of sh.moves || []) {
      const c = named(m.who); if (!c) continue;
      const own = SC.moving.find((q) => q[0] === c);
      if (!own) SC.moving.push([c, c.brain]);
      const [tx, tz] = m.to, run = !!m.run;
      c.brain = (q) => { const P = q.state, dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz); q.intent.world = true; q.intent.jump = false; if (d < 0.35) { q.intent.wx = q.intent.wz = 0; return; } const k = Math.min(1, d) * (run ? 1 : 0.4) / d; q.intent.wx = dx * k; q.intent.wz = dz * k; q.intent.sprint = run && d > 3; };
    }
    if (sh.emote) { const c = named(sh.emote.who || 'me'); if (c && c.state && !c.creature) c.state.act = { type: 'emote', name: sh.emote.name, t: 0 }; }
  }
  function stop(skipped) {
    const name = SC.on; if (!name) return;
    SC.on = null;
    for (const [c, b] of SC.saved) c.brain = b;
    for (const [c, b] of SC.moving) c.brain = b;
    SC.saved = []; SC.moving = [];
    bars.forEach((b) => { b.style.height = '0'; }); skip.hidden = true;
    document.body.classList.remove('scene');
    if (skipped && gb.missions) gb.missions.playDialogue([]);
    gb.emit('sceneDone', name, skipped);
  }
  const ease = (k) => k * k * (3 - 2 * k);
  const camPos = new T.Vector3(), camLook = new T.Vector3();
  gb.phase('think', (dt) => {
    if (!SC.on) return;
    const sh = game.scenes[SC.on].shots[SC.shot];
    SC.t += dt;
    if (SC.t >= (sh.time || 3)) nextShot();
  });
  // The camera: after the orbit camera has placed itself, a scene takes over.
  gb.render.beforeDraw(() => {
    if (!SC.on) return;
    const sh = game.scenes[SC.on].shots[SC.shot]; if (!sh) return;
    const k = ease(clamp(SC.t / Math.min(1.2, (sh.time || 3) * 0.6), 0, 1));
    camPos.copy(SC.from.pos).lerp(camLook.set(...sh.cam), k);
    const look = SC.from.look.clone().lerp(new T.Vector3(...sh.look), k);
    camera.position.copy(camPos); camera.lookAt(look); camera.updateMatrixWorld();
  });
  gb.input.action('sceneSkip', { keys: ['Escape'], pad: 1, players: 'one', when: () => !!SC.on });
  gb.phase('input', () => { if (SC.on && gb.input.one.pressed('sceneSkip')) stop(true); });
  if (gb.missions) {   // triggers: do { scene: 'name' }, and when { sceneDone: 'name' }
    gb.on('sceneDone', (name) => { for (const t of gb.missions.TRIG) if (t.when && t.when.sceneDone === name && !(t.once && t.fired)) gb.missions.runTrigger(t); });
    gb.missions.action('scene', (a) => play(a.scene));
  }

  // ---- the scene sheet
  const panel = gb.ui.sheet('scenesheet', 'Scenes', () => render(), { top: true });
  let cur = null;
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const where = () => (gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos);
  const r1 = (v) => Math.round(v * 10) / 10;
  function render() {
    const names = Object.keys(game.scenes), h = [];
    if (!cur || !game.scenes[cur]) cur = names[0] || null;
    h.push('<div class="row">' + names.map((n) => '<button type="button" data-a="pick" data-n="' + esc(n) + '" class="' + (n === cur ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '<button type="button" data-a="new">New scene</button></div>');
    if (cur) {
      const s = game.scenes[cur];
      s.shots.forEach((sh, i) => {
        h.push('<div class="row">Shot ' + (i + 1) + ' <input type="text" data-i="' + i + '" data-f="time" value="' + esc(sh.time || 3) + '" style="width:44px"> s');
        h.push('<button type="button" data-a="view" data-i="' + i + '">View</button><button type="button" data-a="retake" data-i="' + i + '">Retake</button><button type="button" data-a="move" data-i="' + i + '">Move ' + esc((sh.moves || []).length) + '</button><button type="button" data-a="del" data-i="' + i + '">✕</button></div>');
        h.push('<textarea data-i="' + i + '" data-f="lines" placeholder="Lines in this shot: Radio: Here they come" style="height:36px">' + esc((sh.lines || []).map((l) => (l.who ? l.who + ': ' : '') + l.text).join('\n')) + '</textarea>');
      });
      h.push('<div class="row"><button type="button" data-a="shot">Add shot here</button><select data-f="who">' + gb.character.ALL.filter((c) => !c.off).map((c) => '<option>' + esc(c === gb.hero.hero ? 'me' : c.name) + '</option>').join('') + '</select><button type="button" data-a="play">Play</button><button type="button" data-a="delScene">Delete scene</button></div>');
      h.push('<p class="note">Add shot here keeps the camera as it is now. Move sends the chosen character to ' + (gb.kit.editing && gb.kit.editing() ? 'the cursor' : 'where you stand') + ' in that shot.</p>');
    }
    panel.body.innerHTML = h.join('');
  }
  panel.body.addEventListener('change', (e) => {
    const el = e.target, i = +el.dataset.i, s = cur && game.scenes[cur]; if (!s || isNaN(i)) return;
    if (el.dataset.f === 'time') s.shots[i].time = Math.max(0.5, +el.value || 3);
    if (el.dataset.f === 'lines') { const l = el.value.split('\n').map((q) => q.trim()).filter(Boolean).map((q) => { const m = q.match(/^([^:]{1,24}):\s*(.+)$/); return m ? { who: m[1].trim(), text: m[2] } : { who: '', text: q }; }); if (l.length) s.shots[i].lines = l; else delete s.shots[i].lines; }
  });
  const shotHere = () => { camera.updateMatrixWorld(); const t = gb.camera.cam.target; return { cam: camera.position.toArray().map(r1), look: [r1(t.x), r1(t.y), r1(t.z)], time: 3 }; };
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, i = +el.dataset.i, s = cur && game.scenes[cur];
    if (a === 'new') { let n = 1; while (game.scenes['scene' + n]) n++; cur = 'scene' + n; game.scenes[cur] = { shots: [] }; }
    if (a === 'pick') cur = el.dataset.n;
    if (a === 'shot' && s) s.shots.push(shotHere());
    if (a === 'retake' && s) Object.assign(s.shots[i], shotHere(), { time: s.shots[i].time });
    if (a === 'view' && s) { const sh = s.shots[i]; camera.position.set(...sh.cam); camera.lookAt(new T.Vector3(...sh.look)); }
    if (a === 'del' && s) s.shots.splice(i, 1);
    if (a === 'move' && s) { const who = panel.body.querySelector('[data-f=who]').value, p = where(); s.shots[i].moves = (s.shots[i].moves || []).filter((m) => m.who !== who).concat([{ who, to: [r1(p.x), r1(p.z)] }]); gb.ui.toast(who + ' walks there in shot ' + (i + 1)); }
    if (a === 'play' && s) { if (gb.kit.editing && gb.kit.editing()) gb.kit.edit(false); panel.close(); play(cur); return; }
    if (a === 'delScene' && s) { delete game.scenes[cur]; cur = null; }
    render();
  });
  gb.input.action('scenes', { keys: ['F4'], hint: 'scene maker', players: 'one', touch: { label: 'Scenes', menu: true } });
  gb.phase('ui', () => { if (gb.input.one.pressed('scenes')) panel.toggle(); });
  return { SC, play, stop,
    kit: { playScene: (name) => play(name), stopScene: () => stop(true), scenePlaying: () => SC.on, sceneShot: () => (SC.on ? SC.shot : -1), scenes: (open) => { if (open === false) panel.close(); else panel.open(); } } };
});

// ===== kits/shifts  (src/kits/shifts.js)
GB.layer = 'kits';
/* SHIFTS: partial shifts (from greybox v22). Part of a body changes without a full transformation, and it looks
   physical: bones lengthen and grow out. They combine, and every person can have them.
     Cat legs (L):     the feet lengthen and she runs on her toes. Higher jumps, faster sprint, soft landings.
     Glide wings (O):  long finger bones grow from her hands, bat-style. Hold jump while falling to glide.
     Gecko grip (I):   fingertip and toe pads. Any wall can be climbed.
     Balance tail (Y): nine vertebrae from the base of her spine. Rails and ledges without falling off, a pivot at a
                       sprint instead of a skid, and in the air crouch hooks it over a bar or an edge to hang upside down
                       and swing (stick pumps, jump lets go with a flip, crouch drops).
   Controller: hold Y to step through them. Touch: the Shift button. A design's moves.shifts lists which it may use
   (all, if it doesn't say). */
GB.module('shifts', { needs: ['character', 'motion', 'rig', 'level', 'sound', 'camera', 'ui', 'input'] }, (gb, me) => {
  const S = me.settings({ hangPump: { value: 2.4, min: 0.5, max: 5, step: 0.1, label: 'Tail hang: pump strength' } });
  const { SIDES } = gb.rig, L = gb.level, M = gb.motion, { sfx } = gb.sound;
  let C = null, P = null, nodes = null, rig = null, jointList = null, solePoints = null, anim = null, input = null, SHIFT = null, RIG_SCALE = 1;
  function bind(c) { const prev = C; C = c; P = c.state; nodes = c.nodes; rig = c.rig; jointList = c.jointList; solePoints = c.solePoints; anim = c.anim; input = c.intent; SHIFT = c.shift; RIG_SCALE = c.scale; return prev; }
  function as(c, fn) { const prev = bind(c); try { return fn(); } finally { if (prev) bind(prev); else C = null; } }
  const ptoast = (t) => { if (C.player >= 0) gb.ui.toast(t); };
  const can = (n) => { const list = C.moves && C.moves.shifts; return (!list || list.includes(n)) && !(C.locked && C.locked.has('shift:' + n)); };   // locked: kits/abilities

  const SHIFTS = ['legs', 'wings', 'grip', 'tail'];
  const SHIFT_NAME = { legs: 'Cat legs', wings: 'Glide wings', grip: 'Gecko grip', tail: 'Balance tail' };
  const SHIFT_CYCLE = [[], ['legs'], ['wings'], ['grip'], ['tail'], ['legs', 'wings', 'grip', 'tail']];
  const newShift = () => ({ on: { legs: false, wings: false, grip: false, tail: false }, cycle: 0, glideK: 0, wing: [], turn: 0, prevYaw: 0, kick: 0, TAILV: [], TAIL_LEN: 0, pads: [], padBase: [], footZ: 0 });
  const shiftK = (n) => C.k[n] || 0;
  function setShift(n, on) {
    if (SHIFT.on[n] === on) return;
    if (on && !can(n)) { ptoast(SHIFT_NAME[n] + ': not unlocked'); return; }
    if (on && C.jammed) { ptoast('Jammed!'); return; }   // a crew jammer (kits/crew) blocks it
    SHIFT.on[n] = on;
    sfx('crack', on ? 1 : 0.6, P.pos); if (C.player === 0) gb.camera.shake(on ? 0.12 : 0.06);
    ptoast(SHIFT_NAME[n] + (on ? '' : ': back to normal'));
  }
  function shiftInput() {
    if (input.pressed('shiftLegs')) setShift('legs', !SHIFT.on.legs);
    if (input.pressed('shiftWings')) setShift('wings', !SHIFT.on.wings);
    if (input.pressed('shiftGrip')) setShift('grip', !SHIFT.on.grip);
    if (input.pressed('shiftTail')) setShift('tail', !SHIFT.on.tail);
    if (input.pressed('shiftCycle')) {
      SHIFT.cycle = (SHIFT.cycle + 1) % SHIFT_CYCLE.length;
      const want = SHIFT_CYCLE[SHIFT.cycle].filter((n) => can(n));
      for (const n of SHIFTS) setShift(n, want.includes(n));
      if (!want.length) ptoast('No shift');
    }
  }
  function shiftReset() {
    for (const n of SHIFTS) { SHIFT.on[n] = false; C.k[n] = 0; }
    SHIFT.cycle = 0; SHIFT.glideK = 0; P.glide = false; P.tailHang = null;
  }
  const gripOn = () => shiftK('grip') > 0.6;

  // The wing bones: four long rays from each hand, each two bones long, folding down along the arm when not gliding.
  const WING_RAYS = [[[0, -1, -0.05], 1.05], [[0, -0.8, -0.6], 0.98], [[0, -0.35, -0.94], 0.88], [[0, 0.15, -1], 0.7]];
  function buildWings() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6), down = new T.Vector3(0, -1, 0);
    for (const [S, s] of SIDES) {
      const jm = new T.MeshStandardMaterial({ color: s > 0 ? 0x3d95ff : 0xff5a52, roughness: 0.45 });
      const root = new T.Group();
      root.position.set(0, -0.03, 0);
      root.userData.shift = true; nodes['hand' + S].add(root);
      const rays = [];
      for (const [dir, len] of WING_RAYS) {
        const g = new T.Group();
        const spread = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(...dir).normalize());
        const fold = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(0, -1, -0.12).normalize());
        let parent = g;
        for (let i = 0; i < 2; i++) {   // two bones per ray, a joint at each knuckle
          const seg = len * (i ? 0.45 : 0.55);
          const j = new T.Mesh(ball, jm); j.scale.setScalar(0.018 - i * 0.004); j.castShadow = true; parent.add(j);
          const b = new T.Mesh(boneGeo, boneMat); b.scale.set(0.012, seg, 0.012); b.position.y = -seg / 2; b.castShadow = true; parent.add(b);
          const next = new T.Group(); next.position.y = -seg; parent.add(next); parent = next;
        }
        root.add(g);
        rays.push({ g, spread, fold });
      }
      root.visible = false;
      SHIFT.wing.push({ root, rays });
    }
  }
  function findPads() {
    SHIFT.pads = [];
    for (const [S] of SIDES) {
      for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) SHIFT.pads.push(nodes[f + '3' + S].children[0]);
      for (let i = 1; i <= 5; i++) SHIFT.pads.push(nodes['toe' + i + 'b' + S].children[0]);
    }
    SHIFT.padBase = SHIFT.pads.map((m) => m.scale.x);
    SHIFT.footZ = nodes.footL.position.z;
  }
  // The balance tail: nine vertebrae from the base of the spine, tapering, grown out like the wings.
  const TAIL_SEG = 9;
  function buildBalanceTail() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), jm = new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
    const root = new T.Group();
    root.position.set(0, -0.03, -0.07);
    root.userData.shift = true; nodes.pelvis.add(root);
    let parent = root;
    for (let i = 0; i < TAIL_SEG; i++) {
      const f = i / (TAIL_SEG - 1), r = lerp(0.024, 0.009, f), seg = lerp(0.11, 0.075, f);
      const g = new T.Group(); parent.add(g);
      const j = new T.Mesh(ball, jm); j.scale.setScalar(r); j.castShadow = true; g.add(j);
      const b = new T.Mesh(boneGeo, boneMat); b.scale.set(r * 0.72, seg, r * 0.72); b.position.y = -seg / 2; b.castShadow = true; g.add(b);
      const next = new T.Group(); next.position.y = -seg; g.add(next);
      SHIFT.TAILV.push(g); parent = next; SHIFT.TAIL_LEN += seg * RIG_SCALE;
    }
    root.visible = false;
    SHIFT.tailRoot = root;
  }
  function poseBalanceTail() {
    const kt = shiftK('tail'), root = SHIFT.tailRoot;
    root.visible = kt > 0.01;
    root.scale.setScalar(Math.max(0.001, kt));
    if (kt <= 0.01) return;
    const t = gb.time.t;
    if (P.tailHang) {   // straight up to the bar, the last vertebrae curled over it
      root.rotation.set(0, 0, 0);
      SHIFT.TAILV.forEach((g, i) => g.rotation.set(i >= TAIL_SEG - 3 ? 0.75 : 0.02 * Math.sin(t * 2 + i), 0, 0));
      return;
    }
    const hs = Math.hypot(P.vel.x, P.vel.z), run = clamp(hs / 7, 0, 1), air = P.grounded ? 0 : 1, bal = anim.balance || 0;
    root.rotation.set(1.05 + 0.45 * run + 0.2 * air, clamp(-SHIFT.turn * 0.08, -0.5, 0.5) + 0.6 * SHIFT.kick * Math.sin(t * 20), 0);   // streams out behind at speed, swings out against a turn
    SHIFT.TAILV.forEach((g, i) => {
      g.rotation.x = 0.04 + 0.06 * Math.sin(t * 1.6 - i * 0.5) * (1 - run) + 0.05 * run * Math.sin(t * 9 - i * 0.6);
      g.rotation.y = clamp(-SHIFT.turn * 0.03, -0.15, 0.15) + 0.18 * bal * Math.sin(t * 2.2 - i * 0.45) + 0.03 * Math.sin(t * 1.1 - i * 0.4);   // sways to balance on a rail
    });
  }
  // Hanging by the tail: in the air, C hooks it over a bar or the edge of anything overhead.
  function tryTailHang() {
    if (shiftK('tail') < 0.6 || P.swim || P.climb || P.zip || P.carry) return false;
    let best = null, bd = 0.9;
    for (const s of L.solids) {
      if (s.prop || s.edge || s.ramp || s.topAt) continue;
      const above = s.y0 - P.pos.y;
      if (above < 1.0 || above > 3.0) continue;
      const cx = clamp(P.pos.x, s.x0, s.x1), cz = clamp(P.pos.z, s.z0, s.z1);
      let d = Math.hypot(P.pos.x - cx, P.pos.z - cz), ax = cx, az = cz;
      if (d < 1e-4) {   // under something wide: wrap the tail over its nearest edge
        const ex = [P.pos.x - s.x0, s.x1 - P.pos.x, P.pos.z - s.z0, s.z1 - P.pos.z], m = Math.min(...ex);
        if (m > 0.9) continue;
        d = m;
        if (m === ex[0]) ax = s.x0; else if (m === ex[1]) ax = s.x1; else if (m === ex[2]) az = s.z0; else az = s.z1;
      }
      if (d > bd) continue;
      if (s.y0 - SHIFT.TAIL_LEN - 1.0 < M.groundBelow({ pos: new T.Vector3(ax, s.y0 - 0.1, az) }, 0.2, 0.05)) continue;   // room to hang head-down
      bd = d; best = new T.Vector3(ax, s.y0, az);
    }
    if (!best) return false;
    const yaw = Math.hypot(P.vel.x, P.vel.z) > 0.5 ? Math.atan2(P.vel.x, P.vel.z) : P.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), Lc = SHIFT.TAIL_LEN + 0.35;
    P.tailHang = { anchor: best, L: SHIFT.TAIL_LEN, yaw, phi: clamp(Math.atan2((P.pos.x - best.x) * fx + (P.pos.z - best.z) * fz, SHIFT.TAIL_LEN), -1, 1),
                   w: (P.vel.x * fx + P.vel.z * fz) / Lc };
    P.act = null; P.vel.set(0, 0, 0);
    sfx('grab', 1, P.pos); sfx('creak', 0.5, P.pos);
    return true;
  }
  function updateTailHang(dt) {
    const h = P.tailHang, Lc = h.L + 0.35;
    const { wx, wz } = gb.character.wish(C);
    let fx = Math.sin(h.yaw), fz = Math.cos(h.yaw);
    const pump = wx * fx + wz * fz, side = wx * fz - wz * fx;
    h.w += (-(9.8 / Lc) * Math.sin(h.phi) + pump * S.hangPump * Math.cos(h.phi)) * dt;   // a pendulum; push the stick along the swing to pump it
    h.w *= Math.exp(-0.25 * dt);
    h.phi += h.w * dt;
    if (Math.abs(h.phi) > 1.45) { h.phi = Math.sign(h.phi) * 1.45; h.w *= -0.3; }
    h.yaw += side * 1.4 * dt;   // the stick sideways turns her slowly round the bar
    fx = Math.sin(h.yaw); fz = Math.cos(h.yaw);
    const sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    P.pos.set(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L - RIG_SCALE, h.anchor.z + fz * sp * h.L);   // as if standing with her pelvis where it hangs
    P.vel.set(fx * cp * h.L * h.w, sp * h.L * h.w, fz * cp * h.L * h.w);
    P.visY = P.pos.y; P.grounded = false; P.yaw = h.yaw; P.act = null;
    if (input.jump) {   // let go and flip upright
      P.tailHang = null; rig.rotation.x = 0;
      P.vel.y = Math.max(P.vel.y, 0) + 4.5; P.act = { type: 'flip', t: 0, dur: 0.55 }; P.airJumps = 1;
      sfx('jump', 1, P.pos);
    } else if (input.crouch || shiftK('tail') < 0.5) { P.tailHang = null; rig.rotation.x = 0; }   // drop
  }
  function poseTailHang() {   // upside down under the bar, arms dangling, knees bent, swinging
    const N = nodes, h = P.tailHang;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-2.9 + 0.35 * h.phi, 0, s * 0.25);
      N['elbow' + S].rotation.x = -0.25; M.curlFingers(C, S, s, 0.3);
      N['hip' + S].rotation.set(-0.35 - 0.25 * h.phi, 0, s * 0.1); N['knee' + S].rotation.x = 0.9; N['ankle' + S].rotation.x = 0.3;
    }
    N.spine2.rotation.x = -0.1; N.neck.rotation.x = -0.5; N.head.rotation.x = -0.3;
    N.pelvis.position.y = 1.0;
    rig.rotation.order = 'YXZ';
    rig.rotation.set(Math.PI - h.phi, h.yaw, 0);   // the body hangs along the line from the bar
    const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    const pel = new T.Vector3(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L, h.anchor.z + fz * sp * h.L);
    const off = new T.Vector3(0, RIG_SCALE, 0).applyEuler(rig.rotation);
    rig.position.copy(pel).sub(off);
  }

  function updateShift(dt) {
    for (const n of SHIFTS) C.k[n] = damp(C.k[n] || 0, SHIFT.on[n] ? 1 : 0, 4, dt);
    // Bone growth: longer feet, bigger finger and toe pads, wings out of the hands.
    for (const [S] of SIDES) nodes['foot' + S].position.z = lerp(SHIFT.footZ, SHIFT.footZ * 2, shiftK('legs'));
    SHIFT.pads.forEach((m, i) => m.scale.setScalar(SHIFT.padBase[i] * (1 + 1.3 * shiftK('grip'))));
    SHIFT.glideK = damp(SHIFT.glideK, P.glide ? 1 : 0, 6, dt);
    const dy = Math.atan2(Math.sin(P.yaw - SHIFT.prevYaw), Math.cos(P.yaw - SHIFT.prevYaw));
    SHIFT.turn = damp(SHIFT.turn, dt > 0 ? dy / dt : 0, 8, dt); SHIFT.prevYaw = P.yaw;
    SHIFT.kick = Math.max(0, SHIFT.kick - dt * 2.5);
    for (const w of SHIFT.wing) {
      const k = shiftK('wings');
      w.root.visible = k > 0.01;
      w.root.scale.setScalar(Math.max(0.001, k));
      for (const r of w.rays) r.g.quaternion.slerpQuaternions(r.fold, r.spread, SHIFT.glideK);
    }
  }
  // Glide: hold jump while falling, with the wings out. A slow, steerable fall that carries you a long way.
  function shiftGlide(wx, wz, mag, dt) {
    P.glide = shiftK('wings') > 0.8 && !P.grounded && !P.swim && !P.climb && !P.zip && !P.mantle && input.up && P.vel.y < 0.5 && !C.rd.on;
    if (!P.glide) return false;
    P.vel.y = Math.max(P.vel.y, -M.tuneFor(C).glideSink);
    const fx = mag > 0.2 ? wx / mag : Math.sin(P.yaw), fz = mag > 0.2 ? wz / mag : Math.cos(P.yaw);
    const sp = Math.max(M.tuneFor(C).glideSpeed * 0.7, Math.hypot(P.vel.x, P.vel.z));
    P.vel.x = damp(P.vel.x, fx * Math.min(M.tuneFor(C).glideSpeed, sp), 1.6, dt); P.vel.z = damp(P.vel.z, fz * Math.min(M.tuneFor(C).glideSpeed, sp), 1.6, dt);
    P.yaw = Math.atan2(P.vel.x, P.vel.z);
    return true;
  }
  // Pose changes on top of the normal animation: toe-walking cat legs, arms spread for a glide, then the feet re-planted.
  function poseShift(dt) {
    if (C.rd.on || P.tailHang) return;
    if (rig.rotation.x) rig.rotation.x = 0;
    poseBalanceTail();
    const N = nodes, kl = shiftK('legs'), kg = SHIFT.glideK;
    const L = (node, x, y, z, w) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
    const replant = kl > 0.01 && P.grounded && !P.climb && !P.zip && !P.swim && !P.mantle;
    const lowest = () => { rig.updateMatrixWorld(true); let low = Infinity; for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]); return low; };
    const before = replant ? lowest() : 0;
    if (kl > 0.01 && !P.climb && !P.zip) for (const [S] of SIDES) {
      N['hip' + S].rotation.x -= 0.18 * kl;
      N['knee' + S].rotation.x += 0.35 * kl;
      N['ankle' + S].rotation.x += 0.75 * kl;   // heel up: she stands on the balls of her feet
      for (let i = 1; i <= 5; i++) N['toe' + i + 'a' + S].rotation.x -= 0.65 * kl;   // toes flat on the ground
    }
    if (kg > 0.01) {
      for (const [S, s] of SIDES) {
        L(N['clavicle' + S], 0, 0, s * 0.2, kg); L(N['shoulder' + S], -0.15, 0, s * 1.45, kg);
        L(N['elbow' + S], 0, 0, 0, kg); L(N['wrist' + S], 0, 0, 0, kg);
        L(N['hip' + S], 0.25, 0, s * 0.06, kg); L(N['knee' + S], 0.35, 0, 0, kg); L(N['ankle' + S], 0.5, 0, 0, kg);
      }
      L(N.spine2, -0.12, 0, 0, kg); L(N.neck, 0.25, 0, 0, kg);
    }
    if (replant) N.pelvis.position.y += (before - lowest()) / RIG_SCALE;   // keep her feet on the ground on tiptoe
  }

  // ---- joining the body
  const humanoid = (c) => !c.creature && c.nodes && c.nodes.handL;
  function grow(c) { c.shift = newShift(); as(c, () => { buildWings(); findPads(); buildBalanceTail(); }); }
  gb.on('character', (c) => { if (humanoid(c)) grow(c); });
  for (const c of gb.character.ALL) if (humanoid(c) && !c.shift) grow(c);   // the hero was made before this kit started
  gb.on('rebuild', (c) => { if (humanoid(c)) { const on = c.shift ? Object.assign({}, c.shift.on) : null; grow(c); if (on) c.shift.on = on; } else c.shift = null; });
  M.hook('glide', (c, wx, wz, mag, dt) => c.shift && as(c, () => shiftGlide(wx, wz, mag, dt)));
  M.hook('grabAny', (c) => !!c.shift && (c.k.grip || 0) > 0.6);
  M.hook('reset', (c) => { if (c.shift) as(c, () => shiftReset()); });
  gb.on('tailKick', (c) => { if (c.shift) c.shift.kick = 1; });
  M.attach({ name: 'tailhang',
    try: (c) => !!c.shift && as(c, () => input.crouch && !P.grounded && tryTailHang()),
    update: (c, dt) => as(c, () => { updateTailHang(dt); return !!P.tailHang; }),
    pose: (c) => as(c, () => { poseTailHang(); poseBalanceTail(); return true; }) });
  const I = gb.input;
  I.action('shiftLegs', { keys: ['KeyL'], hint: 'cat legs' });
  I.action('shiftWings', { keys: ['KeyO'], hint: 'glide wings (hold jump to glide)' });
  I.action('shiftGrip', { keys: ['KeyI'], hint: 'gecko grip' });
  I.action('shiftTail', { keys: ['KeyY'], hint: 'balance tail' });
  I.action('shiftCycle', { padHold: 3, hint: 'next shift', touch: { label: 'Shift', menu: true, pin: true } });
  gb.phase('think', () => { for (const c of gb.character.ALL) if (c.shift && !c.off) as(c, () => shiftInput()); });
  gb.phase('react', (dt) => { for (const c of gb.character.ALL) if (c.shift && !c.off) as(c, () => updateShift(dt)); });
  M.afterPose((c, dt) => { if (c.shift) as(c, () => { poseShift(dt); poseBalanceTail(); }); });
  return { SHIFTS, setShift: (c, n, on) => as(c, () => setShift(n, on)),
    kit: { shift: (n, on, c) => as(c || gb.character.ALL[0], () => setShift(n, on === undefined ? !C.shift.on[n] : on)), shifts: (c) => Object.assign({}, (c || gb.character.ALL[0]).shift.on) } };
});

// ===== kits/story  (src/kits/story.js)
GB.layer = 'kits';
/* STORY: make missions, dialogue and triggers from menus in the game (the "Mission and trigger editor" card), instead
   of typing them into the game file. Story (the menu button, or F3) opens it:
     Missions: a title, where its giver stands (Here = where you are), and steps: what the step says, its goal (reach a
       place, pick up an item, get a key, pull a switch, break something, knock people down, wait, or talk), a time
       limit, and lines of dialogue ("Radio: Get to the roof", one a line; "me:" is said over your head). Test starts it.
     Triggers: when something happens (you enter an area, a switch is pulled, a mission starts or ends, something
       breaks, a key is picked up, a checkpoint is reached, or the game starts), do things: a message, a line over your
       head, dialogue, start a mission, set a switch, give an item, teleport, a sound, unlock a door.
   Everything is the game file's `missions` and `triggers`, so the editor's Save file (or Copy) keeps it. */
GB.module('story', { needs: ['ui', 'input', 'hero', 'missions'], uses: ['editor'] }, (gb) => {
  const game = gb.game;
  game.missions = game.missions || []; game.triggers = game.triggers || [];
  const GOALS = { reach: 'Reach a place', pickup: 'Pick up an item', key: 'Get a key', switch: 'Pull a switch', break: 'Break something', knock: 'Knock people down', wait: 'Wait', talk: 'Talk (the lines end)' };
  const WHEN = { enter: 'Enter an area', switch: 'A switch is pulled', missionStart: 'A mission starts', missionDone: 'A mission is done', break: 'Something breaks', key: 'A key is picked up', checkpoint: 'A checkpoint is reached', start: 'The game starts' };
  const DO = { toast: 'Message', say: 'Say (over your head)', dialogue: 'Dialogue', startMission: 'Start a mission', setSwitch: 'Set a switch', give: 'Give an item', teleport: 'Teleport', sound: 'Sound', unlock: 'Unlock a door' };
  const here = () => { const ed = gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos; return [Math.round(ed.x * 2) / 2, Math.round(ed.y * 2) / 2, Math.round(ed.z * 2) / 2]; };
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const linesText = (lines) => (lines || []).map((l) => (typeof l === 'string' ? l : (l.who ? l.who + ': ' : '') + l.text)).join('\n');
  const parseLines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const m = s.match(/^([^:]{1,24}):\s*(.+)$/); return m ? { who: m[1].trim(), text: m[2] } : { who: '', text: s }; });
  // A goal or action's value as text in a box, and back.
  function goalValue(g) {
    const k = Object.keys(GOALS).find((q) => g && g[q] !== undefined) || 'reach';
    const v = g ? g[k] : undefined;
    return { kind: k, text: Array.isArray(v) ? v.join(', ') : v === true || v === undefined ? '' : String(v) };
  }
  const nums = (text) => text.split(/[,\s]+/).filter(Boolean).map(Number);
  function makeGoal(kind, text, old) {
    if (kind === 'reach') { const p = nums(text); return { reach: p.length >= 3 ? p.slice(0, 3) : here(), radius: (old && old.radius) || 2 }; }
    if (kind === 'knock' || kind === 'wait') return { [kind]: Math.max(1, +text || (kind === 'wait' ? 5 : 3)) };
    if (kind === 'talk') return { talk: true };
    return { [kind]: text.trim() || (kind === 'pickup' ? 'bat' : kind === 'key' ? 'red' : 'id') };
  }
  function whenValue(w) {
    const k = Object.keys(WHEN).find((q) => w && w[q] !== undefined) || 'enter';
    const v = w ? w[k] : undefined;
    return { kind: k, text: Array.isArray(v) ? v.join(', ') : v === true || v === undefined ? '' : String(v) };
  }
  function makeWhen(kind, text) {
    if (kind === 'enter') { const p = nums(text); if (p.length >= 4) return { enter: p.slice(0, 4) }; const h = here(); return { enter: [h[0] - 3, h[2] - 3, h[0] + 3, h[2] + 3] }; }
    if (kind === 'start') return { start: true };
    return { [kind]: text.trim() || 'id' };
  }
  function doValue(a) {
    const k = Object.keys(DO).find((q) => a && a[q] !== undefined) || 'toast';
    const v = a ? a[k] : undefined;
    return { kind: k, text: k === 'dialogue' ? linesText(v) : Array.isArray(v) ? v.join(', ') : v === undefined ? '' : String(v) };
  }
  function makeDo(kind, text) {
    if (kind === 'teleport') { const p = nums(text); return { teleport: p.length >= 3 ? p.slice(0, 3) : here() }; }
    if (kind === 'setSwitch') { const [id, on] = text.split(/[,\s]+/); return { setSwitch: [id || 'id', on !== 'false' && on !== 'off'] }; }
    if (kind === 'dialogue') return { dialogue: parseLines(text) };
    return { [kind]: text || (kind === 'sound' ? 'ring' : kind === 'toast' ? 'Hello' : '') };
  }
  const opts = (map, sel) => Object.entries(map).map(([k, v]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + v + '</option>').join('');
  // ---- the sheet
  const panel = gb.ui.sheet('story', 'Story: missions and triggers', () => render());
  function render() {
    const h = [];
    h.push('<h2>Missions</h2>');
    game.missions.forEach((m, mi) => {
      h.push('<div class="note" style="border-top:1px solid #333;padding-top:6px">');
      h.push('<div class="row"><input type="text" data-m="' + mi + '" data-f="title" value="' + esc(m.title) + '" placeholder="Title" style="flex:1">');
      h.push('<button type="button" data-a="giver" data-m="' + mi + '">' + (m.giver ? 'Giver: moved here' : 'Giver here') + '</button><button type="button" data-a="test" data-m="' + mi + '">Test</button><button type="button" data-a="delM" data-m="' + mi + '">Delete</button></div>');
      m.steps.forEach((s, si) => {
        const g = goalValue(s.goal || (s.lines && !s.goal ? { talk: true } : null));
        h.push('<div class="row">' + (si + 1) + '. <input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="text" value="' + esc(s.text) + '" placeholder="What the step says" style="flex:1">');
        h.push('<select data-m="' + mi + '" data-s="' + si + '" data-f="goal">' + opts(GOALS, g.kind) + '</select>');
        h.push('<input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="goalv" value="' + esc(g.text) + '" placeholder="' + (g.kind === 'reach' ? 'x, y, z (blank: here)' : 'value') + '" style="width:120px">');
        h.push('<input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="time" value="' + esc(s.time || '') + '" placeholder="time (s)" style="width:64px">');
        h.push('<button type="button" data-a="delS" data-m="' + mi + '" data-s="' + si + '">✕</button></div>');
        h.push('<textarea data-m="' + mi + '" data-s="' + si + '" data-f="lines" placeholder="Dialogue, one line each: Radio: Get to the roof" style="height:44px">' + esc(linesText(s.lines)) + '</textarea>');
      });
      h.push('<div class="row"><button type="button" data-a="addS" data-m="' + mi + '">Add step</button></div></div>');
    });
    h.push('<div class="row"><button type="button" data-a="addM">New mission</button></div>');
    h.push('<h2>Triggers</h2>');
    game.triggers.forEach((t, ti) => {
      const w = whenValue(t.when);
      h.push('<div class="note" style="border-top:1px solid #333;padding-top:6px"><div class="row">When <select data-t="' + ti + '" data-f="when">' + opts(WHEN, w.kind) + '</select>');
      h.push('<input type="text" data-t="' + ti + '" data-f="whenv" value="' + esc(w.text) + '" placeholder="' + (w.kind === 'enter' ? 'x0, z0, x1, z1 (blank: round here)' : 'id') + '" style="width:150px">');
      h.push('<label><input type="checkbox" data-t="' + ti + '" data-f="once"' + (t.once === false ? '' : ' checked') + '> once</label><button type="button" data-a="delT" data-t="' + ti + '">Delete</button></div>');
      [].concat(t.do || []).forEach((a, ai) => {
        const d = doValue(a);
        h.push('<div class="row">do <select data-t="' + ti + '" data-d="' + ai + '" data-f="do">' + opts(DO, d.kind) + '</select>');
        h.push(d.kind === 'dialogue' ? '<textarea data-t="' + ti + '" data-d="' + ai + '" data-f="dov" style="height:44px;flex:1">' + esc(d.text) + '</textarea>'
          : '<input type="text" data-t="' + ti + '" data-d="' + ai + '" data-f="dov" value="' + esc(d.text) + '" placeholder="' + (d.kind === 'teleport' ? 'x, y, z (blank: here)' : d.kind === 'setSwitch' ? 'id, on' : 'value') + '" style="flex:1">');
        h.push('<button type="button" data-a="delD" data-t="' + ti + '" data-d="' + ai + '">✕</button></div>');
      });
      h.push('<div class="row"><button type="button" data-a="addD" data-t="' + ti + '">Add an action</button></div></div>');
    });
    h.push('<div class="row"><button type="button" data-a="addT">New trigger</button></div>');
    h.push('<p class="note">Changes take effect at once (missions start over). Save the game file from the level editor (Edit) to keep them.</p>');
    panel.body.innerHTML = h.join('');
  }
  const changed = () => { gb.missions.reload(); gb.emit('storyChanged'); };
  panel.body.addEventListener('change', (e) => {
    const el = e.target, f = el.dataset.f; if (!f) return;
    if (el.dataset.m !== undefined) {
      const m = game.missions[+el.dataset.m];
      if (el.dataset.s === undefined) { if (f === 'title') m.title = el.value; }
      else {
        const s = m.steps[+el.dataset.s];
        if (f === 'text') s.text = el.value;
        if (f === 'time') { const v = +el.value; if (v > 0) s.time = v; else delete s.time; }
        if (f === 'lines') { const l = parseLines(el.value); if (l.length) s.lines = l; else delete s.lines; }
        if (f === 'goal' || f === 'goalv') {
          const row = el.closest('.row'), kind = row.querySelector('[data-f=goal]').value, text = f === 'goal' ? '' : row.querySelector('[data-f=goalv]').value;
          s.goal = makeGoal(kind, text, s.goal);
          if (f === 'goal') render();
        }
      }
    }
    if (el.dataset.t !== undefined) {
      const t = game.triggers[+el.dataset.t];
      if (f === 'once') t.once = el.checked;
      if (f === 'when' || f === 'whenv') {
        const row = el.closest('.row'), kind = row.querySelector('[data-f=when]').value, text = f === 'when' ? '' : row.querySelector('[data-f=whenv]').value;
        t.when = makeWhen(kind, text);
        if (f === 'when') render();
      }
      if (f === 'do' || f === 'dov') {
        const row = el.closest('.row'), kind = row.querySelector('[data-f=do]').value, text = f === 'do' ? '' : row.querySelector('[data-f=dov]').value;
        t.do = [].concat(t.do || []); t.do[+el.dataset.d] = makeDo(kind, text);
        if (f === 'do') render();
      }
    }
    changed();
  });
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, mi = +el.dataset.m, ti = +el.dataset.t;
    if (a === 'addM') game.missions.push({ id: 'mission' + (game.missions.length + 1) + '-' + Math.floor(Math.random() * 1000), title: 'New mission', steps: [{ text: 'Go here', goal: { reach: here(), radius: 2 } }] });
    if (a === 'delM') game.missions.splice(mi, 1);
    if (a === 'addS') game.missions[mi].steps.push({ text: 'Go here', goal: { reach: here(), radius: 2 } });
    if (a === 'delS') { const st = game.missions[mi].steps; st.splice(+el.dataset.s, 1); if (!st.length) st.push({ text: 'Wait', goal: { wait: 3 } }); }
    if (a === 'giver') game.missions[mi].giver = here();
    if (a === 'test') { changed(); panel.close(); gb.missions.startMission(game.missions[mi].id); return; }
    if (a === 'addT') { const h = here(); game.triggers.push({ when: { enter: [h[0] - 3, h[2] - 3, h[0] + 3, h[2] + 3] }, do: [{ toast: 'Something happens' }], once: true }); }
    if (a === 'delT') game.triggers.splice(ti, 1);
    if (a === 'addD') { const t = game.triggers[ti]; t.do = [].concat(t.do || []); t.do.push({ toast: 'Hello' }); }
    if (a === 'delD') { const t = game.triggers[ti]; t.do = [].concat(t.do || []); t.do.splice(+el.dataset.d, 1); }
    changed(); render();
  });
  gb.input.action('story', { keys: ['F3'], hint: 'story editor', players: 'one', touch: { label: 'Story', menu: true } });
  gb.phase('ui', () => { if (gb.input.one.pressed('story')) panel.toggle(); });
  return { render, kit: { story: (open) => { if (open === false) panel.close(); else panel.open(); return panel.isOpen; }, storyHere: () => here() } };
});

// ===== kits/stretch  (src/kits/stretch.js)
GB.layer = 'kits';
/* STRETCH: stretchy limbs (from greybox v22). Arms and legs stretch like a rubber hero's: each joint's offset and
   bone grow, and a long reach threads extra joints along the limb. A design has it with moves.stretch: true (the
   builder's "stretchy limbs"). With empty hands:
     F / click / X with nothing to use / USE in the air   shoot an arm to a high point and swing; F again or jump lets go
     aim (right mouse / LT / AIM) + F    grab what the crosshair is on and yank it in (still aiming when it arrives:
                                         fling it where she aims); aimed at a wall: swing from it
     F on the ground                     a stretch punch at whoever or whatever is 2.5-16 m ahead (an item: snatched)
     keep F held as a punch lands        wrap and bind: the arm coils round them and holds them (F again yanks them in)
     crouch + F                          slingshot: both hands plant ahead, she pulls back, then launches
     crouch, then jump                   spring legs: a much higher jump
     jump at any wall                    wall-crawl: stretching hands reach for holds
     ` / right stick click / Stilts      stilts: long legs, a long stride, stepping up onto cars and walls
     falling hard                        her legs reach for the ground and soak up the landing
   kit.stretch('armL' | 'armR' | 'legL' | 'legR', k) sets a stretch by hand. */
GB.module('stretch', { needs: ['character', 'motion', 'items', 'rig', 'sound', 'camera', 'ui', 'input', 'render'], uses: ['interact'] }, (gb) => {
  const { SIDES } = gb.rig, M = gb.motion, IT = gb.items.forChar, { sfx } = gb.sound;
  const UPV = new T.Vector3(0, 1, 0);
  let C = null, P = null, nodes = null, rig = null, input = null, STRETCH = null, RIG_SCALE = 1, HERO_K = 1;
  function bind(c) { const prev = C; C = c; P = c.state; nodes = c.nodes; rig = c.rig; input = c.intent; STRETCH = c.stretch; RIG_SCALE = c.scale; HERO_K = c.K; return prev; }
  function as(c, fn) { const prev = bind(c); try { return fn(); } finally { if (prev) bind(prev); else C = null; } }
  const ptoast = (t) => { if (C.player >= 0) gb.ui.toast(t); };
  const shake = (k) => { if (C.player === 0) gb.camera.shake(k); };
  const bodyPoint = (r, u, f, out) => IT.bodyPoint(C, r, u, f, out);
  const wants = (c) => !!(c.moves && c.moves.stretch);   // a design with moves.stretch: true (the builder's 'stretchy limbs')

  const newStretch = () => { const st = { arms: { L: null, R: null }, swing: null, yank: null, sling: null, binds: [], spring: 0, stilts: false, stiltK: 1, catchK: 1, stride: 1, aim: 0, aiming: false, manual: {}, cd: 0, extra: {} };
    for (const S of ['L', 'R']) st.arms[S] = { S, state: 'idle', tip: new T.Vector3(), goal: null, k: 1, t: 0, onArrive: null };
    return st; };
  const MAX_REACH = 22;
  const LIMBS = { armL: ['elbowL', 'forearmL', 'wristL'], armR: ['elbowR', 'forearmR', 'wristR'], legL: ['kneeL', 'ankleL'], legR: ['kneeR', 'ankleR'] };
  const stretchUnlocked = () => wants(C);
  function stretchOn() { return stretchUnlocked() && !C.creature && !C.posedBy; }
  const handsFree = () => IT.handsFree(C);
  const useHeld = () => input.held('kick') || input.held('use') || input.held('interact');   // still held: wrap and bind
  // Stretch a limb: k times its rest length, every bone in the chain.
  function setLimb(limb, k) {
    for (const n of LIMBS[limb]) {
      const g = nodes[n], r = g.userData.restP;
      g.position.copy(r).multiplyScalar(k);
      const b = g.userData.bone;
      if (b) { b.position.copy(r).multiplyScalar(k * 0.5); b.scale.y = r.length() * k; }
    }
  }
  const limbRest = (limb) => LIMBS[limb].reduce((a, n) => a + nodes[n].userData.restP.length(), 0) * RIG_SCALE;
  const sV = new T.Vector3(), sW = new T.Vector3(), sQ = new T.Quaternion();
  const shoulderPos = (S, out) => nodes['shoulder' + S].getWorldPosition(out);
  // Point a straightened arm at a world point and stretch it to reach.
  function aimArmAt(S, point) {
    const sh = nodes['shoulder' + S];
    for (const n of ['elbow', 'forearm', 'wrist']) nodes[n + S].rotation.set(0, 0, 0);
    setLimb('arm' + S, 1);
    sh.updateMatrixWorld(true);
    const a = shoulderPos(S, new T.Vector3()), cur = nodes['wrist' + S].getWorldPosition(new T.Vector3()).sub(a).normalize(), want = sV.copy(point).sub(a);
    const dist = want.length();
    want.normalize();
    const pq = sh.parent.getWorldQuaternion(new T.Quaternion()).invert();
    sh.quaternion.copy(pq.multiply(sQ.setFromUnitVectors(cur, want).multiply(sh.getWorldQuaternion(new T.Quaternion()))));
    const k = Math.max(1, dist / (limbRest('arm' + S) + 0.08));
    setLimb('arm' + S, k);
    return k;
  }
  // ---- targets and anchors
  function stretchTargets() {   // everything items can hit, and items lying around (to snatch)
    const L = IT.targets(C);
    for (const it of gb.items.IW.world) if (!it.flying) L.push({ kind: 'item', o: it, pos: it.pos, r: 0.2, h: 0.15 });
    return L;
  }
  function nearestGrab() {   // in front of her, 2.5 to 16 m
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    let best = null, bs = Infinity;
    for (const t of stretchTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 2.5 || d > 16 || Math.abs(t.pos.y - P.pos.y) > 6) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.75) continue;
      const s = d * (2 - cos);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function findSwingAnchor() {   // up and ahead: the hit closest to a good swinging angle
    const from = shoulderPos('R', new T.Vector3()), sp = Math.hypot(P.vel.x, P.vel.z);
    const cy = C.player === 0 ? gb.camera.cam.yaw : P.yaw + Math.PI, yaw0 = sp > 1 ? Math.atan2(P.vel.x, P.vel.z) : Math.atan2(-Math.sin(cy), -Math.cos(cy));
    let best = null, bs = Infinity;
    for (const dy of [0, 0.3, -0.3, 0.6, -0.6]) for (let el = 0.6; el <= 1.35; el += 0.075) {
      const sc = Math.abs(el - 0.95) + Math.abs(dy) * 0.8;
      if (sc >= bs) continue;
      const c = Math.cos(el), dx = Math.sin(yaw0 + dy) * c, dz = Math.cos(yaw0 + dy) * c, dyv = Math.sin(el);
      for (let d = 3; d < MAX_REACH; d += 0.4) {
        const x = from.x + dx * d, y = from.y + dyv * d, z = from.z + dz * d;
        if (IT.insideSolid(x, y, z)) { bs = sc; best = new T.Vector3(x - dx * 0.2, y - dyv * 0.2, z - dz * 0.2); break; }
      }
    }
    return best;
  }
  const surfaceNear = (p) => [[0, 0, 0], [0, -0.25, 0], [0.25, 0, 0], [-0.25, 0, 0], [0, 0, 0.25], [0, 0, -0.25], [0, 0.25, 0]].some(([a, b, c]) => IT.insideSolid(p.x + a, p.y + b, p.z + c));
  // ---- arms
  function shoot(S, goal, onArrive) {
    const A = STRETCH.arms[S];
    A.state = 'out'; A.goal = goal; A.onArrive = onArrive; A.t = 0;
    A.tip.copy(nodes['hand' + S].getWorldPosition(sW));
    sfx('stretch', 1, P.pos); sfx('whoosh', 0.6, P.pos);
  }
  const goalPos = (g, out) => g.isVector3 ? out.copy(g) : out.set(g.pos.x, g.pos.y + (g.h || 0) * 0.5, g.pos.z);
  function updateArm(A, dt) {
    A.t += dt;
    if (A.state === 'out') {
      const g = goalPos(A.goal, sV), d = A.tip.distanceTo(g), step = 75 * dt;
      if (d <= step || A.t > 0.6) { A.tip.copy(g); A.state = 'hold'; const f = A.onArrive; A.onArrive = null; if (f) f(); }
      else A.tip.lerp(g, step / d);
    } else if (A.state === 'hold') { if (A.goal) goalPos(A.goal, A.tip); }
    else if (A.state === 'back') {
      const home = bodyPoint(A.S === 'R' ? 0.25 : -0.25, 1.0, 0.1, sW), d = A.tip.distanceTo(home), step = 60 * dt;
      if (d <= step + 0.3) { A.state = 'idle'; sfx('snap', 0.4, P.pos); } else A.tip.lerp(home, step / d);
    }
  }
  const armBack = (S) => { const A = STRETCH.arms[S]; if (A.state !== 'idle') { A.state = 'back'; A.goal = null; } };
  // ---- the moves
  function startSwing(anchor) {
    const S = 'R';
    shoot(S, anchor.clone(), () => {
      const Cn = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0));
      STRETCH.swing = { A: anchor.clone(), L: Math.max(2.5, Cn.distanceTo(anchor) * 0.92), S, t: 0 };
      if (P.grounded) { P.vel.y = Math.max(P.vel.y, 4); P.grounded = false; }
      P.act = null; P.glide = false; P.climb = null;
      sfx('thunk', 0.6, anchor); sfx('snap', 0.6, P.pos);
    });
  }
  function releaseSwing(boost) {
    const W = STRETCH.swing;
    if (!W) return;
    STRETCH.swing = null; armBack(W.S); P.flingT = 2;
    if (boost) { P.vel.y = Math.max(P.vel.y, 0) + 5.5; P.airJumps = 1; sfx('jump', 1, P.pos); }
  }
  function startYank(t) {
    if (t.kind === 'car') { const top = new T.Vector3(t.pos.x, t.pos.y + t.h, t.pos.z); return startSwing(top); }   // too heavy: it pulls her instead
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      if (t.kind === 'character' && t.o.items && t.o.items.hand) {   // take what they hold
        const type = t.o.items.hand.type; gb.kit.draw(null, t.o); gb.kit.take(type, t.o); gb.items.giveTo(C, type); armBack(S); ptoast('Snatched it!'); return;
      }
      STRETCH.yank = { t, S, t0: 0, from: t.pos.clone() };
      sfx('grab', 1, t.pos);
    });
  }
  function updateYank(dt) {
    const Y = STRETCH.yank;
    if (!Y) return;
    Y.t0 += dt;
    const f = smooth(clamp(Y.t0 / 0.4, 0, 1)), t = Y.t, o = t.o;
    const goal = bodyPoint(Y.S === 'R' ? 0.3 : -0.3, 0.6, 0.9, new T.Vector3());
    const p = new T.Vector3().lerpVectors(Y.from, goal, f);
    p.y += Math.sin(f * Math.PI) * 1.2;
    t.pos.copy(p);
    if (o.vel) o.vel.set(0, 0, 0);
    if (t.kind === 'item') { o.root.position.copy(p); o.grounded = false; }
    if (t.kind === 'character') { o.state.pos.copy(p); o.state.visY = p.y; }
    if (Y.t0 < 0.4) return;
    STRETCH.yank = null; armBack(Y.S);
    const fling = STRETCH.aiming, dir = fling ? new T.Vector3().copy(IT.aim(C).point).sub(p).normalize() : null;
    if (t.kind === 'item') { if (fling) { o.vel.copy(dir).multiplyScalar(16); o.flying = true; o.thrower = C; o.hit = new Set(); } else { IT.pickUp(C, o); return; } }
    else if (t.kind === 'character') M.hitRagdoll(o, fling ? dir.x * 9 : 0, fling ? 4 : 1, fling ? dir.z * 9 : 0, 2);
    else if (o.vel) { if (fling) o.vel.copy(dir).multiplyScalar(14 / Math.sqrt(Math.max(0.3, (o.k && o.k.mass) || (o.cfg && o.cfg.mass) || 1))); else o.vel.set(0, 1, 0); if ('grounded' in o) o.grounded = false; }
    sfx(fling ? 'throw' : 'thunk', 1, p);
  }
  function startPunch(t) {   // a fist at range: knock it away, or (use still held) wrap round it and hold it
    if (t.kind === 'item') return startYank(t);
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      const dir = t.pos.clone().sub(P.pos).setY(0).normalize();
      if (useHeld() && t.kind !== 'car' && t.kind !== 'drone') {
        STRETCH.binds.push({ t, S, time: 4, at: t.pos.clone() });
        if (t.o.vel) t.o.vel.set(0, 0, 0);
        else if (t.o.state && t.o.state.vel) t.o.state.vel.set(0, 0, 0);
        sfx('stretch', 0.8, t.pos); sfx('grab', 1, t.pos);
        return;
      }
      if (t.kind === 'car') sfx('clang', 1, t.pos); else IT.hit(C, t, dir, 9, { sound: 'crack', daze: 2 });
      shake(0.12);
      armBack(S);
    });
    sfx('whoosh', 1, P.pos);
  }
  function updateBinds(dt) {
    for (let i = STRETCH.binds.length - 1; i >= 0; i--) {
      const B = STRETCH.binds[i];
      B.time -= dt;
      const far = B.t.pos.distanceTo(P.pos) > MAX_REACH;
      if (B.t.kind === 'character') { const Q = B.t.o.state; Q.pos.x = B.at.x; Q.pos.z = B.at.z; Q.vel.set(0, Math.min(0, Q.vel.y), 0); }   // held where the arm wrapped it
      else if (B.t.o.vel) B.t.o.vel.set(0, Math.min(0, B.t.o.vel.y), 0);
      if (B.time <= 0 || far || !stretchOn()) { STRETCH.binds.splice(i, 1); armBack(B.S); }
    }
  }
  function bindCoil(B) {   // the arm wound round what it holds
    const c = new T.Vector3(B.t.pos.x, B.t.pos.y, B.t.pos.z), r = (B.t.r || 0.3) + 0.06, h = (B.t.h || 1) * 0.9, out = [];
    for (let i = 0; i <= 40; i++) { const f = i / 40, a = f * Math.PI * 2 * 3.5 + gb.time.t * 2.5; out.push(new T.Vector3(c.x + Math.cos(a) * r, c.y + h * (0.15 + 0.7 * f), c.z + Math.sin(a) * r)); }
    return out;
  }
  function startSling() {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), from = shoulderPos('R', new T.Vector3()), anchors = [];
    for (const side of [-1, 1]) {
      const yaw = P.yaw + side * 0.22;
      let hit = null;
      for (let d = 2; d < 12 && !hit; d += 0.3) {
        const x = from.x + Math.sin(yaw) * d, y = from.y + 0.15 * d, z = from.z + Math.cos(yaw) * d;
        if (IT.insideSolid(x, y, z)) hit = new T.Vector3(x, y, z);
      }
      anchors.push(hit || new T.Vector3(P.pos.x + Math.sin(yaw) * 3.5, M.groundBelow({ pos: sV.set(P.pos.x + Math.sin(yaw) * 3.5, P.pos.y + 1, P.pos.z + Math.cos(yaw) * 3.5) }, 0.2, 1.5) + 0.05, P.pos.z + Math.cos(yaw) * 3.5));   // nothing ahead: hands into the ground
    }
    STRETCH.sling = { anchors, t: 0, fx, fz, launched: false };
    shoot('R', anchors[0], null); shoot('L', anchors[1], null);
  }
  function launchSling() {
    const G = STRETCH.sling;
    if (!G) return;
    const charge = clamp(G.t / 0.9, 0.3, 1), mid = new T.Vector3().addVectors(G.anchors[0], G.anchors[1]).multiplyScalar(0.5);
    const dir = mid.sub(P.pos).setY(0).normalize();
    dir.y = 0.75; dir.normalize();
    const sp = 12 + 10 * charge;
    P.vel.set(dir.x * sp, dir.y * sp, dir.z * sp); P.grounded = false; P.act = null; P.crouch = P.wantCrouch = false; P.flingT = 2.5;
    STRETCH.sling = null; armBack('L'); armBack('R');
    sfx('snap', 1, P.pos); sfx('whoosh', 1, P.pos); shake(0.15);
  }
  // ---- input (before her movement) and physics (after it)
  function stretchAction() {   // the use press, with empty hands
    if (!stretchOn() || !handsFree()) return false;
    if (STRETCH.swing) { releaseSwing(false); return true; }
    if (STRETCH.sling) { launchSling(); return true; }
    if (STRETCH.binds.length) { const B = STRETCH.binds.pop(); STRETCH.arms[B.S].state = 'idle'; startYank(B.t); return true; }   // F again: reel the bound one in
    if (STRETCH.yank || STRETCH.cd > 0) return true;
    if (P.climb || P.hang || P.pole || P.bar || P.wallrun || P.swim || P.zip || P.mantle || C.riding || C.rd.on || P.carry || C.attached || (P.act && /netted|bonk|dazed/.test(P.act.type))) return false;
    STRETCH.cd = 0.25;
    if ((P.crouch || input.down) && P.grounded) { startSling(); return true; }
    if (STRETCH.aiming) {
      const aimRay = IT.aim(C);
      if (aimRay.target) { startYank(aimRay.target); return true; }
      if (aimRay.point.distanceTo(P.pos) < MAX_REACH && surfaceNear(aimRay.point)) { startSwing(aimRay.point.clone()); return true; }
      shoot('R', aimRay.point.clone().sub(P.pos).setLength(Math.min(MAX_REACH, aimRay.point.distanceTo(P.pos))).add(P.pos), () => armBack('R'));   // a miss: out and back
      return true;
    }
    if (!P.grounded) { const a = findSwingAnchor(); if (a) startSwing(a); else shoot('R', bodyPoint(0.2, 8, 6, new T.Vector3()), () => armBack('R')); return true; }
    const g = nearestGrab();
    if (g) { startPunch(g); return true; }
    return false;   // nothing at range: it stays a kick
  }
  function stretchInput() {
    if (!stretchOn()) return;
    STRETCH.aiming = handsFree() && input.held('aim');
    if (input.pressed('stilts')) { toggleStilts(); if (input.emoteNext) input.emoteNext = false; }
    if (STRETCH.swing && input.jump) { input.jump = false; releaseSwing(true); return; }
    const padX = input.pressed('interact') && !(gb.interact && gb.interact.offer(C)) && C.player >= 0 && gb.input.player(C.player).device === 'pad';
    if ((input.kick || input.pressed('use') || padX) && handsFree() && stretchAction()) { input.kick = false; }
  }
  function toggleStilts() {
    if (!stretchOn()) return;
    STRETCH.stilts = !STRETCH.stilts;
    sfx('stretch', 1, P.pos);
    ptoast(STRETCH.stilts ? 'Stilts' : 'Stilts off');
  }
  function updateStretch(dt) {
    STRETCH.cd = Math.max(0, STRETCH.cd - dt);
    if (STRETCH.stilts && (!stretchOn() || P.swim || P.climb || C.riding || C.rd.on || P.crouch)) { STRETCH.stilts = false; }
    STRETCH.stiltK = damp(STRETCH.stiltK, STRETCH.stilts ? 3 : 1, 6, dt);
    const lift = limbRest('legL') * (STRETCH.stiltK - 1);
    if (lift > 0.002) {   // long legs step up onto cars and low walls
      C.tuneOverride = null; const base = M.tuneFor(C);
      C.tuneOverride = { step: base.step + lift, standH: base.standH + lift };
    } else if (C.tuneOverride) C.tuneOverride = null;
    STRETCH.stride = 1 + 0.35 * (STRETCH.stiltK - 1);
    C.stride = STRETCH.stride;
    // falling hard: the legs reach down for the ground
    let catchK = 1;
    if (stretchOn() && !P.grounded && P.vel.y < -7 && !P.climb && !STRETCH.swing) {
      const h = P.pos.y - M.groundBelow(P, M.tuneFor(C).radius, 0.1), L = limbRest('legL');
      if (h < 2.6) catchK = clamp((h + L) / L, 1, 2.8);
    }
    STRETCH.catchK = catchK > STRETCH.catchK ? catchK : damp(STRETCH.catchK, 1, 8, dt);
    updateBinds(dt);
    STRETCH.aim = damp(STRETCH.aim, STRETCH.aiming && stretchOn() ? 1 : 0, 12, dt);
    if (STRETCH.aiming && stretchOn()) { const aimRay = IT.aim(C); P.yaw = Math.atan2(aimRay.d.x, aimRay.d.z); }
    const on = stretchOn();
    if (!on) for (const S of ['L', 'R']) STRETCH.extra[S].count = 0;
    if (!on || P.climb || P.swim || C.rd.on || C.riding) { if (STRETCH.swing) releaseSwing(false); STRETCH.sling = null; }
    for (const S of ['L', 'R']) updateArm(STRETCH.arms[S], dt);
    updateYank(dt);
    STRETCH.spring = Math.max(0, STRETCH.spring - dt * 2.5);
    const W = STRETCH.swing;
    if (W) {   // a pendulum on her stretched arm: the rope only pulls, never pushes
      W.t += dt;
      const Cn = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0)), d = Cn.clone().sub(W.A), len = d.length();
      // steer and pump: input pushes along the swing
      const w = gb.character.wish(C);
      P.vel.x += w.wx * 10 * dt; P.vel.z += w.wz * 10 * dt;
      W.L = Math.max(2.5, W.L - 1.2 * dt);   // reel in a little: swings speed up
      if (len > W.L) {
        const n = d.multiplyScalar(1 / len);
        P.pos.addScaledVector(n, W.L - len);
        const vr = P.vel.dot(n);
        if (vr > 0) P.vel.addScaledVector(n, -vr);
      }
      P.grounded = false; P.act = null; P.flingT = 0.5;
      const hs = Math.hypot(P.vel.x, P.vel.z);
      if (hs > 1) P.yaw = Math.atan2(P.vel.x, P.vel.z);
      if (W.t > 0.3 && (P.pos.y < M.groundBelow(P, M.tuneFor(C).radius, 0.2) + 0.1 || W.t > 8)) releaseSwing(false);   // feet down, or held too long
    }
    const G = STRETCH.sling;
    if (G) {   // pulled back against her stretching arms, then fired
      G.t += dt;
      if (STRETCH.arms.R.state === 'hold' && STRETCH.arms.L.state === 'hold') {
        P.pos.x -= G.fx * 1.8 * dt; P.pos.z -= G.fz * 1.8 * dt;
        P.vel.set(0, P.vel.y, 0); P.yaw = Math.atan2(G.fx, G.fz);
        if (G.t > 1.2) launchSling();
      } else if (G.t > 1) { STRETCH.sling = null; armBack('L'); armBack('R'); }
    }
  }
  // ---- the pose and the stretched skeleton
  const extraMax = 160;
  const eM = new T.Matrix4(), eQ = new T.Quaternion(), eS = new T.Vector3();
  function makeExtra(c) {
    for (const [S, col] of [['L', c.colors.left], ['R', c.colors.right]]) {
      if (c.stretch.extra[S]) gb.render.dispose(c.stretch.extra[S]);
      const m = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }), extraMax);
      m.count = 0; m.frustumCulled = false; m.castShadow = true; gb.render.scene.add(m); c.stretch.extra[S] = m;
    }
  }
  function threadJoints(S, chains) {   // small joints every 30 cm along a long limb, so a stretch still reads as a skeleton
    const m = STRETCH.extra[S];
    let n = 0;
    for (const pts of chains) for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = a.distanceTo(b), k = Math.floor(d / 0.3);
      for (let j = 1; j < k && n < extraMax; j++) m.setMatrixAt(n++, eM.compose(sV.lerpVectors(a, b, j / k), eQ, eS.setScalar(0.016)));
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  function poseStretch(dt) {
    const chains = { L: [], R: [] };
    const springK = 1 + 0.45 * Math.sin(Math.PI * clamp(1 - STRETCH.spring, 0, 1)) * (STRETCH.spring > 0 ? 1 : 0);
    const reachK = Math.max(springK, STRETCH.catchK);   // legs reaching down (spring, catch): the feet go down, not the body up
    let legK = Math.max(reachK, STRETCH.stiltK);
    const crawl = P.climb && P.climb.stretchy;
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S], manual = STRETCH.manual['arm' + S];
      if (crawl && A.state === 'idle') {   // wall-crawl: each hand stretches up the wall for the next hold
        const c = P.climb, s = S === 'L' ? 1 : -1, ph = c.phase + (S === 'L' ? 0 : Math.PI);
        const rx = c.nz, rz = -c.nx, up = 1.9 + 0.5 * Math.sin(ph);
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, sV.set(P.pos.x - c.nx * 0.05 + rx * s * 0.35, P.pos.y + up * HERO_K, P.pos.z - c.nz * 0.05 + rz * s * 0.35).clone());
        M.curlFingers(C, S, s, 0.9);
      } else if (A.state !== 'idle') {
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, A.tip);
        M.curlFingers(C, S, S === 'L' ? 1 : -1, A.state === 'hold' ? 1.2 : 0.2);
      } else { A.k = damp(A.k, 1, 14, dt); setLimb('arm' + S, manual || A.k); }
      setLimb('leg' + S, STRETCH.manual['leg' + S] || legK);
    }
    if (reachK > STRETCH.stiltK) nodes.pelvis.position.y -= (reachK - Math.max(1, STRETCH.stiltK)) * LIMBS.legL.reduce((a, n) => a + nodes[n].userData.restP.length(), 0);
    if (STRETCH.swing) {   // legs trail, the free arm reaches out
      const O = STRETCH.swing.S === 'R' ? 'L' : 'R';
      nodes['shoulder' + O].rotation.set(-0.6, 0, (O === 'L' ? 1 : -1) * 1.1);
      for (const [S, s] of SIDES) { nodes['hip' + S].rotation.x = -0.5 + 0.35 * s * Math.sin(STRETCH.swing.t * 3); nodes['knee' + S].rotation.x = 0.9; }
    }
    if (STRETCH.sling) {   // leaning back against the pull
      nodes.pelvis.rotation.x -= 0.35; for (const [S] of SIDES) { nodes['hip' + S].rotation.x = -0.9; nodes['knee' + S].rotation.x = 1.3; nodes['ankle' + S].rotation.x = -0.4; }
    }
    rig.updateMatrixWorld(true);
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S];
      if (A.k > 1.4) chains[S].push(['shoulder', 'elbow', 'forearm', 'wrist'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      if (legK > 1.3 || STRETCH.manual['leg' + S] > 1.3) chains[S].push(['hip', 'knee', 'ankle'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      for (const B of STRETCH.binds) if (B.S === S) chains[S].push(bindCoil(B));
      threadJoints(S, chains[S]);
    }
  }

  // ---- joining the body
  const humanoid = (c) => !c.creature && c.nodes && c.nodes.handL;
  function setup(c) { const was = c.stretch; c.stretch = Object.assign(newStretch(), was ? { stilts: was.stilts, manual: was.manual } : {}); makeExtra(c); }
  gb.on('character', (c) => { if (humanoid(c)) setup(c); });
  gb.on('rebuild', (c) => { if (humanoid(c)) setup(c); else if (c.stretch) { for (const S of ['L', 'R']) if (c.stretch.extra[S]) gb.render.dispose(c.stretch.extra[S]); c.stretch = null; } });
  for (const c of gb.character.ALL) if (humanoid(c) && !c.stretch) setup(c);   // made before this kit started
  const on = (c) => !!(c.stretch && wants(c));
  M.hook('crawl', (c) => on(c) && IT.handsFree(c) && !((c.k.grip || 0) > 0.6));
  M.hook('jump', (c, v, crouchJump) => { if (crouchJump && on(c)) { c.stretch.spring = 1; sfx('stretch', 0.8, c.state.pos); return v * 1.45; } return v; });
  M.hook('landSoft', (c) => on(c) ? 1.8 : 0);
  M.hook('reset', (c) => { if (c.stretch) { c.stretch.swing = c.stretch.yank = c.stretch.sling = null; c.stretch.binds.length = 0; for (const S of ['L', 'R']) c.stretch.arms[S].state = 'idle'; } });
  gb.input.action('stilts', { keys: ['Backquote'], pad: 11, hint: 'stilts', when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && on(c)); }, touch: { label: 'Stilts', menu: true } });
  gb.phase('think', () => { for (const c of gb.character.ALL) if (c.stretch && !c.off) as(c, () => stretchInput()); });
  gb.phase('react', (dt) => { for (const c of gb.character.ALL) if (c.stretch && !c.off) as(c, () => updateStretch(dt)); });
  M.afterPose((c, dt) => { if (c.stretch && !c.off) as(c, () => { if (stretchOn() || Object.keys(STRETCH.manual).length) poseStretch(dt); }); });
  return { as,
    kit: { stretch: (limb, k, c) => { const ch = c || gb.character.ALL[0]; if (!LIMBS[limb]) throw new Error('kit.stretch: armL, armR, legL or legR'); ch.stretch.manual[limb] = k && k !== 1 ? k : 0; },
      stilts: (v, c) => as(c || gb.character.ALL[0], () => { if (v === undefined || v !== STRETCH.stilts) toggleStilts(); }) } };
});

// ===== kits/tail  (src/kits/tail.js)
GB.layer = 'kits';
/* TAIL: the Shiba's stretchy tail (from greybox v22's 21-shiba-tail.js), for any player who is a Shiba (in form or
   by design). T (LT) shoots it at what you face: a crate, a ball or a small creature is grabbed and reeled in over
   your back (T again throws it); in the air, or with nothing to grab, a wall, tower or beam is hooked and you swing
   (hold jump to reel yourself up, T to let go and fly). Crouch squeezes what you hold: crates and beach balls pop
   (they come back after a while), creatures squirm and wriggle free. K grows it huge: a huge tail lifts anything,
   whips round in a full circle (roll) or slams the ground (crouch), sending everything near flying. Heavy things slow
   you down while you hold them. Drawn as skeleton: joints and bones from the base of the tail to its tip. */
GB.module('tail', { needs: ['character', 'creatures', 'motion', 'input', 'camera', 'render', 'sound', 'level', 'ui', 'hero'], uses: ['props'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx } = gb.sound;
  const TAIL_MAX = 24;
  const joints = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }), TAIL_MAX * 4);
  const bones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe7b47c, roughness: 0.6 }), TAIL_MAX * 4);
  for (const m of [joints, bones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; m.userData.noBatch = true; scene.add(m); }
  const slamRing = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  slamRing.rotation.x = -Math.PI / 2; slamRing.visible = false; scene.add(slamRing);
  const DEBRIS = [];
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3(), UP = new T.Vector3(0, 1, 0), tDir = new T.Vector3();
  const isShiba = (c) => c.player >= 0 && !c.off && c.creature && c.creature.id === 'shiba' && !c.morph;
  const st = (c) => c.tail || (c.tail = { state: 'idle', tip: new T.Vector3(), tipVel: new T.Vector3(), lastTip: new T.Vector3(), anchor: new T.Vector3(), target: null, held: null,
    rope: 0, huge: false, hugeK: 0, squeeze: 0, squeezes: 0, whip: null, slam: null, t: 0, miss: false });
  const range = (S) => lerp(11, 16, S.hugeK), radius = (S) => lerp(0.045, 0.34, S.hugeK) * (1 + 0.35 * S.squeeze), lift = (S) => (S.huge ? 12 : 1.5);
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;
  function root(c, out) {
    const n = c.creature.N.tail1;
    if (n) { n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); }
    return out.copy(c.creature.pos).setY(c.creature.pos.y + c.creature.cfg.height * 0.8);
  }
  // Things the tail can take: crates and balls, and other creatures.
  function things(c) {
    const out = [];
    if (gb.props) for (const p of gb.props.PROPS) if (!p.carried && !p.popped) out.push({ kind: 'prop', o: p, mass: p.k.mass });
    for (const o of gb.character.ALL) if (o !== c && !o.off && o.creature && !o.heldBy && o.player < 0) out.push({ kind: 'creature', o, mass: o.creature.cfg.mass });
    return out;
  }
  const centre = (th, out) => th.kind === 'prop' ? out.set(th.o.pos.x, th.o.pos.y + (th.o.hy || th.o.r), th.o.pos.z) : out.copy(th.o.creature.pos).setY(th.o.creature.pos.y + th.o.creature.cfg.height * 0.5);
  function aim(c, S) {
    const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw), r0 = root(c, tv);
    let best = null, bs = Infinity;
    for (const th of things(c)) {
      const p = centre(th, tv2), dx = p.x - r0.x, dy = p.y - r0.y, dz = p.z - r0.z, d = Math.hypot(dx, dy, dz);
      if (d > range(S) || d < 0.2) continue;
      const cos = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      if (cos < 0.6 && d > 2) continue;
      const s = d * (2.2 - cos);
      if (s < bs) { bs = s; best = th; }
    }
    return best;
  }
  const insideSolid = (x, y, z) => L.solids.some((s) => !s.prop && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && y >= s.y0 && y <= L.topAt(s, x, z));
  function hookPoint(c, S) {   // a fan of rays up and ahead; the hit closest to a nice swinging angle wins
    const r0 = root(c, new T.Vector3()), yaw0 = viewYaw(c);
    let best = null, bs = Infinity;
    for (const dy0 of [0, 0.12, -0.12, 0.25, -0.25]) {
      const fx = -Math.sin(yaw0 + dy0), fz = -Math.cos(yaw0 + dy0);
      for (let el = 0.3; el < 1.47; el += 0.035) {
        const sc = Math.abs(el - 0.9) + Math.abs(dy0) * 2;
        if (sc >= bs) continue;
        const co = Math.cos(el), dx = fx * co, dy = Math.sin(el), dz = fz * co;
        for (let d = 0.6; d < range(S); d += 0.15) {
          const x = r0.x + dx * d, y = r0.y + dy * d, z = r0.z + dz * d;
          if (y > 44) break;
          if (insideSolid(x, y, z)) { bs = sc; best = new T.Vector3(x - dx * 0.1, y - dy * 0.1, z - dz * 0.1); break; }
        }
      }
    }
    return best;
  }
  function shoot(c, S) {
    root(c, S.tip); S.t = 0; S.miss = false;
    const air = !c.creature.grounded, hook = air || !aim(c, S) ? hookPoint(c, S) : null;   // in the air it hooks first, so you can swing
    S.target = air && hook ? null : aim(c, S);
    if (!S.target) {
      if (hook) S.anchor.copy(hook);
      else { const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw); S.anchor.set(S.tip.x + fx * range(S) * 0.7, S.tip.y + range(S) * 0.35, S.tip.z + fz * range(S) * 0.7); S.miss = true; }
    }
    S.state = 'shoot'; sfx('stretch', 1, c.creature.pos);
  }
  function grabbed(c, S, th) {
    const cr = c.creature;
    if (th.mass > lift(S)) {   // too heavy: you yank each other together
      const p = centre(th, tv2), dx = cr.pos.x - p.x, dz = cr.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
      const ov = th.kind === 'prop' ? th.o.vel : th.o.creature.vel;
      ov.x += dx / d * 4 / th.mass; ov.z += dz / d * 4 / th.mass;
      cr.vel.x -= dx / d * 6; cr.vel.z -= dz / d * 6; cr.vel.y = Math.max(cr.vel.y, 3); cr.grounded = false;
      gb.character.say(c, 'Too heavy!'); sfx('snap', 1, cr.pos); S.state = 'back'; return;
    }
    S.held = th; S.state = 'reel'; S.squeezes = 0;
    if (th.kind === 'prop') { th.o.carried = c; if (th.o.solid) th.o.solid.y0 = th.o.solid.y1 = -1000; }
    else { th.o.heldBy = c; th.o.creature.act = null; th.o.creature.state = 'land'; th.o.creature.wall = null; }
    sfx('grab', 1, cr.pos);
  }
  function holdPoint(c, S, out) {   // up over the dog's back
    const cr = c.creature, f = lerp(-0.15, 0.3, S.hugeK), sway = Math.sin(gb.time.t * 3.8) * 0.08;
    let up = lerp(1.0, 3.2, S.hugeK) * (cr.cfg.height / 0.55) * 0.55;
    if (S.held) up += S.held.kind === 'prop' ? (S.held.o.hy || S.held.o.r || 0) : S.held.o.creature.cfg.height * 0.5;
    return out.set(cr.pos.x + Math.sin(cr.yaw) * f + Math.cos(cr.yaw) * sway, cr.visY + up, cr.pos.z + Math.cos(cr.yaw) * f - Math.sin(cr.yaw) * sway);
  }
  function placeHeld(S, dt) {
    const th = S.held, o = th.o, up = S.state === 'hold' ? radius(S) * 1.2 : 0;
    if (th.kind === 'prop') {
      o.pos.set(S.tip.x, S.tip.y + up - (o.hy || o.r), S.tip.z); o.vel.copy(S.tipVel);
      if (gb.props) gb.props.syncProp(o);
      const sq = 1 - 0.25 * S.squeeze; o.mesh.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } else {
      const cr = o.creature;
      cr.pos.set(S.tip.x, S.tip.y + up - cr.cfg.height * 0.5, S.tip.z); cr.vel.copy(S.tipVel); cr.visY = cr.pos.y; cr.grounded = false;
      cr.yaw += dt * 2.5 * (1 + 3 * S.squeeze);   // it spins and wriggles
    }
  }
  function letGo(S, vx, vy, vz) {
    const th = S.held; if (!th) return;
    const o = th.o;
    if (th.kind === 'prop') { o.carried = false; o.mesh.scale.set(1, 1, 1); o.vel.set(vx, vy, vz); if (gb.props) gb.props.syncProp(o); }
    else { o.heldBy = null; o.creature.state = 'land'; o.creature.grounded = false; o.creature.vel.set(vx, vy, vz); }
    S.held = null;
  }
  function throwHeld(c, S) {
    const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw), sp = Math.min(28, (S.huge ? 24 : 15) / Math.sqrt(Math.max(0.5, S.held.mass)));
    c.creature.yaw = Math.atan2(fx, fz);
    letGo(S, fx * sp, sp * 0.45 + 2, fz * sp);
    S.state = 'back'; sfx('throw', 1, c.creature.pos);
  }
  function pop(c, S, p) {
    p.popped = 6; p.carried = c; p.mesh.visible = false; p.mesh.scale.set(1, 1, 1);
    if (p.solid) p.solid.y0 = p.solid.y1 = -1000;
    const n = p.kind === 'beachball' ? 14 : 12, cols = p.kind === 'beachball' ? [0xe8553f, 0xf4f1ea, 0x3d95ff, 0xffb020] : [p.k.color || 0xc7ab8a, 0x8b6f52];
    const size = p.hx ? p.hx * 0.55 : p.r * 0.45;
    for (let i = 0; i < n; i++) {
      const geo = p.kind === 'beachball' ? new T.PlaneGeometry(size, size * 0.6) : new T.BoxGeometry(size * (0.4 + Math.random() * 0.6), size * 0.18, size * (0.3 + Math.random() * 0.4));
      const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }));
      mesh.castShadow = true; mesh.userData.noBatch = true; mesh.position.copy(S.tip); scene.add(mesh);
      const a = Math.random() * Math.PI * 2, up = 3 + Math.random() * 5, out = 2 + Math.random() * 4;
      DEBRIS.push({ mesh, vel: new T.Vector3(Math.cos(a) * out, up, Math.sin(a) * out), spin: new T.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12), t: 0, flutter: p.kind === 'beachball' });
    }
    sfx('pop', 1, S.tip); if (p.kind !== 'beachball') sfx('snap', 1, S.tip);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.15);
    gb.emit('popped', p, c);
  }
  function squeeze(c, S) {
    const th = S.held;
    S.squeeze = 1; sfx('creak', 1, c.creature.pos);
    if (th.kind === 'prop') {
      if (th.o.kind === 'bowlingball') { gb.character.say(c, 'Too hard!'); sfx('clang', 0.6); return; }
      S.held = null; pop(c, S, th.o); S.state = 'back';
      gb.character.say(c, th.o.kind === 'beachball' ? 'Pop!' : 'Crunch!');
    } else {
      const id = th.o.creature.id;
      sfx(id === 'eagle' ? 'screech' : id === 'rat' ? 'squeak' : 'hiss', 1, th.o.creature.pos);
      gb.character.say(th.o, ['Eep!', 'Let go!', 'Squish!'][S.squeezes % 3]);
      if (++S.squeezes >= 3) { const a = Math.random() * Math.PI * 2; letGo(S, Math.cos(a) * 4, 7, Math.sin(a) * 4); S.state = 'back'; }   // it wriggles free
    }
  }
  // The big tail: a full-circle whip, and a slam with a shockwave.
  function shoveables(c) {
    const out = [];
    if (gb.props) for (const p of gb.props.PROPS) if (!p.carried) out.push({ b: p, m: p.k.mass, y: p.pos.y });
    for (const o of gb.character.ALL) if (o !== c && !o.off && o.state && !o.heldBy && !o.riding) out.push({ b: o.state, m: o.creature ? o.creature.cfg.mass : o.weight || 1, y: o.state.pos.y, ch: o });
    return out;
  }
  function shove(q, vx, vy, vz) {
    const k = 1 / Math.sqrt(Math.max(0.5, q.m));
    if (q.ch && !q.ch.creature) { M.ragdoll(q.ch, vx * k, vy * k, vz * k, 3); return; }
    q.b.vel.x += vx * k; q.b.vel.y = Math.max(q.b.vel.y, vy * k); q.b.vel.z += vz * k;
    if ('grounded' in q.b) q.b.grounded = false;
    if (q.b.state === 'wall') { q.b.state = 'land'; q.b.wall = null; }
  }
  function slamImpact(c, x, z) {
    sfx('thunk', 1); sfx('clang', 0.5);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.55);
    slamRing.position.set(x, L.groundAt(x, z, c.creature.pos.y + 1, 0.1, 1.5).y + 0.05, z);
    slamRing.visible = true; slamRing.userData.t = 0;
    for (const q of shoveables(c)) {
      const dx = q.b.pos.x - x, dz = q.b.pos.z - z, d = Math.hypot(dx, dz);
      if (d > 7 || Math.abs(q.y - slamRing.position.y) > 3) continue;
      const k = 1 - d / 7;
      shove(q, dx / (d || 1) * 8 * k, 4 + 9 * k, dz / (d || 1) * 8 * k);
    }
    if (gb.props) for (const tp of gb.props.TOPPLE) { if (tp.state !== 'up') continue; const dx = tp.base.x - x, dz = tp.base.z - z; if (Math.hypot(dx, dz) < 7) gb.props.toppleStart(tp, dx || 0.01, dz, 3); }
  }
  function reset(c) {
    const S = c.tail; if (!S) return;
    if (S.held) letGo(S, 0, 0, 0);
    S.state = 'idle'; S.huge = false; S.hugeK = 0; S.squeeze = 0; S.whip = S.slam = null;
    if (c.creature && c.creature.N.tail1) c.creature.N.tail1.visible = true;
  }

  // ---- input (before movement) and the tail (after it)
  gb.input.action('tail', { keys: ['KeyT'], pad: 6, hint: 'tail', touch: { label: 'Tail', slot: 'extra2' }, group: 'Shiba',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && isShiba(c)); } });
  gb.input.action('bigTail', { keys: ['KeyK'], hint: 'big tail', touch: { label: 'Big tail', menu: true }, group: 'Shiba',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && isShiba(c)); } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (!c.tail && !isShiba(c)) continue;
      if (!isShiba(c)) { reset(c); continue; }
      const S = st(c), I = c.intent, cr = c.creature, pressed = (n) => I.pressed && I.pressed(n);
      if (pressed('bigTail')) {
        S.huge = !S.huge;
        if (S.state === 'hook') S.state = 'back';
        sfx(S.huge ? 'morph' : 'stretch', S.huge ? 0.4 : 0.6);
        if (c.player === 0) { gb.ui.toast(S.huge ? 'BIG TAIL' : 'Tail back to normal'); gb.camera.cam.dist = S.huge ? Math.max(gb.camera.cam.dist, 7.5) : cr.cfg.camDist; }
      }
      if (pressed('tail')) {
        if (S.state === 'idle') shoot(c, S);
        else if (S.state === 'hold' || S.state === 'reel') throwHeld(c, S);
        else if (S.state === 'hook') { S.state = 'back'; cr.vel.y += 2; sfx('snap', 0.7); }   // let go and fly
      }
      if (I.roll && S.huge && S.state === 'idle') { I.roll = false; S.state = 'whip'; S.whip = { t: 0, dur: 0.75, yaw0: cr.yaw, hit: new Set() }; sfx('whoosh', 1, cr.pos); }
      if (I.crouch) {
        if ((S.state === 'hold' || S.state === 'reel') && S.held) squeeze(c, S);
        else if (S.state === 'idle' && S.huge) { S.state = 'slam'; S.slam = { t: 0, dur: 0.7, done: false }; sfx('stretch', 0.7); }
      }
      if (S.state === 'whip' || S.state === 'slam') { I.wx = I.wz = 0; I.mx = I.my = 0; I.jump = false; }
      if (S.held && !S.huge) { const k = clamp(1.1 - S.held.mass * 0.3, 0.45, 1); I.mx *= k; I.my *= k; if (I.world) { I.wx *= k; I.wz *= k; } }   // heavy things slow you down
    }
  });
  const moveTip = (S, goal, speed, dt) => { const d = S.tip.distanceTo(goal); if (d <= speed * dt) { S.tip.copy(goal); return true; } S.tip.lerp(goal, speed * dt / d); return false; };
  gb.phase('physics', (dt) => {
    for (const c of gb.character.ALL) {
      if (!c.tail || !isShiba(c)) continue;
      const S = c.tail, cr = c.creature, r0 = root(c, new T.Vector3());
      S.hugeK = damp(S.hugeK, S.huge ? 1 : 0, 6, dt); S.squeeze = Math.max(0, S.squeeze - dt * 2.5); S.t += dt;
      S.lastTip.copy(S.tip);
      switch (S.state) {
        case 'idle': S.tip.copy(r0); break;
        case 'shoot': {
          const goal = S.target ? centre(S.target, new T.Vector3()) : S.anchor;
          if (S.target && (S.target.o.carried || S.target.o.popped || S.target.o.off || S.target.o.heldBy)) { S.state = 'back'; break; }
          const reached = moveTip(S, goal, lerp(42, 34, S.hugeK), dt);
          if (r0.distanceTo(S.tip) > range(S) + 3) { S.state = 'back'; sfx('snap', 0.5); break; }
          if (!reached) break;
          if (S.target) grabbed(c, S, S.target);
          else if (S.miss) { S.state = 'back'; sfx('snap', 0.6); }
          else { S.state = 'hook'; S.rope = Math.max(1.2, tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).distanceTo(S.anchor) * 0.88); sfx('thunk', 0.6, cr.pos); }   // it tightens a little: a yank
          break;
        }
        case 'reel': if (moveTip(S, holdPoint(c, S, new T.Vector3()), 14, dt)) S.state = 'hold'; placeHeld(S, dt); break;
        case 'hold': S.tip.lerp(holdPoint(c, S, new T.Vector3()), 1 - Math.exp(-14 * dt)); placeHeld(S, dt); break;
        case 'hook': {
          S.tip.copy(S.anchor);
          if (c.intent.up) S.rope = Math.max(1.2, S.rope - 7 * dt);   // hold jump: reel yourself up
          const b = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).sub(S.anchor), Ln = b.length();
          if (Ln > S.rope && Ln > 1e-3) {   // the rope pulls: on the sphere, outward speed dropped
            b.multiplyScalar(1 / Ln); cr.pos.addScaledVector(b, -(Ln - S.rope));
            const vn = cr.vel.dot(b); if (vn > 0) cr.vel.addScaledVector(b, -vn);
            if (cr.grounded && b.y < -0.2) { cr.grounded = false; cr.state = 'land'; }
          }
          if (Ln > range(S) * 1.8) { S.state = 'back'; sfx('snap'); }
          break;
        }
        case 'back': if (moveTip(S, r0, 40, dt)) S.state = 'idle'; break;
        case 'whip': {
          const w = S.whip; w.t += dt;
          const u = Math.min(1, w.t / w.dur), a = w.yaw0 + Math.PI + u * Math.PI * 2, reach = lerp(1.2, 4.3, S.hugeK) * Math.sin(Math.min(1, u * 4) * Math.PI / 2);
          cr.yaw = w.yaw0 + u * Math.PI * 2;
          S.tip.set(cr.pos.x + Math.sin(a) * reach, cr.visY + 0.35, cr.pos.z + Math.cos(a) * reach);
          const tx = Math.cos(a), tz = -Math.sin(a);
          for (const q of shoveables(c)) {
            if (w.hit.has(q.b)) continue;
            const dx = q.b.pos.x - cr.pos.x, dz = q.b.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
            if (d > reach + 0.8 || Math.abs(q.y - cr.pos.y) > 2.5) continue;
            if (Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a))) > 0.45) continue;
            w.hit.add(q.b); shove(q, tx * 11 + dx / (d || 1) * 6, 6, tz * 11 + dz / (d || 1) * 6); sfx('kick', 1, cr.pos);
          }
          if (u >= 1) { S.state = 'idle'; S.whip = null; }
          break;
        }
        case 'slam': {
          const s = S.slam, fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw); s.t += dt;
          const u = s.t / s.dur, reach = lerp(1, 3.4, S.hugeK);
          const ang = u < 0.45 ? lerp(-0.3, 1.9, u / 0.45) : lerp(1.9, 3.05, Math.min(1, (u - 0.45) / 0.12));   // up and over, then down in front
          S.tip.set(cr.pos.x - fx * Math.cos(ang) * reach, cr.visY + 0.35 + Math.sin(ang) * reach * 1.1, cr.pos.z - fz * Math.cos(ang) * reach);
          if (!s.done && u >= 0.57) { s.done = true; slamImpact(c, S.tip.x, S.tip.z); }
          if (u >= 1) { S.state = 'idle'; S.slam = null; }
          break;
        }
      }
      if (dt > 0) S.tipVel.copy(S.tip).sub(S.lastTip).multiplyScalar(1 / dt);
      if (S.state === 'idle') S.tipVel.set(0, 0, 0);
    }
    for (let i = DEBRIS.length - 1; i >= 0; i--) {   // bits of popped crates and balls
      const d = DEBRIS[i], m = d.mesh;
      d.t += dt; d.vel.y -= (d.flutter ? 6 : 18) * dt;
      if (d.flutter) { d.vel.x *= Math.exp(-1.5 * dt); d.vel.z *= Math.exp(-1.5 * dt); }
      m.position.addScaledVector(d.vel, dt);
      const g = L.groundAt(m.position.x, m.position.z, m.position.y + 0.3, 0.05, 0.4).y;
      if (m.position.y < g + 0.02) { m.position.y = g + 0.02; d.vel.y *= -0.3; d.vel.x *= 0.6; d.vel.z *= 0.6; d.spin.multiplyScalar(0.5); }
      m.rotation.x += d.spin.x * dt; m.rotation.y += d.spin.y * dt; m.rotation.z += d.spin.z * dt;
      if (d.t > 3) m.scale.setScalar(Math.max(0.001, 1 - (d.t - 3) * 2));
      if (d.t > 3.5) { gb.render.dispose(m); DEBRIS.splice(i, 1); }
    }
    if (gb.props) for (const p of gb.props.PROPS) {   // popped things come back
      if (!p.popped) continue;
      p.popped -= dt;
      if (p.popped <= 0) { p.popped = 0; p.carried = false; p.mesh.visible = true; gb.props.resetProp(p); sfx('pop', 0.4); }
    }
  });
  // Drawn after the skeleton is posed: a chain from the base of the tail to its tip.
  const CURL = [[0.45, -0.35], [1.05, -0.25], [1.4, 0.15], [1.25, 0.55], [0.9, 0.55], [0.8, 0.25], [1.0, 0.1]];   // [up, forward] over the back
  gb.phase('pose', (dt) => {
    let nj = 0, nb = 0;
    if (slamRing.visible) {
      const u = (slamRing.userData.t += dt) / 0.5;
      slamRing.scale.setScalar(0.5 + u * 7); slamRing.material.opacity = Math.max(0, 0.7 * (1 - u));
      if (u >= 1) slamRing.visible = false;
    }
    for (const c of gb.character.ALL) {
      if (!c.tail || !c.creature || !c.creature.N.tail1) continue;
      const S = c.tail, cr = c.creature, active = isShiba(c) && (S.state !== 'idle' || S.hugeK > 0.03);
      cr.N.tail1.visible = !active;
      if (!active) continue;
      const r0 = root(c, new T.Vector3()), fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw), s = lerp(0.35, 2.3, S.hugeK) * (cr.cfg.height / 0.55), t = gb.time.t, pts = [r0.clone()];
      if (S.state === 'idle') {   // the big curl, wagging, over to one side so you can see past it
        const wag = Math.sin(t * 5) * 0.18;
        for (const [u, f] of CURL) { const side = (0.2 + 0.35 * u) * s + wag * u * s; pts.push(new T.Vector3(r0.x + fx * f * s + fz * side, r0.y + u * s * 0.9, r0.z + fz * f * s - fx * side)); }
        S.tip.copy(pts[pts.length - 1]);
      } else {
        const tip = S.tip, d = r0.distanceTo(tip), lf = Math.min(0.9, d * 0.12) + 0.2 * s;
        const m1 = new T.Vector3(r0.x - fx * 0.12 * s, r0.y + 0.3 * Math.max(1, s), r0.z - fz * 0.12 * s);
        for (let i = 1; i < 6; i++) { const q = m1.clone().lerp(tip, i / 6); q.y += Math.sin(Math.PI * i / 6) * lf; if (S.squeeze > 0) q.x += Math.sin(t * 40 + i) * 0.05 * S.squeeze; pts.push(i === 1 ? m1 : q); }
        pts.push(tip.clone());
      }
      const curve = new T.CatmullRomCurve3(pts), jr = radius(S) * 0.45 * (cr.cfg.height / 0.55), pr = jr * 0.72;
      const n = clamp(Math.round(curve.getLength() / lerp(0.09, 0.45, S.hugeK)), 6, TAIL_MAX);
      let prev = null;
      for (let i = 0; i < n; i++) {
        const q = curve.getPointAt(i / (n - 1), new T.Vector3());
        joints.setMatrixAt(nj++, tM.compose(q, tQ.identity(), tS.setScalar(jr * (i === n - 1 ? 1.3 : 1))));
        if (prev) {
          tDir.copy(q).sub(prev); const len = tDir.length();
          tQ.setFromUnitVectors(UP, tDir.multiplyScalar(1 / Math.max(len, 1e-6)));
          bones.setMatrixAt(nb++, tM.compose(tv.copy(prev).add(q).multiplyScalar(0.5), tQ, tS.set(pr, len, pr)));
        }
        prev = q;
      }
    }
    joints.count = nj; bones.count = nb; joints.instanceMatrix.needsUpdate = true; bones.instanceMatrix.needsUpdate = true;
  });
  // Whatever the tail holds is not pushed about by anything else.
  M.hook('reset', (c) => reset(c));
  return { reset,
    kit: {
      tailState: (c) => { const S = (c || gb.hero.hero).tail; return S ? { state: S.state, huge: S.huge, holding: S.held ? (S.held.kind === 'prop' ? S.held.o.kind : S.held.o.name) : null } : null; },
      tail: (c) => { c = c || gb.hero.hero; if (isShiba(c)) { const S = st(c); if (S.state === 'idle') shoot(c, S); else if (S.held) throwHeld(c, S); } },
      bigTail: (on, c) => { c = c || gb.hero.hero; st(c).huge = on === undefined ? !st(c).huge : !!on; return st(c).huge; }
    } };
});

// ===== kits/trail  (src/kits/trail.js)
GB.layer = 'kits';
/* TRAIL: a motion trail, a multiple exposure like the chronophotographs of Marey (from greybox v22's 13-motion-trail.js).
   Backslash, or the Trail button, leaves fading copies of whoever player one plays every 0.09 s (her, a creature,
   the mount she rides), so a jump, a run cycle or a dance reads as one picture. Skeleton only. */
GB.module('trail', { needs: ['render', 'character', 'input', 'ui'] }, (gb) => {
  const { scene } = gb.render;
  const TRAIL = { on: false, key: '', slots: [], t: 0, n: 8, every: 0.09, head: 0 };
  const ball = new T.SphereGeometry(1, 8, 6); ball.userData.shared = true;
  function subject() {
    const c = gb.character.ALL.find((q) => q.player === 0 && !q.off);
    if (!c) return null;
    const b = c.riding || c;
    if (b.morph || !b.spec || !b.spec.defs || !b.nodes) return null;
    return { key: b.id + ':' + (b.creature ? b.creature.id : 'h') + ':' + b.spec.defs.length, N: b.nodes, defs: b.spec.defs };
  }
  function clear() {
    for (const sl of TRAIL.slots) { scene.remove(sl.balls, sl.lines); sl.balls.dispose(); sl.lines.geometry.dispose(); }
    TRAIL.slots = []; TRAIL.key = '';
  }
  function build(sub) {
    clear();
    const objs = sub.defs.map((d) => sub.N[d.name]), idx = {};
    sub.defs.forEach((d, i) => { idx[d.name] = i; });
    const balls = [], pairs = [];
    sub.defs.forEach((d, i) => { if (!objs[i]) return; if (!d.end) balls.push([i, d.r]); if (d.parent && objs[idx[d.parent]]) pairs.push([i, idx[d.parent]]); });
    for (let k = 0; k < TRAIL.n; k++) {
      const bm = new T.InstancedMesh(ball, new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }), balls.length);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(pairs.length * 6), 3));
      const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      bm.frustumCulled = lines.frustumCulled = false; bm.visible = lines.visible = false;
      scene.add(bm, lines);
      TRAIL.slots.push({ balls: bm, lines, age: 99 });
    }
    Object.assign(TRAIL, { key: sub.key, objs, balls, pairs, t: 0, head: 0 });
  }
  const tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3();
  gb.phase('ui', (dt) => {
    if (!TRAIL.on) { if (TRAIL.slots.length) clear(); return; }
    const sub = subject();
    if (!sub) return;
    if (sub.key !== TRAIL.key) build(sub);
    for (const sl of TRAIL.slots) sl.age += dt;
    if ((TRAIL.t -= dt) <= 0) {   // an exposure into the oldest slot
      TRAIL.t = TRAIL.every;
      const sl = TRAIL.slots[TRAIL.head];
      TRAIL.head = (TRAIL.head + 1) % TRAIL.slots.length;
      const root = TRAIL.objs.find(Boolean);
      let top = root; while (top.parent && top.parent !== scene) top = top.parent;
      top.updateMatrixWorld(true);
      const pos = TRAIL.objs.map((o) => (o ? new T.Vector3().setFromMatrixPosition(o.matrixWorld) : null));
      const scale = new T.Vector3().setFromMatrixScale(root.matrixWorld).x;
      TRAIL.balls.forEach(([i, r], k) => sl.balls.setMatrixAt(k, tM.compose(pos[i], tQ, tS.setScalar(Math.max(r, 0.005) * scale))));
      sl.balls.instanceMatrix.needsUpdate = true;
      const arr = sl.lines.geometry.attributes.position.array;
      TRAIL.pairs.forEach((pr, k) => { const p0 = pos[pr[0]], p1 = pos[pr[1]]; arr.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z], k * 6); });
      sl.lines.geometry.attributes.position.needsUpdate = true;
      sl.age = 0;
    }
    const life = TRAIL.every * TRAIL.slots.length;
    for (const sl of TRAIL.slots) {
      const o = Math.max(0, 1 - sl.age / life);
      sl.balls.material.opacity = 0.4 * o; sl.lines.material.opacity = 0.45 * o;
      sl.balls.visible = sl.lines.visible = o > 0.01;
    }
  });
  function toggle(on) {
    TRAIL.on = on === undefined ? !TRAIL.on : !!on;
    const b = document.getElementById('b-trail'); if (b) b.classList.toggle('on', TRAIL.on);
    gb.ui.toast(TRAIL.on ? 'Motion trail on' : 'Motion trail off');
    return TRAIL.on;
  }
  gb.input.action('trail', { keys: ['Backslash'], hint: 'motion trail', players: 'one', touch: { label: 'Trail', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('trail')) toggle(); });
  return { TRAIL, kit: { trail: (on) => toggle(on), trailOn: () => TRAIL.on, trailCopies: () => TRAIL.slots.filter((s) => s.balls.visible).length } };
});

// ===== kits/walkers  (src/kits/walkers.js)
GB.layer = 'kits';
/* WALKERS: people on a light 21-joint skeleton, all drawn in two draw calls, walking routes on any level (from greybox
   v22's pedestrians; the city's crowd is these). They walk round their route, cross to another route where a crossing
   joins them (waiting for the walk signal if the level has one), run from beasts, stop and point at a spectacle (a
   morph, a glide, a tail hang), and get knocked flat by cars, by anyone at a sprint, by thrown things and by the
   wrecking ball, then get up. Items, lock-on and powers can hit and snare them.

     { "type": "walkers", "route": [[x, z], ...], "count": 6 }      people walking a route (a loop) on any level
     kit.pedestrians(route, count) adds them from code; kit.pedestrians() lists who is out walking;
     kit.addPedestrian(x, z) one on the nearest route; kit.knockPedestrian(p, vx, vy, vz).
   Content packs add routes, crossings and a walk signal (gb.walkers.addLoop, crossing, setSignal). Tune: how many of
   the crowd are out (people a game adds are always out) and how fast a body has to be going to knock one over. */
GB.module('walkers', { needs: ['level', 'render', 'character', 'motion', 'sound'], uses: ['items', 'props', 'physics'] }, (gb, me) => {
  const L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const TUNE = me.settings({
    peds: { value: 20, min: 0, max: 40, step: 1, label: 'People walking' },
    pedKnock: { value: 4.5, min: 2, max: 10, step: 0.5, unit: 'm/s', label: 'Knocks people over at' }
  });
  const crowdIndex = (p) => { let n = 0; for (const q of PEDS) { if (q === p) return n; if (!q.kit) n++; } return n; };
  const inRoomX = (v, r) => L.inRoomX(v, r), inRoomZ = (v, r) => L.inRoomZ(v, r);
  // Light bodies (people, a ball) against the level: pushed out of walls, standing on what is under them.
  function collideWalls(b, R, h, step) {
    for (const s of L.solids) {
      if (s.vehicle && b.isPed && s.y1 < 0) continue;
      const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
      const dx = b.pos.x - nx, dz = b.pos.z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= R * R) continue;
      if (L.topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), push = (R - d) / d; b.pos.x += dx * push; b.pos.z += dz * push; }
      else {
        const l = b.pos.x - s.x0, r = s.x1 - b.pos.x, bk = b.pos.z - s.z0, f = s.z1 - b.pos.z, m = Math.min(l, r, bk, f);
        if (m === l) b.pos.x = s.x0 - R; else if (m === r) b.pos.x = s.x1 + R; else if (m === bk) b.pos.z = s.z0 - R; else b.pos.z = s.z1 + R;
      }
    }
  }
  function groundBelow(b, R, step) {
    let g = L.inWater(b.pos.x, b.pos.z) || L.inPit(b.pos.x, b.pos.z) ? -100 : 0;
    for (const s of L.solids) {
      if (b.pos.x < s.x0 - R * 0.5 || b.pos.x > s.x1 + R * 0.5 || b.pos.z < s.z0 - R * 0.5 || b.pos.z > s.z1 + R * 0.5) continue;
      const top = L.topAt(s, b.pos.x, b.pos.z);
      if (top <= b.pos.y + step + 1e-3 && top > g) g = top;
    }
    return g;
  }

  // ---- Pedestrians: a 21-joint skeleton posed by hand each frame (no scene graph), all in two instanced meshes.
  const PED_J = ['pelvis', 'spine', 'chest', 'neck', 'head'];
  for (const S of ['L', 'R']) PED_J.push('shoulder' + S, 'elbow' + S, 'wrist' + S, 'hand' + S, 'hip' + S, 'knee' + S, 'ankle' + S, 'toe' + S);
  const PJ = Object.fromEntries(PED_J.map((n, i) => [n, i]));
  const PED_BONES = [['spine', 'pelvis'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck']];
  for (const S of ['L', 'R']) PED_BONES.push(['shoulder' + S, 'chest'], ['elbow' + S, 'shoulder' + S], ['wrist' + S, 'elbow' + S], ['hand' + S, 'wrist' + S], ['hip' + S, 'pelvis'], ['knee' + S, 'hip' + S], ['ankle' + S, 'knee' + S], ['toe' + S, 'ankle' + S]);
  const PED_R = PED_J.map((n) => n === 'head' ? 0.1 : n === 'pelvis' ? 0.05 : /chest|spine/.test(n) ? 0.042 : /hand|toe/.test(n) ? 0.022 : 0.032);
  const PED_COL = PED_J.map((n) => new T.Color(/L$/.test(n) ? 0x3d95ff : /R$/.test(n) ? 0xff5a52 : 0xffb020));
  const PED_CAP = 72;   // everyone who can be drawn: the crowd and people a game adds
  const pedJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), PED_CAP * PED_J.length);
  const pedBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), PED_CAP * PED_BONES.length);
  pedJoints.castShadow = pedBones.castShadow = true; pedJoints.frustumCulled = pedBones.frustumCulled = false;
  pedJoints.count = pedBones.count = 0;
  scene.add(pedJoints, pedBones);
  const LOOPS = [];       // routes of corners [[x, z], ...] people walk round (a third number: the height they walk at)
  const CROSSINGS = [];   // { a: [loop, corner], b: [loop, corner], road }: where people cross from one loop to another
  let signal = () => true;   // whether people may cross a road now (the city's walk signal)
  const crossOk = (road) => signal(road);
  const PEDS = [];
  function makePed(loop, extra) {   // one walker somewhere along a route, heading for its next corner
    if (PEDS.length >= PED_CAP) return null;
    const pts = LOOPS[loop], k = Math.floor(Math.random() * pts.length), a = pts[k], b = pts[(k + 1) % pts.length], f = Math.random();
    const p = Object.assign({ pos: new T.Vector3(lerp(a[0], b[0], f), a[2] !== undefined ? a[2] : L.groundAt(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0, 0, 1.2).y, lerp(a[1], b[1], f)), vel: new T.Vector3(), yaw: 0, loop, isPed: true,
      wp: (k + 1) % pts.length, dir: 1, speed: 1.15 + Math.random() * 0.4, scale: 0.88 + Math.random() * 0.16, phase: Math.random() * 6, state: 'walk', t: 0, run: 0,
      point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, pts: PED_J.map(() => new T.Vector3()) }, extra || {});
    const idx = PEDS.length;
    PEDS.push(p);
    PED_J.forEach((n, j) => pedJoints.setColorAt(idx * PED_J.length + j, PED_COL[j]));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    return p;
  }
  function knockPed(p, vx, vy, vz) {
    if (p.state === 'down') return;
    p.state = 'down'; p.t = 0; p.cross = null; p.snare = 0;
    p.vel.set(vx, vy, vz);
    const h = Math.hypot(vx, vz) || 1;
    p.tiltAxis.set(vz / h, 0, -vx / h);   // fall the way you were pushed
    sfx('bonk', 0.6, p.pos); gb.sound.impactSound(p.pos, Math.hypot(vx, vy, vz), 60, 'body');
    gb.emit('knock', p);
  }
  const nearestCorner = (p) => { let best = 0, bd = Infinity; LOOPS[p.loop].forEach((c, i) => { const d = Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z); if (d < bd) { bd = d; best = i; } }); return best; };
  const BEASTS = { spider: 1, snake: 1, ocelot: 1 };
  function pedThreat(p) {   // the closest beast within 8 m: a spider, a snake, the ocelot, or anyone in a beast's form
    let best = null, bd = 8;
    for (const c of gb.character.ALL) {
      const cr = c.creature;
      if (c.off || !cr || !(BEASTS[cr.id] || c.player >= 0)) continue;
      const q = cr.pos, d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
      if (d < bd && Math.abs(q.y - p.pos.y) < 6) { bd = d; best = q; }
    }
    return best;
  }
  // Something worth stopping to point at: a player mid-morph, gliding, or hanging by a tail.
  const spectacle = () => gb.character.ALL.find((c) => c.player >= 0 && !c.off && c.state && (c.morph || c.state.glide || c.state.tailHang));
  // The people, characters and things that can knock someone over.
  function movers() {
    const out = [];
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || (c.rd && c.rd.on)) continue;
      const b = c.riding ? c.riding.creature : c.state;
      if (!b || out.some((q) => q.b === b)) continue;
      out.push({ b, R: c.creature ? c.creature.cfg.radius : (c.riding ? c.riding.creature.cfg.radius : 0.3), player: c.player >= 0, ch: c });
    }
    return out;
  }
  function updatePeds(dt) {
    const show = spectacle(), them = movers();
    for (const p of PEDS) {
      p.off = !p.kit && crowdIndex(p) >= TUNE.peds;
      if (p.off) continue;
      p.t += dt; p.watchCool -= dt;
      let mvx = 0, mvz = 0, sp = 0;
      if (p.state === 'down') {   // on the ground; slide to a stop, then get back up
        p.vel.y -= 18 * dt; p.pos.addScaledVector(p.vel, dt);
        const g = groundBelow(p, 0.2, 0.4);
        if (p.pos.y <= g) { p.pos.y = g; p.vel.y = 0; p.vel.x *= Math.exp(-5 * dt); p.vel.z *= Math.exp(-5 * dt); }
        collideWalls(p, 0.25, 0.6, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        p.tilt = damp(p.tilt, 1.45, 9, dt);
        if (p.t > 2.6) { p.state = 'up'; p.t = 0; }
      } else if (p.state === 'carried') {   // in the eagle's talons: it moves them (kits/powers)
      } else if (p.state === 'snared') {   // held by roots; when they let go, run
        p.snare -= dt; p.vel.set(0, 0, 0);
        if (p.snare <= 0) { p.state = 'flee'; p.t = 0; p.fleeFrom = p.snaredBy ? p.snaredBy.state.pos.clone() : p.pos.clone().add(new T.Vector3(1, 0, 0)); }
      } else if (p.state === 'up') {
        p.tilt = damp(p.tilt, 0, 5, dt);
        if (p.t > 1) { p.tilt = 0; p.state = 'walk'; p.wp = nearestCorner(p); }
      } else {
        const threat = pedThreat(p);
        if (threat) { p.state = 'flee'; p.t = 0; p.cross = null; p.fleeFrom = threat; }
        if (p.state === 'flee') {
          const dx = p.pos.x - p.fleeFrom.x, dz = p.pos.z - p.fleeFrom.z, d = Math.hypot(dx, dz) || 1;
          mvx = dx / d; mvz = dz / d; sp = 4.3;
          if (!threat && p.t > 2.5) { p.state = 'walk'; p.wp = nearestCorner(p); }
        } else if (show && p.watchCool <= 0 && p.state !== 'watch' && show.state.pos.distanceTo(p.pos) < 20) {
          p.state = 'watch'; p.t = 0; p.watchCool = 7; p.watching = show;
        }
        if (p.state === 'watch') {
          const h = p.watching.state.pos;
          p.yaw = Math.atan2(h.x - p.pos.x, h.z - p.pos.z);
          if (p.t > 3) p.state = 'walk';
        } else if (p.state === 'wait') {   // at the kerb, for the walk signal
          const c = p.cross, to = LOOPS[c.to[0]][c.to[1]];
          p.yaw = Math.atan2(to[0] - p.pos.x, to[1] - p.pos.z);
          if (crossOk(c.road)) p.state = 'cross';
        } else if (p.state === 'walk' || p.state === 'cross') {
          const tgt = p.state === 'cross' ? LOOPS[p.cross.to[0]][p.cross.to[1]] : LOOPS[p.loop][p.wp];
          const dx = tgt[0] - p.pos.x, dz = tgt[1] - p.pos.z, d = Math.hypot(dx, dz);
          if (d < 0.4) {
            if (p.state === 'cross') { p.loop = p.cross.to[0]; p.wp = p.cross.to[1]; p.cross = null; p.state = 'walk'; p.dir = Math.random() < 0.5 ? 1 : -1; }
            const c = CROSSINGS.find((q) => (q.a[0] === p.loop && q.a[1] === p.wp) || (q.b[0] === p.loop && q.b[1] === p.wp));
            if (c && p.state === 'walk' && Math.random() < 0.45) {
              const fromA = c.a[0] === p.loop && c.a[1] === p.wp;
              p.cross = { to: fromA ? c.b : c.a, road: c.road }; p.state = 'wait';
            } else p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length;
          } else { mvx = dx / d; mvz = dz / d; sp = p.speed * (p.state === 'cross' ? 1.25 : 1); }
        }
      }
      if (p.state !== 'down' && p.state !== 'up' && p.state !== 'snared' && p.state !== 'carried') {
        p.vel.x = damp(p.vel.x, mvx * sp, 6, dt); p.vel.z = damp(p.vel.z, mvz * sp, 6, dt);
        const ox = p.pos.x, oz = p.pos.z;
        p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
        collideWalls(p, 0.25, 1.7, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        const g = groundBelow(p, 0.2, 0.3);
        p.pos.y = g > p.pos.y - 1 ? damp(p.pos.y, g, 20, dt) : p.pos.y;
        const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, 1e-4);
        if (sp > 0.1 && moved > 0.2) p.yaw = Math.atan2(p.vel.x, p.vel.z);
        p.stuckT = sp > 0.1 && moved < 0.25 ? p.stuckT + dt : 0;
        if (p.stuckT > 1.2 && p.state === 'walk') { p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length; p.stuckT = 0; }   // blocked: the next corner
        p.phase += dt * (2.2 + 2.6 * Math.hypot(p.vel.x, p.vel.z));
      }
      p.run = damp(p.run, Math.hypot(p.vel.x, p.vel.z) > 2.5 ? 1 : 0, 6, dt);
      p.point = damp(p.point, p.state === 'watch' ? 1 : 0, 6, dt);
      if (p.state === 'down' || p.state === 'snared' || p.state === 'carried') continue;
      // Knocked flat by anyone at a sprint (or a beast at speed); otherwise they make room, and a walker bumping into
      // a player shoves her a little.
      for (const m of them) {
        const b = m.b, hv = Math.hypot(b.vel.x, b.vel.z), hd = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z);
        if (Math.abs(b.pos.y - p.pos.y) > 1.5) continue;
        if (hd < m.R + 0.3 && hv > TUNE.pedKnock) { knockPed(p, b.vel.x * 0.8, 3, b.vel.z * 0.8); sfx('thunk', 0.8, p.pos); break; }
        if (hd < m.R + 0.28 && hd > 1e-3) {
          const into = (p.vel.x * (b.pos.x - p.pos.x) + p.vel.z * (b.pos.z - p.pos.z)) / hd;
          if (m.player && !m.ch.creature && !m.ch.riding && into > 0.8 && hv < 2) gb.motion.stumble(m.ch, 'shove', (b.pos.x - p.pos.x) / hd, (b.pos.z - p.pos.z) / hd, p.state === 'flee' ? 2.6 : 1.3);
          p.pos.x -= (b.pos.x - p.pos.x) / hd * (m.R + 0.28 - hd); p.pos.z -= (b.pos.z - p.pos.z) / hd * (m.R + 0.28 - hd);
        }
      }
      if (p.state === 'down') continue;
      if (gb.props) for (const pr of gb.props.PROPS) {   // a thrown crate or ball
        if (pr.carried || pr.popped) continue;
        const pv = Math.hypot(pr.vel.x, pr.vel.z), size = pr.r || Math.max(pr.hx, pr.hz);
        if (pv > 5 && Math.hypot(pr.pos.x - p.pos.x, pr.pos.z - p.pos.z) < size + 0.3 && pr.pos.y < p.pos.y + 1.7) { knockPed(p, pr.vel.x * 0.6, 3, pr.vel.z * 0.6); break; }
      }
      if (p.state === 'down' || !gb.physics) continue;
      for (const W of gb.physics.WRECKS) {   // the wrecking ball
        const wd = Math.hypot(W.pos.x - p.pos.x, W.pos.z - p.pos.z);
        if (wd < W.r + 0.3 && W.pos.y < p.pos.y + 1.8 && W.pos.y > p.pos.y - W.r) { knockPed(p, W.vel.x * 1.2, 4, W.vel.z + Math.sign(p.pos.z - W.pos.z) * 3); break; }
      }
    }
    for (let i = 0; i < PEDS.length; i++) for (let j = i + 1; j < PEDS.length; j++) {   // people step round each other
      const a = PEDS[i], b = PEDS[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.5 || d < 1e-4 || a.state === 'down' || b.state === 'down' || a.off || b.off) continue;
      const push = (0.5 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
  }
  // Pose one pedestrian into p.pts (world positions): a walk or run cycle, pointing, or flat on the ground.
  const pv = new T.Vector3(), pq = new T.Quaternion(), pq2 = new T.Quaternion(), pUp = new T.Vector3(0, 1, 0);
  function posePed(p) {
    const H = p.scale, run = p.run, gait = clamp(Math.hypot(p.vel.x, p.vel.z) / 1.2, 0, 1), ph = p.phase;
    const lean = 0.04 + 0.2 * run, bob = 0.03 * Math.abs(Math.sin(ph)) * gait;
    const A = (0.35 + 0.35 * run) * gait, P_ = p.pts;
    const set = (n, x, y, z) => P_[PJ[n]].set(x, y, z);
    const dirTo = (from, ang, len, out) => out.set(from.x, from.y - Math.cos(ang) * len, from.z + Math.sin(ang) * len);
    set('pelvis', 0, 0.93 * H + bob, 0);
    const pel = P_[PJ.pelvis];
    const up = (k) => [Math.sin(lean) * k, Math.cos(lean) * k];
    let [a, b] = up(0.2 * H); set('spine', 0, pel.y + b, a);
    [a, b] = up(0.42 * H); set('chest', 0, pel.y + b, a);
    [a, b] = up(0.6 * H); set('neck', 0, pel.y + b, a);
    [a, b] = up(0.73 * H); set('head', 0, pel.y + b, a);
    const chest = P_[PJ.chest];
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      const lp = ph + (s > 0 ? 0 : Math.PI), thigh = A * Math.sin(lp), bend = (0.25 + 0.9 * run) * gait * Math.max(0, -Math.cos(lp)) + 0.05;
      set('hip' + S, s * 0.09 * H, pel.y - 0.05 * H, 0);
      dirTo(P_[PJ['hip' + S]], thigh, 0.43 * H, P_[PJ['knee' + S]]);
      dirTo(P_[PJ['knee' + S]], thigh - bend, 0.42 * H, P_[PJ['ankle' + S]]);
      P_[PJ['toe' + S]].copy(P_[PJ['ankle' + S]]).add(pv.set(0, -0.04 * H, 0.15 * H));
      set('shoulder' + S, s * 0.17 * H, chest.y + 0.04 * H, chest.z);
      let sw = -0.7 * A * Math.sin(lp), elb = 0.25 + 1.1 * run;
      if (p.state === 'snared' || p.state === 'carried') { sw = -2.5 + 0.45 * Math.sin(gb.time.t * 14 + s * 2); elb = 0.4; }   // struggling, arms up
      if (S === 'R' && p.point > 0.01) { sw = lerp(sw, 1.45, p.point); elb = lerp(elb, 0.05, p.point); }   // pointing at her
      dirTo(P_[PJ['shoulder' + S]], sw, 0.28 * H, P_[PJ['elbow' + S]]);
      dirTo(P_[PJ['elbow' + S]], sw + elb, 0.26 * H, P_[PJ['wrist' + S]]);
      dirTo(P_[PJ['wrist' + S]], sw + elb, 0.08 * H, P_[PJ['hand' + S]]);
    }
    // Into the world: fall over (round the feet), turn to face the way they go, move to where they stand.
    pq.setFromAxisAngle(pUp, p.yaw);
    if (p.tilt > 0.001) pq2.setFromAxisAngle(p.tiltAxis, p.tilt);
    for (const q of P_) {
      q.applyQuaternion(pq);
      if (p.tilt > 0.001) { q.applyQuaternion(pq2); q.y = Math.max(q.y, 0.05 * p.tilt); }
      q.add(p.pos);
    }
  }
  const pM = new T.Matrix4(), pS = new T.Vector3(), pD = new T.Vector3(), pMid = new T.Vector3(), pIdQ = new T.Quaternion();
  function drawPeds() {
    const nj = PED_J.length, nb = PED_BONES.length;
    PEDS.forEach((p, i) => {
      if (p.off) {   // not out walking: draw nothing
        for (let j = 0; j < nj; j++) pedJoints.setMatrixAt(i * nj + j, pM.makeScale(0, 0, 0));
        for (let k = 0; k < nb; k++) pedBones.setMatrixAt(i * nb + k, pM.makeScale(0, 0, 0));
        return;
      }
      posePed(p);
      p.pts.forEach((q, j) => pedJoints.setMatrixAt(i * nj + j, pM.compose(q, pIdQ, pS.setScalar(PED_R[j] * p.scale))));
      PED_BONES.forEach(([c, par], k) => {
        const a = p.pts[PJ[c]], b = p.pts[PJ[par]];
        pD.subVectors(a, b);
        const len = pD.length(), r = Math.min(PED_R[PJ[c]], PED_R[PJ[par]]) * 0.62 * p.scale;
        pq.setFromUnitVectors(pUp, len > 1e-6 ? pD.multiplyScalar(1 / len) : pUp);
        pedBones.setMatrixAt(i * nb + k, pM.compose(pMid.addVectors(a, b).multiplyScalar(0.5), pq, pS.set(r, Math.max(len, 1e-4), r)));
      });
    });
    pedJoints.count = PEDS.length * nj; pedBones.count = PEDS.length * nb;
    pedJoints.instanceMatrix.needsUpdate = true; pedBones.instanceMatrix.needsUpdate = true;
  }

  // People are targets for items, lock-on and powers: they can be hit, knocked and snared.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const p of PEDS) if (!p.off && p.state !== 'down') out.push({ kind: 'ped', o: p, pos: p.pos, r: 0.25, h: 1.7 * p.scale,
      hit: (dir, force) => knockPed(p, dir.x * force * 0.6, 2.5, dir.z * force * 0.6),
      carry: (on) => { if (on) { p.state = 'carried'; p.cross = null; p.vel.set(0, 0, 0); } else knockPed(p, 0, 0.5, 0); },
      snare: (secs, by) => { p.state = 'snared'; p.snare = secs; p.snaredBy = by; p.t = 0; p.cross = null; p.vel.set(0, 0, 0); } });
    return out;
  });
  gb.phase('react', (dt) => { if (PEDS.length) updatePeds(dt); });
  gb.phase('render', () => { if (PEDS.length) drawPeds(); });
  function addLoop(route) { return LOOPS.push(route.map((c) => c.slice())) - 1; }
  function pedestrians(route, count, opts) {   // people walking a route of corners, on a loop
    const loop = addLoop(route), made = [];
    for (let i = 0; i < (count || 1); i++) { const p = makePed(loop, Object.assign({ kit: true }, opts || {})); if (p) made.push(p); }
    return made;
  }
  function addPedestrian(x, z, opts) {   // one of the game's own, on the route nearest to [x, z]
    if (!LOOPS.length) addLoop([[x, z], [x + 0.1, z]]);
    let loop = 0, bd = Infinity;
    LOOPS.forEach((l, i) => l.forEach((c) => { const d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; loop = i; } }));
    const p = makePed(loop, Object.assign({ kit: true }, opts || {}));
    if (p) { p.pos.set(x, L.groundAt(x, z, 0, 0, 1.2).y, z); p.wp = nearestCorner(p); }
    return p;
  }
  gb.thing('walkers', { label: 'Walkers', place: (s) => pedestrians(s.route || [[0, 0], [6, 0], [6, 6], [0, 6]], s.count || 4, s.opts),
    remove: (list) => { for (const p of list) { const i = PEDS.indexOf(p); if (i >= 0) PEDS.splice(i, 1); } } });
  return { PEDS, LOOPS, CROSSINGS, makePed, knockPed, addLoop, nearestCorner,
    crossing: (a, b, road) => CROSSINGS.push({ a, b, road }), setSignal: (fn) => { signal = fn; },
    kit: {
      pedestrians: (route, count, opts) => (route ? pedestrians(route, count, opts) : PEDS.filter((p) => !p.off)),
      addPedestrian: (x, z, opts) => addPedestrian(x, z, opts),
      knockPedestrian: (p, vx, vy, vz) => knockPed(p, vx || 0, vy === undefined ? 3 : vy, vz || 0)
    } };
});

// ===== content/city  (src/content/city)
GB.layer = 'content';
/* CITY: the greybox modern city from greybox v22, east of the training yard (x 40 to 140), as a content pack. A game
   turns it on with "modules": { "city": true }; the room grows east to fit it. Grey blocks, one grid tile = 1 m,
   green = climbable. With the yard on too, it is v22's whole world.

     Streets: an avenue at x 40-49, Middle Street at x 81-89, East Street at x 121-129, Cross Street at z -6 to 2.
     Blocks: Downtown (north-west), Back alley and parking (south-west), Park (north-east),
             Construction site (south-east), Skyline row (the east edge).
     Life: traffic lights on a 22 s cycle, cars and a bus that queue, stop at red and brake (late) for people in the
           road, and pedestrians who walk the blocks, cross on the walk signal, run from beasts, stop and point at a
           spectacle, and get knocked flat (then get up). Tune sets how many cars and people.

   Every piece is a group named "kind:name" in kit.cityPieces(), so a block can be swapped for real art later without
   touching its collision. kit.district() names where player one is. */
GB.module('city', { needs: ['level', 'render', 'character', 'motion', 'sound', 'ui', 'camera', 'walkers', 'streets'], uses: ['props', 'physics', 'items', 'powers'] }, (gb, me) => {
  const L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const { GREY, LIGHT, DARK, WARM, COOL, CLIMB } = L.colors;
  const levelMeshes = L.levelMeshes, addMesh = (geo, col) => L.addMesh(geo, col);
  const SURF_OF = {};   // colours that are a surface of their own (the park lawn, the site's dirt)
  function box(x, y, z, w, h, d, col, climb) {
    const b = L.box(x, y, z, w, h, d, col, climb);
    if (SURF_OF[col] && !b.solid.surface) b.solid.surface = SURF_OF[col];
    return b;
  }
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const climbBox = (x, y, z, w, h, d) => box(x, y, z, w, h, d, CLIMB, true);
  if (L.room.x1 < 140) L.setRoom({ x1: 140 });   // the city is east of the yard
  const TUNE = me.settings({
    cars: { value: 10, min: 0, max: 10, step: 1, label: 'Cars' },
    carSpeed: { value: 8.5, min: 3, max: 16, step: 0.5, unit: 'm/s', label: 'Car speed' },
    reaction: { value: 0.35, min: 0, max: 1.5, step: 0.05, unit: 's', label: 'Driver reaction' }
  });
  /* ---------------------------------------------------------------- THE CITY: building it (ported from greybox v22's
     04-city.js by a script; the pieces and numbers are v22's). */
  const CITY = { pieces: gb.streets.PIECES, districts: [] };
  const { piece, deco, paint, building, roofProp, fireEscape, car, lamp, trafficLight, tree, bench, TL_MAT, CAR_COLS, PAVE, ASPHALT_PAINT, PARK, DIRT, CANOPY } = gb.streets;
  (function buildCity() {
    // Pavement and ground for each block (roads are the bare floor between them).
    piece('ground', 'Downtown pavement', () => box(65, 0, 21, 32, 0.15, 38, PAVE));
    piece('ground', 'Back alley pavement', () => box(65, 0, -23, 32, 0.15, 34, PAVE));
    piece('ground', 'Park lawn', () => box(105, 0, 21, 32, 0.15, 38, PARK));
    piece('ground', 'Construction site dirt', () => box(105, 0, -23, 32, 0.15, 34, DIRT));
    piece('ground', 'Skyline pavement', () => box(134.5, 0, 0, 11, 0.15, 80, PAVE));

    // Road paint: centre dashes, crosswalks, parking bays.
    const dashes = [], zebra = [];
    for (const cx of [44.5, 85, 125]) for (let z = -38; z < 38; z += 4) if (z < -8 || z > 3) dashes.push([cx, z, 0.15, 2]);
    for (let x = 42; x < 138; x += 4) if (!(x > 39 && x < 50) && !(x > 80 && x < 90) && !(x > 120 && x < 130)) dashes.push([x, -2, 2, 0.15]);
    for (const [cx, x0, x1] of [[44.5, 40, 49], [85, 81, 89], [125, 121, 129]]) {
      for (let x = x0 + 0.6; x < x1 - 0.3; x += 1) { zebra.push([x, 3.4, 0.5, 2.4]); zebra.push([x, -7.4, 0.5, 2.4]); }
      for (let z = -5.4; z < 2; z += 1) { if (x0 > 40) zebra.push([x0 - 1.4, z, 2.4, 0.5]); zebra.push([x1 + 1.4, z, 2.4, 0.5]); }
    }
    for (let x = 52; x <= 78; x += 3) { dashes.push([x, -10, 0.12, 4]); dashes.push([x, -18.5, 0.12, 4]); }   // parking bays
    paint('road lines', dashes, ASPHALT_PAINT);
    paint('crosswalks', zebra, ASPHALT_PAINT);

    // Street furniture.
    for (const [x, z, ax, az] of [[49.6, 2.6, -1, 0], [40.6, -6.6, 1, 0], [80.4, 2.6, 1, 0], [89.6, -6.6, -1, 0], [120.4, 2.6, 1, 0], [129.6, -6.6, -1, 0], [89.6, 2.6, 0, -1], [120.4, -6.6, 0, 1]]) trafficLight(x, z, ax, az);
    for (let z = 8; z < 40; z += 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let z = -12; z > -40; z -= 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let x = 56; x < 136; x += 14) if (x < 81 || x > 89) { lamp(x, 2.6); lamp(x, -6.6); }
    let ci = 0;
    const col = () => CAR_COLS[ci++ % CAR_COLS.length];
    for (const z of [9, 16, 29, 35]) car('parked ' + ci, 47.9, z, false, col());
    for (const z of [-13, -22, -31]) car('parked ' + ci, 41.4, z, false, col());
    for (const z of [11, 24]) car('parked ' + ci, 81.9, z, false, col());
    for (const z of [-15, -27]) car('parked ' + ci, 88.1, z, false, col());
    for (const x of [58, 71, 99]) car('parked ' + ci, x, -5.1, true, col());
    for (const z of [13, 27, -21]) car('parked ' + ci, 128.1, z, false, col());
    piece('bus stop', 'Cross Street stop', () => {
      box(108, 0.15, 4.4, 0.12, 2.5, 0.12, DARK); box(112, 0.15, 4.4, 0.12, 2.5, 0.12, DARK);
      box(110, 2.65, 4.2, 4.4, 0.15, 1.8, LIGHT);   // the roof: jump on it
      deco(110, 0.15, 5, 4.2, 2.3, 0.05, COOL);
      box(110, 0.15, 4.6, 3, 0.45, 0.5, WARM);
    });
    for (const [x, z] of [[50.5, 19], [79.5, 31], [90.5, 8], [119.5, -12]]) piece('hydrant', 'hydrant ' + x, () => box(x, 0.15, z, 0.3, 0.7, 0.3, 0xb07a6a));

    // Downtown: an office tower, apartments with a fire escape, a row of shops whose roofs step up and down, a plaza.
    building('Office tower', 56, 27, 68, 39, 30, { color: LIGHT, pipes: [['s', 2.5]], door: ['s', 6],
      roof: [[3, 4, 'ac'], [9, 4, 'ac'], [6, 9, 'antenna'], [3, 9, 'access'], [8, 8, 'helipad']] });
    building('Apartments', 70, 27, 80, 39, 18, { pipes: [['e', 9]], balconies: ['w'], door: ['s', 8.5], roof: [[5, 6, 'tank'], [2, 2, 'vent']] });
    fireEscape('Apartments fire escape', 71, 27, 's', 6);
    building('Corner cafe', 50.5, 5, 58, 13, 6, { pipes: [['w', 3]], door: ['s', 3.5], roof: [[5, 4, 'ac']] });
    building('Book shop', 58, 5, 67, 13, 9, { door: ['s', 4], roof: [[3, 4, 'vent'], [6, 5, 'ac']] });
    building('Corner shop', 67, 5, 74, 13, 7.5, { door: ['s', 3.5], roof: [[3.5, 4, 'ac']] });
    building('Laundromat', 74, 5, 80, 13, 4.5, { door: ['s', 3], parapet: 0.3 });
    piece('awning', 'shop awnings', () => {
      for (const [x0, x1] of [[51, 57.5], [58.5, 66.5], [67.5, 73.5], [74.5, 79.5]]) box((x0 + x1) / 2, 3.0, 4.25, x1 - x0, 0.15, 1.5, WARM);
    });
    piece('plaza', 'Downtown plaza', () => {
      box(65, 0.15, 20, 3, 1.6, 3, GREY);                 // statue plinth
      box(65, 1.75, 20, 0.8, 2.6, 0.6, LIGHT);            // the statue (a block for now)
      for (const x of [56, 74]) { box(x, 0.15, 20, 2.4, 0.7, 2.4, GREY); }   // planters
      deco(52, 0.15, 21.5, 3.6, 0.02, 3.6, 0x6d737a);      // subway grate
    });
    tree(56, 20, 0.85); tree(74, 20, 0.85);
    for (const x of [60, 70]) bench(x, 16, true);
    piece('subway entrance', 'Downtown station (stub)', () => {
      box(52, 0.15, 17.6, 3.6, 1.1, 0.2, DARK); box(50.3, 0.15, 19.3, 0.2, 1.1, 3.4, DARK); box(53.7, 0.15, 19.3, 0.2, 1.1, 3.4, DARK);
      box(52, 2.6, 19.3, 4, 0.15, 3.8, LIGHT);
    });

    // Back alley: a warehouse and walk-up flats with a 5 m alley between, a plank across the roofs, parking out front.
    building('Warehouse', 51, -38, 61, -22, 8, { color: 0x8f949a, pipes: [['e', 10]], door: ['n', 5], roof: [[3, 4, 'vent'], [6, 10, 'vent'], [3, 12, 'ac']] });
    piece('loading dock', 'Warehouse dock', () => { box(56, 0.15, -21.2, 10, 1.1, 1.6, GREY); deco(56, 0.15, -21.99, 6, 3.6, 0.04, 0x6d737a); });
    building('Walk-up flats', 66, -38, 80, -22, 12, { pipes: [['n', 12]], door: ['n', 6], roof: [[4, 4, 'access'], [10, 10, 'tank']] });
    fireEscape('Flats fire escape', 66, -36, 'w', 4);
    piece('plank', 'Roof plank', () => box(62.4, 7.95, -30.2, 2.8, 0.2, 0.8, WARM));   // warehouse roof -> fire escape
    piece('alley', 'Back alley clutter', () => {
      box(62.4, 0.15, -24, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -24, 1.25, 0.1, 2.05, DARK);   // dumpster
      box(62.4, 0.15, -37, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -37, 1.25, 0.1, 2.05, DARK);
      box(61.5, 4.5, -31, 0.9, 0.7, 1.1, LIGHT); box(61.5, 9, -35, 0.9, 0.7, 1.1, LIGHT);    // wall AC units: footholds
      box(63.5, 0.15, -20.9, 5, 2.6, 0.08, CLIMB, true);   // chain-link fence across the mouth of the alley
      for (const z of [-28, -33]) box(62.3, 0.15, z, 0.6, 0.9, 0.6, DARK);   // bins
    });
    for (const [x, z] of [[54, -12.5], [57, -12.5], [66, -16], [72, -12.5], [75, -16]]) car('lot ' + ci, x, z, false, col());
    car('box truck', 77.5, -13, false, 0x9aa3a8, true);

    // Park: trees, a fountain, a skate plaza, a playground and a bandstand.
    for (const [x, z] of [[93, 6], [99, 7], [118, 7], [118, 15], [93, 25], [97, 15], [113, 23], [119, 25], [102, 28]]) tree(x, z);
    piece('fountain', 'Park fountain', () => {
      box(105, 0.15, 17, 7, 0.6, 0.4, GREY); box(105, 0.15, 23, 7, 0.6, 0.4, GREY);
      box(101.7, 0.15, 20, 0.4, 0.6, 5.6, GREY); box(108.3, 0.15, 20, 0.4, 0.6, 5.6, GREY);
      deco(105, 0.15, 20, 6.2, 0.35, 5.6, COOL);   // still water, ankle deep
      box(105, 0.15, 20, 0.9, 2.2, 0.9, LIGHT); box(105, 2.35, 20, 2.6, 0.3, 2.6, LIGHT);
    });
    piece('skate plaza', 'Skate plaza', () => {
      box(92.5, 0.15, 35, 2.5, 0.3, 6, GREY); box(95, 0.15, 35, 2.5, 0.6, 6, GREY); box(97.5, 0.15, 35, 2.5, 0.9, 6, GREY);   // steps
      box(96.25, 1.05, 32.4, 5, 0.08, 0.08, DARK);   // rail
      for (const x of [94, 98.5]) box(x, 0.15, 32.4, 0.08, 0.9, 0.08, DARK);
      ramp(101, 0.15, 36, 4, 1.4, 2.4, '-z', LIGHT);   // quarter pipe
      ramp(101.5, 0.15, 30, 3, 0.8, 2, '+x', LIGHT); box(104, 0.15, 30, 3, 0.8, 3, LIGHT); ramp(106.5, 0.15, 30, 3, 0.8, 2, '-x', LIGHT);   // fun box
      box(96, 0.15, 28.5, 4, 0.5, 0.6, GREY);   // ledge
    });
    piece('playground', 'Playground', () => {
      climbBox(112, 0.15, 35, 3, 2.5, 3);   // climbing frame
      box(116, 0.15, 36, 0.8, 2.4, 0.8, CLIMB, true); ramp(116, 0.15, 33.4, 0.8, 2.4, 3.6, '+z', LIGHT);   // slide: climb up, slide down
      box(109.9, 0.15, 30, 0.14, 2.45, 0.14, DARK); box(114.1, 0.15, 30, 0.14, 2.45, 0.14, DARK);   // a bar frame: hang from it by the tail
      box(112, 2.6, 30, 4.4, 0.12, 0.12, DARK);
    });
    piece('bandstand', 'Bandstand', () => {
      box(110, 0.15, 10, 8, 0.6, 8, GREY);
      for (const [a, b] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) box(110 + a, 0.75, 10 + b, 0.3, 3, 0.3, LIGHT);
      box(110, 3.75, 10, 8.6, 0.3, 8.6, LIGHT);
    });
    for (const [x, z, a] of [[100, 12, true], [100, 26, true], [92, 18, false], [118, 19, false]]) bench(x, z, a);

    // Construction site: a fence, an unfinished building with scaffolding, a tower crane, containers.
    piece('fence', 'Site fence', () => {
      box(96, 0.15, -7.4, 14, 2.6, 0.08, CLIMB, true); box(115, 0.15, -7.4, 12, 2.6, 0.08, CLIMB, true);   // gate gap at x 103-109
      box(89.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true); box(120.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true);
    });
    piece('building site', 'Unfinished building', () => {
      for (let x = 92; x <= 108; x += 4) for (const z of [-37, -31, -25]) box(x, 0.15, z, 0.5, 12.3, 0.5, GREY);   // columns
      for (const y of [4.15, 8.15, 12.15]) {   // floors, each with a hole for the ladder in the north-west corner
        box(101.5, y, -31, 13, 0.3, 12.6, LIGHT);
        box(93.5, y, -33.2, 3, 0.3, 8.2, LIGHT);
      }
      box(104, 0.15, -23.9, 8, 12.3, 1, CLIMB, true);   // scaffolding on the north face: climb it, step onto the top floor, drop through the holes
    });
    piece('crane', 'Tower crane', () => {
      box(114, 0.15, -30, 1.6, 24.9, 1.6, CLIMB, true);   // the mast: climb it, flush with the top of the jib
      box(109, 24.15, -30, 26, 0.9, 1.1, 0xb49a62);       // the jib: walk out along it
      box(119.5, 22.6, -30, 3, 1.5, 2, DARK);             // counterweight
      box(114, 24.15, -32.1, 2.2, 2.2, 2.2, 0xb49a62);    // cab, beside the mast
      deco(101, 15.5, -30, 0.06, 8.6, 0.06, DARK);        // cable
      box(101, 14.5, -30, 1.2, 1, 1.2, DARK);             // hook block: jump onto it from the jib
    });
    piece('containers', 'Shipping containers', () => {
      box(115, 0.15, -14, 2.4, 2.6, 6, 0x9a7f6e); box(118, 0.15, -14, 2.4, 2.6, 6, 0x7f8f9a);
      box(116.5, 2.75, -14.5, 2.4, 2.6, 6, 0x8f9a7f);
    });
    piece('materials', 'Girders and sand', () => {
      box(97, 0.15, -12, 6, 0.6, 1.4, 0x8a8f96); box(97, 0.75, -12, 6, 0.5, 1, 0x8a8f96);
      ramp(108, 0.15, -12, 3, 1.6, 2.5, '+x', DIRT); box(110, 0.15, -12, 1.5, 1.6, 3, DIRT); ramp(112, 0.15, -12, 3, 1.6, 2.5, '-x', DIRT);   // a sand heap
      box(92, 0.15, -10, 1.2, 2.3, 1.2, 0x8fa6ba);   // site toilet
    });

    // Skyline row: tall towers along the east edge, with climbing routes on two of them.
    building('Glass tower', 130, 28, 139, 39, 36, { color: COOL, roof: [[4, 5, 'antenna']] });
    building('Hotel', 130, 6, 139, 18, 26, { pipes: [['w', 6]], balconies: ['w'], roof: [[4, 6, 'tank'], [2, 2, 'ac']] });
    building('Bank', 130, -20, 139, -8, 40, { color: LIGHT, roof: [[4.5, 6, 'helipad'], [2, 2, 'ac']] });
    building('Parking garage', 130, -39, 139, -26, 12, { pipes: [['w', 3], ['n', 4]], parapet: 1, roof: [[4, 6, 'access']] });
    // Back to the yard: the old east wall is gone; this low kerb marks where the city starts.
    piece('kerb', 'Yard kerb', () => { box(40.2, 0, 10, 0.4, 0.15, 60, PAVE); });

    CITY.districts.push(
      { name: 'Training yard', x0: -41, x1: 40, z0: -41, z1: 41 },
      { name: 'Downtown', x0: 49, x1: 81, z0: 2, z1: 41 },
      { name: 'Back alley', x0: 49, x1: 81, z0: -41, z1: -6 },
      { name: 'City park', x0: 89, x1: 121, z0: 2, z1: 41 },
      { name: 'Construction site', x0: 89, x1: 121, z0: -41, z1: -6 },
      { name: 'Skyline row', x0: 129, x1: 141, z0: -41, z1: 41 },
      { name: 'The streets', x0: 40, x1: 141, z0: -41, z1: 41 });
  })();
  /* ---------------------------------------------------------------- THE CITY: life (from greybox v22's 23-city-life.js)
     Traffic lights: a 22 s cycle. North-south streets get green first (9 s, then 2 s amber), then Cross Street.
     Traffic: cars drive their lanes (keeping right), queue, stop at red and the bus runs along Cross Street. They
       brake for anyone in the road, but late (the driver's reaction): dart out close in front of a fast car and it
       hits you. They honk.
     Pedestrians: people on a light 21-joint skeleton, all drawn in two draw calls. They walk round the blocks, wait
       for the walk signal, run from beasts, stop and point at a spectacle (a morph, a glide, a tail hang), and get
       knocked flat by cars, by someone at a sprint, by thrown things and by the wrecking ball, then get up. */
  const LIGHTS = { t: 0, cycle: 22 };
  const nsGreen = () => LIGHTS.t < 9, nsAmber = () => LIGHTS.t >= 9 && LIGHTS.t < 11;
  const ewGreen = () => LIGHTS.t >= 11 && LIGHTS.t < 20, ewAmber = () => LIGHTS.t >= 20;
  function updateLights(dt) {
    LIGHTS.t = (LIGHTS.t + dt) % LIGHTS.cycle;
    TL_MAT.ns.color.setHex(nsGreen() ? 0x3ccf6a : nsAmber() ? 0xffb020 : 0xe24b3b);
    TL_MAT.ew.color.setHex(ewGreen() ? 0x3ccf6a : ewAmber() ? 0xffb020 : 0xe24b3b);
  }
  // ---- Traffic. A lane is a straight line along x or z; cars enter at one end and leave at the other.
  const LANE_OFF = 1.3;
  const LANES = [];
  for (const c of [44.5, 85, 125]) {
    LANES.push({ axis: 'z', dir: 1, c: c - LANE_OFF, s0: -39.5, s1: 39.5, road: 'ns', stops: [-9] });   // northbound keeps right (to -x)
    LANES.push({ axis: 'z', dir: -1, c: c + LANE_OFF, s0: 39.5, s1: -39.5, road: 'ns', stops: [5] });
  }
  LANES.push({ axis: 'x', dir: 1, c: -2 + LANE_OFF, s0: 41, s1: 139.5, road: 'ew', stops: [78, 118] });   // eastbound
  LANES.push({ axis: 'x', dir: -1, c: -2 - LANE_OFF, s0: 139.5, s1: 41, road: 'ew', stops: [132, 92, 52] });
  const CARS = [];
  function makeVehicle(kind, color) {
    const bus = kind === 'bus', Ln = bus ? 11 : 4.3, W = bus ? 2.5 : 1.8, H = bus ? 3.15 : 1.7;
    const g = new T.Group();
    const add = (w, h, d, y, z, col) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), L.mat(col)); m.position.set(0, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    if (bus) { add(W, 2.8, Ln, 0.35, 0, color); add(W + 0.04, 1, Ln - 1.5, 1.6, 0, COOL); }
    else { add(W, 0.8, Ln, 0.28, 0, color); add(1.6, 0.62, 2.2, 1.08, -0.2, color); add(1.62, 0.4, 2.0, 1.15, -0.2, COOL); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(0.24, bus ? 0.9 : 0.6, bus ? 0.9 : 0.62, 0, a * Ln * 0.32, 0x4a5057).position.x = b * W * 0.45;
    scene.add(g);
    const solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: H - 0.6, ramp: null, climb: false, vehicle: true, surface: 'metal' };
    L.solids.push(solid);
    const car = { kind, g, L: Ln, W, H, solid, lane: null, s: 0, v: 0, jit: bus ? 0 : Math.random() * 2, maxV: 0, seeT: 0, honkT: 0, grow: 1 };
    CARS.push(car);
    return car;
  }
  function placeCar(car, lane, s) { car.lane = lane; car.s = s; car.v = car.maxV * 0.6; car.seeT = 0; car.grow = 0; }
  const carPos = (car) => car.lane.axis === 'z' ? [car.lane.c, car.s] : [car.s, car.lane.c];
  function syncCar(car) {
    const ln = car.lane, [x, z] = carPos(car), sc = Math.min(1, car.grow);
    car.g.position.set(x, 0, z);
    car.g.rotation.y = ln.axis === 'z' ? (ln.dir > 0 ? 0 : Math.PI) : (ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    car.g.scale.setScalar(Math.max(0.01, sc));
    const hl = car.L / 2, hw = car.W / 2, s = car.solid;
    if (ln.axis === 'z') { s.x0 = x - hw; s.x1 = x + hw; s.z0 = z - hl; s.z1 = z + hl; } else { s.x0 = x - hl; s.x1 = x + hl; s.z0 = z - hw; s.z1 = z + hw; }
    s.y1 = sc < 0.9 || car.off ? -10 : car.H - 0.6;   // no collider while it is still appearing
  }
  [0, 1, 2, 3, 4, 5, 6, 7, 0, 3].forEach((li, i) => { const c = makeVehicle('car', CAR_COLS[i % CAR_COLS.length]); const ln = LANES[li]; placeCar(c, ln, ln.s0 + ln.dir * (6 + (i * 13) % 60)); c.grow = 1; });
  { const b = makeVehicle('bus', 0xa59f86); placeCar(b, LANES[6], 70); b.grow = 1; }
  // Everything a car can hit or should stop for: every character (a rider counts as her mount) and the people walking.
  function roadUsers() {
    const out = [];
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || c.riding) continue;
      const cr = c.creature;
      out.push({ b: c.state, R: cr ? cr.cfg.radius : 0.3, h: cr ? cr.cfg.height : 1.7 * c.K, m: c.weight || 1, ch: c });
    }
    for (const p of PEDS) if (p.state !== 'down' && !p.off) out.push({ b: p, R: 0.25, h: 1.7, m: 1, ped: p });
    return out;
  }
  function honk(car) { if (car.honkT <= 0) { sfx('honk', 1, car.g.position); car.honkT = 2.5; } }
  function updateTraffic(dt) {
    const users = roadUsers();
    CARS.forEach((car, ci) => { car.off = car.kind === 'car' && ci >= TUNE.cars; car.g.visible = !car.off; });
    for (const car of CARS) {
      if (car.off) { syncCar(car); continue; }
      car.maxV = car.kind === 'bus' ? TUNE.carSpeed * 0.8 : TUNE.carSpeed + car.jit;
      const ln = car.lane, dir = ln.dir, front = car.s + dir * car.L / 2;
      car.honkT -= dt; car.grow += dt * 2.5;
      if (car.snare > 0) { car.snare -= dt; car.v = 0; if (Math.random() < dt * 0.6) honk(car); syncCar(car); continue; }   // held by roots
      let target = car.maxV, emergency = false;
      for (const o of CARS) {   // queue behind the car ahead in the same lane
        if (o === car || o.lane !== ln || o.off) continue;
        const gap = (o.s - car.s) * dir - (o.L + car.L) / 2;
        if (gap > -0.5 && gap < 3 + car.v * 1.5) target = Math.min(target, Math.max(0, (gap - 2) * 1.5));
      }
      const green = ln.road === 'ns' ? nsGreen() : ewGreen(), amber = ln.road === 'ns' ? nsAmber() : ewAmber();
      if (!green) for (const sl of ln.stops) {   // stop at the line on red, or on amber if there is room to stop
        const d = (sl - front) * dir;
        if (d < -0.5 || d > 30) continue;
        if (amber && d < car.v * car.v / 12) continue;
        target = Math.min(target, Math.max(0, d - 0.5) * 1.2);
      }
      const wa = wallAhead(car, front, dir);   // a root wall across the lane
      if (wa < 30) target = Math.min(target, Math.max(0, wa - 1) * 1.2);
      const [cx, cz] = carPos(car), fx = ln.axis === 'x' ? dir : 0, fz = ln.axis === 'z' ? dir : 0;
      let seen = false;
      for (const u of users) {   // people and animals in the lane ahead: the driver reacts a beat late
        const dx = u.b.pos.x - cx, dz = u.b.pos.z - cz, along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
        if (lat > car.W / 2 + u.R + 0.3 || u.b.pos.y > car.H || u.b.pos.y + u.h < 0) continue;
        const ahead = along - car.L / 2 - u.R;
        if (ahead > -0.3 && ahead < 4 + car.v * 1.3) { seen = true; if (car.seeT > TUNE.reaction) { target = 0; emergency = ahead < car.v * 0.8; } }
        if (ahead < 0.25 && ahead > -car.L * 0.5 && car.v > 2.5 && car.grow >= 1) hitByCar(car, u, fx, fz);
      }
      car.seeT = seen ? car.seeT + dt : 0;
      if (seen && car.seeT > TUNE.reaction && car.v > 3) honk(car);
      const rate = target < car.v ? (emergency ? 10 : 6) : 3;
      car.v = target < car.v ? Math.max(target, car.v - rate * dt) : Math.min(target, car.v + rate * dt);
      car.s += dir * car.v * dt;
      if ((car.s - ln.s1) * dir > 0) {   // off the end: back in at the start of a lane with room
        const opts = car.kind === 'bus' ? [LANES[6]] : LANES;
        const nl = opts[Math.floor(Math.random() * opts.length)];
        if (!CARS.some((o) => o !== car && o.lane === nl && Math.abs(o.s - nl.s0) < 14)) placeCar(car, nl, nl.s0);
        else car.s = ln.s1;
      }
      syncCar(car);
    }
  }
  function wallAhead(car, front, dir) {   // the nearest root wall (kits/powers) across this car's lane
    let best = Infinity;
    if (!gb.powers) return best;
    const ln = car.lane;
    for (const w of gb.powers.WALLS) {
      const s = w.solid;
      if (s.y1 - s.y0 < 0.3) continue;
      const lo = ln.axis === 'z' ? s.x0 : s.z0, hi = ln.axis === 'z' ? s.x1 : s.z1;
      if (ln.c < lo - car.W / 2 || ln.c > hi + car.W / 2) continue;
      const near = ln.axis === 'z' ? (dir > 0 ? s.z0 : s.z1) : (dir > 0 ? s.x0 : s.x1), d = (near - front) * dir;
      if (d > -1 && d < best) best = d;
    }
    return best;
  }
  function hitByCar(car, u, fx, fz) {
    const v = car.v, b = u.b, side = (b.pos.x - car.g.position.x) * fz - (b.pos.z - car.g.position.z) * fx > 0 ? 1 : -1;
    const lx = fz * side, lz = -fx * side;   // thrown forward and a little to the side
    const vx = fx * v * 0.95 + lx * 1.5, vz = fz * v * 0.95 + lz * 1.5, vy = 2.5 + v * 0.3;
    honk(car); sfx('thunk', 1, b.pos); car.v *= 0.55;
    if (u.ped) { knockPed(u.ped, vx, vy, vz); return; }
    const c = u.ch;
    if (c.creature) { const k = 1 / Math.sqrt(Math.max(0.5, u.m / 2)); gb.motion.ragdoll(c, vx * k, vy * k, vz * k); if (c.creature.state === 'fly') c.creature.state = 'land'; return; }
    if (c.rd && c.rd.on) return;
    gb.motion.ragdoll(c, vx, vy, vz, 4);
    if (c.player === 0) gb.camera.cam.shake = 0.5;
    gb.emit('hitByCar', c);
  }

  // Cars are targets for items, lock-on and powers: they can be hit, knocked and snared.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const car of CARS) if (!car.off && car.grow >= 1) out.push({ kind: 'car', o: car, pos: car.g.position, r: car.kind === 'bus' ? 1.6 : 1.2, h: car.H,
      hit: () => honk(car), snare: (secs) => { car.snare = secs; car.v = 0; honk(car); } });
    return out;
  });
  // Name the district player one walks into (the first match wins, so the streets come last).
  let districtNow = null, districtT = 0;
  function updateDistrict(dt) {
    if ((districtT -= dt) > 0) return;
    districtT = 0.5;
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!h || !h.state) return;
    const b = h.state.pos, d = CITY.districts.find((q) => b.x >= q.x0 && b.x < q.x1 && b.z >= q.z0 && b.z < q.z1);
    const name = d ? d.name : null;
    if (name !== districtNow) { if (districtNow !== null && name) gb.ui.toast(name); districtNow = name; }
  }
  gb.phase('react', (dt) => { updateLights(dt); updateTraffic(dt); updateDistrict(dt); });
  // The crowd (kits/walkers): round the three blocks, crossing at the lights on the walk signal.
  const W = gb.walkers, PEDS = W.PEDS, knockPed = W.knockPed;
  const LOOP0 = W.addLoop([[50, 3], [80, 3], [80, 39], [50, 39]]);   // Downtown
  W.addLoop([[50, -7], [50, -39], [80, -39], [80, -7]]);               // Back alley
  W.addLoop([[90, 3], [120, 3], [120, 39], [90, 39]]);                 // City park
  W.crossing([LOOP0, 0], [LOOP0 + 1, 0], 'ew'); W.crossing([LOOP0, 1], [LOOP0 + 1, 3], 'ew'); W.crossing([LOOP0, 1], [LOOP0 + 2, 0], 'ns');
  W.setSignal((road) => road === 'ew' ? LIGHTS.t < 6 : LIGHTS.t >= 11 && LIGHTS.t < 17);   // walk signal, with time left to cross
  for (let i = 0; i < 40; i++) W.makePed(LOOP0 + i % 3);
  return { CITY, CARS, LANES, LIGHTS,
    kit: {
      district: () => districtNow,
      cars: () => CARS.filter((c) => !c.off).map((c) => ({ kind: c.kind, pos: c.g.position.clone(), speed: c.v })),
      trafficLights: () => ({ t: LIGHTS.t, northSouth: nsGreen() ? 'green' : nsAmber() ? 'amber' : 'red', crossStreet: ewGreen() ? 'green' : ewAmber() ? 'amber' : 'red' })
    } };
});

// ===== content/mount  (src/content/mount.js)
GB.layer = 'content';
/* MOUNT: ride a creature (from greybox v22: the giant flying ocelot). Walk up to it and press interact (E, X, USE).
   It then takes the rider's controls: walk, gallop, jump, jump again in the air to fly, hold jump to climb, hold
   crouch to dive; in water it swims. Interact again to get off. Any player can ride; a game places mounts:

     { "type": "mount", "species": "ocelot", "at": [x, y, z], "yaw": 0, "name": "Ocelot", "size": 1, "brain": "idle" }

   Any species can be a mount (a shiba at size 4 makes a pony). The rider sits on its back and moves with it. */
GB.module('mount', { needs: ['character', 'creatures', 'motion', 'interact', 'camera', 'sound', 'rig', 'hero', 'ui', 'input'], uses: ['cast'] }, (gb) => {
  const M = gb.motion, { SIDES } = gb.rig;
  const MOUNTS = [];
  const tmpV = new T.Vector3(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3();
  const idleBrain = (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined; };

  function makeMount(s) {
    const species = s.species || 'ocelot';
    const brain = s.brain && gb.cast ? gb.cast.brain(s.brain, s) : idleBrain;
    const c = gb.character.make({ name: s.name || 'mount', body: { species, size: s.size || 1 }, at: s.at || [8, 0, 22], yaw: s.yaw || 0, brain });
    c.mount = { rider: null, brain, label: s.name || (species[0].toUpperCase() + species.slice(1)) };
    MOUNTS.push(c);
    return c;
  }
  // Where the rider sits: on the creature's back (its second spine joint), turned and tilted with it.
  function saddle(m) {
    const cr = m.creature, n = cr.N.spine2 || cr.N.spine1 || cr.body;
    cr.root.updateMatrixWorld(true);
    n.matrixWorld.decompose(tmpV, tmpQ, tmpS);
    const up = new T.Vector3(0, 1, 0).applyQuaternion(tmpQ);
    return { pos: tmpV.clone().addScaledVector(up, 0.12 * (cr.cfg.height / 2.6)), q: tmpQ.clone() };
  }
  const nearMount = (c) => {
    if (c.creature || c.attached || c.riding || !c.state.grounded || gb.time.t - (c.offMountT || -9) < 0.6) return null;   // not the same press that got her off
    let best = null, bd = Infinity;
    for (const m of MOUNTS) {
      if (m.off || m.mount.rider || !m.creature) continue;
      const cr = m.creature, cx = cr.pos.x - Math.sin(cr.yaw) * cr.cfg.radius * 0.5, cz = cr.pos.z - Math.cos(cr.yaw) * cr.cfg.radius * 0.5;
      const d = Math.hypot(c.state.pos.x - cx, c.state.pos.z - cz);
      if (d < cr.cfg.radius + 2.1 && Math.abs(c.state.pos.y - cr.pos.y) < 3 && d < bd) { bd = d; best = m; }
    }
    return best;
  };

  // Riding is an attachment: it holds the rider on the saddle and poses her until she gets off.
  const RIDE = {
    name: 'ride',
    update(c, dt) {
      const m = c.riding, P = c.state;
      if (!m || m.off) { getOff(c); return true; }
      c.rideT += dt;
      const s = saddle(m);
      P.pos.copy(s.pos); P.visY = P.pos.y; P.vel.copy(m.creature.vel); P.yaw = m.creature.yaw; P.grounded = true; P.swim = false; P.airJumps = 1;
      if (c.rideT > 0.4 && c.intent.pressed && c.intent.pressed('interact')) getOff(c);
      return true;
    },
    pose(c, dt, t) {
      const m = c.riding;
      if (!m) return false;
      const cr = m.creature, A = cr.A, N = c.nodes, s = saddle(m);
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      const run = (A.run || 0) * (A.gait || 0), bounce = Math.sin((A.phase || 0) * 2), fly = A.fly || 0, swim = A.swim || 0;
      const lean = 0.12 + 0.3 * run + 0.35 * fly + 0.15 * swim - 0.8 * (A.ePitch || 0);   // stays upright when it rears or sits
      N.pelvis.rotation.set(lean, 0, -cr.roll * 0.3);
      for (let i = 1; i <= 4; i++) if (N['spine' + i]) N['spine' + i].rotation.x = 0.03 + 0.03 * bounce * run;
      N.neck.rotation.x = -lean * 0.6;
      N.head.rotation.x = -lean * 0.5 - 0.1 + cr.pitch * 0.3;
      for (const [S, sd] of SIDES) {
        N['hip' + S].rotation.set(-1.25, 0, sd * 0.55);
        N['knee' + S].rotation.x = 1.5 + 0.12 * bounce * run;
        N['ankle' + S].rotation.x = -0.35;
        N['shoulder' + S].rotation.set(-0.85 - 0.25 * fly, 0, sd * 0.3);
        N['elbow' + S].rotation.x = -1.0;
        N['wrist' + S].rotation.set(0.2, 0, -sd * 0.2);
        M.curlFingers(c, S, sd, 1.1);   // holding on
      }
      if (cr.act && cr.act.name === 'roar') { N.shoulderR.rotation.set(-0.3, 0, -2.7); N.elbowR.rotation.x = -0.4; }   // punching the air
      c.rig.position.copy(s.pos); c.rig.position.y += 0.04 * bounce * run;
      c.rig.quaternion.copy(s.q);
      N.pelvis.position.set(0, 0, 0);
      return true;
    }
  };
  function getOn(c, m) {
    const P = c.state;
    c.riding = m; c.rideT = 0; m.mount.rider = c;
    P.crouch = P.wantCrouch = P.swim = false; P.act = null; P.carry = null;
    M.hold(c, RIDE);
    m.brain = gb.character.playerBrain(c.player >= 0 ? c.player : 0);   // it goes where the rider steers
    gb.sound.sfx('grab', 1, P.pos);
    const dog = dogFor(c);
    if (dog) { m.mount.dog = dog; dog.dog.aboard = m; if (c.player === 0) gb.ui.toast('The ' + dog.dog.label + ' hops on behind you'); }
    gb.emit('mounted', c, m);
  }
  function getOff(c) {
    const m = c.riding, P = c.state;
    M.release(c); c.riding = null; c.offMountT = gb.time.t;
    c.rig.quaternion.identity();
    if (m) {
      m.mount.rider = null; m.brain = m.mount.brain;
      const cr = m.creature, sx = Math.cos(cr.yaw), sz = -Math.sin(cr.yaw), off = cr.cfg.radius + 0.6;   // down its left side
      M.teleport(c, cr.pos.x + sx * off, Math.max(cr.pos.y, 0), cr.pos.z + sz * off);
      P.yaw = cr.yaw;
      if (cr.state === 'fly') P.vel.copy(cr.vel);
      const dog = m.mount.dog;
      if (dog) { m.mount.dog = null; dog.dog.aboard = null; dog.creature.act = null; gb.motion.teleport(dog, cr.pos.x - sx * off, Math.max(cr.pos.y, 0), cr.pos.z - sz * off); }   // the dog hops off the other side
      gb.emit('dismounted', c, m);
    }
  }
  // ---- calling it: it comes to you (flying if it is far and can), lands beside you and waits
  function call(c, m) {
    m = m || MOUNTS.filter((q) => !q.off && !q.mount.rider && q.creature).sort((a, b) => a.creature.pos.distanceTo(c.state.pos) - b.creature.pos.distanceTo(c.state.pos))[0];
    if (!m || c.riding) return false;
    const P = c.state;
    if (!c.creature && P.grounded && !P.act && !P.carry && !P.swim) P.act = { type: 'emote', name: 'command', t: 0 };   // the calling gesture
    gb.sound.sfx('whistle', 1, P.pos);
    if (c.player === 0) gb.ui.toast('Calling the ' + m.mount.label.toLowerCase());
    m.mount.caller = c; m.creature.act = null;
    m.brain = (q, dt) => {
      const I = q.intent, cr = q.creature, who = q.mount.caller, tp = who && who.state.pos;
      I.world = true; I.wx = I.wz = 0; I.jump = false; I.sprint = false; I.vy = undefined;
      if (!tp || q.mount.rider) { q.brain = q.mount.brain; q.mount.caller = null; return; }
      const dx = tp.x - cr.pos.x, dz = tp.z - cr.pos.z, d = Math.hypot(dx, dz), near = cr.cfg.radius + 2;
      if (d < near && cr.state !== 'fly') { q.brain = q.mount.brain; q.mount.caller = null; cr.yaw = Math.atan2(dx, dz); cr.act = { name: 'sit', t: 0, dur: 3 }; return; }
      const ease = cr.state === 'fly' ? clamp(d / 15, 0.2, 1) : 1;   // slow down as it gets close, so it can turn in and land
      I.wx = dx / d * ease; I.wz = dz / d * ease; I.sprint = d > 6;
      if (cr.cfg.flier) {
        if (d > 25 && cr.state === 'land') I.jump = cr.grounded || Math.random() < 0.5;   // far: take off (jump, then again in the air)
        if (cr.state === 'fly') I.vy = d < 10 ? -5 : clamp((tp.y + 6 - cr.pos.y) * 1.2, -7, 7);   // cruise above, then come down beside you
      }
    };
    return true;
  }
  gb.input.action('callMount', { touch: { label: 'Call mount', menu: true }, players: 'one', hint: '', when: () => MOUNTS.length > 0 });
  gb.phase('input', () => { if (gb.input.one.pressed('callMount')) { const c = gb.character.ALL.find((q) => q.player === 0); if (c) call(c); } });
  // ---- the dog hops on behind when you ride off (if it is close and on dry land), and off again with you
  function dogFor(c) { return gb.kit.dogs ? gb.kit.dogs().find((d) => d.dog.owner === c.player && !d.off && d.creature && d.creature.state === 'land' && d.creature.pos.distanceTo(c.state.pos) < 8) : null; }
  gb.phase('physics', () => {
    for (const m of MOUNTS) {
      const d = m.mount.dog; if (!d) continue;
      if (d.off || !m.creature || !m.mount.rider) { m.mount.dog = null; continue; }
      const cr = m.creature, n = cr.N.spine4 || cr.N.spine3 || cr.body, dc = d.creature, v = new T.Vector3();
      cr.root.updateMatrixWorld(true); n.getWorldPosition(v);
      dc.pos.set(v.x, v.y + 0.05, v.z); dc.vel.copy(cr.vel); dc.yaw = cr.yaw; dc.visY = dc.pos.y; dc.grounded = true; dc.state = 'land';
      if (!dc.act || dc.act.name !== 'sit') dc.act = { name: 'sit', t: 0, dur: Infinity, lock: true };
    }
  });
  gb.interact.add({ name: 'ride', radius: 99, facing: false, priority: 2,
    pos: (c) => nearMount(c) ? c.state.pos : null,
    prompt: (c) => { const m = nearMount(c); return 'Ride the ' + (m ? m.mount.label : 'mount'); },
    use: (c) => { const m = nearMount(c); if (m) getOn(c, m); } });

  // The camera follows the mount, further back, while player one rides.
  gb.camera.focus('riding', () => {
    const h = gb.character.ALL.find((c) => c.player === 0 && c.riding);
    if (!h) return null;
    const cr = h.riding.creature, flying = cr.state === 'fly';
    return { x: cr.pos.x, y: cr.visY + cr.cfg.camH, z: cr.pos.z, dist: Math.max(gb.camera.cam.dist, cr.cfg.camDist), behind: flying && Math.hypot(cr.vel.x, cr.vel.z) > 4 ? cr.yaw : undefined, pitch: flying ? 0.22 - cr.pitch * 0.5 : undefined };
  }, 7);
  gb.on('characterGone', (c) => { if (c.riding) getOff(c); if (c.mount && c.mount.rider) getOff(c.mount.rider); const i = MOUNTS.indexOf(c); if (i >= 0) MOUNTS.splice(i, 1); });

  gb.thing('mount', { label: 'Mount', place: (s) => makeMount(s), remove: (c) => gb.character.remove(c) });
  return { MOUNTS, getOn, getOff,
    kit: {
      mounts: () => MOUNTS.slice(),
      ride: (c, m) => { c = c || gb.hero.hero; m = m || nearMount(c) || MOUNTS[0]; if (m && !c.riding) getOn(c, m); return !!c.riding; },
      dismount: (c) => { c = c || gb.hero.hero; if (c.riding) getOff(c); },
      callMount: (c, m) => call(c || gb.hero.hero, m),
      riding: (c) => { const r = (c || gb.hero.hero).riding; return r ? r.mount.label : null; }
    } };
});

// ===== content/dog  (src/content/dog.js)
GB.layer = 'content';
/* DOG: a companion (from greybox v22: the Shiba Inu). It follows its owner (and runs beside the mount when she
   rides), swims, sits when she stops, barks now and then, fetches a ball she throws, does tricks on command
   (V, or Dog trick: sit, down, paw, beg, roll over, play dead, spin, speak) and can be petted (interact next to it).

     { "type": "dog", "at": [x, y, z], "name": "Shiba", "species": "shiba", "size": 1, "owner": 0 }

   owner is the player it belongs to (0 = player one). Any species works: a rat that follows you, an eagle (it flies). */
GB.module('dog', { needs: ['level', 'character', 'creatures', 'motion', 'interact', 'input', 'sound', 'ui'], uses: ['props', 'mount'] }, (gb) => {
  const DOGS = [];
  const TRICKS = ['sit', 'lie', 'paw', 'beg', 'rollover', 'dead', 'spin', 'speak'];
  const TRICK_LABEL = { sit: 'Sit', lie: 'Down', paw: 'Paw', beg: 'Beg', rollover: 'Roll over', dead: 'Play dead', spin: 'Spin', speak: 'Speak' };
  const TRICK_DUR = { paw: 2.5, beg: 3, rollover: 1.4, dead: 4, spin: 1.4, speak: 1.2 };   // sit and down hold until she walks away
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ownerOf = (c) => gb.character.ALL.find((o) => o.player === c.dog.owner && !o.creature) || gb.character.ALL.find((o) => o.player === c.dog.owner);
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const toward = (c, x, z, mag) => { const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz) || 1; c.intent.wx = dx / d * mag; c.intent.wz = dz / d * mag; return d; };
  const act = (cr, name, dur, lock) => { cr.act = { name, t: 0, dur, lock: lock !== false }; };

  // The dog's brain: follow, fetch, bring back, tricks, and resting when its owner stops.
  function dogBrain(c, dt) {
    const I = c.intent, cr = c.creature, D = c.dog;
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined;
    if (!cr) return;
    const o = ownerOf(c);
    if (!o || !o.state || D.aboard) return;   // riding behind her on the mount: content/mount holds it there
    const op = (o.riding && o.riding.creature) ? o.riding.creature.pos : o.state.pos, me = cr.pos;
    D.barkT -= dt;
    if (cr.state === 'swim') D.wet = true;
    else if (D.wet && cr.grounded) { D.wet = false; if (!D.trick) act(cr, 'shake', 1.2, true); gb.sound.sfx('splash', 0.4, cr.pos); }   // shake off the water
    // left far behind (or fell out of the world): it catches up
    if (flat(op, me) > 45 || me.y < -15) { gb.motion.teleport(c, op.x - Math.sin(o.state.yaw) * 1.5, Math.max(op.y, 0), op.z - Math.cos(o.state.yaw) * 1.5); D.mode = 'follow'; return; }
    if (D.trick) {   // a trick plays out, then it is back to following
      D.trick.t += dt;
      if (D.trick.name === 'spin') cr.yaw += dt * 9;
      if (D.trick.t > D.trick.dur || ((D.trick.name === 'sit' || D.trick.name === 'lie') && flat(op, me) > 4)) { D.trick = null; if (cr.act && cr.act.name !== 'bark') cr.act = null; }
      return;
    }
    if (D.mode === 'fetch') {
      const b = D.ball;
      if (!b || b.carried || D.fetchT > 25) { D.mode = 'follow'; D.ball = null; }
      else {
        I.sprint = true;
        const d = toward(c, b.pos.x, b.pos.z, 1);
        D.fetchT += dt;
        const slow = b.vel.length() < 5 || b.grounded;   // it waits for the ball to come down (no snatching it out of her hand)
        if (D.fetchT > 0.6 && slow && d < cr.cfg.radius + (b.r || 0.4) + 0.25 && Math.abs(b.pos.y - me.y) < 1.2) {   // got it
          b.carried = c; b.vel.set(0, 0, 0);
          if (b.solid) gb.level.solids.splice(gb.level.solids.indexOf(b.solid), 1);
          D.mode = 'return'; gb.sound.sfx('grab', 0.6, me);
        }
        return;
      }
    }
    if (D.mode === 'return') {
      const d = toward(c, op.x, op.z, 1);
      I.sprint = d > 4;
      if (d < 1.6) { dropBall(c, o); D.mode = 'follow'; act(cr, 'sit', 2.5); D.barkT = 0.3; }
      return;
    }
    // following: trot to keep up, run when far, rest when she is still
    const d = flat(op, me), near = D.near;
    if (d > near) {
      if (cr.act && (cr.act.name === 'sit' || cr.act.name === 'lie' || cr.act.name === 'bow')) cr.act = null;
      toward(c, op.x, op.z, d > 4 ? 1 : 0.6); I.sprint = d > 3.5;
      I.jump = op.y > me.y + 0.5 && cr.grounded && Math.random() < 0.05;   // hop up after her
      D.restT = 0;
    } else {
      D.restT += dt;
      const dancing = o.state && o.state.act && o.state.act.type === 'emote' && o.state.act.name === 'dance';
      if (dancing && cr.state === 'land' && (!cr.act || cr.act.name !== 'bow')) act(cr, 'bow', 1.5);   // she dances: it wants to play
      else if (D.restT > 10 && cr.state === 'land' && (!cr.act || cr.act.name === 'sit')) act(cr, 'lie', Infinity);
      else if (D.restT > 3 && !cr.act && cr.state === 'land') act(cr, 'sit', Infinity);
      if (D.barkT < 0 && cr.state === 'land') { act(cr, 'bark', 0.6, false); gb.sound.sfx('bark', 0.7, me); D.barkT = rnd(8, 20); }
    }
  }
  // Holding the ball in its mouth, and giving it back.
  function mouth(c) {
    const cr = c.creature, n = cr.N.jaw || cr.N.snout || cr.N.head;
    const v = new T.Vector3(); cr.root.updateMatrixWorld(true); n.getWorldPosition(v);
    return v;
  }
  function dropBall(c, o) {
    const b = c.dog.ball; if (!b) return;
    const P = o.state, cr = c.creature;
    b.carried = false; b.pos.set(cr.pos.x + Math.sin(cr.yaw) * 0.5, cr.pos.y + 0.05, cr.pos.z + Math.cos(cr.yaw) * 0.5); b.vel.set(0, 0, 0);
    if (b.solid) gb.level.solids.push(b.solid);
    if (gb.props) gb.props.syncProp(b);
    c.dog.ball = null;
    gb.emit('fetched', c, o, P);
  }
  gb.phase('pose', () => {
    for (const c of DOGS) {
      const b = c.dog.ball;
      if (!b || b.carried !== c || !c.creature) continue;
      const m = mouth(c); b.pos.set(m.x, m.y - (b.r || 0.2) * 0.8, m.z);
      if (gb.props) gb.props.syncProp(b);
    }
  });
  // A ball (or anything small) thrown by the owner: the dog runs after it.
  gb.on('thrown', (thrower, p) => {
    for (const c of DOGS) {
      if (c.off || c.dog.mode !== 'follow' || c.dog.trick || thrower.player !== c.dog.owner || !c.creature) continue;
      if (c.creature.cfg.radius * 2 < (p.r || p.hx || 0.4)) continue;   // too big for it
      c.dog.mode = 'fetch'; c.dog.ball = p; c.dog.fetchT = 0; c.creature.act = null;
      gb.sound.sfx('bark', 0.8, c.creature.pos);
    }
  });

  // Tricks on command, and petting.
  function trick(c, name) {
    const cr = c.creature; if (!cr || c.dog.mode !== 'follow') return false;
    name = name || TRICKS[c.dog.nextTrick++ % TRICKS.length];
    if (!TRICKS.includes(name)) return false;
    const dur = TRICK_DUR[name] || Infinity;
    c.dog.trick = { name, t: 0, dur };
    if (name === 'speak') { act(cr, 'bark', dur); gb.sound.sfx('bark', 1, cr.pos); }
    else if (name === 'spin') cr.act = null;
    else act(cr, name, dur);
    gb.ui.toast(c.dog.label + ': ' + TRICK_LABEL[name]);
    return true;
  }
  const dogNear = (c, r) => DOGS.filter((d) => !d.off && d.creature && flat(d.creature.pos, c.state.pos) < r).sort((a, b) => flat(a.creature.pos, c.state.pos) - flat(b.creature.pos, c.state.pos))[0];
  gb.input.action('dogTrick', { keys: ['KeyV'], hint: 'dog trick', when: (pl) => DOGS.some((d) => d.dog.owner === pl.index) });
  gb.phase('think', () => {
    for (const o of gb.character.ALL) {
      if (o.player < 0 || o.creature || !o.intent.pressed || !o.intent.pressed('dogTrick')) continue;
      const d = DOGS.find((q) => q.dog.owner === o.player && !q.off && q.creature && flat(q.creature.pos, o.state.pos) < 20);
      if (d) trick(d);
    }
  });
  gb.interact.add({ name: 'pet', radius: 99, facing: false, priority: 1,
    pos: (c) => { if (c.creature || c.attached || DOGS.includes(c)) return null; const d = dogNear(c, 2.4); return d ? d.creature.pos : null; },
    prompt: (c) => 'Pet the ' + dogNear(c, 2.4).dog.label,
    use: (c) => { const d = dogNear(c, 2.4); if (!d) return; act(d.creature, 'pet', 1.6); d.dog.restT = 0; d.dog.pets++; gb.sound.sfx('bark', 0.4, d.creature.pos); gb.ui.toast('Good ' + d.dog.label.toLowerCase() + '!'); gb.emit('petted', c, d); } });

  function makeDog(s) {
    const c = gb.character.make({ name: s.name || 'dog', body: { species: s.species || 'shiba', size: s.size || 1 }, at: s.at || [2, 0, 3], yaw: s.yaw || Math.PI, brain: dogBrain });
    const label = s.name || ((s.species || 'shiba')[0].toUpperCase() + (s.species || 'shiba').slice(1));
    c.dog = { owner: s.owner || 0, label, mode: 'follow', ball: null, trick: null, nextTrick: 0, restT: 0, barkT: rnd(6, 12), near: s.near || 1.8, pets: 0 };
    DOGS.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = DOGS.indexOf(c); if (i >= 0) { if (c.dog.ball) c.dog.ball.carried = false; DOGS.splice(i, 1); } });
  gb.thing('dog', { label: 'Dog', place: (s) => makeDog(s), remove: (c) => gb.character.remove(c) });
  return { DOGS, trick,
    kit: {
      dogs: () => DOGS.slice(),
      dogTrick: (name, c) => { c = c || DOGS[0]; return c ? trick(c, name) : false; },
      dogMode: (c) => { c = c || DOGS[0]; return c ? (c.dog.trick ? c.dog.trick.name : c.dog.mode) : null; }
    } };
});

// ===== content/yard  (src/content/yard.js)
GB.layer = 'content';
/* YARD: the training yard from greybox v22, as a content pack. A game turns it on with "modules": { "yard": true }
   (best with an empty "things" list: the yard fills the whole 80 m room). Everything in it is an ordinary thing, so
   kit.yardThings() gives the list, and an app can copy it into a game file to edit piece by piece.

   What is where (x east, z north, metres; she starts at 0, 0 facing north):
     scale cubes and a vault lane beside the start; stairs up to two decks, and the long way round (north-east)
     jump course of rising blocks (north-west); crouch gate (south); balance beam, curbs, a wall, a row of pillars
     a hill (west); the lake with a beach, an underwater arch, a diving tower and a raft (north-east)
     the swim channel with a wall to dive under (west); towers and a ledge in the sky to fly to
     the climbing gym, a pole and swing bars (south-west); the post course and stepping stones (south)
     the mount course of giant steps and a gallop run (east); a trampoline and the platform only it reaches
     the bowling lane, a domino run, crates, beach balls and a seesaw; an elevator up to a deck and two ziplines */
GB.module('yard', { needs: ['level'], uses: ['blocks', 'props', 'physics'] }, (gb) => {
  const GREY = '#9aa0a7', LIGHT = '#bcc1c7', DARK = '#7b8189', WARM = '#c7ab8a', COOL = '#8fa6ba', CLIMB = '#86a873';
  const WATER_Y = gb.level.WATER_Y, HANG = 2.06;   // from the cable down to her feet when hanging, plus a little
  const LAKE = [22, 14, 38, 38], CHANNEL = [-38, 6, -32, 38];
  const T = [];
  const box = (x, y, z, w, h, d, color, more) => T.push(Object.assign({ type: 'box', at: [x, y, z], size: [w, h, d], color }, more || {}));
  const climb = (x, y, z, w, h, d) => box(x, y, z, w, h, d, CLIMB, { climb: true });
  const ramp = (x, y, z, w, h, run, dir, color) => T.push({ type: 'ramp', at: [x, y, z], size: [w, h, run], dir, color });

  // Scale references beside the start: 1 m and 2 m cubes.
  box(3, 0, -2, 1, 1, 1, LIGHT); box(3.5, 0, -4, 2, 2, 2, LIGHT);
  // Stairs (8 x 0.25 m) up to a 2 m deck, with a ramp down its side; a second deck across a 2 m gap, and a long way round.
  for (let i = 0; i < 8; i++) box(6, 0, 4.2 + i * 0.4, 3, 0.25 * (i + 1), 0.4, LIGHT);
  box(6, 0, 9.2, 5, 2, 4, GREY); ramp(0.5, 0, 9.2, 3, 2, 6, '+x', LIGHT);
  box(6, 0, 14.7, 5, 2, 3, GREY); box(11.5, 0, 12, 3, 1.5, 3, GREY); box(14.5, 0, 9, 3, 1, 3, GREY); box(14.5, 0, 5.5, 3, 0.5, 3, GREY);
  // Jump course: each block 0.5 m higher than the last.
  [[-6, 4, 2, 0.5], [-8.5, 6.5, 2, 1], [-6, 9, 2, 1.5], [-9, 12, 3, 2], [-13.5, 12, 3, 2.5]].forEach(([x, z, s, h]) => box(x, 0, z, s, h, s, WARM));
  // Crouch gate: 1.45 m of headroom under the beam, walls either side.
  box(-2.25, 0, -8, 0.5, 2.65, 2, COOL); box(2.25, 0, -8, 0.5, 2.65, 2, COOL); box(0, 1.45, -8, 4, 1.2, 2, COOL);
  box(-7.25, 0, -8, 9.5, 2.65, 0.5, DARK); box(7.25, 0, -8, 9.5, 2.65, 0.5, DARK);
  // Balance beam, curb-height steps, a wall and a row of pillars.
  box(12, 0, -2, 0.4, 0.3, 8, WARM); box(-4, 0, -3, 3, 0.15, 3, GREY); box(-4, 0, -3, 1.5, 0.3, 1.5, GREY);
  box(18, 0, -6, 0.5, 3, 10, DARK);
  for (let i = 0; i < 6; i++) box(-14 + i * 2, 0, -14, 0.6, 3, 0.6, DARK);
  // A gentle hill: two ramps back to back with a flat top.
  ramp(-17, 0, -2, 5, 1.5, 7, '-x', LIGHT); box(-22.5, 0, -2, 4, 1.5, 5, GREY); ramp(-28, 0, -2, 5, 1.5, 7, '+x', LIGHT);
  // The lake (16 x 24 m, 7 m deep): a beach ramp, an arch to dive under, a diving tower on the west rim.
  T.push({ type: 'pool', area: LAKE, depth: 7 });
  ramp(LAKE[0] + 4, -7, LAKE[1] + 7, 6, 7, 14, '-z', WARM);
  box((LAKE[0] + LAKE[2]) / 2, -3, 31, LAKE[2] - LAKE[0], 4, 0.8, DARK);
  climb(19.5, 0, 26, 2, 5, 2); box(21.5, 4.8, 26, 3, 0.2, 0.8, WARM);
  // The swim channel (4 m deep), with a wall across it to dive under (1.4 m gap at the bottom).
  T.push({ type: 'pool', area: CHANNEL, depth: 4 });
  box((CHANNEL[0] + CHANNEL[2]) / 2, -2.6, 22, CHANNEL[2] - CHANNEL[0], 3.6, 0.6, DARK);
  // Somewhere to fly to: two towers (the shorter one climbable) and a ledge in the sky.
  climb(12, 0, 33, 4, 10, 4); box(-20, 0, 28, 5, 16, 5, GREY); box(-4, 22, 22, 8, 1, 4, LIGHT);
  // Vault lane east of the start: low walls of 0.7, 0.9 and 1.1 m.
  box(6.5, 0, -1.5, 0.4, 0.7, 3, WARM); box(8.5, 0, -1.5, 0.6, 0.9, 3, WARM); box(10.5, 0, -1.5, 0.8, 1.1, 3, WARM);
  // Climbing gym (south-west): green towers of 4, 7 and 11 m, a long wall, ledges 1.2 to 2.4 m to jump up and grab,
  // a pole and two swing bars.
  climb(-34, 0, -34, 4, 4, 4); climb(-27, 0, -34, 4, 7, 4); climb(-20, 0, -34, 4, 11, 4); climb(-27, 0, -26, 12, 4, 0.6);
  [1.2, 1.6, 2.0, 2.4].forEach((h, i) => box(-36 + i * 3, 0, -20.5, 2, h, 2, WARM));
  T.push({ type: 'pole', at: [-16, 0, -36], height: 6 }, { type: 'bar', at: [-24, 2.4, -36], length: 3, alongX: true }, { type: 'bar', at: [-24, 3.4, -32], length: 3, alongX: true });
  // Post course (south): gaps of 1.5 to 3.5 m, each post 0.3 m higher; then stepping stones in the air to a green tower.
  box(-10, 0, -24, 3, 1, 3, LIGHT);
  [[-6.5, 1.3], [-3.5, 1.6], [0, 1.9], [4, 2.2], [8.5, 2.5]].forEach(([x, h]) => box(x, 0, -24, 1, h, 1, WARM));
  box(12.5, 0, -24, 3, 2.8, 3, LIGHT);
  [[12.5, 3.4, -28.5], [9, 4.0, -30], [5.5, 4.6, -31.5], [2, 5.2, -33]].forEach(([x, top, z]) => box(x, top - 0.4, z, 1.5, 0.4, 1.5, WARM));
  climb(-2.5, 0, -34, 4, 5.8, 4);
  // Mount course (east): giant 2 m steps up to 10 m, and a gallop run of 3 m platforms with gaps of 5, 8 and 11 m.
  [2, 4, 6, 8, 10].forEach((h, i) => box(35.5, 0, -36 + i * 6, 5, h, 6, i % 2 ? GREY : LIGHT));
  ramp(26, 0, -35, 6, 3, 8, '+z', LIGHT);
  [[-28.5, 5], [-19, 4], [-7, 4], [8, 4]].forEach(([z, d]) => box(26, 0, z, 6, 3, d, GREY));
  // A trampoline, and a 6 m platform only it reaches.
  T.push({ type: 'trampoline', at: [-25, 0, 6], size: [3, 0.4, 3] });
  box(-20, 0, 6, 3, 6, 3, LIGHT);
  // Bowling lane: gutters, a backstop, the pins and a ball.
  box(15.75, 0, -19.5, 10.5, 0.3, 0.3, DARK); box(15.75, 0, -16.5, 10.5, 0.3, 0.3, DARK); box(21.25, 0, -18, 0.5, 1.2, 3.3, DARK);
  T.push({ type: 'pins', at: [18.8, -18] }, { type: 'prop', kind: 'bowlingball', at: [11.2, 0, -18] });
  // Dominoes, crates, beach balls and a seesaw.
  T.push({ type: 'dominoes', from: [-30, -9], count: 24, curve: 1.2 });
  for (const [k, x, z] of [['crate', -2.5, -1], ['crate', -2.5, 0.5], ['crate', -3.8, 0.5], ['bigcrate', -27, -15], ['bigcrate', -23, -15], ['beachball', 1.5, 3.5], ['beachball', 25, 11.6]]) T.push({ type: 'prop', kind: k, at: [x, 0, z] });
  T.push({ type: 'seesaw', at: [16, 1, 19] });
  // Elevator (3 x 3 m, up 8 m to a deck, waiting 2 s at each end) and a raft drifting across the lake.
  T.push({ type: 'mover', size: [3, 0.3, 3], from: [8, 0, -15], to: [8, 8, -15], period: 14, wait: 2, color: WARM });
  box(8, 7.9, -11.75, 3, 0.4, 3.5, LIGHT);
  T.push({ type: 'mover', size: [3, 0.3, 3], from: [24, WATER_Y - 0.15, 25], to: [36, WATER_Y - 0.15, 25], period: 18, color: WARM });
  // Ziplines: the elevator deck down to the end of the gallop run, and the green tower down into the lake.
  T.push({ type: 'zipline', from: [8, 8.3 + HANG, -11], to: [25.5, 3 + HANG, 7.5] }, { type: 'zipline', from: [13.5, 10 + HANG, 33], to: [31, WATER_Y + HANG + 1.1, 35.5] });

  // Goals (kits/goals): sky rings in route order, each facing the next; swim rings; flags on the high places.
  const sky = [[0, 12, -2], [22, 14, -16], [34, 20, -30], [8, 18, -34], [-20, 22, -27], [-34, 16, -6], [-30, 24, 20], [-10, 30, 32], [16, 26, 26], [30, 10, 22]];
  sky.forEach((q, i) => T.push({ type: 'ring', at: q, r: 3, toward: sky[(i + 1) % sky.length] }));
  for (const [at, r, toward] of [[[-35, -1.0, 12], 1.4, [-35, -1, 22]], [[-35, -3.3, 22], 1.2, [-35, -1, 32]], [[-35, -1.0, 32], 1.4, [-35, -1, 40]], [[34, -0.8, 20], 1.6, [30, -5, 31]], [[30, -5.0, 31], 1.8, [30, -5, 40]]]) T.push({ type: 'ring', at, r, toward });
  for (const at of [[-34, 4, -34.8], [-27, 7, -34.8], [-20, 11, -34.8], [-2.5, 5.8, -35], [19.5, 5, 25.4], [35.5, 10, -10], [26, 3, 9], [12, 10, 33], [-20, 16, 28], [-4, 23, 22], [-20, 6, 6]]) T.push({ type: 'flag', at });

  const placed = [];
  for (const spec of T) { const h = gb.place(spec); if (h) placed.push(spec); }   // not recorded: the pack places them each time
  return { THINGS: T, kit: { yardThings: () => JSON.parse(JSON.stringify(T)) } };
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
  const draft = () => { try { return JSON.parse(localStorage.getItem('greybox-draft') || 'null'); } catch (err) { return null; } };   // kept by the editor
  const game = upgrade(BOOT === 'blank' || BOOT === 'import' ? {} : (BOOT === 'draft' && draft()) || window.GREYBOX_GAME || window.GREYBOX_CONFIG);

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
  // Change a thing: its spec is replaced and it is built again (an editor moving, resizing or turning it).
  function replace(oldSpec, newSpec) {
    const i = PLACED.findIndex((r) => r.spec === oldSpec);
    if (i < 0) return null;
    const r = PLACED.splice(i, 1)[0], def = THINGS[r.spec.type];
    if (def.remove) def.remove(r.handle, r.spec);
    const j = game.things.indexOf(oldSpec);
    const handle = place(newSpec);
    if (j >= 0) game.things[j] = newSpec;   // keeps its place in the game file
    emit('replace', oldSpec, newSpec);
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
  const FROZEN = new Set();  // reasons the world is frozen: controls, camera and drawing go on, nothing else moves (pose mode)
  const LIVE_WHEN_FROZEN = new Set(['input', 'camera', 'render', 'ui']);
  const gb = {
    config: game, game, modules: ON, on, off, emit, phase, thing, place, unplace, replace, placed: () => PLACED.slice(), time: TIME, layer: (n) => DEFS[n] && DEFS[n].layer,
    hold: (why, v) => { if (v === false) HOLDS.delete(why); else HOLDS.add(why); return HOLDS.size > 0; },
    freeze: (why, v) => { if (v === false) FROZEN.delete(why); else FROZEN.add(why); return FROZEN.size > 0; }, get frozen() { return FROZEN.size > 0; },
    settings: SETTINGS, booted: BOOT, engine: ENGINE
  };
  const KIT = {};   // greybox.kit: each module's `kit` export, merged
  const KIT_CLASHES = [];   // kit names two modules both give (a test keeps this empty)
  gb.kit = KIT;   // modules can call the kit too (filled as they start)
  for (const d of GB.defs) {
    if (!ON[d.name]) { gb[d.name] = null; continue; }
    const me = { name: d.name, settings: (schema) => moduleSettings(d.name, schema) };
    let out;
    try { out = d.factory(gb, me) || {}; }
    catch (err) { console.error('greybox: module ' + d.name + ' failed to start', err); throw err; }
    gb[d.name] = out;
    if (out.kit) for (const [k, v] of Object.entries(out.kit)) {
      if (k in KIT) { console.warn('greybox: kit.' + k + ' is given by two modules; ' + d.name + ' wins'); KIT_CLASHES.push(k + ' (' + d.name + ')'); }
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
    const frozen = FROZEN.size > 0;
    if (!frozen) TIME.t += dt;
    TIME.frame++;
    const draw = !TEST.stepping || TEST.render;
    for (const p of PHASES) {
      if (p === 'render' && !draw) continue;
      if (frozen && !LIVE_WHEN_FROZEN.has(p)) continue;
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
  KIT.replace = replace;
  KIT.placed = () => PLACED.map((r) => ({ spec: r.spec, handle: r.handle, saved: game.things.indexOf(r.spec) >= 0 }));
  KIT.thingDef = (type) => THINGS[type] || null;
  KIT.onUpdate = (f) => phase('react', (dt, t) => f(dt, t, KIT));   // a game's own code, every frame, after everything has moved
  KIT.exportGame = exportGame;
  KIT.gameFile = () => 'window.GREYBOX_GAME = ' + JSON.stringify(exportGame(), null, 1) + ';\n';
  KIT.thingTypes = () => Object.keys(THINGS);
  KIT.settings = () => JSON.parse(JSON.stringify(SETTINGS));
  KIT.set = (mod, key, v) => { const s = SETTINGS[mod]; if (!s || !(key in s.schema)) return false; s.values[key] = v; emit('setting', mod, key, v); return true; };
  KIT.modules = ON;
  KIT.config = game;

  window.greybox = { kit: KIT, gb, test, engine: ENGINE, format: FORMAT, booted: BOOT, upgrade, kitClashes: KIT_CLASHES };
})();
