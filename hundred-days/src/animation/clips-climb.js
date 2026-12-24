/**
 * Clips for getting about over things: jumps, vaults, ledges, ladders, ropes, rolls (src/game/move/).
 * Same authoring as clips.js. The mover places the body and reaches hands and feet for real edges (env.reach);
 * these give the line of the body: a wind-up, the whole length of the stretch, and somewhere for it to go.
 *
 *   loose  the feet carry nothing: the mover alone says how high the body is
 *   spin   turns all the way round and comes out the right way up
 */
import { expand, mirrorSpec } from './pose.js';

const K = (t, s, ease = 'inOut') => ({ t, s: expand(s), ease });
const clip = (dur, keys, o = {}) => ({ kind: 'locomotion', dur, keys, loose: true, ...o });
const flip = (c) => ({ ...c, keys: c.keys.map((k) => ({ ...k, s: { ...mirrorSpec(k.s), hL: k.s.hR, hR: k.s.hL } })) });
const FIST = { hL: 'fist', hR: 'fist' }, OPEN = { hL: 'open', hR: 'open' }, GRIP = { hL: 'grip', hR: 'grip' };

/* A running leap: off the right foot, stretched between two edges, both feet out for the landing.
 * Its time is not the clock's: the mover runs it from 0 (off) through 0.45 (the top) to 1 (down). */
const leap = clip(1, [
  K(0, { hp: [0, -0.02, 0], hips: [6, -8, 0], spine1: [12, 6, 0], chest: [6, 8, 0], head: [-10, 0, 0], thigh_L: [-62, 0, 3], shin_L: [82, 0, 0], foot_L: [-8, 0, 0], thigh_R: [26, 0, -3], shin_R: [14, 0, 0], foot_R: [42, 0, 0], toe_R: [-20, 0, 0], upperArm_L: [48, 0, 16], foreArm_L: [-62, 10, 0], upperArm_R: [-78, 0, -14], foreArm_R: [-70, -10, 0], face: 'thinking', ...FIST }),
  K(0.24, { hp: [0, 0.01, 0.01], hips: [2, -14, 0], spine1: [2, 8, 0], chest: [-6, 10, 0], head: [-6, 2, 0], thigh_L: [-86, 0, 6], shin_L: [44, 0, 0], foot_L: [-12, 0, 0], thigh_R: [34, 0, -5], shin_R: [34, 0, 0], foot_R: [40, 0, 0], upperArm_L: [30, 0, 62], foreArm_L: [-24, 10, 0], upperArm_R: [-96, 0, -44], foreArm_R: [-24, -10, 0], hand_L: [-20, 0, 0], hand_R: [-20, 0, 0], face: 'joy', ...OPEN }, 'out'),
  K(0.52, { hp: [0, 0.012, 0.01], hips: [-4, -6, 0], spine1: [8, 4, 0], chest: [0, 4, 0], head: [8, 0, 0], thigh_L: [-80, 0, 7], shin_L: [30, 0, 0], foot_L: [-10, 0, 0], thigh_R: [-10, 0, -6], shin_R: [62, 0, 0], foot_R: [16, 0, 0], upperArm_L: [-4, 0, 82], foreArm_L: [-22, 10, 0], upperArm_R: [-34, 0, -80], foreArm_R: [-22, -10, 0], face: 'joy', ...OPEN }),
  K(0.8, { hp: [0, 0, 0], hips: [6, 0, 0], spine1: [18, 0, 0], chest: [6, 0, 0], head: [6, 0, 0], thigh_L: [-68, 0, 5], shin_L: [22, 0, 0], foot_L: [6, 0, 0], thigh_R: [-50, 0, -5], shin_R: [36, 0, 0], foot_R: [8, 0, 0], 'upperArm_*': [-46, 0, 52], 'foreArm_*': [-30, 10, 0], face: 'thinking', ...OPEN }),
  K(1, { hp: [0, -0.05, 0], hips: [10, 0, 0], spine1: [24, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], thigh_L: [-64, 0, 5], shin_L: [58, 0, 0], thigh_R: [-46, 0, -5], shin_R: [62, 0, 0], 'upperArm_*': [-16, 0, 48], 'foreArm_*': [-42, 10, 0], face: 'thinking', ...OPEN }),
]);
/* From standing: a dip, both feet together, knees up, down soft. */
const spring = clip(1, [
  K(0, { hp: [0, -0.06, -0.01], spine1: [22, 0, 0], head: [-12, 0, 0], 'thigh_*': [-48, 0, 4], 'shin_*': [70, 0, 0], 'foot_*': [6, 0, 0], 'upperArm_*': [46, 0, 12], 'foreArm_*': [-24, 0, 0], ...FIST }),
  K(0.2, { hp: [0, 0.01, 0], spine1: [-4, 0, 0], chest: [-6, 0, 0], 'thigh_*': [6, 0, 3], 'shin_*': [8, 0, 0], 'foot_*': [44, 0, 0], 'upperArm_*': [-112, 0, 16], 'foreArm_*': [-34, 0, 0], face: 'thinking', ...OPEN }, 'out'),
  K(0.5, { hp: [0, 0.02, 0], spine1: [10, 0, 0], thigh_L: [-62, 0, 6], shin_L: [76, 0, 0], thigh_R: [-46, 0, -6], shin_R: [80, 0, 0], 'foot_*': [18, 0, 0], 'upperArm_*': [-70, 0, 46], 'foreArm_*': [-36, 0, 0], ...OPEN }),
  K(0.82, { hp: [0, 0, 0], spine1: [12, 0, 0], thigh_L: [-34, 0, 4], shin_L: [26, 0, 0], thigh_R: [-24, 0, -4], shin_R: [28, 0, 0], 'foot_*': [16, 0, 0], 'upperArm_*': [-34, 0, 50], 'foreArm_*': [-30, 0, 0], ...OPEN }),
  K(1, { hp: [0, -0.07, 0], spine1: [22, 0, 0], head: [-10, 0, 0], 'thigh_*': [-54, 0, 5], 'shin_*': [74, 0, 0], 'upperArm_*': [-14, 0, 34], 'foreArm_*': [-36, 0, 0], ...OPEN }),
]);
/* A long way down: the arms look for something to hold. */
const falling = clip(0.7, [
  K(0, { spine1: [6, 0, 0], thigh_L: [-52, 0, 8], shin_L: [48, 0, 0], thigh_R: [-18, 0, -8], shin_R: [52, 0, 0], upperArm_L: [-120, 0, 60], foreArm_L: [-30, 0, 0], upperArm_R: [-30, 0, -96], foreArm_R: [-40, 0, 0], head: [14, 0, 0], face: 'fear', ...OPEN }),
  K(0.35, { spine1: [2, 0, 0], thigh_L: [-20, 0, 8], shin_L: [54, 0, 0], thigh_R: [-50, 0, -8], shin_R: [46, 0, 0], upperArm_L: [-30, 0, 96], foreArm_L: [-40, 0, 0], upperArm_R: [-120, 0, -60], foreArm_R: [-30, 0, 0], head: [14, 0, 0], face: 'fear', ...OPEN }),
  K(0.7, { spine1: [6, 0, 0], thigh_L: [-52, 0, 8], shin_L: [48, 0, 0], thigh_R: [-18, 0, -8], shin_R: [52, 0, 0], upperArm_L: [-120, 0, 60], foreArm_L: [-30, 0, 0], upperArm_R: [-30, 0, -96], foreArm_R: [-40, 0, 0], head: [14, 0, 0], face: 'fear', ...OPEN }),
], { loop: true });

/* Over a bench or a wall at a run: right hand down, legs through on the left. */
const vault = clip(0.62, [
  K(0, { hp: [0, -0.02, 0], hips: [8, -6, 0], spine1: [18, 0, 0], head: [-12, 0, 0], thigh_L: [-58, 0, 4], shin_L: [72, 0, 0], thigh_R: [22, 0, -3], shin_R: [16, 0, 0], foot_R: [34, 0, 0], upperArm_R: [-62, 0, -10], foreArm_R: [-22, 0, 0], hand_R: [-20, 0, 0], upperArm_L: [30, 0, 20], foreArm_L: [-60, 0, 0], hL: 'fist', hR: 'open' }),
  K(0.17, { hp: [0.04, 0.02, 0.03], rot: [6, 0, 16], hips: [0, 14, 6], spine1: [22, 8, -8], chest: [8, 6, -6], head: [-14, -10, -8], thigh_L: [-96, -6, 26], shin_L: [70, 0, 0], thigh_R: [-30, 0, -4], shin_R: [84, 0, 0], foot_R: [20, 0, 0], upperArm_R: [-38, 0, -20], foreArm_R: [-10, 0, 0], hand_R: [-30, 0, 0], upperArm_L: [-34, 0, 70], foreArm_L: [-40, 0, 0], hL: 'open', hR: 'open', face: 'thinking' }, 'out'),
  K(0.33, { hp: [0.05, 0.03, 0.02], rot: [-8, 0, 20], hips: [-6, 16, 6], spine1: [18, 6, -10], chest: [4, 4, -8], head: [0, -8, -8], thigh_L: [-92, 0, 22], shin_L: [24, 0, 0], thigh_R: [-84, 0, 12], shin_R: [44, 0, 0], foot_R: [10, 0, 0], upperArm_R: [18, 0, -24], foreArm_R: [-8, 0, 0], hand_R: [-30, 0, 0], upperArm_L: [-50, 0, 74], foreArm_L: [-34, 0, 0], hL: 'open', hR: 'open', face: 'joy' }),
  K(0.48, { hp: [0.01, 0, 0.01], rot: [0, 0, 6], hips: [4, 4, 0], spine1: [16, 0, 0], head: [-4, 0, 0], thigh_L: [-52, 0, 6], shin_L: [16, 0, 0], thigh_R: [-60, 0, -2], shin_R: [70, 0, 0], upperArm_R: [44, 0, -22], foreArm_R: [-40, 0, 0], upperArm_L: [-50, 0, 34], foreArm_L: [-60, 0, 0], ...FIST }),
  K(0.62, { hp: [0, -0.03, 0], hips: [6, 0, 0], spine1: [20, 0, 0], head: [-10, 0, 0], thigh_L: [-26, 0, 3], shin_L: [30, 0, 0], thigh_R: [-54, 0, -3], shin_R: [84, 0, 0], upperArm_R: [30, 0, -12], foreArm_R: [-74, 0, 0], upperArm_L: [-46, 0, 12], foreArm_L: [-80, 0, 0], ...FIST }),
]);

/* Up a ledge as high as she can reach: hands, heave, a knee, and stand. `k` below is how much of it is hanging. */
const mantle = clip(1.0, [
  K(0, { hp: [0, -0.03, 0], spine1: [-4, 0, 0], chest: [-8, 0, 0], head: [-26, 0, 0], thigh_L: [-26, 0, 4], shin_L: [58, 0, 0], thigh_R: [8, 0, -4], shin_R: [16, 0, 0], foot_R: [40, 0, 0], 'upperArm_*': [-168, 0, 12], 'foreArm_*': [-10, 0, 0], ...GRIP, face: 'thinking' }),
  K(0.18, { hp: [0, -0.01, -0.02], spine1: [4, 0, 0], head: [-26, 0, 0], thigh_L: [-52, 0, 8], shin_L: [92, 0, 0], thigh_R: [-20, 0, -6], shin_R: [70, 0, 0], 'foot_*': [18, 0, 0], 'upperArm_*': [-150, 0, 16], 'foreArm_*': [-40, 0, 0], ...GRIP, face: 'weary' }),
  K(0.45, { hp: [0, 0, -0.01], spine1: [28, 0, 0], chest: [12, 0, 0], head: [-26, 0, 0], thigh_L: [-34, 0, 6], shin_L: [70, 0, 0], thigh_R: [-60, 0, -10], shin_R: [96, 0, 0], 'foot_*': [22, 0, 0], 'upperArm_*': [-64, 0, 26], 'foreArm_*': [-88, 0, 0], ...OPEN, face: 'weary' }),
  K(0.66, { hp: [0, -0.02, 0.0], rot: [16, 0, 0], spine1: [34, 0, 0], chest: [14, 0, 0], head: [-32, 0, 0], thigh_L: [6, 0, 4], shin_L: [40, 0, 0], foot_L: [30, 0, 0], thigh_R: [-112, 0, -12], shin_R: [118, 0, 0], foot_R: [-4, 0, 0], 'upperArm_*': [-24, 0, 20], 'foreArm_*': [-20, 0, 0], 'hand_*': [-30, 0, 0], ...OPEN, face: 'thinking' }),
  K(0.84, { hp: [0, -0.12, 0.02], rot: [6, 0, 0], spine1: [36, 0, 0], chest: [8, 0, 0], head: [-26, 0, 0], thigh_L: [-40, 0, 5], shin_L: [92, 0, 0], foot_L: [20, 0, 0], thigh_R: [-88, 0, -6], shin_R: [98, 0, 0], 'upperArm_*': [-4, 0, 22], 'foreArm_*': [-34, 0, 0], ...OPEN }),
  K(1.0, { hp: [0, -0.03, 0], spine1: [16, 0, 0], head: [-8, 0, 0], thigh_L: [-34, 0, 3], shin_L: [44, 0, 0], thigh_R: [-20, 0, -3], shin_R: [34, 0, 0], 'upperArm_*': [6, 0, 12], 'foreArm_*': [-34, 0, 0], hL: 'relaxed', hR: 'relaxed' }),
]);
/* Knee height to waist height: a foot up on it and through. */
const stepUp = clip(0.5, [
  K(0, { spine1: [14, 0, 0], thigh_L: [-20, 0, 3], shin_L: [30, 0, 0], thigh_R: [16, 0, -3], shin_R: [14, 0, 0], upperArm_L: [30, 0, 12], foreArm_L: [-50, 0, 0], upperArm_R: [-40, 0, -10], foreArm_R: [-60, 0, 0], ...FIST }),
  K(0.2, { hp: [0, -0.03, 0], spine1: [30, 0, 0], head: [-16, 0, 0], thigh_L: [-104, 0, 6], shin_L: [96, 0, 0], foot_L: [-6, 0, 0], thigh_R: [24, 0, -3], shin_R: [12, 0, 0], foot_R: [44, 0, 0], upperArm_L: [-40, 0, 26], foreArm_L: [-30, 0, 0], upperArm_R: [30, 0, -26], foreArm_R: [-40, 0, 0], hL: 'open', hR: 'open' }, 'out'),
  K(0.36, { hp: [0, -0.06, 0.01], spine1: [28, 0, 0], head: [-14, 0, 0], thigh_L: [-66, 0, 5], shin_L: [74, 0, 0], thigh_R: [-20, 0, -4], shin_R: [76, 0, 0], foot_R: [18, 0, 0], upperArm_L: [18, 0, 22], foreArm_L: [-40, 0, 0], upperArm_R: [-24, 0, -20], foreArm_R: [-50, 0, 0], ...FIST }),
  K(0.5, { hp: [0, -0.01, 0], spine1: [12, 0, 0], thigh_L: [-18, 0, 3], shin_L: [24, 0, 0], thigh_R: [-34, 0, -3], shin_R: [54, 0, 0], upperArm_L: [20, 0, 10], foreArm_L: [-50, 0, 0], upperArm_R: [-26, 0, -10], foreArm_R: [-54, 0, 0], ...FIST }),
]);
/* Hanging from the hands, looking up at them. */
const hang = clip(2.4, [0, 1.2, 2.4].map((t, i) => K(t, { hp: [0.004 * (i === 1 ? 1 : -1), 0, 0], spine1: [-6, 0, 0], chest: [-8, 0, 0], head: [-24, 0, 0], thigh_L: [-22 - 8 * (i === 1), 0, 4], shin_L: [44, 0, 0], thigh_R: [-8 + 6 * (i === 1), 0, -4], shin_R: [26, 0, 0], 'foot_*': [30, 0, 0], 'upperArm_*': [-170, 0, 12], 'foreArm_*': [-8, 0, 0], ...GRIP, face: 'weary' })), { loop: true });

/* On a ladder: only the carriage of the body; hands and feet go to the rungs. */
const ladder = clip(1, [K(0, { spine1: [8, 0, 0], chest: [-2, 0, 0], head: [-24, 0, 0], 'thigh_*': [-52, 0, 12], 'shin_*': [64, 0, 0], 'upperArm_*': [-108, 0, 14], 'foreArm_*': [-60, 0, 0], ...GRIP }), K(1, { spine1: [8, 0, 0], chest: [-2, 0, 0], head: [-24, 0, 0], 'thigh_*': [-52, 0, 12], 'shin_*': [64, 0, 0], 'upperArm_*': [-108, 0, 14], 'foreArm_*': [-60, 0, 0], ...GRIP })], { loop: true });
/* Up on a hoist: one foot in the ring, one hand on the rope, the rest of her admiring the view. */
const hoist = clip(3, [0, 1.5, 3].map((t, i) => { const s = i === 1 ? 1 : 0; return K(t, { hp: [-0.02, 0, 0], rot: [0, 8 * s, -5], hips: [0, 0, -4], spine1: [-2, 4, 6], chest: [-4, 6, 4], head: [-6 + 10 * s, 24 - 30 * s, 4], thigh_L: [-14 - 12 * s, 0, 16], shin_L: [34 + 16 * s, 0, 0], foot_L: [28, 0, 0], thigh_R: [-4, 0, 0], shin_R: [6, 0, 0], upperArm_R: [-164, 0, -6], foreArm_R: [-24, 0, 0], upperArm_L: [-4 + 6 * s, 0, 62 - 16 * s], foreArm_L: [-20, 0, 0], hR: 'grip', hL: 'open', face: 'joy' }); }), { loop: true });
/* Down a line by the satchel strap: hung out behind it, legs tucked and swinging. */
const zip = clip(1.6, [0, 0.8, 1.6].map((t, i) => { const s = i === 1 ? 1 : -1; return K(t, { rot: [-16, 0, 5 * s], spine1: [-4, 3 * s, 0], chest: [-6, 3 * s, 0], head: [6, 0, 0], thigh_L: [-58 - 8 * s, 0, 5], shin_L: [66 + 8 * s, 0, 0], thigh_R: [-44 + 8 * s, 0, -5], shin_R: [72 - 6 * s, 0, 0], 'foot_*': [22, 0, 0], 'upperArm_*': [-160, 0, 16], 'foreArm_*': [-22, 0, 0], ...GRIP, face: 'joy' }); }), { loop: true });
/* Down the slates on one hip. */
const slide = clip(1.2, [0, 0.6, 1.2].map((t, i) => { const s = i === 1 ? 1 : 0; return K(t, { hp: [0.02, -0.3 - 0.01 * s, -0.04], rot: [-22, 14, 0], spine1: [20, 0, -4], chest: [6, -8, 0], head: [0, -8, 0], thigh_L: [-78, 0, 6], shin_L: [22 + 6 * s, 0, 0], foot_L: [-6, 0, 0], thigh_R: [-96, 0, -16], shin_R: [104, 0, 0], foot_R: [6, 0, 0], upperArm_R: [30, 0, -34 - 4 * s], foreArm_R: [-16, 0, 0], hand_R: [-30, 0, 0], upperArm_L: [-46, 0, 58 + 8 * s], foreArm_L: [-34, 0, 0], ...OPEN, face: 'joy' }); }), { loop: true });

/* Down from high up with somewhere to go: over one shoulder and on to her feet. */
const TUCK = { spine1: [38, 0, 0], spine2: [30, 0, 0], chest: [22, 0, 0], neck: [30, 0, 0], head: [28, 0, 0], 'thigh_*': [-122, 0, 6], 'shin_*': [128, 0, 0], 'foot_*': [20, 0, 0], 'upperArm_*': [-64, 0, 10], 'foreArm_*': [-104, 20, 0], ...FIST };
const roll = { kind: 'locomotion', dur: 0.82, spin: true, keys: [
  K(0, { hp: [0, -0.16, 0], spine1: [34, 0, 0], chest: [10, 0, 0], head: [4, 0, 0], thigh_L: [-86, 0, 5], shin_L: [98, 0, 0], thigh_R: [-70, 0, -5], shin_R: [104, 0, 0], 'upperArm_*': [-70, 0, 14], 'foreArm_*': [-30, 0, 0], ...OPEN, lie: 0 }),
  K(0.13, { ...TUCK, rot: [62, 0, 8], hp: [0, -0.28, 0.02], 'upperArm_*': [-104, 0, 12], 'foreArm_*': [-52, 10, 0], ...OPEN, lie: 0.7 }, 'in'),
  K(0.27, { ...TUCK, rot: [140, 6, 16], hp: [0, -0.3, 0.02], lie: 1 }, 'linear'),
  K(0.41, { ...TUCK, rot: [225, 6, 10], hp: [0, -0.3, 0], lie: 1 }, 'linear'),
  K(0.55, { ...TUCK, rot: [304, 0, 2], hp: [0, -0.28, 0], thigh_L: [-112, 0, 6], shin_L: [120, 0, 0], thigh_R: [-96, 0, -6], shin_R: [134, 0, 0], head: [10, 0, 0], neck: [10, 0, 0], lie: 0.75 }, 'linear'),
  K(0.67, { rot: [352, 0, 0], hp: [0, -0.19, 0.01], spine1: [36, 0, 0], chest: [10, 0, 0], head: [-18, 0, 0], thigh_L: [-98, 0, 5], shin_L: [102, 0, 0], thigh_R: [-60, 0, -5], shin_R: [112, 0, 0], foot_R: [24, 0, 0], upperArm_L: [-30, 0, 20], foreArm_L: [-50, 0, 0], upperArm_R: [10, 0, -20], foreArm_R: [-40, 0, 0], ...FIST, lie: 0 }, 'out'),
  K(0.82, { rot: [360, 0, 0], hp: [0, -0.04, 0], spine1: [18, 0, 0], head: [-10, 0, 0], thigh_L: [-30, 0, 3], shin_L: [40, 0, 0], thigh_R: [-46, 0, -3], shin_R: [80, 0, 0], upperArm_L: [24, 0, 12], foreArm_L: [-60, 0, 0], upperArm_R: [-34, 0, -12], foreArm_R: [-64, 0, 0], ...FIST, lie: 0 }),
] };
/* And with nowhere to go. */
const thud = { kind: 'locomotion', dur: 1.15, keys: [
  K(0, { hp: [0, -0.12, 0], spine1: [24, 0, 0], 'thigh_*': [-66, 0, 9], 'shin_*': [86, 0, 0], 'upperArm_*': [-30, 0, 56], 'foreArm_*': [-30, 0, 0], face: 'fear', ...OPEN }),
  K(0.14, { hp: [0, -0.29, 0.01], spine1: [46, 0, 0], chest: [14, 0, 0], head: [-8, 0, 0], thigh_L: [-108, 0, 12], shin_L: [122, 0, 0], thigh_R: [-84, 0, -14], shin_R: [138, 0, 0], foot_R: [36, 0, 0], upperArm_R: [-58, 0, -14], foreArm_R: [-10, 0, 0], upperArm_L: [20, 0, 52], foreArm_L: [-30, 0, 0], hR: 'open', hL: 'open', face: 'pain' }, 'out'),
  K(0.5, { hp: [0, -0.27, 0.01], spine1: [42, 0, 0], chest: [10, 0, 0], head: [6, 0, 0], thigh_L: [-104, 0, 12], shin_L: [118, 0, 0], thigh_R: [-80, 0, -14], shin_R: [134, 0, 0], foot_R: [36, 0, 0], upperArm_R: [-54, 0, -12], foreArm_R: [-14, 0, 0], upperArm_L: [4, 0, 30], foreArm_L: [-50, 0, 0], hR: 'open', hL: 'cup', face: 'pain' }),
  K(0.85, { hp: [0, -0.1, 0], spine1: [26, 0, 0], head: [-6, 0, 0], thigh_L: [-58, 0, 6], shin_L: [70, 0, 0], thigh_R: [-34, 0, -6], shin_R: [66, 0, 0], upperArm_R: [-20, 0, -14], foreArm_R: [-30, 0, 0], upperArm_L: [6, 0, 20], foreArm_L: [-40, 0, 0], face: 'weary' }),
  K(1.15, { face: 'neutral' }),
] };
/* A landing that only bends the knees. */
const land = { kind: 'locomotion', dur: 0.36, keys: [
  K(0, { hp: [0, -0.05, 0], spine1: [16, 0, 0], 'thigh_*': [-44, 0, 5], 'shin_*': [56, 0, 0], 'upperArm_*': [-20, 0, 44], 'foreArm_*': [-34, 0, 0], ...OPEN }),
  K(0.1, { hp: [0, -0.13, 0], spine1: [30, 0, 0], head: [-14, 0, 0], thigh_L: [-76, 0, 6], shin_L: [96, 0, 0], thigh_R: [-64, 0, -6], shin_R: [98, 0, 0], 'upperArm_*': [16, 0, 34], 'foreArm_*': [-30, 0, 0], ...OPEN }, 'out'),
  K(0.36, { hp: [0, -0.01, 0], spine1: [6, 0, 0], 'thigh_*': [-10, 0, 3], 'shin_*': [16, 0, 0], 'upperArm_*': [4, 0, 12], 'foreArm_*': [-24, 0, 0] }),
] };

/* Worn over walking and standing. */
const balance = { kind: 'locomotion', loop: true, dur: 1.5, upper: true, keys: [
  K(0, { spine2: [2, 0, 4], chest: [2, 0, 4], head: [14, 0, -5], upperArm_L: [-8, 0, 84], foreArm_L: [-14, 0, 0], upperArm_R: [-8, 0, -66], foreArm_R: [-20, 0, 0], ...OPEN, face: 'thinking' }),
  K(0.75, { spine2: [2, 0, -4], chest: [2, 0, -4], head: [14, 0, 5], upperArm_L: [-8, 0, 66], foreArm_L: [-20, 0, 0], upperArm_R: [-8, 0, -84], foreArm_R: [-14, 0, 0], ...OPEN, face: 'thinking' }),
  K(1.5, { spine2: [2, 0, 4], chest: [2, 0, 4], head: [14, 0, -5], upperArm_L: [-8, 0, 84], foreArm_L: [-14, 0, 0], upperArm_R: [-8, 0, -66], foreArm_R: [-20, 0, 0], ...OPEN, face: 'thinking' }),
] };
const teeter = { kind: 'locomotion', loop: true, dur: 0.8, upper: true, keys: [
  K(0, { spine2: [-8, 0, 0], chest: [-10, 0, 0], head: [22, 0, 0], upperArm_L: [-90, 0, 70], foreArm_L: [-20, 0, 0], upperArm_R: [20, 0, -80], foreArm_R: [-30, 0, 0], ...OPEN, face: 'fear' }),
  K(0.4, { spine2: [-4, 0, 0], chest: [-6, 0, 0], head: [20, 0, 0], upperArm_L: [20, 0, 80], foreArm_L: [-30, 0, 0], upperArm_R: [-90, 0, -70], foreArm_R: [-20, 0, 0], ...OPEN, face: 'fear' }),
  K(0.8, { spine2: [-8, 0, 0], chest: [-10, 0, 0], head: [22, 0, 0], upperArm_L: [-90, 0, 70], foreArm_L: [-20, 0, 0], upperArm_R: [20, 0, -80], foreArm_R: [-30, 0, 0], ...OPEN, face: 'fear' }),
] };

/* ---------------------------------------------------------------- the rest of it (src/game/move/tricks.js)
 * Bodies here lean with env.tilt as well as with what is written: these are the line of her, not the angle she hangs at. */

/* Along a wall that is on her left: two long strides, the near hand trailing on the stones, the far arm out for the balance. */
const wallL = clip(0.62, [0, 0.155, 0.31, 0.465, 0.62].map((t, i) => {
  const near = [[-58, 26], [-14, 10], [30, 26], [-34, 96], [-58, 26]][i], far = [[30, 26], [-34, 96], [-58, 26], [-14, 10], [30, 26]][i], b = [0, 1, 0, 1, 0][i], w = [1, 0, -1, 0, 1][i];
  return K(t, { hp: [0, 0.012 * b, 0], hips: [6, -10 * w, 0], spine1: [10, 5 * w, 4], chest: [4, 9 * w, 5], head: [-8, 2 - 6 * w, -10], thigh_L: [near[0], 0, 7], shin_L: [near[1], 0, 0], foot_L: [near[0] > 0 ? 34 : -4, 0, 10], thigh_R: [far[0], 0, 9], shin_R: [far[1], 0, 0], foot_R: [far[0] > 0 ? 34 : -4, 0, 10], upperArm_L: [-52, 0, 62], foreArm_L: [-34, 10, 0], hand_L: [-24, 0, 0], upperArm_R: [-18 + 26 * w, 0, -76 - 8 * b], foreArm_R: [-26, -10, 0], hand_R: [-10, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'linear');
}), { loop: true });
/* A foot planted head on, the other coming up past it, hands to the wall. */
const plant = clip(0.5, [
  K(0, { hp: [0, -0.02, 0], spine1: [10, 0, 0], chest: [2, 0, 0], head: [-26, 0, 0], thigh_L: [-104, 0, 6], shin_L: [88, 0, 0], foot_L: [-22, 0, 0], thigh_R: [20, 0, -4], shin_R: [22, 0, 0], foot_R: [40, 0, 0], 'upperArm_*': [-104, 0, 24], 'foreArm_*': [-48, 0, 0], 'hand_*': [-40, 0, 0], ...OPEN, face: 'thinking' }),
  K(0.16, { hp: [0, 0.02, 0], spine1: [-6, 0, 0], chest: [-8, 0, 0], head: [-30, 0, 0], thigh_L: [-30, 0, 5], shin_L: [34, 0, 0], foot_L: [16, 0, 0], thigh_R: [-92, 0, -8], shin_R: [92, 0, 0], foot_R: [-18, 0, 0], 'upperArm_*': [-158, 0, 18], 'foreArm_*': [-22, 0, 0], 'hand_*': [-30, 0, 0], ...OPEN, face: 'thinking' }, 'out'),
  K(0.5, { hp: [0, -0.02, 0], spine1: [14, 0, 0], chest: [4, 0, 0], head: [-16, 0, 0], thigh_L: [-78, 0, 10], shin_L: [92, 0, 0], foot_L: [-10, 0, 0], thigh_R: [-104, 0, -10], shin_R: [86, 0, 0], foot_R: [-18, 0, 0], 'upperArm_*': [-112, 0, 26], 'foreArm_*': [-52, 0, 0], 'hand_*': [-40, 0, 0], ...OPEN, face: 'thinking' }),
]);
/* Off a wall: everything she has through one leg, and round to see where she's going. Runs on the arc of the leap, like `leap`. */
const kick = clip(1, [
  K(0, { hp: [0, -0.02, 0], rot: [16, 0, 0], hips: [8, 10, 0], spine1: [16, -10, 0], chest: [8, -10, 0], head: [-18, 6, 0], thigh_L: [-84, 0, 6], shin_L: [104, 0, 0], thigh_R: [26, 0, -4], shin_R: [44, 0, 0], foot_R: [10, 0, 0], upperArm_L: [38, 0, 34], foreArm_L: [-50, 0, 0], upperArm_R: [-54, 0, -26], foreArm_R: [-60, 0, 0], ...FIST, face: 'thinking' }),
  K(0.16, { hp: [0, 0.01, 0], rot: [12, 0, 0], hips: [2, -8, 0], spine1: [-6, 8, 0], chest: [-14, 8, 0], head: [-12, 0, 0], thigh_L: [-92, 0, 8], shin_L: [70, 0, 0], thigh_R: [40, 0, -6], shin_R: [6, 0, 0], foot_R: [48, 0, 0], toe_R: [-20, 0, 0], upperArm_L: [-20, 0, 86], foreArm_L: [-18, 0, 0], upperArm_R: [-118, 0, -38], foreArm_R: [-18, 0, 0], ...OPEN, face: 'joy' }, 'out'),
  K(0.5, { hp: [0, 0.01, 0], rot: [2, 0, 0], hips: [-4, 0, 0], spine1: [12, 0, 0], chest: [2, 0, 0], head: [2, 0, 0], thigh_L: [-96, 0, 10], shin_L: [92, 0, 0], thigh_R: [-34, 0, -8], shin_R: [92, 0, 0], 'foot_*': [18, 0, 0], upperArm_L: [-40, 0, 78], foreArm_L: [-30, 0, 0], upperArm_R: [-74, 0, -64], foreArm_R: [-26, 0, 0], ...OPEN, face: 'joy' }),
  K(0.8, { spine1: [16, 0, 0], chest: [6, 0, 0], head: [6, 0, 0], thigh_L: [-66, 0, 5], shin_L: [24, 0, 0], thigh_R: [-44, 0, -5], shin_R: [40, 0, 0], 'foot_*': [6, 0, 0], 'upperArm_*': [-50, 0, 54], 'foreArm_*': [-30, 10, 0], ...OPEN, face: 'thinking' }),
  K(1, { hp: [0, -0.05, 0], hips: [10, 0, 0], spine1: [24, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], thigh_L: [-64, 0, 5], shin_L: [58, 0, 0], thigh_R: [-46, 0, -5], shin_R: [62, 0, 0], 'upperArm_*': [-16, 0, 48], 'foreArm_*': [-42, 10, 0], face: 'thinking', ...OPEN }),
]);
/* Once to and fro on a bar: 0 right behind it, a quarter under it going on, a half out in front, three quarters under it coming back. */
const swing = clip(1, [
  K(0, { hp: [0, 0, -0.01], spine1: [-10, 0, 0], chest: [-16, 0, 0], head: [-6, 0, 0], thigh_L: [22, 0, 4], shin_L: [54, 0, 0], thigh_R: [12, 0, -4], shin_R: [72, 0, 0], 'foot_*': [40, 0, 0], 'upperArm_*': [-172, 0, 9], 'foreArm_*': [-6, 0, 0], ...GRIP, face: 'thinking' }),
  K(0.25, { hp: [0, 0, 0], spine1: [2, 0, 0], chest: [-4, 0, 0], head: [-14, 0, 0], thigh_L: [-14, 0, 3], shin_L: [12, 0, 0], thigh_R: [-6, 0, -3], shin_R: [20, 0, 0], 'foot_*': [34, 0, 0], 'upperArm_*': [-174, 0, 9], 'foreArm_*': [-4, 0, 0], ...GRIP, face: 'joy' }),
  K(0.5, { hp: [0, 0.01, 0.02], spine1: [16, 0, 0], chest: [6, 0, 0], head: [2, 0, 0], thigh_L: [-74, 0, 4], shin_L: [20, 0, 0], thigh_R: [-60, 0, -4], shin_R: [30, 0, 0], 'foot_*': [30, 0, 0], 'upperArm_*': [-162, 0, 10], 'foreArm_*': [-12, 0, 0], ...GRIP, face: 'joy' }),
  K(0.75, { hp: [0, 0, 0], spine1: [4, 0, 0], chest: [-4, 0, 0], head: [-10, 0, 0], thigh_L: [-26, 0, 4], shin_L: [40, 0, 0], thigh_R: [-16, 0, -4], shin_R: [52, 0, 0], 'foot_*': [36, 0, 0], 'upperArm_*': [-172, 0, 9], 'foreArm_*': [-6, 0, 0], ...GRIP, face: 'thinking' }),
  K(1, { hp: [0, 0, -0.01], spine1: [-10, 0, 0], chest: [-16, 0, 0], head: [-6, 0, 0], thigh_L: [22, 0, 4], shin_L: [54, 0, 0], thigh_R: [12, 0, -4], shin_R: [72, 0, 0], 'foot_*': [40, 0, 0], 'upperArm_*': [-172, 0, 9], 'foreArm_*': [-6, 0, 0], ...GRIP, face: 'thinking' }),
], { loop: true });
/* Let go of: long and open, chest first, and the feet looking for the ground at the end of it. On the arc. */
const fly = clip(1, [
  K(0, { hp: [0, 0, 0], spine1: [8, 0, 0], chest: [-2, 0, 0], head: [-10, 0, 0], thigh_L: [-58, 0, 4], shin_L: [16, 0, 0], thigh_R: [-42, 0, -4], shin_R: [26, 0, 0], 'foot_*': [34, 0, 0], 'upperArm_*': [-158, 0, 16], 'foreArm_*': [-14, 0, 0], ...OPEN, face: 'joy' }),
  K(0.26, { hp: [0, 0.01, 0], spine1: [-8, 0, 0], chest: [-18, 0, 0], head: [-10, 0, 0], thigh_L: [-34, 0, 6], shin_L: [40, 0, 0], thigh_R: [18, 0, -6], shin_R: [48, 0, 0], 'foot_*': [38, 0, 0], 'upperArm_*': [-96, 0, 72], 'foreArm_*': [-14, 0, 0], 'hand_*': [-14, 0, 0], ...OPEN, face: 'joy' }, 'out'),
  K(0.55, { hp: [0, 0.01, 0], spine1: [4, 0, 0], chest: [-6, 0, 0], head: [6, 0, 0], thigh_L: [-78, 0, 8], shin_L: [70, 0, 0], thigh_R: [-24, 0, -8], shin_R: [78, 0, 0], 'foot_*': [18, 0, 0], 'upperArm_*': [-38, 0, 84], 'foreArm_*': [-22, 0, 0], ...OPEN, face: 'joy' }),
  K(0.82, { spine1: [16, 0, 0], chest: [6, 0, 0], head: [8, 0, 0], thigh_L: [-66, 0, 5], shin_L: [24, 0, 0], thigh_R: [-46, 0, -5], shin_R: [36, 0, 0], 'foot_*': [8, 0, 0], 'upperArm_*': [-44, 0, 54], 'foreArm_*': [-30, 10, 0], ...OPEN, face: 'thinking' }),
  K(1, { hp: [0, -0.05, 0], hips: [10, 0, 0], spine1: [24, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], thigh_L: [-64, 0, 5], shin_L: [58, 0, 0], thigh_R: [-46, 0, -5], shin_R: [62, 0, 0], 'upperArm_*': [-16, 0, 48], 'foreArm_*': [-42, 10, 0], face: 'thinking', ...OPEN }),
]);
/* Because she can: once over forwards, on the arc. Only when it is all going very well. */
const TUCKED = { spine1: [34, 0, 0], spine2: [22, 0, 0], chest: [16, 0, 0], neck: [18, 0, 0], head: [16, 0, 0], 'thigh_*': [-118, 0, 8], 'shin_*': [122, 0, 0], 'foot_*': [30, 0, 0], 'upperArm_*': [-52, 0, 14], 'foreArm_*': [-92, 16, 0], ...FIST };
const flip_ = clip(1, [
  K(0, { spine1: [-6, 0, 0], chest: [-10, 0, 0], head: [-12, 0, 0], thigh_L: [-40, 0, 4], shin_L: [20, 0, 0], thigh_R: [-20, 0, -4], shin_R: [28, 0, 0], 'foot_*': [36, 0, 0], 'upperArm_*': [-160, 0, 18], 'foreArm_*': [-14, 0, 0], ...OPEN, face: 'joy' }),
  K(0.2, { ...TUCKED, rot: [62, 0, 0], 'upperArm_*': [-96, 0, 22], 'foreArm_*': [-60, 0, 0], 'thigh_*': [-92, 0, 6], 'shin_*': [96, 0, 0], face: 'joy' }, 'in'),
  K(0.4, { ...TUCKED, rot: [178, 0, 0] }, 'linear'),
  K(0.6, { ...TUCKED, rot: [292, 0, 0] }, 'linear'),
  K(0.78, { rot: [348, 0, 0], spine1: [14, 0, 0], head: [10, 0, 0], thigh_L: [-70, 0, 6], shin_L: [44, 0, 0], thigh_R: [-50, 0, -6], shin_R: [58, 0, 0], 'upperArm_*': [-40, 0, 70], 'foreArm_*': [-26, 0, 0], ...OPEN, face: 'joy' }, 'out'),
  K(1, { rot: [360, 0, 0], hp: [0, -0.05, 0], hips: [10, 0, 0], spine1: [24, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], thigh_L: [-64, 0, 5], shin_L: [58, 0, 0], thigh_R: [-46, 0, -5], shin_R: [62, 0, 0], 'upperArm_*': [-16, 0, 48], 'foreArm_*': [-42, 10, 0], ...OPEN, face: 'thinking' }),
], { spin: true });
/* Into the cloth, and thrown off it: a star at the top. */
const dip = clip(0.13, [
  K(0, { hp: [0, -0.04, 0], spine1: [16, 0, 0], 'thigh_*': [-50, 0, 9], 'shin_*': [62, 0, 0], 'foot_*': [8, 0, 0], 'upperArm_*': [-10, 0, 56], 'foreArm_*': [-30, 0, 0], ...OPEN, face: 'joy' }),
  K(0.065, { hp: [0, -0.1, 0], spine1: [28, 0, 0], head: [-18, 0, 0], 'thigh_*': [-86, 0, 12], 'shin_*': [104, 0, 0], 'foot_*': [-6, 0, 0], 'upperArm_*': [34, 0, 40], 'foreArm_*': [-30, 0, 0], ...OPEN, face: 'joy' }),
  K(0.13, { hp: [0, -0.03, 0], spine1: [6, 0, 0], head: [-16, 0, 0], 'thigh_*': [-30, 0, 9], 'shin_*': [40, 0, 0], 'foot_*': [30, 0, 0], 'upperArm_*': [-60, 0, 44], 'foreArm_*': [-24, 0, 0], ...OPEN, face: 'joy' }),
]);
const star = clip(1, [
  K(0, { hp: [0, 0, 0], spine1: [-2, 0, 0], head: [-14, 0, 0], 'thigh_*': [4, 0, 5], 'shin_*': [10, 0, 0], 'foot_*': [46, 0, 0], 'upperArm_*': [-130, 0, 30], 'foreArm_*': [-18, 0, 0], ...OPEN, face: 'joy' }),
  K(0.28, { hp: [0, 0.01, 0], spine1: [-6, 0, 0], chest: [-12, 0, 0], head: [-10, 0, 0], thigh_L: [-26, 0, 26], shin_L: [16, 0, 0], thigh_R: [10, 0, -24], shin_R: [26, 0, 0], 'foot_*': [36, 0, 0], 'upperArm_*': [-104, 0, 74], 'foreArm_*': [-10, 0, 0], 'hand_*': [-16, 0, 0], ...OPEN, face: 'joy' }, 'out'),
  K(0.55, { hp: [0, 0.01, 0], spine1: [10, 0, 0], chest: [0, 0, 0], head: [6, 0, 0], thigh_L: [-88, 0, 14], shin_L: [86, 0, 0], thigh_R: [-70, 0, -14], shin_R: [92, 0, 0], 'foot_*': [22, 0, 0], 'upperArm_*': [-48, 0, 82], 'foreArm_*': [-26, 0, 0], ...OPEN, face: 'joy' }),
  K(0.82, { spine1: [16, 0, 0], chest: [6, 0, 0], head: [8, 0, 0], thigh_L: [-66, 0, 5], shin_L: [24, 0, 0], thigh_R: [-46, 0, -5], shin_R: [36, 0, 0], 'foot_*': [8, 0, 0], 'upperArm_*': [-44, 0, 58], 'foreArm_*': [-30, 10, 0], ...OPEN, face: 'thinking' }),
  K(1, { hp: [0, -0.05, 0], hips: [10, 0, 0], spine1: [24, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], thigh_L: [-64, 0, 5], shin_L: [58, 0, 0], thigh_R: [-46, 0, -5], shin_R: [62, 0, 0], 'upperArm_*': [-16, 0, 48], 'foreArm_*': [-42, 10, 0], face: 'thinking', ...OPEN }),
]);
/* Down a pole: held off it with the arms, shins and insteps doing the braking. */
const pole = clip(1.4, [0, 0.7, 1.4].map((t, i) => { const s = i === 1 ? 1 : 0; return K(t, { hp: [0, 0, 0], spine1: [10, 0, 0], chest: [2, -6, 0], head: [6, 20 - 12 * s, 0], thigh_L: [-74 - 4 * s, 10, -2], shin_L: [84, 0, 0], foot_L: [30, 0, 0], thigh_R: [-58 + 4 * s, -10, 2], shin_R: [76, 0, 0], foot_R: [34, 0, 0], upperArm_R: [-142, 0, -6], foreArm_R: [-34, 0, 0], upperArm_L: [-84, 0, 6], foreArm_L: [-60, 0, 0], ...GRIP, face: 'joy' }); }), { loop: true });
/* Hanging with her feet on the wall. */
const hangWall = clip(2.2, [0, 1.1, 2.2].map((t, i) => { const s = i === 1 ? 1 : 0; return K(t, { hp: [0, 0, -0.025], rot: [-4, 0, 0], spine1: [4, 0, 0], chest: [-6, 0, 0], head: [-26 + 3 * s, 0, 0], thigh_L: [-66 - 3 * s, 0, 9], shin_L: [72, 0, 0], foot_L: [-14, 0, 0], thigh_R: [-46, 0, -8], shin_R: [58, 0, 0], foot_R: [-8, 0, 0], 'upperArm_*': [-166, 0, 12], 'foreArm_*': [-12 - 3 * s, 0, 0], ...GRIP, face: 'thinking' }); }), { loop: true });
/* Over an edge backwards: a hand down, round, and let down on to straight arms. */
const lower = clip(0.55, [
  K(0, { hp: [0, -0.05, 0], spine1: [22, 0, 0], head: [6, 0, 0], thigh_L: [-60, 0, 5], shin_L: [72, 0, 0], thigh_R: [-34, 0, -4], shin_R: [60, 0, 0], 'upperArm_*': [-30, 0, 24], 'foreArm_*': [-30, 0, 0], ...OPEN, face: 'thinking' }),
  K(0.2, { hp: [0, -0.1, -0.02], spine1: [46, 0, 0], chest: [14, 0, 0], head: [-22, 0, 0], thigh_L: [-94, 0, 7], shin_L: [104, 0, 0], thigh_R: [-20, 0, -5], shin_R: [58, 0, 0], 'upperArm_*': [-66, 0, 16], 'foreArm_*': [-26, 0, 0], 'hand_*': [-30, 0, 0], ...OPEN, face: 'thinking' }, 'out'),
  K(0.4, { hp: [0, -0.02, 0], spine1: [18, 0, 0], head: [-26, 0, 0], thigh_L: [-52, 0, 7], shin_L: [66, 0, 0], thigh_R: [-26, 0, -7], shin_R: [46, 0, 0], 'upperArm_*': [-128, 0, 14], 'foreArm_*': [-44, 0, 0], ...GRIP, face: 'thinking' }),
  K(0.55, { hp: [0, 0, -0.02], spine1: [2, 0, 0], chest: [-6, 0, 0], head: [-26, 0, 0], thigh_L: [-62, 0, 9], shin_L: [70, 0, 0], thigh_R: [-42, 0, -8], shin_R: [56, 0, 0], 'upperArm_*': [-166, 0, 12], 'foreArm_*': [-12, 0, 0], ...GRIP, face: 'thinking' }),
]);
/* Let go of an edge on purpose: eyes down, hands ready for the next one. */
const drop = clip(1, [
  K(0, { spine1: [2, 0, 0], head: [-16, 0, 0], thigh_L: [-44, 0, 6], shin_L: [52, 0, 0], thigh_R: [-26, 0, -6], shin_R: [44, 0, 0], 'upperArm_*': [-160, 0, 14], 'foreArm_*': [-14, 0, 0], ...OPEN, face: 'thinking' }),
  K(0.35, { spine1: [12, 0, 0], head: [24, 0, 0], thigh_L: [-28, 0, 8], shin_L: [30, 0, 0], thigh_R: [-14, 0, -8], shin_R: [30, 0, 0], 'foot_*': [20, 0, 0], 'upperArm_*': [-112, 0, 34], 'foreArm_*': [-52, 0, 0], ...OPEN, face: 'thinking' }, 'out'),
  K(1, { spine1: [14, 0, 0], head: [28, 0, 0], thigh_L: [-36, 0, 6], shin_L: [36, 0, 0], thigh_R: [-24, 0, -6], shin_R: [36, 0, 0], 'foot_*': [12, 0, 0], 'upperArm_*': [-96, 0, 40], 'foreArm_*': [-56, 0, 0], ...OPEN, face: 'thinking' }),
]);

export const CLIMB_CLIPS = { wallL, wallR: flip(wallL), plant, plantR: flip(plant), kick, kickR: flip(kick), swing, fly, flip: flip_, dip, star, pole, hangWall, lower, drop, leap, leapR: flip(leap), spring, falling, vault, vaultR: flip(vault), mantle, mantleR: flip(mantle), stepUp, stepUpR: flip(stepUp), hang, ladder, hoist, zip, slide, roll, thud, land, balance, teeter };
