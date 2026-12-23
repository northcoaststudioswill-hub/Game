// The light that comes in through the eye: a leaning shaft of it, over the floor from the west side to the east as the
// day goes, and the moon's after dark, with the dust that is in it. It goes where the sun is (game.sunDir), so it is
// where the lit place on the floor is. Found for each pixel as the length of its line of sight inside the shaft, so it
// can be stood in. He stirs the dust as he goes through it.
//
//   at(x, h, z)   0..1  how much a point h metres over the floor is in it now

import * as THREE from 'three';
import { damp, smoothstep, clamp01, makeRng, TAU } from '../../../core/math.js';
import { C, FY, EYE, EYE_Y } from './plan.js';

const RI = EYE * 0.97, RO = EYE * 1.12, UP = 1.15, N = 260;
export class EyeLight {
  constructor(site) {
    const u = this.u = { uS: { value: new THREE.Vector2(1, -1) }, uA: { value: 0 }, uCol: { value: new THREE.Color('#fff0d1') }, uT: { value: 0 }, uAt: { value: new THREE.Vector3(C.x, FY, C.z) }, uMe: { value: new THREE.Vector4() }, uNoise: site.world.shared.uNoise };
    this.first = true; this.sx = 0; this.sz = 0;
    const g = new THREE.CylinderGeometry(1, 1, 1, 36, 1); g.translate(0, 0.5, 0);
    const lens = `uniform vec2 uS; uniform float uA; uniform vec3 uCol; uniform float uT; uniform vec3 uAt;`;
    const m = this.shaft = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      vertexShader: `${lens} varying vec3 vR; void main() { float h = position.y * ${EYE_Y.toFixed(2)} + 0.015; vR = vec3(position.x * ${RI.toFixed(3)} + uS.x * (${EYE_Y.toFixed(2)} - h), h, position.z * ${RI.toFixed(3)} + uS.y * (${EYE_Y.toFixed(2)} - h)); gl_Position = projectionMatrix * viewMatrix * vec4(uAt + vR, 1.0); }`,
      fragmentShader: `${lens} uniform sampler2D uNoise; varying vec3 vR;
        vec2 cut(vec2 o, vec2 d, float r) { float a = dot(d, d), b = dot(o, d), c = dot(o, o) - r * r, q = b * b - a * c; if (q <= 0.0 || a < 1e-6) return vec2(1.0, 0.0); q = sqrt(q); return vec2(-b - q, -b + q) / a; }
        void main() {
          vec3 ro = cameraPosition - uAt, rd = normalize(vR - ro); float far = length(vR - ro);
          vec2 o = ro.xz - uS * (${EYE_Y.toFixed(2)} - ro.y), d = rd.xz + uS * rd.y, A = cut(o, d, ${RI.toFixed(3)}), B = cut(o - uS * ${UP.toFixed(2)}, d, ${RO.toFixed(3)});
          float t0 = max(max(A.x, B.x), 0.0), t1 = min(min(A.y, B.y), far), L = t1 - t0; if (L <= 0.0) discard;
          float tm = (t0 + t1) * 0.5; vec3 m = ro + rd * tm; vec2 q = o + d * tm;
          float n = texture2D(uNoise, q * 0.115 + vec2(uT * 0.0011, 0.3)).r, w = texture2D(uNoise, q * 0.06 + vec2(m.y * 0.021 - uT * 0.004, uT * 0.003)).g;
          float a = uA * (1.0 - exp(-L * 0.42)) * (0.45 + 1.1 * smoothstep(0.34, 0.68, n)) * (0.7 + 0.6 * w) * (1.0 - smoothstep(9.3, 12.2, length(m.xz))) * (0.72 + 0.28 * smoothstep(0.0, 7.0, m.y)) * smoothstep(0.3, 1.6, tm);
          gl_FragColor = vec4(uCol * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.name = 'house-shaft'; m.frustumCulled = false; m.renderOrder = 7; m.visible = false; site.near.add(m);
    const r = makeRng(8811), pos = new Float32Array(N * 3), s = new Float32Array(N); for (let i = 0; i < N; i++) { const a = r() * TAU, q = Math.sqrt(r()) * EYE; pos[i * 3] = Math.cos(a) * q; pos[i * 3 + 1] = r(); pos[i * 3 + 2] = Math.sin(a) * q; s[i] = r(); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('aR', new THREE.BufferAttribute(s, 1));
    const p = this.dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `${lens} uniform vec4 uMe; attribute float aR; varying float vA;
        void main() { float k = fract(position.y - uT * (0.004 + 0.007 * aR)), h = 0.1 + k * 7.4; vec2 q = position.xz + 0.22 * vec2(sin(uT * 0.21 + aR * 40.0), cos(uT * 0.17 + aR * 71.0)); vec3 w = uAt + vec3(q.x + uS.x * (${EYE_Y.toFixed(2)} - h), h, q.y + uS.y * (${EYE_Y.toFixed(2)} - h));
          vec3 e = w - uMe.xyz - vec3(0.0, 0.9, 0.0); float s = uMe.w * exp(-dot(e, e) * 0.9); w += (normalize(e.xzy).xzy * 0.5 + vec3(-e.z, 0.5, e.x) * 0.5) * s;
          float lit = (1.0 - smoothstep(0.75, 1.0, length(q) / ${RI.toFixed(3)})) * (1.0 - smoothstep(0.8, 1.0, length(q - uS * ${UP.toFixed(2)}) / ${RO.toFixed(3)})) * (1.0 - smoothstep(9.3, 11.5, length(w.xz - uAt.xz)));
          vA = lit * smoothstep(0.0, 0.06, k) * smoothstep(1.0, 0.9, k) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (0.5 + aR) + aR * 90.0), 3.0) + s); vec4 mv = viewMatrix * vec4(w, 1.0); gl_PointSize = clamp((14.0 + 22.0 * aR * aR) / max(0.6, -mv.z), 1.6, 9.0); vA *= smoothstep(26.0, 12.0, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uA; uniform vec3 uCol; varying float vA; void main() { float r = length(gl_PointCoord * 2.0 - 1.0), a = uA * 3.4 * vA * (1.0 - smoothstep(0.2, 1.0, r)); if (a < 0.004) discard; gl_FragColor = vec4(uCol * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); p.name = 'house-dust'; p.frustumCulled = false; p.renderOrder = 8; p.visible = false; site.near.add(p);
  }
  /** What of the light at the floor's height h and point (x, z) comes straight in by the eye. */
  at(x, h, z) { const u = this.u.uS.value, k = EYE_Y - h, qx = x - C.x - u.x * k, qz = z - C.z - u.y * k; return this.u.uA.value <= 0.004 ? 0 : (1 - smoothstep(EYE * 0.8, EYE * 1.15, Math.hypot(qx, qz))) * (1 - smoothstep(EYE * 0.9, EYE * 1.3, Math.hypot(qx - u.x * UP, qz - u.y * UP))); }
  update(dt, ctx, game, sway) {
    const d = game && game.sunDir, u = this.u; if (!d) return; const e = Math.max(0.12, d.y), x = -d.x / e, z = -d.z / e, k = this.first ? 1 : 1 - Math.exp(-dt * 1.2); this.first = false; this.sx += (x - this.sx) * k; this.sz += (z - this.sz) * k;
    const lean = Math.hypot(this.sx, this.sz), n = ctx.night, a = (0.2 * (1 - n) + 0.105 * n) * (1 - smoothstep(1.25, 1.95, lean)) * smoothstep(0.3, 0.45, d.y); u.uA.value = damp(u.uA.value, a, 1.5, dt); this.shaft.visible = this.dust.visible = u.uA.value > 0.004 && ctx.d < 60;
    u.uS.value.set(this.sx, this.sz); u.uT.value += dt * (1 + 2 * sway); if (game.sun) u.uCol.value.copy(game.sun.color); const c = ctx.c; u.uMe.value.set(ctx.pos.x, ctx.pos.y, ctx.pos.z, damp(u.uMe.value.w, c ? clamp01(c.speed / 3) : 0, 1.4, dt));
  }
}
