// REAL LIGHT. One sun, one sky, one air for everything. Every lit material of the game is shaded here, whoever made it.
// One statement per line: comments have swallowed code in four games.
import * as THREE from 'three';

const C = c => ({ value: new THREE.Color(c) });
export const U = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(-.5, .4, .7).normalize() },
  uSunC: C('#fff'),        // sunlight, can be brighter than one
  uSkyUp: C('#6fa0dc'),    // light from the sky above
  uSkyLow: C('#c8c0a8'),   // light from the horizon
  uBounce: C('#6a5836'),   // light from the ground
  uAirC: C('#a9c4dc'),     // what the far distance turns into
  uAirS: C('#ffd9a0'),     // the same, towards the sun
  uAir: { value: 1 / 30000 },
  uNoise: { value: null },
  uHill: { value: null },
  uHillBox: { value: new THREE.Vector4(0, 0, 4000, 0) },      // centre x, z, half size, on
  uCloud: { value: new THREE.Vector4(0, 0, .5, 1) },          // drift x, z, cover, strength of the shadows
  uCloudY: { value: 2300 },
  uWind: { value: new THREE.Vector3(1, .3, 1) },              // direction x, z, strength
  uExpo: { value: 1 },
  uBlack: { value: 0 },                                       // the great wave: the sky goes black at noon
  uTone: { value: 1 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uHush: { value: 0 },                                        // 1 = seven centimetres: the edges of the world go quiet
  uStorm: { value: new THREE.Vector4(1e6, 0, 0, 0) },          // its front edge (z), dark, rain, flash
  uOpen: { value: new THREE.Vector4(0, -1, 0, 0) },            // under the storm: where the strip of open sky burns (x, z), how bright
  uSoft: { value: 0 },                                          // 0 hard shadows, else how many texels wide
  uNight: { value: 0 },
  uLamp: { value: 0 },                                          // how much of a lamp one sees: nothing at noon, all of it at dusk
  uDeck: { value: new THREE.Vector3(1100, 0, 0) },            // the closed sea of cloud: its height, how closed, and how deep in the white we are
  uStill: { value: 0 },                                       // the sun holds its breath
};

export const PARS = /* glsl */`
uniform float uTime, uAir, uCloudY, uExpo, uBlack, uTone, uHush, uStill;
uniform vec2 uRes;
uniform vec4 uStorm;
uniform vec4 uOpen;
uniform float uSoft;
uniform float uNight;
uniform float uLamp;
uniform vec3 uDeck;
uniform vec3 uSun, uSunC, uSkyUp, uSkyLow, uBounce, uAirC, uAirS, uWind;
uniform sampler2D uNoise, uHill;
uniform vec4 uHillBox, uCloud;
float cloudAt(vec2 p) { // 0 clear, 1 thick. The same sum paints the cloud and its shadow
  vec2 q = (p + uCloud.xy) / 9200.;
  float a = texture2D(uNoise, q).r, b = texture2D(uNoise, q * 3.1 + .37).r, c = texture2D(uNoise, q * 9.7 + .11).r;
  float in_ = p.y - uStorm.x + (b - .5) * 900. + (c - .5) * 260.;      // behind its edge the storm closes the sky
  return max(smoothstep(1. - uCloud.z, 1. - uCloud.z + .16, a * .62 + b * .27 + c * .11), smoothstep(-160., 320., in_) * (1. - smoothstep(4200., 6000., in_)));
}
float cloudShade(vec3 p) {
  vec2 q = p.xz + uSun.xz / max(uSun.y, .12) * (uCloudY - p.y);
  return 1. - cloudAt(q) * .78 * uCloud.w;
}
float sunShade(vec3 p) { // how much sun reaches this place through hills and clouds, one look
  vec2 q = (p.xz - uHillBox.xy) / uHillBox.z * .5 + .5, e = abs(q - .5);
  if (max(e.x, e.y) > .495) return 1. - smoothstep(1. - uCloud.z, 1. - uCloud.z + .2, texture2D(uNoise, (p.xz + uCloud.xy) / 9200.).r) * .6 * uCloud.w;
  return texture2D(uHill, q).r;
}
// shade with an edge one pixel of the shadow picture wide: four samples, not the seventeen that three.js takes
float gTap(sampler2D m, vec2 uv, float z) { return step(z, dot(texture2D(m, uv), vec4(255. / 256., 255. / 65536., 255. / 16777216., 1. / 16777216.))); }
float gShade(sampler2D m, vec2 size, float bias, vec3 q) {
  vec2 p = q.xy * size - .5, i = floor(p), f = p - i;
  float z = q.z + bias;
  vec2 e = 1. / size, o = (i + .5) * e;
  return mix(mix(gTap(m, o, z), gTap(m, o + vec2(e.x, 0.), z), f.x), mix(gTap(m, o + vec2(0., e.y), z), gTap(m, o + e, z), f.x), f.y);
}
float gSoft(sampler2D m, vec2 size, float bias, vec3 q, float wide) { // four looks round the place: a wide edge without a pattern
  if (wide < .05) return gShade(m, size, bias, q);
  float a = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 1.571;
  vec2 d = vec2(cos(a), sin(a)) * wide / size, e = vec2(-d.y, d.x) * .62;
  return (gShade(m, size, bias, q + vec3(d, 0.)) + gShade(m, size, bias, q - vec3(d, 0.)) + gShade(m, size, bias, q + vec3(e, 0.)) + gShade(m, size, bias, q - vec3(e, 0.))) * .25;
}
float isOpen(vec2 d) { return smoothstep(.22, .95, dot(d, uOpen.xy)); }
vec3 fire(float up) { return mix(vec3(1.25, .74, .22), vec3(1.0, .43, .075), smoothstep(.0, .12, up)) * uOpen.z; }      // the strip: pale gold at the horizon, orange under the lip of the cloud
vec3 skyLight(vec3 n) { return mix(mix(uBounce, uSkyLow, smoothstep(-.9, .1, n.y)), uSkyUp, smoothstep(-.15, 1., n.y)); }
const vec3 RIM = vec3(.16, .33, .62);
vec3 whiteout() { return vec3(.62, .66, .71) * (.45 + .16 * dot(uSunC, vec3(.33))) + uSunC * .045; }
float billow(vec2 q) { // heaped heads: round cells on round cells
  float a = 1. - texture2D(uNoise, q / 9100. + .21).b * 1.05, b = 1. - texture2D(uNoise, q / 2900.).b * 1.15, c = 1. - texture2D(uNoise, q / 1010. + .43).b * 1.2;
  return clamp(a * .46 + b * .36 + c * .18 + (texture2D(uNoise, q / 17000.).r - .5) * .5, 0., 1.);
}
vec3 deckSea(vec3 n) { // a sea of cloud seen from above: we walk along the ray until it meets a heap
  vec3 o = cameraPosition;
  float A = 210., down = min(n.y, -.004), t = max(0., (uDeck.x + A * .35 - o.y) / down), t1 = (uDeck.x - A * .65 - o.y) / down, dt = (min(t1, t + 14000.) - t) / 11.;
  vec2 drift = uCloud.xy * .4, q;
  float h = 0., y;
  for (int i = 0; i < 11; i++) {
    q = o.xz + n.xz * t + drift;
    h = billow(q);
    y = o.y + n.y * t;
    if (y < uDeck.x + A * (h - .65)) break;
    t += dt;
  }
  vec2 d = normalize(uSun.xz);
  float s1 = billow(q + d * 150.), s2 = billow(q + d * 520.), lit = smoothstep(-.075, .085, h - s1) * .65 + smoothstep(-.14, .12, h - s2) * .35, high = smoothstep(.34, .78, h);
  vec3 fold = mix(vec3(.115, .165, .285), vec3(.30, .37, .50), high), top = mix(uSunC, vec3(dot(uSunC, vec3(.33))), .55) * .235 + vec3(.05, .06, .09);
  vec3 c = mix(fold, top, smoothstep(0., 1.15, lit * (.25 + .60 * high) + .22 * high * h));
  return mix(c, mix(RIM * 1.5, uSunC * .10 + RIM, pow(max(0., dot(normalize(n.xz), d)), 3.)), smoothstep(7000., 46000., t));
}
vec3 airy(vec3 c, vec3 p) {
  if (uDeck.y > .01) {
    vec3 v = p - cameraPosition;
    float d = length(v);
    if (cameraPosition.y > uDeck.x && p.y < uDeck.x - 6.) c = mix(c, deckSea(v / d), uDeck.y);      // what lies under the sea of cloud is not seen
    else if (cameraPosition.y < uDeck.x && p.y > uDeck.x + 6.) c = mix(c, whiteout(), uDeck.y);
    if (uDeck.z > .01) c = mix(c, whiteout(), 1. - exp(-d * uDeck.z * .055));
    if (cameraPosition.y > uDeck.x && p.y < uDeck.x - 6.) return c;
  }
  vec3 v = p - cameraPosition;
  float d = length(v), s = max(0., dot(v / d, normalize(vec3(uSun.x, uSun.y * .4, uSun.z))));
  float k = 1. - exp(-d * uAir * (1. + uBlack * 5.) * (1. + 1.2 * exp(-max(0., cameraPosition.y - 200.) / 900.)));
  if (uStorm.y > .01) { // on one side the rain swallows the land, on the other it stands black before the fire
    float open = isOpen(normalize(v.xz));
    float g = (1. - exp(-d / 3400.)) * (1. - open * .72);
    c = mix(c, vec3(.060, .078, .094) * uOpen.z + fire(0.) * open * .22 + vec3(.5, .55, .7) * uStorm.w * .3, g * uStorm.y * .95);
    k *= 1. - uStorm.y;
  }
  return mix(c, mix(mix(uAirC, uAirS, s * s * s * .85), RIM, uBlack * .85), k);
}
vec3 tone(vec3 c) {
  if (uHush + uStill > .005) { // nearness: colour gathers in the middle, the rim falls silent
    vec2 q = gl_FragCoord.xy / uRes - vec2(.5, .42);
    float rim = smoothstep(.10, .62, length(q * vec2(1., .9))), g = dot(c, vec3(.3, .59, .11));
    c = mix(c, vec3(g) * vec3(.80, .88, 1.02), rim * uHush * .72);
    c *= 1. - rim * uHush * .52;
    c = mix(c, c * vec3(1.10, 1.02, .88), uStill * (1. - rim) * .8);
  }
  if (uNight > .01) { float g = dot(c, vec3(.2, .5, .3)); c = mix(c, g * vec3(.70, .92, 1.45), uNight * .68 * (1. - smoothstep(.10, .60, g))); }      // eyes see no colour by moonlight, but they see a fire
  if (uStorm.y > .01) { float g = dot(c, vec3(.25, .55, .20)); c = mix(c, g * vec3(.90, 1.02, 1.04), uStorm.y * .12); }
  c *= uExpo;
  if (uTone < .5) return min(c, 1.);
  c = max(c - .004, 0.);
  return pow((c * (6.2 * c + .5)) / (c * (6.2 * c + 1.7) + .06), vec3(2.2));      // film: deep darks, a soft shoulder
}
`;

// the sky under the thunderstorm. The dome paints it, and the flooded plain mirrors it
export const STORMSKY = /* glsl */`
vec3 stormSky(vec3 n) {
  vec2 az = normalize(n.xz + 1e-5);
  float open = isOpen(az), a1 = atan(n.x, -n.z), rag = texture2D(uNoise, vec2(a1 * .55, .17)).r * .7 + texture2D(uNoise, vec2(a1 * 2.9, n.y * 1.3 + .4)).r * .3;
  float lip = mix(-.10, .145, open) + (rag - .5) * .13 * (.35 + .65 * open);
  float far_ = min((700. + 500. * open) / max(n.y, .012), 26000.);
  vec2 p = cameraPosition.xz + n.xz * far_ + uCloud.xy;
  float r1 = texture2D(uNoise, p / 5200.).r, r2 = texture2D(uNoise, p / 1700.).r, r3 = texture2D(uNoise, p / 590.).r, roll = r1 * .5 + r2 * .33 + r3 * .17;
  float slope = roll - (texture2D(uNoise, (p + uOpen.xy * 420.) / 5200.).r * .5 + texture2D(uNoise, (p + uOpen.xy * 260.) / 1700.).r * .33 + r3 * .17);      // which side of a bulge looks at the fire
  vec3 lid = mix(vec3(.016, .021, .030), vec3(.105, .125, .150), smoothstep(.30, .72, roll)) * uOpen.z;
  float near_ = exp(-max(n.y - lip, 0.) * mix(16., 5., open)) * open;
  lid += fire(.09) * near_ * (.10 + 1.9 * max(slope, 0.) + .22 * smoothstep(.45, .7, roll));
  lid = mix(lid, vec3(.050, .066, .080) * uOpen.z, smoothstep(.16, .0, n.y) * (1. - open));
  lid += vec3(.62, .68, .95) * uStorm.w * (.15 + smoothstep(.40, .70, roll));
  vec3 strip = fire(max(n.y, 0.)) * (1. + .5 * pow(open, 6.));
  strip = mix(strip, vec3(.085, .105, .115) * uOpen.z, 1. - smoothstep(.05, .55, open));
  float cur = smoothstep(.40, .74, texture2D(uNoise, vec2(a1 * 1.1 + n.y * .5, .31)).r * .65 + texture2D(uNoise, vec2(a1 * 6.7 + n.y * 2.4 + uTime * .003, n.y * .3)).g * .35);      // rain in front of the fire
  strip = mix(strip, vec3(.060, .072, .082) * uOpen.z + fire(.1) * .10, cur * .62 * smoothstep(-.02, .05, n.y));
  return mix(strip, lid, smoothstep(lip - .012, lip + .030 + .03 * (1. - open), n.y));
}
`;

const K = THREE.ShaderChunk;
K.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vW;\n#endif';
K.fog_vertex = '#ifdef USE_FOG\nvW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;\n#endif';
K.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor;\nvarying vec3 vW;\n${PARS}\nfloat gThin = 0.;\nfloat gGloss = 0.;\nfloat gWet = 0.;\nfloat gFlat = 0.;\n#endif`;
K.fog_fragment = '';
K.lights_fragment_begin = /* glsl */`
#define REAL_LIGHT
float gSh = 1.;
vec3 gN = normalize(transpose(mat3(viewMatrix)) * normal);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
if (receiveShadow) {
  vec3 q = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w, w = vDirectionalShadowCoord[1].xyz / vDirectionalShadowCoord[1].w;
  vec2 e = abs(q.xy - .5);
  if (max(e.x, e.y) < .49 && q.z < 1. && q.z > 0.)
    gSh = mix(gSoft(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, q, uSoft * 1.3), 1., smoothstep(.40, .49, max(e.x, e.y)));
  if (all(greaterThan(w, vec3(.005, .005, 0.))) && all(lessThan(w, vec3(.995, .995, 1.))))
    gSh = min(gSh, gSoft(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, directionalLightShadows[1].shadowBias, w, uSoft * uOpen.w));
}
#endif
`;
K.lights_fragment_maps = '';
K.lights_fragment_end = '';
K.opaque_fragment = /* glsl */`
#if defined(REAL_LIGHT) && defined(USE_FOG)
{
  vec3 a = diffuseColor.rgb, v = normalize(cameraPosition - vW);
  float sun = gSh * sunShade(vW), d = dot(gN, uSun);
  float lit = max(d, 0.) * (1. - gThin * .35) + gThin * .5 * (.35 + .65 * pow(max(dot(-v, uSun), 0.), 3.));      // thin things glow when the sun stands behind them
  vec3 h = normalize(uSun + v);
  float spec = gGloss * pow(max(dot(gN, h), 0.), mix(12., 220., gWet)) * (1. + 7. * gWet);
  outgoingLight = a * (uSunC * lit * sun + (skyLight(gN) * mix(.80, mix(1.12, .80, sun), gSh) + gThin * (uBounce * .9 + uSunC * .035))) + uSunC * spec * sun + totalEmissiveRadiance;
  if (uStorm.y > .01) { // the strip is a lamp as long as the horizon: it rakes over every fold and shines through the cloth
    vec3 low = vec3(uOpen.x, .16, uOpen.y);
    float rake = max(dot(gN, low) - .11, 0.) * 1.5 + gThin * .55 * pow(max(dot(-v, normalize(low)), 0.), 2.);
    vec3 r = reflect(-v, gN);
    float mirror = gWet * (1. - gFlat) * smoothstep(-.02, .02, r.y) * smoothstep(.30, .10, r.y) * isOpen(normalize(r.xz)) * (.10 + .90 * pow(1. - max(dot(v, gN), 0.), 4.));
    outgoingLight += (a * fire(.06) * rake * 1.5 + fire(.03) * mirror * .9) * uStorm.y;
  }
  if (uStorm.y > .01) outgoingLight += a * .5 * uStorm.y * smoothstep(.10, .30, a.r - max(a.g, a.b) * 1.6);      // under the slate sky whatever is red burns: wing tips, a barn, a tent
  outgoingLight = tone(airy(outgoingLight, vW));
}
#endif
gl_FragColor = vec4(outgoingLight, diffuseColor.a);
`;
K.tonemapping_fragment = '';

const bind = s => { for (const k in U) s.uniforms[k] = U[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', {
  configurable: true,
  get() { return this._hook || bind; },
  set(f) { this._src = f.toString(); this._hook = (s, r) => { bind(s); f.call(this, s, r); }; },
});
THREE.Material.prototype.customProgramCacheKey = function () { return this._src || 'real0'; };
