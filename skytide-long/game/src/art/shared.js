// Shared uniforms, textures and GLSL that every material in the game goes through:
// directional haze that matches the sky, caustics from the ocean ceiling, the ring wave, and the colour grade.
import * as THREE from 'three';

const TS = 512;
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, (s ^ (s >>> 14)) >>> 0) / 4294967296); }
export { rng };

// periodic gradient noise, returns function (x,y) in lattice units with period p
function pnoise(p, seed) {
  const r = rng(seed), gx = new Float32Array(p * p), gy = new Float32Array(p * p);
  for (let i = 0; i < p * p; i++) { const a = r() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = ((X % p) + p) % p, b = (a + 1) % p, c = ((Y % p) + p) % p, d = (c + 1) % p, U = f(u), V = f(v);
    const n0 = gx[c * p + a] * u + gy[c * p + a] * v, n1 = gx[c * p + b] * (u - 1) + gy[c * p + b] * v, n2 = gx[d * p + a] * u + gy[d * p + a] * (v - 1), n3 = gx[d * p + b] * (u - 1) + gy[d * p + b] * (v - 1);
    return (n0 + (n1 - n0) * U) * (1 - V) + (n2 + (n3 - n2) * U) * V;
  };
}
function tex(data, n, wrap = THREE.RepeatWrapping) {
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = wrap; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// R soft cloud fbm, G brush strokes (stretched along x), B polyp dots (tileable cells), A fine grain
function makeNoise() {
  const n = TS, d = new Uint8Array(n * n * 4), a = pnoise(6, 1), b = pnoise(12, 2), c = pnoise(24, 3), e = pnoise(48, 4), s1 = pnoise(64, 5), s2 = pnoise(32, 6), gr = pnoise(128, 7);
  const gw = rng(31), cells = 26, r = rng(9), px = [], py = [], pr = []; for (let i = 0; i < cells * cells; i++) { px.push(.2 + r() * .6); py.push(.2 + r() * .6); pr.push(.55 + r() * .45); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, i = (y * n + x) * 4;
    const f = a(u * 6, v * 6) * .55 + b(u * 12, v * 12) * .28 + c(u * 24, v * 24) * .14 + e(u * 48, v * 48) * .07;
    const w = a(v * 6, u * 6) * .03, st = s1(u * 8 + b(u * 12, v * 12) * .25, (v + w) * 64) * .6 + s2(u * 4, (v + w) * 32) * .5;
    const cx = u * cells, cy = v * cells, X = Math.floor(cx), Y = Math.floor(cy); let m = 9;
    for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const q = ((Y + j + cells) % cells) * cells + (X + k + cells) % cells, dx = X + k + px[q] - cx, dy = Y + j + py[q] - cy; m = Math.min(m, Math.sqrt(dx * dx + dy * dy) / pr[q]); }
    d[i] = Math.max(0, Math.min(255, (f * 1.1 + .5) * 255)); d[i + 1] = Math.max(0, Math.min(255, (st * .8 + .5) * 255));
    d[i + 2] = Math.max(0, 1 - m * 1.5) ** .7 * 255; d[i + 3] = 128 + (gw() - .5) * 150;
  }
  // slopes of R and G, so bumps can be lit without screen-space derivatives
  const g = new Uint8Array(n * n * 4), q = v => Math.max(0, Math.min(255, v * 1.6 + 127.5)), at = (x, y, c) => d[(((y + n) % n) * n + (x + n) % n) * 4 + c];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; for (let c = 0; c < 2; c++) { g[i + c * 2] = q(at(x + 1, y, c) - at(x - 1, y, c)); g[i + c * 2 + 1] = q(at(x, y + 1, c) - at(x, y - 1, c)); } }
  U.skNoise.value = tex(d, n); U.skSlope.value = tex(g, n);
}
// Real caustics: refract a grid of light through a tileable wave surface and count where it lands.
function makeCaustics() {
  const n = 512, acc = new Float32Array(n * n), r = rng(77), waves = [];
  for (let i = 0; i < 22; i++) { const kx = Math.round((r() - .5) * 13), ky = Math.round((r() - .5) * 13), k = Math.hypot(kx, ky); if (k < 1.5) continue; waves.push([kx, ky, r() * 6.28, .95 / Math.pow(k, 1.55)]); }
  const S = 700, D = .021;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S; let gx = 0, gy = 0;
    for (const w of waves) { const c = Math.cos((w[0] * u + w[1] * v) * 6.2832 + w[2]) * w[3]; gx += c * w[0]; gy += c * w[1]; }
    let x = (u + gx * D) * n, y = (v + gy * D) * n; const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, x0 = X & 511, x1 = (X + 1) & 511, y0 = (Y & 511) * n, y1 = ((Y + 1) & 511) * n;
    acc[y0 + x0] += (1 - a) * (1 - b); acc[y0 + x1] += a * (1 - b); acc[y1 + x0] += (1 - a) * b; acc[y1 + x1] += a * b;
  }
  const d = new Uint8Array(n * n * 4), mean = S * S / (n * n);
  for (let i = 0; i < n * n; i++) { const v = Math.min(255, Math.pow(acc[i] / mean, .85) * 62); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  return tex(d, n);
}

export const PULSES = 4, LAMPS = 12;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COL = h => ({ value: new THREE.Color(h) });
export const U = {
  skTime: { value: 0 }, skNoise: { value: null }, skSlope: { value: null }, skCau: { value: makeCaustics() },
  skSun: { value: V3(.42, .8, .36).normalize() }, skSunCol: COL('#fff0cf'),
  skHor: COL('#bfeedd'), skHorSun: COL('#ffd9ae'), skUp: COL('#2aa893'), skDown: COL('#c86f8f'),
  skFog: { value: new THREE.Vector4(.0075, 14, 0, .97) },          // density, clear distance, low-mist height, max
  skCauP: { value: new THREE.Vector4(.052, 1.0, .03, 70) },        // scale, strength, speed, sea height
  skPulse: { value: Array.from({ length: PULSES }, () => new THREE.Vector4(0, -999, 0, 0)) },   // centre, radius
  skPulseB: { value: Array.from({ length: PULSES }, () => new THREE.Vector4(0, 0, 0, 0)) },     // band strength, wake strength, reach, band width
  skRingCol: COL('#ffe7a0'), skHero: { value: V3(0, -99, 0) }, skBloomed: { value: 0 },
  skGradeLo: { value: V3(.0, .0, .0) }, skGradeHi: { value: V3(1, 1, 1) }, skSat: { value: 1.12 }, skInSea: { value: 0 }, skQ: { value: 2 }, skGlassOn: { value: 0 }, skDark: { value: 0 }, skLampN: { value: 0 },
  skLamp: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -999, 0, 1)) }, skLampC: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3()) }, skWarp: { value: 0 },
  skSA: { value: new THREE.Vector4(0, 0, 1, 1) }, skSL: { value: new THREE.Vector2(0, 0) },   // lens to Tolly, worked out once a picture: direction / length squared, length squared; how far the hole may reach for things and for creatures
  skStorey: { value: Array.from({ length: 6 }, () => new THREE.Vector4(1, 1, 1, 1e5)) }, skStoreyF: { value: new THREE.Vector4(1, 1, 1, 0) },   // a house whose stone takes its colour from the storey (THE SCALES, scales/look.js): rgb and the height it begins at; F = floors on top of that, w = 1 switched on. Off everywhere else (Vera)
  skWear: { value: 0 }, skWay: { value: Array.from({ length: 10 }, () => new THREE.Vector4(1e4, 1e4, 1e4, 1e4)) },   // 1 = walls, boards and slabs have been lived with (town, Rigging, Scales; Vera). skWay: stretches where people walk, x z x z; in a house with storeys two for each. 0 everywhere in 1.0
  skSee: { value: 0 },                                              // 1 = what stands between the lens and Tolly lets him through
  skBounce: { value: new THREE.Vector4(0, 0, 0, 0) },               // light thrown back by the sea onto what the sun does not reach: colour, strength
  skTide: { value: new THREE.Vector4(-999, -999, 0, 0) },          // HIGH TIDE: height of the sea, how high it stood a moment ago (what lies between is wet)
};
makeNoise();

export const COMMON = /* glsl */`
#ifndef SK_COMMON
#define SK_COMMON
uniform float skTime; uniform sampler2D skNoise, skCau; uniform vec3 skSun, skSunCol, skHor, skHorSun, skUp, skDown, skRingCol, skHero;
uniform vec4 skFog, skCauP; uniform vec4 skPulse[${PULSES}]; uniform vec4 skPulseB[${PULSES}]; uniform vec4 skSA; uniform vec2 skSL; uniform vec4 skStorey[6]; uniform vec4 skStoreyF; uniform float skSee, skBloomed, skInSea, skQ, skGlassOn, skDark; uniform int skLampN; uniform vec4 skLamp[${LAMPS}]; uniform vec3 skLampC[${LAMPS}];
// haze colour looking along d: glowing band at the horizon, warmer toward the sun
vec3 skHaze(vec3 d) {
  float s = dot(normalize(d.xz + 1e-4), normalize(skSun.xz)) * .5 + .5; s = s * s * s;
  vec3 h = mix(skHor, skHorSun, s);
  h = mix(h, skDown, smoothstep(.0, -.5, d.y));
  return mix(h, skUp, smoothstep(.05, .7, d.y) * .75);
}
float skFogAmt(vec3 w) {
  float d = distance(w, cameraPosition), a = 1. - exp(-max(0., d - skFog.y) * skFog.x);
  float low = smoothstep(skFog.z, skFog.z - 34., w.y) * (1. - exp(-d * .03));
  return min(skFog.w, a + low * (1. - a)) ;
}
// light net thrown down by the ocean: two copies of a refracted-light map, projected along the sun, crossing each other
float skCaustic(vec3 w) {
  vec2 p = (w.xz + skSun.xz / max(skSun.y, .78) * (skCauP.w - w.y)) * skCauP.x; float t = skTime * skCauP.z;
  float a = texture2D(skCau, p + vec2(t, t * .6)).r, b = skQ < .5 ? a : texture2D(skCau, mat2(.8, .6, -.6, .8) * p * 1.23 + vec2(-t * .7, t * .9)).r;
  float c = min(a, b) * (skQ < .5 ? 3.3 : 4.4); return c * c * c * .42 + c * .2;
}
// Lantern Deep: soft lamps that every lit material understands. xyz + radius, colour * strength
vec3 skLampAt(vec3 w, vec3 n) {
  vec3 c = vec3(0.); for (int i = 0; i < ${LAMPS}; i++) { if (i >= skLampN) break; vec3 d = skLamp[i].xyz - w; float l = length(d), a = clamp(1. - l / skLamp[i].w, 0., 1.); if (a <= 0.) continue; c += skLampC[i] * a * a * (.35 + .65 * clamp(dot(n, d / max(l, .01)) * .6 + .4, 0., 1.)); }
  float m = max(c.r, max(c.g, c.b)); if (m > .9) c *= (.9 + (m - .9) / (1. + (m - .9) * 1.4)) / m;   // many lamps, never a white hole: a chain of bells lights one after the other, the sum bends off softly below 1.7 (Rae)
  return c;
}
// x = travelling bright band, y = the coloured wake behind it
vec2 skRing(vec3 w) {
  vec2 r = vec2(0.);
  for (int i = 0; i < ${PULSES}; i++) {
    vec4 b = skPulseB[i]; if (b.x + b.y < .002) continue;
    float d = distance(w, skPulse[i].xyz), e = (d - skPulse[i].w) / b.w;
    float edge = 1. - smoothstep(b.z * .6, b.z, d);
    r.x += b.x * edge * (e < 0. ? exp(e * 3.2) : exp(-e * 7.)); r.y += b.y * edge * step(e, 0.);
  }
  return min(r, vec2(2.5, 1.));
}
// stained glass: colour of the pane at (z, y); a = 1 on glass, 0 on the lead
vec3 skHue(float h) { return h < .24 ? vec3(1., .62, .16) : h < .44 ? vec3(.10, .80, .62) : h < .64 ? vec3(.12, .34, 1.) : h < .82 ? vec3(.50, .22, .95) : vec3(1., .86, .62); }
vec4 skPane(vec2 p) {
  vec2 q = vec2(p.x + p.y * .62, p.x - p.y * .62) * .78, i = floor(q), f = fract(q); float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 437.58);
  vec2 e = min(f, 1. - f); float lead = smoothstep(.02, .06, min(e.x, e.y));
  vec2 r = vec2(mod(p.x + 3., 10.) - 5., mod(p.y - 12.2, 4.6) - 2.3); float d = length(r); if (d < 1.15) { h = fract(floor(p.y / 4.6) * .37 + .13); lead = smoothstep(.02, .07, abs(d - .5)); } lead *= smoothstep(.02, .07, abs(d - 1.15));
  return vec4(skHue(h), lead);
}
vec4 skRose(vec2 p) { float r = length(p), a = atan(p.y, p.x) / 6.2832 * 12.; vec2 f = vec2(fract(a), fract(r * .72)); float h = fract(sin(floor(a) * 17.3 + floor(r * .72) * 41.7) * 91.7), l = min(min(f.x, 1. - f.x) * r * .5, min(f.y, 1. - f.y) * 1.3); return vec4(skHue(h), smoothstep(.03, .09, l)); }
// colour of sunlight at w after passing the cathedral's windows (the shadow map already cuts the window shapes)
vec3 skGlass(vec3 w, bool surf) {
  if (w.x < -14.6 || w.x > 13.9 || w.z > 25.6 || w.z < -83.5) return vec3(1.);
  float tx = (13.7 - w.x) / skSun.x, tz = (26. - w.z) / max(skSun.z, .01); vec3 h = w + skSun * min(tx, tz);
  if (h.y > (w.z < -57. ? 61. : 31.)) return vec3(1.);
  vec4 g = tz < tx ? skRose(h.xy - vec2(0., 25.)) : skPane(h.zy); if (tx <= tz) { // only what falls inside a window opening is lit
    vec2 q; float hh; if (h.z > -57.) { q = vec2(mod(h.z - 17. + 5., 10.) - 5., h.y - 12.2); hh = 13.; q.x /= 2.2; } else { q = vec2(mod(h.z + 64. + 6., 12.) - 6., mod(h.y - 29., 19.)); hh = 8.; q.x /= 1.5; if (h.y < 29.) q.x = 9.; }
    float ap = hh - max(0., abs(q.x) - .1) * hh * .16; if (abs(q.x) > 1. || q.y < 0. || q.y > ap) return vec3(.10, .12, .2); }
  vec3 c = g.rgb * mix(.35, 1., g.a) * 1.7; return surf ? mix(vec3(dot(c, vec3(.33))), c, .92) : c;
}
#endif
`;
export const PULSE_VERT = /* glsl */`
uniform vec4 skPulse[${PULSES}]; uniform vec4 skPulseB[${PULSES}]; uniform float skTime; uniform vec3 skHero;
float skRingV(vec3 w) { float r = 0.; for (int i = 0; i < ${PULSES}; i++) { vec4 b = skPulseB[i]; float d = distance(w, skPulse[i].xyz), e = (d - skPulse[i].w) / b.w; r += (e < 0. ? b.x * exp(e * .7) + b.y * .6 : b.x * exp(-e * 6.)) * (1. - smoothstep(b.z * .6, b.z, d)); } return min(r, 1.6); }
`;

const C = THREE.ShaderChunk;
C.fog_pars_vertex = `#ifdef USE_FOG
varying float vFogDepth; varying vec3 vSkW;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
vFogDepth = -mvPosition.z; vSkW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vSkW;
${COMMON}
#endif`;
const FOG = `
#if defined(USE_FOG) && !defined(SK_FOGGED)
#define SK_FOGGED
{ vec3 skd = vSkW - cameraPosition; float skf = skFogAmt(vSkW);
#ifdef SK_ADDITIVE
 gl_FragColor.rgb *= 1. - skf;
#else
 gl_FragColor.rgb = mix(gl_FragColor.rgb, skHaze(normalize(skd)), skf);
#endif
}
#endif
`;
// Nothing stands before Tolly: sails, bars, stems, creatures between the lens and him open in a soft round hole, by leaving out points, so nothing has to be sorted. Ground, rock and masonry stay whole (SK_SOLID): the camera keeps out of those. (Rae)
C.clipping_planes_fragment += `
#if defined(USE_FOG) && !defined(SK_SOLID)
if (skSee > .01) { vec3 sb = vSkW - cameraPosition; float st = dot(sb, skSA.xyz);
  #ifdef SK_WORLD
  float sg = skSL.x, sm = 1.01, se = .55;   // things: wholly open, narrow hem
  #else
  float sg = skSL.y, sm = .93, se = 1.1;   // creatures leave a trace, one must see what bites; his own rope and clapper stay whole
  #endif
  if (st > .01 && st < sg && vSkW.y > skHero.y + .12) { float sr = length(sb / st - skSA.xyz * skSA.w), sw = 1.2 + 3.2 * (1. - smoothstep(.18, .62, st)) * smoothstep(.3, 1.2, vSkW.y - skHero.y), so = sw + se + sw * .25 * se;
    if (sr < so) { float sk = skSee * smoothstep(so, sw, sr) * mix(1.01, sm, smoothstep(.3, .7, st)) * smoothstep(.12, .5, vSkW.y - skHero.y), sn = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
      #ifdef ALPHA_TO_COVERAGE
      sk = 1. - sk + (sn - .5) * .25; if (sk < .125) discard; diffuseColor.a = min(1., sk);   // the four samples of a point open one after the other: steps instead of dots
      #else
      if (sk > sn) discard;
      #endif
  } } }
#endif
`;
C.fog_fragment = FOG; C.tonemapping_fragment = FOG + C.tonemapping_fragment;
export const GRADE = /* glsl */`
uniform vec3 skGradeLo, skGradeHi; uniform float skSat;
vec3 skTone(vec3 c) {
  c = max(c, 0.) * skGradeHi; float p = max(c.r, max(c.g, c.b));
  vec3 k = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); float q = p * (2.51 * p + .03) / (p * (2.43 * p + .59) + .14);
  k = mix(k, c / max(p, 1e-4) * q, .45);                              // keep hue in the brights instead of bleaching
  k = mix(k, k * k * (3. - 2. * k), .42);
  float l = dot(k, vec3(.25, .62, .13)); k = mix(vec3(l), k, skSat);
  k += skGradeLo * (1. - l) * (1. - l); return clamp(k, 0., 1.);
}`;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', GRADE + '\nvec3 CustomToneMapping( vec3 color ) { return skTone(color * toneMappingExposure); }');
// caustics multiply the sun on everything that takes light, after shadows
const before = C.lights_fragment_begin, k = before.indexOf('NUM_DIR_LIGHTS > 0'), tail = before.slice(k).replace('RE_Direct( directLight', `
#if defined(USE_FOG) && UNROLLED_LOOP_INDEX == 0
 { // full light net on walls and far land, held back on ground you walk on so pearls and tells stay the brightest things
   float skc = skCaustic(vSkW), sku = mix(.75, 1., smoothstep(.3, .85, dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz))) * (1. - smoothstep(35., 100., vFogDepth));
   skc = mix(skc, .62 + skc * .5 / (1. + skc * .45), sku); directLight.color *= mix(1., skc, skCauP.y * .72); if (skGlassOn > .5) directLight.color *= skGlass(vSkW, true);
 }
#endif
RE_Direct( directLight`);
C.lights_fragment_begin = before.slice(0, k) + tail + `
#ifdef USE_FOG
 if (skLampN > 0) reflectedLight.directDiffuse += material.diffuseColor * skLampAt(vSkW, normalize(transpose(mat3(viewMatrix)) * normal));
#endif
`;

// Any material, even one with its own onBeforeCompile, receives the shared uniforms: the hook is an accessor on the prototype.
const bind = s => { for (const k in U) s.uniforms[k] = U[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', {
  configurable: true, get() { return this._skHook || bind; },
  set(f) { this._skSrc = f.toString(); this._skHook = (s, r) => { bind(s); f.call(this, s, r); }; },
});
THREE.Material.prototype.customProgramCacheKey = function () { return this._skSrc || 'sk'; };
export const patch = m => m;   // kept for callers; no longer needed
