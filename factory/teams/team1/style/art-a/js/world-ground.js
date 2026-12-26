// world-ground.js (hollis): the seabed. Height function, grid lookup, ground textures and mesh.
import * as THREE from 'three';
import { clamp } from './state.js';
import { U as AU } from './art.js';

export const SUN = new THREE.Vector3(-.600, .142, -.792).normalize();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const WATER = -1.15;
/** level of the standing water on the flat: a finger deep */
export const MIRROR = .10;
/** fixed places of the colony, flattened in the terrain. y comes from heightAt. */
export const PLACE = { wheel: { x: -105, z: 20, r: 24 }, hotel: { x: 55, z: -120, r: 46 }, forecourt: { x: 55, z: -72, r: 20 }, pad: { x: 120, z: 95, r: 17 }, camp1: { x: -60, z: -70, r: 20 }, camp2: { x: 10, z: -20, r: 16 } };
export const angTo = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const shoreZ = x => 40 + 11 * Math.sin(x * .023 + .6) + 5 * Math.sin(x * .061);
/** 0 on the salt, 1 on land */
export const landAt = (x, z) => 1 - smooth(-13, 11, z - shoreZ(x));
const PLOT_FLATS = [[-84, 106], [40, 108], [-150, 84], [170, 70], [2, -91], [-158, -60], [132, -62]].map(([x, z]) => ({ x, z, r: 11 })); // bot plots, from Whitcomb's map
const flats = [...Object.values(PLACE), ...PLOT_FLATS].map(p => [p, p.r + (p.r > 12 ? 2 : 0), p.r > 12 ? 14 : 8]);
function raw(x, z) {
  const L = landAt(x, z); let h = (fbm(x * .03 + 3, z * .03) - .5) * 1.1 + Math.pow(noise(x * .013 + 5, z * .022), 3) * 1.2; h = h * (1 - .84 * (1 - L)) - .10 * (1 - L);
  h += L * (4.6 + (fbm(x * .017 + 20, z * .017) - .5) * 7 * smooth(30, -40, z) + (fbm(x * .06, z * .06) - .5) * 1.2);
  h += Math.pow(1 - Math.min(1, Math.abs(z - shoreZ(x) + 3) / 9), 2) * 1.3 * noise(x * .08, 4); // storm bank along the shore
  h -= smooth(158, 186, z + 10 * Math.sin(x * .03)) * 3; h -= (1 - smooth(4, 15, Math.hypot((x + 40) * .7, z - 122))) * 2; h -= (1 - smooth(4, 13, Math.hypot(x - 78, (z - 128) * .7))) * 2; // brine
  return h;
}
const level = flats.map(([p]) => raw(p.x, p.z));
export function height(x, z) {
  let h = raw(x, z); flats.forEach(([p, r, e], i) => { const w = 1 - smooth(r, r + e, Math.hypot(x - p.x, z - p.z)); h += (level[i] - h) * w; });
  const k = clamp((Math.max(Math.abs(x) * (1 - .25 * smooth(20, 140, z)), -z) + (noise(x * .02, z * .02) - .5) * 40 - 188) / 200);
  if (k > 0) { const s = k * 6, f = Math.floor(s), t = s - f; h += (f + smooth(0, .4, t)) * 3.4 * (1 - smooth(60, 170, z)); }
  return h;
}
const E = 212, ST = 4, M = Math.round(E * 2 / ST) + 1, H = new Float32Array(M * M), A0 = -(M - 1) * ST / 2;
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = height(A0 + i * ST, A0 + j * ST);
/** bare terrain height, no floors */
export const groundAt = (x, z) => { const u = clamp((x - A0) / ST, 0, M - 1.001), v = clamp((z - A0) / ST, 0, M - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * M + i; return a + b < 1 ? H[q] + (H[q + 1] - H[q]) * a + (H[q + M] - H[q]) * b : H[q + M + 1] + (H[q + M] - H[q + M + 1]) * (1 - a) + (H[q + 1] - H[q + M + 1]) * (1 - b); };

// Tiles: r,g = slope, b = brightness, a = height
function tile(n, fn) {
  const h = new Float32Array(n * n), s = new Float32Array(n * n), d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = fn(x / n, y / n); h[y * n + x] = o[0]; s[y * n + x] = o[1]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; d[i * 4] = clamp(.5 - dx * 2.6) * 255; d[i * 4 + 1] = clamp(.5 - dy * 2.6) * 255; d[i * 4 + 2] = clamp(s[i]) * 255; d[i * 4 + 3] = clamp(h[i]) * 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const pn = (x, y, f) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const g = (a, b) => hash(((a % f) + f) % f + f * 3, ((b % f) + f) % f); const a = g(i, j), b = g(i + 1, j), c = g(i, j + 1), d = g(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const cracks = (x, y) => { // salt polygons with raised, crusted lips
  const f = 8; x += (pn(x, y, 16) - .5) * .03; y += (pn(y, x, 16) - .5) * .03; const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0;
  for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const I = ((i + p) % f + f) % f, K = ((j + q) % f + f) % f, d = Math.hypot(i + p + .15 + .7 * hash(I, K) - X, j + q + .15 + .7 * hash(K + 9, I) - Y); if (d < a) { b = a; a = d; id = hash(I + 3, K); } else if (d < b) b = d; }
  const e = b - a, lip = Math.exp(-Math.pow((e - .085) * 24, 2)), gr = 1 - smooth(.01, .05, e), g = pn(x, y, 32) * .5 + pn(x, y, 96) * .5, pool = id < .3 ? smooth(.24, .42, e + (g - .5) * .16) : 0;
  return [(.44 + lip * .34 - gr * .32 + g * .15 + id * .05) * (1 - pool) + pool * .1, (.62 + lip * .28 - gr * .34 + (g - .5) * .3 + (id - .5) * .14) * (1 - pool * .8) + pool * .06];
};
const silt = (x, y) => { // ripples, pebbles, shell grit
  const w = pn(x, y, 5) * 1.6 + pn(x, y, 11) * .5, r = Math.pow(.5 + .5 * Math.sin((y * 9 + w * .55) * Math.PI * 2), 1.6), g = pn(x, y, 64), p = pn(x + .3, y, 56), peb = p > .84 ? (p - .84) * 2.4 : 0; return [.3 + r * .22 + g * .1 + peb, .46 + r * .13 + (g - .5) * .28 + (peb > 0 ? (hash(Math.floor(x * 40), Math.floor(y * 40)) - .35) * .4 : 0)];
};

export function makeGround(scene) {
  const line = []; let s = 14, x = -A0; const out = []; while (x < 1150) { x += s; s *= 1.55; out.push(x); } for (let i = out.length - 1; i >= 0; i--) line.push(-out[i]); for (let i = 0; i < M; i++) line.push(A0 + i * ST); line.push(...out);
  const n = line.length, o = out.length, pos = new Float32Array(n * n * 3), mix = new Float32Array(n * n * 3), ix = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = line[i], Z = line[j], k = j * n + i, a = i - o, b = j - o; pos[k * 3] = X; pos[k * 3 + 1] = a >= 0 && b >= 0 && a < M && b < M ? H[b * M + a] : height(X, Z); pos[k * 3 + 2] = Z; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  for (let k = 0; k < n * n; k++) { const X = pos[k * 3], y = pos[k * 3 + 1], Z = pos[k * 3 + 2], L = landAt(X, Z); mix[k * 3] = (1 - Math.max(L, smooth(2.5, 8, y))) * clamp(.35 + smooth(.3, .5, fbm(X * .03 + 40, Z * .03))); mix[k * 3 + 1] = (1 - smooth(WATER - .2, WATER + .8, y)) * (1 - L); mix[k * 3 + 2] = Math.max(L, smooth(2.5, 8, y)); }
  g.setAttribute('mixv', new THREE.BufferAttribute(mix, 3));
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 }), U = { tA: { value: tile(512, cracks) }, tB: { value: tile(512, silt) }, uSun: { value: SUN }, uSheen: { value: new THREE.Color('#cfd8cc') } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, AU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixv; varying vec3 vMix, vW, vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = mixv; vW = position; vWN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMix, vW, vWN; uniform sampler2D tA, tB; uniform vec3 uSun, uSheen; uniform sampler2D tM; uniform mat4 uMV; uniform float uMir, uTime; uniform vec4 uR[6]; float gWater, gDepth; vec4 gA, gB; float gSalt, gWet, gFar; vec2 gSl;')
      .replace('#include <color_fragment>', `
vec2 q = vW.xz; gFar = smoothstep(30., 150., length(vW - cameraPosition));
gA = mix(texture2D(tA, q * .085), texture2D(tA, q * .021 + .3), .3 + .5 * gFar); gB = mix(texture2D(tB, q * .16), texture2D(tB, q.yx * .037), .3 + .5 * gFar);
vec4 mac = texture2D(tB, q * .0061 + .17); float rock = smoothstep(.86, .66, vWN.y);
gSalt = smoothstep(.25, .55, vMix.x + (gA.a - .5) * .4 + (mac.b - .5) * .4) * (1. - rock) * (1. - vMix.z); float micro = (gA.a - .42) * .075 * gSalt * (1. - gFar) + (mac.b - .5) * .06; gDepth = MIRROR_ - vW.y - micro; gWater = smoothstep(-.012, .012, gDepth) * (1. - rock); float damp_ = smoothstep(-.11, 0., gDepth) * (1. - rock) * (1. - smoothstep(.5, 1., vMix.z)); float pool = 0.; gWet = max(damp_, gWater);
vec3 saltC = mix(vec3(.40, .38, .36), vec3(.80, .78, .75), gA.b); vec3 siltC = mix(vec3(.27, .24, .20), vec3(.58, .52, .43), gB.b);
// land: rose-ochre soil under pale teal lichen
float li = smoothstep(.44, .62, texture2D(tB, q * .021).b * .5 + texture2D(tB, q.yx * .0083 + .4).b * .55); vec3 landC = mix(mix(vec3(.27, .15, .105), vec3(.60, .37, .26), gB.b), mix(vec3(.15, .25, .20), vec3(.42, .56, .44), gB.b), li);
vec3 rockC = mix(vec3(.22, .15, .13), vec3(.52, .38, .31), texture2D(tB, vec2(vW.y * .09 + q.x * .004, (q.x + q.y) * .012)).b);
diffuseColor.rgb = mix(mix(mix(siltC, saltC, gSalt), landC, smoothstep(.35, .65, vMix.z + (gB.b - .5) * .5)), rockC, rock) * (.72 + .5 * mac.b);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .21, .20), pool * .8); diffuseColor.rgb *= 1. - .45 * gWet; diffuseColor.rgb *= mix(vec3(1.), exp(-vec3(5.5, 2.2, 1.8) * max(gDepth, 0.) * 2.), gWater);
gSl = (mix(gB.rg, gA.rg, gSalt) - .5) * (1. - pool * .8);`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(gSl.x, 0., gSl.y, 0.)).xyz * 1.25 * (1. - .6 * gFar) * (1. - .75 * gWater));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.93, .7, gSalt * .5), .24, gWet * (1. - gWater)); roughnessFactor = mix(roughnessFactor, .8, gWater);')
      .replace('#include <tonemapping_fragment>', `#include <tonemapping_fragment>
if (uMir > .5 && gWater > .001) { // the finger of water: where the eye's ray meets it, look up what the mirrored camera saw
vec3 dv = vW - cameraPosition; vec3 P = cameraPosition + dv * min(1., (MIRROR_ - cameraPosition.y) / min(dv.y, -.0001)); float ds = length(P - cameraPosition), far = smoothstep(4., 120., ds); vec3 Vw = normalize(cameraPosition - P);
vec2 sl = (texture2D(tB, P.xz * .031 + uTime * vec2(.004, .0023)).rg - .5) * .010 + (texture2D(tB, P.zx * .11 - uTime * vec2(.006, .004)).rg - .5) * .006 * (1. - far); sl *= .35 + 1.3 * smoothstep(.45, .75, texture2D(tB, P.xz * .0043).b);
for (int i = 0; i < 6; i++) { vec2 e = P.xz - uR[i].xy; float r = length(e) + .02; sl += e / r * uR[i].w * .05 * sin(r * 15. - uR[i].z * 7.) * exp(-r * 1.15) * smoothstep(.1, .35, r); }
vec4 m = uMV * vec4(P, 1.); vec2 uv = m.xy / m.w; vec3 f = normalize(vec3(-Vw.x, 0., -Vw.z)); vec2 o = vec2(dot(sl, vec2(-f.z, f.x)), dot(sl, f.xz) * 2.2); vec3 rc = vec3(0.); float ws = 0., sp = .0012 + .0075 * far;
for (int i = -3; i <= 3; i++) { float k = float(i) / 3., g = exp(-k * k * 2.2); rc += min(textureLod(tM, clamp(uv + o + vec2(0., k * sp), .001, .999), abs(k) * 1.2 + far * .6).rgb, vec3(24.)) * g; ws += g; }
float F = .045 + .955 * pow(1. - clamp(Vw.y + dot(sl, Vw.xz) * 2., 0., 1.), 3.4); gl_FragColor.rgb = mix(gl_FragColor.rgb, rc / ws * vec3(.95, .97, .985), F * gWater * .97); }`);
    s.fragmentShader = s.fragmentShader.replaceAll('MIRROR_', MIRROR.toFixed(4));
  };
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { mesh: m, U };
}

/** old name, still used by map.js, nav.js and sky users */
export const heightAt = groundAt;
