/* IGGY. On his toes, already going. One hand is always on the strap. He looks at people through a frame made of his fingers, and puts a lens cap on, and takes it off. */
const FEET = { footL: [0.12, 0.1, 0.05], footR: [-0.11, 0.115, -0.09], stepL: [0.1, 0.35, 0], stepR: [0.28, 0.45, 0], kneeL: 0.25, kneeR: 0.35, hipY: -0.045, spineX: 0.12, neckX: 0.18 };
const CASE = ['hips', [-0.135, 0.03, 0.015], [0, 1.4, 0.04]], CAM = ['chest', [0.0, -0.11, 0.185], [0.12, 0, 0]], WORN = { case: CASE, camera: CAM };
export default {
  height: 1.68, life: 1.7, face: 'neutral', holds: WORN,
  poses: {
    idle: { ...FEET, handR: [-0.045, 1.19, 0.15], turnR: [-1.9, -0.7, -0.75], elbowR: 1.0, fR: 0.85, iR: 0.8, uR: 0.6, sLX: -0.12, eL: 0.7, sLZ: 0.2, fL: 0.35, hold: WORN, live(o, t, F, S) { const b = Math.abs(Math.sin(t * 2.6)) * 0.012 * (Math.sin(t * 0.7) > -0.2 ? 1 : 0); o[S.hipY] += b; o[S.gRa] += b * 9; o[S.headY] += (Math.sin(t * 0.9) > 0.86 ? 0.5 : 0) - (Math.sin(t * 0.53 + 2) > 0.9 ? 0.6 : 0); } },
    still: { ...FEET, clL: 0.22, clR: 0.22, handR: [-0.045, 1.19, 0.15], turnR: [-1.9, -0.7, -0.75], elbowR: 1.0, fR: 0.95, iR: 0.95, uR: 0.6, sLZ: 0.1, eL: 0.2, hold: WORN },
    /* out from under it, one hand still on the wood */
    by_the_camera: { free: true, ...FEET, hipZ: -0.36, footL: [0.12, 0.1, -0.33], footR: [-0.11, 0.105, -0.47], spineX: 0.1, handL: [0.17, 1.29, 0.17], turnL: [-1.45, -1.2, -0.3], elbowL: 0.8, fL: 0.35, sRX: 0, eR: 0.5, sRZ: 0.16, fR: 0.4, hold: { camera: null, case: CASE, tripod: ['root', [0, 0, 0.32], [0, 0, 0]] } },
    /* five legs and no head */
    under_the_cloth: { keep: true, hipY: -0.02, hipZ: -0.42, hipRX: 0.68, spineX: 0.15, headX: -0.62, footL: [0.13, 0.095, -0.5], footR: [-0.11, 0.105, -0.63], stepL: [0.1, 0.2, 0], stepR: [0.25, 0.25, 0], kneeL: 0.1, kneeR: 0.1, handL: [0.12, 1.2, -0.07], turnL: [-1.9, 0, -0.2], elbowL: 0.15, handR: [-0.12, 1.2, -0.07], turnR: [-1.9, 0, -0.2], elbowR: 0.15, fL: 0.7, fR: 0.7, hold: { case: null, camera: null, tripod: ['root', [0, 0, 0.32], [0, 0, 0]], cloth: ['root', [0, 0, 0.32], [0, 0, 0]] } }
  },
  hands: {
    none: { sRX: 0.05, sRZ: 0.12, eR: 0.35, handR: null, sLX: -0.05, eL: 0.4 },
    /* a strap that will not go through its buckle */
    work: { handL: [0.06, 1.06, 0.25], turnL: [-1.2, 0.5, -0.75], elbowL: 0.6, fL: 0.7, iL: 0.55, uL: 0.5, handR: [-0.13, 1.0, 0.2], turnR: [-1.0, 0.3, -0.5], elbowR: 0.75, fR: 0.75, iR: 0.6, uR: 0.5, headX: 0.3, hold: { camera: ['chest', [0.07, -0.02, 0.2], [0.3, 0.25, 0.25]] }, live(o, t, F, S) { const u = (t * 0.8) % 1, k = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0; o[S.hRx] -= k * 0.07; o[S.hRy] += k * 0.03; o[S.hLx] += Math.sin(t * 9) * 0.006; o[S.hipRY] -= k * 0.05; } },
    /* the frame */
    open: { handL: [0.1, 1.36, 0.35], turnL: [-2.95, 1.45, -0.25], elbowL: 1.1, fL: 0.95, iL: -0.15, uL: -0.35, handR: [-0.085, 1.52, 0.35], turnR: [-0.25, -1.5, 0.2], elbowR: 1.35, fR: 0.95, iR: -0.15, uR: -0.35, headX: 0.02, hipY: -0.06, face: 'hard' },
    cup: { handL: [0.05, 1.1, 0.24], turnL: [-1.4, 1.0, -0.5], elbowL: 0.6, handR: [-0.05, 1.12, 0.26], turnR: [-1.3, 0.2, -0.5], elbowR: 0.7, fR: 0.4, hold: { cap: ['haR', [-0.03, -0.1, 0.02], [0, 0, 1.5]] } },
    umbrella: { handR: [-0.13, 1.16, 0.22], turnR: [-1.35, 0.15, -0.3], elbowR: 0.3, fR: 0.85, iR: 0.8, uR: 0.7, handL: null, sLX: 0, sLZ: 0.05, eL: 0.08, hipY: 0, hold: { umbrella: ['haR!', [0.0, -0.075, 0.015], [0, 0, 0]] }, face: 'pleased' },
    still: { handR: [-0.045, 1.19, 0.15], elbowR: 1.0, fR: 1, iR: 1, sLX: 0, sLZ: 0.08, eL: 0.12, clL: 0.25, clR: 0.25 }
  },
  gait: { stride: 1.2, bob: 0.034, lift: 0.075, off: 0.95, heel: 0.12, arms: 0.4, lean: 0.12, toe: 0.2, width: 0.85, drop: 0.045 }, walks: { handR: [-0.045, 1.19, 0.15], turnR: [-1.9, -0.7, -0.75], elbowR: 1.0, fR: 0.85, iR: 0.8 }
};
