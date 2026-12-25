/**
 * What flies off: sparks, chips of glaze, small brass springs, dust, the smear behind a blade, and rings on the ground.
 * One set of each for the whole fight, a draw apiece, made the first time anybody fights and drawn only while something
 * is in the air. No blood in this city: things crack, and things come loose.
 */
import * as THREE from 'three';
import { airMaterial, OUT } from '../ambience.js';
import { cityMaterialOf, cutThing } from '../life/cut.js';
import { F, tint } from '../city/kit.js';

const N = { spark: 72, chip: 72, dust: 40 }, SMEAR = 22;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const rnd = (a, b) => a + Math.random() * (b - a);

export class Sparks {
  constructor(G) {
    this.G = G; this.g = new THREE.Group(); this.g.userData.managed = true; G.scene.add(this.g);
    const quad = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k of ['a', 'b', 'c']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0; return g; };
    const put = (geo, mat, order = 5) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; m.matrixAutoUpdate = false; this.g.add(m); return m; };
    // a: where, width · b: along, brightness · c: colour
    this.spark = put(quad(N.spark), airMaterial({ blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 a, b, c; varying vec2 vP; varying vec3 vC; void main() { vP = position.xy; vC = c.rgb * b.w; vec3 d = b.xyz, v = normalize(cross(d + vec3(0.0, 1e-4, 0.0), a.xyz - cameraPosition)); gl_Position = projectionMatrix * viewMatrix * vec4(a.xyz + d * position.y * 0.5 + v * position.x * a.w, 1.0); }`,
      fragmentShader: `varying vec2 vP; varying vec3 vC; void main() { float k = (1.0 - vP.x * vP.x) * (1.0 - vP.y * vP.y); gl_FragColor = vec4(vC * k, 1.0); ${OUT} }` }));
    this.dust = put(quad(N.dust), airMaterial({
      vertexShader: `attribute vec4 a, b, c; varying vec2 vP; varying vec4 vC; varying float vS; uniform vec3 uSunCol, uAmbient; void main() { vP = position.xy; vC = vec4(c.rgb * (uAmbient * 1.2 + uSunCol * 0.6), b.w); vS = c.w; vec4 v = viewMatrix * vec4(a.xyz, 1.0); v.xy += position.xy * a.w; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec2 vP; varying vec4 vC; varying float vS; void main() { float an = atan(vP.y, vP.x), l = length(vP) * (1.0 + 0.14 * sin(an * 3.0 + vS) + 0.1 * sin(an * 5.0 - vS * 1.7)); float k = smoothstep(1.0, 0.1, l) * vC.a; if (k < 0.004) discard; gl_FragColor = vec4(vC.rgb, k); ${OUT} }` }), 4);
    // chips: a bit of shell, in the glaze of whoever it came off
    const cg = new THREE.TetrahedronGeometry(0.02, 0); cg.scale(1.3, 0.45, 1); this.chip = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.4 }), N.chip); this.chip.frustumCulled = false; this.chip.matrixAutoUpdate = false; this.chip.count = 0; this.chip.setColorAt(0, new THREE.Color('#fff')); this.g.add(this.chip);
    this.coil = new THREE.InstancedMesh(cutThing('fx:coil', (k) => { k.use(tint(F.brass, '#d8a655')); const p = []; for (let i = 0; i < 26; i++) p.push([Math.cos(i * 0.9) * 0.016, i * 0.0032 - 0.04, Math.sin(i * 0.9) * 0.016]); k.tube(p, 0.0032, 4); }), cityMaterialOf(), 10); this.coil.frustumCulled = false; this.coil.matrixAutoUpdate = false; this.coil.count = 0; this.g.add(this.coil);
    // the smear: a strip between two edges of the blade
    this.smears = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SMEAR * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(SMEAR * 2), 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('e', new THREE.BufferAttribute(Float32Array.from({ length: SMEAR * 2 }, (_, i) => i % 2), 1)); const ix = []; for (let i = 0; i < SMEAR - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
      const m = put(g, airMaterial({ blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uCol: { value: new THREE.Color('#ffd9a0') } }, vertexShader: `attribute float k, e; varying float vK, vE; void main() { vK = k; vE = e; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`, fragmentShader: `uniform vec3 uCol; varying float vK, vE; void main() { float s = vK * vK * (0.12 + 0.88 * vE * vE); gl_FragColor = vec4(uCol * s * 0.75, 1.0); ${OUT} }` }), 5); m.visible = false; return { m, pts: [], of: null }; });
    // rings of stillness, and the mark under whoever she is looking at
    const rg = new THREE.PlaneGeometry(2, 2); rg.rotateX(-Math.PI / 2);
    this.rings = [0, 1, 2, 3].map(() => { const m = put(rg, airMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uCol: { value: new THREE.Color('#dfe6e6') }, uA: { value: 0 }, uW: { value: 0.08 }, uFill: { value: 0 } }, vertexShader: `varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `uniform vec3 uCol; uniform float uA, uW, uFill; varying vec2 vP; void main() { float l = length(vP), an = atan(vP.y, vP.x), j = l + 0.008 * sin(an * 23.0) + 0.006 * sin(an * 41.0); float k = smoothstep(1.0, 0.985, j) * max(smoothstep(1.0 - uW, 1.0 - uW * 0.25, j), uFill * (0.35 + 0.65 * l)); if (k * uA < 0.004) discard; gl_FragColor = vec4(uCol, k * uA); ${OUT} }` }), 2); m.visible = false; m.matrixAutoUpdate = true; return m; });
    this.list = { spark: [], chip: [], coil: [], dust: [] }; this.shake = 0; this.empty = true;
  }

  /* ------------------------------------------------------------ throwing things */

  sparks(p, n = 14, { dir = null, col = [1.0, 0.72, 0.3], v = 5, life = 0.32 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), e = rnd(-0.2, 1), s = v * rnd(0.35, 1.1); this._add('spark', { p: p.clone(), v: new THREE.Vector3(Math.cos(a) * s * (1 - e * 0.4), e * s, Math.sin(a) * s * (1 - e * 0.4)).addScaledVector(dir || _p.set(0, 0, 0), v * 0.6), t: 0, T: life * rnd(0.5, 1.2), col, g: 12, w: rnd(0.005, 0.011) }); } }
  /** A star that holds for a moment at the edge of a weapon. heavy: a dull one, that can't be turned. */
  glint(p, heavy) { const c = heavy ? [0.62, 0.72, 1.0] : [1.0, 0.9, 0.6]; for (let i = 0; i < 4; i++) { const a = i * 0.785 + (heavy ? 0.39 : 0), L = (i % 2 ? 0.42 : 0.8) * (heavy ? 0.8 : 1); this._add('spark', { p: p.clone(), fix: [a, L], t: 0, T: heavy ? 0.34 : 0.26, col: c, w: heavy ? 0.03 : 0.02, k: 3.2 }); } }
  chips(p, n, col, dir) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = rnd(0.8, 3); this._add('chip', { p: p.clone(), v: new THREE.Vector3(Math.cos(a) * s, rnd(1, 3.6), Math.sin(a) * s).addScaledVector(dir || _p.set(0, 0, 0), rnd(0.6, 2)), r: [rnd(0, 6), rnd(0, 6), rnd(-14, 14), rnd(-14, 14)], t: 0, T: rnd(0.9, 1.8), s: rnd(0.5, 1.7), col, g: 11, floor: this.G.world.floor(p.x, p.z) }); } }
  coils(p, n = 1) { for (let i = 0; i < n; i++) this._add('coil', { p: p.clone(), v: new THREE.Vector3(rnd(-1.6, 1.6), rnd(2.4, 4), rnd(-1.6, 1.6)), r: [rnd(0, 6), rnd(0, 6), rnd(-10, 10), rnd(-10, 10)], t: 0, T: 2.2, s: 1.25, g: 11, floor: this.G.world.floor(p.x, p.z), bounce: 0.55 }); }
  puff(p, n = 5, { col = [0.55, 0.54, 0.52], r = 0.3, a = 0.4, v = 0.7, up = 0.4, T = 0.9 } = {}) { for (let i = 0; i < n; i++) { const an = rnd(0, 6.283); this._add('dust', { p: _p.copy(p).add(_s.set(rnd(-0.12, 0.12), rnd(0, 0.1), rnd(-0.12, 0.12))).clone(), v: new THREE.Vector3(Math.cos(an) * v, up * rnd(0.3, 1), Math.sin(an) * v), t: 0, T: T * rnd(0.7, 1.3), R: r * rnd(0.6, 1.3), col, a, sd: rnd(0, 20) }); } }
  _add(k, o) { const l = this.list[k], max = k === 'coil' ? 10 : N[k]; if (l.length >= max) l.shift(); l.push(o); this.empty = false; }
  ring(i, p, r, a, { col = '#dfe6e6', w = 0.08, fill = 0 } = {}) { const m = this.rings[i], U = m.material.uniforms; m.visible = a > 0.004 && r > 0.01; if (!m.visible) return; m.position.set(p.x, p.y + 0.02, p.z); m.scale.setScalar(r); m.updateMatrixWorld(true); U.uA.value = a; U.uW.value = Math.min(0.9, w / r); U.uFill.value = fill; U.uCol.value.set(col); }
  /** Follow somebody's weapon this frame. on: is it moving fast enough to be seen? */
  smear(i, grip, on, col) {
    const S = this.smears[i], L = S.pts; if (S.of !== grip) { L.length = 0; S.of = grip; }
    if (on && grip) { grip.mesh.updateWorldMatrix(true, false); L.unshift({ a: grip.point(1 - grip.w, new THREE.Vector3()), b: grip.point(1, new THREE.Vector3()), t: 0 }); if (col) S.m.material.uniforms.uCol.value.set(col); }
  }
  kick(x) { this.shake = Math.min(1, Math.max(this.shake, x)); }

  /* ------------------------------------------------------------ every frame */

  update(dt, camera) {
    this.shake = Math.max(0, this.shake - dt * 3.4);
    for (const S of this.smears) {
      const L = S.pts; for (const q of L) q.t += dt / 0.13; while (L.length && (L.at(-1).t >= 1 || L.length > 9)) L.pop(); S.m.visible = L.length > 1; if (!S.m.visible) continue;
      // three points between every two frames, on a curve: at 30 a second a swing is four frames, and it should still be round
      const P = S.m.geometry.attributes.position, K = S.m.geometry.attributes.k; for (let i = 0; i < SMEAR; i++) { const u = (i / (SMEAR - 1)) * (L.length - 1), n = Math.min(L.length - 2, Math.floor(u)), f = u - n, q0 = L[Math.max(0, n - 1)], q1 = L[n], q2 = L[n + 1], q3 = L[Math.min(L.length - 1, n + 2)]; for (const [e, key] of [[0, 'a'], [1, 'b']]) { cat(q0[key], q1[key], q2[key], q3[key], f, _p); P.setXYZ(i * 2 + e, _p.x, _p.y, _p.z); K.setX(i * 2 + e, Math.max(0, 1 - (q1.t + (q2.t - q1.t) * f)) * (1 - i / SMEAR)); } } P.needsUpdate = K.needsUpdate = true;
    }
    if (this.empty) return;
    const L = this.list; let any = 0;
    for (const k in L) { const l = L[k]; for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; o.t += dt; if (o.t >= o.T) { l.splice(i, 1); continue; } if (o.v) { if (o.g) o.v.y -= o.g * dt; else o.v.multiplyScalar(1 - Math.min(0.9, dt * 2.6)); o.p.addScaledVector(o.v, dt); if (o.floor !== undefined && o.p.y < o.floor + 0.012) { o.p.y = o.floor + 0.012; o.v.y = Math.abs(o.v.y) * (o.bounce || 0.3); o.v.x *= 0.6; o.v.z *= 0.6; if (o.r) { o.r[2] *= 0.5; o.r[3] *= 0.5; } } } } any += l.length; }
    camera.matrixWorld.extractBasis(_a, _b, _s); const right = _a.clone(), up = _b.clone();
    const w = (m, l, fn) => { const g = m.geometry, A = g.attributes; l.forEach((o, i) => fn(o, i, A)); g.instanceCount = l.length; for (const k of ['a', 'b', 'c']) A[k].needsUpdate = true; m.visible = l.length > 0; };
    w(this.spark, L.spark, (o, i, A) => { const u = o.t / o.T, k = (o.k || 2.2) * (1 - u) * (1 - u); if (o.fix) { const q = 0.35 + 0.65 * Math.sin(Math.min(1, u * 1.6) * 1.57), l = o.fix[1] * q; _s.copy(right).multiplyScalar(Math.cos(o.fix[0]) * l).addScaledVector(up, Math.sin(o.fix[0]) * l); } else _s.copy(o.v).multiplyScalar(0.035); A.a.setXYZW(i, o.p.x, o.p.y, o.p.z, o.w); A.b.setXYZW(i, _s.x, _s.y, _s.z, k); A.c.setXYZW(i, o.col[0], o.col[1], o.col[2], 1); });
    w(this.dust, L.dust, (o, i, A) => { const u = o.t / o.T; A.a.setXYZW(i, o.p.x, o.p.y, o.p.z, o.R * (0.5 + 1.1 * Math.sqrt(u))); A.b.setXYZW(i, 0, 0, 0, o.a * (1 - u) * Math.min(1, u * 8)); A.c.setXYZW(i, o.col[0], o.col[1], o.col[2], o.sd); });
    for (const k of ['chip', 'coil']) { const m = this[k], l = L[k]; l.forEach((o, i) => { o.r[0] += o.r[2] * dt; o.r[1] += o.r[3] * dt; const s = o.s * Math.min(1, (o.T - o.t) * 4); m.setMatrixAt(i, _m.compose(o.p, _q.setFromEuler(_e.set(o.r[0], o.r[1], 0)), _s.setScalar(s))); if (k === 'chip') m.setColorAt(i, o.col); }); m.count = l.length; m.visible = l.length > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    this.empty = !any;
  }
  clear() { for (const k in this.list) this.list[k].length = 0; for (const S of this.smears) { S.pts.length = 0; S.m.visible = false; } for (const r of this.rings) r.visible = false; for (const m of [this.spark, this.dust, this.chip, this.coil]) m.visible = false; this.empty = true; this.shake = 0; }
}
function cat(a, b, c, d, t, out) { const t2 = t * t, t3 = t2 * t; for (const k of ['x', 'y', 'z']) out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); return out; }
