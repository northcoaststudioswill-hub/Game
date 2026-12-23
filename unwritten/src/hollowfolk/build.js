// Resonant Ceramic, part 3: an individual from a definition.
//
// Meshes the sculpted parts once (body, head, hands), computes skin weights from the anatomy
// (each vertex belongs to the components it is closest to; the torso is rigid so the chamber never
// distorts), bakes pigment, cavity occlusion and healing seams into vertex attributes, builds the
// facial expressions and breathing as morph targets, and assembles a skeleton of THREE.Bones.

import * as THREE from 'three';
import { levels } from '../world/lod.js';
import { meshFieldG, fieldAOG, morphToG, slice, runSync } from './mesher.js';
import { withDefaults, skeleton, bodyParts, unionField, boundPartsG, copyBounds, unionK, headParts, handParts, EXPRESSIONS } from './anatomy.js';
import { fbm3, noise3 } from './sdf.js';
import { ceramicMaterial, eyeMaterial } from './material.js';

const C = (hex) => new THREE.Color(hex);
// mesh resolution (metres per cell) at full detail
const CELL_BODY = 0.0080, CELL_HEAD = 0.0046, CELL_HAND = 0.0034;

/** Detail: 1 = full (close), lower = coarser grids. Builds in one go. */
export const buildHollowfolk = (def, detail = 1) => runSync(buildG(def, detail));

/**
 * The same, spread over frames: call step(ms) once per frame with a time budget; it returns the
 * character when done (null until then).
 */
export function buildHollowfolkSliced(def, detail = 1) {
  const gen = buildG(def, detail);
  let result = null, spent = 0;
  return {
    get done() { return !!result; }, get result() { return result; }, get spent() { return spent; },
    step(ms) {
      if (result) return result;
      const t = performance.now(); slice.deadline = t + ms;
      let r;
      do r = gen.next(); while (!r.done && performance.now() < slice.deadline);
      slice.deadline = Infinity; spent += performance.now() - t;
      if (r.done) result = r.value;
      return result;
    },
  };
}

function* buildG(rawDef, detail = 1) {
  const d = withDefaults(rawDef);
  const sk = skeleton(d);
  const t0 = performance.now();

  // ---- bones
  const bones = {}, list = [];
  for (const b of sk.bones) {
    const bone = new THREE.Bone(); bone.name = b.name;
    const par = b.parent ? sk.byName[b.parent].pos : [0, 0, 0];
    bone.position.set(b.pos[0] - par[0], b.pos[1] - par[1], b.pos[2] - par[2]);
    bones[b.name] = bone; list.push(bone);
    if (b.parent) bones[b.parent].add(bone);
  }
  const group = new THREE.Group(); group.name = 'hollowfolk-' + (d.name || 'individual');
  group.add(bones.root);
  group.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list);
  const boneIndex = Object.fromEntries(list.map((b, i) => [b.name, i]));
  const segs = sk.bones.map((b) => [b.pos, b.tip]);
  const pal = palette(d);

  // ---- body
  const h = d.legLen + d.torso.h + 0.06, wx = d.torso.w * 0.5 + d.arm.upper + d.arm.fore + 0.05;
  const bmin = [-wx, -0.01, -0.16], bmax = [wx, h, 0.2];
  const parts = bodyParts(d, sk); yield; yield* boundPartsG(parts, bmin, bmax);
  const fBody = unionField(parts);
  const body = yield* meshFieldG(fBody, bmin, bmax, CELL_BODY / detail);
  const bodyBreath = yield* morphToG(unionField(copyBounds(parts, bodyParts(d, sk, { breathe: 1 }))), body.position, CELL_BODY / detail);
  const bodyGeo = yield* geometry(body, fBody, parts, boneIndex, segs, pal, d, 'body');
  bodyGeo.morphAttributes.position = [new THREE.Float32BufferAttribute(bodyBreath.delta, 3)];
  bodyGeo.morphAttributes.normal = [new THREE.Float32BufferAttribute(deltaN(bodyBreath.normal, body.normal), 3)];
  bodyGeo.morphTargetsRelative = true;
  const mat = ceramicMaterial();
  const bodyMesh = new THREE.SkinnedMesh(bodyGeo, mat);
  bodyMesh.name = 'body'; bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  bodyMesh.morphTargetInfluences = [0];
  bodyMesh.bind(skel);
  group.add(bodyMesh);

  // ---- hands
  const hands = [];
  for (const S of ['L', 'R']) {
    const hp = handParts(d, sk, S);
    const wr = sk.byName['wrist' + S].pos, R = d.hand.len + d.hand.palm + 0.03;
    const hmin0 = [wr[0] - R, wr[1] - R, wr[2] - R], hmax0 = [wr[0] + R, wr[1] + R * 0.4, wr[2] + R];
    yield* boundPartsG(hp.parts, hmin0, hmax0, 0.008);
    hp.f = unionK(hp.parts, (p) => (p.hard ? 0.002 : p.name === 'palm' ? 0.012 : 0.008));
    const m = yield* meshFieldG(hp.f, hmin0, hmax0, CELL_HAND / detail);
    const g = yield* geometry(m, hp.f, hp.parts, boneIndex, segs, pal, d, 'hand');
    const hm = new THREE.SkinnedMesh(g, mat); hm.name = 'hand' + S; hm.castShadow = true; hm.receiveShadow = true;
    hm.bind(skel); group.add(hm); hands.push(hm);
  }

  // ---- head (rigid on the head bone, with expression morphs)
  yield; const head = headParts(d, sk);
  const hp = sk.headPivot, HR = Math.max(d.head.w, d.head.h * (1 + d.head.elong), d.head.d) * 0.62 + 0.03;
  const hc = head.center;
  const hmin = [hc[0] - HR, hc[1] - HR, hc[2] - HR], hmax = [hc[0] + HR, hc[1] + HR * (1 + d.head.elong), hc[2] + HR];
  const cellH = CELL_HEAD / detail;
  const hm = yield* meshFieldG(head.f, hmin, hmax, cellH);
  const headGeo = yield* geometry(hm, head.f, [{ name: 'head', f: head.f, bones: ['head'] }], boneIndex, segs, pal, d, 'head', head);
  const mp = [], mn = [];
  for (const e of EXPRESSIONS) {
    yield; const v = headParts(d, sk, { [e]: 1 });
    const r = yield* morphToG(v.f, hm.position, cellH);
    mp.push(new THREE.Float32BufferAttribute(r.delta, 3)); mn.push(new THREE.Float32BufferAttribute(deltaN(r.normal, hm.normal), 3));
  }
  headGeo.morphAttributes.position = mp; headGeo.morphAttributes.normal = mn; headGeo.morphTargetsRelative = true;
  headGeo.translate(-hp[0], -hp[1], -hp[2]);
  headGeo.deleteAttribute('skinIndex'); headGeo.deleteAttribute('skinWeight');
  const headMesh = new THREE.Mesh(headGeo, mat); headMesh.name = 'head'; headMesh.castShadow = true; headMesh.receiveShadow = true;
  headMesh.morphTargetInfluences = EXPRESSIONS.map(() => 0);
  headMesh.morphTargetDictionary = Object.fromEntries(EXPRESSIONS.map((e, i) => [e, i]));
  bones.head.add(headMesh);

  // ---- eyes: dark recessed orbs with an iris ring, and lids
  const eyeMat = eyeMaterial(pal.iris);
  const eyes = head.eyes.map((e, i) => {
    const pivot = new THREE.Object3D(); pivot.position.set(e.c[0] - hp[0], e.c[1] - hp[1], e.c[2] - hp[2]);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(e.r, 28, 20), eyeMat); ball.rotation.x = Math.PI / 2;   // sphere pole (iris) -> +z
    const gaze = new THREE.Object3D(); gaze.add(ball); pivot.add(gaze);
    const lidGeo = (up) => lid(e.r * 1.07, up, pal.base);
    const upper = new THREE.Mesh(lidGeo(true), mat), lower = new THREE.Mesh(lidGeo(false), mat);
    upper.castShadow = lower.castShadow = false;
    pivot.add(upper, lower);
    bones.head.add(pivot);
    return { pivot, gaze, upper, lower, r: e.r };
  });

  const tris = (bodyGeo.index.count + headGeo.index.count + hands.reduce((a, m) => a + m.geometry.index.count, 0)) / 3;
  // coarser copies for the shadow and for when they are far off
  yield; levels(bodyMesh, { sizes: [0.02, 0.045], far: [13, 30] });
  yield; levels(headMesh, { sizes: [0.012, 0.032], far: [9, 24] });
  for (const h of hands) { yield; levels(h, { sizes: [0.009, 0.025], far: [7, 18] }); }
  const ms = performance.now() - t0;
  return { group, bones, skeleton: skel, body: bodyMesh, head: headMesh, hands, eyes, def: d, sk, buildMs: ms, tris, palette: pal };
}

function deltaN(n2, n1) { const o = new Float32Array(n1.length); for (let i = 0; i < n1.length; i++) o[i] = Number.isNaN(n2[i]) ? 0 : n2[i] - n1[i]; return o; }

/** An eyelid: a cap of a sphere covering the upper (or lower) part of the eye; rotated about x to close. */
function lid(r, upper, color) {
  // upper: the top half-shell (closed when un-rotated; opened by rotating its front edge up)
  // lower: a smaller band below the equator
  const g = upper ? new THREE.SphereGeometry(r, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.5) : new THREE.SphereGeometry(r * 0.99, 24, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  const n = g.attributes.position.count, col = new Float32Array(n * 3), ro = new Float32Array(n).fill(0.75), ao = new Float32Array(n).fill(0.85);
  for (let i = 0; i < n; i++) { col[i * 3] = color.r * 0.93; col[i * 3 + 1] = color.g * 0.93; col[i * 3 + 2] = color.b * 0.93; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aRough', new THREE.BufferAttribute(ro, 1)); g.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
  g.setAttribute('aCraze', new THREE.BufferAttribute(new Float32Array(n).fill(0.2), 1));
  return g;
}

// ------------------------------------------------------------------ pigment
function palette(d) {
  const p = d.palette || {};
  return {
    base: C(p.base || '#6fa3a0'), second: C(p.second || '#4f8584'), inner: C(p.inner || '#2f4f55'), seam: C(p.seam || '#d9c9a8'),
    mark: C(p.mark || '#3e6a6b'), iris: C(p.iris || '#8aa39a'), face: C(p.face || p.base || '#79aca8'),
    rough: p.rough ?? 0.82, glaze: p.glaze ?? 0.0, seams: p.seams ?? 0, marks: p.marks || 'speckle', patch: p.patch ?? 0.5,
    craze: p.craze ?? 0.4,
    nail: p.nail ? C(p.nail) : C(p.base || '#6fa3a0').lerp(C(p.seam || '#d9c9a8'), 0.3).multiplyScalar(1.04),
  };
}

/**
 * Geometry with skinning and ceramic attributes.
 * kind: 'body' | 'hand' | 'head'
 */
function* geometry(m, f, parts, boneIndex, segs, pal, d, kind, head) {
  const P = m.position, N = m.normal, V = P.length / 3;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  // ---- skin weights: components first (who owns this vertex), then bones within a component
  const si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), owner = new Int16Array(V);
  const acc = new Float32Array(Object.keys(boneIndex).length);
  const touched = [];
  for (let v = 0; v < V; v++) {
    if ((v & 255) === 0 && performance.now() > slice.deadline) yield;
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    let dmin = 1e9, own = 0; const dv = parts.map((p, i) => { const q = p.f(x, y, z); if (q < dmin) { dmin = q; own = i; } return q; });
    owner[v] = own;
    touched.length = 0;
    parts.forEach((p, i) => {
      const s = Math.exp(-(dv[i] - dmin) / 0.007); if (s < 0.03) return;
      if (p.bones.length === 1) { const b = boneIndex[p.bones[0]]; if (!acc[b]) touched.push(b); acc[b] += s; return; }
      // several bones: by distance to their segments
      let tot = 0; const ws = p.bones.map((bn) => { const k = boneIndex[bn], sg = segs[k]; const dd = segDist(x, y, z, sg[0], sg[1]); const w = 1 / (dd * dd * dd + 1e-6); tot += w; return [k, w]; });
      for (const [k, w] of ws) { if (!acc[k]) touched.push(k); acc[k] += s * w / tot; }
    });
    touched.sort((a, b) => acc[b] - acc[a]);
    let sum = 0; for (let j = 0; j < Math.min(4, touched.length); j++) sum += acc[touched[j]];
    for (let j = 0; j < 4; j++) {
      if (j < touched.length) { si[v * 4 + j] = touched[j]; sw[v * 4 + j] = acc[touched[j]] / sum; } else { si[v * 4 + j] = 0; sw[v * 4 + j] = 0; }
    }
    for (const b of touched) acc[b] = 0;
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  // ---- cavity occlusion, pigment, roughness
  const ao = yield* fieldAOG(f, P, N, kind === 'body' ? 0.035 : kind === 'head' ? 0.022 : 0.012);
  const col = new Float32Array(V * 3), ro = new Float32Array(V), aoA = new Float32Array(V), cz = new Float32Array(V);
  const s = d.seed * 7.31;
  const c = new THREE.Color(), tmp = new THREE.Color();
  // the torso's chamber walls: inside any tunnel's wall band
  const T = d.torso, tcY = d.legLen + T.h * 0.48;
  const inTunnel = (x, y, z) => {
    if (kind !== 'body') return 0;
    const holes = [{ x: T.hole.ox, y: tcY + T.hole.oy, rx: T.hole.rx, ry: T.hole.ry }, ...T.extra.map((e) => ({ x: e.x, y: tcY + e.y, rx: e.rx, ry: e.ry }))];
    let k = 0;
    for (const h of holes) {
      const q = Math.hypot((x - h.x) / (h.rx * 1.35), (y - h.y) / (h.ry * 1.35));
      if (Math.abs(z) < T.d * 0.36) k = Math.max(k, 1 - smooth(0.85, 1.15, q));
    }
    return k;
  };
  for (let v = 0; v < V; v++) {
    if ((v & 255) === 0 && performance.now() > slice.deadline) yield;
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    // large soft patches of the second pigment
    const patch = smooth(0.42, 0.62, fbm3(x * 9 + s, y * 9 - s, z * 9) + (pal.patch - 0.5) * 0.4);
    c.copy(pal.base).lerp(pal.second, patch * 0.85);
    // countershading: lighter on the front and underside, darker along the back and crown
    const nz = N[v * 3 + 2], ny = N[v * 3 + 1];
    c.multiplyScalar(1 + 0.10 * nz - 0.06 * Math.max(0, ny) * (kind === 'head' ? 1 : 0.5) - 0.06 * Math.max(0, -nz));
    if (kind === 'head' && head) {
      // a lighter face, warmer around the mouth
      const fz = z - head.center[2], fy = y - head.center[1];
      const face = smooth(0.02, 0.07, fz) * (1 - smooth(0.03, 0.09, Math.abs(fy + 0.01)));
      c.lerp(pal.face, face * 0.6);
    }
    // markings
    const mk = pal.marks;
    let mark = 0;
    if (mk === 'speckle') mark = smooth(0.70, 0.76, noise3(x * 95 + s, y * 95, z * 95)) * 0.7;
    else if (mk === 'bands') mark = smooth(0.15, 0.0, Math.abs(Math.sin((y * 42 + fbm3(x * 6, y * 6, z * 6 + s) * 3.0) * 1.0))) * 0.55;
    else if (mk === 'freckle') mark = smooth(0.78, 0.82, noise3(x * 140 + s, y * 140, z * 140)) * 0.8 * smooth(0.3, 0.6, fbm3(x * 5, y * 5 + s, z * 5));
    c.lerp(pal.mark, mark);
    // the chamber's inner walls: a deeper mineral colour
    const tun = inTunnel(x, y, z);
    c.lerp(pal.inner, tun * 0.75);
    // healing seams: thin meandering lines of regrown tissue, in a different pigment
    let seam = 0;
    if (pal.seams > 0) {
      const n = fbm3(x * 16 + s * 3, y * 16, z * 16 - s, 3);
      const region = smooth(1 - pal.seams * 0.55, 1 - pal.seams * 0.45, fbm3(x * 4 - s, y * 4 + s, z * 4, 2));
      const w = 0.016;
      seam = (1 - smooth(w * 0.4, w, Math.abs(n - 0.5))) * region;
      c.lerp(pal.seam, seam * 0.9);
    }
    // gear (harness, tools) keeps its own material
    // (blended by how far the vertex sits proud of the flesh, so a nail's edge is soft, not stepped)
    let op = parts[owner[v]], pw = 1;
    if (op && op.paint) {
      let other = 1e9; for (const p of parts) if (!p.paint) other = Math.min(other, p.f(x, y, z));
      pw = smooth(-0.0010, 0.0012, other - op.f(x, y, z));
      tmp.copy(c);
      if (op.paint === 'nail') c.copy(pal.nail).multiplyScalar(0.94 + 0.12 * noise3(x * 400, y * 400, z * 400));
      else c.set(op.paint).multiplyScalar(0.9 + 0.2 * noise3(x * 300, y * 300, z * 300));
      c.lerp(tmp, 1 - pw);
      if (pw < 0.5) op = null;
    }
    // cavities a little darker in their own colour (the shader darkens the ambient light there too)
    const a = ao[v];
    tmp.copy(c).multiplyScalar(0.55);
    c.lerp(tmp, a * 0.35);
    col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
    // roughness: chalky by default; glazed patches and seams are smoother
    const glaze = pal.glaze * smooth(0.55, 0.7, fbm3(x * 7 + s * 2, y * 7, z * 7));
    ro[v] = op && op.paint ? op.rough : Math.max(0.28, pal.rough - glaze * 0.45 - seam * 0.25 - tun * 0.1);
    aoA[v] = 1 - a * 0.85;
    // crazing: the fine crack network of the surface skin, strongest on glazed and weathered patches
    cz[v] = op && op.paint ? 0 : pal.craze * (0.6 + 0.4 * glaze / Math.max(0.01, pal.glaze)) * (1 - 0.6 * tun);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aRough', new THREE.BufferAttribute(ro, 1));
  g.setAttribute('aAO', new THREE.BufferAttribute(aoA, 1));
  g.setAttribute('aCraze', new THREE.BufferAttribute(cz, 1));
  g.computeBoundingSphere();
  return g;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function segDist(x, y, z, a, b) {
  const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], l2 = ex * ex + ey * ey + ez * ez;
  const t = l2 > 1e-9 ? Math.min(1, Math.max(0, ((x - a[0]) * ex + (y - a[1]) * ey + (z - a[2]) * ez) / l2)) : 0;
  return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t, z - a[2] - ez * t);
}
