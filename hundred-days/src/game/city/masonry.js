/**
 * Building parts, in a local frame: the front stands at z = 0 and faces +z, y is up, x runs along it.
 *
 *   wall      a face with real openings: reveals, arched heads
 *   windowIn  frame, bars, pane with its room behind, trim, sill, shutters that close as the city declines
 *   roofs     gable, hip, mansard, dome; gutters, chimneys, dormers
 *   and trimmings: cornices, quoins, half-timbering, balconies, bays, shopfronts, awnings, hanging signs
 */
import { F, tint, until, from } from './kit.js';
import { L } from './surfaces.js';

const ARC = 8;
/** Points of an opening's head, left to right: flat, or an arc rising `rise`. */
function head(o) {
  const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, top = o.y + o.h, rise = o.rise || 0;
  if (!rise) return [[x0, top], [x1, top]];
  const out = []; for (let i = 0; i <= ARC; i++) { const a = Math.PI * (1 - i / ARC); out.push([o.x + Math.cos(a) * o.w / 2, top - rise + Math.sin(a) * rise]); }
  return out;
}

/**
 * Wall from (x0, y0) to (x1, y1) at depth z with openings { x (centre), y, w, h, rise, d (reveal depth) }.
 * reveal: finish of the opening's sides (defaults to the wall's).
 */
export function wall(k, x0, y0, x1, y1, holes = [], z = 0, reveal = null) {
  const fin = k.fin, c = k.rgb;
  const ys = [...new Set([y0, y1, ...holes.flatMap((o) => [o.y, o.y + o.h])])].filter((y) => y >= y0 - 1e-6 && y <= y1 + 1e-6).sort((a, b) => a - b);
  for (let j = 0; j < ys.length - 1; j++) {
    const lo = ys[j], hi = ys[j + 1], mid = (lo + hi) / 2; if (hi - lo < 1e-5) continue;
    let x = x0;
    const cut = holes.filter((o) => mid > o.y && mid < o.y + o.h).sort((a, b) => a.x - b.x);
    for (const o of [...cut, null]) { const e = o ? o.x - o.w / 2 : x1; if (e - x > 1e-4) k.quad([x, lo, z], [e, lo, z], [e, hi, z], [x, hi, z], [[x, lo], [e, lo], [e, hi], [x, hi]]); if (o) x = o.x + o.w / 2; }
  }
  for (const o of holes) {
    const hd = head(o), top = o.y + o.h, d = o.d ?? 0.18;
    if (o.rise) for (let i = 0; i < hd.length - 1; i++) { const [a, b] = hd[i], [e, g] = hd[i + 1]; k.quad([a, b, z], [e, g, z], [e, top, z], [a, top, z], [[a, b], [e, g], [e, top], [a, top]], [0, 0, 1]); }
    if (!d) continue;
    if (reveal) k.use(reveal);
    const xl = o.x - o.w / 2, xr = o.x + o.w / 2, sy = top - (o.rise || 0);
    k.with({ cast: false }, () => {
      k.quad([xl, o.y, z], [xl, o.y, z - d], [xl, sy, z - d], [xl, sy, z]); k.quad([xr, o.y, z - d], [xr, o.y, z], [xr, sy, z], [xr, sy, z - d]);
      if (o.y > 0.01) k.quad([xl, o.y, z], [xr, o.y, z], [xr, o.y, z - d], [xl, o.y, z - d]);
      for (let i = 0; i < hd.length - 1; i++) { const [a, b] = hd[i], [e, g] = hd[i + 1]; k.quad([a, b, z - d], [e, g, z - d], [e, g, z], [a, b, z]); }
    });
    k.fin = fin; k.rgb = c; k.use(fin); k.rgb = c;
  }
}

/** Filled opening head shape: a pane or a panel, uv 0..1 over the opening (cell: which quarter of a 2 x 2 picture). */
function fill(k, o, z, uv) {
  const hd = head(o), x0 = o.x - o.w / 2, U = (x) => uv[0] + ((x - x0) / o.w) * (uv[2] - uv[0]), V = (y) => uv[1] + ((y - o.y) / o.h) * (uv[3] - uv[1]);
  for (let i = 0; i < hd.length - 1; i++) { const [a, b] = hd[i], [e, g] = hd[i + 1]; k.quad([a, o.y, z], [e, o.y, z], [e, g, z], [a, b, z], [[U(a), V(o.y)], [U(e), V(o.y)], [U(e), V(g)], [U(a), V(b)]], [0, 0, 1]); }
}
/** A flat band following an opening's head and sides. */
function surround(k, o, w, z, d, bottom = 0) {
  const hd = head(o), xl = o.x - o.w / 2, xr = o.x + o.w / 2, sy = o.y + o.h - (o.rise || 0), y = o.y - bottom;
  if (!o.rise) {
    k.fbox(xl - w / 2, (y + sy) / 2, z + d / 2, w, sy - y, d, 0.012); k.fbox(xr + w / 2, (y + sy) / 2, z + d / 2, w, sy - y, d, 0.012);
    k.fbox(o.x, sy + w / 2, z + d / 2, o.w + w * 2.3, w, d + 0.015, 0.012); return;
  }
  k.box(xl - w / 2, (y + sy) / 2, z + d / 2, w, sy - y, d, 'lrf'); k.box(xr + w / 2, (y + sy) / 2, z + d / 2, w, sy - y, d, 'lrf');
  const outer = (i) => { const a = Math.PI * (1 - i / ARC); return [o.x + Math.cos(a) * (o.w / 2 + w), sy + Math.sin(a) * (o.rise + w)]; };
  for (let i = 0; i < ARC; i++) {
    const a = hd[i], b = hd[i + 1], A = outer(i), B = outer(i + 1);
    k.quad([a[0], a[1], z + d], [b[0], b[1], z + d], [B[0], B[1], z + d], [A[0], A[1], z + d], [[a[0], a[1]], [b[0], b[1]], [B[0], B[1]], [A[0], A[1]]], [0, 0, 1]);
    k.quad([A[0], A[1], z + d], [B[0], B[1], z + d], [B[0], B[1], z], [A[0], A[1], z]); k.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + d], [a[0], a[1], z + d]);
  }
}

/**
 * Fill an opening with a window. st: { frame, bars: [cols, rows], trim ('stone'|'wood'|'arch'|'none'), trimF,
 * sill, shutters, closes (decline 0..1 at which they are shut), flowers, boards (decline), shop, cell, lit (0..1) }
 */
export const windowIn = (k, o, st) => k.with({ cast: false }, () => windowParts(k, o, st));
function windowParts(k, o, st = {}) {
  if (k.lite) st = { ...st, bars: [Math.min(2, st.bars?.[0] || 2), Math.min(3, st.bars?.[1] || 2)], key: false };
  const d = o.d ?? 0.18, zp = (st.z || 0) - d + 0.012, z0 = st.z || 0, frame = tint(F.paint, st.frame || '#e6dcc8'), fw = st.fw || 0.055, r = k.rng;
  const cell = st.cell ?? r.int(0, 3), cu = (cell % 2) * 0.5, cv = (1 - (cell >> 1)) * 0.5, e = 0.006;
  k.with({ lit: st.lit === 0 ? 0 : Math.round(255 * (st.lit ?? (r.next() < 0.72 ? r.range(0.65, 1) : 0.12))), cast: false }, () => { k.use(st.shop ? F.shop : F.pane); fill(k, o, zp, [cu + e, cv + e, cu + 0.5 - e, cv + 0.5 - e]); });
  k.with({ cast: false }, () => {
    k.use(frame);
    const xl = o.x - o.w / 2, sy = o.y + o.h - (o.rise || 0), zf = zp + 0.03, D = 0.06;
    k.box(xl + fw / 2, (o.y + sy) / 2, zf, fw, sy - o.y, D, 'rf'); k.box(xl + o.w - fw / 2, (o.y + sy) / 2, zf, fw, sy - o.y, D, 'lf'); k.box(o.x, o.y + fw / 2, zf, o.w, fw, D, 'tf');
    if (o.rise) { const h1 = head(o), h2 = head({ ...o, w: o.w - fw * 2, h: o.h - fw, rise: o.rise - fw }); for (let i = 0; i < ARC; i++) k.quad([h2[i][0], h2[i][1], zf + D / 2], [h2[i + 1][0], h2[i + 1][1], zf + D / 2], [h1[i + 1][0], h1[i + 1][1], zf + D / 2], [h1[i][0], h1[i][1], zf + D / 2]); } else k.box(o.x, o.y + o.h - fw / 2, zf, o.w, fw, D, 'bf');
    const [nc, nr] = st.bars || [2, 3];
    const topAt = (x) => (o.rise ? sy + o.rise * Math.sqrt(Math.max(0, 1 - ((x - o.x) / (o.w / 2)) ** 2)) : o.y + o.h);
    for (let i = 1; i < nc; i++) { const x = xl + (o.w * i) / nc, t = topAt(x); k.box(x, (o.y + t) / 2, zf - 0.008, i * 2 === nc ? 0.045 : 0.026, t - o.y, 0.035, 'lrf'); }
    for (let j = 1; j < nr; j++) { const y = o.y + ((sy - o.y + (o.rise ? 0.001 : 0)) * j) / (o.rise ? nr - 0.001 : nr); if (y < sy + 0.01) k.box(o.x, y, zf - 0.008, o.w, st.sash && j * 2 === nr ? 0.05 : 0.026, 0.035, 'btf'); }
    if (o.rise && nr > 1) k.box(o.x, sy, zf - 0.004, o.w, 0.04, 0.04, 'btf');
  });
  const trim = st.trim ?? 'stone', tf = st.trimF || F.trim;
  if (trim === 'stone') { k.use(tf); k.with({ cast: false }, () => surround(k, o, st.tw || 0.13, z0, 0.045)); if (st.key !== false && !o.rise) k.extrude([[o.x - 0.07, o.y + o.h - 0.02], [o.x + 0.07, o.y + o.h - 0.02], [o.x + 0.11, o.y + o.h + 0.2], [o.x - 0.11, o.y + o.h + 0.2]], z0, z0 + 0.09, { back: false }); if (o.rise) k.extrude([[o.x - 0.07, o.y + o.h - 0.03], [o.x + 0.07, o.y + o.h - 0.03], [o.x + 0.1, o.y + o.h + 0.22], [o.x - 0.1, o.y + o.h + 0.22]], z0, z0 + 0.09, { back: false }); }
  if (trim === 'wood') { k.use(tf); k.with({ cast: false }, () => surround(k, o, st.tw || 0.09, z0, 0.04)); }
  if (st.hood) { k.use(tf); k.mould([[z0, o.y + o.h + 0.36], [z0 + 0.2, o.y + o.h + 0.3], [z0 + 0.2, o.y + o.h + 0.25], [z0 + 0.09, o.y + o.h + 0.17], [z0, o.y + o.h + 0.16]], o.x - o.w / 2 - 0.24, o.x + o.w / 2 + 0.24); }
  if (st.sill !== false) { k.use(tf); k.fbox(o.x, o.y - 0.045, z0 + 0.03, o.w + 0.3, 0.09, 0.22, 0.015); }
  if (st.shutters) {
    const hh = o.h - (o.rise || 0), w = o.w / 2, t = st.closes ?? 0.3 + r.next() * 0.65, sf = tint(F.plank, st.shutters, { r: 0.6 });
    const leaf = (x) => { k.use(sf); k.fbox(x, o.y + hh / 2, 0, w - 0.02, hh, 0.045, 0.008); k.with({ cast: false }, () => { for (const y of [0.16, 0.5, 0.84]) k.box(x, o.y + hh * y, 0.03, w - 0.05, 0.075, 0.025, 'tf'); }); };
    k.with({ life: until(t) }, () => { for (const s of [-1, 1]) k.at(o.x + s * (o.w / 2 + (trim === 'none' ? 0.02 : 0.1)), 0, z0 + 0.085, s * (0.06 + r.next() * 0.1), () => leaf(s * w / 2)); });
    k.with({ life: from(t) }, () => k.at(o.x, 0, z0 + 0.03, 0, () => { leaf(-w / 2); leaf(w / 2); }));
  }
  if (st.boards) k.with({ life: from(st.boards) }, () => { k.use(F.plank, '#94704c'); for (let i = 0; i < 4; i++) k.at(o.x, o.y + o.h * (0.14 + i * 0.24), z0 + 0.05 + (i % 2) * 0.012, 0, () => k.rbox(0, 0, 0, o.w + 0.34, 0.17, 0.028, 0.006, true), 0, r.range(-0.11, 0.11)); });
  if (st.flowers) flowerBox(k, o.x, o.y - 0.02, z0 + 0.2, o.w + 0.1, st.flowers);
}

/** Planted trough; the plants wither as the city runs down. */
export function flowerBox(k, x, y, z, w, col) {
  k.use(tint(F.wood, '#5e4531')); k.at(x, y, z, 0, () => k.extrude([[-w / 2 + 0.03, 0], [w / 2 - 0.03, 0], [w / 2, 0.19], [-w / 2, 0.19]], -0.09, 0.09)); k.use(F.soil); k.with({ cast: false }, () => k.box(x, y + 0.165, z, w - 0.05, 0.01, 0.15, 't'));
  k.leaves?.trough(k.world(x, y + 0.2, z), Math.atan2(k.m.elements[8], k.m.elements[10]), w, col);
}

export function quoins(k, x, y0, y1, side, fin = F.trim) { // side: +1 wraps the right corner, -1 the left
  k.use(fin); const n = Math.round((y1 - y0) / 0.42), h = (y1 - y0) / n;
  k.with({ cast: false }, () => { for (let i = 0; i < n; i++) { const w = i % 2 ? 0.3 : 0.48, d = i % 2 ? 0.48 : 0.3; k.fbox(x - side * (w / 2 - 0.035), y0 + (i + 0.5) * h, 0.035 - d / 2, w, h - 0.025, d, 0.018); } });
}
export const CORNICE = [[0, 0.42], [0.42, 0.4], [0.42, 0.31], [0.34, 0.27], [0.3, 0.17], [0.16, 0.13], [0.12, 0.02], [0, 0]];
export const COURSE = [[0, 0.17], [0.09, 0.15], [0.09, 0.07], [0.04, 0.02], [0, 0]];
export const PLINTH = [[0, 0.62], [0.08, 0.55], [0.1, 0.5], [0.1, 0]];
export const run = (k, prof, y, x0, x1, fin = F.trim, z = 0, s = 1) => { k.use(fin); k.mould(prof.map(([a, b]) => [a * s + z, b * s + y]), x0, x1); };
/** Blocks under a cornice. */
export function dentils(k, y, x0, x1, step, z = 0, fin = F.trim, w = 0.12, h = 0.16, d = 0.2) { k.use(fin); const n = Math.round((x1 - x0) / step); k.with({ cast: false }, () => { for (let i = 0; i <= n; i++) k.box(x0 + ((x1 - x0) * i) / n, y, z + d / 2, w, h, d, 'lrbf'); }); }

/** Dressing of the doorway itself (the door hangs in it): lit hall, frame, step. The doorway is 1.1 x 2.35. */
export function doorway(k, { frame = F.darkwood, step = F.slab, hall = '#8a6a4c', depth = 1.6, fan = false } = {}) {
  k.with({ cast: false }, () => {
    const y1 = 2.35;
    k.use(tint(F.plaster, hall)); k.quad([-0.55, 0, 0], [-0.55, 0, -depth], [-0.55, y1, -depth], [-0.55, y1, 0]); k.quad([0.55, 0, -depth], [0.55, 0, 0], [0.55, y1, 0], [0.55, y1, -depth]); k.quad([-0.55, y1, -depth], [0.55, y1, -depth], [0.55, y1, 0], [-0.55, y1, 0]);
    k.quad([-0.55, 0, -depth], [0.55, 0, -depth], [0.55, y1, -depth], [-0.55, y1, -depth]);
    k.use(F.plank, '#5b4231'); k.quad([-0.55, 0.012, 0.05], [0.55, 0.012, 0.05], [0.55, 0.012, -depth], [-0.55, 0.012, -depth]);
    k.use(F.wood, '#6b4a30'); k.box(0, 1.55, -depth + 0.03, 0.8, 0.06, 0.05, 'tbf'); k.use(F.brass); for (const x of [-0.28, 0, 0.28]) k.ball(x, 1.53, -depth + 0.09, 0.022, 6); k.use(F.cloth, '#6b4f63'); k.box(-0.28, 1.2, -depth + 0.1, 0.2, 0.62, 0.07, 'lrf'); k.use(F.pane); k.with({ lit: 180 }, () => k.card(0.2, 1.88, -depth + 0.02, 0.34, 0.3, [0.05, 0.05, 0.4, 0.4]));
  });
  k.use(frame); for (const s of [-1, 1]) k.rbox(s * 0.63, 1.24, 0.03, 0.16, 2.48, 0.16, 0.02); k.rbox(0, 2.45, 0.03, 1.42, 0.2, 0.18, 0.02, true);
  k.use(step); k.rbox(0, 0.05, 0.22, 1.56, 0.1, 0.52, 0.025); k.use(F.cloth, '#5b4a39'); k.with({ cast: false }, () => k.box(0, 0.106, 0.24, 0.8, 0.014, 0.34, 'lrtf'));
  if (fan) k.use(F.iron);
}
/** Pilastered door surround with a flat or triangular head. */
export function doorcase(k, { fin = F.trim, pediment = true, y = 2.62, w = 0.96 } = {}) {
  k.use(fin);
  for (const s of [-1, 1]) { k.rbox(s * w, 0.22, 0.09, 0.34, 0.44, 0.2, 0.02); k.rbox(s * w, y / 2 + 0.2, 0.07, 0.25, y - 0.42, 0.14, 0.02); k.rbox(s * w, y - 0.02, 0.09, 0.33, 0.14, 0.2, 0.02, true); }
  k.rbox(0, y + 0.15, 0.08, w * 2 + 0.36, 0.22, 0.18, 0.015, true); k.mould([[0, y + 0.42], [0.36, y + 0.4], [0.36, y + 0.33], [0.2, y + 0.26], [0, y + 0.25]], -w - 0.32, w + 0.32);
  if (pediment) { const X = w + 0.34; k.extrude([[-X, y + 0.4], [X, y + 0.4], [0, y + 0.98]], 0, 0.14, { back: false }); for (const s of [-1, 1]) k.at(s * X / 2, y + 0.72, 0.16, 0, () => k.rbox(0, 0, 0, Math.hypot(X, 0.58) + 0.12, 0.1, 0.36, 0.015, true), 0, -s * Math.atan2(0.58, X)); }
}

/* ---------------------------------------------------------------- roofs */

const slope = (k, a, b, c, d) => { // a, b along the eave; c, d along the ridge
  const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map((x) => x / w), up = (p) => { const q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], u = q[0] * U[0] + q[1] * U[1] + q[2] * U[2]; return [u, Math.sqrt(Math.max(0, q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - u * u))]; };
  k.quad(a, b, c, d, [a, b, c, d].map(up));
};
/** Ridge along x: eaves to the street. The body spans x -W/2..W/2, z 0..-D, top at y. */
export function gableX(k, W, D, y, h, fin, { over = 0.3, side = 0.16, ridge = F.lead, walls = null } = {}) {
  const X = W / 2 + side, t = 0.12, e = h * (over / (D / 2)), ye = y - e, zf = over, zb = -D - over, zr = -D / 2, yr = y + h;
  k.use(fin); slope(k, [-X, ye + t, zf], [X, ye + t, zf], [X, yr + t, zr], [-X, yr + t, zr]); slope(k, [X, ye + t, zb], [-X, ye + t, zb], [-X, yr + t, zr], [X, yr + t, zr]);
  k.use(F.darkwood); k.with({ cast: false }, () => { k.quad([-X, ye, zf], [-X, y + 0.02, 0], [X, y + 0.02, 0], [X, ye, zf]); k.quad([-X, ye, zf], [X, ye, zf], [X, ye + t, zf], [-X, ye + t, zf]); });
  for (const s of [-1, 1]) { // verges
    const a = [s * X, ye, zf], b = [s * X, ye, zb], c = [s * X, yr, zr], T = (p) => [p[0], p[1] + t, p[2]];
    if (s > 0) { k.quad(a, c, T(c), T(a)); k.quad(c, b, T(b), T(c)); } else { k.quad(c, a, T(a), T(c)); k.quad(b, c, T(c), T(b)); }
  }
  if (walls) { k.use(walls); for (const s of [-1, 1]) { const x = s * W / 2, p = [[x, y, 0], [x, y, -D], [x, yr, zr]]; k.tri3(...(s > 0 ? p : [p[1], p[0], p[2]])); } }
  k.use(ridge); k.at(0, yr + t + 0.01, zr, 0, () => k.lathe([[0.08, -X], [0.08, X]], 8), 0, Math.PI / 2);
}
/** Ridge along z: a gable to the street. */
export function gableZ(k, W, D, y, h, fin, { over = 0.35, front = 0.3, wallF = null, hole = null, t = 0.13 } = {}) {
  const X = W / 2 + over, e = h * (over / (W / 2)), ye = y - e, yr = y + h, z0 = front, z1 = -D - 0.1;
  k.use(fin); slope(k, [X, ye + t, z0], [X, ye + t, z1], [0, yr + t, z1], [0, yr + t, z0]); slope(k, [-X, ye + t, z1], [-X, ye + t, z0], [0, yr + t, z0], [0, yr + t, z1]);
  k.use(F.darkwood); for (const s of [-1, 1]) { const a = [s * X, ye, z0], c = [0, yr, z0]; if (s > 0) k.quad(a, [a[0], a[1] + t, z0], [0, yr + t, z0], c, null, [0, 0, 1]); else k.quad(a, c, [0, yr + t, z0], [a[0], a[1] + t, z0], null, [0, 0, 1]); if (s > 0) k.quad(a, c, [0, yr, z1], [a[0], a[1], z1]); else k.quad(c, a, [a[0], a[1], z1], [0, yr, z1]); }
  if (wallF) { k.use(wallF); gableWall(k, W, y, h, hole); k.tri3([W / 2, y, -D], [-W / 2, y, -D], [0, yr, -D]); }
  k.use(F.lead); k.at(0, yr + t, (z0 + z1) / 2, 0, () => k.lathe([[0.08, -(z0 - z1) / 2], [0.08, (z0 - z1) / 2]], 8), Math.PI / 2);
}
/** Triangle of wall under a gable, with an optional opening. */
export function gableWall(k, W, y, h, hole = null, z = 0) {
  const half = (yy) => (W / 2) * (1 - (yy - y) / h);
  if (!hole) { k.tri3([-W / 2, y, z], [W / 2, y, z], [0, y + h, z]); return; }
  const Q = (a, b, c, d) => k.quad([...a, z], [...b, z], [...c, z], [...d, z], [a, b, c, d], [0, 0, 1]), y0 = hole.y, y1 = hole.y + hole.h, w = hole.w / 2;
  Q([-W / 2, y], [W / 2, y], [half(y0), y0], [-half(y0), y0]); Q([-half(y0), y0], [-w, y0], [-w, y1], [-half(y1), y1]); Q([w, y0], [half(y0), y0], [half(y1), y1], [w, y1]);
  k.tri3([-half(y1), y1, z], [half(y1), y1, z], [0, y + h, z]); wall(k, -w, y0, w, y1, [hole], z);
}
export function hip(k, W, D, y, h, fin, { over = 0.35, flat = 0 } = {}) {
  const X = W / 2 + over, z0 = over, z1 = -D - over, e = 0.1, t = 0.12, ix = flat || Math.max(0.01, W / 2 - D / 2 + 0.6), zr0 = -D / 2 + (flat ? flat * 0.9 : 0.01), zr1 = -D / 2 - (flat ? flat * 0.9 : 0.01), yr = y + h, ye = y - e;
  const A = [-X, ye + t, z0], B = [X, ye + t, z0], C = [X, ye + t, z1], Dd = [-X, ye + t, z1], a = [-ix, yr, zr0], b = [ix, yr, zr0], c = [ix, yr, zr1], d = [-ix, yr, zr1];
  k.use(fin); slope(k, A, B, b, a); slope(k, B, C, c, b); slope(k, C, Dd, d, c); slope(k, Dd, A, a, d);
  k.use(F.darkwood); k.box(0, ye + t / 2, (z0 + z1) / 2, X * 2, t, z0 - z1, 'lrbfk');
  k.use(F.lead); for (const [p, q] of [[A, a], [B, b], [C, c], [Dd, d]]) k.tube([p, q], 0.07, 6); if (!flat) k.tube([a, b], 0.08, 6); else k.quad(a, b, c, d);
}
/** Steep lower slope, shallow top; dormers sit in the steep part. */
export function mansard(k, W, D, y, h1, inset, h2, fin, topF = F.lead) {
  const X = W / 2 + 0.05, Z0 = 0.05, Z1 = -D, xi = X - inset, y1 = y + h1;
  k.use(fin); slope(k, [-X, y, Z0], [X, y, Z0], [xi, y1, Z0 - inset], [-xi, y1, Z0 - inset]); slope(k, [X, y, Z0], [X, y, Z1], [xi, y1, Z1 + inset], [xi, y1, Z0 - inset]); slope(k, [-X, y, Z1], [-X, y, Z0], [-xi, y1, Z0 - inset], [-xi, y1, Z1 + inset]); slope(k, [X, y, Z1], [-X, y, Z1], [-xi, y1, Z1 + inset], [xi, y1, Z1 + inset]);
  k.use(topF); const c = [0, y1 + h2, (Z0 + Z1) / 2], q = [[-xi - 0.08, y1, Z0 - inset + 0.08], [xi + 0.08, y1, Z0 - inset + 0.08], [xi + 0.08, y1, Z1 + inset - 0.08], [-xi - 0.08, y1, Z1 + inset - 0.08]];
  for (let i = 0; i < 4; i++) k.tri3(q[i], q[(i + 1) % 4], c); for (let i = 0; i < 4; i++) k.tube([q[i], q[(i + 1) % 4]], 0.07, 6);
}
export function dormer(k, x, y, z, { w = 1, h = 1.15, wallF = F.plaster, roofF = F.slate, st = {}, depth = 1.5, arch = false } = {}) {
  k.at(x, y, z, 0, () => {
    const o = { x: 0, y: 0.18, w: w * 0.7, h: h * 0.8, d: 0.1, rise: arch ? w * 0.35 : 0 };
    k.use(wallF); wall(k, -w / 2, 0, w / 2, h, [o]); k.box(0, h / 2, -depth / 2, w, h, depth, 'lr'); windowIn(k, o, { trim: 'none', sill: false, bars: [2, 2], ...st });
    if (arch) { k.use(roofF); const R = w / 2 + 0.12; let p = null; for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8), q = [Math.cos(a) * R, h - 0.02 + Math.sin(a) * R * 0.75]; if (p) k.quad([p[0], p[1], 0.14], [p[0], p[1], -depth], [q[0], q[1], -depth], [q[0], q[1], 0.14]); p = q; } k.use(wallF); for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 8), b = Math.PI * ((i + 1) / 8); k.tri3([0, h - 0.02, 0.02], [Math.cos(a) * R, h - 0.02 + Math.sin(a) * R * 0.75, 0.02], [Math.cos(b) * R, h - 0.02 + Math.sin(b) * R * 0.75, 0.02]); } } else gableZ(k, w, depth, h, w * 0.46, roofF, { over: 0.13, front: 0.16, wallF });
  });
}
export function chimney(k, x, y, z, h, { w = 0.66, d = 0.52, pots = 2, fin = F.brick, smoke = true } = {}) {
  k.use(fin); k.box(x, y + h / 2, z, w, h, d, 'lrfk'); k.use(F.slab); k.rbox(x, y + h * 0.72, z, w + 0.1, 0.08, d + 0.1, 0.015, true); k.rbox(x, y + h + 0.05, z, w + 0.18, 0.13, d + 0.18, 0.02, true);
  for (let i = 0; i < pots; i++) { const px = x + (pots > 1 ? (i / (pots - 1) - 0.5) * (w - 0.26) : 0); k.use(tint(F.paint, '#a5583e', { r: 0.85 })); k.at(px, y + h + 0.1, z, 0, () => k.lathe([[0.12, 0], [0.095, 0.3], [0.13, 0.36], [0.13, 0.42], [0.08, 0.42], [0.08, 0.3]], 9)); }
  if (smoke) k.smokes?.push(k.world(x, y + h + 0.6, z));
}
export function gutter(k, W, y, z = 0.42, { side = 1, down = true, fin = F.lead } = {}) {
  k.use(fin); k.with({ cast: false }, () => { k.at(0, y, z, 0, () => k.lathe([[0.075, -W / 2], [0.075, W / 2]], 8), 0, Math.PI / 2); if (down) { const x = side * (W / 2 - 0.16); k.tube([[x, y, z], [x, y - 0.22, z - 0.02], [x, y - 0.42, 0.1], [x, y - 0.7, 0.09], [x, 0.3, 0.09], [x, 0.14, 0.2]], 0.05, 7); for (let h = 0.9; h < y - 1; h += 2) k.box(x, h, 0.07, 0.16, 0.045, 0.14, 'lrtbf'); } });
}

/* ---------------------------------------------------------------- trimmings */

export function beam(k, x0, y0, x1, y1, w = 0.17, z = 0.02, d = 0.07) { const l = Math.hypot(x1 - x0, y1 - y0); k.at((x0 + x1) / 2, (y0 + y1) / 2, z, 0, () => k.fbox(0, 0, 0, l, w, d, 0.014), 0, Math.atan2(y1 - y0, x1 - x0)); }
/** Timber frame over a panel: posts at xs, rails at top and bottom, braces in the given bays ('/', '\\', 'x', 'k'). */
export function timbers(k, xs, y0, y1, braces = [], fin = F.timber, z = 0.02) {
  k.use(fin); const X0 = xs[0], X1 = xs.at(-1);
  k.with({ cast: false }, () => {
    for (const y of [y0 + 0.09, y1 - 0.09]) beam(k, X0 - 0.09, y, X1 + 0.09, y, 0.18, z + 0.012);
    for (const x of xs) beam(k, x, y0, x, y1, 0.16, z);
    braces.forEach((b, i) => { const a = xs[i] + 0.06, c = xs[i + 1] - 0.06, lo = y0 + 0.15, hi = y1 - 0.15; if (b === '/' || b === 'x') beam(k, a, lo, c, hi, 0.13, z - 0.012); if (b === '\\' || b === 'x') beam(k, a, hi, c, lo, 0.13, z - 0.006); if (b === '-') beam(k, a, (lo + hi) / 2, c, (lo + hi) / 2, 0.13, z - 0.01); });
  });
}
export function corbels(k, y, xs, d = 0.4, fin = F.darkwood) { k.use(fin); for (const x of xs) k.at(x, y, 0, Math.PI / 2, () => k.extrude([[0, 0], [0, -0.42], [-d * 0.35, -0.3], [-d * 0.8, -0.12], [-d, 0]], -0.07, 0.07)); }

/** Railed balcony. */
export function balcony(k, x, y, w, d = 0.75, { fin = F.iron, slabF = F.slab, flowers = null } = {}) {
  k.use(slabF); k.rbox(x, y - 0.07, d / 2, w, 0.14, d, 0.02, true); corbels(k, y - 0.13, [x - w / 2 + 0.22, x + w / 2 - 0.22], d * 0.8, slabF);
  k.use(fin); const top = y + 0.88, bars = (x0, z0, x1, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.16)); k.tube([[x0, top, z0], [x1, top, z1]], 0.028, 6); k.tube([[x0, y + 0.1, z0], [x1, y + 0.1, z1]], 0.018, 4); k.with({ cast: false }, () => { for (let i = 0; i <= n; i++) { const t = i / n, X = x0 + (x1 - x0) * t, Z = z0 + (z1 - z0) * t; k.box(X, y + 0.46, Z, 0.022, 0.8, 0.022, 'lrfk'); if (i % 2) k.at(X, y + 0.5, Z, x0 === x1 ? Math.PI / 2 : 0, () => k.ring(0.052, 0.011, 8, 4)); } }); };
  const X = w / 2 - 0.06, Z = d - 0.06; bars(x - X, Z, x + X, Z); bars(x - X, 0.03, x - X, Z); bars(x + X, Z, x + X, 0.03);
  for (const s of [-1, 1]) k.ball(x + s * X, top + 0.05, Z, 0.055, 8);
  if (flowers) flowerBox(k, x, y + 0.55, d + 0.06, w * 0.55, flowers);
}

/** Striped cloth awning on iron arms: front drop scalloped. */
export function awning(k, x, y, w, d, colors, { drop = 0.55, life = 0, stripes = 0, arms = true } = {}) {
  const n = stripes || Math.round(w / 0.3), sag = 5;
  k.with({ life, sway: 0 }, () => {
    const at = (t) => [y - drop * t - Math.sin(t * Math.PI) * 0.05, d * t + 0.05];
    for (let i = 0; i < n; i++) {
      k.use(F.cloth, colors[i % 2]); const x0 = x - w / 2 + (w * i) / n, x1 = x0 + w / n;
      for (let j = 0; j < sag; j++) { const [ya, za] = at(j / sag), [yb, zb] = at((j + 1) / sag); k.quad([x0, yb, zb], [x1, yb, zb], [x1, ya, za], [x0, ya, za]); k.with({ cast: false }, () => k.quad([x1, yb - 0.012, zb], [x0, yb - 0.012, zb], [x0, ya - 0.012, za], [x1, ya - 0.012, za])); }
      const [yf, zf] = at(1); k.with({ sway: 14 }, () => { const p = []; for (let j = 0; j <= 6; j++) { const a = Math.PI * (j / 6); p.push([x0 + ((1 - Math.cos(a)) / 2) * (w / n), yf - 0.14 - Math.sin(a) * 0.09]); } for (let j = 0; j < 6; j++) { k.quad([p[j][0], p[j][1], zf], [p[j + 1][0], p[j + 1][1], zf], [p[j + 1][0], yf, zf], [p[j][0], yf, zf]); k.quad([p[j + 1][0], p[j + 1][1], zf - 0.01], [p[j][0], p[j][1], zf - 0.01], [p[j][0], yf, zf - 0.01], [p[j + 1][0], yf, zf - 0.01]); } });
    }
    k.use(F.iron); if (arms) for (const s of [-1, 1]) { const X = x + s * (w / 2 - 0.05), [yf, zf] = at(1); k.tube([[X, yf + 0.01, zf - 0.03], [X, y - drop - 0.12, 0.02]], 0.017, 5); } k.tube([[x - w / 2, at(1)[0] + 0.01, at(1)[1] - 0.02], [x + w / 2, at(1)[0] + 0.01, at(1)[1] - 0.02]], 0.02, 5);
  });
}

/** Lettered board over a shop; row picks the text. */
export function signBoard(k, x, y, z, w, row, h = 0.56, life = 0) {
  k.with({ life }, () => { k.use(F.darkwood); k.rbox(x, y, z, w + 0.14, h + 0.14, 0.1, 0.025, true); k.use(F.sign); k.with({ cast: false }, () => k.card(x, y, z + 0.054, w, h, [0.002, 1 - (row + 0.985) / 8, 0.998, 1 - (row + 0.015) / 8])); });
}
/** Iron arm out from the wall for something to hang from; returns the hook in local coordinates. */
export function bracket(k, x, y, reach = 0.9, fin = F.iron) {
  k.use(fin); k.rbox(x, y - 0.12, 0.02, 0.1, 0.5, 0.04, 0.01, true); k.tube([[x, y, 0.02], [x, y, reach]], 0.022, 6); k.ball(x, y, reach + 0.02, 0.04, 8);
  k.with({ cast: false }, () => { k.tube([[x, y - 0.3, 0.03], [x, y - 0.26, reach * 0.35], [x, y - 0.12, reach * 0.6], [x, y - 0.01, reach * 0.78]], 0.014, 5, { smooth: 3 }); k.at(x, y - 0.13, reach * 0.26, Math.PI / 2, () => k.ring(0.075, 0.012, 14, 5)); });
  return [x, y - 0.03, reach - 0.06];
}
/** Glass lantern on a wall arm or roof; glow slot is the building's. */
export function lantern(k, x, y, z, s = 1, { col = '#ffd9a0', fin = F.iron, lit = 255 } = {}) {
  k.at(x, y, z, 0, () => {
    k.use(fin); k.lathe([[0.02, 0.52], [0.02, 0.4], [0.17, 0.3], [0.17, 0.27], [0, 0.27]].reverse().map(([a, b]) => [a, b]), 6); k.lathe([[0, -0.03], [0.09, -0.03], [0.11, 0.0], [0, 0.0]], 6); k.with({ cast: false }, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.tube([[Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1], [Math.cos(a) * 0.145, 0.28, Math.sin(a) * 0.145]], 0.01, 4); }
      k.use(tint(F.paint, col, { r: 0.3 })); k.with({ lit }, () => k.lathe([[0.088, 0.005], [0.132, 0.275]], 6)); });
  }, 0, 0, s);
}
/** Climbing leaves over a rectangle of wall. */
export function ivy(k, x0, y0, x1, y1, n, kind = 'ivy', z = 0) { k.leaves?.climb((x, y, dz) => k.world(x, y, z + dz), k.world(0, 0, 1).sub(k.world(0, 0, 0)), x0, y0, x1, y1, n, kind); }
export { surround, fill, head, slope, L };
