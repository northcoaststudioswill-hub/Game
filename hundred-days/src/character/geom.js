/**
 * Procedural geometry helpers and the rigid-part baker.
 *
 * Mechanical bodies are rigid segments, so the body is not "skinned" in the
 * organic sense: every vertex is bound with weight 1.0 to the bone it rides
 * on. Parts are authored in bone-local space, transformed into bind space,
 * tinted with baked per-vertex wear, and merged per material into a handful
 * of SkinnedMeshes. A full character body costs ~5 draw calls regardless of
 * how many individual plates, rivets and finger joints it has.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { fbm3, noise3 } from '../core/rng.js';
import { PART_FINISH } from './materials.js';

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3();
const tmpS = new THREE.Vector3();

/** Global tessellation factor: 1 = hero quality; the crowd's far LOD builds at ~0.4. */
export const DETAIL = { k: 1 };
export const dn = (n, min = 3) => Math.max(min, Math.round(n * DETAIL.k));

/**
 * Lathe a profile into a limb shell hanging down -Y from the joint.
 * profile: [[t, r], ...] with t in 0..1 along `len`, r in metres.
 * Ends are closed by collapsing to the axis when r=0 at the extremes.
 */
export function limbShell(profile, len, { sx = 1, sz = 1, segs = 16, flatBack = 0, phase = 0 } = {}) {
  const pts = profile.map(([t, r]) => new THREE.Vector2(Math.max(r, 1e-4), -t * len));
  const g = new THREE.LatheGeometry(pts, dn(segs, 6), phase, Math.PI * 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * sx, z = p.getZ(i) * sz;
    if (flatBack && z < 0) z *= 1 - flatBack;
    p.setXYZ(i, x, p.getY(i), z);
  }
  g.computeVertexNormals();
  return g;
}

/** Smooth profile helper: samples a function r(t) into n lathe points with rounded caps. */
export function profileFn(fn, n = 14, capR = 0.35) {
  n = dn(n, 4);
  const out = [[0, 0]];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // ease the ends into the axis for a bevelled, rounded cap
    const tt = capR * 0.06 + t * (1 - capR * 0.12);
    out.push([tt, fn(tt)]);
  }
  out.push([1, 0]);
  return out;
}

export function sphere(r, ws = 14, hs = 10, opts = {}) {
  const g = new THREE.SphereGeometry(r, dn(ws, 6), dn(hs, 4), opts.phiStart ?? 0, opts.phiLength ?? Math.PI * 2, opts.thetaStart ?? 0, opts.thetaLength ?? Math.PI);
  return g;
}
export function cyl(rt, rb, h, seg = 14, open = false) { return new THREE.CylinderGeometry(rt, rb, h, dn(seg, 5), 1, open); }
export function torus(r, tube, rs = 6, ts = 18, arc = Math.PI * 2) { return new THREE.TorusGeometry(r, tube, dn(rs, 3), dn(ts, 6), arc); }
export function rbox(w, h, d, r = 0.004, seg = 2) { return new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)); }
export function capsule(r, len, cs = 4, rs = 10) { return new THREE.CapsuleGeometry(r, len, dn(cs, 1), dn(rs, 5)); }

/** Apply position / rotation (deg) / scale to a geometry in place. */
export function xf(g, pos = [0, 0, 0], rotDeg = [0, 0, 0], scale = [1, 1, 1]) {
  tmpE.set(rotDeg[0] * Math.PI / 180, rotDeg[1] * Math.PI / 180, rotDeg[2] * Math.PI / 180);
  tmpQ.setFromEuler(tmpE);
  tmpM.compose(tmpV.fromArray(pos), tmpQ, tmpS.fromArray(scale));
  g.applyMatrix4(tmpM);
  return g;
}

/**
 * Collects rigid parts per bone and bakes them into merged SkinnedMeshes.
 */
export class PartBuilder {
  constructor(rig, seed = 1, wear = 0.2) {
    this.rig = rig;
    this.seed = seed;
    this.wear = wear;
    this.parts = []; // {geo, bone, mat, color, wear, tag}
  }
  /** geo is in the bone's local space. color: THREE.Color-able. soft: { bone, w(x, y, z) } gives part of the weight to a second bone; tint: Float32Array shades each vertex. */
  add(geo, bone, mat, color, opts = {}) {
    if (!this.rig.bones[bone]) throw new Error('No bone ' + bone);
    this.parts.push({ geo, bone, mat, color: new THREE.Color(color), wear: opts.wear ?? 1, tag: opts.tag || bone, grime: opts.grime ?? 1, scratch: opts.scratch ?? 1, soft: opts.soft || null, tint: opts.tint || null });
    return geo;
  }
  /** Remove parts whose tag matches (used for selective hiding under clothing). */
  hide(predicate) { this.parts = this.parts.filter((p) => !predicate(p)); }

  bake(materials) {
    const byMat = new Map();
    const { bones, index } = this.rig;
    for (const part of this.parts) {
      let g = part.geo;
      if (!g.index) g = g; // all built-ins are indexed
      const keep = ['position', 'normal', 'uv'];
      for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.index) {
        const idx = []; for (let i = 0; i < g.attributes.position.count; i++) idx.push(i); g.setIndex(idx);
      }
      const soft = part.soft && Float32Array.from({ length: g.attributes.position.count }, (_, i) => part.soft.w(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)));
      g.applyMatrix4(bones[part.bone].matrixWorld);
      const n = g.attributes.position.count;
      const pos = g.attributes.position, uv = g.attributes.uv;
      const colors = new Float32Array(n * 3);
      const si = new Uint16Array(n * 4);
      const sw = new Float32Array(n * 4);
      const bi = index[part.bone];
      const w = this.wear * part.wear;
      for (let i = 0; i < n; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        // Baked wear: low-frequency grime + high-frequency scratches/chips.
        const grime = fbm3(x * 9, y * 9, z * 9, this.seed, 2);
        const fine = noise3(x * 90, y * 90, z * 90, this.seed + 7);
        let shade = 1 - w * part.grime * Math.max(0, grime - 0.38) * 0.9;
        if (fine > 0.74 - 0.08 * w) shade *= 1 - w * part.scratch * 0.35; // chips / scratches
        if (part.tint) shade *= part.tint[i];
        colors[i * 3] = part.color.r * shade;
        colors[i * 3 + 1] = part.color.g * shade;
        colors[i * 3 + 2] = part.color.b * (shade * 0.97 + 0.03 * (1 - w));
        si[i * 4] = bi; sw[i * 4] = 1;
        if (soft && soft[i] > 0.01) { si[i * 4 + 1] = index[part.soft.bone]; sw[i * 4] = 1 - soft[i]; sw[i * 4 + 1] = soft[i]; }
      }
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      // metal, frame, leather and cloth parts share one mesh, each vertex carrying its own finish
      const fin = PART_FINISH[part.mat], mat = fin ? 'garment' : part.mat;
      if (fin) {
        const mp = new Float32Array(n * 4), pt = new Float32Array(n * 4), dark = part.mat === 'dark' ? 0.012 : 1;
        for (let i = 0; i < n; i++) { mp.set(fin, i * 4); for (let c = 0; c < 3; c++) colors[i * 3 + c] *= dark; uv.setXY(i, uv.getX(i) * 0.12, uv.getY(i) * 0.12); }
        g.setAttribute('matp', new THREE.BufferAttribute(mp, 4)); g.setAttribute('pat', new THREE.BufferAttribute(pt, 4));
      }
      if (!byMat.has(mat)) byMat.set(mat, []);
      byMat.get(mat).push(g);
    }
    const meshes = [];
    for (const [matKey, geos] of byMat) {
      const merged = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      const mat = materials[matKey];
      if (!mat) throw new Error('No material ' + matKey);
      const mesh = new THREE.SkinnedMesh(merged, mat);
      mesh.name = 'body:' + matKey;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      meshes.push(mesh);
    }
    return meshes;
  }
}

/** Generic skinned geometry finisher for garments/face shells (weights already computed). */
export function finishSkinned(geo, mat, name) {
  geo.computeVertexNormals();
  const m = new THREE.SkinnedMesh(geo, mat);
  m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}
