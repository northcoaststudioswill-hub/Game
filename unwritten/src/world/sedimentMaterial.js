// Sedimentary Reality — shading.
// A lit (Lambert) material whose albedo is read from the strata atlas using the
// per-vertex layer coordinate written by stratify(). The shader adds what the
// mesh cannot carry: fine laminations inside beds, creases at bedding planes,
// irregular band edges, grain, dust on upward faces and optional mineral glow.
// It stays inside three.js' lighting, shadow and fog pipeline.

import * as THREE from 'three';
import { makeRng } from '../core/math.js';
import { closeUniforms, CLOSE, CLOSE_HEAD } from './close.js';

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
    uGust: { value: 0 },   // the valley wind's gusts down Kolu's Way (gameplay/way.js): plants out east lean with them
    uCloud: { value: 0 },  // how hard the high cloud's shadows lie on the far country (day, and the sun well up)
  };
}

const ROWS = 5;

/**
 * opts: row, tint (Color), dust (0..1 dust on upward faces), mask (0..1 strength of aSed.z lightening),
 *       glow (emissive strength of marker beds), haze (0..1 manual aerial perspective, disables scene fog),
 *       lam (lamination frequency per metre), wobble (scale of band-edge irregularity), side,
 *       cloud (true: the high cloud's shadows drift over it; only the far country has them)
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
    uTime: shared.uTime, uPlayer: shared.uPlayer, uGust: shared.uGust || { value: 0 },
    uRipple: { value: opts.ripple ?? 0 },
    uVarnish: { value: opts.varnish ?? 0 },
    uCloud: shared.uCloud || { value: 0 },
    ...closeUniforms(opts.close ?? (opts.haze > 0 || opts.sway > 0 || opts.cloud ? 0 : 1)),
  };
  mat.userData.sed = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aSed;\nvarying vec3 vSed;\nvarying vec3 vWPos;\nvarying float vWNy;\nuniform vec4 uSedB; uniform float uTime; uniform vec4 uPlayer; uniform float uGust;')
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
          // out on the Way a gust lays everything over eastward, down the shelves, and lets it spring back
          float gustLean = uGust * smoothstep(38.0, 50.0, sedOrigin.x) * uSedB.w * aSed.z * (2.0 + 0.7 * sin(uTime * 3.3 + ph * 2.1));
          wind.x += gustLean; wind.y -= gustLean * 0.18;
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
        uniform vec4 uSedA; uniform vec4 uSedB; uniform float uRipple; uniform float uVarnish;
        varying vec3 vSed; varying vec3 vWPos; varying float vWNy;
        ${CLOSE_HEAD}
        float sedGlow = 0.0; float sedPan = 0.0; float sedPast = 0.0;
        float sedHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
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
          // ---- the ground, as WORLD.md has it
          // the last line: "The writing ends at this line. Past it nothing has been laid down: no beds."
          // A ruled line cut across the valley by the boundary stone; past it the beds fade out of the
          // ground and only faint guide lines are left, ruled for writing that never came.
          float lineZ = -41.6 + sin(vWPos.x * 0.21) * 0.22 + (nB.r - 0.5) * 0.06;
          sedPast = smoothstep(lineZ, lineZ - 10.0, vWPos.z);
          float dl = abs(vWPos.z - lineZ), fl = fwidth(vWPos.z);
          float cut = 1.0 - smoothstep(0.025 + fl, 0.06 + fl * 1.5, dl);
          float lipL = (1.0 - smoothstep(0.06, 0.14, dl)) * (1.0 - cut);
          // Rhu-Liri, the Long Voice: its banks stay dark and damp a hand above the water
          float wet = 1.0 - smoothstep(0.66, 1.06 + (nA.g - 0.5) * 0.3, vWPos.y);
          // clay pans: low flat ground the water leaves, dried and split into plates (the same clay Hann digs);
          // patches on Dunu's basin floor; and the trodden ground round Hann's pit on the Shelf
          float flatG = smoothstep(0.93, 0.985, vWNy);
          float rag = texture2D(uNoise, vWPos.xz * 0.13 + 0.37).g;                       // ragged pan edges
          sedPan = flatG * smoothstep(0.8, 0.95, vWPos.y) * (1.0 - smoothstep(1.25, 1.55, vWPos.y)) * smoothstep(0.5, 0.62, nA.b * 0.7 + rag * 0.3);
          sedPan = max(sedPan, flatG * smoothstep(0.72, 0.8, nA.g * 0.75 + rag * 0.25) * (1.0 - smoothstep(2.2, 2.6, vWPos.y)) * (1.0 - smoothstep(-20.0, -30.0, vWPos.z)) * 0.85);
          sedPan = max(sedPan, flatG * (1.0 - smoothstep(1.2, 2.1 + rag * 0.6, length((vWPos.xz - vec2(9.2, 26.3)) * vec2(0.85, 1.0)))));
          sedPan *= (1.0 - vSed.z) * (1.0 - sedPast);
          if (sedPan > 0.01) {
            vec2 cp = vWPos.xz * 2.3 + (nA.rg - 0.5) * 1.4 + (nB.rg - 0.5) * 0.18, ci = floor(cp), cf = fract(cp);
            float f1 = 8.0, f2 = 8.0;
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j)), o = vec2(sedHash(ci + g), sedHash(ci + g + 17.31)) * 0.8 + 0.1;
              float d = length(g + o - cf);
              if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
            }
            float edge = f2 - f1, fc = clamp(1.5 - fwidth(cp.x) * 2.5, 0.0, 1.0);
            float crack = (1.0 - smoothstep(0.018, 0.05 + 0.04 * nB.r, edge)) * fc;
            float curl = smoothstep(0.05, 0.12, edge) * (1.0 - smoothstep(0.12, 0.26, edge)) * fc;
            vec3 clay = mix(sedCol, uDust * vec3(1.05, 0.9, 0.8), 0.55) * (0.96 + 0.08 * nB.b);
            sedCol = mix(sedCol, clay * (1.0 + 0.07 * curl), sedPan);
            sedCol *= 1.0 - 0.38 * crack * sedPan;
          }
          sedCol = mix(sedCol, mix(vec3(dot(sedCol, vec3(0.333))), sedCol, 1.25) * 0.64, wet * (1.0 - sedPan * 0.5));
          // past the line: the beds drain out of the ground
          float rule = fract((vWPos.z - lineZ) / 1.7), fr = fwidth((vWPos.z - lineZ) / 1.7);
          float ruled = (1.0 - smoothstep(fr * 0.7, fr * 1.8, min(rule, 1.0 - rule))) * clamp(1.4 - fr * 4.0, 0.0, 1.0);
          sedCol = mix(sedCol, uDust * (1.06 + 0.04 * nB.g), sedPast * 0.62);
          sedCol *= 1.0 - 0.09 * ruled * sedPast;
          sedCol *= (1.0 - 0.55 * cut) * (1.0 + 0.1 * lipL);
        }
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
          float amt = uRipple * fadeR * patchR * (1.0 - 0.85 * vSed.z) * (1.0 - sedPan) * (1.0 - sedPast);
          sedCol *= 1.0 + (prof - 0.55) * 0.22 * amt;
          // a fine darker line in each trough, like a lamella seen edge on
          sedCol *= 1.0 - 0.10 * amt * smoothstep(0.93, 0.995, s);
        }
        if (uVarnish > 0.0) {
          // desert varnish: dark streaks down the steep faces, the stain of a long time (every layer is one)
          float steep = 1.0 - smoothstep(0.2, 0.55, abs(vWNy));
          float st = texture2D(uNoise, vec2(vWPos.x * 0.23 + vWPos.z * 0.19, vWPos.y * 0.016)).g * 0.7
                   + texture2D(uNoise, vec2(vWPos.x * 0.83 + vWPos.z * 0.71, vWPos.y * 0.045)).r * 0.3;
          float vv = smoothstep(0.55, 0.8, st) * steep * uVarnish;
          sedCol = mix(sedCol, sedCol * vec3(0.56, 0.48, 0.43), vv * 0.5);
        }
${CLOSE}
        diffuseColor.rgb = sedCol * uTint;`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  if (uClose > 0.0) normal = normalize(normal - mat3(viewMatrix) * closeN);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlowColor * sedGlow * uSedA.z * uGlowG;
        #if NUM_DIR_LIGHTS > 0
        if (uRipple > 0.0) {
          // mica: flakes in the sand that catch the sun as you move (Mica, "a flake that catches the light",
          // was born by the stream: thickest there)
          vec2 gp = vWPos.xz * 13.0, gi = floor(gp);
          float dens = mix(0.03, 0.11, 1.0 - smoothstep(0.9, 2.2, vWPos.y)) * smoothstep(0.86, 0.97, vWNy) * (1.0 - 0.7 * vSed.z) * (1.0 - sedPan) * (1.0 - sedPast);
          if (sedHash(gi) < dens) {
            vec2 off = vec2(sedHash(gi + 3.1), sedHash(gi + 7.7)) * 0.6 + 0.2;
            float dd = length(fract(gp) - off);
            vec3 fn = normalize(mat3(viewMatrix) * normalize(vec3(sedHash(gi + 11.0) - 0.5, 1.3, sedHash(gi + 5.0) - 0.5)));
            float sp = pow(max(dot(reflect(-directionalLights[0].direction, fn), normalize(vViewPosition)), 0.0), 80.0);
            float fg = clamp(1.6 - fwidth(gp.x) * 2.2, 0.0, 1.0);
            totalEmissiveRadiance += vec3(1.0, 0.95, 0.85) * sp * (1.0 - smoothstep(0.09, 0.21, dd)) * fg * 6.5;
          }
        }
        #endif`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeColor, uSedA.w);\n#include <tonemapping_fragment>');
    if (opts.cloud) {
      // the high cloud's shadows: broad soft patches drifting slowly east over the far country, taking the
      // sun off it (not the sky's light). Kept off the valley and the foot of its walls, where the near ground
      // takes over and has none.
      sh.fragmentShader = sh.fragmentShader
        .replace('varying vec3 vSed; varying vec3 vWPos;', 'uniform float uTime; uniform float uCloud;\n        varying vec3 vSed; varying vec3 vWPos;')
        .replace('vec3 outgoingLight =', `if (uCloud > 0.001) {
          vec2 cq = (vWPos.xz - vec2(uTime * 4.2, uTime * 0.9)) * 0.00042;
          float cn = texture2D(uNoise, cq).r * 0.82 + texture2D(uNoise, cq * 2.1 + 0.31).g * 0.18;
          vec2 cb = max(abs(vWPos.xz - vec2(22.0, 0.0)) - vec2(104.0, 66.0), 0.0);
          float cs = smoothstep(0.56, 0.68, cn) * smoothstep(6.0, 40.0, length(cb));
          reflectedLight.directDiffuse *= 1.0 - 0.62 * uCloud * cs;
        }
        vec3 outgoingLight =`);
    }
  };
  mat.customProgramCacheKey = () => opts.cloud ? 'sediment-cloud' : 'sediment';
  return mat;
}
