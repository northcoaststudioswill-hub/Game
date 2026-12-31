// fx.js (voss): what a wrecking ball looks like. Plaster, glass, lit windows going out, water going everywhere. Pooled; particles live on the GPU.
// Three draws for particles and chunks, one per live ripple. Warm = somebody's lamp. Cool = water. Nothing else glows, except neon.
import * as THREE from 'three';
import { G, W, clamp, on } from './state.js';
import { act } from './links.js';
import { houses, nearPlayer } from './combat.js';

const TAIL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const uT = { value: 0 }, col = new THREE.Color(), rnd = (a, b) => a + Math.random() * (b - a);
let rigOf = () => null; import('./house.js').then((m) => { if (m.rigOf) rigOf = m.rigOf; }).catch(() => {});

// ---- particles
const VERT = `attribute vec3 aP, aV; attribute vec4 aA, aC; attribute vec4 aB; uniform float uT; varying vec2 vUv; varying vec4 vC; varying float vK, vS;
void main(){ float t = uT - aA.x, k = t / aA.y; vK = k; vS = aB.w; vUv = position.xy * 2.; vC = aC;
  if (t < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float d = aB.y, e = exp(-d * t); vec3 P = aP + aV * (1. - e) / d; P.y -= .5 * aA.w * t * t; vec3 V = aV * e; V.y -= aA.w * t;
  if (P.y < aB.x) { P.y = aB.x + abs(P.y - aB.x) * .18; V.y *= -.2; }
  vec4 m = viewMatrix * vec4(P, 1.); float s = aA.z;`;
const sparkMat = () => new THREE.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VERT + `
  if (aB.z < .5) { vec3 W = (viewMatrix * vec4(V, 0.)).xyz; vec2 q = W.xy; float l = length(q); q = l > .01 ? q / l : vec2(0., 1.); s *= 1. - k * .6; float L = s + min(l * .045, .9); m.xy += q * position.y * 2. * L + vec2(q.y, -q.x) * position.x * 2. * s; }
  else { float g = aB.z < 1.5 ? 1. - k * .5 : .45 + 1.1 * sqrt(k); float c = cos(aB.w * 6.283), n = sin(aB.w * 6.283); vec2 p = position.xy * 2. * s * g; m.xy += vec2(p.x * c - p.y * n, p.x * n + p.y * c); m.z += .5; }
  vC.a = aB.z; gl_Position = projectionMatrix * m; }`, fragmentShader: `varying vec2 vUv; varying vec4 vC; varying float vK, vS;
void main(){ float a; vec2 u = vUv; float r = length(u);
  if (vC.a < .5) { a = (1. - abs(u.x)) * (1. - abs(u.y)); a = a * a * 3.4; }
  else if (vC.a < 1.5) { a = max(0., 1. - r); a = a * a * a * 2.4; }
  else { float s1 = max(0., 1. - abs(u.x)) * .05 / (.03 + abs(u.y) * 1.6), s2 = max(0., 1. - abs(u.y) * 1.5) * .03 / (.03 + abs(u.x) * 2.), c = max(0., 1. - r * 1.8); a = (s1 * .8 + s2 * .5) * (1. - r) + c * c * 3.; a = max(0., a); }
  float f = 1. - vK; a *= f * f; vec3 c = mix(vC.rgb, vec3(1.), clamp(a * .55 - .25, 0., .85)); gl_FragColor = vec4(c * a, 1.);${TAIL} }` });
const dustMat = () => new THREE.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, vertexShader: VERT + `
  float g = .45 + 1.5 * (1. - exp(-3. * k)); float c = cos(aB.w * 6.283 + t * .6), n = sin(aB.w * 6.283 + t * .6); vec2 p = position.xy * 2. * s * g; m.xy += vec2(p.x * c - p.y * n, p.x * n + p.y * c); gl_Position = projectionMatrix * m; }`, fragmentShader: `varying vec2 vUv; varying vec4 vC; varying float vK, vS;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n2(vec2 x){ vec2 i = floor(x), f = fract(x); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float r = length(vUv), n = n2(vUv * 2.3 + vS * 40.) * .65 + n2(vUv * 5.1 + vS * 90.) * .35; float a = smoothstep(1., .25, r + (n - .5) * .9) * (1. - vK) * (1. - vK * .4) * vC.a; if (a < .01) discard; gl_FragColor = vec4(vC.rgb * (.72 + .5 * n + vUv.y * .1), a);${TAIL} }` });
class Pool {
  constructor(n, mat, order) {
    this.n = n; this.i = 0; this.lo = n; this.hi = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    this.at = {}; for (const [k, s] of [['aP', 3], ['aV', 3], ['aA', 4], ['aC', 4], ['aB', 4]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, this.at[k] = a); }
    for (let i = 0; i < n; i++) { this.at.aA.array[i * 4] = -99; this.at.aA.array[i * 4 + 1] = .1; }
    this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; this.m.renderOrder = order; G.scene.add(this.m); this.dirty = false;
  }
  add(x, y, z, vx, vy, vz, life, size, grav, c, alpha, floor, drag, type, delay = 0) {
    const i = this.i; this.i = (i + 1) % this.n; const a = this.at; a.aP.setXYZ(i, x, y, z); a.aV.setXYZ(i, vx, vy, vz); a.aA.setXYZW(i, uT.value + delay, life, size, grav); a.aC.setXYZW(i, c.r, c.g, c.b, alpha); a.aB.setXYZW(i, floor, drag, type, Math.random()); this.dirty = true;
  }
  flush() { if (!this.dirty) return; this.dirty = false; for (const k in this.at) this.at[k].needsUpdate = true; }
}
let sparks = null, dust = null, lamp = null, chunks = null;
const few = (n) => (G.preset > 0 || G.quality ? n : Math.ceil(n * .6)), sea = () => G.water ?? .2;
const PLASTER = [0xb8aa94, 0x9d8f7c, 0xc9bda8, 0x7c6f62].map((h) => new THREE.Color(h)), WARM = new THREE.Color(0xffb45e), GLASS = new THREE.Color(0xffe3b0), FOAM = new THREE.Color(0xcdbab4), MIST = new THREE.Color(0x9c8c93), NEON = new THREE.Color(0x58e6ff), HOTPINK = new THREE.Color(0xff4f9a);

// ---- chunks: masonry with corners, tumbling, gone when the sea takes them
const CN = 260, cq = new THREE.Quaternion(), ce = new THREE.Euler(), cm = new THREE.Matrix4(), cp = new THREE.Vector3(), cs = new THREE.Vector3();
function makeChunks() {
  const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.sin(p.getX(i) * 12.3 + p.getY(i) * 7.7 + p.getZ(i) * 3.1); p.setXYZ(i, p.getX(i) * (1 + k * .22), p.getY(i) * (1 - k * .2), p.getZ(i) * (1 + k * .16)); } g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0x4a3b30 }), CN); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = false; cm.makeScale(0, 0, 0); for (let i = 0; i < CN; i++) { m.setMatrixAt(i, cm); m.setColorAt(i, PLASTER[i % 4]); } G.scene.add(m); chunks = { m, i: 0, a: Array.from({ length: CN }, () => ({ on: false })) };
}
function chunk(x, y, z, vx, vy, vz, s, c) { const k = chunks.i; chunks.i = (k + 1) % CN; Object.assign(chunks.a[k], { on: true, x, y, z, vx, vy, vz, sx: s * rnd(.5, 1.3), sy: s * rnd(.4, 1), sz: s * rnd(.5, 1.5), a: rnd(0, 6), b: rnd(0, 6), wa: rnd(-9, 9), wb: rnd(-7, 7), t: 0 }); chunks.m.setColorAt(k, c); chunks.m.instanceColor.needsUpdate = true; }
function stepChunks(dt) { let any = false; const w = sea(); chunks.a.forEach((q, i) => { if (!q.on) return; any = true; q.t += dt; q.vy -= 11 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; if (q.y < w - q.sy || q.t > 5) { q.on = false; if (q.t <= 5 && q.sx > .1) { drops(q.x, q.z, 3, 1.4 + q.sx * 4); if (q.sx > .19) ripple(q.x, q.z, .7, .8, .5); } cm.makeScale(0, 0, 0); } else cm.compose(cp.set(q.x, q.y, q.z), cq.setFromEuler(ce.set(q.a, q.b, 0)), cs.set(q.sx, q.sy, q.sz)); chunks.m.setMatrixAt(i, cm); }); if (any) chunks.m.instanceMatrix.needsUpdate = true; }

// ---- ripples on the mirror
const ripples = []; let ripGeo = null;
export function ripple(x, z, r, secs = 1.4, a = 1) {
  if (!sparks) return; let q = ripples.find((v) => !v.on); if (!q) { if (ripples.length > 15) return; ripGeo ||= new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); const m = new THREE.Mesh(ripGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float k, a; void main(){ float r = length(v), e = 1. - pow(1. - k, 2.); float o = 0.; for (int i = 0; i < 3; i++) { float q = e - float(i) * .16; o += smoothstep(.055, 0., abs(r - q)) * step(.02, q) * (1. - float(i) * .3); } float al = o * (1. - k) * (1. - k) * a * smoothstep(1., .85, r); if (al < .01) discard; gl_FragColor = vec4(vec3(.93, .8, .74), al * .6);${TAIL} }` })); m.renderOrder = 3; G.scene.add(m); ripples.push(q = { m }); }
  Object.assign(q, { on: true, t: 0, dur: secs }); q.m.visible = true; q.m.position.set(x, sea() + .025, z); q.m.scale.set(r, 1, r); q.m.material.uniforms.a.value = a; q.m.material.uniforms.k.value = 0;
}
function drops(x, z, n, v) { const y = sea() + .03; for (let i = 0; i < few(n); i++) { const a = rnd(0, 6.283), s = rnd(.2, .55) * v; dust.add(x + Math.sin(a) * .1, y, z + Math.cos(a) * .1, Math.sin(a) * s, rnd(.6, 1.3) * v, Math.cos(a) * s, rnd(.35, .75), rnd(.025, .06), 9, FOAM, .9, y - .3, .6, 0); } }
/** The sea shows where a blow will land: a bright rim that closes in and foam that starts to jump. */
export function warn(x, z, r, secs) { if (!sparks) return; for (let i = 0; i < 3; i++) dustRing(x, z, r, secs * i / 3); let q = warns.find((v) => !v.on); if (!q) { if (warns.length > 5) return; const m = new THREE.Mesh(ripGeo ||= new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float k; void main(){ float r = length(v); if (r > 1.) discard; float rim = smoothstep(.9, .95, r) * smoothstep(1., .97, r), fill = step(r, k), front = smoothstep(k - .1, k, r) * fill; float a = rim * .9 + fill * .16 + front * .55; gl_FragColor = vec4(mix(vec3(1., .42, .3), vec3(1., .9, .8), front + step(.88, k) * .5), a);${TAIL} }` })); m.renderOrder = 3; G.scene.add(m); warns.push(q = { m }); } Object.assign(q, { on: true, t: 0, dur: secs }); q.m.visible = true; q.m.position.set(x, sea() + .04, z); q.m.scale.set(r, 1, r); }
const warns = []; const dustRing = (x, z, r, delay) => { for (let i = 0; i < few(18); i++) { const a = rnd(0, 6.283); dust.add(x + Math.sin(a) * r, sea() + .03, z + Math.cos(a) * r, 0, rnd(1, 2.4), 0, rnd(.3, .6), rnd(.03, .07), 8, FOAM, .9, sea() - .2, .5, 0, delay + rnd(0, .2)); } };
/** Something heavy meets the sea. r = how wide, k = how hard. */
export function splash(x, z, r = 1, k = 1) {
  if (!sparks) return; const y = sea() + .03, n = few(10 + r * 16 * k); ripple(x, z, r * 2.6, 1.3 + r * .35, Math.min(1, .5 + k * .5)); if (r > 1.4) ripple(x, z, r * 4, 2.2, .5);
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = rnd(.5, 1.6) * r, up = rnd(1.4, 4.6) * Math.sqrt(r) * k; dust.add(x + Math.sin(a) * r * .45, y, z + Math.cos(a) * r * .45, Math.sin(a) * s, up, Math.cos(a) * s, rnd(.5, 1.1), rnd(.03, .1) * (1 + r * .2), 8.5, FOAM, .85, y - .4, .5, 0); }
  for (let i = 0; i < n * .35; i++) { const a = rnd(0, 6.283); dust.add(x + Math.sin(a) * r * .5, y + .1, z + Math.cos(a) * r * .5, Math.sin(a) * r * .7, rnd(.3, 1.4) * k, Math.cos(a) * r * .7, rnd(.8, 1.7), rnd(.25, .6) * Math.sqrt(r), .2, MIST, .28, y - .3, 1.6, 0); }
}
function glow(x, y, z, hex, power) { lamp.color.set(hex); lamp.position.set(x, y + .2, z); lamp.intensity = Math.max(lamp.intensity, power); }

/** A fist meets rooms. dir = travel of the blow; broke = a room came off; lit = there was light in it. */
export function smash(x, y, z, dx, dz, heavy, broke, lit) {
  if (!sparks) return; const k = (heavy ? 1.55 : 1) * (broke ? 1.35 : 1), px = -dz, pz = dx, w = sea();
  for (let i = 0; i < few(9 * k * k); i++) { const s = rnd(1.4, 5) * k, side = rnd(-1, 1), back = rnd(-.55, .5); chunk(x + px * side * .3, y + rnd(-.3, .3), z + pz * side * .3, (px * side + dx * back) * s * .8, rnd(.4, 3.4), (pz * side + dz * back) * s * .8, rnd(.05, .15) * k, PLASTER[Math.random() * 4 | 0]); }
  for (let i = 0; i < few(9 * k); i++) { const a = rnd(0, 6.283), s = rnd(.5, 2.4) * k; dust.add(x + rnd(-.25, .25), y + rnd(-.25, .25), z + rnd(-.25, .25), Math.sin(a) * s - dx * .8, rnd(-.2, 1.3), Math.cos(a) * s - dz * .8, rnd(.7, 1.6) * k, rnd(.22, .5) * k, -.05, PLASTER[i % 3], .5, w - .2, 2.6, 0); }
  if (lit) { for (let i = 0; i < few(16 * k); i++) { const s = rnd(1, 6), side = rnd(-1, 1); sparks.add(x, y + rnd(-.25, .25), z, (px * side - dx * rnd(.1, .8)) * s, rnd(-.5, 3), (pz * side - dz * rnd(.1, .8)) * s, rnd(.35, 1), rnd(.012, .026), 10, i % 3 ? GLASS : WARM, 1, w, .7, 0); } sparks.add(x - dx * .1, y, z - dz * .1, 0, 0, 0, heavy ? .16 : .1, heavy ? .95 : .6, 0, WARM, 1, -99, 1, 1); glow(x - dx * .5, y, z - dz * .5, 0xffb060, heavy ? 9 : 5); }
  if (broke) for (let i = 0; i < few(12); i++) { const s = rnd(.4, 1.6); dust.add(x + rnd(-.5, .5), y + rnd(-.4, .2), z + rnd(-.5, .5), dx * s + rnd(-.6, .6), rnd(-1.4, .2), dz * s + rnd(-.6, .6), rnd(1, 2.2), rnd(.35, .8), -.02, PLASTER[1], .42, w - .2, 1.5, 0, i * .02); }
}
/** Neon meets wet metal. */
export function zap(x, y, z) { if (!sparks) return; for (let i = 0; i < few(34); i++) { const a = rnd(0, 6.283), s = rnd(3, 10); sparks.add(x, y, z, Math.sin(a) * s, rnd(-3, 6), Math.cos(a) * s, rnd(.12, .4), rnd(.014, .03), 5, i % 3 ? NEON : HOTPINK, 1, sea(), 2.4, 0); } sparks.add(x, y, z, 0, 0, 0, .14, 1.7, 0, NEON, 1, -99, 1, 2); glow(x, y, z, 0x58e6ff, 14); ripple(x, z, 3, .5, .8); }
/** A room settles on you and its lamps come on. */
export function worn(x, y, z) { if (!sparks) return; glow(x, y + .4, z, 0xffb060, 8); for (let i = 0; i < few(22); i++) { const a = i / 22 * 6.283, s = rnd(1.2, 2.6); dust.add(x + Math.sin(a) * .5, y, z + Math.cos(a) * .5, Math.sin(a) * s, rnd(-.2, .5), Math.cos(a) * s, rnd(.5, 1), rnd(.16, .34), -.1, PLASTER[2], .45, -99, 3, 0); } for (let i = 0; i < few(10); i++) sparks.add(x + rnd(-.5, .5), y + rnd(0, .8), z + rnd(-.5, .5), rnd(-.4, .4), rnd(.4, 1.6), rnd(-.4, .4), rnd(.5, 1.1), .016, -.4, WARM, 1, -99, 1, 0); }
export function burst(x, y, z, o = {}) { if (!sparks) return; col.set(o.color ?? 0xffffff); const n = few(o.n ?? 12), v = o.speed ?? 3; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = v * rnd(.2, .8); (o.soft === false ? sparks : dust).add(x, y, z, Math.sin(a) * s, rnd(0, v * .7), Math.cos(a) * s, (o.life ?? .8) * rnd(.6, 1.4), (o.size ?? .15) * rnd(.6, 1.4), o.grav ?? 1, col, .6, sea() - .2, 2, 0); } }
export function shake(amount) { G.shake = Math.min(1, (G.shake || 0) + amount); }

export function init() {
  uT.value = G.t; dust = new Pool(1100, dustMat(), 4); sparks = new Pool(900, sparkMat(), 6); makeChunks(); lamp = new THREE.PointLight(0xffffff, 0, 11, 1.5); G.scene.add(lamp);
  on('splash', ({ x, z, v }) => { if (nearPlayer({ x, z }, 60)) splash(x, z, .5 + Math.min(1.2, v * .13), .8); });
  on('footfall', ({ house: h, x, z, f = 1 }) => { if (nearPlayer(h, 45)) { const v = Math.hypot(h.vx || 0, h.vz || 0), k = clamp(v / 2.2, .15, 1) * f; ripple(x, z, .7 + k, 1.3, .3 + k * .5); if (k > .3) drops(x, z, 5 + k * 12, 1.6 + k * 1.6); if (h === G.player) shake(.035 + f * .05); } });
  on('smashed', ({ loose: l }) => smash(l.x, l.y, l.z, 0, 1, true, true, l.thing.lit)); on('trunkDown', ({ trunk: t, taken }) => { splash(t.x, t.z, taken ? .5 : .9, .6); for (let i = 0; i < few(8); i++) chunk(t.x, sea() + rnd(.1, .8), t.z, rnd(-1.6, 1.6), rnd(1, 3), rnd(-1.6, 1.6), rnd(.04, .1), PLASTER[3]); });
  on('risen', ({ house: h }) => rain(h, 60)); on('mended', ({ house: h }) => nearPlayer(h, 20) && worn(h.x, h.y + (h.hip || 2) + .8, h.z));
}
/** Water pouring off a house that has just stood up. */
export function rain(h, n) { if (!sparks) return; for (let i = 0; i < few(n); i++) { const a = rnd(0, 6.283), r = rnd(.3, 1.1); dust.add(h.x + Math.sin(a) * r, (h.y || 0) + (h.hip || 2) + rnd(-.2, 1.1), h.z + Math.cos(a) * r, Math.sin(a) * .3, rnd(-1.5, 0), Math.cos(a) * .3, rnd(.5, 1.1), rnd(.03, .08), 8, FOAM, .8, sea(), .4, 0, rnd(0, 1.6)); } }
const hand = new THREE.Vector3();
export function update(dt) {
  uT.value = G.t; G.shake = Math.max(0, (G.shake || 0) - dt * 2.1); if (!sparks) return; lamp.intensity *= Math.exp(-dt * 14); stepChunks(dt);
  for (const q of warns) if (q.on) { q.t += dt; q.m.material.uniforms.k.value = clamp(q.t / q.dur); if (q.t >= q.dur) q.on = q.m.visible = false; }
  for (const q of ripples) if (q.on) { q.t += dt; q.m.material.uniforms.k.value = clamp(q.t / q.dur); if (q.t >= q.dur) q.on = q.m.visible = false; }
  for (const h of houses()) { if (!h || h.dead || !nearPlayer(h, 40)) continue;
    if (h.armed) { const r = rigOf(h); if (r?.hand) for (const s of [1, -1]) { r.hand(s, hand); dust.add(hand.x, hand.y, hand.z, rnd(-.4, .4), rnd(-.4, .2), rnd(-.4, .4), rnd(.25, .5), rnd(.07, .15), 2, MIST, .3, sea(), 2, 0); } }
    const v = Math.hypot(h.vx || 0, h.vz || 0); if (v > .8 && Math.random() < dt * v * 5) { const a = Math.atan2(h.vx, h.vz) + rnd(-.8, .8); dust.add(h.x + Math.sin(a) * .9, sea() + .04, h.z + Math.cos(a) * .9, Math.sin(a) * v * .8, rnd(.4, 1.4), Math.cos(a) * v * .8, rnd(.4, .8), rnd(.05, .12), 6, FOAM, .6, sea() - .2, 1, 0); }
    if (h.held?.lit === false && 0) continue; }
  dust.flush(); sparks.flush();
}
