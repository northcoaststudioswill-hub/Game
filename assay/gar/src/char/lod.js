// Lighter versions of a body for when it is small, and for its shadow. Up close Kael is four hundred thousand triangles; across a
// fight he is as tall as a thumb, and the shadow pass was drawing all of him again to make a blot. The shorter lists of triangles
// are put after the full one in the same index (no new points), and what is asked for is which stretch of the list to draw.
// The lists are made on another thread, so nobody waits for them, by a simplifier that knows how far from the true shape it has
// gone (src/lib/simplifier.txt: meshoptimizer by Arseny Kapoulkine, MIT): flat plate goes first, and the gilt, the paint, the folds
// of a face and what a corner hangs from all count as shape. Until they come he is drawn whole. Where there is no such thread
// (an old browser) the corners are gathered into small cubes here, one kept for each, as it was before.
import * as THREE from 'three';
import SIMPLIFIER from '../lib/simplifier.txt';

const NEAR = [0.006, 0.0115, 0.019], SHADE = 0.034, MIN = 900;   // metres: how coarse each step is
const OFF = [0.0002, 0.0005, 0.0011, 0.0024, 0.0052], SHADOW = 0.005;   // metres: how far from the true shape each lighter list may be; what a shadow is made of
export const LOD = { get waiting() { return asked.size; }, off: 0.45, from: 0, px: 1.05, part: 3, tall: 300, on: true };   // the size on the screen, in pixels, a cube may have before it is seen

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
// ---- the other thread
const WORK = `${SIMPLIFIER}
onmessage = async (e) => { const q = e.data; try { await MeshoptSimplifier.ready; const out = []; let cur = q.I, last = cur.length;
  for (const off of q.off) { const [r] = MeshoptSimplifier.simplifyWithAttributes(cur, q.P, 3, q.A, q.w.length, q.w, null, 0, off, ['ErrorAbsolute']); if (r.length > last * 0.82) continue; out.push([off, r.slice()]); cur = r; last = r.length; if (last < 900) break; }
  postMessage({ id: q.id, out }, out.map(o => o[1].buffer)); } catch (x) { postMessage({ id: q.id, err: String(x) }); } };`;
let hand = null; const asked = new Map(); let ids = 0;
function thread() {
  if (hand !== null) return hand; hand = false;
  try { if (typeof Worker === 'undefined' || typeof WebAssembly !== 'object') return false;
    const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); hand = new Worker(u);
    hand.onmessage = (e) => { const f = asked.get(e.data.id); asked.delete(e.data.id); f?.(e.data.out || null); };
    hand.onerror = () => { hand = false; const w = [...asked.values()]; asked.clear(); for (const f of w) f(null); };
  } catch { hand = false; }
  return hand;
}
// what else on a corner has to be kept, and how many metres of shape a whole one of it is worth
const WORTH = { normal: 0.004, color: 0.006, ao: 0.004, uv: 0.08, tw: 0.003, fw: 0.02, strand: 0.012, along: 0.02, edge: 0.003, posB: 1, posC: 1 };
function ask(g, done) {
  const T = thread(); if (!T) return done(null); const at = g.attributes, n = at.position.count, parts = [], w = [];
  for (const k in WORTH) if (at[k] && !at[k].isInstancedBufferAttribute && !at[k].isInterleavedBufferAttribute) { parts.push([at[k], at[k].itemSize]); for (let i = 0; i < at[k].itemSize; i++) w.push(WORTH[k]); }
  const J = at.skinIndex, W = at.skinWeight, c = w.length + (J && W ? 3 : 0), A = new Float32Array(n * c); let o = 0;
  for (const [a, s] of parts) { const v = a.array, u = a.normalized ? 1 / (v instanceof Uint8Array ? 255 : v instanceof Int8Array ? 127 : v instanceof Int16Array ? 32767 : v instanceof Uint16Array ? 65535 : 1) : 1; for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) A[i * c + o + j] = v[i * s + j] * u; o += s; }
  if (J && W) { for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const v = W.getComponent(i, k); if (v <= 0) continue; const b = J.getComponent(i, k) + 1; A[i * c + o] += v * Math.sin(b * 12.9898); A[i * c + o + 1] += v * Math.sin(b * 78.233); A[i * c + o + 2] += v * Math.sin(b * 37.719); } w.push(0.012, 0.012, 0.012); }   /* which bones, as a place: near each other only where they hang from the same ones */
  const P = new Float32Array(at.position.array), I = new Uint32Array(g.index.array), id = ++ids; asked.set(id, done); T.postMessage({ id, P, A, w, I, off: OFF.slice(LOD.from) }, [P.buffer, A.buffer, I.buffer]);
}
// the lists as they come: put after the full one. until then the body has none
function lighter(g) {
  if (g.userData.lod) return g.userData.lod; const I = g.index, full = I.count; if (!thread()) return steps(g);
  const L = g.userData.lod = { full, near: [], shade: null, off: true };
  ask(g, (out) => {
    if (g.index !== I) return; if (!out) { g.userData.lod = null; const k = steps(g); g.userData.lod = Object.assign(L, k, { off: false }); return; } if (!out.length) return;
    let at = full; for (const [e, q] of out) { L.near.push([e, at, q.length]); at += q.length; } L.shade = L.near.find(k => k[0] >= SHADOW) || L.near[L.near.length - 1];
    const all = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(at); all.set(I.array); let o = full; for (const [, q] of out) { all.set(q, o); o += q.length; }
    g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, full); });
  return L;
}
const has = (g, k) => k && k[1] + k[2] <= g.index.count;   /* a copy taken before the lists came has none of them */
const pick = (L, size, g) => { let q = null; if (L.off && g.attributes.strand) size *= 2;   /* hair is all fine folds: it is given up later */
  for (const k of L.near) if (has(g, k) && k[0] * size < (L.off ? LOD.off : LOD.px)) q = k; return q; };
// a crowd of one figure (InstancedMesh): as fine as the nearest of them needs
export function lightMany(m) {
  const g = m.geometry; if (!LOD.on || !g.index || DONE.has(m)) return; const L = lighter(g); DONE.add(m);
  m.onBeforeRender = (r, s, cam) => { if (!L.near.length || !cam.isPerspectiveCamera) return; const c = _b(cam), a = m.instanceMatrix.array, w = m.matrixWorld.elements; let d = 1e9; for (let i = 0; i < m.count; i++) { const o = i * 16; d = Math.min(d, Math.hypot(a[o + 12] + w[12] - c.x, a[o + 13] + w[13] + 1 - c.y, a[o + 14] + w[14] - c.z)); }
    const q = pick(L, cam.projectionMatrix.elements[5] * r.domElement.height * 0.5 / Math.max(0.05, d - 0.45), g); if (q) g.setDrawRange(q[1], q[2]); };
  m.onBeforeShadow = () => { if (has(g, L.shade)) g.setDrawRange(L.shade[1], L.shade[2]); }; m.onAfterRender = m.onAfterShadow = () => { if (L.near.length) g.setDrawRange(0, L.full); };
}
const DONE = new WeakSet(), _a = new THREE.Vector3(), plain = THREE.Object3D.prototype.onBeforeRender;
export function light(c) {
  if (!LOD.on) return c; const t0 = performance.now();
  c.root.traverse(m => {
    if (m.isMesh && !m.isSkinnedMesh && m.castShadow && m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (m.geometry.boundingSphere.radius < 0.055) m.castShadow = false; }   /* a buckle's shadow falls on the strap it is on */
    const g = m.geometry; if (!m.isMesh || !g?.index || g.groups.length || Array.isArray(m.material) || DONE.has(m) || g.index.count < MIN * 3 || /cape|cloak/.test(m.name) || (g.drawRange.start !== 0 || (g.drawRange.count !== Infinity && !g.userData.lod))) return;
    const L = lighter(g), was = m.onBeforeRender === plain ? null : m.onBeforeRender; DONE.add(m); if (!L.off && !L.near.length && !L.shade) return;
    m.onBeforeRender = function (r, s, cam, ...z) {
      was?.call(this, r, s, cam, ...z); if (!L.near.length || !cam.isPerspectiveCamera) return;
      const e = this.matrixWorld.elements, d = Math.max(0.05, _a.set(e[12], e[13] + (this.isSkinnedMesh ? 1 : 0), e[14]).distanceTo(_b(cam)) - 0.45), size = cam.projectionMatrix.elements[5] * r.domElement.height * 0.5 / d;   /* pixels to a metre, there */
      const q = pick(L, size, g); if (q) g.setDrawRange(q[1], q[2]); };
    m.onAfterRender = () => { g.setDrawRange(0, L.full); };
    m.onBeforeShadow = () => { if (has(g, L.shade)) g.setDrawRange(L.shade[1], L.shade[2]); }; m.onAfterShadow = () => { g.setDrawRange(0, L.full); };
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
