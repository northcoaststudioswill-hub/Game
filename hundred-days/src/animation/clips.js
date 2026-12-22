/**
 * Keyframed clip library.
 *
 * Clips are authored as a few strong theatrical key poses (anticipation,
 * action, follow-through, settle) over the neutral pose, interpolated with
 * Catmull-Rom splines per channel. Overlapping action comes for free: the
 * animator samples distal joints slightly later than proximal ones.
 *
 * Key spec extras:
 *   hp: hips offset [x,y,z] in fractions of height    rot: whole-body rotation at the hips (deg)
 *   face: expression name                              hL / hR: hand shape names
 *   seat: 0..1 pelvis rests on the seat height          lie: 0..1 lowest body part rests on the surface
 *   prop: { L|R: propName | null }                     ik: { R: 'handle' } arm IK target names
 *   at: { R: [x, y, z] }    where the palm is, in the body's own frame (x left, y up, z ahead) in metres for a 1.72 m
 *                           body; `abs: true` on the clip keeps true metres (a bench top, a pump handle). Interpolated
 *                           through space, so a hand keeps its path whoever's arm it is on.
 *   aim: { R: [x, y, z] }   where the thumb end of a held tool points      fing: { R: [...] } where the fingers point
 *   along: { L: d }         the hand slides on the tool the other hand holds, d metres from it towards the thumb end
 *
 * Clip options: loop, dur, kind ('locomotion' | 'social' | 'daily' | 'conflict'),
 *   talk (procedural speech), rootYaw (deg turned over the clip), gait ('walk'|'run'),
 *   upper (true: usable as an upper-body overlay on locomotion).
 */
import { expand, mirrorSpec } from './pose.js';
import { CLIMB_CLIPS } from './clips-climb.js';

const K = (t, s, ease = 'inOut') => ({ t, s: expand(s), ease });

/* Standing. Weight rests on one hip, the other knee is soft, shoulders counter the hips. */
const STAND = { hp: [0.013, 0, 0], hips: [0, 5, 3.2], spine1: [1, -2, -2.4], spine2: [0, -1.5, -1.6], chest: [-1, -2, 1.6], neck: [1, 0, -0.6], head: [2, 3, -1], thigh_L: [1, 2, -2.6], shin_L: [1, 0, 0], thigh_R: [-9, -9, -4.5], shin_R: [16, 0, 0], foot_R: [-5, 0, 0], upperArm_L: [4, 8, 4], foreArm_L: [-13, 12, 0], upperArm_R: [1, -5, -4], foreArm_R: [-19, -14, 0], face: 'neutral', hL: 'relaxed', hR: 'relaxed' };
/** Two long rests with a quick change of weight between them. more: joints laid over both. */
function standing(hold, more = {}, base = STAND) {
  const a = { ...expand(base), ...expand(more) }, m = { ...mirrorSpec(expand(base)), ...expand(more) };
  const drift = (s, k) => ({ ...s, head: [s.head[0] + 1.5, s.head[1] + 7 * k, s.head[2] - k], chest: [s.chest[0], s.chest[1] + 1.5 * k, s.chest[2]], hp: [s.hp[0] * 1.12, s.hp[1], s.hp[2]] });
  const T = hold + 1.1;
  return [{ t: 0, s: a, ease: 'inOut' }, { t: hold * 0.55, s: drift(a, 1), ease: 'inOut' }, { t: hold, s: a, ease: 'inOut' }, { t: T, s: m, ease: 'inOut' }, { t: T + hold * 0.45, s: drift(m, -1), ease: 'inOut' }, { t: T + hold, s: m, ease: 'inOut' }, { t: 2 * T, s: a, ease: 'inOut' }];
}
const idleClip = (hold, more, base) => ({ kind: 'locomotion', loop: true, dur: 2 * (hold + 1.1), keys: standing(hold, more, base) });
const HIP_L = { upperArm_L: [64, -35, 46], foreArm_L: [-95, 0, 0], hand_L: [0, 0, 20] };
/** How each trade stands. The animator swaps these in for 'idle' by the citizen's bearing. */
export const IDLES = {
  watch: idleClip(6, { ...HIP_L, hL: 'fist', spine1: [-2, 0, 0], chest: [-3, 0, 0] }, { ...STAND, hp: [0.004, 0, 0], hips: [0, 2, 0.8], spine1: [0, 0, -0.6], spine2: [0, 0, -0.4], chest: [-2, -1, 0.4], thigh_L: [0, 6, 4], thigh_R: [-2, -8, -6], shin_R: [4, 0, 0], foot_R: [-2, 0, 0], neck: [-1, 0, 0], head: [0, 5, 0] }),
  /** Under a cloak the arms stay down. */
  cloaked: idleClip(6, { 'upperArm_*': [2, 8, 5], 'foreArm_*': [-14, 10, 0], spine1: [-1, 0, 0] }),
  gentry: idleClip(5, { upperArm_R: [13, 45, -25], foreArm_R: [-118, -20, 0], hand_R: [0, 0, -10], hR: 'cup', upperArm_L: [14, 10, 6], foreArm_L: [-20, 10, 0] }),
  scholar: idleClip(5, { 'upperArm_*': [-15, -32, 6], 'foreArm_*': [-76, -42, 0], 'hand_*': [0, 0, -8], hL: 'relaxed', hR: 'cup', neck: [5, 0, 0], head: [5, 4, 2] }),
  merchant: idleClip(4, { ...HIP_L, hL: 'relaxed', upperArm_R: [-4, -8, -8], foreArm_R: [-34, -20, 0], spine1: [-3, 0, 0] }),
  worker: idleClip(5, { 'upperArm_*': [2, 14, 7], 'foreArm_*': [-24, 18, 0], hL: 'cup', hR: 'cup' }),
  youth: { kind: 'locomotion', loop: true, dur: 3.6, keys: [
    K(0, { ...STAND, hips: [0, 8, 4], head: [-4, 14, 3], 'upperArm_*': [-4, 10, 8], 'foreArm_*': [-26, 14, 0], face: 'content' }),
    K(0.5, { ...STAND, hp: [0.004, 0.012, 0], 'foot_*': [16, 0, 0], thigh_R: [-4, 0, -2], shin_R: [6, 0, 0], head: [-6, 4, 0], 'upperArm_*': [8, 10, 10], 'foreArm_*': [-18, 12, 0], face: 'content' }, 'out'),
    K(0.95, { ...mirrorSpec(STAND), hips: [0, -8, -4], head: [-2, -16, -3], 'upperArm_*': [2, 10, 8], 'foreArm_*': [-28, 14, 0], face: 'content' }),
    K(2.1, { ...mirrorSpec(STAND), hips: [0, -8, -4], head: [2, -20, -4], 'upperArm_*': [0, 10, 8], 'foreArm_*': [-30, 14, 0], face: 'neutral' }),
    K(2.6, { ...STAND, hp: [0, 0.004, 0], thigh_R: [-2, 0, -2], shin_R: [3, 0, 0], head: [-3, 0, 0], 'upperArm_*': [-10, 10, 8], 'foreArm_*': [-24, 14, 0], face: 'joy' }),
    K(3.6, { ...STAND, hips: [0, 8, 4], head: [-4, 14, 3], 'upperArm_*': [-4, 10, 8], 'foreArm_*': [-26, 14, 0], face: 'content' })] },
  elder: idleClip(6, { hp: [0.005, -0.012, -0.006], 'shin_*': [12, 0, 0], 'thigh_*': [-9, 4, 2], neck: [-6, 0, 0], head: [-8, 3, 0], upperArm_L: [-4, 8, 5], foreArm_L: [-30, 24, 0], upperArm_R: [-14, 0, -12], foreArm_R: [-30, 0, 0], hR: 'grip' }, { ...STAND, hips: [0, 3, 1.6], spine1: [2, -1, -1], spine2: [1, 0, -0.6], chest: [0, 0, 0.6] }),
  drifter: idleClip(5, { 'upperArm_*': [-10, -30, 5], 'foreArm_*': [-82, -52, 0], hL: 'cup', hR: 'cup', 'clav_*': [0, -6, 5], neck: [8, 0, 0], head: [6, 5, 2], spine2: [5, 0, 0] }),
};

export const CLIPS = {
  /* ---------------- locomotion ---------------- */
  idle: idleClip(4.4, {}),
  walk: { kind: 'locomotion', loop: true, gait: 'walk', dur: 1.1, keys: [] },
  run: { kind: 'locomotion', loop: true, gait: 'run', dur: 0.72, keys: [] },
  turnLeft: {
    kind: 'locomotion', dur: 1.0, rootYaw: 90, keys: [
      K(0, {}),
      K(0.18, { 'head': [0, 30, 0], neck: [0, 12, 0], chest: [0, 8, 0] }),
      K(0.4, { head: [0, 18, 0], 'thigh_L': [-30, 18, 6], 'shin_L': [45, 0, 0], 'foot_L': [-6, 0, 0], hips: [0, 10, -3] }),
      K(0.65, { 'thigh_R': [-28, -10, -5], 'shin_R': [42, 0, 0], hips: [0, 4, 3] }),
      K(1.0, {}),
    ],
  },
  turnRight: null, // mirrored below
  stop: {
    kind: 'locomotion', dur: 0.75, keys: [
      K(0, { spine1: [9, 0, 0], chest: [4, 0, 0], 'upperArm_*': [-14, 0, 9], 'foreArm_*': [-25, 8, 0], 'thigh_L': [-20, 0, 2], 'shin_L': [10, 0, 0], 'thigh_R': [12, 0, -2], 'shin_R': [20, 0, 0] }),
      K(0.3, { spine1: [-3, 0, 0], chest: [-2, 0, 0], 'upperArm_*': [6, 0, 8], 'foreArm_*': [-14, 8, 0], 'thigh_L': [-6, 0, 2], 'thigh_R': [2, 0, -2], 'shin_R': [8, 0, 0] }, 'out'),
      K(0.75, {}),
    ],
  },
  crouch: {
    kind: 'locomotion', loop: true, dur: 3, keys: [
      K(0, { hp: [0, -0.2, -0.02], 'thigh_*': [-100, 0, 14], 'shin_*': [125, 0, 0], spine1: [22, 0, 0], spine2: [12, 0, 0], chest: [6, 0, 0], neck: [-12, 0, 0], head: [-10, 0, 0], 'upperArm_*': [-42, 0, 14], 'foreArm_*': [-48, 6, 0], face: 'thinking' }),
      K(1.5, { hp: [0, -0.205, -0.02], 'thigh_*': [-102, 0, 14], 'shin_*': [127, 0, 0], spine1: [23, 0, 0], spine2: [12, 0, 0], chest: [6, 0, 0], neck: [-12, 6, 0], head: [-10, 10, 0], 'upperArm_*': [-42, 0, 14], 'foreArm_*': [-50, 6, 0], face: 'thinking' }),
      K(3, { hp: [0, -0.2, -0.02], 'thigh_*': [-100, 0, 14], 'shin_*': [125, 0, 0], spine1: [22, 0, 0], spine2: [12, 0, 0], chest: [6, 0, 0], neck: [-12, 0, 0], head: [-10, 0, 0], 'upperArm_*': [-42, 0, 14], 'foreArm_*': [-48, 6, 0], face: 'thinking' }),
    ],
  },
  stumble: {
    kind: 'locomotion', dur: 1.4, keys: [
      K(0, {}),
      K(0.16, { spine1: [24, 0, 0], chest: [10, 0, 0], head: [-18, 0, 0], 'upperArm_*': [-70, 0, 42], 'foreArm_*': [-30, 0, 0], 'thigh_R': [26, 0, -4], 'shin_R': [40, 0, 0], hp: [0, -0.01, 0.02], face: 'fear', hL: 'open', hR: 'open' }, 'snap'),
      K(0.45, { spine1: [18, 0, 0], chest: [6, 0, 0], head: [-10, 0, 0], 'upperArm_*': [-40, 0, 55], 'foreArm_*': [-20, 0, 0], 'thigh_L': [-48, 0, 6], 'shin_L': [40, 0, 0], 'thigh_R': [16, 0, -4], 'shin_R': [18, 0, 0], hp: [0, -0.035, 0.05], face: 'fear', hL: 'open', hR: 'open' }),
      K(0.85, { spine1: [6, 0, 0], head: [3, 0, 0], 'upperArm_*': [-12, 0, 18], 'foreArm_*': [-20, 0, 0], 'thigh_L': [-12, 0, 2], 'shin_L': [12, 0, 0], hp: [0, -0.01, 0.02], face: 'surprise' }),
      K(1.4, { face: 'neutral' }),
    ],
  },
  fall: {
    kind: 'locomotion', dur: 1.8, keys: [
      K(0, { lie: 0 }),
      K(0.25, { spine1: [-14, 0, 0], head: [-15, 0, 0], 'upperArm_*': [-130, 0, 40], 'foreArm_*': [-30, 0, 0], 'shin_*': [25, 0, 0], 'thigh_*': [-12, 0, 6], hp: [0, -0.03, 0], face: 'fear', hL: 'open', hR: 'open', lie: 0 }, 'snap'),
      K(0.65, { rot: [-45, 0, 0], spine1: [10, 0, 0], head: [20, 0, 0], 'upperArm_*': [-60, 0, 60], 'foreArm_*': [-40, 0, 0], 'thigh_*': [-55, 0, 10], 'shin_*': [60, 0, 0], hp: [0, -0.3, -0.05], face: 'fear', lie: 0.5 }, 'in'),
      K(1.05, { rot: [-88, 0, 0], spine1: [6, 0, 0], head: [12, 0, 0], 'upperArm_*': [-30, 0, 70], 'foreArm_*': [-25, 0, 0], 'thigh_*': [-30, 0, 10], 'shin_*': [40, 0, 0], hp: [0, -0.45, -0.1], face: 'pain', lie: 1 }, 'in'),
      K(1.8, { rot: [-90, 0, 0], spine1: [0, 0, 0], head: [-6, 12, 0], 'upperArm_*': [-15, 0, 38], 'foreArm_*': [-20, 0, 0], 'thigh_*': [-10, 0, 8], 'shin_*': [18, 0, 0], hp: [0, -0.45, -0.1], face: 'pain', lie: 1 }, 'out'),
    ],
  },
  getUp: {
    kind: 'locomotion', dur: 2.4, keys: [
      K(0, { rot: [-90, 0, 0], head: [-6, 12, 0], 'upperArm_*': [-15, 0, 38], 'foreArm_*': [-20, 0, 0], 'thigh_*': [-10, 0, 8], 'shin_*': [18, 0, 0], hp: [0, -0.45, -0.1], face: 'weary', lie: 1 }),
      K(0.6, { rot: [-30, 0, 0], spine1: [20, 0, 0], head: [14, 0, 0], 'upperArm_*': [30, 0, 20], 'foreArm_*': [-10, 0, 0], 'thigh_*': [-80, 0, 10], 'shin_*': [110, 0, 0], hp: [0, -0.4, -0.05], hL: 'open', hR: 'open', face: 'weary', lie: 1 }),
      K(1.3, { rot: [0, 0, 0], spine1: [30, 0, 0], head: [-10, 0, 0], 'thigh_L': [-95, 0, 10], 'shin_L': [95, 0, 0], 'thigh_R': [-10, 0, -6], 'shin_R': [125, 0, 0], 'foot_R': [40, 0, 0], 'upperArm_L': [-40, 0, 10], 'foreArm_L': [-60, 0, 0], 'upperArm_R': [-10, 0, -10], hp: [0, -0.27, 0], face: 'weary', lie: 0 }),
      K(1.9, { spine1: [16, 0, 0], 'thigh_L': [-45, 0, 6], 'shin_L': [50, 0, 0], 'thigh_R': [-8, 0, -4], 'shin_R': [30, 0, 0], 'upperArm_L': [-20, 0, 10], 'foreArm_L': [-40, 0, 0], hp: [0, -0.07, 0], lie: 0 }),
      K(2.4, { face: 'neutral', lie: 0 }),
    ],
  },

  /* ---------------- social ---------------- */
  talk: {
    kind: 'social', loop: true, dur: 3.6, talk: true, upper: true, keys: [
      K(0, { 'upperArm_R': [-28, -10, -14], 'foreArm_R': [-78, -40, 0], 'hand_R': [0, 0, 18], 'upperArm_L': [2, 0, 8], chest: [0, -4, 0], head: [0, -6, 2], hR: 'open', face: 'content' }),
      K(0.9, { 'upperArm_R': [-36, -15, -32], 'foreArm_R': [-55, -55, 0], 'hand_R': [0, 0, 28], 'upperArm_L': [-16, 0, 10], 'foreArm_L': [-55, 30, 0], chest: [0, 4, 0], head: [4, 5, -2], hR: 'open', hL: 'cup', face: 'joy' }),
      K(1.9, { 'upperArm_R': [-20, 0, -10], 'foreArm_R': [-70, -20, 0], 'upperArm_L': [-28, 8, 14], 'foreArm_L': [-70, 50, 0], 'hand_L': [0, 0, 20], chest: [0, 6, 0], head: [-3, 8, 0], hR: 'relaxed', hL: 'open', face: 'content' }),
      K(2.8, { 'upperArm_R': [-32, -12, -22], 'foreArm_R': [-90, -45, 0], 'hand_R': [0, 0, 10], 'upperArm_L': [-4, 0, 9], 'foreArm_L': [-30, 10, 0], head: [6, -4, 3], hR: 'point', face: 'thinking' }),
      K(3.6, { 'upperArm_R': [-28, -10, -14], 'foreArm_R': [-78, -40, 0], 'hand_R': [0, 0, 18], 'upperArm_L': [2, 0, 8], chest: [0, -4, 0], head: [0, -6, 2], hR: 'open', face: 'content' }),
    ],
  },
  listen: {
    kind: 'social', loop: true, dur: 4.4, upper: true, keys: [
      K(0, { head: [3, 0, 6], neck: [2, 0, 3], 'upperArm_L': [6, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hips: [0, 0, 3], 'thigh_R': [-3, 0, -4], 'shin_R': [8, 0, 0], face: 'content', hL: 'relaxed' }),
      K(1.2, { head: [12, 0, 5], neck: [4, 0, 3], 'upperArm_L': [6, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hips: [0, 0, 3], 'thigh_R': [-3, 0, -4], 'shin_R': [8, 0, 0], face: 'content' }, 'out'),
      K(1.6, { head: [2, 0, 6], neck: [2, 0, 3], 'upperArm_L': [6, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hips: [0, 0, 3], 'thigh_R': [-3, 0, -4], 'shin_R': [8, 0, 0], face: 'thinking' }),
      K(2.9, { head: [11, 0, 4], neck: [4, 0, 3], 'upperArm_L': [6, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hips: [0, 0, 3], 'thigh_R': [-3, 0, -4], 'shin_R': [8, 0, 0], face: 'content' }, 'out'),
      K(4.4, { head: [3, 0, 6], neck: [2, 0, 3], 'upperArm_L': [6, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hips: [0, 0, 3], 'thigh_R': [-3, 0, -4], 'shin_R': [8, 0, 0], face: 'content' }),
    ],
  },
  point: {
    kind: 'social', dur: 1.8, upper: true, keys: [
      K(0, {}),
      K(0.3, { 'upperArm_R': [6, 0, -14], 'foreArm_R': [-55, -20, 0], chest: [0, 8, 0], head: [0, -10, 0], hR: 'relaxed' }, 'in'),
      K(0.55, { 'upperArm_R': [-84, 0, -22], 'foreArm_R': [-6, -70, 0], 'hand_R': [0, 0, 6], chest: [0, -10, 0], head: [0, -22, 0], neck: [0, -8, 0], hR: 'point', face: 'surprise' }, 'snap'),
      K(1.3, { 'upperArm_R': [-82, 0, -21], 'foreArm_R': [-8, -70, 0], 'hand_R': [0, 0, 6], chest: [0, -9, 0], head: [0, -20, 0], neck: [0, -7, 0], hR: 'point', face: 'thinking' }),
      K(1.8, { face: 'neutral' }),
    ],
  },
  wave: {
    kind: 'social', dur: 2.4, upper: true, keys: [
      K(0, {}),
      K(0.35, { 'upperArm_R': [-30, 0, -112], 'foreArm_R': [-62, -10, 0], 'hand_R': [0, 0, -10], 'clav_R': [0, 0, -10], head: [0, -6, -6], hR: 'open', face: 'joy' }, 'back'),
      K(0.6, { 'upperArm_R': [-30, 0, -118], 'foreArm_R': [-75, -10, 0], 'hand_R': [0, 0, 22], 'clav_R': [0, 0, -12], head: [0, -6, -6], hR: 'open', face: 'joy' }),
      K(0.85, { 'upperArm_R': [-30, 0, -112], 'foreArm_R': [-55, -10, 0], 'hand_R': [0, 0, -18], 'clav_R': [0, 0, -12], head: [0, -6, -6], hR: 'open', face: 'joy' }),
      K(1.1, { 'upperArm_R': [-30, 0, -118], 'foreArm_R': [-75, -10, 0], 'hand_R': [0, 0, 22], 'clav_R': [0, 0, -12], head: [0, -6, -6], hR: 'open', face: 'joy' }),
      K(1.35, { 'upperArm_R': [-30, 0, -112], 'foreArm_R': [-55, -10, 0], 'hand_R': [0, 0, -18], 'clav_R': [0, 0, -12], head: [0, -6, -6], hR: 'open', face: 'joy' }),
      K(1.8, { 'upperArm_R': [-10, 0, -30], 'foreArm_R': [-40, 0, 0], face: 'content' }),
      K(2.4, { face: 'content' }),
    ],
  },
  bow: {
    kind: 'social', dur: 2.8, keys: [
      K(0, {}),
      K(0.45, { 'upperArm_R': [-38, -30, 6], 'foreArm_R': [-112, -50, 0], 'hand_R': [0, 0, 8], 'upperArm_L': [22, 0, 22], 'foreArm_L': [-12, 0, 0], 'thigh_R': [8, 0, -2], 'shin_R': [10, 0, 0], hR: 'open', face: 'content' }),
      K(1.0, { spine1: [24, 0, 0], spine2: [16, 0, 0], chest: [8, 0, 0], neck: [6, 0, 0], head: [12, 0, 0], 'upperArm_R': [-44, -30, 6], 'foreArm_R': [-112, -50, 0], 'upperArm_L': [30, 0, 30], 'foreArm_L': [-12, 0, 0], 'thigh_R': [10, 0, -2], 'shin_R': [12, 0, 0], hp: [0, -0.008, -0.03], hR: 'open', face: 'content' }),
      K(1.8, { spine1: [25, 0, 0], spine2: [17, 0, 0], chest: [8, 0, 0], neck: [6, 0, 0], head: [14, 0, 0], 'upperArm_R': [-44, -30, 6], 'foreArm_R': [-112, -50, 0], 'upperArm_L': [31, 0, 30], 'foreArm_L': [-12, 0, 0], 'thigh_R': [10, 0, -2], 'shin_R': [12, 0, 0], hp: [0, -0.008, -0.03], hR: 'open', face: 'content' }),
      K(2.8, { face: 'content' }),
    ],
  },
  laugh: {
    kind: 'social', loop: true, dur: 1.6, talk: true, upper: true, keys: [
      K(0, { head: [-14, 0, 4], neck: [-6, 0, 0], spine1: [-3, 0, 0], 'clav_*': [0, 0, 5], 'upperArm_*': [-24, 0, 16], 'foreArm_*': [-92, 30, 0], 'hand_*': [0, 0, -10], hL: 'relaxed', hR: 'relaxed', face: 'joy' }),
      K(0.4, { head: [-6, 0, 2], neck: [-3, 0, 0], spine1: [6, 0, 0], 'clav_*': [0, 0, 0], 'upperArm_*': [-26, 0, 16], 'foreArm_*': [-96, 30, 0], 'hand_*': [0, 0, -10], face: 'joy' }),
      K(0.8, { head: [-16, 0, -3], neck: [-6, 0, 0], spine1: [-4, 0, 0], 'clav_*': [0, 0, 6], 'upperArm_*': [-24, 0, 16], 'foreArm_*': [-92, 30, 0], 'hand_*': [0, 0, -10], face: 'joy' }),
      K(1.2, { head: [-5, 0, -1], neck: [-3, 0, 0], spine1: [7, 0, 0], 'clav_*': [0, 0, 0], 'upperArm_*': [-26, 0, 16], 'foreArm_*': [-96, 30, 0], 'hand_*': [0, 0, -10], face: 'joy' }),
      K(1.6, { head: [-14, 0, 4], neck: [-6, 0, 0], spine1: [-3, 0, 0], 'clav_*': [0, 0, 5], 'upperArm_*': [-24, 0, 16], 'foreArm_*': [-92, 30, 0], 'hand_*': [0, 0, -10], face: 'joy' }),
    ],
  },
  argue: {
    kind: 'social', loop: true, dur: 2.2, talk: true, upper: true, keys: [
      K(0, { spine1: [8, 0, 0], chest: [4, -8, 0], head: [-4, 6, 0], 'upperArm_R': [-62, 0, -26], 'foreArm_R': [-96, -40, 0], 'upperArm_L': [4, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hR: 'point', hL: 'relaxed', face: 'anger' }),
      K(0.35, { spine1: [12, 0, 0], chest: [6, 6, 0], head: [2, -4, 0], 'upperArm_R': [-36, 0, -22], 'foreArm_R': [-36, -60, 0], 'upperArm_L': [4, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hR: 'point', face: 'anger' }, 'snap'),
      K(1.1, { spine1: [6, 0, 0], chest: [3, -4, 0], head: [-6, 4, 0], 'upperArm_R': [-55, 0, -30], 'foreArm_R': [-90, -40, 0], 'upperArm_L': [4, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hR: 'fist', face: 'anger' }),
      K(1.45, { spine1: [12, 0, 0], chest: [6, 6, 0], head: [3, -6, 0], 'upperArm_R': [-34, 0, -20], 'foreArm_R': [-40, -60, 0], 'upperArm_L': [4, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hR: 'fist', face: 'anger' }, 'snap'),
      K(2.2, { spine1: [8, 0, 0], chest: [4, -8, 0], head: [-4, 6, 0], 'upperArm_R': [-62, 0, -26], 'foreArm_R': [-96, -40, 0], 'upperArm_L': [4, 22, 34], 'foreArm_L': [-96, 30, 0], 'hand_L': [-8, 0, 20], hR: 'point', face: 'anger' }),
    ],
  },
  whisper: {
    kind: 'social', loop: true, dur: 3, talk: true, upper: true, keys: [
      K(0, { spine1: [10, 0, 7], chest: [4, 0, 5], neck: [4, -10, 8], head: [4, -10, 6], 'upperArm_R': [-52, -24, 4], 'foreArm_R': [-136, -50, 0], 'hand_R': [0, 0, -6], hR: 'cup', face: 'thinking' }),
      K(1.5, { spine1: [11, 0, 8], chest: [4, 0, 5], neck: [5, -12, 8], head: [5, -12, 7], 'upperArm_R': [-54, -24, 4], 'foreArm_R': [-138, -50, 0], 'hand_R': [0, 0, -6], hR: 'cup', face: 'neutral' }),
      K(3, { spine1: [10, 0, 7], chest: [4, 0, 5], neck: [4, -10, 8], head: [4, -10, 6], 'upperArm_R': [-52, -24, 4], 'foreArm_R': [-136, -50, 0], 'hand_R': [0, 0, -6], hR: 'cup', face: 'thinking' }),
    ],
  },
  cry: {
    kind: 'social', loop: true, dur: 2.4, upper: true, keys: [
      K(0, { spine1: [16, 0, 0], spine2: [10, 0, 0], chest: [6, 0, 0], neck: [12, 0, 0], head: [16, 0, 0], 'clav_*': [0, -6, 4], 'upperArm_*': [-58, -28, -4], 'foreArm_*': [-132, -40, 0], 'hand_*': [0, 0, -14], hL: 'cup', hR: 'cup', face: 'sorrow' }),
      K(0.3, { spine1: [17, 0, 0], spine2: [10, 0, 0], chest: [7, 0, 0], neck: [12, 0, 0], head: [17, 0, 0], 'clav_*': [0, -6, 7], 'upperArm_*': [-58, -28, -4], 'foreArm_*': [-132, -40, 0], 'hand_*': [0, 0, -14], hL: 'cup', hR: 'cup', face: 'sorrow' }),
      K(0.6, { spine1: [16, 0, 0], spine2: [10, 0, 0], chest: [6, 0, 0], neck: [12, 0, 0], head: [16, 0, 0], 'clav_*': [0, -6, 4], 'upperArm_*': [-58, -28, -4], 'foreArm_*': [-132, -40, 0], 'hand_*': [0, 0, -14], hL: 'cup', hR: 'cup', face: 'sorrow' }),
      K(1.4, { spine1: [19, 0, 0], spine2: [12, 0, 0], chest: [8, 0, 0], neck: [13, 0, 0], head: [19, 0, 0], 'clav_*': [0, -6, 6], 'upperArm_*': [-60, -28, -4], 'foreArm_*': [-134, -40, 0], 'hand_*': [0, 0, -14], hL: 'cup', hR: 'cup', face: 'sorrow' }),
      K(2.4, { spine1: [16, 0, 0], spine2: [10, 0, 0], chest: [6, 0, 0], neck: [12, 0, 0], head: [16, 0, 0], 'clav_*': [0, -6, 4], 'upperArm_*': [-58, -28, -4], 'foreArm_*': [-132, -40, 0], 'hand_*': [0, 0, -14], hL: 'cup', hR: 'cup', face: 'sorrow' }),
    ],
  },
  celebrate: {
    kind: 'social', loop: true, dur: 1.4, upper: true, keys: [
      K(0, { 'upperArm_*': [-24, 0, 138], 'foreArm_*': [-24, 0, 0], 'clav_*': [0, 0, 12], head: [-12, 0, 0], hp: [0, 0, 0], hL: 'fist', hR: 'fist', face: 'joy' }),
      K(0.35, { 'upperArm_*': [-22, 0, 146], 'foreArm_*': [-14, 0, 0], 'clav_*': [0, 0, 14], head: [-16, 0, 0], hp: [0, 0.012, 0], 'shin_*': [4, 0, 0], hL: 'fist', hR: 'fist', face: 'joy' }, 'out'),
      K(0.7, { 'upperArm_*': [-24, 0, 138], 'foreArm_*': [-26, 0, 0], 'clav_*': [0, 0, 12], head: [-10, 0, 0], hp: [0, -0.01, 0], 'thigh_*': [-8, 0, 2], 'shin_*': [16, 0, 0], hL: 'fist', hR: 'fist', face: 'joy' }, 'in'),
      K(1.05, { 'upperArm_*': [-22, 0, 146], 'foreArm_*': [-14, 0, 0], 'clav_*': [0, 0, 14], head: [-16, 0, 0], hp: [0, 0.012, 0], hL: 'fist', hR: 'fist', face: 'joy' }, 'out'),
      K(1.4, { 'upperArm_*': [-24, 0, 138], 'foreArm_*': [-24, 0, 0], 'clav_*': [0, 0, 12], head: [-12, 0, 0], hp: [0, 0, 0], hL: 'fist', hR: 'fist', face: 'joy' }),
    ],
  },
  // a slow waltz in closed hold: down on one, rise on two and three, a sway from side to side
  dance: {
    kind: 'social', loop: true, dur: 2.4, keys: [
      K(0, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [2, 0, 4], head: [-6, 8, 0], hp: [0.025, -0.03, 0], 'thigh_L': [-14, 0, 2], 'shin_L': [20, 0, 0], 'thigh_R': [6, 0, -2], 'shin_R': [6, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'out'),
      K(0.4, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [0, 0, 1], head: [-8, 4, 0], hp: [0.01, 0.012, 0], 'thigh_L': [-4, 0, 2], 'shin_L': [4, 0, 0], 'thigh_R': [2, 0, -2], 'shin_R': [2, 0, 0], 'foot_*': [-10, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'inOut'),
      K(0.8, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [0, 0, -1], head: [-8, 0, 0], hp: [-0.005, 0.012, 0], 'thigh_*': [-2, 0, 0], 'foot_*': [-8, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'in'),
      K(1.2, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [2, 0, -4], head: [-6, -8, 0], hp: [-0.025, -0.03, 0], 'thigh_R': [-14, 0, -2], 'shin_R': [20, 0, 0], 'thigh_L': [6, 0, 2], 'shin_L': [6, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'out'),
      K(1.6, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [0, 0, -1], head: [-8, -4, 0], hp: [-0.01, 0.012, 0], 'thigh_R': [-4, 0, -2], 'shin_R': [4, 0, 0], 'thigh_L': [2, 0, 2], 'shin_L': [2, 0, 0], 'foot_*': [-10, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'inOut'),
      K(2.0, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [0, 0, 1], head: [-8, 0, 0], hp: [0.005, 0.012, 0], 'thigh_*': [-2, 0, 0], 'foot_*': [-8, 0, 0], hL: 'open', hR: 'open', face: 'joy' }, 'in'),
      K(2.4, { 'upperArm_L': [-35, 0, 62], 'foreArm_L': [-70, 10, 0], 'upperArm_R': [-48, 0, 28], 'foreArm_R': [-62, -10, 0], spine1: [2, 0, 4], head: [-6, 8, 0], hp: [0.025, -0.03, 0], 'thigh_L': [-14, 0, 2], 'shin_L': [20, 0, 0], 'thigh_R': [6, 0, -2], 'shin_R': [6, 0, 0], hL: 'open', hR: 'open', face: 'joy' }),
    ],
  },
  embrace: {
    kind: 'social', dur: 3.2, keys: [
      K(0, {}),
      K(0.6, { spine1: [6, 0, 0], 'upperArm_*': [-62, -32, 30], 'foreArm_*': [-62, -30, 0], 'hand_*': [0, 0, -8], hL: 'open', hR: 'open', face: 'content', head: [4, 14, 0] }),
      K(1.2, { spine1: [8, 0, 0], 'upperArm_*': [-66, -52, 24], 'foreArm_*': [-80, -30, 0], 'hand_*': [0, 0, -12], hL: 'cup', hR: 'cup', face: 'content', head: [6, 22, 4] }),
      K(2.4, { spine1: [8, 0, 0], 'upperArm_*': [-66, -54, 24], 'foreArm_*': [-82, -30, 0], 'hand_*': [0, 0, -12], hL: 'cup', hR: 'cup', face: 'sorrow', head: [6, 22, 4] }),
      K(3.2, { face: 'content' }),
    ],
  },
  fear: {
    kind: 'social', loop: true, dur: 1.2, upper: true, keys: [
      K(0, { hp: [0, -0.05, -0.02], 'thigh_*': [-22, 0, 6], 'shin_*': [34, 0, 0], spine1: [18, 0, 0], chest: [8, 0, 0], neck: [10, 0, 0], head: [12, 0, 0], 'clav_*': [0, -8, 10], 'upperArm_*': [-70, -24, 12], 'foreArm_*': [-118, -30, 0], 'hand_*': [0, 0, 18], hL: 'claw', hR: 'claw', face: 'fear' }),
      K(0.6, { hp: [0, -0.052, -0.02], 'thigh_*': [-23, 0, 6], 'shin_*': [35, 0, 0], spine1: [19, 0, 2], chest: [8, 0, 0], neck: [10, 0, 0], head: [12, -6, 0], 'clav_*': [0, -8, 11], 'upperArm_*': [-72, -24, 12], 'foreArm_*': [-120, -30, 0], 'hand_*': [0, 0, 18], hL: 'claw', hR: 'claw', face: 'fear' }),
      K(1.2, { hp: [0, -0.05, -0.02], 'thigh_*': [-22, 0, 6], 'shin_*': [34, 0, 0], spine1: [18, 0, 0], chest: [8, 0, 0], neck: [10, 0, 0], head: [12, 0, 0], 'clav_*': [0, -8, 10], 'upperArm_*': [-70, -24, 12], 'foreArm_*': [-118, -30, 0], 'hand_*': [0, 0, 18], hL: 'claw', hR: 'claw', face: 'fear' }),
    ],
  },

  /* ---------------- daily life ---------------- */
  sit: {
    kind: 'daily', loop: true, dur: 5, keys: [
      K(0, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-4, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], 'upperArm_*': [8, 6, 6], 'foreArm_*': [-76, -62, 0], 'hand_*': [0, 0, -10], face: 'neutral' }),
      K(2.5, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-3, 0, 0], chest: [3, 0, 0], head: [6, 6, 0], 'upperArm_*': [7, 6, 6], 'foreArm_*': [-77, -62, 0], 'hand_*': [0, 0, -10], face: 'content' }),
      K(5, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-4, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], 'upperArm_*': [8, 6, 6], 'foreArm_*': [-76, -62, 0], 'hand_*': [0, 0, -10], face: 'neutral' }),
    ],
  },
  sitDown: {
    kind: 'daily', dur: 1.8, keys: [
      K(0, { seat: 0, hp: [0, 0, 0.19] }),
      K(0.55, { seat: 0, hp: [0, -0.07, 0.15], spine1: [26, 0, 0], spine2: [10, 0, 0], head: [-14, 0, 0], 'thigh_*': [-42, 0, 6], 'shin_*': [55, 0, 0], 'upperArm_*': [-24, 0, 10], 'foreArm_*': [-30, 0, 0] }),
      K(1.2, { seat: 0.85, hp: [0, -0.2, 0.04], spine1: [22, 0, 0], spine2: [6, 0, 0], head: [-10, 0, 0], 'thigh_*': [-78, 0, 6], 'shin_*': [84, 0, 0], 'upperArm_*': [-26, 0, 10], 'foreArm_*': [-40, 0, 0] }, 'out'),
      K(1.8, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-4, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], 'upperArm_*': [8, 6, 6], 'foreArm_*': [-76, -62, 0], 'hand_*': [0, 0, -10] }),
    ],
  },
  standUp: null, // reversed sitDown, below
  sleep: {
    kind: 'daily', loop: true, dur: 4.5, keys: [
      K(0, { lie: 1, rot: [-90, 0, 0], head: [-8, 10, 0], 'upperArm_*': [-6, 0, 7], 'foreArm_*': [-14, 0, 0], 'hand_*': [0, 0, 8], 'thigh_L': [-6, 0, 3], 'shin_L': [10, 0, 0], 'thigh_R': [-14, 0, -2], 'shin_R': [20, 0, 0], face: 'asleep' }),
      K(2.25, { lie: 1, rot: [-90, 0, 0], chest: [-2, 0, 0], head: [-8, 11, 0], 'upperArm_*': [-7, 0, 7], 'foreArm_*': [-15, 0, 0], 'hand_*': [0, 0, 8], 'thigh_L': [-6, 0, 3], 'shin_L': [10, 0, 0], 'thigh_R': [-14, 0, -2], 'shin_R': [20, 0, 0], face: 'asleep' }),
      K(4.5, { lie: 1, rot: [-90, 0, 0], head: [-8, 10, 0], 'upperArm_*': [-6, 0, 7], 'foreArm_*': [-14, 0, 0], 'hand_*': [0, 0, 8], 'thigh_L': [-6, 0, 3], 'shin_L': [10, 0, 0], 'thigh_R': [-14, 0, -2], 'shin_R': [20, 0, 0], face: 'asleep' }),
    ],
  },
  recharge: {
    kind: 'daily', loop: true, dur: 4, recharge: true, keys: [
      K(0, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-6, 0, 0], head: [10, 0, 0], 'upperArm_R': [-42, -30, 2], 'foreArm_R': [-118, -60, 0], 'hand_R': [0, 0, 6], 'upperArm_L': [8, 6, 6], 'foreArm_L': [-76, -62, 0], 'hand_L': [0, 0, -10], hR: 'open', face: 'weary' }),
      K(2, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-7, 0, 0], chest: [-2, 0, 0], head: [12, 0, 0], 'upperArm_R': [-42, -30, 2], 'foreArm_R': [-118, -60, 0], 'hand_R': [0, 0, 6], 'upperArm_L': [8, 6, 6], 'foreArm_L': [-76, -62, 0], 'hand_L': [0, 0, -10], hR: 'open', face: 'content' }),
      K(4, { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [-6, 0, 0], head: [10, 0, 0], 'upperArm_R': [-42, -30, 2], 'foreArm_R': [-118, -60, 0], 'hand_R': [0, 0, 6], 'upperArm_L': [8, 6, 6], 'foreArm_L': [-76, -62, 0], 'hand_L': [0, 0, -10], hR: 'open', face: 'weary' }),
    ],
  },
  read: {
    kind: 'daily', loop: true, dur: 5, upper: true, keys: [
      K(0, { prop: { L: 'book' }, head: [20, 0, 0], neck: [10, 0, 0], 'upperArm_L': [-26, -18, 2], 'foreArm_L': [-98, -70, 0], 'hand_L': [-6, 0, 6], 'upperArm_R': [-20, -10, 6], 'foreArm_R': [-86, -40, 0], hL: 'grip', hR: 'relaxed', face: 'thinking' }),
      K(3.0, { prop: { L: 'book' }, head: [21, 2, 0], neck: [10, 0, 0], 'upperArm_L': [-26, -18, 2], 'foreArm_L': [-98, -70, 0], 'hand_L': [-6, 0, 6], 'upperArm_R': [-20, -10, 6], 'foreArm_R': [-86, -40, 0], hL: 'grip', hR: 'relaxed', face: 'thinking' }),
      K(3.5, { prop: { L: 'book' }, head: [19, -4, 0], neck: [10, 0, 0], 'upperArm_L': [-26, -18, 2], 'foreArm_L': [-98, -70, 0], 'hand_L': [-6, 0, 6], 'upperArm_R': [-28, -24, 4], 'foreArm_R': [-96, -55, 0], 'hand_R': [0, 0, 16], hL: 'grip', hR: 'pinch', face: 'content' }),
      K(5, { prop: { L: 'book' }, head: [20, 0, 0], neck: [10, 0, 0], 'upperArm_L': [-26, -18, 2], 'foreArm_L': [-98, -70, 0], 'hand_L': [-6, 0, 6], 'upperArm_R': [-20, -10, 6], 'foreArm_R': [-86, -40, 0], hL: 'grip', hR: 'relaxed', face: 'thinking' }),
    ],
  },
  carry: {
    kind: 'daily', loop: true, dur: 2, upper: true, keys: [
      K(0, { prop: { L: 'crate' }, spine1: [-6, 0, 0], chest: [-3, 0, 0], 'upperArm_*': [-30, -12, 12], 'foreArm_*': [-72, -70, 0], 'hand_*': [0, 0, 6], hL: 'grip', hR: 'grip', face: 'neutral' }),
      K(1, { prop: { L: 'crate' }, spine1: [-6.5, 0, 0], chest: [-3, 0, 0], 'upperArm_*': [-30, -12, 12], 'foreArm_*': [-73, -70, 0], 'hand_*': [0, 0, 6], hL: 'grip', hR: 'grip', face: 'neutral' }),
      K(2, { prop: { L: 'crate' }, spine1: [-6, 0, 0], chest: [-3, 0, 0], 'upperArm_*': [-30, -12, 12], 'foreArm_*': [-72, -70, 0], 'hand_*': [0, 0, 6], hL: 'grip', hR: 'grip', face: 'neutral' }),
    ],
  },
  openDoor: {
    kind: 'daily', dur: 2.4, keys: [
      K(0, {}),
      K(0.55, { ik: { R: 'handle' }, spine1: [4, 0, 0], chest: [0, -6, 0], 'upperArm_R': [-46, 0, -16], 'foreArm_R': [-40, -60, 0], hR: 'grip', head: [6, -8, 0] }),
      K(0.95, { ik: { R: 'handle' }, spine1: [4, 0, 0], chest: [0, -6, 0], 'upperArm_R': [-46, 0, -16], 'foreArm_R': [-40, -90, 0], hR: 'grip', head: [6, -8, 0] }),
      K(1.6, { ik: { R: 'handle' }, spine1: [6, 0, 0], 'thigh_L': [-24, 0, 4], 'shin_L': [20, 0, 0], 'upperArm_R': [-58, 0, -12], 'foreArm_R': [-10, -90, 0], hR: 'grip', hp: [0, -0.01, 0.03] }),
      K(2.4, {}),
    ],
  },
  work: {
    kind: 'daily', loop: true, dur: 3, upper: true, keys: [
      K(0, { spine1: [16, 0, 0], spine2: [8, 0, 0], head: [22, 0, 0], 'upperArm_*': [-38, -10, 10], 'foreArm_*': [-62, -60, 0], 'hand_*': [-6, 0, 18], hL: 'pinch', hR: 'grip', prop: { R: 'wrench' }, face: 'thinking' }),
      K(0.75, { spine1: [16, 0, 0], spine2: [8, 0, 0], head: [22, -6, 0], 'upperArm_R': [-44, -6, -6], 'foreArm_R': [-66, -90, 0], 'hand_R': [-6, 0, -10], 'upperArm_L': [-38, -10, 10], 'foreArm_L': [-62, -60, 0], hL: 'pinch', hR: 'grip', prop: { R: 'wrench' }, face: 'thinking' }),
      K(1.5, { spine1: [17, 0, 0], spine2: [8, 0, 0], head: [23, 0, 0], 'upperArm_*': [-38, -10, 10], 'foreArm_*': [-62, -60, 0], 'hand_*': [-6, 0, 18], hL: 'pinch', hR: 'grip', prop: { R: 'wrench' }, face: 'thinking' }),
      K(2.25, { spine1: [16, 0, 0], spine2: [8, 0, 0], head: [22, -6, 0], 'upperArm_R': [-44, -6, -6], 'foreArm_R': [-66, -100, 0], 'hand_R': [-6, 0, -18], 'upperArm_L': [-38, -10, 10], 'foreArm_L': [-62, -60, 0], hL: 'pinch', hR: 'grip', prop: { R: 'wrench' }, face: 'content' }),
      K(3, { spine1: [16, 0, 0], spine2: [8, 0, 0], head: [22, 0, 0], 'upperArm_*': [-38, -10, 10], 'foreArm_*': [-62, -60, 0], 'hand_*': [-6, 0, 18], hL: 'pinch', hR: 'grip', prop: { R: 'wrench' }, face: 'thinking' }),
    ],
  },
  repair: {
    kind: 'daily', loop: true, dur: 2.4, keys: [
      K(0, { hp: [0, -0.2, -0.02], 'thigh_L': [-100, 0, 12], 'shin_L': [125, 0, 0], 'thigh_R': [-20, 0, -10], 'shin_R': [130, 0, 0], 'foot_R': [45, 0, 0], spine1: [24, 0, 0], spine2: [10, 0, 0], head: [18, 0, 0], 'upperArm_*': [-50, -10, 14], 'foreArm_*': [-50, -60, 0], hR: 'grip', hL: 'open', prop: { R: 'wrench' }, face: 'thinking' }),
      K(0.6, { hp: [0, -0.2, -0.02], 'thigh_L': [-100, 0, 12], 'shin_L': [125, 0, 0], 'thigh_R': [-20, 0, -10], 'shin_R': [130, 0, 0], 'foot_R': [45, 0, 0], spine1: [26, 0, 0], spine2: [10, 0, 0], head: [20, 0, 0], 'upperArm_R': [-58, -10, -16], 'foreArm_R': [-40, -100, 0], 'upperArm_L': [-50, -10, 14], 'foreArm_L': [-50, -60, 0], hR: 'grip', hL: 'open', prop: { R: 'wrench' }, face: 'thinking' }, 'snap'),
      K(1.2, { hp: [0, -0.2, -0.02], 'thigh_L': [-100, 0, 12], 'shin_L': [125, 0, 0], 'thigh_R': [-20, 0, -10], 'shin_R': [130, 0, 0], 'foot_R': [45, 0, 0], spine1: [24, 0, 0], spine2: [10, 0, 0], head: [18, 0, 0], 'upperArm_*': [-50, -10, 14], 'foreArm_*': [-50, -60, 0], hR: 'grip', hL: 'open', prop: { R: 'wrench' }, face: 'thinking' }),
      K(1.8, { hp: [0, -0.2, -0.02], 'thigh_L': [-100, 0, 12], 'shin_L': [125, 0, 0], 'thigh_R': [-20, 0, -10], 'shin_R': [130, 0, 0], 'foot_R': [45, 0, 0], spine1: [26, 0, 0], spine2: [10, 0, 0], head: [20, 0, 0], 'upperArm_R': [-58, -10, -16], 'foreArm_R': [-40, -100, 0], 'upperArm_L': [-50, -10, 14], 'foreArm_L': [-50, -60, 0], hR: 'grip', hL: 'open', prop: { R: 'wrench' }, face: 'content' }, 'snap'),
      K(2.4, { hp: [0, -0.2, -0.02], 'thigh_L': [-100, 0, 12], 'shin_L': [125, 0, 0], 'thigh_R': [-20, 0, -10], 'shin_R': [130, 0, 0], 'foot_R': [45, 0, 0], spine1: [24, 0, 0], spine2: [10, 0, 0], head: [18, 0, 0], 'upperArm_*': [-50, -10, 14], 'foreArm_*': [-50, -60, 0], hR: 'grip', hL: 'open', prop: { R: 'wrench' }, face: 'thinking' }),
    ],
  },
  exchange: {
    kind: 'daily', dur: 2.6, keys: [
      K(0, { prop: { R: 'parcel' }, 'upperArm_R': [-16, 0, -12], 'foreArm_R': [-58, 0, 0], hR: 'grip' }),
      K(0.7, { prop: { R: 'parcel' }, ik: { R: 'partner' }, spine1: [8, 0, 0], 'upperArm_R': [-58, 0, -10], 'foreArm_R': [-30, -70, 0], hR: 'grip', head: [10, 0, 0], face: 'content' }),
      K(1.4, { prop: { R: null }, ik: { R: 'partner' }, spine1: [8, 0, 0], 'upperArm_R': [-58, 0, -10], 'foreArm_R': [-30, -70, 0], hR: 'open', head: [8, 0, 0], face: 'joy' }),
      K(2.6, { prop: { R: null }, face: 'content' }),
    ],
  },

  /* ---------------- conflict ---------------- */
  guard: {
    kind: 'conflict', loop: true, dur: 1.6, keys: [
      K(0, { hp: [0, -0.035, 0], hips: [0, 18, 0], spine1: [8, -8, 0], chest: [2, -6, 0], head: [8, -4, 0], 'thigh_L': [-22, 0, 8], 'shin_L': [24, 0, 0], 'thigh_R': [14, 0, -8], 'shin_R': [22, 0, 0], 'upperArm_*': [-52, -30, 24], 'foreArm_*': [-122, -40, 0], 'hand_*': [0, 0, 0], hL: 'fist', hR: 'fist', face: 'anger' }),
      K(0.8, { hp: [0, -0.04, 0], hips: [0, 18, 0], spine1: [9, -8, 0], chest: [2, -6, 0], head: [9, -4, 0], 'thigh_L': [-23, 0, 8], 'shin_L': [26, 0, 0], 'thigh_R': [14, 0, -8], 'shin_R': [24, 0, 0], 'upperArm_*': [-54, -30, 24], 'foreArm_*': [-124, -40, 0], hL: 'fist', hR: 'fist', face: 'anger' }),
      K(1.6, { hp: [0, -0.035, 0], hips: [0, 18, 0], spine1: [8, -8, 0], chest: [2, -6, 0], head: [8, -4, 0], 'thigh_L': [-22, 0, 8], 'shin_L': [24, 0, 0], 'thigh_R': [14, 0, -8], 'shin_R': [22, 0, 0], 'upperArm_*': [-52, -30, 24], 'foreArm_*': [-122, -40, 0], 'hand_*': [0, 0, 0], hL: 'fist', hR: 'fist', face: 'anger' }),
    ],
  },
  push: {
    kind: 'conflict', dur: 1.2, keys: [
      K(0, {}),
      K(0.3, { spine1: [-4, 0, 0], 'upperArm_*': [-30, -20, 16], 'foreArm_*': [-115, -70, 0], 'hand_*': [0, 0, 40], 'thigh_R': [10, 0, -3], hL: 'open', hR: 'open', face: 'anger' }, 'in'),
      K(0.5, { spine1: [14, 0, 0], chest: [4, 0, 0], 'upperArm_*': [-82, -8, 14], 'foreArm_*': [-14, -80, 0], 'hand_*': [0, 0, 50], 'thigh_L': [-30, 0, 4], 'shin_L': [24, 0, 0], 'thigh_R': [18, 0, -3], 'shin_R': [8, 0, 0], hp: [0, -0.02, 0.06], hL: 'open', hR: 'open', face: 'anger' }, 'snap'),
      K(1.2, { face: 'neutral' }),
    ],
  },
  strike: {
    kind: 'conflict', dur: 1.0, keys: [
      K(0, { hR: 'fist', hL: 'fist' }),
      K(0.25, { hips: [0, -14, 0], chest: [0, -18, 0], 'upperArm_R': [20, 0, -34], 'foreArm_R': [-124, -40, 0], 'upperArm_L': [-50, -30, 22], 'foreArm_L': [-120, -40, 0], 'thigh_L': [-14, 0, 6], 'thigh_R': [10, 0, -6], 'shin_*': [16, 0, 0], hp: [0, -0.03, 0], hR: 'fist', hL: 'fist', face: 'anger' }, 'in'),
      K(0.42, { hips: [0, 14, 0], chest: [0, 22, 0], spine1: [8, 0, 0], 'upperArm_R': [-86, -6, -10], 'foreArm_R': [-6, -80, 0], 'upperArm_L': [-30, -20, 18], 'foreArm_L': [-120, -40, 0], 'thigh_L': [-26, 0, 6], 'shin_L': [20, 0, 0], 'thigh_R': [16, 0, -6], 'shin_R': [12, 0, 0], hp: [0, -0.035, 0.04], hR: 'fist', hL: 'fist', face: 'anger' }, 'snap'),
      K(1.0, { hR: 'fist', hL: 'fist', face: 'anger' }),
    ],
  },
  block: {
    kind: 'conflict', dur: 0.9, keys: [
      K(0, {}),
      K(0.18, { 'upperArm_L': [-82, -36, 30], 'foreArm_L': [-112, -80, 0], 'upperArm_R': [-50, -30, 22], 'foreArm_R': [-124, -40, 0], spine1: [10, 0, 0], head: [12, 10, 0], hp: [0, -0.03, -0.02], 'thigh_*': [-12, 0, 6], 'shin_*': [18, 0, 0], hL: 'fist', hR: 'fist', face: 'fear' }, 'snap'),
      K(0.5, { 'upperArm_L': [-80, -36, 30], 'foreArm_L': [-110, -80, 0], 'upperArm_R': [-50, -30, 22], 'foreArm_R': [-120, -40, 0], spine1: [8, 0, 0], head: [10, 8, 0], hp: [0, -0.03, -0.03], 'thigh_*': [-12, 0, 6], 'shin_*': [18, 0, 0], hL: 'fist', hR: 'fist', face: 'anger' }),
      K(0.9, {}),
    ],
  },
  dodge: {
    kind: 'conflict', dur: 0.9, keys: [
      K(0, {}),
      K(0.15, { hp: [0, -0.04, 0], 'thigh_*': [-16, 0, 6], 'shin_*': [24, 0, 0], spine1: [8, 0, 0], face: 'surprise' }, 'in'),
      K(0.4, { hp: [-0.09, -0.05, 0], spine1: [6, 0, -18], chest: [0, 0, -8], head: [0, 0, 10], 'thigh_L': [-6, 0, -6], 'shin_L': [12, 0, 0], 'thigh_R': [-14, 0, -24], 'shin_R': [30, 0, 0], 'upperArm_*': [-30, 0, 26], 'foreArm_*': [-60, 0, 0], hL: 'open', hR: 'open', face: 'fear' }, 'snap'),
      K(0.9, { face: 'neutral' }),
    ],
  },
  surrender: {
    kind: 'conflict', loop: true, dur: 2, upper: true, keys: [
      K(0, { 'upperArm_*': [-146, 0, 26], 'foreArm_*': [-40, 0, 0], 'hand_*': [0, 0, 20], head: [10, 0, 0], spine1: [4, 0, 0], hL: 'open', hR: 'open', face: 'fear' }),
      K(1, { 'upperArm_*': [-148, 0, 27], 'foreArm_*': [-42, 0, 0], 'hand_*': [0, 0, 20], head: [12, 4, 0], spine1: [5, 0, 0], hL: 'open', hR: 'open', face: 'fear' }),
      K(2, { 'upperArm_*': [-146, 0, 26], 'foreArm_*': [-40, 0, 0], 'hand_*': [0, 0, 20], head: [10, 0, 0], spine1: [4, 0, 0], hL: 'open', hR: 'open', face: 'fear' }),
    ],
  },
  injured: {
    kind: 'conflict', dur: 1.2, keys: [
      K(0, {}),
      K(0.1, { spine1: [-12, 0, 6], chest: [-8, 10, 0], head: [-22, 14, 6], 'upperArm_*': [-20, 0, 30], 'foreArm_*': [-30, 0, 0], 'thigh_R': [14, 0, -4], 'shin_R': [16, 0, 0], hp: [0, -0.01, -0.03], hL: 'open', hR: 'open', face: 'pain' }, 'snap'),
      K(0.45, { spine1: [16, 0, -4], chest: [8, 0, 0], head: [12, 0, 0], 'upperArm_L': [-48, -30, 4], 'foreArm_L': [-112, -50, 0], 'upperArm_R': [-10, 0, -12], 'thigh_R': [8, 0, -4], 'shin_R': [20, 0, 0], 'shin_L': [14, 0, 0], hp: [0, -0.03, -0.02], hL: 'cup', face: 'pain' }),
      K(1.2, { spine1: [6, 0, 0], 'upperArm_L': [-30, -20, 6], 'foreArm_L': [-90, -40, 0], hL: 'cup', face: 'weary' }),
    ],
  },
  collapse: {
    kind: 'conflict', dur: 2.6, keys: [
      K(0, { lie: 0 }),
      K(0.5, { spine1: [16, 0, 0], neck: [14, 0, 0], head: [22, 0, 0], 'thigh_*': [-30, 0, 4], 'shin_*': [58, 0, 0], 'upperArm_*': [6, 0, 10], 'foreArm_*': [-10, 0, 0], hp: [0, -0.12, 0], face: 'weary', lie: 0 }, 'in'),
      K(1.1, { spine1: [26, 0, 0], neck: [18, 0, 0], head: [26, 0, 0], 'thigh_*': [-82, 0, 8], 'shin_*': [128, 0, 0], 'foot_*': [40, 0, 0], 'upperArm_*': [10, 0, 14], hp: [0, -0.32, -0.02], face: 'weary', lie: 0.2 }, 'in'),
      K(1.8, { rot: [0, 0, 70], spine1: [16, 0, 0], head: [10, 0, -10], 'thigh_*': [-60, 0, 6], 'shin_*': [80, 0, 0], 'upperArm_L': [-30, 0, 30], 'upperArm_R': [-50, 0, -10], 'foreArm_*': [-30, 0, 0], hp: [0, -0.4, 0], face: 'asleep', lie: 1 }, 'in'),
      K(2.6, { rot: [0, 0, 88], spine1: [12, 0, 0], head: [6, 0, -14], 'thigh_*': [-48, 0, 4], 'shin_*': [70, 0, 0], 'upperArm_L': [-26, 0, 22], 'upperArm_R': [-56, 0, -6], 'foreArm_*': [-36, 0, 0], hp: [0, -0.42, 0], face: 'asleep', lie: 1 }, 'out'),
    ],
  },
};

// Derived clips
function mirrorClip(c, rootSign = -1) {
  return { ...c, rootYaw: c.rootYaw ? c.rootYaw * rootSign : 0, keys: c.keys.map((k) => ({ ...k, s: mirrorSpec(k.s) })) };
}
CLIPS.turnRight = mirrorClip(CLIPS.turnLeft);
CLIPS.standUp = {
  ...CLIPS.sitDown,
  keys: CLIPS.sitDown.keys.slice().reverse().map((k, i, arr) => ({ ...k, t: CLIPS.sitDown.dur - k.t })),
};
// Standing up needs more forward lean (momentum) than sitting down
CLIPS.standUp.keys[1] = { ...CLIPS.standUp.keys[1], s: { ...CLIPS.standUp.keys[1].s, spine1: [34, 0, 0], head: [-16, 0, 0] } };

Object.assign(CLIPS, CLIMB_CLIPS);
export const CLIP_GROUPS = {
  Climbing: Object.keys(CLIMB_CLIPS),
  Locomotion: ['idle', 'walk', 'run', 'turnLeft', 'turnRight', 'stop', 'crouch', 'stumble', 'fall', 'getUp'],
  Social: ['talk', 'listen', 'point', 'wave', 'bow', 'laugh', 'argue', 'whisper', 'cry', 'celebrate', 'dance', 'embrace', 'fear'],
  'Daily life': ['sit', 'sitDown', 'standUp', 'sleep', 'recharge', 'read', 'carry', 'openDoor', 'work', 'repair', 'exchange'],
  Conflict: ['guard', 'push', 'strike', 'block', 'dodge', 'surrender', 'injured', 'collapse'],
};
