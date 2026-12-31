// sea.js (tull): draws the water that seashape.js describes. One grid that follows the camera, fine near you and coarse far off.
// Shallow water is clear, deep water is slate; foam sits on the shore line, on the lip and face of the wave, behind it, and round every hull.
// Also: how wet the ground stays after the ebb, being under water, splashes, and house rocking (rock(plot) -> Matrix4 with sway).
import * as THREE from 'three';
import { G, W, on, emit, clamp } from './state.js';
import { groundAt } from './world-ground.js';
import { sea, uniforms as U, GLSL, waterAt, slopeAt, behind } from './seashape.js';
import { cur, air } from './sky.js';
import { SUN } from './world-ground.js';
import * as fx from './fx.js';

const MAXH = 10, orgs = Array.from({ length: 10 }, () => new THREE.Vector3(0, 0, -99)), CM = 16, mask = new Uint8Array(CM * CM * 10), maskT = new THREE.DataTexture(mask, CM, CM * 10, THREE.RedFormat), hulls = Array.from({ length: MAXH }, () => new THREE.Vector4(0, 0, 0, 0)); let innSlot = -1, mesh = null, strip = null, hull = null, hMap = null, veil = null, t = 0, wet = -9, houses = null;
export const film = { y: -9, k: 0 };                       // the tide mark: ground below y is still wet, k says how much
maskT.magFilter = maskT.minFilter = THREE.NearestFilter; maskT.needsUpdate = true; U.sA.value = new THREE.Vector4(); U.sB.value = new THREE.Vector4(); const uw = { hor: { value: cur.hor }, zen: { value: cur.zen }, sc: { value: cur.sun }, uS: { value: SUN }, hm: { value: null }, hull: { value: hulls }, org: { value: orgs }, cells: { value: maskT }, fogC: { value: cur.fog }, fogD: { value: 400 }, inPost: { value: 0 }, power: { value: 1 } };

function heights() { const n = 256, d = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = groundAt((i / (n - 1) - .5) * 424, (j / (n - 1) - .5) * 424); const x = new THREE.DataTexture(Uint16Array.from(d, THREE.DataUtils.toHalfFloat), n, n, THREE.RedFormat, THREE.HalfFloatType); x.magFilter = x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; }
function grid(n) { // u in -1..1 -> metres: 0.9 m cells near, 40 m far
  const m = u => u * 58 + Math.sign(u) * Math.pow(Math.abs(u), 4.2) * 640, p = new Float32Array((n + 1) * (n + 1) * 3), ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = (j * (n + 1) + i) * 3; p[k] = m(i / n * 2 - 1); p[k + 2] = m(j / n * 2 - 1); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); return g;
}
const N2 = 'float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }';
function material(strip = false) {
  return new THREE.ShaderMaterial({ transparent: true, defines: strip ? { STRIP: 1 } : {}, side: THREE.DoubleSide, uniforms: { ...U, ...uw },
    vertexShader: `${GLSL} varying vec3 w; varying float lip; varying float far; void main(){
#ifdef STRIP
      vec2 al = vec2(sB.y, -sB.x); float s0 = floor(dot(cameraPosition.xz, al) / 3.) * 3. + position.x; float wob = 5. * sin(s0 * .035 + .6) + 2.2 * sin(s0 * .11 + sB.z * .5); vec3 p; p.xz = al * s0 + sB.xy * (sA.z + wob - position.z);
#else
      vec3 p = (modelMatrix * vec4(position, 1.)).xyz;
#endif
      float d = seaBehind(p.xz); p.y = seaAt(p.xz); lip = d; far = sA.w > .05 ? smoothstep(50., 230., -seaBehind(cameraPosition.xz)) : 0.;
      // far off it is drawn taller than it is: a wave seen across a kilometre of flat sand has to look like the end of the world
      p.y += far * 1.9 * (sA.y - sA.x + sA.w) * smoothstep(-1., 6., d) * exp(-max(0., d - 8.) / 26.); float g = (d - 5.2) / 2.6; p.xz += sB.xy * exp(-g * g) * sA.w * (.55 + far * .6); w = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `${GLSL} ${N2} varying vec3 w; varying float lip; varying float far; uniform vec3 hor, zen, sc, uS, fogC; uniform sampler2D hm; uniform vec4 hull[${MAXH}]; uniform vec3 org[${MAXH}]; uniform sampler2D cells; uniform float fogD, inPost, power;
vec3 skyc(vec3 r){ float y = max(r.y, 0.); vec3 c = mix(hor, zen, 1. - exp(-y * 2.6)); return c * (1. + .5 * pow(max(0., dot(r, normalize(uS * vec3(1., .5, 1.)))), 5.) * sc); }
void main(){
#ifndef STRIP
  if (sA.w > .05 && lip > -5.5 && lip < 57.) discard;   // the strip draws this part, finely, however far away it is
#endif
  for (int i = 0; i < ${MAXH}; i++) { vec2 o = abs(w.xz - hull[i].xy) - vec2(hull[i].z, hull[i].w); if (max(o.x, o.y) > -.02 || w.y > org[i].z + 1.3 || w.y < org[i].z - .42) continue; vec2 c = floor((w.xz - org[i].xy) / 3. + .5) + 8.; if (texture2D(cells, (vec2(c.x, c.y + float(i) * 16.) + .5) / vec2(16., 160.)).r > .5) discard; }   // no sea on anybody's floor, whatever shape the deck is
  float t = sB.z, up = clamp((sA.y - sA.x) / 5., 0., 1.); vec3 V = cameraPosition - w; float dist = length(V); V /= dist; float near = 1. - smoothstep(30., 160., dist);
  vec2 e = vec2(.7, 0.), q = w.xz; float h0 = seaAt(q); vec2 sl = vec2(seaAt(q + e.xy) - h0, seaAt(q + e.yx) - h0) / .7;
  // chop: three sheets of noise sliding over each other, steeper where the sea is up
  vec2 f1 = q * .55 + vec2(t * .35, -t * .5), f2 = q * 1.45 - vec2(t * .7, t * .35), f3 = q * 4.1 + vec2(-t * .9, t * 1.3); vec2 b = vec2(.35, 0.);
  vec2 r1 = vec2(nn(f1 + b.xy) - nn(f1), nn(f1 + b.yx) - nn(f1)), r2 = vec2(nn(f2 + b.xy) - nn(f2), nn(f2 + b.yx) - nn(f2)), r3 = vec2(nn(f3 + b.xy) - nn(f3), nn(f3 + b.yx) - nn(f3));
  float wall = exp(-pow((lip - 2.6) / 3.4, 2.)) * step(.05, sA.w); vec3 N = normalize(vec3(-sl.x, 1., -sl.y) + vec3(r1.x, 0., r1.y) * (.5 + .7 * up) + (vec3(r2.x, 0., r2.y) * .7 + vec3(r3.x, 0., r3.y) * .5) * (.4 + .6 * near)); if (!gl_FrontFacing) N = -N;
  float ground = texture2D(hm, (q / 424. + .5) * vec2(255. / 256.) + .5 / 256.).r, deep = max(0., w.y - ground) + step(180., max(abs(q.x), abs(q.y) - 20.)) * 6.; float edge = smoothstep(0., .22, deep);
  float F = .025 + .975 * pow(1. - max(dot(V, N), 0.), 5.); vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 refl = skyc(R); float sp = pow(max(dot(R, uS), 0.), mix(90., 420., near));
  vec3 body = mix(vec3(.105, .135, .125), vec3(.018, .040, .048), 1. - exp(-deep * .55)); float through = pow(max(0., dot(-V, uS) * .5 + .5), 2.) * (wall * 1.4 + .15 * max(0., h0 - sA.y)); body = body * (hor * 1.5 + .35) + vec3(.035, .15, .13) * through * sc * power * .42;
  vec3 c = mix(body, refl, F * (1. - wall * .5)) + sc * sp * power * .5;
  // foam: bubbles that open into lace as they age
  float n1 = nn(q * mix(.9, .17, far) + vec2(t * .22, -t * .3)), n2 = mix(.5, nn(q * 2.7 - vec2(t * .4, 0.)), .15 + .85 * near), n3 = mix(.5, nn(q * 7.5 + t * .3), near * near), lace = 1. - abs(n1 * 2. - 1.); lace = mix(lace, n2, .35) + (n3 - .5) * .3;
  float shore = smoothstep(.75, .02, deep + (n1 - .5) * .5) * (.45 + .55 * sin(deep * 9. - t * 1.7 + n1 * 5.) * .5 + .3);
  float crest = smoothstep(mix(2.6, 3.55, far), mix(4.9, 4.25, far), lip + (n1 - .5) * mix(1.6, 1.1, far) + far * .9 * pow(nn(vec2(dot(q, vec2(sB.y, -sB.x)) * .33, t * .6)), 5.)) * smoothstep(10.5, 5.6, lip) * step(.05, sA.w), run = smoothstep(4., 9., lip) * exp(-max(0., lip - 7.) / 26.) * up, face = wall * .9 * (1. - .72 * far) * smoothstep(.60, .86, nn(vec2(dot(q, vec2(sB.y, -sB.x)) * mix(1.3, .13, far), w.y * mix(.55, .05, far) - t * 3.2)) + (w.y - sA.x) * .02), toe = smoothstep(-3.8, -1.2, lip) * smoothstep(1.4, -.6, lip + (n2 - .5) * 2.) * step(.05, sA.w);
  float caps = (1. - far) * smoothstep(.62, .80, nn(q * .06 + t * .05) * .55 + n1 * .45 + (h0 - sA.y) * .25) * up * .7, hf = 0.; for (int i = 0; i < ${MAXH}; i++) { vec4 H = hull[i]; if (H.z <= 0.) continue; vec2 o = abs(q - H.xy) - vec2(H.z, H.w); float dd = length(max(o, 0.)) + min(max(o.x, o.y), 0.); hf = max(hf, smoothstep(2.6, .0, dd + (n1 - .5) * 1.6) * .95); }
  float fo = max(max(shore, crest * 1.25), max(max(run, toe * 1.2), max(face * 1.05, max(caps, hf)))); float foam = smoothstep(1. - fo, 1.25 - fo * .75, lace * .75 + .25 * n3 + fo * .12) * min(1., fo * 1.6); vec3 fcol = (1. + .35 * far) * (hor * 1.25 + zen * .3 + sc * power * .10 * (.35 + .65 * max(0., dot(N, uS)))) * (.72 + .4 * n2); c = mix(c, fcol, clamp(foam, 0., 1.));
  if (!gl_FrontFacing) { c = mix(vec3(.03, .075, .085), skyc(vec3(0., 1., 0.)) * .55, pow(max(0., dot(-V, vec3(0., 1., 0.))), 3.)) + foam * .05; }
  float a = clamp(mix(.18, .97, 1. - exp(-deep * 1.15)) + F * .6 + foam, 0., 1.) * edge; if (a < .01) discard;
  if (inPost < .5) { float fa = (1. - exp(-max(0., dist - 14.) / fogD)) * (1. - .55 * smoothstep(-1., 3., lip) * exp(-max(0., lip - 8.) / 30.) * step(.05, sA.w)); c = mix(c, fogC, fa); }
  gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
function stripGeo() { // x = metres along the front from the camera, z = metres behind the lip line
  const D = [-6, -4.5, -3, -2, -1, 0, .8, 1.6, 2.4, 3.2, 4, 4.7, 5.4, 6.1, 6.9, 7.8, 9, 10.5, 12.5, 15, 19, 25, 33, 44, 58], n = G.touch ? 110 : 190, p = [], ix = [], m = u => u * 70 + Math.sign(u) * Math.pow(Math.abs(u), 3) * 620; for (const d of D) for (let i = 0; i <= n; i++) p.push(m(i / n * 2 - 1), 0, d);
  for (let j = 0; j < D.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
}
// ---------- spindrift: sheets of spray torn off the lip along its whole length, born and flown in the vertex shader
let drift = null;
function spindrift(n) {
  const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...uw }, vertexShader: `${GLSL} attribute vec4 a; varying vec2 u; varying float al, sd; void main(){ vec2 along = vec2(sB.y, -sB.x); float life = fract(a.y + sB.z * (.45 + .3 * a.w)), s = dot(cameraPosition.xz, along); s = s + (fract(a.x + floor(sB.z * .0) ) - .5) * (230. + 420. * smoothstep(50., 230., -seaBehind(cameraPosition.xz))); vec2 q0 = along * s; float d0 = seaBehind(q0); vec2 q = q0 + sB.xy * (d0 - 5.4 + a.z * 2.); float y = seaAt(q); float far = smoothstep(50., 230., -seaBehind(cameraPosition.xz)); y += far * 1.7 * (sA.y - sA.x + sA.w); bool toe = a.w > .72;
      q += sB.xy * (life * (toe ? 7. : 5.) + 1.4) - (toe ? 0. : 1.) * sB.xy * life * life * 9.; y = toe ? sA.x + 1.2 + life * 2.4 : y + life * 3.6 - life * life * 2.2; float k = (toe ? 5. + 5. * life : 2.2 + 4.6 * life) * (1. + 2.2 * far); vec4 m = viewMatrix * vec4(q.x, y, q.y, 1.); m.xy += position.xy * vec2(k * 1.5, k); u = position.xy * 2.; sd = a.x * 40.; al = step(.05, sA.w) * smoothstep(0., .12, life) * (1. - life) * (toe ? .5 : .62) * smoothstep(620., 300., -m.z) * smoothstep(1., 6., -m.z); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `${N2} varying vec2 u; varying float al, sd; uniform vec3 hor, zen, sc; uniform float power; void main(){ float r = length(u), n = nn(u * 1.9 + sd) * .6 + nn(u * 4.7 + sd * 2.) * .4, a = smoothstep(1., .2, r + (n - .5) * 1.1) * al; if (a < .01) discard; gl_FragColor = vec4((hor * 1.35 + zen * .25 + sc * power * .06) * (.8 + .35 * n), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  drift = new THREE.Mesh(g, m); drift.frustumCulled = false; drift.renderOrder = 6; drift.name = 'spindrift'; G.scene.add(drift);
}
// ---------- drops: a splash is a crown, a mist and a ring of foam
const drops = new THREE.Color('#c4ced0');
export function splash(x, z, k = 1) {
  const y = waterAt(x, z); k = clamp(k, .2, 3); for (let i = 0; i < 2; i++) fx.burst(x, y + .15, z, { n: Math.round(8 + 10 * k), color: '#c4ced0', speed: 2.5 + 2.6 * k, life: .7 + .3 * k, size: .09 * k, up: 1, dust: true });
  if (!crowns.length) return; const c = crowns[ci = (ci + 1) % crowns.length]; c.t = 0; c.k = k; c.m.visible = true; c.m.position.set(x, y - .1, z); c.m.rotation.y = Math.random() * 6; c.m.material.uniforms.sd.value = Math.random() * 40;
}
// the crown: a torn cup of water that jumps, opens and falls back, and the ring it leaves
const crowns = []; let ci = 0;
function makeCrowns() { const g = new THREE.CylinderGeometry(1, .55, 1, 26, 4, true); g.translate(0, .5, 0); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...uw, k: { value: 0 }, sd: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `${N2} varying vec2 u; uniform float k, sd, power; uniform vec3 hor, zen, sc; void main(){ float a = u.x * 26., n = nn(vec2(a * .8 + sd, u.y * 2.2 - k * 3.)) * .6 + nn(vec2(a * 2.3 + sd, u.y * 6. - k * 7.)) * .4; float top = .35 + .65 * nn(vec2(a * .9 + sd * 3., 1.)); float al = smoothstep(0., .34, u.y + (n - .5) * .3) * smoothstep(top, top - .3, u.y) * smoothstep(.28 + k * .5, .6 + k * .4, n + (1. - u.y) * .35); if (al < .02) discard; gl_FragColor = vec4((hor * 1.4 + zen * .3 + sc * power * .09) * (.75 + .5 * n), al * .85 * (1. - k * k));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.visible = false; m.renderOrder = 7; m.frustumCulled = false; G.scene.add(m); crowns.push({ m, t: 9, k: 1 }); } }
function stepCrowns(dt) { for (const c of crowns) if (c.m.visible) { c.t += dt / (.55 + .22 * c.k); if (c.t >= 1) { c.m.visible = false; continue; } const e = 1 - (1 - c.t) ** 2.2, r = (.35 + e * 1.25) * c.k; c.m.scale.set(r, Math.max(.02, Math.sin(Math.PI * Math.min(1, c.t * 1.05)) * 1.9 * c.k), r); c.m.material.uniforms.k.value = c.t; } }
// ---------- rocking: drawn only. A house leans with the surface under it, with its own slow weight, and settles flat on the ground
const sway = new Map(), M = new THREE.Matrix4(), E = new THREE.Euler();
/** Matrix of a house: its offset plus how it is lying in the water right now. Pieces, people's feet and lamps on board use it. */
export function rock(h) { let s = sway.get(h.plot); if (!s) sway.set(h.plot, s = { p: 0, r: 0, vp: 0, vr: 0, live: true, m: new THREE.Matrix4().setPosition(h.x, h.y, h.z) }); return s; }
function stepRock(dt) {
  let i = 0; for (const h of Object.values(W.houses || {})) {
    const s = rock(h), afloat = h.state === 'afloat', q = afloat ? slopeAt(h.x, h.z, 4) : { pitch: 0, roll: 0 }, lean = afloat ? clamp((h.vz || 0) * .012, -.05, .05) : 0, lr = afloat ? clamp(-(h.vx || 0) * .012, -.05, .05) : 0, st = afloat ? 9 : 60, da = afloat ? 2.2 : 14;
    s.vp += ((-q.pitch * .9 + lean + (h.tiltP || 0) - s.p) * st - s.vp * da) * dt; s.vr += ((q.roll * .9 + lr + (h.tiltR || 0) - s.r) * st - s.vr * da) * dt; s.p = clamp(s.p + s.vp * dt, -.22, .22); s.r = clamp(s.r + s.vr * dt, -.22, .22);
    const go = afloat || Math.abs(s.p) + Math.abs(s.r) > .0008 || s.x !== h.x || s.y !== h.y || s.z !== h.z; s.live = go || s.was; s.was = go; s.x = h.x; s.y = h.y; s.z = h.z;
    s.m.makeRotationFromEuler(E.set(s.p, 0, s.r)).setPosition(h.x, h.y, h.z); if (i < MAXH) { const b = h._b; if (afloat && b) hulls[i].set(h.x + (b.x0 + b.x1) / 2, h.z + (b.z0 + b.z1) / 2, (b.x1 - b.x0) / 2, (b.z1 - b.z0) / 2); else hulls[i].z = 0; orgs[i].set(h.x, h.z, afloat && b ? h.y + .25 : -99); if (h._list !== s.cells || s.slot !== i) { s.cells = h._list; s.slot = i; mask.fill(0, i * 256, i * 256 + 256); for (const [cx, cz] of h._list || []) { const u = Math.round(cx / 3) + 8, v = Math.round(cz / 3) + 8; if (u >= 0 && v >= 0 && u < 16 && v < 16) mask[i * 256 + v * 16 + u] = 255; } maskT.needsUpdate = true; } i++; }
  } const g = G.scene.getObjectByName('grand'); if (g && i < MAXH) { const o = g.userData.at || g.userData.o; if (sea.high > o.y - 2) { hulls[i].set(o.x, o.z - 2, 20.3, 23.3); orgs[i].set(o.x, o.z - 2, o.y + .3); if (innSlot !== i) { innSlot = i; mask.fill(255, i * 256, i * 256 + 256); maskT.needsUpdate = true; } i++; } else innSlot = -1; }   // the hotel: foam round it, a dry lobby
  for (; i < MAXH; i++) { hulls[i].z = 0; orgs[i].z = -99; }
}
/** a shove on the drawn hull: line going tight, a bump, somebody heavy landing. px,pz = where on the house, metres from its middle */
export function shove(plot, px, pz, k = 1) { const s = sway.get(plot); if (s) { s.vp += pz * .05 * k; s.vr -= px * .05 * k; } }

/** height of a drawn deck at a world point: what a body standing there should be lifted by, so feet stay on the rocking boards */
export function lift(plot, x, z) { const s = sway.get(+plot) || sway.get(plot); return s && s.live ? -Math.sin(s.p) * (z - s.z) + Math.sin(s.r) * (x - s.x) : 0; }
export function init() {
  if (mesh) return; G.waterAt = waterAt; hMap = uw.hm.value = heights(); mesh = new THREE.Mesh(grid(G.touch ? 96 : 150), material()); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'sea'; G.scene.add(mesh); spindrift(G.touch ? 140 : 320); strip = new THREE.Mesh(stripGeo(), material(true)); strip.frustumCulled = false; strip.renderOrder = 5; strip.name = 'front'; G.scene.add(strip); makeCrowns();
  import('./hull.js').then(m => { if (!window.__off?.mods?.hull?.update) { m.init(); hull = m; } }).catch(e => console.error('hull.js', e)); const old = G.scene.getObjectByName('brine'); if (old) old.visible = false;
  veil = document.createElement('div'); veil.setAttribute('aria-hidden', 'true'); veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 35%,rgba(32,74,78,.35),rgba(4,16,20,.86) 78%);transition:opacity .12s'; document.getElementById('view')?.after(veil);
  on('bump', d => { for (const h of [d.a, d.b]) if (h?.plot !== undefined) shove(h.plot, d.x - h.x, d.z - h.z, clamp(d.speed || 1, .3, 4)); splash(d.x, d.z, clamp((d.speed || 1) * .6, .5, 2.5)); }); on('hotelLoose', () => { let n = 0; const go = () => { const g = G.scene.getObjectByName('grand'), o = g && (g.userData.at || g.userData.o); if (!o) return; for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, x = o.x + Math.sin(a) * 23, z = o.z + Math.cos(a) * 26; splash(x, z, 2 + Math.random()); fx.burst(x, o.y + 2 + Math.random() * 9, z, { n: 14, color: i % 2 ? '#b0a999' : '#8a8478', speed: 4, life: 1.8, size: .34, dust: true }); } const p = G.player; if (p) fx.shake(clamp(.55 * (1 - Math.hypot(p.x - o.x, p.z - o.z) / 170), 0, .5)); if (++n < 16) setTimeout(go, 420); }; go(); }); on('waveHit', d => { const h = d.plot != null && W.houses?.[d.plot], a = d.actor; if (h && h._b) { const b = h._b; for (let i = 0; i < 4; i++) splash(h.x + b.x0 + (b.x1 - b.x0) * (i + .5) / 4 - sea.dx * 2, h.z + (sea.dz < 0 ? b.z1 : b.z0) - sea.dz * .8, 2.4 + Math.random()); const q = rock(h); q.vp += .9 * (sea.dz < 0 ? 1 : -1); } else if (a) splash(a.x, a.z, 2.2); }); on('splash', d => splash(d.x, d.z, d.k)); on('swim', ({ actor: a }) => a && splash(a.x, a.z, 1.3)); on('drowned', ({ actor: a }) => a && splash(a.x, a.z, .8)); on('lineTaut', ({ line }) => { const p = line?.to?.plot, h = W.houses?.[p]; if (h && line.b) shove(p, line.b.x - h.x, line.b.z - h.z, .8); });
  update(0);
}
export function update(dt) {
  if (!mesh) return; t += dt; if (window.__sea) demo(dt); U.sA.value.set(sea.low, sea.high, sea.front, sea.wall); U.sB.value.set(sea.dx, sea.dz, sea.t, 0); const c = G.camera.position, P = G.player || c; mesh.position.set(Math.round(c.x / 1.6) * 1.6, 0, Math.round(c.z / 1.6) * 1.6);
  strip.visible = drift.visible = sea.wall > .05; hull?.update(dt); stepCrowns(dt); uw.fogD.value = air.dist || 400; uw.power.value = air.power || 1; uw.inPost.value = G.scene.fog ? 0 : 1; stepRock(dt);
  const lvl = waterAt(P.x, P.z); if (lvl > wet) wet = lvl; else wet = Math.max(-2, wet - dt * .06); film.y = wet; film.k = clamp((wet - lvl) * .5, 0, 1); U.film.value = [wet, Math.max(.35, film.k)];
  const under = waterAt(c.x, c.z) - c.y; G.under = under > .05; veil.style.opacity = under > .05 ? 1 : 0;
  // spray torn off the lip near you, and the roar of dust it pushes ahead
  if (sea.wall > .3 && dt > 0) for (let i = 0; i < 3; i++) { const x0 = P.x + (Math.random() - .5) * 90, d0 = behind(x0, P.z) - 5, x = x0 + sea.dx * d0, z = P.z + sea.dz * d0; if (Math.abs(z - P.z) < 80) fx.burst(x, waterAt(x, z) + .4, z, { n: 5, color: '#cbd4d6', speed: 7, life: 1.1, size: .3, dirX: sea.dx, dirZ: sea.dz, dust: true }); }
}
function demo(dt) { const o = window.__sea; sea.t += dt; if (o.run) { sea.front = (sea.front ?? -200) + dt * (o.speed || 24); } }
