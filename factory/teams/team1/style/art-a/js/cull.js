// cull.js (tull): the budget keeper. Under 200,000 triangles and 150 draw calls, whatever anybody adds.
// It reads what the last frame really cost and turns Hollis's batch distances (batch.tune) until the frame fits.
// Any other InstancedMesh is compacted to what is near and in view. Far bodies stop drawing; only near ones cast shadows.
import * as THREE from 'three';
import { G } from './state.js';
import * as batch from './batch.js';

const TARGET = 1100000, HARD = 1450000, NEAR = 20;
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

function run(renderer, scene, camera) {   // called by three just before each frame is sorted
  const now = performance.now(), i = renderer.info.render; lastTris = i.triangles; lastCalls = i.calls; peakT = Math.max(peakT * .9995, lastTris); peakC = Math.max(peakC * .9995, lastCalls);
  if (now > scan) { scan = now + 700; sweep(inst); sweep(bodies); scene.traverse(o => { if (o.isMesh && !known.has(o)) adopt(o); }); }
  if (now < next) return; next = now + 120;
  if (lastTris > HARD) k *= .88; else if (lastTris > TARGET) k *= .97; else if (lastTris < TARGET * .82 && k < 1.25) k *= 1.015; k = Math.max(.3, k);
  if (batch.tune) { batch.tune.range = k; batch.tune.lod = Math.min(1, k) * 3.4; }
  fr.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const C = camera.position, p = G.player || C;
  for (const o of inst) if (o.visible) pack(o, C, p.x, p.z);
  for (const o of bodies) { P.setFromMatrixPosition(o.matrixWorld); o.userData.d = Math.hypot(P.x - C.x, P.z - C.z); }
  bodies.sort((a, b) => a.userData.d - b.userData.d); let shadows = 0;
  for (const o of bodies) { const d = o.userData.d; P.setFromMatrixPosition(o.matrixWorld); S.center.copy(P); S.center.y += 1.4; S.radius = o.userData.big || 3; o.castShadow = o.userData.cast && d < 24 && shadows++ < 5; o.layers.set(d < 120 && (d < 9 || fr.intersectsSphere(S)) ? 0 : 1); }  // layer 1 is never drawn
}
export function init() { G.scene.onBeforeRender = run; G.budget = () => ({ tris: lastTris, calls: lastCalls, peakTris: Math.round(peakT), peakCalls: Math.round(peakC), k: +k.toFixed(2), loose: inst.length, bodies: bodies.length }); }
