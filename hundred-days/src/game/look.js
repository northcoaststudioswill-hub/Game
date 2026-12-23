/**
 * The look of the hour: one table of light, sky, haze and grading keyed by the clock, and the shader
 * code every material in the game shares.
 *
 * The shared code replaces a few of three.js's own shader chunks when this file is imported, before
 * anything compiles, so it reaches every built-in material whoever makes it:
 *   fog        distance haze that thickens low down and warms toward the sun (linear light, before tone)
 *   surface    rain (dark stone, puddles, ripples) and settled snow on upward faces
 *   tone       one filmic curve and grade, used by the post pass and by direct rendering alike,
 *              never both: three only adds it when a material draws straight to the screen
 * Shared uniforms are plain objects on purpose: three clones vectors per material but keeps plain
 * objects by reference, so writing to SHARED updates every material.
 */
import * as THREE from 'three';
import { STILL, STILL_SURFACE, UNIFORMS as STILL_UNIFORMS } from './still/glsl.js';

/* ------------------------------------------------------------------ the table */

// One row per key hour; everything between is eased. Radiance values are scene-linear multiples of the colour.
//  zenith/haze/glow: sky overhead, at the horizon, and at the horizon under the sun
//  light, lightI:    sun or moon (the moon takes over while lightI is 0)
//  sky:              brightness of the sky dome and of what it lights
//  fill, fillI:      soft extra ambient, mostly for night
//  mist:             haze per metre;  exposure;  sat, shade, high, contrast: the grade
//  cloudLit/cloudDim
export const HOURS = [
  { h: 0, zenith: '#0b1a32', haze: '#1a2c46', glow: '#283c58', light: '#aac4ea', lightI: 0.62, sky: 0.42, fill: '#4c6e9c', ground: '#2a2430', fillI: 0.68, mist: 0.007, exposure: 1.75, sat: 0.94, shade: '#a6b6cc', high: '#fff0dc', contrast: 1.1, cloudLit: '#384c68', cloudDim: '#131f34' },
  { h: 4.4, zenith: '#0e2039', haze: '#253b56', glow: '#374b66', light: '#aac4ea', lightI: 0.5, sky: 0.45, fill: '#4c6e9c', ground: '#2a2430', fillI: 0.68, mist: 0.007, exposure: 1.75, sat: 0.94, shade: '#a6b6cc', high: '#fff0dc', contrast: 1.1, cloudLit: '#42507a', cloudDim: '#1a2340' },
  { h: 5.3, zenith: '#32456f', haze: '#838399', glow: '#dc9c80', light: '#ffb48a', lightI: 0.0, sky: 0.72, fill: '#7484b4', ground: '#4a3c3c', fillI: 0.3, mist: 0.018, exposure: 1.4, sat: 1.0, shade: '#a4aee0', high: '#ffe6d2', contrast: 1.02, cloudLit: '#e8a088', cloudDim: '#5a5a7c' },
  { h: 6.3, zenith: '#6386ac', haze: '#bfb8b4', glow: '#ffcf9e', light: '#ffb478', lightI: 2.5, sky: 0.85, fill: '#90a4cc', ground: '#6a5444', fillI: 0.22, mist: 0.017, exposure: 1.12, sat: 1.04, shade: '#a8b4e0', high: '#ffeeda', contrast: 1.02, cloudLit: '#ffd8b0', cloudDim: '#8c8ca8' },
  { h: 8, zenith: '#5a86b4', haze: '#c2cace', glow: '#ffe2b0', light: '#ffd6a2', lightI: 3.3, sky: 0.92, fill: '#a6bcdc', ground: '#8e7356', fillI: 0.5, mist: 0.0085, exposure: 1.02, sat: 1.06, shade: '#b8c0dc', high: '#fff4e4', contrast: 1.05, cloudLit: '#fff0dc', cloudDim: '#a0acc4' },
  { h: 11, zenith: '#4d7cae', haze: '#b8c8d4', glow: '#efe6d4', light: '#fff0d8', lightI: 3.6, sky: 0.95, fill: '#b4c0d4', ground: '#a88c70', fillI: 0.58, mist: 0.0045, exposure: 0.87, sat: 1.08, shade: '#bcc6de', high: '#fff8ee', contrast: 1.09, cloudLit: '#ffffff', cloudDim: '#a4b2ca' },
  { h: 14, zenith: '#4d7cae', haze: '#bcc6d0', glow: '#f2e4c8', light: '#ffedce', lightI: 3.6, sky: 0.95, fill: '#b4c0d4', ground: '#a88c70', fillI: 0.58, mist: 0.0046, exposure: 0.87, sat: 1.08, shade: '#bcc4de', high: '#fff6e8', contrast: 1.09, cloudLit: '#fffaf2', cloudDim: '#a4b0c8' },
  { h: 16.6, zenith: '#5680ac', haze: '#c8c0b2', glow: '#ecc488', light: '#ffd296', lightI: 3.7, sky: 0.88, fill: '#a4b4d8', ground: '#96704e', fillI: 0.52, mist: 0.0055, exposure: 0.99, sat: 1.1, shade: '#b4b8da', high: '#fff0d8', contrast: 1.07, cloudLit: '#ffecc8', cloudDim: '#a0a2bc' },
  { h: 18.4, zenith: '#4c739a', haze: '#b0a498', glow: '#e09a5c', light: '#ffac66', lightI: 3.6, sky: 0.78, fill: '#8c94c8', ground: '#6a4a3c', fillI: 0.46, mist: 0.0055, exposure: 1.12, sat: 1.05, shade: '#acb2d2', high: '#ffe8cc', contrast: 1.05, cloudLit: '#ffbc84', cloudDim: '#80849a' },
  { h: 19.6, zenith: '#2c5078', haze: '#6e7a88', glow: '#c8764c', light: '#ff9560', lightI: 1.5, sky: 0.68, fill: '#7084ac', ground: '#4a3840', fillI: 0.38, mist: 0.0065, exposure: 1.32, sat: 1.02, shade: '#a8b2d0', high: '#ffe4cc', contrast: 1.07, cloudLit: '#f0a080', cloudDim: '#4a5268' },
  { h: 20.4, zenith: '#17345a', haze: '#3f566e', glow: '#8c7068', light: '#9db8f0', lightI: 0.0, sky: 0.56, fill: '#5478a6', ground: '#322c3c', fillI: 0.46, mist: 0.0075, exposure: 1.6, sat: 0.98, shade: '#a4b4cc', high: '#ffeed8', contrast: 1.08, cloudLit: '#7a6c7c', cloudDim: '#283650' },
  { h: 21.6, zenith: '#0c1c36', haze: '#1e3250', glow: '#2e4260', light: '#aac4ea', lightI: 0.6, sky: 0.44, fill: '#4c6e9c', ground: '#2a2430', fillI: 0.68, mist: 0.007, exposure: 1.75, sat: 0.94, shade: '#a6b6cc', high: '#fff0dc', contrast: 1.1, cloudLit: '#3c506e', cloudDim: '#152238' },
];
HOURS.push({ ...HOURS[0], h: 24 });

/** Everything that isn't tied to the hour. */
export const LOOK = {
  sunrise: 5.5, sunset: 20.1, sunHigh: 0.9, // sun path: hours, and radians at noon
  moonrise: 20.5, moonset: 29.2, moonHigh: 0.82,
  glow: { day: 1.7, night: 1.15 }, // gain on every emissive part (core, bulbs, windows, eyes)
  lamp: { color: '#ffbe7c', intensity: 34, reach: 11, decay: 2.1, drop: 0.45 },
  heart: { boost: 1.05, color: '#ffb465' },
  bloom: { threshold: 1.0, knee: 0.6, strength: 0.2, mist: 0.25 },
  ao: { radius: 0.7, power: 2.3, strength: 1.0, reach: 45 },
  shafts: 0.38,
  vignette: 0.24,
  dof: 2.0, // blur radius in half-resolution pixels at 800 lines
  fail: { sat: 0.5, cool: 0.1, dim: 0.14 }, // how far the picture goes as the reserve runs out
  rain: { sun: 0.12, sky: 0.74, mist: 0.011, sat: 0.96 },
  env: { every: 0.34 }, // game hours between refreshes of the reflection map
};

/* ------------------------------------------------------------------ sampling the table */

const COLORS = ['zenith', 'haze', 'glow', 'light', 'fill', 'ground', 'shade', 'high', 'cloudLit', 'cloudDim'];
const NUMS = ['lightI', 'sky', 'fillI', 'mist', 'exposure', 'sat', 'contrast'];
const ROWS = HOURS.map((r) => ({ ...r, ...Object.fromEntries(COLORS.map((c) => [c, new THREE.Color(r[c])])) }));
const now = Object.fromEntries([...COLORS.map((c) => [c, new THREE.Color()]), ...NUMS.map((n) => [n, 0])]);

/** The table at an hour (one shared result object). */
export function lookAt(h) {
  let k = 0;
  while (k < ROWS.length - 2 && ROWS[k + 1].h <= h) k++;
  const a = ROWS[k], b = ROWS[k + 1], u = Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)));
  for (const c of COLORS) now[c].lerpColors(a[c], b[c], u);
  for (const n of NUMS) now[n] = a[n] + (b[n] - a[n]) * u;
  return now;
}

/* ------------------------------------------------------------------ shared uniforms */

const v4 = (x = 0, y = 0, z = 0, w = 0) => ({ x, y, z, w });
export const set4 = (o, x, y, z, w) => { o.x = x; o.y = y; o.z = z; o.w = w; };
export const setRGB = (o, c, k = 1, w = o.w) => { o.x = c.r * k; o.y = c.g * k; o.z = c.b * k; o.w = w; };
export const SHARED = {
  uHazeA: { value: v4() }, // haze colour, density per metre
  uHazeB: { value: v4() }, // haze colour toward the sun, how fast it thins with height
  uHazeC: { value: v4(0, 1, 0, 0) }, // sun direction, emissive gain
  uHazeD: { value: v4() }, // sky overhead, how strongly the sun side burns at the horizon
  uSurface: { value: v4() }, // wet film, puddles, time, snow cover
  uGradeA: { value: v4(1, 1, 1, 1) }, // shadow tint, saturation
  uGradeB: { value: v4(1, 1, 1, 1) }, // highlight tint, contrast
  uGradeC: { value: v4() }, // failing 0..1, spare
  ...STILL_UNIFORMS, // what has stopped (still/glsl.js)
};

/* ------------------------------------------------------------------ GLSL */

export const HAZE = /* glsl */`
uniform vec4 uHazeA, uHazeB, uHazeC, uHazeD, uSurface;
vec3 hazeColor(vec3 d) {
  float s = max(dot(d, uHazeC.xyz), 0.0);
  return mix(uHazeA.rgb, uHazeB.rgb, clamp(0.3 * s + 0.7 * s * s * s * s, 0.0, 1.0));
}
// the clear sky in a direction. Far roofs and hills fade into this, not into the horizon colour, so they never stand
// as a flat band against it
vec3 skyBehind(vec3 d) {
  float y = max(d.y, 0.0), side = max(dot(normalize(d.xz + 1e-4), normalize(uHazeC.xz + 1e-4)), 0.0);
  vec3 c = mix(uHazeD.rgb, hazeColor(d), exp(-y * 4.2));
  return mix(c, uHazeB.rgb * 0.95, uHazeD.w * side * side * exp(-y * 6.0) * 0.8);
}
float hazeAmount(vec3 ray) { // ray: camera to surface, world space
  if (uHazeA.w < 0.0) return 0.0; // the map: the air is clear all the way down (ui/stage.js)
  float l = length(ray), t = ray.y * uHazeB.w;
  float low = exp(-max(cameraPosition.y, 0.0) * uHazeB.w) * (abs(t) > 1e-3 ? (1.0 - exp(-t)) / t : 1.0);
  float far = l / 125.0; far *= far; // the last streets dissolve into the sky
  return 1.0 - exp(-(uHazeA.w * max(l - 3.0, 0.0) * low + far * far * far * 2.5));
}`;

export const NOISE = /* glsl */`
float lhdHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float lhdNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lhdHash(i), lhdHash(i + vec2(1, 0)), f.x), mix(lhdHash(i + vec2(0, 1)), lhdHash(i + vec2(1, 1)), f.x), f.y);
}
float lhdPuddle(vec2 p, float amount) {
  float n = lhdNoise(p * 0.42) * 0.62 + lhdNoise(p * 1.25 + 7.3) * 0.28 + lhdNoise(p * 4.1) * 0.1;
  float e = 0.86 - 0.44 * amount;
  return smoothstep(e, e + 0.09, n);
}
vec2 lhdRipple(vec2 p, float t) { // slope of expanding rings, one drop per cell
  vec2 s = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = p * (k == 0 ? 2.6 : 3.7) + float(k) * 5.7, c = floor(q);
    float h = lhdHash(c), age = fract(t * (0.9 + h * 0.5) + h * 7.0);
    vec2 d = fract(q) - 0.5 - (vec2(lhdHash(c + 3.1), lhdHash(c + 9.7)) - 0.5) * 0.4;
    float l = length(d), w = (l - age * 0.42) * 26.0;
    s += d / max(l, 1e-3) * sin(w) * exp(-w * w * 0.12) * (1.0 - age);
  }
  return s;
}`;

export const TONE = /* glsl */`
uniform vec4 uGradeA, uGradeB, uGradeC;
vec3 lhdCurve(vec3 x) { return (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); }
vec3 lhdTone(vec3 c) { // c is already exposed
  c = max(c, vec3(0.0));
  float warm = smoothstep(0.02, 0.5, c.r - c.b * 1.25); // lamplight, brass and the core keep their colour to the end
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = 0.18 * pow(c / 0.18 + 1e-5, vec3(uGradeB.w));
  float m = max(c.r, max(c.g, c.b)) + 1e-5;
  c = mix(lhdCurve(c), c * (lhdCurve(vec3(m)).x / m), 0.45); // half per channel, half keeping the hue
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c *= mix(uGradeA.rgb, uGradeB.rgb, smoothstep(0.0, 0.5, l));
  c += (uGradeA.rgb - 0.35) * 0.012 * (1.0 - smoothstep(0.0, 0.16, l)); // shadows never close completely
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, mix(uGradeA.w, max(uGradeA.w, 1.0), warm * uGradeC.x));
  return clamp(c, 0.0, 1.0);
}`;

const SURFACE = /* glsl */`
#ifdef USE_FOG
#ifndef USE_SKINNING
totalEmissiveRadiance *= uHazeC.w; // the city's lights; eyes keep their own level
#endif
if (uSurface.x + uSurface.w > 0.002) {
  vec3 lhdN = normalize((vec4(normal, 0.0) * viewMatrix).xyz), lhdP = cameraPosition + vHazeRay;
  float lhdUp = smoothstep(0.45, 0.95, lhdN.y);
#if defined(USE_SKINNING)
  float lhdBody = 0.35;
#else
  float lhdBody = 1.0;
#endif
  if (uSurface.x > 0.002) {
    float porous = clamp(roughnessFactor * 1.15, 0.0, 1.0) * (1.0 - metalnessFactor);
    float streak = lhdNoise(vec2((lhdP.x + lhdP.z) * 1.7, lhdP.y * 0.35));
    float damp = uSurface.x * mix(0.45 + 0.55 * streak, 1.0, lhdUp) * lhdBody;
    diffuseColor.rgb *= 1.0 - 0.42 * damp * porous;
    roughnessFactor = mix(roughnessFactor, mix(roughnessFactor * 0.62, 0.34, lhdUp), damp);
    float floor_ = lhdUp * (1.0 - smoothstep(0.03, 0.12, lhdP.y));
    if (floor_ > 0.01) {
      float dist = length(vHazeRay), pud = lhdPuddle(lhdP.xz, uSurface.y) * floor_;
      vec2 rip = dist < 11.0 ? lhdRipple(lhdP.xz, uSurface.z) * uSurface.x * (1.0 - dist / 11.0) : vec2(0.0);
      roughnessFactor = mix(roughnessFactor, 0.12, pud);
      diffuseColor.rgb *= 1.0 - 0.3 * pud;
      vec3 w = normalize(mix(lhdN, vec3(0.0, 1.0, 0.0), pud) + vec3(rip.x, 0.0, rip.y) * (0.05 + 0.16 * pud));
      normal = normalize((viewMatrix * vec4(w, 0.0)).xyz);
    }
  }
#ifndef USE_SKINNING
  if (uSurface.w > 0.002) {
    float n = lhdNoise(lhdP.xz * 1.6) * 0.6 + lhdNoise(lhdP.xz * 6.0 + lhdP.y) * 0.4;
    float lie = (1.0 - smoothstep(0.02, 0.3, emissive.r)) * smoothstep(1.02 - uSurface.w, 1.32 - uSurface.w, n * 0.45 + smoothstep(0.3, 0.9, lhdN.y) * 0.75) * smoothstep(0.25, 0.6, lhdN.y);
#ifdef LHD_TROD
    float lhdOff = clamp(LHD_TROD, 0.0, 1.0); lie *= 1.0 - lhdOff * 0.82; // trodden to slush, or water
    diffuseColor.rgb *= 1.0 - 0.3 * lhdOff * uSurface.w; roughnessFactor = mix(roughnessFactor, 0.42, 0.6 * lhdOff * uSurface.w);
#endif
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.76, 0.85) * (0.9 + 0.2 * n), lie * 0.95);
    if (length(vHazeRay) < 24.0) { // soft drifts and trodden hollows
      vec2 q = lhdP.xz * 1.6; float e = 0.12, a = lhdNoise(q) + 0.35 * lhdNoise(q * 3.1);
      vec3 w = normalize(lhdN + lie * 0.42 * vec3(a - lhdNoise(q + vec2(e, 0.0)) - 0.35 * lhdNoise((q + vec2(e, 0.0)) * 3.1), 0.0, a - lhdNoise(q + vec2(0.0, e)) - 0.35 * lhdNoise((q + vec2(0.0, e)) * 3.1)) / 0.24);
      normal = normalize((viewMatrix * vec4(w, 0.0)).xyz);
    }
    roughnessFactor = mix(roughnessFactor, 0.85, lie); metalnessFactor *= 1.0 - lie;
    totalEmissiveRadiance *= 1.0 - lie;
  }
#endif
}
${STILL_SURFACE}
#endif
`;

const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\n  varying vec3 vHazeRay;\n#endif\n';
C.fog_vertex = '#ifdef USE_FOG\n  vHazeRay = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;\n#endif\n';
C.fog_pars_fragment = `#ifdef USE_FOG\n  varying vec3 vHazeRay;\n${HAZE}${STILL}\n#ifdef STANDARD\n${NOISE}\n#endif\n#endif\n`;
C.fog_fragment = ''; // haze belongs in linear light, so it is added with the final colour instead
C.opaque_fragment += `
#ifdef USE_FOG
  { vec3 hd = normalize(vHazeRay); float hl = length(vHazeRay);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, stillSky(mix(hazeColor(hd), skyBehind(hd), smoothstep(45.0, 100.0, hl)), hd), min(hazeAmount(vHazeRay), 0.93)); }
#endif
#ifndef TONE_MAPPING
  gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(12.0)); // keeps a single hot sample from defeating the multisampling
#endif
`;
// the glare of a lamp on wet stone rolls off instead of burning out
C.lights_fragment_end += `
#if defined( USE_FOG ) && defined( STANDARD ) && ! defined( USE_SKINNING )
  if (uSurface.x > 0.002) { vec3 s = reflectedLight.directSpecular; reflectedLight.directSpecular = s / (1.0 + max(s.r, max(s.g, s.b)) * 2.2 * uSurface.x); }
#endif
`;
// a lamp is a pane of glass, not a point: what hangs right beside one is lit well, not burnt out
C.lights_pars_begin = C.lights_pars_begin.replace('1.0 / max( pow( lightDistance, decayExponent ), 0.01 )', '1.0 / ( pow( lightDistance, decayExponent ) + 0.8 )');
C.lights_physical_fragment = SURFACE + C.lights_physical_fragment;
// Lights that throw nothing here cost nothing here: lamps by day or out of reach, the Heartwell's shadow by day, and
// the sun on faces turned away from it (three.js itself shades and filters shadows for all of them, everywhere).
C.lights_fragment_begin = C.lights_fragment_begin
  .replace('( directLight.visible && receiveShadow ) ? getPointShadow(', '( directLight.visible && receiveShadow && pointLightShadow.shadowIntensity > 0.001 ) ? getPointShadow(')
  .replace('getSunLightInfo( sunLight, directLight );', 'getSunLightInfo( sunLight, directLight );\n\t\tdirectLight.visible = dot( geometryNormal, directLight.direction ) > 0.0 && sunLight.color.r > 0.0004;')
  .replaceAll('RE_Direct( directLight,', 'if ( directLight.visible ) RE_Direct( directLight,');
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  `${TONE}\nvec3 CustomToneMapping( vec3 color ) { return lhdTone( color * toneMappingExposure ); }`);
// cloth seen from its inner side (collars, cuffs) is moved off its own shadow toward the viewer, not further into it
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('vSunShadowWorldNormal * sunLightShadow.shadowNormalBias', `vSunShadowWorldNormal * sunLightShadow.shadowNormalBias
#if defined( LHD_CLOTH )
 * ( gl_FrontFacing ? 1.0 : - 1.0 )
#endif
`);
// one filtered read instead of five where the map asks for no softening (Low)
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('if ( frustumTest ) {', 'if ( frustumTest && shadowRadius < 1.0 ) shadow = texture( shadowMap, shadowCoord.xyz );\n\t\t\telse if ( frustumTest ) {');
for (const s of Object.values(THREE.ShaderLib)) Object.assign(s.uniforms, SHARED);
