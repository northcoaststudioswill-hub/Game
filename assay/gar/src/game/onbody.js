// What is laid on a body, and stays on it: a mark drawn on the skin, a strap pulled tight across it, wire wound up a shin,
// wrappings round the eyes, a thread drawn from hand to mouth. The words name all of these; the shapes are OURS.
// Marks are cast onto the body as it was built (its geometry, not its pose) and hung on a bone, so they can be made at any
// time; straps and windings are measured off the body as it lies.
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(...a), _v = new THREE.Vector3(), _w = new THREE.Vector3();
const DS = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
// the body at rest, as plain meshes: a ray at a skinned mesh works every bone for every corner of it, and this does not
const atRest = (c, re) => { const out = []; c.root.traverse(o => { if (o.isSkinnedMesh && re.test(o.name)) out.push(new THREE.Mesh(o.geometry, DS)); }); return out; };
const hang = (c, bone, m) => { const g = new THREE.Group(); g.add(m); c.bones[bone].add(g); return g; };

// a mark on the skin: a sheet of w by h laid on at `at`, looked at along -n, its top toward `up`
export function onSkin(c, bone, at, n, up, w, h, mat, N = 10) {
  const ms = atRest(c, new RegExp(`^(${/^hand/.test(bone) ? bone : 'body'})$`)), ray = new THREE.Raycaster(), O = V(c.J[bone]), P = [], U = [], I = [], ok = [];
  n = n.clone().normalize(); up = up.clone().addScaledVector(n, -up.dot(n)).normalize(); const side = new THREE.Vector3().crossVectors(up, n);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const p = at.clone().addScaledVector(side, (i / N - 0.5) * w).addScaledVector(up, (j / N - 0.5) * h).addScaledVector(n, 0.08);
    ray.set(p, n.clone().negate()); ray.far = 0.13; const hit = ray.intersectObjects(ms, false)[0]; ok.push(!!hit);
    const q = hit ? hit.point.addScaledVector(n, 0.0014) : p.addScaledVector(n, -0.08); P.push(q.x - O.x, q.y - O.y, q.z - O.z); U.push(i / N, j / N);
    if (i < N && j < N) I.push([j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i, (j + 1) * (N + 1) + i + 1]);
  }
  const g = new THREE.BufferGeometry(), idx = []; for (const [a, b, d, e] of I) if (ok[a] && ok[b] && ok[d] && ok[e]) idx.push(a, b, d, b, e, d);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return hang(c, bone, m);
}
const drawn = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const canvas = (s) => { const cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return [x, t]; };

// chalk, rubbed into a hand: thick where it was gripped, worn through in streaks
export function chalkMat() {
  const [x, t] = canvas(128), R = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 150; i++) { const a = R(0, 6.28), r = Math.sqrt(Math.random()) * 46, px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r, s = R(5, 15), g = x.createRadialGradient(px, py, 0, px, py, s), k = R(0.1, 0.34) * (1 - r / 62); g.addColorStop(0, `rgba(240,236,226,${k})`); g.addColorStop(1, 'rgba(240,236,226,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const px = R(14, 114), py = R(14, 114); x.strokeStyle = `rgba(0,0,0,${R(0.2, 0.55)})`; x.lineWidth = R(0.8, 2.4); x.beginPath(); x.moveTo(px, py); x.lineTo(px + R(-16, 16), py + R(-6, 6)); x.stroke(); }
  return drawn(t);
}
// her sun, in what is left of the paint on her fingertip: `draw(n)` of its rays, the last of them unfinished when n is not whole
export const RAYS = 11;
export function sunMark() {
  const [x, t] = canvas(192), m = drawn(t), blot = (px, py, r, k) => { for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(244,176,58,${k * (0.35 + 0.65 * Math.abs(Math.sin(px * 3.1 + py * 1.7 + i * 2)))})`; x.beginPath(); x.arc(px + Math.sin(i * 2.4 + py) * r * 0.3, py + Math.cos(i * 1.9 + px) * r * 0.3, r, 0, 6.3); x.fill(); } };
  const line = (x0, y0, x1, y1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.6); for (let i = 0; i <= n; i++) blot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, 0.42); };
  m.emissive = new THREE.Color('#5a3604'); m.emissiveMap = t;
  let was = -1;
  return { mat: m, draw(n) {
    if (n === was) return; if (n < was || was < 0) { x.clearRect(0, 0, 192, 192); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; blot(96 + Math.cos(a) * 33, 96 + Math.sin(a) * 33, 3.2, 0.5); } for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90) * 30; blot(96 + Math.cos(a) * r, 96 + Math.sin(a) * r, 3.4, 0.2); } was = 0; }
    for (let i = Math.floor(was); i < n; i++) { const a = -Math.PI / 2 + (i + 1) / RAYS * Math.PI * 2 + Math.sin(i * 5) * 0.05, k = Math.min(1, n - i), l = 32 + (i % 2) * 8; line(96 + Math.cos(a) * 45, 96 + Math.sin(a) * 45, 96 + Math.cos(a) * (45 + l * k), 96 + Math.sin(a) * (45 + l * k), 2.9); }
    was = n; t.needsUpdate = true;
  } };
}

// every corner of the body where it lies now, with the bone it follows most: [x, y, z, bone]
function posed(c, re = /^(body|trousers)/) {
  c.root.updateMatrixWorld(true); const out = [], names = [];
  c.root.traverse(o => {
    if (!o.isSkinnedMesh || !re.test(o.name) || !o.visible) return; const p = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bs = o.skeleton.bones;
    for (let i = 0; i < p.count; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const q = sw.getComponent(i, k); if (q > w) { w = q; b = si.getComponent(i, k); } } _v.fromBufferAttribute(p, i); o.applyBoneTransform(i, _v); _v.applyMatrix4(o.matrixWorld); out.push(_v.x, _v.y, _v.z); names.push(bs[b].name); }
  });
  return { P: out, names };
}
// straps across somebody lying along z: each goes the way a tight strap goes, straight between what holds it up, and down to
// the boards on either side. list: [z, which bones it lies over]
export function straps(c, bedY, list, leather, brass, over = null) {
  const B = posed(c), grp = new THREE.Group(), W = 0.032, T = 0.005;
  over?.traverse(o => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { B.P.push(p.getX(i), p.getY(i), p.getZ(i)); B.names.push('shin'); } } });
  for (const [z, re] of list) {
    let pts = []; for (let i = 0; i < B.names.length; i++) if (Math.abs(B.P[i * 3 + 2] - z) < W + 0.012 && re.test(B.names[i]) && B.P[i * 3 + 1] > bedY) pts.push([B.P[i * 3], B.P[i * 3 + 1] + 0.007]);
    if (pts.length < 6) continue; const x0 = Math.min(...pts.map(p => p[0])) - 0.045, x1 = Math.max(...pts.map(p => p[0])) + 0.045; pts.push([x0, bedY], [x1, bedY]); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const H = []; for (const p of pts) { while (H.length > 1) { const a = H[H.length - 2], b = H[H.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) H.pop(); else break; } H.push(p); }
    const P = [], I = []; H.forEach(([x, y], i) => { const a = H[Math.max(0, i - 1)], b = H[Math.min(H.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * T, ny = dx / l * T; P.push(x + nx, y + ny, z - W, x + nx, y + ny, z + W, x, y, z + W, x, y, z - W); if (i) for (let k = 0; k < 4; k++) { const q = (i - 1) * 4 + k, r = (i - 1) * 4 + (k + 1) % 4; I.push(q, r, q + 4, r, r + 4, q + 4); } });
    const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g0.setIndex(I); const g = g0.toNonIndexed(); g.computeVertexNormals(); const m = new THREE.Mesh(g, leather); m.castShadow = m.receiveShadow = true; grp.add(m);
    // the buckle, a third of the way along
    const at = x0 + (x1 - x0) * 0.62, k = H.findIndex(p => p[0] >= at), a = H[k - 1], b = H[k], u = (at - a[0]) / (b[0] - a[0] || 1), bk = new THREE.Group(); bk.position.set(at, a[1] + (b[1] - a[1]) * u + T + 0.002, z); bk.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [w, d, x, zz] of [[0.007, 0.078, -0.02, 0], [0.007, 0.078, 0.02, 0], [0.047, 0.007, 0, -0.036], [0.047, 0.007, 0, 0.036], [0.036, 0.005, 0.004, 0]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), brass); o.position.set(x, 0, zz); bk.add(o); } grp.add(bk);
  }
  return grp;
}
// a shin bound in linen from under the knee to the toes, and gold wire wound up it. climb(u): how far the wire has got
export function shins(c, linen, gold) {
  const B = posed(c, /^(body|trousers|belt)/), grp = new THREE.Group(), coils = [], b = c.bones, pos = (n) => b[n].getWorldPosition(new THREE.Vector3());
  for (const s of ['R', 'L']) {
    const K = pos('shin' + s), A = pos('foot' + s), Tt = pos('toe' + s), ax = A.clone().sub(K), L = ax.length(); ax.normalize();
    const e1 = new THREE.Vector3(1, 0, 0).addScaledVector(ax, -ax.x).normalize(), e2 = new THREE.Vector3().crossVectors(ax, e1), NT = 26, NA = 16, F = Array.from({ length: NT + 1 }, () => new Float32Array(NA));
    for (let i = 0; i < B.names.length; i++) { if (B.names[i] !== 'shin' + s && B.names[i] !== 'thigh' + s && B.names[i] !== 'foot' + s) continue; _v.set(B.P[i * 3], B.P[i * 3 + 1], B.P[i * 3 + 2]).sub(K); const u = _v.dot(ax) / L, j = Math.round((u - 0.1) / 0.92 * NT); if (j < 0 || j > NT) continue; const x = _v.dot(e1), y = _v.dot(e2), k = Math.round(Math.atan2(y, x) / 6.2832 * NA + NA) % NA; F[j][k] = Math.max(F[j][k], Math.hypot(x, y)); }
    // smooth what was measured, and keep it round: linen bridges a hollow
    let rad = F.map((r, j) => Array.from(r, (_, k) => { let m = 0; for (let q = -2; q <= 2; q++) for (let w = -1; w <= 1; w++) m = Math.max(m, F[Math.min(NT, Math.max(0, j + q))][(k + w + NA) % NA]); return m; }));
    for (let n = 0; n < 2; n++) rad = rad.map((r, j) => r.map((v, k) => (v * 2 + r[(k + 1) % NA] + r[(k + NA - 1) % NA] + rad[Math.max(0, j - 1)][k] + rad[Math.min(NT, j + 1)][k]) / 6)); rad = rad.map(r => r.map(v => (v || 0.05) + 0.004));
    const at = (u, a, off) => { const f = Math.min(NT, Math.max(0, (u - 0.1) / 0.92 * NT)), j = Math.min(NT - 1, f | 0), t = f - j, q = ((a / 6.2832 * NA) % NA + NA) % NA, k = q | 0, w = q - k, g = (jj) => rad[jj][k] * (1 - w) + rad[jj][(k + 1) % NA] * w, r = g(j) * (1 - t) + g(j + 1) * t + off; return K.clone().addScaledVector(ax, u * L).addScaledVector(e1, Math.cos(a) * r).addScaledVector(e2, Math.sin(a) * r); };
    const P = [], I = [], M = 40; for (let j = 0; j <= M; j++) for (let k = 0; k <= NA; k++) { const a = k / NA * 6.2832, u = 0.1 + j / M * 0.92, p = at(u, a, 0.0022 * ((j + k / NA * 2) % 2 < 1 ? 1 : 0)); P.push(p.x, p.y, p.z); if (j < M && k < NA) { const q = j * (NA + 1) + k; I.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, linen); m.castShadow = m.receiveShadow = true; grp.add(m);
    const turns = 13, N = 260, C = []; for (let i = 0; i <= N; i++) { const f = i / N; C.push(at(0.95 - f * 0.78, f * turns * 6.2832, 0.0052 + 0.001 * Math.sin(f * 90))); }
    const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C), N, 0.0021, 4), gold); w.castShadow = true; grp.add(w); coils.push(w);
  }
  return { group: grp, climb(u) { for (const w of coils) w.geometry.setDrawRange(0, Math.round(w.geometry.index.count / 24 * Math.max(0, Math.min(1, u))) * 24); } };
}
// linen round the head, over the eyes (cast onto the head and the hair as they were built)
export function blindfold(c, linen) {
  const s = (c.def.height * 0.125 * (c.def.build.head ?? 1)) / 0.23, O = V(c.J.head), C = [O.x, O.y + 0.082 * s, O.z + 0.004 * s], ms = atRest(c, /^head$/), NX = 48, NY = 7, P = [], I = [], ray = new THREE.Raycaster();
  c.root.updateMatrixWorld(true); const inv = c.bones.head.matrixWorld.clone().invert(); c.root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.name === 'hair') { const m = new THREE.Mesh(o.geometry, DS); m.matrixWorld.copy(inv).multiply(o.matrixWorld).premultiply(new THREE.Matrix4().makeTranslation(O)); ms.push(m); } });
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const az = i / NX * 6.2832, el = -0.2 + j / NY * 0.56 + Math.cos(az) * -0.02 + 0.03 * Math.sin(az * 2 + 1), d = V([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]); ray.set(V(C).addScaledVector(d, 0.4), d.clone().negate()); ray.far = 0.4;
    const h = ray.intersectObjects(ms, false)[0], r = (h ? 0.4 - h.distance : 0.1 * s); P.push([d, r]); if (i < NX && j < NY) { const q = j * (NX + 1) + i; I.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1); }
  }
  // pulled tight: it bridges the locks rather than following each
  const at = (j, i) => P[j * (NX + 1) + ((i % NX) + NX) % NX][1], Q = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { let m = 0; for (let k = -2; k <= 2; k++) m = Math.max(m, at(j, i + k) - Math.abs(k) * 0.002); const d = P[j * (NX + 1) + i][0], r = m + 0.004 + 0.0016 * (j % 2); Q.push(C[0] + d.x * r - O.x, C[1] + d.y * r - O.y, C[2] + d.z * r - O.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, linen); m.castShadow = m.receiveShadow = true; return hang(c, 'head', m);
}
// a thread between two things that move: set(a, b, sag), as often as they do
export function strand(mat, r = 0.0016, N = 18) {
  const p = new Float32Array((N + 1) * 9), I = [], g = new THREE.BufferGeometry(); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const q = i * 3 + k, s = i * 3 + (k + 1) % 3; I.push(q, s, q + 3, s, s + 3, q + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.castShadow = true;
  return { mesh: m, set(a, b, sag = 0) { for (let i = 0; i <= N; i++) { const f = i / N; _w.copy(a).lerp(b, f); _w.y -= Math.sin(f * Math.PI) * sag; _w.x += Math.sin(f * 9 + a.x) * 0.002; for (let k = 0; k < 3; k++) { const q = k * 2.094; p[i * 9 + k * 3] = _w.x + Math.cos(q) * r; p[i * 9 + k * 3 + 1] = _w.y + Math.sin(q) * r * 0.5; p[i * 9 + k * 3 + 2] = _w.z + Math.sin(q) * r; } } g.attributes.position.needsUpdate = true; } };
}

// where the lips are, now
export function lipsOf(c, out) { const s = (c.def.height * 0.125 * (c.def.build.head ?? 1)) / 0.23; return c.bones.head.localToWorld(out.set(0, 0.031 * s, 0.098 * s)); }
