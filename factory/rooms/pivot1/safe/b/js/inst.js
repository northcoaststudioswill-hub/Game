// inst.js (hollis): everything solid in the world is an instance of a few shapes, drawn with one material.
//   define(key, () => geometry, () => cheapGeometry | null, {range, lod, shadow})
//   const p = new Part(key); p.m (Matrix4) is yours to write; p.lit 0..1, p.dmg 0..1, p.seed 0..1, p.on; p.free()
// The window layer (pbr.z = 8) is not a texture: it is a room you look into, traced in the shader.
import * as THREE from 'three';
import { G } from './state.js';
import { HD } from './models-hd.js';

export const WIN = 8, NEON = 9;
/** shared uniforms: water level, seconds, sky colours for unlit glass */
export const UI = { uLevel: { value: .55 }, uT: { value: 0 }, uSkyA: { value: new THREE.Color('#d9744a') }, uSkyB: { value: new THREE.Color('#2a3350') }, uFoc: { value: new THREE.Vector4(.5, .5, 0, 1.78) }, uRes: { value: new THREE.Vector2(1280, 720) } };
/** what the player is about to hit, in the world; house.js sets it, sea.js puts it on the screen. The player's own rooms go see-through round it. */
export const focus = { at: new THREE.Vector3(), k: 0 };
const types = new Map(), fwd = new THREE.Vector3(); /** hi: full models this near; mid: simplified ones this near, and they cast the shadows; beyond that a box with windows. In units. */
export const tune = { range: 1, hi: 9, mid: 18, rooms: true };
export function define(key, near, far = null, { range = 130, shadow = true, own = 1 } = {}) { if (!types.has(key)) types.set(key, { key, near, far, range, shadow, own, items: new Set(), n: null, m: null, f: null }); }
const cheap = t => () => { HD.cheap = true; try { return t.near(); } finally { HD.cheap = false; } };
export const has = k => types.has(k);
export class Part {
  constructor(key) { this.key = null; this.m = new THREE.Matrix4(); this.lit = 1; this.dmg = 0; this.seed = Math.random(); this.flash = 0; this.own = false; this.hero = false; this.on = true; this.use(key); }
  use(key) { if (key === this.key) return this; if (this.key) types.get(this.key).items.delete(this); this.key = key; if (key) types.get(key).items.add(this); return this; }
  free() { this.use(null); }
}
let mat = null;
export function material() {
  if (mat) return mat; const m = mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UI);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 glow, pbr; attribute vec4 aSt; varying vec3 vGl, vPbr, vOb, vWp, vLv; varying vec4 vSt; varying float vUp;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vGl = glow; vPbr = pbr; vOb = position; vSt = aSt; mat4 imat = modelMatrix * instanceMatrix; vWp = (imat * vec4(position, 1.)).xyz; vUp = normalize(mat3(imat) * normal).y;
float is2 = dot(imat[0].xyz, imat[0].xyz); vLv = position - transpose(mat3(imat)) * (cameraPosition - imat[3].xyz) / is2;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGl, vPbr, vOb, vWp, vLv; varying vec4 vSt; varying float vUp; uniform float uLevel, uT; uniform vec3 uSkyA, uSkyB; uniform vec4 uFoc; uniform vec2 uRes;
float h1(float n){ return fract(sin(n) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
// look through the glass: a small room, papered, with a lamp, a bed or a table, and sometimes a curtain
vec3 inside(vec3 p, vec3 d, float sd, float lit, out float gl){ vec3 B = vec3(.35, .33, .35); vec3 t3 = (sign(d) * B - p) / d; float t = min(min(t3.x, t3.y), t3.z); vec3 h = p + d * t; float ax = t == t3.x ? 0. : t == t3.y ? 1. : 2.;
vec3 paper = .5 + .5 * cos(6.283 * (sd * 3.1 + vec3(0., .33, .6))); paper = mix(vec3(.75, .6, .42), paper, .42); vec3 c = ax == 1. ? (h.y < 0. ? vec3(.34, .17, .10) * (.75 + .25 * step(.5, fract(h.x * 9.))) : vec3(.75, .7, .62)) : paper * (.86 + .14 * step(.5, fract((ax == 0. ? h.z : h.x) * 11.))) * (h.y < -.12 ? .62 : 1.);
// one piece of furniture, one picture, one lamp
vec3 fo = vec3((h1(sd * 91.) - .5) * .3, -.21, (h1(sd * 57.) - .5) * .25), fs = vec3(.17, .12, .11); vec3 ta = (fo - fs - p) / d, tb = (fo + fs - p) / d; vec3 mn = min(ta, tb), mx = max(ta, tb); float n = max(max(mn.x, mn.y), mn.z), f = min(min(mx.x, mx.y), mx.z); if (n < f && n > 0. && n < t) { t = n; h = p + d * n; c = mix(vec3(.52, .13, .10), vec3(.12, .30, .34), step(.5, h1(sd * 13.))) * (h.y > -.1 ? 1.25 : .7); }
if (ax == 2. && t == t3.z) { vec2 q = abs(vec2(h.x - .12 + .24 * h1(sd * 7.), h.y - .06)) - vec2(.075, .055); if (max(q.x, q.y) < 0.) c = mix(vec3(.2, .4, .5), vec3(.8, .5, .3), h.y * 4.); }
vec3 L = vec3((h1(sd * 31.) - .5) * .3, .2, 0.); float dl = length(h - L); vec3 lc = mix(vec3(1., .60, .24), vec3(1., .74, .42), h1(sd * 5.)); vec3 lp = p + d * max(0., dot(L - p, d) / dot(d, d)); float bulb = smoothstep(.055, .03, length(lp - L)); gl = 1.;
return (c * lc * (.35 + .16 / (dl * dl + .09)) + bulb * lc * 5.) * lit; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float own = step(1.5, vSt.y), dm = vSt.y - 2. * own; if (own > .5 && uFoc.z > .01) { float fr_ = length((gl_FragCoord.xy / uRes - uFoc.xy) * vec2(uFoc.w, 1.)); if (fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) < uFoc.z * .62 * smoothstep(.155, .05, fr_)) discard; }
float hz = vWp.x + vWp.z, layer = vPbr.z, st = n2(vec2(hz * 5., vWp.y * .8)) * .6 + n2(vec2(hz * 19., vWp.y * 3.)) * .4, gr = n2(vOb.xy * 13. + vOb.z * 9. + vSt.z * 40.); diffuseColor.rgb *= .72 + .36 * st + .14 * gr;
float dirt = smoothstep(.55, .8, n2(vec2(hz * 1.7 + 3., vWp.y * .6)) * .75 + st * .25); if (layer < 7.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20, .10, .06) * (.6 + st), dirt * (layer > 2.5 && layer < 6.5 ? .7 : .28));
float crk = dm > .02 ? smoothstep(.10, .0, abs(n2(vOb.xy * 9. + vOb.zx * 7. + vSt.z * 31.) - .5)) * smoothstep(.0, .5, dm) : 0.; diffuseColor.rgb *= 1. - .8 * crk - .35 * dm;
float wet = smoothstep(uLevel + .34, uLevel + .02, vWp.y + (n2(vec2(hz * 6., 3.)) - .5) * .12); diffuseColor.rgb *= 1. - .5 * wet;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + (gr - .5) * .22 + dirt * .2, .05, 1.); roughnessFactor = mix(roughnessFactor, .14, wet * .85);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y * (1. - dirt * .8);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float lit = vSt.x * (dm > .45 ? .55 + .45 * step(.35, h1(floor(uT * 11.) + vSt.z * 77.)) : 1.);
if (layer > 8.5) { float bz = .92 + .08 * sin(uT * 37. + vSt.z * 60.); totalEmissiveRadiance += vGl * lit * bz; diffuseColor.rgb = mix(vec3(.10), diffuseColor.rgb, lit); }
else if (layer > 7.5) { float g = 0.; vec3 d = normalize(vLv); vec3 in_ = inside(vOb * .985, d, vSt.z, max(lit, .0), g); float cur = smoothstep(.02, .0, abs(fract(vSt.z * 17.) - .5) * .0 + (.24 + .1 * h1(vSt.z * 3.) - abs(vOb.x)) * .2); vec3 cc = mix(vec3(.75, .16, .10), vec3(.85, .62, .3), h1(vSt.z * 23.)) * (.6 + .4 * sin(vOb.x * 120.)); in_ = mix(in_, cc * vec3(1., .55, .25) * lit * .9, cur * step(.35, h1(vSt.z * 9.)));
float fr = .04 + .96 * pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 5.); vec3 rs = mix(uSkyA, uSkyB, clamp(vWp.y * .08 + .3 + .3 * d.y, 0., 1.)); totalEmissiveRadiance += in_ * 1.5 * (1. - fr) + rs * fr * .8 + rs * .09; diffuseColor.rgb = vec3(.01); roughnessFactor = .08; metalnessFactor = 0.; }
else { vec3 so = vec3(vOb.x, vOb.y - .02, abs(vOb.z) - .5); totalEmissiveRadiance += vGl * lit + diffuseColor.rgb * vec3(1., .5, .2) * lit * exp(-dot(so, so) * 7.) * .85; }`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.7, 1.35, 1.), clamp(vSt.w - 1., 0., 1.) * .6);\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'inst1'; return m;
}
function mesh(t, geo, cap, shadow) { const base = typeof geo === 'function' ? geo() : geo, g = new THREE.BufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); if (base.index) g.setIndex(base.index); const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aSt', a); const m = new THREE.InstancedMesh(g, material(), cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.userData = { cap, base, tris: (g.index ? g.index.count : g.attributes.position.count) / 3 }; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true; m.name = t.key; m.visible = false; G.scene.add(m); return m; }
function push(t, s, p) {
  let m = t[s]; if (!m || m.count === m.userData.cap) { const o = m; m = t[s] = mesh(t, o ? o.userData.base : s === 'n' ? t.near : s === 'm' ? cheap(t) : t.far, o ? o.userData.cap * 2 : 16, s === 'm' && t.shadow); if (o) { m.instanceMatrix.array.set(o.instanceMatrix.array); m.geometry.attributes.aSt.array.set(o.geometry.attributes.aSt.array); m.count = o.count; o.removeFromParent(); o.geometry.dispose(); o.dispose(); } }
  const i = m.count++; m.instanceMatrix.array.set(p.m.elements, i * 16); const a = m.geometry.attributes.aSt.array, j = i * 4; a[j] = p.lit; a[j + 1] = Math.min(.99, p.dmg) + (p.own ? 2 : 0); a[j + 2] = p.seed; a[j + 3] = 1 + p.flash;
}
/** build every shape at boot, so nothing is made on first sight */
export function warm() { for (const t of types.values()) { t.n ||= mesh(t, t.near, 16, false); t.m ||= mesh(t, cheap(t), 16, t.shadow); if (t.far) t.f ||= mesh(t, t.far, 16, false); } }
export function stats() { const o = { calls: 0, tris: 0, types: {} }; for (const t of types.values()) for (const m of [t.n, t.m, t.f]) if (m?.count) { o.calls++; o.tris += m.count * m.userData.tris; o.types[t.key + (m === t.n ? '' : m === t.m ? '-' : '~')] = [m.count, m.userData.tris | 0]; } return o; }
/** fills the instance lists. mirror: for the reflection and the shadows, which are drawn in the same pass: nothing finer than the middle level. */
export function draw(mirror = false) {
  const c = G.camera; if (!c) return; const cx = c.position.x, cz = c.position.z; c.getWorldDirection(fwd); const L = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / L, fz = fwd.z / L, half = Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect), cone = Math.cos(Math.min(1.5, half + .14)), steep = Math.abs(fwd.y) > .75;
  for (const t of types.values()) {
    if (t.n) t.n.count = 0; if (t.m) t.m.count = 0; if (t.f) t.f.count = 0; const r = Math.min(t.range * tune.range, mirror ? 58 : 1e9), hi = mirror ? 0 : tune.hi * t.own, mid = t.far ? tune.mid * (mirror ? .55 : 1) : 1e9;
    for (const p of t.items) { if (!p.on) continue; const e = p.m.elements, dx = e[12] - cx, dz = e[14] - cz, d = Math.hypot(dx, dz); if (d > r || (d > 9 && !steep && dx * fx + dz * fz < d * cone)) continue; push(t, d < hi || (!mirror && d < 15 && (p.hero || (p.own && tune.rooms))) ? 'n' : d < mid ? 'm' : 'f', p); }
    for (const m of [t.n, t.m, t.f]) if (m) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aSt.needsUpdate = true; } }
  }
}
