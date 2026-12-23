// What the town is drawn with: the valley's own sediment shading (world/sedimentMaterial.js) with the lake added to
// it. Everything in the bowl knows how high the water stands: under it the light goes green with depth and moves in
// nets; just out of it the stone is dark and shines; it dries from the top down, slower than the water falls; and a
// pale line stays at the height the lake stood at, with fainter ones under it.
//
//   uTown   (the water's height now, the height below which things are still wet, the full lake's height, time)
//   uTownB  (how much of the day's light there is 0..1, how clear the green skin has dried 0..1, the court's own water, -)

import * as THREE from 'three';
import { ROW } from '../../../world/strata.js';
import { sedimentMaterial } from '../../../world/sedimentMaterial.js';
import { LAKE } from '../../plan.js';

export const UNI = () => ({ uTown: { value: new THREE.Vector4(LAKE.full, LAKE.full, LAKE.full, 0) }, uTownB: { value: new THREE.Vector4(1, 0, 0, 0) } });

const HEAD = 'uniform vec4 uTown; uniform vec4 uTownB; float townWet = 0.0;\n';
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
    sedCol = mix(sedCol, green * (0.75 + 0.5 * nB.b), skin * mix(0.50, 0.26, dryK));
    float up = smoothstep(0.7, 0.96, vWNy);
    sedCol = mix(sedCol, vec3(0.42, 0.37, 0.29) * (0.8 + 0.4 * nB.r), under * up * 0.30 * smoothstep(0.35, 0.65, nA.r));
    sedCol = mix(sedCol, vec3(0.80, 0.77, 0.66), clamp(crust * 0.75 + lines * 0.5, 0.0, 1.0) * mix(0.35, 1.0, side) * (0.45 + 0.8 * nB.b));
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
const SHEEN = `#include <emissivemap_fragment>
  if (townWet > 0.01) {
    vec3 tv = normalize(vViewPosition); float tf = pow(1.0 - max(dot(normal, tv), 0.0), 3.0);
    float puddle = smoothstep(0.5, 0.62, texture2D(uNoise, vWPos.xz * 0.06 + 0.2).b) * smoothstep(0.9, 0.99, vWNy);
    totalEmissiveRadiance += vec3(0.62, 0.70, 0.66) * (0.05 + 0.55 * tf) * (0.30 + 0.75 * puddle) * townWet * (0.06 + 0.94 * uTownB.x) * 0.5;
    #if NUM_DIR_LIGHTS > 0
      totalEmissiveRadiance += directionalLights[0].color * pow(max(dot(reflect(-directionalLights[0].direction, normal), tv), 0.0), 34.0) * townWet * 0.05;
    #endif
  }`;

function wetten(mat, uni, side) {
  const was = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    was(sh, r); sh.uniforms.uTown = uni.uTown; sh.uniforms.uTownB = uni.uTownB;
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSed; varying vec3 vWPos;', HEAD + 'varying vec3 vSed; varying vec3 vWPos;')
      .replace('diffuseColor.rgb = sedCol * uTint;', BODY + '\n diffuseColor.rgb = sedCol * uTint;')
      .replace('#include <emissivemap_fragment>', SHEEN);
  };
  mat.customProgramCacheKey = () => 'sediment-town'; void side;
  return mat;
}
/** { ground, stone, arch, floor, wood, tile }: as world.mats, wet or dry by the lake. */
export function townMats(shared, uni) {
  const M = (o) => wetten(sedimentMaterial(shared, o), uni);
  return {
    ground: M({ row: ROW.STONE, dust: 0.16, mask: 0.6, lam: 40, wobble: 5.0, ripple: 1, varnish: 0.9 }),
    stone: M({ row: ROW.STONE, dust: 0.36, lam: 46, varnish: 0.7 }),
    arch: M({ row: ROW.ARCH, dust: 0.16, glow: 0.32, lam: 90, wobble: 0.22, grain: 0.7 }),
    floor: M({ row: ROW.FLOOR, dust: 0.0, glow: 0.28, lam: 60, wobble: 0.3, grain: 0.7 }),
  };
}
