// The House behind him. The words count forty of Violet and thirty of Teal, and a phone cannot draw seventy skinned bodies:
// so a cadet is stood in a pose once, his surface gathered to a few thousand triangles with the colours painted on, and
// that figure is drawn as many times as there are people, one call for each pose. They are for the ranks at the back; the
// ones in front of them are still the full bodies of crowd.js. They breathe, lean and walk on the same stepped clock as everybody.
import * as THREE from 'three';
import { FACE } from './anatomy.js';

const V = () => new THREE.Vector3(), _v = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(), _p = V(), _c = new THREE.Color(), PALE = new THREE.Color('#ece7db'), FAIR = new THREE.Color('#f0c6ac');   // plate is painted paler than the colour it is mixed from

// Plate has an inside as well as an outside, and gathered up together the two come through each other. So the inside is left out:
// what faces in toward the bone it hangs on. Fewer triangles, and the ones there are go to the side that is seen.
function outward(o) {
  const S = o.isSkinnedMesh && o.skeleton, g = o.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight; if (!S || !J) return null;
  const at = S.boneInverses.map(m => V().setFromMatrixPosition(_m.copy(m).invert())), ax = S.bones.map((b, i) => { const k = b.children.map(c => S.bones.indexOf(c)).find(j => j >= 0 && at[j].distanceTo(at[i]) > 0.05); return k === undefined ? null : at[k].clone().sub(at[i]); });
  const A = V(), B = V(), C = V(), N = V(), R = V();
  return (a, b, c) => {
    let j = J.getX(a), w = W.getX(a); if (W.getY(a) > w) { w = W.getY(a); j = J.getY(a); } if (W.getZ(a) > w) { w = W.getZ(a); j = J.getZ(a); } if (W.getW(a) > w) j = J.getW(a);
    A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c); N.crossVectors(_v.subVectors(B, A), _p.subVectors(C, A)); const L = N.length(); if (L < 1e-9) return false;
    R.copy(A).add(B).add(C).divideScalar(3).sub(at[j]); if (ax[j]) R.addScaledVector(ax[j], -Math.max(0, Math.min(1, R.dot(ax[j]) / ax[j].lengthSq()))); return N.dot(R) > -0.25 * L * R.length();
  };
}
// which corners of a body are kept: the ones nearest the middle of each small cube of it, and the triangles left between them
export function sift(c, { skip = null, cell = 0.034 } = {}) {
  const parts = [];
  c.root.traverse(o => {
    if (!o.isMesh || !o.visible) return; for (let q = o; q && q !== c.root; q = q.parent) if (q === skip || !q.visible) return;
    const g = o.geometry, P = g.attributes.position, C = g.attributes.color, I = g.index, n = g.userData.lod ? g.userData.lod.full : I ? I.count : P.count, mats = [].concat(o.material);
    const face = o.name === 'head', w = (face ? 0.62 : /^hand/.test(o.name) ? 0.8 : o.name === 'hair' ? 1.15 : 1) * cell, groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    for (const G of groups) {
      const mat = mats[G.materialIndex] || mats[0], tone = _c.copy(mat.color).lerp(PALE, mat.userData.kind === 'plate' ? 0.75 : 0).lerp(FAIR, mat.userData.kind === 'skin' ? 0.5 : 0).clone(), out = mat.userData.kind === 'plate' ? outward(o) : null, cells = new Map(), keep = [], col = [], tri = [], at = (i) => {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.round(x / w), b = Math.round(y / w), d = Math.round(z / w), k = (a + 512) * 1048576 + (b + 512) * 1024 + d + 512, e = (x - a * w) ** 2 + (y - b * w) ** 2 + (z - d * w) ** 2;
        let r = cells.get(k); if (!r) { r = { n: keep.length, e }; cells.set(k, r); keep.push(i); col.push([0, 0, 0, 0]); } else if (e < r.e) { r.e = e; keep[r.n] = i; }
        const q = col[r.n]; q[0] += C ? C.getX(i) : 1; q[1] += C ? C.getY(i) : 1; q[2] += C ? C.getZ(i) : 1; q[3]++; return r.n; };
      for (let i = G.start; i < Math.min(n, G.start + G.count); i += 3) { const q = [0, 1, 2].map(k => I ? I.getX(i + k) : i + k); if (out && !out(...q)) continue; const [a, b, d] = q.map(at); if (a !== b && b !== d && a !== d) tri.push(a, b, d); }
      if (tri.length) parts.push({ o, keep, tri, col: col.map(q => [q[0] / q[3] * tone.r, q[1] / q[3] * tone.g, q[2] / q[3] * tone.b]) });
    }
    if (face) {   /* two eyes and two brows: at ten steps that is a face */
      const O = c.mat.face?.userData.jaw?.uJawO.value, f = c.def.face || {}; if (!O) return;
      for (const s of [-1, 1]) for (const [dx, dy, sx, sy, k] of [[0, 0, 0.0145, 0.0062, '#1c1310'], [0.001, 0.0165, 0.017, 0.0028, '#33221a']]) {
        const x = O.x + s * (FACE.eyeX * (f.eyeSpacing ?? 1) + dx) * O.w, y = O.y + (FACE.eyeY + dy) * O.w; let best = -1, e = 1e9;
        for (let i = 0; i < P.count; i++) { if (P.getZ(i) < O.z) continue; const q = (P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2; if (q < e) { e = q; best = i; } }
        if (best >= 0) parts.push({ o, mark: best, off: [[-sx, -sy], [sx, -sy], [sx, sy], [-sx, sy]], tri: [0, 1, 2, 0, 2, 3], keep: [0, 0, 0, 0], col: Array(4).fill(_c.set(k).toArray()) });
      }
    }
  });
  return parts;
}
// the same body as it stands now, as one still figure at the origin
export function figure(c, parts) {
  c.root.updateMatrixWorld(true); const under = [], inv = c.root.matrixWorld.clone().invert(), pos = [], col = [], idx = [], hq = c.bones.head.getWorldQuaternion(new THREE.Quaternion()).premultiply(c.root.getWorldQuaternion(new THREE.Quaternion()).invert());
  for (const p of parts) {
    const base = pos.length / 3, M = _m.multiplyMatrices(inv, p.o.matrixWorld).clone();
    if (p.mark !== undefined) { p.o.getVertexPosition(p.mark, _v).applyMatrix4(M); for (const [x, y] of p.off) { _p.set(x, y, 0.004).applyQuaternion(hq).add(_v); pos.push(_p.x, _p.y, _p.z); } }
    else for (const i of p.keep) { p.o.getVertexPosition(i, _v).applyMatrix4(M); pos.push(_v.x, _v.y, _v.z); }
    for (const q of p.col) col.push(...q); for (const i of p.tri) idx.push(base + i); if (p.o.name === 'body') under.push([base, pos.length / 3]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  // what is under the plate, drawn in a little: with fewer corners it would come through
  { const P = g.attributes.position, N = g.attributes.normal; for (const [a, b] of under) for (let i = a; i < b; i++) P.setXYZ(i, P.getX(i) - N.getX(i) * 0.011, P.getY(i) - N.getY(i) * 0.011, P.getZ(i) - N.getZ(i) * 0.011); }
  g.computeBoundingSphere(); return g;
}

// Everybody at once. people: [{ k: which figure, x, z, yaw, s: height, shade, ph, lift, to: [x, z, metres a second, seconds late] }]
export function makeRanks(scene, figs, { max = 80, shadows = false, height } = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02, envMapIntensity: 0.8, side: THREE.DoubleSide }), M = {}; let who = [], t0 = 0, last = -1;
  for (const [k, g] of Object.entries(figs)) { const m = new THREE.InstancedMesh(g, mat, max); m.name = 'ranks ' + k; m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = shadows; m.receiveShadow = true; m.setColorAt(0, _c.set('#ffffff')); scene.add(m); M[k] = m; }
  const R = {
    figs, get on() { return who.length; }, who: () => who,
    set(people, t = 0) { who = people; t0 = t; last = -1; R.tick(t); },
    clear() { who = []; for (const m of Object.values(M)) { m.count = 0; m.visible = false; } },
    tick(t) {
      if (!who.length) return; const f = Math.floor(t * 12); if (f === last) return; last = f; const T = f / 12, n = {};
      for (const p of who) {
        let k = p.k, x = p.x, z = p.z, yaw = p.yaw, y = 0, lean = Math.sin(T * 0.9 + p.ph * 6.3) * 0.012, nod = Math.sin(T * 1.7 + p.ph * 9) * 0.007;
        if (p.to) { const [tx, tz, v, late = 0] = p.to, L = Math.hypot(tx - x, tz - z), d = Math.max(0, T - t0 - late) * v, u = Math.min(1, d / L), dx = (tx - x) / L, dz = (tz - z) / L; x += dx * L * u; z += dz * L * u; if (u > 0 && u < 1) { k = 'tw' + (Math.floor(((d / 1.25) + p.ph) * 4) % 4); yaw = Math.atan2(dx, dz); } }
        if (p.lift) { const q = Math.max(0, Math.sin(T * p.lift + p.ph * 0.9)); y = q * 0.05; lean *= 2; }
        const m = M[k] || M[p.k]; if (!m) continue; const i = n[m.name] = (n[m.name] ?? -1) + 1; if (i >= max) continue;
        _e.set(nod, yaw, lean, 'YXZ'); m.setMatrixAt(i, _m.compose(_p.set(x, height(x, z) + y, z), _q.setFromEuler(_e), _s.set(p.s * (p.w || 1), p.s, p.s * (p.w || 1)))); m.setColorAt(i, _c.setScalar(p.shade || 1));
      }
      for (const m of Object.values(M)) { m.count = Math.min(max, (n[m.name] ?? -1) + 1); m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
  };
  return R;
}
