// What grows where is Moss's (field), how it looks in the light is here. (Vera)
import * as THREE from 'three';
import * as shape from '../land/shape.js';
import { U, STORMSKY } from './light.js';

// a stand-in until Moss's field() is in the tree
const STAND_IN = /* glsl */`
float fHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 field(vec2 p) {
  vec2 q = p / vec2(210., 170.), i = floor(q), f = fract(q) - .5;
  float r = fHash(i), k = r < .45 ? 1. : r < .62 ? 0. : r < .78 ? 2. : r < .92 ? 3. : 9.;
  return vec4(k, fHash(i + 7.), fHash(i + 3.) * 3.1416, (.5 - max(abs(f.x), abs(f.y))) * 170.);
}`;
export const FIELD = shape.FIELD_GLSL || STAND_IN;
export const G_ = {
  uGrassC: { value: new THREE.Vector3(0, -1e5, 0) },     // middle of the living stalks x, y, z
  uGrassR: { value: 34 },
  uGrassOn: { value: 1 },
  uDetail: { value: 1 },
  uZenith: { value: new THREE.Color() },                 // both are the sky's own, index.js hands them over
  uHorizon: { value: new THREE.Color() },
};
const COMMON = /* glsl */`
uniform vec3 uGrassC;
uniform float uGrassR, uGrassOn;
`;
const PATCH = /* glsl */`
{
  vec3 p = vW;
  float far = length(cameraPosition - p), south = -p.z;
  vec3 wn = normalize(transpose(mat3(viewMatrix)) * normal), c;
  float level = wn.y;
  // which country is this? One fades into the next over a kilometre, so the next one is seen coming
  float wall = smoothstep(9600., 10300., south) * (1. - smoothstep(19600., 20500., south)), front = smoothstep(19700., 20800., south) * (1. - smoothstep(29300., 30300., south)), coast = smoothstep(29400., 30200., south);
  // on level ground patterns lie on the map, on a wall they lie on the wall, in between both are mixed
  vec2 m = p.xz, wq = abs(wn.x) > abs(wn.z) ? p.zy : p.xy;
  float up = uDetail > .5 || level < .7 ? smoothstep(.88, .62, level) : 0.;
  vec4 n1 = texture2D(uNoise, m / 97.), n2 = far < 700. ? textureLod(uNoise, m / 11.3, clamp(log2(far / 26.), 0., 6.)) : vec4(.5), n3 = texture2D(uNoise, mat2(.8, .6, -.6, .8) * m / 743.);
  if (up > .01) {
    n1 = mix(n1, texture2D(uNoise, wq / 113.), up);
    if (far < 700.) n2 = mix(n2, textureLod(uNoise, wq / 13.1, clamp(log2(far / 26.), 0., 6.)), up);
  }
  float big = smoothstep(1300., 4200., far);      // from afar a small pattern would only show how often it repeats
  n1 = mix(n1, n3.gbar, big);
  vec4 f = field(p.xz + (n2.rg - .5) * 1.1);
  float kind = floor(f.x + .5), tint = f.y;
  if (south > 30000. && p.y < mix(.03, .12 + .9 * smoothstep(.32, .68, n1.g * .5 + n3.g * .5), smoothstep(90., 420., far))) kind = 4.;      // far tiles are coarse: the shore is torn, not cut
  bool flooded = false;
  if (front > .3 && kind != 4.) { // the plain is under water. Its edge is torn, and from afar it is a line, not a saw
    float fl = mFlood(p.xz);
    if (p.y < fl + mix(.04 + .10 * n2.r, .15 + 1.0 * n1.g, smoothstep(120., 700., far))) { kind = 4.; }
  }
  flooded = kind == 4. && front > .3;
  float dr3 = flooded ? abs(p.x - mRiver(south)) : 99.;
  vec2 along = vec2(cos(f.z), sin(f.z)), across = vec2(-along.y, along.x);
  float u = dot(p.xz, across), fw = fwidth(u);
  // the wind walks through everything that can bend: broad waves you can read from a kilometre up
  vec2 wdir = uWind.xy;
  float wave = texture2D(uNoise, p.xz / 330. - wdir * uTime * .030 * uWind.z).r, gust = uDetail > .5 ? texture2D(uNoise, p.xz / 71. - wdir * uTime * .11 * uWind.z).r : wave;
  float walk = smoothstep(.40, .68, wave * .6 + gust * .4), lush = smoothstep(.35, .7, n1.r * .5 + n3.r * .5);
  vec3 turf = mix(vec3(.070, .150, .030), vec3(.225, .250, .060), lush);
  turf = mix(turf, mix(vec3(.055, .092, .042), vec3(.150, .150, .075), lush), wall);        // alpine: short, cold, stony
  turf = mix(turf, mix(vec3(.040, .085, .040), vec3(.150, .205, .070), lush), front);       // the plain: drenched, a deep green before the storm
  turf = mix(turf, vec3(.24, .24, .10), coast);
  if (kind == 1.) { // wheat
    c = mix(vec3(.62, .36, .085), vec3(.74, .50, .17), tint) * (.80 + .20 * n1.r);
    c *= .70 + .55 * walk * mix(1., .6, smoothstep(2500., 6000., far));
    float row = .5 + .5 * sin(u * 6.2832 / 1.4), tram = abs(fract(u / 19.) - .5) * 19.;
    c *= mix(1., .84 + .22 * row, (1. - smoothstep(.12, .5, fw)) * uDetail);
    c = mix(c, c * .52, (1. - smoothstep(.25, .55, abs(abs(tram) - .9))) * (1. - smoothstep(.3, 1.2, fw)));
    c *= .86 + .28 * n2.a * uDetail;
    wn = normalize(wn + vec3(wdir.x, 0., wdir.y) * (walk - .5) * .34);
    gThin = .55;
  } else if (kind == 2.) { // stubble, cut in bands
    c = mix(vec3(.50, .335, .125), vec3(.56, .40, .17), step(.5, fract(u / 13.))) * (.8 + .3 * n1.r);
    c *= mix(1., .86 + .2 * (.5 + .5 * sin(u * 6.2832 / .8)), (1. - smoothstep(.08, .35, fw)) * uDetail);
    gThin = .15;
  } else if (kind == 3.) { // ploughed: furrows that catch a low sun
    c = mix(vec3(.135, .075, .040), vec3(.21, .125, .068), tint) * (.75 + .5 * n1.r);
    float fur = cos(u * 6.2832 / .95 + (n1.r - .5) * 3.) * (.55 + .9 * n2.r);
    wn = normalize(wn + vec3(across.x, 0., across.y) * fur * .34 * (1. - smoothstep(.06, .30, fw)));
    c *= .85 + .3 * n2.a;
    gGloss = .03;
  } else if (kind == 5.) { // white road
    c = vec3(.58, .47, .32) * (.82 + .3 * n1.a);
  } else if (kind == 7.) { // sand: long backs, fine ripples, dark where the water has just been
    vec2 w = normalize(vec2(.35, 1.));
    float rip = dot(p.xz, w) + (n1.r - .5) * 14., rk = (1. - smoothstep(.08, .4, fwidth(rip) / 1.1)), wet = 1. - smoothstep(.25, 1.5, p.y + (n2.r - .5) * .6);
    c = mix(vec3(.43, .315, .195), vec3(.575, .465, .325), smoothstep(.3, .7, n3.r * .5 + n1.r * .5));
    float back = dot(p.xz, w) / 13. + (n3.g - .5) * 3.4, lee = fract(back), streak = texture2D(uNoise, vec2(dot(p.xz, vec2(-w.y, w.x)) / 23., dot(p.xz, w) / 310.)).r;
    float dune = (1. - smoothstep(.15, .6, fwidth(back))) * smoothstep(.8, 2.5, p.y);      // long low backs, steep on the lee side
    wn = normalize(wn + vec3(w.x, 0., w.y) * (smoothstep(0., .78, lee) * .13 - smoothstep(.78, .90, lee) * smoothstep(1., .92, lee) * .34) * dune);
    c *= .84 + .32 * streak;
    c = mix(c, vec3(.68, .62, .53), smoothstep(.62, .78, streak) * smoothstep(3., .8, p.y) * .5);      // shells and salt where the tide has been
    wn = normalize(wn + vec3(w.x, 0., w.y) * cos(rip * 6.2832 / 1.1) * .075 * rk * smoothstep(.3, .6, n3.g));
    float reed = smoothstep(.66, .78, n1.g * .5 + n3.r * .55) * smoothstep(3., 9., p.y) * (1. - smoothstep(.80, .62, level));
    c = mix(c, vec3(.16, .19, .075) * (.7 + .6 * n2.a), reed * .85);
    c = mix(c, c * vec3(.42, .40, .42), wet);
    gGloss = .02 + wet * .5; gWet = wet * .6;
  } else if (kind == 8.) { // the glacier: blue in every wound, white where the sun lies on it
    float flow = p.z / 96. + (n3.r - .5) * 2.0 + p.x * p.x * .00005, gap = 1. - abs(fract(flow) - .5) * 2., torn = smoothstep(.50, .66, n3.g * .6 + n1.r * .4);
    float open = smoothstep(.02, .22 * torn * torn + .02, .22 * torn * torn + .02 - gap) * smoothstep(.30, .55, torn) * (1. - smoothstep(.12, .5, fwidth(flow))), old = smoothstep(.55, .8, texture2D(uNoise, vec2(p.x / 61., p.z / 700.)).g);
    c = mix(vec3(.60, .72, .80), vec3(.86, .90, .92), smoothstep(.3, .7, n1.g * .6 + n3.r * .4));
    c = mix(c, vec3(.36, .54, .66), old * .55);
    c = mix(c, mix(vec3(.11, .30, .42), vec3(.006, .050, .110), open), smoothstep(.0, .5, open));
    c = mix(c, vec3(.20, .19, .18), smoothstep(.62, .74, n1.r * .45 + n3.b * .5) * .5);
    wn = normalize(wn + vec3(0., 0., (fract(flow) - .5) * .5 * torn) + (vec3(n1.r, .5, n1.g) - .5) * .45);
    totalEmissiveRadiance += vec3(.004, .030, .055) * (open + old * .4) * uExpo;
    gGloss = .22 * (1. - open); gWet = .35; gThin = .25;
  } else {
    c = turf * (.82 + .36 * walk * (1. - wall * .7)) * (.72 + .56 * n2.a);
    gThin = .3;
    if (wall > .5) { // stones and scree lie in the grass of the high country
      float stony = smoothstep(.50, .66, n1.g * .55 + n3.g * .35 + (1. - level) * .55);
      c = mix(c, vec3(.185, .185, .185) * (.6 + .7 * n2.b), stony * wall);
    }
    if (kind == 9.) { // poppies in the grass
      float near_ = 1. - smoothstep(60., 260., far), many = smoothstep(.30, .62, n1.r * .55 + n3.g * .5);
      float spot = texture2D(uNoise, p.xz / 5.1 + n2.rg * .13).b, tiny = texture2D(uNoise, p.xz / 1.9).b;
      float red = max(smoothstep(.30, .20, spot), smoothstep(.26, .17, tiny)) * many;
      c = mix(c, vec3(.64, .050, .018) * (.75 + .5 * n2.a), mix(many * (.20 + .28 * n1.g), red, near_));
      gThin = .6;
    }
  }
  if (kind < 4. || kind == 9.) { // a verge of rough grass round every field, softer than a pixel from afar
    float verge = 1. - smoothstep(.5, 1.7, f.w + (n2.a - .5) * 1.1);
    c = mix(c, turf * 1.05, verge * (1. - smoothstep(1.2, 5., fwidth(p.x) + fwidth(p.z))));
  }
  // rock where it is steep, or where Moss says so: upright cracks and broad tilted slabs, never contour lines
  float steep = kind == 4. || kind == 8. || kind == 7. ? 0. : max(smoothstep(.76, .66, level + (n1.g - .5) * .16), kind == 6. ? smoothstep(.93, .80, level + (n1.r - .5) * .3) : 0.);
  if (steep > .01) {
    vec2 w = wq, tilt = mat2(.94, .34, -.34, .94) * w;
    vec4 s1 = texture2D(uNoise, w / 510.), s2 = texture2D(uNoise, vec2(w.x / 131., w.y / 420.) + s1.rg * .05), s3 = texture2D(uNoise, vec2(tilt.x / 890., tilt.y / 171.)), s4 = far < 600. ? texture2D(uNoise, w / 23.) : vec4(.5);
    if (big > .01) { s2 = mix(s2, texture2D(uNoise, vec2(w.x / 1130., w.y / 3700.) + .3), big); s3 = mix(s3, texture2D(uNoise, vec2(tilt.x / 6100., tilt.y / 1270.)), big); s1 = mix(s1, texture2D(uNoise, w / 2900.), big); }
    float slab = smoothstep(.30, .70, s3.r), crack = smoothstep(.60, .84, s2.g * .75 + s1.g * .3);
    vec3 dark = mix(vec3(.120, .100, .085), vec3(.052, .062, .082), wall), pale = mix(vec3(.330, .270, .200), vec3(.235, .245, .265), wall), rust = mix(vec3(.36, .25, .14), vec3(.27, .165, .095), wall);
    dark = mix(dark, vec3(.075, .040, .038), front);
    pale = mix(pale, vec3(.330, .165, .110), front);      // the canyon is red, so that grass, cliff and water are three things
    vec3 r = mix(dark, pale, clamp(slab * .62 + s1.r * .45 - .08 + (s4.r - .5) * .35, 0., 1.));
    r = mix(r, rust, smoothstep(.58, .78, s1.b * .4 + s2.r * .6) * .55) * (1. - .55 * crack);
    r = mix(r, turf * .8, smoothstep(.60, .80, level + s1.r * .25) * .75);
    wn = normalize(wn + (vec3(s2.r, s3.g, s1.g) - .5) * 1.05 * steep + (vec3(s4.r, s4.g, s4.a) - .5) * .35 * steep);
    c = mix(c, r, steep);
    gThin *= 1. - steep;
    gGloss = .05 * steep * wall;
  }
  // snow keeps to the high shelves of the wall
  if (wall > .01 && kind != 4. && kind != 8.) {
    float snow = smoothstep(.0, .10, (p.y - 1130.) / 900. + (level - .74) * .9 + (n3.r - .5) * .55 + (n1.r - .5) * .25) * wall * smoothstep(.42, .62, level);
    c = mix(c, vec3(.80, .85, .90), snow);
    gThin = mix(gThin, .15, snow);
    gGloss = mix(gGloss, .10, snow);
  }
  if (kind != 8.) c *= mix(1., .82 + .36 * n3.r, .8);
  if (uStorm.y > .01 && kind != 4. && kind != 8.) { // rain on the land: darker, and it stands in the low places
    float pool = smoothstep(.42, .72, n1.r * .5 + n3.g * .35 + n2.r * .15) * smoothstep(.93, .99, level), wetness = uStorm.y * smoothstep(.0, .5, uStorm.z + uStorm.y * .6);
    c *= mix(1., .58, wetness);
    c = mix(c, vec3(.018, .022, .026), pool * wetness * .75);
    wn = normalize(mix(wn, vec3(0., 1., 0.) + (vec3(n2.r, .5, n2.g) - .5) * .05, pool * wetness * .92));
    gWet = max(gWet, wetness * mix(.30, 1., pool));
    gGloss = max(gGloss, .06 * wetness);
    gThin *= 1. - wetness * .6;
  }
  if (kind == 4.) { // water: it shows the sky, and it flashes when it passes under the sun
    float open = smoothstep(33200., 35500., south) * coast, still_ = coast * (1. - open);
    vec2 q = mat2(.8, .6, -.6, .8) * p.xz / mix(41., 67., open);      // three swells at odd angles, so no grid shows
    vec2 r1 = texture2D(uNoise, q + uTime * vec2(.013, .009)).ra - .5, r2 = texture2D(uNoise, mat2(.5, -.87, .87, .5) * q * 2.7 - uTime * vec2(.019, .031)).ar - .5, r3 = uDetail > .5 ? texture2D(uNoise, q.yx * 9.1 + uTime * .05).ra - .5 : r1.yx;
    float calm = (1. - smoothstep(300., 2600., far) * .70) * mix(1., .35, still_) * mix(1., 1.9, open);
    wn = normalize(vec3((r1.x * 1.2 + r2.x * .7 + r3.x * .5) * .13 * calm, 1., (r1.y * .5 + r2.y * .7 + r3.y * .5) * .13 * calm));
    vec3 v = normalize(cameraPosition - p), r = reflect(-v, wn);
    float fr = .04 + .96 * pow(1. - max(dot(v, wn), 0.), 5.);
    vec3 sky = mix(uSkyLow * 1.1, uSkyUp * .8, smoothstep(0., .55, r.y));
    c = vec3(.012, .035, .030);
    if (coast > .01) { // lagoons: jade, and pink where the salt is; then the open sea, deep and moving
      vec3 lagoon = mix(vec3(.030, .165, .150), vec3(.170, .120, .115), smoothstep(.50, .74, n3.r) * (1. - smoothstep(900., 3500., far)));
      c = mix(c, mix(lagoon, vec3(.006, .048, .085), open), coast);
      float crest = smoothstep(.70, .80, wave * .45 + texture2D(uNoise, vec2(p.x / 190., p.z / 47. - uTime * .045)).g * .62) * open;
      c = mix(c, vec3(.55, .62, .62), crest * .75 * (1. - smoothstep(1500., 4500., far)));
    }
    if (flooded) { // ankle deep and still: a mirror ten kilometres long
      float rip = .10 + .30 * smoothstep(.45, .75, wave);
      wn = normalize(vec3((r1.x * .8 + r2.x * .8 + r3.x * .6) * .07 * rip, 1., (r1.y * .8 + r2.y * .8 + r3.y * .6) * .16 * rip));
      r = reflect(-v, wn);
      r.y = abs(r.y);
      vec3 sk = mix(uHorizon, uZenith, 1. - pow(1. - r.y, 2.6));
      float cl = cloudAt(p.xz + r.xz * (uCloudY - p.y) / max(r.y, .04));
      sk = mix(sk, mix(uSkyLow, uSkyUp, .5) * .62 + uSunC * .10, cl * .75 * smoothstep(.015, .10, r.y));
      if (uStorm.y > .01) sk = mix(sk, stormSky(r), smoothstep(0., .9, uStorm.y));
      fr = .20 + .80 * pow(1. - max(dot(v, wn), 0.), 2.2);
      c = mix(vec3(.030, .034, .026), turf * .35, .5 * n2.r);
      totalEmissiveRadiance += sk * fr;
      float lamps = max(uLamp, uStorm.y);
      if (lamps > .02 && far < 520. && dr3 < 26.) { // each lamp draws a gold line over the water towards whoever looks (they stand at river +- 8.5, every 62 m)
        vec2 to = normalize(cameraPosition.xz - p.xz);
        float row = (to.y > 0. ? floor(south / 62.) : ceil(south / 62.)) * 62., hc = max(cameraPosition.y - p.y, 1.);
        for (int i = 0; i < 3; i++) {
          vec2 post = vec2(mRiver(row) + (p.x > mRiver(south) ? 8.5 : -8.5), -row), q2 = p.xz - post;
          float al = dot(q2, to), ac = abs(dot(q2, vec2(-to.y, to.x)) + (r1.x + r2.y) * .9), D = distance(cameraPosition.xz, post), hit = D * 3.4 / (3.4 + hc);
          totalEmissiveRadiance += vec3(1.7, .72, .13) * lamps * exp(-ac * ac * 5.) * smoothstep(0., 1., al) * exp(-abs(al - hit) / (2.4 + D * .07)) * (.55 + .9 * n2.r);
          totalEmissiveRadiance += vec3(.30, .13, .025) * lamps * exp(-dot(q2, q2) / 14.);
          row += to.y > 0. ? 62. : -62.;
        }
      }
      gGloss = 3.; gWet = 1.; gThin = 0.; gFlat = 1.;
    } else {
    totalEmissiveRadiance += sky * mix(.25, 1., fr) * (.35 + .65 * sunShade(p));
    gGloss = 3.; gWet = 1.; gThin = 0.;
    }
  }
  diffuseColor.rgb = c;
  normal = normalize(mat3(viewMatrix) * wn);
}
`;
export function groundMaterial() {
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  m.name = 'ground';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G_);
    s.vertexShader = s.vertexShader
      .replace('void main() {', `${COMMON}${FIELD}\nvoid main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
if (uGrassOn > .5) { // near the glider the wheat field sinks to its real soil, the stalks fill it up to the height that counts
  vec3 wp = (modelMatrix * vec4(transformed, 1.)).xyz;
  float r = distance(wp.xz, uGrassC.xz);
  if (r < uGrassR) { vec4 f = field(wp.xz); if (abs(f.x - 1.) < .5) transformed.y -= .70 * smoothstep(8., 14., f.w) * (1. - smoothstep(uGrassR * .62, uGrassR * .92, r)); }
}`);
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `uniform float uDetail;\nuniform vec3 uZenith, uHorizon;\n${FIELD}\n${STORMSKY}\nvoid main() {`)
      .replace('#include <normal_fragment_maps>', PATCH);
  };
  m.customProgramCacheKey = () => 'ground';
  return m;
}
void U;
