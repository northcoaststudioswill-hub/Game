// Pose: the compact, blendable description of a whole-body posture.
//
// Motions never touch bones. They write a Pose (pelvis placement, spine/head
// bends, hand targets + elbow poles, ankle targets + foot angles); the Rig then
// solves it onto the skeleton with FK for the trunk and analytic IK for limbs.
// Because a Pose is a flat array, any number of motions can be cross-faded.

export const ARM = 14, LEG = 9;
export const O = {
  pelvis: 0,      // xyz position of the pelvis joint, character space (origin between the feet, on the ground)
  pelvisRot: 3,   // pitch(x) yaw(y) roll(z), radians
  spine: 6,       // total bend of the trunk above the pelvis, distributed over spine1/spine2/chest
  head: 9,        // total neck + head rotation
  clav: 12,       // shoulder raise L, R
  armL: 14, armR: 14 + ARM,
  legL: 14 + 2 * ARM, legR: 14 + 2 * ARM + LEG,
  SIZE: 14 + 2 * ARM + 2 * LEG,
};
// arm block: hand xyz (chest space, relative to the shoulder) | pole xyz | wrist rot xyz | curl | lock | lock xyz (character space)
export const A = { hand: 0, pole: 3, wrist: 6, curl: 9, lock: 10, lockPos: 11 };
// leg block: ankle xyz (character space) | pitch | yaw | roll | knee splay | plant weight | toe bend override
export const L = { foot: 0, pitch: 3, yaw: 4, roll: 5, knee: 6, plant: 7, toe: 8 };

export class Pose {
  constructor() { this.v = new Float32Array(O.SIZE); }
  set3(o, x, y, z) { const v = this.v; v[o] = x; v[o + 1] = y; v[o + 2] = z; return this; }
  add3(o, x, y, z) { const v = this.v; v[o] += x; v[o + 1] += y; v[o + 2] += z; return this; }
  copy(p) { this.v.set(p.v); return this; }
  clear() { this.v.fill(0); return this; }
}

/** out = sum(w_i * pose_i). Weights are expected to sum to 1. Hand locks blend their targets by lock weight. */
export function blendPoses(out, poses, weights) {
  const o = out.v; o.fill(0);
  const lockAcc = [[0, 0, 0, 0], [0, 0, 0, 0]];
  for (let i = 0; i < poses.length; i++) {
    const w = weights[i];
    if (w <= 0) continue;
    const v = poses[i].v;
    for (let k = 0; k < O.SIZE; k++) o[k] += v[k] * w;
    for (let a = 0; a < 2; a++) {
      const b = (a ? O.armR : O.armL), lk = v[b + A.lock] * w;
      if (lk > 0) { const la = lockAcc[a]; la[0] += v[b + A.lockPos] * lk; la[1] += v[b + A.lockPos + 1] * lk; la[2] += v[b + A.lockPos + 2] * lk; la[3] += lk; }
    }
  }
  for (let a = 0; a < 2; a++) {
    const b = (a ? O.armR : O.armL), la = lockAcc[a];
    if (la[3] > 1e-5) { o[b + A.lockPos] = la[0] / la[3]; o[b + A.lockPos + 1] = la[1] / la[3]; o[b + A.lockPos + 2] = la[2] / la[3]; }
  }
  return out;
}
