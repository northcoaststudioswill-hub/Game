// models-suit.js (hollis): geometry of the suited figures and their tools. Hard pressure suits, dock machinery, nothing older than that.
import { Builder, clamp } from './models-rig.js';

const SUIT = { soft: '#30393b', shell: '#c2c1b8', rub: '#2c3437', metal: '#959a94', hazA: '#f0b400', hazB: '#17191a', ink: '#1a2224', lamp: ['#e8fbff', 5], face: 1, num: '07', salt: 0, unit: ['#8ff0ea', 1.3] };
export const PAL = {
  player: SUIT,
  peer: { ...SUIT, soft: '#5c3035', num: '23' },
  husk: { ...SUIT, soft: '#26393b', shell: '#9d998a', metal: '#5b5a52', hazA: '#8c7630', lamp: ['#1b2022', 0], face: 0, salt: 1, unit: ['#ff6410', 2.6] },
  firsthome: { ...SUIT, soft: '#2a2d2a', shell: '#8d8978', metal: '#545a58', hazA: '#a8861f', lamp: ['#1b2022', 0], face: 0, num: '01', salt: 1, unit: ['#ff6410', 2.8] },
  drifter: { soft: '#6a6650', shell: '#6f4a34', rub: '#2a2d2c', metal: '#7a4d33', hazA: '#8a7440', hazB: '#1a1a18', ink: '#d9d2bd', eye: ['#7fe0d6', 1.7], num: '3', salt: 1 },
  hauler: { soft: '#66705f', shell: '#7a4d33', rub: '#2a2e2d', metal: '#4d5654', hazA: '#c8a21e', hazB: '#17191a', ink: '#d9d2bd', eye: ['#7fe0d6', 1.9], num: '44', salt: 1 },
};
// Eight survivors, told apart at forty metres by colour, helmet and what is strapped to the back.
const damp = (h, k) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], l = c[0] * .3 + c[1] * .59 + c[2] * .11; return '#' + c.map(v => Math.round((l + (v - l) * .30) * k).toString(16).padStart(2, '0')).join(''); };
const L8 = (soft0, shell0, hazA, num, helm, pack, o = {}, soft = damp(soft0, .5), shell = damp(shell0, .82)) => ({ ...SUIT, soft, shell, hazA, num, helm, pack, ...o });
export const LOOKS = [
  L8('#c08a26', '#efe8d4', '#2f7f86', '03', 'dome', 'bedroll'), L8('#7fb0cc', '#f4f1e6', '#e0713c', '07', 'bucket', 'small'), L8('#64803f', '#cfc59c', '#b5522d', '09', 'box', 'sack'), L8('#7a62a6', '#e4dfe6', '#e3c33a', '11', 'dome', 'dish'),
  L8('#b23f2c', '#4b5358', '#efe8d4', '16', 'box', 'tanks'), L8('#34414d', '#aab4b6', '#d5432f', '21', 'bucket', 'tube'), L8('#e08a72', '#f7ecd2', '#3f9aa3', '28', 'dome', 'chair'), L8('#4f9a72', '#ece6d2', '#c8a21e', '30', 'bucket', 'bedroll'),
];
PAL.guard = PAL.gunner = L8('#4a3355', '#d9c68c', '#7d1f33', '88', 'bucket', 'small', { face: 0, visor: ['#ff4a3a', 1.6] });
PAL.player = PAL.husk; PAL.player = { ...SUIT, num: '14' };
export const SHAPE = { // shoulder half-width, chest depth, girth, arm lengths, scale
  player: [.225, 1.2, 1.2, .29, .27, 1.02], peer: [.225, 1.2, 1.2, .29, .27, 1.02], husk: [.225, 1.2, 1.2, .29, .27, 1.03],
  drifter: [.2, 1, .88, .36, .37, 1.06], hauler: [.31, 1.5, 1.45, .33, .31, 1.36], firsthome: [.25, 1.25, 1.2, .33, .33, 1.95],
};
const M = (w, d, g, k) => [w, d, g, .29, .27, k]; SHAPE.guard = SHAPE.gunner = M(.235, 1.22, 1.22, 1.1);
export const LOOKSHAPE = [M(.225, 1.2, 1.2, 1.02), M(.205, 1.05, 1.02, .95), M(.255, 1.4, 1.42, 1.02), M(.215, 1.1, 1.1, 1.04), M(.25, 1.25, 1.3, 1.09), M(.225, 1.1, 1.08, 1.12), M(.22, 1.3, 1.28, .96), M(.225, 1.2, 1.2, 1)];
export const spec = ([w, , , a, b]) => [
  ['root', null, 0, 0, 0], ['hips', 'root', 0, .95, 0], ['spine', 'hips', 0, .1, 0], ['chest', 'spine', 0, .24, 0], ['head', 'chest', 0, .33, .02],
  ['armL', 'chest', w, .22, 0], ['foreL', 'armL', 0, -a, 0], ['handL', 'foreL', 0, -b, 0], ['armR', 'chest', -w, .22, 0], ['foreR', 'armR', 0, -a, 0], ['handR', 'foreR', 0, -b, 0],
  ['thighL', 'hips', .105, -.04, 0], ['shinL', 'thighL', 0, -.44, 0], ['footL', 'shinL', 0, -.42, 0], ['thighR', 'hips', -.105, -.04, 0], ['shinR', 'thighR', 0, -.44, 0], ['footR', 'shinR', 0, -.42, 0],
  ['tail', 'hips', 0, .0, -.17], ['tail2', 'tail', 0, -.24, 0], ['flapL', 'hips', .2, .02, .0], ['flapR', 'hips', -.2, .02, .0], ['scarf', 'chest', .13, -.06, -.3], ['scarf2', 'scarf', 0, -.3, 0],
];

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgcde', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
/** stencilled digits in the current transform, facing +z (flip for -z) */
function stencil(B, txt, x, y, z, h, flip, mk) {
  const w = h * .56, t = h * .17, P = { a: [0, h / 2, w, t], d: [0, -h / 2, w, t], g: [0, 0, w, t], f: [-w / 2, h / 4, t, h * .4], b: [w / 2, h / 4, t, h * .4], e: [-w / 2, -h / 4, t, h * .4], c: [w / 2, -h / 4, t, h * .4] };
  [...txt].forEach((c, i) => { const cx = (i - (txt.length - 1) / 2) * w * 1.65; for (const s of SEG[c]) { const [a, b, sw, sh] = P[s], X = x + (cx + a) * (flip ? -1 : 1), Yy = y + b, q = [[X - sw / 2, Yy - sh / 2, z], [X + sw / 2, Yy - sh / 2, z], [X + sw / 2, Yy + sh / 2, z], [X - sw / 2, Yy + sh / 2, z]]; mk(); if (flip) q.reverse(); B.quad(...q); } });
}
/** diagonal hazard band on a flat face, w by h, facing +z or -z */
function hazard(B, P, w, h, z, n = 7, flip = false, x0 = 0, y0 = 0) { for (let i = -1; i <= n; i++) { const s = w / n, a = clamp(-w / 2 + i * s, -w / 2, w / 2), b = clamp(a + s, -w / 2, w / 2), k = h * .8, c = clamp(a + k, -w / 2, w / 2), d = clamp(b + k, -w / 2, w / 2); B.paint(((i % 2) + 2) % 2 ? P.hazA : P.hazB); const q = [[x0 + a, y0 - h / 2, z], [x0 + b, y0 - h / 2, z], [x0 + d, y0 + h / 2, z], [x0 + c, y0 + h / 2, z]]; if (flip) q.reverse(); B.quad(...q); } }
/** hose through points, with a slight sag already in the points */
function hose(B, pts, r, col, rib) { const n = 9, f = (t) => { const s = t * (pts.length - 1), i = Math.min(pts.length - 2, s | 0), u = s - i, p = k => pts[clamp(k, 0, pts.length - 1)], c = k => { const a = p(i - 1)[k], b = p(i)[k], d = p(i + 1)[k], e = p(i + 2)[k]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }; return [c(0), c(1), c(2)]; }; for (let i = 0; i < n; i++) { B.paint(rib && i % 2 ? rib : col).strut(f(i / n), f((i + 1.08) / n), r, r, 6); } }

export function build(kind, P, S) {
  const [w, dz, g, a, b] = S, L = [1, -1], isH = kind === 'hauler', isD = kind === 'drifter', isF = kind === 'firsthome', suit = !isH && !isD, dead = suit && !P.face && !P.visor;
  return (B) => {
    let r = 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const crust = (bone, n, x, y, z, sp, up = 1) => { B.on(bone).paint('#d9d5c8'); for (let i = 0; i < n; i++) { const t = R() * 6.28, q = [x + Math.cos(t) * sp * R(), y + R() * sp * .5, z + Math.sin(t) * sp * R()], h = (.03 + R() * .06) * up; B.strut(q, [q[0] + (R() - .5) * h, q[1] + h, q[2] + (R() - .6) * h], .024 + R() * .03, .008, 5); } };
    const bellows = (y0, y1, rx, rz, n = 4) => { B.paint(P.rub); const k = []; for (let i = 0; i <= n * 2; i++) k.push([y0 + (y1 - y0) * i / (n * 2), rx * (i % 2 ? 1 : .84), rz * (i % 2 ? 1 : .84)]); B.loft(k, 9); };
    for (const s of L) {
      const k = s > 0 ? 'L' : 'R';
      B.on('thigh' + k).paint(P.soft).loft([[-.36, .078 * g, .086 * g], [-.2, .092 * g, .104 * g], [.03, .098 * g, .115 * g]], 9); bellows(-.49, -.35, .078 * g, .086 * g, 3);
      B.paint(P.shell).xf(s * .02, -.17, .02).loft([[-.13, .085 * g, .096 * g], [-.1, .1 * g, .112 * g], [.05, .106 * g, .12 * g], [.08, .09 * g, .1 * g]], 9); B.paint(P.hazA).loft([[.0, .1065 * g, .1205 * g], [.022, .1068 * g, .1208 * g]], 9);
      B.on('shin' + k).paint(P.soft).loft([[-.36, .07 * g, .078 * g], [-.16, .086 * g, .094 * g], [-.04, .078 * g, .086 * g]], 9);
      B.paint(P.metal).xf(0, .0, .065 * g, 90).loft([[0, .07 * g, .085 * g], [.045, .058 * g, .07 * g], [.07, .025, .03]], 8); // knee dome
      B.paint(P.shell).xf(0, -.2, .022 * g, -3).loft([[-.15, .078 * g, .08 * g], [-.12, .088 * g, .092 * g], [.08, .084 * g, .092 * g], [.12, .06 * g, .066 * g]], 9);
      // weighted boots
      B.on('foot' + k).paint(P.rub).xf(0, .05, -.005).loft([[-.05, .085 * g, .095 * g], [.06, .076 * g, .084 * g]], 9); B.paint(P.rub).xf(0, -.0, .05).box(.15 * g, .09, .3 * g, .86, .74, .3); B.paint(P.metal).xf(0, -.036, .05).box(.17 * g, .04, .33 * g, 1, 1, .25); B.paint(P.shell).xf(0, .012, .16 * g, -18).box(.13 * g, .075, .09, .8, .7, .3); B.paint(P.hazA).xf(0, -.012, -.105 * g).box(.12 * g, .03, .03);
      // arms: shell, bellows elbow, locking cuff, thick glove
      B.on('arm' + k).paint(P.soft).loft([[-a + .05, .062 * g, .068 * g], [-a * .5, .074 * g, .08 * g], [.03, .082 * g, .09 * g], [.08, .05 * g, .06 * g]], 9); bellows(-a - .045, -a + .06, .064 * g, .07 * g, 3);
      B.on('fore' + k).paint(P.soft).loft([[-b + .03, .052 * g, .056 * g], [-b * .5, .068 * g, .074 * g], [-.045, .064 * g, .07 * g]], 9); B.paint(P.shell).loft([[-b * .8, .062 * g, .068 * g], [-b * .74, .074 * g, .08 * g], [-.1, .074 * g, .082 * g], [-.07, .06 * g, .066 * g]], 9); B.paint(P.metal).loft([[-b + .005, .06 * g, .064 * g], [-b + .035, .06 * g, .064 * g]], 10);
      B.on('hand' + k).paint(P.rub).xf(0, -.045, .005).box(.085 * g, .11, .1 * g, .9, .92, .35); B.xf(0, -.092, .035, -50).box(.08 * g, .08, .05, 1, 1, .3); B.xf(-s * .045 * g, -.04, .05, -35, 0, -s * 20).box(.034, .085, .04, 1, 1, .3);
      if (isD) { B.paint('#8d8a80'); for (let i = -1; i < 2; i++) { B.strut([i * .03, -.08, .02], [i * .05, -.26, .06], .015, .012, 5); B.strut([i * .05, -.26, .06], [i * .055, -.4, .18], .013, .002, 5); } B.paint(P.metal).xf(0, -.02, .02).box(.13, .06, .09); }
    }
    // soft torso and joints between the shells
    B.at(0).xf(); B.blend = q => [2, 3, clamp((q.y - 1.05) / .24, 0, 1)]; B.paint(P.rub).loft([[.92, .15 * g, .115 * dz], [1.0, .16 * g, .122 * dz], [1.04, .143 * g, .11 * dz], [1.09, .156 * g, .12 * dz], [1.14, .146 * g, .112 * dz], [1.2, .16 * g, .125 * dz], [1.4, w * .9, .13 * dz], [1.54, .1 * g, .09 * dz]], 12);
    B.on('hips').paint(P.soft).loft([[-.15, .125 * g, .11 * dz], [-.06, .168 * g, .13 * dz], [.02, .17 * g, .132 * dz]], 11); B.paint(P.rub).loft([[-.02, .182 * g, .142 * dz], [.055, .176 * g, .138 * dz]], 12); B.paint(P.metal).xf(0, .018, .145 * dz).box(.09, .07, .03, 1, 1, .3);
    B.paint(isD ? P.shell : '#5b605c'); for (const [x, ry] of [[-.13, -24], [.13, 24], [-.1, 206], [.1, 154], [0, 180]]) if (suit || Math.abs(ry) > 90) B.xf(Math.sin(ry / 57.3) * .185 * g, -.005, Math.cos(ry / 57.3) * .148 * dz, 0, ry).box(.085, .1, .045, .9, .85, .2); // ballast
    if (suit) {
      // chest shell in two halves, with the life-support unit
      B.on('chest').paint(P.shell).loft([[-.13, .15 * g, .118 * dz], [-.08, .168 * g, .142 * dz, 0, .004], [.06, w * .98, .165 * dz, 0, .006], [.18, w * .96, .155 * dz], [.27, w * .66, .115 * dz], [.29, .11 * g, .1 * dz]], 14);
      B.paint(P.rub).loft([[-.012, w * .955, .164 * dz, 0, .006], [.006, w * .975, .167 * dz, 0, .006]], 14, { cap: 0 }); B.paint(P.metal).loft([[.25, .148, .146, 0, .01], [.285, .16, .158, 0, .01], [.31, .15, .148, 0, .01]], 14);
      const uz = .165 * dz; B.paint(P.rub).xf(0, .055, uz + .012, -3).box(.2, .19, .06, .92, .9, .18); B.paint(P.metal).xf(0, .055, uz + .034, -3).box(.165, .155, .03, 1, 1, .12);
      B.paint(P.unit[0], P.unit[1]).xf(0, .062, uz + .05, -3); if (dead) { B.box(.115, .1, .012, 1, 1, .2); B.paint(P.rub); for (let i = -1; i < 2; i++) B.xf(i * .032, .062, uz + .057, -3).box(.009, .11, .01); } else { B.box(.09, .022, .012); B.paint(P.unit[0], P.unit[1] * .6); for (let i = 0; i < 3; i++) B.xf(-.045 + i * .02, .01, uz + .05, -3).box(.011, .011, .012); B.paint(P.hazA).xf(.05, .016, uz + .055, 90).loft([[0, .017, .017], [.02, .014, .014]], 8); }
      B.paint(P.ink).xf(-.12 * g, .16, .147 * dz, -14, -22); stencil(B, P.num, 0, 0, .026, .055, false, () => B.paint(P.ink));
      // helmet: a near-sphere, a wide round port, a lit face behind it
      B.on('head').paint(P.shell); if (P.helm === 'box') { B.xf(0, .04, -.02).box(.36, .32, .32, .9, .86, .2); B.paint(P.hazA).xf(0, .205, -.02).box(.1, .02, .28); } else if (P.helm === 'bucket') { B.xf(0, .03, 0).loft([[-.15, .13, .13], [-.12, .16, .16], [.12, .155, .155], [.17, .12, .12]], 12); B.paint(P.hazA).loft([[.1, .158, .158], [.125, .157, .157]], 12); } else B.xf(0, .04, .0).loft([[-.15, .11, .11], [-.11, .15, .15], [-.03, .174, .174], [.05, .17, .17], [.12, .132, .132], [.165, .07, .07], [.18, .02, .02]], 14);
      B.paint(P.metal).xf(0, .035, .088, 84).loft([[-.01, .148, .143], [.06, .138, .133], [.088, .124, .119]], 16, { cap: 0 }); B.loft([[.088, .124, .119], [.03, .11, .105]], 16, { cap: 0 }); B.paint(P.hazB).xf(0, .035, .1, 84).loft([[.0, .12, .115], [.036, .118, .113]], 16);
      if (P.face) { B.paint('#bfe9ea', .75).xf(0, .035, .1, 84).loft([[.037, .116, .111], [.04, .1, .096]], 16); B.paint('#8a5d46', .28).xf(0, .024, .128).loft([[-.082, .026, .022], [-.05, .045, .035], [.01, .056, .042], [.05, .05, .036], [.075, .03, .018]], 9); B.paint('#1b1412'); B.xf(0, .072, .14).box(.105, .035, .055, .8, .8, .3); for (const s of L) B.xf(s * .021, .034, .169).box(.018, .009, .006); B.xf(0, -.022, .165).box(.026, .007, .006); B.paint('#a87358', .3).xf(0, .014, .17, -8).box(.014, .036, .018, .6, .5); B.paint('#dff8fa', .9); B.xf(-.052, .085, .172, 0, 0, 35).box(.05, .008, .004); }
      else if (P.visor) { B.paint('#0b0e10').xf(0, .035, .1, 84).loft([[.037, .116, .111], [.05, .1, .096]], 14); B.paint(P.visor[0], P.visor[1]).xf(0, .045, .158).box(.15, .022, .01); }
      else { B.paint('#050708').xf(0, .035, .1, 84).loft([[.037, .116, .111], [.055, .09, .086]], 14); B.paint('#b9c4c0', .12); const c = [.018, .05]; for (const [x, y] of [[-.09, .09], [.02, .13], [.1, .08], [.08, -.03], [-.03, -.05], [-.1, .0]]) { B.xf(0, 0, .162).strut([c[0], c[1], 0], [x * .55 + .02, y * .6 + .02, 0], .003, .003, 4); B.strut([x * .55 + .02, y * .6 + .02, 0], [x, y, -.012], .003, .001, 4); } B.paint('#ff6410', .5).xf(-.03, -.03, .15).box(.02, .008, .01); }
      B.paint(P.metal); for (const s of L) B.xf(s * .165, .035, .0, 0, 0, 90).loft([[-.025, .058, .058], [.025, .058, .058]], 10); B.paint(P.hazA).xf(0, .213, -.03, 4).box(.04, .022, .2, .8, .9);
      B.paint(P.rub).xf(.115, .17, .055, -4, 6).box(.075, .06, .1, 1, 1, .25); B.paint(P.lamp[0], P.lamp[1]).xf(.117, .17, .107, -4, 6).box(.055, .042, .012, 1, 1, .25);
      // shoulder shells
      for (const s of L) { const lf = s > 0; B.on(lf ? 'armL' : 'armR').paint(P.shell).xf(s * .025, .03, 0, 0, 0, s * 20).loft([[-.15, .092, .108], [-.12, .108, .125], [-.02, .112, .13], [.05, .085, .1], [.085, .04, .05]], 11, { cap: 2 }); B.paint(P.hazA).loft([[-.125, .1105, .1275], [-.1, .1115, .1285]], 11); B.paint(P.ink).xf(s * .137, -.03, 0, 0, s * 90, 0); if (!lf) stencil(B, P.num, 0, 0, .004, .06, false, () => B.paint(P.ink)); }
      if (!isF) { // ballast pack: what the player looks at all game
        B.on('chest').paint(P.rub).xf(0, .06, -.16 * dz).box(.3, .4, .06, .95, 1, .2); B.paint(P.shell).xf(0, .07, -.235 * dz - .01).box(.36, .4, .15, .9, .85, .16); const z = -.235 * dz - .087; B.xf(0, .07, 0); hazard(B, P, .3, .05, z - .006, 7, true, 0, -.155); B.xf(0, .07, 0, 0, 0, 0); stencil(B, P.num, 0, .055, z - .012, .125, true, () => B.paint(P.ink));
        B.paint(P.metal); for (const s of L) { B.xf(s * .205, .05, -.235 * dz).loft([[-.24, .03, .03], [-.2, .056, .056], [.15, .056, .056], [.19, .03, .03], [.235, .02, .02]], 10); B.paint(P.rub).xf(s * .205, .05, -.235 * dz); for (const y of [-.12, .08]) B.loft([[y, .061, .061], [y + .028, .061, .061]], 10); B.paint(P.metal); }
        B.paint(P.rub).xf(0, .295, -.235 * dz).box(.2, .055, .1, .9, .9, .2); B.paint(P.unit[0], dead ? 1.6 : 1.8).xf(-.062, .3, -.285 * dz).box(.022, .022, .02); B.paint(dead ? P.rub : '#8ff0ea', dead ? 0 : .7); for (let i = 0; i < 3; i++) B.xf(-.02 + i * .032, .3, -.284 * dz).box(.018, .012, .02);
        B.on('chest'); hose(B, [[.205, .28, -.235 * dz], [.25, .42, -.17], [.21, .43, -.04], [.15, .35, .06]], .021, P.rub, '#2d3233'); hose(B, [[-.205, .28, -.235 * dz], [-.27, .36, -.12], [-.25, .3, .1], [-.13, .13, .19 * dz]], .021, P.rub, '#2d3233'); hose(B, [[.1, .0, .2 * dz], [.2, -.1, .19], [.23, -.12, .02], [.19, -.06, -.2]], .016, P.rub);
        const zp = -.235 * dz - .06; if (P.pack === 'bedroll') { for (let i = 0; i < 3; i++) B.paint(i % 2 ? P.shell : P.hazA).xf(-.2 + i * .2, .4, zp + .03, 0, 0, 90).loft([[-.1, .095, .095], [.1, .095, .095]], 9); } else if (P.pack === 'sack') { B.paint('#a8935f').xf(0, .32, zp - .02).loft([[-.12, .2, .15], [.08, .27, .2], [.28, .2, .16], [.38, .07, .07], [.44, .11, .1]], 9); B.paint(P.rub).loft([[.36, .075, .075], [.4, .075, .075]], 8); } else if (P.pack === 'dish') { B.paint(P.metal).xf().strut([.12, .28, zp], [.12, .78, zp], .016, .012, 5); B.paint(P.shell).xf(.12, .62, zp - .02, -70).loft([[0, .03, .03], [.09, .2, .2]], 11); } else if (P.pack === 'tanks') { for (const q of L) { B.paint('#d9a62a').xf(q * .1, .34, zp + .02).loft([[-.1, .07, .07], [-.06, .092, .092], [.3, .092, .092], [.36, .05, .05], [.42, .03, .03]], 9); B.paint(P.rub).loft([[.05, .095, .095], [.1, .095, .095]], 9); } } else if (P.pack === 'tube') { B.paint(P.rub).xf(-.02, .2, zp - .05, 0, 0, 38).loft([[-.5, .06, .06], [.5, .06, .06]], 9); B.paint(P.hazA).loft([[.42, .066, .066], [.5, .066, .066]], 9); } else if (P.pack === 'chair') { for (let i = 0; i < 5; i++) B.paint(i % 2 ? '#f7f0dc' : '#d9483c').xf(-.2 + i * .1, .24, zp - .045, 5).box(.1, .72, .02, 1, 1, 0); B.paint('#a87a4c'); for (const q of L) B.xf(q * .265, .22, zp - .05, 5).box(.035, .86, .035); }
        // loose tether and tool pods swing on their own bones
        B.on('scarf').paint(P.hazA).strut([0, 0, 0], [.01, -.3, 0], .013, .013, 6); B.on('scarf2').strut([.01, 0, 0], [0, -.24, .01], .013, .013, 6); B.paint(P.metal).xf(0, -.27, .01).box(.04, .07, .03, .7, 1, .3);
        B.on('flapL').paint(P.rub).xf(.035, -.1, 0).box(.07, .19, .13, 1, 1, .25); B.paint(P.hazA).xf(.073, -.06, 0).box(.006, .03, .13); B.on('flapR').paint(P.metal).xf(-.035, -.09, 0).loft([[-.1, .04, .04], [.06, .04, .04], [.08, .02, .02]], 8); B.paint('#8ff0ea', dead ? 0 : .8).xf(-.035, -.05, 0).loft([[-.01, .042, .042], [.01, .042, .042]], 8);
        B.on('tail').paint(P.rub).xf(0, -.06, 0).box(.16, .13, .06, .9, 1, .25);
      }
      if (P.salt) { crust('chest', 9, .12, .24, -.12, .16, 1.5); crust('armL', 7, .05, .06, -.02, .09, 1.2); crust('head', 6, -.06, .15, -.06, .08); crust('footL', 4, 0, .02, .1, .08); }
    }
    if (isD) { // drowned docker: brass bell, one porthole, cut air line, long gaff-claws
      B.on('chest').paint(P.shell).loft([[-.12, .13, .11], [.05, .2, .155], [.2, .21, .15], [.3, .13, .13]], 12); B.paint(P.rub); for (const y of [-.05, .11]) B.loft([[y, .206, .158], [y + .025, .208, .16]], 12, { cap: 0 }); B.paint('#a08a5a'); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; B.xf(Math.sin(t) * .18, .235, Math.cos(t) * .145).box(.026, .03, .026); }
      B.xf(0, -.0, .158); stencil(B, P.num, 0, .06, .012, .1, false, () => B.paint(P.ink));
      B.on('head').paint(P.metal).xf(0, .05, .02).loft([[-.15, .15, .15], [-.13, .17, .17], [-.09, .15, .15], [.02, .168, .168], [.12, .132, .132], [.18, .05, .05]], 12); B.paint(P.shell).xf(0, .06, .15, 90).loft([[0, .1, .1], [.05, .092, .092]], 12); B.paint(P.eye[0], P.eye[1]).xf(0, .06, .196, 90).loft([[0, .066, .066], [.012, .055, .055]], 10); B.paint(P.rub).xf(0, .06, .212).box(.012, .14, .012); B.xf(0, .06, .212).box(.14, .012, .012);
      for (const s of L) B.paint(P.shell).xf(s * .15, .05, .03, 0, 0, 90).loft([[-.025, .05, .05], [.025, .05, .05]], 9);
      B.on('head'); hose(B, [[.05, .19, -.08], [.12, .2, -.24], [.17, -.04, -.32], [.2, -.3, -.24]], .024, P.rub, '#33383a'); B.on('chest').paint(P.metal).xf(-.03, .06, -.2).loft([[-.2, .05, .05], [-.16, .08, .08], [.14, .08, .08], [.18, .04, .04]], 9);
      B.on('scarf').paint(P.rub).strut([0, 0, .08], [0, -.3, .04], .016, .016, 5); B.on('scarf2').strut([0, 0, .04], [0, -.28, .02], .016, .01, 5); crust('chest', 7, -.12, .24, -.04, .12, 1.2); crust('head', 5, .06, .2, -.02, .07);
    }
    if (isH) { // dock hauler: boiler torso, sunk viewport, bulkhead door for a shield, winch fist
      B.on('chest').paint(P.shell).loft([[-.22, .24, .2], [-.05, .32, .26], [.18, .34, .27], [.32, .24, .2], [.38, .15, .15]], 14); B.paint(P.rub); for (const y of [-.12, .1]) B.loft([[y - .02, .33, .272], [y + .02, .34, .278]], 14, { cap: 0 }); B.paint('#a06a45'); for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283; B.xf(Math.sin(t) * .325, .2, Math.cos(t) * .262).box(.028, .028, .028); }
      B.xf(0, .0, -.272); stencil(B, P.num, 0, 0, -.02, .17, true, () => B.paint(P.ink)); B.xf(0, .06, .285); hazard(B, P, .34, .07, .002, 7, false, 0, -.02);
      B.paint(P.rub).xf(-.17, .2, -.27, -10).loft([[-.3, .07, .07], [.3, .065, .065], [.31, .09, .09], [.38, .09, .09]], 9); B.xf(.17, .15, -.27, -10).loft([[-.25, .06, .06], [.22, .055, .055], [.23, .08, .08], [.29, .08, .08]], 9);
      B.on('head').paint(P.metal).xf(0, -.02, .06).loft([[-.12, .13, .12], [-.02, .15, .15], [.08, .13, .13], [.13, .06, .07]], 10); B.paint(P.rub).xf(0, .015, .19).box(.21, .07, .04, 1, 1, .3); B.paint(P.eye[0], P.eye[1]).xf(0, .015, .212).box(.16, .026, .01, 1, 1, .3); B.paint(P.hazA); for (const s of L) B.xf(s * .1, .015, .216).box(.012, .08, .012);
      for (const s of L) { B.on(s > 0 ? 'armL' : 'armR').paint(P.metal).xf(s * .05, .05, 0, 0, 0, s * -24).loft([[-.16, .14, .17], [-.02, .17, .2], [.08, .1, .12]], 10, { cap: 2 }); B.paint(P.hazA).loft([[-.17, .145, .175], [-.13, .152, .182]], 10); B.paint('#a9a594').xf(s * .1, -.13, -.1).strut([0, .12, 0], [0, -.2, .02], .03, .022, 6); B.on(s > 0 ? 'thighL' : 'thighR').paint(P.metal).xf(s * .11, -.15, 0, 0, 0, s * 5).box(.06, .3, .22, .9, .9, .2); }
      B.on('foreL').paint('#6d3f28').xf(.05, -.2, .02, 108, 34, 0); const m = B.m.clone(), sub = (x, y, z, rx = 0) => { B.xf(x, y, z, rx); B.m.premultiply(m); return B; }; // door hangs in front of the raised forearm
      sub(0, 0, .13).box(.86, 1.28, .08, 1, 1, .9); B.paint('#8a5638'); sub(0, 0, .18).box(.72, 1.12, .03, 1, 1, 1); B.paint(P.rub); sub(0, .3, .19, 90).loft([[0, .14, .14], [.035, .13, .13]], 14); B.paint('#3f5e5c', .25); sub(0, .3, .215, 90).loft([[0, .1, .1], [.02, .095, .095]], 14); sub(0, -.42, .198); hazard(B, P, .6, .1, .0, 8); B.paint(P.metal); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; sub(0, -.08, .23).strut([0, 0, 0], [Math.sin(t) * .15, Math.cos(t) * .15, 0], .016, .016, 5); } for (const s of L) for (const y of [-.48, 0, .48]) sub(s * .4, y, .18).box(.08, .14, .07);
      crust('chest', 9, .1, .3, -.1, .2, 1.4);
    }
    if (isF) { // the first settler: still inside its loader-frame, and the frame still carries the shelter
      const beam = (bone, A, C, t, c = P.hazA) => { B.on(bone).paint(c).strut(A, C, t, t * .85, 4); };
      for (const s of L) { const k = s > 0 ? 'L' : 'R', arm = s > 0 ? 'arm' : 'arm';
        beam('thigh' + k, [s * .16, .04, 0], [s * .15, -.45, .02], .06); B.paint(P.rub).xf(s * .155, -.44, 0, 0, 0, 90).loft([[-.06, .085, .085], [.06, .085, .085]], 10); B.paint('#a9a594').strut([0, 0, 0], [0, 0, 0.001], .01); B.xf().strut([s * .16, -.02, -.12], [s * .15, -.36, -.07], .03, .02, 6);
        beam('shin' + k, [s * .15, 0, 0], [s * .13, -.4, 0], .058); B.on('foot' + k).paint(P.metal).xf(s * .02, -.02, .05).box(.34, .09, .48, .8, .8, .2); B.xf(s * .02, .03, .29); hazard(B, P, .2, .04, .0, 5);
        beam(arm + k, [s * .12, .06, 0], [s * .11, -a, 0], .062); B.paint(P.rub).xf(s * .11, -a, 0, 0, 0, 90).loft([[-.07, .09, .09], [.07, .09, .09]], 10); beam('fore' + k, [s * .1, 0, 0], [s * .06, -b, .02], .066, P.metal); B.paint('#a9a594').strut([s * .1, -.02, -.1], [s * .07, -b * .8, -.07], .03, .02, 6); B.on('hand' + k).paint(P.metal).xf(0, -.03, 0).box(.2, .12, .19, 1, 1, .2);
        beam('chest', [s * .37, .34, -.06], [s * .3, -.18, -.2], .06); beam('chest', [s * .37, .34, -.06], [s * .12, .48, -.24], .055); B.on('chest').paint(P.metal).xf(s * .37, .26, -.02).box(.2, .24, .3, .85, .85, .2); B.xf(s * .37, .29, .135); hazard(B, P, .17, .08, .0, 5);
      }
      beam('hips', [-.3, 0, -.16], [.3, 0, -.16], .06); beam('chest', [-.36, .42, -.14], [.36, .42, -.14], .062); // roll cage and shelter module
      B.on('chest').paint(P.shell).xf(0, .3, -.44, -5).box(.78, .92, .42, .94, .94, .12); B.paint(P.rub).xf(0, .78, -.44, -5).box(.84, .06, .5); B.xf(0, -.18, -.44, -5).box(.82, .07, .46); B.paint('#ff7a20', 2.2).xf(-.16, .42, -.665, -5).box(.2, .2, .03, 1, 1, .1); B.paint(P.rub); B.xf(-.16, .42, -.685, -5).box(.02, .22, .02); B.xf(0, .3, -.44, -5); hazard(B, P, .66, .08, -.222, 9, true, 0, -.3); B.xf(.14, .33, -.655, -5); stencil(B, P.num, 0, 0, -.018, .2, true, () => B.paint(P.ink));
      B.paint(P.metal).xf(.28, 1.05, -.5).strut([0, -.25, 0], [0, .5, 0], .02, .012, 5); B.xf(.28, 1.25, -.5, 60).loft([[0, .03, .03], [.05, .16, .16]], 10); B.paint(P.rub).xf(-.25, .95, -.46).loft([[-.16, .05, .05], [.12, .05, .05], [.13, .07, .07], [.17, .07, .07]], 8); B.on('chest'); hose(B, [[.3, .1, -.42], [.52, .1, -.2], [.4, -.05, .12], [.1, .03, .22]], .032, P.rub, '#33383a'); hose(B, [[-.3, .2, -.42], [-.55, .3, -.2], [-.42, .42, .05], [-.16, .34, .06]], .032, P.rub, '#33383a');
    }
  };
}

