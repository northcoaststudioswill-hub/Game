/* Creature skeletons for the greybox, in the same format as the humanoid in greybox.js.
   Rest pose: standing on all fours, facing +Z, Y up. +X is the creature's left.
   J = a joint you can rotate; E = an end point (bone tip, no joint).
   Offsets are from the parent, written at house-pet size and multiplied by `scale`. */
(function () {
  'use strict';

  function make(scale, fn) {
    const defs = [];
    const add = (end) => (group, name, parent, x, y, z, r, side) =>
      defs.push({ group, name, parent, p: [x * scale, y * scale, z * scale], r: (r || 0) * scale, side: side || 0, end });
    fn(add(false), add(true));
    return defs;
  }
  const SIDES = [['L', 1], ['R', -1]];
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

  window.CREATURES = [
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
    }
  ];
})();
