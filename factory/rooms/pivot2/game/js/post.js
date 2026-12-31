// post.js: the mirror, the post chain and the image light. From look A (Quiroga). Owner: abara.
//   choose('low'|'medium'|'high'|'ultra')   low draws the scene straight, no mirror pass. Everything else is one extra scene pass, bloom, shafts, and AO from high up.
import * as THREE from 'three';
import { EffectComposer } from '../addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../addons/postprocessing/RenderPass.js';
import { ShaderPass } from '../addons/postprocessing/ShaderPass.js';
import { GTAOPass } from '../addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from '../addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../addons/postprocessing/OutputPass.js';
import { G, emit } from './state.js';
import { SUN, SEA as MIRROR, trip } from './light.js';

export const U = { tM: { value: null }, uMV: { value: new THREE.Matrix4() }, uMir: { value: 0 }, uTime: { value: 0 }, uR: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) } };
const vcam = new THREE.PerspectiveCamera(), T = new THREE.Vector3(), V2 = new THREE.Vector2(), E = new THREE.Vector3(), plane = new THREE.Plane(), P4 = new THREE.Vector4(), q = new THREE.Vector4(), sunV = new THREE.Vector3();
let comp = null, rt = null, gtao, bloom, look, w = 0, h = 0;
export const PRESET = { ultra: { dpr: 1.5, mirror: .8, ao: true, shadow: 2048, tris: 1200000, range: 2, lod: 3, cast: 60, bodies: 14 }, high: { dpr: 1.25, mirror: .66, ao: true, shadow: 2048, tris: 800000, range: 1.6, lod: 2.2, cast: 45, bodies: 10 }, medium: { dpr: 1, mirror: .5, ao: false, shadow: 2048, tris: 420000, range: 1.3, lod: 1.4, cast: 30, bodies: 8 }, low: { dpr: 1.4, low: true, mirror: 0, ao: false, shadow: 1024, tris: 220000, range: 1, lod: 1, cast: 24, bodies: 6 } };
export let current = 'low'; let raw = null, busy = false;
const saved = () => { try { return localStorage.getItem('lastcall.gfx'); } catch { return null; } };
export let choice = new URLSearchParams(globalThis.location?.search || '').get('gfx') || saved() || 'auto';
export function setPreset(name) { if (!PRESET[name]) return; const q = PRESET[name]; current = name; G.gfx = name; tune.mirror = q.mirror; tune.ao = q.ao; U.uMir.value = 0; emit('gfx', { preset: name }); size(); }
export function choose(name) { choice = PRESET[name] ? name : 'auto'; try { localStorage.setItem('lastcall.gfx', choice); } catch { /* private window */ } if (choice !== 'auto') setPreset(choice); return choice; }
globalThis.__gfx = choose;
/** wraps the renderer, so main.js keeps calling renderer.render */
export function init() { const R = G.renderer; if (raw || !R) return; raw = R.render.bind(R); R.info.autoReset = false; if (choice !== 'auto') setPreset(choice);
  R.render = (s, c) => { if (busy || s !== G.scene || PRESET[current].low || R.getRenderTarget()) { if (!busy && s === G.scene) { R.info.reset(); R.shadowMap.autoUpdate = true; U.uMir.value = 0; U.uTime.value = G.t; } raw(s, c); return; } busy = true; try { render(); } catch (e) { console.error('post.js, falling back to low:', e); setPreset('low'); } busy = false; }; }
export const tune = { mirror: .75, ao: true };

const drawAll = (R, s, c) => raw ? raw(s, c) : R.render(s, c);
const LOOK = { uniforms: { tDiffuse: { value: null }, uS: { value: new THREE.Vector3() }, uT: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform vec3 uS; uniform float uT; float r1(vec2 p){ return fract(52.98 * fract(dot(p, vec2(.0671, .00584)))); }
void main(){ vec3 c = texture2D(tDiffuse, v).rgb; vec2 d = (uS.xy - v) / 36.; vec3 s = vec3(0.); vec2 p = v + d * r1(gl_FragCoord.xy); float k = 1.;
for (int i = 0; i < 36; i++) { vec3 a = texture2D(tDiffuse, p).rgb; s += min(a, vec3(9.)) * smoothstep(1.2, 4.5, max(a.r, a.g)) * k; p += d; k *= .965; } c += s / 36. * uS.z * vec3(1., .72, .5);
float l = dot(c, vec3(.25, .65, .1)); c = mix(vec3(l), c, 1.10); c *= mix(vec3(.93, .99, 1.08), vec3(1.04, 1., .95), smoothstep(.02, .7, l)); vec2 g = v - .5; c *= 1. - dot(g, g) * .75; c *= 1. + (r1(gl_FragCoord.yx + uT * 61.) - .5) * .05; gl_FragColor = vec4(max(c, 0.), 1.); }` };

export function size() {
  if (!comp || !tune.mirror) return; const R = G.renderer; R.getDrawingBufferSize(V2); T.set(V2.x, V2.y, 0); w = T.x; h = T.y; comp.setPixelRatio(1); comp.setSize(w, h); rt.setSize(w * tune.mirror | 0, h * tune.mirror | 0);
}
export function setup() {
  const R = G.renderer, S = G.scene; R.info.autoReset = false; R.shadowMap.autoUpdate = false;
  rt = new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); U.tM.value = rt.texture;
  comp = new EffectComposer(R, new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(S, G.camera));
  gtao = new GTAOPass(S, G.camera, 64, 64); gtao.updateGtaoMaterial({ radius: .7, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 12 }); gtao.blendIntensity = .85;
  const ss = gtao.setSize.bind(gtao); gtao.setSize = (a, b) => ss(a >> 1, b >> 1);                        // half resolution is plenty for contact shade
  gtao.overrideVisibility = function () { this.scene.traverse(o => { this._visibilityCache.set(o, o.visible); const m = o.material; if (o.isPoints || o.isLine || (m && (m.transparent || m.depthWrite === false))) o.visible = false; }); };
  comp.addPass(gtao); comp.addPass(bloom = new UnrealBloomPass(new THREE.Vector2(64, 64), .30, .55, 1.5)); comp.addPass(look = new ShaderPass(LOOK)); comp.addPass(new OutputPass()); size();
}
function mirror() { // the same oblique-near-plane mirror three's Reflector uses, with the level fixed at MIRROR
  const R = G.renderer, S = G.scene, c = G.camera; c.updateMatrixWorld(); E.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(T); vcam.position.set(E.x, 2 * MIRROR - E.y, E.z);
  vcam.up.set(0, 1, 0).applyQuaternion(c.quaternion); vcam.up.y *= -1; vcam.up.negate(); vcam.up.set(-vcam.up.x, -vcam.up.y, -vcam.up.z); T.y *= -1; vcam.lookAt(T.add(vcam.position)); vcam.near = c.near; vcam.far = c.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(c.projectionMatrix);
  U.uMV.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  plane.setFromNormalAndCoplanarPoint(T.set(0, 1, 0), E.set(0, MIRROR - .015, 0)).applyMatrix4(vcam.matrixWorldInverse); P4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const e = vcam.projectionMatrix.elements; q.set((Math.sign(P4.x) + e[8]) / e[0], (Math.sign(P4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); P4.multiplyScalar(2 / P4.dot(q)); e[2] = P4.x; e[6] = P4.y; e[10] = P4.z + 1; e[14] = P4.w;
  U.uMir.value = 0; R.setRenderTarget(rt); R.clear(); drawAll(R, S, vcam); R.setRenderTarget(null); U.uMir.value = 1;
}
function render() {
  if (!comp) setup(); const R = G.renderer, c = G.camera; R.getDrawingBufferSize(V2); if (V2.x !== w || V2.y !== h) size(); R.info.reset(); U.uTime.value = G.t; let i = 0;
  for (const a of [G.player, ...G.enemies]) { if (!a || a.hidden || i > 5) continue; const d = Math.hypot(a.x - c.position.x, a.z - c.position.z); if (d > 40) continue; U.uR.value[i++].set(a.x, a.z, G.t, a.pose === 'idle' ? .35 : 1); } while (i < 6) U.uR.value[i++].w = 0;
  R.shadowMap.needsUpdate = true; mirror();
  sunV.copy(SUN).multiplyScalar(800).add(c.position); c.getWorldDirection(T); const front = T.dot(SUN); sunV.project(c); look.uniforms.uS.value.set(sunV.x * .5 + .5, sunV.y * .5 + .5, front > .2 ? .11 * (1 - trip().night) * Math.min(1, (front - .2) * 3) : 0); look.uniforms.uT.value = G.t % 9; gtao.enabled = tune.ao; comp.render();
}
/** image light: the sky and, from underneath, the same sky off the water */
export function bakeEnv(skyMesh) { const p = new THREE.PMREMGenerator(G.renderer), s = new THREE.Scene(), m = skyMesh.clone(); m.material = skyMesh.material; s.add(m); const u = m.material.uniforms; u.disc.value = 0; G.scene.environment = p.fromScene(s, 0, .1, 2000).texture; u.disc.value = 1; p.dispose(); }

/** merge normals across edges flatter than the crease, so an eight sided leg reads as round */
export function crease(p, n, deg = 50) {
  const N = p.length / 3; if (N > 60000) return n; const map = new Map(), c = Math.cos(deg * Math.PI / 180), o = new Float32Array(n.length);
  for (let i = 0; i < N; i++) { const k = (p[i * 3] * 2e3 | 0) + '_' + (p[i * 3 + 1] * 2e3 | 0) + '_' + (p[i * 3 + 2] * 2e3 | 0), l = map.get(k); if (l) l.push(i); else map.set(k, [i]); }
  for (const l of map.values()) for (const i of l) { let x = 0, y = 0, z = 0; const a = n[i * 3], b = n[i * 3 + 1], d = n[i * 3 + 2]; for (const j of l) { const e = n[j * 3], f = n[j * 3 + 1], g = n[j * 3 + 2]; if (a * e + b * f + d * g > c) { x += e; y += f; z += g; } } const L = Math.hypot(x, y, z) || 1; o[i * 3] = x / L; o[i * 3 + 1] = y / L; o[i * 3 + 2] = z / L; } return o;
}
/** bump from any height in metres, screen derivatives, faded with distance */
export const BUMP = `vec3 bumpN(vec3 N, vec3 vp, float H, float k){ vec3 a = dFdx(vp), b = dFdy(vp), r1 = cross(b, N), r2 = cross(N, a); float d = dot(a, r1); vec3 g = sign(d) * (dFdx(H) * r1 + dFdy(H) * r2); return normalize(abs(d) * N - g * k); }`;
