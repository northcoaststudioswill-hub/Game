// The Ford: a valley floor cut by the river, a gravel bar where it can be crossed, banks that rise
// into wooded slopes. One height function serves the mesh, the feet, the cloth and the grass.
import * as THREE from 'three';
import { TREAD } from './trample.js';
import { NOISE, GLOBAL, CLOUD_SH } from '../render/materials.js';
import { ISLAND } from './isle.js';

// deterministic value noise on the CPU, matching the shape of the GPU one closely enough
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
// the grid's numbers, kept once worked out: the ground, the trees and the grass ask for the same few thousand of them a million times
const KEPT = new Float64Array(1 << 18).fill(-1);
const node = (i, j) => { if (i < -256 || i > 255 || j < -256 || j > 255) return hash(i, j); const k = (i + 256) << 9 | (j + 256), v = KEPT[k]; return v >= 0 ? v : (KEPT[k] = hash(i, j)); };
export function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = node(i, j), b = node(i + 1, j), c = node(i, j + 1), d = node(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, o = 4) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.3; a *= 0.5; } return s; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// River: flows west to east (+x) across the field of play, north of centre.
// Upstream the river opens into a pool round Teal's island: the south shore stays where it was, the north one goes back.
const pool = (x) => 10 * (1 - smooth(12, 17, Math.abs(x + 26))), pool0 = (x) => 7 * (1 - smooth(9, 17, Math.abs(x + 26)));
export const RIVER = {
  center: (x) => -2.2 + Math.sin(x * 0.045) * 2.6 + Math.sin(x * 0.11 + 1.3) * 0.8 - pool(x),
  half: (x) => 4.2 + Math.sin(x * 0.07) * 0.8 + pool(x),
  level: -0.32,
  // the pool as it was when the woods were sown: they are still sown by it, so that no tree in the valley has moved, and what now stands in the water is left out
  sown: { center: (x) => RIVER.center(x) + pool(x) - pool0(x), half: (x) => RIVER.half(x) - pool(x) + pool0(x) },
  fordX: [-6.5, 6.5],     // the gravel bar
};
// Teal's island, in the middle of the pool: its centre, and the ford that reaches it [from x, z, to x, z]
export const ISLE = { x: -26, z: RIVER.center(-26) };
ISLE.ford = [-22.4, ISLE.z + 14.0, -23.2, ISLE.z + 6.6];
// how far out from the middle of it: flat to 4, the water's edge about 5.2, gone by 6. Its shore is not drawn with a compass
export const isleAt = (x, z) => { const dx = (x - ISLE.x) * 0.36, dz = (z - ISLE.z) * 0.62; return Math.hypot(dx, dz) + (vnoise(x * 0.4 + 9, z * 0.4) - 0.5) * 0.55; };
// Other clearings along the south bank, where a day's fighting can happen: [x, z, radius].
// East, the wood line; west, the bank opposite Teal's island and the vent stack.
export const GLADES = [[24, 10.5, 8], [-21, 5.5, 7.5], [27, -11.5, 7.5]];   // and on the far side, downstream: the bend
export function inGlade(x, z, pad = 0) { for (const [gx, gz, r] of GLADES) if (Math.hypot(x - gx, z - gz) < r + pad) return true; return false; }
export function riverDist(x, z) { return Math.abs(z - RIVER.center(x)); }
export function inFord(x) { return x > RIVER.fordX[0] && x < RIVER.fordX[1]; }

// The ground height, metres.
export function height(x, z) {
  const d = riverDist(x, z), hw = RIVER.half(x);
  // valley: banks rise away from the water, wooded slopes rise beyond the clearing
  let h = smooth(hw - 0.5, hw + 4, d) * 0.55;
  if (d > 14) h += smooth(14, 40, d) * (3 + fbm(x * 0.03, z * 0.03) * 9);
  if (d > hw) h += (fbm(x * 0.12, z * 0.12) - 0.5) * 0.35 * smooth(hw, hw + 3, d);
  // riverbed: deep channels; a broad, shallow gravel bar at the ford
  if (d < hw + 0.5) {
    const bed = 1 - smooth(hw - 2.5, hw + 0.5, d);
    const fordT = smooth(RIVER.fordX[0] - 4, RIVER.fordX[0], x) * (1 - smooth(RIVER.fordX[1], RIVER.fordX[1] + 4, x));
    const deep = -1.4 - fbm(x * 0.2, z * 0.2) * 0.4, shallow = RIVER.level - 0.16 + (fbm(x * 0.5, z * 0.5) - 0.5) * 0.12;
    h = h * (1 - bed) + (deep * (1 - fordT) + shallow * fordT) * bed;
  }
  // the camp terrace to the south is levelled by use
  const cd = Math.hypot(x - 3, z - 9.5);
  if (cd < 6) h = h * smooth(2.5, 6, cd) + 0.42 * (1 - smooth(2.5, 6, cd));
  // Teal's island upstream
  const id = Math.hypot((x - ISLE.x) * 0.36, (z - ISLE.z) * 0.62) < 6.3 ? isleAt(x, z) : 9;   // (its shore wanders by a quarter: past that it is not asked)
  if (id < 6) h = Math.max(h, 0.45 - smooth(4.1, 6, id) * 1.2 + (fbm(x * 0.5, z * 0.5) - 0.47) * 0.16 * (1 - smooth(4, 5, id)));
  // and the ford to it from the south bank: cold to the knee
  { const [ax, az, bx, bz] = ISLE.ford, dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), fd = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (fd < 1.9) h = Math.max(h, (RIVER.level - 0.2) * (1 - smooth(1.0, 1.9, fd)) + Math.min(h, RIVER.level - 0.2) * smooth(1.0, 1.9, fd)); }
  return h;
}
export function waterDepth(x, z) { return Math.max(0, RIVER.level - height(x, z)); }
export function normalAt(x, z, e = 0.15) {
  return new THREE.Vector3(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
}
// Paths worn into the grass: camp to the ford, and the ford to the far tree line.
export function pathMask(x, z) {
  const segs = [[3, 8, 0.5, 2.6], [0.5, 2.6, -1, -7.5], [-1, -7.5, -4, -15], [5, 10.4, 14, 9.6], [14, 9.6, 21, 10], [0.5, 8.6, -9, 8.6], [-9, 8.6, -20, 6]];
  let m = 0;
  for (const [x0, z0, x1, z1] of segs) {
    const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - x0 - dx * t, z - z0 - dz * t) + (vnoise(x * 0.8, z * 0.8) - 0.5) * 0.5;
    m = Math.max(m, 1 - smooth(0.4, 1.3, d));
  }
  return m;
}

// and on the island (see isle.js): from the ford to the stack, round it, to the pump, and out to each tent and the standard
export function isleWorn(x, z) {
  let m = 0; const px = x - ISLE.x, pz = z - ISLE.z, wob = (vnoise(x * 0.9, z * 0.9) - 0.5) * 0.6;
  for (const [x0, z0, x1, z1, w] of ISLAND.paths) { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / (dx * dx + dz * dz || 1))); m = Math.max(m, 1 - smooth((w || 0.55) * 0.6, (w || 0.55) + 0.75, Math.hypot(px - x0 - dx * t, pz - z0 - dz * t) + wob)); }
  return m;
}
export const GROUND = { uHigh: { value: 0 } };
export function buildTerrain(opts = {}) {
  const size = opts.size ?? 150, res = opts.res ?? 0.5;
  const n = Math.round(size / res) + 1;
  const g = new THREE.PlaneGeometry(size, size, n - 1, n - 1);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position.array, cnt = p.length / 3;
  const mix = new Float32Array(cnt * 4);   // grass, dirt/path, gravel, rock
  for (let i = 0; i < cnt; i++) {
    const x = p[i * 3], z = p[i * 3 + 2];
    const d = riverDist(x, z), hw = RIVER.half(x);
    const h = opts.far ? (d < hw + 2.5 ? RIVER.level - 1.2 : height(x, z) - opts.far) : height(x, z); p[i * 3 + 1] = h;   /* far: the country beyond the valley, laid just under it, on a coarse net; the river has room to run */
    const nrm = normalAt(x, z, 0.3), slope = 1 - nrm.y;
    let gravel = 1 - smooth(hw - 0.2, hw + 1.4, d + (vnoise(x * 0.6, z * 0.6) - 0.5) * 1.2);
    let rock = smooth(0.1, 0.3, slope);
    let dirt = Math.max(pathMask(x, z), (1 - smooth(1.5, 5, Math.hypot(x - 3, z - 9.5))) * 0.8);
    dirt = Math.max(dirt, smooth(0.55, 0.75, fbm(x * 0.15, z * 0.15)) * 0.6);
    const isl = isleAt(x, z);   // the island: turf where nobody walks, earth where they do, stones at the edge
    if (isl < 5.4) { const p = isleWorn(x, z); gravel = smooth(4.2, 5.0, isl); rock = 0; dirt = Math.max(p, smooth(0.52, 0.7, fbm(x * 0.4 + 5, z * 0.4)) * 0.7) * (1 - gravel); }
    const grass = Math.max(0, 1 - gravel - rock - dirt);
    const t = grass + dirt + gravel + rock;
    mix.set([grass / t, dirt / t, gravel / t, rock / t], i * 4);
  }
  g.setAttribute('mix', new THREE.BufferAttribute(mix, 4));
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GLOBAL, GROUND, TREAD, { uWater: { value: RIVER.level } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 mix; varying vec4 vMix; varying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = mix; vW = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vMix; varying vec3 vW; uniform float uTime, uWater, uHigh; uniform sampler2D uTread; uniform vec3 uTreadAt;\n' + NOISE + CLOUD_SH + `
      vec2 pebble(vec2 x) { // distance to the nearest stone centre, and that stone's tone
        vec2 i = floor(x), f = fract(x); float d = 9.0, id = 0.0;
        for (int yy = -1; yy <= 1; yy++) for (int xx = -1; xx <= 1; xx++) {
          vec2 g = vec2(float(xx), float(yy));
          vec2 o = fract(sin(vec2(dot(i + g, vec2(127.1, 311.7)), dot(i + g, vec2(269.5, 183.3)))) * 43758.5453);
          vec2 r = g + 0.15 + o * 0.7 - f; float dd = dot(r, r);
          if (dd < d) { d = dd; id = o.x * 0.6 + o.y * 0.4; }
        }
        return vec2(sqrt(d), id);
      }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 p = vW;
        float n1 = gf(p * 0.35), n2 = gf(p * 2.2), n3 = gn(p * 9.0);
        // painted ground: a controlled, natural palette
        vec3 grass = mix(vec3(0.24, 0.3, 0.13), vec3(0.37, 0.4, 0.17), n1) * (0.85 + n2 * 0.25);
        grass = mix(grass, vec3(0.42, 0.38, 0.2), smoothstep(0.6, 0.8, gf(p * 0.12)) * 0.5);   // dry patches
        grass *= 0.76 + 0.34 * gn(p * 21.0) + 0.06 * n3;   // thatch and shadow at the roots, not a painted lawn
        grass = mix(grass, vec3(0.15, 0.205, 0.075) * (0.75 + n2 * 0.6 + (n3 - 0.5) * 0.3), uHigh * 0.85);   // looked down on, where no blade is drawn, the ground is the colour of its grass
        vec3 dirt = mix(vec3(0.33, 0.26, 0.18), vec3(0.42, 0.34, 0.24), n2) * (0.9 + n3 * 0.15);
        vec2 c = vec2(gn(p * 6.0), gn(p * 6.0 + 4.0));
        vec2 pb = pebble(p.xz * 5.0 + vec2(gf(p * 1.3), gf(p * 1.3 + 7.0)) * 0.8), ps = pebble(p.xz * 17.0 + 3.1);
        vec3 stoneA = mix(vec3(0.42, 0.39, 0.34), vec3(0.64, 0.6, 0.53), pb.y), stoneB = mix(vec3(0.36, 0.34, 0.3), vec3(0.56, 0.53, 0.47), ps.y);
        vec3 gravel = mix(stoneB * (1.0 - smoothstep(0.4, 0.58, ps.x) * 0.25), stoneA * (1.04 - pb.x * 0.2), (1.0 - smoothstep(0.36, 0.56, pb.x)) * step(0.35, fract(pb.y * 7.3)));
        gravel *= 0.82 + c.x * 0.3;
        vec3 rock = mix(vec3(0.38, 0.37, 0.35), vec3(0.5, 0.48, 0.44), n2) * (0.8 + n3 * 0.25);
        vec4 w = vMix;
        // break the blend edges up so they read as material, not paint
        w.x *= 0.6 + n2 * 0.8; w.y *= 0.6 + (1.0 - n2) * 0.8;
        { vec2 tu = (p.xz - uTreadAt.xy) * uTreadAt.z + 0.5; float tr = texture2D(uTread, tu).a * step(abs(tu.x - 0.5), 0.5) * step(abs(tu.y - 0.5), 0.5); tr = smoothstep(0.08, 0.85, tr * (0.55 + n2 * 0.9)); w.y += w.x * tr * 0.8; w.x *= 1.0 - tr * 0.8; dirt *= 1.0 - tr * 0.18; gravel *= 1.0 - tr * 0.12; }   // turned up by boots
        w /= max(1e-3, w.x + w.y + w.z + w.w);
        vec3 col = grass * w.x + dirt * w.y + gravel * w.z + rock * w.w;
        // wet margin and the river bed
        float wet = 1.0 - smoothstep(uWater - 0.05, uWater + 0.25, p.y);
        col *= mix(1.0, 0.55, wet);
        col = mix(col, col * vec3(0.7, 0.85, 0.8), 1.0 - smoothstep(uWater - 0.6, uWater - 0.05, p.y));
        col *= cloudShade(p);   // a cloud's shadow going over
        diffuseColor.rgb = col;
        gTerrWet = wet;
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.35, gTerrWet);')
      .replace('void main() {', 'float gTerrWet = 0.0;\nvoid main() {');
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}
