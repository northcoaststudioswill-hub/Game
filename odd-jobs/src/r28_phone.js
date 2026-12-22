// ===== r28_phone.js (round 24/28, phone): phone performance and touch controls =====
// What this file does (all from here, no other file touched):
//  1. Matrix work: three recomputes every object's world matrix every frame, because the scene and the world group are
//     "auto update" and push a forced update down the whole tree. Objects that sat still for a sampling window are flagged;
//     each frame a flagged object compares its position/rotation/scale with a snapshot and only recomposes when one changed.
//     The result is exactly what three would compute (no lag, no stale matrix), only cheaper. Hidden crowds (far pedestrians,
//     far vignette people, inactive rooms) skip their subtree while hidden.
//  2. merge28: a second static merge after perf6's. perf6 only joined meshes that share one material, so a building with its
//     own colour stayed 6-8 draw calls. Here meshes that differ only in colour are joined, the colour moved into a vertex
//     colour (the toon shader multiplies it in the same place, so the look is identical). perf6's own merged chunks are folded
//     in and removed; other originals stay in place but are hidden from the renderer (layers, not .visible); a watcher brings a group back exactly as it was if any member moves, is hidden, removed, recoloured
//     or gets another material (doors, mission props, anything later code touches).
//  3. Phone-only far detail: story NPCs past 160 m (inside the fog, about 4 px tall) and the ink outlines of people and cars past 42 m are skipped on touch
//     devices (an outline there is under half a pixel wide). Nothing near the player changes.
//  4. Touch controls: a floating stick (touch anywhere in the lower-left area and the stick centres under the thumb), a round
//     dead zone and a gentler steering curve, finer camera swipe, bigger hit areas, and phone HUD spacing so no button covers
//     the talk box, the news ticker or the speedometer. Keyboard and Xbox pad paths are not touched.
const M28phone = { err: 0, firstErr: '', stage: 0, frozen: 0, freezeSkips: 0, recompose: 0, unflag: 0, hidSkip: 0, hidRoots: 0,
  merged: 0, mergedOut: 0, srcMeshes: 0, baked: 0, groups: 0, unmerged: 0, mergeMs: 0, scanMs: 0, npcCull: 0, outCull: 0, rooms: 0,
  floatStick: 0, curve: 0, swipe: 0, layout: 0, roomBuildMs: [], unmergeLog: [], touch: typeof IS_TOUCH !== 'undefined' && IS_TOUCH };
const OFF28phone = (typeof window !== 'undefined' && window.__oj28phoneOff) || {}; // test switches only (each feature can be turned off to compare)
function err28phone(where, e) { M28phone.err++; if (!M28phone.firstErr) M28phone.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }

// ---------- 1. cheaper world matrices (exact) ----------
const UMW28phone = THREE.Object3D.prototype.updateMatrixWorld;
// flagged objects get this as their own updateMatrixWorld (everything else keeps three's, untouched)
class Fz28phone { constructor(o) { this.o = o; this.p = o.position; this.q = o.quaternion; this.k = o.scale; this.ch = o.children; this.n = 0; this.set(); }
  set() { const p = this.p, q = this.q, k = this.k; this.px = p.x; this.py = p.y; this.pz = p.z; this.qx = q.x; this.qy = q.y; this.qz = q.z; this.qw = q.w; this.kx = k.x; this.ky = k.y; this.kz = k.z; }
  same() { const p = this.p, q = this.q, k = this.k; return p.x === this.px && p.y === this.py && p.z === this.pz && q.x === this.qx && q.y === this.qy && q.z === this.qz && q.w === this.qw && k.x === this.kx && k.y === this.ky && k.z === this.kz; } }
function fzUMW28phone(force) {
  const F = this._fz28;
  if (!F.same() || this.matrixAutoUpdate !== true) {
    // it moved (or someone took over its matrix): behave exactly like three, and stop checking it if it keeps moving
    M28phone.recompose++; MG28phone.dirty = true;
    if (++F.n > 3 || this.matrixAutoUpdate !== true) { this.updateMatrixWorld = UMW28phone; M28phone.unflag++; } else F.set();
    return UMW28phone.call(this, force);
  }
  // unchanged: this.matrix is still what updateMatrix() would compose, so skip the compose; multiply only when three would
  if (force || this.matrixWorldNeedsUpdate) {
    const pa = this.parent; if (pa === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(pa.matrixWorld, this.matrix);
    this.matrixWorldNeedsUpdate = false; force = true;
  }
  const ch = F.ch;
  for (let i = 0, l = ch.length; i < l; i++) { const c = ch[i]; if (force === true || c.matrixWorldAutoUpdate === true) c.updateMatrixWorld(force); }
}
// hidden crowds (far pedestrians and vignette people, culled NPCs, inactive rooms) skip their subtree while hidden; when shown
// again the whole subtree is recomputed before it is drawn
function hidUMW28phone(force) {
  if (!this.visible) { this.matrixWorldNeedsUpdate = true; M28phone.hidSkip++; return; }
  return UMW28phone.call(this, force);
}
function flag28phone(o) {
  if (o.updateMatrixWorld !== UMW28phone) return false;
  o._fz28 = new Fz28phone(o); o.updateMatrixWorld = fzUMW28phone;
  return true;
}
// objects that move or are moved by game code; their subtrees are never flagged or merged
function dynRoots28phone() {
  const ex = new Set(); const add = o => { if (o) ex.add(o); };
  try {
    PROPS.forEach(p => add(p.mesh)); CARDS.forEach(c => add(c.mesh)); DRONES.forEach(d => add(d.mesh)); GAGS.forEach(g => add(g.mesh));
    for (const id in NPCS) add(NPCS[id].rig && NPCS[id].rig.root); PEDS.forEach(p => add(p.rig && p.rig.root)); TRAFFIC.forEach(c => add(c.mesh)); if (car) add(car.mesh);
    if (HR && HR.cops) HR.cops.forEach(c => add(c.mesh)); VIG.forEach(v => v.rigs.forEach(k => add(k.r && k.r.root)));
    T5.portas.forEach(o => add(o.g)); T5.wrecks.forEach(w => add(w.mesh)); if (P.rig) add(P.rig.root);
    add(FXM.lantern); add(FXM.wheel); if (FXM.wheel && FXM.wheel.parent) add(FXM.wheel.parent);
    if (typeof markerSprite !== 'undefined') add(markerSprite);
    if (typeof ROOM7_ROOT !== 'undefined') add(ROOM7_ROOT); if (typeof MAT7_ROOT !== 'undefined') add(MAT7_ROOT);
    if (typeof BEAMS12 !== 'undefined') BEAMS12.forEach(add);
    add(camera); scene.traverse(o => { if (o.isLight) { add(o); if (o.target) add(o.target); } });
  } catch (e) { err28phone('dynRoots', e); }
  return ex;
}
const MS28phone = { t: 0, a: null, ex: null, still: null };
// sample A: remember where every candidate is; sample B (seconds later): flag what did not move, then merge
function sampleA28phone() {
  const t0 = performance.now();
  const ex = dynRoots28phone(); MS28phone.ex = ex; const list = [];
  (function walk(o, vis, dyn) {
    if (o.isCamera || o.isLight) return; const d = dyn || ex.has(o), v = vis && o.visible;
    if (o.matrixAutoUpdate && (o.isMesh || o.isSprite || o.isScene || o.type === 'Group' || o.type === 'Object3D'))
      { const e = o.matrixWorld.elements; list.push([o, o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z, v && !d, o.material, o.parent, e[0], e[2], e[5], e[8], e[10], e[12], e[13], e[14]]); }
    for (const c of o.children) walk(c, v, d);
  })(scene, true, false);
  MS28phone.a = list; M28phone.scanMs += performance.now() - t0;
}
function sampleB28phone() {
  const t0 = performance.now(); const A = MS28phone.a || []; MS28phone.a = null; const still = [];
  for (const r of A) {
    const o = r[0], p = o.position, q = o.quaternion, k = o.scale;
    if (p.x !== r[1] || p.y !== r[2] || p.z !== r[3] || q.x !== r[4] || q.y !== r[5] || q.z !== r[6] || q.w !== r[7] || k.x !== r[8] || k.y !== r[9] || k.z !== r[10]) continue;
    if (!o.matrixAutoUpdate) continue;
    if (flag28phone(o)) M28phone.frozen++;
    const e = o.matrixWorld.elements; // a still mesh under a turning sign or a bobbing pickup is not still: compare where it is in the world too
    if (r[11] && o.isMesh && o.material === r[12] && o.parent === r[13] && e[0] === r[14] && e[2] === r[15] && e[5] === r[16] && e[8] === r[17] && e[10] === r[18] && e[12] === r[19] && e[13] === r[20] && e[14] === r[21]) still.push(o);
  }
  for (const o of world.children) if (o.isMesh && o.userData.merged6 && o.visible && !o.userData.isOutline) still.push(o);
  M28phone.scanMs += performance.now() - t0;
  // three gives every new mesh, geometry and material a random id; a private generator keeps the game's own random sequence untouched
  const R0 = Math.random; let rs = 0x28a11 >>> 0; Math.random = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { merge28phone(still); } catch (e) { err28phone('merge', e); } finally { Math.random = R0; }
  MS28phone.still = still;
}
// one slice of the merge per frame; when the last group is built, list the tiny leftovers (phones) and start watching
function buildTick28phone() {
  const R0 = Math.random; let rs = (0x28b11 + MG28phone.pi * 7919) >>> 0; Math.random = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let done = true; try { done = mergeStep28phone(); } catch (e) { err28phone('merge step', e); MG28phone.pending = null; } finally { Math.random = R0; }
  if (!done) return false;
  try { if (M28phone.touch) tinyList28phone(MS28phone.still || []); } catch (e) { err28phone('tiny', e); }
  MS28phone.still = null; return true;
}
// hidden crowds skip their subtree while hidden (refreshed every second: new peds, a new chapter's cast)
function hidRoots28phone() {
  let n = 0; const mark = o => { if (!o) return; n++; if (o.updateMatrixWorld !== hidUMW28phone) o.updateMatrixWorld = hidUMW28phone; };
  try {
    PEDS.forEach(p => mark(p.rig && p.rig.root)); VIG.forEach(v => v.rigs.forEach(k => mark(k.r && k.r.root)));
    T5.portas.forEach(o => mark(o.g)); for (const id in NPCS) mark(NPCS[id].rig && NPCS[id].rig.root);
    if (typeof IN7 !== 'undefined') for (const k in IN7.rooms) mark(IN7.rooms[k].g);
  } catch (e) { err28phone('hid', e); }
  M28phone.hidRoots = n;
}

// ---------- 2. merge28: join static meshes that differ only in colour ----------
const MG28phone = { groups: [], idx: 0, dirty: false, pending: null, pi: 0, outSet: null, bakeMats: new Map(), byMat: new Map() };
// hiding for drawing only: the object's layers are cleared, so the camera (and the shadow pass) skip that one object.
// visible is never touched (game code uses visible as "this person is in the scene" and wanders, talks and visits by it).
// reasons: 1 merged copy shown instead, 2 far story NPC, 4 far ink outline, 8 under a pixel on screen
function hide28phone(o, bit, on) {
  const was = o._hb28 | 0, h = on ? (was | bit) : (was & ~bit); if (h === was) return;
  if (!was) o._lm28 = o.layers.mask; o._hb28 = h; o.layers.mask = h ? 0 : o._lm28;
}
function matSig28phone(m, bake) {
  const c = m.color ? m.color.getHexString() : '-', e = m.emissive ? m.emissive.getHexString() + ':' + m.emissiveIntensity : '-';
  return [m.type, bake ? '*' : c, e, m.map ? m.map.uuid : '', m.gradientMap ? m.gradientMap.uuid : '', m.side, m.vertexColors, m.flatShading, m.fog, m.alphaTest, m.depthWrite, m.depthTest, m.polygonOffset, m.blending, m.toneMapped, m.wireframe, m.opacity, JSON.stringify(m.defines || {}),
    Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? 'own:' + m.uuid : 'proto', Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? 'ownk:' + m.uuid : 'protok'].join('|');
}
function bakeable28phone(m) {
  if (!(m.isMeshToonMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial)) return false;
  if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey')) return false;
  if (m.emissive && (m.emissive.r || m.emissive.g || m.emissive.b)) return false;
  return !mutMats28phone().has(m);
}
// shared materials that game code changes at run time (night lamps, windows, headlights, glow): never baked
let MUT28phone = null;
function mutMats28phone() {
  if (MUT28phone) return MUT28phone; const s = new Set();
  try { s.add(LAMP_MAT); s.add(WIN_MAT); s.add(HEAD_MAT); } catch (e) { }
  try { s.add(WIN_DARK12); } catch (e) { } try { s.add(GLOW9); } catch (e) { }
  return (MUT28phone = s);
}
function merge28phone(cands) {
  const t0 = performance.now();
  const outSet = new Set(OUTLINES); const groups = new Map(), v = new THREE.Vector3();
  const isOutMat = m => m === OUTLINE_MAT || m === OUTLINE_MAT_SM;
  for (const o of cands) {
    const d6 = !!o.userData.merged6 && o.parent === world && !o.userData.isOutline; // perf6's own chunks: nothing else refers to them, so they are joined for good
    const nmc = !!o.userData.noMerge && o.parent === world; // pre-merged decor chunks (town20, art19, map26): joined across colours, kept for the watcher
    if (o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.geometry || (o.userData.noMerge && !nmc) || (o.userData.merged6 && !d6) || o.userData.merged28 || o.userData.isOutline || o._nm28) continue;
    const m = o.material; if (!m || m.transparent || m.visible === false || isOutMat(m) || m.isShaderMaterial) continue;
    if (!(m.isMeshToonMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) continue;
    if (o.frustumCulled === false || o.renderOrder !== 0 || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.morphTargetInfluences) continue;
    const g = o.geometry, pa = g.attributes.position; if (!pa || !g.attributes.normal || g.morphAttributes && Object.keys(g.morphAttributes).length) continue;
    // a merged original is hidden from the camera through its layers, which hides only itself (its children keep drawing,
    // or are merged in their own groups); its own ink outline children are merged alongside and hidden the same way
    if (d6 && o.children.length) continue;
    if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (!(r < (nmc ? 70 : 40)) && !d6) continue;
    const wc = v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld), cx = Math.floor(wc.x / 70), cz = Math.floor(wc.z / 70);
    const bake = bakeable28phone(m) && (!g.attributes.color || g.attributes.color.itemSize === 3);
    const key = (d6 ? 'D' : 'K') + matSig28phone(m, bake) + '#' + cx + '|' + cz + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + (bake ? 'b' : m.uuid);
    if (!groups.has(key)) groups.set(key, { bake, d6, mat: m, cast: o.castShadow, recv: o.receiveShadow, list: [] }); groups.get(key).list.push(o);
  }
  // building is spread over the next frames (a budget of vertices per frame) so the switch never stalls a frame
  const P = []; for (const [key, G] of groups) if (G.list.length >= 2) { G.key = key; G.chk = G.list.map(o => { const e = o.matrixWorld.elements; return [o.parent, o.material, o.geometry, e[0], e[2], e[5], e[10], e[12], e[13], e[14]]; }); P.push(G); }
  MG28phone.pending = P; MG28phone.pi = 0; MG28phone.outSet = outSet; M28phone.groups = groups.size; M28phone.mergeMs = +(performance.now() - t0).toFixed(1);
}
// still exactly as sampled? (anything that moved, changed or left in the meantime keeps its group unmerged)
function same28phone(o, c) { const e = o.matrixWorld.elements; if (o.parent !== c[0] || o.material !== c[1] || o.geometry !== c[2] || !o.visible || e[0] !== c[3] || e[2] !== c[4] || e[5] !== c[5] || e[10] !== c[6] || e[12] !== c[7] || e[13] !== c[8] || e[14] !== c[9]) return false;
  for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true; }
function mergeStep28phone() {
  const P = MG28phone.pending; if (!P) return true; const t0 = performance.now(); let verts = 0; const outSet = MG28phone.outSet;
  while (MG28phone.pi < P.length && verts < 12000 && performance.now() - t0 < 4) {
    const G = P[MG28phone.pi++], key = G.key; let ok = true; for (let i = 0; i < G.list.length; i++) if (!same28phone(G.list[i], G.chk[i])) { ok = false; break; }
    if (!ok) { M28phone.skippedGroups = (M28phone.skippedGroups || 0) + 1; continue; }
    for (const o of G.list) { const g = o.geometry; verts += g.index ? g.index.count : g.attributes.position.count; }
    // material: identity groups keep theirs; colour groups use a white clone with vertex colours
    let mat = G.mat;
    if (G.bake) {
      const sk = key.split('#')[0]; mat = MG28phone.bakeMats.get(sk);
      if (!mat) { mat = G.mat.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true; mat.needsUpdate = true; mat.userData = Object.assign({}, mat.userData, { bake28: true }); MG28phone.bakeMats.set(sk, mat); }
    }
    const geo = buildMerged28phone(G.list, G.bake, !!mat.map, G.mat.vertexColors);
    if (!geo) continue;
    const mm = new THREE.Mesh(geo, mat); mm.castShadow = G.cast; mm.receiveShadow = G.recv; mm.matrixAutoUpdate = false; mm.userData.merged28 = true; mm.userData.noMerge = true; world.add(mm);
    if (G.d6) { for (const o of G.list) { world.remove(o); o.geometry.dispose(); } M28phone.merged6Joined = (M28phone.merged6Joined || 0) + G.list.length; M28phone.merged++; M28phone.srcMeshes += G.list.length; continue; }
    // ink outlines of the members, merged per outline material
    const outs = new Map(); for (const o of G.list) for (const c of o.children) { if (!(c.isMesh && c.userData.isOutline)) continue; if (!outs.has(c.material)) outs.set(c.material, []); outs.get(c.material).push(c); }
    const oms = [];
    for (const [om, list] of outs) { const og = buildMerged28phone(list, false, false, false); if (!og) continue; const ox = new THREE.Mesh(og, om); ox.castShadow = false; ox.receiveShadow = false; ox.matrixAutoUpdate = false; ox.userData.isOutline = true; ox.userData.merged28 = true; ox.userData.noMerge = true; ox.visible = list[0].visible; world.add(ox); if (outSet.has(list[0])) OUTLINES.push(ox); oms.push(ox); M28phone.mergedOut++; }
    const rec = { mesh: mm, outs: oms, list: G.list, snap: [], mats: [], bake: G.bake, live: true };
    for (const o of G.list) {
      o._mg28 = true; hide28phone(o, 1, true); for (const c of o.children) if (c.isMesh && c.userData.isOutline) hide28phone(c, 1, true);
      const e = o.matrixWorld.elements;
      rec.snap.push([o.material, o.geometry, o.parent, e[0], e[1], e[2], e[5], e[10], e[12], e[13], e[14]]);
    }
    if (G.bake) { const seen = new Set(); for (const o of G.list) if (!seen.has(o.material)) { seen.add(o.material); const c = o.material.color; rec.mats.push([o.material, c.r, c.g, c.b, o.material.map, o.material.emissive ? o.material.emissive.getHex() : 0]); } M28phone.baked += G.list.length; }
    MG28phone.groups.push(rec); M28phone.merged++; M28phone.srcMeshes += G.list.length;
  }
  if (MG28phone.pi < P.length) return false;
  MG28phone.pending = null; MG28phone.outSet = null;
  // the hidden originals keep their arrays (for the watcher) but give back GPU memory when nothing else draws their geometry
  try {
    const users = new Map(); scene.traverse(o => { if (o.isMesh && o.geometry) users.set(o.geometry, (users.get(o.geometry) || 0) + (o._mg28 ? 0 : 1)); });
    const done = new Set(); for (const rec of MG28phone.groups) for (const o of rec.list) { const g = o.geometry; if (!done.has(g) && users.get(g) === 0) { done.add(g); g.dispose(); M28phone.gpuFreed = (M28phone.gpuFreed || 0) + 1; } }
  } catch (e) { err28phone('free', e); }
  return true;
}
const MB28phone = { m: new THREE.Matrix4(), n: new THREE.Matrix3(), inv: new THREE.Matrix4() };
function buildMerged28phone(list, bake, wantUvMap, srcVC) {
  // writes each member's triangles straight into one world-space buffer (no clones: cloning and three's applyMatrix4 were
  // most of the merge time); normals go through the normal matrix, mirrored members get their winding flipped
  let n = 0; const mtx = MB28phone.m, nm = MB28phone.n; MB28phone.inv.copy(world.matrixWorld).invert();
  for (const o of list) { const g = o.geometry; n += g.index ? g.index.count : g.attributes.position.count; }
  if (!n) return null;
  const wantUv = wantUvMap && list.every(o => o.geometry.attributes.uv), wantCol = bake || (srcVC && list.every(o => o.geometry.attributes.color && o.geometry.attributes.color.itemSize === 3));
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uvs = wantUv ? new Float32Array(n * 2) : null, cols = wantCol ? new Float32Array(n * 3) : null;
  let off = 0; const ORD = [0, 2, 1];
  for (const o of list) {
    const g = o.geometry, m = o.material; mtx.multiplyMatrices(MB28phone.inv, o.matrixWorld); nm.getNormalMatrix(mtx); const flip = mtx.determinant() < 0;
    const e = mtx.elements, f = nm.elements, PA = g.attributes.position, NA = g.attributes.normal, UA = wantUv ? g.attributes.uv : null, CA = g.attributes.color;
    const ca = CA && (!bake || m.vertexColors) && CA.itemSize === 3 ? CA : null; const idx = g.index, c = idx ? idx.count : PA.count;
    const mr = bake ? m.color.r : 1, mg = bake ? m.color.g : 1, mb = bake ? m.color.b : 1;
    for (let t = 0; t < c; t += 3) for (let k = 0; k < 3; k++) {
      const vi = t + (flip ? ORD[k] : k), si = idx ? idx.getX(vi) : vi, d = (off + t + k) * 3;
      const x = PA.getX(si), y = PA.getY(si), z = PA.getZ(si);
      pos[d] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[d + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[d + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (NA) { const a = NA.getX(si), b = NA.getY(si), cc = NA.getZ(si); let nx = f[0] * a + f[3] * b + f[6] * cc, ny = f[1] * a + f[4] * b + f[7] * cc, nz = f[2] * a + f[5] * b + f[8] * cc; const l = Math.hypot(nx, ny, nz) || 1; nor[d] = nx / l; nor[d + 1] = ny / l; nor[d + 2] = nz / l; }
      if (UA) { const ud = (off + t + k) * 2; uvs[ud] = UA.getX(si); uvs[ud + 1] = UA.getY(si); }
      if (cols) { if (ca) { cols[d] = ca.getX(si) * mr; cols[d + 1] = ca.getY(si) * mg; cols[d + 2] = ca.getZ(si) * mb; } else { cols[d] = mr; cols[d + 1] = mg; cols[d + 2] = mb; } }
    }
    off += c;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uvs) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); if (cols) geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  // bounds by hand (same result as three's computeBoundingBox/Sphere: box centre, farthest vertex), much quicker here
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; let r2 = 0;
  for (let i = 0; i < pos.length; i += 3) { const dx = pos[i] - cx, dy = pos[i + 1] - cy, dz = pos[i + 2] - cz, q = dx * dx + dy * dy + dz * dz; if (q > r2) r2 = q; }
  geo.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.sqrt(r2));
  return geo;
}
function attachedShown28phone(p) { for (let a = p; a; a = a.parent) { if (a === scene) return true; if (!a.visible) return false; } return false; }
function unmerge28phone(rec, why) {
  if (!rec.live) return; rec.live = false; M28phone.unmerged++; M28phone.lastUnmerge = why;
  if (M28phone.unmergeLog.length < 12) { const o = rec.list[0], e = o.matrixWorld.elements; M28phone.unmergeLog.push(why + ' ' + rec.list.length + ' @' + e[12].toFixed(1) + ',' + e[14].toFixed(1) + ' ' + (o.material && o.material.type)); }
  for (const o of rec.list) { o._mg28 = false; o._nm28 = true; hide28phone(o, 1, false); for (const c of o.children) hide28phone(c, 1, false); }
  for (const x of [rec.mesh, ...rec.outs]) { if (x.parent) x.parent.remove(x); const i = OUTLINES.indexOf(x); if (i >= 0) OUTLINES.splice(i, 1); x.geometry.dispose(); }
}
// a few groups per frame: any change to a member gives the group back exactly as it was
function watch28phone() {
  const G = MG28phone.groups; if (!G.length) return;
  const n = Math.max(4, Math.ceil(G.length / 12));
  for (let k = 0; k < n; k++) {
    if (MG28phone.idx >= G.length) MG28phone.idx = 0; const rec = G[MG28phone.idx++]; if (!rec.live) continue;
    let why = null;
    for (let i = 0; i < rec.list.length && !why; i++) {
      const o = rec.list[i], s = rec.snap[i], e = o.matrixWorld.elements;
      if (!o.visible) why = 'hidden'; else if (o.material !== s[0]) why = 'material'; else if (o.geometry !== s[1]) why = 'geometry'; else if (o.parent !== s[2]) why = 'parent';
      else if (e[12] !== s[8] || e[13] !== s[9] || e[14] !== s[10] || e[0] !== s[3] || e[1] !== s[4] || e[2] !== s[5] || e[5] !== s[6] || e[10] !== s[7]) why = 'moved';
      else if (!attachedShown28phone(o.parent)) why = 'parentHidden';
    }
    if (!why) for (const m of rec.mats) { const c = m[0].color; if (c.r !== m[1] || c.g !== m[2] || c.b !== m[3] || m[0].map !== m[4] || (m[0].emissive ? m[0].emissive.getHex() : 0) !== m[5] || m[0].transparent) { why = 'recolour'; break; } }
    if (why) unmerge28phone(rec, why);
  }
  if (MG28phone.idx >= G.length && G.some(r => !r.live)) { MG28phone.groups = G.filter(r => r.live); MG28phone.idx = 0; }
}

// every frame, right after three updated the world matrices and before anything is drawn (scene.onBeforeRender): any member
// that was hidden, moved, re-parented or given another material or geometry gives its group back that same frame, so it never
// shows a frame in the old state (matrices are compared only when something flagged moved; recolours and hidden parents are
// caught by the round-robin watcher above within a few frames)
function moveCheck28phone() {
  if (M28phone.stage !== 2) return; const mv = MG28phone.dirty; MG28phone.dirty = false; if (mv) M28phone.moveChecks = (M28phone.moveChecks || 0) + 1;
  const G = MG28phone.groups;
  for (let g = 0; g < G.length; g++) { const rec = G[g]; if (!rec.live) continue; let why = null; const L = rec.list, S = rec.snap;
    for (let i = 0; i < L.length; i++) { const o = L[i], s = S[i];
      if (!o.visible) why = 'hidden'; else if (o.parent !== s[2]) why = 'parent'; else if (o.material !== s[0]) why = 'material'; else if (o.geometry !== s[1]) why = 'geometry';
      else if (mv) { const e = o.matrixWorld.elements; if (e[12] !== s[8] || e[13] !== s[9] || e[14] !== s[10] || e[0] !== s[3] || e[1] !== s[4] || e[2] !== s[5] || e[5] !== s[6] || e[10] !== s[7]) why = 'moved'; }
      if (why) break; }
    if (why) unmerge28phone(rec, why); }
}
try { const _sb = scene.onBeforeRender; scene.onBeforeRender = function () { try { moveCheck28phone(); } catch (e) { err28phone('moveCheck', e); } return _sb.apply(this, arguments); }; } catch (e) { err28phone('scene hook', e); }

// ---------- 3. phone-only far detail ----------
const FAR28phone = { t: 0, lx: 0, lz: 0, npcFar: 160, outFar: 42, px: 0.6, minD: 30, npc: new Map(), outs: new Map(), tiny: [], parts: new Map() };
// screen size rule: a part is skipped only when it is over 30 m away and its on-screen radius is under 0.6 px (well under
// one pixel across, about 1.5 device pixels at the phone's 1.25 pixel cap); it comes back before it is 1.2 px across
function focal28phone() { const h = window.innerHeight || 390; return h / (2 * Math.tan((camera.fov || 62) * Math.PI / 360)); }
function tinyList28phone(still) { // small static meshes that stayed separate after the merges (signs, lamps, knobs, odd singles)
  const v = new THREE.Vector3(), L = [];
  for (const o of still) {
    // instanced meshes are left alone: their geometry's sphere is one instance, not the whole spread
    if (o.isInstancedMesh || o.isSkinnedMesh || o._mg28 || o.userData.merged6 || o.userData.merged28 || o.parent === null) continue; let ok = true; for (const c of o.children) if (!(c.isMesh && c.userData.isOutline)) ok = false; if (!ok) continue;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (!(r < 4)) continue;
    v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); L.push({ o, x: v.x, y: v.y, z: v.z, r, off: false });
  }
  FAR28phone.tiny = L; M28phone.tinyList = L.length;
}
function farTick28phone(dt) {
  // every 0.25 s, or at once when the camera jumped (teleport, room exit, respawn) so nothing near the new spot waits hidden
  const cx = camera.position.x, cz = camera.position.z, jump = Math.abs(cx - FAR28phone.lx) + Math.abs(cz - FAR28phone.lz) > 6;
  FAR28phone.t -= dt; if (FAR28phone.t > 0 && !jump) return; FAR28phone.t = 0.25; FAR28phone.lx = cx; FAR28phone.lz = cz;
  const inRoom = typeof IN7 !== 'undefined' && !!IN7.room;
  let nc = 0, oc = 0;
  // distances use world positions (a rig's root can sit inside a moved group)
  // story NPCs: far ones are a few pixels tall (main.js already stops animating them past 110 m on phones)
  for (const id in NPCS) { const n = NPCS[id], r = n.rig && n.rig.root; if (!r) continue;
    let L = FAR28phone.npc.get(r); const cnt = r.children.length;
    if (!L || L.n !== cnt) { if (L) for (const o of L) hide28phone(o, 2, false); L = []; L.n = cnt; L.far = false; r.traverse(o => { if (o.isMesh || o.isSprite) L.push(o); }); if (n.label && L.indexOf(n.label) < 0) L.push(n.label); FAR28phone.npc.set(r, L); }
    const we = r.matrixWorld.elements, d = Math.hypot(we[12] - cx, we[14] - cz), far = !inRoom && d > FAR28phone.npcFar + (L.far ? -6 : 6); // hysteresis
    if (L.far !== far) { L.far = far; for (const o of L) hide28phone(o, 2, far); } if (far) nc++; }
  // ink outlines of people and cars: under half a pixel wide past ~40 m on a phone screen
  const roots = []; for (const id in NPCS) if (NPCS[id].rig) roots.push(NPCS[id].rig.root);
  PEDS.forEach(p => p.rig && roots.push(p.rig.root)); VIG.forEach(v => v.rigs.forEach(k => k.r && roots.push(k.r.root)));
  TRAFFIC.forEach(c => roots.push(c.mesh)); if (HR && HR.cops) HR.cops.forEach(c => roots.push(c.mesh));
  for (const r of roots) {
    if (!r) continue; let L = FAR28phone.outs.get(r);
    if (!L || L.n !== r.children.length) { if (L) for (const o of L) hide28phone(o, 4, false); L = []; L.n = r.children.length; r.traverse(o => { if (o.isMesh && o.userData.isOutline) L.push(o); }); FAR28phone.outs.set(r, L); }
    const we = r.matrixWorld.elements, d = Math.hypot(we[12] - cx, we[14] - cz), far = d > FAR28phone.outFar + (L.far ? -4 : 4);
    if (L.far !== far) { L.far = far; for (const o of L) hide28phone(o, 4, far); } if (far) oc += L.length;
  }
  if (FAR28phone.outs.size > 400) { for (const [, L] of FAR28phone.outs) for (const o of L) hide28phone(o, 4, false); FAR28phone.outs.clear(); }
  // tiny static leftovers and tiny parts of people (eyes, buttons, laces, badges) past the screen size rule
  const f = focal28phone() / FAR28phone.px, cy = camera.position.y; let tc = 0;
  for (const T of FAR28phone.tiny) { const d = Math.hypot(T.x - cx, T.y - cy, T.z - cz), lim = Math.max(FAR28phone.minD, T.r * f) * (T.off ? 0.92 : 1.08), off = !inRoom && d > lim;
    if (off !== T.off) { T.off = off; hide28phone(T.o, 8, off); } if (off) tc++; }
  for (const r of roots) {
    if (!r || !r.visible) continue; let L = FAR28phone.parts.get(r);
    if (!L || L.n !== r.children.length) { if (L) for (const p of L) hide28phone(p.o, 8, false); L = []; L.n = r.children.length; r.updateMatrixWorld(true);
      r.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.isOutline || o === r || !o.geometry) return;
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const pr = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (pr < 0.12) L.push({ o, r: pr, off: false }); });
      FAR28phone.parts.set(r, L); }
    const we = r.matrixWorld.elements, d = Math.hypot(we[12] - cx, we[14] - cz) - 2.5; // world position (some rigs sit under a moved group); 2.5 m for the body's reach
    for (const p of L) { const off = !inRoom && d > Math.max(FAR28phone.minD, p.r * f) * (p.off ? 0.92 : 1.08); if (off !== p.off) { p.off = off; hide28phone(p.o, 8, off); } if (off) tc++; }
  }
  if (FAR28phone.parts.size > 400) { for (const [, L] of FAR28phone.parts) for (const p of L) hide28phone(p.o, 8, false); FAR28phone.parts.clear(); }
  M28phone.npcCull = nc; M28phone.outCull = oc; M28phone.tinyCull = tc;
}
// rooms: only the room you are in is drawn (the others sit 1500 m away, off the map)
function roomsTick28phone() {
  if (typeof IN7 === 'undefined') return; let n = 0;
  for (const k in IN7.rooms) { const R = IN7.rooms[k]; if (!R || !R.g) continue; n++; const on = IN7.room === R; if (R.g.visible !== on) R.g.visible = on; }
  M28phone.rooms = n;
}
try {
  if (typeof buildRoom7 === 'function') { const _br = buildRoom7; buildRoom7 = function (key) { const had = typeof IN7 !== 'undefined' && IN7.rooms[key]; const t0 = performance.now(); const R = _br.apply(this, arguments); if (!had) { M28phone.roomBuildMs.push([key, +(performance.now() - t0).toFixed(1)]); try { if (R && R.g) R.g.visible = true; } catch (e) { } } return R; }; }
} catch (e) { err28phone('room', e); }

// ---------- the per-frame hook (runs in every mode, right before the frame is drawn) ----------
const TICK28phone = { last: 0, hid: 0 };
function tick28phone() {
  const now = performance.now(), dt = TICK28phone.last ? Math.min(0.25, (now - TICK28phone.last) / 1000) : 0.016; TICK28phone.last = now;
  if (typeof mode === 'undefined' || mode === 'title') return;
  try {
    // staging: wait for perf6's merge, then sample twice 2 s apart, then flag and merge
    if (M28phone.stage === 0 && PERF6.done && !OFF28phone.merge) { MS28phone.t += dt; if (MS28phone.t > 0.8) { sampleA28phone(); M28phone.stage = 1; MS28phone.t = 0; } }
    else if (M28phone.stage === 1) { MS28phone.t += dt; if (MS28phone.t > 2.0) { sampleB28phone(); M28phone.stage = 1.5; } }
    else if (M28phone.stage === 1.5) { if (buildTick28phone()) M28phone.stage = 2; }
    if (M28phone.stage === 2) { moveCheck28phone(); watch28phone(); }
    TICK28phone.hid -= dt; if (TICK28phone.hid <= 0 && !OFF28phone.hid) { TICK28phone.hid = 1; hidRoots28phone(); }
    if (!OFF28phone.rooms) roomsTick28phone();
    if (M28phone.touch && !OFF28phone.far) farTick28phone(dt);
  } catch (e) { err28phone('tick', e); }
}
try { const _rr28 = renderer.render; renderer.render = function (s, c) { tick28phone(); return _rr28.call(this, s, c); }; } catch (e) { err28phone('render hook', e); }

// ---------- 4. touch controls ----------
const TC28phone = { dz: 0.1, sat: 0.9, steerExp: 1.45, swipeK: 0.0068, swipeFast: 0.0095, fid: null, fx: 0, fy: 0, home: true, zone: null, cid: null, ccx: 0 };
try {
  (function touchCss28phone() {
    const st = document.createElement('style');
    st.textContent =
      // bigger hit areas without changing the look (the ring around each button counts as the button)
      '#touch .tb::after{content:"";position:absolute;inset:-5px;border-radius:50%}' +
      '#bHand{width:64px;height:64px}#bWpn{width:62px;height:62px}#bMenu,#bCam{width:50px;height:50px}' +
      '#zone28phone{position:absolute;left:0;bottom:0;width:46vw;height:62vh;pointer-events:auto;background:transparent}' +
      'body.pad22 #zone28phone{display:none}#stick.float28phone{transition:none}#stick.home28phone{transition:left .12s,bottom .12s}' +
      // portrait: the talk box and the news ticker sit above the button cluster (it reaches 240 px up)
      'body.phone #talk{bottom:calc(250px + env(safe-area-inset-bottom))}body.phone #news{bottom:calc(248px + env(safe-area-inset-bottom))}' +
      // landscape: talk box between the stick and the buttons; speedometer clear of the ACT button
      '@media (orientation:landscape){body.phone #talk{bottom:calc(8px + env(safe-area-inset-bottom));width:min(520px,calc(100vw - 404px))}' +
      'body.phone #news{bottom:0}body.phone #speed{bottom:calc(218px + env(safe-area-inset-bottom))}}';
    document.head.appendChild(st); M28phone.layout = 1;
  })();
} catch (e) { err28phone('css', e); }
// floating stick: a touch anywhere in the lower-left area puts the stick under the thumb
function stickSet28phone(x, y) { const kn = $('knob'); if (kn) { kn.style.left = (45 + x * 45) + 'px'; kn.style.top = (45 + y * 45) + 'px'; } }
function zoneStart28phone(e) {
  try {
    if (typeof mode !== 'undefined' && mode !== 'play') return; e.preventDefault(); try { audioInit(); } catch (er) { }
    if (TC28phone.fid !== null || touch.stickId !== null) return;
    const t = e.changedTouches[0], st = $('stick'); TC28phone.fid = t.identifier; TC28phone.fx = t.clientX; TC28phone.fy = t.clientY; M28phone.floatStick++;
    if (st) { const H = window.innerHeight || 800; st.classList.remove('home28phone'); st.classList.add('float28phone'); st.style.left = Math.max(4, t.clientX - 75) + 'px'; st.style.bottom = Math.max(4, H - t.clientY - 75) + 'px'; }
    touch.sx = touch.sy = 0; stickSet28phone(0, 0);
  } catch (er) { err28phone('zoneStart', er); }
}
function zoneMove28phone(e) {
  try {
    if (TC28phone.fid === null) return; e.preventDefault();
    for (const t of e.changedTouches) if (t.identifier === TC28phone.fid) { let x = (t.clientX - TC28phone.fx) / 75, y = (t.clientY - TC28phone.fy) / 75; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } touch.sx = x; touch.sy = y; stickSet28phone(x, y); }
  } catch (er) { err28phone('zoneMove', er); }
}
function zoneEnd28phone(e) {
  try {
    for (const t of e.changedTouches) if (t.identifier === TC28phone.fid) { TC28phone.fid = null; touch.sx = touch.sy = 0; stickSet28phone(0, 0); const st = $('stick'); if (st) { st.classList.remove('float28phone'); st.classList.add('home28phone'); st.style.left = ''; st.style.bottom = ''; } }
  } catch (er) { err28phone('zoneEnd', er); }
}
try {
  const tz = $('touch'), z = document.createElement('div'); z.id = 'zone28phone'; TC28phone.zone = z;
  if (tz) { if (tz.insertBefore && tz.firstChild) tz.insertBefore(z, tz.firstChild); else tz.appendChild(z); }
  z.addEventListener('touchstart', zoneStart28phone, { passive: false }); z.addEventListener('touchmove', zoneMove28phone, { passive: false });
  z.addEventListener('touchend', zoneEnd28phone); z.addEventListener('touchcancel', zoneEnd28phone);
} catch (e) { err28phone('zone', e); }
// the zone only takes touches in play, so taps still reach the talk box, menus and the news ticker
function zoneTick28phone() {
  const z = TC28phone.zone; if (!z) return; const talk = $('talk');
  const on = typeof mode !== 'undefined' && mode === 'play' && !(talk && !talk.classList.contains('hide'));
  const want = on ? '' : 'none'; if (z.style.display !== want) z.style.display = want;
  if (!on && TC28phone.fid !== null) zoneEnd28phone({ changedTouches: [{ identifier: TC28phone.fid }] });
}
// stick response: round dead zone, saturate a little before the rim, gentler steering near the centre
try {
const _ri28phone = readInput;
readInput = function () {
  const r = _ri28phone.apply(this, arguments);
  try {
    zoneTick28phone();
    const padOn = typeof PAD22 !== 'undefined' && PAD22.on;
    const active = touch.stickId !== null || TC28phone.fid !== null;
    if (active && !padOn) {
      const x = touch.sx, y = touch.sy, l = Math.hypot(x, y);
      let mx = 0, mz = 0, steer = 0;
      if (l > TC28phone.dz) { const m = Math.min(1, (l - TC28phone.dz) / (TC28phone.sat - TC28phone.dz)); mx = x / l * m; mz = y / l * m;
        const ax = Math.min(1, Math.max(0, (Math.abs(x) - TC28phone.dz * 0.6) / (TC28phone.sat - TC28phone.dz * 0.6))); steer = Math.sign(x) * Math.pow(ax, TC28phone.steerExp); }
      // keyboard keys still win if held (the original order: keys, then touch over them)
      inp.mx = mx; inp.mz = mz; inp.steer = clamp(steer, -1, 1); M28phone.curve++;
    }
  } catch (e) { err28phone('readInput', e); }
  return r;
};
} catch (e) { err28phone('readInput hook', e); }
// camera swipe: a touch finer than before for slow drags, quicker for flicks; the original handler adds 0.008 per pixel,
// this one adds the difference on the same touch, so direction (and the Inverted setting) are unchanged
try {
  canvas.addEventListener('touchstart', e => { try { if (TC28phone.cid === null) { const t = e.changedTouches[0]; TC28phone.cid = t.identifier; TC28phone.ccx = t.clientX; } } catch (er) { err28phone('swipe', er); } }, { passive: true });
  canvas.addEventListener('touchmove', e => { try { for (const t of e.changedTouches) if (t.identifier === TC28phone.cid) { const dx = t.clientX - TC28phone.ccx; TC28phone.ccx = t.clientX; const k = Math.abs(dx) > 28 ? TC28phone.swipeFast : TC28phone.swipeK; inp.camDrag += lookSign25() * dx * (k - 0.008); M28phone.swipe++; } } catch (er) { err28phone('swipe', er); } }, { passive: true });
  const ce = e => { try { for (const t of e.changedTouches) if (t.identifier === TC28phone.cid) TC28phone.cid = null; } catch (er) { } };
  canvas.addEventListener('touchend', ce, { passive: true }); canvas.addEventListener('touchcancel', ce, { passive: true });
} catch (e) { err28phone('swipe', e); }

try { window.__oj28phone = { touchState: () => touch, inp: () => inp, readInput: () => readInput(), hide28phone, focal28phone, M28phone, MG28phone, FAR28phone, TC28phone, MS28phone, tick28phone, fzUMW28phone, hidUMW28phone, merge28phone, watch28phone, unmerge28phone, farTick28phone, zoneStart28phone, zoneMove28phone, zoneEnd28phone, hidRoots28phone, dynRoots28phone, UMW28phone }; } catch (e) { err28phone('export', e); }
