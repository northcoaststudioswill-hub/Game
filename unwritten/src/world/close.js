// What is made, seen from an arm's length. The sediment shading (sedimentMaterial.js) gives walls, pillars and floors their
// beds, and the props their one painted colour each; within a dozen metres both are smooth. Two additions, both drawn from
// the three small tiles the ground's near detail uses (low/ground/tex.js), both only near the camera (a branch) and nothing
// at all until the tiles are filled:
//
//   CLOSE    in every sediment material the ground's own detail has not been given to (low/ground/mat.js): the grain of
//            rammed clay, the maker's strokes along it, pits, and hairlines in patches
//   fired()  on a prop's material, held to the prop and not the world, so it goes with what moves: grog in the clay,
//            smoke and wear in broad patches, chips
import { tiles } from '../low/ground/tex.js';

const on = { value: 0 }, FAR = '10.0';
// (the same tiles, read plainly: a wall is mostly met square on, and the ground's finer filtering costs four times the reads here)
let _own = null, _most = 1; export const own = () => { if (_own) return _own; const T = tiles(); _own = {}; for (const k of ['grit', 'pan', 'rock']) { const t = _own[k] = T[k].clone(); t.anisotropy = 1; t.version = 0; } return _own; };
let _up = false;
export function setClose(yes) { const v = yes ? 1 : 0; if (_most === v) return; _most = v; if (!v) on.value = 0; }
/** Tiles full: it comes up over half a second (main.js, each frame). */
export function closeUp(dt, full) { if (!full || on.value >= _most) return; if (!_up) { _up = true; const T = own(); for (const k in T) T[k].needsUpdate = true; } on.value = Math.min(1, on.value + dt * 2); }

export const closeUniforms = (k) => { const T = own(); return { uCloseOn: on, uClose: { value: k }, uGritC: { value: T.grit }, uPanC: { value: T.pan }, uRockC: { value: T.rock } }; };
export const CLOSE_HEAD = 'uniform float uCloseOn; uniform float uClose; uniform sampler2D uGritC; uniform sampler2D uPanC; uniform sampler2D uRockC; vec3 closeN = vec3(0.0); float closeK = 1.0;\n#define PICK(P) (fl ? (P).xz : vec2(ax ? (P).z : (P).x, (P).y))\n';
/** One face's worth of it. q: metres over the face, v up it; al: the way u runs, up: the way v does. */
const FACE = () => `
      // (two reads out to the end of it; the finest grain and the pits, two more, only where they can be seen)
      float fine = 1.0 - smoothstep(3.0, 6.5, cd);
      vec2 ts = fl ? vec2(0.52, 0.6) : vec2(0.31, 1.1); float tk = fl ? 0.4 : 1.0; vec4 ro = textureGrad(uRockC, q * ts, qx * ts, qy * ts);
      float g2 = textureGrad(uPanC, q.yx * 0.47, qx.yx * 0.47, qy.yx * 0.47).a - 0.5, g1 = 0.0, pit = 0.0, patchy = smoothstep(0.42, 0.62, ro.a + g2 * 0.4), hair = ro.b * smoothstep(0.5, 0.68, patchy) * tk;
      vec2 cs = vec2(0.0, g2) * 0.2 * fine + (ro.rg - 0.502) * (0.22 + 0.3 * patchy) * tk;
      if (fine > 0.0) {
        vec2 ps = vec2(0.83); vec4 pi = textureGrad(uGritC, q * ps + 0.31, qx * ps, qy * ps); g1 = (textureGrad(uPanC, q * 1.9, qx * 1.9, qy * 1.9).a - 0.5) * fine;
        pit = smoothstep(0.66, 0.8, pi.a) * step(0.55, pi.b) * (0.35 + 0.65 * patchy) * fine; cs += vec2(g1 * 0.2, 0.0) - (pi.rg - 0.502) * 1.1 * pit;
      }
      cs *= cn;`;

export const CLOSE = `
  { float cd = length(vViewPosition), cn = uClose * uCloseOn * (1.0 - smoothstep(5.0, ${FAR}, cd)); vec3 cX = dFdx(vWPos), cY = dFdy(vWPos);
    if (cn > 0.0) {
      vec3 cf = normalize(cross(cX, cY)), ca = abs(cf); bool fl = ca.y > 0.62, ax = ca.x > ca.z;
      vec2 q = PICK(vWPos), qx = PICK(cX), qy = PICK(cY); vec3 al = !fl && ax ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), up = fl ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      ${FACE()}
      closeN = al * cs.x + up * cs.y;
      closeK = (1.0 + cn * (0.30 * g1 + 0.17 * g2 + 0.16 * (ro.a - 0.5))) * (1.0 - 0.34 * pit * cn) * (1.0 - 0.36 * hair * cn);
      sedCol *= closeK;
    } }`;

/** Gives a prop's material the same, in the prop's own space. k: how much (a glaze takes less than bare clay). */
export function fired(mat, k = 1) {
  if (mat.userData.fired || mat.userData.sed || mat.transparent || !(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial)) return mat; mat.userData.fired = true;
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey(), U = closeUniforms(k);
  mat.onBeforeCompile = (sh, r) => {
    base.call(mat, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vCl; varying vec3 vCn;\n' + sh.vertexShader.replace('void main() {', `void main() {                     // (not at begin_vertex: some have put their own in its place)
      vCl = position; vCn = normal;
      #ifdef USE_INSTANCING
        vCl += fract(instanceMatrix[3].xzx * vec3(0.37, 0.71, 0.53)) * 7.0;
      #endif`);
    sh.fragmentShader = 'varying vec3 vCl; varying vec3 vCn;\n' + CLOSE_HEAD + '\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float cd = length(vViewPosition), cn = uClose * uCloseOn * (1.0 - smoothstep(5.0, ${FAR}, cd)); vec3 ps3 = dFdx(vCl), pt3 = dFdy(vCl), vS = dFdx(-vViewPosition), vT = dFdy(-vViewPosition);
    if (cn > 0.0) {
      vec3 ca = abs(vCn); bool fl = ca.y > max(ca.x, ca.z), ax = ca.x > ca.z;
      vec2 q = PICK(vCl) * 1.6, qx = PICK(ps3) * 1.6, qy = PICK(pt3) * 1.6; vec3 al = !fl && ax ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), up = fl ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      ${FACE()}
      // (its own slopes, turned to the eye's by how the surface runs on the screen)
      vec3 sl = al * cs.x + up * cs.y; closeN = vS * dot(sl, ps3) / max(dot(ps3, ps3), 1e-8) + vT * dot(sl, pt3) / max(dot(pt3, pt3), 1e-8);
      float smoke = smoothstep(0.46, 0.62, ro.a + g2 * 0.6);
      diffuseColor.rgb *= (1.0 + cn * (0.34 * g1 + 0.2 * g2 + 0.2 * (ro.a - 0.5))) * (1.0 - 0.3 * hair * cn) * mix(vec3(1.0), vec3(0.74, 0.70, 0.68), smoke * 0.55 * cn);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62 + vec3(0.05, 0.035, 0.02), pit * 0.7 * cn);
    } }`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  { float cl = length(closeN); if (cl > 0.0) normal = normalize(normal - closeN * min(1.0, 0.6 / cl)); }');
  };
  mat.customProgramCacheKey = () => key + '+fired'; return mat;
}
/** Every bare prop under `o`. Before it is first drawn, or its shaders are made twice. */
export function fireAll(o) {
  o.traverse((m) => { if (!m.isMesh || !m.material) return; for (const q of Array.isArray(m.material) ? m.material : [m.material]) if (q.isMeshStandardMaterial && !q.map && !q.alphaMap && !q.userData.plain && q.roughness > 0.25) fired(q, q.roughness < 0.5 ? 0.45 : 1); });
}
