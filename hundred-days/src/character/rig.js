/**
 * Mechanical skeleton.
 *
 * Builds a THREE.Bone hierarchy from DNA proportions. Every bone has an
 * identity rest rotation; the rest pose is "standing, arms hanging, palms
 * facing the thighs, character facing +Z, its left side on +X".
 *
 * Rotation conventions (raw Euler, order XYZ, degrees in authoring data):
 *   spine/neck/head  x+ bends forward, y+ turns toward the character's left, z- leans left
 *   upperArm_L       x- raises forward, z+ raises outward, y twists
 *   foreArm_L        x- flexes the elbow (0..-150)
 *   thigh_L          x- raises the knee forward, z+ abducts
 *   shin_L           x+ flexes the knee (0..150)
 *   foot_L           x- lifts the toes
 *   finger segs (L)  z- curls toward the palm
 *   jaw              x+ opens
 * Right-side joints mirror the left: authoring data for _R negates y and z.
 *
 * Collision proxies (capsules in bone space) and joint limits live here
 * because they are properties of the anatomy, not of any one animation.
 */
import * as THREE from 'three';

const D2R = Math.PI / 180;

/** Derive every length and girth from DNA. Units: metres. */
export function measure(dna) {
  const b = dna.body, H = b.height, k = b.build, fig = b.figure ?? 0.4; // figure: 0 square, 1 curved
  const girth = 0.84 + 0.42 * k;
  const wide = 0.88 + 0.3 * k, deep = 0.86 + 0.36 * k;
  const M = {
    H, girth, figure: fig,
    ankleH: 0.045 * H,
    shin: 0.215 * H * b.legs,
    thigh: 0.235 * H * b.legs,
    pelvisUp: 0.027 * H,
    spine1: 0.058 * H * b.torso,
    spine2: 0.068 * H * b.torso,
    chest: 0.075 * H * b.torso,
    chestTop: 0.07 * H * b.torso,
    neck: 0.054 * H,
    headH: 0.149 * H * b.head,
    shoulderX: H * b.shoulders * (0.0965 + 0.012 * k - 0.007 * (fig - 0.4)),
    upperArm: 0.162 * H * b.arms,
    foreArm: 0.140 * H * b.arms,
    palm: 0.052 * H * b.hands,
    finger: 0.051 * H * b.hands,
    hipX: 0.047 * H * b.hips * (0.92 + 0.18 * k),
    footLen: 0.112 * H,
    heel: 0.034 * H,
    // girths (radii)
    rUpperArm: 0.0225 * H * girth,
    rForeArm: 0.0175 * H * girth,
    rThigh: 0.034 * H * girth,
    rShin: 0.0235 * H * girth,
    chestW: H * (0.0865 - 0.012 * (fig - 0.4)) * (0.55 + 0.45 * b.shoulders) * wide,
    chestD: H * (0.058 - 0.003 * (fig - 0.4)) * deep,
    waistW: H * (0.0655 - 0.016 * (fig - 0.4)) * (0.84 + 0.42 * k),
    waistD: H * (0.0455 - 0.006 * (fig - 0.4)) * (0.86 + 0.38 * k),
    pelvisW: H * (0.0815 + 0.008 * (fig - 0.4)) * b.hips * (0.91 + 0.24 * k),
    pelvisD: 0.0545 * H * (0.9 + 0.28 * k),
    bust: 0.013 * H * Math.max(0, fig - 0.45) / 0.55,
    belly: 0.034 * H * (b.belly ?? 0),
    neckK: 0.86 + 0.3 * k - 0.1 * (fig - 0.4),
    handW: 0.043 * H * b.hands * (0.9 + 0.2 * k),
    headW: 0.0565 * H * b.head * dna.face.width,
    headD: 0.062 * H * b.head,
  };
  M.hipsY = M.ankleH + M.shin + M.thigh + M.pelvisUp;
  // bind-pose heights of the joints
  const Y = (M.Y = { hips: M.hipsY, hip: M.hipsY - M.pelvisUp, spine1: M.hipsY + M.pelvisUp + 0.012 * H });
  Y.spine2 = Y.spine1 + M.spine1; Y.chest = Y.spine2 + M.spine2; Y.waist = Y.spine2 - 0.006 * H;
  Y.neck = Y.chest + M.chest + M.chestTop * 0.82;
  Y.clav = Y.chest + M.chest + M.chestTop * 0.5; Y.shoulder = Y.clav - 0.008 * H;
  Y.knee = Y.hip - M.thigh; Y.ankle = M.ankleH;
  return M;
}

/**
 * Joint table: name -> [parent, offset(fn of M), limits {x:[min,max],y,z} in degrees for left/center].
 * Offsets are positions relative to the parent bone in rest pose.
 */
function jointTable(M) {
  const s = (v) => v; // readability
  const J = [];
  const add = (name, parent, off, lim) => J.push({ name, parent, off, lim });
  add('root', null, [0, 0, 0], null);
  add('hips', 'root', [0, M.hipsY, 0], { x: [-40, 40], y: [-45, 45], z: [-25, 25] });
  add('spine1', 'hips', [0, M.pelvisUp + 0.012 * M.H, -0.004 * M.H], { x: [-25, 40], y: [-30, 30], z: [-25, 25] });
  add('spine2', 'spine1', [0, M.spine1, 0.004 * M.H], { x: [-25, 40], y: [-30, 30], z: [-25, 25] });
  add('chest', 'spine2', [0, M.spine2, 0.002 * M.H], { x: [-20, 30], y: [-25, 25], z: [-20, 20] });
  add('neck', 'chest', [0, M.chest + M.chestTop * 0.82, -0.008 * M.H], { x: [-35, 40], y: [-55, 55], z: [-30, 30] });
  add('head', 'neck', [0, M.neck, 0.006 * M.H], { x: [-30, 35], y: [-45, 45], z: [-25, 25] });
  const hh = M.headH;
  add('jaw', 'head', [0, 0.18 * hh, 0.06 * hh], { x: [-2, 28], y: [-6, 6], z: [-4, 4] });
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    // Facial bone positions are placeholders; face.js lays them out on the sculpted face.
    const ex = 0.36 * M.headW * s(sx);
    add('eye_' + sd, 'head', [ex, 0.28 * hh, 0.8 * M.headD], { x: [-30, 30], y: [-35, 35], z: [0, 0] });
    add('lidU_' + sd, 'head', [ex, 0.28 * hh, 0.8 * M.headD], { x: [-60, 80], y: [0, 0], z: [-20, 20] });
    add('lidD_' + sd, 'head', [ex, 0.28 * hh, 0.8 * M.headD], { x: [-50, 40], y: [0, 0], z: [-20, 20] });
    add('brow_' + sd, 'head', [ex, 0.4 * hh, 0.85 * M.headD], { x: [-15, 15], y: [-10, 10], z: [-25, 25] });
  }
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    add('clav_' + sd, 'chest', [0.018 * M.H * sx, M.chest + M.chestTop * 0.5, -0.004 * M.H], { x: [-15, 15], y: [-20, 15], z: [-10, 30] });
    add('upperArm_' + sd, 'clav_' + sd, [(M.shoulderX - 0.018 * M.H) * sx, -0.008 * M.H, -0.004 * M.H], { x: [-175, 65], y: [-95, 95], z: [-40, 175] });
    add('foreArm_' + sd, 'upperArm_' + sd, [0, -M.upperArm, 0], { x: [-150, 0], y: [-85, 85], z: [-4, 4] });
    add('hand_' + sd, 'foreArm_' + sd, [0, -M.foreArm, 0], { x: [-35, 30], y: [-12, 12], z: [-75, 70] }); // z- flexes toward the palm
    // Fingers: index..pinky spread front-to-back along the palm edge (palm faces -X on the left hand).
    const fz = [0.36, 0.12, -0.12, -0.36];
    const fl = [0.98, 1.06, 1.0, 0.82];
    fz.forEach((z, i) => {
      const L = M.finger * fl[i];
      add(`f${i}a_${sd}`, 'hand_' + sd, [0, -M.palm, z * M.handW], { x: [-14, 14], y: [-8, 8], z: [-95, 12] });
      add(`f${i}b_${sd}`, `f${i}a_${sd}`, [0, -L * 0.42, 0], { x: [0, 0], y: [0, 0], z: [-105, 4] });
      add(`f${i}c_${sd}`, `f${i}b_${sd}`, [0, -L * 0.32, 0], { x: [0, 0], y: [0, 0], z: [-80, 4] });
    });
    // Thumb: base sits at the front of the palm, slightly inward.
    add('t0_' + sd, 'hand_' + sd, [-0.012 * M.H * sx * 0.5, -M.palm * 0.22, 0.46 * M.handW], { x: [-40, 50], y: [-30, 40], z: [-40, 30] });
    add('t1_' + sd, 't0_' + sd, [0, -M.finger * 0.42, 0.006 * M.H], { x: [-10, 60], y: [0, 0], z: [-40, 10] });
    add('t2_' + sd, 't1_' + sd, [0, -M.finger * 0.32, 0], { x: [-10, 70], y: [0, 0], z: [-20, 10] });
  }
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1;
    add('thigh_' + sd, 'hips', [M.hipX * sx, -M.pelvisUp, 0], { x: [-125, 40], y: [-40, 40], z: [-22, 65] });
    add('shin_' + sd, 'thigh_' + sd, [0, -M.thigh, 0], { x: [0, 150], y: [-6, 6], z: [-3, 3] });
    add('foot_' + sd, 'shin_' + sd, [0, -M.shin, 0], { x: [-30, 50], y: [-18, 18], z: [-20, 20] });
    add('toe_' + sd, 'foot_' + sd, [0, -M.ankleH * 0.78, M.footLen * 0.72], { x: [-45, 20], y: [0, 0], z: [0, 0] });
  }
  // Secondary garment bones: 8 columns around the waist, 2 segments each, spring driven.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2; // 0 = front (+Z), increasing toward the character's left
    const rx = M.pelvisW * 1.0, rz = M.pelvisD * 1.05;
    add(`sk${i}a`, 'hips', [Math.sin(a) * rx, -0.01 * M.H, Math.cos(a) * rz], { x: [-80, 80], y: [-10, 10], z: [-80, 80] });
    add(`sk${i}b`, `sk${i}a`, [0, -0.13 * M.H, 0], { x: [-60, 60], y: [-10, 10], z: [-60, 60] });
  }
  // Hanging things, moved by physics/secondary.js: two scarf tails, a bag at the hip, a cane.
  // tail 0 falls down the chest, tail 1 is thrown over the shoulder and down the back
  for (const [n, x, z] of [[0, 0.2, M.chestD * 0.7], [1, 0.42, -M.chestD * 0.75]]) {
    add(`sc${n}a`, 'chest', [x * M.waistW, M.chest + M.chestTop * 0.6, z], null);
    add(`sc${n}b`, `sc${n}a`, [0, -SCARF[n] * M.H, 0], null);
    add(`sc${n}c`, `sc${n}b`, [0, -SCARF[n] * M.H, 0], null);
  }
  add('bag', 'hips', [M.pelvisW * 0.8, 0.03 * M.H, -M.pelvisD * 0.9], null);
  // hair that swings a little behind the head (hair.js weights it from the ears down)
  add('hair', 'head', [0, 0.52 * hh, -0.1 * M.headD], null);
  add('cane', 'root', [-M.shoulderX * 1.15, M.H * 0.47, M.footLen * 0.8], null);
  return J;
}
/** Length of one segment of each scarf tail, in heights. */
export const SCARF = [0.058, 0.088];

/** Mirror authoring data: right-side joints negate y and z. */
export function isRight(name) { return name.endsWith('_R'); }
export function mirrorName(name) {
  if (name.endsWith('_L')) return name.slice(0, -2) + '_R';
  if (name.endsWith('_R')) return name.slice(0, -2) + '_L';
  return name;
}

export function buildSkeleton(dna) {
  const M = measure(dna);
  const table = jointTable(M);
  const bones = {};
  const list = [];
  const limits = {};
  for (const j of table) {
    const b = new THREE.Bone();
    b.name = j.name;
    b.position.fromArray(j.off);
    if (j.parent) bones[j.parent].add(b);
    bones[j.name] = b;
    list.push(b);
    if (j.lim) {
      const r = isRight(j.name);
      const L = {
        x: [j.lim.x[0] * D2R, j.lim.x[1] * D2R],
        y: r ? [-j.lim.y[1] * D2R, -j.lim.y[0] * D2R] : [j.lim.y[0] * D2R, j.lim.y[1] * D2R],
        z: r ? [-j.lim.z[1] * D2R, -j.lim.z[0] * D2R] : [j.lim.z[0] * D2R, j.lim.z[1] * D2R],
      };
      limits[j.name] = L;
    }
  }
  bones.root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  const index = {};
  list.forEach((b, i) => (index[b.name] = i));
  return { M, bones, list, skeleton, limits, index, restOffsets: Object.fromEntries(table.map((j) => [j.name, j.off.slice()])) };
}

/**
 * Collision proxies: capsules [bone, a, b, radius, group] in bone-local space.
 * Segments start a little past the parent joint so adjacent parts don't
 * register as penetrating at the joint itself (intentional mechanical overlap).
 */
export function buildProxies(M) {
  const P = [];
  const cap = (name, bone, a, b, r, group) => P.push({ name, bone, a: new THREE.Vector3(...a), b: new THREE.Vector3(...b), r, cloth: 0, group });
  // the torso ends just inside a hanging arm, so arms rest against the body instead of being held off it
  const arm = M.shoulderX - M.rUpperArm - 0.002 * M.H;
  const span = (w, r) => Math.max(0.01, Math.min(w, arm) - r);
  const pr = M.pelvisD * 0.95, pw = span(M.pelvisW, pr);
  cap('pelvis', 'hips', [-pw, -0.005 * M.H, 0], [pw, -0.005 * M.H, 0], pr, 'torso');
  cap('waist', 'spine1', [0, 0.01 * M.H, 0], [0, M.spine1 + M.spine2 * 0.5, 0], Math.min(M.waistW, M.waistD) * 1.05, 'torso');
  const cr = M.chestD * 0.98, cw = span(M.chestW, cr);
  cap('chest', 'chest', [-cw, M.chest * 0.55, 0.002 * M.H], [cw, M.chest * 0.55, 0.002 * M.H], cr, 'torso');
  cap('ribs', 'spine2', [0, M.spine2 * 0.3, 0.004 * M.H], [0, M.spine2 + M.chest * 0.2, 0.004 * M.H], M.chestD * 0.9, 'torso');
  cap('head', 'head', [0, 0.12 * M.headH, 0.15 * M.headD], [0, 0.5 * M.headH, 0], M.headW * 1.0, 'head');
  for (const sd of ['L', 'R']) {
    cap('upperArm_' + sd, 'upperArm_' + sd, [0, -M.upperArm * 0.3, 0], [0, -M.upperArm * 0.92, 0], M.rUpperArm, 'arm' + sd);
    cap('foreArm_' + sd, 'foreArm_' + sd, [0, -M.foreArm * 0.12, 0], [0, -M.foreArm * 0.92, 0], M.rForeArm, 'arm' + sd);
    cap('hand_' + sd, 'hand_' + sd, [0, -M.palm * 0.35, 0], [0, -M.palm - M.finger * 0.5, 0], M.handW * 0.42, 'arm' + sd);
    cap('thigh_' + sd, 'thigh_' + sd, [0, -M.thigh * 0.32, 0], [0, -M.thigh * 0.95, 0], M.rThigh, 'leg' + sd);
    cap('shin_' + sd, 'shin_' + sd, [0, -M.shin * 0.1, 0.002 * M.H], [0, -M.shin * 0.9, 0], M.rShin, 'leg' + sd);
    cap('foot_' + sd, 'foot_' + sd, [0, -M.ankleH * 0.6, -M.heel * 0.5], [0, -M.ankleH * 0.6, M.footLen * 0.7], M.ankleH * 0.42, 'leg' + sd);
  }
  return P;
}

/** Which proxy groups must never interpenetrate. */
export const COLLISION_PAIRS = [
  ['armL', 'torso'], ['armR', 'torso'], ['armL', 'head'], ['armR', 'head'],
  ['armL', 'armR'], ['armL', 'legL'], ['armR', 'legR'], ['armL', 'legR'], ['armR', 'legL'],
  ['legL', 'legR'],
];

export { D2R };
