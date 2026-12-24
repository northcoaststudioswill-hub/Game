// What is underfoot in the first three levels past the Low Gate (the Descent, Ahn-Meru, the Clay Pits): the same near
// detail as the Low Country's ground (low/ground/mat.js) in their own ground and rock, and what lies loose on it: gravel
// and small blocks come down off the banks to their feet, clay dried and curled up in plates, broken ware by the
// domes, a little dry grass where a bank keeps the night's damp. Thick at the feet of things, the walked middle bare.
//
// The loose things are set out once, the first time he comes near, in squares of ground, and only the squares near him are
// drawn. Nothing here can be stood on or walked into: it is all low, or against a bank.

import * as THREE from 'three';
import { TAU, clamp01, makeRng, noise2, smoothstep } from '../core/math.js';
import { ROW } from './strata.js';
import { own } from './close.js';
import { lowMats, looseMat, detail } from '../low/ground/mat.js';
import { fillTiles } from '../low/ground/tex.js';
import * as S from '../low/ground/shapes.js';
import { bed, grassGeo, headGeo, reedGeo, bushGeo, tintGrowth } from '../low/wild/shapes.js';
import { growingMat } from '../low/wild/mats.js';
import { stands } from '../low/wild/ground.js';

const CELL = 18;
//             seen to   steepest ground it lies on
const KINDS = { gravel: [27, 0.8], block: [46, 0.7], plate: [25, 0.3], sherd: [23, 0.5], grass: [44, 0.9], heads: [40, 0.7], bush: [70, 0.5] };

/** What lies at (x, z), d metres outside the walked floor there (inside: below 0). pan: how much clay dries here at all. */
export function lie(x, z, d, pan, o) {
  const a = noise2(x * 0.11 + 31, z * 0.11 - 7), b = noise2(x * 0.31 - 3, z * 0.31 + 19), foot = smoothstep(-2.0, -0.2, d) * smoothstep(1.7, 0.6, d);
  o.foot = foot; o.patch = a; o.pan = pan * smoothstep(0.56, 0.68, a * 0.75 + b * 0.25) * smoothstep(-0.6, -1.8, d);
  o.lag = clamp01(0.06 + 0.6 * foot * (0.4 + b) + 0.45 * smoothstep(0.42, 0.28, a) * smoothstep(1.5, 0, d)) * (1 - o.pan); return o;
}
const _o = {};
/** Gives a level's ground mesh what mat.js reads of it (aGrd: clay, stones). */
export function grounded(geo, floorD, pan = 1) {
  const P = geo.attributes.position, n = P.count, a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const x = P.getX(i), z = P.getZ(i), d = floorD(x, z); if (d > 4) { a[i * 4 + 1] = 26; continue; } lie(x, z, d, pan, _o); a[i * 4] = _o.pan * 255; a[i * 4 + 1] = _o.lag * 255; }
  geo.setAttribute('aGrd', new THREE.BufferAttribute(a, 4, true)); return geo;
}
export const nearMats = lowMats;

/** The valley's own ground (firstStratum.js) with the same near detail: its last line in the north and the mica in its sand,
 *  both of which the Low Country's version puts out, stay as they are. The valley is mostly ground, all of it in the open:
 *  the detail goes 14 m out here, not 27, with the plainly filtered tiles (close.js); past that it could not be told from none. */
export function valleyGround(mat) {
  detail(mat); const base = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => {
    base.call(mat, sh, r); const T = own(); sh.uniforms.uGrit = { value: T.grit }; sh.uniforms.uPan = { value: T.pan }; sh.uniforms.uRock = { value: T.rock };
    sh.fragmentShader = sh.fragmentShader.replace('smoothstep(13.0, 27.0, dist)', 'smoothstep(8.0, 14.0, dist)').replace(/float lineZ = [^;]*;/, 'float lineZ = -41.6 + sin(vWPos.x * 0.21) * 0.22 + (nB.r - 0.5) * 0.06;').replace('float cut = 0.0 * dl; float cut0 = 1.0 -', 'float cut = 1.0 -').replace('* fg * 0.0;', '* fg * 6.5;');
  };
  mat.customProgramCacheKey = () => key + '+valley'; return mat;
}
/** aGrd for it: stones where the land steepens and off the trodden paths, dried clay where water has stood and gone.
 *  path(x, z): metres from a path; water(x, z): metres from the stream's edge; lived(x, z): 0..1, where people
 *  live and the ground is swept and trodden. */
export function groundedValley(geo, path, water, lived) {
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), z = P.getZ(i), ny = N.getY(i), p = path(x, z), w = water(x, z), b = noise2(x * 0.31 - 3, z * 0.31 + 19), c = noise2(x * 0.11 + 31, z * 0.11 - 7);
    const flat = smoothstep(0.93, 0.985, ny), dry = Math.max(smoothstep(0.59, 0.7, c * 0.75 + b * 0.25), smoothstep(1.2, 2.2, w) * smoothstep(5.5, 3.4, w) * smoothstep(0.4, 0.62, c));
    const L = lived(x, z), pan = dry * flat * smoothstep(1.6, 2.8, p) * smoothstep(0.6, 1.6, w) * (1 - L);
    a[i * 4] = pan * 255; a[i * 4 + 1] = clamp01(0.05 + 0.5 * (1 - flat) * (0.4 + b) + 0.42 * smoothstep(0.44, 0.28, c) * smoothstep(1, 3, p) + 0.3 * smoothstep(3.2, 0.4, w) * b) * (1 - pan) * (1 - 0.5 * L) * 255;
  }
  geo.setAttribute('aGrd', new THREE.BufferAttribute(a, 4, true)); return geo;
}

let _kit = null;
function kit(world) {
  if (_kit && _kit.world === world) return _kit; const st = world.strata, sh = world.shared, grass = grassGeo(), heads = headGeo(), reeds = reedGeo(); tintGrowth(st, grass, heads, reeds); reeds.dispose();
  const straw = new THREE.Color('#f7e3bb'), F = (k) => KINDS[k][0], G = (g, m, cast = false) => ({ g, m, cast });
  return (_kit = { world,
    gravel: G(S.gravelGeo(), looseMat(sh, F('gravel'), 0.03)), block: G(S.blockGeo(), looseMat(sh, F('block'), 0.13), true),
    plate: G(S.plateGeo(), looseMat(sh, F('plate'), 0, { tint: new THREE.Color('#c9b092'), dust: 0.5 })), sherd: G(S.sherdGeo(bed(st, ROW.ARCH, 'turquoise'), bed(st, ROW.ARCH, 'terracotta')), looseMat(sh, F('sherd'))),
    grass: G(grass, growingMat(sh, F('grass'), { tint: straw, mask: 0, sway: 0.095 })), heads: G(heads, growingMat(sh, F('heads'), { tint: straw, mask: 0, sway: 0.075 })), bush: G(bushGeo(st), growingMat(sh, F('bush'), { tint: new THREE.Color('#e2cdaa'), mask: 0, sway: 0.05 }), true) });
}

export class Underfoot {
  /** o: { id, box: [x0, z0, x1, z1], y(x, z), d(x, z): metres outside the walked floor, coord(x, y, z): the ground's layer,
   *  pan, grow (how much), ware: [[x, z, r]...] where broken things lie, bare(x, z): true where nothing may, seed } */
  constructor(world, group, o) { this.world = world; this.o = o; this.group = new THREE.Group(); this.group.name = o.id + '-underfoot'; group.add(this.group); this.cells = null; this._t = 0; }
  _build() {
    const { box: [x0, z0, x1, z1], y: Y, d: D, coord, ware = [], bare = null, pan = 1, grow = 1, seed = 1 } = this.o, K = kit(this.world), C = this.world.collision, r = makeRng(seed * 7717 + 3), cells = new Map(), L = {};
    const put = (kind, x, y, z, nx, nz, yaw, s, sy, h) => {
      const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = cells.get(k); if (!c) cells.set(k, c = { x: (Math.floor(x / CELL) + 0.5) * CELL, z: (Math.floor(z / CELL) + 0.5) * CELL }); const q = c[kind] || (c[kind] = { m: [], b: [] });
      const up = kind === 'grass' || kind === 'heads' || kind === 'bush', cy = Math.cos(yaw), sw = Math.sin(yaw), l = Math.hypot(nx, 1, nz), b = up ? [0, 1, 0] : [-nx / l, 1 / l, -nz / l], a = [cy, 0, -sw], w = a[0] * b[0] + a[2] * b[2];
      for (let i = 0; i < 3; i++) a[i] -= b[i] * w; const e = Math.hypot(...a); for (let i = 0; i < 3; i++) a[i] /= e; const f = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      q.m.push(a[0] * s, a[1] * s, a[2] * s, 0, b[0] * sy, b[1] * sy, b[2] * sy, 0, f[0] * s, f[1] * s, f[2] * s, 0, x, y, z, 1); q.b.push(h);
    };
    const n = Math.round((x1 - x0) * (z1 - z0) * 1.6);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), pick = r(), a = r() * TAU, sz = r(), which = r(), d = D(x, z); if (d > 2.4 || (bare && bare(x, z))) continue;
      lie(x, z, d, pan, L); let w = 0; for (const q of ware) w = Math.max(w, smoothstep(q[2] + 2.2, q[2], Math.hypot(x - q[0], z - q[1])));
      const damp = smoothstep(0.5, 0.66, L.patch), G = L.foot * damp * grow;
      const kind = which < 0.34 ? (pick < 0.42 * L.foot * L.foot + 0.3 * L.lag * smoothstep(-5, -0.5, d) ? 'gravel' : '') : which < 0.44 ? (pick < 0.62 * L.foot * L.foot ? 'block' : '') : which < 0.58 ? (pick < 0.42 * L.pan * (1.3 - L.pan) ? 'plate' : '')
        : which < 0.64 ? (pick < 0.5 * w * w ? 'sherd' : '') : which < 0.93 ? (pick < G ? 'grass' : '') : which < 0.98 ? (pick < G * 0.7 ? 'heads' : '') : (pick < G * 0.3 && d > 0.3 ? 'bush' : '');
      if (!kind) continue;
      const y = Y(x, z), nx = (Y(x + 0.4, z) - Y(x - 0.4, z)) / 0.8, nz = (Y(x, z + 0.4) - Y(x, z - 0.4)) / 0.8; if (Math.hypot(nx, nz) > KINDS[kind][1]) continue;
      if (stands(C, x, z, kind === 'bush' ? 0.7 : 0.15)) continue;
      const grows = which >= 0.64, s = kind === 'gravel' ? 0.75 + 0.7 * sz : kind === 'block' ? 0.28 + 0.6 * sz * sz : kind === 'grass' ? 0.5 + 0.45 * sz + 0.2 * L.foot : 0.8 + 0.4 * sz;
      put(kind, x, y - (grows ? 0.03 : -0.003), z, nx, nz, kind === 'block' || kind === 'bush' ? (a - Math.PI) * 0.12 : a, s, kind === 'grass' ? s * (0.6 + 0.4 * sz) : s, grows ? 0 : coord(x, y, z) + (kind === 'block' ? 0.3 + (sz > 0.6 ? 2 * r() : 0) : 0));
    }
    this.cells = [];
    for (const c of cells.values()) for (const kind in KINDS) {
      const q = c[kind]; if (!q) continue; const P = K[kind], g = new THREE.BufferGeometry(); for (const k in P.g.attributes) g.setAttribute(k, P.g.attributes[k]); g.setIndex(P.g.index); g.setAttribute('aBed', new THREE.InstancedBufferAttribute(new Float32Array(q.b), 1));
      const m = new THREE.InstancedMesh(g, P.m, q.b.length); m.instanceMatrix.array.set(q.m); m.name = this.o.id + '-' + kind; m.castShadow = P.cast; m.receiveShadow = true; m.computeBoundingSphere(); m.visible = false; this.group.add(m); this.cells.push({ m, x: c.x, z: c.z, far: KINDS[kind][0] + CELL * 0.71 });
    }
  }
  update(dt, p) {
    fillTiles(1.5);
    if ((this._t -= dt) > 0) return; this._t = 0.2; const [x0, z0, x1, z1] = this.o.box, out = Math.hypot(Math.max(0, x0 - p.x, p.x - x1), Math.max(0, z0 - p.z, p.z - z1));
    if (!this.cells) { if (out > 70) return; this._build(); }
    this.group.visible = out < 70; if (out < 70) for (const c of this.cells) c.m.visible = Math.hypot(p.x - c.x, p.z - c.z) < c.far;
  }
}
