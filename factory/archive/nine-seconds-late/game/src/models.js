// models.js (tull) - every body in the game. One skinned mesh, one draw call, one bone chain each.
import * as THREE from 'three';
import { Builder, litMaterial } from './shapes.js';
import { HUMAN, BEAST, Poser } from './rig.js';
import { emit } from './state.js';

const C = { suit: '#2a2f3a', suitL: '#3d4554', bone: '#d9d0bd', boneD: '#a59b88', white: '#fff8ea', steel: '#8d97a3', steelD: '#4d5560', black: '#14161b', brass: '#a98a55', cyan: '#5fe9ff', hot: '#ff5a26', rust: '#7a5344', rustD: '#4c3732', husk: '#8a8272', huskD: '#555049', cloth: '#5a4f4a', lamp: '#fff0cf', slab: '#a9a698', slabD: '#6d6c66', weld: '#f4fbff', hazard: '#d8a836', eye: '#ffc877', foil: '#c79a56', visor: '#f3b65e' };
// hazard chevrons: the paint language of the elevator company, on you and on everything that wants you dead
function chevrons(B, w, h, d, n, p, r) { B.block(w, h, d, C.hazard, { p, r }); const e = new THREE.Euler(r?.[0] || 0, r?.[1] || 0, r?.[2] || 0, 'YXZ'); for (let i = 0; i < n; i++) { const v = new THREE.Vector3((i + .5) / n * w - w / 2, 0, d * .5 + .004).applyEuler(e); B.loft([[-h / 2, w / n * .24, .006, -h * .22], [h / 2, w / n * .24, .006, h * .22]], 4, C.black, { p: [p[0] + v.x, p[1] + v.y, p[2] + v.z], r }); } }

// limb helper: a bent-tube leg or arm whose joints flex smoothly
function limb(B, id, up, lo, r0, r1, r2, L, col, n = 10, bellows = 0) {
  B.bone = id[up]; B.origin = B.at[up];
  const u = id[up], l = id[lo], R = [], rb = [], put = (y, r, b) => { R.push([y, r, r]); rb.push(b); };
  put(-L * 2, r2, l); put(-L * 1.35, r1 * .96, l);
  if (bellows) for (let i = 0; i < 7; i++) put(-L * (1.24 - i * .08), r1 * (i % 2 ? .93 : 1.13), i < 3 ? l : u); // ribbed joint
  else put(-L, r1, u);
  put(-L * .62, r1 * 1.02, u); put(-L * .4, r0, u); put(.03, r0 * .85, u);
  B.loft(R, n, col, { rb, smooth: n >= 8 && n !== 8 || !!bellows });
}
const part = (B, id, j) => { B.bone = id[j]; B.origin = B.at[j]; return B; };

const COSTUME = {
  hero(B, id) { // salvage diver: hard-shell suit, exo-frame, thruster pack with the tape recorder, trailing umbilical
    limb(B, id, 'legR', 'shinR', .135, .11, .095, .44, C.bone, 12, 1); limb(B, id, 'legL', 'shinL', .135, .11, .095, .44, C.bone, 12, 1);
    for (const s of ['R', 'L']) {
      const k = s === 'R' ? -1 : 1;
      part(B, id, 'leg' + s).cyl(.14, .045, 12, C.hazard, { p: [0, -.12, 0] }).box(.035, .42, .06, C.steelD, { p: [k * .15, -.2, 0] }).cyl(.06, .05, 8, C.hazard, { p: [k * .165, -.43, 0], r: [0, 0, 1.57] });
      part(B, id, 'shin' + s).block(.16, .13, .07, C.suitL, { p: [0, -.03, .1] }).box(.035, .34, .05, C.steelD, { p: [k * .13, -.2, 0] })
        .loft([[-.5, .125, .2, 0, .05], [-.43, .13, .2, 0, .04], [-.35, .11, .12, 0, -.01], [-.27, .1, .1]], 8, C.suitL).block(.24, .04, .38, C.black, { p: [0, -.49, .05] }).block(.1, .03, .04, C.lamp, { p: [0, -.4, .24], glow: 1.2 });
    }
    part(B, id, 'hips').loft([[-.12, .2, .16], [.02, .23, .18], [.14, .2, .15]], 10, C.suit).cyl(.235, .06, 12, C.steelD, { p: [0, .08, 0] })
      .block(.1, .17, .13, C.hazard, { p: [.26, -.02, .02] }).block(.1, .15, .12, C.suitL, { p: [-.26, -.02, .02] }).block(.12, .1, .07, C.suitL, { p: [.08, .05, .2] });
    part(B, id, 'chest').loft([[0, .19, .16], [.16, .25, .19], [.4, .29, .2], [.52, .2, .16]], 10, C.bone)
      .block(.32, .22, .1, C.suitL, { p: [0, .24, .19], r: [-.08, 0, 0] }).block(.12, .07, .03, C.lamp, { p: [.07, .28, .245], glow: 1.1 }).block(.06, .06, .03, C.hazard, { p: [-.08, .28, .245] }).block(.2, .025, .03, C.white, { p: [0, .19, .245], glow: .7 })
      .cyl(.185, .07, 12, C.steelD, { p: [0, .53, .01] });
    for (const k of [-1, 1]) { B.box(.045, .5, .05, C.suitL, { p: [k * .19, .27, .17], r: [.05, 0, k * .1] }); // harness
      B.loft([[-.3, .03, .03], [-.1, .035, .035, k * .08, .06], [.1, .035, .035, k * .06, .1], [.24, .03, .03, 0, .02]], 6, C.black, { p: [k * .2, .28, .16] }); }
    // pack: frame, reels, two thrusters, antenna. Reels are the only cyan you own.
    B.block(.58, .48, .2, C.suitL, { p: [0, .32, -.26] }).block(.62, .06, .26, C.steelD, { p: [0, .1, -.26] }); chevrons(B, .54, .1, .24, 5, [0, .585, -.26], [-1.57, 0, 0]);
    for (const k of [-1, 1]) B.cyl(.095, .44, 10, C.bone, { p: [k * .36, .34, -.24] }).cyl(.1, .05, 10, C.hazard, { p: [k * .36, .46, -.24] }).loft([[-.17, .12, .12], [-.02, .07, .07], [.05, .09, .09]], 10, C.black, { p: [k * .36, .08, -.27], r: [.35, 0, 0] }).cyl(.085, .02, 10, C.white, { p: [k * .36, -.075, -.325], r: [.35, 0, 0], glow: 9 });
    B.cyl(.012, .6, 5, C.steel, { p: [.24, .86, -.3], r: [-.25, 0, -.12] }).block(.05, .05, .05, C.white, { p: [.275, 1.15, -.375], glow: 2 });
    for (const r of ['reelA', 'reelB']) { part(B, id, r).cyl(.125, .04, 12, C.black, { r: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 3; i++) B.box(.035, .2, .03, C.cyan, { p: [Math.sin(i * 2.094) * .055, Math.cos(i * 2.094) * .055, -.018], r: [0, 0, -i * 2.094], s: [1, .55, 1], glow: 1.4 });
      B.cyl(.135, .012, 12, C.cyan, { p: [0, 0, -.004], r: [Math.PI / 2, 0, 0], glow: .45 }); }
    // helmet: a bubble with a wide lit visor and two headlamps
    part(B, id, 'head').loft([[-.07, .13, .14], [0, .18, .19], [.1, .205, .215], [.2, .185, .2], [.28, .12, .14], [.31, .04, .05]], 12, C.bone)
      .loft([[.0, .15, .03], [.05, .185, .07], [.15, .18, .075], [.2, .13, .04]], 10, C.visor, { p: [0, .0, .155], glow: .75 }).box(.3, .03, .1, C.suitL, { p: [0, .215, .14], r: [.35, 0, 0] })
      .block(.09, .11, .15, C.suitL, { p: [.215, .12, .02] }).block(.09, .11, .15, C.suitL, { p: [-.215, .12, .02] }).block(.06, .06, .03, C.white, { p: [.215, .13, .105], glow: 2.2 }).block(.06, .06, .03, C.white, { p: [-.215, .13, .105], glow: 2.2 }).box(.07, .02, .3, C.hazard, { p: [0, .305, -.02] });
    limb(B, id, 'armR', 'foreR', .1, .085, .075, .31, C.bone, 12, 1); limb(B, id, 'armL', 'foreL', .1, .085, .075, .31, C.bone, 12, 1);
    for (const [s, k] of [['R', -1], ['L', 1]]) {
      part(B, id, 'arm' + s).cyl(.135, .06, 12, C.steelD, { p: [k * .0, -.02, 0], r: [0, 0, k * .9] }).loft([[-.05, .11, .11], [.04, .125, .125], [.1, .07, .08]], 10, C.bone, { r: [0, 0, k * -.5], p: [k * .03, 0, 0] }).cyl(.098, .035, 10, s === 'L' ? C.hazard : C.suitL, { p: [0, -.2, 0] });
      part(B, id, 'fore' + s).cyl(.095, .05, 10, C.black, { p: [0, 0, 0] }).block(.15, .17, .15, C.suitL, { p: [0, -.17, 0] }).block(.12, .13, .12, C.black, { p: [0, -.28, 0] }); }
    part(B, id, 'foreL').block(.1, .14, .03, C.lamp, { p: [.07, -.16, .07], r: [0, .5, 0], glow: .8 }); // wrist screen
    part(B, id, 'handL').block(.12, .13, .13, C.suit, { p: [0, -.03, 0] }); part(B, id, 'handR').block(.13, .13, .14, C.suit, { p: [0, -.02, 0] });
    // umbilical: cut line still trailing from the pack, with white marker bands so you can always find yourself
    part(B, id, 'capeA'); const rb = [id.capeC, id.capeC, id.capeB, id.capeB, id.capeA, id.capeA];
    B.loft([[-1.2, .04, .04, .05, -.32], [-.95, .045, .045, .03, -.24], [-.7, .045, .045, 0, -.18], [-.4, .045, .045, -.02, -.12], [-.2, .05, .05, 0, -.12], [-.1, .07, .07, 0, -.1]], 7, C.black, { rb });
    for (const [y, x, z, b] of [[-1.24, .052, -.33, 'capeC'], [-.92, .028, -.235, 'capeC'], [-.6, -.006, -.16, 'capeB'], [-.32, -.01, -.12, 'capeA']]) B.loft([[y - .05, .062, .062, x, z], [y + .05, .062, .062, x, z - .0]], 7, C.white, { rb: [id[b], id[b]], glow: .9 });
  },

  husk(B, id) { // a dead man's suit, still on shift: cracked bubble, dragging hoses, a rotary cutter that never stopped
    limb(B, id, 'legR', 'shinR', .125, .095, .085, .44, C.husk); limb(B, id, 'legL', 'shinL', .13, .1, .085, .44, C.husk);
    for (const s of ['R', 'L']) { part(B, id, 'leg' + s).cyl(.138, .05, 9, C.huskD, { p: [0, -.12, 0] }); part(B, id, 'shin' + s).cyl(.105, .05, 9, C.huskD, { p: [0, -.16, 0] }).loft([[-.5, .12, .19, 0, .05], [-.4, .12, .17, 0, .03], [-.28, .09, .1]], 8, C.huskD); }
    part(B, id, 'legR').box(.04, .46, .06, C.rust, { p: [-.15, -.2, 0], r: [0, 0, .12] });
    part(B, id, 'hips').loft([[-.13, .2, .15], [.02, .22, .17], [.14, .18, .14]], 9, C.huskD).cyl(.225, .05, 10, C.rust, { p: [0, .08, 0], r: [.05, 0, .08] });
    part(B, id, 'chest').loft([[0, .18, .15], [.2, .25, .2], [.42, .28, .21, 0, -.02], [.54, .17, .15, 0, .01]], 9, C.husk)
      .block(.34, .24, .1, C.huskD, { p: [-.02, .24, .2], r: [.05, 0, -.1] }).block(.08, .06, .03, C.eye, { p: [.07, .28, .255], r: [0, 0, -.1], glow: 1.6 }).cyl(.18, .06, 10, C.rust, { p: [0, .54, .02], r: [.15, 0, .05] });
    chevrons(B, .24, .08, .03, 3, [-.08, .4, .205], [.1, 0, -.1]);
    B.block(.44, .5, .22, C.steelD, { p: [.03, .27, -.27], r: [0, 0, .07] }).cyl(.09, .42, 9, C.hazard, { p: [-.12, .3, -.4], r: [0, 0, .1] }).cyl(.09, .36, 9, C.husk, { p: [.13, .26, -.4], r: [0, 0, .05] }).cyl(.014, .5, 4, C.steel, { p: [-.2, .74, -.3], r: [-.5, 0, .8] });
    part(B, id, 'head').loft([[-.08, .12, .13], [.02, .18, .19], [.12, .2, .21], [.22, .16, .18], [.29, .07, .09]], 10, C.husk).loft([[-.02, .13, .04], [.05, .17, .07], [.15, .165, .07], [.2, .1, .04]], 9, C.black, { p: [0, .02, .15] })
      .block(.07, .05, .03, C.eye, { p: [.06, .11, .225], glow: 3 }).box(.018, .19, .02, C.eye, { p: [-.05, .1, .222], r: [0, 0, .6], glow: 1.1 }).box(.014, .12, .02, C.eye, { p: [-.075, .15, .218], r: [0, 0, -.7], glow: .8 }).block(.08, .1, .13, C.rust, { p: [-.21, .1, 0], r: [0, 0, .3] });
    limb(B, id, 'armR', 'foreR', .1, .085, .08, .32, C.husk); limb(B, id, 'armL', 'foreL', .095, .06, .05, .33, C.husk);
    part(B, id, 'armR').cyl(.135, .06, 10, C.rust, { r: [0, 0, -.9] }).box(.05, .4, .08, C.hazard, { p: [-.13, -.16, 0], r: [0, 0, .1] });
    part(B, id, 'foreR').block(.17, .24, .17, C.steelD, { p: [0, -.17, 0] });
    part(B, id, 'foreL').cyl(.085, .1, 8, C.huskD, { p: [0, -.04, 0] }).cyl(.018, .3, 5, C.steelD, { p: [.04, -.2, .02] }); part(B, id, 'handL').block(.09, .16, .06, C.steelD, { p: [0, -.04, .02] });
    part(B, id, 'capeA'); const rb = [id.capeC, id.capeB, id.capeB, id.capeA, id.capeA]; // torn air hoses
    for (const k of [-1, 1]) B.loft([[-1.0 + k * .12, .03, .03, k * .16, -.2], [-.7, .035, .035, k * .12, -.16], [-.4, .035, .035, k * .15, -.14], [-.1, .035, .035, k * .1, -.16], [.05, .04, .04, k * .08, -.12]], 6, k > 0 ? C.black : C.rust, { rb });
    part(B, id, 'handR').block(.12, .12, .16, C.black).block(.13, .15, .5, C.hazard, { p: [0, -.02, .22] }).block(.1, .06, .55, C.steelD, { p: [0, .04, .6] }).block(.15, .17, .16, C.black, { p: [0, -.02, .5] })
      .cyl(.31, .035, 14, C.steel, { p: [0, -.02, .98], r: [0, 0, 1.57] }).cyl(.1, .1, 8, C.rust, { p: [0, -.02, .98], r: [0, 0, 1.57] });
    for (let i = 0; i < 12; i++) { const a = i * .5236; B.box(.03, .07, .07, C.white, { p: [0, -.02 + Math.cos(a) * .32, .98 + Math.sin(a) * .32], r: [a + .4, 0, 0], glow: .3 }); }
    for (let i = 0; i < 7; i++) { const a = -.5 + i * .36; B.block(.11, .09, .135, i % 2 ? C.black : C.hazard, { p: [0, -.02 + Math.cos(a) * .37, .98 - Math.sin(a) * .37], r: [-a, 0, 0] }); } // striped saw guard
  },

  skitter(B, id) { // cable-spool vermin: fast, low, all blades
    part(B, id, 'hips').loft([[-.36, .08, .07], [-.18, .2, .15], [.12, .2, .16], [.32, .13, .1]], 8, C.suitL, { r: [Math.PI / 2, 0, 0] }).loft([[-.3, .06, .05, 0, -.13], [0, .13, .07, 0, -.17], [.26, .07, .05, 0, -.12]], 6, C.steel, { r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) B.loft([[0, .05, .05], [.2, .005, .02, 0, -.09]], 4, C.hazard, { p: [0, .16, .2 - i * .15] });
    part(B, id, 'chest').loft([[-.1, .16, .13], [.14, .2, .16], [.3, .11, .1]], 8, C.steelD, { r: [Math.PI / 2, 0, 0] });
    part(B, id, 'head').loft([[-.08, .1, .08], [.08, .13, .1], [.38, .03, .03, 0, .03]], 6, C.bone, { r: [Math.PI / 2, 0, 0] }).block(.05, .04, .1, C.eye, { p: [.09, .07, .12], glow: 3 }).block(.05, .04, .1, C.eye, { p: [-.09, .07, .12], glow: 3 });
    part(B, id, 'jaw').loft([[0, .09, .03], [.34, .02, .015]], 4, C.steel, { r: [Math.PI / 2, 0, 0] });
    for (const [u, l, k, f] of [['armR', 'foreR', -1, 1], ['armL', 'foreL', 1, 1], ['legR', 'shinR', -1, -1], ['legL', 'shinL', 1, -1]]) {
      const d = new THREE.Vector3(k * .42, .3, f * .14), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), 'YXZ');
      part(B, id, u).loft([[0, .06, .06], [L * .6, .075, .06], [L, .04, .04]], 6, C.steelD, { r: [e.x, e.y, e.z] });
      const d2 = new THREE.Vector3(k * .3, -.88, f * .16), e2 = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2.clone().normalize()), 'YXZ');
      part(B, id, l).loft([[-.08, .03, .05], [.12, .07, .05], [.4, .05, .035], [d2.length(), .005, .01]], 4, C.steel, { r: [e2.x, e2.y, e2.z] });
    }
    part(B, id, 'tailA').loft([[0, .07, .07], [.38, .05, .05]], 6, C.steelD, { r: [-Math.PI / 2, 0, 0] }); part(B, id, 'tailB').loft([[0, .05, .05], [.34, .035, .035]], 6, C.suitL, { r: [-Math.PI / 2, 0, 0] });
    part(B, id, 'tailC').loft([[0, .035, .035], [.12, .09, .03], [.42, .005, .01]], 4, C.hazard, { r: [-Math.PI / 2, 0, 0] });
  },

  pavise(B, id) { // cargo loader carrying a blast door
    limb(B, id, 'legR', 'shinR', .16, .13, .12, .44, C.steelD); limb(B, id, 'legL', 'shinL', .16, .13, .12, .44, C.steelD);
    for (const s of ['R', 'L']) { part(B, id, 'leg' + s).cyl(.05, .42, 7, C.steel, { p: [0, -.2, .15] }); part(B, id, 'shin' + s).block(.3, .16, .44, C.black, { p: [0, -.42, .05] }).block(.26, .26, .2, C.hazard, { p: [0, -.2, .02] }); }
    part(B, id, 'hips').block(.5, .24, .36, C.steelD, { p: [0, 0, 0] }).cyl(.26, .08, 12, C.steel, { p: [0, .13, 0] });
    part(B, id, 'chest').block(.66, .5, .46, C.hazard, { p: [0, .3, 0] }).block(.7, .1, .5, C.black, { p: [0, .1, 0] }).block(.5, .16, .3, C.steelD, { p: [0, .58, -.05] });
    chevrons(B, .6, .1, .06, 5, [0, .48, .22]); B.block(.48, .44, .24, C.steelD, { p: [0, .3, -.32] });
    for (let i = 0; i < 4; i++) B.box(.4, .035, .04, C.eye, { p: [0, .16 + i * .09, -.445], glow: 1.3 }); // the cooling grille is the weak side
    for (const k of [-1, 1]) B.cyl(.05, .34, 7, C.black, { p: [k * .19, .66, -.3], r: [-.2, 0, 0] });
    part(B, id, 'head').cyl(.07, .12, 8, C.black, { p: [0, 0, .02] }).block(.34, .15, .22, C.steelD, { p: [0, .1, .05] }).cyl(.06, .05, 10, C.eye, { p: [-.08, .1, .17], r: [1.57, 0, 0], glow: 2.6 }).cyl(.035, .05, 8, C.eye, { p: [.07, .12, .17], r: [1.57, 0, 0], glow: 1.8 }).cyl(.035, .05, 8, C.black, { p: [.07, .06, .17], r: [1.57, 0, 0] });
    limb(B, id, 'armR', 'foreR', .12, .1, .09, .32, C.steelD); limb(B, id, 'armL', 'foreL', .12, .1, .09, .32, C.steelD);
    for (const [s, k] of [['R', -1], ['L', 1]]) { part(B, id, 'arm' + s).cyl(.17, .22, 12, C.black, { p: [k * .02, 0, 0], r: [0, 0, 1.57] }).cyl(.11, .26, 10, C.hazard, { p: [k * .02, 0, 0], r: [0, 0, 1.57] }); part(B, id, 'fore' + s).block(.2, .2, .22, C.hazard, { p: [0, -.16, 0] }); }
    // the door: frame, two leaves, window, hinges, warning band, a hull number in blocks
    part(B, id, 'foreL'); const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
    const Q = E(.2, -.35, 0).multiply(E(-1.15, -.35, .15)).multiply(E(-.75, 0, 0)).invert(), qe = new THREE.Euler().setFromQuaternion(Q, 'YXZ'), r = [qe.x, qe.y, qe.z];
    const at = (x, y, z) => { const v = new THREE.Vector3(x - .22, y - .2, .14 - z).applyQuaternion(Q); return [v.x, v.y - .28, v.z]; };
    const slab = (w, h, d, col, x, y, z, o = {}) => B.block(w, h, d, col, { p: at(x, y, z), r, ...o }); // x across, y up, -z towards the enemy: upright in the guard pose
    slab(1.16, 1.5, .1, C.steelD, 0, 0, 0); slab(.5, 1.3, .06, C.bone, -.27, 0, -.07); slab(.5, 1.3, .06, C.bone, .27, 0, -.07); slab(1.2, .13, .16, C.black, 0, .7, -.01); slab(1.2, .13, .16, C.black, 0, -.7, -.01);
    for (let i = 0; i < 6; i++) slab(.1, .2, .02, i % 2 ? C.black : C.hazard, -.475 + i * .19, -.45, -.105);
    slab(.34, .16, .03, C.black, .27, .38, -.105); slab(.28, .1, .03, C.eye, .27, .38, -.115, { glow: .5 });
    for (const y of [-.4, .1, .5]) slab(.1, .16, .14, C.steel, .6, y, -.02);
    for (const [x, y, w, h] of [[-.36, .3, .04, .28], [-.18, .3, .04, .28], [-.27, .42, .2, .04], [-.27, .18, .2, .04], [-.27, .05, .2, .04], [-.2, -.08, .04, .24]]) slab(w, h, .02, C.suit, x, y, -.105); // "07"
    part(B, id, 'handR').block(.16, .16, .18, C.black).cyl(.06, .7, 8, C.steelD, { p: [0, -.02, .35], r: [1.57, 0, 0] }).cyl(.17, .4, 12, C.steel, { p: [0, -.02, .8], r: [1.57, 0, 0] }).cyl(.18, .08, 12, C.hazard, { p: [0, -.02, .72], r: [1.57, 0, 0] }).cyl(.13, .06, 12, C.black, { p: [0, -.02, 1.02], r: [1.57, 0, 0] });
  },

  stitcher(B, id) { // hull-repair robot: no face, a mast of lenses, two torch arms, gas bottles
    limb(B, id, 'legR', 'shinR', .06, .05, .045, .44, C.steel, 6); limb(B, id, 'legL', 'shinL', .06, .05, .045, .44, C.steel, 6);
    for (const s of ['R', 'L']) { part(B, id, 'leg' + s).cyl(.09, .1, 9, C.black, { r: [0, 0, 1.57] }).cyl(.03, .36, 6, C.hazard, { p: [0, -.22, -.09] }); part(B, id, 'shin' + s).cyl(.075, .11, 9, C.black, { r: [0, 0, 1.57] }).cyl(.12, .05, 9, C.black, { p: [0, -.48, .02] }).cyl(.07, .08, 8, C.steelD, { p: [0, -.42, .01] }); }
    part(B, id, 'hips').cyl(.13, .2, 10, C.steelD).cyl(.18, .06, 12, C.black, { p: [0, .08, 0] });
    part(B, id, 'chest').cyl(.07, .3, 8, C.black, { p: [0, .1, 0] }).block(.44, .3, .3, C.bone, { p: [0, .38, 0] }).block(.46, .06, .32, C.steelD, { p: [0, .27, 0] }); chevrons(B, .38, .08, .04, 4, [0, .44, .15]);
    B.block(.2, .1, .03, C.eye, { p: [0, .34, .16], glow: .8 });
    for (const k of [-1, 1]) B.loft([[-.3, .08, .08], [-.24, .12, .12], [.22, .12, .12], [.29, .06, .06], [.38, .035, .035]], 10, k > 0 ? C.hazard : C.steel, { p: [k * .14, .28, -.28], r: [-.05, 0, 0] }).box(.05, .05, .1, C.black, { p: [k * .14, .28, -.16] });
    // lens mast instead of a head
    part(B, id, 'head').cyl(.03, .2, 6, C.steelD, { p: [0, -.02, 0] }).block(.3, .13, .15, C.black, { p: [0, .12, .02] }).cyl(.07, .08, 12, C.steelD, { p: [-.07, .13, .12], r: [1.57, 0, 0] }).cyl(.05, .03, 12, C.eye, { p: [-.07, .13, .17], r: [1.57, 0, 0], glow: 2.6 }).cyl(.035, .05, 8, C.eye, { p: [.07, .16, .12], r: [1.57, 0, 0], glow: 1.4 }).cyl(.035, .05, 8, C.steel, { p: [.08, .09, .12], r: [1.57, 0, 0] }).cyl(.008, .36, 4, C.steel, { p: [.12, .34, -.03], r: [-.2, 0, -.15] });
    limb(B, id, 'armR', 'foreR', .05, .045, .04, .32, C.steel, 6); limb(B, id, 'armL', 'foreL', .05, .045, .04, .32, C.steel, 6);
    for (const [s, k] of [['R', -1], ['L', 1]]) { part(B, id, 'arm' + s).cyl(.1, .14, 10, C.black, { r: [0, 0, 1.57] }).cyl(.06, .17, 8, C.hazard, { r: [0, 0, 1.57] }); part(B, id, 'fore' + s).cyl(.07, .12, 9, C.black, { r: [0, 0, 1.57] }).loft([[-.3, .02, .02, 0, -.07], [-.1, .02, .02, 0, -.12], [.05, .02, .02, 0, -.05]], 5, C.rust);
      part(B, id, 'hand' + s).block(.13, .15, .16, C.hazard).cyl(.035, .44, 7, C.steel, { p: [0, -.02, .26], r: [1.57, 0, 0], top: .022 }).cyl(.055, .05, 8, C.black, { p: [0, -.02, .34], r: [1.57, 0, 0] }).block(.05, .05, .09, C.weld, { p: [0, -.02, .52], glow: 2.8 }); }
  },

  splicer(B, id) { // crane-armed welder, 3.6 m at scale: one arm is the building crane
    limb(B, id, 'legR', 'shinR', .15, .11, .1, .44, C.steelD); limb(B, id, 'legL', 'shinL', .15, .11, .1, .44, C.steelD);
    for (const s of ['R', 'L']) { part(B, id, 'shin' + s).loft([[-.5, .2, .26, 0, .05], [-.42, .19, .22, 0, .03], [-.3, .12, .13]], 4, C.black).block(.2, .3, .12, C.hazard, { p: [0, -.2, .1] }); part(B, id, 'leg' + s).cyl(.035, .4, 6, C.steel, { p: [0, -.22, -.14] }); }
    part(B, id, 'hips').loft([[-.16, .24, .2], [.02, .3, .22], [.16, .2, .17]], 8, C.rustD).hoop(.26, .05, .08, 10, C.steel, { p: [0, .1, 0] });
    part(B, id, 'chest').loft([[0, .2, .17], [.2, .36, .26], [.48, .42, .28, -.04, -.05], [.62, .2, .18]], 8, C.slabD).block(.5, .34, .12, C.hazard, { p: [.04, .3, .24], r: [.12, 0, 0] });
    for (let i = 0; i < 3; i++) B.box(.09, .36, .13, C.black, { p: [-.12 + i * .16, .3, .245], r: [.12, 0, .5] });
    B.block(.5, .5, .3, C.steelD, { p: [0, .3, -.32] }).block(.12, .34, .06, C.eye, { p: [.12, .3, -.48], glow: 1.7 }).block(.12, .34, .06, C.eye, { p: [-.12, .3, -.48], glow: 1.7 });
    for (const k of [-1, 1]) B.cyl(.055, .7, 6, C.black, { p: [k * .2, .8, -.34], r: [-.2, 0, k * -.15], top: .07 });
    // mast and cable over the crane shoulder: this is the silhouette
    B.box(.09, 1.0, .09, C.hazard, { p: [-.32, .95, -.22], r: [.15, 0, .5] }).box(.09, .75, .09, C.hazard, { p: [-.72, 1.2, .1], r: [1.1, 0, .5] }).cyl(.015, .9, 4, C.black, { p: [-.72, .95, .2], r: [.5, 0, -.2] });
part(B, id, 'head').cyl(.09, .12, 8, C.black, { p: [0, -.02, 0] }).block(.4, .16, .24, C.steelD, { p: [0, .09, .06] }).block(.42, .04, .26, C.hazard, { p: [0, .18, .06] }).cyl(.075, .08, 12, C.black, { p: [-.1, .09, .19], r: [1.57, 0, 0] }).cyl(.058, .03, 12, C.eye, { p: [-.1, .09, .24], r: [1.57, 0, 0], glow: 3 });
    for (const [x, y] of [[.05, .12], [.13, .12], [.05, .05], [.13, .05]]) B.cyl(.026, .05, 8, C.eye, { p: [x, y, .19], r: [1.57, 0, 0], glow: 2 });
    limb(B, id, 'armR', 'foreR', .17, .14, .13, .32, C.steelD); limb(B, id, 'armL', 'foreL', .1, .08, .07, .32, C.steelD);
    part(B, id, 'armR').cyl(.27, .3, 14, C.hazard, { r: [0, 0, 1.57], p: [-.04, 0, 0] }).cyl(.2, .36, 12, C.black, { r: [0, 0, 1.57], p: [-.04, 0, 0] }).block(.34, .2, .4, C.steelD, { p: [.02, .24, -.05] });
    part(B, id, 'foreR').block(.32, .36, .32, C.rust, { p: [0, -.12, 0] }).cyl(.045, .4, 6, C.steel, { p: [-.15, -.08, .12] }).cyl(.045, .4, 6, C.steel, { p: [.15, -.08, .12] });
    // girder jaw instead of a weapon
    part(B, id, 'handR').block(.3, .26, .34, C.black).box(.1, .3, 1.1, C.hazard, { p: [0, .02, .62] }).box(.24, .06, 1.1, C.steelD, { p: [0, .17, .62] }).box(.24, .06, 1.1, C.steelD, { p: [0, -.13, .62] }).loft([[0, .2, .16], [.3, .24, .12, 0, .1], [.62, .05, .04, 0, .3]], 4, C.steel, { p: [0, .02, 1.1], r: [1.57, 0, 0] }).loft([[0, .2, .1], [.3, .2, .08, 0, -.12], [.55, .05, .03, 0, -.1]], 4, C.rust, { p: [0, .02, 1.1], r: [1.57, 0, 0] });
    part(B, id, 'armL').cyl(.17, .24, 12, C.black, { r: [0, 0, 1.57] }).cyl(.11, .3, 10, C.hazard, { r: [0, 0, 1.57] });
    part(B, id, 'handL').block(.13, .16, .16, C.hazard).cyl(.05, .6, 6, C.steel, { p: [0, -.02, .32], r: [1.57, 0, 0], top: .03 }).block(.07, .07, .12, C.weld, { p: [0, -.02, .66], glow: 3 });
    part(B, id, 'capeA'); for (const k of [-1, 1]) B.loft([[-1.0, .04, .04, k * .24, -.2], [-.6, .045, .045, k * .2, -.2], [-.2, .045, .045, k * .16, -.24], [.05, .05, .05, k * .1, -.18]], 6, C.black, { rb: [id.capeC, id.capeB, id.capeA, id.capeA] });
  },

  counterweight(B, id) { // the ballast itself, up and walking, dragging the end of its cable
    limb(B, id, 'legR', 'shinR', .2, .17, .17, .44, C.slabD); limb(B, id, 'legL', 'shinL', .2, .17, .17, .44, C.slabD);
    for (const s of ['R', 'L']) part(B, id, 'shin' + s).block(.46, .22, .54, C.slab, { p: [0, -.38, .05] }).block(.38, .3, .36, C.slabD, { p: [0, -.16, 0] }).box(.47, .05, .55, C.hazard, { p: [0, -.36, .05] });
    part(B, id, 'hips').block(.66, .3, .46, C.steelD, { p: [0, 0, 0] }).hoop(.36, .06, .1, 12, C.steel, { p: [0, .12, 0] });
    // torso: stacked ballast plates, a molten seam between them
    part(B, id, 'chest').loft([[.02, .3, .26], [.86, .4, .32]], 8, C.eye, { glow: 1.5 });
    for (let i = 0; i < 5; i++) { const w = [.72, .98, 1.16, 1.2, 1.0][i]; B.block(w, .155, .52 + w * .22, i % 2 ? C.slabD : C.slab, { p: [(i % 2 ? .02 : -.02), .09 + i * .185, -.02], r: [0, [.03, -.04, .05, -.02, .03][i], 0], bevel: .2 }); }
    B.block(.5, .1, .3, C.hazard, { p: [0, .46, .4] }).block(.3, .12, .4, C.steelD, { p: [0, .98, -.02] });
    B.hoop(.2, .07, .09, 10, C.steel, { p: [0, 1.12, -.05] }).box(.12, .5, .12, C.steelD, { p: [.42, 1.1, -.2], r: [.1, 0, -.2] }).box(.12, .34, .12, C.steelD, { p: [-.44, 1.04, -.2], r: [.1, 0, .25] });
    part(B, id, 'head').loft([[-.02, .13, .1], [.1, .16, .12], [.2, .1, .08]], 4, C.black, { p: [0, -.02, .42] }).box(.2, .05, .04, C.eye, { p: [0, .08, .55], glow: 3.4 });
    limb(B, id, 'armR', 'foreR', .17, .15, .15, .38, C.steelD); limb(B, id, 'armL', 'foreL', .17, .15, .15, .38, C.steelD);
    for (const [s, k] of [['R', -1], ['L', 1]]) { part(B, id, 'arm' + s).block(.42, .42, .5, C.slab, { p: [k * .1, .02, 0], r: [0, 0, k * .18] }).box(.44, .06, .52, C.hazard, { p: [k * .1, -.08, 0], r: [0, 0, k * .18] });
      part(B, id, 'fore' + s).block(.36, .34, .38, C.slabD, { p: [0, -.2, 0] }); part(B, id, 'hand' + s).block(.44, .36, .46, C.slab, { p: [0, -.12, .02] }).box(.45, .06, .12, C.black, { p: [0, -.2, .2] }).box(.3, .05, .05, C.eye, { p: [0, -.02, .25], glow: 1.8 }); }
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
  // arc cutter: two rails with a live arc between them
  cutter(B) { B.block(.09, .13, .3, C.black, { p: [0, -.01, -.06] }).block(.14, .22, .32, C.hazard, { p: [0, 0, .24] }).block(.15, .08, .12, C.black, { p: [0, .02, .24] }).cyl(.05, .24, 8, C.steelD, { p: [0, .13, .22], r: [1.57, 0, 0] });
    B.block(.07, .055, .86, C.steelD, { p: [0, .1, .8], bevel: .3 }).block(.07, .055, .7, C.steelD, { p: [0, -.1, .72], bevel: .3 }).block(.09, .1, .1, C.bone, { p: [0, .08, 1.24] }).block(.09, .09, .1, C.bone, { p: [0, -.09, 1.08] }).box(.028, .13, .78, C.weld, { p: [0, 0, .78], glow: 1.5 }); },
  // arc lance: long insulated pole, coil head
  pike(B) { B.cyl(.03, 1.7, 7, C.steelD, { p: [0, 0, .3], r: [1.57, 0, 0] }).block(.12, .14, .3, C.hazard, { p: [0, 0, -.45] }); for (let i = 0; i < 4; i++) B.cyl(.08 - i * .008, .05, 10, i % 2 ? C.steel : C.bone, { p: [0, 0, .95 + i * .1], r: [1.57, 0, 0] }); B.block(.03, .05, .42, C.steelD, { p: [.06, 0, 1.45] }).block(.03, .05, .42, C.steelD, { p: [-.06, 0, 1.45] }).box(.07, .025, .4, C.weld, { p: [0, 0, 1.47], glow: 1.7 }); },
  // breaching hammer: piston in a cage
  maul(B) { B.cyl(.036, 1.1, 7, C.black, { p: [0, 0, .25], r: [1.57, 0, 0] }).cyl(.15, .5, 12, C.steelD, { p: [0, 0, .9] }).cyl(.17, .08, 12, C.hazard, { p: [0, .16, .9] }).cyl(.17, .08, 12, C.hazard, { p: [0, -.16, .9] }).cyl(.11, .14, 12, C.steel, { p: [0, -.32, .9] }).cyl(.155, .05, 12, C.weld, { p: [0, 0, .9], glow: 1.5 }).block(.1, .1, .3, C.bone, { p: [0, .02, .62] }); },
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
        w.x+=uTear*(hh(band*3.+floor(uT*24.))-.5)*1.1;
        vec4 mv=viewMatrix*w; vN=normalize(transformedNormal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `uniform float uT,uK,uFlash,uTear; uniform vec3 uC,uW; varying vec3 vN,vV; varying float vY;
      void main(){
        float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
        float line=.72+.28*smoothstep(.3,.5,abs(fract(vY*15.-uT*1.2)-.5)*2.);
        float sweep=smoothstep(.16,0.,abs(fract(vY*.42-uT*.55)-.5)-.0);
        float slip=step(.965,fract(sin(floor(vY*9.-uT*3.)*91.7+floor(uT*9.))*4375.5)); vec3 c=mix(uC*.40,uW,clamp(f*1.25+sweep*.3+slip*.6,0.,1.))*line; c+=uC*.16; c=mix(c,uW*1.3,max(uFlash,uTear*.4));
        gl_FragColor=vec4(c,clamp((.66+f*.6+sweep*.2)*uK,0.,1.));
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
  let arm = null; let held = ''; const setWeapon = w0 => { const w = typeof w0 === 'number' ? (w0 > 4 ? 'maul' : w0 > 2 ? 'pike' : 'cutter') : w0; if (kind !== 'hero' || w === held) return; held = w; if (arm) bones.handR.remove(arm); arm = new THREE.Mesh(weaponGeometry(w), echo ? staticEcho(mat) : mat); arm.position.y = -.03; arm.castShadow = !echo; arm.renderOrder = mesh.renderOrder; arm.frustumCulled = false; bones.handR.add(arm); };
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
      else { u.uJet.value += ((st.anim === 'roll' ? 1 : st.speed > 1 ? .34 : .06) - u.uJet.value) * Math.min(1, dt * 14); // attackers heat up while winding: danger colour, readable from the high camera
        let want = kind !== 'hero' && st.anim === 'attack' && st.phase === 'wind' ? .06 + t * t * .42 : 0; if (o.phase2) want = Math.max(want, .16 + .07 * Math.sin(u.uJet.value * 9 + performance.now() * .006)); u.uHot.value += (want - u.uHot.value) * Math.min(1, dt * 18);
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
