// The small wares of the Way-House, and what stands them up: jars and cups thrown on a wheel, staffs, cords, the small
// town and kiln on the floor, the hearth's cover. Plain painted clay, baked into one batch (vertex colours).

import * as THREE from 'three';
import { TAU, clamp01, noise3 } from '../../../core/math.js';

const col = (h) => new THREE.Color(h);
export const CLAY = { cream: col('#dccbab'), sand: col('#cdb38c'), ochre: col('#c0955a'), terra: col('#a8623f'), rose: col('#c1907f'), teal: col('#4f8f89'), deep: col('#2f6a68'), umber: col('#6c4c37'), dark: col('#3b2c23'), ash: col('#8d857a'), bone: col('#e6dcc8'), wood: col('#7a5a40') };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();

export class Ware {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; }
  /** g: geometry (thrown away); at [x, y, z]; turn yaw or [x, y, z] (YXZ); s scale; paint: a colour, or (p, n, out) in the piece's own frame. */
  add(g, at, turn = 0, s = 1, paint = CLAY.sand, mottle = 0.14) {
    if (!g.attributes.normal) g.computeVertexNormals();
    if (typeof turn === 'number') _e.set(0, turn, 0, 'YXZ'); else _e.set(turn[0], turn[1], turn[2], 'YXZ');
    _q.setFromEuler(_e); _m.compose(_p.set(at[0], at[1], at[2]), _q, typeof s === 'number' ? _s.set(s, s, s) : _s.set(s[0], s[1], s[2]));
    const P = g.attributes.position, N = g.attributes.normal, b = this.pos.length / 3, n = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
      if (typeof paint === 'function') paint(_v, n, _c); else _c.copy(paint);
      const k = 1 - mottle / 2 + mottle * noise3(_v.x * 9 + at[0], _v.y * 9, _v.z * 9 + at[2]); _c.multiplyScalar(k * (n.y < -0.4 ? 0.75 : 1));
      _v.applyMatrix4(_m); n.applyQuaternion(_q); this.pos.push(_v.x, _v.y, _v.z); this.nor.push(n.x, n.y, n.z); this.col.push(_c.r, _c.g, _c.b);
    }
    if (g.index) for (const i of g.index.array) this.idx.push(i + b); else for (let i = 0; i < P.count; i++) this.idx.push(i + b);
    g.dispose(); return this;
  }
  geometry() { const it = this.made(); let d; do d = it.next(); while (!d.done); return d.value; }
  /** The same, an attribute at a time. */
  *made() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); yield; g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); yield; g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); yield;
    g.setIndex(new THREE.BufferAttribute(this.pos.length / 3 > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1)); yield; g.computeBoundingSphere(); return g;
  }
}
export const lathe = (prof, n = 14) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), n);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
/** A stick from a to b. */
export function stick(w, a, b, r0, r1, paint, n = 6) {
  const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.translate(0, L / 2, 0);
  const yaw = Math.atan2(d.x, d.z), tilt = Math.acos(d.y / L); return w.add(g, a, [tilt, yaw, 0], 1, paint);
}

// ------------------------------------------------------------------ what they carried
export const JARS_PROF = {
  tall: [[0, 0], [0.1, 0], [0.15, 0.07], [0.185, 0.2], [0.18, 0.33], [0.13, 0.43], [0.085, 0.48], [0.092, 0.52], [0.075, 0.52], [0.065, 0.48], [0.06, 0.42]],
  squat: [[0, 0], [0.13, 0], [0.2, 0.06], [0.235, 0.17], [0.21, 0.27], [0.14, 0.33], [0.12, 0.345], [0.135, 0.375], [0.115, 0.375], [0.1, 0.33]],
  flask: [[0, 0], [0.08, 0], [0.13, 0.05], [0.145, 0.13], [0.11, 0.22], [0.045, 0.28], [0.04, 0.36], [0.055, 0.385], [0.042, 0.385], [0.03, 0.34]],
  store: [[0, 0], [0.24, 0], [0.33, 0.14], [0.4, 0.42], [0.39, 0.72], [0.29, 0.94], [0.22, 1.0], [0.245, 1.06], [0.2, 1.06], [0.18, 0.98], [0.17, 0.9]],
  cup: [[0, 0], [0.034, 0], [0.048, 0.014], [0.054, 0.055], [0.056, 0.08], [0.049, 0.08], [0.045, 0.055], [0.036, 0.02], [0, 0.016]],
  bowl: [[0, 0], [0.05, 0], [0.09, 0.02], [0.125, 0.065], [0.118, 0.07], [0.08, 0.03], [0, 0.018]],
};
/** A jar's paint: a body, a glaze run down from the shoulder, a band of slip, the mouth dark. */
export const glazed = (body, glaze, H, o = {}) => (p, n, c) => {
  const a = Math.atan2(p.x, p.z), y = p.y / H, inside = p.x * n.x + p.z * n.z < -0.01;
  c.copy(body); if (glaze && y > (o.from ?? 0.52) + 0.05 * Math.sin(a * 5 + H * 40)) c.copy(glaze);
  if (o.band && Math.abs(y - o.band) < 0.035) c.copy(CLAY.bone);
  if (inside) c.multiplyScalar(0.35);
};
/** The hearth's cover: a bell of thick clay with a loop to lift it by, sooted inside. */
export function coverGeo() {
  const w = new Ware(), H = 0.46;
  w.add(lathe([[0.46, 0], [0.45, 0.03], [0.4, 0.2], [0.31, 0.36], [0.17, 0.445], [0, H]], 26), [0, 0, 0], 0, 1, (p, n, c) => { c.copy(CLAY.terra); const y = p.y / H; if (y > 0.06 && y < 0.13) c.copy(CLAY.bone); if (y > 0.6) c.lerp(CLAY.umber, 0.3); });
  w.add(lathe([[0.415, 0.0], [0.4, 0.05], [0.35, 0.2], [0.26, 0.33], [0, 0.4]].reverse(), 22), [0, 0, 0], 0, 1, CLAY.dark);
  w.add(lathe([[0.46, 0.001], [0.415, 0.001]], 26), [0, 0, 0], 0, 1, CLAY.umber);
  w.add(new THREE.TorusGeometry(0.085, 0.024, 6, 12, Math.PI), [0, H - 0.02, 0], 0.4, 1, CLAY.umber);
  return w.geometry();
}
/** One of the floor's small jars, one unit tall. */
export function smallJarGeo() { const w = new Ware(); w.add(lathe([[0, 0], [0.24, 0], [0.4, 0.2], [0.42, 0.5], [0.26, 0.8], [0.22, 0.88], [0.27, 1], [0.17, 1], [0.13, 0.8]], 8), [0, 0, 0], 0, 1, (p, n, c) => { c.copy(p.y > 0.42 ? CLAY.teal : CLAY.sand); if (p.x * n.x + p.z * n.z < 0) c.copy(CLAY.dark); if (Math.abs(p.y - 0.5) < 0.04) c.copy(CLAY.bone); }, 0.2); return w.geometry(); }
/** A jar in its cords, hung from the peg it swings on (the peg at 0). */
export function hungGeo() {
  const w = new Ware(), H = 0.52, y = -1.02;
  w.add(lathe(JARS_PROF.tall, 14), [0, y, 0], 0, 1, glazed(CLAY.ochre, CLAY.teal, H, { band: 0.42 }));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, x = Math.cos(a), z = Math.sin(a); stick(w, [0, -0.04, 0], [x * 0.1, y + 0.47, z * 0.1], 0.006, 0.006, CLAY.umber, 4); stick(w, [x * 0.1, y + 0.47, z * 0.1], [x * 0.19, y + 0.2, z * 0.19], 0.006, 0.006, CLAY.umber, 4); stick(w, [x * 0.19, y + 0.2, z * 0.19], [x * 0.11, y - 0.01, z * 0.11], 0.006, 0.006, CLAY.umber, 4); }
  w.add(new THREE.TorusGeometry(0.19, 0.007, 4, 16), [0, y + 0.2, 0], [Math.PI / 2, 0, 0], 1, CLAY.umber);
  return w.geometry();
}
void clamp01;
