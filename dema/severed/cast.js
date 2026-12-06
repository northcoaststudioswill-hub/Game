// The cast. Each entry sets a body, a face, a wardrobe and a way of moving.
import { V, B, RC, EL, n3, band, sst } from './si-build.js';

const wr = (x, y, z, a = .007, f = 1) => a * (n3(x * 16 * f, y * 34 * f, z * 16 * f) - .5) * 2;
const trousers = (c, col, t = .009) => ({ t, col, kind: 2, reg: (x, y) => Math.max(.058 * c.H - y, y - .565 * c.H, Math.abs(x) - .17 * c.H), fold: (x, y, z) => wr(x, y, z, .004) });
const shirt = (c, col, o = {}) => ({ t: .005, col, kind: 1, tape: o.tape, reg: (x, y, z) => Math.max((o.bot || .5) * c.H - y, y - (o.top || .852) * c.H, c.armCut(x, y, z, o.sleeve || .97)), fold: (x, y, z) => wr(x, y, z, .004) });
const jacket = (c, col, o = {}) => ({
  t: o.t || .013, col, kind: o.kind || 2, tape: o.tape, colFn: o.colFn, extra: o.extra,
  reg: (x, y, z) => {
    let r = Math.max((o.bot || .47) * c.H - y, y - (o.top || .868) * c.H, c.armCut(x, y, z, o.sleeve || .93));
    if (o.open) { const w = o.open * c.H * (.35 + sst(.5 * c.H, .86 * c.H, y) * 1.6); r = Math.max(r, Math.min(w - Math.abs(x), z)); }
    return r;
  }, fold: (x, y, z) => wr(x, y, z, o.fold || .0045)
});
const hoodUp = (c, col, o = {}) => {
  const hs = c.hs, hc = c.hc, deep = o.deep || 0, ex = [c.headEl(.03 + deep * .2), EL(B.chest, V(0, .838 * c.H, -.012 * c.H), V(.1 * c.H, .04 * c.H, .074 * c.H))];
  if (deep) ex.push(EL(B.head, hc.clone().add(V(0, .012 * hs, .045 * hs)), V(.1 * hs, .128 * hs, .125 * hs)));
  if (o.peak) ex.push(RC(B.hood, hc.clone().add(V(0, .08 * hs, -.03 * hs)), hc.clone().add(V(0, (.13 + o.peak) * hs, -.1 * hs)), .085 * hs, .02 * hs));
  const fc = hc.clone().add(V(0, -.012 * hs, (.085 + deep * .5) * hs)), fr = [(.068 - deep * .04) * hs, (.098) * hs, (.1 + deep * .25) * hs];
  return {
    t: 0, noBody: true, col, kind: o.kind || 2, extra: ex,
    reg: (x, y, z) => { const px = (x - fc.x) / fr[0], py = (y - fc.y) / fr[1], pz = (z - fc.z) / fr[2]; return Math.max(.79 * c.H - y, (1 - Math.sqrt(px * px + py * py + pz * pz)) * fr[0]); },
    fold: (x, y, z) => wr(x, y, z, .006)
  };
};
const cowl = (c, col) => ({ t: 0, noBody: true, col, kind: 2, extra: [EL(B.cowl, V(0, .848 * c.H, -.06 * c.H), V(.078 * c.H, .034 * c.H, .042 * c.H)), EL(B.chest, V(0, .845 * c.H, -.005 * c.H), V(.07 * c.H, .022 * c.H, .062 * c.H))], reg: (x, y, z) => -1, fold: (x, y, z) => wr(x, y, z, .008) });
const robe = (c, col, o = {}) => {
  const ex = [c.skirt(.6, .0, .092 * (o.w || 1), .168 * (o.flare || 1), 1.08)];
  for (let i = 0; i < 2; i++) ex.push(RC(B.farmL + i * 4, c.elb[i].clone().lerp(c.sh[i], .25), c.wr[i].clone().addScaledVector(c.dir[i], .05), .04, .074 * (o.bell || 1)));
  return {
    t: .022, col, kind: 3, extra: ex, colFn: o.colFn, reg: (x, y) => Math.max(.018 - y, y - .868 * c.H),
    fold: (x, y, z) => { const a = Math.atan2(x, z), lo = sst(.62 * c.H, .3 * c.H, y); return .013 * lo * Math.sin(a * (o.folds || 11) + n3(x * 4, y * 2.5, z * 4) * 4) + wr(x, y, z, .005); }
  };
};
const armTape = (c, i, at, hw = .014) => (x, y, z) => band(c.armT(x, y, z, i), at * c.H, hw * c.H) * (c.armR(x, y, z, i) < .075 * c.H ? 1 : 0);
const maxOf = (...f) => (x, y, z) => { let m = 0; for (const g of f) m = Math.max(m, g(x, y, z)); return m; };

const OLIVE = [.25, .29, .15], CRIM = [.4, .035, .04];

export const CAST = [
  {
    name: 'Clancy', H: 1.75, sw: 1, hw: 1, mass: .94, skin: [.8, .62, .52], iris: [.2, .13, .08], boots: [.07, .06, .05],
    face: { w: .97, jw: 1, ck: 1.06, br: 1, ns: 1.05, jl: 1.05, stubble: .28 }, hair: { style: 'messy', col: [.085, .065, .055] },
    control: .15,
    pieces: c => [trousers(c, [.075, .08, .075]), shirt(c, [.13, .13, .14]),
    jacket(c, OLIVE, {
      open: .03, tape: maxOf(
        (x, y, z) => band(z, -.004 * c.H, .017 * c.H) * band(Math.abs(x), .088 * c.H, .042 * c.H) * (y > .79 * c.H ? 1 : 0),
        armTape(c, 0, .09), armTape(c, 1, .115), armTape(c, 0, .235, .011),
        (x, y, z) => band(x, .058 * c.H, .011 * c.H) * band(y, .7 * c.H, .045 * c.H) * (z > 0 ? 1 : 0))
    }), cowl(c, [.2, .235, .12])],
    pers: { cad: 1.95, stride: .56, arm: 1, head: 1, slouch: .07, asym: .16, breath: .3, armRest: .6, elbow: .28, turn: 10, walk: 2.7, tilt: .05, restless: 1 },
    echo: { base: 0, cols: [[.75, .12, .1], [.08, .5, .62]], add: true }
  },
  {
    name: 'Torchbearer', H: 1.84, sw: 1.1, hw: 1.02, mass: 1.13, skin: [.72, .54, .44], iris: [.16, .12, .08], boots: [.09, .07, .05], tintFace: .8,
    face: { w: 1.03, jw: 1.1, ck: 1, br: 1.08, ns: 1, jl: 1 }, hair: { style: 'none' }, control: 0, zext: .28, prop: 'torch',
    pieces: c => [trousers(c, [.13, .11, .085], .011), shirt(c, [.07, .065, .06]),
    jacket(c, [.23, .24, .14], { t: .019, open: .018, bot: .31, extra: [c.skirt(.58, .3, .085, .115, 1.15)], tape: maxOf(armTape(c, 1, .1, .016), (x, y, z) => band(z, 0, .018 * c.H) * band(x, .09 * c.H, .04 * c.H) * (y > .79 * c.H ? 1 : 0)) }),
    hoodUp(c, [.2, .225, .125]),
    { t: .012, col: [.8, .64, .08], kind: 1, extra: [c.headEl(.0)], noBody: true, reg: (x, y, z) => Math.max(c.hc.y - .135 * c.hs - y, y - (c.hc.y - .012 * c.hs)), fold: (x, y, z) => wr(x, y, z, .003) + .026 }],
    pers: { cad: 1.5, stride: .5, arm: .7, head: .45, slouch: 0, asym: .05, breath: .2, armRest: .6, elbow: .2, turn: 6, walk: 2.4, tilt: 0, restless: .3, hold: 1 },
    echo: { base: 0, cols: [[.7, .4, .1], [.5, .3, .08]], add: true, stable: .4 }
  },
  {
    name: 'Nico', H: 1.98, sw: .92, hw: .95, mass: .9, arm: 1.06, skin: [.5, .47, .45], tintFace: .05, boots: [.03, .03, .03],
    face: { w: .94, jw: .92, ck: 1.1, jl: 1.12 }, hair: { style: 'none' }, control: .5, zext: .44, topExt: .22, bishop: true,
    pieces: c => [robe(c, CRIM, { colFn: (x, y, z) => (Math.abs(x) < .026 * c.H && z > 0 && y < .8 * c.H) ? [.03, .025, .03] : CRIM }),
    hoodUp(c, [.36, .03, .035], { deep: .22, peak: .17, kind: 3 })],
    pers: { cad: 1, stride: .2, arm: .08, head: .12, slouch: -.02, asym: 0, breath: .1, armRest: .55, elbow: .1, turn: 3, walk: 1.5, tilt: 0, restless: 0, still: 1 },
    echo: { base: .6, cols: [[.2, .012, .02], [.05, .004, .01]], add: false, tall: 1.07 }
  },
  {
    name: 'Keons', H: 1.86, sw: 1.12, hw: 1.06, mass: 1.22, skin: [.5, .47, .45], tintFace: .06, boots: [.03, .03, .03],
    face: { w: 1.06, jw: 1.1 }, hair: { style: 'none' }, control: .46, zext: .46, topExt: .1, bishop: true,
    pieces: c => [robe(c, [.3, .028, .034], { w: 1.12, flare: 1.08, bell: 1.15, folds: 8 }),
    { t: .046, col: [.47, .05, .05], kind: 3, reg: (x, y, z) => Math.max(.69 * c.H - y - .02 * Math.sin(Math.atan2(x, z) * 6), y - .872 * c.H, c.armCut(x, y, z, .5)), fold: (x, y, z) => wr(x, y, z, .008, .6) },
    hoodUp(c, [.33, .03, .035], { deep: .16, kind: 3 })],
    pers: { cad: .9, stride: .22, arm: .05, head: .1, slouch: .03, asym: 0, breath: .12, armRest: .5, elbow: .1, turn: 3, walk: 1.4, tilt: 0, restless: 0, still: 1, clasp: 1 },
    echo: { base: .45, cols: [[.17, .012, .02], [.05, .004, .01]], add: false, tall: 1.03 }
  },
  {
    name: 'Citizen', H: 1.66, sw: .95, hw: 1, mass: 1.05, skin: [.7, .58, .52], iris: [.3, .32, .34], boots: [.2, .2, .2],
    face: { w: 1, jw: .96, ck: .95, br: .95, ns: 1.1, jl: .98, mw: .95 }, hair: { style: 'short', col: [.36, .36, .37], line: .012 }, control: .0, zext: .26,
    pieces: c => [trousers(c, [.3, .31, .32]), jacket(c, [.43, .44, .45], { t: .011, kind: 1, bot: .4, top: .862, sleeve: .96, fold: .005, extra: [c.skirt(.58, .39, .082, .1, 1.12)] })],
    pers: { cad: 1.5, stride: .34, arm: .3, head: .2, slouch: .1, asym: .03, breath: .2, armRest: .62, elbow: .12, turn: 5, walk: 1.8, tilt: 0, restless: .1, headDown: .22, k: .55 },
    echo: { base: 0, cols: [[.3, .3, .32], [.15, .15, .17]], add: true }
  },
  {
    name: 'Bandito', H: 1.68, sw: .9, hw: 1.08, mass: .92, skin: [.6, .43, .33], iris: [.12, .09, .06], boots: [.1, .075, .05],
    face: { w: .96, jw: .9, ck: 1.08, br: .85, ns: .92, jl: .96, mw: 1.05 }, hair: { style: 'long', col: [.06, .045, .04] }, control: 0, zext: .26,
    pieces: c => [trousers(c, [.1, .1, .105]), shirt(c, [.3, .2, .13], { tape: armTape(c, 0, .25, .013) }),
    jacket(c, [.22, .26, .14], { t: .012, sleeve: .5, open: .045, colFn: (x, y, z) => n3(x * 9 + 2, y * 9, z * 9) > .62 ? [.3, .22, .14] : [.22, .26, .14], tape: (x, y, z) => band(y, .66 * c.H, .012 * c.H) * band(x, -.06 * c.H, .03 * c.H) * (z > 0 ? 1 : 0) }),
    { t: 0, noBody: true, col: [.78, .62, .09], kind: 1, extra: [EL(B.chest, V(0, .842 * c.H, .004 * c.H), V(.068 * c.H, .03 * c.H, .066 * c.H)), RC(B.scarf1, c.J.scarf1, c.J.scarf2, .03, .024, 1, .5), RC(B.scarf2, c.J.scarf2, c.J.scarf2.clone().add(V(.005, -.1 * c.H, 0)), .024, .02, 1, .45)], reg: () => -1, fold: (x, y, z) => wr(x, y, z, .007) }],
    pers: { cad: 2.1, stride: .55, arm: 1.1, head: 1.2, slouch: .02, asym: -.1, breath: .28, armRest: .6, elbow: .3, turn: 11, walk: 2.6, tilt: -.06, restless: .8 },
    echo: { base: 0, cols: [[.7, .5, .1], [.1, .45, .5]], add: true }
  }
];

// Game-only cast: Dema citizens who stopped fighting, and the Choir that guards the districts.
export const FAITHFUL = {
  name: 'Faithful', H: 1.7, sw: .96, hw: 1, mass: 1, skin: [.62, .57, .54], iris: [.4, .05, .05], boots: [.16, .16, .16], cell: .017,
  face: { w: 1, jw: .95, ck: 1.05, br: .9, ns: 1.05, jl: 1 }, hair: { style: 'none' }, control: .42, zext: .36,
  pieces: c => [trousers(c, [.26, .27, .28]), robe(c, [.44, .45, .46], { w: .95, flare: .8, bell: .85, folds: 7 }), hoodUp(c, [.38, .39, .4], { deep: .08 })],
  pers: { cad: 1.6, stride: .36, arm: .25, head: .15, slouch: .12, asym: 0, breath: .15, armRest: .62, elbow: .12, turn: 7, walk: 1.8, tilt: 0, restless: 0, headDown: .15, k: .6 },
  echo: { base: .08, cols: [[.35, .05, .05], [.15, .15, .17]], add: false }
};
export const BRUTE = {
  name: 'Choir Brute', H: 2.1, sw: 1.25, hw: 1.1, mass: 1.45, arm: 1.05, skin: [.55, .5, .48], boots: [.05, .05, .05], cell: .018,
  face: { w: 1.1, jw: 1.15 }, hair: { style: 'none' }, control: .55, zext: .46, topExt: .14,
  pieces: c => [robe(c, [.3, .3, .31], { w: 1.2, flare: 1.15, bell: 1.2, folds: 9 }), hoodUp(c, [.26, .26, .27], { deep: .14, peak: .05 })],
  pers: { cad: 1.1, stride: .3, arm: .15, head: .1, slouch: .1, asym: 0, breath: .2, armRest: .55, elbow: .2, turn: 4, walk: 1.4, tilt: 0, restless: 0, k: .7 },
  echo: { base: .25, cols: [[.18, .02, .02], [.06, .06, .07]], add: false, tall: 1.03 }
};
