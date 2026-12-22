/**
 * Capsule collision proxies: cheap runtime tests and corrections.
 *
 * Every character carries ~17 capsules (bone-local segments + radius,
 * inflated by the clothing worn over them). At runtime we only do
 * segment-segment distance tests between groups that must never overlap
 * (arms vs torso, arm vs arm, leg vs leg ...), and resolve penetrations by
 * rotating the responsible proximal joint by the minimum angle that clears
 * the contact. That keeps the authored pose intact everywhere else.
 */
import * as THREE from 'three';
import { COLLISION_PAIRS } from '../character/rig.js';

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();

/** Closest points between segments p1-q1 and p2-q2. Returns squared distance; writes c1, c2. */
export function segSeg(p1, q1, p2, q2, c1, c2) {
  const d1 = v1.subVectors(q1, p1), d2 = v2.subVectors(q2, p2), r = v3.subVectors(p1, p2);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s, t;
  if (a <= 1e-9 && e <= 1e-9) { s = t = 0; }
  else if (a <= 1e-9) { s = 0; t = Math.min(1, Math.max(0, f / e)); }
  else {
    const c = d1.dot(r);
    if (e <= 1e-9) { t = 0; s = Math.min(1, Math.max(0, -c / a)); }
    else {
      const b = d1.dot(d2), den = a * e - b * b;
      s = den !== 0 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); }
      else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); }
    }
  }
  c1.copy(p1).addScaledVector(d1, s);
  c2.copy(p2).addScaledVector(d2, t);
  return c1.distanceToSquared(c2);
}

/** Update world-space endpoints of every proxy. */
export function updateProxies(char) {
  for (const p of char.proxies) {
    const m = char.rig.bones[p.bone].matrixWorld;
    (p.wa ||= new THREE.Vector3()).copy(p.a).applyMatrix4(m);
    (p.wb ||= new THREE.Vector3()).copy(p.b).applyMatrix4(m);
  }
}

const groupsOf = (char) => {
  if (char._groups) return char._groups;
  const g = {};
  for (const p of char.proxies) (g[p.group] ||= []).push(p);
  return (char._groups = g);
};

/**
 * List penetrations between proxy groups. withCloth: include garment
 * thickness (what the player sees) or bare anatomy.
 */
export function findContacts(char, { withCloth = true, tolerance = 0.002 } = {}) {
  updateProxies(char);
  const G = groupsOf(char);
  const out = [];
  const c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
  for (const [ga, gb] of COLLISION_PAIRS) {
    const onLap = withCloth && ga.startsWith('arm') && gb.startsWith('leg'); // skirts and coat tails lie between an arm and a raised thigh
    for (const A of G[ga] || []) for (const B of G[gb] || []) {
      const rr = A.r + B.r + (withCloth ? A.cloth + B.cloth : 0) + (onLap ? B.drape || 0 : 0);
      const d2 = segSeg(A.wa, A.wb, B.wa, B.wb, c1, c2);
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2);
        const depth = rr - d;
        if (depth > tolerance) out.push({ a: A, b: B, depth, pa: c1.clone(), pb: c2.clone() });
      }
    }
  }
  return out;
}

const qd = new THREE.Quaternion(), qp = new THREE.Quaternion(), qpi = new THREE.Quaternion();
const jointPos = new THREE.Vector3(), lever = new THREE.Vector3(), push = new THREE.Vector3(), axis = new THREE.Vector3();

/** Rotate `bone` by world-space rotation `q`, keeping it expressed in its parent's frame. */
function rotateWorld(bone, q) {
  // local' = parent^-1 * q * parent * local
  bone.parent.getWorldQuaternion(qp);
  qpi.copy(qp).invert();
  const tmp = qp.clone().multiply(bone.quaternion); // world rotation
  tmp.premultiply(q);
  bone.quaternion.copy(qpi.multiply(tmp));
}

/** Which joint moves to resolve a contact on a given proxy. */
const DRIVER = {
  upperArm_L: 'upperArm_L', foreArm_L: 'upperArm_L', hand_L: 'upperArm_L',
  upperArm_R: 'upperArm_R', foreArm_R: 'upperArm_R', hand_R: 'upperArm_R',
  thigh_L: 'thigh_L', shin_L: 'thigh_L', foot_L: 'thigh_L',
  thigh_R: 'thigh_R', shin_R: 'thigh_R', foot_R: 'thigh_R',
};

/**
 * Resolve penetrations by minimum rotations at the proximal joint.
 * Arms yield to torso/head/legs; for leg-leg and arm-arm both sides share.
 */
export function resolveContacts(char, iterations = 3, margin = 0.003) {
  let worst = 0;
  for (let it = 0; it < iterations; it++) {
    const contacts = findContacts(char, { withCloth: true, tolerance: 0 });
    if (!contacts.length) break;
    for (const c of contacts) {
      worst = Math.max(worst, c.depth);
      const movers = [];
      const ga = c.a.group, gb = c.b.group;
      const isLimbA = DRIVER[c.a.name], isLimbB = DRIVER[c.b.name];
      if (isLimbA && isLimbB && ga.slice(0, 3) === gb.slice(0, 3)) { movers.push([c.a, c.pa, c.pb, 0.5], [c.b, c.pb, c.pa, 0.5]); }
      else if (ga.startsWith('arm') && gb.startsWith('leg')) movers.push([c.a, c.pa, c.pb, 1]);
      else if (isLimbA) movers.push([c.a, c.pa, c.pb, 1]);
      else if (isLimbB) movers.push([c.b, c.pb, c.pa, 1]);
      for (const [prox, pSelf, pOther, share] of movers) {
        const drv = char.rig.bones[DRIVER[prox.name]];
        drv.getWorldPosition(jointPos);
        lever.subVectors(pSelf, jointPos);
        const L = lever.length();
        if (L < 1e-4) continue;
        push.subVectors(pSelf, pOther);
        if (push.lengthSq() < 1e-10) push.set(Math.sign(pSelf.x - pOther.x) || 1, 0, 0);
        push.normalize();
        axis.crossVectors(lever, push);
        if (axis.lengthSq() < 1e-10) continue;
        axis.normalize();
        const ang = Math.min(0.35, ((c.depth + margin) * share) / L);
        qd.setFromAxisAngle(axis, ang);
        rotateWorld(drv, qd);
        drv.updateMatrixWorld(true);
      }
    }
  }
  return worst;
}

export { rotateWorld };
