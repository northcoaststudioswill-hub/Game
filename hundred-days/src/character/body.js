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
import { limbShell, profileFn, sphere, cyl, torus, rbox, capsule, xf, dn } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { makeRng } from '../core/rng.js';
import * as THREE from 'three';

const PI = Math.PI;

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
  const add = (tag, geo, bone, mat, color, opts) => { if (!hide(tag)) pb.add(geo, bone, mat, color, { ...opts, tag }); };

  /* ---------------- Pelvis ---------------- */
  {
    const prof = profileFn((t) => 0.72 + 0.28 * Math.sin(PI * (0.25 + 0.75 * t)) - 0.25 * t * t, 12);
    const g = limbShell(prof.map(([t, r]) => [t, r * M.pelvisW]), 0.085 * H, { sx: 1, sz: M.pelvisD / M.pelvisW, segs: 20 });
    xf(g, [0, 0.035 * H, 0]);
    add('pelvis', g, 'hips', 'porcelain', P);
    // girdle band
    add('pelvis', xf(torus(1, 0.05, 6, 28), [0, 0.028 * H, 0], [90, 0, 0], [M.pelvisW * 0.94, M.pelvisD * 0.94, M.pelvisW]), 'hips', 'metal', MET);
    for (const sx of [1, -1]) {
      // recessed hip socket
      add('pelvis', xf(torus(M.rThigh * 0.78, M.rThigh * 0.16, 6, 16), [sx * (M.hipX + M.rThigh * 0.3), -M.pelvisUp, 0], [0, 90, 0]), 'hips', 'frame', FR);
    }
  }

  /* ---------------- Spine (exposed column + articulated abdominal bands) ---------------- */
  for (const [bone, len] of [['spine1', M.spine1], ['spine2', M.spine2]]) {
    add('spine', xf(cyl(M.waistD * 0.28, M.waistD * 0.28, len * 1.1, 10), [0, len * 0.5, -M.waistD * 0.25]), bone, 'frame', FR);
    for (let i = 0; i < 3; i++) add('spine', xf(cyl(M.waistD * 0.42, M.waistD * 0.42, len * 0.12, 12), [0, len * (0.18 + i * 0.3), -M.waistD * 0.25]), bone, 'metal', MET);
    // overlapping waist band (porcelain), slightly flared so bands nest when bending
    const prof = [[0, 0.86], [0.08, 0.98], [0.85, 1], [1, 0.9]].map(([t, r]) => [t, r]);
    const w = bone === 'spine1' ? M.waistW : (M.waistW + M.chestW) * 0.5 * 0.95;
    const d = bone === 'spine1' ? M.waistD : (M.waistD + M.chestD) * 0.5 * 0.95;
    const g = new THREE.LatheGeometry(prof.map(([t, r]) => new THREE.Vector2(r, -t)), dn(22, 8));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * w, (p.getY(i) + 1) * len * 0.8 + len * 0.12, p.getZ(i) * d);
    g.computeVertexNormals();
    add('waist', g, bone, 'porcelain', P);
  }

  /* ---------------- Chest / ribcage shell ---------------- */
  {
    const top = M.chest + M.chestTop;
    // Sculpted ribcage: keyed width / front depth / back depth profiles and a
    // superellipse cross-section. Broad at the armpits, sloping trapezius into
    // the neck, fuller pectoral front, flatter back. (A plain lathe reads as a box.)
    const keyed = (keys, t) => {
      if (t <= keys[0][0]) return keys[0][1];
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
        const u = (t - t0) / (t1 - t0);
        return v0 + (v1 - v0) * u * u * (3 - 2 * u);
      }
      return keys[keys.length - 1][1];
    };
    const W = [[0, 0.8], [0.3, 0.92], [0.55, 0.99], [0.74, 1.02], [0.84, 0.95], [0.92, 0.66], [1, 0.3]];
    const DF = [[0, 0.82], [0.35, 0.9], [0.62, 1.0], [0.76, 0.97], [0.88, 0.74], [1, 0.42]];
    const DB = [[0, 0.84], [0.5, 0.95], [0.76, 1.0], [0.9, 0.78], [1, 0.45]];
    const n = 22;
    const pts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(1, 0)];
    for (let i = 1; i < n; i++) pts.push(new THREE.Vector2(1, (i / n) * top));
    pts.push(new THREE.Vector2(0.001, top));
    const g = new THREE.LatheGeometry(pts, dn(32, 10));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const rr = Math.hypot(x, z);
      const t = Math.min(1, y / top);
      const a = Math.atan2(x, z);
      const ex = 2 / (2.5 - 0.7 * Math.abs(t - 0.6)); // squarer at the chest, rounder at waist and neck
      const cx = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** ex, cz = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** ex;
      const w = M.chestW * keyed(W, t);
      const d = cz > 0 ? M.chestD * keyed(DF, t) : M.chestD * 0.88 * keyed(DB, t);
      const k = rr < 0.01 ? 0 : 1;
      p.setXYZ(i, cx * w * k, y - 0.004 * H, cz * d * k);
    }
    g.computeVertexNormals();
    add('chest', g, 'chest', 'porcelain', P);
    // sternum seam and collar ring
    add('chest', xf(rbox(0.006 * H, top * 0.5, 0.01 * H, 0.002), [0, top * 0.42, M.chestD * 0.93]), 'chest', 'metal', MET);
    add('chestCollar', xf(torus(M.waistD * 0.62, 0.0045 * H, 6, 20), [0, top * 0.985, -0.002 * H], [90, 0, 0], [1, 0.85, 1]), 'chest', 'metal', MET);
    // Energy core: the Heartwell's spark in every citizen. Always visible (cloth has a lens window).
    pb.coreSocket = { bone: 'chest', pos: new THREE.Vector3(0, top * 0.6, M.chestD * 0.9) };
    add('chest', xf(torus(0.018 * H, 0.004 * H, 8, 20), [0, top * 0.6, M.chestD * 0.9 + 0.002 * H]), 'chest', 'metal', MET);
  }

  /* ---------------- Neck ---------------- */
  {
    add('neck', xf(cyl(0.016 * H, 0.02 * H, M.neck * 1.25, 12), [0, M.neck * 0.5, -0.004 * H]), 'neck', 'frame', FR);
    for (let i = 0; i < 3; i++) add('neck', xf(cyl(0.024 * H - i * 0.0015 * H, 0.026 * H - i * 0.0015 * H, M.neck * 0.16, 14), [0, M.neck * (0.12 + i * 0.32), -0.004 * H]), 'neck', 'metal', MET);
    for (const sx of [1, -1]) add('neck', xf(cyl(0.0035 * H, 0.0035 * H, M.neck * 1.3, 6), [sx * 0.013 * H, M.neck * 0.45, -0.016 * H], [8, 0, sx * 6]), 'neck', 'frame', FR);
    // throat plate
    const tp = limbShell(profileFn((t) => 0.9 + 0.1 * Math.sin(PI * t), 6), M.neck * 0.9, { sx: 0.019 * H, sz: 0.012 * H, segs: 12 });
    add('neck', xf(tp, [0, M.neck * 0.95, 0.008 * H]), 'neck', 'porcelain', P);
  }

  /* ---------------- Arms ---------------- */
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    const ua = 'upperArm_' + sd, fa = 'foreArm_' + sd, hd = 'hand_' + sd, cl = 'clav_' + sd;
    // clavicle strut
    add('clav_' + sd, xf(cyl(0.0055 * H, 0.0065 * H, M.shoulderX - 0.02 * H, 8), [sx * (M.shoulderX - 0.02 * H) * 0.5, -0.004 * H, -0.004 * H], [0, 0, 90]), cl, 'frame', FR);
    // shoulder: ball on the arm, porcelain socket cup on the clavicle
    add('shoulderBall_' + sd, sphere(M.rUpperArm * 0.92, 14, 10), ua, 'metal', MET);
    const cup = sphere(M.rUpperArm * 1.32, 16, 10, { thetaStart: 0, thetaLength: PI * 0.42 });
    add('shoulderCup_' + sd, xf(cup, [(M.shoulderX - 0.018 * H) * sx, -0.012 * H + M.rUpperArm * 0.12, -0.004 * H], [0, 0, -sx * 18], [1, 0.78, 1]), cl, 'porcelain', P);
    // upper arm shell: deltoid bulge then a tapered bicep
    const uaProf = profileFn((t) => M.rUpperArm * (0.86 + 0.2 * Math.sin(PI * Math.min(1, t * 1.6)) * (1 - t * 0.4) - 0.12 * t), 14);
    add('upperArm_' + sd, xf(limbShell(uaProf, M.upperArm * 0.78, { sz: 0.92 }), [0, -M.upperArm * 0.1, 0]), ua, 'porcelain', porc(ua));
    add('upperArm_' + sd, xf(torus(M.rUpperArm * 0.82, 0.0035 * H, 6, 16), [0, -M.upperArm * 0.82, 0], [90, 0, 0], [1, 0.92, 1]), ua, 'metal', MET);
    // elbow hinge (axle along X, plates either side)
    add('elbow_' + sd, xf(cyl(M.rForeArm * 0.62, M.rForeArm * 0.62, M.rForeArm * 1.9, 12), [0, 0, 0], [0, 0, 90]), fa, 'frame', FR);
    for (const s2 of [1, -1]) add('elbow_' + sd, xf(cyl(M.rForeArm * 0.72, M.rForeArm * 0.72, 0.004 * H, 14), [s2 * M.rForeArm * 0.96, 0, 0], [0, 0, 90]), fa, 'metal', MET);
    // forearm shell
    const faProf = profileFn((t) => M.rForeArm * (0.95 + 0.12 * Math.sin(PI * Math.min(1, t * 2.2)) - 0.36 * t), 14);
    add('foreArm_' + sd, xf(limbShell(faProf, M.foreArm * 0.8, { sz: 0.86 }), [0, -M.foreArm * 0.1, 0]), fa, 'porcelain', porc(fa));
    add('wrist_' + sd, xf(torus(M.rForeArm * 0.62, 0.0032 * H, 6, 14), [0, -M.foreArm * 0.93, 0], [90, 0, 0], [1, 0.85, 1]), fa, 'metal', MET);
    if (reinforced) {
      for (const z of [1, -1]) add('foreArm_' + sd, xf(rbox(0.007 * H, M.foreArm * 0.55, 0.012 * H, 0.002), [0, -M.foreArm * 0.48, z * M.rForeArm * 0.8]), fa, 'metal', MET, { wear: 1.4 });
      add('upperArm_' + sd, xf(rbox(M.rUpperArm * 2.05, 0.012 * H, M.rUpperArm * 1.9, 0.003), [0, -M.upperArm * 0.55, 0]), ua, 'frame', FR);
    }
    // wrist ball
    add('hand_' + sd, sphere(M.rForeArm * 0.52, 10, 8), hd, 'metal', MET);
    buildHand(add, M, sd, sx, P, MET, FR, dna);
  }

  /* ---------------- Legs ---------------- */
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    const th = 'thigh_' + sd, sh = 'shin_' + sd, ft = 'foot_' + sd, to = 'toe_' + sd;
    add('hipBall_' + sd, sphere(M.rThigh * 0.7, 14, 10), th, 'metal', MET);
    const thProf = profileFn((t) => M.rThigh * (0.92 + 0.12 * Math.sin(PI * Math.min(1, t * 1.4)) - 0.3 * t * t), 14);
    const thg = limbShell(thProf, M.thigh * 0.8, { sz: 0.95 });
    add('thigh_' + sd, xf(thg, [sx * M.rThigh * 0.04, -M.thigh * 0.12, 0]), th, 'porcelain', P);
    add('thigh_' + sd, xf(torus(M.rThigh * 0.68, 0.004 * H, 6, 18), [0, -M.thigh * 0.89, 0], [90, 0, 0]), th, 'metal', MET);
    // knee: hinge + kneecap plate
    add('knee_' + sd, xf(cyl(M.rShin * 0.66, M.rShin * 0.66, M.rShin * 2.1, 12), [0, 0, -0.002 * H], [0, 0, 90]), sh, 'frame', FR);
    for (const s2 of [1, -1]) add('knee_' + sd, xf(cyl(M.rShin * 0.78, M.rShin * 0.78, 0.004 * H, 14), [s2 * M.rShin * 1.04, 0, -0.002 * H], [0, 0, 90]), sh, 'metal', MET);
    const cap = sphere(M.rShin * 0.95, 14, 10, { thetaStart: 0, thetaLength: PI * 0.5 });
    add('knee_' + sd, xf(cap, [0, 0.004 * H, M.rShin * 0.42], [90, 0, 0], [0.9, 1.2, 0.55]), sh, 'porcelain', P);
    // shin with calf (bulge on the back)
    const shProf = profileFn((t) => M.rShin * (1.0 + 0.16 * Math.sin(PI * Math.min(1, t * 1.8)) - 0.38 * t), 14);
    const shg = limbShell(shProf, M.shin * 0.8, { sz: 0.95 });
    const p = shg.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) p.setZ(i, z * (1 + 0.25 * Math.sin(PI * Math.min(1, (-p.getY(i) / (M.shin * 0.8)) * 1.6)))); }
    shg.computeVertexNormals();
    add('shin_' + sd, xf(shg, [0, -M.shin * 0.12, 0]), sh, 'porcelain', porc(sh));
    if (reinforced) add('shin_' + sd, xf(rbox(M.rShin * 1.2, M.shin * 0.5, 0.008 * H, 0.003), [0, -M.shin * 0.45, M.rShin * 0.92]), sh, 'metal', MET, { wear: 1.4 });
    add('ankle_' + sd, sphere(M.rShin * 0.55, 10, 8), ft, 'metal', MET);
    buildFoot(add, M, sd, P, MET, FR, null);
  }
  return { mismatchLimb };
}

/** Hand: palm plate, knuckle bar, three-segment fingers, opposable thumb. */
function buildHand(add, M, sd, sx, P, MET, FR, dna) {
  const H = M.H, hd = 'hand_' + sd;
  const gl = dna.outfit.find((g) => g.type === 'gloves');
  const skin = gl ? gl.color : P, mat = gl ? 'leather' : 'porcelain';
  const tw = M.handW * 0.46; // palm thickness (along X)
  // palm: slightly wedge-shaped rounded plate
  const palm = rbox(tw, M.palm * 0.95, M.handW * 1.02, 0.006 * H, 3);
  const p = palm.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) * (1 + 0.1 * (-y / M.palm))); }
  palm.computeVertexNormals();
  add('hand_' + sd, xf(palm, [0, -M.palm * 0.52, 0]), hd, mat, skin);
  if (!gl) add('hand_' + sd, xf(rbox(tw * 0.45, M.palm * 0.5, M.handW * 0.7, 0.002), [sx * tw * 0.4, -M.palm * 0.55, 0]), hd, 'metal', MET);
  const fl = [0.98, 1.06, 1.0, 0.82];
  for (let i = 0; i < 4; i++) {
    const L = M.finger * fl[i];
    const r = M.handW * 0.122 * (i === 3 ? 0.88 : 1);
    add('hand_' + sd, xf(sphere(r * 1.05, 8, 6), [0, -M.palm, [0.36, 0.12, -0.12, -0.36][i] * M.handW]), hd, gl ? 'leather' : 'metal', gl ? skin : MET);
    const segs = [[`f${i}a_${sd}`, L * 0.42], [`f${i}b_${sd}`, L * 0.32], [`f${i}c_${sd}`, L * 0.26]];
    segs.forEach(([bone, len], k) => {
      const rr = r * (1 - k * 0.12);
      add('hand_' + sd, xf(capsule(rr, Math.max(0.001, len - rr * 1.15), 3, 8), [0, -len * 0.5, 0]), bone, mat, skin);
      if (k > 0 && !gl) add('hand_' + sd, xf(sphere(rr * 0.82, 8, 6), [0, 0, 0]), bone, 'metal', MET);
    });
  }
  const tr = M.handW * 0.14;
  add('hand_' + sd, sphere(tr * 1.2, 8, 6), 't0_' + sd, gl ? 'leather' : 'metal', gl ? skin : MET);
  add('hand_' + sd, xf(capsule(tr, M.finger * 0.3, 3, 8), [0, -M.finger * 0.22, 0.003 * H]), 't0_' + sd, mat, skin);
  add('hand_' + sd, xf(capsule(tr * 0.92, M.finger * 0.2, 3, 8), [0, -M.finger * 0.16, 0]), 't1_' + sd, mat, skin);
  add('hand_' + sd, xf(capsule(tr * 0.82, M.finger * 0.14, 3, 8), [0, -M.finger * 0.12, 0]), 't2_' + sd, mat, skin);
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
  if (!boot) add('foot_' + sd, xf(cyl(footW * 0.5, footW * 0.5, footW * 1.4, 10), [0, 0, 0], [0, 0, 90]), to, 'frame', FR);
}
