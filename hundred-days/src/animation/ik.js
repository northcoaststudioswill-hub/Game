/**
 * Analytic two-bone IK (legs and arms) and foot planting.
 */
import * as THREE from 'three';
import { rotateWorld } from '../physics/capsules.js';

const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t = new THREE.Vector3();
const q = new THREE.Quaternion();

/**
 * Bend `mid` about its local X axis (sign: +1 knees, -1 elbows) so that
 * `end` reaches `target`, then swing `upper` to aim at it.
 * weight blends from the current pose (0) to the solution (1).
 */
export function twoBoneIK(upper, mid, end, target, sign, weight = 1, minFlex = 0.02) {
  if (weight <= 0) return;
  upper.getWorldPosition(a);
  mid.getWorldPosition(b);
  end.getWorldPosition(c);
  const l1 = a.distanceTo(b), l2 = b.distanceTo(c);
  t.copy(target);
  if (weight < 1) t.lerp(c, 1 - weight);
  const d = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, a.distanceTo(t)));
  const cosInner = (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2);
  const flex = Math.max(minFlex, Math.PI - Math.acos(Math.max(-1, Math.min(1, cosInner))));
  // replace the hinge angle, keep twist
  const e = new THREE.Euler().setFromQuaternion(mid.quaternion, 'XYZ');
  e.x = sign * flex;
  mid.quaternion.setFromEuler(e);
  mid.updateMatrixWorld(true);
  end.getWorldPosition(c);
  const from = c.sub(a).normalize();
  const to = t.clone().sub(a).normalize();
  q.setFromUnitVectors(from, to);
  rotateWorld(upper, q);
  upper.updateMatrixWorld(true);
}

const up = new THREE.Vector3(0, 1, 0), fq = new THREE.Quaternion(), pq = new THREE.Quaternion(), yaw = new THREE.Quaternion();
/**
 * Set a planted foot's world orientation to lie flat on a surface with
 * normal `n`, keeping the character's heading. `w` blends with the animated
 * orientation (swing feet keep their animation).
 */
export function plantFoot(foot, rootYawQ, n, w) {
  if (w <= 0) return;
  foot.getWorldQuaternion(fq);
  q.setFromUnitVectors(up, n).multiply(rootYawQ);
  const target = fq.clone().slerp(q, w);
  foot.parent.getWorldQuaternion(pq);
  foot.quaternion.copy(pq.invert().multiply(target));
  foot.updateMatrixWorld(true);
}
export { yaw };
