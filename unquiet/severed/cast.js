// The cast of Unquiet. Each entry sets a body, a face, a wardrobe and a way of moving.
// Wraps (the 'tape' channel) are signal wire, coloured by G.uTapeCol in si-mat.js.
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
  }, fold: (x, y, z) => wr(x, y, z, o.fold || .0045) + (o.shape ? o.shape(x, y, z) : 0) // shape: where the cut stands off the body or draws in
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
  // trim: a band at the hem with a second line above it, and cuffs, in the wearer's accent. A Cantor's robe also has a stole
  // down the front: a dark strip edged in the accent, with a row of bright lozenges, one for each of the seven seats and then again.
  const base = o.colFn || (() => col), T = o.trim, H = c.H, hi = T && T.map(v => Math.min(1, v * 1.45 + .08)), lo = T && T.map(v => v * .42);
  const colFn = !T ? o.colFn : (x, y, z) => {
    if (y < .05 * H || band(y, .08 * H, .0055 * H) > .3) return T;
    for (let i = 0; i < 2; i++) { const t = c.armT(x, y, z, i) / c.armLen; if (t > .2 && c.armR(x, y, z, i) < .11 * H) { if (t > .87) return T; break; } }
    if (o.stole && z > 0 && Math.abs(x) < .026 * H && y > .1 * H && y < .79 * H) { const m = ((y / H - .1) / .0985) % 1; return Math.hypot(x / H / .015, (m - .5) / .2) < 1 ? hi : Math.abs(x) > .019 * H ? T : lo; }
    return base(x, y, z); };
  return {
    t: .022, col, kind: 3, extra: ex, colFn, reg: (x, y) => Math.max(.018 - y, y - .868 * c.H),
    fold: (x, y, z) => { const a = Math.atan2(x, z), lo = sst(.62 * c.H, .3 * c.H, y); return .013 * lo * Math.sin(a * (o.folds || 11) + n3(x * 4, y * 2.5, z * 4) * 4) + wr(x, y, z, .005); }
  };
};
const armTape = (c, i, at, hw = .014) => (x, y, z) => band(c.armT(x, y, z, i), at * c.H, hw * c.H) * (c.armR(x, y, z, i) < .075 * c.H ? 1 : 0);
const maxOf = (...f) => (x, y, z) => { let m = 0; for (const g of f) m = Math.max(m, g(x, y, z)); return m; };

const RUST = [.36, .17, .08], INDIGO = [.11, .08, .24], BONE = [.74, .72, .67];
const STRAP = [.2, .12, .07], BRASS = [.7, .52, .2];
// Ode's kit, painted onto the cloth: a satchel strap from the left shoulder to the right hip, a belt, wraps at the knees
const odeStrap = (c, x, y) => { const d = (y - .8 * c.H) - (x - .09 * c.H) * 1.55; return Math.abs(d) < .028 * c.H && y > .5 * c.H && y < .84 * c.H; };
const odeBelt = (c, y) => Math.abs(y - .535 * c.H) < .013 * c.H;
// a burn on the coat for each Cantor silenced (ODE_LOOK.burns, 0 to 4): a scorched patch with a ragged, ember-brown edge
const BURNS = [[-.058, .7, 1], [.05, .66, -1], [-.05, .585, -1], [.062, .655, 1], [.03, .6, 1], [-.035, .63, -1], [.045, .72, -1]], SCORCH = [.035, .03, .03], SINGE = [.3, .13, .04];
const odeBurn = (c, x, y, z) => { const n = ODE_LOOK.burns || 0; for (let i = 0; i < n && i < 7; i++) { const B = BURNS[i]; if (z * B[2] < 0) continue; const dx = x / c.H - B[0], dy = y / c.H - B[1], an = Math.atan2(dy, dx), r = Math.hypot(dx, dy * .85) / (1 + .22 * Math.sin(an * 3 + i * 2) + .12 * Math.sin(an * 7 + i)); if (r < .019) return SCORCH; if (r < .027) return SINGE; } return null; };
// the coat's tailoring. Shape: drawn in at the belt, flared below it, a collar that stands, shoulders with something in them.
const odeShape = (c, x, y, z) => { const yn = y / c.H, ax = Math.abs(x) / c.H; return sst(.525, .43, yn) * .011 - .0055 * Math.exp(-(((yn - .535) / .028) ** 2)) + sst(.83, .86, yn) * (ax < .085 ? .009 : 0) + (yn > .795 && yn < .845 && ax > .065 ? .004 : 0); };
// Trim: a facing down both front edges, a hem band, cuffs, a yoke seam, pocket flaps with a brass button, patches at the elbows
const odeTrim = (c, x, y, z) => {
  const H = c.H, col = ODE_LOOK.coat, dk = col.map(v => v * .5), lt = col.map(v => Math.min(1, v * 1.22 + .015)), ax = Math.abs(x);
  for (let i = 0; i < 2; i++) { const t = c.armT(x, y, z, i) / c.armLen; if (t > .16 && c.armR(x, y, z, i) < .075 * H) { if (t > .85) return dk; if (z < -.004 * H && Math.abs(t - .53) < .075) return STRAP; return null; } }
  if (y < .438 * H) return dk;
  const w = .03 * H * (.35 + sst(.5 * H, .86 * H, y) * 1.6); if (z > 0 && ax > w && ax < w + .015 * H) return dk;
  if (z > 0 && ax > .046 * H && ax < .102 * H && y > .456 * H && y < .502 * H) return Math.hypot(ax - .074 * H, y - .472 * H) < .0085 * H ? BRASS : y > .49 * H || ax < .052 * H || ax > .096 * H ? dk : lt;
  if (Math.abs(y - .79 * H) < .0065 * H && ax < .11 * H) return dk;
  return null;
};
// the legs: cloth wound round the shins, a patch pocket on the outside of the left thigh
const odeLegs = (c, x, y, z) => { const H = c.H, L = ODE_LOOK.legs; if (y > .075 * H && y < .215 * H) return ((y / H - .075) / .028) % 1 < .5 ? L.map(v => v * 1.45 + .02) : L.map(v => v * .8);
  if (x > .045 * H && y > .325 * H && y < .395 * H && z > -.035 * H && z < .04 * H) return y > .383 * H ? L.map(v => v * .6) : L.map(v => v * 1.4 + .015); return null; };
const odeKnee = (c, x, y, z) => Math.abs(y - .3 * c.H) < .012 * c.H || Math.abs(y - .27 * c.H) < .006 * c.H;

// Ode's coats, unlocked at the gear case. The look is read when Ode is built, so changing it means building Ode again.
export const COATS = {
  rust: { n: 'Rust jacket', s: 'what Ode woke up in', coat: [.36, .17, .08], cowl: [.08, .2, .2], legs: [.1, .1, .11], shirt: [.2, .19, .17] },
  signal: { n: 'Signal coat', s: 'Static teal, for breaking a gate', coat: [.05, .27, .26], cowl: [.36, .17, .08], legs: [.09, .09, .1], shirt: [.16, .15, .14] },
  night: { n: 'Night run', s: 'black on black, for slipping past the Cantors', coat: [.05, .05, .06], cowl: [.13, .09, .27], legs: [.06, .06, .07], shirt: [.1, .1, .1] },
  stage: { n: 'Lamplighter red', s: 'the red the lampbearers wore on the last loud night', coat: [.42, .05, .06], cowl: [.04, .04, .04], legs: [.08, .08, .09], shirt: [.7, .68, .62] },
  grey: { n: 'Broken grey', s: 'a Halcyon grey, worn under four rules and torn open at the top', coat: [.34, .33, .35], cowl: [.42, .3, .62], legs: [.1, .1, .12], shirt: [.7, .68, .66] },
  dawn: { n: 'Dawn coat', s: 'the colour the sky went the morning the hum stopped', coat: [.62, .38, .14], cowl: [.05, .3, .28], legs: [.12, .1, .1], shirt: [.78, .74, .66] },
  glaze: { n: 'Unglazed', s: 'porcelain white, worn as a dare', coat: [.74, .72, .67], cowl: [.3, .16, .5], legs: [.16, .16, .17], shirt: [.12, .12, .13] }
};
export const ODE_LOOK = { ...COATS.rust };
export const CAST = [
  {
    name: 'Ode', cell: .013, bootTrim: [.34, .22, .12], H: 1.74, sw: .98, hw: 1, mass: .92, skin: [.66, .47, .36], iris: [.12, .3, .28], boots: [.07, .06, .05],
    toon: 1, face: { w: .98, jw: .86, ck: 1, br: .9, ns: .92, jl: .95, mw: .98, stubble: 0 }, hair: { style: 'fluffy', col: [.15, .09, .06], line: -.012 },
    control: 0,
    pieces: c => [{ ...trousers(c, ODE_LOOK.legs), colFn: (x, y, z) => odeBelt(c, y) ? (Math.abs(x) < .018 * c.H && z > 0 ? BRASS : STRAP) : odeKnee(c, x, y, z) ? STRAP : odeLegs(c, x, y, z) || ODE_LOOK.legs },
    shirt(c, ODE_LOOK.shirt),
    jacket(c, ODE_LOOK.coat, {
      open: .03, bot: .42, shape: (x, y, z) => odeShape(c, x, y, z), colFn: (x, y, z) => odeStrap(c, x, y) ? STRAP : odeBelt(c, y) && z > 0 ? (Math.abs(x) < .02 * c.H ? BRASS : STRAP) : odeBurn(c, x, y, z) || odeTrim(c, x, y, z) || ODE_LOOK.coat, tape: maxOf(
        armTape(c, 0, .07, .01), armTape(c, 0, .1, .008), armTape(c, 1, .2, .01),
        (x, y, z) => band(y, .62 * c.H, .009 * c.H) * (z > 0 && x < 0 ? 1 : 0))
    }), cowl(c, ODE_LOOK.cowl),
    // the satchel: worn leather at the right hip, its flap a shade darker, a brass stud
    { t: 0, noBody: true, col: STRAP, kind: 5, extra: [EL(B.pelvis, V(-.112 * c.H, .49 * c.H, -.012 * c.H), V(.026 * c.H, .052 * c.H, .062 * c.H))], reg: () => -1,
      colFn: (x, y, z) => Math.hypot(x + .136 * c.H, y - .5 * c.H, z + .01 * c.H) < .009 * c.H ? BRASS : y > .505 * c.H ? [.13, .08, .05] : STRAP, fold: (x, y, z) => wr(x, y, z, .002) },
    // a scarf tail in the cowl's colour, loose enough to fly
    { t: 0, noBody: true, col: ODE_LOOK.cowl, kind: 1, extra: [RC(B.scarf1, c.J.scarf1, c.J.scarf2, .026, .022, 1, .45), RC(B.scarf2, c.J.scarf2, c.J.scarf2.clone().add(V(.008, -.09 * c.H, .004)), .022, .016, 1, .4)], reg: () => -1, fold: (x, y, z) => wr(x, y, z, .006) }],
    pers: { cad: 1.95, stride: .56, arm: 1, head: 1, slouch: .07, asym: .16, breath: .3, armRest: .6, elbow: .28, turn: 10, walk: 2.7, tilt: .05, restless: 1 },
    echo: { base: 0, cols: [[.1, .6, .55], [.75, .45, .12]], add: true }, prop: 'rattle', fidget: ['checkWrap', 'torchSpin', 'rollNeck', 'lookBack', 'warmHand', 'tapBeat', 'lampLook', 'lampHigh', 'anxTwitch', 'rubNeck', 'clench', 'breathe', 'anxTwitch']
  },
  {
    name: 'Calder', H: 1.82, sw: 1.08, hw: 1.02, mass: 1.1, skin: [.42, .29, .22], iris: [.1, .08, .06], boots: [.09, .07, .05], tintFace: .85,
    face: { w: 1.02, jw: 1.08, ck: 1.04, br: 1.06, ns: .96, jl: 1.02, stubble: .5 }, hair: { style: 'none' }, control: 0, zext: .28, prop: 'lamp', lampCol: [.25, .95, .85],
    pieces: c => [trousers(c, [.12, .11, .1], .011), shirt(c, [.06, .06, .06]),
    jacket(c, [.15, .14, .13], { t: .019, open: .018, bot: .31, extra: [c.skirt(.58, .3, .085, .115, 1.15)], tape: armTape(c, 1, .1, .02) }),
    hoodUp(c, [.06, .17, .18]),
    { t: .012, col: [.5, .28, .13], kind: 1, extra: [c.headEl(.0)], noBody: true, reg: (x, y, z) => Math.max(c.hc.y - .135 * c.hs - y, y - (c.hc.y - .012 * c.hs)), fold: (x, y, z) => wr(x, y, z, .003) + .026 }],
    pers: { cad: 1.5, stride: .5, arm: .7, head: .45, slouch: 0, asym: .05, breath: .2, armRest: .6, elbow: .2, turn: 6, walk: 2.4, tilt: 0, restless: .3, hold: 1 },
    echo: { base: 0, cols: [[.1, .5, .45], [.08, .3, .3]], add: true, stable: .4 }, fidget: ['lookOut', 'lampLift', 'npcBreath', 'npcShift', 'lampLift']
  },
  {
    name: 'Hollis', H: 2.0, sw: .92, hw: .95, mass: .9, arm: 1.06, skin: [.82, .8, .76], tintFace: .9, boots: [.03, .03, .03],
    face: { w: .94, jw: .92, ck: 1.1, jl: 1.12 }, hair: { style: 'none' }, control: .9, zext: .44, topExt: .18, cantor: true,
    pieces: c => [robe(c, INDIGO, { trim: [.5, .37, .14], colFn: (x, y, z) => (Math.abs(x) < .02 * c.H && z > 0 && y < .8 * c.H) ? [.5, .37, .14] : INDIGO }),
    hoodUp(c, [.14, .1, .3], { deep: .12, peak: .06, kind: 3 })],
    pers: { cad: 1, stride: .2, arm: .08, head: .12, slouch: -.02, asym: 0, breath: .1, armRest: .55, elbow: .1, turn: 3, walk: 1.5, tilt: 0, restless: 0, still: 1 },
    echo: { base: .6, cols: [[.18, .1, .32], [.06, .04, .12]], add: false, tall: 1.07 }
  },
  {
    name: 'Orsolo', H: 1.88, sw: 1.12, hw: 1.06, mass: 1.22, skin: [.8, .78, .74], tintFace: .9, boots: [.03, .03, .03],
    face: { w: 1.06, jw: 1.1 }, hair: { style: 'none' }, control: .9, zext: .46, topExt: .1, cantor: true,
    pieces: c => [robe(c, [.09, .07, .2], { w: 1.12, flare: 1.08, bell: 1.15, folds: 8, trim: [.52, .39, .15], stole: 1 }),
    { t: .046, col: [.48, .35, .13], kind: 3, reg: (x, y, z) => Math.max(.69 * c.H - y - .02 * Math.sin(Math.atan2(x, z) * 6), y - .872 * c.H, c.armCut(x, y, z, .5)), fold: (x, y, z) => wr(x, y, z, .008, .6) },
    hoodUp(c, [.12, .09, .26], { deep: .1, kind: 3 })],
    pers: { cad: .9, stride: .22, arm: .05, head: .1, slouch: .03, asym: 0, breath: .12, armRest: .5, elbow: .1, turn: 3, walk: 1.4, tilt: 0, restless: 0, still: 1, clasp: 1 },
    echo: { base: .45, cols: [[.16, .09, .3], [.05, .04, .1]], add: false, tall: 1.03 }
  },
  {
    name: 'Citizen', H: 1.66, sw: .95, hw: 1, mass: 1.05, skin: [.7, .58, .52], iris: [.3, .32, .34], boots: [.2, .2, .2],
    face: { w: 1, jw: .96, ck: .95, br: .95, ns: 1.1, jl: .98, mw: .95 }, hair: { style: 'short', col: [.36, .36, .37], line: .012 }, control: .0, zext: .26,
    pieces: c => [trousers(c, [.55, .54, .52]), jacket(c, [.7, .69, .66], { t: .011, kind: 1, bot: .4, top: .862, sleeve: .96, fold: .005, extra: [c.skirt(.58, .39, .082, .1, 1.12)] })],
    pers: { cad: 1.5, stride: .34, arm: .3, head: .2, slouch: .1, asym: .03, breath: .2, armRest: .62, elbow: .12, turn: 5, walk: 1.8, tilt: 0, restless: .1, headDown: .22, k: .55 },
    echo: { base: 0, cols: [[.3, .3, .32], [.15, .15, .17]], add: true }
  },
  {
    name: 'Static', H: 1.68, sw: .9, hw: 1.08, mass: .92, skin: [.55, .4, .3], iris: [.12, .09, .06], boots: [.1, .075, .05],
    face: { w: .96, jw: .9, ck: 1.08, br: .85, ns: .92, jl: .96, mw: 1.05 }, hair: { style: 'long', col: [.06, .045, .04] }, control: 0, zext: .26,
    pieces: c => [trousers(c, [.1, .1, .105]), shirt(c, [.3, .2, .13], { tape: armTape(c, 0, .25, .013) }),
    jacket(c, [.2, .18, .16], { t: .012, sleeve: .5, open: .045, colFn: (x, y, z) => n3(x * 9 + 2, y * 9, z * 9) > .62 ? [.34, .16, .08] : [.2, .18, .16], tape: (x, y, z) => band(y, .66 * c.H, .012 * c.H) * band(x, -.06 * c.H, .03 * c.H) * (z > 0 ? 1 : 0) }),
    { t: 0, noBody: true, col: [.07, .42, .42], kind: 1, extra: [EL(B.chest, V(0, .842 * c.H, .004 * c.H), V(.068 * c.H, .03 * c.H, .066 * c.H)), RC(B.scarf1, c.J.scarf1, c.J.scarf2, .03, .024, 1, .5), RC(B.scarf2, c.J.scarf2, c.J.scarf2.clone().add(V(.005, -.1 * c.H, 0)), .024, .02, 1, .45)], reg: () => -1, fold: (x, y, z) => wr(x, y, z, .007) }],
    pers: { cad: 2.1, stride: .55, arm: 1.1, head: 1.2, slouch: .02, asym: -.1, breath: .28, armRest: .6, elbow: .3, turn: 11, walk: 2.6, tilt: -.06, restless: .8 },
    echo: { base: 0, cols: [[.1, .55, .5], [.7, .35, .1]], add: true }, fidget: ['tinker', 'npcShift', 'tinker', 'npcBreath']
  },
  {
    // Sable: the Static's courier. Runs messages in and out of Halcyon through the drains.
    name: 'Sable', H: 1.74, sw: .9, hw: .98, mass: .9, skin: [.6, .44, .34], iris: [.14, .1, .2], boots: [.05, .05, .06],
    face: { w: .95, jw: .88, ck: 1.12, br: .88, ns: .98, jl: .97, mw: .98 }, hair: { style: 'long', col: [.08, .06, .1] }, control: 0, zext: .26,
    pieces: c => [trousers(c, [.09, .085, .1]), shirt(c, [.3, .24, .4], { tape: armTape(c, 1, .2, .012) }),
    jacket(c, [.1, .09, .13], { t: .012, sleeve: .5, open: .04, tape: (x, y, z) => band(y, .62 * c.H, .01 * c.H) * (z > 0 ? 1 : 0) }), cowl(c, [.34, .24, .48])],
    pers: { cad: 2.2, stride: .58, arm: 1, head: 1.1, slouch: .03, asym: -.05, breath: .26, armRest: .6, elbow: .28, turn: 12, walk: 2.8, tilt: .03, restless: .9 },
    echo: { base: 0, cols: [[.5, .35, .8], [.1, .55, .5]], add: true }, fidget: ['jot', 'npcShift', 'jot', 'npcBreath']
  }
];

// Game-only cast: citizens of Halcyon who went still, and the Bellwardens who keep the districts quiet.
// what the Stilled wear: a rope at the waist with its ends hanging, the count they were given tallied on the breast, road dust
// soaked up from the hem, and at each shoulder a few stitches of the Cantors' wire
const stilledRobe = (c, x, y, z) => { const H = c.H, yn = y / H, ax = Math.abs(x) / H, dust = sst(.24, .04, yn) * .28, b = BONE.map((v, k) => v * (1 - dust) + [.3, .27, .24][k] * dust);
  if (Math.abs(yn - .565) < .008 || Math.abs(yn - .548) < .005) return [.34, .29, .2];
  if (z > 0 && x > .012 * H && x < .03 * H && yn > .43 && yn < .55) return [.34, .29, .2];
  if (z > 0 && x < -.022 * H && x > -.075 * H && yn > .7 && yn < .755) { const u = (-x / H - .022) / .0106, k = u % 1; if (k > .3 && k < .62 && u < 4) return [.3, .3, .34]; if (Math.abs((yn - .7275) - (u - 2.5) * .009) < .0045) return [.3, .3, .34]; }
  if (yn > .8 && yn < .835 && ax > .055 && ax < .1 && ((ax * 220) % 1) < .45) return [.2, .5, .47];
  return b; };
export const STILLED = {
  name: 'Stilled', H: 1.7, sw: .96, hw: 1, mass: 1, skin: [.62, .57, .54], iris: [.75, .75, .78], boots: [.5, .49, .47], cell: .017,
  face: { w: 1, jw: .95, ck: 1.05, br: .9, ns: 1.05, jl: 1 }, hair: { style: 'none' }, control: .45, zext: .36,
  pieces: c => [trousers(c, [.55, .54, .52]), robe(c, BONE, { w: .95, flare: .8, bell: .85, folds: 7, trim: [.52, .52, .56], colFn: (x, y, z) => stilledRobe(c, x, y, z) }), hoodUp(c, [.66, .64, .6], { deep: .08 })],
  pers: { cad: 1.6, stride: .36, arm: .25, head: .15, slouch: .12, asym: 0, breath: .15, armRest: .62, elbow: .12, turn: 7, walk: 1.8, tilt: 0, restless: 0, headDown: .15, k: .6 },
  echo: { base: .08, cols: [[.2, .12, .3], [.15, .15, .17]], add: false }
};
export const BELLWARDEN = {
  name: 'Bellwarden', H: 2.1, sw: 1.25, hw: 1.1, mass: 1.45, arm: 1.05, skin: [.6, .55, .52], boots: [.05, .05, .05], cell: .018,
  face: { w: 1.1, jw: 1.15 }, hair: { style: 'none' }, control: .6, zext: .46, topExt: .14,
  pieces: c => [robe(c, [.2, .21, .25], { w: 1.2, flare: 1.15, bell: 1.2, folds: 9, trim: [.46, .4, .28] }), hoodUp(c, [.17, .18, .22], { deep: .14, peak: .05 })],
  pers: { cad: 1.1, stride: .3, arm: .15, head: .1, slouch: .1, asym: 0, breath: .2, armRest: .55, elbow: .2, turn: 4, walk: 1.4, tilt: 0, restless: 0, k: .7 },
  echo: { base: .25, cols: [[.14, .08, .26], [.06, .06, .07]], add: false, tall: 1.03 }
};

// Vell, the fourth Cantor, the Ringer: built like a bell. Broad, heavy, short-necked, the robe flaring to a bronze lip,
// a mantle gone green as an old bell, a deep rust hood. The gag, the yoke and the hand bell are in regalia.js.
export const VELL = {
  name: 'Vell', H: 1.96, sw: 1.32, hw: 1.14, mass: 1.38, arm: 1.02, neck: .8, skin: [.78, .72, .64], tintFace: .85, boots: [.04, .03, .02],
  face: { w: 1.1, jw: 1.16, ck: 1.02, br: 1.1, ns: .98 }, hair: { style: 'none' }, control: .85, zext: .52, topExt: .14, cantor: true,
  pieces: c => [robe(c, [.27, .16, .08], { w: 1.3, flare: 1.42, bell: 1.25, folds: 5, trim: [.66, .5, .2], stole: 1, colFn: (x, y, z) => {
    const lip = band(y, .045 * c.H, .014 * c.H) + band(y, .09 * c.H, .006 * c.H) + band(y, .14 * c.H, .004 * c.H);
    return lip > .3 ? [.66, .46, .2] : (Math.abs(x) < .016 * c.H && z > 0) ? [.12, .07, .04] : [.27, .16, .08]; } }),
  { t: .058, col: [.3, .48, .4], kind: 3, reg: (x, y, z) => Math.max(.6 * c.H - y - .03 * Math.cos(Math.atan2(x, z) * 5), y - .875 * c.H, c.armCut(x, y, z, .55)), fold: (x, y, z) => wr(x, y, z, .008, .5),
    colFn: (x, y, z) => band(y, .62 * c.H, .008 * c.H) > .3 ? [.66, .46, .2] : n3(x * 14, y * 14, z * 14) > .64 ? [.42, .62, .5] : [.3, .48, .4] },
  hoodUp(c, [.32, .14, .07], { deep: .1, peak: .02, kind: 3 })],
  pers: { cad: .85, stride: .24, arm: .1, head: .1, slouch: .06, asym: 0, breath: .16, armRest: .5, elbow: .2, turn: 3, walk: 1.5, tilt: 0, restless: 0, still: 1 },
  echo: { base: .3, cols: [[.34, .22, .08], [.08, .06, .03]], add: false, tall: 1.03 }
};
// Mereth, the sixth Cantor, keeper of the Honoured Garden: tall and narrow as a headstone. A grave-grey robe that darkens
// toward the hem like wet earth, a long shroud down the back, a tall pale hood. The veil, crook and candles are in regalia.js.
export const MERETH = {
  name: 'Mereth', H: 2.14, sw: .84, hw: .9, mass: .8, arm: 1.1, neck: 1.1, skin: [.84, .84, .8], tintFace: .9, boots: [.03, .03, .03],
  face: { w: .9, jw: .86, ck: 1.14, jl: 1.1, ns: 1.08 }, hair: { style: 'none' }, control: .9, zext: .5, topExt: .2, cantor: true,
  pieces: c => [robe(c, [.36, .4, .37], { w: .95, flare: 1.05, bell: 1.1, folds: 14, trim: [.62, .7, .42], stole: 1, colFn: (x, y, z) => {
    const k = sst(.05 * c.H, .55 * c.H, y), m = n3(x * 10, y * 6, z * 10) > .66 ? .08 : 0;
    return [.1 + .28 * k + m * .4, .11 + .31 * k + m, .1 + .27 * k + m * .5]; } }),
  { t: 0, noBody: true, col: [.16, .17, .16], kind: 3, extra: [RC(B.chest, V(0, .8 * c.H, -.07 * c.H), V(0, .02 * c.H, -.15 * c.H), .085 * c.H, .17 * c.H, 1.5, .28)], reg: () => -1,
    colFn: (x, y, z) => band(y, .06 * c.H, .006 * c.H) > .3 ? [.7, .68, .6] : [.16, .17, .16], fold: (x, y, z) => .01 * Math.sin(x * 70 + n3(x * 5, y * 3, z * 5) * 3) * sst(.6 * c.H, .1 * c.H, y) + wr(x, y, z, .004) },
  hoodUp(c, [.74, .73, .66], { deep: .16, peak: .12, kind: 3 })],
  pers: { cad: .9, stride: .26, arm: .05, head: .14, slouch: .05, asym: 0, breath: .08, armRest: .55, elbow: .1, turn: 3, walk: 1.5, tilt: 0, restless: 0, still: 1, headDown: .12 },
  echo: { base: .32, cols: [[.42, .38, .28], [.07, .08, .07]], add: false, tall: 1.06 }
};

// Corra, the fifth Cantor, keeper of the Glazeworks: a potter's build, short and broad in the shoulder. A kiln-brown robe
// scorched black toward the hem, a heavy leather apron run with old glaze, a low hood. Her face and hands are porcelain: she
// glazed herself first, to show them it didn't hurt. The ladle is in regalia.js.
export const CORRA = {
  name: 'Corra', H: 1.9, sw: 1.24, hw: 1.1, mass: 1.25, arm: 1.08, neck: .9, skin: [.92, .9, .86], tintFace: .96, boots: [.05, .04, .03],
  face: { w: 1.04, jw: 1.1, ck: 1.04, br: 1.04, ns: 1 }, hair: { style: 'none' }, control: .85, zext: .5, topExt: .14, cantor: true,
  pieces: c => [robe(c, [.36, .22, .14], { w: 1.2, flare: 1.2, bell: 1.12, folds: 8, trim: [.85, .42, .12], stole: 1, colFn: (x, y, z) => {
    const k = sst(.02 * c.H, .45 * c.H, y), m = n3(x * 12, y * 12, z * 12) > .68 ? .05 : 0, ember = band(y, .07 * c.H, .01 * c.H) > .4 ? .25 : 0; return [.05 + .2 * k + m + ember, .035 + .1 * k + m * .5 + ember * .35, .03 + .05 * k]; } }),
  { t: .045, col: [.15, .1, .07], kind: 3, reg: (x, y, z) => Math.max(.12 * c.H - y, y - .7 * c.H, .015 * c.H - z, Math.abs(x) - .19 * c.H * (y > .55 * c.H ? .7 : 1)), fold: (x, y, z) => wr(x, y, z, .005),
    colFn: (x, y, z) => n3(x * 8, y * 18, z * 8) > .62 ? [.9, .88, .82] : band(y, .55 * c.H, .01 * c.H) > .3 ? [.55, .42, .22] : [.15, .1, .07] },
  hoodUp(c, [.44, .28, .16], { deep: .09, peak: .02, kind: 3 })],
  pers: { cad: .95, stride: .28, arm: .12, head: .1, slouch: .12, asym: 0, breath: .18, armRest: .5, elbow: .25, turn: 3.2, walk: 1.5, tilt: 0, restless: 0, still: 1 },
  echo: { base: .3, cols: [[.5, .3, .14], [.08, .05, .03]], add: false, tall: 1.03 }
};

// Aurel, the third Cantor, the Listener, keeper of the Listening Halls: blind, long and stooped, head tipped to one side
// to listen. A deep slate-blue robe with a porcelain-white collar, a shaved head. The bandage over his eyes, the brass
// ear-horn and the porcelain ears sewn round his collar are in regalia.js.
export const AUREL = {
  name: 'Aurel', H: 2.04, sw: .96, hw: .95, mass: .9, arm: 1.1, neck: 1.12, skin: [.8, .78, .76], tintFace: .9, boots: [.04, .04, .05],
  face: { w: .92, jw: .94, ck: 1.1, ns: 1.08 }, hair: { style: 'none' }, control: .9, zext: .46, topExt: .1, cantor: true,
  pieces: c => [robe(c, [.2, .24, .32], { w: 1.04, flare: 1.12, bell: 1.12, folds: 14, trim: [.74, .76, .8], stole: 1, colFn: (x, y, z) => band(y, .07 * c.H, .008 * c.H) > .3 ? [.62, .6, .58] : band(y, .1 * c.H, .004 * c.H) > .3 ? [.5, .4, .24] : [.2, .24, .32] }),
  { t: .035, col: [.86, .84, .8], kind: 3, reg: (x, y, z) => Math.max(.79 * c.H - y, y - .86 * c.H, c.armCut(x, y, z, .5)), fold: (x, y, z) => wr(x, y, z, .005) }],
  pers: { cad: .85, stride: .28, arm: .1, head: .3, slouch: .12, asym: .2, breath: .12, armRest: .5, elbow: .2, turn: 2.6, walk: 1.4, tilt: .22, restless: 0, still: .9 },
  echo: { base: .3, cols: [[.3, .5, .62], [.06, .07, .1]], add: false, tall: 1.03 }
};

// Ismay, the seventh Cantor, the Teacher, keeper of the Seven Seats: the youngest of them, tall and slight, very upright.
// A pale lavender-grey robe buttoned to a high collar, a close white hood. She wrote the Seven Rules, and taught them to the
// city's children in their sleep. The pointer and the seven paper slips pinned down her front are in regalia.js.
export const ISMAY = {
  name: 'Ismay', H: 2.0, sw: .9, hw: .92, mass: .85, arm: 1.06, neck: 1.05, skin: [.88, .84, .82], tintFace: .92, boots: [.04, .04, .05],
  face: { w: .94, jw: .9, ck: 1.08, ns: 1.02 }, hair: { style: 'none' }, control: .9, zext: .46, topExt: .14, cantor: true,
  pieces: c => [robe(c, [.6, .56, .68], { w: 1.0, flare: 1.08, bell: 1.08, folds: 12, trim: [.36, .22, .58], stole: 1, colFn: (x, y, z) => {
    const btn = Math.abs(x) < .008 * c.H && z > 0 && y > .45 * c.H && (y / c.H * 40 % 1) < .3; return btn ? [.3, .22, .45] : band(y, .05 * c.H, .006 * c.H) > .3 ? [.36, .3, .5] : [.6, .56, .68]; } }),
  { t: .03, col: [.9, .88, .92], kind: 3, reg: (x, y, z) => Math.max(.8 * c.H - y, y - .87 * c.H, c.armCut(x, y, z, .5)), fold: (x, y, z) => wr(x, y, z, .004) },
  hoodUp(c, [.9, .88, .92], { deep: .07, peak: .06, kind: 3 })],
  pers: { cad: .9, stride: .26, arm: .06, head: .12, slouch: 0, asym: 0, breath: .1, armRest: .55, elbow: .12, turn: 3.2, walk: 1.5, tilt: 0, restless: 0, still: 1 },
  echo: { base: .3, cols: [[.42, .36, .6], [.07, .06, .1]], add: false, tall: 1.04 }
};

// Hollis, the First Cantor: taller than any of them, robed in pale porcelain-white, hood the violet of the hum, a brass collar
export const HOLLIS = {
  name: 'Hollis', H: 2.02, sw: 1.08, hw: 1.02, mass: 1.15, skin: [.88, .86, .84], tintFace: .95, boots: [.03, .03, .03],
  face: { w: .98, jw: 1.02, ck: 1.06, ns: 1.06 }, hair: { style: 'none' }, control: .95, zext: .46, topExt: .12, cantor: true,
  pieces: c => [robe(c, [.74, .72, .78], { w: 1.1, flare: 1.12, bell: 1.2, folds: 10, trim: [.6, .44, .16], stole: 1 }),
  { t: .05, col: [.55, .4, .16], kind: 3, reg: (x, y, z) => Math.max(.7 * c.H - y - .02 * Math.sin(Math.atan2(x, z) * 7), y - .86 * c.H, c.armCut(x, y, z, .5)), fold: (x, y, z) => wr(x, y, z, .008, .6) },
  hoodUp(c, [.24, .12, .4], { deep: .12, kind: 3 })],
  pers: { cad: .8, stride: .2, arm: .04, head: .12, slouch: -.02, asym: 0, breath: .1, armRest: .5, elbow: .1, turn: 3, walk: 1.4, tilt: 0, restless: 0, still: 1, clasp: 1 },
  echo: { base: .6, cols: [[.42, .22, .7], [.1, .06, .18]], add: true, tall: 1.05 }
};
