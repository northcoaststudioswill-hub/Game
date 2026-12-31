// cull.js (tull): the budget keeper. Under 200,000 triangles and 150 draw calls, whatever anybody adds.
// It reads what the last frame really cost and turns Hollis's batch distances (batch.tune) until the frame fits.
// Any other InstancedMesh is compacted to what is near and in view. Far bodies stop drawing; only near ones cast shadows.
import * as THREE from 'three';
import { G, emit } from './state.js';
import * as batch from './batch.js';
import * as post from './post.js';

const NEAR = 20, Q = () => post.PRESET[post.current];
const inst = [], bodies = [], known = new WeakSet(), fr = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), P = new THREE.Vector3();
let k = 1, next = 0, scan = 0, lastCalls = 0, lastTris = 0, peakT = 0, peakC = 0;

function adopt(o) {
  known.add(o); const u = o.userData;
  if (o.isInstancedMesh) {
    if (u.batch || u.free) return;
    u.src = o.instanceMatrix.array.slice(0, o.count * 16); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inst.push(o);
  } else if (o.isSkinnedMesh) { o.frustumCulled = false; u.cast = o.castShadow; bodies.push(o); }
}
const gone = o => { let q = o; while (q.parent) q = q.parent; return q !== G.scene; };
const sweep = L => { for (let i = L.length - 1; i >= 0; i--) if (gone(L[i])) { known.delete(L[i]); L.splice(i, 1); } };

function pack(o, C, px, pz) {
  const src = o.userData.src, n = src.length / 16, dst = o.instanceMatrix.array, bs = o.geometry.boundingSphere; let c = 0;
  for (let i = 0; i < n; i++) {
    const a = i * 16, s = Math.max(Math.hypot(src[a], src[a + 1], src[a + 2]), Math.hypot(src[a + 4], src[a + 5], src[a + 6]), Math.hypot(src[a + 8], src[a + 9], src[a + 10])); if (s < 1e-5) continue;
    const r = bs.radius * s, x = src[a + 12], y = src[a + 13], z = src[a + 14], d = Math.hypot(x - C.x, z - C.z), far = (16 + r * 60) * k; if (d > far + r) continue;
    if (!(o.castShadow && r > .5 && Math.abs(x - px) < NEAR && Math.abs(z - pz) < NEAR)) { S.center.set(x, y, z); S.radius = r + bs.center.length() * s; if (!fr.intersectsSphere(S)) continue; }
    const f = Math.max(.05, Math.min(1, (far + r - d) / (far * .14))), b = c++ * 16;   // sinks away over the last stretch instead of popping
    for (let j = 0; j < 12; j++) dst[b + j] = src[a + j] * f; dst[b + 12] = x; dst[b + 13] = y; dst[b + 14] = z; dst[b + 15] = 1;
  }
  o.count = c; o.instanceMatrix.needsUpdate = true;
}

let drawn = { triangles: 0, calls: 0 };
function run(renderer, scene, camera) {   // called by three just before each frame is sorted
  const now = performance.now(), q = Q(), TARGET = q.tris, HARD = q.tris * 1.16; lastTris = drawn.triangles; lastCalls = drawn.calls; peakT = Math.max(peakT * .9995, lastTris); peakC = Math.max(peakC * .9995, lastCalls);
  if (now > scan) { scan = now + 700; sweep(inst); sweep(bodies); scene.traverse(o => { if (o.isMesh && !known.has(o)) adopt(o); }); }
  if (now < next) return; next = now + 120;
  if (lastTris > HARD) k *= .88; else if (lastTris > TARGET) k *= .97; else if (lastTris < TARGET * .82 && k < q.range * 1.25) k *= 1.015; k = Math.min(q.range * 1.25, Math.max(.3, k));
  if (batch.tune) { batch.tune.range = k; batch.tune.lod = Math.min(q.lod, k * q.lod / q.range); }
  fr.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const C = camera.position, p = G.player || C;
  for (const o of inst) if (o.visible) pack(o, C, p.x, p.z);
  for (const o of bodies) { P.setFromMatrixPosition(o.matrixWorld); o.userData.d = Math.hypot(P.x - C.x, P.z - C.z); }
  bodies.sort((a, b) => a.userData.d - b.userData.d); let shadows = 0;
  for (const o of bodies) { const d = o.userData.d; P.setFromMatrixPosition(o.matrixWorld); S.center.copy(P); S.center.y += 1.4; S.radius = o.userData.big || 3; o.castShadow = o.userData.cast && d < q.cast && shadows++ < q.bodies; o.layers.set(d < 120 && (d < 9 || fr.intersectsSphere(S)) ? 0 : 1); }  // layer 1 is never drawn
}
// ---- pace: trades pixels for smoothness by itself. Steps down when the median frame is slow, and takes the step back if it did not help
// (a phone locked to 30 fps, or short of CPU, gains nothing from a blurrier picture). Climbs one step after a long calm stretch, once per step.
const TOUCH = [1.75, 1.4, 1.15, .95, .8, .66].map(r => ['low', r]), DESK = [['ultra', 1.5], ['high', 1.25], ['high', 1], ['medium', 1], ['low', 1.4], ['low', .95], ['low', .66]]; let LADDER = TOUCH;
export const setLadder = desk => { LADDER = desk ? DESK : TOUCH; };
export const pace = { step: 0, floor: 0, held: false, log: [], ms: 0, dpr: 1, buf: [], tried: 0, burnt: new Set(), calm: 0 };
const ratio = i => Math.min(pace.dpr, LADDER[i][1]);
/** feed one real frame interval in ms; returns the new pixel ratio when it should change, else 0 */
export function govern(ms) {
  const p = pace; if (!(ms > 0)) return 0; if (ms > 250) { const again = p.huge; p.huge = true; if (!again) { p.buf.length = 0; p.sum = 0; return 0; } ms = Math.min(ms, 600); } else p.huge = false;   // one long gap is a hiccup or a hidden tab, two in a row is a slow machine
  if (p.skip > 0) { p.skip -= ms; return 0; }
  p.buf.push(ms); p.sum = (p.sum || 0) + ms; if (p.buf.length < 40 && (p.sum < 1800 || p.buf.length < 8)) return 0;
  const m = p.ms = p.buf.sort((a, b) => a - b)[p.buf.length >> 1]; p.sum = 0; const from = p.step; p.buf.length = 0;
  if (p.tried) { const gain = 1 - m / p.tried; p.tried = 0; if (gain < .06 && m > 20) { p.poor = (p.poor || 0) + 1; if (p.poor >= 2) { p.held = true; p.step = Math.max(0, p.step - 2); p.log.push('no gain, back to ' + p.step); return ratio(p.step); } } else p.poor = 0; }
  if (m > 20 && !p.held && p.step < LADDER.length - 1) { p.calm = 0; p.burnt.add(p.step); do p.step++; while (p.step < LADDER.length - 1 && ratio(p.step) === ratio(from) && LADDER[p.step][0] === LADDER[from][0]); p.tried = m; }
  else if (m < 17.4 && p.step > 0 && !p.held) { if (++p.calm >= (LADDER[p.step][0] === 'low' ? 14 : 5) && !p.burnt.has(p.step - 1) && (LADDER[p.step - 1][0] === LADDER[p.step][0] || G.mode !== 'play')) {   // a new preset compiles shaders: never in the middle of a wave
    p.calm = 0; p.step--; } } else p.calm = 0;
  if (p.step === from) return 0; p.log.push(m.toFixed(0) + ' ms, step ' + p.step); return ratio(p.step);
}
let lastNow = 0, turn = 0;
function beat() {   // between frames: resizing the canvas inside a render would tear it
  const R = G.renderer, now = performance.now(), ms = now - lastNow; lastNow = now; if (document.hidden) { pace.buf.length = pace.sum = 0; return; }
  const before = pace.step, forced = post.choice !== 'auto' ? post.choice : null; if (!forced) govern(ms); const name = forced || LADDER[pace.step][0];
  if (post.current !== name) { post.setPreset(name); pace.skip = 1500; pace.buf.length = pace.sum = 0; }                 // shaders compile: do not judge those frames
  const want = forced ? Math.min(pace.dpr, post.PRESET[forced].dpr) : ratio(pace.step); if (Math.abs(R.getPixelRatio() - want) > .01) R.setPixelRatio(want);
  if (!forced && want <= 1.15 && name === 'low' && G.quality && before !== pace.step) { G.quality = 0; emit('quality'); }
  const lean = !forced && name === 'low' && want <= .81; R.shadowMap.autoUpdate = !lean; if (lean && ++turn % 3 === 0) R.shadowMap.needsUpdate = true;   // shadows every third frame
}
export function init() {
  pace.dpr = window.devicePixelRatio || 1; setLadder(!matchMedia('(pointer:coarse)').matches); pace.step = matchMedia('(pointer:coarse)').matches ? 1 : DESK.findIndex(l => l[0] === 'medium'); post.init();
  try { const gl = G.renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (/swiftshader|llvmpipe|software|basic render/i.test(name)) pace.step = LADDER.findIndex(l => l[0] === 'low'); } catch { /* keep the guess */ } const loop = () => { requestAnimationFrame(loop); beat(); }; requestAnimationFrame(loop);
  addEventListener('resize', () => { pace.dpr = window.devicePixelRatio || 1; pace.buf.length = 0; }); G.scene.onBeforeRender = run; G.scene.onAfterRender = R => { drawn.triangles = R.info.render.triangles; drawn.calls = R.info.render.calls; }; G.budget = () => ({ tris: lastTris, calls: lastCalls, peakTris: Math.round(peakT), peakCalls: Math.round(peakC), k: +k.toFixed(2), ms: +pace.ms.toFixed(1), step: pace.step, gfx: post.current, ratio: +G.renderer.getPixelRatio().toFixed(2), loose: inst.length, bodies: bodies.length }); }
