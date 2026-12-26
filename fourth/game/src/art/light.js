// One sun, flat colour, three tones, and every shadow cobalt blue. All Lambert materials of the game are shaded here.
// Three shadow pictures: [0] near the players, everything but them. [1] the whole town, redrawn when the sun has moved.
// [2] only the two players: their shadows are not blue, they are pink and green.
// This file is written with one statement per line on purpose: a comment has swallowed code in three games.
import * as THREE from 'three';
import { PLAYER } from './palette.js';

const color = c => ({ value: new THREE.Color(c) });
export const U = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(.3, .8, .5).normalize() },
  uSky: { value: new THREE.Vector3(.3, .8, .5).normalize() },     // where the sun is painted; in the photograph the light comes from elsewhere
  uLit: color('#fff6e0'),
  uShade: color('#7f92ea'),
  uDeep: color('#2440a8'),
  uSea: color('#0f93a6'),
  uGlint: color('#fff6e0'),
  uPaper: color('#ffffff'),
  uCalm: { value: 0 },       // evening: long shadows are pattern enough, the floors grow quiet
  uP0: color(PLAYER[0]),
  uP1: color(PLAYER[1]),
  uAt0: { value: new THREE.Vector3() },
  uAt1: { value: new THREE.Vector3() },
  uDuoUp: { value: 0 },      // 1: their coloured shadows fall on the floor only, not into other people's faces
};

const PARS = /* glsl */`
uniform float uTime;
uniform vec3 uSky;
uniform float uDuoUp;
uniform vec3 uPaper;
uniform float uCalm;
uniform vec3 uSun, uLit, uShade, uDeep, uSea, uGlint, uP0, uP1, uAt0, uAt1;
float sOwn = 0.;
float sFlat = 0.;
float pHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float pNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(pHash(i), pHash(i + vec2(1., 0.)), f.x), mix(pHash(i + vec2(0., 1.)), pHash(i + vec2(1., 1.)), f.x), f.y);
}
// a crisp edge that never gets thinner than a pixel, and melts into an even tone when the pattern is too small to see
float pEdge(float e, float x) { float w = max(fwidth(x), 1e-4); return smoothstep(e - w, e + w, x); }
float pFar(float x) { return 1. - smoothstep(.35, .9, fwidth(x)); }
// ---- the floors of the town, one per district, all pale so that the two stand out on every one of them
const vec3 pBlue = vec3(.40, .66, .80);
float pTri(float x) { return abs(fract(x) - .5) * 2.; }
float pRect(vec2 p, vec2 c, vec2 h, float r) { vec2 q = abs(p - c) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float pIn(float d) { float w = max(fwidth(d), 1e-4); return 1. - smoothstep(-w, w, d); }
vec3 pSlabs(vec3 a, vec2 q) {
  q.x += step(.5, fract(floor(q.y) * .5)) * .5;
  return a * mix(.975, .94 + .07 * pHash(floor(q)), pFar(q.x) * pFar(q.y));
}
vec3 pSquare(vec3 a, vec3 p) {
  vec3 blue = pBlue, rose = a * vec3(1., .82, .66), gold = a * vec3(1., .90, .62), c = pSlabs(a, p.xz / 1.7);
  vec2 v = p.xz - vec2(0., 1.);
  float r = length(v), k = pTri(atan(v.y, v.x) / 6.2832 * 16.), k2 = pTri(atan(v.y, v.x) / 6.2832 * 16. + .5);
  c = mix(c, a, pIn(r - 12.4));
  c = mix(c, blue, pIn(r - mix(6.2, 12., k2)));
  c = mix(c, rose, pIn(r - mix(5., 10.4, k)));
  c = mix(c, a, pIn(r - 5.));
  c = mix(c, mix(gold, blue, pEdge(.5, k)), pIn(abs(r - 4.1) - .45));
  c = mix(c, blue, pIn(abs(r - 12.6) - .16));
  // the promenade along the water
  float w = p.z - 15.4, x = p.z / 1.5 + sin(p.x * .7) * .55;
  vec3 wave = mix(mix(a, blue, .5), mix(a, blue, pEdge(.5, pTri(x * .5))), pFar(x));
  c = mix(c, wave, pIn(-w));
  return mix(c, gold, pIn(abs(w) - .22));
}
vec3 pStreet(vec3 a, vec3 p) {
  vec3 rose = a * vec3(1., .84, .70), blue = pBlue * .92;
  vec2 q = vec2(p.x + p.z, p.x - p.z) / 2.6, f = fract(q), i = floor(q);
  float far = pFar(q.x) * pFar(q.y);
  vec3 c = mix(mix(a, rose, .5), mix(a, rose, step(.5, fract((i.x + i.y) * .5))), far);
  vec2 g = abs(f - .5);
  return mix(c, blue, step(.40, min(g.x, g.y)) * far);
}
vec3 pTerrazzo(vec3 a, vec3 p) {
  vec2 q = p.xz * 2.2, i = floor(q), f = fract(q) - .5;
  float h = pHash(i), far = pFar(q.x) * pFar(q.y);
  vec2 o = vec2(pHash(i + 7.3), pHash(i + 3.1)) * .5 - .25;
  vec3 chip = h < .3 ? a * vec3(1., .66, .50) : h < .55 ? a * vec3(.50, .72, .90) : h < .8 ? a * vec3(.98, .84, .46) : a * .80;
  float d = max(abs(f.x - o.x) + abs(f.y - o.y) * .6, abs(f.y - o.y)) - .10 - .10 * h;
  return mix(a, chip, step(d, 0.) * far);
}
vec3 pLawn(vec3 c, vec3 a, vec3 p, vec2 at, vec2 half_) {
  float d = pRect(p.xz, at, half_, 1.2);
  vec3 g = mix(vec3(.60, .70, .24), vec3(.68, .77, .31), pEdge(.5, pTri((p.x + p.z) / 3.6)));
  c = mix(c, a * vec3(1., .97, .92), pIn(d - .95));
  vec2 q = p.xz * 2.4, i = floor(q);
  float h = pHash(i), bed = pIn(d - .70) * (1. - pIn(d - .02));
  vec3 bloom = h < .4 ? vec3(.96, .42, .10) : h < .7 ? vec3(1., .75, .10) : vec3(1., .95, .86);
  c = mix(c, mix(vec3(.05, .22, .24), bloom, step(length(fract(q) - .5), .40)), bed);
  return mix(c, g, pIn(d));
}
vec3 pGarden(vec3 a, vec3 p) {
  vec3 c = pTerrazzo(a, p);
  c = pLawn(c, a, p, vec2(12.2, -57.), vec2(8.2, 4.));
  c = pLawn(c, a, p, vec2(-29.5, -57.), vec2(4.6, 4.));
  return pLawn(c, a, p, vec2(31., -57.), vec2(3.4, 4.));
}
vec3 pMarble(vec3 a, vec3 p) {
  vec3 blue = mix(pBlue, a, .18), gold = a * vec3(1., .88, .58);
  vec2 q = vec2(p.x + p.z, p.x - p.z) / 3.4, i = floor(q);
  float far = pFar(q.x) * pFar(q.y), vein = pNoise(p.xz * .5 + pNoise(p.xz * 1.3) * 1.6);
  vec3 c = mix(mix(a, blue, .5), mix(a, blue, step(.5, fract((i.x + i.y) * .5))), far);
  c *= mix(1., .955, pIn(abs(vein - .5) - .018));
  vec2 v = p.xz - vec2(0., -88.);
  float r = length(v), k = pTri(atan(v.y, v.x) / 6.2832 * 12.);
  c = mix(c, a, pIn(r - 6.4));
  c = mix(c, gold, pIn(r - mix(3.2, 6., k)));
  return mix(c, blue * .92, pIn(abs(r - 6.5) - .14));
}
vec3 pFloor(vec3 a, vec3 p) {
  vec3 c = p.y < 3. ? pSquare(a, p) : p.y < 9. ? pStreet(a, p) : p.y < 17. ? pGarden(a, p) : pMarble(a, p);
  return mix(c, a, uCalm);
}
vec3 pPattern(int kind, vec3 a, vec3 b, vec3 p, vec3 n, vec4 par) {
  if (kind == 1) { // roof tiles: rows down the slope, rolls across it
    vec3 side = normalize(cross(n, vec3(0., 1., 0.)) + vec3(1e-4, 0., 0.));
    float row = p.y / .30, roll = dot(p, side) / .46 + step(.5, fract(floor(row) * .5)) * .5;
    float k = max(1. - pEdge(.24, fract(row)), 1. - pEdge(.22, fract(roll)));
    float tone = pHash(floor(vec2(roll, row)));
    return mix(a * .93, mix(a * (.95 + .10 * tone), a * .78, k), pFar(row) * pFar(roll));
  }
  if (kind == 2) { // awning
    float x = dot(p, par.xyz) / par.w, f = abs(fract(x * .5) - .5) * 2.;
    return mix((a + b) * .5, mix(a, b, pEdge(.5, f)), pFar(x));
  }
  if (kind == 3) { // stone: the villa's terrace is laid in marble, everywhere else it is only stone
    if (n.y > .9 && abs(p.y - 21.) < .06) return mix(pMarble(a, p), a, uCalm);
    return a * mix(1., .965, pEdge(.56, pNoise(p.xz * .5 + p.y)));
  }
  if (kind == 4) return n.y > .9 ? pFloor(a, p) : a;
  if (kind == 5) { // plaster: broad brush, two tones, no grain
    vec2 q = abs(n.y) > .6 ? p.xz : vec2(p.x + p.z, p.y * 1.6);
    return a * mix(1., .955, pEdge(.56, pNoise(q * .23) * .7 + pNoise(q * .9) * .3));
  }
  if (kind == 7) return a * mix(1., .92, pEdge(.52, pNoise(p.xz * .16) * .7 + pNoise(p.xz * .8) * .3));
  if (kind == 8) return a * mix(1., 1.28, pEdge(.60, pNoise(vec2(p.x + p.z * .7, p.y + p.z * .3) * 1.3)));
  return a;
}
// leaves and awnings between the lens and one of the two open a round window, so their faces are seen
bool pHides(vec3 p, vec3 who) {
  vec3 a = who - cameraPosition, b = p - cameraPosition;
  float l = length(a), t = dot(b, a) / (l * l);
  return t > .05 && t < 1. - 1.1 / l && length(b - a * t) < 1.05 + .012 * l;
}
void pWindow(int kind, vec3 p) { if ((kind == 8 || kind == 2) && (pHides(p, uAt0) || pHides(p, uAt1))) discard; }
vec3 pSea(vec3 p, vec3 v) {
  float d = length(cameraPosition - p), t = uTime * .22;
  vec2 q = p.xz * vec2(.055, .16);
  float broad = pNoise(q + vec2(t * .3, 0.)) * .65 + pNoise(q * 2.7 + vec2(-t * .5, t * .2)) * .35;
  vec3 c = mix(uSea, uSea * .80 + vec3(.0, .01, .05), pEdge(.56, broad));
  c = mix(c, uSea * 1.18 + vec3(.02, .05, .04), 1. - pEdge(.33, broad));
  vec2 g = p.xz * vec2(.22, .75) + vec2(t, t * .6);
  float fine = pNoise(g + pNoise(g * .35) * 2.), path = pow(max(0., dot(normalize(reflect(-v, vec3(0., 1., 0.)) * vec3(1., .6, 1.)), normalize(uSky * vec3(1., .6, 1.)))), 14.);
  float dash = pEdge(.80 - .34 * path, fine) * (1. - smoothstep(110., 480., d));
  c = mix(c, uGlint, dash);
  c = mix(c, uGlint, smoothstep(110., 480., d) * pEdge(.30, path * (.55 + .9 * pNoise(p.xz * vec2(.012, .05)))));
  // foam where the water meets the town: one thick torn line that breathes, one thin one further out
  if (abs(p.x) < 60. && p.z > -170. && p.z < 60.) {
    float e = min(min(pRect(p.xz, vec2(0., -13.), vec2(40., 39.), .1), pRect(p.xz, vec2(0., -66.), vec2(36., 16.), .1)), min(pRect(p.xz, vec2(0., -98.), vec2(32., 18.), .1), pRect(p.xz, vec2(10., 35.), vec2(1.9, 9.), .1)));
    float torn = pNoise(p.xz * .55 + vec2(t * .8, -t)) * .7 + pNoise(p.xz * 1.9 - t) * .3, breath = .5 + .5 * sin(uTime * .9 + pNoise(p.xz * .12) * 6.);
    vec3 foam = uGlint * .5 + .5;
    c = mix(c, foam, pIn(e - .25 - 1.0 * torn * (.5 + .5 * breath)));
    c = mix(c, foam, pIn(abs(e - 3.1 - 1.2 * torn - .9 * breath) - .16) * step(.42, torn));
  }
  return c;
}
vec3 pShade(vec3 a, vec3 n, float sh) {
  float d = dot(n, uSun), lit = smoothstep(0., .05, d) * sh;
  float half_ = .90 + .10 * smoothstep(.40, .44, d);
  vec3 dark = mix(a * uShade, uDeep, .38) * (.88 + .16 * (n.y * .5 + .5));
  vec3 own = mix(a * .88, a * 1.10, lit);
  return mix(mix(dark, a * uLit * half_, lit), own, sOwn);
}
`;

const K = THREE.ShaderChunk;
K.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vW;\n#endif';
K.fog_vertex = '#ifdef USE_FOG\nvW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;\n#endif';
K.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor;\nvarying vec3 vW;\n${PARS}\n#endif`;
K.fog_fragment = '';
K.lights_fragment_begin = /* glsl */`
#define POSTER
float sSh = 1., sDuo = 0.;
vec3 sN = normalize(transpose(mat3(viewMatrix)) * normal);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 2
if (receiveShadow) {
  vec3 q = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
  vec3 w = vDirectionalShadowCoord[2].xyz / vDirectionalShadowCoord[2].w;
  if (all(greaterThan(q, vec3(.01, .01, 0.))) && all(lessThan(q, vec3(.99, .99, 1.))))
    sSh = smoothstep(.25, .75, getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, 1., directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]));
  else
    sSh = smoothstep(.40, .60, getShadow(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, 1., directionalLightShadows[1].shadowBias, directionalLightShadows[1].shadowRadius, vDirectionalShadowCoord[1]));
  if (all(greaterThan(w, vec3(.01, .01, 0.))) && all(lessThan(w, vec3(.99, .99, 1.))))
    sDuo = 1. - smoothstep(.25, .75, getShadow(directionalShadowMap[2], directionalLightShadows[2].shadowMapSize, 1., directionalLightShadows[2].shadowBias, directionalLightShadows[2].shadowRadius, vDirectionalShadowCoord[2]));
}
#endif
`;
K.lights_fragment_maps = '';
K.lights_fragment_end = '';
K.opaque_fragment = /* glsl */`
#if defined(POSTER) && defined(USE_FOG)
outgoingLight = mix(pShade(diffuseColor.rgb, sN, sSh), diffuseColor.rgb * mix(uShade, vec3(1.), sSh) * uPaper, sFlat);
if (sDuo > .01 && sOwn < .5) {
  // whose shadow? the one whose ray of sun passes nearer to this point
  vec3 a = uAt0 - vW, b = uAt1 - vW;
  float da = length(a - uSun * dot(a, uSun)), db = length(b - uSun * dot(b, uSun));
  float up = smoothstep(-.05, .1, dot(sN, uSun)) * sSh * mix(1., step(.8, sN.y), uDuoUp);
  outgoingLight = mix(outgoingLight, da < db ? uP0 * .92 : uP1 * .92, sDuo * up * .92);
}
outgoingLight += totalEmissiveRadiance;
#endif
gl_FragColor = vec4(outgoingLight, diffuseColor.a);
`;
K.tonemapping_fragment = '';

// Every built-in lit material gets the shared uniforms, whoever made it.
const bind = s => { for (const k in U) s.uniforms[k] = U[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', {
  configurable: true,
  get() { return this._hook || bind; },
  set(f) { this._src = f.toString(); this._hook = (s, r) => { bind(s); f.call(this, s, r); }; },
});
THREE.Material.prototype.customProgramCacheKey = function () { return this._src || 'poster0'; };
