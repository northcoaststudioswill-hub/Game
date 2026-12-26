// THE PLAYGROUND OF TAIL (Pip): a grey valley in long steps, posts with a branch and an orange lantern. Always the same. h(x, z), hooks [{x, y, z, i}], post drawing data.
const r = (n => () => (n = Math.imul(n, 48271) % 2147483647, (n & 2147483647) / 2147483647))(4711);
export const LEN = 2400, way = z => Math.sin(z / 130) * 26 + Math.sin(z / 47) * 7;
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// every 300 m a canyon to swing over, in between soft hills
export const h = (x, z) => { const d = -z, q = ((d % 300) + 300) % 300, c = d > 60 ? smooth(150, 168, q) * (1 - smooth(228, 250, q)) : 0, side = Math.abs(x - way(z)); return 1.6 * Math.sin(d / 17) * smooth(20, 60, d) + 1.2 * Math.sin(x / 13 + d / 41) - 15 * c * (1 - smooth(34, 60, side)) + smooth(30, 95, side) * 26; };
export const hooks = []; const put = (x, y, z, s) => hooks.push({ x, y, z, s, i: hooks.length, g: h(x, z) });
let s = 1; for (let d = 26; d < LEN; d += 12 + r() * 4) { const x = way(-d), k = Math.floor(d / 90) % 4, base = Math.max(h(x, -d), h(x, -d - 14) - 2, -3); s = -s;
  put(x + s * (2.5 + r() * 4), base + 9.5 + r() * 3 + (k === 2 ? 4 : 0), -d, s);                                          // the plain way, left and right of him
  if (k === 1) put(x - s * (9 + r() * 5), base + 15 + r() * 4, -d - 5, -s);                                              // a higher one
  if (k === 3) put(x - s * (15 + r() * 6), base + 9 + r() * 4, -d - 4, -s); }                                            // a wider one
export const world = { h, hooks, way, len: LEN };
