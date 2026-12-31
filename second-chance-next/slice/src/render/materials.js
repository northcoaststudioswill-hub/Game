/* RENDER: what things are made of. One shader with switches; the lamps, the bounced light, the shadows and the rain are the same for all of it.
   What comes out: red, green, blue as light; alpha says how much of it keeps its colour. When the world has drained, the grey is made here,
   surface by surface, so a red sign over a white lamp is red light on a grey wall and never a third colour. */
import * as THREE from 'three';
import { NOISE, LIGHT, AIR, NL } from './glsl.js';
import { METRES } from './textures.js';
/* tex: which surface. tone: grey if none is asked for. ro: [times, plus] roughness. f0: how much it shines face on. tint: its colour eleven years ago and before the shot.
   v: STONE stands still, GROUND is flat and gets wet, FIG is a person or what he wears, GLASS is seen through, PANE is a window with a room behind it */
export const KINDS = {
  wall:    { tex: 'brick',   tone: 0.36, ro: [1, 0],      f0: 0.035, tint: '#c98a70' }, brick: { tex: 'brick', tone: 0.36, ro: [1, 0], f0: 0.035, tint: '#c98a70' },
  stone:   { tex: 'stone',   tone: 0.44, ro: [1, 0],      f0: 0.04,  tint: '#d9cdb8' }, plaster: { tex: 'stone', tone: 0.5, ro: [0.9, 0.1], f0: 0.035, tint: '#cfc2a6', scale: 2 },
  road:    { tex: 'road',    tone: 0.27, ro: [1, 0],      f0: 0.04,  tint: '#c4ccd8', v: 'GROUND' }, pave: { tex: 'pave', tone: 0.42, ro: [1, 0], f0: 0.04, tint: '#d6cfc2', v: 'GROUND' }, roof: { tex: 'tar', tone: 0.26, ro: [1, 0], f0: 0.04, tint: '#c8c8cc', v: 'GROUND' },
  setts:   { tex: 'setts',   tone: 0.36, ro: [1, 0],      f0: 0.045, tint: '#ccd0d6', v: 'GROUND' }, river: { tex: 'road', tone: 0.06, ro: [1, 0], f0: 0.03, tint: '#a8c0c8', v: 'GROUND', river: true },
  iron:    { tex: 'iron',    tone: 0.2,  ro: [0.8, 0],    f0: 0.14, metal: 0.55,  tint: '#a8bcb4' }, tin: { tex: 'tin', tone: 0.34, ro: [0.8, 0], f0: 0.2, metal: 0.4, tint: '#b9c4c4' },
  wood:    { tex: 'wood',    tone: 0.24, ro: [1, 0],      f0: 0.04,  tint: '#c79a68' }, paint: { tex: 'wood', tone: 0.3, ro: [0.55, 0.05], f0: 0.05, tint: '#8fb0a0' },
  canvas:  { tex: 'cloth',   tone: 0.5,  ro: [1, 0],      f0: 0.03,  tint: '#d8c8a0', scale: 6, thin: 0.5 },
  cloth:   { tex: 'cloth',   tone: 0.4,  ro: [1, 0],      f0: 0.03,  tint: '#d2c6b2', v: 'FIG', wrap: 0.18, sheen: 0.9 }, felt: { tex: 'cloth', tone: 0.12, ro: [1.1, 0], f0: 0.03, tint: '#b8a898', v: 'FIG', wrap: 0.1, sheen: 0.5, scale: 0.5 },
  skin:    { tex: 'leather', tone: 0.62, ro: [0.8, 0.08], f0: 0.035, tint: '#ffc3a0', v: 'FIG', wrap: 0.35, sheen: 0.1, scale: 0.16 }, leather: { tex: 'leather', tone: 0.12, ro: [0.62, 0], f0: 0.05, tint: '#c89a78', v: 'FIG', wrap: 0, sheen: 0, scale: 0.45 },
  paper:   { tex: 'stone',   tone: 0.8,  ro: [1, 0.2],    f0: 0.03,  tint: '#ffeccc', scale: 0.4, thin: 0.35 }, neon: { tex: 'iron', tone: 0.1, ro: [1, 0], f0: 0.05, tint: '#ffffff' },
  plain:   { tex: 'stone',   tone: 0.45, ro: [1, 0],      f0: 0.04,  tint: '#e0dcd4' }, glass: { tone: 0.03, ro: [1, 0], f0: 0.06, tint: '#cfe0e4', v: 'GLASS' }, pane: { tone: 0.04, ro: [1, 0], f0: 0.06, tint: '#d8e0e8', v: 'PANE' }
};
const VERT = `
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vW, vN, vP, vO; varying vec2 vU;
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
varying vec3 vC;
#endif
void main(){
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
  mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
  vC = vec3(1.);
#ifdef USE_COLOR
  vC *= color.rgb;
#endif
#ifdef USE_INSTANCING_COLOR
  vC *= instanceColor.rgb;
#endif
#endif
  vec3 s2 = vec3(dot(M[0].xyz, M[0].xyz), dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz)); vec4 w = M * vec4(transformed, 1.); vW = w.xyz; vN = mat3(M) * (objectNormal / s2); vP = position * sqrt(s2); vO = normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;

const FRAG = `
varying vec3 vW, vN, vP, vO; varying vec2 vU;
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
varying vec3 vC;
#define HASC
#endif
${NOISE} ${LIGHT} ${AIR}
uniform sampler2D tTex, tMir; uniform vec3 uCol, uFog, uHaze, uKept; uniform vec4 uM, uM2, uM3; /* uM: roughness times, plus, f0, 1/metres. uM2: wrap, sheen, thin, metal. uM3: x its top is not laid like its sides */
uniform float uKeep, uGrey, uMir, uGlow, uLevel, uAir, uGiK, uRef, uSpec, uMirK; uniform vec2 uRes; uniform vec4 uPools[12], uCalm, uOc[8], uKey, uKeyL, uRim[4]; uniform vec3 uGiT;
#ifdef MAP
uniform sampler2D tMap; uniform float uCut;
#endif
/* the same shape world.wet() uses, with its edge nibbled by the stones: 1 in the middle of standing water, 0 outside it */
float pool(vec2 p, float n){ float w = 0.; for (int i = 0; i < 12; i++) { vec4 q = uPools[i]; if (q.z > 0.) w = max(w, 1. - smoothstep(.74, .92, length((p - q.xy) / q.zw) + n)); } return w; }
/* rings where drops land: two sizes, each cell with its own drop and its own moment */
vec2 rings(vec2 p, float t){ vec2 o = vec2(0.); for (int k = 0; k < RINGS; k++) { vec2 q = p * (k == 0 ? 3.3 : 5.9) + float(k) * 7.3, c = floor(q); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = c + vec2(x, y); float b = h21(g + float(k) * 31.), n = t * 1.15 + b * 7., a = fract(n); vec2 ct = g + .5 + .8 * (h22(g + floor(n) * 1.7) - .5), d = q - ct; float l = length(d), w = l - a * 1.15; if (abs(w) > .3) continue; o += d / max(l, .03) * sin(w * 38.) * exp(-w * w * 110.) * (1. - a) * (1. - a); } } return o; }
/* people take light from the ground and the walls they stand against */
float bodies(vec3 P, vec3 N){ float o = 1.; for (int i = 0; i < 8; i++) { vec4 f = uOc[i]; if (f.w <= 0.) break; vec3 q = f.xyz - P; if (dot(q.xz, q.xz) > 2.6 || q.y > 1.5 || q.y < -2.2) continue; for (int k = 0; k < 3; k++) { vec3 s = q + vec3(0., k == 0 ? .09 : k == 1 ? .5 : 1.15, 0.); float r = k == 0 ? .19 : .25, d2 = max(dot(s, s), r * r); o *= 1. - f.w * clamp(max(dot(N, s) / sqrt(d2), 0.) * r * r / d2 * (k == 0 ? 1. : 1.35), 0., .8); } } return o; }
float ggx(vec3 N, vec3 V, vec3 L, float a, float NoV, float f0, out float Fr){ vec3 H = normalize(L + V); float nl = max(dot(N, L), 0.), nh = max(dot(N, H), 0.), a2 = a * a, d = nh * nh * (a2 - 1.) + 1., k = (a + 1.) * .125 * (a + 1.); k = max(k * .8, .04); Fr = f0 + (1. - f0) * pow(1. - max(dot(H, V), 0.), 5.); return min(a2 / (3.14159 * d * d + 1e-6), 40.) * nl / ((nl * (1. - k) + k) * (NoV * (1. - k) + k) * 4.); }
void main(){
  if (uMir > .5 && vW.y < .32 && (vN.y < -.5 || vW.y < .003)) discard;
  vec3 Ng = normalize(vN), V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW), nz = ign(gl_FragCoord.xy);
#ifdef DOUBLE_SIDED
  if (dot(Ng, V) < 0.) Ng = -Ng;
#endif
  float g0 = lum(uCol); vec3 al = uCol; float ro = .5, f0 = uM.z, wet = 0., mir = 0.; vec3 N = Ng, ao3 = vec3(1.);
#ifdef MAP
  vec4 pic = texture2D(tMap, vU); if (uCut > 0. && pic.a < uCut) discard;
#endif
#ifndef NOTEX
  /* laid on from whichever side the surface faces most, in its own metres, so nothing is stretched and nothing swims */
  vec3 an = abs(normalize(vO)); vec3 px = dFdx(vP) * uM.w, py = dFdy(vP) * uM.w, pp = vP * uM.w; vec2 uv, gx, gy; if (an.y > .62) { uv = pp.xz; gx = px.xz; gy = py.xz; } else if (an.x > an.z) { uv = pp.zy; gx = px.zy; gy = py.zy; } else { uv = pp.xy; gx = px.xy; gy = py.xy; }
  float flat_ = step(.62, an.y) * uM3.x; vec4 t = textureGrad(tTex, uv, gx * (1. + flat_ * 90.), gy * (1. + flat_ * 90.)); if (flat_ > .5) { t.w *= .55 + .5 * vn2(pp.xz * 9.) + .25 * vn2(pp.xz * 40.); t.z = .8; } vec2 nn = t.xy * 2. - 1.; ro = t.z; float gr = t.w * 2.;
  { vec3 q0 = dFdx(vW), q1 = dFdy(vW), a = cross(q1, Ng), b = cross(Ng, q0), T = a * gx.x + b * gy.x, B = a * gx.y + b * gy.y; float d = max(dot(T, T), dot(B, B)); d = d > 0. ? inversesqrt(d) : 0.; T *= d; B *= d;
#if defined(GROUND)
    float e = open(vW + Ng * .05) * uRain, big = vn2(vW.xz * .45) * .6 + vn2(vW.xz * 1.7 + 9.) * .4, low = vn2(vW.xz * .9 + 40.) * .55 + vn2(vW.xz * 3.1) * .3 + (1. - gr) * .28; al *= gr * (.72 + .5 * big);
    float cz = uCalm.w * smoothstep(uCalm.z, uCalm.z * .72, length(vW.xz - uCalm.xy) + (big - .5) * .5) * step(vW.y, .02), w = vW.y < .02 ? pool(vW.xz, (.5 - low) * .42 + (vn2(vW.xz * 7.) - .5) * .07) : 0., film = max(e, .0) * (.45 + .55 * smoothstep(.35, .62, low)); w = max(w, smoothstep(.575, .665, low) * e * .9); float still = max(w, cz); wet = max(film, still); mir = still;
#ifdef RIVER
    wet = still = mir = 1.; e = 1.; nn = (vec2(vn2(vW.xz * 2.1 + uTime * vec2(.5, .2)), vn2(vW.xz * 2.3 - uTime * vec2(.2, .45) + 7.)) - .5) * .5 + (vec2(vn2(vW.xz * 7. + uTime * .9), vn2(vW.xz * 7.4 - uTime + 3.)) - .5) * .2; N = normalize(Ng + vec3(nn.x, 0., nn.y) * .5); al = uCol; f0 = .03; ro = .06;
#else
    al *= mix(1., .55, wet) * mix(1., .55, still); ro = mix(ro, .15 + .24 * ro, wet); ro = mix(ro, .035, still); vec2 rp = uRain > 0. && wet > .3 && dist < 15. ? rings(vW.xz, uTime) * smoothstep(15., 6., dist) * e * (1. - uCalm.w * .97) : vec2(0.); nn *= mix(1., .42, wet) * (1. - still); N = normalize(Ng + (T * nn.x + B * nn.y) * 1.1 + vec3(rp.x, 0., rp.y) * mix(.03, .085, still)); f0 = mix(f0, .03, wet);
#endif
#elif defined(FIG)
    N = normalize(Ng + (T * nn.x + B * nn.y) * smoothstep(9., 2., dist)); al *= mix(1., gr, .8);
#else
    float e = open(vW + Ng * .22) * uRain, big = vn2(uv * .9 + Ng.xz * 7.) * .6 + vn2(uv * 2.9 + 3.) * .4, run = vn2(vec2(uv.x * 3.1, uv.y * .28)) * .6 + vn2(vec2(uv.x * 13., uv.y * .5 + 5.)) * .25 + vn2(uv * 1.3) * .3 - .07; al *= gr * (.70 + .56 * big); wet = e * (.35 + .65 * smoothstep(.42, .72, run)); al *= mix(1., .66, wet) * mix(.62, 1., smoothstep(0., .9, vW.y + big * .5 + step(3.3, vW.y))); ro = mix(ro, .22 + .25 * ro, wet * .8); N = normalize(Ng + (T * nn.x + B * nn.y) * mix(1.15, .8, wet));
#endif
  }
  ro = clamp(ro * uM.x + uM.y, .03, 1.);
#endif
#ifdef HASC
  al *= vC;
#endif
#if defined(MAP) && !defined(GLOWMAP)
  al *= pic.rgb;
#endif
  vec3 Va = V;
#ifdef GLASS
  /* rain on the outside of it, and dirt */
  { vec2 q = abs(Ng.x) > .5 ? vW.zy : abs(Ng.y) > .5 ? vW.xz : vW.xy; float b = vn2(q * vec2(34., 7.) + vec2(0., uTime * .25)), c = vn2(q * 60.); N = normalize(Ng + (vec3(b, c, vn2(q * 21.)) - .5) * .22); ro = .09 + .2 * smoothstep(.5, .9, vn2(q * 2.3)); al *= 1.; }
#endif
#ifdef PANE
  /* a dark window with a room behind it. uGlow lights the room; a blind or a lampshade in some of them, by where they are */
  vec3 inside = vec3(0.);
  { vec3 a = abs(Ng); vec3 T = a.x > .5 ? vec3(0, 0, 1) : vec3(1, 0, 0); vec2 q = vec2(dot(vW, T), vW.y); vec3 r = -V; float tz = max(-dot(r, Ng), .05), rm = h21(floor(vec2(dot(vW, T) / 2.4, vW.y / 3.2)) + dot(floor(vW * a / 3.), vec3(1.)) * 7.); vec2 uvR = vec2(fract(dot(vW, T) / 2.4), fract(vW.y / 3.2)); vec2 rv = vec2(dot(r, T) / 2.4, r.y / 3.2) / tz; float dp = 1.9; float tx = (step(0., rv.x) - uvR.x) / (rv.x + sign(rv.x) * 1e-4), ty = (step(0., rv.y) - uvR.y) / (rv.y + sign(rv.y) * 1e-4), th = min(min(tx, ty), dp); vec2 h = uvR + rv * th; float back = step(dp - .001, th), ceil_ = step(ty, tx) * (1. - back) * step(0., rv.y); float lampAt = length((h - vec2(.35 + .3 * rm, .72)) * vec2(2.4, 3.2)); float room = .18 + .55 * exp(-lampAt * 1.3) * (.5 + .5 * back) + ceil_ * .35; room *= .75 + .5 * vn2(h * vec2(9., 11.) + rm * 30.); float blind = step(uvR.y, .0) ; float cur = smoothstep(.06, .0, min(uvR.x, 1. - uvR.x) - .10 - .06 * rm) * (.55 + .45 * sin(uvR.x * 190.)); room = mix(room, .30, cur); inside = vec3(room * room * 1.3) * uGlow * uLevel;
    float b = vn2(q * vec2(34., 7.)), c = vn2(q * 60.); N = normalize(Ng + (vec3(b, c, b * c) - .5) * .05); ro = .07; al *= .3; }
#endif
  vec3 W = vec3(0.), K = vec3(0.), Ws = vec3(0.), Ks = vec3(0.); float NoV = max(dot(N, V), .03), a = max(ro * ro, .0022);
#ifdef GROUND
  a = max(a, .012);
#endif
  float near_ = nearDark(vW, Ng) * bodies(vW, Ng);
  /* lamps */
  for (int i = 0; i < ${NL}; i++) { if (i >= uLN) break; vec3 L; float q, k = lampK(i, vW, L, q); if (k < 1e-5) continue; float ng = dot(Ng, L);
#ifdef FIG
    if (ng < -uM2.x) continue;
#else
    if (ng <= 0. && uM2.z <= 0.) continue;
#endif
    float s = shadow(i, vW, ng > 0. ? Ng : -Ng, q, nz); if (s <= 0.) continue; vec3 e = uLC[i].rgb * k * s; float Fr, nl = max(dot(N, L), 0.) * smoothstep(0., .08, ng);
    float d = nl;
#ifdef FIG
    d = max((dot(N, L) + uM2.x) / (1. + uM2.x), 0.); d *= d * .3 + .7; d += uM2.y * pow(1. - NoV, 3.) * max(ng * .5 + .5, 0.) * .5;
#endif
    if (uM2.z > 0.) d += uM2.z * max(-ng, 0.);
    float sp = ggx(N, V, L, a, NoV, f0, Fr) * Fr * 3.14159 * uSpec * smoothstep(0., .1, ng);
    if (uLC[i].w > .5) { K += e * d; Ks += e * sp; } else { W += e * d; Ws += e * sp; } }
  /* and what comes off everything they fall on */
  vec4 g = giAt(vW + Ng * .34, 0.), gn = giAt(vW + Ng * .34, 1.); W += uGiT * giE(g, N) * uGiK * near_ * 3.14159; K += uKept * giE(gn, N) * uGiK * near_ * 3.14159;
#ifndef FIG
  W *= mix(1., near_, .35);
#endif
#ifdef FIG
  /* the one light of their own, for whoever matters */
  { float in_ = smoothstep(1.35, 1.0, length((vW - uKey.xyz) * vec3(1., .75, 1.))) * uKey.w; if (in_ > 0.) { float kn = max((dot(N, uKeyL.xyz) + .25) / 1.25, 0.); W += vec3(kn * kn) * in_ * uKeyL.w; float Fr; Ws += vec3(ggx(N, V, uKeyL.xyz, max(a, .08), NoV, f0, Fr) * Fr * 3.) * in_ * uKeyL.w; } }
#endif
#ifdef FIG
  /* close under a lamp there is still a face in the light, and folds in a coat: cloth takes less and less of what is too much (skin has its own say: its wrap is more than .3) */
  if (uM2.x < .3) { float y = lum(W) + lum(K); float s = y > .55 ? (.55 + .75 * log(1. + (y - .55) / .75)) / y : 1.; W *= s; K *= s; }
#endif
  vec3 kc = al; if (uKeep < .5) { float gl = lum(al); al = mix(al, vec3(gl), uGrey); kc = al; } else W = mix(W, vec3(lum(W)), uGrey * .8);
  vec3 o = al * W / 3.14159 * (1. - uM2.w), k = kc * K / 3.14159 * (1. - uM2.w); vec3 mt = mix(vec3(1.), al * 3., uM2.w); o += Ws / 3.14159 * mt; k += Ks / 3.14159 * mt;
#ifdef FIG
  if (uKeep > .5) o += al * .010;       /* the scarf is never lost, even where nothing shines */
  for (int i = 0; i < 4; i++) { vec4 q = uRim[i]; if (q.w > 0.) o += vec3(1.) * q.w * smoothstep(1.2, .9, length((vW - q.xyz) * vec3(1., .7, 1.))) * pow(1. - max(dot(Ng, V), 0.), 3.); }
#endif
  float F = f0 + (max(1. - ro, f0) - f0) * pow(1. - NoV, 5.);
  float kr = 0.; vec3 R = vec3(0.);
#ifdef GROUND
  /* the road is a mirror with rain in it. Still water shows the street sharp; wet stone drags it down towards you */
  if (uRef > .5) { vec2 u = gl_FragCoord.xy / uRes; u.y = 1. - u.y; vec2 off = N.xz * vec2(.30, -.55) / (1. + dist * .10); float lod = mix(1.2 + ro * 6., .0, smoothstep(.10, .036, ro)), st = mix(.05 + ro * .9, .004, smoothstep(.12, .036, ro)), ws = 0., j = nz; vec4 S = vec4(0.);
    for (int i = 0; i < MTAPS; i++) { float f = (float(i) + j) / float(MTAPS) * 2. - 1., w = exp(-abs(f) * 2.4); vec2 p = u + off + vec2((h21(vec2(float(i), j * 91.)) - .5) * ro * .05, f * st); vec4 c = textureLod(tMir, clamp((p - .5) / 1.2 + .5, .002, .998), lod); c.rgb = min(c.rgb, vec3(9.)); S += vec4(c.rgb, c.a * lum(c.rgb)) * w; ws += w; } S /= ws;
    float Fm = .045 + .955 * pow(1. - max(dot(normalize(mix(Ng, N, .35)), V), 0.), 3.3); Fm *= mix(.95 * wet * (1. - ro), 1., mir); Fm = mix(Fm, .86, uCalm.w * mir * .95); R = S.rgb * Fm * uMirK; kr = S.a * Fm; o *= 1. - Fm * .8; k *= 1. - Fm * .8; }
#else
  { vec3 r = reflect(-V, N); vec4 q = giAt(vW + Ng * .4 + r * 1.2, 0.), qn = giAt(vW + Ng * .4 + r * 1.2, 1.); float up = smoothstep(-.1, .5, r.y); vec3 sk = uHaze * (.3 + 1.2 * up); o += (uGiT * giE(q, r) * uGiK * 1.3 + sk * open(vW + Ng * .3) * .8) * F * near_ * mt; k += uKept * giE(qn, r) * uGiK * 1.3 * F * near_; }
#endif
#ifdef PANE
  o += uKeep > .5 ? inside * uCol * 4. : inside * mix(uCol, vec3(lum(uCol)), uGrey) * .30;
#endif
#ifdef GLOW
  { vec3 e = uCol * uGlow * uLevel;
#ifdef HASC
    e *= vC;
#endif
#ifdef GLOWMAP
    e *= pic.rgb;
#endif
    if (uKeep > .5) k += e; else o += e * 1.0; }
#endif
  /* wet air between here and the lens */
  float ph = 1. - exp(-dist * uFog.x * mix(1., .55, smoothstep(2., 9., vW.y))); o = mix(o, uHaze, ph); k *= 1. - ph; if (uAir > 0.) { vec3 aw = vec3(0.), ak = vec3(0.); airglow(cameraPosition, vW, aw, ak, uAir); o += aw; k += ak; }
  if (uKeep < .5) o = mix(o, vec3(lum(o)), uGrey);
  float lo = lum(o), lk = lum(k); float keep = uKeep > .5 ? 1. : clamp((lk + kr) / max(lo + lk + lum(R), 1e-5), 0., 1.);
  vec3 c = min(o + k + R, vec3(60.));
#ifdef GLASS
  float cover = clamp(F * 1.5 + .10 + .25 * smoothstep(.45, .8, vn2(vW.yx * 3. + vW.z)), 0., .9); gl_FragColor = vec4(c, cover);
#else
  gl_FragColor = vec4(c, keep);
#endif
}`;

const FLATV = '#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 vW, vC; varying vec2 vU; void main(){\n#include <begin_vertex>\n#include <skinbase_vertex>\n#include <skinning_vertex>\n vU = uv; mat4 M = modelMatrix; vC = vec3(1.);\n#ifdef USE_INSTANCING\n M = M * instanceMatrix;\n#endif\n#ifdef USE_COLOR\n vC *= color.rgb;\n#endif\n#ifdef USE_INSTANCING_COLOR\n vC *= instanceColor.rgb;\n#endif\n vec4 w = M * vec4(transformed, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
/* a drop of rain that hangs: for an InstancedMesh of small solids, brightness in instanceColor. Close to the lens it goes soft and wide, as a drop on a film
   does, with a bright edge; further off it is a lens, with a point of light where the light goes in, a crescent where it comes out, and the street upside down in it */
function bead(U, crown) {
  const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...U }, defines: { TAPS: 1 } }, IN = `mat4 M = modelMatrix; vC = vec3(1.);
#ifdef USE_INSTANCING
  M = M * instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor.rgb;
#endif
`;
  if (crown) return new THREE.ShaderMaterial({ ...add, vertexShader: `varying vec3 vN2, vC; void main(){ ${IN} vec4 p = M * vec4(position, 1.); float d = length(p.xyz - cameraPosition); vN2 = (viewMatrix * vec4(mat3(M) * normal, 0.)).xyz; vC *= smoothstep(.5, 2.4, d); gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: 'varying vec3 vN2, vC; void main(){ vec3 n = normalize(vN2); gl_FragColor = vec4(min(vC, vec3(2.)) * (.16 + 1.1 * pow(max(dot(n, vec3(-.35, .75, .56)), 0.), 12.)), 0.); }' });
  /* the solid it is given is only where to look: the drop itself is worked out in every pixel, so it is round however near it comes */
  return new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, vertexShader: `${NOISE} ${LIGHT} uniform float uPx; varying vec3 vC, vL, vS; varying vec2 vQ; varying float vB; void main(){ ${IN} vec3 instC = vC, c = M[3].xyz, v = c - cameraPosition; float d = length(v), s = length(M[1].xyz); if (s < 1e-4 || d < .16) { gl_Position = vec4(2.); return; } v /= d; vec3 rt = normalize(cross(v, vec3(0., 1., 0.))), up = cross(rt, v);
  float r = .0036 * s, coc = .0070 * abs(d - 2.4) / 2.4 * smoothstep(2.4, .4, d) + max(0., d * uPx * .8 - r), R = r + coc; vB = coc / R; vec3 o = (M * vec4(position, 0.)).xyz; vec2 q = vec2(dot(o, rt), dot(o, up)) / (vec2(.0036, .030) * s); q = sign(q) * min(abs(q), vec2(1.)) * 1.7; vQ = q; vec3 p = c + rt * q.x * R + up * q.y * R * mix(1.9, 1.08, vB); vC *= .62 * min(1., (r * r) / (R * R) * 3. + .07) * smoothstep(.16, .36, d);
  vec3 D = vec3(0., 1., 0.); float best = 0.; for (int i = 0; i < ${NL}; i++) { if (i >= uLN) break; vec3 L; float a, k = lampK(i, c, L, a) * uLC[i].g; if (k > best) { best = k; D = L; } } vL = vec3(dot(D, rt), dot(D, up), -dot(D, v)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); vS = gl_Position.xyw;
  /* a crown of beads round a middle is not one drop: leave it the shape it came in */
  if (max(length(position.xz), abs(position.y) - .035) > .012) { gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.); vB = -1.; vL = (viewMatrix * vec4(mat3(M) * normal, 0.)).xyz; vC = instC * smoothstep(.5, 2.4, d); } }`,
    fragmentShader: `uniform sampler2D tMir; uniform float uRef; varying vec3 vC, vL, vS; varying vec2 vQ; varying float vB; void main(){ if (!gl_FrontFacing) discard; if (vB < 0.) { gl_FragColor = vec4(min(vC, vec3(2.)) * (.14 + 1.1 * pow(max(dot(normalize(vL), vec3(-.35, .75, .56)), 0.), 12.)), 0.); return; } vec2 q = vQ; q.x *= 1. + max(q.y, 0.) * .55 * (1. - vB); float r2 = dot(q, q); if (r2 > 1.) discard; float r = sqrt(r2), aa = fwidth(r) + .02; vec3 n = vec3(q, sqrt(1. - r2)), l = normalize(vL); float in_ = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 60.) * 7., out_ = smoothstep(.1, 1., dot(q, -l.xy) / max(length(l.xy), .25)) * smoothstep(.35, .85, r) * 1.6; vec3 sharp = vC * (.20 + in_ + out_ + .25 * r2), soft = vC * (.55 + .85 * smoothstep(.55, .92, r)), c = mix(sharp, soft, smoothstep(.35, .75, vB)) * smoothstep(1., 1. - aa, r);
  if (uRef > .5 && vB < .8) { vec2 s = vS.xy / vS.z * .5 + .5; s.y = 1. - s.y; vec3 m = textureLod(tMir, clamp((s + vec2(-n.x, n.y) * .22 - .5) / 1.2 + .5, .01, .99), 2.).rgb; c += min(m, vec3(2.)) * .35 * n.z * (1. - vB) * min(1., vC.r * 4.); } gl_FragColor = vec4(min(c, vec3(6.)), 0.); }` });
}
export function makeMaterials(U, lamps, KEEP) {
  const mats = new Map(), ids = new WeakMap(); let nid = 0, D = { TAPS: 5, MTAPS: 9, RINGS: 2 }, tex = null; const white = new THREE.Color(1, 1, 1);
  const key = spec => { let s = ''; for (const k of Object.keys(spec).sort()) { let v = spec[k]; if (v && v.isTexture) { if (!ids.has(v)) ids.set(v, ++nid); v = 'tex' + ids.get(v); } if (v !== undefined) s += k + ':' + (typeof v === 'object' && v !== null ? JSON.stringify(v) : v) + '|'; } return s; };
  function mat(spec) {
    const id = key(spec); let m = mats.get(id); if (m) return m; const { kind = 'plain', keep, glow = 0, lamp } = spec;
    if (keep !== undefined && !KEEP[keep]) throw new Error(`keep: '${keep}' is not a reason to keep colour. The reasons are ${Object.keys(KEEP).join(', ')}`);
    if (kind === 'shadow') { m = new THREE.MeshBasicMaterial(); m.colorWrite = false; m.depthWrite = false; m.userData = { keep: null, albedo: 0 }; mats.set(id, m); return m; }
    if (kind === 'bead' || kind === 'crown') { m = bead(U, kind === 'crown'); m.name = kind; m.userData = { keep: null, kind, albedo: 0 }; mats.set(id, m); return m; }
    const flat = kind === 'flat', k = KINDS[kind] || KINDS.plain; if (!flat && !KINDS[kind]) throw new Error(`no material kind "${kind}". There are: ${Object.keys(KINDS).join(' ')} shadow flat`);
    const col = new THREE.Color(), t = spec.tone ?? k.tone ?? 0.4; if (spec.color) { col.set(spec.color); if (!keep && kind !== 'neon' && !flat) col.lerp(white, 0.02); } else { col.set(flat ? '#ffffff' : k.tint); const l = col.r * 0.2126 + col.g * 0.7152 + col.b * 0.0722; col.multiplyScalar(t * t / l); }
    const uGlow = { value: glow }, uLevel = lamp ? lamps.level(lamp) : { value: 1 };
    if (flat) m = new THREE.ShaderMaterial({ vertexShader: FLATV, vertexColors: !!spec.vertex, fragmentShader: `varying vec3 vW, vC; varying vec2 vU; uniform vec3 uCol; uniform float uKeep, uGrey, uLevel;\n${spec.map ? 'uniform sampler2D tMap;' : ''} void main(){ vec3 c = uCol * uLevel * vC; ${spec.map ? 'vec4 p = texture2D(tMap, vU); if (p.a < .5) discard; c *= p.rgb;' : ''} if (uKeep < .5) c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), uGrey); gl_FragColor = vec4(c, uKeep); }`, uniforms: { uCol: { value: col }, uKeep: { value: keep ? 1 : 0 }, uGrey: U.uGrey, uLevel, tMap: { value: spec.map || null } }, side: spec.double ? THREE.DoubleSide : THREE.FrontSide });
    else {
      const metres = (METRES[k.tex] || 1) * (spec.scale || k.scale || 1), defs = { ...D }, v = k.v || 'STONE'; defs[v] = 1; if (k.river) defs.RIVER = 1; if (!k.tex) defs.NOTEX = 1; if (glow && v !== 'PANE') defs.GLOW = 1; if (spec.map) { defs.MAP = 1; if (glow) defs.GLOWMAP = 1; }
      m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: defs, vertexColors: !!spec.vertex, side: spec.double || k.thin ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...U, tTex: k.tex && tex ? { value: tex[k.tex] } : { value: null }, uCol: { value: col }, uM: { value: new THREE.Vector4(k.ro[0] * (spec.rough ?? 1), k.ro[1], spec.shine ?? k.f0, 1 / metres) }, uM2: { value: new THREE.Vector4(k.wrap || 0, k.sheen || 0, k.thin || 0, spec.metal ?? k.metal ?? 0) }, uM3: { value: new THREE.Vector4(k.tex === 'brick' || k.tex === 'tin' ? 1 : 0, 0, 0, 0) }, uKeep: { value: keep ? 1 : 0 }, uGlow, uLevel, tMap: { value: spec.map || null }, uCut: { value: spec.cut || 0 } } });
      if (v === 'GLASS') { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }
    }
    m.name = kind; m.userData = { keep: keep || null, kind, tex: k.tex || null, albedo: Math.min(0.75, col.r * 0.2126 + col.g * 0.7152 + col.b * 0.0722), glow, lamp: lamp || null }; mats.set(id, m); return m;
  }
  return { mat, mats, textures(t) { tex = t; for (const m of mats.values()) if (m.userData.tex && m.uniforms) m.uniforms.tTex.value = t[m.userData.tex]; }, tier(d) { D = d; for (const m of mats.values()) if (m.defines) { Object.assign(m.defines, d); m.needsUpdate = true; } } };
}
export { FLATV };
