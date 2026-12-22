/**
 * Character assembly: DNA -> skeleton + baked body + face + garments.
 *
 * A Character is purely a visual/physical representation. It holds no
 * simulation state of its own beyond what the renderer needs; the citizen it
 * represents lives in the simulation and pushes DNA/condition changes here.
 */
import * as THREE from 'three';
import { Pushout, buildPushMasks, pushoutMaterial, pushoutDepthMaterial } from '../physics/pushout.js';
import { updateProxies, segSeg } from '../physics/capsules.js';
import { buildSkeleton, buildProxies } from './rig.js';
import { PartBuilder, sphere, DETAIL } from './geom.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildBody } from './body.js';
import { buildHead, MORPHS } from './face.js';
import { buildClothing } from './clothing.js';
import { getMaterials, coreMaterial, setCoreEnergy, farMaterial } from './materials.js';
import { sanitizeDNA } from './dna.js';

/** How much of the second colour each pattern shows (tailor.js: PATTERN). */
const COVER = [0, 0.06, 0.5, 0.36, 0.08, 0.15, 0.25, 0.09, 0.5, 0];
let _lodMat = null;
const lodMaterial = () => (_lodMat ||= farMaterial());

export class Character {
  /** opts.lod: 0 = hero quality; 1 = far crowd (~40% tessellation, one merged draw, no face texture). */
  constructor(dna, opts = {}) {
    this.lod = opts.lod || 0;
    this.group = new THREE.Group();
    this.group.name = 'character';
    this.build(dna);
  }

  build(dnaIn) {
    DETAIL.k = this.lod ? 0.4 : 1;
    try { return this._build(dnaIn); } finally { DETAIL.k = 1; }
  }

  _build(dnaIn) {
    const t0 = performance.now();
    this.dispose();
    const dna = (this.dna = sanitizeDNA(dnaIn));
    const rig = (this.rig = buildSkeleton(dna));
    const M = (this.M = rig.M);
    const pb = new PartBuilder(rig, dna.seed, dna.condition.wear);
    const head = buildHead(pb, rig, dna);
    rig.restOffsets = Object.fromEntries(rig.list.map((b) => [b.name, b.position.toArray()]));
    const cloth = buildClothing(pb, rig, dna);
    buildBody(pb, dna, M, cloth.hidden);
    pb.hide((p) => cloth.hidden.has(p.tag));
    this.hidden = cloth.hidden;

    const mats = getMaterials(dna.finish.gloss);
    let meshes = pb.bake(mats);
    {
      const m = new THREE.SkinnedMesh(cloth.geo, mats.garment);
      m.name = 'garment';
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      meshes.push(m);
      this.garmentGeos = [cloth.geo];
    }
    meshes.push(...head.meshes);

    // energy glass (own emissive material so it can dim with the citizen's reserve)
    this.coreMat = coreMaterial();
    {
      const g = sphere(0.0105 * M.H, 14, 8); g.scale(1, 1, 0.5); g.translate(0, 0, 0.002 * M.H); g.applyMatrix4(cloth.lens.matrix);
      const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), w = cloth.lens.w, top = [];
      for (let k = 0; k < w.length; k += 2) if (w[k + 1] > 0.01) top.push([rig.index[w[k]], w[k + 1]]);
      top.sort((p, q) => q[1] - p[1]).length = Math.min(4, top.length);
      const sum = top.reduce((t, q) => t + q[1], 0);
      for (let i = 0; i < n; i++) top.forEach(([b, v], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = v / sum; });
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([1, 0.62, 0.24], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.SkinnedMesh(g, this.coreMat);
      m.frustumCulled = false;
      m.name = 'core';
      meshes.push(m);
    }

    rig.bones.root.updateMatrixWorld(true);
    rig.skeleton.calculateInverses();
    this.group.add(rig.bones.root);
    if (this.lod) meshes = [this._mergeLod(meshes, head.meshes)];
    const bindM = new THREE.Matrix4();
    for (const m of meshes) {
      m.bind(rig.skeleton, bindM);
      this.group.add(m);
    }
    this.meshes = meshes;
    this.faceMeshes = this.lod ? [] : head.meshes.filter((m) => m.name.startsWith('face:'));
    this.faceMaterial = head.faceMaterial;
    this.eyeMaterial = head.eyeMaterial;
    this.layout = head.layout;
    this.morphIndex = Object.fromEntries(MORPHS.map((k, i) => [k, i]));

    // collision proxies, inflated by the clothing worn over them
    this.proxies = buildProxies(M);
    for (const p of this.proxies) { p.cloth = cloth.cloth[p.bone] || 0; if (cloth.skirt && cloth.skirt.length > 0.2 * M.H && /^thigh/.test(p.name)) p.drape = 0.018; }
    this._measureTorsoCloth();
    this.armOut = this._armOut();

    // garment pushout (GPU): per-vertex masks at bind time, per-character material clones
    this.pushout = new Pushout(this);
    const pmats = {};
    for (const m of meshes) {
      if (!m.name.startsWith('garment')) continue;
      buildPushMasks(this, m.geometry);
      m.material = pmats[m.name] ||= pushoutMaterial(m.material, this.pushout.uniforms);
      m.customDepthMaterial = pmats.depth ||= pushoutDepthMaterial(this.pushout.uniforms);
    }
    this._pushMats = Object.values(pmats);
    updateProxies(this);
    this.pushout.update();
    this.clothThickness = cloth.cloth;
    this.skirt = cloth.skirt ? this._skirtColumns(cloth.skirt) : null;
    this.scarf = cloth.scarf; this.hasBag = cloth.bag; this.hasCane = cloth.cane;

    // sockets for held objects: palm centre, offset toward the grip side
    this.sockets = {};
    for (const [sd, sx] of [['L', 1], ['R', -1]]) {
      this.sockets['hand_' + sd] = { bone: 'hand_' + sd, pos: new THREE.Vector3(-sx * M.handW * 0.42, -M.palm * 0.78, M.handW * 0.08) };
    }
    this.setEnergy(dna.condition.energy);
    this.buildMs = performance.now() - t0;
    this.stats = this._stats();
    return this;
  }

  /**
   * Torso proxies are idealised capsules, but fitted coats follow the real ribcage and
   * pelvis, which bulge past them. Measure how far each torso-owned garment vertex sits
   * outside its nearest torso capsule and use that as the capsule's cloth thickness, so
   * arm corrections keep limbs out of the cloth the player actually sees.
   */
  _measureTorsoCloth() {
    const torso = this.proxies.filter((p) => p.group === 'torso');
    const ends = torso.map((p) => [p.a.clone().applyMatrix4(this.rig.bones[p.bone].matrixWorld), p.b.clone().applyMatrix4(this.rig.bones[p.bone].matrixWorld)]);
    const own = /^(hips|spine1|spine2|chest)$/;
    const v = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), off = new THREE.Vector3(), mine = this.rig.list.map((b) => own.test(b.name));
    const excess = torso.map(() => []);
    // below the hip joint the cloth is soft (skirts, coat skirts flaring over the seat): hanging
    // arms rest against it and the garment pushout dents it around them, so it must not inflate
    // the capsules, or the correction holds the arms out from the body
    const hipY = this.rig.bones.hips.getWorldPosition(new THREE.Vector3()).y;
    for (const g of this.garmentGeos || []) {
      const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      for (let i = 0; i < pos.count; i += 4) {
        if (!mine[si.getX(i)] || sw.getX(i) < 0.6) continue;
        v.fromBufferAttribute(pos, i);
        if (v.y < hipY) continue;
        let best = Infinity, bi = -1;
        torso.forEach((p, k) => {
          const [a, b] = ends[k];
          d.subVectors(b, a);
          const t = Math.max(0, Math.min(1, off.subVectors(v, a).dot(d) / Math.max(1e-9, d.lengthSq())));
          c.copy(a).addScaledVector(d, t);
          off.subVectors(v, c);
          // only the flanks a limb can actually press against: skip cloth well above or below
          // the capsule (shoulder yoke, hem), which arms never reach from the side
          if (Math.abs(off.y) > 0.6 * off.length()) return;
          const e = off.length() - p.r;
          if (e < best) { best = e; bi = k; }
        });
        if (bi >= 0 && best > 0) excess[bi].push(best);
      }
    }
    torso.forEach((p, k) => {
      const e = excess[k].sort((a, b) => a - b);
      if (e.length) p.cloth = Math.max(p.cloth, e[Math.floor(e.length * 0.9)]);
      p.clothMeasured = true;
    });
    // invariant: arms hanging at rest must not touch the torso. Cloth thicker than the gap the
    // resting arm leaves is soft cloth under the arm (the garment pushout dents it), not a wall,
    // otherwise the correction holds slender characters' arms out in an A-pose all day.
    updateProxies(this);
    const c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
    for (const arm of this.proxies.filter((q) => q.group === 'armL' || q.group === 'armR')) {
      for (const p of torso) {
        const gap = Math.sqrt(segSeg(arm.wa, arm.wb, p.wa, p.wb, c1, c2)) - p.r - arm.r - arm.cloth - 0.004;
        p.cloth = Math.max(0, Math.min(p.cloth, gap));
      }
    }
  }

  /**
   * Far LOD: every part merged into ONE skinned mesh with a shared vertex-coloured
   * material (1 draw + 1 shadow draw per citizen instead of ~13 + 13). Face paint and
   * eye texture are dropped; the face takes the porcelain colour and the eyes the iris colour.
   */
  _mergeLod(meshes, headMeshes) {
    const P = new THREE.Color(this.dna.finish.porcelain), iris = new THREE.Color(this.dna.eyes.iris);
    const geos = meshes.map((m) => {
      const src = m.geometry, n = src.attributes.position.count;
      const g = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, src.attributes[k]);
      const mp = src.attributes.matp, pt = src.attributes.pat;
      if (mp) g.setAttribute('matp', mp);
      else { const a = new Float32Array(n * 4), f = m.name === 'eyes' ? [0.15, 0, 0, 0] : [0.34, 0, 0, 0]; for (let i = 0; i < n; i++) a.set(f, i * 4); g.setAttribute('matp', new THREE.BufferAttribute(a, 4)); }
      if (pt && src.attributes.color) { // patterns blur into their average from far away
        const c = src.attributes.color; for (let i = 0; i < n; i++) if (pt.getW(i) > 0.5) { const k = COVER[pt.getW(i)] || 0; c.setXYZ(i, c.getX(i) * (1 - k) + pt.getX(i) * k, c.getY(i) * (1 - k) + pt.getY(i) * k, c.getZ(i) * (1 - k) + pt.getZ(i) * k); }
      }
      if (src.attributes.color) g.setAttribute('color', src.attributes.color);
      else {
        const c = m.name === 'eyes' ? iris : P, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      }
      const si = g.attributes.skinIndex;
      if (!(si.array instanceof Uint16Array)) g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Array.from(si.array), 4));
      g.setIndex(src.index ? src.index : Array.from({ length: n }, (_, i) => i));
      return g;
    });
    const merged = mergeGeometries(geos, false);
    for (const m of meshes) m.geometry.dispose();
    const mesh = new THREE.SkinnedMesh(merged, lodMaterial());
    mesh.name = 'lod';
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    void headMeshes;
    return mesh;
  }

  /** How far (degrees) the arms hang out so the hands clear whatever is worn at the hips. */
  _armOut() {
    const M = this.M, y0 = M.Y.shoulder - M.upperArm - M.foreArm * 0.6, y1 = y0 - M.foreArm * 0.4 - M.palm, d = M.Y.shoulder - (y0 + y1) / 2;
    let w = M.pelvisW;
    for (const g of this.garmentGeos || []) {
      const p = g.attributes.position, si = g.attributes.skinIndex;
      for (let i = 0; i < p.count; i += 2) { const y = p.getY(i); if (y < y1 || y > y0 || Math.abs(p.getZ(i)) > 0.03 * M.H || p.getX(i) < w) continue; const n = this.rig.list[si.getX(i)].name; if (n === 'hips' || /^(sk|thigh)/.test(n)) w = p.getX(i); }
    }
    const need = Math.asin(Math.max(0, Math.min(0.5, (w + M.handW * 0.3 - M.shoulderX) / d))) * 180 / Math.PI;
    return Math.max(2.5, Math.min(11, need));
  }

  /** Per-column radii of the innermost skirt-like garment, for leg collision. */
  _skirtColumns(info) {
    const M = this.M, H = M.H;
    const cols = [];
    const La = 0.13 * H;
    for (let c = 0; c < 8; c++) cols.push({ r1: Infinity, r2: Infinity, len: 0, a: (c / 8) * Math.PI * 2, rb: 0 });
    const hipsInv = this.rig.bones.hips.matrixWorld.clone().invert();
    const waist = new THREE.Vector3(0, 0, 0);
    const v = new THREE.Vector3(), col8 = this.rig.list.map((b) => { const m = /^sk(\d)([ab])$/.exec(b.name); return m ? +m[1] : -1; });
    for (const g of this.garmentGeos || []) {
      const p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      for (let i = 0; i < p.count; i++) {
        const c = col8[si.getX(i)];
        if (c < 0 || sw.getX(i) < 0.4) continue;
        v.fromBufferAttribute(p, i).applyMatrix4(hipsInv).sub(waist);
        const depth = -v.y, r = Math.hypot(v.x, v.z);
        const col = cols[c];
        col.len = Math.max(col.len, depth);
        if (Math.abs(depth - La) < 0.04 * H) col.r1 = Math.min(col.r1, r);
        if (depth > La + 0.04 * H) col.r2 = Math.min(col.r2, r);
      }
    }
    for (const col of cols) {
      const bone = this.rig.bones[`sk${cols.indexOf(col)}a`];
      col.rb = Math.hypot(bone.position.x, bone.position.z);
      if (!isFinite(col.r1)) col.r1 = col.rb + 0.02;
      if (!isFinite(col.r2)) col.r2 = col.r1;
      col.Lb = Math.max(0.02, col.len - La);
    }
    return { La, cols, clearance: info.clearance };
  }

  setEnergy(e, flicker = 1) {
    this.energy = e;
    setCoreEnergy(this.coreMat, e, flicker);
    if (this.eyeMaterial) this.eyeMaterial.emissiveIntensity = 0.06 + 0.22 * e * flicker;
  }

  _stats() {
    let tris = 0, verts = 0;
    for (const m of this.meshes) {
      const g = m.geometry;
      tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      verts += g.attributes.position.count;
    }
    return { drawCalls: this.meshes.length, triangles: Math.round(tris), vertices: verts, bones: this.rig.list.length, buildMs: this.buildMs };
  }

  bone(name) { return this.rig.bones[name]; }

  dispose() {
    if (!this.meshes) return;
    for (const m of this.meshes) m.geometry.dispose();
    this.faceMaterial?.map?.dispose();
    this.faceMaterial?.dispose();
    this.eyeMaterial?.dispose();
    this.coreMat?.dispose();
    for (const m of this._pushMats || []) m.dispose();
    this.rig.skeleton.dispose();
    while (this.group.children.length) this.group.remove(this.group.children[0]);
    this.meshes = null;
    this.garmentGeos = null;
  }
}
