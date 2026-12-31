// models-hd.js (hollis): high-detail mesh builder and its material. Same call style as Builder in models-rig.js, but with
// rounded edges, smooth normals split at creases, UVs in metres and a pbr attribute (roughness, metalness, detail layer).
import * as THREE from 'three';
import { clamp, D2R } from './models-rig.js';

export const FABRIC = 0, PAINT = 1, RUBBER = 2, METAL = 3, BARK = 4, ROCK = 5, SHEET = 6, GLASS = 7;
const PBR = [[.86, 0], [.42, .08], [.62, 0], [.34, .9], [.88, 0], [.8, .05], [.58, .55], [.06, 0]];
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), e1 = V(), e2 = V(), n = V();

/** set HD.cheap = true and run the same recipe: square edges, half the sides, no bolts. The middle level of detail. */
export class HD {
  static cheap = false;
  constructor() { this.p = []; this.uv = []; this.c = []; this.g = []; this.m3 = []; this.si = []; this.sw = []; this.gr = []; this.col = new THREE.Color(); this.glow = [0, 0, 0]; this.pbr = [.5, 0, 1]; this.bone = 0; this.off = V(); this.blend = null; this.m = new THREE.Matrix4(); this.part = 0; this.q = 1; this.cut = null; }
  at(bone, rest) { this.bone = bone; this.off.copy(rest || { x: 0, y: 0, z: 0 }); this.blend = null; return this; }
  /** colour, glow, and what it is made of; r overrides roughness */
  paint(hex, glow = 0, mat = this.pbr[2], r) { this.col.set(hex); this.glow = [this.col.r * glow, this.col.g * glow, this.col.b * glow]; return this.mat(mat, r); }
  mat(l, r) { this.pbr = [r ?? PBR[l][0], PBR[l][1], l]; return this; }
  xf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.m.makeRotationFromEuler(new THREE.Euler(rx * D2R, ry * D2R, rz * D2R)); this.m.setPosition(x, y, z); return this; }
  /** run fn in a child transform */
  sub(x, y, z, rx, ry, rz, fn) { const m = this.depth ? this.m.clone() : new THREE.Matrix4(); this.depth = (this.depth || 0) + 1; this.xf(x, y, z, rx, ry, rz); this.m.premultiply(m); fn(this); this.m = m; this.depth--; return this; }
  vert(q, u, v) { let b0 = this.bone, b1 = 0, w = 0; if (this.blend) { const r = this.blend(q); b0 = r[0]; b1 = r[1]; w = r[2]; } const c = this.col, g = this.glow, m = this.pbr; this.p.push(q.x + this.off.x, q.y + this.off.y, q.z + this.off.z); this.uv.push(u, v); this.c.push(c.r, c.g, c.b); this.g.push(g[0], g[1], g[2]); this.m3.push(m[0], m[1], m[2]); this.si.push(b0, b1, 0, 0); this.sw.push(1 - w, w, 0, 0); }
  tri(A, B, C, ua, ub, uc) {
    a.set(A[0], A[1], A[2]); b.set(B[0], B[1], B[2]); c.set(C[0], C[1], C[2]);
    let u0, v0, u1, v1, u2, v2; if (ua) { u0 = ua[0]; v0 = ua[1]; u1 = ub[0]; v1 = ub[1]; u2 = uc[0]; v2 = uc[1]; } else { n.copy(e1.copy(b).sub(a)).cross(e2.copy(c).sub(a)); const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z); if (x > y && x > z) { u0 = a.z; v0 = a.y; u1 = b.z; v1 = b.y; u2 = c.z; v2 = c.y; } else if (y > z) { u0 = a.x; v0 = a.z; u1 = b.x; v1 = b.z; u2 = c.x; v2 = c.z; } else { u0 = a.x; v0 = a.y; u1 = b.x; v1 = b.y; u2 = c.x; v2 = c.y; } }
    a.applyMatrix4(this.m); b.applyMatrix4(this.m); c.applyMatrix4(this.m); if (this.cut && this.cut((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3)) return; if (e1.copy(b).sub(a).cross(e2.copy(c).sub(a)).lengthSq() < 1e-16) return;
    this.vert(a, u0, v0); this.vert(b, u1, v1); this.vert(c, u2, v2); this.gr.push(this.part);
  }
  quad(A, B, C, D, ua, ub, uc, ud) { this.tri(A, B, C, ua, ub, uc); this.tri(A, C, D, ua, uc, ud); }
  /** rings [y, rx, rz, ox, oz]; square 2 = ellipse, 4 = boxy; wave(angle, ring) adds to the radius */
  loft(rings, sides = 24, { cap = 3, phase = .5, square = 2, wave = null, smooth = 0 } = {}) {
    this.part++; { if (HD.cheap) { smooth = 0; sides = Math.max(6, Math.round(sides * .55)); } let R = 0; for (const r of rings) R = Math.max(R, r[1], r[2]); sides = Math.max(6, Math.round(sides * (R < .02 ? .5 : R < .06 ? .56 : .68) * this.q)); if (smooth && !HD.cheap) rings = refine(rings, Math.max(1, Math.round(smooth * .6))); } const G = rings.map((r, j) => { const L = []; let u = 0, pv = null; for (let i = 0; i <= sides; i++) { const t = (i + phase) / sides * Math.PI * 2, s = Math.sin(t), k = Math.cos(t), f = square === 2 ? 1 : Math.pow(Math.pow(Math.abs(s), square) + Math.pow(Math.abs(k), square), -1 / square), w = wave ? wave(t, r[0], j) : 0, q = [(r[3] || 0) + s * f * (r[1] + w), r[0], (r[4] || 0) + k * f * (r[2] + w)]; if (pv) u += Math.hypot(q[0] - pv[0], q[2] - pv[2]); pv = q; L.push([q, u]); } return L; });
    let v = 0; for (let j = 0; j < rings.length - 1; j++) { const dv = Math.hypot(rings[j + 1][0] - rings[j][0], rings[j + 1][1] - rings[j][1]); for (let i = 0; i < sides; i++) { const [A, ua] = G[j][i], [B, ub] = G[j][i + 1], [C, uc] = G[j + 1][i + 1], [D, ud] = G[j + 1][i]; this.quad(A, B, C, D, [ua, v], [ub, v], [uc, v + dv], [ud, v + dv]); } v += dv; }
    const L = rings[0], U = rings[rings.length - 1], last = G.length - 1; this.part++; if (cap & 1) for (let i = 0; i < sides; i++) this.tri([L[3] || 0, L[0], L[4] || 0], G[0][i + 1][0], G[0][i][0]); this.part++; if (cap & 2) for (let i = 0; i < sides; i++) this.tri([U[3] || 0, U[0], U[4] || 0], G[last][i][0], G[last][i + 1][0]); return this;
  }
  /** rounded box; r = edge radius in metres, tx/tz scale the top, seg = steps per edge */
  rbox(w, h, d, r = .01, seg = 2, tx = 1, tz = 1) {
    if (HD.cheap && Math.max(w, h, d) < .04) return this; this.part++; const big = Math.max(w, h, d); seg = HD.cheap ? (big > .55 && Math.min(w, h, d) > .1 ? 1 : 0) : Math.min(seg, big < .2 ? 1 : big < .33 ? 2 : 3); const H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0] * .99, H[1] * .99, H[2] * .99); const st = []; if (!seg) { r = .00001; st.push([-1, 0], [1, 1]); } else { for (let i = 0; i <= seg; i++) st.push([-1, i / seg]); for (let i = 0; i <= seg; i++) st.push([1, i / seg]); } const N = st.length;
    // along one axis: value and outward lean for each grid line
    const lin = (k, x) => { const [s, t] = st[k], ang = (s < 0 ? 1 - t : t) * Math.PI / 4; return [s * (x - r) , s * Math.tan(ang)]; };
    for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) { const u = (ax + 1) % 3, w2 = (ax + 2) % 3, P = (i, j) => { const [bu, lu] = lin(i, H[u]), [bv, lv] = lin(j, H[w2]), L = Math.hypot(1, lu, lv), q = [0, 0, 0]; q[ax] = s * (H[ax] - r + r / L); q[u] = bu + r * lu / L; q[w2] = bv + r * lv / L; const k = (q[1] + H[1]) / h; q[0] *= 1 + (tx - 1) * k; q[2] *= 1 + (tz - 1) * k; return q; };
      for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); s > 0 ? this.quad(A, B, C, D) : this.quad(D, C, B, A); } }
    return this;
  }
  box(w, h, d, tx = 1, tz = 1, bevel = .16) { return this.rbox(w, h, d, clamp(Math.min(w, h, d) * Math.max(.1, bevel) * .8, .0008, .02), 1, tx, tz); }
  strut(A, B, r0, r1 = r0, sides = 12) { return this.tube([A, B], r0, { r1, sides: Math.max(8, sides), segs: 1 }); }
  /** hose through points (Catmull-Rom). rib > 0 corrugates it, that many rings per metre */
  tube(pts, r, { sides = 10, segs = 16, rib = 0, depth = .16, r1 = r, cap = true } = {}) {
    this.part++; sides = HD.cheap ? (r > .03 ? 5 : 3) : Math.max(6, Math.round(sides * .75 * this.q)); if (HD.cheap) { rib = 0; cap = r > .03; segs = segs > 30 ? Math.round(segs * .6) : Math.max(1, Math.ceil(segs * .4)); } const at = t => { const s = t * (pts.length - 1), i = Math.min(pts.length - 2, s | 0), u = s - i, p = k => pts[clamp(k, 0, pts.length - 1)]; return [0, 1, 2].map(k => { const a = p(i - 1)[k], b = p(i)[k], d = p(i + 1)[k], e = p(i + 2)[k]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }); };
    let len = 0; { let q = at(0); for (let i = 1; i <= 24; i++) { const w = at(i / 24); len += Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]); q = w; } } if (rib) segs = Math.max(segs, Math.round(len * rib) * 2);
    const T = V(), N = V(), Bn = V(), up = V(); let prev = null, pu = null; for (let j = 0; j <= segs; j++) { const t = j / segs, q = at(t), w = at(Math.min(1, t + .01)), x = at(Math.max(0, t - .01)); T.set(w[0] - x[0], w[1] - x[1], w[2] - x[2]).normalize(); if (!pu) { up.set(0, 1, 0); if (Math.abs(T.y) > .9) up.set(1, 0, 0); } else up.copy(pu); N.copy(up).addScaledVector(T, -up.dot(T)).normalize(); pu = N.clone(); Bn.crossVectors(T, N); const R = (r + (r1 - r) * t) * (rib ? 1 - depth * (j % 2) : 1), ring = []; for (let i = 0; i <= sides; i++) { const an = i / sides * Math.PI * 2, s = Math.sin(an) * R, k = Math.cos(an) * R; ring.push([q[0] + N.x * k + Bn.x * s, q[1] + N.y * k + Bn.y * s, q[2] + N.z * k + Bn.z * s]); }
      if (prev) for (let i = 0; i < sides; i++) this.quad(prev[i], prev[i + 1], ring[i + 1], ring[i], [i / sides * r * 6.28, (t - 1 / segs) * len], [(i + 1) / sides * r * 6.28, (t - 1 / segs) * len], [(i + 1) / sides * r * 6.28, t * len], [i / sides * r * 6.28, t * len]); if (cap && (j === 0 || j === segs)) for (let i = 0; i < sides; i++) j ? this.tri(q, ring[i], ring[i + 1]) : this.tri(q, ring[i + 1], ring[i]); prev = ring; }
    return this;
  }
  /** curved plate lying on a loft-like surface. surf(angle, y) -> [x, z] radii centre offset; lifted by off with a rolled edge */
  plate(rings, a0, a1, y0, y1, off = .012, { nx = 8, ny = 4, edge = .008, corner = .18 } = {}) {
    this.part++; const R = y => { let i = 0; while (i < rings.length - 2 && rings[i + 1][0] < y) i++; const p = rings[i], q = rings[i + 1], t = clamp((y - p[0]) / (q[0] - p[0] || 1), 0, 1); return [1, 2, 3, 4].map(k => (p[k] || 0) + ((q[k] || 0) - (p[k] || 0)) * t); };
    const ln = n => { const o = [0, .02, .06]; for (let i = 1; i < n; i++) o.push(.06 + .88 * i / n); o.push(.94, .98, 1); return o; }, U = ln(nx), W = ln(ny), P = (i, j) => { let u = U[i], v = W[j]; const eu = Math.min(u, 1 - u), ev = Math.min(v, 1 - v); if (eu < corner && ev < corner) { const cu = 1 - eu / corner, cv = 1 - ev / corner, L = Math.hypot(cu, cv), M = Math.max(cu, cv); if (L > 0) { const k = M / L; u = u < .5 ? corner * (1 - cu * k) : 1 - corner * (1 - cu * k); v = v < .5 ? corner * (1 - cv * k) : 1 - corner * (1 - cv * k); } } const t = (a0 + (a1 - a0) * u) * D2R, y = y0 + (y1 - y0) * v, [rx, rz, ox, oz] = R(y), ed = Math.min(i, j, U.length - 1 - i, W.length - 1 - j), o = ed === 0 ? -edge * .5 : ed === 1 ? off - edge * .35 : off; return [ox + Math.sin(t) * (rx + o), y, oz + Math.cos(t) * (rz + o)]; };
    const s = (R((y0 + y1) / 2)[0] + R((y0 + y1) / 2)[1]) / 2 * Math.abs(a1 - a0) * D2R; for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < W.length - 1; j++) this.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [U[i] * s, W[j] * (y1 - y0)], [U[i + 1] * s, W[j] * (y1 - y0)], [U[i + 1] * s, W[j + 1] * (y1 - y0)], [U[i] * s, W[j + 1] * (y1 - y0)]); return this;
  }
  /** webbing: a flat band swept along points, each point [x,y,z, nx,ny,nz] with its outward normal */
  strap(pts, w, t = .005) { this.part++; const K = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], T = V().set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), N = V().set(p[3], p[4], p[5]).normalize(), S = V().crossVectors(T, N).normalize(), f = (s, k) => [p[0] + S.x * s * w / 2 + N.x * k, p[1] + S.y * s * w / 2 + N.y * k, p[2] + S.z * s * w / 2 + N.z * k]; return [f(-1, 0), f(-1, t * .7), f(-.86, t), f(.86, t), f(1, t * .7), f(1, 0)]; }); let v = 0; for (let i = 0; i < K.length - 1; i++) { const d = Math.hypot(...[0, 1, 2].map(k => pts[i + 1][k] - pts[i][k])); for (let j = 0; j < 5; j++) this.quad(K[i][j], K[i][j + 1], K[i + 1][j + 1], K[i + 1][j], [j * w / 5, v], [(j + 1) * w / 5, v], [(j + 1) * w / 5, v + d], [j * w / 5, v + d]); v += d; } return this; }
  /** hex bolt head with a washer, standing on +y of the local frame */
  bolt(x, y, z, rx, ry, rz, r = .007) { if (HD.cheap) return this; return this.sub(x, y, z, rx, ry, rz, B => { B.loft([[0, r * 1.5, r * 1.5], [r * .25, r * 1.5, r * 1.5]], 14, { cap: 2 }); B.loft([[r * .25, r, r], [r * .9, r * .9, r * .9]], 6, { cap: 2 }); }); }
  geometry(skinned = true, crease = 38) {
    // welded per part, so no two parts ever blend; angle-weighted; split where faces turn more than `crease`
    const N = this.p.length / 3, P = this.p, nor = new Float32Array(N * 3), F = new Float32Array(N * 3), W = new Float32Array(N), cos = Math.cos(crease * D2R), K = x => Math.round(x * 5000) + 32768; let map = new Map(), part = -1;
    const flush = () => { for (const L of map.values()) for (const i of L) { const t = i - i % 3; let x = 0, y = 0, z = 0; for (const j of L) { const u = j - j % 3; if (F[t * 3] * F[u * 3] + F[t * 3 + 1] * F[u * 3 + 1] + F[t * 3 + 2] * F[u * 3 + 2] >= cos) { x += F[u * 3] * W[j]; y += F[u * 3 + 1] * W[j]; z += F[u * 3 + 2] * W[j]; } } const l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l; } map = new Map(); };
    for (let t = 0; t < N; t += 3) { if (this.gr[t / 3] !== part) { flush(); part = this.gr[t / 3]; } a.fromArray(P, t * 3); b.fromArray(P, t * 3 + 3); c.fromArray(P, t * 3 + 6); e1.copy(b).sub(a); e2.copy(c).sub(a); n.crossVectors(e1, e2); const area = n.length() || 1e-9; F[t * 3] = n.x / area; F[t * 3 + 1] = n.y / area; F[t * 3 + 2] = n.z / area; const lb = e1.length(), lc = e2.length(), la = b.distanceTo(c), A = Math.asin(Math.min(1, area / (lb * lc || 1))), Bn = Math.asin(Math.min(1, area / (lb * la || 1))); W[t] = A; W[t + 1] = Bn; W[t + 2] = Math.max(.05, Math.PI - A - Bn); for (let k = 0; k < 3; k++) { const i = (t + k) * 3, key = K(P[i]) + K(P[i + 1]) * 65536 + K(P[i + 2]) * 4294967296; const L = map.get(key); if (L) L.push(t + k); else map.set(key, [t + k]); } } flush();
    const g = new THREE.BufferGeometry(), f = (k, A, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(A, s)); f('position', P, 3); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); f('uv', this.uv, 2); f('color', this.c, 3); f('glow', this.g, 3); f('pbr', this.m3, 3); if (skinned) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); } return g;
  }
}
function refine(r, k) { const o = []; for (let i = 0; i < r.length - 1; i++) for (let s = 0; s < k; s++) { const u = s / k, p = j => r[clamp(j, 0, r.length - 1)]; o.push([0, 1, 2, 3, 4].map(q => { const a = p(i - 1)[q] || 0, b = p(i)[q] || 0, c = p(i + 1)[q] || 0, d = p(i + 2)[q] || 0; return q === 0 ? b + (c - b) * u : .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); })); } o.push([0, 1, 2, 3, 4].map(q => r[r.length - 1][q] || 0)); return o; }

/** MeshStandardMaterial that reads color, glow and pbr. actor: adds hit flash and dissolve, with the same uniforms as today's suits. */
export function hdMaterial({ actor = false, uniforms = null, detail = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.userData.u = uniforms || { uFlash: { value: 0 }, uAsh: { value: 0 }, uGlow: { value: 1 }, uFlashCol: { value: new THREE.Color('#fff2dc') } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow, pbr; varying vec3 vGlow, vPbr, vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow; vPbr = pbr; vOb = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGlow, vPbr, vOb; uniform float uFlash, uAsh, uGlow; uniform vec3 uFlashCol;
float hh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float gr = hn(vOb * 7.) * .6 + hn(vOb * 31.) * .4; diffuseColor.rgb *= .8 + .32 * gr; float ashN = uAsh > 0. ? hn(vOb * 7. + 3.) : 1.; if (ashN < uAsh) discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + (gr - .5) * .28, .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uGlow; if (uAsh > 0.) totalEmissiveRadiance += vec3(1.6, .6, .16) * smoothstep(.09, 0., ashN - uAsh);')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uFlashCol * 1.25, uFlash);\n#include <opaque_fragment>');
  }; m.userData.hd = true; m.customProgramCacheKey = () => 'hd1' + actor; return m;
}
