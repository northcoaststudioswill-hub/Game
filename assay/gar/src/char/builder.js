// Builds a complete GAR character from a definition: sculpted, skinned body, face, hands,
// hair, fitted armour, equipment. Everything is generated once and cached per definition.
import * as THREE from 'three';
import { mesh as surfaceNets, sampleGrid, bakeAO, smax, smin, ellipsoid, cone } from '../core/sdf.js';
import { layout, buildSkeleton, PARENT } from './skeleton.js';
import { bodySculpt, headSculpt, handSculpt, shell, trim, M, lerp3, add3, FACE } from './anatomy.js';
import { faceTextures, eyeShape, faceUV } from './face.js';
import { Face } from './expression.js';
import { makeMaterial, wearState, irisTextures } from '../render/materials.js';
import { buildGear } from './gear.js';
import { buildHair } from './hair.js';
import { Baked } from './baked.js';

const D2R = Math.PI / 180;

// A field sampled on a grid, for fast repeated queries of an expensive sculpt.
export function field(fn, box, h) {
  const [x0, y0, z0, x1, y1, z1] = box;
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  // exact within 9 cm of the skin, where plate, trim and occlusion read it; beyond that only the side matters
  const F = sampleGrid(fn, new Float32Array(nx * ny * nz), x0, y0, z0, nx, ny, nz, h, 0.09);
  const at = (i, j, k) => F[i + nx * (j + ny * k)];
  const d = (x, y, z) => {
    const fx = (x - x0) / h, fy = (y - y0) / h, fz = (z - z0) / h;
    if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) return fn(x, y, z);
    const i = fx | 0, j = fy | 0, k = fz | 0, tx = fx - i, ty = fy - j, tz = fz - k;
    const c00 = at(i, j, k) * (1 - tx) + at(i + 1, j, k) * tx, c10 = at(i, j + 1, k) * (1 - tx) + at(i + 1, j + 1, k) * tx;
    const c01 = at(i, j, k + 1) * (1 - tx) + at(i + 1, j, k + 1) * tx, c11 = at(i, j + 1, k + 1) * (1 - tx) + at(i + 1, j + 1, k + 1) * tx;
    return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz;
  };
  return { d };
}

// Skin weights from a sculpt's primitive influences, optionally restricted to some bones.
function weightsFor(sculpt, pos, index, soft, allowed, fixed) {
  const n = pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let v = 0; v < n; v++) {
    let acc = {};
    const X = pos[v * 3], Y = pos[v * 3 + 1], Z = pos[v * 3 + 2];
    if (fixed && typeof fixed !== 'function') acc = { ...fixed };
    else {
      // (which bones may move it, and what it must go with, can differ from place to place: a trouser leg is one leg's or the
      // other's, and the skirt under a tasset goes where the tasset goes)
      const al = typeof allowed === 'function' ? allowed(X, Y, Z) : allowed, fx = fixed && fixed(X, Y, Z), kf = fx ? fx.k : 0;
      if (kf < 1) {
        const inf = sculpt.influences(X, Y, Z, soft);
        for (const [o, w] of inf) {
          let b = o.bone;
          if (al && !al.includes(b)) { b = nearestAllowed(b, al); if (!b) continue; }
          acc[b] = (acc[b] || 0) + w;
        }
        if (!Object.keys(acc).length) acc[al ? al[0] : 'pelvis'] = 1;
      }
      if (kf > 0) { const t = Object.values(acc).reduce((s, w) => s + w, 0) || 1; for (const b in acc) acc[b] *= (1 - kf) / t; for (const b in fx.w) acc[b] = (acc[b] || 0) + fx.w[b] * kf; }
    }
    const top = Object.entries(acc).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const tot = top.reduce((s, e) => s + e[1], 0);
    top.forEach(([b, w], i) => { si[v * 4 + i] = index[b]; sw[v * 4 + i] = w / tot; });
  }
  return { si, sw };
}
function nearestAllowed(b, allowed) {
  // walk up the hierarchy, then down to a child that is allowed
  let p = b;
  while (p) { if (allowed.includes(p)) return p; p = PARENT[p]; }
  for (const a of allowed) { let q = a; while (q) { if (q === b) return a; q = PARENT[q]; } }
  return null;
}

// Mesh a field and package it as an indexed geometry with occlusion and, when asked, groups by region.
function geomFrom(fn, box, h, opts = {}) {
  const m = surfaceNets(fn, box, h, opts);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
  g.setIndex(new THREE.BufferAttribute(m.idx, 1));
  const ao = bakeAO(opts.aoField || fn, m.pos, m.nrm, opts.aoScale ?? 0.018);
  g.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
  // planar uv from rest position, for any shader that wants it
  const uv = new Float32Array((m.pos.length / 3) * 2);
  for (let i = 0; i < m.pos.length / 3; i++) { uv[i * 2] = m.pos[i * 3] + m.pos[i * 3 + 2]; uv[i * 2 + 1] = m.pos[i * 3 + 1]; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// Split a geometry's triangles into material groups by the dominant region of each vertex.
function groupByRegion(g, sculpt, regions, soft, over = null) {
  const pos = g.attributes.position.array, idx = g.index.array;
  const n = pos.length / 3, reg = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    const inf = sculpt.influences(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], soft);
    const acc = {};
    for (const [o, w] of inf) acc[o.region || regions[0]] = (acc[o.region || regions[0]] || 0) + w;
    let best = regions[0], bw = -1;
    for (const r in acc) if (acc[r] > bw) { bw = acc[r]; best = r; }
    reg[v] = Math.max(0, regions.indexOf(over?.(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]) || best));
  }
  const buckets = regions.map(() => []);
  for (let t = 0; t < idx.length; t += 3) {
    const a = reg[idx[t]], b = reg[idx[t + 1]], c = reg[idx[t + 2]];
    const r = (a === b || a === c) ? a : (b === c ? b : a);
    buckets[r].push(idx[t], idx[t + 1], idx[t + 2]);
  }
  const all = []; g.clearGroups();
  let start = 0;
  buckets.forEach((bk, i) => { if (bk.length) { g.addGroup(start, bk.length, i); for (const v of bk) all.push(v); start += bk.length; } });
  g.setIndex(all);
  return reg;
}

function dropTriangles(g, keep) {
  const idx = g.index.array, out = [];
  for (let t = 0; t < idx.length; t += 3) if (keep(idx[t], idx[t + 1], idx[t + 2])) out.push(idx[t], idx[t + 1], idx[t + 2]);
  g.setIndex(out);
}

const boxAround = (pts, pad) => {
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const p of pts) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i] - pad); b[i + 3] = Math.max(b[i + 3], p[i] + pad); }
  return b;
};

// ------------------------------------------------------------------------------------------
// buildCharacter runs to the end at once. buildCharacterAsync gives the page a frame whenever it has
// worked for `slice` ms, between pieces, so a figure can be built while something else is on screen.
// (Its meshes are fetched ready made where they have been baked: see baked.js.)
const bite = (it, c) => { const was = Baked.turn(c); try { return it.next(); } finally { Baked.turn(was); } };
const built = (def, opts, c, v) => { if (c.rec) Baked.rec(def, opts, c.rec); return v; };
export function buildCharacter(def, opts = {}) { const it = buildSteps(def, opts), c = Baked.open(def, opts); let r; while (!(r = bite(it, c)).done); return built(def, opts, c, r.value); }
export async function buildCharacterAsync(def, opts = {}, slice = 40) {
  await Baked.want(def, opts); const it = buildSteps(def, opts), c = Baked.open(def, opts); let t = performance.now();
  for (;;) {
    const r = bite(it, c); if (r.done) return built(def, opts, c, r.value);
    let ms = typeof slice === 'function' ? slice() : slice;
    while (ms < 0) { await new Promise(res => setTimeout(res, 120)); ms = slice(); t = performance.now(); }   // held: the player is moving, and a build step would be a hitch
    if (performance.now() - t > ms) {
      // a short slice means something is on screen and must keep its frames: wait for the next frame to be drawn
      // before taking another bite (and do not hang if the tab is hidden and frames stop)
      await new Promise(res => { if (ms >= 20 || typeof requestAnimationFrame !== 'function') return setTimeout(res, 0); let done = false; const go = () => { if (!done) { done = true; res(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 200); });
      t = performance.now();
    }
  }
}
function* buildSteps(def, opts = {}) {
  const t0 = performance.now();
  const q = opts.quality ?? 1;               // 1 = full, 0.6 = crowd
  const J = layout(def), H = def.height, u = H / 1.86;
  const sk = buildSkeleton(J);
  const root = new THREE.Group(); root.name = def.name;
  root.add(sk.bones.root);
  const wear = wearState();
  const pal = def.palette;
  const mat = {};
  const near = opts.coarse ? {} : { close: def.worn ?? 0.35 }, mk = (key, kind, o = {}) => (mat[key] = makeMaterial(kind, { ...o, ...near, ...(key === 'under' && !opts.coarse && def.gear?.plate !== false ? { quilt: true } : {}) }, wear));
  mk('skin', 'skin', { color: def.skin });
  if (def.palms) mk('palm', 'skin', { color: def.skin, vcol: true });
  mk('face', 'skin', { color: def.skin, vcol: true, face: true });
  mk('lip', 'lip', { color: def.lip || new THREE.Color(def.skin).lerp(new THREE.Color('#a05a50'), 0.4).getStyle() });
  mk('cloth', 'cloth', { color: pal.cloth });
  mk('under', 'cloth', { color: pal.under || pal.cloth });
  mk('scarf', 'cloth', { color: pal.scarf || pal.under || pal.cloth });
  // the layers of a man's clothes, each its own cloth: a coat, a mantle over it, trousers under it
  mk('coat', 'cloth', { color: pal.coat || pal.cloth });
  mk('mantle', 'cloth', { color: pal.mantle || pal.coat || pal.cloth });
  mk('trouser', 'cloth', { color: pal.trouser || pal.under || pal.cloth });
  mk('boot', 'boot', { color: pal.boot || '#2f231b' });
  mk('glove', 'glove', { color: pal.glove || '#3a2a20' });
  mk('leather', 'leather', { color: pal.leather || '#3b2a1f' });
  mk('plate', 'plate', { color: pal.plate || '#ece3cf' });
  mk('gilt', 'gilt', { color: pal.gilt || '#d9a94a' });
  mk('bronze', 'bronze', { color: pal.bronze || '#9c6a3a' });
  mk('steel', 'steel', { color: pal.steel || '#c9ccd0' });
  mk('accent', 'plate', { color: pal.accent || pal.cloth, clearcoat: 0.8, ccRough: 0.15, rough: 0.4 });
  if (pal.stole) mk('stole', 'cloth', { color: pal.stole });
  if (pal.stone) mat.stone = new THREE.MeshStandardMaterial({ color: pal.stone, roughness: 0.14, metalness: 0.1, emissive: pal.stone, emissiveIntensity: 0.22 });
  mk('hair', 'hair', { color: def.hair.color });
  mk('hairCap', 'hair', { color: new THREE.Color(def.hair.color).multiplyScalar(0.9).getStyle(), strand: true });
  mk('hairS', 'hair', { color: def.hair.color, strand: true, vcol: true, side: THREE.DoubleSide });
  mk('hairM', 'hair', { color: '#ffffff', strand: true, vcol: true });
  if (def.hair.beard) mk('beard', 'hair', { color: '#ffffff', strand: true, vcol: true });
  mk('dark', 'dark', {});

  const meshes = [];
  const addSkinned = (geo, material, name) => {
    const m = new THREE.SkinnedMesh(geo, material);
    m.name = name; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    root.add(m); m.bind(sk.skeleton, new THREE.Matrix4());
    meshes.push(m);
    return m;
  };

  // ---- body
  const body = bodySculpt(def, J);
  const bb = boxAround(Object.values(J), 0.14 * u);
  bb[1] = -0.02; bb[4] = J.head[1] + 0.05 * u;
  const bodyF = Baked.playing ? { d: (x, y, z) => body.d(x, y, z) } : field((x, y, z) => body.d(x, y, z), bb, 0.008 * u);   // (asked a handful of things when the meshes are ready made: the sculpt itself can answer)
  yield;
  // armour first: the body under it is hidden
  const gear = buildGear(def, J, body, bodyF, { u, mat, q });
  const covered = (x, y, z) => { for (const c of gear.covers) if (c(x, y, z) < -0.006 * u) return true; return false; };
  // an arm with no plate on it is the thinnest thing there is to find: a step wider than its radius missed most of it, and left a stick
  const slim = def.gear?.plate === false && !opts.coarse, bodyH = slim ? Math.min(0.0115 * u / q, 0.0145 * u) : 0.0115 * u / q;
  yield;
  const regions = ['cloth', 'skin', 'boot'];
  const bg = Baked.geo('body', () => {
  const bg = geomFrom((x, y, z) => body.d(x, y, z), bb, bodyH, { aoField: (x, y, z) => Math.min(body.d(x, y, z), gear.solid(x, y, z)) });
  // sleeves rolled: from the turned band down it is his own arm (it was cloth to the wrist, and a bare hand turned palm up
  // showed a knob of itself through it). The join is under the band
  const bareArm = def.gear?.cuffs && def.gloved === false && (def.gear.sleeves?.to ?? 0.2) < 0.4 ? (x, y, z) => {
    const s = x < 0 === J.handR[0] < 0 ? 'R' : 'L', e = J['fore' + s], w = J['hand' + s], d = [w[0] - e[0], w[1] - e[1], w[2] - e[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = ((x - e[0]) * d[0] + (y - e[1]) * d[1] + (z - e[2]) * d[2]) / l2;
    return t > 0.22 && Math.hypot(x - e[0] - d[0] * t, y - e[1] - d[1] * t, z - e[2] - d[2] * t) < 0.07 * u ? 'skin' : null; }
    // the rank and file are cut so coarsely that a corner here and there at the throat was read as neck: skin through the doublet. Below the collar's edge it is cloth
    : opts.coarse && def.gear?.plate !== false ? (x, y, z) => (y < J.neck[1] + 0.034 * u && y > J.neck[1] - 0.14 * u && Math.abs(x) < 0.13 * u ? 'cloth' : null) : null;
  groupByRegion(bg, body, regions, 0.012 * u, bareArm);
  {
    const p = bg.attributes.position.array, cov = new Uint8Array(p.length / 3);
    // the head brings its own neck; the body's stops inside the collar, so there is one neck, not two
    const nk0 = J.neck[1] + 0.022 * u, inNeck = (x, y, z) => y > nk0 && Math.hypot(x - J.neck[0], z - J.neck[2]) < 0.085 * u;
    for (let v = 0; v < cov.length; v++) cov[v] = (covered(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]) || inNeck(p[v * 3], p[v * 3 + 1], p[v * 3 + 2])) ? 1 : 0;
    // keep groups consistent: rebuild per group
    const idx = bg.index.array, groups = bg.groups.map(g => ({ ...g }));
    const out = []; bg.clearGroups(); let start = 0;
    for (const gr of groups) {
      const before = out.length;
      for (let t = gr.start; t < gr.start + gr.count; t += 3) if (!(cov[idx[t]] && cov[idx[t + 1]] && cov[idx[t + 2]])) out.push(idx[t], idx[t + 1], idx[t + 2]);
      bg.addGroup(start, out.length - before, gr.materialIndex); start = out.length;
    }
    bg.setIndex(out);
    // what is left standing at the edge of that cut is drawn down inside the collar (on a coarse body it stood up out of it in points)
    if (opts.coarse && def.gear?.plate !== false) for (let v = 0; v < p.length; v += 3) if (p[v + 1] > J.neck[1] + 0.02 * u && Math.hypot(p[v] - J.neck[0], p[v + 2] - J.neck[2]) < 0.1 * u) p[v + 1] = J.neck[1] + 0.02 * u;
  }
  // tucks: where cloth meets the cut edge of a plate it is drawn in to the plate's own line
  if (gear.tucks && gear.tucks.length) {
    const p = bg.attributes.position.array, e = 0.004 * u;
    for (let v = 0; v < p.length; v += 3) for (const t of gear.tucks) {
      const x = p[v], y = p[v + 1], z = p[v + 2], w = t.w(x, y, z);
      if (w <= 0) continue;
      const d = t.f.d(x, y, z) - t.max - (t.mod ? t.mod(x, y, z, Math.min(0, t.mask(x, y, z))) : 0);
      if (d <= 0) continue;
      let gx = t.f.d(x + e, y, z) - t.f.d(x - e, y, z), gy = t.f.d(x, y + e, z) - t.f.d(x, y - e, z), gz = t.f.d(x, y, z + e) - t.f.d(x, y, z - e);
      const gl = Math.hypot(gx, gy, gz) || 1;
      p[v] -= gx / gl * d * w; p[v + 1] -= gy / gl * d * w; p[v + 2] -= gz / gl * d * w;
    }
    bg.computeVertexNormals();
  }
  const bw = weightsFor(body, bg.attributes.position.array, sk.index, 0.014 * u);
  bg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(bw.si, 4));
  bg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(bw.sw, 4));
  return bg; });
  addSkinned(bg, [mat.under, mat.skin, mat.boot], 'body');
  yield;

  // ---- head
  const hp = headParts(def, J, mat, wear, q, opts.coarse || 1, sk.index);
  const hs = hp.hs, hg = hp.geo, O = J.head;
  addSkinned(hg, mat.face, 'head').onBeforeRender = hp.gaze;
  yield;
  const headBone = sk.bones.head;
  for (const o of hp.extras) headBone.add(o);
  const eyes = hp.eyes;

  // ---- hands
  for (const side of ['R', 'L']) {
    const g = Baked.geo('hand' + side, () => {
    const S = handSculpt(def, J, side), wr = J['hand' + side], tip = J['fMtip' + side];
    const box = boxAround([wr, tip, J['fTtip' + side], J['fItip' + side], J['fPtip' + side], J['fore' + side]], 0.04 * u);
    // only the hand, not the whole forearm
    const lim = lerp3(J['fore' + side], wr, 0.78);
    const g = geomFrom((x, y, z) => S.d(x, y, z), box, (def.gloved === false ? 0.0028 : 0.0035) * u / Math.sqrt(q), { aoScale: 0.008 });
    const w = weightsFor(S, g.attributes.position.array, sk.index, 0.004 * u);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(w.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w.sw, 4));
    // the valve burns (canon: the Gilding took his bones, his throat and his eyes; he kept the burns on his palms): a wheel's
    // rim across the palm and the pads of the fingers, healed pale and tight, darker at the edge
    if (def.palms) {
      const pos = g.attributes.position.array, nrm = g.attributes.normal.array, n = pos.length / 3, col = new Float32Array(n * 3), k = side === 'R' ? -1 : 1, a = (def.aPose ?? 50) * Math.PI / 180;
      const dn = [k * Math.sin(a), -Math.cos(a)], pn = [-k * Math.cos(a), -Math.sin(a)], mid = J['fM0' + side], L = Math.hypot(mid[0] - wr[0], mid[1] - wr[1]), amt = +def.palms;
      const st = (p, q2, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q2 - p))); return t * t * (3 - 2 * t); };
      for (let v = 0; v < n; v++) {
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], al = ((x - wr[0]) * dn[0] + (y - wr[1]) * dn[1]) / L, ac = (z - wr[2]) / (0.036 * u);
        const wob = 0.09 * Math.sin(ac * 5.1 + k) + 0.05 * Math.sin(ac * 11.3 + 2 * k), face = st(0.15, 0.6, nrm[v * 3] * pn[0] + nrm[v * 3 + 1] * pn[1]);
        // how deep into a burn: the rim's band, a patch on the heel of the hand, and the pads
        const d = Math.max(1 - Math.abs(al - 0.78 - wob - ac * 0.12) / 0.2, 1 - Math.hypot((al - 0.3) / 0.17, (ac + 0.45 * k) / 0.42), 1 - Math.abs(al - 1.52 - wob * 0.6) / 0.13);
        const core = st(0.18, 0.5, d) * face * amt, rim = st(-0.12, 0.12, d) * (1 - st(0.12, 0.42, d)) * face * amt, mot = 0.5 + 0.5 * Math.sin(al * 41 + ac * 17) * Math.sin(ac * 23 - al * 9);
        col[v * 3] = 1 - core * (0.2 - 0.12 * mot) - rim * 0.5; col[v * 3 + 1] = 1 - core * (0.62 - 0.16 * mot) - rim * 0.8; col[v * 3 + 2] = 1 - core * (0.62 - 0.16 * mot) - rim * 0.78;
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    return g; });
    addSkinned(g, def.gloved === false ? mat.palm || mat.skin : mat.glove, 'hand' + side);
    yield;
  }

  // ---- armour meshes
  for (const piece of gear.pieces) {
    const g = Baked.geo(piece.name, () => {
    const g = piece.make ? piece.make() : geomFrom(piece.fn, piece.box, piece.h, { aoField: piece.ao || piece.fn, aoScale: piece.aoScale ?? 0.012 });
    if (!g.index.count) return g;
    if (piece.tattr) {
      const pos = g.attributes.position.array, n = pos.length / 3, tw = new Float32Array(n * 4), uv = new Float32Array(n * 2), em = piece.emblem;
      for (let v = 0; v < n; v++) {
        piece.tattr(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], tw, v * 4);
        // an emblem is drawn in its own flat coordinates on the plate's front
        uv[v * 2] = em ? (pos[v * 3] - em.c[0]) / em.r : 9; uv[v * 2 + 1] = em ? (pos[v * 3 + 1] - em.c[1]) / em.r : 9;
      }
      g.setAttribute('tw', new THREE.BufferAttribute(tw, 4));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    const w = weightsFor(body, g.attributes.position.array, sk.index, 0.02 * u, piece.bones, piece.fixed);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(w.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w.sw, 4));
    return g; });
    if (!g.index.count) continue;
    let material = mat[piece.mat];
    if (piece.tattr) { const key = piece.mat + '+' + piece.trimMat; material = mat[key] || (mat[key] = makeMaterial(mat[piece.mat].userData.kind, { ...mat[piece.mat].userData.opts, trim: mat[piece.trimMat].color }, wear)); }
    addSkinned(g, material, piece.name);
    yield;
  }
  // equipment that rides on bones
  for (const att of gear.attached) {
    sk.bones[att.bone].add(att.obj);
    att.obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  // ---- hair locks
  if (def.hair.locks !== false) {
    const hair = buildHair(def, J, hs, mat, { quality: q / (opts.coarse || 1) });
    hair.position.set(-O[0], -O[1], -O[2]);
    const hg2 = new THREE.Group(); hg2.add(hair); headBone.add(hg2);
    hair.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  root.updateMatrixWorld(true);
  const info = { ms: Math.round(performance.now() - t0), tris: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0) };
  return {
    rest: Object.entries(sk.bones).map(([n, b]) => [n, b.position.clone(), b.quaternion.clone()]),   // standing still, for copies (crowd.js)
    def, J, root, bones: sk.bones, skeleton: sk.skeleton, meshes, mat, wear, eyes, gear,
    sockets: gear.sockets, cape: gear.cape, ram: gear.ram, info, expr: hp.expr,
  };
}

// The head on its own: sculpted face and hair mass, eyes, lids, brows and the mouth line.
// Shared by the full build and the suite's face bench. Extras are positioned in head-joint space.
export function headParts(def, J, mat, wear, q = 1, coarse = 1, skin = null) {
  const hs = headSculpt(def, J);
  const O = J.head, s = hs.s;
  const hb = [O[0] - 0.12 * s, O[1] - 0.1 * s, O[2] - 0.14 * s, O[0] + 0.12 * s, O[1] + 0.225 * s, O[2] + 0.13 * s];
  const headH = 0.002 * s / Math.sqrt(q) * coarse;   // coarse: the rank and file, seen from the fight camera, not in close-up
  const hg = Baked.geo('head', () => {
  const hg = geomFrom((x, y, z) => hs.S.d(x, y, z), hb, headH, { aoScale: 0.008 });
  // lips are a smooth vertex tint on the skin; the face's drawn features are laid over it by
  // projection straight onto the front of the head (uv = position across the face)
  {
    const pos = hg.attributes.position.array, nrm = hg.attributes.normal.array, n = pos.length / 3, col = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2), fw = new Float32Array(n);
    const sk0 = new THREE.Color(def.skin), lipC = new THREE.Color(def.lip || '#a8705c');
    for (let v = 0; v < n; v++) {
      const lx = (pos[v * 3] - O[0]) / s, ly = (pos[v * 3 + 1] - O[1]) / s;
      const wl = nrm[v * 3 + 2] > 0.2 ? hs.lipW(lx, ly) * (def.face.lipTint ?? 0.68) : 0;
      col[v * 3] = 1 + (lipC.r / sk0.r - 1) * wl; col[v * 3 + 1] = 1 + (lipC.g / sk0.g - 1) * wl; col[v * 3 + 2] = 1 + (lipC.b / sk0.b - 1) * wl;
      const f = faceUV(lx, ly);
      uv[v * 2] = f[0]; uv[v * 2 + 1] = f[1];
      fw[v] = Math.min(1, Math.max(0, (nrm[v * 3 + 2] - 0.02) / 0.3));
    }
    hg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    hg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    hg.setAttribute('fw', new THREE.BufferAttribute(fw, 1));
  }
  if (skin) {
    const hw = weightsFor(hs.S, hg.attributes.position.array, skin, 0.01 * s);
    hg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(hw.si, 4));
    hg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(hw.sw, 4));
  }
  return hg; });
  if (def.smudge) wear.uSmudge.value.set(O[0] + def.smudge[0] * s, O[1] + def.smudge[1] * s, O[2] + def.smudge[2] * s, def.smudge[3] * s);
  // the drawn face: line work, the eye openings, and the gold-leaf iris behind them
  const extras = [], eyes = [];
  const ft = faceTextures(def, hs.yl), iris = irisTextures(def.face.iris || '#d9a43c');
  const eL = eyeShape(def.face, 1, hs.yl), eR = eyeShape(def.face, -1, hs.yl);
  // where the hair begins on the brow: the face ellipsoid hair.js cuts it back to. Combed-back hair shows its root there
  const back = ['tied', 'tail', 'pinned', 'bun'].includes(def.hair.style) && !def.hair.hood ? 1 : 0;
  const fu = mat.face.userData.face = {
    uHl: { value: new THREE.Vector4(...J.head, hs.s) }, uHlR: { value: new THREE.Vector2(0.083 - (def.hair.line ?? 0) * 0.02, back) }, uHlC: { value: new THREE.Color(def.hair.color).multiplyScalar(0.72) },
    uFaceLine: { value: ft.line }, uFaceMask: { value: ft.mask }, uIris: { value: iris.col },
    uEyeC: { value: new THREE.Vector4() }, uEyeS: { value: FACE.span * 0.3 / eL.irisR },
  };
  // the jaw: a hinge in the shader, opened by the face he is making (a beard goes with it)
  const jaw = mat.face.userData.jaw = { uJaw: { value: 0 }, uJawO: { value: new THREE.Vector4(O[0], O[1], O[2], s) }, uJawM: { value: new THREE.Vector2(hs.yl(FACE.mouthY), 0.0168 * (def.face.mouth ?? 1)) } };
  fu.uJaw = jaw.uJaw; if (mat.beard) mat.beard.userData.jaw = jaw;
  // the gaze: a pivot per eye; turning it slides the iris behind the lids
  const dir = new THREE.Vector3(), RG = 0.0125, lim = eL.W * 0.42;
  for (const e of [eR, eL]) { const pv = new THREE.Object3D(); pv.name = 'eye'; pv.position.set(e.iris[0] * s, e.iris[1] * s, 0.085 * s); extras.push(pv); eyes.push(pv); }
  const gaze = () => {
    const v = fu.uEyeC.value, c = [eL, eR].map((e, i) => {
      dir.set(0, 0, 1).applyQuaternion(eyes[1 - i].quaternion);
      const go = fu.gazeOff || [0, 0];
      const gx = Math.max(-lim, Math.min(lim, dir.x * RG + go[0] * lim)), gy = Math.max(-lim * 0.6, Math.min(lim * 0.6, dir.y * RG + go[1] * lim * 0.6));
      return faceUV(e.iris[0] + gx, e.iris[1] + gy);
    });
    v.set(c[0][0], c[0][1], c[1][0], c[1][1]);
  };
  gaze();
  // the faces he can make (painted on first use, or ahead of time with warm())
  const expr = def.expressive ? new Face(def, hs.yl, fu, ft) : null;
  if (expr) fu.gazeOff = expr.gaze;
  return { hs, geo: hg, extras, eyes, gaze, expr };
}

// A bust for the face bench: head, face parts and hair, unskinned, with the head joint at the origin.
export function buildHead(def, opts = {}) {
  const t0 = performance.now();
  const J = layout(def), O = J.head;
  const wear = wearState(), mat = {};
  const mk = (key, kind, o = {}) => (mat[key] = makeMaterial(kind, { ...o, close: def.worn ?? 0.35 }, wear));
  mk('face', 'skin', { color: def.skin, vcol: true, face: true });
  mk('hair', 'hair', { color: def.hair.color });
  mk('hairCap', 'hair', { color: new THREE.Color(def.hair.color).multiplyScalar(0.9).getStyle(), strand: true });
  mk('hairS', 'hair', { color: def.hair.color, strand: true, vcol: true, side: THREE.DoubleSide });
  mk('hairM', 'hair', { color: '#ffffff', strand: true, vcol: true });
  if (def.hair.beard) mk('beard', 'hair', { color: '#ffffff', strand: true, vcol: true });
  mk('skin', 'skin', { color: def.skin }); mk('gilt', 'gilt', { color: def.palette.gilt });
  const hp = headParts(def, J, mat, wear, opts.quality ?? 1);
  const root = new THREE.Group(); root.name = def.name + ' (head)';
  const m = new THREE.Mesh(hp.geo, mat.face); m.position.set(-O[0], -O[1], -O[2]); m.castShadow = m.receiveShadow = true; m.name = 'head'; m.onBeforeRender = hp.gaze;
  root.add(m);
  for (const o of hp.extras) root.add(o);
  if (def.hair.locks !== false) {
    const hair = buildHair(def, J, hp.hs, mat, { quality: opts.quality ?? 1 });
    hair.position.set(-O[0], -O[1], -O[2]);
    hair.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    root.add(hair);
  }
  // the shoulders the head sits on: the character's own, in the arming doublet, cut level like a bust
  {
    const u = def.height / 1.86, body = bodySculpt(def, J), y0 = J.chest[1] - 0.02 * u;
    mk('under', 'cloth', { color: def.palette.under }); mk('boot', 'boot', { color: def.palette.boot });
    // (the head brings its own neck: the body's is cut away so there is one, rising out of the collar)
    const nk = cone(add3(J.neck, [0, -0.012 * u, 0]), add3(O, [0, 0.06 * u, 0]), 0.056 * u, 0.056 * u);
    const bg = geomFrom((x, y, z) => smax(smax(body.d(x, y, z), y0 - y, 0.012 * u), -nk.d(x, y, z), 0.008 * u), [-0.3 * u, y0 - 0.03 * u, -0.2 * u, 0.3 * u, O[1] + 0.04 * u, 0.2 * u], 0.009 * u, { aoScale: 0.02 });
    groupByRegion(bg, body, ['cloth', 'skin', 'boot'], 0.012 * u);
    const bm = new THREE.Mesh(bg, [mat.under, mat.skin, mat.boot]); bm.position.set(-O[0], -O[1], -O[2]); bm.castShadow = bm.receiveShadow = true; bm.name = 'bust';
    root.add(bm);
  }
  return { def, J, root, mat, wear, eyes: hp.eyes, hs: hp.hs, expr: hp.expr, info: { ms: Math.round(performance.now() - t0), tris: hp.geo.index.count / 3 } };
}

// A thin flat ribbon along points; 'facing' is the direction the ribbon faces, its width runs across.
export function ribbon(pts, width, facing) {
  const P = [], I = [], Nn = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const tan = b.clone().sub(a).normalize();
    const side = new THREE.Vector3().crossVectors(tan, facing).normalize();
    const w = width(t), p = pts[i];
    P.push(...p.clone().addScaledVector(side, w).toArray(), ...p.clone().addScaledVector(side, -w).toArray());
    Nn.push(...facing.toArray(), ...facing.toArray());
  }
  for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setIndex(I);
  return g;
}
