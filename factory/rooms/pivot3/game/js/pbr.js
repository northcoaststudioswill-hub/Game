// pbr.js (tull): above Low, every Lambert material gets a physically based twin that runs the same onBeforeCompile, so nobody has to rewrite theirs.
// Roughness, metal and relief are read from the painted colour. Wetness and puddles come from the look. Sun shadows are cascaded, light from the sky is image based.
import * as THREE from 'three';
import { G } from './state.js';
import { LOOK } from './look.js';
import { SUN } from './world-ground.js';
import { cutU, CUT } from './batch.js';
import { CSM } from '../addons/csm/CSM.js';

export const NOISE2 = 'float pbH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float pbN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(pbH(i), pbH(i+vec2(1,0)), f.x), mix(pbH(i+vec2(0,1)), pbH(i+vec2(1,1)), f.x), f.y); } float puddle(vec2 q, float k){ float n = pbN(q * .19) * .65 + pbN(q * .53 + 7.) * .35; return smoothstep(.74 - .42 * k, .82 - .40 * k, n); }';
const U = { pbWet: { value: 0 }, pbPud: { value: .5 } }, twin = new WeakMap(), back = new WeakMap();
let csm = null, on = false, env = null, envKey = '', pm = null, envScene = null;

function inject(s, hint) {
  Object.assign(s.uniforms, U, hint.cut ? cutU : {}); const F = s.fragmentShader, ground = F.includes('gWet'), stat = F.includes('float metal = step');
  const surf = hint.hd ? 'float pbR = roughnessFactor, pbM = metalnessFactor, pbB = 0.;' : ground ? 'float pbR = mix(mix(.95, .74, gSalt), .06, clamp(gWet * 1.15, 0., 1.)), pbM = 0., pbB = 1.;'
    : `float pbMx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), pbMn = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)), pbS = (pbMx - pbMn) / max(pbMx, .02), pbRust = smoothstep(1.9, 3.4, diffuseColor.r / max(diffuseColor.b, .01)) * smoothstep(.5, .1, diffuseColor.g);
float pbBare = smoothstep(.26, .1, pbS) * smoothstep(.02, .06, pbMx) * smoothstep(.42, .24, pbMx) ${stat ? '* metal' : ''}; float pbM = ${hint.metal ?? 'pbBare * .8'}, pbR = ${hint.rough ?? `mix(mix(${stat ? 'mix(.93, .62, metal)' : '.56'}, .36, pbBare), .95, pbRust)`}, pbB = ${(hint.bump ?? 1).toFixed(2)};`;
  const painted = !hint.hd && F.includes('float aOn') ? ' if (aOn > .5) { pbR = roughnessFactor; pbM = metalnessFactor; pbB = 0.; }' : '';   // Abara's sheet brings its own roughness, metal and relief
  s.fragmentShader = F.replace('#include <common>', '#include <common>\n' + (hint.cut ? 'uniform vec4 uCut; ' : '') + 'uniform float pbWet, pbPud; ' + NOISE2).replace(/\* sh;/, '* sh * .25;').replace('#include <lights_physical_fragment>', `{ ${surf}${painted}
vec3 pbP = cameraPosition - transpose(mat3(viewMatrix)) * vViewPosition; ${hint.cut ? CUT('pbP') : ''} float pbD = length(vViewPosition), pbL = dot(diffuseColor.rgb, vec3(.34, .5, .16));
vec3 pbX = dFdx(-vViewPosition), pbY = dFdy(-vViewPosition), pb1 = cross(pbY, normal), pb2 = cross(normal, pbX); float pbDet = dot(pbX, pb1); vec3 pbG = sign(pbDet) * (dFdx(pbL) * pb1 + dFdy(pbL) * pb2);
normal = normalize(abs(pbDet) * normal - clamp(pbG * .045 * pbB * (1. - smoothstep(14., 46., pbD)), -abs(pbDet) * .8, abs(pbDet) * .8) + normal * 1e-7);
pbR = clamp(pbR + (.5 - pbL) * .16 + (pbN(pbP.xz * 3.1 + pbP.y * 2.7) - .5) * .16, .05, 1.);
if (pbWet > .001) { vec3 pbW = normalize((vec4(normal, 0.) * viewMatrix).xyz); float up = smoothstep(.55, .95, pbW.y), pu = puddle(pbP.xz, pbPud) * smoothstep(.93, .985, pbW.y ${ground ? '+ .05' : ''}) * pbWet, w = pbWet * mix(.55, 1., up); diffuseColor.rgb *= mix(1., .52, w * (1. - pbM)); pbR = mix(mix(pbR, .3, w * .75), .03, pu); normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, pu * .94)); }
roughnessFactor = pbR; metalnessFactor = pbM; }
#include <lights_physical_fragment>`);
}
function make(m) {
  const p = new THREE.MeshStandardMaterial({ vertexColors: m.vertexColors, map: m.map, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, depthWrite: m.depthWrite, depthTest: m.depthTest, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, flatShading: m.flatShading });
  p.color = m.color; p.emissive = m.emissive; p.userData = m.userData; p.name = m.name; const hint = m.userData.pbr || {};
  csm.setupMaterial(p); const cascade = p.onBeforeCompile;
  p.onBeforeCompile = (s, r) => { cascade(s, r); m.onBeforeCompile.call(m, s, r); inject(s, hint); }; p.customProgramCacheKey = () => 'pbr5' + JSON.stringify(hint) + m.customProgramCacheKey();
  twin.set(m, p); back.set(p, m); m.addEventListener('dispose', () => { csm?.shaders.delete(p); p.dispose(); }); return p;
}
/** called before every frame: anything new and plain becomes physical */
export function adopt(scene) { if (on) scene.traverse(o => { const m = o.material; if (!m) return; if (m.isMeshLambertMaterial) o.material = twin.get(m) || make(m); else if (m.userData?.hd === true && !detail.has(m)) join(m, o.isInstancedMesh); }); }
// Hollis's detailed suits are physical already: they only need the cascades and the weather
const detail = new Map();
function join(m, cut = false) {
  const own = m.onBeforeCompile, key = m.customProgramCacheKey; csm.setupMaterial(m); const cascade = m.onBeforeCompile; detail.set(m, [own, key]);
  m.onBeforeCompile = (s, r) => { cascade(s, r); own.call(m, s, r); inject(s, { hd: true, cut }); }; m.customProgramCacheKey = () => 'hd4' + cut + key.call(m); m.needsUpdate = true; m.addEventListener('dispose', () => { detail.delete(m); csm?.shaders.delete(m); });
}
function part() { for (const [m, [own, key]] of detail) { m.onBeforeCompile = own; m.customProgramCacheKey = key; delete m.defines.USE_CSM; delete m.defines.CSM_CASCADES; delete m.defines.CSM_FADE; m.needsUpdate = true; } detail.clear(); }
export function setPbr(want, cfg = {}) {
  const S = G.scene; if (want && (!csm || csm.cascades !== cfg.cascades || csm.shadowMapSize !== cfg.shadow)) {
    if (csm) drop(); csm = new CSM({ camera: G.camera, parent: S, cascades: cfg.cascades, maxFar: cfg.far, mode: 'practical', shadowMapSize: cfg.shadow, shadowBias: -.00025, lightDirection: SUN.clone().negate(), lightIntensity: 3, lightNear: 1, lightFar: 420, lightMargin: 130 }); csm.fade = true;
    csm.lights.forEach((l, i) => { l.shadow.normalBias = .03 + i * .05; l.shadow.radius = 2.2 - i * .6; }); csm.updateFrustums();
  }
  on = want; if (!want) { S.traverse(o => { const m = o.material && back.get(o.material); if (m) o.material = m; }); drop(); S.environment = null; }
}
function drop() { if (!csm) return; part(); csm.remove(); csm.lights.forEach(l => l.shadow.map?.dispose()); G.scene.traverse(o => { const m = o.material && back.get(o.material); if (m) { twin.delete(m); o.material.dispose(); o.material = m; } }); csm = null; }
let aspect = 0, fov = 0;
/** sun colour and power as sky.js worked them out; sky = the sky dome mesh, dn = ground bounce colour */
export function light(color, power, sky, dn, day, stamp) {
  if (!on || !csm) return; const c = G.camera; csm.lightDirection.copy(SUN).negate(); for (const l of csm.lights) { l.color.copy(color); l.intensity = power; }
  if (c.aspect !== aspect || c.fov !== fov) { aspect = c.aspect; fov = c.fov; csm.updateFrustums(); } c.updateMatrixWorld(); csm.update(); U.pbWet.value = LOOK.wetness; U.pbPud.value = LOOK.puddles;
  const key = stamp + ':' + Math.round(day * 80); if (key === envKey) return; envKey = key; pm ||= new THREE.PMREMGenerator(G.renderer);
  if (!envScene) { envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(sky.geometry, sky.material)); const g = new THREE.Mesh(new THREE.CircleGeometry(600, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ fog: false })); g.position.y = -3; envScene.add(g); envScene.children[0].frustumCulled = false; envScene.children[0].renderOrder = -10; }
  envScene.children[1].material.color.copy(dn).multiplyScalar(.12 + .09 * power * Math.max(.25, SUN.y)); const old = env; env = pm.fromScene(envScene, .03, .1, 2000); G.scene.environment = env.texture; old?.dispose();
}
