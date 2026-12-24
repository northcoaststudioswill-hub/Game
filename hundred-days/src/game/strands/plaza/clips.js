/** The few things nobody on the plaza has had to do before. Same terms as animation/clips-life.js. */
import { expand } from '../../../animation/pose.js';
import { CLIPS } from '../../../animation/clips.js';
import '../../../animation/clips-life.js';

const over = (base, rows) => rows.map(([t, s, ease]) => ({ t, s: { ...expand(base), ...expand(s) }, ease: ease || 'inOut' }));
const loop = (dur, base, rows, o = {}) => ({ kind: 'daily', loop: true, dur, ...o, keys: over(base, [...rows, [dur, rows[0][1]]]) });
const once = (dur, base, rows, o = {}) => ({ kind: 'daily', dur, ...o, keys: over(base, rows) });
const EASY = { hp: [0.012, 0, 0], hips: [0, 4, 2.6], spine1: [2, -2, -2], chest: [0, -1, 1.2], thigh_L: [1, 3, -1], shin_L: [1, 0, 0], thigh_R: [-8, -9, -5], shin_R: [15, 0, 0], foot_R: [-5, 0, 0], neck: [2, 0, 0], head: [4, 0, 0] };
const SEAT = { seat: 1, 'thigh_*': [-86, 0, 6], 'shin_*': [86, 0, 0], spine1: [0, 0, 0], chest: [3, 0, 0], neck: [6, 0, 0], head: [8, 0, 0] };

const LAPEL = { L: [0.08, 1.22, 0.19] };
Object.assign(CLIPS, {
  // one finger up, one hand on the lapel, and the meaning of it all is
  stSermon: once(9, { ...EASY, hR: 'point', hL: 'fist', aim: { L: [0, 0.8, -0.3], R: [-0.6, 0, 0.7] }, fing: { L: [-0.8, 0.3, 0.1], R: [0, 1, 0.05] }, face: 'joy' }, [
    [0, { at: { L: LAPEL.L, R: [-0.2, 1.2, 0.34] }, fing: { L: [-0.8, 0.3, 0.1], R: [0.1, 0.5, 0.8] }, hR: 'open' }], [1.2, { at: { L: LAPEL.L, R: [-0.34, 1.28, 0.32] }, fing: { L: [-0.8, 0.3, 0.1], R: [-0.4, 0.4, 0.8] }, hR: 'open', head: [0, 14, 0] }], [2.4, { at: { L: LAPEL.L, R: [-0.16, 1.24, 0.36] }, fing: { L: [-0.8, 0.3, 0.1], R: [0.1, 0.5, 0.8] }, hR: 'open', head: [2, -12, 0] }],
    [3.2, { at: { L: LAPEL.L, R: [-0.25, 1.83, 0.14] }, neck: [-3, 0, 0], head: [-5, 0, 0], chest: [-3, 0, 0], face: 'surprise' }, 'out'], [9, { at: { L: LAPEL.L, R: [-0.25, 1.835, 0.14] }, neck: [-3, 0, 0], head: [-5, 0, 0], chest: [-3, 0, 0], face: 'surprise' }]]),
  // the same finger, for as long as it takes
  stFinger: loop(4, { ...EASY, hR: 'point', hL: 'fist', at: { L: LAPEL.L, R: [-0.25, 1.835, 0.14] }, aim: { L: [0, 0.8, -0.3], R: [-0.6, 0, 0.7] }, fing: { L: [-0.8, 0.3, 0.1], R: [0, 1, 0.05] }, neck: [-3, 0, 0], head: [-5, 0, 0], chest: [-3, 0, 0], face: 'surprise' }, [[0, {}]]),
  // up to a hook a little over head height, with both hands, and off it again
  stHook: once(1.9, { ...EASY, hL: 'pinch', hR: 'pinch', aim: { L: [-0.4, 0.2, 0.6], R: [0.4, 0.2, 0.6] }, fing: { L: [0, 0.8, 0.6], R: [0, 0.8, 0.6] } }, [[0, { at: { L: [0.12, 1.2, 0.3], R: [-0.12, 1.2, 0.3] } }], [0.7, { at: { L: [0.06, 1.78, 0.36], R: [-0.06, 1.8, 0.36] }, neck: [-8, 0, 0], head: [-10, 0, 0], thigh_R: [-2, 0, -2], shin_R: [2, 0, 0] }, 'out'], [1.1, { at: { L: [0.06, 1.74, 0.4], R: [-0.06, 1.76, 0.4] }, neck: [-8, 0, 0], head: [-10, 0, 0] }], [1.9, { at: { L: [0.14, 1.15, 0.26], R: [-0.14, 1.15, 0.26] } }]]),
  // a pane of glass, held out like a very large tray that is about to be somebody else's fault
  stPane: loop(2.2, { spine1: [-5, 0, 0], chest: [-3, 0, 0], hL: 'grip', hR: 'grip', at: { L: [0.39, 1.12, 0.36], R: [-0.39, 1.12, 0.36] }, aim: { L: [0, 1, 0.05], R: [0, 1, 0.05] }, fing: { L: [-0.2, 0, 1], R: [0.2, 0, 1] }, head: [2, 0, 0], face: 'thinking' }, [[0, { head: [4, 12, 0] }], [1.1, { head: [4, -12, 0], spine1: [-6, 0, 0] }]], { upper: true, abs: true }),
  // standing on a rung: one hand for the ladder, one for what there is to read
  stRung: loop(5, { hp: [0, -0.02, 0.02], spine1: [6, 0, 0], thigh_L: [-26, 0, 2], shin_L: [30, 0, 0], thigh_R: [-4, 0, -3], shin_R: [6, 0, 0], hL: 'grip', hR: 'open', at: { L: [0.17, 1.35, 0.34], R: [-0.12, 1.5, 0.42] }, aim: { L: [-0.2, 0.1, 0.9], R: [0.2, 0.3, 0.9] }, fing: { L: [-0.9, 0.2, 0.2], R: [0.3, 0.9, 0.1] }, neck: [-2, 0, 0], face: 'thinking' }, [[0, { head: [-2, 6, 0] }], [2.4, { head: [2, -8, 0], at: { L: [0.17, 1.35, 0.34], R: [0.02, 1.46, 0.42] } }]]),
  // holding the foot of it
  stFoot: loop(4, { ...EASY, spine1: [8, 0, 0], hL: 'grip', hR: 'grip', at: { L: [0.2, 1.18, 0.4], R: [-0.2, 1.22, 0.4] }, aim: { L: [0, 0.95, 0.1], R: [0, 0.95, 0.1] }, fing: { L: [-0.3, 0, 0.9], R: [0.3, 0, 0.9] }, neck: [-18, 0, 0], head: [-22, 0, 0] }, [[0, {}], [2, { head: [-20, 6, 0] }]]),
  // long pull, let it swing, catch it on the rise
  stBell: loop(1.75, { ...EASY, hR: 'grip', hL: 'relaxed', aim: { R: [0, 1, 0] }, fing: { R: [0.3, 0, 0.9] }, 'upperArm_L': [0, 0, 10], 'foreArm_L': [-22, 0, 0] }, [[0, { at: { R: [-0.12, 1.72, 0.3] }, neck: [-8, 0, 0], head: [-10, 0, 0] }], [0.6, { at: { R: [-0.12, 1.02, 0.28] }, spine1: [12, 0, 0], hp: [0, -0.05, 0], thigh_L: [-20, 0, 4], shin_L: [26, 0, 0], thigh_R: [-20, 0, -4], shin_R: [28, 0, 0] }, 'in'], [1.0, { at: { R: [-0.12, 1.3, 0.3] } }]]),
  // shears through good cloth, on the knees
  stSnip: loop(1.6, { ...SEAT, hR: 'fist', hL: 'pinch', spine1: [10, 0, 0], neck: [12, 0, 0], head: [16, 0, 0], face: 'sorrow' }, [[0, { at: { L: [0.1, 0.8, 0.36], R: [-0.08, 0.82, 0.26] }, aim: { L: [-0.2, 0.8, 0.2], R: [0.6, 0.1, 0.6] }, fing: { L: [-0.4, -0.2, 0.9], R: [0.1, -0.1, 1] } }], [0.8, { at: { L: [0.11, 0.8, 0.38], R: [-0.05, 0.84, 0.36] }, aim: { L: [-0.2, 0.8, 0.2], R: [0.6, 0.1, 0.6] }, fing: { L: [-0.4, -0.2, 0.9], R: [0.1, -0.1, 1] } }]]),
  // one boot held over the floor
  stNeedle: once(6, { ...SEAT, hR: 'pinch', hL: 'cup', prop: { L: 'sock', R: 'needle' }, spine1: [2, 0, 0], neck: [-2, 0, 0], head: [-4, 26, 6], face: 'thinking', at: { L: [0.07, 0.9, 0.29], R: [-0.16, 1.26, 0.3] }, aim: { L: [1, 0, 0.1], R: [0.5, 0.75, -0.3] }, fing: { L: [-0.35, 0.2, 0.9], R: [0.3, 0.4, 0.8] } }, [[0, {}], [6, {}]]),
  // a wrist held still with the other hand
  stWrist: loop(3, { ...SEAT, prop: { R: 'file' }, hR: 'grip', hL: 'grip', at: { R: [-0.02, 0.98, 0.32], L: [-0.03, 0.96, 0.22] }, aim: { R: [0.1, 0.2, 0.95], L: [0.2, 0.9, 0.1] }, fing: { R: [0.3, -0.6, 0.3], L: [-0.8, 0.1, 0.4] }, spine1: [10, 0, 0], neck: [10, 0, 0], head: [16, 0, 0], face: 'sorrow' }, [[0, {}], ...[0.2, 0.3, 0.42, 0.55, 0.66, 1.5, 1.6, 1.72, 1.84].map((t, i) => [t, { at: { R: [-0.02 + (i % 2 ? 0.012 : -0.012), 0.98 + (i % 3) * 0.006, 0.32], L: [-0.03, 0.96, 0.22] } }])]),
  // half a sleeve's worth of coat, and trying it
  stArms: once(3.2, {}, [[0, {}], [0.8, { at: { L: [0.36, 1.2, 0.3], R: [-0.36, 1.2, 0.3] }, fing: { L: [0.2, 0, 1], R: [-0.2, 0, 1] }, hL: 'open', hR: 'open', head: [14, 12, 0] }], [1.8, { at: { L: [0.36, 1.2, 0.3], R: [-0.36, 1.2, 0.3] }, fing: { L: [0.2, 0, 1], R: [-0.2, 0, 1] }, hL: 'open', hR: 'open', head: [14, -14, 0] }], [3.2, {}]], { upper: true }),
});
