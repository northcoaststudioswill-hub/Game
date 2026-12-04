// Sedimentary Reality — shape generators.
// Every generator returns world-space geometry already stratified (position /
// normal / aSed), ready to be merged into a few large batches per material.

import * as THREE from 'three';
import { TAU, clamp, lerp, keyed, makeRng, fbm3 } from '../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from './strata.js';

const V = () => new THREE.Vector3();

/** Flips triangle winding in place. */
function flipWinding(geo) {
  const a = geo.index.array;
  for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
  geo.computeVertexNormals();
}
/** Makes sure the average normal of an (almost) horizontal cap points up. */
function ensureUp(geo) {
  const n = geo.attributes.normal; let s = 0;
  for (let i = 0; i < n.count; i++) s += n.getY(i);
  if (s < 0) flipWinding(geo);
  return geo;
}

// ---------------------------------------------------------------- natural stone
/**
 * Free-standing rock mass: a lofted outline whose silhouette is then cut by its strata.
 * o: x, z, y0, height, radius, profile [[t, k]], sx, sz, yaw, lobes, lobeFreq, leanX, leanZ,
 *    rowH, segLen, amp, erosion, fracture, seed, row
 */
export function butte(strata, o) {
  const H = o.height, R = o.radius;
  const rng = makeRng(o.seed ?? 1), ph = rng() * 50;
  const rowH = o.rowH ?? 0.16;
  const nv = clamp(Math.ceil(H / rowH), 2, 220), nc = o.capRows ?? 4, nb = o.bottomRows ?? 0, total = nb + nv + nc;
  const nu = o.segs ?? clamp(Math.round(TAU * R * Math.max(o.sx ?? 1, o.sz ?? 1) / (o.segLen ?? 0.4)), 16, 200);
  const prof = o.profile ?? [[0, 1.14], [0.12, 1.0], [0.75, 0.88], [1, 0.76]];
  const sx = o.sx ?? 1, sz = o.sz ?? 1, cy = Math.cos(o.yaw ?? 0), sy = Math.sin(o.yaw ?? 0);
  const lob = o.lobes ?? 0.22, lobF = o.lobeFreq ?? 1.2, lobV = o.lobeV ?? 0.07;
  const leanX = o.leanX ?? 0, leanZ = o.leanZ ?? 0, capRise = o.capRise ?? 0.05 * R;
  const kTop = keyed(prof, 1), kBot = keyed(prof, 0);
  const g = gridSurface(nu, total, (u, v, p) => {
    const j = v * total - nb, th = u * TAU, c = Math.cos(th), s = Math.sin(th);
    let y, k;
    if (j < 0) { const t = 1 + j / nb; y = -capRise * Math.cos(t * Math.PI / 2); k = kBot * Math.sin(t * Math.PI / 2); }
    else if (j <= nv) { const t = j / nv; y = t * H; k = keyed(prof, t); }
    else { const t = (j - nv) / nc; y = H + capRise * Math.sin(t * Math.PI / 2); k = kTop * Math.cos(t * Math.PI / 2); }
    const nse = 1 + lob * 2 * (fbm3(c * lobF + ph, y * lobV, s * lobF - ph, 3) - 0.5);
    const r = R * k * nse, lx = r * c * sx, lz = r * s * sz;
    p.set(o.x + lx * cy + lz * sy + leanX * y, o.y0 + y, o.z - lx * sy + lz * cy + leanZ * y);
  }, { wrapU: true, flip: true });
  return stratify(g, strata, {
    row: o.row ?? ROW.STONE, amp: o.amp ?? 0.22, erosion: o.erosion ?? 0.07, erosionFreq: o.erosionFreq ?? 1.1,
    fracture: o.fracture ?? 0.1, minBed: o.minBed ?? rowH * 1.5, seed: o.seed ?? 1, coord: o.coord, fullH: o.fullH, mask: o.mask,
  });
}

/**
 * Tube swept along a path (arches, trunks, roots, beams).
 * o: path(t, out), radius(t, theta), nu, nv, ref (Vector3), twist(t), + stratify options
 */
export function sweep(strata, o) {
  const T = V(), N = V(), B = V(), c = V(), a = V(), b = V();
  const ref = o.ref ?? new THREE.Vector3(0, 0, 1);
  const nu = o.nu ?? 16, nv = o.nv ?? 24;
  const g = gridSurface(nu, nv, (u, v, p) => {
    o.path(v, c); o.path(Math.min(1, v + 0.01), a); o.path(Math.max(0, v - 0.01), b);
    T.subVectors(a, b).normalize();
    N.copy(ref).addScaledVector(T, -ref.dot(T));
    if (N.lengthSq() < 1e-4) N.set(1, 0, 0).addScaledVector(T, -T.x);
    N.normalize(); B.crossVectors(T, N);
    const th = u * TAU + (o.twist ? o.twist(v) : 0);
    const r = o.radius(v, u * TAU);
    p.copy(c).addScaledVector(N, Math.cos(th) * r).addScaledVector(B, Math.sin(th) * r);
  }, { wrapU: true });
  return stratify(g, strata, {
    row: o.row ?? ROW.STONE, amp: o.amp ?? 0.1, erosion: o.erosion ?? 0.03, erosionFreq: o.erosionFreq ?? 1.4,
    fracture: o.fracture ?? 0, minBed: o.minBed ?? 0, seed: o.seed ?? 1, coord: o.coord, axisFree: o.axisFree ?? true, mask: o.mask,
  });
}

/** Square-ish section for built beams: use as radius(t, th) => r * superSection(th, n). */
export const superSection = (th, n = 4) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), 1 / n);

// ---------------------------------------------------------------- built forms
/** Densifies a closed polygon and chamfers its corners so lit edges stay crisp but watertight. */
export function denseLoop(poly, maxSeg = 0.3, chamfer = 0.035) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n], pr = poly[(i + n - 1) % n];
    const ix = p[0] - pr[0], iz = p[1] - pr[1], il = Math.hypot(ix, iz) || 1;
    const ox = q[0] - p[0], oz = q[1] - p[1], ol = Math.hypot(ox, oz) || 1;
    const sharp = (ix * ox + iz * oz) / (il * ol) < 0.92 && chamfer > 0;
    const top = p[2];
    if (sharp) {
      const ch = Math.min(chamfer, il * 0.3, ol * 0.3);
      out.push([p[0] - ix / il * ch, p[1] - iz / il * ch, top], [p[0] + ox / ol * ch, p[1] + oz / ol * ch, top]);
    } else out.push([p[0], p[1], top]);
    const m = Math.max(1, Math.ceil(ol / maxSeg));
    for (let k = 1; k < m; k++) {
      const t = k / m;
      out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t), top !== undefined && q[2] !== undefined ? lerp(top, q[2], t) : top]);
    }
  }
  return out;
}

/**
 * Extruded outline: layered walls plus a cap.
 * o: outline [[x, z, top?]...] (closed), y0, y1 (default top), top(x, z) optional, rowH, row, amp, erosion, fracture,
 *    scale(v) optional taper about the centroid, cap ('fan' | false), capRow, capCoord, capLift, dense (false = use outline as is)
 */
export function prism(strata, o) {
  const pts = o.dense === false ? o.outline : denseLoop(o.outline, o.maxSeg ?? 0.3, o.chamfer ?? 0.035);
  const n = pts.length;
  let area = 0, cx = 0, cz = 0;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; cx += p[0]; cz += p[1]; }
  cx /= n; cz /= n;
  const topOf = (i) => (pts[i][2] !== undefined ? pts[i][2] : o.top ? o.top(pts[i][0], pts[i][1]) : o.y1);
  const tops = pts.map((_, i) => topOf(i));
  const maxH = Math.max(...tops) - o.y0, rowH = o.rowH ?? 0.1;
  const nv = clamp(Math.ceil(maxH / rowH), 1, 160);
  const scale = o.scale;
  const walls = gridSurface(n, nv, (u, v, p) => {
    const i = Math.round(u * n) % n, k = scale ? scale(v) : 1;
    p.set(cx + (pts[i][0] - cx) * k, lerp(o.y0, tops[i], v), cz + (pts[i][1] - cz) * k);
  }, { wrapU: true, flip: area > 0 });
  const so = {
    row: o.row ?? ROW.ARCH, amp: o.amp ?? 0.035, erosion: o.erosion ?? 0.02, erosionFreq: o.erosionFreq ?? 2.2,
    fracture: o.fracture ?? 0, minBed: o.minBed ?? rowH * 1.2, seed: o.seed ?? 1, coord: o.coord, fullH: o.fullH,
  };
  stratify(walls, strata, so);
  if (o.cap === false) return walls;
  const kTop = scale ? scale(1) : 1, rings = o.capRings ?? 2, lift = o.capLift ?? 0;
  let cTop = 0; for (const t of tops) cTop += t; cTop = cTop / n + lift;
  const wp = walls.attributes.position, base = nv * n;       // top row of the displaced wall, so the cap meets it exactly
  const cap = gridSurface(n, rings, (u, v, p) => {
    const i = Math.round(u * n) % n;
    const x = wp.getX(base + i), z = wp.getZ(base + i);
    p.set(lerp(x, cx, v), lerp(tops[i], cTop, v), lerp(z, cz, v));
  }, { wrapU: true });
  stratify(cap, strata, { row: o.capRow ?? so.row, amp: 0, erosion: 0, coord: o.capCoord ?? o.coord });
  ensureUp(cap);
  void kTop;
  return mergeSed([walls, cap]);
}

/** Rectangle outline helper (centre, half sizes, yaw). */
export function rect(x, z, hx, hz, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([lx, lz]) => [x + lx * c + lz * s, z - lx * s + lz * c]);
}
/** Circle / ellipse outline helper. */
export function circle(x, z, r, n = 0, rz = r) {
  n = n || clamp(Math.round(TAU * r / 0.3), 12, 160);
  const out = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([x + Math.cos(a) * r, z + Math.sin(a) * rz]); }
  return out;
}

/**
 * Wall following a path, with a varying (ruined) top.
 * o: path [[x, z]...] dense, thickness, y0, top(s 0..1, x, z), + prism options
 */
export function wallStrip(strata, o) {
  const P = o.path, n = P.length, half = o.thickness / 2;
  const L = [], R = [], tops = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const t = o.top(i / (n - 1), P[i][0], P[i][1]);
    L.push([P[i][0] - tz * half, P[i][1] + tx * half, t]); R.push([P[i][0] + tz * half, P[i][1] - tx * half, t]);
    tops.push(t);
  }
  const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2]];
  const loop = [...L, mid(L[n - 1], R[n - 1], 0.33), mid(L[n - 1], R[n - 1], 0.66), ...R.slice().reverse(), mid(R[0], L[0], 0.33), mid(R[0], L[0], 0.66)];
  const walls = prism(strata, { ...o, outline: loop, dense: false, cap: false });
  // cap strip between the displaced left and right top edges
  const nvRows = walls.attributes.position.count / loop.length - 1;
  const wp = walls.attributes.position, base = nvRows * loop.length;
  const cap = gridSurface(n - 1, 2, (u, v, p) => {
    const i = Math.round(u * (n - 1)), li = base + i, ri = base + (n + 2) + (n - 1 - i);
    p.set(lerp(wp.getX(li), wp.getX(ri), v), tops[i] + (v === 0.5 ? (o.capLift ?? 0.0) : 0), lerp(wp.getZ(li), wp.getZ(ri), v));
  });
  stratify(cap, strata, { row: o.row ?? ROW.ARCH, amp: 0, erosion: 0, coord: o.coord });
  ensureUp(cap);
  return mergeSed([walls, cap]);
}

/** Polyline helpers for wall paths. */
export function line(ax, az, bx, bz, seg = 0.3) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / seg)), out = [];
  for (let i = 0; i <= n; i++) out.push([lerp(ax, bx, i / n), lerp(az, bz, i / n)]);
  return out;
}
export function arc(x, z, r, a0, a1, seg = 0.3) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / seg)), out = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); out.push([x + Math.sin(a) * r, z + Math.cos(a) * r]); }   // angle measured like atan2(dx, dz)
  return out;
}

/**
 * Surface of revolution (domes, drums, bowls). profile(v) -> [radius, y]. inside = normals face the axis.
 */
export function revolve(strata, o) {
  const nu = o.nu ?? 72, nv = o.nv ?? 32, tmp = [0, 0];
  const g = gridSurface(nu, nv, (u, v, p) => {
    const th = u * TAU, [r, y] = o.profile(v, tmp);
    p.set(o.x + Math.cos(th) * r, y, o.z + Math.sin(th) * r);
  }, { wrapU: true, flip: !o.inside });
  return stratify(g, strata, {
    row: o.row ?? ROW.ARCH, amp: o.amp ?? 0.05, erosion: o.erosion ?? 0.015, erosionFreq: o.erosionFreq ?? 2.2,
    minBed: o.minBed ?? 0, seed: o.seed ?? 1, coord: o.coord, fullH: o.fullH ?? true,
  });
}

/** Flat disc / annulus with radial banding (floors, inlays). */
export function disc(strata, o) {
  const nu = o.nu ?? clamp(Math.round(TAU * o.r / 0.35), 16, 128), r0 = o.r0 ?? 0;
  const g = gridSurface(nu, o.rings ?? 3, (u, v, p) => {
    const th = u * TAU, r = lerp(o.r, r0, v);
    p.set(o.x + Math.cos(th) * r, o.y, o.z + Math.sin(th) * r);
  }, { wrapU: true });
  stratify(g, strata, { row: o.row ?? ROW.FLOOR, amp: 0, erosion: 0, coord: o.coord ?? ((p) => Math.hypot(p.x - o.x, p.z - o.z) + (o.offset ?? 0)) });
  return ensureUp(g);
}

export { mergeSed };
