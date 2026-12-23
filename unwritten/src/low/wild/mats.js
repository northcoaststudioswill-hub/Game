// The sediment material (world/sedimentMaterial.js) for what grows and what moves here. Two changes to it:
//
//  - Any of the atlas's rows in one mesh (clay, wood, leaf, stone in one draw): a part of row r carries its layer
//    coordinate as r * 512 + h (rowed()).
//  - moving: its beds and grain keep to the thing as it goes, instead of the thing passing through the world's.
//    growing: each plant comes up out of the ground as he nears it, at its own distance, and gusts cross the stands
//    in waves instead of taking every stem at once.
//  - drawn from both sides, a face is lit by its own normal whichever side is seen (a blade's back is as bright as its
//    front; a mirrored half is lit like the other). moving: aSed.z bleaches (0 fired or bound .. 1 the dust's colour).
// Every replacement is of one known line; if that line ever changes, the plain sediment look is what is left.

import * as THREE from 'three';
import { sedimentMaterial } from '../../world/sedimentMaterial.js';

export const rowed = (row, h) => row * 512 + h;

function patch(mat, key, shared, fv, uniforms = {}, flat = false) {
  const base = mat.onBeforeCompile, rows = [0, 1, 2, 3, 4].map((r) => new THREE.Vector3(shared.strata.rowParams[r].x, shared.strata.rowParams[r].y, (r + 0.5) / 5));
  mat.onBeforeCompile = (sh) => {
    base(sh); Object.assign(sh.uniforms, uniforms, { uRows: { value: rows } });
    sh.fragmentShader = sh.fragmentShader
      .replace('varying vec3 vSed; varying vec3 vWPos;', 'uniform vec3 uRows[5]; varying vec3 vSed; varying vec3 vWPos;')
      .replace('vec4 lay = texture2D(uAtlas, vec2((sedH - uRow.x) / uRow.y, uRow.z));', `float rid = floor((vSed.x + 64.0) / 512.0); vec3 rw = uRows[int(clamp(rid, 0.0, 4.0))];
        vec4 lay = texture2D(uAtlas, vec2((sedH - rid * 512.0 - rw.x) / rw.y, rw.z));`)
      .replace('#include <normal_fragment_begin>', flat ? '#include <normal_fragment_begin>\nnormal = normalize(vNormal);' : '#include <normal_fragment_begin>');
    sh.vertexShader = fv(sh.vertexShader);
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function movingMat(shared, opts = {}) {
  return patch(sedimentMaterial(shared, { dust: 0.3, mask: 1, lam: 60, wobble: 0.08, grain: 1, ...opts }), opts.side === THREE.DoubleSide ? 'low-moving2' : 'low-moving', shared, (v) => v
    .replace('vSed.x += fract(sedOrigin.x * 0.371 + sedOrigin.z * 0.213) * 3.0;', 'vSed.x += float(gl_InstanceID % 5) * 0.23;')
    .replace('vWPos = (sedM * vec4(transformed, 1.0)).xyz;', 'vWPos = transformed + vec3(float(gl_InstanceID % 64) * 3.1, 0.0, 0.0);'), {}, opts.side === THREE.DoubleSide);
}

/** far: the furthest any of them is seen; each fades in between about half of that and all of it. */
export function growingMat(shared, far, opts = {}) {
  return patch(sedimentMaterial(shared, { dust: 0, lam: 0, wobble: 0, sway: 0.08, side: THREE.DoubleSide, grain: 0.5, ...opts }), 'low-growing', shared, (v) => v
    .replace('uniform float uGust;', 'uniform float uGust; uniform float uFar;')
    .replace('vSed.x += fract(sedOrigin.x * 0.371 + sedOrigin.z * 0.213) * 3.0;', 'vSed.y *= 0.82 + 0.3 * fract(sedOrigin.x * 3.71 + sedOrigin.z * 2.13);')
    .replace(/float gustLean = uGust[^;]*;/, `float crest = 0.5 + 0.5 * sin(dot(sedOrigin.xz, vec2(0.97, 0.243)) * 0.21 - uTime * 2.3 + sin(sedOrigin.z * 0.07) * 1.5);
          float gustLean = uGust * uSedB.w * aSed.z * (0.9 + 2.6 * crest * crest + 0.5 * sin(uTime * 5.1 + ph * 2.1));`)
    .replace('vWPos = (sedM * vec4(transformed, 1.0)).xyz;', `float fr = uFar * (0.5 + 0.5 * fract(sin(dot(sedOrigin.xz, vec2(12.9, 78.2))) * 437.58));
        transformed *= 1.0 - smoothstep(fr * 0.8, fr, distance(sedOrigin.xz, uPlayer.xz));
        vWPos = (sedM * vec4(transformed, 1.0)).xyz;`), { uFar: { value: far } }, true);
}

/** Only the first n() instances (the nearest: whoever fills it puts them first) are drawn into the shadow map. */
export function shadowNearest(m, n) { let all = 0; m.onBeforeShadow = () => { all = m.count; m.count = Math.min(all, n()); }; m.onAfterShadow = () => { m.count = all; }; }
