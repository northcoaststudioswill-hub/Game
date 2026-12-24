// ContourCharacter: assembles skeleton + Contour Anatomy layers into one object.
// Rendering only — animation lives in src/animation and drives `bones`.

import * as THREE from 'three';
import { levels } from '../world/lod.js';
import { buildSkeletonDef, createBones, DEFAULT_PROPORTIONS } from './skeletonDef.js';
import { buildAnatomy, REGION } from './anatomy.js';
import { buildContourGeometry } from './contourBuilder.js';
import { createContourUniforms, createContourMaterials } from './contourMaterials.js';
import { damp, clamp01 } from '../core/math.js';

export { REGION };

/** Every nth of a set of ribbons, sharing its vertices. */
/** The same lines through fewer of their points: one is left out where the line runs (in both his shapes, and as it bends
 *  with him) within `tol` metres of straight from the point before to the point after. Four in ten go. */
function easy(geo, tol) {
  const I = geo.index.array, A = geo.attributes, P = A.position.array, Q = A.aAltPos.array, W = A.skinWeight.array, S = A.skinIndex.array, M = A.aMorph.array, R = A.aParams.array, X = A.aSurf.array, E = A.aExpr.array, out = [];
  const off = (B, a, b, c) => { const ux = B[c * 3] - B[a * 3], uy = B[c * 3 + 1] - B[a * 3 + 1], uz = B[c * 3 + 2] - B[a * 3 + 2], l = ux * ux + uy * uy + uz * uz, vx = B[b * 3] - B[a * 3], vy = B[b * 3 + 1] - B[a * 3 + 1], vz = B[b * 3 + 2] - B[a * 3 + 2], t = l > 0 ? Math.max(0, Math.min(1, (vx * ux + vy * uy + vz * uz) / l)) : 0; _t = t; return (vx - ux * t) ** 2 + (vy - uy * t) ** 2 + (vz - uz * t) ** 2; }; let _t = 0;
  const w = (p, j) => { let s = 0; for (let k = 0; k < 4; k++) if (S[p * 4 + k] === j) s += W[p * 4 + k]; return s; };
  const fits = (a, b, c) => {
    if (off(Q, a, b, c) > tol * tol || off(P, a, b, c) > tol * tol) return false; const t = _t;
    if (X[b * 3] !== X[a * 3] || X[b * 3] !== X[c * 3] || Math.abs(R[b * 4 + 1] - R[a * 4 + 1] * (1 - t) - R[c * 4 + 1] * t) > R[b * 4 + 1] * 0.12 || Math.abs(M[b * 3] - M[a * 3] * (1 - t) - M[c * 3] * t) > 0.04) return false;
    for (let k = 0; k < 3; k++) if (Math.abs(E[b * 3 + k] - E[a * 3 + k] * (1 - t) - E[c * 3 + k] * t) > 0.0004) return false;
    for (const p of [a, b, c]) for (let k = 0; k < 4; k++) if (W[p * 4 + k] > 0) { const j = S[p * 4 + k]; if (Math.abs(w(b, j) - w(a, j) * (1 - t) - w(c, j) * t) > 0.09) return false; }
    return true;
  };
  for (let i = 0; i < I.length;) {
    const run = [I[i]]; while (i < I.length && I[i] === run[run.length - 1]) { run.push(I[i + 2]); i += 6; }
    for (let s = 0; s < run.length - 1;) { let e = s + 1; while (e + 1 < run.length && e - s < 6) { let ok = true; for (let k = s + 1; k <= e && ok; k++) ok = fits(run[s], run[k], run[e + 1]); if (!ok) break; e++; } const a = run[s], b = run[e]; out.push(a, a + 1, b, a + 1, b + 1, b); s = e; }
  }
  geo.setIndex(out); return geo;
}
function thinned(geo, n) {
  const I = geo.index.array, out = []; let line = 0, last = [-1, -1, -1];
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (i && !t.some((v) => last.includes(v))) line++; if (line % n === 0) out.push(t[0], t[1], t[2]); last = t; }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(out); g.boundingSphere = geo.boundingSphere; return g;
}

export class ContourCharacter {
  constructor(options = {}) {
    this.group = new THREE.Group();
    this.group.name = 'ContourCharacter';
    this.options = {
      density: 1,
      proportions: { ...DEFAULT_PROPORTIONS },
      ...options,
    };
    this.uniforms = createContourUniforms();
    this.materials = createContourMaterials(this.uniforms);
    this.meshes = {};
    this.regionGain = [1, 1, 1, 1, 1, 1];
    this.regionGainTarget = [1, 1, 1, 1, 1, 1];
    this.reinforce = 0; this.reinforceTarget = 0;
    this.flash = 0;
    this.eye = { open: 1, lid: 0, gaze: new THREE.Vector2(), blinkT: 2.5, blinking: -1 };
    this.expr = 0;   // facial effort, set by the animator
    this.constructionView = 0;
    this.skeletonHelper = null;
    this.build();
  }

  /** (Re)builds skeleton and all geometry from current options. Cheap enough to call from the lab panel. */
  build() {
    const prevPose = this.bones ? Object.fromEntries(Object.entries(this.bones).map(([k, b]) => [k, b.quaternion.clone()])) : null;
    for (const m of Object.values(this.meshes)) { this.group.remove(m); if (m.geometry && !m.userData.sharedGeo) m.geometry.dispose(); }
    if (this.boneRoot) this.group.remove(this.boneRoot);
    if (this.skeleton) this.skeleton.dispose();
    const helperWasOn = !!this.skeletonHelper; this.showSkeleton(false);

    const t0 = performance.now();
    this.def = buildSkeletonDef(this.options.proportions);
    this.anatomy = buildAnatomy(this.def);
    this.uniforms.uChA.value.copy(this.anatomy.heart);
    { const sh = this.def.bones.find((b) => b.name === 'upperArmR'); if (sh) this.uniforms.uChB.value.copy(sh.pos); }
    const geo = buildContourGeometry(this.def, this.anatomy, { density: this.options.density });
    this.uniforms.uRingGap.value = 0.0074 / this.options.density;
    this.stats = { ...geo.stats, buildMs: performance.now() - t0 };

    const b = createBones(this.def);
    this.bones = b.map; this.boneList = b.list; this.boneRoot = b.root;
    this.group.add(b.root);
    const inverses = this.def.bones.map((d) => new THREE.Matrix4().makeTranslation(-d.pos.x, -d.pos.y, -d.pos.z));
    this.skeleton = new THREE.Skeleton(b.list, inverses);
    if (prevPose) for (const k in prevPose) if (this.bones[k]) this.bones[k].quaternion.copy(prevPose[k]);

    easy(geo.contour, 0.0008);
    const M = this.materials;
    const mk = (name, geometry, material, order, shared = false) => {
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.name = name; mesh.renderOrder = order; mesh.frustumCulled = false;
      mesh.userData.sharedGeo = shared;
      this.group.add(mesh);
      mesh.bind(this.skeleton, new THREE.Matrix4());
      this.meshes[name] = mesh;
      return mesh;
    };
    mk('inner', geo.shell, M.inner, 19);
    mk('back', geo.contour, M.back, 20);
    mk('energy', geo.energy, M.energy, 21);
    mk('sections', geo.sections, M.sections, 22);
    const depth = mk('shellDepth', geo.shell, M.shellDepth, 23);
    depth.castShadow = true; levels(depth, { sizes: [0.0075, 0.02], far: [2.2], shadow: 2 });   // (his shadow from a coarser body, and from a few steps back the picture too)
    mk('shell', geo.shell, M.shell, 24, true);
    this.meshes.inner.userData.sharedGeo = true;
    for (const k of ['inner', 'shell']) { this.meshes[k].onBeforeRender = depth.onBeforeRender; this.meshes[k].onAfterRender = depth.onAfterRender; }
    mk('front', geo.contour, M.front, 25, true);
    mk('crest', geo.crest, M.crest, 25.5);
    mk('ghost', thinned(geo.contour, 2), M.ghost, 25.8);

    // eyes ride on the head bone
    const headR = this.anatomy.regions.find((r) => r.name === 'head');
    const hs = this.options.proportions.headSize;
    const headPos = this.def.byName.head.pos;
    const eyeGeo = new THREE.PlaneGeometry(0.046 * hs, 0.046 * hs / 1.7);
    this.eyes = [];
    for (const s of [1, -1]) {
      const p = headR.loft.point(headR.eye.v * headR.headDims.Hh, s * headR.eye.th, new THREE.Vector3());
      const n = headR.loft.normal(headR.eye.v * headR.headDims.Hh, s * headR.eye.th, new THREE.Vector3());
      n.lerp(new THREE.Vector3(s * 0.25, 0, 1).normalize(), 0.55).normalize();
      const x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), n).normalize();
      const y = new THREE.Vector3().crossVectors(n, x);
      const mesh = new THREE.Mesh(eyeGeo, s > 0 ? M.eyeL : M.eyeR);
      mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n));
      mesh.position.copy(p).addScaledVector(n, 0.0048).sub(headPos);
      mesh.position.x -= s * 0.0015;
      mesh.renderOrder = 26; mesh.frustumCulled = false;
      this.bones.head.add(mesh);
      this.eyes.push(mesh);
    }
    this.applyConstructionView();
    if (helperWasOn) this.showSkeleton(true);
  }

  /** His lines through whatever stands between him and the camera (not in a scene, nor in the lab's other views). */
  seen(on) { const g = this.meshes.ghost; if (!g) return; this.materials.ghost.uniforms.uGhost.value = 0.85; g.visible = on && this.constructionView === 0; }

  // ---- lab hooks
  setDensity(d) { this.options.density = d; this.build(); }
  setProportions(p) { Object.assign(this.options.proportions, p); this.build(); }

  showSkeleton(on) {
    if (on && !this.skeletonHelper) {
      this.skeletonHelper = new THREE.SkeletonHelper(this.boneRoot);
      this.skeletonHelper.material.depthTest = false; this.skeletonHelper.material.transparent = true;
      this.skeletonHelper.renderOrder = 100;
      (this.group.parent || this.group).add(this.skeletonHelper);
    } else if (!on && this.skeletonHelper) {
      this.skeletonHelper.parent && this.skeletonHelper.parent.remove(this.skeletonHelper);
      this.skeletonHelper.dispose(); this.skeletonHelper = null;
    }
  }

  /** 0 full | 1 guide surfaces | 2 contours only | 3 internal structure | 4 shell only */
  setConstructionView(mode) { this.constructionView = mode; this.applyConstructionView(); }
  applyConstructionView() {
    const m = this.constructionView, v = this.meshes;
    if (!v.shell) return;
    v.back.visible = m === 0 || m === 2;
    v.front.visible = m === 0 || m === 2;
    v.crest.visible = m === 0 || m === 2;
    v.energy.visible = m === 0 || m === 3;
    v.sections.visible = m === 0 || m === 3;
    v.shell.visible = m === 0 || m === 1 || m === 4;
    v.shellDepth.visible = v.shell.visible;
    v.inner.visible = m === 0 || m === 3;
    this.uniforms.uConstruct.value = m === 1 ? 1 : 0;
    for (const e of this.eyes) e.visible = m === 0 || m === 4;
  }

  // ---- energy / transformation API (used by animation + gameplay)
  setRegionGain(region, gain) { this.regionGainTarget[region] = gain; }
  resetRegionGains() { this.regionGainTarget.fill(1); }
  /** Compression wave rising from the feet (landings). */
  landingWave(strength) { this.uniforms.uWave.value.set(this.uniforms.uTime.value, strength, 0, 0); }
  /** Ray charge: gather light in the heart for `gather` s, then surge it through the chest and right arm. */
  chargeRay(strength = 1, gather = 0.3) { const u = this.uniforms.uCharge.value; u.x = this.uniforms.uTime.value; u.y = strength; u.w = gather; }
  /** While the ray arm is up, a current keeps running along the same path (0..1). */
  setArmed(level) { this.uniforms.uCharge.value.z = level; if (level > 0 && this.uniforms.uCharge.value.y === 0) this.uniforms.uCharge.value.y = 1; }

  /** Bright surge running outward along a region (attacks, interaction). */
  surge(region, strength = 1, speed = 1.4) { this.uniforms.uSurge.value.set(this.uniforms.uTime.value, strength, region, speed); }
  setReinforced(on) { this.reinforceTarget = on ? 1 : 0; }

  update(dt, time, camera, renderer) {
    const u = this.uniforms;
    u.uTime.value = time;
    if (camera && renderer) {
      const h = renderer.domElement.height;
      u.uPixelScale.value = (2 * Math.tan((camera.fov * Math.PI / 180) / 2)) / h;
    }
    for (let i = 0; i < 6; i++) this.regionGain[i] = damp(this.regionGain[i], this.regionGainTarget[i], 9, dt);
    u.uRegionGain.value = this.regionGain;
    // the reorganisation takes ~1.6 s to sweep down the arm
    const dir = Math.sign(this.reinforceTarget - this.reinforce);
    this.reinforce = clamp01(this.reinforce + dir * dt / 1.6);
    u.uMorph.value = this.reinforce;
    u.uExpr.value = this.expr;
    this.flash = damp(this.flash, 0, 3.5, dt);
    u.uFlash.value = this.flash;

    // eyes: blink + gaze
    const e = this.eye;
    e.blinkT -= dt;
    if (e.blinkT <= 0 && e.blinking < 0) { e.blinking = 0; e.blinkT = 2.2 + Math.random() * 3.8; }
    let open = 1;
    if (e.blinking >= 0) {
      e.blinking += dt / 0.16;
      open = Math.abs(e.blinking * 2 - 1);
      if (e.blinking >= 1) e.blinking = -1;
    }
    open *= e.open * (1 + 0.24 * Math.max(0, -this.expr));   // eyes widen in alarm
    for (const m of [this.materials.eyeL, this.materials.eyeR]) {
      m.uniforms.uOpen.value = open;
      m.uniforms.uLid.value = e.lid;
      m.uniforms.uGaze.value.copy(e.gaze);
    }
  }
}
