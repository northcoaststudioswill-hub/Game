// Hollowfolk anatomy: one species template, many individuals.
//
// A definition (see roster.js) gives proportions and features; this file turns it into
//   - a skeleton in bind pose (character space: feet at the origin, facing +z, about 0.7-0.85 m tall)
//   - sculpted distance fields for three parts: the body (torso with its chambers, neck, shoulders,
//     arms, hips, legs, feet), the head (with recessed eye sockets, brows and mouth) and the hands
//   - labelled components, so skin weights follow anatomy (the torso stays rigid around its chamber)
//   - variant fields for the facial expressions and for breathing
//
// The chamber is not painted on: tunnels are subtracted right through the torso, so it has inner
// walls, wall thickness and rounded lips, and you can see through it from in front or behind.

import { slice, runSync } from './mesher.js';
import { ellipsoid, ellipsoidR, cone, tunnel, smin, smax, rot, fbm3 } from './sdf.js';

const deg = Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Fill a definition with species defaults (proportions are in metres). */
export function withDefaults(d) {
  const o = JSON.parse(JSON.stringify(d));
  const def = (obj, key, val) => { if (obj[key] === undefined) obj[key] = val; };
  def(o, 'seed', 1); def(o, 'legLen', 0.20); def(o, 'hipW', 0.056);
  o.torso = o.torso || {}; const T = o.torso;
  def(T, 'w', 0.25); def(T, 'h', 0.30); def(T, 'd', 0.19); def(T, 'pear', 0.15); def(T, 'lean', 0); def(T, 'lump', 0.006);
  T.hole = T.hole || {}; def(T.hole, 'rx', 0.055); def(T.hole, 'ry', 0.066); def(T.hole, 'ox', 0); def(T.hole, 'oy', -0.01); def(T.hole, 'tilt', 0); def(T.hole, 'flare', 0.8);
  def(T, 'extra', []); def(T, 'ridges', 0);
  o.neck = o.neck || {}; def(o.neck, 'len', 0.035); def(o.neck, 'r', 0.040);
  o.head = o.head || {}; const H = o.head;
  def(H, 'w', 0.215); def(H, 'h', 0.20); def(H, 'd', 0.195); def(H, 'elong', 0); def(H, 'flat', 0); def(H, 'jaw', 1); def(H, 'crest', 0);
  def(H, 'eyeR', 0.027); def(H, 'eyeX', 0.043); def(H, 'eyeY', -0.004); def(H, 'mouthW', 0.040); def(H, 'cheek', 1); def(H, 'brow', 1); def(H, 'tilt', 0);
  o.arm = o.arm || {}; const A = o.arm;
  def(A, 'upper', 0.115); def(A, 'fore', 0.14); def(A, 'r', 0.030); def(A, 'foreR', 0.026); def(A, 'wristR', 0.020); def(A, 'spread', 24);
  o.hand = o.hand || {}; def(o.hand, 'fingers', 3); def(o.hand, 'len', 0.052); def(o.hand, 'r', 0.0110); def(o.hand, 'palm', 0.042);
  o.leg = o.leg || {}; def(o.leg, 'r', 0.040); def(o.leg, 'shinR', 0.030); def(o.leg, 'footL', 0.135); def(o.leg, 'footW', 0.078);
  return o;
}

/** Skeleton in bind pose. Rotations are identity at bind; positions are character space. */
export function skeleton(d) {
  const hipY = d.legLen, T = d.torso;
  const waist = [0, hipY + 0.03, 0];
  const torsoC = [0, hipY + T.h * 0.48, 0];
  const neckBase = [0, hipY + T.h - 0.015, -0.004];
  const headPivot = add(neckBase, [0, d.neck.len, 0.004]);
  const shY = hipY + T.h * 0.76, shX = T.w * 0.44;
  const B = [];
  const bone = (name, parent, pos, extra = {}) => { B.push({ name, parent, pos, ...extra }); return pos; };
  bone('root', null, [0, 0, 0]);
  bone('pelvis', 'root', [0, hipY, 0]);
  bone('torso', 'pelvis', waist);
  bone('neck', 'torso', neckBase);
  bone('head', 'neck', headPivot);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    const sh = [s * shX, shY, -0.004];
    const a = d.arm.spread * deg;
    const dir1 = norm([s * Math.sin(a), -Math.cos(a), 0.0]);
    const el = add(sh, mul(dir1, d.arm.upper));
    const dir2 = norm([s * Math.sin(a * 0.7), -Math.cos(a * 0.7), 0.16]);
    const wr = add(el, mul(dir2, d.arm.fore));
    bone('shoulder' + S, 'torso', sh);
    bone('elbow' + S, 'shoulder' + S, el);
    bone('wrist' + S, 'elbow' + S, wr);
    // fingers: spread across the front of the hand, the outermost one set apart like a thumb
    const n = d.hand.fingers, palmEnd = add(wr, mul(dir2, d.hand.palm));
    for (let f = 0; f < n; f++) {
      const thumb = f === n - 1 && n >= 3;
      const u = n === 1 ? 0 : f / (n - 1) - 0.5;
      const base = thumb ? add(wr, add(mul(dir2, d.hand.palm * 0.45), [0, 0, 0.024])) : add(palmEnd, [s * u * 0.004, 0, u * 0.03]);
      const fdir = thumb ? norm(add(mul(dir2, 0.6), [-s * 0.15, 0, 0.75])) : norm(add(dir2, [s * 0.05 * u, 0, u * 0.35]));
      const L = d.hand.len * (thumb ? 0.72 : 1 - 0.12 * Math.abs(u) * 2);
      const mid = add(base, mul(fdir, L * 0.52)), tip = add(base, mul(fdir, L));
      bone(`f${f}a${S}`, 'wrist' + S, base, { tip: mid });
      bone(`f${f}b${S}`, `f${f}a${S}`, mid, { tip, end: true });
    }
    const hip = [s * d.hipW, hipY, 0];
    const knee = [s * (d.hipW + 0.003), hipY * 0.5, 0.012];
    const ankle = [s * (d.hipW + 0.006), 0.048, 0];
    bone('hip' + S, 'pelvis', hip);
    bone('knee' + S, 'hip' + S, knee);
    bone('ankle' + S, 'knee' + S, ankle, { tip: [s * (d.hipW + 0.008), 0.02, d.leg.footL * 0.62] });
  }
  const byName = Object.fromEntries(B.map((b) => [b.name, b]));
  for (const b of B) {
    // segment to the first child (or the given tip) for skin weights
    const child = B.find((c) => c.parent === b.name && !c.name.startsWith('f'));
    b.tip = b.tip || (child ? child.pos : b.pos);
  }
  return { bones: B, byName, torsoC, neckBase, headPivot };
}

/** Component fields. Each: { f, bones: [names] } — f is a distance field; bones the chain it skins to. */
export function bodyParts(d, sk, opt = {}) {
  const T = d.torso, hipY = d.legLen, k = sk.byName, breathe = opt.breathe || 0;
  const g = 1 + 0.035 * breathe;
  const tc = sk.torsoC;
  // ---- torso: a belly mass and a chest mass, a little asymmetric, with the chambers pushed through
  const lean = rot(0, T.lean, 0);
  const belly = ellipsoidR(tc[0], tc[1] - T.h * 0.12, tc[2] + 0.004, T.w * 0.5 * (1 + T.pear * 0.5) * g, T.h * 0.42 * g, T.d * 0.5 * g, lean);
  const chest = ellipsoidR(tc[0], tc[1] + T.h * 0.18, tc[2] - 0.006, T.w * 0.46 * (1 - T.pear * 0.4) * g, T.h * 0.34 * g, T.d * 0.45 * g, lean);
  const hips = ellipsoid(0, hipY + 0.012, 0, d.hipW + d.leg.r * 0.95, 0.055, T.d * 0.40);
  const tunnels = [tunnel({ c: [T.hole.ox, tc[1] + T.hole.oy, 0], rx: T.hole.rx * (1 + 0.06 * breathe), ry: T.hole.ry * (1 + 0.06 * breathe), tilt: T.hole.tilt, flare: T.hole.flare, half: T.d * 0.5 })];
  for (const e of T.extra) tunnels.push(tunnel({ c: [e.x, tc[1] + e.y, e.z || 0], rx: e.rx, ry: e.ry, tilt: e.tilt || 0, flare: e.flare ?? 0.9, half: T.d * 0.45, dir: e.dir }));
  const seed = d.seed;
  const lumpA = T.lump;
  const ridges = [];
  for (let i = 0; i < T.ridges; i++) {
    // growth ridges: low arcs over the shoulders and across the back, laid down with age
    const a = (i - (T.ridges - 1) / 2) * 0.55;
    const y = tc[1] + T.h * (0.30 - 0.06 * Math.abs(a));
    ridges.push(cone([-T.w * 0.38, y, -T.d * 0.22 + a * 0.02], [T.w * 0.38, y + a * 0.01, -T.d * 0.22 - a * 0.02], 0.007, 0.007));
  }
  // a raised lip around each mouth of the chamber, front and back
  const rims = [{ x: T.hole.ox, y: tc[1] + T.hole.oy, rx: T.hole.rx, ry: T.hole.ry, tilt: T.hole.tilt }, ...T.extra.map((e) => ({ x: e.x, y: tc[1] + e.y, rx: e.rx, ry: e.ry, tilt: e.tilt || 0 }))];
  const rimF = (x, y, z) => {
    if (Math.abs(z) < T.d * 0.25) return 1;
    let v = 1e9;
    for (const r of rims) {
      const c = Math.cos(r.tilt), s = Math.sin(r.tilt), px = x - r.x, py = y - r.y;
      const a = px * c + py * s, b = py * c - px * s;
      const e = (Math.sqrt((a * a) / (r.rx * r.rx) + (b * b) / (r.ry * r.ry)) - 1.32) * Math.min(r.rx, r.ry);
      const zf = Math.abs(z) - T.d * 0.40;
      v = Math.min(v, Math.hypot(e, zf) - 0.010);
    }
    return v;
  };
  const collar = cone([-T.w * 0.30, tc[1] + T.h * 0.40, T.d * 0.12], [T.w * 0.30, tc[1] + T.h * 0.40, T.d * 0.12], 0.008, 0.008);
  const torso = (x, y, z) => {
    let v = smin(belly(x, y, z), chest(x, y, z), 0.07);
    v = smin(v, rimF(x, y, z), 0.016);
    v = smin(v, collar(x, y, z), 0.02);
    for (const r of ridges) v = smin(v, r(x, y, z) - 0.0, 0.012);
    if (Math.abs(v) < 0.03) v += (fbm3(x * 18 + seed, y * 18, z * 18) - 0.5) * lumpA;
    for (const t of tunnels) v = smax(v, -t(x, y, z), 0.022);
    return v;
  };
  const neckF = cone(add(sk.neckBase, [0, -0.03, 0]), add(sk.headPivot, [0, 0.02, 0.004]), d.neck.r, d.neck.r * 0.85);
  const parts = [
    { name: 'torso', f: torso, bones: ['torso'] },
    { name: 'hips', f: hips, bones: ['pelvis'] },
    { name: 'neck', f: neckF, bones: ['neck'] },
  ];
  for (const S of ['L', 'R']) {
    const s = S === 'L' ? 1 : -1;
    const sh = k['shoulder' + S].pos, el = k['elbow' + S].pos, wr = k['wrist' + S].pos;
    const A = d.arm;
    const cap = ellipsoid(sh[0] - s * 0.006, sh[1] + 0.006, sh[2], A.r * 1.25, A.r * 1.1, A.r * 1.15);
    const up = cone(sh, el, A.r, A.r * 0.86);
    const fore = cone(el, wr, A.foreR * 1.05, A.wristR);
    // a cuff of thicker tissue at the wrist that the hand grows out of
    const cuff = ellipsoid(wr[0], wr[1], wr[2], A.wristR * 1.35, A.wristR * 1.35, A.wristR * 1.35);
    parts.push({ name: 'shoulder' + S, f: cap, bones: ['torso', 'shoulder' + S] });
    parts.push({ name: 'upper' + S, f: up, bones: ['shoulder' + S] });
    parts.push({ name: 'fore' + S, f: (x, y, z) => smin(fore(x, y, z), cuff(x, y, z), 0.02), bones: ['elbow' + S] });
    const hp = k['hip' + S].pos, kn = k['knee' + S].pos, an = k['ankle' + S].pos;
    const L = d.leg;
    const thigh = cone(hp, kn, L.r, L.r * 0.82);
    const shin = cone(kn, an, L.r * 0.80, L.shinR);
    const fx = an[0] + s * 0.004, fl = L.footL, fw = L.footW;
    const foot = ellipsoid(fx, 0.026, fl * 0.24, fw * 0.5, 0.032, fl * 0.5);
    const heel = ellipsoid(fx, 0.03, -0.01, fw * 0.4, 0.034, 0.04);
    const toes = [];
    for (let t = 0; t < 3; t++) toes.push(ellipsoid(fx + s * (t - 1) * fw * 0.28, 0.018, fl * 0.62, fw * 0.17, 0.02, 0.026));
    const footF = (x, y, z) => {
      let v = smin(foot(x, y, z), heel(x, y, z), 0.03);
      for (const t of toes) v = smin(v, t(x, y, z), 0.012);
      return smax(v, -y + 0.001, 0.006);                  // a flat sole
    };
    parts.push({ name: 'thigh' + S, f: thigh, bones: ['hip' + S] });
    parts.push({ name: 'shin' + S, f: shin, bones: ['knee' + S] });
    parts.push({ name: 'foot' + S, f: footF, bones: ['ankle' + S] });
  }
  if (d.gear && d.gear.harness) parts.push(...harness(d, sk, torso, hips));
  return parts;
}

/**
 * A worker's harness: a woven belt round the hips and a strap over the right shoulder, laid on the
 * body's surface, with a mallet and a chisel hanging at the belt. Hard-edged against the body (it is
 * not flesh) and painted fibre-brown.
 */
function harness(d, sk, torso, hips) {
  const T = d.torso, hipY = d.legLen, tc = sk.torsoC;
  const body = (x, y, z) => smin(torso(x, y, z), hips(x, y, z), 0.05);
  const ring = (pts, r) => {
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; segs.push({ f: cone(a, b, r, r), c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + r }); }
    return (x, y, z, cap = 1e9) => { let v = cap; for (const s of segs) { if (Math.hypot(x - s.c[0], y - s.c[1], z - s.c[2]) - s.R > v) continue; v = Math.min(v, s.f(x, y, z)); } return v; };
  };
  const lay = (p, out) => { const q = onSurface(body, p); const g = gradAt(body, q); return [q[0] + g[0] * out, q[1] + g[1] * out, q[2] + g[2] * out]; };
  // belt: an ellipse at the waist, below the chamber
  const by = hipY + 0.045, belt = [];
  for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; belt.push(lay([Math.sin(a) * T.w * 0.6, by + 0.006 * Math.sin(a * 2), Math.cos(a) * T.d * 0.6], 0.004)); }
  // shoulder strap: from the belt at the front right, up over the right shoulder, down the back
  const strap = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, a = (u - 0.5) * Math.PI;            // -90 (front) .. +90 (back) over the shoulder
    strap.push(lay([-T.w * (0.37 + 0.04 * Math.cos(a)), tc[1] + T.h * (0.05 + 0.50 * Math.cos(a)), Math.sin(-a) * T.d * 0.7], 0.004));
  }
  const fBelt = ring(belt, 0.0085), fStrap = ring(strap, 0.0072);
  // mallet at the left hip, chisel at the right
  const mx = T.w * 0.42, mh = [mx, by - 0.01, 0.03], ml = [mx + 0.012, by - 0.11, 0.045];
  const handle = cone(mh, ml, 0.0065, 0.0075), head = ellipsoidR(ml[0], ml[1] - 0.012, ml[2], 0.024, 0.017, 0.017, rot(0.3, 0, 0.1));
  const cx = -T.w * 0.44, c0 = [cx, by - 0.005, 0.0], c1 = [cx - 0.01, by - 0.095, 0.006];
  const chisel = cone(c0, c1, 0.0075, 0.0035);
  const gear = (x, y, z, cap) => fStrap(x, y, z, fBelt(x, y, z, cap));
  return [
    { name: 'harness', f: gear, bones: ['torso'], paint: '#5a4632', rough: 0.95, hard: true },
    { name: 'mallet', f: (x, y, z) => smin(handle(x, y, z), head(x, y, z), 0.006), bones: ['pelvis'], paint: '#6b4a2f', rough: 0.8, hard: true },
    { name: 'chisel', f: chisel, bones: ['pelvis'], paint: '#8e8a7c', rough: 0.55, hard: true },
  ];
}
function gradAt(f, p) {
  const e = 0.0005, [x, y, z] = p, gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
  const l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l];
}

/** Blend radii between components (how softly they flow into one another). */
const BLEND = { torso: 0.05, hips: 0.05, neck: 0.03, shoulderL: 0.03, shoulderR: 0.03, upperL: 0.022, upperR: 0.022, foreL: 0.016, foreR: 0.016, thighL: 0.035, thighR: 0.035, shinL: 0.018, shinR: 0.018, footL: 0.018, footR: 0.018 };

/** The union of components (what gets meshed). */
export function unionField(parts) {
  const k = parts.map((p) => (p.hard ? 0.003 : BLEND[p.name] ?? 0.02));
  return (x, y, z) => {
    let v = 1e9;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i], b = p.box;
      if (b) {
        // a part whose box is further than the blend radius beyond the current surface cannot change it
        const dx = Math.max(b[0] - x, 0, x - b[3]), dy = Math.max(b[1] - y, 0, y - b[4]), dz = Math.max(b[2] - z, 0, z - b[5]);
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) > v + k[i]) continue;
      }
      v = smin(v, p.f(x, y, z, v + k[i]), k[i]);
    }
    return v;
  };
}

/** Same as unionField with a blend radius per part given by kf(part). */
export function unionK(parts, kf) { const save = parts.map((p) => p.name); parts.forEach((p) => { p._k = kf(p); }); return unionWith(parts); }
function unionWith(parts) {
  return (x, y, z) => {
    let v = 1e9;
    for (const p of parts) {
      const b = p.box;
      if (b) { const dx = Math.max(b[0] - x, 0, x - b[3]), dy = Math.max(b[1] - y, 0, y - b[4]), dz = Math.max(b[2] - z, 0, z - b[5]); if (Math.sqrt(dx * dx + dy * dy + dz * dz) > v + p._k) continue; }
      v = smin(v, p.f(x, y, z), p._k);
    }
    return v;
  };
}

/** Copy boxes from one set of parts to a matching variant set, grown a little. */
export function copyBounds(from, to, grow = 0.012) {
  to.forEach((p, i) => { const b = from[i] && from[i].box; p.box = b ? [b[0] - grow, b[1] - grow, b[2] - grow, b[3] + grow, b[4] + grow, b[5] + grow] : null; });
  return to;
}

/** Give each part a bounding box of its interior, found on a coarse grid (cheap, done once). */
export const boundParts = (...a) => runSync(boundPartsG(...a));
export function* boundPartsG(parts, min, max, cell = 0.02) {
  for (const p of parts) {
    if (performance.now() > slice.deadline) yield;
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let x = min[0]; x <= max[0]; x += cell) { if (performance.now() > slice.deadline) yield; for (let y = min[1]; y <= max[1]; y += cell) for (let z = min[2]; z <= max[2]; z += cell) {
      if (p.f(x, y, z) < cell) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
    } }
    const m = cell * 1.5;
    p.box = b[0] > b[3] ? null : [b[0] - m, b[1] - m, b[2] - m, b[3] + m, b[4] + m, b[5] + m];
  }
  return parts;
}

// ------------------------------------------------------------------ head
/** Head field in character space. o: expression variant { browUp, browKnit, browSad, smile, frown, open, wide } */
export function headParts(d, sk, o = {}) {
  const H = d.head, p = sk.headPivot;
  const hy = p[1] + H.h * 0.42, hz = p[2] + 0.004;
  const el = 1 + H.elong, fl = 1 - H.flat * 0.3;
  // skull: long toward the back, a flatter face plane in front, cheekbones, a muzzle and chin
  const cran = ellipsoid(0, hy + 0.016 * el + H.elong * 0.03, hz - 0.018, H.w * 0.47, H.h * 0.5 * el * fl, H.d * 0.53);
  const face = ellipsoid(0, hy - 0.022, hz + 0.026, H.w * 0.41, H.h * 0.34, H.d * 0.37);
  const ex = H.eyeX, ey = hy + H.eyeY, er = H.eyeR, sm = o.smile || 0;
  const cheekY = ey - er * 1.25 + 0.005 * sm, cheekZ = hz + H.d * 0.33 + 0.003 * sm;
  const cheeks = [1, -1].map((s) => ellipsoid(s * ex * 1.28, cheekY, cheekZ, 0.030 * H.cheek, 0.019 * H.cheek, 0.024));
  const muzzle = ellipsoid(0, hy - 0.052, hz + 0.050, 0.040 * H.jaw, 0.030, 0.036);
  const chin = ellipsoid(0, hy - 0.076, hz + 0.046, 0.026 * H.jaw, 0.018, 0.026);
  // the back of the skull: two soft occipital lobes over a nape, so the head is not a ball from behind
  const occ = [1, -1].map((s) => ellipsoid(s * H.w * 0.15, hy - 0.004, hz - H.d * 0.30, H.w * 0.24, H.h * 0.30, H.d * 0.26));
  const nape = ellipsoid(0, hy - H.h * 0.30, hz - H.d * 0.18, H.w * 0.20, H.h * 0.16, H.d * 0.20);
  const crest = H.crest ? ellipsoid(0, hy + H.h * 0.40 * el, hz - 0.035, 0.016, 0.045 * H.crest, 0.085) : null;
  // brows: a firm ridge over each socket; up, knit (inner ends down), sad (inner ends up)
  const brows = [1, -1].map((s) => {
    const up = 0.014 * (o.browUp || 0) - 0.009 * (o.browKnit || 0) + 0.005 * (o.browSad || 0);
    const roll = s * (0.42 * (o.browKnit || 0) - 0.45 * (o.browSad || 0));
    return ellipsoidR(s * ex * 1.04, ey + er * 1.12 + up, hz + H.d * 0.40, 0.036 * H.brow, 0.0125 * H.brow, 0.019, rot(0, 0, roll));
  });
  const sockets = [1, -1].map((s) => ellipsoid(s * ex, ey, hz + H.d * 0.45, er * 1.20 + 0.004 * (o.wide || 0), er * 1.28 + 0.006 * (o.wide || 0), er * 1.18));
  // resonance ports: a small rimmed opening on each side of the head, where the voice chambers vent
  const portC = [1, -1].map((s) => [s * H.w * 0.46, hy - 0.004, hz - 0.012]);
  const portRim = portC.map((c) => ellipsoid(c[0], c[1], c[2], 0.016, 0.021, 0.018));
  const portPit = portC.map((c) => ellipsoid(c[0] * 1.06, c[1], c[2], 0.0115, 0.0155, 0.012));
  // mouth: a wide soft crease that follows the face, its corners lifting in a smile and falling in a
  // frown, over a slight lower lip; open pushes a cavity in. The crease's points are laid on the face.
  const fr = o.frown || 0, op = o.open || 0;
  const my = hy - 0.048, mw = H.mouthW * (1 + 0.18 * sm - 0.1 * fr);
  const mz = hz + H.d * 0.40 + 0.012;
  const lipL = ellipsoid(0, my - 0.010 - 0.006 * op, mz - 0.010, mw * 0.62, 0.0085, 0.012);
  const cavity = op ? ellipsoid(0, my - 0.003 - 0.004 * op, mz - 0.004, mw * (0.55 + 0.1 * sm), 0.0135 * op, 0.026) : null;
  const base = (x, y, z) => {
    let v = smin(cran(x, y, z), face(x, y, z), 0.045);
    for (const c of cheeks) v = smin(v, c(x, y, z), 0.022);
    v = smin(v, muzzle(x, y, z), 0.03);
    v = smin(v, chin(x, y, z), 0.02);
    v = smin(v, lipL(x, y, z), 0.012);
    for (const q of occ) v = smin(v, q(x, y, z), 0.03);
    v = smin(v, nape(x, y, z), 0.04);
    if (crest) v = smin(v, crest(x, y, z), 0.03);
    if (z > hz && y > ey - 0.01) for (const b of brows) v = smin(v, b(x, y, z), 0.016);
    if (Math.abs(x) > H.w * 0.28) for (const r of portRim) v = smin(v, r(x, y, z), 0.014);
    return v;
  };
  // the crease: 9 points across the mouth, curved by the expression, each placed on the face surface
  const crease = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 4 - 1, au = Math.abs(u);
    const yy = my + (0.011 * sm - 0.009 * fr) * au * au - 0.0025 * sm * (1 - au * au) + 0.002 * fr * (1 - au * au);
    const p = onSurface(base, [u * mw, yy, mz + 0.02]);
    crease.push(p);
  }
  const groove = [];
  for (let i = 0; i < 8; i++) {
    const ra = 0.0036 + 0.0016 * (1 - Math.abs((i + 0.5) / 4 - 1)), rb = 0.0036 + 0.0016 * (1 - Math.abs((i + 1.5) / 4 - 1));
    groove.push(cone(crease[i], crease[i + 1], ra, rb));
  }
  // dimples at the corners, deeper when smiling
  const dimples = [crease[0], crease[8]].map((c) => ellipsoid(c[0] * 1.04, c[1] + 0.002 * sm, c[2], 0.005 + 0.002 * sm, 0.005 + 0.002 * sm, 0.006));
  // detail is only evaluated near where it is (each cut is gated by a box around it)
  const mBox = [mw + 0.016, 0.03, mz - 0.05];
  const f = (x, y, z) => {
    let v = base(x, y, z);
    if (v > 0.03) return v;
    if (z > hz && Math.abs(y - ey) < er * 1.6 + 0.012) for (const s of sockets) v = smax(v, -s(x, y, z), 0.010);
    if (Math.abs(x) > H.w * 0.3 && Math.abs(y - (hy - 0.004)) < 0.03) for (const q of portPit) v = smax(v, -q(x, y, z), 0.006);
    if (Math.abs(x) < mBox[0] && Math.abs(y - my) < mBox[1] && z > mBox[2]) {
      for (const gr of groove) v = smax(v, -gr(x, y, z), 0.004);
      for (const dm of dimples) v = smax(v, -dm(x, y, z), 0.004);
      if (cavity) v = smax(v, -cavity(x, y, z), 0.008);
    }
    return v;
  };
  const eyes = [1, -1].map((s) => ({ c: [s * ex, ey, hz + H.d * 0.45 - er * 1.18 - er * 0.10], r: er }));
  return { f, eyes, center: [0, hy, hz], mouth: [0, my, mz] };
}

/** Walk a point onto a field's zero surface along the gradient. */
function onSurface(f, p) {
  let [x, y, z] = p;
  for (let i = 0; i < 24; i++) {
    const d = f(x, y, z); if (Math.abs(d) < 1e-5) break;
    const e = 0.0005, gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    x -= gx / l * d; y -= gy / l * d; z -= gz / l * d;
  }
  return [x, y, z];
}

export const EXPRESSIONS = ['browUp', 'browKnit', 'browSad', 'smile', 'frown', 'open', 'wide'];

// ------------------------------------------------------------------ hands
export function handParts(d, sk, S) {
  const k = sk.byName, wr = k['wrist' + S].pos, el = k['elbow' + S].pos;
  const dir = norm([wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]]);
  const pc = add(wr, mul(dir, d.hand.palm * 0.55));
  const s = S === 'L' ? 1 : -1;
  // palm: flattened across the hand's width (which runs front-back when the arm hangs)
  const palm = ellipsoid(pc[0], pc[1], pc[2] + 0.004, d.hand.palm * 0.36, d.hand.palm * 0.62, d.hand.palm * 0.55);
  const parts = [{ name: 'palm', f: (x, y, z) => smin(palm(x, y, z), ellipsoid(wr[0], wr[1], wr[2], d.arm.wristR * 1.05, d.arm.wristR * 1.05, d.arm.wristR * 1.05)(x, y, z), 0.015), bones: ['wrist' + S] }];
  for (let f = 0; f < d.hand.fingers; f++) {
    const a = k[`f${f}a${S}`], b = k[`f${f}b${S}`], r = d.hand.r * (f === d.hand.fingers - 1 ? 1.12 : 1);
    parts.push({ name: 'f' + f + 'a', f: cone(a.pos, b.pos, r * 1.08, r * 0.95), bones: [`f${f}a${S}`] });
    // the last segment ends in a broad soft pad
    const t = b.tip, pad = ellipsoid(t[0], t[1], t[2], r * 1.05, r * 1.05, r * 1.05);
    const seg = cone(b.pos, t, r * 0.95, r * 0.9);
    parts.push({ name: 'f' + f + 'b', f: (x, y, z) => smin(seg(x, y, z), pad(x, y, z), 0.006), bones: [`f${f}b${S}`] });
  }
  const f = (x, y, z) => { let v = 1e9; for (const p of parts) v = smin(v, p.f(x, y, z), p.name === 'palm' ? 0.012 : 0.008); return v; };
  return { parts, f };
}
