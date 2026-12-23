// Sedimentary flora: trees whose trunks are twisted strata and whose canopies are
// stacked mineral plates, plus instanced ground plants with banded leaves.

import * as THREE from 'three';
import { TAU, lerp, clamp01, smoothstep, makeRng, fbm2, noise2 } from '../core/math.js';
import { ROW, stratify, mergeSed } from './strata.js';
import { sedimentMaterial } from './sedimentMaterial.js';
import { butte, sweep } from './sedgen.js';
import { pieces, flocks } from './lod.js';
import { SITE, WATER_Y, WAY_END, pathDist, streamDist, wayDist } from './layout.js';

const TREES = [
  [-7.5, -5.5, 1.1, 1], [-1.5, -15.5, 1.25, 2], [10.5, -9.5, 0.95, 3], [-7.3, 5.0, 1.0, 4], [9.5, 9.5, 1.15, 5],
  [15.5, -27.5, 1.05, 6], [-13, -12.5, 0.9, 7], [19.5, 2.2, 1.0, 8], [-7.8, 27.5, 0.95, 9], [8.6, 30.5, 1.1, 10], [-6, -33, 1.0, 11], [31, -17, 0.9, 12],
];

function tree(env, wood, leaf, x, z, scale, seed) {
  const { strata, T, E, q, detail } = env, r = makeRng(seed * 977 + 5);
  const y0 = T(x, z) - 0.5, H = (4.6 + r() * 1.8) * scale;
  const bendA = r() * TAU, bend = 0.5 + r() * 0.7, turns = (1.2 + r() * 1.4) * r.sign(), lobesN = r.int(3, 5);
  const P = new THREE.Vector3();
  const trunk = (t, o) => {
    const s = Math.sin(t * Math.PI * 0.9);
    o.set(x + Math.cos(bendA) * bend * s * t + Math.cos(bendA + 2 + t * 4) * 0.22 * t, y0 + t * H, z + Math.sin(bendA) * bend * s * t + Math.sin(bendA + 2 + t * 4) * 0.22 * t);
  };
  const nu = Math.round(18 * detail), nv = Math.round(46 * detail);
  const rad = (t, th) => (0.2 + 0.42 * Math.pow(1 - t, 2.4) + 0.5 * Math.pow(Math.max(0, 1 - t * 9), 2)) * scale * (1 + 0.2 * Math.sin(th * lobesN + t * turns * TAU)) * (1 + 0.07 * Math.sin(t * 31 + seed));
  wood.push(sweep(strata, {
    row: ROW.WOOD, nu, nv, path: trunk, radius: rad, ref: new THREE.Vector3(1, 0, 0), amp: 0.045, erosion: E(0.02), erosionFreq: 3, seed,
    coord: (p, i) => { const j = Math.floor(i / nu), u = (i % nu) / nu; return (j / nv) * H * 0.9 + u * 0.55 * Math.sign(turns) + seed; },
  }));
  env.collision.addCylinder({ x, z, r: 0.52 * scale, y1: y0 + H, walkable: false, blocksCamera: false });

  // limbs
  const tips = [];
  trunk(1, P); tips.push([P.clone(), 1.25]);
  const nb = r.int(3, 4);
  for (let b = 0; b < nb; b++) {
    const t0 = 0.5 + 0.38 * (b / nb) + r() * 0.06, a = bendA + b * TAU / nb + r() * 0.8, len = (1.5 + r() * 1.3) * scale, up = 0.5 + r() * 0.5;
    const base = new THREE.Vector3(); trunk(t0, base);
    const limb = (t, o) => o.set(base.x + Math.cos(a) * len * t, base.y + up * len * (t * 0.5 + t * t * 0.5), base.z + Math.sin(a) * len * t);
    const r0 = rad(t0, 0) * 0.62, lu = Math.round(10 * detail), lv = Math.round(14 * detail);
    wood.push(sweep(strata, {
      row: ROW.WOOD, nu: lu, nv: lv, path: limb, radius: (t) => lerp(r0, 0.07 * scale, Math.pow(t, 0.7)), ref: new THREE.Vector3(0, 1, 0), amp: 0.025, erosion: E(0.01), seed: seed + b,
      coord: (p, i) => Math.floor(i / lu) / lv * len + ((i % lu) / lu) * 0.4 + b * 1.7 + seed,
    }));
    limb(1, P); tips.push([P.clone(), 0.85 + r() * 0.3]);
  }
  // canopy: shelves of mineralised foliage
  tips.forEach(([c, k], ti) => {
    const n = r.int(3, 5);
    let y = c.y - 0.25 * n * 0.5;
    for (let i = 0; i < n; i++) {
      const f = 1 - Math.abs(i / (n - 1) - 0.4) * 1.3, R = (0.7 + 1.25 * Math.max(0.15, f)) * k * scale * (0.85 + r() * 0.3);
      const th = 0.12 + r() * 0.12, cx = c.x + (r() - 0.5) * 0.9 * k, cz = c.z + (r() - 0.5) * 0.9 * k;
      leaf.push(butte(strata, {
        row: ROW.LEAF, x: cx, z: cz, y0: y, height: th, radius: R, sx: 1 + r() * 0.35, yaw: r() * TAU, lobes: 0.26, lobeFreq: 1.7, lobeV: 0,
        profile: [[0, 0.72], [0.5, 1.0], [1, 0.8]], rowH: 0.085, segs: Math.round((12 + R * 6) * detail), capRows: 2, bottomRows: 2, capRise: 0.05 + 0.04 * R,
        amp: 0.035, erosion: E(0.02), erosionFreq: 2.4, fracture: 0, minBed: 0, seed: seed * 31 + ti * 7 + i,
        coord: (p) => p.y * 0.9 + Math.hypot(p.x - cx, p.z - cz) * 0.2 + seed + i * 0.37,
        mask: (p) => clamp01(Math.hypot(p.x - cx, p.z - cz) / R),
      }));
      y += th + 0.14 + r() * 0.2;
    }
  });
}

/** One clump of banded blades (local space, y up). */
function clumpGeometry(kind, seed) {
  const r = makeRng(seed), pos = [], sed = [], idx = [];
  const blades = kind === 'reed' ? 5 : 6, segs = 3;
  for (let b = 0; b < blades; b++) {
    const a = b / blades * TAU + r() * 0.7;
    const len = kind === 'reed' ? 0.55 + r() * 0.5 : 0.22 + r() * 0.16;
    const lean = kind === 'reed' ? 0.12 + r() * 0.3 : 0.9 + r() * 0.35, w = kind === 'reed' ? 0.035 + r() * 0.02 : 0.07 + r() * 0.03;
    const off = r() * 2, base = pos.length / 3, ca = Math.cos(a), sa = Math.sin(a), r0 = kind === 'reed' ? 0.05 + r() * 0.08 : 0.02;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, bend = lean * t * t;
      const out = r0 + len * (kind === 'reed' ? Math.sin(bend) * 0.9 * t : t * Math.cos(0.5 - t * 0.9));
      const up = len * (kind === 'reed' ? t * Math.cos(bend * 0.6) : 0.28 * Math.sin(t * 2.4) + 0.03);
      const hw = w * (kind === 'reed' ? (1 - t * 0.85) : Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)));
      // three verts across: a folded blade (mid rib raised/lowered)
      for (const k of [-1, 0, 1]) {
        pos.push(ca * out - sa * hw * k, up - (k === 0 ? hw * 0.5 : 0), sa * out + ca * hw * k);
        sed.push(t * len * 0.9 + off, 0.72 + 0.4 * t, t * t);
      }
      if (s < segs) {
        const i0 = base + s * 3;
        idx.push(i0, i0 + 1, i0 + 3, i0 + 1, i0 + 4, i0 + 3, i0 + 1, i0 + 2, i0 + 4, i0 + 2, i0 + 5, i0 + 4);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// The Listening Hollow (hollowfolk/hollow.js) is lived in: its ground is trodden bare, thinning to a
// few plants at the edge, and so is the path in from the valley stones.
const HOLLOW_C = [-12.7, 9.3], HOLLOW_PATH = [[-8.3, 1.9], [-12.2, 8.0]];
function hollowClear(x, z, r) {
  const d = Math.hypot(x - HOLLOW_C[0], z - HOLLOW_C[1]);
  if (d < 5.2) return true;
  if (d < 7.2 && r() < (7.2 - d) / 2) return true;
  const [a, b] = HOLLOW_PATH, ex = b[0] - a[0], ez = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)));
  return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) < 1.3;
}

export function buildFlora(env) {
  const { strata, shared, mats, group, T, detail } = env;
  const wood = [], leaf = [];
  for (const [x, z, s, seed] of TREES) tree(env, wood, leaf, x, z, s, seed);
  const canopyMat = sedimentMaterial(shared, { row: ROW.LEAF, dust: 0.1, lam: 80, wobble: 0.35, sway: 0.03 });
  const mw = new THREE.Mesh(mergeSed(wood), mats.wood); mw.castShadow = mw.receiveShadow = true; mw.name = 'trunks'; group.add(...pieces(mw, { size: 40 }));
  const ml = new THREE.Mesh(mergeSed(leaf), canopyMat); ml.castShadow = ml.receiveShadow = true; ml.name = 'canopy'; group.add(...pieces(ml, { size: 40, pad: 0.4 }));

  // ground plants
  const plantMat = sedimentMaterial(shared, { row: ROW.LEAF, dust: 0, lam: 0, wobble: 0.2, sway: 0.05, side: THREE.DoubleSide, grain: 0.5 });
  const r = makeRng(4242), dummy = new THREE.Object3D();
  const kinds = { reed: [], rosette: [] };
  const want = Math.round(1700 * detail);
  for (let tries = 0, placed = 0; tries < 60000 && placed < want; tries++) {
    const x = r.range(-40, 44), z = r.range(-56, 34), h = T(x, z);
    if (h > 7.5 || h < WATER_Y - 0.16) continue;
    if (pathDist(x, z) < 1.5) continue;
    if (Math.abs(x) < 7.4 && z > 12) continue;                                    // built axis
    if (Math.hypot(x - SITE.dais.x, z - SITE.dais.z) < 4.0 || Math.hypot(x - SITE.totem.x, z - SITE.totem.z) < 1.7) continue;
    if (hollowClear(x, z, r)) continue;
    const slope = Math.abs(T(x + 0.4, z) - h) + Math.abs(T(x, z + 0.4) - h);
    if (slope > 0.42) continue;
    const sd = streamDist(x, z), wet = 1 - smoothstep(0.5, 6.5, sd - 2.5), patch = smoothstep(0.52, 0.7, fbm2(x * 0.09 + 5, z * 0.09 - 3, 3));
    const dens = Math.max(wet * 0.95, patch * 0.5) + 0.03;
    if (r() > dens) continue;
    const kind = (h < WATER_Y + 0.25 || (wet > 0.5 && r() < 0.7)) ? 'reed' : (r() < 0.3 ? 'reed' : 'rosette');
    const s = (kind === 'reed' ? 0.8 + r() * 0.9 : 0.7 + r() * 0.7) * (0.8 + 0.5 * Math.max(wet, patch));
    kinds[kind].push([x, h - 0.03, z, s, r() * TAU]);
    placed++;
  }
  // down Kolu's Way: dry country, so sparse. Tufts at the foot of the walls and in patches on the
  // shelves, a few reeds just past the Low Gate where the old bed still keeps some damp, none on the track
  {
    const o = {}, wantW = Math.round(380 * detail);
    for (let tries = 0, placed = 0; tries < 24000 && placed < wantW; tries++) {
      const x = r.range(44, WAY_END), z = r.range(-17, 17), d = wayDist(x, z, o);
      if (d > o.hw + 0.8 || pathDist(x, z) < 1.3) continue;
      const h = T(x, z), slope = Math.abs(T(x + 0.4, z) - h) + Math.abs(T(x, z + 0.4) - h);
      if (slope > 0.42) continue;
      const edge = smoothstep(o.hw - 2.6, o.hw, d), patch = smoothstep(0.5, 0.72, fbm2(x * 0.11 - 7, z * 0.11 + 2, 3));
      const damp = (1 - smoothstep(47, 62, x)) * (1 - smoothstep(0.8, 2.6, d));
      if (r() > Math.max(edge * 0.55, patch * 0.42, damp * 0.85) + 0.02) continue;
      const kind = damp > 0.35 && r() < 0.8 ? 'reed' : 'rosette';
      kinds[kind].push([x, h - 0.03, z, (kind === 'reed' ? 0.7 + r() * 0.7 : 0.5 + r() * 0.6) * (0.85 + 0.3 * patch), r() * TAU]);
      placed++;
    }
  }
  // the stair: tufts rooted in the joints between treads and along the foot of the parapets, thicker where
  // fewer feet go, toward the sides and further down
  {
    const sr = makeRng(1313), W = SITE.waydown, top = T(W.x, W.z), run = 0.78, rise = 0.5, x0 = WAY_END + 0.15;
    for (let i = 1; i < 30; i++) {
      const n = Math.round((1 + i * 0.12) * Math.min(1, detail * 1.4));
      for (let k = 0; k < n; k++) {
        const side = sr() < 0.5 ? -1 : 1, edge = sr() < 0.7, z = W.z + side * (edge ? 1.5 + sr() * 0.5 : sr() * 1.4);
        const x = x0 + i * run + 0.06 + sr() * 0.06, y = top - (i + 0.6) * rise - 0.02;   // in the back of tread i, against the riser above
        if (!edge && sr() > i / 30) continue;
        kinds.rosette.push([x, y, z, 0.35 + sr() * 0.4, sr() * TAU]);
      }
    }
  }
  const meshes = [], sets = [];
  for (const kind of ['reed', 'rosette']) {
    const list = kinds[kind];
    if (!list.length) continue;
    const m = new THREE.InstancedMesh(clumpGeometry(kind, kind === 'reed' ? 3 : 8), plantMat, list.length);
    list.forEach(([x, y, z, s, a], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, a, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.instanceMatrix.needsUpdate = true; m.castShadow = false; m.receiveShadow = true; m.name = 'plants-' + kind;
    for (const F of flocks(m, list.map(([x, y, z]) => [x, y, z]))) { group.add(F.m); meshes.push(F.m); sets.push({ m: F.m, kind, list: F.list }); }
  }
  // pebbles and fallen stone: gathered at the foot of the walls and around the ruins, sparse in the open
  {
    const pr = makeRng(9191), stones = [];
    const wantS = Math.round(900 * detail);
    for (let tries = 0; tries < 40000 && stones.length < wantS; tries++) {
      const x = pr.range(-44, 48), z = pr.range(-58, 40), h = T(x, z);
      if (h < WATER_Y + 0.05 || h > 9) continue;
      if (pathDist(x, z) < 1.1) continue;
      if (Math.abs(x) < 4.6 && z > 12) continue;
      if (Math.hypot(x - SITE.dais.x, z - SITE.dais.z) < 4.2) continue;
      const ruin = 1 - smoothstep(7, 15, Math.hypot(x - SITE.ruins.x, z - SITE.ruins.z)), roll = pr();
      if (roll > 0.035 + 0.9 + 0.5 * ruin) continue;
      const slope = Math.abs(T(x + 0.3, z) - h) + Math.abs(T(x, z + 0.3) - h);
      if (slope > 0.5) continue;
      let rise = 0;
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; rise = Math.max(rise, T(x + Math.cos(a) * 2.4, z + Math.sin(a) * 2.4) - h); }
      const talus = smoothstep(0.6, 2.2, rise);
      if (roll > 0.035 + 0.9 * talus + 0.5 * ruin) continue;
      const big = pr() < 0.08 + 0.12 * talus;
      const sc = big ? 0.22 + pr() * 0.30 : 0.045 + pr() * 0.11;
      stones.push([x, h, z, sc, pr() * TAU, pr()]);
    }
    // down Kolu's Way: scree at the foot of every wall, gravel the river left on the shelves
    {
      const pw = makeRng(9393), o = {}, wantW = Math.round(360 * detail);
      for (let tries = 0, put = 0; tries < 20000 && put < wantW; tries++) {
        const x = pw.range(44, WAY_END), z = pw.range(-17, 17), d = wayDist(x, z, o);
        if (d > o.hw + 0.8 || pathDist(x, z) < 0.9) continue;
        const h = T(x, z), slope = Math.abs(T(x + 0.3, z) - h) + Math.abs(T(x, z + 0.3) - h);
        if (slope > 0.5) continue;
        const talus = smoothstep(o.hw - 3, o.hw + 0.4, d), gravel = smoothstep(0.55, 0.75, fbm2(x * 0.2 + 11, z * 0.2, 2));
        if (pw() > 0.04 + 0.85 * talus + 0.4 * gravel) continue;
        const big = pw() < 0.06 + 0.16 * talus, sc = big ? 0.2 + pw() * 0.34 : 0.045 + pw() * 0.1;
        stones.push([x, h, z, sc, pw() * TAU, pw()]); put++;
      }
    }
    const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, n = P.count, sed = new Float32Array(n * 3);
    const gr = makeRng(77);
    const lump = Array.from({ length: 6 }, () => [gr() * TAU, gr() * TAU, 0.08 + gr() * 0.1]);
    for (let i = 0; i < n; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      let k = 1;
      for (const [a, b, m] of lump) k += m * Math.sin(x * 2.1 + a) * Math.cos(z * 1.9 + b + y);
      x *= k * 1.15; z *= k * 0.95; y = (y * k) * 0.55;
      if (y < -0.18) y = -0.18 + (y + 0.18) * 0.2;                                   // flat underside, sits in the sand
      P.setXYZ(i, x, y, z);
      sed[i * 3] = y * 1.4 + x * 0.25; sed[i * 3 + 1] = 0.70 + 0.25 * clamp01(y * 2 + 0.5); sed[i * 3 + 2] = 0;
    }
    g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
    g.deleteAttribute('uv'); g.computeVertexNormals();
    const m = new THREE.InstancedMesh(g, mats.stone, stones.length);
    stones.forEach(([x, y, z, sc, a, t], i) => {
      dummy.position.set(x, y - sc * 0.08, z); dummy.rotation.set((t - 0.5) * 0.4, a, (t - 0.5) * 0.3);
      dummy.scale.set(sc * (0.8 + 0.4 * t), sc, sc * (1.2 - 0.4 * t)); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true; m.castShadow = false; m.receiveShadow = true; m.name = 'pebbles';
    for (const F of flocks(m, stones.map(([x, y, z]) => [x, y, z]), 40, 0)) { group.add(F.m); meshes.push(F.m); sets.push({ m: F.m, kind: 'pebble', list: F.list }); }
  }
  return {
    meshes, count: kinds.reed.length + kinds.rosette.length,
    /**
     * Take away every plant and pebble that `gone(x, y, z, kind)` says should not be there (growing
     * through something built later: a wall, a step, a pot, a hearth). Kept instances are packed down.
     */
    clear(gone) {
      const m4 = new THREE.Matrix4();
      for (const S of sets) {
        let k = 0;
        S.list = S.list.filter((p, i) => {
          if (gone(p[0], p[1], p[2], S.kind)) return false;
          S.m.getMatrixAt(i, m4);
          S.m.setMatrixAt(k++, m4); return true;
        });
        S.m.count = k; S.m.instanceMatrix.needsUpdate = true;
      }
    },
    update(dt, time, player) { if (player) shared.uPlayer.value.set(player.x, player.y, player.z, 1); },
    setPalette() {},
  };
}
