/**
 * Mechanical anatomy: porcelain shells over an engineered metal frame.
 *
 * Every segment is a lathed, tapered, bevelled shell with a real profile
 * (deltoid, forearm taper, calf), joined by visible engineering: ball joints
 * seated in recessed sockets, hinge axles with side plates at elbows and
 * knees, a segmented spinal column and articulated finger phalanges.
 *
 * Parts are tagged so the clothing system can drop anything fully hidden
 * under opaque garments (no hidden geometry can poke through cloth).
 */
import { limbShell, profileFn, sphere, cyl, torus, rbox, xf, dn } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { TorsoForm, legForm, armForm, lerp, sstep } from './form.js';
import { makeRng } from '../core/rng.js';
import * as THREE from 'three';

const PI = Math.PI;

/**
 * A porcelain segment of a limb: lathed to the limb's own radii between two depths, with rolled lips
 * at both ends so the brass joint sits in a socket. rad(d) -> [half width, front, back].
 */
function shell(rad, d0, d1, { n = 14, segs = 20, lip = 0.86, off = 0 } = {}) {
  n = dn(n, 4);
  const pts = [], len = d1 - d0;
  for (let i = 0; i <= n; i++) pts.push(new THREE.Vector2(1, i / n));
  const g = new THREE.LatheGeometry(pts, dn(segs, 7)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i), e = Math.min(t, 1 - t), k = e < 0.045 ? lerp(lip, 1, Math.sqrt(e / 0.045)) : 1, [w, f, b] = rad(d0 + t * len), z = p.getZ(i);
    p.setXYZ(i, p.getX(i) * w * k, -(d0 + t * len) - off, z * (z > 0 ? f : b ?? f) * k);
  }
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  g.computeVertexNormals();
  return g;
}

export function buildBody(pb, dna, M, hidden) {
  const fin = dna.finish;
  const P = fin.porcelain;
  const MET = METAL_COLORS[fin.metal];
  const FR = fin.frame;
  const H = M.H;
  const rng = makeRng(dna.seed + 99);
  const wear = dna.condition.wear;
  const reinforced = dna.body.build > 0.72;
  // Replacement-part storytelling: heavily worn citizens carry one mismatched limb.
  const mismatchLimb = wear > 0.72 ? rng.pick(['foreArm_L', 'foreArm_R', 'shin_L', 'shin_R', 'upperArm_R']) : null;
  const porc = (bone) => (bone === mismatchLimb ? new THREE.Color(P).offsetHSL(0.03, -0.05, -0.12) : P);
  const hide = (tag) => hidden.has(tag);
  const add = (tag, geo, bone, mat, color, opts) => { if (!hide(tag)) pb.add(typeof geo === 'function' ? geo() : geo, bone, mat, color, { ...opts, tag }); };
  const form = TorsoForm.body(M), arm = armForm(M), leg = legForm(M), Y = M.Y;
  /** A plate of the torso surface between two heights (h units), in a bone's space. */
  const plate = (h0, h1, boneY, inset = 0) => {
    const nu = dn(30, 12), nv = dn(10, 3), pos = [], idx = [], v = new THREE.Vector3();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      form.point((i / nu) * PI * 2, lerp(h0, h1, j / nv), v); const e = Math.min(j, nv - j) === 0 ? 0.94 : 1 - inset;
      pos.push(v.x * e, v.y - boneY, v.z * e);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };

  /* ---------------- Torso: pelvis bowl, two waist bands, ribcage ---------------- */
  const hy = (y) => form.hOf(y);
  add('pelvis', () => plate(hy(Y.hip - 0.035 * H), hy(Y.hips + 0.022 * H), Y.hips), 'hips', 'porcelain', P);
  for (const sx of [1, -1]) add('pelvis', () => xf(torus(M.rThigh * 0.8, M.rThigh * 0.14, 6, 18), [sx * M.hipX, -M.pelvisUp - 0.028 * H, 0], [90, 0, 0]), 'hips', 'metal', MET);
  for (const [bone, len, y] of [['spine1', M.spine1, Y.spine1], ['spine2', M.spine2, Y.spine2]]) {
    add('spine', () => xf(cyl(M.waistD * 0.3, M.waistD * 0.3, len * 1.1, 10), [0, len * 0.5, 0]), bone, 'frame', FR);
    add('waist', () => plate(hy(y - 0.012 * H), hy(y + len * 0.72), y, 0.03), bone, 'porcelain', P);
    add('waist', () => xf(torus(1, 0.03, 5, 26), [0, len * 0.86, 0], [90, 0, 0], [form.fw(y + len * 0.86) * 0.93, form.ff(y + len * 0.86) * 0.9, form.ff(y + len * 0.86)]), bone, 'metal', MET);
  }
  add('chest', () => plate(hy(Y.chest - 0.008 * H), 1.0, Y.chest), 'chest', 'porcelain', P);
  add('chest', () => xf(rbox(0.005 * H, M.chest, 0.008 * H, 0.002), [0, M.chest * 0.6, form.ff(Y.chest + M.chest * 0.6) - 0.002 * H]), 'chest', 'metal', MET);

  /* ---------------- Neck: porcelain column between brass rings ---------------- */
  {
    const r = 0.0225 * H * M.neckK, n0 = -0.012 * H, n1 = M.neck * 0.92;
    const prof = [[r * 1.28, n0], [r * 1.12, n0 + 0.006 * H], [r * 1.0, lerp(n0, n1, 0.35)], [r * 0.95, lerp(n0, n1, 0.7)], [r * 1.0, n1]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(prof, dn(20, 8)); g.scale(1, 1, 1.05);
    add('neck', () => xf(g, [0, 0, -0.004 * H]), 'neck', 'porcelain', P);
    for (const [y, k] of [[-0.004 * H, 1.2], [M.neck * 0.3, 1.02], [M.neck * 0.52, 0.985]]) add('neck', () => xf(torus(r * k, 0.0021 * H, 6, 24), [0, y, -0.004 * H], [90, 0, 0], [1, 1.05, 1]), 'neck', 'metal', MET);
    add('neck', () => xf(cyl(r * 0.8, r * 0.8, M.neck * 0.5, 12), [0, M.neck * 0.9, -0.004 * H]), 'neck', 'metal', MET);
  }

  /* ---------------- Arms ---------------- */
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    const ua = 'upperArm_' + sd, fa = 'foreArm_' + sd, hd = 'hand_' + sd, cl = 'clav_' + sd, U = M.upperArm, F = M.foreArm;
    const r0 = arm(0)[0], rE = arm(U)[0], rW = arm(U + F)[0], ring = (d, k = 1) => { const [w, z] = arm(d); return [w * k, z * k]; };
    // shoulder: a brass ball seated in a porcelain cup, then the arm shell with its own rim
    add('shoulderBall_' + sd, () => sphere(r0 * 0.98, 18, 12), ua, 'metal', MET);
    add('shoulderCup_' + sd, () => xf(sphere(r0 * 1.16, 18, 9, { thetaLength: PI * 0.46 }), [(M.shoulderX - 0.018 * H) * sx, -0.007 * H, -0.004 * H], [0, 0, sx * 28]), cl, 'porcelain', P);
    add('shoulderCup_' + sd, () => xf(torus(r0 * 1.15, 0.0022 * H, 6, 22), [(M.shoulderX - 0.018 * H) * sx - sx * 0.0005, -0.0065 * H, -0.004 * H], [90, sx * 28, 0]), cl, 'metal', MET);
    add('upperArm_' + sd, () => shell((d) => { const [w, z] = arm(d); return [w, z]; }, U * 0.13, U * 0.87), ua, 'porcelain', porc(ua));
    for (const d of [U * 0.135, U * 0.865]) { const [w, z] = ring(d, 0.93); add('upperArm_' + sd, () => xf(torus(1, 0.10, 6, 20), [0, -d, 0], [90, 0, 0], [w, z, w]), ua, 'metal', MET); }
    // elbow: hinge drum between side plates
    add('elbow_' + sd, () => sphere(rE * 0.92, 14, 10), fa, 'metal', MET);
    for (const s2 of [1, -1]) add('elbow_' + sd, () => xf(cyl(rE * 0.58, rE * 0.58, rE * 0.26, 14), [s2 * rE * 0.88, 0, 0], [0, 0, 90]), fa, 'metal', MET);
    add('elbow_' + sd, () => xf(cyl(rE * 0.2, rE * 0.2, rE * 2.12, 8), [0, 0, 0], [0, 0, 90]), fa, 'frame', FR);
    add('foreArm_' + sd, () => shell((d) => arm(U + d), F * 0.13, F * 0.93), fa, 'porcelain', porc(fa));
    for (const d of [F * 0.135, F * 0.925]) { const [w, z] = ring(U + d, 0.94); add('foreArm_' + sd, () => xf(torus(1, 0.11, 6, 18), [0, -d, 0], [90, 0, 0], [w, z, w]), fa, 'metal', MET); }
    if (reinforced) for (const z of [1, -1]) add('foreArm_' + sd, () => xf(rbox(0.005 * H, F * 0.5, 0.009 * H, 0.002), [0, -F * 0.5, z * arm(U + F * 0.5)[1]]), fa, 'metal', MET, { wear: 1.4 });
    add('hand_' + sd, () => xf(sphere(rW * 1.02, 12, 8), [0, 0, 0], [0, 0, 0], [0.95, 1, 1.2]), hd, 'metal', MET);
    buildHand(add, M, sd, sx, P, MET, FR, dna);
  }

  /* ---------------- Legs ---------------- */
  for (const sd of ['L', 'R']) {
    const th = 'thigh_' + sd, sh = 'shin_' + sd, ft = 'foot_' + sd, T = M.thigh, S = M.shin;
    add('hipBall_' + sd, () => sphere(M.rThigh * 0.9, 14, 10), th, 'metal', MET);
    add('thigh_' + sd, () => shell(leg, T * 0.1, T * 0.9), th, 'porcelain', P);
    { const [w, f] = leg(T * 0.895); add('thigh_' + sd, () => xf(torus(1, 0.09, 6, 20), [0, -T * 0.895, 0], [90, 0, 0], [w * 0.93, f * 0.93, w]), th, 'metal', MET); }
    const [kw, kf] = leg(T);
    add('knee_' + sd, () => xf(sphere(1, 16, 10), [0, 0, 0], [0, 0, 0], [kw * 0.9, kw, kf * 0.88]), sh, 'metal', MET);
    add('knee_' + sd, () => xf(sphere(1, 16, 9, { thetaLength: PI * 0.42 }), [0, 0.002 * H, kf * 0.05], [90, 0, 0], [kw * 0.92, kf * 1.12, kw * 1.15]), sh, 'porcelain', P);
    add('shin_' + sd, () => shell((d) => leg(T + d), S * 0.1, S * 0.93, { n: 18 }), sh, 'porcelain', porc(sh));
    { const [w, f] = leg(T + S * 0.925); add('shin_' + sd, () => xf(torus(1, 0.1, 6, 18), [0, -S * 0.925, 0], [90, 0, 0], [w * 0.95, f * 0.95, w]), sh, 'metal', MET); }
    add('ankle_' + sd, () => sphere(leg(T + S)[0] * 0.98, 12, 8), ft, 'metal', MET);
    if (!hide('foot_' + sd)) buildFoot(add, M, sd, P, MET, FR, null);
  }
  return { mismatchLimb };
}

/** Hand: a tapered palm, brass knuckles, fingers in three tapering phalanges, opposable thumb. */
function buildHand(add, M, sd, sx, P, MET, FR, dna) {
  const H = M.H, hd = 'hand_' + sd;
  const gl = dna.outfit.find((g) => g.type === 'gloves');
  const skin = gl ? gl.color : P, mat = gl ? 'leather' : 'porcelain', joint = gl ? 'leather' : 'metal', jc = gl ? skin : MET;
  const nail = new THREE.Color(P).lerp(new THREE.Color(dna.finish.lip), 0.28).multiplyScalar(0.92);
  const W = M.handW, tw = W * 0.40; // palm thickness (along X)
  // palm: narrow at the wrist, broad and thin at the knuckles, padded under the thumb
  const far = dn(10, 1) < 8, palm = sphere(1, far ? 6 : 14, far ? 5 : 11), p = palm.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = (1 - y) / 2, e = (v, q) => Math.sign(v) * Math.pow(Math.abs(v), q), prof = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y), 5)));
    const l = Math.hypot(x, z) || 1; x /= l; z /= l;
    const wide = lerp(0.30, 0.50, sstep(0, 0.75, t)) * W, thin = lerp(0.62, 0.40, sstep(0.1, 1, t)) * tw * 1.05;
    const pad = 1 + 0.35 * Math.exp(-((t - 0.38) ** 2) / 0.05) * Math.max(0, z) * (x * sx < 0 ? 1 : 0.2);
    p.setXYZ(i, e(x, 0.8) * prof * thin * pad, -0.004 * H - t * M.palm * 1.02, e(z, 0.75) * prof * wide);
  }
  palm.computeVertexNormals();
  add('hand_' + sd, palm, hd, mat, skin);
  const fl = [0.98, 1.06, 1.0, 0.82], fz = [0.36, 0.12, -0.12, -0.36];
  /** One phalanx: tapered, slightly waisted, fingertip rounded. */
  const bone = (len, r0, r1, tip) => {
    const n = far ? (tip ? 2 : 1) : tip ? 5 : 3, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, w = lerp(r0, r1, t) * (1 - 0.10 * Math.sin(PI * t)); pts.push(new THREE.Vector2(Math.max(1e-4, w * (tip ? Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.45) / 0.55), 2.4))) : 1)), -t * len)); }
    const g = new THREE.LatheGeometry(pts.reverse(), far ? 4 : 8); g.scale(0.92, 1, 1.0); return g;
  };
  for (let i = 0; i < 4; i++) {
    const L = M.finger * fl[i], r = W * 0.131 * (i === 3 ? 0.87 : 1);
    if (!far) add('hand_' + sd, () => xf(sphere(r * 1.06, 8, 5), [0, -M.palm, fz[i] * W]), hd, joint, jc);
    const segs = [[`f${i}a_${sd}`, L * 0.42, 1, 0.9], [`f${i}b_${sd}`, L * 0.32, 0.9, 0.8], [`f${i}c_${sd}`, L * 0.27, 0.8, 0.62]];
    segs.forEach(([b, len, k0, k1], k) => {
      add('hand_' + sd, () => bone(len, r * k0, r * k1, k === 2), b, mat, skin);
      if (k && !far) add('hand_' + sd, () => sphere(r * k0 * (gl ? 1 : 1.06), 10, 6), b, joint, jc);
    });
    if (!far && !gl) add('hand_' + sd, () => xf(sphere(1, 7, 5), [sx * r * 0.42, -L * 0.165, 0], [0, 0, 0], [r * 0.3, L * 0.075, r * 0.44]), `f${i}c_${sd}`, mat, nail);
  }
  const tr = W * 0.152;
  add('hand_' + sd, () => xf(sphere(1, 10, 8), [-sx * 0.1 * W, -M.palm * 0.46, 0.3 * W], [-14, 0, 0], [0.2 * W, M.palm * 0.42, 0.25 * W]), hd, mat, skin); // the ball of the thumb
  add('hand_' + sd, () => sphere(tr * 0.98, 8, 5), 't0_' + sd, joint, jc);
  add('hand_' + sd, () => xf(bone(M.finger * 0.44, tr * 1.08, tr * 0.92, false), [0, 0, 0], [-8, 0, 0]), 't0_' + sd, mat, skin);
  add('hand_' + sd, () => bone(M.finger * 0.32, tr * 0.92, tr * 0.84, false), 't1_' + sd, mat, skin);
  add('hand_' + sd, () => bone(M.finger * 0.3, tr * 0.84, tr * 0.66, true), 't2_' + sd, mat, skin);
  if (!far) for (const [b, k] of [['t1_', 0.93], ['t2_', 0.85]]) add('hand_' + sd, () => sphere(tr * k * (gl ? 0.97 : 1.05), 10, 6), b + sd, joint, jc);
}

/**
 * Foot: sculpted porcelain foot with a flat sole at exactly ground level in
 * rest pose (foot bone sits at ankle height). Boots replace it via `boot`.
 */
export function buildFoot(add, M, sd, P, MET, FR, boot) {
  const H = M.H, ft = 'foot_' + sd, to = 'toe_' + sd;
  const sole = -M.ankleH;
  const len = M.heel + M.footLen * 0.72;
  const footW = M.rShin * 1.05;
  const prof = profileFn((t) => footW * (0.78 + 0.22 * Math.sin(PI * Math.min(1, t * 1.3))), 12);
  const g = limbShell(prof, len, { sz: 0.62 });
  xf(g, [0, 0, 0], [-90, 0, 0]); // axis now along +Z
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const c = sole + footW * 0.62 * 0.75;
    let y = p.getY(i), z = p.getZ(i) - M.heel;
    // instep rises toward the ankle, sole is flat
    const t = (z + M.heel) / len;
    if (y > 0) y *= 1.1 + 1.1 * Math.max(0, 0.6 - t);
    p.setXYZ(i, p.getX(i), Math.max(sole, y + c), z);
  }
  g.computeVertexNormals();
  add('foot_' + sd, g, ft, boot ? 'leather' : 'porcelain', boot ? boot.color : P);
  const tg = limbShell(profileFn((t) => footW * (0.86 - 0.25 * t * t), 8), M.footLen * 0.3, { sz: 0.55 });
  xf(tg, [0, 0, 0], [-90, 0, 0]);
  const q = tg.attributes.position;
  const toeSole = sole + M.ankleH * 0.78;
  for (let i = 0; i < q.count; i++) q.setY(i, Math.max(toeSole, q.getY(i) + toeSole + footW * 0.55 * 0.7));
  tg.computeVertexNormals();
  add('foot_' + sd, tg, to, boot ? 'leather' : 'porcelain', boot ? boot.color : P);
  if (!boot) add('foot_' + sd, () => xf(cyl(footW * 0.5, footW * 0.5, footW * 1.4, 10), [0, 0, 0], [0, 0, 90]), to, 'frame', FR);
}
