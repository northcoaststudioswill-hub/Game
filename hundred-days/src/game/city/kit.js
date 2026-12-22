/**
 * The builder's kit: writes shapes straight into a few big vertex buffers, one per part of town, so the
 * whole district is a handful of draws. A shape is written with the current transform and the current
 * finish (surface layer, tint, roughness, metalness, sway, decline code, fade id).
 *
 *   k.use(F.brick)                 pick a finish        k.at(x, y, z, ry, () => ...)  build in a local frame
 *   k.box(...) k.rbox(...)         plain / bevelled     k.lathe(...) k.tube(...)      turned and bent parts
 *   k.gear(...) k.extrude(...)     cut parts            k.mould(...)                  a profile run along x
 *   k.quad(...)                    one face
 */
import * as THREE from 'three';
import { L } from './surfaces.js';

export const SHADOW_LAYER = 1, BODY_SHADOW = 2; // drawn into the shadow map only: the city, and people

const f = (l, c, r = 0.85, m = 0) => ({ l, c, r, m });
/** Finishes. */
export const F = {
  stone: f(L.ASHLAR, '#b9ab93'), trim: f(L.PAINT, '#bcae95', 0.88), rubble: f(L.RUBBLE, '#a89a85'), dark: f(L.ASHLAR, '#857a6d'), slab: f(L.PAINT, '#988c7b', 0.9),
  plaster: f(L.PLASTER, '#cbb896', 0.93), brick: f(L.BRICK, '#a5654d', 0.88), plank: f(L.PLANK, '#73543e', 0.75), wood: f(L.WOOD, '#73503a', 0.68), darkwood: f(L.WOOD, '#4b3122', 0.6), pale: f(L.WOOD, '#b08d5e', 0.7), timber: f(L.WOOD, '#54402f', 0.78),
  slate: f(L.SLATE, '#5b6880', 0.62), tile: f(L.TILE, '#b2634a', 0.8), lead: f(L.PAINT, '#6d747c', 0.55, 0.25), verdigris: f(L.PAINT, '#6da08c', 0.62, 0.35), copper: f(L.PAINT, '#b06a45', 0.36, 0.85),
  brass: f(L.PAINT, '#c89b52', 0.3, 0.9), oldbrass: f(L.PAINT, '#957242', 0.46, 0.82), engraved: f(L.ENGRAVED, '#b98d4a', 0.36, 0.86), iron: f(L.PAINT, '#41403f', 0.5, 0.65), steel: f(L.PAINT, '#7f858a', 0.38, 0.8), gun: f(L.PAINT, '#4c555e', 0.45, 0.55),
  paint: f(L.PAINT, '#bcbcbc', 0.55), cloth: f(L.CLOTH, '#bfb297', 0.95), porcelain: f(L.PAINT, '#ece5da', 0.22), black: f(L.PAINT, '#1d1814', 0.95), soil: f(L.PLASTER, '#4b382b', 1), glass: f(L.PAINT, '#8fa8a6', 0.12, 0),
  pane: f(L.PANE, '#bcbcbc', 0.14), shop: f(L.SHOP, '#bcbcbc', 0.2), sign: f(L.SIGN, '#bcbcbc', 0.5), paper: f(L.PAPER, '#bcbcbc', 0.95), dial: f(L.DIAL, '#bcbcbc', 0.5), white: f(L.PAINT, '#cdc5b4', 0.75),
};
export const tint = (base, c, o) => ({ ...base, c, ...o });
/** Decline codes: gone once the city has declined past t, or only there from t on (0..1). */
export const until = (t) => 1 + Math.round(t * 126);
export const from = (t) => 128 + Math.round(t * 127);

const rgbCache = new Map(), tmpC = new THREE.Color();
function rgb(c) {
  let v = rgbCache.get(c);
  if (!v) { tmpC.set(c); const h = tmpC.getHex(THREE.SRGBColorSpace); v = [h >> 16, (h >> 8) & 255, h & 255]; rgbCache.set(c, v); }
  return v;
}

class Bin {
  constructor(size = 4096) {
    this.n = 0; this.ni = 0; this.nf = 0; this.ns = 0; this.cap = size;
    this.pos = new Float32Array(size * 3); this.uv = new Float32Array(size * 2);
    this.nrm = new Int8Array(size * 4); this.col = new Uint8Array(size * 4); this.mat = new Uint8Array(size * 4); this.fx = new Uint8Array(size * 4);
    this.idx = new Uint32Array(size * 2); this.sh = new Uint32Array(size * 2); this.idf = new Uint32Array(size);
  }
  grow() {
    this.cap *= 2;
    for (const [key, s] of [['pos', 3], ['uv', 2], ['nrm', 4], ['col', 4], ['mat', 4], ['fx', 4]]) { const a = this[key], b = new a.constructor(this.cap * s); b.set(a); this[key] = b; }
  }
  see(a, b, c) {
    if (this.mat[a * 4 + 3]) { // belongs to something that can fade
      if (this.nf + 3 > this.idf.length) { const b2 = new Uint32Array(this.idf.length * 2); b2.set(this.idf); this.idf = b2; }
      this.idf[this.nf++] = a; this.idf[this.nf++] = b; this.idf[this.nf++] = c; return;
    }
    if (this.ni + 3 > this.idx.length) { const b2 = new Uint32Array(this.idx.length * 2); b2.set(this.idx); this.idx = b2; }
    this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c;
  }
  tri(a, b, c, cast, seen = true) {
    if (seen) this.see(a, b, c); if (!cast) return;
    if (this.ns + 3 > this.sh.length) { const b2 = new Uint32Array(this.sh.length * 2); b2.set(this.sh); this.sh = b2; }
    this.sh[this.ns++] = a; this.sh[this.ns++] = b; this.sh[this.ns++] = c;
  }
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), SC = new THREE.Vector3(1, 1, 1);
export const frame = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));

export class Kit {
  constructor() {
    this.bins = new Map(); this.stack = []; this.m = new THREE.Matrix4();
    this.chunk = null; this.prop = 0; this.cast = true; this.sway = 0; this.life = 0; this.glow = 0; this.lit = 0; this.uo = 0; this.lite = false; this.ghost = false;
    this.use(F.stone); this._frame();
  }
  use(fin, c) { this.fin = fin; this.rgb = rgb(c || fin.c); this.b2 = [fin.l, Math.round(fin.r * 255), Math.round(fin.m * 255)]; return this; }
  /** Temporarily set fields (prop, cast, sway, life, glow, lit, chunk). */
  with(o, fn) { const was = {}; for (const q in o) { was[q] = this[q]; this[q] = o[q]; } fn(); for (const q in was) this[q] = was[q]; return this; }
  /** The look casts no shadow of its own; `shadow` draws a plain stand-in that does. */
  cheap(shadow, look) { this.with({ cast: true, ghost: true }, shadow); return this.with({ cast: false }, look); }
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    this.stack.push(this.m.clone());
    SC.set(1, 1, 1); if (typeof s === 'number') SC.setScalar(s); else SC.set(...s);
    this.m.multiply(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), SC)); this._frame();
    fn(this);
    this.m = this.stack.pop(); this._frame();
    return this;
  }
  _frame() {
    const e = this.m.elements, d = this.m.determinant(); this.flipped = d < 0;
    // rows of the inverse transpose, unnormalised
    this.nm = [e[5] * e[10] - e[6] * e[9], e[6] * e[8] - e[4] * e[10], e[4] * e[9] - e[5] * e[8], e[9] * e[2] - e[10] * e[1], e[10] * e[0] - e[8] * e[2], e[8] * e[1] - e[9] * e[0], e[1] * e[6] - e[2] * e[5], e[2] * e[4] - e[0] * e[6], e[0] * e[5] - e[1] * e[4]];
    this.bin = null;
  }
  /** World point of a local one. */
  world(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }
  _bin() {
    const e = this.m.elements, x = e[12], z = e[14];
    let c = this.chunk;
    if (!c) { const r = Math.hypot(x, z); c = r < 10 ? 'mid' : r < 29 ? 'q' + ((Math.floor(Math.atan2(z, x) / (Math.PI / 2)) + 4) % 4) : 's' + ((Math.round(Math.atan2(z, x) / (Math.PI / 2)) + 4) % 4); }
    const key = c;
    this.bin = this.bins.get(key);
    if (!this.bin) this.bins.set(key, (this.bin = new Bin()));
    this.binKey = this.prop + '|' + this.chunk;
    return this.bin;
  }
  v(x, y, z, nx, ny, nz, u, w) {
    const b = this.bin, i = b.n; if (i >= b.cap) b.grow();
    const e = this.m.elements, n = this.nm;
    b.pos[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; b.pos[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; b.pos[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    const a = n[0] * nx + n[3] * ny + n[6] * nz, c = n[1] * nx + n[4] * ny + n[7] * nz, d = n[2] * nx + n[5] * ny + n[8] * nz, s = 127 / (Math.hypot(a, c, d) || 1), j = i * 4;
    const fl = this.flipped ? -s : s;
    b.nrm[j] = a * fl; b.nrm[j + 1] = c * fl; b.nrm[j + 2] = d * fl;
    b.uv[i * 2] = u; b.uv[i * 2 + 1] = w;
    b.col[j] = this.rgb[0]; b.col[j + 1] = this.rgb[1]; b.col[j + 2] = this.rgb[2]; b.col[j + 3] = 255;
    b.mat[j] = this.b2[0]; b.mat[j + 1] = this.b2[1]; b.mat[j + 2] = this.b2[2]; b.mat[j + 3] = this.prop;
    b.fx[j] = this.glow; b.fx[j + 1] = this.lit; b.fx[j + 2] = this.sway; b.fx[j + 3] = this.life;
    b.n++;
    return i;
  }
  begin() { if (!this.bin || this.binKey !== this.prop + '|' + this.chunk) this._bin(); return this.bin; }
  t(a, b, c) { if (this.flipped) this.bin.tri(a, c, b, this.cast, !this.ghost); else this.bin.tri(a, b, c, this.cast, !this.ghost); }

  /** Four corners, counter-clockwise from the outside; uv [[u,v] x4] or measured in metres along the edges. */
  quad(a, b, c, d, uv, n) {
    this.begin();
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    const nx = n ? n[0] : uy * vz - uz * vy || 0, ny = n ? n[1] : uz * vx - ux * vz, nz = n ? n[2] : ux * vy - uy * vx;
    let q = uv;
    if (!q) { const U = Math.hypot(ux, uy, uz), V = Math.hypot(vx, vy, vz), o = this.uo + a[0] + a[2]; q = [[o, a[1]], [o + U, a[1]], [o + U, a[1] + V], [o, a[1] + V]]; }
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, q[0][0], q[0][1]); this.v(b[0], b[1], b[2], nx, ny, nz, q[1][0], q[1][1]); this.v(c[0], c[1], c[2], nx, ny, nz, q[2][0], q[2][1]); this.v(d[0], d[1], d[2], nx, ny, nz, q[3][0], q[3][1]);
    this.t(i, i + 1, i + 2); this.t(i, i + 2, i + 3);
    return this;
  }
  tri3(a, b, c, uv) {
    this.begin();
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, side = Math.abs(nx) > Math.abs(nz);
    const q = uv || [a, b, c].map((p) => [side ? p[2] : p[0], p[1]]);
    const i = this.v(...a, nx, ny, nz, ...q[0]); this.v(...b, nx, ny, nz, ...q[1]); this.v(...c, nx, ny, nz, ...q[2]); this.t(i, i + 1, i + 2);
    return this;
  }
  /** Upright picture of w x h centred on (x, y) facing +z; uv rectangle [u0, v0, u1, v1]. */
  card(x, y, z, w, h, r = [0, 0, 1, 1]) { const X = w / 2, Y = h / 2; return this.quad([x - X, y - Y, z], [x + X, y - Y, z], [x + X, y + Y, z], [x - X, y + Y, z], [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); }

  /** Centre, size. faces: which sides to write out of 'lrbtfk' (left, right, bottom, top, front, back). */
  box(x, y, z, w, h, d, faces = 'lrtfk') {
    this.begin();
    const X = w / 2, Y = h / 2, Z = d / 2, wood = this.fin.l === L.WOOD, o = wood ? x * 1.7 + y * 2.3 + z * 1.1 : this.uo, big = Math.max(w, h, d);
    const face = (pts, n, uv) => { let i0; for (let k = 0; k < 4; k++) { const p = pts[k], i = this.v(x + p[0], y + p[1], z + p[2], n[0], n[1], n[2], uv[k][0], uv[k][1]); if (!k) i0 = i; } this.t(i0, i0 + 1, i0 + 2); this.t(i0, i0 + 2, i0 + 3); };
    // wood grain follows the longest side
    const uv = (pts, a, b, s) => { const swap = wood && ([w, h, d][b] === big) && ([w, h, d][a] !== big); return pts.map((p) => { const U = s * p[a] + [x, y, z][a] + o, V = p[b] + [x, y, z][b]; return swap ? [V + o, U] : [U, V]; }); };
    for (const q of faces) {
      if (q === 'f') { const p = [[-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z]]; face(p, [0, 0, 1], uv(p, 0, 1, 1)); }
      else if (q === 'k') { const p = [[X, -Y, -Z], [-X, -Y, -Z], [-X, Y, -Z], [X, Y, -Z]]; face(p, [0, 0, -1], uv(p, 0, 1, -1)); }
      else if (q === 'r') { const p = [[X, -Y, Z], [X, -Y, -Z], [X, Y, -Z], [X, Y, Z]]; face(p, [1, 0, 0], uv(p, 2, 1, -1)); }
      else if (q === 'l') { const p = [[-X, -Y, -Z], [-X, -Y, Z], [-X, Y, Z], [-X, Y, -Z]]; face(p, [-1, 0, 0], uv(p, 2, 1, 1)); }
      else if (q === 't') { const p = [[-X, Y, Z], [X, Y, Z], [X, Y, -Z], [-X, Y, -Z]]; face(p, [0, 1, 0], uv(p, 0, 2, 1)); }
      else { const p = [[-X, -Y, -Z], [X, -Y, -Z], [X, -Y, Z], [-X, -Y, Z]]; face(p, [0, -1, 0], uv(p, 0, 2, 1)); }
    }
    return this;
  }
  /** Box fixed to a wall: chamfered round its face, no back. */
  fbox(x, y, z, w, h, d, c = 0.015) {
    if (this.lite) return this.box(x, y, z, w, h, d, 'lrtf');
    this.begin(); c = Math.min(c, w * 0.4, h * 0.4, d * 0.9);
    const X = w / 2, Y = h / 2, F1 = z + d / 2, F0 = F1 - c, K = z - d / 2, wood = this.fin.l === L.WOOD, o = wood ? x * 1.7 + y * 2.3 : this.uo, sw = wood && h > w, E1 = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const U = (a, b) => (sw ? [b + o, a] : [a + o, b]), I = ([a, b]) => [a - Math.sign(a) * c, b - Math.sign(b) * c];
    const put = (pts, n) => { let i0; pts.forEach((q, i) => { const j = this.v(x + q[0], y + q[1], q[2], n[0], n[1], n[2], ...U(x + q[0] + (n[0] ? q[2] - F1 : 0), y + q[1] + (n[1] ? q[2] - F1 : 0))); if (!i) i0 = j; }); this.t(i0, i0 + 1, i0 + 2); this.t(i0, i0 + 2, i0 + 3); };
    put(E1.map((q) => [...I(q), F1]), [0, 0, 1]);
    for (let i = 0; i < 4; i++) { const a = E1[i], b = E1[(i + 1) % 4], n = N[i], ia = I(a), ib = I(b); put([[...a, F0], [...b, F0], [...ib, F1], [...ia, F1]], [n[0], n[1], 1]); put([[...a, K], [...b, K], [...b, F0], [...a, F0]], [n[0], n[1], 0]); }
    return this;
  }
  /** Box with chamfered edges that catch the light. */
  rbox(x, y, z, w, h, d, c = 0.012, bottom = false) {
    if (this.lite) return this.box(x, y, z, w, h, d, bottom ? 'lrtfkb' : 'lrtfk');
    if (this.cast && w + h + d - Math.max(w, h, d) - Math.min(w, h, d) < 0.055) return this.with({ cast: false }, () => this.rbox(x, y, z, w, h, d, c, bottom));
    c = Math.min(c, w * 0.45, h * 0.45, d * 0.45);
    this.begin();
    const X = w / 2, Y = h / 2, Z = d / 2, wood = this.fin.l === L.WOOD, S3 = [w, h, d], o = wood ? x * 1.7 + y * 2.3 + z * 1.1 : this.uo, big = Math.max(w, h, d);
    const uvOf = (p, ax) => { let a = ax === 0 ? 2 : 0, b = ax === 1 ? 2 : 1; if (wood && S3[b] === big && S3[a] !== big) [a, b] = [b, a]; return [p[a] + o, p[b]]; };
    const poly = (pts, n, ax) => { let i0; pts.forEach((p, k) => { const q = [x + p[0], y + p[1], z + p[2]], [u, w2] = uvOf(q, ax), i = this.v(q[0], q[1], q[2], n[0], n[1], n[2], u, w2); if (!k) i0 = i; }); for (let k = 2; k < pts.length; k++) this.t(i0, i0 + k - 1, i0 + k); };
    const H = [X, Y, Z];
    // faces
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      if (ax === 1 && s < 0 && !bottom) continue;
      const a = (ax + 1) % 3, b = (ax + 2) % 3, n = [0, 0, 0]; n[ax] = s;
      const mk = (sa, sb) => { const p = [0, 0, 0]; p[ax] = s * H[ax]; p[a] = sa * (H[a] - c); p[b] = sb * (H[b] - c); return p; };
      const pts = [mk(-1, -1), mk(1, -1), mk(1, 1), mk(-1, 1)]; if (s < 0) pts.reverse(); poly(pts, n, ax);
      // the four edges are shared between two faces: write each from the lower axis only
    }
    for (let ax = 0; ax < 3; ax++) { // edges running along ax
      const a = (ax + 1) % 3, b = (ax + 2) % 3;
      for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
        if (!bottom && ((a === 1 && sa < 0) || (b === 1 && sb < 0))) continue;
        const mk = (t, onA) => { const p = [0, 0, 0]; p[ax] = t * (H[ax] - c); p[a] = sa * (H[a] - (onA ? 0 : c)); p[b] = sb * (H[b] - (onA ? c : 0)); return p; };
        const n = [0, 0, 0]; n[a] = sa; n[b] = sb; const pts = [mk(-1, true), mk(1, true), mk(1, false), mk(-1, false)]; if (sa * sb > 0) pts.reverse(); poly(pts, n, a);
      }
    }
    for (const sx of [-1, 1]) for (const sy of bottom ? [-1, 1] : [1]) for (const sz of [-1, 1]) {
      const p = [[sx * X, sy * (Y - c), sz * (Z - c)], [sx * (X - c), sy * Y, sz * (Z - c)], [sx * (X - c), sy * (Y - c), sz * Z]]; if (sx * sy * sz < 0) p.reverse(); poly(p, [sx, sy, sz], 1);
    }
    return this;
  }
  /** Turned part around y. pts: [radius, y] from the bottom up. */
  lathe(pts, seg = 16, { a0 = 0, a1 = Math.PI * 2, uvs = null } = {}) {
    if (this.lite) seg = Math.min(seg, 12);
    this.begin();
    const n = pts.length, segN = [];
    for (let i = 0; i < n - 1; i++) { const dr = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dr, dy) || 1; segN.push([dy / l, -dr / l, l]); }
    const rMax = Math.max(...pts.map((p) => p[0])), arc = uvs ? uvs[0] : (a1 - a0) * rMax; let vv = uvs ? 0 : pts[0][1];
    const len = segN.reduce((s, q) => s + q[2], 0);
    for (let i = 0; i < n - 1; i++) {
      const [nr, ny, l] = segN[i], smooth = (j) => { const q = segN[j]; if (!q || q[0] * nr + q[1] * ny < 0.72) return [nr, ny]; return [nr + q[0], ny + q[1]]; };
      const n0 = smooth(i - 1), n1 = smooth(i + 1), v0 = vv, v1 = vv + (uvs ? (l / len) * uvs[1] : l); vv = v1;
      let base = -1;
      for (let s = 0; s <= seg; s++) {
        const a = a0 + ((a1 - a0) * s) / seg, c = Math.cos(a), z = Math.sin(a), u = this.uo + arc * (s / seg);
        const i0 = this.v(c * pts[i][0], pts[i][1], z * pts[i][0], c * n0[0], n0[1], z * n0[0], u, v0); this.v(c * pts[i + 1][0], pts[i + 1][1], z * pts[i + 1][0], c * n1[0], n1[1], z * n1[0], u, v1);
        if (!s) base = i0;
      }
      for (let s = 0; s < seg; s++) { const a = base + s * 2; if (pts[i][0] > 1e-4) this.t(a, a + 1, a + 2); if (pts[i + 1][0] > 1e-4) this.t(a + 1, a + 3, a + 2); }
    }
    return this;
  }
  cyl(x, y, z, r0, r1, h, seg = 12, cap = true) { return this.at(x, y, z, 0, () => this.lathe(cap ? [[r0, 0], [r1, h], [0, h]] : [[r0, 0], [r1, h]], seg)); }
  ball(x, y, z, r, seg = 12, sy = 1) { if (this.cast && r < 0.06) return this.with({ cast: false }, () => this.ball(x, y, z, r, seg, sy)); if (this.lite) seg = Math.min(seg, 6); const p = [], n = Math.max(3, seg >> 1); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * sy]); } return this.at(x, y, z, 0, () => this.lathe(p, seg)); }
  /** Bent pipe through points [x, y, z]; r a number or one per point. smooth: subdivisions between points. */
  tube(points, r, seg = 8, { smooth = 0, caps = false, closed = false, twist = 0 } = {}) { // twist: how far along the lay runs in one turn round (rope)
    if (this.cast && (typeof r === 'number' ? r : r[0]) < 0.016) return this.with({ cast: false }, () => this.tube(points, r, seg, { smooth, caps, closed }));
    if (this.lite) seg = Math.min(seg, 5);
    let pts = points.map((p) => new THREE.Vector3(...p)), rad = (i) => (typeof r === 'number' ? r : r[i]);
    if (smooth) { const c = new THREE.CatmullRomCurve3(pts, closed), n = (pts.length - (closed ? 0 : 1)) * smooth, N0 = pts.length; const q = []; for (let i = 0; i <= n; i++) q.push(c.getPoint(i / n)); pts = q; const rr = r; rad = (i) => { if (typeof rr === 'number') return rr; const f0 = (i / n) * (N0 - 1), k = Math.min(N0 - 2, f0 | 0); return rr[k] + (rr[k + 1] - rr[k]) * (f0 - k); }; }
    this.begin();
    const T = new THREE.Vector3(), Nn = new THREE.Vector3(), B = new THREE.Vector3(), prev = new THREE.Vector3(); let len = 0, base = -1;
    for (let i = 0; i < pts.length; i++) {
      T.copy(pts[Math.min(i + 1, pts.length - 1)]).sub(pts[Math.max(i - 1, 0)]);
      if (closed && (i === 0 || i === pts.length - 1)) T.copy(pts[1]).sub(pts[pts.length - 2]);
      T.normalize();
      if (i === 0) { Nn.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0); } else { len += prev.distanceTo(pts[i]); }
      Nn.addScaledVector(T, -Nn.dot(T)).normalize(); B.crossVectors(T, Nn); prev.copy(pts[i]);
      const R = rad(i);
      for (let s = 0; s <= seg; s++) { const a = (s / seg) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), nx = Nn.x * c + B.x * d, ny = Nn.y * c + B.y * d, nz = Nn.z * c + B.z * d; const j = this.v(pts[i].x + nx * R, pts[i].y + ny * R, pts[i].z + nz * R, nx, ny, nz, len + this.uo + (s / seg) * twist, (s / seg) * Math.PI * 2 * R); if (base < 0) base = j; }
    }
    const w = seg + 1;
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < seg; s++) { const a = base + i * w + s; this.t(a, a + 1, a + w); this.t(a + 1, a + w + 1, a + w); }
    if (caps) for (const [i, sgn] of [[0, -1], [pts.length - 1, 1]]) { const q = pts[i], q2 = pts[i ? i - 1 : 1], n = q.clone().sub(q2).normalize(), c = this.v(q.x, q.y, q.z, n.x, n.y, n.z, 0, 0); let first = -1; for (let s = 0; s <= seg; s++) { const src = base + i * w + s, b = this.bin; const j = b.n; if (j >= b.cap) b.grow(); for (let c2 = 0; c2 < 3; c2++) b.pos[j * 3 + c2] = b.pos[src * 3 + c2]; for (let c2 = 0; c2 < 4; c2++) { b.nrm[j * 4 + c2] = b.nrm[c * 4 + c2]; b.col[j * 4 + c2] = b.col[c * 4 + c2]; b.mat[j * 4 + c2] = b.mat[c * 4 + c2]; b.fx[j * 4 + c2] = b.fx[c * 4 + c2]; } b.n++; if (first < 0) first = j; } for (let s = 0; s < seg; s++) { if (sgn > 0) this.t(c, first + s, first + s + 1); else this.t(c, first + s + 1, first + s); } }
    return this;
  }
  /** Ring around +z (or any axis via at). */
  ring(R, r, seg = 32, sides = 8, a0 = 0, a1 = Math.PI * 2) {
    if (this.cast && r < 0.025) return this.with({ cast: false }, () => this.ring(R, r, seg, sides, a0, a1));
    this.begin(); let base = -1; const w = sides + 1;
    for (let i = 0; i <= seg; i++) { const a = a0 + ((a1 - a0) * i) / seg, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k <= sides; k++) { const b = (k / sides) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b), j = this.v(c * (R + r * cb), s * (R + r * cb), r * sb, c * cb, s * cb, sb, a * R, b * r); if (base < 0) base = j; } }
    for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const a = base + i * w + k; this.t(a, a + w, a + 1); this.t(a + 1, a + w, a + w + 1); }
    return this;
  }
  /** Flat shape [[x, y]...] counter-clockwise, pushed from z0 to z1, with optional holes. sides: write the rim. */
  extrude(pts, z0, z1, { holes = [], back = true, front = true, rim = true } = {}) {
    this.begin();
    const V = (l) => l.map((p) => new THREE.Vector2(p[0], p[1])), all = [...pts, ...holes.flat()], tris = THREE.ShapeUtils.triangulateShape(V(pts), holes.map(V));
    for (const [z, s, on] of [[z1, 1, front], [z0, -1, back]]) { if (!on) continue; let b = -1; for (const p of all) { const i = this.v(p[0], p[1], z, 0, 0, s, p[0] + this.uo, p[1]); if (b < 0) b = i; } for (const [a, c, d] of tris) if (s > 0) this.t(b + a, b + c, b + d); else this.t(b + a, b + d, b + c); }
    if (rim) for (const loop of [pts, ...holes]) { let run = 0; for (let i = 0; i < loop.length; i++) { const p = loop[i], q = loop[(i + 1) % loop.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); this.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], [[run, z0], [run + l, z0], [run + l, z1], [run, z1]], [dy, -dx, 0]); run += l; } }
    return this;
  }
  /** Profile [[z, y]...] from the top down along the outside, run from x0 to x1. */
  mould(prof, x0, x1, ends = true) {
    this.begin(); let v = 0;
    for (let i = 0; i < prof.length - 1; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], l = Math.hypot(z1 - z0, y1 - y0); this.quad([x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], [[x0, -v - l], [x1, -v - l], [x1, -v], [x0, -v]]); v += l; }
    if (ends) for (const [x, s] of [[x0, -1], [x1, 1]]) { const p = prof.map(([z, y]) => [x, y, z]), c = [x, (prof[0][1] + prof.at(-1)[1]) / 2, Math.min(...prof.map((q) => q[0]))]; for (let i = 0; i < p.length - 1; i++) if (s > 0) this.tri3(c, p[i], p[i + 1]); else this.tri3(c, p[i + 1], p[i]); }
    return this;
  }
  /** Gear in the xy plane, thickness d centred on z = 0. Pitch radius r; meshing gears need equal r / teeth. */
  gear(r, teeth, d, { hub = r * 0.22, spokes = 5, rimW = r * 0.16, bore = r * 0.08 } = {}) {
    this.begin();
    const add = (r / teeth) * 0.95, ro = r + add, ri = r - add * 1.2, out = [], Z = d / 2;
    for (let i = 0; i < teeth; i++) for (const [f0, R] of [[-0.29, ri], [-0.14, ro], [0.14, ro], [0.29, ri]]) { const a = ((i + f0) / teeth) * Math.PI * 2; out.push([Math.cos(a) * R, Math.sin(a) * R, a]); }
    const inner = ri - rimW, ring = (list, R, s) => { let b = -1; for (let i = 0; i <= list.length; i++) { const p = list[i % list.length], a = p[2], i0 = this.v(p[0], p[1], s * Z, 0, 0, s, p[0], p[1]); this.v(Math.cos(a) * R, Math.sin(a) * R, s * Z, 0, 0, s, Math.cos(a) * R, Math.sin(a) * R); if (b < 0) b = i0; } for (let i = 0; i < list.length; i++) { const q = b + i * 2; if (s > 0) { this.t(q, q + 2, q + 1); this.t(q + 1, q + 2, q + 3); } else { this.t(q, q + 1, q + 2); this.t(q + 1, q + 3, q + 2); } } };
    ring(out, inner, 1); ring(out, inner, -1);
    for (let i = 0; i < out.length; i++) { const p = out[i], q = out[(i + 1) % out.length]; this.quad([p[0], p[1], -Z], [q[0], q[1], -Z], [q[0], q[1], Z], [p[0], p[1], Z], null, [q[1] - p[1], p[0] - q[0], 0]); }
    const nI = Math.max(16, teeth);
    for (let i = 0; i < nI; i++) { const a = (i / nI) * Math.PI * 2, b = ((i + 1) / nI) * Math.PI * 2; this.quad([Math.cos(b) * inner, Math.sin(b) * inner, -Z], [Math.cos(a) * inner, Math.sin(a) * inner, -Z], [Math.cos(a) * inner, Math.sin(a) * inner, Z], [Math.cos(b) * inner, Math.sin(b) * inner, Z]); }
    for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2; this.at(0, 0, 0, 0, () => this.extrude([[hub * 0.8, -r * 0.075], [inner + 0.01, -r * 0.05], [inner + 0.01, r * 0.05], [hub * 0.8, r * 0.075]], -Z * 0.7, Z * 0.7), 0, a); }
    this.at(0, 0, 0, 0, () => this.lathe([[hub, -Z * 1.5], [hub, Z * 1.5], [bore, Z * 1.5], [bore, Z * 0.6], [0, Z * 0.6]], 14), Math.PI / 2);
    this.at(0, 0, 0, 0, () => this.lathe([[hub, -Z * 1.5], [hub, Z * 1.5], [0, Z * 1.5]], 14), -Math.PI / 2);
    return this;
  }
  /** Any three.js geometry. */
  geo(g, uvScale = 1) {
    this.begin(); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; let b = -1;
    for (let i = 0; i < p.count; i++) { const j = this.v(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u ? u.getX(i) * uvScale : 0, u ? u.getY(i) * uvScale : 0); if (b < 0) b = j; }
    const ix = g.index, c = ix ? ix.count : p.count; for (let i = 0; i < c; i += 3) this.t(b + (ix ? ix.getX(i) : i), b + (ix ? ix.getX(i + 1) : i + 1), b + (ix ? ix.getX(i + 2) : i + 2));
    return this;
  }

  /** Geometry of a bin's steady ('idx'), fading ('idf') or shadow ('sh') triangles; `share` reuses its vertices. */
  geometry(b, list = 'idx', share = null) {
    const g = new THREE.BufferGeometry(), A = (a, s, norm) => new THREE.BufferAttribute(a, s, norm), count = { idx: b.ni, idf: b.nf, sh: b.ns }[list], ix = b[list].slice(0, count);
    // last made, first drawn: trimmings and furniture before the walls they stand against, so less of the wall is shaded twice
    if (list === 'idx') for (let i = 0, j = count - 3; i < j; i += 3, j -= 3) for (let k = 0; k < 3; k++) { const t = ix[i + k]; ix[i + k] = ix[j + k]; ix[j + k] = t; }
    if (share) for (const a of list === 'sh' ? ['position', 'aFx', 'aMat'] : Object.keys(share.attributes)) g.setAttribute(a, share.attributes[a]);
    else {
      g.setAttribute('position', A(b.pos.slice(0, b.n * 3), 3)); g.setAttribute('normal', A(b.nrm.slice(0, b.n * 4), 4, true)); g.setAttribute('uv', A(b.uv.slice(0, b.n * 2), 2));
      g.setAttribute('aCol', A(b.col.slice(0, b.n * 4), 4, true)); g.setAttribute('aMat', A(b.mat.slice(0, b.n * 4), 4)); g.setAttribute('aFx', A(b.fx.slice(0, b.n * 4), 4));
    }
    g.setIndex(A(ix, 1));
    // bounds of the triangles actually listed, so shadows and fading parts cull on their own
    const box = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < count; i++) box.expandByPoint(v.fromArray(b.pos, ix[i] * 3));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 0.3; g.boundingBox = box;
    return g;
  }
  /** Make the meshes. mats: { plain, plainFade, depth }. Returns the meshes whose parts can fade. */
  flush(parent, mats) {
    const fading = [], shadowMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const put = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.matrixAutoUpdate = false; parent.add(o); return o; };
    for (const [key, b] of this.bins) {
      const g = this.geometry(b);
      if (b.ni) put(g, mats.plain, 'solid:' + key).receiveShadow = true;
      if (b.nf) { const m = put(this.geometry(b, 'idf', g), mats.plainFade, 'fade:' + key); m.receiveShadow = true; fading.push(m); }
      if (b.ns) { const s = put(this.geometry(b, 'sh', g), shadowMat, 'shadow'); s.castShadow = true; s.customDepthMaterial = mats.depth; s.layers.set(SHADOW_LAYER); }
    }
    this.bins.clear();
    return fading;
  }
}
