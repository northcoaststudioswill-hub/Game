/* TEDDY. He does not know where to put himself. Toes in, shoulders up, hands lost in his father's sleeves until he has something to give somebody. */
const FEET = { footL: [0.085, 0.088, 0.01], footR: [-0.085, 0.088, -0.01], stepL: [0, -0.16, 0], stepR: [0, -0.22, 0], kneeL: -0.1, kneeR: -0.1 }, SIT = { hipZ: -0.1, spineX: 0.12, footL: [0.09, 0.088, 0.4], footR: [-0.08, 0.088, 0.36], stepL: [0, -0.1, 0], stepR: [0, -0.2, 0], kneeL: -0.05, kneeR: -0.05, clL: 0.12, clR: 0.12 };
const crease = (o, t, S) => { const u = (t * 0.55) % 1, k = Math.sin(Math.min(1, u * 1.6) * Math.PI); o[S.hRx] += k * 0.05; o[S.hRz] += k * 0.02; o[S.hRc] += k * 0.4; o[S.hLy] -= k * 0.01; };
export default {
  height: 1.78, life: 1.1, face: 'warm',
  poses: {
    idle: { ...FEET, spineX: 0.03, headZ: 0.06, headX: 0.03, clL: 0.12, clR: 0.12, sLX: 0.06, sRX: 0.1, sLZ: 0.13, sRZ: 0.12, eL: 0.24, eR: 0.3, fL: 0.25, fR: 0.3, live(o, t, F, S) { const k = Math.sin(t * 0.23); o[S.hipX] += k * 0.014; o[S.headZ] += Math.sin(t * 0.31) * 0.04; } },
    still: { ...FEET, clL: 0.2, clR: 0.2, sLZ: 0.13, sRZ: 0.13, eL: 0.15, eR: 0.15, fL: 0.2, fR: 0.2 },
    /* in the car, two sandwiches beside him */
    sit: { ...SIT, hipY: -0.47, sLX: 0.3, sRX: 0.3, eL: 0.85, eR: 0.9, sLZ: 0.05, sRZ: 0.05, wLX: 0.3, wRX: 0.3 },
    /* on a long case, a paper smoothed out on his knee */
    box: { ...SIT, keep: true, hipY: -0.5, spineX: 0.26, headX: 0.42, handL: [0.17, 0.6, 0.3], turnL: [-1.15, -1.25, 0.1], elbowL: 0.7, handR: [-0.1, 0.62, 0.24], turnR: [-1.15, -1.2, -0.25], elbowR: 0.8, fL: -0.1, fR: 0.05, hold: { paper: ['root', [0.03, 0.565, 0.34], [0.12, 0, 0]] }, live(o, t, F, S) { const u = (t * 0.32) % 1; if (u < 0.6) o[S.hRz] += Math.sin(u / 0.6 * Math.PI) * 0.12; } }
  },
  hands: {
    none: {},
    open: { handL: [0.11, 1.12, 0.37], turnL: [-1.45, 1.35, -0.25], elbowL: 0.35, fL: 0.12, iL: 0.05, uL: -0.2, sRX: 0.32, eR: 0.95, sRZ: 0.24, wRZ: 0.2, headZ: 0.12, clL: 0.2, hold: { sandwich: ['haL!', [-0.005, -0.1, 0.0], [0.1, 0.25, 0]] } },
    /* in half, and in half, and in half */
    work: { handL: [0.095, 1.14, 0.27], turnL: [-1.35, 0.9, -0.75], elbowL: 0.45, fL: 0.45, iL: 0.35, uL: 0.35, handR: [-0.085, 1.17, 0.28], turnR: [-1.35, 0.5, -0.8], elbowR: 0.5, fR: 0.45, iR: 0.35, uR: 0.35, headX: 0.42, clL: 0.12, clR: 0.12, hold: { folded: ['haL!', [-0.03, -0.1, 0.045], [0.3, 0.2, 0]] }, live: (o, t, F, S) => crease(o, t, S) },
    pockets: { handL: [0.215, 1.03, 0.15], turnL: [-0.35, -0.2, -0.35], elbowL: 0.9, handR: [-0.215, 1.03, 0.15], turnR: [-0.35, -0.2, -0.35], elbowR: 0.9, clL: 0.22, clR: 0.22 },
    umbrella: { handR: [-0.17, 1.24, 0.24], turnR: [-1.35, 0.15, -0.3], elbowR: 0.3, fR: 0.85, iR: 0.8, uR: 0.7, sLX: 0.3, eL: 1.0, sLZ: 0.2, hold: { umbrella: ['haR!', [0.0, -0.075, 0.015], [0.1, 0, 0.12]] } },
    still: { sLX: 0.02, sRX: 0.02, sLZ: 0.12, sRZ: 0.12, eL: 0.1, eR: 0.1 }
  },
  gait: { stride: 1.28, toe: -0.12, sway: 0.018, bob: 0.03, arms: 0.2, twist: 0.08, lean: 0.03, off: 0.55 }
};
