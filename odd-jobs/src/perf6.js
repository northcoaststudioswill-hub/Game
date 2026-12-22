// ===== perf6.js (pass 6): static-geometry merging, distance culling + cheap animation for crowds =====
const PERF6 = { merged: 0, srcMeshes: 0, chunks: 0, done: false };
function mergeStatic6() {
  const ex = new Set();
  const add = o => { if (o) ex.add(o); };
  PROPS.forEach(p => add(p.mesh)); CARDS.forEach(c => add(c.mesh)); DRONES.forEach(d => add(d.mesh)); GAGS.forEach(g => add(g.mesh));
  for (const id in NPCS) add(NPCS[id].rig.root); PEDS.forEach(p => add(p.rig.root)); TRAFFIC.forEach(c => add(c.mesh)); if (car) add(car.mesh); HR.cops.forEach(c => add(c.mesh));
  VIG.forEach(v => v.rigs.forEach(k => add(k.r.root))); T5.portas.forEach(o => add(o.g)); T5.wrecks.forEach(w => add(w.mesh)); if (P.rig) add(P.rig.root);
  add(FXM.lantern); add(FXM.wheel); if (FXM.wheel && FXM.wheel.parent) add(FXM.wheel.parent); if (typeof markerSprite !== 'undefined') add(markerSprite);
  const inv = new THREE.Matrix4().copy(world.matrixWorld).invert(); world.updateMatrixWorld(true);
  const groups = new Map(), victims = [];
  const outSet = new Set(OUTLINES);
  world.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.visible || o.userData.noMerge) return;
    const m = o.material; const isOut = m === OUTLINE_MAT || m === OUTLINE_MAT_SM; if (!(m.isMeshToonMaterial || isOut) || m.transparent) return;
    for (let a = o; a; a = a.parent) { if (ex.has(a)) return; if (a !== o && !a.visible) return; }
    if (!o.geometry.attributes.position || !o.geometry.attributes.normal) return;
    const wp = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); const cx = Math.floor(wp.x / 70), cz = Math.floor(wp.z / 70);
    const key = m.uuid + '|' + cx + '|' + cz + '|' + (o.castShadow ? 1 : 0);
    if (!groups.has(key)) groups.set(key, { mat: m, isOut, cast: o.castShadow, list: [] }); groups.get(key).list.push(o); victims.push(o);
  });
  const mtx = new THREE.Matrix4();
  for (const [, G] of groups) {
    if (G.list.length < 2) continue;
    let n = 0; const parts = [];
    for (const o of G.list) { mtx.multiplyMatrices(inv, o.matrixWorld); let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(mtx); const flip = mtx.determinant() < 0; parts.push([g, flip]); n += g.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let off = 0;
    const wantUv = !!G.mat.map && parts.every(([g]) => g.attributes.uv), uvs = wantUv ? new Float32Array(n * 2) : null; const wantCol = !!G.mat.vertexColors && parts.every(([g]) => g.attributes.color), cols = wantCol ? new Float32Array(n * 3) : null; // pass 25: vertex-coloured detail parts keep their colours // textured materials (pass 19) keep their uvs
    for (const [g, flip] of parts) { const p = g.attributes.position.array, q = g.attributes.normal.array, c = g.attributes.position.count, u = wantUv ? g.attributes.uv.array : null; const cl = wantCol ? g.attributes.color.array : null;
      if (!flip) { pos.set(p, off * 3); nor.set(q, off * 3); if (u) uvs.set(u, off * 2); if (cl) cols.set(cl, off * 3); } else for (let t = 0; t < c; t += 3) for (let k = 0; k < 3; k++) { const s = (t + [0, 2, 1][k]) * 3, d = (off + t + k) * 3; pos[d] = p[s]; pos[d + 1] = p[s + 1]; pos[d + 2] = p[s + 2]; nor[d] = q[s]; nor[d + 1] = q[s + 1]; nor[d + 2] = q[s + 2]; if (u) { const s2 = (t + [0, 2, 1][k]) * 2, d2 = (off + t + k) * 2; uvs[d2] = u[s2]; uvs[d2 + 1] = u[s2 + 1]; } if (cl) { cols[d] = cl[s]; cols[d + 1] = cl[s + 1]; cols[d + 2] = cl[s + 2]; } }
      off += c; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (uvs) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); if (cols) geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mm = new THREE.Mesh(geo, G.mat); mm.castShadow = G.cast; mm.receiveShadow = !G.isOut; mm.matrixAutoUpdate = false; mm.userData.merged6 = true; world.add(mm);
    if (G.isOut) { OUTLINES.push(mm); mm.visible = G.list[0].visible; }
    for (const o of G.list) { if (o.parent) o.parent.remove(o); if (outSet.has(o)) { const i = OUTLINES.indexOf(o); if (i >= 0) OUTLINES.splice(i, 1); } }
    PERF6.merged += 1; PERF6.srcMeshes += G.list.length;
  }
  PERF6.chunks = groups.size; PERF6.done = true;
  try { applyQuality(); } catch (e) { }
}
// distance LOD for crowds: hide far vignette people and pedestrians, animate mid-range ones at a lower rate
const LOD6 = { t: 0, frame: 0 };
function lod6(dt) {
  LOD6.t -= dt; LOD6.frame++;
  const cx = camera.position.x, cz = camera.position.z, q = settings.quality, far = q >= 2 ? 95 : q === 1 ? 70 : 55;
  if (LOD6.t > 0) return; LOD6.t = 0.25;
  for (const v of VIG) { const d = Math.hypot(v.x - cx, v.z - cz); const vis = d < far; v.far = !vis; v.mid = d > 35; for (const k of v.rigs) k.r.root.visible = vis || !!k.fly; if (v.sign) v.sign.visible = d < far + 30; }
  for (const p of PEDS) { const d = Math.hypot(p.x - cx, p.z - cz); p.rig.root.visible = d < far + 15 || p.down > 0; }
  for (const o of T5.portas) o.g.visible = Math.hypot(o.x - cx, o.z - cz) < far + 40;
}
// cheap vignette animation: skip far groups entirely, mid groups animate every 3rd frame
const _tv6 = tickVignettes;
tickVignettes = function (dt) {
  const keep = VIG.slice(); const run = [];
  for (const v of keep) { if (v.far && !v.rigs.some(k => k.fly)) continue; if (v.mid && LOD6.frame % 3 && !v.rigs.some(k => k.fly)) continue; run.push(v); }
  const near = run.filter(v => !v.mid || v.rigs.some(k => k.fly)), mid = run.filter(v => !near.includes(v));
  try { VIG.length = 0; VIG.push(...near); _tv6(dt); VIG.length = 0; VIG.push(...mid); if (mid.length) _tv6(dt * 3); } finally { VIG.length = 0; VIG.push(...keep); }
};
const _uhr7 = updateHR; updateHR = function (dt) { _uhr7(dt); lod6(dt); if (!PERF6.done) { PERF6.wait = (PERF6.wait || 0) + dt; if (GIG_BOARDS.length && PERF6.wait > 0.6) mergeStatic6(); } };
