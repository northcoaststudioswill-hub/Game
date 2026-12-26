// The print look. Every lit material in the game is redrawn as flat ink: sun or no sun, three shade steps by direction, window-shaped highlights on glaze.
// Outlines are found later (post.js) from depth and from a key written into the alpha channel here.
import * as THREE from 'three';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), col = h => ({ value: new THREE.Color(h) });
export const ATLAS = { cols: 2, rows: 3, x0: -38, z0: -29, w: 76, d: 58, storey: 11 };   // where paint on the floors is stored
export const U = {
  csSun: { value: v3(.56, .40, .80).normalize() }, csSunTint: col('#ffeac2'), csShade: col('#d9c1c3'), csFill: { value: v3(-.42, .80, .42).normalize() }, csHi: col('#fffbee'), csSky: col('#f2c879'),
  csTime: { value: 0 }, csRamp: { value: 0 }, csDown: { value: 0 }, csSale: { value: 0 }, csPaint: { value: null }, csPaintOn: { value: 0 }, csHero: { value: v3(0, -99, 0) }, csAtlas: { value: new THREE.Vector4(ATLAS.x0, ATLAS.z0, ATLAS.w, ATLAS.d) },
};
export const PARS = /* glsl */`
#ifndef CS_PARS
#define CS_PARS
uniform vec3 csSun, csSunTint, csShade, csFill, csHi, csSky, csHero; uniform float csTime, csPaintOn, csRamp, csDown, csSale; uniform vec4 csAtlas; uniform sampler2D csPaint;
float csGloss = 0., csMetal = 0., csKey = 0., csUnlit = 0.; vec3 csNW = vec3(0., 1., 0.);
float csStep(float e, float x) { float w = max(fwidth(x), 1e-5) * .75; return smoothstep(e - w, e + w, x); }
float csLine(float d, float w) { float a = max(fwidth(d), 1e-5); return 1. - smoothstep(w - a * .5, w + a, d); }   // 1 inside |d| < w
float csHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.85); }
// flat ink: a = the ink, n = world normal, sh = sun reaches it
vec3 csInk(vec3 a, vec3 n, float sh, vec3 w) {
  float ndl = dot(n, csSun), lit = csStep(.05, ndl) * sh, f = dot(n, csFill) * .5 + .5;
  float st = .77 + .14 * csStep(.36, f) + .13 * csStep(.80, f); if (n.y > .5 && w.y < 1.2 && abs(w.x) < 11.6 && abs(w.z) < 7.6) st *= 1.2;   // daylight falling down the atrium
  vec3 dark = a * csShade * st; dark = max(mix(vec3(dot(dark, vec3(.3, .6, .1))), dark, 1.28), 0.); vec3 c = mix(dark, min(a * csSunTint * (1.24 + .12 * csStep(.62, ndl)), vec3(1., .955, .83)), lit);
  { float dk = 1. - smoothstep(.01, .06, dot(a, vec3(.3, .6, .1))); c += dk * vec3(.0065, .0085, .020) * (lit * (1.2 + 1.8 * csStep(.55, ndl)) + csStep(.40, f) * .35 + csStep(.80, f) * .6); }   // black ink needs its own lit step: cobalt grey
  if (csGloss > .01) { // the tall shop windows, reflected as hard bars
    vec3 r = reflect(normalize(w - cameraPosition), n); float az = atan(r.x, r.z) * 1.5915, pane = abs(fract(az) - .5), up = r.y;
    float win = csStep(.13, up) * (1. - csStep(.66, up)) * (1. - csStep(.17, pane)) * csStep(.022, pane) * csStep(.028, abs(up - .42)); 
    c = mix(c, mix(csHi * csShade * 1.35, csHi, lit * .7 + .3), win * csGloss);
  }
  if (csMetal > .01) { vec3 r = reflect(normalize(w - cameraPosition), n); float b = r.y * 2.2 + r.x * .9; float k = csStep(.25, b) * (1. - csStep(.62, b)) + csStep(1.3, b) * (1. - csStep(1.5, b)); c = mix(c, a * 1.75 + .10, k * csMetal * (.45 + .55 * lit)); c = mix(c, a * vec3(.42, .30, .34), csMetal * .8 * (1. - csStep(-.45, b))); }
  return c;
}
#endif
`;
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vCsW;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvCsW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vCsW;\n${PARS}\n#endif`; C.fog_fragment = '';
C.lights_fragment_begin = `
#define CS_LIT
float csSh = 1.; csNW = normalize(transpose(mat3(viewMatrix)) * normal);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 if (receiveShadow) { // the edge is cut hard anyway: four samples do what three.js spends seventeen on
  vec3 q = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w; q.z += directionalLightShadows[0].shadowBias;
  if (q.x > .002 && q.x < .998 && q.y > .002 && q.y < .998 && q.z < 1.) { vec2 sz = directionalLightShadows[0].shadowMapSize, u = q.xy * sz - .5, f = fract(u), b = (floor(u) + .5) / sz, o = 1. / sz;
   csSh = smoothstep(.3, .7, mix(mix(texture2DCompare(directionalShadowMap[0], b, q.z), texture2DCompare(directionalShadowMap[0], b + vec2(o.x, 0.), q.z), f.x), mix(texture2DCompare(directionalShadowMap[0], b + vec2(0., o.y), q.z), texture2DCompare(directionalShadowMap[0], b + o, q.z), f.x), f.y)); } }
#endif
#ifdef STANDARD
 csGloss = max(csGloss, (1. - smoothstep(.15, .5, roughnessFactor)) * (1. - metalnessFactor)); csMetal = max(csMetal, metalnessFactor);
#endif
`;
C.lights_fragment_maps = ''; C.lights_fragment_end = '';
C.opaque_fragment = `
#if defined(CS_LIT) && defined(USE_FOG)
 outgoingLight = mix(csInk(diffuseColor.rgb, csNW, csSh, vCsW), diffuseColor.rgb, csUnlit) + totalEmissiveRadiance;
#endif
gl_FragColor = vec4(outgoingLight, diffuseColor.a);
#ifdef OPAQUE
 #if defined(CS_LIT) && defined(USE_FOG)
  gl_FragColor.a = csKey < -1. ? 0. : clamp(.5 + .36 * dot(csNW, vec3(.31, .59, .74)) + csKey * .10, .02, .98);
 #else
  gl_FragColor.a = 1.;
 #endif
#endif
`;
C.tonemapping_fragment = '';   // inks are chosen by eye, nothing is tone mapped
const bind = s => { for (const k in U) s.uniforms[k] = U[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', { configurable: true, get() { return this._csHook || bind; }, set(f) { this._csSrc = f.toString(); this._csHook = (s, r) => { bind(s); f.call(this, s, r); }; } });
THREE.Material.prototype.customProgramCacheKey = function () { return this._csSrc || 'cs'; };
