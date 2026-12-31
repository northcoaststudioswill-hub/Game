// batch.js (hollis): every repeated thing in the world is an instance. Items are culled by distance and view each frame,
// split into a near list (full mesh, casts shadow) and a far list (cheap mesh, no shadow). This is what keeps us under budget.
//   define(key, geometry|()=>geometry, farGeometry|null, {range, lod, shadow})
//   const it = new Item(key, x, y, z, yaw, scale); it.move(x, y, z, yaw); it.use(otherKey); it.on = false; it.remove(); after editing fields: it.dirty = true
import * as THREE from 'three';
import { G } from './state.js';
import * as atlas from './atlas.js';
import { hdMaterial } from './models-hd.js';

const types = new Map(), m4 = new THREE.Matrix4(), o3 = new THREE.Object3D(), fwd = new THREE.Vector3(), white = new THREE.Color(1, 1, 1);
export const tune = { range: 1, lod: 1 };
export function define(key, near, far = null, { range = 120, lod = 32, shadow = true, hd = null, hdAt = 1, keep = false } = {}) { if (!types.has(key)) types.set(key, { key, near, far, range, lod, shadow, hd, hdAt, keep, items: new Set(), n: null, f: null, h: null }); }
export const has = key => types.has(key);
export class Item {
  constructor(key, x = 0, y = 0, z = 0, yaw = 0, s = 1) { this.key = null; this.x = x; this.y = y; this.z = z; this.rx = 0; this.yaw = yaw; this.rz = 0; this.sx = this.sy = this.sz = s; this.tint = white; this.on = true; this.m = new Float32Array(16); this.dirty = true; this.use(key); }
  use(key) { if (key === this.key) return; if (this.key) types.get(this.key).items.delete(this); this.key = key; if (key) { const t = types.get(key); if (!t) throw Error('batch: no type ' + key); t.items.add(this); } }
  move(x, y, z, yaw = this.yaw) { this.x = x; this.y = y; this.z = z; this.yaw = yaw; this.dirty = true; }
  remove() { this.use(null); }
}

/** the soft hole between the camera and you: G.cut = {x,y,z} or null (okafor). Everything instanced obeys it: walls, roofs, trunks. */
export const cutU = { uCut: { value: new THREE.Vector4() } };
export const CUT = p => `if (uCut.w > .5) { vec3 cA = uCut.xyz - cameraPosition, cQ = ${p} - cameraPosition; float cL = length(cA); cA /= cL; float cT = dot(cQ, cA), cO = length(cQ - cA * cT); if (cT < cL - .45 && cT > -1. && ${p}.y > uCut.y - 1.15 && smoothstep(2.1, 1.25, cO) > fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard; }`;
let mat = null;
/** the one material for all static things: vertex colour, painted glow, rust streaks and salt on top faces. glow.x = -1 means "not metal, never rust". */
export function material() {
  if (mat) return mat; const m = mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.uCut = cutU.uCut; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGl, vP, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = glow;\n#ifdef USE_INSTANCING\nvP = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz; vNo = mat3(instanceMatrix) * normal;\n#else\nvP = (modelMatrix * vec4(position, 1.)).xyz; vNo = mat3(modelMatrix) * normal;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGl, vP, vNo; uniform vec4 uCut; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${CUT('vP')}
float metal = step(-.5, vGl.x), hz = vP.x + vP.z; float st = n2(vec2(hz * 1.3, vP.y * mix(1.1, .12, metal))) * .6 + n2(vec2(hz * 5., vP.y * mix(4., .5, metal))) * .4; diffuseColor.rgb *= .68 + .6 * st; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .165, .09) * (.6 + st), smoothstep(.54, .76, n2(vec2(hz * .35 + 7., vP.y * .3)) * .7 + st * .3) * .6 * metal);
float up = smoothstep(.35, .85, normalize(vNo).y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .62, .55), up * smoothstep(.46, .64, n2(vP.xz * .9)) * .5 * metal);`)
      .replace('#include <opaque_fragment>', 'outgoingLight += max(vGl, 0.);\n#include <opaque_fragment>');
      atlas.patch(s); // painted sheet: only geometry with an `auv` attribute sees it (abara)
  }; m.customProgramCacheKey = () => 'static4'; return m;
}
let hdMat = null; const LV = { low: 0, medium: 1, high: 2, ultra: 3 }, HD_AT = [0, 14, 24, 38];
const level = () => { const g = G.gfx ?? G.preset ?? 0; return G.scene.environment ? (typeof g === 'number' ? g : LV[g] ?? 0) : 0; };
function mesh(t, geo, cap, shadow) { const g = typeof geo === 'function' ? geo() : geo, m = new THREE.InstancedMesh(g, g.attributes.pbr ? hdMat ||= hdMaterial() : material(), cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.userData = { batch: true, cap, tris: (g.index ? g.index.count : g.attributes.position.count) / 3 }; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true; m.name = t.key; G.scene.add(m); return m; }
function push(t, slot, it) {
  let m = t[slot]; if (!m || m.count === m.userData.cap) { const old = m; m = t[slot] = mesh(t, old ? old.geometry : slot === 'h' ? t.hd : slot === 'n' ? t.near : (t.far || t.near), old ? old.userData.cap * 2 : 16, slot !== 'f' && t.shadow); if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); m.instanceColor.array.set(old.instanceColor.array); m.count = old.count; old.removeFromParent(); old.dispose(); } }
  const i = m.count++; m.instanceMatrix.array.set(it.m, i * 16); m.instanceColor.array[i * 3] = it.tint.r; m.instanceColor.array[i * 3 + 1] = it.tint.g; m.instanceColor.array[i * 3 + 2] = it.tint.b;
}
/** build every defined type now, so nothing is made the first time it is seen */
export function warm() { for (const t of types.values()) { t.n ||= mesh(t, t.near, 16, t.shadow); t.f ||= mesh(t, t.far || t.n.geometry, 16, false); t.n.visible = t.f.visible = false; } }
/** what we cost right now, shadow pass included */
export function stats() { const out = { calls: 0, tris: 0, types: {} }; for (const t of types.values()) for (const m of [t.n, t.f, t.h]) if (m?.count) { const k = m.castShadow ? 2 : 1, n = m.count * m.userData.tris * k; out.calls += k; out.tris += n; out.types[t.key + (m === t.n ? '' : m === t.h ? '+' : '~')] = [m.count, n]; } return out; }
export function draw() {
  const c = G.camera; if (!c) return; if (G.cut) cutU.uCut.value.set(G.cut.x, G.cut.y, G.cut.z, 1); else cutU.uCut.value.w = 0; const cx = c.position.x, cz = c.position.z, k = G.quality ? 1 : .7; c.getWorldDirection(fwd); const L = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / L, fz = fwd.z / L, half = Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect), cone = Math.cos(Math.min(1.5, half + .16)), steep = Math.abs(fwd.y) > .75;
  const hr = HD_AT[level()] * tune.lod; let built = false;
  for (const t of types.values()) {
    if (t.n) t.n.count = 0; if (t.f) t.f.count = 0; if (t.h) t.h.count = 0; if (hr && t.hd && !t.h && !built) { built = true; t.h = mesh(t, t.hd, 16, t.shadow); } const r = t.keep ? t.range : t.range * k * tune.range, lod = t.lod * k * tune.lod;
    for (const it of t.items) {
      if (!it.on) continue; const dx = it.x - cx, dz = it.z - cz, d2 = dx * dx + dz * dz; if (d2 > r * r) continue; const d = Math.sqrt(d2); if (d > 16 && !steep && dx * fx + dz * fz < d * cone) continue;
      if (it.pre) { if (it.dirty || it.pre.live) { o3.position.set(it.lx, it.ly, it.lz); o3.rotation.set(it.rx, it.yaw, it.rz, 'YXZ'); o3.scale.set(it.sx, it.sy, it.sz); o3.updateMatrix(); m4.multiplyMatrices(it.pre.m, o3.matrix); it.m.set(m4.elements); it.dirty = false; } }   // aboard a house: local place through the rocking matrix
      else if (it.dirty) { o3.position.set(it.x, it.y, it.z); o3.rotation.set(it.rx, it.yaw, it.rz, 'YXZ'); o3.scale.set(it.sx, it.sy, it.sz); o3.updateMatrix(); it.m.set(o3.matrix.elements); it.dirty = false; }
      push(t, t.h && d < hr * t.hdAt ? 'h' : d < lod ? 'n' : 'f', it);
    }
    for (const m of [t.n, t.f, t.h]) if (m) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  }
}
