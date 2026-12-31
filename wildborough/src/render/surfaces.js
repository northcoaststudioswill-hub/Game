// Surface definition for the shared materials: wood grain, speckled stone, scored plaster, scalloped roof tiles, leafy
// foliage, plaza paving, felt, court paint, wicker. Everything is worked out in the fragment shader from the surface's own
// coordinates (metres along and across each piece, see surfaceUV), so there is nothing to download, and each pattern
// fades to its average colour before it gets small enough to shimmer.
import * as THREE from 'three';

export const SURF_GLSL = `
varying vec2 vSuv; varying vec3 vOp;
float sH(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float sN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(sH(i), sH(i+vec2(1.0,0.0)), f.x), mix(sH(i+vec2(0.0,1.0)), sH(i+vec2(1.0,1.0)), f.x), f.y); }
float sH3(vec3 q){ q = fract(q * 0.1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); }
float sN3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(sH3(i), sH3(i+vec3(1,0,0)), f.x), mix(sH3(i+vec3(0,1,0)), sH3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(sH3(i+vec3(0,0,1)), sH3(i+vec3(1,0,1)), f.x), mix(sH3(i+vec3(0,1,1)), sH3(i+vec3(1,1,1)), f.x), f.y), f.z); }
float sLine(float d, float w, float aa){ return 1.0 - smoothstep(w, w + aa, d); }
`;
// lumpy shapes have no along and across, so stone and foliage take their pattern straight from the piece's own space
const LUMP = 'vec3 q = vOp; float px = max(length(dFdx(q)), length(dFdy(q)));';
const BODY = {
  wood: `vec2 q = vSuv; float px = max(fwidth(q.y), 1e-4);
    float w1 = 1.0 - smoothstep(0.012, 0.04, px), w2 = 1.0 - smoothstep(0.004, 0.014, px);
    float g1 = sN(vec2(q.x * 1.4, q.y * 24.0) + sN(q * vec2(0.7, 2.2)) * 1.5), g2 = sN(vec2(q.x * 4.0, q.y * 85.0));
    c *= 1.0 + (sN(q * vec2(0.8, 2.6) + 7.0) - 0.5) * 0.13 + (g1 - 0.5) * 0.26 * w1 + (g2 - 0.5) * 0.14 * w2;`,
  // a laid floor: boards of a hand and a half, joints staggered, each its own piece of tree, the worn middle a little paler
  boards: `vec2 q = vSuv; float px = max(max(fwidth(q.x), fwidth(q.y)), 1e-4), BW = 0.30, w1 = 1.0 - smoothstep(0.02, 0.09, px), w2 = 1.0 - smoothstep(0.004, 0.016, px);
    float row = floor(q.y / BW), off = sH(vec2(row, 5.1)) * 2.6, L = 2.6, bi = floor((q.x + off) / L); vec2 id = vec2(bi, row); float h = sH(id + 2.3), fy = fract(q.y / BW) * BW, fx = fract((q.x + off) / L) * L;
    float e = min(min(fy, BW - fy), min(fx, L - fx)); vec2 gq = vec2(q.x * 1.1 + h * 31.0, q.y * 15.0 + h * 17.0); float g1 = sN(gq + sN(gq * vec2(1.3, 0.35)) * 1.6), g2 = sN(vec2(q.x * 3.0, q.y * 95.0 + h * 9.0));
    c *= mix(1.0, 0.90 + h * 0.21, 0.35 + 0.65 * w1); c = mix(c, c * vec3(1.06, 0.98, 0.88), step(0.72, sH(id + 7.7)) * 0.7);
    c *= 1.0 + (g1 - 0.5) * 0.17 * w1 + (g2 - 0.5) * 0.10 * w2 + (sN(q * 0.35) - 0.5) * 0.10;
    c *= 1.0 - 0.42 * sLine(e, 0.006, px * 0.9) * w1; c *= 1.0 + 0.07 * sLine(abs(e - 0.016), 0.006, px) * w2;
    float pg = min(length(vec2(fx - 0.09, abs(fy - BW * 0.5) - BW * 0.26)), length(vec2(L - fx - 0.09, abs(fy - BW * 0.5) - BW * 0.26))); c *= 1.0 - 0.34 * sLine(pg, 0.011, px) * w2;`,
  // an animal's coat: the glaze combed into fine strokes, deeper along the back, paler underneath
  coat: `${LUMP} float w1 = 1.0 - smoothstep(0.004, 0.016, px), w2 = 1.0 - smoothstep(0.02, 0.09, px);
    float a = sN3(q * vec3(6.0, 4.0, 5.0)), s1 = sN3(q * vec3(70.0, 17.0, 34.0) + a * 3.0), s2 = sN3(q * vec3(150.0, 38.0, 80.0) + a * 2.0);
    c *= 1.0 + (a - 0.5) * 0.17 * w2 + (s1 - 0.5) * 0.24 * w2 + (s2 - 0.5) * 0.16 * w1;
    vec3 sUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float ud = dot(normal, sUp); c = mix(c, c * vec3(0.86, 0.84, 0.88), smoothstep(0.25, 0.95, ud) * 0.6); c = mix(c, c * 1.09 + 0.012, smoothstep(-0.1, -0.8, ud));
    normal = normalize(normal + (vec3(s1, a, s2) - 0.5) * vec3(0.20, 0.12, 0.0) * w2);`,
  // clothes: a painted twill under the glaze, with soft folds
  weave: `${LUMP} float w1 = 1.0 - smoothstep(0.0012, 0.0042, px), w2 = 1.0 - smoothstep(0.02, 0.08, px);
    float d = q.y + (abs(q.x) + q.z) * 0.62, tw = sin(d * 620.0), fold = sN3(q * vec3(13.0, 5.0, 13.0));
    c *= 1.0 + tw * 0.055 * w1 + (fold - 0.5) * 0.19 * w2 + (sN3(q * 60.0) - 0.5) * 0.07 * w2; normal = normalize(normal + vec3(fold - 0.5, 0.0, 0.0) * 0.16 * w2);`,
  // coachwork: road dust along the sills, thinning upwards, and the faintest flake in the paint
  lacquer: `${LUMP} float w1 = 1.0 - smoothstep(0.004, 0.02, px); float n1 = sN3(q * vec3(3.0, 5.0, 2.2)), n2 = sN3(q * 21.0);
    float du = smoothstep(0.66, 0.22, q.y + (n1 - 0.5) * 0.34 + (n2 - 0.5) * 0.10); c = mix(c, vec3(0.46, 0.38, 0.27), du * 0.42); c *= 1.0 + (sN3(q * 240.0) - 0.5) * 0.10 * w1 * (1.0 - du) + (sN3(q * 1.6) - 0.5) * 0.06;`,
  // inside walls: a soft hand-trowelled glaze (the shade along the skirting is laid separately, see world/interiors.js)
  room: `vec2 q = vSuv; float px = max(max(fwidth(q.x), fwidth(q.y)), 1e-4), w1 = 1.0 - smoothstep(0.01, 0.05, px);
    c *= 1.0 + (sN(q * vec2(1.1, 0.7)) - 0.5) * 0.07 + (sN(q * vec2(9.0, 5.0) + sN(q * 2.0) * 2.0) - 0.5) * 0.045 * w1;`,
  stone: `${LUMP} float w1 = 1.0 - smoothstep(0.03, 0.10, px), w2 = 1.0 - smoothstep(0.008, 0.026, px);
    float s1 = sN3(q * vec3(1.5, 3.4, 1.5)), s2 = sN3(q * 10.0 + s1 * 1.5);
    c *= 1.0 + (s1 - 0.5) * 0.22 + (s2 - 0.5) * 0.20 * w1; c *= 1.0 - smoothstep(0.70, 0.80, sN3(q * 31.0)) * 0.17 * w2;
    normal = normalize(normal + (vec3(s2, s1, sH(floor(q.xy * 9.0))) - 0.5) * vec3(0.30, 0.22, 0.0) * w1);`,
  veg: `${LUMP} float w1 = 1.0 - smoothstep(0.03, 0.11, px);
    float a = sN3(q * 5.5), b = sN3(q * 17.0 + a * 1.4), leaf = smoothstep(0.30, 0.66, b * 0.75 + a * 0.25);
    c *= mix(0.98, mix(0.80, 1.15, leaf) * (0.90 + a * 0.20), w1);
    vec3 sUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); c *= mix(0.74, 1.05, smoothstep(-0.8, 0.6, dot(normal, sUp)));
    normal = normalize(normal + vec3(b - 0.5, a - 0.5, 0.5 - b) * 0.50 * w1);`,
  plaster: `vec2 q = vSuv; float px = max(max(fwidth(q.x), fwidth(q.y)), 1e-4); float w1 = 1.0 - smoothstep(0.008, 0.035, px);
    float row = floor(q.y / 0.55), u = q.x / 1.1 + 0.5 * mod(row, 2.0); vec2 f = vec2(fract(u) * 1.1, fract(q.y / 0.55) * 0.55);
    float e = min(min(f.x, 1.1 - f.x), min(f.y, 0.55 - f.y));
    c *= 1.0 + (sN(q * 0.9) - 0.5) * 0.08 + (sN(q * vec2(7.0, 10.0)) - 0.5) * 0.06 * w1 + (sH(vec2(floor(u), row)) - 0.5) * 0.055;
    c *= 1.0 - 0.17 * sLine(e, 0.007, px) * w1; c *= 1.0 + 0.05 * sLine(abs(f.y - 0.022), 0.008, px) * w1;`,
  roof: `if (vSuv.x > -50.0) { vec2 q = vSuv / vec2(0.46, 0.40); float px = max(fwidth(q.y), 1e-4), w1 = 1.0 - smoothstep(0.10, 0.36, px);
      float row = floor(q.y), u = q.x + 0.5 * mod(row, 2.0), fx = fract(u) - 0.5, fy = fract(q.y), edge = 0.66 + 0.30 * sqrt(max(0.0, 1.0 - 4.0 * fx * fx));
      float under = step(edge, fy); vec2 id = vec2(floor(u + 0.5 * under) + 31.0 * under, row + under);
      float tone = 1.0 + (sH(id) - 0.5) * 0.17; float sh = mix(1.0 + 0.10 * smoothstep(0.20, 0.03, edge - fy), mix(0.60, 0.95, smoothstep(0.0, 0.24, fy - edge)), under);
      c *= mix(0.96, tone * sh * (0.95 + 0.07 * fy), w1); }`,
  paving: `vec2 q = vSuv; float r = length(q), px = max(fwidth(q.x) + fwidth(q.y), 1e-4), w1 = 1.0 - smoothstep(0.05, 0.16, px);
    float ring = floor(r / 0.82), n = max(6.0, floor(6.2832 * (ring + 0.5) * 0.82 / 1.05)), a = (atan(q.y, q.x) / 6.2832 + 0.5) * n + 0.5 * mod(ring, 2.0);
    float id = mod(floor(a), n), h = sH(vec2(id + 3.0, ring + 11.0)); float e = min(min(fract(a), 1.0 - fract(a)) * 6.2832 * r / n, min(fract(r / 0.82), 1.0 - fract(r / 0.82)) * 0.82);
    vec3 warm = h > 0.90 ? vec3(0.93, 0.80, 0.70) : h > 0.80 ? vec3(0.86, 0.90, 0.80) : vec3(1.0);
    c *= mix(vec3(1.0), warm, 0.75) * (0.95 + h * 0.09 + (sN(q * 5.0) - 0.5) * 0.06 * w1); c *= mix(0.975, 1.0 - 0.26 * sLine(e, 0.018, px * 0.7), w1);`,
  felt: `vec2 q = vSuv; float px = max(fwidth(q.x), fwidth(q.y)); c *= 1.0 + (step(0.5, fract(q.x / 1.3)) - 0.5) * 0.085 + (sH(floor(q * 60.0)) - 0.5) * 0.16 * (1.0 - smoothstep(0.004, 0.014, px)) + (sN(q * 2.2) - 0.5) * 0.07;`,
  court: `vec2 q = vSuv; float px = max(fwidth(q.x), fwidth(q.y)); c *= 1.0 + (sH(floor(q * 34.0)) - 0.5) * 0.13 * (1.0 - smoothstep(0.007, 0.024, px)) + (sN(q * 0.55) - 0.5) * 0.09 + (sN(vec2(q.x * 1.1, q.y * 5.0)) - 0.5) * 0.05;`,
  wicker: `vec2 q = vSuv / 0.105; float px = max(fwidth(q.x), fwidth(q.y)), w1 = 1.0 - smoothstep(0.14, 0.45, px); vec2 i = floor(q), f = fract(q) - 0.5; float o = mod(i.x + i.y, 2.0);
    float bow = 1.0 - 1.7 * pow(abs(mix(f.x, f.y, o)), 2.0), gap = 1.0 - smoothstep(0.34, 0.5, abs(mix(f.y, f.x, o))) * 0.5; c *= mix(0.86, bow * gap * (0.94 + 0.14 * sH(i)) * mix(1.06, 0.94, o), w1);`,
};
// how each pattern wants its coordinates: 'long' = along the longest side, 'up' = across and up, 'flat' = plan x and z
const LAYOUT = { wood: 'long', boards: 'flat', room: 'up', plaster: 'up', wicker: 'up', felt: 'flat', court: 'flat', paving: 'flat', roof: 'own', stone: 'pos', veg: 'pos', coat: 'pos', weave: 'pos', lacquer: 'pos' };

/** Patch a material's shader source with its pattern. Runs inside onBeforeCompile. */
export function surfaceShader(sh, kind) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSuv; varying vec3 vOp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuv = uv; vOp = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SURF_GLSL)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 c = diffuseColor.rgb; ${BODY[kind]} diffuseColor.rgb = c; }`);
}

const v = new THREE.Vector3();
/** Give a geometry surface coordinates in metres for the material it is about to wear. Done once per shared geometry. */
export function surfaceUV(g, mat, scale) {
  const kind = mat && mat.userData && mat.userData.surf; if (!kind) return g;
  const how = LAYOUT[kind]; if (how === 'pos' || g.userData.suv) return g;
  const p = g.attributes.position, n = g.attributes.normal; if (!p || !n) return g;
  const uv = new Float32Array(p.count * 2);
  if (how === 'own') { g = g.clone(); uv.fill(-99); } // tiles only where a builder laid them out (a copy: other materials share this shape)
  else {
    if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(v);
    const k = scale || [1, 1, 1], S = [v.x * k[0], v.y * k[1], v.z * k[2]], long = S[0] >= S[1] && S[0] >= S[2] ? 0 : S[1] >= S[2] ? 1 : 2;
    const at = (i, a) => (a === 0 ? p.getX(i) : a === 1 ? p.getY(i) : p.getZ(i)) * k[a];
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      const face = ax > ay && ax > az ? 0 : ay >= az ? 1 : 2; let a, b;
      if (how === 'flat') { a = 0; b = 2; }
      else if (how === 'up') { a = face === 0 ? 2 : 0; b = face === 1 ? 2 : 1; }
      else { const rest = [0, 1, 2].filter((x) => x !== long); a = long; b = face === long ? rest[1] : rest.find((x) => x !== face); if (face === long) a = rest[0]; }
      uv[i * 2] = at(i, a); uv[i * 2 + 1] = at(i, b);
    }
    // round things (posts, trunks): wrap the grain round instead of smearing it down the sides
    if (how === 'long' && /Cylinder|Capsule|Lathe/.test(g.type)) { const o = [0, 1, 2].filter((x) => x !== 1), R = Math.max(S[0], S[2]) / 2; if (long === 1) for (let i = 0; i < p.count; i++) { uv[i * 2] = at(i, 1); uv[i * 2 + 1] = Math.abs(Math.atan2(at(i, o[1]), at(i, o[0]))) * R; } }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.suv = true; return g;
}
/** Lay a pattern out by hand: fn(x, y, z, nx, ny, nz) → [along, across] in metres. */
export function layUV(g, fn) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const [a, b] = fn(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); uv[i * 2] = a; uv[i * 2 + 1] = b; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.suv = true; return g;
}
/** Average the normals of corners that sit on the same spot, so a closed shape has no seam down it. */
export function weldNormals(g, eps = 1e-3) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map();
  const key = (i) => `${Math.round(p.getX(i) / eps)},${Math.round(p.getY(i) / eps)},${Math.round(p.getZ(i) / eps)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); let a = map.get(k); if (!a) map.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const a = map.get(key(i)), L = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / L, a[1] / L, a[2] / L); }
  n.needsUpdate = true; return g;
}
