/* TWO PEOPLE NOBODY HAS MET. They are seen from a distance, stopped, and half out of the light, so what they are is an outline and the pair of feet under it. */
const HAT = ['head', 'cap', [0.04, 0, 0]], HEELS = { footL: [0.062, 0.088, 0], footR: [-0.062, 0.088, 0], stepL: [0, 0.16, 0], stepR: [0, 0.16, 0] };
export const shoes = {
  height: 1.86, life: 0.4, holding: ['shoes'], holds: { hat: HAT },
  poses: { idle: { ...HEELS, sLZ: 0.12, sRZ: 0.12, eL: 0.2, eR: 0.2, fR: 0.4, hold: { hat: HAT } }, still: { ...HEELS, sLZ: 0.1, sRZ: 0.1, eL: 0.12, eR: 0.12, hold: { hat: HAT } },
    /* one arm straight out in front of him; the other across his own eyes */
    aim_look_away: { keep: true, ...HEELS, spineY: 0.12, headY: 0.35, headX: 0.12, handR: [-0.17, 1.475, 0.555], turnR: [-1.57, 0, 0], elbowR: 0.4, fR: 0.85, iR: 0.6, uR: 0.6, clL: 0.25, handL: [0.115, 1.73, 0.17], turnL: [-2.0, -0.9, -1.15], elbowL: 1.5, fL: 0.15, iL: 0.1, face: 'shut', hold: { hat: HAT, gun: ['haR!', [0.02, -0.095, 0.0], [0, 0, 0]] } } },
  hands: { none: {} }, gait: { stride: 1.4, width: 0.6 }
};
const BARE = { footL: [0.07, 0.075, -0.02], footR: [-0.075, 0.075, 0.12], stepL: [0, 0.1, 0], stepR: [0, 0.2, 0], kneeR: 0.1 };
export const red = {
  height: 1.66, life: 0.7, face: 'afraid',
  poses: { idle: { ...BARE, sLZ: 0.16, sRZ: 0.16, eL: 0.3, eR: 0.3, sLX: 0.1, sRX: 0.1 }, still: { ...BARE, sLZ: 0.14, sRZ: 0.14, eL: 0.2, eR: 0.2 },
    /* flat to old bricks in a doorway that has had no door for years: one palm on the wall, the other hand up beside her */
    flat_to_the_wall: { keep: true, footL: [0.075, 0.075, -0.03], stepL: [0, 0.2, 0], footR: [-0.09, 0.082, 0.14], stepR: [0.15, 0.1, 0], spineX: -0.07, headX: -0.06, headY: -0.35, clL: 0.15, clR: 0.1, handL: [0.49, 1.3, -0.04], turnL: [-3.05, 0.2, -0.25], elbowL: 0.7, fL: -0.15, iL: -0.15, uL: -0.4, handR: [-0.41, 0.93, -0.05], turnR: [0.12, 1.35, 0.3], elbowR: 1.0, fR: -0.1, iR: -0.1, uR: -0.4, face: 'afraid' } },
  hands: { none: {} }, gait: { stride: 1.2, width: 0.7 }
};
