// The heat that is still in the kiln. One firing's fire, drawn up the hill in breaths: every few seconds one starts at
// the fire-mouth and goes up through every chamber to the stack (plan.js BREATH, ZONES, breathAt), and everything
// that shows it (the embers under the floors, the flames up through the slots, the sparks, the smoke at the top) reads the
// one clock, the game's own time, so that what he sees coming is what burns him. The pictures are all done on the
// graphics card; here a frame costs a few comparisons.

import { Lamp } from '../../../render/lamps.js';
import * as THREE from 'three';
import { TAU, makeRng, lerp } from '../../../core/math.js';
import { BREATH, ZONES, CH, PIT, STACK, DOOR, breathAt, inLee, wx, wz, toS, toP } from './plan.js';
import { GRATES } from './build.js';
import { glowSprite } from '../../../gameplay/lightLines.js';
import { breathRise, breathWhump } from './voices.js';

const COMMON = `uniform float uT; uniform float uHeat; uniform float uDraw;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  // seconds into the breath at s (0: it has just come); near BREATH.per it is about to
  float inBreath(float s) { return mod(uT - (s - ${BREATH.s0.toFixed(1)}) / ${BREATH.v.toFixed(1)}, ${BREATH.per.toFixed(1)}); }
  float comes(float u) { return smoothstep(${(BREATH.per - BREATH.warn).toFixed(2)}, ${BREATH.per.toFixed(2)}, u); }
  float burns(float u) { return 1.0 - smoothstep(${(BREATH.on - 0.15).toFixed(2)}, ${(BREATH.on + 0.5).toFixed(2)}, u); }`;
const END = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

/** Embers: a bed of coals under a crust; brightens as the breath comes. aK: 0 embers, 1 the light round the shut door. */
const emberMat = (U) => new THREE.ShaderMaterial({
  uniforms: U, vertexShader: `attribute vec2 aK; varying vec2 vK; varying vec3 vW; void main() { vK = aK; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `${COMMON} uniform float uNight; uniform float uHearth; varying vec2 vK; varying vec3 vW;
    void main() {
      if (vK.y > 0.5) { vec3 c = vec3(1.0, 0.86, 0.62) * (1.15 + 0.12 * sin(uT * 0.7)); gl_FragColor = vec4(c * 1.35, 1.0); }
      else {
        vec2 q = vW.xz * 2.1 + vW.y * 1.7; float n = vn(q + vn(q * 0.6 + uT * 0.05) * 1.5), m = vn(q * 3.1 - uT * 0.12), u = inBreath(vK.x);
        float g = (0.34 + 0.9 * max(0.75 * comes(u), burns(u)) * uDraw + step(0.2, vK.y) * uHearth) * uHeat, cr = smoothstep(0.32, 0.75, n * 0.7 + m * 0.4), k = cr * g;
        vec3 ash = mix(vec3(0.045, 0.034, 0.03), vec3(0.3, 0.27, 0.25), smoothstep(0.35, 0.9, m) * (1.0 - 0.8 * uHeat)) * (1.0 - 0.7 * uNight);
        vec3 hot = mix(vec3(0.72, 0.07, 0.01), vec3(1.0, 0.36, 0.06), clamp(k * 1.0, 0.0, 1.0));
        gl_FragColor = vec4(ash + hot * k * 1.35, 1.0);
      }${END} }` });

/** Flames: sheets standing over the slots, there only while the breath is in them. */
const flameMat = (U) => new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `${COMMON} attribute vec4 aF; varying vec2 vUv; varying float vA; varying float vR;
    void main() { float u = inBreath(aF.x), b = burns(u) * smoothstep(0.0, 0.16, u), w = comes(u); vUv = uv; vR = aF.y; vA = max(b, 0.16 * w * w) * uHeat * uDraw;
      vec3 p = position; float up = uv.y; p.y += up * aF.z * (0.25 * w + b * (0.85 + 0.25 * sin(uT * 13.0 + aF.y * 40.0))); p.x += up * up * 0.35 * sin(uT * 7.0 + aF.y * 9.0) ;
      gl_Position = vA < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `${COMMON} varying vec2 vUv; varying float vA; varying float vR;
    void main() { float x = abs(vUv.x * 2.0 - 1.0), n = vn(vec2(vUv.x * 3.0 + vR * 17.0, vUv.y * 2.4 - uT * 4.2)), n2 = vn(vec2(vUv.x * 7.0 - vR * 5.0, vUv.y * 5.0 - uT * 7.0));
      float a = (1.0 - smoothstep(0.35, 1.0, x + vUv.y * 0.35)) * smoothstep(vUv.y * 1.05 - 0.12, vUv.y + 0.55, 0.35 + n * 0.6 + n2 * 0.25) * vA; if (a < 0.01) discard;
      vec3 c = mix(vec3(0.75, 0.09, 0.015), vec3(1.0, 0.42, 0.09), clamp(a * 1.5 - vUv.y * 0.7, 0.0, 1.0)); gl_FragColor = vec4(c * a * 0.95, a);${END} }` });

/** Sparks: born in the slots, drawn along up the hill and out. */
const sparkMat = (U) => new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `${COMMON} uniform float uPx; attribute vec3 aV; attribute vec4 aP; varying float vA;
    void main() { float u = inBreath(aP.x) - aP.y; if (u > ${(BREATH.per - BREATH.warn).toFixed(2)} ) u -= ${BREATH.per.toFixed(1)}; float t = u + ${(BREATH.warn * 0.9).toFixed(2)}, l = t / aP.z;
      vA = (l > 0.0 && l < 1.0) ? (1.0 - l) * uHeat * uDraw : 0.0; vec3 p = position + aV * t + vec3(sin(t * 5.0 + aP.w * 30.0), 0.0, cos(t * 4.0 + aP.w * 50.0)) * 0.18 * t; vec4 m = modelViewMatrix * vec4(p, 1.0);
      gl_Position = vA <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * m; gl_PointSize = clamp(uPx * (0.035 + 0.05 * aP.w) / max(0.4, -m.z), 1.0, 14.0); }`,
  fragmentShader: `varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * (1.0 - r * r) * vA * 2.0, 1.0);${END} }` });

/** The stack's smoke: slow and dark, thrown up in a thicker roll each time the breath gets there; the last of it once. */
const smokeMat = (U) => new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false,
  vertexShader: `${COMMON} uniform float uPx; uniform float uNight; uniform float uGone; attribute vec2 aQ; varying float vA; varying float vG; varying float vR;
    void main() { float per = ${(BREATH.per * 4).toFixed(1)}, t0 = floor(aQ.x * 8.0) * ${(BREATH.per / 2).toFixed(2)} + aQ.y * 2.2 + ${((STACK.s - BREATH.s0) / BREATH.v).toFixed(2)}, t = mod(uT - t0, per), l = t / per; vR = aQ.y;
      bool puff = mod(floor(aQ.x * 8.0), 2.0) < 0.5;
      vec3 p = position + vec3(0.0, 1.0, 0.0) * (1.0 - exp(-t * 0.11)) * 34.0 + vec3(1.0, 0.0, 0.25) * t * (0.35 + 0.05 * t) * 0.9 + vec3(sin(t * 0.5 + aQ.y * 20.0), 0.0, cos(t * 0.4 + aQ.y * 31.0)) * (0.3 + t * 0.12);
      vec4 m = modelViewMatrix * vec4(p, 1.0); float d = -m.z; float a = (puff ? 0.62 : 0.3) * smoothstep(0.0, 0.03, l) * (1.0 - smoothstep(0.35, 1.0, l)) * exp(-d * 0.0022);
      vA = a * (1.0 - smoothstep(uGone, uGone + 5.0, t)) ; vG = exp(-t * 1.1) * (puff ? 1.0 : 0.3) * uHeat;
      gl_Position = vA < 0.004 || uGone < -5.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * m; gl_PointSize = min(300.0, uPx * (2.2 + t * 0.62 + aQ.y) / max(1.0, d)); }`,
  fragmentShader: `${COMMON} uniform float uNight; varying float vA; varying float vG; varying float vR;
    void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0, n = vn(q * 5.0 + vR * 40.0 + uT * 0.1); float a = smoothstep(1.0, 0.1, r + (n - 0.5) * 0.7) * vA; if (a < 0.01) discard;
      vec3 c = mix(vec3(0.30, 0.235, 0.20), vec3(0.42, 0.345, 0.30), n) * (1.0 - 0.72 * uNight); c += vec3(1.0, 0.36, 0.09) * vG * (0.35 + 0.65 * uNight); gl_FragColor = vec4(c, a);${END} }` });

function quadsGeo(list) {
  const P = [], K = [], I = [];
  for (const [a, b, c, d, s, k] of list) { const o = P.length / 3; for (const v of [a, b, c, d]) { P.push(...v); K.push(s, k); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 2)); g.setIndex(I); return g;
}

export class Heat {
  constructor(site) {
    this.site = site; const T = site.world.shared.uTime;
    this.U = { uT: T, uHeat: { value: 1 }, uDraw: { value: 1 }, uNight: { value: 0 }, uPx: { value: 700 }, uGone: { value: 1e4 }, uHearth: { value: 0 } };
    this.out = false; this.last = 0; this.cd = 0; this.pitT = 0; this._told = false; this.stats = { hits: 0, pit: 0, by: {} }; this.damped = 0; this.hearth = 0;
  }
  get t() { return this.U.uT.value; }

  /** What is seen of it from anywhere: the smoke and the light in the stack's mouth. */
  far(group) {
    const r = makeRng(77), n = 56, P = new Float32Array(n * 3), Q = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 0.9; P.set([wx(STACK.s, 0) + Math.cos(a) * d, STACK.y0 + STACK.H - 0.4, wz(STACK.s, 0) + Math.sin(a) * d], i * 3); Q.set([(i % 8 + 0.5) / 8, r()], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.BufferAttribute(Q, 2));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(wx(STACK.s, 0) + 10, STACK.y0 + STACK.H + 18, wz(STACK.s, 0)), 48);
    this.smoke = new THREE.Points(g, smokeMat(this.U)); this.smoke.name = 'low-kiln-smoke'; this.smoke.renderOrder = 4; group.add(this.smoke);
  }

  near(group) {
    const rng = makeRng(311), W = (s, p, y) => [wx(s, p), y, wz(s, p)], flat = (s0, s1, p0, p1, y, s = (s0 + s1) / 2) => [W(s0, p0, y), W(s0, p1, y), W(s1, p1, y), W(s1, p0, y), s, 0], beds = [], F = [];
    // the coals: under every slot, across 3's pit, in the fire-box's back
    for (const g of GRATES) beds.push(flat(g.s - g.hs, g.s + g.hs, -g.hp, g.hp, CH[g.k].f - 0.03));
    for (let i = 0; i < 7; i++) beds.push(flat(lerp(PIT.s0, PIT.s1, i / 7), lerp(PIT.s0, PIT.s1, (i + 1) / 7), -8.3, 8.3, PIT.y + 0.03));
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) beds.push(flat(13.2 + i * 1.2, 14.4 + i * 1.2, sd > 0 ? 2.6 : -5.6, sd > 0 ? 5.6 : -2.6, CH[0].f + 0.05 + (i % 2) * 0.03));
    { const c = CH[5], y = c.f + 0.42, n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (q, r) => W(c.s + Math.cos(q) * r, Math.sin(q) * r, y + (r < 1 ? 0.16 : 0)); beds.push([m(a, 0.3), m(b, 0.3), m(b, 1.75), m(a, 1.75), c.s, 0.3]); }
      // and the fire going away up the two mouths of the flue
      for (const th of [-0.4, 0.4]) { const s = c.s + Math.cos(th) * (c.a - 0.95), p = Math.sin(th) * (c.b - 1.0); beds.push([W(s, p - 0.72, c.f), W(s, p + 0.72, c.f), W(s, p + 0.72, c.f + 2.9), W(s, p - 0.72, c.f + 2.9), 88, 0]); } }
    { const y = STACK.y0 + STACK.H - 2.2; beds.push(flat(STACK.s - 1.7, STACK.s + 1.7, -1.7, 1.7, y)); }
    // the light round the shut door: a sheet behind the slab, seen in the seam, and a little of it on the sill
    { const D = DOOR, hw = D.w / 2 + 0.09, z = D.z + 0.44; beds.push([[D.x + hw, D.y, z], [D.x + hw, D.y + D.h + 0.09, z], [D.x - hw, D.y + D.h + 0.09, z], [D.x - hw, D.y, z], 0, 1]);
      this.seam = glowSprite('#ffe2b0', '#ffce8c'); this.seam.position.set(D.x, D.y + D.h * 0.45, D.z - 0.1); this.seam.scale.set(6.4, 11, 1); this.seam.name = 'low-kiln-door-light'; group.add(this.seam); }
    this.beds = new THREE.Mesh(quadsGeo(beds), emberMat(this.U)); this.beds.material.side = THREE.DoubleSide; this.beds.name = 'low-kiln-embers'; group.add(this.beds);

    // the flames: [s, p, y, how high, which breath (its s)]
    const add = (s, p, y, h, bs, w = 1.5) => F.push([s, p, y, h, bs, w]);
    for (const g of GRATES) if (g.k === 4) continue; else for (const d of [-0.6, 0.5]) add(g.s, d, CH[g.k].f, g.k === 0 ? 1.0 : 0.7, g.s, 0.9);
    for (const z of ZONES) {
      const a = (z.s1 - z.s0) * (z.p1 - z.p0), n = z.id === 'crack2' ? 26 : z.id === 'floor4' ? 46 : z.id === 'pit3' ? 44 : Math.round(a * 1.1);
      for (let i = 0; i < n; i++) { const s = lerp(z.s0, z.s1, rng()), p = lerp(z.p0 + 0.4, z.p1 - 0.4, (i + rng()) / n); if (z.lee && (inLee(s, p) || inLee(s, p - 0.5) || inLee(s, p + 0.5))) continue; const deep = z.id === 'crack2'; add(s, p, deep ? CH[2].f + 1.5 : z.id === 'pit3' ? PIT.y : z.y0 + 0.5, deep ? 8.5 : z.id === 'floor4' ? 1.9 : z.id === 'pit3' ? 3.0 : 4.2, z.s, deep ? 2.2 : 1.7); }
    }
    { const P = [], N = [], A = [], U = [], I = []; for (const [s, p, y, h, bs, w] of F) { const o = P.length / 3, a = rng() * Math.PI, r = rng(), dx = Math.cos(a) * w / 2, dz = Math.sin(a) * w / 2, x = wx(s, p), z = wz(s, p); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x + dx * (u * 2 - 1), y, z + dz * (u * 2 - 1)); N.push(0, 1, 0); A.push(bs, r, h, 0); U.push(u, v); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 6;
      this.flames = new THREE.Mesh(g, flameMat(this.U)); this.flames.name = 'low-kiln-flames'; this.flames.renderOrder = 6; group.add(this.flames); void N; }
    // the sparks
    { const n = 520, P = new Float32Array(n * 3), V = new Float32Array(n * 3), Q = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const z = ZONES[i % ZONES.length], s = lerp(z.s0, z.s1, rng()), p = lerp(z.p0, z.p1, rng()), y = z.id === 'crack2' ? -58 : z.y0 + 0.4, up = z.id === 'floor4' ? 0.9 : 2.6;
        P.set([wx(s, p), y, wz(s, p)], i * 3); const fw = 1.2 + rng() * 2.2; V.set([fw * 0.977 + (rng() - 0.5), up + rng() * 2.6, -fw * 0.214 + (rng() - 0.5)], i * 3); Q.set([z.s, rng() * 1.5, 0.7 + rng() * 1.1, rng()], i * 4);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aV', new THREE.BufferAttribute(V, 3)); g.setAttribute('aP', new THREE.BufferAttribute(Q, 4)); g.computeBoundingSphere(); g.boundingSphere.radius += 8;
      this.sparks = new THREE.Points(g, sparkMat(this.U)); this.sparks.name = 'low-kiln-sparks'; this.sparks.renderOrder = 7; group.add(this.sparks); }
    this.light = new Lamp(0xff7a30, 0, 15, 1.5); this.light.castShadow = false; this.light.position.set(...W(20, 0, -67)); group.add(this.light);
  }

  /** The fire goes out of it (now: it was out already when he came back). */
  quench(now = false) { this.out = true; this.outT = now ? 99 : 0; if (now) { this.U.uHeat.value = 0; this.U.uDraw.value = 0; this.U.uGone.value = -9; } }

  /** ctx: site.js; link: how he is hurt (foe.js). */
  update(dt, ctx, link) {
    const U = this.U, G = this.site.game, t = this.t; U.uNight.value = ctx.night || 0;
    if (G && G.renderer && !this._px) { const s = G.renderer.getDrawingBufferSize(new THREE.Vector2()), c = G.camera; this._px = 1; U.uPx.value = s.y / (2 * Math.tan((c ? c.fov : 50) * Math.PI / 360)); }
    if (this.out && this.outT < 60) {
      // it goes out from the top down: the last breath, then the coals over a quarter of a minute, then the smoke thinning off
      this.outT += dt; const k = this.outT; U.uHeat.value = 0.0 + Math.max(0, 1 - k / 16); U.uDraw.value = Math.max(0, 1 - k / 5); U.uGone.value = k < 5 ? 1e4 : Math.max(-9, 30 - (k - 5) * 1.1);
    }
    else if (!this.out) { this.damped = Math.max(0, this.damped - dt); U.uDraw.value += ((this.damped > 0 ? 0.05 : 1) - U.uDraw.value) * Math.min(1, dt * 3); }
    U.uHearth.value = this.hearth; this.seam.material.uniforms.uA.value = 0.05 + 0.1 * (ctx.night || 0) + 0.015 * Math.sin(t * 0.7);
    const p = ctx.pos, s = toS(p.x, p.z), q = toP(p.x, p.z), c = ctx.c;
    this.cd = Math.max(0, this.cd - dt); let near = null, nd = 1e9;
    for (const z of ZONES) { const d = Math.abs(s - (z.s0 + z.s1) / 2) + Math.max(0, z.y0 - p.y, p.y - z.y1) * 0.8; if (d < nd) { nd = d; near = z; } }
    // its light, wherever he is nearest it
    const lit = near.id === 'throat5' && s > 69 ? CH[5].s : near.s, L = this.light, u = breathAt(t, lit), on = u <= 0 ? 1 : u < BREATH.warn ? 0.7 * (1 - u / BREATH.warn) : 0;
    const want = (0.25 + on * 1.6 * U.uDraw.value + (lit === CH[5].s ? this.hearth * 1.3 : 0)) * U.uHeat.value * 16 * (nd < 14 || s > 69 ? 1 : 0);
    { L.intensity += (want - L.intensity) * Math.min(1, dt * 7); if (L.intensity < 0.6 || Math.abs(L.userData.s - lit) < 0.1) { L.userData.s = lit; const z = near; L.position.set(wx(lit, lit === CH[5].s ? 0 : (z.p0 + z.p1) / 2), lit === CH[5].s ? CH[5].f + 2.2 : z.y0 + 1.8, wz(lit, lit === CH[5].s ? 0 : (z.p0 + z.p1) / 2)); } else L.intensity *= Math.exp(-dt * 9); }
    if (this.out || U.uDraw.value < 0.5) return;
    // heard: it rises below him, and goes by
    if (Math.abs(q) < 26 && s > -12 && s < 116) {
      const at = Math.min(94, Math.max(14, s)), w = breathAt(t, at), in0 = Math.abs(q) < 9 ? 1 : 0.45;
      if (w > 0 && w < BREATH.warn && !this._told) { this._told = true; if (ctx.sound) breathRise(ctx.sound, this._v(at - 7, 0, p.y - 2), in0, BREATH.warn); }
      if (w <= 0 && this._told) { this._told = false; if (ctx.sound) breathWhump(ctx.sound, this._v(at, 0, p.y - 1), in0, BREATH.on); }
    }
    if (!link || !c) return;
    for (const z of ZONES) {
      if (this.cd > 0) break; const w = breathAt(t, z.s); if (w > 0 || w < -BREATH.on + 0.12) continue;
      if (s < z.s0 || s > z.s1 || q < z.p0 || q > z.p1 || p.y < z.y0 - 0.4 || p.y > z.y1) continue;
      if (z.id === 'crack2' && p.y < CH[2].f + 1.0) continue;                // (in under it, on 2's floor, it goes over his head)
      if (z.lee && inLee(s, q)) continue;
      this.cd = 1.7; const r = link.hurt(this._v(s - 1, q, p.y), BREATH.dmg, BREATH.push, null); if (r === 'hit') { this.stats.hits++; this.stats.by[z.id] = (this.stats.by[z.id] || 0) + 1; this.site.told('breath'); }
    }
    // 3's coals underfoot
    if (s > PIT.s0 && s < PIT.s1 && Math.abs(q) < 7.7 && p.y < PIT.y + 0.32 && p.y > PIT.y - 0.8) {
      if ((this.pitT -= dt) <= 0) { this.pitT = 0.7; this.stats.pit++; link.burn(5); }
    } else this.pitT = 0.12;
  }
  /** Seconds until the breath reaches zone `id` (below 0: it is in it). */
  until(id) { return breathAt(this.t, ZONES.find((z) => z.id === id).s); }
  _v(s, p, y) { return (this._at || (this._at = new THREE.Vector3())).set(wx(s, p), y, wz(s, p)); }
}
