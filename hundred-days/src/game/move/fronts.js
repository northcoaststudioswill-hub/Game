/**
 * What there is to hold on to on the fronts of the houses: every sill, ledge, door hood, beam and cornice, read from the triangles
 * they are drawn with (as field.js reads the roofs), so that whatever sticks out can be climbed and nothing needs writing down.
 *
 *   faces     one for each house: { s (its box), n (which way it looks), t (along it), hw, top, holds }
 *   holds     { y, a, b, out }: a ledge at height y from a to b along the face, `out` metres from the wall; the lowest first
 *   at(x, z, y, near)   the face whose wall is within `near` metres, and how far along it: { f, u, d }
 */
const MIN = 0.3, SAME = 0.3; // the least there must be for two hands; ledges nearer to one another than this are one
const DEEP = 1.15;           // how far out from a wall a thing still belongs to it

export class Fronts {
  /** k: the Kit, before it is flushed. */
  constructor(k, solids, { base = () => 0 } = {}) {
    this.base = base; this.faces = solids.map((s, i) => ({ s, id: i, nx: s.s, nz: s.c, tx: s.c, tz: -s.s, hw: s.hw, y0: base(s.x + s.s * 0.5, s.z + s.c * 0.5), raw: [], holds: [] }));
    const cell = 4, grid = new Map(); for (const f of this.faces) { const { s } = f; for (let u = -s.hw - 0.5; u <= s.hw + 0.5; u += 1) for (const d of [-0.4, 0.5, 1.2]) { const key = `${Math.floor((s.x + s.c * u + s.s * d) / cell)},${Math.floor((s.z - s.s * u + s.c * d) / cell)}`, l = grid.get(key); if (!l) grid.set(key, [f]); else if (!l.includes(f)) l.push(f); } }
    const read = (b, ix, n) => {
      const P = b.pos, F = b.fx; for (let t = 0; t < n; t += 3) {
        const i = ix[t] * 3, j = ix[t + 1] * 3, q = ix[t + 2] * 3, y = Math.max(P[i + 1], P[j + 1], P[q + 1]); if (y < 0.7) continue; if (y - Math.min(P[i + 1], P[j + 1], P[q + 1]) > 0.09 || F[ix[t] * 4 + 3]) continue; // (level, near enough; and there for good)
        const ex = P[j] - P[i], ez = P[j + 2] - P[i + 2], gx = P[q] - P[i], gz = P[q + 2] - P[i + 2]; if (Math.abs(ex * gz - gx * ez) < 0.004 || b.nrm[ix[t] * 4 + 1] < 60) continue; // seen from above
        const cx = (P[i] + P[j] + P[q]) / 3, cz = (P[i + 2] + P[j + 2] + P[q + 2]) / 3, l = grid.get(`${Math.floor(cx / cell)},${Math.floor(cz / cell)}`); if (!l) continue;
        for (const f of l) { const s = f.s; let a = 1e9, c = -1e9, o = -1e9, o0 = 1e9; for (const v of [i, j, q]) { const dx = P[v] - s.x, dz = P[v + 2] - s.z, lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c; a = Math.min(a, lx); c = Math.max(c, lx); o = Math.max(o, lz); o0 = Math.min(o0, lz); } if (o < 0.03 || o0 > 0.4 || o > DEEP + 0.5 || c < -s.hw || a > s.hw) continue; f.raw.push([y, Math.max(a, -s.hw), Math.min(c, s.hw), o]); }
      }
    };
    for (const [key, b] of k.bins) if (key !== 'far') { read(b, b.idx, b.ni); read(b, b.idf, b.nf); }
    for (const f of this.faces) { f.holds = this._tidy(f.raw); f.raw = null; }
  }
  _tidy(raw) {
    raw.sort((p, q) => p[0] - q[0]); const rows = [];
    for (const [y, a, b, o] of raw) { const r = rows.findLast((q) => y - q.y < 0.06); if (r) r.l.push([a, b, o]); else rows.push({ y, l: [[a, b, o]] }); }
    let out = []; for (const r of rows) { r.l.sort((p, q) => p[0] - q[0]); let c = null; for (const [a, b, o] of r.l) { if (c && a <= c.b + 0.14) { c.b = Math.max(c.b, b); c.out = Math.max(c.out, Math.min(o, DEEP)); } else { c = { y: r.y, a, b, out: Math.min(o, DEEP) }; out.push(c); } } }
    out = out.filter((h) => h.b - h.a >= MIN); // of two nearly together, the one that sticks out further
    for (const h of out) if (!h.gone) for (const g of out) if (g !== h && !g.gone && Math.abs(g.y - h.y) < SAME && g.a < h.b && g.b > h.a) { const keep = h.out + (h.b - h.a) * 0.03 >= g.out + (g.b - g.a) * 0.03 ? h : g, go = keep === h ? g : h; if (go.a >= keep.a - 0.3 && go.b <= keep.b + 0.3) go.gone = true; if (h.gone) break; }
    return out.filter((h) => !h.gone);
  }
  at(x, z, y, near) {
    let best = null, bd = near; for (const f of this.faces) { const s = f.s, a = x - s.x, b = z - s.z, u = a * s.c - b * s.s, d = a * s.s + b * s.c; if (d < -0.4 || d > bd || Math.abs(u) > s.hw + 0.1 || (s.y0 && s.y0 > f.y0 + 1.2 && y < s.y0)) continue; bd = d; best = { f, u, d }; } return best;
  }
}
