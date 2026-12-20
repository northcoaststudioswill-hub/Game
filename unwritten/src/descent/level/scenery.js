// What the Descent's ground looks like: the level's own terrain mesh (from ground.js's table, so what he sees
// is what he stands on), the escarpment face behind the stair's foot, the row of low domes on the rise, the
// fallen blocks and the old road's last flags. Everything here is built once and merged by material.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, fbm2 } from '../../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from '../../world/strata.js';
import { butte, prism, rect } from '../../world/sedgen.js';
import { lowY } from '../../world/distant.js';
import { REST, LOOP, ARENA } from '../plan.js';
import { groundTable, groundAt, floorAt, SEGS, NODES } from './ground.js';
import { AHN } from './extent.js';

/** The level's ground: the table's grid as triangles (the same diagonals groundAt reads), a skirt down round its
 *  outer edge so no crack shows against the far mesh, and nothing within AHN.cut of Ahn-Meru. */
export function groundGeometry(strata) {
  const T = groundTable(), { nx, nz, st, x0, z0, h: H } = T;
  const nV = nx * nz, skirtN = 2 * (nx + nz);
  const pos = new Float32Array((nV + skirtN * 2) * 3), sed = new Float32Array((nV + skirtN * 2) * 3);
  const K = 6;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = x0 + i * st, z = z0 + j * st, y = H[k];
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    let s = 0, c = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = Math.min(nx - 1, Math.max(0, i + di * K)), jj = Math.min(nz - 1, Math.max(0, j + dj * K));
      s += H[jj * nx + ii]; c++;
    }
    const rise = s / c - y, f = floorAt(x, z);
    sed[k * 3] = y + strata.warp(x, y, z);
    sed[k * 3 + 1] = clamp01(0.80 - rise * 0.16);
    // worn: the middle of each walked way, and the line from the stair's foot through the rest and out east
    sed[k * 3 + 2] = f.flat ? 0 : clamp01(f.c * 1.3 - 0.15) * smoothstep(0.4, -0.6, f.d) * (f.kind === 'narrow' ? 0.7 : 1);
  }
  const idx = [], ahnR2 = AHN.cut * AHN.cut;
  const cut = (i, j) => { const x = x0 + i * st - AHN.x, z = z0 + j * st - AHN.z; return x * x + z * z < ahnR2; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (cut(i, j) && cut(i + 1, j) && cut(i, j + 1) && cut(i + 1, j + 1)) continue;
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
  }
  // the skirt: each edge sample again, 2.5 m lower, and a strip between
  let v = nV;
  const edge = [];
  for (let i = 0; i < nx; i++) edge.push(i);                                   // north edge (j = 0), west to east
  for (let j = 1; j < nz; j++) edge.push(j * nx + nx - 1);                     // east edge
  for (let i = nx - 2; i >= 0; i--) edge.push((nz - 1) * nx + i);              // south edge
  for (let j = nz - 2; j > 0; j--) edge.push(j * nx);                          // west edge
  const ring = edge.map((k) => {
    const o = v++;
    pos[o * 3] = pos[k * 3]; pos[o * 3 + 1] = pos[k * 3 + 1] - 2.5; pos[o * 3 + 2] = pos[k * 3 + 2];
    sed[o * 3] = sed[k * 3] - 2.5; sed[o * 3 + 1] = sed[k * 3 + 1] * 0.8; sed[o * 3 + 2] = 0;
    return o;
  });
  for (let e = 0; e < edge.length; e++) {
    const a = edge[e], b = edge[(e + 1) % edge.length], c = ring[e], d = ring[(e + 1) % edge.length];
    // (none within AHN.cut of Ahn-Meru: the edge there is under Ahn-Meru's own ground, meru/level, not the far mesh)
    const ia = (pos[a * 3] - AHN.x) ** 2 + (pos[a * 3 + 2] - AHN.z) ** 2 < ahnR2, ib = (pos[b * 3] - AHN.x) ** 2 + (pos[b * 3 + 2] - AHN.z) ** 2 < ahnR2;
    if (ia && ib) continue;
    idx.push(a, b, c, b, d, c);   // (facing outward)
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, v * 3), 3));
  g.setAttribute('aSed', new THREE.BufferAttribute(sed.subarray(0, v * 3), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

/** The escarpment behind the stair's foot: the face the First Stratum stands on, from the bottom of the valley's
 *  own ground mesh down to the low country, and beyond the east patch's ends all the way up to the plateau. The
 *  top line sits a little behind the valley mesh's face, so the two never fight; a talus flares out at the foot. */
export function escarpmentGeometry(strata, detail = 1) {
  const line = [[104, -74], [114, -70], [121, -62], [125.5, -52], [127.4, -43], [128.2, -30], [128.4, 0], [128.2, 30], [127.4, 43], [125.5, 53], [122.5, 68], [120.5, 90], [119, 120], [117, 160]];
  // resample by length
  const P = []; let L = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / (2.4 / detail)));
    for (let k = 0; k < n; k++) P.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
    L += l;
  }
  P.push(line[line.length - 1]);
  const nu = P.length - 1, nv = Math.round(64 * detail);
  const topY = (z) => lerp(-33.5, 29, smoothstep(42.5, 49, Math.abs(z)));
  const g = gridSurface(nu, nv, (u, v, p) => {
    const i = Math.min(nu, Math.round(u * nu)), [x, z] = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(nu, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const nxo = tz, nzo = -tx;                       // outward (east-ish): the path runs north to south... rotate
    const yb = lowY(x + nxo * 14, z + nzo * 14) - 3, yt = topY(z), t = 1 - v;   // t: 0 at the top, 1 at the foot
    const y = lerp(yt, yb, Math.pow(t, 0.92));
    const off = 1.2 * t + 9.5 * Math.pow(t, 3.2) + 2.2 * (fbm2(x * 0.05 + 4, y * 0.06, 2) - 0.5) * Math.sin(t * Math.PI);
    p.set(x + nxo * off, y, z + nzo * off);
  });
  // (the grid's u runs north to south along the face, v up it: make sure it faces out, east)
  const n = g.attributes.normal; let sx = 0; for (let k = 0; k < n.count; k++) sx += n.getX(k);
  if (sx < 0) { const a = g.index.array; for (let k = 0; k < a.length; k += 3) { const t = a[k + 1]; a[k + 1] = a[k + 2]; a[k + 2] = t; } g.computeVertexNormals(); }
  return stratify(g, strata, { row: ROW.STONE, amp: 1.1, erosion: 0.7, erosionFreq: 0.12, fracture: 0.7, minBed: 0.5, seed: 880, axisFree: false, fullH: true });
}

/** The rise with its row of low domes: an outlying row of chambers, most of them fallen in (not Ahn-Meru itself,
 *  which stands far off past the ridge). Returns { geos, colliders: [[x, z, r, top]] }. */
export function domeRow(strata) {
  const geos = [], col = [], rng = makeRng(1717);
  const W = NODES.wash, R = NODES.ruin, U = NODES.turn;
  // along the north side of the rise, from just past the wash to the bend
  const spots = [];
  for (const [a, b, n] of [[W, R, 2], [R, U, 3]]) {
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, side = nz > 0 ? 1 : -1;   // north (+z) side
    for (let k = 0; k < n; k++) {
      const t = (k + (a === W ? 0.55 : 0.25)) / (n + (a === W ? 0.4 : 0.3)), w = lerp(a.w, b.w, t);
      spots.push([a.x + dx * t + nx * side * (w + 0.6), a.z + dz * t + nz * side * (w + 0.6)]);
    }
  }
  spots.forEach(([x, z], k) => {
    const r = rng.range(1.9, 2.6), caved = k !== 1 && k !== 3, y0 = groundAt(x, z) - 0.6, coord = (p) => p.y * 0.12 + k * 0.4 + 6;
    if (!caved) {
      geos.push(butte(strata, { row: ROW.ARCH, x, z, y0, height: r * 0.95 + 0.6, radius: r, seed: 1720 + k, rowH: 0.16, segs: 30, amp: 0.05, erosion: 0.06, erosionFreq: 0.9, fracture: 0.12, lobes: 0.03,
        profile: [[0, 1.02], [0.3, 0.98], [0.6, 0.82], [0.85, 0.5], [1, 0.12]], capRise: 0.08, coord, minBed: 0.03, fullH: true }));
      col.push([x, z, r * 0.92, y0 + r * 0.95 + 0.6]);
    } else {
      // fallen in: a low ragged ring of the wall, and the shell lying in heaps inside and round it
      const h = rng.range(0.7, 1.3);
      geos.push(butte(strata, { row: ROW.ARCH, x, z, y0, height: h + 0.6, radius: r, seed: 1720 + k, rowH: 0.14, segs: 30, amp: 0.05, erosion: 0.12, erosionFreq: 1.3, fracture: 0.5, lobes: 0.05,
        profile: [[0, 1.02], [0.7, 0.98], [1, 0.9]], capRise: -0.15, coord, minBed: 0.03, fullH: true }));
      for (let j = 0; j < 3; j++) {
        const a = rng() * TAU, d = j === 0 ? 0 : r + rng.range(0.4, 1.4), hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d;
        geos.push(butte(strata, { row: ROW.ARCH, x: hx, z: hz, y0: groundAt(hx, hz) - 0.3, height: rng.range(0.4, 0.9), radius: rng.range(0.6, 1.1), sx: 1.4, yaw: a, seed: 1740 + k * 4 + j,
          rowH: 0.12, segs: 12, amp: 0.08, erosion: 0.1, fracture: 0.5, lobes: 0.25, profile: [[0, 1.15], [0.5, 0.85], [1, 0.3]], coord, minBed: 0.03, fullH: true }));
      }
      col.push([x, z, r * 0.95, y0 + h + 0.6]);
    }
  });
  return { geos, colliders: col };
}

const BOULDER = [[0, 0.9], [0.18, 1.0], [0.55, 0.92], [0.85, 0.62], [1, 0.2]];
/** Fallen blocks along the ways: off the bank tops, lying at the toes; and the escarpment's own big fallen pieces
 *  out on the low country by the stair. Returns { geos, boxes: [[x, z, hx, hz, yaw, top]] } (only those he can reach). */
export function fallenBlocks(strata) {
  const geos = [], boxes = [], rng = makeRng(2121);
  let placed = 0, tries = 0;
  while (placed < 26 && tries++ < 400) {
    const s = SEGS[rng.int(0, SEGS.length - 1)];
    if (s.kind === 'door') continue;
    const t = rng(), w = lerp(s.a.w, s.b.w, t), dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, l = Math.hypot(dx, dz), side = rng.sign();
    const off = w + rng.range(-0.6, 1.4), x = s.a.x + dx * t - dz / l * off * side, z = s.a.z + dz * t + dx / l * off * side;
    const f = floorAt(x, z);
    if (f.flat || f.d < -0.9 || Math.hypot(x - REST.x, z - REST.z) < REST.r + 2 || Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r + 1) continue;
    const hx = rng.range(0.35, 0.8), hz = hx * rng.range(1.1, 1.9), hgt = rng.range(0.35, 0.9), yaw = rng() * TAU, y = groundAt(x, z);
    geos.push(prism(strata, { row: ROW.STONE, outline: rect(x, z, hx, hz, yaw), y0: y - 0.4, y1: y + hgt, rowH: 0.1, amp: 0.05, erosion: 0.08, erosionFreq: 1.6, fracture: 0.12, seed: 2130 + placed,
      scale: (v) => 1 - 0.12 * smoothstep(0.6, 1, v), coord: (p) => p.y * 1.3 + placed * 0.7 }));
    if (f.d < 1.2) boxes.push([x, z, hx, hz, yaw, y + hgt]);
    placed++;
  }
  // and a few big ones off the escarpment, lying out on the low country on either side of the causeway
  for (const [x, z, r, h, s] of [[176, -9, 3.2, 2.6, 1], [168, 17, 4.1, 3.0, 2], [186, 21, 2.4, 1.8, 3], [181, -15, 2.0, 1.6, 4], [158, -6, 2.6, 2.2, 5]]) {
    geos.push(butte(strata, { x, z, y0: lowY(x, z) - 1.2, height: h + 1.2, radius: r, sx: 1.3, yaw: s * 1.3, seed: 2160 + s, profile: BOULDER, rowH: 0.3, segLen: 0.6, amp: 0.25, erosion: 0.2, fracture: 0.3, lobes: 0.25, capRise: 0.1 }));
  }
  return { geos, boxes };
}

/** The old road's last flags: the Makers' way across the low country left from the stair's foot east, and the
 *  wash has cut it. A few laid flags still lie on the floor of the way out east, then nothing. */
export function roadFlags(strata) {
  const geos = [], rng = makeRng(2525), a = NODES.east, b = NODES.wash;
  for (let k = 0; k < 11; k++) {
    const t = k / 11 * 0.75, x = lerp(a.x, b.x, t) + rng.range(-0.15, 0.15), z = lerp(a.z, b.z, t) + rng.range(-1.2, 1.2) * (1 - t * 0.5);
    if (rng() < 0.18 + t * 0.4) continue;
    const y = groundAt(x, z), yaw = Math.atan2(b.x - a.x, b.z - a.z) + rng.range(-0.12, 0.12) + (t > 0.5 ? rng.range(-0.4, 0.4) : 0);
    geos.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, rng.range(0.32, 0.5), rng.range(0.4, 0.62), yaw), y0: y - 0.12, y1: y + 0.035 + rng() * 0.03, rowH: 0.06, amp: 0.01, erosion: 0.02, seed: 2530 + k,
      capCoord: (p) => Math.abs(p.x - x) * 1.6 + k * 0.3, coord: (p) => p.y * 3 + k }));
  }
  return geos;
}

export { BOULDER };
