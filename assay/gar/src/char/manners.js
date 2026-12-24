// How each of a House waits (OURS). A line of cadets had one way of standing about between them: the same breath, the same look
// along the row. Now each has a temper, and it is the same one every time he is seen: how he breathes, how far he sways, how soon
// he looks round at somebody who speaks, and what he does with himself in the meantime. All of it is worked out from the clock and
// from who he is, so nothing is remembered from one moment to the next and nobody has to be told when to start.
import { lerpPose, addPose } from '../anim/rig.js';

const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// up, held, and down again: a and b are how long the going and the coming back take, in shares of the whole
const env = (u, a = 0.25, b = 0.3) => ease(u / a) * (1 - ease((u - 1 + b) / b));

// br: breaths (radians a second), deep: how far the chest goes, sway: how far he does, every: seconds between one thing and the next,
// still: how often he lets one go by, slow: how late he looks round, far: how much of the way his head goes, hang: how his head is carried
export const TEMPERS = {
  steady: { br: 1.5, deep: 1, sway: 0.8, every: 9, still: 0.3, slow: 0.35, far: 0.9, hang: 0, does: ['weight', 'shrug', 'boots', 'cuff', 'sky'] },
  nervous: { br: 2.7, deep: 0.8, sway: 1.5, every: 4.6, still: 0.12, slow: 0.1, far: 1, hang: 3, does: ['about', 'nose', 'wring', 'boots', 'about', 'swallow', 'cuff'], shake: 1 },
  restless: { br: 1.8, deep: 1, sway: 1.7, every: 5.4, still: 0.12, slow: 0.25, far: 0.85, hang: -1, does: ['heels', 'crick', 'shrug', 'weight', 'peer', 'heels'] },
  tired: { br: 1.15, deep: 1.9, sway: 1.2, every: 7.5, still: 0.2, slow: 0.95, far: 0.7, hang: 8, does: ['nod', 'nape', 'sigh', 'brow', 'weight', 'sigh'] },
  drilled: { br: 1.4, deep: 0.8, sway: 0.25, every: 13, still: 0.45, slow: 0.6, far: 0.5, hang: -3, does: ['shrug', 'sigh', 'swallow'] },
  curious: { br: 1.6, deep: 1, sway: 1, every: 6, still: 0.18, slow: 0.05, far: 1.05, hang: 0, does: ['peer', 'about', 'sky', 'chin', 'peer', 'weight'] },
};
const ORDER = ['steady', 'nervous', 'tired', 'curious', 'drilled', 'restless'];
export const temperOf = (i) => ORDER[((i % 6) + 6) % 6];

// What a trunk and a head do: added to however he stands, so that it can be done with the hands full. u: how far through, 0 to 1; s: which side
const ADD = {
  weight: [3.4, (u, s) => { const k = env(u, 0.22, 0.24), d = Math.sin(Math.min(1, u * 3) * Math.PI) * 0.006; return { hips: [0.04 * s * k, -d, 0], hipRot: [0, 3 * s * k, 2.4 * s * k], spine: [0, -2 * s * k, -3 * s * k], head: [0, 0, 1.5 * s * k] }; }],
  shrug: [1.7, (u) => { const k = Math.sin(Math.PI * ease(u / 0.6)) * (u < 0.6 ? 1 : 0), b = u > 0.5 ? env((u - 0.5) * 2, 0.4, 0.5) : 0; return { clavR: [0, 9 * b, -13 * k], clavL: [0, -9 * b, 13 * k], spine: [-3 * b, 0, 0], head: [3 * k - 2 * b, 0, 0] }; }],
  boots: [3.2, (u, s) => { const k = env(u, 0.2, 0.25); return { spine: [4 * k, 0, 0], neck: [13 * k, 2 * s * k, 0], head: [24 * k, 6 * s * k, 0] }; }],
  sky: [3.6, (u, s) => { const k = env(u, 0.25, 0.3); return { spine: [-3 * k, 0, 0], neck: [-9 * k, 5 * s * k, 0], head: [-19 * k, 12 * s * k, 3 * s * k] }; }],
  about: [2.7, (u, s) => { const k = env(u, 0.12, 0.2), g = (ease((u - 0.36) / 0.1) * 2 - 1) * s * k; return { spine: [0, 4 * g, 0], neck: [0, 13 * g, 0], head: [2 * k, 26 * g, 0], clavR: [0, 0, -4 * k], clavL: [0, 0, 4 * k] }; }],
  swallow: [1.1, (u) => { const k = Math.sin(Math.PI * u); return { neck: [-5 * k, 0, 0], head: [8 * k, 0, 0], clavR: [0, 0, -3 * k], clavL: [0, 0, 3 * k] }; }],
  heels: [2.8, (u) => { const k = env(u, 0.15, 0.2), w = Math.sin(u * 2.8 * 3.4); return { hips: [0, 0, 0.02 * w * k], spine: [-2.4 * w * k, 0, 0], head: [2 * w * k, 0, 0] }; }],
  crick: [2.4, (u, s) => { const a = env(Math.min(1, u * 1.9), 0.4, 0.35), b = u > 0.48 ? env((u - 0.48) / 0.52, 0.35, 0.4) : 0; return { neck: [0, 0, (a - b) * 9 * s], head: [3 * (a + b), 0, (a - b) * 19 * s], clavR: [0, 0, 5 * (s > 0 ? b : a)], clavL: [0, 0, -5 * (s > 0 ? a : b)] }; }],
  peer: [3.3, (u, s) => { const k = env(u, 0.22, 0.28); return { hips: [0.045 * s * k, -0.004 * k, 0.01 * k], hipRot: [0, 0, 3 * s * k], spine: [5 * k, -5 * s * k, -9 * s * k], neck: [-4 * k, 0, 2 * s * k], head: [-5 * k, -4 * s * k, 5 * s * k] }; }],
  nod: [4.6, (u) => { const k = ease(u / 0.62) * (u < 0.7 ? 1 : 1 - ease((u - 0.7) / 0.07)), o = u > 0.74 ? Math.sin(Math.PI * (u - 0.74) / 0.26) : 0; return { spine: [5 * k - 2 * o, 0, 1.5 * k], neck: [11 * k - 4 * o, 0, 0], head: [20 * k - 7 * o, 0, 5 * k] }; }],   /* he goes, and he catches himself */
  sigh: [3, (u) => { const i = Math.sin(Math.PI * Math.min(1, u / 0.45)) * (u < 0.45 ? 1 : 0), o = u > 0.35 ? env((u - 0.35) / 0.65, 0.35, 0.5) : 0; return { hips: [0, 0.004 * i - 0.007 * o, 0], spine: [-4 * i + 5 * o, 0, 0], neck: [4 * o, 0, 0], head: [-4 * i + 6 * o, 0, 0], clavR: [0, 0, -7 * i + 4 * o], clavL: [0, 0, 7 * i - 4 * o] }; }],
};
// What a hand does, if one is hanging there with nothing in it. [seconds, where it goes (x: out from the middle, on its own side), what the other joints do, how it works at it]
const at = (sd, p, aim, up, pole) => { const k = sd === 'R' ? -1 : 1, m = (v) => [v[0] * k, v[1], v[2]], n = (v) => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }; return { p: m(p), aim: n(m(aim)), up: n(m(up)), pole: m(pole) }; };
const HAND = {
  nose: [2.1, [[0.05, 0.185, 0.235], [-0.85, 0.5, 0], [0, -0.2, 1], [0.9, -0.5, 0.1]], 0.4, { head: [7, 0, 0] }, (w) => [0.02 * w, 0, 0]],
  brow: [2.9, [[0.055, 0.25, 0.205], [-0.55, 0.85, 0.1], [0, 0, -1], [0.85, -0.4, 0.2]], 0.45, { spine: [3, 0, 0], neck: [5, 0, 0], head: [12, 0, 0] }, (w) => [0.018 * w, 0, 0]],
  nape: [3.4, [[0.13, 0.13, -0.03], [-0.7, 0.35, -0.6], [0, 0, -1], [0.9, 0.3, 0.3]], 0.35, { neck: [7, 0, 0], head: [11, 0, 0] }, (w) => [0.008 * w, 0.02 * w, 0]],
  chin: [4.2, [[0.045, 0.115, 0.215], [-0.35, 0.9, 0.05], [-0.3, 0, -1], [0.8, -0.7, 0.1]], 0.6, { neck: [3, 0, 0], head: [5, 0, 0] }, () => [0, 0, 0]],
};
// both at once: a cuff pulled straight, the hands wrung. [seconds, the hand that does it, the hand it is done to]
const BOTH = {
  cuff: [2.6, [[-0.015, -0.33, 0.29], [-0.75, -0.35, 0.35], [0, -0.6, -0.8], [1, -0.3, -0.1]], [[0.09, -0.3, 0.3], [-0.35, 0.25, 0.9], [0, -1, 0.2], [1, -0.4, 0]], [0.8, 0.5], { neck: [7, 0, 0], head: [12, 0, 0] }, (w) => [0.014 * w, 0, 0]],
  wring: [3.6, [[-0.005, -0.36, 0.25], [-0.8, -0.4, 0.3], [0, 0.3, -1], [0.8, -0.4, -0.2]], [[0.025, -0.385, 0.27], [-0.8, -0.3, 0.2], [0, 0.4, -1], [0.8, -0.4, -0.2]], [0.65, 0.5], { spine: [3, 0, 0], neck: [4, 0, 0], head: [5, 0, 0] }, (w) => [0.012 * w, 0.008 * w, 0]],
};
const move = (h, d) => ({ ...h, p: h.p.map((v, i) => v + d[i]) });
// a hand on its way to a face goes out and round, not through the breastplate
const reach = (a, b, k) => { const h = lerpPose(a, b, k), o = 4 * k * (1 - k); h.p = [h.p[0] + Math.sign(b.pole[0]) * 0.05 * o, h.p[1], h.p[2] + 0.07 * o]; return h; };
const hangs = (h) => h && !h.blade && h.p[1] < -0.45 && Math.abs(h.p[0]) > 0.17 && h.p[2] > -0.1;
const handy = (h) => h && !h.blade && Math.abs(h.p[0]) > 0.1 && h.p[2] > -0.1;

// one of them, now. pose: how he stands; who: { temper, ph: a number of his own from 0 to 1 }; T: the clock; free: his hands are empty;
// w: how much of it (it comes on as he settles); hush: somebody is talking, and he keeps still for it
export function waits(pose, who, T, { free = true, w = 1, hush = 0 } = {}) {
  const M = TEMPERS[who.temper] || TEMPERS.steady, ph = who.ph, t = T + ph * 61;
  const b = Math.sin(t * M.br * (0.92 + ph * 0.16)) * M.deep, sw = Math.sin(t * 0.43 + ph * 5) * M.sway, sx = Math.sin(t * 0.29 + ph * 11) * M.sway;
  let o = addPose(pose, { hips: [0.004 * sw, 0.0022 * b, 0.004 * sx], spine: [0.9 * b + M.hang * 0.25 + 0.5 * sx, 0.7 * sw, 0.5 * sw], neck: [M.hang * 0.3, 0, 0], head: [-0.5 * b + M.hang * 0.45, 0.9 * sx, 0], clavR: [0, 0, -0.9 * b], clavL: [0, 0, 0.9 * b] }, w);
  if (M.shake) o = addPose(o, { head: [0, Math.sin(t * 17) * 0.35, 0], spine: [Math.sin(t * 13) * 0.25, 0, 0] }, w);
  const L = M.every * (0.8 + ph * 0.45), n = Math.floor(t / L), h = hash(n, ph), A = who.act;   /* act: [what, how far through, which side], when he is told */
  if (!A && h < M.still + hush * 0.6) return o;
  let k = A ? A[0] : M.does[Math.floor(hash(ph, n) * M.does.length)]; const s = A ? A[2] || 1 : hash(n + 0.5, ph) < 0.5 ? -1 : 1, two = BOTH[k], one = HAND[k];
  const side = hangs(pose.R) ? 'R' : hangs(pose.L) ? 'L' : null;
  if ((two && !(free && handy(pose.R) && handy(pose.L))) || (one && !(free && side))) k = one ? 'sigh' : 'swallow';
  const len = (BOTH[k] || HAND[k] || ADD[k])[0], u = A ? A[1] : (t - n * L - hash(ph + 0.3, n) * Math.max(0, L - len - 0.2)) / len; if (u <= 0 || u >= 1) return o;
  if (ADD[k]) return addPose(o, ADD[k][1](u, s), w);
  const e = env(u, 0.26, 0.28) * w, wag = u > 0.28 && u < 0.7 ? Math.sin((u - 0.28) * len * 9) : 0;
  if (HAND[k]) { const [, H, grip, more, by] = HAND[k], d = by(wag), g = side === 'R' ? -1 : 1; o = addPose(o, more, e); for (const j of ['neck', 'head']) o[j] = [o[j][0], o[j][1] * (1 - e), o[j][2] * (1 - e)];   /* his face is where his hand is going */ o[side] = reach(o[side], move(at(side, ...H), [d[0] * g, d[1], d[2]]), e); o['grip' + side] = (o['grip' + side] ?? 0.4) * (1 - e) + grip * e; return o; }
  const [, P, Q, gr, more, by] = BOTH[k], a = s > 0 ? 'R' : 'L', c = s > 0 ? 'L' : 'R', d = by(wag), g = a === 'R' ? -1 : 1; o = addPose(o, more, e);
  o[a] = reach(o[a], move(at(a, ...P), [d[0] * g, d[1], d[2]]), e); o[c] = reach(o[c], at(c, ...Q), e); o['grip' + a] = (o['grip' + a] ?? 0.4) * (1 - e) + gr[0] * e; o['grip' + c] = (o['grip' + c] ?? 0.4) * (1 - e) + gr[1] * e;
  return o;
}

// His head round to something: yaw and pitch from the way he stands, in degrees; w: how much of the way. The neck takes a third of it and the
// shoulders go a little after. What his own pose had his head doing is let go of as he turns
export function turned(pose, yaw, pitch, w) {
  if (w < 0.004) return pose; const at0 = (pose.hipRot?.[1] || 0) + (pose.spine?.[1] || 0), y = Math.max(-68, Math.min(68, yaw - at0)), sp = y * 0.12, r = y - sp, N = pose.neck || [0, 0, 0], H = pose.head || [0, 0, 0], S = pose.spine || [0, 0, 0], q = (a, b) => a + (b - a) * w;
  const lean = S[0] + N[0]; return { ...pose, spine: [S[0], S[1] + sp * w, S[2]], neck: [N[0], q(N[1], r * 0.36), N[2] * (1 - w * 0.5)], head: [q(H[0], pitch - lean * 0.6), q(H[1], r * 0.64), H[2] * (1 - w * 0.6)] };
}
// what a person has his mind on, followed at his own pace: who: { temper, ph, y, p, w }; to: a point, or null; from: his eyes; face: which way he stands
export function heeds(who, to, from, face, T, dt) {
  const M = TEMPERS[who.temper] || TEMPERS.steady;
  if (to !== who.to0) { who.to0 = to; who.due1 = T + 0.12 + M.slow * (0.5 + who.ph); }
  if (T >= who.due1) who.on = to;
  const g = who.on; let w = 0;
  if (g) { const dx = g.x - from.x, dz = g.z - from.z, l = Math.hypot(dx, dz) || 1, a = wrap(Math.atan2(dx, dz) - face) * 57.3; if (Math.abs(a) < 118) { w = M.far; who.ty = a; who.tp = -Math.atan2(g.y - from.y, l) * 57.3; } }
  const k = 1 - Math.exp(-dt * (4.2 - M.slow * 1.8)); if ((who.w || 0) < 0.03) { who.y = who.ty || 0; who.p = who.tp || 0; }
  who.w = (who.w || 0) + (w - (who.w || 0)) * k; who.y += ((who.ty || 0) - who.y) * k; who.p += ((who.tp || 0) - who.p) * k; return who;
}
// two who stand side by side: one says something low, and the other bends an ear to it (nobody hears what). Which of them it is changes.
// n: their number, the same for both; first: he is the one it is counted from. Gives how far each is turned to the other, how far he leans, and a nod
export function mutters(n, first, T) {
  const L = 15 + (n % 5) * 2.7, t = T + n * 7.3, i = Math.floor(t / L), d = 3.6 + hash(i, n) * 2, u = (t - i * L - hash(n, i) * (L - d - 1)) / d; if (hash(i + 0.5, n) < 0.35 || u <= 0 || u >= 1) return null;
  const he = (hash(n + 0.5, i) < 0.5) === first; if (he) { const k = env(u, 0.16, 0.2); return { w: k, lean: 5 * k, nod: Math.sin(t * 7.1) * 1.8 * k }; }
  const v = (u - 0.14) / 0.86; if (v <= 0) return null; const k = env(v, 0.2, 0.25), y = v > 0.55 && v < 0.8 ? Math.sin((v - 0.55) / 0.25 * Math.PI * 2) : 0; return { w: 0.62 * k, lean: 7 * k, nod: 5 * Math.max(0, y) };
}
// something close by that they all felt (the bolt coming down): how a man takes it. since: seconds from it; k: how near
export function starts(pose, who, since, k = 1) {
  const M = TEMPERS[who.temper] || TEMPERS.steady, u = since - who.ph * 0.1; if (u <= 0 || u > 1.6) return pose; const jump = { nervous: 1.35, drilled: 0.35, tired: 1.1, steady: 0.6, curious: 0.85, restless: 0.9 }[who.temper] ?? 0.8, e = ease(u / 0.07) * Math.exp(-Math.max(0, u - 0.18) * 3.4) * jump * k; void M;
  return addPose(pose, { hips: [0, -0.035 * e, -0.012 * e], spine: [9 * e, 0, 0], neck: [6 * e, 0, 0], head: [9 * e, 0, 0], clavR: [0, 0, -15 * e], clavL: [0, 0, 15 * e] }, 1);
}
