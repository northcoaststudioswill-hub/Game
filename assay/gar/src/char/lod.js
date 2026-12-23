// Lighter versions of a body for when it is small, and for its shadow. Up close Kael is a quarter of a million triangles; across a
// fight he is as tall as a thumb, and the shadow pass was drawing all of him again to make a blot. The corners are gathered into
// small cubes, one corner kept for each (the ones there already: no new points, no new memory but the list), and the shorter lists
// of triangles are put after the full one in the same index. What is asked for is which stretch of the list to draw.
import * as THREE from 'three';

const NEAR = [0.006, 0.0115, 0.019], SHADE = 0.034, MIN = 900;   // metres: how coarse each step is
export const LOD = { px: 1.05, part: 3, tall: 300, on: true };   // the size on the screen, in pixels, a cube may have before it is seen

// each corner -> the corner kept for its cube. turn: corners that face different ways are not gathered together
function gather(P, N, w, turn) {
  const n = P.count, to = new Uint32Array(n), size = 1 << Math.ceil(Math.log2(n * 1.6 + 16)), keys = new Float64Array(size).fill(-1), at = new Int32Array(size), best = new Float32Array(size), a = P.array, b = N?.array, own = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const x = a[i * 3] / w, y = a[i * 3 + 1] / w, z = a[i * 3 + 2] / w, X = Math.round(x), Y = Math.round(y), Z = Math.round(z);
    const o = turn && b ? (b[i * 3] > 0 ? 1 : 0) + (b[i * 3 + 1] > 0 ? 2 : 0) + (b[i * 3 + 2] > 0 ? 4 : 0) : 0, k = (((X + 4096) * 8192 + Y + 4096) * 8192 + Z + 4096) * 8 + o, e = (x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2;
    let h = (Math.imul(X, 73856093) ^ Math.imul(Y, 19349663) ^ Math.imul(Z, 83492791) ^ Math.imul(o, 2654435761)) & (size - 1);
    while (keys[h] !== -1 && keys[h] !== k) h = (h + 1) & (size - 1);
    if (keys[h] === -1) { keys[h] = k; at[h] = i; best[h] = e; } else if (e < best[h]) { best[h] = e; at[h] = i; }
    own[i] = h;
  }
  for (let i = 0; i < n; i++) to[i] = at[own[i]];
  return to;
}
function steps(g) {
  if (g.userData.lod) return g.userData.lod; const I = g.index, full = I.count, P = g.attributes.position, lists = [], L = g.userData.lod = { full, near: [], shade: null }; let at = full, last = full;
  const cut = (w, turn) => { const to = gather(P, g.attributes.normal, w, turn), src = I.array, out = new Uint32Array(full); let n = 0; for (let i = 0; i < full; i += 3) { const a = to[src[i]], b = to[src[i + 1]], c = to[src[i + 2]]; if (a !== b && b !== c && a !== c) { out[n++] = a; out[n++] = b; out[n++] = c; } } return out.subarray(0, n); };
  for (const w of NEAR) { const q = cut(w, true); if (q.length > last * 0.72) continue; L.near.push([w, at, q.length]); lists.push(q); at += q.length; last = q.length; if (q.length < 900) break; }
  { const q = cut(SHADE, false); if (q.length < last * 0.8) { L.shade = [SHADE, at, q.length]; lists.push(q); at += q.length; } else L.shade = L.near[L.near.length - 1] || null; }
  if (!lists.length) return L;
  const all = new (P.count > 65535 ? Uint32Array : Uint16Array)(at); all.set(I.array.subarray(0, full)); let o = full; for (const q of lists) { all.set(q, o); o += q.length; }
  g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, full); return L;
}
const DONE = new WeakSet(), _a = new THREE.Vector3(), plain = THREE.Object3D.prototype.onBeforeRender;
export function light(c) {
  if (!LOD.on) return c; const t0 = performance.now();
  c.root.traverse(m => {
    if (m.isMesh && !m.isSkinnedMesh && m.castShadow && m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (m.geometry.boundingSphere.radius < 0.055) m.castShadow = false; }   /* a buckle's shadow falls on the strap it is on */
    const g = m.geometry; if (!m.isMesh || !g?.index || g.groups.length || Array.isArray(m.material) || DONE.has(m) || g.index.count < MIN * 3 || /cape|cloak/.test(m.name) || (g.drawRange.start !== 0 || (g.drawRange.count !== Infinity && !g.userData.lod))) return;
    const L = steps(g), was = m.onBeforeRender === plain ? null : m.onBeforeRender; DONE.add(m); if (!L.near.length && !L.shade) return;
    m.onBeforeRender = function (r, s, cam, ...z) {
      was?.call(this, r, s, cam, ...z); if (!L.near.length || !cam.isPerspectiveCamera) return;
      const e = this.matrixWorld.elements, d = Math.max(0.05, _a.set(e[12], e[13] + (this.isSkinnedMesh ? 1 : 0), e[14]).distanceTo(_b(cam)) - 0.45), size = cam.projectionMatrix.elements[5] * r.domElement.height * 0.5 / d;   /* pixels to a metre, there */
      let q = null; for (const k of L.near) if (k[0] * size < LOD.px) q = k; if (q) g.setDrawRange(q[1], q[2]); };
    m.onAfterRender = () => { g.setDrawRange(0, L.full); };
    if (L.shade) { m.onBeforeShadow = () => { g.setDrawRange(L.shade[1], L.shade[2]); }; m.onAfterShadow = () => { g.setDrawRange(0, L.full); }; }
  });
  trim(c); LOD.ms = (LOD.ms || 0) + performance.now() - t0; return c;
}
// Buckles, rivets, rings: a call each, and in a fight not three pixels across. While they are that small they are put on a layer no
// camera looks at; the body itself says when, as it is drawn, so they are back one frame after the camera comes in.
const AWAY = 30;
function trim(c) {
  const parts = []; let by = null;
  c.root.traverse(m => {
    if (!m.isMesh || !m.geometry) return; if (m.isSkinnedMesh) { if (!by && m.name !== 'body' && !/cape|cloak/.test(m.name)) by = m; return; }
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const s = m.geometry.boundingSphere, r = s.radius ; if (r > 0 && r < 0.05 && !m.castShadow) parts.push([m, r, 1]);
  });
  // and what sits against the body has its shadow inside the body's own: from across a fight the blot is the same without it
  const lying = []; c.root.traverse(m => { if (m.isSkinnedMesh && m.castShadow && m !== by && /^(collar|rondel|belt|yoke|cuff|sun|strap)/.test(m.name)) lying.push(m); }); let far = false;
  if (!by || !(parts.length + lying.length)) return; parts.sort((a, b) => a[1] - b[1]); let gone = 0; const was = by.onBeforeRender;
  by.onBeforeRender = function (r, s, cam, ...z) {
    was.call(this, r, s, cam, ...z); if (!cam.isPerspectiveCamera) return;
    const e = this.matrixWorld.elements, d = Math.max(0.05, _a.set(e[12], e[13] + 1, e[14]).distanceTo(_b(cam)) - 0.45), size = cam.projectionMatrix.elements[5] * r.domElement.height * 0.5 / d;
    let n = 0; while (n < parts.length && parts[n][1] * 2 * size < (n < gone ? LOD.part * 1.12 : LOD.part)) n++;
    const f = 1.86 * size < LOD.tall * (far ? 1.1 : 1); if (f !== far) { far = f; for (const m of lying) m.castShadow = !f; }
    if (n === gone) return; for (let i = 0; i < parts.length; i++) { const l = parts[i][0].layers; if (i < n && i >= gone) { parts[i][2] = l.mask; l.set(AWAY); } else if (i >= n && i < gone) l.mask = parts[i][2]; } gone = n; };
}
const _c = new THREE.Vector3(), _b = (cam) => _c.setFromMatrixPosition(cam.matrixWorld);
