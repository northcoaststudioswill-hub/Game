// What the fire and the years have done to the kiln's skin, added to the valley's own sediment shading
// (world/sedimentMaterial.js). The third number of every vertex's aSed (the column's wear, nought elsewhere) says it:
//
//   0 .. 1     soot: over the stoke-holes and the doors, blown up the hill, in tongues
//   0 .. -1    ash that landed on the hot brick and ran on it as glass
//   2 .. 3     not brick at all: ash and clinker tipped on the ground (2 pale, 3 mostly charcoal)
//   4 .. 5     raw clay (4 damp, 5 dried white)
//
// and close to, the brick is laid in courses. uCold: the kiln has gone out, and the glass on it holds a little light by night.

import { CH, STOKES, DOORS, CRACK, onEll, UX, UZ } from './plan.js';
import { clamp01, smoothstep, noise2 } from '../../../core/math.js';

const F = (x) => x.toFixed(6);
const HEAD = 'uniform float uCold; float kGlass = 0.0;\n';
/** Courses: how long and high a brick is, and how strong the joints are. */
const COURSES = (l, h, k) => `
    float eye = distance(cameraPosition, vWPos), cf = (1.0 - smoothstep(9.0, 34.0, eye)) * KEEP;
    if (cf > 0.01) {
      vec3 gn = normalize(cross(dFdx(vWPos), dFdy(vWPos))); vec2 fd = vWPos.xz - vec2(802.0, 12.0);
      float ks = dot(fd, vec2(${F(UX)}, ${F(UZ)})), kp = dot(fd, vec2(${F(-UZ)}, ${F(UX)})), ns = abs(dot(gn.xz, vec2(${F(UX)}, ${F(UZ)}))), np = abs(dot(gn.xz, vec2(${F(-UZ)}, ${F(UX)})));
      vec2 b = abs(gn.y) > 0.80 ? vec2(kp, ks) : vec2(ns > np ? kp : ks, vWPos.y); b += (nB.rg - 0.5) * 0.05; b /= vec2(${l.toFixed(2)}, ${h.toFixed(2)});
      float cr = floor(b.y); b.x += sedHash(vec2(cr, 3.1)) ; vec2 ci = vec2(floor(b.x), cr), e = min(fract(b), 1.0 - fract(b)) * vec2(${l.toFixed(2)}, ${h.toFixed(2)});
      float wj = 0.010 + eye * 0.0011, j = 1.0 - smoothstep(wj * 0.5, wj * 1.6, min(e.x, e.y)), r = sedHash(ci);
      sedCol *= mix(1.0, 0.82 + 0.34 * r, cf * ${k.toFixed(2)}); sedCol = mix(sedCol, sedCol * vec3(0.46, 0.44, 0.44), j * cf * ${k.toFixed(2)});
      sedCol = mix(sedCol, sedCol * 0.42, step(0.965, r) * cf * ${k.toFixed(2)});          // (here and there one has dropped out)
    }`;
const BRICK = `
  if (vSed.z < 1.5) {
${COURSES(0.52, 0.19, 0.85).replace('KEEP', 'smoothstep(0.985, 0.95, vWNy)')}
    float z = vSed.z, up = texture2D(uNoise, vec2((vWPos.x - vWPos.z) * 0.33, vWPos.y * 0.07)).g - 0.5;
    float ash = clamp(-z, 0.0, 1.0), so = clamp(z, 0.0, 1.0);
    // ash run to glass: thick at the lip of each run, thin above it
    kGlass = smoothstep(0.30, 0.46, ash + up * 0.9 + (nB.b - 0.5) * 0.16) * step(0.02, ash);
    vec3 gl = mix(vec3(0.20, 0.33, 0.27), vec3(0.62, 0.62, 0.42), smoothstep(0.35, 0.7, nA.b * 0.5 + nB.r * 0.5)); sedCol = mix(sedCol, gl * (0.8 + 0.4 * nB.g), kGlass * 0.86);
    float sk = smoothstep(0.30, 0.95, so + (nA.r - 0.5) * 0.34 + up * 0.55 + (nB.g - 0.5) * 0.20) * step(0.01, so);
    sedCol = mix(sedCol, vec3(0.105, 0.086, 0.078) * (0.75 + 0.5 * nB.r), sk * 0.80);
    sedCol = mix(sedCol, vec3(0.66, 0.36, 0.22), smoothstep(0.08, 0.26, so) * (1.0 - sk) * 0.22);                       // (burnt redder round it)
  } else {
GROUND  }`;
const GROUND = `
  // (vSed.x is how thick it lies here, 0..1: it thins out raggedly)
  if (vSed.x < 0.12 + 0.62 * (nB.g * 0.45 + nA.r * 0.55) + 0.10 * sedHash(floor(vWPos.xz * 26.0))) discard;
  if (vSed.z < 3.5) {
    float ch = clamp(vSed.z - 2.0, 0.0, 1.0), g = mix(texture2D(uNoise, vWPos.xz * 1.3).b, texture2D(uNoise, vWPos.zx * 4.7).g, 0.6), t = texture2D(uNoise, vWPos.xz * 0.21 + 0.4).r;
    sedCol = mix(vec3(0.455, 0.43, 0.395), vec3(0.20, 0.175, 0.165), smoothstep(0.30, 0.75, ch * 0.9 + (t - 0.5) * 1.1)) * (0.80 + 0.40 * nB.g);
    sedCol = mix(sedCol, vec3(0.52, 0.27, 0.18), smoothstep(0.62, 0.70, g) * 0.55); sedCol = mix(sedCol, vec3(0.17, 0.135, 0.11), smoothstep(0.38, 0.30, g) * 0.6);
  } else {
    float dr = clamp(vSed.z - 4.0, 0.0, 1.0); sedCol = mix(vec3(0.40, 0.37, 0.30), vec3(0.60, 0.54, 0.435), dr) * (0.82 + 0.20 * nB.g + 0.16 * nA.b) * (0.95 + 0.05 * sin(vWPos.y * 60.0 + nA.r * 9.0));
  }
  // (near to: the grain of it, and what is lying in it, clinker in the ash and crumbs in the clay)
  { float gd = length(vViewPosition), gn = uCloseOn * (1.0 - smoothstep(10.0, 20.0, gd)); vec2 gq = vWPos.xz * 0.71 + 0.13, gx = dFdx(gq), gy = dFdy(gq);
    if (gn > 0.0) {
      vec4 pe = textureGrad(uGritC, gq, gx, gy); float g3 = textureGrad(uPanC, gq * 1.9, gx * 1.9, gy * 1.9).a - 0.5, th = mix(0.74, 0.44, smoothstep(0.3, 0.7, nA.g * 0.6 + nB.b * 0.4)), st = smoothstep(th, th + 0.09, pe.a) * gn, foot = smoothstep(th - 0.2, th, pe.a) * (gn - st);
      vec3 sc = vSed.z < 3.5 ? mix(vec3(0.13, 0.11, 0.10), vec3(0.47, 0.25, 0.17), step(0.72, pe.b)) * (0.7 + 0.7 * pe.b) : sedCol * (0.72 + 0.5 * pe.b);
      sedCol *= (1.0 + 0.5 * g3 * gn) * closeK * (1.0 - 0.2 * foot); sedCol = mix(sedCol, sc, st * 0.85); closeN = mix(closeN + vec3(g3, 0.0, -g3) * 0.12 * gn, vec3(pe.r - 0.502, 0.0, pe.g - 0.502) * 1.8, st);
    } }
  sedCol /= uTint;`;
const STONEY = `
  if (vSed.z > 0.5) {
${COURSES(1.15, 0.46, 0.75).replace('KEEP', 'smoothstep(0.75, 0.5, vWNy)')}
    // wet has come out at the joints and run, and ash has blown over the edge and lodged
    float run = texture2D(uNoise, vec2((vWPos.x + vWPos.z) * 0.29, vWPos.y * 0.028)).r * 0.65 + texture2D(uNoise, vec2((vWPos.x - vWPos.z) * 0.8, vWPos.y * 0.06)).b * 0.35;
    sedCol = mix(sedCol, sedCol * vec3(0.46, 0.43, 0.42), smoothstep(0.53, 0.70, run) * 0.62);
    sedCol = mix(sedCol, vec3(0.70, 0.655, 0.57), smoothstep(0.38, 0.26, run) * 0.20);
  }`;
const SHINE = `#include <emissivemap_fragment>
  if (kGlass > 0.02) {
    vec3 gv = normalize(vViewPosition); totalEmissiveRadiance += vec3(0.62, 0.70, 0.66) * pow(1.0 - max(dot(normal, gv), 0.0), 3.0) * kGlass * 0.10 * (1.0 - uCold);
    #if NUM_DIR_LIGHTS > 0
      totalEmissiveRadiance += directionalLights[0].color * pow(max(dot(reflect(-directionalLights[0].direction, normal), gv), 0.0), 40.0) * kGlass * 0.16;
    #endif
    totalEmissiveRadiance += vec3(0.10, 0.33, 0.29) * kGlass * uCold;
  }`;

const wrap = (m, body, uni, key) => {
  const was = m.onBeforeCompile, k0 = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.uniforms.uCold = uni.uCold; sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSed; varying vec3 vWPos;', HEAD + 'varying vec3 vSed; varying vec3 vWPos;').replace('diffuseColor.rgb = sedCol * uTint;', body + '\n diffuseColor.rgb = sedCol * uTint;').replace('#include <emissivemap_fragment>', SHINE); };
  m.customProgramCacheKey = () => key + k0; return m;
};
export const COLD = { uCold: { value: 0 } };
export const firedBrick = (m, ground = false) => wrap(m, ground ? BRICK.replace('GROUND', () => GROUND) : BRICK.replace('GROUND', ''), COLD, ground ? 'fired-ash-' : 'fired-');
export const coursed = (m) => wrap(m, STONEY, COLD, 'coursed-');

/** Every vertex of a piece marked. */
export const mark = (g, z) => { const a = g.attributes.aSed; for (let i = 0; i < a.count; i++) a.setZ(i, typeof z === 'function' ? z(i) : z); return g; };

/** What has been left on chamber k at (ds, dp) from its middle, y: over 0 soot, under it glass. */
export function stain(k) {
  const C = CH[k], st = STOKES[k] || [], doors = DOORS.filter((d) => d.k === k && d.id !== 'side1').map((d) => ({ d, q: onEll(C, d.th, 0) }));
  return (ds, dp, y) => {
    let so = 0, gl = 0; const h = (y - C.f) / C.H;
    for (const [a, b] of st) {
      const u = ds - a, v = Math.abs(dp - b), r = Math.hypot(u, v); so = Math.max(so, 1.15 * (1 - smoothstep(0.7, 1.9, r)));
      if (u > 0) so = Math.max(so, (1 - smoothstep(0.35, 0.8 + u * 0.24, v)) * (1 - smoothstep(1.2, 5.4, u)));      // (blown up the hill)
      const o = Math.sign(b) * (dp - b); if (o > 0.7 && Math.abs(u) < 1.5) gl = Math.max(gl, (1 - smoothstep(0.3, 1.5, Math.abs(u))) * (1 - smoothstep(2.0, 5.5, o)));    // (and run down the haunch)
    }
    for (const { d, q } of doors) {
      const s = C.s + ds, l = Math.hypot(s - q.s, dp - q.p), up = y - d.y1; if (up > -1.0) so = Math.max(so, 1.1 * (1 - smoothstep(d.w * 0.45, d.w * 0.85 + Math.max(0, up) * 0.1, l * (up < 0 ? 1 : 1) - Math.max(0, up) * 0.55)) * (1 - smoothstep(0.4, 4.2, up)));
      else so = Math.max(so, 0.55 * (1 - smoothstep(d.w * 0.5, d.w * 0.9, l)));
    }
    if (k === 2) { const c = Math.max(CRACK.d0 - ds, ds - CRACK.d1); if (h > 0.22) so = Math.max(so, 1.05 * (1 - smoothstep(0.1, 1.5, c)) * smoothstep(0.22, 0.42, h)); }
    if (k === 5) so = Math.max(so, (1 - smoothstep(0.48, 0.72, Math.hypot(ds / C.a, dp / C.b))) * smoothstep(0.3, 0.6, h));
    const n = noise2(ds * 0.55 + k * 9, dp * 0.55 + 4); if (h > 0.35) gl = Math.max(gl, clamp01((n - 0.56) * 3.2));
    return so > 0.12 ? so : -gl;
  };
}
