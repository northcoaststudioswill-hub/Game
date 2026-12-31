// Stylised world materials. One uber fragment, hand-painted with triplanar brush noise, coloured per level by moods.js.
import * as THREE from 'three';
import { U, patch } from './shared.js';

// lo = shaded crevices, mid = body, hi = lit strokes, top = what settles on upward faces
export const PALETTE = {
  sand: ['#93557f', '#e08a82', '#ffc79e', '#ffc48f'], rock: ['#5e2a62', '#cd6450', '#f8a878', '#ffc79a'],
  cliff: ['#66508f', '#8a689e', '#c495a8', '#e0bcc0'],   // backdrop terrain where it is steep: cooler and quieter than the route's rock
  coral_a: ['#a02c55', '#f0685a', '#ffb58a', '#ffd2a8'], coral_b: ['#0f4f6e', '#17a398', '#7fe6bd', '#b6f5cf'], coral_c: ['#7a4aa0', '#c98ad8', '#ffd0dc', '#ffe6d8'],
  wood: ['#4f2b4a', '#a4614c', '#dd9a6a', '#e9b58a'], wood_dark: ['#2b1c40', '#5e3a55', '#94606a', '#a97b7a'],
  metal_rust: ['#3a2350', '#a34d3c', '#e08a4c', '#4fb3a0'], brass: ['#7a4a22', '#e0a23a', '#ffe09a', '#ffe09a'],
  stone: ['#54457f', '#a08cba', '#e0cbd6', '#8fd8bb'], stone_trim: ['#8a6a9a', '#ead2cf', '#fff3e0', '#fff0dc'],
  kelp: ['#0f4a45', '#2f9a5a', '#c9e06a', '#e2f08a'], rope: ['#6d4a48', '#cfa06a', '#f2d9a0', '#f2d9a0'],
  shell: ['#c77a9c', '#f7cdbf', '#fff4e4', '#fff4e4'], bone: ['#a883a6', '#efdccb', '#fffaf0', '#fffaf0'],
};
const KIND = { sand: 0, rock: 1, cliff: 1, coral_a: 2, coral_b: 2, coral_c: 2, wood: 3, wood_dark: 3, metal_rust: 4, brass: 5, stone: 6, stone_trim: 7, kelp: 8, rope: 9, shell: 10, bone: 10 };
const palettes = {};   // name -> {skA,skB,skC,skD} shared by every variant of that material
for (const n in PALETTE) palettes[n] = { skA: { value: new THREE.Color() }, skB: { value: new THREE.Color() }, skC: { value: new THREE.Color() }, skD: { value: new THREE.Color() } };
export function setPalette(over = {}) { for (const n in PALETTE) { const p = over[n] || PALETTE[n], u = palettes[n]; u.skA.value.set(p[0]); u.skB.value.set(p[1]); u.skC.value.set(p[2]); u.skD.value.set(p[3]); } }
setPalette();

const VERT_PARS = /* glsl */`
varying vec3 vSkL; varying vec3 vSkN; uniform float skSway, skFade, skHang; uniform highp vec4 skTide;
uniform float skTime; uniform vec3 skHero; uniform vec4 skPulse[4]; uniform vec4 skPulseB[4];
float skRingV(vec3 w) { float r = 0.; for (int i = 0; i < 4; i++) { vec4 b = skPulseB[i]; float d = distance(w, skPulse[i].xyz), e = (d - skPulse[i].w) / b.w; r += (e < 0. ? b.x * exp(e * .7) + b.y * .5 : b.x * exp(-e * 6.)) * (1. - smoothstep(b.z * .6, b.z, d)); } return min(r, 1.6); }
`;
const VERT = /* glsl */`
#include <begin_vertex>
#ifndef USE_INSTANCING
if (skHang > .5 && skTide.z > .6) { float hy = (modelMatrix * vec4(transformed, 1.)).y; transformed.y -= max(0., hy - mix(skTide.x + 45., skTide.x - 2., smoothstep(.6, .97, skTide.z))); }   // HIGH TIDE, the end: what hung from the sea overhead comes down with it (Otto)
#endif
{
  mat4 skm = modelMatrix;
  #ifdef USE_INSTANCING
    skm = modelMatrix * instanceMatrix;
  #endif
  vec3 skS = vec3(length(skm[0].xyz), length(skm[1].xyz), length(skm[2].xyz));
  vSkL = position * skS; vSkN = normalize(normal / skS);
  #ifdef USE_INSTANCING
    vSkL += fract(instanceMatrix[3].xyz * .137) * 37.;
  #endif
  if (skFade > 0.) transformed *= 1. - smoothstep(skFade * .78, skFade, distance(skm[3].xyz, cameraPosition));   // plants grow out of the ground as one comes nearer, nothing switches on (Rae)
  if (skSway > 0.) {
    vec3 o = skm[3].xyz; float hh = max(0., position.y) * skSway, ph = o.x * .35 + o.z * .27;
    float ring = skRingV(o);
    transformed.xz *= 1. + ring * .22; transformed.y *= 1. + ring * .16;
    vec3 off = vec3(sin(skTime * 1.1 + ph + position.y * .7), 0., cos(skTime * .9 + ph * 1.3 + position.y * .6)) * hh * hh * .16;
    off.x += sin(skTime * .45 + ph * .3) * hh * hh * .12;
    vec3 aw = o - skHero; float ad = length(aw.xz);
    off += vec3(aw.x, -.35 * ad, aw.z) / max(ad, .3) * smoothstep(1.7, .2, ad) * smoothstep(2.2, 0., abs(aw.y)) * min(hh, 1.) * .7;
    transformed += (transpose(mat3(skm)) * off) / (skS * skS);
  }
}`;
const FRAG_PARS = /* glsl */`
varying vec3 vSkL; varying vec3 vSkN; uniform sampler2D skSlope; uniform int skKind; uniform vec4 skP; uniform vec3 skA, skB, skC, skD, skCliffA, skCliffB; uniform highp vec4 skTide, skBounce; uniform float skWear; uniform vec4 skWay[10];
float skHash(vec2 p) { return fract(sin(dot(p, vec2(31.7, 71.3))) * 413.7); }
// how much people walk here, 0..1: the nearest of the stretches, its edge frayed by n
float skTrod(vec3 p, float n) { float d = 1e3; int k = 0; if (skStoreyF.w > .5) for (int i = 1; i < 5; i++) if (p.y > skStorey[i].w) k = i;
  for (int i = 0; i < 10; i++) { if (skStoreyF.w > .5 && i / 2 != k) continue; vec2 a = skWay[i].xy, b = skWay[i].zw - a, q = p.xz - a; d = min(d, length(q - b * clamp(dot(q, b) / max(dot(b, b), 1e-3), 0., 1.))); } return 1. - smoothstep(.5, 2.5, d + (n - .5) * 3.4); }
vec4 skTri(vec3 p, vec3 n, float s) {
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z; p *= s;
  #ifdef SK_LOW
    return texture2D(skNoise, w.y > .5 ? p.xz : w.x > w.z ? p.zy : p.xy);
  #endif
  vec4 r = vec4(0.);
  if (w.x > .02) r += texture2D(skNoise, p.zy) * w.x; if (w.y > .02) r += texture2D(skNoise, p.xz) * w.y; if (w.z > .02) r += texture2D(skNoise, p.xy) * w.z; return r;
}
// slopes of the brush noise, triplanar, as a vector in the surface's own space
vec3 skGrad(vec3 p, vec3 n, float s, float kr, float kg) {
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z; p *= s; vec3 g = vec3(0.); vec4 t; vec2 d;
  if (w.x > .02) { t = texture2D(skSlope, p.zy) - .5; d = t.xy * kr + t.zw * kg; g += vec3(0., d.y, d.x) * w.x; }
  if (w.y > .02) { t = texture2D(skSlope, p.xz) - .5; d = t.xy * kr + t.zw * kg; g += vec3(d.x, 0., d.y) * w.y; }
  if (w.z > .02) { t = texture2D(skSlope, p.xy) - .5; d = t.xy * kr + t.zw * kg; g += vec3(d.x, d.y, 0.) * w.z; }
  return g;
}
vec3 skRamp(float t) { t = clamp(t, 0., 1.); return t < .5 ? mix(skA, skB, smoothstep(0., .5, t)) : mix(skB, skC, smoothstep(.5, 1., t)); }
`;
const FRAG = /* glsl */`
#include <normal_fragment_maps>
vec3 skWN = normalize(transpose(mat3(viewMatrix)) * normal), skV = normalize(cameraPosition - vSkW);
float skDist = distance(cameraPosition, vSkW), skNear = 1. - smoothstep(18., 60., skDist), skUpF = smoothstep(.45, .85, skWN.y);
vec4 skT = skTri(vSkL, vSkN, skP.x); vec4 skMac = texture2D(skNoise, vSkW.xz * .011 + vSkW.y * .007);
float skH = skT.r, skTone1; vec3 skEmit = vec3(0.); vec3 skCol = skB;
if (skKind == 0)
  { // wind-combed sand: broad drifts of colour, ripples close by, glitter
    vec4 m2 = texture2D(skNoise, vSkW.zx * .019 + .3);
    float dr = smoothstep(.22, .62, skMac.r * .55 + m2.r * .45) * .72 + .2;
    float ln = vSkW.x * .5 + vSkW.z * 1.1 + (m2.r - .5) * 5. + (skMac.r - .5) * 6.;
    float rp = sin(ln * 5.2), rip = rp * .5 + .5; rip = rip * rip * (.4 + .6 * smoothstep(.35, .6, skT.r));
    float fl = smoothstep(.2, .8, skWN.y), rk = skNear * fl;
    skCol = skRamp(dr + (rip - .25) * .30 * rk + (skT.a - .5) * .10);
    // cliffs: the same mesh turns into banded rock where it is steep
    float y = vSkW.y + (skMac.r - .5) * 5. + (skT.r - .5) * 1.1, b = y * .42, f = fract(b), id = floor(b), v = mix(fract(sin(id * 91.7) * 437.5), fract(sin((id + 1.) * 91.7) * 437.5), smoothstep(.72, .95, f)), fw = smoothstep(.10, .38, fwidth(b)); v = mix(v, .5, fw * .8);   // layers finer than the picture can show run together softly instead of standing in dark pulled lines (Rae)
    vec3 cl = mix(skCliffA, skCliffB, v) * mix(mix(.68, 1., smoothstep(.0, .09, f) * smoothstep(1., .93, f)), .95, fw) * (.84 + skT.g * .34);
    skCol = mix(cl, skCol, smoothstep(.62, .76, skWN.y + (skT.r - .5) * .18));
    skWN = normalize(skWN - vec3(.41, 0., .91) * cos(ln * 5.2) * rip * .7 * rk);
    // fine second ripple and grain close to the camera, so the ground has a texture to run over
    float r2 = sin(vSkW.x * 7.1 - vSkW.z * 3.3 + m2.r * 22. + rp * 1.2), nn = 1. - smoothstep(6., 22., skDist); skCol *= 1. + (r2 * .055 + (texture2D(skNoise, vSkW.xz * .55).a - .5) * .30) * nn * fl; skWN = normalize(skWN + vec3(.9, 0., -.42) * r2 * .07 * nn * fl);
    // the ground is a touch deeper around Tolly, so the bell always stands out from it
    skCol *= 1. - .26 * smoothstep(5.5, .6, length(vSkW.xz - skHero.xz)) * smoothstep(7., 0., abs(vSkW.y - skHero.y));
    float gl = step(.93, texture2D(skNoise, vSkW.xz * 1.7).a) * skNear * smoothstep(.75, 1., sin(dot(floor(vSkW.xz * 22.), vec2(12.98, 78.2)) + dot(skV, vec3(40.))));
    skEmit += skSunCol * gl * .9;
  }
else if (skKind == 1)
  { // sedimentary ribbons that run through the whole world at the same heights
    float y = vSkW.y + (skMac.r - .5) * 5. + (skT.r - .5) * 1.1, b = y * .42, f = fract(b), id = floor(b);
    float r1 = fract(sin(id * 91.7) * 437.5), r2 = fract(sin((id + 1.) * 91.7) * 437.5), v = mix(r1, r2, smoothstep(.72, .95, f));
    vec3 c = skRamp(.12 + v * .86); c = mix(c, skD, step(.82, r1) * .55);
    float groove = smoothstep(.0, .09, f) * smoothstep(1., .93, f); skWN.y += (smoothstep(.12, .0, f) - smoothstep(.88, 1., f)) * .5 * skNear * (1. - abs(skWN.y));
    skCol = c * mix(.68, 1., groove) * (.84 + skT.g * .34);
    vec3 top = mix(skD, skC, skT.r) * (.9 + skT.a * .2);
    skCol = mix(skCol, top, smoothstep(.5, .72, skWN.y + (skT.r - .5) * .5));
  }
else if (skKind == 2)
  { // living coral: polyps that light up when a ring passes
    float dots = skT.b, g = clamp(skWN.y * .35 + .45 + (skT.r - .5) * .9, 0., 1.);
    skCol = mix(skRamp(g), skD, dots * .55 * (.4 + .6 * skNear)); skCol *= .86 + .2 * skT.g;
    skCol = mix(skCol, mix(skC, skD, skT.r), skUpF * .6);
    skEmit += skD * dots * skRing(vSkW).x * .8;
  }
else if (skKind == 3)
  { // planks: brush grain along the longest local direction, seams across
    vec3 an = abs(vSkN); vec2 q = an.y > .6 ? vSkL.xz : an.x > .6 ? vSkL.zy : vSkL.xy;
    float w = .42, k = q.y / w, id = floor(k), s = fract(k); float rr = fract(sin(id * 57.3) * 913.1);
    vec4 gr = texture2D(skNoise, vec2(q.x * .10 + rr * 3., q.y * .55 + rr)); float seam = smoothstep(0., .07, s) * smoothstep(1., .93, s);
    float joint = smoothstep(0., .02, abs(fract(q.x * .19 + rr * 7.) - .5));
    skCol = skRamp(.2 + gr.g * .55 + (rr - .5) * .32 + (skT.r - .5) * .4) * mix(.45, 1., seam * joint);
    skCol = mix(skCol, skD, skUpF * .28 * skT.r * 2.);
    if (skWear > .5) { // boards that have been lived on: each piece its own tone, now and then a new one, nails at the joints, pale where people walk, dark where nobody does
      float jx = q.x * .19 + rr * 7. + .5, piece = skHash(vec2(id, floor(jx))), jd = abs(fract(jx - .5) - .5) / .19, up = .45 + .55 * skUpF;
      skCol *= mix(1., mix(.70, 1.26, piece), up); skCol *= mix(vec3(1.), vec3(1.16, 1.02, .80), step(.88, piece) * up); skCol *= mix(vec3(1.), vec3(.86, .95, 1.10), step(piece, .16) * up);
      skCol *= mix(1., .80 + .42 * skMac.r, skUpF);
      if (skUpF > .3) { float tr = skTrod(vSkW, skT.r); skCol = mix(skCol * mix(1., .86, skWay[0].x < 5e3 ? 1. - tr : 0.), dot(skCol, vec3(.3, .6, .1)) * vec3(1.30, 1.20, 1.14), tr * .42); }
      #ifndef SK_LOW
        vec2 nl = vec2(jd - .16, abs(s - .5) - .24) * vec2(1., w); float nr = length(nl); skCol *= mix(1., mix(.38, 1., smoothstep(.020, .036, nr)), skNear); skCol *= 1. - .30 * skNear * smoothstep(.05, .0, jd);
      #endif
    }
  }
else if (skKind == 4)
  { float r = smoothstep(.38, .62, skT.r + (skMac.r - .5) * .5); skCol = mix(skRamp(.15 + skT.g * .5), skRamp(.55 + skT.a * .4), r);
    skCol = mix(skCol, skD, smoothstep(.56, .7, skT.r * .6 + skMac.r * .5 + skWN.y * .1) * .75); }
else if (skKind == 5)
  { skCol = skRamp(.45 + (skT.r - .5) * .7 + skWN.y * .15); }
else if (skKind == 6 || skKind == 7)
  { // cut stone, courses in world height, corners rubbed lighter, moss on top
    vec3 an = abs(vSkN); float hq = an.x > an.z ? vSkL.z : vSkL.x, cy = vSkL.y / .9 + (skKind == 6 ? .42 * sin(vSkL.y * .83) + .20 * sin(vSkL.y * 1.9 + 1.) : 0.), row = floor(cy), s = fract(cy), wd = skKind == 6 ? 1.25 + 1.7 * fract(sin(row * 12.7) * 91.3) : 1.7, bx = hq / wd + mod(row, 2.) * .5 + (skKind == 6 ? .16 * sin(hq * .9 + row) : 0.), t = fract(bx);
    float rid = fract(sin(row * 31.7 + floor(bx) * 71.3) * 413.7), side = 1. - smoothstep(.5, .7, an.y);
    float jt = smoothstep(0., .05, s) * smoothstep(1., .95, s) * smoothstep(0., .03, t) * smoothstep(1., .97, t); float pl = 0.; if (skKind == 6) { float pn = texture2D(skNoise, vec2(hq * .034 + an.x * .37, vSkL.y * .027)).r * .74 + skT.r * .26; pl = smoothstep(.505, .53, pn) * side; jt = mix(jt, 1. - .55 * smoothstep(.0, .5, 1. - abs(pn - .512) * 90.), step(.0001, pl)); } // plaster: whole stretches are smooth, its broken edge throws a small shadow
    jt = mix(1., jt, side * skP.y);
    skCol = skRamp(.3 + (rid - .5) * .35 * side * skP.y + skT.r * .5 + (skT.g - .5) * .3) * mix(.55, 1., jt);
    if (skKind == 6) { // age on big walls: pale and warm blocks, damp streaks from above, growth in broad patches
      float odd = fract(rid * 7.31); skCol = mix(skCol, skC * vec3(1.04, .97, .86), step(.84, odd) * side * .5); skCol = mix(skCol, skB * vec3(1.12, .86, .92), step(odd, .13) * side * .45); skCol = mix(skCol, mix(skB, skC, .30 + .45 * skT.g + (skMac.r - .5) * .7) * vec3(1.02, .97, .96), pl * .9);
      vec2 dp = vec2((vSkW.x + vSkW.z) * .055, vSkW.y * .006); float drip = texture2D(skNoise, dp).r * .65 + texture2D(skNoise, dp * vec2(4.1, 2.)).r * .35;
      skCol *= mix(1., .66, smoothstep(.50, .68, drip) * side); float gr = smoothstep(.55, .72, texture2D(skNoise, vSkW.xy * .021 + vSkW.z * .017).r * .7 + skT.r * .32) * side; skCol = mix(skCol, skD * (.45 + .5 * skT.g), gr * .6); }
    // paving: broad quiet slabs, a little growth in the low spots only
    if (an.y > .6) { vec2 sl = vSkL.xz / 3.4; sl.x += mod(floor(sl.y), 2.) * .5; vec2 sf = fract(sl); float sj = smoothstep(0., .022, sf.x) * smoothstep(1., .978, sf.x) * smoothstep(0., .022, sf.y) * smoothstep(1., .978, sf.y), si = fract(sin(dot(floor(sl), vec2(31.7, 71.3))) * 413.7);
      skCol = skRamp(.50 + (si - .5) * .16 + (skT.r - .5) * .22) * mix(.72, 1., sj);
      if (skWear > .5) { // slabs: each its own stone, sunk or patched, split now and then; polished where people walk, dark and damp where nobody does
        vec2 id = floor(sl); float s2 = skHash(id + 7.3), tr = skTrod(vSkW, skT.r); skCol *= mix(.80, 1.16, si) * (.82 + .36 * skMac.r); skCol *= mix(vec3(1.), vec3(.90, .88, 1.08), step(.72, s2)); skCol *= mix(vec3(1.), vec3(1.10, .99, .86), step(s2, .24));
        vec2 e = min(sf, 1. - sf); float ed = min(e.x, e.y), chip = smoothstep(.030, .075, ed + (skT.g - .5) * .11); skCol *= mix(.74, 1., chip);
        if (s2 > .52 && s2 < .80) { vec2 c = sf - .5; float a = s2 * 40., ln = abs(dot(c, vec2(cos(a), sin(a))) + (skT.r - .5) * .22); skCol *= mix(1., mix(.62, 1., smoothstep(.004, .013, ln)), skNear); }
        skCol = mix(skCol * mix(1., .80, skWay[0].x < 5e3 ? 1. - tr : 0.), skCol * vec3(1.16, 1.13, 1.08), tr); skCol = mix(skCol, skD * vec3(.62, .84, .62), (1. - sj * chip) * smoothstep(.46, .60, skMac.r + (skT.g - .5) * .3) * (1. - tr) * .75); } }
    // PLASTER: what was one tone. Large clouds of old paint, runs under the sills, hair cracks, and where it has come off one sees the bricks. All in the wall's own colour, never brighter than the wall
    if (skWear > .5 && skKind == 7 && side > .01) { vec2 u = vec2(hq, vSkL.y); float n0 = texture2D(skNoise, u * .021 + an.x * .37).r, n1 = texture2D(skNoise, u * vec2(.036, .044) + vec2(.13, .7) + an.x * .21).r;
      float pn = n1 * .80 + skT.r * .14 + skT.g * .06, off = smoothstep(.606, .614, pn) * side, lip = smoothstep(.590, .606, pn) * (1. - smoothstep(.606, .614, pn)) * side;
      vec3 pl2 = skCol * (.86 + .32 * n0) * (.93 + .16 * skT.g); pl2 = mix(pl2, pl2 * vec3(1.05, .97, .88), smoothstep(.45, .65, n0));
      vec2 bk = vec2(u.x / .74, u.y / .31); bk.x += mod(floor(bk.y), 2.) * .5; vec2 bf = fract(bk); float bh = skHash(floor(bk)), mo = smoothstep(.02, .10, bf.x) * smoothstep(1., .92, bf.x) * smoothstep(.04, .20, bf.y) * smoothstep(1., .84, bf.y); mo = mix(.72, mo, skNear);
      vec3 br = skCol * mix(vec3(.94, .92, .90), mix(vec3(.66, .46, .42), vec3(.92, .68, .58), bh), mo); br *= mix(.55, 1., smoothstep(.612, .626, pn)); br = mix(br, pl2 * .82, step(.80, bh) * .55);
      #ifndef SK_LOW
        float run = texture2D(skNoise, vec2(u.x * .31 + an.x * .4, u.y * .016)).r * .6 + texture2D(skNoise, vec2(u.x * 1.1, u.y * .03)).g * .4; pl2 *= mix(1., .90, smoothstep(.56, .72, run)); float cr = abs(texture2D(skNoise, u * .085 + .37).r - .5); pl2 *= 1. - .34 * (1. - smoothstep(.0015, .0065, cr)) * smoothstep(.44, .56, n1) * skNear;
      #endif
      pl2 *= mix(vec3(1.), vec3(1.12, 1.11, 1.10), lip); skCol = mix(skCol, mix(pl2, br, off), side);
      if (skStoreyF.w > .5) { float b0 = 0.; for (int i = 1; i < 5; i++) if (vSkW.y > skStorey[i].w) b0 = skStorey[i].w + .6; skCol *= mix(vec3(.70, .74, .80), vec3(1.), smoothstep(1.1, 2.5 + 1.9 * n1, vSkW.y - b0)); } }
    skCol = mix(skCol, skD, smoothstep(.56, .72, skMac.r * .8 + skT.r * .25) * skUpF * .55);
  }
else if (skKind == 8)
  { float v = texture2D(skNoise, vec2(vSkL.x * .8, vSkL.y * .05)).g; skCol = skRamp(.18 + v * .6 + (skMac.r - .5) * .4);
    float thru = pow(max(dot(-skV, skSun), 0.), 3.) + .25; skEmit += skC * thru * .35; }
else if (skKind == 9)
  { float tw = sin((vSkL.x + vSkL.y + vSkL.z) * 26.) * .5 + .5; skCol = skRamp(.25 + tw * .5 + skT.a * .2); }
else
  { float rb = sin(skT.r * 9. + vSkL.y * 5.) * .5 + .5; skCol = skRamp(.45 + skT.r * .5 + rb * .12); }
#ifndef SK_LOW
if (skNear > .01) skWN = normalize(skWN - skGrad(vSkL, vSkN, skP.x, skP.z, skP.w) * skNear);
#endif
#ifdef USE_COLOR
  skCol *= vColor.rgb;
#endif
if (skStoreyF.w > .5 && (skKind == 1 || skKind == 6 || skKind == 7)) { vec3 st = skStorey[0].rgb; for (int i = 1; i < 6; i++) st = mix(st, skStorey[i].rgb, smoothstep(-.10, .10, vSkW.y - skStorey[i].w)); skCol *= st * mix(vec3(1.), skStoreyF.rgb, skUpF); } if (skStoreyF.w > .5 && skKind == 3) skCol *= mix(vec3(1.), skStorey[5].rgb, skUpF);   /* what one runs on in wood: darker and cooler than he is */   // a house, each storey in its own colour (Vera, THE SCALES)
#ifndef SK_LOW
if (skBounce.w > 0. && skQ > 1.5 && skDist < 58.) { // a wall in shade is never one flat colour: the sea throws moving light at it, more the higher it reaches (Otto). Only on HIGH and never far away: it cost a sixth of the picture time (Pip's word, Rae)
  float bk = smoothstep(.30, -.25, dot(skWN, skSun)) * (1. - skUpF) * (1. - smoothstep(38., 58., skDist)); if (bk > .05) { vec2 bq = vec2(vSkW.x * .8 + vSkW.z, vSkW.y * 1.25 + vSkW.x * .2) * .042;
    float bc = texture2D(skCau, bq + skTime * vec2(.010, .016)).r; bc = min(bc, texture2D(skCau, bq.yx * 1.21 - skTime * vec2(.014, .009)).r) * 1.35;
    bc *= 3.; skEmit += skCol * skBounce.rgb * skBounce.w * bk * (.20 + bc * bc * .34) * (.45 + .55 * smoothstep(skCauP.w - 80., skCauP.w - 10., vSkW.y)); } }
#endif
if (skTide.y > -900.) { // the sea stood here a moment ago: dark, shining, with a pale hem of salt at the top
  float hy = vSkW.y + (skT.r - .5) * .9 + (skMac.r - .5) * .8, wet = smoothstep(.12, -.12, hy - skTide.y), hem = smoothstep(.34, .0, abs(hy - skTide.y - .1)) * step(.25, skTide.y - skTide.x);
  skCol *= mix(vec3(1.), vec3(.50, .56, .72), wet); skEmit += skHaze(reflect(-skV, skWN)) * wet * pow(1. - max(dot(skWN, skV), 0.), 2.) * .5; skCol = mix(skCol, vec3(.95, .98, .92), hem * .55 * smoothstep(.35, .6, skT.g)); }
normal = normalize(mat3(viewMatrix) * skWN);
diffuseColor.rgb = skCol * diffuse;
// rim from the glowing horizon, stronger on the far side
float skFr = pow(clamp(1. - dot(skWN, skV), 0., 1.), 3.5);
skEmit += skHaze(vec3(-skV.x, .1, -skV.z)) * skFr * .26 * (.4 + .6 * smoothstep(-.3, .6, skWN.y)) * (.4 + skCol);
vec2 skR = skRing(vSkW);
if (skR.y > .01) { // the ground a ring passes over remembers the sea: jade light and a net of ripples, fading in seconds
  float l = dot(diffuseColor.rgb, vec3(.3, .6, .1)), w = skR.y * (1. - .65 * skDark) * (.55 + .45 * smoothstep(.35, .6, skT.r)); w *= mix(.35, 1., skUpF);   // walls stay quiet
  if (skKind == 7) { w *= .12; skEmit += skRingCol * skCol * (.16 + .34 * skUpF) * skR.y; }                            // cut stone, the ledges you climb, lights up instead
  vec3 jade = mix(vec3(.06, .52, .55), vec3(.42, 1., .80), smoothstep(.1, .8, l));
  diffuseColor.rgb = mix(diffuseColor.rgb, jade * (.26 + l * .62), w * .74); float net = skCaustic(vSkW * 1.7); skEmit += vec3(.3, 1., .85) * net * net / (1.5 + net) * w * .11 * skUpF; }
skEmit += skRingCol * skCol * mix(.4, 1., skUpF) * min(skR.x, 1.6) * (.35 + .65 * smoothstep(.35, .65, skT.g)) * .75;
if (skDark > .01) { // in the deep: living things and dust on ledges glow by themselves, and wake when light reaches them
  float lit = min(1., dot(skLampAt(vSkW, skWN), vec3(.4)) + skR.x);
  if (skKind == 2) skEmit += skD * (skT.b * 1.1 + .10) * (.16 + 1.1 * lit) * skDark;
  else if (skKind == 8) skEmit += skC * (.08 + .5 * lit) * skDark;
  else skEmit += vec3(.10, .55, .62) * skDark * (skUpF * (.030 + .22 * smoothstep(.60, .78, skT.r) * smoothstep(.45, .7, skT.a)) + skFr * .16 * (.35 + .65 * skNear));
}
totalEmissiveRadiance += skEmit;
`;
// brush scale, bump from soft noise, bump from strokes
const PARAM = { 0: [.09, .35, 0], 1: [.12, 1.3, 1.2], 2: [.22, 1.1, .2], 3: [.2, .3, .5], 4: [.16, .8, .2], 5: [.25, .35, 0], 6: [.16, .9, .5], 7: [.2, .5, .3], 8: [.2, .2, .3], 9: [.4, .1, .1], 10: [.2, .7, .2] };
const cache = new Map(); let low = false;
export function setLow(v) { if (v === low) return; low = v; for (const m of cache.values()) { if (v) (m.defines ??= {}).SK_LOW = 1; else if (m.defines) delete m.defines.SK_LOW; m.alphaToCoverage = !v && !m.defines?.SK_SOLID; m.needsUpdate = true; } }
// opts: vertexColors, sway (bend strength per metre of local height), side, flatShading, color (tint)
export function material(name, opts) {
  if (!(name in PALETTE)) { console.warn('art.material: unknown', name); name = 'rock'; }
  const key = name + (opts ? JSON.stringify(opts) : ''); let m = cache.get(key); if (m) return m;
  const kind = KIND[name], o = opts || {}, base = { vertexColors: !!o.vertexColors, side: o.side ?? THREE.FrontSide, flatShading: !!o.flatShading, color: o.color ?? '#ffffff' };
  // One shader for every painted material: the kind is a number, not a define, so the whole world needs a handful of programs.
  m = kind === 5 ? new THREE.MeshStandardMaterial({ ...base, metalness: .92, roughness: .3 }) : new THREE.MeshLambertMaterial(base);
  m.name = name; if (low) m.defines = { ...(m.defines || {}), SK_LOW: 1 }; m.defines = { ...(m.defines || {}), SK_WORLD: 1 }; if (!o.through && (kind === 0 || kind === 1 || kind === 6 || kind === 7)) m.defines = { ...(m.defines || {}), SK_SOLID: 1 };
  m.alphaToCoverage = !low && !m.defines?.SK_SOLID;   // the hem of the hole round Tolly in steps
  const P = PARAM[kind], u = { skKind: { value: kind }, skP: { value: new THREE.Vector4(P[0], kind === 6 ? 1 : 0, P[1], P[2]) }, skSway: { value: o.sway || 0 }, skHang: { value: name === 'rope' || name === 'metal_rust' ? 1 : 0 }, skFade: { value: o.fade || 0 }, ...palettes[name], skWear: U.skWear, skWay: U.skWay, skCliffA: palettes.cliff.skA, skCliffB: palettes.cliff.skC };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS).replace('#include <begin_vertex>', VERT);
    s.fragmentShader = s.fragmentShader.replace('void main() {', FRAG_PARS + 'void main() {').replace('#include <normal_fragment_maps>', FRAG);
  };
  m.customProgramCacheKey = () => 'skworld'; m.userData.sk = true;
  m.userData.surface = { 0: 'sand', 2: 'coral', 3: 'wood', 4: 'metal', 5: 'metal', 8: 'coral' }[kind] || 'stone';
  cache.set(key, m); return m;
}
export { patch };
