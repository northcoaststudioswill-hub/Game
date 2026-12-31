// models-poses.js (hollis): key poses in degrees and the maths that turns (name, p) into a target.
// Signs: limbs hang down, so -x swings a limb FORWARD, +x bends a knee; torso +x leans forward; +y turns to the actor's left.
import { ease, clamp } from './models-rig.js';

export const J = ['hp', 'sp', 'ch', 'hd', 'aL', 'fL', 'hL', 'aR', 'fR', 'hR', 'tL', 'sL', 'tR', 'sR'];
export const BONE = { hp: 'hips', sp: 'spine', ch: 'chest', hd: 'head', aL: 'armL', fL: 'foreL', hL: 'handL', aR: 'armR', fR: 'foreR', hR: 'handR', tL: 'thighL', sL: 'shinL', tR: 'thighR', sR: 'shinR' };
export const N = J.length * 3 + 4, Y = J.length * 3, LIE = Y + 1, IK = Y + 2, DROP = Y + 3; // y when lying, lie weight, left hand on weapon, extra crouch
const at = Object.fromEntries(J.map((j, i) => [j, i * 3]));
export const ch = (j, k) => at[j] + k;

const mk = (o, base) => { const a = base ? Float32Array.from(base) : new Float32Array(N); for (const k in o) { if (k === 'y') a[Y] = o[k]; else if (k === 'lie') a[LIE] = o[k]; else if (k === 'ik') a[IK] = o[k]; else if (k === 'drop') a[DROP] = o[k]; else o[k].forEach((v, i) => { a[at[k] + i] = v; }); } return a; };

export const guard = mk({ hp: [0, -18, 0], sp: [8, -8, 0], ch: [6, -6, 0], hd: [-10, 30, 0], aL: [-28, 0, 14], fL: [-68, 0, 0], aR: [-8, 0, -20], fR: [-52, 0, 0], hR: [18, 0, 0], tL: [-24, 0, 5], sL: [24, 0, 0], tR: [14, 0, -7], sR: [22, 0, 0] });
export const stand = mk({ sp: [3, 0, 0], ch: [3, 0, 0], hd: [-4, 0, 0], aL: [4, 0, 9], fL: [-16, 0, 0], aR: [6, 0, -10], fR: [-18, 0, 0], hR: [38, 0, 0], tL: [-3, 0, 4], sL: [5, 0, 0], tR: [3, 0, -4], sR: [5, 0, 0] });
const G = o => mk(o, guard);
const lungeL = { tL: [-52, 0, 4], sL: [50, 0, 0], tR: [30, 0, -8], sR: [12, 0, 0] }, coil = { tL: [-14, 0, 8], sL: [34, 0, 0], tR: [-6, 0, -12], sR: [44, 0, 0] };

/** name: [wound, struck, twoHanded] */
export const ATTACKS = {
  cut1: [G({ hp: [0, -32, 0], sp: [0, -26, 0], ch: [-6, -34, 0], hd: [0, 74, 0], aL: [-58, 0, 22], fL: [-50, 0, 0], aR: [-138, 0, -52], fR: [-62, 0, 0], hR: [0, 0, 0], ...coil }), G({ hp: [6, 18, 0], sp: [18, 20, 0], ch: [14, 32, 0], hd: [-20, -48, 0], aL: [30, 0, 34], fL: [-40, 0, 0], aR: [-48, 0, 44], fR: [-8, 0, 0], hR: [74, 0, 0], ...lungeL })],
  cut2: [G({ hp: [0, 22, 0], sp: [6, 22, 0], ch: [4, 34, 0], hd: [0, -58, 0], aL: [-20, 0, 30], fL: [-80, 0, 0], aR: [-78, 0, 66], fR: [-74, 0, 0], hR: [10, 0, 0], ...coil }), G({ hp: [4, -26, 0], sp: [12, -22, 0], ch: [6, -36, 0], hd: [-10, 66, 0], aL: [28, 0, 26], fL: [-46, 0, 0], aR: [-80, 0, -62], fR: [-4, 0, 0], hR: [78, 0, 0], tL: [22, 0, 8], sL: [18, 0, 0], tR: [-48, 0, -6], sR: [46, 0, 0] })],
  over: [G({ hp: [-4, -10, 0], sp: [-14, -6, 0], ch: [-16, -8, 0], hd: [14, 14, 0], aL: [-150, 0, 16], fL: [-60, 0, 0], aR: [-172, 0, -10], fR: [-58, 0, 0], hR: [-14, 0, 0], tL: [-34, 0, 5], sL: [22, 0, 0], tR: [18, 0, -8], sR: [26, 0, 0] }), G({ hp: [14, 6, 0], sp: [30, 4, 0], ch: [24, 6, 0], hd: [-34, 0, 0], aL: [-46, 0, -8], fL: [-16, 0, 0], aR: [-44, 0, 10], fR: [-6, 0, 0], hR: [56, 0, 0], tL: [-74, 0, 5], sL: [76, 0, 0], tR: [34, 0, -8], sR: [26, 0, 0] }), 1],
  thrust: [G({ hp: [0, -40, 0], sp: [10, -20, 0], ch: [4, -30, 0], hd: [-6, 84, 0], aL: [-70, 0, 30], fL: [-40, 0, 0], aR: [44, 0, -22], fR: [-112, 0, 0], hR: [66, 0, 0], ...coil }), G({ hp: [8, 14, 0], sp: [20, 14, 0], ch: [8, 26, 0], hd: [-22, -44, 0], aL: [10, 0, 34], fL: [-60, 0, 0], aR: [-92, 0, 6], fR: [-2, 0, 0], hR: [80, 0, 0], ...lungeL, tL: [-66, 0, 4], sL: [58, 0, 0] })],
  sweep: [G({ hp: [0, -44, 0], sp: [6, -30, 0], ch: [6, -40, 0], hd: [0, 98, 0], aL: [-70, 0, -46], fL: [-30, 0, 0], aR: [-40, 0, -70], fR: [-40, 0, 0], hR: [70, 0, 0], ...coil }), G({ hp: [6, 40, 0], sp: [16, 28, 0], ch: [8, 40, 0], hd: [-14, -84, 0], aL: [-50, 0, 60], fL: [-40, 0, 0], aR: [-72, 0, 58], fR: [-10, 0, 0], hR: [84, 0, 0], ...lungeL }), 1],
  bash: [G({ hp: [0, 28, 0], sp: [4, 18, 0], ch: [0, 22, 0], hd: [0, -56, 0], aL: [-30, 0, 30], fL: [-110, 0, 0], aR: [20, 0, -26], ...coil }), G({ hp: [12, -20, 0], sp: [22, -16, 0], ch: [10, -20, 0], hd: [-24, 44, 0], aL: [-86, 0, 4], fL: [-36, 0, 0], aR: [34, 0, -30], fR: [-60, 0, 0], tL: [28, 0, 6], sL: [16, 0, 0], tR: [-58, 0, -4], sR: [54, 0, 0] })],
  rake: [G({ hp: [-6, 0, 0], sp: [-16, 0, 0], ch: [-18, 0, 0], hd: [16, 0, 0], aL: [-140, 0, 60], fL: [-50, 0, 0], aR: [-140, 0, -60], fR: [-50, 0, 0], hL: [0, 0, 0], hR: [0, 0, 0], ...coil }), G({ hp: [16, 0, 0], sp: [30, 0, 0], ch: [20, 0, 0], hd: [-40, 0, 0], aL: [-52, 0, -40], fL: [-14, 0, 0], aR: [-52, 0, 40], fR: [-14, 0, 0], hL: [40, 0, 0], hR: [40, 0, 0], ...lungeL })],
  throw: [G({ hp: [0, -36, 0], ch: [-14, -30, 0], hd: [4, 60, 0], aR: [-170, 0, -40], fR: [-70, 0, 0], ...coil }), G({ hp: [8, 20, 0], sp: [22, 14, 0], ch: [14, 24, 0], hd: [-24, -40, 0], aR: [-60, 0, 20], fR: [-6, 0, 0], ...lungeL })],
};

const S = {
  face: mk({ hp: [86, 0, 0], sp: [2, 6, 0], ch: [-4, 4, 0], hd: [-20, 50, 0], aL: [-160, 0, 38], fL: [-40, 0, 0], aR: [-20, 0, -44], fR: [-30, 0, 0], hR: [70, 0, 0], tL: [6, 0, 10], sL: [8, 0, 0], tR: [-24, 0, -16], sR: [46, 0, 0], y: .2, lie: 1 }),
  knees: mk({ sp: [14, 0, 0], ch: [22, 6, 0], hd: [34, 0, 0], aL: [6, 0, 10], fL: [-8, 0, 0], aR: [6, 0, -12], fR: [-6, 0, 0], hR: [80, 0, 0], tL: [-8, 0, 9], sL: [98, 0, 0], tR: [2, 0, -9], sR: [88, 0, 0], y: .54, lie: 1 }),
  hang: mk({ hp: [36, 0, 4], sp: [-30, 0, 0], ch: [-34, 0, -6], hd: [-52, 14, 12], aL: [34, 0, 12], fL: [-4, 0, 0], aR: [30, 0, -14], fR: [-4, 0, 0], hR: [80, 0, 0], tL: [-46, 0, 8], sL: [70, 0, 0], tR: [-30, 0, -10], sR: [74, 0, 0], y: .62, lie: .9 }),
  reel: G({ hp: [-14, 14, 0], sp: [-20, 10, 0], ch: [-18, 16, 0], hd: [-22, -10, 8], aL: [-50, 0, 56], fL: [-40, 0, 0], aR: [-20, 0, -62], fR: [-30, 0, 0], hR: [40, 0, 0], tL: [-40, 0, 10], sL: [26, 0, 0], tR: [26, 0, -12], sR: [34, 0, 0] }),
  spent: G({ hp: [16, 0, 0], sp: [30, 0, 0], ch: [22, 0, 0], hd: [16, 0, 0], aL: [-34, 0, 4], fL: [-24, 0, 0], aR: [-26, 0, -14], fR: [-10, 0, 0], hR: [70, 0, 0], tL: [-52, 0, 12], sL: [66, 0, 0], tR: [-30, 0, -14], sR: [64, 0, 0] }),
  rest: mk({ hp: [4, 0, 0], sp: [18, 0, 0], ch: [14, 0, 0], hd: [10, 0, 0], aL: [-58, 0, -4], fL: [-46, 0, 0], aR: [-30, 0, -16], fR: [-70, 0, 0], hR: [100, 0, 0], tL: [-92, 0, 10], sL: [96, 0, 0], tR: [6, 0, -8], sR: [88, 0, 0] }),
  drink: G({ ch: [-10, 0, 0], hd: [-24, 10, 0], aL: [-96, 0, -30], fL: [-110, 0, 0] }),
  reach: G({ sp: [16, 6, 0], hd: [-14, 6, 0], aL: [-78, 0, -4], fL: [-24, 0, 0], drop: .06 }),
  tuck: mk({ sp: [44, 0, 0], ch: [40, 0, 0], hd: [44, 0, 0], aL: [-60, 0, -10], fL: [-100, 0, 0], aR: [-50, 0, -24], fR: [-80, 0, 0], hR: [80, 0, 0], tL: [-116, 0, 6], sL: [128, 0, 0], tR: [-104, 0, -6], sR: [124, 0, 0], y: .5, lie: 1 }),
  dive: mk({ hp: [40, 0, 0], sp: [20, 0, 0], ch: [10, 0, 0], hd: [-10, 0, 0], aL: [-140, 0, 8], fL: [-20, 0, 0], aR: [-70, 0, -30], fR: [-40, 0, 0], hR: [80, 0, 0], tL: [-40, 0, 5], sL: [40, 0, 0], tR: [34, 0, -6], sR: [16, 0, 0], y: .74, lie: .7 }),
  back: G({ hp: [-10, 0, 0], sp: [18, 0, 0], ch: [14, 0, 0], hd: [-20, 0, 0], aL: [-50, 0, 30], fL: [-60, 0, 0], tL: [-54, 0, 6], sL: [30, 0, 0], tR: [-20, 0, -10], sR: [74, 0, 0], y: .9, lie: .5 }),
  shield: G({ hp: [0, -26, 0], sp: [14, -10, 0], ch: [8, -4, 0], hd: [-14, 40, 0], aL: [-72, 0, -6], fL: [-62, 0, 0], aR: [16, 0, -28], fR: [-46, 0, 0], drop: .08 }),
  plead: mk({ sp: [-8, 0, 0], ch: [-14, 0, 0], hd: [-30, 0, 0], aL: [-20, 0, 70], fL: [-30, 0, 0], aR: [-20, 0, -70], fR: [-30, 0, 0], tL: [-14, 0, 8], sL: [20, 0, 0], tR: [8, 0, -8], sR: [16, 0, 0] }),
};
export const KEYS = { guard, stand, ...S };

export const GUNLOW = G({ hp: [0, -20, 0], sp: [8, -8, 0], ch: [6, -8, 0], hd: [-8, 34, 0], aL: [-40, 0, 6], fL: [-60, 0, 0], aR: [10, 0, -24], fR: [-78, 0, 0], hR: [82, 0, 0], ik: 1 });
Object.assign(S, {
  aim: G({ hp: [0, -34, 0], sp: [6, -10, 0], ch: [4, -12, 0], hd: [-6, 54, 6], aL: [-70, 0, -10], fL: [-30, 0, 0], aR: [-44, -4, -34], fR: [-76, 0, 0], hR: [108, 48, 0], tL: [-26, 0, 6], sL: [24, 0, 0], tR: [16, 0, -10], sR: [18, 0, 0], ik: 1 }),
  kick: G({ hp: [-4, -36, 0], sp: [-2, -14, 0], ch: [-8, -18, 0], hd: [2, 60, 6], aL: [-76, 0, -10], fL: [-40, 0, 0], aR: [-34, -4, -36], fR: [-92, 0, 0], hR: [100, 50, 0], tL: [-26, 0, 6], sL: [26, 0, 0], tR: [20, 0, -10], sR: [20, 0, 0], ik: 1 }),
  load: G({ hp: [0, -20, 0], sp: [16, -4, 0], ch: [12, -6, 0], hd: [14, 10, 0], aL: [-30, 0, 4], fL: [-92, 0, 0], aR: [-6, 0, -20], fR: [-84, 0, 0], hR: [60, 0, 0] }),
  load2: G({ hp: [0, -20, 0], sp: [18, -4, 0], ch: [14, -4, 0], hd: [18, 6, 0], aL: [-6, 0, 10], fL: [-60, 0, 0], aR: [-10, 0, -18], fR: [-86, 0, 0], hR: [56, 0, 0] }),
  up1: mk({ sp: [0, 0, 0], ch: [-4, 0, 0], hd: [-6, 0, 0], aL: [-10, 0, 150], fL: [-10, 0, 30], aR: [6, 0, -14], fR: [-20, 0, 0], hR: [40, 0, 0], tL: [-6, 0, 5], sL: [8, 0, 0], tR: [4, 0, -5], sR: [6, 0, 0] }),
  up2: mk({ sp: [0, 0, 4], ch: [-4, 0, 4], hd: [-6, 0, 0], aL: [-10, 0, 140], fL: [-10, 0, -34], aR: [6, 0, -14], fR: [-20, 0, 0], hR: [40, 0, 0], tL: [-6, 0, 5], sL: [8, 0, 0], tR: [4, 0, -5], sR: [6, 0, 0] }),
});
const seq = (out, p, ...ks) => { // [t, pose, easing] stops
  for (let i = 0; i < ks.length - 1; i++) if (p <= ks[i + 1][0] || i === ks.length - 2) { const [t0, a] = ks[i], [t1, b, e] = ks[i + 1], t = (e || ease.io)(clamp((p - t0) / Math.max(1e-5, t1 - t0), 0, 1)); for (let k = 0; k < N; k++) out[k] = a[k] + (b[k] - a[k]) * t; return out; }
};
const HP = ch('hp', 0);

/** One-shot and held poses. Return the blend rate (1/s); out is filled in place. base = resting pose of this actor. */
export const ACTS = {
  roll(o, p, b) { seq(o, p, [0, b], [.16, S.dive, ease.out], [.34, S.tuck], [.68, S.tuck], [.86, S.rest], [1, b]); if (p > .16 && p < .8) o[HP] += 360 * ease.io((p - .16) / .64); else if (p >= .8) o[HP] += 360; return 60; },
  backstep(o, p, b) { seq(o, p, [0, b], [.3, S.back, ease.out], [.65, S.back], [1, b]); return 40; },
  hurt(o, p, b) { seq(o, p, [0, b], [.18, S.reel, ease.out3], [.45, S.reel], [1, b]); return 45; },
  stagger(o, p, b) { seq(o, p, [0, b], [.12, S.reel, ease.out3], [.35, S.spent], [.8, S.spent], [1, b]); return 40; },
  death(o, p) { seq(o, p, [0, S.reel], [.3, S.knees, ease.in], [.52, S.knees], [.78, S.face, ease.in], [1, S.face]); return 26; },
  lie(o) { o.set(S.face); return 30; },
  rise(o, p, b) { seq(o, p, [0, S.face], [.12, S.face], [.5, S.hang], [.66, S.hang], [1, b]); return 30; },
  rest(o, p, b) { seq(o, p, [0, b], [1, S.rest]); return 12; },
  drink(o, p, b) { seq(o, p, [0, b], [.3, S.drink], [.75, S.drink], [1, b]); return 24; },
  reach(o, p, b) { seq(o, p, [0, b], [.35, S.reach], [.65, S.reach], [1, b]); return 20; },
  aim(o) { o.set(S.aim); return 18; },
  fire(o, p) { seq(o, p, [0, S.kick], [.18, S.kick], [1, S.aim, ease.out]); return 60; },
  reload(o, p, b) { seq(o, p, [0, b], [.15, S.load], [.35, S.load2], [.55, S.load], [.72, S.load2], [.88, S.load], [1, b]); return 20; },
  wave(o, p, b) { seq(o, p, [0, b], [.2, S.up1], [.35, S.up2], [.5, S.up1], [.65, S.up2], [.8, S.up1], [1, b]); return 22; },
  shield(o) { o.set(S.shield); return 14; },
  shout(o, p, b) { seq(o, p, [0, b], [.3, S.rest], [.55, S.plead, ease.out3], [.85, S.plead], [1, b]); return 24; },
};
export function attack(o, key, phase, p, b, time) {
  const [w, s] = ATTACKS[key];
  if (phase === 'wind') { seq(o, p, [0, b], [.7, w, ease.out], [1, w]); if (p > .7) o[ch('ch', 1)] += (p - .7) * 20 * Math.sign(w[ch('ch', 1)] || 1); return 32; }
  if (phase === 'strike') { seq(o, p, [0, w], [.62, s, ease.in], [1, s]); return 90; }
  seq(o, p, [0, s], [.38, s], [1, b]); return 26;
}
