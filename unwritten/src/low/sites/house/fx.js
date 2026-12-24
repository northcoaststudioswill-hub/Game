// What moves, shines and drains in the Way-House (house.js says when): the light in the floor's roads and rings, the
// small jars' and the small kiln's glow, the town's water, the ash in the hearth and its light up into the roof, the
// hung jars, the seats, and the lights that get up from them.
//
// The floor's lights are one mesh in one draw. Every piece of it belongs to a channel; a channel has a level and a
// place reached (how far along a road a pulse is, how far round a ring has filled): fx.L[ch], fx.P[ch].

import * as THREE from 'three';
import { TAU, lerp, damp, clamp01, smoothstep } from '../../../core/math.js';
import { glowSprite } from '../../../gameplay/lightLines.js';
import { roadLine } from '../../height.js';
import { lineZ } from '../../plan.js';
import { C, FY, WAYS, RINGS, BOWL, SEATS, HEARTH, relief, mapX, mapZ } from './plan.js';
import { floorSheet, floorLine, strip, ringLine, JARS, CHAMBERS } from './floor.js';

export const CH = { long: 0, kiln: 1, rows: 2, town: 3, blank: 4, ring: { rows: 5, town: 6, kiln: 7, blank: 8 }, jars: 9, mouths: 10, line: 11, seat: 12 };
const NC = CH.seat + SEATS.length, y = (x, z) => FY + relief(x, z);

export class HouseFx {
  constructor(site, h) {
    this.site = site; this.h = h; this.L = new Float32Array(NC); this.P = new Float32Array(NC).fill(-9); this.t = 0;
    this.glow = 0; this.night = 0; this.water = 1; this.motes = null;
    this._marks(); this._water(); this._hearth(); this._lit();
  }
  // ---------------------------------------------------------------- the floor's lights
  _marks() {
    const pos = [], aA = [], aS = [], idx = [];
    const put = (S, ch, kind, w) => { const b = pos.length / 3; pos.push(...S.pos); for (let i = 0; i < S.uv.length / 2; i++) { aA.push(ch, kind, S.uv[i * 2]); aS.push(0, S.uv[i * 2 + 1]); } for (const i of S.idx) idx.push(i + b); void w; };
    const spot = (x, yy, z, r, ch, kind, t) => { const b = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + u * r, yy, z + v * r); aA.push(ch, kind, t); aS.push(u, v); } idx.push(b, b + 2, b + 1, b, b + 3, b + 2); };
    for (const w of WAYS) put(strip(floorLine(w.id), 0.24, y, 0.024), CH[w.id], 0);
    for (const id in RINGS) put(strip(ringLine(RINGS[id], 72), 0.12, y, 0.026), CH.ring[id], 1);
    { const L = []; for (let X = 590; X <= 836; X += 4) L.push([mapX(X), mapZ(lineZ(X) - 34 + 9 * Math.sin(X * 0.031)), (X - 590) / 246]); put(strip(L, 0.1, y, 0.024), CH.line, 1); }
    for (const [x, z, k] of JARS) spot(x, y(x, z) + 0.135, z, 0.12, CH.jars, 2, k);
    CHAMBERS.forEach(([x, z, r, yaw], i) => { for (const sd of [-1, 1]) spot(x + Math.cos(yaw) * (r * 1.05 + 0.05) * sd, y(x, z) + 0.03, z - Math.sin(yaw) * (r * 1.05 + 0.05) * sd, 0.15, CH.mouths, 2, i / CHAMBERS.length); });
    SEATS.forEach((s, i) => spot(s.x, FY + 0.45, s.z, 0.36, CH.seat + i, 3, i));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(aA, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 2)); g.setIndex(idx); g.computeBoundingSphere();
    this.u = { uL: { value: this.L }, uP: { value: this.P }, uT: { value: 0 }, uNight: { value: 0 } };
    const m = this.marks = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec3 aA; attribute vec2 aS; uniform float uL[${NC}]; uniform float uP[${NC}]; varying vec2 vS; varying vec3 vK; varying float vP;
        void main() { int c = int(aA.x + 0.5); vS = aS; vK = vec3(uL[c], aA.y, aA.z); vP = uP[c]; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uT; uniform float uNight; varying vec2 vS; varying vec3 vK; varying float vP;
        void main() {
          vec3 warm = vec3(1.0, 0.72, 0.34), teal = vec3(0.36, 0.86, 0.78), col = warm; float a = 0.0, t = vK.z;
          if (vK.y < 0.5) { float s = abs(vS.y), core = exp(-s * s * 26.0) + 0.3 * exp(-s * s * 5.0), p = exp(-pow((t - vP) / 0.42, 2.0)) + 0.35 * exp(-max(0.0, abs(t - vP)) * 1.6);
            a = core * (vK.x * (0.42 + 0.1 * sin(uT * 1.7 - t * 2.2)) + p * 1.5 * step(-5.0, vP)); }
          else if (vK.y < 1.5) { float s = abs(vS.y), core = exp(-s * s * 20.0) + 0.3 * exp(-s * s * 4.0), on = smoothstep(vP, vP - 0.03, t);
            a = core * vK.x * (on * 0.75 + 1.4 * exp(-pow((t - vP) / 0.02, 2.0)) * step(0.001, vP) * step(vP, 0.999)); }
          else if (vK.y < 2.5) { float r = length(vS), on = smoothstep(vP, vP - 0.05, t); col = mix(teal, warm, step(0.5, vK.x - 1.0)); float L = min(vK.x, 1.0);
            a = L * on * (exp(-r * r * 14.0) * 0.9 + 0.35 * exp(-r * r * 3.5)) * (0.8 + 0.2 * sin(uT * 1.3 + t * 37.0)) * (1.0 - smoothstep(0.8, 1.0, r)); a += L * 1.2 * exp(-pow((t - vP) / 0.05, 2.0)) * exp(-r * r * 6.0) * step(0.001, vP) * step(vP, 0.999); }
          else { float r = length(vS); a = vK.x * (exp(-r * r * 4.0) * 1.5) * (1.0 - smoothstep(0.75, 1.0, r)) * (0.9 + 0.1 * sin(uT * 0.9 + t * 2.1)); col = vec3(1.0, 0.8, 0.5); }
          a *= 0.72 + 0.4 * uNight; if (a < 0.004) discard; gl_FragColor = vec4(col * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.name = 'house-marks'; m.renderOrder = 6; m.visible = false; this.site.near.add(m);
  }
  // ---------------------------------------------------------------- the town's water
  _water() {
    const g = new THREE.CircleGeometry(BOWL.r - 0.004, 54); g.rotateX(-Math.PI / 2);
    const m = this.pool = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#3f8580', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.44, depthWrite: false })); m.name = 'house-water'; m.position.set(BOWL.x, FY - 0.05, BOWL.z); m.renderOrder = 4; m.receiveShadow = true; this.site.near.add(m);
  }
  setWater(k) { this.water = k; this.pool.position.y = FY + lerp(-0.262, 0.024, k); }
  // ---------------------------------------------------------------- the hearth
  _hearth() {
    const e = new THREE.CircleGeometry(0.93, 28); e.rotateX(-Math.PI / 2);
    this.uH = { uA: { value: 0 }, uT: this.u.uT };
    const m = this.embers = new THREE.Mesh(e, new THREE.ShaderMaterial({ uniforms: this.uH, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xz; vec3 p = position; p.y += 0.105 * sqrt(clamp(1.0 - length(p.xz) / 0.99, 0.0, 1.0)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: `uniform float uA; uniform float uT; varying vec2 vP;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { float r = length(vP), c = abs(n(vP * 7.0) - 0.5) * 2.0, v = 1.0 - smoothstep(0.02, 0.2, c), b = 0.6 + 0.4 * n(vP * 3.0 + vec2(uT * 0.22, -uT * 0.17));
          float a = uA * (1.0 - smoothstep(0.35, 0.93, r)) * (v * 1.3 * b + 0.5 * exp(-r * r * 7.0) * b); if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.8, 0.45), clamp(v * b * uA, 0.0, 1.0)) * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.position.set(C.x, FY + 0.112, C.z); m.name = 'house-embers'; m.renderOrder = 5; m.visible = false; this.site.near.add(m);
    // the light going up to the eye
    const cg = new THREE.CylinderGeometry(1.55, 0.6, 11.6, 24, 1, true); cg.translate(0, 5.8, 0); this.uC = { uA: { value: 0 }, uT: this.u.uT };
    const cm = this.column = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: this.uC, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vH; varying vec3 vN; varying vec3 vV; varying float vA; void main() { vH = position.y / 11.6; vA = atan(position.z, position.x); vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uA; uniform float uT; varying float vH; varying vec3 vN; varying vec3 vV; varying float vA;
        void main() { float f = pow(abs(dot(normalize(vN), normalize(vV))), 3.2), s = 0.75 + 0.25 * sin(vA * 5.0 + uT * 0.3 + vH * 4.0); float a = uA * f * s * (1.0 - vH) * smoothstep(0.0, 0.06, vH) * 0.1 + uA * f * 0.03 * smoothstep(1.0, 0.8, vH) * smoothstep(0.0, 0.06, vH); if (a < 0.002) discard; gl_FragColor = vec4(vec3(1.0, 0.74, 0.4) * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); cm.position.set(C.x, FY + 0.3, C.z); cm.name = 'house-column'; cm.renderOrder = 7; cm.visible = false; this.site.near.add(cm);
  }
  /** The hearth's light on what stands round it (no lamp: a second, warm pass over the same stones, after dark). */
  _lit() {
    this.uW = { uA: { value: 0 }, uAt: { value: new THREE.Vector3(C.x, FY + 0.9, C.z) } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.uW, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uA; uniform vec3 uAt; varying vec3 vW; varying vec3 vN;
        void main() { vec3 d = uAt - vW; float l = length(d), k = clamp(dot(normalize(vN), d / l) * 0.85 + 0.15, 0.0, 1.0); float a = uA * k * 6.5 / (9.0 + l * l); if (a < 0.003) discard; gl_FragColor = vec4(vec3(1.0, 0.62, 0.29) * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.lit = ['ceiling', 'pillars', 'floor', 'stone'].map((k) => { const m = new THREE.Mesh(k === 'floor' ? floorSheet(y) : this.h[k].geometry, mat); m.name = 'house-lit'; m.visible = false; m.renderOrder = 3; this.site.near.add(m); return m; });
  }

  // ---------------------------------------------------------------- the lights that get up and go
  /** Lights leaving the seats: list of { seat, way, t0 }. */
  startMotes(list) {
    const n = list.length, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(n), 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aL; varying float vL; void main() { vL = aL; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(520.0 / max(1.0, -mv.z), 3.0, 130.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `varying float vL; void main() { float r = length(gl_PointCoord * 2.0 - 1.0); float a = vL * (exp(-r * r * 22.0) + 0.3 * exp(-r * r * 5.0)) * (1.0 - smoothstep(0.8, 1.0, r)); if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.7, 0.36), vec3(1.0, 0.93, 0.76), exp(-r * r * 20.0)) * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 32; m.name = 'house-motes';
    const paths = list.map((q) => { const s = SEATS[q.seat], w = WAYS.find((e) => e.id === q.way), ca = Math.cos(w.a), sa = Math.sin(w.a), P = [[s.x, FY + 0.62, s.z], [C.x + Math.cos(s.a) * 2.3, FY + 1.05, C.z + Math.sin(s.a) * 2.3]];
      const d = Math.atan2(Math.sin(w.a - s.a), Math.cos(w.a - s.a)); for (let k = 1; k <= 3; k++) { const a = s.a + d * k / 3, r = lerp(2.25, 3.6, k / 3); P.push([C.x + Math.cos(a) * r, FY + 1.1, C.z + Math.sin(a) * r]); }
      P.push([C.x + ca * 12.5, FY + 1.12, C.z + sa * 12.5]); const R = roadLine(q.way), L = q.way === 'long' ? R.slice().reverse() : R; for (let i = 1; i < Math.min(9, L.length); i++) P.push([L[i].x, L[i].y + 1.15, L[i].z]);
      const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]) + Math.abs(P[i][1] - P[i - 1][1])); return { P, S }; });
    this.motes = { m, list, paths, t: 0 }; this.site.near.add(m);
  }
  _motes(dt) {
    const M = this.motes; M.t += dt; const A = M.m.geometry.attributes, p = A.position.array, l = A.aL.array; let alive = false;
    M.list.forEach((q, i) => {
      const t = M.t - q.t0, Q = M.paths[i], len = Q.S[Q.S.length - 1], s = t <= 0 ? 0 : 0.7 * Math.min(t, 1.6) + 2.6 * Math.max(0, t - 1.6); let k = 0; while (k < Q.S.length - 2 && Q.S[k + 1] < s) k++;
      const u = clamp01((s - Q.S[k]) / (Q.S[k + 1] - Q.S[k])), a = Q.P[k], b = Q.P[k + 1]; p[i * 3] = lerp(a[0], b[0], u); p[i * 3 + 1] = lerp(a[1], b[1], u) + 0.035 * Math.sin(s * 4.4) * clamp01(t); p[i * 3 + 2] = lerp(a[2], b[2], u);
      l[i] = t <= 0 ? 0 : smoothstep(0, 0.6, t) * (1 - smoothstep(len - 14, len - 0.5, s)); if (s < len) alive = true;
    });
    A.position.needsUpdate = A.aL.needsUpdate = true;
    if (!alive) { this.site.near.remove(M.m); M.m.geometry.dispose(); M.m.material.dispose(); this.motes = null; }
  }

  update(dt, ctx, glow, gust) {
    this.t += dt; this.u.uT.value = this.t; this.u.uNight.value = ctx.night; this.glow = glow;
    let on = false; for (let i = 0; i < NC; i++) if (this.L[i] > 0.002 || (i < 5 && this.P[i] > -5)) { on = true; break; } this.marks.visible = on;
    const fl = 0.9 + 0.06 * Math.sin(this.t * 5.1) + 0.04 * Math.sin(this.t * 8.7 + 1);
    this.uH.uA.value = glow * (1.1 + 0.7 * ctx.night) * fl; this.embers.visible = glow > 0.01;
    this.uC.uA.value = glow * (0.12 + 1.0 * ctx.night) * fl; this.column.visible = this.uC.uA.value > 0.02;
    const w = this.uW.uA.value = glow * ctx.night * fl * 1.7; for (const m of this.lit) m.visible = w > 0.02;
    if (this.motes) this._motes(dt);
    // the hung jars: a slow swing, more in a gust, and out of his way as he brushes by
    const p = ctx.pos; let far = ctx.d > 40; if (far) return;
    this.h.hungAt.forEach((J, i) => {
      const dx = p.x - J.x, dz = p.z - J.z, d = Math.hypot(dx, dz); let f = 0.05 * Math.sin(this.t * 0.83 + J.ph) + gust * 0.5 * Math.sin(this.t * 2.1 + J.ph * 2);
      if (d < 0.75 && p.y < J.y - 1) f += (0.75 - d) * 5 * Math.sign(-(dx * Math.sin(J.yaw) + dz * Math.cos(J.yaw)) || 1);
      J.v += (-9.8 / J.L * Math.sin(J.a) - 0.7 * J.v + f) * dt; J.a += J.v * dt;
      _e.set(J.a, J.yaw, 0, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(J.x, J.y, J.z), _q, _s.set(1, J.L, 1)); this.h.hung.setMatrixAt(i, _m);
    });
    this.h.hung.instanceMatrix.needsUpdate = true;
  }
}
/** The light over the eye after dark, seen from all over the country. */
export function beacon(group) { const s = glowSprite('#ffe9bd', '#f0a046'); s.position.set(C.x, FY + 12.9, C.z); s.visible = false; s.name = 'house-beacon'; group.add(s); return s; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
void damp; void TAU; void HEARTH;
