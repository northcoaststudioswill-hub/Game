// Fewer draw calls on a phone, with the picture unchanged. The game is built out of thousands of small meshes (every bolt
// and pocket its own draw), and on a phone the draw calls cost more than the triangles do: the Floor of Meridian asked for
// about two thousand a frame. This merges what stands still and what moves as one, just before each frame is drawn:
//   - scenery: meshes that share a look (the same material, or an identical copy of it) and stand near each other;
//   - people: a figure's fifty-odd parts become one skinned mesh hung on the same joints, one draw per material.
// Nothing else in the game has to know. The original meshes stay in the scene, only hidden from the camera (on a layer of
// their own), and are checked every frame: the moment something moves one, hides it, swaps its material or edits its
// shape, that mesh leaves the merge and is drawn by itself again, in the same frame. So doors, crates, blinking lights and
// anything a level animates keep working without being listed here.
// Phones only (it's harmless on a desktop, just not needed): ?batch turns it on anywhere, ?nobatch turns it off.
import * as THREE from 'three';

const AWAY = 1 << 30, CELL = 40, BIG = 30, NOOP = () => { };
const now = () => performance.now();

export function start(ctx) {
  const { scene, renderer, level, FACES, COARSE, G } = ctx, QS = new URLSearchParams(location.search);
  if (QS.has('nobatch') || !(COARSE || QS.has('batch'))) return;
  const stats = window.QB_BATCH = { statics: 0, staticDraws: 0, figures: 0, released: 0, buildMs: 0, worstMs: 0, checkMs: 0 };

  // ---- what can be merged at all
  const baseCompile = THREE.Material.prototype.onBeforeCompile, baseRender = THREE.Object3D.prototype.onBeforeRender;
  const matOk = m => m && !m.transparent && m.depthTest && m.depthWrite && !m.wireframe && !m.alphaMap && !m.displacementMap && !m.lightMap && !m.aoMap && !m.clippingPlanes &&
    (m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && (m.onBeforeCompile === baseCompile || (m.userData && m.userData.rim));
  const piecesOf = o => { // [first index, count, material] for each part of the mesh that's drawn on its own today
    const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count, M = o.material;
    if (!Array.isArray(M)) return [[0, n, M, -1]];
    return g.groups.filter(q => M[q.materialIndex]).map(q => [q.start, Math.min(q.count, n - q.start), M[q.materialIndex], q.materialIndex]); };
  const dyn = new WeakSet(); // meshes that have been seen to change by themselves: always drawn on their own
  function meshOk(o) {  if (o.userData.own) return false; /* a level that shows and hides its own big pieces */ 
    if (o.type !== 'Mesh' || dyn.has(o) || o.renderOrder || o.layers.mask !== 1 || !o.frustumCulled || o.onBeforeRender !== baseRender || o.customDepthMaterial) return false;
    const g = o.geometry, A = g && g.attributes; if (!A || !A.position || !A.normal || A.position.isInterleavedBufferAttribute || g.isInstancedBufferGeometry || g.morphAttributes.position) return false;
    if (A.position.count > 12000 || g.drawRange.start || g.drawRange.count !== Infinity) return false;
    const P = piecesOf(o); return P.length > 0 && P.every(p => matOk(p[2]) && (!p[2].vertexColors || (A.color && A.color.itemSize === 3)));
  }

  // ---- noticing a change
  const watch = o => ({ o, par: o.parent, geo: o.geometry, pa: o.geometry ? o.geometry.attributes.position : null, pv: o.geometry ? o.geometry.attributes.position.version : 0, ua: o.geometry && o.geometry.attributes.uv || null, uv: o.geometry && o.geometry.attributes.uv ? o.geometry.attributes.uv.version : 0, mat: o.material, vis: o.visible,
    x: o.position.x, y: o.position.y, z: o.position.z, a: o.quaternion.x, b: o.quaternion.y, c: o.quaternion.z, d: o.quaternion.w, i: o.scale.x, j: o.scale.y, k: o.scale.z });
  function moved(w) { const o = w.o, p = o.position, q = o.quaternion, s = o.scale;
    return p.x !== w.x || p.y !== w.y || p.z !== w.z || q._x !== w.a || q._y !== w.b || q._z !== w.c || q._w !== w.d || s.x !== w.i || s.y !== w.j || s.z !== w.k || o.parent !== w.par; }
  const reshaped = w => w.o.geometry !== w.geo || (w.pa !== null && w.pa.version !== w.pv) || (w.ua !== null && w.ua.version !== w.uv);
  const hide = o => { o.layers.mask = AWAY; if (!o.children.length) o.updateMatrixWorld = NOOP; }; // nothing reads a merged leaf's world matrix, so don't work it out either (getWorldPosition still does)
  const show = o => { o.layers.mask = 1; if (o.updateMatrixWorld === NOOP) delete o.updateMatrixWorld; };

  // ---- merging: one vertex layout for everything (position, normal, uv, and colour if any part has it)
  const _v = new THREE.Vector3(), _n = new THREE.Matrix3();
  const small = c => { for (const v of c) if (v > 1 || v < 0) return new THREE.BufferAttribute(c, 3); const n = c.length / 3, b = new Uint8Array(n * 4).fill(255); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) b[i * 4 + k] = Math.round(c[i * 3 + k] * 255); return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b, 4), 3, 0, true); }; // colours in bytes, four apart (what phone chips like to read)
  function bake(list, skinned) { // list: { o, m (matrix to bake in), pieces, bone }, in the order they should lie in the index
    let nv = 0, ni = 0, col = false; const at = new Map();
    for (const s of list) { const A = s.o.geometry.attributes; at.set(s, nv); nv += A.position.count; for (const p of s.pieces) ni += p[1]; if (A.color && s.pieces.some(p => p[2].vertexColors)) col = true; }
    const pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), uv = new Float32Array(nv * 2), color = col ? new Float32Array(nv * 3).fill(1) : null, si = skinned ? new Uint8Array(nv * 4) : null, sw = skinned ? new Uint8Array(nv * 4) : null;
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    for (const s of list) { const A = s.o.geometry.attributes, P = A.position, N = A.normal, U = A.uv, C = A.color, v0 = at.get(s); _n.getNormalMatrix(s.m);
      for (let i = 0, k = v0; i < P.count; i++, k++) { _v.fromBufferAttribute(P, i).applyMatrix4(s.m); pos[k * 3] = _v.x; pos[k * 3 + 1] = _v.y; pos[k * 3 + 2] = _v.z;
        _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); nor[k * 4] = Math.round(_v.x * 32767); nor[k * 4 + 1] = Math.round(_v.y * 32767); nor[k * 4 + 2] = Math.round(_v.z * 32767);
        if (U) { uv[k * 2] = U.getX(i); uv[k * 2 + 1] = U.getY(i); } if (color && C && C.itemSize === 3) { color[k * 3] = C.getX(i); color[k * 3 + 1] = C.getY(i); color[k * 3 + 2] = C.getZ(i); }
        if (si) { si[k * 4] = s.bone; sw[k * 4] = 255; } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (color) g.setAttribute('color', small(color)); if (si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return { g, idx, put(s, p, w) { // copy one piece's triangles in at w; a mirrored part has its winding turned round
      const I = s.o.geometry.index, v0 = at.get(s), flip = s.flip; for (let i = 0; i < p[1]; i += 3) for (let q = 0; q < 3; q++) { const r = p[0] + i + (flip && q ? 3 - q : q); idx[w + i + q] = v0 + (I ? I.getX(r) : r); } return w + p[1]; } };
  }

  // ================================================================ scenery
  const home = level.matrixWorld.equals(new THREE.Matrix4()) ? level : scene; // under the level, so the shadow pass treats it as walls and floors
  const batches = [], anc = new Map(); // anc: a parent group -> what hangs from it, so a whole prop that starts to move leaves together
  const N4 = v => v === undefined ? '' : v.toFixed ? v.toFixed(4) : v, TX = t => t ? t.uuid : '';
  const col = c => c ? N4(c.r) + ',' + N4(c.g) + ',' + N4(c.b) : '';
  const lookNow = m => col(m.color) + col(m.emissive) + N4(m.emissiveIntensity) + '|' + N4(m.roughness) + N4(m.metalness) + N4(m.opacity) + N4(m.envMapIntensity) + m.visible + m.transparent;
  const live = new WeakSet(), looks = new Map(); // live: materials something animates; they only merge with themselves
  const matKey = m => live.has(m) ? m.uuid : [m.type, lookNow(m), TX(m.map), TX(m.roughnessMap), TX(m.metalnessMap), TX(m.bumpMap), m.bumpScale, TX(m.normalMap), TX(m.emissiveMap), TX(m.envMap), TX(m.specularMap), m.side, m.fog, m.vertexColors, m.flatShading, m.toneMapped, m.alphaTest, m.blending, m.colorWrite, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.depthFunc, m.forceSinglePass, !!m.userData.rim, m.reflectivity, m.refractionRatio, m.combine].join('|');
  const figRoots = () => { const S = new Set(); for (const f of FACES) if (f.h && f.h.root) { S.add(f.h.root); if (f.h.rdMesh) S.add(f.h.rdMesh); } return S; };
  // a see-through sheet with two sides is drawn twice (back, then front), and Three rebuilds its shader settings each time.
  // For a flat sheet, or one that only adds light, one pass gives the same picture.
  const once = m => { if (m && m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass) m.forceSinglePass = true; };
  const FLAT = /Plane|Circle|Ring|Shape/;
  function candidates() { scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && (m.blending === THREE.AdditiveBlending || (FLAT.test(o.geometry.type) && !(o.geometry.attributes.position.version)))) once(m); }); const out = [], F = figRoots();
    (function walk(o) { if (!o.visible || F.has(o) || o.userData.qbBatch) return; if (o.isMesh && meshOk(o)) out.push(o); for (const c of o.children) walk(c); })(scene);
    return out; }
  let snap = null, snapT = 0, jobs = [], nextScan = 0, scans = 0;
  function planStatics() { // two looks at the scene a moment apart: whatever changed in between is alive and stays out
    const t = now(); if (G.levelLoading || t < nextScan) return;
    if (!snap) { snap = candidates().map(watch); looks.clear(); for (const w of snap) for (const m of [].concat(w.mat)) if (!looks.has(m)) looks.set(m, lookNow(m));
      for (const w of snap.slice()) for (let p = w.o.parent; p && p !== scene; p = p.parent) if (!looks.has(p)) { looks.set(p, watch(p)); } snapT = t; return; }
    if (t - snapT < 600) return;
    for (const [m, k] of looks) if (m.isMaterial) { if (lookNow(m) !== k) live.add(m); }
    const still = p => { for (; p && p !== scene; p = p.parent) { const w = looks.get(p); if (!w || moved(w) || !p.visible) return false; } return true; };
    const ok = snap.filter(w => { if (moved(w) || w.o.material !== w.mat || reshaped(w)) { dyn.add(w.o); return false; } return w.o.visible && still(w.o.parent) && meshOk(w.o); }); snap = null; looks.clear();
    const by = new Map();
    for (const { o } of ok) { o.updateWorldMatrix(true, false); const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const c = _v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld), r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis();
      const cell = r > BIG ? 'big' : Math.floor(c.x / CELL) + ',' + Math.floor(c.y / CELL) + ',' + Math.floor(c.z / CELL); let inLevel = false; for (let p = o.parent; p; p = p.parent) if (p === level) inLevel = true;
      const key = cell + (inLevel ? 'L' : 'P') + piecesOf(o).map(p => matKey(p[2])).join('&') + (g.attributes.color ? 'c' : ''); let b = by.get(key); if (!b) by.set(key, b = []); b.push(o); }
    jobs = [...by.values()].filter(l => l.length > 1);
    nextScan = t + [5000, 10000, 20000, 30000][Math.min(3, scans++)]; // props that arrive later (a drop landing, a new wave) get picked up too
  }
  function buildStatic(list) {
    const tidy = list.filter(o => o.layers.mask === 1 && o.parent && !dyn.has(o)); if (tidy.length < 2) return; // something may have changed while this waited its turn
    const slots = piecesOf(tidy[0]).length, src = tidy.map(o => { o.updateWorldMatrix(true, false); return { o, m: o.matrixWorld.clone(), pieces: piecesOf(o), flip: o.matrixWorld.determinant() < 0, w: watch(o) }; });
    const B = bake(src, false), mats = []; let w = 0;
    for (let k = 0; k < slots; k++) { mats.push(src[0].pieces[k][2]); for (const s of src) { (s.at = s.at || [])[k] = w; w = B.put(s, s.pieces[k], w); } }
    for (let k = 0; k < slots; k++) { const a = src[0].at[k], e = k + 1 < slots ? src[0].at[k + 1] : w; B.g.addGroup(a, e - a, k); }
    B.g.computeBoundingSphere(); const mesh = new THREE.Mesh(B.g, slots > 1 ? mats : mats[0]); mesh.userData.qbBatch = true; mesh.receiveShadow = true; mesh.raycast = NOOP; mesh.matrixAutoUpdate = false; home.add(mesh);
    const b = { mesh, src, slots, dirty: false, mats: slots === 1 ? new Map(src.map(s => [s.pieces[0][2], null])) : null }; if (b.mats && b.mats.size < 2) b.mats = null; if (b.mats) for (const m of b.mats.keys()) b.mats.set(m, quick(m));
    for (const s of src) { s.b = b; hide(s.o); for (let p = s.o.parent; p && p !== scene; p = p.parent) { let a = anc.get(p); if (!a) anc.set(p, a = { w: watch(p), src: new Set() }); a.src.add(s); } }
    batches.push(b); stats.statics += src.length; stats.staticDraws += slots;
  }
  // a cheap fingerprint for materials that were merged because they looked the same: if one stops looking the same, it leaves
  const quick = m => ({ m, c: m.color ? m.color.r + m.color.g * 7 + m.color.b * 31 : 0, e: m.emissive ? m.emissive.r + m.emissive.g * 7 + m.emissive.b * 31 : 0, i: m.emissiveIntensity, r: m.roughness, o: m.opacity, t: m.map, v: m.visible, n: m.envMapIntensity });
  const drifted = q => { const m = q.m; return (m.color ? m.color.r + m.color.g * 7 + m.color.b * 31 : 0) !== q.c || (m.emissive ? m.emissive.r + m.emissive.g * 7 + m.emissive.b * 31 : 0) !== q.e || m.emissiveIntensity !== q.i || m.roughness !== q.r || m.opacity !== q.o || m.map !== q.t || m.visible !== q.v || m.envMapIntensity !== q.n; };
  function release(s) { if (!s.b) return; s.b.dirty = true; s.gone = true; s.b = null; dyn.add(s.o); show(s.o); stats.released++; for (let p = s.o.parent; p && p !== scene; p = p.parent) { const a = anc.get(p); if (a) a.src.delete(s); } }
  function repack(b) { b.src = b.src.filter(s => !s.gone); b.dirty = false; if (!b.src.length) { home.remove(b.mesh); b.mesh.geometry.dispose(); batches.splice(batches.indexOf(b), 1); return; }
    const g = b.mesh.geometry, I = g.index.array; let w = 0; g.clearGroups();
    for (let k = 0; k < b.slots; k++) { const a = w; for (const s of b.src) { const n = s.pieces[k][1]; if (s.at[k] !== w) I.copyWithin(w, s.at[k], s.at[k] + n); s.at[k] = w; w += n; } g.addGroup(a, w - a, k); }
    g.setDrawRange(0, w); g.index.needsUpdate = true; }
  function checkStatics() {
    for (const [p, a] of anc) { if (!a.src.size) { anc.delete(p); continue; } if (p.visible !== a.w.vis || moved(a.w)) { for (const s of [...a.src]) release(s); anc.delete(p); } }
    for (let i = batches.length - 1; i >= 0; i--) { const b = batches[i];
      for (const s of b.src) { const w = s.w, o = s.o; if (o.visible !== w.vis || o.material !== w.mat || o.layers.mask !== AWAY || moved(w) || reshaped(w)) { if (o.layers.mask !== AWAY) o.layers.mask = 1; release(s); } }
      if (b.mats) for (const [m, q] of b.mats) if (drifted(q)) { live.add(m); b.mats.delete(m); for (const s of b.src) if (s.pieces[0][2] === m) { release(s); dyn.delete(s.o); } if (b.mesh.material === m && b.mats.size) b.mesh.material = b.mats.keys().next().value; }
      if (b.dirty) repack(b); else if (renderer.shadowMap.enabled) b.mesh.castShadow = b.src[0].o.castShadow; }
  }

  // ================================================================ people
  class Joints extends THREE.Skeleton { // each part was built around its own joint, so there's no rest pose to undo: the bone is just the joint
    constructor(bones) { super(bones, bones.map(() => new THREE.Matrix4())); }
    update() { const B = this.bones, M = this.boneMatrices; for (let i = 0; i < B.length; i++) { const e = B[i].matrixWorld.elements; for (let k = 0, w = i * 16; k < 16; k++) M[w + k] = e[k]; } if (this.boneTexture) this.boneTexture.needsUpdate = true; }
  }
  const figs = new Map(), shared = new Map(), figQ = []; // shared: two people cut from the same cloth use one copy of the shape
  const gid = new WeakMap(); let gidN = 0; const idOf = g => { let i = gid.get(g); if (!i) gid.set(g, i = ++gidN); return i; };
  function buildFig(root, scale) {
    const src = [], joints = [], nodes = []; root.updateMatrixWorld(true);
    (function walk(o, pi) { const me = nodes.length; nodes.push({ o, pi }); for (const c of o.children) { if (c.isMesh && !c.children.length) { if (meshOk(c) && o.matrixWorld.determinant() > 0) src.push({ o: c, node: me, w: watch(c) }); } else if (!c.isLight && !c.isSprite && !c.userData.qbBatch) walk(c, me); } })(root, -1);
    if (src.length < 5) return null;
    const mats = [], jx = new Map(); let key = '';
    for (const s of src) { s.pieces = piecesOf(s.o); s.o.updateMatrix(); s.m = s.o.matrix.clone(); s.flip = s.m.determinant() < 0; const j = s.o.parent; if (!jx.has(j)) { jx.set(j, joints.length); joints.push(j); } s.bone = jx.get(j); s.slots = s.pieces.map(p => { let k = mats.indexOf(p[2]); if (k < 0) k = mats.push(p[2]) - 1; return k; });
      key += idOf(s.o.geometry) + ':' + s.bone + ':' + s.slots.join(',') + ':' + (s.pieces.some(p => p[2].vertexColors) ? 'c' : '') + s.m.elements.map(e => Math.round(e * 1e5)).join(',') + ';'; }
    if (joints.length > 250) return null;
    let S = shared.get(key);
    if (!S) { const B = bake(src, true); let w = 0; const ranges = []; for (let k = 0; k < mats.length; k++) src.forEach((s, i) => s.slots.forEach((sl, q) => { if (sl === k) { const a = w; w = B.put(s, s.pieces[q], w); ranges.push([i, k, a, w - a]); } })); S = { g: B.g, ranges }; shared.set(key, S); }
    const g = new THREE.BufferGeometry(); for (const k in S.g.attributes) g.setAttribute(k, S.g.attributes[k]); g.setIndex(S.g.index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2);
    const mesh = new THREE.SkinnedMesh(g, mats); mesh.userData.qbBatch = true; mesh.raycast = NOOP; mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2); mesh.bind(new Joints(joints), new THREE.Matrix4());
    root.add(mesh); mesh.updateMatrixWorld(true); /* or the first off-screen test reads it at twice its distance, and the person blinks out for a frame */ for (const s of src) hide(s.o);
    const f = { root, mesh, src, nodes, ranges: S.ranges, vis: new Uint8Array(src.length).fill(2), nv: new Uint8Array(nodes.length), scale, redo: 0, n: 0, lost: 0 }; stats.figures++; checkFig(f); return f;
  }
  const _s = new THREE.Vector3();
  function checkFig(f) { const { nodes, src, nv, vis } = f; let change = false;
    nv[0] = 1; for (let i = 1; i < nodes.length; i++) nv[i] = nodes[i].o.visible && nv[nodes[i].pi] ? 1 : 0;
    for (let i = 0; i < src.length; i++) { const s = src[i], w = s.w, o = s.o; if (s.gone) continue; let v = o.visible && nv[s.node] ? 1 : 0;
      const mv = moved(w); if (mv || o.material !== w.mat || o.layers.mask !== AWAY || reshaped(w)) { if (mv) dyn.add(o); else f.redo = now() + 700; s.gone = true; show(o); stats.released++; v = 0; }
      if (v !== vis[i]) { vis[i] = v; change = true; } }
    if (change) { const g = f.mesh.geometry; g.clearGroups(); let a = 0, n = 0, k = -1; for (const [i, slot, st, ct] of f.ranges) { if (!vis[i]) continue; if (slot === k && a + n === st) n += ct; else { if (n) g.addGroup(a, n, k); a = st; n = ct; k = slot; } } if (n) g.addGroup(a, n, k); f.mesh.visible = g.groups.length > 0; }
    // where the body is, for the camera's off-screen test: the joints move it about under its root (a roll, a fall)
    const e = f.mesh.skeleton.bones[0].matrixWorld.elements; f.mesh.boundingSphere.center.copy(_s.set(e[12], e[13], e[14]).applyMatrix4(f.mesh.bindMatrixInverse)); f.mesh.boundingSphere.radius = 2.1 * f.scale / Math.max(.01, f.mesh.matrixWorld.getMaxScaleOnAxis());
  }
  function dissolve(f) { f.root.remove(f.mesh); for (const s of f.src) if (!s.gone) show(s.o); f.mesh.skeleton.dispose(); stats.figures--; }
  function checkPeople() {
    const t = now();
    for (const x of FACES) { const h = x.h; if (!h || !h.root) continue; if (h.root.parent && !figs.has(h.root)) { figs.set(h.root, null); figQ.push([h.root, h.scale || 1]); }
      const r = h.rdMesh; if (r && r.parent && !figs.has(r)) { figs.set(r, null); r.traverse(o => { if (o.isMesh && o.layers.mask === AWAY) o.layers.mask = 1; }); figQ.push([r, h.scale || 1]); } } // the ragdoll is a copy of the parts, hidden ones and all
    for (const [root, f] of figs) { if (!f) continue;
      if (!root.parent) { if (!f.lost) f.lost = t; else if (t - f.lost > 8000) { dissolve(f); figs.delete(root); } continue; } f.lost = 0;
      if (!root.visible) continue; checkFig(f);
      if (f.redo && t > f.redo) { f.redo = 0; if (f.n < 5) { dissolve(f); const g = buildFig(root, f.scale); if (g) { g.n = f.n + 1; figs.set(root, g); } else figs.set(root, null); } } }
  }

  // ================================================================ once per drawn frame, whoever draws it
  const draw = renderer.render; let lastT = -1;
  renderer.render = function (s, c) { if (s === scene) before(); return draw.call(this, s, c); };
  // for checking: show the original meshes instead of the merge (true), and back (false)
  let peeking = false; stats.peek = on => { peeking = on; for (const b of batches) { b.mesh.visible = !on; for (const s of b.src) { s.o.layers.mask = on ? 1 : AWAY; if (on) delete s.o.updateMatrixWorld; else if (!s.o.children.length) s.o.updateMatrixWorld = NOOP; } } for (const f of figs.values()) if (f) { f.mesh.layers.mask = on ? 0 : 1; for (const s of f.src) if (!s.gone) { s.o.layers.mask = on ? 1 : AWAY; if (on) delete s.o.updateMatrixWorld; else if (!s.o.children.length) s.o.updateMatrixWorld = NOOP; } } };
  function before() {
    if (peeking) return; const t0 = now(); checkPeople(); checkStatics(); const t1 = now(); stats.checkMs += (t1 - t0 - stats.checkMs) * .05;
    if (t1 - lastT < 4) return; lastT = t1; // twice in one frame when the reflections refresh: build only once
    if (!jobs.length) planStatics();
    // building, a slice at a time: a newcomer every frame at most, the scenery in slices of a few milliseconds
    const room = G.phase === 'title' || G.paused ? 14 : 4; let did = 0;
    while (figQ.length && now() - t1 < room) { const [r, sc] = figQ.shift(); if (r.parent) { const f = buildFig(r, sc); figs.set(r, f); did++; if (G.phase === 'play') break; } else figs.delete(r); }
    while (jobs.length && now() - t1 < room) { buildStatic(jobs.pop()); did++; }
    if (did) { const d = now() - t1; stats.buildMs += d; stats.worstMs = Math.max(stats.worstMs, d); lastT = now(); }
  }
}
