// Kolu's Way: the road out of the First Stratum, east from Liri's stones along the river's old dry bed,
// through the Low Gate and down a valley of shelves to the head of the Makers' stair (layout.js WAY).
//
//   - Kolu's song-stones: every spring Kolu went down this road to trade songs with Ahn-Meru, the lower
//     hollow, and set a small fired stone beside it each time. Touched, each one sings Kolu's name, the
//     note that goes out and comes back (lore.js QUIET 'kolu'). He can find all three.
//   - The Opened Row: Row 18, on the lowest shelf. Every rim in it was opened, and the sand round them
//     has run and set like glaze. What did it is not said here (WORLD.md: never said aloud in the First
//     Stratum). Prints go away down the valley in the glass.
//   - The Way Down: the head of the stair. Ahn-Meru is in sight below. The Second Stratum is not
//     written yet, so the First Stratum ends at the top step (layout.js clampToBounds).

import * as THREE from 'three';
import { makeRng, fbm2 } from '../core/math.js';
import { ROW, stratify } from '../world/strata.js';
import { glowSprite } from './lightLines.js';
import { WAY, WAY_END, terrainHeight, wayDist } from '../world/layout.js';
import { lowY } from '../world/distant.js';
import { wingGeometry, GLAZE } from '../world/fauna.js';
import { Underfoot } from '../world/underfoot.js';

const STORE = 'unwritten.kolu';
const ROW18 = { x0: 88.2, x1: 101.8, z: -7.6 };

/** A song-stone: a squat fired marker, wider at the foot, with a groove round its shoulder for the note. */
function songStoneGeometry(strata, seed) {
  const rng = makeRng(seed), pts = [];
  const r0 = 0.3 + rng() * 0.04, h = 0.62 + rng() * 0.12;
  [[0, r0], [0.12, r0 * 1.02], [0.55, r0 * 0.84], [0.7, r0 * 0.74], [0.74, r0 * 0.66], [0.78, r0 * 0.74], [0.92, r0 * 0.6], [1, r0 * 0.18]]
    .forEach(([v, r]) => pts.push(new THREE.Vector2(r, v * h)));
  const g = new THREE.LatheGeometry(pts, 16);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = 1 + (fbm2(x * 3 + seed, z * 3, 2) - 0.5) * 0.18; P.setX(i, x * k); P.setZ(i, z * k); }
  g.computeVertexNormals();
  return { geo: stratify(g, strata, { row: ROW.FLOOR, amp: 0.01, erosion: 0.02, fracture: 0.03, seed, coord: (p) => p.y * 2.2 + seed * 0.21 }), h };
}

/** The glass round the opened row: a long, ragged sheet laid on the ground. */
function glassGeometry(ground) {
  const nx = 56, nz = 9, pos = [], idx = [], rng = makeRng(1818);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / nz;
    const x = ROW18.x0 + (ROW18.x1 - ROW18.x0) * u, w = 1.15 + 0.7 * fbm2(x * 0.4, 3.1, 2);
    const z = ROW18.z + (v - 0.5) * 2 * w + (fbm2(x * 0.25, 9.0, 2) - 0.5) * 0.6;
    pos.push(x, ground(x, z) + 0.018 + rng() * 0.004, z);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    // ragged: drop cells near the edges at random, so it reads as runs of glaze, not a mat
    const edge = Math.min(j, nz - 1 - j, i, nx - 1 - i);
    if (edge < 2 && rng() < 0.55 - edge * 0.2) continue;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** A soft round dot for the blown sand. Built from numbers, so it needs no canvas. */
function dotTexture(n = 16) {
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2), a = Math.max(0, 1 - r * r);
    d.set([255, 255, 255, Math.round(255 * a)], (j * n + i) * 4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
}

/** As bakeParts, with a colour for each part (for a material with vertexColors). */
function bakeColoured(parts) {
  const out = bakeParts(parts.map(([g, m]) => [g, m])), col = [];
  for (const [geo, , c] of parts) { const n = geo.attributes.position.count; for (let i = 0; i < n; i++) col.push(c[0], c[1], c[2]); }
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

/** Bake a few small parts into one geometry (position and normal only), so a critter is one draw, not six. */
function bakeParts(parts) {
  const pos = [], nor = [], idx = []; let base = 0;
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [geo, m] of parts) {
    const g = geo.index ? geo : geo.toNonIndexed(), P = g.attributes.position, N = g.attributes.normal;
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
    base += P.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setIndex(idx);
  return out;
}

/** Point on the Way's spine at s (0 at the pool end, 1 at the lip), with the side direction. */
function spineAt(s, out, smooth = false) {
  const f = Math.max(0, Math.min(0.9999, s)) * (WAY.length - 1), i = Math.floor(f), t = f - i, a = WAY[i], b = WAY[i + 1];
  out.x = a[0] + (b[0] - a[0]) * t; out.z = a[1] + (b[1] - a[1]) * t; out.hw = a[2] + (b[2] - a[2]) * t;
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; out.sx = -dz / l; out.sz = dx / l;
  if (smooth) {
    // the side direction turned gradually through each bend instead of all at once at the corner, for
    // things that move along at an offset from the spine (else they would jump sideways at every corner)
    const seg = (j) => { const p = WAY[Math.max(0, Math.min(WAY.length - 2, j))], q = WAY[Math.max(0, Math.min(WAY.length - 2, j)) + 1], ll = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / ll, (q[0] - p[0]) / ll]; };
    const [px, pz] = seg(i - 1), [nx, nz] = seg(i + 1);
    const ax = out.sx + px, az = out.sz + pz, bx = out.sx + nx, bz = out.sz + nz;
    let sx = ax * (1 - t) / (Math.hypot(ax, az) || 1) + bx * t / (Math.hypot(bx, bz) || 1), sz = az * (1 - t) / (Math.hypot(ax, az) || 1) + bz * t / (Math.hypot(bx, bz) || 1);
    const sl = Math.hypot(sx, sz) || 1; out.sx = sx / sl; out.sz = sz / sl;
  }
  return out;
}

const WAY_LEN = WAY.reduce((L, p, i) => i ? L + Math.hypot(p[0] - WAY[i - 1][0], p[1] - WAY[i - 1][1]) : 0, 0);   // metres, pool to lip
const DEVIL = { n: 220, life: 11, height: 9 };   // a dust devil: grains, seconds alive, metres tall

// Blown sand: the wind comes up the valley and pours back down the Way in gusts, low over the shelves.
// Each grain keeps to a track at a fixed distance off the spine; the track's ground heights are worked
// out once, so a frame costs a lookup per grain.
const SAND = { n: 420, samples: 160 };

// Kiln-kites over the drop: a pair and a straggler, riding the warm air that comes up the escarpment.
// (centre x, z, radius, height, turn rate). The field names below (birds, lizards, hoppers, beetles, swifts,
// bats) are older than the creatures: they hold kites, shims, spalls, tallies, pipes and cinders.
const KITES = [[146, 2, 19, -1.0, 0.11], [153, 9, 26, 3.5, -0.085], [140, -6, 13, 1.2, 0.14]];

/**
 * One half of a kiln-kite: a thin curved leaf of fired clay, celadon glaze on top running pale at the
 * edge, bare terracotta under, hinged at x = 0 on the mended crack down its middle. Vertex colours.
 */
function kiteHalf(side) {
  const pos = [], col = [], idx = [], NU = 6, NV = 5, s = side;
  const glaze = new THREE.Color('#4f8a80'), pale = new THREE.Color('#b9d8cc'), clay = new THREE.Color('#9b5a3b'), c = new THREE.Color();
  const P = (u, v) => {
    const ch = 0.5 * (1 - u * u) + 0.05, zc = 0.05 - 0.14 * u;
    return [s * 0.82 * u, 0.07 * u * u + 0.018 * Math.sin(Math.PI * v) * (1 - u), zc + (v - 0.5) * ch];
  };
  for (const face of [0, 1]) {
    const base = pos.length / 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU, v = j / NV, [x, y, z] = P(u, v);
      pos.push(x, y - face * 0.007, z);
      if (face) c.copy(clay).multiplyScalar(0.85 + 0.15 * Math.sin(u * 9 + v * 4));
      else c.copy(glaze).lerp(pale, Math.min(1, Math.max(u, Math.abs(v - 0.5) * 2) ** 3 * 0.9 + 0.05 * Math.sin(u * 13 + v * 7)));
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const a = base + j * (NU + 1) + i, b = a + 1, d = a + NU + 1, e = d + 1;
      // upper face up, lower face down, whichever side the half is on
      const up = (face === 0) === (s > 0);
      if (up) idx.push(a, d, b, b, d, e); else idx.push(a, b, d, b, e, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}

/** The mended crack a kiln-kite folds on, with the hole pierced through its fore end that the wind sounds. */
function kiteSpine() {
  return bakeParts([[new THREE.BoxGeometry(0.03, 0.022, 0.52), new THREE.Matrix4().makeTranslation(0, 0.004, 0.02)],
    [new THREE.TorusGeometry(0.03, 0.012, 4, 10).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, 0.016, 0.16)]]);
}

/** A cinder's curl: a flake of kiln ash, cupped, its outer edge still holding a little heat (vertex colours). */
function cinderHalf(side) {
  const pos = [0, 0, 0], col = [], idx = [], N = 6, s = side, ash = new THREE.Color('#2c2725'), ember = new THREE.Color('#ff7a32'), c = new THREE.Color();
  col.push(ash.r, ash.g, ash.b);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI, r = 0.42 + 0.12 * Math.sin(i * 2.7);
    pos.push(s * Math.sin(a) * r, 0.12 * Math.sin(a) ** 2, Math.cos(a) * r * 0.55);
    c.copy(ash).lerp(ember, i === 0 || i === N ? 0.15 : 0.55 + 0.2 * Math.sin(i * 1.9)); col.push(c.r, c.g, c.b);
  }
  for (let i = 1; i <= N; i++) idx.push(...(s > 0 ? [0, i + 1, i] : [0, i, i + 1]));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}

export class KolusWay {
  constructor(world, scene) {
    this.world = world; this.scene = scene;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* */ }
    this.found = new Set(saved.found || []);
    this.group = new THREE.Group(); this.group.name = 'kolus-way';
    const C = world.collision, S = world.site, ground = (x, z) => C.groundHeight(x, z, C.terrain(x, z) + 2.2);
    // where the stair begins (needed by the stair's drifts and wear, built before the rest of the lip)
    this.stairTopY = terrainHeight(S.waydown.x, S.waydown.z);

    // what lies loose along the foot of the walls either side: gravel, small blocks off the beds, dry grass where a
    // night's damp keeps (none on the opened row's glass, or where the stones were sung to)
    { const o = {}, d = (x, z) => wayDist(x, z, o) - o.hw - 0.6;
      this.under = new Underfoot(world, this.group, { id: 'way', box: [54, -17, 121, 14], y: terrainHeight, d, coord: (x, y, z) => y + world.strata.warp(x, y, z), pan: 0.35, grow: 0.7, seed: 23,
        bare: (x, z) => (x > ROW18.x0 - 2 && x < ROW18.x1 + 2 && Math.abs(z - ROW18.z) < 3) || S.kolu.some(([a, b]) => Math.hypot(x - a, z - b) < 1.4) }); }

    // the song-stones
    const mat = new THREE.MeshStandardMaterial({ color: '#b0643f', roughness: 0.82 });
    this.stones = S.kolu.map(([x, z, yaw], k) => {
      const y = ground(x, z), { geo, h } = songStoneGeometry(world.strata, 900 + k * 13);
      const m = new THREE.Mesh(geo, world.mats ? world.mats.arch : mat);
      m.position.set(x, y - 0.04, z); m.rotation.set(0.04 * (k - 1), yaw, -0.03 * k); m.castShadow = true; m.receiveShadow = true;
      this.group.add(m);
      C.addCylinder({ x, z, r: 0.3, y1: y + h - 0.05, walkable: false, climbable: false, blocksCamera: false, tag: 'kolu-stone' });
      const focus = new THREE.Vector3(x, y + h * 0.75, z);
      const glow = glowSprite('#fff1d0', '#e9a35a'); glow.scale.setScalar(0.5); glow.position.copy(focus); this.group.add(glow);
      return { id: 'kolu' + k, k, x, y, z, top: y + h - 0.07, focus, glow, t: k * 1.3, ring: 0 };
    });

    // round each stone a ring of flat set stones, worn where people stood to sing, and a few pebbles left on
    // the ring's west side by whoever came up the road
    {
      const rng = makeRng(933), flat = stratify(new THREE.DodecahedronGeometry(0.13, 0).scale(1, 0.32, 0.8), world.strata, { row: ROW.STONE, amp: 0.01, erosion: 0.02, seed: 933, coord: (p) => p.y * 3 + 2 });
      const peb = stratify(new THREE.DodecahedronGeometry(0.05, 0).scale(1, 0.75, 0.9), world.strata, { row: ROW.FLOOR, amp: 0.005, erosion: 0.01, seed: 934, coord: (p) => p.y * 5 + 4 });
      const nR = 9, nP = 5, mat = world.mats ? world.mats.stone : new THREE.MeshStandardMaterial({ color: '#a08668' });
      const ring = new THREE.InstancedMesh(flat, mat, nR * this.stones.length), pebs = new THREE.InstancedMesh(peb, world.mats ? world.mats.arch : mat, nP * this.stones.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      let ri = 0, pi = 0;
      for (const st of this.stones) {
        for (let k = 0; k < nR; k++) {
          // a gap on the east side, where the singer stands facing the road
          const a = Math.PI * 0.3 + (k / nR) * Math.PI * 1.55 + (rng() - 0.5) * 0.12, r = 0.78 + rng() * 0.1;
          const x = st.x + Math.cos(a) * r, z = st.z + Math.sin(a) * r;
          e.set((rng() - 0.5) * 0.12, a + (rng() - 0.5) * 0.4, (rng() - 0.5) * 0.12); q.setFromEuler(e);
          const k2 = 0.85 + rng() * 0.4; sc.set(k2, k2, k2); v.set(x, ground(x, z) - 0.015, z);
          m.compose(v, q, sc); ring.setMatrixAt(ri++, m);
        }
        let y = 0; const px = st.x - 0.62, pz = st.z + (rng() - 0.5) * 0.3, py = ground(px, pz) + 0.02;
        for (let k = 0; k < nP; k++) {
          // a little stack, the lowest stones the largest; the top one may have fallen off beside it
          const off = k === nP - 1 && rng() < 0.6, s2 = 1.25 - k * 0.15;
          e.set(rng() * 0.3, rng() * 6.28, rng() * 0.3); q.setFromEuler(e); sc.set(s2, s2, s2);
          v.set(px + (off ? 0.14 : (rng() - 0.5) * 0.02), off ? py : py + y, pz + (off ? 0.08 : (rng() - 0.5) * 0.02));
          m.compose(v, q, sc); pebs.setMatrixAt(pi++, m); y += 0.065 * s2;
        }
      }
      ring.receiveShadow = pebs.receiveShadow = true; ring.castShadow = true; ring.name = 'song-rings'; pebs.name = 'song-offerings';
      this.group.add(ring, pebs);
    }
    // when a stone is sung the ground round it answers: the loose grains jump
    {
      const N = 54 * this.stones.length, geo = new THREE.BufferGeometry(), rng = makeRng(935);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'song-grains'; this.group.add(pts); this.grainPts = pts;
      this.grains = { a: Float32Array.from({ length: N }, () => rng() * 6.283), r: Float32Array.from({ length: N }, () => 0.35 + rng() * 0.9), h: Float32Array.from({ length: N }, () => 0.1 + rng() * 0.3) };
      for (const st of this.stones) st.burst = 9;
    }

    // the Long Voice's old bed, where it ran out through the Low Gate: river cobbles, rounded and pale, still
    // lying where the water left them, thick along the banks and thinning where the road wore them down
    {
      const rng = makeRng(1501), N = 150;
      const geo = stratify(new THREE.IcosahedronGeometry(0.1, 1).scale(1.2, 0.55, 0.9), world.strata, { row: ROW.FLOOR, amp: 0.004, erosion: 0.005, seed: 1501, coord: (p) => p.y * 4 + 6 });
      const cob = new THREE.InstancedMesh(geo, world.mats ? world.mats.floor : new THREE.MeshStandardMaterial({ color: '#cbb89a' }), N);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), o = {};
      let n = 0;
      for (let t = 0; t < 900 && n < N; t++) {
        const x = 34 + rng() * 20, side = rng() < 0.5 ? -1 : 1;
        wayDist(x, 0, o);
        // a bank is a band either side of the bed's middle; a few lie out in the middle too
        const across = rng() < 0.82 ? side * (0.9 + rng() * 1.1) : (rng() - 0.5) * 1.2, z = o.z + across;
        if (Math.abs(x - S.gate.x) < 0.5 && Math.abs(z - S.gate.z) < 2.6) continue;   // the sill
        const k = Math.abs(across) < 0.7 ? 0.55 + rng() * 0.5 : 0.8 + rng() * 1.2;
        e.set((rng() - 0.5) * 0.3, rng() * 6.28, (rng() - 0.5) * 0.3); q.setFromEuler(e); sc.set(k, k, k);
        v.set(x, ground(x, z) - 0.02 * k, z);
        m.compose(v, q, sc); cob.setMatrixAt(n++, m);
      }
      cob.count = n; cob.receiveShadow = true; cob.castShadow = false; cob.name = 'old-bed-cobbles';
      this.group.add(cob); this.cobbles = cob;
    }

    // the lip crumbles: now and then a few pebbles break off the edge either side of the causeway and go
    // clicking and bouncing down the face to the low country
    {
      const rng = makeRng(1717), N = 14;
      const geo = stratify(new THREE.DodecahedronGeometry(0.07, 0).scale(1, 0.75, 0.9), world.strata, { row: ROW.STONE, amp: 0.006, erosion: 0.01, seed: 1717, coord: (p) => p.y * 5 + 3 });
      const pb = new THREE.InstancedMesh(geo, world.mats ? world.mats.stone : new THREE.MeshStandardMaterial({ color: '#a08a70' }), N);
      pb.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pb.frustumCulled = false; pb.castShadow = false; pb.name = 'lip-pebbles';
      const z0 = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) pb.setMatrixAt(i, z0);
      this.group.add(pb);
      this.pebbles = { mesh: pb, N, rng, live: [], cool: 8, clickT: 0, m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), sc: new THREE.Vector3() };
    }

    // in a hard gust the wind lifts sand off the lip itself and streams it out over the drop, where the
    // updraft off the face holds it a moment before it thins away
    {
      const N = 110, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.09, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'lip-plume'; this.group.add(pts);
      this.plume = { pts, N, acc: 0, next: 0, age: new Float32Array(N).fill(9), life: new Float32Array(N).fill(1), x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), vz: new Float32Array(N) };
    }


    // sand in the stair: the wind off the Way drops what it carries in the lee of each riser, so every tread
    // near the top holds a low drift along its back edge, deepest in the corners against the parapets
    {
      const rng = makeRng(2323), top = this.stairTopY, x0 = WAY_END + 0.15, run = 0.78, rise = 0.5, W = S.waydown, N = 24 * 4;
      const sandCol = (world.strata && world.strata.colors && world.strata.colors.sand) ? world.strata.colors.sand.clone().multiplyScalar(0.95) : new THREE.Color('#cdb48f');
      const geo = new THREE.SphereGeometry(1, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      const dr = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: sandCol, roughness: 1 }), N);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      let n = 0;
      for (let i = 1; i < 24; i++) {
        const xb = x0 + i * run, y = top - (i + 0.6) * rise, fade = 1 - i / 30;
        // a ridge along the riser foot, broken in two or three, and a heap in each corner
        const parts = [[W.z - 1.55, 0.42, 0.13], [W.z + 1.55, 0.42, 0.13]];
        for (let k = 0, c = rng() < 0.5 ? 2 : 3; k < c; k++) parts.push([W.z - 1.1 + (k + 0.3 + rng() * 0.4) * (2.2 / c), 0.3 + rng() * 0.35, 0.06 + rng() * 0.04]);
        for (const [z, len, h] of parts) {
          if (n >= N || rng() > 0.92 * fade + 0.2) continue;
          e.set(0, (rng() - 0.5) * 0.12, 0); q.setFromEuler(e);
          sc.set(0.11 + rng() * 0.07, h * fade, len * (0.8 + rng() * 0.4));
          v.set(xb + 0.02, y - 0.012, z);
          m.compose(v, q, sc); dr.setMatrixAt(n, m);
          (this.driftAt || (this.driftAt = [])).push({ i: n, x: xb + 0.02, y: y - 0.012, z, r: sc.x, len: sc.z, h: sc.y, h0: sc.y, q: q.clone() });
          n++;
        }
      }
      dr.count = n; dr.receiveShadow = true; dr.castShadow = false; dr.name = 'stair-drifts';
      this.group.add(dr); this.drifts = dr;
      // and in a gust the drifts spill: a thin pour of sand runs off each tread's nose onto the one below
      {
        const SN = 160, sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 3), 3).setUsage(THREE.DynamicDrawUsage));
        sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SN * 4), 4).setUsage(THREE.DynamicDrawUsage));
        { const c = sg.attributes.color.array; for (let i = 0; i < SN; i++) { c[i * 4] = 0.84; c[i * 4 + 1] = 0.75; c[i * 4 + 2] = 0.61; } }
        const sp = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.035, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
        sp.frustumCulled = false; sp.visible = false; sp.name = 'stair-spill'; this.group.add(sp);
        this.spill = { pts: sp, N: SN, next: 0, x0, top, run, rise, wz: W.z, x: new Float32Array(SN), y: new Float32Array(SN), z: new Float32Array(SN), vx: new Float32Array(SN), vy: new Float32Array(SN), floor: new Float32Array(SN), age: new Float32Array(SN).fill(9), acc: 0 };
      }
    }

    // wear on the stair: a thousand years of feet going down the middle have polished a shallow dish into each
    // tread, darker and smoother than the stone around it, and rounded the nosing where the heel came down;
    // two lanes near the top where people passed each other, one further down where they went in file
    {
      const rng = makeRng(2525), top = this.stairTopY, x0 = WAY_END + 0.15, run = 0.78, rise = 0.5, W = S.waydown, n = 32;
      const d = new Uint8Array(n * n * 4);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, r = Math.hypot(u, v);
        const grain = 0.75 + 0.25 * Math.sin(i * 1.7 + Math.sin(j * 0.9) * 2) * Math.sin(j * 1.3 + i * 0.4);
        const a = Math.max(0, 1 - r * r) ** 1.4 * grain; d.fill(Math.round(255 * a), (j * n + i) * 4, (j * n + i) * 4 + 4);
      }
      const tex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); tex.needsUpdate = true;
      const mat = new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.32, metalness: 0, alphaMap: tex, transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const M = 24 * 3 + 2, wear = new THREE.InstancedMesh(geo, mat, M);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      let k = 0;
      const put = (x, y, z, sx, sz, yaw = 0) => { q.setFromAxisAngle(v.set(0, 1, 0), yaw); m.compose(v.set(x, y, z), q, sc.set(sx, 1, sz)); wear.setMatrixAt(k++, m); };
      // the landing, worn where they stood before the first step
      put(W.x + 0.75, top + 0.045, W.z + 0.1, 1.0, 1.9, 0.1);
      for (let i = 0; i < 24; i++) {
        const xc = x0 + (i + 0.5) * run, y = top - (i + 0.6) * rise + 0.004, t = i / 24;
        const lanes = i < 10 ? [-0.55, 0.5] : [(rng() - 0.5) * 0.3];
        for (const lz of lanes) put(xc + 0.05, y, W.z + lz + (rng() - 0.5) * 0.12, 0.5 + rng() * 0.12, (i < 10 ? 0.75 : 1.15) * (1 - t * 0.25), (rng() - 0.5) * 0.15);
        // the nosing: a thin dark rounded strip along the front edge where the heels came down
        put(xc + run / 2 - 0.035, y, W.z + (rng() - 0.5) * 0.1, 0.07, 2.4 - t * 0.4);
      }
      wear.count = k; wear.receiveShadow = true; wear.castShadow = false; wear.name = 'stair-wear'; wear.renderOrder = 1;
      wear.computeBoundingSphere(); this.group.add(wear); this.wear = wear;
    }

    // wind shadows: in the lee of everything that stands on the Way the sand lies in a low tail pointing
    // east, the way the wind goes; the cairns, the gate's posts and sill, the block fallen from the lintel
    {
      const rng = makeRng(2424), G = S.gate, o = {}, list = [];
      for (const [x, z, side] of [[52, -1.1, 1], [63, 1.6, -1], [71.5, 1.5, 1], [81.5, -1.3, -1], [92.5, -2.4, 1], [102.5, 0.4, -1], [110.5, 3.0, 1]]) {
        wayDist(x, z, o); const cz = z + side * Math.min(o.hw - 0.9, 2.2);
        list.push([x + 0.42, cz, 0.32, 0.38, 0.1], [x + 0.95, cz + (rng() - 0.5) * 0.1, 0.6, 0.22, 0.05]);
      }
      for (const s2 of [-1, 1]) list.push([G.x + 0.78, G.z + s2 * 3.05, 0.35, 0.55, 0.14], [G.x + 1.3, G.z + s2 * 3.0, 0.6, 0.35, 0.06]);
      list.push([G.x + 0.42, G.z, 0.16, 2.1, 0.06], [G.x + 3.15, G.z + 1.85, 0.42, 0.75, 0.13], [G.x + 3.8, G.z + 2.1, 0.6, 0.4, 0.05]);
      const sandCol = (world.strata && world.strata.colors && world.strata.colors.sand) ? world.strata.colors.sand.clone().multiplyScalar(0.97) : new THREE.Color('#cdb48f');
      const geo = new THREE.SphereGeometry(1, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      const ws = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: sandCol, roughness: 1 }), list.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      list.forEach(([x, z, rx, rz, h], i) => {
        e.set(0, (rng() - 0.5) * 0.15, 0); q.setFromEuler(e); sc.set(rx, h, rz);
        v.set(x, Math.min(terrainHeight(x - rx * 0.5, z), terrainHeight(x + rx * 0.5, z), terrainHeight(x, z)) - 0.015, z);
        m.compose(v, q, sc); ws.setMatrixAt(i, m);
      });
      ws.receiveShadow = true; ws.castShadow = false; ws.name = 'wind-shadows'; this.group.add(ws); this.windShadows = ws;
    }

    // footprints: out on the Way's loose sand he leaves a trail, which the gusts fill in again
    {
      const N = 96, geo = new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2);
      geo.scale(0.065, 1, 0.13);
      const mat = new THREE.MeshStandardMaterial({ color: '#8f7558', roughness: 1, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const pr = new THREE.InstancedMesh(geo, mat, N);
      pr.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pr.frustumCulled = false; pr.receiveShadow = true; pr.name = 'footprints';
      const z0 = new THREE.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < N; i++) pr.setMatrixAt(i, z0);
      this.group.add(pr);
      this.prints = { mesh: pr, N, age: new Float32Array(N).fill(99), x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), yaw: new Float32Array(N), next: 0, side: 1, lx: 0, lz: 0, has: false, m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    }

    // a little sand kicked up at each footfall out on the Way, carried off down-wind
    {
      const N = 72, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'step-puffs'; this.group.add(pts);
      this.puffs = { pts, N, next: 0, age: new Float32Array(N).fill(9), x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), vz: new Float32Array(N), fl: new Float32Array(N) };
    }

    // the opened row's glass
    const glass = new THREE.Mesh(glassGeometry(ground), new THREE.MeshStandardMaterial({
      color: '#9cc9c0', roughness: 0.12, metalness: 0.05, emissive: '#1d4a46', emissiveIntensity: 0.35, transparent: true, opacity: 0.72, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    glass.receiveShadow = true; glass.renderOrder = 2; glass.name = 'row18-glass';
    this.group.add(glass); this.glass = glass;
    const gx = (ROW18.x0 + ROW18.x1) / 2, gz = ROW18.z + 1.4;
    this.glassFocus = new THREE.Vector3(gx, ground(gx, gz) + 0.4, gz);
    // shards: where the row's glaze cracked as it opened, flakes of it lie loose in the sand round the edges,
    // half buried, catching the sun as he walks past
    {
      const rng = makeRng(1819), n = 64, geo = new THREE.TetrahedronGeometry(0.11, 0);
      geo.scale(1, 0.16, 0.7);
      const sh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#a8d4cb', roughness: 0.15, metalness: 0.1, emissive: '#16403c', emissiveIntensity: 0.3 }), n);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      this.shards = [];
      for (let i = 0; i < n; i++) {
        const side = rng() < 0.5 ? -1 : 1, x = ROW18.x0 - 1 + rng() * (ROW18.x1 - ROW18.x0 + 3);
        const z = ROW18.z + side * (1.4 + rng() * 2.4) + (rng() - 0.5) * 0.6;
        e.set((rng() - 0.5) * 0.9, rng() * 6.28, (rng() - 0.5) * 0.9); q.setFromEuler(e);
        const k = 0.5 + rng() * 1.3; sc.set(k, k, k); v.set(x, ground(x, z) + 0.005, z);
        m.compose(v, q, sc); sh.setMatrixAt(i, m); sh.setColorAt(i, new THREE.Color(1, 1, 1));
        this.shards.push({ x, y: v.y, z, ph: rng() * 6.28, f: 0.6 + rng() * 1.4, tk: 0 });
      }
      sh.instanceColor.setUsage(THREE.DynamicDrawUsage); sh.receiveShadow = true; sh.name = 'row18-shards';
      this.group.add(sh); this.shardMesh = sh; this._c = new THREE.Color();
    }
    // where the stair begins: the lip of the First Stratum
    const W = S.waydown;
    this.stairTopY = terrainHeight(W.x, W.z);
    this.lip = new THREE.Vector3(W.x + 1.8, C.groundHeight(W.x + 1.8, W.z, 200), W.z);
    this.gate = new THREE.Vector3(S.gate.x, ground(S.gate.x, S.gate.z), S.gate.z);

    // blown sand
    {
      const N = SAND.n, M = SAND.samples, rng = makeRng(4040), sp = {};
      this.sand = { off: new Float32Array(N), s: new Float32Array(N), v: new Float32Array(N), hop: new Float32Array(N), h: new Float32Array(N * M), xz: new Float32Array(N * M * 2) };
      const S = this.sand;
      for (let i = 0; i < N; i++) {
        S.off[i] = (rng() * 2 - 1) * 0.85; S.s[i] = rng(); S.v[i] = 0.7 + rng() * 0.6; S.hop[i] = rng() * 6.28;
        for (let k = 0; k < M; k++) {
          spineAt(0.18 + 0.82 * (k / (M - 1)), sp, true);
          const x = sp.x + sp.sx * S.off[i] * sp.hw, z = sp.z + sp.sz * S.off[i] * sp.hw;
          S.xz[(i * M + k) * 2] = x; S.xz[(i * M + k) * 2 + 1] = z; S.h[i * M + k] = terrainHeight(x, z);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.07, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      // the grains' colour never changes: set it once, and each frame only the alpha is written
      { const c = geo.attributes.color.array; for (let i = 0; i < N; i++) { c[i * 4] = 0.86; c[i * 4 + 1] = 0.77; c[i * 4 + 2] = 0.63; } }
      pts.frustumCulled = false; pts.name = 'blown-sand'; pts.visible = false;
      this.group.add(pts); this.sandPts = pts;
      this.gust = 0; this.gustT = 0;
    }
    // kiln-kites over the drop: thin curved leaves of fired clay, glazed on top, that ride the warm air coming
    // up the escarpment. Each is mended down the middle and folds on the mend; the hole pierced in its fore
    // end sounds when the wind goes through it. Made of something the Makers left, like every small life here
    {
      const leaf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.05 });
      const seam = new THREE.MeshStandardMaterial({ color: '#4a2f22', roughness: 0.9 });
      const halfL = kiteHalf(-1), halfR = kiteHalf(1), spine = kiteSpine();
      // (the three are drawn together, one draw for the spines and one for each side's halves; each keeps its
      // own glaze, so each can catch the sun on its own as it banks: a per-kite number lights its glaze)
      const glazeMat = leaf.clone(); glazeMat.emissive = new THREE.Color('#e9fff4'); glazeMat.emissiveIntensity = 1;
      glazeMat.customProgramCacheKey = () => 'kite-glaze-flash';
      glazeMat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlaze; varying float vGlaze;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlaze = aGlaze;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlaze;').replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vGlaze;');
      };
      const flashA = new THREE.InstancedBufferAttribute(new Float32Array(KITES.length), 1).setUsage(THREE.DynamicDrawUsage);
      const hL = halfL.clone(), hR = halfR.clone(); hL.setAttribute('aGlaze', flashA); hR.setAttribute('aGlaze', flashA);
      this._kiteIM = this._instSet('kiln-kite', KITES.length, [[spine, seam], [hL, glazeMat], [hR, glazeMat]]);
      // they throw a real shadow: in the early part of the day it comes back off the drop and goes over the
      // stair head and the last of the Way, a quick shape sliding over the stone and over him
      for (const im of this._kiteIM.ims) im.castShadow = true;
      this._kiteIM.flash = flashA;
      this.birds = KITES.map(([cx, cz, r, h, w], k) => {
        const g = new THREE.Group(), body = new THREE.Object3D(), L = new THREE.Group(), R = new THREE.Group();
        const own = { emissiveIntensity: 0 };
        L.position.x = -0.012; R.position.x = 0.012; g.add(body, L, R);
        g.scale.setScalar(1.35 + k * 0.15); g.name = 'kiln-kite'; this.group.add(g);
        return { g, L, R, ip: [[g, body], [g, L], [g, R]], glaze: own, cx, cz, r, h, w, a: k * 2.1, flap: 0, flapT: 2 + k * 3.1, ph: k };
      });
    }

    // under the Low Gate's lintel: three tubes of fired clay on cords, hung by someone going down the road,
    // so the wind coming up the valley would say who had passed. They swing in the gusts and knock.
    {
      const G = S.gate, ly = C.terrain(G.x, G.z) + 5.5;
      const clay = new THREE.MeshStandardMaterial({ color: '#b5714c', roughness: 0.7, vertexColors: true });
      const cord = new THREE.LineBasicMaterial({ color: '#5a4636' }); this._cordMat = cord;
      this.chimes = [[-1.05, 0.62, 0], [0.05, 0.78, 2], [1.0, 0.54, 4]].map(([dz, len, note], k) => {
        const pivot = new THREE.Group(); pivot.position.set(G.x + (k - 1) * 0.06, ly, G.z + dz); pivot.rotation.order = 'XZY';
        const drop = 0.7 + k * 0.18;
        pivot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -drop, 0)]), cord));
        // each tube carries a sign cut into its side by whoever hung it, rubbed dark: two strokes, a ring and a
        // stroke, three dots; they turn slowly on their cords, so the sign comes round and goes away again
        const cutC = [0.42, 0.36, 0.33], sign = [
          [[0.005, 0.11, 0.004, 0, 0.02, -0.012], [0.005, 0.11, 0.004, 0, 0.02, 0.012]],
          [[0.005, 0.004, 0.032, 0, 0.07, 0], [0.005, 0.1, 0.004, 0, -0.01, 0]],
          [[0.005, 0.012, 0.012, 0, 0.06, 0], [0.005, 0.012, 0.012, 0, 0.02, 0], [0.005, 0.012, 0.012, 0, -0.02, 0]],
        ][k];
        const tubeGeo = bakeColoured([[new THREE.CylinderGeometry(0.04, 0.045, len, 10, 1, true), new THREE.Matrix4(), [1, 1, 1]],
          ...sign.map(([sx, sy, sz, , y, z]) => [new THREE.BoxGeometry(sx, sy, sz), new THREE.Matrix4().makeTranslation(0.0425, y + len * 0.12, z), cutC]),
          // and a groove right round near the top, where the cord's knot sits
          [new THREE.TorusGeometry(0.0405, 0.0022, 3, 12).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, len / 2 - 0.03, 0), cutC]]);
        const tube = new THREE.Mesh(tubeGeo, clay);
        tube.material.side = THREE.DoubleSide; tube.position.y = -drop - len / 2; tube.castShadow = true;
        pivot.add(tube); this.group.add(pivot);
        return { pivot, note, ph: k * 1.9, a: 0, v: 0, tw: 0, tv: 0, at: new THREE.Vector3(pivot.position.x, ly - drop - len / 2, pivot.position.z) };
      });
    }
    this.cryT = 6;

    // Kolu's note cut in the lintel's west face, the side you see coming up the road: three marks, a space,
    // and one, "a note that goes out, and comes back". Once his three stones have been sung they hold light.
    {
      const G = S.gate, gy = C.terrain(G.x, G.z), y = gy + 5.88, x = G.x - 0.5;
      const cut = new THREE.MeshStandardMaterial({ color: '#4a3226', roughness: 1, emissive: '#ffb066', emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const geo = new THREE.CircleGeometry(0.09, 10); geo.rotateY(-Math.PI / 2);
      this.marks = new THREE.Group(); this.marks.name = 'kolu-marks'; this.markMat = cut;
      // (the four marks and the groove under them are one mesh: they never move, and they light together)
      const parts = [-0.75, -0.42, -0.09, 0.62].map((dz) => [geo, new THREE.Matrix4().makeTranslation(x, y, G.z + dz)]);
      // a groove under them, the way a row's name is underlined on its end-post
      parts.push([new THREE.PlaneGeometry(1.75, 0.035).rotateY(-Math.PI / 2), new THREE.Matrix4().makeTranslation(x, y - 0.2, G.z - 0.06)]);
      this.marks.add(new THREE.Mesh(bakeParts(parts), cut));
      this.group.add(this.marks); this.markGlow = 0;
    }

    // moths: after dark a few pale ones find the only lights out here, Kolu's marks once they warm and the
    // glass along the opened row, and flutter at them, bumping in and falling off
    {
      const G = S.gate, gy = C.terrain(G.x, G.z), rng = makeRng(1919), N = 11;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'moths'; this.group.add(pts); this.mothPts = pts;
      // and the moths themselves round the glow: the same glaze moths as everywhere, wings and a small body
      {
        const geo = wingGeometry(), geoL = geo.clone(); geoL.scale(-1, 1, 1);
        { const ix = geoL.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color('#6a5844'), emissiveIntensity: 0.6 });
        const crng = makeRng(1920);
        this.mothWings = [geo, geoL].map((g) => { const im = new THREE.InstancedMesh(g, mat, N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.name = 'moth-wings'; this.group.add(im); return im; });
        const col = Array.from({ length: N }, () => new THREE.Color(GLAZE[Math.floor(crng() * GLAZE.length)]));
        for (const im of this.mothWings) col.forEach((c, i) => im.setColorAt(i, c));
        const bodyG = new THREE.CapsuleGeometry(0.0075, 0.03, 2, 6); bodyG.rotateX(Math.PI / 2); bodyG.translate(0, 0.002, -0.004);
        this.mothBodies = new THREE.InstancedMesh(bodyG, new THREE.MeshLambertMaterial({ color: '#5a4636' }), N);
        this.mothBodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mothBodies.frustumCulled = false; this.mothBodies.name = 'moth-bodies'; this.group.add(this.mothBodies);
        this.mothWingMat = mat;
      }
      this.moths = [];
      for (let i = 0; i < N; i++) {
        const atMarks = i < 5;
        const hx = atMarks ? G.x - 0.85 : ROW18.x0 + 0.8 + rng() * (ROW18.x1 - ROW18.x0 - 1.6);
        const hz = atMarks ? G.z - 0.2 + (rng() - 0.5) * 0.8 : ROW18.z + (rng() - 0.5) * 1.2;
        const hy = atMarks ? gy + 5.88 : terrainHeight(hx, hz) + 0.35 + rng() * 0.3;
        this.moths.push({ atMarks, hx, hy, hz, r: 0.18 + rng() * 0.35, a: rng() * 6.283, fa: (rng() < 0.5 ? -1 : 1) * (2.2 + rng() * 1.6), ph: rng() * 9, bump: 0, cool: rng() * 3, lookT: i * 0.03, lureB: null,
          // every field it will ever carry, set now, so they all keep one shape
          sit: 0, lure: 0, lp: null, lx: null, ly: null, lz: null, yaw: null, pitch: 0, noted: false, day: null, ox: undefined, oy: 0, oz: 0 });
      }
    }

    // dry brush: balls of dead shrub the gusts break loose and roll down the shelves, bouncing, till they
    // fetch up against a rock or go over the lip
    {
      const mat = new THREE.LineBasicMaterial({ color: '#8a6f4f', transparent: true, opacity: 0.9 });
      const rng = makeRng(919);
      this.brush = [0, 1, 2].map((k) => {
        const v = [], R = 0.34 + k * 0.07;
        for (let i = 0; i < 70; i++) {
          // twigs: short crooked strokes over a rough sphere
          const a = rng() * 6.283, b = Math.acos(rng() * 2 - 1), r = R * (0.75 + rng() * 0.3);
          const x = Math.sin(b) * Math.cos(a) * r, y = Math.cos(b) * r, z = Math.sin(b) * Math.sin(a) * r, l = 0.12 + rng() * 0.16;
          v.push(x, y, z, x + (rng() - 0.5) * l, y + (rng() - 0.5) * l, z + (rng() - 0.5) * l);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        const m = new THREE.LineSegments(g, mat); m.visible = false; m.name = 'dry-brush'; this.group.add(m);
        return { m, R, s: 0, off: 0, live: false, hop: 0, vy: 0, y: 0, roll: 0, wait: 3 + k * 7 };
      });
      // a hard bounce snaps a twig or two off: they lie where they fell, crooked, till the wind takes them
      const TN = 30, tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 6), 3).setUsage(THREE.DynamicDrawUsage));
      const tw = new THREE.LineSegments(tg, mat); tw.frustumCulled = false; tw.visible = false; tw.name = 'brush-twigs'; this.group.add(tw);
      this.twigs = { mesh: tw, N: TN, next: 0, age: new Float32Array(TN).fill(99), x: new Float32Array(TN), y: new Float32Array(TN), z: new Float32Array(TN), a: new Float32Array(TN), l: new Float32Array(TN), any: false };
    }

    // shims: the little wedges of dressed stone the Makers knocked into a joint to true a course. Some of
    // them got up. They lie out on the warm tops of the Way's boulders, the gate's sill and the stair-head
    // bench, square themselves to the lines of the Way, tap themselves home now and then, lift their thick
    // end to watch him, and slide off to the next stone when he comes too close
    {
      const skin = new THREE.MeshStandardMaterial({ color: '#cbb89c', roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: '#8b7458', roughness: 0.9 });
      const top = (x, z) => C.groundHeight(x, z, C.terrain(x, z) + 4);
      const G = S.gate;
      // the gate's sill, where two of the shims' stones are: its ends butt against the posts' inner faces
      this._sill = { x: G.x, z: G.z, half: 2.5 };
      const spots = [[70, -3.5], [77, 6.5], [90, 7.5], [104, 7], [112, -1.5], [84.5, -8.5], [99, -6.5], [G.x, G.z - 1.2], [G.x, G.z + 1.6], [74, -6.5], [63, 3.4], [95, 4.5], [108, 2.5], [S.waydown.x + 0.5, S.waydown.z - 1.9], [S.waydown.x - 0.2, S.waydown.z - 1.85]]
        .map(([x, z]) => ({ x, z, y: top(x, z) }));
      this.lizSpots = spots; this._top = top;
      // the wedge: thick and square at the head end, tapering to a chisel edge, tooled along its length
      const wedgeG = (() => {
        const g = new THREE.BoxGeometry(0.09, 0.05, 0.22, 1, 1, 4), P = g.attributes.position;
        for (let i = 0; i < P.count; i++) {
          const z = P.getZ(i), t = (0.11 - z) / 0.22;   // 0 at the head, 1 at the edge
          P.setY(i, P.getY(i) * (1 - 0.86 * t) + 0.025 * (1 - 0.86 * t) - 0.003 * t);
          P.setX(i, P.getX(i) * (1 - 0.18 * t));
        }
        g.computeVertexNormals(); return g;
      })();
      const headG = new THREE.BoxGeometry(0.096, 0.056, 0.05);
      const tipG = new THREE.BoxGeometry(0.06, 0.006, 0.06);
      const pinG = new THREE.BoxGeometry(0.014, 0.014, 0.03);
      // the four pins never move against the body, so they are one mesh
      const pinsG = bakeParts([[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([lx, lz]) => [pinG, new THREE.Matrix4().compose(new THREE.Vector3(lx * 0.05, 0.006, lz * 0.06), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), lx * lz * 0.6), new THREE.Vector3(1, 1, 1))]));
      // (all six are drawn together, five draws for the lot rather than five apiece: each shim keeps empty parts
      // to move about, and their places are copied into the shared meshes after they move)
      const SHIMS = [0, 2, 13, 5, 7, 9], NS = SHIMS.length, inst = (geo, m) => { const im = new THREE.InstancedMesh(geo, m, NS); im.frustumCulled = false; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.name = 'shim'; this.group.add(im); return im; };
      this._shimIM = { body: inst(wedgeG, skin), head: inst(headG, skin), tool: inst(new THREE.BoxGeometry(0.098, 0.004, 0.004), dark), tail: inst(tipG, dark), pins: inst(pinsG, dark), m: new THREE.Matrix4(), m2: new THREE.Matrix4(), zero: new THREE.Matrix4().makeScale(0, 0, 0), on: false };
      this.lizards = SHIMS.map((si, k) => {
        const g = new THREE.Group(), body = new THREE.Object3D();
        body.position.y = 0.012;
        // the head is the struck end: it lifts and turns to look; the chisel edge is what flicks
        const head = new THREE.Object3D(); head.position.set(0, 0.034, 0.1);
        const tool = new THREE.Object3D(); tool.position.set(0, 0.029, 0.0); head.add(tool);   // a tool line across the struck face
        const tail = new THREE.Object3D(); tail.position.set(0, 0.008, -0.13);
        g.add(body, head, tail);
        // four stone pins under it for legs, short, set splayed
        g.add(new THREE.Object3D());
        const sp = spots[si]; g.position.set(sp.x + 0.1, sp.y, sp.z); g.rotation.y = k * 1.3; g.scale.setScalar(1.3); g.visible = false; g.name = 'shim';
        this.group.add(g);
        return { g, body, head, tool, tail, pins: g.children[3], spot: si, run: null, bob: 2 + k, t: k, baseY: sp.y };
      });
    }

    // spalls: the chips struck off when the Makers dressed their stone, lying all along the Way. Some of them
    // are alive. Each keeps two flakes of mica folded under it; walk up on one and it springs with a knap
    // and a flash of mica and comes down a few strides off, a chip again
    {
      const rng = makeRng(2121), body = new THREE.MeshStandardMaterial({ color: '#b9a385', roughness: 0.9, flatShading: true });
      const wing = new THREE.MeshStandardMaterial({ color: '#dfe6e4', roughness: 0.2, metalness: 0.55, side: THREE.DoubleSide, emissive: '#5a6466', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
      const wG = new THREE.CircleGeometry(0.026, 5).scale(1.2, 0.75, 1).rotateX(-Math.PI / 2);
      this.spallWing = wing;
      // a chip: a flattened, faceted lump with one face broken flat
      const hopBody = (() => {
        const g = new THREE.IcosahedronGeometry(0.03, 0).scale(1.25, 0.42, 0.9), P = g.attributes.position;
        for (let i = 0; i < P.count; i++) if (P.getY(i) < 0) P.setY(i, P.getY(i) * 0.3);
        g.translate(0, 0.011, 0); g.computeVertexNormals(); return g;
      })();
      // (all nine are drawn together: one draw for the chips and one for each side's flakes)
      this._spallIM = this._instSet('spall', 9, [[hopBody, body], [wG, wing], [wG, wing]]);
      this.hoppers = Array.from({ length: 9 }, (_, k) => {
        const g = new THREE.Group(); g.name = 'spall';
        const bo = new THREE.Object3D(); g.add(bo);
        const wl = new THREE.Object3D(), wr = new THREE.Object3D();
        wl.position.set(-0.03, 0.02, 0); wr.position.set(0.03, 0.02, 0); wl.visible = wr.visible = false; g.add(wl, wr);
        const sp = {}; spineAt(0.25 + rng() * 0.62, sp);
        const off = (rng() < 0.5 ? -1 : 1) * (0.45 + rng() * 0.45), x = sp.x + sp.sx * off * sp.hw, z = sp.z + sp.sz * off * sp.hw;
        g.position.set(x, this._top(x, z), z); g.rotation.y = rng() * 6.28; g.scale.setScalar(1.6); g.visible = false;
        this.group.add(g);
        return { g, wl, wr, ip: [[g, bo], [g, wl], [g, wr]], hx: x, hz: z, hop: null, rest: 0 };
      });
      // the dead chips they lie among, scattered about each one's patch, so a live one is only a chip till it moves
      {
        const N = 9 * 14, chips = new THREE.InstancedMesh(hopBody, body, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), o = {};
        let n = 0;
        for (const h of this.hoppers) for (let i = 0; i < 14; i++) {
          const a = rng() * 6.283, r = 0.2 + rng() * 2.2, x = h.hx + Math.cos(a) * r, z = h.hz + Math.sin(a) * r;
          if (wayDist(x, z, o) > o.hw * 0.95) continue;
          e.set((rng() - 0.5) * 0.3, rng() * 6.283, (rng() - 0.5) * 0.3); q.setFromEuler(e);
          const k = 1.1 + rng() * 0.9; sc.set(k * (0.8 + rng() * 0.4), k, k * (0.8 + rng() * 0.4));
          m.compose(v.set(x, this._top(x, z) - 0.004, z), q, sc); chips.setMatrixAt(n++, m);
        }
        chips.count = n; chips.castShadow = false; chips.receiveShadow = true; chips.name = 'dead-spalls'; chips.computeBoundingSphere();
        this.group.add(chips); this.deadChips = chips;
      }
    }

    // tallies: the Makers counted everything, and counted it in fired clay tokens, a stamped mark on each.
    // After dark the tallies come up out of the sand and walk the Way on six thin legs, slowly, and now and
    // then one stops and stands up on its edge and turns, slowly, as if it were being counted; close to
    // him they drop flat and hurry off
    {
      const rng = makeRng(2525), shell = new THREE.MeshStandardMaterial({ color: '#a8603e', roughness: 0.6 });
      const mark = new THREE.MeshStandardMaterial({ color: '#4b2a1c', roughness: 0.9 });
      const legG = new THREE.BoxGeometry(0.03, 0.003, 0.003);
      const legAt = (sx, sz) => [legG, new THREE.Matrix4().makeTranslation(sx * 0.014, 0.004, sz)];
      const tripods = [bakeParts([legAt(-1, -0.01), legAt(1, 0), legAt(-1, 0.01)]), bakeParts([legAt(1, -0.01), legAt(-1, 0), legAt(1, 0.01)])];
      const beetleBody = bakeParts([[new THREE.CylinderGeometry(0.019, 0.02, 0.011, 12), new THREE.Matrix4().makeTranslation(0, 0.0095, 0)]]);
      // the marks stamped in them differ, the way a count is kept in ones and fives: a ring with a stroke, a
      // ring with a dot, two strokes, three strokes, a ring alone
      const Y = 0.0152, ringP = () => [new THREE.TorusGeometry(0.0095, 0.0018, 3, 10).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, Y, 0)];
      const bar = (x) => [new THREE.BoxGeometry(0.0022, 0.001, 0.014), new THREE.Matrix4().makeTranslation(x, Y, 0)];
      const stamps = [bakeParts([ringP(), bar(0)]), bakeParts([ringP(), [new THREE.CylinderGeometry(0.0025, 0.0025, 0.001, 6), new THREE.Matrix4().makeTranslation(0, Y, 0)]]),
        bakeParts([bar(-0.004), bar(0.004)]), bakeParts([bar(-0.006), bar(0), bar(0.006)]), bakeParts([ringP()])];
      // they keep in three little colonies along the Way, three to each, the way tokens are kept in a pile
      // (all nine are drawn together, one draw for each part and each kind of mark, not four apiece)
      this._tallyIM = this._instSet('tally', 9, [[beetleBody, shell], [tripods[0], shell], [tripods[1], shell], ...stamps.map((st) => [st, mark])]);
      this.beetles = Array.from({ length: 9 }, (_, k) => {
        const g = new THREE.Group(); g.name = 'tally';
        const body = new THREE.Object3D(), stamp = new THREE.Object3D(); g.add(body, stamp);
        // six legs walked as two tripods (front and back on one side with the middle on the other), each
        // tripod one mesh
        const legs = tripods.map(() => { const l = new THREE.Object3D(); g.add(l); return l; });
        const ip = [[g, body], [g, legs[0]], [g, legs[1]], ...stamps.map((_, j) => j === k % stamps.length ? [g, stamp] : null)];
        const sp = {}; spineAt([0.38, 0.6, 0.82][k % 3] + (rng() - 0.5) * 0.04, sp);
        const off = (rng() - 0.5) * 1.4, x = sp.x + sp.sx * off * sp.hw, z = sp.z + sp.sz * off * sp.hw;
        g.position.set(x, terrainHeight(x, z), z); g.rotation.y = rng() * 6.28; g.scale.setScalar(1.7); g.visible = false;
        this.group.add(g);
        return { g, legs, ip, hx: x, hz: z, pause: rng() * 3, turn: 0, t: rng() * 9 };
      });
    }

    // where each tally went down at first light the sand is lifted in a low round heave, like a coin under a
    // cloth; it is gone again when it comes up at dusk
    {
      const geo = new THREE.SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      const mat = world.mats ? world.mats.ground : new THREE.MeshStandardMaterial({ color: '#cdb38e', roughness: 1 });   // the ground's own material, so the heave reads as the sand itself
      const hv = new THREE.InstancedMesh(geo, mat, this.beetles.length); hv.instanceMatrix.setUsage(THREE.DynamicDrawUsage); hv.receiveShadow = true; hv.name = 'tally-heaves';
      this.group.add(hv); this.heaves = hv; this._heaveT = -1;
    }

    // round each colony, broken tallies: halves and thirds of tokens that cracked and never got up again,
    // half sunk in the sand and bleached on top, the stamps on them worn faint. By day they are all that
    // shows of the colony
    {
      const rng = makeRng(2626);
      const half = bakeParts([[new THREE.CylinderGeometry(0.019, 0.02, 0.011, 8, 1, false, 0, Math.PI), new THREE.Matrix4().makeTranslation(0, 0.0055, 0)],
        [new THREE.BoxGeometry(0.039, 0.011, 0.0012), new THREE.Matrix4().makeTranslation(0, 0.0055, 0)]]);
      const mat = new THREE.MeshStandardMaterial({ color: '#b98a6c', roughness: 0.92 });
      const N = 24, im = new THREE.InstancedMesh(half, mat, N); im.name = 'broken-tallies'; im.receiveShadow = true;
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      this.brokenTallies = [];
      for (let i = 0; i < N; i++) {
        const B = this.beetles[(i % 3) + 3 * Math.floor(rng() * 3)], a = rng() * 6.28, r = 0.3 + rng() * 1.6;
        const x = B.hx + Math.cos(a) * r, z = B.hz + Math.sin(a) * r, s = 1.5 + rng() * 0.4;
        e.set((rng() - 0.5) * 0.5, rng() * 6.28, (rng() - 0.5) * 0.5); q.setFromEuler(e);
        v.set(x, terrainHeight(x, z) - 0.004 - rng() * 0.01, z); sc.set(s, s, s * (rng() < 0.35 ? 0.6 : 1));
        m.compose(v, q, sc); im.setMatrixAt(i, m);
        this.brokenTallies.push([x, z]);
      }
      this.group.add(im);
    }

    // shim scrapes: a sliding shim's tooled underside scores the dust where it goes, a pale line that the
    // wind wipes out again
    {
      const N = 90, geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ color: '#e2d6bf', roughness: 1, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const sc = new THREE.InstancedMesh(geo, mat, N); sc.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sc.frustumCulled = false; sc.name = 'shim-scrapes';
      const z0 = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) sc.setMatrixAt(i, z0);
      this.group.add(sc);
      this.scrapes = { mesh: sc, N, next: 0, any: false, age: new Float32Array(N).fill(99), x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), yaw: new Float32Array(N), m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    }

    // contact shadows: a soft dark patch under each small life that sits on the ground, so they sit in the
    // sand and on the stones instead of floating over them; the sun's shadow map is too coarse to give them one
    {
      const N = 26, geo = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: '#24180f', map: dotTexture(32), transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const bl = new THREE.InstancedMesh(geo, mat, N); bl.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bl.frustumCulled = false; bl.name = 'contact-shadows';
      this.group.add(bl);
      this.blobs = { mesh: bl, N, m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), z0: new THREE.Matrix4().makeScale(0, 0, 0) };
    }

    // tally tracks: where a tally walks the sand at night it stitches two fine rows of pin-pricks behind it,
    // the way a beetle would if anything here were a beetle; the gusts fill them in by morning
    {
      const N = 160, geo = new THREE.CircleGeometry(1, 5).rotateX(-Math.PI / 2);
      geo.scale(0.007, 1, 0.011);
      const mat = new THREE.MeshStandardMaterial({ color: '#7d6448', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const tr = new THREE.InstancedMesh(geo, mat, N);
      tr.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tr.frustumCulled = false; tr.name = 'tally-tracks';
      const z0 = new THREE.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < N; i++) tr.setMatrixAt(i, z0);
      this.group.add(tr);
      this.ttracks = { mesh: tr, N, age: new Float32Array(N).fill(99), x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), yaw: new Float32Array(N), next: 0, m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), any: false };
    }

    // haze over the low country: long soft banks of lifted dust drifting slowly east past Ahn-Meru, so the
    // view from the lip has air in it
    {
      const tex = dotTexture(32), rng = makeRng(1201), A = S.ahnMeru;
      this.haze = Array.from({ length: 11 }, (_, k) => {
        const m = new THREE.SpriteMaterial({ map: tex, color: '#d9c7a8', transparent: true, opacity: 0, depthWrite: false, fog: true });
        const sp = new THREE.Sprite(m), w = 50 + rng() * 60;
        sp.scale.set(w, w * (0.16 + rng() * 0.1), 1); sp.visible = false; sp.name = 'low-haze'; sp.renderOrder = 1;
        this.group.add(sp);
        return { sp, x: 150 + rng() * 230, z: A.z - 70 + rng() * 150, y: -52 + rng() * 14, v: 0.6 + rng() * 0.9, o: 0.1 + rng() * 0.12, ph: rng() * 6.28 };
      });
    }

    // mist in the old bed at twilight: cold air runs down the Long Voice's dry channel and lies there in low
    // pale banks either side of the gate, drifting with the air and torn away by a gust
    {
      const tex = dotTexture(32), rng = makeRng(1414);
      this.mist = Array.from({ length: 10 }, (_, i) => {
        const m = new THREE.SpriteMaterial({ map: tex, color: '#cdd0d6', transparent: true, opacity: 0, depthWrite: false, fog: true });
        const sp = new THREE.Sprite(m), w = 5 + rng() * 6;
        sp.scale.set(w, w * (0.11 + rng() * 0.05), 1); sp.visible = false; sp.name = 'bed-mist'; sp.renderOrder = 1;
        this.group.add(sp);
        return { sp, i, u: rng(), v: 0.004 + rng() * 0.004, off: (rng() - 0.5) * 1.4, o: 0.16 + rng() * 0.12, ph: rng() * 6.28, h: 0.25 + rng() * 0.3 };
      });
    }

    // at night the kites are gone and cinders come out of the cracks in the escarpment: curled flakes of the
    // ash of the Makers' kilns, still holding a little of the heat at their edges, flickering and tumbling
    // over the stair head and through the gate
    {
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, emissive: '#ff6a24', emissiveIntensity: 0 });
      this.cinderMat = mat;
      // the sparks they shed when they tumble hard: a few orange motes that drop and go out
      {
        const N = 40, geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
        geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
        pts.frustumCulled = false; pts.visible = false; pts.name = 'cinder-sparks'; this.group.add(pts);
        this.sparks = { pts, N, next: 0, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), vy: new Float32Array(N), age: new Float32Array(N).fill(9) };
      }
      const W = S.waydown, G = S.gate, rng = makeRng(707);
      const homes = [[W.x + 2, C.terrain(W.x, W.z) + 3.2, W.z], [W.x - 4, C.terrain(W.x - 4, W.z) + 4, W.z - 3], [G.x + 1, C.terrain(G.x, G.z) + 3.6, G.z],
        [104, C.terrain(104, -5) + 4, -5], [W.x + 5, C.terrain(W.x, W.z) + 2, W.z + 1]];
      // the little warm pool each one throws on the ground under it when it comes down low (one draw for all)
      {
        const pm = new THREE.MeshBasicMaterial({ map: dotTexture(32), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm, homes.length);
        pools.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(homes.length * 3), 3);
        pools.frustumCulled = false; pools.visible = false; pools.name = 'cinder-pools'; pools.renderOrder = 2;
        this.group.add(pools); this.pools = pools;
      }
      // (all five are drawn together: two draws for the lot, one for each half)
      this._cinderIM = this._instSet('cinder', homes.length, [[cinderHalf(-1), mat], [cinderHalf(1), mat]]);
      this.bats = homes.map(([hx, hy, hz], k) => {
        const g = new THREE.Group(), L = new THREE.Group(), R = new THREE.Group();
        g.add(L, R); g.ip = [[g, L], [g, R]]; g.scale.setScalar(0.4); g.visible = false; g.name = 'cinder';
        this.group.add(g);
        return { g, L, R, ip: g.ip, hx, hy, hz, a: rng() * 6.28, b: rng() * 6.28, fa: 1.3 + rng() * 0.9, fb: 2.1 + rng() * 1.1, r: (2.5 + rng() * 2.5) * (k === 2 ? 0.6 : 1), ph: k, dart: 0, up: [0.05, 0.3, 0.15, 0.4, 0][k] ?? 0.2, under: true, con: 0, last: new THREE.Vector3(hx, hy, hz) };
      });
    }

    // pipes at dusk: lengths of the clay pipe the Makers laid to carry the Long Voice, the stream that left by
    // the gate. Between the kites going and the cinders coming they fly high over the gate in wide fast loops,
    // spinning on their length as they go, and every so often the whole party comes down the old bed and
    // through the gate in a line, hooting with the wind in their bores, the way the water went
    {
      const mat = new THREE.MeshStandardMaterial({ color: '#8f5536', roughness: 0.75, side: THREE.DoubleSide });
      const inner = new THREE.MeshStandardMaterial({ color: '#2b1912', roughness: 1, side: THREE.BackSide });
      const tubeG = new THREE.CylinderGeometry(0.075, 0.085, 0.62, 10, 1, true).rotateX(Math.PI / 2);
      const collarG = new THREE.TorusGeometry(0.088, 0.014, 4, 10);
      // the outside of the tube and its collar are one mesh
      const shellG = bakeParts([[tubeG, new THREE.Matrix4()], [collarG, new THREE.Matrix4().makeTranslation(0, 0, 0.29)]]);
      const finG = (s) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.2, s * 0.62, 0, -0.18, 0, 0, -0.26], 3)); g.computeVertexNormals(); return g; };
      const G = S.gate, rng = makeRng(808), gy = C.terrain(G.x, G.z);
      // their loops go round high over the Low Gate's cut, above the walls either side of it (about 25 m up)
      this.swiftC = new THREE.Vector3(G.x + 12, gy + 30, G.z + 1);
      // (all seven are drawn together: four draws for the lot, not four apiece. Each pipe keeps its own empty
      // groups to move about, and their places are copied into the shared meshes after they move)
      const NP = 7, inst = (geo, m) => { const im = new THREE.InstancedMesh(geo, m, NP); im.frustumCulled = false; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.name = 'pipe'; this.group.add(im); return im; };
      const glowMat = inner.clone(); glowMat.emissive = new THREE.Color('#ff5a1e'); glowMat.emissiveIntensity = 1;
      // (the glow in each bore is its own: a per-pipe number scales the bore's red)
      glowMat.customProgramCacheKey = () => 'pipe-bore-glow';
      glowMat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vGlow;');
      };
      const boreG = tubeG.clone(); boreG.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(NP), 1).setUsage(THREE.DynamicDrawUsage));
      this._pipeIM = { shell: inst(shellG, mat), bore: inst(boreG, glowMat), finL: inst(finG(-1), mat), finR: inst(finG(1), mat), glow: boreG.attributes.aGlow, m: new THREE.Matrix4(), on: false };
      this.swifts = Array.from({ length: NP }, (_, k) => {
        const g = new THREE.Group(), L = new THREE.Group(), R = new THREE.Group();
        // two thin fins of clay along its sides, swept back; the tube spins on its length between them
        L.position.x = -0.07; R.position.x = 0.07;
        const tube = new THREE.Group();
        const innerMat = { emissiveIntensity: 0 };
        g.add(tube, L, R);
        g.scale.setScalar(0.42); g.visible = false; g.name = 'pipe'; this.group.add(g);
        return { g, L, R, tube, innerMat, glow: 0, spin: (rng() < 0.5 ? -1 : 1) * (5 + rng() * 4), a: rng() * 6.28, fa: (k % 2 ? 1 : -1) * (0.45 + rng() * 0.3), r: 8 + rng() * 9, ry: 0.5 + rng() * 0.4, hy: rng() * 4, ph: rng() * 9, last: new THREE.Vector3(), lastYaw: 0 };
      });
      this.swiftParty = { t: -1, cool: 12, gy, G };
      // between dusk and dusk they lie in the Long Voice's old bed west of the gate, end to end along its
      // middle, the way they were laid to carry the water, a little out of true where each came down
      { const o = {}, e = new THREE.Euler();
        this.swifts.forEach((w, k) => {
          const x = G.x - 6.2 + k * 0.275 + (rng() - 0.5) * 0.03; wayDist(x, 0, o);
          const z = o.z + (rng() - 0.5) * 0.06, x2 = x + 1; wayDist(x2, 0, o);
          const yaw = Math.atan2(x2 - x, o.z - z) + (rng() - 0.5) * 0.12;
          w.rest = new THREE.Vector3(x, C.terrain(x, z) + 0.03, z);
          w.restQ = new THREE.Quaternion().setFromEuler(e.set(0, yaw, 0, 'YXZ'));
        }); }
      this._pipeFly = 0;
    }

    // out here the sky is the whole sky: on a clear night now and then a meteor scratches across it
    {
      const N = 16, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'meteor'; pts.renderOrder = 2; this.group.add(pts);
      this.meteor = { pts, N, t: -1, life: 1, cool: 20, o: new THREE.Vector3(), d: new THREE.Vector3(), speed: 0, bright: 1 };
    }

    // a dust devil: in the strongest gusts one stands up off a shelf, walks a little way down the Way
    // leaning with the wind, and falls apart
    {
      const N = DEVIL.n, geo = new THREE.BufferGeometry(), rng = makeRng(4141);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.name = 'dust-devil'; pts.visible = false;
      this.group.add(pts); this.devilPts = pts;
    }

    // at the lip, in the heat of the day, fine grit comes up the face on the warm air: a few flecks at a time
    // rising out of the drop beside the stair, some carried up over the edge and let down on the lip, some
    // pushed back out over the drop when a gust comes down the Way against it; now and then one catches the sun
    {
      const N = 120, geo = new THREE.BufferGeometry(), rng = makeRng(7373);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      { const c = geo.attributes.color.array; for (let i = 0; i < N; i++) { const t = rng(); c[i * 4] = 0.86 + 0.08 * t; c[i * 4 + 1] = 0.79 + 0.06 * t; c[i * 4 + 2] = 0.66 + 0.04 * t; } }
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.075, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.name = 'lip-grit'; pts.visible = false; this.group.add(pts);
      this.lipGrit = { pts, N, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), age: new Float32Array(N).fill(99), life: new Float32Array(N).fill(1), ph: Float32Array.from({ length: N }, () => rng() * 6.283), glint: Float32Array.from({ length: N }, () => rng()), acc: 0, next: 0, clear: true };
      const G = this.lipGrit; G.pc = G.ph.map(Math.cos); G.ps = G.ph.map(Math.sin); G.pc2 = G.ph.map((v) => Math.cos(v * 1.7)); G.ps2 = G.ph.map((v) => Math.sin(v * 1.7));
    }

    // and far out over the low country, by day, a few more kites turn on the warm air going up off the plain, two
    // loose circles of specks well below the lip, drifting slowly east with the wind; seen from above they are
    // their glazed backs, and one flashes now and then as it banks and the sun takes the glaze
    {
      const N = 9, geo = new THREE.BufferGeometry(), rng = makeRng(8181);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.name = 'far-kites'; pts.visible = false; this.group.add(pts);
      const seed = (C, first) => { C.x = first ? 160 + rng() * 90 : 150 + rng() * 20; C.z = 4.6 + (rng() - 0.5) * 80; C.h = 24 + rng() * 18; };
      const C = [0, 1].map((j) => { const c = { j }; seed(c, true); return c; });
      this.farKites = { pts, N, C, seed, k: Array.from({ length: N }, (_, i) => ({ c: i < 5 ? 0 : 1, r: 5 + rng() * 5, w: (0.22 + rng() * 0.16) * (rng() < 0.8 ? 1 : -1), a: rng() * 6.283, dy: rng() * 6, ph: rng() * 6.283 })) };
    }

    // and at night, all along the escarpment away to either side of the stair, the far cracks give up their cinders
    // too: a point of glow on the face that brightens a while, then a spark that climbs away from it, slowly, out
    // over the drop, flickering, and goes out (seen from the lip and the stair head, too far off to be more)
    {
      const N = 36, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      { const c = geo.attributes.color.array; for (let i = 0; i < N; i++) { c[i * 4] = 1; c[i * 4 + 1] = 0.45; c[i * 4 + 2] = 0.16; } }
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.4, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.name = 'far-cinders'; pts.visible = false; this.group.add(pts);
      this.farCin = { pts, N, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), age: new Float32Array(N).fill(99), life: new Float32Array(N).fill(1), hold: new Float32Array(N), vy: new Float32Array(N), ph: new Float32Array(N), acc: 0, next: 0, clear: true };
    }

    // at first light the low country lies under mist: pale sheets on the plain below the lip, long and thin,
    // drifting a little east, that thin and go as the sun gets up (the cold air of the night pooled down there)
    {
      const N = 9, rng = makeRng(9191), tex = dotTexture(64); tex.magFilter = tex.minFilter = THREE.LinearFilter;
      const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.9, 0.88), transparent: true, opacity: 0, depthWrite: false });
      const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.visible = false; im.name = 'low-mist'; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(im);
      this.lowMist = { im, mat, N, k: 0, lastN: 0, fall: 0, m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(),
        S: Array.from({ length: N }, () => ({ x: 140 + rng() * 120, z: 4.6 + (rng() - 0.5) * 110, L: 40 + rng() * 45, W: 12 + rng() * 14, h: 2 + rng() * 4, a: (rng() - 0.5) * 0.5, ph: rng() * 6.283, v: 0.3 + rng() * 0.4 })) };
    }

    // far off on the low country, in the heat of the day, dust devils walk across the plain too: seen from the
    // lip they are tall thin columns leaning down-wind, slow at that distance, that stand a while and fall apart
    {
      const n = 160, N = 2 * n, geo = new THREE.BufferGeometry(), rng = makeRng(5151);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage));
      { const c = geo.attributes.color.array; for (let i = 0; i < N; i++) { c[i * 4] = 0.84; c[i * 4 + 1] = 0.76; c[i * 4 + 2] = 0.62; } }
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.9, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.name = 'far-devils'; pts.visible = false; this.group.add(pts);
      this.farDev = { pts, n, D: [0, 1].map((j) => ({ life: 0, L: 1, cool: 4 + j * 14 + rng() * 10, x: 0, y: 0, z: 0, H: 30, w: 0, hgt: Float32Array.from({ length: n }, () => rng()), ang: Float32Array.from({ length: n }, () => rng() * 6.283), spd: Float32Array.from({ length: n }, () => 0.6 + rng() * 0.8), clear: true })) };
      // where it walks it scours the loose sand off the shelf in rounds, paler than the sand round about,
      // that the wind fills in again over a minute or so (one draw for all)
      {
        const TN = 64, tm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        const tg = new THREE.RingGeometry(0.42, 0.62, 18, 1, 0, Math.PI * 1.55).rotateX(-Math.PI / 2);
        const tr = new THREE.InstancedMesh(tg, tm, TN); tr.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(TN * 3), 3);
        tr.frustumCulled = false; tr.visible = false; tr.name = 'devil-track'; tr.renderOrder = 2; this.group.add(tr);
        this.devilTrack = { mesh: tr, N: TN, next: 0, t: 0, age: new Float32Array(TN).fill(999), x: new Float32Array(TN), y: new Float32Array(TN), z: new Float32Array(TN), r: new Float32Array(TN), rot: new Float32Array(TN) };
      }
      const hgt = new Float32Array(N), ang = new Float32Array(N), spd = new Float32Array(N);
      for (let i = 0; i < N; i++) { hgt[i] = Math.pow(rng(), 1.6); ang[i] = rng() * 6.283; spd[i] = 0.6 + rng() * 0.8; }
      this.devil = { hgt, ang, spd, sp: {}, life: 0, cool: 14, s: 0, x: 0, z: 0, y: 0, off: 0 };
    }

    scene.add(this.group);
    this.onSong = null; this.onGlass = null; this.onLip = null; this.onGate = null;
    this._notes = [];
  }

  get count() { return this.found.size; }
  get total() { return this.stones.length; }

  register(interactions, game) {
    for (const s of this.stones) {
      s.item = interactions.add({ id: 'kolu-stone-' + s.k, position: s.focus, radius: 1.8, prompt: 'Touch the song-stone',
        onInteract: () => game.controller.startInteract(s.focus, 1.0, () => this.sing(s)) });
    }
    interactions.add({ id: 'row18-glass', position: this.glassFocus, radius: 3.2, prompt: 'Look at the glass',
      onInteract: () => game.controller.startInteract(this.glassFocus, 1.6, () => { if (this.onGlass) this.onGlass(); }) });
    interactions.add({ id: 'way-down', position: this.lip, radius: 2.6, prompt: 'Look down the stair',
      onEnter: () => { if (this.onLip) this.onLip(false); },
      onInteract: () => game.controller.startInteract(this.lip, 1.2, () => { if (this.onLip) this.onLip(true); }) });
    interactions.add({ id: 'low-gate', position: this.gate, radius: 3.4, onEnter: () => { if (this.onGate) this.onGate(); } });
  }

  /** Kolu's name: a note that goes out, and comes back (QUIET kolu, note [3, 1]). */
  sing(s) {
    const first = !this.found.has(s.id);
    this.found.add(s.id); this.save();
    s.ring = 1; s.burst = 0;
    this._notes.push({ t: 0, at: s.focus, i: 3 }, { t: 0.55, at: s.focus, i: 1 });
    // the small lives near it notice: by day the shims lift their struck ends and turn to it; after dark the
    // nearest cinder comes straight down to the warmth the song has just put in the stone
    this._songLook = { x: s.x, z: s.z, t: 5 };
    if ((this._cinderOn ?? 0) >= 1) {
      let best = null, bd = 30;
      for (const b of this.bats) if (!b.visit) { const d = Math.hypot(b.g.position.x - s.x, b.g.position.z - s.z); if (d < bd) { bd = d; best = b; } }
      if (best) { const tr = Math.max(2.5, bd / 2.4); best.visit = { s: { x: s.x, y: s.top, z: s.z }, t: 0, tr, dur: tr + 8 + Math.random() * 4 }; }
    }
    // by day the stone nearest the stair head carries out over the drop, and a kite answers it once the last
    // note has gone, the wind through its hole a little higher than when it calls on its own
    if (s.x > 100 && (this._kiteOn ?? 0) > 0.5 && this.birds) {
      let kb = this.birds[0], kd = 1e9;
      for (const b of this.birds) { if (b.perch || b.stoop) continue; const d = Math.hypot(b.g.position.x - s.x, b.g.position.z - s.z); if (d < kd) { kd = d; kb = b; } }
      (this._kq = this._kq || []).push({ t: 1.6 + Math.random() * 0.5, b: kb, song: true });
    }
    if (this.onSong) this.onSong(s, first, this.found.size, this.stones.length);
  }

  /** True when a foot comes down on Row 18's fused glass (for the step sound). */
  isGlass(x, z) { return x > ROW18.x0 && x < ROW18.x1 && Math.abs(z - ROW18.z) < 1.2; }

  /** A foot set down on the stair: if it lands in one of the drifts at the back of a tread it sinks a little, the
   *  sand hisses instead of the stone knocking, and a little of it is kicked off down the stair. */
  _driftsRebuild(dt) {
    const L = this._driftLow; if (!L || !L.size) return;
    // the wind fills a trodden drift back in, quicker in a gust
    const k = dt * (0.012 + this.gust * 0.05), M = this.drifts, m = this._drM || (this._drM = new THREE.Matrix4()), v = this._drV || (this._drV = new THREE.Vector3()), sc = this._drS || (this._drS = new THREE.Vector3());
    this._drAcc = (this._drAcc || 0) + 1;
    for (const D of L) {
      D.h = Math.min(D.h0, D.h + D.h0 * k);
      if (D.h >= D.h0) L.delete(D);
      // (the matrix only needs writing when the height has moved enough to see, or the step just happened)
      if (!this._driftDirty && this._drAcc % 6 && D.h < D.h0) continue;
      m.compose(v.set(D.x, D.y, D.z), D.q, sc.set(D.r, D.h, D.len)); M.setMatrixAt(D.i, m); M.instanceMatrix.needsUpdate = true;
    }
    this._driftDirty = false;
  }

  stairSand(x, y, z) {
    if (!this.driftAt || x < WAY_END || x > WAY_END + 20) return false;
    for (const D of this.driftAt) {
      if (Math.abs(y - D.y) > 0.25 || Math.abs(x - D.x) > D.r + 0.06 || Math.abs(z - D.z) > D.len + 0.05) continue;
      // (a little of the drift goes off the tread's nose with the step, down toward the next one)
      this._puff(x + 0.04, D.y + 0.02, z, -1, 0, 0.5 + D.h * 3);
      // and the foot treads it down: the drift is left lower, and the wind builds it back up over a minute or so
      D.h = Math.max(D.h0 * 0.3, D.h * 0.55); this._driftDirty = true; (this._driftLow || (this._driftLow = new Set())).add(D);
      return true;
    }
    return false;
  }

  update(dt, player, sound, night = 0) {
    this.under.update(dt, player);
    this.night = night;
    // from back in the valley none of this can be seen: skip drawing it at all
    this.group.visible = player.x > 12;
    for (let i = this._notes.length - 1; i >= 0; i--) {
      const n = this._notes[i]; n.t -= dt;
      if (n.t <= 0) { if (sound) sound.settle(n.at, n.i); this._notes.splice(i, 1); }
    }
    for (const s of this.stones) {
      s.t += dt; s.ring = Math.max(0, s.ring - dt * 0.4);
      const d = Math.hypot(player.x - s.x, player.z - s.z), unsung = !this.found.has(s.id);
      const near = Math.max(0, Math.min(1, (10 - d) / 7));
      s.glow.material.uniforms.uA.value = Math.max(unsung ? near * (0.16 + 0.08 * Math.sin(s.t * 1.7)) : 0, s.ring * 0.6);
      s.glow.visible = (unsung && d < 10.5) || s.ring > 0.01;
    }
    this._grains(dt);
    this._prints(dt, player);
    // the wind: long lulls, then a few seconds of it pouring down the shelves
    this.gustT += dt;
    const gt = this.gustT, target = Math.max(0, Math.sin(gt * 0.21) * 0.6 + Math.sin(gt * 0.53 + 1.3) * 0.5 + Math.sin(gt * 1.7) * 0.12 - 0.15);
    this.gust += (target - this.gust) * Math.min(1, dt * 1.5);
    if (this.world.shared && this.world.shared.uGust) this.world.shared.uGust.value = this.gust;
    // and the high cloud's shadows on the far country below the lip (and north of the valley): only by day,
    // deepest with the sun well up, gone into the long light
    if (this.world.shared && this.world.shared.uCloud) {
      const sy = this.world.sun ? this.world.sun.dir.y : 0.6, up = Math.max(0, Math.min(1, (sy - 0.08) / 0.27));
      this.world.shared.uCloud.value = Math.max(0, Math.min(1, (0.6 - night) / 0.15)) * up * up * (3 - 2 * up);
    }
    // and in the ears: the wind's body swells with the gusts once he is out on the Way
    if (sound && sound.setGust) sound.setGust(this.gust, Math.max(0, Math.min(1, (player.x - 34) / 14)));
    // and in the body: he leans into the gusts out on the open Way, and at the lip into the air coming up the
    // face (read by the animator, a frame late; a world direction the wind blows toward, and how hard)
    { const out = Math.max(0, Math.min(1, (player.x - 40) / 10)), g = Math.max(0, this.gust - 0.35) / 0.65 * out;
      const lip = Math.max(0, Math.min(1, (player.x - 113) / 7)) * (0.35 + 0.65 * Math.max(0, Math.min(1, (this._klift ?? 0) / 7))) * (1 - 0.7 * Math.max(0, Math.min(1, (night - 0.4) / 0.3)));
      const wx = g - lip * 0.8, k = Math.min(1, Math.hypot(wx, 0.12 * g) );
      const B = this.brace || (this.brace = { x: 1, z: 0, k: 0 });
      B.x = wx >= 0 ? 1 : -1; B.z = 0.15 * Math.sin(this.gustT * 0.07); B.k = k;
      // what the wind is carrying: sand, in the hardest gusts out on the Way (the fine grit at the lip is only flecks)
      B.grit = Math.min(1, Math.max(0, (this.gust - 0.68) / 0.25) * out); }
    // (and the air coming up the face, heard only near the lip; it is strongest when the sun is high)
    if (sound && sound.setDrop) sound.setDrop(Math.max(0, Math.min(1, (player.x - 108) / 12)) * (1 - 0.6 * Math.max(0, Math.min(1, (night - 0.4) / 0.3))), Math.max(0, Math.min(1, (this._klift ?? 0) / 7)));
    // out east only: the sand, the small lives and the chimes are not worth a frame anywhere else
    const east = player.x > 36, day = night < 0.6; this._night = night;
    this._dimUnlit(night);
    this.sandPts.visible = east;
    // the kites go down off the drop to the face as the light goes, and the cinders come up out of its
    // cracks after: one hands the air over the stair head to the other instead of the sky just changing
    this._kiteOn = Math.max(0, Math.min(1, (0.6 - night) / 0.15));
    if (this._kiteOn === 0 && this._kq && this._kq.length) this._kq.length = 0;   // calls still waiting when they went down for the night are dropped
    this._cinderOn = Math.max(0, Math.min(1, (night - 0.6) / 0.12));
    for (const b of this.birds) b.g.visible = east && this._kiteOn > 0;
    for (const b of this.bats) b.g.visible = east && this._cinderOn > 0;
    const dusk = night > 0.1 && night < 0.62 && player.x > 24;
    // they get up out of the bed as the light goes, and come back down into it when the cinders come out
    this._pipeFly = Math.max(0, Math.min(1, this._pipeFly + (dusk ? 1 : -1) * dt * 0.13));
    // lying in the bed they are small things: only drawn when he is near enough to see them
    const pipesOn = player.x > 24 && player.x < 130 && (this._pipeFly > 0 || Math.abs(player.x - this.swifts[3].rest.x) < 45);
    for (const w of this.swifts) w.g.visible = pipesOn;
    if (pipesOn) this._swifts(dt, player, sound, night);
    this._pipeDraw(pipesOn);
    // at dusk the shims go down into the joints of the stones they lie on, and come up again in the morning
    this._shimUp = Math.max(0, Math.min(1, (0.6 - night) / 0.1));
    // a shim is a hand's length of stone: past 35 m it is under a pixel, so it is not drawn (it still lives)
    for (const L of this.lizards) L.g.visible = east && day && Math.abs(L.g.position.x - player.x) < 35 && Math.hypot(L.g.position.x - player.x, L.g.position.z - player.z) < 35;
    // a spall at night is just a chip: it lies where it came down, and won't spring till the sun is on it
    for (const h of this.hoppers) h.g.visible = east && Math.abs(h.g.position.x - player.x) < 30;
    // at first light each spall stretches its flakes once, briefly, as the sun reaches it
    if (day && this._spallAwake === false) for (const h of this.hoppers) h.dawnT = 2 + Math.random() * 16;
    this._spallAwake = day;
    if (east) this._hoppers(dt, player, sound);
    if (east && day && this.brokenTallies && player.x > 60 && player.x < 120) for (const [bx, bz] of this.brokenTallies) if (Math.abs(bx - player.x) < 1.2 && Math.hypot(bx - player.x, bz - player.z) < 1.2) { this._note('tally-broken', bx, bz, 4); break; }
    const crawl = east && night > 0.55;
    // the heaves over the buried tallies: only redrawn when how far up they are changes
    // (each tally has its own time for it, so they break the surface one here, one there, and the heaves go
    // one by one)
    { const u = this._tallyUp ?? 0; let any = false;
      for (const B of this.beetles) {
        B.tup = Math.max(0, Math.min(1, (u - (B.upOff ?? (B.upOff = Math.random() * 0.45))) / 0.55));
        const kb = Math.round((1 - B.tup) * 40) / 40; if (kb !== B.hk) { B.hk = kb; this._heaveDirty = true; }
        if (kb > 0) { any = true; if (Math.abs(B.g.position.x - (B.hdx ?? 1e9)) + Math.abs(B.g.position.z - (B.hdz ?? 1e9)) > 0.03) this._heaveDirty = true; }   // and it follows a tally that shifts under it
      }
      const k = any ? 1 : 0;
      this.heaves.visible = east && any;
      // tread on a heave by day and the tally under it gives a small muffled tock, and the heave sinks a little
      // (it comes back up slowly)
      let flatDirty = false;
      if (east && k > 0.9) {
        const mv = Math.hypot(player.x - (this._hvx ?? player.x), player.z - (this._hvz ?? player.z)) > 1e-3;
        for (const B of this.beetles) {
          if (B.flat > 0) { B.flat = Math.max(0, B.flat - dt / 25); flatDirty = true; }
          if (mv && B.hk > 0.9 && !(B.flat > 0.4) && Math.abs(player.x - B.g.position.x) < 0.2 && Math.hypot(player.x - B.g.position.x, player.z - B.g.position.z) < 0.08 * B.g.scale.x + 0.1) {
            B.flat = 1; flatDirty = true;
            if (sound && sound.tallyCount) sound.tallyCount(this._hvp = (this._hvp || new THREE.Vector3()).set(B.g.position.x, terrainHeight(B.g.position.x, B.g.position.z) - 0.1, B.g.position.z), 1, true);
            this._note('tally-heave', B.g.position.x, B.g.position.z, 3);
          }
        }
      }
      this._hvx = player.x; this._hvz = player.z;
      if (east && (this._heaveDirty || this._heaveT < 0 || flatDirty)) {
        this._heaveT = 0; this._heaveDirty = false; const m = this._hm || (this._hm = new THREE.Matrix4());
        this.beetles.forEach((B, i) => { const x = B.g.position.x, z = B.g.position.z, r = 0.05 * B.g.scale.x * (1 + 0.2 * (B.flat || 0)), fy = 1 - 0.7 * (B.flat || 0), k = B.hk; B.hdx = x; B.hdz = z; m.makeScale(r * k + 1e-5, 0.012 * k * fy + 1e-5, r * k + 1e-5).setPosition(x, this._gAt(B, x, z) - 0.003, z); this.heaves.setMatrixAt(i, m); });
        this.heaves.instanceMatrix.needsUpdate = true;
      } }
    // the tallies come up out of the sand as it gets dark, and go back down into it at first light
    this._tallyUp = Math.max(0, Math.min(1, (night - 0.55) / 0.1));
    for (const b of this.beetles) b.g.visible = crawl && Math.abs(b.g.position.x - player.x) < 25;
    if (crawl) this._beetles(dt, player, sound);
    this._instSync(this._tallyIM, this.beetles);
    if (east) this._tracks(dt);
    if (east) this._scrapes(dt);
    this.blobs.mesh.visible = east;
    if (east) this._blobs(player);
    // in the heat of the day the spalls start ticking somewhere in the shelf scrub now and then
    if (east && night < 0.2 && player.x > 56 && player.x < 117 && sound && sound.spallTick) {
      if ((this.cicT = (this.cicT ?? 6) - dt) < 0 && this.gust < 0.7) {
        this.cicT = 12 + Math.random() * 20;
        // it comes from a patch of them: the sound is where they are, and up close they can be seen at it,
        // rocking against each other on their edges
        const a = Math.random() * 6.283, r = 8 + Math.random() * 10, o = {};
        let x = player.x + Math.cos(a) * r, z = player.z + Math.sin(a) * r;
        const cand = this.hoppers.filter((h) => !h.hop) .map((h) => [h, Math.hypot(h.g.position.x - player.x, h.g.position.z - player.z)]).filter(([, d]) => d > 5 && d < 20);
        if (cand.length) { const h = cand[Math.floor(Math.random() * cand.length)][0]; x = h.g.position.x; z = h.g.position.z; }
        else { wayDist(x, z, o); const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1, lim = o.hw * 0.95; if (d > lim) { x = o.x + dx / d * lim; z = o.z + dz / d * lim; } }
        const dur = 2.5 + Math.random() * 2.5;
        this._tick = { x, z, t: 0, dur };
        sound.spallTick(this._cicP = (this._cicP || new THREE.Vector3()).set(x, terrainHeight(x, z) + 0.3, z), dur);
        this._note('spall-tick', x, z, 20);
      }
    }
    this._haze(dt, player, night); this._farDevils(dt, player, night); this._lipGrit(dt, player, night); this._farKites(dt, player, night, sound); this._farCinders(dt, player, night); this._lowMist(dt, player, night);
    this._mist(dt, player, night);
    this._puffs(dt, night);
    this._meteor(dt, player, night);
    if (east && day) this._lizards(dt, player, sound);
    this._shimDraw();
    this._driftsRebuild(dt);
    if (east) { this._sand(dt, player); this._spill(dt, player, sound); this._brush(dt, player, sound); this._twigs(dt); if (this._kiteOn > 0) this._birds(dt, player, sound); if (this._cinderOn > 0) this._bats(dt, player, sound); this.pools.visible = this._cinderOn > 0; this._sparks(dt, east && !day); }
    else { for (const b of this.brush) b.m.visible = false; this.pools.visible = false; this.twigs.mesh.visible = false; if (this.spill) this.spill.pts.visible = false; }
    this._instSync(this._cinderIM, this.bats);
    this._instSync(this._spallIM, this.hoppers);
    this._instSync(this._kiteIM, this.birds);
    if (this._kiteIM.on) { const f = this._kiteIM.flash; this.birds.forEach((b, k) => { f.array[k] = b.glaze.emissiveIntensity; }); f.needsUpdate = true; }
    // Kolu's marks: warm once all three of his stones have sung, brighter at night
    const lit = this.found.size >= this.stones.length ? 1 : 0;
    this.markGlow += (lit - this.markGlow) * Math.min(1, dt * 0.6);
    this.markMat.emissiveIntensity = this.markGlow * (0.25 + 1.1 * night) * (0.85 + 0.15 * Math.sin(this.gustT * 1.3));
    // sung stones keep a little of their light after dark
    if (night > 0.05) for (const s of this.stones) if (this.found.has(s.id)) {
      s.glow.visible = true; s.glow.material.uniforms.uA.value = Math.max(s.glow.material.uniforms.uA.value, 0.1 * night * (0.85 + 0.15 * Math.sin(s.t * 0.9)));
    }
    this._moths(dt, player, night);
    this._pebbles(dt, player, sound);
    this._plume(dt, player, night);
    if (player.x > 18) this._chimes(dt, player, sound);
    this._devil(dt, player, east);
    // the glass holds a little light, more when he is on it
    const gd = Math.abs(player.z - ROW18.z) + Math.max(0, ROW18.x0 - player.x, player.x - ROW18.x1);
    // and in a strong gust the wind across its broken edges makes it sing, faintly
    if (sound && sound.glassSing && gd < 14 && (this.singT = (this.singT ?? 4) - dt) < 0 && this.gust > 0.6) {
      this.singT = 6 + Math.random() * 7;
      const sx = ROW18.x0 + Math.random() * (ROW18.x1 - ROW18.x0);
      sound.glassSing(this._sgP = (this._sgP || new THREE.Vector3()).set(sx, terrainHeight(sx, ROW18.z) + 0.3, ROW18.z), Math.min(1, (this.gust - 0.5) * 2));
    }
    // as the light goes the glass gives up the day's heat and ticks: small sharp pings from the sheet and its
    // loose flakes, quick at first and slowing into the dark; fewer, as it warms, in the morning. A flake that
    // ticks shifts a hair and catches what light there is.
    this._glassTicks(dt, player, sound, night, gd);
    if (gd < 40) this._shards(player, dt);
    // the glaze holds light the way the jars' does, and more of it after dark
    this.glass.material.emissiveIntensity = night * 0.55 + 0.3 + 0.25 * Math.max(0, 1 - gd / 6) * (0.75 + 0.25 * Math.sin(performance.now() * 0.0011));
  }

  _sand(dt, player) {
    const S = this.sand, N = SAND.n, M = SAND.samples, P = this.sandPts.geometry.attributes.position, C = this.sandPts.geometry.attributes.color;
    const p = P.array, c = C.array, wind = 0.0025 + this.gust * 0.016, ga = Math.min(1, this.gust * 1.6);
    // in still air nothing shows: just keep the grains moving along and skip the rest
    if (ga < 0.01) {
      for (let i = 0; i < N; i++) { const s = S.s[i] + dt * wind * S.v[i]; S.s[i] = s > 1 ? s - 1 : s; }
      this.sandPts.visible = false; return;
    }
    for (let i = 0; i < N; i++) {
      let s = S.s[i] + dt * wind * S.v[i];
      if (s > 1) s -= 1;
      S.s[i] = s;
      const f = s * (M - 1), k = Math.min(M - 2, Math.floor(f)), t = f - k, j = i * M + k;
      const x = S.xz[j * 2] + (S.xz[j * 2 + 2] - S.xz[j * 2]) * t, z = S.xz[j * 2 + 1] + (S.xz[j * 2 + 3] - S.xz[j * 2 + 1]) * t;
      // seen only in a gust, and only near him (it is the near grains that read as moving sand)
      const dx = x - player.x, dz = z - player.z, d2 = dx * dx + dz * dz;
      if (d2 > 676) { c[i * 4 + 3] = 0; continue; }   // past 26 m: invisible, leave it where it was
      const y = S.h[j] + (S.h[j + 1] - S.h[j]) * t + 0.05 + Math.abs(Math.sin(S.hop[i] + s * 90 * S.v[i])) * (0.08 + 0.5 * this.gust);
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      const a = ga * Math.max(0, 1 - Math.sqrt(d2) / 26) * Math.min(1, s * 12, (1 - s) * 12);
      c[i * 4 + 3] = a * 0.85;
    }
    P.needsUpdate = true; C.needsUpdate = true;
  }

  _brush(dt, player, sound) {
    for (const b of this.brush) {
      if (!b.live) {
        b.m.visible = false;
        if ((b.wait -= dt) > 0 || this.gust < 0.4) continue;
        // breaks loose a little up-wind of him, so it comes past
        const o = {}; wayDist(player.x, player.z, o);
        b.s = Math.max(0.12, o.s - 0.08 - Math.random() * 0.05); b.off = (Math.random() * 2 - 1) * 0.6; b.live = true; b.y = 0; b.vy = 0;
        // torn loose from the dry ground: it comes up out of a little puff of dust, not out of nothing
        b.sc = 0; b.born = true; b.gone = false;
      }
      // a dust devil walking down the Way picks up a ball of brush it meets: it goes round and up in the
      // whirl, spinning, a few times, and is dropped again a little further on to bounce and roll on
      const D = this.devil; b.capCool = (b.capCool || 0) - dt;
      if (b.cap) {
        const C = b.cap; C.t += dt;
        if (D.life > 0 && C.t < C.dur) {
          const up = Math.min(1, C.t / 1.1), e = up * up * (3 - 2 * up), h = C.h * e * (0.85 + 0.15 * Math.sin(C.t * 2.3));
          C.a += dt * (5.2 - 1.6 * e);
          const r = C.r0 + (0.45 + e * 0.9 - C.r0) * Math.min(1, C.t / 0.5) + 0.1 * Math.sin(C.t * 3) * e, hh = h / DEVIL.height, lean = hh * hh * 1.6;
          b.m.position.set(D.x + Math.cos(C.a) * r + lean, D.y + b.R + h + C.dy * (1 - e), D.z + Math.sin(C.a) * r);
          b.m.rotation.set(C.t * 6.5, C.t * 4.1, C.t * 2.7); b.m.visible = true;
          continue;
        }
        // let go: where it is now becomes its place on the Way again, and it falls from there
        const q = b.m.position, o = this._bco || (this._bco = {}); wayDist(q.x, q.z, o);
        const sp2 = spineAt(Math.min(0.99, Math.max(0.12, o.s)), this._bsp2 || (this._bsp2 = {}), true);
        b.s = Math.min(0.99, Math.max(0.12, o.s)); b.off = Math.max(-0.95, Math.min(0.95, ((q.x - sp2.x) * sp2.sx + (q.z - sp2.z) * sp2.sz) / Math.max(0.5, sp2.hw)));
        b.y = Math.max(0, q.y - terrainHeight(q.x, q.z) - b.R * 0.85); b.vy = 0; b.cap = null; b.capCool = 10; b.dOff = 0; b.relX = q.x; b.relZ = q.z;
      } else if (D.life > 0 && b.capCool <= 0 && b.y < 0.6 && !b.over) {
        const cx = b.m.position.x - D.x, cz = b.m.position.z - D.z;
        if (cx * cx + cz * cz < 2.6) {
          // taken up from the height it lay at, which need not be the ground under the whirl's foot
          b.cap = { t: 0, dur: 2.4 + Math.random() * 1.8, a: Math.atan2(cz, cx), h: 1.6 + Math.random() * 1.6, r0: Math.hypot(cx, cz), dy: b.m.position.y - D.y - b.R };
          if (sound && sound.whoosh && Math.hypot(D.x - player.x, D.z - player.z) < 20) sound.whoosh(b.m.position, 0.5, true);
          continue;
        }
      }
      // gone over the lip at the head of the stair: it does not stop there, it goes on down, bouncing from tread
      // to tread (or down the bare face beside it), and is let go only once it is far below him
      if (b.over) { this._brushOver(dt, b, player, sound); continue; }
      const sp = spineAt(b.s, this._bsp || (this._bsp = {}), true);
      // after it has knocked against his legs it goes on slower for a moment, and comes back up to the wind's pace
      b.slow = Math.min(1, (b.slow ?? 1) + dt * 0.6);
      const speed = this.gust * 5.5 * b.slow;   // metres a second
      b.spd = speed;   // (one lying still is no threat to a shim; only one bowling along is)
      b.s += dt * speed / (WAY_LEN);
      if (b.dOff) { b.off = Math.max(-0.95, Math.min(0.95, b.off + b.dOff * dt)); b.dOff *= Math.max(0, 1 - dt * 1.8); if (Math.abs(b.dOff) < 0.01) b.dOff = 0; }
      let x = sp.x + sp.sx * b.off * sp.hw, z = sp.z + sp.sz * b.off * sp.hw;
      // just let go by a devil: ease from where it was dropped onto its line on the Way, no jump
      if (b.relX !== undefined) { b.fx = b.relX - x; b.fz = b.relZ - z; b.relX = undefined; }
      if (b.fx) { const f = Math.exp(-dt * 4); b.fx *= f; b.fz *= f; x += b.fx; z += b.fz; if (Math.abs(b.fx) + Math.abs(b.fz) < 0.01) b.fx = b.fz = 0; }
      const ground = this._gAt(b.gq || (b.gq = {}), x, z, 0.004);   // (one lying still, or creeping in a lull, need not look again)
      // walk into one and it knocks against his legs: a dry crackle of twigs, a hop, and it goes on past him to
      // one side, the side it struck him on
      b.knock = Math.max(0, (b.knock ?? 0) - dt);
      { const dx = x - player.x, dz = z - player.z;
        if (b.knock <= 0 && b.y < 0.5 && dx * dx + dz * dz < (b.R + 0.22) ** 2) {
          const lat = dx * sp.sx + dz * sp.sz, side = lat === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(lat);
          b.dOff = side * (2.6 + Math.random() * 0.8) / Math.max(1, sp.hw * 0.5); b.vy = 1.4 + Math.random() * 0.8; b.y = Math.max(b.y, 0.01); b.slow = 0.2; b.knock = 1.4;
          if (sound && sound.brushKnock) sound.brushKnock(this._bkp = (this._bkp || new THREE.Vector3()).set(x, ground + b.R, z));
          this._puff(x, ground + 0.03, z, 0, 0, 0.5);
        } }
      // bounce: hops when it is moving well, settling as the gust drops
      b.vy -= 9.8 * dt; b.y += b.vy * dt;
      if (b.y <= 0) {
        // a hard landing knocks a breath of grey dust out of the dead twigs, blown on down the Way with it
        if (b.vy < -2.2 && (x - player.x) ** 2 + (z - player.z) ** 2 < 625) {
          const fl = Math.hypot(sp.sx, sp.sz) || 1; this._puff(x, ground + 0.03, z, -sp.sz / fl, sp.sx / fl, Math.min(1.2, -b.vy / 5));
          if (Math.random() < (b.vy < -4 ? 0.9 : 0.3)) this._twig(x + (Math.random() - 0.5) * b.R, z + (Math.random() - 0.5) * b.R);
        }
        b.y = 0; b.vy = speed > 1.5 ? (0.8 + Math.random() * 1.6) * Math.min(1, speed / 4) : 0;
      }
      b.roll += dt * speed / b.R;
      // once the wind has dropped it lies where it stopped, and only rocks a little in a breeze, till a gust
      // takes it on again; it is let go only when he is well away from it
      const pdx = x - player.x, pdz = z - player.z;
      if (b.born) { b.born = false; this._puff(x, ground + 0.03, z, 0, 0, 0.7); }
      { const pd2 = pdx * pdx + pdz * pdz; if (!b.gone && pd2 > 2025) b.gone = true; else if (b.gone && pd2 < 1600) b.gone = false; }
      b.sc = b.gone ? (b.sc ?? 1) - dt * 0.8 : Math.min(1, (b.sc ?? 1) + dt / 0.6);
      const sc = b.sc >= 1 ? 1 : Math.max(0, b.sc) * (2 - Math.max(0, b.sc));
      b.m.scale.setScalar(Math.max(0.001, sc));
      b.m.position.set(x, ground + b.R * 0.85 * sc + b.y, z);
      b.yaw = Math.atan2(sp.sz, -sp.sx); b.m.rotation.set(0, b.yaw, 0); b.m.rotateX(b.roll);
      if (speed < 0.6 && b.y === 0 && this.gust > 0.04) { b.rk = (b.rk || 0) + dt * (2.4 + b.R); b.m.rotateX(Math.sin(b.rk) * Math.min(0.12, this.gust * 0.35) * (1 - speed / 0.6)); }   // local +z faces down the Way: roll over forwards
      b.m.visible = true;
      // gone over the lip, or let go once he is far from it
      if (b.sc <= 0) { b.live = false; b.gone = false; b.sc = 1; b.wait = 6 + Math.random() * 18; }
      else if (b.s > 0.995) b.over = { x, z, y: b.m.position.y - b.R * 0.85 * sc, vx: Math.max(1.4, speed), vz: (Math.random() - 0.5) * 0.4, vy: Math.max(0.6, b.vy), t: 0 };
    }
  }

  /** A ball of brush that has gone over the lip: down the stair, or the face beside it. */
  _brushOver(dt, b, player, sound) {
    const O = b.over, S = this.spill; O.t += dt;
    O.vy -= 9.8 * dt; O.x += O.vx * dt; O.z += O.vz * dt; O.y += O.vy * dt;
    // the ground under it: a tread of the stair if it is over the stair, else the face, else the low country
    // which it takes is settled at the lip: over the causeway it stays between the parapets, beside it, off the
    // causeway's flank
    if (O.stair === undefined) O.stair = !!S && Math.abs(O.z - S.wz) < 2.5;
    // (eased in while it is still short of the first tread, where the Way is wider than the causeway)
    if (S) { const dz = O.z - S.wz, hard = O.x >= S.x0, lim = 3 * dt;
      let t = O.stair ? (Math.abs(dz) > 1.45 ? S.wz + Math.sign(dz) * 1.45 : O.z) : (Math.abs(dz) < 2.7 ? S.wz + (dz < 0 ? -2.7 : 2.7) : O.z);
      if (t !== O.z) { O.vz = (t > O.z ? 1 : -1) * Math.abs(O.vz) * 0.6; O.z = hard && Math.abs(t - O.z) < 0.15 ? t : O.z + Math.max(-lim, Math.min(lim, t - O.z)); } }
    let g;
    if (O.stair && O.x >= S.x0) g = S.top - (Math.floor((O.x - S.x0) / S.run) + 0.6) * S.rise;
    else g = O.x < WAY_END + 11 ? terrainHeight(O.x, O.z) : lowY(O.x, O.z);
    if (O.y < g) {
      const hit = -O.vy; O.y = g;
      // each tread knocks it up and on; on the flat below it bounces lower and slows
      const flat = !O.stair && O.x >= WAY_END + 11;
      O.vy = flat ? hit * 0.3 : Math.max(0.9, hit * 0.42); O.vx = flat ? O.vx * 0.6 : Math.min(3.2, O.vx * 0.85 + 0.45); O.vz *= 0.8;
      if (hit > 2 && sound && sound.brushKnock && (O.x - player.x) ** 2 + (O.z - player.z) ** 2 < 625 && (this._boT || 0) <= 0) {
        sound.brushKnock(this._bkp = (this._bkp || new THREE.Vector3()).set(O.x, O.y + b.R, O.z)); this._boT = 0.15;
      }
      // and a breath of the tread's sand (or the face's grit) knocked up where it lands, blown on east with it
      if (hit > 2.4 && (O.x - player.x) ** 2 + (O.z - player.z) ** 2 < 900) this._puff(O.x, O.y + 0.03, O.z, 0, 0, Math.min(0.9, hit / 6));
    }
    this._boT = (this._boT || 0) - dt;
    b.roll += dt * Math.hypot(O.vx, O.vz) / b.R;
    // far below him, or long gone: it is let go, shrinking out at that distance
    const pd2 = (O.x - player.x) ** 2 + (O.z - player.z) ** 2;
    if (pd2 > 2025 || O.t > 30) b.gone = true;
    b.sc = b.gone ? b.sc - dt * 0.8 : Math.min(1, b.sc + dt / 0.6);
    const sc = b.sc >= 1 ? 1 : Math.max(0, b.sc) * (2 - Math.max(0, b.sc));
    b.m.scale.setScalar(Math.max(0.001, sc));
    b.m.position.set(O.x, O.y + b.R * 0.85 * sc, O.z);
    b.m.rotation.set(0, b.yaw ?? 0, 0); b.m.rotateX(b.roll); b.m.visible = true;
    if (b.sc <= 0) { b.live = false; b.gone = false; b.sc = 1; b.over = null; b.wait = 6 + Math.random() * 18; }
  }

  _twig(x, z) {
    const T = this.twigs, i = T.next; T.next = (T.next + 1) % T.N;
    T.x[i] = x; T.z[i] = z; T.y[i] = terrainHeight(x, z) + 0.012; T.a[i] = Math.random() * 6.283; T.l[i] = 0.1 + Math.random() * 0.14; T.age[i] = 0; T.any = true;
  }

  /** The snapped twigs: they lie still, and a gust slides them down the Way a little and in the end takes them. */
  _twigs(dt) {
    const T = this.twigs; if (!T.any) { T.mesh.visible = false; return; }
    const p = T.mesh.geometry.attributes.position.array, LIFE = 70; let live = false;
    for (let i = 0; i < T.N; i++) {
      if (T.age[i] >= LIFE) { p.fill(0, i * 6, i * 6 + 6); continue; }
      T.age[i] += dt * (1 + this.gust * 2); live = true;
      // in a strong gust they skate a little, east, turning
      if (this.gust > 0.55) { const k = (this.gust - 0.55) * dt; T.x[i] += k * 1.6; T.a[i] += k * 2 * (i % 2 ? 1 : -1); T.y[i] = terrainHeight(T.x[i], T.z[i]) + 0.012; }
      const l = T.l[i] * Math.min(1, (LIFE - T.age[i]) / 10), cx = Math.cos(T.a[i]) * l * 0.5, cz = Math.sin(T.a[i]) * l * 0.5;
      p[i * 6] = T.x[i] - cx; p[i * 6 + 1] = T.y[i]; p[i * 6 + 2] = T.z[i] - cz;
      p[i * 6 + 3] = T.x[i] + cx; p[i * 6 + 4] = T.y[i] + 0.01; p[i * 6 + 5] = T.z[i] + cz;
    }
    T.mesh.geometry.attributes.position.needsUpdate = true; T.mesh.visible = live; T.any = live;
  }

  _prints(dt, player) {
    const P = this.prints, LIFE = 45;
    P.tAcc = (P.tAcc || 0) + dt;
    if (player.x > 30 && player.y !== undefined) {
      const g = terrainHeight(player.x, player.z), onSand = Math.abs(player.y - g) < 0.14;
      if (!P.has) { P.lx = player.x; P.lz = player.z; P.has = true; }
      const dx = player.x - P.lx, dz = player.z - P.lz, d = Math.hypot(dx, dz);
      if (d > 3) { P.lx = player.x; P.lz = player.z; P.tAcc = 0; }            // a jump, a teleport: start a new trail
      else if (d > 0.62) {
        if (onSand) {
          const yaw = Math.atan2(dx, dz), i = P.next; P.next = (P.next + 1) % P.N; P.side = -P.side;
          P.x[i] = player.x + Math.cos(yaw) * 0.11 * P.side; P.z[i] = player.z - Math.sin(yaw) * 0.11 * P.side;
          P.y[i] = terrainHeight(P.x[i], P.z[i]) + 0.012; P.yaw[i] = yaw; P.age[i] = 0;
          this._puff(P.x[i], P.y[i], P.z[i], dx / (d || 1), dz / (d || 1), Math.max(0.6, Math.min(2, d / Math.max(P.tAcc, 1e-3) / 3.2)));
        }
        P.lx = player.x; P.lz = player.z; P.tAcc = 0;
      }
    }
    // age them (faster in a gust), shrinking out over the last part of their life
    let dirty = false;
    for (let i = 0; i < P.N; i++) {
      if (P.age[i] >= LIFE) continue;
      P.age[i] += dt * (1 + this.gust * 2.5); dirty = true;
      const k = Math.max(0, Math.min(1, (LIFE - P.age[i]) / (LIFE * 0.3)));
      P.q.setFromAxisAngle(P.up, P.yaw[i]); P.v.set(P.x[i], P.y[i], P.z[i]); P.s.set(k, 1, 0.6 + 0.4 * k);
      P.m.compose(P.v, P.q, P.s); P.mesh.setMatrixAt(i, P.m);
    }
    if (dirty) P.mesh.instanceMatrix.needsUpdate = true;
  }

  /** Kick a few grains up from a footfall; `pace` is about 1 walking and 2 running. */
  _puff(x, y, z, fx, fz, pace) {
    const F = this.puffs, n = 3 + Math.round(pace * 2);
    for (let k = 0; k < n; k++) {
      const i = F.next; F.next = (F.next + 1) % F.N;
      const a = Math.random() * 6.283, sp = 0.15 + Math.random() * 0.3 * pace;
      F.x[i] = x; F.y[i] = y + 0.02; F.z[i] = z; F.fl[i] = y - 0.02;   // it settles back to the ground it rose from
      // mostly backward off the heel, and a little to the sides
      F.vx[i] = -fx * sp * 0.8 + Math.cos(a) * sp * 0.5; F.vz[i] = -fz * sp * 0.8 + Math.sin(a) * sp * 0.5; F.vy[i] = 0.3 + Math.random() * 0.4 * pace;
      F.age[i] = 0;
    }
  }

  /** a pinch of sand shed off him (brushed off the forearm, or shaken out of it) at a hand, falling to his feet */
  shedGrit(h, floorY) {
    const F = this.puffs;
    for (let k = 0; k < 5; k++) {
      const i = F.next, a = Math.random() * 6.283; F.next = (F.next + 1) % F.N;
      F.x[i] = h.x + Math.cos(a) * 0.04; F.y[i] = h.y; F.z[i] = h.z + Math.sin(a) * 0.04; F.fl[i] = floorY + 0.01;
      F.vx[i] = Math.cos(a) * 0.12; F.vz[i] = Math.sin(a) * 0.12; F.vy[i] = -0.1 - Math.random() * 0.35;
      F.age[i] = Math.random() * 0.15;
    }
  }

  _puffs(dt, night) {
    const F = this.puffs, LIFE = 0.8, p = F.pts.geometry.attributes.position.array, c = F.pts.geometry.attributes.color.array, sh = 1 - 0.6 * night;
    let any = false;
    for (let i = 0; i < F.N; i++) {
      const a = F.age[i]; if (a >= LIFE) { c[i * 4 + 3] = 0; continue; }
      any = true; F.age[i] = a + dt;
      F.vy[i] -= 2.2 * dt; F.vx[i] += this.gust * 1.6 * dt;
      F.x[i] += F.vx[i] * dt; F.y[i] = Math.max(F.y[i] + F.vy[i] * dt, F.fl[i]); F.z[i] += F.vz[i] * dt;
      p[i * 3] = F.x[i]; p[i * 3 + 1] = F.y[i]; p[i * 3 + 2] = F.z[i];
      c[i * 4] = 0.84 * sh; c[i * 4 + 1] = 0.75 * sh; c[i * 4 + 2] = 0.62 * sh; c[i * 4 + 3] = 0.6 * (1 - a / LIFE);
    }
    F.pts.visible = any;
    if (any) { F.pts.geometry.attributes.position.needsUpdate = true; F.pts.geometry.attributes.color.needsUpdate = true; }
  }

  _grains(dt) {
    let any = false;
    const p = this.grainPts.geometry.attributes.position.array, c = this.grainPts.geometry.attributes.color.array, G = this.grains, per = 54;
    this.stones.forEach((st, k) => {
      st.burst += dt;
      // two hops, one for each note (3, then 1)
      const live = st.burst < 1.6;
      for (let j = 0; j < per; j++) {
        const i = k * per + j;
        if (!live) { c[i * 4 + 3] = 0; continue; }
        any = true;
        const t = st.burst, hop = (u) => (u > 0 && u < 0.45 ? Math.sin(u / 0.45 * Math.PI) : 0);
        const y = (hop(t) + 0.6 * hop(t - 0.55)) * G.h[j], r = G.r[j] * (0.85 + 0.25 * Math.min(1, t));
        const x = st.x + Math.cos(G.a[j]) * r, z = st.z + Math.sin(G.a[j]) * r;
        p[i * 3] = x; p[i * 3 + 1] = st.y + 0.03 + y; p[i * 3 + 2] = z;
        c[i * 4] = 0.86; c[i * 4 + 1] = 0.76; c[i * 4 + 2] = 0.62; c[i * 4 + 3] = Math.min(1, (1.6 - t) * 1.5) * 0.9;
      }
    });
    this.grainPts.visible = any;
    if (any) { this.grainPts.geometry.attributes.position.needsUpdate = true; this.grainPts.geometry.attributes.color.needsUpdate = true; }
  }

  _meteor(dt, player, night) {
    const M = this.meteor;
    if (night < 0.7 || player.x < 36) { M.pts.visible = false; M.t = -1; return; }
    if (M.t < 0) {
      if ((M.cool -= dt) > 0) return;
      M.cool = 40 + Math.random() * 60; M.t = 0; M.life = 0.5 + Math.random() * 0.7; M.bright = 0.6 + Math.random() * 0.6;
      // somewhere up the sky, mostly out over the low country, running down at a slant
      const az = (Math.random() - 0.5) * 2.4, el = 0.45 + Math.random() * 0.5, R = 1200;
      M.o.set(player.x + Math.cos(az) * Math.cos(el) * R, player.y + Math.sin(el) * R, player.z + Math.sin(az) * Math.cos(el) * R);
      const side = Math.random() < 0.5 ? -1 : 1;
      M.d.set(-Math.sin(az) * side, -0.45 - Math.random() * 0.4, Math.cos(az) * side).normalize();
      M.speed = 260 + Math.random() * 200;
    }
    M.t += dt;
    if (M.t > M.life) { M.t = -1; M.pts.visible = false; return; }
    M.pts.visible = true;
    const p = M.pts.geometry.attributes.position.array, c = M.pts.geometry.attributes.color.array, u = M.t / M.life;
    const env = Math.sin(Math.min(1, u * 1.15) * Math.PI) * M.bright * Math.min(1, (night - 0.7) / 0.15);
    for (let i = 0; i < M.N; i++) {
      // the trail: points behind the head, fading back along it
      const back = i * 5.5, k = 1 - i / M.N, dist = M.speed * M.t - back;
      if (dist < 0) { c[i * 4 + 3] = 0; continue; }
      p[i * 3] = M.o.x + M.d.x * dist; p[i * 3 + 1] = M.o.y + M.d.y * dist; p[i * 3 + 2] = M.o.z + M.d.z * dist;
      c[i * 4] = 0.85 * k + 0.15; c[i * 4 + 1] = 0.9 * k + 0.1; c[i * 4 + 2] = 1; c[i * 4 + 3] = env * k * k;
    }
    M.pts.geometry.attributes.position.needsUpdate = true; M.pts.geometry.attributes.color.needsUpdate = true;
  }

  _mist(dt, player, night) {
    // only at twilight, either end of the night, and only while the air is fairly still
    const tw = Math.max(0, 1 - Math.abs(night - 0.5) / 0.32), amt = tw * Math.max(0, 1 - this.gust * 0.9);
    const show = amt > 0.01 && player.x > 20 && player.x < 80;
    const sp = this._msp || (this._msp = {});
    this._mistF = ((this._mistF || 0) + 1) | 0;
    for (const m of this.mist) {
      m.sp.visible = show;
      if (!show) continue;
      // along the bed from just inside the valley to where the shelves begin (s 0.05 to 0.42 of the Way)
      m.u += dt * m.v * (1 + this.gust * 3); if (m.u > 1) { m.u -= 1; m.gy = undefined; }
      m.ph += dt * 0.3;
      spineAt(0.05 + 0.37 * m.u, sp, true);
      const x = sp.x + sp.sx * m.off * sp.hw * 0.6, z = sp.z + sp.sz * m.off * sp.hw * 0.6;
      // (the bed's floor under each sheet is looked up every few frames, in turn; it moves only a little between)
      if (m.gy === undefined || ((this._mistF + m.i) & 7) === 0) m.gy = terrainHeight(x, z);
      m.sp.position.set(x, m.gy + m.h + Math.sin(m.ph) * 0.05, z);
      const ends = Math.min(1, m.u * 6, (1 - m.u) * 6);
      m.sp.material.opacity = m.o * amt * ends * (0.85 + 0.15 * Math.sin(m.ph * 0.7));
      const d = 1 - 0.55 * night; m.sp.material.color.setRGB(0.8 * d, 0.82 * d, 0.86 * d);
    }
  }

  _farDevils(dt, player, night) {
    const F = this.farDev; if (!F) return;
    const show = player.x > 96 && night < 0.6;
    if (F.pts.visible !== show) F.pts.visible = show;
    if (!show) return;
    const P = F.pts.geometry.attributes.position, C = F.pts.geometry.attributes.color, p = P.array, c = C.array, n = F.n;
    // they come with the heat: most at midday, none in the long light of morning and evening
    const sy = this.world.sun ? this.world.sun.dir.y : 0.6, heat = Math.max(0, Math.min(1, (sy - 0.3) / 0.35)), dayK = Math.max(0, Math.min(1, (0.6 - night) / 0.15));
    let dirty = false;
    F.D.forEach((D, j) => {
      const o = j * n;
      if (D.life <= 0) {
        if (!D.clear) { for (let i = 0; i < n; i++) c[(o + i) * 4 + 3] = 0; D.clear = true; dirty = true; }
        D.cool -= dt * (0.2 + heat);
        if (D.cool <= 0 && heat > 0.15) {
          D.cool = 35 + Math.random() * 45;
          // (out on the open plain only, never up against the foot of the escarpment)
          const x = 165 + Math.random() * 125, z = 4.6 + (Math.random() - 0.5) * 120;
          if (lowY(x, z) > -45) return;
          D.L = D.life = 18 + Math.random() * 18; D.clear = false;
          D.x = x; D.z = z; D.y = lowY(x, z); D.H = 22 + Math.random() * 22; D.w = (Math.random() - 0.5) * 0.5;
        }
        return;
      }
      D.life -= dt; dirty = true;
      // it walks east with the wind, wandering a little across it
      D.x += dt * (1.1 + this.gust * 1.8); D.z += dt * Math.sin(D.life * 0.23 + j) * 0.5 + dt * D.w; D.y = lowY(D.x, D.z);
      if (D.y > -45 && D.life > 6) D.life = 6;   // (walking up onto rising ground it falls apart)
      const age = D.L - D.life, grow = Math.min(1, age / 5) * Math.min(1, Math.max(0, D.life) / 6), k = grow * dayK, H = D.H * (0.5 + 0.5 * grow);
      for (let i = 0; i < n; i++) {
        let h = D.hgt[i] + dt * 0.05 * D.spd[i]; if (h > 1) h -= 1; D.hgt[i] = h;
        D.ang[i] += dt * (2.2 - h * 1.2) * D.spd[i];
        const r = 0.6 + h * h * 7 + 0.4 * Math.sin(age * 2 + i), lean = h * h * 7;
        const q = (o + i) * 3;
        p[q] = D.x + Math.cos(D.ang[i]) * r + lean; p[q + 1] = D.y + h * H; p[q + 2] = D.z + Math.sin(D.ang[i]) * r;
        c[(o + i) * 4 + 3] = k * (1 - h) * (0.25 + 0.45 * (1 - h)) * Math.min(1, h * 8);
      }
    });
    if (dirty) { P.needsUpdate = true; C.needsUpdate = true; }
  }

  /** The ground at the lip and down the face beside the stair, bilinear from a table. */
  _gritFloor(x, z) {
    let T = this._gfT;
    if (!T) {
      const x0 = 110, z0 = -3, st = 0.25, nx = 89, nz = 65, h = new Float32Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = terrainHeight(x0 + i * st, z0 + j * st);
      T = this._gfT = { x0, z0, st, nx, nz, h };
    }
    // (a fleck that has wandered off the table's edge is fading anyway: it takes the ground at the edge)
    const fx = Math.min(T.nx - 1.001, Math.max(0, (x - T.x0) / T.st)), fz = Math.min(T.nz - 1.001, Math.max(0, (z - T.z0) / T.st));
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * T.nx + i, H = T.h;
    return (H[o] * (1 - u) + H[o + 1] * u) * (1 - v) + (H[o + T.nx] * (1 - u) + H[o + T.nx + 1] * u) * v;
  }

  _farKites(dt, player, night, sound) {
    const F = this.farKites; if (!F) return;
    const dayK = Math.max(0, Math.min(1, (0.55 - night) / 0.15)), show = player.x > 98 && dayK > 0;
    if (F.pts.visible !== show) F.pts.visible = show;
    if (!show) return;
    const p = F.pts.geometry.attributes.position.array, c = F.pts.geometry.attributes.color.array, sun = this.world.sun ? this.world.sun.dir : null;
    for (const C of F.C) { C.x += dt * (0.25 + this.gust * 0.6); C.z += dt * Math.sin(this.gustT * 0.05 + C.j * 2) * 0.12; if (C.x > 290) F.seed(C, false); C.y = lowY(C.x, C.z) + C.h; }
    for (let i = 0; i < F.N; i++) {
      const K = F.k[i], C = F.C[K.c];
      K.a += K.w * dt;
      const x = C.x + Math.cos(K.a) * K.r, z = C.z + Math.sin(K.a) * K.r, y = C.y + K.dy + Math.sin(K.a * 0.5 + K.ph) * 1.2;
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      // seen from the lip he looks down on their glazed backs; banked into its turn, each one's back tips toward
      // the middle of its circle, and on the side of the circle where that faces the sun the glaze flashes
      let fl = 0;
      if (sun && sun.y > 0.05) { const hz = Math.hypot(sun.x, sun.z) || 1; fl = Math.pow(Math.max(0, -(Math.cos(K.a) * sun.x + Math.sin(K.a) * sun.z) / hz), 10); }
      c[i * 4] = 0.4 + 0.45 * fl; c[i * 4 + 1] = 0.5 + 0.45 * fl; c[i * 4 + 2] = 0.44 + 0.44 * fl;
      c[i * 4 + 3] = dayK * (0.7 + 0.3 * fl) * Math.min(1, (290 - C.x) / 20, (C.x - 148) / 12);
    }
    F.pts.geometry.attributes.position.needsUpdate = true; F.pts.geometry.attributes.color.needsUpdate = true;
    // now and then, standing out at the lip, he hears one of them call from far off below, thin with the distance
    if (sound && sound.kiteCall && player.x > 112 && dayK > 0.5 && (F.callT = (F.callT ?? 15) - dt) <= 0) {
      F.callT = 18 + Math.random() * 30;
      const i = Math.floor(Math.random() * F.N), a = F.pts.geometry.attributes.position.array;
      if (a[i * 3 + 0] < 280) sound.kiteCall(F.cp = (F.cp || new THREE.Vector3()).set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]), 0.96 + Math.random() * 0.06);
    }
  }

  _farCinders(dt, player, night) {
    const F = this.farCin; if (!F) return;
    const nk = Math.max(0, Math.min(1, (night - 0.6) / 0.12)), near = player.x > 104 && player.x < 140;
    const show = near && (nk > 0 || !F.clear);
    if (F.pts.visible !== show) F.pts.visible = show;
    if (!show) return;
    const p = F.pts.geometry.attributes.position.array, c = F.pts.geometry.attributes.color.array, N = F.N;
    F.acc += dt * nk * 0.7;
    while (F.acc >= 1) {
      F.acc -= 1; const i = F.next; F.next = (F.next + 1) % N;
      // anywhere along the face but the stretch by the stair, where the near ones come out
      let z = -60 + Math.random() * 130; if (Math.abs(z - 4.6) < 12) z += z > 4.6 ? 12 : -12;
      const x = 123.2 + Math.random() * 3.5;
      F.x[i] = x; F.z[i] = z; F.y[i] = terrainHeight(x, z) + 0.4;
      F.age[i] = 0; F.hold[i] = 1.5 + Math.random() * 3; F.life[i] = F.hold[i] + 10 + Math.random() * 14; F.vy[i] = 0.25 + Math.random() * 0.35; F.ph[i] = Math.random() * 6.283;
    }
    let live = false; const t = this.gustT;
    for (let i = 0; i < N; i++) {
      if (F.age[i] >= F.life[i]) { if (c[i * 4 + 3] !== 0) { c[i * 4 + 3] = 0; live = true; } continue; }
      live = true; F.age[i] += dt;
      const a = F.age[i], h = F.hold[i], up = a > h;
      if (up) { F.y[i] += F.vy[i] * dt; F.x[i] += (0.18 + this.gust * 0.5) * dt; F.z[i] += Math.sin(t * 0.7 + F.ph[i]) * 0.2 * dt; }
      p[i * 3] = F.x[i]; p[i * 3 + 1] = F.y[i]; p[i * 3 + 2] = F.z[i];
      // the crack: a glow coming up slowly; then the spark, flickering and dimming as it climbs, and out
      const fl = 0.7 + 0.3 * Math.sin(a * 9 + F.ph[i]) * Math.sin(a * 3.7 + F.ph[i] * 2);
      const k = up ? Math.min(1, (F.life[i] - a) / 3) * (1 - 0.5 * (a - h) / (F.life[i] - h)) * fl : (a / h) * (a / h) * 0.8;
      c[i * 4 + 3] = nk * k; c[i * 4 + 1] = up ? 0.42 : 0.3;
    }
    if (live) { F.pts.geometry.attributes.position.needsUpdate = true; F.pts.geometry.attributes.color.needsUpdate = true; }
    F.clear = !live;
  }

  _lowMist(dt, player, night) {
    const M = this.lowMist; if (!M) return;
    // the night going (night falling toward day) means morning; the mist gathers in the last of the dark and
    // goes slowly once it is light, faster in a gust
    const dn = night - M.lastN; M.lastN = night;
    if (Math.abs(dn) > 1e-6) M.fall += ((dn < 0 ? 1 : -1) - M.fall) * Math.min(1, 0.3);   // (it holds while the light holds)
    const want = M.fall > 0.2 && night > 0.12 && night < 0.95 ? 1 : 0;
    M.k += (want - M.k) * Math.min(1, dt * (want > M.k ? 0.05 : 0.012 * (1 + this.gust * 2)));
    if (M.k < 0.003 && want === 0) M.k = 0;
    const show = player.x > 100 && M.k > 0;
    if (M.im.visible !== show) M.im.visible = show;
    if (!show) return;
    M.mat.opacity = 0.32 * M.k;
    const d = 0.55 + 0.45 * (1 - Math.min(1, night)); M.mat.color.setRGB(0.95 * d, 0.9 * d, 0.88 * d);
    for (let i = 0; i < M.N; i++) {
      const S = M.S[i];
      S.x += dt * S.v * (0.4 + this.gust); S.ph += dt * 0.05;
      if (S.x > 270) { S.x = 135; }
      const ends = Math.min(1, (S.x - 132) / 15, (272 - S.x) / 15);
      M.v.set(S.x, lowY(S.x, S.z) + S.h + Math.sin(S.ph) * 0.6, S.z); M.q.setFromAxisAngle(this._up || (this._up = new THREE.Vector3(0, 1, 0)), S.a);
      const k = Math.max(0, ends) * (0.6 + 0.4 * M.k);
      M.s.set(S.L * k * (1 + 0.08 * Math.sin(S.ph * 1.3)), 1, S.W * k); M.m.compose(M.v, M.q, M.s); M.im.setMatrixAt(i, M.m);
    }
    M.im.instanceMatrix.needsUpdate = true;
  }

  _lipGrit(dt, player, night) {
    const G = this.lipGrit; if (!G) return;
    const sy = this.world.sun ? this.world.sun.dir.y : 0.6, heat = Math.max(0, Math.min(1, (sy - 0.25) / 0.45));
    const dayK = Math.max(0, Math.min(1, (0.6 - night) / 0.15)), near = player.x > 104 && player.x < 140 && Math.abs(player.z - 4.6) < 30;
    const show = near && (dayK > 0 || !G.clear);
    if (G.pts.visible !== show) G.pts.visible = show;
    this._gritHeat = show ? dayK * heat : 0;
    if (!show) return;
    const p = G.pts.geometry.attributes.position.array, c = G.pts.geometry.attributes.color.array, N = G.N;
    // how many come up: more in the heat, a few even in the long light; gusts down the Way hold them back
    const rate = dayK * (2 + 9 * heat) * (1 - 0.5 * Math.max(0, this.gust - 0.4));
    G.acc += dt * rate;
    while (G.acc >= 1) {
      G.acc -= 1; const i = G.next; G.next = (G.next + 1) % N;
      const x = 122.4 + Math.random() * 4.5, z = 1 + Math.random() * 8, g = this._gritFloor(x, z);
      G.x[i] = x; G.z[i] = z; G.y[i] = Math.min(g + 0.3 + Math.random() * 6, -6.2);
      if (G.y[i] < g + 0.2) G.y[i] = g + 0.2;
      G.vx[i] = -0.1 - Math.random() * 0.2; G.vy[i] = (0.7 + 1.5 * heat) * (0.7 + Math.random() * 0.6);
      G.age[i] = 0; G.life[i] = 5 + Math.random() * 5;
    }
    const sun = this.world.sun ? this.world.sun.dir : null, t = this.gustT;
    const s1 = Math.sin(t * 1.3), c1 = Math.cos(t * 1.3), s2 = Math.sin(t * 0.9), c2 = Math.cos(t * 0.9);   // (each fleck's sway is these turned by its own phase)
    let live = false;
    for (let i = 0; i < N; i++) {
      const q = i * 3;
      if (G.age[i] >= G.life[i]) { if (c[i * 4 + 3] !== 0) { c[i * 4 + 3] = 0; live = true; } continue; }
      live = true; G.age[i] += dt;
      const lipY = -5.9, above = G.y[i] - lipY;
      // the warm air carries them up the face and, once over the edge, in over the lip, slowing as it spreads;
      // a gust pours down the Way the other way and sends them back out over the drop
      const lift = above < 0 ? 1 : Math.max(0, 1 - above / 2.5);
      G.vy[i] += ((0.9 + 1.4 * heat) * lift - 0.35 - G.vy[i]) * Math.min(1, dt * 0.8);
      G.vx[i] += ((above > -1 ? -0.6 - 0.5 * heat : -0.15) + this.gust * 1.6 - G.vx[i]) * Math.min(1, dt * 1.2);
      G.x[i] += (G.vx[i] + (s1 * G.pc[i] + c1 * G.ps[i]) * 0.15) * dt;
      G.y[i] += G.vy[i] * dt;
      G.z[i] += (s2 * G.pc2[i] + c2 * G.ps2[i]) * 0.25 * dt;
      // (the ground under each fleck, from a small table of the lip and the face built when they are first seen)
      const g = this._gritFloor(G.x[i], G.z[i]);
      if (G.y[i] < g + 0.03) { G.y[i] = g + 0.03; G.vy[i] = 0; G.vx[i] *= 0.5; if (G.age[i] < G.life[i] - 0.8) G.age[i] = G.life[i] - 0.8; }   // let down: it settles and is gone
      p[q] = G.x[i]; p[q + 1] = G.y[i]; p[q + 2] = G.z[i];
      const a = G.age[i], fade = Math.min(1, a / 0.8) * Math.min(1, (G.life[i] - a) / 1.2);
      // a fleck turns and flashes in the sun, now and then
      const gl = sun && sun.y > 0.05 && G.glint[i] > 0.75 ? Math.pow(Math.max(0, Math.sin(a * (3 + G.glint[i] * 4) + G.ph[i])), 24) : 0;
      c[i * 4 + 3] = dayK * fade * (0.45 + 0.55 * gl);
    }
    if (live) { G.pts.geometry.attributes.position.needsUpdate = true; G.pts.geometry.attributes.color.needsUpdate = true; }
    G.clear = !live;
  }

  _haze(dt, player, night) {
    const show = player.x > 88, fade = Math.max(0, Math.min(1, (player.x - 88) / 14));
    for (const h of this.haze) {
      h.sp.visible = show;
      if (!show) continue;
      h.x += dt * h.v * (1 + this.gust * 1.5); if (h.x > 400) h.x -= 260;
      h.ph += dt * 0.05;
      // fade in at the up-wind end and out at the down-wind end, so nothing pops when it wraps
      const ends = Math.min(1, (h.x - 140) / 40, (400 - h.x) / 40);
      h.sp.position.set(h.x, h.y + Math.sin(h.ph) * 1.5, h.z);
      h.sp.material.opacity = h.o * fade * Math.max(0, ends) * (1 - 0.55 * night);
      h.sp.material.color.setRGB(0.85 - 0.45 * night, 0.78 - 0.38 * night, 0.66 - 0.2 * night);
    }
  }

  _beetles(dt, player, sound) {
    const o = this._bo || (this._bo = {});
    // a tally counts what keeps still: stand still long enough near them after dark and they come and stand
    // round him in a ring, each up on its edge, turning, the way they stand to be counted themselves
    const mv = Math.hypot(player.x - (this._bpx ?? player.x), player.z - (this._bpz ?? player.z));
    this._bpx = player.x; this._bpz = player.z;
    this._stillT = mv < 0.004 ? (this._stillT || 0) + dt : 0;
    // when he moves, the ring comes down off its edges one after another, each tock a step lower than the
    // last: counting back down to nothing before they go
    if (this._stillT === 0 && (this._countN || 0) >= 2) {
      const N = this._countN; this._countN = 0;
      const q = this._uncount || (this._uncount = []); let k = 0;
      for (const B of this.beetles) if (B.placed) { q.push({ t: 0.15 + k * 0.16, B, n: N - k }); B.unc = true; k++; }
      if (k >= 2) this._note('tally-uncount', player.x, player.z, 30);
    }
    let ringN = 0;
    // a strong gust lays them all down flat: none of them will stand on its edge in it (a thin round of clay
    // up on end would go rolling), and the ones walking stop and hunker till it drops
    const was = this._tHunk || false, hunk = this._tHunk = was ? this.gust > 0.55 : this.gust > 0.72;
    for (let bi = 0; bi < this.beetles.length; bi++) {
      const B = this.beetles[bi], g = B.g; B.t += dt;
      const dx = g.position.x - player.x, dz = g.position.z - player.z, d = Math.hypot(dx, dz);
      let speed = 0, own = false;
      const counting = this._stillT > 4 && d < 13 && Math.hypot(player.x - B.hx, player.z - B.hz) < 16;
      B.metCool = (B.metCool || 0) - dt;
      if (B.goCount && (counting || d < 1.4)) { B.goCount = null; B.cinCool = 20; }
      if (B.meet && (counting || d < 1.4)) { const O = this.beetles[B.meet.o]; if (O.meet && O.meet.o === bi) O.meet = null; B.meet = null; B.metCool = 8; }
      if (B.unc) {
        // still up on its edge in the ring, waiting its turn to be counted back down
        B.pause = 1;
      } else if (B.meet) {
        // two that meet stand up face to face and count each other, a tock each in turn, a step higher every
        // time, then turn their backs on each other and go on
        const M = B.meet, O = this.beetles[M.o]; M.t += dt;
        const want = Math.atan2(O.g.position.x - g.position.x, O.g.position.z - g.position.z); let dy = want - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        g.rotation.y += dy * Math.min(1, dt * 4); B.pause = 1;
        if (M.lead) {
          if (d < 8) this._note('tally-meet', g.position.x, g.position.z, 8);
          const k = Math.floor((M.t - 0.7) / 0.55);
          if (k >= 0 && k < 4 && k !== M.k) { M.k = k; const who = k % 2 === 0 ? B : O; if (sound && sound.tallyCount && d < 14) sound.tallyCount(who.g.position, k + 1); }
        }
        if (M.t > 3.4) { B.meet = null; B.metCool = 25 + Math.random() * 20; B.pause = 0; g.rotation.y = want + Math.PI + (Math.random() - 0.5) * 0.8; B.turn = 0; }
      } else if (counting) {
        const a = bi * 1.047 + 0.4, tx = player.x + Math.sin(a) * 0.95, tz = player.z + Math.cos(a) * 0.95;
        const td = Math.hypot(tx - g.position.x, tz - g.position.z);
        if (td > 0.06) {
          const want = Math.atan2(tx - g.position.x, tz - g.position.z); let dy = want - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          g.rotation.y += dy * Math.min(1, dt * 5); speed = Math.min(0.14, td * 2); B.pause = 0;
          const x = g.position.x + Math.sin(g.rotation.y) * speed * dt, z = g.position.z + Math.cos(g.rotation.y) * speed * dt;
          g.position.set(x, this._gAt(B, x, z), z);
        } else {
          B.pause = 2; ringN++;
          // each one, as it takes its place and stands, gives a small clay tock, a step higher than the one
          // before: they are counting him
          if (!B.placed) { B.placed = true; this._countN = (this._countN || 0) + 1; if (sound && sound.tallyCount) sound.tallyCount(g.position, this._countN); }
        }
      } else if (this.devil.life > 0 && Math.abs(g.position.x - this.devil.x) < 1.6 && Math.hypot(g.position.x - this.devil.x, g.position.z - this.devil.z) < 1.6) {
        // a dust devil coming over them: up and away from it at a scuttle, flat, the way they go from him
        const away = Math.atan2(g.position.x - this.devil.x, g.position.z - this.devil.z); let dy = away - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        g.rotation.y += dy * Math.min(1, dt * 6); speed = 0.3; B.pause = 0;
      } else if (d < 1.4) {
        B.placed = false;
        // he is close: turn away from him and hurry
        const away = Math.atan2(dx, dz); let dy = away - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        g.rotation.y += dy * Math.min(1, dt * 6); speed = 0.32; B.pause = 0;
      } else if (B.goCount) {
        // a cinder lying open on a stone keeps still, and a tally counts what keeps still: it goes over, stands
        // up on its edge at the foot of the stone facing it, and gives it one tock
        const Q = B.goCount, bt = this.bats[Q.b]; Q.t += dt; own = true;
        const tx = Q.x - g.position.x, tz = Q.z - g.position.z, td = Math.hypot(tx, tz);
        if (!Q.at && Q.t > 50) { B.goCount = null; B.cinCool = 30; }
        else if (!Q.at && td > 0.05) {
          const want = Math.atan2(tx, tz); let dy = want - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          g.rotation.y += dy * Math.min(1, dt * 5); speed = Math.min(0.13, td * 2 + 0.02);
          const x = g.position.x + Math.sin(g.rotation.y) * speed * dt, z = g.position.z + Math.cos(g.rotation.y) * speed * dt;
          g.position.set(x, this._gAt(B, x, z), z); B.pause = 0;
        } else {
          if (!Q.at) { Q.at = true; Q.t = 0; if (sound && sound.tallyCount && d < 14) sound.tallyCount(g.position, 1); if (d < (Q.p ? 14 : 8)) this._note(Q.p ? 'tally-print' : 'tally-cinder', g.position.x, g.position.z, Q.p ? 14 : 8); }
          const want = Math.atan2(Q.sx - g.position.x, Q.sz - g.position.z); let dy = want - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          g.rotation.y += dy * Math.min(1, dt * 4); B.pause = 1;
          if (Q.p ? Q.t > 3.2 : (Q.t > 6 || !bt.lit)) { B.goCount = null; if (Q.p) B.prCool = 50 + Math.random() * 40; else B.cinCool = 40 + Math.random() * 30; B.pause = 0; g.rotation.y += Math.PI * (0.6 + Math.random() * 0.8); }
        }
      } else if ((B.pause -= dt) > 0) {
        speed = 0;
      } else {
        if ((B.cinCool = (B.cinCool || 0) - dt) <= 0 && this._cinderOn > 0) for (let qi = 0; qi < this.bats.length; qi++) {
          const bt = this.bats[qi]; if (!bt.lit || !bt.visit || bt.visit.s.w) continue;
          const st = bt.visit.s, dd = Math.hypot(st.x - g.position.x, st.z - g.position.z);
          if (dd < 6 && Math.hypot(st.x - B.hx, st.z - B.hz) < 8) { const a = Math.atan2(g.position.x - st.x, g.position.z - st.z); B.goCount = { b: qi, x: st.x + Math.sin(a) * 0.62, z: st.z + Math.cos(a) * 0.62, sx: st.x, sz: st.z, t: 0, at: false }; break; }
        }
        // and a footprint of his it comes across on its own stretch, left a little while ago, gets counted too:
        // it goes to the heel of it, stands up facing it, one tock, and goes on
        if (!B.goCount && (B.prCool = (B.prCool ?? 10 + bi * 7) - dt) <= 0) {
          const PR = this.prints; let pi = -1, pd = 2.2;
          for (let i = 0; i < PR.N; i++) {
            if (PR.age[i] > 35 || PR.age[i] < 4 || Math.abs(PR.x[i] - g.position.x) > pd) continue;
            const dd = Math.hypot(PR.x[i] - g.position.x, PR.z[i] - g.position.z);
            if (dd < pd && Math.hypot(PR.x[i] - B.hx, PR.z[i] - B.hz) < 7 && Math.hypot(PR.x[i] - player.x, PR.z[i] - player.z) > 2.5) { pd = dd; pi = i; }
          }
          if (pi >= 0) { const yw = PR.yaw[pi]; B.goCount = { p: true, b: -1, x: PR.x[pi] - Math.sin(yw) * 0.2, z: PR.z[pi] - Math.cos(yw) * 0.2, sx: PR.x[pi], sz: PR.z[pi], t: 0, at: false }; }
          else B.prCool = 2 + Math.random() * 2;
        }
        // a slow amble with a wandering heading; now and then it stops and stands up on its edge to be counted
        if (Math.random() < dt * 0.25) B.pause = 1 + Math.random() * 2.5;
        if (B.metCool <= 0) for (let oj = 0; oj < this.beetles.length; oj++) {
          const O = this.beetles[oj]; if (oj === bi || O.meet || O.metCool > 0) continue;
          const ox = O.g.position.x - g.position.x, oz = O.g.position.z - g.position.z;
          if (ox * ox + oz * oz < 0.3) { B.meet = { o: oj, t: 0, lead: true, k: -1 }; O.meet = { o: bi, t: 0, lead: false }; break; }
        }
        B.turn += (Math.random() - 0.5) * dt * 3; B.turn *= Math.max(0, 1 - dt);
        g.rotation.y += B.turn * dt;
        speed = hunk || (B.tup ?? 1) < 0.35 ? 0 : 0.09;
        // and when it drops they stand up again, nearly all at once
        if (was && !hunk) B.pause = 1.2 + Math.random() * 0.8;
      }
      if (speed > 0 && !counting && !own) {
        let x = g.position.x + Math.sin(g.rotation.y) * speed * dt, z = g.position.z + Math.cos(g.rotation.y) * speed * dt;
        // keep to the Way, and to its own stretch of it: turn back toward home past either
        const wd = wayDist(x, z, o);
        if (wd > o.hw * 0.9 || Math.hypot(x - B.hx, z - B.hz) > 7) { g.rotation.y = Math.atan2(B.hx - g.position.x, B.hz - g.position.z); x = g.position.x; z = g.position.z; }
        g.position.set(x, this._gAt(B, x, z), z);
      }
      if (speed > 0 && d < 25 && (B.tup ?? 1) > 0.5) {
        B.trk = (B.trk || 0) + speed * dt;
        if (B.trk > 0.045) { B.trk = 0; B.ts = -(B.ts || 1); this._stitch(g.position.x, g.position.z, g.rotation.y, B.ts, g.scale.x); }
      }
      const gait = speed > 0 ? Math.sin(B.t * (speed > 0.2 ? 40 : 18)) : 0;
      B.legs[0].rotation.y = gait * 0.35; B.legs[1].rotation.y = -gait * 0.35;
      // up on its edge, turning slowly the whole time it stands; down flat the moment it moves
      const up = speed === 0 && B.pause > 0.3 && !hunk ? 1 : 0;
      if (hunk && !was && B.edge > 0.5) { B.wob = 1; if (d < 9) this._note('tally-wind', g.position.x, g.position.z, 9); }
      B.wob = Math.max(0, (B.wob || 0) - dt * 1.4);
      B.edge = (B.edge || 0) + (up - (B.edge || 0)) * Math.min(1, dt * (up ? 3 : 10));
      if (up && !B.meet && !B.goCount) { g.rotation.y += dt * 0.7; if (d < 5) this._note('tally-edge', g.position.x, g.position.z, 6); }
      if (d < 4) this._note('tally-first', g.position.x, g.position.z, 5);
      const tilt = 1.45 * B.edge * B.edge * (3 - 2 * B.edge);
      // laid down by the gust, it rocks on its back a moment, the way a dropped dish does
      g.rotation.x = B.wob > 0 ? Math.sin(B.t * 19) * 0.16 * B.wob * B.wob : 0; g.rotation.z = -tilt;
      const up2 = B.tup ?? this._tallyUp ?? 1;
      g.position.y = this._gAt(B, g.position.x, g.position.z) + Math.sin(tilt) * 0.019 * g.scale.x - 0.04 * (1 - up2);
      // a little sand thrown up as each one breaks the surface
      if (up2 > 0.3 && !B.surfaced) { B.surfaced = true; if (d < 20) this._puff(g.position.x, g.position.y + 0.04, g.position.z, 0, 0, 0.6); }
      // and again as it works its way back under at first light
      if (up2 < 0.3 && B.surfaced) { B.surfaced = false; if (d < 20) this._puff(g.position.x, g.position.y + 0.02, g.position.z, 0, 0, 0.5); }
    }
    if (ringN >= 2) this._note('tally-count', player.x, player.z, 3);
    if (this._uncount && this._uncount.length) {
      for (let i = this._uncount.length - 1; i >= 0; i--) {
        const U = this._uncount[i]; if ((U.t -= dt) > 0) continue;
        if (sound && sound.tallyCount && U.n > 0) sound.tallyCount(U.B.g.position, U.n);
        U.B.unc = false;   // that one drops flat with its tock, and goes
        this._uncount.splice(i, 1);
      }
    }
    if (this._stillT === 0) { this._countN = 0; for (const B of this.beetles) B.placed = false; }
  }

  _scrapes(dt) {
    const C = this.scrapes; if (!C.any) return;
    const LIFE = 25; let live = false;
    for (let i = 0; i < C.N; i++) {
      if (C.age[i] >= LIFE) continue;
      C.age[i] += dt * (1 + this.gust * 3); live = true;
      const k = Math.max(0, Math.min(1, (LIFE - C.age[i]) / (LIFE * 0.4)));
      C.q.setFromAxisAngle(C.up, C.yaw[i]); C.v.set(C.x[i], C.y[i], C.z[i]); C.s.set(0.05 * k, 1, 0.085);
      C.m.compose(C.v, C.q, C.s); C.mesh.setMatrixAt(i, C.m);
    }
    C.mesh.instanceMatrix.needsUpdate = true; C.any = live;
  }

  /** The ground under a creature, remembered against where it was asked for: one that has not moved costs nothing
   *  (and the same spot asked again in one frame, by its heave or its shadow, is not worked out twice). */
  /** Dust, sand, brush and cord take no light of their own (they are drawn flat), so they would stay day-bright in
   *  the dark: as night comes on they are dimmed with the land, down to what the moon leaves of them. The glows
   *  (sparks, embers, pools) are not touched. */
  _dimUnlit(night) {
    const lit = 1 - 0.8 * Math.min(1, Math.max(0, (night - 0.4) / 0.32));
    if (this._dimLit !== undefined && Math.abs(lit - this._dimLit) < 0.004) return;
    this._dimLit = lit;
    if (!this._dims) {
      // (the step puffs and the lip plume shade themselves already)
      const L = [this.grainPts, this.spill && this.spill.pts, this.sandPts, this.devilPts]
        .filter(Boolean).map((o) => o.material);
      if (this.brush && this.brush[0]) L.push(this.brush[0].m.material);
      if (this._cordMat) L.push(this._cordMat);
      this._dims = [...new Set(L)].map((m) => ({ m, c: m.color.clone() }));
    }
    for (const d of this._dims) d.m.color.copy(d.c).multiplyScalar(lit);
  }

  /** The same, for things that only need the ground roughly (a glow on it, a soft lift): looked at afresh only once
   *  the point has moved `tol` metres from where it was last looked at. `fn` is the height to use. */
  _gNear(o, x, z, tol, fn) {
    const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < tol * tol) return o.y;
    o.x = x; o.z = z; return (o.y = fn(x, z));
  }

  /** The ground under a small walker, looked up again once it has gone far enough for the height to have moved
   *  more than `err` (half a centimetre unless asked; going by how steep the ground was between the last two looks). */
  _gAt(o, x, z, err = 0.005) {
    const dx = x - o.hmx, dz = z - o.hmz, d2 = dx * dx + dz * dz, tol = Math.min(err * 4, err / Math.max(0.05, o.hms || 0));
    if (d2 < tol * tol) return o.hmy;
    const y = terrainHeight(x, z);
    if (d2 > 1e-8 && d2 < 0.04 && o.hmy !== undefined) o.hms = Math.abs(y - o.hmy) / Math.sqrt(d2); else o.hms = 1;
    o.hmx = x; o.hmz = z; return (o.hmy = y);
  }

  _blobs(player) {
    const B = this.blobs; let n = 0;
    const put = (x, gy, z, yaw, sx, sz, h) => {
      if (n >= B.N) return;
      const k = Math.max(0, 1 - h / 0.7), f = 0.45 + 0.55 * k;
      B.q.setFromAxisAngle(B.up, yaw); B.v.set(x, gy + 0.004, z); B.s.set(sx * f, 1, sz * f);
      B.m.compose(B.v, B.q, B.s); B.mesh.setMatrixAt(n++, B.m);
    };
    const near = (g) => g.visible && Math.abs(g.position.x - player.x) < 22 && Math.hypot(g.position.x - player.x, g.position.z - player.z) < 22;
    const sUp = this._shimUp ?? 1;
    for (const L of this.lizards) if (near(L.g) && (L.up ?? sUp) > 0.05) { const g = L.g, sUp = L.up ?? this._shimUp ?? 1, gy = L.run ? this._top(g.position.x, g.position.z) : L.baseY; put(g.position.x, gy, g.position.z, g.rotation.y, 0.075 * sUp, 0.16 * sUp, g.position.y - gy); }
    // a spall at rest is a chip among the dead chips, which have none: it only gets one while it is off the ground
    for (const h of this.hoppers) if ((h.hop || h.skid) && near(h.g)) { const g = h.g, gy = this._top(g.position.x, g.position.z); put(g.position.x, gy, g.position.z, g.rotation.y, 0.05, 0.06, g.position.y - gy); }
    const tUp = this._tallyUp ?? 1;
    for (const T of this.beetles) if (near(T.g) && (T.tup ?? tUp) > 0.05) { const tUp = T.tup ?? this._tallyUp ?? 1, g = T.g, gy = this._gAt(T, g.position.x, g.position.z), e = T.edge || 0; put(g.position.x, gy, g.position.z, g.rotation.y, 0.046 * tUp * (1 - 0.5 * e), 0.046 * tUp, 0); }
    const pb = this.birds[0];
    if (pb.perch && pb.perch.phase === 'sit' && this._perchAt) put(this._perchAt.x, this._perchAt.y - 0.035, this._perchAt.z, pb.g.rotation.y, 0.06, 0.2, 0);
    for (let i = n; i < (B.used || B.N); i++) B.mesh.setMatrixAt(i, B.z0);
    B.used = n; B.mesh.count = Math.max(n, 1); if (!n) B.mesh.setMatrixAt(0, B.z0);
    B.mesh.instanceMatrix.needsUpdate = true;
  }

  /** One stitch of a tally's track: a pin-prick either side of its line, staggered by `side`. */
  _stitch(x, z, yaw, side, sc) {
    const T = this.ttracks, c = Math.cos(yaw), sn = Math.sin(yaw), off = 0.022 * sc;
    for (const k of [side, -side * 0.6]) {
      const i = T.next; T.next = (T.next + 1) % T.N;
      const along = k === side ? 0 : 0.016;
      T.x[i] = x + c * off * Math.sign(k) - sn * along; T.z[i] = z - sn * off * Math.sign(k) - c * along;
      T.y[i] = terrainHeight(T.x[i], T.z[i]) + 0.008; T.yaw[i] = yaw + k * 0.5; T.age[i] = 0;
    }
    T.any = true;
  }

  _tracks(dt) {
    const T = this.ttracks; if (!T.any) return;
    const LIFE = 30; let live = false;
    for (let i = 0; i < T.N; i++) {
      if (T.age[i] >= LIFE) continue;
      T.age[i] += dt * (1 + this.gust * 3); live = true;
      const k = Math.max(0, Math.min(1, (LIFE - T.age[i]) / (LIFE * 0.35)));
      T.q.setFromAxisAngle(T.up, T.yaw[i]); T.v.set(T.x[i], T.y[i], T.z[i]); T.s.set(k, 1, k);
      T.m.compose(T.v, T.q, T.s); T.mesh.setMatrixAt(i, T.m);
    }
    T.mesh.instanceMatrix.needsUpdate = true;
    T.any = live;
  }

  /** A spall springs away from whatever came at it (him, or a shim sliding past). */
  _startHop(h, fx, fz, sound) {
    const g = h.g, dx = g.position.x - fx, dz = g.position.z - fz, d = Math.hypot(dx, dz);
    // away from him, swung a little to one side, and pulled back toward its patch if it has strayed
    const back = Math.hypot(h.hx - g.position.x, h.hz - g.position.z) > 6 ? 0.8 : 0;
    let ax = dx / (d || 1), az = dz / (d || 1);
    const sw = (Math.random() - 0.5) * 1.4, c = Math.cos(sw), s = Math.sin(sw);
    [ax, az] = [ax * c - az * s, ax * s + az * c];
    ax = ax * (1 - back) + (h.hx - g.position.x) * back * 0.2; az = az * (1 - back) + (h.hz - g.position.z) * back * 0.2;
    const al = Math.hypot(ax, az) || 1, len = 1.6 + Math.random() * 1.8;
    let x1 = g.position.x + ax / al * len, z1 = g.position.z + az / al * len;
    // in the strong part of a gust the open flakes catch it like a sail: the leap goes long, carried off
    // down-wind, and comes down skittering further
    const gw = Math.max(0, this.gust - 0.5) * 2, blown = gw > 0.35;
    if (gw > 0) { x1 += gw * 1.6; }
    // stay on the Way's ground: if the landing would be off it, come down short, by the patch
    const o = {}; const wd = wayDist(x1, z1, o); if (wd > o.hw * 0.92) { x1 = (x1 + h.hx) / 2; z1 = (z1 + h.hz) / 2; }
    h.hop = { roll: Math.random() < 0.5 ? -1 : 1, t: 0, dur: 0.32 + len * 0.06 + gw * 0.12, x0: g.position.x, y0: g.position.y, z0: g.position.z, x1, z1, y1: this._top(x1, z1), arc: 0.25 + len * 0.12 + gw * 0.15, blown };
    if (blown && Math.hypot(fx - g.position.x, fz - g.position.z) < 3) this._note('spall-wind', g.position.x, g.position.z, 6);
    g.rotation.y = Math.atan2(x1 - g.position.x, z1 - g.position.z);
    h.wl.visible = h.wr.visible = true; h.skid = null; h.bask = null; g.rotation.z = 0;
    if (sound && sound.spallFlick) sound.spallFlick(g.position);
  }

  /** Is a cinder's warm round lying over this spot? */
  _emberOn(q) {
    if (!(this._cinderOn > 0)) return false;
    for (const b of this.bats) if ((b.poolA || 0) > 0.3) { const dx = b.g.position.x - q.x, dz = b.g.position.z - q.z; if (dx * dx + dz * dz < (b.poolR * 0.85) ** 2) return true; }
    return false;
  }

  _hoppers(dt, player, sound) {
    if (this._tick && (this._tick.t += dt) > this._tick.dur + 0.2) this._tick = null;
    const pdx = player.x - (this._hpx ?? player.x), pdz = player.z - (this._hpz ?? player.z), moving = pdx * pdx + pdz * pdz > 1e-6;
    this._hpx = player.x; this._hpz = player.z;
    // keep still long enough and they forget him: they bask right by his feet
    this._hStill = moving ? 0 : (this._hStill || 0) + dt;
    const near = this._hStill > 20 ? 1.2 : 4, foldAt = this._hStill > 20 ? 0 : 3;
    // a basking spall's flakes catch the sun as he moves, the way the glass shards do: now and then a hard flash
    let flash = 0;
    for (const h of this.hoppers) if (h.bask && h.g.visible) {
      const B = h.bask, a = Math.sin(h.hx * 3.1 + player.x * 1.7 + player.z * 0.9 + B.t * 0.7);
      flash = Math.max(flash, Math.pow(Math.max(0, a), 14) * Math.min(1, B.k / 0.5));
    }
    this.spallWing.emissiveIntensity = 0.25 + 2.4 * flash;
    for (const h of this.hoppers) {
      const g = h.g;
      if (h.hop) {
        const H = h.hop; H.t += dt; const u = Math.min(1, H.t / H.dur);
        g.position.set(H.x0 + (H.x1 - H.x0) * u, H.y0 + (H.y1 - H.y0) * u + Math.sin(u * Math.PI) * H.arc, H.z0 + (H.z1 - H.z0) * u);
        // the mica flakes open and flutter through the leap, and the chip turns over once in the air
        const open = Math.sin(u * Math.PI), beat = 0.4 + 0.6 * Math.abs(Math.sin(H.t * 70));
        h.wl.rotation.z = open * beat * 1.1; h.wr.rotation.z = -open * beat * 1.1;
        g.rotation.z = H.roll * u * Math.PI * 2;
        if (u >= 1) {
          // it comes down a chip again, and like any chip that lands it skips once and skitters a hand's width on
          h.hop = null; h.wl.visible = h.wr.visible = false; h.rest = 0.6 + Math.random() * 0.8; g.rotation.z = 0;
          const fx = Math.sin(g.rotation.y), fz = Math.cos(g.rotation.y), sl = (0.08 + Math.random() * 0.1) * (H.blown ? 2.2 : 1);
          h.skid = { t: 0, x0: H.x1, z0: H.z1, x1: H.x1 + fx * sl, z1: H.z1 + fz * sl, w: (Math.random() < 0.5 ? -1 : 1) };
          const near = Math.hypot(player.x - H.x1, player.z - H.z1) < 10;
          if (near && sound && sound.spallLand) sound.spallLand(g.position);
          if (near) this._puff(H.x1, H.y1, H.z1, -fx, -fz, 0.3);
          // coming down hard by another that is lying still, it sets that one off too, now and then
          if (this._spallAwake) for (const h2 of this.hoppers) {
            if (h2 === h || h2.hop || h2.rest > 0 || Math.abs(h2.g.position.x - H.x1) > 1.1) continue;
            if (Math.hypot(h2.g.position.x - H.x1, h2.g.position.z - H.z1) < 1.1 && Math.random() < 0.55) { this._startHop(h2, H.x1, H.z1, sound); if (near) this._note('spall-chain', H.x1, H.z1, 8); break; }
          }
        }
        continue;
      }
      if (h.skid) {
        const K = h.skid; K.t += dt; const u = Math.min(1, K.t / 0.22), e = 1 - (1 - u) * (1 - u);
        const x = K.x0 + (K.x1 - K.x0) * e, z = K.z0 + (K.z1 - K.z0) * e;
        g.position.set(x, this._top(x, z) + Math.sin(Math.min(1, u * 2.2) * Math.PI) * 0.025, z);
        g.rotation.z = Math.sin(u * 18) * 0.25 * (1 - u) * K.w;
        if (u >= 1) { h.skid = null; g.rotation.z = 0; }
      }
      h.rest -= dt;
      const T = this._tick;
      if (T && !h.skid && Math.abs(g.position.x - T.x) < 3.5 && Math.hypot(g.position.x - T.x, g.position.z - T.z) < 3.5) {
        // ticking: little rocking knocks on its edge, in bursts, quickening and then stopping as the sound does
        const on = T.t < T.dur && Math.sin(T.t * 6 + h.hx * 3) > -0.2, f = 1 + T.t / T.dur * 1.5;
        const k = on ? Math.max(0, Math.sin(T.t * 38 * f + h.hz * 7)) : 0;
        g.rotation.z = k * 0.12 * (h.hx % 2 > 1 ? 1 : -1); g.rotation.x = k * 0.05;
      } else if (!h.skid && g.rotation.z !== 0) { g.rotation.z = 0; g.rotation.x = 0; }
      const dx = g.position.x - player.x, dz = g.position.z - player.z, d = Math.hypot(dx, dz);
      // (warmth lingers in a stone a moment after a cinder's light passes off it, so one tumbling round close by keeps it warm)
      const warm = !this._spallAwake && d < 30 && (h.warm = this._emberOn(g.position) ? 1.6 : Math.max(0, (h.warm || 0) - dt)) > 0;
      // basking: left alone in the sun, a spall eases its mica flakes half open and holds them to the light,
      // trembling a little, then folds them down; the flash is the only thing that gives it away among the dead chips.
      // It folds them at once if he comes close, or when the light goes.
      if (h.bask) {
        const B = h.bask; B.t += dt;
        // and a strong gust makes it fold them down flat and hold on, rather than be lifted
        if ((d < foldAt || moving && d < 3 || (B.night ? !warm : !this._spallAwake) || this.gust > 0.8) && B.t < B.dur - 0.5) B.t = B.dur - 0.5 * Math.min(1, B.k / 0.55);
        if (B.night && B.t > B.dur - 1 && warm && d >= foldAt && this.gust <= 0.8) { B.hold = (B.hold || 0) + dt; B.t = B.dur - 1; }   // held open while the glow stays on it
        const up = Math.min(1, B.t / 0.9), down = Math.min(1, Math.max(0, (B.dur - B.t) / 0.5));
        const k = (B.night ? 0.3 : 0.55) * Math.min(up * up * (3 - 2 * up), down) * (1 + Math.sin((B.t + (B.hold || 0)) * 23 + h.hx) * (0.06 + 0.14 * Math.max(0, this.gust - 0.3)));
        B.k = k; h.wl.rotation.z = k; h.wr.rotation.z = -k;
        if (B.t >= B.dur) { h.bask = null; h.wl.visible = h.wr.visible = false; h.wl.rotation.z = h.wr.rotation.z = 0; if (B.night) h.rest = 4 + Math.random() * 4; }
      } else if (h.dawnT > 0 && (h.dawnT -= dt) <= 0 && this._spallAwake && !h.skid && d > 3) {
        h.bask = { t: 0, dur: 1.3 + Math.random() * 0.6, k: 0 }; h.wl.visible = h.wr.visible = true;
      } else if (!this._spallAwake && !h.skid && h.rest <= 0 && d > 1.2 && d < 30 && this.gust < 0.6 && Math.random() < dt * 0.6 && warm && h.warm > 1.5) {
        // at night they are only chips; but let a cinder's warm round slide over one and it opens its mica a
        // little to the glow, the way it does to the sun, and shuts it again when the light moves off
        h.bask = { t: 0, dur: 4, k: 0, night: true }; h.wl.visible = h.wr.visible = true;
        if (d < 8) this._note('spall-ember', g.position.x, g.position.z, 8);
      } else if (this._spallAwake && !h.skid && !T && d > near && d < 30 && this.gust < 0.6 && Math.random() < dt * (d < 4 ? 0.12 : 0.045)) {
        h.bask = { t: 0, dur: 2.6 + Math.random() * 2.4, k: 0 }; h.wl.visible = h.wr.visible = true;
        if (d < 18) this._note('spall-bask', g.position.x, g.position.z, 4);
        if (d < 2.5) this._note('spall-still', g.position.x, g.position.z, 3);
      }
      // at night a spall is asleep: walk onto one and it only skitters off his foot like any chip, a click and a
      // hand's width over the stone, and lies where it stops without opening
      if (!this._spallAwake && moving && !h.skid && h.rest <= 0 && d < 0.24) {
        const ax = dx / (d || 1) + pdx * 4, az = dz / (d || 1) + pdz * 4, al = Math.hypot(ax, az) || 1, sl = 0.07 + Math.random() * 0.08;
        h.skid = { t: 0, x0: g.position.x, z0: g.position.z, x1: g.position.x + ax / al * sl, z1: g.position.z + az / al * sl, w: (Math.random() < 0.5 ? -1 : 1) };
        g.rotation.y += (Math.random() - 0.5) * 1.2; h.rest = 1.2;
        if (sound && sound.spallLand) sound.spallLand(g.position);
        this._note('spall-night', g.position.x, g.position.z, 2);
        continue;
      }
      // a dust devil walking over their stretch puts them up as it comes, one after another, each carried off
      // on the wind it brings
      { const D = this.devil; if (this._spallAwake && D.life > 0 && D.life < DEVIL.life - 1.5 && h.rest <= 0 && !h.skid && Math.abs(g.position.x - D.x) < 3.2 && Math.hypot(g.position.x - D.x, g.position.z - D.z) < 1.5 + 1.7 * Math.min(1, this.gust)) {
        this._startHop(h, D.x, D.z, d < 20 ? sound : null); h.rest = 2; if (d < 16) this._note('spall-devil', g.position.x, g.position.z, 16); continue; } }
      if (h.rest > 0 || !moving || d > 1.7 || !this._spallAwake) continue;
      this._startHop(h, player.x, player.z, sound);
      this._note('spall-first', g.position.x, g.position.z, 5);
    }
  }

  _lizards(dt, player, sound) {
    if (this._songLook) this._songLook.t -= dt;
    // keep still long enough and they stop minding him: they let him much closer, and stop watching
    const lmv = Math.hypot(player.x - (this._lpx ?? player.x), player.z - (this._lpz ?? player.z)); this._lpx = player.x; this._lpz = player.z;
    this._lStill = lmv < 0.004 ? (this._lStill || 0) + dt : 0;
    const calm = Math.min(1, Math.max(0, (this._lStill - 20) / 10)), scareR = 4.5 - 2.7 * calm, watchR = 8 - 5.5 * calm;
    for (const L of this.lizards) {
      L.t += dt;
      const g = L.g;
      // (a shiver, once started, runs its half second whatever else it is doing: a fast roll along its length, dying away)
      if (L.shv) { const S = L.shv; S.t += dt; const u = S.t / 0.55; L.body.rotation.z = u < 1 ? Math.sin(S.t * 55) * 0.1 * (1 - u) * (1 - u) : 0; if (u >= 1) L.shv = null; }
      // at dusk they go down into their joints not all together but one here, one there, the way lamps go out;
      // and in the morning they come up the same way
      L.up = Math.max(0, Math.min(1, ((this._shimUp ?? 1) - (L.upOff ?? (L.upOff = Math.random() * 0.45))) / 0.55));
      if (L.run) {
        // a slide: flat and fast and dead straight, the way a stone goes over sand, with a little hop from
        // stone to stone and the head down; it stops with a turn to set itself square
        const R = L.run; R.t += dt;
        const u = Math.min(1, R.t / R.dur), e = 1 - (1 - u) * (1 - u), x = R.x0 + (R.x1 - R.x0) * e, z = R.z0 + (R.z1 - R.z0) * e;
        const y = this._top(x, z) + Math.sin(u * Math.PI) * R.arc;
        g.position.set(x, y, z); g.rotation.set(0, R.yaw + (u > 0.85 ? (u - 0.85) / 0.15 * R.settle : 0), 0);
        // down on the surface (not in a hop between stones) it scores a line
        const gy = y - Math.sin(u * Math.PI) * R.arc;
        if (y - gy < 0.025 && Math.hypot(x - (R.sx ?? R.x0), z - (R.sz ?? R.z0)) > 0.07) {
          const C = this.scrapes, i = C.next; C.next = (C.next + 1) % C.N;
          C.x[i] = x; C.y[i] = gy + 0.005; C.z[i] = z; C.yaw[i] = R.yaw; C.age[i] = 0; C.any = true; R.sx = x; R.sz = z;
        }
        // a shim going through a spall patch sets the spalls off
        for (const h of this.hoppers) if (!h.hop && h.rest <= 0 && Math.abs(h.g.position.x - x) < 0.9 && Math.hypot(h.g.position.x - x, h.g.position.z - z) < 0.9) this._startHop(h, x, z, sound);
        L.head.rotation.set(0.12, 0, 0); L.tail.rotation.y = 0;
        if (u >= 1) { L.run = null; L.bob = 1.5 + Math.random() * 3; L.head.rotation.x = 0; L.baseY = this._top(R.x1, R.z1);
          if (R.then) L.tru = { ph: 'turn', t: 0, s: R.s, y0: g.rotation.y, z0: R.z1, n: 0, kick: 0, blows: 4 + (Math.random() < 0.5 ? 1 : 0) }; }
        continue;
      }
      // truing: one lying on the gate's sill goes along to where the sill butts against a post, turns, backs its
      // chisel edge into the joint and knocks itself in, four or five blows of its struck end, harder than its
      // tapping; grit runs out of the joint; it lies there a moment, and goes back to its place on the sill
      if (L.tru) {
        const T = L.tru, SI = this._sill, dp = Math.hypot(player.x - g.position.x, player.z - g.position.z);
        if (dp < scareR) { L.tru = null; this._truing = null; L.baseY = this._top(g.position.x, g.position.z); L.head.rotation.x = 0; g.children[0].position.y = 0.012; }
        else {
          T.t += dt;
          const yw = T.s > 0 ? Math.PI : 0, tipR = 0.16 * g.scale.x, zj = SI.z + T.s * (SI.half - tipR + 0.03);
          let z = g.position.z, x = SI.x + (g.position.x - SI.x) * Math.max(0, 1 - dt * 3);
          if (T.ph === 'turn') {
            const u = Math.min(1, T.t / 1.1), e = u * u * (3 - 2 * u); let dy = yw - T.y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            g.rotation.y = T.y0 + dy * e; L.head.rotation.x += (0.1 - L.head.rotation.x) * Math.min(1, dt * 6);
            if (u >= 1) { T.ph = 'back'; T.t = 0; T.z0 = z; }
          } else if (T.ph === 'back') {
            const u = Math.min(1, T.t / 0.8), e = u * u * (3 - 2 * u); z = T.z0 + (zj - T.z0) * e; g.rotation.y = yw;
            if (u >= 1) { T.ph = 'drive'; T.t = 0.3; }
          } else if (T.ph === 'drive') {
            g.rotation.y = yw;
            // each blow drives it a little further in; the last is followed by the grit running out
            if (T.t >= 0.5 && T.n < T.blows) {
              T.t = 0; T.n++; T.kick = 1; z += T.s * 0.006;
              if (sound && sound.shimTap && dp < 14) sound.shimTap(g.position);
              if (dp < 16) this._puff(SI.x, g.position.y + 0.02, SI.z + T.s * SI.half, 0, -T.s * 0.3, T.n === T.blows ? 0.7 : 0.3);
              if (T.n === T.blows) this._note('shim-true', g.position.x, g.position.z, 14);
            }
            if (T.n >= T.blows && T.t > 0.6) { T.ph = 'rest'; T.t = 0; }
          } else if (T.ph === 'rest') {
            g.rotation.y = yw; L.head.rotation.x += (-0.18 - L.head.rotation.x) * Math.min(1, dt * 3);
            if (T.t > 2.6) {
              // and back to its place on the sill, at a creep, head first
              const sp = this.lizSpots[L.spot], x1 = sp.x + (Math.random() - 0.5) * 0.2, z1 = sp.z + (Math.random() - 0.5) * 0.2, len = Math.hypot(x1 - x, z1 - z);
              L.run = { settle: (Math.random() - 0.5) * 0.4, x0: x, z0: z, x1, z1, t: 0, dur: Math.max(0.6, len / 0.8), arc: 0, yaw: Math.atan2(x1 - x, z1 - z) };
              L.tru = null; this._truing = null; L.head.rotation.x = 0;
            }
          }
          // a blow jolts it: the body drops and the struck end jumps
          T.kick = Math.max(0, T.kick - dt * 7); const kb = T.kick * T.kick * 0.012;
          g.children[0].position.y = 0.012 - kb * 0.5; L.head.position.y = 0.034 + kb;
          L.baseY = this._top(x, z); g.position.set(x, L.baseY, z);
          continue;
        }
      }
      const d = Math.hypot(player.x - g.position.x, player.z - g.position.z);
      // a ball of dry brush bowling down on it sends it off as he does
      let tx = player.x, tz = player.z, scared = d < scareR;
      if (!scared) for (const b of this.brush) if (b.live && b.y < 0.4 && (b.over || (b.spd ?? 1) > 0.8)) { const bx = b.m.position.x - g.position.x, bz = b.m.position.z - g.position.z; if (bx * bx + bz * bz < 4.4) { scared = true; tx = b.m.position.x; tz = b.m.position.z; if (d < 14) this._note('shim-brush', g.position.x, g.position.z, 14); break; } }
      // and so does a dust devil walking over its stone
      { const D = this.devil; if (!scared && D.life > 0 && D.life < DEVIL.life - 1 && Math.abs(D.x - g.position.x) < 2.4 && Math.hypot(D.x - g.position.x, D.z - g.position.z) < 2.4) { scared = true; tx = D.x; tz = D.z; } }
      if (scared) {
        // off to the spot that takes it furthest from him (or from the brush), not too far to run
        let best = -1, bs = -1e9;
        this.lizSpots.forEach((s, i) => {
          if (i === L.spot || this.lizards.some((o) => o !== L && o.spot === i)) return;
          const run = Math.hypot(s.x - g.position.x, s.z - g.position.z);
          if (run > 16) return;
          const score = Math.hypot(s.x - tx, s.z - tz) - run * 0.35 + (tx !== player.x ? Math.hypot(s.x - player.x, s.z - player.z) * 0.2 : 0);
          if (score > bs) { bs = score; best = i; }
        });
        if (best >= 0) {
          const s2 = this.lizSpots[best], x1 = s2.x + (Math.random() - 0.5) * 0.4, z1 = s2.z + (Math.random() - 0.5) * 0.4;
          const len = Math.hypot(x1 - g.position.x, z1 - g.position.z);
          L.run = { settle: (Math.random() - 0.5) * 0.6, x0: g.position.x, z0: g.position.z, x1, z1, t: 0, dur: len / 6.5, arc: Math.min(0.3, len * 0.025), yaw: Math.atan2(x1 - g.position.x, z1 - g.position.z) };
          L.spot = best; L.head.rotation.y = 0;
          if (sound && sound.shimSlide && d < 10) sound.shimSlide(g.position, L.run.dur);
          this._note('shim-slide', g.position.x, g.position.z, 9);
          continue;
        }
      }
      // he is near but not yet too near: it goes still and watches him, its struck end lifted and turned his
      // way, the chisel edge twitching
      const SL = this._songLook, hear = SL && SL.t > 0 && d >= 8 && Math.hypot(SL.x - g.position.x, SL.z - g.position.z) < 16;
      const lx = hear ? SL.x : player.x, lz = hear ? SL.z : player.z, rel = Math.atan2(lx - g.position.x, lz - g.position.z) - g.rotation.y;
      const want = d < watchR || hear ? Math.max(-0.85, Math.min(0.85, Math.atan2(Math.sin(rel), Math.cos(rel)))) : 0;
      L.head.rotation.y += (want - L.head.rotation.y) * Math.min(1, dt * 9);
      const tuck = Math.min(1, Math.max(0, (this.gust - 0.55) / 0.3));
      L.head.rotation.x += ((d < watchR || hear ? -0.32 : tuck * 0.17) - L.head.rotation.x) * Math.min(1, dt * (tuck > 0 ? 4 : 6));
      if (d < 6) this._note('shim-first', g.position.x, g.position.z, 7);
      if (calm >= 1 && d < 7 && L.bob < 0 && L.bob > -0.05) this._note('shim-still', g.position.x, g.position.z, 8);
      if (d < watchR) { L.tail.rotation.y = Math.sin(L.t * 9) * 0.12 * (Math.sin(L.t * 1.3) > 0.4 ? 1 : 0); g.children[0].position.y = 0.012; L.head.position.y = 0.034; g.position.y = L.baseY; continue; }
      L.tail.rotation.y *= Math.max(0, 1 - dt * 4);
      // in a hard gust it puts its struck end down flat on the stone, out of the blown grit, and waits it out
      // (no tapping while it blows)
      if (tuck > 0.3 && L.bob < 1 && L.bob > -0.01) L.bob = 1;
      if (tuck > 0.8 && d < 12) this._note('shim-wind', g.position.x, g.position.z, 12);
      // lying out: it squares itself, slowly, to the run of the Way (a shim is for truing), and now and then
      // taps itself home, two quick knocks of its struck end
      const sq = Math.round(g.rotation.y / (Math.PI / 2)) * (Math.PI / 2);
      g.rotation.y += (sq - g.rotation.y) * Math.min(1, dt * 0.4);
      L.bob -= dt;
      const b = L.bob < 0 && L.bob > -0.4 ? Math.abs(Math.sin(-L.bob * 15.7)) * 0.016 : 0;
      // the knocks themselves: a click for each, and a breath of stone dust off the struck end
      if (L.bob < 0 && !L.tapped && L.up > 0.9) {
        L.tapped = true;
        if (d < 9 && sound && sound.shimTap) sound.shimTap(g.position);
        if (d < 12) { const hx = g.position.x + Math.sin(g.rotation.y) * 0.05 * g.scale.x, hz = g.position.z + Math.cos(g.rotation.y) * 0.05 * g.scale.x; this._puff(hx, g.position.y + 0.03, hz, 0, 0, 0.35); }
      }
      if (L.bob < -0.4) { L.bob = 3 + Math.random() * 5; L.tapped = false; if (d < 14) this._note('shim-square', g.position.x, g.position.z, 15); }
      // now and then, by day and in still air, one lying on the gate's sill goes to true the joint at a post
      if ((L.spot === 7 || L.spot === 8) && this._sill && !this._truing && L.up >= 1 && tuck === 0 && this.gust < 0.4 && d < 30) {
        L.truT = (L.truT ?? 40 + Math.random() * 80) - dt;
        if (L.truT <= 0 && L.bob > 1) {
          const SI = this._sill, sgn = g.position.z > SI.z ? 1 : -1, tipR = 0.16 * g.scale.x, zt = SI.z + sgn * (SI.half - tipR - 0.12), x1 = SI.x, len = Math.hypot(x1 - g.position.x, zt - g.position.z);
          L.truT = 90 + Math.random() * 120; this._truing = L;
          L.run = { then: true, s: sgn, settle: 0, x0: g.position.x, z0: g.position.z, x1, z1: zt, t: 0, dur: Math.max(0.8, len / 0.7), arc: 0, yaw: Math.atan2(x1 - g.position.x, zt - g.position.z) };
          L.head.rotation.y = 0;
          continue;
        }
      }
      // on the bench at the stair head, in the heat of the day, the grit coming up the face is let down on it;
      // now and then it gives a quick shiver along its length and the grit runs off it
      if (L.spot >= 13 && (this._gritHeat || 0) > 0.3 && L.up >= 1 && tuck === 0 && !L.shv && d > scareR) {
        L.shvT = (L.shvT ?? 12 + Math.random() * 20) - dt * this._gritHeat;
        if (L.shvT <= 0 && L.bob > 0.6) {
          L.shv = { t: 0 }; L.shvT = 18 + Math.random() * 30;
          if (d < 12) { this._puff(g.position.x + 0.05, g.position.y + 0.03, g.position.z, 0.15, 0, 0.3); this._puff(g.position.x - 0.05, g.position.y + 0.03, g.position.z, -0.15, 0, 0.25); }
          if (d < 10) this._note('shim-shake', g.position.x, g.position.z, 11);
        }
      }
      g.children[0].position.y = 0.012 + b; L.head.position.y = 0.034 + b * 1.3;
      // down into the joint at dusk (head first), up out of it in the morning
      const up = L.up;
      g.position.y = L.baseY - 0.09 * (1 - up); g.rotation.x = 0.5 * (1 - up) * (up > 0 ? 1 : 0);
      // going down into the joint, and coming up out of it, it grinds out a little stone dust
      const half = up > 0.5;
      if (L.wasUp !== undefined && half !== L.wasUp && d < 14) this._puff(g.position.x, L.baseY + 0.01, g.position.z, 0, 0, 0.45);
      L.wasUp = half;
    }
  }

  _plume(dt, player, night) {
    const P = this.plume, N = P.N;
    if (player.x < 95) { P.pts.visible = false; return; }
    // spawning goes with how hard it is blowing; below a stiff gust, none
    P.acc += dt * Math.max(0, this.gust - 0.45) * 40;
    while (P.acc >= 1) {
      P.acc -= 1;
      const i = P.next; P.next = (P.next + 1) % N;
      let z = -1.5 + Math.random() * 12; if (Math.abs(z - 4.6) < 2.7) z += z < 4.6 ? -2.7 : 2.7;   // not off the causeway's stone
      const x = 121.2 + Math.random() * 1.4;
      P.x[i] = x; P.z[i] = z; P.y[i] = terrainHeight(x, z) + 0.05;
      P.vx[i] = 2 + this.gust * 4 + Math.random() * 1.5; P.vy[i] = 0.5 + Math.random() * 1.3; P.vz[i] = (Math.random() - 0.5) * 0.8;
      P.age[i] = 0; P.life[i] = 2.4 + Math.random() * 2.2;
    }
    const p = P.pts.geometry.attributes.position.array, c = P.pts.geometry.attributes.color.array;
    const shade = 1 - 0.65 * night, drag = Math.max(0, 1 - 0.35 * dt);
    let any = false;
    for (let i = 0; i < N; i++) {
      const a = P.age[i] += dt, L = P.life[i];
      if (a >= L) { c[i * 4 + 3] = 0; continue; }
      any = true;
      P.vy[i] -= 1.4 * dt; P.vx[i] *= drag; P.vz[i] += Math.sin(a * 3 + i) * 0.6 * dt;
      P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.z[i] += P.vz[i] * dt;
      p[i * 3] = P.x[i]; p[i * 3 + 1] = P.y[i]; p[i * 3 + 2] = P.z[i];
      const f = Math.min(1, a * 4, (L - a) / (L * 0.6));
      c[i * 4] = 0.86 * shade; c[i * 4 + 1] = 0.77 * shade; c[i * 4 + 2] = 0.63 * shade; c[i * 4 + 3] = f * 0.7;
    }
    P.pts.visible = any;
    if (any) { P.pts.geometry.attributes.position.needsUpdate = true; P.pts.geometry.attributes.color.needsUpdate = true; }
  }

  _pebbles(dt, player, sound) {
    const P = this.pebbles, M = P.mesh;
    if (player.x < 96) { if (P.live.length) { P.live.length = 0; for (let i = 0; i < P.N; i++) M.setMatrixAt(i, P.m.makeScale(0, 0, 0)); M.instanceMatrix.needsUpdate = true; } return; }
    P.cool -= dt; P.clickT -= dt;
    if (P.cool < 0 && !P.live.length) {
      // a small fall: three to six from one spot on the edge, in a gust more often
      P.cool = 22 + P.rng() * 34 - this.gust * 8;
      const side = P.rng() < 0.5 ? -1 : 1, zc = 4.6 + side * (3.8 + P.rng() * 4.5), xc = 121.8 + P.rng() * 1.2, n = 3 + Math.floor(P.rng() * 4);
      for (let i = 0; i < n && i < P.N; i++) {
        const x = xc + (P.rng() - 0.5) * 0.5, z = zc + (P.rng() - 0.5) * 0.7;
        P.live.push({ i, x, z, y: terrainHeight(x, z) + 0.06, vx: 0.4 + P.rng() * 1.1, vz: side * (0.05 + P.rng() * 0.3), vy: 0, delay: i * (0.08 + P.rng() * 0.25), s: 0.6 + P.rng() * 0.9, rx: 0, rz: 0, spin: 4 + P.rng() * 8 });
      }
    }
    for (let k = P.live.length - 1; k >= 0; k--) {
      const b = P.live[k];
      if (b.delay > 0) { b.delay -= dt; continue; }
      b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      b.rx += b.spin * dt; b.rz += b.spin * 0.6 * dt;
      // the near face is the valley's own ground; past its edge the low country is the distant sheet
      const g = b.x < WAY_END + 11 ? terrainHeight(b.x, b.z) : lowY(b.x, b.z);
      if (b.y < g) {
        // a knock off the face: bounce up and out, losing some each time
        const hit = -b.vy; b.y = g + 0.01;
        const face = b.x < WAY_END + 11;   // off the face they kick outward; on the flat below they skid and stop
        b.vy = hit * (face ? 0.38 : 0.25) + (face ? 0.6 : 0); b.vx = face ? b.vx * 0.75 + 0.9 : b.vx * 0.45; b.vz *= face ? 0.8 : 0.45; b.spin *= 0.85;
        if (sound && sound.step && hit > 2.5 && P.clickT < 0) {
          const d = Math.hypot(b.x - player.x, b.z - player.z);
          if (d < 40) { sound.step(P.v.set(b.x, b.y, b.z), 'stone', 1.2 + Math.min(3, hit * 0.2)); P.clickT = 0.06; }
        }
        // down on the low country and come to rest: gone
        if (!face && hit < 3) { M.setMatrixAt(b.i, P.m.makeScale(0, 0, 0)); P.live.splice(k, 1); continue; }
      }
      if (b.y < -60) { M.setMatrixAt(b.i, P.m.makeScale(0, 0, 0)); P.live.splice(k, 1); continue; }
      P.e.set(b.rx, 0, b.rz); P.q.setFromEuler(P.e); P.sc.setScalar(b.s);
      M.setMatrixAt(b.i, P.m.compose(P.v.set(b.x, b.y, b.z), P.q, P.sc));
    }
    M.instanceMatrix.needsUpdate = true;
  }

  _moths(dt, player, night) {
    const lamp = Math.min(1, Math.max(0, (night - 0.3) / 0.5)), on = player.x > 30 && lamp > 0.02;
    this.mothPts.visible = on;
    if (!on) { if (!this._mMarksIn) { this._mMarksIn = true; for (const m of this.moths) if (m.atMarks) m.land = 1; } const dayOn = player.x > 30 && Math.abs(player.x - (ROW18.x0 + ROW18.x1) / 2) < 45; this.mothWings[0].visible = this.mothWings[1].visible = this.mothBodies.visible = dayOn; if (dayOn) this._mothsDay(dt, player); else this._mDayOk = false; return; }
    this.mothWings[0].visible = this.mothWings[1].visible = this.mothBodies.visible = true; this._mDayOk = false; this._mMarksIn = false;
    const _m = this._mm || (this._mm = new THREE.Matrix4()), _q = this._mq || (this._mq = new THREE.Quaternion()), _e = this._me || (this._me = new THREE.Euler(0, 0, 0, 'YXZ')), _v = this._mv || (this._mv = new THREE.Vector3()), _s = this._ms || (this._ms = new THREE.Vector3(1.5, 1.5, 1.5));
    // the glaze on their wings gives back the light they are at
    this.mothWingMat.emissiveIntensity = 0.25 + 0.6 * lamp;
    const p = this.mothPts.geometry.attributes.position.array, c = this.mothPts.geometry.attributes.color.array;
    // keep still near the glass long enough and one of them comes and settles on him, as they do on anyone
    // keeping still, and stays till he moves
    const mv = Math.hypot(player.x - (this._mpx ?? player.x), player.z - (this._mpz ?? player.z));
    this._mpx = player.x; this._mpz = player.z;
    this._mStill = mv < 0.004 ? (this._mStill || 0) + dt : 0;
    const sitter = this._mStill > 6 ? this._sitter(player) : -1;
    for (let i = 0; i < this.moths.length; i++) {
      const m = this.moths[i];
      // as the light goes they do not all get up off the glass together: one lifts, then another, and at first
      // light they come down onto it again one by one (each lies flat till its own time comes)
      const wake = m.wake ?? (m.wake = 0.03 + Math.random() * 0.2);
      if (m.day && lamp < wake && !m.atMarks) {
        const D = m.day; m.ph += dt; if (D.y === undefined) D.y = terrainHeight(D.x, D.z) + 0.026;
        let flap = 0.08 + 0.4 * Math.max(0, Math.sin(m.ph * 0.9 + i * 1.7)) ** 6;
        if (D.sk > 0) { D.sk = Math.max(0, D.sk - dt * 3.2); flap += 0.85 * Math.sin(D.sk * Math.PI) * D.sk; }
        _v.set(D.x, D.y, D.z);
        for (let side = 0; side < 2; side++) { _e.set(0, D.yaw, (side ? -1 : 1) * flap); _q.setFromEuler(_e); _m.compose(_v, _q, _s); this.mothWings[side].setMatrixAt(i, _m); }
        _e.set(0, D.yaw, 0); _q.setFromEuler(_e); _m.compose(_v, _q, _s); this.mothBodies.setMatrixAt(i, _m);
        p[i * 3] = D.x; p[i * 3 + 1] = D.y; p[i * 3 + 2] = D.z; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = 0;
        m.lx = D.x; m.ly = D.y; m.lz = D.z; m.yaw = D.yaw; m.pitch = 0; m.sit = 0;
        continue;
      }
      // (the ones at Kolu's marks come out of the lintel's joints at dusk, small, and creep back into them at dawn)
      if (m.atMarks && m.land >= 1 && lamp < wake) {
        const z0 = this._mz || (this._mz = new THREE.Matrix4().makeScale(0, 0, 0)); this.mothWings[0].setMatrixAt(i, z0); this.mothWings[1].setMatrixAt(i, z0); this.mothBodies.setMatrixAt(i, z0);
        c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = 0; m.ph += dt; continue;
      }
      m.land = lamp < wake ? Math.min(1, (m.land || 0) + dt * (0.45 + 2 * Math.max(0, (0.06 - lamp) / 0.04))) : Math.max(0, (m.land || 0) - dt * 0.6);
      const wantSit = i === sitter && Math.hypot(player.x - m.hx, player.z - m.hz) < 4;
      m.sit = Math.max(0, Math.min(1, (m.sit || 0) + dt * (wantSit ? 0.5 : -1.5)));
      // the marks only draw them once they hold light; the glass always glows a little after dark
      const pull = Math.min(1, m.atMarks ? this.markGlow * lamp : lamp * 0.8);
      m.ph += dt; m.a += dt * m.fa * (0.8 + 0.4 * Math.sin(m.ph * 1.7));
      // now and then one flies straight in at the light, knocks against it and drops away
      if ((m.cool -= dt) < 0 && m.bump <= 0) { m.bump = 0.5; m.cool = 1.5 + Math.random() * 3; }
      if (m.bump > 0) m.bump -= dt;
      const k = m.bump > 0 ? Math.sin((m.bump / 0.5) * Math.PI) : 0, r = m.r * (1 - 0.8 * k);
      const jit = 0.05 * Math.sin(m.ph * 23 + i) + 0.03 * Math.sin(m.ph * 37 + i * 2);
      // a cinder lying open on a stone or a pipe nearby is a light too: a glass moth goes over and works the air
      // round it till it leaves
      let cx = m.hx, cy = m.hy, cz = m.hz, lure = null;
      // (a cinder settles for seconds at a time: looking a few times a second is plenty)
      if ((m.lookT = (m.lookT ?? i * 0.03) - dt) <= 0) {
        m.lookT = 0.3; m.lureB = null;
        if (!m.atMarks && this.bats) for (const bt of this.bats) if (bt.lit && bt.g.visible && Math.abs(bt.g.position.x - m.hx) < 18 && Math.hypot(bt.g.position.x - m.hx, bt.g.position.z - m.hz) < 18) { m.lureB = bt; break; }
      }
      if (m.lureB && m.lureB.lit && m.lureB.g.visible) lure = m.lureB.g.position;
      m.lure = Math.max(0, Math.min(1, (m.lure || 0) + dt * (lure ? 0.22 : -0.3)));
      if (lure) m.lp = (m.lp || new THREE.Vector3()).copy(lure);
      if (m.lure > 0 && m.lp) { const e = m.lure * m.lure * (3 - 2 * m.lure); cx += (m.lp.x - cx) * e; cy += (m.lp.y + 0.18 - cy) * e; cz += (m.lp.z - cz) * e; if (m.lure > 0.95 && Math.hypot(player.x - cx, player.z - cz) < 6) this._note('moth-cinder', cx, cz, 7); }
      let x = cx + Math.cos(m.a) * r * 0.6 + jit, z = cz + Math.sin(m.a) * r, y = cy + Math.sin(m.a * 1.6 + i) * r * 0.5 + jit;
      if (m.atMarks) x -= (1 - k) * 0.1; // the lintel face is west: they work the air in front of it
      // a drifting fallback when the light is weak: they wander, thinner
      x += (1 - pull) * Math.sin(m.ph * 0.4 + i) * 0.9; y += (1 - pull) * Math.sin(m.ph * 0.3 + i * 2) * 0.5;
      // getting up off the glass as it gets dark: from where it lay by day, not from nowhere
      if (m.day) { m.ox = m.day.x - x; m.oz = m.day.z - z; m.oy = terrainHeight(m.day.x, m.day.z) + 0.026 - y; m.day = null; }
      const mk = m.atMarks && m.land > 0 ? m.land * m.land * (3 - 2 * m.land) : 0;
      if (mk > 0) { x += (m.hx - x) * mk; y += (m.hy - y) * mk; z += (m.hz - z) * mk; }
      if (m.land > 0 && !m.atMarks) {
        const e = m.land * m.land * (3 - 2 * m.land), gy = terrainHeight(m.hx, m.hz) + 0.026;
        x += (m.hx - x) * e; y += (gy - y) * e; z += (m.hz - z) * e;
        if (m.land >= 1) { m.day = { x: m.hx, z: m.hz, y: gy, yaw: m.yaw ?? 0, fl: 0, dur: 1, fx: 0, fz: 0 }; m.land = 0; m.ox = undefined; }
      }
      if (m.ox !== undefined) { const f = Math.exp(-dt * 0.8); m.ox *= f; m.oy *= f; m.oz *= f; x += m.ox; y += m.oy; z += m.oz; if (Math.abs(m.ox) + Math.abs(m.oy) + Math.abs(m.oz) < 0.005) m.ox = undefined; }
      if (m.sit > 0) {
        // on his shoulder, wings opening and closing slowly
        const e = m.sit * m.sit * (3 - 2 * m.sit), sx = player.x + 0.14, sy = player.y + 1.52, sz = player.z - 0.1;
        x += (sx - x) * e; y += (sy - y) * e + Math.sin(e * Math.PI) * 0.25; z += (sz - z) * e;
        if (m.sit >= 1 && !m.noted) { m.noted = true; this._note('moth-sit-east', player.x, player.z, 3); }
      }
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      // the body faces the way it is going, nosing up a little as it climbs; on his shoulder it faces where he faces
      { const dx = x - (m.lx ?? x), dy = y - (m.ly ?? y), dz = z - (m.lz ?? z), h = Math.hypot(dx, dz);
        if (h > 1e-4) { const want = Math.atan2(dx, dz); let d = want - (m.yaw ?? want); d = Math.atan2(Math.sin(d), Math.cos(d)); m.yaw = (m.yaw ?? want) + d * Math.min(1, dt * 12); if (m.yaw > 3.1416 || m.yaw < -3.1416) m.yaw = Math.atan2(Math.sin(m.yaw), Math.cos(m.yaw)); m.pitch = -Math.max(-0.6, Math.min(0.6, dy / h)) * 0.6; }
        if (m.sit >= 1) m.pitch = 0;
        m.lx = x; m.ly = y; m.lz = z;
        const flap = m.sit >= 1 ? 0.25 + 0.55 * Math.max(0, Math.sin(m.ph * 1.6 + i)) ** 3 : 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(m.ph * (26 + i) + i));
        // one rotation for the body; each wing is the body's turned about its own z by the flap (YXZ order:
        // body·z(flap)), so three matrices cost one Euler conversion and two cheap products
        const sc = mk > 0 ? (this._ms2 || (this._ms2 = new THREE.Vector3())).setScalar(1.5 * Math.max(0.001, 1 - mk)) : _s; _v.set(x, y, z); _e.set(m.pitch || 0, m.yaw || 0, 0); _q.setFromEuler(_e); _m.compose(_v, _q, sc); this.mothBodies.setMatrixAt(i, _m);
        const qx = _q.x, qy = _q.y, qz = _q.z, qw = _q.w, hs = Math.sin(flap / 2), hc = Math.cos(flap / 2), _q2 = this._mq2 || (this._mq2 = new THREE.Quaternion());
        for (let side = 0; side < 2; side++) {
          const bz = side ? -hs : hs;
          _q2.set(qx * hc + qy * bz, qy * hc - qx * bz, qz * hc + qw * bz, qw * hc - qz * bz);
          _m.compose(_v, _q2, sc); this.mothWings[side].setMatrixAt(i, _m);
        } }
      // wingbeat as a flicker of pale light (slow, and steadier, once it has settled)
      const beat = m.sit >= 1 ? 0.75 + 0.25 * Math.sin(m.ph * 2.5) : 0.55 + 0.45 * Math.abs(Math.sin(m.ph * 31 + i));
      const b = lamp * (0.25 + 0.75 * Math.max(pull, m.sit)) * beat * (1 - mk);
      c[i * 3] = 0.95 * b; c[i * 3 + 1] = 0.9 * b; c[i * 3 + 2] = 0.78 * b;
    }
    this.mothPts.geometry.attributes.position.needsUpdate = true; this.mothPts.geometry.attributes.color.needsUpdate = true;
    this.mothWings[0].instanceMatrix.needsUpdate = this.mothWings[1].instanceMatrix.needsUpdate = this.mothBodies.instanceMatrix.needsUpdate = true;
  }

  /** By day the moths of the glass lie flat on it with their wings spread, hard to tell from the glaze; walk too
   *  near and one goes up, flutters a little way along the row and settles flat again. */
  _mothsDay(dt, player) {
    const _m = this._mm || (this._mm = new THREE.Matrix4()), _q = this._mq || (this._mq = new THREE.Quaternion()), _e = this._me || (this._me = new THREE.Euler(0, 0, 0, 'YXZ')), _v = this._mv || (this._mv = new THREE.Vector3()), _s = this._ms || (this._ms = new THREE.Vector3(1.5, 1.5, 1.5));
    const zero = this._mz || (this._mz = new THREE.Matrix4().makeScale(0, 0, 0));
    this.mothWingMat.emissiveIntensity = 0.25;
    // a moth lying still is only rewritten when its slow fan of the wings has moved enough to see
    const force = !this._mDayOk; this._mDayOk = true; let dirty = force;
    for (let i = 0; i < this.moths.length; i++) {
      const m = this.moths[i];
      if (m.atMarks) { m.land = 1; if (force) { this.mothWings[0].setMatrixAt(i, zero); this.mothWings[1].setMatrixAt(i, zero); this.mothBodies.setMatrixAt(i, zero); } continue; }
      const D = m.day || (m.day = { x: m.hx, z: m.hz, yaw: m.ph * 2.3, fl: 0, dur: 1, fx: 0, fz: 0 });
      m.ph += dt;
      if (D.y === undefined) D.y = terrainHeight(D.x, D.z) + 0.026;
      let x = D.x, z = D.z, y = D.y, flap, pitch = 0;
      if (D.fl <= 0 && Math.abs(player.x - D.x) < 1.5 && Math.hypot(player.x - D.x, player.z - D.z) < 1.4) {
        D.fx = D.x; D.fz = D.z; D.dur = D.fl = 1.8 + Math.random() * 1.6;
        D.x = Math.max(ROW18.x0 + 0.6, Math.min(ROW18.x1 - 0.6, D.x + (D.x > player.x ? 1 : -1) * (1.5 + Math.random() * 2.5)));
        D.z = ROW18.z + (Math.random() - 0.5) * 1.2; D.y = terrainHeight(D.x, D.z) + 0.026;
        this._note('moth-glass-day', D.fx, D.fz, 4);
      }
      if (D.fl > 0) {
        D.fl -= dt; const u = 1 - Math.max(0, D.fl) / D.dur, e = u * u * (3 - 2 * u);
        x = D.fx + (D.x - D.fx) * e + Math.sin(m.ph * 9 + i) * 0.12 * Math.sin(u * Math.PI);
        z = D.fz + (D.z - D.fz) * e + Math.cos(m.ph * 8 + i) * 0.12 * Math.sin(u * Math.PI);
        y = terrainHeight(x, z) + 0.026 + Math.sin(u * Math.PI) * 0.7 + Math.sin(m.ph * 7 + i) * 0.06 * Math.sin(u * Math.PI);
        const want = Math.atan2(D.x - D.fx, D.z - D.fz) + Math.sin(m.ph * 6) * 0.5; let d = want - D.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); D.yaw += d * Math.min(1, dt * 8);
        flap = u > 0.92 ? 0.15 : 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(m.ph * 28 + i));
      } else {
        // flat out on the glass, now and then a slow fan of the wings (and a quick snap of them, half up and
        // down again, when the glass ticks under it as it cools)
        flap = 0.08 + 0.4 * Math.max(0, Math.sin(m.ph * 0.9 + i * 1.7)) ** 6;
        if (D.sk > 0) { D.sk = Math.max(0, D.sk - dt * 3.2); flap += 0.85 * Math.sin(D.sk * Math.PI) * D.sk; }
        if (!force && D.still && Math.abs(flap - (D.wf ?? -1)) < 0.004) continue;
      }
      D.still = D.fl <= 0; D.wf = flap; dirty = true;
      _v.set(x, y, z);
      for (let side = 0; side < 2; side++) { _e.set(pitch, D.yaw, (side ? -1 : 1) * flap); _q.setFromEuler(_e); _m.compose(_v, _q, _s); this.mothWings[side].setMatrixAt(i, _m); }
      _e.set(pitch, D.yaw, 0); _q.setFromEuler(_e); _m.compose(_v, _q, _s); this.mothBodies.setMatrixAt(i, _m);
    }
    if (dirty) this.mothWings[0].instanceMatrix.needsUpdate = this.mothWings[1].instanceMatrix.needsUpdate = this.mothBodies.instanceMatrix.needsUpdate = true;
  }

  /** Which glass moth (the nearest to him) is the one that comes to sit. */
  _sitter(player) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < this.moths.length; i++) { const m = this.moths[i]; if (m.atMarks) continue; const d = Math.hypot(player.x - m.hx, player.z - m.hz); if (d < bd) { bd = d; best = i; } }
    return best;
  }

  _swifts(dt, player, sound, night) {
    const P = this.swiftParty, C0 = this.swiftC, G = P.G;
    // the screaming party: a low pass east through the gate, one after another
    const fly = this._pipeFly, f = fly * fly * (3 - 2 * fly);
    if (fly === 0) {
      // lying in the bed: still, but a gust rolls one over a little in its place, and he hears the wind across
      // their open ends
      const pmv = Math.hypot(player.x - (this._ppx ?? player.x), player.z - (this._ppz ?? player.z)) > 1e-3;
      this._ppx = player.x; this._ppz = player.z;
      for (const w of this.swifts) {
        w.wasUp = false;
        // walked into, one rolls a hand's width out of his way with a hollow clay knock, and stays where it stops
        // (never far out of its line in the bed)
        if (w.kickCool > 0) w.kickCool -= dt;
        if (!w.nudge && !(w.kickCool > 0) && pmv && Math.abs(player.x - w.rest.x) < 0.5) {
          const ax = Math.sin(w.yaw0 ?? (w.yaw0 = new THREE.Euler().setFromQuaternion(w.restQ, 'YXZ').y)), az = Math.cos(w.yaw0);
          const rx = player.x - w.rest.x, rz = player.z - w.rest.z, along = rx * ax + rz * az, side = rx * az - rz * ax;
          if (Math.abs(along) < 0.18 && Math.abs(side) < 0.28) {
            w.rest0 = w.rest0 || w.rest.clone();
            const sg = side > 0 ? -1 : 1, dist = 0.08 + Math.random() * 0.07;
            let tx = w.rest.x + az * sg * dist, tz = w.rest.z - ax * sg * dist;
            const ox = tx - w.rest0.x, oz = tz - w.rest0.z, od = Math.hypot(ox, oz); if (od > 0.35) { tx = w.rest0.x + ox / od * 0.35; tz = w.rest0.z + oz / od * 0.35; }
            w.nudge = { t: 0, x0: w.rest.x, z0: w.rest.z, x1: tx, z1: tz, r0: w.tube.rotation.z, r1: w.tube.rotation.z + sg * Math.hypot(tx - w.rest.x, tz - w.rest.z) / 0.034 };
            if (sound && sound.pipeKnock) sound.pipeKnock(w.rest);
            this._note('pipe-kick', w.rest.x, w.rest.z, 3);
          }
        }
        if (w.nudge) {
          const N = w.nudge; N.t += dt; const u = Math.min(1, N.t / 0.55), e = 1 - (1 - u) * (1 - u) * (1 - u);
          const x = N.x0 + (N.x1 - N.x0) * e, z = N.z0 + (N.z1 - N.z0) * e;
          w.rest.set(x, terrainHeight(x, z) + 0.03, z); w.tube.rotation.z = N.r0 + (N.r1 - N.r0) * e;
          if (u >= 1) { w.nudge = null; w.kickCool = 0.9; }
        }
        w.g.position.copy(w.rest); w.g.quaternion.copy(w.restQ); w.L.rotation.z = w.R.rotation.z = 0;
        w.tube.rotation.z += dt * this.gust * 0.6 * Math.sign(w.spin);
        if (w.glow > 0) { w.glow = Math.max(0, w.glow - dt * 0.35); w.innerMat.emissiveIntensity = w.glow * w.glow * 0.9 * (0.85 + 0.15 * Math.sin(this.gustT * 5 + w.ph)) * (1 + 0.7 * (this._cfan || 0)); }
        w.last.copy(w.rest);
      }
      P.t = -1;
      // laid end to end the way they were laid to carry the water, their bores make one long flue: the first hard
      // push of a gust down the old bed sounds the whole line, one low soft note, and blows a little sand out of
      // the last one's open end. Kick one out of line and the line has no note (the sand still runs).
      { const hard = this.gust > 0.68, was = this._bedHard || false; this._bedHard = was ? this.gust > 0.5 : hard;
        const S = this.swifts, a = S[0].rest, b = S[S.length - 1].rest, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, d2 = (player.x - mx) ** 2 + (player.z - mz) ** 2;
        if (hard && !was && d2 < 30 * 30) {
          let true_ = true; for (const w of S) if (w.rest0 && (w.rest.x - w.rest0.x) ** 2 + (w.rest.z - w.rest0.z) ** 2 > 0.006) { true_ = false; break; }
          this._bedBlow = 1.4 + Math.random() * 0.8; this.bedSounded = (this.bedSounded || 0) + (true_ ? 1 : 0);
          if (true_ && sound && sound.pipeLine) sound.pipeLine(this._plP = (this._plP || new THREE.Vector3()).set(mx, a.y + 0.05, mz), Math.min(1, 0.65 + (this.gust - 0.5) * 2));
          if (true_ && d2 < 12 * 12) this._note('pipe-voice', mx, mz, 12);
        }
        if (this._bedBlow > 0 && d2 < 40 * 40) {
          this._bedBlow -= dt; this._bedAcc = (this._bedAcc || 0) + dt * 5;
          const e = b.x > a.x ? b : a, sg = b.x > a.x ? 1 : -1;
          while (this._bedAcc >= 1) { this._bedAcc -= 1; this._puff(e.x + sg * 0.14, e.y, e.z + (Math.random() - 0.5) * 0.04, -sg, 0, 0.4); }
        } }
      const r0 = this.swifts[3].rest;
      if (Math.abs(player.x - r0.x) < 3 && Math.hypot(player.x - r0.x, player.z - r0.z) < 3) this._note('pipe-rest', r0.x, r0.z, 4);
      return;
    }
    if (P.t < 0) {
      P.cool -= dt;
      if (P.cool < 0 && fly > 0.98 && Math.abs(player.x - G.x) < 40) {
        P.t = 0; P.cool = 22 + Math.random() * 25;
        if (sound && sound.pipeRush) { sound.pipeRush(this.gate); }
        this._note(this.lives_pipe ? 'pipe-bed' : 'pipe-first', G.x, G.z, 40); this.lives_pipe = true;
      }
    } else if ((P.t += dt) > 9.4) P.t = -1;
    // a gust carries their loop off east a way and back, and the first hard push of one sounds across the
    // open bore of the nearest, a long low hoot
    const pg = Math.max(0, (this.gust - 0.45) / 0.55);
    this._pgx = (this._pgx || 0) + (pg * pg * 4 - (this._pgx || 0)) * Math.min(1, dt * 0.6);
    { const hard = this.gust > 0.7, was = this._pHard || false; this._pHard = was ? this.gust > 0.5 : hard;
      if (hard && !was && f > 0.9 && sound && sound.pipeHoot) {
        let best = null, bd = 30;
        for (const w of this.swifts) { const d = Math.hypot(w.g.position.x - player.x, w.g.position.y - player.y, w.g.position.z - player.z); if (d < bd) { bd = d; best = w; } }
        if (best) { sound.pipeHoot(best.g.position, 0.7 + 0.3 * pg); best.hoot = 1; if (bd < 20) this._note('pipe-hoot', best.g.position.x, best.g.position.z, 20); }
      } }
    for (let i = 0; i < this.swifts.length; i++) {
      const w = this.swifts[i];
      // they do not all get up out of the bed together: one, then another, the last a good while after the first
      // (and at dawn they come down the same way, one by one)
      const f0 = Math.max(0, Math.min(1, (fly - [0.2, 0.05, 0.35, 0, 0.28, 0.12, 0.4][i % 7]) / 0.6)), fp = f0 * f0 * (3 - 2 * f0);
      w.ph += dt; w.a += dt * w.fa * (1 + 0.25 * Math.sin(w.ph * 0.7 + i));
      let x = C0.x + Math.cos(w.a) * w.r + this._pgx * (0.7 + 0.3 * Math.sin(i * 1.7)), z = C0.z + Math.sin(w.a) * w.r * w.ry, y = C0.y + w.hy + Math.sin(w.a * 2 + i) * 1.5;
      if (P.t >= 0) {
        // each joins the line a beat after the one before; it is a smooth swing down and back up
        // a long swoop down out of the loop, onto the line well before the gate, and back up after it
        const u = (P.t - i * 0.18) / 8, k0 = u > 0 && u < 1 ? Math.min(1, u / 0.4, (1 - u) / 0.4) : 0, k = k0 * k0 * (3 - 2 * k0);
        // the wind of each one going under the lintel sets the hanging tubes swinging, clay against clay
        const gu = 20 / 42, pu = (P.t - dt - i * 0.18) / 8;
        if (pu < gu && u >= gu) { for (const c of this.chimes) c.v += (0.35 + Math.random() * 0.5) * (Math.random() < 0.5 ? -1 : 1); if (i === 3) this._note('pipe-chime', G.x, G.z, 25); }
        if (k > 0) {
          const lx = G.x - 20 + 42 * u, lz = G.z + Math.sin(u * 5 + i) * 1.2 * (1 - k * 0.6), ly = P.gy + 3.2 + (1 - k) * 6;
          // over the cut first, then down into it (and on the way out, up out of it first): never through its walls
          const kh = Math.min(1, k * 2), kv = Math.max(0, k * 2 - 1);
          x += (lx - x) * kh; z += (lz - z) * kh; y += (ly - y) * kv;
        }
      }
      // and never through the rock: where a loop swings out over the cut's rim it rides up over it
      if (y < P.gy + 29) { const tg = terrainHeight(x, z) + 2.2; if (y < tg) y = tg; }   // the cut's rims are under 28 m: above that, no need to look
      if (fp < 1) {
        // getting up out of the bed, or coming back down to it: a slow rise first, then into the loop
        // straight up out of the bed first, then across to the loop (and back over the bed before coming down
        // into it), so the way up never goes through the cut's walls
        const lift = Math.sin(fp * Math.PI) * 1.2, fv0 = Math.min(1, fp * 2), fh0 = Math.max(0, fp * 2 - 1);
        const fv = fv0 * fv0 * (3 - 2 * fv0), fh = fh0 * fh0 * (3 - 2 * fh0);
        x = w.rest.x + (x - w.rest.x) * fh; y = w.rest.y + (y - w.rest.y) * fv + lift * (1 - fp); z = w.rest.z + (z - w.rest.z) * fh;
      }
      // one he kicked out of line lies crooked all day; once it is up in the loop its place is its old one again,
      // so in the morning it comes down true, end to end with the rest
      if (fp >= 1 && w.rest0) { w.rest.copy(w.rest0); w.rest0 = null; w.trued = true; }
      w.g.position.set(x, y, z);
      if (w.trued && fp < 0.03 && w.wasUp) { w.trued = false; if (Math.abs(player.x - w.rest.x) < 20 && Math.hypot(player.x - w.rest.x, player.z - w.rest.z) < 20) this._note('pipe-line', w.rest.x, w.rest.z, 20); }
      // lifting off the bed at dusk, and coming down into it at dawn, it puffs up a little of the bed's dust
      { const on = fp > 0.03; if (w.wasUp !== undefined && on !== w.wasUp && Math.abs(player.x - w.rest.x) < 25 && Math.hypot(player.x - w.rest.x, player.z - w.rest.z) < 25) this._puff(w.rest.x, w.rest.y - 0.03, w.rest.z, 0, 0, on ? 0.9 : 0.6); w.wasUp = on; }
      const dx = x - w.last.x, dz = z - w.last.z;
      if (dx * dx + dz * dz > 1e-6) {
        const yaw = Math.atan2(dx, dz); let dy = yaw - w.lastYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        // bank into the turn
        w.g.rotation.set(-Math.max(-0.5, Math.min(0.5, (y - w.last.y) / Math.max(1e-3, Math.hypot(dx, dz)))), yaw, Math.max(-0.9, Math.min(0.9, -dy / Math.max(1e-3, dt) * 0.25)), 'YXZ');
        w.lastYaw = yaw;
      }
      w.last.set(x, y, z);
      // the fins hold steady; the tube spins on its length, faster down the line through the gate
      w.tube.rotation.z += dt * w.spin * (P.t >= 0 ? 2.2 : 1) * (1 + pg * 1.5) * fp;
      // the fins work harder to hold it in a gust, and the one that hooted shudders along its length a moment
      w.hoot = Math.max(0, (w.hoot || 0) - dt * 0.8);
      const trim = (0.1 + 0.18 * pg) * Math.sin(w.ph * (2.3 + 3 * pg) + i) * fp + w.hoot * w.hoot * Math.sin(w.ph * 31) * 0.08;
      w.L.rotation.z = -trim; w.R.rotation.z = trim;
      // settle level and in line with the bed over the last of the way down
      if (fp < 0.35) w.g.quaternion.slerp(w.restQ, 1 - fp / 0.35);
    }
  }

  _sparks(dt, on) {
    const S = this.sparks; if (!S) return;
    S.pts.visible = on; if (!on) return;
    const P = S.pts.geometry.attributes.position, C = S.pts.geometry.attributes.color;
    for (let i = 0; i < S.N; i++) {
      const a = (S.age[i] += dt), k = a < 0.9 ? 1 - a / 0.9 : 0;
      S.vy[i] -= dt * 0.6; S.y[i] += S.vy[i] * dt; S.x[i] += Math.sin(a * 9 + i) * dt * 0.05 + this.gust * this.gust * dt * 1.4;
      P.setXYZ(i, S.x[i], k > 0 ? S.y[i] : -999, S.z[i]);
      C.setXYZ(i, k * 1.0, k * k * 0.5, k * k * k * 0.12);
    }
    P.needsUpdate = true; C.needsUpdate = true;
  }

  /** Shared instanced meshes for a kind of small life drawn all together: one per part, n instances each. */
  _instSet(name, n, parts) {
    const ims = parts.map(([geo, mat]) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.name = name; this.group.add(im); return im; });
    return { ims, m: new THREE.Matrix4(), zero: new THREE.Matrix4().makeScale(0, 0, 0), use: new Uint8Array(parts.length) };
  }

  /** Copy each one's parts into the shared meshes: item.ip[j] is the chain of empty parts from its group down
   *  to part j (or null where it has none); hidden ones are scaled to nothing, and a mesh nobody needs is not drawn. */
  _instSync(S, items) {
    const { ims, m, zero, use } = S;
    let any = false; for (const it of items) if (it.g.visible) { any = true; break; }
    if (!any && !S.on) return;
    S.on = any; use.fill(0);
    items.forEach((it, k) => {
      const vis = it.g.visible;
      if (vis) { it.g.updateMatrix(); for (const c of it.g.children) c.updateMatrix(); }
      for (let j = 0; j < ims.length; j++) {
        const path = it.ip[j];
        if (!vis || !path || !path[path.length - 1].visible) { ims[j].setMatrixAt(k, zero); continue; }
        use[j] = 1; m.copy(path[0].matrix);
        for (let q = 1; q < path.length; q++) { if (q > 1) path[q].updateMatrix(); m.multiply(path[q].matrix); }
        ims[j].setMatrixAt(k, m);
      }
    });
    for (let j = 0; j < ims.length; j++) { ims[j].visible = !!use[j]; if (use[j]) ims[j].instanceMatrix.needsUpdate = true; }
  }

  /** Copy each shim's place and the set of its head, edge and body into the shared meshes they are drawn with. */
  _shimDraw() {
    const P = this._shimIM; if (!P) return;
    let any = false; for (const L of this.lizards) if (L.g.visible) { any = true; break; }
    if (any !== P.on) { P.on = any; P.body.visible = P.head.visible = P.tool.visible = P.tail.visible = P.pins.visible = any; }
    if (!any) return;
    const m = P.m, m2 = P.m2;
    this.lizards.forEach((L, k) => {
      if (!L.g.visible) { for (const im of [P.body, P.head, P.tool, P.tail, P.pins]) im.setMatrixAt(k, P.zero); return; }
      L.g.updateMatrix(); L.body.updateMatrix(); L.head.updateMatrix(); L.tool.updateMatrix(); L.tail.updateMatrix(); L.pins.updateMatrix();
      m.multiplyMatrices(L.g.matrix, L.body.matrix); P.body.setMatrixAt(k, m);
      m.multiplyMatrices(L.g.matrix, L.head.matrix); P.head.setMatrixAt(k, m);
      m2.multiplyMatrices(m, L.tool.matrix); P.tool.setMatrixAt(k, m2);
      m.multiplyMatrices(L.g.matrix, L.tail.matrix); P.tail.setMatrixAt(k, m);
      m.multiplyMatrices(L.g.matrix, L.pins.matrix); P.pins.setMatrixAt(k, m);
    });
    for (const im of [P.body, P.head, P.tool, P.tail, P.pins]) im.instanceMatrix.needsUpdate = true;
  }

  /** Copy each pipe's place, its fins' trim and its bore's glow into the shared meshes they are drawn with. */
  _pipeDraw(on) {
    const P = this._pipeIM; if (!P) return;
    if (on !== P.on) { P.on = on; P.shell.visible = P.bore.visible = P.finL.visible = P.finR.visible = on; }
    if (!on) return;
    const m = P.m;
    this.swifts.forEach((w, k) => {
      w.g.updateMatrix(); w.tube.updateMatrix(); w.L.updateMatrix(); w.R.updateMatrix();
      m.multiplyMatrices(w.g.matrix, w.tube.matrix); P.shell.setMatrixAt(k, m); P.bore.setMatrixAt(k, m);
      m.multiplyMatrices(w.g.matrix, w.L.matrix); P.finL.setMatrixAt(k, m);
      m.multiplyMatrices(w.g.matrix, w.R.matrix); P.finR.setMatrixAt(k, m);
      P.glow.array[k] = w.innerMat.emissiveIntensity;
    });
    P.shell.instanceMatrix.needsUpdate = P.bore.instanceMatrix.needsUpdate = P.finL.instanceMatrix.needsUpdate = P.finR.instanceMatrix.needsUpdate = true;
    P.glow.needsUpdate = true;
  }

  _bats(dt, player, sound) {
    for (const b of this.bats) b.lit = false;
    this._laF = ((this._laF || 0) + 1) % 3;
    // the heat in their edges breathes, brighter when they tumble
    // and a gust fans it: in the strong part of one they all glow up at once, the way coals do in a draught
    const fan = Math.max(0, (this.gust - 0.45) / 0.55), fan2 = fan * fan;
    this._cfan = (this._cfan ?? fan2) + (fan2 - (this._cfan ?? fan2)) * Math.min(1, dt * 2);
    if (this.cinderMat) this.cinderMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(this.bats[0].ph * 1.3) + 0.5 * this._cfan;
    // keep still out here long enough after dark and the nearest comes over and tumbles slowly round him,
    // a stride off, its warm round on the ground beside him; it drifts back the moment he moves
    const cmv = Math.hypot(player.x - (this._cpx ?? player.x), player.z - (this._cpz ?? player.z)); this._cpx = player.x; this._cpz = player.z;
    this._cStill = cmv < 0.004 ? (this._cStill || 0) + dt : 0;
    if (this._cStill > 25 && (this._cinderOn ?? 1) >= 1 && !this._cNear) {
      let best = null, bd = 16; for (const b of this.bats) { if (b.visit) continue; const dd = Math.hypot(b.hx - player.x, b.hz - player.z); if (dd < bd) { bd = dd; best = b; } }
      this._cNear = best; if (best) best.anc = { x: player.x, y: player.y, z: player.z };
    }
    if (this._cStill === 0) this._cNear = null;
    for (const b of this.bats) {
      b.cw = Math.max(0, Math.min(1, (b.cw || 0) + dt * (this._cNear === b ? 0.12 : -0.35)));
      // ash drifts: a slow loop, a couple of strides a second, quicker only in a dart
      b.ph += dt; b.a += dt * b.fa * 0.32; b.b += dt * b.fb * 0.5;
      // a jinking figure of eight about its home, with a dart now and then
      if ((b.dart -= dt) < -2 - (b.ph % 3)) b.dart = 0.35;
      const k = b.dart > 0 ? 2.2 : 1;
      b.a += dt * b.fa * 0.32 * (k - 1) * 0.9;
      // round where he stood still, not wherever he is now: when he walks off it stays and drifts home
      const A = b.anc, cw = A ? b.cw * b.cw * (3 - 2 * b.cw) : 0, cxh = A ? b.hx + (A.x - b.hx) * cw : b.hx, czh = A ? b.hz + (A.z - b.hz) * cw : b.hz, rr = b.r * (1 - 0.75 * cw);
      const x0 = cxh + Math.sin(b.a) * rr, z0 = czh + Math.sin(b.a * 2 + 0.7) * rr * 0.55;
      if (b.cw > 0.95 && Math.hypot(x0 - player.x, z0 - player.z) < 3) this._note('cinder-still', player.x, player.z, 4);
      if (b.cw <= 0) b.anc = null;
      // where its loop runs over rising ground it lifts with the ground, still bobbing
      const base = b.hy + (A ? A.y + 1.3 - b.hy : 0) * cw + Math.sin(b.b) * 0.6 * (1 - 0.6 * cw), want = Math.max(0, this._gNear(b.wg || (b.wg = { x: 1e9, z: 0, y: 0 }), x0, z0, 0.2, terrainHeight) + 1.3 + Math.sin(b.b) * 0.4 - base);
      b.lift = (b.lift ?? want) + Math.max(-dt * 2.5, Math.min(dt * 3, want - (b.lift ?? want)));
      // a flake of ash has no weight to hold its place: a gust carries the whole loop off down-wind a little,
      // and it works its way back in the lull
      b.gx = (b.gx || 0) + ((this._cfan || 0) * 1.8 - (b.gx || 0)) * Math.min(1, dt * (this._cfan > (b.gx || 0) / 1.8 ? 0.9 : 0.35));
      let x = x0 + b.gx * (1 - (b.vw || 0)), z = z0, y = base + b.lift + Math.sin(b.ph * 7.3) * 0.12 + b.gx * 0.12;
      // heat goes to heat: now and then one leaves its circling for a sung stone that still holds a little of
      // the song's warmth, lies open on its top a while, breathing, and goes back
      // the old pipes lying in the bed after dark do as well: one comes down across a pipe's open mouth, and
      // the bore glows dull red a moment, the way a flue does
      if (!b.visit && b.cw <= 0 && (this._cinderOn ?? 1) >= 1 && Math.random() < dt / 28) {
        let best = null, bd = 22, pipe = null;
        for (const st of this.stones) if (this.found.has(st.id)) { const dd = Math.hypot(st.x - b.hx, st.z - b.hz); if (dd < bd) { bd = dd; best = { x: st.x, y: st.top, z: st.z }; } }
        if (this._pipeFly === 0 && (!best || Math.random() < 0.5)) for (const w of this.swifts) {
          const dd = Math.hypot(w.rest.x - b.hx, w.rest.z - b.hz);
          if (dd < 22 && (!pipe || Math.random() < 0.3)) { const e = new THREE.Vector3(0, 0, 0.13).applyQuaternion(w.restQ); pipe = { x: w.rest.x + e.x, y: w.rest.y + 0.035, z: w.rest.z + e.z, w }; bd = dd; }
        }
        if (pipe) best = pipe;
        // (the way there counts the drop too: a stone well below its circle is a long slow sink, not a dive)
        if (best) { const dy = Math.abs(b.g.position.y - best.y), tr = Math.max(2.2, Math.hypot(bd, dy) / 2.4); b.visit = { s: best, t: 0, tr, dur: tr + 4 + Math.random() * 5 }; }
      }
      if (b.visit) {
        const V = b.visit; V.t += dt;
        if ((this._cinderOn ?? 1) < 0.999 && V.t < V.dur) V.t = V.dur;   // first light: off the stone and away
        const w0 = V.t < V.dur ? Math.min(1, V.t / V.tr) : Math.max(0, 1 - (V.t - V.dur) / V.tr);
        const w = w0 * w0 * (3 - 2 * w0);
        x += (V.s.x - x) * w; z += (V.s.z - z) * w; y += (V.s.y + Math.sin(Math.min(1, V.t / V.tr) * Math.PI) * 0.5 * (1 - w) - y) * w;
        b.vw = w;
        if (w > 0.97) {
          b.g.position.set(x, y, z); b.last.set(x, y, z); b.lit = true; b.fl = y; b.px = x; b.pz = z;
          b.g.rotation.set(0, b.g.rotation.y + dt * 0.08, 0);
          const br = 0.18 + 0.08 * Math.sin(b.ph * 1.7); b.L.rotation.z = -br; b.R.rotation.z = br;
          const S = this.sparks;
          if (S && Math.random() < dt * (1.2 + 5 * (this._cfan || 0))) { const i = S.next; S.next = (S.next + 1) % S.N; S.x[i] = x + (Math.random() - 0.5) * 0.06; S.y[i] = y + 0.02; S.z[i] = z + (Math.random() - 0.5) * 0.06; S.vy[i] = 0.35 + Math.random() * 0.2; S.age[i] = 0; }
          // lying open in a gust, it brightens and streams sparks away down-wind; it holds on to the stone
          if ((this._cfan || 0) > 0.5 && player && Math.hypot(x - player.x, z - player.z) < 6) this._note('cinder-wind', x, z, 7);
          const pd = player ? Math.hypot(x - player.x, z - player.z) : 99;
          if (pd < 7) this._note(V.s.w ? 'cinder-pipe' : 'cinder-stone', x, z, 8);
          // come right up to one lying there and it will not stay: it curls, crackles, sheds a few sparks and
          // lifts off the stone early, back to its circling
          if (pd < 1.3 && V.t < V.dur) {
            V.t = V.dur; b.dart = Math.max(b.dart || 0, 0.5);
            if (sound && sound.cinderCrackle) sound.cinderCrackle(b.g.position);
            if (S) for (let k = 0; k < 6; k++) { const i = S.next; S.next = (S.next + 1) % S.N; S.x[i] = x + (Math.random() - 0.5) * 0.08; S.y[i] = y + 0.02; S.z[i] = z + (Math.random() - 0.5) * 0.08; S.vy[i] = 0.2 + Math.random() * 0.4; S.age[i] = 0; }
            this._note('cinder-shy', x, z, 3);
          }
          if (V.s.w) V.s.w.glow = 1;
          continue;
        }
        if (V.t > V.dur && w <= 0) { b.visit = null; b.vw = 0; }
      }
      // never through the rock: over the slopes and the escarpment's face it rides up and keeps a little air
      // under it (less as it settles onto a stone or a pipe mouth)
      // and where the ground falls away under it, off the escarpment's lip, it glides down after it rather than
      // dropping down the face like a stone; and coming to a rise it looks a little way ahead and starts up early,
      // so the face is climbed, not jumped
      { const air = 0.8 * (1 - (b.visit ? b.vw : 0)), g0 = this._gAt(b.gq || (b.gq = {}), x, z, 0.015), gt = g0 + air; b.g0 = g0;
        const mx = x - (b.px ?? x), mz = z - (b.pz ?? z), m = Math.hypot(mx, mz), reach = b.visit ? Math.min(2.5, Math.hypot(b.visit.s.x - x, b.visit.s.z - z)) : 2.5, ahead = m > 1e-4 ? Math.min(reach, m / Math.max(dt, 1e-3) * 1.2) / m : 0;
        // (it climbs only as fast as it must to clear what is ahead by the time it gets there)
        const f = b.fl ?? gt, sp = m / Math.max(dt, 1e-3); let rise = 0, top = f;
        // (the ground ahead is looked at afresh one frame in three, each cinder on its own frame; in between the
        // last look stands, a few centimetres stale)
        if (ahead) { const LA = b.la || (b.la = new Float32Array(3)), fresh = ((this._laF || 0) + (b.laPh ?? (b.laPh = Math.floor(Math.random() * 3)))) % 3 === 0 || !b.laOk; b.laOk = true;
          for (let qi = 0; qi < 3; qi++) { const q = (qi + 1) * 0.35 - (qi === 2 ? 0.05 : 0), dq = m * ahead * q;
            if (fresh) LA[qi] = terrainHeight(x + mx * ahead * q, z + mz * ahead * q);
            const h = LA[qi] + air; if (h > f) { top = Math.max(top, h); rise = Math.max(rise, (h - f) * sp / dq); } } }
        else b.laOk = false;
        b.fl = Math.max(gt, rise > 0 ? Math.min(top, f + dt * Math.min(14, Math.max(1.5, rise))) : f - dt * 3); b.px = x; b.pz = z;
        // (settling onto its stone it lets go of the held height bit by bit, so it never drops the last of it at once)
        const vk = b.visit ? Math.max(0, Math.min(1, (b.vw - 0.6) / 0.37)) : 0, fl = b.fl + (gt - b.fl) * vk * vk * (3 - 2 * vk);
        if (y < fl) y = fl; }
      b.g.position.set(x, y, z);
      // a flake does not fly so much as flutter and tumble: it rolls over and over as it goes
      const dx = x - b.last.x, dz = z - b.last.z; if (dx * dx + dz * dz > 1e-6) b.g.rotation.set(Math.sin(b.ph * 2.1) * 0.6, Math.atan2(dx, dz), b.ph * (b.dart > 0 ? 9 : 3.5) * (b.ph % 2 > 1 ? 1 : -1) * 0.3 + Math.sin(b.a * 2) * 0.5, 'YXZ');
      b.last.set(x, y, z);
      if (player && Math.abs(x - player.x) < 9 && Math.abs(z - player.z) < 9) this._note('cinder-first', x, z, 10);
      // close by, now and then, the faint crackle of it
      if (sound && sound.cinderCrackle && player && Math.random() < dt * 0.35) { const dd = Math.hypot(x - player.x, y - player.y - 1.2, z - player.z); if (dd < 4) sound.cinderCrackle(b.g.position); }
      // a dart shakes sparks off it
      const S = this.sparks;
      if (S && !b.under && Math.random() < dt * (b.dart > 0 ? 14 : 0.8)) {
        const i = S.next; S.next = (S.next + 1) % S.N;
        S.x[i] = x + (Math.random() - 0.5) * 0.12; S.y[i] = y; S.z[i] = z + (Math.random() - 0.5) * 0.12; S.vy[i] = -0.15 - Math.random() * 0.3; S.age[i] = 0;
      }
      const curl = 0.35 + Math.sin(b.ph * 15) * 0.45; b.L.rotation.z = -curl; b.R.rotation.z = curl;
      // coming up out of the cracks as the dark comes, small at first, and back into them at first light; not all
      // at once but one and then another, the crack glowing under each a while before it breaks out of it in a
      // little burst of sparks and a crackle (and at first light they go back down the same way, one by one)
      const con = Math.max(0, Math.min(1, ((this._cinderOn ?? 1) - b.up) / 0.55)), rising = con > b.con; b.con = con;
      const q = b.g.position, gq = b.g0 ?? terrainHeight(q.x, q.z);
      // (it sinks a stride below the ground whatever height it was flying at, so none is left hanging in the air)
      if (con < 1) { const e = con * con * (3 - 2 * con); q.y -= (1 - e) * (Math.max(0, q.y - gq) + 1); b.g.scale.setScalar(0.4 * (0.25 + 0.75 * e)); }
      else if (b.g.scale.x !== 0.4) b.g.scale.setScalar(0.4);
      const under = q.y < gq - 0.02;
      // (once out, it is out: bobbing back across the lip as it climbs does not set it off again)
      if (con <= 0) b.out = false; else if (con >= 1) b.out = true;
      if (under !== b.under && con > 0 && con < 1 && (under ? b.out && !rising : !b.out && rising)) {
        b.out = !under;
        if (S) for (let k = 0, n = under ? 4 : 10; k < n; k++) { const i = S.next; S.next = (S.next + 1) % S.N; S.x[i] = q.x + (Math.random() - 0.5) * 0.2; S.y[i] = terrainHeight(q.x, q.z) + 0.03; S.z[i] = q.z + (Math.random() - 0.5) * 0.2; S.vy[i] = under ? -0.1 : 0.4 + Math.random() * 0.6; S.age[i] = 0; }
        const pd = player ? Math.hypot(q.x - player.x, q.z - player.z) : 99;
        if (pd < 22 && sound && sound.cinderCrackle) sound.cinderCrackle(q);
        if (!under && rising && pd < 12) this._note('cinder-rise', q.x, q.z, 13);
      }
      b.under = under;
    }
    this._pools();
  }

  // a cinder low over the ground lights a faint warm round on it that swells and dims as it rises and falls,
  // and breathes with its heat; one lying on a sung stone warms the stone's top the same way
  _pools() {
    const M = this.pools, m = this._pm || (this._pm = new THREE.Matrix4()), c = this._pc || (this._pc = new THREE.Color()), con = this._cinderOn ?? 1;
    this.bats.forEach((b, i) => {
      const p = b.g.position, V = b.visit, onPipe = V && V.s.w && b.vw > 0.3;
      const gy = V && !V.s.w && b.vw > 0.5 ? V.s.y : this._gNear(b.pg || (b.pg = { x: 1e9, z: 0, y: 0 }), p.x, p.z, 0.15, this._top), h = Math.max(0, p.y - gy);
      // fanned by a gust, the round on the ground under it brightens with it
      let a = onPipe ? 0 : Math.max(0, 1 - h / 3.5); a = a * a * Math.min(con, b.con ?? 1) * (0.8 + 0.2 * Math.sin(b.ph * 1.7 + i)) * (1 + 0.6 * (this._cfan || 0));
      const r = 0.5 + h * 0.35;
      b.poolA = b.g.visible ? a : 0; b.poolR = r;   // (a spall lying in it feels it: see the spalls)
      m.makeScale(r, 1, r).setPosition(p.x, gy + 0.03, p.z); M.setMatrixAt(i, m);
      M.setColorAt(i, c.setRGB(0.42 * a, 0.16 * a, 0.05 * a));
    });
    M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true;
  }

  _glassTicks(dt, player, sound, night, gd) {
    const M = this.lowMist, fall = M ? M.fall : 0;
    // evening: cooling from the last of the light well into the dark; morning: only while it warms
    const cool = fall < -0.2 ? Math.max(0, Math.min(1, (night - 0.08) / 0.2, (0.97 - night) / 0.25)) : 0;
    const warm = fall > 0.2 ? Math.max(0, Math.min(1, (0.75 - night) / 0.2, (night - 0.05) / 0.1)) * 0.35 : 0;
    const k = Math.max(cool, warm);
    if (k <= 0 || gd > 18) { this.tickT = Math.min(this.tickT ?? 2, 2); return; }
    if ((this.tickT = (this.tickT ?? 1) - dt * k) > 0) return;
    this.tickT = 0.5 + Math.random() * 2.2;
    let x, y, z;
    if (Math.random() < 0.4 && this.shards) {
      // one of the loose flakes, near him if any are
      const S = this.shards, s = S[Math.floor(Math.random() * S.length)];
      x = s.x; y = s.y; z = s.z; s.tk = 1; s.ph += (Math.random() - 0.5) * 0.6;   // it settles a little differently
    } else { x = ROW18.x0 + Math.random() * (ROW18.x1 - ROW18.x0); z = ROW18.z + (Math.random() - 0.5) * 1.6; y = terrainHeight(x, z) + 0.05; }
    // a moth lying on the glass right by it snaps its wings half up and lets them down again
    if (this.moths) for (const m of this.moths) { const D = m.day; if (D && !m.atMarks && !(D.fl > 0) && (D.x - x) ** 2 + (D.z - z) ** 2 < 0.5) { D.sk = 1; this.mothStartled = (this.mothStartled || 0) + 1; } }
    if (sound && sound.glassTick && (x - player.x) ** 2 + (z - player.z) ** 2 < 260) sound.glassTick(this._gtP = (this._gtP || new THREE.Vector3()).set(x, y, z), Math.random() < 0.2);
    this.glassTicked = (this.glassTicked || 0) + 1;
  }

  _shards(player, dt = 0) {
    // a glint is the sun's angle between shard and eye: it moves as he moves, so walking past sets them off
    const M = this.shardMesh, c = this._c;
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i], g = Math.pow(Math.max(0, Math.sin(s.ph + (player.x - s.x) * s.f * 1.3 + (player.z - s.z) * 0.7)), 24);
      if (s.tk > 0) s.tk = Math.max(0, s.tk - dt * 5);
      c.setScalar(1 + Math.max(g * 6, s.tk * s.tk * 4)); M.setColorAt(i, c);
    }
    M.instanceColor.needsUpdate = true;
  }

  _spill(dt, player, sound) {
    const S = this.spill; if (!S) return;
    const near = Math.abs(player.x - S.x0) < 22 && Math.hypot(player.x - S.x0, player.z - S.wz) < 22;
    const g = Math.max(0, (this.gust - 0.5) / 0.5);
    if (!near && !S.live) { S.pts.visible = false; return; }
    // a pour starts off one tread's nose and runs a second or two, then another somewhere else
    S.acc += dt * (near ? g * g * 90 : 0);
    while (S.acc >= 1) {
      S.acc -= 1; if (!S.run0 || (S.run0.t -= 1 / 90) <= 0) {
        S.run0 = { i: 1 + Math.floor(Math.random() * 7), z: S.wz + (Math.random() * 2 - 1) * 1.45, t: 0.8 + Math.random() * 1.4 };
        // close by, you hear it run: a thin dry hiss off the nose of the tread
        const R0 = S.run0, nx = S.x0 + (R0.i + 1) * S.run, ny = S.top - (R0.i + 1) * S.rise;
        if (sound && sound.sandPour && (nx - player.x) ** 2 + (R0.z - player.z) ** 2 < 196) sound.sandPour(this._spp = (this._spp || new THREE.Vector3()).set(nx, ny, R0.z), R0.t);
      }
      const R = S.run0, k = S.next; S.next = (S.next + 1) % S.N;
      S.x[k] = S.x0 + (R.i + 1) * S.run - 0.03; S.y[k] = S.top - (R.i + 0.6) * S.rise + 0.005 + 0.015 * Math.random(); S.z[k] = R.z + (Math.random() - 0.5) * 0.12;
      S.vx[k] = 0.15 + 0.35 * this.gust + Math.random() * 0.1; S.vy[k] = -0.05 * Math.random(); S.floor[k] = S.top - (R.i + 1.6) * S.rise + 0.004; S.age[k] = 0;
    }
    const p = S.pts.geometry.attributes.position.array, c = S.pts.geometry.attributes.color.array; let live = false;
    for (let i = 0; i < S.N; i++) {
      if (S.age[i] >= 1.6) { c[i * 4 + 3] = 0; continue; }
      live = true; S.age[i] += dt;
      S.vy[i] -= 9.8 * dt * 0.8; S.vx[i] *= 1 - dt * 0.6;
      S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt;
      // it lands on the tread below and lies there a moment before it is part of the drift again
      if (S.y[i] < S.floor[i]) { S.y[i] = S.floor[i]; S.vy[i] = 0; S.vx[i] = 0; if (S.age[i] < 1.2) S.age[i] = 1.2; }
      p[i * 3] = S.x[i]; p[i * 3 + 1] = S.y[i]; p[i * 3 + 2] = S.z[i];
      c[i * 4 + 3] = 0.8 * Math.min(1, S.age[i] * 10) * Math.min(1, (1.6 - S.age[i]) * 2.5);
    }
    S.live = live; S.pts.visible = live;
    if (live) { S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.color.needsUpdate = true; }
  }

  _devilTrack(dt, D, grow) {
    const T = this.devilTrack; if (!T) return;
    if (D && D.life > 0 && grow > 0.35 && (T.t -= dt) <= 0) {
      T.t = 0.3 + Math.random() * 0.15; const i = T.next; T.next = (T.next + 1) % T.N;
      T.x[i] = D.x + (Math.random() - 0.5) * 0.3; T.z[i] = D.z + (Math.random() - 0.5) * 0.3; T.y[i] = terrainHeight(T.x[i], T.z[i]) + 0.012;
      T.r[i] = 0.7 + 0.6 * grow + Math.random() * 0.3; T.rot[i] = Math.random() * 6.283; T.age[i] = 0;
      // and any footprint of his it walks over is scoured off with the rest (it shrinks out in a moment)
      const P = this.prints; if (P) for (let k = 0; k < P.N; k++) if (P.age[k] < 40 && Math.abs(P.x[k] - T.x[i]) < T.r[i] && Math.hypot(P.x[k] - T.x[i], P.z[k] - T.z[i]) < T.r[i]) P.age[k] = 40 + Math.random() * 1.5;
    }
    let live = false; const m = this._dtm || (this._dtm = new THREE.Matrix4()), q = this._dtq || (this._dtq = new THREE.Quaternion()), v = this._dtv || (this._dtv = new THREE.Vector3()), sc = this._dts || (this._dts = new THREE.Vector3()), up = this._dtu || (this._dtu = new THREE.Vector3(0, 1, 0)), c = this._pc || (this._pc = new THREE.Color());
    const lit = 1 - 0.85 * Math.min(1, Math.max(0, ((this._night ?? 0) - 0.4) / 0.3));
    const fr = (this._dtf = ((this._dtf || 0) + 1) % 6); let mDirty = false, cDirty = false;
    for (let i = 0; i < T.N; i++) {
      const a0 = T.age[i]; if (a0 > 60) continue;
      const a = (T.age[i] += dt); live = true;
      // it spins as it is scoured (after that the round lies where it is: only its fading is rewritten, and that
      // slowly, a sixth of them a frame)
      if (a0 < 1.3) {
        q.setFromAxisAngle(up, T.rot[i] + Math.min(a, 1.2) * 2.5); sc.setScalar(T.r[i]); v.set(T.x[i], T.y[i], T.z[i]);
        m.compose(v, q, sc); T.mesh.setMatrixAt(i, m); mDirty = true;
      } else if ((i % 6) !== fr && a < 59.5) continue;
      const f = Math.min(1, a / 0.6) * Math.max(0, 1 - a / 60) ** 2;
      T.mesh.setColorAt(i, c.setRGB(0.075 * f * lit, 0.062 * f * lit, 0.045 * f * lit)); cDirty = true;
    }
    T.mesh.visible = live;
    if (mDirty) T.mesh.instanceMatrix.needsUpdate = true; if (cDirty) T.mesh.instanceColor.needsUpdate = true;
  }

  _devil(dt, player, east) {
    const D = this.devil, P = this.devilPts;
    if (D.life <= 0) {
      this._devilTrack(dt, null, 0);
      P.visible = false;
      D.cool -= dt;
      // only in a real gust, and only somewhere ahead of him on the Way that he can see
      if (!east || D.cool > 0 || this.gust < 0.62) return;
      const o = {}; wayDist(player.x, player.z, o);
      D.s = Math.min(0.92, Math.max(0.12, o.s + 0.06 + Math.random() * 0.12));
      D.off = (Math.random() * 2 - 1) * 0.5; D.life = DEVIL.life; D.cool = 24 + Math.random() * 30;
    }
    D.life -= dt;
    // it drifts east, down the shelves, with the wind
    D.s = Math.min(0.99, D.s + dt * (0.004 + this.gust * 0.006));
    const sp = spineAt(D.s, D.sp, true);
    D.x = sp.x + sp.sx * D.off * sp.hw * 0.8; D.z = sp.z + sp.sz * D.off * sp.hw * 0.8; D.y = terrainHeight(D.x, D.z);
    const age = DEVIL.life - D.life, grow = Math.min(1, age / 2.5) * Math.min(1, D.life / 3);
    const p = P.geometry.attributes.position.array, c = P.geometry.attributes.color.array, H = DEVIL.height * (0.55 + 0.45 * grow);
    for (let i = 0; i < DEVIL.n; i++) {
      D.hgt[i] += dt * 0.09 * D.spd[i]; if (D.hgt[i] > 1) D.hgt[i] -= 1;
      const h = D.hgt[i], r = 0.25 + h * h * 2.6 + 0.15 * Math.sin(age * 3 + i);
      D.ang[i] += dt * (5.5 - h * 3) * D.spd[i];
      const lean = h * h * 1.6;   // the top trails behind, down-wind
      p[i * 3] = D.x + Math.cos(D.ang[i]) * r + lean; p[i * 3 + 1] = D.y + h * H + 0.05; p[i * 3 + 2] = D.z + Math.sin(D.ang[i]) * r;
      c[i * 4] = 0.84; c[i * 4 + 1] = 0.74; c[i * 4 + 2] = 0.6; c[i * 4 + 3] = grow * (1 - h) * (0.25 + 0.5 * (1 - h)) * Math.min(1, h * 10);
    }
    P.geometry.attributes.position.needsUpdate = true; P.geometry.attributes.color.needsUpdate = true;
    P.visible = true;
    this._devilTrack(dt, D, grow);
  }

  _chimes(dt, player, sound) {
    // each tube a pendulum pushed by the gust; neighbours knock when they swing into each other
    const g = this.gust, near = Math.hypot(player.x - this.chimes[1].at.x, player.z - this.chimes[1].at.z) < 40;
    for (const c of this.chimes) {
      c.ph += dt;
      const push = g * 0.9 * (Math.sin(c.ph * 1.3) * 0.6 + Math.sin(c.ph * 3.1 + c.note) * 0.4);
      c.v += (push - c.a * 9 - c.v * 0.9) * dt; c.a += c.v * dt;
      c.pivot.rotation.x = c.a; c.pivot.rotation.z = c.a * 0.3;
      // and each turns slowly on its cord: the wind winds it a little way round, the cord winds back, and it
      // swings slowly through and back the other way, the sign cut in it coming round and going again
      c.tv += ((g * 0.45 + 0.05) * Math.sin(c.ph * 0.37 + c.note * 1.7) - c.tw * 0.35 - c.tv * 0.25) * dt;
      c.tw += c.tv * dt; c.pivot.rotation.y = c.tw;
    }
    // after dark a cinder tumbling in under the lintel brushes a tube now and then: it swings, a small note,
    // and a few sparks come off the cinder
    if (this._cinderOn > 0.5 && near) {
      const v = this._chv || (this._chv = new THREE.Vector3()), S = this.sparks;
      for (const c of this.chimes) {
        if ((c.cinT = (c.cinT || 0) - dt) > 0) continue;
        c.pivot.children[1].getWorldPosition(v);
        for (const b of this.bats) {
          if (!b.g.visible || b.lit) continue; const q = b.g.position;
          if (Math.abs(q.x - v.x) < 0.3 && q.distanceTo(v) < 0.3) {
            c.cinT = 3; c.v += (q.z < v.z ? 1 : -1) * 0.4;
            if (sound && sound.windChime) sound.windChime(v, c.note, 0.45);
            if (S) for (let k = 0; k < 5; k++) { const i = S.next; S.next = (S.next + 1) % S.N; S.x[i] = q.x + (Math.random() - 0.5) * 0.08; S.y[i] = q.y; S.z[i] = q.z + (Math.random() - 0.5) * 0.08; S.vy[i] = -0.1 - Math.random() * 0.3; S.age[i] = 0; }
            if (Math.hypot(player.x - v.x, player.z - v.z) < 12) this._note('cinder-chime', v.x, v.z, 12);
            break;
          }
        }
      }
    }
    this._chq = this._chq || []; if (this.kChT > 0) this.kChT -= dt;
    for (let i = this._chq.length - 1; i >= 0; i--) { const q = this._chq[i]; if ((q.t -= dt) <= 0) { if (sound) sound.windChime(q.at, q.i); this._chq.splice(i, 1); } }
    for (let k = 0; k < 2; k++) {
      const A = this.chimes[k], B = this.chimes[k + 1], rel = A.v - B.v;
      if (A.a - B.a > 0.12 && rel > 0.25 && !A.hit) {
        A.hit = true;
        if (near && sound) {
          // once Kolu's three stones have been sung, the tubes now and then fall into his note, out and back
          const kolu = this.found.size >= this.stones.length && (this.kChT = this.kChT ?? 0) <= 0 && Math.random() < 0.3;
          if (kolu) { this.kChT = 25 + Math.random() * 20; sound.windChime(A.at, 3); this._chq.push({ t: 0.55, at: B.at, i: 1 }); }
          else { sound.windChime(A.at, A.note); sound.windChime(B.at, B.note); }
        }
      }
      if (A.a - B.a < 0.06) A.hit = false;
    }
  }

  _birds(dt, player, sound) {
    // now and then the wind sounds the hole in one of them, if he is near enough the drop to hear it
    if ((this.cryT -= dt) <= 0) {
      this.cryT = 9 + Math.random() * 14;
      const b = this.birds[Math.floor(Math.random() * this.birds.length)];
      if (sound && sound.kiteCall && player.x > 96) {
        sound.kiteCall(b.g.position); this._note('kite-call', player.x, player.z, 99);
        // and often another answers it from further round the drop, a beat later and a little lower
        if (Math.random() < 0.55) { const o2 = this.birds[(this.birds.indexOf(b) + 1 + Math.floor(Math.random() * 2)) % this.birds.length]; (this._kq = this._kq || []).push({ t: 1 + Math.random() * 0.8, b: o2 }); }
      }
    }
    // now and then one folds shut on its mend and drops down the face past the stair like a dropped tile, opens
    // at the bottom and rows itself back up to its circle
    if ((this.stoopT = (this.stoopT ?? 14) - dt) <= 0 && player.x > 100) {
      this.stoopT = 22 + Math.random() * 25;
      const b = this.birds[Math.floor(Math.random() * this.birds.length)];
      if (!b.stoop && !b.perch) { b.stoop = { t: 0 }; if (player.x > 112) this._note('kite-drop', player.x, player.z, 99); }
    }
    // one of them likes the taller post at the stair head: while he is well away it comes down and sits there
    // folded shut, edge up, turning now and then on the post, and it goes up again when he walks close
    const W0 = this.world.site.waydown, perchAt = this._perchAt || (this._perchAt = new THREE.Vector3(W0.x + 0.9, this.stairTopY + 3.1 + 0.03, W0.z + 2.85));
    const pb = this.birds[0], pd = Math.hypot(player.x - perchAt.x, player.z - perchAt.z);
    // but sit out on the landing a long while without moving, and it comes down onto the post anyway, a few
    // strides from him, and stays as long as he keeps still
    const kmv = Math.hypot(player.x - (this._kpx ?? player.x), player.z - (this._kpz ?? player.z)); this._kpx = player.x; this._kpz = player.z;
    this._kStill = kmv < 0.004 ? (this._kStill || 0) + dt : 0;
    const trust = pd < 11 && this._kStill > 25 && player.x > WAY_END - 4;
    if (!pb.perch && !pb.stoop && (pd > 26 || trust) && (this.perchT = (this.perchT ?? 20) - (trust ? dt * 4 : dt)) < 0) { pb.perch = { phase: 'in', t: 0, sit: 40 + Math.random() * 50, look: 0, yaw: Math.PI / 2, near: trust }; }
    if (pb.perch && pb.perch.near && pb.perch.phase === 'sit') { pb.perch.sit = Math.max(pb.perch.sit, 5); if (pd < 6) this._note('kite-near', perchAt.x, perchAt.z, 7); }
    if (pb.perch && pb.perch.phase === 'sit' && ((pd < 11 && !(pb.perch.near && this._kStill > 0)) || (pb.perch.sit -= dt) < 0)) {
      pb.perch.phase = 'out'; pb.perch.t = 0; this.perchT = 30 + Math.random() * 40;
      if (sound && sound.kiteCall && player.x > 96) sound.kiteCall(perchAt);
    }
    if (player.x > 108) this._note('kite-first', player.x, player.z, 99);
    if (pb.perch && pb.perch.phase === 'sit' && pd < 32) this._note('kite-post', perchAt.x, perchAt.z, 34);
    if (this._kq) for (let i = this._kq.length - 1; i >= 0; i--) {
      const q = this._kq[i]; if ((q.t -= dt) > 0) continue;
      this._kq.splice(i, 1);
      if (sound && sound.kiteCall && player.x > 96) { sound.kiteCall(q.b.g.position, q.song ? 1.12 : 0.9); this._note(q.song ? 'kite-song' : 'kite-answer', player.x, player.z, 99); }
    }
    // in the warmest part of the day the air coming up the face is stronger and they ride it higher, and come
    // down again toward evening
    { const sy = this.world.sun ? this.world.sun.dir.y : 0.5, want = Math.max(0, Math.min(1, (sy - 0.3) / 0.5)) * 7;
      this._klift = (this._klift ?? want) + (want - (this._klift ?? want)) * Math.min(1, dt * 0.05); }
    // the glaze flashes when a kite's top tips into the line between the sun and his eye
    const sun = this.world.sun ? this.world.sun.dir : null, up = this._kup || (this._kup = new THREE.Vector3()), hv = this._khv || (this._khv = new THREE.Vector3());
    // the first hard push of a gust goes through the pierced hole of the nearest one flying: its call, pulled
    // a little flat by the wind
    { const hard = this.gust > 0.72, was = this._kHard || false; this._kHard = was ? this.gust > 0.5 : hard;
      this._kHardCool = (this._kHardCool || 0) - dt;
      if (hard && !was && this._kHardCool <= 0 && (this._kiteOn ?? 1) > 0.9 && sound && sound.kiteCall && player.x > 90) {
        this._kHardCool = 40 + Math.random() * 30;
        let best = null, bd = 45;
        for (const b of this.birds) { if (b.perch || b.stoop) continue; const d = Math.hypot(b.g.position.x - player.x, b.g.position.y - player.y, b.g.position.z - player.z); if (d < bd) { bd = d; best = b; } }
        if (best) sound.kiteCall(best.g.position, 0.88);
      } }
    // a dust devil walking near the lip is warm air going up, and the nearest kite leaves its circle for it
    { const D = this.devil; this._kDevCool = (this._kDevCool || 0) - dt;
      if (this._kDev && !this._kDev.dv) this._kDev = null;
      if (!this._kDev && this._kDevCool <= 0 && D.life > 5 && D.x > WAY_END - 18 && DEVIL.life - D.life > 1.5 && (this._kiteOn ?? 1) >= 1) {
        let best = null, bd = 32;
        // (only one with open air between it and the column comes: none flies in through the high walls beside the lip)
        const clear = (q) => { for (let k = 1; k < 12; k++) { const u = k / 12; if (terrainHeight(q.x + (D.x - q.x) * u, q.z + (D.z - q.z) * u) + 6 > q.y + (D.y + 7 - q.y) * u) return false; } return true; };
        for (const b of this.birds) { if (b.perch || b.stoop) continue; const d = Math.hypot(b.g.position.x - D.x, b.g.position.z - D.z); if (d < bd && clear(b.g.position)) { bd = d; best = b; } }
        if (best && Math.random() < 0.6) { best.dv = { w: 0, a: Math.atan2(best.g.position.z - D.z, best.g.position.x - D.x), climb: 0, x: D.x, y: D.y, z: D.z, called: false }; this._kDev = best; this._kDevCool = 25; } else this._kDevCool = 15;
      } }
    for (const b of this.birds) {
      if (sun) {
        up.set(0, 1, 0).applyQuaternion(b.g.quaternion);
        hv.set(player.x - b.g.position.x, player.y + 1.6 - b.g.position.y, player.z - b.g.position.z).normalize().add(sun).normalize();
        const c = Math.max(0, up.dot(hv)), gl = c > 0.78 ? ((c - 0.78) / 0.22) ** 2 : 0;
        b.glaze.emissiveIntensity += (gl * 1.4 - b.glaze.emissiveIntensity) * Math.min(1, dt * 12);
      }
      // (while it rides a devil its place on its circle waits for it, so it goes back out the way it came in)
      b.a += dt * b.w * (b.stoop ? 0.5 : 1) * (b.dv ? 1 - Math.min(1, b.dv.w * 3) : 1); b.ph += dt;
      // now and then a few slow rowing folds on the mend, then a long glide held open, the halves lifted a
      // little and rocking as the air under them changes
      b.flapT -= dt; if (b.flapT <= 0) { b.flap = 1.6 + Math.random() * 1.2; b.flapT = 5 + Math.random() * 7; }
      b.flap = Math.max(0, b.flap - dt);
      const rock = Math.sin(b.ph * 0.9) * 0.06, beat = b.flap > 0 ? 0.15 + Math.sin(b.ph * 4.4) * 0.45 : 0.14 + Math.sin(b.ph * 0.7) * 0.04;
      b.L.rotation.z = -beat - rock; b.R.rotation.z = beat - rock;
      // a gust shoves the whole circle off down-wind a few strides and rocks the halves; it works back up into
      // the wind in the lull with a few beats
      const kg = Math.max(0, (this.gust - 0.4) / 0.6);
      b.gx = (b.gx || 0) + (kg * kg * 3.2 - (b.gx || 0)) * Math.min(1, dt * (kg * kg * 3.2 > (b.gx || 0) ? 0.8 : 0.25));
      if (b.gx > 0.6 && kg < 0.2 && !b.perch && b.flap <= 0) { b.flap = 1.2; b.flapT = 5 + Math.random() * 4; }
      if (kg > 0.3) { const sh = Math.sin(b.ph * 13 + b.cx) * 0.12 * kg; b.L.rotation.z -= sh; b.R.rotation.z -= sh; }
      let x = b.cx + Math.cos(b.a) * b.r + b.gx, z = b.cz + Math.sin(b.a) * b.r * 0.8;
      let y = b.h + (this._klift || 0) + Math.sin(b.a * 0.5 + b.ph * 0.2) * 2.2, pitch = 0;
      if (b.stoop) {
        // 2 s down (wings tucked), then 7 s climbing back with hard beats
        const S = b.stoop; S.t += dt;
        const down = Math.min(1, S.t / 2), up = Math.max(0, Math.min(1, (S.t - 2.4) / 7));
        y -= 22 * (down * down) * (1 - up * up * (3 - 2 * up));
        if (S.t < 2) { b.L.rotation.z = -1.42; b.R.rotation.z = 1.42; pitch = 0.9 * Math.min(1, S.t * 2); }
        else if (S.t < 9.4) { const beat = (S.t < 2.25 ? -0.25 : 0.2) + Math.sin(b.ph * 5) * 0.55; b.L.rotation.z = -beat; b.R.rotation.z = beat; pitch = -0.35 * (1 - up); }
        else b.stoop = null;
        // heard from the stair head: the air tearing past it as it falls, and the clay clap of its halves thrown
        // open at the bottom
        if (b.stoop && sound && player.x > 100) {
          const near = Math.hypot(b.g.position.x - player.x, b.g.position.y - player.y, b.g.position.z - player.z) < 34;
          if (!S.wh && S.t > 1.2) { S.wh = true; if (near && sound.whoosh) sound.whoosh(b.g.position, 0.7, false); }
          if (!S.cl && S.t > 2.25) { S.cl = true; if (near && sound.clack) sound.clack(b.g.position, 1.6); }
        }
        // never through the stair's causeway
        const W = this.world.site.waydown;
        // (eased in over the zone's edge, so a kite falling across it is pushed up smoothly, not snapped)
        const ez = Math.max(0, Math.min(1, (7 - Math.abs(z - W.z)) / 2)), ex = Math.max(0, Math.min(1, (x - WAY_END + 2) / 2)), ew = ez * ez * (3 - 2 * ez) * ex * ex * (3 - 2 * ex);
        if (ew > 0) { const fl = this.stairTopY - Math.max(0, (x - WAY_END) / 0.78) * 0.5 + 3; if (y < fl) y += (fl - y) * ew; }
      }
      // facing along the circle, banked into the turn
      let dx = -Math.sin(b.a) * b.r * Math.sign(b.w), dz = Math.cos(b.a) * b.r * 0.8 * Math.sign(b.w), dvw = 0;
      if (b.dv) {
        // it swings in over the column and turns tight round it on held-open halves, not a beat, climbing with
        // the grit, to stand a while over the top of it; when the devil falls apart it glides back out
        const V = b.dv, D = this.devil, on = D.life > 1.5 && !b.stoop && !b.perch && (this._kiteOn ?? 1) >= 1;
        V.w = Math.max(0, Math.min(1, V.w + dt * (on ? 0.2 : -0.15)));
        if (!on && V.w <= 0) b.dv = null;
        else {
          if (on) { V.x = D.x; V.y = D.y; V.z = D.z; V.climb = Math.min(8, V.climb + dt * 1.2 * V.w); }
          const sg = Math.sign(b.w) || 1; V.a += dt * 0.95 * sg;
          const rr = 4.5 - 1.2 * V.climb / 8, cx = V.x + 1.3, tx = cx + Math.cos(V.a) * rr, tz = V.z + Math.sin(V.a) * rr;
          // (the walls stand high beside the Way at the lip: the turns round the column keep above whatever ground
          // is under them, looked at twice a second, and the height eases to it)
          if ((V.fT = (V.fT || 0) - dt) <= 0) { V.fT = 0.5; let f = -1e9; for (let k = 0; k < 8; k++) f = Math.max(f, terrainHeight(cx + Math.cos(k * 0.785) * rr, V.z + Math.sin(k * 0.785) * rr)); V.f = f; }
          V.fy = V.fy ?? V.f; V.fy += (V.f - V.fy) * Math.min(1, dt * 1.5);
          const ty = Math.max(V.y + 7, V.fy + 3.5) + V.climb;
          dvw = V.w * V.w * (3 - 2 * V.w);
                    x += (tx - x) * dvw; z += (tz - z) * dvw; y += (ty - y) * dvw;
          // (looking half a second along its way, it lifts early over any rise it is coming to, as at the stoop)
          const ax = x + (x - (V.px ?? x)) * 30, az = z + (z - (V.pz ?? z)) * 30; V.px = x; V.pz = z;
          const need = Math.max(0, Math.max(terrainHeight(ax, az), terrainHeight(x, z)) + 3.5 - y);
          V.lift = (V.lift || 0) + (need - (V.lift || 0)) * Math.min(1, dt * (need > (V.lift || 0) ? 4 : 1)); y += V.lift;
          const gr = terrainHeight(x, z) + 2.5; if (y < gr) y = gr;
          const tdx = -Math.sin(V.a) * sg, tdz = Math.cos(V.a) * sg, l0 = Math.hypot(dx, dz) || 1;
          dx = dx / l0 * (1 - dvw) + tdx * dvw; dz = dz / l0 * (1 - dvw) + tdz * dvw;
          if (dvw > 0.3) { b.flap = 0; b.flapT = Math.max(b.flapT, 3); const hold = -0.1 - Math.sin(b.ph * 1.1) * 0.05; b.L.rotation.z += (hold - b.L.rotation.z) * dvw; b.R.rotation.z += (-hold - b.R.rotation.z) * dvw; }
          const pd = Math.hypot(x - player.x, z - player.z);
          if (dvw > 0.85 && pd < 45) this._note('kite-devil', player.x, player.z, 99);
          // at the top of its climb the grit going up through the hole sounds it, once, higher than its call
          if (!V.called && V.climb > 5 && sound && sound.kiteCall && pd < 50) { V.called = true; sound.kiteCall(b.g.position, 1.18); }
        }
      }
      if (b.perch) {
        const Pc = b.perch, P = perchAt; Pc.t += dt;
        let k, px = P.x, py = P.y, pz = P.z;
        if (Pc.phase === 'in') {
          // a long glide down to it, then a flare with the wings thrown forward
          const u = Math.min(1, Pc.t / 4.5); k = u * u * (3 - 2 * u);
          if (u > 0.85) { const f = (u - 0.85) / 0.15; b.L.rotation.z = -0.15 - 1.27 * f; b.R.rotation.z = 0.15 + 1.27 * f; } else { b.L.rotation.z = -0.15; b.R.rotation.z = 0.15; }
          if (u >= 1) { Pc.phase = 'sit'; Pc.t = 0; Pc.land = 1; }
        } else if (Pc.phase === 'sit') {
          k = 1;
          // a little rock on the post as it comes down on its keel and finds its balance
          Pc.land = Math.max(0, (Pc.land || 0) - dt * 0.9);
          // folded, still, the head and body turning now and then to look along the face
          if ((Pc.look -= dt) < 0) { Pc.look = 2 + Math.random() * 4; Pc.yaw = Math.PI / 2 + (Math.random() - 0.5) * 1.6; }
        } else {
          // hard beats away off the post and back up into its circle
          const u = Math.min(1, Pc.t / 3.5); k = 1 - u * u * (3 - 2 * u);
          const beat = 0.2 + Math.sin(b.ph * 5) * 0.6; b.L.rotation.z = -beat; b.R.rotation.z = beat;
          if (u >= 1) { b.perch = null; k = 0; }
        }
        const fold = b.perch && b.perch.phase === 'sit' ? 1 : 0;
        if (fold) {
          // folded shut, but in a gust the halves crack open a little and shiver, trimming to it, and the wind
          // through the pierced hole sounds low, once, as long as the gust holds
          const g = Math.max(0, this.gust - 0.35) / 0.65, op = 0.22 * g + Math.sin(b.ph * 23) * 0.05 * g;
          b.L.rotation.z = -1.42 + op; b.R.rotation.z = 1.42 - op;
          if (g > 0.4 && !Pc.hummed) { Pc.hummed = true; if (sound && sound.kiteCall && pd < 22) sound.kiteCall(P, 0.62); }
          if (g < 0.1) Pc.hummed = false;
        }
        x += (px - x) * k; z += (pz - z) * k; y += (py - y) * k + Math.sin(k * Math.PI) * (b.perch && b.perch.phase === 'out' ? 0.8 : 1.5) * (1 - k);
        b.g.position.set(x, y, z);
        const yaw = fold ? (b.g.rotation.y + (Pc.yaw - b.g.rotation.y) * Math.min(1, dt * 3)) : Math.atan2(dx, dz) * (1 - k) + (Math.PI / 2) * k;
        const wob = fold ? (Pc.land || 0) ** 2 * Math.sin(Pc.t * 11) * 0.22 : 0;
        b.g.rotation.set(fold ? 0.15 + wob * 0.4 : pitch * (1 - k), yaw, fold ? wob : -Math.sign(b.w) * 0.35 * (1 - k), 'YXZ');
        continue;
      }
      b.g.position.set(x, y, z);
      // (it turns to its new line at a kite's pace, going in to the column and coming away from it)
      let yaw = Math.atan2(dx, dz);
      if (b.dv || b.yS != null) {
        if (b.yS == null) b.yS = yaw;
        const dy = Math.atan2(Math.sin(yaw - b.yS), Math.cos(yaw - b.yS)), mx = 1.6 * dt;
        b.yS += Math.max(-mx, Math.min(mx, dy)); yaw = b.yS;
        if (!b.dv && Math.abs(dy) < 0.01) b.yS = null;
      }
      b.g.rotation.set(pitch, yaw, -Math.sign(b.w) * (0.35 + 0.3 * dvw) * (b.stoop ? 0.3 : 1) + Math.sin(b.ph * 2.3 + b.cz) * 0.18 * kg, 'YXZ');
    }
    // at dusk they fold and drop away down the face to wherever they keep the night, and come up again at dawn;
    // one at a time, not all together, and each calls once, low, as it goes, and the others answer
    const kon = this._kiteOn ?? 1;
    if (kon < 1) {
      if (pb.perch && pb.perch.phase !== 'out') { pb.perch.phase = 'out'; pb.perch.t = 0; }
      this.birds.forEach((b, k) => {
        const kb = Math.max(0, Math.min(1, (kon - [0, 0.18, 0.32][k % 3]) / 0.68)), e = kb * kb * (3 - 2 * kb);
        if (kb < 0.97 && (b.kon ?? 1) >= 0.97 && b.g.position.y - player.y < 60 && Math.hypot(b.g.position.x - player.x, b.g.position.z - player.z) < 70) {
          if (sound && sound.kiteCall) sound.kiteCall(b.g.position, 0.78);
          if (k > 0 || this.birds.length < 2) this._note('kite-dusk', player.x, player.z, 99);
        }
        // and coming up in the morning, each calls once as it clears the lip, a little higher than at dusk
        if (kb < (b.kon ?? 1)) b.dawnCall = false;
        else if (kb > 0.55 && kb > (b.kon ?? 0) && !b.dawnCall) {
          b.dawnCall = true;
          if (sound && sound.kiteCall && Math.hypot(b.g.position.x - player.x, b.g.position.z - player.z) < 70) sound.kiteCall(b.g.position, 1.06);
        }
        b.kon = kb;
        if (kb >= 1) return;
        b.g.position.y -= (1 - e) * 30; b.stoop = null;
        const f = Math.min(1, (1 - e) * 3); b.L.rotation.z += (-1.42 - b.L.rotation.z) * f; b.R.rotation.z += (1.42 - b.R.rotation.z) * f;
      });
    } else for (const b of this.birds) b.kon = 1;
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ found: [...this.found] })); } catch (e) { /* */ } }
  reset() { this.found.clear(); this.save(); }
  dispose() { this.scene.remove(this.group); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose && m.dispose()); }); }
}
