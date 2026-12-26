// THE LAND (Moss). A mountain that falls in long waves to the sea. Pure numbers, no three.js: height(x, z), slope(x, z, out). It is the engine of the game: what one is fast by, one has read out of it.
// x to the right, downhill is -z. Start at z = 0, y about 300; the sea is y = 0 at about z = -1260. Smooth everywhere (sums of sines), so the slope is exact and never has a corner.
export const LAND = { drop: .24, wave: 94, high: 7, grow: 0, back: .00042, length: 1250 };   // back: how much the mountain falls away to both sides. No walls anywhere, sea on three sides
const S = Math.sin, C = Math.cos;
// how far one is in the waves here: they bend and drift, no crest runs straight across the hill
const phase = (x, z) => -z * 6.28319 / LAND.wave + 1.5 * S(x * .017 + z * .0043) + .8 * S(x * .041 - z * .009 + 2) + .9 * S(z * .0071);
const phX = (x, z) => 1.5 * .017 * C(x * .017 + z * .0043) + .8 * .041 * C(x * .041 - z * .009 + 2), phZ = (x, z) => -6.28319 / LAND.wave + 1.5 * .0043 * C(x * .017 + z * .0043) - .8 * .009 * C(x * .041 - z * .009 + 2) + .9 * .0071 * C(z * .0071);
// how high they are: from place to place quiet meadows and big swells
const G0 = z => 1 + LAND.grow / (1 + Math.exp((z + 620) / 80)), G1 = z => { const e = Math.exp((z + 620) / 80); return -LAND.grow * e / 80 / ((1 + e) * (1 + e)); };   // and from the middle of the mountain on the swells get bigger
const amp0 = (x, z) => LAND.high * (.62 + .38 * S(x * .013 - z * .0061 + 1)), amp = (x, z) => amp0(x, z) * G0(z), aX = (x, z) => LAND.high * .38 * .013 * C(x * .013 - z * .0061 + 1) * G0(z), aZ = (x, z) => -LAND.high * .38 * .0061 * C(x * .013 - z * .0061 + 1) * G0(z) + amp0(x, z) * G1(z);
// the mountain falls away to both sides, ever steeper up to about 300 m out, from there on evenly
const side = x => { const u = x / 240; return LAND.back * x * x / Math.sqrt(1 + u * u); }, sideX = x => { const u = x / 240, q = 1 + u * u; return LAND.back * x * (2 + u * u) / (q * Math.sqrt(q)); };
// GORGES, from crest to crest across the whole mountain. Legs do not get over them, the line does. Each has one bridge of land, for whoever looks for it. Their floors run down to the sea on both sides: who falls in is not dead, he has a lower road.
// [which wave, half width in radians of the wave (1 rad = about 10 m), depth, x of the bridge, half width of the bridge]
export const GORGES = [[7,1.9,40,56,15]];
const cut = (x, z, o) => { const p = phase(x, z); let y = 0, dp = 0, dx = 0; for (const [k, w, d, bx, bw] of GORGES) { const u = (p - (k + .75) * 6.28319) / w; if (u > 1.9 || u < -1.9) continue; const u2 = u * u, e = Math.exp(-u2 * u2), q = (x - bx) / bw, b = Math.exp(-q * q * q * q), D = d * (1 - b); y -= D * e; if (o) { dp += D * e * 4 * u2 * u / w; dx -= d * b * 4 * q * q * q / bw * e; } } if (o) { o.p = dp; o.x = dx; } return y; }, K = {};
const h0 = (x, z) => 300 + z * LAND.drop + amp(x, z) * S(phase(x, z)) - side(x) + cut(x, z) + 6 * S(x * .009 + z * .0031) + 2.2 * S(x * .031 + 1) * S(z * .019);
const s0 = (x, z, o) => { const A = amp(x, z), p = phase(x, z), sp = S(p), cp = C(p), k = 6 * C(x * .009 + z * .0031), px = phX(x, z), pz = phZ(x, z); cut(x, z, K);
  o.x = aX(x, z) * sp + A * cp * px - sideX(x) + K.p * px + K.x + k * .009 + 2.2 * .031 * C(x * .031 + 1) * S(z * .019); o.z = LAND.drop + aZ(x, z) * sp + A * cp * pz + K.p * pz + k * .0031 + 2.2 * .019 * S(x * .031 + 1) * C(z * .019); return o; };
// GULLIES (HANA's wish): in the hollow, aslant across the way, the far bank a wall for soles. Grass at the bottom, the floor falls all along and comes out at its lower end: who falls in loses time, never the way. And one can go round it, for whoever looks up in time.
// [which wave, x of the middle, half length, half width, depth, which side it falls to]
const LIST = [[1, 10, 105, 10, 8, 1], [2, -40, 120, 10, 9, -1], [3, 60, 120, 11, 10, 1], [5, -10, 130, 12, 11, -1], [6, 70, 110, 11, 10, 1], [8, 0, 140, 13, 12, 1], [9, -60, 110, 12, 11, -1], [11, 20, 140, 13, 12, -1]], LEAN = .16, FALL = .15;
export const GULLIES = LIST.map(([k, xc, half, w, d, dir]) => { let z = -k * LAND.wave; for (let i = 0; i < 30; i++) z -= (phase(xc, z) - (k + .75) * 6.28319 - .25) / phZ(xc, z); return { x: xc, z, half, w, d, dir, y: h0(xc, z) - d }; });
const gully = (x, z, y, o) => { for (const g of GULLIES) { const q = (x - g.x) / g.half; if (q > 1.5 || q < -1.5) continue; const u = (z - g.z + LEAN * g.dir * (x - g.x)) / g.w; if (u > 1.8 || u < -1.8) continue; const u2 = u * u, q3 = q * q * q, m = Math.exp(-u2 * u2 - q3 * q3 * q * q), f = g.y - FALL * g.dir * (x - g.x), d = f - y; if (d > 0) continue; if (o) { const mz = m * -4 * u2 * u / g.w, mx = mz * LEAN * g.dir + m * -8 * q3 * q3 * q / g.half; o.x = o.x * (1 - m) - FALL * g.dir * m + mx * d; o.z = o.z * (1 - m) + mz * d; } y += d * m; } return y; };
// STONES: steep towers on the crests, no foot gets up there, only whoever flies. [which wave's crest, x, height, radius]
const TALL = [[1, -34, 13, 5.5], [2, 40, 15, 6], [4, -18, 16, 6], [5, -8, 16, 7], [7, 10, 17, 6], [9, -50, 20, 8], [10, 14, 18, 7], [12, -26, 24, 8]];
export const STONES = TALL.map(([k, x, h, r]) => { let z = -k * LAND.wave; for (let i = 0; i < 30; i++) z -= (phase(x, z) - (k + .25) * 6.28319 - .35) / phZ(x, z); return { x, z, h, r, y: 0 }; });
const stone = (x, z, o) => { let y = 0; for (const t of STONES) { const dx = x - t.x, dz = z - t.z, q = (dx * dx + dz * dz) / (t.r * t.r); if (q > 3.2) continue; const e = t.h * Math.exp(-q * q * q); y += e; if (o) { const k = e * -6 * q * q / (t.r * t.r); o.x += k * dx; o.z += k * dz; } } return y; };
// THE EDGE: behind the last crest the land ends, straight down into the sea. The last jump. edge(x, z) > 0: she is over the water
const EDGE = 12.25 * 6.28319 + .55, HARD = .06; export const edge = (x, z) => phase(x, z) - EDGE;
export function height(x, z) { const y = gully(x, z, h0(x, z)) + stone(x, z), e = edge(x, z) / HARD; return e < -14 ? y : y + (-34 - y) / (1 + Math.exp(-e)); }
export function slope(x, z, o = {}) { s0(x, z, o); const h = h0(x, z); gully(x, z, h, o); stone(x, z, o); const e = edge(x, z) / HARD; if (e > -14) { const m = 1 / (1 + Math.exp(-e)), y = gully(x, z, h) + stone(x, z), k = (-34 - y) * m * (1 - m) / HARD; o.x = o.x * (1 - m) + k * phX(x, z); o.z = o.z * (1 - m) + k * phZ(x, z); } return o; }
for (const t of STONES) t.y = height(t.x, t.z);
export function normal(x, z, o = {}) { slope(x, z, o); const l = 1 / Math.hypot(o.x, 1, o.z); o.x *= -l; o.z *= -l; o.y = l; return o; }
export const sea = 0;
