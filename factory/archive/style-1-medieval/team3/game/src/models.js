// models.js (tull) - every body in the game. One skinned mesh, one draw call, one bone chain each.
import * as THREE from 'three';
import { Builder, litMaterial } from './shapes.js';
import { HUMAN, BEAST, Poser } from './rig.js';
import { emit } from './state.js';

const C = { suit: '#2a2f3a', suitL: '#3d4554', bone: '#d9d0bd', boneD: '#a59b88', white: '#fff8ea', steel: '#8d97a3', steelD: '#4d5560', black: '#14161b', brass: '#a98a55', cyan: '#5fe9ff', hot: '#ff5a26', rust: '#7a5344', rustD: '#4c3732', husk: '#8a8272', huskD: '#555049', cloth: '#5a4f4a', lamp: '#fff0cf', slab: '#a9a698', slabD: '#6d6c66', weld: '#f4fbff', hazard: '#c9a24a' };

// limb helper: a bent-tube leg or arm whose joints flex smoothly
function limb(B, id, up, lo, r0, r1, r2, L, col, n = 8) {
  B.bone = id[up]; B.origin = B.at[up];
  const u = id[up], l = id[lo];
  B.loft([[-L * 2, r2, r2], [-L * 1.3, r1 * .95, r1 * .95], [-L, r1, r1], [-L * .45, r0, r0], [.03, r0 * .85, r0 * .85]], n, col, { rb: [l, l, u, u, u] });
}
const part = (B, id, j) => { B.bone = id[j]; B.origin = B.at[j]; return B; };

const COSTUME = {
  hero(B, id) {
    limb(B, id, 'legR', 'shinR', .125, .1, .085, .44, C.suit); limb(B, id, 'legL', 'shinL', .125, .1, .085, .44, C.suit);
    for (const s of ['R', 'L']) {
      const k = s === 'R' ? -1 : 1;
      part(B, id, 'leg' + s).block(.2, .24, .1, C.bone, { p: [k * .03, -.2, .1], r: [-.06, 0, 0] });
      part(B, id, 'shin' + s).loft([[-.02, .1, .07], [.1, .12, .09], [.18, .07, .06]], 8, C.boneD, { p: [0, -.08, .09], r: [.1, 0, 0] })
        .loft([[-.44, .12, .13, 0, .01], [-.3, .115, .11], [-.12, .1, .1]], 8, C.steelD)
        .loft([[-.5, .12, .2, 0, .06], [-.42, .125, .2, 0, .05], [-.36, .1, .11, 0, -.02]], 8, C.black);
    }
    part(B, id, 'hips').loft([[-.12, .2, .15], [.02, .23, .17], [.14, .2, .15]], 8, C.suit).hoop(.2, .06, .07, 8, C.brass, { p: [0, .08, 0] })
      .block(.13, .16, .1, C.boneD, { p: [.24, 0, .03], r: [0, .2, .1] }).block(.11, .13, .09, C.steelD, { p: [-.24, -.01, .04] }).block(.1, .11, .08, C.boneD, { p: [.1, -.02, .18] });
    part(B, id, 'chest').loft([[0, .19, .15], [.18, .25, .18], [.4, .3, .2], [.52, .2, .15]], 8, C.suitL)
      .loft([[.14, .2, .1, 0, .08], [.3, .25, .13, 0, .09], [.46, .2, .1, 0, .07]], 8, C.bone).block(.14, .06, .04, C.lamp, { p: [.1, .36, .225], glow: 1.3 })
      .hoop(.17, .07, .1, 8, C.steelD, { p: [0, .53, .01] })
      .block(.05, .5, .05, C.brass, { p: [-.16, .28, .19], r: [.05, 0, -.25] });
    // the recorder: a reel-to-reel pack, the one cyan thing you own
    B.block(.56, .46, .2, C.steelD, { p: [0, .3, -.25] }).block(.5, .1, .24, C.bone, { p: [0, .55, -.25] }).block(.06, .5, .06, C.brass, { p: [.3, .32, -.25] })
      .cyl(.012, .62, 5, C.steel, { p: [.24, .84, -.3], r: [-.25, 0, -.12] }).block(.05, .05, .05, C.hot, { p: [.275, 1.14, -.375], glow: 1.6 });
    for (const r of ['reelA', 'reelB']) { part(B, id, r).cyl(.125, .04, 12, C.black, { r: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 3; i++) B.box(.035, .2, .03, C.cyan, { p: [Math.sin(i * 2.094) * .055, Math.cos(i * 2.094) * .055, -.018], r: [0, 0, -i * 2.094], s: [1, .55, 1], glow: 1.4 });
      B.cyl(.135, .012, 12, C.cyan, { p: [0, 0, -.004], r: [Math.PI / 2, 0, 0], glow: .45 }); }
    // helmet: diver's bell with a slot
    part(B, id, 'head').loft([[-.06, .12, .13], [.02, .17, .18], [.16, .185, .2], [.28, .14, .16, 0, -.01], [.33, .05, .07, 0, -.02]], 8, C.bone)
      .loft([[0, .13, .05], [.05, .15, .07], [.15, .15, .07], [.2, .12, .04]], 8, C.black, { p: [0, .02, .155] }).box(.22, .028, .02, C.lamp, { p: [0, .13, .232], glow: 1.8 })
      .block(.05, .05, .34, C.brass, { p: [0, .32, -.01] }).cyl(.05, .05, 8, C.steel, { p: [-.19, .12, .02], r: [0, 0, 1.57] }).cyl(.05, .05, 8, C.steel, { p: [.19, .12, .02], r: [0, 0, 1.57] });
    limb(B, id, 'armR', 'foreR', .095, .08, .07, .31, C.suit); limb(B, id, 'armL', 'foreL', .095, .08, .07, .31, C.suit);
    // big asymmetrical shoulder on the shield side, so facing reads from above
    part(B, id, 'armL').loft([[-.2, .16, .17, .05], [-.05, .2, .2, .05], [.09, .15, .16, .02], [.13, .06, .07]], 8, C.bone, { r: [0, 0, .3] }).block(.24, .03, .27, C.steelD, { p: [.09, -.12, 0], r: [0, 0, .35] });
    part(B, id, 'armR').loft([[-.12, .12, .13, -.02], [.02, .14, .14, -.02], [.1, .08, .09]], 8, C.boneD, { r: [0, 0, -.3] });
    part(B, id, 'foreL').block(.17, .24, .17, C.steelD, { p: [0, -.16, 0] }).block(.13, .16, .05, C.bone, { p: [.02, -.16, .09] });
    part(B, id, 'foreR').block(.15, .18, .15, C.steelD, { p: [0, -.19, 0] });
    part(B, id, 'handL').block(.11, .12, .12, C.black, { p: [0, -.02, 0] }); part(B, id, 'handR').block(.11, .12, .13, C.black, { p: [0, -.02, 0] });
    // long split coat: bone cloth, black lining, the only white hem in the game
    part(B, id, 'capeA'); const a = id.capeA, b = id.capeB, c = id.capeC, rb = [c, c, b, b, a, a];
    for (const k of [-1, 1]) {
      B.loft([[-1.06, .16, .02, k * .23, -.12], [-1.0, .17, .02, k * .22, -.11], [-.74, .165, .024, k * .2, -.08], [-.4, .15, .026, k * .16, -.04], [-.3, .14, .03, k * .14, -.03], [.06, .1, .05, k * .1, 0]], 4, k > 0 ? C.bone : '#cbc1ac', { rb, ao: .3 });
      B.loft([[-1.12, .165, .024, k * .23, -.125], [-1.05, .17, .026, k * .23, -.118]], 4, C.white, { rb: [c, c], glow: .35 });
    }
    B.loft([[-.1, .3, .07], [.07, .27, .09], [.14, .2, .08]], 8, '#b9ad97', { p: [0, .05, .02] });
  },

  husk(B, id) { // a dead crewman still wearing the hull that hit him
    limb(B, id, 'legR', 'shinR', .11, .075, .07, .44, C.huskD); limb(B, id, 'legL', 'shinL', .12, .09, .075, .44, C.huskD);
    for (const s of ['R', 'L']) part(B, id, 'shin' + s).loft([[-.5, .1, .17, 0, .05], [-.4, .1, .15, 0, .03], [-.3, .08, .09]], 8, C.black);
    part(B, id, 'shinL').block(.17, .34, .1, C.rust, { p: [.03, -.18, .08], r: [.08, 0, .1] });
    part(B, id, 'hips').loft([[-.14, .19, .14], [.02, .21, .15], [.14, .17, .13]], 8, C.huskD).box(.3, .42, .03, C.cloth, { p: [.02, -.26, .15], r: [-.15, 0, .06] }).box(.26, .36, .03, C.rustD, { p: [-.04, -.22, -.15], r: [.2, 0, -.08] });
    part(B, id, 'chest').loft([[0, .16, .13], [.2, .23, .18], [.42, .27, .2, 0, -.03], [.54, .15, .13, 0, .02]], 8, C.husk)
      .block(.42, .36, .08, C.rust, { p: [-.05, .28, .19], r: [.12, .1, -.18] }).block(.2, .28, .07, C.steelD, { p: [.17, .2, .19], r: [.1, .3, .2] })
      .loft([[0, .17, .12], [.3, .2, .15], [.42, .1, .08]], 8, C.huskD, { p: [.03, .12, -.24], r: [-.2, 0, .1] }).cyl(.03, .42, 5, C.steel, { p: [-.2, .5, -.22], r: [-.5, 0, .5] }).cyl(.022, .3, 5, C.brass, { p: [.18, .6, -.2], r: [-.7, 0, -.4] });
    part(B, id, 'head').loft([[-.08, .1, .11], [.04, .15, .16], [.17, .14, .16], [.26, .07, .09]], 7, C.husk).loft([[-.02, .1, .05], [.06, .12, .07], [.16, .1, .05]], 7, C.black, { p: [0, .03, .12] })
      .block(.05, .035, .03, C.hot, { p: [.045, .1, .2], glow: 3 }).block(.03, .025, .03, C.hot, { p: [-.055, .085, .2], glow: 2 }).block(.16, .12, .04, C.steelD, { p: [-.1, .2, .02], r: [0, 0, .7] });
    limb(B, id, 'armR', 'foreR', .085, .065, .06, .32, C.huskD); limb(B, id, 'armL', 'foreL', .08, .055, .05, .33, C.husk);
    part(B, id, 'armR').loft([[-.2, .16, .17, -.05], [0, .2, .2, -.05], [.12, .1, .11]], 5, C.rust, { r: [0, .4, -.35] }).block(.3, .05, .1, C.steelD, { p: [-.13, .1, 0], r: [0, 0, .5] });
    part(B, id, 'foreR').block(.15, .22, .15, C.rustD, { p: [0, -.18, 0] });
    part(B, id, 'handL').loft([[-.2, .02, .03, 0, .07], [-.06, .06, .05], [.04, .05, .05]], 5, C.black);
    // the club: a snapped strut with its bolt plate
    part(B, id, 'handR').block(.1, .11, .12, C.black).box(.07, .07, 1.25, C.steelD, { p: [0, -.02, .42] }).block(.3, .2, .34, C.rust, { p: [0, -.02, 1.02], r: [0, 0, .2] }).box(.36, .05, .06, C.steel, { p: [0, .05, .94], r: [0, 0, .2] }).box(.05, .32, .06, C.steel, { p: [.06, 0, 1.14], r: [.2, 0, .2] });
  },

  skitter(B, id) { // cable-spool vermin: fast, low, all blades
    part(B, id, 'hips').loft([[-.36, .08, .07], [-.18, .2, .15], [.12, .2, .16], [.32, .13, .1]], 8, C.suitL, { r: [Math.PI / 2, 0, 0] }).loft([[-.3, .06, .05, 0, -.13], [0, .13, .07, 0, -.17], [.26, .07, .05, 0, -.12]], 6, C.boneD, { r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) B.loft([[0, .05, .05], [.2, .005, .02, 0, -.09]], 4, C.rust, { p: [0, .16, .2 - i * .15] });
    part(B, id, 'chest').loft([[-.1, .16, .13], [.14, .2, .16], [.3, .11, .1]], 8, C.steelD, { r: [Math.PI / 2, 0, 0] });
    part(B, id, 'head').loft([[-.08, .1, .08], [.08, .13, .1], [.38, .03, .03, 0, .03]], 6, C.bone, { r: [Math.PI / 2, 0, 0] }).block(.05, .04, .1, C.hot, { p: [.09, .07, .12], glow: 3 }).block(.05, .04, .1, C.hot, { p: [-.09, .07, .12], glow: 3 });
    part(B, id, 'jaw').loft([[0, .09, .03], [.34, .02, .015]], 4, C.steel, { r: [Math.PI / 2, 0, 0] });
    for (const [u, l, k, f] of [['armR', 'foreR', -1, 1], ['armL', 'foreL', 1, 1], ['legR', 'shinR', -1, -1], ['legL', 'shinL', 1, -1]]) {
      const d = new THREE.Vector3(k * .42, .3, f * .14), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), 'YXZ');
      part(B, id, u).loft([[0, .06, .06], [L * .6, .075, .06], [L, .04, .04]], 6, C.steelD, { r: [e.x, e.y, e.z] });
      const d2 = new THREE.Vector3(k * .3, -.88, f * .16), e2 = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2.clone().normalize()), 'YXZ');
      part(B, id, l).loft([[-.08, .03, .05], [.12, .07, .05], [.4, .05, .035], [d2.length(), .005, .01]], 4, C.boneD, { r: [e2.x, e2.y, e2.z] });
    }
    part(B, id, 'tailA').loft([[0, .07, .07], [.38, .05, .05]], 6, C.steelD, { r: [-Math.PI / 2, 0, 0] }); part(B, id, 'tailB').loft([[0, .05, .05], [.34, .035, .035]], 6, C.suitL, { r: [-Math.PI / 2, 0, 0] });
    part(B, id, 'tailC').loft([[0, .035, .035], [.12, .09, .03], [.42, .005, .01]], 4, C.rust, { r: [-Math.PI / 2, 0, 0] });
  },

  pavise(B, id) { // walks behind a hull door
    limb(B, id, 'legR', 'shinR', .15, .12, .11, .44, C.huskD); limb(B, id, 'legL', 'shinL', .15, .12, .11, .44, C.huskD);
    for (const s of ['R', 'L']) part(B, id, 'shin' + s).loft([[-.5, .16, .22, 0, .05], [-.4, .15, .18, 0, .02], [-.05, .13, .13]], 8, C.steelD);
    part(B, id, 'hips').loft([[-.18, .27, .2], [.04, .28, .2], [.14, .22, .17]], 8, C.rustD).box(.4, .34, .04, C.cloth, { p: [0, -.26, .2], r: [-.1, 0, 0] });
    part(B, id, 'chest').loft([[0, .22, .18], [.2, .34, .25], [.46, .38, .27, 0, -.04], [.6, .18, .17]], 8, C.husk).block(.6, .12, .4, C.steelD, { p: [0, .5, -.05] })
      .block(.42, .42, .22, C.rust, { p: [0, .26, -.3] }).block(.12, .3, .06, C.hot, { p: [0, .28, -.42], glow: 1.7 }).cyl(.05, .4, 6, C.steel, { p: [.2, .6, -.3] }).cyl(.05, .3, 6, C.steel, { p: [-.2, .56, -.3] });
    part(B, id, 'head').loft([[-.08, .1, .11], [.02, .13, .15], [.12, .13, .15], [.18, .08, .09]], 4, C.steelD).box(.2, .03, .03, C.hot, { p: [0, .07, .15], glow: 3 });
    limb(B, id, 'armR', 'foreR', .12, .1, .09, .32, C.huskD); limb(B, id, 'armL', 'foreL', .12, .1, .09, .32, C.huskD);
    part(B, id, 'armR').loft([[-.18, .18, .2, -.04], [.02, .22, .22, -.04], [.14, .1, .12]], 8, C.rust, { r: [0, 0, -.3] });
    part(B, id, 'foreL'); const s = { r: [1.35, .42, 0] }; // slab hangs off the forearm, upright in the guard pose
    B.block(.98, 1.5, .11, C.slab, { p: [-.12, -.42, .2], ...s, bevel: .3 }).block(.98, .16, .16, C.slabD, { p: [-.12, -.36, .72], ...s }).block(.7, .1, .17, C.hazard, { p: [-.12, -.42, .2], ...s }).block(.12, 1.42, .16, C.slabD, { p: [-.12, -.42, .2], ...s }).block(.26, .26, .2, C.steelD, { p: [-.12, -.44, .2], ...s });
    part(B, id, 'handR').block(.12, .13, .14, C.black).cyl(.045, .95, 6, C.steelD, { p: [0, -.02, .35], r: [1.57, 0, 0] }).block(.42, .26, .26, C.steel, { p: [0, -.02, .86] }).block(.48, .12, .12, C.rust, { p: [0, -.02, .86] });
  },

  stitcher(B, id) { // welder: gaunt, tanks on its back, two long torch arms
    limb(B, id, 'legR', 'shinR', .075, .05, .045, .44, C.steelD, 6); limb(B, id, 'legL', 'shinL', .075, .05, .045, .44, C.steelD, 6);
    for (const s of ['R', 'L']) part(B, id, 'shin' + s).loft([[-.5, .12, .16, 0, .04], [-.44, .08, .1], [-.36, .05, .05]], 4, C.black);
    part(B, id, 'hips').loft([[-.1, .13, .1], [.06, .16, .12], [.14, .11, .09]], 6, C.steelD);
    part(B, id, 'chest').loft([[0, .1, .09], [.2, .17, .14], [.42, .26, .16], [.54, .12, .1]], 6, C.boneD).box(.5, .8, .02, C.cloth, { p: [0, .05, .17], r: [-.12, 0, 0] }).box(.5, .06, .03, C.hazard, { p: [0, -.3, .22], r: [-.12, 0, 0] });
    for (const k of [-1, 1]) B.loft([[-.3, .08, .08], [-.24, .13, .13], [.24, .13, .13], [.32, .06, .06], [.4, .04, .04]], 8, k > 0 ? C.hazard : C.steel, { p: [k * .15, .3, -.26], r: [-.1, 0, k * -.08] });
    part(B, id, 'head').loft([[-.1, .1, .1], [.05, .15, .15], [.2, .14, .14], [.28, .06, .08]], 4, C.black, { r: [-.15, 0, 0] }).block(.27, .34, .05, C.steelD, { p: [0, .06, .17], r: [-.2, 0, 0] }).box(.17, .055, .03, C.hot, { p: [0, .12, .205], r: [-.2, 0, 0], glow: 2.6 });
    limb(B, id, 'armR', 'foreR', .06, .05, .045, .32, C.steelD, 6); limb(B, id, 'armL', 'foreL', .06, .05, .045, .32, C.steelD, 6);
    for (const s of ['R', 'L']) part(B, id, 'hand' + s).block(.11, .14, .15, C.hazard).cyl(.035, .5, 6, C.steel, { p: [0, -.02, .28], r: [1.57, 0, 0], top: .02 }).block(.05, .05, .09, s === 'R' ? C.weld : C.hot, { p: [0, -.02, .56], glow: 2.6 });
  },

  splicer(B, id) { // crane-armed welder, 3.6 m at scale: one arm is the building crane
    limb(B, id, 'legR', 'shinR', .15, .11, .1, .44, C.steelD); limb(B, id, 'legL', 'shinL', .15, .11, .1, .44, C.steelD);
    for (const s of ['R', 'L']) { part(B, id, 'shin' + s).loft([[-.5, .2, .26, 0, .05], [-.42, .19, .22, 0, .03], [-.3, .12, .13]], 4, C.black).block(.2, .3, .12, C.hazard, { p: [0, -.2, .1] }); part(B, id, 'leg' + s).cyl(.035, .4, 6, C.steel, { p: [0, -.22, -.14] }); }
    part(B, id, 'hips').loft([[-.16, .24, .2], [.02, .3, .22], [.16, .2, .17]], 8, C.rustD).hoop(.26, .05, .08, 10, C.steel, { p: [0, .1, 0] });
    part(B, id, 'chest').loft([[0, .2, .17], [.2, .36, .26], [.48, .42, .28, -.04, -.05], [.62, .2, .18]], 8, C.slabD).block(.5, .34, .12, C.hazard, { p: [.04, .3, .24], r: [.12, 0, 0] });
    for (let i = 0; i < 3; i++) B.box(.09, .36, .13, C.black, { p: [-.12 + i * .16, .3, .245], r: [.12, 0, .5] });
    B.block(.5, .5, .3, C.steelD, { p: [0, .3, -.32] }).block(.12, .34, .06, C.hot, { p: [.12, .3, -.48], glow: 1.7 }).block(.12, .34, .06, C.hot, { p: [-.12, .3, -.48], glow: 1.7 });
    for (const k of [-1, 1]) B.cyl(.055, .7, 6, C.black, { p: [k * .2, .8, -.34], r: [-.2, 0, k * -.15], top: .07 });
    // mast and cable over the crane shoulder: this is the silhouette
    B.box(.09, 1.0, .09, C.hazard, { p: [-.32, .95, -.22], r: [.15, 0, .5] }).box(.09, .75, .09, C.hazard, { p: [-.72, 1.2, .1], r: [1.1, 0, .5] }).cyl(.015, .9, 4, C.black, { p: [-.72, .95, .2], r: [.5, 0, -.2] });
    part(B, id, 'head').loft([[-.12, .13, .13], [.02, .17, .17], [.14, .15, .17], [.22, .08, .1]], 6, C.steelD).block(.3, .26, .05, C.black, { p: [0, .03, .17], r: [-.12, 0, 0] }).box(.2, .05, .03, C.hot, { p: [0, .08, .205], glow: 3 }).box(.05, .16, .03, C.hot, { p: [0, .03, .205], glow: 3 });
    limb(B, id, 'armR', 'foreR', .17, .14, .13, .32, C.steelD); limb(B, id, 'armL', 'foreL', .1, .08, .07, .32, C.steelD);
    part(B, id, 'armR').loft([[-.26, .24, .26, -.06], [0, .3, .3, -.06], [.18, .14, .16]], 8, C.hazard, { r: [0, 0, -.3] }).cyl(.13, .5, 8, C.steel, { r: [1.57, 0, 0], p: [-.05, -.02, 0] });
    part(B, id, 'foreR').block(.32, .36, .32, C.rust, { p: [0, -.12, 0] }).cyl(.045, .4, 6, C.steel, { p: [-.15, -.08, .12] }).cyl(.045, .4, 6, C.steel, { p: [.15, -.08, .12] });
    // girder jaw instead of a weapon
    part(B, id, 'handR').block(.3, .26, .34, C.black).box(.1, .3, 1.1, C.hazard, { p: [0, .02, .62] }).box(.24, .06, 1.1, C.steelD, { p: [0, .17, .62] }).box(.24, .06, 1.1, C.steelD, { p: [0, -.13, .62] }).loft([[0, .2, .16], [.3, .24, .12, 0, .1], [.62, .05, .04, 0, .3]], 4, C.steel, { p: [0, .02, 1.1], r: [1.57, 0, 0] }).loft([[0, .2, .1], [.3, .2, .08, 0, -.12], [.55, .05, .03, 0, -.1]], 4, C.rust, { p: [0, .02, 1.1], r: [1.57, 0, 0] });
    part(B, id, 'armL').loft([[-.14, .15, .16, .02], [.02, .17, .17, .02], [.12, .09, .1]], 8, C.rust, { r: [0, 0, .3] });
    part(B, id, 'handL').block(.13, .16, .16, C.hazard).cyl(.05, .6, 6, C.steel, { p: [0, -.02, .32], r: [1.57, 0, 0], top: .03 }).block(.07, .07, .12, C.weld, { p: [0, -.02, .66], glow: 3 });
    part(B, id, 'capeA'); B.loft([[-.7, .32, .03], [-.3, .3, .04], [0, .26, .05]], 4, C.cloth, { rb: [id.capeB, id.capeA, id.capeA], p: [0, -.25, -.12] });
  },

  counterweight(B, id) { // the ballast itself, up and walking, dragging the end of its cable
    limb(B, id, 'legR', 'shinR', .2, .17, .17, .44, C.slabD); limb(B, id, 'legL', 'shinL', .2, .17, .17, .44, C.slabD);
    for (const s of ['R', 'L']) part(B, id, 'shin' + s).block(.46, .22, .54, C.slab, { p: [0, -.38, .05] }).block(.38, .3, .36, C.slabD, { p: [0, -.16, 0] }).box(.47, .05, .55, C.hazard, { p: [0, -.36, .05] });
    part(B, id, 'hips').block(.66, .3, .46, C.steelD, { p: [0, 0, 0] }).hoop(.36, .06, .1, 12, C.steel, { p: [0, .12, 0] });
    // torso: stacked ballast plates, a molten seam between them
    part(B, id, 'chest').loft([[.02, .3, .26], [.86, .4, .32]], 8, C.hot, { glow: 1.5 });
    for (let i = 0; i < 5; i++) { const w = [.72, .98, 1.16, 1.2, 1.0][i]; B.block(w, .155, .52 + w * .22, i % 2 ? C.slabD : C.slab, { p: [(i % 2 ? .02 : -.02), .09 + i * .185, -.02], r: [0, [.03, -.04, .05, -.02, .03][i], 0], bevel: .2 }); }
    B.block(.5, .1, .3, C.hazard, { p: [0, .46, .4] }).block(.3, .12, .4, C.steelD, { p: [0, .98, -.02] });
    B.hoop(.2, .07, .09, 10, C.steel, { p: [0, 1.12, -.05] }).box(.12, .5, .12, C.steelD, { p: [.42, 1.1, -.2], r: [.1, 0, -.2] }).box(.12, .34, .12, C.steelD, { p: [-.44, 1.04, -.2], r: [.1, 0, .25] });
    part(B, id, 'head').loft([[-.02, .13, .1], [.1, .16, .12], [.2, .1, .08]], 4, C.black, { p: [0, -.02, .42] }).box(.2, .05, .04, C.hot, { p: [0, .08, .55], glow: 3.4 });
    limb(B, id, 'armR', 'foreR', .17, .15, .15, .38, C.steelD); limb(B, id, 'armL', 'foreL', .17, .15, .15, .38, C.steelD);
    for (const [s, k] of [['R', -1], ['L', 1]]) { part(B, id, 'arm' + s).block(.42, .42, .5, C.slab, { p: [k * .1, .02, 0], r: [0, 0, k * .18] }).box(.44, .06, .52, C.hazard, { p: [k * .1, -.08, 0], r: [0, 0, k * .18] });
      part(B, id, 'fore' + s).block(.36, .34, .38, C.slabD, { p: [0, -.2, 0] }); part(B, id, 'hand' + s).block(.44, .36, .46, C.slab, { p: [0, -.12, .02] }).box(.45, .06, .12, C.black, { p: [0, -.2, .2] }).box(.3, .05, .05, C.hot, { p: [0, -.02, .25], glow: 1.8 }); }
    // the cable: dragged behind
    part(B, id, 'capeA'); const rb = [id.capeC, id.capeC, id.capeB, id.capeB, id.capeA];
    B.loft([[-1.5, .06, .06, .1, -1.0], [-1.1, .08, .08, .04, -.6], [-.7, .08, .08, 0, -.34], [-.3, .08, .08, 0, -.12], [.1, .1, .1, 0, 0]], 7, C.black, { rb }).loft([[-1.62, .16, .16, .1, -1.08], [-1.4, .16, .16, .1, -.92]], 7, C.steel, { rb: [id.capeC, id.capeC] });
  },
};

const RIG = {
  hero: [HUMAN, 1, .42], husk: [HUMAN, 1.04, .42], skitter: [BEAST, 1.15, .5], pavise: [HUMAN, 1.16, .5], stitcher: [HUMAN, 1.12, .4],
  splicer: [HUMAN, 2.25, 1.2], counterweight: [{ ...HUMAN, armR: ['chest', -.66, .7, 0], armL: ['chest', .66, .7, 0], foreR: ['armR', 0, -.4, 0], foreL: ['armL', 0, -.4, 0], handR: ['foreR', 0, -.36, 0], handL: ['foreL', 0, -.36, 0], head: ['chest', 0, .72, 0], legR: ['hips', -.26, -.02, 0], legL: ['hips', .26, -.02, 0], capeA: ['chest', 0, .2, -.42] }, 2.5, 1.6],
};

// weapons sit on the hero's hand: a separate small mesh, so they can be swapped
const WEAPON = {
  cutter(B) { B.cyl(.03, .4, 6, C.black, { p: [0, 0, -.02], r: [1.57, 0, 0] }).block(.09, .09, .1, C.brass, { p: [0, 0, -.23] }).block(.09, .26, .1, C.steelD, { p: [0, 0, .2] }).loft([[0, .035, .1], [.9, .032, .13, 0, .02], [1.14, .012, .03, 0, .1]], 4, C.steel, { p: [0, 0, .24], r: [1.57, 0, 0] }).box(.05, .03, .84, C.white, { p: [0, -.125, .7], glow: .7 }).box(.085, .07, .5, C.steelD, { p: [0, .09, .5] }); },
  pike(B) { B.cyl(.028, 1.7, 6, C.steelD, { p: [0, 0, .3], r: [1.57, 0, 0] }).loft([[0, .05, .09], [.2, .04, .13], [.75, .005, .01]], 4, C.steel, { p: [0, 0, 1.12], r: [1.57, 0, 0] }).box(.26, .05, .06, C.brass, { p: [0, 0, 1.12] }).box(.015, .03, .5, C.white, { p: [0, 0, 1.45], glow: .7 }); },
  maul(B) { B.cyl(.034, 1.2, 6, C.black, { p: [0, 0, .28], r: [1.57, 0, 0] }).block(.26, .5, .3, C.steelD, { p: [0, 0, .92] }).block(.3, .12, .34, C.steel, { p: [0, .22, .92] }).block(.3, .12, .34, C.steel, { p: [0, -.22, .92] }).box(.31, .05, .1, C.white, { p: [0, 0, .92], glow: .5 }); },
};

// ---- echo material: a recording, not a ghost. Scan bands, tape tear, bright silhouette edge ----
function echoMaterial(hostile) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: true, fog: false,
    uniforms: { uT: { value: 0 }, uK: { value: 1 }, uFlash: { value: 0 }, uTear: { value: 0 }, uC: { value: new THREE.Color(hostile ? '#ff4a18' : '#38cfee') }, uW: { value: new THREE.Color(hostile ? '#ffd9b0' : '#e2fdff') } },
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      uniform float uT,uTear; varying vec3 vN,vV; varying float vY;
      float hh(float n){return fract(sin(n*91.7)*4375.5);}
      void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 w=modelMatrix*vec4(transformed,1.); vY=w.y;
        float band=floor(w.y*7.-uT*3.), q=hh(band+floor(uT*11.));
        w.x+=(q>.93?(q-.96)*4.:0.)*(1.+uTear*6.)+uTear*(hh(band*3.+floor(uT*24.))-.5)*1.1;
        vec4 mv=viewMatrix*w; vN=normalize(transformedNormal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `uniform float uT,uK,uFlash,uTear; uniform vec3 uC,uW; varying vec3 vN,vV; varying float vY;
      void main(){
        float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
        float line=.55+.45*step(.42,fract(vY*17.-uT*1.4));
        float sweep=smoothstep(.16,0.,abs(fract(vY*.42-uT*.55)-.5)-.0);
        vec3 c=mix(uC*.42,uW,clamp(f*1.05+sweep*.35,0.,1.))*line; c+=uC*.18; c=mix(c,uW*1.3,max(uFlash,uTear*.4));
        gl_FragColor=vec4(c,clamp((.34+f*.75+sweep*.3)*uK,0.,1.));
        #include <colorspace_fragment>
      }`,
  });
}

const geoCache = new Map();

function bodyGeometry(kind) {
  if (geoCache.has(kind)) return geoCache.get(kind);
  const [rig] = RIG[kind], names = Object.keys(rig), id = {}, B = new Builder(); B.at = {};
  names.forEach((n, i) => { id[n] = i; const [p, x, y, z] = rig[n], o = p ? B.at[p] : [0, 0, 0]; B.at[n] = [o[0] + x, o[1] + y, o[2] + z]; });
  COSTUME[kind](B, id); const g = B.geometry(true); geoCache.set(kind, g); return g;
}
function weaponGeometry(w) { const key = 'w:' + w; if (!geoCache.has(key)) { const B = new Builder(); (WEAPON[w] || WEAPON.cutter)(B); geoCache.set(key, B.geometry()); } return geoCache.get(key); }

const ALIAS = { player: 'hero', peer: 'hero', echo: 'hero' };
export function createActor(kindIn, { echo = false, hostile = false, weapon = 'cutter', tint = null } = {}) {
  const kind = RIG[ALIAS[kindIn] || kindIn] ? (ALIAS[kindIn] || kindIn) : 'husk', [rig, scale, radius] = RIG[kind];
  const root = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(scale); root.add(body);
  const list = [], bones = {}; for (const n in rig) { const b = new THREE.Bone(), [p, x, y, z] = rig[n]; b.position.set(x, y, z); b.rotation.order = 'YXZ'; bones[n] = b; list.push(b); if (p) bones[p].add(b); }
  let mat = echo ? echoMaterial(hostile) : litMaterial({ rim: 1 });
  if (tint && !echo) mat.color.set(tint);
  const mesh = new THREE.SkinnedMesh(bodyGeometry(kind), mat); mesh.add(bones.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.6); mesh.castShadow = !echo; mesh.receiveShadow = !echo; if (echo) mesh.renderOrder = 5; body.add(mesh);
  let arm = null; const setWeapon = w => { if (kind !== 'hero') return; if (arm) bones.handR.remove(arm); arm = new THREE.Mesh(weaponGeometry(w), echo ? staticEcho(mat) : mat); arm.position.y = -.03; arm.castShadow = !echo; arm.renderOrder = mesh.renderOrder; arm.frustumCulled = false; bones.handR.add(arm); };
  setWeapon(weapon);
  const poser = new Poser(bones, kind, rig === BEAST); let flash = 0, tear = echo ? 1 : 0, k = 1, last = '';
  const u = echo ? mat.uniforms : mat.userData.u, st = {};
  return {
    root, kind, radius: radius, height: (rig === BEAST ? 1 : 1.95) * scale, bones, setWeapon,
    pose(anim, t, dt, o = {}) {
      st.speed = o.speed || 0; st.yaw = root.rotation.y; st.k = t; const i = anim.indexOf('_');
      if (i > 0) { st.anim = 'attack'; st.style = anim.slice(i + 1); st.phase = anim[0] === 'w' ? 'wind' : anim[0] === 's' ? 'active' : 'rec'; }
      else st.anim = anim === 'death' ? 'dead' : anim === 'run' || anim === 'walk' ? 'move' : anim;
      if (anim !== last) { if (anim[0] === 's' && anim[6] === '_') emit('swing', { kind, style: st.style, x: root.position.x, z: root.position.z, a: st.yaw, s: scale, echo, hostile }); last = anim; }
      poser.update(st, dt);
      flash = Math.max(0, flash - dt * 7); u.uFlash.value = flash * (echo ? 1 : .85);
      if (echo) { u.uT.value += dt; tear = Math.max(0, tear - dt * 1.8); u.uTear.value = tear; u.uK.value = k; }
      else { // attackers heat up while winding: danger colour, readable from the high camera
        const want = kind !== 'hero' && st.anim === 'attack' && st.phase === 'wind' ? .06 + t * t * .42 : 0; u.uHot.value += (want - u.uHot.value) * Math.min(1, dt * 18);
        if (st.anim === 'dead') u.uPower.value = Math.max(0, 1 - t * 1.3); else u.uPower.value = 1;
      }
    },
    flash() { flash = 1; },
    // k: 0..1 strength (dim distant or locked echoes). Call tear() when its nine seconds loop.
    setEcho(v) { k = v; }, tear() { tear = 1; },
    dispose() { root.removeFromParent(); mesh.skeleton.dispose(); mat.dispose(); },
  };
}
// ShaderMaterial shared with the skinned body: three compiles a second program for the unskinned weapon by itself.
function staticEcho(m) { const c = m.clone(); c.uniforms = m.uniforms; return c; }
export const BODY = Object.fromEntries(Object.entries(RIG).map(([k, [r, s, rad]]) => [k, { r: rad, h: (r === BEAST ? 1 : 1.95) * s }]));
