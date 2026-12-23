// The Low Country's ground and rock, seen from where he stands. The valley's sediment shading (world/sedimentMaterial.js)
// is made to be seen across a landscape; within some twenty metres it is flat colour. detail() adds to a material of that
// kind what dry country has underfoot, and only near the camera (a branch: nothing is sampled past NEAR):
//
//   on the level   a grain in the sand; stones standing out of it, thick where aGrd.y says; clay split in plates (aGrd.x);
//                  a step where one bed gives way to the next, lit or in shade as it faces; ripples with a lit and a dark side
//   on the steep   the thin beds of the rock itself standing in and out, its joints, pits and flakes
//
// Sand lying on or against things is ground too, whatever mesh it is part of: aSed.z of 2 and more says so (2 the ground's
// own colour, 3 blown sand, on the roads and the traces up to 4: thinning away to nothing), and it is shaded as the land is, so it runs into it with no edge (asGround()).
//
// aGrd (land.js, four bytes a vertex: pan, lag, and two to spare) is nothing where a mesh has none. Two things the
// valley's shader does by its own map are put right for this country: its last line is the Blank's, and no mica.
// Every replacement is of one known line; if that line ever changes, the plain sediment look is what is left.

import * as THREE from 'three';
import { ROW } from '../../world/strata.js';
import { sedimentMaterial } from '../../world/sedimentMaterial.js';
import { tiles } from './tex.js';

const HEAD = `
  uniform sampler2D uGrit; uniform sampler2D uPan; uniform sampler2D uRock; varying vec4 vGrd; varying vec3 vWN; vec3 lowN = vec3(0.0);`;
const BODY = `
  {
    float dist = length(vViewPosition), flatK = smoothstep(0.62, 0.86, vWNy);
    float pan = smoothstep(0.42, 0.5, vGrd.x + (nB.g - 0.5) * 0.5 + (nA.r - 0.5) * 0.3) * flatK * (1.0 - vSed.z);
    // bleached ground, where salt or old water came up, and ground gone dark with standing: patches with an edge to them
    float bl = smoothstep(0.605, 0.63, nA.r * 0.62 + nB.r * 0.2 + nA.b * 0.2) * flatK, dk = smoothstep(0.6, 0.625, nA.g * 0.66 + nB.b * 0.17 + nA.r * 0.17) * flatK * (1.0 - bl);
    sedCol = mix(sedCol, uDust * 0.8, bl * 0.34 * (1.0 - pan)); sedCol *= 1.0 - 0.17 * dk * (1.0 - pan);
    vec3 clay = mix(sedCol, uDust * vec3(0.86, 0.75, 0.66), 0.6); sedCol = mix(sedCol, clay, pan);
    float near = 1.0 - smoothstep(13.0, 27.0, dist);
    if (near > 0.0) {
      vec2 q = vWPos.xz, qx = dFdx(q), qy = dFdy(q);
      if (flatK > 0.01) {
        float n1 = near * flatK, close = 1.0 - smoothstep(4.0, 11.0, dist);
        // the step from one bed to the next: the edge of the upper one broken off, and what broke off lying under it
        vec4 up = texture2D(uAtlas, vec2((sedH + 0.05 - uRow.x) / uRow.y, uRow.z)); float upC = clamp((up.a - step(0.5, up.a) * 0.502) * 2.125, 0.0, 1.0);
        float sl = clamp(length(vWN.xz) * 9.0, 0.0, 1.0), lip = (1.0 - crease) * sl * (1.0 - vSed.z) * (1.0 - pan);
        lowN.xz += normalize(vWN.xz + 1e-5) * lip * 0.9 * n1; sedCol *= 1.0 - 0.2 * lip * n1; sedCol *= 1.0 + 0.14 * (1.0 - upC) * (1.0 - lip) * sl * n1;
        // sand
        float g1 = textureGrad(uPan, q * 1.7, qx * 1.7, qy * 1.7).a - 0.5, g2 = textureGrad(uPan, q.yx * 0.43, qx.yx * 0.43, qy.yx * 0.43).a - 0.5;
        sedCol *= 1.0 + n1 * (0.34 * g1 * (0.4 + 0.6 * close) + 0.2 * g2); lowN.xz += vec2(g1, g2) * 0.22 * n1 * close;
        // clay
        if (pan > 0.01) {
          vec2 cs = vec2(0.36), cq = q * cs + (nA.rg - 0.5) * 0.12; vec4 cr = textureGrad(uPan, cq, qx * cs, qy * cs);
          sedCol *= 1.0 - 0.58 * cr.b * pan * n1; lowN.xz += (cr.rg - 0.502) * 1.5 * pan * n1;
        }
        // stones
        float dens = clamp(vGrd.y + 0.55 * (1.0 - upC) * sl + 0.35 * lip + (nB.b - 0.5) * 0.5 + (nA.g - 0.5) * 0.3 + 0.12, 0.0, 1.0) * (1.0 - vSed.z * 0.8) * (1.0 - 0.8 * pan);
        if (dens > 0.05) {
          vec2 gs = vec2(0.64); vec4 pe = textureGrad(uGrit, q * gs + nA.br * 0.05, qx * gs, qy * gs); float th = 1.0 - 0.9 * dens, st = smoothstep(th, th + 0.09, pe.a) * n1;
          // (a stone is a piece of some bed: its colour is read from the column a little above or below)
          vec3 sc = texture2D(uAtlas, vec2((floor(sedH) + 0.35 + (floor(pe.b * 9.0) - 4.0) * 0.83 - uRow.x) / uRow.y, uRow.z)).rgb;
          sc = mix(vec3(dot(sc, vec3(0.333))), sc, 0.8) * (0.55 + 0.42 * pe.b) * mix(0.9, 1.1, nB.r);
          float foot = smoothstep(th - 0.2, th, pe.a) * (1.0 - st / max(n1, 1e-3)) * n1; sedCol *= 1.0 - 0.16 * foot;
          sedCol = mix(sedCol, sc, st * 0.88); lowN.xz = mix(lowN.xz, (pe.rg - 0.502) * 1.9, st);
        }
      }
      if (flatK < 0.99) {
        // the face: which way it runs, from the triangle itself, so the beds never slide along it
        float n2 = near * (1.0 - flatK); vec3 fn = cross(dFdx(vWPos), dFdy(vWPos)); bool ax = abs(fn.x) > abs(fn.z);
        vec2 rs = vec2(0.34, 0.5), rq = vec2(ax ? q.y : q.x, sedH - nB.g * 0.02) * rs, rx = vec2(ax ? qx.y : qx.x, dFdx(vSed.x)) * rs, ry = vec2(ax ? qy.y : qy.x, dFdy(vSed.x)) * rs;
        vec4 ro = textureGrad(uRock, rq, rx, ry), rf = textureGrad(uRock, rq * 3.1 + 0.37, rx * 3.1, ry * 3.1);
        float fine = 1.0 - smoothstep(5.0, 12.0, dist);
        sedCol *= (1.0 - 0.5 * ro.b * n2) * (1.0 - 0.28 * rf.b * n2 * fine) * (1.0 + (ro.a - 0.5) * 0.3 * n2);
        vec2 rd = (ro.rg - 0.502) * 1.35 + (rf.rg - 0.502) * 0.6 * fine; vec3 al = ax ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
        lowN += (al * rd.x + vec3(0.0, 1.0, 0.0) * rd.y) * n2;
      }
    }
  }
  diffuseColor.rgb = sedCol * mix(uTint, vec3(1.0), sedG);`;

const asGround = (f) => f.replace(/vSed\.z/g, 'sedZ')
  .replace('float sedGlow = 0.0;', 'float sedGlow = 0.0; float sedZ = 0.0; float sedG = 0.0;')
  .replace('vec3 nA = texture2D(uNoise', 'sedG = step(1.5, vSed.w0); sedZ = clamp(vSed.w0 - 2.0 * sedG, 0.0, 1.0);\n vec3 nA = texture2D(uNoise').replace(/vSed\.w0/g, 'vSed.z')
  .replace('* uWobbleG * uSedB.y;', '* uWobbleG * mix(uSedB.y, 5.0, sedG);').replace(/uRipple > 0\.0/g, 'uRipple + sedG > 0.0').replace('float amt = uRipple *', 'float amt = max(uRipple, sedG) *').replace('upF * uSedA.x *', 'upF * mix(uSedA.x, 0.16, sedG) *');

/** Gives a sediment material (or one already turned another way) the near detail. rowed: its meshes carry any of the
 *  atlas's rows, as r * 512 + h (wild/mats.js rowed). */
export function detail(mat, { rowed = false, rows = null } = {}) {
  if (mat.userData.lowDetail) return mat; mat.userData.lowDetail = true; if (mat.userData.sed) mat.userData.sed.uClose.value = 0;      // (its own, instead: world/close.js)
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey.call(mat), T = tiles();
  mat.onBeforeCompile = (sh, r) => {
    base.call(mat, sh, r); sh.uniforms.uGrit = { value: T.grit }; sh.uniforms.uPan = { value: T.pan }; sh.uniforms.uRock = { value: T.rock };
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 aSed;', 'attribute vec3 aSed; attribute vec4 aGrd; varying vec4 vGrd; varying vec3 vWN;')
      .replace('vSed = aSed;', 'vSed = aSed; vGrd = aGrd; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('varying vec3 vSed; varying vec3 vWPos;', `${HEAD}${rowed ? ' uniform vec3 uRows[5];' : ''} varying vec3 vSed; varying vec3 vWPos;`)
      .replace('float lineZ = -41.6 + sin(vWPos.x * 0.21) * 0.22 + (nB.r - 0.5) * 0.06;', 'float lineZ = -88.0 + sin(vWPos.x * 0.045) * 3.2 + (nB.r - 0.5) * 0.06 - 300.0 * (1.0 - smoothstep(520.0, 560.0, vWPos.x) * smoothstep(905.0, 870.0, vWPos.x));')
      .replace('float cut = 1.0 -', 'float cut = 0.0 * dl; float cut0 = 1.0 -')
      .replace('sedCol *= 1.0 + (prof - 0.55) * 0.22 * amt;', 'sedCol *= 1.0 + (prof - 0.55) * 0.2 * amt; { float rn = 1.0 - smoothstep(9.0, 26.0, length(vViewPosition)); lowN.xz += vec2(0.83, 0.55) * (s < 0.8 ? 0.13 : -0.62) * amt * rn * (1.0 - smoothstep(0.2, 0.6, vGrd.x)); }')
      .replace('* fg * 6.5;', '* fg * 0.0;')
      .replace('diffuseColor.rgb = sedCol * uTint;', BODY)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(normal - mat3(viewMatrix) * lowN);');
    sh.fragmentShader = asGround(sh.fragmentShader);
    if (rowed) {
      // past 3, up to 4, sand thins out into the ground a grain at a time (only here: the land itself must not discard)
      sh.fragmentShader = sh.fragmentShader.replace('sedG = step(1.5', 'if (vSed.z > 3.0 && texture2D(uNoise, vWPos.xz * 0.31).r * 0.62 + texture2D(uNoise, vWPos.xz * 2.3).g * 0.38 > 4.05 - vSed.z) discard;\n sedG = step(1.5');
      sh.uniforms.uRows = { value: rows };
      sh.fragmentShader = sh.fragmentShader.replace('vec4 lay = texture2D(uAtlas, vec2((sedH - uRow.x) / uRow.y, uRow.z));', `float rid = floor((vSed.x + 64.0) / 512.0); vec3 rw = uRows[int(clamp(rid, 0.0, 4.0))]; sedH -= rid * 512.0;
        vec4 lay = texture2D(uAtlas, vec2((sedH - rw.x) / rw.y, rw.z));`);
    }
  };
  mat.customProgramCacheKey = () => key + '+low' + (rowed ? 'r' : ''); return mat;
}

let _for = null, _mats = null;
/** { ground, stone, road }: one of each for the whole country. road: any row, its flat sand by aSed.z. */
export function lowMats(world) {
  if (_for === world) return _mats; _for = world; const S = world.shared, rows = S.strata.rowParams.map((p, r) => new THREE.Vector3(p.x, p.y, (r + 0.5) / 5));
  return (_mats = {
    ground: detail(sedimentMaterial(S, { row: ROW.STONE, dust: 0.16, mask: 0.6, lam: 40, wobble: 5.0, ripple: 1, varnish: 0.9 })),
    stone: detail(sedimentMaterial(S, { row: ROW.STONE, dust: 0.42, mask: 0.8, lam: 46, varnish: 0.7 })),
    road: detail(sedimentMaterial(S, { row: ROW.FLOOR, dust: 0.1, mask: 0.86, glow: 0.24, lam: 70, wobble: 0.26, grain: 0.8, tint: new THREE.Color('#d6cab4') }), { rowed: true, rows }),
  });
}

/** The loose things on the ground (scatter.js), instanced. aBed: the layer height each lies at, so a stone is of the bed
 *  it came from; any row (rowed), the stone row's parts set off from aBed. Each comes up out of the ground as he nears
 *  it (far: the furthest any is seen). jit: how far a part's corners are moved about, its own way in each. */
export function looseMat(shared, far, jit = 0, opts = {}) {
  const mat = sedimentMaterial(shared, { row: ROW.STONE, dust: 0.22, mask: 0.9, lam: 60, wobble: 0.3, tint: new THREE.Color('#b3a48d'), ...opts }), base = mat.onBeforeCompile;
  const rows = shared.strata.rowParams.map((p, r) => new THREE.Vector3(p.x, p.y, (r + 0.5) / 5)), U = { uRows: { value: rows }, uFar: { value: far }, uJit: { value: jit } };
  mat.onBeforeCompile = (sh) => {
    base(sh); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('attribute vec3 aSed;', 'attribute vec3 aSed; attribute float aBed; uniform float uFar; uniform float uJit;')
      .replace('vSed.x += fract(sedOrigin.x * 0.371 + sedOrigin.z * 0.213) * 3.0;', `if (vSed.x < 256.0) vSed.x += aBed; vSed.y *= 0.84 + 0.2 * fract(sedOrigin.x * 3.7 + sedOrigin.z * 2.1);
          transformed += uJit * step(aSed.z, 1.5) * (fract(sin(vec3(dot(position, vec3(12.9, 78.2, 37.7)), dot(position, vec3(39.3, 11.1, 83.1)), dot(position, vec3(73.1, 52.2, 9.1))) + sedOrigin.xzx * 1.7) * 437.58) - 0.5);`)
      .replace('vWPos = (sedM * vec4(transformed, 1.0)).xyz;', `float fr = uFar * (0.55 + 0.45 * fract(sin(dot(sedOrigin.xz, vec2(12.9, 78.2))) * 437.58));
        transformed *= 1.0 - smoothstep(fr * 0.82, fr, distance(sedOrigin.xz, uPlayer.xz));
        vWPos = (sedM * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSed; varying vec3 vWPos;', 'uniform vec3 uRows[5]; varying vec3 vSed; varying vec3 vWPos;')
      .replace('vec4 lay = texture2D(uAtlas, vec2((sedH - uRow.x) / uRow.y, uRow.z));', `float rid = floor((vSed.x + 64.0) / 512.0); vec3 rw = uRows[int(clamp(rid, 0.0, 4.0))];
        vec4 lay = texture2D(uAtlas, vec2((sedH - rid * 512.0 - rw.x) / rw.y, rw.z));`);
    sh.fragmentShader = asGround(sh.fragmentShader).replace('diffuseColor.rgb = sedCol * uTint;', 'diffuseColor.rgb = sedCol * mix(uTint, vec3(1.0), sedG);').replace('* fg * 6.5;', '* fg * 0.0;');
  };
  mat.customProgramCacheKey = () => 'low-loose'; return mat;
}
