// ---------------------------------------------------------------- everyone else's manner: how they stand, listen, talk and fidget
// What 37b does for Tender, for the rest of the cast. castPose (08d) says when a figure is only standing about; from there this
// decides what the hands, the head and the shoulders do. A person is a row in CM_ROW: how they hold themselves, how their hands
// talk, what they do when nobody's looking.
//   Hands are placed, not angled: a pose says where each hand is (metres, in front of the chest: x to their left, y up, z out),
//   and a two-bone solve finds the arm. So the same pose fits a thin engineer and a captain with a stomach, and never sinks in.
//   listening   the head goes to whoever's speaking, the body a little after it, the eyes with them (53)
//   speaking    they face who they're talking to and the hands keep the beat, each in their own way
//   otherwise   the way they stand, and now and then one of their habits
const CM = { p: null, calm: 0, t: -1, who: '', at: null, prev: null }; // p: the pose castPose just made for somebody standing still
const cmT = () => G.t; // the clock, for the rig, where G is something else
const cmTag = (p, calm) => { CM.p = p; CM.calm = calm; return p; };
// ---- the arm. Hand at T (chest space), elbow toward P. Writes the shoulder's and the elbow's turns into a and f
const _ca = new THREE.Vector3(), _cb1 = new THREE.Vector3(), _cc = new THREE.Vector3(), _cd = new THREE.Vector3(), _ce = new THREE.Vector3(), _cf = new THREE.Vector3(), _cM = new THREE.Matrix4(), _cN = new THREE.Matrix4(), _cE = new THREE.Euler();
function cmArm(side, sx, T, P, a, f) { const U = FIG.upper, F = FIG.fore + .03; _ca.set(T[0] - side * sx, T[1] - FIG.shY, T[2]); let d = _ca.length(); const mx = (U + F) * .985, mn = .12; if (d > mx) { _ca.multiplyScalar(mx / d); d = mx; } else if (d < mn) { _ca.multiplyScalar(mn / (d || 1)); d = mn; }
  const fl = Math.PI - Math.acos(clamp((U * U + F * F - d * d) / (2 * U * F), -1, 1)); _ca.normalize(); // the hand's way
  _cb1.set(side * P[0], P[1], P[2]).addScaledVector(_ca, -_ca.dot(_cb1)); if (_cb1.lengthSq() < 1e-5) _cb1.set(0, 0, -1).addScaledVector(_ca, _ca.z); _cb1.normalize(); _cc.crossVectors(_ca, _cb1); // the elbow's, and across
  _cd.set(0, -U - F * Math.cos(fl), F * Math.sin(fl)).normalize(); _ce.set(0, -1, 0).addScaledVector(_cd, _cd.y); if (_ce.lengthSq() < 1e-6) _ce.set(0, 0, -1); _ce.normalize(); _cf.crossVectors(_cd, _ce);
  _cM.makeBasis(_ca, _cb1, _cc); _cN.makeBasis(_cd, _ce, _cf).transpose(); _cM.multiply(_cN); _cE.setFromRotationMatrix(_cM, 'XYZ'); a[0] = _cE.x; a[1] = _cE.y; a[2] = _cE.z; f[0] = -fl; f[1] = f[2] = 0; }
// ---- poses: L and R where the hands are; pl, pr where the elbows point (out, up, forward); gl, gr the grip (curl, spread, thumb);
// wl, wr the wrist; hd, sp added to head and spine. Left out: hanging, loose
const CM_EL = [.5, -1, -.45], CM_G = [.36, .1, .45], CM_W = [.1, 0, .05], CM_0 = [0, 0, 0];
const CM_HOLD = {
  hang: { L: [.2, -.17, .035], R: [-.2, -.17, .035] },
  heavy: { L: [.235, -.16, .05], R: [-.235, -.16, .05], gl: [.6, .1, .5], gr: [.6, .1, .5] }, // arms that don't quite reach the sides
  stiff: { L: [.185, -.185, .0], R: [-.185, -.185, .0], gl: [.12, .02, .2], gr: [.12, .02, .2] },
  clasp: { L: [.022, -.115, .15], R: [-.02, -.1, .165], pl: [1, -.6, -.4], pr: [1, -.6, -.4], gl: [.55, .1, .5], gr: [.5, .1, .5], wl: [0, 0, -.35], wr: [0, 0, .35] },
  breast: { L: [.028, .02, .16], R: [-.028, .035, .172], pl: [1, -.7, -.3], pr: [1, -.7, -.3], gl: [.4, .1, .5], gr: [.4, .1, .5], wl: [0, 0, -.5], wr: [0, 0, .5] },
  steeple: { L: [.022, .03, .19], R: [-.022, .03, .19], pl: [1, -.6, -.2], pr: [1, -.6, -.2], gl: [.12, .35, .1], gr: [.12, .35, .1], wl: [-.35, 1.45, 0], wr: [-.35, -1.45, 0] },
  back: { L: [.05, -.12, -.135], R: [-.045, -.1, -.15], pl: [1, -.4, -.5], pr: [1, -.4, -.5], gl: [.6, .1, .5], gr: [.6, .1, .5], sp: [-.03, 0, 0] },
  fold: { L: [-.1, .055, .135], R: [.085, .08, .16], pl: [.9, -1, .1], pr: [.9, -1, .1], gl: [.5, .1, .4], gr: [.45, .1, .4], sp: [-.03, 0, .03] },
  hips: { L: [.175, -.115, .035], R: [-.175, -.115, .035], pl: [1, .1, -.5], pr: [1, .1, -.5], gl: [.7, .1, .2], gr: [.7, .1, .2], wl: [.2, 0, .5], wr: [.2, 0, -.5], sp: [-.04, 0, 0] },
  hip1: { L: [.175, -.115, .035], R: [-.2, -.17, .03], pl: [1, .1, -.5], gl: [.7, .1, .2], wl: [.2, 0, .5], sp: [-.02, 0, .04] },
  belt: { L: [.095, -.1, .135], R: [-.095, -.1, .135], pl: [1, -.4, -.6], pr: [1, -.4, -.6], gl: [.65, .1, .05], gr: [.65, .1, .05] }, // thumbs in it
  lapel: { L: [.05, -.12, -.135], R: [-.082, .09, .15], pl: [1, -.4, -.5], pr: [.7, -1, -.1], gl: [.6, .1, .5], gr: [.8, .1, .6], sp: [-.03, 0, 0] }, // one hand on it, the other behind him
  elbow: { L: [-.09, -.02, .14], R: [-.19, -.165, .05], pl: [.8, -1, .1], gl: [.6, .1, .5], sp: [.03, 0, -.03] }, // holding their own arm
  pockets: { L: [.165, -.15, .075], R: [-.165, -.15, .075], pl: [.9, -.6, -.8], pr: [.9, -.6, -.8], gl: [.8, 0, .6], gr: [.8, 0, .6], sp: [.03, 0, 0] },
  ledger: { L: [.075, -.03, .15], R: [-.03, -.02, .18], pl: [.8, -1, -.2], pr: [.9, -.8, -.2], gl: [.75, .1, .7], gr: [.35, .1, .4], wr: [0, 0, .4] },
  fly: { L: [.13, .0, .27], R: [-.13, .0, .27], pl: [.6, -1, -.2], pr: [.6, -1, -.2], gl: [.8, .1, .7], gr: [.8, .1, .7], hd: [.04, 0, 0], sp: [.08, 0, 0] },
  kettle: { L: [.19, -.15, .06], R: [-.08, .02, .25], pr: [.8, -.8, -.2], gr: [.85, .1, .8], hd: [.24, 0, 0], sp: [.06, 0, 0] },
  cam: { L: [.05, -.02, .17], R: [-.17, .3, .13], pr: [.8, -1, .1], gl: [.5, .1, .4], gr: [.7, .2, .7], wr: [-.9, 0, 0], hd: [0, -.1, -.05] }, // something held up to look through
  sit: { L: [.09, -.155, .27], R: [-.02, -.13, .23], pl: [1, -.5, -.6], pr: [1, -.6, -.5], gl: [.45, .15, .4], gr: [.55, .1, .6], wl: [.1, 0, -.2], wr: [0, 0, .4], sp: [.05, 0, 0] },
  lie: { L: [.05, .0, .13], R: [-.04, -.05, .14], pl: [1, -.4, -.4], pr: [1, -.4, -.4], gl: [.3, .1, .3], gr: [.3, .1, .3] },
  read: { L: [.075, .07, .2], R: [-.075, .07, .2], pl: [.6, -1, -.2], pr: [.6, -1, -.2], gl: [.6, .1, .7], gr: [.6, .1, .7], wl: [-.3, 0, 0], wr: [-.3, 0, 0], hd: [.34, 0, 0], sp: [.06, 0, 0] },
};
// ---- habits. (t, k 0..1, w the envelope) => the same shape, over the way they stand. face: needs a bare head
const cmS = (k, a, b) => { const u = clamp((k - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const CM_FID = {
  cuffs: [4.2, t => { const s = Math.sin(t * 7) * .012, o = Math.sin(t * .8) > 0; return o ? { L: [.05, -.03, .185], R: [.0 + s, -.005 + s, .2], pl: [.9, -.8, -.2], pr: [.9, -.8, -.2], gl: [.4, .1, .3], gr: [.7, .1, .8], hd: [.24, .06, 0] } : { L: [0 + s, -.005 + s, .2], R: [-.05, -.03, .185], pl: [.9, -.8, -.2], pr: [.9, -.8, -.2], gl: [.7, .1, .8], gr: [.4, .1, .3], hd: [.24, -.06, 0] }; }], // one, then the other, then the first again
  brim: [2.4, (t, k) => ({ R: [-.03, .52 + .012 * Math.sin(k * 14), .15], pr: [1, -.3, .3], gr: [.6, .1, .7], hd: [-.05 + .1 * cmS(k, .3, .6), 0, 0] })],
  pat: [3, (t, k) => ({ L: [.12, -.06 + .02 * Math.sin(t * 9), .15], R: [-.1, .1 + .02 * Math.cos(t * 9), .16], pl: [1, -.6, -.4], pr: [.9, -.8, 0], gl: [.15, .1, .2], gr: [.15, .1, .2], hd: [.26, .16 * Math.sin(k * 6), 0] })], // the pocket it isn't in
  over: [3.4, (t, k) => { const s = Math.sin(k * Math.PI); return { hd: [-.02, -1.05 * s, 0], sp: [0, -.3 * s, 0] }; }], // who's behind me
  braid: [3.4, t => ({ L: [.09, .24 + .012 * Math.sin(t * 5), .06], pl: [.9, -.9, .2], gl: [.8, .1, .8], hd: [.08, .22, .1] })],
  nose: [1.7, t => ({ R: [-.01, .42, .118], pr: [.9, -.6, .3], gr: [.8, .1, .6], hd: [.06, .1 * Math.sin(t * 8), 0] })],
  neck: [3, t => ({ R: [-.045, .345, -.075 + .012 * Math.sin(t * 4)], pr: [.9, .5, .4], gr: [.45, .1, .4], hd: [.24, .12 + .05 * Math.sin(t * 4), .1], sp: [.03, 0, 0] })],
  crack: [2.6, (t, k) => ({ hd: [.04, 0, .42 * Math.sin(k * Math.PI * 2)], sp: [0, 0, -.05 * Math.sin(k * Math.PI * 2)] })],
  roll: [2.6, (t, k) => { const s = Math.sin(k * Math.PI * 2); return { R: [-.24, -.13 + .03 * s, .05 - .05 * Math.cos(k * Math.PI * 2)], gr: [.7, .1, .6], hd: [0, .15 * s, .1 * s], sp: [-.02, .1 * s, 0] }; }],
  fists: [2.8, t => ({ L: [.045, -.01, .19], R: [-.04 + .008 * Math.sin(t * 9), .0, .205], pl: [1, -.6, -.2], pr: [1, -.6, -.2], gl: [.95, .1, .9], gr: [.5, .1, .5], hd: [.2, 0, 0] })], // knuckles
  skull: [2.4, t => ({ R: [-.05, .56, .02 + .03 * Math.sin(t * 5)], pr: [1, -.2, .5], gr: [.12, .15, .2], hd: [.22, 0, -.06] })], // a palm over the stubble
  specs: [2, (t, k) => ({ R: [-.02, .455, .138], pr: [.9, -.7, .3], gr: [.55, .1, .6], hd: [.1 - .12 * cmS(k, .4, .7), 0, 0] })], // pushed up; they'll slide down again
  peer: [3, (t, k) => ({ hd: [.26, .25 * Math.sin(k * 4), 0], sp: [.05, 0, 0] })], // over the top of them
  hipache: [3.4, t => ({ R: [-.165, -.13 + .012 * Math.sin(t * 5), -.03], pr: [1, -.1, -.8], gr: [.25, .1, .3], sp: [-.05, 0, -.05], hd: [-.04, 0, .03] })],
  beard: [3.4, t => ({ R: [-.012, .335 - .016 * (.5 + .5 * Math.sin(t * 2.6)), .128], L: [-.075, .05, .15], pl: [.9, -1, .1], pr: [.8, -1, .2], gr: [.6, .1, .7], gl: [.5, .1, .4], hd: [.05, .12, .05] })],
  wrist: [2.2, (t, k) => ({ L: [.03, .06, .2], pl: [1, -.6, 0], gl: [.6, .1, .5], wl: [.1, .5, 0], hd: [.3, .12, 0] })], // the time, on the wrist
  hem: [2, (t, k) => { const d = .025 * cmS(k, .3, .6); return { L: [.11, -.12 - d, .13], R: [-.11, -.12 - d, .13], pl: [1, -.5, -.6], pr: [1, -.5, -.6], gl: [.8, .1, .8], gr: [.8, .1, .8], hd: [-.05, 0, 0], sp: [-.04, 0, 0] }; }], // tunic straight, chin up
  ear: [2.4, t => ({ R: [-.095, .46 + .006 * Math.sin(t * 9), .0], pr: [1, -.4, .2], gr: [.75, .1, .8], hd: [.06, -.14, -.08] })],
  throat: [2.6, t => ({ R: [-.015, .22, .15], pr: [.9, -.9, .1], gr: [.7, .1, .8], hd: [.16, .08, 0] })], // what's on the chain
  chest: [2.6, t => ({ R: [-.02, .1, .165], pr: [.9, -.9, .1], gr: [.7, .1, .8], hd: [.2, .02, 0] })],
  sleeve: [2.6, t => ({ L: [.045, .0, .19], R: [.03 - .03 * Math.sin(t * 5), .03, .2], pl: [.9, -.8, -.2], pr: [.9, -.7, 0], gl: [.3, .1, .3], gr: [.1, .05, .1], hd: [.2, .12, 0] })], // brushed off, whatever it was
  coif: [2.6, t => ({ R: [-.1, .56 + .008 * Math.sin(t * 7), .0], pr: [1, -.1, .2], gr: [.25, .1, .3], hd: [-.03, -.1, -.05] })],
  brow: [2.4, (t, k) => ({ R: [-.05 + .08 * k, .53, .115], pr: [1, -.4, .4], gr: [.4, .1, .5], hd: [.05, 0, 0] })],
  eyes: [2.8, t => ({ R: [-.005, .47, .125], pr: [.9, -.8, .4], gr: [.65, .1, .8], hd: [.24, 0, 0], sp: [.04, 0, 0] })],
  mop: [2.4, t => ({ R: [-.03, .57, .07 - .05 * Math.cos(t * 2.4)], pr: [1, .0, .5], gr: [.4, .3, .3], hd: [.1, 0, -.06] })], // hair out of the way
  drum: [3, t => ({ L: [.17, -.14 + .01 * Math.abs(Math.sin(t * 9)), .08], R: [-.17, -.14 + .01 * Math.abs(Math.cos(t * 9)), .08], gl: [.2, .1, .2], gr: [.2, .1, .2], hd: [.05 * Math.sin(t * 4.5), 0, .05 * Math.sin(t * 2.25)] })], // a tune only he can hear
  collar: [2.4, (t, k) => ({ L: [.065, .24, .12], R: [-.065, .24, .12], pl: [1, -.7, .2], pr: [1, -.7, .2], gl: [.8, .1, .8], gr: [.8, .1, .8], hd: [-.04, .1 * Math.sin(k * 6), 0] })],
  look: [3.6, (t, k) => { const s = Math.sin(k * Math.PI * 2); return { hd: [-.05, .75 * s, 0], sp: [0, .16 * s, 0] }; }],
  shift: [3.6, (t, k) => { const s = Math.sin(k * Math.PI); return { sp: [0, 0, .07 * s], hd: [0, .1 * s, -.06 * s] }; }],
  sigh: [3, (t, k) => { const s = Math.sin(k * Math.PI); return { sp: [-.06 * cmS(k, 0, .35) + .1 * cmS(k, .4, .75) * (1 - cmS(k, .85, 1)), 0, 0], hd: [.18 * cmS(k, .4, .7) * (1 - cmS(k, .85, 1)), 0, 0] }; }],
};
const CM_BARE = { brim: 1, nose: 1, neck: 1, skull: 1, specs: 1, beard: 1, ear: 1, coif: 1, brow: 1, eyes: 1, mop: 1, braid: 1, throat: 1 };
// ---- how the hands talk. (t, b the beat -1..1, u a slower one, A how worked up) => where they go
const CM_TALK = {
  grand: (t, b, u, A) => ({ L: [.17 + .05 * u, .02 + .05 * b * A, .2 + .03 * b], R: [-.17 - .05 * u, .03 - .04 * b * A, .2 - .03 * b], pl: [.7, -1, -.3], pr: [.7, -1, -.3], gl: [.12, .4, .15], gr: [.12, .4, .15], wl: [-.2, 1.7 + .3 * u, .1], wr: [-.2, -1.7 - .3 * u, -.1], hd: [.03 * b, 0, .05 * u] }),
  small: (t, b, u, A) => ({ R: [-.11 - .03 * u, -.02 + .035 * b * A, .19], pr: [.7, -1, -.3], gr: [.25, .25, .2], wr: [-.15, -1.3, 0], hd: [.03 * Math.max(0, b), 0, 0] }),
  chop: (t, b, u, A) => ({ R: [-.07, .05 + .07 * b * A, .22], pr: [.8, -1, -.2], gr: [.08, .05, .1], wr: [-.05, -1.4, .1], hd: [.07 * Math.max(0, -b) * A, 0, 0], sp: [.05, .06 * b, 0] }),
  point: (t, b, u, A) => ({ R: [-.09 + .03 * u, .1 + .03 * b * A, .215], pr: [.8, -1, -.2], gr: [.6, .1, .7], wr: [-.4, 0, .05], hd: [.06 + .03 * b, 0, .05 * u], sp: [.03, 0, 0] }), // a lesson, one point at a time
  nod: (t, b, u, A) => ({ hd: [.07 * Math.max(0, b) * A, 0, .04 * u], sp: [.02 * b, 0, 0] }),
  shrug: (t, b, u, A) => { const s = Math.max(0, u - .3) * 1.4; return { L: [.21, -.13 + .06 * s, .1 + .05 * s], R: [-.21, -.13 + .06 * s, .1 + .05 * s], gl: [.3 - .2 * s, .2, .2], gr: [.3 - .2 * s, .2, .2], wl: [-.1, 1.9 * s, 0], wr: [-.1, -1.9 * s, 0], hd: [.05 * Math.max(0, b), 0, .1 * s] }; },
  quick: (t, b, u, A) => ({ L: [.11, .03 + .05 * b * A, .2], R: [-.11, .03 - .05 * b * A, .2], pl: [.8, -1, -.3], pr: [.8, -1, -.3], gl: [.2, .3, .2], gr: [.2, .3, .2], wl: [0, 1.3, 0], wr: [0, -1.3, 0], hd: [.05 * b, .04 * u, 0] }),
  flick: (t, b, u, A) => ({ R: [-.13 - .03 * Math.max(0, b), .08 + .02 * u, .18], pr: [.9, -.9, -.2], gr: [.3, .3, .1], wr: [-.5 + .5 * Math.max(0, b) * A, 0, -.3], hd: [-.04, .05 * u, .05 * u] }),
  wring: (t, b, u, A) => ({ L: [.018, -.04, .175], R: [-.018 + .012 * b, -.03 + .008 * u, .185], pl: [1, -.7, -.3], pr: [1, -.7, -.3], gl: [.7, .1, .6], gr: [.6, .1, .6], hd: [.08, 0, .04 * u] }),
  open: (t, b, u, A) => ({ R: [-.13 - .04 * u, .0 + .03 * b, .22], pr: [.7, -1, -.3], gr: [.08, .3, .1], wr: [-.2, -2.1, 0], hd: [.03 * b, 0, .07], sp: [.03, 0, 0] }), // the warm one: a palm, offered
};
// ---- the rows. hold: how they stand (the first most of all) · say: how they talk · fid: habits · tilt: head to one side listening
// · f: how much further out the front of them is than Tender's · gait: changes to their row in CAST
const CM_ROW = {
  SEALER: { hold: ['clasp', 'pockets'], say: 'grand', fid: ['cuffs', 'cuffs', 'cuffs', 'brim', 'pat', 'over', 'sigh'], tilt: -.06, f: .028 },
  NOOR: { hold: ['fold', 'hip1', 'fold'], say: 'chop', fid: ['braid', 'nose', 'look', 'shift', 'crack'], tilt: .1, f: .012 },
  RUSLAN: { hold: ['heavy', 'fold', 'belt'], say: 'shrug', fid: ['crack', 'roll', 'fists', 'skull', 'look'], tilt: 0, f: .03 },
  MIRIAM: { hold: ['clasp', 'hip1'], say: 'point', fid: ['specs', 'specs', 'peer', 'hipache', 'hipache', 'look'], tilt: .09, f: .03 },
  IDRIS: { hold: ['back', 'fold'], say: 'small', fid: ['beard', 'wrist', 'hem', 'look'], tilt: .05, f: .01 },
  RUTH: { hold: ['clasp', 'back'], say: 'small', fid: ['chest', 'sleeve', 'look'], tilt: 0, f: .02, gait: { step: [.28, .15], sway: .5, stoop: -.03, toe: .06 } },
  QUILL: { hold: ['stiff'], say: 'quick', fid: ['ear', 'hem', 'look', 'over', 'shift'], tilt: 0, f: 0 },
  LEDGER: { hold: ['belt', 'back'], say: 'nod', fid: ['beard', 'look', 'roll', 'sigh'], tilt: 0, f: .03 },
  HALA: { hold: ['hips', 'hip1'], say: 'grand', fid: ['braid', 'drum', 'look', 'nose'], tilt: .1, f: .02, rest: 'smile' },
  TOBIAS: { hold: ['lapel', 'back'], say: 'open', fid: ['beard', 'chest', 'look'], tilt: .1, f: .03, gait: { step: [.29, .15], sway: .8, stoop: .05, toe: .14, swing: .5 } },
  MARGUERITE: { hold: ['breast'], say: 'flick', fid: ['coif', 'sleeve', 'look', 'throat'], tilt: -.08, f: .02, gait: { step: [.24, .12], sway: .4, stoop: .02, swing: .25, bounce: .3 } },
  OKAFOR: { hold: ['steeple', 'back'], say: 'point', fid: ['specs', 'sleeve', 'wrist'], tilt: 0, f: .025 },
  GAUGE: { hold: ['hips', 'fold'], say: 'chop', fid: ['brow', 'look', 'neck', 'sigh'], tilt: .05, f: .025 },
  STEWARD: { hold: ['clasp', 'breast'], say: 'small', fid: ['chest', 'eyes', 'wrist', 'sigh'], tilt: .04, f: .03 },
  WINDER: { hold: ['clasp', 'elbow'], say: 'small', fid: ['wrist', 'eyes', 'sigh', 'look'], tilt: 0, f: .03 },
  ANAND: { hold: ['elbow', 'pockets'], say: 'quick', fid: ['specs', 'mop', 'neck', 'over', 'eyes'], tilt: .07, f: .015 },
  SAMI: { hold: ['pockets', 'hip1'], say: 'grand', fid: ['mop', 'drum', 'drum', 'look', 'ear'], tilt: .1, f: .02, rest: 'smile', gait: { step: [.34, .17], sway: 1.3, bounce: 1.6, swing: 1.3 } },
  DERYA: { hold: ['fold', 'belt'], say: 'chop', fid: ['collar', 'crack', 'ear', 'look'], tilt: .08, f: .02, rest: 'wry' },
  YUSUF: { hold: ['belt', 'back'], say: 'grand', fid: ['beard', 'beard', 'look', 'roll'], tilt: 0, f: .06 },
  "QUILL'S MOTHER": { hold: ['clasp'], say: 'wring', fid: ['eyes', 'sleeve', 'sigh'], f: .02, rest: 'sad', down: .16 },
  "QUILL'S FATHER": { hold: ['elbow'], say: 'nod', fid: ['neck', 'sigh', 'sigh'], f: .02, rest: 'sad', down: .12 },
  FLETCHER: { hold: ['belt', 'heavy'], say: 'grand', fid: ['crack', 'fists', 'look'], f: .03 }, SANTOS: { hold: ['stiff', 'back'], say: 'quick', fid: ['ear', 'hem', 'look'], f: 0 },
  QUARTERMASTER: { hold: ['hips', 'belt'], say: 'point', fid: ['brow', 'pat', 'look', 'sigh'], f: .07 }, DOCKHAND: { hold: ['hips', 'heavy', 'fold'], say: 'shrug', fid: ['neck', 'nose', 'roll', 'look'], f: .02 },
  COURIER: { hold: ['stiff', 'hip1'], say: 'small', fid: ['wrist', 'over', 'look'], f: 0 }, FEEDS: { hold: ['hips', 'steeple'], say: 'grand', fid: ['mop', 'collar', 'wrist'], f: .01, rest: 'smile' },
  'OX COOK': { hold: ['hips', 'clasp'], say: 'open', fid: ['brow', 'look', 'nose'], f: .05 }, 'OX ENGINEER': { hold: ['fold', 'hips'], say: 'chop', fid: ['neck', 'eyes', 'brow'], f: .02 }, SERVER: { hold: ['back'], say: 'small', fid: ['look', 'hem'], f: 0 },
};
CM_ROW["QUILL'S"] = CM_ROW["QUILL'S FATHER"]; CM_ROW.HALIMA = CM_ROW.CASTELLANOS = CM_ROW.STEWARD;
// nobody in particular, by class: the Berthed keep their hands to themselves, the Rowed are always about to go in, a shift is long
const CM_CLS = { berthed: { hold: ['clasp', 'breast', 'back'], say: 'flick', fid: ['sleeve', 'look', 'throat', 'coif'], f: .03 }, rowed: { hold: ['back', 'clasp', 'hip1'], say: 'small', fid: ['wrist', 'hem', 'look'], f: .01 }, escort: { hold: ['back', 'stiff'], say: 'nod', fid: ['look', 'hem'], f: .01 },
  shift: { hold: ['hang', 'fold', 'pockets', 'hips', 'hip1', 'elbow'], say: 'shrug', fid: ['neck', 'sigh', 'look', 'shift', 'eyes', 'nose', 'crack'], f: .02 }, kid: { hold: ['back', 'hang'], say: 'quick', fid: ['drum', 'look', 'ear', 'over', 'nose'], f: 0 } };
CM_CLS.convict = { ...CM_CLS.shift, hold: ['heavy', 'fold', 'belt'], fid: ['fists', 'crack', 'roll', 'over'] };
for (const k in CM_ROW) if (CM_ROW[k].gait && !CAST[CAST_NAME[k]]) { CAST['p' + k] = Object.assign({}, CAST.civ, CM_ROW[k].gait); CAST_NAME[k] = 'p' + k; }
const cmRow = H => { const n = H.face && H.face.name; return n && (CM_ROW[H.who] || CM_ROW[n]) || (H.scale < .8 ? CM_CLS.kid : CM_CLS[H.cls] || CM_CLS.shift); };
// ---- who's talking, once a frame. at: somebody with x and z; prev: whoever was before them, which is who they're answering
function cmSpeaker() { if (CM.t === G.t) return CM; CM.t = G.t; const c = capCur, w = c && c.who && !c.who.endsWith('~') ? c.who.replace(/!$/, '') : ''; if (w !== CM.who) { if (CM.at) CM.prev = CM.at; CM.who = w; CM.at = null; }
  if (w === 'TENDER') CM.at = player; else if (w && !CM.at) { let bd = 12; for (const f of FACES) if (f.name === w && f.h.face === f && f.h.root.visible) { const p = f.h.root.position, d = Math.hypot(p.x - player.x, p.z - player.z); if (d < bd) { bd = d; CM.at = p; CM.h = f.h; } } } return CM; }
const _kT = { L: [0, 0, 0], R: [0, 0, 0], pl: [0, 0, 0], pr: [0, 0, 0], gl: [0, 0, 0], gr: [0, 0, 0], wl: [0, 0, 0], wr: [0, 0, 0], hd: [0, 0, 0], sp: [0, 0, 0] };
const CM_DEF = { L: CM_HOLD.hang.L, R: CM_HOLD.hang.R, pl: CM_EL, pr: CM_EL, gl: CM_G, gr: CM_G, wl: CM_W, wr: [.1, 0, -.05], hd: CM_0, sp: CM_0 }, CM_ONE = ['L', 'pl', 'gl', 'wl'], CM_TWO = ['R', 'pr', 'gr', 'wr'];
// a pose laid over what's there: a hand it doesn't mention is left where it was
function cmLay(q, w) { if (w <= 0) return; const T = _kT; for (const S of [CM_ONE, CM_TWO]) if (q[S[0]]) for (const k of S) _mix(T[k], q[k] || CM_DEF[k], w); for (const k of ['hd', 'sp']) if (q[k]) for (let i = 0; i < 3; i++) T[k][i] += q[k][i] * w; }
function castManner(H, tgt, dt, calm) { const r = H.root.position, cx = r.x - camera.position.x, cz = r.z - camera.position.z; if (cx * cx + cz * cz > 260 && H.busy !== 'sit' || G.zeroG) return; // from sixteen metres it's just somebody standing
  const M = H.mn || (H.mn = { t: 0, next: rnd(1, 6), fid: null, talk: 0, lis: 0, yaw: 0, hold: null, hw: 1, to: 0 }), R = cmRow(H), nm = H.face && H.face.name, sp = cmSpeaker(), ch = H.chat, self = ch ? ch.say : !!nm && sp.who === nm && (sp.h === H || !sp.h), t = G.t + (H.root.id % 17);
  const heard = ch ? !self : !self && sp.at && sp.at !== r && Math.hypot(sp.at.x - r.x, sp.at.z - r.z) < 7; let to = ch || (self ? (sp.prev && sp.prev !== r && Math.hypot(sp.prev.x - r.x, sp.prev.z - r.z) < 7 ? sp.prev : player) : heard ? sp.at : null); if (self && !ch && Math.hypot(player.x - r.x, player.z - r.z) > 9 && to === player) to = null;
  M.talk += ((self ? 1 : 0) - M.talk) * Math.min(1, dt * 5); M.lis += ((heard ? 1 : 0) - M.lis) * Math.min(1, dt * 3.4);
  if (!M.hold || (M.hw -= dt) < 0) { M.hold = M.hold && Math.random() < .5 ? R.hold[0] : R.hold[(Math.random() * R.hold.length) | 0]; if (!M.set) { M.set = 1; M.hold = R.hold[nm ? 0 : H.root.id % R.hold.length]; } M.hw = rnd(14, 34); }
  const armed = H.wk || H.arms || H.busyHands, busy = H.busy; // hands full: the head still listens
  if (!self && !heard && !busy && calm > .9) { M.next -= dt; if (!M.fid && M.next < 0) { let k = R.fid[(Math.random() * R.fid.length) | 0]; if (k === M.last) k = R.fid[(R.fid.indexOf(k) + 1) % R.fid.length]; if (!(H.helmet && CM_BARE[k]) && CM_FID[k]) { M.fid = k; M.t = 0; M.last = k; } M.next = rnd(3.5, 10); } }
  else if (M.fid) M.t = Math.max(M.t, CM_FID[M.fid][0] - .4); // cut short, gracefully
  const T = _kT; for (const k in T) { const d = CM_DEF[k]; T[k][0] = d[0]; T[k][1] = d[1]; T[k][2] = d[2]; }
  cmLay(CM_HOLD[busy && CM_HOLD[busy] ? busy : M.hold], 1);
  if (busy === 'fix' || busy === 'count') { const s = Math.sin(t * 4) * .03, d = busy === 'fix'; cmLay({ L: [.07, -.02, .22], R: [-.05 + s, .02 + s * (d ? 1 : .3), .26], pl: [.8, -1, -.2], pr: [.9, -.8, -.1], gl: [.7, .1, .7], gr: [.7, .1, .8], hd: [.3, .1 * Math.sin(t * .5), 0], sp: [d ? .34 : .16, 0, 0] }, 1); }
  if (M.fid) { const F = CM_FID[M.fid], L = F[0]; M.t += dt; const k = M.t / L; if (k >= 1) M.fid = null; else { const w = _ease(Math.min(1, k * L / .55) * Math.min(1, (1 - k) * L / .5)); cmLay(F[1](t, k), w); } }
  if (M.talk > .01) { const m = lineMoodNow(), A = m === 'shout' ? 1.7 : m === 'stern' ? 1.3 : m === 'sad' ? .5 : 1, b = Math.sin(t * (m === 'sad' ? 3.6 : 5.1)) * (.6 + .4 * Math.sin(t * 1.9)), u = Math.sin(t * 1.35), w = _ease(M.talk); cmLay((CM_TALK[R.say] || CM_TALK.small)(t, b, u, A), w);
    if (m === 'sad') T.hd[0] += .1 * w; else if (m === 'laugh') { T.sp[0] += (.02 * Math.sin(t * 22) - .04) * w; T.hd[0] -= .08 * w; } else if (m === 'shout') T.sp[0] += .09 * w; else if (m === 'wry') T.hd[2] += .07 * w; }
  // ---- eyes and head to whoever has the floor
  if ((M.sit = M.sit === undefined ? +(busy === 'sit') : damp(M.sit, busy === 'sit' ? 1 : 0, 3.2, dt)) > .01) { const w = _ease(M.sit), S = SIT_LEGS; tgt.crouch += (FIG.hip - .55 / H.scale - tgt.crouch) * w; H.cur.crouch = tgt.crouch; for (const k in S) { _mix(tgt[k], S[k], w); for (let i = 0; i < 3; i++) H.cur[k][i] = tgt[k][i]; } } // outlasted chairs
  if (R.down && !self && !heard) T.hd[0] += R.down;
  if (to) { M.to = clamp(angDiff(H.root.rotation.y, Math.atan2(to.x - r.x, to.z - r.z)), -1.45, 1.45); H.lookAt = H.lookAt || { x: 0, z: 0, t: 0 }; H.lookAt.x = to.x; H.lookAt.z = to.z; H.lookAt.t = G.t + .3; }
  const lw = _ease(Math.max(M.talk * .9, M.lis)) * calm; if (lw > .01) { const q = 1 - (busy ? .5 : 0); tgt.head[1] += (M.to * .62 - tgt.head[1]) * lw * q; tgt.spine[1] += M.to * .22 * lw * q; T.hd[2] += (R.tilt || 0) * M.lis; T.hd[0] += .03 * M.lis + (Math.sin(t * .9) > .93 ? .06 * Math.sin(t * 9) : 0) * M.lis; } // a nod, now and then: go on
  if (R.rest && H.restFace === undefined) H.restFace = CHF[R.rest];
  for (let i = 0; i < 3; i++) { tgt.head[i] += T.hd[i] * calm; tgt.spine[i] += T.sp[i] * calm; } tgt.neck[0] = tgt.head[0] * .35; tgt.neck[1] = tgt.head[1] * .35; tgt.neck[2] = tgt.head[2] * .3;
  if (armed) return; const f = R.f || 0, wd = H.wide || 1, sx = FIG.shX * wd;
  for (const [s, S, a, fo, g, w] of [[1, CM_ONE, 'lArm', 'lFore', 'lGrip', 'lWrist'], [-1, CM_TWO, 'rArm', 'rFore', 'rGrip', 'rWrist']]) { const q = T[S[0]]; _kH[0] = q[0] * (Math.abs(q[0]) > .12 ? wd : 1); _kH[1] = q[1]; _kH[2] = q[2] + (q[2] > .06 && q[1] < .2 ? f : q[2] < -.08 ? -f * .5 : 0); cmArm(s, sx, _kH, T[S[1]], _kA, _kF); _mix(tgt[a], _kA, calm); _mix(tgt[fo], _kF, calm); _mix(tgt[g], T[S[2]], calm); _mix(tgt[w], T[S[3]], calm); } }
const SIT_LEGS = { lLeg: [-1.53, .1, .1], rLeg: [-1.5, -.06, -.07], lKnee: [1.5, 0, 0], rKnee: [1.24, 0, 0], lAnkle: [.03, 0, 0], rAnkle: [.24, 0, 0], lToe: [0, 0, 0], rToe: [0, 0, 0] };
const _kH = [0, 0, 0], _kA = [0, 0, 0], _kF = [0, 0, 0], lineMoodNow = () => capCur ? lineMood(capCur) : 'calm';
// people a level stands somewhere and never touches again (LOOKERS, 42): they stand the way they stand. Anyone whose level poses them is left to it
function standAbout(h, dt) { if (!h.root.visible || G.zeroG || SP || h.own && !h.mine || !h.mine && h.pt !== undefined && G.t - h.pt < .3) return; const r = h.root.position; if (Math.hypot(r.x - camera.position.x, r.z - camera.position.z) > 18 && h.mine) return; h.mine = true; CM.by = true; h.pose(poseFor({ state: 'idle', t: G.t + r.x, phase: 0, speed: 0, since: 9, h }), 8, dt); CM.by = false; }
// from the console: castShow(h, 'stand') | 'fold' | 'fid:cuffs' | 'say:grand' puts somebody in a pose and holds it there to be looked at
window.castShow = (h, q, k = .5) => { const [a, b] = q.split(':'), row = cmRow(h), M = h.mn = { t: 0, next: 99, fid: null, talk: 0, lis: 0, yaw: 0, hold: b || a === 'stand' ? row.hold[0] : a, hw: 99, to: 0, set: 1 }; for (let i = 0; i < 3; i++) { if (a === 'fid') { M.fid = b; M.t = CM_FID[b][0] * k; } if (a === 'say') M.talk = 1; const p = poseFor({ state: 'idle', t: 1, phase: 0, speed: 0, h }), say = row.say; if (a === 'say') row.say = b; h.pose(p, 1e3, 1e-6 + (i ? .001 : 1)); row.say = say; } };
window.castSay = (w, x) => { queue.length = 0; capT = 0; capCur = null; say(L(w, x)); }; // and castSay('NOOR', '...') has them say something now, whatever was on
