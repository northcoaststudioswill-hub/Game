// Sedimentary Reality — shading.
// A lit (Lambert) material whose albedo is read from the strata atlas using the
// per-vertex layer coordinate written by stratify(). The shader adds what the
// mesh cannot carry: fine laminations inside beds, creases at bedding planes,
// irregular band edges, grain, dust on upward faces and optional mineral glow.
// It stays inside three.js' lighting, shadow and fog pipeline.

import * as THREE from 'three';
import { makeRng } from '../core/math.js';

function makeNoiseTexture(size = 128, seed = 11) {
  const r = makeRng(seed);
  const data = new Uint8Array(size * size * 4);
  for (let c = 0; c < 4; c++) {
    // two tiling octaves of value noise per channel
    const g1 = 16 << (c % 2), g2 = g1 * 4;
    const a = Float32Array.from({ length: g1 * g1 }, () => r()), b = Float32Array.from({ length: g2 * g2 }, () => r());
    const sample = (grid, n, x, y) => {
      const fx = x * n, fy = y * n, ix = Math.floor(fx), iy = Math.floor(fy);
      let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const i0 = ix % n, i1 = (ix + 1) % n, j0 = iy % n, j1 = (iy + 1) % n;
      const v00 = grid[j0 * n + i0], v10 = grid[j0 * n + i1], v01 = grid[j1 * n + i0], v11 = grid[j1 * n + i1];
      return v00 + (v10 - v00) * tx + (v01 - v00) * ty + (v00 - v10 - v01 + v11) * tx * ty;
    };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = 0.65 * sample(a, g1, x / size, y / size) + 0.35 * sample(b, g2, x / size, y / size);
      data[(y * size + x) * 4 + c] = Math.round(v * 255);
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Uniforms shared by every sediment material in the world (one atlas, one noise texture). */
export function createSedimentShared(strata) {
  return {
    strata,
    uAtlas: { value: strata.texture },
    uNoise: { value: makeNoiseTexture() },
    uWobble: { value: 0.05 },
    uLam: { value: 1 },
    uDust: { value: strata.colors.sand.clone() },
    uGlowColor: { value: new THREE.Color('#6fc4b8') },
    uGlow: { value: 1 },
    uHazeColor: { value: new THREE.Color('#d9d2bd') },
    uTime: { value: 0 },
    uPlayer: { value: new THREE.Vector4(0, -99, 0, 0) },
  };
}

const ROWS = 5;

/**
 * opts: row, tint (Color), dust (0..1 dust on upward faces), mask (0..1 strength of aSed.z lightening),
 *       glow (emissive strength of marker beds), haze (0..1 manual aerial perspective, disables scene fog),
 *       lam (lamination frequency per metre), wobble (scale of band-edge irregularity), side,
 *       sway (metres of wind motion, weighted by aSed.z; also lets the player brush instanced plants aside)
 */
export function sedimentMaterial(shared, opts = {}) {
  const row = opts.row ?? 0;
  const mat = new THREE.MeshLambertMaterial({ side: opts.side ?? THREE.FrontSide, fog: !(opts.haze > 0) });
  const u = {
    uAtlas: shared.uAtlas, uNoise: shared.uNoise, uWobbleG: shared.uWobble, uLamG: shared.uLam, uDust: shared.uDust,
    uGlowColor: shared.uGlowColor, uGlowG: shared.uGlow, uHazeColor: shared.uHazeColor,
    uRow: { value: new THREE.Vector3(shared.strata.rowParams[row].x, shared.strata.rowParams[row].y, (row + 0.5) / ROWS) },
    uTint: { value: opts.tint ? opts.tint.clone() : new THREE.Color(1, 1, 1) },
    uSedA: { value: new THREE.Vector4(opts.dust ?? 0.25, opts.mask ?? 0, opts.glow ?? 0, opts.haze ?? 0) },
    uSedB: { value: new THREE.Vector4(opts.lam ?? 46, opts.wobble ?? 1, opts.grain ?? 1, opts.sway ?? 0) },
    uTime: shared.uTime, uPlayer: shared.uPlayer,
    uRipple: { value: opts.ripple ?? 0 },
  };
  mat.userData.sed = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aSed;\nvarying vec3 vSed;\nvarying vec3 vWPos;\nvarying float vWNy;\nuniform vec4 uSedB; uniform float uTime; uniform vec4 uPlayer;')
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        #ifdef USE_INSTANCING
          vWNy = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal).y;
        #else
          vWNy = normalize(mat3(modelMatrix) * objectNormal).y;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSed = aSed;
        #ifdef USE_INSTANCING
          vec3 sedOrigin = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          vSed.x += fract(sedOrigin.x * 0.371 + sedOrigin.z * 0.213) * 3.0;
          mat4 sedM = modelMatrix * instanceMatrix;
        #else
          vec3 sedOrigin = position;
          mat4 sedM = modelMatrix;
        #endif
        if (uSedB.w > 0.0) {
          float ph = sedOrigin.x * 0.61 + sedOrigin.z * 0.47;
          vec3 wind = vec3(sin(uTime * 1.25 + ph) + 0.5 * sin(uTime * 2.9 + ph * 1.7), 0.0, cos(uTime * 1.05 + ph * 1.3)) * uSedB.w * aSed.z;
          #ifdef USE_INSTANCING
            vec3 wp0 = (sedM * vec4(transformed, 1.0)).xyz;
            vec2 away = wp0.xz - uPlayer.xz; float ad = length(away) + 1e-4;
            float push = (1.0 - smoothstep(0.25, 1.0, ad)) * step(abs(wp0.y - uPlayer.y - 0.4), 1.2) * aSed.z;
            wind.xz += away / ad * push * 0.34; wind.y -= push * 0.12;
            transformed += transpose(mat3(instanceMatrix)) * wind / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
          #else
            transformed += wind;
          #endif
        }
        vWPos = (sedM * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uAtlas; uniform sampler2D uNoise;
        uniform float uWobbleG; uniform float uLamG; uniform float uGlowG;
        uniform vec3 uDust; uniform vec3 uGlowColor; uniform vec3 uHazeColor; uniform vec3 uRow; uniform vec3 uTint;
        uniform vec4 uSedA; uniform vec4 uSedB; uniform float uRipple;
        varying vec3 vSed; varying vec3 vWPos; varying float vWNy;
        float sedGlow = 0.0;`)
      .replace('#include <color_fragment>', `
        vec3 nA = texture2D(uNoise, vWPos.xz * 0.045 + vWPos.y * 0.031).rgb;
        vec3 nB = texture2D(uNoise, vWPos.xz * 0.47 + vWPos.yy * vec2(0.37, 0.53)).rgb;
        float sedH = vSed.x + ((nA.r - 0.5) * 0.9 + (nB.g - 0.5) * 0.35) * uWobbleG * uSedB.y;
        vec4 lay = texture2D(uAtlas, vec2((sedH - uRow.x) / uRow.y, uRow.z));
        sedGlow = step(0.5, lay.a);
        float crease = clamp((lay.a - sedGlow * 0.502) * 2.125, 0.0, 1.0);
        vec3 sedCol = lay.rgb;
        float lam = sin(sedH * uSedB.x + nA.g * 7.0) * 0.5 + 0.5;
        float lamFade = clamp(1.6 - fwidth(sedH) * uSedB.x * 0.55, 0.0, 1.0);
        sedCol *= 1.0 - 0.13 * uLamG * lamFade * lam * lam * (0.4 + nB.r);
        sedCol *= mix(0.55, 1.0, crease);
        sedCol *= mix(0.46, 1.10, vSed.y);
        sedCol *= 1.0 + (nB.b - 0.5) * 0.16 * uSedB.z;
        sedCol = mix(sedCol, uDust * (0.92 + 0.12 * nB.g), vSed.z * uSedA.y);
        float upF = smoothstep(0.72, 0.97, vWNy);
        sedCol = mix(sedCol, mix(sedCol, uDust, 0.62), upF * uSedA.x * (0.55 + 0.9 * nA.b));
        if (uRipple > 0.0) {
          // wind ripples in the sand: drawn the way the body is drawn, as contour lines that follow the ground.
          // Long gentle stoss side, short steep lee side; patchy, gone on worn paths and on slopes.
          vec2 q = vWPos.xz;
          float warp = (nA.r - 0.5) * 2.6 + (nB.r - 0.5) * 0.30;
          float ph = dot(q, vec2(0.83, 0.55)) * 33.0 + warp * 7.0;
          float s = fract(ph / 6.2832);
          float prof = smoothstep(0.0, 0.78, s) * smoothstep(1.0, 0.86, s);
          float fadeR = clamp(1.6 - fwidth(ph) * 0.55, 0.0, 1.0);
          float patchR = smoothstep(0.30, 0.62, nA.b) * smoothstep(0.86, 0.97, vWNy);
          float amt = uRipple * fadeR * patchR * (1.0 - 0.85 * vSed.z);
          sedCol *= 1.0 + (prof - 0.55) * 0.22 * amt;
          // a fine darker line in each trough, like a lamella seen edge on
          sedCol *= 1.0 - 0.10 * amt * smoothstep(0.93, 0.995, s);
        }
        diffuseColor.rgb = sedCol * uTint;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * sedGlow * uSedA.z * uGlowG;')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeColor, uSedA.w);\n#include <tonemapping_fragment>');
  };
  mat.customProgramCacheKey = () => 'sediment';
  return mat;
}
