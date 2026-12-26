// SALT, three colours: white crust, black figures, red underneath. Every lit material in the game is shaded here: one low sun, hard shadow, no outlines, no haze.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => ({ value: new THREE.Color(h) });
export const WORLD = 1040;   // metres covered by the relief, scar and pit pictures, centred on 0,0
export const U = {
  uSun: { value: V(-.45, .12, -.89).normalize() }, uTime: { value: 0 }, uDusk: { value: 0 }, uNight: { value: 0 }, uMoon: { value: V(.50, .235, -.83).normalize() }, uSunD: { value: V(-.45, .12, -.89).normalize() }, uEmberN: { value: 4 }, uEmber: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) }, uWave: { value: new THREE.Vector4(0, 0, -1, 0) }, uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uMirrorOn: { value: 0 }, uLens: { value: new THREE.Vector4(0, 0, 0, 0) }, uRTable: { value: new THREE.Vector4(-130, 60, 125, 125) }, uRHeron: { value: new THREE.Vector4(170, -70, 165, 115) }, uRRib: { value: new THREE.Vector4(0, -260, 135, 135) },
  uLit: C('#fbf3ec'), uHot: C('#fff8ef'), uShade: C('#857d80'), uRed: C('#c41a14'), uDeep: C('#4a070a'),
  uHeight: { value: null }, uMask: { value: null }, uScar: { value: null }, uCrust: { value: null }, uSlope: { value: null },
};
export const PARS = /* glsl */`
#ifndef SALT_PARS
#define SALT_PARS
uniform vec3 uSun, uLit, uHot, uShade, uRed, uDeep; uniform float uTime, uDusk, uNight; uniform vec4 uEmber[4]; uniform int uEmberN; uniform vec4 uWave; uniform sampler2D uHeight, uMask, uScar, uCrust, uSlope;
vec3 sN = vec3(0., 1., 0.); float sGlow = 0., sRim = 1., sGhost = 0.;
vec2 sUV(vec2 p) { return p / ${WORLD.toFixed(1)} + .5; }
float sHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.85); }
vec3 sShade(vec3 a, vec3 n, float sh, vec3 v) {
  float d = dot(n, uSun), lit = smoothstep(-.015, .075, d) * sh, hot = smoothstep(.16, .62, d) * sh; float lum = dot(a, vec3(.3, .6, .1)), blk = 1. - smoothstep(.01, .07, lum);
  vec3 dark = a * uShade * (.80 + .30 * (n.y * .5 + .5)), c = mix(dark, a * mix(uLit, uHot, hot), lit);
  return c * (1. - blk * .35) + blk * sRim * uRed * lit * .55 * pow(1. - abs(dot(n, v)), 5.) * (1. - smoothstep(.3, .7, n.y));   // black stays black, only its very edge catches the sun
}
// by night the red burns: the line at her heel and the open seams throw a little light on whatever is near
vec3 sEmber(vec3 a, vec3 n, vec3 p) { vec3 c = vec3(0.); if (uNight > .02) for (int i = 0; i < 4; i++) { if (i >= uEmberN) break; vec4 e = uEmber[i]; if (e.w < .01) continue; vec3 l = e.xyz - p; float d = length(l); c += max(0., dot(n, l / d) * .8 + .2) / (1. + d * d / (e.w * e.w)) * smoothstep(e.w * 7., 0., d); } return c * (a + .10) * vec3(1.15, .13, .05) * uNight; }
#endif
`;
const K = THREE.ShaderChunk;
K.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vW;\n#endif'; K.fog_vertex = '#ifdef USE_FOG\nvW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;\n#endif';
K.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vW;\n${PARS}\n#endif`; K.fog_fragment = '';
K.lights_fragment_begin = `
#define SALT_LIT
float sSh = 1.; sN = normalize(transpose(mat3(viewMatrix)) * normal);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 2
 if (receiveShadow) { // sharp round her, sharp round the nearest walker, coarse everywhere else
  vec3 q = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w, w = vDirectionalShadowCoord[1].xyz / vDirectionalShadowCoord[1].w;
  if (all(greaterThan(q, vec3(.01, .01, 0.))) && all(lessThan(q, vec3(.99, .99, 1.)))) sSh = smoothstep(.25, .75, getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, 1., directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]));
  else { sSh = smoothstep(.42, .58, getShadow(directionalShadowMap[2], directionalLightShadows[2].shadowMapSize, 1., directionalLightShadows[2].shadowBias, directionalLightShadows[2].shadowRadius, vDirectionalShadowCoord[2]));
   if (all(greaterThan(w, vec3(.01, .01, 0.))) && all(lessThan(w, vec3(.99, .99, 1.)))) sSh = min(sSh, smoothstep(.25, .75, getShadow(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, 1., directionalLightShadows[1].shadowBias, directionalLightShadows[1].shadowRadius, vDirectionalShadowCoord[1]))); } }
#endif
`;
K.lights_fragment_maps = ''; K.lights_fragment_end = '';
K.opaque_fragment = `
#if defined(SALT_LIT) && defined(USE_FOG)
 sGhost *= 1. - .85 * uDusk; sSh *= 1. - sGhost; diffuseColor.rgb *= 1. - .55 * sGhost;   // the sun does not touch her sister
 outgoingLight = mix(sShade(diffuseColor.rgb, sN, sSh, normalize(cameraPosition - vW)), diffuseColor.rgb, clamp(sGlow, 0., 1.)) + totalEmissiveRadiance + sEmber(diffuseColor.rgb, sN, vW);
#endif
gl_FragColor = vec4(outgoingLight, diffuseColor.a);
`;
K.tonemapping_fragment = '';
const bind = s => { for (const k in U) s.uniforms[k] = U[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', { configurable: true, get() { return this._sHook || bind; }, set(f) { this._sSrc = f.toString(); this._sHook = (s, r) => { bind(s); f.call(this, s, r); }; } });
THREE.Material.prototype.customProgramCacheKey = function () { return this._sSrc || 'salt0'; };
