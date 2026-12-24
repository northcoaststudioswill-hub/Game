// The fighting forms of the Assay, authored as poses for the rig.
//
// THE TURN (Kael, through training and the Assay) sits on top of Bank Hands, the valve-man's way of
// fighting he came up the lift with. "Never give ground. Do not stop the pressure; turn it." He stands
// low with the ram arm out in front like a buckler and the blade coiled at his hip, attacks in a
// three-cut chain (cut, reverse cut, leaping overhead), boots, butts, hooks men in with the rigging line,
// and never blocks: his parry carries him round behind the other man.
//
// THE MEASURE (the Accredited: Vant, the cadets, Lucan) is the duelling form. Upright, side-on, the
// point in line, the off hand at the small of the back. Three blows: the thrust, the cross cut, the
// overhead. It keeps its distance, and a parry answers by itself.
//
// Pace is the first style test's: a tenth of a second to wind up, a strike that lands inside two
// frames, the next cut available a fifth of a second after the last. Each character's movement
// profile (def.move) scales anticipation and recovery.
import { Clip, REST, lerpPose, addPose } from './rig.js';
import { bareGuard, fistMoves, ahead } from './fists.js';

export const styleOf = (def) => ((def.move?.formal ?? 0) > 0.6 ? 'measure' : 'turn');

const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// the blade hand: where the grip is, where the point goes, which way the edge leads
const blade = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), blade: true, pole: pole || [-0.6, -0.5, -0.3] });
// an empty hand or a fist: fingers along aim, palm facing up
const hand = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), pole });

// A cut. The hand circles a pivot near the shoulder in the plane of `f` (toward the other man) and
// `s` (the side the cut comes from); the blade trails the hand on the way in, lines up with the arm
// at contact and passes it on the way out, and the edge always leads. Angles are in degrees from `f`.
// Times: tw the start of the swing, tc contact, tf the end of the follow-through.
function cut(tw, tc, tf, o) {
  // f and s are given in the character's frame; `at` is the trunk's [pitch, yaw] at contact, which
  // puts them in the chest's frame so the edge arrives where the other man is standing
  const [pt, yw] = (o.at || [0, 0]).map(a => a * Math.PI / 180);
  const toChest = (v) => { const x = v[0] * Math.cos(yw) - v[2] * Math.sin(yw), z = v[0] * Math.sin(yw) + v[2] * Math.cos(yw); return [x, v[1] * Math.cos(pt) + z * Math.sin(pt), -v[1] * Math.sin(pt) + z * Math.cos(pt)]; };
  const f = nrm(toChest(o.f || [0, -0.1, 1]));
  let s = toChest(o.s); const d = s[0] * f[0] + s[1] * f[1] + s[2] * f[2];
  s = nrm([s[0] - f[0] * d, s[1] - f[1] * d, s[2] - f[2] * d]);
  const c = o.c || [-0.2, 0.1, 0.02], a0 = o.a0 ?? 105, a1 = o.a1 ?? -80, r0 = o.r0 ?? 0.3, r1 = o.r1 ?? 0.53;
  const lag0 = o.lag0 ?? 55, lag1 = o.lag1 ?? -40, n0 = o.n0 ?? 4, n1 = o.n1 ?? 4;
  const keys = [];
  const at = (t, th, ease) => {
    const lag = th > 0 ? lag0 * (th / a0) : lag1 * (th / a1);
    const ph = (th + lag) * Math.PI / 180, a = th * Math.PI / 180;
    const k = Math.min(1, Math.abs(th) / 95), r = r1 - (r1 - r0) * k * k;
    const p = [c[0] + r * (Math.cos(a) * f[0] + Math.sin(a) * s[0]), c[1] + r * (Math.cos(a) * f[1] + Math.sin(a) * s[1]), c[2] + r * (Math.cos(a) * f[2] + Math.sin(a) * s[2])];
    if (o.wrap && th < 0) { const w = (th / a1) ** 2; p[0] += o.wrap[0] * w; p[1] += o.wrap[1] * w; p[2] += o.wrap[2] * w; }
    // the hand goes round the chest, not through it
    if (p[0] > -0.25 && p[0] < 0.25 && p[1] < 0.22) p[2] = Math.max(p[2], 0.17);
    const aim = [Math.cos(ph) * f[0] + Math.sin(ph) * s[0], Math.cos(ph) * f[1] + Math.sin(ph) * s[1], Math.cos(ph) * f[2] + Math.sin(ph) * s[2]];
    const up = [Math.sin(ph) * f[0] - Math.cos(ph) * s[0], Math.sin(ph) * f[1] - Math.cos(ph) * s[1], Math.sin(ph) * f[2] - Math.cos(ph) * s[2]];
    keys.push([t, { R: blade(p, aim, up, o.pole) }, ease]);
  };
  for (let i = 0; i <= n0; i++) { const u = i / n0; at(tw + (tc - tw) * u, a0 * (1 - u * u), 'lin'); }
  for (let i = 1; i <= n1; i++) { const u = i / n1; at(tc + (tf - tc) * u, a1 * (1 - (1 - u) ** 2), 'lin'); }
  return keys;
}

// ---------------------------------------------------------------------------------------- stances
export function guardPose(def, bare = false) {
  if (bare) return bareGuard(styleOf(def) === 'measure');
  const m = def.move || {}, st = m.stance ?? 1, low = (st - 1) * 0.12;
  if (styleOf(def) === 'measure') {
    // the school's guard: upright, side-on, point in line, off hand at the small of the back
    return {
      hips: [0, -0.045, 0], hipRot: [0, 32, 0], spine: [3, -24, 0], neck: [0, -6, 0], head: [-2, -4, 0],
      R: blade([-0.12, -0.18, 0.42], [0.05, 0.18, 0.98], [0, 0.98, -0.18], [-0.7, -0.6, 0]),
      L: hand([0.17, -0.42, -0.16], [-0.4, -0.3, -0.8], [-0.6, 0.6, 0.2], [0.8, 0, -0.6]),
      gripR: 1, gripL: 0.5,
      fR: { p: [-0.07, 0.086, 0.24], yaw: -4 }, fL: { p: [0.13, 0.086, -0.2], yaw: 72 },
    };
  }
  // Kael: ram side leading, weight forward over a bent front knee, the blade coiled at the hip
  return {
    hips: [0.01, -0.105 - low, 0.03], hipRot: [0, -28, 0], spine: [14, 13, 0], neck: [-5, 6, 0], head: [-4, 8, 0],
    R: blade([-0.25, -0.32, 0.15], [0.32, 0.34, 0.88], [0.05, -0.92, 0.34], [-0.75, -0.2, -0.6]),
    L: hand([0.15, -0.07, 0.34], [-0.3, 0.82, 0.48], [-0.86, -0.12, -0.3], [0.75, -0.65, 0.05]),
    gripR: 1, gripL: 1,
    fL: { p: [0.12 + low * 0.2, 0.086, 0.25 + low * 0.3], yaw: 6 }, fR: { p: [-0.16 - low * 0.2, 0.086, -0.21 - low * 0.3], yaw: -40 },
  };
}

// Breathing, weight shift and nerves on top of any pose. Kael never quite stops moving; the school stands still.
export function idleLayer(def, t, effort = 0, moving = 0) {
  const m = def.move || {}, formal = styleOf(def) === 'measure';
  const br = Math.sin(t * (1.6 + effort * 1.6)) * (1 + effort * 1.5);
  const sway = Math.sin(t * 0.7) * (0.6 + (m.nerves ?? 0) * 3);
  const o = {
    hips: [sway * 0.004, br * 0.004, 0], spine: [br * 0.9, sway * 0.6, sway * 0.4], head: [-br * 0.5, sway * 0.8, 0],
    clavR: [0, 0, -br * 0.8], clavL: [0, 0, br * 0.8],
  };
  if (!formal) {
    // a fighter's bounce through the knees, the ram hand riding it, the point describing a small circle
    const b = Math.sin(t * 5.2) * (m.bounce ?? 1) * (1 - moving * 0.6), b2 = Math.cos(t * 2.6);
    o.hips[1] += b * 0.007; o.hips[2] += b2 * 0.006; o.spine[0] += b * 0.8;
    o.L = { p: [b2 * 0.008, b * 0.008, b2 * 0.01] };
    o.R = { p: [0, b * 0.006, 0], aim: [Math.cos(t * 2.1) * 0.05, Math.sin(t * 2.1) * 0.05, 0] };
  } else {
    // the point never wavers; only a slow beat of the wrist
    const w = Math.sin(t * 1.3);
    o.R = { aim: [w * 0.012, Math.cos(t * 1.9) * 0.012, 0] };
    // unless he is sixteen and frightened (Dorian): then it will not hold still, and the breath is high and quick (OURS)
    if (m.tremble) { const k = m.tremble; o.R.aim[0] += Math.sin(t * 31) * 0.05 * k; o.R.aim[1] += Math.sin(t * 23 + 1) * 0.05 * k; o.spine[0] += Math.sin(t * 6.4) * 1.1 * k; o.clavR[2] -= Math.sin(t * 6.4) * 1.6 * k; o.clavL[2] += Math.sin(t * 6.4) * 1.6 * k; }
  }
  return o;
}

// ---------------------------------------------------------------------------------------- locomotion
// The run, above a jog. phase in [0,1), speed in m/s. (Below a jog the stance walks on stepping feet.)
export function runPose(def, phase, speed, guard) {
  const m = def.move || {}, k = Math.min(1, speed / 5.5);
  const stride = (0.38 + k * 0.62) * (m.stride ?? 1);
  const foot = (ph, side) => {
    const a = ph * Math.PI * 2;
    const z = Math.cos(a) * stride * 0.5;
    const lift = Math.max(0, Math.sin(a)) * (0.07 + k * 0.2);
    return { p: [side * 0.1, 0.086 + lift, z + 0.04], yaw: side * 6, pitch: Math.sin(a) > 0 ? -20 * Math.sin(a) * k : 8 * k * Math.max(0, -Math.cos(a)), toe: Math.max(0, -Math.sin(a)) * 18 * k };
  };
  const bob = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.04 * k * (m.bounce ?? 1);
  const swing = Math.sin(phase * Math.PI * 2);
  const lean = (6 + k * 14) + (m.lean ?? 0) * k;
  const formal = styleOf(def) === 'measure';
  const run = {
    hips: [0, -0.04 - k * 0.05 + bob, 0], hipRot: [0, swing * 9 * k, 0], spine: [lean, -swing * 13 * k, 0], neck: [-lean * 0.4, swing * 5 * k, 0], head: [-lean * 0.3, swing * 4 * k, 0],
    fR: foot(phase, -1), fL: foot(phase + 0.5, 1),
    // the blade carried low at his side, point ahead and a little out, the edge the way his guard has it, so that breaking into a run
    // only lowers it (it used to trail point backward: every change of pace swung it half round him); the ram arm pumps
    R: blade([-0.25, -0.31 - swing * 0.03, 0.1 - swing * 0.12 * k], [-0.24, -0.16 + swing * 0.05 * k, 0.95], [0.02, guard?.R?.up?.[1] > 0 ? 0.98 : -0.98, 0.17], [-0.7, -0.35, -0.6]),
    L: hand([0.18, -0.24 + swing * 0.05 * k, 0.12 + swing * 0.2 * k], [-0.1, 0.5, 0.85], [-0.95, 0, 0.2], [0.6, -0.5, -0.4]),
    gripR: 1, gripL: 1,
  };
  if (formal) run.L = hand([0.17, -0.38, -0.12], [-0.4, -0.3, -0.8], [-0.6, 0.6, 0.2], [0.8, 0, -0.6]);
  return run;
}

// ---------------------------------------------------------------------------------------- the move list
// Each clip: keys [time, pose, ease], plus what the combat system reads:
//   hit [t0, t1] active window · cancel: earliest follow-up · lunge: metres travelled, over lungeAt [t0, t1]
//   dmg, poise, push (m/s of knockback), reach (m) and arc (half-angle) · guardBreak · launch (off his feet)
export function moveList(def, J, bare = false) {
  const G = guardPose(def, bare), m = def.move || {};
  const ant = m.anticipation ?? 1, rec = m.recovery ?? 1;
  const T = (t) => t * ant, U = (t) => t * rec;
  const L = {}, stances = {};
  Object.defineProperty(L, 'stances', { value: stances });   // poses to stand in, kept out of the list of moves
  const style = styleOf(def);
  const g = (f, d) => add(G[f], d);
  const ft = (s, d, o = {}) => ({ p: add(G['f' + s].p, d), yaw: G['f' + s].yaw + (o.yaw || 0), pitch: o.pitch || 0, roll: o.roll || 0, knee: o.knee });

  if (style === 'turn') {
    // ---- the chain: cut, reverse cut, leaping overhead
    { // Cut: forehand, from over the right shoulder down to the left hip, the back foot driving through
      const tw = T(0.09), tc = tw + 0.06, tf = tc + 0.08, end = tf + U(0.24);
      L.chain1 = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.01, -0.03]), hipRot: [0, -46, 0], spine: [8, -8, 4], gripL: 1,
          L: hand([0.2, -0.1, 0.3], [-0.2, 0.7, 0.6], [-0.9, -0.1, -0.3], [0.8, -0.5, 0]) }, 'out'],
        ...cut(tw * 0.35, tc, tf, { at: [18, 16], f: [0.04, -0.14, 1], s: [-0.58, 0.8, -0.1], a0: 112, a1: -66, r0: 0.3, r1: 0.55, c: [-0.19, 0.1, 0.04], wrap: [0.1, -0.06, 0.05] }),
        [tc, { hips: g('hips', [0, -0.05, 0.14]), hipRot: [0, 8, 0], spine: [18, 8, -4],
          L: hand([0.3, -0.2, -0.05], [0.3, -0.5, -0.6], [-0.3, 0.2, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.13, 0.086, 0.34], yaw: -8 }, fL: { p: [0.14, 0.086, -0.16], yaw: 34 } }, 'in2'],
        [tf, { hips: g('hips', [0, -0.07, 0.16]), hipRot: [0, 26, 0], spine: [22, 22, -6] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.045], cancel: tc + 0.085, lunge: 0.6, lungeAt: [tw * 0.4, tc + 0.02], dmg: 9, poise: 10, push: 3.2, reach: 1.9, arc: 80, name: 'Cut' });
    }
    { // Reverse cut: backhand, rising from the left hip across his face
      const tw = T(0.07), tc = tw + 0.06, tf = tc + 0.08, end = tf + U(0.26);
      L.chain2 = new Clip([
        [0, { hips: g('hips', [0, -0.07, 0.14]), hipRot: [0, 26, 0], spine: [22, 22, -6], fR: { p: [-0.13, 0.086, 0.34], yaw: -8 }, fL: { p: [0.14, 0.086, -0.16], yaw: 34 } }],
        ...cut(0, tc, tf, { at: [12, -14], f: [0, 0.0, 1], s: [0.84, -0.5, 0.05], a0: 84, a1: -80, r0: 0.3, r1: 0.55, c: [-0.15, 0.06, 0.1], lag0: 60, lag1: -35, pole: [-0.5, -0.7, 0.1], wrap: [-0.08, 0.06, -0.06] }),
        [tc, { hips: g('hips', [0, -0.04, 0.16]), hipRot: [0, 0, 0], spine: [12, -14, 4],
          L: hand([0.26, -0.26, 0.02], [0.4, -0.5, -0.4], [-0.3, 0.2, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.14, 0.086, 0.36], yaw: -12 }, fL: { p: [0.15, 0.086, -0.2], yaw: 30 } }, 'in2'],
        [tf, { hips: g('hips', [0, -0.03, 0.14]), hipRot: [0, -12, 0], spine: [6, -28, 6] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.045], cancel: tc + 0.085, lunge: 0.5, lungeAt: [0.01, tc + 0.02], dmg: 9, poise: 10, push: 3.2, reach: 1.9, arc: 80, name: 'Reverse cut' });
    }
    { // Leaping overhead: both feet leave the ground and the whole of him comes down behind the edge
      const tw = T(0.17), tc = tw + 0.075, tf = tc + 0.07, end = tf + U(0.36);
      L.chain3 = new Clip([
        [0, { hipRot: [0, -12, 0], spine: [6, -28, 6] }],
        [tw * 0.45, { hips: g('hips', [0, -0.1, 0.0]), hipRot: [0, -6, 0], spine: [16, -10, 0] }, 'out'],
        [tw, { hips: [0, 0.3, 0.02], hipRot: [0, 4, 0], spine: [-16, -4, 0], head: [10, 0, 0],
          L: hand([0.34, 0.12, 0.02], [0.5, 0.7, -0.3], [-0.5, 0.2, -0.8], [0.8, -0.2, -0.5]),
          fR: { p: [-0.12, 0.5, 0.12], yaw: -6, pitch: 34 }, fL: { p: [0.13, 0.42, -0.26], yaw: 10, pitch: 44 } }, 'out'],
        ...cut(tw * 0.5, tc, tf, { at: [36, 20], f: [0, -0.22, 1], s: [-0.1, 1, 0.1], a0: 128, a1: -56, r0: 0.32, r1: 0.57, c: [-0.17, 0.12, 0.04], lag0: 62, lag1: -22 }),
        [tc, { hips: g('hips', [0, -0.2, 0.2]), hipRot: [0, 12, 0], spine: [36, 8, 0], head: [-18, 0, 0],
          L: hand([0.32, -0.16, -0.12], [0.5, -0.4, -0.6], [-0.3, 0.3, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.13, 0.086, 0.42], yaw: -6 }, fL: { p: [0.16, 0.086, -0.3], yaw: 30, pitch: 12 } }, 'in'],
        [tf, { hips: g('hips', [0, -0.25, 0.22]), spine: [40, 10, 0] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.035, tc + 0.05], cancel: tc + 0.2, lunge: 1.0, lungeAt: [tw * 0.45, tc + 0.01], dmg: 17, poise: 26, push: 5.5, reach: 2.05, arc: 65, name: 'Leaping overhead', finisher: true, big: true, high: true });
    }
    { // Out of the dash: the point first, his whole weight behind it
      const tc = 0.09, end = tc + 0.1 + U(0.22);
      L.dashcut = new Clip([
        [0, { hips: g('hips', [0, -0.1, 0.1]), hipRot: [0, -40, 0], spine: [26, -6, 0], R: blade([-0.3, -0.26, -0.02], [0.3, 0.1, 0.95], [0.2, -0.95, 0.1], [-0.6, 0.1, -0.8]) }],
        [tc, { hips: g('hips', [0, -0.16, 0.26]), hipRot: [0, 30, 0], spine: [26, 22, 0],
          R: blade([-0.02, -0.06, 0.6], [-0.1, -0.02, 1], [0, -1, 0], [-0.7, -0.6, 0]),
          L: hand([0.32, -0.16, -0.2], [0.4, -0.4, -0.8], [-0.3, 0.3, -0.9], [0.7, 0.2, -0.7]),
          fR: { p: [-0.11, 0.086, 0.5], yaw: -6 }, fL: { p: [0.15, 0.086, -0.36], yaw: 34, pitch: 14 } }, 'snap'],
        [tc + 0.1, { hips: g('hips', [0, -0.15, 0.24]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.04, tc + 0.05], cancel: tc + 0.1, lunge: 1.3, lungeAt: [0, tc + 0.02], dmg: 12, poise: 16, push: 4.2, reach: 2.2, arc: 45, name: 'Dash cut' });
    }
    { // Wide Cut: the whole body wound round and let go, level, through everything in front of him
      const tw = T(0.24), tc = tw + 0.085, tf = tc + 0.11, end = tf + U(0.34);
      L.heavy = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.05, -0.08]), hipRot: [0, -72, 0], spine: [6, -34, 6], head: [0, 40, 0],
          L: hand([0.26, -0.06, 0.3], [-0.5, 0.4, 0.75], [-0.8, -0.2, -0.5], [0.8, -0.5, 0]),
          fR: { p: [-0.2, 0.086, -0.3], yaw: -70 }, fL: { p: [0.13, 0.086, 0.22], yaw: -8 } }, 'out'],
        ...cut(tw * 0.3, tc, tf, { at: [16, 60], f: [0, -0.05, 1], s: [-1, 0.16, 0], a0: 110, a1: -80, r0: 0.34, r1: 0.58, c: [-0.17, 0.02, 0.06], lag0: 68, lag1: -45, n0: 5, n1: 5, pole: [-0.5, -0.8, -0.1], wrap: [0.12, 0.1, -0.1] }),
        [tc, { hips: g('hips', [0, -0.12, 0.2]), hipRot: [0, 30, 0], spine: [16, 30, -6], head: [0, -20, 0],
          L: hand([0.34, -0.2, -0.14], [0.5, -0.3, -0.7], [-0.3, 0.3, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.15, 0.086, 0.42], yaw: -4 }, fL: { p: [0.17, 0.086, -0.2], yaw: 44 } }, 'in'],
        [tf, { hips: g('hips', [0, -0.1, 0.2]), hipRot: [0, 58, 0], spine: [14, 48, -8] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.045, tc + 0.06], cancel: tc + 0.24, lunge: 1.0, lungeAt: [tw * 0.6, tc + 0.03], dmg: 24, poise: 44, push: 6, reach: 2.15, arc: 180, name: 'Wide Cut', spin: true, guardBreak: true, big: true, launch: true, level: true });
    }
    { // The boot: it was a door before it was a technique
      const tw = T(0.1), tc = tw + 0.065, end = tc + 0.09 + U(0.22);
      L.kick = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.06, -0.02]), hipRot: [0, -6, 0], spine: [-4, 4, 0], fR: { p: [-0.1, 0.52, 0.16], yaw: -4, pitch: -30, knee: [0, 1.5, 1] }, fL: { p: [0.1, 0.086, 0.06], yaw: 24 } }, 'out'],
        [tc, { hips: g('hips', [0, 0.05, 0.1]), hipRot: [0, 18, 0], spine: [-20, 10, 0], head: [16, 0, 0],
          fR: { p: [-0.05, 0.74, 0.86], yaw: -4, pitch: -8 }, fL: { p: [0.1, 0.086, 0.04], yaw: 30 },
          R: blade([-0.3, -0.22, 0.02], [-0.1, 0.5, -0.86], [0, 0.86, 0.5], [-0.6, -0.2, -0.7]),
          L: hand([0.28, -0.05, 0.18], [-0.3, 0.7, 0.6], [-0.9, -0.1, -0.3], [0.8, -0.5, 0]) }, 'snap'],
        [tc + 0.09, { fR: { p: [-0.08, 0.5, 0.5], yaw: -4, pitch: -20, knee: [0, 1.5, 1] } }, 'io'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.05], cancel: tc + 0.13, lunge: 0.45, lungeAt: [tw * 0.5, tc], dmg: 7, poise: 34, push: 7, reach: 1.7, arc: 40, name: 'Boot', guardBreak: true, kind: 'kick', big: true, launch: true });
      L.boot = L.kick;   // the kick held: it sends him flying into the others
    }
    { // The headbutt, when there is no room for anything else
      const tw = 0.07, tc = 0.13, end = tc + 0.08 + U(0.18);
      L.butt = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.02, -0.02]), hipRot: [0, -4, 0], spine: [-22, 0, 0], head: [-16, 0, 0],
          L: hand([0.22, -0.02, 0.44], [-0.3, 0.3, 0.9], [-0.9, 0, 0.3], [0.8, -0.5, 0]), R: blade([-0.34, -0.3, 0.0], [0.1, -0.2, -0.97], [0, 0.97, -0.2], [-0.6, -0.2, -0.7]), gripL: 0.6 }, 'out'],
        [tc, { hips: g('hips', [0, -0.02, 0.2]), spine: [34, 0, 0], neck: [14, 0, 0], head: [20, 0, 0],
          L: hand([0.24, -0.22, 0.22], [-0.3, 0.2, 0.9], [-0.9, 0, 0.3], [0.8, -0.5, 0]), gripL: 1 }, 'snap'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.04], cancel: tc + 0.1, lunge: 0.3, lungeAt: [tw, tc], dmg: 8, poise: 40, push: 3.5, reach: 1.2, arc: 45, name: 'Headbutt', guardBreak: true, kind: 'butt', look: 0 });
    }
    { // The ram: a valve-man's jab with a piston behind it
      const tw = T(0.09), tc = tw + 0.055, end = tc + 0.1 + U(0.2);
      L.ram = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0, -0.03]), hipRot: [0, -4, 0], spine: [8, 26, 0], L: hand([0.24, -0.14, 0.06], [0, 0.15, 1], [-0.95, 0, 0.1], [0.8, -0.3, -0.5]) }, 'out'],
        [tc, { ...ahead({ hips: g('hips', [0, -0.06, 0.18]), hipRot: [0, -44, 0], spine: [14, -26, 0], l: [[0.03, 0.06, 0.74], [0, 0.03, 1], [-0.95, 0, 0], [0.75, -0.65, 0]] }),   /* straight ahead of him: it used to go out to his right */
          R: blade([-0.3, -0.3, -0.02], [0.3, 0.2, 0.9], [0, -0.95, 0.2], [-0.6, -0.1, -0.8]),
          fL: { p: [0.12, 0.086, 0.44], yaw: 4 }, fR: { p: [-0.17, 0.086, -0.24], yaw: -44, pitch: 10 } }, 'snap'],
        [tc + 0.1, { hips: g('hips', [0, -0.06, 0.16]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.02, tc + 0.06], cancel: tc + 0.14, lunge: 0.7, lungeAt: [tw * 0.5, tc + 0.01], dmg: 14, poise: 36, push: 6, reach: 1.75, arc: 45, name: 'Ram', piston: tc - 0.015, kind: 'ram', big: true });
    }
    { // Breach: the ram's full charge through a man who will not open
      const tw = 0.36, tc = 0.44, end = 1.0;
      L.breach = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.1, -0.12]), hipRot: [0, 20, 0], spine: [18, 34, 0], head: [0, -30, 0],
          L: hand([0.26, -0.18, -0.12], [0, 0, 1], [-0.95, 0.2, 0], [0.8, -0.2, -0.6]),
          R: blade([-0.08, -0.3, 0.26], [0.2, 0.2, 0.95], [0, -0.95, 0.2]),
          fL: { p: [0.14, 0.086, 0.12], yaw: 16 }, fR: { p: [-0.18, 0.086, -0.34], yaw: -50, pitch: 16 } }, 'out'],
        [tc, { hips: g('hips', [0, -0.12, 0.28]), hipRot: [0, -52, 0], spine: [18, -30, 0], head: [0, 24, 0],
          L: hand([0.02, -0.02, 0.68], [-0.1, 0.04, 1], [-0.95, 0, 0], [0.7, -0.7, 0]),
          R: blade([-0.32, -0.28, -0.1], [0.2, 0.3, 0.9], [0, -0.95, 0.3], [-0.6, -0.1, -0.8]),
          fL: { p: [0.13, 0.086, 0.5], yaw: 2 }, fR: { p: [-0.18, 0.086, -0.34], yaw: -46, pitch: 18 } }, 'snap'],
        [tc + 0.2, { hips: g('hips', [0, -0.12, 0.26]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.08], cancel: 0.78, lunge: 2.2, lungeAt: [tw - 0.06, tc + 0.03], dmg: 36, poise: 90, push: 9, reach: 2.0, arc: 50, name: 'Breach', piston: tc - 0.02, guardBreak: true, kind: 'ram', cost: 1, big: true, launch: true, armour: true });
    }
    { // The rising cut: out of the Turn, from the knee to over his own head, coming up under the other man's guard
      const tw = T(0.1), tc = tw + 0.065, tf = tc + 0.09, end = tf + U(0.3);
      L.upcut = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.14, -0.02]), hipRot: [0, 14, 0], spine: [32, 24, 0], head: [-18, -12, 0],
          L: hand([0.3, -0.24, 0.06], [-0.2, 0.3, 0.9], [-0.9, -0.1, -0.3], [0.8, -0.4, -0.2]),
          fR: { p: [-0.15, 0.086, 0.1], yaw: -20 }, fL: { p: [0.14, 0.086, -0.12], yaw: 20 } }, 'out'],
        ...cut(tw * 0.4, tc, tf, { at: [-6, -8], f: [0, 0.12, 1], s: [0.4, -1, 0.05], a0: 100, a1: -72, r0: 0.3, r1: 0.56, c: [-0.17, 0.0, 0.08], lag0: 55, lag1: -28, pole: [-0.6, -0.6, 0] }),
        [tc, { hips: g('hips', [0, 0.03, 0.14]), hipRot: [0, -8, 0], spine: [-6, -8, 0], head: [8, 4, 0],
          L: hand([0.3, -0.3, -0.08], [0.3, -0.6, -0.5], [-0.3, 0.2, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.13, 0.086, 0.36], yaw: -8 }, fL: { p: [0.14, 0.11, -0.14], yaw: 30, pitch: 22 } }, 'in2'],
        [tf, { hips: g('hips', [0, 0.11, 0.16]), spine: [-18, -18, 0], head: [14, 8, 0],
          fR: { p: [-0.13, 0.13, 0.38], yaw: -8, pitch: 26 }, fL: { p: [0.14, 0.15, -0.1], yaw: 30, pitch: 32 } }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.05], cancel: tc + 0.1, lunge: 0.6, lungeAt: [tw * 0.4, tc + 0.02], dmg: 12, poise: 24, push: 2.4, reach: 1.95, arc: 75, name: 'Rising cut', big: true, rising: true });
    }
    { // The pommel: when the blade is past him and the hilt is not
      const tw = 0.07, tc = 0.13, end = tc + 0.1 + U(0.2);
      L.pommel = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0, -0.03]), hipRot: [0, -52, 0], spine: [8, -22, 0],
          R: blade([-0.32, -0.02, 0.0], [-0.3, 0.5, -0.8], [0, 0.85, 0.5], [-0.8, -0.2, -0.5]) }, 'out'],
        [tc, { hips: g('hips', [0, -0.04, 0.18]), hipRot: [0, 22, 0], spine: [12, 26, 0], head: [0, -14, 0],
          R: blade([0.0, 0.1, 0.56], [-0.45, 0.6, -0.66], [0.3, 0.75, 0.6], [-0.7, -0.6, 0]),
          L: hand([0.3, -0.2, -0.1], [0.3, -0.5, -0.6], [-0.3, 0.2, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.13, 0.086, 0.36], yaw: -8 }, fL: { p: [0.14, 0.086, -0.16], yaw: 34 } }, 'snap'],
        [tc + 0.1, { hips: g('hips', [0, -0.04, 0.16]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.04], cancel: tc + 0.1, lunge: 0.4, lungeAt: [tw, tc], dmg: 8, poise: 30, push: 3, reach: 1.3, arc: 45, name: 'Pommel', guardBreak: true, kind: 'butt' });
    }
    { // The roar: what he brought up the lift, let out once
      L.roar = new Clip([
        [0, REST],
        [0.1, { hips: g('hips', [0, -0.13, 0]), hipRot: [0, -8, 0], spine: [26, 0, 0], head: [18, 0, 0],
          R: blade([-0.3, -0.3, 0.12], [0.2, -0.6, 0.7], [0, 0.7, 0.6], [-0.7, -0.2, -0.5]), L: hand([0.3, -0.3, 0.12], [0, -0.5, 0.8], [-1, 0, 0], [0.7, -0.4, -0.3]) }, 'out'],
        [0.24, { hips: g('hips', [0, -0.03, -0.03]), hipRot: [0, 0, 0], spine: [-20, 0, 0], neck: [-10, 0, 0], head: [-22, 0, 0],
          R: blade([-0.46, -0.22, -0.02], [-0.5, -0.72, 0.4], [0.3, 0.3, 0.9], [-0.6, 0, -0.8]),
          L: hand([0.46, -0.22, -0.02], [0.6, -0.7, 0.3], [0, 0, 1], [0.6, 0, -0.8]), gripL: 1,
          fR: { p: [-0.25, 0.086, -0.1], yaw: -32 }, fL: { p: [0.25, 0.086, 0.06], yaw: 24 } }, 'snap'],
        [0.5, { spine: [-23, 2, 0], head: [-25, -3, 0], hips: g('hips', [0, -0.02, -0.03]) }, 'lin'],
        [0.8, { spine: [-18, -2, 0], head: [-20, 3, 0] }, 'lin'],
        [1.05, REST, 'io'],
      ], { name: 'Roar', look: 0, lead: 0 });
    }
    { // The flick: blood off the blade, and breath
      const low = blade([-0.4, -0.42, 0.1], [-0.55, -0.8, 0.2], [0.3, 0, 0.95], [-0.7, -0.2, -0.5]);
      L.flick = new Clip([
        [0, REST],
        [0.12, { hipRot: [0, -12, 0], spine: [6, 4, 0], R: blade([-0.38, -0.16, 0.22], [-0.3, 0.3, 0.9], [0, -0.9, 0.3], [-0.7, -0.4, -0.3]) }, 'out'],
        [0.2, { hipRot: [0, -20, 0], spine: [2, 0, 0], hips: g('hips', [0, 0.03, -0.02]), R: low }, 'snap'],
        [0.7, { R: low, spine: [0, 0, 0], head: [6, 0, 0] }, 'lin'],
        [1.0, REST, 'io'],
      ], { name: 'Flick', cancel: 0.25, lead: 0 });
    }
    { // The hook: the rigging line off the valve banks, thrown overhand and hauled in
      L.hook = new Clip([
        [0, REST],
        [0.1, { hipRot: [0, -6, 0], spine: [2, 22, 0], L: hand([0.3, 0.2, -0.1], [0.3, 0.6, -0.7], [-0.7, 0.3, -0.6], [0.8, 0.1, -0.5]), gripL: 0.9 }, 'out'],
        [0.18, { hips: g('hips', [0, -0.03, 0.1]), hipRot: [0, -46, 0], spine: [16, -22, 0], L: hand([0.06, 0.02, 0.66], [-0.1, -0.15, 1], [-0.9, 0.2, 0], [0.7, -0.6, 0]), gripL: 0.2 }, 'snap'],
        [0.3, { hips: g('hips', [0, -0.04, 0.1]), L: hand([0.06, 0.0, 0.62], [-0.1, -0.1, 1], [-0.9, 0.2, 0], [0.7, -0.6, 0]), gripL: 1 }, 'lin'],
        [0.44, { hips: g('hips', [0, -0.1, -0.08]), hipRot: [0, 6, 0], spine: [4, 30, 0], L: hand([0.3, -0.24, -0.02], [-0.2, 0.2, 0.95], [-0.9, 0, 0.2], [0.8, -0.2, -0.6]),
          fL: { p: [0.13, 0.086, 0.18], yaw: 10 } }, 'snap'],
        [0.72, REST, 'io'],
      ], { cancel: 0.5, name: 'Hook', hook: { cast: 0.12, land: 0.24, haul: [0.3, 0.46] } });
    }
    { // The dash: low, driving, the blade trailing
      L.dodge = new Clip([
        [0, REST],
        [0.05, { hips: g('hips', [0, -0.16, 0.12]), hipRot: [0, -10, 0], spine: [34, 0, 0], head: [-20, 0, 0],
          R: blade([-0.3, -0.3, -0.12], [0.1, -0.1, -0.99], [0, 0.99, -0.1], [-0.5, 0.1, -0.8]),
          L: hand([0.2, -0.2, 0.3], [-0.2, 0.3, 0.9], [-0.9, 0, 0.3], [0.8, -0.5, 0]),
          fL: { p: [0.11, 0.2, 0.34], yaw: 4, pitch: -24 }, fR: { p: [-0.14, 0.14, -0.4], yaw: -10, pitch: 40 } }, 'out'],
        [0.2, { hips: g('hips', [0, -0.18, 0.1]), spine: [30, 0, 0],
          fL: { p: [0.12, 0.086, 0.3], yaw: 4 }, fR: { p: [-0.15, 0.2, -0.2], yaw: -16, pitch: 30 } }, 'io'],
        [0.2 + U(0.12), REST, 'io'],
      ], { iframes: [0, 0.22], cancel: 0.17, lunge: 3.3, lungeAt: [0, 0.2], name: 'Dash', dash: true });
    }
    { // The Turn. The blade takes his line across and away...
      L.parry = new Clip([
        [0, REST],
        [0.05, { hips: g('hips', [0, -0.02, 0.04]), hipRot: [0, -4, 0], spine: [10, -4, 0],
          R: blade([0.02, 0.0, 0.42], [0.62, 0.74, 0.25], [-0.4, 0.0, 0.92], [-0.7, -0.6, -0.1]),
          L: hand([0.26, -0.16, 0.12], [-0.3, 0.6, 0.7], [-0.9, -0.1, -0.3], [0.8, -0.4, -0.2]) }, 'snap'],
        [0.24, { R: blade([0.0, -0.02, 0.4], [0.58, 0.78, 0.25], [-0.4, 0.0, 0.92], [-0.7, -0.6, -0.1]) }, 'lin'],
        [0.38, REST, 'io'],
      ], { parry: [0, 0.2], cancel: 0.22, name: 'Parry' });
      // ...and his own feet take him round behind the man who made it.
      L.turn = new Clip([
        [0, { hipRot: [0, -4, 0], R: blade([0.02, 0.0, 0.42], [0.62, 0.74, 0.25], [-0.4, 0.0, 0.92], [-0.7, -0.6, -0.1]) }],
        [0.12, { hips: g('hips', [0.04, -0.1, 0.06]), hipRot: [0, 40, 0], spine: [20, 24, -8], head: [0, -30, 0],
          R: blade([0.2, -0.1, 0.34], [0.9, 0.3, 0.3], [-0.2, -0.2, 0.95], [-0.5, -0.7, 0]),
          L: hand([0.3, -0.2, 0.0], [0.3, -0.2, -0.9], [-0.9, 0, -0.3], [0.8, 0, -0.6]) }, 'out'],
        [0.3, { hips: g('hips', [0, -0.08, 0.02]), hipRot: [0, -50, 0], spine: [10, -20, 0],
          R: blade([-0.3, 0.02, -0.04], [-0.3, 0.6, -0.74], [0.4, 0.7, 0.6], [-0.7, -0.1, -0.6]) }, 'io'],
        [0.42, REST, 'io'],
      ], { cancel: 0.26, name: 'Turn', iframes: [0, 0.34], fade: 0.03 });
    }
    // ---- the rest of the Assay's moves (canon, the old game's list): the heavy, the kicks, the air, the throw
    { // Heavy: the strike held. The rising cut with everything under it; it goes through a guard and lifts a man.
      const tw = T(0.2), tc = tw + 0.07, tf = tc + 0.1, end = tf + U(0.34);
      L.launch = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.18, -0.04]), hipRot: [0, 20, 0], spine: [36, 28, 0], head: [-20, -14, 0],
          L: hand([0.3, -0.26, 0.06], [-0.2, 0.3, 0.9], [-0.9, -0.1, -0.3], [0.8, -0.4, -0.2]),
          fR: { p: [-0.16, 0.086, 0.06], yaw: -24 }, fL: { p: [0.15, 0.086, -0.1], yaw: 22 } }, 'out'],
        ...cut(tw * 0.4, tc, tf, { at: [-8, -8], f: [0, 0.16, 1], s: [0.4, -1, 0.05], a0: 108, a1: -80, r0: 0.3, r1: 0.57, c: [-0.17, 0.0, 0.08], lag0: 60, lag1: -30, pole: [-0.6, -0.6, 0] }),
        [tc, { hips: g('hips', [0, 0.05, 0.16]), hipRot: [0, -10, 0], spine: [-10, -10, 0], head: [10, 4, 0],
          L: hand([0.3, -0.3, -0.08], [0.3, -0.6, -0.5], [-0.3, 0.2, -0.9], [0.8, 0, -0.6]),
          fR: { p: [-0.13, 0.086, 0.38], yaw: -8 }, fL: { p: [0.14, 0.12, -0.14], yaw: 30, pitch: 24 } }, 'in2'],
        [tf, { hips: g('hips', [0, 0.13, 0.18]), spine: [-22, -18, 0], head: [16, 8, 0],
          fR: { p: [-0.13, 0.15, 0.4], yaw: -8, pitch: 30 }, fL: { p: [0.14, 0.17, -0.1], yaw: 30, pitch: 34 } }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.035, tc + 0.055], cancel: tc + 0.16, lunge: 0.8, lungeAt: [tw * 0.5, tc + 0.02], dmg: 16, poise: 40, push: 3, reach: 2.0, arc: 80, name: 'Heavy', guardBreak: true, launch: true, big: true, rising: true });
    }
    { // Kick, kick, roundhouse. The lead foot snaps, then the back foot, then the whole of him turns behind the third.
      const tw = T(0.06), tc = tw + 0.05, end = tc + 0.07 + U(0.16);
      L.kick1 = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.03, -0.04]), spine: [-6, 6, 0], fL: { p: [0.12, 0.42, 0.24], yaw: 4, pitch: -30 }, fR: { p: [-0.15, 0.086, -0.18], yaw: -30 } }, 'out'],
        [tc, { hips: g('hips', [0, 0.04, 0.06]), hipRot: [0, -16, 0], spine: [-16, 2, 0], head: [12, 0, 0],
          fL: { p: [0.08, 0.6, 0.74], yaw: 4, pitch: -6 }, fR: { p: [-0.15, 0.086, -0.14], yaw: -34 } }, 'snap'],
        [tc + 0.07, { fL: { p: [0.12, 0.38, 0.4], yaw: 4, pitch: -20 } }, 'io'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.045], cancel: tc + 0.06, lunge: 0.35, lungeAt: [0, tc], dmg: 5, poise: 16, push: 3, reach: 1.6, arc: 50, name: 'Kick', guardBreak: true, kind: 'kick', foot: 'L' });
      L.kick2 = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.05, -0.02]), hipRot: [0, -4, 0], spine: [-4, 4, 0], fR: { p: [-0.1, 0.46, 0.14], yaw: -4, pitch: -30 }, fL: { p: [0.1, 0.086, 0.06], yaw: 24 } }, 'out'],
        [tc, { hips: g('hips', [0, 0.04, 0.1]), hipRot: [0, 16, 0], spine: [-18, 8, 0], head: [14, 0, 0],
          fR: { p: [-0.05, 0.66, 0.76], yaw: -4, pitch: -8 }, fL: { p: [0.1, 0.086, 0.04], yaw: 30 } }, 'snap'],
        [tc + 0.07, { fR: { p: [-0.08, 0.44, 0.44], yaw: -4, pitch: -20 } }, 'io'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.045], cancel: tc + 0.06, lunge: 0.35, lungeAt: [0, tc], dmg: 5, poise: 16, push: 3, reach: 1.6, arc: 50, name: 'Kick', guardBreak: true, kind: 'kick' });
    }
    { // The roundhouse: the third kick, the back leg coming round level
      const tw = T(0.12), tc = tw + 0.08, end = tc + 0.12 + U(0.24);
      L.roundhouse = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0.02, 0]), hipRot: [0, -60, 0], spine: [-4, -30, 0], head: [0, 40, 0],
          fR: { p: [-0.34, 0.5, -0.24], yaw: -80, pitch: -10 }, fL: { p: [0.08, 0.086, 0.12], yaw: -40 } }, 'out'],
        [tc, { hips: g('hips', [0, 0.03, 0.04]), hipRot: [0, 40, 0], spine: [-24, 26, 10], head: [10, -30, 0],
          fR: { p: [0.1, 0.9, 0.66], yaw: 60, pitch: 0, roll: 70 }, fL: { p: [0.08, 0.086, 0.08], yaw: 60 },
          L: hand([0.32, 0.0, 0.1], [0.2, 0.6, 0.7], [-0.9, -0.1, -0.3], [0.8, -0.5, 0]) }, 'snap'],
        [tc + 0.1, { hipRot: [0, 70, 0], spine: [-14, 40, 6], fR: { p: [0.3, 0.6, 0.2], yaw: 90, pitch: -10 } }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.04, tc + 0.05], cancel: tc + 0.14, lunge: 0.5, lungeAt: [tw * 0.5, tc], dmg: 9, poise: 34, push: 6, reach: 1.8, arc: 95, name: 'Roundhouse', guardBreak: true, kind: 'kick', big: true });
    }
    { // The flying kick: out of the dash, both feet off the ground and one of them through him
      const tc = 0.1, end = tc + 0.16 + U(0.2);
      L.flykick = new Clip([
        [0, { hips: g('hips', [0, -0.08, 0.08]), spine: [24, 0, 0], fL: { p: [0.12, 0.3, 0.2], yaw: 4, pitch: -20 }, fR: { p: [-0.14, 0.2, -0.3], yaw: -10, pitch: 40 } }],
        [tc, { hips: g('hips', [0, 0.26, 0.14]), hipRot: [0, 12, 0], spine: [-26, 10, 0], head: [20, 0, 0],
          fR: { p: [-0.04, 0.9, 0.86], yaw: -4, pitch: -6 }, fL: { p: [0.13, 0.62, -0.06], yaw: 10, pitch: 50 },
          R: blade([-0.32, -0.16, -0.06], [-0.2, 0.4, -0.9], [0, 0.9, 0.4], [-0.6, -0.2, -0.7]),
          L: hand([0.3, 0.04, 0.12], [0.2, 0.6, 0.7], [-0.9, -0.1, -0.3], [0.8, -0.5, 0]) }, 'snap'],
        [tc + 0.12, { hips: g('hips', [0, 0.2, 0.14]), fR: { p: [-0.06, 0.6, 0.6], yaw: -4, pitch: -16 } }, 'lin'],
        [tc + 0.16, { hips: g('hips', [0, -0.14, 0.1]), spine: [20, 0, 0] }, 'in'],
        [end, REST, 'io'],
      ], { hit: [0.05, tc + 0.08], cancel: tc + 0.16, lunge: 2.4, lungeAt: [0, tc + 0.06], dmg: 9, poise: 32, push: 6.5, reach: 1.8, arc: 50, name: 'Flying kick', guardBreak: true, kind: 'kick', big: true, launch: true, dash: true });
    }
    { // The throw: the ram hand takes him by the plate and the whole of Kael turns him over his hip
      const tw = 0.1, tc = 0.2, end = tc + 0.14 + U(0.2);
      L.throw = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.06, 0.12]), hipRot: [0, -20, 0], spine: [18, -10, 0],
          L: hand([0.06, 0.1, 0.56], [-0.1, 0.2, 1], [-0.95, 0, 0], [0.7, -0.6, 0]), gripL: 1,
          fL: { p: [0.12, 0.086, 0.36], yaw: 4 } }, 'out'],
        [tc, { hips: g('hips', [0, -0.12, 0.06]), hipRot: [0, 64, 0], spine: [20, 50, -10], head: [0, -30, 0],
          L: hand([-0.3, -0.06, 0.4], [-0.8, -0.3, 0.4], [0, 0, -1], [0.6, -0.6, -0.4]), gripL: 1,
          fR: { p: [-0.16, 0.086, 0.2], yaw: 40 }, fL: { p: [0.14, 0.086, 0.22], yaw: 70 } }, 'snap'],
        [tc + 0.14, { hipRot: [0, 70, 0], spine: [14, 54, -8], L: hand([-0.32, -0.24, 0.26], [-0.8, -0.5, 0.2], [0, 0, -1], [0.6, -0.6, -0.4]), gripL: 0.3 }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.06, tc + 0.03], cancel: tc + 0.16, lunge: 0.4, lungeAt: [0, tw], dmg: 6, poise: 60, push: 7.5, reach: 1.4, arc: 60, name: 'Throw', guardBreak: true, kind: 'ram', launch: true, big: true });
    }
    // The guard taken up: the ram forearm across in front like a buckler, the blade back and ready behind it.
    // Sat on the ground, knees up, arms on them: the camp round the fire. (OURS)
    stances.sit = { hips: [0, -0.74, -0.2], hipRot: [0, 0, 0], spine: [16, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0],
      R: hand([-0.2, -0.3, 0.42], [0.1, -0.3, 0.95], [0, 1, 0.3], [-0.8, -0.5, 0]), L: hand([0.2, -0.3, 0.42], [-0.1, -0.3, 0.95], [0, 1, 0.3], [0.8, -0.5, 0]), gripR: 0.4, gripL: 0.4,
      fL: { p: [0.16, 0.086, 0.42], yaw: 12 }, fR: { p: [-0.16, 0.086, 0.42], yaw: -12 } };
    // Down on one knee over something on the ground, both hands to it: the fire ring on day three. (OURS)
    stances.kneel = { hips: [0, -0.47, 0.03], hipRot: [0, 0, 0], spine: [30, 0, 0], neck: [6, 0, 0], head: [10, 0, 0],
      R: hand([-0.12, -0.4, 0.42], [0.25, -0.55, 0.8], [0.3, 0.8, 0.5], [-0.8, -0.4, 0.2]),
      L: hand([0.13, -0.43, 0.44], [-0.25, -0.55, 0.8], [-0.3, 0.8, 0.5], [0.8, -0.4, 0.2]), gripR: 0.85, gripL: 0.7,
      fL: { p: [0.13, 0.086, 0.24], yaw: 6 }, fR: { p: [-0.13, 0.12, -0.44], yaw: -8, pitch: 58 } };
    // Down on one knee beside somebody on the ground, bent to look at them; and the same with them sat up again, a hand on their shoulder. (OURS)
    stances.kneelBy = { ...stances.kneel, hips: [0, -0.5, 0.06], spine: [44, -6, 0], neck: [0, 0, 0], head: [-2, 0, 0],
      R: hand([-0.1, -0.36, 0.44], [0.2, -0.3, 0.93], [0, 0.93, 0.35], [-0.8, -0.3, 0.2]),
      L: hand([0.2, -0.33, 0.26], [-0.45, -0.35, 0.8], [0.1, 0.9, 0.4], [0.9, -0.3, -0.1]), gripR: 0.2, gripL: 0.4 };
    stances.kneelUp = { ...stances.kneelBy, spine: [16, 8, 0], neck: [4, 0, 0], head: [4, -4, 0],
      R: hand([-0.06, -0.24, 0.52], [0.15, 0.1, 0.98], [0, 0.98, -0.1], [-0.9, -0.4, 0]), gripR: 0.3 };
    // Standing among his own House with nothing in front of him: upright, the blade down at his side, the ram hanging. (OURS)
    stances.ease = { hips: [0, -0.02, 0], hipRot: [0, -8, 0], spine: [2, 6, 0], neck: [0, -2, 0], head: [0, -2, 0],
      R: blade([-0.28, -0.52, 0.07], [0.1, -0.55, 0.83], [0, 0.83, 0.55], [-0.7, -0.3, -0.6]),
      L: hand([0.26, -0.53, 0.08], [0.05, -0.98, 0.2], [-1, 0, 0.1], [0.75, -0.3, -0.6]), gripR: 1, gripL: 0.55,
      fL: { p: [0.11, 0.086, 0.07], yaw: 8 }, fR: { p: [-0.12, 0.086, -0.05], yaw: -16 } };
    stances.guardHigh = { hips: g('hips', [0, -0.03, -0.02]), spine: [8, 12, 0], head: [4, 2, 0],
      L: hand([0.06, 0.12, 0.34], [-0.92, 0.32, 0.2], [0.05, -0.2, -0.98], [0.85, -0.5, 0.1]),
      R: blade([-0.24, -0.12, 0.18], [0.3, 0.86, 0.4], [-0.4, -0.4, 0.82], [-0.75, -0.2, -0.6]) };
  } else {
    // ------------------------------------------------------------------------------ THE MEASURE
    { // The thrust: the arm first, then the foot, the back leg a straight line to the ground
      const tw = T(0.3), tc = tw + 0.085, end = tc + 0.14 + U(0.34);
      L.lunge = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, -0.03, -0.08]), spine: [0, -20, 0], R: blade([-0.14, -0.1, 0.24], [0.03, 0.06, 1], [0, 1, -0.06], [-0.7, -0.6, 0]),
          fR: { p: [-0.07, 0.086, 0.18], yaw: -4 } }, 'out'],
        [tc, { hips: g('hips', [0, -0.2, 0.4]), spine: [10, -32, 0], head: [-6, 0, 0],
          R: blade([-0.04, 0.0, 0.66], [0.03, 0.15, 1], [0, 1, -0.15], [-0.7, -0.5, 0]),
          L: hand([0.32, -0.16, -0.4], [0.3, -0.5, -0.8], [0, 1, 0], [0.6, 0.2, -0.7]), gripL: 0.1,
          fR: { p: [-0.07, 0.086, 0.84], yaw: -4 }, fL: { p: [0.13, 0.086, -0.36], yaw: 78, roll: -8 } }, 'snap'],
        [tc + 0.14, { hips: g('hips', [0, -0.19, 0.38]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.035, tc + 0.05], cancel: tc + 0.3, lunge: 1.5, lungeAt: [tw - 0.02, tc + 0.02], dmg: 14, poise: 20, push: 4.5, reach: 2.45, arc: 32, name: 'Thrust' });
    }
    { // The cross cut: level, from the sword side, stopped where it was aimed
      const tw = T(0.26), tc = tw + 0.08, tf = tc + 0.07, end = tf + U(0.3);
      L.cut = new Clip([
        [0, REST],
        [tw, { hips: g('hips', [0, 0, -0.03]), hipRot: [0, 6, 0], spine: [0, -34, 0], head: [0, 18, 0] }, 'out'],
        ...cut(tw * 0.25, tc, tf, { at: [8, 34], f: [0, -0.02, 1], s: [-1, 0.3, 0], a0: 96, a1: -52, r0: 0.3, r1: 0.55, c: [-0.18, 0.1, 0.04], lag0: 50, lag1: -22 }),
        [tc, { hips: g('hips', [0, -0.08, 0.16]), hipRot: [0, 42, 0], spine: [8, -8, 0],
          fR: { p: [-0.07, 0.086, 0.46], yaw: -4 }, fL: { p: [0.13, 0.086, -0.2], yaw: 74 } }, 'in2'],
        [tf, { hipRot: [0, 48, 0], spine: [8, 0, 0] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.035, tc + 0.045], cancel: tc + 0.26, lunge: 0.7, lungeAt: [tw * 0.7, tc + 0.02], dmg: 12, poise: 18, push: 4, reach: 2.0, arc: 78, name: 'Cross cut', level: true });
    }
    { // The overhead: the point goes up like a flag, and comes down once
      const tw = T(0.42), tc = tw + 0.085, tf = tc + 0.06, end = tf + U(0.4);
      L.over = new Clip([
        [0, REST],
        [tw * 0.6, { hips: g('hips', [0, 0.02, -0.04]), spine: [-8, -18, 0], head: [6, 6, 0] }, 'out'],
        ...cut(tw * 0.2, tc, tf, { at: [18, 10], f: [0, -0.2, 1], s: [-0.1, 1, 0.12], a0: 104, a1: -44, r0: 0.34, r1: 0.56, c: [-0.18, 0.12, 0.04], lag0: 40, lag1: -16, n0: 5 }),
        [tc, { hips: g('hips', [0, -0.12, 0.2]), spine: [18, -22, 0], head: [-10, 0, 0],
          fR: { p: [-0.07, 0.086, 0.5], yaw: -4 }, fL: { p: [0.13, 0.086, -0.22], yaw: 74 } }, 'in'],
        [tf, { hips: g('hips', [0, -0.14, 0.2]), spine: [22, -20, 0] }, 'out2'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.04, tc + 0.05], cancel: tc + 0.34, lunge: 0.9, lungeAt: [tw * 0.7, tc + 0.02], dmg: 22, poise: 30, push: 5.5, reach: 2.1, arc: 50, name: 'Overhead', big: true, high: true });
    }
    { // The Measure's parry, a turn of the wrist...
      L.parry = new Clip([
        [0, REST],
        [0.05, { spine: [2, -20, 0], R: blade([-0.2, -0.1, 0.36], [0.42, 0.5, 0.76], [-0.6, 0.2, 0.77], [-0.7, -0.6, 0]) }, 'snap'],
        [0.26, { R: blade([-0.2, -0.1, 0.36], [0.4, 0.52, 0.76], [-0.6, 0.2, 0.77], [-0.7, -0.6, 0]) }, 'lin'],
        [0.42, REST, 'io'],
      ], { parry: [0, 0.24], cancel: 0.26, name: 'Parry' });
      // ...that answers by itself: the point comes straight back down the line it took.
      const tw = 0.16, tc = 0.24, end = tc + 0.12 + U(0.34);
      L.answer = new Clip([
        [0, { R: blade([-0.2, -0.1, 0.36], [0.42, 0.5, 0.76], [-0.6, 0.2, 0.77], [-0.7, -0.6, 0]) }],
        [tw, { hips: g('hips', [0, -0.02, -0.04]), R: blade([-0.14, -0.08, 0.28], [0.04, 0.04, 1], [0, 1, 0], [-0.7, -0.6, 0]) }, 'out'],
        [tc, { hips: g('hips', [0, -0.16, 0.32]), spine: [8, -30, 0],
          R: blade([-0.04, 0.0, 0.66], [0.03, 0.15, 1], [0, 1, -0.15], [-0.7, -0.5, 0]),
          L: hand([0.32, -0.16, -0.36], [0.3, -0.5, -0.8], [0, 1, 0], [0.6, 0.2, -0.7]), gripL: 0.1,
          fR: { p: [-0.07, 0.086, 0.7], yaw: -4 }, fL: { p: [0.13, 0.086, -0.32], yaw: 78 } }, 'snap'],
        [tc + 0.12, { hips: g('hips', [0, -0.15, 0.3]) }, 'lin'],
        [end, REST, 'io'],
      ], { hit: [tc - 0.03, tc + 0.05], cancel: tc + 0.28, lunge: 1.1, lungeAt: [tw - 0.02, tc + 0.02], dmg: 12, poise: 18, push: 4, reach: 2.3, arc: 32, name: 'Answer', fade: 0.04 });
    }
    stances.sit = { hips: [0, -0.74, -0.2], hipRot: [0, 0, 0], spine: [16, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0],
      R: hand([-0.2, -0.3, 0.42], [0.1, -0.3, 0.95], [0, 1, 0.3], [-0.8, -0.5, 0]), L: hand([0.2, -0.3, 0.42], [-0.1, -0.3, 0.95], [0, 1, 0.3], [0.8, -0.5, 0]), gripR: 0.4, gripL: 0.4,
      fL: { p: [0.16, 0.086, 0.42], yaw: 12 }, fR: { p: [-0.16, 0.086, 0.42], yaw: -12 } };
    // Standing about, as the school stands when nobody is in front of it. (OURS)
    stances.ease = { hips: [0, -0.02, 0], hipRot: [0, 6, 0], spine: [0, -4, 0], neck: [0, 2, 0], head: [0, 2, 0],
      R: blade([-0.27, -0.52, 0.06], [0.08, -0.6, 0.8], [0, 0.8, 0.6], [-0.7, -0.3, -0.6]),
      L: hand([0.25, -0.53, 0.06], [0.05, -0.98, 0.2], [-1, 0, 0.1], [0.75, -0.3, -0.6]), gripR: 1, gripL: 0.4,
      fL: { p: [0.11, 0.086, 0.05], yaw: 10 }, fR: { p: [-0.11, 0.086, -0.04], yaw: -12 } };
    // The guard taken up: the forte across the line, the point high. A stance, not a move.
    stances.guardHigh = { spine: [4, -30, 0], hips: [0, -0.07, -0.02], R: blade([-0.1, -0.08, 0.4], [0.34, 0.9, 0.26], [-0.6, 0.1, 0.8], [-0.7, -0.6, 0]), head: [-2, 2, 0] };
    // A light cut turned aside on the forte, without leaving the guard
    L.deflect = new Clip([
      [0, REST],
      [0.04, { spine: [0, -20, 4], R: blade([-0.16, -0.14, 0.38], [0.3, 0.42, 0.86], [-0.5, 0.3, 0.8], [-0.7, -0.6, 0]) }, 'snap'],
      [0.24, REST, 'io'],
    ], { name: 'Turned', soft: true });
    // The retire: one long step out of the measure, guard unbroken
    L.dodge = new Clip([
      [0, REST],
      [0.06, { hips: g('hips', [0, -0.08, -0.08]), spine: [8, -24, 0], fL: { p: [0.13, 0.16, -0.5], yaw: 72, pitch: 20 }, fR: { p: [-0.07, 0.086, 0.3], yaw: -4 } }, 'out'],
      [0.2, { hips: g('hips', [0, -0.06, -0.02]), fL: { p: [0.13, 0.086, -0.26], yaw: 72 }, fR: { p: [-0.07, 0.14, 0.34], yaw: -4, pitch: -16 } }, 'io'],
      [0.2 + U(0.12), REST, 'io'],
    ], { iframes: [0.02, 0.2], cancel: 0.24, lunge: 2.6, lungeAt: [0, 0.2], name: 'Retire', dash: true });
    // The salute: the school's courtesy, kept
    L.salute = new Clip([
      [0, REST],
      [0.45, { spine: [0, -8, 0], hipRot: [0, 14, 0], R: blade([-0.02, 0.2, 0.14], [0, 1, 0.05], [1, 0, 0], [-0.6, -0.6, 0]) }, 'io'],
      [0.95, { R: blade([-0.02, 0.2, 0.14], [0, 1, 0.05], [1, 0, 0], [-0.6, -0.6, 0]) }, 'lin'],
      [1.35, { hipRot: [0, 20, 0], R: blade([-0.3, -0.36, 0.2], [-0.5, -0.62, 0.6], [0.3, 0.5, 0.8], [-0.6, -0.2, -0.6]) }, 'io'],
      [1.6, { R: blade([-0.3, -0.36, 0.2], [-0.5, -0.62, 0.6], [0.3, 0.5, 0.8], [-0.6, -0.2, -0.6]) }, 'lin'],
      [2.0, REST, 'io'],
    ], { name: 'Salute' });
  }

  // ------------------------------------------------------------------------------ being hit, and falling
  // "Men fall faster than they rise." An ordinary blow puts a man on his knees and then over, forward or
  // back; a heavy one takes him off his feet onto his back, once.
  // (both styles: the Blade at the Pinning has the boots too)
    // ---- in the air. Without the boots he does not hang there: up, a blow or two, and down.
    const AIR = { hips: g('hips', [0, 0.04, 0]), hipRot: [0, -16, 0], spine: [8, 6, 0], head: [-6, 4, 0],
      R: blade([-0.26, -0.16, 0.12], [0.3, 0.5, 0.8], [0.05, -0.9, 0.4], [-0.75, -0.2, -0.6]),
      L: hand([0.2, 0.0, 0.3], [-0.3, 0.82, 0.48], [-0.86, -0.12, -0.3], [0.75, -0.65, 0.05]),
      fR: { p: [-0.13, 0.4, -0.04], yaw: -14, pitch: 34 }, fL: { p: [0.13, 0.48, 0.18], yaw: 6, pitch: -12 } };
    {
      L.jump = new Clip([
        [0, { ...AIR, hips: g('hips', [0, -0.06, 0.02]), fR: { p: [-0.14, 0.2, -0.16], yaw: -20, pitch: 30 }, fL: { p: [0.13, 0.22, 0.2], yaw: 6, pitch: -10 } }],
        [0.12, AIR, 'out'],
        [0.4, { ...AIR, spine: [12, 6, 0], fR: { p: [-0.13, 0.3, 0.0], yaw: -14, pitch: 20 }, fL: { p: [0.13, 0.32, 0.2], yaw: 6, pitch: -6 } }, 'io'],
      ], { hold: true, air: true, cancel: 0.05, name: 'Jump', fade: 0.04 });
      L.land = new Clip([
        [0, { hips: g('hips', [0, -0.17, 0.05]), spine: [24, 8, 0], head: [-10, 0, 0] }],
        [0.2 + U(0.06), REST, 'io'],
      ], { cancel: 0.04, name: 'Land', fade: 0.02 });
      const tw = 0.05, tc = 0.1, tf = 0.17, end = 0.32;
      L.aircut = new Clip([
        [0, AIR],
        [tw, { ...AIR, spine: [-8, -10, 0], hipRot: [0, -6, 0] }, 'out'],
        ...cut(0, tc, tf, { at: [30, 10], f: [0, -0.4, 1], s: [-0.2, 1, 0.1], a0: 120, a1: -60, r0: 0.32, r1: 0.56, c: [-0.17, 0.12, 0.04], lag0: 60, lag1: -24 }),
        [tc, { ...AIR, spine: [30, 8, 0], head: [-14, 0, 0], hipRot: [0, 10, 0] }, 'in'],
        [end, AIR, 'io'],
      ], { hit: [tc - 0.03, tc + 0.05], cancel: tc + 0.07, lunge: 0.3, lungeAt: [0, tc], dmg: 8, poise: 12, push: 2.5, reach: 1.9, arc: 80, name: 'Air cut', air: true, high: true });
      L.divekick = new Clip([
        [0, AIR],
        [0.07, { ...AIR, hips: g('hips', [0, 0.06, 0.02]), spine: [-22, 10, 0], head: [18, 0, 0],
          fR: { p: [-0.05, 0.26, 0.66], yaw: -4, pitch: -46 }, fL: { p: [0.13, 0.52, -0.08], yaw: 10, pitch: 40 } }, 'snap'],
        [0.6, { ...AIR, spine: [-22, 10, 0], fR: { p: [-0.05, 0.24, 0.66], yaw: -4, pitch: -46 }, fL: { p: [0.13, 0.52, -0.08], yaw: 10, pitch: 40 } }, 'lin'],
      ], { hold: true, hit: [0.04, 0.6], lunge: 3.2, lungeAt: [0, 0.4], dmg: 7, poise: 26, push: 4.5, reach: 1.5, arc: 70, name: 'Dive kick', guardBreak: true, kind: 'kick', air: true, dash: true });
      // ---- the boots. Hanging: upright, the legs let down together under him, the blade ready. Flying: the body is laid
      // forward by the fighter (the root pitched about the hips), so here the legs are straight and together and the arms
      // go back along the sides, the blade trailing; the head comes up to see where he is going.
      const HOV = { ...AIR, hipRot: [2, -8, 0], spine: [6, 4, 0], head: [-4, 2, 0],
        fR: { p: [-0.09, 0.2, 0.0], yaw: -8, pitch: 34, knee: [0, 0, 1] }, fL: { p: [0.08, 0.27, 0.1], yaw: 6, pitch: 26, knee: [0, 0, 1] } };
      L.hover = new Clip([
        [0, { ...HOV, fR: { ...HOV.fR, p: [-0.1, 0.16, -0.04] }, fL: { ...HOV.fL, p: [0.09, 0.2, 0.06] } }],
        [0.5, HOV, 'io'],
      ], { hold: true, air: true, cancel: 0.02, name: 'Hover', fade: 0.14 });
      const FLY = { hips: g('hips', [0, 0.0, 0]), hipRot: [0, 0, 0], spine: [-10, 0, 0], neck: [-16, 0, 0], head: [-30, 0, 0],
        R: blade([-0.3, -0.38, -0.1], [0.12, -0.42, -0.9], [0.05, -0.9, 0.42], [-0.8, 0, -0.3]), gripR: 1,
        L: hand([0.28, -0.4, -0.1], [0.08, -0.5, -0.86], [-0.9, 0, -0.3], [0.8, 0, -0.3]), gripL: 0.6,
        fR: { p: [-0.065, 0.09, -0.04], yaw: -3, pitch: 72, knee: [0, 0, -0.4] }, fL: { p: [0.065, 0.13, -0.1], yaw: 3, pitch: 66, knee: [0, 0, -0.4] } };
      L.fly = new Clip([
        [0, { ...FLY, spine: [-4, 0, 0], fL: { ...FLY.fL, p: [0.065, 0.2, -0.2] } }],
        [0.4, FLY, 'io'],
      ], { hold: true, air: true, cancel: 0.02, name: 'Fly', fade: 0.18 });
      // the burst: everything pulled in behind one shove of the boots
      L.burst = new Clip([
        [0, { ...FLY, spine: [6, 0, 0], head: [-36, 0, 0], fR: { ...FLY.fR, p: [-0.06, 0.32, -0.18], pitch: 40 }, fL: { ...FLY.fL, p: [0.06, 0.4, -0.26], pitch: 36 } }],
        [0.06, { ...FLY, spine: [-16, 0, 0], head: [-34, 0, 0] }, 'snap'],
        [0.34, FLY, 'io'],
      ], { air: true, dash: true, cancel: 0.18, name: 'Burst', fade: 0.03 });
      // the passing cut: flat and wide at the height of a man, the flight carrying it through
      {
        const tw = 0.06, tc = 0.13, tf = 0.22, end = 0.42;
        L.passcut = new Clip([
          [0, { ...AIR, hipRot: [0, -24, 0], spine: [4, -20, 0] }],
          [tw, { ...AIR, spine: [-6, -28, 0], hipRot: [0, -20, 0] }, 'out'],
          ...cut(0, tc, tf, { at: [6, -4], f: [0, -0.1, 1], s: [-0.1, 1, 0.05], a0: 150, a1: -100, r0: 0.34, r1: 0.62, c: [-0.17, 0.08, 0.06], lag0: 70, lag1: -30 }),
          [tc, { ...AIR, spine: [14, 30, 0], head: [-10, -10, 0], hipRot: [0, 22, 0] }, 'in'],
          [end, AIR, 'io'],
        ], { hit: [tc - 0.04, tc + 0.07], cancel: tc + 0.12, dmg: 11, poise: 30, push: 5, reach: 2.3, arc: 130, name: 'Passing cut', air: true, high: true });
      }
      L.plunge = new Clip([
        [0, AIR],
        [0.08, { hips: g('hips', [0, 0.02, 0.04]), hipRot: [0, -10, 0], spine: [30, 4, 0], head: [-20, 0, 0],
          R: blade([-0.08, -0.12, 0.3], [0.05, -1, 0.12], [0, 0.12, 1], [-0.7, -0.3, -0.6]),
          L: hand([0.1, -0.1, 0.32], [-0.6, -0.2, 0.75], [-0.6, 0.4, -0.5], [0.8, -0.4, -0.2]), gripL: 1,
          fR: { p: [-0.13, 0.34, -0.12], yaw: -14, pitch: 30 }, fL: { p: [0.13, 0.4, 0.1], yaw: 6, pitch: -4 } }, 'snap'],
      ], { hold: true, name: 'Plunge', air: true, fade: 0.02 });
    }
  const lie = J ? -(J.pelvis[1] - 0.13) : -0.95;         // pelvis on the ground
  const kneelY = J ? -(J.thighR[1] - 0.55) : -0.5;
  const supine = {
    hips: [0, lie, -0.55], hipRot: [-86, 4, 0], spine: [-4, 0, 3], neck: [6, 0, 0], head: [8, 24, 0],
    R: blade([-0.5, -0.02, 0.02], [-0.75, -0.6, 0.02], [0, 0, 1], [-0.6, -0.3, -0.3]),
    L: hand([0.46, -0.12, 0.02], [0.8, -0.5, 0.05], [0, 0, 1], [0.6, -0.4, -0.3]), gripL: 0.15, gripR: 0.8,
    fR: { p: [-0.2, 0.11, 0.36], yaw: -22, pitch: -62, knee: [0, 3, 0] }, fL: { p: [0.16, 0.1, 0.1], yaw: 16, pitch: -10, knee: [0.3, 3, 0] },
  };
  const prone = {
    hips: [0, lie + 0.02, 0.42], hipRot: [84, -4, 0], spine: [-6, 0, -3], neck: [-12, 0, 0], head: [-14, 52, 0],
    R: blade([-0.36, 0.26, 0.1], [-0.4, 0.9, 0.05], [0, 0, 1], [-0.8, -0.2, -0.2]),
    L: hand([0.3, 0.2, 0.12], [0.2, 0.95, 0.1], [0, 0, -1], [0.8, -0.2, -0.2]), gripL: 0.2, gripR: 0.7,
    fR: { p: [-0.16, 0.15, -0.5], yaw: -14, pitch: 78, knee: [0, -3, 0] }, fL: { p: [0.14, 0.15, -0.44], yaw: 12, pitch: 78, knee: [0, -3, 0] },
  };
  const knees = {
    hips: [0, kneelY, 0.06], hipRot: [8, 0, 0], spine: [30, 4, 0], neck: [10, 0, 0], head: [22, 0, 0],
    R: blade([-0.26, -0.5, 0.18], [0.1, -0.9, 0.4], [0, 0.4, 0.9], [-0.6, -0.2, -0.5]),
    L: hand([0.24, -0.52, 0.16], [0, -1, 0.2], [-1, 0, 0], [0.6, -0.2, -0.5]), gripL: 0.3,
    fR: { p: [-0.13, 0.1, -0.4], yaw: -6, pitch: 66, knee: [0, -1, 2] }, fL: { p: [0.13, 0.1, -0.42], yaw: 6, pitch: 66, knee: [0, -1, 2] },
  };
  // Being struck. Where the blow came from and what it was decide how the body goes: carried sideways by a
  // cut, folded over a boot, the head snapped back by a butt, driven down by an overhead, pitched forward
  // from behind. Each opens on its extreme pose (shown on the frame of the blow) and comes back in steps.
  const knock = (h, dp, da) => ({ ...G[h], p: add(G[h].p, dp), aim: da ? nrm(add(G[h].aim, da)) : G[h].aim });
  const struck = (sx) => new Clip([
    [0, REST],
    [0.04, { spine: g('spine', [-8, -24 * sx, -18 * sx]), hips: g('hips', [0.08 * sx, -0.06, -0.06]), hipRot: [0, G.hipRot[1] - 12 * sx, 0], neck: [0, -8 * sx, 10 * sx], head: g('head', [-6, -22 * sx, 16 * sx]),
      R: knock('R', [0.1 * sx - 0.03, -0.1, -0.1], [0.3 * sx, -0.3, 0]), L: knock('L', [0.1 * sx + 0.03, -0.12, -0.12], [0.2 * sx, -0.2, 0]), gripL: 0.4 }, 'snap'],
    [0.17, { spine: g('spine', [8, 10 * sx, 6 * sx]), hips: g('hips', [0.04 * sx, -0.09, -0.03]), head: g('head', [10, 6 * sx, 0]) }, 'io'],
    [0.32, REST, 'io'],
  ], { name: 'Struck', look: 0.3 });
  L.hitL = struck(1); L.hitR = struck(-1);
  L.hit = L.hitR;
  L.hitGut = new Clip([
    [0, REST],
    [0.04, { spine: g('spine', [36, 0, 0]), hips: g('hips', [0, -0.1, -0.22]), neck: [14, 0, 0], head: g('head', [18, 0, 0]),
      R: knock('R', [0.06, -0.14, 0.1], [0, -0.6, 0]), L: hand([0.07, -0.36, 0.2], [-0.6, -0.3, 0.2], [0, 0, 1], [0.8, -0.3, -0.3]), gripL: 0.7,
      fR: ft('R', [0, 0, -0.07]), fL: ft('L', [0, 0, -0.12]) }, 'snap'],
    [0.2, { spine: g('spine', [24, 0, 0]), hips: g('hips', [0, -0.13, -0.14]), head: g('head', [8, 0, 0]) }, 'io'],
    [0.38, REST, 'io'],
  ], { name: 'Folded', look: 0.2 });
  L.hitFace = new Clip([
    [0, REST],
    [0.04, { spine: g('spine', [-32, 4, 0]), hips: g('hips', [0, 0.02, -0.13]), neck: [-16, 0, 0], head: g('head', [-28, 8, 0]),
      R: knock('R', [-0.14, 0.04, -0.1], [0.2, 0.5, -0.3]), L: knock('L', [0.14, 0.1, -0.1], [0, 0.4, -0.2]), gripL: 0.2 }, 'snap'],
    [0.2, { spine: g('spine', [-10, 0, 0]), hips: g('hips', [0, -0.06, -0.1]), head: g('head', [6, -6, 0]) }, 'io'],
    [0.36, REST, 'io'],
  ], { name: 'Snapped back', look: 0 });
  L.hitDown = new Clip([
    [0, REST],
    [0.04, { spine: g('spine', [28, 6, 0]), hips: g('hips', [0, -0.21, -0.04]), neck: [16, 0, 0], head: g('head', [22, 0, 0]),
      R: knock('R', [0.02, -0.2, 0], [0, -0.7, 0]), L: knock('L', [0, -0.16, 0], [0, -0.4, 0]) }, 'snap'],
    [0.2, { hips: g('hips', [0, -0.14, -0.04]), spine: g('spine', [16, 4, 0]) }, 'io'],
    [0.38, REST, 'io'],
  ], { name: 'Driven down', look: 0.2 });
  L.hitBack = new Clip([
    [0, REST],
    [0.04, { spine: g('spine', [-24, 0, 0]), hips: g('hips', [0, -0.02, 0.17]), head: g('head', [-22, 0, 0]),
      R: knock('R', [-0.1, -0.1, -0.18]), L: knock('L', [0.1, -0.1, -0.18]), gripL: 0.3 }, 'snap'],
    [0.2, { spine: g('spine', [20, 0, 0]), hips: g('hips', [0, -0.1, 0.1]) }, 'io'],
    [0.36, REST, 'io'],
  ], { name: 'Pitched forward', look: 0 });
  // a heavy one that does not put him down: he goes back two steps finding his feet
  L.reel = new Clip([
    [0, REST],
    [0.05, { spine: g('spine', [-28, 18, 10]), hips: g('hips', [0, -0.04, -0.22]), head: g('head', [-24, 12, 6]),
      R: blade(add(G.R.p, [-0.2, 0.12, -0.2]), [-0.5, 0.6, 0.4], [0, 0.6, -0.8], [-0.7, -0.2, -0.4]), L: hand([0.44, 0.06, 0.06], [0.7, 0.6, 0.3], [-0.5, 0.2, -0.8], [0.8, -0.3, -0.3]), gripL: 0.1,
      fR: ft('R', [0, 0.1, -0.16], { pitch: 20 }) }, 'snap'],
    [0.22, { spine: g('spine', [12, -10, -4]), hips: g('hips', [0, -0.15, -0.1]), head: g('head', [12, 0, 0]),
      R: knock('R', [0, -0.12, 0], [0, -0.5, 0]), fL: ft('L', [0, 0.08, -0.14], { pitch: 16 }) }, 'io'],
    [0.37, { spine: g('spine', [14, 4, 0]), hips: g('hips', [0, -0.1, -0.04]) }, 'io'],
    [0.52, REST, 'io'],
  ], { name: 'Reeling', look: 0.2 });
  // the guard broken: the blade flung wide, down on one knee
  L.broken = new Clip([
    [0, REST],
    [0.07, { spine: g('spine', [-18, -24, -8]), hips: g('hips', [0, -0.05, -0.16]), head: g('head', [-14, 10, 0]),
      R: blade(add(G.R.p, [-0.28, 0.14, -0.16]), [-0.8, 0.5, 0.2], [0, 0.4, -0.9], [-0.7, -0.2, -0.4]), L: hand([0.4, -0.04, 0.1], [0.6, 0.5, 0.6], [-0.5, 0.2, -0.8], [0.8, -0.3, -0.3]), gripL: 0.1 }, 'snap'],
    [0.32, { hips: [0, kneelY + 0.06, -0.12], hipRot: [6, -10, 0], spine: [28, -8, 0], head: [20, 0, 0],
      R: blade([-0.38, -0.4, 0.12], [-0.3, -0.85, 0.4], [0, 0.4, 0.9], [-0.7, -0.3, -0.3]), L: hand([0.22, -0.36, 0.3], [0, -0.6, 0.8], [-1, 0, 0], [0.7, -0.5, 0]),
      fR: { p: [-0.14, 0.086, 0.2], yaw: -10, knee: [0, 0.5, 2] }, fL: { p: [0.14, 0.1, -0.5], yaw: 8, pitch: 60, knee: [0, -1, 2] } }, 'in2'],
    [0.66, { spine: [22, -4, 0], head: [10, 0, 0] }, 'io'],
    [U(1.0), REST, 'io'],
  ], { name: 'Guard broken', look: 0.3 });
  // taken off the ground and held there (the tenth of eleven)
  L.lifted = new Clip([
    [0, REST],
    [0.06, { hips: [0, 0.1, -0.1], hipRot: [-24, 0, 0], spine: [-26, 0, 0], neck: [-14, 0, 0], head: [-24, 0, 0],
      R: blade([-0.5, 0.16, 0.2], [-0.6, 0.6, 0.4], [0, 0.6, -0.8], [-0.7, -0.3, -0.3]), L: hand([0.5, 0.2, 0.2], [0.6, 0.7, 0.3], [0, -1, 0], [0.7, -0.3, -0.3]), gripL: 0.1,
      fR: { p: [-0.15, 0.34, 0.16], yaw: -10, pitch: 44, knee: [0, 1, 2] }, fL: { p: [0.15, 0.24, 0.0], yaw: 10, pitch: 52, knee: [0, 1, 2] } }, 'snap'],
    [0.5, { hips: [0, 0.14, -0.14], hipRot: [-34, 0, 0], spine: [-20, 0, 0] }, 'lin'],
  ], { name: 'Lifted', pin: false, look: false, hold: true });
  L.stagger = new Clip([
    [0, REST],
    [0.08, { spine: g('spine', [-28, 18, 10]), hips: g('hips', [0, -0.06, -0.2]), head: g('head', [-20, 14, 6]),
      R: blade(add(G.R.p, [-0.16, -0.12, -0.2]), [-0.4, -0.5, 0.75], [0, 0.8, 0.5], [-0.6, -0.2, -0.5]), L: hand([0.4, -0.1, 0.1], [0.6, 0.5, 0.6], [-0.5, 0.2, -0.8], [0.8, -0.3, -0.3]), gripL: 0.2 }, 'snap'],
    [0.4, { spine: g('spine', [-10, 10, 4]), hips: g('hips', [0, -0.1, -0.1]) }, 'io'],
    [U(0.8), REST, 'io'],
  ], { name: 'Stagger', look: 0.3 });
  // his own pressure, turned: he goes on past where his point was meant to stop
  L.turned = new Clip([
    [0, REST],
    [0.1, { spine: g('spine', [30, -8, 0]), hips: g('hips', [0, -0.1, 0.24]), head: g('head', [-10, 0, 0]),
      R: blade([-0.1, -0.3, 0.6], [0.1, -0.5, 0.86], [0, 0.86, 0.5], [-0.6, -0.5, 0]), L: hand([0.4, -0.05, -0.1], [0.7, 0.3, -0.5], [0, 1, 0], [0.8, 0, -0.5]), gripL: 0.1 }, 'out'],
    [0.5, { spine: g('spine', [22, 12, 0]), hips: g('hips', [0, -0.1, 0.14]) }, 'io'],
    [0.62 + U(0.3), REST, 'io'],
  ], { name: 'Turned', lunge: 0.9, lungeAt: [0, 0.3], look: 0 });
  // to the knees, then over on his back
  L.fallB = new Clip([
    [0, REST],
    [0.07, { spine: g('spine', [-18, 10, 6]), hips: g('hips', [0, -0.05, -0.1]) }, 'snap'],
    [0.3, knees, 'in2'],
    [0.62, { ...knees, spine: [10, 0, 0], head: [-10, 0, 0], hips: [0, kneelY - 0.04, 0.0] }, 'io'],
    [0.98, supine, 'in2'],
    [1.06, { hips: add(supine.hips, [0, 0.025, 0]) }, 'out'],
    [1.2, supine, 'io'],
  ], { name: 'Fall', pin: false, look: false, hold: true, lying: 'back' });
  // to the knees, then forward on his face
  L.fallF = new Clip([
    [0, REST],
    [0.07, { spine: g('spine', [22, -8, 0]), hips: g('hips', [0, -0.06, 0.08]) }, 'snap'],
    [0.3, knees, 'in2'],
    [0.6, { ...knees, spine: [40, 0, 0], head: [30, 0, 0] }, 'io'],
    [0.92, prone, 'in2'],
    [1.0, { hips: add(prone.hips, [0, 0.02, 0]) }, 'out'],
    [1.12, prone, 'io'],
  ], { name: 'Fall', pin: false, look: false, hold: true, lying: 'front' });
  // off his feet, onto his back
  L.thrown = new Clip([
    [0, REST],
    [0.06, { spine: g('spine', [24, 0, 0]), hips: g('hips', [0, 0.06, -0.12]), head: g('head', [20, 0, 0]) }, 'snap'],
    [0.22, { hips: [0, -0.16, -0.5], hipRot: [-52, 0, 0], spine: [16, 0, 0], head: [26, 0, 0],
      R: blade([-0.5, 0.1, 0.3], [-0.5, 0.6, 0.6], [0, 0.6, -0.8], [-0.7, -0.3, -0.3]), L: hand([0.5, 0.14, 0.3], [0.6, 0.6, 0.5], [0, -1, 0], [0.7, -0.3, -0.3]), gripL: 0.1,
      fR: { p: [-0.16, 0.66, 0.18], yaw: -10, pitch: -30, knee: [0, 2, 1] }, fL: { p: [0.15, 0.52, 0.3], yaw: 10, pitch: -20, knee: [0, 2, 1] } }, 'out'],
    [0.42, { ...supine, hips: add(supine.hips, [0, 0, -0.2]) }, 'in2'],
    [0.5, { hips: add(supine.hips, [0, 0.07, -0.24]), spine: [8, 0, 0], fR: { ...supine.fR, p: add(supine.fR.p, [0, 0.14, 0]) }, fL: { ...supine.fL, p: add(supine.fL.p, [0, 0.08, 0]) } }, 'out'],
    [0.66, { ...supine, hips: add(supine.hips, [0, 0, -0.28]) }, 'in2'],
  ], { name: 'Thrown', pin: false, look: false, hold: true, lying: 'back' });
  L.getupB = new Clip([
    [0, { ...supine, hips: add(supine.hips, [0, 0, -0.28]) }],
    [0.4, { hips: [0, lie + 0.1, -0.5], hipRot: [-38, 0, 0], spine: [34, 10, 0], head: [10, 0, 0],
      L: hand([0.34, -0.5, -0.2], [0.3, -0.9, -0.2], [-0.9, 0, 0], [0.7, 0, -0.7]), R: blade([-0.3, -0.42, 0.3], [-0.2, -0.3, 0.93], [0, 0.93, 0.3], [-0.7, -0.3, -0.3]),
      fR: { p: [-0.18, 0.086, 0.1], yaw: -16, knee: [0, 3, 0] }, fL: { p: [0.17, 0.1, 0.2], yaw: 14, pitch: -20, knee: [0.4, 3, 0] } }, 'io'],
    [0.85, { hips: [0, kneelY + 0.06, -0.12], hipRot: [6, -10, 0], spine: [26, 6, 0], head: [-6, 0, 0],
      R: blade([-0.24, -0.4, 0.3], [0.2, -0.2, 0.96], [0, -0.96, -0.2], [-0.7, -0.3, -0.3]), L: hand([0.22, -0.36, 0.3], [0, -0.6, 0.8], [-1, 0, 0], [0.7, -0.5, 0]),
      fR: { p: [-0.14, 0.086, 0.2], yaw: -10, knee: [0, 0.5, 2] }, fL: { p: [0.14, 0.1, -0.5], yaw: 8, pitch: 60, knee: [0, -1, 2] } }, 'io'],
    [1.35, REST, 'io'],
  ], { name: 'Rise', pin: false, look: 0.5, fade: 0.01 });
  L.getupF = new Clip([
    [0, prone],
    [0.36, { hips: [0, lie + 0.3, 0.2], hipRot: [52, 0, 0], spine: [-10, 0, 0], head: [-30, 0, 0],
      R: blade([-0.3, -0.1, 0.5], [-0.3, 0.9, 0.3], [0, 0.3, -1], [-0.8, -0.2, -0.2]), L: hand([0.26, -0.12, 0.5], [0, 0.9, 0.4], [0, 0.4, -1], [0.8, -0.2, -0.2]),
      fR: { p: [-0.15, 0.1, -0.5], yaw: -8, pitch: 60, knee: [0, -2, 1] }, fL: { p: [0.14, 0.1, -0.46], yaw: 8, pitch: 60, knee: [0, -2, 1] } }, 'io'],
    [0.78, { hips: [0, kneelY + 0.06, -0.1], hipRot: [6, -10, 0], spine: [26, 6, 0], head: [-6, 0, 0],
      R: blade([-0.24, -0.4, 0.3], [0.2, -0.2, 0.96], [0, -0.96, -0.2], [-0.7, -0.3, -0.3]), L: hand([0.22, -0.36, 0.3], [0, -0.6, 0.8], [-1, 0, 0], [0.7, -0.5, 0]),
      fR: { p: [-0.14, 0.086, 0.2], yaw: -10, knee: [0, 0.5, 2] }, fL: { p: [0.14, 0.1, -0.5], yaw: 8, pitch: 60, knee: [0, -1, 2] } }, 'io'],
    [1.25, REST, 'io'],
  ], { name: 'Rise', pin: false, look: 0.5, fade: 0.01 });
  // The rank and file do not all go down the one way (OURS). A knee goes first, a hand to where it hurts, and over on the side of it;
  // or a step too far, a hand put out for the ground, and it is not enough.
  { const hurt = hand([0.02, -0.3, 0.2], [-0.95, -0.1, 0.1], [0, 0.1, 1], [0.8, -0.3, 0]), oneKnee = { fR: { p: [-0.16, 0.086, 0.2], yaw: -14, knee: [0, 0.5, 2] }, fL: { p: [0.14, 0.1, -0.46], yaw: 8, pitch: 62, knee: [0, -1, 2] } };
    const side = { ...supine, hipRot: [-82, -12, 12], spine: [4, -8, 8], neck: [4, 0, 0], head: [6, -34, 0], L: hand([0.04, -0.3, 0.16], [-0.9, -0.2, 0.1], [0, 0.1, 1], [0.8, -0.2, 0.2]), gripL: 0.45, gripR: 0.4,
      R: blade([-0.46, 0.12, 0.03], [-0.9, 0.35, 0.02], [0, 0, 1], [-0.6, -0.3, -0.3]), fR: { p: [-0.17, 0.1, 0.06], yaw: -20, pitch: -8, knee: [-0.5, 3, 0] }, fL: { p: [0.2, 0.11, 0.4], yaw: 30, pitch: -62, knee: [0.5, 3, 0] } };
    const face = { ...prone, hipRot: [84, 8, 0], spine: [-4, 6, 4], head: [-14, -54, 0], R: blade([-0.42, 0.02, 0.1], [-0.8, 0.55, 0.05], [0, 0, 1], [-0.8, -0.2, -0.2]), L: hand([0.24, 0.34, 0.08], [-0.2, 0.95, 0.1], [0, 0, -1], [0.9, 0, -0.2]), gripR: 0.4,
      fL: { p: [0.2, 0.15, -0.3], yaw: 26, pitch: 74, knee: [0.8, -2, 0] } };
    L.fallB2 = new Clip([
      [0, REST],
      [0.07, { spine: g('spine', [-10, -22, -10]), hips: g('hips', [0.05, -0.08, -0.1]), head: g('head', [-10, 10, 0]) }, 'snap'],
      [0.28, { hips: [0.05, kneelY + 0.1, -0.08], hipRot: [4, -18, -8], spine: [22, -10, -8], neck: [6, 0, 0], head: [16, -8, -6], R: blade([-0.32, -0.42, 0.2], [-0.1, -0.86, 0.45], [0, 0.45, 0.86], [-0.7, -0.3, -0.3]), L: hurt, gripL: 0.4, ...oneKnee }, 'in2'],
      [0.6, { hips: [0.07, kneelY + 0.02, -0.12], spine: [30, -12, -12], head: [24, -10, -8] }, 'io'],
      [0.94, side, 'in2'],
      [1.02, { hips: add(side.hips, [0, 0.03, 0]) }, 'out'],
      [1.16, side, 'io'],
    ], { name: 'Fall', pin: false, look: false, hold: true, lying: 'back' });
    L.fallF2 = new Clip([
      [0, REST],
      [0.08, { spine: g('spine', [26, 14, 0]), hips: g('hips', [0, -0.1, 0.14]), head: g('head', [10, 0, 0]) }, 'snap'],
      [0.3, { hips: [0, kneelY + 0.08, 0.14], hipRot: [18, 12, 0], spine: [36, 8, 0], neck: [0, 0, 0], head: [-8, 0, 0], R: blade([-0.34, -0.34, 0.16], [-0.6, -0.6, 0.5], [0, 0.6, 0.8], [-0.7, -0.3, -0.3]), L: hand([0.2, -0.5, 0.36], [0.1, -0.5, 0.86], [0, -0.86, -0.5], [0.8, -0.2, -0.2]), gripL: 0.05, ...oneKnee }, 'in2'],
      [0.5, { spine: [44, 6, 0], head: [6, 0, 0], hips: [0, kneelY, 0.2] }, 'io'],
      [0.78, face, 'in2'],
      [0.86, { hips: add(face.hips, [0, 0.025, 0]) }, 'out'],
      [0.98, face, 'io'],
    ], { name: 'Fall', pin: false, look: false, hold: true, lying: 'front' });
  }
  // a lance is not a long sword (OURS): both hands, drawn back past the hip and driven, the front hand a ring for it to run through. The
  // time it takes, and what it does, are the thrust's
  if (L.lunge && !bare) { const s = L.lunge, tw = s.lungeAt[0] + 0.02, tc = s.hit[0] + 0.035;
    L.pike = new Clip([
      [0, REST],
      [tw, { hips: g('hips', [0, -0.05, -0.12]), spine: [2, -20, 0], neck: [0, 14, 0], head: [-2, 26, 0], R: blade([-0.29, -0.27, -0.01], [0.7, 0.12, 0.7], [0, 0.98, -0.17], [-0.8, -0.1, -0.6]), L: { ...hand([-0.06, -0.21, 0.35], [-0.95, 0.15, 0.2], [0, 0.9, 0.4], [0.8, -0.5, 0]), hold: 1, at: 0.44 }, gripL: 0.8 }, 'out'],
      [tc, { hips: g('hips', [0, -0.18, 0.44]), spine: [12, -4, 0], neck: [0, 10, 0], head: [-6, 14, 0], R: blade([-0.15, -0.2, 0.22], [0.5, 0.16, 0.85], [0, 0.98, -0.16], [-0.8, -0.4, -0.2]), L: { ...hand([-0.1, -0.17, 0.45], [-0.9, 0.2, 0.35], [0, 0.9, 0.4], [0.8, -0.5, 0]), hold: 1, at: 0.2 }, gripL: 0.8,
        fR: { p: [-0.16, 0.086, -0.4], yaw: -50, pitch: 14 }, fL: { p: [0.1, 0.086, 0.74], yaw: 4 } }, 'snap'],
      [tc + 0.14, { hips: g('hips', [0, -0.17, 0.42]) }, 'lin'],
      [s.len, REST, 'io'],
    ], { hit: s.hit, cancel: s.cancel, lunge: s.lunge, lungeAt: s.lungeAt, dmg: s.dmg, poise: s.poise, push: s.push, reach: s.reach, arc: s.arc, name: 'Lance' }); }
  // the old names, for anything that still asks for them
  L.down = L.fallB; L.getup = L.getupB;
  if (bare) fistMoves(L, stances, G, style === 'measure', T, U);
  // Stances for the moments between fights, the same for every body (OURS): arms folded across the chest; one hand
  // open and out while the other talks; the weight gone out of the shoulders; and the blade held low, not raised.
  if (!stances.fold) {
    const ft0 = (s, d, yaw) => ({ p: add(s === 'L' ? [0.11, 0.086, 0.05] : [-0.11, 0.086, -0.04], d), yaw });   /* feet as the school stands at ease */
    stances.fold = { hips: [0, -0.02, 0], hipRot: [0, 4, 0], spine: [-2, -3, 0], neck: [2, 0, 0], head: [-2, 0, 0],
      R: hand([0.11, -0.13, 0.19], [1, 0.15, 0.05], [0, 0.4, 1], [-0.8, -0.5, -0.2]), L: hand([-0.1, -0.09, 0.23], [-1, 0.12, -0.05], [0, 0.4, 1], [0.8, -0.5, -0.2]), gripR: 0.6, gripL: 0.6,
      fL: ft0('L', [0.02, 0, 0.04], 6), fR: ft0('R', [-0.02, 0, -0.03], -10) };
    stances.talk = { hips: [0, -0.02, 0], hipRot: [0, -4, 0], spine: [4, -6, 0], neck: [0, 3, 0], head: [2, 4, 0],
      R: hand([-0.26, -0.52, 0.08], [0.05, -0.98, 0.2], [1, 0, 0.1], [-0.75, -0.3, -0.6]), L: hand([0.13, -0.2, 0.42], [-0.05, 0.2, 1], [0.15, 0.95, -0.2], [0.45, -0.85, -0.2]), gripR: 0.5, gripL: 0.05,
      fL: ft0('L', [0.01, 0, 0.06], 4), fR: ft0('R', [-0.01, 0, -0.04], -12) };
    stances.slump = { hips: [0, -0.04, -0.03], hipRot: [0, 6, 0], spine: [12, 4, 0], neck: [10, 0, 0], head: [12, -4, 0],
      R: hand([-0.24, -0.58, 0.04], [0.02, -1, 0.05], [1, 0, 0], [-0.7, -0.3, -0.6]), L: hand([0.24, -0.58, 0.04], [-0.02, -1, 0.05], [-1, 0, 0], [0.7, -0.3, -0.6]), gripR: 0.3, gripL: 0.3,
      fL: ft0('L', [0.02, 0, 0.02], 8), fR: ft0('R', [-0.02, 0, 0.0], -8) };
    stances.low = { hips: [0, -0.06, 0], hipRot: [0, -10, 0], spine: [8, 8, 0], neck: [4, -4, 0], head: [6, -4, 0],
      R: blade([-0.24, -0.46, 0.22], [0.05, -0.8, 0.6], [0, 0.6, 0.8], [-0.7, -0.4, -0.5]), L: hand([0.2, -0.46, 0.12], [-0.1, -0.95, 0.3], [-1, 0, 0.1], [0.7, -0.4, -0.5]), gripR: 1, gripL: 0.45,
      fL: ft0('L', [0.02, 0, 0.06], 6), fR: ft0('R', [-0.02, 0, -0.06], -14) };
    // ---- the camp's own business on day three (OURS: staging only, each read from that person's own lines)
    const wide = { fL: ft0('L', [0.06, 0, 0.12], 10), fR: ft0('R', [-0.06, 0, -0.12], -14) };
    // a practice blade brought up in both hands over a log, down on it, and the look at what it did not do (Oswin)
    stances.chopUp = { hips: [0, -0.03, -0.03], hipRot: [0, 0, 0], spine: [-6, 0, 0], neck: [6, 0, 0], head: [10, 0, 0],
      R: blade([-0.05, 0.22, 0.16], [0, 0.55, -0.83], [0, 0.83, 0.55], [-0.7, -0.3, -0.6]), L: hand([0.03, 0.2, 0.18], [-0.95, 0.1, 0.1], [0, 1, 0.2], [0.7, -0.3, -0.6]), gripR: 1, gripL: 0.85, ...wide };
    stances.chopDown = { hips: [0, -0.14, 0.05], hipRot: [6, 0, 0], spine: [30, 0, 0], neck: [10, 0, 0], head: [14, 0, 0],
      R: blade([-0.04, -0.36, 0.42], [0, -0.7, 0.71], [0, 0.71, 0.7], [-0.7, -0.3, -0.6]), L: hand([0.03, -0.33, 0.4], [-0.95, 0.1, 0.1], [0, 0.7, 0.7], [0.7, -0.3, -0.6]), gripR: 1, gripL: 0.85, ...wide };
    stances.chopLook = { hips: [0, -0.04, 0], hipRot: [0, -6, 0], spine: [14, 4, 0], neck: [10, 0, 0], head: [16, -6, 0],
      R: blade([-0.24, -0.5, 0.2], [0.05, -0.9, 0.42], [0, 0.42, 0.9], [-0.7, -0.3, -0.6]), L: hand([0.22, -0.3, -0.06], [0, -0.3, -0.95], [-1, 0, 0], [0.7, -0.3, 0.4]), gripR: 1, gripL: 0.3, ...wide };
    // the slate held up in the left hand and written on with the right; and the head come up off it (Petra keeps the column)
    const slateL = hand([0.08, -0.26, 0.3], [-0.55, 0.15, 0.82], [0, -0.3, -0.95], [0.7, -0.6, 0]);
    stances.slate = { hips: [0, -0.02, 0], hipRot: [0, 4, 0], spine: [4, 0, 0], neck: [10, 0, 0], head: [16, 4, 0],
      L: slateL, R: hand([-0.05, -0.22, 0.34], [0.45, -0.35, 0.82], [0.2, 0.9, 0.3], [-0.7, -0.6, 0]), gripL: 0.8, gripR: 0.75,
      fL: ft0('L', [0.02, 0, 0.04], 6), fR: ft0('R', [-0.02, 0, -0.03], -10) };
    stances.slateUp = { ...stances.slate, neck: [0, 0, 0], head: [-2, 0, 0], R: hand([-0.2, -0.46, 0.14], [0.1, -0.95, 0.3], [1, 0, 0], [-0.7, -0.3, -0.6]), gripR: 0.6 };
    // the head down over it and kept there: "He does not look up from his slate" (Corin, the night of the lamp)
    stances.slateLow = { ...stances.slate, spine: [8, 0, 0], neck: [16, 0, 0], head: [24, 2, 0] };
    // the weight off the right leg, the toe of it only resting: the leg the Vey girl opened (Oswin, the night of the lamp); and the wince
    stances.favour = { hips: [0.045, -0.035, 0], hipRot: [0, 6, -5], spine: [2, -2, 5], neck: [0, 0, -2], head: [2, 0, -3],
      R: hand([-0.26, -0.5, 0.06], [0.05, -0.98, 0.15], [1, 0, 0.1], [-0.75, -0.3, -0.6]), L: hand([0.2, -0.3, -0.02], [0.1, -0.3, -0.95], [-1, 0, 0], [0.7, -0.3, 0.4]), gripR: 0.4, gripL: 0.35,
      fL: { p: [0.12, 0.086, -0.02], yaw: 6 }, fR: { p: [-0.13, 0.1, 0.16], yaw: -12, pitch: 14 } };
    stances.favour2 = { ...stances.favour, hips: [0.06, -0.05, 0], hipRot: [0, 6, -7], spine: [8, -2, 6], head: [10, 0, -3] };
    // one hand folded, the other up and ticking off: the oil, the flasks, the days (Corin counts)
    stances.count = { ...stances.fold, spine: [2, -3, 0], neck: [6, 0, 0], head: [6, 8, 0],
      R: hand([-0.08, -0.12, 0.34], [0.15, 0.55, 0.82], [0.95, 0, -0.2], [-0.8, -0.5, -0.2]), gripR: 0.55 };
    // both hands on a standard's pole, stood in the ground in front of him (night twenty-five)
    stances.pole = { hips: [0, -0.04, 0.02], hipRot: [0, 0, 0], spine: [5, 0, 0], neck: [-2, 0, 0], head: [-6, 0, 0], ...wide,
      R: hand([-0.045, -0.05, 0.36], [0.25, 0.05, 0.97], [0.97, 0, -0.25], [-0.7, -0.6, -0.2]), L: hand([0.06, -0.33, 0.35], [-0.25, 0.0, 0.97], [-0.97, 0, -0.25], [0.7, -0.6, -0.2]), gripR: 0.95, gripL: 0.95 };
    // ---- how each of the camp talks and listens (OURS: staging, read from each one's own lines; used by talkLines in game/main.js)
    const hangR = hand([-0.24, -0.56, 0.05], [0.03, -0.98, 0.15], [1, 0, 0.1], [-0.7, -0.3, -0.6]), hangL = hand([0.24, -0.56, 0.05], [-0.03, -0.98, 0.15], [-1, 0, 0.1], [0.7, -0.3, -0.6]);
    const ft = { fL: ft0('L', [0.01, 0, 0.03], 6), fR: ft0('R', [-0.01, 0, -0.03], -10) };
    // Petra: the chalk laid on the slate while she says it to your face; the slate shut against her chest; the slate offered, to be read
    stances.slateTap = { ...stances.slate, spine: [0, 2, 0], neck: [0, 0, 0], head: [-2, 2, 0], R: hand([-0.03, -0.18, 0.37], [0.5, -0.15, 0.85], [0.2, 0.9, 0.3], [-0.7, -0.6, 0]) };
    stances.slateHug = { ...stances.slate, spine: [-2, 0, 0], neck: [0, 0, 0], head: [-2, 0, 0], L: hand([-0.05, -0.24, 0.2], [-0.8, 0.55, 0.1], [0, 0, -1], [0.7, -0.6, 0]), R: hand([0.06, -0.3, 0.24], [0.85, 0.3, 0], [0, 0, -1], [-0.7, -0.6, 0]), gripL: 0.5, gripR: 0.4 };
    stances.slateDown = { ...stances.slate, spine: [0, 0, 0], neck: [2, 0, 0], head: [0, 0, 0], L: hand([0.22, -0.5, 0.1], [0, -0.9, 0.4], [-1, 0, 0.1], [0.7, -0.3, -0.6]), R: hangR, gripR: 0.4 };
    // Oswin: both hands open and low, the whole of him behind it; a hand to the back of his neck; his hands holding each other
    stances.openLow = { hips: [0, -0.03, 0.01], hipRot: [0, 0, 0], spine: [9, 0, 0], neck: [2, 0, 0], head: [4, 0, 4], ...ft,
      R: hand([-0.23, -0.2, 0.34], [-0.3, 0.1, 1], [0.25, 0.95, 0.1], [-0.75, -0.6, -0.3]), L: hand([0.23, -0.2, 0.34], [0.3, 0.1, 1], [-0.25, 0.95, 0.1], [0.75, -0.6, -0.3]), gripR: 0.12, gripL: 0.12 };
    stances.rubNeck = { hips: [0.02, -0.03, 0], hipRot: [0, 8, -2], spine: [10, 4, 3], neck: [8, 0, 0], head: [10, -8, 8], ...ft,
      R: hand([-0.09, 0.17, -0.05], [0.75, 0.25, -0.6], [0.4, 0, 1], [-0.9, 0.35, 0.1]), L: hangL, gripR: 0.25, gripL: 0.4 };
    stances.wring = { hips: [0, -0.03, 0], hipRot: [0, 4, 0], spine: [10, 0, 0], neck: [4, 0, 0], head: [6, 0, 6], ...ft,
      R: hand([-0.03, -0.25, 0.27], [0.85, -0.35, 0.35], [0, 0.4, 0.9], [-0.8, -0.4, -0.2]), L: hand([0.04, -0.23, 0.3], [-0.85, -0.35, 0.2], [0, 0.4, -0.9], [0.8, -0.4, -0.2]), gripR: 0.6, gripL: 0.7 };
    // Oswin on the bad leg: the same open hand, the weight still off the right
    stances.favourSay = { ...stances.favour, spine: [7, -2, 5], head: [4, 0, 4], R: hand([-0.24, -0.34, 0.28], [-0.2, -0.05, 1], [0.25, 0.95, 0.1], [-0.75, -0.6, -0.3]), gripR: 0.12 };
    // sat at the fire with the right leg straight out in front of him and a hand kept on it (the last night)
    stances.sitLeg = { ...stances.sit, spine: [10, 0, 0], neck: [0, 0, 0], head: [-2, 0, 0], R: hand([-0.16, -0.5, 0.36], [0.1, -0.35, 0.93], [0, -1, -0.3], [-0.8, -0.5, 0]), gripR: 0.35,
      fL: { p: [0.18, 0.086, 0.36], yaw: 14 }, fR: { p: [-0.17, 0.11, 0.74], yaw: -14, pitch: -52 } };
    stances.sitLegSay = { ...stances.sitLeg, spine: [6, 0, 0], head: [-2, 4, 5], L: hand([0.24, -0.24, 0.36], [0.2, 0.05, 1], [-0.25, 0.95, 0.1], [0.8, -0.5, 0]), gripL: 0.12 };
    // Corin: the fingers of one hand told off against the other; the count put away behind his folded arms, the head drawn in; and the slate held to him
    stances.tally = { hips: [0, -0.02, 0], hipRot: [0, -4, 0], spine: [6, -4, 0], neck: [4, 0, 0], head: [6, 4, 6], ...ft,
      L: hand([0.07, 0.0, 0.33], [-0.3, 0.75, 0.55], [-0.6, 0.1, -0.75], [0.8, -0.55, -0.1]), R: hand([-0.05, 0.03, 0.35], [0.85, 0.2, 0.4], [0.1, -0.4, 0.9], [-0.8, -0.5, -0.1]), gripL: 0.15, gripR: 0.55 };
    stances.tally2 = { ...stances.tally, head: [2, 8, 3], L: hand([0.08, 0.01, 0.33], [-0.3, 0.75, 0.55], [-0.6, 0.1, -0.75], [0.8, -0.55, -0.1]), R: hand([-0.11, 0.1, 0.33], [0.6, 0.6, 0.5], [0.1, -0.4, 0.9], [-0.8, -0.5, -0.1]), gripL: 0.4 };
    stances.shrunk = { ...stances.fold, hips: [0, -0.03, -0.03], spine: [8, -6, 0], neck: [10, 0, 0], head: [2, 8, 0] };
    stances.slateClutch = { ...stances.slateHug, hips: [0, -0.03, -0.03], spine: [9, -5, 0], neck: [8, 0, 0], head: [2, 8, 4] };
    // Thorne on his feet: a hand laid on his sash and one behind him; and the hand put up flat, "hands off"
    stances.lofty = { hips: [0, -0.01, 0], hipRot: [0, -12, 0], spine: [-5, -8, 0], neck: [-2, 6, 0], head: [-7, 6, 0], ...ft,
      R: hand([0.02, -0.28, 0.2], [0.85, -0.1, 0.3], [0, 0.1, -1], [-0.8, -0.4, -0.1]), L: hand([0.05, -0.42, -0.16], [-0.8, -0.3, -0.2], [0, 0, -1], [0.8, -0.2, -0.4]), gripR: 0.25, gripL: 0.6 };
    stances.loftyBar = { ...stances.lofty, spine: [-1, -4, 0], R: hand([-0.18, -0.06, 0.44], [0, 0.85, 0.5], [0, -0.4, 0.95], [-0.8, -0.5, 0]), gripR: 0.02 };
    // Merrow: a hip out and a thumb in the belt, all the time in the world; and two fingers of that stillness turned over to you
    stances.lounge = { hips: [-0.035, -0.03, 0], hipRot: [0, 10, 5], spine: [-2, -6, -5], neck: [2, 0, 0], head: [2, -2, -6], ...ft,
      R: hand([-0.2, -0.42, 0.13], [0.45, -0.85, 0.2], [1, 0.3, 0], [-0.9, -0.1, -0.35]), L: hand([0.23, -0.55, 0.05], [-0.03, -0.98, 0.15], [-1, 0, 0.1], [0.7, -0.3, -0.6]), gripR: 0.6, gripL: 0.35 };
    stances.loungeSay = { ...stances.lounge, spine: [2, -8, -4], head: [4, -4, -8], L: hand([0.16, -0.3, 0.34], [-0.1, 0.15, 1], [-0.45, 0.88, 0], [0.75, -0.65, -0.2]), gripL: 0.3 };
    // the cadets of House Teal: an arm flung out at whoever it is; and alone, one hand holding the other arm
    stances.accuse = { hips: [0, -0.05, 0.05], hipRot: [0, 14, 0], spine: [10, 14, 0], neck: [-2, -8, 0], head: [-6, -10, 0], fL: ft0('L', [0.02, 0, -0.1], 14), fR: ft0('R', [-0.02, 0, 0.16], -4),
      R: hand([-0.16, 0.04, 0.52], [0.05, 0.05, 1], [0.9, -0.3, 0], [-0.7, -0.6, 0]), L: hand([0.26, -0.44, -0.04], [0, -0.8, -0.3], [-1, 0, 0], [0.7, -0.3, -0.6]), gripR: 0.35, gripL: 0.9 };
    stances.ashamed = { hips: [0, -0.04, -0.02], hipRot: [0, -8, 2], spine: [9, -4, 0], neck: [8, 0, 0], head: [8, 6, 0], ...ft,
      R: hand([0.13, -0.28, 0.17], [0.95, 0.1, -0.1], [0, 0, -1], [-0.8, -0.5, -0.2]), L: hangL, gripR: 0.6, gripL: 0.55 };
    stances.accuseBlade = { ...stances.accuse, R: blade([-0.17, -0.06, 0.46], [0.04, 0.12, 1], [0, 1, -0.12], [-0.7, -0.6, -0.1]), gripR: 1 };
    // a file leader sending two in: the blade straight up where they can all see it, and then down onto the man (OURS)
    stances.orderUp = { ...stances.accuse, hips: [0, 0, -0.02], spine: [-8, 8, 0], head: [-4, -8, 0], R: blade([-0.2, 0.34, 0.12], [-0.1, 0.97, -0.2], [0, 0.2, 0.97], [-0.9, 0, 0.2]), L: hand([0.4, -0.02, 0.2], [0.7, 0.3, 0.6], [-0.3, 0.9, 0.1], [0.7, -0.5, -0.2]), gripR: 1, gripL: 0.1 };
    stances.order = { ...stances.accuse, spine: [14, 4, 0], head: [-10, -4, 0], R: blade([-0.2, 0.04, 0.5], [-0.3, 0.06, 0.95], [0, 1, -0.06], [-0.7, -0.6, -0.1]), L: hand([0.44, -0.1, -0.12], [0.85, 0.1, -0.4], [-0.1, 0.95, 0.2], [0.6, -0.5, -0.4]), gripR: 1, gripL: 0.1 };
    // when it is over and they are still on their feet (House Violet, OURS): hung on the pole; bent over the blade with the point in the ground; the shield let hang
    stances.leanPole = { hips: [-0.03, -0.03, 0], hipRot: [0, 6, 3], spine: [8, -6, -4], neck: [6, 0, 0], head: [10, 4, -6], ...ft, R: blade([-0.1, -0.48, 0.27], [0.05, 0.99, 0.0], [0, 0.04, -1], [-0.8, -0.3, -0.2]), L: { ...hand([-0.1, -0.14, 0.33], [-0.9, 0.2, 0.3], [0, 0.4, -0.9], [0.8, -0.6, 0]), hold: 1, at: 0.36 }, gripR: 1, gripL: 0.85 };
    stances.spent = { hips: [0, -0.1, -0.08], hipRot: [10, 0, 0], spine: [34, 0, 0], neck: [8, 0, 0], head: [12, 0, 0], fL: ft0('L', [0.05, 0, 0.04], 16), fR: ft0('R', [-0.05, 0, 0.0], -16), R: blade([-0.03, -0.27, 0.28], [0.02, -0.88, 0.46], [0, 0.46, 0.88], [-0.85, -0.3, 0]), L: hand([0.2, -0.42, 0.26], [-0.15, -0.75, 0.6], [0, 0.55, 0.8], [0.9, -0.1, -0.3]), gripR: 1, gripL: 0.3 };
    stances.lowered = { hips: [0.02, -0.03, 0], hipRot: [0, -8, -2], spine: [7, 6, 2], neck: [6, 0, 0], head: [8, 4, 4], ...ft, R: blade([-0.27, -0.5, 0.08], [-0.1, -0.86, 0.5], [0, 0.5, 0.86], [-0.7, -0.2, -0.6]), L: hand([0.3, -0.5, 0.04], [0.05, -0.99, 0.1], [-1, 0, 0], [0.7, -0.2, -0.6]), gripR: 1, gripL: 0.6 };
    // the last night: a rag worked up a blade laid across him, and back; and a letter written on his knee
    stances.oil = { hips: [0, -0.02, 0], hipRot: [0, 6, 0], spine: [8, 0, 0], neck: [8, 0, 0], head: [12, 6, 0], ...ft,
      R: blade([-0.2, -0.34, 0.24], [0.88, 0.32, 0.34], [-0.3, 0.95, 0], [-0.8, -0.4, -0.3]), L: hand([0.0, -0.25, 0.32], [-0.3, -0.5, 0.8], [0, -1, -0.3], [0.8, -0.5, 0]), gripR: 1, gripL: 0.7 };
    stances.oil2 = { ...stances.oil, head: [12, 12, 0], L: hand([0.24, -0.16, 0.4], [-0.3, -0.5, 0.8], [0, -1, -0.3], [0.8, -0.5, 0]) };
    stances.sitWrite = { ...stances.sit, spine: [22, 0, 0], neck: [6, 0, 0], head: [14, 4, 0], L: hand([0.1, -0.28, 0.36], [-0.5, 0.1, 0.85], [0, 0.9, 0.3], [0.8, -0.5, 0]), R: hand([-0.03, -0.24, 0.36], [0.45, -0.5, 0.75], [0.2, 0.9, 0.3], [-0.8, -0.5, 0]), gripL: 0.35, gripR: 0.75 };
    // the apprentice: a palm up, wait; leaning out to see past him to the gauge; the hand gone to her mouth after a thing one does not say; writing it down
    stances.hush = { hips: [0, -0.02, 0], hipRot: [0, 0, 0], spine: [6, 4, 0], neck: [0, 0, 0], head: [2, 0, 4], ...ft, R: hand([-0.14, -0.04, 0.4], [0.05, 0.9, 0.35], [0, -0.35, 0.95], [-0.75, -0.6, 0]), L: hangL, gripR: 0.04, gripL: 0.4 };
    stances.crane = { hips: [0.05, -0.04, 0.03], hipRot: [0, -6, -4], spine: [12, -4, -10], neck: [2, 0, -4], head: [0, 0, -8], ...ft, R: hand([-0.1, -0.33, 0.22], [0.8, -0.2, 0.4], [0, 0.4, 0.9], [-0.8, -0.4, -0.2]), L: hand([0.05, -0.3, 0.25], [-0.85, -0.1, 0.3], [0, 0.4, -0.9], [0.8, -0.4, -0.2]), gripR: 0.5, gripL: 0.5 };
    stances.caught = { hips: [0, -0.03, -0.03], hipRot: [0, 6, 0], spine: [2, 4, 0], neck: [6, 0, 0], head: [10, -4, 0], ...ft, R: hand([-0.03, 0.13, 0.2], [0.35, 0.85, 0.1], [0.2, 0, -1], [-0.8, -0.6, 0.1]), L: hangL, gripR: 0.3, gripL: 0.5 };
    stances.musing = { hips: [-0.02, -0.02, 0], hipRot: [0, 6, 3], spine: [4, -4, -2], neck: [2, 0, 0], head: [2, -4, -8], ...ft, R: hand([-0.03, 0.04, 0.21], [0.35, 0.8, 0.2], [0.2, 0, -1], [-0.6, -0.8, 0.1]), L: hand([-0.05, -0.24, 0.2], [-0.95, 0, 0.1], [0, 0.3, 1], [0.8, -0.5, -0.2]), gripR: 0.6, gripL: 0.6 };
    // arms wrapped round herself, the shoulders up: a fine cloak that is not warm (the cadet who has not slept); and the shiver
    stances.hug = { hips: [0, -0.03, -0.02], hipRot: [0, 4, 0], spine: [10, 0, 0], neck: [6, 0, 0], head: [6, 0, 0],
      R: hand([0.14, -0.12, 0.14], [0.6, 0.6, -0.2], [0, 0.3, 1], [-0.8, -0.5, -0.2]), L: hand([-0.14, -0.1, 0.16], [-0.6, 0.6, -0.2], [0, 0.3, 1], [0.8, -0.5, -0.2]), gripR: 0.7, gripL: 0.7,
      fL: ft0('L', [-0.02, 0, 0.02], 2), fR: ft0('R', [0.02, 0, 0], -4) };
    stances.hug2 = { ...stances.hug, spine: [12, 0, 2], head: [8, 0, -2], hips: [0, -0.04, -0.02] };
    // sat on the woodpile's step, the feet planted, forearms on the knees: the captain's wood, kept dry (Thorne)
    stances.perch = { hips: [0, -0.46, -0.06], hipRot: [0, 0, 0], spine: [18, 0, 0], neck: [-2, 0, 0], head: [-4, 0, 0],
      R: hand([-0.18, -0.4, 0.4], [0.3, -0.35, 0.88], [0.2, 1, 0.2], [-0.8, -0.5, 0]), L: hand([0.18, -0.4, 0.4], [-0.3, -0.35, 0.88], [-0.2, 1, 0.2], [0.8, -0.5, 0]), gripR: 0.5, gripL: 0.5,
      fL: { p: [0.16, 0.086, 0.4], yaw: 10 }, fR: { p: [-0.16, 0.086, 0.36], yaw: -12 } };
    // bread and water, sat on the ground (OURS): the roll in both hands, pulled apart, the one half up to his mouth, let down again; and the flask tipped up
    // House Violet, sat down at the end of it (OURS): an arm over a knee and the other leg out; both arms round the shins, the chin down; back on the hands, looking up
    stances.sitKnee = { ...stances.sit, spine: [12, -6, 0], neck: [4, 0, 0], head: [6, 8, 4], R: hand([-0.2, -0.42, 0.2], [0.35, -0.6, 0.7], [0, -0.7, -0.7], [-0.85, -0.2, -0.4]), L: hand([0.14, -0.17, 0.5], [-0.25, -0.75, 0.6], [0, -0.6, 0.8], [0.9, -0.3, 0]), gripR: 0.3, gripL: 0.25,
      fL: { p: [0.17, 0.086, 0.36], yaw: 12 }, fR: { p: [-0.19, 0.11, 0.76], yaw: -18, pitch: -52 } };
    stances.sitHug = { ...stances.sit, spine: [30, 0, 0], neck: [12, 0, 0], head: [10, 0, -5], R: hand([-0.02, -0.29, 0.44], [0.95, -0.15, 0.2], [0, 0.2, -0.95], [-0.8, -0.5, 0]), L: hand([0.03, -0.24, 0.46], [-0.95, -0.15, 0.2], [0, 0.2, -0.95], [0.8, -0.5, 0]), gripR: 0.5, gripL: 0.5,
      fL: { p: [0.1, 0.086, 0.34], yaw: 6 }, fR: { p: [-0.1, 0.086, 0.34], yaw: -6 } };
    stances.sitBack = { ...stances.sit, hips: [0, -0.76, -0.16], spine: [-16, 0, 0], neck: [6, 0, 0], head: [-10, -8, 0], R: hand([-0.27, -0.5, -0.26], [-0.25, -0.25, -0.93], [0, -0.95, 0.25], [-0.5, 0, -0.85]), L: hand([0.27, -0.5, -0.26], [0.25, -0.25, -0.93], [0, -0.95, 0.25], [0.5, 0, -0.85]), gripR: 0.1, gripL: 0.1,
      fL: { p: [0.19, 0.11, 0.72], yaw: 16, pitch: -48 }, fR: { p: [-0.17, 0.086, 0.46], yaw: -14 } };
    stances.bread = { ...stances.sit, spine: [12, 0, 0], neck: [8, 0, 0], head: [14, 0, 0], R: hand([-0.085, -0.13, 0.36], [0.72, 0.1, 0.6], [0.35, 0.5, -0.4], [-0.8, -0.5, 0]), L: hand([0.085, -0.13, 0.36], [-0.72, 0.1, 0.6], [-0.35, 0.5, -0.4], [0.8, -0.5, 0]), gripR: 0.55, gripL: 0.55 };
    stances.breadTear = { ...stances.bread, spine: [10, 0, 0], head: [11, 3, 3], R: hand([-0.17, -0.09, 0.34], [0.62, 0.25, 0.6], [0.35, 0.5, -0.4], [-0.8, -0.5, 0]), L: hand([0.16, -0.17, 0.35], [-0.62, 0.05, 0.6], [-0.35, 0.5, -0.4], [0.8, -0.5, 0]) };
    stances.breadBite = { ...stances.bread, spine: [10, 0, 0], neck: [8, 0, 0], head: [6, -4, -3], R: hand([-0.075, 0.2, 0.2], [0.62, 0.7, 0.1], [0.1, 0.1, -1], [-0.85, -0.6, 0]), L: hand([0.18, -0.24, 0.4], [-0.45, -0.2, 0.85], [0, 0.95, 0.2], [0.8, -0.5, 0]) };
    stances.breadChew = { ...stances.bread, spine: [8, 0, 0], neck: [0, 0, 0], head: [-3, -6, 2], R: hand([-0.14, -0.14, 0.36], [0.45, 0.15, 0.85], [0.2, 0.8, -0.3], [-0.8, -0.5, 0]), L: hand([0.18, -0.24, 0.4], [-0.45, -0.2, 0.85], [0, 0.95, 0.2], [0.8, -0.5, 0]) };
    stances.drink = { ...stances.bread, spine: [2, 0, 0], neck: [-6, 0, 0], head: [-17, 0, 2], R: hand([-0.085, 0.245, 0.215], [0.55, 0.55, 0.45], [0, 0.6, -0.7], [-0.9, -0.45, 0]), L: hand([0.18, -0.24, 0.4], [-0.45, -0.2, 0.85], [0, 0.95, 0.2], [0.8, -0.5, 0]), gripR: 0.75 };
    // ---- how two men carry themselves in front of Kael, between blows (OURS)
    // Vant, who has never lost: the chest open, the chin up, the off hand on his hip and the blade in the other as if it weighed nothing
    const hip = hand([0.24, -0.37, -0.02], [-0.45, -0.35, -0.8], [-0.6, 0.6, 0.2], [1, -0.1, -0.35]);
    stances.easy = { hips: [0.01, -0.02, -0.02], hipRot: [0, 26, 0], spine: [-6, -16, 0], neck: [0, -4, 0], head: [-6, -3, 4], R: blade([-0.24, -0.34, 0.3], [-0.12, -0.35, 0.93], [0, 0.93, 0.35], [-0.7, -0.5, -0.3]), L: hip, gripR: 1, gripL: 0.5 };
    // and when he says something to him: the off hand thrown wide, for whoever is watching
    stances.easyTalk = { ...stances.easy, spine: [-8, -8, 0], head: [-8, 0, -5], L: hand([0.36, -0.14, 0.26], [0.55, 0.25, 0.8], [0.1, 0.95, -0.25], [0.7, -0.7, -0.2]), gripL: 0.05 };
    // hurt: a hand to the ribs, and nothing spare in it
    stances.nursed = { hips: [0, -0.08, -0.04], hipRot: [0, 24, 0], spine: [12, -18, 4], neck: [0, -5, 0], head: [0, -4, -2], R: blade([-0.13, -0.2, 0.36], [0.08, 0.3, 0.95], [0, 0.95, -0.3], [-0.7, -0.6, 0]), L: hand([0.1, -0.32, 0.17], [-0.9, -0.05, 0.25], [0, 0.35, -1], [0.8, -0.5, -0.1]), gripR: 1, gripL: 0.3 };
    // Dorian before it starts: the blade down, the shoulders up round his ears, holding his own wrist
    stances.shrink = { ...stances.low, hips: [0, -0.05, -0.03], spine: [9, 6, 0], neck: [2, -3, 0], head: [-3, -3, 3], clavR: [0, 0, -15], clavL: [0, 0, 15],
      R: blade([-0.07, -0.2, 0.3], [0.1, -0.78, 0.62], [0, 0.62, 0.78], [-0.85, -0.5, 0]), L: hand([0.005, -0.145, 0.315], [-0.9, -0.3, 0.15], [0, 0.4, -1], [0.85, -0.5, 0]), gripL: 0.8 };   /* the hands up in front of his chest and the elbows out from him, not folded in under it */
    // the guard he was taught, pulled in tight, both hands on it, leaning away from what is in front of him
    stances.dread = { hips: [0, -0.06, -0.07], hipRot: [0, 20, 0], spine: [8, -12, 0], neck: [2, -4, 0], head: [-3, -4, 0], clavR: [0, 0, -15], clavL: [0, 0, 15],
      R: blade([-0.08, -0.2, 0.31], [0.14, 0.62, 0.77], [0, 0.77, -0.62], [-0.75, -0.6, 0]), L: hand([-0.02, -0.26, 0.28], [-0.95, 0.1, 0.1], [0, 0.6, 0.8], [0.75, -0.5, 0]), gripR: 1, gripL: 0.85 };
    // asking: the blade goes aside and the open hand comes up between them
    stances.beg = { hips: [0, -0.05, -0.05], hipRot: [0, 8, 0], spine: [9, -4, 0], neck: [0, -2, 0], head: [-7, 0, 7], clavR: [0, 0, -13], clavL: [0, 0, 13],
      R: blade([-0.26, -0.38, 0.2], [-0.2, -0.45, 0.87], [0, 0.88, 0.47], [-0.7, -0.4, -0.5]), L: hand([0.13, -0.04, 0.42], [0.05, 0.9, 0.42], [0, -0.42, 0.9], [0.6, -0.8, 0]), gripR: 1, gripL: 0.1 };
    // only trying to last: down behind the blade
    stances.last = { ...stances.dread, hips: [0, -0.14, -0.11], spine: [17, -8, 0], head: [-9, -4, 0], R: blade([-0.05, -0.12, 0.29], [0.24, 0.9, 0.36], [-0.3, 0.4, -0.85], [-0.75, -0.6, 0]), L: hand([0.0, -0.19, 0.27], [-0.95, 0.1, 0.1], [0, 0.6, 0.8], [0.75, -0.5, 0]) };
    // Kael with a hand gone to the washer he wears: hers
    stances.washer = { ...stances.ease, spine: [3, 2, 0], neck: [3, 0, 0], head: [5, -2, 0], L: hand([0.05, -0.03, 0.23], [-0.8, 0.55, 0.12], [0, 0.15, -1], [0.75, -0.65, 0.1]), gripL: 0.75 };
    // Thorne: sat up on the captain's wood, a fist on the thigh; the hand out flat, "hands off"
    stances.perchUp = { ...stances.perch, spine: [2, -6, 0], neck: [-2, 0, 0], head: [-7, 0, 0], R: hand([-0.24, -0.42, 0.2], [0.75, -0.3, 0.5], [0, 1, 0.1], [-0.9, 0.1, -0.3]), L: hand([0.2, -0.42, 0.34], [-0.2, -0.35, 0.9], [-0.2, 1, 0.2], [0.8, -0.5, 0]), gripR: 0.8, gripL: 0.35 };
    stances.perchBar = { ...stances.perchUp, spine: [8, -4, 0], head: [-4, 0, 0], L: hand([0.16, -0.08, 0.46], [0, 0.85, 0.5], [0, -0.4, 0.95], [0.8, -0.5, 0]), gripL: 0.02 };
  }
  return L;
}

export { addPose, lerpPose };
