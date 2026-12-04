/**
 * Modular clothing.
 *
 * Fitting: garments are swept tubes along bone chains whose cross-sections
 * are *shrink-wrapped to the actual body geometry* (plus any garments
 * already worn beneath), then offset by a per-layer clearance. Every outfit
 * therefore fits every body proportion with no hand tuning, and nothing
 * pokes through in the rest pose by construction.
 *
 * Deformation: garment vertices are skinned to the same skeleton with
 * smooth weights across joints. Skirts and coat tails ride eight spring-
 * driven "skirt bones" (see physics/secondary.js) that are pushed out of the
 * leg proxies every frame, instead of unrestricted cloth simulation.
 *
 * Hiding: body parts fully enclosed by opaque garments are removed from the
 * body mesh (they can never poke through what they don't render).
 *
 * Layers: garments are built inner to outer; each garment's vertices are
 * added to the fitting pool for the next, so a coat fits over a waistcoat
 * over a shirt.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sphere, cyl, torus, rbox, capsule, xf, limbShell, profileFn } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { buildFoot } from './body.js';

const PI = Math.PI;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ORDER = ['shirt', 'trousers', 'skirt', 'waistcoat', 'robe', 'jacket', 'apron', 'armor', 'belt', 'scarf', 'cravat', 'boots', 'hat', 'gloves'];

/** Point pool for fitting, bucketed by bone. */
class FitPool {
  constructor(pb) {
    this.byBone = new Map();
    const v = new THREE.Vector3();
    for (const part of pb.parts) {
      const m = pb.rig.bones[part.bone].matrixWorld;
      const p = part.geo.attributes.position;
      const step = p.count > 400 ? 2 : 1;
      let arr = this.byBone.get(part.bone);
      if (!arr) this.byBone.set(part.bone, (arr = []));
      for (let i = 0; i < p.count; i += step) { v.fromBufferAttribute(p, i).applyMatrix4(m); arr.push(v.x, v.y, v.z); }
    }
  }
  addGeometry(geo, boneOfVertex) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const b = boneOfVertex(i);
      let arr = this.byBone.get(b);
      if (!arr) this.byBone.set(b, (arr = []));
      arr.push(p.getX(i), p.getY(i), p.getZ(i));
    }
  }
  points(bones) { const out = []; for (const b of bones) { const a = this.byBone.get(b); if (a) out.push(a); } return out; }
}

/**
 * Sweep a fitted tube.
 * spec.path: [{p: Vector3 (bind space), bone}] - polyline; segment k belongs to path[k].bone
 * spec.fit: bone names whose geometry (and inner garments) the tube must enclose
 * spec.clear: clearance (m), or fn(t, th)
 * spec.maxR: ignore fit points further than this from the axis
 * spec.th: [a0, a1] angular range (0 = front, +PI/2 = character's left); full if omitted
 * spec.len: fn(th) -> fraction of path covered (variable hems), default 1
 * spec.shape: fn(t, th, r) -> r  (flare etc.)
 * spec.weights: optional fn(t, th, pathBoneWeights, depth) -> [[bone, w]...]
 * spec.blend: joint blend half-width as fraction of the adjoining segments
 */
function sweepTube(rig, pool, spec) {
  const segs = spec.segs || 28, rows = spec.rows || 18;
  const path = spec.path;
  // arc-length parametrisation
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + path[i].p.distanceTo(path[i - 1].p));
  const total = cum[cum.length - 1];
  const frontRef = spec.frontRef || new THREE.Vector3(0, 0, 1);
  const leftRef = spec.leftRef || new THREE.Vector3(1, 0, 0);
  const at = (s) => {
    s = Math.max(0, Math.min(total, s));
    let k = 0;
    while (k < path.length - 2 && cum[k + 1] < s) k++;
    const a = path[k].p, b = path[k + 1].p;
    const t = (s - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]);
    const c = a.clone().lerp(b, t);
    // smooth tangent: average neighbouring segment directions near joints
    const d0 = b.clone().sub(a).normalize();
    let d = d0.clone();
    if (k > 0 && t < 0.25) d.lerp(a.clone().sub(path[k - 1].p).normalize(), 0.5 * (1 - t / 0.25)).normalize();
    if (k < path.length - 2 && t > 0.75) d.lerp(path[k + 2].p.clone().sub(b).normalize(), 0.5 * ((t - 0.75) / 0.25)).normalize();
    const f = frontRef.clone().addScaledVector(d, -frontRef.dot(d)).normalize();
    const l = leftRef.clone().addScaledVector(d, -leftRef.dot(d)).normalize();
    return { c, d, f, l, k, t };
  };

  // ---- fitted radius table R[ring][bin] ----
  const NR = 26, NB = 32;
  const R = [];
  const pts = pool.points(spec.fit);
  const maxR = spec.maxR || 1;
  const slab = (total / NR) * 0.9 + 0.004;
  const q = new THREE.Vector3();
  for (let r = 0; r <= NR; r++) {
    const fr = at((r / NR) * total);
    const row = new Float32Array(NB).fill(0);
    for (const arr of pts) for (let i = 0; i < arr.length; i += 3) {
      q.set(arr[i] - fr.c.x, arr[i + 1] - fr.c.y, arr[i + 2] - fr.c.z);
      const ax = q.dot(fr.d);
      if (Math.abs(ax) > slab) continue;
      const x = q.dot(fr.l), z = q.dot(fr.f);
      const rad = Math.hypot(x, z);
      if (rad > maxR) continue;
      let th = Math.atan2(x, z);
      const bin = Math.round(((th + PI) / (2 * PI)) * NB) % NB;
      for (let o = -1; o <= 1; o++) { const bb = (bin + o + NB) % NB; if (rad > row[bb]) row[bb] = rad; }
    }
    R.push(row);
  }
  // fill empty bins, then smooth: fabric bridges hollows (dilate) and stays smooth (blur)
  const minR = spec.minR || 0.01;
  for (const row of R) {
    let any = false; for (const v of row) if (v > 0) any = true;
    if (!any) row.fill(minR);
    for (let pass = 0; pass < 2; pass++) for (let b = 0; b < NB; b++) if (row[b] === 0) { const a = row[(b + NB - 1) % NB], c = row[(b + 1) % NB]; row[b] = Math.max(a, c); }
    for (let b = 0; b < NB; b++) row[b] = Math.max(row[b], minR);
  }
  const rawR = R.map((row) => Array.from(row).map((v) => +v.toFixed(3)));
  const ringDs = total / NR, slopeOf = typeof spec.slope === 'function' ? spec.slope : () => spec.slope ?? 0.9;
  for (let it = 0; it < 2; it++) {
    for (let r = 0; r < R.length; r++) {
      const row = R[r], prev = R[Math.max(0, r - 1)], next = R[Math.min(R.length - 1, r + 1)];
      const out = new Float32Array(NB);
      const slope = slopeOf(r / NR);
      for (let b = 0; b < NB; b++) {
        // fabric bridges hollows but follows the body: radius may fall by at most ~one ring spacing per ring
        const m = Math.max(row[b], prev[b] - ringDs * slope, next[b] - ringDs * slope, row[(b + 1) % NB] * 0.96, row[(b + NB - 1) % NB] * 0.96);
        out[b] = m;
      }
      R[r] = out;
    }
  }
  if (typeof window !== 'undefined' && window.__fitDebug) window.__fitDebug.push({ name: spec.debugName, total, rows: R.map((row) => Array.from(row).map((v) => +v.toFixed(3))), raw: rawR });
  const sampleR = (t, th) => {
    const rf = t * NR, r0 = Math.min(NR, Math.floor(rf)), r1 = Math.min(NR, r0 + 1), fr = rf - r0;
    const bf = ((th + PI) / (2 * PI)) * NB, b0 = Math.floor(bf) % NB, b1 = (b0 + 1) % NB, fb = bf - Math.floor(bf);
    const a = R[r0][b0] * (1 - fb) + R[r0][b1] * fb;
    const c = R[r1][b0] * (1 - fb) + R[r1][b1] * fb;
    return a * (1 - fr) + c * fr;
  };

  // ---- vertices ----
  const th0 = spec.th ? spec.th[0] : -PI, th1 = spec.th ? spec.th[1] : PI;
  const closed = !spec.th;
  const cols = closed ? segs : segs + 1;
  const pos = [], uv = [], col = [], si = [], sw = [];
  const base = new THREE.Color(spec.color), trim = new THREE.Color(spec.trim || spec.color);
  const blendW = spec.blend ?? 0.25;
  const segLen = (i) => cum[i + 1] - cum[i];
  const nSeg = path.length - 1;
  /** Bone weights along the path: each segment's bone, cross-faded at the joints. */
  const weightAlong = (s) => {
    const w = new Map();
    const blendAt = (k) => { // k: interior node index (1..nSeg-1)
      const h = blendW * Math.min(segLen(k - 1), segLen(k)) + 1e-5;
      return sstep(-h, h, s - cum[k]);
    };
    for (let i = 0; i < nSeg; i++) {
      const a = i === 0 ? 1 : blendAt(i);
      const b = i === nSeg - 1 ? 1 : 1 - blendAt(i + 1);
      const v = a * b;
      if (v > 0) w.set(path[i].bone, (w.get(path[i].bone) || 0) + v);
    }
    return w;
  };
  const vtxBone = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) {
      const th = th0 + ((th1 - th0) * i) / (closed ? segs : segs);
      const lenF = spec.len ? spec.len(th) : 1;
      const t = (j / rows) * lenF;
      const s = t * total;
      const fr = at(s);
      let r = sampleR(t, th);
      const clr = typeof spec.clear === 'function' ? spec.clear(t, th) : spec.clear;
      r += clr;
      if (spec.shape) r = spec.shape(t, th, r, s);
      const p = fr.c.clone().addScaledVector(fr.f, Math.cos(th) * r).addScaledVector(fr.l, Math.sin(th) * r);
      if (spec.post) spec.post(p, t, th, s, fr);
      pos.push(p.x, p.y, p.z);
      uv.push(i / segs * 4, s * 6);
      // colour: trim bands at hems, cuffs and open edges
      const edgeDist = Math.min(
        spec.trimBottom === false ? 9 : (lenF - t) * total,
        spec.trimTop ? t * total : 9,
        spec.th ? Math.min(th - th0, th1 - th) * r : 9
      );
      const tw = spec.trimWidth ?? 0.012;
      const c = edgeDist < tw ? trim : base;
      const shade = 0.92 + 0.08 * Math.cos(th * 2) * 0.5 + (spec.shadeFn ? spec.shadeFn(t, th) : 0);
      col.push(c.r * shade, c.g * shade, c.b * shade);
      // weights
      let w = spec.weights ? spec.weights(t, th, s, fr, weightAlong) : weightAlong(s);
      if (!(w instanceof Map)) w = new Map(w);
      const top = [...w.entries()].filter(([, v]) => v > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = top.reduce((a, [, v]) => a + v, 0) || 1;
      for (let k = 0; k < 4; k++) {
        si.push(top[k] ? rig.index[top[k][0]] : 0);
        sw.push(top[k] ? top[k][1] / sum : 0);
      }
      vtxBone.push(top[0][0]);
    }
  }
  const idx = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < (closed ? segs : segs); i++) {
    const i1 = closed ? (i + 1) % segs : i + 1;
    const a = j * cols + i, b = j * cols + i1, c = (j + 1) * cols + i, d = (j + 1) * cols + i1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (spec.flipNormals) { const n = g.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
  pool.addGeometry(g, (i) => vtxBone[i]);
  g.userData.sampleR = sampleR;
  g.userData.at = at;
  g.userData.total = total;
  return g;
}

/** World (bind) position of a bone, offset in the bone's local frame. */
function bp(rig, bone, off = [0, 0, 0]) { return new THREE.Vector3(...off).applyMatrix4(rig.bones[bone].matrixWorld); }

/** Skirt-bone weights: hips at the waistband, then the two nearest spring columns, a/b by depth. */
function skirtWeights(M, waistDepth = 0.035) {
  return (t, th, s) => {
    const w = new Map();
    const hipW = 1 - sstep(0, waistDepth * M.H, s);
    if (hipW > 0) w.set('hips', hipW);
    const rest = 1 - hipW;
    if (rest <= 0) return w;
    // th: 0 front, +PI/2 left. column i sits at angle i*PI/4 (0 front, increasing toward left)
    let a = ((th % (2 * PI)) + 2 * PI) % (2 * PI);
    const f = a / (PI / 4), c0 = Math.floor(f) % 8, c1 = (c0 + 1) % 8, fb = f - Math.floor(f);
    const segA = 0.13 * M.H;
    const tb = sstep(segA * 0.75, segA * 1.25, s);
    for (const [c, wc] of [[c0, 1 - fb], [c1, fb]]) {
      w.set(`sk${c}a`, (w.get(`sk${c}a`) || 0) + rest * wc * (1 - tb));
      w.set(`sk${c}b`, (w.get(`sk${c}b`) || 0) + rest * wc * tb);
    }
    return w;
  };
}

/**
 * Build all garments for a character.
 * Returns { meshes, hidden:Set<tag>, cloth:{bone: thickness}, skirt:{active, length}, coreOffset }
 */
export function buildClothing(pb, rig, dna) {
  const { M } = rig;
  const H = M.H;
  const pool = new FitPool(pb);
  const out = { geos: { fabric: [], leather: [] }, hidden: new Set(), cloth: {}, skirt: null, coreOffset: 0 };
  const has = (t) => dna.outfit.find((g) => g.type === t);
  const items = [...dna.outfit].sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
  const addCloth = (bones, th) => { for (const b of bones) out.cloth[b] = Math.max(out.cloth[b] || 0, th); };
  const hide = (...tags) => tags.forEach((t) => out.hidden.add(t));
  let torsoLayer = 0;
  const MET = METAL_COLORS[dna.finish.metal];
  const bootsItem = has('boots');
  const tallBoots = bootsItem && bootsItem.height !== 'ankle';
  const legsCovered = has('trousers');

  // Ankle boots go on before trousers (trouser hems fall over them).
  const order = items.filter((g) => !(g.type === 'boots' && !tallBoots));
  if (bootsItem && !tallBoots) order.splice(order.findIndex((g) => g.type === 'trousers') >= 0 ? order.findIndex((g) => g.type === 'trousers') : 0, 0, bootsItem);

  const torsoPath = (top) => {
    const p = [
      { p: bp(rig, 'hips', [0, -0.045 * H, 0]), bone: 'hips' },
      { p: bp(rig, 'spine1'), bone: 'spine1' },
      { p: bp(rig, 'spine2'), bone: 'spine2' },
      { p: bp(rig, 'chest'), bone: 'chest' },
      { p: bp(rig, 'neck', [0, M.neck * 0.25, 0]), bone: 'neck' },
    ];
    if (top === 'high') p.push({ p: bp(rig, 'neck', [0, M.neck * 0.95, 0.003 * H]), bone: 'neck' });
    if (top === 'band') p.push({ p: bp(rig, 'neck', [0, M.neck * 0.6, 0.002 * H]), bone: 'neck' });
    return p;
  };
  const torsoFit = ['hips', 'spine1', 'spine2', 'chest', 'neck'];
  const torsoBones = ['spine1', 'spine2', 'chest', 'hips'];

  function torso(item, layer, opts = {}) {
    const top = opts.collar || 'none';
    const path = torsoPath(top);
    if (opts.startAt) path[0] = { p: bp(rig, 'hips', [0, opts.startAt * H, 0]), bone: 'hips' };
    const open = opts.open || 0; // half-angle of the front opening
    const vneck = opts.vneck || 0;
    const clear = 0.005 + layer * 0.0075 + (opts.extra || 0);
    const yokeY = bp(rig, 'neck', [0, M.neck * 0.25, 0]).y;
    const neckR = 0.03 * H;
    const g = sweepTube(rig, pool, {
      debugName: 'torso:' + item.type, path, fit: torsoFit, clear, maxR: M.chestW * 1.6, segs: 32, rows: 30, blend: 0.45, slope: (t) => (t > 0.72 ? 12 : 3),
      color: item.color, trim: item.trim, trimTop: open > 0 || vneck > 0, trimBottom: opts.trimBottom !== false, trimWidth: opts.trimWidth,
      th: open ? [open, 2 * PI - open] : undefined,
      len: vneck ? (th) => 1 - vneck * Math.max(0, Math.cos(th)) ** 6 : undefined,
      // Shoulder skinning: the corners of the yoke partly follow the upper arm, so raising an
      // arm lifts the coat's shoulder with it instead of driving the arm through the cloth.
      weights: (t, th, s, fr, along) => {
        const w = along(s);
        const side = Math.sin(th);
        const k = sstep(0.62, 0.95, Math.abs(side)) * sstep(yokeY - 0.085 * H, yokeY - 0.015 * H, fr.c.y) * 0.5;
        if (k > 0) {
          for (const [b, v] of w) w.set(b, v * (1 - k));
          w.set(side > 0 ? 'upperArm_L' : 'upperArm_R', k);
        }
        return w;
      },
      // Shoulder line: cloth runs from the neck yoke down and out to the shoulder point at a
      // ~22 degree slope, rounding over the corner instead of forming a flat shelf. The cap is
      // offset by this layer's clearance, so outer layers always stay outside inner ones.
      post: (p, t, th, s, fr) => {
        const dy = yokeY - p.y;
        if (dy > 0.16 * H * 0.6) return;
        const off = p.clone().sub(fr.c);
        const lx = off.dot(fr.l);
        const cap = neckR + clear + Math.max(0, dy) * 1.9;
        const ax = Math.abs(lx);
        const k = 0.014;
        const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (cap - ax) / k));
        const soft = cap * (1 - h) + ax * h - k * h * (1 - h); // smooth min(ax, cap)
        if (soft < ax) p.addScaledVector(fr.l, Math.sign(lx) * (soft - ax));
      },
    });
    // the torso tube's angular range for open garments is centred on the back
    out.geos.fabric.push(g);
    addCloth(['chest', 'spine2', 'spine1', 'hips'], clear + 0.004);
    torsoLayer = Math.max(torsoLayer, clear + 0.004);
    return g;
  }

  function sleeves(item, layer, opts = {}) {
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1;
      const ua = 'upperArm_' + sd, fa = 'foreArm_' + sd;
      const len = opts.len || 'long';
      const path = [
        { p: bp(rig, ua, [-sx * M.rUpperArm * 0.55, M.rUpperArm * 0.55, 0]), bone: 'clav_' + sd },
        { p: bp(rig, ua, [0, -M.rUpperArm * 0.4, 0]), bone: ua },
        { p: bp(rig, fa), bone: fa },
      ];
      if (len === 'long') path.push({ p: bp(rig, fa, [0, -M.foreArm * 1.01, 0]), bone: fa });
      else if (len === 'rolled') path.push({ p: bp(rig, fa, [0, -M.foreArm * 0.2, 0]), bone: fa });
      else path[2] = { p: bp(rig, ua, [0, -M.upperArm * 0.55, 0]), bone: ua };
      const clear = 0.005 + layer * 0.0075 + (opts.extra || 0);
      const bell = opts.bell || 0;
      const g = sweepTube(rig, pool, {
        path, fit: ['clav_' + sd, ua, fa], clear, maxR: M.rUpperArm * 2.1, segs: 20, rows: 16, blend: 0.3,
        frontRef: new THREE.Vector3(0, 0, 1), leftRef: new THREE.Vector3(sx, 0, 0),
        color: item.color, trim: item.trim, trimWidth: len === 'rolled' ? 0.03 : 0.014,
        shape: (t, th, r) => r * (0.7 + 0.3 * Math.sqrt(sstep(0, 0.1, t))) * (1 + 0.16 * Math.sin(PI * sstep(0.04, 0.36, t)) * (0.6 + 0.4 * Math.cos(th) ** 2)) * (1 + bell * t * t) + (len === 'rolled' && t > 0.86 ? 0.006 : 0),
        slope: 2.5,
      });
      out.geos.fabric.push(g);
      addCloth([ua], clear + 0.004);
      if (len === 'long') { addCloth([fa], clear + 0.004); hide('foreArm_' + sd, 'elbow_' + sd); }
      if (len === 'rolled') hide('elbow_' + sd);
      hide('upperArm_' + sd, 'shoulderCup_' + sd, 'shoulderBall_' + sd, 'clav_' + sd);
    }
  }

  function legTubes(item, layer, opts = {}) {
    const loose = item.fit === 'loose';
    const clear = 0.005 + layer * 0.006 + (loose ? 0.008 : 0);
    // hip section
    const hipPath = [
      { p: bp(rig, 'spine1', [0, 0.012 * H, 0]), bone: 'spine1' },
      { p: bp(rig, 'hips'), bone: 'hips' },
      { p: bp(rig, 'hips', [0, -M.pelvisUp - 0.04 * H, 0]), bone: 'hips' },
    ];
    const hg = sweepTube(rig, pool, { path: hipPath, fit: ['hips', 'spine1', 'thigh_L', 'thigh_R'], clear, maxR: M.pelvisW * 1.7, segs: 32, rows: 8, blend: 0.4, color: item.color, trim: item.trim, trimTop: true, trimBottom: false, trimWidth: 0.02 });
    out.geos.fabric.push(hg);
    const end = opts.endAt; // 'ankle' | 'boot'
    for (const sd of ['L', 'R']) {
      const th = 'thigh_' + sd, sh = 'shin_' + sd;
      const path = [
        { p: bp(rig, th, [0, 0.045 * H, 0]), bone: 'hips' },
        { p: bp(rig, th, [0, -M.thigh * 0.2, 0]), bone: th },
        { p: bp(rig, sh), bone: sh },
        { p: bp(rig, sh, [0, -M.shin * (end === 'boot' ? 0.62 : 1.02), 0]), bone: sh },
      ];
      const g = sweepTube(rig, pool, {
        path, fit: [th, sh], clear, maxR: M.rThigh * 1.9, segs: 22, rows: 22, blend: 0.3,
        color: item.color, trim: item.trim, trimWidth: 0.008,
        weights: (t, thA, s) => {
          // thigh top blends from the pelvis into the thigh; knee blends thigh/shin
          const L0 = path[0].p.distanceTo(path[1].p), L1 = L0 + path[1].p.distanceTo(path[2].p);
          const w = new Map();
          const a = sstep(0, L0 * 1.2, s);
          const k = sstep(L1 - M.rShin * 0.8, L1 + M.rShin * 0.8, s);
          w.set('hips', (1 - a) * 0.85);
          w.set(th, a * (1 - k) + (1 - a) * 0.15);
          w.set(sh, a * k);
          return w;
        },
        shape: (t, thA, r) => r + (loose ? 0.012 * t * t : 0),
      });
      out.geos.fabric.push(g);
      addCloth([th], clear + 0.004);
      if (end !== 'knee') addCloth([sh], clear + 0.004);
      hide('thigh_' + sd, 'knee_' + sd, 'hipBall_' + sd, 'shin_' + sd);
    }
    hide('pelvis');
    addCloth(['hips'], clear + 0.004);
  }

  function skirt(item, layer, opts = {}) {
    const lenH = opts.length ?? ({ knee: 0.27, calf: 0.38, ankle: 0.46 }[item.length] || 0.38);
    const total = lenH * H;
    const top = bp(rig, 'spine1', [0, 0.005 * H, 0]);
    const path = [{ p: top, bone: 'hips' }, { p: top.clone().add(new THREE.Vector3(0, -total, 0)), bone: 'hips' }];
    const clear = 0.006 + layer * 0.0075 + (opts.extra || 0);
    const flare = opts.flare ?? 0.06;
    const g = sweepTube(rig, pool, {
      path, fit: ['hips', 'spine1', 'thigh_L', 'thigh_R', 'shin_L', 'shin_R'], clear, maxR: M.pelvisW * 2.2,
      segs: opts.segs || 40, rows: 20, th: opts.th, len: opts.hem,
      frontRef: new THREE.Vector3(0, 0, 1), leftRef: new THREE.Vector3(1, 0, 0),
      color: item.color, trim: item.trim, trimTop: !!opts.th, trimWidth: opts.trimWidth ?? 0.02,
      weights: skirtWeights(M, opts.waistDepth),
      // A-line: never narrower than the ring above, plus flare; legs need room to stride
      shape: (t, th, r, s) => {
        const legRoom = M.hipX + M.rThigh * 1.35 + clear;
        const below = s > 0.06 * H ? 1 : s / (0.06 * H);
        return Math.max(r, legRoom * below * (Math.abs(Math.sin(th)) * 0.35 + 0.65)) + flare * t * total * (opts.flareMul || 1);
      },
    });
    out.geos.fabric.push(g);
    out.skirt = { length: Math.max(out.skirt?.length || 0, total), clearance: clear };
  }

  for (const item of order) {
    switch (item.type) {
      case 'shirt': {
        torso(item, 0, { collar: item.collar === 'open' ? 'none' : item.collar, vneck: item.collar === 'open' ? 0.08 : 0 });
        sleeves(item, 0, { len: item.sleeve });
        if (item.collar === 'high') {
          // folded collar points
          for (const sx of [1, -1]) pb.add(xf(rbox(0.022 * H, 0.016 * H, 0.002 * H, 0.001), [sx * 0.018 * H, M.neck * 0.45, 0.022 * H], [10, sx * 35, sx * 25]), 'neck', 'fabric', item.color, { tag: 'garment', wear: 0.2 });
        }
        hide('chest', 'waist', 'spine', 'chestCollar');
        break;
      }
      case 'waistcoat': {
        const g = torso(item, 1.3, { open: 0, startAt: item.cut === 'long' ? -0.06 : -0.035, trimWidth: 0.008 });
        // buttons down the front
        for (let i = 0; i < 5; i++) {
          const t = 0.22 + i * 0.12;
          const fr = g.userData.at(t * g.userData.total);
          const r = g.userData.sampleR(t, 0) + 0.005 + 1.3 * 0.0075 + 0.001;
          const p = fr.c.clone().addScaledVector(fr.f, r);
          const bone = t < 0.3 ? 'spine1' : t < 0.55 ? 'spine2' : 'chest';
          const local = p.applyMatrix4(rig.bones[bone].matrixWorld.clone().invert());
          pb.add(xf(sphere(0.0038 * H, 8, 6), local.toArray(), [0, 0, 0], [1, 1, 0.55]), bone, 'metal', item.trim, { tag: 'garment', wear: 0.3 });
        }
        if (item.cut === 'long') skirt(item, 2, { length: 0.09, th: [-PI * 0.42, PI * 0.42], hem: (th) => 0.55 + 0.45 * Math.cos(th) ** 2, flare: 0.02, trimWidth: 0.008, waistDepth: 0.02, segs: 18 });
        break;
      }
      case 'jacket': {
        const cut = item.cut;
        const open = cut === 'cropped' ? 0.22 : 0.3;
        torso(item, 2.6, { open, collar: 'band', extra: 0.002, trimWidth: 0.016, trimBottom: cut === 'cropped' });
        sleeves(item, 2.6, { len: 'long', extra: 0.002 });
        if (cut === 'frock') skirt(item, 3, { length: 0.36, th: [0.25, 2 * PI - 0.25], flare: 0.05, trimWidth: 0.016 });
        if (cut === 'tailcoat') skirt(item, 3, { length: 0.4, th: [0.5, 2 * PI - 0.5], hem: (th) => 0.12 + 0.88 * sstep(0.9, 2.3, PI - Math.abs(th - PI)), flare: 0.03, trimWidth: 0.014 });
        if (cut === 'hip') skirt(item, 3, { length: 0.13, th: [0.3, 2 * PI - 0.3], flare: 0.04, trimWidth: 0.014 });
        // lapel buttons
        for (const sx of [1, -1]) for (let i = 0; i < 3; i++) pb.add(xf(sphere(0.0042 * H, 8, 6), [sx * (M.chestW * 0.42), M.chest * (0.2 + i * 0.32), M.chestD * 0.98 + torsoLayer + 0.002], [0, 0, 0], [1, 1, 0.5]), 'chest', 'metal', item.trim, { tag: 'garment', wear: 0.3 });
        break;
      }
      case 'robe': {
        torso(item, 2.6, { open: item.cut === 'open' ? 0.35 : 0, collar: 'band', extra: 0.003 });
        sleeves(item, 2.6, { len: 'long', bell: 0.9, extra: 0.004 });
        skirt(item, 3, { length: 0.5, th: item.cut === 'open' ? [0.35, 2 * PI - 0.35] : undefined, flare: 0.08, trimWidth: 0.02 });
        break;
      }
      case 'trousers':
        legTubes(item, 1, { endAt: tallBoots ? 'boot' : 'ankle' });
        break;
      case 'skirt':
        skirt(item, 1.2, { flare: 0.08 });
        break;
      case 'apron': {
        // bib over the chest + skirt panel to the knee
        const path = torsoPath('none');
        const g = sweepTube(rig, pool, { path: path.slice(0, 4).concat([{ p: bp(rig, 'chest', [0, M.chest * 0.95, 0]), bone: 'chest' }]), fit: torsoFit, clear: 0.006 + 3.5 * 0.0075, maxR: M.chestW * 1.6, segs: 14, rows: 14, th: [-PI * 0.32, PI * 0.32], blend: 0.45, color: item.color, trim: item.trim, trimTop: true, trimWidth: 0.01 });
        out.geos.leather.push(g);
        skirt(item, 3.6, { length: item.length === 'calf' ? 0.36 : 0.27, th: [-PI * 0.38, PI * 0.38], flare: 0.02, trimWidth: 0.01, segs: 16 });
        // move that last skirt panel to leather
        out.geos.leather.push(out.geos.fabric.pop());
        // neck strap
        pb.add(xf(torus(0.04 * H, 0.0025 * H, 4, 16, PI), [0, M.neck * 0.25, 0.006 * H], [70, 0, 0]), 'neck', 'leather', item.trim, { tag: 'garment' });
        break;
      }
      case 'armor': {
        const C = METAL_COLORS.gunmetal;
        const front = limbShell(profileFn((t) => 0.9 + 0.1 * Math.sin(PI * t), 8), M.chest * 1.3, { sx: M.chestW * 0.9 + torsoLayer, sz: M.chestD * 0.55, segs: 18 });
        // keep only the front half as a breastplate
        const p = front.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(p.getZ(i), 0) + M.chestD * 0.55 + torsoLayer * 0.8);
        front.computeVertexNormals();
        pb.add(xf(front, [0, M.chest * 1.32, 0]), 'chest', 'metal', C, { tag: 'garment', wear: 1.2 });
        for (const sd of ['L', 'R']) {
          const cap = sphere(M.rUpperArm * 1.7, 14, 8, { thetaStart: 0, thetaLength: PI * 0.38 });
          pb.add(xf(cap, [0, M.rUpperArm * 0.3, 0], [0, 0, 0], [1, 0.75, 1]), 'upperArm_' + sd, 'metal', C, { tag: 'garment', wear: 1.2 });
        }
        addCloth(['chest'], torsoLayer + 0.01);
        break;
      }
      case 'belt': {
        const y = 0.012 * H;
        const g = sweepTube(rig, pool, { path: [{ p: bp(rig, 'hips', [0, y + 0.03 * H, 0]), bone: 'hips' }, { p: bp(rig, 'hips', [0, y, 0]), bone: 'hips' }], fit: ['hips', 'spine1'], clear: 0.004, maxR: M.pelvisW * 1.8, segs: 32, rows: 2, color: item.color, trim: item.color, blend: 0 });
        out.geos.leather.push(g);
        const fr = g.userData.at(g.userData.total * 0.5);
        const rf = g.userData.sampleR(0.5, 0) + 0.004;
        const buckle = fr.c.clone().addScaledVector(fr.f, rf + 0.002).applyMatrix4(rig.bones.hips.matrixWorld.clone().invert());
        pb.add(xf(torus(0.011 * H, 0.0022 * H, 4, 4), buckle.toArray(), [0, 0, 45], [1, 0.8, 1]), 'hips', 'metal', item.trim, { tag: 'garment' });
        if (item.tools === 'yes') {
          for (const [ang, kind] of [[1.25, 'pouch'], [-1.3, 'hammer'], [2.2, 'pouch']]) {
            const rr = g.userData.sampleR(0.5, ang) + 0.01;
            const p = fr.c.clone().addScaledVector(fr.f, Math.cos(ang) * rr).addScaledVector(fr.l, Math.sin(ang) * rr).applyMatrix4(rig.bones.hips.matrixWorld.clone().invert());
            if (kind === 'pouch') pb.add(xf(rbox(0.04 * H * 0.6, 0.05 * H * 0.6, 0.02 * H * 0.6, 0.004), [p.x, p.y - 0.012 * H, p.z], [0, ang * 57.3, 0]), 'hips', 'leather', '#5a3d2a', { tag: 'garment' });
            else {
              pb.add(xf(cyl(0.0035 * H, 0.0035 * H, 0.09 * H, 6), [p.x, p.y - 0.035 * H, p.z], [0, 0, 0]), 'hips', 'leather', '#6b4a2a', { tag: 'garment' });
              pb.add(xf(rbox(0.012 * H, 0.012 * H, 0.04 * H, 0.002), [p.x, p.y + 0.012 * H, p.z], [0, ang * 57.3, 0]), 'hips', 'metal', MET, { tag: 'garment' });
            }
          }
        }
        break;
      }
      case 'scarf': {
        const r0 = 0.028 * H + torsoLayer * 0.3;
        pb.add(xf(torus(r0, 0.011 * H, 8, 24), [0, M.neck * 0.15, -0.003 * H], [90, 0, 0], [1, 1.05, 0.9]), 'neck', 'fabric', item.color, { tag: 'garment', wear: 0.2 });
        // hanging tail, resting on the chest
        const tail = limbShell(profileFn((t) => 0.012 * H * (1 - 0.15 * t), 6), 0.16 * H, { sz: 0.25, segs: 10 });
        pb.add(xf(tail, [0.02 * H, M.chest + M.chestTop * 0.9, M.chestD * 0.95 + torsoLayer + 0.006], [-6, 0, 8]), 'chest', 'fabric', item.color, { tag: 'garment', wear: 0.2 });
        pb.add(xf(rbox(0.026 * H, 0.012 * H, 0.004 * H, 0.002), [0.02 * H + 0.024 * H * Math.sin(-8 * PI / 180) * 0, M.chest + M.chestTop * 0.9 - 0.162 * H, M.chestD * 0.95 + torsoLayer + 0.004], [-6, 0, 8]), 'chest', 'fabric', item.trim, { tag: 'garment', wear: 0.2 });
        break;
      }
      case 'cravat': {
        const j = limbShell(profileFn((t) => 0.017 * H * (0.6 + 0.6 * Math.sin(PI * (0.2 + 0.8 * t))), 8), 0.07 * H, { sz: 0.45, segs: 14 });
        pb.add(xf(j, [0, M.chest + M.chestTop * 1.02, M.chestD * 0.62 + torsoLayer + 0.004], [-12, 0, 0]), 'chest', 'fabric', item.color, { tag: 'garment', wear: 0.1 });
        pb.add(xf(sphere(0.004 * H, 8, 6), [0, M.chest + M.chestTop * 0.88, M.chestD * 0.85 + torsoLayer + 0.012]), 'chest', 'metal', item.trim, { tag: 'garment' });
        break;
      }
      case 'boots': {
        const h = { ankle: 0.16, calf: 0.48, knee: 0.8 }[item.height];
        for (const sd of ['L', 'R']) {
          hide('foot_' + sd, 'ankle_' + sd);
          const add = (tag, geo, bone, mat, color) => pb.add(geo, bone, mat, color, { tag: 'garment', wear: 0.8 });
          buildFoot(add, { ...M, rShin: M.rShin * 1.18, ankleH: M.ankleH, footLen: M.footLen * 1.04, heel: M.heel * 1.1 }, sd, null, null, null, item);
          // shaft (rigid on the shin: leather boots are stiff), sized over the shin and any trouser leg
          const sh = 'shin_' + sd;
          const rr = M.rShin * 1.05 + (out.cloth[sh] || 0) + 0.004;
          const shaft = limbShell([[0, rr * 1.12], [0.02, rr * 1.12], [0.3, rr * 1.08], [0.7, rr * 0.92], [1, rr * 0.86]], M.shin * h, { sz: 1.02, segs: 18 });
          shaft.index && shaft.setIndex(shaft.index);
          add('garment', xf(shaft, [0, -M.shin * (1.04 - h), 0.001 * H]), sh, 'leather', item.color);
          add('garment', xf(torus(rr * 1.1, 0.0035 * H, 5, 18), [0, -M.shin * (1.04 - h), 0.001 * H], [90, 0, 0]), sh, 'leather', item.trim);
          // ankle collar on the foot so the joint never gaps
          add('garment', xf(cyl(M.rShin * 0.95, M.rShin * 1.1, M.ankleH * 1.1, 14, true), [0, M.ankleH * 0.2, -0.002 * H]), 'foot_' + sd, 'leather', item.color);
          if (item.height === 'knee' && !legsCovered) hide('shin_' + sd);
          if (item.height !== 'ankle') addCloth([sh], 0.01);
        }
        break;
      }
      case 'hat': {
        const top = M.headH * 0.3 + M.headH * 0.5 * dna.face.length;
        const hw = M.headW * 1.12, hd = M.headD * 1.1;
        const C = item.color;
        if (item.style === 'cap') {
          pb.add(xf(sphere(1, 20, 10, { thetaLength: PI * 0.5 }), [0, top - M.headH * 0.28, -0.004 * H], [-6, 0, 0], [hw, M.headH * 0.32, hd]), 'head', 'fabric', C, { tag: 'garment' });
          pb.add(xf(cyl(hw * 0.95, hw * 0.95, 0.003 * H, 20, false), [0, top - M.headH * 0.28 - 0.002 * H, hd * 0.55], [-10, 0, 0], [1, 1, 0.75]), 'head', 'leather', item.trim, { tag: 'garment' });
        } else if (item.style === 'top') {
          pb.add(xf(cyl(hw * 0.82, hw * 0.78, M.headH * 0.62, 22), [0, top + M.headH * 0.12, -0.004 * H], [-4, 0, 0], [1, 1, hd / hw]), 'head', 'fabric', C, { tag: 'garment' });
          pb.add(xf(cyl(hw * 1.5, hw * 1.5, 0.004 * H, 26), [0, top - M.headH * 0.16, -0.004 * H], [-4, 0, 0], [1, 1, hd / hw]), 'head', 'fabric', C, { tag: 'garment' });
          pb.add(xf(cyl(hw * 0.8, hw * 0.8, M.headH * 0.1, 22, true), [0, top - M.headH * 0.1, -0.004 * H], [-4, 0, 0], [1.01, 1, hd / hw * 1.01]), 'head', 'fabric', item.trim, { tag: 'garment' });
        } else if (item.style === 'brimmed') {
          pb.add(xf(sphere(1, 20, 10, { thetaLength: PI * 0.5 }), [0, top - M.headH * 0.3, -0.004 * H], [0, 0, 0], [hw * 1.02, M.headH * 0.42, hd * 1.02]), 'head', 'fabric', C, { tag: 'garment' });
          pb.add(xf(cyl(hw * 1.75, hw * 1.75, 0.004 * H, 26), [0, top - M.headH * 0.3, -0.004 * H], [0, 0, 0], [1, 1, hd / hw]), 'head', 'fabric', C, { tag: 'garment' });
          pb.add(xf(torus(hw * 1.03, 0.006 * H, 4, 22), [0, top - M.headH * 0.27, -0.004 * H], [90, 0, 0], [1, hd / hw, 1]), 'head', 'fabric', item.trim, { tag: 'garment' });
        } else {
          pb.add(xf(sphere(1, 20, 10), [hw * 0.12, top - M.headH * 0.08, -0.01 * H], [0, 0, -10], [hw * 1.25, M.headH * 0.16, hd * 1.2]), 'head', 'fabric', C, { tag: 'garment' });
        }
        break;
      }
      case 'gloves':
        break; // handled by body.js (material swap on the hand parts)
    }
  }
  // energy core lens sits on the outermost torso layer
  out.coreOffset = torsoLayer;
  // merge garments per material into skinned meshes
  out.meshes = [];
  for (const [mat, list] of Object.entries(out.geos)) {
    if (!list.length) continue;
    for (const g of list) { delete g.userData.sampleR; delete g.userData.at; }
    const merged = list.length > 1 ? mergeGeometries(list, false) : list[0];
    out.meshes.push({ mat, geo: merged });
  }
  return out;
}
