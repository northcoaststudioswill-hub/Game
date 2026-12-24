// The GAR pose rig. A pose is authored the way a fight choreographer thinks:
//   - the trunk as rotations (hips, spine, neck, head), in degrees;
//   - each hand as a position in the chest's frame plus where it points (the blade, or the fingers)
//     and which way its edge/palm faces; elbows follow a pole;
//   - each foot as an ankle position in the character's frame, with yaw and pitch; knees follow a pole.
// Limbs are solved with analytic two-bone IK, so contacts (grip, feet on uneven ground) hold.
import * as THREE from 'three';

const D2R = Math.PI / 180;
const DROOP_R = [0, 0, 7], DROOP_L = [0, 0, -7];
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

const FAN = { I: 0.2, M: 0.05, R: -0.09, P: -0.27 }, LOOSE = { I: [0.02, 0.05, 0.03], M: [0.1, 0.1, 0.06], R: [0.13, 0.14, 0.08], P: [0.06, 0.12, 0.06] };
const _ca = new THREE.Vector3(), _cd = new THREE.Vector3(), _cp = new THREE.Vector3(), _ce = new THREE.Vector3();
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
    // arms with nothing strapped to them (no plate, no ram, no bracer): see apply()
    const G = this.c.def?.gear || {}, free = G.plate === false && !G.vambrace; this.turned = { R: 0, L: 0 }; this.bare = { R: free && G.ram !== 'R', L: free && G.ram !== 'L' };
    this.along = { R: v3(J.handR).sub(v3(J.foreR)).normalize(), L: v3(J.handL).sub(v3(J.foreL)).normalize() };
    for (const [a, b] of [['upperR', 'foreR'], ['foreR', 'handR'], ['upperL', 'foreL'], ['foreL', 'handL'], ['thighR', 'shinR'], ['shinR', 'footR'], ['thighL', 'shinL'], ['shinL', 'footL']])
      this.lens[a] = v3(J[b]).distanceTo(v3(J[a]));
    // how wide and how deep his trunk is with an arm's own thickness added, in what he wears (measured over the cast): see clearArm
    { const u = (J.neck[1] / 1.6) ** 0.5; this.trunk = (G.plate === false ? G.robe || G.mantle ? [0.215, 0.195] : [0.2, 0.155] : [0.215, 0.19]).map(v => v * Math.min(1.05, u)); this.arms = true; }
    this.ground = null; // optional (x, z) => y in world space, for feet
  }

  // set a bone's world rotation
  setWorld(bone, q) {
    bone.parent.getWorldQuaternion(_q3);
    bone.quaternion.copy(_q3.invert().multiply(q));
    bone.updateMatrixWorld(true);
  }
  // the same, in the middle of apply(): whatever is asked where it is there works that out down from the root for itself, so nothing that
  // hangs on the bone (sixteen fingers, a sword in thirteen pieces) is worked out until the end, once
  aim(bone, q) { bone.parent.getWorldQuaternion(_q3); bone.quaternion.copy(_q3.invert().multiply(q)); }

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
    this.aim(b1, _q2.multiply(_q).clone());
    // second bone
    b2.getWorldPosition(B); b3.getWorldPosition(C);
    b2.getWorldQuaternion(_q);
    _q2.setFromUnitVectors(C.clone().sub(B).normalize(), T.clone().sub(B).normalize());
    this.aim(b2, _q2.multiply(_q).clone());
    return E;
  }

  // An arm goes round the body, not into it. How deep the arm would be in the trunk, from halfway down the upper arm to the wrist
  // (1: at the middle of him; 0: clear), for an elbow at E. Everything here is in the chest's frame
  deep(A, E, T) {
    const [a, b] = this.trunk; let m = 0;
    for (const [P, Q, u] of [[A, E, 0.6], [A, E, 0.8], [E, T, 0], [E, T, 0.25], [E, T, 0.5], [E, T, 0.75], [E, T, 0.95]]) {
      const x = P.x + (Q.x - P.x) * u, y = P.y + (Q.y - P.y) * u, z = P.z + (Q.z - P.z) * u; if (y > 0.14 || y < -0.62) continue;
      m = Math.max(m, (1 - Math.hypot(x / a, z / b)) * Math.min(1, (0.14 - y) / 0.08));
    }
    return m;
  }
  // so the elbow is let out to the side until the arm is clear, no further than it must; and if that is not enough (a long reach down
  // across his own front) the hand comes up and away from him as well. T and pole are changed in place
  clearArm(s, T, pole) {
    const b = this.b, k = s === 'R' ? -1 : 1, l1 = this.lens['upper' + s], l2 = this.lens['fore' + s], cl = b['clav' + s], A = _ca.copy(b['upper' + s].position).applyQuaternion(cl.quaternion).add(cl.position);
    const elbow = (w) => {
      const dir = _cd.subVectors(T, A); let d = dir.length(); dir.divideScalar(d); d = Math.min((l1 + l2) * 0.999, Math.max(Math.abs(l1 - l2) * 1.05 + 1e-4, d));
      const p = _cp.copy(pole).normalize().multiplyScalar(1 - w); p.x += k * w; p.y -= 0.35 * w; p.addScaledVector(dir, -p.dot(dir)); if (p.lengthSq() < 1e-6) return _ce.copy(A).addScaledVector(dir, l1); p.normalize();
      const c = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))); return _ce.copy(A).addScaledVector(dir, c * l1).addScaledVector(p, Math.sqrt(1 - c * c) * l1); };
    const bad = (w) => this.deep(A, elbow(w), T), EPS = 0.03; if (bad(0) <= EPS) return;
    if (bad(1) > EPS) {   /* (or further behind him, if that is where it is); by halves, so that it moves smoothly from one frame to the next */
      const x = T.x, y = T.y, z = T.z, put = (u) => { if (z < 0) T.z = z - 0.11 * u; else { T.z = z + 0.11 * u; T.y = y + 0.13 * u; } T.x = x + k * 0.036 * u; return bad(1); };
      let a = 0, c = 1; if (put(1) <= EPS) { for (let i = 0; i < 6; i++) { const m = (a + c) / 2; if (put(m) > EPS) a = m; else c = m; } put(c); }
    }
    let lo = 0, hi = 1; if (bad(1) <= EPS) for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (bad(m) > EPS) lo = m; else hi = m; }
    pole.normalize().multiplyScalar(1 - hi); pole.x += k * hi; pole.y -= 0.35 * hi;
  }

  // the left hand on the shaft the right one holds, `at` metres up it, wherever the right has taken it (H.hold: how far it has got there):
  // from under, the fingers over the far side. Moves T to where the wrist must be, and gives the way the hand is turned
  onPole(H, T, cq) {
    const hq = this.b.handR.getWorldQuaternion(new THREE.Quaternion()), d = this.blade.aim.clone().applyQuaternion(hq), P = this.c.sockets.gripR.getWorldPosition(new THREE.Vector3()), s = this.c.root.getWorldScale(_e).x;
    const f = new THREE.Vector3(-0.94, 0.3, 0.1).applyQuaternion(cq); f.addScaledVector(d, -f.dot(d)).normalize(); const n = new THREE.Vector3().crossVectors(f, d).normalize(); if (n.y < 0) n.negate();
    const q = orient(this.hand.L.a, this.hand.L.n, f, n); P.addScaledVector(d, (H.at ?? 0.42) * s).sub(this.c.sockets.gripL.position.clone().multiplyScalar(s).applyQuaternion(q));
    // no further up it than his arm is long: past that the hand comes back along the shaft to where he can hold it
    const v = P.clone().sub(this.b.upperL.getWorldPosition(new THREE.Vector3())), R = (this.lens.upperL + this.lens.foreL) * s * 0.985, k = v.dot(d), c = v.lengthSq() - R * R;
    if (c > 0) { const D = k * k - c; P.addScaledVector(d, D > 0 ? (k > 0 ? -k + Math.sqrt(D) : -k - Math.sqrt(D)) : -k); }
    T.lerp(P, Math.min(1, H.hold)); return q;
  }

  apply(P) {
    const b = this.b, root = this.c.root;
    for (const [n, bone] of Object.entries(b)) { bone.quaternion.identity(); bone.position.copy(this.rest[n]); }
    const ang = (bone, e, order = 'YXZ', f = 1) => { if (!e) return; _eu.set(e[0] * D2R * f, e[1] * D2R * f, e[2] * D2R * f, order); _q.setFromEuler(_eu); bone.quaternion.multiply(_q); };
    if (P.hips) b.pelvis.position.add(v3(P.hips));
    ang(b.pelvis, P.hipRot);
    ang(b.spine1, P.spine, 'YXZ', 0.3); ang(b.spine2, P.spine, 'YXZ', 0.3); ang(b.chest, P.spine, 'YXZ', 0.4);
    ang(b.neck, P.neck); ang(b.head, P.head);
    if (this.c.def?.gear?.plate === false) { ang(b.clavR, DROOP_R); ang(b.clavL, DROOP_L); }   /* out of harness the shoulders come down (skeleton.js) */
    ang(b.clavR, P.clavR); ang(b.clavL, P.clavL);
    const rq = root.getWorldQuaternion(new THREE.Quaternion());
    // legs
    for (const s of ['R', 'L']) {
      const F = P['f' + s]; if (!F) continue;
      const T = root.localToWorld(v3(F.p));
      if (this.ground && !this.flat) T.y += this.ground(T.x, T.z) - root.position.y;   // (flat: lying on something, and the feet lie on it too, not on the floor through it)
      const yaw = (F.yaw || 0) * D2R;
      const pole = new THREE.Vector3(Math.sin(yaw) + (s === 'R' ? -0.05 : 0.05), 0, Math.cos(yaw)).applyQuaternion(rq);
      if (F.knee) pole.add(v3(F.knee).applyQuaternion(rq));
      this.twoBone('thigh' + s, 'shin' + s, 'foot' + s, T, pole);
      _eu.set((F.pitch || 0) * D2R, yaw, (F.roll || 0) * D2R, 'YXZ');
      this.aim(b['foot' + s], rq.clone().multiply(_q.setFromEuler(_eu)));
      if (F.toe) { _eu.set(F.toe * D2R, 0, 0); b['toe' + s].quaternion.setFromEuler(_eu); }
    }
    // arms, in the chest's frame
    const cq = b.chest.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['R', 'L']) {
      const H = P[s]; if (!H) continue;
      const T = v3(H.p), k = s === 'R' ? -1 : 1, pole = v3(H.pole || [k * 0.5, -0.4, -0.6]);
      if (this.arms) this.clearArm(s, T, pole);
      b.chest.localToWorld(T); pole.applyQuaternion(cq); const HQ = s === 'L' && H.hold > 0.001 && this.blade ? this.onPole(H, T, cq) : null;
      this.twoBone('upper' + s, 'fore' + s, 'hand' + s, T, pole);
      // hand orientation: a blade, or the fingers and palm
      const rest = this.hand[s];
      let q;
      if (H.blade && this.blade && s === 'R') q = orient(this.blade.aim, this.blade.edge, v3(H.aim), v3(H.up));
      else q = orient(rest.a, rest.n, v3(H.aim || rest.a.toArray()), v3(H.up || rest.n.toArray()));
      q = cq.clone().multiply(q); if (HQ) q.slerp(HQ, Math.min(1, H.hold));
      this.aim(b['hand' + s], q);
      if (this.bare[s]) {
        // a hand turned over takes the forearm round with it: left to the wrist alone, a bare arm or a sleeve wrung itself thin there.
        // Half the turn goes to the forearm, about its own length, so nothing moves but the skin between
        const hb = b['hand' + s], ax = this.along[s], hq = hb.quaternion; let tw = 2 * Math.atan2(hq.x * ax.x + hq.y * ax.y + hq.z * ax.z, hq.w);
        const was = this.turned[s]; tw += Math.round((was - tw) / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(tw) > 4.2) tw -= Math.sign(tw) * Math.PI * 2; this.turned[s] = tw;   /* the way round he was already going */
        _q.setFromAxisAngle(ax, tw * 0.5); b['fore' + s].quaternion.multiply(_q); hq.premultiply(_q.invert());
      }
      // grip: curl the fingers toward the palm
      const g = P['grip' + s] ?? 0.2, gi = P['index' + s] ?? g;   // the first finger may be told apart from the rest (a point)
      // an open hand is not a paddle: the fingers come apart as it opens, and no two of them are held quite alike (OURS)
      const open = P['fan' + s] ?? Math.max(0, 1 - g / 0.4) * 0.55;
      for (const f of ['I', 'M', 'R', 'P']) for (let i = 0; i < 3; i++) {
        const bone = b[`f${f}${i}${s}`];
        bone.quaternion.setFromAxisAngle(rest.curlAxis, (f === 'I' ? gi : g) * [62, 88, 55][i] * D2R * (f === 'P' ? 1.08 : 1) + (open > 0 ? open * LOOSE[f][i] : 0));
        if (i === 0 && open > 0) bone.quaternion.premultiply(_q.setFromAxisAngle(rest.n, open * FAN[f] * (s === 'R' ? 1 : -1)));
      }
      // the thumb: turned across the palm about the hand's own axis, so in a fist it lies over the curled fingers
      for (let i = 0; i < 3; i++) b[`fT${i}${s}`].quaternion.setFromAxisAngle(rest.a, g * [46, 36, 30][i] * D2R * (s === 'R' ? -1 : 1));
    }
    root.updateMatrixWorld(true);
  }
}

// ---------------------------------------------------------------------------------------- pose maths
// Poses are plain objects; these blend them field by field. Directions (a hand's aim and edge) turn
// through an arc rather than cutting the chord, so a blade swings instead of collapsing through the wrist.
const DIRS = { aim: 1, up: 1 };
export function slerpDir(a, b, t) {
  const la = Math.hypot(a[0], a[1], a[2]) || 1, lb = Math.hypot(b[0], b[1], b[2]) || 1;
  const ax = a[0] / la, ay = a[1] / la, az = a[2] / la, bx = b[0] / lb, by = b[1] / lb, bz = b[2] / lb;
  const d = Math.max(-1, Math.min(1, ax * bx + ay * by + az * bz));
  if (d > 0.9995 || d < -0.9995) return [ax + (bx - ax) * t, ay + (by - ay) * t + (d < 0 ? Math.sin(t * Math.PI) * 0.5 : 0), az + (bz - az) * t];
  const th = Math.acos(d), s = Math.sin(th), w0 = Math.sin((1 - t) * th) / s, w1 = Math.sin(t * th) / s;
  return [ax * w0 + bx * w1, ay * w0 + by * w1, az * w0 + bz * w1];
}
export function lerpPose(A, B, t, out = {}) {
  if (!A) return B; if (!B) return A;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    let a = A[k], b = B[k];
    // a number given on one side only (a foot's pitch, a toe's bend) eases to and from zero
    if (a === undefined && typeof b === 'number') a = 0;
    if (b === undefined && typeof a === 'number') b = 0;
    if (a === undefined) { out[k] = b; continue; }
    if (b === undefined) { out[k] = a; continue; }
    if (typeof a === 'number') out[k] = a + (b - a) * t;
    else if (Array.isArray(a)) out[k] = DIRS[k] ? slerpDir(a, b, t) : a.map((v, i) => v + ((b[i] ?? v) - v) * t);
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

// A clip: timed keys with per-key easing. Each top-level field of the pose (the spine, a hand, a foot)
// is its own track, so a key may name only what it moves: a blade's arc can be cut into eight keys
// while the trunk has three. REST as a key's pose returns every track to the base stance at that time.
export const REST = Object.freeze({});
export class Clip {
  constructor(keys, opts = {}) {
    keys = keys.slice().sort((a, b) => a[0] - b[0]);
    this.keys = keys; this.len = keys[keys.length - 1][0];
    const fields = new Set(); for (const [, p] of keys) for (const k in p) fields.add(k);
    this.tracks = {};
    for (const f of fields) {
      const tr = [];
      for (const [t, p, ease] of keys) { if (p === REST) tr.push({ t, v: null, ease }); else if (f in p) tr.push({ t, v: p[f], ease }); }
      if (tr[0].t > 0) tr.unshift({ t: 0, v: null });
      this.tracks[f] = tr;
    }
    Object.assign(this, opts);
    // Beats: the authored body poses (not the in-betweens of a blade's arc). Stepped animation holds on these.
    const BODY = ['hips', 'hipRot', 'spine', 'fR', 'fL'];
    if (!this.beats) this.beats = keys.filter(([t, p]) => t > 0 && (p === REST || BODY.some(k => k in p))).map(k => k[0]).filter((t, i, a) => i === 0 || t - a[i - 1] > 1e-4);
    const h = this.hit, b0 = this.beats[0];
    // a short wind-up is shown the moment the move starts (the anticipation pose), and held until the blow
    this.lead = this.lead ?? (b0 != null && b0 <= 0.2 && (!h || b0 < h[0]) ? b0 : 0);
    // the contact pose, and the pose before it
    this.contact = h ? this.beats.find(b => b >= h[0] - 1e-4 && b <= h[1] + 1e-4) ?? null : null;
    this.pre = this.contact != null ? Math.max(0, ...this.beats.filter(b => b < this.contact - 1e-4)) : 0;
  }
  sample(t, base) {
    const out = { ...base };
    for (const f in this.tracks) {
      const tr = this.tracks[f]; let i = 0;
      while (i < tr.length - 2 && t > tr[i + 1].t) i++;
      const a = tr[i], b = tr[Math.min(i + 1, tr.length - 1)];
      const val = (e) => (e.v == null ? base[f] : (typeof e.v === 'object' && !Array.isArray(e.v) && base[f] ? { ...base[f], ...e.v } : e.v));
      if (a === b || t >= b.t) { out[f] = val(b); continue; }
      if (t <= a.t) { out[f] = val(a); continue; }
      const u = EASE[b.ease || 'io']((t - a.t) / Math.max(1e-6, b.t - a.t));
      out[f] = lerpPose({ v: val(a) }, { v: val(b) }, u).v;
    }
    return out;
  }
}
export const EASE = {
  lin: (u) => u,
  io: (u) => u * u * (3 - 2 * u),
  in: (u) => u * u * u,
  in2: (u) => u * u,
  out: (u) => 1 - (1 - u) ** 3,
  out2: (u) => 1 - (1 - u) ** 2,
  snap: (u) => 1 - (1 - u) ** 5,   // fast strike, long settle
  hold: (u) => (u < 1 ? 0 : 1),
  // past the mark and back: a body settling after a blow
  over: (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2,
};
