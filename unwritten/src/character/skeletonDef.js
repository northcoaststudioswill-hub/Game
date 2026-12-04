// Skeleton definition: a pure-data hierarchical rig (no rendering).
//
// Conventions: +Y up, +Z is the character's forward, +X is the character's LEFT.
// Every bone's rest frame is world-aligned, so a bone's local rotation is easy to
// reason about and the rest pose is described only by joint positions.
// Rest pose is a relaxed A-pose (arms ~47 degrees from vertical).

import * as THREE from 'three';

export const DEFAULT_PROPORTIONS = {
  legLength: 1,      // thigh + shin
  torsoLength: 1,    // pelvis -> neck
  armLength: 1,
  shoulderWidth: 1,
  hipWidth: 1,
  headSize: 1,
  build: 1,          // overall muscular mass (radii of the guide surfaces)
  handSize: 1,
};

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
export const ARM_REST_ANGLE = 47 * Math.PI / 180;

/**
 * Builds the rest-pose joint table for a set of proportions.
 * Returns { bones:[{name,parent,pos:Vector3}], byName, metrics }.
 */
export function buildSkeletonDef(P = DEFAULT_PROPORTIONS) {
  const bones = [];
  const byName = {};
  const add = (name, parent, x, y, z) => {
    const b = { name, parent, pos: new THREE.Vector3(x, y, z), index: bones.length };
    bones.push(b); byName[name] = b; return b;
  };

  const ankleY = 0.085;
  const shinLen = 0.43 * P.legLength, thighLen = 0.435 * P.legLength;
  const kneeY = ankleY + shinLen, hipY = kneeY + thighLen;
  const tl = P.torsoLength;
  const pelvisY = hipY + 0.04;
  const spine1Y = pelvisY + 0.09 * tl, spine2Y = spine1Y + 0.11 * tl, chestY = spine2Y + 0.12 * tl;
  const neckY = chestY + 0.195 * tl, headY = neckY + 0.095 * (0.6 + 0.4 * P.headSize);
  const shoulderY = neckY - 0.08, shoulderX = 0.184 * P.shoulderWidth;   // glenohumeral joint, ~3.5 cm below the acromion
  const hipX = 0.092 * P.hipWidth;

  add('root', null, 0, 0, 0);
  add('pelvis', 'root', 0, pelvisY, 0);
  add('spine1', 'pelvis', 0, spine1Y, 0.004);
  add('spine2', 'spine1', 0, spine2Y, 0.0);
  add('chest', 'spine2', 0, chestY, -0.006);
  add('neck', 'chest', 0, neckY, -0.012);
  add('head', 'neck', 0, headY, 0.0);

  const A = ARM_REST_ANGLE;
  const upperLen = 0.285 * P.armLength, foreLen = 0.255 * P.armLength;
  const hs = P.handSize;

  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    // ---- arm
    const d = new THREE.Vector3(s * Math.sin(A), -Math.cos(A), 0);    // along the arm
    const f = new THREE.Vector3(0, 0, 1);                              // thumb side
    const n = new THREE.Vector3(s * Math.cos(A), Math.sin(A), 0);      // back of the hand (lateral)
    add('clav' + S, 'chest', s * 0.03, neckY - 0.03, 0.0);
    const sh = add('upperArm' + S, 'clav' + S, s * shoulderX, shoulderY, -0.004);
    const el = add('forearm' + S, 'upperArm' + S, 0, 0, 0); el.pos.copy(sh.pos).addScaledVector(d, upperLen);
    const wr = add('hand' + S, 'forearm' + S, 0, 0, 0); wr.pos.copy(el.pos).addScaledVector(d, foreLen);

    const fingerSpec = {
      //        knuckle along, across, lengths,               splay (toward thumb side +)
      index:  [0.094, 0.027, [0.040, 0.024, 0.020], 0.10],
      middle: [0.097, 0.009, [0.044, 0.027, 0.021], 0.02],
      ring:   [0.093, -0.009, [0.041, 0.025, 0.020], -0.06],
      pinky:  [0.084, -0.026, [0.032, 0.019, 0.017], -0.16],
    };
    for (const name of FINGERS) {
      let base, dir, lens;
      if (name === 'thumb') {
        base = wr.pos.clone().addScaledVector(d, 0.026 * hs).addScaledVector(f, 0.024 * hs).addScaledVector(n, -0.006 * hs);
        dir = d.clone().multiplyScalar(0.80).addScaledVector(f, 0.52).addScaledVector(n, -0.30).normalize();   // relaxed: close to the palm, turned toward it
        lens = [0.040, 0.030, 0.026];
      } else {
        const [along, across, l, splay] = fingerSpec[name];
        base = wr.pos.clone().addScaledVector(d, along * hs).addScaledVector(f, across * hs);
        dir = d.clone().addScaledVector(f, splay).addScaledVector(n, -0.06).normalize();
        lens = l;
      }
      let parent = 'hand' + S, p = base.clone();
      for (let k = 0; k < 3; k++) {
        const b = add(name + (k + 1) + S, parent, p.x, p.y, p.z);
        b.dir = dir.clone(); b.len = lens[k] * hs;
        parent = b.name;
        p = p.clone().addScaledVector(dir, lens[k] * hs);
      }
      byName[name + '3' + S].tip = p.clone();
    }

    // ---- leg
    add('thigh' + S, 'pelvis', s * hipX, hipY, 0.0);
    add('shin' + S, 'thigh' + S, s * (hipX + 0.006), kneeY, 0.008);
    add('foot' + S, 'shin' + S, s * (hipX + 0.008), ankleY, -0.012);
    add('toe' + S, 'foot' + S, s * (hipX + 0.016), 0.018, 0.108);
  }

  const metrics = {
    ankleY, kneeY, hipY, pelvisY, spine1Y, spine2Y, chestY, neckY, headY, shoulderY, shoulderX, hipX,
    thighLen: byName.thighL.pos.distanceTo(byName.shinL.pos),
    shinLen: byName.shinL.pos.distanceTo(byName.footL.pos),
    upperLen, foreLen,
    legLen: 0, armLen: upperLen + foreLen,
    crownY: headY - 0.04 + 0.222 * P.headSize,
  };
  metrics.legLen = metrics.thighLen + metrics.shinLen;
  return { bones, byName, metrics, proportions: { ...P } };
}

/** Instantiates THREE.Bone objects for a skeleton definition. */
export function createBones(def) {
  const list = [], map = {};
  for (const b of def.bones) {
    const bone = new THREE.Bone();
    bone.name = b.name;
    const parent = b.parent ? def.byName[b.parent] : null;
    if (parent) { bone.position.copy(b.pos).sub(parent.pos); map[b.parent].add(bone); }
    else bone.position.copy(b.pos);
    list.push(bone); map[b.name] = bone;
  }
  return { list, map, root: map.root };
}
