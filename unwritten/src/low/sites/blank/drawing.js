// What the Blank's unfinished places are drawn with: line and wash.
//
//   Wash     flat colour laid on forms: pale paper with a tooth, hatched where the light fails, stopping raggedly where
//            the maker stopped (each corner carries how far it was finished; `part` lets a tracer bring a thing on)
//   Strokes  pencil: camera-facing strokes, never thinner than a pixel and a bit, so they hold from across the country;
//            what is only construction trembles a little, a few times a second (it was never settled)
//
// Both are batches: everything of a place goes in one of each, one draw apiece. The wash is lit and shadowed like the
// rest of the world (MeshLambertMaterial); it is the ground's cousin, not the Drafts' (draftMaterial.js), which are not.

import * as THREE from 'three';

export const INK = [0.1, 0.082, 0.07], PENCIL = [0.26, 0.225, 0.19], FAINT = [0.42, 0.375, 0.32], TERRA = [0.5, 0.135, 0.05];
export const PAPER = [0.95, 0.915, 0.84], SHADE = [0.76, 0.705, 0.615], TEAL = [0.36, 0.56, 0.52], ROSE = [0.8, 0.5, 0.37], OCHRE = [0.86, 0.68, 0.42];
/** Pieces of the drawing that can be brought on by themselves. 0..6 traced by the Drafts; 8..13 the walls (fight.js); from
 *  NEAR on, those that draw themselves as he comes up to them (studies.js): their lines first, a stroke at a time, then
 *  their wash; and only a ghost of the lines when he has gone. uFill[part] 0..1 (0..6 and the walls: added to the wash). */
export const PARTS = 26, NEAR = 14;
const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

export class Wash {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.i = []; }
  get count() { return this.p.length / 3; }
  vert(x, y, z, nx, ny, nz, col, fin, part = -1) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2]); this.f.push(fin, part); return this.count - 1; }
  /** A flat piece a b c d (corners in order), finished to `fin` (one number, or one a corner), cut `cut` across so the finish grades. */
  quad(a, b, c, d, col, fin = 1.4, { part = -1, cut = 1 } = {}) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const F = Array.isArray(fin) ? fin : [fin, fin, fin, fin], base = this.count, m = (p, q, t) => p + (q - p) * t;
    for (let j = 0; j <= cut; j++) for (let i = 0; i <= cut; i++) {
      const u = i / cut, v = j / cut, P = [0, 1, 2].map((k) => m(m(a[k], b[k], u), m(d[k], c[k], u), v));
      this.vert(P[0], P[1], P[2], nx, ny, nz, col, m(m(F[0], F[1], u), m(F[3], F[2], u), v), part);
    }
    for (let j = 0; j < cut; j++) for (let i = 0; i < cut; i++) { const o = base + j * (cut + 1) + i; this.i.push(o, o + 1, o + cut + 2, o, o + cut + 2, o + cut + 1); }
  }
  /** A box: middle (x, z), half sizes, turned by yaw, from y0 to y1; fin(x, y, z) or a number. No underside. */
  box(x, z, hx, hz, yaw, y0, y1, col, fin = 1.4, o = {}) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (lx, lz, y) => [x + lx * c + lz * s, y, z - lx * s + lz * c], ff = typeof fin === 'function' ? (q) => fin(...q) : () => fin;
    const Q = (a, b, cc, d) => this.quad(a, b, cc, d, col, [ff(a), ff(b), ff(cc), ff(d)], o);
    const A = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
    for (let k = 0; k < 4; k++) { const [ax, az] = A[(k + 1) % 4], [bx, bz] = A[k]; Q(P(ax, az, y0), P(bx, bz, y0), P(bx, bz, y1), P(ax, az, y1)); }
    Q(P(-hx, hz, y1), P(hx, hz, y1), P(hx, -hz, y1), P(-hx, -hz, y1));
  }
  /** Turned about an upright axis: rows [[y, r, fin]...]. */
  turned(x, z, rows, col, { seg = 14, part = -1, a0 = 0, a1 = Math.PI * 2 } = {}) {
    const base = this.count;
    rows.forEach(([y, r, fin], j) => {
      const p = rows[Math.max(0, j - 1)], q = rows[Math.min(rows.length - 1, j + 1)], dy = q[0] - p[0], dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1;
      for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, cs = Math.cos(a), sn = Math.sin(a); this.vert(x + cs * r, y, z + sn * r, cs * dy / l, -dr / l, sn * dy / l, col, fin, part); }
    });
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < seg; i++) { const o = base + j * (seg + 1) + i, u = o + seg + 1; this.i.push(o, u, o + 1, o + 1, u, u + 1); }
  }
  /** A tube along points [[x, y, z, r, fin]...] (a trunk, a bough). */
  tube(P, col, { seg = 7, part = -1 } = {}) {
    const base = this.count, up = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    P.forEach((p, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); up.set(0, 0, 1); N.crossVectors(up, T).normalize(); B.crossVectors(T, N);
      for (let i = 0; i <= seg; i++) { const q = i / seg * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s; this.vert(p[0] + x * p[3], p[1] + y * p[3], p[2] + z * p[3], x, y, z, col, p[4], part); } });
    for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < seg; i++) { const o = base + j * (seg + 1) + i, u = o + seg + 1; this.i.push(o, o + 1, u, o + 1, u + 1, u); }
  }
  geometry() { const it = this.made(); let d; do d = it.next(); while (!d.done); return d.value; }
  /** The same, an attribute at a time. */
  *made() {
    const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    A('position', this.p, 3); yield; A('normal', this.n, 3); yield; A('aCol', this.c, 3); yield; A('aFin', this.f, 2); yield;
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); yield; g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}

export class Strokes {
  constructor(seed = 1) { this.p = []; this.d = []; this.l = []; this.c = []; this.i = []; this.q = []; this.s = seed; this.n = 0; this.pt = -1; this.len = 0; this._from = 0; }
  /** What is drawn between begin(k) and end() belongs to part k, and comes on in the order it was drawn in. */
  begin(k) { this.pt = k; this.len = 0; this._from = this.q.length; }
  end() { const L = this.len || 1; for (let i = this._from + 1; i < this.q.length; i += 2) this.q[i] /= L; this.pt = -1; }
  _r() { return hash(++this.s); }
  /** One stroke along points [[x, y, z]...]; w metres, a alpha at its ends and middle, live: how much it trembles. */
  path(P, col = PENCIL, w = 0.03, a = 0.85, live = 0) {
    const base = this.n, N = P.length, sd = this._r() * 40;
    for (let j = 0; j < N; j++) {
      const p = P[j], A = P[Math.max(0, j - 1)], B = P[Math.min(N - 1, j + 1)]; if (j && this.pt >= 0) this.len += 0.25 + Math.hypot(p[0] - A[0], p[1] - A[1], p[2] - A[2]);
      for (const s of [1, -1]) { this.p.push(p[0], p[1], p[2]); this.d.push(B[0] - A[0], B[1] - A[1], B[2] - A[2]); this.l.push(s, w, N > 2 && (j === 0 || j === N - 1) ? a * 0.55 : a, live); this.c.push(col[0], col[1], col[2], sd); this.q.push(this.pt, this.len); this.n++; }
      if (j) { const o = base + (j - 1) * 2; this.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
  }
  /** A ruled line: past both its ends, and drawn again a hair off when it matters (twice). */
  line(a, b, col = PENCIL, w = 0.03, { over = 0.12, al = 0.85, twice = false, live = 0, off = 0.02 } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, k = over / L, go = (e, wd, aa) => {
      const j = () => (this._r() - 0.5) * 2 * e;
      this.path([[a[0] - (b[0] - a[0]) * k + j(), a[1] - (b[1] - a[1]) * k + j(), a[2] - (b[2] - a[2]) * k + j()], [b[0] + (b[0] - a[0]) * k + j(), b[1] + (b[1] - a[1]) * k + j(), b[2] + (b[2] - a[2]) * k + j()]], col, wd, aa, live);
    };
    go(off * 0.3, w, al); if (twice) go(off * 1.6, w * 0.7, al * 0.7);
  }
  /** A ring (or part of one) in the plane of unit vectors u, v. */
  ring(c, u, v, ru, rv, col = FAINT, w = 0.02, { al = 0.7, a0 = 0, a1 = Math.PI * 2.08, n = 22, live = 0 } = {}) {
    const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, k = 1 + 0.02 * i / n, cs = Math.cos(a) * ru * k, sn = Math.sin(a) * rv * k; P.push([c[0] + u[0] * cs + v[0] * sn, c[1] + u[1] * cs + v[1] * sn, c[2] + u[2] * cs + v[2] * sn]); }
    this.path(P, col, w, al, live);
  }
  hoop(x, y, z, r, col, w, o) { this.ring([x, y, z], [1, 0, 0], [0, 0, 1], r, r, col, w, o); }
  /** The Makers' hand: level strokes like beds, with little uprights. (x, y, z) its start, along (ux, uz) on the flat or up a face. */
  note(x, y, z, ux, uz, { rows = 3, s = 1, flat = true, col = PENCIL } = {}) {
    for (let r = 0; r < rows; r++) {
      const l = (0.5 + this._r() * 0.7) * s, o = r * 0.2 * s, bx = flat ? x - uz * o : x, bz = flat ? z + ux * o : z, by = flat ? y : y - o;
      this.path([[bx, by, bz], [bx + ux * l, by, bz + uz * l]], col, 0.022 * s, 0.8);
      for (let k = 0; k < 3; k++) { const t = this._r() * 0.9 * l, h = 0.09 * s, X = bx + ux * t, Z = bz + uz * t; this.path(flat ? [[X, by, Z], [X + uz * h, by, Z - ux * h]] : [[X, by, Z], [X, by + h, Z]], col, 0.02 * s, 0.8); }
    }
  }
  geometry() { const it = this.made(); let d; do d = it.next(); while (!d.done); return d.value; }
  /** The same, an attribute at a time. */
  *made() {
    const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    A('position', this.p, 3); yield; A('aDir', this.d, 3); yield; A('aLine', this.l, 4); yield; A('aInk', this.c, 4); yield; A('aPart', this.q, 2); yield;
    g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); yield; g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}

/** Shared by all of it: the noise texture, the sun, the redraw count, what the tracers have filled in. */
export function drawingUniforms(world, sunDir) {
  return { uNoise: world.shared.uNoise, uSunW: { value: sunDir }, uBoil: { value: 0 }, uFill: { value: new Float32Array(PARTS) }, uPx: { value: 0.0016 }, uGust: { value: 0 }, uT: { value: 0 } };
}

/** What every drawn surface shares: hatching that answers the light, in world space (three.js lights it afterwards). */
export const HATCH = /* glsl */`
  float hStroke(float c, float t) { float d = abs(fract(c) - 0.5), w = fwidth(c) * 0.8; return mix(1.0 - smoothstep(t * 0.5 - w, t * 0.5 + w, d), t, smoothstep(0.3, 0.7, fwidth(c))); }
  float hatch(vec3 p, float dark, float n) {
    float w = (n - 0.5) * 0.4;
    float a = hStroke((p.x + p.z) * 6.5 + p.y * 9.0 + w, 0.2) * smoothstep(0.16, 0.34, dark);
    a = max(a, hStroke((p.x - p.z) * 7.5 + p.y * 7.0 + w + 0.4, 0.2) * smoothstep(0.46, 0.64, dark));
    return max(a, hStroke(p.y * 11.0 + (p.x - p.z) * 1.5 + w, 0.22) * smoothstep(0.74, 0.9, dark));
  }`;

export function washMaterial(U) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aCol; attribute vec2 aFin; uniform float uFill[${PARTS}]; uniform float uGust, uT; varying vec3 vCol; varying float vFin; varying vec3 vPW; varying vec3 vNW;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vCol = aCol; vFin = aFin.x; if (aFin.y > -0.5) { float fl = uFill[int(aFin.y + 0.5)]; vFin += aFin.y > ${NEAR - 0.5} ? 3.4 * smoothstep(0.45, 1.0, fl) - 3.4 : fl; }
      // (leaves: what is hung on the trees stirs)
      if (aFin.x > 6.5) { vFin -= 6.0; float sw = sin(uT * 1.7 + position.x * 0.9 + position.z * 1.3) * (0.02 + 0.13 * uGust) + 0.12 * uGust; transformed.x += sw; transformed.y += sw * 0.3 * sin(position.x * 5.0 + uT * 2.3); }
      vPW = position; vNW = normal;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uNoise; uniform vec3 uSunW; uniform float uBoil; varying vec3 vCol; varying float vFin; varying vec3 vPW; varying vec3 vNW; ${HATCH}`)
      .replace('#include <color_fragment>', `
      vec2 q = abs(vNW.y) > 0.6 ? vPW.xz : vec2(dot(vPW.xz, vec2(0.7, 0.72)), vPW.y);
      vec3 n1 = texture2D(uNoise, q * 0.21).rgb, n2 = texture2D(uNoise, q * 1.7).rgb;
      // where the drawing stops it stops raggedly, in loose strokes along the hatching
      float fe = vFin - 0.5 - (n1.r - 0.5) * 0.55 - (n2.g - 0.5) * 0.3 - (hStroke((vPW.x + vPW.z) * 3.2 + vPW.y * 4.5 + n1.g, 0.5) - 0.5) * 0.22;
      if (fe < 0.0) discard;
      float facing = dot(normalize(vNW), uSunW); if (!gl_FrontFacing) facing = -facing;
      float dark = 1.0 - smoothstep(-0.25, 0.75, facing);
      vec3 wash = vCol * (0.93 + 0.14 * n2.r) * (0.94 + 0.12 * n1.b);
      // the wash pooled a little darker where the brush was lifted
      wash *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.16, fe));
      float gr = max(hatch(vPW, dark * 0.95, n1.g) * 0.6, (1.0 - smoothstep(0.0, 0.05, fe)) * 0.55);
      diffuseColor.rgb = mix(wash, vec3(0.2, 0.17, 0.145), gr);`);
  };
  m.customProgramCacheKey = () => 'blank-wash'; return m;
}

export function strokeMaterial(U) {
  const F = THREE.UniformsLib.fog;
  return new THREE.ShaderMaterial({
    uniforms: { uBoil: U.uBoil, uPx: U.uPx, uNight: (U.uNight = U.uNight || { value: 0 }), uFill: U.uFill, fogColor: F.fogColor, fogDensity: F.fogDensity, fogNear: F.fogNear, fogFar: F.fogFar },
    vertexShader: /* glsl */`
      attribute vec3 aDir; attribute vec4 aLine; attribute vec4 aInk; attribute vec2 aPart; uniform float uBoil, uPx, uFill[${PARTS}]; varying float vT; varying float vS; varying float vA; varying vec3 vC;
      #include <fog_pars_vertex>
      float h1(float n) { return fract(sin(n * 91.7) * 4358.3); }
      void main() {
        vec3 p = position; float b = uBoil + aInk.w * 7.0;
        p += (vec3(h1(b), h1(b + 3.1), h1(b + 7.7)) - 0.5) * aLine.w;
        vec3 v = cameraPosition - p; float d = length(v); v /= max(d, 1e-3);
        vec3 s = cross(normalize(aDir), v); float sl = length(s); s = sl > 1e-3 ? s / sl : vec3(0.0, 1.0, 0.0);
        float px = d * uPx, w = max(aLine.y * 1.45, px);
        vA = aLine.z * mix(1.0, clamp(aLine.y * 1.45 / px, 0.0, 1.0), 0.35); vS = aLine.x; vC = aInk.xyz; vT = aPart.x < -0.5 ? -1.0 : aPart.y - uFill[int(aPart.x + 0.5)] * 1.75;
        vec4 mvPosition = viewMatrix * vec4(p + s * aLine.x * w * 0.5 + v * min(0.03, d * 0.002), 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; varying float vT; varying float vS; varying float vA; varying vec3 vC;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        float a = (1.0 - smoothstep(0.45, 1.0, abs(vS))) * vA; a *= mix(1.0, 0.17, smoothstep(0.0, 0.012, vT)); if (a < 0.01) discard;
        gl_FragColor = vec4(vC * (1.0 - 0.75 * min(1.0, uNight * 1.8)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
}
