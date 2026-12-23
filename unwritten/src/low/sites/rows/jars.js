// The jars: several hundred of them, whole, standing. One turned profile, each jar its own height, girth, shoulder
// and glaze (field.js make), worked out on the graphics card from a few numbers a jar, drawn in three instanced
// meshes (close, near, far off), which jar is in which decided again whenever he has gone a stride or two.
//
//   J.dyn        four numbers a jar: 0 glow, 1 dust lying on it, 2 how warm its light is, 3 spare; J.touch() after writing
//   J.sort(x, z) which jars are close, near, far (cheap; nothing if he has not moved)      J.flush() sends dyn on
//   J.yaw[i]     a jar turned on its foot: J.place(i) after changing it
//
// A jar looks along its own +z (the stamp pressed in its shoulder); its two lugs stand out along x. All of them look at F.

import * as THREE from 'three';
import { TAU, clamp } from '../../../core/math.js';
import { F, NROWS, PLACES, THUMB, FAULTS, dish, make } from './field.js';

// the profile: [radius in metres, height 0..1 of the jar], foot to rim and a little way down inside
const PROF = [[0, 0.004], [0.205, 0.0], [0.228, 0.02], [0.262, 0.07], [0.342, 0.2], [0.425, 0.36], [0.478, 0.52], [0.488, 0.62], [0.455, 0.725], [0.37, 0.81], [0.262, 0.865], [0.198, 0.895], [0.184, 0.925], [0.2, 0.952], [0.238, 0.972], [0.244, 0.988], [0.226, 1.0], [0.194, 0.99], [0.166, 0.95], [0.168, 0.9], [0.25, 0.85], [0.3, 0.79], [0, 0.72]];
const HI = PROF.map((_, i) => i), MID = [0, 1, 4, 6, 7, 8, 9, 11, 12, 14, 16, 18, 20, 22], LO = [1, 4, 6, 8, 9, 11, 14, 16, 20];
export const RIM = 0.985;

function lathe(rows, nu, lug) {
  const pos = [], nor = [], aP = [], idx = [], n = rows.length;
  const tan = (j) => { const a = PROF[rows[Math.max(0, j - 1)]], b = PROF[rows[Math.min(n - 1, j + 1)]], dr = b[0] - a[0], dy = (b[1] - a[1]) * 1.55, l = Math.hypot(dr, dy) || 1; return [dr / l, dy / 1.55 / l]; };
  for (let j = 0; j < n; j++) { const [r, y] = PROF[rows[j]], t = tan(j);
    for (let i = 0; i < nu; i++) { const a = (i + (j & 1) * 0.0) / nu * TAU, s = Math.sin(a), c = Math.cos(a); pos.push(s * r, y * 1.55, c * r); nor.push(s, 0, c); aP.push(r, y, t[0], t[1]); } }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < nu; i++) {
    const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu, r0 = PROF[rows[j]][0], r1 = PROF[rows[j + 1]][0];
    if (r0 > 0) idx.push(a, b, d); if (r1 > 0) idx.push(a, d, c);
  }
  // the lugs: two small ears on the shoulder
  if (lug) for (const sd of [-1, 1]) {
    const [nv, nt] = lug, base = pos.length / 3;
    for (let j = 0; j <= nv; j++) { const u = j / nv * Math.PI, cx = 0.43 - 0.06 * (j / nv) + 0.075 * Math.sin(u), cy = 0.70 + 0.075 * (0.5 - 0.5 * Math.cos(u)), w = 0.026 + 0.01 * Math.cos(u) ** 2;
      for (let i = 0; i < nt; i++) { const t = i / nt * TAU, ox = Math.cos(t), oz = Math.sin(t); pos.push(sd * (cx + ox * w * 0.8 * Math.sin(u)), cy * 1.55 + ox * w * Math.cos(u) * -0.8, oz * w * 1.5); nor.push(sd * ox * Math.sin(u) || sd * 1e-3, -ox * Math.cos(u), oz); aP.push(0, cy, 0, 0); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nt; i++) { const a = base + j * nt + i, b = base + j * nt + (i + 1) % nt, c = a + nt, d = b + nt; if (sd > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 4)); g.setIndex(idx);
  return g;
}

const VHEAD = `attribute vec4 aP; attribute vec4 aA; attribute vec4 aB; attribute vec4 aD;
  varying vec4 vJ; varying vec4 vB; varying vec4 vD; varying float vUp;
  vec3 jarN; vec3 jarP;
  void jar() {
    if (aP.w == 0.0 && aP.z == 0.0) { jarP = position * vec3(aA.y, aA.x / 1.55, aA.y); jarN = normalize(normal); }
    else {
      float y = aP.y, e1 = (y - 0.72) / 0.14, e2 = (y - 0.38) / 0.2, b1 = aA.z * 0.032 * exp(-e1 * e1), b2 = aA.w * 0.036 * exp(-e2 * e2);
      float dr = aP.z + (b1 * -2.0 * e1 / 0.14 + b2 * -2.0 * e2 / 0.2) * aP.w, dy = aP.w * aA.x, r = (aP.x + step(0.001, aP.x) * (b1 + b2)) * aA.y;
      vec2 n = normalize(vec2(dy, -dr * aA.y));
      jarN = vec3(normal.x * n.x, n.y, normal.z * n.x); jarP = vec3(normal.x * r, y * aA.x, normal.z * r);
    }
  }`;

/** The glaze: what a potter's row of jars has. Poured on, it stops short of the foot in a line that ran; pools dark
 *  above that line and in the crook of the neck, breaks pale over the rim; a band of slip round the shoulder and a
 *  stamp under it; and dust, a long time's dust, on everything that looks up. */
export function glazeMaterial(shared) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 });
  const c = (h) => new THREE.Color(h), U = { uClay: { value: c('#a8674a') }, uSlip: { value: c('#ece0c0') }, uDustC: { value: c('#d8c29a') }, uIron: { value: c('#6d4a34') }, uCool: { value: c('#a9f0e0') }, uWarm: { value: c('#ffcf8a') }, uNight: shared.uNight, uNoise: shared.uNoise };
  m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VHEAD)
      .replace('#include <beginnormal_vertex>', 'jar(); vec3 objectNormal = jarN;')
      .replace('#include <begin_vertex>', 'vec3 transformed = jarP; vJ = vec4(jarP, aP.w < -0.01 && aP.y > 0.7 ? 1.0 : 0.0); vB = aB; vD = aD; vD.w = aA.x; vUp = jarN.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 uClay; uniform vec3 uSlip; uniform vec3 uDustC; uniform vec3 uIron; uniform vec3 uCool; uniform vec3 uWarm; uniform float uNight; uniform sampler2D uNoise;
        varying vec4 vJ; varying vec4 vB; varying vec4 vD; varying float vUp; float jarRough; vec3 jarGlow;`)
      .replace('#include <color_fragment>', `
        float H = vD.w, y = vJ.y / H, an = atan(vJ.x, vJ.z), sd = vB.w, rr = length(vJ.xz);
        vec4 nz = texture2D(uNoise, vec2(an * 0.32 + sd, y * 0.7 + sd * 0.37)), nf = texture2D(uNoise, vec2(an * 1.4 + sd * 1.7, y * 3.1));
        float line = 0.235 + 0.05 * sin(an * 2.0 + sd) + 0.028 * sin(an * 5.0 + sd * 2.3) + (nz.r - 0.5) * 0.12;
        float gz = smoothstep(line - 0.006, line + 0.006, y);
        vec3 body = uClay * (0.82 + 0.36 * nf.g) * (0.9 + 0.1 * sin(y * H * 210.0));
        float pool = exp(-max(0.0, y - line) * 26.0) * 0.55 + 0.4 * exp(-pow((y - 0.9) / 0.03, 2.0));
        vec3 gl = vB.rgb * (0.86 + 0.34 * nz.g) * (0.94 + 0.12 * nf.b);
        gl = mix(gl, gl * gl * 1.1, clamp(pool, 0.0, 1.0));
        gl = mix(gl, mix(uSlip, uClay, 0.42), 0.75 * smoothstep(0.972, 0.99, y) * (1.0 - vJ.w));
        gl = mix(gl, uIron, 0.4 * smoothstep(0.7, 0.78, nf.r) * smoothstep(0.4, 0.75, nz.b));
        float bw = fwidth(y), band = (1.0 - smoothstep(0.018, 0.021 + bw, abs(y - 0.735 - (nz.a - 0.5) * 0.004))) + 0.8 * (1.0 - smoothstep(0.003, 0.006 + bw, abs(y - 0.697)));
        // the stamp: a square pressed in a dab of slip under the band, and three strokes in it
        vec2 st = vec2(an * rr, (y - 0.625) * H); float dab = 1.0 - smoothstep(0.085, 0.097, length(st * vec2(1.0, 0.92)) + (nf.r - 0.5) * 0.02);
        vec2 q = abs(st); float sq = max(q.x, q.y), mk = (1.0 - smoothstep(0.004, 0.009, abs(sq - 0.048))) + step(q.x, 0.03) * (1.0 - smoothstep(0.004, 0.008, abs(fract((st.y + 0.0475) / 0.025) - 0.5) * 0.025));
        dab *= step(0.5, H) * (1.0 - vJ.w);
        band = clamp(band * (1.0 - vJ.w), 0.0, 1.0);
        gl = mix(gl, uSlip * (0.86 + 0.2 * nf.g), max(band * 0.92, dab)); gl *= 1.0 - 0.6 * dab * clamp(mk, 0.0, 1.0);
        vec3 col = mix(body, gl, gz);
        float up = smoothstep(0.1, 0.85, vUp + (nz.b - 0.5) * 0.5), du = clamp(vD.y * (up * 0.95 + 0.26 * nz.g + 0.5 * smoothstep(0.12, 0.0, y + (nf.g - 0.5) * 0.06)), 0.0, 0.93);
        du = max(du * (1.0 - vJ.w), 0.55 * smoothstep(0.07, 0.0, y + (nf.g - 0.5) * 0.05));
        col = mix(col, uDustC * (0.86 + 0.24 * nf.b), du * (1.0 - 0.55 * gz * max(band, dab)));
        col *= mix(0.55, 1.0, smoothstep(0.0, 0.07, y));
        float deep = vJ.w * smoothstep(1.0, 0.86, y); col *= 1.0 - 0.8 * deep;
        jarRough = mix(mix(0.92, 0.3 + 0.2 * nf.g, gz), 0.95, max(du, deep));
        float lum = vD.x * mix(2.8, 2.2, uNight), rim = smoothstep(0.945, 0.985, y);
        jarGlow = mix(uCool, uWarm, vD.z) * lum * (vJ.w * (0.35 + 1.1 * smoothstep(0.72, 0.95, y)) + 0.6 * rim * (1.0 - vJ.w) + 0.42 * max(band, 0.12 * dab) + (0.1 + 0.2 * vD.x) * (1.0 - 0.8 * dab) * smoothstep(0.3, 0.9, y));
        diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = jarRough;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += jarGlow;');
  };
  return m;
}
function depthMaterial() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VHEAD).replace('#include <begin_vertex>', 'jar(); vec3 transformed = jarP; vJ = vB = vD = vec4(0.0); vUp = 0.0;'); };
  return m;
}

/** Row by row the glazes go like beds: near ones pale, far ones deep, not evenly. */
export const GLAZE = ['#d3d3b2', '#a8c4aa', '#74aa9b', '#b9c7a6', '#5c9b93', '#8db7a2', '#468884', '#79a998', '#37747a', '#5e9890', '#2f626c', '#4b8583', '#28535e'].map((h) => new THREE.Color(h));

export const N = PLACES.length, NT = THUMB.length;
export class Jars {
  constructor(group, shared) {
    const T = N + NT; this.make = make();
    this.n = N; this.count = T; this.x = new Float32Array(T); this.z = new Float32Array(T); this.y = new Float32Array(T); this.h = new Float32Array(T); this.yaw = new Float32Array(T); this.off = new Uint8Array(T);
    this.tilt = new Float32Array(T); this.over = new Float32Array(NT); this.dyn = new Float32Array(T * 4); this.A = new Float32Array(T * 4); this.B = new Float32Array(T * 4); this.mat4 = new Float32Array(T * 16); this.dust0 = new Float32Array(T);
    this._shared = shared; this._group = group;
  }
  /** The rest of the making, in pieces. */
  *build() {
    const M = this.make, T = this.count, group = this._group, shared = this._shared, c = new THREE.Color(), hsl = {};
    for (let i = 0; i < N; i++) { if (i % 120 === 119) yield;
      const p = PLACES[i], m = M[i]; this.x[i] = p.x; this.z[i] = p.z; this.y[i] = p.y + 0.07 - m.sunk * 0.5; this.h[i] = m.h; this.tilt[i] = m.tilt;
      this.yaw[i] = Math.atan2(F.x - p.x, F.z - p.z) + m.yaw; if (p.fault && p.fault.kind === 'gap') this.off[i] = 1;
      this.A.set([m.h, m.g, m.sh, m.be], i * 4); c.copy(GLAZE[p.row]).getHSL(hsl); c.setHSL(hsl.h + m.hue * 0.036, clamp(hsl.s * (1 + m.be * 0.3), 0, 1), clamp(hsl.l * (1 + m.sh * 0.17), 0, 1)); this.B.set([c.r, c.g, c.b, m.seed], i * 4);
      this.dust0[i] = m.dust; this.dyn[i * 4 + 1] = m.dust;
    }
    // the small row: pressed out with a thumb, set the same way
    THUMB.forEach((p, k) => { const i = N + k, h = 0.15 + 0.012 * Math.sin(k * 2.3); this.x[i] = p.x; this.z[i] = p.z; this.y[i] = dish(79.2) - 0.012; this.h[i] = h; this.yaw[i] = Math.atan2(F.x - p.x, F.z - p.z) + Math.sin(k * 5) * 0.2; this.tilt[i] = 0.06 * Math.sin(k * 3.1); this.over[k] = k === 6 ? Math.PI : 0;
      this.A.set([h, 0.155 + 0.01 * Math.sin(k * 1.7), Math.sin(k), Math.cos(k * 2)], i * 4); c.set('#b98d68').multiplyScalar(0.9 + 0.15 * Math.sin(k * 4)); this.B.set([c.r, c.g, c.b, k * 3.3], i * 4); this.dust0[i] = 0.5; this.dyn[i * 4 + 1] = 0.5; });
    yield; for (let i = 0; i < T; i++) this.place(i, true);
    yield;
    const mat = this.mat = glazeMaterial(shared), dm = depthMaterial();
    const cx = 580, cz = 104, sphere = new THREE.Sphere(new THREE.Vector3(cx, dish(50), cz), 54);
    const geo = []; for (const a of [[HI, 20, [6, 5]], [MID, 11, [3, 3]], [LO, 9, null]]) { geo.push(lathe(...a)); yield; }
    this.lod = [[geo[0], 20, 5.8, true], [geo[1], 84, 14.5, true], [geo[2], T, 1e9, false]].map(([g, cap, r, cast], q) => {
      const im = new THREE.InstancedMesh(g, mat, cap); im.name = 'rows-jars-' + q; im.count = 0; im.castShadow = cast; im.receiveShadow = q < 2; im.customDepthMaterial = dm; im.boundingSphere = sphere;
      const at = (n, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); if (d) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im);
      return { im, cap, r2: r * r, idx: new Int32Array(cap), a: at('aA'), b: at('aB'), d: at('aD', 1) };
    });
    this._sx = 1e9; this._sz = 1e9; this._dirty = true;
  }
  /** Its matrix, from where it stands and how it is turned. */
  place(i, quiet) {
    const m = this.mat4, o = i * 16, y = this.yaw[i], s = Math.sin(y), c = Math.cos(y), t = this.tilt[i], f = 1;
    // turned, then a hair off upright (the small ones can be stood on their rims)
    m[o] = c; m[o + 1] = 0; m[o + 2] = -s; m[o + 4] = t; m[o + 5] = f; m[o + 6] = t * 0.6; m[o + 8] = s * f; m[o + 9] = 0; m[o + 10] = c * f;
    m[o + 12] = this.x[i]; m[o + 13] = this.y[i]; m[o + 14] = this.z[i]; m[o + 15] = 1;
    if (i >= N) { const an = this.over[i - N], ca = Math.cos(an), sa = Math.sin(an); m[o + 4] = sa * s; m[o + 5] = ca; m[o + 6] = sa * c; m[o + 8] = ca * s; m[o + 9] = -sa; m[o + 10] = ca * c; m[o + 13] = this.y[i] + this.h[i] * (0.5 - 0.5 * ca) + 0.16 * sa; }
    if (!quiet) for (const L of this.lod) for (let q = 0; q < L.im.count; q++) if (L.idx[q] === i) { L.im.instanceMatrix.array.set(m.subarray(o, o + 16), q * 16); L.im.instanceMatrix.needsUpdate = true; }
  }
  /** One of the small ones, turned over by `a` (pi: on its rim). */
  turnOver(i, a) { this.over[i - N] = a; this.place(i); }
  sort(x, z, force) {
    if (!force && (x - this._sx) ** 2 + (z - this._sz) ** 2 < 1.4) return; this._sx = x; this._sz = z;
    const [A, B, C] = this.lod; let a = 0, b = 0, c = 0;
    for (let i = 0; i < this.count; i++) {
      if (this.off[i]) continue;
      const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2;
      if (d < A.r2 && a < A.cap) A.idx[a++] = i; else if (d < B.r2 && b < B.cap) B.idx[b++] = i; else if (c < C.cap && (i < N || d < 1600)) C.idx[c++] = i;
    }
    A.im.count = a; B.im.count = b; C.im.count = c;
    for (const L of this.lod) {
      const m = L.im.instanceMatrix.array, n = L.im.count, M4 = this.mat4, a1 = L.a.array, b1 = L.b.array;
      for (let q = 0; q < n; q++) { const i = L.idx[q]; for (let k = 0, o = q * 16, s = i * 16; k < 16; k++) m[o + k] = M4[s + k]; for (let k = 0, o = q * 4, s = i * 4; k < 4; k++) { a1[o + k] = this.A[s + k]; b1[o + k] = this.B[s + k]; } }
      L.im.instanceMatrix.needsUpdate = L.a.needsUpdate = L.b.needsUpdate = true; L.im.visible = n > 0;
    }
    this._dirty = true;
  }
  touch() { this._dirty = true; }
  flush() {
    if (!this._dirty) return; this._dirty = false; const D = this.dyn;
    for (const L of this.lod) { const d = L.d.array, n = L.im.count; for (let q = 0; q < n; q++) { const s = L.idx[q] * 4, o = q * 4; d[o] = D[s]; d[o + 1] = D[s + 1]; d[o + 2] = D[s + 2]; } L.d.needsUpdate = true; }
  }
}

// ------------------------------------------------------------------ light over the mouths
/** A soft light standing over the mouth of every jar that has one, all in one draw. (dyn is read each time.) */
export class Halos {
  constructor(group, extra = 16) {
    const cap = this.cap = N + NT + extra, q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    this.p = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); this.c = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aC', this.p); g.setAttribute('aG', this.c); g.instanceCount = 0;
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uCool: { value: new THREE.Color('#8fe3d2') }, uWarm: { value: new THREE.Color('#ffbf70') }, uNight: { value: 0 } },
      vertexShader: `attribute vec4 aC; attribute vec2 aG; varying vec2 vU; varying vec2 vG; varying float vF;
        void main() { vU = uv * 2.0 - 1.0; vG = aG; vec4 v = viewMatrix * vec4(aC.xyz, 1.0); vF = smoothstep(120.0, 60.0, -v.z); v.xy += position.xy * aC.w; v.z += 0.18; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform vec3 uCool; uniform vec3 uWarm; uniform float uNight; varying vec2 vU; varying vec2 vG; varying float vF;
        void main() { float r = length(vU); if (r > 1.0) discard; float k = pow(1.0 - r, 2.4) * 0.55 + 0.5 * exp(-r * r * 26.0); gl_FragColor = vec4(mix(uCool, uWarm, vG.y) * k * vG.x * vF * mix(5.5, 3.2, uNight), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.im = new THREE.Mesh(g, this.mat); this.im.frustumCulled = false; this.im.name = 'rows-halos'; this.im.renderOrder = 4; group.add(this.im); this.g = g; this.n = 0;
  }
  begin() { this.n = 0; }
  add(x, y, z, s, a, w) { if (a < 0.012 || this.n >= this.cap) return; const o = this.n++, P = this.p.array, C = this.c.array; P[o * 4] = x; P[o * 4 + 1] = y; P[o * 4 + 2] = z; P[o * 4 + 3] = s; C[o * 2] = a; C[o * 2 + 1] = w; }
  end() { this.g.instanceCount = this.n; this.im.visible = this.n > 0; if (this.n) { this.p.needsUpdate = true; this.c.needsUpdate = true; } }
}

// ------------------------------------------------------------------ from across the country
/** Every jar as two triangles that turn to face the eye, cut to a jar's outline: what is seen from the Way-House. */
export function farJars(group) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const M = make(), P = new Float32Array(N * 4), C = new Float32Array(N * 3); let n = 0; const gap = FAULTS.find((f) => f.kind === 'gap');
  for (const p of PLACES) { if (p.row === gap.row && p.k === gap.k) continue; P.set([p.x, p.y + 0.05, p.z, M[p.id].h], n * 4); const c = GLAZE[p.row], d = 0.4; C.set([c.r + (0.68 - c.r) * d, c.g + (0.53 - c.g) * d, c.b + (0.32 - c.b) * d], n * 3); n++; }
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(C, 3)); g.instanceCount = n;
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC; attribute vec3 aK; varying vec2 vQ; varying vec3 vK;')
      .replace('#include <beginnormal_vertex>', 'vec2 fd = normalize(cameraPosition.xz - aC.xz); vec3 objectNormal = normalize(vec3(fd.x + fd.y * position.x * 2.2, 0.35 + position.y * 0.7, fd.y - fd.x * position.x * 2.2));')
      .replace('#include <begin_vertex>', 'vQ = vec2(position.x * 1.0, uv.y); vK = aK; vec3 transformed = vec3(aC.x + fd.y * position.x, aC.y + uv.y * aC.w, aC.z - fd.x * position.x);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying vec3 vK;')
      .replace('#include <color_fragment>', `float y = vQ.y, w = y < 0.62 ? mix(0.2, 0.49, sin(y / 0.62 * 1.5708)) : y < 0.9 ? mix(0.49, 0.18, pow((y - 0.62) / 0.28, 1.7)) : 0.22;
        if (abs(vQ.x) > w) discard; diffuseColor.rgb = mix(vec3(0.42, 0.21, 0.13), vK, smoothstep(0.2, 0.25, y)); if (abs(y - 0.742) < 0.03) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.7, 0.5), 0.6);`);
  };
  const me = new THREE.Mesh(g, m); me.name = 'rows-far'; me.boundingSphere = null; me.frustumCulled = false; group.add(me); return me;
}
export { NROWS };
