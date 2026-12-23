// What the town is drawn with: the valley's own sediment shading (world/sedimentMaterial.js) with the lake added to
// it. Everything in the bowl knows how high the water stands: under it the light goes green with depth and moves in
// nets; just out of it the stone is dark and shines; it dries from the top down, slower than the water falls; and a
// pale line stays at the height the lake stood at, with fainter ones under it.
//
//   uTown   (the water's height now, the height below which things are still wet, the full lake's height, time)
//   uTownB  (how much of the day's light there is 0..1, how clear the green skin has dried 0..1, new growth 0..1, -)
//   uTownP  (him: x, y, z; w: how wide a way is kept open from the eye to him, 0 none)
//
// `archCut` is `arch` with whatever stands between the eye and him thinned away, a dot at a time (town.js puts it on
// the quarter he is in and no other: a material that throws dots away costs a phone more to draw).

import * as THREE from 'three';
import { ROW } from '../../../world/strata.js';
import { sedimentMaterial } from '../../../world/sedimentMaterial.js';
import { LAKE } from '../../plan.js';

export const UNI = () => ({ uTown: { value: new THREE.Vector4(LAKE.full, LAKE.full, LAKE.full, 0) }, uTownB: { value: new THREE.Vector4(1, 0, 0, 0) }, uTownP: { value: new THREE.Vector4(0, -99, 0, 0) } });

const HEAD = 'uniform vec4 uTown; uniform vec4 uTownB; uniform vec4 uTownP; float townWet = 0.0;\n';
const BODY = `
  {
    float wy = vWPos.y, nz = (nA.g - 0.5) * 0.5 + (nB.r - 0.5) * 0.16;
    // the old waterline: a pale crust, and fainter ones where the water stood a while on its way down
    float below = uTown.z - wy + (nB.g - 0.5) * 0.05;
    float side = 1.0 - smoothstep(0.55, 0.9, abs(vWNy));
    float under = smoothstep(0.0, 0.07, below);
    float crust = smoothstep(-0.05, 0.0, below) * (1.0 - smoothstep(0.03, 0.13, below));
    float lines = 0.0;
    for (int i = 1; i < 5; i++) { float fi = float(i), at = fi * 0.55 + fi * fi * 0.21; lines += (1.0 - smoothstep(0.012, 0.045, abs(below - at + nz * 0.05))) * (0.55 - fi * 0.09); }
    // what grew on it under the water: a green skin, thickest where it lay still; it dries to a grey bloom
    float skin = under * smoothstep(0.30, 0.68, nA.b * 0.55 + nB.g * 0.45 + 0.10 * (1.0 - side));
    float dryK = uTownB.y * smoothstep(uTown.y, uTown.y + 1.4, wy);
    vec3 green = mix(vec3(0.17, 0.24, 0.17), vec3(0.50, 0.52, 0.43), dryK);
    sedCol = mix(sedCol, green * (0.75 + 0.5 * nB.b), skin * mix(0.50, 0.30 + 0.16 * smoothstep(1.0, 8.0, below), dryK));
    float up = smoothstep(0.7, 0.96, vWNy);
    sedCol = mix(sedCol, mix(vec3(0.42, 0.37, 0.29), vec3(0.56, 0.50, 0.39), dryK) * (0.8 + 0.4 * nB.r), under * up * 0.78 * smoothstep(0.40, 0.60, nA.r * 0.75 + nB.g * 0.25));
    sedCol = mix(sedCol, vec3(0.80, 0.77, 0.66), clamp(crust * 0.75 + lines * 0.5, 0.0, 1.0) * mix(0.35, 1.0, side) * (0.45 + 0.8 * nB.b));
    // the silt it settled out of the water: a skirt of it up the foot of every wall, in the bands it came down in, and
    // runs of lime down from the copings, where water has gone on coming out of the joints
    if (below > 0.0) {
      float foot = wy > -76.86 ? -76.8 : wy > -79.66 ? -79.6 : wy > -82.46 ? -82.4 : wy > -84.66 ? -84.6 : -86.55, hb = wy - foot;
      float skirt = 1.0 - smoothstep(0.22, 0.74, hb + (nA.r - 0.5) * 1.1 + (nB.g - 0.5) * 0.16);
      vec3 mud = mix(vec3(0.34, 0.285, 0.205), vec3(0.47, 0.405, 0.30), dryK) * (0.86 + 0.28 * nB.r) * (0.94 + 0.06 * sin(hb * 74.0 + nA.g * 6.0));
      sedCol = mix(sedCol, mud, skirt * side * 0.88);
      float run = texture2D(uNoise, vec2((vWPos.x + vWPos.z) * 0.31, vWPos.y * 0.020)).r * 0.65 + texture2D(uNoise, vec2((vWPos.x - vWPos.z) * 0.87, vWPos.y * 0.05)).b * 0.35;
      sedCol = mix(sedCol, sedCol * vec3(0.50, 0.50, 0.44), smoothstep(0.55, 0.72, run) * side * 0.55);
      sedCol = mix(sedCol, vec3(0.80, 0.77, 0.67), smoothstep(0.36, 0.27, run) * side * 0.42 * dryK);
    }
CRACKS
    // wet: dark, a little richer, with a ragged edge where it is drying
    townWet = 1.0 - smoothstep(uTown.y - 0.35, uTown.y + 0.45, wy + nz * 1.8);
    townWet = max(townWet, 1.0 - smoothstep(uTown.x + 0.02, uTown.x + 0.16, wy + nz * 0.12));
    float lum = dot(sedCol, vec3(0.333));
    sedCol = mix(sedCol, mix(vec3(lum), sedCol, 1.3) * 0.52, townWet);
    // under the water: greener and dimmer with depth, and the light through its surface moving over it
    float dep = uTown.x - wy;
    if (dep > 0.0) {
      vec2 cp = vWPos.xz * 0.115;
      float c1 = texture2D(uNoise, cp + vec2(uTown.w * 0.0065, uTown.w * 0.004)).r, c2 = texture2D(uNoise, cp * 1.13 + vec2(-uTown.w * 0.005, uTown.w * 0.007) + 0.37).g;
      float net = smoothstep(0.075, 0.0, abs(c1 - c2)) * (0.4 + 0.6 * up) * (0.30 + 0.70 * smoothstep(0.3, 1.6, dep));
      sedCol *= exp(-dep * vec3(0.30, 0.115, 0.13)) * (1.0 + net * 1.25 * exp(-dep * 0.30) * uTownB.x);
      sedCol += vec3(0.010, 0.040, 0.034) * (1.0 - exp(-dep * 0.4)) * (0.15 + 0.85 * uTownB.x);
      townWet = 0.0;
    }
  }`;
/** Silt that has dried: it draws apart into plates, and the edges of the plates curl. Only the ground has it, near to. */
const PLATES = `
    float flatK = smoothstep(0.62, 0.90, vWNy) * under * dryK * smoothstep(0.42, 0.58, nA.r * 0.75 + nB.g * 0.25), eye = distance(cameraPosition, vWPos);
    if (flatK > 0.02 && eye < 26.0) {
      vec2 q = vWPos.xz * 2.7 + (nB.rg - 0.5) * 0.7, qi = floor(q), qf = q - qi; float d1 = 9.0, d2 = 9.0, id = 0.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), c = qi + g; vec2 o = vec2(sedHash(c), sedHash(c + 17.3)) * 0.86; float dd = length(g + o - qf); if (dd < d1) { d2 = d1; d1 = dd; id = sedHash(c + 5.1); } else if (dd < d2) d2 = dd; }
      float gap = d2 - d1, far = 1.0 - smoothstep(12.0, 26.0, eye), w = 0.03 + eye * 0.0035;
      sedCol = mix(sedCol, vec3(0.63, 0.565, 0.44) * (0.88 + 0.22 * id), flatK * 0.55 * far);
      sedCol *= mix(1.0, 0.36, (1.0 - smoothstep(w * 0.4, w * 1.8, gap)) * flatK * far);
      sedCol *= 1.0 + 0.16 * smoothstep(w * 1.8, w * 2.4, gap) * (1.0 - smoothstep(w * 2.4, w * 5.0, gap)) * flatK * far;
    }`;
/** What stands between the eye and him: a way through, wide as he is at him and closing toward the eye. */
const CUT = `#include <clipping_planes_fragment>
  if (uTownP.w > 0.0) {
    vec3 ea = vWPos - cameraPosition, eb = uTownP.xyz + vec3(0.0, 1.05, 0.0) - cameraPosition; float el = length(eb), et = dot(ea, eb) / (el * el), er = length(ea - eb * et);
    float open = (1.0 - smoothstep(0.62, 1.0, er / (0.30 + uTownP.w * et * el * 0.30))) * smoothstep(-0.05, 0.02, et) * (1.0 - smoothstep(0.80, 0.93, et));
    open = max(open, (1.0 - smoothstep(0.55, 1.25, length(ea))));
    if (open > 0.0) { vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float b = (mod(q.x * 2.0 + q.y * 3.0 + floor(q.x * 0.5) + floor(q.y * 0.5) * 2.0, 4.0) * 4.0 + mod(q.x + q.y * 2.0, 4.0) + 0.5) / 16.0; if (b < open * 1.02) discard; }
  }`;
const SHEEN = `#include <emissivemap_fragment>
  if (townWet > 0.01) {
    vec3 tv = normalize(vViewPosition); float tf = pow(1.0 - max(dot(normal, tv), 0.0), 3.0);
    float puddle = smoothstep(0.5, 0.62, texture2D(uNoise, vWPos.xz * 0.06 + 0.2).b) * smoothstep(0.9, 0.99, vWNy);
    totalEmissiveRadiance += vec3(0.62, 0.70, 0.66) * (0.05 + 0.55 * tf) * (0.30 + 0.75 * puddle) * townWet * (0.06 + 0.94 * uTownB.x) * 0.5;
    #if NUM_DIR_LIGHTS > 0
      totalEmissiveRadiance += directionalLights[0].color * pow(max(dot(reflect(-directionalLights[0].direction, normal), tv), 0.0), 34.0) * townWet * 0.05;
    #endif
  }`;

/** The dark inside the doorways and windows: it thins away before the eye as the walls round it do. */
export function darkMat(uni) {
  const m = new THREE.MeshBasicMaterial({ color: '#17120f' });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTownP = uni.uTownP; sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWPos; uniform vec4 uTownP;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', CUT);
  };
  m.customProgramCacheKey = () => 'low-town-dark'; return m;
}

function wetten(mat, uni, { cut = false, plates = false } = {}) {
  const was = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    was(sh, r); sh.uniforms.uTown = uni.uTown; sh.uniforms.uTownB = uni.uTownB; sh.uniforms.uTownP = uni.uTownP;
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSed; varying vec3 vWPos;', HEAD + 'varying vec3 vSed; varying vec3 vWPos;')
      .replace('diffuseColor.rgb = sedCol * uTint;', BODY.replace('CRACKS', plates ? PLATES : '') + '\n diffuseColor.rgb = sedCol * uTint;')
      .replace('#include <emissivemap_fragment>', SHEEN);
    if (cut) sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', CUT);
  };
  mat.customProgramCacheKey = () => 'sediment-town' + (cut ? '-cut' : '') + (plates ? '-plates' : '');
  return mat;
}
/** { ground, stone, arch, floor, wood, tile }: as world.mats, wet or dry by the lake. */
export function townMats(shared, uni) {
  const M = (o, w) => wetten(sedimentMaterial(shared, o), uni, w), ARCH = { row: ROW.ARCH, dust: 0.16, glow: 0.32, lam: 90, wobble: 0.22, grain: 0.7 };
  return {
    ground: M({ row: ROW.STONE, dust: 0.16, mask: 0.6, lam: 40, wobble: 5.0, ripple: 1, varnish: 0.9 }, { plates: true }),
    stone: M({ row: ROW.STONE, dust: 0.36, lam: 46, varnish: 0.7 }),
    arch: M(ARCH), archCut: M(ARCH, { cut: true }),
    floor: M({ row: ROW.FLOOR, dust: 0.0, glow: 0.28, lam: 60, wobble: 0.3, grain: 0.7 }, { plates: true }),
  };
}
