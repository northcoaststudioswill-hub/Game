/**
 * Fighting: stances, footwork, strikes and what they do to people (src/game/fight/).
 *
 * Written the way clips-life.js writes work: the hands go where the weapon has to be (at: the palm; aim: where the tool
 * points; along: the other hand, on the same shaft), and the body is hung behind them: hips first, blade last. A strike is
 * a wound pose, a fast pass through the middle, and a long way out of it. Clips carry `hit: [from, to]`, the part of them
 * that lands, so that the fight can never disagree with the picture.
 *
 * Every stance gets its own footwork from `pace`: the upper body rides, the feet go round.
 */
import { expand, mirrorSpec } from './pose.js';
import { CLIPS, CLIP_GROUPS } from './clips.js';

const GR = { hL: 'grip', hR: 'grip' }, OP = { hL: 'open', hR: 'grip' };
const K = (t, s, ease = 'inOut') => ({ t, s: expand(s), ease });
const clip = (dur, keys, o = {}) => ({ kind: 'conflict', dur, keys, ...o });
/** Twist and bend of the trunk, shared out down the spine. y + turns to the left. */
const body = (x, y, z = 0, look = -0.75) => ({ hips: [x * 0.15, y * 0.3, z * 0.2], spine1: [x * 0.35, y * 0.22, z * 0.3], spine2: [x * 0.25, y * 0.22, z * 0.25], chest: [x * 0.25, y * 0.26, z * 0.25], neck: [-x * 0.3, y * look * 0.4, -z * 0.3], head: [-x * 0.35, y * look * 0.6, -z * 0.4] });
/** Left foot forward (f), knees bent (b), feet apart (w). r: the right foot leads instead. */
const legs = (f = 24, b = 1, w = 9, up = 0) => ({ thigh_L: [-f - 8 * b, 0, w], shin_L: [16 + 18 * b, 0, 0], foot_L: [-2, 0, 0], thigh_R: [f * 0.55 - 6 * b, -8, -w], shin_R: [14 + 16 * b, 0, 0], foot_R: [up || 6, 0, 0], hp: [0, -0.018 - 0.026 * b, 0] });
const swap = (s) => { const m = mirrorSpec(expand({ thigh_L: s.thigh_L, shin_L: s.shin_L, foot_L: s.foot_L, thigh_R: s.thigh_R, shin_R: s.shin_R, foot_R: s.foot_R })); return { ...m, hp: s.hp }; };
const hands = (R, aR, L, x = {}) => ({ at: { R, ...(Array.isArray(L) ? { L } : {}) }, aim: { R: aR, ...(x.aL ? { L: x.aL } : {}) }, ...(typeof L === 'number' ? { along: { L } } : {}), ...(x.fL || x.fR ? { fing: { ...(x.fL ? { L: x.fL } : {}), ...(x.fR ? { R: x.fR } : {}) } } : {}) });

/* ------------------------------------------------------------ stances */

const SHIELD = { aL: [0, 1, 0.08], fL: [-1, 0, 0.1] };
/** name: [trunk, legs, hands, face]. b: how much the whole of it breathes. */
const STANCES = {
  ilse: { ...body(9, -26), ...legs(23, 1.0, 9), ...hands([-0.31, 1.0, 0.2], [0.22, 0.42, 0.88], [0.27, 1.12, 0.27]), ...OP, face: 'thinking' },
  ward: { ...body(7, -14), ...legs(20, 1.2, 11), ...hands([-0.2, 1.12, 0.36], [0.82, 0.5, 0.12], 0.5, { fL: [0.1, 0.5, -0.8] }), ...OP, face: 'thinking' },
  pole: { ...body(8, -40), ...legs(27, 1, 9), ...hands([-0.24, 0.98, -0.02], [0.3, 0.3, 0.9], 0.52), ...GR, face: 'anger' },
  shield: { ...body(8, -8), ...legs(20, 1.1, 9), ...hands([-0.36, 1.06, -0.02], [-0.15, 0.72, 0.65], [0.1, 1.1, 0.43], SHIELD), ...GR, face: 'anger' },
  club: { ...body(8, -20), ...legs(22, 0.8, 12), ...hands([-0.36, 1.3, 0.06], [-0.2, 0.92, -0.1], [0.25, 1.1, 0.33]), hL: 'fist', hR: 'grip', face: 'anger' },
  hook: { ...body(20, 6), ...legs(15, 1.5, 17), ...hands([-0.44, 1.0, 0.27], [0.3, 0.55, 0.75], [0.42, 0.95, 0.27]), hL: 'claw', hR: 'grip', face: 'anger' },
  maul: { ...body(4, -34), ...legs(20, 0.8, 13), ...hands([-0.2, 1.2, 0.16], [-0.35, 0.85, -0.42], -0.22), ...GR, face: 'thinking' },
  tongs: { ...body(14, -6), ...legs(16, 1.2, 14), ...hands([-0.12, 1.02, 0.3], [0.1, 0.42, 0.9], 0.2), ...GR, face: 'thinking' },
  fence: { ...body(-3, 34, 0, -0.8), ...swap(legs(19, 0.4, 5)), ...hands([-0.18, 1.14, 0.42], [0.06, 0.22, 0.97], [0.14, 1.0, -0.2], { fL: [-0.6, -0.4, -0.2] }), hL: 'relaxed', hR: 'grip', face: 'thinking' },
  keep: { ...body(3, -30), ...legs(13, 0.5, 13), ...hands([-0.32, 0.93, 0.12], [-0.25, -0.62, 0.72], [0.23, 1.0, 0.2]), hL: 'fist', hR: 'grip', face: 'neutral' },
  // the grey ones: a gesture that was stopped, and goes on
  wait: { ...body(-4, 0, 6), ...legs(8, 0.2, 4), upperArm_L: [-4, 0, 8], foreArm_L: [-20, 0, 0], ...hands([-0.3, 1.52, 0.24], [0, 0.9, 0.4]), hL: 'relaxed', hR: 'open', face: 'neutral' },
  toll: { ...body(26, 0), ...legs(4, 1, 16), ...hands([-0.13, 0.9, 0.3], [0.1, -0.85, 0.4], -0.16), ...GR, face: 'neutral' },
  hold: { ...body(6, 10), ...legs(14, 1.1, 9), ...hands([-0.3, 1.0, 0.1], [0, 0.4, 0.9], [0.06, 0.98, 0.44], SHIELD), ...GR, hR: 'open', face: 'neutral' },
  file: { ...body(6, 0, -3), ...legs(6, 0.4, 5), ...hands([-0.24, 1.1, 0.42], [0.2, 0.5, 0.8], [0.24, 1.08, 0.42]), hL: 'open', hR: 'open', face: 'neutral' },
};
const more = (s, o) => { const out = { ...s }; for (const [k, v] of Object.entries(o)) out[k] = Array.isArray(s[k]) && Array.isArray(v) ? s[k].map((x, i) => x + v[i]) : v; return out; };
const lift = (s, y, z = 0) => ({ ...s, at: Object.fromEntries(Object.entries(s.at || {}).map(([k, v]) => [k, [v[0], v[1] + y, v[2] + z]])) });
const F = {};
/** Standing ready, and four ways of moving in it: a step together and a step apart, never crossing. */
for (const [name, S] of Object.entries(STANCES)) {
  const b = name === 'wait' || name === 'file' ? 0.2 : 1;
  F[`fg_${name}`] = clip(2.4, [K(0, S), K(1.15, lift(more(S, { hp: [0, -0.006 * b, 0], chest: [1.5 * b, 0, 0], shin_L: [3 * b, 0, 0], shin_R: [3 * b, 0, 0] }), -0.014 * b, 0.006)), K(2.4, S)], { loop: true });
  const walk = (dx, dz, T) => {
    // dx, dz: which way she goes; every foot is lifted once a cycle, the leading one first
    const st = 15, keys = []; const lead = dx > 0 || (dx === 0 && dz > 0) ? 'L' : 'R', other = lead === 'L' ? 'R' : 'L';
    const pose = (a, c, la, lc) => { // a, c: how far each foot is along the way (-1..1); la, lc: lifted
      const s = more(S, { hp: [0, 0.004 - 0.01 * (la + lc), 0] }), put = (sd, k, up) => { const q = s['thigh_' + sd], n = s['shin_' + sd]; s['thigh_' + sd] = [q[0] - dz * k * st - up * 20, q[1], q[2] + dx * k * st * 0.86]; s['shin_' + sd] = [n[0] + up * 34 + (dz ? 4 : 0), 0, 0]; s['foot_' + sd] = [(s['foot_' + sd]?.[0] || 0) + up * 6 + dz * k * -6, 0, 0]; };
      put(lead, a, la); put(other, c, lc); s.hips = [s.hips[0], s.hips[1], s.hips[2] + dx * 1.5 * (la - lc)]; return s;
    };
    keys.push([0, pose(-0.6, -0.9, 1, 0)], [T * 0.25, pose(1, -1, 0, 0)], [T * 0.5, pose(0.2, -0.2, 0, 1)], [T * 0.75, pose(-0.35, 1, 0, 0)], [T, pose(-0.6, -0.9, 1, 0)]);
    return clip(T, keys.map(([t, s]) => K(t, s, 'linear')), { loop: true });
  };
  F[`fg_${name}_F`] = walk(0, 1, 0.62); F[`fg_${name}_B`] = walk(0, -1, 0.62); F[`fg_${name}_L`] = walk(1, 0, 0.62); F[`fg_${name}_R`] = walk(-1, 0, 0.62);
}
const I = STANCES.ilse, W = STANCES.ward;

/* ------------------------------------------------------------ Ilse */

const lunge = (f = 34, b = 1.3) => legs(f, b, 8, 26), step = (f = 34, b = 1.3) => swap(legs(f, b, 8, 26));
Object.assign(F, {
  /* Right to left, falling a little. */
  fgCut1: clip(0.46, [
    K(0, { ...I, ...body(6, -46), ...hands([-0.42, 1.24, 0.0], [-0.42, 0.72, -0.4], [0.3, 1.1, 0.3]), ...OP }),
    K(0.075, { ...body(4, -66), ...legs(18, 1.1, 9), ...hands([-0.45, 1.36, -0.12], [-0.45, 0.6, -0.66], [0.3, 1.14, 0.34]), ...OP, face: 'anger' }, 'out'),
    K(0.135, { ...body(12, 4), ...lunge(32, 1.3), ...hands([-0.2, 1.2, 0.46], [-0.62, 0.1, 0.78], [0.36, 1.02, 0.12]), ...OP, face: 'anger' }, 'in'),
    K(0.2, { ...body(14, 48), ...lunge(38, 1.45), ...hands([0.24, 0.98, 0.43], [0.93, -0.2, 0.3], [0.42, 0.98, -0.08]), ...OP, face: 'anger' }, 'linear'),
    K(0.31, { ...body(12, 60), ...lunge(36, 1.4), ...hands([0.36, 0.94, 0.2], [0.72, -0.18, -0.67], [0.42, 1.0, -0.12]), ...OP, face: 'anger' }, 'out'),
    K(0.46, { ...body(9, 30), ...legs(26, 1.1, 9), ...hands([0.26, 1.02, 0.26], [0.75, 0.25, -0.3], [0.34, 1.05, 0.05]), ...OP, face: 'thinking' }),
  ], { hit: [0.1, 0.22] }),
  /* And back, left to right, rising, on the other foot. */
  fgCut2: clip(0.48, [
    K(0, { ...body(10, 50), ...legs(26, 1.1, 9), ...hands([0.34, 1.0, 0.2], [0.75, 0.0, -0.6], [0.36, 1.04, 0.05]), ...OP, face: 'anger' }),
    K(0.075, { ...body(14, 66), ...legs(8, 1.4, 9), ...hands([0.36, 0.95, 0.12], [0.62, -0.2, -0.76], [0.38, 1.08, 0.02]), ...OP, face: 'anger' }, 'out'),
    K(0.14, { ...body(10, 6), ...step(26, 1.4), ...hands([0.06, 1.12, 0.54], [0.62, 0.0, 0.78], [0.3, 1.1, 0.24]), ...OP, face: 'anger' }, 'in'),
    K(0.21, { ...body(4, -48), ...step(36, 1.3), ...hands([-0.44, 1.32, 0.28], [-0.88, 0.4, 0.25], [0.32, 1.14, 0.36]), ...OP, face: 'anger' }, 'linear'),
    K(0.32, { ...body(3, -62), ...step(35, 1.2), ...hands([-0.5, 1.42, 0.0], [-0.6, 0.55, -0.58], [0.28, 1.14, 0.4]), ...OP, face: 'anger' }, 'out'),
    K(0.48, { ...body(6, -38), ...step(22, 1), ...hands([-0.38, 1.28, 0.08], [-0.3, 0.85, -0.3], [0.27, 1.12, 0.34]), ...OP, face: 'thinking' }),
  ], { hit: [0.105, 0.23] }),
  /* The last of three: both hands, from over her head, her whole weight after it. */
  fgCut3: clip(0.72, [
    K(0, { ...body(0, -34), ...step(20, 0.9), ...hands([-0.3, 1.45, 0.05], [-0.2, 0.7, -0.6], -0.1), ...GR, face: 'anger' }),
    K(0.15, { ...body(-15, -16), ...legs(10, 0.3, 8, 30), hp: [0, 0.012, -0.01], ...hands([-0.08, 1.8, -0.02], [0.05, -0.05, -1], -0.11), ...GR, face: 'anger' }, 'out'),
    K(0.21, { ...body(10, 0), ...lunge(34, 1.2), ...hands([-0.05, 1.5, 0.44], [0, 0.55, 0.84], -0.11), ...GR, face: 'anger' }, 'in'),
    K(0.27, { ...body(36, 8), ...lunge(46, 1.9), ...hands([0.0, 0.86, 0.5], [0, -0.42, 0.9], -0.11), ...GR, face: 'anger' }, 'linear'),
    K(0.45, { ...body(38, 8), ...lunge(46, 2), ...hands([0.0, 0.8, 0.46], [0.02, -0.5, 0.86], -0.11), ...GR, face: 'anger' }, 'out'),
    K(0.72, { ...body(12, -20), ...legs(25, 1.1, 9), ...hands([-0.26, 1.0, 0.24], [0.2, 0.3, 0.93], [0.2, 1.05, 0.28]), ...OP, face: 'thinking' }),
  ], { hit: [0.18, 0.31] }),
  /* Wound up: the blade low behind her, everything turned the wrong way. */
  fgCharge: clip(0.9, [0, 0.45, 0.9].map((t, i) => K(t, { ...body(16, -72 - 3 * (i === 1)), ...legs(18, 1.7 + 0.1 * (i === 1), 12), ...hands([-0.36, 0.92, -0.16], [-0.42, -0.12, -0.9], -0.11), ...GR, face: 'anger' })), { loop: true }),
  /* All the way round; the fight turns her (root), this is the shape she turns in. */
  fgSpin: clip(0.86, [
    K(0, { ...body(14, -64), ...legs(18, 1.6, 12), ...hands([-0.38, 0.94, -0.1], [-0.6, -0.05, -0.8], -0.11), ...GR, face: 'anger' }),
    K(0.09, { ...body(12, -30), ...legs(12, 1.5, 15, 24), ...hands([-0.5, 1.05, 0.2], [-0.98, 0.0, 0.2], [0.4, 1.15, 0.12]), ...OP, face: 'anger' }, 'in'),
    K(0.3, { ...body(10, -16), ...legs(-6, 1.3, 17, 24), ...hands([-0.5, 1.12, 0.26], [-0.96, 0.04, 0.3], [0.46, 1.24, 0.0]), ...OP, face: 'anger' }, 'linear'),
    K(0.46, { ...body(14, 6), ...lunge(30, 1.6), ...hands([-0.4, 1.02, 0.4], [-0.72, -0.08, 0.7], [0.44, 1.1, -0.05]), ...OP, face: 'anger' }, 'linear'),
    K(0.56, { ...body(20, 34), ...lunge(38, 1.9), ...hands([0.16, 0.88, 0.48], [0.9, -0.2, 0.4], [0.4, 0.98, -0.1]), ...OP, face: 'anger' }, 'out'),
    K(0.86, { ...I }),
  ], { hit: [0.09, 0.5] }),
  /* Off one foot, the blade behind her head, and down on whoever is there. */
  fgLeap: clip(0.82, [
    K(0, { ...body(24, -20), ...legs(22, 1.9, 9), ...hands([-0.32, 1.0, -0.05], [-0.2, 0.2, -0.95], -0.1), ...GR, face: 'anger' }),
    K(0.14, { ...body(-14, -20), hp: [0, 0.02, 0], thigh_L: [-78, 0, 8], shin_L: [92, 0, 0], thigh_R: [16, 0, -6], shin_R: [36, 0, 0], foot_R: [34, 0, 0], ...hands([-0.1, 1.76, -0.03], [0, 0.1, -1], -0.1), ...GR, face: 'anger' }, 'out'),
    K(0.32, { ...body(-10, -10), hp: [0, 0.02, 0], thigh_L: [-62, 0, 9], shin_L: [86, 0, 0], thigh_R: [-34, 0, -9], shin_R: [88, 0, 0], 'foot_*': [22, 0, 0], ...hands([-0.06, 1.8, 0.04], [0, 0.3, -0.95], -0.1), ...GR, face: 'anger' }),
    K(0.4, { ...body(16, 0), ...lunge(34, 1.2), ...hands([-0.04, 1.42, 0.48], [0, 0.4, 0.9], -0.1), ...GR, face: 'anger' }, 'in'),
    K(0.46, { ...body(44, 4), ...lunge(44, 2.3), ...hands([0, 0.72, 0.5], [0, -0.55, 0.83], -0.1), ...GR, face: 'anger' }, 'linear'),
    K(0.62, { ...body(44, 4), ...lunge(44, 2.4), ...hands([0, 0.7, 0.48], [0, -0.58, 0.8], -0.1), ...GR, face: 'anger' }, 'out'),
    K(0.82, { ...I }),
  ], { hit: [0.36, 0.5] }),
  /* Straight in, off the back foot: what a parry is for. */
  fgThrust: clip(0.6, [
    K(0, { ...I, ...body(4, -50), ...hands([-0.36, 1.18, -0.14], [0.12, 0.08, 0.99], [0.26, 1.2, 0.42]), ...OP }),
    K(0.09, { ...body(4, -62), ...legs(14, 1.4, 8), ...hands([-0.38, 1.2, -0.24], [0.1, 0.02, 0.99], [0.24, 1.2, 0.44]), ...OP, face: 'anger' }, 'out'),
    K(0.16, { ...body(16, 34), ...lunge(46, 1.7), ...hands([-0.02, 1.2, 0.62], [0.0, 0.02, 1], [0.4, 1.12, -0.16]), ...OP, face: 'anger' }, 'snap'),
    K(0.32, { ...body(16, 32), ...lunge(46, 1.7), ...hands([-0.02, 1.18, 0.6], [0, 0.0, 1], [0.4, 1.1, -0.14]), ...OP, face: 'anger' }),
    K(0.6, { ...I }),
  ], { hit: [0.11, 0.22] }),
  /* From behind the blade, with the shoulder. */
  fgShove: clip(0.52, [
    K(0, { ...W }),
    K(0.1, { ...body(12, -44), ...legs(12, 1.6, 10), ...hands([-0.24, 1.1, 0.2], [0.8, 0.55, 0.1], 0.46), ...OP, face: 'anger' }, 'out'),
    K(0.17, { ...body(28, -34), ...lunge(44, 1.7), ...hands([-0.2, 1.12, 0.46], [0.8, 0.55, 0.15], 0.46), ...OP, face: 'anger' }, 'snap'),
    K(0.3, { ...body(26, -30), ...lunge(42, 1.7), ...hands([-0.2, 1.1, 0.44], [0.8, 0.55, 0.15], 0.46), ...OP, face: 'anger' }),
    K(0.52, { ...W }),
  ], { hit: [0.13, 0.26] }),
  /* The turn of the wrist that sends it past her. */
  fgParry: clip(0.44, [
    K(0, { ...W }),
    K(0.06, { ...body(4, 6), ...legs(24, 1.1, 11), ...hands([-0.3, 1.36, 0.46], [0.1, 0.86, 0.5], [0.3, 1.06, 0.2]), ...OP, face: 'anger' }, 'snap'),
    K(0.17, { ...body(2, -30), ...legs(24, 1.1, 11), ...hands([-0.48, 1.38, 0.3], [-0.62, 0.74, 0.2], [0.3, 1.08, 0.24]), ...OP, face: 'anger' }, 'out'),
    K(0.44, { ...I }),
  ]),
  fgBlock: clip(0.3, [
    K(0, { ...W }),
    K(0.05, { ...body(-6, -20), ...legs(12, 1.7, 11), ...hands([-0.18, 1.16, 0.26], [0.86, 0.42, 0.0], 0.48, { fL: [0.1, 0.5, -0.8] }), ...OP, face: 'pain' }, 'snap'),
    K(0.3, { ...W }),
  ]),
  /* A hop to one side, staying square to them. Left; the right is its mirror, but the blade stays in her right hand. */
  fgSideL: clip(0.36, [
    K(0, { ...I }),
    K(0.06, { ...body(14, -20, -10), ...legs(10, 1.7, 14), ...hands([-0.3, 0.98, 0.24], [0.2, 0.4, 0.9], [0.34, 1.0, 0.2]), ...OP }, 'out'),
    K(0.17, { ...body(8, -20, 13), hp: [0, -0.012, 0], thigh_L: [-34, 0, 32], shin_L: [44, 0, 0], thigh_R: [-20, 0, 8], shin_R: [50, 0, 0], foot_R: [24, 0, 0], ...hands([-0.36, 1.12, 0.26], [0.2, 0.5, 0.85], [0.44, 1.16, 0.1]), ...OP, face: 'thinking' }, 'out'),
    K(0.26, { ...body(14, -22, 8), ...legs(18, 1.9, 18), ...hands([-0.32, 0.98, 0.24], [0.2, 0.4, 0.9], [0.38, 1.02, 0.16]), ...OP }, 'in'),
    K(0.36, { ...I }),
  ]),
  fgSideR: clip(0.36, [
    K(0, { ...I }),
    K(0.06, { ...body(14, -20, 10), ...legs(10, 1.7, 14), ...hands([-0.3, 0.98, 0.24], [0.2, 0.4, 0.9], [0.3, 1.0, 0.24]), ...OP }, 'out'),
    K(0.17, { ...body(8, -20, -13), hp: [0, -0.012, 0], thigh_R: [-30, 0, -32], shin_R: [44, 0, 0], thigh_L: [-22, 0, -8], shin_L: [52, 0, 0], foot_L: [24, 0, 0], ...hands([-0.42, 1.12, 0.22], [0.15, 0.5, 0.85], [0.32, 1.14, 0.2]), ...OP, face: 'thinking' }, 'out'),
    K(0.26, { ...body(14, -22, -8), ...legs(18, 1.9, 18), ...hands([-0.34, 0.98, 0.22], [0.2, 0.4, 0.9], [0.3, 1.02, 0.2]), ...OP }, 'in'),
    K(0.36, { ...I }),
  ]),
  fgHopB: clip(0.42, [
    K(0, { ...I }),
    K(0.07, { ...body(20, -20), ...legs(22, 1.9, 10), ...hands([-0.3, 0.96, 0.3], [0.2, 0.3, 0.9], [0.3, 1.0, 0.3]), ...OP }, 'out'),
    K(0.2, { ...body(18, -22), hp: [0, 0, 0], thigh_L: [-58, 0, 8], shin_L: [40, 0, 0], thigh_R: [-30, 0, -9], shin_R: [62, 0, 0], foot_R: [24, 0, 0], ...hands([-0.32, 1.08, 0.36], [0.3, 0.3, 0.9], [0.38, 1.18, 0.3]), ...OP, face: 'thinking' }, 'out'),
    K(0.31, { ...body(20, -24), ...legs(26, 1.9, 11, 20), ...hands([-0.3, 0.95, 0.26], [0.2, 0.4, 0.9], [0.32, 0.98, 0.26]), ...OP }, 'in'),
    K(0.42, { ...I }),
  ]),
  fgHurt: clip(0.5, [
    K(0, { ...I }),
    K(0.06, { ...body(-24, 26, 8, 0.3), ...legs(2, 1.1, 11, 20), ...hands([-0.44, 1.12, 0.02], [-0.5, 0.2, 0.7], [0.42, 1.14, 0.06]), ...OP, face: 'pain' }, 'snap'),
    K(0.2, { ...body(16, 6), ...legs(8, 1.7, 13, 18), ...hands([-0.36, 0.94, 0.16], [0.0, 0.1, 0.9], [0.14, 1.06, 0.2]), hL: 'cup', hR: 'grip', face: 'pain' }),
    K(0.5, { ...I }),
  ]),
  /* Off the back. */
  fgDraw: clip(0.62, [
    K(0, { ...body(2, -6), ...legs(6, 0.2, 5), upperArm_L: [2, 0, 6], foreArm_L: [-18, 0, 0], at: { R: [-0.27, 1.0, 0.16] }, aim: { R: [0, 0.6, 0.8] }, hR: 'open' }),
    K(0.2, { ...body(-6, -36), ...legs(12, 0.5, 8), ...hands([-0.17, 1.66, -0.08], [-0.45, -0.75, -0.3], [0.24, 1.0, 0.22]), hL: 'open', hR: 'grip', face: 'thinking' }, 'out'),
    K(0.32, { ...body(-4, -20), ...legs(18, 0.7, 9), ...hands([-0.3, 1.74, 0.12], [-0.3, 0.6, -0.72], [0.3, 1.06, 0.28]), ...OP, face: 'thinking' }, 'in'),
    K(0.42, { ...body(12, 10), ...legs(24, 1.2, 9), ...hands([-0.26, 1.06, 0.46], [0.1, -0.1, 0.98], [0.36, 1.04, 0.14]), ...OP, face: 'anger' }, 'linear'),
    K(0.62, { ...I }),
  ]),
  /* Beaten: the socket goes on their mainspring and she leans on the wings. */
  fgWind: clip(2.2, [
    K(0, { ...I }),
    K(0.35, { ...body(20, -10), ...legs(30, 1.7, 9), ...hands([-0.14, 0.98, 0.1], [0.12, -0.14, 0.98], -0.12), ...GR, face: 'thinking' }),
    K(0.6, { ...body(24, -4), ...legs(32, 1.9, 9), ...hands([-0.08, 0.92, 0.24], [0.06, -0.14, 0.98], -0.12), ...GR, face: 'thinking' }, 'out'),
    ...[0, 1, 2].flatMap((i) => [K(0.85 + i * 0.4, { ...body(26, 14), ...legs(32, 2, 9), ...hands([-0.03, 0.96, 0.24], [0.04, -0.14, 0.98], -0.12), ...GR, face: 'thinking' }, 'out'), K(1.02 + i * 0.4, { ...body(24, -8), ...legs(32, 1.9, 9), ...hands([-0.1, 0.9, 0.24], [0.06, -0.14, 0.98], -0.12), ...GR, face: 'thinking' })]),
    K(2.2, { ...I, face: 'content' }),
  ]),
});

/* ------------------------------------------------------------ the others. a: when the tell is complete; the hit follows it at once */

/**
 * One shape of attack. S: their stance, R/aR/L of the wound pose, the middle, the end. The wound pose is reached early and
 * held, moving: that is what one learns to read.
 */
function blow(S, w, m, e, { a = 0.5, fast = 0.1, hold = 0.34, out = 0.5, hit = [0.02, 0.15], ...o } = {}) {
  const T = a + fast * 1.8, more2 = (p, k) => lift(p, 0.02 * k, -0.02 * k);
  return clip(T + hold + out, [K(0, S), K(a * 0.62, { ...S, ...w }, 'out'), K(a, more2({ ...S, ...w }, 1)), K(a + fast, { ...S, ...m }, 'in'), K(T, { ...S, ...e }, 'linear'), K(T + hold, lift({ ...S, ...e }, -0.03)), K(T + hold + out, S)], { hit: [a + hit[0], a + fast + hit[1]], tell: a, ...o });
}
const P = STANCES.pole, H = STANCES.shield, C = STANCES.club, Q = STANCES.hook, U = STANCES.maul, T = STANCES.tongs, N = STANCES.fence, M = STANCES.keep;
Object.assign(F, {
  /* pole arms */
  foeThrust: blow(P, { ...body(2, -66), ...legs(12, 1.4, 9), ...hands([-0.3, 1.06, -0.42], [0.26, 0.1, 0.96], 0.5) }, { ...body(14, -20), ...lunge(38, 1.5), ...hands([-0.16, 1.1, 0.1], [0.08, 0.04, 0.99], 0.5) }, { ...body(18, -6), ...lunge(48, 1.8), ...hands([-0.08, 1.12, 0.36], [0.02, 0.0, 1], 0.4) }, { fast: 0.07 }),
  foeChop: blow(P, { ...body(-12, -34), ...legs(10, 0.4, 10), ...hands([-0.2, 1.42, 0.0], [0.06, 0.9, -0.42], 0.42) }, { ...body(10, -10), ...lunge(32, 1.2), ...hands([-0.12, 1.3, 0.24], [0, 0.6, 0.8], 0.42) }, { ...body(34, 4), ...lunge(42, 1.8), ...hands([-0.08, 0.86, 0.24], [0.02, -0.22, 0.97], 0.46) }, { a: 0.62, fast: 0.09, hold: 0.5 }),
  foeSweep: blow(P, { ...body(10, -86), ...legs(12, 1.4, 13), ...hands([-0.42, 1.06, -0.14], [-0.92, 0.12, -0.36], 0.42) }, { ...body(12, 0), ...lunge(26, 1.4), ...hands([-0.18, 1.06, 0.34], [-0.3, 0.0, 0.95], 0.42) }, { ...body(10, 70), ...lunge(30, 1.4), ...hands([0.26, 1.04, 0.26], [0.95, -0.02, 0.22], 0.36) }, { a: 0.62, fast: 0.12, hold: 0.44, hit: [0.02, 0.2] }),
  foeLow: blow(P, { ...body(30, -76), ...legs(18, 2.2, 14), ...hands([-0.42, 0.84, -0.1], [-0.9, -0.3, -0.32], 0.42) }, { ...body(34, 0), ...legs(24, 2.5, 14), ...hands([-0.14, 0.72, 0.36], [-0.25, -0.42, 0.88], 0.42) }, { ...body(30, 60), ...legs(26, 2.4, 14), ...hands([0.24, 0.74, 0.28], [0.9, -0.38, 0.25], 0.36) }, { a: 0.6, fast: 0.12, hold: 0.42, hit: [0.02, 0.18] }),
  foeButt: blow(P, { ...body(6, -60), ...legs(16, 1.1, 9), ...hands([-0.38, 1.24, -0.1], [0.3, 0.86, -0.4], 0.44) }, { ...body(12, 0), ...lunge(30, 1.2), ...hands([-0.1, 1.1, 0.34], [0.1, 0.8, -0.58], 0.44) }, { ...body(16, 30), ...lunge(38, 1.4), ...hands([0.04, 1.12, 0.5], [0.0, 0.5, -0.86], 0.44) }, { a: 0.42, fast: 0.07, hold: 0.26, out: 0.4 }),
  /* one-handed */
  foeOver: blow(C, { ...body(-10, -44), ...legs(8, 0.4, 11), ...hands([-0.3, 1.74, -0.08], [-0.1, 0.35, -0.92], [0.3, 1.24, 0.38]) }, { ...body(10, 0), ...lunge(30, 1.2), ...hands([-0.18, 1.48, 0.42], [0, 0.6, 0.8], [0.36, 1.04, 0.1]) }, { ...body(30, 22), ...lunge(40, 1.7), ...hands([0.02, 0.88, 0.5], [0.15, -0.5, 0.85], [0.38, 1.0, -0.05]) }, { a: 0.54, fast: 0.08, hold: 0.42 }),
  foeSwing: blow(C, { ...body(4, -78), ...legs(12, 1.0, 12), ...hands([-0.52, 1.26, -0.16], [-0.6, 0.42, -0.68], [0.24, 1.16, 0.42]) }, { ...body(10, 0), ...lunge(30, 1.2), ...hands([-0.2, 1.2, 0.48], [-0.5, 0.1, 0.86], [0.36, 1.05, 0.15]) }, { ...body(12, 56), ...lunge(36, 1.4), ...hands([0.28, 1.06, 0.4], [0.92, -0.1, 0.36], [0.42, 1.0, -0.1]) }, { a: 0.5, fast: 0.09, hold: 0.3 }),
  foeBack: blow(C, { ...body(8, 62), ...legs(20, 1.1, 11), ...hands([0.36, 1.14, 0.14], [0.6, 0.3, -0.74], [0.36, 1.02, 0.0]) }, { ...body(8, 0), ...step(26, 1.2), ...hands([0.04, 1.2, 0.54], [0.6, 0.05, 0.8], [0.3, 1.08, 0.24]) }, { ...body(4, -52), ...step(34, 1.3), ...hands([-0.46, 1.28, 0.28], [-0.9, 0.3, 0.3], [0.28, 1.14, 0.36]) }, { a: 0.36, fast: 0.09, hold: 0.34 }),
  foeLunge: blow(N, { ...body(4, -10, 0), ...swap(legs(8, 1.3, 6)), ...hands([-0.3, 1.2, 0.06], [0.08, 0.06, 0.99], [0.2, 1.1, -0.2]) }, { ...body(8, 34), ...step(38, 1.4), ...hands([-0.1, 1.22, 0.5], [0.02, 0.02, 1], [0.26, 1.24, -0.32]) }, { ...body(12, 46), ...step(50, 1.8), ...hands([-0.04, 1.22, 0.64], [0, 0, 1], [0.3, 1.3, -0.36]) }, { a: 0.42, fast: 0.06, hold: 0.34, out: 0.42 }),
  foeFlick: blow(N, { ...body(0, 6), ...swap(legs(14, 0.7, 6)), ...hands([-0.34, 1.42, 0.24], [-0.4, 0.85, -0.2], [0.14, 1.0, -0.2]) }, { ...body(6, 36), ...step(26, 0.9), ...hands([-0.16, 1.3, 0.52], [-0.1, 0.5, 0.86], [0.16, 1.02, -0.2]) }, { ...body(8, 50), ...step(30, 1.1), ...hands([0.04, 1.12, 0.56], [0.55, 0.0, 0.83], [0.2, 1.04, -0.2]) }, { a: 0.3, fast: 0.07, hold: 0.2, out: 0.32 }),
  /* shield */
  foeBash: blow(H, { ...body(14, 28), ...legs(8, 1.6, 10), ...hands([-0.4, 1.0, -0.06], [-0.15, 0.6, 0.75], [0.16, 1.08, 0.24], SHIELD) }, { ...body(18, -10), ...lunge(36, 1.4), ...hands([-0.42, 0.98, -0.12], [-0.2, 0.5, 0.8], [0.06, 1.16, 0.56], SHIELD) }, { ...body(22, -28), ...lunge(46, 1.6), ...hands([-0.42, 0.98, -0.16], [-0.2, 0.5, 0.8], [0.02, 1.18, 0.6], SHIELD) }, { a: 0.46, fast: 0.07, hold: 0.34 }),
  foeJab: blow(H, { ...body(2, -56), ...legs(12, 1.2, 10), ...hands([-0.42, 1.44, -0.14], [0.05, 0.4, 0.9], [0.24, 1.08, 0.36], SHIELD) }, { ...body(12, 0), ...lunge(32, 1.3), ...hands([-0.26, 1.34, 0.4], [0.05, 0.1, 0.98], [0.34, 1.02, 0.18], SHIELD) }, { ...body(18, 34), ...lunge(42, 1.6), ...hands([-0.12, 1.14, 0.58], [0.05, -0.3, 0.94], [0.4, 0.98, 0.04], SHIELD) }, { a: 0.5, fast: 0.08, hold: 0.52 }),
  /* the hook: two quick ones, and one that wants her by the coat */
  foeRake: blow(Q, { ...body(8, -64), ...legs(10, 1.2, 16), ...hands([-0.54, 1.36, -0.04], [-0.3, 0.75, -0.55], [0.4, 1.1, 0.34]) }, { ...body(18, 0), ...lunge(28, 1.5), ...hands([-0.2, 1.24, 0.48], [-0.3, 0.3, 0.9], [0.42, 1.0, 0.1]) }, { ...body(24, 52), ...lunge(34, 1.7), ...hands([0.28, 0.92, 0.38], [0.9, -0.2, 0.3], [0.44, 0.94, -0.1]) }, { a: 0.4, fast: 0.08, hold: 0.2, out: 0.34 }),
  foeRake2: blow(Q, { ...body(14, 56), ...legs(22, 1.4, 14), ...hands([0.32, 1.1, 0.18], [0.7, 0.3, -0.5], [0.44, 0.96, -0.05]) }, { ...body(16, 0), ...step(26, 1.5), ...hands([0.04, 1.2, 0.52], [0.5, 0.2, 0.85], [0.4, 1.0, 0.1]) }, { ...body(14, -50), ...step(34, 1.6), ...hands([-0.46, 1.16, 0.32], [-0.9, 0.2, 0.35], [0.4, 1.06, 0.3]) }, { a: 0.26, fast: 0.08, hold: 0.34 }),
  foeReach: blow(Q, { ...body(-6, -10), ...legs(6, 1.6, 17), ...hands([-0.5, 1.5, -0.02], [-0.1, 0.9, 0.2], [0.5, 1.46, 0.0]) }, { ...body(26, 0), ...lunge(40, 1.7), ...hands([-0.16, 1.3, 0.56], [0.1, 0.2, 0.96], [0.18, 1.3, 0.54]) }, { ...body(34, 6), ...lunge(48, 2), ...hands([-0.06, 1.14, 0.6], [0.3, -0.1, 0.94], [0.08, 1.14, 0.58]) }, { a: 0.66, fast: 0.08, hold: 0.5, hit: [0.03, 0.16] }),
  foeYank: clip(0.7, [K(0, { ...Q, ...body(34, 6), ...lunge(48, 2), ...hands([-0.06, 1.14, 0.6], [0.3, -0.1, 0.94], [0.08, 1.14, 0.58]) }), K(0.2, { ...Q, ...body(-14, -40), ...legs(4, 1.8, 16), ...hands([-0.36, 1.1, 0.16], [0.2, 0.2, 0.95], [0.1, 1.1, 0.3]) }, 'snap'), K(0.7, Q)]),
  /* two hands and a great deal of iron */
  foeMaul: blow(U, { ...body(-16, -26), ...legs(6, 0.5, 13), ...hands([-0.14, 1.7, -0.08], [0, 0.1, -0.99], -0.18) }, { ...body(8, 0), ...lunge(32, 1.2), ...hands([-0.08, 1.46, 0.42], [0, 0.6, 0.8], -0.18) }, { ...body(46, 4), ...lunge(42, 2.3), ...hands([-0.02, 0.72, 0.46], [0, -0.45, 0.89], -0.18) }, { a: 0.8, fast: 0.1, hold: 0.8, out: 0.6 }),
  foeSide: blow(U, { ...body(8, -90), ...legs(12, 1.2, 14), ...hands([-0.4, 1.1, -0.2], [-0.78, 0.25, -0.58], -0.2) }, { ...body(14, 0), ...lunge(28, 1.4), ...hands([-0.14, 1.06, 0.44], [-0.4, 0.0, 0.92], -0.2) }, { ...body(12, 72), ...lunge(32, 1.5), ...hands([0.3, 1.04, 0.32], [0.94, 0.05, 0.22], -0.2) }, { a: 0.7, fast: 0.13, hold: 0.6, hit: [0.02, 0.2] }),
  /* tongs: they want the blade, not her */
  foeCatch: blow(T, { ...body(2, -30), ...legs(8, 1.3, 14), ...hands([-0.22, 1.26, 0.1], [0.1, 0.7, 0.7], 0.2) }, { ...body(18, 0), ...lunge(30, 1.4), ...hands([-0.1, 1.2, 0.42], [0.05, 0.1, 0.99], 0.2) }, { ...body(22, 14), ...lunge(38, 1.6), ...hands([-0.04, 1.12, 0.52], [0.0, 0.0, 1], 0.2) }, { a: 0.5, fast: 0.07, hold: 0.44 }),
  foeTurn: clip(0.8, [K(0, { ...T, ...hands([-0.04, 1.12, 0.52], [0, 0, 1], 0.2) }), K(0.22, { ...T, ...body(10, 60, 14), ...legs(16, 1.6, 15), ...hands([-0.06, 1.32, 0.36], [0.6, 0.7, 0.4], 0.2) }, 'snap'), K(0.45, { ...T, ...body(4, 40), ...hands([-0.1, 1.3, 0.34], [0.5, 0.8, 0.3], 0.2) }), K(0.8, T)]),
  /* Marrow: from the ground up, and there is no hurry in it */
  foeHeave: blow(M, { ...body(18, -70), ...legs(10, 1.7, 15), ...hands([-0.42, 0.8, -0.24], [-0.35, -0.72, -0.6], [0.26, 1.0, 0.34]) }, { ...body(12, -4), ...lunge(30, 1.4), ...hands([-0.2, 0.96, 0.46], [-0.1, -0.1, 0.99], [0.3, 1.1, 0.2]) }, { ...body(-6, 40), ...lunge(36, 1.0), ...hands([0.12, 1.44, 0.48], [0.4, 0.8, 0.45], [0.4, 1.1, -0.05]) }, { a: 0.72, fast: 0.12, hold: 0.46, out: 0.5 }),
  foeGate: blow(M, { ...body(10, -30), ...legs(4, 1.8, 14), ...hands([-0.34, 1.12, 0.12], [0.5, 0.8, 0.2], [0.3, 1.16, 0.16], { fL: [0, 0.9, 0.3] }) }, { ...body(24, -10), ...lunge(40, 1.6), ...hands([-0.2, 1.2, 0.46], [0.7, 0.6, 0.2], [0.22, 1.22, 0.5], { fL: [0, 1, 0.1] }) }, { ...body(30, -6), ...lunge(50, 1.8), ...hands([-0.2, 1.2, 0.52], [0.7, 0.6, 0.2], [0.2, 1.22, 0.58], { fL: [0, 1, 0.1] }) }, { a: 0.6, fast: 0.09, hold: 0.44, hL: 'open' }),
  /* a lamp held up suddenly in the dark */
  foeDazzle: blow(H, { ...body(12, 20), ...legs(10, 1.2, 10), ...hands([-0.38, 1.0, 0.0], [-0.1, 0.6, 0.75], [0.22, 0.9, 0.12], { aL: [0, 0.1, 1], fL: [0, -1, 0] }) }, { ...body(-4, -20), ...lunge(24, 0.9), ...hands([-0.4, 1.0, -0.06], [-0.1, 0.6, 0.75], [0.14, 1.56, 0.46], { aL: [0, 0.1, 1], fL: [0, -1, 0] }) }, { ...body(-6, -26), ...lunge(24, 0.8), ...hands([-0.4, 1.0, -0.06], [-0.1, 0.6, 0.75], [0.12, 1.66, 0.46], { aL: [0, 0.1, 1], fL: [0, -1, 0] }) }, { a: 0.5, fast: 0.08, hold: 0.4 }),
  /* the grey ones */
  foeGesture: blow(STANCES.wait, { ...body(-10, -40), ...legs(4, 0.5, 6), ...hands([-0.42, 1.66, -0.12], [-0.2, 0.6, -0.7]) }, { ...body(12, 0), ...lunge(30, 1.1), ...hands([-0.14, 1.36, 0.5], [0, 0.3, 0.9]) }, { ...body(26, 30), ...lunge(42, 1.4), ...hands([0.1, 0.98, 0.52], [0.4, -0.4, 0.8]) }, { a: 0.6, fast: 0.09, hold: 0.7, out: 0.5 }),
  foeToll: blow(STANCES.toll, { ...body(-18, 0), ...legs(0, 0.3, 14), ...hands([-0.1, 1.72, 0.06], [0, 0.6, -0.8], -0.16) }, { ...body(16, 0), ...legs(4, 1.6, 17), ...hands([-0.08, 1.3, 0.48], [0, 0.2, 0.97], -0.16) }, { ...body(52, 0), ...legs(6, 2.8, 18), ...hands([-0.06, 0.6, 0.44], [0, -0.8, 0.5], -0.16) }, { a: 0.95, fast: 0.1, hold: 1.5, out: 0.7 }),
  foeOpenDoor: blow(STANCES.hold, { ...body(4, 30), ...legs(8, 1, 9), ...hands([-0.34, 1.24, -0.1], [0, 0.3, 0.95], [0.3, 1.0, 0.24], { aL: [0, 1, 0.05], fL: [-0.3, 0, 0.95] }) }, { ...body(16, 6), ...lunge(32, 1.2), ...hands([-0.1, 1.24, 0.46], [0, 0.1, 0.99], [0.4, 1.0, 0.16], { aL: [0, 1, 0], fL: [0.5, 0, 0.8] }) }, { ...body(24, 26), ...lunge(42, 1.5), ...hands([-0.0, 1.16, 0.6], [0.1, 0, 0.99], [0.44, 1.0, 0.06], { aL: [0, 1, 0], fL: [0.8, 0, 0.5] }) }, { a: 0.7, fast: 0.1, hold: 0.9, out: 0.5 }),
  foeSlam: blow(STANCES.hold, { ...body(16, 30), ...legs(4, 1.5, 10), ...hands([-0.3, 1.0, 0.0], [0, 0.4, 0.9], [0.14, 1.0, 0.22], SHIELD) }, { ...body(20, -10), ...lunge(36, 1.3), ...hands([-0.36, 1.0, -0.1], [0, 0.4, 0.9], [0.04, 1.04, 0.54], SHIELD) }, { ...body(24, -24), ...lunge(46, 1.5), ...hands([-0.36, 1.0, -0.14], [0, 0.4, 0.9], [0.0, 1.04, 0.58], SHIELD) }, { a: 0.55, fast: 0.08, hold: 0.4 }),
  foePress: blow(STANCES.file, { ...body(-4, 0), ...legs(2, 0.7, 6), ...hands([-0.34, 1.5, 0.2], [0, 0.9, 0.3], [0.34, 1.5, 0.2]) }, { ...body(18, 0), ...lunge(26, 1.1), ...hands([-0.2, 1.3, 0.54], [0, 0.2, 0.9], [0.2, 1.3, 0.54]) }, { ...body(26, 0), ...lunge(32, 1.4), ...hands([-0.1, 1.12, 0.56], [0.2, 0, 0.95], [0.1, 1.12, 0.56]) }, { a: 0.55, fast: 0.1, hold: 0.36 }),

  /* what it does to them */
  foeHitL: clip(0.42, [K(0, { ...body(-6, 30, 10, 0.4), ...legs(6, 1, 11), 'upperArm_*': [-24, 0, 26], 'foreArm_*': [-50, 0, 0], ...GR, face: 'pain' }), K(0.05, { ...body(-18, 46, 16, 0.5), ...legs(-4, 1.2, 13, 18), 'upperArm_*': [-14, 0, 42], 'foreArm_*': [-44, 0, 0], ...GR, face: 'pain' }, 'snap'), K(0.42, { ...body(12, 8, 0), ...legs(16, 1.1, 11), 'upperArm_*': [-24, 0, 18], 'foreArm_*': [-62, 0, 0], ...GR, face: 'anger' })]),
  /* Everything come loose at once: arms wide, weight on the wrong foot. */
  foeOpen: clip(1.1, [
    K(0, { ...body(-24, 34, 8, 0.4), ...legs(-8, 0.9, 13, 22), upperArm_L: [-26, 0, 78], foreArm_L: [-30, 0, 0], upperArm_R: [-40, 0, -96], foreArm_R: [-24, 0, 0], hL: 'open', hR: 'grip', face: 'surprise' }),
    K(0.34, { ...body(-10, 14, -9, 0.4), ...legs(2, 1.6, 16, 14), upperArm_L: [-10, 0, 52], foreArm_L: [-40, 0, 0], upperArm_R: [-14, 0, -60], foreArm_R: [-20, 0, 0], hL: 'open', hR: 'grip', face: 'fear' }),
    K(0.72, { ...body(16, -6, 8, 0.2), ...legs(8, 1.9, 15, 12), upperArm_L: [0, 0, 30], foreArm_L: [-30, 0, 0], upperArm_R: [4, 0, -36], foreArm_R: [-16, 0, 0], hL: 'relaxed', hR: 'grip', face: 'weary' }),
    K(1.1, { ...body(12, 6, -6, 0.2), ...legs(4, 1.8, 16, 12), upperArm_L: [-6, 0, 36], foreArm_L: [-34, 0, 0], upperArm_R: [0, 0, -30], foreArm_R: [-18, 0, 0], hL: 'relaxed', hR: 'grip', face: 'weary' }),
  ]),
  /* Down on one knee with the spring run off: hers to decide. */
  foeKneel: clip(3, [0, 1.5, 3].map((t, i) => K(t, { hp: [0, -0.245 - 0.006 * (i === 1), 0], thigh_L: [-88, 0, 8], shin_L: [88, 0, 0], thigh_R: [6, 0, -6], shin_R: [98, 0, 0], foot_R: [44, 0, 0], ...body(30 + 4 * (i === 1), 0, 3, 0.2), neck: [14, 0, 0], head: [18 - 5 * (i === 1), 0, 0], upperArm_L: [-34, 0, 6], foreArm_L: [-46, 10, 0], upperArm_R: [2, 0, -14], foreArm_R: [-20, 0, 0], hL: 'relaxed', hR: 'relaxed', face: 'weary' })), { loop: true }),
  /* Wound: straightens as if surprised to. */
  foeWound: clip(1.5, [K(0, { hp: [0, -0.24, 0], thigh_L: [-88, 0, 8], shin_L: [88, 0, 0], thigh_R: [6, 0, -6], shin_R: [98, 0, 0], foot_R: [44, 0, 0], ...body(30, 0, 0, 0.2), upperArm_L: [-34, 0, 6], foreArm_L: [-46, 0, 0], face: 'surprise' }), K(0.25, { hp: [0, -0.23, 0], thigh_L: [-88, 0, 8], shin_L: [88, 0, 0], thigh_R: [6, 0, -6], shin_R: [98, 0, 0], foot_R: [44, 0, 0], ...body(-14, 0), head: [-12, 0, 0], 'upperArm_*': [-14, 0, 30], 'foreArm_*': [-30, 0, 0], hL: 'open', hR: 'open', face: 'surprise' }, 'snap'), K(0.9, { ...body(22, 0), ...legs(30, 1.6, 8), 'upperArm_*': [-14, 0, 14], 'foreArm_*': [-50, 0, 0], face: 'surprise' }), K(1.5, { face: 'content' })]),
});

export const FIGHT_CLIPS = F;
export { STANCES };
Object.assign(CLIPS, F);
CLIP_GROUPS.Fighting = Object.keys(F).filter((k) => !/_[FBLR]$/.test(k));
