// The GAR pose rig. A pose is authored the way a fight choreographer thinks:
//   - the trunk as rotations (hips, spine, neck, head), in degrees;
//   - each hand as a position in the chest's frame plus where it points (the blade, or the fingers)
//     and which way its edge/palm faces; elbows follow a pole;
//   - each foot as an ankle position in the character's frame, with yaw and pitch; knees follow a pole.
// Limbs are solved with analytic two-bone IK, so contacts (grip, feet on uneven ground) hold.
import * as THREE from 'three';

const D2R = Math.PI / 180;
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3();
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const _eu = new THREE.Euler();

// Rotation taking the pair (a0, b0) onto (a1, b1): a maps exactly, b as closely as it can.
export function orient(a0, b0, a1, b1, out = new THREE.Quaternion()) {
  const basis = (a, b, m) => {
    const x = a.clone().normalize(), z = new THREE.Vector3().crossVectors(x, b).normalize(), y = new THREE.Vector3().crossVectors(z, x);
    return m.makeBasis(x, y, z);
  };
  basis(a0, b0, _m); basis(a1, b1, _m2);
  _m.transpose(); // inverse of a rotation
  return out.setFromRotationMatrix(_m2.multiply(_m));
}

export class Rig {
  constructor(char) {
    this.c = char; this.b = char.bones; this.J = char.J;
    this.rest = {};
    for (const [n, bone] of Object.entries(this.b)) this.rest[n] = bone.position.clone();
    const J = this.J;
    // rest directions (character space) used to orient hands
    this.hand = {};
    for (const s of ['R', 'L']) {
      const a = v3(J['fM0' + s]).sub(v3(J['hand' + s])).normalize();
      const k = s === 'R' ? -1 : 1;
      // palm faces the body in the A-pose
      const n = new THREE.Vector3(-a.y * k, a.x * k, 0).normalize();
      if (n.x * k > 0) n.negate();
      this.hand[s] = { a, n, curlAxis: new THREE.Vector3().crossVectors(a, n).normalize(), thumbDir: v3(J['fTtip' + s]).sub(v3(J['fT0' + s])).normalize() };
    }
    // the blade's rest frame, measured once with the skeleton at rest
    char.root.updateMatrixWorld(true);
    const bl = char.sockets.blade;
    if (bl) {
      const inv = new THREE.Matrix4().copy(char.root.matrixWorld).invert();
      const tip = bl.tip.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), base = bl.base.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
      const edge = new THREE.Vector3(1, 0, 0).transformDirection(bl.group.matrixWorld).transformDirection(inv);
      this.blade = { aim: tip.sub(base).normalize(), edge: edge.normalize() };
    }
    this.lens = {};
    for (const [a, b] of [['upperR', 'foreR'], ['foreR', 'handR'], ['upperL', 'foreL'], ['foreL', 'handL'], ['thighR', 'shinR'], ['shinR', 'footR'], ['thighL', 'shinL'], ['shinL', 'footL']])
      this.lens[a] = v3(J[b]).distanceTo(v3(J[a]));
    this.ground = null; // optional (x, z) => y in world space, for feet
  }

  // set a bone's world rotation
  setWorld(bone, q) {
    bone.parent.getWorldQuaternion(_q3);
    bone.quaternion.copy(_q3.invert().multiply(q));
    bone.updateMatrixWorld(true);
  }

  twoBone(n1, n2, n3, target, poleDir) {
    const b1 = this.b[n1], b2 = this.b[n2], b3 = this.b[n3];
    const A = b1.getWorldPosition(new THREE.Vector3()), B = b2.getWorldPosition(new THREE.Vector3()), C = b3.getWorldPosition(new THREE.Vector3());
    const s = this.c.root.getWorldScale(_e).x;
    const l1 = this.lens[n1] * s, l2 = this.lens[n2] * s;
    const T = target.clone(), dv = T.clone().sub(A);
    let d = dv.length();
    const maxd = (l1 + l2) * 0.999, mind = Math.abs(l1 - l2) * 1.05 + 1e-4;
    d = Math.min(maxd, Math.max(mind, d));
    const dir = dv.normalize();
    T.copy(A).addScaledVector(dir, d);
    const pole = poleDir.clone().addScaledVector(dir, -poleDir.dot(dir));
    if (pole.lengthSq() < 1e-8) pole.set(0, 0, 1).addScaledVector(dir, -dir.z);
    pole.normalize();
    const cosA = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    const E = A.clone().addScaledVector(dir, cosA * l1).addScaledVector(pole, Math.sqrt(1 - cosA * cosA) * l1);
    // first bone
    b1.getWorldQuaternion(_q);
    _q2.setFromUnitVectors(B.clone().sub(A).normalize(), E.clone().sub(A).normalize());
    this.setWorld(b1, _q2.multiply(_q).clone());
    // second bone
    b2.getWorldPosition(B); b3.getWorldPosition(C);
    b2.getWorldQuaternion(_q);
    _q2.setFromUnitVectors(C.clone().sub(B).normalize(), T.clone().sub(B).normalize());
    this.setWorld(b2, _q2.multiply(_q).clone());
    return E;
  }

  apply(P) {
    const b = this.b, root = this.c.root;
    for (const [n, bone] of Object.entries(b)) { bone.quaternion.identity(); bone.position.copy(this.rest[n]); }
    const ang = (bone, e, order = 'YXZ', f = 1) => { if (!e) return; _eu.set(e[0] * D2R * f, e[1] * D2R * f, e[2] * D2R * f, order); _q.setFromEuler(_eu); bone.quaternion.multiply(_q); };
    if (P.hips) b.pelvis.position.add(v3(P.hips));
    ang(b.pelvis, P.hipRot);
    ang(b.spine1, P.spine, 'YXZ', 0.3); ang(b.spine2, P.spine, 'YXZ', 0.3); ang(b.chest, P.spine, 'YXZ', 0.4);
    ang(b.neck, P.neck); ang(b.head, P.head);
    ang(b.clavR, P.clavR); ang(b.clavL, P.clavL);
    root.updateMatrixWorld(true);
    const rq = root.getWorldQuaternion(new THREE.Quaternion());
    // legs
    for (const s of ['R', 'L']) {
      const F = P['f' + s]; if (!F) continue;
      const T = root.localToWorld(v3(F.p));
      if (this.ground) T.y += this.ground(T.x, T.z) - root.position.y;
      const yaw = (F.yaw || 0) * D2R;
      const pole = new THREE.Vector3(Math.sin(yaw) + (s === 'R' ? -0.05 : 0.05), 0, Math.cos(yaw)).applyQuaternion(rq);
      if (F.knee) pole.add(v3(F.knee).applyQuaternion(rq));
      this.twoBone('thigh' + s, 'shin' + s, 'foot' + s, T, pole);
      _eu.set((F.pitch || 0) * D2R, yaw, (F.roll || 0) * D2R, 'YXZ');
      this.setWorld(b['foot' + s], rq.clone().multiply(_q.setFromEuler(_eu)));
      if (F.toe) { _eu.set(F.toe * D2R, 0, 0); b['toe' + s].quaternion.setFromEuler(_eu); b['toe' + s].updateMatrixWorld(true); }
    }
    // arms, in the chest's frame
    const cq = b.chest.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['R', 'L']) {
      const H = P[s]; if (!H) continue;
      const T = b.chest.localToWorld(v3(H.p));
      const k = s === 'R' ? -1 : 1;
      const pole = v3(H.pole || [k * 0.5, -0.4, -0.6]).applyQuaternion(cq);
      this.twoBone('upper' + s, 'fore' + s, 'hand' + s, T, pole);
      // hand orientation: a blade, or the fingers and palm
      const rest = this.hand[s];
      let q;
      if (H.blade && this.blade && s === 'R') q = orient(this.blade.aim, this.blade.edge, v3(H.aim), v3(H.up));
      else q = orient(rest.a, rest.n, v3(H.aim || rest.a.toArray()), v3(H.up || rest.n.toArray()));
      this.setWorld(b['hand' + s], cq.clone().multiply(q));
      // grip: curl the fingers toward the palm
      const g = P['grip' + s] ?? 0.2;
      for (const f of ['I', 'M', 'R', 'P']) for (let i = 0; i < 3; i++) {
        const bone = b[`f${f}${i}${s}`];
        bone.quaternion.setFromAxisAngle(rest.curlAxis, g * [62, 88, 55][i] * D2R * (f === 'P' ? 1.08 : 1));
      }
      // the thumb: turned across the palm about the hand's own axis, so in a fist it lies over the curled fingers
      for (let i = 0; i < 3; i++) b[`fT${i}${s}`].quaternion.setFromAxisAngle(rest.a, g * [46, 36, 30][i] * D2R * (s === 'R' ? -1 : 1));
    }
    root.updateMatrixWorld(true);
  }
}

// ---------------------------------------------------------------------------------------- pose maths
// Poses are plain objects; these blend them field by field.
export function lerpPose(A, B, t, out = {}) {
  if (!A) return B; if (!B) return A;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[k], b = B[k];
    if (a === undefined) { out[k] = b; continue; }
    if (b === undefined) { out[k] = a; continue; }
    if (typeof a === 'number') out[k] = a + (b - a) * t;
    else if (Array.isArray(a)) out[k] = a.map((v, i) => v + ((b[i] ?? v) - v) * t);
    else if (typeof a === 'object') out[k] = lerpPose(a, b, t, {});
    else out[k] = t < 0.5 ? a : b;
  }
  return out;
}
export function addPose(A, D, w = 1) {
  // additive layer: angles and positions add (used for breath, hit reactions, lean)
  const out = structuredClone(A);
  for (const k in D) {
    if (Array.isArray(D[k])) out[k] = (out[k] || [0, 0, 0]).map((v, i) => v + D[k][i] * w);
    else if (typeof D[k] === 'object') out[k] = addPose(out[k] || {}, D[k], w);
    else out[k] = (out[k] || 0) + D[k] * w;
  }
  return out;
}

// A clip: timed key poses with per-key easing. Keys may be partial; missing fields come from the base.
export class Clip {
  constructor(keys, opts = {}) { this.keys = keys; this.len = keys[keys.length - 1][0]; Object.assign(this, opts); }
  sample(t, base) {
    const K = this.keys;
    if (t <= K[0][0]) return lerpPose(base, K[0][1], 1);
    for (let i = 0; i < K.length - 1; i++) {
      if (t <= K[i + 1][0]) {
        const [t0, p0] = K[i], [t1, p1, ease] = K[i + 1];
        let u = (t - t0) / Math.max(1e-6, t1 - t0);
        u = EASE[ease || 'io'](u);
        return lerpPose(lerpPose(base, p0, 1), lerpPose(base, p1, 1), u);
      }
    }
    return lerpPose(base, K[K.length - 1][1], 1);
  }
}
export const EASE = {
  lin: (u) => u,
  io: (u) => u * u * (3 - 2 * u),
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  snap: (u) => 1 - (1 - u) ** 5,   // fast strike, long settle
  hold: (u) => (u < 1 ? 0 : 1),
};
