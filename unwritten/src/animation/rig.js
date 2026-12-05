// Rig: solves a Pose onto the character's skeleton.
// Trunk and head are forward kinematics; arms and legs are analytic two-bone IK
// with pole vectors, so feet and hands land exactly where motions ask.

import * as THREE from 'three';
import { O, A, L } from './pose.js';
import { FINGERS } from '../character/skeletonDef.js';
import { clamp } from '../core/math.js';

const _e = new THREE.Euler();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _N = new THREE.Vector3(), _perp = new THREE.Vector3();
const _E = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _T = new THREE.Vector3(), _pole = new THREE.Vector3();
const _m = new THREE.Matrix4();

function basisQuat(x, N, out) {
  _y.crossVectors(N, x);
  _m.makeBasis(x, _y, N);
  return out.setFromRotationMatrix(_m);
}

export class Rig {
  constructor(character) { this.bind(character); }

  /** (Re)reads rest data; call again after the character is rebuilt. */
  bind(character) {
    this.character = character;
    const def = character.def, B = def.byName;
    this.bones = character.bones;
    this.M = def.metrics;
    const off = (name) => B[name].pos.clone().sub(B[B[name].parent].pos);
    this.off = {};
    for (const b of def.bones) if (b.parent) this.off[b.name] = off(b.name);

    const restInv = (a, b, pole) => {
      const x = B[b].pos.clone().sub(B[a].pos).normalize();
      const N = new THREE.Vector3().crossVectors(x, pole).normalize();
      return basisQuat(x, N, new THREE.Quaternion()).invert();
    };
    this.limb = {};
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? 1 : -1;
      const back = new THREE.Vector3(0, 0, -1), fwd = new THREE.Vector3(0, 0, 1);
      // the hand "end" joint for the forearm is the wrist; for the shin it is the ankle
      this.limb['arm' + S] = {
        s, l1: B['upperArm' + S].pos.distanceTo(B['forearm' + S].pos), l2: B['forearm' + S].pos.distanceTo(B['hand' + S].pos),
        r1: restInv('upperArm' + S, 'forearm' + S, back), r2: restInv('forearm' + S, 'hand' + S, back),
      };
      this.limb['leg' + S] = {
        s, l1: B['thigh' + S].pos.distanceTo(B['shin' + S].pos), l2: B['shin' + S].pos.distanceTo(B['foot' + S].pos),
        r1: restInv('thigh' + S, 'shin' + S, fwd), r2: restInv('shin' + S, 'foot' + S, fwd),
      };
      // finger hinge axes (bone-local == world-aligned at rest)
      const A0 = 47 * Math.PI / 180;
      const n = new THREE.Vector3(s * Math.cos(A0), Math.sin(A0), 0), f = new THREE.Vector3(0, 0, 1);
      const tdir = B['thumb1' + S].dir;
      const toward = n.clone().multiplyScalar(-0.7).addScaledVector(f, -0.5).normalize();
      this.limb['hand' + S] = {
        fingerAxis: new THREE.Vector3(0, 0, -s),
        thumbAxis: new THREE.Vector3().crossVectors(tdir, toward).normalize(),
        spreadAxis: n.clone().multiplyScalar(s),
      };
    }
    // working state (character space)
    this.pChest = new THREE.Vector3(); this.qChest = new THREE.Quaternion();
    this.pHead = new THREE.Vector3(); this.qHead = new THREE.Quaternion();
    this.handPos = [new THREE.Vector3(), new THREE.Vector3()];
    this.footPos = [new THREE.Vector3(), new THREE.Vector3()];
    this.pPelvis = new THREE.Vector3(); this.qPelvis = new THREE.Quaternion();
  }

  /** Two-bone IK. Writes world(character)-space quaternions of both bones; returns the reached end point in _T. */
  solve2(S, T, pole, limb, qU, qL) {
    _d.copy(T).sub(S);
    const len = _d.length();
    const maxR = (limb.l1 + limb.l2) * 0.999, minR = Math.abs(limb.l1 - limb.l2) + 0.02;
    const dist = clamp(len, minR, maxR);
    if (len > 1e-6) _d.multiplyScalar(1 / len); else _d.set(0, -1, 0);
    _N.crossVectors(_d, pole);
    if (_N.lengthSq() < 1e-8) _N.set(1, 0, 0); else _N.normalize();
    _perp.crossVectors(_N, _d);
    const a = (limb.l1 * limb.l1 - limb.l2 * limb.l2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(limb.l1 * limb.l1 - a * a, 0));
    _E.copy(S).addScaledVector(_d, a).addScaledVector(_perp, h);
    _T.copy(S).addScaledVector(_d, dist);
    _x.copy(_E).sub(S).normalize();
    basisQuat(_x, _N, qU).multiply(limb.r1);
    _x.copy(_T).sub(_E).normalize();
    basisQuat(_x, _N, qL).multiply(limb.r2);
    return _T;
  }

  apply(pose) {
    const v = pose.v, b = this.bones, off = this.off;
    // ---- trunk (FK)
    b.pelvis.position.set(v[O.pelvis], v[O.pelvis + 1], v[O.pelvis + 2]);
    b.pelvis.quaternion.setFromEuler(_e.set(v[O.pelvisRot], v[O.pelvisRot + 1], v[O.pelvisRot + 2], 'YXZ'));
    const sx = v[O.spine], sy = v[O.spine + 1], sz = v[O.spine + 2];
    b.spine1.quaternion.setFromEuler(_e.set(sx * 0.30, sy * 0.25, sz * 0.30, 'YXZ'));
    b.spine2.quaternion.setFromEuler(_e.set(sx * 0.32, sy * 0.35, sz * 0.35, 'YXZ'));
    b.chest.quaternion.setFromEuler(_e.set(sx * 0.38, sy * 0.40, sz * 0.35, 'YXZ'));
    const hx = v[O.head], hy = v[O.head + 1], hz = v[O.head + 2];
    b.neck.quaternion.setFromEuler(_e.set(hx * 0.4, hy * 0.4, hz * 0.4, 'YXZ'));
    b.head.quaternion.setFromEuler(_e.set(hx * 0.6, hy * 0.6, hz * 0.6, 'YXZ'));

    const pP = this.pPelvis.copy(b.pelvis.position), qP = this.qPelvis.copy(b.pelvis.quaternion);
    const q = this.qChest.copy(qP), p = this.pChest.copy(pP);
    for (const n of ['spine1', 'spine2', 'chest']) { p.add(_v.copy(off[n]).applyQuaternion(q)); q.multiply(b[n].quaternion); }
    this.qHead.copy(q); this.pHead.copy(p);
    for (const n of ['neck', 'head']) { this.pHead.add(_v.copy(off[n]).applyQuaternion(this.qHead)); this.qHead.multiply(b[n].quaternion); }

    // ---- arms (IK in chest space)
    for (let i = 0; i < 2; i++) {
      const S = i ? 'R' : 'L', s = i ? -1 : 1, o = i ? O.armR : O.armL, limb = this.limb['arm' + S];
      const clav = b['clav' + S];
      clav.quaternion.setFromEuler(_e.set(0, 0, s * v[O.clav + i], 'YXZ'));
      const pCl = _pCl.copy(p).add(_v.copy(off['clav' + S]).applyQuaternion(q));
      const qCl = _qCl.copy(q).multiply(clav.quaternion);
      const pSh = _pSh.copy(pCl).add(_v.copy(off['upperArm' + S]).applyQuaternion(qCl));
      const T = _tgt.set(v[o + A.hand], v[o + A.hand + 1], v[o + A.hand + 2]).applyQuaternion(q).add(pSh);
      const lock = v[o + A.lock];
      if (lock > 0.001) T.lerp(_v.set(v[o + A.lockPos], v[o + A.lockPos + 1], v[o + A.lockPos + 2]), Math.min(lock, 1));
      _pole.set(v[o + A.pole], v[o + A.pole + 1], v[o + A.pole + 2]).applyQuaternion(q);
      const end = this.solve2(pSh, T, _pole, limb, _qU, _qL);
      this.handPos[i].copy(end);
      b['upperArm' + S].quaternion.copy(_qi.copy(qCl).invert()).multiply(_qU);
      b['forearm' + S].quaternion.copy(_qi.copy(_qU).invert()).multiply(_qL);
      b['hand' + S].quaternion.setFromEuler(_e.set(v[o + A.wrist], v[o + A.wrist + 1], v[o + A.wrist + 2], 'XYZ'));
      // fingers
      const curl = v[o + A.curl], H = this.limb['hand' + S];
      for (const f of FINGERS) {
        const thumb = f === 'thumb';
        const ax = thumb ? H.thumbAxis : H.fingerAxis;
        let c = thumb ? curl * 0.6 : curl * (f === 'pinky' ? 1.12 : f === 'index' ? 0.9 : 1);
        // pointing (ray arm): the index straight, the thumb up and along it, the others closed tight
        const pt = S === 'R' ? this.pointR || 0 : 0;
        if (pt > 0) c = f === 'index' ? c * (1 - pt) : thumb ? c + (0.05 - c) * pt : c + (1.05 - c) * pt;
        b[f + '1' + S].quaternion.setFromAxisAngle(ax, c * (thumb ? 0.7 : 1.35));
        b[f + '2' + S].quaternion.setFromAxisAngle(ax, c * (thumb ? 0.8 : 1.5));
        b[f + '3' + S].quaternion.setFromAxisAngle(ax, c * (thumb ? 0.8 : 1.1));
      }
    }

    // ---- legs (IK in character space)
    for (let i = 0; i < 2; i++) {
      const S = i ? 'R' : 'L', s = i ? -1 : 1, o = i ? O.legR : O.legL, limb = this.limb['leg' + S];
      const pHip = _pSh.copy(pP).add(_v.copy(off['thigh' + S]).applyQuaternion(qP));
      const T = _tgt.set(v[o + L.foot], v[o + L.foot + 1], v[o + L.foot + 2]);
      const yaw = v[o + L.yaw];
      // knee points where the foot points, plus optional splay
      _pole.set(Math.sin(yaw) + s * v[o + L.knee], 0, Math.cos(yaw)).applyQuaternion(_q.setFromEuler(_e.set(0, v[O.pelvisRot + 1] * 0.5, 0)));
      const end = this.solve2(pHip, T, _pole, limb, _qU, _qL);
      this.footPos[i].copy(end);
      b['thigh' + S].quaternion.copy(_qi.copy(qP).invert()).multiply(_qU);
      b['shin' + S].quaternion.copy(_qi.copy(_qU).invert()).multiply(_qL);
      const pitch = v[o + L.pitch];
      _q.setFromEuler(_e.set(pitch, yaw, v[o + L.roll], 'YXZ'));
      b['foot' + S].quaternion.copy(_qi.copy(_qL).invert()).multiply(_q);
      const toe = v[o + L.toe] !== 0 ? v[o + L.toe] : -Math.max(0, pitch) * 0.85;
      b['toe' + S].quaternion.setFromEuler(_e.set(toe, 0, 0));
    }
  }
}
const _pCl = new THREE.Vector3(), _qCl = new THREE.Quaternion(), _pSh = new THREE.Vector3(), _tgt = new THREE.Vector3();
const _qU = new THREE.Quaternion(), _qL = new THREE.Quaternion();
