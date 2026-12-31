// The ocean overhead. A dome shader intersects each sky ray with the sea surface, displaces it, and shades it as water seen from below.
import * as THREE from 'three';
import { U, COMMON } from './shared.js';

const VS = /* glsl */`varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`;
const FS = /* glsl */`
varying vec3 vD; ${COMMON}
uniform vec3 uDeep, uSea, uBright; uniform vec4 uGoal; uniform float uFlood, uScale, uHaze, uMir, uGlow, uAir, uStars, uCloud; uniform vec2 uMute; uniform vec4 skTide;
// height and slope of the sea; long swells plus wind chop
vec3 sea(vec2 p, float lod) {
  float t = skTime; vec3 r = vec3(0.); p *= uScale;
  vec2 d1 = vec2(.8, .6), d2 = vec2(-.5, .87), d3 = vec2(.2, -.98); float a;
  a = dot(p, d1) * .062 + t * .42; r += vec3(sin(a) * 2.2, d1 * cos(a) * 2.2 * .062);
  a = dot(p, d2) * .094 + t * .55; r += vec3(sin(a) * 1.4, d2 * cos(a) * 1.4 * .094);
  a = dot(p, d3) * .15 + t * .7; r += vec3(sin(a) * .8, d3 * cos(a) * .8 * .15);
  float e = .012; vec2 q = p * .0125 + vec2(t * .006, t * .004), q2 = p.yx * .031 - vec2(t * .011, t * .008);
  float h0 = texture2D(skNoise, q).r, hx = texture2D(skNoise, q + vec2(e, 0.)).r, hy = texture2D(skNoise, q + vec2(0., e)).r;
  float g0 = texture2D(skNoise, q2).r, gx = texture2D(skNoise, q2 + vec2(0., e)).r, gy = texture2D(skNoise, q2 + vec2(e, 0.)).r;
  r.x += (h0 - .5) * 5. + (g0 - .5) * 2.; r.yz += vec2(hx - h0, hy - h0) * 5.4 * lod + vec2(gx - g0, gy - g0) * 4.4 * lod;
  a = dot(p, vec2(.31, .95)) * .027 + t * .2 + h0 * 2.; r += vec3(sin(a) * 2.6, vec2(.31, .95) * cos(a) * 3.8 * .06); return r;
}
// HIGH TIDE: what lies behind the sea overhead, and nobody has seen it since that morning: an ordinary sky (Otto)
vec3 openSky(vec3 d) {
  float s = max(dot(d, skSun), 0.), y = max(d.y, 0.); vec3 c = mix(vec3(1., .80, .66), vec3(.42, .70, .98), smoothstep(.0, .26, y)); c = mix(c, vec3(.10, .30, .80), smoothstep(.2, .95, y));
  vec2 q = d.xz / (d.y + .16); float a = texture2D(skNoise, q * vec2(.050, .085) + skTime * .0016).r, b = texture2D(skNoise, q.yx * vec2(.17, .13) - skTime * .0022).r, cl = smoothstep(.50, .64, a * .72 + b * .30);
  float lit = texture2D(skNoise, q * vec2(.050, .085) + skTime * .0016 + normalize(skSun.xz) * .022).r; vec3 cc = mix(vec3(1.10, 1.02, .94), vec3(.86, .62, .78), smoothstep(-.02, .10, lit - a + .03));
  c = mix(c, cc, cl * smoothstep(.02, .18, d.y) * .92); return c + skSunCol * (pow(s, 900.) * 8. + pow(s, 60.) * .5 + pow(s, 7.) * .16);
}
void main() {
  vec3 d = normalize(vD), col = skHaze(d); float H = skCauP.w - cameraPosition.y;
  if (skInSea > 1.5) { // out through the top: clear evening air above the sea, first stars, long clouds, sun on the water
    if (d.y > -.002) {
      float s = max(dot(d, skSun), 0.); vec2 q = d.xz / (d.y + .10); float cl = texture2D(skNoise, q * vec2(.030, .075) + skTime * .0012).r * .65 + texture2D(skNoise, q * vec2(.09, .20) - skTime * .002).r * .35; cl = smoothstep(.50 - .20 * uCloud, .72 - .16 * uCloud, cl) * smoothstep(.01, .16, d.y) * smoothstep(.95, .3, d.y);
      col = mix(mix(skHor, skHorSun, pow(s, 3.)), skUp, smoothstep(0., .55, d.y)); vec2 st = floor(d.xz / (d.y + .35) * 150.); float h = fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5); col += uStars * step(.9972, h) * smoothstep(.25, .8, d.y) * (.5 + .5 * sin(skTime * 2. + h * 900.)) * vec3(.9, .95, 1.) * .9;
      col = mix(col, mix(skHor, skSunCol, .35 + .5 * pow(s, 2.)) * (1.05 - .34 * uCloud), cl * .8); col += skSunCol * (pow(s, 900.) * 9. + pow(s, 40.) * .45 + pow(s, 6.) * .14) * (1. - .72 * uCloud);
    } else {
      float t = (cameraPosition.y - uAir) / -d.y; vec2 p = cameraPosition.xz + d.xz * t; float lod = 1. / (1. + t * .004); vec3 s = sea(p, lod), n = normalize(vec3(-s.y * 1.5, 1., -s.z * 1.5)); vec3 rf = reflect(d, n); float fr = .03 + .97 * pow(clamp(1. - max(dot(n, -d), 0.), 0., 1.), 5.), thin = smoothstep(-3., 4., s.x);
      vec3 w = mix(uDeep, uSea, .25 + thin * .6); float sp = max(dot(rf, skSun), 0.); col = mix(w, mix(mix(skHor, skUp, clamp(rf.y * 1.4, 0., 1.)), uSea, uMute.x), fr) + skSunCol * (pow(sp, 220.) * 5. + pow(sp, 18.) * .35) * (1. - .62 * uCloud); float fo = texture2D(skNoise, p * vec2(.02, .045) + n.xz * .3).g * thin; col = mix(col, uBright, smoothstep(.44, .62, fo) * .6 * lod);
      col = mix(col, mix(skHor, skHorSun, pow(max(dot(normalize(vec3(d.x, 0., d.z)), skSun), 0.), 3.)), 1. - exp(-max(0., t - 60. - uMute.y) * .0016));
    }
  } else if (skInSea > .5) { // inside the ocean above: light well overhead, blue-green depth, caustic veils
    float up = smoothstep(-.4, 1., d.y); col = mix(uDeep, uSea * 1.3, up);
    vec2 a = d.xz / (abs(d.y) + .35); float rays = texture2D(skNoise, vec2(atan(d.x - skSun.x * .5, d.z - skSun.z * .5) * .7, skTime * .012)).r;
    col += uBright * smoothstep(.5, .85, rays) * up * up * .5; float s = max(dot(d, skSun), 0.); col += skSunCol * (pow(s, 60.) * 2.5 + pow(s, 8.) * .5);
    float c = min(texture2D(skCau, a * .3 + skTime * .01).r, texture2D(skCau, a * .37 - skTime * .013).r); col += uBright * c * c * 2.2 * smoothstep(.1, .8, d.y);
  } else if (d.y > .004) {
    float t = H / d.y; vec2 p = cameraPosition.xz + d.xz * t; float lod = 1. / (1. + t * .0016);
    vec3 s = sea(p, lod);
    #ifdef SK_HQ
      t = (H + s.x * min(1., d.y * 5.)) / d.y; p = cameraPosition.xz + d.xz * t; s = sea(p, lod);
    #endif
    vec3 n = normalize(vec3(s.y, -1., s.z) * vec3(1.6, 1., 1.6));
    float ndv = max(dot(n, -d), 0.), fr = pow(clamp(1. - ndv, 0., 1.), 4.);
    // light coming through the water: thin crests glow, troughs go deep
    float thin = smoothstep(-3.2, 3.6, s.x); vec3 w = mix(uDeep, uSea, thin * .95 + .05);
    float sd = max(dot(normalize(d + vec3(n.x, 0., n.z) * .55), skSun), 0.);
    w += uSea * pow(sd, 4.) * .9 * uGlow + uGlow * mix(uBright, skSunCol, .6) * (pow(sd, 28.) * .9 + pow(sd, 260.) * 7.);
    // the caustic net where the surface focuses
    vec2 cp = p * .0135 * uScale * 1.4 + n.xz * .12; float c = min(texture2D(skCau, cp + skTime * vec2(.005, .003)).r, texture2D(skCau, mat2(.8, .6, -.6, .8) * cp * 1.3 - skTime * vec2(.004, .006)).r) * 4.;
    w += uBright * c * c * .30 * (.35 + thin) * lod;
    // foam lines torn along the crests
    float fo = texture2D(skNoise, p * vec2(.02, .045) * uScale + n.xz * .2).g * thin; w = mix(w, uBright * 1.05, smoothstep(.46, .66, fo) * .55 * lod);
    // the lantern: a calm bright eye in the sea above the level's goal
    float gd = distance(p, uGoal.xz) / max(uGoal.w, .01); float eye = exp(-gd * gd * 2.2), ringl = exp(-49. * pow(abs(gd - 1.15 + sin(atan(p.x - uGoal.x, p.y - uGoal.z + .01) * 5. + skTime * .7) * .06), 2.));
    w += (skSunCol * 1.25 + uBright * .5) * eye * 1.5 + uBright * ringl * .55;
    // grazing angles mirror the land's horizon
    vec3 rf = reflect(d, n); rf.y = -abs(rf.y); w = mix(w, mix(skHorSun, skDown, .35) * .95, fr * fr * uMir * smoothstep(-.1, .25, n.x * d.x + n.z * d.z + .12));
    float f = 1. - exp(-max(0., t - 120.) * .00145 * uHaze); vec3 hz = skHaze(vec3(d.x, .03, d.z));
    if (skTide.z > .001) { // the sea that comes down is missing up there: a hole over the great bell, wider with every metre
      float o = skTide.z, R = 46. * o + 1500. * o * o * o * o, ed = R - distance(p, uGoal.xz) + (texture2D(skNoise, p * .0045 + skTime * .002).r - .5) * (30. + R * .5) + (texture2D(skNoise, p * .021 - skTime * .004).r - .5) * 16.;
      float rim = smoothstep(-34., -2., ed); w = mix(w, mix(uSea, uBright, .55 + .45 * thin) * 1.15, rim * .75); w = mix(w, vec3(1.02, 1.06, 1.), smoothstep(-9., -1., ed) * smoothstep(.35, .6, texture2D(skNoise, p * .035).g));
      w = mix(w, hz, f); col = mix(w, mix(hz, openSky(d), smoothstep(.0, .16, d.y)), smoothstep(-1.5, 2.5, ed));
    } else
    col = mix(w, hz, f);
  } 
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createSky(G) {
  const u = { ...U, toneMappingExposure: { value: 1 }, uDeep: { value: new THREE.Color() }, uSea: { value: new THREE.Color() }, uBright: { value: new THREE.Color() }, uGoal: { value: new THREE.Vector4(0, 0, -9999, 1) }, uFlood: { value: 0 }, uScale: { value: .6 }, uHaze: { value: 1 }, uMir: { value: .8 }, uGlow: { value: 1 }, uAir: { value: 1e5 }, uStars: { value: 1 }, uCloud: { value: 0 }, uMute: { value: new THREE.Vector2(0, 0) } };   // uCloud 0..1 draws clouds in; uMute: how much of its own colour the open sea keeps against the sky, and how many metres further until haze takes it. All three as on the Peal unless a place says otherwise. uStars: 1 as on the Peal, the town fades them in towards evening
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.BackSide, depthWrite: false, fog: false, defines: G.quality === 'high' ? { SK_HQ: 1 } : {} });
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); dome.frustumCulled = false; dome.renderOrder = 5; dome.name = 'sky';
  return { dome, u };
}
