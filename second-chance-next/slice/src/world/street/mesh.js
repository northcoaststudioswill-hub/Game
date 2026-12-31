/* WORLD / STREET: the shape-maker. No THREE, no page: the same numbers in the browser and in Node. Metres. A shape is made in the frame it stands in
   (m.at) and in the mood it is in (m.set). Pieces are gathered by group, part of town, kind and fineness, and painted on the points with a grey, so a
   whole street is a few dozen draws. Surfaces are laid on by the renderer in real metres, from the side they face, so there are no texture coordinates. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, t) => a + (b - a) * t;
export { sub, len, norm, cross, dot, mix };
export function dice(seed) { let s = seed | 0; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r.range = (a, b) => a + (b - a) * r(); r.pick = l => l[Math.floor(r() * l.length)]; return r; }

/* kinds that shine or are only a shape: one grey to a piece, because the brightness is the material's */
const NEAR0 = 1e-9, ONE = { room: 1 };
/* there is so little of these that the whole street's worth is one piece; and rails are iron, wire is a dark plain thing */
const JOIN = { paper: 1, plain: 1, tin: 1, pane: 1, glass: 1, cloth: 1, roof: 1, glow: 1, room: 1, rail: 1 }, SAME = { lit: 'far', wire: 'plain', felt: 'cloth', leather: 'cloth' }, PART = { roofs: 'mid', landing: 'east' };
/* how a grey of mine sits beside the others once rain, sky and bounced light have been at it. One place to put the street in tune */
const TUNE = { iron: 0.7, stone: 0.78, wood: 0.8, paint: 0.88, tin: 0.76, roof: 1.12, cloth: 0.85, plain: 0.85 };
export class Mesher {
  constructor() { this.parts = new Map(); this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.s = { kind: 'plain', tone: 0.4, chunk: 'mid', lod: 0, moves: '', group: 'street' }; this.r = dice(1947); }
  /* a frame to work in: moved to x y z, turned yaw degrees (0 looks south, +z), then tipped rx about its own x and rz about its own z */
  at(x, y, z, yaw, fn, rx = 0, rz = 0) {
    const M = this.M, a = yaw * Math.PI / 180, b = rx * Math.PI / 180, c = rz * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    /* Ry * Rx * Rz, columns are the frame's x, y, z */
    const X = [ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc], Y = [-ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc], Z = [sa * cb, -sb, ca * cb], d = v => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]], o = d([x, y, z]);
    const dx = d(X), dy = d(Y), dz = d(Z); this.M = [...dx, ...dy, ...dz, o[0] + M[9], o[1] + M[10], o[2] + M[11]]; fn(this); this.M = M; return this;
  }
  p(v) { const M = this.M; return [M[0] * v[0] + M[3] * v[1] + M[6] * v[2] + M[9], M[1] * v[0] + M[4] * v[1] + M[7] * v[2] + M[10], M[2] * v[0] + M[5] * v[1] + M[8] * v[2] + M[11]]; }
  d(v) { const M = this.M; return [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]]; }
  /* everything made inside fn has these: kind tone chunk lod moves group */
  set(o, fn) { const was = this.s; this.s = { ...was, ...o }; fn(this); this.s = was; return this; }
  /* one small thing, however many pieces it is made of: a word to the reader, and the place to hook a cheaper version */
  small(fn) { fn(this); return this; }
  part(o) { const s = this.s, was = o.kind || s.kind, kind = SAME[was] || was, chunk = s.moves ? s.chunk : JOIN[kind] ? 'all' : PART[s.chunk] || s.chunk, key = `${s.group}|${chunk}|${kind}|${s.lod}|${s.moves}|${ONE[kind] ? (o.tone ?? s.tone) : ''}`; let g = this.parts.get(key); if (!g) this.parts.set(key, g = { group: s.group, kind, chunk, lod: s.lod, moves: s.moves, P: [], N: [], T: [], I: [] }); return g; }
  /* the grey that is written down */
  grey(o) { const s = this.s, k = o.kind || s.kind, t = o.tone ?? s.tone, f = s.chunk === 'inside' ? 1 : TUNE[k] || 1; return k === 'lit' ? 0.3 + t * 0.5 : Array.isArray(t) ? t.map(v => v * f) : t * f; }
  /* four corners, anticlockwise as you look at it. o: kind, tone (one, or one for each corner), n (a normal for each corner) */
  quad(a, b, c, d, o = {}) {
    const g = this.part(o), P = [this.p(a), this.p(b), this.p(c), this.p(d)], fn = cross(sub(P[1], P[0]), sub(P[3], P[0])), f = norm(len(fn) > NEAR0 ? fn : cross(sub(P[2], P[1]), sub(P[3], P[1]))), t = this.grey(o), base = g.P.length / 3, tri = len(sub(P[2], P[3])) < 1e-6;
    for (let i = 0; i < (tri ? 3 : 4); i++) { const n = o.n ? norm(this.d(o.n[i])) : f; g.P.push(...P[i]); g.N.push(...n); g.T.push(Array.isArray(t) ? t[i] : t); }
    g.I.push(base, base + 1, base + 2); if (!tri) g.I.push(base, base + 2, base + 3);
  }
  /* a flat many-sided thing with a small chart or somebody else's plane; points anticlockwise */
  fan(pts, o = {}) { for (let i = 1; i + 1 < pts.length; i += 2) this.quad(pts[0], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1], o); }
  /* an upright box from (x0 y0 z0) to (x1 y1 z1). skip: letters of the sides nobody can see: w e d u n s (x- x+ y- y+ z- z+). turn: grain runs up it */
  box(x0, y0, z0, x1, y1, z1, o = {}) {
    const k = o.skip || '', q = (n, a, b, c, d) => { if (!k.includes(n)) this.quad(a, b, c, d, o); };
    q('s', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q('n', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); q('e', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q('w', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    q('u', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); q('d', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); return this;
  }
  /* centre of the underside and a size */
  block(x, y, z, w, h, d, o) { return this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o); }
  /* a beam from a to b, w wide and h high */
  beam(a, b, w, h, o = {}) { const v = sub(b, a), l = len(v), yaw = Math.atan2(v[0], v[2]) * 180 / Math.PI, pit = -Math.asin(v[1] / l) * 180 / Math.PI; return this.at(a[0], a[1], a[2], yaw, () => this.box(-w / 2, -h / 2, 0, w / 2, h / 2, l, { turn: false, ...o }), pit); }
  /* round and long: through points, r thick (or a thickness for each point), k sides */
  tube(pts, r, o = {}) {
    const k = o.k || 6, W = pts.map(q => this.p(q)), n = W.length, g = this.part(o), t = this.grey(o), base = g.P.length / 3, R = i => Array.isArray(r) ? r[i] : r;
    const T = W.map((q, i) => norm(sub(W[Math.min(n - 1, i + 1)], W[Math.max(0, i - 1)]))); let a = Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const A = []; for (let i = 0; i < n; i++) { a = norm(sub(a, T[i].map(v => v * dot(a, T[i])))); A.push([a, cross(T[i], a)]); }
    const dir = (i, j) => { const an = j / k * Math.PI * 2, c = Math.cos(an), s = Math.sin(an); return [0, 1, 2].map(e => A[i][0][e] * c + A[i][1][e] * s); };
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = dir(i, j); g.P.push(W[i][0] + q[0] * R(i), W[i][1] + q[1] * R(i), W[i][2] + q[2] * R(i)); g.N.push(...q); g.T.push(t); }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < k; j++) { const p = base + i * k + j, q = base + i * k + (j + 1) % k; g.I.push(p, q, q + k, p, q + k, p + k); }
    if (o.caps) for (const [i, sg] of [[0, -1], [n - 1, 1]]) { const b = g.P.length / 3; for (let j = 0; j < k; j++) { const q = dir(i, j); g.P.push(W[i][0] + q[0] * R(i), W[i][1] + q[1] * R(i), W[i][2] + q[2] * R(i)); g.N.push(...T[i].map(v => v * sg)); g.T.push(t); } for (let j = 1; j + 1 < k; j++) sg > 0 ? g.I.push(b, b + j, b + j + 1) : g.I.push(b, b + j + 1, b + j); }
    return this;
  }
  rod(a, b, r, o) { return this.tube([a, b], r, o); }
  /* turned on a lathe about y: profile [[r, y], ...] from the bottom up (from the top down, and it is the inside you see). Corners sharper than 40 degrees stay sharp */
  lathe(x, y, z, prof, o = {}) {
    const k = o.k || 10, g = this.part(o), t = this.grey(o), L = prof.length - 1, N = prof.slice(0, L).map(([r0, y0], i) => { const [r1, y1] = prof[i + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1; return [(y1 - y0) / l, (r0 - r1) / l]; }), join = (a, b) => a && b && a[0] * b[0] + a[1] * b[1] > 0.766 ? norm([a[0] + b[0], a[1] + b[1], 0]) : null;
    for (let i = 0; i < L; i++) { const b = g.P.length / 3, lo = join(N[i], N[i - 1]) || N[i], hi = join(N[i], N[i + 1]) || N[i]; for (const [[r, h], n] of [[prof[i], lo], [prof[i + 1], hi]]) for (let j = 0; j < k; j++) { const a = j / k * 6.28318531, s = Math.sin(a), c = Math.cos(a); g.P.push(...this.p([x + s * r, y + h, z + c * r])); g.N.push(...norm(this.d([s * n[0], n[1], c * n[0]]))); g.T.push(t); } for (let j = 0; j < k; j++) { const p = b + j, q = b + (j + 1) % k; if (prof[i][0] > 1e-3) g.I.push(p, q, q + k); if (prof[i + 1][0] > 1e-3) g.I.push(p, q + k, p + k); else if (prof[i][0] <= 1e-3) g.I.push(p, q, q + k); } }
    return this;
  }
  ball(x, y, z, r, o = {}) { const n = o.rings || 5, pr = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; pr.push([Math.max(1e-4, Math.sin(a) * r * (o.wide || 1)), -Math.cos(a) * r * (o.high || 1)]); } return this.lathe(x, y, z, pr, { k: o.k || 8, ...o }); }
  /* a sheet of corrugated iron. The ridges are the renderer's; it is a flat thing with an edge */
  sheet(a, u, v, o = {}) { const q = (s, t) => [0, 1, 2].map(e => a[e] + u[e] * s + v[e] * t); this.quad(q(0, 0), q(1, 0), q(1, 1), q(0, 1), { kind: 'tin', ...o }); return this; }
  /* a wire that hangs: sag metres at the middle */
  wire(a, b, sag, r = 0.008, o = {}) { const n = o.seg || 10, P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)]); } return this.tube(P, r, { kind: 'wire', tone: 0.05, k: 3, ...o }); }

  /* everything, as plain arrays */
  finish() {
    const parts = []; let hash = 2166136261, tris = 0; const eat = v => { hash = Math.imul(hash ^ Math.round(v * 1000), 16777619); };
    for (const g of this.parts.values()) { for (let i = 0; i < g.P.length; i += 7) eat(g.P[i]); eat(g.I.length); tris += g.I.length / 3; const C = new Float32Array(g.T.length * 3); for (let i = 0; i < g.T.length; i++) C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = g.T[i] ** 2; parts.push({ group: g.group, kind: g.kind, chunk: g.chunk, lod: g.lod, moves: g.moves, position: new Float32Array(g.P), normal: new Float32Array(g.N), color: C, tone: g.T[0], index: new Uint32Array(g.I) }); }
    return { parts, tris, hash: (hash >>> 0).toString(16) };
  }
}
