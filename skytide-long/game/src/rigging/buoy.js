// THE RIGGING, PART 3: THE OPEN WATER (Dov). levels/rigging.js calls it while the place is built: (K, G, plan). Low and wide. Here the sea rings as well: every four seconds the buoys strike and the wind turns without asking. Grey.
// HE NEVER KNOWS IN WHICH WIND HE ARRIVES, so everything hangs in pairs: one wind shows the left one, the other the right one. Whoever rings changes sides, whoever waits lets the sea do it.
//   A 1 THE FERRY      he drops from the slope onto a raft. A beam on the water goes to and fro by itself: one stands on it and is carried              stand
//   A 2 HANGING ON     a hoop he holds is carried round to the next raft. Whoever lets go before that flies straight on, to a small wreck (spoon)       hang and wait
//   D   TAKING IT BACK a bridge of three beams, longer than four seconds: the sea turns it away with him on it, a drop brings it back                  stamp
//   B   HIS RING, TOO  gong, hoop, gong, hoop without ground: his ring brings the next hoop round. The buoy strikes in between; its lamp says when     hurry
//   C   THE SAILS      a full sail throws him up to a gong, and that ring fills the sail he comes down on, up and over to the raft before the flagship  take turns with the sea
// FOOT: the sea is painted BEHIND everything (sky), so whatever stands in it ends just under its surface, otherwise legs hang in front of the water.
// Each leg is written straight on, from +z to -z, and laid into the great arc by two points (FRAMES): over the open water to the north, far west, and back to the flagship.
import * as THREE from 'three'; import { flight, launchSpeed } from '../player/metrics.js';
export const HERE = { d0: [0, 2, 0], d1: [0, 2, -55], b0: [-7, 2, -58], r0: [0, 1.5, 0], r1: [10, 1.5, -25], wreck: [9.5, 1.2, -55], r2: [-7, 2, -58], r3: [-7, 3, -118], end: [-7, 8, -179] }, SIZE = { r0: 6.6, r1: 6, r2: 5.6, d1: 5.6, b0: 5.6, r3: 6.6 };
const lay = (p0, q0, p1, q1) => { const tw = Math.atan2(q1[0] - q0[0], q1[1] - q0[1]) - Math.atan2(p1[0] - p0[0], p1[2] - p0[2]), c = Math.cos(tw), s = Math.sin(tw); return { at: [q0[0] - p0[0] * c - p0[2] * s, 0, q0[1] + p0[0] * s - p0[2] * c], tw }; };
export const FRAMES = { A: lay(HERE.r0, [58, -56], HERE.r2, [23.5, -103]), D: lay(HERE.d0, [23.5, -103], HERE.d1, [-31, -108]), B: lay(HERE.b0, [-31, -108], HERE.r3, [-86, -82]), C: lay(HERE.r3, [-86, -82], HERE.end, [-46, -38]) };
export const toWorld = (f, x, y, z) => { const { at, tw } = FRAMES[f], c = Math.cos(tw), s = Math.sin(tw); return [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c]; };
export const toLocal = (f, x, y, z) => { const { at, tw } = FRAMES[f], c = Math.cos(tw), s = Math.sin(tw), X = x - at[0], Z = z - at[2]; return [X * c - Z * s, y - at[1], X * s + Z * c]; };
const FOOT = -.25, Q = Math.PI / 2, N = Math.PI, E = Q;
export default function buoy(K, G, plan) {
  let f = 'A'; const ent = (type, x, y, z, o = {}) => K.entity({ type, pos: toWorld(f, x, y, z), ...o, yaw: (o.yaw ?? 0) + FRAMES[f].tw }), still = fn => K.at({ pos: FRAMES[f].at, yaw: FRAMES[f].tw }, fn);
  const mast = (x, z, h, r = .4) => still(() => K.log([x, FOOT, z], [x, h, z], r, { taper: .7 })), yard = (x, y, z, o) => { mast(x, z, y + (o.high ?? 5)); return ent('yard', x, y, z, { top: (o.high ?? 5) + .2, ...o }); };
  // rafts are round: one arrives from one side and leaves to another
  const raft = (id, r) => still(() => { const [x, y, z] = HERE[id]; K.add(new THREE.CylinderGeometry(r, r * .92, .9, 26).translate(x, y - .45, z), 'wood'); K.add(new THREE.TorusGeometry(r * .98, .2, 6, 30).rotateX(Q).translate(x, y - .1, z), 'wood_dark', { collide: false }); for (let i = 0; i < 3; i++) K.log([x + Math.cos(i * 2.1 + .5) * r * .7, y - .8, z + Math.sin(i * 2.1 + .5) * r * .7], [x + Math.cos(i * 2.1 + .5) * r * .7, FOOT, z + Math.sin(i * 2.1 + .5) * r * .7], .3); });
  const pair = (y, z, x = -7, off = 3, down = 2.4) => { for (const a of [-1, 1]) yard(x + a * (off + 8), y + down, z, { yaw: a < 0 ? E : N, turn: 1, arm: [-2.5, 8], high: 4, carry: [{ type: 'hoop', at: 8, down }] }); };
  const gong = (x, y, z, id) => { ent('gong', x, y, z, { r: 1.1, id }); still(() => { for (const a of [-1, 1]) K.log([x + a * 1.9, FOOT, z], [x + a * 1.9, y + 2.3, z], .16); K.beam([x - 1.9, y + 2.2, z], [x + 1.9, y + 2.2, z], .2, .2, { mat: 'wood_dark', collide: false }); }); };

  // ---- A
  for (const id of ['r0', 'r1', 'r2']) raft(id, SIZE[id]); ent('buoy', -8, 0, -15, { reach: 30 }); ent('buoy', -20, 0, -44, { reach: 30 });
  still(() => { const [x, y, z] = HERE.wreck; K.at({ pos: [x, y, z], yaw: .25, pitch: -.05, roll: .1 }, () => K.hull({ L: 13, B: 6, D: 1.6, holds: [], broken: .2, rail: .3 })); });
  yard(12.5, 1.6, -9.5, { yaw: N, turn: 1, arm: [-2, 10.5], w: 1.5, high: 6 });
  yard(-1, 10.6, -39.5, { yaw: E, turn: 1, arm: [-2.5, 8.5], high: 4, carry: [{ type: 'hoop', at: 8.5, down: 2.6 }] });
  { const [x, y, z] = HERE.wreck; ent('spoon', x, y + 1.2, z - 1.5, { id: 'spoon3' }); }
  // ---- D
  f = 'D'; raft('d1', SIZE.d1); ent('buoy', 11, 0, -20, { reach: 36 }); for (const z of [-12.9, -27.3, -41.7]) { yard(0, 2.02, z, { yaw: N, turn: 1, arm: [-7.1, 7.1], w: 1.6, high: 5 }); still(() => { K.add(new THREE.CylinderGeometry(1.9, 1.75, .3, 20).translate(0, 1.85, z), 'wood', { oneWay: true }); }); }
  // ---- B
  f = 'B'; ent('buoy', 7, 0, -84, { reach: 34 }); gong(-7, 7, -67.5, 'w1'); pair(9.2, -79); gong(-7, 8.6, -88.5, 'w2'); pair(10.8, -100); raft('r3', SIZE.r3);
  // ---- C
  f = 'C'; ent('buoy', 9, 0, -138, { reach: 40 });
  const poles = (y, z, off = 4.6) => still(() => { for (const a of [-2, 0, 2]) K.log([-7 + a * off, FOOT, z + 3.1], [-7 + a * off, y + 3, z + 3.1], .26); });
  const sails = (y, z, up, on, off = 4.6) => { for (const a of [-1, 1]) ent('sail', -7 + a * off, y, z, { yaw: N, w: 7.2, d: 6.4, up, on, along: a < 0 }); poles(y, z, off); };
  sails(1.6, -129.4, 9, 8); gong(-7, 10, -139, 'w3'); sails(7, -147, 9, 8); gong(-7, 15.4, -156.5, 'w4');
  // the last pair means a place: each points at the raft and throws just so fast that he comes down on it by himself. (plan.js is shared and is never written to while a place is built)
  { const [ex, ey, ez] = HERE.end, y = 12.4, z = -164.5, up = 7, sec = flight(launchSpeed(up), 0, { landY: ey - y }).time; for (const a of [-1, 1]) { const x = ex + a * 4.6; ent('sail', x, y, z, { yaw: Math.atan2(ex - x, ez - z), w: 7.2, d: 6.4, up, on: Math.hypot(ex - x, ez - z) / sec, along: a < 0 }); } poles(y, z); }
  // where the swell brings him back to. G.rigging is there as soon as the place runs
  let told = false; K.update(() => { if (told || !G.rigging?.land) return; told = true; for (const [id, fr, to, r = SIZE[id]] of [['r0', 'A', 'r1'], ['r1', 'A', 'r2'], ['d0', 'D', 'd1', SIZE.r2], ['b0', 'B', 'r3'], ['r3', 'C', 'end']]) { const a = toWorld(fr, ...HERE[id]), b = toWorld(fr, ...HERE[to]); G.rigging.land(a, r + .8, Math.atan2(b[0] - a[0], b[2] - a[2])); } });
}
