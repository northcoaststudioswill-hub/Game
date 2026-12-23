// The climbing kiln's own plan: where every chamber, wall, step and hazard is. No THREE in here (the ground, the
// colliders, the pictures and the tests all read it).
//
// Everything is laid out in the kiln's frame: s metres up the hill from its foot (HILL.foot) along the spine to the
// brow, p metres out to the side (south +, north -), y the world's own height.
//
//   s  -8 .. 21   the yard, level, cut back into the hill's foot; the fire-box stands out into it
//      21 .. 69   chambers 1 to 4, each a step (about four metres) above the last, a terrace on either side of each
//      67 .. 89   chamber 5, the top one, the biggest: the Stoker's
//      90 .. 114  the brow: the flue and the stack, and behind it the rock with the door in it
//
// The way up: in at the fire-mouth, up the throat into 1; out through 1's fallen side to the south terrace; up the
// pier to 2's terrace, up 2's buttress and over its back, across the crack in it; in at the breach in 3; over 3's
// fire-pit on the stacked saggars; out at its north door, up to 4's terrace; in at 4's north door, between the bag
// walls, up the throat into 5. From 5, once the Stoker is still, the damper in its south door is up: the flight to
// the brow. Down: over the chambers' backs, or terrace by terrace, each a drop he cannot climb again.

import { clamp01, lerp, smoothstep, fbm2 } from '../../../core/math.js';
import { HILL } from '../../plan.js';

const L = Math.hypot(HILL.brow.x - HILL.foot.x, HILL.brow.z - HILL.foot.z);
export const UX = (HILL.brow.x - HILL.foot.x) / L, UZ = (HILL.brow.z - HILL.foot.z) / L;
/** The yaw whose local x runs up the hill (boxes, rects); local z is then p. RAMP: local z up the hill. */
export const YAW = Math.atan2(-UZ, UX), RAMP = YAW + Math.PI / 2;
export const wx = (s, p) => HILL.foot.x + UX * s - UZ * p;
export const wz = (s, p) => HILL.foot.z + UZ * s + UX * p;
export const toS = (x, z) => (x - HILL.foot.x) * UX + (z - HILL.foot.z) * UZ;
export const toP = (x, z) => -(x - HILL.foot.x) * UZ + (z - HILL.foot.z) * UX;

export const YARD = -71.0, BROW = -42.0;

/** The chambers. s: middle; a, b: half length (up the hill) and half width of the outside; f: its floor; H: how high
 *  its back stands over its floor; t: the wall. */
export const CH = [
  { id: 'fire', s: 16.0, a: 6.0, b: 7.2, f: -70.4, H: 7.6, t: 0.8 },
  { id: 'c1', s: 28.0, a: 7.0, b: 8.6, f: -66.2, H: 9.4, t: 0.85 },
  { id: 'c2', s: 39.5, a: 7.0, b: 8.6, f: -62.0, H: 9.4, t: 0.85 },
  { id: 'c3', s: 51.0, a: 7.0, b: 8.6, f: -57.8, H: 9.4, t: 0.85 },
  { id: 'c4', s: 62.5, a: 7.0, b: 8.6, f: -53.4, H: 9.4, t: 0.85 },
  { id: 'c5', s: 78.0, a: 10.6, b: 11.4, f: -47.6, H: 11.6, t: 1.0 },
];
/** A chamber's section: how wide it still is (0..1) at height h of H, and how high its back is at r (0..1) out. */
export const profK = (x) => Math.pow(Math.max(0, 1 - Math.pow(clamp01(x), 2.6)), 0.625);
export const profH = (r) => Math.pow(Math.max(0, 1 - Math.pow(clamp01(r), 1.6)), 1 / 2.6);
/** r at (s, p) in chamber C: 1 on its outside line. */
export const ellR = (C, s, p, d = 0) => Math.hypot((s - C.s) / (C.a - d), p / (C.b - d));

/** The terraces either side: from s0 to s1 at y; `w` how far out they go. */
export const TERR = [
  { s0: 21.0, s1: 33.75, y: -66.2 }, { s0: 33.75, s1: 45.25, y: -62.0 }, { s0: 45.25, s1: 56.75, y: -57.8 },
  { s0: 56.75, s1: 69.0, y: -53.4 }, { s0: 69.0, s1: 90.0, y: -47.6 }, { s0: 90.0, s1: 114.0, y: BROW },
];
export const terrW = (s) => (s < 69 ? 13.5 : s < 90 ? 16.5 : s < 101 ? 17 : 17 * Math.sqrt(Math.max(0, 1 - ((s - 101) / 13) ** 2)));
export const terrY = (s) => { if (s < TERR[0].s0) return YARD; for (const T of TERR) if (s < T.s1) return T.y; return BROW; };
/** The hill beside the terraces, a line through their middles. */
const LIN = [[8, YARD - 0.4], [21, -70.6], [27, -70.6], [39.5, -67.2], [51, -63.2], [63, -58.8], [79, -53], [92, -48], [120, -47]];
const lin = (s) => { let i = 0; while (i < LIN.length - 2 && s > LIN[i + 1][0]) i++; const a = LIN[i], b = LIN[i + 1]; return lerp(a[1], b[1], clamp01((s - a[0]) / (b[0] - a[0]))); };

/** Where ash and broken ware were tipped down the hill, each just past the foot of a terrace, where its wall is highest (they are no
 *  way up): s along it, d which side, w half as wide, l how far down, h how high against the wall, n how many pieces. */
export const TIPS = [{ s: 38.0, d: -1, w: 2.7, l: 8.5, h: 1.15, n: 90 }, { s: 49.4, d: -1, w: 2.4, l: 7, h: 1.3, n: 60 }, { s: 60.6, d: 1, w: 2.7, l: 8, h: 1.5, n: 80 }, { s: 77.0, d: -1, w: 3.8, l: 10, h: 1.9, n: 110 }, { s: 76.0, d: 1, w: 3.2, l: 8, h: 1.7, n: 60 }];
export const tipH = (s, p) => { let h = 0; for (const T of TIPS) { const v = (p * T.d - terrW(T.s)) / T.l; if (v < -0.4 || v > 1) continue; const u = (s - T.s) / (T.w * (0.85 + 0.75 * Math.max(0, v))); if (Math.abs(u) > 1.6) continue; h = Math.max(h, T.h * Math.pow(1 - Math.max(0, v), 1.4) * Math.exp(-u * u * 1.7)); } return h; };
/** The step in 4's north terrace that has fallen away. */
export const NOTCH = { s0: 57.6, s1: 59.7, p0: -13.6, p1: -6.0, y: -55.4 };

export const inNotch = (s, p) => s > NOTCH.s0 && s < NOTCH.s1 && p > NOTCH.p0 && p < NOTCH.p1;
/** The terraces' floors are laid as far as this; past it, on the brow, he walks the ground. */
export const LAID = 92.6;

/** The ground here (the patch's height; base is the land's own). */
export function groundH(x, z, base) {
  const s = toS(x, z), p = toP(x, z), q = Math.abs(p), n = fbm2(x * 0.16, z * 0.16, 2) - 0.5;
  const end = 1 - smoothstep(25, 31, q);                                    // eased to the land's own at the sides
  let h;
  if (s < 21) {
    // the yard: cut level into the hill's foot, its sides easing up
    const y = YARD + 0.16 * Math.max(0, q - 13) + n * 0.25 * smoothstep(9, 15, q), k = smoothstep(-5, 1, s);
    h = lerp(base, Math.min(Math.max(base, YARD - 0.25), y), k);
    if (q > 13) h = lerp(h, Math.min(base, y), k);
  } else {
    const W = terrW(s), d = q - W;
    const e = s > 101 ? Math.hypot(Math.max(0, s - 101) / 13, p / 17) * 15 - 15 : d, laid = s < LAID;
    const out = Math.min(base, Math.max(YARD - 0.5, lin(s) - 0.5 * Math.max(0, e - 1)) + n * 1.6) + tipH(s, p);
    if (s < 114 && d < 0) {
      // (the terraces are laid floors, and the chambers' floors are their own: the ground keeps well under both, and
      // falls away before their outer edge, so there is nothing to scramble up by)
      h = terrY(s) - (laid ? 0.7 : 0);
      for (const C of CH) if (ellR(C, s, p) < 0.93) h = Math.min(h, C.f - 0.7);
      if (inNotch(s, p)) h = NOTCH.y - 0.7;
      if (laid) h = lerp(h, Math.min(h, out), smoothstep(-2.2, -0.9, e));
    } else h = laid ? out : lerp(terrY(Math.min(s, 113)) - 0.7, out, smoothstep(0, 1.3, e));
  }
  // (at the brow the land's own top is a little lower at the back: carried out level)
  return lerp(base, h, end);
}
export const PATCH = { x0: 792, x1: 921, z0: -46, z1: 46 };

// ------------------------------------------------------------------ the steps and blocks he climbs (local boxes)
/** s0, s1, p0, p1, y0, y1; climb: he can. */
export const STEPS = {
  mouth: { s0: 8.6, s1: 10.4, p0: -2.6, p1: 2.6, y0: -72, y1: -70.7 },
  fire1: { s0: 19.2, s1: 21.6, p0: -1.7, p1: 1.7, y0: -72, y1: -68.3 },        // the throat into 1
  pier1: { s0: 31.2, s1: 33.8, p0: 9.8, p1: 12.7, y0: -68, y1: -64.1 },        // 1's terrace to 2's
  but1: { s0: 35.9, s1: 38.7, p0: 7.6, p1: 12.3, y0: -64, y1: -60.05 },         // 2's buttress
  but2: { s0: 36.2, s1: 38.4, p0: 5.2, p1: 9.7, y0: -64, y1: -58.1 },
  sill3: { s0: 43.7, s1: 45.3, p0: -1.7, p1: 1.7, y0: -60, y1: -55.45 },       // the breach into 3
  in3: { s0: 45.2, s1: 46.5, p0: -1.3, p1: 1.5, y0: -60, y1: -56.65 },
  pier3: { s0: 54.2, s1: 57.0, p0: -12.9, p1: -10.3, y0: -60, y1: -55.6 },     // 3's terrace to 4's
  thr1: { s0: 64.2, s1: 66.1, p0: 1.1, p1: 4.1, y0: -55, y1: -51.45 },         // the throat into 5
  thr2: { s0: 66.0, s1: 68.4, p0: 1.1, p1: 5.6, y0: -55, y1: -49.5 },
};
/** The flight from 5's terrace to the brow, and the steps onto the flue. */
export const FLIGHT = { s0: 80.6, s1: 90.2, p0: 12.6, p1: 15.6, y0: -47.6, y1: BROW, n: 12 };
export const FLUE = { s0: 86.0, s1: 93.4, p0: -1.6, p1: 1.6, y1: -39.4 };
export const FLUEUP = { s0: 90.7, s1: 92.7, p0: 5.7, p1: 1.55, y0: BROW, y1: -39.4, n: 6 };   // (climbs toward the flue: p falling)
export const STACK = { s: 96.6, p: 0, r: 3.1, r1: 1.75, y0: BROW - 0.5, H: 24.5 };

/** Openings in the chambers' walls. k chamber; th the bearing (radians, 0 up the hill, +pi/2 south); w its width;
 *  y0, y1 from where to where. */
export const DOORS = [
  { k: 0, th: Math.PI, w: 4.4, y0: -72, y1: -65.9, id: 'mouth' },
  { k: 1, th: Math.PI, w: 2.9, y0: -66.2, y1: -62.9, id: 'throat1' },
  { k: 1, th: Math.PI / 2, w: 5.4, y0: -66.2, y1: -50, id: 'side1' },
  { k: 2, th: 1.08, w: 1.9, y0: -62, y1: -59.2, id: 'south2' },
  { k: 3, th: Math.PI, w: 3.0, y0: -55.45, y1: -52.3, id: 'breach3' },
  { k: 3, th: -1.08, w: 2.0, y0: -57.8, y1: -54.8, id: 'north3' },
  { k: 4, th: -2.0, w: 2.0, y0: -53.4, y1: -50.4, id: 'north4' },
  { k: 5, th: Math.atan2(2.6 / 11.4, -Math.sqrt(1 - (2.6 / 11.4) ** 2)), w: 2.8, y0: -47.6, y1: -44.1, id: 'throat5' },
  { k: 5, th: 1.32, w: 2.4, y0: -47.6, y1: -44.3, id: 'damper5' },
];
/** The point on chamber C's outside line at bearing th, d in from it. */
export const onEll = (C, th, d = 0) => ({ s: C.s + Math.cos(th) * (C.a - d), p: Math.sin(th) * (C.b - d) });

/** A chamber's stoke-holes: [ds, dp] from its middle, either side of its back. */
export const STOKES = [null, [[-2.2, -3.5], [1.6, -3.9]], [[-3.0, 3.4], [-2.6, -3.6], [3.9, -3.2]], [[-2.4, 3.8], [1.8, 3.9], [-2.2, -3.8], [1.9, -3.7]], [[-2.8, 3.7], [-2.6, -3.8], [0.4, -4.4]], [[-5.6, 4.6], [-5.6, -4.6], [5.2, -5.8], [5.4, 5.6]]];
/** The crack across 2's back (from its middle, up the hill). */
export const CRACK = { d0: 0.7, d1: 2.6 };
/** 3's fire-pit, across the whole floor, and the stacks of saggars standing in it. */
export const PIT = { s0: 47.4, s1: 53.0, y: -58.3 };
export const STACKS = [{ s: 49.3, p: -2.9, r: 0.76, y1: -57.35 }, { s: 50.1, p: 0.3, r: 0.88, y1: -57.2 }, { s: 51.2, p: 3.4, r: 0.76, y1: -57.35 }];
/** 4's bag walls: what kept the fire's breath off the ware. He can stand behind them (up the hill of them). */
export const BAGS = [{ s: 59.6, p0: -4.9, p1: -1.4 }, { s: 61.9, p0: -0.9, p1: 2.9 }, { s: 59.4, p0: 1.4, p1: 4.8 }];
export const BAG = { t: 0.55, h: 1.75, lee: 2.7 };

// ------------------------------------------------------------------ the breath: one firing's heat, drawn up the hill
/** Every PER seconds a breath starts at the fire-mouth and goes up through every chamber to the stack at V m/s.
 *  Where it passes close it burns for ON seconds; the bricks brighten WARN seconds before. */
export const BREATH = { per: 7.2, v: 13, on: 1.15, warn: 1.2, s0: 14, dmg: 12, push: 6 };
/** Where it burns. A zone's own s is when the breath reaches it. lee: not behind a bag wall. */
export const ZONES = [
  { id: 'throat1', s: 20, s0: 18.6, s1: 23.4, p0: -1.5, p1: 1.5, y0: -70.6, y1: -63.6 },
  { id: 'crack2', s: 41.1, s0: 40.0, s1: 42.3, p0: -7, p1: 7, y0: -60.5, y1: -50.6 },
  { id: 'pit3', s: 50, s0: 47.6, s1: 52.8, p0: -7.5, p1: 7.5, y0: -58.6, y1: -54.6 },
  { id: 'floor4', s: 60, s0: 56.6, s1: 64.4, p0: -6.2, p1: 6.2, y0: -53.6, y1: -51.2, lee: true },
  { id: 'throat5', s: 66, s0: 63.9, s1: 69.6, p0: 1.0, p1: 4.1, y0: -53.6, y1: -45.6 },
];
/** Seconds until the breath reaches s, at breath-clock t (below 0: how long ago it did, up to ON). */
export function breathAt(t, s) {
  const lag = (s - BREATH.s0) / BREATH.v, u = (((t - lag) % BREATH.per) + BREATH.per) % BREATH.per;
  return u < BREATH.on ? -u : BREATH.per - u;
}
/** Behind a bag wall at (s, p)? */
export function inLee(s, p) { for (const b of BAGS) if (s > b.s && s < b.s + BAG.lee && p > b.p0 - 0.1 && p < b.p1 + 0.1) return true; return false; }

/** The rock on the brow, and the door in its north face (world axes: the door looks straight north). */
export const ROCK = { s: 107, p: 5.0 };
export const DOOR = (() => { const x = wx(106.2, -1.0), z = wz(106.2, -1.0); return { x, z, y: BROW, w: 2.4, h: 5.2 }; })();
