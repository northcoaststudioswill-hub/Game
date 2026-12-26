// world-ground.js (hollis): the seabed. Height function, grid lookup, ground textures and mesh.
import * as THREE from 'three';
import { POI, clamp } from './state.js';

export const SUN = new THREE.Vector3(-.8, .36, -.36).normalize();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const WATER = -1.55;
const flats = [[POI.yard, 31], [POI.mast, 24], [POI.arena, 27], [POI.gate, 7], ...POI.lamps.map(l => [l, 5])];
const channel = z => -72 + 22 * Math.sin(z * .02 + 1);
const gateA = Math.atan2(POI.gate.x - POI.arena.x, POI.gate.z - POI.arena.z);
export const angTo = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
/** the building ground: dead flat, no solids */
export const inBase = (x, z, m = 0) => x > -50 - m && x < 45 + m && z > 116 - m && z < 168 + m;

function raw(x, z) {
  let h = (fbm(x * .021 + 3, z * .021) - .5) * 4.6 + (fbm(x * .07, z * .07 + 9) - .5) * 1.3;
  const dune = Math.sin((x * .62 + z * .3) * .11 + noise(x * .02, z * .02) * 5); h += Math.pow(.5 + .5 * dune, 3) * 1.5;
  const c = Math.abs(x - channel(z)), keep = smooth(-70, -40, z); h -= (1 - smooth(5, 21, c)) * 4.2 * keep; h += (1 - smooth(0, 9, Math.abs(c - 25))) * 1.1 * keep;
  h -= (1 - smooth(10, 34, Math.hypot(x - 128, (z + 22) * .8))) * 4.6;
  return h;
}
const level = flats.map(([p]) => clamp(raw(p.x, p.z), -.4, 1.4));
function height(x, z) {
  let h = raw(x, z);
  const da = Math.hypot(x - POI.arena.x, z - POI.arena.z), ga = angTo(Math.atan2(x - POI.arena.x, z - POI.arena.z), gateA), notch = smooth(.16, .3, ga);
  h += smooth(27, 37, da) * (1 - smooth(40, 58, da)) * (11 + 6 * noise(x * .12, z * .12)) * notch;
  flats.forEach(([p, r], i) => { const d = Math.hypot(x - p.x, z - p.z), w = 1 - smooth(r, r + 13, d); h += (level[i] - h) * w; });
  const bx = Math.max(-50 - x, x - 45, 116 - z, z - 168, 0); h += (.35 - h) * (1 - smooth(0, 14, bx));
  const R = Math.pow(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(z), 4), .25) + (noise(x * .016, z * .016) - .5) * 46, k = clamp((R - 196) / 230);
  if (k > 0) { const s = k * 7, f = Math.floor(s), t = s - f; h += (f + smooth(.0, .34, t) + (t - 1) * .1 * (f > 0 ? 1 : t)) * 13 * (.8 + .4 * noise(x * .01, z * .01)); }
  return h;
}
const E = 212, ST = 2.5, M = Math.round(E * 2 / ST) + 1, H = new Float32Array(M * M), A0 = -(M - 1) * ST / 2;
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = height(A0 + i * ST, A0 + j * ST);
export const heightAt = (x, z) => { const u = clamp((x - A0) / ST, 0, M - 1.001), v = clamp((z - A0) / ST, 0, M - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * M + i; return a + b < 1 ? H[q] + (H[q + 1] - H[q]) * a + (H[q + M] - H[q]) * b : H[q + M + 1] + (H[q + M] - H[q + M + 1]) * (1 - a) + (H[q + 1] - H[q + M + 1]) * (1 - b); };

// Tiles: r,g = slope, b = brightness, a = height
function tile(n, fn) {
  const h = new Float32Array(n * n), s = new Float32Array(n * n), d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = fn(x / n, y / n); h[y * n + x] = o[0]; s[y * n + x] = o[1]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; d[i * 4] = clamp(.5 - dx * 2.6) * 255; d[i * 4 + 1] = clamp(.5 - dy * 2.6) * 255; d[i * 4 + 2] = clamp(s[i]) * 255; d[i * 4 + 3] = clamp(h[i]) * 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const pn = (x, y, f) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const g = (a, b) => hash(((a % f) + f) % f + f * 3, ((b % f) + f) % f); const a = g(i, j), b = g(i + 1, j), c = g(i, j + 1), d = g(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const cracks = (x, y) => { // salt polygons with raised, crusted lips
  const f = 7; x += (pn(x, y, 16) - .5) * .03; y += (pn(y, x, 16) - .5) * .03; const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0;
  for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const I = ((i + p) % f + f) % f, K = ((j + q) % f + f) % f, d = Math.hypot(i + p + .15 + .7 * hash(I, K) - X, j + q + .15 + .7 * hash(K + 9, I) - Y); if (d < a) { b = a; a = d; id = hash(I + 3, K); } else if (d < b) b = d; }
  const e = b - a, lip = Math.exp(-Math.pow((e - .15) * 11, 2)), gr = 1 - smooth(.015, .075, e), g = pn(x, y, 32) * .5 + pn(x, y, 96) * .5, pool = id < .3 ? smooth(.24, .42, e + (g - .5) * .16) : 0;
  return [(.44 + lip * .34 - gr * .32 + g * .15 + id * .05) * (1 - pool) + pool * .1, (.62 + lip * .28 - gr * .34 + (g - .5) * .3 + (id - .5) * .14) * (1 - pool * .8) + pool * .06];
};
const silt = (x, y) => { // ripples, pebbles, shell grit
  const w = pn(x, y, 5) * 1.6 + pn(x, y, 11) * .5, r = Math.pow(.5 + .5 * Math.sin((y * 9 + w * .55) * Math.PI * 2), 1.6), g = pn(x, y, 64), p = pn(x + .3, y, 40), peb = p > .76 ? (p - .76) * 2.6 : 0; return [.3 + r * .22 + g * .12 + peb, .46 + r * .13 + (g - .5) * .28 + (peb > 0 ? (hash(Math.floor(x * 40), Math.floor(y * 40)) - .35) * .4 : 0)];
};

export function makeGround(scene) {
  const line = []; let s = 7, x = -A0; const out = []; while (x < 1150) { x += s; s *= 1.27; out.push(x); } for (let i = out.length - 1; i >= 0; i--) line.push(-out[i]); for (let i = 0; i < M; i++) line.push(A0 + i * ST); line.push(...out);
  const n = line.length, o = out.length, pos = new Float32Array(n * n * 3), mix = new Float32Array(n * n * 3), ix = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = line[i], Z = line[j], k = j * n + i, a = i - o, b = j - o; pos[k * 3] = X; pos[k * 3 + 1] = a >= 0 && b >= 0 && a < M && b < M ? H[b * M + a] : height(X, Z); pos[k * 3 + 2] = Z; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const yd = POI.yard, bed = (x, z) => 1 - smooth(22, 44, Math.hypot(x - yd.x, z - yd.z));
  for (let k = 0; k < n * n; k++) { const X = pos[k * 3], y = pos[k * 3 + 1], Z = pos[k * 3 + 2]; mix[k * 3] = clamp(smooth(-1.1, .9, y) * smooth(.3, .52, fbm(X * .03 + 40, Z * .03)) * 1.25 * (1 - bed(X, Z) * .8)); mix[k * 3 + 1] = 1 - smooth(WATER - .2, WATER + 1.5, y); mix[k * 3 + 2] = clamp(bed(X, Z) * .9 + smooth(.62, .74, noise(X * .045 + 5, Z * .045)) * .7); }
  g.setAttribute('mixv', new THREE.BufferAttribute(mix, 3));
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' }), U = { tA: { value: tile(512, cracks) }, tB: { value: tile(512, silt) }, uSun: { value: SUN }, uSheen: { value: new THREE.Color('#cfd8cc') } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixv; varying vec3 vMix, vW, vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = mixv; vW = position; vWN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMix, vW, vWN; uniform sampler2D tA, tB; uniform vec3 uSun, uSheen; vec4 gA, gB; float gSalt, gWet, gFar; vec2 gSl;')
      .replace('#include <color_fragment>', `
vec2 q = vW.xz; gFar = smoothstep(30., 150., length(vW - cameraPosition));
gA = mix(texture2D(tA, q * .085), texture2D(tA, q * .021 + .3), .3 + .5 * gFar); gB = mix(texture2D(tB, q * .16), texture2D(tB, q.yx * .037), .3 + .5 * gFar);
vec4 mac = texture2D(tB, q * .0061 + .17); float rock = smoothstep(.86, .66, vWN.y);
gSalt = smoothstep(.32, .62, vMix.x + (gA.a - .5) * .55 + (mac.b - .5) * .5) * (1. - rock) * (1. - smoothstep(5., 13., vW.y)); float pool = smoothstep(.27, .15, gA.a) * gSalt; gWet = clamp(max(vMix.y + (mac.b - .55) * .5 * vMix.y, pool * .9), 0., 1.);
vec3 saltC = mix(vec3(.36, .33, .28), vec3(.74, .71, .64), gA.b); vec3 siltC = mix(vec3(.10, .09, .075), vec3(.36, .31, .245), gB.b); siltC = mix(siltC, siltC * vec3(1.25, .72, .5), vMix.z * .8);
vec3 rockC = mix(vec3(.10, .11, .105), vec3(.36, .345, .30), texture2D(tB, vec2(vW.y * .09 + q.x * .004, (q.x + q.y) * .012)).b);
diffuseColor.rgb = mix(mix(siltC, saltC, gSalt), rockC, rock) * (.62 + .6 * mac.b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .115, .10), pool * .8); diffuseColor.rgb *= 1. - .5 * vMix.y;
diffuseColor.rgb = mix(diffuseColor.rgb, rockC * .8, smoothstep(6., 16., vW.y) * .8); gSl = (mix(gB.rg, gA.rg, gSalt) - .5) * (1. - pool * .8);`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(gSl.x, 0., gSl.y, 0.)).xyz * 2.1 * (1. - .6 * gFar));')
      .replace('#include <opaque_fragment>', `vec3 V = normalize(cameraPosition - vW), wn = normalize((vec4(normal, 0.) * viewMatrix).xyz); float fr = pow(1. - max(dot(V, wn), 0.), 4.), sh = max(gWet, gSalt * .16);
float sp = pow(max(dot(reflect(-V, wn), uSun), 0.), mix(9., 60., gWet)); outgoingLight += (uSheen * fr * .55 + uSheen * sp * 1.1) * sh;
#include <opaque_fragment>`);
  };
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { mesh: m, U };
}
