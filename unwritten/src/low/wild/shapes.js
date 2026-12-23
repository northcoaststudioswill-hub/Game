// Shapes for the Low Country's growth and lives. Each is one geometry (position, normal, aSed; several of the
// atlas's rows in one, see mats.js), instanced. Local: y up from the ground, +z the way it goes.

import * as THREE from 'three';
import { TAU, lerp, makeRng, smoothstep } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { sweep } from '../../world/sedgen.js';
import { rowed } from './mats.js';

export { mergeSed };

/** The middle of the nth thick bed of a colour in a row of the atlas (for a part that is all one colour). */
export function bed(strata, row, color, n = 0) {
  const B = strata.columns[row].beds.filter((b) => b.color === color).sort((a, b) => b.t - a.t), b = B[n % Math.max(1, B.length)];
  return b ? strata.columns[row].y0 + (b.a + b.b) / 2 : 0;
}
/** A three.js geometry as sediment: coord(x, y, z) -> layer height in `row`; shade(x, y, z) -> 0..1. */
export function part(g, row, coord, shade = 0.85, m = null) {
  if (m) g.applyMatrix4(m);
  if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); }
  const p = g.attributes.position, n = p.count, sed = new Float32Array(n * 3), f = typeof coord === 'function', s = typeof shade === 'function';
  for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); sed[i * 3] = rowed(row, f ? coord(x, y, z) : coord); sed[i * 3 + 1] = s ? shade(x, y, z) : shade; sed[i * 3 + 2] = row === ROW.WOOD ? BLEACH : 0; }
  g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3)); g.deleteAttribute('uv'); return g;
}
const M = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
/** Moves an already stratified geometry (sedgen's) into row coordinates. */
const inRow = (g, row) => { const a = g.attributes.aSed; for (let i = 0; i < a.count; i++) { a.setX(i, rowed(row, a.getX(i))); a.setZ(i, row === ROW.WOOD ? BLEACH : 0); } return g; };
const BLEACH = 0.34;                                         // how far the sun has got into the drays' and the boards' wood
function tube(strata, row, path, r, nu, nv, coord, ref = new THREE.Vector3(1, 0, 0)) {
  return inRow(sweep(strata, { row, nu, nv, path, radius: typeof r === 'function' ? r : () => r, ref, amp: 0, erosion: 0, coord }), row);
}

// ---------------------------------------------------------------- growth
/** Blades out of a loose root, each a folded strip of three triangles, straw-coloured (`beds`: layer heights in the
 *  stone row, worked out once the strata are known: tintGrowth). z of aSed: how much it sways. */
function blades(P, S, I, r, n, L0, L1, lean0, lean1, w, root) {
  for (let b = 0; b < n; b++) {
    const a = b / n * TAU + r() * 1.3, L = lerp(L0, L1, r()), ln = lerp(lean0, lean1, r()), ca = Math.cos(a), sa = Math.sin(a), hw = w * (0.8 + r() * 0.4), o = P.length / 3, ra = r() * TAU, rr = root * Math.sqrt(r()), rx = Math.cos(ra) * rr, rz = Math.sin(ra) * rr, c = 3 + (b % 3);
    for (const t of [0, 0.55, 1]) {
      const out = L * ln * t * t, up = L * t * (1 - 0.32 * ln * t), k = hw * (t ? 0.8 : 1);
      if (t === 1) { P.push(rx + ca * out, up, rz + sa * out); S.push(rowed(ROW.STONE, c), 1.0, 1); continue; }
      P.push(rx + ca * out - sa * k, up, rz + sa * out + ca * k, rx + ca * out + sa * k, up, rz + sa * out - ca * k);
      for (let q = 0; q < 2; q++) S.push(rowed(ROW.STONE, c), 0.4 + 0.6 * t, t * t);
    }
    I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
}
const raw = (P, S, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const x = n.getX(i) * 0.45, z = n.getZ(i) * 0.45, y = 0.85, l = Math.hypot(x, y, z); n.setXYZ(i, x / l, y / l, z / l); } return g; };

/** Dry grass: a loose tussock (30 triangles). */
export function grassGeo() { const P = [], S = [], I = [], r = makeRng(61); blades(P, S, I, r, 10, 0.5, 1.0, 0.12, 0.75, 0.0135, 0.2); return raw(P, S, I); }
/** Seed-heads: three bare stalks, each with a head of overlapping scales, standing over the grass. */
export function headGeo() {
  const P = [], S = [], I = [], r = makeRng(62);
  for (let b = 0; b < 3; b++) {
    const a = b * 2.2 + r(), H = 0.85 + r() * 0.45, ln = 0.12 + r() * 0.16, ca = Math.cos(a), sa = Math.sin(a), at = (t) => [ca * (0.03 + ln * t * t), H * t, sa * (0.03 + ln * t * t)], o = P.length / 3, w = 0.007;
    for (const t of [0, 0.6, 0.86]) { const [x, y, z] = at(t); P.push(x - sa * w, y, z + ca * w, x + sa * w, y, z - ca * w); for (let q = 0; q < 2; q++) S.push(rowed(ROW.STONE, 1), 0.5 + 0.4 * t, t * t); }
    I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4);
    const [hx, hy, hz] = at(0.86), q = P.length / 3, R = 0.034 + r() * 0.012, L = 0.17 + r() * 0.05;                // the head: a long bud of six faces
    P.push(hx, hy - 0.02, hz); S.push(rowed(ROW.STONE, 0), 0.6, 0.8);
    for (let k = 0; k < 4; k++) { const c = k / 4 * TAU; P.push(hx + Math.cos(c) * R, hy + L * 0.38, hz + Math.sin(c) * R); S.push(rowed(ROW.STONE, 0), k & 1 ? 0.7 : 1, 0.85); }
    P.push(hx + ca * 0.02, hy + L, hz + sa * 0.02); S.push(rowed(ROW.STONE, 0), 1, 1);
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; I.push(q, q + 1 + k, q + 1 + n, q + 5, q + 1 + n, q + 1 + k); }
  }
  return raw(P, S, I);
}
/** Cup-reeds: the kind that grows only down here. A bare jointed stalk bent over at the top, and at its end one dry
 *  cup, thin as a jar's wall, its mouth to the wind. Three to a root. */
export function reedGeo() {
  const P = [], S = [], I = [], r = makeRng(63);
  for (let b = 0; b < 3; b++) {
    const a = b * 2.2 + r() * 0.8, H = 1.25 + r() * 0.6, rx = Math.cos(a) * (0.05 + r() * 0.1), rz = Math.sin(a) * (0.05 + r() * 0.1), ln = 0.1 + r() * 0.12, bx = Math.cos(a) * ln, bz = Math.sin(a) * ln;
    const at = (t) => { const c = Math.max(0, t - 0.8) / 0.2; return [rx + bx * t * t + 0.13 * c * c, H * (t - 0.045 * c * c), rz + bz * t * t + 0.03 * c * c]; };
    const o = P.length / 3, T = [0, 0.45, 0.85, 1];
    T.forEach((t, j) => { const [x, y, z] = at(t), w = 0.013 * (1 - 0.45 * t); for (let k = 0; k < 3; k++) { const c = k / 3 * TAU; P.push(x + Math.cos(c) * w, y, z + Math.sin(c) * w); S.push(rowed(ROW.STONE, 3), 0.45 + 0.45 * t, t * t); } if (j) for (let k = 0; k < 3; k++) { const n = (k + 1) % 3, p = o + (j - 1) * 3; I.push(p + k, p + n, p + 3 + k, p + n, p + 3 + n, p + 3 + k); } });
    // the cup: hung from the bend, its mouth down-wind of its foot and a little up
    const [cx, cy, cz] = at(1), q = P.length / 3, R = 0.062 + r() * 0.016, ax = 0.82, ay = -0.35, az = 0.2;
    const al = Math.hypot(ax, ay, az), X = [ax / al, ay / al, az / al], U = [-X[1], X[0], 0], ul = Math.hypot(U[0], U[1]); U[0] /= ul; U[1] /= ul; const V = [X[1] * U[2] - X[2] * U[1], X[2] * U[0] - X[0] * U[2], X[0] * U[1] - X[1] * U[0]];
    [[0, 0.15, 0.6], [0.06, 1, 0.85], [0.15, 0.8, 1.05], [0.05, 0.6, 0.12]].forEach(([d, k, sh], j) => {
      for (let m = 0; m < 5; m++) { const c = m / 5 * TAU, cr = Math.cos(c) * R * k, cs = Math.sin(c) * R * k; P.push(cx + X[0] * d + U[0] * cr + V[0] * cs, cy + X[1] * d + U[1] * cr + V[1] * cs, cz + X[2] * d + U[2] * cr + V[2] * cs); S.push(rowed(ROW.STONE, j === 2 ? 2 : 1), sh, 1); }
      if (j) for (let m = 0; m < 5; m++) { const n = (m + 1) % 5, p = q + (j - 1) * 5; I.push(p + m, p + n, p + 5 + m, p + n, p + 5 + n, p + 5 + m); }
    });
  }
  return raw(P, S, I);
}
/** Which beds the plain-coloured parts are cut from, once the strata are known. */
export function tintGrowth(strata, grass, heads, reeds) {
  const B = (c, n) => bed(strata, ROW.STONE, c, n), put = (g, map) => { const a = g.attributes.aSed; for (let i = 0; i < a.count; i++) { const h = a.getX(i); if (h < 100 && Number.isInteger(h) && map[h] !== undefined) a.setX(i, map[h]); } };
  put(grass, { 3: B('sand'), 4: B('ochre'), 5: B('cream') }); put(heads, { 0: B('ochre'), 1: B('sand') }); put(reeds, { 1: B('bone'), 2: B('terracotta'), 3: B('ochre', 1) });
}
/** A low bush: a trunk split at the ground, twisted flat along the wind, a few leaning shelves of dry leaf. */
export function bushGeo(strata) {
  const g = [], r = makeRng(64), v = new THREE.Vector3(), L3 = [rowed(ROW.STONE, bed(strata, ROW.STONE, 'ochre')), rowed(ROW.LEAF, bed(strata, ROW.LEAF, 'green', 1)), rowed(ROW.STONE, bed(strata, ROW.STONE, 'sand'))], rim = rowed(ROW.STONE, bed(strata, ROW.STONE, 'umber'));
  const leaf = (i, rr) => (rr < 0.4 || rr === 1 ? L3[(i * 5 + (i >> 2)) % 3] : rim);
  for (let b = 0; b < 4; b++) {
    const a = -0.5 + b * 1.5 + r() * 0.5, L = 0.75 + r() * 0.55, up = 0.5 + r() * 0.4, tw = r() * 6;
    const path = (t, o) => o.set(Math.cos(a) * L * t * 0.75 + 0.42 * t * t + Math.sin(tw + t * 6) * 0.07 * t, -0.06 + up * Math.pow(t, 0.8) * (1 - 0.18 * t) + 0.05, Math.sin(a) * L * t * 0.9 + Math.cos(tw + t * 5) * 0.08 * t);
    const w = tube(strata, ROW.WOOD, path, (t) => 0.062 * Math.pow(1 - t * 0.86, 0.8) * (1 + 0.15 * Math.sin(t * 13)), 4, 5, (p, i) => Math.floor(i / 4) * 0.22 + (i % 4) * 0.13 + b);
    { const s = w.attributes.aSed; for (let i = 0; i < s.count; i++) s.setZ(i, 0.05 + 0.25 * Math.floor(i / 4) / 5); } g.push(w);
    for (let k = 0; k < 2; k++) {
      path(k ? 1 : 0.68, v); const R = (k ? 0.36 : 0.27) * (0.85 + r() * 0.4), n = 6, P = [], S = [], I = [], ph = r() * TAU, tilt = 0.12;
      const y = (x) => v.y + 0.03 - x * tilt;
      for (const [rr, dy, sh] of [[0.3, 0.07, 1], [1, 0, 0.8], [0.45, -0.05, 0.4]]) for (let m = 0; m < n; m++) { const c = m / n * TAU + ph, q = R * rr * (1 + 0.22 * Math.sin(c * 2 + ph)), x = Math.cos(c) * q * 1.25, z = Math.sin(c) * q; P.push(v.x + x, y(x) + dy, v.z + z); S.push(leaf(k + b * 2, rr), sh, 0.35); }
      for (let m = 1; m < n - 1; m++) I.push(0, m + 1, m);
      for (let j = 0; j < 2; j++) for (let m = 0; m < n; m++) { const e = (m + 1) % n, p = j * n; I.push(p + m, p + e, p + n + m, p + e, p + n + e, p + n + m); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('aSed', new THREE.Float32BufferAttribute(S, 3)); q.setIndex(I); q.computeVertexNormals(); g.push(q);
    }
  }
  return mergeSed(g);
}

// ---------------------------------------------------------------- the drays
export const DRAY = { r: 0.23, half: 1.2, deck: 0.52, len: 2.7, flat: 5.4, height: 3.5, N: 8 };
/** The closed line the rollers' middles go round (z along it, y up), by metres from the nose's foot going back under. */
export const loop = (() => {
  const Z = [], Y = [], R = DRAY.r, bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const put = (z, y) => { Z.push(z); Y.push(y); };
  for (let i = 0; i < 12; i++) put(lerp(2.7, -2.7, i / 12), R);
  for (let i = 0; i < 22; i++) { const t = i / 22; put(bz(-2.7, -4.7, -4.7, -2.2, t), bz(R, R, 3.5, 3.42, t)); }
  for (let i = 0; i < 14; i++) { const t = i / 14; put(lerp(-2.2, 2.2, t), lerp(3.42, 3.55, t) - 0.26 * Math.sin(Math.PI * t)); }
  for (let i = 0; i <= 22; i++) { const t = i / 22; put(bz(2.2, 5.2, 5.2, 2.7, t), bz(3.55, 3.7, R, R, t)); }
  const S = [0]; for (let i = 1; i < Z.length; i++) S.push(S[i - 1] + Math.hypot(Z[i] - Z[i - 1], Y[i] - Y[i - 1]));
  const L = S[S.length - 1];
  return { L, top0: S[34], top1: S[48], /** the point s metres on; o.nz, o.ny: outward */ at(s, o) {
    s = ((s % L) + L) % L; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
    const t = (s - S[a]) / (S[b] - S[a] || 1), dz = Z[b] - Z[a], dy = Y[b] - Y[a], l = Math.hypot(dz, dy) || 1; o.z = Z[a] + dz * t; o.y = Y[a] + dy * t; o.nz = dy / l; o.ny = -dz / l; o.nz *= -1; o.ny *= -1; return o; } };
})();
const _l = { z: 0, y: 0, nz: 0, ny: 0 };

/** One dray without its rollers: two standing loops of laminated wood, the deck between them, the guards at the ends
 *  that keep the rollers in as they go over, four fired posts, and on the deck a ring of packed straw. */
export function drayGeo(strata) {
  const g = [], H = DRAY.half, in_ = DRAY.r + 0.05, sgn = [1, -1], r = makeRng(91);
  // (which way is in: the path's outward side is worked out once from a point on the ground run)
  loop.at(1, _l); const out = _l.ny < 0 ? 1 : -1, off = (s, d, o, x) => { loop.at(s, _l); return o.set(x, _l.y + _l.ny * out * d, _l.z + _l.nz * out * d); };
  for (const sd of sgn) {
    g.push(tube(strata, ROW.WOOD, (t, o) => off(t * loop.L * 0.9999, -in_, o, sd * H), (t, th) => 0.07 + 0.045 * Math.abs(Math.cos(th)), 5, 40, (p, i) => Math.floor(i / 5) * 0.05 + (i % 5) * 0.16 + (sd > 0 ? 0 : 1.4), new THREE.Vector3(1, 0, 0)));
    // the guards, outside the rollers' ends, over the tail and over the nose
    for (const [a, b] of [[DRAY.flat + 0.9, loop.top0 + 0.5], [loop.top1 - 0.5, loop.L - 0.9]]) g.push(tube(strata, ROW.WOOD, (t, o) => off(lerp(a, b, t), in_ + 0.03 + 0.1 * smoothstep(0.25, 0, t) + 0.1 * smoothstep(0.75, 1, t), o, sd * (H + 0.2)), (t) => 0.045 + 0.025 * Math.sin(Math.PI * t), 4, 10, (p, i) => Math.floor(i / 4) * 0.09 + 3.1, new THREE.Vector3(1, 0, 0)));
    // posts of turned clay between the ground run and the top, glazed at the neck
    for (const z of [-1.6, 1.6]) {
      const y0 = DRAY.deck - 0.06, y1 = 3.0 + (z > 0 ? 0.06 : -0.02), h = y1 - y0;
      g.push(part(lathe([[0.075, 0], [0.12, 0.04], [0.085, 0.16], [0.075, h * 0.45], [0.1, h * 0.72], [0.07, h * 0.86], [0.1, h * 0.94], [0.085, h]], 7), ROW.ARCH, (x, y) => (y - y0) * 0.62 + 1.1, 0.86, M(sd * H, y0, z)));
    }
    // fired discs hung along the top on short cords: they knock as it goes, so the road hears it coming
    for (let k = 0; k < 4; k++) { const z = -1.15 + k * 0.76, R = 0.085 + 0.03 * r(), y = 2.56 - 0.1 * Math.sin(k * 2.1 + sd), t = r() * 0.5; g.push(part(new THREE.CylinderGeometry(R, R, 0.022, 6), ROW.ARCH, bed(strata, ROW.ARCH, k % 3 ? 'cream' : 'terracotta'), 0.9, M(sd * H, y, z, 0, 0, Math.PI / 2 + t * 0.2)), part(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 3, 1, true), ROW.STONE, bed(strata, ROW.STONE, 'umber'), 0.7, M(sd * H, y + R + 0.19, z))); }
  }
  // the deck: planks across, no two alike, worn pale down the middle where the loads and the feet went
  for (let k = 0; k < 10; k++) { const z = -2.42 + k * 0.538, w = 0.24 + r() * 0.02, h = 0.055 + r() * 0.01, q = box(2 * H + 0.06 + r() * 0.16, h, w * 2); q.translate((r() - 0.5) * 0.06, DRAY.deck - h / 2, z); g.push(part(q, ROW.WOOD, (x) => k * 0.71 + x * 0.12, 0.85)); }
  for (const x of [-0.72, 0.72]) g.push(part(box(0.14, 0.1, 5.1), ROW.WOOD, 2.2, 0.55, M(x, DRAY.deck - 0.1, 0)));
  // the cross-beams at the top, their ends standing out past the loops
  for (const z of [-1.6, 1.6]) g.push(part(new THREE.CylinderGeometry(0.075, 0.09, 2 * H + 0.5, 6), ROW.WOOD, (x) => x * 0.7 + 1, 0.85, M(0, z > 0 ? 3.02 : 2.93, z, 0, 0, Math.PI / 2)));
  // the ring of packed straw, pressed to the shape of something round; and the cords that steadied it
  g.push(part(new THREE.TorusGeometry(0.62, 0.17, 5, 12), ROW.STONE, bed(strata, ROW.STONE, 'ochre'), (x, y) => 0.55 + y * 0.6, M(0, DRAY.deck + 0.1, 0, Math.PI / 2).multiply(new THREE.Matrix4().makeScale(1, 1, 0.8))));
  g.push(part(new THREE.TorusGeometry(0.64, 0.045, 3, 12), ROW.WOOD, 1.0, 0.8, M(0, DRAY.deck + 0.2, 0, Math.PI / 2)));
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.push(tube(strata, ROW.STONE, (t, o) => o.set(x * lerp(0.45, H, t), DRAY.deck + 0.2 + (2.72 - DRAY.deck) * Math.pow(t, 1.7), z * lerp(0.45, 1.6, t)), 0.016, 3, 5, () => bed(strata, ROW.STONE, 'umber')));
  return mergeSed(g);
}
/** A roller, across (its length along x): a wooden bole, a notched tyre of fired clay near each end, its pins. */
export function rollerGeo(strata) {
  const g = [], X = (x) => M(x, 0, 0, 0, 0, Math.PI / 2), R = DRAY.r;
  g.push(part(new THREE.CylinderGeometry(R * 0.72, R * 0.72, 2.2, 7, 1, true), ROW.WOOD, (x, y, z) => Math.atan2(z, y) * 0.35 + 2, 0.8, X(0)));
  for (const s of [-1, 1]) g.push(part(new THREE.CylinderGeometry(R, R, 0.3, 9), ROW.ARCH, (x, y, z) => Math.atan2(z, y) * 0.16 + 3.3, (x, y, z) => (Math.hypot(y, z) > 0.2 ? 0.95 : 0.6), X(s * 1.16)), part(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 5), ROW.WOOD, 1.5, 0.7, X(s * 1.42)));
  return mergeSed(g);
}

// ---------------------------------------------------------------- the small ones
/** A whisk: a fistful of dry grass bound in a cap of turned clay with a loop to hang it by. Its middle over y 0. */
export function whiskGeo(strata) {
  const g = [], r = makeRng(71), straw = [bed(strata, ROW.STONE, 'ochre'), bed(strata, ROW.STONE, 'sand'), bed(strata, ROW.STONE, 'cream')];
  // the skirt: two rounds of flat bundles, edge to edge where they are bound, splayed and uneven at the foot
  for (let ring = 0; ring < 2; ring++) for (let k = 0, n = ring ? 9 : 20; k < n; k++) {
    const a = (k + ring * 0.5) / n * TAU, R1 = ring ? 0.09 : 0.142 + r() * 0.026, w = Math.PI / n * 1.18, L = -0.005 + r() * 0.05, P = [], ca = Math.cos(a), sa = Math.sin(a);
    for (const [rr, y, k2] of [[0.056, 0.25, 1], [R1 * 0.72, 0.13, 1.02], [R1, 0.04 + L, 0.8], [R1 * 1.03, L, 0]]) { const h = rr * w * k2; P.push(ca * rr - sa * h, y, sa * rr + ca * h); if (k2) P.push(ca * rr + sa * h, y, sa * rr - ca * h); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); const N = new Float32Array(P.length); for (let i = 0; i < N.length; i += 3) { N[i] = ca * 0.8; N[i + 1] = 0.6; N[i + 2] = sa * 0.8; } q.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.push(part(q, ROW.STONE, straw[(k * 2 + ring) % 3], (x, y) => (ring ? 0.35 : 0.62 + 0.4 * Math.min(1, y / 0.13)) - (k % 2) * 0.13));
  }
  g.push(part(lathe([[0.062, 0.215], [0.07, 0.235], [0.062, 0.26], [0.066, 0.3], [0.05, 0.345], [0.02, 0.365], [0, 0.367]], 8), ROW.ARCH, (x, y) => (y < 0.262 ? bed(strata, ROW.ARCH, 'turquoise') : bed(strata, ROW.ARCH, 'terracotta')), 0.9));
  g.push(part(new THREE.TorusGeometry(0.032, 0.008, 4, 7), ROW.STONE, bed(strata, ROW.STONE, 'umber'), 0.8, M(0, 0.392, 0)));
  return mergeSed(g);
}
/** A riddle: the round sieve the Makers shook sand through. A bent rim with its lap, a web of split withies. Flat, its
 *  middle at y 0, radius 0.5. */
export function riddleGeo(strata) {
  const g = [], R = 0.5, wood = (x, y, z) => Math.atan2(z, x) * 0.12 + y * 2 + 2.4;
  g.push(part(new THREE.CylinderGeometry(R, R * 0.97, 0.15, 16, 1, true), ROW.WOOD, wood, 0.9), part(new THREE.CylinderGeometry(R * 0.955, R * 0.93, 0.15, 16, 1, true), ROW.WOOD, wood, 0.6));
  { const q = g[1], ix = q.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } q.computeVertexNormals(); }
  g.push(part(new THREE.RingGeometry(R * 0.952, R * 1.002, 16), ROW.ARCH, bed(strata, ROW.ARCH, 'turquoise'), 1, M(0, 0.075, 0, -Math.PI / 2)));
  for (const a of [0, Math.PI / 2]) for (let k = -3; k <= 3; k++) { const x = k * 0.125, L = 2 * Math.sqrt(Math.max(0, R * R * 0.88 - x * x)); g.push(part(new THREE.PlaneGeometry(0.03, L), ROW.STONE, bed(strata, ROW.STONE, k & 1 ? 'ochre' : 'cream'), 0.8, M(0, -0.045 + (a ? 0.006 : 0), 0, 0, a).multiply(M(x, 0, 0, -Math.PI / 2)))); }
  return mergeSed(g);
}
/** Half a screed (x from 0 out to its end; the other half is this one turned round): a long bowed board stood on its
 *  edge, shod along the bottom with fired clay, a grip standing up at the end. */
export const SCREED = { half: 2.3, h: 0.5 };
export function screedGeo(strata) {
  const g = [], L = SCREED.half, bow = (x) => 0.2 * (1 - (x / L) ** 2);
  const strip = (row, y0, y1, d0, d1, coord, nx, sh) => { const b = new THREE.BoxGeometry(L, 1, 1, nx, 1, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + L / 2, up = p.getY(i) > 0, fr = p.getZ(i) > 0; p.setXYZ(i, x, (up ? y1(x) : y0), bow(x) + (up ? d1 : d0) * (fr ? 1 : -1) + (up ? -0.07 : 0)); } b.computeVertexNormals(); return part(b, row, coord, sh); };
  g.push(strip(ROW.WOOD, 0.1, (x) => 0.5 - 0.1 * (x / L) ** 2, 0.045, 0.03, (x, y) => y * 1.6 + x * 0.03 + 0.4, 7, 0.88));
  g.push(strip(ROW.ARCH, 0, () => 0.13, 0.075, 0.06, (x, y) => (y > 0.06 ? bed(strata, ROW.ARCH, 'turquoise') : bed(strata, ROW.ARCH, 'cream')), 7, 0.95));
  // the grip: a horn of wood let into the board, bound with clay
  g.push(tube(strata, ROW.WOOD, (t, o) => o.set(L - 0.2 + 0.1 * Math.sin(t * 2), 0.3 + t * 0.75, bow(L) - 0.06 - 0.32 * t * t), (t) => 0.055 - 0.018 * t, 6, 5, (p, i) => Math.floor(i / 6) * 0.13 + 1, new THREE.Vector3(1, 0, 0)));
  g.push(part(new THREE.CylinderGeometry(0.075, 0.08, 0.1, 7), ROW.ARCH, bed(strata, ROW.ARCH, 'terracotta'), 0.9, M(L - 0.16, 0.5, bow(L) - 0.09, -0.2)));
  g.push(part(new THREE.SphereGeometry(0.055, 6, 4), ROW.ARCH, bed(strata, ROW.ARCH, 'turquoise'), 0.95, M(L - 0.11, 1.07, bow(L) - 0.38)));
  return mergeSed(g);
}
