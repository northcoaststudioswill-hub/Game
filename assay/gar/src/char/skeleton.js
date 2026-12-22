// The GAR humanoid skeleton. Bind pose is an A-pose with every bone's rest frame
// aligned to the world, so a pose is simply rotations relative to the bind pose:
//   x: pitch (negative swings a limb forward), y: yaw, z: roll / sideways.
// Character faces +z. Character's right side is -x.
import * as THREE from 'three';

const D2R = Math.PI / 180;

// Joint positions (bind pose, metres, model space) from a character's anatomy.
export function layout(def) {
  const H = def.height, b = def.build;
  const leg = b.leg ?? 1, torso = b.torso ?? 1, arm = b.arm ?? 1;
  const ankleY = 0.046 * H, shin = 0.243 * H * leg, thigh = 0.243 * H * leg;
  const kneeY = ankleY + shin, hipY = kneeY + thigh;
  const pelvisY = hipY + 0.022 * H;
  const t = 0.06 * H * torso;
  const sp1 = pelvisY + t, sp2 = sp1 + t, chest = sp2 + t * 1.15;
  const neck = chest + 0.088 * H * torso, head = neck + 0.042 * H * (b.neck ?? 1);
  const sw = (b.shoulders ?? 0.2) * H * 0.5 / 0.2 * 0.2; // half shoulder width
  // out of harness a shoulder is a slope, not a shelf: set a little lower and closer in than the frame plate is hung on
  const plain = def.gear?.plate === false, sw1 = plain ? sw * 0.94 : sw;
  const shY = neck - (plain ? 0.04 : 0.018) * H;
  const aA = (def.aPose ?? 50) * D2R;
  const ua = 0.17 * H * arm, fa = 0.146 * H * arm, hand = 0.06 * H * (b.hand ?? 1);
  const hipX = (b.hips ?? 0.095) * H * 0.5;
  const J = {};
  J.root = [0, 0, 0];
  J.pelvis = [0, pelvisY, 0];
  J.spine1 = [0, sp1, -0.004 * H];
  J.spine2 = [0, sp2, -0.006 * H];
  J.chest = [0, chest, -0.004 * H];
  J.neck = [0, neck, -0.01 * H];
  J.head = [0, head, -0.004 * H];
  J.jaw = [0, head + 0.004 * H, 0.012 * H];
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    J['clav' + s] = [k * 0.014 * H, shY - 0.006 * H, 0.012 * H];
    const sh = [k * sw1, shY, -0.008 * H];
    J['upper' + s] = sh;
    const dx = Math.sin(aA) * k, dy = -Math.cos(aA);
    const el = [sh[0] + dx * ua, sh[1] + dy * ua, sh[2] - 0.006 * H];
    J['fore' + s] = el;
    const wr = [el[0] + dx * fa, el[1] + dy * fa, el[2] + 0.012 * H];
    J['hand' + s] = wr;
    // fingers: four along the hand direction, thumb in front
    const hx = dx, hy = dy;
    const knuck = [wr[0] + hx * hand * 0.95, wr[1] + hy * hand * 0.95, wr[2]];
    // the first finger on the thumb's side, a gap between each and its neighbour, and a little fan to them: they were closer than they were thick
    const spread = [0.0262, 0.0088, -0.0086, -0.0252].map(v => v * H / 1.8 * (b.hand ?? 1)), fan = [0.05, 0.012, -0.022, -0.07], back = [0.03, 0, 0.012, 0.07];
    const flen = [0.95, 1.05, 1.0, 0.8];
    ['I', 'M', 'R', 'P'].forEach((f, i) => {
      // spread across the hand's width, which is the z axis in the A-pose
      const base = [knuck[0] - hx * hand * back[i], knuck[1] - hy * hand * back[i], knuck[2] + spread[i]];
      const seg = [0.0262, 0.0188, 0.0152].map(v => v * H / 1.8 * flen[i] * (b.hand ?? 1));
      let p = base;
      for (let n = 0; n < 3; n++) {
        J[`f${f}${n}${s}`] = p;
        p = [p[0] + hx * seg[n], p[1] + hy * seg[n], p[2] + fan[i] * seg[n]];
      }
      J[`f${f}tip${s}`] = p;
    });
    const th0 = [wr[0] + hx * hand * 0.25 - k * 0.004 * H, wr[1] + hy * hand * 0.25, wr[2] + 0.014 * H];
    J['fT0' + s] = th0;
    const tdir = [hx * 0.6 - k * 0.1, hy * 0.6, 0.75];
    const tl = Math.hypot(...tdir);
    const tseg = [0.022, 0.018, 0.015].map(v => v * H / 1.8 * (b.hand ?? 1));
    let p = th0;
    for (let n = 1; n < 3; n++) { p = [p[0] + tdir[0] / tl * tseg[n - 1], p[1] + tdir[1] / tl * tseg[n - 1], p[2] + tdir[2] / tl * tseg[n - 1]]; J[`fT${n}${s}`] = p; }
    J['fTtip' + s] = [p[0] + tdir[0] / tl * tseg[2], p[1] + tdir[1] / tl * tseg[2], p[2] + tdir[2] / tl * tseg[2]];
    // legs
    J['thigh' + s] = [k * hipX, hipY, 0];
    J['shin' + s] = [k * hipX * 0.96, kneeY, 0.006 * H];
    J['foot' + s] = [k * hipX * 0.94, ankleY, -0.006 * H];
    J['toe' + s] = [k * hipX * 0.97, 0.012 * H, 0.072 * H];
    J['toeTip' + s] = [k * hipX, 0.008 * H, 0.11 * H];
  }
  J.headTop = [0, H, 0];
  return J;
}

// Parent of each bone. End points (tips) are positions only, not bones.
export const PARENT = {
  root: null, pelvis: 'root', spine1: 'pelvis', spine2: 'spine1', chest: 'spine2', neck: 'chest', head: 'neck', jaw: 'head',
};
for (const s of ['R', 'L']) {
  Object.assign(PARENT, {
    ['clav' + s]: 'chest', ['upper' + s]: 'clav' + s, ['fore' + s]: 'upper' + s, ['hand' + s]: 'fore' + s,
    ['thigh' + s]: 'pelvis', ['shin' + s]: 'thigh' + s, ['foot' + s]: 'shin' + s, ['toe' + s]: 'foot' + s,
    ['fT0' + s]: 'hand' + s, ['fT1' + s]: 'fT0' + s, ['fT2' + s]: 'fT1' + s,
  });
  for (const f of ['I', 'M', 'R', 'P']) {
    PARENT[`f${f}0${s}`] = 'hand' + s; PARENT[`f${f}1${s}`] = `f${f}0${s}`; PARENT[`f${f}2${s}`] = `f${f}1${s}`;
  }
}
export const BONES = Object.keys(PARENT);

// The far end of each bone, for weights and drawing.
export function tipOf(name, J) {
  const m = name.match(/^f([IMRPT])(\d)([RL])$/);
  if (m) { const n = +m[2] + 1; return J[`f${m[1]}${n < 3 ? n : 'tip'}${m[3]}`]; }
  const s = name.slice(-1);
  const map = {
    pelvis: 'spine1', spine1: 'spine2', spine2: 'chest', chest: 'neck', neck: 'head', head: 'headTop', root: 'pelvis',
    jaw: null,
  };
  if (name in map) return map[name] ? J[map[name]] : [J.jaw[0], J.jaw[1] - 0.05, J.jaw[2] + 0.07];
  const base = name.slice(0, -1);
  const next = { clav: 'upper', upper: 'fore', fore: 'hand', thigh: 'shin', shin: 'foot', foot: 'toe', toe: 'toeTip' }[base];
  if (next) return J[next + s];
  if (base === 'hand') return J['fM0' + s];
  return J[name];
}

export function buildSkeleton(J) {
  const bones = {}, list = [];
  for (const name of BONES) {
    const b = new THREE.Bone(); b.name = name;
    const p = J[name], pp = PARENT[name] ? J[PARENT[name]] : [0, 0, 0];
    b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
    bones[name] = b; list.push(b);
    if (PARENT[name]) bones[PARENT[name]].add(b);
  }
  bones.root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  return { bones, list, skeleton, index: Object.fromEntries(list.map((b, i) => [b.name, i])) };
}

// Sockets: attachment points that follow a bone with an offset.
export function socket(bones, bone, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...pos); g.rotation.set(...rot.map(v => v * D2R));
  bones[bone].add(g);
  return g;
}
