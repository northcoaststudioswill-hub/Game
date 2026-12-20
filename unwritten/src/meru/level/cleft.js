// The cleft: the way in to Ahn-Meru from the Descent's bend, through the ridge that hid it (meru/plan.js WAY_IN,
// from 'turn' to 'road-end'). Its first stretch lies on the Descent's ground and the rest on Ahn-Meru's, so both
// grounds cut it with this one function (descent/level/ground.js groundField and meru/level/ground.js): where
// they meet, at the edge of Ahn-Meru's ground, they are the same height to the centimetre.
//
// A narrow floor between rock walls far taller than he is, going down from the bend in rough steps (each under
// half a metre: cut, not laid like the Makers' stair), opening out where the Makers' old road comes out from
// under the ground. No THREE and nothing heavy here: the Descent's ground reads it.

import { WAY_IN } from '../plan.js';
import { lerp, clamp, clamp01, smoothstep, fbm2, noise2 } from '../../core/math.js';

/** The cleft's line, turn to road-end, with arc length s at each point. */
export const CLEFT = WAY_IN.slice(0, 5).map((p) => ({ ...p }));
{ let s = 0; CLEFT.forEach((p, i) => { if (i) s += Math.hypot(p.x - CLEFT[i - 1].x, p.z - CLEFT[i - 1].z); p.s = s; }); }
const S_MOUTH = CLEFT[1].s, S_FOOT = CLEFT[3].s, S_END = CLEFT[4].s;

/** The steps: risers between the mouth and the foot, each 0.45 high, their treads a little uneven. [s, drop] */
export const STEPS = (() => {
  const a = S_MOUTH + 0.3, b = S_FOOT - 0.3, n = 12, out = [];
  const drop = (CLEFT[1].y - CLEFT[3].y) / n;
  for (let k = 0; k < n; k++) out.push([a + (k + 0.5) * (b - a) / n + (noise2(k * 1.7 + 3.1, 0.4) - 0.5) * 0.45, drop]);
  return out;
})();
export const STEP_RISE = STEPS[0][1];

/** The floor's height at arc length s (the steps sharp to within 0.15 m either side of each riser). */
export function cleftFloorY(s) {
  if (s <= S_MOUTH) return lerp(CLEFT[0].y, CLEFT[1].y, clamp01(s / S_MOUTH));
  if (s >= S_FOOT) return lerp(CLEFT[3].y, CLEFT[4].y, clamp01((s - S_FOOT) / (S_END - S_FOOT)));
  let y = CLEFT[1].y;
  for (const [e, d] of STEPS) y -= d * smoothstep(e - 0.15, e + 0.15, s);
  return y;
}

/** Top of the cleft's walls at arc length s: ridge-high through the mouth, coming down toward the road's end. */
const WALL = [[0, -48], [3, -46.6], [12, -46.4], [S_FOOT - 7.5, -48.6], [S_FOOT, -55.2], [S_FOOT + 3, -58.4], [S_END, -60.4]];
export function cleftWallTop(s) {
  for (let i = 1; i < WALL.length; i++) if (s <= WALL[i][0]) return lerp(WALL[i - 1][1], WALL[i][1], smoothstep(WALL[i - 1][0], WALL[i][0], s));
  return WALL[WALL.length - 1][1];
}

/** Nearest point on the cleft's line: { s, d (off the line), w (the floor's half width there), x, z }. */
const _n = { s: 0, su: 0, d: 0, w: 0, x: 0, z: 0, t: 0, i: 0 };
export function cleftNear(x, z) {
  let best = 1e9;
  for (let i = 1; i < CLEFT.length; i++) {
    const a = CLEFT[i - 1], b = CLEFT[i], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez;
    const t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / L2), qx = a.x + ex * t, qz = a.z + ez * t, d = Math.hypot(x - qx, z - qz);
    if (d < best) {
      best = d; _n.s = lerp(a.s, b.s, t); _n.w = lerp(i === 1 ? 2.6 : a.w, b.w, t); _n.x = qx; _n.z = qz; _n.t = t; _n.i = i;
      // (and how far along it is past either end, so the cut stops there and does not wrap round the end)
      const tu = ((x - a.x) * ex + (z - a.z) * ez) / L2;
      _n.su = i === 1 && tu < 0 ? tu * Math.sqrt(L2) : i === CLEFT.length - 1 && tu > 1 ? b.s + (tu - 1) * Math.sqrt(L2) : _n.s;
    }
  }
  _n.d = best;
  return _n;
}

/** How far the cleft reaches from its line (beyond this it changes nothing). */
export const CLEFT_REACH = 12;
/** True where the cleft may change the ground (a cheap box test first). */
export const nearCleft = (x, z) => x > 236 && x < 272 && z > -2 && z < 36 && cleftNear(x, z).d < CLEFT_REACH;

/**
 * The cleft cut into a ground of height h at (x, z): the floor, the walls up from it, and the rock shoulders either
 * side, easing back into h. Both grounds call this with their own h (where they meet, Ahn-Meru's takes the
 * Descent's, meru/level/ground.js, so the seam is exact).
 */
export function cleftCarve(x, z, h) {
  if (!(x > 236 && x < 272 && z > -2 && z < 36)) return h;
  const q = cleftNear(x, z);
  if (q.d > CLEFT_REACH) return h;
  const s = q.s, w = q.w, d = q.d;
  // in from the bend (whose floor is the Descent's own), out where the road comes out
  const on = smoothstep(1.5, 4.5, q.su) * (1 - smoothstep(S_END - 1, S_END + 2.5, q.su));
  if (on <= 0) return h;
  const fy = cleftFloorY(s) + (fbm2(x * 0.7 + 4, z * 0.7 - 2, 2) - 0.5) * 0.08;
  const top = cleftWallTop(s) + 2.2 * (fbm2(x * 0.11 + 7, z * 0.11 + 1, 3) - 0.5);
  const wall = Math.max(h, top);
  // the walls: sheer through the ridge, leaning back further down where the cleft opens out
  const bw = lerp(0.8, 3.2, smoothstep(S_FOOT - 2, S_END, s));
  const k = smoothstep(w + 0.2, w + 0.2 + bw, d + (noise2(x * 0.6, z * 0.6) - 0.5) * 0.2);   // (flat a little past w: the bounds keep him within w)
  let c = lerp(fy, wall, k);
  // broken into ledges by the beds, and a little sand against their foot
  if (wall > fy + 1) {
    const S2 = 0.9, wv = c + fbm2(x * 0.2 + 2, z * 0.2 + 9, 2) * 1.1, fq = wv / S2, i = Math.floor(fq);
    c += ((i + smoothstep(0.25, 0.75, fq - i)) * S2 - wv) * 0.8 * smoothstep(0.05, 0.25, k) * smoothstep(1, 0.8, k);
  }
  c += 0.18 * Math.exp(-(((d - w - 0.45) / 0.3) ** 2)) * smoothstep(0.45, 0.7, fbm2(x * 0.5 + 1, z * 0.5, 2));
  // and back into the ground either side
  const f = smoothstep(w + bw + 0.6, w + bw + 3.6, d);
  return lerp(h, lerp(c, h, f), on);
}

/** Arc length at a way point by id (for the scenery: the steps' stones, the road's flags). */
export const cleftS = (id) => CLEFT.find((p) => p.id === id).s;
/** Point on the cleft's line at arc length s: [x, z, heading (atan2(dx, dz))]. */
export function cleftPoint(s) {
  s = clamp(s, 0, S_END);
  for (let i = 1; i < CLEFT.length; i++) {
    const a = CLEFT[i - 1], b = CLEFT[i];
    if (s <= b.s || i === CLEFT.length - 1) { const t = (s - a.s) / (b.s - a.s); return [lerp(a.x, b.x, t), lerp(a.z, b.z, t), Math.atan2(b.x - a.x, b.z - a.z)]; }
  }
  return [CLEFT[4].x, CLEFT[4].z, 0];
}
