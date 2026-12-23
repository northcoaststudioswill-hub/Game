// What the Low Country's lives ask about the ground: its height, its fall, and whether anything stands at a place
// (rock between the places comes and goes with him, so it is asked again as they move).

/** Something solid within r of (x, z) that stands above the ground there (a post, a rock, a wall)? */
export function stands(C, x, z, r, tag = '') {
  C._check(); const n = C._gather(x, z, r), S = C.shapes, ids = C._cand; if (!n) return false;
  const y = C.terrain(x, z);
  for (let k = 0; k < n; k++) {
    const s = S[ids[k]]; if (!s.solid && !s.walkable) continue; if (tag && s.tag === tag) continue;
    const dx = x - s.x, dz = z - s.z, q = s.br + r; if (dx * dx + dz * dz > q * q) continue;
    if (s.yMax < y + 0.12 || s.y0 > y + 3.4) continue;
    if (s.sd(x, z) < r) return true;
  }
  return false;
}
const GOES = /dray|screed|dynamic|jar/;
/** What stands within r of (x, z), as one number (test: which tags count): things are set out again round there only
 *  when this has changed. What goes about by itself is left out. */
export function standing(C, x, z, r, test = null) {
  C._check(); const n = C._gather(x, z, r), S = C.shapes, ids = C._cand; let q = 0;
  for (let k = 0; k < n; k++) { const s = S[ids[k]]; if (!s.solid && !s.walkable) continue; const g = s.tag || ''; if (GOES.test(g) || (test && !test.test(g)) || Math.hypot(s.x - x, s.z - z) - s.br > r) continue; q += 1 + Math.abs(s.x * 7.3 + s.z * 3.1) % 1; }
  return Math.round(q * 1e3);
}
/** The ground's own normal at (x, z), into o. */
export function normal(T, x, z, e, o) { const gx = (T(x + e, z) - T(x - e, z)) / (2 * e), gz = (T(x, z + e) - T(x, z - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz); o.set(-gx * l, l, -gz * l); return o; }
