  /* ---------------------------------------------------------------- SKELETON
     Rest pose: standing, arms at the sides, facing +Z. +X is the character's left.
     J = a joint you can rotate; E = an end point (bone tip, no joint). Offsets are metres from the parent. */
  const defs = [];
  const J = (name, parent, x, y, z, r, side) => defs.push({ name, parent, p: [x, y, z], r, side: side || 0, end: false });
  const E = (name, parent, x, y, z, side) => defs.push({ name, parent, p: [x, y, z], r: 0, side: side || 0, end: true });

  // The hero: a young adult woman, about 1.68 m (the whole rig is drawn at RIG_SCALE; offsets below are before scaling).
  // Compared with the old generic rig: narrower shoulders, a wider pelvis, slimmer joints and a curve in the lower back.
  J('pelvis', null, 0, 0, 0, 0.055);
  J('spine1', 'pelvis', 0, 0.09, 0.012, 0.042);      // four back joints, lumbar curve forward
  J('spine2', 'spine1', 0, 0.11, 0.006, 0.04);
  J('spine3', 'spine2', 0, 0.11, -0.01, 0.04);
  J('spine4', 'spine3', 0, 0.11, -0.008, 0.04);
  J('neck', 'spine4', 0, 0.13, 0.012, 0.03);
  J('head', 'neck', 0, 0.09, 0.006, 0.036);
  E('headTop', 'head', 0, 0.2, 0);

  const FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  const TOE_LEN = [1, 0.85, 0.8, 0.72, 0.62];
  const SIDES = [['L', 1], ['R', -1]];
  for (const [S, s] of SIDES) {
    // Shoulder girdle: collar bone + shoulder each side (four shoulder joints in all).
    // Shoulder girdle, as in a real skeleton: the collar bone hinges at the breastbone (sternoclavicular joint); its
    // outer end meets the shoulder blade (acromioclavicular joint), which glides over the ribs and carries the
    // shoulder socket. Two end points draw the blade itself so you can see it slide on her back.
    J('clavicle' + S, 'spine4', s * 0.033, 0.075, 0.03, 0.027, s);
    J('scapula' + S, 'clavicle' + S, s * 0.12, 0.012, -0.02, 0.022, s);
    E('bladeTop' + S, 'scapula' + S, -s * 0.075, -0.005, -0.055, s);    // the blade's upper inner corner
    E('bladeTip' + S, 'scapula' + S, -s * 0.055, -0.15, -0.06, s);      // its lower point
    J('shoulder' + S, 'scapula' + S, s * 0.028, -0.012, -0.01, 0.04, s);
    J('elbow' + S, 'shoulder' + S, 0, -0.29, 0, 0.033, s);
    J('forearm' + S, 'elbow' + S, 0, -0.13, 0, 0.024, s);   // forearm twist: the radius rolling over the ulna turns the palm
    J('wrist' + S, 'forearm' + S, 0, -0.13, 0, 0.026, s);
    J('hand' + S, 'wrist' + S, 0, -0.045, 0, 0.022, s);
    for (const [n, z, k] of FINGERS) {
      J(n + '1' + S, 'hand' + S, 0, -0.045, z, 0.012, s);
      J(n + '2' + S, n + '1' + S, 0, -0.04 * k, 0, 0.011, s);
      J(n + '3' + S, n + '2' + S, 0, -0.026 * k, 0, 0.01, s);
      E(n + 'Tip' + S, n + '3' + S, 0, -0.02 * k, 0, s);
    }
    J('thumb1' + S, 'hand' + S, -s * 0.004, 0.012, 0.034, 0.013, s);
    J('thumb2' + S, 'thumb1' + S, 0, -0.026, 0.022, 0.012, s);
    J('thumb3' + S, 'thumb2' + S, 0, -0.024, 0.014, 0.011, s);
    E('thumbTip' + S, 'thumb3' + S, 0, -0.02, 0.008, s);

    // Pelvic girdle: pelvis side + hip socket each side (four hip joints in all).
    J('pelvisSide' + S, 'pelvis', s * 0.072, -0.015, 0, 0.035, s);
    J('hip' + S, 'pelvisSide' + S, s * 0.05, -0.065, 0, 0.046, s);
    J('knee' + S, 'hip' + S, -s * 0.012, -0.43, 0, 0.04, s);   // thighs angle in a little toward the knees
    J('ankle' + S, 'knee' + S, s * 0.004, -0.42, 0, 0.032, s);
    E('heel' + S, 'ankle' + S, 0, -0.05, -0.055, s);
    J('foot' + S, 'ankle' + S, 0, -0.05, 0.13, 0.025, s);   // ball of the foot
    for (let i = 0; i < 5; i++) {                              // toe 1 = big toe
      const k = TOE_LEN[i], t = 'toe' + (i + 1);
      J(t + 'a' + S, 'foot' + S, s * (-0.032 + i * 0.017), 0, 0.02, 0.011, s);
      J(t + 'b' + S, t + 'a' + S, 0, 0, 0.03 * k, 0.01, s);
      E(t + 'Tip' + S, t + 'b' + S, 0, 0, 0.022 * k, s);
    }
  }
  const SOLE = 0.025;   // distance from heel / ball-of-foot points down to the ground
  const JOINT_COUNT = defs.filter((d) => !d.end).length;

  const RIG_SCALE = 0.91;   // 1.85 m rest height -> about 1.68 m
  const rig = new T.Group();
  rig.scale.setScalar(RIG_SCALE);
  scene.add(rig);
  const nodes = {};
  const jointList = [];
  (function buildRig() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const jointMat = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 14, 10);
    const bone = new T.CylinderGeometry(0.55, 1, 1, 6);   // tapers toward the child joint
    const up = new T.Vector3(0, 1, 0);
    for (const d of defs) {
      const g = new T.Group();
      g.name = d.name;
      g.position.set(d.p[0], d.p[1], d.p[2]);
      const parent = d.parent ? nodes[d.parent] : rig;
      parent.add(g);
      nodes[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jointMat[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m);
        jointList.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3(d.p[0], d.p[1], d.p[2]), len = v.length();
        const pr = defs.find((q) => q.name === d.parent).r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        parent.add(b);
      }
    }
    // A block skull with a nose so facing direction reads at a glance.
    const skull = new T.Mesh(new T.BoxGeometry(0.17, 0.21, 0.2), boneMat);
    skull.position.set(0, 0.105, 0.012); skull.castShadow = true;
    const nose = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.05), jointMat['0']);
    nose.position.set(0, 0.075, 0.125);
    nodes.head.add(skull, nose);
  })();
  const solePoints = ['heelL', 'heelR', 'footL', 'footR', 'toe1TipL', 'toe1TipR'].map((n) => nodes[n]);

