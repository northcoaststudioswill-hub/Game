// The Way-House's floor: paving laid as a picture of the Low Country, at one to thirty, the way the country lies. The
// beds of colour in the stones follow the country's own heights, so they lie in it as contours; the roads are let into
// it in teal; and where the five places are there is a little of each: rows of jars no longer than a hand, a town in a
// bowl of water, a kiln up the side of a hill, and north of a line, slabs with nothing on them.
//
// Here only the still parts are made (and the small wares). What lights up, fills and drains is fx.js.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, noise2 } from '../../../core/math.js';
import { ROW } from '../../../world/strata.js';
import { roadLine } from '../../height.js';
import { ROADS, TABLE, lineZ } from '../../plan.js';
import { C, FY, K, floorR, relief, mapX, mapZ, unX, unZ, onPage, COUNTRY, RINGS, BOWL, KNOLL, HEARTH } from './plan.js';
import { bedOf } from './roof.js';

/** The paving, on the height y(x, z); its beds from the country's, heightAt(X, Z). A generator: a few rings at a time. */
export function* floorTiles(strata, y, heightAt) {
  const pale = bedOf(strata, ROW.FLOOR, 'bone'), cream = bedOf(strata, ROW.FLOOR, 'cream');
  const pos = [], sed = [], idx = [], r = makeRng(8400);
  const country = (x, z) => {
    if (x < COUNTRY.x0 || x > COUNTRY.x1 || z < COUNTRY.z0 || z > COUNTRY.z1) return null;
    // (eased over a few metres: at this size a mason would not have cut every dune)
    let h = 0; for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) h += heightAt(clamp(unX(x) + a, TABLE.x0 + 1, TABLE.x1 - 1), clamp(unZ(z) + b, TABLE.z0 + 1, TABLE.z1 - 1)) / 5;
    return h;
  };
  // what they are bedded in, seen only down the joints
  { const NU = 72, NV = 16, o = bedOf(strata, ROW.FLOOR, 'sand', 1); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = i / NU * TAU, q = lerp(HEARTH.kerb - 0.2, floorR(a) - 0.12, j / NV), x = C.x + Math.cos(a) * q, z = C.z + Math.sin(a) * q; pos.push(x, y(x, z) - 0.06, z); sed.push(o, 0.12, 0); if (i && j) { const b = j * (NU + 1) + i; idx.push(b - NU - 2, b - NU - 1, b, b - NU - 2, b, b - 1); } } }
  // rings of tiles from the hearth's kerb out to the drip of the brim
  const RI = [HEARTH.kerb - 0.06]; while (RI[RI.length - 1] < 12.6) RI.push(RI[RI.length - 1] + (RI.length % 3 === 0 ? 0.5 : 0.64));
  for (let k = 0; k + 1 < RI.length; k++) {
    if (k % 4 === 3) yield;
    const a = RI[k], b = RI[k + 1], n = Math.max(8, Math.round(TAU * (a + b) / 2 / 0.86)), off = (k * 0.37) % 1;
    for (let i = 0; i < n; i++) {
      const a0 = (i + off) / n * TAU, a1 = (i + 1 + off) / n * TAU, am = (a0 + a1) / 2, R = Math.min(floorR(a0), floorR(a1), floorR(am));
      if (a + 0.12 > R) continue;
      const rb = Math.min(b, R), rm = (a + rb) / 2, g = 0.008, tilt = r.range(-0.006, 0.006), dy = r.range(-0.005, 0.006), base = pos.length / 3;
      const mx = C.x + Math.cos(am) * rm, mz = C.z + Math.sin(am) * rm, page = onPage(mx, mz), edge = country(mx, mz) === null;
      for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) {
        const E = p === 0 || p === 3 || q === 0 || q === 3, u = [0, 0.05, 0.95, 1][p], v = [0, 0.06, 0.94, 1][q];
        const rr = lerp(a + g, rb - g, v), an = lerp(a0 + g / rr, a1 - g / rr, u), x = C.x + Math.cos(an) * rr, z = C.z + Math.sin(an) * rr, h = country(x, z);
        pos.push(x, y(x, z) + dy + (u - 0.5) * tilt - (E ? 0.034 : 0), z);
        const co = page ? pale + 0.015 * Math.sin(i * 7 + k) : edge || h === null ? cream + (k % 4 === 0 ? 0.9 : 0) + 0.03 * Math.sin(i * 3.1) : (h + 90) * 0.2 - 0.1;
        sed.push(co, E ? 0.32 : 0.8 + 0.06 * Math.sin(i * 2.7 + k), 0);
      }
      for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) { const o = base + q * 4 + p; idx.push(o, o + 1, o + 5, o, o + 5, o + 4); }
    }
  }
  yield; return sedGeo(pos, sed, idx);
}
function sedGeo(pos, sed, idx) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.computeVertexNormals();
  { const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getY(i); if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } }
  return g;
}

/** A road's line on the floor, from its end nearest the hearth out: [[x, z, metres]...]; `long` runs in to the hearth's
 *  kerb and the four that leave the house start at it. */
export function floorLine(id) {
  const P = roadLine(id).map((q) => [mapX(q.x), mapZ(q.z)]);
  if (id === 'long') P.reverse();
  if (['long', 'kiln', 'rows', 'town', 'blank'].includes(id)) { const [x, z] = P[0], d = Math.hypot(x - C.x, z - C.z) || 1; P.unshift([C.x + (x - C.x) / d * 0.2, C.z + (z - C.z) / d * 0.2]); }
  // out from under the kerb, evenly
  const out = []; let s = 0;
  for (let i = 0; i < P.length; i++) {
    const [x, z] = P[i]; if (i) { const [ax, az] = P[i - 1], L = Math.hypot(x - ax, z - az), n = Math.max(1, Math.ceil(L / 0.22)); for (let k = 1; k <= n; k++) out.push([lerp(ax, x, k / n), lerp(az, z, k / n), s + L * k / n]); s += L; } else out.push([x, z, 0]);
  }
  return out.filter(([x, z]) => Math.hypot(x - C.x, z - C.z) > HEARTH.kerb - 0.02);
}
/** A strip along a line [[x, z, s]...], w half wide, lifted dy off the floor. at(x, z) its height. */
export function strip(line, w, at, dy) {
  const pos = [], uv = [], idx = [];
  line.forEach(([x, z, s], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    for (const k of [-1, 1]) { const px = x - dz / l * w * k, pz = z + dx / l * w * k; pos.push(px, at(px, pz) + dy, pz); uv.push(s, k); }
    if (i) { const o = i * 2; idx.push(o - 2, o - 1, o, o - 1, o + 1, o); }
  });
  return { pos, uv, idx };
}
/** The roads and the places' rings, let into the paving. */
export function inlays(strata, y) {
  const teal = bedOf(strata, ROW.FLOOR, 'turquoise'), red = bedOf(strata, ROW.FLOOR, 'terracotta'), pos = [], sed = [], idx = [];
  const put = (S, c) => { const b = pos.length / 3; pos.push(...S.pos); for (let i = 0; i < S.pos.length / 3; i++) sed.push(c, 0.85, 0); for (const i of S.idx) idx.push(i + b); };
  for (const R of ROADS) put(strip(floorLine(R.id), R.id === 'long' || R.id === 'kiln' ? 0.085 : R.hw > 1.5 ? 0.065 : 0.045, y, 0.017), teal);
  for (const id in RINGS) put(strip(ringLine(RINGS[id]), 0.032, y, 0.014), red);
  { // the last line, cut across the floor
    const L = []; for (let X = 590; X <= 836; X += 6) L.push([mapX(X), mapZ(lineZ(X)), 0]); put(strip(L, 0.02, y, 0.016), bedOf(strata, ROW.FLOOR, 'terracotta', 1)); }
  return sedGeo(pos, sed, idx);
}
export const ringLine = (R, n = 56) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU - Math.PI / 2; return [R.x + Math.cos(a) * R.r, R.z + Math.sin(a) * R.r, i / n]; });

/** The floor again, plainly, a hair over the paving: what the hearth's light falls on after dark. */
export function floorSheet(y) {
  const NU = 60, NV = 16, pos = [], idx = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = i / NU * TAU, q = lerp(HEARTH.kerb, floorR(a) - 0.4, j / NV), x = C.x + Math.cos(a) * q, z = C.z + Math.sin(a) * q; pos.push(x, y(x, z) + 0.012, z); if (i && j) { const b = j * (NU + 1) + i; idx.push(b - NU - 2, b - NU - 1, b, b - NU - 2, b, b - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(200) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

// ------------------------------------------------------------------ the small things that stand on it
/** Where the small jars stand: [x, z, k 0..1 (the order they are lit in)]. */
export const JARS = (() => {
  const out = [], R = RINGS.rows, rows = 6; for (let j = 0; j < rows; j++) for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.25 + (j % 2) * 0.05, v = (j - 2.5) * 0.31; if (Math.hypot(u, v) > R.r - 0.2) continue; const c = Math.cos(0.22), s = Math.sin(0.22); out.push([R.x + u * c - v * s, R.z + u * s + v * c, (j + (i + 0.5) / 9) / rows]); }
  return out;
})();
/** The town's houses: [x, z, half length, half width, wall, turn]. */
export const HOUSES = (() => {
  const r = makeRng(8451), out = [];
  for (const [ring, n, h] of [[0.32, 3, 0.15], [0.72, 7, 0.12], [1.08, 9, 0.1]]) for (let i = 0; i < n; i++) { const a = (i + r.range(-0.14, 0.14)) / n * TAU + ring * 3, d = ring + r.range(-0.05, 0.05); out.push([BOWL.x + Math.cos(a) * d, BOWL.z + Math.sin(a) * d, r.range(0.085, 0.13), r.range(0.06, 0.085), h * r.range(0.8, 1.25), -a + r.range(-0.2, 0.2) + (r() < 0.3 ? Math.PI / 2 : 0)]); }
  return out;
})();
/** The kiln's chambers, foot to brow: [x, z, r, turn]. */
export const CHAMBERS = Array.from({ length: 9 }, (_, i) => { const t = 0.03 + i / 8 * 0.94; return [lerp(KNOLL.ax, KNOLL.bx, t), lerp(KNOLL.az, KNOLL.bz, t), lerp(0.13, 0.2, t), Math.atan2(KNOLL.bx - KNOLL.ax, KNOLL.bz - KNOLL.az)]; });
void clamp01; void smoothstep; void noise2; void K; void FY; void relief;
