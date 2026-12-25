// Pip's kit: surface-net sculpting, part/merge helpers, and a flat rig where every bone is a stick from a to b.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = new THREE.Color();
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const outBack = t => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
export function spring(o, target, k, d, dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { o.v += ((target - o.x) * k - o.v * d) * h; o.x += o.v * h; } return o.x; }
// shapes: {a:[x,y,z], b:[x,y,z], r, r2, c:colour, bone, k?:blend, s?:[sx,sy,sz] squash}   sizes in metres
function dist(s, x, y, z) {
  const S = s.s; let ax = s.a[0], ay = s.a[1], az = s.a[2]; const px = (x - ax) / S[0], py = (y - ay) / S[1], pz = (z - az) / S[2], bx = (s.b[0] - ax) / S[0], by = (s.b[1] - ay) / S[1], bz = (s.b[2] - az) / S[2], L = bx * bx + by * by + bz * bz, h = L ? clamp((px * bx + py * by + pz * bz) / L) : 0;
  return (Math.hypot(px - bx * h, py - by * h, pz - bz * h) - lerp(s.r, s.r2, h)) * Math.min(S[0], S[1], S[2]);
}
export function sculpt(shapes, { cell = .08, k = .12, paint } = {}) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const s of shapes) { s.b ??= s.a; s.r2 ??= s.r; s.s ??= [1, 1, 1]; s.k ??= k; for (const p of [s.a, s.b]) for (let i = 0; i < 3; i++) { const R = Math.max(s.r, s.r2) * s.s[i] + cell * 2; lo[i] = Math.min(lo[i], p[i] - R); hi[i] = Math.max(hi[i], p[i] + R); } }
  const N = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), [nx, ny, nz] = N, F = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  const field = (x, y, z) => { let d = 1e9; for (const s of shapes) { const e = dist(s, x, y, z), q = s.k; if (d > 1e8) d = e; else { const h = Math.max(q - Math.abs(d - e), 0) / q; d = Math.min(d, e) - h * h * q * .25; } } return d; };
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F[id(x, y, z)] = field(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], ix = [], E = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) E.push([i, i | b]);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const v = []; let m = 0; for (let i = 0; i < 8; i++) { const f = F[id(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]; v.push(f); if (f < 0) m |= 1 << i; } if (!m || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++; } V[id(x, y, z)] = pos.length / 3; pos.push(lo[0] + (x + sx / n) * cell, lo[1] + (y + sy / n) * cell, lo[2] + (z + sz / n) * cell); }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const f = F[id(x, y, z)] < 0; if (f !== F[id(x + 1, y, z)] < 0) quad(V[id(x, y - 1, z - 1)], V[id(x, y, z - 1)], V[id(x, y, z)], V[id(x, y - 1, z)], f); if (f !== F[id(x, y + 1, z)] < 0) quad(V[id(x - 1, y, z - 1)], V[id(x - 1, y, z)], V[id(x, y, z)], V[id(x, y, z - 1)], f); if (f !== F[id(x, y, z + 1)] < 0) quad(V[id(x - 1, y - 1, z)], V[id(x, y - 1, z)], V[id(x, y, z)], V[id(x - 1, y, z)], f); }
  const n = pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), h = cell * .5;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx = field(x + h, y, z) - field(x - h, y, z), gy = field(x, y + h, z) - field(x, y - h, z), gz = field(x, y, z + h) - field(x, y, z - h), l = Math.hypot(gx, gy, gz) || 1; nor.set([gx / l, gy / l, gz / l], i * 3);
    let best = 1e9, bs = shapes[0]; const W = {}; for (const s of shapes) { const d = dist(s, x, y, z); if (d < best) { best = d; bs = s; } const w = Math.exp(-Math.max(0, d) / (s.soft || .07)); if (s.bone != null) W[s.bone] = Math.max(W[s.bone] || 0, w); }
    C.set(bs.c ?? 0xffffff); paint?.(C, x, y, z, bs); col.set([C.r, C.g, C.b], i * 3); const top = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4), T = top.reduce((s, e) => s + e[1], 0) || 1; top.forEach(([b, w], j) => { si[i * 4 + j] = +b; sw[i * 4 + j] = w / T; });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(ix); return g;
}
export function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, bend, flat = false, face = false } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone(); const a = g.attributes.position; if (bend) { const v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); bend(v); a.setXYZ(i, v.x, v.y, v.z); } } if (flat || bend) g.computeVertexNormals();
  const n = a.count, col = new Float32Array(n * 3); if (typeof color !== 'function') C.set(color); if (face && typeof color === 'function') for (let i = 0; i < n; i += 3) { color(C, (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3, (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3, (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3); for (let k = 0; k < 3; k++) col.set([C.r, C.g, C.b], (i + k) * 3); }   // one flat colour per triangle: crisp painted edges
  else for (let i = 0; i < n; i++) { if (typeof color === 'function') color(C, a.getX(i), a.getY(i), a.getZ(i)); col.set([C.r, C.g, C.b], i * 3); }
  const S = Array.isArray(s) ? s : [s, s, s]; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...S))); if (S[0] * S[1] * S[2] < 0) { const q = g.attributes.position; for (const k of ['position', 'normal']) { const A = g.attributes[k]; for (let i = 0; i < q.count; i += 3) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); A.setXYZ(i, A.getX(i + 1), A.getY(i + 1), A.getZ(i + 1)); A.setXYZ(i + 1, x, y, z); } } }
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
export const merge = l => mergeGeometries(l, false), sph = (r, w = 14, h = 9, ...a) => new THREE.SphereGeometry(r, w, h, ...a), cyl = (a, b, h, n = 12, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tor = (R, r, a = 6, b = 16, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc), lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
export function taper(pts, rad, seg = 12, n = 7) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, n), a = g.attributes.position, p = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, p); const r = Math.max(.002, rad(i / seg)); for (let j = 0; j <= n; j++) { const k = i * (n + 1) + j; q.fromBufferAttribute(a, k).sub(p).multiplyScalar(r).add(p); a.setXYZ(k, q.x, q.y, q.z); } } g.computeVertexNormals(); return g; }
let mine = null; export function figure(G) { try { if (G.art.has?.('figure')) return G.art.material('figure'); } catch { } return mine ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); }
// Sticks: each bone lies from a to b with its front towards f. No parents: whoever poses decides where both ends are, so joints meet by construction.
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
export function stickQ(q, a, b, f) { Y.subVectors(a, b).normalize(); X.crossVectors(Y, f); if (X.lengthSq() < 1e-8) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y); return q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); }
export class Sticks {
  constructor(geo, mat, bind) {   // bind: {name: [a, b, f]} in the order of the bone numbers used while sculpting
    this.names = Object.keys(bind); this.i = {}; this.bones = this.names.map((n, i) => { this.i[n] = i; const o = new THREE.Bone(), [a, b, f] = bind[n]; o.position.set(...a); stickQ(o.quaternion, o.position, new THREE.Vector3(...b), new THREE.Vector3(...(f || [0, 0, 1]))); return o; });
    this.mesh = new THREE.SkinnedMesh(geo, mat); for (const b of this.bones) this.mesh.add(b); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(this.bones)); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  set(n, a, b, f) { const o = this.bones[this.i[n]]; o.position.copy(a); stickQ(o.quaternion, a, b, f); return o; }
}
// Two-bone joint: where the knee goes between a and c, bending towards `pole`. c is pulled in if it is out of reach.
const d0 = new THREE.Vector3(), p0 = new THREE.Vector3();
export function knee(out, a, c, l1, l2, pole) { d0.subVectors(c, a); let L = d0.length(); const max = (l1 + l2) * .9995; if (L > max) { c.copy(a).addScaledVector(d0, max / L); L = max; } d0.normalize(); L = Math.max(L, Math.abs(l1 - l2) + .001); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); p0.copy(pole).addScaledVector(d0, -pole.dot(d0)); if (p0.lengthSq() < 1e-6) p0.set(0, 0, 1); p0.normalize(); return out.copy(a).addScaledVector(d0, x).addScaledVector(p0, h); }
// Rigid parts for a stick rig: list of [bone, geometry in stick space (from 0 down to -length, front +z)]
export function rigidGeo(bind, list) {
  const names = Object.keys(bind), q = new THREE.Quaternion(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), A = new THREE.Vector3(), B = new THREE.Vector3(), F = new THREE.Vector3();
  return merge(list.map(([n, g]) => { const [a, b, f] = bind[n], i = names.indexOf(n), c = g.attributes.position.count; A.set(...a); stickQ(q, A, B.set(...b), F.set(...(f || [0, 0, 1]))); g.applyMatrix4(m.compose(A, q, one)); const s = new Uint16Array(c * 4), w = new Float32Array(c * 4); for (let k = 0; k < c; k++) { s[k * 4] = i; w[k * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(s, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g; }));
}

// Cracks for a white top, so speed can be read on it: thin strips along a jittered hexagon net, flat on y = .03. keep(x, z) says where there is crust.
export function cracks(w, l, keep, { cell = 3.2, wide = .16, seed = 1, col = 0x9b918d } = {}) {
  const r = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + seed) * 43758.5; return s - Math.floor(s) - .5; }, P = [], at = (i, j) => { const o = (j & 1) * .5; return [((i + o) * 1 + r(i, j, 1) * .55) * cell, (j * .58 + r(i, j, 2) * .3) * cell]; }, nx = Math.ceil(w / cell / 2) + 1, nz = Math.ceil(l / cell / 1.16) + 1;
  const strip = (a, b, q) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, ox = dz / L * wide * q, oz = -dx / L * wide * q, m = [(a[0] + b[0]) / 2 + r(a[0], b[1], 3) * .7, (a[1] + b[1]) / 2 + r(a[1], b[0], 4) * .7]; if (!keep(a[0], a[1]) || !keep(b[0], b[1]) || !keep(m[0], m[1])) return; for (const [u, v] of [[a, m], [m, b]]) { const t = [[u[0] - ox, u[1] - oz], [u[0] + ox, u[1] + oz], [v[0] + ox, v[1] + oz], [v[0] - ox, v[1] - oz]]; for (const k of [0, 1, 2, 0, 2, 3]) P.push(t[k][0], .03, t[k][1]); } };
  for (let j = -nz; j <= nz; j++) for (let i = -nx; i <= nx; i++) { const a = at(i, j), o = j & 1; if (r(i, j, 5) < .32) strip(a, at(i + o, j + 1), .5 + r(i, j, 6)); if (r(i, j, 7) < .32) strip(a, at(i + o - 1, j + 1), .5 + r(i, j, 8)); if (r(i, j, 9) < -.15) strip(a, at(i + 1, j), .5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return part(g, col);
}
