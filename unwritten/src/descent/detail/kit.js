// Shapes and surfaces shared by the older levels (Descent, Ahn-Meru, Clay Pits): the floors' quiet beds, soft sand,
// domes built as shells of laid courses, broken shell plates, seated blocks, marks on surfaces, small things merged
// into one mesh, and sand that falls. Built once; the only things here that move do so in a shader.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, fbm2, noise2 } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';

export const hash = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

/** How far to slide the beds up or down where a walked floor lies at layer coordinate h, so that the floor lies in the
 *  pale beds [lo, hi]. A floor lies along the beds, so wherever its height wavers across a dark thin one that bed
 *  comes up as a ragged blot. The whole column slides, floor and bank together, so the beds stay level. */
export function calm(h, lo, hi) {
  // (the master column repeats every 96 m: the repeat nearest h, or the slide would run through all of it)
  const m0 = (lo + hi) / 2, m = m0 + 96 * Math.round((h - m0) / 96), w = (hi - lo) / 2;
  return m + w * 0.8 * Math.tanh((h - m) / (w * 1.6)) - h;
}

/** The height of the walked ways round about (x, z), blended slowly: what the beds between them are hung from. */
export function slackY(segs, x, z) {
  let sw = 0, sy = 0;
  for (const { a, b } of segs) { const ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez)), k = Math.exp(-Math.hypot(x - a.x - ex * t, z - a.z - ez * t) * 0.35); sw += k; sy += k * (a.y + (b.y - a.y) * t); }
  return sy / Math.max(1e-9, sw);
}

// ------------------------------------------------------------------ sand
/** Soft drifts: [x, z, rx, rz, h, yaw, tone (or its own THREE.Color), y?] each a low bell of sand with an uneven outline whose edge thins
 *  to nothing on whatever it lies on. One mesh. `col`: THREE.Color; y: the floor's height or (x, z) => height. */
export function softDrifts(list, col, y, name) {
  const NS = 16, RI = [0, 0.32, 0.6, 0.82, 1], nv = 1 + (RI.length - 1) * NS;
  const pos = new Float32Array(list.length * nv * 3), c = new Float32Array(list.length * nv * 4), idx = [];
  const yAt = typeof y === 'function' ? y : () => y;
  let o = 0;
  list.forEach(([x, z, rx, rz, h, yaw = 0, tone = 1, y0], k) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), b = o, tint = tone.isColor ? [tone.r, tone.g, tone.b] : [col.r * tone, col.g * tone, col.b * tone];
    const gx = rx * 1.45, gz = rz * 1.45;
    const put = (u, v, t) => {
      const lx = u * gx, lz = v * gz, X = x + lx * cy + lz * sy, Z = z - lx * sy + lz * cy;
      const bell = (1 - t) * (1 - t) * (1 + 2 * t);
      pos[o * 3] = X; pos[o * 3 + 1] = (y0 ?? yAt(X, Z)) + 0.004 + h * bell; pos[o * 3 + 2] = Z;
      const g = 0.95 + 0.1 * noise2(X * 6, Z * 6);
      c[o * 4] = tint[0] * g; c[o * 4 + 1] = tint[1] * g; c[o * 4 + 2] = tint[2] * g; c[o * 4 + 3] = clamp01((1 - t) * 2.4) * (h > 0.02 ? 0.92 : 0.75);
      return o++;
    };
    put(0, 0, 0);
    for (let r = 1; r < RI.length; r++) for (let s = 0; s < NS; s++) {
      const a = s / NS * TAU, e = 0.78 + 0.44 * noise2(Math.cos(a) * 1.6 + k * 3.7, Math.sin(a) * 1.6 - k * 1.9);
      put(Math.cos(a) * RI[r] * e, Math.sin(a) * RI[r] * e, RI[r]);
    }
    for (let s = 0; s < NS; s++) {
      const t = (s + 1) % NS; idx.push(b, b + 1 + t, b + 1 + s);
      for (let r = 0; r < RI.length - 2; r++) { const p = b + 1 + r * NS; idx.push(p + s, p + t, p + NS + s, p + t, p + NS + t, p + NS + s); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, softMat()); m.name = name; m.receiveShadow = true; m.renderOrder = 1;
  return m;
}
let _soft = null;
const softMat = () => _soft || (_soft = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));

/** A mound of the ground's own sand (for merging into a level's ground mesh): an uneven oval, its edge going in
 *  under the ground. at(x, z): the ground; coord(x, y, z): its layer coordinate; lee: how far the top is drawn over
 *  along local x (-1..1). */
export function mound(at, coord, { x, z, rx, rz, h, yaw = 0, lee = 0, seed = 1, mask = 0.85, ns = 14, lift = null }) {
  const RI = [0, 0.3, 0.58, 0.82, 1.04], cy = Math.cos(yaw), sy = Math.sin(yaw), pos = [], sed = [], idx = [];
  const put = (u, v, t) => {
    const s = lee * (1 - t) * 0.4, lx = (u + s) * rx, lz = v * rz, X = x + lx * cy + lz * sy, Z = z - lx * sy + lz * cy;
    const bell = t >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, t)), y = at(X, Z) + h * bell - 0.05 * smoothstep(0.7, 1.04, t) + (lift ? lift(X, Z) : 0);
    pos.push(X, y, Z); sed.push(coord(X, y - h * bell, Z), 0.8 + 0.1 * bell, mask);
  };
  put(0, 0, 0);
  for (let r = 1; r < RI.length; r++) for (let s = 0; s < ns; s++) {
    const a = s / ns * TAU, e = 0.8 + 0.4 * noise2(Math.cos(a) * 1.5 + seed * 3.1, Math.sin(a) * 1.5 - seed);
    put(Math.cos(a) * RI[r] * e, Math.sin(a) * RI[r] * e, RI[r]);
  }
  for (let s = 0; s < ns; s++) {
    const t = (s + 1) % ns; idx.push(0, 1 + t, 1 + s);
    for (let r = 0; r < RI.length - 2; r++) { const p = 1 + r * ns; idx.push(p + s, p + t, p + ns + s, p + t, p + ns + t, p + ns + s); }
  }
  return sedGeo(pos, sed, idx);
}

function sedGeo(pos, sed, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ shells: domes and ringed walls laid in courses
/**
 * A thick shell about a vertical axis. o:
 *   x, z, y0          the axis, and what heights are measured from
 *   cols              [{ a, b, t }] round it (angle as atan2(dx, dz)), each from height b up to height t; two at the
 *                     same angle make a jamb or a step
 *   wrap              the ring closes on itself
 *   out(y), inn(y)    the outer and inner radius at a height; inn null: no inner face
 *   rows              rows up the shell; ease(v) spaces them
 *   coord(y)          layer coordinate; amp, erosion, seed, block (metres a laid block is long)
 *   joints            half the width of the upright joints drawn between blocks (on columns that carry j)
 *   foot              { h, d }: the lowest h stands d proud, the course it was started on
 */
export function shell(strata, o) {
  const { x, z, y0, cols, wrap = false, out, inn = null, rows = 10, ease = (v) => v, coord, amp = 0.05, erosion = 0.05, seed = 1, block = 0.8, foot = null, row = ROW.ARCH, depth = null } = o;
  const C = strata.columns[row], n = cols.length, pos = [], sed = [], idx = [];
  const put = (a, y, side) => {
    const h = coord(y), R0 = side > 0 || !inn ? out(y) : inn(y), rel = C.relief(h, 0.03), bi = C.bedAt(h).index;
    const sx = Math.sin(a), cz = Math.cos(a), R = Math.max(0.02, R0);
    const br = hash(Math.floor(a * (o.R || R) / block + (bi & 1) * 0.5) * 7.13 + bi * 3.7 + seed), e = (fbm2(a * R * 0.6 + seed * 1.7, y * 0.9 + seed, 2) - 0.5);
    let d = amp * rel + erosion * 2 * e + (br - 0.5) * amp * 0.7;
    if (foot && side > 0 && y < foot.h) d += foot.d;
    d *= Math.min(1, R0 / 0.8);
    const r = Math.max(0.01, R + d * side);
    pos.push(x + sx * r, y0 + y, z + cz * r);
    sed.push(h, clamp01(0.6 + 0.22 * rel + (br - 0.5) * 0.34 + e * 0.5) * (side > 0 ? 1 : 0.72), 0);
    return pos.length / 3 - 1;
  };
  const face = (side) => {
    const base = pos.length / 3, nr = rows + 1;
    for (const c of cols) for (let j = 0; j <= rows; j++) put(c.a, lerp(c.b, c.t, ease(j / rows)), side);
    const m = wrap ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p = cols[i], q = cols[(i + 1) % n]; if (Math.abs(p.a - q.a) < 1e-6) continue;
      for (let j = 0; j < rows; j++) { const a = base + i * nr + j, b = base + ((i + 1) % n) * nr + j; if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
  };
  face(1); if (inn) face(-1);
  // the upright joints between blocks: on every second column, course by course, each a dark hair on the face's edge
  if (o.joints) for (const side of inn ? [1, -1] : [1]) {
    const base = side > 0 ? 0 : n * (rows + 1), nr = rows + 1;
    for (let i = 0; i < n; i++) {
      const c = cols[i]; if (c.j === undefined || c.t - c.b < 0.1) continue;
      const tx = Math.cos(c.a) * o.joints, tz = -Math.sin(c.a) * o.joints, ox = Math.sin(c.a) * 0.012 * side, oz = Math.cos(c.a) * 0.012 * side;
      const on = (y) => { let j = 0; while (j < rows - 1 && pos[(base + i * nr + j + 1) * 3 + 1] - y0 < y) j++; const p = (base + i * nr + j) * 3, q = p + 3, ya = pos[p + 1] - y0, yb = pos[q + 1] - y0, t = clamp01((y - ya) / Math.max(1e-4, yb - ya)); return [lerp(pos[p], pos[q], t) + ox, y0 + y, lerp(pos[p + 2], pos[q + 2], t) + oz]; };
      const per = (coord(1) - coord(0)), top = o.jointTo ? Math.min(c.t, o.jointTo) : c.t; let y = c.b + 0.01;
      while (y < top - 0.05) {
        const B = C.bedAt(coord(y)), e = Math.min(top, y + (1 - B.t) * B.bed.t / per), bi = B.index, h = coord((y + e) / 2);
        if (((c.j + bi) & 1) === 0 && e - y > 0.15) {
          const p = on(y + 0.01), q = on(e - 0.01), b = pos.length / 3;
          pos.push(p[0] - tx, p[1], p[2] - tz, p[0] + tx, p[1], p[2] + tz, q[0] - tx, q[1], q[2] - tz, q[0] + tx, q[1], q[2] + tz);
          for (let k = 0; k < 4; k++) sed.push(h, 0, 0);
          if (side > 0) idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); else idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
        y = e + 0.004;
      }
    }
  }
  // the edges between: along the top (broken courses), and round openings (jamb, soffit)
  const lip = (key, up) => {
    const m = wrap ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p = cols[i], q = cols[(i + 1) % n];
      if (key === 'b' && p.b <= 0.001 && q.b <= 0.001) continue;                // (the foot, in the ground)
      if (o.closed && key === 't') continue;
      const i0 = inn || depth;
      const A = put(p.a, p[key], 1), B = put(q.a, q[key], 1), D = pos.length / 3;
      for (const c of [p, q]) { const y = c[key], r = i0(y); pos.push(x + Math.sin(c.a) * r, y0 + y, z + Math.cos(c.a) * r); sed.push(coord(y), key === 'b' ? 0.3 : 0.7, 0); }
      if (up) idx.push(A, B, D, B, D + 1, D); else idx.push(A, D, B, B, D, D + 1);
    }
  };
  if (inn || depth) { lip('t', true); lip('b', false); }
  if (!wrap && inn) for (const [c, s] of [[cols[0], 1], [cols[n - 1], -1]]) {   // (the two ends of a run)
    const b = pos.length / 3;
    for (let j = 0; j <= rows; j++) { const y = lerp(c.b, c.t, j / rows); for (const r of [out(y), inn(y)]) { pos.push(x + Math.sin(c.a) * r, y0 + y, z + Math.cos(c.a) * r); sed.push(coord(y), 0.55, 0); } }
    for (let j = 0; j < rows; j++) { const p = b + j * 2; if (s > 0) idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); else idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  return sedGeo(pos, sed, idx);
}

/** Columns for a shell with arched openings: doors [{ a, half (angle), spring, top }] and even columns between. */
export function archCols(n, doors, top) {
  const cols = [], t = typeof top === 'function' ? top : () => top;
  const D = doors.map((d) => ({ ...d, a: ((d.a % TAU) + TAU) % TAU })).sort((p, q) => p.a - q.a);
  if (!D.length) { for (let i = 0; i < n; i++) { const a = i / n * TAU; cols.push({ a, b: 0, t: t(a), j: i }); } return cols; }
  D.forEach((d, k) => {
    const a0 = d.a - d.half, a1 = d.a + d.half, nx = D[(k + 1) % D.length], e = nx.a - nx.half + (k === D.length - 1 ? TAU : 0), M = 8;
    cols.push({ a: a0, b: 0, t: t(a0) });
    for (let i = 0; i <= M; i++) { const u = -Math.cos(i / M * Math.PI), a = d.a + u * d.half; cols.push({ a, b: d.spring + (d.top - d.spring) * Math.sqrt(Math.max(0, 1 - u * u)), t: t(a) }); }
    cols.push({ a: a1, b: 0, t: t(a1) });
    const m = Math.max(2, Math.round((e - a1) / TAU * n));
    for (let i = 1; i < m; i++) { const a = lerp(a1, e, i / m); cols.push({ a, b: 0, t: t(a), j: i }); }
  });
  return cols;
}
/** Columns for a run of broken wall from a0 to a1: whole blocks of `len` metres at radius R standing or gone, the top
 *  stepping course by course (`course` metres) round hi(a). */
export function brokenCols(a0, a1, R, hi, { len = 0.8, course = 0.35, seed = 1, wrap = false } = {}) {
  const m = Math.max(1, Math.round((a1 - a0) * R / len)), cols = [];
  for (let k = 0; k < m; k++) {
    const p = lerp(a0, a1, k / m), q = lerp(a0, a1, (k + 1) / m), c = (p + q) / 2, h = Math.max(course, (Math.round(hi(c) / course + (hash(k * 5.7 + seed) - 0.5) * 1.5)) * course);
    cols.push({ a: p, b: 0, t: h, j: k * 2 }, { a: c, b: 0, t: h + (hash(k + seed) - 0.5) * 0.06, j: k * 2 + 1 }, { a: q, b: 0, t: h });
  }
  if (wrap) return cols;
  return cols;
}

/** A dome's profile: the outer radius at height y, of a dome R across at the foot and H high, a little pointed. */
export const domeR = (R, H, p = 2.1) => (y) => R * Math.pow(Math.max(0, 1 - Math.pow(clamp01(y / H), p)), 0.62);

/** A fallen plate of a dome's shell: a piece of a sphere of radius R, thick, broken all round, laid to a frame.
 *  { x, y, z (its middle), w, l (half sizes), t, R, quat, c (layer coordinate at its middle), k (coordinate per metre) } */
export function plate(strata, { x, y, z, w, l, t = 0.2, R = 7, quat, c = 1, k = 0.55, seed = 1, ns = 11 }) {
  const pos = [], sed = [], idx = [], p = new THREE.Vector3(), C = strata.columns[ROW.ARCH], RI = [0.42, 0.75, 1];
  const put = (u, v, top, sh) => {
    const lx = u * w, lz = v * l, d2 = lx * lx + lz * lz, h = c + lz * k, rel = C.relief(((h % C.span) + C.span) % C.span, 0.03);
    p.set(lx, -d2 / (2 * R) + (top ? t / 2 + rel * 0.025 : -t / 2), lz).applyQuaternion(quat);
    pos.push(x + p.x, y + p.y, z + p.z); sed.push(h, sh + 0.15 * rel, 0);
  };
  const edge = []; for (let s = 0; s < ns; s++) { const a = s / ns * TAU; edge.push([Math.cos(a), Math.sin(a), 0.68 + 0.5 * hash(seed * 7.1 + s * 3.3)]); }
  for (const top of [true, false]) {
    const b = pos.length / 3; put(0, 0, top, top ? 0.72 : 0.4);
    for (const r of RI) for (const [cx, cy, e] of edge) put(cx * r * e, cy * r * e, top, top ? 0.72 : 0.4);
    for (let s = 0; s < ns; s++) {
      const q = (s + 1) % ns; if (top) idx.push(b, b + 1 + q, b + 1 + s); else idx.push(b, b + 1 + s, b + 1 + q);
      for (let r = 0; r < RI.length - 1; r++) { const m = b + 1 + r * ns; if (top) idx.push(m + s, m + q, m + ns + s, m + q, m + ns + q, m + ns + s); else idx.push(m + s, m + ns + s, m + q, m + q, m + ns + s, m + ns + q); }
    }
  }
  // the broken edge, its own vertices so it lights apart
  const b = pos.length / 3;
  for (const top of [true, false]) for (const [cx, cy, e] of edge) put(cx * e, cy * e, top, top ? 0.8 : 0.45);
  for (let s = 0; s < ns; s++) { const q = (s + 1) % ns; idx.push(b + s, b + q, b + ns + s, b + q, b + ns + q, b + ns + s); }
  return sedGeo(pos, sed, idx);
}

/** A heap of plates: `n` of them about (x, z) within r, lying on the ground and on each other, the lowest flattest. */
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
export function plateHeap(strata, at, { x, z, r, n, size = 1, R = 7, c = 1, seed = 1, lift = 0.12, ok = null }) {
  const out = [], rng = makeRng(seed), g0 = at(x, z);
  for (let i = 0; i < n; i++) {
    const a = rng() * TAU, d = r * Math.sqrt(rng()) * (i === 0 ? 0.2 : 1), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    if ((ok && !ok(px, pz)) || at(px, pz) - g0 > 0.8) continue;             // (nor up the bank beside it)
    const s = size * lerp(1.15, 0.5, i / Math.max(1, n - 1)) * rng.range(0.8, 1.15), q = s * 0.6;
    if (Math.max(Math.abs(at(px + q, pz) - at(px - q, pz)), Math.abs(at(px, pz + q) - at(px, pz - q))) > 0.7 * s) continue;   // (nor on a slope it would have slid off)
    const w = s * rng.range(0.55, 0.8), l = s * rng.range(0.75, 1.1), t = clamp(0.11 * R / 4, 0.07, 0.17) * rng.range(0.85, 1.1);
    // tipped: some flat, some leaning up on what lies under them, one in five cupped, its inside to the sky
    const tip = i === 0 ? 0.05 : rng() < 0.3 ? rng.range(0.4, 0.85) : rng.range(0.05, 0.28), cup = rng() < 0.2;
    _e.set(tip * Math.cos(a) + (cup ? Math.PI : 0), rng() * TAU, tip * Math.sin(a), 'YXZ'); _q.setFromEuler(_e);
    out.push(plate(strata, { x: px, y: at(px, pz) + (i ? t * 0.1 : -t * 0.2) + Math.sin(tip) * l * 0.42 + lift * 0.6 * i * (1 - d / (r + 0.01)), z: pz, w, l, t, R: R * 0.8, quat: _q, c: c + rng() * 3, seed: seed * 1.7 + i, ns: s > 0.7 ? 12 : 9 }));
  }
  return out;
}

/** A block that has fallen and stayed: an uneven box of one pale bed, its corners knocked off, set a little into the
 *  ground and a little tipped. Matches a collider { x, z, hx, hz, yaw, top } to within a few centimetres. */
export function fallenBlock(strata, { x, z, hx, hz, yaw, y0, y1, c, k = 0.5, seed = 1, row = ROW.STONE }) {
  const rng = makeRng(seed), out = [], N = 5, cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = [rng.range(-0.07, 0.07), rng.range(-0.07, 0.07)];
  const pos = [], sed = [], idx = [], chip = Array.from({ length: 8 }, () => (rng() < 0.3 ? rng.range(0.25, 0.42) : rng.range(0.06, 0.2))), lx1 = rng.range(-0.12, 0.12), lz1 = rng.range(-0.12, 0.12), sk = rng.range(-0.14, 0.14);
  // the six sides of a cube, N x N, pushed in where the corners went
  const side = (ax, s) => {
    const b = pos.length / 3;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const u = i / N * 2 - 1, v = j / N * 2 - 1, q = ax === 0 ? [s, u, v] : ax === 1 ? [v, s, u] : [u, v, s];
      const e = [Math.abs(q[0]), Math.abs(q[1]), Math.abs(q[2])], corner = (q[0] > 0 ? 1 : 0) + (q[1] > 0 ? 2 : 0) + (q[2] > 0 ? 4 : 0);
      const near = Math.max(0, e[0] + e[1] + e[2] - (2.35 - chip[corner] * 2)), rnd = 1 - chip[corner] * 0.75 * near, tw = 1 - 0.1 * clamp01(q[1] * 0.5 + 0.5);
      const up = q[1] * 0.5 + 0.5, lx = (q[0] * (1 + sk * q[2]) * rnd * tw + lx1 * up) * hx, lz = (q[2] * (1 - sk * q[0]) * rnd * tw + lz1 * up) * hz, X = x + lx * cy + lz * sy, Z = z - lx * sy + lz * cy;
      const n = (noise2(X * 2.6 + seed, Z * 2.6 + q[1] * 2) - 0.5) * 0.07;
      const Y = lerp(y0, y1, (q[1] * (q[1] > 0 ? rnd : 1)) * 0.5 + 0.5) + (tilt[0] * lx + tilt[1] * lz) + n * (q[1] > 0.5 ? 0.6 : 0);
      pos.push(X + n * (ax === 0 ? s * cy : ax === 2 ? s * sy : 0), Y, Z + n * (ax === 2 ? s * cy : ax === 0 ? -s * sy : 0));
      sed.push(c + (Y - y1 - tilt[0] * lx - tilt[1] * lz) * k, clamp01(0.74 - near * 0.1 + n * 2.2 - (q[1] < -0.2 ? 0.25 : 0)), q[1] > 0.7 ? 0.35 : 0);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = b + j * (N + 1) + i, d = a + N + 1; if (s > 0) idx.push(a, a + 1, d, a + 1, d + 1, d); else idx.push(a, d, a + 1, a + 1, d, d + 1); }
  };
  side(0, 1); side(0, -1); side(2, 1); side(2, -1); side(1, 1);
  out.push(sedGeo(pos, sed, idx));
  return out[0];
}

// ------------------------------------------------------------------ marks on things
/** Marks laid on surfaces (grooves, soot, water stains, scratches): strips and spots whose edges thin to nothing, in
 *  one mesh. A point is [x, y, z] and lies just off its surface along n. */
export class Marks {
  constructor() { this.p = []; this.c = []; this.n = []; this.i = []; }
  _v(x, y, z, n, col, a) { this.p.push(x + n[0] * 0.008, y + n[1] * 0.008, z + n[2] * 0.008); this.n.push(...n); this.c.push(col.r, col.g, col.b, a); return this.p.length / 3 - 1; }
  /** A strip along pts [[x, y, z]...], w wide, across `side` (or, for the ground, across its own run). n: a normal or (i) => normal. */
  strip(pts, w, col, a, { n = [0, 1, 0], ends = true, taper = null } = {}) {
    let prev = null; const L = pts.length;
    for (let i = 0; i < L; i++) {
      const q = pts[i], b = pts[Math.min(L - 1, i + 1)], c = pts[Math.max(0, i - 1)], N = typeof n === 'function' ? n(i) : n;
      const tx = b[0] - c[0], ty = b[1] - c[1], tz = b[2] - c[2];
      let sx = ty * N[2] - tz * N[1], sy = tz * N[0] - tx * N[2], sz = tx * N[1] - ty * N[0]; const l = Math.hypot(sx, sy, sz) || 1, W = (taper ? taper(i / (L - 1)) : 1) * w / 2 / l;
      sx *= W; sy *= W; sz *= W;
      const k = a * (ends && (i === 0 || i === L - 1) ? 0 : 1), row = [this._v(q[0] - sx, q[1] - sy, q[2] - sz, N, col, 0), this._v(q[0] - sx * 0.45, q[1] - sy * 0.45, q[2] - sz * 0.45, N, col, k), this._v(q[0] + sx * 0.45, q[1] + sy * 0.45, q[2] + sz * 0.45, N, col, k), this._v(q[0] + sx, q[1] + sy, q[2] + sz, N, col, 0)];
      if (prev) for (let s = 0; s < 3; s++) this.i.push(prev[s], prev[s + 1], row[s], prev[s + 1], row[s + 1], row[s]);
      prev = row;
    }
  }
  /** A spot at (x, y, z) facing n: rx along u, rz across, alpha a, its edge `soft` (0 crisp .. 1). */
  spot(x, y, z, rx, rz, col, a, { n = [0, 1, 0], u = null, soft = 0.5, seg = 10, seed = 0, at = null } = {}) {
    let U = u; if (!U) U = Math.abs(n[1]) > 0.7 ? [1, 0, 0] : [n[2], 0, -n[0]];
    const V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]];
    const c = this._v(x, y, z, n, col, a), r1 = [], r2 = [];
    for (let s = 0; s < seg; s++) {
      const t = s / seg * TAU, e = seed ? 0.8 + 0.4 * hash(seed * 3.3 + s) : 1, put = (r, al) => {
        const p = Math.cos(t) * rx * r * e, q = Math.sin(t) * rz * r * e, X = x + U[0] * p + V[0] * q, Z = z + U[2] * p + V[2] * q;
        return this._v(X, at ? at(X, Z) : y + U[1] * p + V[1] * q, Z, n, col, al);
      };
      r1.push(put(1 - soft, a)); r2.push(put(1, 0));
    }
    for (let s = 0; s < seg; s++) { const q = (s + 1) % seg; this.i.push(c, r1[s], r1[q], r1[s], r2[s], r1[q], r1[q], r2[s], r2[q]); }
  }
  mesh(name) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4));
    g.setIndex(this.i); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, markMat()); m.name = name; m.receiveShadow = true; m.renderOrder = 2;
    this.p = this.c = this.n = this.i = null;
    return m;
  }
}
let _mark = null;
const markMat = () => _mark || (_mark = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));

// ------------------------------------------------------------------ small things
/** Small things of many kinds merged into one mesh, each its own colour. */
export class Bits {
  constructor() { this.geos = []; this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._a = new THREE.Vector3(); this._u = new THREE.Vector3(0, 1, 0); this._c = new THREE.Color(); }
  /** geo (three.js geometry, used up), colour (hex or THREE.Color), where, how turned and how big. */
  add(geo, col, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s, vary = 0.08, seed = 1 } = {}) {
    this._e.set(rx, ry, rz); this._q.setFromEuler(this._e);
    geo.applyMatrix4(this._m.compose(this._v.set(x, y, z), this._q, this._s.set(sx, sy, sz)));
    return this._take(geo, col, vary, seed);
  }
  _take(geo, col, vary, seed) {
    const g = geo.index ? geo : this._index(geo), P = g.attributes.position, c = new Float32Array(P.count * 3); this._c.set(col);
    for (let i = 0; i < P.count; i++) { const k = 1 + (noise2(P.getX(i) * 9 + seed, P.getZ(i) * 9 + P.getY(i) * 7) - 0.5) * 2 * vary; c[i * 3] = this._c.r * k; c[i * 3 + 1] = this._c.g * k; c[i * 3 + 2] = this._c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.geos.push(g); return g;
  }
  _index(g) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); return g; }
  /** A round pole or cord from a to b, r0 thick at a and r1 at b. */
  rod(a, b, r0, r1, col, seg = 6, vary = 0.1) {
    this._a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = this._a.length(), g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, false);
    this._q.setFromUnitVectors(this._u, this._a.normalize());
    g.applyMatrix4(this._m.compose(this._v.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), this._q, this._s.set(1, 1, 1)));
    return this._take(g, col, vary, 1);
  }
  /** A cord through points, sagging where they say. */
  cord(pts, r, col) { for (let i = 1; i < pts.length; i++) this.rod(pts[i - 1], pts[i], r, r, col, 4, 0.05); }
  mesh(name, mat = null) {
    let nv = 0, ni = 0; for (const g of this.geos) { nv += g.attributes.position.count; ni += g.index.count; }
    const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
    for (const g of this.geos) { p.set(g.attributes.position.array, v * 3); n.set(g.attributes.normal.array, v * 3); c.set(g.attributes.color.array, v * 3); const a = g.index.array; for (let k = 0; k < a.length; k++) ix[i + k] = a[k] + v; v += g.attributes.position.count; i += a.length; g.dispose(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere();
    this.geos = null;
    const m = new THREE.Mesh(g, mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })); m.name = name; m.castShadow = true; m.receiveShadow = true;
    return m;
  }
}
/** A bowl turned about y: outside and in, r across, h high, open at the top. */
export function bowlGeo(r, h, seg = 12) {
  const pts = [[0, 0], [r * 0.5, 0], [r * 0.82, h * 0.35], [r, h], [r * 0.9, h], [r * 0.72, h * 0.42], [r * 0.4, h * 0.16], [0, h * 0.13]].map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y));
  return new THREE.LatheGeometry(pts, seg);
}
/** A pebble. */
export const pebbleGeo = (d = 0) => new THREE.IcosahedronGeometry(1, d);

// ------------------------------------------------------------------ sand running down off an edge
/** Sand running off edges: grains fall from `lines` [[x0, y0, z0, x1, y1, z1, h (how far), gx, gz (how
 *  far out as they go, down a bank)]...], thin all the time,
 *  thick when `amt` is raised. One draw; it moves in the shader. */
export class SandFall {
  constructor(parent, lines, n, color, name) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), dat = new Float32Array(n * 3), go = new Float32Array(n * 2), rng = makeRng(n * 7 + lines.length);
    for (let i = 0; i < n; i++) {
      const L = lines[i % lines.length], t = Math.pow(rng(), 1.0), cl = 0.5 + 0.5 * Math.sin(t * 9 + i % lines.length);   // (it runs in threads)
      const u = clamp01(t + (cl - 0.5) * 0.12);
      pos[i * 3] = lerp(L[0], L[3], u) + (rng() - 0.5) * 0.08; pos[i * 3 + 1] = lerp(L[1], L[4], u); pos[i * 3 + 2] = lerp(L[2], L[5], u) + (rng() - 0.5) * 0.08;
      dat[i * 3] = rng(); dat[i * 3 + 1] = L[6] * rng.range(0.9, 1.05); dat[i * 3 + 2] = rng(); go[i * 2] = L[7] || 0; go[i * 2 + 1] = L[8] || 0;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aFall', new THREE.BufferAttribute(dat, 3)); g.setAttribute('aGo', new THREE.BufferAttribute(go, 2));
    g.computeBoundingSphere(); g.boundingSphere.radius += 6;
    const U = this.U = { uT: { value: 0 }, uAmt: { value: 0.1 } };
    const m = new THREE.PointsMaterial({ color, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'uniform float uT; uniform float uAmt; attribute vec3 aFall; attribute vec2 aGo;\n' + s.vertexShader.replace('#include <begin_vertex>', `
        float ft = sqrt(aFall.y / 4.2), ph = fract(uT / ft + aFall.x), on = step(aFall.z, uAmt);
        vec3 transformed = position; transformed.y -= aFall.y * ph * ph + (1.0 - on) * 60.0; transformed.xz += aGo * ph * ph;
        transformed.x += sin(aFall.x * 40.0) * 0.12 * ph; transformed.z += cos(aFall.x * 57.0) * 0.12 * ph;`);
    };
    this.pts = new THREE.Points(g, m); this.pts.name = name; this.amt = 0; this.base = 0.06; parent.add(this.pts);
  }
  /** More of it for a while. */
  shake(k) { if (k > this.amt) this.amt = Math.min(1, k); }
  update(dt, gust = 0) { this.U.uT.value += dt; this.amt = Math.max(0, this.amt - dt * 0.28); this.U.uAmt.value = Math.min(1, this.base + gust * 0.18 + this.amt); }
}
export { mergeSed };
