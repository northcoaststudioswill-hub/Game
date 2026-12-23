// Drawing less of the same thing.
//
//   pieces(mesh, size)   A merged mesh that spans the valley is always partly in view, so all of it was drawn, and drawn again
//                        for the shadows. This gives it back as one mesh per map square, each with its own list of
//                        triangles over the same shared points: a square behind him, or out of the sun's box, costs nothing.
//   levels(mesh, opts)   Coarser versions of a mesh, kept behind the full one in the same buffers: points closer together than
//                        `size` become one of them. No second object and no more draws; which stretch of the index is drawn is
//                        chosen as it is drawn. The shadow map takes a coarse one always, the picture only from so far off
//                        that a merged point has moved by about a pixel.
//
// A coarse point keeps the place of a real point of the surface, and one copy for each way the surface faces there (so an
// edge stays an edge), all of them in the same place (so nothing opens). Points on the border between two pieces are left alone.

import * as THREE from 'three';

/** Same-valued rows of a Float32Array-like, numbered: returns [id per row, count]. `key(i)` → three integers. */
function number(n, key) {
  let cap = 1024; while (cap < n * 2) cap *= 2;
  const slot = new Int32Array(cap).fill(-1), a = new Int32Array(n), b = new Int32Array(n), c = new Int32Array(n), id = new Int32Array(n), k = [0, 0, 0];
  let m = 0;
  for (let i = 0; i < n; i++) {
    key(i, k); const x = k[0] | 0, y = k[1] | 0, z = k[2] | 0;
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)); h = (h ^ (h >>> 15)) & (cap - 1);
    while (slot[h] >= 0) { const s = slot[h]; if (a[s] === x && b[s] === y && c[s] === z) break; h = (h + 1) & (cap - 1); }
    if (slot[h] < 0) { slot[h] = m; a[m] = x; b[m] = y; c[m] = z; m++; }
    id[i] = slot[h];
  }
  return [id, m];
}

const bigger = (old, n, more, size) => { const A = new old.constructor((n + more) * size); A.set(old); return A; };

/**
 * Adds to an indexed geometry one coarser list of triangles for each of `sizes` (metres). `lists`: the index split into
 * several (pieces), else the whole. Returns, per list, its levels: [full, coarse...], each a plain array of indices.
 */
function coarsen(g, sizes, lists) {
  const P = g.attributes.position.array, N = g.attributes.normal ? g.attributes.normal.array : null, n = g.attributes.position.count;
  const out = lists.map((l) => [l]);
  // points on a border between two lists
  const [weld, nw] = number(n, (i, k) => { k[0] = Math.round(P[i * 3] * 5000); k[1] = Math.round(P[i * 3 + 1] * 5000); k[2] = Math.round(P[i * 3 + 2] * 5000); });
  const edge = new Uint8Array(nw);
  if (lists.length > 1) { const of = new Int32Array(nw).fill(-1); lists.forEach((l, q) => { for (let i = 0; i < l.length; i++) { const w = weld[l[i]]; if (of[w] < 0) of[w] = q; else if (of[w] !== q) edge[w] = 1; } }); }
  const from = [], at = [];                                             // new points: whose everything, whose place
  for (const size of sizes) {
    const inv = 1 / size;
    const [cell, nc] = number(n, (i, k) => {
      const w = weld[i]; if (edge[w]) { k[0] = w; k[1] = 0x7fffffff; k[2] = 0; return; }
      k[0] = Math.floor(P[i * 3] * inv); k[1] = Math.floor(P[i * 3 + 1] * inv); k[2] = Math.floor(P[i * 3 + 2] * inv);
    });
    // the real point nearest the middle of those that go together
    const sum = new Float32Array(nc * 3), cnt = new Uint32Array(nc), rep = new Int32Array(nc).fill(-1), bd = new Float32Array(nc).fill(1e9);
    for (let i = 0; i < n; i++) { const c = cell[i]; sum[c * 3] += P[i * 3]; sum[c * 3 + 1] += P[i * 3 + 1]; sum[c * 3 + 2] += P[i * 3 + 2]; cnt[c]++; }
    for (let i = 0; i < n; i++) { const c = cell[i], q = 1 / cnt[c], d = (P[i * 3] - sum[c * 3] * q) ** 2 + (P[i * 3 + 1] - sum[c * 3 + 1] * q) ** 2 + (P[i * 3 + 2] - sum[c * 3 + 2] * q) ** 2; if (d < bd[c]) { bd[c] = d; rep[c] = i; } }
    // one copy for each of the six ways it faces
    const face = (i) => { if (!N) return 0; const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); return Y >= X && Y >= Z ? (y > 0 ? 0 : 1) : X >= Z ? (x > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
    const copy = new Int32Array(nc * 6).fill(-1);
    lists.forEach((l, q) => {
      const L = [], v = [0, 0, 0];
      for (let t = 0; t < l.length; t += 3) {
        const a = cell[l[t]], b = cell[l[t + 1]], c = cell[l[t + 2]]; if (a === b || b === c || a === c) continue;
        for (let e = 0; e < 3; e++) { const i = l[t + e], k = cell[i] * 6 + face(i); if (copy[k] < 0) { copy[k] = n + from.length; from.push(i); at.push(rep[cell[i]]); } v[e] = copy[k]; }
        L.push(v[0], v[1], v[2]);
      }
      out[q].push(L);
    });
  }
  // the new points, behind the old. (What bends with him goes with the place; the rest stays with the way it faces.)
  const grow = (A, name) => {
    const s = A.itemSize, arr = bigger(A.array, n, from.length, s), src = /^(position|skin|morph)/.test(name) ? at : from;
    for (let k = 0; k < from.length; k++) for (let e = 0; e < s; e++) arr[(n + k) * s + e] = A.array[src[k] * s + e];
    const B = new THREE.BufferAttribute(arr, s, A.normalized); B.gpuType = A.gpuType; return B;
  };
  for (const name in g.attributes) g.setAttribute(name, grow(g.attributes[name], name));
  for (const name in g.morphAttributes) g.morphAttributes[name] = g.morphAttributes[name].map((A) => grow(A, 'morph'));
  return out;
}

/** The hooks that choose a level. far: from how many metres off each coarse level is drawn; shadow: the level for shadows. */
function choose(mesh, L, far, shadow) {
  const g = mesh.geometry, S = g.boundingSphere, v = new THREE.Vector3(), s = new THREE.Vector3(), set = (k) => { const q = L[Math.min(k, L.length - 1)]; g.drawRange.start = q[0]; g.drawRange.count = q[1]; };
  g.userData.levels = L; set(0);
  if (far.length) {
    mesh.onBeforeRender = (r, scene, camera) => {
      const z = mesh.matrixWorld.getMaxScaleOnAxis(), d = v.copy(S.center).applyMatrix4(mesh.matrixWorld).distanceTo(s.setFromMatrixPosition(camera.matrixWorld)) / z - S.radius;
      let k = 0; while (k < far.length && d > far[k]) k++; if (k) set(k);
    };
    mesh.onAfterRender = () => set(0);
  }
  if (shadow) { mesh.onBeforeShadow = () => set(shadow); mesh.onAfterShadow = () => set(0); }
}

/** Puts a list's levels one behind the other into one index. */
function indexOf(levels, points) {
  const total = levels.reduce((a, l) => a + l.length, 0), I = points > 65535 ? new Uint32Array(total) : new Uint16Array(total), L = []; let o = 0;
  for (const l of levels) { I.set(l, o); L.push([o, l.length]); o += l.length; }
  return [new THREE.BufferAttribute(I, 1), L];
}

/** Coarser levels for one mesh, in place. sizes in metres, finest first; far: from how far each is drawn; shadow: 1.. which one casts.
 *  rel: the sizes are given as parts of its radius instead, and the distances follow (600 times the size: about a pixel). */
export function levels(mesh, { sizes, far = [], shadow = 1, rel = null }) {
  const g = mesh.geometry; if (!g.index) return mesh;
  if (!g.boundingSphere) g.computeBoundingSphere();
  if (rel) { sizes = rel.map((k) => k * g.boundingSphere.radius); far = sizes.map((s) => s * 600); }
  const [lv] = coarsen(g, sizes, [g.index.array]), [I, L] = indexOf(lv, g.attributes.position.count);
  g.setIndex(I); choose(mesh, L, far, shadow);
  return mesh;
}

/** One mesh per `size` metres of map, over the same points; the coarser levels as above. pad: how far its shader may move a point. */
export function pieces(mesh, { size = 32, sizes = [], far = [], shadow = 0, pad = 0.1 } = {}) {
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index.array, cells = new Map(), n0 = I.length;
  for (let t = 0; t < n0; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / size) * 4096 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / size);
    let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(I[t], I[t + 1], I[t + 2]);
  }
  const lists = [...cells.values()], all = sizes.length ? coarsen(g, sizes, lists) : lists.map((l) => [l]), box = new THREE.Box3(), v = new THREE.Vector3();
  const A = g.attributes, nv = A.position.count, Q = A.position.array;
  return all.map((lv) => {
    const q = new THREE.BufferGeometry(); for (const name in A) q.setAttribute(name, A[name]);
    const [ix, L] = indexOf(lv, nv); q.setIndex(ix);
    box.makeEmpty(); for (const i of lv[0]) box.expandByPoint(v.set(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2])); box.expandByScalar(pad);
    q.boundingBox = box.clone(); q.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(q, mesh.material); m.name = mesh.name; m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder;
    m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale);
    if (sizes.length) choose(m, L, far, shadow);
    return m;
  });
}

/** The same for many copies of one small thing: one instanced mesh per map square. `put(i)` fills a Matrix4 for copy i. */
export function flocks(mesh, list, size = 40, pad = 0.4) {
  const cells = new Map(), m4 = new THREE.Matrix4();
  list.forEach((p, i) => { const k = Math.floor(p[0] / size) * 4096 + Math.floor(p[2] / size); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i); });
  return [...cells.values()].map((l) => {
    const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, l.length); l.forEach((i, k) => { mesh.getMatrixAt(i, m4); m.setMatrixAt(k, m4); });
    m.name = mesh.name; m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.computeBoundingSphere(); m.boundingSphere.radius += pad;
    return { m, list: l.map((i) => list[i]) };
  });
}
