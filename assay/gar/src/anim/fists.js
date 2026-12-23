// Bare hands (day three, the wood; OURS: the staging, the story's own words are "blades down"). Two ways of fighting without a sword.
//
// KAEL fights the way Bank Hands taught him: low, close, chin behind his shoulder, hands up, everything thrown from the back foot. A jab, a
// cross and a hook where the three cuts are; an overhand for the Wide Cut; an uppercut for the heavy; one to the ribs where the line is.
//
// THORNE has had a fencing master and, once, a boxing master. He stands up straight with his fists out in front of him as in a print,
// steps in behind a straight right as if there were a point on the end of it, and keeps his chin in the air. When he stops
// remembering his lessons he swings from the shoulder, and misses, and has to find his feet.
import { Clip, REST } from './rig.js';

const D = Math.PI / 180;
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
// A pose from hands given where they are in front of the man (x to his left, z ahead of him), whichever way his chest is turned: the rig
// wants them in the chest's own frame. Each hand: [place, where the knuckles point, which way the palm faces, elbow]
function pose(o) {
  const pt = (o.spine?.[0] || 0) * D, yw = ((o.hipRot?.[1] || 0) + (o.spine?.[1] || 0)) * D;
  const c = (v) => { const x = v[0] * Math.cos(yw) - v[2] * Math.sin(yw), z = v[0] * Math.sin(yw) + v[2] * Math.cos(yw); return [x, v[1] * Math.cos(pt) + z * Math.sin(pt), -v[1] * Math.sin(pt) + z * Math.cos(pt)]; };
  const h = (q) => ({ p: c(q[0]), aim: nrm(c(q[1])), up: nrm(c(q[2])), pole: c(q[3]) }), { r, l, ...rest } = o;
  if (r) rest.R = h(r); if (l) rest.L = h(l);
  // the head keeps its eyes on the man in front, whatever the shoulders do
  if (o.head === undefined) rest.head = [-(o.spine?.[0] || 0) * 0.45, -((o.hipRot?.[1] || 0) + (o.spine?.[1] || 0)) * 0.42, 0], rest.neck = [-(o.spine?.[0] || 0) * 0.25, -((o.hipRot?.[1] || 0) + (o.spine?.[1] || 0)) * 0.34, 0];
  return rest;
}
const UPR = [-0.55, -0.85, -0.1], UPL = [0.55, -0.85, -0.1];
const foot = (x, z, yaw, o = {}) => ({ p: [x, o.up ? 0.086 + o.up : 0.086, z], yaw, pitch: o.pitch || 0 });

// how each of them stands
export function bareGuard(formal) {
  return formal
    ? pose({ hips: [0, -0.03, 0], hipRot: [0, 26, 0], spine: [-4, -6, 0], neck: [-3, -8, 0], head: [-9, -9, 0], gripR: 1, gripL: 1,
        r: [[-0.12, 0.05, 0.5], [0.12, 0.62, 0.78], [0.25, 0.7, -0.6], [-0.35, -0.95, 0]], l: [[0.1, -0.02, 0.33], [-0.2, 0.8, 0.5], [-0.3, 0.45, -0.8], [0.45, -0.9, 0]],
        fR: foot(-0.08, 0.24, -2), fL: foot(0.13, -0.2, 62) })
    : pose({ hips: [0.01, -0.12, 0.02], hipRot: [0, -30, 0], spine: [17, 8, 0], neck: [-2, 8, 0], head: [2, 11, 0], gripR: 1, gripL: 1,
        l: [[0.13, 0.13, 0.4], [-0.15, 0.72, 0.68], [-0.85, 0.05, -0.45], UPL], r: [[-0.1, 0.15, 0.25], [0.2, 0.86, 0.46], [0.9, 0.05, -0.4], UPR],
        fL: foot(0.12, 0.24, 6), fR: foot(-0.17, -0.22, -44) });
}

export function fistMoves(L, stances, G, formal, T, U) {
  const g = (d) => G.hips.map((v, i) => v + d[i]);
  // a blow: the wind-up shown, the fist at the end of the arm, a breath with it there, and home
  const blow = (tw, tc, end, w, c, o, back) => new Clip([[0, REST], [tw, pose(w), 'out'], [tc, pose(c), 'snap'], [tc + (o.stay ?? 0.05), pose({ ...c, ...(o.thru || {}) }), 'lin'], ...(back || []), [end, REST, 'io']],
    { kind: 'fist', hit: [tc - 0.03, tc + 0.05], cancel: tc + 0.1, lungeAt: [tw * 0.4, tc + 0.01], arc: 50, ...o });
  if (!formal) {
    const guardL = [[0.14, 0.14, 0.27], [-0.1, 0.86, 0.45], [-0.85, 0.05, -0.45], UPL], guardR = [[-0.1, 0.16, 0.22], [0.2, 0.88, 0.4], [0.9, 0.05, -0.4], UPR];
    { const tw = T(0.05), tc = tw + 0.055;   // jab: off the front hand, no wind-up to speak of
      L.chain1 = blow(tw, tc, tc + U(0.2), { hips: g([0, 0, -0.02]), hipRot: [0, -24, 0], spine: [15, 14, 0], l: [[0.15, 0.12, 0.26], [-0.1, 0.5, 0.86], [-0.9, -0.1, -0.2], UPL], r: guardR },
        { hips: g([0.01, -0.02, 0.13]), hipRot: [0, -44, 0], spine: [16, -8, 0], l: [[0.05, 0.22, 0.7], [-0.06, 0.02, 1], [-0.35, -0.93, 0], [0.8, -0.55, 0]], r: guardR, fL: foot(0.11, 0.4, 4), fR: foot(-0.17, -0.2, -46) },
        { hand: 'L', name: 'Jab', cancel: tc + 0.06, lunge: 0.42, dmg: 6, poise: 8, push: 2, reach: 1.45, react: 'hitJab' }); }
    { const tw = T(0.07), tc = tw + 0.06;    // cross: the back hand, the whole of him turning behind it
      L.chain2 = blow(tw, tc, tc + U(0.26), { hips: g([0, -0.01, -0.03]), hipRot: [0, -42, 0], spine: [14, -10, 0], r: [[-0.2, 0.1, 0.1], [0.05, 0.4, 0.9], [0.9, -0.2, 0], [-0.8, -0.5, -0.3]], l: guardL },
        { hips: g([0.02, -0.05, 0.19]), hipRot: [0, 22, 0], spine: [19, 22, 3], r: [[0.0, 0.2, 0.74], [0.05, 0.04, 1], [0.3, -0.95, 0], [-0.85, -0.45, 0]], l: guardL, fL: foot(0.13, 0.4, 10), fR: foot(-0.15, -0.16, -10, { pitch: 26, up: 0.03 }) },
        { hand: 'R', name: 'Cross', lunge: 0.4, dmg: 9, poise: 14, push: 3.2, reach: 1.5, react: 'hitFace' }); }
    { const tw = T(0.12), tc = tw + 0.07;    // hook: round the side of the guard, and through him
      L.chain3 = blow(tw, tc, tc + U(0.42), { hips: g([0.03, -0.05, 0.02]), hipRot: [0, 12, 0], spine: [18, 26, 5], l: [[0.36, 0.08, 0.16], [-0.1, 0.35, 0.93], [-0.9, -0.2, 0.1], [0.95, -0.2, -0.1]], r: guardR },
        { hips: g([-0.02, -0.03, 0.16]), hipRot: [0, -52, 0], spine: [12, -22, -6], l: [[0.02, 0.24, 0.55], [-0.94, 0.05, 0.3], [0, -1, 0.1], [0.92, 0.1, 0.3]], r: guardR, fL: foot(0.12, 0.36, -34, { pitch: 14, up: 0.015 }), fR: foot(-0.18, -0.2, -50) },
        { hand: 'L', name: 'Hook', stay: 0.08, cancel: tc + 0.24, lunge: 0.45, dmg: 15, poise: 30, push: 5, reach: 1.45, arc: 65, big: true, react: 'spun', thru: { hipRot: [0, -60, 0], spine: [14, -30, -8] } }); }
    { const tw = T(0.2), tc = tw + 0.08;     // the overhand, from behind his ear: over the top of a guard and through it
      L.heavy = blow(tw, tc, tc + U(0.46), { hips: g([-0.03, 0.03, -0.09]), hipRot: [0, -58, 0], spine: [2, -22, 6], r: [[-0.34, 0.32, -0.12], [0.1, 0.85, 0.5], [0.8, -0.3, 0.4], [-0.9, 0.1, -0.4]], l: [[0.12, 0.12, 0.42], [-0.1, 0.6, 0.8], [-0.8, 0, -0.5], UPL] },
        { hips: g([0.04, -0.13, 0.26]), hipRot: [0, 36, 0], spine: [32, 26, 6], r: [[0.03, 0.1, 0.72], [0.1, -0.5, 0.86], [0.2, -0.86, -0.5], [-0.9, 0.3, 0]], l: [[0.26, -0.02, 0.1], [0, 0.6, 0.8], [-0.9, 0, 0], UPL], fL: foot(0.14, 0.46, 8), fR: foot(-0.14, -0.1, -8, { pitch: 34, up: 0.05 }) },
        { hand: 'R', name: 'Overhand', stay: 0.09, cancel: tc + 0.26, lunge: 0.75, dmg: 20, poise: 40, push: 6, reach: 1.6, big: true, guardBreak: true, launch: true, react: 'hitDown' }); }
    { const tw = T(0.17), tc = tw + 0.07;    // uppercut: down under his hands and up through them
      L.launch = L.upcut = blow(tw, tc, tc + U(0.4), { hips: g([-0.05, -0.17, 0.05]), hipRot: [0, -46, 0], spine: [30, -12, 8], r: [[-0.22, -0.3, 0.14], [0.1, -0.3, 0.95], [0.3, 0.9, 0.3], [-0.6, -0.5, -0.6]], l: guardL },
        { hips: g([0.02, 0.07, 0.17]), hipRot: [0, 24, 0], spine: [-10, 18, 0], r: [[-0.02, 0.36, 0.45], [0.05, 0.96, 0.25], [0.15, 0.25, -0.95], [-0.5, -0.85, 0.2]], l: guardL, fL: foot(0.12, 0.34, 6), fR: foot(-0.14, -0.08, -14, { pitch: 38, up: 0.06 }) },
        { hand: 'R', name: 'Uppercut', stay: 0.09, cancel: tc + 0.22, lunge: 0.5, dmg: 17, poise: 34, push: 4, reach: 1.4, big: true, guardBreak: true, rising: true, launch: true, react: 'hitFace' }); }
    { const tw = T(0.08), tc = tw + 0.06;    // one to the ribs, in under the elbow: it brings the hands down
      L.hook = blow(tw, tc, tc + U(0.3), { hips: g([0.06, -0.13, 0.06]), hipRot: [0, 6, 0], spine: [26, 20, 9], l: [[0.32, -0.12, 0.14], [-0.1, 0.1, 1], [-0.9, 0, 0.1], [0.8, -0.5, -0.3]], r: guardR },
        { hips: g([0.04, -0.17, 0.22]), hipRot: [0, -46, 0], spine: [28, -16, 5], l: [[0.02, -0.13, 0.62], [-0.55, 0.16, 0.82], [-0.7, -0.6, -0.3], [0.8, -0.6, 0]], r: guardR, fL: foot(0.15, 0.42, -10), fR: foot(-0.17, -0.14, -40, { pitch: 18, up: 0.02 }) },
        { hand: 'L', name: 'To the ribs', lunge: 0.8, dmg: 11, poise: 26, push: 2.4, reach: 1.5, guardBreak: true, react: 'hitGut' }); }
    { const tw = 0.03, tc = 0.09;            // out of a dash, all of it behind one straight right
      L.dashcut = blow(tw, tc, tc + U(0.34), { hips: g([0, -0.04, 0]), hipRot: [0, -44, 0], spine: [18, -10, 0], r: [[-0.22, 0.1, 0.08], [0.05, 0.3, 0.95], [0.9, -0.2, 0], [-0.8, -0.5, -0.3]], l: guardL },
        { hips: g([0.02, -0.1, 0.3]), hipRot: [0, 30, 0], spine: [26, 24, 0], r: [[0.0, 0.18, 0.76], [0.05, 0.05, 1], [0.3, -0.95, 0], [-0.85, -0.45, 0]], l: [[0.28, -0.05, -0.02], [0, 0.3, 0.95], [-0.9, 0, 0], UPL], fL: foot(0.14, 0.52, 8), fR: foot(-0.13, -0.24, -6, { pitch: 44, up: 0.07 }) },
        { hand: 'R', name: 'Straight right', stay: 0.08, cancel: tc + 0.16, lunge: 1.1, dmg: 13, poise: 26, push: 5, reach: 1.6, big: true, react: 'reel' }); L.aircut = Object.assign(Object.create(L.dashcut), { air: true, lunge: 0.3, name: 'From the air' }); }
    // the guard: both forearms up in front of his face
    stances.guardHigh = pose({ hips: g([0, -0.05, -0.02]), hipRot: [0, -26, 0], spine: [22, 10, 0], neck: [6, 6, 0], head: [8, 8, 0], l: [[0.09, 0.21, 0.3], [-0.12, 0.97, 0.18], [-0.5, 0, -0.85], [0.4, -0.9, 0.2]], r: [[-0.08, 0.2, 0.27], [0.12, 0.97, 0.18], [0.5, 0, -0.85], [-0.4, -0.9, 0.2]] });
    // the Turn, with an open hand: the wrist taken on the way past
    const slap = pose({ hips: g([0.03, -0.03, 0.04]), hipRot: [0, -14, 0], spine: [15, 16, -4], l: [[-0.08, 0.2, 0.42], [-0.6, 0.7, 0.35], [-0.6, -0.2, 0.75], [0.7, -0.7, 0]], r: guardR, gripL: 0.15 });
    L.parry = new Clip([[0, REST], [0.05, slap, 'snap'], [0.22, slap, 'lin'], [0.36, REST, 'io']], { parry: [0, 0.2], cancel: 0.22, name: 'Slip' });
    L.turn = new Clip([[0, slap], [0.12, pose({ hips: g([0.05, -0.12, 0.06]), hipRot: [0, 36, 0], spine: [22, 20, -8], l: [[-0.1, 0.1, 0.4], [-0.7, 0.5, 0.4], [-0.6, -0.3, 0.6], [0.7, -0.7, 0]], r: guardR, gripL: 0.5 }), 'out'],
      [0.3, pose({ hips: g([0, -0.08, 0.02]), hipRot: [0, -46, 0], spine: [14, -14, 0], l: guardL, r: [[-0.24, 0.06, 0.06], [0.05, 0.4, 0.9], [0.9, -0.2, 0], [-0.8, -0.5, -0.3]] }), 'io'], [0.42, REST, 'io']], { cancel: 0.26, name: 'Turn', iframes: [0, 0.34], fade: 0.03 });
    delete L.breach; delete L.passcut; delete L.plunge;
  } else {
    const back = [[0.12, 0.0, 0.26], [-0.25, 0.85, 0.4], [-0.3, 0.4, -0.85], [0.5, -0.9, 0]], lead = [[-0.12, 0.06, 0.36], [0.12, 0.75, 0.6], [0.3, 0.6, -0.7], [-0.35, -0.95, 0]];
    { const tw = 0.22, tc = 0.3;             // the straight right, off the front foot, as the lunge was taught him
      L.lunge = blow(tw, tc, tc + U(0.36), { hips: g([0, -0.01, -0.07]), hipRot: [0, 14, 0], spine: [-6, -18, 0], r: [[-0.2, 0.02, 0.16], [0.05, 0.3, 0.95], [0.6, 0.7, 0], [-0.7, -0.7, -0.2]], l: back, fR: foot(-0.08, 0.3, -2, { up: 0.06, pitch: -14 }) },
        { hips: g([0, -0.13, 0.27]), hipRot: [0, 44, 0], spine: [7, 12, 0], r: [[0.0, 0.17, 0.76], [0.03, 0.03, 1], [0.95, 0.2, 0], [-0.6, -0.8, 0]], l: back, fR: foot(-0.07, 0.62, -2), fL: foot(0.13, -0.28, 66) },
        { hand: 'R', name: 'Straight right', stay: 0.1, cancel: tc + 0.22, lunge: 0.95, dmg: 10, poise: 14, push: 3, reach: 1.55, arc: 34, react: 'hitJab' }); }
    { const tw = 0.24, tc = 0.32;            // the left behind it, from the back foot
      L.cut = blow(tw, tc, tc + U(0.36), { hips: g([0, 0, -0.05]), hipRot: [0, 42, 0], spine: [-2, 14, 0], l: [[0.24, 0.02, 0.02], [0, 0.35, 0.93], [-0.6, 0.6, 0], [0.8, -0.6, -0.2]], r: lead },
        { hips: g([0, -0.08, 0.2]), hipRot: [0, -14, 0], spine: [9, -20, 0], l: [[0.0, 0.18, 0.74], [-0.03, 0.03, 1], [-0.4, -0.9, 0], [0.8, -0.6, 0]], r: lead, fR: foot(-0.09, 0.44, -4), fL: foot(0.13, -0.16, 30, { pitch: 24, up: 0.03 }) },
        { hand: 'L', name: 'Left', stay: 0.08, cancel: tc + 0.2, lunge: 0.6, dmg: 11, poise: 16, push: 3.4, reach: 1.5, react: 'hitFace' }); }
    { const tw = 0.4, tc = 0.5;              // everything he has forgotten, from the shoulder: seen from a long way off, and it takes him with it
      L.over = blow(tw, tc, tc + 0.16 + U(0.5), { hips: g([-0.03, 0.05, -0.12]), hipRot: [0, -26, 0], spine: [-10, -34, 8], head: [-4, 34, 0], neck: [0, 18, 0], r: [[-0.48, 0.26, -0.28], [-0.4, 0.6, -0.3], [0.7, -0.2, 0.6], [-0.8, 0.2, -0.6]], l: [[0.22, 0.06, 0.34], [-0.1, 0.6, 0.8], [-0.7, 0.2, -0.6], UPL] },
        { hips: g([0.04, -0.12, 0.24]), hipRot: [0, 58, 0], spine: [22, 34, 8], r: [[0.12, 0.16, 0.62], [0.85, -0.12, 0.5], [0.1, -0.95, 0.2], [-0.6, 0.35, 0.7]], l: [[0.34, -0.12, -0.1], [0.2, 0, -0.9], [-0.7, 0, 0.3], UPL], fR: foot(-0.05, 0.5, 14), fL: foot(0.16, -0.18, 50, { pitch: 26, up: 0.03 }) },
        { hand: 'R', name: 'Haymaker', stay: 0.06, cancel: tc + 0.5, lunge: 1.0, dmg: 18, poise: 36, push: 5.5, reach: 1.55, arc: 65, big: true, react: 'spun' },
        [[tc + 0.24, pose({ hips: g([0.08, -0.16, 0.3]), hipRot: [0, 78, 0], spine: [34, 30, 10], head: [4, -20, 0], neck: [0, -10, 0], r: [[0.34, -0.1, 0.36], [0.7, -0.6, 0.2], [0, -0.6, -0.7], [-0.4, 0.3, 0.8]], l: [[0.36, -0.2, -0.2], [0.3, -0.3, -0.9], [-0.6, 0, 0.3], UPL], fR: foot(-0.02, 0.56, 22) }), 'out']]); }
    stances.guardHigh = pose({ hips: g([0, -0.04, -0.05]), hipRot: [0, 22, 0], spine: [-2, -8, 0], neck: [2, -5, 0], head: [2, -6, 0], r: [[-0.07, 0.2, 0.36], [0.2, 0.95, 0.2], [0.4, 0, -0.9], [-0.5, -0.85, 0.2]], l: [[0.08, 0.1, 0.28], [-0.3, 0.92, 0.2], [-0.4, 0, -0.9], [0.5, -0.85, 0.2]] });
    L.deflect = new Clip([[0, REST], [0.04, pose({ hips: g([0, -0.04, -0.12]), hipRot: [0, 18, 0], spine: [-10, -10, 3], r: [[-0.04, 0.18, 0.28], [0.35, 0.9, 0.1], [0.4, 0, -0.9], [-0.5, -0.85, 0.2]], l: [[0.08, 0.1, 0.25], [-0.3, 0.92, 0.2], [-0.4, 0, -0.9], [0.5, -0.85, 0.2]] }), 'snap'], [0.24, REST, 'io']], { name: 'Covered', soft: true });
    { const tc = 0.2; L.answer = blow(0.1, tc, tc + U(0.36), { hips: g([0, 0, -0.03]), hipRot: [0, 40, 0], spine: [-2, 10, 0], l: [[0.22, 0.02, 0.04], [0, 0.35, 0.93], [-0.6, 0.6, 0], [0.8, -0.6, -0.2]], r: [[-0.02, 0.18, 0.4], [0.7, 0.6, 0.3], [0.5, -0.2, 0.8], UPR] },
        { hips: g([0, -0.08, 0.18]), hipRot: [0, -12, 0], spine: [9, -20, 0], l: [[0.0, 0.18, 0.74], [-0.03, 0.03, 1], [-0.4, -0.9, 0], [0.8, -0.6, 0]], r: lead, fR: foot(-0.09, 0.42, -4) }, { hand: 'L', name: 'Answer', lunge: 0.6, dmg: 9, poise: 14, push: 3, reach: 1.5, react: 'hitFace', fade: 0.04 }); }
    L.parry = new Clip([[0, REST], [0.05, pose({ hipRot: [0, 22, 0], spine: [-4, -6, 0], r: [[0.02, 0.18, 0.42], [0.75, 0.6, 0.25], [0.5, -0.2, 0.8], UPR], l: back, gripR: 0.2 }), 'snap'], [0.26, pose({ hipRot: [0, 22, 0], spine: [-4, -6, 0], r: [[0.02, 0.18, 0.42], [0.75, 0.6, 0.25], [0.5, -0.2, 0.8], UPR], l: back, gripR: 0.2 }), 'lin'], [0.42, REST, 'io']], { parry: [0, 0.2], cancel: 0.26, name: 'Slap' });
    // out of breath: his hands come down, and he looks at them
    L.winded = new Clip([[0, REST], [0.25, pose({ hips: g([0, -0.08, -0.04]), hipRot: [0, 14, 0], spine: [24, -6, 0], neck: [6, 0, 0], head: [2, -4, 0], r: [[-0.2, -0.26, 0.24], [0.15, -0.3, 0.9], [0.8, 0.2, 0], [-0.7, -0.5, -0.4]], l: [[0.2, -0.3, 0.2], [-0.15, -0.4, 0.9], [-0.8, 0.2, 0], [0.7, -0.5, -0.4]], gripR: 0.7, gripL: 0.6 }), 'io'],
      [0.6, pose({ hips: g([0, -0.06, -0.04]), hipRot: [0, 14, 0], spine: [17, -6, 0], neck: [4, 0, 0], head: [0, -4, 0], r: [[-0.2, -0.22, 0.26], [0.15, -0.2, 0.95], [0.8, 0.2, 0], [-0.7, -0.5, -0.4]], l: [[0.2, -0.26, 0.22], [-0.15, -0.3, 0.9], [-0.8, 0.2, 0], [0.7, -0.5, -0.4]] }), 'io'], [0.95, pose({ hips: g([0, -0.08, -0.04]), hipRot: [0, 14, 0], spine: [23, -6, 0], r: [[-0.2, -0.26, 0.24], [0.15, -0.3, 0.9], [0.8, 0.2, 0], [-0.7, -0.5, -0.4]], l: [[0.2, -0.3, 0.2], [-0.15, -0.4, 0.9], [-0.8, 0.2, 0], [0.7, -0.5, -0.4]] }), 'io'], [1.2, REST, 'io']], { name: 'Winded', cancel: 9 });
  }
  // a jab taken: the head goes, the rest of him does not. A hook taken: the head goes and takes the rest of him round with it
  const s = formal ? -1 : 1, sp = G.spine, hd = G.head, kn = (h, dp) => ({ ...G[h], p: G[h].p.map((v, i) => v + dp[i]) });
  L.hitJab = new Clip([[0, REST], [0.04, { spine: [sp[0] - 13, sp[1] + 4 * s, 0], hips: g([0, 0, -0.06]), neck: [-9, 0, 0], head: [hd[0] - 21, hd[1], 5 * s], R: kn('R', [-0.03, -0.05, -0.05]), L: kn('L', [0.03, -0.05, -0.05]) }, 'snap'], [0.14, { spine: [sp[0] + 3, sp[1], 0], hips: g([0, -0.02, -0.04]), head: [hd[0] + 5, hd[1], 0] }, 'io'], [0.26, REST, 'io']], { name: 'Stung', look: 0.2 });
  L.spun = new Clip([[0, REST], [0.04, { spine: [sp[0] - 4, sp[1] - 40, 14], hips: g([-0.07, -0.05, -0.08]), hipRot: [0, G.hipRot[1] - 24, 0], neck: [2, -22, 8], head: [hd[0] + 4, hd[1] - 42, 16], R: kn('R', [-0.1, -0.14, -0.14]), L: kn('L', [0.02, -0.2, -0.1]), gripR: 0.5, gripL: 0.4 }, 'snap'],
    [0.22, { spine: [sp[0] + 18, sp[1] - 22, 6], hips: g([-0.05, -0.14, -0.1]), hipRot: [0, G.hipRot[1] - 14, 0], neck: [10, -8, 0], head: [hd[0] + 16, hd[1] - 14, 4], R: kn('R', [-0.04, -0.22, -0.08]), L: kn('L', [0.02, -0.26, -0.08]) }, 'io'], [0.5, REST, 'io']], { name: 'Turned round', look: 0 });
}
// what a pose helper outside here may want: the same frame, for a blow thrown with a blade in the other hand
export const ahead = pose;
