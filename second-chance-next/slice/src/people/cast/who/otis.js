/* OTIS. Barman. A barrel on short legs; he fills a doorway and does not move out of it. The cloth goes round the bowl, and round, and the bowl is long since dry.
   When it stops, he is afraid. */
const FEET = { footL: [0.155, 0.085, 0], footR: [-0.155, 0.085, 0.03], stepL: [0, 0.38, 0], stepR: [0, 0.38, 0], kneeL: 0.3, kneeR: 0.3, hipY: -0.015, hipZ: 0.01, spineX: -0.09, headX: 0.1 }, RAG = ['haR', [-0.03, -0.085, 0.0], [0, 0, 1.4]];
const BOWL = { handL: [0.165, 1.08, 0.335], turnL: [-1.5, 1.25, -0.75], elbowL: 0.75, fL: 0.12, iL: 0.1, uL: 0.0, fR: 0.35, iR: 0.3, uR: 0.1 };
export default {
  height: 1.72, life: 1.2, face: 'plain',
  poses: {
    idle: { ...FEET, sLX: 0.1, sRX: 0.1, sLZ: 0.32, sRZ: 0.32, eL: 0.45, eR: 0.45, sLY: 0.3, sRY: 0.3, fL: 0.3, fR: 0.45, iR: 0.4, hold: { rag: ['haR', [-0.025, -0.1, 0.0], [0, 0, 0.4]] } },
    still: { ...FEET, sLZ: 0.3, sRZ: 0.3, eL: 0.25, eR: 0.25 },
    lean: { ...FEET, spineZ: -0.1, roll: 0.06, hipX: 0.05, handR: [-0.42, 1.12, 0.1], turnR: [-2.6, -0.4, 0.4], elbowR: 1.2, sLZ: 0.3, eL: 0.4, hold: { rag: ['haL', [-0.025, -0.1, 0.0], [0, 0, 0.4]] } },
    /* on his step in the rain with a pair of ladies' shoes */
    holding_shoes: { keep: true, ...FEET, spineX: -0.04, headX: 0.12, handR: [-0.35, 1.0, 0.38], turnR: [-1.45, -0.2, -0.05], elbowR: 0.45, fR: 0.75, iR: 0.7, uR: 0.6, sLX: 0.05, sLZ: 0.3, eL: 0.3, fL: 0.3, face: 'afraid', hold: { shoes: ['haR!', [0.0, -0.105, 0.0], [0, -0.1, 0]], rag: null } }
  },
  hands: {
    none: { hold: { rag: ['haR', [-0.025, -0.1, 0.0], [0, 0, 0.4]] } },
    work: { ...BOWL, handR: [-0.0, 1.235, 0.36], turnR: [-1.0, -0.8, -0.6], elbowR: 1.0, headX: 0.26, hold: { bowl: ['haL!', [-0.062, -0.1, 0.01], [0.3, 0, 0.15]], rag: RAG }, live(o, t, F, S) { const a = t * 3.3, k = Math.sin(t * 0.35) > -0.85 ? 1 : 0.15; o[S.hRx] += Math.cos(a) * 0.045 * k; o[S.hRy] += Math.sin(a) * 0.032 * k; o[S.hRz] += Math.sin(a) * 0.025 * k; o[S.hRc] += Math.cos(a) * 0.25 * k; o[S.hLb] += Math.sin(t * 0.8) * 0.12; } },
    /* soup, held out in both hands */
    cup: { handL: [0.15, 1.05, 0.45], turnL: [-1.5, 1.2, -0.45], elbowL: 0.6, fL: 0.2, iL: 0.15, handR: [-0.15, 1.05, 0.45], turnR: [-1.5, 1.2, -0.45], elbowR: 0.6, fR: 0.2, iR: 0.15, headX: 0.2, hold: { bowl: ['root', [0, 1.115, 0.55], [0, 0, 0]], soup: ['root', [0, 1.115, 0.55], [0, 0, 0]], rag: null }, face: 'warm' },
    /* an envelope */
    open: { handR: [-0.12, 1.1, 0.46], turnR: [-1.5, 0.15, -0.1], elbowR: 0.45, fR: 0.45, iR: 0.4, uR: 0.35, sLX: 0.15, eL: 0.5, sLZ: 0.3, hold: { envelope: ['haR', [-0.025, -0.12, 0.03], [0.3, 0, 0]], rag: null } },
    /* the needle and the thread, at arm's length, with his glasses on */
    needle: { handL: [0.1, 1.2, 0.42], turnL: [-1.7, 0.4, -0.5], elbowL: 0.7, fL: 0.6, iL: 0.45, uL: 0.45, handR: [-0.09, 1.22, 0.44], turnR: [-1.7, 0.3, -0.5], elbowR: 0.7, fR: 0.6, iR: 0.45, uR: 0.45, headX: 0.16, face: 'hard', hold: { glasses: ['head', [0, 0.152, 0.146], [0.1, 0, 0], 1.18], needle: ['haL', [-0.03, -0.11, 0.04], [2.6, 0, 0]], rag: null }, live(o, t, F, S) { o[S.hRx] += Math.sin(t * 2.3) * 0.012 + (Math.sin(t * 0.6) > 0.5 ? 0.03 : 0); o[S.hRy] += Math.sin(t * 3.1) * 0.006; } },
    still: { sLZ: 0.3, sRZ: 0.3, eL: 0.28, eR: 0.3, fR: 0.7, iR: 0.7, hold: { rag: ['haR', [-0.025, -0.1, 0.0], [0, 0, 0.4]] } }
  },
  gait: { stride: 1.12, width: 1.25, toe: 0.35, sway: 0.045, tilt: 0.06, bob: 0.02, arms: 0.22, lean: -0.05, twist: 0.12 }
};
