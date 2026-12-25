/**
 * How high everything is: the roofs, ledges and low things of the first district as something to stand on.
 *
 * The city was written as triangles for looking at. Before they are sent off, this reads them once from above
 * into two maps: `high`, the topmost surface of everything, and `low`, the tops of things no taller than a stall's
 * counter. Whatever is thinner than a foot (washing, finials, lamp posts) is rubbed out. So what a courier can
 * stand on is what is drawn, and a house that is changed needs nothing done here.
 *
 * Inside a house's walls everything below the roof is solid. Outside them (eaves, canopies, awnings) the high map
 * is a thing one can land on and also walk beneath.
 */
import * as THREE from 'three';

const Q = 0.125; // metres a cell
export const STEP = 0.42; // what a foot goes up without anyone calling it climbing

const within = (r, x, z) => { const a = x - r.x, b = z - r.z; return Math.abs(a * r.c - b * r.s) < r.hw && Math.abs(a * r.s + b * r.c) < r.hd; };
/** Is (x, z) on a plank, pipe or jetty? */
export function onSpan(p, x, z, m = 0) { const dx = p.b.x - p.a.x, dz = p.b.z - p.a.z, L = Math.hypot(dx, dz), u = ((x - p.a.x) * dx + (z - p.a.z) * dz) / L, v = ((x - p.a.x) * dz - (z - p.a.z) * dx) / L; return u > -m && u < L + m && Math.abs(v) < p.w / 2 + m; }

const NONE = -9; // nothing here, not even a floor
export class Field {
  /** k: the Kit, before it is flushed. solids: the houses' boxes. yards(x, z): ground behind the garden walls. */
  constructor(k, solids, { yards, street, routes, cx = 0, cz = 0, half = 52, base = null, over = null, reach = 0.95 }) {
    this.loose = []; this.skip = routes.skip; this.posts = routes.posts; this.cx = cx; this.cz = cz; this.base = base || (() => 0); this.over = over || this.base; this.flat = !base;
    const N = (this.n = Math.round((2 * half) / Q)); this.x0 = cx - half; this.z0 = cz - half;
    this.high = new Float32Array(N * N).fill(NONE); this.low = new Float32Array(N * N).fill(NONE); this.in = new Uint8Array(N * N); this.box = new Float32Array(N * N).fill(NONE);
    this.yard = yards; this.street = street; this.solids = solids; this.q = Q;
    for (const [key, b] of k.bins) if (key !== 'far') { this._read(b, b.idx, b.ni); this._read(b, b.idf, b.nf); this._read(b, b.sh, b.ns, true); }
    this.high = this._open(this.high); this.low = this._open(this.low);
    for (let c = 0; c < N * N; c++) if (this.box[c] > this.low[c]) this.low[c] = this.box[c]; this.box = null; // slats and boards count as the whole they make up
    for (const s of solids) if (!(s.y0 > this.base(s.x, s.z) + 1.2)) this._box(s, (c) => { this.in[c] = 1; }); // what hangs over an arch is not in the way below it
    // out of doors only what belongs to a house, or was put there to be climbed, is worth standing on; the rest of the city is scenery
    for (let j = 0, c = 0; j < N; j++) for (let i = 0; i < N; i++, c++) if (this.high[c] !== NONE && !this.in[c]) { const x = i * Q + this.x0, z = j * Q + this.z0; if (!(this.flat && Math.hypot(x, z) <= 18.4) && !this.near(x, z, reach) && !routes.spans.some((p) => onSpan(p, x, z, 0.15))) this.high[c] = NONE; }
    for (const b of routes.low) this._box({ x: b.x + b.s * b.hd, z: b.z + b.c * b.hd, c: b.c, s: b.s, hw: b.hw, depth: b.hd * 2 }, (c) => { this.low[c] = b.y; });
  }
  _box(s, fn, grow = 0) {
    const r = Math.hypot(s.hw, s.depth / 2) + 1, cx = s.x - s.s * s.depth / 2, cz = s.z - s.c * s.depth / 2;
    const N = this.n, X = this.x0, Z = this.z0;
    for (let j = Math.max(0, Math.floor((cz - r - Z) / Q)); j < Math.min(N, (cz + r - Z) / Q); j++) for (let i = Math.max(0, Math.floor((cx - r - X) / Q)); i < Math.min(N, (cx + r - X) / Q); i++) {
      const x = (i + 0.5) * Q + X - s.x, z = (j + 0.5) * Q + Z - s.z, lx = x * s.c - z * s.s, lz = x * s.s + z * s.c;
      if (Math.abs(lx) <= s.hw + grow && lz <= grow && lz >= -s.depth - grow) fn(j * N + i);
    }
  }
  /** Within `d` metres of a house's walls (or in it). */
  near(x, z, d) { for (const s of this.solids) { const a = x - s.x, b = z - s.z, lx = a * s.c - b * s.s, lz = a * s.s + b * s.c; if (Math.abs(lx) < s.hw + d && lz < d && lz > -s.depth - d) return true; } return false; }

  _read(b, ix, n, shade) { // shade: the plain stand-ins that cast the shadows of finely made things (benches, crates)
    const P = b.pos, F = b.fx, H = this.high, L = this.low, N = this.n, X = this.x0, Z = this.z0, flat = this.flat;
    for (let t = 0; t < n; t += 3) {
      const a = ix[t] * 3, c = ix[t + 1] * 3, d = ix[t + 2] * 3;
      if (F[ix[t] * 4 + 3]) continue; // comes or goes with the city's decline: nothing to rely on
      const x0 = P[a], y0 = P[a + 1], z0 = P[a + 2], x1 = P[c], y1 = P[c + 1], z1 = P[c + 2], x2 = P[d], y2 = P[d + 1], z2 = P[d + 2];
      const area = (x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0); if (Math.abs(area) < 1e-5) continue; // a wall, seen from above
      const top = Math.max(y0, y1, y2); const gy = flat ? 0 : this.base((x0 + x1 + x2) / 3, (z0 + z1 + z2) / 3); if (top < gy + 0.16 || (shade && (top > gy + 1.5 || Math.abs(area) < 0.09))) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(x0, x1, x2) - X) / Q - 0.5)), i1 = Math.min(N - 1, Math.floor((Math.max(x0, x1, x2) - X) / Q - 0.5));
      const j0 = Math.max(0, Math.ceil((Math.min(z0, z1, z2) - Z) / Q - 0.5)), j1 = Math.min(N - 1, Math.floor((Math.max(z0, z1, z2) - Z) / Q - 0.5));
      if (top > 11.5 && this.skip.some((r) => top > r.y && within(r, (x0 + x1 + x2) / 3, (z0 + z1 + z2) / 3))) continue;
      // two centimetres over, so that boards laid side by side leave no slit
      const A = 0.02 / Math.abs(area), eu = -A * Math.hypot(x2 - x0, z2 - z0), ev = -A * Math.hypot(x1 - x0, z1 - z0), ew = 1 + A * Math.hypot(x2 - x1, z2 - z1);
      for (let j = j0; j <= j1; j++) { const z = (j + 0.5) * Q + Z; for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * Q + X, u = ((x - x0) * (z2 - z0) - (x2 - x0) * (z - z0)) / area, v = ((x1 - x0) * (z - z0) - (x - x0) * (z1 - z0)) / area;
        if (u < eu || v < ev || u + v > ew) continue;
        const y = y0 + (y1 - y0) * u + (y2 - y0) * v, q = j * N + i; if (shade) { if (y > this.box[q]) this.box[q] = y; continue; } if (y > H[q]) H[q] = y; if (top < gy + 1.5 && y > L[q]) L[q] = y;
      } }
    }
  }
  /** Rub out anything under three cells wide, leaving slopes and edges as they are. */
  _open(h) {
    const N = this.n, a = new Float32Array(N * N), b = new Float32Array(N * N);
    const pass = (s, d, st, f) => { for (let c = st; c < N * N - st; c++) d[c] = f(s[c - st], s[c], s[c + st]); };
    const mn = (p, q, r) => (p < q ? (p < r ? p : r) : q < r ? q : r), mx = (p, q, r) => (p > q ? (p > r ? p : r) : q > r ? q : r);
    pass(h, a, 1, mn); pass(a, b, N, mn); pass(b, a, 1, mx); pass(a, b, N, mx); return b;
  }

  _i(x, z) { const N = this.n, i = ((x - this.x0) / Q) | 0, j = ((z - this.z0) / Q) | 0; return i < 1 || j < 1 || i > N - 2 || j > N - 2 ? -1 : j * N + i; }
  inside(x, z) { const c = this._i(x, z); return c >= 0 && this.in[c] === 1; }
  _near(g, x, z) { const c = this._i(x, z); return c < 0 ? NONE : g[c]; }
  /** Smoothly between cells, but not across an edge. */
  _at(g, x, z) {
    const N = this.n, a = (x - this.x0) / Q - 0.5, b = (z - this.z0) / Q - 0.5, i = Math.floor(a), j = Math.floor(b); if (i < 1 || j < 1 || i > N - 3 || j > N - 3) return NONE;
    const s = a - i, t = b - j, c = j * N + i, p = g[c], q = g[c + 1], r = g[c + N], w = g[c + N + 1], hi = Math.max(p, q, r, w), lo = Math.min(p, q, r, w);
    if (hi - lo > 0.4) return this._near(g, x, z);
    return (p * (1 - s) + q * s) * (1 - t) + (r * (1 - s) + w * s) * t;
  }
  top(x, z) { return this._at(this.high, x, z); }
  /** The highest thing at (x, z) that feet at height y could be on; the ground, if there is nothing else. */
  floor(x, z, y) {
    const e = this.loose.length ? this._loose(x, z, y) : NONE; if (e > NONE) return Math.max(e, this._floor(x, z, y)); return this._floor(x, z, y);
  }
  /** Things that aren't part of the city: cloth, and what has stopped in the air (pieces.js). The mover keeps the list to what is near her: { x, z, y, hw, hd, c, s, slope, of }. */
  _loose(x, z, y) { let b = NONE; for (const p of this.loose) { const a = x - p.x, d = z - p.z, u = a * p.c - d * p.s, v = a * p.s + d * p.c; if (Math.abs(u) > p.hw || Math.abs(v) > p.hd) continue; const h = p.y - (p.slope * v) / p.hd / 2; if (h <= y + STEP && h > b) b = h; } return b; }
  /** Which of them is under her feet. */
  looseAt(x, z, y) { return this.loose.find((p) => { const a = x - p.x, d = z - p.z, u = a * p.c - d * p.s, v = a * p.s + d * p.c; return Math.abs(u) <= p.hw && Math.abs(v) <= p.hd && Math.abs(p.y - (p.slope * v) / p.hd / 2 - y) < 0.3; }) || null; }
  _floor(x, z, y) {
    const g = this.base(x, z), h = this.top(x, z); if (this.inside(x, z)) return Math.max(h, g); if (h > g + 0.05 && h <= y + STEP) return h;
    const l = this._at(this.low, x, z); if (l > g + 0.2 && l <= y + STEP) return l; return this.flat || this.ground(x, z) ? g : g - 4; // over water there is nothing
  }
  /** Is that height the street itself? */
  street_(x, z, h) { return h < this.base(x, z) + 0.06; }
  /** The top of whatever stands in the way at height y (0: nothing does). */
  wall(x, z, y) {
    if (y > 24) return 0; // only the top of the Regulator is as high as that
    if (this.flat && Math.max(Math.abs(x), Math.abs(z)) > 46.4 && !this.street(x, z)) return 99; // the town ends at its barricades
    for (const p of this.posts) if (y < p.y1 && y > p.y0 - 0.5 && Math.hypot(x - p.x, z - p.z) < p.r) return 99;
    if (this.inside(x, z)) { const h = this._near(this.high, x, z); return h > y + STEP ? h || 1e-6 : 0; }
    const l = this._near(this.low, x, z); return l > y + STEP ? l || 1e-6 : 0;
  }
  /** A platform's edge above feet at height y, within reach of the hands: a plank, a jetty, an eave. */
  lip(x, z, y) { if (this.inside(x, z)) return 0; const h = this._near(this.high, x, z); return h > y + STEP && h < y + 1.8 ? h || 1e-6 : 0; }
  /** Can anyone be on the ground here? */
  ground(x, z) { return !this.inside(x, z) && (this.street(x, z) || this.yard(x, z)); }
  normal(x, z, y, out) {
    const e = 0.2, c = this.floor(x, z, y), g = (a, b) => { const v = this.floor(a, b, y); return Math.abs(v - c) > 0.36 ? c : v; };
    return out.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)).normalize();
  }
  /** How far the camera may go before a roof or a wall. */
  ray(p, dx, dy, dz, max, margin) {
    for (let t = 0.12; t < max; t += 0.11) { const x = p.x + dx * t, y = p.y + dy * t, z = p.z + dz * t, c = this._i(x, z); if (c >= 0 && this.in[c] ? this.high[c] + margin > y : y < this.over(x, z) + margin * 0.7) return Math.max(0, t - 0.11); }
    if (margin > 0.05) for (const s of [0.9, -0.9]) { // a little width, so an edge beside the lens isn't cut into
      const ox = -dz * margin * s, oz = dx * margin * s; for (let t = 0.2; t < max; t += 0.16) { const x = p.x + dx * t + ox * Math.min(1, t), y = p.y + dy * t, z = p.z + dz * t + oz * Math.min(1, t), c = this._i(x, z); if (c >= 0 && this.in[c] && this.high[c] > y) { max = Math.max(0, t - 0.16); break; } }
    }
    return max;
  }
}
export const UP = new THREE.Vector3(0, 1, 0);
