// THE LINES OF A SHIP (Ida). Pure numbers, no three.js: whoever places something on a ship asks here how wide she is there.
// A ship's own frame: z forward to the bow, x to her left hand as one looks forward from above with y up, y the height of the place itself; the middle of the ship at z 0.
//   half(s, z, y)  half her breadth at that place and height      rail(s, z)  height of the top of the bulwark      wale(s, z)  where the hull ends and the bulwark begins
//   deckAt(s, z)   the highest deck there, or null                 world(s, [x, y, z])  into the place;  turned(s)  how far she is turned
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const turned = s => s.yaw || 0;
export const world = (s, [x, y, z]) => { const c = Math.cos(turned(s)), n = Math.sin(turned(s)); return [s.pos[0] + x * c + z * n, y, s.pos[1] - x * n + z * c]; };
export const along = (s, z) => clamp(z / s.L + .5);
// the deck seen from above: broad stern, fullest before the middle, a round bow
export function plan(s, e) { const m = .42, k = s.stern ?? .76; return e < m ? k + (1 - k) * Math.sin(e / m * Math.PI / 2) : Math.pow(Math.max(0, 1 - Math.pow((e - m) / (1 - m), s.bluff ?? 2.5)), .60); }
export function wale(s, z) { let y = -1e9; for (const d of s.decks) { const o = s.broken && z > s.broken[0] - 1 && z < s.broken[1] + 1 ? 0 : Math.max(0, d.z0 - z, z - d.z1);   /* where a piece is missing her line goes on, the ribs show it */ y = Math.max(y, d.y - o * 1.3); } const e = along(s, z) * 2 - 1; return y + (s.sheer ?? 1) * e * e * Math.abs(e) * (e < 0 ? .35 : 1); }   // the sheer lifts the bow more than the stern
export const RAIL = 1.0;
export const rail = (s, z) => wale(s, z) + (s.rail ?? RAIL);
export function section(s, e, v) { const end = Math.max(0, (e - .62) / .38), st = Math.max(0, (.18 - e) / .18), p = .34 + end * end * .75 + st * .30; return Math.pow(clamp(v), p) * (1 + .05 * Math.sin(Math.PI * clamp(v))); }
export function half(s, z, y) { const e = along(s, z), w = wale(s, z), v = (y - s.keel) / (w - s.keel); return s.B / 2 * plan(s, e) * section(s, e, v); }
export function deckAt(s, z) { let b = null; for (const d of s.decks) if (z >= d.z0 && z <= d.z1 && (!b || d.y > b.y)) b = d; return b; }
// the point of the side at e along, v up (0 keel, 1 wale): the stem and the stern lean out
export function side(s, e, v, q = 1) { const z = (e - .5) * s.L, w = wale(s, z), b = s.B / 2 * plan(s, e) * section(s, e, v), r = s.L * (e > .7 ? .13 * ((e - .7) / .3) ** 2 : e < .12 ? -.05 * ((.12 - e) / .12) : 0); return [q * b, s.keel + (w - s.keel) * v, z - r * (1 - v)]; }
