// okafor. Every attack in the game as data. Rigs pose from it, combat hits from it, tells draw from it.
// wind/active/rec in seconds. style: how the rig swings. shape: ground tell + hit area.
//   arc {reach,arc(rad)}  circle {reach, ahead}  line {reach,width}  ring {reach,inner}
const m = (style, wind, active, rec, dmg, shape, x = {}) => ({ style, wind, active, rec, dmg, shape, cost: 0, lunge: 0, poise: 20, stop: .06, ...x });
export const MOVES = {
  // player
  light1: m('swingR', .16, .10, .22, 20, { type: 'arc', reach: 2.3, arc: 2.2 }, { cost: 16, lunge: .9 }),
  light2: m('swingL', .15, .10, .24, 22, { type: 'arc', reach: 2.3, arc: 2.2 }, { cost: 16, lunge: .9 }),
  light3: m('thrust', .20, .10, .34, 30, { type: 'line', reach: 3.0, width: 1.0 }, { cost: 20, lunge: 1.5, poise: 30 }),
  heavy: m('overhead', .48, .12, .42, 52, { type: 'circle', reach: 1.7, ahead: 1.7 }, { cost: 34, lunge: 1.1, poise: 60, stop: .11 }),
  // husk: slow, honest
  huskSwing: m('swingR', .55, .14, .60, 18, { type: 'arc', reach: 2.3, arc: 1.9 }, { lunge: .8 }),
  huskSlam: m('overhead', .80, .14, .80, 30, { type: 'circle', reach: 1.6, ahead: 1.6 }, { lunge: .6, poise: 40 }),
  // skitter: fast lunge
  skitLunge: m('lunge', .50, .28, .60, 15, { type: 'line', reach: 5.0, width: 1.2 }, { lunge: 4.6 }),
  // pavise: shield, front is blocked
  pavBash: m('thrust', .55, .14, .60, 16, { type: 'line', reach: 2.6, width: 1.6 }, { lunge: 1.2, poise: 45 }),
  pavSlam: m('overhead', .85, .16, 1.0, 34, { type: 'circle', reach: 2.2, ahead: 1.4 }, { poise: 60 }),
  // stitcher: welder, ranged
  stitchShot: m('throw', .65, .05, .70, 14, { type: 'line', reach: 13, width: .7 }, { shot: { speed: 13, r: .35 } }),
  stitchArc: m('swingL', .50, .16, .55, 16, { type: 'arc', reach: 2.4, arc: 2.6 }),
  // boss 1: the Splicer
  splSweep: m('sweep', .85, .24, .70, 26, { type: 'arc', reach: 6.0, arc: 3.6 }, { poise: 60, stop: .1 }),
  splSlam: m('overhead', 1.05, .16, 1.15, 42, { type: 'circle', reach: 2.8, ahead: 4.2 }, { poise: 80, stop: .12 }),
  splCharge: m('lunge', .90, .55, 1.0, 34, { type: 'line', reach: 12, width: 2.6 }, { lunge: 11, poise: 80 }),
  splSparks: m('throw', .75, .06, .60, 14, { type: 'arc', reach: 11, arc: 1.3 }, { shot: { speed: 11, r: .35, count: 5, spread: 1.1 } }),
  // boss 2: Counterweight
  cwStomp: m('slam', .90, .16, .80, 36, { type: 'circle', reach: 4.6, ahead: 0 }, { poise: 90, stop: .12 }),
  cwCable: m('sweep', 1.0, .34, .80, 32, { type: 'ring', reach: 9.0, inner: 3.4 }, { poise: 80, stop: .1 }),
  cwFall: m('overhead', 1.15, .16, 1.2, 50, { type: 'circle', reach: 3.4, ahead: 4.6 }, { poise: 99, stop: .14 }),
  cwRush: m('lunge', .95, .60, 1.0, 38, { type: 'line', reach: 13, width: 3.2 }, { lunge: 12, poise: 99 }),
};
export const moveDur = id => { const k = MOVES[id]; return k ? k.wind + k.active + k.rec : 0; };
