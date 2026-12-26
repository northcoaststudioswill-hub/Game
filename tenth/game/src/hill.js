// A first mountain, only for the hand: long fall to -z with waves of three sizes, seeded, the same everywhere.
import { ways } from './ways.js';
import { M, choose } from './mountains.js';
export { M };
let SEED = Math.imul(M.seed, 1597334677); const h2 = (x, z) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ SEED; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, ss = t => t * t * t * (t * (t * 6 - 15) + 10);
export const noise = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = ss(x - a), v = ss(z - b), p = h2(a, b), q = h2(a + 1, b), r = h2(a, b + 1), s = h2(a + 1, b + 1); return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v; };
// the long fall towards -z, a valley that wanders, and across it waves the length of a leap: that is the instrument the foot plays on
// the last stretch lies down to a beach, and goes under water (Dov): SHORE is where the sea meets it
export const SHORE = -5060, fall = z => z > -4880 ? z * .25 : z > -5080 ? -1220 + (z + 4880) * .045 : -1229 + (z + 5080) * .25, sand = z => z > -4860 ? 0 : z < -4980 ? 1 : (-4860 - z) / 120, valley = z => (noise(z / 420 + 3, 7) - .5) * M.v + (noise(z / 150, 21) - .5) * M.u;
// NINE SUMMITS on the way to the sea. The last hundred metres to each of them climb, so that only who comes with speed comes up well; and behind it the mountain falls away under him: the long flight is the reward.
export const LENGTH = 5000, SUMMITS = []; const nine = () => Array.from({ length: 9 }, (_, i) => { const z = -430 - i * 505 - noise(i * 3.1, 8.7) * 90; return { n: i, x: valley(z) + (noise(i * 5.7, 2.3) - .5) * 34, z, h: 24 + i * 1.4 }; });
const up = 150, down = 62, knoll = (x, z) => { let k = 0; for (const s of SUMMITS) { const d = z - s.z; if (d > up || d < -down) continue; const w = (x - s.x) / 44, g = ss(d > 0 ? 1 - d / up : 1 + d / down) * Math.exp(-w * w * .5); k = Math.max(k, g * s.h); if (Math.abs(d) < 9) k = Math.max(k, s.h * Math.exp(-w * w * .5) * (1 - ss(Math.abs(d) / 9) * .02)); } return k; };
export const bare = (x, z) => { const d = x - valley(z), a = Math.abs(d), bank = a < M.e ? 0 : a < 90 ? (a - M.e) ** 2 * M.s : M.t + (a - 90) * (M.w + noise(x / 120, z / 160) * .3), k = knoll(x, z), calm = (1 - Math.min(1, k / 26) * .72) * (1 - .93 * sand(z)); return 400 + fall(z) + bank + k + ((noise(x / 95 + 2, z / M.wl) - .5) * M.a + (noise(x / 44 + 9, z / M.ws + 4) - .5) * M.b) * calm + (noise(x / 13, z / 9 + 5) - .5) * .9; };

// the high line lies on top of it (Ivo, ways.js)
export let HIGH = null; const lay = () => { SUMMITS.splice(0, 9, ...nine()); for (const s of SUMMITS) s.y = bare(s.x, s.z); HIGH = ways(SUMMITS, valley, bare); }; lay();
// another mountain in the same place: everything that has built something on the old one hears 'mountain' afterwards
export const raise = id => { choose(id); SEED = Math.imul(M.seed, 1597334677); lay(); };
export const height = (x, z) => HIGH.lift(x, z, bare(x, z));
// what lies under the foot: snow on top, scree where it is steep, stone on the ribs, heather below
// where the snow begins, in metres over the valley's own fall. It comes down over the way now and then, for a hundred metres or two: there his light flies (Gil)
export const snowline = (x, z, w = noise(x / 23 + 40, z / 23)) => { const c = Math.min(1, Math.max(0, (noise(z / 170 + 9.3, 31.7) - .54) / .16)); return 13 + M.sn + w * 8 - 27 * c * c * (3 - 2 * c); };
export function what(x, z, steep = 0, y = height(x, z)) { const w = noise(x / 23 + 40, z / 23); if (steep > .62) return 'scree'; const s = y - 400 - fall(z); if (s > snowline(x, z, w)) return 'snow'; if (w > M.st) return 'stone'; return 'heather'; }
