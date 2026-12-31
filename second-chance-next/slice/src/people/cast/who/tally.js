/* MR. TALLY. Stands with his heels together and does not lean on anything. Folds, and unfolds. The pen moves; nothing else does.
   He looks at the page and not at you. He looks up once in the hour. */
const HAT = ['head', 'cap', [0, 0, 0]], PEN = ['haR', [-0.03, -0.098, 0.05], [0.5, 0, 0.75]], pen = (o, t, S, k = 1) => { const w = Math.sin(t * 0.7) > -0.72 ? 1 : 0.1, u = t * 1.9; o[S.hRx] += w * k * ((u % 1.6) * 0.035 - 0.028); o[S.hRy] += w * k * Math.sin(t * 13) * 0.0035; o[S.hRz] += w * k * Math.sin(t * 9.3) * 0.004; };
const T = {
  height: 1.95, life: 0.35, face: 'plain', base: { headX: 0.05 }, holds: { hat: HAT },
  poses: {
    idle: { footL: [0.066, 0.088, 0], footR: [-0.066, 0.088, 0.01], stepL: [0, 0.3, 0], stepR: [0, 0.3, 0], handL: [0.12, 1.24, 0.155], turnL: [-1.45, 0.1, -1.0], elbowL: 0.45, fL: 0.25, iL: 0.2, uL: -0.2, sRX: 0.02, sRZ: 0.1, eR: 0.16, fR: 0.15, headX: 0.12, hold: { shutbook: ['haL', [-0.034, -0.075, -0.02], [0, 0, 1.57]], hat: HAT } },
    still: { footL: [0.066, 0.088, 0], footR: [-0.066, 0.088, 0.01], stepL: [0, 0.3, 0], stepR: [0, 0.3, 0], handL: [0.12, 1.24, 0.155], turnL: [-1.45, 0.1, -1.0], elbowL: 0.45, fL: 0.25, sRZ: 0.1, eR: 0.12, hold: { shutbook: ['haL', [-0.034, -0.075, -0.02], [0, 0, 1.57]], hat: HAT } },
    /* down on both heels, the book open on his knee */
    kneel: { keep: true, hipY: -0.63, hipZ: -0.13, hipRX: 0.12, spineX: 0.42, headX: 0.42, footL: [0.1, 0.19, -0.03], footR: [-0.1, 0.19, -0.05], stepL: [0.85, 0.25, 0], stepR: [0.85, 0.25, 0], kneeL: 0.35, kneeR: 0.35, handL: [0.2, 0.71, 0.33], turnL: [-1.2, 0.9, -0.35], elbowL: 0.5, handR: [-0.1, 0.84, 0.3], turnR: [-0.75, -0.35, -0.35], elbowR: 0.9, fR: 0.4, iR: 0.25, uR: 0.35, fL: 0.35, hold: { hat: HAT, book: ['root', [0.03, 0.71, 0.42], [0.32, 0, 0]], pen: PEN }, live: (o, t, F, S) => pen(o, t, S),
      with: {
        /* he turns the book round so that you can read it, and there is the pen */ open: { handL: [0.24, 0.66, 0.42], turnL: [-1.3, 0.9, -0.15], handR: [-0.2, 0.8, 0.55], turnR: [-1.5, 0.6, 0], fR: 0.3, iR: 0.15, uR: 0.35, headX: 0.12, spineX: 0.38, hold: { hat: HAT, book: ['root', [0.03, 0.665, 0.47], [0.42, Math.PI, 0]], pen: ['haR!', [0.024, -0.125, 0.02], [1.45, 0.25, 0], 1.25] } },
        watch: { handR: [-0.2, 0.86, 0.34], turnR: [-1.6, 1.45, -0.35], fR: 0.3, iR: 0.25, uR: -0.2, hold: { hat: HAT, book: ['root', [0.03, 0.71, 0.42], [0.32, 0, 0]], watch: ['haR!', [0.046, -0.085, 0.0], [0.6, 0, 0], 1.4] } },
        still: { headX: 0.3, hold: { hat: HAT, book: ['root', [0.03, 0.71, 0.42], [0.32, 0, 0]], pen: PEN } } } },
    /* on a bench, writing on his knee */
    sit: { keep: true, hipY: -0.53, hipZ: -0.12, spineX: 0.3, headX: 0.46, footL: [0.075, 0.088, 0.38], footR: [-0.075, 0.088, 0.38], stepL: [0, 0.12, 0], stepR: [0, 0.12, 0], kneeL: 0, kneeR: 0, handL: [0.2, 0.67, 0.24], turnL: [-1.3, 0.9, -0.3], elbowL: 0.5, handR: [-0.1, 0.79, 0.22], turnR: [-0.75, -0.35, -0.35], elbowR: 0.8, fR: 0.4, iR: 0.25, uR: 0.35, fL: 0.35, hold: { hat: HAT, book: ['root', [0.03, 0.665, 0.33], [0.2, 0, 0]], pen: PEN }, live: (o, t, F, S) => pen(o, t, S) }
  },
  hands: {
    none: {},
    work: { handL: [0.13, 1.17, 0.3], turnL: [-1.5, 1.2, -0.7], elbowL: 0.3, handR: [-0.08, 1.29, 0.26], turnR: [-0.75, -0.35, -0.5], elbowR: 0.8, fR: 0.4, iR: 0.25, uR: 0.35, headX: 0.42, spineX: 0.06, hold: { shutbook: null, book: ['haL!', [-0.08, -0.05, 0.02], [0.35, 0, 0]], pen: PEN }, live: (o, t, F, S) => pen(o, t, S) },
    watch: { handR: [-0.15, 1.27, 0.31], turnR: [-1.6, 1.45, -0.35], elbowR: 0.3, fR: 0.3, iR: 0.25, uR: -0.2, headX: 0.5, headY: -0.2, hold: { watch: ['haR!', [0.046, -0.085, 0.0], [0.6, 0, 0], 1.4] } },
    open: { handR: [-0.17, 1.17, 0.42], turnR: [-1.45, 0.9, 0.0], elbowR: 0.2, fR: 0.1, iR: 0, uR: 0.1, headX: 0.12, hold: { pen: ['haR', [-0.03, -0.09, 0.02], [1.57, 0, 0]] } },
    still: { sRX: 0, sRZ: 0.08, eR: 0.08, headX: 0.02 }
  },
  gait: { stride: 1.35, bob: 0.008, sway: 0.006, tilt: 0.012, twist: 0.04, arms: 0.08, lean: 0, width: 0.6, heel: 0.2, off: 0.5, toe: 0.2 }
};
T.poses.writes_down = T.poses.kneel; T.poses.writing_on_his_knee = T.poses.sit;
export default T;
