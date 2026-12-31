/* THE BIG MAN WITH THE LEG. His left leg goes out to the side and does not bend; he brings it round after him with a scrape. He is in no hurry. */
const HAT = ['head', 'cap', [-0.03, 0, 0]], LEG = { hipX: -0.1, hipY: -0.11, roll: 0.05, spineZ: -0.05, footL: [0.465, 0.09, 0.05], stepL: [0, 0.5, 0.08], kneeL: 0.2, footR: [-0.12, 0.088, 0], stepR: [0, 0.35, 0], kneeR: 0.15 };
const STICK = ['haR!', [0.0, -0.09, -0.02], F => [F.stick || 0, 0, F.poseName === 'walk' ? -0.03 : -0.1]];
export default {
  height: 1.9, life: 0.8, face: 'plain', holds: { hat: HAT },
  poses: {
    idle: { ...LEG, hipX: -0.13, roll: 0.07, spineZ: -0.02, footL: [0.48, 0.09, 0.06], sLZ: 0.24, eL: 0.25, sLX: 0.05, fL: 0.3, clR: 0.12, handR: [-0.52, 0.94, 0.2], turnR: [-0.6, -1.2, 0], elbowR: 0.6, fR: 0.75, iR: 0.7, uR: 0.6, hold: { hat: HAT, stick: STICK } },
    still: { ...LEG, sLZ: 0.2, eL: 0.2, handR: [-0.5, 0.94, 0.18], turnR: [-0.6, -1.2, 0], elbowR: 0.6, fR: 0.75, iR: 0.7, uR: 0.6, hold: { hat: HAT, stick: STICK } },
    /* bent over his own hat, held out flat to keep the rain off a watch */
    hat_over_watch: { keep: true, ...LEG, spineX: 0.13, headX: 0.46, neckX: 0.1, handR: [-0.31, 1.29, 0.45], turnR: [-1.5, 1.35, -0.95], elbowR: 0.75, fR: 0.45, iR: 0.4, uR: -0.1, handL: [0.08, 1.08, 0.41], turnL: [-1.5, 1.45, -0.75], elbowL: 0.35, fL: 0.3, iL: 0.25, uL: -0.15, hold: { hat: ['root', [-0.09, 1.31, 0.55], [0, 0, 0]], watch: ['root', [-0.01, 1.135, 0.48], [0.25, 0.4, 0]], stick: ['root', [0.2, 1.145, 0.215], [0, 0.5, 0.03]] } }
  },
  walks: { live(o, t, F, S) { const u = (F.phase - Math.floor(F.phase)) * 6.283, z = Math.cos(u) * 0.2 + 0.12; o[S.hRw] = 1; o[S.hRx] = -0.4; o[S.hRy] = 0.95 + Math.max(0, -Math.sin(u)) * 0.05; o[S.hRz] = z; F.stick = -Math.max(-0.35, Math.min(0.35, (z - 0.18) * 1.1)); o[S.sLX] = 0.1 + Math.sin(u) * 0.12; } },
  hands: { none: {}, watch: { handL: [0.13, 1.22, 0.4], turnL: [-1.5, 1.45, -0.75], elbowL: 0.35, fL: 0.3, iL: 0.25, uL: -0.15, headX: 0.4, hold: { watch: ['haL!', [-0.03, -0.09, 0.02], [0.3, 0.4, 0]] } }, still: { sLZ: 0.16, eL: 0.12 } },
  gait: { bad: 'L', badDuty: 0.7, badOut: 0.38, stride: 0.98, duty: 0.66, lift: 0.05, width: 0.9, arms: 0, quiet: true, sway: 0.05, tilt: 0.07, bob: 0.02, drop: 0.07, twist: 0.08, lean: 0.02, toe: 0.3 }
};
