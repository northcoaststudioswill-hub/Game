// models-body.js (hollis): the jointed humanoid. Player, husk, peer, drifter, hauler and The First Home share it.
import * as THREE from 'three';
import { Rig, Builder, clamp, D2R } from './models-rig.js';
import { J, BONE, N, Y, LIE, IK, DROP, ch, guard, stand, ATTACKS, ACTS, attack } from './models-poses.js';

const PAL = {
  player: { coat: '#33434a', in: '#1d2629', leather: '#33271f', cloth: '#6d6a5a', metal: '#7d8078', dark: '#171b1d', mask: '#d9d2bd', eye: ['#9fe6e2', 1.2], salt: 0 },
  peer:   { coat: '#5a5146', in: '#2a2622', leather: '#33271f', cloth: '#4d6266', metal: '#7d8078', dark: '#1b1a19', mask: '#b9b9ae', eye: ['#9fe6e2', 1.2], salt: 0 },
  husk:   { coat: '#5e6462', in: '#241c17', leather: '#3a322b', cloth: '#a39d8a', metal: '#6b6a61', dark: '#14110f', mask: '#e6dfcb', eye: ['#ff8a2b', 2.6], salt: 1 },
  drifter:{ coat: '#4b3b30', in: '#241d19', leather: '#2b211b', cloth: '#59604f', metal: '#6f4a34', dark: '#171412', mask: '#6b5a45', eye: ['#7fe0d6', 1.7], salt: .7 },
  hauler: { coat: '#3c4038', in: '#22241f', leather: '#2c241d', cloth: '#5d4a36', metal: '#7a4d33', dark: '#181816', mask: '#8a5b3c', eye: ['#7fe0d6', 1.9], salt: .6 },
  firsthome:{ coat: '#4a453d', in: '#201a16', leather: '#33291f', cloth: '#8d8672', metal: '#5d5b52', dark: '#120f0d', mask: '#d8cfb8', eye: ['#ff8a2b', 3], salt: 1 },
};
const SHAPE = { // shoulder half-width, chest depth, girth, arm lengths, scale
  player: [.205, 1, 1, .29, .27, 1], peer: [.205, 1, 1, .29, .27, 1], husk: [.205, 1, 1, .29, .27, 1.02],
  drifter: [.19, .95, .8, .36, .37, 1.06], hauler: [.31, 1.5, 1.45, .33, .31, 1.36], firsthome: [.25, 1.25, 1.2, .33, .33, 1.95],
};
const spec = ([w, , , a, b]) => [
  ['root', null, 0, 0, 0], ['hips', 'root', 0, .95, 0], ['spine', 'hips', 0, .1, 0], ['chest', 'spine', 0, .24, 0], ['head', 'chest', 0, .33, .02],
  ['armL', 'chest', w, .22, 0], ['foreL', 'armL', 0, -a, 0], ['handL', 'foreL', 0, -b, 0], ['armR', 'chest', -w, .22, 0], ['foreR', 'armR', 0, -a, 0], ['handR', 'foreR', 0, -b, 0],
  ['thighL', 'hips', .105, -.04, 0], ['shinL', 'thighL', 0, -.44, 0], ['footL', 'shinL', 0, -.42, 0], ['thighR', 'hips', -.105, -.04, 0], ['shinR', 'thighR', 0, -.44, 0], ['footR', 'shinR', 0, -.42, 0],
  ['tail', 'hips', 0, .02, -.12], ['tail2', 'tail', 0, -.36, 0], ['flapL', 'hips', .15, .02, .02], ['flapR', 'hips', -.15, .02, .02], ['scarf', 'chest', .05, .28, -.16], ['scarf2', 'scarf', 0, -.26, 0],
];

function build(kind, P, S) {
  const [w, dz, g] = S, salt = P.salt, L = [1, -1], isH = kind === 'hauler', isD = kind === 'drifter', isF = kind === 'firsthome', me = !isH && !isD && !isF;
  return (B) => {
    let r = 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const crust = (bone, n, x, y, z, sp, up = 1) => { B.on(bone).paint('#d9d5c8'); for (let i = 0; i < n; i++) { const a = R() * 6.28, q = [x + Math.cos(a) * sp * R(), y + R() * sp * .5, z + Math.sin(a) * sp * R()], h = (.05 + R() * .11) * up; B.strut(q, [q[0] + (R() - .5) * h, q[1] + h, q[2] + (R() - .6) * h], .022 + R() * .02, .003, 4); } };
    for (const s of L) {
      const k = s > 0 ? 'L' : 'R';
      // legs: wrapped trousers, buckled sea boots
      B.on('thigh' + k).paint(P.in).loft([[-.46, .066 * g, .072 * g], [-.2, .085 * g, .098 * g], [.04, .1 * g, .115 * g]], 8);
      B.paint(P.leather).xf(s * .075 * g, -.16, 0, 0, 0, s * 4).box(.05, .16, .13, 1, 1, .2);
      B.on('shin' + k).paint(P.leather).loft([[-.42, .062 * g, .072 * g, 0, .004], [-.24, .078 * g, .09 * g, 0, -.014], [-.03, .088 * g, .096 * g, 0, -.004], [.03, .07 * g, .08 * g]], 8);
      B.paint(P.metal).xf(0, -.0, .085 * g, 8).box(.12 * g, .15, .045, .75, .8, .3); B.xf(0, -.2, .078 * g, -4).box(.085 * g, .24, .03, 1.2, 1, .3);
      B.paint(P.dark); for (const y of [-.12, -.27, -.36]) B.xf(0, y, -.004).loft([[-.012, .088 * g, .097 * g], [.012, .088 * g, .097 * g]], 8);
      B.on('foot' + k).paint(P.leather).xf(0, .0, .05).box(.12 * g, .1, .27 * g, .8, .62, .25); B.paint(P.dark).xf(0, -.042, .055).box(.13 * g, .028, .3 * g); B.paint(P.metal).xf(0, -.012, .17 * g, -20).box(.115 * g, .05, .06, .85, .8, .3);
      // arms
      const a = S[3], b = S[4];
      B.on('arm' + k).paint(P.coat).loft([[-a - .02, .054 * g, .058 * g], [-a * .5, .068 * g, .074 * g], [.02, .078 * g, .088 * g], [.075, .045 * g, .055 * g]], 8);
      B.on('fore' + k).paint(isD ? P.cloth : P.leather).loft([[-b + .02, .04 * g, .044 * g], [-b * .55, .055 * g, .06 * g], [-.03, .062 * g, .068 * g], [.03, .046 * g, .05 * g]], 8);
      B.paint(P.coat).loft([[-.1, .075 * g, .08 * g], [.02, .064 * g, .068 * g]], 8, { cap: 0 }); B.paint(P.dark); for (const y of [.35, .62, .8]) B.xf(0, -b * y, 0, 6 * s).loft([[-.01, .062 * g, .066 * g], [.01, .062 * g, .066 * g]], 7);
      B.on('hand' + k).paint(P.dark).xf(0, -.045, .005).box(.07 * g, .1, .085 * g, .85, .9, .3); B.xf(0, -.085, .035, -50).box(.066 * g, .07, .04); B.xf(-s * .035 * g, -.04, .05, -35, 0, -s * 20).box(.026, .075, .03);
      if (isD) { B.paint('#8d8a80'); for (let i = -1; i < 2; i++) { B.strut([i * .026, -.08, .02], [i * .045, -.26, .06], .013, .009, 5); B.strut([i * .045, -.26, .06], [i * .05, -.38, .17], .009, .002, 5); } }
    }
    // torso: laced coat over a harness. Skinned between spine and chest so it twists.
    const y0 = 1.05, y1 = 1.29, si = 2, ci = 3; B.at(0).xf(); B.blend = q => [si, ci, clamp((q.y - y0) / (y1 - y0), 0, 1)];
    B.paint(P.coat).loft([[.93, .155 * g, .118 * dz], [1.06, .142 * g, .112 * dz], [1.2, .168 * g, .13 * dz, 0, .005], [1.38, w * .98, .15 * dz], [1.5, w * .86, .125 * dz, 0, -.012], [1.57, .085 * g, .08 * dz]], 12);
    B.paint(P.leather); for (const s of L) for (let i = 0; i < 5; i++) { const t = i / 5, u = (i + 1) / 5, X = q => s * w * (.62 - .95 * q), YY = q => 1.5 - .44 * q, Z = q => (.135 + .02 * Math.sin(q * 3)) * dz; if (s < 0 && !me) continue; B.quad([X(t) - .024, YY(t), Z(t) + .012], [X(u) - .024, YY(u), Z(u) + .012], [X(u) + .024, YY(u) + .03, Z(u) + .012], [X(t) + .024, YY(t) + .03, Z(t) + .012]); B.quad([X(t) + .024, YY(t) + .03, Z(t) + .012], [X(u) + .024, YY(u) + .03, Z(u) + .012], [X(u) - .024, YY(u), Z(u) + .012], [X(t) - .024, YY(t), Z(t) + .012]); }
    // belt, pouches, coil of line
    B.on('hips').paint(P.leather).loft([[-.03, .172 * g, .136 * dz], [.045, .164 * g, .13 * dz]], 12); B.paint(P.metal).xf(0, .01, .138 * dz).box(.075, .06, .025, 1, 1, .3);
    B.paint(P.cloth).xf(-.13 * g, -.05, .1 * dz, 0, -30).box(.09, .11, .06, .9, .8, .25); B.xf(.05, -.055, -.15 * dz).box(.15, .11, .07, .92, .8, .25);
    B.paint('#9a8a63'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, b = (i + 1) / 9 * 6.283; for (const q of [.075, .056]) B.xf(.185 * g, -.1, 0).strut([.012 * (q > .06 ? 1 : 2.5), Math.cos(a) * q * 1.3, Math.sin(a) * q], [.012 * (q > .06 ? 1 : 2.5), Math.cos(b) * q * 1.3, Math.sin(b) * q], .011, .011, 4); }
    B.paint(P.in).loft([[-.14, .15 * g, .125 * dz], [-.02, .168 * g, .13 * dz]], 10);
    // coat skirts: curved ragged panels, double-sided, weighted hips -> flap -> hem
    const cloth = (a0, a1, len, col, b0, b1, n = 6, fl = 1.5) => {
      const m = 5, i0 = B.idxOf(b0), i1 = B.idxOf(b1), top = .96, hem = i => len + .05 * Math.sin(i * 2.7 + a0) + (R() - .5) * (isD || salt ? .16 : .07); const H = Array.from({ length: n + 1 }, (_, i) => hem(i));
      B.at(0).xf(); B.blend = q => { const t = clamp((top - q.y) / .42, 0, 1); return t < .5 ? [1, i0, t * 2] : [i0, i1, (t - .5) * 2]; };
      const pt = (i, j) => { const t = j / m, a = (a0 + (a1 - a0) * i / n) * D2R, f = 1 + (fl - 1) * t + .03 * Math.cos(i * 3.1) * t; return [Math.sin(a) * .172 * g * f, top - H[i] * t, Math.cos(a) * .137 * dz * f]; };
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = pt(i, j), C = pt(i + 1, j), D = pt(i + 1, j + 1), E = pt(i, j + 1); B.paint(j === m - 1 ? P.in : col).quad(A, E, D, C); B.paint(P.in).quad(A, C, D, E); }
    };
    B.idxOf = n => spec(S).findIndex(q => q[0] === n);
    const len = isD ? .52 : isH ? .5 : .72;
    cloth(112, 248, len, P.coat, 'tail', 'tail2', 8, 1.75); cloth(28, 118, len - .08, P.coat, 'flapL', 'flapL', 5, 1.6); cloth(-118, -28, len - .08, P.coat, 'flapR', 'flapR', 5, 1.6);
    // collar and mantle
    const mant = (rx, rz, y, h, col, rag) => { B.at(0).xf(); B.blend = () => [ci, 0, 0]; B.paint(col).loft([[y - h, rx * 1.12, rz * 1.18], [y - h * .4, rx * 1.02, rz * 1.06], [y, .1 * g, .1 * dz]], 14, { cap: 0, rag }); };
    if (!isH) mant(w + .055, .16 * dz, 1.585, .2, P.cloth, .035);
    if (me || isF) { // hood, mask, collar
      B.on('chest').paint(P.coat).loft([[.24, .13, .125, 0, -.01], [.38, .125, .125, 0, -.03]], 10, { cap: 0, arc: .78 });
      B.on('head').paint(P.in).loft([[-.08, .06, .065], [.02, .07, .08], [.12, .082, .095], [.2, .06, .07]], 8);
      B.paint(P.coat).loft([[-.07, .125, .125, 0, -.02], [.04, .122, .142, 0, -.012], [.14, .118, .15, 0, -.012], [.215, .085, .115, 0, -.03], [.25, .02, .035, 0, -.075]], 11, { cap: 2, arc: .74 });
      B.paint(P.mask).xf(0, .055, .088, -6).loft([[-.095, .032, .02], [-.05, .058, .036], [.03, .068, .042], [.075, .06, .03], [.09, .03, .01]], 9);
      B.paint(P.dark).xf(0, .075, .13, -6).box(.108, .02, .012, 1, 1, .1); B.paint(P.eye[0], P.eye[1]).xf(salt ? .026 : 0, .075, .134, -6).box(salt ? .034 : .07, .009, .012, 1, 1, .1);
      B.paint(P.metal).xf(0, -.012, .125).loft([[-.03, .026, .02], [.012, .03, .024]], 7); for (const s of L) B.strut([s * .02, -.02, .0], [s * .1, -.1, -.07], .012, .014, 5);
    }
    if (me) { // salvage plate, air tank, seabed kit
      B.on('armL').paint(P.metal).xf(.03, .035, 0, 0, 0, 22).loft([[-.13, .082, .1], [-.02, .1, .115], [.05, .05, .06]], 8, { cap: 2 }); B.paint(P.leather).xf(.036, -.06, 0, 0, 0, 14).loft([[-.1, .078, .092], [.0, .085, .1]], 8, { cap: 0 });
      B.on('chest').paint(P.dark).xf(0, .1, -.17).box(.2, .3, .06, .85, 1, .25); B.paint(P.metal).xf(-.035, .1, -.235, 0, 0, 6).loft([[-.2, .03, .03], [-.17, .062, .062], [.13, .062, .062], [.17, .03, .03], [.21, .018, .018]], 9); B.paint(P.leather); for (const y of [-.06, .06]) B.xf(-.035, .1 + y, -.235, 0, 0, 6).loft([[-.014, .068, .068], [.014, .068, .068]], 9);
      B.paint(P.cloth).xf(.095, .1, -.215, 0, 0, 84).loft([[-.06, .05, .05], [.09, .05, .05]], 8); if (!salt) B.paint('#9fe6e2', 1.1).xf(-.035, .315, -.235).loft([[0, .012, .012], [.02, .012, .012]], 6);
    }
    if (salt && (kind === 'husk' || isF)) { // the opened chest: orange means home
      const q = isF ? 1.25 : 1; B.on('chest').paint('#0c0806').xf(.015, .02, .128 * dz, -4, 0, 12).loft([[-.13 * q, .01, .02], [-.05, .062 * q, .035], [.05, .068 * q, .035], [.13 * q, .012, .02]], 8);
      B.paint('#ff7a1c', 3.2).xf(.015, .015, .15 * dz, -4, 0, 12).loft([[-.085 * q, .006, .01], [-.02, .034 * q, .024], [.03, .036 * q, .024], [.08 * q, .008, .01]], 7);
      B.paint('#e6dfcb'); for (const s of L) for (let i = 0; i < 3; i++) B.xf(.015, .06 - i * .05, .15 * dz).strut([s * .085 * q, .02, -.02], [s * .02, -.012, .032], .012, .005, 5);
      crust('chest', 12, .12, .22, -.08, .14, 1.4 * q); crust('armL', 7, .04, .02, -.02, .08, 1.2); crust('head', 5, -.05, .16, -.08, .07);
    }
    if (isD) { // drowned docker: diver's bell, net shroud, broken hose
      B.on('head').paint(P.metal).xf(0, .05, .02).loft([[-.13, .13, .13], [-.09, .15, .15], [.02, .165, .165], [.12, .13, .13], [.18, .05, .05]], 10); B.paint('#4a3626').loft([[-.15, .16, .16], [-.12, .165, .165]], 10);
      B.paint(P.mask).xf(0, .06, .15, 90).loft([[0, .092, .092], [.045, .085, .085]], 10); B.paint(P.eye[0], P.eye[1]).xf(0, .06, .192, 90).loft([[0, .062, .062], [.012, .05, .05]], 9); B.paint(P.dark).xf(0, .06, .208).box(.012, .13, .012); B.xf(0, .06, .208).box(.13, .012, .012);
      for (const s of L) { B.paint(P.mask).xf(s * .15, .05, .03, 0, 0, 90).loft([[-.02, .045, .045], [.02, .045, .045]], 8); }
      B.paint(P.dark).xf().strut([.05, .18, -.09], [.1, .1, -.25], .025, .022, 6); B.strut([.1, .1, -.25], [.13, -.16, -.27], .022, .02, 6); B.strut([.13, -.16, -.27], [.18, -.3, -.2], .02, .012, 6);
      B.on('chest').paint('#8a7c58'); for (const y of [-.22, -.14, -.05, .03]) B.xf(0, y, .005, 6, 0, y * 60).loft([[-.012, .185, .15], [.012, .185, .15]], 11, { cap: 0 });
      crust('chest', 7, -.12, .2, -.06, .12, 1.2); crust('head', 5, .06, .2, -.02, .07);
    }
    if (isH) { // dock hauler: boiler torso, buried head, bulkhead door for a shield, winch-hook fist
      B.on('chest').paint(P.metal).xf(0, .02, 0).loft([[-.2, .27, .22], [-.05, .32, .26], [.18, .34, .27], [.32, .24, .2], [.36, .12, .12]], 12); B.paint(P.leather); for (const y of [-.12, .1]) B.xf(0, y, 0).loft([[-.02, .335, .275], [.02, .335, .275]], 12, { cap: 0 }); B.paint('#a06a45'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; B.xf(Math.sin(a) * .325, .2, Math.cos(a) * .262).box(.028, .028, .028); }
      B.paint(P.dark).xf(-.12, .15, -.28, -10).loft([[-.3, .07, .07], [.3, .065, .065], [.36, .09, .09]], 8); B.xf(.12, .1, -.28, -10).loft([[-.25, .06, .06], [.22, .055, .055], [.27, .08, .08]], 8);
      B.on('head').paint(P.mask).xf(0, -.02, .06).loft([[-.12, .1, .1], [-.02, .125, .13], [.08, .115, .12], [.14, .05, .06]], 8); B.paint(P.dark).xf(0, .02, .175).box(.17, .05, .03); B.paint(P.eye[0], P.eye[1]); for (const s of L) B.xf(s * .05, .02, .192).box(.04, .022, .01);
      for (const s of L) B.on(s > 0 ? 'armL' : 'armR').paint(P.metal).xf(s * .05, .05, 0, 0, 0, s * -24).loft([[-.16, .14, .17], [-.02, .17, .2], [.08, .1, .12]], 8, { cap: 2 });
      B.on('foreL').paint('#6d3f28').xf(.09, -.16, .1, 0, 0, 0); // the door
      B.box(.76, 1.16, .07, 1, 1, .9); B.paint('#8a5638').xf(.09, -.16, .145).box(.62, 1.0, .03, 1, 1, 1); B.paint(P.dark).xf(.09, .1, .15, 90).loft([[0, .13, .13], [.035, .12, .12]], 12); B.paint('#3f5e5c').xf(.09, .1, .172, 90).loft([[0, .095, .095], [.02, .09, .09]], 12); B.paint(P.metal); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; B.xf(.09, -.36, .19).strut([0, 0, 0], [Math.sin(a) * .13, Math.cos(a) * .13, 0], .014, .014, 5); } for (const s of L) for (const y of [-.58, -.16, .26]) B.xf(.09 + s * .335, y, .15).box(.07, .12, .06);
      crust('foreL', 9, .1, -.7, .15, .3, 1.2); crust('chest', 9, .1, .3, -.1, .2, 1.4);
    }
    if (isF) { // it wears the house it walked home to
      B.on('chest').paint('#4e4132'); for (let i = 0; i < 5; i++) B.xf(-.24 + i * .12, .2 + (i % 2) * .05, -.3, -9, 0, (i - 2) * -5).box(.105, .92 + (i * 7 % 3) * .1, .035, .9, 1); B.paint('#33291f'); for (const y of [-.05, .38]) B.xf(0, y, -.275, -9, 0, 3).box(.66, .06, .05);
      B.paint(P.metal).xf(0, .66, -.3, 24).box(.86, .035, .42); B.xf(.02, .63, -.12, -16).box(.8, .035, .3); B.paint('#2a241e').xf(.24, .82, -.34).loft([[-.16, .05, .05], [.18, .045, .045], [.2, .065, .065]], 7);
      B.paint('#ff8a2b', 2.4).xf(-.12, .3, -.325, -9).box(.16, .2, .02); B.paint('#33291f').xf(-.12, .3, -.34, -9).box(.018, .22, .02); B.xf(-.12, .3, -.34, -9).box(.18, .018, .02);
      B.on('armL').paint('#4e4132').xf(.1, -.06, 0, 0, 0, 12).box(.05, .46, .34); B.paint(P.metal).xf(.135, -.02, .1).box(.03, .05, .05); B.on('armR').paint(P.metal).xf(-.05, .03, 0, 0, 0, -20).loft([[-.15, .1, .13], [.06, .06, .07]], 7);
      crust('armL', 8, .08, .1, 0, .13, 1.5); crust('tail', 6, 0, -.1, -.05, .1, 1);
    }
    // two loose strips behind the shoulders
    if (!isH) { const col = isD ? '#59604f' : P.cloth; B.at(0).xf(); const a = B.idxOf('scarf'), b = B.idxOf('scarf2'); for (const [x, l] of [[.0, .62], [.11, .46]]) { B.blend = q => { const t = clamp((1.56 - q.y) / .5, 0, 1); return t < .5 ? [3, a, t * 2] : [a, b, t * 2 - 1]; }; for (let i = 0; i < 5; i++) { const t = i / 5, u = (i + 1) / 5, W = .05, z = -.15 - (me ? .16 : .06), p = (q, s) => [x + s * W * (1 - q * .4) + Math.sin(q * 4) * .02, 1.56 - l * q - (q > .95 ? s * .04 : 0), z * Math.min(1, .5 + q * 2)]; B.paint(col).quad(p(t, -1), p(t, 1), p(u, 1), p(u, -1)); B.quad(p(u, -1), p(u, 1), p(t, 1), p(t, -1)); } } }
  };
}

// Weapons point along +Z from the grip.
const WG = {};
export const REACH = { cutter: 1.12, maul: 1.3, pike: 1.95, fist: .5, hook: .75 };
function weaponGeo(k) {
  if (WG[k]) return WG[k]; const B = new Builder(), st = '#8b8f8a', dk = '#1d1b19', wr = '#5a4630'; B.xf(0, 0, 0, 90);
  const ax = () => B.xf(0, 0, 0, 90);
  if (k === 'cutter') { // hull-breaker's blade: heavy spine, chipped edge that still runs hot-white
    B.paint(wr).loft([[-.13, .02, .024], [.13, .017, .02]], 6); B.paint(dk).loft([[-.17, .03, .03], [-.13, .024, .028]], 6); B.paint('#6f5236').xf(0, 0, .15).box(.05, .15, .05, .8, 1, .3);
    const pr = [[.17, -.03, .045], [.3, -.045, .05], [.62, -.055, .05], [.68, -.03, .05], [.76, -.06, .05], [1.02, -.055, .045], [1.12, .035, .05]]; B.xf();
    for (let i = 0; i < pr.length - 1; i++) { const [z, a, b] = pr[i], [y, c, d] = pr[i + 1], T = .014, ea = a - .02, ec = c - .02; for (const s of [1, -1]) { const q = (A, C, D, E) => s > 0 ? B.quad(A, C, D, E) : B.quad(E, D, C, A); B.paint('#5e6362'); q([s * T, b, z], [s * T, a, z], [s * T, c, y], [s * T, d, y]); B.paint('#dfe9e6', .5); q([s * T, a, z], [0, ea, z], [0, ec, y], [s * T, c, y]); } B.paint(dk).quad([-T, b, z], [T, b, z], [T, d, y], [-T, d, y]); }
    B.paint('#7a4d33').xf(0, .05, .34).box(.036, .03, .26); 
  } else if (k === 'maul') {
    B.paint(wr).loft([[-.35, .02, .02], [.95, .022, .022]], 7); B.paint(dk); for (const y of [-.2, -.05, .1, .7]) B.loft([[y, .028, .028], [y + .05, .028, .028]], 7);
    B.paint(st).xf(0, 0, 1.06, 0, 0, 0).box(.2, .4, .22, 1, .9, .25); B.paint('#6e4630').xf(0, .24, 1.06).box(.25, .1, .26, .9, .9, .3); B.xf(0, -.24, 1.06).box(.17, .14, .18, 1.2, 1.2, .3); B.paint(dk).xf(0, 0, 1.06).box(.23, .09, .25); B.paint(st).xf(0, 0, 1.17, 90).loft([[0, .05, .05], [.2, .004, .004]], 5);
  } else if (k === 'pike') {
    B.paint(wr).loft([[-.75, .018, .018], [1.3, .02, .02]], 7); B.paint(dk); for (const y of [-.1, .35, 1.1]) B.loft([[y, .026, .026], [y + .12, .026, .026]], 7); B.paint(st); B.loft([[1.25, .034, .034], [1.42, .03, .05], [1.62, .012, .062], [1.95, .002, .004]], 6); for (const s of [1, -1]) B.xf(0, 0, 0).strut([0, s * .03, 1.5], [0, s * .13, 1.28], .016, .004, 5); B.paint('#8a7c58').xf(0, 0, 1.18).box(.06, .06, .1);
  } else if (k === 'hook') { B.paint(dk).loft([[-.05, .05, .05], [.35, .045, .045]], 7); B.paint('#7a4d33').xf(0, 0, .42).box(.22, .26, .2, 1, 1, .3); B.paint(st); const c = [[0, 0, .5], [0, .02, .72], [0, -.1, .86], [0, -.26, .82], [0, -.32, .68]]; B.xf(); for (let i = 0; i < 4; i++) B.strut(c[i], c[i + 1], .05 - i * .01, .042 - i * .012, 6); }
  return WG[k] = B.geometry(false);
}
let wMat;

const AT = { light1: 'cut1', light2: 'cut2', light3: 'over', heavy: 'over', dash: 'thrust', slash: 'cut1', lunge: 'rake', bash: 'bash', slam: 'over', sweep: 'sweep', throw: 'throw', toss: 'throw', gather: 'over', hearth: 'rake' };
const AW = { pike: { light1: 'thrust', light2: 'sweep', light3: 'thrust', heavy: 'thrust' }, maul: { light1: 'sweep', light2: 'cut2', light3: 'over' } };
const ALIAS = { die: 'death', hit: 'hurt', heal: 'drink', dodge: 'roll', kneel: 'rest', place: 'reach', interact: 'reach' };
const _t = new Float32Array(N), _q = new THREE.Quaternion(), _e = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();

export class Body extends Rig {
  constructor(kind) {
    const S = SHAPE[kind] || SHAPE.player; super(spec(S), build(kind, PAL[kind] || PAL.player, S), S[5]);
    this.kind = kind; this.S = S; this.cur = Float32Array.from(stand); this.phase = Math.random() * 6; this.sp = 0; this.fw = 1; this.sd = 0; this.lag = [0, 0, 0]; this.last = ''; this.w = null; this.weapon = '';
    this.base = Float32Array.from(guard); if (kind === 'drifter') { const b = this.base; b[ch('sp', 0)] = 26; b[ch('ch', 0)] = 20; b[ch('hd', 0)] = -30; b[ch('aL', 0)] = -44; b[ch('aR', 0)] = -40; b[ch('fL', 0)] = -40; b[ch('fR', 0)] = -44; b[DROP] = .05; }
    if (kind === 'hauler') { const b = this.base; b.set(ACTS_SHIELD); }
    this.calm = Float32Array.from(kind === 'drifter' || kind === 'hauler' ? this.base : stand); if (kind === 'husk' || kind === 'firsthome') { const c = this.calm; c[ch('sp', 0)] = 12; c[ch('ch', 0)] = 10; c[ch('hd', 0)] = -20; c[ch('aL', 0)] = -4; c[ch('fL', 0)] = -6; c[ch('fR', 0)] = -8; c[ch('hR', 0)] = 58; }
    this.setWeapon(kind === 'hauler' ? 'hook' : kind === 'drifter' ? '' : 'cutter');
  }
  setWeapon(k) { if (k === this.weapon) return; this.weapon = k; if (this.w) this.w.removeFromParent(); this.w = null; if (!k || !REACH[k]) return; wMat ||= weaponMat(); this.w = new THREE.Mesh(weaponGeo(k), wMat); this.w.castShadow = true; this.w.position.set(0, -.055, .03); this.bone.handR.add(this.w); }
  tipWorld(out) { return this.w ? this.world('handR', out, 0, -.055, REACH[this.weapon]) : this.world('handR', out, 0, -.38, .17); }
  midWorld(out) { return this.w ? this.world('handR', out, 0, -.055, REACH[this.weapon] * .35) : this.world('handR', out, 0, -.1, .02); }
  /** a: actor fields; dt seconds; vx,vz measured world velocity */
  apply(a, dt, vx, vz) {
    this.tick(dt); const k = this.scale, yaw = a.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw), T = _t, c = this.cur, time = this.time;
    const f = (vx * sy + vz * cy) / k, s = (vx * cy - vz * sy) / k, spd = Math.min(8, Math.hypot(f, s)), q = 1 - Math.exp(-10 * dt); this.sp += (spd - this.sp) * q; this.fw += (f - this.fw) * q; this.sd += (s - this.sd) * q;
    if (a.weapon && this.kind !== 'drifter' && this.kind !== 'hauler') this.setWeapon(a.weapon);
    let [name, ph] = (a.pose || 'idle').split('.'), p = clamp(+a.p || 0, 0, 1); name = ALIAS[name] || name; const alert = a.lock || a.alert || (a.state && a.state !== 'idle' && a.state !== 'loiter' && a.state !== 'wander');
    const loco = name === 'idle' || name === 'walk' || name === 'run' || name === 'guard' || name === 'walkhome', base = name === 'guard' || (alert && this.kind !== 'player') || this.kind === 'drifter' || this.kind === 'hauler' ? this.base : this.armed > 0 ? this.base : this.calm; let rate = 13, gait = 0;
    this.armed = AT[name] ? 4 : (this.armed || 0) - dt;
    const key = AT[name] && ((AW[this.weapon] || {})[name] || (this.kind === 'drifter' && name === 'light1' ? 'cut1' : AT[name]));
    if (key) { let phase = ph, pp = p; if (!ph) { if (p < .4) { phase = 'wind'; pp = p / .4; } else if (p < .6) { phase = 'strike'; pp = (p - .4) / .2; } else { phase = 'recover'; pp = (p - .6) / .4; } } rate = attack(T, key, phase, pp, base, time); this.strike = phase === 'strike'; }
    else if (ACTS[name]) { rate = ACTS[name](T, p, name === 'roll' || name === 'backstep' ? this.base : base); this.strike = false; }
    else { T.set(base); gait = 1; this.strike = false; }
    if (!ACTS[name] || name === 'shield') { const b = Math.sin(time * 1.7), mv = clamp(this.sp / 1.2, 0, 1); T[ch('ch', 0)] += b * 1.8; T[ch('aL', 2)] += b * 1.2; T[ch('aR', 2)] -= b * 1.2; if (!gait) gait = name === 'shield' ? 1 : .0; if (gait && mv > .02) this.gait(T, mv, dt); else this.phase += (Math.round(this.phase / Math.PI) * Math.PI - this.phase) * q; }
    if (this.weapon === 'maul' || this.weapon === 'pike') { if (!ACTS[name] && this.sp < 5) T[IK] = 1; } else if (key && ATTACKS[key][2]) T[IK] = 1;
    if (this.last !== name) { this.last = name; if (c[0] > 200) c[0] -= 360; }
    const r = name === 'roll' ? 1 : 1 - Math.exp(-rate * dt); for (let i = 0; i < N; i++) c[i] += (T[i] - c[i]) * r;
    for (let i = 0; i < J.length; i++) this.bone[BONE[J[i]]].rotation.set(c[i * 3] * D2R, c[i * 3 + 1] * D2R, c[i * 3 + 2] * D2R);
    // stand on the lowest foot, unless lying
    const h = c[0], leg = n => { const t = (c[ch('t' + n, 0)] + h) * D2R, u = t + c[ch('s' + n, 0)] * D2R; return .04 * Math.cos(h * D2R) + .44 * Math.cos(t) + .42 * Math.cos(u) + .055; }, lie = clamp(c[LIE], 0, 1);
    this.bone.hips.position.y = (Math.max(leg('L'), leg('R')) - c[DROP]) * (1 - lie) + c[Y] * lie;
    for (const n of ['L', 'R']) this.bone['foot' + n].rotation.x = clamp(-(h + c[ch('t' + n, 0)] + c[ch('s' + n, 0)]), -50, 40) * D2R * (1 - lie) + lie * .7;
    // cloth: lags behind motion, never cuts through the thighs
    const L = this.lag, w1 = Math.sin(time * 2.1) * 3 + Math.sin(time * 5.3) * 1.5; L[0] += ((clamp(this.fw * 8, -14, 52) + w1) - L[0]) * (1 - Math.exp(-7 * dt)); L[1] += (L[0] - L[1]) * (1 - Math.exp(-6 * dt)); L[2] += (this.sd * 5 - L[2]) * q;
    const hp = h % 360, up = lie > .5 ? 0 : -(hp > 180 ? hp - 360 : hp), tb = Math.max(L[0] + up, c[ch('tL', 0)] * .5, c[ch('tR', 0)] * .5, -4); this.bone.tail.rotation.set(tb * D2R, 0, -L[2] * D2R); this.bone.tail2.rotation.x = (L[1] * .5 + w1) * D2R;
    this.bone.flapL.rotation.set((Math.min(L[0] * .4 + up, c[ch('tL', 0)] * .72 + 6)) * D2R, 0, (7 - L[2] + w1 * .4) * D2R); this.bone.flapR.rotation.set((Math.min(L[0] * .4 + up, c[ch('tR', 0)] * .72 + 6)) * D2R, 0, (-7 - L[2] - w1 * .4) * D2R);
    const lean = -(c[ch('sp', 0)] + c[ch('ch', 0)]); this.bone.scarf.rotation.set(clamp(L[0] * 1.3 + lean * .8 + 8, -10, 95) * D2R, 0, w1 * 2 * D2R); this.bone.scarf2.rotation.set((L[1] * .5 + w1 * 2.4) * D2R, 0, w1 * 2 * D2R);
    if (c[IK] > .05 && this.w) this.twoHand(c[IK]);
  }
  gait(T, mv, dt) {
    const sp = this.sp, run = clamp((sp - 2.4) / 2.6, 0, 1), step = .62 + .17 * Math.min(sp, 6), d = clamp(this.fw / Math.max(.3, sp), -1, 1), sd = clamp(this.sd / Math.max(.3, sp), -1, 1); this.phase += dt * sp * Math.PI / step;
    const s = Math.sin(this.phase), c = Math.cos(this.phase), A = (18 + 24 * run + sp * 1.4) * mv, K = (34 + 56 * run) * mv, drift = this.kind === 'drifter', limp = this.kind === 'husk' || this.kind === 'firsthome' ? .72 : 1;
    const S = (j, v, w = mv) => { const i = ch(j, 0); T[i] += (v - T[i]) * w; };
    S('tL', -A * s * d - 8 * run - 5); S('tR', A * s * d * limp - 8 * run - 5); S('sL', 8 + K * Math.max(0, c * (d < -.2 ? -1 : 1)) + 14 * run * Math.max(0, -c)); S('sR', 8 + K * limp * Math.max(0, -c * (d < -.2 ? -1 : 1)) + 14 * run * Math.max(0, c));
    T[ch('tL', 2)] += sd * 16 * s * mv; T[ch('tR', 2)] += sd * 16 * -s * mv; T[ch('hp', 1)] = T[ch('hp', 1)] * (1 - mv * .6) + s * 7 * d * mv; T[ch('hp', 2)] += c * 2.5 * mv; T[ch('hp', 0)] += (3 + 9 * run) * d * mv; T[ch('ch', 1)] = T[ch('ch', 1)] * (1 - run) - s * 11 * d * mv; T[ch('hd', 1)] = T[ch('hd', 1)] * (1 - mv * .6); T[ch('hd', 0)] -= 8 * run;
    if (this.kind === 'hauler') return; const h = drift ? .5 : 1; T[ch('aL', 0)] += (A * .85 * s * d - 4) * h; T[ch('fL', 0)] += (-46 * run - 8) * h; T[ch('aR', 0)] += (-A * .5 * s * d + 14 * run) * h; T[ch('fR', 0)] += -14 * run; T[ch('hR', 0)] += 26 * run; T[ch('aR', 2)] -= 8 * run;
  }
  twoHand(w) { // two-bone IK: left hand to the haft
    const grip = this.weapon === 'pike' ? .5 : this.weapon === 'maul' ? .42 : -.09, B = this.bone; B.chest.updateWorldMatrix(true, false); this.world('handR', v1, 0, -.055, grip); B.chest.worldToLocal(v1); const sh = B.armL.position; v2.copy(v1).sub(sh); const a = this.S[3], b = this.S[4] + .05, d = clamp(v2.length(), .08, a + b - .004); v2.normalize();
    const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA); v3.set(.75, -.8, -.35).addScaledVector(v2, -v3.dot(v2)).normalize(); v4.copy(v2).multiplyScalar(cosA).addScaledVector(v3, sinA); // upper arm direction
    qa.setFromUnitVectors(DOWN, v4); B.armL.quaternion.slerp(qa, w); v2.multiplyScalar(d).addScaledVector(v4, -a).normalize().applyQuaternion(qb.copy(B.armL.quaternion).invert()); qa.setFromUnitVectors(DOWN, v2); B.foreL.quaternion.slerp(qa, w);
  }
}
const ACTS_SHIELD = (() => { const o = new Float32Array(N); ACTS.shield(o); return o; })();
function weaponMat() { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = glow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGl;').replace('#include <opaque_fragment>', 'outgoingLight += vGl;\n#include <opaque_fragment>'); }; return m; }
