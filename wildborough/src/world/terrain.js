// Terrain: designed heightfield (pads, coast, mountains, roads) + soft painted vertex colours + stylised water.
import * as THREE from 'three';
import { M, col, seasonUniforms, SEASON_GLSL } from '../render/materials.js';
import { bakeRoads, roadEdge, lampHeights, LAMP, LAMP_GLSL, WET } from '../render/groundmaps.js';
import { fbm, noise2, smoothstep, clamp, lerp, segDist } from '../core/util.js';
import { WORLD, ROADS, ROAD_WIDTH, LANE_WIDTH, PADS, LEVEL, BUILDINGS, COMMONS } from './layout.js';

const S = WORLD.size, HALF = S / 2, RES = 2; // metres per grid cell
const N = S / RES + 1;

function rawHeight(x, z) {
  let h = 5 + fbm(x * 0.012, z * 0.012, 4, 3) * 9 + fbm(x * 0.05, z * 0.05, 2, 9) * 1.2;
  // northern mountains
  const north = smoothstep(-60, -215, z);
  h += north * (34 + fbm(x * 0.02, z * 0.02, 4, 21) * 22);
  // east & west rims
  h += smoothstep(195, 255, Math.abs(x)) * 30;
  // coast: southern slope into the sea, wavy shoreline
  const shore = 118 + noise2(x * 0.02, 0, 5) * 14;
  const sea = smoothstep(shore - 25, shore + 22, z);
  h = lerp(h, -4.5, sea);
  // island
  const di = Math.hypot(x - 40, z - 218);
  h = Math.max(h, lerp(-5, 3.2, smoothstep(30, 10, di)) + noise2(x * 0.1, z * 0.1, 2) * 0.4 * smoothstep(30, 10, di));
  return h;
}
function padded(x, z) {
  let h = rawHeight(x, z);
  for (const [px, pz, r, ph, b] of PADS) {
    const d = Math.hypot(x - px, z - pz);
    h = lerp(h, ph, smoothstep(r + b, r, d));
  }
  return h;
}
// Lanes: every building's front door gets a cobbled lane out to the nearest road, so the network is one piece.
function nearestOnRoads(x, z) {
  let best = null;
  for (const pts of Object.values(ROADS)) for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], r = segDist(x, z, ax, az, bx, bz);
    if (!best || r.d < best.d) best = { d: r.d, x: lerp(ax, bx, r.t), z: lerp(az, bz, r.t) };
  }
  return best;
}
export const LANES = {};
for (const b of BUILDINGS) {
  const c = Math.cos(b.rot), s = Math.sin(b.rot), w = (lx, lz) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
  const dz = b.cfg.d / 2, step = w(0, dz + 1.2), out = w(0, dz + 6);
  const q = nearestOnRoads(out[0], out[1]); if (!q || q.d > 90) continue;
  const pts = [step, out];
  // if the road lies behind the house, walk round the side first
  const back = (q.x - b.x) * s + (q.z - b.z) * c < 0;
  if (back) { const side = (q.x - b.x) * c - (q.z - b.z) * s > 0 ? 1 : -1; pts.push(w(side * (b.cfg.w / 2 + 4), dz + 4), w(side * (b.cfg.w / 2 + 4), -dz)); const q2 = nearestOnRoads(...pts[pts.length - 1]); pts.push([q2.x, q2.z]); }
  else if (q.d > 0.5) pts.push([q.x, q.z]);
  LANES['lane_' + b.id] = pts;
}
for (const [k, pts] of Object.entries(COMMONS.paths)) LANES['lane_' + k] = pts;
// Road centre heights are smoothed along the path so slopes stay drivable.
const roadProfiles = {};
const ALL_ROADS = { ...ROADS, ...LANES };
for (const [name, pts] of Object.entries(ALL_ROADS)) {
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3);
    for (let k = 0; k < n; k++) { const t = k / n; dense.push([lerp(ax, bx, t), lerp(az, bz, t)]); }
  }
  dense.push(pts[pts.length - 1]);
  let hs = dense.map(([x, z]) => Math.max(0.6, padded(x, z)));
  // where a road runs onto a levelled floor (the ruins), it's already at the floor's height when it gets there, and climbs at one steady rate
  const pin = dense.map(([x, z]) => { const L = LEVEL.find((q) => q[2] > 20 && Math.hypot(x - q[0], z - q[1]) < q[2] + 1); return L ? L[3] + 0.05 : null; }), pins = pin.some((p) => p !== null);
  if (pins) { const GRADE = 0.42; hs = hs.map((h, i) => { let lo = -1e9; for (let k = 0; k < pin.length; k++) if (pin[k] !== null) lo = Math.max(lo, pin[k] - Math.hypot(dense[k][0] - dense[i][0], dense[k][1] - dense[i][1]) * GRADE); return pin[i] ?? Math.max(h, lo); }); }
  for (let it = 0; it < 30; it++) hs = hs.map((h, i) => (pin[i] !== null || i === 0 || i === hs.length - 1 ? h : (hs[i - 1] + h * 2 + hs[i + 1]) / 4));
  const prof = dense.map((p, i) => [p[0], p[1], hs[i]]);
  prof.width = name.startsWith('lane_') ? LANE_WIDTH : ROAD_WIDTH; prof.lane = name.startsWith('lane_');
  roadProfiles[name] = prof;
}
export const ROAD_POINTS = roadProfiles;

function roadInfluence(x, z) {
  let best = null;
  for (const pts of Object.values(roadProfiles)) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (Math.abs(x - a[0]) > 30 && Math.abs(x - b[0]) > 30) continue;
      if (Math.abs(z - a[1]) > 30 && Math.abs(z - b[1]) > 30) continue;
      const { d, t } = segDist(x, z, a[0], a[1], b[0], b[1]);
      const k = d * ROAD_WIDTH / pts.width; // distance in "road widths", so lanes are narrower
      if (!best || k < best.k) best = { d: k, k, h: lerp(a[2], b[2], t), lane: pts.lane };
    }
  }
  return best;
}

export function createTerrain() {
  const heights = new Float32Array(N * N);
  const roadMask = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -HALF + i * RES, z = -HALF + j * RES;
    let h = padded(x, z);
    const r = roadInfluence(x, z);
    if (r && r.d < ROAD_WIDTH * 2.2) {
      const k = smoothstep(ROAD_WIDTH * 2.2, ROAD_WIDTH * 0.6, r.d);
      h = lerp(h, r.h - 0.05, k);
      roadMask[j * N + i] = smoothstep(ROAD_WIDTH * 0.95, ROAD_WIDTH * 0.25, r.d); // (wide enough for the 2 m grid to draw a clean diagonal; the kerb is where it crosses a half)
    }
    for (const [lx, lz, lr, lh, lb] of LEVEL) h = lerp(h, lh, smoothstep(lr + lb, lr, Math.hypot(x - lx, z - lz)));
    heights[j * N + i] = h;
  }
  /** Bilinear sample of the baked heightfield (matches the rendered mesh closely). */
  function height(x, z) {
    const fx = clamp((x + HALF) / RES, 0, N - 1.001), fz = clamp((z + HALF) / RES, 0, N - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = heights[j * N + i], b = heights[j * N + i + 1], c = heights[(j + 1) * N + i], d = heights[(j + 1) * N + i + 1];
    // match PlaneGeometry triangulation (a,c,b) / (c,d,b)
    if (u + v < 1) return a + (b - a) * u + (c - a) * v;
    return d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  function normal(x, z, out = new THREE.Vector3()) {
    const e = 1;
    return out.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
  }
  const isRoad = (x, z) => { const fx = Math.round((x + HALF) / RES), fz = Math.round((z + HALF) / RES); return roadMask[clamp(fz, 0, N - 1) * N + clamp(fx, 0, N - 1)] > 0.5; };

  const roadTex = bakeRoads(Object.values(roadProfiles).map((pts) => ({ pts, half: pts.width * 0.58 }))); lampHeights(height);

  // ---- mesh with painted vertex colours (grass / sand / rock / road / snowless peaks)
  const geo = new THREE.PlaneGeometry(S, S, N - 1, N - 1);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, colors = new Float32Array(pos.count * 3), masks = new Float32Array(pos.count * 4);
  const gcol = new Float32Array(N * N * 3), grassW = new Float32Array(N * N);
  const cGrass = col('#6E9A58'), cGrass2 = col('#8AAE5E'), cForest = col('#4E7A48'), cSand = col('#E8D6A8'), cWet = col('#C9B98F'), cRock = col('#B8ADA3'), cRock2 = col('#9C93A2'), cRoad = col('#505867'), cLine = col('#E9DFC8'), cMeadow = col('#9DB466'), tmp = new THREE.Color(), tmp2 = new THREE.Color();
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), z = pos.getZ(k);
    const i = Math.round((x + HALF) / RES), j = Math.round((z + HALF) / RES);
    const h = heights[j * N + i];
    pos.setY(k, h);
    const n = noise2(x * 0.08, z * 0.08, 4) * 0.5 + 0.5;
    tmp.copy(cGrass).lerp(cGrass2, n);
    if (x > 70 && z < 30) tmp.lerp(cForest, smoothstep(70, 110, x) * 0.7);
    if (x < -80) tmp.lerp(cMeadow, smoothstep(-80, -110, x) * 0.6);
    // slope → rock
    const nx = (heights[j * N + Math.min(i + 1, N - 1)] - heights[j * N + Math.max(i - 1, 0)]) / (2 * RES);
    const nz = (heights[Math.min(j + 1, N - 1) * N + i] - heights[Math.max(j - 1, 0) * N + i]) / (2 * RES);
    const slope = Math.hypot(nx, nz);
    const steep = smoothstep(0.42, 0.88, slope), peak = smoothstep(30, 55, h) * 0.6, turf = tmp2.copy(tmp);
    tmp.lerp(n > 0.5 ? cRock : cRock2, steep); tmp.lerp(cRock2, peak);
    // beach
    tmp.lerp(cSand, smoothstep(2.2, 0.8, h)); tmp.lerp(cWet, smoothstep(0.55, 0.05, h));
    // grass-only colour before the road is painted (ground cover takes its tint from this)
    const sandW = smoothstep(2.2, 0.8, h), rockW = Math.max(smoothstep(0.45, 0.85, slope), smoothstep(30, 55, h) * 0.6);
    const gw = clamp((1 - sandW) * (1 - rockW * 1.3), 0, 1);
    const gi = j * N + i; gcol[gi * 3] = tmp.r; gcol[gi * 3 + 1] = tmp.g; gcol[gi * 3 + 2] = tmp.b; grassW[gi] = gw;
    // (the shader lays the road: blending it here, 2 m at a time, left a blurred edge)
    turf.lerp(cSand, sandW).lerp(cWet, smoothstep(0.55, 0.05, h)); // turf and beach only: the shader cuts the rock in with a proper edge
    colors[k * 3] = turf.r; colors[k * 3 + 1] = turf.g; colors[k * 3 + 2] = turf.b;
    masks[k * 4] = 1 - sandW; masks[k * 4 + 1] = roadMask[j * N + i]; masks[k * 4 + 2] = sandW; masks[k * 4 + 3] = Math.max(steep, peak) * (1 - sandW);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('wbm', new THREE.BufferAttribute(masks, 4));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  // Painted detail up close: lush/dry patches, brush-stroke grain, clover and daisy speckles on grass,
  // enamel cobbles on roads, ripples on sand. All procedural, all in world space.
  mat.onBeforeCompile = (sh) => {
    seasonUniforms(sh.uniforms); sh.uniforms.roadC = { value: cRoad }; sh.uniforms.roadMap = { value: roadTex }; Object.assign(sh.uniforms, LAMP, WET);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 wbm; varying vec4 vWm; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWm = wbm; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vWm; varying vec3 vWp; uniform vec3 roadC; uniform float wetK, wetT, rainK; uniform sampler2D roadMap; ${LAMP_GLSL} ${SEASON_GLSL}
      float wbEdge(vec2 p){ return texture2D(roadMap, p / 520.0 + 0.5).r; }
      float wbH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float wbN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(wbH(i), wbH(i+vec2(1.0,0.0)), f.x), mix(wbH(i+vec2(0.0,1.0)), wbH(i+vec2(1.0,1.0)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float wbPud = 0.0;
      {
        vec2 P = vWp.xz; float re = wbEdge(P), g = vWm.x * smoothstep(-0.1, 0.2, re), rd = smoothstep(0.15, -0.15, re), sd = vWm.z;
        float camD = length(vWp - cameraPosition), near = 1.0 - smoothstep(22.0, 70.0, camD);
        vec3 c = diffuseColor.rgb;
        // where turf gives way to sand it does it in tongues and islands, a lip of shade under the turf, not a long blur
        if (sd > 0.01 && sd < 0.99) { float sn = sd + (wbN(P * 0.42) - 0.5) * 0.42 + (wbN(P * 1.9) - 0.5) * 0.24 + (wbN(P * 6.5) - 0.5) * 0.12 * near, aw = max(fwidth(sn), 0.02), s2 = smoothstep(0.5 - aw, 0.5 + aw, sn);
          vec3 sandC = vec3(0.80, 0.66, 0.40), turfC = c * mix(vec3(1.0), vec3(0.52, 0.86, 0.55), sd * 0.85); c = mix(turfC, sandC * (0.94 + 0.12 * wbN(P * 0.9)), s2); c *= 1.0 - 0.22 * smoothstep(0.40, 0.5, sn) * smoothstep(0.62, 0.5, sn); sd = s2; g = 1.0 - s2; g *= smoothstep(-0.1, 0.2, re); }
        // wet sand: darker where the last wave reached, drying out in a ragged line
        float wet = sd * smoothstep(0.62, 0.38, vWp.y + (wbN(P * 0.5) - 0.5) * 0.34 + (wbN(P * 2.6) - 0.5) * 0.10); c *= mix(vec3(1.0), vec3(0.74, 0.70, 0.66), wet);
        float big = wbN(P * 0.03 + 3.7), mid = wbN(P * 0.16), fine = wbN(vec2(P.x * 2.4, P.y * 0.8) + wbN(P * 0.45) * 2.5);
        vec3 dry = c * vec3(1.13, 1.07, 0.80), lush = c * vec3(0.84, 1.0, 0.86);
        c = mix(c, mix(lush, dry, smoothstep(0.32, 0.78, big)), 0.6 * g);
        c *= 1.0 + ((mid - 0.5) * 0.18 + (fine - 0.5) * 0.14 * near) * g;
        // clover + daisy speckles in drifts
        vec2 q = P * 1.5, cell = floor(q), lc = fract(q) - 0.5; float hh = wbH(cell);
        vec2 jit = vec2(wbH(cell + 3.1), wbH(cell + 7.7)) - 0.5;
        vec2 fd = lc - jit * 0.6; float fr = length(fd), fa = atan(fd.y, fd.x) + hh * 40.0, pet = 0.085 + 0.045 * abs(cos(fa * 2.5)), dotS = smoothstep(pet + 0.012, pet - 0.012, fr);
        float drift = smoothstep(0.45, 0.7, wbN(P * 0.07 + 11.0));
        // seasons: amber-gold grass in Ember, bleached in high summer, fresher with more flowers in Bloom
        { float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, vec3(lum * 1.75, lum * 1.2, lum * 0.5), g * seasonAutumn * 0.8); }
        c = mix(c, c * vec3(1.16, 1.07, 0.78), g * seasonDry * 0.5);
        c = mix(c, c * vec3(0.94, 1.08, 0.9), g * seasonBloom * 0.5);
        float show = step(0.90 - seasonBloom * 0.07, hh) * g * (1.0 - smoothstep(16.0, 42.0, camD)) * drift;
        vec3 fc = hh > 0.985 ? vec3(0.93, 0.58, 0.47) : hh > 0.96 ? vec3(0.97, 0.86, 0.55) : vec3(0.97, 0.95, 0.89);
        fc = mix(fc * (0.86 + 0.14 * smoothstep(0.02, 0.10, fr)), vec3(0.93, 0.66, 0.20), smoothstep(0.042, 0.030, fr)); c = mix(c, fc, dotS * show);
        // rock: hard ledges laid down in layers, each its own glaze, with turf hanging ragged over the edge
        if (vWm.w > 0.05) {
          float rk = vWm.w + (wbN(P * 0.55) - 0.5) * 0.34 + (wbN(P * 2.3) - 0.5) * 0.16 * near, ra = max(fwidth(rk), 0.02);
          float rockW = smoothstep(0.5 - ra, 0.5 + ra, rk);
          if (rk > 0.3) {
            float yy = vWp.y * 0.62 + wbN(P * 0.055 + 2.0) * 3.4 + wbN(P * 0.4) * 0.35; yy += 0.75 * sin(yy * 0.85) + 0.22 * sin(yy * 2.3 + 1.0); float yw = fwidth(yy), lay = floor(yy), lf = yy - lay, ls = 1.0 - smoothstep(0.3, 0.9, yw);
            float t1 = wbH(vec2(lay, 4.7));
            vec3 r1 = t1 < 0.34 ? vec3(0.46, 0.41, 0.36) : t1 < 0.62 ? vec3(0.37, 0.32, 0.38) : t1 < 0.86 ? vec3(0.55, 0.47, 0.39) : vec3(0.43, 0.29, 0.26);
            r1 = mix(vec3(0.44, 0.38, 0.36), r1, 0.35 + 0.65 * ls);
            // a lit lip along the top of each ledge, a shadow tucked under the next, and cracks that stop at the joints
            float lw = max(0.05, yw * 1.1); r1 *= 1.0 + ls * (smoothstep(1.0 - lw * 3.0, 1.0 - lw, lf) * 0.20 - smoothstep(lw * 2.6, 0.0, lf) * (0.16 + 0.34 * wbN(P * 0.21 + lay)));
            float ck = abs(fract((P.x + P.y * 0.6) * 0.42 + wbH(vec2(lay, 1.3)) * 7.0 + (wbN(P * 0.8) - 0.5) * 0.5) - 0.5), cw = fwidth((P.x + P.y * 0.6) * 0.42);
            r1 *= 1.0 - smoothstep(0.022 + cw, 0.0, ck) * 0.30 * near * ls;
            r1 *= 1.0 + (wbN(P * 3.1 + vWp.y) - 0.5) * 0.16 * near + (wbN(P * 0.12) - 0.5) * 0.22;
            r1 = mix(r1, r1 * vec3(1.12, 0.96, 0.80), seasonAutumn * 0.25);
            c = mix(c * (1.0 - 0.30 * smoothstep(0.34, 0.5, rk)), r1, rockW); g *= 1.0 - rockW;
          }
        }
        // turf: short strokes of blade, leaning this way and that, so grass reads as grass between the tufts
        if (g > 0.05 && near > 0.01) {
          float tw = 1.0 - smoothstep(9.0, 26.0, camD); vec3 base = c;
          for (int k = 0; k < 2; k++) { vec2 b = P * (k == 0 ? 7.0 : 11.0) + float(k) * 17.3; vec2 bi = floor(b); float bh = wbH(bi), an = (bh - 0.5) * 2.4 + 0.7; vec2 bf = fract(b) - 0.5 - (vec2(wbH(bi + 2.7), wbH(bi + 8.1)) - 0.5) * 0.4; bf = vec2(bf.x * cos(an) - bf.y * sin(an), bf.x * sin(an) + bf.y * cos(an));
            float st = smoothstep(0.15, 0.03, abs(bf.x) * (1.0 + bf.y)) * smoothstep(0.48, 0.2, abs(bf.y)); c = mix(c, base * (bh > 0.5 ? vec3(1.26, 1.22, 1.05) : vec3(0.74, 0.80, 0.78)), st * tw * g * 0.55); }
        }
        // roads: staggered enamel cobbles with soft mortar, held in by a glazed kerb
        if (re < 1.2) {
          vec2 r = P * 1.45; r.x += floor(r.y) * 0.5; vec2 id = floor(r), f = fract(r) - 0.5; float h1 = wbH(id), pr = max(fwidth(r.y), 1e-4);
          // rounded stones: each a little different in tone, lit on its upper edge, with sandy mortar between
          f += (vec2(wbH(id + 5.3), wbH(id + 9.1)) - 0.5) * 0.05; float e = 0.5 - length(max(abs(f) - vec2(0.26, 0.24), 0.0)) * 2.05, seen = 1.0 - smoothstep(0.12, 0.45, pr);
          float stone = smoothstep(0.02, 0.02 + max(0.07, pr * 1.2), e), wear = wbN(P * 0.21 + 9.0);
          vec3 rc = roadC * (0.80 + h1 * 0.44) * (h1 > 0.86 ? vec3(1.16, 1.04, 0.92) : h1 < 0.12 ? vec3(0.90, 1.0, 1.12) : vec3(1.0)) * (0.90 + wear * 0.26) * (1.0 + (wbN(P * 6.0) - 0.5) * 0.18 * near);
          rc *= 1.0 + smoothstep(0.30, 0.02, e) * dot(f, vec2(-0.55, -0.85)) * 0.62;
          rc = mix(mix(roadC * 0.62, vec3(0.30, 0.27, 0.21), 0.35), rc, stone); rc = mix(roadC * (0.90 + wear * 0.18), rc, seen);
          // the kerb: pale setts laid end to end along the edge, rounded on top, a gutter of shade inside and trodden turf outside
          vec2 gr = vec2(wbEdge(P + vec2(0.7, 0.0)) - wbEdge(P - vec2(0.7, 0.0)), wbEdge(P + vec2(0.0, 0.7)) - wbEdge(P - vec2(0.0, 0.7)));
          re /= clamp(length(gr) / 1.4, 0.3, 1.0); // (where two roads only just meet the edge is a long shallow slope: keep the kerb one stone wide)
          float aa = clamp(fwidth(re), 0.008, 0.6), kw = 0.34, kt = clamp((re + kw) / kw, 0.0, 1.0);
          float along = (abs(gr.x) > abs(gr.y) ? P.y : P.x) * 1.25, ki = floor(along), kf = abs(fract(along) - 0.5), kh = wbH(vec2(ki, 3.7)), kv = 1.0 - smoothstep(0.1, 0.5, fwidth(along));
          vec3 kc = mix(vec3(0.50, 0.43, 0.33), vec3(0.62, 0.55, 0.43), kh) * (0.80 + 0.42 * sin(kt * 3.1416)) * (1.0 + (wbN(P * 4.0) - 0.5) * 0.16 * near); kc *= 1.0 - smoothstep(0.455, 0.49, kf) * 0.55 * kv;
          rc *= 1.0 - 0.42 * smoothstep(-kw - 0.55, -kw, re);
          c *= 1.0 - 0.34 * smoothstep(0.55, 0.0, re) * (0.7 + 0.6 * wbN(P * 2.2)) * (1.0 - sd * 0.5);
          c = mix(c, kc, smoothstep(aa, -aa, re)); c = mix(c, rc, smoothstep(aa, -aa, re + kw));
        }
        // sand: wind ripples and grain
        c *= 1.0 + sd * (sin(P.x * 1.4 + P.y * 0.3 + wbN(P * 0.3) * 4.0) * 0.035 + (wbH(floor(P * 7.0)) - 0.5) * 0.06 * near);
        // Mist: patchy snow on flat ground, thinner on roads and sand
        if (seasonSnow > 0.001) {
          vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float flatW = smoothstep(0.55, 0.9, dot(normalize(vNormal), up));
          float patchy = smoothstep(0.08, 0.35, wbN(P * 0.09 + 5.0) * 0.7 + wbN(P * 0.6) * 0.3 + seasonSnow * 0.55 - 0.3);
          float sn = clamp(seasonSnow * flatW * patchy * (1.0 - rd * 0.75) * (1.0 - sd * 0.8), 0.0, 1.0);
          c = mix(c, vec3(0.86, 0.9, 0.95) * (0.96 + wbH(floor(P * 9.0)) * 0.06), sn * 0.9);
        }
        // after rain: everything a shade deeper, and puddles in the hollows of the road that hold the sky and ring with drops
        if (wetK > 0.01) {
          c *= mix(1.0, 0.80 - 0.08 * rd, wetK * (1.0 - seasonSnow));
          float pm = wbN(P * 0.23 + 21.0) * 0.72 + wbN(P * 0.9) * 0.28, level = smoothstep(0.985, 0.998, abs(normalize(cross(dFdx(vWp), dFdy(vWp))).y));
          wbPud = smoothstep(0.66 - wetK * 0.08, 0.685 - wetK * 0.08, pm) * level * smoothstep(0.25, 0.8, wetK) * max(rd, g * 0.12) * (1.0 - seasonSnow) * (1.0 - sd);
          vec2 rq = P * 2.2, ri = floor(rq), rf = fract(rq) - 0.5; float rh = wbH(ri), rt = fract(wetT * (0.8 + rh * 0.7) + rh * 9.0), rr = length(rf - (vec2(wbH(ri + 1.3), wbH(ri + 4.9)) - 0.5) * 0.5);
          float ring = smoothstep(0.035, 0.0, abs(rr - rt * 0.34)) * (1.0 - rt) * step(rh, rainK) * near;
          c = mix(c, c * 0.42 + vec3(0.05, 0.065, 0.08), wbPud); c += ring * (0.05 + 0.32 * wbPud) * max(rd, sd * 0.5);
        }
        diffuseColor.rgb = wbMoon(c);
      }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.55, wetK * 0.6), 0.06, wbPud);').replace('#include <opaque_fragment>', 'outgoingLight += wbLit(diffuseColor.rgb, vWp) * 2.0;\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'wbTerrain';
  const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.name = 'terrain';

  // ---- road edge lines (ivory enamel stripes) as thin ribbons
  const roads = new THREE.Group();
  const lineM = M('ceramic', 'ivory');
  for (const pts of Object.values(roadProfiles)) {
    if (pts.lane) continue; // lanes are plain cobbles, no painted edges
    for (const side of [-1, 1]) {
      const verts = [], idx = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
        const px = -dz / L, pz = dx / L;
        for (const w of [ROAD_WIDTH * 0.5 - 0.55, ROAD_WIDTH * 0.5 - 0.3]) {
          const x = pts[i][0] + px * w * side, z = pts[i][1] + pz * w * side;
          verts.push(x, height(x, z) + 0.06, z);
        }
        if (i > 0) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setIndex(side > 0 ? idx : idx.map((v, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]])); g.computeVertexNormals();
      const m = new THREE.Mesh(g, lineM); m.receiveShadow = true; roads.add(m);
    }
  }

  // ---- water: gentle animated waves, fresnel tint, shoreline foam from depth
  const half = new Uint16Array(heights.length); for (let i = 0; i < heights.length; i++) half[i] = THREE.DataUtils.toHalfFloat(clamp(heights[i], -60, 60));
  const heightTex = new THREE.DataTexture(half, N, N, THREE.RedFormat, THREE.HalfFloatType);
  heightTex.needsUpdate = true; heightTex.magFilter = THREE.LinearFilter; heightTex.minFilter = THREE.LinearFilter;
  const waterU = { time: { value: 0 }, hmap: { value: heightTex }, deep: { value: col('#2F7F8C') }, shallow: { value: col('#7CC7C2') }, foam: { value: col('#F4EBD6') }, night: { value: 0 }, size: { value: S }, sea: { value: 0 } };
  const wmat = new THREE.MeshStandardMaterial({ color: '#4E9AA0', roughness: 0.12, metalness: 0.0, transparent: true, opacity: 0.88, envMapIntensity: 1.2 });
  wmat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, waterU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time; varying vec3 vW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp = modelMatrix * vec4(position,1.0);
        transformed.y += sin(wp.x*0.15 + time*1.1)*0.12 + cos(wp.z*0.12 + time*0.9)*0.1; vW = wp.xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float time, size, night, sea; uniform sampler2D hmap; uniform vec3 deep, shallow, foam; varying vec3 vW;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 uv = (vW.xz + size*0.5) / size; float tq = 0.8 / size, gh = 0.25 * (texture2D(hmap, uv + vec2(tq, tq)).r + texture2D(hmap, uv + vec2(-tq, tq)).r + texture2D(hmap, uv + vec2(tq, -tq)).r + texture2D(hmap, uv - vec2(tq, tq)).r) - sea; float depth = clamp(-gh, 0.0, 6.0);
        vec3 wc = mix(shallow, deep, smoothstep(0.2, 4.5, depth));
        // the edge: a bright lip that runs up the sand and slides back, with a torn second line following it out
        float ts = 1.2 / size; vec2 gd = vec2(texture2D(hmap, uv + vec2(ts, 0.0)).r - texture2D(hmap, uv - vec2(ts, 0.0)).r, texture2D(hmap, uv + vec2(0.0, ts)).r - texture2D(hmap, uv - vec2(0.0, ts)).r) / 2.4;
        float off = -gh / max(length(gd), 0.05); // metres out from the water's edge, whatever the slope
        float wob = sin(vW.x*0.61 + vW.z*0.43)*0.16 + sin(vW.x*1.63 - vW.z*1.21 + time*0.35)*0.09, sw = sin(time*0.85 + vW.x*0.05)*0.5+0.5;
        float lace = sin(vW.x*3.7 + sin(vW.z*2.9)*1.8)*sin(vW.z*4.3 + sin(vW.x*3.1 + time*0.2)*1.6), dd = off + wob;
        float l1 = 0.22 + sw*0.38, l2 = 1.5 + sw*1.1;
        float f = smoothstep(l1 + 0.22, l1, dd) * 0.92 + smoothstep(0.20, 0.0, abs(dd - l2)) * (0.26 + 0.40*smoothstep(-0.3, 0.4, lace)) * (1.0 - sw*0.5) + smoothstep(3.0, 0.0, dd)*0.12;
        vec2 gq = vW.xz * vec2(0.55, 1.4) + vec2(time * 0.25, 0.0); vec2 gc = floor(gq); vec2 gl = fract(gq) - 0.5;
        float gk = fract(sin(dot(gc, vec2(12.9, 78.2))) * 437.5);
        float tw = smoothstep(0.75, 1.0, sin(time * (1.2 + gk * 1.5) + gk * 40.0));
        f += smoothstep(0.22, 0.05, length(gl * vec2(1.0, 2.6))) * tw * step(0.55, gk) * 0.55 * smoothstep(1.2, 3.5, depth);
        diffuseColor.rgb = mix(wc, foam, clamp(f,0.0,1.0)) * mix(1.0, 0.55, night); diffuseColor.a *= smoothstep(-0.05, 0.35, off) * step(0.0, -gh + 0.15) * mix(0.72, 1.0, smoothstep(0.1, 1.4, depth) + clamp(f, 0.0, 1.0));`);
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(S * 2.4, S * 2.4, 120, 120), wmat);
  water.rotation.x = -Math.PI / 2; water.position.y = WORLD.seaLevel; water.receiveShadow = true; water.name = 'water';
  // distant sea floor colour so the horizon reads as ocean
  /** Ground tint (before roads) and grass weight at a point, for ground cover. */
  const gidx = (x, z) => clamp(Math.round((z + HALF) / RES), 0, N - 1) * N + clamp(Math.round((x + HALF) / RES), 0, N - 1);
  const grassAt = (x, z) => grassW[gidx(x, z)] * smoothstep(0.05, 0.5, roadEdge(x, z)); // (right up to the kerb, and never through it)
  const tintAt = (x, z, out) => { const i = gidx(x, z) * 3; return out.setRGB(gcol[i], gcol[i + 1], gcol[i + 2]); };
  // the tide
  const setSea = (y) => { water.position.y = y; waterU.sea.value = y; };
  return { setSea, mesh, roads, water, waterU, height, normal, isRoad, heights, N, RES, HALF, grassAt, tintAt };
}
