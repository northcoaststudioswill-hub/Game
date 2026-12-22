/**
 * The two surfaces only the Low Water has: its paving, which lies at any height (the plaza's is one flat plane laid
 * out from the world position), and its water. Both keep the shared rain, snow and haze (look.js).
 */
import * as THREE from 'three';
import { pavingTexture, noiseField, shared } from '../city/surfaces.js';
import { makeRng } from '../../core/rng.js';
import { PADS, U0, U1, Z0, Z1, LOW, HIGH } from './plan.js';

const PAVE_M = 4;

/** r wear, g moss, b damp, a contact shade, from how far each spot is from an edge or a wall. */
function wearMap(plan) {
  const W = 512, H = 384, out = new Uint8Array(W * H * 4), n = noiseField(256, 24, makeRng(41)), n2 = noiseField(256, 5, makeRng(42));
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    const u = U0 + ((x + 0.5) / W) * (U1 - U0), z = Z0 + ((y + 0.5) / H) * (Z1 - Z0), d = plan.room(-u, z), low = plan.floor(-u, z) < LOW + 0.4 ? 1 : 0, a = n[(y & 255) * 256 + (x & 255)] - 0.5, b = n2[((y >> 1) & 255) * 256 + ((x >> 1) & 255)] - 0.5, near = Math.max(0, 1 - Math.max(0, d) / 0.9), v = (q) => Math.max(0, Math.min(255, q));
    out[i] = v(120 + 80 * Math.min(1, d / 2.6) + a * 70 + b * 90 - 60); out[i + 1] = v(near * 190 * (0.6 + a) + b * 130 + low * 34 - 14); out[i + 2] = v(70 + low * 90 + near * 40 + b * 120); out[i + 3] = v(255 - 105 * near * near - (d < 0 ? 90 : 0));
  }
  const t = new THREE.DataTexture(out, W, H); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export function quayMaterial(plan) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); m.defines = { ...m.defines, LHD_TROD: 'trod' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, { uPave: { value: pavingTexture() }, uPlan: { value: wearMap(plan) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPave; attribute vec3 aTint; varying vec3 vCityPos; varying vec4 vPave; varying vec3 vTint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCityPos = transformed; vPave = aPave; vTint = aTint;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;
varying vec3 vCityPos; varying vec4 vPave; varying vec3 vTint; uniform sampler2DArray uPave; uniform sampler2D uPlan;`)
      .replace('#include <map_fragment>', `
  vec2 pp = vCityPos.xz; bool turn = vPave.y > 0.5; vec2 pu = (turn ? pp.yx : pp) + vPave.z; vec2 gx = dFdx(pu) / ${PAVE_M}.0, gy = dFdy(pu) / ${PAVE_M}.0;
  vec4 px4 = textureGrad(uPave, vec3(pu / ${PAVE_M}.0, floor(vPave.x + 0.5)), gx, gy); float warm = (px4.g - 0.502) * 0.5;
  vec3 stone = pow(max(vec3(px4.r + warm * 0.42, px4.r, px4.r - warm * 0.58), 0.0), vec3(2.2));
  vec4 plan = texture2D(uPlan, vec2((-pp.x - ${U0}.0) / ${U1 - U0}.0, (pp.y + ${-Z0}.0) / ${Z1 - Z0}.0));
  float joint = 1.0 - smoothstep(0.42, 0.56, px4.r);
  vec3 col = vTint * stone * 2.2 * (0.55 + 0.8 * plan.r);
  float moss = clamp(plan.g * 1.5 * (0.35 + joint) - 0.2, 0.0, 0.9);
  col = mix(col, vec3(0.075, 0.105, 0.045) * (0.5 + px4.r), moss);
  col *= (1.0 - 0.34 * plan.b) * plan.a; diffuseColor.rgb = col;
  float trod = 0.8 * smoothstep(0.66, 0.84, plan.r + (px4.r - 0.5) * 0.2);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(0.95 - plan.r * 0.1 - plan.b * 0.34 + joint * 0.05, 0.28, 1.0);')
      .replace('#include <normal_fragment_maps>', `
  { vec2 sl = (px4.ba - 0.502) * 1.5; vec3 up = normalize(turn ? vec3(sl.y, 1.0, sl.x) : vec3(sl.x, 1.0, sl.y)); normal = normalize((viewMatrix * vec4(up, 0.0)).xyz); }`);
  };
  m.customProgramCacheKey = () => 'quay';
  return m;
}

/** Which paving each floor has: [texture layer, turned, tint]. */
const LAID = [['s'], null, [1, 1, '#83796c'], [2, 0, '#8d8371'], [2, 1, '#8d8371'], [2, 0, '#857b6b'], null, [2, 0, '#7c7466'], [1, 1, '#756c60'], [0, 0, '#776d61'], [0, 0, '#776d61'], null, null, [1, 1, '#83796c'], [1, 0, '#8b7f6e'], null, null, [2, 1, '#857b6b'], null, [1, 0, '#5f564e']];
export function floors(plan) {
  const pos = [], pave = [], tint = [], nrm = [], idx = [], c = new THREE.Color();
  PADS.forEach(([u0, u1, z0, z1, h, s], i) => {
    const L = LAID[i]; if (!L || L.length < 3 || s || typeof h !== 'number') return; c.set(L[2]); const b = pos.length / 3;
    for (const [u, z] of [[u0, z1], [u0, z0], [u1, z0], [u1, z1]]) { pos.push(-u, h, z); nrm.push(0, 1, 0); pave.push(L[0], L[1], (i * 1.37) % 4, 0); tint.push(c.r, c.g, c.b); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  // under things: nobody stands there, but one can see in
  for (const [u0, u1, z0, z1, h] of [[63.9, 70, 4.4, 4.96, 0], [71.4, 92.6, -9.9, -8.19, LOW], [69.9, 71.5, -4.75, -4.39, LOW], [64, 71.6, -8.6, -8.1, LOW], [92.3, 93.6, 4.1, 4.3, LOW], [57.4, 63.1, -17.6, -17.3, HIGH]]) { c.set('#6d6458'); const b = pos.length / 3; for (const [u, z] of [[u0, z1], [u0, z0], [u1, z0], [u1, z1]]) { pos.push(-u, h, z); nrm.push(0, 1, 0); pave.push(1, 0, 0, 0); tint.push(c.r, c.g, c.b); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(), A = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', A(pos, 3)); g.setAttribute('normal', A(nrm, 3)); g.setAttribute('aPave', A(pave, 4)); g.setAttribute('aTint', A(tint, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, quayMaterial(plan)); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'quays'; m.renderOrder = 3; return m;
}

/** Slow dark water: it takes the sky's colour at a slant, and is weed and bottle glass straight down. */
export const flow = { uFlow: { value: 0 }, uFire: { value: 0 } }; // how fast it runs; the foundry's light on it
export function waterMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#28403a', roughness: 0.1, metalness: 0 }); m.defines = { ...m.defines, LHD_TROD: 'ice' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, flow);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; uniform float uTime, uFlow, uFire;
float wv(vec2 p) { float t = uTime; vec2 d = vec2(t * (0.10 + uFlow), t * 0.06); return sin(p.x * 2.1 + d.x * 7.0 + sin(p.y * 1.3 + t * 0.4) * 1.4) * 0.5 + sin(p.y * 3.3 - d.y * 9.0 + sin(p.x * 1.9) * 1.1) * 0.35 + sin((p.x + p.y) * 6.1 + t * 1.7) * 0.15; }`)
      .replace('#include <map_fragment>', `
  // broken scum lines drawn out along the current, and weed gathering where they meet; ice from the edges in the last weeks
  vec2 wp = vW.xz + vec2(sin(vW.z * 0.9 + uTime * 0.05), sin(vW.x * 0.7 - uTime * 0.04)) * 0.6;
  float band = lhdNoise(wp * vec2(0.55, 1.5) + uTime * 0.02), fleck = lhdNoise(wp * vec2(2.3, 5.5) - uTime * 0.03);
  float scum = smoothstep(0.56, 0.8, band) * smoothstep(0.32, 0.62, fleck);
  float ice = 1.0 - smoothstep(0.52, 0.6, band * 0.75 + fleck * 0.25);
  diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.022, 0.07, 0.07), lhdNoise(wp * 0.35 + 5.0)), vec3(0.085, 0.105, 0.05), scum * 0.6);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.07 + scum * 0.3;')
      .replace('#include <normal_fragment_maps>', `
  { float e = 0.05, far = length(vViewPosition), k = 0.055 / (1.0 + far * 0.05); vec2 p = vW.xz; float a = wv(p); normal = normalize((viewMatrix * vec4(normalize(vec3((a - wv(p + vec2(e, 0.0))) * k / e, 1.0, (a - wv(p + vec2(0.0, e))) * k / e)), 0.0)).xyz); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  { float s = max(0.0, 1.0 - length((vW.xz - vec2(-89.0, 8.0)) * vec2(0.09, 0.2))); totalEmissiveRadiance += vec3(0.5, 0.16, 0.03) * uFire * s * (0.5 + 0.5 * wv(vW.xz * 1.7)); }');
  };
  m.customProgramCacheKey = () => 'lowwater';
  return m;
}
