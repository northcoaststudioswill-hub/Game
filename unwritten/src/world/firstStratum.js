// The First Stratum — assembly of the vertical-slice area.
// Geometry is generated once, merged into a handful of batches per material,
// and paired with simple collision shapes that are independent of the meshes.

import { Lamp } from '../render/lamps.js';
import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, noise2, fbm2 } from '../core/math.js';
import { Strata, ROW, stratify, gridSurface, mergeSed } from './strata.js';
import { createSedimentShared, sedimentMaterial } from './sedimentMaterial.js';
import { butte, sweep, superSection, prism, rect, circle, wallStrip, line, arc, revolve, disc, denseLoop } from './sedgen.js';
import { buildTerrainGeometry, terrainGrid } from './terrain.js';
import { pieces } from './lod.js';
import { valleyGround, groundedValley } from './underfoot.js';
import { CollisionWorld } from '../physics/colliders.js';
import { SITE, WATER_Y, WAY, WAY_END, terrainHeight, pathMask, pathDist, streamDist, wayDist, stairY, clampToBounds } from './layout.js';
import { buildFlora } from './flora.js';
import { buildFauna } from './fauna.js';
import { buildWater } from './water.js';
import { buildSky } from './sky.js';
import { buildDistance } from './distant.js';
import { STAIR } from '../descent/plan.js';
import { MID } from '../descent/level/ground.js';

export function buildFirstStratum(opts = {}) {
  const detail = opts.detail ?? 1;               // 1 = desktop, lower = fewer rows / segments
  const q = (v) => v / detail;
  const strata = new Strata({ seed: opts.seed ?? 7, density: opts.layerDensity ?? 1, thickness: opts.layerThickness ?? 1, palette: opts.palette ?? 'First Stratum' });
  const shared = createSedimentShared(strata);
  const erosionK = opts.erosion ?? 1;
  const group = new THREE.Group(); group.name = 'FirstStratum';
  const collision = new CollisionWorld();
  collision.setTerrain(terrainHeight);
  collision.bounds = clampToBounds;
  collision.slopeLimit = 1.25;
  const rng = makeRng(101);
  const T = terrainHeight;

  const mats = {
    terrain: sedimentMaterial(shared, { row: ROW.STONE, dust: 0.16, mask: 0.6, lam: 40, wobble: 5.0, ripple: 1, varnish: 0.9 }),
    ground: valleyGround(sedimentMaterial(shared, { row: ROW.STONE, dust: 0.16, mask: 0.6, lam: 40, wobble: 5.0, ripple: 1, varnish: 0.9 })),   // the same, under his feet: the near detail
    stone: sedimentMaterial(shared, { row: ROW.STONE, dust: 0.42, lam: 46, varnish: 0.7 }),
    far: sedimentMaterial(shared, { row: ROW.STONE, dust: 0.42, lam: 46, varnish: 0.7, cloud: true }),   // the far country: cloud shadows
    arch: sedimentMaterial(shared, { row: ROW.ARCH, dust: 0.16, glow: 0.32, lam: 90, wobble: 0.22, grain: 0.7 }),
    floor: sedimentMaterial(shared, { row: ROW.FLOOR, dust: 0.0, glow: 0.28, lam: 60, wobble: 0.3, grain: 0.7 }),
    wood: sedimentMaterial(shared, { row: ROW.WOOD, dust: 0.06, lam: 70, wobble: 0.5 }),
    leaf: sedimentMaterial(shared, { row: ROW.LEAF, dust: 0.0, lam: 80, wobble: 0.4, side: THREE.DoubleSide }),
  };
  const bins = { stone: [], cliffs: [], arch: [], floor: [], wood: [], leaf: [] };
  const binsEast = {};
  const E = (v) => v * erosionK;

  // ------------------------------------------------------------------ terrain
  const n = Math.round(300 * Math.sqrt(detail));
  const grid = { x0: -80, x1: 84, z0: -86, z1: 78, nx: n, nz: n, cx: 2, cz: -4, focus: 0.6 };
  const _sw = {}, wet = (x, z) => streamDist(x, z, _sw) - _sw.w;
  const lived = (x, z) => Math.max(smoothstep(8.5, 6, Math.hypot(x + 12.7, z - 9.3)), smoothstep(8.5, 6, Math.hypot(x - 13, z - 30)));
  const terrainGeo = groundedValley(buildTerrainGeometry(strata, T, pathMask, grid), pathDist, wet, lived);
  const terrain = new THREE.Mesh(terrainGeo, mats.ground);
  terrain.receiveShadow = true; terrain.castShadow = false; terrain.name = 'terrain';
  group.add(...pieces(terrain, { size: 48 }));
  // the land east of the valley, down Kolu's Way to the lip: a second patch that shares the first one's eastern
  // edge sample for sample, so the two meet without a seam
  {
    const { zs } = terrainGrid(grid), z = Array.from(zs).filter((v) => v > -46 && v < 46);
    const nE = Math.round(84 * Math.sqrt(detail)), x = []; for (let i = 0; i <= nE; i++) x.push(lerp(84, WAY_END + 11, i / nE));
    const east = new THREE.Mesh(groundedValley(buildTerrainGeometry(strata, T, pathMask, { xs: x, zs: z }), pathDist, wet, lived), mats.ground);
    east.receiveShadow = true; east.castShadow = false; east.name = 'terrain-east';
    group.add(east);
  }

  // ------------------------------------------------------------------ awakening chamber
  const C = SITE.chamber, F = C.floor, doorA = Math.PI, gapA = Math.asin(1.25 / 6.05);
  const drumTop = F + 3.7;
  {
    bins.arch.push(wallStrip(strata, {
      path: arc(C.x, C.z, 6.05, doorA + gapA, doorA + TAU - gapA, q(0.3)), thickness: 1.7, y0: F - 0.5, top: () => drumTop,
      rowH: q(0.1), amp: 0.045, erosion: E(0.02), seed: 3,
    }));
    // lintel over the door, with a soffit
    bins.arch.push(slab(arc(C.x, C.z, 6.05, doorA - gapA - 0.02, doorA + gapA + 0.02, 0.2), 1.7, F + 3.08, drumTop));
    // two portal arches (outer and inner face of the door tunnel): layers on edge
    for (const dz of [-6.75, -5.35]) {
      bins.arch.push(sweep(strata, {
        row: ROW.ARCH, nu: 14, nv: 46, ref: new THREE.Vector3(0, 0, 1), amp: 0.014, erosion: E(0.003), axisFree: true,
        path: (t, o) => {
          const hgt = 2.15, r = 1.27, len = 2 * hgt + Math.PI * r, s = t * len;
          if (s < hgt) o.set(-r, F - 0.1 + s * (hgt + 0.1) / hgt, C.z + dz);
          else if (s > len - hgt) o.set(r, F - 0.1 + (len - s) * (hgt + 0.1) / hgt, C.z + dz);
          else { const a = (s - hgt) / r; o.set(-Math.cos(a) * r, F + hgt + Math.sin(a) * r, C.z + dz); }
        },
        radius: (t, th) => 0.27 * superSection(th, 6),
        coord: (p, i) => Math.floor(i / 14) * 0.052,
      }));
    }
    // corbelled dome, outside and inside, open at the crown
    const Ro = 1.5, RoIn = 1.32;
    bins.arch.push(revolve(strata, {
      x: C.x, z: C.z, nu: Math.round(112 * detail), nv: Math.round(64 * detail), amp: 0.075, erosion: E(0.02), seed: 5,
      profile: (v, o) => { o[0] = Ro + (6.98 - Ro) * Math.pow(1 - Math.pow(v, 1.7), 0.72); o[1] = drumTop - 0.25 + v * 4.3; return o; },
    }));
    bins.arch.push(revolve(strata, {
      x: C.x, z: C.z, nu: Math.round(96 * detail), nv: Math.round(56 * detail), amp: 0.06, erosion: E(0.012), seed: 6, inside: true,
      profile: (v, o) => { o[0] = RoIn + (5.24 - RoIn) * Math.pow(1 - Math.pow(v, 1.7), 0.72); o[1] = F + 3.45 + v * 4.1; return o; },
    }));
    bins.arch.push(revolve(strata, {
      x: C.x, z: C.z, nu: 48, nv: 4, amp: 0, erosion: 0, inside: true,
      profile: (v, o) => { o[0] = lerp(RoIn, Ro, v); o[1] = lerp(F + 7.55, drumTop + 4.05, v); return o; },
    }));
    // interior wall face is the inner side of the drum; add ribs that rise into the dome
    for (let k = 0; k < 8; k++) {
      const a = doorA + (k + 0.5) * TAU / 8, x = C.x + Math.sin(a) * 4.98, z = C.z + Math.cos(a) * 4.98;
      bins.arch.push(prism(strata, { outline: rect(x, z, 0.36, 0.3, a), y0: F - 0.1, y1: F + 3.62, rowH: q(0.1), amp: 0.03, erosion: E(0.012), seed: 20 + k, scale: (v) => 1 + 0.35 * smoothstep(0.86, 1, v) + 0.25 * smoothstep(0.1, 0, v) }));
    }
    // floor: concentric growth rings, and the slab the player wakes on
    bins.floor.push(disc(strata, { x: C.x, z: C.z, y: F, r: 5.3, rings: 2 }));
    bins.floor.push(prism(strata, { outline: circle(C.x, C.z, 1.55), y0: F - 0.1, y1: F + 0.15, rowH: 0.05, row: ROW.FLOOR, amp: 0.012, erosion: 0, coord: (p) => p.y * 3 + 1, capCoord: (p) => Math.hypot(p.x - C.x, p.z - C.z) * 1.4 + 2.2 }));
    collision.addRing({ x: C.x, z: C.z, rIn: 5.2, rOut: 6.9, y0: F - 2, y1: F + 8.2, gapAngle: doorA, gapHalf: 1.02, tag: 'chamber' });
    collision.addCylinder({ x: C.x, z: C.z, r: 5.3, y1: F, solid: false, climbable: false, blocksCamera: false });
    collision.addCylinder({ x: C.x, z: C.z, r: 1.55, y1: F + 0.15, climbable: false, blocksCamera: false });
    collision.addDome({ x: C.x, z: C.z, r: 5.2, yBase: F, h: 7.4, exit: (x, y, z) => z < C.z - 4.4 && Math.abs(x) < 1.0 && y < F + 3.0 });
  }

  function slab(path, thickness, y0, y1, o = {}) {
    // a wall strip that also has an underside (lintels, beams)
    const g = wallStrip(strata, { path, thickness, y0, top: () => y1, rowH: q(0.1), amp: 0.03, erosion: E(0.012), ...o });
    const half = thickness / 2, nP = path.length;
    const under = gridSurface(nP - 1, 1, (u, v, p) => {
      const i = Math.round(u * (nP - 1)), a = path[Math.max(0, i - 1)], b = path[Math.min(nP - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const s = (v * 2 - 1) * half;
      p.set(path[i][0] - tz * s, y0, path[i][1] + tx * s);
    });
    stratify(under, strata, { row: ROW.ARCH, amp: 0, erosion: 0 });
    const nrm = under.attributes.normal; let sy = 0; for (let i = 0; i < nrm.count; i++) sy += nrm.getY(i);
    if (sy > 0) { const a = under.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } under.computeVertexNormals(); }
    return mergeSed([g, under]);
  }

  // ------------------------------------------------------------------ passage
  const PZ = SITE.passage;
  {
    bins.floor.push(prism(strata, {
      outline: rect(0, (PZ.z0 + PZ.z1) / 2, PZ.half, (PZ.z1 - PZ.z0) / 2), y0: F - 0.6, y1: F, rowH: 0.1, row: ROW.ARCH, amp: 0.03, erosion: E(0.012),
      capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.x) * 1.15 + 0.3, capRings: 3,
    }));
    collision.addBox({ x: 0, z: (PZ.z0 + PZ.z1) / 2, hx: PZ.half, hz: (PZ.z1 - PZ.z0) / 2, y1: F, climbable: false, blocksCamera: false });
    for (const s of [-1, 1]) {
      const top = (t, x, z) => F + 2.75 + 0.5 * noise2(z * 0.55 + s * 9, 3.1) - 1.5 * smoothstep(0.25, 0.0, Math.abs(z - (s > 0 ? 37.2 : 41.4)) / 4) * noise2(z * 1.7, s * 5.5);
      bins.arch.push(wallStrip(strata, { path: line(s * 2.3, 33.9, s * 2.3, 45.75, q(0.28)), thickness: 0.72, y0: F - 0.6, top, rowH: q(0.1), amp: 0.04, erosion: E(0.03), seed: 30 + s }));
      collision.addBox({ x: s * 2.3, z: 39.8, hx: 0.42, hz: 6.0, y0: F - 2, y1: F + 2.5, walkable: false });
    }
    const frames = [44.0, 41.5, 39.0, 36.5, 34.0];
    frames.forEach((z, k) => {
      const broken = k === 3;
      for (const s of [-1, 1]) {
        const h = broken && s > 0 ? 2.5 : 4.0;
        bins.arch.push(prism(strata, { outline: rect(s * 2.3, z, 0.52, 0.44), y0: F - 0.6, y1: F + h, rowH: q(0.1), amp: 0.04, erosion: E(broken ? 0.05 : 0.02), seed: 40 + k * 2 + s, scale: (v) => 1 + 0.16 * smoothstep(0.9, 1, v) + 0.12 * smoothstep(0.08, 0, v) }));
        collision.addBox({ x: s * 2.3, z, hx: 0.56, hz: 0.48, y0: F - 2, y1: F + h, walkable: false });
      }
      if (!broken) {
        bins.arch.push(slab(line(-3.25, z, 3.25, z, 0.25), 0.84, F + 4.0, F + 4.62, { seed: 50 + k }));
        collision.addBox({ x: 0, z, hx: 3.25, hz: 0.42, y0: F + 4.0, y1: F + 4.62, walkable: false });
      }
    });
    // the fourth frame's lintel, where it came down: across the way, in two, with what broke off it. Over it is out.
    const bz = 37.65, bt = F + 1.12;
    for (const [x0, x1, yaw, top, seed] of [[-1.98, 0.42, 0.05, bt, 56], [0.36, 1.98, -0.09, bt - 0.07, 57]]) {
      const x = (x0 + x1) / 2, hx = (x1 - x0) / 2;
      bins.arch.push(prism(strata, { outline: rect(x, bz, hx, 0.46, yaw), y0: F - 0.1, y1: top, rowH: q(0.09), amp: 0.045, erosion: E(0.045), seed, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - bz) * 1.6 + 0.3, capRings: 2 }));
      collision.addBox({ x, z: bz, hx, hz: 0.46, yaw, y0: F - 1, y1: top, blocksCamera: false });
    }
    [[-1.3, 36.75, 0.26, 0.2, 0.5], [0.95, 38.5, 0.3, 0.24, 1.1], [1.45, 36.8, 0.2, 0.15, 0.2], [-0.4, 38.45, 0.15, 0.12, 0.8]].forEach(([x, z, r, h, yaw], i) => bins.arch.push(prism(strata, { outline: rect(x, z, r, r * 0.7, yaw), y0: F - 0.05, y1: F + h, rowH: 0.05, amp: 0.03, erosion: 0.03, seed: 58 + i, capRow: ROW.FLOOR, capCoord: (p) => p.x + p.z })));
  }

  // ------------------------------------------------------------------ plaza bastion and stairs
  const PL = SITE.plaza, ST = SITE.stairs;
  {
    bins.arch.push(prism(strata, {
      outline: circle(PL.x, PL.z, PL.r, Math.round(120 * detail)), y0: 0.3, y1: PL.y, rowH: q(0.1), amp: 0.05, erosion: E(0.03), seed: 60, dense: false,
      capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x - PL.x, p.z - PL.z) * 1.1, capRings: 3,
    }));
    collision.addCylinder({ x: PL.x, z: PL.z, r: PL.r, y1: PL.y, blocksCamera: true });
    const gapN = Math.asin(2.9 / 6.15), gapS = Math.asin(3.0 / 6.15);
    for (const [a0, a1, seed] of [[gapS, Math.PI - gapN, 61], [Math.PI + gapN, TAU - gapS, 62]]) {
      const top = (t, x, z) => PL.y + 0.62 - 0.5 * smoothstep(0.55, 0.8, noise2(x * 0.6 + seed, z * 0.6)) + 0.25 * smoothstep(0.08, 0, Math.min(t, 1 - t));
      bins.arch.push(wallStrip(strata, { path: arc(PL.x, PL.z, 6.15, a0, a1, q(0.28)), thickness: 0.5, y0: PL.y - 0.3, top, rowH: 0.08, amp: 0.03, erosion: E(0.03), seed }));
      const nb = 6;
      for (let k = 0; k < nb; k++) {
        const a = lerp(a0, a1, (k + 0.5) / nb);
        collision.addBox({ x: PL.x + Math.sin(a) * 6.15, z: PL.z + Math.cos(a) * 6.15, hx: 0.28, hz: (a1 - a0) * 6.15 / nb / 2 + 0.05, yaw: a + Math.PI / 2, y0: PL.y - 1, y1: PL.y + 0.55, blocksCamera: false });
      }
    }
    // stair-head columns
    for (const s of [-1, 1]) column(s * 3.35, 21.55, PL.y, 4.4, 0.4, 70 + s);

    const run = (ST.zTop - ST.zBot) / ST.steps, rise = (ST.yTop - ST.yBot) / ST.steps;
    for (let i = 0; i < ST.steps; i++) {
      const top = ST.yBot + (i + 1) * rise, zc = ST.zBot + (i + 0.5) * run;
      bins.arch.push(prism(strata, { outline: rect(0, zc, ST.half, run / 2 + 0.03), y0: top - 0.5, y1: top, rowH: 0.08, amp: 0.022, erosion: E(0.012), seed: 80 + i, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.x) * 1.15 + 0.3 }));
    }
    collision.addBox({ x: 0, z: (ST.zTop + ST.zBot) / 2, hx: ST.half, hz: (ST.zTop - ST.zBot) / 2, y1: ST.yBot, yEnd: ST.yTop, steps: ST.steps, climbable: false, blocksCamera: false });
    for (const s of [-1, 1]) {
      bins.arch.push(wallStrip(strata, { path: line(s * 2.52, ST.zBot - 0.5, s * 2.52, ST.zTop + 0.3, 0.25), thickness: 0.6, y0: 0.6, top: (t, x, z) => stairY(z + 0.3) + 0.52, rowH: q(0.09), amp: 0.03, erosion: E(0.02), seed: 95 + s }));
      collision.addBox({ x: s * 2.52, z: (ST.zTop + ST.zBot) / 2, hx: 0.3, hz: (ST.zTop - ST.zBot) / 2 + 0.3, y1: ST.yBot + 0.5, yEnd: ST.yTop + 0.55, climbable: false, blocksCamera: false });
    }
  }

  function column(x, z, y0, h, r, seed, broken = false) {
    const prof = (v) => (v < 0.06 ? 1.32 : v < 0.1 ? 1.12 : v > 0.93 && !broken ? 1.38 : v > 0.88 && !broken ? 1.12 : 1 - 0.1 * v);
    bins.arch.push(prism(strata, { outline: circle(x, z, r, Math.round(22 * detail)), dense: false, y0: y0 - 0.3, y1: y0 + h, rowH: q(0.09), amp: 0.035, erosion: E(broken ? 0.05 : 0.02), seed, scale: prof }));
    collision.addCylinder({ x, z, r: r * 1.15, y0: y0 - 2, y1: y0 + h, walkable: false });
  }

  // ------------------------------------------------------------------ bridge
  const B = SITE.bridge;
  {
    const L = Math.hypot(B.bx - B.ax, B.bz - B.az), dx = (B.bx - B.ax) / L, dz = (B.bz - B.az) / L, nx = dz, nz = -dx;
    const yaw = Math.atan2(dx, dz);
    const archY = (t) => B.y + B.rise * Math.sin(Math.PI * clamp01(t));
    const sect = denseLoop([[-B.half, -1], [-B.half, 0.36], [-B.half + 0.34, 0.36], [-B.half + 0.34, 0], [B.half - 0.34, 0], [B.half - 0.34, 0.36], [B.half, 0.36], [B.half, -1]], 0.14, 0.02);
    const ns = sect.length, nvB = Math.round(44 * detail);
    const thick = (t) => 0.34 + 1.0 * Math.pow(Math.abs(2 * t - 1), 2.2);
    const qOf = (iu, t) => (sect[iu][1] < 0 ? sect[iu][1] * thick(t) : sect[iu][1]);
    const deck = gridSurface(ns, nvB, (u, v, p) => {
      const iu = Math.round(u * ns) % ns, s = sect[iu][0];
      p.set(B.ax + dx * L * v + nx * s, archY(v) + qOf(iu, v), B.az + dz * L * v + nz * s);
    }, { wrapU: true });
    stratify(deck, strata, { row: ROW.ARCH, amp: 0.03, erosion: E(0.015), coord: (p, i) => qOf(i % ns, Math.floor(i / ns) / nvB) + 9.0 });
    {                                             // make sure it faces outward
      const nrm = deck.attributes.normal, pos = deck.attributes.position; let s = 0;
      for (let i = 0; i < nrm.count; i++) s += nrm.getY(i) * (pos.getY(i) - archY(Math.floor(i / ns) / nvB) + 0.2);
      if (s < 0) { const a = deck.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } deck.computeVertexNormals(); }
    }
    bins.arch.push(deck);
    for (const [ex, ez] of [[B.ax, B.az], [B.bx, B.bz]]) {
      const sgn = ex === B.ax ? -1 : 1, px = ex + dx * sgn * 0.7, pz = ez + dz * sgn * 0.7;
      bins.arch.push(prism(strata, { outline: rect(px, pz, 1.75, 1.0, yaw), y0: 0.0, y1: B.y + 0.02, rowH: q(0.1), amp: 0.04, erosion: E(0.03), seed: 110 + sgn, capRow: ROW.FLOOR, capCoord: (p) => Math.abs((p.x - ex) * nx + (p.z - ez) * nz) * 1.15 + 0.3 }));
      collision.addBox({ x: px, z: pz, hx: 1.75, hz: 1.0, yaw, y1: B.y + 0.02, climbable: false, blocksCamera: false });
      for (const s of [-1, 1]) {
        const qx = px + nx * s * 1.5, qz = pz + nz * s * 1.5;
        bins.arch.push(prism(strata, { outline: rect(qx, qz, 0.24, 0.24, yaw), y0: B.y - 0.5, y1: B.y + 1.5, rowH: 0.08, amp: 0.03, erosion: E(0.02), seed: 113 + s, scale: (v) => 1 + 0.3 * smoothstep(0.86, 1, v) }));
        collision.addBox({ x: qx, z: qz, hx: 0.28, hz: 0.28, yaw, y1: B.y + 1.5, walkable: false, blocksCamera: false });
      }
    }
    const nseg = 8;
    for (let k = 0; k < nseg; k++) {
      const t0 = k / nseg, t1 = (k + 1) / nseg, tm = (t0 + t1) / 2;
      collision.addBox({ x: B.ax + dx * L * tm, z: B.az + dz * L * tm, hx: B.half - 0.3, hz: L / nseg / 2 + 0.02, yaw, y0: archY(tm) - thick(tm) - 0.2, y1: archY(t0), yEnd: archY(t1), climbable: false, blocksCamera: false });
    }
    for (const s of [-1, 1]) collision.addBox({ x: (B.ax + B.bx) / 2 + nx * s * (B.half - 0.16), z: (B.az + B.bz) / 2 + nz * s * (B.half - 0.16), hx: 0.17, hz: L / 2, yaw, y0: B.y - 0.6, y1: B.y + B.rise + 0.45, walkable: false, blocksCamera: false });
  }

  // ------------------------------------------------------------------ memory dais
  const D = SITE.dais;
  {
    const tiers = [[3.7, 0.16], [2.75, 0.32], [1.85, 0.48]];
    tiers.forEach(([r, h], k) => {
      bins.arch.push(prism(strata, { outline: circle(D.x, D.z, r), dense: false, y0: D.y - 0.5, y1: D.y + h, rowH: 0.08, amp: 0.022, erosion: E(0.012), seed: 120 + k, capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x - D.x, p.z - D.z) * 1.2 + k * 0.7, capRings: 2 }));
      collision.addCylinder({ x: D.x, z: D.z, r, y1: D.y + h, climbable: false, blocksCamera: false });
    });
    bins.arch.push(prism(strata, { outline: circle(D.x, D.z, 0.4, 20), dense: false, y0: D.y + 0.4, y1: D.y + 1.3, rowH: 0.06, amp: 0.03, erosion: E(0.01), seed: 124, scale: (v) => 0.75 + 0.5 * Math.pow(Math.abs(v * 2 - 1), 2.0) + 0.3 * smoothstep(0.9, 1, v) }));
    collision.addCylinder({ x: D.x, z: D.z, r: 0.5, y1: D.y + 1.3, walkable: false, blocksCamera: false });
    // standing stones: thin precise slabs, taller toward the north
    const stones = [[-2.25, 2.9], [-1.25, 3.6], [-0.4, 4.3], [0.45, 4.0], [1.3, 3.1], [2.2, 2.4]];
    stones.forEach(([da, h], k) => {
      const a = Math.PI + da * 0.42, x = D.x + Math.sin(a) * 4.9, z = D.z + Math.cos(a) * 4.9;
      bins.arch.push(prism(strata, { outline: rect(x, z, 0.62, 0.2, a), y0: T(x, z) - 0.5, y1: D.y + h, rowH: q(0.1), amp: 0.04, erosion: E(0.03), seed: 130 + k, scale: (v) => 1 - 0.25 * v }));
      collision.addBox({ x, z, hx: 0.64, hz: 0.24, yaw: a, y1: D.y + h, walkable: false });
    });
  }

  // ------------------------------------------------------------------ ruins and the ledge course
  const R = SITE.ruins;
  const ledges = [
    { x: R.x - 5.2, z: R.z + 2.0, hx: 2.0, hz: 2.1, top: R.y + 1.25, yaw: 0.05 },
    { x: R.x - 0.75, z: R.z + 2.0, hx: 2.4, hz: 2.1, top: R.y + 2.35, yaw: 0 },
    { x: R.x + 6.95, z: R.z + 2.0, hx: 2.4, hz: 2.3, top: R.y + 2.35, yaw: -0.04 },
    { x: R.x + 7.3, z: R.z - 2.2, hx: 1.9, hz: 1.7, top: R.y + 1.2, yaw: 0.1 },
  ];
  {
    ledges.forEach((l, k) => {
      // the top is the uppermost bed of the block, worn through in patches and along its edges to the beds below
      const wornTop = (p) => {
        const edge = Math.min(l.hx - Math.abs(p.x - l.x), l.hz - Math.abs(p.z - l.z));
        const patch = smoothstep(0.46, 0.70, fbm2(p.x * 0.55 + k * 3.1, p.z * 0.55 - k, 3));
        return p.y + strata.warp(p.x, p.y, p.z) - 0.26 * patch - 0.16 * (1 - smoothstep(0.05, 0.6, edge));
      };
      bins.arch.push(prism(strata, { outline: rect(l.x, l.z, l.hx, l.hz, l.yaw), y0: R.y - 0.6, y1: l.top, rowH: q(0.1), amp: 0.05, erosion: E(0.035), seed: 140 + k, capRings: 9, capCoord: wornTop }));
      collision.addBox({ x: l.x, z: l.z, hx: l.hx, hz: l.hz, yaw: l.yaw, y1: l.top, tag: 'ledge' });
    });
    // broken walls
    const walls = [
      [line(R.x - 8.5, R.z - 4.5, R.x - 8.5, R.z + 5.5, q(0.28)), 0.6, 150, 3.2],
      [line(R.x - 8.5, R.z - 4.8, R.x - 1.5, R.z - 4.8, q(0.28)), 0.6, 151, 2.6],
      [line(R.x + 2.2, R.z - 5.2, R.x + 3.4, R.z - 0.6, q(0.28)), 0.55, 152, 3.6],
      [line(R.x + 1.0, R.z + 5.9, R.x + 10.2, R.z + 5.5, q(0.28)), 0.6, 153, 2.2],
    ];
    for (const [path, th, seed, h] of walls) {
      const top = (t, x, z) => R.y + h * (0.25 + 0.75 * smoothstep(0.25, 0.7, fbm2(x * 0.45 + seed, z * 0.45, 2))) + 0.3 * noise2(x * 2.1, z * 2.1 + seed);
      bins.arch.push(wallStrip(strata, { path, thickness: th, y0: R.y - 0.6, top, rowH: q(0.1), amp: 0.045, erosion: E(0.04), seed }));
      const a = path[0], b = path[path.length - 1];
      collision.addBox({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: th / 2 + 0.05, hz: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), y1: R.y + h * 0.9, walkable: false });
    }
    // colonnade, partly fallen
    const cols = [[-6.0, 4.6, false], [-3.0, 4.6, false], [0.0, 2.1, true], [3.0, 4.6, false], [6.0, 1.2, true]];
    cols.forEach(([dx, h, broken], k) => column(R.x + dx, R.z - 8.2, R.y, h, 0.42, 160 + k, broken));
    bins.arch.push(slab(line(R.x - 6.6, R.z - 8.2, R.x - 2.4, R.z - 8.2, 0.25), 0.9, R.y + 4.6, R.y + 5.2, { seed: 166 }));
    collision.addBox({ x: R.x - 4.5, z: R.z - 8.2, hx: 2.1, hz: 0.45, y0: R.y + 4.6, y1: R.y + 5.2, walkable: false });
  }

  // ------------------------------------------------------------------ strike stele base (the stack itself is a prop)
  const TT = SITE.totem;
  bins.arch.push(prism(strata, { outline: circle(TT.x, TT.z, 1.5), dense: false, y0: TT.y - 0.5, y1: TT.y + 0.14, rowH: 0.07, amp: 0.02, erosion: E(0.012), seed: 170, capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x - TT.x, p.z - TT.z) * 1.3 + 1.1 }));
  collision.addCylinder({ x: TT.x, z: TT.z, r: 1.5, y1: TT.y + 0.14, climbable: false, blocksCamera: false });

  // ------------------------------------------------------------------ overlook: a low broken parapet at the edge of the land
  {
    const O = SITE.overlook;
    const top = (t, x, z) => T(x, z) + 0.15 + 0.75 * smoothstep(0.3, 0.75, fbm2(x * 0.5, 7.7, 2));
    bins.arch.push(wallStrip(strata, { path: arc(O.x, O.z + 3.5, 7.2, Math.PI - 0.95, Math.PI + 0.95, q(0.3)), thickness: 0.6, y0: O.y - 1.6, top, rowH: q(0.1), amp: 0.04, erosion: E(0.04), seed: 180 }));
    column(O.x - 5.4, O.z + 0.6, T(O.x - 5.4, O.z + 0.6), 3.4, 0.4, 181);
    column(O.x + 5.6, O.z + 0.4, T(O.x + 5.6, O.z + 0.4), 1.5, 0.4, 182, true);
  }

  // ------------------------------------------------------------------ natural stone
  const rock = (o, bin = bins.stone) => {
    const y0 = o.y0 ?? (T(o.x, o.z) - (o.sink ?? 0.6));
    bin.push(butte(strata, { rowH: q(0.16), segLen: q(0.42), ...o, y0, height: o.height + (o.sink ?? 0.6), erosion: E(o.erosion ?? 0.07) }));
    if (o.collide !== false) collision.addCylinder({ x: o.x, z: o.z, r: o.radius * (o.cr ?? 0.92) * Math.max(o.sx ?? 1, o.sz ?? 1), y0: y0 - 1, y1: y0 + o.height + (o.sink ?? 0.6), walkable: o.walk ?? (o.height < 2.6), blocksCamera: o.radius > 1.2 });
  };
  const HOODOO = [[0, 1.5], [0.08, 1.05], [0.3, 0.74], [0.62, 0.6], [0.8, 0.56], [0.86, 1.08], [0.95, 1.0], [1, 0.72]];
  const BOULDER = [[0, 1.0], [0.3, 1.08], [0.7, 0.98], [1, 0.8]];
  // buttes that frame the basin
  rock({ x: -27, z: 10, radius: 5.2, height: 11, seed: 201, sx: 1.25, yaw: 0.5, amp: 0.34, fracture: 0.16 });
  rock({ x: 22, z: -5, radius: 4.2, height: 8.5, seed: 202, sx: 1.4, yaw: -0.7, amp: 0.3, fracture: 0.14 });
  rock({ x: -24, z: -32, radius: 6.5, height: 14, seed: 203, sx: 1.2, yaw: 0.3, amp: 0.38, fracture: 0.18, rowH: q(0.2) });
  rock({ x: 16, z: -41, radius: 5.0, height: 10, seed: 204, sz: 1.3, amp: 0.32, fracture: 0.14 });
  rock({ x: 31, z: 12, radius: 5.5, height: 12, seed: 205, sx: 1.3, yaw: 1.1, amp: 0.34, fracture: 0.16, rowH: q(0.2) });
  // hoodoos: capstones on eroded stems
  for (const [x, z, r, h, s] of [[-18.5, -6, 1.15, 7.5, 211], [-20.5, -2.5, 0.9, 5.2, 212], [-17.5, 2.2, 1.0, 6.3, 213], [-21.8, -9.5, 1.3, 9.2, 214], [13.5, 13, 1.0, 6.0, 215], [-9, -27, 1.1, 7.2, 216], [35, -9, 1.3, 8.6, 217]]) {
    rock({ x, z, radius: r, height: h, seed: s, profile: HOODOO, amp: 0.24, lobes: 0.14, fracture: 0.06, rowH: q(0.13), segLen: q(0.3), walk: false, cr: 0.8, leanX: (rng() - 0.5) * 0.06, leanZ: (rng() - 0.5) * 0.06 });
  }
  // the Chimneys: wind-cut pillars, each a climb (or a jump) above the last, up to Hiv's Seat
  {
    const COLUMN = [[0, 1.12], [0.07, 1.0], [0.5, 0.97], [0.86, 0.95], [0.93, 1.03], [1, 0.99]];
    const SEAT = [[0, 1.0], [0.08, 0.86], [0.62, 0.74], [0.8, 0.82], [0.88, 1.08], [1, 1.04]];
    let top = 0;
    SITE.chimneys.forEach(([x, z, r, rise], k) => {
      top = k === 0 ? T(x, z) + rise : top + rise;
      const last = k === SITE.chimneys.length - 1;
      rock({ x, z, radius: r, height: top - T(x, z), seed: 260 + k, profile: last ? SEAT : COLUMN, amp: 0.13, lobes: 0.07, fracture: 0.07,
        rowH: q(0.12), segLen: q(0.28), capRise: 0.025, cr: last ? 0.98 : 0.95, walk: true, leanX: (rng() - 0.5) * 0.02, leanZ: (rng() - 0.5) * 0.02 });
    });
    SITE.chimneysTop = top;
    // the ones too slender or too sheer to climb, standing round them
    for (const [x, z, r, h, s] of [[-16.6, -50.6, 0.75, 8.5, 270], [-23.8, -49.9, 1.0, 11.5, 271], [-12.6, -49.9, 0.65, 6.2, 272], [-24.6, -42.6, 0.85, 7.4, 273], [-19.8, -43.4, 0.6, 5.6, 274], [-7.4, -49.2, 0.55, 4.1, 275]]) {
      rock({ x, z, radius: r, height: h, seed: s, profile: HOODOO, amp: 0.22, lobes: 0.14, fracture: 0.06, rowH: q(0.13), segLen: q(0.3), walk: false, cr: 0.8, leanX: (rng() - 0.5) * 0.08, leanZ: (rng() - 0.5) * 0.08 });
    }
  }
  // flat-topped boulders: traversable ledges along the routes
  for (const [x, z, r, h, s, sx] of [[-6.5, 8.5, 1.5, 1.05, 221, 1.3], [-8.4, 10.3, 1.2, 1.9, 222, 1], [7.5, 4.2, 1.6, 1.2, 223, 1.2], [10.5, -15.5, 1.4, 1.0, 224, 1.3], [-3.5, -22, 1.7, 1.3, 225, 1.2], [-5.6, -24.2, 1.3, 2.3, 226, 1], [12.5, -31, 1.9, 1.5, 227, 1.3], [-11, 15.5, 1.8, 1.4, 228, 1.1], [15.5, -17.5, 1.2, 0.9, 229, 1], [-13.5, -20.5, 1.6, 1.2, 230, 1.4]]) {
    rock({ x, z, radius: r, height: h, seed: s, sx, yaw: s, profile: BOULDER, amp: 0.16, lobes: 0.2, fracture: 0.1, rowH: q(0.1), segLen: q(0.26), sink: 0.5, capRise: 0.03, walk: true });
  }
  // rubble on the terrace edge and at cliff feet
  for (let k = 0; k < 16; k++) {
    const x = rng.range(-30, 34), z = rng.range(-50, 30), r = rng.range(0.5, 1.1);
    if (pathDist(x, z) < 2.6 || streamDist(x, z) < 6 || Math.hypot(x - R.x, z - R.z) < 12 || Math.hypot(x - D.x, z - D.z) < 7 || (Math.abs(x) < 9 && z > 10) || T(x, z) > 8) continue;
    rock({ x, z, radius: r, height: r * rng.range(0.7, 1.3), seed: 240 + k, profile: BOULDER, amp: 0.12, lobes: 0.25, rowH: q(0.09), segLen: q(0.22), sink: 0.35, capRise: 0.05, sx: rng.range(1, 1.5), yaw: rng() * 6 });
  }
  // the natural arch over the northern path
  {
    const A = SITE.arch, yA = T(A.x - 5.5, A.z + 0.8) - 1.2, yB = T(A.x + 5.2, A.z - 1.2) - 1.2;
    bins.stone.push(sweep(strata, {
      row: ROW.STONE, nu: Math.round(30 * detail), nv: Math.round(90 * detail), ref: new THREE.Vector3(0.2, 0, 1).normalize(), axisFree: false,
      amp: 0.26, erosion: E(0.09), fracture: 0.1, minBed: 0.2, seed: 250,
      path: (t, o) => { const a = Math.PI * t; o.set(A.x - Math.cos(a) * 5.4 + 0.3 * Math.sin(a * 2), lerp(yA, yB, t) + Math.sin(a) * 7.6, A.z + lerp(0.8, -1.2, t) + 0.5 * Math.sin(a)); },
      radius: (t, th) => (1.05 + 1.25 * Math.pow(Math.abs(2 * t - 1), 1.6)) * (1 + 0.16 * Math.sin(th * 2 + t * 5)) * (1 + 0.1 * Math.sin(t * 23)),
    }));
    collision.addCylinder({ x: A.x - 5.5, z: A.z + 0.8, r: 2.0, y1: yA + 5, walkable: false });
    collision.addCylinder({ x: A.x + 5.3, z: A.z - 1.2, r: 2.0, y1: yB + 5, walkable: false });
  }
  // cliffs: mesa walls standing on the valley rim
  {
    const rim = [[-37, 34, 12, 24, 1.5, 0.2], [-45, 8, 14, 30, 1.6, 0.1], [-48, -22, 15, 26, 1.7, -0.1], [-42, -50, 13, 22, 1.4, 0.3],
      [41, 30, 12, 26, 1.5, -0.2], [53, 21, 11, 29, 1.3, 0.1], [61, -21, 12, 27, 1.3, 0.2], [48, -36, 11, 24, 1.3, 0.3], [47, -52, 13, 23, 1.4, -0.3],
      // standing over Kolu's Way, back from its walls
      [76, 27, 12, 26, 1.2, 0.4], [98, 29, 13, 28, 1.3, -0.2], [114, 22, 10, 22, 1.2, 0.7], [82, -27, 12, 25, 1.3, -0.4], [104, -25, 13, 27, 1.2, 0.3],
      [-17, 44, 8, 19, 1.5, 1.3], [18, 46, 8.5, 21, 1.4, 1.8], [-13, 66, 10, 24, 1.3, 0.4], [14, 69, 11, 27, 1.4, -0.3], [0, 75, 12, 30, 1.6, 1.57]];
    rim.forEach(([x, z, r, h, sx, yaw], k) => {
      rock({ x, z, radius: r, height: h, seed: 300 + k, sz: sx, yaw, y0: T(x, z) - 14, sink: 0, amp: 0.7, erosion: 0.22, erosionFreq: 0.5, fracture: 0.4, lobes: 0.2, lobeFreq: 1.6, rowH: q(0.6), segLen: q(1.4), profile: [[0, 1.32], [0.22, 1.08], [0.4, 1.0], [0.85, 0.93], [1, 0.84]], collide: false, capRise: 0.6 }, bins.cliffs);
    });
  }

  // ------------------------------------------------------------------ the way out: the Low Gate, Kolu's Way, the stair
  {
    const wr = makeRng(611);   // its own stream, so the rest of the valley is placed exactly as before
    const from = { stone: bins.stone.length, arch: bins.arch.length, floor: bins.floor.length };
    // the Low Gate: where the Long Voice's old bed goes through the valley wall, the Makers set two dressed
    // posts and a lintel, the way they marked the end of a row
    const G = SITE.gate, gy = T(G.x, G.z);
    const band = (v, c) => smoothstep(0.03, 0.012, Math.abs(v - c));
    for (const s of [-1, 1]) {
      const z = G.z + s * 3.05, y0 = T(G.x, z) - 0.8, h = s > 0 ? 5.6 : 5.9;
      bins.arch.push(prism(strata, { outline: rect(G.x, z, 0.62, 0.55, 0.08), y0, y1: gy + h, rowH: q(0.1), amp: 0.035, erosion: E(0.03), seed: 600 + s,
        // a flared head and foot, and two cut bands below the head, the way the Makers dressed a row's end-post
        scale: (v) => 1 + 0.18 * smoothstep(0.92, 1, v) + 0.14 * smoothstep(0.06, 0, v) - 0.07 * (band(v, 0.8) + band(v, 0.86)) }));
      collision.addBox({ x: G.x, z, hx: 0.66, hz: 0.6, y0: y0 - 1, y1: gy + h, walkable: false });
    }
    bins.arch.push(slab(line(G.x - 0.1, G.z - 3.7, G.x + 0.1, G.z + 3.7, 0.25), 0.95, gy + 5.5, gy + 6.25, { seed: 603 }));
    collision.addBox({ x: G.x, z: G.z, hx: 0.5, hz: 3.7, y0: gy + 5.5, y1: gy + 6.25, walkable: true, climbable: false });
    // a fallen block from the lintel's end, half sunk in the bed
    bins.arch.push(prism(strata, { outline: rect(G.x + 2.4, G.z + 1.4, 0.48, 0.9, 0.7), y0: gy - 0.5, y1: gy + 0.55, rowH: 0.1, amp: 0.03, erosion: E(0.04), seed: 604 }));
    collision.addBox({ x: G.x + 2.4, z: G.z + 1.4, hx: 0.5, hz: 0.92, yaw: 0.7, y0: gy - 1, y1: gy + 0.55, walkable: true });

    // the gate's sill: one long dressed stone set across the bed between the posts, worn hollow in the middle
    // where everyone who went down the road stepped over it
    bins.arch.push(prism(strata, { outline: rect(G.x, G.z, 0.34, 2.5), y0: gy - 0.45, y1: gy + 0.16, rowH: q(0.08), amp: 0.02, erosion: E(0.03), seed: 605,
      capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - G.z) * 1.3 + 0.2, scale: (v) => 1 - 0.05 * smoothstep(0.7, 1, v) }));
    collision.addBox({ x: G.x, z: G.z, hx: 0.36, hz: 2.5, y0: gy - 1, y1: gy + 0.16, walkable: true, climbable: false, blocksCamera: false });

    // cairns: whoever walked the road each spring set a stone on the last pile they passed, so the way
    // is told in small stacks at its bends, the newest stones the least weathered
    {
      const cr = makeRng(612), o = {};
      for (const [x, z, side, n] of [[52, -1.1, 1, 3], [63, 1.6, -1, 4], [71.5, 1.5, 1, 3], [81.5, -1.3, -1, 5], [92.5, -2.4, 1, 4], [102.5, 0.4, -1, 3], [110.5, 3.0, 1, 4]]) {
        wayDist(x, z, o);
        const cx = x, cz = z + side * Math.min(o.hw - 0.9, 2.2);
        let y = T(cx, cz) - 0.12;
        for (let k = 0; k < n; k++) {
          const r = 0.42 - k * 0.065 + cr.range(-0.03, 0.03), h = r * cr.range(0.55, 0.75);
          rock({ x: cx + cr.range(-0.05, 0.05), z: cz + cr.range(-0.05, 0.05), y0: y, radius: r, height: h, sink: 0, seed: 680 + k * 7 + Math.round(x),
            profile: BOULDER, amp: 0.1, lobes: 0.3, fracture: 0.05, rowH: q(0.07), segLen: q(0.16), capRise: 0.08, sx: cr.range(1.05, 1.35), yaw: cr() * 6,
            erosion: 0.02 + 0.05 * (1 - k / n), collide: k === 0, cr: 1, walk: false });
          y += h * 0.86;
        }
      }
    }

    // down the Way: boulders on the shelves, hoodoos at the foot of the walls (standing on the floor: set any further in,
    // their feet hang out of the slope), rubble where the walls let go
    const way = [[70, -3.5, 1.4, 1.0, 1.3], [77, 6.5, 1.7, 1.3, 1.1], [84.5, -8.5, 1.3, 0.9, 1.4], [90, 7.5, 1.9, 1.4, 1.2], [99, -6.5, 1.2, 0.8, 1.0], [104, 7, 1.5, 1.1, 1.3], [112, -1.5, 1.1, 0.8, 1.2], [74, -6.5, 1.0, 1.6, 1.0]];
    way.forEach(([x, z, r, h, sx], k) => rock({ x, z, radius: r, height: h, seed: 610 + k, sx, yaw: k * 1.7, profile: BOULDER, amp: 0.16, lobes: 0.2, fracture: 0.1, rowH: q(0.1), segLen: q(0.26), sink: 0.5, capRise: 0.03, walk: true }));
    for (const [x, z, r, h, s] of [[68.5, 6.6, 1.1, 6.8, 620], [80, -10.7, 1.3, 8.4, 621], [95, 8.9, 1.2, 7.6, 622], [108, -6.9, 1.0, 6.2, 623], [115, 9.5, 0.9, 5.4, 624]]) {
      rock({ x, z, radius: r, height: h, seed: s, profile: HOODOO, amp: 0.24, lobes: 0.14, fracture: 0.06, rowH: q(0.13), segLen: q(0.3), walk: false, cr: 0.8, leanX: (wr() - 0.5) * 0.06, leanZ: (wr() - 0.5) * 0.06 });
    }
    for (let k = 0; k < 12; k++) {
      const x = wr.range(66, 116), z = wr.range(-12, 12), r = wr.range(0.45, 0.95), d = wayDist(x, z);
      if (pathDist(x, z) < 2.4 || d > 9) continue;
      rock({ x, z, radius: r, height: r * wr.range(0.7, 1.3), seed: 630 + k, profile: BOULDER, amp: 0.12, lobes: 0.25, rowH: q(0.09), segLen: q(0.22), sink: 0.35, capRise: 0.05, sx: wr.range(1, 1.5), yaw: wr() * 6 });
    }

    // the stair: the Makers cut it down the escarpment to the low country, and it is the way on: the Descent
    // (descent/plan.js). Every tread is walkable: the collision is a few long stepped ramps (colliders.js BoxShape
    // with steps), not a box a tread, and the parapets are walls; the bounds past the lip are the level's own
    // (layout.js setEastBounds, descent/level/ground.js). Half way down a stretch of it has fallen, and the way
    // goes round it on the north flank: a landing built out at tread M, and a rougher flight down to the stair again.
    const W = SITE.waydown, top = T(W.x, W.z), run = 0.78, rise = 0.5, N = 96, x0 = WAY_END + 0.15, x1 = x0 + N * run;
    const MT = STAIR.midTread, L = MID.land, BY = MID.by, tx = (i) => x0 + i * run, ty = (i) => top - (i + 0.6) * rise;
    const fx0 = tx(MID.fall0), fx1 = tx(MID.fall1 + 1), zN = W.z - STAIR.halfWidth;
    const broke = (x) => smoothstep(fx0 - 0.5, fx0 + 0.9, x) * (1 - smoothstep(fx1 - 0.9, fx1 + 0.5, x));
    const fell = (i) => i >= MID.fall0 && i <= MID.fall1;
    const bodyTop = (x) => top - Math.max(0, (x - x0) / run) * rise - rise - 0.1 - broke(x) * (4.4 + 2.2 * fbm2(x * 0.7, 3.3, 2) + 0.8 * Math.sin(x * 3.1));
    // the stair's body: a causeway of laid stone built out from the escarpment, down to the low country; through
    // the fallen stretch its top is broken off ragged, several courses down
    bins.arch.push(wallStrip(strata, { path: line(x0 - 0.4, W.z, x1 + 0.4, W.z, q(0.7)), thickness: 2 * 2.5, y0: -72,
      top: (t, x) => bodyTop(x), rowH: q(1.1), amp: 0.06, erosion: E(0.05), seed: 649 }));
    // treads: one stone each, all the way down (the lowest the most worn)
    for (let i = 0; i < N; i++) {
      if (fell(i)) continue;
      const x = x0 + (i + 0.5) * run, y1 = ty(i), wide = 1.9;
      bins.arch.push(prism(strata, { outline: rect(x, W.z, run / 2 + 0.03, wide), y0: y1 - 0.7, y1, rowH: q(0.12), amp: 0.03, erosion: E(0.02 + i * 0.0008), seed: 650 + i,
        capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - W.z) * 1.1 + 0.3, dense: false }));
    }
    // the stumps of the fallen treads, snapped off at the broken top, and their pieces lying down in the break
    {
      const fr = makeRng(655);
      for (const [i, s] of [[MID.fall0, 0.55], [MID.fall1, 0.4]]) {
        const x = x0 + (i + 0.5) * run, y1 = ty(i) - 0.15;
        bins.arch.push(prism(strata, { outline: [[x - run / 2, W.z - 1.9], [x + run / 2 * s, W.z - 1.9], [x + run / 2 * (s - 0.6), W.z + 0.2], [x + run / 2 * (s + 0.3), W.z + 1.9], [x - run / 2, W.z + 1.9]],
          y0: y1 - 0.8, y1, rowH: q(0.12), amp: 0.05, erosion: E(0.07), fracture: 0.1, seed: 640 + i }));
      }
      for (let k = 0; k < 9; k++) {
        const x = fr.range(fx0 + 0.3, fx1 - 0.3), z = W.z + fr.range(-1.8, 2.0), yb = bodyTop(x) - 0.1;
        bins.arch.push(prism(strata, { outline: rect(x, z, fr.range(0.25, 0.42), fr.range(0.5, 1.1), fr() * 3), y0: yb - 0.3, y1: yb + fr.range(0.25, 0.5), rowH: q(0.12), amp: 0.04, erosion: E(0.07), fracture: 0.05, seed: 700 + k }));
      }
    }
    // the way round: a landing built out from the north flank at tread M's height, a tower of laid stone standing on
    // the low country below, then a rougher flight of six down along the flank to the stair again; the tread it comes
    // back to is widened north to take it in
    {
      bins.arch.push(prism(strata, { outline: rect((L.x0 + L.x1) / 2, (L.z0 + zN) / 2, (L.x1 - L.x0) / 2 + 0.02, (zN - L.z0) / 2), y0: -72, y1: ty(MT),
        rowH: q(0.9), amp: 0.07, erosion: E(0.06), seed: 731, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - (L.z0 + L.z1) / 2) * 0.9 + 0.5, capRings: 2 }));
      const bRun = (BY.x1 - BY.x0) / BY.n;
      bins.arch.push(wallStrip(strata, { path: line(BY.x0 - 0.1, (BY.z0 + W.z - 2.3) / 2 - 0.1, BY.x1 + 0.5, (BY.z0 + W.z - 2.3) / 2 - 0.1, q(0.6)), thickness: W.z - 2.3 - BY.z0 + 0.3, y0: -72,
        top: (t, x) => L.y - Math.min(BY.n, Math.max(1, Math.floor((x - BY.x0) / bRun) + 1)) * rise - 0.55, rowH: q(0.9), amp: 0.08, erosion: E(0.08), seed: 732 }));
      const br = makeRng(733);
      for (let j = 0; j < BY.n; j++) {
        const y1 = L.y - (j + 1) * rise, x = BY.x0 + (j + 0.5) * bRun;
        bins.arch.push(prism(strata, { outline: rect(x + br.range(-0.03, 0.03), (BY.z0 + BY.z1) / 2, bRun / 2 + 0.04, (BY.z1 - BY.z0) / 2 + 0.05, br.range(-0.04, 0.04)), y0: y1 - 0.6, y1: y1 + br.range(-0.03, 0.02),
          rowH: q(0.11), amp: 0.06, erosion: E(0.06), fracture: 0.08, seed: 734 + j, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - BY.z0) * 1.3 + 0.8 }));
      }
      const wi = MID.wide.i, wy = ty(wi);
      bins.arch.push(prism(strata, { outline: rect(x0 + (wi + 0.5) * run, (MID.wide.z0 + zN) / 2, run / 2 + 0.03, (zN - MID.wide.z0) / 2 + 0.03), y0: wy - 0.7, y1: wy, rowH: q(0.12), amp: 0.04, erosion: E(0.05), seed: 741,
        capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - W.z) * 1.1 + 0.3, dense: false }));
      // a low wall round the landing's open sides, part fallen, and a kerb along the flight's outer edge
      const lw = (ax, az, bx, bz, h, seed) => bins.arch.push(wallStrip(strata, { path: line(ax, az, bx, bz, q(0.3)), thickness: 0.36, y0: L.y - 0.3,
        top: (t) => L.y + h * (1 - 0.6 * smoothstep(0.55, 0.8, t) * (0.6 + 0.4 * Math.sin(t * 9))), rowH: q(0.12), amp: 0.04, erosion: E(0.05), seed }));
      lw(L.x0 + 0.15, L.z0 + 0.2, L.x1 - 0.1, L.z0 + 0.2, 0.55, 742);
      lw(L.x0 + 0.18, L.z0 + 0.4, L.x0 + 0.18, zN - 0.15, 0.62, 743);
      bins.arch.push(wallStrip(strata, { path: line(BY.x0, BY.z0 + 0.12, BY.x1, BY.z0 + 0.12, q(0.3)), thickness: 0.26, y0: BY.y1 - 1,
        top: (t, x) => L.y - Math.min(BY.n, Math.max(1, Math.floor((x - BY.x0) / bRun) + 1)) * rise + 0.22 + 0.06 * Math.sin(x * 5), rowH: q(0.12), amp: 0.04, erosion: E(0.06), seed: 744 }));
    }
    // low parapets either side, worn down further the lower they go
    // in runs of eight treads, each its own course (a wall has to stand on something below its lowest top),
    // with a gap here and there where a stretch has fallen; both went with the fallen stretch half way down
    const stairTop = (x) => top - Math.max(0, (x - x0) / run) * rise;
    for (const s of [-1, 1]) for (let a = 0, k = 0; a < N; a += 8, k++) {
      if (a <= MID.fall1 && a + 8 > MID.fall0) continue;
      if (k > 2 && (k * 7 + (s > 0 ? 3 : 0)) % 5 === 0) {
        // where a stretch has fallen, its blocks lie tumbled on the treads below it and off the causeway's edge
        if (a < 56) for (let b = 0; b < 3; b++) {
          const t = (b + 0.5) / 3, x = x0 + (a + 2 + t * 6) * run + (b === 1 ? 0.4 : 0), z = W.z + s * (b === 2 ? 2.9 : 1.55 - b * 0.25);
          const yb = stairTop(x) - (b === 2 ? 1.3 : 0.05), yaw = 0.4 + b * 0.9 + s;
          bins.arch.push(prism(strata, { outline: rect(x, z, 0.34, 0.2, yaw), y0: yb - 0.25, y1: yb + 0.36, rowH: q(0.12), amp: 0.03, erosion: E(0.05), seed: 790 + k * 5 + b + (s > 0 ? 50 : 0) }));
          if (b < 2) collision.addBox({ x, z, hx: 0.34, hz: 0.2, yaw, y0: yb - 0.6, y1: yb + 0.36, walkable: true, climbable: false, blocksCamera: false });
        }
        continue;
      }
      const xa = x0 + a * run, xb = x0 + Math.min(N, a + 8) * run - 0.15, z = W.z + s * 2.25;
      bins.arch.push(wallStrip(strata, { path: line(xa, z, xb, z, q(a < 24 ? 0.7 : 1.4)), thickness: 0.4, y0: stairTop(xb) - 1.6,
        top: (t, x) => stairTop(x) + 0.62 - 0.4 * smoothstep(0.3, 1, (x - x0) / (x1 - x0)) * (0.6 + 0.4 * fbm2(x * 0.3, s * 5, 2)), rowH: q(a < 24 ? 0.16 : 0.5), amp: 0.04, erosion: E(0.04), seed: 760 + k * 2 + s }));
    }
    // its collision: long stepped ramps (smooth for his body, tread by tread for his feet), the landing, the flight
    // round, the widened tread, none of them walls (the level's terrain under the stair, descent/level/ground.js
    // stairNet, is the treads themselves, and catches him if he drops through); the parapets are walls the whole way (a fallen stretch of them too: the level's
    // bounds keep him on the causeway, the walls make it feel so)
    {
      const ramp = (i0, i1, zc, hw) => {   // treads i0..i1-1 of the main run
        const y1 = top + 0.4 * rise - i0 * rise, n = i1 - i0;
        collision.addBox({ x: x0 + (i0 + i1) / 2 * run, z: zc, hx: hw, hz: n * run / 2, yaw: Math.PI / 2, y0: y1 - n * rise - 3, y1, yEnd: y1 - n * rise, steps: n, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });
      };
      ramp(0, MID.fall0, W.z, STAIR.halfWidth);
      ramp(MID.wide.i, N, W.z, STAIR.halfWidth);
      collision.addBox({ x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, hx: (L.x1 - L.x0) / 2, hz: (L.z1 - L.z0) / 2, y0: L.y - 3, y1: L.y, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });
      collision.addBox({ x: (BY.x0 + BY.x1) / 2, z: (BY.z0 + BY.z1) / 2, hx: (BY.z1 - BY.z0) / 2, hz: (BY.x1 - BY.x0) / 2, yaw: Math.PI / 2, y0: BY.y1 - 3, y1: L.y, yEnd: BY.y1, steps: BY.n, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });
      const wi = MID.wide.i;
      // (the widened tread as a one-step ramp from the flight's last nose, so going back up it is a step, not a wall)
      collision.addBox({ x: x0 + (wi + 0.5) * run, z: (MID.wide.z0 + zN) / 2, hx: (zN - MID.wide.z0) / 2, hz: run / 2, yaw: Math.PI / 2, y0: ty(wi) - 3, y1: ty(wi) + rise, yEnd: ty(wi), steps: 1, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });
      const wall = (xa, xb, z) => collision.addBox({ x: (xa + xb) / 2, z, hx: (xb - xa) / 2, hz: 0.2, y0: -80, y1: top + 1.2, walkable: false, blocksCamera: false, tag: 'parapet' });
      wall(x0, tx(MT), W.z - 2.25); wall(tx(MID.wide.i + 1), x1, W.z - 2.25); wall(x0, x1, W.z + 2.25);
    }
    // the stair head: a landing of laid floor, two posts like the gate's
    bins.floor.push(prism(strata, { outline: rect(W.x, W.z, 1.4, 2.5), y0: top - 0.5, y1: top + 0.04, rowH: 0.1, row: ROW.ARCH, amp: 0.02, erosion: E(0.01), capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.z - W.z) * 1.15 + 0.3, capRings: 2 }));
    collision.addBox({ x: W.x, z: W.z, hx: 1.4, hz: 2.5, y0: top - 1, y1: top + 0.04, walkable: true, climbable: false, blocksCamera: false });
    for (const s of [-1, 1]) {
      const z = W.z + s * 2.85;
      bins.arch.push(prism(strata, { outline: rect(W.x + 0.9, z, 0.42, 0.42), y0: top - 0.6, y1: top + (s > 0 ? 3.1 : 2.2), rowH: q(0.1), amp: 0.035, erosion: E(0.04), seed: 640 + s, scale: (v) => 1 + 0.16 * smoothstep(0.9, 1, v) }));
      collision.addBox({ x: W.x + 0.9, z, hx: 0.46, hz: 0.46, y0: top - 1, y1: top + (s > 0 ? 3.1 : 2.2), walkable: false });
    }
    // a resting stone on the landing's north side, set facing the drop: a long dressed block on two short
    // ones, its top worn smooth, where whoever was going down sat a while first and looked at where they were going
    {
      const bz = W.z - 1.9, bx = W.x + 0.2, by = top + 0.04;
      for (const dx of [-0.55, 0.55]) bins.arch.push(prism(strata, { outline: rect(bx + dx, bz, 0.16, 0.22), y0: by - 0.1, y1: by + 0.36, rowH: q(0.06), amp: 0.02, erosion: E(0.03), seed: 645 + dx * 10 }));
      bins.arch.push(prism(strata, { outline: rect(bx, bz, 0.82, 0.26, 0.02), y0: by + 0.36, y1: by + 0.5, rowH: q(0.07), amp: 0.015, erosion: E(0.02), seed: 647,
        capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.x - bx) * 0.9 + 0.4, scale: (v) => 1 - 0.04 * smoothstep(0.6, 1, v) }));
      collision.addBox({ x: bx, z: bz, hx: 0.82, hz: 0.26, y0: by - 0.2, y1: by + 0.5, walkable: true, climbable: false, blocksCamera: false });
    }
    // all of this out east goes in batches of its own, so it is culled (and left out of the shadow pass)
    // whenever he is in the valley looking anywhere else
    for (const k in from) binsEast[k] = bins[k].splice(from[k]);
  }

  // ------------------------------------------------------------------ batches
  const addBatch = (name, list, mat, cast = true) => {
    if (!list.length) return null;
    const m = new THREE.Mesh(mergeSed(list), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true;
    // (a square of it at a time: what is behind him, or out of the sun's box, is not drawn; shadows from a coarser copy)
    group.add(...pieces(m, { size: 40, sizes: cast ? [0.14, 0.28] : [], far: [84, 168], shadow: 1 }));
  };
  addBatch('stone', bins.stone, mats.stone);
  addBatch('cliffs', bins.cliffs, mats.stone, false);
  addBatch('architecture', bins.arch, mats.arch);
  addBatch('floors', bins.floor, mats.floor, false);
  addBatch('stone-east', binsEast.stone || [], mats.stone);
  addBatch('architecture-east', binsEast.arch || [], mats.arch);
  addBatch('floors-east', binsEast.floor || [], mats.floor, false);

  const env = { strata, shared, mats, group, collision, detail, rng, T, E, q };
  const flora = buildFlora(env);
  const fauna = buildFauna(env);
  const water = buildWater(env);
  const sky = buildSky(env);
  const distance = buildDistance(env);

  const sunDir = new THREE.Vector3(-0.60, 0.62, 0.34).normalize();
  sky.setSun(sunDir);
  // soft warm fill inside the chamber (the sun only enters through the oculus and the door)
  const lamp = new Lamp(0xffe2b8, 14, 13, 1.6); lamp.position.set(C.x, F + 3.0, C.z); group.add(lamp);

  let triangles = 0; group.traverse((o) => { if (o.isMesh && o.geometry.index) triangles += o.geometry.index.count / 3 * (o.isInstancedMesh ? o.count : 1); });

  return {
    name: 'The First Stratum', group, collision, strata, shared, mats, site: SITE, ledges, triangles,
    spawn: { x: C.x, y: F + 0.15, z: C.z, yaw: Math.PI },
    sun: { dir: sunDir, color: new THREE.Color(1.0, 0.94, 0.82), intensity: 2.5 },
    hemi: { sky: new THREE.Color('#d6ddd2'), ground: new THREE.Color('#b59a7c'), intensity: 1.75 },
    sky: null, fog: { color: new THREE.Color('#d8d3bf'), density: 0.0017 },
    water, flora, fauna, skyDome: sky, distance,
    update(dt, time, camera, player) {
      shared.uTime.value = time;
      water.update(dt, time, camera, player);
      flora.update(dt, time, player);
      fauna.update(dt, time, camera, player);
      sky.update(camera, time);
    },
    setPalette(name) { strata.setPalette(name); shared.uDust.value.copy(strata.colors.sand); water.setPalette(strata.colors); flora.setPalette(strata.colors); },
  };
}
