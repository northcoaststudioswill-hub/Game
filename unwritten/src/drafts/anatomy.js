// The Drafts' anatomy: body plans for the Makers' unfinished figures.
//
// Design (see WORLD.md, "The Drafts"):
//
//  - UNEVEN FINISH. A Draft is drawn to different stages across its body, the way a figure on a
//    study sheet is: the parts its maker worked are solid paper, hatched and inked; the rest are
//    still construction (rings round a tube, the edges of a box, a guide circle at a joint). Every
//    primitive carries a `fin` (0 construction only, 1 finished) that can change along its length,
//    so an arm can be rendered at the shoulder and dissolve into rings by the wrist.
//  - THE GAP. Loomis's mannequin: an egg for the rib cage, a box for the pelvis, nothing between
//    them but the line of action. The waist of a Draft is a gap you can see through.
//  - PROPORTION. Drafted "to see how a person should stand", never settled: nine heads tall, arms to
//    the knee, fingers a hand long. The worked hand is the most finished thing on it.
//  - ONE INKED EYE. The one decision the maker made firmly. It follows him.
//
// A plan is joints (a parent, a rest offset and the primitives baked into it), plus what the
// graphite pass draws over it: the line of action, joint circles, overshooting girdle lines,
// chains for pentimenti (ghosts of earlier poses), the feet that scuff the ground, annotations.
//
// Primitive kinds, all in the joint's own space:
//   limb  { a, b, r: [r0, r1], belly, fin: [f0, f1] }     a tapered tube with rounded ends
//   ell   { c, r: [rx, ry, rz], fin, finAxis, finRange }  an ellipsoid (fin may grade along an axis)
//   box   { c, s: [sx, sy, sz], fin }                      a softened box
//   head  { c, r: [rx, ry, rz], fin: [jaw, crown] }        a Loomis head: a ball with its sides cut flat
// `acc`: 1 the terracotta wash where a heart was meant, 2 the inked eye, 3 the eye's highlight.

const L = (a, b, r0, r1, belly = 0.15, fin = 1, more = {}) => ({ k: 'limb', a, b, r: [r0, r1], belly, fin: Array.isArray(fin) ? fin : [fin, fin], ...more });
const E = (c, r, fin = 1, more = {}) => ({ k: 'ell', c, r, fin, ...more });

// ---------------------------------------------------------------- the Scrawl
// A tall, hungry figure study. The right arm and hand were worked over and over (the hand is the
// best-drawn thing on it, and it reaches with it); the left arm was abandoned at the elbow; the legs
// were blocked in and never resolved below the knee; the feet are a few marks.

const fingers = (s, len, curl) => {
  const out = [];
  [[-0.032, 1.0], [-0.011, 1.12], [0.011, 1.05], [0.031, 0.86]].forEach(([x, k]) => {
    const l1 = len * 0.55 * k, l2 = len * 0.45 * k;
    out.push(L([x * s, -0.11, 0.004], [x * s * 1.25, -0.11 - l1, 0.02], 0.0115, 0.0095, 0.1, 1));
    out.push(L([x * s * 1.25, -0.11 - l1, 0.02], [x * s * 1.35, -0.11 - l1 - l2 * 0.8, 0.02 + l2 * curl], 0.0095, 0.004, 0.05, [1, 0.75]));
  });
  out.push(L([0.042 * -s, -0.05, 0.02], [0.07 * -s, -0.15, 0.07], 0.013, 0.007, 0.1, 1));   // thumb
  return out;
};

/** How a two-legged figure stands and steps (motion.js): the legs' lengths, where each foot rests, how far the body goes
 *  past a foot before it is picked up (near + per * speed, at most reach), and how it takes a blow. */
const walker = (py, l1, l2, x, more = {}) => ({
  pelvis: [0, py, 0], near: 0.17, per: 0.15, reach: 0.44, swing: 0.32, lift: 0.17, give: 1, arms: 1, stamp: true,
  limbs: [
    { g: 0, up: 'hipL', lo: 'knL', end: 'ankL', l1, l2, x, z: 0.03, ankle: 0.05, c: 3, out: 0.14 },
    { g: 1, up: 'hipR', lo: 'knR', end: 'ankR', l1, l2, x: -x, z: -0.03, ankle: 0.05, c: 6, out: -0.14 },
  ], ...more,
});
/** A stroke gone over until it is nearly solid: what is left of a part its maker never drew, heavy enough to read from
 *  across the ground (the line of action through the waist, a shin, a foot). */
const stroke = (a, b, r0, r1) => L(a, b, r0, r1, 0.3, 1, { acc: 2 });

export const SCRAWL = {
  kind: 'scrawl', scale: 0.92, height: 2.62, hp: 3,
  paper: '#efe5cf', accent: '#c0613e', tone: 0,
  joints: [
    { n: 'pelvis', p: null, pos: [0, 1.22, 0], circle: 0.19, prims: [{ k: 'box', c: [0, -0.01, 0], s: [0.31, 0.2, 0.19], fin: 0.42 }] },
    { n: 'spine', p: 'pelvis', pos: [0, 0.11, 0], prims: [stroke([0, -0.06, -0.01], [0, 0.4, 0.01], 0.013, 0.017)] },
    { n: 'chest', p: 'spine', pos: [0, 0.4, 0], prims: [
      E([0, 0.17, 0], [0.165, 0.25, 0.125], [0.35, 1], { finAxis: 1, finRange: [-0.07, 0.05] }),
      E([-0.05, 0.19, 0.098], [0.05, 0.062, 0.03], 1, { acc: 1 }),
    ] },
    { n: 'neck', p: 'chest', pos: [0, 0.4, 0.02], prims: [L([0, 0, 0], [0, 0.18, 0.04], 0.034, 0.028, 0, [0.55, 0.15])] },
    { n: 'head', p: 'neck', pos: [0, 0.19, 0.05], circle: 0, prims: [
      { k: 'head', c: [0, 0.13, 0], r: [0.102, 0.122, 0.118], fin: [0.45, 1.3] },
      E([0.038, 0.118, 0.104], [0.03, 0.0135, 0.012], 1, { acc: 2 }),
      E([0.046, 0.123, 0.114], [0.0065, 0.0055, 0.004], 1, { acc: 3 }),
    ] },
    // the worked arm
    { n: 'shR', p: 'chest', pos: [-0.235, 0.32, 0], circle: 0.075, prims: [L([0, 0, 0], [0, -0.6, 0], 0.056, 0.04, 0.28, 1)] },
    { n: 'elR', p: 'shR', pos: [0, -0.6, 0], circle: 0.055, prims: [L([0, 0, 0], [0, -0.57, 0], 0.043, 0.027, 0.22, 1)] },
    { n: 'wrR', p: 'elR', pos: [0, -0.57, 0], prims: [E([0, -0.065, 0.004], [0.047, 0.068, 0.019], 1), ...fingers(-1, 0.27, 0.35)] },
    // the abandoned arm
    { n: 'shL', p: 'chest', pos: [0.235, 0.32, 0], circle: 0.075, prims: [L([0, 0, 0], [0, -0.6, 0], 0.054, 0.04, 0.2, [0.85, 0.05])] },
    { n: 'elL', p: 'shL', pos: [0, -0.6, 0], circle: 0.055, prims: [L([0, 0, 0], [0, -0.56, 0], 0.04, 0.027, 0.15, 0), stroke([0, 0, 0], [0, -0.56, 0], 0.01, 0.007)] },
    { n: 'wrL', p: 'elL', pos: [0, -0.56, 0], prims: [E([0, -0.08, 0], [0.05, 0.085, 0.02], 0)] },
    // legs: blocked in, unresolved below the knee
    ...['L', 'R'].flatMap((side) => { const s = side === 'L' ? 1 : -1; return [
      { n: 'hip' + side, p: 'pelvis', pos: [s * 0.1, -0.07, 0], circle: 0.085, prims: [L([0, 0, 0], [0, -0.6, 0], 0.074, 0.048, 0.22, [0.95, 0.55])] },
      { n: 'kn' + side, p: 'hip' + side, pos: [0, -0.6, 0], circle: 0.06, prims: [L([0, 0, 0], [0, -0.58, 0], 0.05, 0.03, 0.18, [0.9, 0.12]), stroke([0, -0.16, 0], [0, -0.575, 0], 0.008, 0.013)] },
      { n: 'ank' + side, p: 'kn' + side, pos: [0, -0.58, 0], prims: [L([0, -0.025, -0.03], [0, -0.05, 0.17], 0.036, 0.018, 0, 0), stroke([0, -0.02, -0.04], [0, -0.035, 0.17], 0.014, 0.009)] },
    ]; }),
  ],
  action: [['head', [0, 0.3, 0.02]], ['neck', [0, 0.08, 0.02]], ['chest', [0, 0.2, 0.03]], ['spine', [0, 0, 0]], ['pelvis', [0, -0.05, 0]], ['kn' + 'R', [0, -0.1, 0]]],
  girdles: [['chest', [-0.5, 0.33, 0], [0.5, 0.31, 0]], ['pelvis', [-0.36, -0.03, 0], [0.36, -0.05, 0]]],
  chains: [['pelvis', 'chest', 'neck', 'head'], ['chest', 'shR', 'elR', 'wrR'], ['chest', 'shL', 'elL', 'wrL'], ['pelvis', 'hipL', 'knL', 'ankL'], ['pelvis', 'hipR', 'knR', 'ankR']],
  feet: ['ankL', 'ankR'], stride: 0.9,
  hand: 'wrR', eye: ['head', [0.038, 0.118, 0.12]],
  annotate: true,
  rig: walker(1.22, 0.6, 0.58, 0.13),
};

// ---------------------------------------------------------------- the Hatcher
// A shading study. The maker drew the mass of the shoulders and back again and again, toning them
// down until the paper was nearly black, and gave up on the legs. It walks on its knuckles, and the
// loose hatching it was shaded with stands up off its back in bundles that it pulls off and throws.

export const HATCHER = {
  kind: 'hatcher', scale: 0.86, height: 1.75, hp: 1.5,
  paper: '#e2d6bd', accent: '#a86a3a', tone: 0.3,
  joints: [
    { n: 'pelvis', p: null, pos: [0, 0.64, 0], circle: 0.15, prims: [{ k: 'box', c: [0, 0, 0], s: [0.24, 0.17, 0.17], fin: 0.3 }] },
    { n: 'spine', p: 'pelvis', pos: [0, 0.09, 0], prims: [stroke([0, -0.05, -0.02], [0, 0.3, -0.02], 0.016, 0.02)] },
    { n: 'chest', p: 'spine', pos: [0, 0.3, 0], prims: [
      E([0, 0.2, 0], [0.27, 0.31, 0.21], 1),
      E([0, 0.36, -0.12], [0.2, 0.2, 0.12], 1),                                // the hump of the back
      E([0.02, 0.3, -0.21], [0.09, 0.07, 0.03], 1, { acc: 1 }),               // a thumb-smudge of ochre
    ] },
    { n: 'neck', p: 'chest', pos: [0, 0.4, 0.14], prims: [L([0, 0, 0], [0, 0.08, 0.06], 0.05, 0.04, 0, [0.6, 0.3])] },
    { n: 'head', p: 'neck', pos: [0, 0.07, 0.07], prims: [
      { k: 'head', c: [0, 0.08, 0.05], r: [0.1, 0.105, 0.118], fin: [0.4, 1.2] },
      E([0.035, 0.08, 0.16], [0.03, 0.014, 0.012], 1, { acc: 2 }),
      E([0.042, 0.085, 0.169], [0.007, 0.006, 0.004], 1, { acc: 3 }),
    ] },
    ...['L', 'R'].flatMap((side) => { const s = side === 'L' ? 1 : -1; return [
      { n: 'sh' + side, p: 'chest', pos: [s * 0.31, 0.34, 0.03], circle: 0.1, prims: [L([0, 0, 0], [0, -0.6, 0], 0.085, 0.058, 0.34, 1)] },
      { n: 'el' + side, p: 'sh' + side, pos: [0, -0.6, 0], circle: 0.07, prims: [L([0, 0, 0], [0, -0.6, 0], 0.062, 0.046, 0.25, 1)] },
      { n: 'wr' + side, p: 'el' + side, pos: [0, -0.6, 0], prims: [
        E([0, -0.06, 0.01], [0.065, 0.055, 0.072], 1),
        L([s * -0.035, -0.08, 0.06], [s * -0.04, -0.1, 0.12], 0.018, 0.012, 0, 0.8),
        L([0, -0.085, 0.07], [0, -0.105, 0.13], 0.018, 0.012, 0, 0.8),
        L([s * 0.035, -0.08, 0.06], [s * 0.04, -0.1, 0.12], 0.018, 0.012, 0, 0.8),
      ] },
      { n: 'hip' + side, p: 'pelvis', pos: [s * 0.11, -0.06, 0], circle: 0.07, prims: [L([0, 0, 0], [0, -0.32, 0], 0.07, 0.05, 0.2, [0.45, 0])] },
      { n: 'kn' + side, p: 'hip' + side, pos: [0, -0.32, 0], prims: [L([0, 0, 0], [0, -0.28, 0], 0.048, 0.03, 0.1, 0), stroke([0, 0, 0], [0, -0.28, 0], 0.011, 0.012)] },
      { n: 'ank' + side, p: 'kn' + side, pos: [0, -0.28, 0], prims: [L([0, -0.02, -0.02], [0, -0.04, 0.12], 0.03, 0.016, 0, 0), stroke([0, -0.02, -0.03], [0, -0.03, 0.12], 0.013, 0.009)] },
    ]; }),
  ],
  action: [['head', [0, 0.16, 0.04]], ['neck', [0, 0.04, 0.03]], ['chest', [0, 0.42, -0.1]], ['chest', [0, 0.05, -0.05]], ['pelvis', [0, 0, -0.04]]],
  girdles: [['chest', [-0.52, 0.35, 0.03], [0.52, 0.33, 0.03]]],
  chains: [['pelvis', 'chest', 'neck', 'head'], ['chest', 'shR', 'elR', 'wrR'], ['chest', 'shL', 'elL', 'wrL'], ['pelvis', 'hipL', 'knL', 'ankL'], ['pelvis', 'hipR', 'knR', 'ankR']],
  feet: ['wrL', 'wrR'], stride: 0.75,
  hand: 'wrR', eye: ['head', [0.03, 0.07, 0.15]],
  // the bundles of loose hatching on its back: anchor and lean, in chest space
  quills: Array.from({ length: 6 }, (_, i) => {
    const u = i / 5 - 0.5;
    return { at: [u * 0.36, 0.46 - Math.abs(u) * 0.14, -0.22 + Math.abs(u) * 0.06], dir: [u * 1.1, 0.8, -0.5], len: 0.62 - Math.abs(u) * 0.16 };
  }),
  annotate: false,
  // it stands on four: both knuckles, then both stubs
  rig: { pelvis: [0, 0.64, 0], near: 0.2, per: 0.16, reach: 0.5, swing: 0.26, lift: 0.14, give: 0.8, arms: 0.5,
    limbs: [
      { g: 0, pair: true, arm: 2, up: 'shL', lo: 'elL', end: 'wrL', l1: 0.6, l2: 0.6, x: 0.42, z: 0.62, ankle: 0.12, c: -1, rest: -0.1 },
      { g: 0, pair: true, arm: 1, up: 'shR', lo: 'elR', end: 'wrR', l1: 0.6, l2: 0.6, x: -0.42, z: 0.7, ankle: 0.12, c: -1, rest: -0.1 },
      { g: 1, pair: true, up: 'hipL', lo: 'knL', end: 'ankL', l1: 0.32, l2: 0.28, x: 0.16, z: -0.08, ankle: 0.045, c: 3, out: 0.2 },
      { g: 1, pair: true, up: 'hipR', lo: 'knR', end: 'ankR', l1: 0.32, l2: 0.28, x: -0.16, z: -0.12, ankle: 0.045, c: 6, out: -0.2 },
    ] },
};

// ---------------------------------------------------------------- the Gesture
// A thirty-second gesture drawing: the maker caught a figure in motion and never went back to it. It is
// almost all line of action and construction, light and quick, nothing worked except the reaching hand
// and a thumb-print of a head. It does not measure him; it does not need to. It darts.

export const GESTURE = {
  kind: 'gesture', scale: 0.86, height: 2.2, hp: 1,
  paper: '#f3ead6', accent: '#c96b45', tone: 0,
  tempo: { run: 1.9, wind: 1.45, lunge: 1.35, measure: false, retreat: 0.9 },
  joints: [
    { n: 'pelvis', p: null, pos: [0, 1.04, 0], circle: 0.16, prims: [{ k: 'box', c: [0, 0, 0], s: [0.24, 0.15, 0.15], fin: 0.45 }] },
    { n: 'spine', p: 'pelvis', pos: [0, 0.1, 0], prims: [stroke([0, -0.06, -0.01], [0, 0.34, 0.02], 0.011, 0.014)] },
    { n: 'chest', p: 'spine', pos: [0, 0.32, 0], prims: [
      E([0, 0.14, 0], [0.13, 0.2, 0.1], [0.45, 0.85], { finAxis: 1, finRange: [-0.06, 0.08] }),
      E([-0.04, 0.16, 0.08], [0.04, 0.05, 0.025], 1, { acc: 1 }),
    ] },
    { n: 'neck', p: 'chest', pos: [0, 0.32, 0.03], prims: [L([0, 0, 0], [0, 0.14, 0.05], 0.026, 0.022, 0, 0.5)] },
    { n: 'head', p: 'neck', pos: [0, 0.15, 0.06], circle: 0, prims: [
      { k: 'head', c: [0, 0.1, 0], r: [0.085, 0.1, 0.098], fin: [0.5, 1] },
      E([0.03, 0.1, 0.088], [0.024, 0.011, 0.01], 1, { acc: 2 }),
      E([0.037, 0.104, 0.096], [0.005, 0.0045, 0.003], 1, { acc: 3 }),
    ] },
    // the reaching arm: the one part caught properly
    { n: 'shR', p: 'chest', pos: [-0.19, 0.26, 0], circle: 0.06, prims: [L([0, 0, 0], [0, -0.5, 0], 0.042, 0.032, 0.25, [0.8, 1])] },
    { n: 'elR', p: 'shR', pos: [0, -0.5, 0], circle: 0.045, prims: [L([0, 0, 0], [0, -0.48, 0], 0.033, 0.022, 0.2, 1)] },
    { n: 'wrR', p: 'elR', pos: [0, -0.48, 0], prims: [E([0, -0.055, 0.004], [0.04, 0.058, 0.016], 1), ...fingers(-1, 0.22, 0.5)] },
    // the other arm: a single flung stroke
    { n: 'shL', p: 'chest', pos: [0.19, 0.26, 0], circle: 0.06, prims: [L([0, 0, 0], [0, -0.5, 0], 0.04, 0.03, 0.15, [0.6, 0.3])] },
    { n: 'elL', p: 'shL', pos: [0, -0.5, 0], circle: 0.045, prims: [L([0, 0, 0], [0, -0.46, 0], 0.03, 0.02, 0.1, [0.3, 0]), stroke([0, 0, 0], [0, -0.5, 0], 0.009, 0.005)] },
    { n: 'wrL', p: 'elL', pos: [0, -0.46, 0], prims: [E([0, -0.06, 0], [0.038, 0.065, 0.016], 0)] },
    ...['L', 'R'].flatMap((side) => { const s = side === 'L' ? 1 : -1; return [
      { n: 'hip' + side, p: 'pelvis', pos: [s * 0.085, -0.06, 0], circle: 0.07, prims: [L([0, 0, 0], [0, -0.5, 0], 0.056, 0.038, 0.2, [0.7, 0.45])] },
      { n: 'kn' + side, p: 'hip' + side, pos: [0, -0.5, 0], circle: 0.05, prims: [L([0, 0, 0], [0, -0.48, 0], 0.038, 0.024, 0.15, [0.8, 0.1]), stroke([0, -0.14, 0], [0, -0.48, 0], 0.007, 0.011)] },
      { n: 'ank' + side, p: 'kn' + side, pos: [0, -0.48, 0], prims: [L([0, -0.02, -0.025], [0, -0.04, 0.14], 0.028, 0.014, 0, 0), stroke([0, -0.02, -0.03], [0, -0.03, 0.15], 0.012, 0.007)] },
    ]; }),
  ],
  // the line of action is the drawing: long, curved, from crown to the trailing foot
  action: [['head', [0, 0.26, 0.04]], ['neck', [0, 0.06, 0.03]], ['chest', [0, 0.18, 0.05]], ['spine', [0, 0, 0.02]], ['pelvis', [0, -0.04, -0.02]], ['knL', [0, -0.2, -0.02]], ['ankL', [0, -0.05, 0]]],
  girdles: [['chest', [-0.42, 0.27, 0], [0.42, 0.25, 0]], ['pelvis', [-0.3, -0.02, 0], [0.3, -0.04, 0]]],
  chains: [['pelvis', 'chest', 'neck', 'head'], ['chest', 'shR', 'elR', 'wrR'], ['chest', 'shL', 'elL', 'wrL'], ['pelvis', 'hipL', 'knL', 'ankL'], ['pelvis', 'hipR', 'knR', 'ankR']],
  feet: ['ankL', 'ankR'], stride: 1.05,
  hand: 'wrR', eye: ['head', [0.03, 0.1, 0.1]],
  annotate: false,
  rig: walker(1.04, 0.5, 0.48, 0.1, { reach: 0.52, swing: 0.24, lift: 0.2, give: 1.15 }),
};

// ---------------------------------------------------------------- the Sitter
// A life drawing: Ochre drew Gault standing on the model's stand, twice the size of life, "to show how
// a person stands, so whoever comes next will know". The same body as a Scrawl (the hand worked, the rest
// blocked in), only larger, and it has been holding still for a very long time.

export const SITTER = { ...SCRAWL, kind: 'sitter', scale: 1.5, hp: 18, paper: '#f1e6cd', accent: '#b4532f', tone: 0.04 };

// ---------------------------------------------------------------- the Overdrawn
// A figure study the maker went back to again and again, in the same place on the sheet, and never chose
// between: every line of it is there four or five times over, the paper gone grey with it. The same body as a
// Scrawl, a head taller and heavier in the shoulder. It is the most there of them, so it is the hardest to
// move: it waits longer before it strikes, and strikes harder (overdrawn.js).

export const OVERDRAWN = {
  ...SCRAWL, kind: 'overdrawn', scale: 1.12, hp: 9, paper: '#e3d8c2', accent: '#a9482a', tone: 0.12,
  tempo: { run: 0.85, wind: 0.75, lunge: 0.9, measure: true, retreat: 0, held: 0.35, reach: true, rule: true, dmg: 16, heavy: true, ruleCd: 7, reachCd: 5, hw: 4.2 },
};

export const PLANS = { scrawl: SCRAWL, hatcher: HATCHER, gesture: GESTURE, sitter: SITTER, overdrawn: OVERDRAWN };
