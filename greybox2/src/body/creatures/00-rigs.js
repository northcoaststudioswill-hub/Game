/* CREATURES: four-legged, bird and snake bodies as characters (from greybox v22's creatures.js and creatures module):
   the Shiba, the rat, the giant flying ocelot, the giant spider, the eagle and the snake. Each is a character like the
   hero (a brain drives it, players can be one, the builder makes them) with its own skeleton, its own movement
   (walking, galloping, jumping, swimming, flying, walking up walls) and its own animation.

     gb.character.make({ body: { species: 'shiba', size: 1, colors } })    or a cast design with species

   Rigs: standing on all fours, facing +Z, Y up, +X the creature's left; J = a joint, E = an end point; offsets written
   at house-pet size and multiplied by the rig's scale. */
GB.module('creatures', { needs: ['character', 'motion', 'rig', 'level', 'sound', 'render', 'camera', 'ui'] }, (gb) => {
  const { SIDES } = gb.rig;
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, footstep } = gb.sound;
  function make(scale, fn) {
    const defs = [];
    const add = (end) => (group, name, parent, x, y, z, r, side) =>
      defs.push({ group, name, parent, p: [x * scale, y * scale, z * scale], r: (r || 0) * scale, side: side || 0, end });
    fn(add(false), add(true));
    return defs;
  }
  const TOE_X = [-0.024, -0.008, 0.008, 0.024];

  /* ------------------------------------------------------------ Shiba Inu: 72 joints, about 40 cm at the shoulder */
  const shiba = make(1, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and neck', TL = 'Tail', F = 'Front leg', R = 'Hind leg';
    J(B, 'pelvis', null, 0, 0.40, -0.17, 0.026);
    J(B, 'spine1', 'pelvis', 0, 0.01, 0.085, 0.022);
    J(B, 'spine2', 'spine1', 0, 0.005, 0.085, 0.022);
    J(B, 'spine3', 'spine2', 0, 0, 0.085, 0.022);
    J(B, 'spine4', 'spine3', 0, -0.005, 0.085, 0.024);

    J(H, 'neck1', 'spine4', 0, 0.04, 0.06, 0.02);
    J(H, 'neck2', 'neck1', 0, 0.07, 0.05, 0.019);
    J(H, 'head', 'neck2', 0, 0.06, 0.04, 0.022);
    E(H, 'nose', 'head', 0, -0.02, 0.10);
    J(H, 'jaw', 'head', 0, -0.035, 0.02, 0.012);
    E(H, 'chin', 'jaw', 0, -0.01, 0.07);

    // The curled tail: five joints rolling up and forward over the back.
    J(TL, 'tail1', 'pelvis', 0, 0.03, -0.05, 0.015);
    J(TL, 'tail2', 'tail1', 0, 0.06, -0.03, 0.014);
    J(TL, 'tail3', 'tail2', 0, 0.06, 0.01, 0.013);
    J(TL, 'tail4', 'tail3', 0, 0.04, 0.045, 0.012);
    J(TL, 'tail5', 'tail4', 0, 0, 0.05, 0.011);
    E(TL, 'tailTip', 'tail5', 0, -0.03, 0.03);

    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.04, 0.05, -0.01, 0.01, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.005, 0.035, 0.005, 0.008, s);
      E(H, 'earTip' + S, 'ear2' + S, 0, 0.03, 0.005, 0, s);

      J(F, 'scapula' + S, 'spine4', s * 0.05, 0.02, 0, 0.018, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.01, -0.10, 0.05, 0.02, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.10, -0.06, 0.018, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.14, 0.01, 0.015, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.05, 0.015, 0.013, s);
      J(F, 'dewclaw' + S, 'wrist' + S, -s * 0.014, -0.02, 0.004, 0.006, s);
      E(F, 'dewclawTip' + S, 'dewclaw' + S, -s * 0.004, -0.014, 0.004, 0, s);
      TOE_X.forEach((x, i) => {
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x, -0.012, 0.02, 0.007, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.008, 0.02, 0.006, s);
        E(F, t + 'Tip' + S, t + 'b' + S, 0, -0.004, 0.012, 0, s);
      });

      J(R, 'pelvisSide' + S, 'pelvis', s * 0.04, -0.01, 0, 0.016, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.02, -0.04, -0.01, 0.022, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.12, 0.07, 0.019, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.11, -0.10, 0.015, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.09, 0.02, 0.013, s);
      TOE_X.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x, -0.012, 0.02, 0.007, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.008, 0.02, 0.006, s);
        E(R, t + 'Tip' + S, t + 'b' + S, 0, -0.004, 0.012, 0, s);
      });
    }
  });

  /* ------------------------------------------------------------ Giant flying ocelot: 121 joints
     A cat skeleton at 4.5x, plus a pair of bat-style wings rooted on the back above the shoulders.
     Wings are spread in the rest pose. */
  const ocelot = make(4.5, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and neck', TL = 'Tail', F = 'Front leg', R = 'Hind leg', W = 'Wing';
    J(B, 'pelvis', null, 0, 0.44, -0.28, 0.027);
    const up = [0.01, 0.01, 0, -0.005, -0.01];
    for (let i = 1; i <= 5; i++) J(B, 'spine' + i, i === 1 ? 'pelvis' : 'spine' + (i - 1), 0, up[i - 1], 0.085, 0.023);

    J(H, 'neck1', 'spine5', 0, 0.03, 0.06, 0.021);
    J(H, 'neck2', 'neck1', 0, 0.045, 0.05, 0.02);
    J(H, 'neck3', 'neck2', 0, 0.045, 0.04, 0.019);
    J(H, 'head', 'neck3', 0, 0.04, 0.035, 0.023);
    E(H, 'nose', 'head', 0, -0.015, 0.085);
    J(H, 'jaw', 'head', 0, -0.035, 0.015, 0.012);
    E(H, 'chin', 'jaw', 0, -0.008, 0.06);

    // Long counterweight tail: eight joints, drooping then lifting at the tip.
    const tail = [[0, -0.07], [-0.03, -0.07], [-0.04, -0.065], [-0.04, -0.06], [-0.02, -0.07], [0, -0.075], [0.025, -0.07], [0.04, -0.06]];
    tail.forEach((o, i) => J(TL, 'tail' + (i + 1), i === 0 ? 'pelvis' : 'tail' + i, 0, o[0], o[1], 0.016 - i * 0.001));
    E(TL, 'tailTip', 'tail8', 0, 0.04, -0.04);

    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.04, 0.045, -0.015, 0.01, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.008, 0.03, 0, 0.008, s);
      E(H, 'earTip' + S, 'ear2' + S, 0, 0.02, 0, 0, s);

      J(F, 'scapula' + S, 'spine5', s * 0.055, 0.015, 0, 0.019, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.01, -0.11, 0.05, 0.021, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.11, -0.065, 0.019, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.15, 0.01, 0.016, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.055, 0.02, 0.015, s);
      J(F, 'dewclaw' + S, 'wrist' + S, -s * 0.016, -0.02, 0.006, 0.006, s);
      E(F, 'dewclawTip' + S, 'dewclaw' + S, -s * 0.004, -0.014, 0.008, 0, s);
      TOE_X.forEach((x, i) => {                      // third joint per toe is the retractable claw
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x * 1.15, -0.013, 0.022, 0.008, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.01, 0.02, 0.007, s);
        J(F, t + 'claw' + S, t + 'b' + S, 0, -0.002, 0.014, 0.005, s);
        E(F, t + 'Tip' + S, t + 'claw' + S, 0, -0.008, 0.012, 0, s);
      });

      J(R, 'pelvisSide' + S, 'pelvis', s * 0.045, -0.01, 0, 0.017, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.02, -0.04, -0.01, 0.023, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.14, 0.085, 0.02, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.13, -0.11, 0.016, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.085, 0.02, 0.015, s);
      TOE_X.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x * 1.15, -0.013, 0.022, 0.008, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.01, 0.02, 0.007, s);
        J(R, t + 'claw' + S, t + 'b' + S, 0, -0.002, 0.014, 0.005, s);
        E(R, t + 'Tip' + S, t + 'claw' + S, 0, -0.008, 0.012, 0, s);
      });

      // Wing: a second arm. Base, shoulder, elbow, wrist, a thumb claw and three long membrane fingers.
      J(W, 'wingBase' + S, 'spine4', s * 0.05, 0.05, 0, 0.018, s);
      J(W, 'wingShoulder' + S, 'wingBase' + S, s * 0.06, 0.04, -0.01, 0.02, s);
      const k = 0.55;   // wing size relative to a bat-proportioned wing
      J(W, 'wingElbow' + S, 'wingShoulder' + S, s * 0.30 * k, 0.10 * k, -0.06 * k, 0.017, s);
      J(W, 'wingWrist' + S, 'wingElbow' + S, s * 0.32 * k, -0.04 * k, 0.10 * k, 0.015, s);
      J(W, 'wingThumb' + S, 'wingWrist' + S, s * 0.03, 0, 0.06, 0.008, s);
      E(W, 'wingThumbTip' + S, 'wingThumb' + S, s * 0.01, -0.01, 0.04, 0, s);
      const fingers = [
        [[0.30, 0, 0.02], [0.26, -0.02, -0.03], [0.20, -0.03, -0.05], [0.12, -0.02, -0.04]],
        [[0.22, -0.01, -0.14], [0.20, -0.02, -0.14], [0.15, -0.02, -0.12], [0.08, -0.01, -0.08]],
        [[0.08, -0.01, -0.22], [0.05, -0.02, -0.20], [0.03, -0.02, -0.15], [0.01, -0.01, -0.10]]
      ];
      fingers.forEach((f, i) => {
        const n = 'wingF' + (i + 1);
        J(W, n + 'a' + S, 'wingWrist' + S, s * f[0][0] * k, f[0][1] * k, f[0][2] * k, 0.011, s);
        J(W, n + 'b' + S, n + 'a' + S, s * f[1][0] * k, f[1][1] * k, f[1][2] * k, 0.01, s);
        J(W, n + 'c' + S, n + 'b' + S, s * f[2][0] * k, f[2][1] * k, f[2][2] * k, 0.009, s);
        E(W, n + 'Tip' + S, n + 'c' + S, s * f[3][0] * k, f[3][1] * k, f[3][2] * k, 0, s);
      });
    }
  });


  /* ------------------------------------------------------------ Giant spider: 65 joints, about 1 m at the body, 4 m across the legs
     Eight legs of six joints each (coxa, femur, patella, tibia, metatarsus, tarsus), two fangs, two four-joint palps. */
  const SPIDER_ANG = [55, 22, -18, -50];   // leg 1 points forward and out, leg 4 back and out (degrees from the side)
  const SPIDER_K = [1.15, 1.0, 1.0, 1.15];  // front and back legs are longer
  const spider = make(1, (J, E) => {
    const B = 'Body', F = 'Fangs and palps', G = 'Legs';
    J(B, 'cephalothorax', null, 0, 0.9, 0.1, 0.13);
    J(B, 'pedicel', 'cephalothorax', 0, 0, -0.3, 0.06);
    J(B, 'abdomen1', 'pedicel', 0, 0.06, -0.22, 0.11);
    J(B, 'abdomen2', 'abdomen1', 0, 0.04, -0.38, 0.13);
    J(B, 'spinnerets', 'abdomen2', 0, -0.06, -0.34, 0.05);
    E(B, 'abdomenTip', 'spinnerets', 0, -0.03, -0.08);
    for (const [S, s] of SIDES) {
      J(F, 'chelicera' + S, 'cephalothorax', s * 0.06, -0.05, 0.26, 0.045, s);
      J(F, 'fang' + S, 'chelicera' + S, 0, -0.12, 0.05, 0.03, s);
      E(F, 'fangTip' + S, 'fang' + S, -s * 0.01, -0.07, -0.03, s);
      J(F, 'palp1' + S, 'cephalothorax', s * 0.11, -0.04, 0.22, 0.035, s);
      J(F, 'palp2' + S, 'palp1' + S, s * 0.1, 0.08, 0.12, 0.03, s);
      J(F, 'palp3' + S, 'palp2' + S, s * 0.04, -0.06, 0.12, 0.028, s);
      J(F, 'palp4' + S, 'palp3' + S, 0, -0.12, 0.06, 0.025, s);
      E(F, 'palpTip' + S, 'palp4' + S, 0, -0.08, 0.03, s);
      for (let i = 1; i <= 4; i++) {
        const a = SPIDER_ANG[i - 1] * Math.PI / 180, dx = s * Math.cos(a), dz = Math.sin(a), k = SPIDER_K[i - 1];
        const L = (n) => 'leg' + i + n + S;
        J(G, L('Coxa'), 'cephalothorax', s * 0.11, -0.03, 0.14 - (i - 1) * 0.1, 0.05, s);
        J(G, L('Femur'), L('Coxa'), dx * 0.12, -0.02, dz * 0.12, 0.045, s);
        J(G, L('Patella'), L('Femur'), dx * 0.55 * k, 0.45, dz * 0.55 * k, 0.04, s);
        J(G, L('Tibia'), L('Patella'), dx * 0.18 * k, 0.02, dz * 0.18 * k, 0.035, s);
        J(G, L('Metatarsus'), L('Tibia'), dx * 0.42 * k, -0.6, dz * 0.42 * k, 0.03, s);
        J(G, L('Tarsus'), L('Metatarsus'), dx * 0.22 * k, -0.55, dz * 0.22 * k, 0.025, s);
        E(G, L('Tip'), L('Tarsus'), dx * 0.14 * k, -0.2, dz * 0.14 * k, s);
      }
    }
  });

  /* ------------------------------------------------------------ Giant beetle: six legs that step onto the real ground
     Thorax, abdomen, head with mandibles and two-joint antennae; each leg is coxa, femur, tibia and foot, laid straight out
     to the side at rest (the pose reaches each foot to the ground with two-bone IK, so the rest pose is only a start). */
  const BEETLE_LEG = [[0.16, 0.1, 0.34, 0.42], [0.0, 0.1, 0.4, 0.5], [-0.15, 0.1, 0.44, 0.56]];   // hip z, coxa, femur, tibia
  const beetle = make(1, (J, E) => {
    const B = 'Body', H = 'Head', G = 'Legs';
    J(B, 'thorax', null, 0, 0.34, 0, 0.1);
    J(B, 'abdomen', 'thorax', 0, 0.03, -0.24, 0.1);
    E(B, 'abdomenTip', 'abdomen', 0, -0.04, -0.5);
    J(H, 'head', 'thorax', 0, 0.02, 0.26, 0.07);
    for (const [S, s] of SIDES) {
      J(H, 'mandible' + S, 'head', s * 0.06, -0.04, 0.1, 0.025, s);
      E(H, 'mandibleTip' + S, 'mandible' + S, -s * 0.04, 0, 0.1, s);
      J(H, 'antenna1' + S, 'head', s * 0.05, 0.05, 0.08, 0.02, s);
      J(H, 'antenna2' + S, 'antenna1' + S, s * 0.08, 0.14, 0.16, 0.015, s);
      E(H, 'antennaTip' + S, 'antenna2' + S, s * 0.06, 0.02, 0.2, s);
      BEETLE_LEG.forEach((q, i) => {
        const L = (n) => 'leg' + (i + 1) + n + S;
        J(G, L('Coxa'), 'thorax', s * 0.12, -0.04, q[0], 0.04, s);
        J(G, L('Femur'), L('Coxa'), s * q[1], 0, 0, 0.035, s);
        J(G, L('Tibia'), L('Femur'), s * q[2], 0, 0, 0.028, s);
        E(G, L('Tip'), L('Tibia'), s * q[3], 0, 0, s);
      });
    }
  });

  /* ------------------------------------------------------------ Eagle: 76 joints, built at 1.6x a golden eagle (about 3 m wingspan)
     Five neck joints, a fanned tail, wings with an alula, five primary and four secondary feathers, and taloned feet. */
  const eagle = make(1.6, (J, E) => {
    const B = 'Body and tail', H = 'Neck and head', W = 'Wing', L = 'Leg and talons';
    J(B, 'pelvis', null, 0, 0.42, -0.05, 0.03);
    J(B, 'spine1', 'pelvis', 0, 0.03, 0.08, 0.028);
    J(B, 'spine2', 'spine1', 0, 0.04, 0.08, 0.028);
    J(B, 'spine3', 'spine2', 0, 0.05, 0.06, 0.03);
    const neck = [[0.05, 0.03], [0.05, 0.02], [0.05, 0.01], [0.04, 0.02], [0.03, 0.03]];
    neck.forEach((o, i) => J(H, 'neck' + (i + 1), i ? 'neck' + i : 'spine3', 0, o[0], o[1], 0.022 - i * 0.001));
    J(H, 'head', 'neck5', 0, 0.02, 0.03, 0.026);
    E(H, 'beakTip', 'head', 0, -0.03, 0.1);
    J(H, 'beakLower', 'head', 0, -0.03, 0.03, 0.012);
    E(H, 'beakLowerTip', 'beakLower', 0, -0.005, 0.06);
    J(B, 'tail1', 'pelvis', 0, 0.01, -0.08, 0.022);
    J(B, 'tail2', 'tail1', 0, -0.01, -0.06, 0.02);
    for (let i = 1; i <= 5; i++) {
      const x = (i - 3) * 0.035, sd = Math.sign(x);
      J(B, 'tailFeather' + i, 'tail2', x * 0.4, 0, -0.02, 0.01, sd);
      E(B, 'tailFeatherTip' + i, 'tailFeather' + i, x * 1.6, -0.01, -0.22, sd);
    }
    for (const [S, s] of SIDES) {
      J(W, 'wingShoulder' + S, 'spine3', s * 0.07, 0.03, 0, 0.026, s);
      J(W, 'wingElbow' + S, 'wingShoulder' + S, s * 0.26, 0, -0.04, 0.022, s);
      J(W, 'wingWrist' + S, 'wingElbow' + S, s * 0.27, 0, 0.03, 0.018, s);
      J(W, 'wingHand' + S, 'wingWrist' + S, s * 0.12, 0, 0, 0.015, s);
      E(W, 'wingTip' + S, 'wingHand' + S, s * 0.14, 0, -0.02, s);
      J(W, 'alula' + S, 'wingWrist' + S, s * 0.02, 0.01, 0.02, 0.008, s);
      E(W, 'alulaTip' + S, 'alula' + S, s * 0.06, 0, 0.03, s);
      for (let i = 1; i <= 5; i++) {
        J(W, 'primary' + i + S, 'wingHand' + S, s * 0.02 * i, 0, -0.01, 0.009, s);
        E(W, 'primaryTip' + i + S, 'primary' + i + S, s * (0.3 - i * 0.035), 0, -0.06 - i * 0.055, s);
      }
      for (let i = 1; i <= 4; i++) {
        J(W, 'secondary' + i + S, 'wingElbow' + S, s * (0.05 + i * 0.05), 0, -0.01, 0.009, s);
        E(W, 'secondaryTip' + i + S, 'secondary' + i + S, s * 0.01, 0, -0.24, s);
      }
      J(L, 'hip' + S, 'pelvis', s * 0.06, -0.02, 0.02, 0.025, s);
      J(L, 'knee' + S, 'hip' + S, 0, -0.1, 0.06, 0.022, s);
      J(L, 'ankle' + S, 'knee' + S, 0, -0.13, -0.05, 0.018, s);
      J(L, 'foot' + S, 'ankle' + S, 0, -0.13, 0.03, 0.016, s);
      [-0.45, 0, 0.45].forEach((a, i) => {
        const dx = s * Math.sin(a), dz = Math.cos(a), n = 'toe' + (i + 1);
        J(L, n + 'a' + S, 'foot' + S, dx * 0.02, -0.01, dz * 0.02, 0.01, s);
        J(L, n + 'b' + S, n + 'a' + S, dx * 0.04, -0.005, dz * 0.04, 0.009, s);
        J(L, n + 'c' + S, n + 'b' + S, dx * 0.03, -0.005, dz * 0.03, 0.008, s);
        E(L, n + 'Talon' + S, n + 'c' + S, dx * 0.02, -0.02, dz * 0.02, s);
      });
      J(L, 'halluxA' + S, 'foot' + S, 0, -0.01, -0.02, 0.01, s);
      J(L, 'halluxB' + S, 'halluxA' + S, 0, -0.005, -0.035, 0.009, s);
      E(L, 'halluxTalon' + S, 'halluxB' + S, 0, -0.02, -0.02, s);
    }
  });

  /* ------------------------------------------------------------ Snake: 34 joints, about 5.7 m long
     Thirty body joints running back from the neck, plus neck, head, jaw and a forked tongue. */
  const SNAKE_N = 30;
  const snake = make(1, (J, E) => {
    const B = 'Body', H = 'Head';
    J(B, 'spine1', null, 0, 0.09, 0, 0.075);
    for (let i = 2; i <= SNAKE_N; i++) J(B, 'spine' + i, 'spine' + (i - 1), 0, 0, -0.19, 0.075 * (1 - (i - 1) / SNAKE_N * 0.75));
    E(B, 'tailTip', 'spine' + SNAKE_N, 0, 0, -0.16);
    J(H, 'neck', 'spine1', 0, 0.005, 0.16, 0.065);
    J(H, 'head', 'neck', 0, 0.01, 0.12, 0.06);
    E(H, 'snout', 'head', 0, -0.01, 0.15);
    J(H, 'jaw', 'head', 0, -0.035, 0.02, 0.025);
    E(H, 'jawTip', 'jaw', 0, 0, 0.13);
    J(H, 'tongue', 'head', 0, -0.025, 0.12, 0.01);
    E(H, 'tongueTip', 'tongue', 0, 0, 0.1);
  });


  /* ------------------------------------------------------------ Rat: 81 joints, built at 2.5x life size (about 17 cm at the shoulder)
     Same leg layout as the Shiba, plus a ten-joint tail and three whiskers a side. */
  const RAT_TOE = [-0.009, -0.003, 0.003, 0.009];
  const rat = make(2.5, (J, E) => {
    const B = 'Back and pelvis', H = 'Head and whiskers', TL = 'Tail', F = 'Front leg', R = 'Hind leg';
    J(B, 'pelvis', null, 0, 0.055, -0.07, 0.012);
    J(B, 'spine1', 'pelvis', 0, 0.008, 0.04, 0.011);
    J(B, 'spine2', 'spine1', 0, 0.006, 0.04, 0.011);
    J(B, 'spine3', 'spine2', 0, 0.002, 0.04, 0.011);
    J(B, 'spine4', 'spine3', 0, -0.004, 0.035, 0.011);
    J(H, 'neck1', 'spine4', 0, 0.008, 0.025, 0.009);
    J(H, 'neck2', 'neck1', 0, 0.008, 0.02, 0.009);
    J(H, 'head', 'neck2', 0, 0.004, 0.015, 0.01);
    E(H, 'nose', 'head', 0, -0.01, 0.045);
    J(H, 'jaw', 'head', 0, -0.012, 0.008, 0.005);
    E(H, 'chin', 'jaw', 0, -0.003, 0.03);
    for (let i = 1; i <= 10; i++) J(TL, 'tail' + i, i === 1 ? 'pelvis' : 'tail' + (i - 1), 0, i === 1 ? -0.004 : -0.001, -0.022, 0.007 - i * 0.0005);
    E(TL, 'tailTip', 'tail10', 0, 0, -0.022);
    for (const [S, s] of SIDES) {
      J(H, 'ear1' + S, 'head', s * 0.012, 0.012, -0.004, 0.004, s);
      J(H, 'ear2' + S, 'ear1' + S, s * 0.004, 0.01, 0, 0.003, s);
      E(H, 'earTip' + S, 'ear2' + S, s * 0.002, 0.008, 0, s);
      [0.006, 0, -0.006].forEach((y, i) => {
        J(H, 'whisker' + (i + 1) + S, 'head', s * 0.008, -0.006, 0.035, 0.002, s);
        E(H, 'whiskerTip' + (i + 1) + S, 'whisker' + (i + 1) + S, s * 0.035, y, 0.004 - i * 0.004, s);
      });
      J(F, 'scapula' + S, 'spine4', s * 0.012, -0.004, 0, 0.006, s);
      J(F, 'shoulder' + S, 'scapula' + S, s * 0.004, -0.018, 0.008, 0.006, s);
      J(F, 'elbow' + S, 'shoulder' + S, 0, -0.016, -0.008, 0.005, s);
      J(F, 'wrist' + S, 'elbow' + S, 0, -0.016, 0.004, 0.004, s);
      J(F, 'frontPaw' + S, 'wrist' + S, 0, -0.006, 0.006, 0.004, s);
      RAT_TOE.forEach((x, i) => {
        const t = 'frontToe' + (i + 1);
        J(F, t + 'a' + S, 'frontPaw' + S, s * x, -0.002, 0.006, 0.0025, s);
        J(F, t + 'b' + S, t + 'a' + S, 0, -0.002, 0.005, 0.002, s);
        E(F, t + 'Tip' + S, t + 'b' + S, 0, -0.001, 0.004, s);
      });
      J(R, 'pelvisSide' + S, 'pelvis', s * 0.012, -0.002, 0, 0.005, s);
      J(R, 'hip' + S, 'pelvisSide' + S, s * 0.004, -0.008, 0, 0.007, s);
      J(R, 'knee' + S, 'hip' + S, 0, -0.018, 0.014, 0.006, s);
      J(R, 'hock' + S, 'knee' + S, 0, -0.016, -0.016, 0.005, s);
      J(R, 'hindPaw' + S, 'hock' + S, 0, -0.01, 0.008, 0.004, s);
      RAT_TOE.forEach((x, i) => {
        const t = 'hindToe' + (i + 1);
        J(R, t + 'a' + S, 'hindPaw' + S, s * x * 1.2, -0.002, 0.008, 0.0025, s);
        J(R, t + 'b' + S, t + 'a' + S, 0, -0.002, 0.007, 0.002, s);
        E(R, t + 'Tip' + S, t + 'b' + S, 0, -0.001, 0.005, s);
      });
    }
  });

  // Blocks that make a skeleton read at a glance: a skull (and snout) on the head, plus any extra body blocks.
  function addCreatureShapes(c, N, mat) {
    const k = c.scale || 1, out = [];
    const head = N[c.headNode || 'head'], at = c.skullAt || [0, 0.012, 0.005];
    const skull = new T.Mesh(new T.BoxGeometry(c.skull[0] * k, c.skull[1] * k, c.skull[2] * k), mat);
    skull.position.set(at[0] * k, at[1] * k, at[2] * k);
    head.add(skull); out.push(skull);
    if (c.snout) {
      const snout = new T.Mesh(new T.BoxGeometry(c.snout[0] * k, c.snout[1] * k, c.snout[2] * k), mat);
      snout.position.set(0, -0.012 * k, (at[2] + c.skull[2] / 2 + c.snout[2] / 2) * k);
      head.add(snout); out.push(snout);
    }
    for (const b of c.blobs || []) {
      const m = new T.Mesh(new T.BoxGeometry(b.size[0] * k, b.size[1] * k, b.size[2] * k), mat);
      m.position.set(b.at[0] * k, b.at[1] * k, b.at[2] * k);
      N[b.node].add(m); out.push(m);
    }
    return out;
  }
  const RIGS = [
    {
      id: 'shiba', name: 'Shiba Inu', defs: shiba,
      blurb: 'A small, square-built dog with a curled tail and pricked ears. Built at real size.',
      ruler: 0.5, grid: 0.1, gridLabel: '10 cm',
      skull: [0.085, 0.075, 0.09], snout: [0.045, 0.04, 0.075],
      groups: ['Head and neck', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg'],
      notes: {
        'Head and neck': 'Two neck joints, a jaw, and two joints per ear so the ears can pin back.',
        'Back and pelvis': 'Four back joints, matching the humanoid.',
        'Tail': 'Five joints, curled over the back at rest. Unroll them for a relaxed or scared tail.',
        'Front leg': 'Shoulder blade, shoulder, elbow, wrist, paw, a dewclaw and four two-joint toes.',
        'Hind leg': 'Pelvis side, hip, knee, hock (the backward-pointing ankle), paw and four two-joint toes.'
      }
    },
    {
      id: 'ocelot', name: 'Giant flying ocelot', defs: ocelot,
      blurb: 'A cat skeleton scaled 4.5 times, with a pair of bat-style wings rooted above the shoulders.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      skull: [0.085, 0.07, 0.085], snout: [0.045, 0.035, 0.05], scale: 4.5, membrane: true,
      groups: ['Head and neck', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg', 'Wing'],
      notes: {
        'Head and neck': 'Three neck joints for a longer reach, a jaw, and two joints per ear.',
        'Back and pelvis': 'Five back joints: a cat\'s spine has to arch and stretch further than a dog\'s.',
        'Tail': 'Eight joints. In flight it works as a rudder.',
        'Front leg': 'As the Shiba, plus a third joint on every toe for the retractable claw.',
        'Hind leg': 'Pelvis side, hip, knee, hock, paw and four three-joint toes.',
        'Wing': 'A second arm: base, shoulder, elbow, wrist, a thumb claw and three three-joint fingers that spread the membrane.'
      }
    },
    {
      id: 'spider', name: 'Giant spider', defs: spider,
      blurb: 'Eight six-jointed legs spanning about 4 m, with the body a metre off the ground. It can walk up walls.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      headNode: 'cephalothorax', skull: [0.3, 0.16, 0.42], skullAt: [0, 0.02, 0.02],
      blobs: [{ node: 'abdomen2', size: [0.5, 0.42, 0.62], at: [0, 0.03, -0.08] }],
      minor: '(Femur|Tibia|Metatarsus|Tarsus|palp[2-4]|fang|chelicera)',
      groups: ['Body', 'Fangs and palps', 'Legs'],
      notes: {
        'Body': 'Cephalothorax (head and chest in one), the narrow pedicel waist, a two-joint abdomen and the spinnerets.',
        'Fangs and palps': 'Two chelicerae with fangs, and two four-joint pedipalps it feels around with.',
        'Legs': 'Four legs a side: coxa, femur, patella (the knee, the highest point), tibia, metatarsus and tarsus.'
      }
    },
    {
      id: 'beetle', name: 'Giant beetle', defs: beetle,
      blurb: 'A beetle about 1.3 m long with six legs that step onto the real ground, one tripod at a time.',
      ruler: 1.8, grid: 0.5, gridLabel: '50 cm',
      headNode: 'head', skull: [0.2, 0.13, 0.18], skullAt: [0, 0.01, 0.04],
      blobs: [{ node: 'thorax', size: [0.36, 0.2, 0.36], at: [0, 0.02, 0.02] }, { node: 'abdomen', size: [0.5, 0.3, 0.62], at: [0, 0.02, -0.24] }],
      minor: '(Femur|Tibia|antenna2|mandible)',
      groups: ['Body', 'Head', 'Legs'],
      notes: {
        'Body': 'A thorax that carries the legs and a long shelled abdomen.',
        'Head': 'A head with two mandibles and two-joint antennae that twitch.',
        'Legs': 'Three legs a side: coxa, femur and tibia. Each foot stays planted until the body has moved past it, then steps; legs 1 and 3 on one side step with leg 2 on the other.'
      }
    },
    {
      id: 'eagle', name: 'Eagle', defs: eagle,
      blurb: 'A golden eagle at 1.6 times life size: about 1.3 m tall and 3 m across the wings.',
      ruler: 1.8, grid: 0.5, gridLabel: '50 cm', scale: 1.6,
      skull: [0.05, 0.05, 0.07], snout: [0.025, 0.03, 0.05],
      minor: '(toe|hallux|primary[2-4]|secondary[2-3]|alula|tailFeather[2-4]|neck[2-4])',
      groups: ['Neck and head', 'Body and tail', 'Wing', 'Leg and talons'],
      notes: {
        'Neck and head': 'Five neck joints so the head can stay level while the body tilts, a head and a lower beak.',
        'Body and tail': 'Pelvis and three back joints, two tail joints and five tail feathers that fan out to steer.',
        'Wing': 'Shoulder, elbow, wrist and hand, the alula (a thumb), five primary and four secondary feathers.',
        'Leg and talons': 'Hip, knee, ankle and foot, three forward toes of three joints and a two-joint back toe, each with a talon.'
      }
    },
    {
      id: 'snake', name: 'Snake', defs: snake,
      blurb: 'A 5.7 m snake: thirty body joints from the neck to the tip of the tail.',
      ruler: 1.8, grid: 1, gridLabel: '1 m',
      skull: [0.11, 0.07, 0.13], snout: [0.08, 0.05, 0.07],
      minor: '(spine([2-9]|1[0-9]|2[0-9]|30)$|tongue)',
      groups: ['Head', 'Body'],
      notes: {
        'Head': 'Neck, head, a hinged jaw and a tongue that flicks.',
        'Body': 'Thirty joints. A sideways wave travelling down them is how it slithers and swims.'
      }
    },
    {
      id: 'rat', name: 'Rat', defs: rat,
      blurb: 'A rat at 2.5 times life size: about 17 cm at the shoulder and 75 cm from nose to tail tip.',
      ruler: 0.5, grid: 0.1, gridLabel: '10 cm', scale: 2.5,
      skull: [0.025, 0.022, 0.03], snout: [0.016, 0.014, 0.028],
      minor: '(Toe|whisker|ear2|tail([2-9]|10))',
      groups: ['Head and whiskers', 'Back and pelvis', 'Tail', 'Front leg', 'Hind leg'],
      notes: {
        'Head and whiskers': 'Two neck joints, a head and jaw, two joints per ear and three whiskers a side.',
        'Back and pelvis': 'Pelvis and four back joints, arched at rest.',
        'Tail': 'Ten joints, almost as long as the body.',
        'Front leg': 'Shoulder blade, shoulder, elbow, wrist, paw and four two-joint toes.',
        'Hind leg': 'Pelvis side, hip, knee, hock, paw and four longer two-joint toes.'
      }
    }
  ];
