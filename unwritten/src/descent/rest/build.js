// The rest at the stair's foot: everything in it that keeps still (see ../rest.js for what it does, and
// notes/descent-rest.md for what it is). Built once, in a handful of batches: the laid stone in two merged
// meshes (the Makers' dressed courses and the rough ones put back up above them), the kiln brick in one, and the
// small scattered things instanced. Collision is a few plain boxes and cylinders.
//
// Bearings are measured as everywhere in sedgen.js: a = atan2(dx, dz) about the rest's centre, so a = 0 is
// south (+z), a = ±π north, a = -π/2 west (the stair), a = +π/2 east (the road on).

import * as THREE from 'three';
import { makeRng, fbm2, smoothstep, clamp01, TAU } from '../../core/math.js';
import { ROW, stratify, mergeSed } from '../../world/strata.js';
import { prism, wallStrip, rect, arc } from '../../world/sedgen.js';
import { REST } from '../plan.js';

export const FY = REST.y;                                   // the floor, level everywhere inside REST.r
export const HEARTH = { x: 204.3, z: 5.4, rIn: 0.56, rOut: 0.76 };
export const STONE = { x: 203.36, z: 4.86 };                // the song-stone at the hearth's north-west
export const SEAT = { x: 202.35, z: 6.1 };                  // the Makers' resting stone, facing east over the fire
export const RESPAWN = { x: 205.55, z: 6.35 };              // where he is drawn again: on the flags east of the fire
/** The lean-to: its back wall on an arc round the rest's centre, roofed between roof0 and roof1, its front a stone
 *  beam on three posts. The niche is in the back wall at `niche`. */
export const SHELTER = { r: 6.6, a0: -1.25, a1: 0.72, roof0: -0.92, roof1: 0.32, beamR: 4.35, posts: [-0.86, -0.29, 0.27], niche: -0.42, nicheW: 0.085 };
/** The low ring wall, in two runs, leaving the stair (west), the door (north, plan.js DOOR) and the road east open. */
export const RING = { r: 7.25, nw: [3.06, 4.06], ne: [1.8, 2.55] };
export const CORD = { a: -0.17, beamY: 1.95 };              // where the bead cord hangs from the beam (bearing)

const C = REST;
export const at = (a, r) => [C.x + Math.sin(a) * r, C.z + Math.cos(a) * r];
export const bearing = (x, z) => Math.atan2(x - C.x, z - C.z);

/** Polyhedra come unindexed; mergeSed needs an index. */
function indexed(g) {
  if (g.index) return g;
  const n = g.attributes.position.count, idx = new (n > 65535 ? Uint32Array : Uint16Array)(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/** Bake parts into one geometry with a colour per vertex: parts are [geometry, matrix, colour or fn(localPos, localNormal, out)]. */
export function bakeColoured(parts) {
  const pos = [], nor = [], col = [], idx = []; let base = 0;
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), lp = new THREE.Vector3(), ln = new THREE.Vector3(), c = new THREE.Color();
  for (const [geo, m, colour] of parts) {
    const P = geo.attributes.position, N = geo.attributes.normal;
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) {
      lp.fromBufferAttribute(P, i); ln.fromBufferAttribute(N, i);
      v.copy(lp).applyMatrix4(m); n.copy(ln).applyMatrix3(nm).normalize();
      pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z);
      if (typeof colour === 'function') colour(lp, ln, c); else c.set(colour);
      col.push(c.r, c.g, c.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) idx.push(base + geo.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
    base += P.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); out.setIndex(idx);
  return out;
}

/** A soft round dot (no canvas needed). */
export function dotTexture(n = 16, pow = 2) {
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2), a = Math.max(0, 1 - r ** pow);
    d.set([255, 255, 255, Math.round(255 * a)], (j * n + i) * 4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
}

/** A song-stone of the road's make (gameplay/way.js): squat, wider at the foot, a groove round its shoulder. */
function songStone(strata, seed) {
  const rng = makeRng(seed), pts = [], r0 = 0.29, h = 0.6;
  [[0, r0], [0.12, r0 * 1.02], [0.55, r0 * 0.84], [0.7, r0 * 0.74], [0.74, r0 * 0.66], [0.78, r0 * 0.74], [0.92, r0 * 0.6], [1, r0 * 0.18]]
    .forEach(([v, r]) => pts.push(new THREE.Vector2(r, v * h)));
  const g = new THREE.LatheGeometry(pts, 16), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = 1 + (fbm2(x * 3 + seed, z * 3, 2) - 0.5) * 0.18; P.setX(i, x * k); P.setZ(i, z * k); }
  g.computeVertexNormals(); void rng;
  return { g, h };
}

/** A rough stone: an irregular round outline extruded in beds and drawn in at the top. */
function roughStone(strata, o) {
  const rng = makeRng(o.seed), n = 14, out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = 0.82 + 0.3 * fbm2(Math.cos(a) * 1.3 + o.seed, Math.sin(a) * 1.3, 2) + (rng() - 0.5) * 0.06;
    const lx = Math.cos(a) * o.rx * k, lz = Math.sin(a) * o.rz * k, c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0);
    out.push([o.x + lx * c + lz * s, o.z - lx * s + lz * c]);
  }
  return prism(strata, { outline: out, y0: o.y0, y1: o.y1, rowH: o.rowH ?? 0.07, row: o.row ?? ROW.STONE, amp: o.amp ?? 0.03, erosion: o.erosion ?? 0.04, fracture: o.fracture ?? 0.02, seed: o.seed,
    scale: (v) => 1 - (o.round ?? 0.3) * smoothstep(0.45, 1, v) ** 1.4, capRings: 3, capLift: o.capLift ?? 0.02, capRow: o.capRow, capCoord: o.capCoord });
}

/**
 * Build the rest. Returns the meshes and materials rest.js animates, and adds colliders to world.collision.
 */
export function buildRest(world, group) {
  const S = world.strata, M = world.mats || {}, W = world.collision;
  const archMat = M.arch || new THREE.MeshStandardMaterial({ color: '#b39a7c' });
  const stoneMat = M.stone || new THREE.MeshStandardMaterial({ color: '#a08668' });
  const floorMat = M.floor || new THREE.MeshStandardMaterial({ color: '#cbb89a' });
  const sandCol = (S.colors && S.colors.sand) ? S.colors.sand.clone() : new THREE.Color('#cdb48f');
  const dressed = [], rough = [];   // the Makers' laid stone; and the stone put back up rough, and the loose
  const box = (o) => W.addBox({ climbable: false, blocksCamera: false, ...o });
  const out = {};

  // ---------------------------------------------------------------- the lean-to
  {
    const SH = SHELTER, r = SH.r, n0 = SH.niche - SH.nicheW / 2, n1 = SH.niche + SH.nicheW / 2;
    // the Makers' courses: dressed, level, a little over a metre, broken down at both ends
    const lowTop = (x, z) => {
      const a = bearing(x, z);
      return FY + 1.02 - 0.6 * (1 - smoothstep(SH.a0, SH.a0 + 0.32, a)) - 0.45 * (1 - smoothstep(SH.a1, SH.a1 - 0.28, a)) - 0.05 * (1 - smoothstep(SH.a0, SH.a0 + 0.5, a)) * fbm2(a * 9, 1, 2);
    };
    const lower = { thickness: 0.62, y0: FY - 0.35, rowH: 0.11, amp: 0.025, erosion: 0.018, fracture: 0.02 };
    dressed.push(wallStrip(S, { ...lower, path: arc(C.x, C.z, r, SH.a0, n0, 0.25), top: (t, x, z) => lowTop(x, z), seed: 4101 }));
    dressed.push(wallStrip(S, { ...lower, path: arc(C.x, C.z, r, n1, SH.a1, 0.25), top: (t, x, z) => lowTop(x, z), seed: 4102 }));
    // the niche: the wall below its sill, its back set in, a lintel stone across it
    dressed.push(wallStrip(S, { ...lower, path: arc(C.x, C.z, r, n0, n1, 0.08), top: () => FY + 0.55, seed: 4103 }));
    dressed.push(wallStrip(S, { ...lower, thickness: 0.18, path: arc(C.x, C.z, r + 0.22, n0 - 0.01, n1 + 0.01, 0.08), y0: FY + 0.5, top: () => FY + 1.0, seed: 4104 }));
    {
      const [ax, az] = at(n0 - 0.035, r - 0.33), [bx, bz] = at(n1 + 0.035, r - 0.33), [cx, cz] = at(n1 + 0.035, r + 0.33), [dx, dz] = at(n0 - 0.035, r + 0.33);
      dressed.push(prism(S, { outline: [[ax, az], [bx, bz], [cx, cz], [dx, dz]], y0: FY + 0.98, y1: FY + 1.13, rowH: 0.07, amp: 0.01, erosion: 0.012, seed: 4105 }));
    }
    // above them, the courses that fell and were laid back up by someone who was no mason: rougher stones, beds
    // that wander, high enough under the roof to carry it, ragged and low past its ends
    const roofed = (a) => smoothstep(SH.roof0 - 0.12, SH.roof0 + 0.02, a) * smoothstep(SH.roof1 + 0.12, SH.roof1 - 0.02, a);
    rough.push(wallStrip(S, { path: arc(C.x, C.z, r + 0.02, SH.a0 + 0.3, SH.a1 - 0.22, 0.22), thickness: 0.56, y0: FY + 0.97,
      top: (t, x, z) => { const a = bearing(x, z), k = roofed(a); return FY + 1.02 + k * 0.98 + (1 - k) * (0.08 + 0.32 * fbm2(a * 7, 3.3, 2)); },
      rowH: 0.16, amp: 0.07, erosion: 0.05, fracture: 0.05, seed: 4110, coord: (p) => p.y + 0.11 * Math.sin(p.x * 0.9 + p.z * 0.5) + 0.05 * Math.sin(p.x * 3.1 - p.z * 2.3) }));
    // a bench along the back, inside, under the roof
    dressed.push(wallStrip(S, { path: arc(C.x, C.z, r - 0.52, SH.roof0 + 0.08, SH.roof1 - 0.2, 0.25), thickness: 0.42, y0: FY - 0.2, top: () => FY + 0.42, rowH: 0.1, amp: 0.02, erosion: 0.015, seed: 4111, capCoord: (p) => Math.hypot(p.x - C.x, p.z - C.z) * 2.1 }));
    // three posts, and a stone beam on them in two spans
    const postTop = FY + 1.96;
    for (const [k, a] of SH.posts.entries()) {
      const [x, z] = at(a, SH.beamR);
      dressed.push(prism(S, { outline: rect(x, z, 0.16, 0.16, -a), y0: FY - 0.3, y1: postTop, rowH: 0.12, amp: 0.02, erosion: 0.02 + k * 0.005, seed: 4120 + k, scale: (v) => 1 + 0.12 * smoothstep(0.92, 1, v) - 0.05 * v }));
      W.addCylinder({ x, z, r: 0.2, y0: FY - 1, y1: FY + 2.2, walkable: false, climbable: false, blocksCamera: false, tag: 'rest-post' });
    }
    out.beams = [];
    for (let k = 0; k < 2; k++) {
      const [ax, az] = at(SH.posts[k], SH.beamR), [bx, bz] = at(SH.posts[k + 1], SH.beamR);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), yaw = Math.atan2(-dz / L, dx / L);
      dressed.push(prism(S, { outline: rect(mx, mz, L / 2 + 0.2, 0.17, yaw), y0: postTop - 0.02, y1: FY + 2.2, rowH: 0.08, amp: 0.012, erosion: 0.015, seed: 4130 + k }));
      // its face toward the fire (for the marks and the cord)
      const nx = C.x - mx, nz = C.z - mz, nl = Math.hypot(nx, nz);
      out.beams.push({ mx, mz, tx: dx / L, tz: dz / L, nx: nx / nl, nz: nz / nl, y0: postTop - 0.02, y1: FY + 2.2 });
    }
    // the roof: long slabs from the beam back onto the wall, one gone (it lies broken on the floor under the gap)
    const nS = 5, gap = 0.025;
    for (let k = 0; k < nS; k++) {
      const b0 = SH.roof0 + (k / nS) * (SH.roof1 - SH.roof0) + gap, b1 = SH.roof0 + ((k + 1) / nS) * (SH.roof1 - SH.roof0) - gap;
      if (k === 3) {
        const [px, pz] = at((b0 + b1) / 2 + 0.02, 5.4), [qx, qz] = at((b0 + b1) / 2 - 0.05, 5.95);
        dressed.push(prism(S, { outline: rect(px, pz, 0.62, 0.3, 0.7), y0: FY - 0.04, y1: FY + 0.12, rowH: 0.05, amp: 0.01, erosion: 0.02, seed: 4140 }));
        dressed.push(prism(S, { outline: rect(qx, qz, 0.5, 0.28, 0.3), y0: FY - 0.04, y1: FY + 0.17, rowH: 0.05, amp: 0.01, erosion: 0.03, seed: 4141 }));
        continue;
      }
      const ol = [[...at(b0, 4.12), FY + 2.32], [...at(b1, 4.12), FY + 2.32], [...at(b1, 6.92), FY + 2.15], [...at(b0, 6.92), FY + 2.15]];
      dressed.push(prism(S, { outline: ol, y0: FY + 1.99, rowH: 0.06, amp: 0.01, erosion: 0.015, seed: 4142 + k }));
    }
    // collision: the back wall in chords, the bench, the roof
    const chords = (rr, a0, a1, n, thick, y0, y1, o = {}) => {
      for (let i = 0; i < n; i++) {
        const b0 = a0 + (i / n) * (a1 - a0), b1 = a0 + ((i + 1) / n) * (a1 - a0), [ax, az] = at(b0, rr), [bx, bz] = at(b1, rr);
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        box({ x: (ax + bx) / 2, z: (az + bz) / 2, hx: L / 2 + 0.06, hz: thick / 2, yaw: Math.atan2(-dz / L, dx / L), y0, y1: typeof y1 === 'function' ? y1((b0 + b1) / 2) : y1, ...o });
      }
    };
    chords(r, SH.a0, SH.a1, 7, 0.6, FY - 1, (a) => Math.max(lowTop(...at(a, r)), FY + 1.02 + roofed(a) * 0.98 - 0.1), { walkable: true, climbable: true });
    chords(r - 0.52, SH.roof0 + 0.08, SH.roof1 - 0.2, 3, 0.42, FY - 1, FY + 0.42, { walkable: true });
    chords(5.5, SH.roof0, SH.roof1, 2, 2.75, FY + 2.0, FY + 2.24, { walkable: true, climbable: true });
    out.niche = { a: SH.niche, r: r - 0.06, y: FY + 0.55 };
  }

  // ---------------------------------------------------------------- the low ring wall
  {
    for (const [k, [a0, a1]] of [RING.nw, RING.ne].entries()) {
      // the north-west run has fallen in one place, its stones tumbled inward
      const runs = k === 0 ? [[a0, 3.43], [3.6, a1]] : [[a0, a1]];
      for (const [b0, b1] of runs) {
        rough.push(wallStrip(S, { path: arc(C.x, C.z, RING.r, b0, b1, 0.22), thickness: 0.5, y0: FY - 0.3,
          top: (t, x, z) => { const a = bearing(x, z), e = Math.min(a - b0, b1 - a) * RING.r; return FY + 0.2 + (0.32 + 0.22 * fbm2(a * 6 + k, 7.7, 2)) * smoothstep(0, 0.9, e); },
          rowH: 0.13, amp: 0.06, erosion: 0.05, fracture: 0.05, seed: 4200 + k * 3 + Math.round(b0 * 10) }));
        const n = Math.max(1, Math.round((b1 - b0) * RING.r / 2));
        for (let i = 0; i < n; i++) {
          const c0 = b0 + (i / n) * (b1 - b0), c1 = b0 + ((i + 1) / n) * (b1 - b0), [ax, az] = at(c0, RING.r), [bx, bz] = at(c1, RING.r), dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
          box({ x: (ax + bx) / 2, z: (az + bz) / 2, hx: L / 2, hz: 0.25, yaw: Math.atan2(-dz / L, dx / L), y0: FY - 1, y1: FY + 0.5, walkable: true, climbable: true });
        }
      }
    }
    const rng = makeRng(4250);
    for (let i = 0; i < 5; i++) {
      const a = 3.47 + rng() * 0.12, rr = RING.r - 0.5 - rng() * 1.3, [x, z] = at(a + (rng() - 0.5) * 0.2, rr), s = 0.16 + rng() * 0.1;
      rough.push(roughStone(S, { x, z, rx: s * 1.3, rz: s, yaw: rng() * 6, y0: FY - 0.08, y1: FY + s * 1.1, seed: 4251 + i, round: 0.45 }));
    }
    // a big stone set where the shelter's wall ends by the stair, and a cairn by the road east (whoever walked the
    // road set a stone on the last pile they passed)
    { const [x, z] = at(SHELTER.a0 - 0.08, SHELTER.r + 0.1); rough.push(roughStone(S, { x, z, rx: 0.55, rz: 0.42, yaw: 0.6, y0: FY - 0.2, y1: FY + 0.72, seed: 4260, round: 0.35 }));
      W.addCylinder({ x, z, r: 0.5, y0: FY - 1, y1: FY + 0.72, walkable: true, climbable: true, blocksCamera: false }); }
    {
      const [cx, cz] = at(1.74, 6.85), cr = makeRng(4270); let y = FY - 0.06;
      for (let k = 0; k < 5; k++) {
        const rr = 0.32 - k * 0.05 + (cr() - 0.5) * 0.03, h = rr * (0.55 + cr() * 0.2);
        rough.push(roughStone(S, { x: cx + (cr() - 0.5) * 0.06, z: cz + (cr() - 0.5) * 0.06, rx: rr * 1.15, rz: rr, yaw: cr() * 6, y0: y, y1: y + h, seed: 4271 + k, round: 0.5, rowH: 0.05, erosion: 0.02 + 0.04 * (1 - k / 5) }));
        y += h * 0.85;
      }
      W.addCylinder({ x: cx, z: cz, r: 0.34, y0: FY - 1, y1: y, walkable: false, climbable: false, blocksCamera: false });
      out.cairn = { x: cx, z: cz, top: y };
    }
  }

  // ---------------------------------------------------------------- seats, and the song-stone
  {
    // the Makers' resting stone, the same make as the one at the stair's head: a long dressed block on two short
    // ones, set facing east, over the fire, toward the road on; its top worn smooth in the middle
    const { x, z } = SEAT;
    for (const dz of [-0.52, 0.52]) dressed.push(prism(S, { outline: rect(x, z + dz, 0.17, 0.2), y0: FY - 0.1, y1: FY + 0.34, rowH: 0.06, amp: 0.018, erosion: 0.03, seed: 4300 + dz * 10 }));
    dressed.push(prism(S, { outline: rect(x, z, 0.25, 0.8, 0.03), y0: FY + 0.34, y1: FY + 0.47, rowH: 0.07, amp: 0.012, erosion: 0.02, seed: 4302,
      capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - z) * 0.9 + 0.4, scale: (v) => 1 - 0.04 * smoothstep(0.6, 1, v) }));
    box({ x, z, hx: 0.25, hz: 0.8, yaw: 0.03, y0: FY - 1, y1: FY + 0.47, walkable: true });
    // a rough boulder to the north-east, its top flattened by sitting, and a low flag to the north
    rough.push(roughStone(S, { x: 205.75, z: 4.15, rx: 0.38, rz: 0.31, yaw: 0.5, y0: FY - 0.12, y1: FY + 0.38, seed: 4310, round: 0.22, capLift: -0.015 }));
    W.addCylinder({ x: 205.75, z: 4.15, r: 0.34, y0: FY - 1, y1: FY + 0.38, walkable: true, climbable: false, blocksCamera: false });
    dressed.push(prism(S, { outline: rect(203.6, 3.72, 0.38, 0.25, 0.42), y0: FY - 0.1, y1: FY + 0.22, rowH: 0.06, amp: 0.012, erosion: 0.025, seed: 4320, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.x - 203.6) * 1.2 + 0.2 }));
    box({ x: 203.6, z: 3.72, hx: 0.38, hz: 0.25, yaw: 0.42, y0: FY - 1, y1: FY + 0.22, walkable: true });
    // the song-stone, set at the hearth where whoever rested could reach it
    const { g, h } = songStone(S, 4330);
    g.rotateY(0.7); g.rotateZ(0.03); g.translate(STONE.x, FY - 0.04, STONE.z);
    dressed.push(indexed(stratify(g, S, { row: ROW.FLOOR, amp: 0.01, erosion: 0.02, fracture: 0.03, seed: 4330, coord: (p) => (p.y - FY) * 2.2 + 3.1 })));
    W.addCylinder({ x: STONE.x, z: STONE.z, r: 0.28, y0: FY - 1, y1: FY + h - 0.05, walkable: false, climbable: false, blocksCamera: false, tag: 'rest-stone' });
    out.stoneTop = FY + h - 0.04;
  }

  // ---------------------------------------------------------------- the batches of laid stone
  const addBatch = (name, list, mat) => { const m = new THREE.Mesh(mergeSed(list), mat); m.name = name; m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };
  out.dressed = addBatch('rest-dressed', dressed, archMat);
  out.rough = addBatch('rest-rough', rough, stoneMat);

  // ---------------------------------------------------------------- the hearth: kiln brick, ash, cinders
  {
    const rng = makeRng(4400), H = HEARTH, parts = [];
    const brick = new THREE.BoxGeometry(0.3, 0.12, 0.15, 3, 1, 1);
    // chip the corners the same way wherever two faces share a corner, so the brick stays closed
    { const P = brick.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), hsh = Math.sin(x * 91.7 + y * 47.3 + z * 13.1) * 43758.5; const j = (hsh - Math.floor(hsh) - 0.5) * 0.016; P.setXYZ(i, x + (Math.abs(x) > 0.14 ? j : 0), y + j * 0.6, z + j * 0.5); } brick.computeVertexNormals(); }
    const terracotta = [new THREE.Color('#a65a38'), new THREE.Color('#b8683f'), new THREE.Color('#934c31'), new THREE.Color('#ad6a48')];
    const soot = new THREE.Color('#2e231d'), glaze = new THREE.Color('#5d7466');
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const put = (x, y, z, yaw, tilt, inner, base) => {
      e.set(tilt[0], yaw, tilt[1]); q.setFromEuler(e); m.compose(v.set(x, y, z), q, sc.set(1, 1, 1));
      // local +z faces outward: the face toward the fire (local -z) and the top are fired black, the upper
      // courses' inner faces run with a little glaze
      const b = base.clone();
      parts.push([brick, m.clone(), (lp, ln, c) => {
        c.copy(b);
        const t = (lp.y + 0.06) / 0.12;
        if (inner > 0) { if (ln.z < -0.5) c.lerp(inner > 1 ? glaze : soot, 0.75); else if (ln.y > 0.5) c.lerp(soot, 0.45 + 0.2 * (lp.z < 0 ? 1 : 0)); else c.lerp(soot, 0.15 * (1 - t) + 0.25 * clamp01(-lp.z / 0.075)); }
      }]);
    };
    const rMid = (H.rIn + H.rOut) / 2;
    for (let course = 0; course < 3; course++) {
      const nB = 12, off = course % 2 ? 0.5 : 0;
      for (let k = 0; k < nB; k++) {
        const a = ((k + off) / nB) * TAU + 0.1;
        if (course === 1 && k === 7) continue;                                  // one gone (it lies by the seat)
        if (course === 2 && !(a > 2.6 && a < 4.9)) continue;                  // the third course only on the windward (west) side
        const rr = rMid + (rng() - 0.5) * 0.02, x = H.x + Math.sin(a) * rr, z = H.z + Math.cos(a) * rr;
        put(x, FY + 0.06 + course * 0.125 - (course === 2 ? 0.005 : 0), z, a, [(rng() - 0.5) * 0.04, (rng() - 0.5) * 0.05], course === 2 ? 2 : 1, terracotta[Math.floor(rng() * 4)]);
      }
    }
    // the missing brick, lying by the resting stone, and another half sunk in the sand east of the fire
    put(SEAT.x + 0.5, FY + 0.06, SEAT.z - 0.55, 0.9, [0, 0.02], 1, terracotta[1]);
    put(H.x + 1.6, FY + 0.03, H.z + 0.55, 2.2, [0.06, 0.3], 0, terracotta[2]);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
    const bricks = new THREE.Mesh(bakeColoured(parts), mat); bricks.castShadow = true; bricks.receiveShadow = true; bricks.name = 'rest-kiln-brick';
    group.add(bricks); out.bricks = bricks;
    // the fire-glaze on the inside of the ring: it is what holds the warmth longest, and glows first
    const lining = new THREE.Mesh(new THREE.CylinderGeometry(H.rIn - 0.005, H.rIn + 0.01, 0.23, 28, 1, true).translate(0, 0.115, 0),
      new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.45, metalness: 0.05, emissive: '#ff6a24', emissiveIntensity: 0, side: THREE.BackSide }));
    lining.position.set(H.x, FY + 0.01, H.z); lining.name = 'rest-lining'; group.add(lining); out.lining = lining;
    // the ash: a low mound of kiln ash, pale at the rim, darker where it was last warm
    const pts = [[H.rIn + 0.01, 0.005], [0.46, 0.06], [0.32, 0.095], [0.16, 0.11], [0, 0.112]].map(([r, y]) => new THREE.Vector2(r, y));
    const ash = new THREE.LatheGeometry(pts, 28);
    { const P = ash.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, P.getY(i) + (fbm2(x * 9 + 3, z * 9, 2) - 0.5) * 0.03 * Math.min(1, Math.hypot(x, z) * 4)); } ash.computeVertexNormals(); }
    const ashCol = new THREE.Color('#8d877f'), ashDark = new THREE.Color('#4c4440');
    const ashMesh = new THREE.Mesh(bakeColoured([[ash, new THREE.Matrix4().makeTranslation(H.x, FY + 0.02, H.z), (lp, ln, c) => c.copy(ashCol).lerp(ashDark, 0.75 * (1 - Math.hypot(lp.x, lp.z) / H.rIn) + 0.1 * fbm2(lp.x * 14, lp.z * 14, 2))]]),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ff5a1c', emissiveIntensity: 0 }));
    ashMesh.receiveShadow = true; ashMesh.name = 'rest-ash'; group.add(ashMesh); out.ash = ashMesh;
    // cinders lying in the ash: curled flakes of the same kiln ash, holding the heat
    const N = 22, cg = new THREE.DodecahedronGeometry(0.035, 0); cg.scale(1.3, 0.45, 1);
    const cin = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, emissive: '#ff6a24', emissiveIntensity: 0 }), N);
    const crust = [new THREE.Color('#3a2a22'), new THREE.Color('#4a3328'), new THREE.Color('#2a201b'), new THREE.Color('#5a3a2a')];
    out.cinderAt = [];
    for (let i = 0; i < N; i++) {
      const a = rng() * TAU, rr = Math.sqrt(rng()) * (H.rIn - 0.1), x = H.x + Math.sin(a) * rr, z = H.z + Math.cos(a) * rr, y = FY + 0.02 + 0.11 - 0.09 * (rr / H.rIn) ** 1.6;
      e.set((rng() - 0.5) * 0.6, rng() * 6.28, (rng() - 0.5) * 0.6); q.setFromEuler(e); const s = 0.6 + rng() * 0.8;
      m.compose(v.set(x, y, z), q, sc.set(s, s, s)); cin.setMatrixAt(i, m); cin.setColorAt(i, crust[i % 4]);
      out.cinderAt.push([x, y, z]);
    }
    cin.castShadow = false; cin.receiveShadow = true; cin.name = 'rest-cinders'; group.add(cin); out.cinders = cin;
    // the hearth stands in the floor: nothing walks through it (its collider stands a little above the bricks)
    W.addCylinder({ x: H.x, z: H.z, r: H.rOut + 0.02, y0: FY - 1, y1: FY + 0.45, walkable: false, climbable: false, blocksCamera: false, tag: 'rest-hearth' });
  }

  // ---------------------------------------------------------------- the floor: worn flags, sand, ash, chips
  {
    const rng = makeRng(4500), H = HEARTH;
    const flagGeo = stratify(new THREE.CylinderGeometry(1, 1, 0.1, 7, 1).scale(0.3, 1, 0.24), S, { row: ROW.FLOOR, amp: 0.006, erosion: 0.008, seed: 4500, coord: (p) => p.y * 4 + 1.5 });
    const spots = [];
    // round the hearth, a paved apron, gappy, the flags pushed up and sunk a little out of true
    for (let t = 0; t < 200 && spots.length < 30; t++) {
      const a = rng() * TAU, rr = 0.98 + rng() * 1.55, x = H.x + Math.sin(a) * rr, z = H.z + Math.cos(a) * rr;
      if (Math.hypot(x - SEAT.x, z - SEAT.z) < 0.45 || Math.hypot(x - STONE.x, z - STONE.z) < 0.42) continue;
      if (spots.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.5)) continue;
      spots.push([x, z, 0.85 + rng() * 0.4]);
    }
    // and a line of them from the foot of the stair to the fire, the way everyone came in
    for (let k = 0; k < 8; k++) { const t = k / 7, x = 197.1 + t * (H.x - 1.3 - 197.1), z = 4.6 + t * (H.z - 4.6) + (rng() - 0.5) * 0.25; spots.push([x, z, 0.9 + rng() * 0.3]); }
    const flags = new THREE.InstancedMesh(flagGeo, floorMat, spots.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    spots.forEach(([x, z, s], i) => { e.set((rng() - 0.5) * 0.03, rng() * 6.28, (rng() - 0.5) * 0.03); q.setFromEuler(e); m.compose(v.set(x, FY - 0.035 + rng() * 0.015, z), q, sc.set(s, 1, s)); flags.setMatrixAt(i, m); });
    flags.receiveShadow = true; flags.castShadow = false; flags.name = 'rest-flags'; group.add(flags);

    // sand drifted in, and kiln ash spilt: low heaps, coloured each their own way
    const heaps = [];
    const sandH = (x, z, rx, rz, h, yaw = 0) => heaps.push([x, z, rx, rz, h, yaw, 0]);
    // against the inside of the back wall, deepest in the corners and under the roof's west end
    for (const [a, len, h] of [[-1.12, 0.9, 0.2], [-0.95, 0.7, 0.14], [-0.66, 0.55, 0.1], [0.05, 0.45, 0.08], [0.55, 0.8, 0.16], [0.66, 0.5, 0.2]]) { const [x, z] = at(a, SHELTER.r - 0.45); sandH(x, z, 0.3, len, h, -a); }
    // along the ring walls' inner feet, and spilling through the gap where the wall fell
    for (const a of [1.95, 2.2, 2.42, 3.15, 3.32, 3.52, 3.55, 3.85, 3.98]) { const [x, z] = at(a, RING.r - 0.4 - (a > 3.45 && a < 3.6 ? 0.4 : 0)); sandH(x, z, 0.28 + rng() * 0.15, 0.5 + rng() * 0.4, 0.07 + rng() * 0.08, -a); }
    // tails in the lee (east) of what stands in the floor: the wind goes down the stair and on east
    for (const [x, z, r] of [[SEAT.x, SEAT.z, 0.8], [205.75, 4.15, 0.35], [203.6, 3.72, 0.3], [STONE.x, STONE.z, 0.3]]) { sandH(x + r * 0.5 + 0.3, z, 0.45, r * 0.6 + 0.15, 0.06); sandH(x + r * 0.5 + 0.85, z + 0.05, 0.55, r * 0.4 + 0.1, 0.03); }
    // blown in off the stair over the first flags
    for (let k = 0; k < 5; k++) sandH(197.2 + k * 0.7 + rng() * 0.3, 4.6 + (rng() - 0.5) * 2.4, 0.35 + rng() * 0.3, 0.5 + rng() * 0.4, 0.03 + rng() * 0.04, rng());
    // kiln ash, spilt out of the ring on the lee side and carried off in a pale tail
    const ashH = (x, z, rx, rz, h) => heaps.push([x, z, rx, rz, h, 0, 1]);
    ashH(H.x + 0.95, H.z + 0.08, 0.32, 0.38, 0.05); ashH(H.x + 1.45, H.z + 0.15, 0.4, 0.26, 0.025); ashH(H.x + 2.0, H.z + 0.22, 0.45, 0.18, 0.012);
    const hemi = new THREE.SphereGeometry(1, 10, 4, 0, TAU, 0, Math.PI / 2);
    const hp = new THREE.InstancedMesh(hemi, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), heaps.length);
    const ashC = new THREE.Color('#9a948d'), c = new THREE.Color();
    heaps.forEach(([x, z, rx, rz, h, yaw, isAsh], i) => {
      e.set(0, yaw, 0); q.setFromEuler(e); m.compose(v.set(x, FY - 0.012, z), q, sc.set(rx, h, rz)); hp.setMatrixAt(i, m);
      hp.setColorAt(i, isAsh ? ashC : c.copy(sandCol).multiplyScalar(0.93 + rng() * 0.08));
    });
    hp.receiveShadow = true; hp.castShadow = false; hp.name = 'rest-drifts'; group.add(hp);

    // chips and pebbles about the floor, fewer where feet went
    const chip = stratify(new THREE.DodecahedronGeometry(0.05, 0).scale(1.2, 0.55, 0.9), S, { row: ROW.STONE, amp: 0.005, erosion: 0.01, seed: 4510, coord: (p) => p.y * 5 + 2 });
    const NP = 56, peb = new THREE.InstancedMesh(chip, stoneMat, NP); let n = 0;
    for (let t = 0; t < 400 && n < NP; t++) {
      const a = rng() * TAU, rr = Math.sqrt(rng()) * (C.r - 0.6), x = C.x + Math.sin(a) * rr, z = C.z + Math.cos(a) * rr;
      if (Math.hypot(x - H.x, z - H.z) < H.rOut + 0.1) continue;
      if (Math.abs(z - 4.6 - (x - 197) * 0.1) < 0.5 && x < 203 && rng() < 0.8) continue;   // the trodden line
      e.set(rng() * 0.4, rng() * 6.28, rng() * 0.4); q.setFromEuler(e); const s = 0.5 + rng() * 1.3;
      m.compose(v.set(x, FY - 0.004, z), q, sc.set(s, s, s)); peb.setMatrixAt(n++, m);
    }
    peb.count = n; peb.receiveShadow = true; peb.castShadow = false; peb.name = 'rest-chips'; group.add(peb);

    // wear: dark polish where feet and knees and seats came down a thousand times
    const tex = (() => {
      const nn = 32, d = new Uint8Array(nn * nn * 4);
      for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) {
        const u = (i + 0.5) / nn * 2 - 1, w = (j + 0.5) / nn * 2 - 1, r = Math.hypot(u, w);
        const grain = 0.75 + 0.25 * Math.sin(i * 1.7 + Math.sin(j * 0.9) * 2) * Math.sin(j * 1.3 + i * 0.4);
        d.fill(Math.round(255 * Math.max(0, 1 - r * r) ** 1.4 * grain), (j * nn + i) * 4, (j * nn + i) * 4 + 4);
      }
      const t = new THREE.DataTexture(d, nn, nn, THREE.RGBAFormat); t.needsUpdate = true; return t;
    })();
    const wearList = [
      [STONE.x - 0.52, FY + 0.02, STONE.z + 0.1, 0.5, 0.42, 0.4],             // where whoever rested knelt at the stone, facing it and the fire
      [SEAT.x, FY + 0.476, SEAT.z, 0.32, 0.9, 0],                             // the seat's top
      [205.75, FY + 0.39, 4.15, 0.38, 0.32, 0.5],                             // the boulder's
      [RESPAWN.x, FY + 0.02, RESPAWN.z, 0.5, 0.5, 0],
    ];
    for (let k = 0; k < 6; k++) { const t = k / 5; wearList.push([197.3 + t * 5.0, FY + 0.02, 4.6 + t * 0.7, 0.45, 0.7, 0.1]); }
    const wear = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.35, alphaMap: tex, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), wearList.length);
    wearList.forEach(([x, y, z, sx, sz, yaw], i) => { q.setFromAxisAngle(v.set(0, 1, 0), yaw); m.compose(v.set(x, y, z), q, sc.set(sx, 1, sz)); wear.setMatrixAt(i, m); });
    wear.receiveShadow = true; wear.renderOrder = 1; wear.name = 'rest-wear'; wear.computeBoundingSphere(); group.add(wear);
  }

  // ---------------------------------------------------------------- the niche, and what was left in it
  {
    const { a, r, y } = out.niche, parts = [], m = (x, yy, z, ry = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, yy, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
    const p = (da, dr, dy = 0) => { const [x, z] = at(a + da, r + dr); return [x, y + dy, z]; };
    // a small cup, celadon outside and cream in, a crack down one side
    const cup = new THREE.LatheGeometry([[0.0, 0], [0.03, 0.0], [0.042, 0.012], [0.048, 0.05], [0.05, 0.072], [0.044, 0.074], [0.041, 0.052], [0.034, 0.016], [0, 0.012]].map(([u, w]) => new THREE.Vector2(u, w)), 14);
    const cel = new THREE.Color('#86ad9c'), cream = new THREE.Color('#e3d6bd'), crack = new THREE.Color('#3b3129');
    { const [x, yy, z] = p(-0.025, 0.06); parts.push([cup, m(x, yy, z, 0.7), (lp, ln, c) => { c.copy(lp.x * ln.x + lp.z * ln.z < 0 ? cream : cel); if (Math.abs(Math.atan2(lp.x, lp.z) - 1.2) < 0.06 && lp.y > 0.02) c.copy(crack); }]); }
    // a little stack of pebbles, as at the song-stones up the road, and one fallen off it
    const peb = new THREE.DodecahedronGeometry(0.026, 0);
    { const [x, yy, z] = p(0.022, 0.02); let h = 0; [1.25, 1.05, 0.9, 0.75].forEach((s, k) => { parts.push([peb, new THREE.Matrix4().compose(new THREE.Vector3(x + (k % 2 ? 0.004 : -0.003), yy + h + 0.016 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * k, k * 1.3, 0.2)), new THREE.Vector3(s, s * 0.7, s)), ['#b8a88f', '#9f8f78', '#c4b59c', '#a3927a'][k]]); h += 0.032 * s; });
      const [fx, fy, fz] = p(0.03, -0.05); parts.push([peb, m(fx, fy + 0.012, fz, 2), '#ad9c84']); }
    // two fired beads, loose, and a coil of old cord
    const bead = new THREE.SphereGeometry(0.014, 8, 5);
    { const [x, yy, z] = p(-0.004, -0.1); parts.push([bead, m(x, yy + 0.012, z), '#d9c7a3']); const [x2, y2, z2] = p(0.004, -0.12); parts.push([bead, m(x2, y2 + 0.012, z2), '#b0643f']); }
    { const coil = new THREE.TorusGeometry(0.04, 0.006, 4, 16).rotateX(Math.PI / 2); const [x, yy, z] = p(0.008, 0.04); parts.push([coil, m(x, yy + 0.008, z), '#7a6448']); parts.push([coil, m(x + 0.008, yy + 0.018, z + 0.004, 0, 0.8), '#6e5a40']); }
    // a pebble with a hole worn through it, the kind Hiv's stones are pierced like
    { const ring = new THREE.TorusGeometry(0.018, 0.012, 6, 12).rotateX(Math.PI / 2).scale(1.2, 0.8, 1); const [x, yy, z] = p(-0.033, -0.06); parts.push([ring, m(x, yy + 0.01, z, 0.4), '#c7b9a2']); }
    const things = new THREE.Mesh(bakeColoured(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }));
    things.castShadow = false; things.receiveShadow = true; things.name = 'rest-niche-things'; group.add(things);
    const [fx, fz] = at(a, r - 0.25); out.nicheFocus = new THREE.Vector3(fx, y + 0.12, fz);
  }

  // ---------------------------------------------------------------- Kolu's marks, cut in the beam over the fire
  {
    // three marks, a space, and one: the note that goes out, and comes back (as on the Low Gate's lintel)
    const B = out.beams[0], y = (B.y0 + B.y1) / 2, cut = new THREE.MeshStandardMaterial({ color: '#4a3226', roughness: 1, emissive: '#ffb066', emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(B.tx, 0, B.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(B.nx, 0, B.nz));
    const fx = B.mx + B.nx * 0.19, fz = B.mz + B.nz * 0.19;
    const parts = [-0.36, -0.2, -0.04, 0.3].map((d) => [new THREE.CircleGeometry(0.045, 10), new THREE.Matrix4().makeTranslation(fx + B.tx * d, y + 0.02, fz + B.tz * d).multiply(basis), '#ffffff']);
    parts.push([new THREE.PlaneGeometry(0.86, 0.018), new THREE.Matrix4().makeTranslation(fx - B.tx * 0.02, y - 0.075, fz - B.tz * 0.02).multiply(basis), '#ffffff']);
    const marks = new THREE.Mesh(bakeColoured(parts), cut); marks.name = 'rest-kolu-marks'; group.add(marks);
    out.marks = cut;
  }

  // ---------------------------------------------------------------- the bead cord, and an old frayed tie on a post
  {
    // tied under the beam: a cord with a fired bead on it for every spring someone came down this way
    const [x, z] = at(CORD.a, SHELTER.beamR), yTop = FY + CORD.beamY;
    const cord = (len) => new THREE.CylinderGeometry(0.005, 0.005, len, 4, 1).translate(0, -len / 2, 0);
    const bead = new THREE.SphereGeometry(0.017, 7, 5);
    const beadCols = ['#d9c7a3', '#b0643f', '#86ad9c', '#c9a96a', '#e3d6bd'];
    const link = (len, nBeads, from, seed) => {
      const rng = makeRng(seed), parts = [[cord(len), new THREE.Matrix4(), '#7a6448']];
      for (let k = 0; k < nBeads; k++) parts.push([bead, new THREE.Matrix4().makeTranslation((rng() - 0.5) * 0.004, -from - k * 0.036, 0).multiply(new THREE.Matrix4().makeScale(1, 0.8, 1)), beadCols[Math.floor(rng() * 5)]]);
      return new THREE.Mesh(bakeColoured(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
    };
    const top = new THREE.Group(); top.position.set(x, yTop, z);
    const l1 = link(0.46, 8, 0.16, 4601), mid = new THREE.Group(); mid.position.y = -0.46;
    const l2 = link(0.5, 15, 0.0, 4602); l2.castShadow = l1.castShadow = true;
    // and a knot at the end, with the cord's ends left long
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), l2.material); knot.position.y = -0.55;
    top.add(l1, mid); mid.add(l2, knot); group.add(top);
    out.cord = { top, mid, a1: 0, v1: 0, a2: 0, v2: 0, tw: 0, tv: 0, x, y: yTop - 0.95, z };
    // round the west post at shoulder height, an older tie gone grey, its loose end lifting in the wind
    const [px, pz] = at(SHELTER.posts[0], SHELTER.beamR), tie = new THREE.Group(); tie.position.set(px, FY + 1.42, pz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.008, 4, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a7d6a', roughness: 1 }));
    const end = new THREE.Group(); end.position.set(0.215, 0, 0);
    const endMesh = new THREE.Mesh(cord(0.32), ring.material); endMesh.scale.set(1.4, 1, 1.4);
    end.add(endMesh); tie.add(ring, end); group.add(tie);
    out.tie = { end, a: 0, v: 0 };
  }

  return out;
}
