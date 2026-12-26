// THE LAND (Moss). Four mountains that fall in long waves to the sea. Pure numbers, no three.js: set(way, mirror) lays one of them under the same names, height(x, z), slope(x, z, out), normal, edge, STONES, GULLIES, LAST. It is the engine of the game: what one is fast by, one has read out of it.
// x to the right, downhill is -z. Start at z = 0, y about 300; the edge over the sea at about z = -1160. Smooth everywhere (sums of sines), so the slope is exact and never has a corner.
//   drop: how steep the whole is   wave: from crest to crest   high: how high a wave   back: how much it falls away to both sides   lean: 0 even waves, up to .7 STEPS, long flat treads and a steep fall   bend: how the crests wander   last: the crest behind which the land ends
//   gullies [which wave, x of the middle, half length, half width, depth, which side it falls to]   gorges [which wave, half width in radians of the wave, depth, x of the bridge, half width of the bridge]   stones [which crest, x, height, radius]
const S = Math.sin, C = Math.cos, TAU = 6.28319;
export const WAYS = [
  { name: 'first light', drop: .24, wave: 94, high: 7, back: .00042, lean: 0, bend: [1.5, .8, .9], last: 12, top: 300,
    gullies: [[1, 10, 105, 10, 8, 1], [2, -40, 120, 10, 9, -1], [3, 60, 120, 11, 10, 1], [5, -10, 130, 12, 11, -1], [6, 70, 110, 11, 10, 1], [8, 0, 140, 13, 12, 1], [9, -60, 110, 12, 11, -1], [11, 20, 140, 13, 12, -1]], gorges: [],
    stones: [[1, -20, 13, 5.5], [2, 40, 15, 6], [4, -18, 16, 6], [5, -8, 16, 7], [7, 10, 17, 6], [9, -50, 20, 8], [10, 14, 18, 7], [12, -26, 24, 8]] },
  { name: 'midday, the gorge', drop: .24, wave: 96, high: 7.4, back: .00036, lean: .15, bend: [-1.3, .8, -.6], last: 12, top: 302,
    gullies: [[2, 20, 120, 14, 7, -1], [4, -30, 120, 14, 7, 1], [9, 30, 130, 13, 12, -1]], gorges: [[6, 1.9, 40, 60, 15]],
    stones: [[1, 30, 15, 6], [3, -34, 17, 6], [5, 24, 18, 7], [7, -16, 20, 7], [9, 30, 22, 7], [11, -24, 26, 8]] },
  { name: 'evening, the steps', drop: .245, wave: 128, high: 10.5, back: .0004, lean: .6, bend: [.9, .5, .7], last: 9, top: 306,
    gullies: [[4, 10, 130, 12, 10, 1]], gorges: [],
    stones: [[1, -32, 16, 6], [2, 30, 18, 7], [4, -24, 21, 7], [6, 22, 25, 8], [8, -22, 28, 8]] },
  { name: 'night, the great swells', drop: .245, wave: 160, high: 12, back: .00034, lean: 0, bend: [-1, .5, .8], last: 7, top: 306,
    gullies: [[2, 0, 150, 14, 12, 1], [4, -20, 150, 15, 13, -1]], gorges: [],
    stones: [[1, 24, 15, 7], [2, -26, 18, 7], [4, 20, 20, 8], [5, -22, 22, 8], [6, 18, 25, 9]] } ];
const cuts = [], ditches = [], towers = [];   /* as they are built; what the others see is mirrored on every second day */
export const LAND = {}, GORGES = [], GULLIES = [], STONES = []; export let way = -1, LAST = -1040, flip = false; let F = 1, Q = 0, B1 = 0, B2 = 0, B3 = 0, TOP = 0, HIGH = 0, KW = 0, DROP = 0, CREST = 0, LOW = 0, EDGE = 0; const HARD = .06, LEAN = .16, FALL = .08;
// how far one is in the waves here: they bend and drift, no crest runs straight across the hill
const phase = (x, z) => -z * KW + B1 * S(x * .017 + z * .0043) + B2 * S(x * .041 - z * .009 + 2) + B3 * S(z * .0071) + P0;
const phX = (x, z) => B1 * .017 * C(x * .017 + z * .0043) + B2 * .041 * C(x * .041 - z * .009 + 2), phZ = (x, z) => -KW + B1 * .0043 * C(x * .017 + z * .0043) - B2 * .009 * C(x * .041 - z * .009 + 2) + B3 * .0071 * C(z * .0071); let P0 = 0;
// the wave itself, and how steep it is in p: with lean it climbs long and falls short
const wv = p => S(p - Q * S(p)), wd = p => C(p - Q * S(p)) * (1 - Q * C(p));
// how high they are: from place to place quiet meadows and big swells
const amp = (x, z) => HIGH * (.62 + .38 * S(x * .013 - z * .0061 + 1)), aX = (x, z) => HIGH * .38 * .013 * C(x * .013 - z * .0061 + 1), aZ = (x, z) => -HIGH * .38 * .0061 * C(x * .013 - z * .0061 + 1);
// the mountain falls away to both sides, ever steeper
const side = x => { const u = x / 240, a = (Math.abs(x) - 250) / 30; return -1 * LAND.back * x * x / Math.sqrt(1 + u * u) + 17 * (a > 30 ? a : Math.log(1 + Math.exp(a))); };   // and from about 250 m out down to the sea: it is an island, nobody walks for two minutes into nothing
const sideX = x => { const u = x / 240, q = 1 + u * u, a = (Math.abs(x) - 250) / 30; return -1 * LAND.back * x * (2 + u * u) / (q * Math.sqrt(q)) + Math.sign(x) * 17 / 30 / (1 + Math.exp(-a)); };
// GORGES, from crest to crest across the whole mountain. Legs do not get over them, the line does. Each has one bridge of land, for whoever looks for it.
const cut = (x, z, o) => { const p = phase(x, z); let y = 0, dp = 0, dx = 0; for (const [k, w, d, bx, bw] of cuts) { const u = (p - (k * TAU + LOW)) / w; if (u > 1.9 || u < -1.9) continue; const u2 = u * u, e = Math.exp(-u2 * u2), q = (x - bx) / bw, b = Math.exp(-q * q * q * q), D = d * (1 - b); y -= D * e; if (o) { dp += D * e * 4 * u2 * u / w; dx -= d * b * 4 * q * q * q / bw * e; } } if (o) { o.p = dp; o.x = dx; } return y; }, K = {};
const h0 = (x, z) => TOP + z * DROP + amp(x, z) * wv(phase(x, z)) - side(x) + cut(x, z) + 6 * S(x * .009 + z * .0031) + 2.2 * S(x * .031 + 1) * S(z * .019);
const s0 = (x, z, o) => { const A = amp(x, z), p = phase(x, z), sp = wv(p), cp = wd(p), k = 6 * C(x * .009 + z * .0031), px = phX(x, z), pz = phZ(x, z); cut(x, z, K);
  o.x = aX(x, z) * sp + A * cp * px - sideX(x) + K.p * px + K.x + k * .009 + 2.2 * .031 * C(x * .031 + 1) * S(z * .019); o.z = DROP + aZ(x, z) * sp + A * cp * pz + K.p * pz + k * .0031 + 2.2 * .019 * S(x * .031 + 1) * C(z * .019); return o; };
// GULLIES (HANA's wish): in the hollow, aslant across the way, the far bank a wall for soles. Grass at the bottom, the floor falls all along and comes out at its lower end: who falls in loses time, never the way. And one can go round it, for whoever looks up in time.
const gully = (x, z, y, o) => { for (const g of ditches) { const q = (x - g.x) / g.half; if (q > 1.5 || q < -1.5) continue; const u = (z - g.z + LEAN * g.dir * (x - g.x)) / g.w; if (u > 1.8 || u < -1.8) continue; const u2 = u * u, q3 = q * q * q, m = Math.exp(-u2 * u2 - q3 * q3 * q * q), f = g.y - FALL * g.dir * (x - g.x), d = f - y; if (d > 0) continue; if (o) { const mz = m * -4 * u2 * u / g.w, mx = mz * LEAN * g.dir + m * -8 * q3 * q3 * q / g.half; o.x = o.x * (1 - m) - FALL * g.dir * m + mx * d; o.z = o.z * (1 - m) + mz * d; } y += d * m; } return y; };
// STONES: steep towers on the crests, no foot gets up there, only whoever flies.
const stone = (x, z, o) => { let y = 0; for (const t of towers) { const dx = x - t.x, dz = z - t.z, q = (dx * dx + dz * dz) / (t.r * t.r); if (q > 3.2) continue; const e = t.h * Math.exp(-q * q * q); y += e; if (o) { const k = e * -6 * q * q / (t.r * t.r); o.x += k * dx; o.z += k * dz; } } return y; };
// THE EDGE: behind the last crest the land ends, straight down into the sea. The last jump. edge(x, z) > 0: she is over the water
const edge0 = (x, z) => phase(x, z) - EDGE;
function height0(x, z) { const y = gully(x, z, h0(x, z)) + stone(x, z), e = edge0(x, z) / HARD; return e < -14 ? y : y + (-34 - y) / (1 + Math.exp(-e)); }
function slope0(x, z, o = {}) { s0(x, z, o); const h = h0(x, z); gully(x, z, h, o); stone(x, z, o); const e = edge0(x, z) / HARD; if (e > -14) { const m = 1 / (1 + Math.exp(-e)), y = gully(x, z, h) + stone(x, z), k = (-34 - y) * m * (1 - m) / HARD; o.x = o.x * (1 - m) + k * phX(x, z); o.z = o.z * (1 - m) + k * phZ(x, z); } return o; }
// what everybody else sees: on every second day the whole island stands the other way round, x is -x (HANA)
export const edge = (x, z) => edge0(F * x, z);
export function height(x, z) { return height0(F * x, z); }
export function slope(x, z, o = {}) { slope0(F * x, z, o); o.x *= F; return o; }
export function normal(x, z, o = {}) { slope(x, z, o); const l = 1 / Math.hypot(o.x, 1, o.z); o.x *= -l; o.z *= -l; o.y = l; return o; }
export const sea = 0;
// where the wave has the phase p at x
const zOf = (x, p) => { let z = -(p - P0) / KW; for (let i = 0; i < 40; i++) z -= (phase(x, z) - p) / phZ(x, z) * .8; return z; };
// for the picture (view/steps.js): z of the brim of wave k at x
export const brim = (x, k, d = .3) => zOf(F * x, k * TAU + CREST + d);
export function set(w = 0, mirror = false) { w = Math.max(0, Math.min(WAYS.length - 1, w | 0)); mirror = !!mirror; if (w === way && mirror === flip) return; way = w; flip = mirror; F = flip ? -1 : 1; const L = WAYS[w]; Object.assign(LAND, L, { length: 1160 }); Q = L.lean; [B1, B2, B3] = L.bend; TOP = L.top; HIGH = L.high; DROP = L.drop; KW = TAU / L.wave; P0 = 0; P0 = .8 * S(2) - phase(0, 0);   // every way begins with the same first steps
  CREST = TAU * .25; LOW = TAU * .75; for (let i = 0; i < 60; i++) { CREST = TAU * .25 + Q * S(CREST); LOW = TAU * .75 + Q * S(LOW); } EDGE = L.last * TAU + CREST + .55; cuts.splice(0, 99, ...L.gorges);
  ditches.length = towers.length = 0; ditches.push(...L.gullies.map(([k, x, half, w, d, dir]) => { const z = zOf(x, k * TAU + LOW + .25); return { x, z, half, w, d, dir, y: h0(x, z) - d }; })); const T = L.stones.map(([k, x, h, r]) => ({ x, z: zOf(x, k * TAU + CREST + .35), h, r, y: 0 })); towers.push(...T); for (const t of towers) t.y = height0(t.x, t.z);
  GORGES.splice(0, 99, ...cuts.map(([k, a, d, x, b]) => [k, a, d, F * x, b])); GULLIES.splice(0, 99, ...ditches.map(g => ({ ...g, x: F * g.x, dir: F * g.dir }))); STONES.splice(0, 99, ...towers.map(t => ({ ...t, x: F * t.x }))); LAST = zOf(0, L.last * TAU + CREST) + 110; }
set(0);
