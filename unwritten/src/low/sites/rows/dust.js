// The dust going up off the jars' shoulders, all of it, once: eight grains to a jar, let go as the note reaches its
// row, hanging lit, and coming down. One draw, moved on the graphics card; drawn only while it is up.
import * as THREE from 'three';
import { makeRng, TAU } from '../../../core/math.js';
import { PLACES, NROWS, ROWS } from './field.js';

const PER = 8, PUFF = 26;
export class Dust {
  constructor(group, jars) {
    const n = PLACES.length * PER + PUFF, P = new Float32Array(n * 3), A = new Float32Array(n * 4), r = makeRng(66); let o = 0;
    for (const p of PLACES) for (let k = 0; k < PER; k++, o++) { const a = r() * TAU, q = 0.28 + r() * 0.24; P[o * 3] = p.x + Math.cos(a) * q; P[o * 3 + 1] = p.y + jars.h[p.id] * (0.72 + 0.2 * r()); P[o * 3 + 2] = p.z + Math.sin(a) * q; A[o * 4] = 0.9 + p.row * 0.52 + Math.abs(p.k / ROWS[p.row].n - 0.5) * 0.7 + r() * 0.5; A[o * 4 + 1] = r(); A[o * 4 + 2] = a; A[o * 4 + 3] = 0.6 + r() * 0.8; }
    this.p0 = o; for (; o < n; o++) { A[o * 4] = 1e6; A[o * 4 + 1] = r(); A[o * 4 + 2] = r() * TAU; A[o * 4 + 3] = 0.5 + r() * 0.6; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 4));
    const U = this.U = { uT: { value: 0 }, uT2: { value: 0 }, uPx: { value: 1 }, uC: { value: new THREE.Color('#ecdcb4') }, uL: { value: new THREE.Color('#d9f3e4') }, uNight: { value: 0 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec4 aA; uniform float uT; uniform float uT2; varying float vA; varying float vG;
        void main() { float pf = step(1e5, aA.x), u = mix(uT - aA.x, uT2, pf), L = mix(9.0, 1.6, pf) * aA.w, k = clamp(u / L, 0.0, 1.0); vec3 p = position; vA = 0.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          if (u > 0.0 && k < 1.0) { float up = 1.0 - exp(-u * 1.7), h = mix(1.7, 0.12, pf) * aA.w; p.y += h * up - mix(2.6, 0.1, pf) * k * k * k; float o = 0.35 * up * aA.w; p.x += cos(aA.z + u * 0.35) * o + 0.32 * k * u * 0.3; p.z += sin(aA.z + u * 0.35) * o;
            vA = smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.55, 1.0, k)); vG = exp(-u * 0.55); vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp((34.0 + 70.0 * aA.y) * aA.w * mix(1.0, 0.7, pf) / -v.z * 2.0, 2.0, 44.0); } }`,
      fragmentShader: `uniform vec3 uC; uniform vec3 uL; uniform float uNight; varying float vA; varying float vG; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 1.5) * vA * mix(0.4, 0.75, vG); if (a < 0.004) discard; gl_FragColor = vec4(mix(uC * (1.0 - 0.72 * uNight), uL * 1.9, vG * 0.8), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.visible = false; this.pts.name = 'rows-dust'; this.pts.renderOrder = 3; group.add(this.pts); this.puffT = 9; void NROWS;
  }
  /** A little of it, at (x, y, z). */
  puff(x, y, z, r) { const P = this.pts.geometry.attributes.position, A = this.pts.geometry.attributes.aA; for (let i = 0; i < PUFF; i++) { const a = A.getZ(this.p0 + i), q = r * (0.7 + 0.5 * A.getY(this.p0 + i)); P.setXYZ(this.p0 + i, x + Math.cos(a) * q, y, z + Math.sin(a) * q); } P.needsUpdate = true; this.puffT = 0; }
  update(dt, lift, night) { this.puffT += dt; const on = lift > 0 && lift < 24; this.pts.visible = on || this.puffT < 2; if (!this.pts.visible) return; this.U.uT.value = on ? lift : 0; this.U.uT2.value = this.puffT; this.U.uNight.value = night; }
}
