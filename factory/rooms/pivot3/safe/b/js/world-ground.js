// world-ground.js (hollis): the seabed. Height function, grid lookup, ground textures and mesh.
import * as THREE from 'three';
import { G, clamp } from './state.js';
import { uniforms as SEA } from './seashape.js';

export const SUN = new THREE.Vector3(-.74, .5, .3).normalize();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const WATER = -1.15;
/** fixed places of the colony, flattened in the terrain. y comes from heightAt. */
export const PLACE = { wheel: { x: -105, z: 20, r: 24 }, hotel: { x: 55, z: -120, r: 46 }, forecourt: { x: 55, z: -72, r: 20 }, pad: { x: 120, z: 95, r: 17 }, camp1: { x: -60, z: -70, r: 20 }, camp2: { x: 10, z: -20, r: 16 } };
export const angTo = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const shoreZ = x => 40 + 11 * Math.sin(x * .023 + .6) + 5 * Math.sin(x * .061);
/** 0 on the salt, 1 on land */
export const landAt = (x, z) => 1 - smooth(-13, 11, z - shoreZ(x));
const PLOT_FLATS = [[-84, 106], [40, 108], [-150, 84], [170, 70], [2, -91], [-158, -60], [132, -62]].map(([x, z]) => ({ x, z, r: 11 })); // bot plots, from Whitcomb's map
const flats = [...Object.values(PLACE), ...PLOT_FLATS].map(p => [p, p.r + (p.r > 12 ? 2 : 0), p.r > 12 ? 14 : 8]);
function raw(x, z) {
  const L = landAt(x, z); let h = (fbm(x * .03 + 3, z * .03) - .5) * 1.1 + Math.pow(noise(x * .013 + 5, z * .022), 3) * 1.2;
  h += L * (4.6 + (fbm(x * .017 + 20, z * .017) - .5) * 7 * smooth(30, -40, z) + (fbm(x * .06, z * .06) - .5) * 1.2);
  h += Math.pow(1 - Math.min(1, Math.abs(z - shoreZ(x) + 3) / 9), 2) * 1.3 * noise(x * .08, 4); // storm bank along the shore
  h -= smooth(158, 186, z + 10 * Math.sin(x * .03)) * 3; h -= (1 - smooth(4, 15, Math.hypot((x + 40) * .7, z - 122))) * 2; h -= (1 - smooth(4, 13, Math.hypot(x - 78, (z - 128) * .7))) * 2; // brine
  return h;
}
const level = flats.map(([p]) => raw(p.x, p.z));
export function height(x, z) {
  let h = raw(x, z); flats.forEach(([p, r, e], i) => { const w = 1 - smooth(r, r + e, Math.hypot(x - p.x, z - p.z)); h += (level[i] - h) * w; });
  const k = clamp((Math.max(Math.abs(x) * (1 - .25 * smooth(20, 140, z)), -z) + (noise(x * .02, z * .02) - .5) * 40 - 188) / 200);
  if (k > 0) { const s = k * 6, f = Math.floor(s), t = s - f; h += (f + smooth(0, .4, t)) * 11 * (1 - smooth(60, 170, z)); }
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
  const TS = G.touch || matchMedia('(pointer: coarse)').matches ? 256 : 512; // a phone gets quarter-size tiles: boots in a quarter of the time
  const line = []; let s = 14, x = -A0; const out = []; while (x < 1150) { x += s; s *= 1.55; out.push(x); } for (let i = out.length - 1; i >= 0; i--) line.push(-out[i]); for (let i = 0; i < M; i++) line.push(A0 + i * ST); line.push(...out);
  const n = line.length, o = out.length, pos = new Float32Array(n * n * 3), mix = new Float32Array(n * n * 3), ix = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = line[i], Z = line[j], k = j * n + i, a = i - o, b = j - o; pos[k * 3] = X; pos[k * 3 + 1] = a >= 0 && b >= 0 && a < M && b < M ? H[b * M + a] : height(X, Z); pos[k * 3 + 2] = Z; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  for (let k = 0; k < n * n; k++) { const X = pos[k * 3], y = pos[k * 3 + 1], Z = pos[k * 3 + 2], L = landAt(X, Z); mix[k * 3] = (1 - Math.max(L, smooth(2.5, 8, y))) * clamp(.35 + smooth(.3, .5, fbm(X * .03 + 40, Z * .03))); mix[k * 3 + 1] = (1 - smooth(WATER - .2, WATER + .8, y)) * (1 - L); mix[k * 3 + 2] = Math.max(L, smooth(2.5, 8, y)); }
  g.setAttribute('mixv', new THREE.BufferAttribute(mix, 3));
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' }), U = { tA: { value: tile(TS, cracks) }, tB: { value: tile(TS, silt) }, uSun: { value: SUN }, uSheen: { value: new THREE.Color('#cfd8cc') } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { film: SEA.film }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixv; varying vec3 vMix, vW, vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = mixv; vW = position; vWN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMix, vW, vWN; uniform sampler2D tA, tB; uniform vec3 uSun, uSheen; uniform float film[2]; vec4 gA, gB; float gSalt, gWet, gFar; vec2 gSl;')
      .replace('#include <color_fragment>', `
vec2 q = vW.xz; gFar = smoothstep(30., 150., length(vW - cameraPosition));
gA = mix(texture2D(tA, q * .085), texture2D(tA, q * .021 + .3), .3 + .5 * gFar); gB = mix(texture2D(tB, q * .16), texture2D(tB, q.yx * .037), .3 + .5 * gFar);
vec4 mac = texture2D(tB, q * .0061 + .17); float rock = smoothstep(.86, .66, vWN.y);
gSalt = smoothstep(.25, .55, vMix.x + (gA.a - .5) * .4 + (mac.b - .5) * .4) * (1. - rock) * (1. - vMix.z); float pool = smoothstep(.27, .15, gA.a) * gSalt; gWet = clamp(max(vMix.y + (mac.b - .55) * .5 * vMix.y, pool * .9), 0., 1.);
vec3 saltC = mix(vec3(.36, .335, .29), vec3(.80, .765, .68), gA.b); vec3 siltC = mix(vec3(.27, .24, .20), vec3(.58, .52, .43), gB.b);
// land: rose-ochre soil under pale teal lichen
float li = smoothstep(.44, .62, texture2D(tB, q * .021).b * .5 + texture2D(tB, q.yx * .0083 + .4).b * .55); vec3 landC = mix(mix(vec3(.27, .15, .105), vec3(.60, .37, .26), gB.b), mix(vec3(.15, .25, .20), vec3(.42, .56, .44), gB.b), li);
vec3 rockC = mix(vec3(.22, .15, .13), vec3(.52, .38, .31), texture2D(tB, vec2(vW.y * .09 + q.x * .004, (q.x + q.y) * .012)).b);
diffuseColor.rgb = mix(mix(mix(siltC, saltC, gSalt), landC, smoothstep(.35, .65, vMix.z + (gB.b - .5) * .5)), rockC, rock) * (.72 + .5 * mac.b);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .21, .20), pool * .8); diffuseColor.rgb *= 1. - .4 * vMix.y;
// storm light: colour goes out of the land. Below the tide mark it is dark, shining and holds pools in every hollow
float gl = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(gl * vec3(.95, 1., 1.02), diffuseColor.rgb, .45); float tm = smoothstep(film[0] + .5, film[0] - .3, vW.y + (mac.b - .5) * 1.4) * film[1], soak = max(tm, .72); float dip = smoothstep(.56, .40, texture2D(tB, q * .023 + .11).a * .6 + gB.a * .25 + gA.a * .2 + .02);
diffuseColor.rgb *= mix(1., .44, soak) * mix(1., .40, smoothstep(6.5, 15., vW.y)); float pudl = dip * smoothstep(.95, .995, vWN.y) * soak; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .062, .064), pudl * .85); gWet = max(gWet, max(pudl, tm * .42)); pool = max(pool, pudl);
gSl = (mix(gB.rg, gA.rg, gSalt) - .5) * (1. - pool * .8);`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(gSl.x, 0., gSl.y, 0.)).xyz * 2.1 * (1. - .6 * gFar));')
      .replace('#include <opaque_fragment>', `vec3 V = normalize(cameraPosition - vW), wn = normalize((vec4(normal, 0.) * viewMatrix).xyz); float fr = pow(1. - max(dot(V, wn), 0.), 4.), sh = max(gWet, gSalt * .16);
float sp = pow(max(dot(reflect(-V, wn), uSun), 0.), mix(9., 60., gWet)); outgoingLight += (uSheen * fr * .55 + uSheen * sp * 1.1) * sh;
#include <opaque_fragment>`);
  };
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { mesh: m, U };
}

/** old name, still used by map.js, nav.js and sky users */
export const heightAt = groundAt;
