/* FIGURES: a sculpted body on disk, and as something to draw. A body is a few groups of triangles, one for each material, skinned to skeleton.js.
   tools/sculpt makes the files; kit.js makes the same thing in memory for people nobody has sculpted yet. In a file every list is base64:
     { height, rest: { joint: [x,y,z] }, eye: { r }, groups: [{ name, mat, n: vertices, box: [x,y,z,size], pos u16x3, nor i8x2, col u8x3, si u8x4, sw u8x4,
       idx: { "1": u16, "2": u16 }, morph: { jaw: { s, i: u16, d: i8x3 } } }], cloth: [{ name, mat, pin, nx, ny, rest, hold }] }
   Detail: 0 close, 1 play, 2 far. The points of 2 are the first of the points of 1, which are the first of the points of 0: "close" is a second file with the rest. */
import * as THREE from 'three';
const bytes = s => { if (typeof s !== 'string') return s; const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
const u16 = s => { const b = bytes(s); return b instanceof Uint8Array && typeof s === 'string' ? new Uint16Array(b.buffer, 0, b.length >> 1) : b; }, i8 = s => { const b = bytes(s); return b instanceof Uint8Array ? new Int8Array(b.buffer, b.byteOffset, b.length) : b; };
const cat = (a, b) => { if (!b) return a; const o = new a.constructor(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
/* one group, unpacked: plain numbers at sculpt height */
export function unpack(g, more) {
  if (g.raw) return g.raw; const n = g.n + (more ? more.n : 0), P = cat(u16(g.pos), more && u16(more.pos)), N = cat(i8(g.nor), more && i8(more.nor)), C = cat(bytes(g.col), more && bytes(more.col)), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Uint16Array(n * 3), [x, y, z, s] = g.box;
  for (let i = 0; i < n; i++) { pos[i * 3] = x + P[i * 3] / 65535 * s; pos[i * 3 + 1] = y + P[i * 3 + 1] / 65535 * s; pos[i * 3 + 2] = z + P[i * 3 + 2] / 65535 * s; let a = N[i * 2] / 127, b = N[i * 2 + 1] / 127; const c = 1 - Math.abs(a) - Math.abs(b); if (c < 0) { const t = a; a = (1 - Math.abs(b)) * (a < 0 ? -1 : 1); b = (1 - Math.abs(t)) * (b < 0 ? -1 : 1); } const l = Math.hypot(a, b, c) || 1; nor[i * 3] = a / l; nor[i * 3 + 1] = b / l; nor[i * 3 + 2] = c / l; for (let k = 0; k < 3; k++) { const v = C[i * 3 + k] / 255; col[i * 3 + k] = v * v * 65535; } }
  const morph = {}; for (const m in g.morph || {}) { const parts = [g.morph[m], more && more.morph && more.morph[m]].filter(Boolean), d = morph[m] = new Float32Array(n * 3); for (const q of parts) { const I = u16(q.i), D = i8(q.d); for (let i = 0; i < I.length; i++) for (let k = 0; k < 3; k++) d[I[i] * 3 + k] = D[i * 3 + k] / 127 * q.s; } }
  return { n, pos, nor, col, si: cat(bytes(g.si), more && bytes(more.si)), sw: cat(bytes(g.sw), more && bytes(more.sw)), idx: Object.fromEntries([...Object.entries(g.idx), ...(more ? Object.entries(more.idx) : [])].map(([k, v]) => [k, u16(v)])), morph };
}
/* what is drawn: one geometry for each group at one detail, shared by everybody with this body */
export function geometry(raw, lod) {
  const idx = raw.idx[lod] || raw.idx[1] || raw.idx[2] || raw.idx[0]; if (!idx.length) return null; let top = 0; for (let i = 0; i < idx.length; i++) if (idx[i] > top) top = idx[i]; const n = top + 1, g = new THREE.BufferGeometry(), at = (a, k, norm) => new THREE.BufferAttribute(a.subarray(0, n * k), k, norm);
  g.setAttribute('position', at(raw.pos, 3)); g.setAttribute('normal', at(raw.nor, 3)); g.setAttribute('color', at(raw.col, 3, true)); g.setAttribute('skinIndex', at(raw.si, 4)); g.setAttribute('skinWeight', at(raw.sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const names = lod < 2 ? Object.keys(raw.morph || {}) : []; if (names.length) {
    g.morphTargetsRelative = true; g.userData.morph = names; const base = shade(raw.pos, idx, n); g.morphAttributes.position = names.map(m => new THREE.BufferAttribute(raw.morph[m].subarray(0, n * 3), 3)); g.morphAttributes.normal = names.map(m => { const p = raw.pos.slice(0, n * 3), d = raw.morph[m]; for (let i = 0; i < p.length; i++) p[i] += d[i]; const t = shade(p, idx, n); for (let i = 0; i < t.length; i++) t[i] = Math.abs(d[i - i % 3]) + Math.abs(d[i - i % 3 + 1]) + Math.abs(d[i - i % 3 + 2]) > 1e-6 || Math.abs(t[i] - base[i]) > 1e-3 ? t[i] - base[i] : 0; return new THREE.BufferAttribute(t, 3); });
  }
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7); return g;
}
/* smooth normals from triangles alone */
export function shade(p, idx, n) {
  const o = new Float32Array(n * 3); for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; o[a] += x; o[a + 1] += y; o[a + 2] += z; o[b] += x; o[b + 1] += y; o[b + 2] += z; o[c] += x; o[c + 1] += y; o[c + 2] += z; }
  for (let i = 0; i < o.length; i += 3) { const l = Math.sqrt(o[i] * o[i] + o[i + 1] * o[i + 1] + o[i + 2] * o[i + 2]) || 1; o[i] /= l; o[i + 1] /= l; o[i + 2] /= l; } return o;
}
/* a body that several people may wear at once */
export class Body {
  constructor(file, name) { this.name = name; this.height = file.height || 1.86; this.rest = file.rest || null; this.cloth = file.cloth || []; this.file = file; this.groups = file.groups.map(g => ({ name: g.name, mat: g.mat, far: g.far, shadow: g.shadow, when: g.when, raw: unpack(g), geo: {} })); this.close = false; this.shapes = [...new Set(this.groups.flatMap(g => Object.keys(g.raw.morph || {})))]; }
  /* the rest of the points, for when somebody comes near */
  detail(more) { const by = Object.fromEntries(more.groups.map(g => [g.name, g])); this.file.groups.forEach((g, i) => { if (by[g.name]) { const s = this.groups[i]; s.raw = unpack(g, by[g.name]); s.geo[0] = undefined; } }); this.close = true; }
  geo(i, lod) { const g = this.groups[i]; if (lod === 0 && !this.close) lod = 1; if (g.geo[lod] === undefined) g.geo[lod] = geometry(g.raw, lod); return g.geo[lod]; }
}
