// THE LAND (Moss). A mountain that falls in long waves to the sea. Pure numbers, no three.js: height(x, z), slope(x, z, out). It is the engine of the game: what one is fast by, one has read out of it.
// x to the right, downhill is -z. Start at z = 0, y about 270; the sea is y = 0 at about z = -1250. Smooth everywhere (sums of sines), so the slope is exact and never has a corner.
export const LAND = { drop: .215, wave: 66, high: 5.6, back: .00042, length: 1250 };   // back: how much the mountain falls away to both sides. No walls anywhere, sea on three sides
const S = Math.sin, C = Math.cos;
// how far one is in the waves here: they bend and drift, no crest runs straight across the hill
const phase = (x, z) => -z * 6.28319 / LAND.wave + 1.5 * S(x * .017 + z * .0043) + .8 * S(x * .041 - z * .009 + 2) + .9 * S(z * .0071);
const phX = (x, z) => 1.5 * .017 * C(x * .017 + z * .0043) + .8 * .041 * C(x * .041 - z * .009 + 2), phZ = (x, z) => -6.28319 / LAND.wave + 1.5 * .0043 * C(x * .017 + z * .0043) - .8 * .009 * C(x * .041 - z * .009 + 2) + .9 * .0071 * C(z * .0071);
// how high they are: from place to place quiet meadows and big swells
const amp = (x, z) => LAND.high * (.62 + .38 * S(x * .013 - z * .0061 + 1)), aX = (x, z) => LAND.high * .38 * .013 * C(x * .013 - z * .0061 + 1), aZ = (x, z) => -LAND.high * .38 * .0061 * C(x * .013 - z * .0061 + 1);
// the mountain falls away to both sides, ever steeper up to about 300 m out, from there on evenly
const side = x => { const u = x / 240; return LAND.back * x * x / Math.sqrt(1 + u * u); }, sideX = x => { const u = x / 240, q = 1 + u * u; return LAND.back * x * (2 + u * u) / (q * Math.sqrt(q)); };
export function height(x, z) { return 270 + z * LAND.drop + amp(x, z) * S(phase(x, z)) - side(x) + 6 * S(x * .009 + z * .0031) + 2.2 * S(x * .031 + 1) * S(z * .019); }
export function slope(x, z, o = {}) { const A = amp(x, z), p = phase(x, z), sp = S(p), cp = C(p), k = 6 * C(x * .009 + z * .0031);
  o.x = aX(x, z) * sp + A * cp * phX(x, z) - sideX(x) + k * .009 + 2.2 * .031 * C(x * .031 + 1) * S(z * .019); o.z = LAND.drop + aZ(x, z) * sp + A * cp * phZ(x, z) + k * .0031 + 2.2 * .019 * S(x * .031 + 1) * C(z * .019); return o; }
export function normal(x, z, o = {}) { slope(x, z, o); const l = 1 / Math.hypot(o.x, 1, o.z); o.x *= -l; o.z *= -l; o.y = l; return o; }
export const sea = 0;
