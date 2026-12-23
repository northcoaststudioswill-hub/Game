// The rock between the places (low/forms.js): where everything stands, by hand. No THREE in here.
//
//   MARKS    the big rock: what he sees next, from anywhere, and walks to
//   WASH     the dry bed that winds from the falls to the pan: a second way across, lower than the roads
//   FINDS    the ten small things the Makers left off the roads (forms/finds.js)
//   RIM      the cliff round the edge of the country
//
// Kept clear, always: every place's own ground (plan.js SITES r + 4), the roads (4 m past their edge, but for the arch,
// which stands over one), the sounding posts, the way in. tools/checks/low-forms.mjs walks it and measures it.

import { SITES, ROADS, POSTS, TABLE, MARGIN } from '../plan.js';
import { roadLine } from '../height.js';
import { lerp, clamp01, smoothstep } from '../../core/math.js';

/** The big rock. x, z, r: the ground it covers. */
export const MARKS = {
  arch:   { x: 546, z: 21, r: 25 },          // stands over the long road: the first thing he walks to, and through
  fins:   { x: 590, z: -46, r: 20 },         // six tall leaves of rock leaning east, the last against the one beyond it
  falls:  { x: 768, z: -43, r: 14 },         // the head of the wash: a dry falls, its lip cut back over a hollow
  slots:  { x: 748, z: 56, r: 23 },          // a block of rock split into a maze
  hoods:  { x: 853, z: 102, r: 21 },         // rocks balanced on their stems; one can be climbed
  brow:   { x: 606, z: 192, r: 27 },         // a cliff over the Sleeping Rows, walked up to from behind
  needle: { x: 886, z: -118, r: 13 },        // a tower on the high ground in the north-east, a hole through it
  pipes:  { x: 526, z: -122, r: 17 },        // four stacks close together in the north-west
  table:  { x: 884, z: 206, r: 16 },         // a flat-topped hill in the south-east corner
  prow:   { x: 515, z: 126, r: 13 },         // a long hull of rock west of the rows
};

/** The dry bed: x, z, half width of its floor, how deep under the land. It goes from the falls west and south, over (or
 *  under: it is filled there) the kiln road and the town road, round behind the Way-House, over the rows road, and out
 *  onto a pan of dried clay in the lowest ground there is. */
export const WASH = {
  pts: [
    [768, -43, 7.0, 5.6], [757, -38, 4.6, 5.2], [746, -42.5, 3.6, 4.9], [734, -42, 3.4, 4.7], [725, -34, 3.7, 4.6], [728, -21, 3.8, 4.3], [718, -13, 3.6, 3.8], [708, -9, 3.4, 3.0],
    [702, 1, 3.4, 0], [704, 13, 3.4, 2.8], [711, 23, 3.6, 4.2], [708, 34, 3.8, 4.4], [698, 38, 3.8, 4.2], [696, 48, 3.6, 3.6], [688, 56, 3.4, 2.4],
    [678, 57, 3.4, 0], [667, 61, 3.4, 2.6], [660, 70, 3.6, 3.6], [650, 70, 3.8, 3.6], [646, 60, 3.8, 3.2], [641, 51, 3.4, 2.4], [634, 47, 3.4, 1.0], [627, 44, 3.6, 0], [617, 41, 4.0, 1.0], [606, 35, 6.0, 0.6],
  ],
  pan: { x: 603, z: 31, r: 12.4, y: -83.45 },
};

/** Finer ground for the wash and the brow (land.js addPatch), one for each run between two roads, and the pan. */
export const PATCHES = [
  { id: 'wash-a', x0: 698, z0: -53.5, x1: 781, z1: -5 },
  { id: 'wash-b', x0: 684, z0: 7, x1: 724, z1: 60 },
  { id: 'wash-c', x0: 634.5, z0: 46, x1: 676, z1: 84 },
  { id: 'pan', x0: 588, z0: 17, x1: 618, z1: 45 },
  { id: 'brow', x0: 578, z0: 172, x1: 634, z1: 212 },
];

/** Low rock with nothing to say, so the land is never bare for long: ledges, blocks, a few leaning slabs. [x, z, size, kind] */
export const OUTCROPS = [
  [512, -30, 4.5, 'ledge'], [548, -78, 4, 'blocks'], [622, -66, 5, 'ledge'], [632, -34, 3.2, 'blocks'], [516, -72, 3.4, 'slabs'], [560, -44, 3, 'slabs'],
  [738, -72, 3.4, 'slabs'], [690, -26, 3.2, 'blocks'], [772, -14, 3, 'ledge'],
  [512, 54, 3.4, 'blocks'], [576, 42, 3.2, 'slabs'], [664, 92, 4.4, 'ledge'], [742, 88, 3, 'blocks'], [778, 48, 3.6, 'slabs'], [652, 118, 3.4, 'blocks'],
  [835, 84, 3.6, 'slabs'], [902, 88, 4.8, 'ledge'], [826, 150, 3.8, 'ledge'], [842, 190, 3.6, 'blocks'], [905, 140, 3.6, 'slabs'], [830, 226, 4.4, 'ledge'],
  [516, 160, 4.4, 'ledge'], [548, 178, 3.4, 'slabs'], [560, 222, 4.4, 'blocks'], [664, 214, 4.4, 'ledge'], [650, 190, 3, 'slabs'],
  [872, -82, 4.0, 'ledge'], [902, -96, 3.4, 'blocks'], [908, -150, 4.2, 'slabs'], [874, -164, 3.6, 'blocks'], [512, -164, 4, 'slabs'],
];

/** The small things. x, z: where he stands to it, near enough (its builder sets the exact place). */
export const FINDS = [
  { id: 'basin', mark: 'slots', name: 'The rain basin', prompt: 'Put a hand in the water', text: 'The channel runs all the way in from the mouth of the rocks to here. Every drop that fell on them was meant for this basin. A little of it still comes.' },
  { id: 'load', mark: 'load', name: 'A load for the rows', prompt: 'Pick up the sherd', text: 'The stamp says: <i>Climbing kiln, third chamber, for the lower rows. Set it down gently.</i>' },
  { id: 'sight', mark: 'brow', name: 'The sighting stone', prompt: 'Look through the stone', text: 'A hole bored true, at the height of an eye. What they left out there off the roads, they could find again from here.' },
  { id: 'wheel', mark: 'fins', name: 'The jar on the wheel', prompt: 'Turn the wheel', text: 'It still runs true. The finger lines climb the jar as it turns, and stop a hand short of where the rim would be.' },
  { id: 'post', mark: 'post', name: 'The doorpost', prompt: 'Lay a hand on the marks', text: 'Nine marks, each a little above the last, and a small hand pressed in the clay beside the lowest. The house is gone. The door is still here.' },
  { id: 'turn', mark: 'hoods', name: 'Two seats', prompt: 'Take a turn', text: 'Two hollows worn in the rock, and between them two rows of cups with pebbles in. It was somebody\u2019s turn.' },
  { id: 'split', mark: 'split', name: 'The marked stone', prompt: 'Knock the last wedge in', text: 'It opens along the line they drew for it. No light has been on these beds since they were laid.' },
  { id: 'drop', mark: 'falls', name: 'One drop', prompt: 'Hold a hand under it', text: 'It has worn a cup in the stone as deep as your forearm, and it has not finished.' },
  { id: 'flue', mark: 'flue', name: 'A chimney', prompt: 'Drop a pebble in', text: 'It falls further than you thought it would, and rings on something glazed, and rolls, and stops. There is a floor down there.' },
  { id: 'trials', mark: 'needle', name: 'The trials', prompt: 'Touch the last one', text: 'Small squares of glaze let into the rock, row after row, each a shade from the one before. The last is the glaze of the jars. After it the rock is bare.' },
];
/** Where the finds with no big rock of their own stand. */
export const LONE = {
  load:  { x: 706.5, z: 30, r: 5 },            // in the second run of the wash, at the outside of a bend
  post:  { x: 546, z: -104, r: 5, yaw: 0.72 }, // a doorway and nothing else, in the dunes north of the long road
  split: { x: 694, z: -50, r: 5, yaw: 0.5 },   // east of the Blank's road
  flue:  { x: 882, z: 164, r: 4 },             // past the balanced rocks, at the end of a line of posts the dunes have taken
};
/** The posts of a fence, going under a dune: from by the hill road to the chimney. */
export const FENCE = [[824, 112], [833, 121], [842, 129], [851, 136], [859, 142], [866, 148], [872, 154], [877, 159]];
/** The cairns, from the road along the shore up to the sighting stone. */
export const CAIRNS = [[641, 146], [645, 157], [649, 168], [650, 180], [646, 191], [638, 199], [628, 203], [618, 203]];

// ------------------------------------------------------------------ what must stay clear
const _seg = (x, z, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, t = clamp01(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)); return Math.hypot(x - ax - ex * t, z - az - ez * t); };
/** Metres from (x, z) to the nearest road's edge, however far. */
export function roadOut(x, z) {
  let d = 1e9;
  for (const R of ROADS) { const P = roadLine(R.id); for (let i = 0; i + 1 < P.length; i++) { const q = _seg(x, z, P[i].x, P[i].z, P[i + 1].x, P[i + 1].z) - R.hw; if (q < d) d = q; } }
  return d;
}
/** Metres (x, z) lies outside all that is kept clear; below 0: in the way. */
export function clearOf(x, z) {
  let d = roadOut(x, z) - 4;
  for (const k in SITES) { const S = SITES[k]; d = Math.min(d, Math.hypot(x - S.x, z - S.z) - S.r - 4); }
  for (const P of POSTS) d = Math.min(d, Math.hypot(x - P.x, z - P.z) - 4);
  return d;
}

// ------------------------------------------------------------------ the rim's line
/** The cliff's foot round the country: points { x, z, nx, nz (which way it looks: in), t (metres along) }, one run
 *  from the road in, south and east about, to the Blank's side, and one from the road in north. No rock past the last
 *  line: nothing was laid there. d: metres in from the table's edge. */
export function rimRuns(seg = 1) {
  const I = MARGIN + 0.4, x0 = TABLE.x0 + I, x1 = TABLE.x1 - I, z0 = TABLE.z0 + I, z1 = TABLE.z1 - I, c = 20, out = [];
  const corner = (cx, cz, a0, a1) => { const P = []; for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); P.push([cx + Math.cos(a) * c, cz + Math.sin(a) * c]); } return P; };
  const H = Math.PI / 2;
  // (round the corners the line cuts inside where he is kept, so he meets rock there and not the edge of the world)
  const south = [[474, 36.6], [488, 37.4], [x0 - 2, 42], [x0, 52], ...corner(x0 + c, z1 - c, H * 2, H), ...corner(x1 - c, z1 - c, H, 0), ...corner(x1 - c, z0 + c, 0, -H), [872, z0], [858, z0 - 5]];
  const north = [[556, z0 - 5], [544, z0], ...corner(x0 + c, z0 + c, -H, -H * 2), [x0, -14], [x0 - 2, -4], [488, 2.2], [474, 3.2]];
  for (const L of [south, north]) {
    // even steps along the line, then moved in by its own wander
    const P = []; let left = 0, t = 0;
    for (let i = 0; i + 1 < L.length; i++) {
      const [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az); let q = left;
      for (; q < l; q += seg) P.push({ x: lerp(ax, bx, q / l), z: lerp(az, bz, q / l), t: t + q });
      left = q - l; t += l;
    }
    const n = P.length;
    // (walking the line south about, in is on its left)
    for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 2)], b = P[Math.min(n - 1, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; P[i].nx = (b.z - a.z) / l; P[i].nz = -(b.x - a.x) / l; P[i].end = Math.min(P[i].t, t - P[i].t); }
    out.push(P);
  }
  return out;
}
/** How far the cliff's foot stands in from that line at t: buttresses and bays. */
export function rimWander(x, z, t, noise2) {
  const a = noise2(t * 0.035 + 3, 7.1), b = noise2(t * 0.11 - 5, 1.7);
  let w = 6.5 * smoothstep(0.42, 0.74, a) + 1.8 * b;
  // (never into the kiln's own ground)
  const k = Math.hypot(x - SITES.kiln.x, z - SITES.kiln.z) - SITES.kiln.r - 5; w = Math.min(w, Math.max(0, k * 0.8));
  return w * smoothstep(2, 24, t);
}
