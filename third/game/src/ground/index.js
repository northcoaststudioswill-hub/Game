// The plain itself: a floor you can write to. Heights are exact polygons, not a grid, so what you see is what you stand on. Owned by Juno.
// Height at a point = gentle relief from the level + the offset of the NEWEST shape that covers it. Pillars are flat pieces lifted, pits are bowls you can skate.
import * as THREE from 'three';
import Delaunator from './delaunay.js';
import { TUNE as T, pillarHeight, pitDepth } from '../player/metrics.js';
const TILE = 96, GRID = 6, CELL = 16, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = k => 1 - (1 - k) ** 3;
export const areaOf = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j].x + p[i].x) * (p[j].z - p[i].z); return a / 2; };
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; };
const segDist = (a, b, x, z) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l ? clamp(((x - a.x) * dx + (z - a.z) * dz) / l, 0, 1) : 0; return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
export const edgeDist = (p, x, z) => { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) d = Math.min(d, segDist(p[j], p[i], x, z)); return d; };
// even spacing, no hairpins: the outline everything else is built from
export function tidy(poly, gap = .8) {
  const q = []; let l = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; l += Math.hypot(b.x - a.x, b.z - a.z); } const n = Math.max(10, Math.round(l / gap)), s = l / n; let need = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], d = Math.hypot(b.x - a.x, b.z - a.z); while (need < d - 1e-6 && q.length < n) { const t = need / d; q.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }); need += s; } need -= d; }
  for (let k = 0; k < 2; k++) { const o = q.map(p => ({ ...p })); for (let i = 0; i < q.length; i++) { const a = o[(i + q.length - 1) % q.length], b = o[(i + 1) % q.length]; q[i].x = o[i].x * .5 + (a.x + b.x) * .25; q[i].z = o[i].z * .5 + (a.z + b.z) * .25; } } if (areaOf(q) < 0) q.reverse(); return q;
}
export default function create(G) {
  const group = new THREE.Group(), tiles = new Map(), cells = new Map(); let shapes = [], order = 0, level = null, B = 480; group.name = 'ground'; G.scene.add(group);
  const base = (x, z) => level?.base?.(x, z) || 0, key = (x, z) => (Math.floor(x / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512, mat = (n, alt) => (G.art.has?.(n) === false ? G.art.material(alt) : G.art.material(n));
  // same maths as above on flat arrays: this is asked thousands of times when a shape is built
  function hit(s, x, z) { const X = s.px, Z = s.pz, n = X.length; let c = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((Z[i] > z) !== (Z[j] > z) && x < (X[j] - X[i]) * (z - Z[i]) / (Z[j] - Z[i]) + X[i]) c = !c; return c; }
  function rim(s, x, z) { const X = s.px, Z = s.pz, n = X.length; let d = 1e9; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = X[j], az = Z[j], dx = X[i] - ax, dz = Z[i] - az, l = dx * dx + dz * dz; let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - dx * t, ez = z - az - dz * t, q = ex * ex + ez * ez; if (q < d) d = q; } return Math.sqrt(d); }
  const solid = s => s.kind !== 'loose', hits = (s, x, z) => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && hit(s, x, z);
  function top(x, z, below = Infinity) { const c = cells.get(key(x, z)); if (!c) return null; for (let i = c.length - 1; i >= 0; i--) { const s = c[i]; if (s.order < below && solid(s) && hits(s, x, z)) return s; } return null; }
  const bowl = (s, x, z) => { const e = Math.min(1, rim(s, x, z) / s.w); return s.target * (1 - (1 - e) ** 2); };
  const offOf = (s, x, z) => !s ? 0 : s.kind === 'pit' ? s.base - bowl(s, x, z) * s.k : s.base + s.h;
  const height = (x, z) => base(x, z) + offOf(top(x, z), x, z);
  const n0 = new THREE.Vector3();
  function normal(x, z, out = new THREE.Vector3()) { const s = top(x, z), e = .3, f = (a, b) => { const q = top(a, b); return q === s ? base(a, b) + offOf(s, a, b) : null; }, h = f(x, z), g = (dx, dz) => { const a = f(x + dx, z + dz), b = f(x - dx, z - dz); return a !== null && b !== null ? (a - b) / (2 * e) : a !== null ? (a - h) / e : b !== null ? (h - b) / e : 0; }; return out.set(-g(e, 0), 1, -g(0, e)).normalize(); }

  // ---- building the pictures -------------------------------------------------------------------------------------------
  // Points in, triangles out; `keep(x,z)` says which side of every outline we are on, so holes and overlaps come for free.
  function mesh2d(pts, keep) { const n = pts.length / 2; if (n < 3) return []; const d = new Delaunator(pts), t = d.triangles, out = []; for (let i = 0; i < t.length; i += 3) { const a = t[i], b = t[i + 1], c = t[i + 2], x = (pts[a * 2] + pts[b * 2] + pts[c * 2]) / 3, z = (pts[a * 2 + 1] + pts[b * 2 + 1] + pts[c * 2 + 1]) / 3; if (keep(x, z)) { const cr = (pts[b * 2] - pts[a * 2]) * (pts[c * 2 + 1] - pts[a * 2 + 1]) - (pts[c * 2] - pts[a * 2]) * (pts[b * 2 + 1] - pts[a * 2 + 1]); cr > 0 ? out.push(a, c, b) : out.push(a, b, c); } } return out; }
  const cross = (a, b, c, d) => { const rx = b.x - a.x, rz = b.z - a.z, sx = d.x - c.x, sz = d.z - c.z, k = rx * sz - rz * sx; if (Math.abs(k) < 1e-9) return null; const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / k, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / k; return t > 0 && t < 1 && u > 0 && u < 1 ? { x: a.x + rx * t, z: a.z + rz * t } : null; };
  const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  function outlinePts(list, ok, pts) { // outline points of these shapes plus every place where two outlines cross
    for (const s of list) for (const p of s.poly) if (ok(p.x, p.z)) pts.push(p.x, p.z);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (!overlap(a, b)) continue; for (let m = 0; m < a.poly.length; m++) { const p = a.poly[m], q = a.poly[(m + 1) % a.poly.length]; if (Math.max(p.x, q.x) < b.x0 || Math.min(p.x, q.x) > b.x1 || Math.max(p.z, q.z) < b.z0 || Math.min(p.z, q.z) > b.z1) continue; for (let n = 0; n < b.poly.length; n++) { const c = cross(p, q, b.poly[n], b.poly[(n + 1) % b.poly.length]); if (c && ok(c.x, c.z)) pts.push(c.x, c.z); } } }
  }
  function geometry(pts, idx, y, extra) { const n = pts.length / 2, p = new Float32Array(n * 3), uv = new Float32Array(n * 2), ed = new Float32Array(n); for (let i = 0; i < n; i++) { const x = pts[i * 2], z = pts[i * 2 + 1]; p[i * 3] = x; p[i * 3 + 1] = y(x, z); p[i * 3 + 2] = z; uv[i * 2] = x; uv[i * 2 + 1] = z; ed[i] = extra ? extra(x, z) : 6; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('edge', new THREE.BufferAttribute(ed, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  function tileGeo(tx, tz, extra) {
    const x0 = tx * TILE, z0 = tz * TILE, x1 = x0 + TILE, z1 = z0 + TILE, box = { x0, z0, x1, z1 }, list = shapes.filter(s => (solid(s) || s === extra) && overlap(s, box)), pts = [], within = (x, z) => x > x0 + .01 && x < x1 - .01 && z > z0 + .01 && z < z1 - .01;
    for (let i = 0; i <= TILE / GRID; i++) for (let j = 0; j <= TILE / GRID; j++) { const x = x0 + i * GRID, z = z0 + j * GRID, onRim = i === 0 || j === 0 || i === TILE / GRID || j === TILE / GRID; if (onRim || list.every(s => x < s.x0 - 1 || x > s.x1 + 1 || z < s.z0 - 1 || z > s.z1 + 1 || rim(s, x, z) > .7)) pts.push(x, z); }
    if (list.length) { outlinePts(list, within, pts); const c = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]; for (const s of list) for (let m = 0; m < s.poly.length; m++) { const p = s.poly[m], q = s.poly[(m + 1) % s.poly.length]; for (const [a, b, d, e] of c) { const h = cross(p, q, { x: a, z: b }, { x: d, z: e }); if (h) pts.push(h.x, h.z); } } }
    const g = geometry(pts, mesh2d(pts, list.length ? (x, z) => !list.some(s => hits(s, x, z)) : () => true), base, list.length ? (x, z) => { let d = 6; for (const s of list) if (x > s.x0 - 6 && x < s.x1 + 6 && z > s.z0 - 6 && z < s.z1 + 6) d = Math.min(d, rim(s, x, z)); return d; } : null);
    const nn = g.attributes.normal, e = .8; for (let i = 0; i < nn.count; i++) { const x = pts[i * 2], z = pts[i * 2 + 1]; n0.set(-(base(x + e, z) - base(x - e, z)) / (2 * e), 1, -(base(x, z + e) - base(x, z - e)) / (2 * e)).normalize(); nn.setXYZ(i, n0.x, n0.y, n0.z); } return g;
  }
  function buildTile(tx, tz, g = tileGeo(tx, tz)) {
    const k = tx + ',' + tz; let m = tiles.get(k); if (m) { m.geometry.dispose(); m.geometry = g; } else { m = new THREE.Mesh(g, mat('crust', 'salt')); m.receiveShadow = true; m.castShadow = true; m.name = 'crust'; group.add(m); tiles.set(k, m); } g.computeBoundingSphere();
  }
  function disposeMesh(s) { if (!s.mesh) return; group.remove(s.node); s.mesh.cap?.geometry.dispose(); s.mesh.wall?.geometry.dispose(); s.mesh = null; s.node = null; }
  function buildShape(s) {
    disposeMesh(s); const node = s.node = new THREE.Group(), later = shapes.filter(o => o !== s && solid(o) && o.order > s.order && overlap(o, s)), mine = (x, z) => hits(s, x, z) && !later.some(o => hits(o, x, z)), pts = [], pit = s.kind === 'pit', loose = s.kind === 'loose', full = { ...s, k: 1, h: s.target }, y0 = pit ? base(s.centre.x, s.centre.z) + s.base : 0, step = pit ? clamp(s.r * .17, .85, 3) : clamp(s.r * .3, 2, 6);
    const own = (x, z) => base(x, z) + (loose ? offOf(top(x, z), x, z) + .03 : offOf(full, x, z));
    if (loose) for (const p of s.poly) pts.push(p.x, p.z); else outlinePts([s, ...later], (x, z) => rim(s, x, z) < 1e-3 || (hits(s, x, z)), pts);
    for (let x = s.x0 + step / 2; x < s.x1; x += step) for (let z = s.z0 + step / 2; z < s.z1; z += step) { const jx = x + Math.sin(z * 7.1) * step * .12, jz = z + Math.sin(x * 5.3) * step * .12; if (hits(s, jx, jz) && rim(s, jx, jz) > .55 && later.every(o => rim(o, jx, jz) > .55)) pts.push(jx, jz); }
    const cap = new THREE.Mesh(geometry(pts, mesh2d(pts, loose ? (x, z) => hits(s, x, z) : mine), (x, z) => own(x, z) - y0, (x, z) => Math.min(6, rim(s, x, z))), loose ? mat('loose', 'red') : pit ? mat('pit', 'salt') : mat('crust', 'salt')); cap.receiveShadow = true; cap.castShadow = !loose; cap.name = s.kind; node.add(cap); let wall = null;
    if (!loose) { // one wall along my outline wherever my edge and the ground outside differ
      const P = [], U = [], I = [], n = s.poly.length; let u = 0; for (let i = 0; i < n; i++) { const a = s.poly[i], b = s.poly[(i + 1) % n], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; const sg = hit(s, mx + nx * .05, mz + nz * .05) ? -1 : 1; if (later.some(o => hits(o, mx, mz))) { u += l; continue; }
        const out = top(mx + nx * sg * .08, mz + nz * sg * .08), oa = base(a.x, a.z) + finalOff(out, a.x + nx * sg * .08, a.z + nz * sg * .08), ob = base(b.x, b.z) + finalOff(out, b.x + nx * sg * .08, b.z + nz * sg * .08), ia = own(a.x, a.z), ib = own(b.x, b.z); if (Math.abs(ia - oa) < .04 && Math.abs(ib - ob) < .04) { u += l; continue; }
        const up = ia + ib > oa + ob, ta = up ? ia : oa, tb = up ? ib : ob, la = (up ? oa : ia) - .5, lb = (up ? ob : ib) - .5, v = P.length / 3; P.push(a.x, ta - y0, a.z, b.x, tb - y0, b.z, a.x, la - y0, a.z, b.x, lb - y0, b.z); U.push(u, 0, u + l, 0, u, ta - la, u + l, tb - lb); const face = (up ? sg : -sg) > 0; face ? I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2) : I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); u += l; }
      if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); wall = new THREE.Mesh(g, mat('flesh', 'red')); wall.castShadow = wall.receiveShadow = true; wall.name = 'flesh'; node.add(wall); } }
    node.position.y = y0; s.mesh = { cap, wall }; s.y0 = y0; group.add(node); pose(s);
  }
  const finalOff = (s, x, z) => !s ? 0 : s.kind === 'pit' ? s.base - bowl(s, x, z) : s.base + s.target;
  function pose(s) { if (!s.node) return; if (s.kind === 'pit') s.node.scale.y = Math.max(.001, s.k); else if (s.kind === 'pillar') s.node.position.y = s.y0 + s.h - s.target; }

  // ---- writing ----------------------------------------------------------------------------------------------------------
  function make(poly, o = {}) {
    const p = tidy(poly), area = Math.abs(areaOf(p)); let cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { cx += q.x; cz += q.z; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); } cx /= p.length; cz /= p.length; if (!inside(p, cx, cz)) { let bd = -1; for (let i = 0; i < 60; i++) { const x = x0 + (x1 - x0) * (i % 8 + .5) / 8, z = z0 + (z1 - z0) * (Math.floor(i / 8) + .5) / 8; if (inside(p, x, z)) { const d = edgeDist(p, x, z); if (d > bd) { bd = d; cx = x; cz = z; } } } }
    const s = { id: ++order, order, poly: p, px: Float64Array.from(p, q => q.x), pz: Float64Array.from(p, q => q.z), area, r: Math.sqrt(area / Math.PI), centre: { x: cx, z: cz }, x0, x1, z0, z1, kind: 'loose', k: 0, h: 0, target: 0, base: 0, w: 1, age: 0, speed: o.speed ?? 14, by: o.by || 'ansa', rate: 0, ...o }; shapes.push(s); for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) for (let z = Math.floor(z0 / CELL); z <= Math.floor(z1 / CELL); z++) { const k = (x + 512) * 1024 + z + 512; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(s); } return s;
  }
  function settle(s) { // cut the floor and rebuild every neighbour whose rim changed
    const t0 = performance.now(); shapes.sort((a, b) => a.order - b.order); buildShape(s); for (const o of shapes) if (o !== s && solid(o) && o.x0 < s.x1 + .5 && o.x1 > s.x0 - .5 && o.z0 < s.z1 + .5 && o.z1 > s.z0 - .5) buildShape(o); for (let x = Math.floor((s.x0 - .1) / TILE); x <= Math.floor((s.x1 + .1) / TILE); x++) for (let z = Math.floor((s.z0 - .1) / TILE); z <= Math.floor((s.z1 + .1) / TILE); z++) if (tiles.has(x + ',' + z)) { const p = s.pre?.get(x + ',' + z); buildTile(x, z, p && p.v === W.version ? p.g : undefined); } s.pre = null; W.lastBuild = performance.now() - t0; W.version++; G.art.shape?.(s);
  }
  const setKind = (s, kind, target, time) => { const c = s.centre, under = top(c.x, c.z); s.base = offOf(under, c.x, c.z); s.kind = kind; s.target = target; s.time = time; s.k = 0; s.h = 0; s.age = 0; let deep = 0; for (let i = 0; i < 40; i++) { const x = s.x0 + (s.x1 - s.x0) * ((i * .618) % 1), z = s.z0 + (s.z1 - s.z0) * ((i * .381) % 1); if (hit(s, x, z)) deep = Math.max(deep, rim(s, x, z)); } s.w = Math.max(.5, Math.min(target * 1.45, Math.max(deep, rim(s, c.x, c.z)))); if (kind === 'pit') s.target = Math.min(target, s.w * .95); settle(s); return s; };
  const W = {
    group, version: 0, lastBuild: 0, get shapes() { return shapes; }, height, normal, base, top, offset: (x, z) => offOf(top(x, z), x, z), inside, edgeDist,
    surface(x, z) { const s = top(x, z); return s?.kind === 'pit' ? 'pit' : 'salt'; }, cutable(x, z) { if (Math.abs(x) > B || Math.abs(z) > B) return false; for (const p of level?.uncut || []) if (inside(p, x, z)) return false; return true; },
    // speed at which the ground under this point is moving up (m/s)
    rise(x, z) { const s = top(x, z); return s?.kind === 'pillar' ? s.rate : 0; },
    loose(poly, o) { const s = make(poly, o); buildShape(s); G.art.shape?.(s); return s; },
    raise(poly, h, time = T.riseTime) { const s = poly.poly ? poly : make(poly); return setKind(s, 'pillar', h, time); }, drop(poly, d, time = T.dropTime) { const s = poly.poly ? poly : make(poly); return setKind(s, 'pit', d, time); },
    remove(s) { shapes = shapes.filter(o => o !== s); for (const c of cells.values()) { const i = c.indexOf(s); if (i >= 0) c.splice(i, 1); } disposeMesh(s); W.version++; },
    raycast(o, dir, max = 60) { const l = dir.length(); if (l < 1e-6) return null; if (Math.abs(l - 1) > 1e-4) dir = dir.clone().divideScalar(l); let p = 0; for (let t = .4; t <= max; t += .4) { const x = o.x + dir.x * t, y = o.y + dir.y * t, z = o.z + dir.z * t, h = height(x, z); if (y < h) { let a = p, b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; o.y + dir.y * m < height(o.x + dir.x * m, o.z + dir.z * m) ? b = m : a = m; } const q = new THREE.Vector3(o.x + dir.x * a, o.y + dir.y * a, o.z + dir.z * a); return { distance: a, point: q, normal: normal(q.x, q.z), shape: top(q.x, q.z) }; } p = t; } return null; },
    save() { return shapes.filter(solid).map(s => ({ p: s.poly.map(q => [+q.x.toFixed(2), +q.z.toFixed(2)]), k: s.kind, t: +s.target.toFixed(2), b: +s.base.toFixed(2) })); },
    load(list) { for (const d of list || []) { const s = make(d.p.map(q => ({ x: q[0], z: q[1] }))); setKind(s, d.k, d.t, 1); s.base = d.b; s.k = 1; s.h = s.target; s.rate = 0; } for (const s of shapes) { buildShape(s); } },
    levelStart(l) { level = l; B = Math.max(480, (l.bounds || 450) + 60); shapes.forEach(disposeMesh); shapes = []; cells.clear(); order = 0; for (const m of tiles.values()) { group.remove(m); m.geometry.dispose(); } tiles.clear(); const n = Math.ceil(B / TILE); for (let x = -n; x < n; x++) for (let z = -n; z < n; z++) buildTile(x, z); },
    step(dt) {
      for (const s of shapes) { s.age += dt; if (s.kind === 'loose') { s.k = clamp(s.age / T.loose, 0, 1); prepare(s); if (s.age >= T.loose) resolve(s); } else if (s.k < 1) { const was = s.h; s.k0 = clamp(s.age / s.time, 0, 1); if (s.kind === 'pillar') { s.k = s.k0; s.h = s.target * ease(s.k0); s.rate = s.k0 < 1 ? (s.h - was) / dt : 0; } else { s.k = ease(s.k0); if (s.k0 >= 1) s.k = 1; } pose(s); if (s.k >= 1) { s.rate = 0; G.art.shape?.(s); } } }
    },
  };
  // one tile per slice while it trembles, so the moment it goes costs almost nothing
  function prepare(s) { if (!s.pre) { s.pre = new Map(); s.todo = []; for (let x = Math.floor((s.x0 - .1) / TILE); x <= Math.floor((s.x1 + .1) / TILE); x++) for (let z = Math.floor((s.z0 - .1) / TILE); z <= Math.floor((s.z1 + .1) / TILE); z++) if (tiles.has(x + ',' + z)) s.todo.push([x, z]); return; } const t = s.todo.pop(); if (t) s.pre.set(t.join(), { v: W.version, g: tileGeo(t[0], t[1], s) }); }
  function resolve(s) {
    const P = G.player.pos, on = s.on ?? (hits(s, P.x, P.z) && P.y - height(P.x, P.z) < 3.2), info = { shape: s, on, caught: [], centre: s.centre, area: s.area, poly: s.poly }; if (on) { const h = pillarHeight(s.area, s.speed); setKind(s, 'pillar', h, T.riseTime * (.7 + h / 26)); info.h = h; G.events.emit('loop:up', info); } else { const d = pitDepth(s.area); setKind(s, 'pit', d, T.dropTime); info.h = -s.target; G.events.emit('loop:down', info); }
  }
  return W;
}
