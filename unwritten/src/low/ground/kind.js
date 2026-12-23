// What lies on the open ground of the Low Country, as two plain numbers: pan 0..1, clay dried in plates where water
// stood; lag 0..1, stones the wind has left standing when it took the sand from round them. The ground's shading
// (mat.js), its loose stones (scatter.js) and its plants' room all read the same ones. No THREE in here.

import { clamp01, smoothstep, fbm2, noise2 } from '../../core/math.js';
import { siteOut, levelOut } from '../wild/plan.js';

/** rise: how much higher the ground is round about than here (above 0 a hollow, below it a rise); wear: a road's. */
export function groundKind(x, z, rise, wear, o) {
  const so = siteOut(x, z), out = smoothstep(-4, 3, so) * smoothstep(-1, 2, levelOut(x, z)) * (1 - wear * 2);
  if (out <= 0) { o.pan = 0; o.lag = 0.08; return o; }
  const a = fbm2(x * 0.043 + 21, z * 0.043 - 13, 2), b = noise2(x * 0.17 - 5, z * 0.17 + 31);
  o.pan = out * smoothstep(0.12, 0.42, rise) * smoothstep(0.46, 0.62, a * 0.8 + b * 0.2);
  o.lag = out * clamp01(smoothstep(0.02, -0.34, rise) * smoothstep(0.34, 0.62, 1 - a) * 0.95 + 0.4 * smoothstep(0.58, 0.8, b) * smoothstep(0.55, 0.4, a)) * (1 - o.pan);
  return o;
}
