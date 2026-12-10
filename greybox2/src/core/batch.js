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
  const QUALITY = {   // the event 'quality' (tier) lets kits cut back too (kits/haze, kits/glaze)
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
    // sharpness follows the tier: a phone screen at 3x drawn at 2x (high), 1.6x (medium), 1.25x (low) fills far fewer pixels
    const dpr = window.devicePixelRatio || 1, pr = Math.min(dpr, { high: 2, medium: 1.6, low: 1.25 }[tier]);
    if (Math.abs(renderer.getPixelRatio() - pr) > 0.01) { renderer.setPixelRatio(pr); gb.emit('resize', innerWidth, innerHeight); }
    gb.emit('quality', tier);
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
