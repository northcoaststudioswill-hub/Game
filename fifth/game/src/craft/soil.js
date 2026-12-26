// Where feet stand (Pip): land.height is the top of the wheat; near the glider Vera sinks the soil 70 cm under it. The same rule as in art/ground.js.
import { G_ } from '../art/ground.js';
import { field } from '../land/shape.js';
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function sunk(x, z) { if (G_.uGrassOn.value < .5) return 0; const c = G_.uGrassC.value, R = G_.uGrassR.value, r = Math.hypot(x - c.x, z - c.z); if (r >= R) return 0; const f = field(x, z), k = Array.isArray(f) ? f[0] : f.kind ?? f.k ?? f.x, w = Array.isArray(f) ? f[3] : f.edge ?? f.w; return (k === 1 || k === 'wheat') ? .7 * S(8, 14, w) * (1 - S(R * .62, R * .92, r)) : 0; }
export const soilAt = (G, x, z) => G.land.height(x, z) - sunk(x, z);
