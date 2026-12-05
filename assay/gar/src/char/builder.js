// Builds a complete GAR character from a definition: sculpted, skinned body, face, hands,
// hair, fitted armour, equipment. Everything is generated once and cached per definition.
import * as THREE from 'three';
import { mesh as surfaceNets, bakeAO, smax, smin, ellipsoid, cone } from '../core/sdf.js';
import { layout, buildSkeleton, PARENT } from './skeleton.js';
import { bodySculpt, headSculpt, handSculpt, eyeSpots, shell, trim, M, lerp3, add3 } from './anatomy.js';
import { makeMaterial, wearState, irisTextures } from '../render/materials.js';
import { buildGear } from './gear.js';
import { buildHair } from './hair.js';

const D2R = Math.PI / 180;

// A field sampled on a grid, for fast repeated queries of an expensive sculpt.
export function field(fn, box, h) {
  const [x0, y0, z0, x1, y1, z1] = box;
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const F = new Float32Array(nx * ny * nz);
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let ii = 0; ii < nx; ii++, i++) F[i] = fn(x0 + ii * h, y0 + j * h, z0 + k * h);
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
    if (fixed) acc = { ...fixed };
    else {
      const inf = sculpt.influences(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], soft);
      for (const [o, w] of inf) {
        let b = o.bone;
        if (allowed && !allowed.includes(b)) { b = nearestAllowed(b, allowed); if (!b) continue; }
        acc[b] = (acc[b] || 0) + w;
      }
      if (!Object.keys(acc).length) acc[allowed ? allowed[0] : 'pelvis'] = 1;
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
function groupByRegion(g, sculpt, regions, soft) {
  const pos = g.attributes.position.array, idx = g.index.array;
  const n = pos.length / 3, reg = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    const inf = sculpt.influences(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], soft);
    const acc = {};
    for (const [o, w] of inf) acc[o.region || regions[0]] = (acc[o.region || regions[0]] || 0) + w;
    let best = regions[0], bw = -1;
    for (const r in acc) if (acc[r] > bw) { bw = acc[r]; best = r; }
    reg[v] = Math.max(0, regions.indexOf(best));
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
export function buildCharacter(def, opts = {}) {
  const t0 = performance.now();
  const q = opts.quality ?? 1;               // 1 = full, 0.6 = crowd
  const J = layout(def), H = def.height, u = H / 1.86;
  const sk = buildSkeleton(J);
  const root = new THREE.Group(); root.name = def.name;
  root.add(sk.bones.root);
  const wear = wearState();
  const pal = def.palette;
  const mat = {};
  const mk = (key, kind, o = {}) => (mat[key] = makeMaterial(kind, o, wear));
  mk('skin', 'skin', { color: def.skin });
  mk('face', 'skin', { color: def.skin, vcol: true });
  mk('lip', 'lip', { color: def.lip || new THREE.Color(def.skin).lerp(new THREE.Color('#a05a50'), 0.4).getStyle() });
  mk('cloth', 'cloth', { color: pal.cloth });
  mk('under', 'cloth', { color: pal.under || pal.cloth });
  mk('boot', 'boot', { color: pal.boot || '#2f231b' });
  mk('glove', 'glove', { color: pal.glove || '#3a2a20' });
  mk('leather', 'leather', { color: pal.leather || '#3b2a1f' });
  mk('plate', 'plate', { color: pal.plate || '#ece3cf' });
  mk('gilt', 'gilt', { color: pal.gilt || '#d9a94a' });
  mk('bronze', 'bronze', { color: pal.bronze || '#9c6a3a' });
  mk('steel', 'steel', { color: pal.steel || '#c9ccd0' });
  mk('accent', 'plate', { color: pal.accent || pal.cloth, clearcoat: 0.8, ccRough: 0.15, rough: 0.4 });
  mk('hair', 'hair', { color: def.hair.color });
  mk('hairCap', 'hair', { color: new THREE.Color(def.hair.color).multiplyScalar(0.9).getStyle(), strand: true });
  mk('hairS', 'hair', { color: def.hair.color, strand: true, vcol: true, side: THREE.DoubleSide });
  mk('hairM', 'hair', { color: '#ffffff', strand: true, vcol: true });
  mk('dark', 'dark', {});
  mk('lash', 'dark', { side: THREE.DoubleSide, ao: false });
  mk('crease', 'lip', { color: new THREE.Color(def.skin).multiplyScalar(0.62).getStyle(), side: THREE.DoubleSide, ao: false });
  mk('mouthLine', 'lip', { color: new THREE.Color(def.lip || '#a8705c').multiplyScalar(0.42).getStyle(), side: THREE.DoubleSide, ao: false });
  mk('brow', 'hair', { color: def.face.browCol || def.hair.color, ao: false, side: THREE.DoubleSide });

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
  const bodyF = field((x, y, z) => body.d(x, y, z), bb, 0.008 * u);
  // armour first: the body under it is hidden
  const gear = buildGear(def, J, body, bodyF, { u, mat, q });
  const covered = (x, y, z) => { for (const c of gear.covers) if (c(x, y, z) < -0.006 * u) return true; return false; };
  const bodyH = 0.0115 * u / q;
  const bg = geomFrom((x, y, z) => body.d(x, y, z), bb, bodyH, { aoField: (x, y, z) => Math.min(body.d(x, y, z), gear.solid(x, y, z)) });
  const regions = ['cloth', 'skin', 'boot'];
  groupByRegion(bg, body, regions, 0.012 * u);
  {
    const p = bg.attributes.position.array, cov = new Uint8Array(p.length / 3);
    for (let v = 0; v < cov.length; v++) cov[v] = covered(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]) ? 1 : 0;
    // keep groups consistent: rebuild per group
    const idx = bg.index.array, groups = bg.groups.map(g => ({ ...g }));
    const out = []; bg.clearGroups(); let start = 0;
    for (const gr of groups) {
      const before = out.length;
      for (let t = gr.start; t < gr.start + gr.count; t += 3) if (!(cov[idx[t]] && cov[idx[t + 1]] && cov[idx[t + 2]])) out.push(idx[t], idx[t + 1], idx[t + 2]);
      bg.addGroup(start, out.length - before, gr.materialIndex); start = out.length;
    }
    bg.setIndex(out);
  }
  const bw = weightsFor(body, bg.attributes.position.array, sk.index, 0.014 * u);
  bg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(bw.si, 4));
  bg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(bw.sw, 4));
  addSkinned(bg, [mat.under, mat.skin, mat.boot], 'body');

  // ---- head
  const hp = headParts(def, J, mat, wear, q);
  const hs = hp.hs, hg = hp.geo, O = J.head, s = hs.s;
  const hw = weightsFor(hs.S, hg.attributes.position.array, sk.index, 0.01 * s);
  hg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(hw.si, 4));
  hg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(hw.sw, 4));
  addSkinned(hg, mat.face, 'head');
  const headBone = sk.bones.head;
  for (const o of hp.extras) headBone.add(o);
  const eyes = hp.eyes;

  // ---- hands
  for (const side of ['R', 'L']) {
    const S = handSculpt(def, J, side), wr = J['hand' + side], tip = J['fMtip' + side];
    const box = boxAround([wr, tip, J['fTtip' + side], J['fItip' + side], J['fPtip' + side], J['fore' + side]], 0.04 * u);
    // only the hand, not the whole forearm
    const lim = lerp3(J['fore' + side], wr, 0.78);
    const g = geomFrom((x, y, z) => S.d(x, y, z), box, 0.004 * u / Math.sqrt(q), { aoScale: 0.008 });
    const w = weightsFor(S, g.attributes.position.array, sk.index, 0.006 * u);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(w.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w.sw, 4));
    addSkinned(g, def.gloved === false ? mat.skin : mat.glove, 'hand' + side);
  }

  // ---- armour meshes
  for (const piece of gear.pieces) {
    const g = geomFrom(piece.fn, piece.box, piece.h, { aoField: piece.ao || piece.fn, aoScale: piece.aoScale ?? 0.012 });
    if (!g.index.count) continue;
    let material = mat[piece.mat];
    if (piece.tweight || piece.trim) {
      const pos = g.attributes.position.array, n = pos.length / 3, tw = new Float32Array(n), e = 0.0012 * u;
      for (let v = 0; v < n; v++) {
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        tw[v] = piece.tweight ? piece.tweight(x, y, z) : Math.min(1, Math.max(0, (piece.plain(x, y, z) - piece.trim(x, y, z)) / e * 0.5 + 0.5));
      }
      g.setAttribute('tw', new THREE.BufferAttribute(tw, 1));
      const key = piece.mat + '+' + piece.trimMat;
      material = mat[key] || (mat[key] = makeMaterial(mat[piece.mat].userData.kind, { ...mat[piece.mat].userData.opts, trim: mat[piece.trimMat].color }, wear));
    }
    const w = weightsFor(body, g.attributes.position.array, sk.index, 0.02 * u, piece.bones, piece.fixed);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(w.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w.sw, 4));
    addSkinned(g, material, piece.name);
  }
  // equipment that rides on bones
  for (const att of gear.attached) {
    sk.bones[att.bone].add(att.obj);
    att.obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  // ---- hair locks
  if (def.hair.locks !== false) {
    const hair = buildHair(def, J, hs, mat, { quality: q });
    hair.position.set(-O[0], -O[1], -O[2]);
    const hg2 = new THREE.Group(); hg2.add(hair); headBone.add(hg2);
    hair.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  root.updateMatrixWorld(true);
  const info = { ms: Math.round(performance.now() - t0), tris: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0) };
  return {
    def, J, root, bones: sk.bones, skeleton: sk.skeleton, meshes, mat, wear, eyes, gear,
    sockets: gear.sockets, cape: gear.cape, ram: gear.ram, info,
  };
}

// The head on its own: sculpted face and hair mass, eyes, lids, brows and the mouth line.
// Shared by the full build and the suite's face bench. Extras are positioned in head-joint space.
export function headParts(def, J, mat, wear, q = 1) {
  const hs = headSculpt(def, J);
  const O = J.head, s = hs.s;
  const hb = [O[0] - 0.12 * s, O[1] - 0.1 * s, O[2] - 0.14 * s, O[0] + 0.12 * s, O[1] + 0.225 * s, O[2] + 0.13 * s];
  const headH = 0.002 * s / Math.sqrt(q);
  const hg = geomFrom((x, y, z) => hs.S.d(x, y, z), hb, headH, { aoScale: 0.008 });
  // skin and the sculpted hair mass are separate materials; lips are a smooth vertex tint on the skin
  {
    const pos = hg.attributes.position.array, nrm = hg.attributes.normal.array, n = pos.length / 3, col = new Float32Array(n * 3);
    const strand = new Float32Array(n * 3), along = new Float32Array(n);
    const sk0 = new THREE.Color(def.skin), lipC = new THREE.Color(def.lip || '#a8705c');
    const flow = new THREE.Vector3((def.hair.part ?? -1) * 0.35, -0.15, -1).normalize(), nv = new THREE.Vector3(), tv = new THREE.Vector3();
    for (let v = 0; v < n; v++) {
      const inf = hs.S.influences(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], 0.0035 * s);
      let wl = 0, tot = 0;
      for (const [o, w] of inf) { tot += w; if (o.region === 'lip') wl += w; }
      wl = Math.min(1, (wl / (tot || 1)) * 1.2);
      col[v * 3] = 1 + (lipC.r / sk0.r - 1) * wl; col[v * 3 + 1] = 1 + (lipC.g / sk0.g - 1) * wl; col[v * 3 + 2] = 1 + (lipC.b / sk0.b - 1) * wl;
      nv.fromArray(nrm, v * 3); tv.copy(flow).addScaledVector(nv, -flow.dot(nv)).normalize();
      strand[v * 3] = tv.x; strand[v * 3 + 1] = tv.y; strand[v * 3 + 2] = tv.z;
    }
    hg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    hg.setAttribute('strand', new THREE.BufferAttribute(strand, 3));
    hg.setAttribute('along', new THREE.BufferAttribute(along, 1));
  }
  if (def.smudge) wear.uSmudge.value.set(O[0] + def.smudge[0] * s, O[1] + def.smudge[1] * s, O[2] + def.smudge[2] * s, def.smudge[3] * s);
  // where the skin is, straight out along +z from inside the head, at a model-space x, y
  const surfZ = (x, y) => {
    let z0 = O[2] + 0.02 * s, z1 = z0, d0 = hs.S.d(x, y, z0);
    if (d0 > 0) return null;
    for (let z = z0; z < O[2] + 0.15 * s; z += 0.0015 * s) { const d = hs.S.d(x, y, z); if (d > 0) { z1 = z; break; } z0 = z; }
    if (z1 === O[2] + 0.02 * s) return null;
    for (let i = 0; i < 14; i++) { const m = (z0 + z1) / 2; if (hs.S.d(x, y, m) > 0) z1 = m; else z0 = m; }
    return (z0 + z1) / 2;
  };
  const extras = [], eyes = [];
  const toHead = (p) => [p[0] - O[0], p[1] - O[1], p[2] - O[2]];
  const iris = irisTextures(def.face.iris || '#d9a43c');
  const eyeMat = mat.eye || (mat.eye = new THREE.MeshPhysicalMaterial({ map: iris.col, metalnessMap: iris.met, metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, emissive: new THREE.Color('#fff8ef'), emissiveMap: iris.lift, emissiveIntensity: 0.16 }));
  for (const e of eyeSpots(def, J)) {
    const g = new THREE.SphereGeometry(e.r, 24, 18);
    const p = g.attributes.position.array, uv = g.attributes.uv.array, kk = 1.0 / (def.face.irisSize ?? 0.55) * 0.3 * 2;
    for (let i = 0; i < p.length / 3; i++) { uv[i * 2] = 0.5 + p[i * 3] / e.r * 0.5 * kk; uv[i * 2 + 1] = 0.5 + p[i * 3 + 1] / e.r * 0.5 * kk; }
    const em = new THREE.Mesh(g, eyeMat); em.name = 'eyeball'; em.castShadow = false; em.receiveShadow = false;
    // the ball rotates in the socket; geometry's +z is the gaze
    const pivot = new THREE.Group(); pivot.position.set(...toHead(e.c)); pivot.add(em);
    extras.push(pivot); eyes.push(pivot);
    const lid = lidLine(e, s, def.face, mat.lash, O); lid.name = 'lashes';
    lid.position.copy(pivot.position); extras.push(lid);
    const brow = browLine(e, s, def.face, mat.brow, (x, y) => surfZ(x, y)); brow.name = 'brow';
    brow.position.copy(pivot.position); extras.push(brow);
  }
  // the line of the mouth: a drawn seam, not a cut
  {
    const pts = [], mw = def.face.mouth ?? 1;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = (-1 + 2 * t) * 0.0162 * mw;
      const y = 0.0322 + 0.0009 * Math.cos(t * Math.PI * 2) * 0.5 + (x / 0.0162) ** 2 * 0.0006;   // a faint bow, corners tucked up
      const z = surfZ(O[0] + x * s, O[1] + y * s);
      pts.push(new THREE.Vector3(x * s, y * s, (z === null ? O[2] + 0.092 * s : z) - O[2] + 0.0003 * s));
    }
    const m = new THREE.Mesh(ribbon(pts, (t) => (0.0002 + 0.00042 * Math.pow(Math.sin(t * Math.PI), 0.6)) * s, new THREE.Vector3(0, 0.15, 1).normalize()), mat.mouthLine || mat.lash);
    m.name = 'mouth'; extras.push(m);
  }
  return { hs, geo: hg, extras, eyes };
}

// A bust for the face bench: head, face parts and hair, unskinned, with the head joint at the origin.
export function buildHead(def, opts = {}) {
  const t0 = performance.now();
  const J = layout(def), O = J.head;
  const wear = wearState(), mat = {};
  const mk = (key, kind, o = {}) => (mat[key] = makeMaterial(kind, o, wear));
  mk('face', 'skin', { color: def.skin, vcol: true });
  mk('hair', 'hair', { color: def.hair.color });
  mk('hairCap', 'hair', { color: new THREE.Color(def.hair.color).multiplyScalar(0.9).getStyle(), strand: true });
  mk('hairS', 'hair', { color: def.hair.color, strand: true, vcol: true, side: THREE.DoubleSide });
  mk('hairM', 'hair', { color: '#ffffff', strand: true, vcol: true });
  mk('lash', 'dark', { side: THREE.DoubleSide, ao: false });
  mk('crease', 'lip', { color: new THREE.Color(def.skin).multiplyScalar(0.62).getStyle(), side: THREE.DoubleSide, ao: false });
  mk('mouthLine', 'lip', { color: new THREE.Color(def.lip || '#a8705c').multiplyScalar(0.42).getStyle(), side: THREE.DoubleSide, ao: false });
  mk('brow', 'hair', { color: def.face.browCol || def.hair.color, ao: false, side: THREE.DoubleSide });
  mk('skin', 'skin', { color: def.skin });
  const hp = headParts(def, J, mat, wear, opts.quality ?? 1);
  const root = new THREE.Group(); root.name = def.name + ' (head)';
  const m = new THREE.Mesh(hp.geo, mat.face); m.position.set(-O[0], -O[1], -O[2]); m.castShadow = m.receiveShadow = true; m.name = 'head';
  root.add(m);
  for (const o of hp.extras) root.add(o);
  if (def.hair.locks !== false) {
    const hair = buildHair(def, J, hp.hs, mat, { quality: opts.quality ?? 1 });
    hair.position.set(-O[0], -O[1], -O[2]);
    hair.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    root.add(hair);
  }
  return { def, J, root, mat, wear, eyes: hp.eyes, hs: hp.hs, info: { ms: Math.round(performance.now() - t0), tris: hp.geo.index.count / 3 } };
}

// The lash line along the upper lid's edge, heavier toward the outer corner; a faint lower line.
function lidLine(e, s, f, mat, O) {
  const k = e.side, r = e.r, open = f.lidOpen ?? 0.7, tilt = Math.tan((f.eyeTilt ?? 0) * D2R) * k * -1;
  const ex = e.c[0] - O[0], R1 = r * 1.125;
  const curve = (top, n) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = (-1.02 + 2.04 * t) * r * -k;               // inner corner to outer corner
      const u = x / r;
      const y = top ? r * open * 0.5 + x * tilt - u * u * r * 0.32 : -r * 0.6 + u * u * r * 0.22;
      const zz = Math.sqrt(Math.max(0, R1 * R1 - x * x - y * y)) * (1.07 / 1.12) + 0.0003 * s;
      pts.push(new THREE.Vector3(x, y, zz));
    }
    return pts;
  };
  const grp = new THREE.Group();
  // the upper lash line: thin at the inner corner, heavy over the iris, a flick past the outer corner
  const up = curve(true, 18);
  const last = up[up.length - 1], prev = up[up.length - 3];
  const dir = last.clone().sub(prev).normalize();
  up.push(last.clone().addScaledVector(dir, r * 0.22).add(new THREE.Vector3(0, r * 0.06, -r * 0.05)));
  grp.add(new THREE.Mesh(ribbon(up, (t) => (0.0005 + 0.0021 * Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62), 1.2)) * s * (f.lash ?? 1), new THREE.Vector3(0, 0.35, 1).normalize()), mat));
  // the lid crease: a soft fold above the lash line, in the skin's own shadow colour
  if (mat.crease) {
    const cr = curve(true, 14).map(p => { const q = p.clone(); q.y += r * 0.34; const R2 = r * 1.2, zz = Math.sqrt(Math.max(0, R2 * R2 - q.x * q.x - q.y * q.y)) * (1.07 / 1.12); q.z = Math.max(q.z, zz); return q; });
    grp.add(new THREE.Mesh(ribbon(cr.slice(3, 14), (t) => 0.00055 * Math.sin(t * Math.PI) * s, new THREE.Vector3(0, 0.6, 1).normalize()), mat.crease));
  }
  return grp;
}
function browLine(e, s, f, mat, surf) {
  const k = e.side, pts = [], lift = (f.brow ?? 0) + (k > 0 ? (f.browAsym ?? 0) * 0.0015 : 0);
  const c = e.c;  // model space eye centre
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;                                   // inner end to outer end
    const x = k * (-0.011 + t * 0.031) * s;
    const y = (0.0195 + Math.sin(t * Math.PI) * 0.0032 * (f.browArch ?? 1) + lift - t * 0.0032 * (f.browAngle ?? 1)) * s;
    const z = surf ? surf(c[0] + x, c[1] + y) : null;
    pts.push(new THREE.Vector3(x, y, z === null ? (0.0262 - t * t * 0.02) * s : z - c[2] + 0.0006 * s));
  }
  // a brush stroke: heavy at the head, tapering to a point at the tail
  const geo = ribbon(pts, (t) => (0.0019 * Math.pow(1 - t, 0.85) * Math.min(1, 0.55 + t * 6) + 0.00028) * s * (f.browThick ?? 1), new THREE.Vector3(0, 0.25, 1).normalize());
  return new THREE.Mesh(geo, mat);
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
