'use strict';
// Starhaven (3D): drawing less often, not less. Most of a place never moves: walls, columns, crates, paving. Drawn one by
// one they cost a call each, and again for their outline, and again for their shadow. So while she plays, anything that
// has stood still for a few seconds is drawn together with the others like it nearby, as one shape. The things themselves
// stay exactly where they were in the scene, only no longer drawn; every few frames each is looked at, and the moment one
// moves, hides, changes its paint or is taken away, it is drawn for itself again and left alone from then on. So nothing
// that builds or runs a place needs to know this is here. It also stops drawing copies of things hundreds of metres off
// (the Winter Wood used to be drawn from every part of the game).
(function (S) {
  const B = S.batch = { on: true, batches: [], n: 0 }, CELL = 36, REACH = 170, state = new WeakMap(), noop = THREE.Object3D.prototype.onBeforeRender;
  let queue = [], scanT = 1.2, look = 0, items = [], insts = [], instT = 0;
  const same = (a, b) => { for (let i = 0; i < 15; i++) if (Math.abs(a[i] - b[i]) > 1e-5) return false; return true; };
  const shown = o => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === S.gfx.scene) return true; } return false; };
  function fits(o) {   // a plain solid thing that could be drawn with others
    const g = o.geometry, m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g || !m || Array.isArray(m) || o.renderOrder || o.frustumCulled === false || o.onBeforeRender !== noop || !o.layers.mask) return false;
    if (o.userData.isInk || o.userData.batch || o.userData.noBatch || m.transparent || !m.depthWrite || m.isShaderMaterial || !m.color || m.vertexColors || m.userData.noBatch || g.morphAttributes.position) return false;
    const A = g.attributes; if (!A.position || !A.normal || A.color || A.position.count > 6000 || A.position.isInterleavedBufferAttribute) return false;
    return true; }
  // paint: two materials that differ only in colour can share a shape, each piece's colour laid into it
  const kinds = new Map(), hex = c => c ? c.getHex() : 0;
  const kind = B.kind = m => [m.type, m.side, m.map ? m.map.uuid : '', m.flatShading ? 1 : 0, m.fog ? 1 : 0, m.toneMapped ? 1 : 0, m.emissive ? hex(m.emissive) + '*' + (m.emissive.r + m.emissive.g + m.emissive.b > 0 ? m.emissiveIntensity : 0) : '', m.gradientMap ? m.gradientMap.uuid : '', m.opacity, m.vertexColors ? 1 : 0, m.polygonOffset ? 1 : 0, m.alphaTest, m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? '' : m.customProgramCacheKey()].join('~');
  B.white = white; function white(m, k) { let w = kinds.get(k); if (!w) { w = m.clone(); w.onBeforeCompile = m.onBeforeCompile; w.customProgramCacheKey = m.customProgramCacheKey; w.color.setRGB(1, 1, 1); w.vertexColors = true; kinds.set(k, w); } return w; }
  const inkOf = o => o.children.find(c => c.userData.isInk && c.visible);
  function scan() { S.gfx.scene.updateMatrixWorld();   // still things that can be drawn together: seen twice in the same place, near enough to matter
    const p = S.actors.player.pos, mine = new Set([S.actors.player.fig.group]); for (const n of S.actors.npcs) mine.add(n.fig.group); for (const w of S.actors.wolves) if (w.g) mine.add(w.g); if (S.actors.star) mine.add(S.actors.star.g);
    const groups = new Map(); insts = [];
    const walk = o => { if (!o.visible || mine.has(o) || o.userData.noBatchTree) return;
      if (o.isInstancedMesh && !o.userData.isInk) insts.push(o);
      if (fits(o)) { const e = o.matrixWorld.elements, st = state.get(o);
        if (Math.hypot(e[12] - p.x, e[14] - p.z) < REACH) { if (!st) state.set(o, { m: Float64Array.from(e), live: 0, moves: 0 }); else if (!st.live) { if (!same(st.m, e)) { st.m.set(e); if (++st.moves > 2) st.live = 1; }   /* it moves (three times over; things settle into place when first drawn): never again */
            else { const ink = inkOf(o), k = [st.kind || (st.kind = kind(o.material)), ink ? ink.userData.inkW + '/' + (ink.userData.inkCol || '') : '-', o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, Math.floor(e[12] / CELL), Math.floor(e[14] / CELL)].join('|'); let g = groups.get(k); if (!g) groups.set(k, g = []); g.push(o); } } } }
      for (const c of o.children) walk(c); };
    walk(S.gfx.scene); queue = []; for (const g of groups.values()) { let part = [], n = 0; for (const o of g) { const c = o.geometry.attributes.position.count; if (n + c > 60000) { queue.push(part); part = []; n = 0; } part.push(o); n += c; } queue.push(part); }
    queue = queue.filter(g => g.length > 1).sort((a, b) => b.length - a.length); }
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  function build(list) {
    list = list.filter(o => fits(o) && shown(o) && same(state.get(o).m, o.matrixWorld.elements)); if (list.length < 2) return;
    let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), k0 = state.get(list[0]).kind, ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), o0 = list[0], ink = inkOf(o0), batch = { items: [], mesh: null }; let a = 0, b = 0;
    for (const o of list) { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, M = o.matrixWorld, flip = M.determinant() < 0, I = g.index, C = o.material.color; nm.getNormalMatrix(M);
      for (let i = 0; i < P.count; i++) { col[(a + i) * 3] = C.r; col[(a + i) * 3 + 1] = C.g; col[(a + i) * 3 + 2] = C.b; v.fromBufferAttribute(P, i).applyMatrix4(M); pos[(a + i) * 3] = v.x; pos[(a + i) * 3 + 1] = v.y; pos[(a + i) * 3 + 2] = v.z; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(a + i) * 3] = v.x; nor[(a + i) * 3 + 1] = v.y; nor[(a + i) * 3 + 2] = v.z; if (U) { uv[(a + i) * 2] = U.getX(i); uv[(a + i) * 2 + 1] = U.getY(i); } }
      const c = I ? I.count : P.count; for (let i = 0; i < c; i += 3) { const i0 = I ? I.getX(i) : i, i1 = I ? I.getX(i + 1) : i + 1, i2 = I ? I.getX(i + 2) : i + 2; ix[b + i] = a + i0; ix[b + i + 1] = a + (flip ? i2 : i1); ix[b + i + 2] = a + (flip ? i1 : i2); }
      batch.items.push({ o, m: state.get(o).m, mat: o.material, hex: hex(C), ei: o.material.emissiveIntensity, eh: hex(o.material.emissive), geo: g, ink, mask: o.layers.mask, at: b, n: c, batch }); a += P.count; b += c; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1)); geo.computeBoundingSphere();
    const mesh = batch.mesh = new THREE.Mesh(geo, white(o0.material, k0)); mesh.castShadow = o0.castShadow; mesh.receiveShadow = o0.receiveShadow; mesh.userData.batch = true; mesh.matrixAutoUpdate = false; mesh.raycast = () => {};
    if (ink) { S.gfx.ink(mesh, ink.userData.inkW, ink.userData.inkCol); batch.ink = mesh.children[0]; if (batch.ink) { batch.ink.userData.batch = true; batch.ink.matrixAutoUpdate = false; } }
    S.gfx.scene.add(mesh); B.batches.push(batch);
    for (const it of batch.items) { it.o.layers.mask = 0; const k = inkOf(it.o); if (k) { it.inkO = k; it.inkMask = k.layers.mask; k.layers.mask = 0; } items.push(it); } B.n = items.length; }
  B.outs = {}; function out(it) { const w = it.why || '?'; B.outs[w] = (B.outs[w] || 0) + 1;   // drawn for itself again; its share of the batch folds away to nothing
    it.o.layers.mask = it.mask; if (it.inkO) it.inkO.layers.mask = it.inkMask; const st = state.get(it.o); if (st) st.live = 1; it.gone = true;
    const I = it.batch.mesh.geometry.index; I.array.fill(I.array[it.at], it.at, it.at + it.n); I.needsUpdate = true; }
  B.away = () => away;
  B.clear = function () { for (const b of B.batches) { for (const it of b.items) if (!it.gone) { it.o.layers.mask = it.mask; if (it.inkO) it.inkO.layers.mask = it.inkMask; } S.gfx.scene.remove(b.mesh); b.mesh.geometry.dispose(); } B.batches = []; items = []; queue = []; B.n = 0; for (const r of gone) hideAll(r); };   /* (what stood in a place she has left was in a batch, and must not come back with it) */
  B.why = o => { const st = state.get(o); return !fits(o) ? 'unfit' : !st ? 'unseen' : st.live ? 'live' : 'alone'; };
  B.set = (on, keep) => { B.on = on; if (!on) { B.clear(); for (const r of [...gone]) { const q = keep && homeD(S.actors.player.pos) > 190 && span(r), e = r.matrixWorld.elements; if (q && homeD({ x: e[12] + q[0], z: e[14] + q[1] }) === 0) continue; showAll(r); } if (away && !keep) comeHome(); } };
  const im = new THREE.Matrix4(), box = new THREE.Box3();
  // the village and its wood are always there, and everywhere else is built hundreds of metres from them: when she is
  // elsewhere none of it is drawn (nor is where each piece stands worked out again every frame)
  const HOME = [-75, 185, -85, 135], homeD = p => Math.hypot(Math.max(HOME[0] - p.x, 0, p.x - HOME[1]), Math.max(HOME[2] - p.z, 0, p.z - HOME[3]));
  let away = false; const off = [], roots = [];
  function leave() { S.gfx.scene.updateMatrixWorld(true);   /* a place just built has not been drawn yet, and until then every piece of it says it is at the village */
    const mine = new Set([S.gfx.sky, S.gfx.key, S.actors.player.fig.group]); for (const n of S.actors.npcs) mine.add(n.fig.group); for (const w of S.actors.wolves) if (w.g && homeD(w.pos) > 0) mine.add(w.g); const sph = new THREE.Sphere();
    const at = o => { if (o.isInstancedMesh) { o.getMatrixAt(0, im); v.setFromMatrixPosition(im).applyMatrix4(o.matrixWorld); return v; } return v.setFromMatrixPosition(o.matrixWorld); }, home = q => q.x > HOME[0] && q.x < HOME[1] && q.z > HOME[2] && q.z < HOME[3] && Math.abs(q.y) < 60;
    for (const r of S.gfx.scene.children) { if (mine.has(r) || r.isLight || r.userData.isInk || !r.visible) continue; let all = true; const mineOff = [];   /* (what is hidden costs nothing, and may be a mark or a spark kept by for later: the lock-on brackets, a warning ring) */
      r.traverse(o => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || mine.has(o)) return; const g = o.geometry; let big = false; if (g && !o.isSprite) { if (!g.boundingSphere) g.computeBoundingSphere(); big = !o.isInstancedMesh && (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 170); sph.copy(g.boundingSphere); }
        const q = at(o); if (g && !o.isSprite && !o.isInstancedMesh) q.copy(sph.center).applyMatrix4(o.matrixWorld); if (!big && home(q) && (!g || o.frustumCulled || o.isInstancedMesh)) { if (o.layers.mask) mineOff.push(o); } else all = false; });
      for (const o of mineOff) { off.push([o, o.layers.mask]); o.layers.mask = 0; } if (all && mineOff.length && r.matrixWorldAutoUpdate) { r.matrixWorldAutoUpdate = false; roots.push(r); } }
    away = true; }
  function comeHome() { for (const [o, m] of off) if (!o.layers.mask) o.layers.mask = m; for (const r of roots) r.matrixWorldAutoUpdate = true; off.length = roots.length = 0; away = false; }
  function farCopies() {   // copies of things (pines, tufts, stones) beyond where the air closes: not drawn at all
    const p = S.actors.player.pos, lim = Math.max(190, S.gfx.scene.fog ? S.gfx.scene.fog.far * 1.15 : 400); for (const o of insts) { let c = o.userData.span; if (!c) { box.makeEmpty(); const st = Math.max(1, Math.floor(o.count / 60)); for (let i = 0; i < o.count; i += st) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); box.expandByPoint(v.setFromMatrixPosition(im)); } c = o.userData.span = [box.min.x - 12, box.max.x + 12, box.min.z - 12, box.max.z + 12]; }
      const d = Math.hypot(Math.max(c[0] - p.x, 0, p.x - c[1]), Math.max(c[2] - p.z, 0, p.z - c[3])), far = d > lim; if (far && !o.userData.farOff && o.layers.mask) { o.userData.farOff = o.layers.mask; o.layers.mask = 0; for (const k of o.children) { k.userData.farOff = k.layers.mask; k.layers.mask = 0; } } else if (!far && o.userData.farOff) { o.layers.mask = o.userData.farOff; o.userData.farOff = 0; for (const k of o.children) if (k.userData.farOff) { k.layers.mask = k.userData.farOff; k.userData.farOff = 0; } } } }
  // places she has been to stay built, hundreds of metres from one another: whatever stands further off than the air lets
  // anyone see, from her and from the camera both, is not drawn until she is back near it
  const spans = new WeakMap(), gone = new Set(); let elseT = 0;
  function span(r) {   // how big a thing is and where its middle is from its own corner; null for what must always be drawn (the sky, the mountains, whatever follows the camera)
    if (spans.has(r)) return spans.get(r); let ok = true; box.makeEmpty(); const c = new THREE.Vector3(), sph = new THREE.Sphere();
    r.updateWorldMatrix(false, true); r.traverse(o => { if (!ok || !(o.isMesh || o.isSprite || o.isPoints || o.isLine) || o.isInstancedMesh && o.userData.isInk) return; if (o.isInstancedMesh) { const st = Math.max(1, Math.floor(o.count / 40)); for (let i = 0; i < o.count; i += st) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); box.expandByPoint(c.setFromMatrixPosition(im)); } return; }
      if (o.isSprite) { box.expandByPoint(c.setFromMatrixPosition(o.matrixWorld)); return; } if (!o.frustumCulled && !o.userData.dyn) { ok = false; return; } const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (!(sph.radius < 170)) { ok = false; return; } box.expandByPoint(c.copy(sph.center).addScalar(sph.radius)); box.expandByPoint(c.copy(sph.center).addScalar(-sph.radius)); });
    const e = r.matrixWorld.elements, out = !ok || box.isEmpty() ? null : [(box.min.x + box.max.x) / 2 - e[12], (box.min.z + box.max.z) / 2 - e[14], Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) / 2]; const q = out && out[2] < 260 ? out : null; spans.set(r, q); return q; }
  const hideAll = r => r.traverse(o => { if (o.layers.mask && !o.userData.farOff) { o.userData.elseOff = o.layers.mask; o.layers.mask = 0; } });
  const showAll = r => { gone.delete(r); spans.delete(r); r.traverse(o => { if (o.userData.elseOff) { if (!o.layers.mask) o.layers.mask = o.userData.elseOff; o.userData.elseOff = 0; } }); };
  function elsewhere() {
    const p = S.actors.player.pos, c = S.gfx.camera.position, lim = Math.max(240, S.gfx.scene.fog ? S.gfx.scene.fog.far * 1.2 : 400), who = new Set([S.gfx.sky, S.actors.player.fig.group]); for (const n of S.actors.npcs) who.add(n.fig.group); for (const w of S.actors.wolves) if (w.g) who.add(w.g);
    for (const r of S.gfx.scene.children) { if (who.has(r) || r.isLight || r.userData.isInk || !r.visible && !gone.has(r)) continue; const q = span(r); if (!q) continue; const e = r.matrixWorld.elements, x = e[12] + q[0], z = e[14] + q[1], far = Math.min(Math.hypot(x - p.x, z - p.z), Math.hypot(x - c.x, z - c.z)) - q[2] > lim;
      if (far && !gone.has(r)) { gone.add(r); hideAll(r); } else if (!far && gone.has(r)) showAll(r); } }
  B.elsewhere = r => r ? [gone.has(r), span(r)] : gone.size;
  // the small parts of someone far off (an eyelash, a buckle, a ring): once a part would not cover a pixel or so, it is left out
  B.small = function (fig, d) {
    const step = d < 14 ? 0 : Math.round(d / 6); if (fig.smallAt === step) return; fig.smallAt = step;
    if (!fig.parts) { fig.parts = []; fig.group.traverse(o => { if ((o.isMesh || o.isSprite) && !o.isSkinnedMesh && !o.isInstancedMesh) { let r = 0.3; if (o.geometry && !o.isSprite) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); r = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); } fig.parts.push([o, r]); } }); }
    const lim = step ? step * 6 * 0.0026 : 0; for (const q of fig.parts) { const o = q[0], hide = q[1] < lim; if (hide && !q[2] && o.layers.mask) { q[2] = o.layers.mask; o.layers.mask = 0; } else if (!hide && q[2]) { o.layers.mask = q[2]; q[2] = 0; } } };
  const still = (it, c) => { if (c.r === it.cr && c.g === it.cg && c.b === it.cb) return true; it.cr = c.r; it.cg = c.g; it.cb = c.b; return false; };   // the same paint as at the last look, without working its number out again
  B.tick = function (dt) {
    if (!B.on || !S.actors.player || !S.story.ready) return; { const d = homeD(S.actors.player.pos); if (away && d < 190) comeHome(); else if (!away && d > 210 && S.cam.mode === 'follow') { B.clear(); leave(); } } scanT -= dt; if (scanT <= 0) { scanT = queue.length ? 0.5 : 2.2; if (!queue.length) scan(); }
    if (queue.length) { let v0 = 0; while (queue.length && v0 < 6) { build(queue.shift()); v0++; } }   // a few a frame: never a hitch
    const n = items.length; if (n) { const k = Math.ceil(n / 3); let dead = false; for (let i = 0; i < k; i++) { const it = items[look = (look + 1) % n]; if (it.gone) { dead = true; continue; } const o = it.o; const why = o.material !== it.mat ? 'mat' : o.geometry !== it.geo ? 'geo' : it.mat.transparent ? 'clear' : !still(it, it.mat.color) && hex(it.mat.color) !== it.hex ? 'colour' : it.mat.emissiveIntensity !== it.ei || hex(it.mat.emissive) !== it.eh ? 'glow' : !same(it.m, o.matrixWorld.elements) ? 'moved' : !shown(o) ? 'hidden' : it.inkO && !it.inkO.visible ? 'ink' : ''; if (why) { it.why = why; out(it); dead = true; } } if (dead) { items = items.filter(q => !q.gone); B.n = items.length; } }
    elseT -= dt; if (elseT <= 0) { elseT = 0.8; elsewhere(); }
    instT -= dt; if (instT <= 0) { instT = 0.7; farCopies(); const far = [40, 50, 70, 90, 130][S.gfx.tier], c = S.gfx.camera.position; for (const b of B.batches) if (b.ink) { const s = b.mesh.geometry.boundingSphere; b.ink.visible = s.center.distanceTo(c) - s.radius < far; } } };
})(window.SH);
