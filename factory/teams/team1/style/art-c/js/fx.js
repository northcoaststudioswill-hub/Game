// fx.js (tull, from Voss's HOMING original): everything that flies, flashes or burns. All pooled; particles are born on the CPU and live on the GPU.
// Two particle draws (sparks, dust), ground marks, weapon arcs, home threads. Orange belongs to home: sparks are cyan-white, hurt is red.
import * as THREE from 'three';
import { G, clamp, on } from './state.js';
import { heightAt } from './world.js';
import { rigOf } from './models.js';
import { projectiles } from './combat.js';
import { Builder } from './models-rig.js';
import { material } from './batch.js';

const TAIL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
export const ARC = { cutter: [0x35d6ff, 0xe9fdff], maul: [0xc9e4ea, 0xffffff], pike: [0x6f8cff, 0xf0f3ff], rock: [0xb9a892, 0xfff0dc], hatchet: [0xd8c8a8, 0xffffff], pick: [0xd8c8a8, 0xffffff], spear: [0xd8d2c0, 0xffffff], none: [0xb9a892, 0xfff0dc], husk: [0x2aa7c4, 0xd8f6ff] };
const uT = { value: 0 }, col = new THREE.Color(), rnd = (a, b) => a + Math.random() * (b - a);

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
let sparks = null, dust = null, lamp = null;
const SALT = new THREE.Color(0xb9ab92), RED = new THREE.Color(0xff3a20), VAP = new THREE.Color(0xcfe0e0);
const few = (n) => (G.quality ? n : Math.ceil(n * .5));

/** General burst. Pale and brown colours fall as dust and chips, saturated ones fly as sparks. o: {n,color,speed,size,life,dirX,dirZ,up,dust} */
export function burst(x, y, z, o = {}) {
  if (!sparks) return; col.set(o.color ?? 0xffffff); const hsl = col.getHSL({}), soft = o.dust ?? (hsl.s < .42 || hsl.l < .2), n = few(o.n ?? 12), v = o.speed ?? 4, f = heightAt(x, z) + .03, life = o.life ?? .6, dx = o.dirX || 0, dz = o.dirZ || 0;
  if (soft) { const m = Math.ceil(n * .5), s = Math.max(.16, (o.size ?? .1) * 3.2); for (let i = 0; i < m; i++) { const a = rnd(0, 6.283), q = v * rnd(.2, .75); dust.add(x + rnd(-.15, .15), y + rnd(0, .15), z + rnd(-.15, .15), Math.sin(a) * q + dx * v * .5, rnd(.1, .5) * v * .5, Math.cos(a) * q + dz * v * .5, life * rnd(1, 2), s * rnd(.7, 1.7), -.25, col, .5, f - .2, 3.4, 0); }
    return; }
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), q = v * Math.pow(Math.random(), .6); sparks.add(x, y, z, Math.sin(a) * q * .7 + dx * v * .9, rnd(-.1, .9) * v * .8, Math.cos(a) * q * .7 + dz * v * .9, life * rnd(.5, 1.3), rnd(.5, 1.2) * Math.min(.05, o.size ?? .035) * .7, 11, col, 1, f, 1.6, 0); }
}
/** A tool meets a machine. dir = travel of the blow. */
export function impact(x, y, z, dx, dz, heavy, weapon = 'cutter', mark = null) {
  if (!sparks) return; const [c0, c1] = ARC[weapon] || ARC.none, f = heightAt(x, z) + .03, k = heavy ? 1.7 : 1;
  col.set(c1); sparks.add(x, y, z, 0, 0, 0, heavy ? .2 : .13, heavy ? 1.25 : .8, 0, col, 1, -99, 1, 2);
  col.set(c0); sparks.add(x, y, z, 0, 0, 0, heavy ? .28 : .18, heavy ? 1.9 : 1.15, 0, col, 1, -99, 1, 1);
  for (let i = 0; i < few(16 * k); i++) { const s = rnd(5, 13) * (heavy ? 1.2 : 1), a = Math.atan2(dx, dz) + rnd(-.9, .9); sparks.add(x, y, z, Math.sin(a) * s, rnd(-.15, .75) * s * .7, Math.cos(a) * s, rnd(.2, .55), rnd(.012, .026) * k, 14, i % 3 ? col.set(c1) : col.set(c0), 1, f, 2.2, 0); }
  for (let i = 0; i < few(7 * k); i++) { const a = rnd(0, 6.283), s = rnd(1, 4); sparks.add(x, y, z, Math.sin(a) * s + dx * 2, rnd(1.5, 5), Math.cos(a) * s + dz * 2, rnd(.5, 1.1), rnd(.014, .024), 13, col.set(0xffd9a8), 1, f, .8, 0); }   // slow molten drops
  for (let i = 0; i < few(3 * k); i++) dust.add(x, y, z, dx * rnd(1, 3) + rnd(-.6, .6), rnd(.3, 1.2), dz * rnd(1, 3) + rnd(-.6, .6), rnd(.5, 1), rnd(.2, .4) * k, -.6, mark || col.set(0x3a4042), .4, f, 3, 0);
  glow(x, y, z, c0, heavy ? 26 : 13);
}
/** The player's suit is breached: red spray, white pressure loss. */
export function breach(x, y, z, dx, dz, heavy) {
  if (!sparks) return; const f = heightAt(x, z) + .03, k = heavy ? 1.6 : 1; sparks.add(x, y, z, 0, 0, 0, .16, .9 * k, 0, RED, 1, -99, 1, 2);
  for (let i = 0; i < few(14 * k); i++) { const s = rnd(3, 9), a = Math.atan2(dx, dz) + rnd(-1, 1); sparks.add(x, y, z, Math.sin(a) * s, rnd(0, .7) * s, Math.cos(a) * s, rnd(.25, .6), rnd(.014, .028), 12, RED, 1, f, 2, 0); }
  for (let i = 0; i < few(7 * k); i++) dust.add(x, y, z, dx * rnd(1, 4) + rnd(-1, 1), rnd(.4, 2), dz * rnd(1, 4) + rnd(-1, 1), rnd(.4, .9), rnd(.16, .4), -.5, VAP, .5, f, 3, 0, i * .02); glow(x, y, z, 0xff4a30, 4);
}
export function saltKick(x, z, dx, dz, n = 4, s = .3, v = 1.6) { if (!dust) return; const y = heightAt(x, z); for (let i = 0; i < few(n); i++) dust.add(x + rnd(-.15, .15), y + .06, z + rnd(-.15, .15), dx * v + rnd(-.6, .6), rnd(.2, .9), dz * v + rnd(-.6, .6), rnd(.5, 1.1), s * rnd(.7, 1.4), -.12, SALT, .42, y - .2, 3, 0); }
function glow(x, y, z, hex, power) { lamp.color.set(hex); lamp.position.set(x, y + .2, z); lamp.intensity = Math.max(lamp.intensity, power); }

// ---- ground marks: discs draped over the terrain. mode 0 = shock ring, 1 = warning that fills
const RINGS = [0, .35, .62, .8, .9, 1], SEG = 40, marks = [];
function makeMark() {
  const n = RINGS.length * (SEG + 1), g = new THREE.BufferGeometry(), ix = [], uv = []; for (const r of RINGS) for (let i = 0; i <= SEG; i++) uv.push(Math.sin(i / SEG * 6.283) * r, Math.cos(i / SEG * 6.283) * r);
  for (let j = 0; j < RINGS.length - 1; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(n * 3, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: 0 }, mode: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float k, mode; void main(){ float r = length(v), a; vec3 c;
  if (mode < .5) { float e = 1. - pow(1. - k, 3.); a = smoothstep(e - .28, e, r) * step(r, e) * (1. - k); c = vec3(.86, .82, .72); a *= .8; }
  else { float edge = smoothstep(.93, .96, r) * step(r, .995), dash = step(.3, fract(atan(v.x, v.y) * 3.82)), fill = step(r, k), front = smoothstep(k - .07, k, r) * fill; a = edge * (.35 + .6 * dash) + fill * .16 + front * .5; c = mix(vec3(.85, .1, .05), vec3(1., .75, .6), front * .6 + step(.9, k) * .4); }
  if (a < .01) discard; gl_FragColor = vec4(c, a);${TAIL} }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; G.scene.add(m); return { m, t: 0, dur: 1, on: false };
}
function mark(x, z, r, dur, mode) {
  let q = marks.find((v) => !v.on); if (!q) { if (marks.length > 13) return; marks.push(q = makeMark()); }
  const u = q.m.geometry.attributes.uv.array, p = q.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = x + u[i * 2] * r, b = z + u[i * 2 + 1] * r; p.setXYZ(i, a, heightAt(a, b) + .05, b); } p.needsUpdate = true;
  q.on = q.m.visible = true; q.t = 0; q.dur = dur; q.m.material.uniforms.mode.value = mode; q.m.material.uniforms.k.value = 0;
}
export function ring(x, z, r, o = {}) {
  if (!sparks) return; mark(x, z, r * 1.15, .55, 0); const n = few(Math.min(26, 8 + r * 4));
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.1, .1), s = Math.sin(a), c = Math.cos(a), px = x + s * r * .35, pz = z + c * r * .35, y = heightAt(px, pz); dust.add(px, y + .1, pz, s * r * rnd(1.4, 2.4), rnd(.6, 2.2), c * r * rnd(1.4, 2.4), rnd(.7, 1.5), rnd(.35, .7) * Math.min(1.6, .5 + r * .2), -.1, SALT, .6, y - .3, 3.2, 0); }
  for (let i = 0; i < n * .7; i++) { const a = rnd(0, 6.283), s = rnd(1, 4); dust.add(x + Math.sin(a) * r * .3, heightAt(x, z) + .1, z + Math.cos(a) * r * .3, Math.sin(a) * s, rnd(3, 7), Math.cos(a) * s, rnd(.6, 1), rnd(.05, .11), 15, SALT, 1, heightAt(x, z), .5, 0); }    // thrown salt chips
}
export function telegraph(x, z, r, secs) { if (sparks && secs > .1) mark(x, z, r, secs, 1); }
export function shake(amount) { G.shake = Math.min(1, G.shake + amount); }

// ---- ribbons: weapon arcs and the threads that lead home share one builder
const RIB_V = 'attribute vec3 o; attribute vec2 e; varying vec2 v; void main(){ v = e; gl_Position = projectionMatrix * viewMatrix * vec4(position + o, 1.); }';
function ribbon(n, frag, uniforms, order) {
  const g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const p = new THREE.BufferAttribute(new Float32Array(n * 6), 3), e = new THREE.BufferAttribute(new Float32Array(n * 4), 2); g.setAttribute('position', p); g.setAttribute('o', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('e', e); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms, vertexShader: RIB_V, fragmentShader: frag })); m.frustumCulled = false; m.visible = false; m.renderOrder = order; G.scene.add(m); return { m, p: p.array, e: e.array, o: g.attributes.o.array, n, flush() { p.needsUpdate = e.needsUpdate = g.attributes.o.needsUpdate = true; } };
}
// weapon arc: tip and mid-tool samples, smoothed, cooling from white to the tool's colour. e = (age 0..1, across 0..1)
const ARC_N = 56, KEEP = .17, arcs = new Map(), freeArcs = [], tip = new THREE.Vector3(), mid = new THREE.Vector3();
const ARC_F = `varying vec2 v; uniform vec3 c0, c1; uniform float uT, gain; float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n2(vec2 x){ vec2 i = floor(x), f = fract(x); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float age = v.x, y = v.y, n = n2(vec2(age * 9. - uT * 14., y * 7.)); float edge = smoothstep(.6, .97, y) * smoothstep(1.001, .97, y), body = y * y * .55 * (.4 + n); float a = (1. - age); a *= a; float ero = smoothstep(age * 1.1 - .15, age * 1.1 + .1, n * .8 + y * .35); vec3 c = mix(c0, c1, edge * (1. - age)); gl_FragColor = vec4(c * (body + edge * 2.2) * a * ero * gain, 1.);${TAIL} }`;
function arcFor(a) {
  let r = arcs.get(a); if (r) return r; r = freeArcs.pop() || { rib: ribbon(ARC_N, ARC_F, { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, uT, gain: { value: 1 } }, 5), s: [] };
  const c = a.weapon ? (a.kind === 'husk' ? ARC.husk : ARC[a.weapon] || ARC.none) : ARC.none, u = r.rib.m.material.uniforms; u.c0.value.set(c[0]); u.c1.value.set(c[1]); r.heavy = a.weapon === 'maul'; u.gain.value = a.weapon === 'cutter' || a.weapon === 'pike' ? 1.25 : r.heavy ? .7 : a.weapon ? .16 : .12; r.s.length = 0; arcs.set(a, r); return r;
}
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function stepArcs() {
  const t = uT.value;
  for (const list of [[G.player], G.enemies, G.walkers || []]) for (const a of list) if (a && a.armed && !a.big && !a.hidden) { const rig = rigOf(a); if (!rig?.tipWorld) continue; const r = arcFor(a); rig.tipWorld(tip); rig.midWorld(mid); const l = r.s[r.s.length - 1]; if (!l || l[6] < t) r.s.push([tip.x, tip.y, tip.z, mid.x, mid.y, mid.z, t]); if (r.s.length > 24) r.s.shift(); }
  for (const [a, r] of arcs) {
    while (r.s.length && t - r.s[0][6] > KEEP) r.s.shift(); const { rib, s } = r, L = s.length; rib.m.visible = L > 1; if (!L && !a.armed) { arcs.delete(a); freeArcs.push(r); continue; } if (L < 2) continue;
    for (let i = 0; i < ARC_N; i++) { const q = i / (ARC_N - 1) * (L - 1), j = Math.min(L - 2, q | 0), f = q - j, A = s[Math.max(0, j - 1)], B = s[j], C = s[j + 1], D = s[Math.min(L - 1, j + 2)], age = clamp((t - (B[6] + (C[6] - B[6]) * f)) / KEEP); for (let k = 0; k < 6; k++) rib.p[i * 6 + (k + 3) % 6] = cr(A[k], B[k], C[k], D[k], f); rib.e[i * 4] = rib.e[i * 4 + 2] = age; rib.e[i * 4 + 1] = 0; rib.e[i * 4 + 3] = 1; }
    rib.flush();
  }
}
// home thread: leaves the chest, falls to the ground, runs home with pulses travelling along it
const TH_N = 72, threads = new Map(), TH_F = `varying vec2 v; uniform float uT, a; void main(){ float x = abs(v.y * 2. - 1.), core = smoothstep(.34, 0., x), halo = (1. - x) * (1. - x) * .3, p = pow(.5 + .5 * sin(v.x * .9 - uT * 5.), 10.); gl_FragColor = vec4(vec3(1., .42, .07) * (core * (.75 + 2.6 * p) + halo * (.6 + p)) * a, 1.);${TAIL} }`;
export function thread(id, ax, ay, az, bx, by, bz, a = 1) {
  if (!sparks) return; let r = threads.get(id); if (!r) { if (threads.size > 5) return; threads.set(id, r = { rib: ribbon(TH_N, TH_F, { uT, a: { value: 0 } }, 4), a: 0, want: 0 }); }
  r.want = a; r.seen = true; const { p, o, e } = r.rib, c = G.camera.position, L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L;
  for (let i = 0; i < TH_N; i++) {                                 // samples crowd near the body, where the player is looking
    const f = Math.pow(i / (TH_N - 1), 1.7), d = f * L, w = Math.sin(d * .55) * .16 * Math.min(1, d * .4) * Math.min(1, (L - d) * .3), x = ax + ux * d + uz * w, z = az + uz * d - ux * w, g = heightAt(x, z) + .07, q = Math.max(0, 1 - d / 1.4), end = Math.max(0, 1 - (L - d) / 2.5), y = Math.max(g, q > 0 ? g + (ay - g) * q * q : end > 0 ? g + (by - g) * end * end : g);
    const s = .05 + Math.hypot(x - c.x, y - c.y, z - c.z) * .0032; let sx = uz, sy = 0, sz = -ux; if (q > .3) { sx = uz * .8; sz = -ux * .8; sy = .6; }
    for (let k = 0; k < 2; k++) { const j = i * 2 + k, m = k ? s : -s; p[j * 3] = x; p[j * 3 + 1] = y; p[j * 3 + 2] = z; o[j * 3] = sx * m; o[j * 3 + 1] = sy * m; o[j * 3 + 2] = sz * m; e[j * 2] = d; e[j * 2 + 1] = k; }
  }
  r.rib.flush();
}

// ---- things in flight
const SHOT = {}, pool = { brine: [], container: [], ember: [] }, flying = new Map();
function shotMesh(kind) {
  if (!SHOT.brine) {
    SHOT.brine = [new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshBasicMaterial({ color: 0x9ff2e2 })]; SHOT.ember = [new THREE.IcosahedronGeometry(.26, 0), new THREE.MeshBasicMaterial({ color: 0xffb27a })];
    const B = new Builder(); B.paint('#35555a').xf(0, 0, 0).box(2.4, 2.4, 5.4, 1, 1, .03); B.paint('#2a4448'); for (let i = 0; i < 9; i++) for (const s of [1, -1]) B.xf(s * 1.22, 0, -2.3 + i * .575).box(.1, 2.1, .24); B.paint('#7a3d26'); for (const s of [1, -1]) { for (const y of [-1.16, 1.16]) B.xf(s * 1.18, y, 0).box(.2, .2, 5.5); for (const z of [-2.7, 2.7]) B.xf(s * 1.18, 0, z).box(.22, 2.5, .22); }
    SHOT.container = [B.geometry(false), material()];
  }
  const m = pool[kind].pop() || new THREE.Mesh(...SHOT[kind]); m.castShadow = kind === 'container'; m.rotation.set(rnd(0, 3), rnd(0, 3), 0); G.scene.add(m); return m;
}
const BRINE = new THREE.Color(0x4fd8c4), EMBER = new THREE.Color(0xff6a3a);
function stepShots(dt) {
  for (const s of projectiles) {
    let m = flying.get(s); if (!m) { if (!pool[s.kind]) continue; flying.set(s, m = shotMesh(s.kind)); } m.position.set(s.x, s.y, s.z);
    if (s.kind === 'container') { m.rotation.x += dt * 2.6; m.rotation.z += dt * 1.1; if (Math.random() < dt * 40) dust.add(s.x, s.y, s.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), .8, .6, .5, SALT, .35, -99, 2, 0); }
    else { const c = s.kind === 'brine' ? BRINE : EMBER; if (dt > 0) { sparks.add(s.x, s.y, s.z, 0, 0, 0, .07, .62, 0, c, 1, -99, 1, 1); if (Math.random() < dt * 60) sparks.add(s.x, s.y, s.z, s.vx * .25 + rnd(-.6, .6), rnd(-.4, .8), s.vz * .25 + rnd(-.6, .6), rnd(.25, .5), .03, 7, c, 1, -99, 1.5, 0); } }
  }
  for (const [s, m] of flying) if (!projectiles.includes(s)) { G.scene.remove(m); pool[s.kind].push(m); flying.delete(s); if (s.kind === 'container') { ring(s.x, s.z, 3.4); burst(s.x, heightAt(s.x, s.z) + .6, s.z, { n: 30, color: 0xffd9a8, speed: 9, life: .7, dust: false }); wreck(s.x, s.z); } else splash(s); }
}
function splash(s) { const c = s.kind === 'brine' ? BRINE : EMBER; sparks.add(s.x, s.y, s.z, 0, 0, 0, .18, 1, 0, c, 1, -99, 1, 1); for (let i = 0; i < few(12); i++) sparks.add(s.x, s.y, s.z, rnd(-3, 3), rnd(1, 4), rnd(-3, 3), rnd(.3, .7), .032, 11, c, 1, heightAt(s.x, s.z), 1.4, 0); }
const PLATE = new THREE.Color(0x3c5a5c), RUST = new THREE.Color(0x6a3a26);
function wreck(x, z) { const y = heightAt(x, z); for (let i = 0; i < few(26); i++) { const a = rnd(0, 6.283), s = rnd(2, 9); dust.add(x, y + rnd(.3, 1.6), z, Math.sin(a) * s, rnd(2, 8), Math.cos(a) * s, rnd(.8, 1.6), rnd(.07, .22), 15, i % 2 ? PLATE : RUST, 1, y, .6, 0); } }

// ---- feet, jets, reactors
const gait = new WeakMap();
function stepFeet(dt) {
  const p = G.player;
  for (const list of [[p], G.enemies, G.walkers]) for (const a of list) {
    if (!a || a.hidden || a.dead || a.big || Math.abs(a.x - p.x) + Math.abs(a.z - p.z) > 50) continue; const s = Math.sin(a.yaw), c = Math.cos(a.yaw);
    if (a.pose === 'walk' || a.pose === 'run') { const f = Math.floor((a.p || 0) * 2); if (gait.get(a) !== f) { gait.set(a, f); const q = f ? .16 : -.16, run = a.pose === 'run'; saltKick(a.x + c * q, a.z - s * q, -s, -c, run ? 3 : 2, run ? .24 : a.kind === 'husk' ? .22 : .15, run ? 1.3 : .4); } }
    else if (a.pose === 'roll' || a.pose === 'backstep') { if (a.act && !a.act.jet) { a.act.jet = true; const d = a.act.dir ?? a.yaw, y = (a.y || 0) + 1; for (let i = 0; i < few(12); i++) dust.add(a.x, y, a.z, -Math.sin(d) * rnd(3, 8) + rnd(-.8, .8), rnd(-1, .6), -Math.cos(d) * rnd(3, 8) + rnd(-.8, .8), rnd(.2, .45), rnd(.1, .24), 0, VAP, .55, -99, 4, 0, i * .008); } if (a.act && Math.random() < dt * 34) saltKick(a.x, a.z, 0, 0, 2, .32, 0); }
  }
}

// ---- the work: chips off a node, the seam you aim for, shots
const CHIP = { trunk: [0x9c7a50, 0xd9bd8a, 0x5b4630], ore: [0x6b7076, 0x9ba4ab, 0x3e4348], scrapore: [0x8a4a2c, 0x59646a, 0xb7a68c], barrel: [0x9a4a2a, 0x3c5a5c, 0x6a3a26], fibre: [0x7d8a4a, 0xb0b56a, 0x55602f], metal: [0x7c858a, 0x59646a, 0x9a4a2a], dust: [0xb9ab92, 0xd0c4aa, 0x8c8068] };
const HOT = { trunk: 0xffe2a0, ore: 0xfff0d0, scrapore: 0xffc070, barrel: 0xffc070, fibre: 0xeaffb0, metal: 0xffd9a8, dust: 0xffffff };
/** Debris off one blow. (dirX, dirZ) = travel of the blow; chips fly back at you. sweet = on the seam, streak = how many in a row. */
export function chips(kind, x, y, z, dirX = 0, dirZ = 0, sweet = false, streak = 0) {
  if (!dust) return; const C = CHIP[kind] || CHIP.dust, f = heightAt(x, z) + .03, n = few((sweet ? 16 : 8) + Math.min(10, streak * 2)), back = Math.atan2(-dirX, -dirZ);
  for (let i = 0; i < n; i++) { const a = back + rnd(-1.1, 1.1), s = rnd(1.4, 5) * (sweet ? 1.3 : 1); dust.add(x, y + rnd(-.1, .1), z, Math.sin(a) * s, rnd(1, 4.6), Math.cos(a) * s, rnd(.7, 1.4), rnd(.035, kind === 'trunk' ? .085 : .06), 13, col.set(C[i % 3]), 1, f, .6, 0); }
  for (let i = 0; i < few(3); i++) dust.add(x, y, z, Math.sin(back) * rnd(.3, 1.2) + rnd(-.4, .4), rnd(.2, .9), Math.cos(back) * rnd(.3, 1.2) + rnd(-.4, .4), rnd(.5, 1), rnd(.16, .34), -.1, col.set(C[1]), .4, f - .2, 3, 0);
  if (sweet) { col.set(HOT[kind] || 0xffffff); const k = 1 + Math.min(.8, streak * .16); col.multiplyScalar(.45); sparks.add(x, y, z, 0, 0, 0, .1, .3 * k, 0, col, 1, -99, 1, 2); col.set(HOT[kind] || 0xffffff); for (let i = 0; i < few(8 + streak * 2); i++) { const a = back + rnd(-1.3, 1.3), s = rnd(3, 8); sparks.add(x, y, z, Math.sin(a) * s, rnd(1, 6), Math.cos(a) * s, rnd(.25, .6), rnd(.012, .022), 14, col, 1, f, 1.6, 0); } glow(x, y, z, HOT[kind] || 0xffffff, 1.8 * k); }
}
// the seam: a lit crack on the node. Called every frame while someone works it; fades by itself when the calls stop.
let seamM = null, seamA = 0, seamSeen = 0, seamOn = 0;
function makeSeam() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT, a: { value: 0 }, on: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += position.xy; m.z += .22; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec2 v; uniform float uT, a, on; float h(float x){ return fract(sin(x * 91.7) * 4375.5); }
void main(){ float y = v.y, i = floor(y * 5.), f = fract(y * 5.), j = mix(h(i), h(i + 1.), f) - .5; float d = abs(v.x * 1.15 - j * .5), w = (1. - y * y); float core = smoothstep(.085 * w, .0, d), halo = exp(-d * 6.) * w * .55; float p = .72 + .28 * sin(uT * 7.); float r = length(v), ring = smoothstep(.06, .0, abs(r - mix(.93, .74 + .05 * sin(uT * 12.), on))) * (.16 + .8 * on) * step(.34, abs(fract(atan(v.x, v.y) * .6366 + .5) - .5) * 2.);
vec3 c = mix(vec3(1., .74, .34), vec3(1., .97, .88), on); gl_FragColor = vec4(c * (core * (1.5 + on) + halo * (.7 + on * .7) + ring) * p * a, 1.);${TAIL} }` });
  seamM = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), m); seamM.frustumCulled = false; seamM.renderOrder = 7; G.scene.add(seamM);
}
export function seam(node, on = false, near = true) { if (!seamM || !node?.sweet) return; seamM.position.set(node.sweet.x, node.sweet.y, node.sweet.z); seamSeen = near ? 1 : .45; seamOn = on ? 1 : 0; }
// shots: a hot streak that thins out, plus flash and smoke at the muzzle
const tracers = []; let ti = 0;
function makeTracers() { for (let i = 0; i < 10; i++) { const rib = ribbon(2, `varying vec2 v; uniform float k, w; void main(){ float x = 1. - abs(v.y * 2. - 1.), l = v.x; float h = smoothstep(k * 1.6 - .55, k * 1.6, l) * step(l, k * 2.4 + .25); gl_FragColor = vec4(vec3(1., .82, .5) * (x * x * 1.6 + smoothstep(.7, 1., x) * 2.) * h * (1. - k) * w, 1.);${TAIL} }`, { k: { value: 1 }, w: { value: 1 } }, 6); tracers.push({ rib, t: 1, d: .12 }); } }
export function tracer(x0, y0, z0, x1, y1, z1, thick = 1) {
  if (!tracers.length) return; const q = tracers[ti = (ti + 1) % tracers.length], { p, o, e } = q.rib, c = G.camera.position, L = Math.hypot(x1 - x0, y1 - y0, z1 - z0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, uz = (z1 - z0) / L; q.t = 0; q.d = .09 + Math.min(.1, L * .0015); q.rib.m.material.uniforms.w.value = Math.min(1.6, thick);
  [[x0, y0, z0], [x1, y1, z1]].forEach(([x, y, z], i) => { const vx = x - c.x, vy = y - c.y, vz = z - c.z; let sx = uy * vz - uz * vy, sy = uz * vx - ux * vz, sz = ux * vy - uy * vx; const n = Math.hypot(sx, sy, sz) || 1, s = (.018 + Math.hypot(vx, vy, vz) * .0011) * thick / n; for (let k = 0; k < 2; k++) { const j = i * 2 + k, m = k ? s : -s; p[j * 3] = x; p[j * 3 + 1] = y; p[j * 3 + 2] = z; o[j * 3] = sx * m; o[j * 3 + 1] = sy * m; o[j * 3 + 2] = sz * m; e[j * 2] = i; e[j * 2 + 1] = k; } });
  q.rib.flush(); q.rib.m.visible = true;
}
export function muzzle(x, y, z, dx, dy, dz, gun = 'pipegun') {
  if (!sparks) return; const big = gun === 'rifle' ? .8 : 1.35; col.set(0xffb860).multiplyScalar(.7); sparks.add(x + dx * .12, y + dy * .12, z + dz * .12, 0, 0, 0, .06, .4 * big, 0, col, 1, -99, 1, 2); col.multiplyScalar(.45); sparks.add(x, y, z, dx * 2, dy * 2, dz * 2, .07, .4 * big, 0, col, 1, -99, 1, 1); col.set(0xffc878);
  for (let i = 0; i < few(9 * big); i++) { const s = rnd(6, 16); sparks.add(x, y, z, dx * s + rnd(-2, 2), dy * s + rnd(-1.4, 1.8), dz * s + rnd(-2, 2), rnd(.06, .2), rnd(.012, .022), 6, col, 1, -99, 4, 0); }
  for (let i = 0; i < few(gun === 'rifle' ? 3 : 8); i++) { const s = rnd(1, 5); dust.add(x + dx * .2, y + dy * .2, z + dz * .2, dx * s + rnd(-.4, .4), dy * s + rnd(.1, .7), dz * s + rnd(-.4, .4), rnd(.5, 1.3), rnd(.14, .34) * big, -.35, col.set(0xb8b4ac), .42, -99, 3.4, 0, i * .012); }
  glow(x + dx * .5, y, z + dz * .5, 0xffb765, 7 * big);
}
/** breaching charge, or anything that takes a wall with it */
export function blast(x, z, r = 4) { if (!sparks) return; const y = heightAt(x, z); ring(x, z, r); shake(.7); col.set(0xffa040); col.multiplyScalar(.6); sparks.add(x, y + 1, z, 0, 0, 0, .14, r * .5, 0, col, 1, -99, 1, 2); col.set(0xff7a28).multiplyScalar(.4); for (let i = 0; i < 5; i++) sparks.add(x + rnd(-.7, .7), y + rnd(.4, 1.8), z + rnd(-.7, .7), rnd(-2, 2), rnd(.5, 3), rnd(-2, 2), rnd(.16, .34), r * rnd(.14, .24), 0, col, 1, -99, 2, 1); for (let i = 0; i < few(40); i++) { const a = rnd(0, 6.283), s = rnd(4, 16); sparks.add(x, y + 1, z, Math.sin(a) * s, rnd(1, 12), Math.cos(a) * s, rnd(.4, 1.1), rnd(.02, .045), 12, col.set(i % 2 ? 0xffd08a : 0xff7a30), 1, y, 1.2, 0); } for (let i = 0; i < few(16); i++) dust.add(x + rnd(-1, 1), y + rnd(.3, 1.6), z + rnd(-1, 1), rnd(-3, 3), rnd(1, 5), rnd(-3, 3), rnd(1.2, 2.6), rnd(.6, 1.3), -.5, col.set(i % 2 ? 0x4a453f : 0x776c5c), .6, -99, 2.2, 0, i * .015); wreck(x, z); glow(x, y + 1.4, z, 0xff9a40, 26); }

export function init() {
  uT.value = G.t; dust = new Pool(700, dustMat(), 3); sparks = new Pool(1100, sparkMat(), 6);
  lamp = new THREE.PointLight(0xffffff, 0, 9, 1.6); G.scene.add(lamp); makeSeam(); makeTracers();
  on('overdraw', ({ n }) => { const p = G.player; col.set(0xff7a1f); for (let i = 0; i < few(8 + n * 2); i++) { const a = rnd(0, 6.283); sparks.add(p.x + Math.sin(a) * .4, p.y + rnd(.2, 1.5), p.z + Math.cos(a) * .4, 0, rnd(2, 6), 0, rnd(.3, .7), .024, -3, col, 1, -99, 1, 0); } sparks.add(p.x, p.y + 1.2, p.z, 0, 0, 0, .35, 1.6, 0, col, 1, -99, 1, 1); glow(p.x, p.y + 1.3, p.z, 0xff7a1f, 18); });
  on('enemyDied', ({ enemy: e }) => { if (e.big) return; const y = (e.y || 0) + 1.1; for (let i = 0; i < few(18); i++) { const a = rnd(0, 6.283), s = rnd(1, 5); sparks.add(e.x, y, e.z, Math.sin(a) * s, rnd(1, 6), Math.cos(a) * s, rnd(.6, 1.4), .02, 12, col.set(0xd8f4ff), 1, e.y || 0, .8, 0, rnd(0, .25)); } for (let i = 0; i < few(7); i++) dust.add(e.x, y - .4, e.z, rnd(-.6, .6), rnd(.4, 1.4), rnd(-.6, .6), rnd(1, 2), rnd(.3, .6), -.5, col.set(0x23292b), .5, -99, 2, 0, i * .07); });
}
export function update(dt) {
  uT.value = G.t; G.shake = Math.max(0, G.shake - dt * 2.5); if (!sparks) return;
  lamp.intensity *= Math.exp(-dt * 16);
  for (const q of marks) if (q.on) { q.t += dt; q.m.material.uniforms.k.value = clamp(q.t / q.dur); if (q.t >= q.dur) q.on = q.m.visible = false; }
  stepArcs(); stepShots(dt); stepFeet(dt);
  if (seamM) { seamA += (seamSeen - seamA) * Math.min(1, dt * 12); seamSeen = Math.max(0, seamSeen - dt * 8); const u = seamM.material.uniforms; u.a.value = seamA; u.on.value += (seamOn - u.on.value) * Math.min(1, dt * 16); seamM.visible = seamA > .02; }
  for (const q of tracers) if (q.rib.m.visible) { q.t += dt; const k = q.t / q.d; q.rib.m.material.uniforms.k.value = Math.min(1, k); if (k >= 1) q.rib.m.visible = false; }
  for (const [id, r] of threads) { r.a += ((r.seen ? r.want : 0) - r.a) * Math.min(1, dt * 3); r.seen = false; r.rib.m.material.uniforms.a.value = r.a; r.rib.m.visible = r.a > .01; }
  dust.flush(); sparks.flush();
}
