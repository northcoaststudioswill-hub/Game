// Level kit (Moss). Builds organic seabed geometry, merges it per material and chunk, and answers "how high is the ground here".
// Everything added with collide (the default) is exactly what the player sees: the visible meshes ARE the colliders.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { MeshBVH } from 'three-mesh-bvh';

export const V = (x, y, z) => Array.isArray(x) ? new THREE.Vector3(...x) : x?.isVector3 ? x.clone() : new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SURFACE = { sand: 'sand', rock: 'stone', stone: 'stone', stone_trim: 'stone', coral_a: 'coral', coral_b: 'coral', coral_c: 'coral', shell: 'coral', kelp: 'coral', wood: 'wood', wood_dark: 'wood', metal_rust: 'metal', brass: 'metal', rope: 'wood', bone: 'stone' };

// SimplexNoise.noise3d with flat tables: the same sums in the same order, so the same number to the last bit, in about half the time. Building a place asks it some hundred thousand times
function noiseOf(noise) {
  const P = Uint8Array.from(noise.perm), D = Int8Array.from(noise.grad3.flat()), G3 = 1 / 6, F3 = 1 / 3;
  return (xin, yin, zin) => {
    const s = (xin + yin + zin) * F3, i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s), t = (i + j + k) * G3, x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t); let i1 = 0, j1 = 0, k1 = 0, i2 = 0, j2 = 0, k2 = 0;
    if (x0 >= y0) { if (y0 >= z0) { i1 = 1; i2 = 1; j2 = 1; } else if (x0 >= z0) { i1 = 1; i2 = 1; k2 = 1; } else { k1 = 1; i2 = 1; k2 = 1; } } else if (y0 < z0) { k1 = 1; j2 = 1; k2 = 1; } else if (x0 < z0) { j1 = 1; j2 = 1; k2 = 1; } else { j1 = 1; i2 = 1; j2 = 1; }
    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3, ii = i & 255, jj = j & 255, kk = k & 255; let n0 = 0, n1 = 0, n2 = 0, n3 = 0, g = 0;
    let t0 = .6 - x0 * x0 - y0 * y0 - z0 * z0; if (t0 >= 0) { g = P[ii + P[jj + P[kk]]] % 12 * 3; t0 *= t0; n0 = t0 * t0 * (D[g] * x0 + D[g + 1] * y0 + D[g + 2] * z0); }
    let t1 = .6 - x1 * x1 - y1 * y1 - z1 * z1; if (t1 >= 0) { g = P[ii + i1 + P[jj + j1 + P[kk + k1]]] % 12 * 3; t1 *= t1; n1 = t1 * t1 * (D[g] * x1 + D[g + 1] * y1 + D[g + 2] * z1); }
    let t2 = .6 - x2 * x2 - y2 * y2 - z2 * z2; if (t2 >= 0) { g = P[ii + i2 + P[jj + j2 + P[kk + k2]]] % 12 * 3; t2 *= t2; n2 = t2 * t2 * (D[g] * x2 + D[g + 1] * y2 + D[g + 2] * z2); }
    let t3 = .6 - x3 * x3 - y3 * y3 - z3 * z3; if (t3 >= 0) { g = P[ii + 1 + P[jj + 1 + P[kk + 1]]] % 12 * 3; t3 *= t3; n3 = t3 * t3 * (D[g] * x3 + D[g + 1] * y3 + D[g + 2] * z3); }
    return 32 * (n0 + n1 + n2 + n3); };
}
export function createKit(G, seed = 7) {
  const rand = rng(seed), n3 = noiseOf(new SimplexNoise({ random: rand }));
  const root = new THREE.Group(), parts = [], colliders = [], movers = [], entities = [], cameraZones = [], pearls = [], updaters = [], obstacles = [], ears = [];   // ears: what this place listens to. Put on when it STARTS and taken off when it ends (world/index.js), never while it is built: it may be built early, while another place still runs
  let M = null;                                             // local frame, see at()
  const ray = new THREE.Ray(), down = new THREE.Vector3(0, -1, 0);

  function clean(g) {
    let o = g; for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal') o.deleteAttribute(k);
    if (!o.index) { const i = []; for (let n = 0; n < o.attributes.position.count; n++) i.push(n); o.setIndex(i); }
    if (!o.attributes.normal) o.computeVertexNormals(); o.morphAttributes = {}; return o;
  }
  // world-space geometry in. chunk: group key so far parts can be culled
  function add(geo, mat, { collide = true, surface, shadow = true, hazard, bounce, oneWay, lens } = {}) {   // lens: the camera may pass through it and it opens round Tolly
    clean(geo); if (M) geo.applyMatrix4(M); geo.computeBoundingBox(); geo.computeBoundingSphere();
    parts.push({ geo, mat, collide, shadow, surface: surface || SURFACE[mat] || 'stone', hazard, bounce, oneWay, lens, box: geo.boundingBox }); return geo;
  }
  // ground height at x,z looking down from `from`. null if nothing there
  function y(x, z, from = 400) {
    let best = null; ray.origin.set(x, from, z); ray.direction.copy(down);
    for (const p of parts) {
      const b = p.box; if (!p.collide || x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z || b.min.y > from) continue;
      p.bvh ??= new MeshBVH(p.geo, { indirect: true });
      const h = p.bvh.raycastFirst(ray, THREE.DoubleSide); if (h && (best === null || h.point.y > best)) best = h.point.y;
    }
    return best;
  }
  const gy = (x, z, from) => y(x, z, from) ?? 0;

  // ---- radial solids: rings = [{r (fraction or metres added), y, j (noise amount)}], outline(a) = radius in metres
  function radial(cx, cz, outline, rings, segs) {
    const pos = [], idx = []; pos.push(cx, rings[0].y, cz);
    for (let i = 0; i < rings.length; i++) { const R = rings[i]; for (let s = 0; s < segs; s++) {
      const a = s / segs * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); let r = outline(a, R) * R.r + (R.add || 0);
      if (R.j) r += R.j * n3(c * 1.7 + cx * .1, R.y * .22, sn * 1.7 + cz * .1) + R.j * .45 * n3(c * 5 + cx, R.y * .5, sn * 5 + cz);
      const yy = R.y + (R.jy ? R.jy * n3(cx * .3 + c * r * .16, 3.3, cz * .3 + sn * r * .16) : 0);
      pos.push(cx + c * r, yy, cz + sn * r);
    } }
    for (let s = 0; s < segs; s++) idx.push(0, 1 + (s + 1) % segs, 1 + s);
    for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < segs; s++) { const a = 1 + i * segs + s, b = 1 + i * segs + (s + 1) % segs, c = a + segs, d = b + segs; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // split index buffer so rings [0..k] use one material and the rest another, sharing smooth normals
  function split(g, tris) {
    const i = Array.from(g.index.array), a = g.clone(), b = g.clone(); a.setIndex(i.slice(0, tris * 3)); b.setIndex(i.slice(tris * 3));
    const pack = q => { const map = new Map(), p = [], n = [], out = []; const P = q.attributes.position, N = q.attributes.normal; for (const v of q.index.array) { if (!map.has(v)) { map.set(v, map.size); p.push(P.getX(v), P.getY(v), P.getZ(v)); n.push(N.getX(v), N.getY(v), N.getZ(v)); } out.push(map.get(v)); } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); r.setIndex(out); return r; };
    return [pack(a), pack(b)];
  }
  const outlineOf = (r, { rx = 1, rz = 1, rot = 0, wob = .13, seed: s = rand() * 100, lobes = 0 } = {}) => a => {
    const c = Math.cos(a - rot), sn = Math.sin(a - rot), e = 1 / Math.hypot(c / rx, sn / rz);
    return r * e * (1 + wob * n3(Math.cos(a) * 1.3, s, Math.sin(a) * 1.3) + wob * .4 * n3(Math.cos(a) * 3.7, s + 9, Math.sin(a) * 3.7) + (lobes ? .07 * Math.sin(a * lobes + s) : 0));
  };
  // A rounded mesa: sand cap, strata sides, flared foot. top = walkable height, base = where the foot disappears into the ground.
  function mesa(x, z, r, top, o = {}) {
    const { base = gy(x, z) - 3, flare = .22, strata = .5, topMat = 'sand', sideMat = 'rock', lip = .5, bump = .12, neck = .06, shoulder = 0 } = o; // shoulder: 0..1, how far down a broad ledge steps out
    const f = outlineOf(r, o), h = top - base, segs = Math.round(clamp(r * 5, 24, 72)), rings = [{ r: .3, y: top, jy: bump }, { r: .62, y: top, jy: bump }, { r: .86, y: top, jy: bump * .7 }, { r: .955, y: top - .06 }, { r: .99, y: top - .2 }];
    const cap = rings.length; rings.push({ r: 1, y: top - lip, j: .08 }, { r: 1 - neck, y: top - lip - .55, j: .15 });
    const n = Math.round(clamp(h / 1.6, 3, 16));
    for (let i = 1; i <= n; i++) { const t = i / n, sh = shoulder ? r * .2 * smooth(shoulder - .02, shoulder + .06, t) : 0, ledge = (i % 3 === 0 ? 1 : i % 3 === 1 ? .15 : -.55) * strata; rings.push({ r: 1 - neck * (1 - t) + flare * t * t, add: sh + ledge * Math.min(1, t * 3), y: lerp(top - lip - .55, base, t), j: .55 + r * .03 }); }
    const g = radial(x, z, f, rings, segs), [a, b] = split(g, segs + (cap - 1) * segs * 2);
    add(a, topMat); add(b, sideMat); obstacles.push({ x, z, r }); return { x, z, r, top, base, rim: a => { const q = f(a); return [x + Math.cos(a) * q, top, z + Math.sin(a) * q]; } };
  }
  // Table coral: a plate on a stem that always reaches the ground, so nothing floats.
  function table(x, z, r, top, o = {}) {
    const { mat = 'coral_a', base = gy(x, z) - 1, th = .5, stem = clamp(r * .2, .35, 1.6), dish = 0, lean = 0 } = o;
    const f = outlineOf(r, { wob: .1, lobes: Math.round(5 + rand() * 4), ...o }), segs = Math.round(clamp(r * 9, 22, 48)), rings = [{ r: .3, y: top - dish }, { r: .7, y: top - dish * .5 }, { r: .93, y: top }, { r: 1, y: top - .13 }, { r: .985, y: top - .32 }, { r: .8, y: top - th - .1, j: .1 }, { r: .45, y: top - th - r * .16, j: .12 }];
    const y0 = top - th - r * .34, n = Math.max(2, Math.round((y0 - base) / 2.4)); const g = radial(x, z, (a, R) => R.st ? 1 : f(a), [...rings, ...Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { st: 1, r: 1, add: stem * (1 + .28 * Math.sin(i * 2.1) + 1.1 * t * t * t) - 1, y: lerp(y0, base, t), j: stem * .22 }; })], segs);
    if (lean) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = (top - p.getY(i)) / Math.max(1, top - base); p.setX(i, p.getX(i) - lean * k * k); } g.computeVertexNormals(); }
    add(g, mat); return { x, z, r, top };
  }
  // Walkable ribbon through points [x,y,z,(width)]. Level across, rounded edges, thick underside. Good for ramps and spirals.
  function path(pts, width = 4, { th = 1.6, mat = 'rock', topMat = 'sand', wob = .35, step = 1.3, closed = false } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), closed, 'centripetal'), L = c.getLength(), n = Math.max(3, Math.round(L / step)), ws = pts.map(p => p[3] || width);
    const S = [[-.5, -.16], [-.45, -.03], [-.22, .03], [0, .04], [.22, .03], [.45, -.03], [.5, -.16], [.53, -.4], [.42, -.8], [.2, -1], [-.2, -1], [-.42, -.8], [-.53, -.4]], m = S.length, pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const u = i / n, k = u * (ws.length - 1), w = lerp(ws[Math.floor(k)], ws[Math.min(ws.length - 1, Math.floor(k) + 1)], k % 1) + wob * n3(u * L * .16, 1.7, pts[0][0]); c.getPoint(u, P); c.getTangent(u, T); const l = Math.hypot(T.x, T.z) || 1, sx = -T.z / l, sz = T.x / l;
      const cap = i === 0 || i === n ? .82 : 1; for (const [a, b] of S) { const ox = a * w * cap, oy = b < -.2 ? b * th * (1 + .25 * n3(P.x * .3, a * 3, P.z * .3)) : b * Math.min(1, th); pos.push(P.x + sx * ox, P.y + oy, P.z + sz * ox); }
    }
    const top = [], side = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m, q = a + m, r = b + m; (j < 6 ? top : side).push(a, b, q, b, r, q); }
    for (const e of [0, n]) { const ce = pos.length / 3; c.getPoint(e / n, P); pos.push(P.x, P.y - th * .4, P.z); for (let j = 0; j < m; j++) { const a = e * m + j, b = e * m + (j + 1) % m; e ? side.push(ce, a, b) : side.push(ce, b, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex([...top, ...side]); fixWinding(g, top); g.computeVertexNormals(); const [a, b] = split(g, top.length / 3); add(a, topMat); add(b, mat); return c;
  }
  function fixWinding(g, top) { // make sure the walkable side faces up
    const p = g.attributes.position, i = g.index.array, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); let s = 0; for (let k = 0; k < Math.min(top.length, 180); k += 3) { A.fromBufferAttribute(p, i[k]); B.fromBufferAttribute(p, i[k + 1]).sub(A); C.fromBufferAttribute(p, i[k + 2]).sub(A); s += B.cross(C).y; }
    if (s < 0) for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; }
  }
  // Natural arch / branch / root: a lumpy tube through points [x,y,z,radius]
  function tube(pts, r = 1, { mat = 'rock', segs = 10, step = 1, lump = .22, flat = 1, collide = true, oneWay } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), n = Math.max(4, Math.round(c.getLength() / Math.max(step, r * .7))), rs = pts.map(p => p[3] || r), fr = c.computeFrenetFrames(n), pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = i / n, k = u * (rs.length - 1), R = lerp(rs[Math.floor(k)], rs[Math.min(rs.length - 1, Math.floor(k) + 1)], k % 1), P = c.getPoint(u); for (let s = 0; s < segs; s++) { const a = s / segs * Math.PI * 2, q = R * (1 + lump * n3(P.x * .35 + Math.cos(a), P.y * .35, P.z * .35 + Math.sin(a))), N = fr.normals[i], B = fr.binormals[i], ca = Math.cos(a) * q, sa = Math.sin(a) * q; pos.push(P.x + N.x * ca + B.x * sa, P.y + (N.y * ca + B.y * sa) * flat, P.z + N.z * ca + B.z * sa); } }
    for (let i = 0; i < n; i++) for (let s = 0; s < segs; s++) { const a = i * segs + s, b = i * segs + (s + 1) % segs, d = a + segs, e = b + segs; idx.push(a, d, b, b, d, e); }
    for (const e of [0, n]) { const ce = pos.length / 3, P = c.getPoint(e / n); pos.push(P.x, P.y, P.z); for (let s = 0; s < segs; s++) { const a = e * segs + s, b = e * segs + (s + 1) % segs; e ? idx.push(ce, b, a) : idx.push(ce, a, b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); outward(g); g.computeVertexNormals(); add(g, mat, { collide, oneWay }); return c;
  }
  function outward(g) { const p = g.attributes.position, i = g.index.array; let v = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let k = 0; k < i.length; k += 3) { A.fromBufferAttribute(p, i[k]); B.fromBufferAttribute(p, i[k + 1]); C.fromBufferAttribute(p, i[k + 2]); v += A.dot(B.cross(C)); } if (v < 0) for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } }
  const arch = (a, b, h, r = 2, o = {}) => { const m = i => lerp(a[0], b[0], i), q = i => lerp(a[2], b[2], i), yy = i => lerp(a[1], b[1], i); return tube([[a[0], a[1] - 2, a[2], r * 1.5], [m(.08), yy(.08) + h * .5, q(.08), r * 1.15], [m(.3), yy(.3) + h * .93, q(.3), r * .9], [m(.5), yy(.5) + h, q(.5), r * .8], [m(.7), yy(.7) + h * .93, q(.7), r * .9], [m(.92), yy(.92) + h * .5, q(.92), r * 1.15], [b[0], b[1] - 2, b[2], r * 1.5]], r, o); };
  function boulder(x, yy, z, r, { mat = 'rock', sy = .8, sx = 1, sz = 1, rough = .3, detail = 3, collide = true } = {}) {
    let g = mergeVertices(clean(new THREE.IcosahedronGeometry(1, detail)).deleteAttribute('normal')); const p = g.attributes.position, s = rand() * 50;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + rough * n3(X * 1.4 + s, Y * 1.4, Z * 1.4) + rough * .35 * n3(X * 4 + s, Y * 4, Z * 4); p.setXYZ(i, x + X * k * r * sx, yy + Y * k * r * sy, z + Z * k * r * sz); }
    g.computeVertexNormals(); return add(g, mat, { collide });
  }
  // Heightfield. h(x,z) -> height or null (hole). Cells with a hole corner are skipped.
  function terrain({ x0, x1, z0, z1, step = 1.5, h: h0, mat = 'sand', tile = 60, stitch = 0 }) {
    // stitch: outer border follows a neighbour with this coarser step, so there are no cracks between resolutions
    const mix = (v, w, f) => { const a = Math.floor(v / stitch + 1e-6) * stitch, k = (v - a) / stitch; return k < 1e-4 ? f(a) : lerp(f(a), f(a + stitch), k); };
    const h = !stitch ? h0 : (x, z) => Math.abs(x - x0) < 1e-4 || Math.abs(x - x1) < 1e-4 ? mix(z - z0, 0, d => h0(x, z0 + d)) : Math.abs(z - z0) < 1e-4 || Math.abs(z - z1) < 1e-4 ? mix(x - x0, 0, d => h0(x0 + d, z)) : h0(x, z);
    // every height once: the light normal reads its neighbours out of the same grid (it used to ask four more times)
    const CX = Math.round((x1 - x0) / step) + 3, CZ = Math.round((z1 - z0) / step) + 3, H = new Float64Array(CX * CZ).fill(NaN), hg = (i, j) => { const k = j * CX + i; let v = H[k]; if (v !== v) v = H[k] = h0(x0 + (i - 1) * step, z0 + (j - 1) * step); return v; };
    for (let bx = x0; bx < x1; bx += tile) for (let bz = z0; bz < z1; bz += tile) {
      const oi = Math.round((bx - x0) / step) + 1, oj = Math.round((bz - z0) / step) + 1, nx = Math.round((Math.min(x1, bx + tile) - bx) / step), nz = Math.round((Math.min(z1, bz + tile) - bz) / step), pos = [], nor = [], idx = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const X = bx + i * step, Z = bz + j * step, rim = stitch && (oi + i === 1 || oi + i === CX - 2 || oj + j === 1 || oj + j === CZ - 2), Y = rim ? h(X, Z) : hg(oi + i, oj + j), e = step, dx = hg(oi + i + 1, oj + j) - hg(oi + i - 1, oj + j), dz = hg(oi + i, oj + j + 1) - hg(oi + i, oj + j - 1), l = Math.hypot(dx, 2 * e, dz); pos.push(X, Y, Z); nor.push(-dx / l, 2 * e / l, -dz / l); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; Math.abs(pos[a * 3 + 1] - pos[d * 3 + 1]) < Math.abs(pos[b * 3 + 1] - pos[c * 3 + 1]) ? idx.push(a, c, d, a, d, b) : idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); add(g, mat);
    }
  }
  // Oriented rounded plank/beam from a to b
  function beam(a, b, w = .4, t = .25, { mat = 'wood', roll = 0, collide = true } = {}) {
    const A = V(a), B = V(b), L = A.distanceTo(B), g = new THREE.BoxGeometry(w, t, L, 1, 1, Math.max(1, Math.round(L / 3))), m = new THREE.Matrix4(), z = B.clone().sub(A).normalize(), up = Math.abs(z.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), x = up.cross(z).normalize(), yv = z.clone().cross(x);
    g.rotateZ(roll); m.makeBasis(x, yv, z).setPosition(A.lerp(B, .5)); g.applyMatrix4(m); return add(g, mat, { collide });
  }
  // Plank bridge: boards across a sagging line, rope rails
  function planks(a, b, w = 2.6, { sag = .6, mat = 'wood', rail = true, gap = .1, miss = 0 } = {}) {
    const A = V(a), B = V(b), L = Math.hypot(B.x - A.x, B.z - A.z), n = Math.round(L / .75), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, at = t => [lerp(A.x, B.x, t), lerp(A.y, B.y, t) - sag * 4 * t * (1 - t), lerp(A.z, B.z, t)];
    for (let i = 0; i < n; i++) { if (miss && rand() < miss && i > 2 && i < n - 3) continue; const p = at((i + .5) / n), k = w * (.46 + rand() * .07), j = (rand() - .5) * .07; const g = new THREE.BoxGeometry(.75 - gap, .16, k * 2); g.rotateY(-Math.atan2(dz, dx) + (rand() - .5) * .08); g.translate(p[0], p[1] - .08 + j * .5, p[2]); add(g, mat); }
    if (rail) for (const s of [-1, 1]) { const q = [], ox = -dz * w * .5 * s, oz = dx * w * .5 * s; for (let i = 0; i <= 6; i++) { const p = at(i / 6); q.push([p[0] + ox, p[1] + .95 - .25 * Math.sin(i / 6 * Math.PI), p[2] + oz, .06]); } tube(q, .06, { mat: 'rope', segs: 5, lump: 0, step: 1.2, collide: false }); for (const i of [0, 3, 6]) { const p = q[i]; beam([p[0], p[1] - 1.3, p[2]], [p[0], p[1] + .15, p[2]], .16, .16, { mat: 'wood_dark', collide: false }); } }
  }
  // Moving solid. build(sub) adds parts in LOCAL space to a small kit-like {add}; drive(t, object) sets position/rotation.
  function mover(geos, drive, { oneWay = false } = {}) {
    const object = new THREE.Group(), cols = [];
    for (const [g, mat] of geos) { const m = new THREE.Mesh(clean(g), G.art.material(mat)); m.castShadow = m.receiveShadow = true; m.userData.surface = SURFACE[mat]; object.add(m); cols.push(m); }
    root.add(object); const mv = { object, colliders: cols, velocity: new THREE.Vector3(), oneWay }; movers.push(mv); drive(0, object); object.updateMatrixWorld(true);
    updaters.push(t => { drive(t, object); object.updateMatrixWorld(true); }); return mv;
  }
  const entity = def => { def.pos &&= V(def.pos); entities.push(def); return def; };
  const put = (type, x, z, o = {}) => entity({ type, pos: V(x, gy(x, z, o.from) + (o.lift || 0), z), ...o });
  const pearl = (x, yy, z) => pearls.push(V(x, yy, z));
  // Pearl trail on the ground between points, `n` in total
  function trail(pts, n, { lift = .9, from, curve = true } = {}) { const c = pts.length > 2 && curve ? new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1]))) : null, a = V(pts[0][0], 0, pts[0][1]), b = V(pts.at(-1)[0], 0, pts.at(-1)[1]); for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5, p = c ? c.getPoint(t) : a.clone().lerp(b, t); pearl(p.x, gy(p.x, p.z, from) + lift, p.z); } }
  // Pearl arc that draws a jump: from a to b, rising h above the straight line
  function hop(a, b, n, h = 2) { for (let i = 0; i < n; i++) { const t = (i + .5) / n; pearl(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + h * 4 * t * (1 - t) + .9, lerp(a[2], b[2], t)); } }
  const ringOf = (x, yy, z, r, n) => { for (let i = 0; i < n; i++) pearl(x + Math.cos(i / n * 6.283) * r, yy, z + Math.sin(i / n * 6.283) * r); };

  // Gong with a real mount. 'stalk': a coral stem from the ground arching over it; 'chain': an anchor chain down from the sea.
  function gong(x, yy, z, { yaw = 0, mount = 'stalk', side = 2.3, base, mat = 'coral_b', ...o } = {}) {
    const r = o.r || .95, top = yy + r + .6, sx = Math.cos(yaw) * side, sz = -Math.sin(yaw) * side;
    if (mount === 'stalk') { const b = base ?? (y(x + sx * 1.3, z + sz * 1.3, yy) ?? yy - 14) - 1.5, h = top - b, k = clamp(h * .03, .2, 1.1); tube([[x + sx * 1.35, b, z + sz * 1.35, k * 1.5], [x + sx * 1.2, b + h * .35, z + sz * 1.2, k], [x + sx * 1.12, b + h * .75, z + sz * 1.12, k * .75]], k, { mat, segs: 8, step: 1.4, lump: .3 }); tube([[x + sx * 1.12, b + h * .75 - .3, z + sz * 1.12, k * .74], [x + sx * .8, top + .55, z + sz * .8, .24], [x + sx * .25, top + .75, z + sz * .25, .2], [x - sx * .2, top + .1, z - sz * .2, .14]], .3, { mat, segs: 8, step: .7, lump: .2, oneWay: true }); }
    else if (mount === 'chain') chain(x, top, z, (o.sky ?? 70) + 1);
    return entity({ type: 'gong', pos: V(x, yy, z), yaw, ...o });
  }
  function chain(x, y0, z, y1, s = .5) { const l = [], n = Math.ceil((y1 - y0) / (1.25 * s)); for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(.42 * s, .11 * s, 4, 10); g.scale(.75, 1.15, 1); if (i % 2) g.rotateY(Math.PI / 2); g.translate(x, y0 + (i + .3) * 1.25 * s * .62 * 1.6, z); l.push(clean(g)); } add(mergeGeometries(l), 'metal_rust', { collide: false }); }
  // Crumbling plate on its own broken stalk
  function crumble(x, yy, z, o = {}) { const b = o.base ?? (y(x, z, yy) ?? yy - 12) - 1.5, r = o.r || 1.8; tube([[x, b, z, r * .75], [x + r * .3, lerp(b, yy, .5), z, r * .3], [x, yy - .75, z, r * .34]], r * .4, { mat: 'coral_b', segs: 9, step: 1.6 }); return entity({ type: 'crumble', pos: V(x, yy, z), ...o }); }

  // Build in a local frame: at({pos, yaw, pitch, roll} or Matrix4, () => {...}). w(x,y,z) converts local to world for entities.
  function at(f, fn) { const old = M; let m = f; if (!f.isMatrix4) m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(f.pitch || 0, f.yaw || 0, f.roll || 0, 'YXZ')).setPosition(...f.pos); M = old ? old.clone().multiply(m) : m; const r = fn((x, y, z) => V(x, y, z).applyMatrix4(M)); M = old; return r; }
  // Like at(), but in HIGH TIDE (G.tideMode) the thing stays in one piece that can move: rafts[i] = {name, object, home, turn, ...f}. In the normal game it is at() and nothing else, same rand(), same mesh
  if (G.params?.get?.('tidemode')) G.tideMode = true;
  const rafts = []; function raft(f, fn) {
    if (!G.tideMode) return at(f, fn); const n = parts.length, r = at(f, fn), mine = parts.splice(n), m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(f.pitch || 0, f.yaw || 0, f.roll || 0, 'YXZ')).setPosition(...f.pos), back = m.clone().invert(), by = new Map(); for (const p of mine) { p.geo.applyMatrix4(back); (by.get(p.mat) || by.set(p.mat, []).get(p.mat)).push(p.geo); }
    const mv = mover([...by].map(([mat, l]) => [l.length > 1 ? mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; return clean(q); })) : l[0], mat]), () => { }); updaters.pop(); mv.object.matrix.copy(m); m.decompose(mv.object.position, mv.object.quaternion, mv.object.scale); mv.object.updateMatrixWorld(true); rafts.push({ ...f, object: mv.object, mover: mv, home: mv.object.position.clone(), turn: mv.object.quaternion.clone() }); return r; }
  // Ship hull as [[geometry, material]...]. Deck at y=0, bow at +z. holds: [[z0,z1]] deck openings, gaps: [[side,z0,z1]] missing rail, broken: chance of missing strakes
  function hullParts({ L = 34, B = 10, D = 6, holds = [], gaps = [], broken = .12, deck = true, rail = .42, ribs = true, sheerK = .035, cut = null } = {}) {
    const wood = [], dark = [], rail_ = [], half = z => { const t = Math.abs(2 * z / L); return B / 2 * Math.pow(Math.max(0, 1 - Math.pow(t, z > 0 ? 2.3 : 4.5)), .62); }, sheer = z => sheerK * L * Math.pow(Math.abs(2 * z / L), 2.4), sec = (z, u) => [half(z) * Math.pow(Math.max(0, u), .5), sheer(z) - D * (1 - Math.pow(Math.max(0, u), 1.7)) * (1 - .35 * Math.pow(Math.abs(2 * z / L), 4))];
    const N = Math.round(L / 1.9), Zs = i => -L / 2 + .02 + (L - .04) * i / N, rows = 7;
    const slab = (q, th, out) => { // q: 4 corner points [z0u0, z1u0, z1u1, z0u1]; thickens inwards
      const a = q.map(p => V(...p)), n = a[1].clone().sub(a[0]).cross(a[3].clone().sub(a[0])).normalize().multiplyScalar(th), b = a.map(p => p.clone().add(n)), P = []; const f = (...v) => { P.push(...v[0].toArray(), ...v[1].toArray(), ...v[2].toArray(), ...v[0].toArray(), ...v[2].toArray(), ...v[3].toArray()); };
      f(a[0], a[3], a[2], a[1]); f(b[0], b[1], b[2], b[3]); f(a[0], a[1], b[1], b[0]); f(a[2], a[3], b[3], b[2]); f(a[1], a[2], b[2], b[1]); f(a[3], a[0], b[0], b[3]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const v = new THREE.Vector3(), i = clean(g); void v; out.push(i); };
    for (const sd of [-1, 1]) for (let r = 0; r <= rows; r++) for (let i = 0; i < N; i++) {
      const z0 = Zs(i), z1 = Zs(i + 1) - .03, zm = (z0 + z1) / 2; if (cut && (zm < cut[0] || zm > cut[1])) continue; const isRail = r === rows; if (!isRail && r > 0 && rand() < broken) continue; if (isRail && (!rail || gaps.some(g => g[0] === sd && zm > g[1] && zm < g[2]))) continue;
      const u0 = r / rows, u1 = (r + 1) / rows - .012, pt = (z, u) => { if (isRail) { const p = sec(z, 1); return [sd * (p[0] + .05), p[1] + (u > 1.01 ? rail : -.05), z]; } const p = sec(z, u); return [sd * p[0], p[1], z]; };
      const q = [pt(z0, isRail ? 1 : u0), pt(z1, isRail ? 1 : u0), pt(z1, isRail ? 1.1 : u1), pt(z0, isRail ? 1.1 : u1)]; if (sd > 0) q.reverse(); slab(q, isRail ? .26 : .2, isRail ? dark : r % 3 === 2 ? dark : wood);
    }
    if (deck) for (let z = -L / 2 + .5; z < L / 2 - .25; z += .82) { if (cut && (z < cut[0] || z > cut[1])) continue; if (holds.some(h => z > h[0] && z < h[1])) continue; const w = Math.max(half(z) * .985, z > 0 ? .9 : 1.6); const g = new THREE.BoxGeometry(w * 2, .2, .78); g.rotateX(-Math.atan2(sheer(z + .4) - sheer(z - .4), .8)); g.translate(0, sheer(z) - .1 + (rand() - .5) * .04, z); wood.push(clean(g)); }
    for (const h of holds) for (const e of [h[0], h[1]]) { const g = new THREE.BoxGeometry(half(e) * 1.96, .34, .3); g.translate(0, sheer(e) - .1, e); dark.push(clean(g)); }
    // bulkheads: shut the space under the deck at both ends and at every hold, so nobody gets lost below
    if (deck) for (const z of [-L / 2 + 1.3, L / 2 - 2.2, ...holds.flatMap(h => [h[0] - .2, h[1] + .2])]) { const sh = new THREE.Shape(), q = []; for (let k = 0; k <= 7; k++) { const p = sec(z, k / 7); q.push([p[0] * .97, p[1] + .08]); } sh.moveTo(q[7][0], q[7][1] - .2); for (let k = 6; k >= 0; k--) sh.lineTo(...q[k]); for (let k = 1; k <= 7; k++) sh.lineTo(-q[k][0], q[k][1] - (k === 7 ? .2 : 0)); const g = new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false }); g.translate(0, 0, z - .08); g.deleteAttribute('uv'); wood.push(clean(g)); }
    if (ribs) for (let z = -L / 2 + 2; z < L / 2 - 1.5; z += 3.1) { if (cut && (z < cut[0] || z > cut[1])) continue; for (const sd of [-1, 1]) { const pts = []; for (let k = 0; k <= 6; k++) { const p = sec(z, .02 + k / 6 * .98); pts.push(new THREE.Vector3(sd * p[0] * .95, p[1] + .1, z)); } dark.push(clean(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 7, .17, 5))); } }
    const k = new THREE.CatmullRomCurve3([-.5, -.3, 0, .3, .5].map(t => { const z = t * L * .99; if (cut && (z < cut[0] || z > cut[1])) return null; const p = sec(z, 0); return new THREE.Vector3(0, p[1], z); }).filter(Boolean)); if (k.points.length > 2) dark.push(clean(new THREE.TubeGeometry(k, 14, .34, 6)));
    const j = l => mergeGeometries(l.map(g => { const n = g.toNonIndexed ? g.toNonIndexed() : g; n.deleteAttribute('normal'); n.computeVertexNormals(); return clean(n); })); return Object.assign([[j(wood), 'wood'], [j(dark), 'wood_dark']], { sheer, half });
  }
  const hull = o => { const p = hullParts(o); for (const [g, m] of p) add(g, m); return p; };
  // Log you can walk on: round body, flattened walkable top
  function log(a, b, r = .6, { mat = 'wood_dark', taper = .85, collide = true } = {}) { const A = V(a), B = V(b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r * taper, r, L, 12, Math.max(1, Math.round(L / 3))), p = g.attributes.position, q = new THREE.Quaternion(), d = B.clone().sub(A).normalize(), flat = Math.abs(d.y) < .7; q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.applyQuaternion(q); if (flat) for (let i = 0; i < p.count; i++) if (p.getY(i) - 0 > 0) { const along = p.getX(i) * d.x + p.getZ(i) * d.z, h = along / Math.max(1e-3, Math.hypot(d.x, d.z)) * d.y / Math.max(1e-3, Math.hypot(d.x, d.z)); p.setY(i, Math.min(p.getY(i), h + r * .72)); } g.deleteAttribute('normal'); g.computeVertexNormals(); g.translate(...A.lerp(B, .5).toArray()); return add(g, mat, { collide }); }
  function nest(x, yy, z, r = 1.7, { mat = 'wood', rim = false } = {}) { const g = mergeGeometries([clean(new THREE.CylinderGeometry(r, r * .9, .28, 14).translate(x, yy - .14, z)), clean(new THREE.CylinderGeometry(r * .75, .3, .9, 10).translate(x, yy - .72, z))]); add(g, mat); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(r * (1 - i * .28), .05, 5, 18).rotateX(Math.PI / 2).translate(x, yy + .01, z), 'wood_dark', { collide: false }); if (rim) void 0; }
  // Upright mast with crow's nests at given heights and yards [height, halfLength]
  function mast(x, y0, z, h, { nests = [], yards = [], yaw = 0, r = .5, tilt = [0, 0], sails = true } = {}) { const X = k => [x + tilt[0] * k, y0 + h * k, z + tilt[1] * k]; log([x, y0 - 1.5, z], X(1), r, { taper: .55 }); for (const n of nests) { const p = X((n[0] - y0) / h); nest(p[0], n[0], p[2], n[1] || 1.7); } for (const [hh, l] of yards) { const p = X((hh - y0) / h), c = Math.cos(yaw), s = Math.sin(yaw); log([p[0] - c * l, hh, p[2] + s * l], [p[0] + c * l, hh, p[2] - s * l], .34); if (sails) prop('sail', p[0] + c * .1, hh - .2, p[2], { yaw: yaw, w: l * 1.5, h: l * 1.1, seed: Math.floor(rand() * 9) + 1 }); } }

  function prop(name, x, yy, z, { yaw = rand() * 6.28, scale = 1, collide = false, ...o } = {}) { const p = G.art.prop(name, o); if (!p) return null; p.position.set(x, yy ?? gy(x, z), z); p.rotation.y = yaw; p.scale.setScalar(scale); root.add(p); if (collide) { p.updateMatrixWorld(true); p.traverse(m => { if (m.isMesh && !m.isInstancedMesh) { m.userData.surface ??= 'stone'; colliders.push(m); } }); } return p; }

  function bake(cell = 80) {
    const groups = new Map();
    for (const p of parts) { const c = p.geo.boundingSphere.center, k = [p.mat, p.collide, p.surface, p.hazard, p.bounce, p.oneWay, p.lens, Math.floor(c.x / cell), Math.floor(c.z / cell)].join('|'); (groups.get(k) || groups.set(k, []).get(k)).push(p); }
    for (const list of groups.values()) {
      const p = list[0], g = list.length > 1 ? mergeGeometries(list.map(q => q.geo)) : p.geo, m = new THREE.Mesh(g, p.lens ? G.art.material(p.mat, { through: 1 }) : G.art.material(p.mat));
      m.castShadow = p.shadow; m.receiveShadow = true; m.matrixAutoUpdate = false; Object.assign(m.userData, { surface: p.surface, hazard: p.hazard, bounce: p.bounce, oneWay: p.oneWay, mat: p.mat, camIgnore: p.oneWay || p.lens }); root.add(m); if (p.collide) colliders.push(m);
    }
  }
  return { util: { mergeGeometries: l => mergeGeometries(l.map(clean)) }, at, hull, hullParts, log, nest, mast, V, gong, chain, crumble, G, root, parts, colliders, movers, entities, cameraZones, pearls, updaters, obstacles, rafts, raft, rand, n3, add, y, gy, mesa, table, path, tube, arch, boulder, terrain, beam, planks, mover, entity, put, pearl, trail, hop, ringOf, prop, bake, radial, outlineOf, update: fn => updaters.push(fn), ears, on: (name, fn) => ears.push([name, fn]), zone: z => cameraZones.push(z) };
}
