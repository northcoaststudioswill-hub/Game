/* RIG: skeletons. A humanoid rig for any body type (woman, man, child, elder, or your own numbers), built as joints
   and bones any number of times: each character gets its own. Rest pose: standing, arms at the sides, facing +Z;
   +X is the character's left. J = a joint you can rotate, E = an end point (bone tip). Offsets in metres from the parent.

     gb.rig.humanoid(body)          -> { defs, scale, K, W, R, body }   the joint list for a body (see BODIES)
     gb.rig.build(spec, colors)     -> { rig, nodes, jointList, solePoints }   a skeleton in the scene */
GB.module('rig', { needs: ['render'] }, (gb) => {
  const { scene } = gb.render;
  // Every body keeps the same leg chain, so all the animation lines up; proportions come from the torso, head, arms
  // and widths, then the whole rig is scaled to the height.
  const BODIES = {
    woman: { height: 1.68, build: 0.45, shoulder: 0.148, clavX: 0.033, pelvisSide: 0.072, hipX: 0.05, thighIn: 0.012, jointK: 1, headK: 1, spineK: 1, armK: 1, lumbar: 1, stoop: 0, movement: 'normal' },
    man: { height: 1.8, build: 0.55, shoulder: 0.172, clavX: 0.036, pelvisSide: 0.058, hipX: 0.046, thighIn: 0.004, jointK: 1.12, headK: 1, spineK: 1.04, armK: 1.04, lumbar: 0.5, stoop: 0, movement: 'normal' },
    child: { height: 1.2, build: 0.4, shoulder: 0.13, clavX: 0.03, pelvisSide: 0.062, hipX: 0.045, thighIn: 0.006, jointK: 0.95, headK: 1.38, spineK: 1.16, armK: 0.9, lumbar: 1.2, stoop: 0, movement: 'nimble' },
    elder: { height: 1.65, build: 0.55, shoulder: 0.152, clavX: 0.034, pelvisSide: 0.066, hipX: 0.048, thighIn: 0.008, jointK: 1.05, headK: 1, spineK: 0.98, armK: 1, lumbar: 0.3, stoop: 1, movement: 'heavy' }
  };
  const COLORS = { spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 };
  const FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  const TOE_LEN = [1, 0.85, 0.8, 0.72, 0.62];
  const SIDES = [['L', 1], ['R', -1]];
  const SOLE = 0.025;   // from the heel and ball-of-foot points down to the ground

  // A body from a config ({ body: 'man', height, build, ... }): the named body with the overrides on top.
  function body(cfg) {
    cfg = cfg || {};
    const B = Object.assign({}, BODIES[cfg.body] || BODIES.woman, cfg, { body: BODIES[cfg.body] ? cfg.body : 'woman' });
    B.colors = Object.assign({}, COLORS, cfg.colors || {});
    return B;
  }
  function humanoid(cfg) {
    const H = body(cfg);
    const K = H.height / 1.68, W = 0.92 + 0.16 * H.build, R = H.jointK * (0.9 + 0.2 * H.build);
    const defs = [];
    const J = (name, parent, x, y, z, r, side) => defs.push({ name, parent, p: [x, y, z], r: r * R, side: side || 0, end: false });
    const E = (name, parent, x, y, z, side) => defs.push({ name, parent, p: [x, y, z], r: 0, side: side || 0, end: true });
    const sK = H.spineK, lum = H.lumbar, stoop = H.stoop, hK = H.headK, aK = H.armK;
    J('pelvis', null, 0, 0, 0, 0.055);
    J('spine1', 'pelvis', 0, 0.09 * sK, 0.012 * lum, 0.042);
    J('spine2', 'spine1', 0, 0.11 * sK, 0.006 * lum, 0.04);
    J('spine3', 'spine2', 0, 0.11 * sK, -0.01 * lum + 0.03 * stoop, 0.04);
    J('spine4', 'spine3', 0, 0.11 * sK, -0.008 * lum + 0.045 * stoop, 0.04);
    J('neck', 'spine4', 0, 0.13 * sK, 0.012 + 0.05 * stoop, 0.03);
    J('head', 'neck', 0, 0.09, 0.006 + 0.02 * stoop, 0.036 * hK);
    E('headTop', 'head', 0, 0.2 * hK, 0);
    for (const [S, s] of SIDES) {
      // The shoulder girdle as in a real skeleton: the collar bone hinges at the breastbone; its outer end meets the
      // shoulder blade, which glides over the ribs and carries the socket. Two end points draw the blade itself.
      J('clavicle' + S, 'spine4', s * H.clavX * W, 0.075 * sK, 0.03, 0.027, s);
      J('scapula' + S, 'clavicle' + S, s * H.shoulder * 0.81 * W, 0.012, -0.02, 0.022, s);
      E('bladeTop' + S, 'scapula' + S, -s * 0.075, -0.005, -0.055, s);
      E('bladeTip' + S, 'scapula' + S, -s * 0.055, -0.15, -0.06, s);
      J('shoulder' + S, 'scapula' + S, s * H.shoulder * 0.19 * W, -0.012, -0.01, 0.04, s);
      J('elbow' + S, 'shoulder' + S, 0, -0.29 * aK, 0, 0.033, s);
      J('forearm' + S, 'elbow' + S, 0, -0.13 * aK, 0, 0.024, s);   // forearm twist: the radius rolling over the ulna turns the palm
      J('wrist' + S, 'forearm' + S, 0, -0.13 * aK, 0, 0.026, s);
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
      J('pelvisSide' + S, 'pelvis', s * H.pelvisSide * W, -0.015, 0, 0.035, s);
      J('hip' + S, 'pelvisSide' + S, s * H.hipX * W, -0.065, 0, 0.046, s);
      J('knee' + S, 'hip' + S, -s * H.thighIn, -0.43, 0, 0.04, s);   // thighs angle in a little toward the knees
      J('ankle' + S, 'knee' + S, s * H.thighIn / 3, -0.42, 0, 0.032, s);
      E('heel' + S, 'ankle' + S, 0, -0.05, -0.055, s);
      J('foot' + S, 'ankle' + S, 0, -0.05, 0.13, 0.025, s);   // ball of the foot
      for (let i = 0; i < 5; i++) {                              // toe 1 = big toe
        const k = TOE_LEN[i], t = 'toe' + (i + 1);
        J(t + 'a' + S, 'foot' + S, s * (-0.032 + i * 0.017), 0, 0.02, 0.011, s);
        J(t + 'b' + S, t + 'a' + S, 0, 0, 0.03 * k, 0.01, s);
        E(t + 'Tip' + S, t + 'b' + S, 0, 0, 0.022 * k, s);
      }
    }
    // Rest height: the pelvis stands 1.0 up (the leg chain), plus the spine, neck, head and skull above it.
    const scale = H.height / (1.0 + ['spine1', 'spine2', 'spine3', 'spine4', 'neck', 'head', 'headTop'].reduce((h, n) => h + defs.find((d) => d.name === n).p[1], 0));
    return { defs, scale, K, W, R, body: H, headK: hK, joints: defs.filter((d) => !d.end).length };
  }

  // A skeleton in the scene: joints as balls in the side colours, bones that taper toward the child joint, a block skull.
  const ball = new T.SphereGeometry(1, 14, 10), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
  ball.userData.shared = boneGeo.userData.shared = true;
  function build(spec, colors) {
    colors = Object.assign({}, COLORS, colors || spec.body.colors || {});
    const rig = new T.Group();
    rig.scale.setScalar(spec.scale);
    scene.add(rig);
    const nodes = {}, jointList = [], byName = {};
    for (const d of spec.defs) byName[d.name] = d;
    const boneMat = new T.MeshStandardMaterial({ color: colors.bone, roughness: 0.55 });
    const jointMat = { '0': new T.MeshStandardMaterial({ color: colors.spine, roughness: 0.45 }), '1': new T.MeshStandardMaterial({ color: colors.left, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: colors.right, roughness: 0.45 }) };
    const up = new T.Vector3(0, 1, 0);
    for (const d of spec.defs) {
      const g = new T.Group();
      g.name = d.name;
      g.position.set(d.p[0], d.p[1], d.p[2]);
      const parent = d.parent ? nodes[d.parent] : rig;
      parent.add(g);
      nodes[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jointMat[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); jointList.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3(d.p[0], d.p[1], d.p[2]), len = v.length();
        g.userData.restP = v.clone();   // the rest offset, so a limb can stretch
        const pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(boneGeo, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        parent.add(b);
        g.userData.bone = b;
      }
    }
    if (nodes.head) {   // a block skull with a nose, so the facing reads at a glance
      const hK = spec.headK || 1;
      const skull = new T.Mesh(new T.BoxGeometry(0.17 * hK, 0.21 * hK, 0.2 * hK), new T.MeshStandardMaterial({ color: colors.skull, roughness: 0.55 }));
      skull.position.set(0, 0.105 * hK, 0.012); skull.castShadow = true;
      const nose = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.05), jointMat['0']);
      nose.position.set(0, 0.075 * hK, 0.125 * hK);
      nodes.head.add(skull, nose);
    }
    const solePoints = ['heelL', 'heelR', 'footL', 'footR', 'toe1TipL', 'toe1TipR'].map((n) => nodes[n]).filter(Boolean);
    return { rig, nodes, jointList, solePoints, colors };
  }
  return { BODIES, COLORS, FINGERS, SIDES, SOLE, body, humanoid, build };
});
