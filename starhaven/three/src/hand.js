'use strict';
// Starhaven (3D): hands. One hand, made once and worn by everybody: a wrist, a palm with its pads (the thumb's mound, the heel,
// the row under the fingers), four fingers of three bones each and a thumb set across from them, nails, and one skin over all of
// it, bent by its joints. It is modelled as a RIGHT hand hanging at a side, one unit from wrist to fingertip: the fingers down
// (-y), the thumb forward (+z), the palm toward the body (+x). A left hand is its mirror. There is a woman's, a man's, an old
// and a child's; each is made the first time somebody needs it, and after that shared.
// A pose is how far each joint is bent. Round a handle nobody guesses: each finger closes until it touches (wrap, below).
(function (S) {
  const HA = S.hand = {}, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // ---- the four kinds. r: how thick the fingers are; palm: how broad; len: how long the fingers; knob: how much the joints show
  const KIND = { woman: { r: 0.94, palm: 0.95, len: 1.03, knob: 0, size: 0.106 }, man: { r: 1.12, palm: 1.08, len: 0.99, knob: 0.35, size: 0.11 }, elder: { r: 1.02, palm: 1.02, len: 0.98, knob: 1, size: 0.108 }, child: { r: 1.18, palm: 1.04, len: 0.86, knob: 0, size: 0.108 } };
  const FINGERS = [   // index, middle, ring, little: the knuckle, how it splays in the open hand, its three bones
    { k: [-0.016, -0.458, 0.14], spl: 0.1, l: [0.245, 0.15, 0.112], r: 1 }, { k: [-0.026, -0.472, 0.046], spl: 0.02, l: [0.268, 0.17, 0.117], r: 1.03 },
    { k: [-0.02, -0.452, -0.047], spl: -0.06, l: [0.25, 0.16, 0.115], r: 0.97 }, { k: [-0.004, -0.41, -0.133], spl: -0.16, l: [0.195, 0.115, 0.1], r: 0.86 }];
  const THUMB = { c: [0.04, -0.115, 0.088], l: [0.245, 0.175, 0.13] };
  // the thumb's own frame: along its bone, with its bend carrying it across the palm toward the little finger
  { const d = V(0.3, -0.66, 0.69).normalize(), e = V(0.72, -0.1, -0.68); e.addScaledVector(d, -e.dot(d)).normalize(); const y = d.clone().negate(), z = V().crossVectors(e, y); THUMB.q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, y, z)); THUMB.d = d; }
  const R0 = [0.0455, 0.041, 0.0365, 0.0295], T0 = [0.066, 0.053, 0.046, 0.033];

  // ---- the joints, hung from a wrist. scale: metres from wrist to fingertip; side: 1 the right hand, -1 the left
  function joints(wr, K, scale, side) {
    const g = (up, x, y, z) => { const o = new THREE.Group(); o.position.set(x * scale * side, y * scale, z * scale); up.add(o); return o; };
    const fingers = FINGERS.map(F => { const base = g(wr, F.k[0], F.k[1], F.k[2] * K.palm), mid = g(base, 0, -F.l[0] * K.len, 0), tip = g(mid, 0, -F.l[1] * K.len, 0); return { base, mid, tip }; });
    const tb = g(wr, THUMB.c[0], THUMB.c[1], THUMB.c[2] * K.palm), tm = g(tb, 0, -THUMB.l[0], 0), tt = g(tm, 0, -THUMB.l[1] * K.len, 0);
    return { fingers, thumb: { base: tb, mid: tm, tip: tt }, side, bones: [wr, ...fingers.flatMap(f => [f.base, f.mid, f.tip]), tb, tm, tt] };
  }
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), mir = (q, s) => { if (s < 0) { q.y = -q.y; q.z = -q.z; } return q; };
  // a pose is 21 numbers: for each finger how far it is bent at the knuckle, the middle and the end joint, and how far it leans
  // toward the thumb; then the thumb: across the palm, out to the side, turned, and its two joints
  function apply(j, p) {
    for (let f = 0; f < 4; f++) { const q = j.fingers[f], o = f * 4, a = p[o]; q.base.quaternion.copy(mir(_q.setFromEuler(_e.set(-p[o + 3] * (1 - 0.75 * Math.min(1, Math.max(0, a) / 1.4)), 0, a)), j.side)); q.mid.rotation.set(0, 0, p[o + 1] * j.side); q.tip.rotation.set(0, 0, p[o + 2] * j.side); }
    const t = j.thumb; _q.setFromEuler(_e.set(p[17], p[18], p[16])); _q.premultiply(THUMB.q); t.base.quaternion.copy(mir(_q, j.side)); t.mid.rotation.set(0, 0, p[19] * j.side); t.tip.rotation.set(0, 0, p[20] * j.side);
  }
  const P = (i, m, r, l, t) => Float32Array.from([...i, ...m, ...r, ...l, ...t]);
  const BIND = P(...FINGERS.map(F => [0, 0, 0, F.spl]), [0, 0, 0, 0, 0]);

  // ---- the skin
  const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))), dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h); };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const made = new Map();
  function skin(kind, fine) {   // the right hand's shape: points, normals, tints, and which joints move each point. Hers is finer than the others'
    const cells = Math.round(((S.gfx.T && S.gfx.T.hand) || 520) * (fine ? 0.1 : 0.078)), key = kind + cells; if (made.has(key)) return made.get(key);
    const K = KIND[kind], w = K.palm, root = new THREE.Group(), J = joints(root, K, 1, 1); apply(J, BIND); root.updateMatrixWorld(true);
    const at = (o, y) => { const v = V(0, -(y || 0), 0).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };
    const chain = (q, l, r) => { const a = at(q.base), b = at(q.mid), c = at(q.tip), d = at(q.tip, l[2] - r[3] * 0.9); return { a, b, c, d, r, l, dir: V(d[0] - a[0], d[1] - a[1], d[2] - a[2]).normalize() }; };
    const fing = J.fingers.map((q, f) => chain(q, FINGERS[f].l.map(l => l * K.len), R0.map(r => r * K.r * FINGERS[f].r))), th = chain(J.thumb, [THUMB.l[0], THUMB.l[1] * K.len, THUMB.l[2] * K.len], T0.map(r => r * (0.35 + 0.65 * K.r)));
    const dig = (c, x, y, z) => { const r = c.r; let v = Math.min(cone(x, y, z, c.a, c.b, r[0], r[1]), cone(x, y, z, c.b, c.c, r[1], r[2]), cone(x, y, z, c.c, c.d, r[2], r[3])); if (K.knob > 0.1) { v = smin(v, Math.hypot(x - c.b[0], y - c.b[1], z - c.b[2]) - r[1] * (1 + 0.14 * K.knob), 0.02); v = smin(v, Math.hypot(x - c.c[0], y - c.c[1], z - c.c[2]) - r[2] * (1 + 0.1 * K.knob), 0.02); } return v; };
    // the palm: a bone to each knuckle, the wrist, the heel, the row of pads under the fingers, and the thumb's mound
    const M = [[[0.0, -0.05, 0.062], 0.056], [[-0.006, -0.04, 0.024], 0.058], [[-0.004, -0.04, -0.02], 0.056], [[0.004, -0.06, -0.058], 0.052]].map(([a, r], f) => [[a[0], a[1], a[2] * w], FINGERS[f].k.map((q, i) => i === 2 ? q * w : q), r, 0.049 * FINGERS[f].r * (0.5 + 0.5 * K.r)]);
    M.push([[0, 0.1, 0.032 * w], [0, -0.05, 0.05 * w], 0.066, 0.07], [[0, 0.1, -0.032 * w], [0, -0.05, -0.05 * w], 0.066, 0.07], [[0.038, -0.12, -0.082 * w], [0.03, -0.35, -0.108 * w], 0.054, 0.04], [[0.026, -0.405, 0.125 * w], [0.028, -0.37, -0.1 * w], 0.042, 0.038], [[0.05, -0.12, 0.06 * w], th.b, 0.058, 0.05]);
    const palm = (x, y, z) => { let v = 9; for (const m of M) v = smin(v, cone(x, y, z, m[0], m[1], m[2], m[3]), 0.06); return v; };
    const field = (x, y, z) => { let f = 9; for (const c of fing) f = Math.min(f, dig(c, x, y, z)); f = smin(f, palm(x, y, z), 0.04); return smin(f, dig(th, x, y, z), 0.035); };
    // surface nets, but only where the surface can be: a block of cells whose middle is far from it is passed over
    const cs = 1 / cells, cy = cs * 1.9 /* the fingers run along y, and need fewer rings than sides */, lo = [-0.14, -1.08, -0.34], n = [0.52, 1.28, 0.86].map((q, i) => Math.ceil(q / (i === 1 ? cy : cs) / 4) * 4 + 1), id = (i, j, l) => i + n[0] * (j + n[1] * l), val = new Float32Array(n[0] * n[1] * n[2]).fill(1);
    for (let l = 0; l < n[2]; l += 4) for (let j = 0; j < n[1]; j += 4) for (let i = 0; i < n[0]; i += 4) { const c = field(lo[0] + (i + 1.5) * cs, lo[1] + (j + 1.5) * cy, lo[2] + (l + 1.5) * cs), far = Math.abs(c) > cs * 6;
      for (let e = l; e < Math.min(n[2], l + 4); e++) for (let b = j; b < Math.min(n[1], j + 4); b++) for (let a = i; a < Math.min(n[0], i + 4); a++) val[id(a, b, e)] = far ? c : field(lo[0] + a * cs, lo[1] + b * cy, lo[2] + e * cs); }
    const pos = [], ix = [], vid = new Int32Array(n[0] * n[1] * n[2]).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], C = [0, 1, 2, 3, 4, 5, 6, 7].map(q => [q & 1, q >> 1 & 1, q >> 2]), cv = new Float32Array(8);
    for (let l = 0; l < n[2] - 1; l++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { let m = 0; for (let q = 0; q < 8; q++) { cv[q] = val[id(i + C[q][0], j + C[q][1], l + C[q][2])]; if (cv[q] < 0) m |= 1 << q; } if (!m || m === 255) continue;
      let x = 0, y = 0, z = 0, k = 0; for (const [a, b] of E) { if (cv[a] < 0 === cv[b] < 0) continue; const t = cv[a] / (cv[a] - cv[b]); x += C[a][0] + (C[b][0] - C[a][0]) * t; y += C[a][1] + (C[b][1] - C[a][1]) * t; z += C[a][2] + (C[b][2] - C[a][2]) * t; k++; }
      vid[id(i, j, l)] = pos.length / 3; pos.push(lo[0] + (i + x / k) * cs, lo[1] + (j + y / k) * cy, lo[2] + (l + z / k) * cs); }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c); };
    for (let l = 1; l < n[2] - 1; l++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const v = val[id(i, j, l)] < 0;
      if (v !== val[id(i + 1, j, l)] < 0) quad(vid[id(i, j - 1, l - 1)], vid[id(i, j, l - 1)], vid[id(i, j - 1, l)], vid[id(i, j, l)], !v);
      if (v !== val[id(i, j + 1, l)] < 0) quad(vid[id(i - 1, j, l - 1)], vid[id(i - 1, j, l)], vid[id(i, j, l - 1)], vid[id(i, j, l)], !v);
      if (v !== val[id(i, j, l + 1)] < 0) quad(vid[id(i - 1, j - 1, l)], vid[id(i, j - 1, l)], vid[id(i - 1, j, l)], vid[id(i, j, l)], !v); }
    const N = pos.length / 3, nor = [], col = [], si = [], sw = [], h = cs * 0.6; const put = list => { list.sort((a, b) => b[1] - a[1]); let s = 0; for (let q = 0; q < 4; q++) s += list[q] ? list[q][1] : 0; for (let q = 0; q < 4; q++) { si.push(list[q] ? list[q][0] : 0); sw.push(list[q] ? list[q][1] / s : 0); } };
    for (let v = 0; v < N; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let a = field(x + h, y, z) - field(x - h, y, z), b = field(x, y + h, z) - field(x, y - h, z), c = field(x, y, z + h) - field(x, y, z - h); const g = Math.hypot(a, b, c) || 1; a /= g; b /= g; c /= g; nor.push(a, b, c);
      // which finger is it on, or nearest to, and how far along: each joint takes over smoothly across its own thickness
      let f = 0, fd = 9; for (let q = 0; q < 4; q++) { const e = dig(fing[q], x, y, z); if (e < fd) { fd = e; f = q; } } const td = dig(th, x, y, z), pd = palm(x, y, z), along = c2 => (x - c2.a[0]) * c2.dir.x + (y - c2.a[1]) * c2.dir.y + (z - c2.a[2]) * c2.dir.z;
      const onT = td < fd && td < pd + 0.03, F = fing[f], s = along(F), ts = along(th), T = th, r = F.r; let tint = [1, 1, 1];
      const w1 = onT ? 0 : ss(-0.05, 0.042, s) * ss(0.075, 0.0, fd), w2 = ss(-r[1], r[1] * 0.9, s - F.l[0]), w3 = ss(-r[2], r[2] * 0.9, s - F.l[0] - F.l[1]), t1 = ss(-0.03, 0.15, ts) * ss(0.1, 0.0, td) * (1 - w1), t2 = ss(-T.r[1], T.r[1] * 0.8, ts - T.l[0]), t3 = ss(-T.r[2], T.r[2] * 0.9, ts - T.l[0] - T.l[1]), o = 1 + f * 3;
      put([[0, Math.max(0, 1 - w1 - t1)], [o, w1 * (1 - w2)], [o + 1, w1 * w2 * (1 - w3)], [o + 2, w1 * w2 * w3], [13, t1 * (1 - t2)], [14, t1 * t2 * (1 - t3)], [15, t1 * t2 * t3]].filter(q => q[1] > 0.002));
      // paint: the sides of the fingers a shade deeper, so they stay four fingers when they close; warm at the tips and the knuckles
      const mul = (q, k) => { for (let i = 0; i < 3; i++) tint[i] *= 1 + (q[i] - 1) * k; }; if (!onT) { const side = c * (f === 0 ? (c > 0 ? 0 : 1) : f === 3 ? (c < 0 ? 0 : 1) : 1); mul([0.8, 0.64, 0.66], ss(0.62, 0.95, Math.abs(side)) * ss(-0.05, 0.05, s)); const kn = Math.max(...[0, F.l[0], F.l[0] + F.l[1]].map(q => ss(0.05, 0.01, Math.abs(s - q)))) * ss(0.2, 0.8, -a); mul([1, 0.86, 0.86], kn * ss(0.03, 0, fd)); mul([1, 0.88, 0.88], ss(F.l[0] + F.l[1] + 0.03, F.l[0] + F.l[1] + F.l[2], s) * 0.8); } else mul([1, 0.88, 0.88], ss(T.l[0] + T.l[1] + 0.03, T.l[0] + T.l[1] + T.l[2], ts) * 0.8);
      mul([0.86, 0.72, 0.74], ss(0.035, 0.0, field(x + a * 0.045, y + b * 0.045, z + c * 0.045)) * 0.8);   // the folds: where the skin faces more skin
      col.push(...tint); }
    const inkN = ix.length;
    // the nails: a small curved plate on the back of each end joint
    [...fing.map((c, f) => [J.fingers[f].tip, c, 3 + f * 3]), [J.thumb.tip, th, 15]].forEach(([o, c, bone], d) => { const L = c.l[2], wide = d === 4 ? 0.8 : 0.72, o0 = pos.length / 3, nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const u = i / 3, t = k / 4 * 2 - 1, y = L * (0.42 + u * 0.52), r = c.r[2] + (c.r[3] - c.r[2]) * Math.min(1, y / (L - c.r[3] * 0.9)), over = Math.max(0, y - (L - c.r[3] * 0.9)), rr = Math.sqrt(Math.max(0.2, 1 - over * over / (r * r))) * r, a = t * wide * (i === 0 ? 0.86 : i === 3 ? 0.8 : 1), p = V(-Math.cos(a) * (rr + 0.0035), -y, Math.sin(a) * (rr + 0.0015)).applyMatrix4(o.matrixWorld), m = V(-Math.cos(a), i === 3 ? -0.4 : 0, Math.sin(a)).applyMatrix3(nm).normalize();
        pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); si.push(bone, 0, 0, 0); sw.push(1, 0, 0, 0); const e = i === 3 ? 1.12 : i === 0 ? 0.98 : 1.03; col.push(1.14 * e, 0.99 * e, 1.01 * e); }
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const a = o0 + i * 5 + k; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } });
    const inv = J.bones.map(b => b.matrixWorld.clone().invert()), out = { pos, nor, col, si, sw, ix, inkN, inv, verts: pos.length / 3 }; made.set(key, out); return out;
  }
  // the shape for one side: a left hand is the right one seen in a mirror
  const sides = new Map();
  function shape(kind, side, fine) {
    const A = skin(kind, fine), key = kind + side + '/' + A.verts; if (sides.has(key)) return sides.get(key); const fl = a => side > 0 ? Float32Array.from(a) : Float32Array.from(a, (v, i) => i % 3 ? v : -v), ix = side > 0 ? A.ix : A.ix.map((v, i) => A.ix[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(fl(A.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(fl(A.nor), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(A.col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(A.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(A.sw, 4)); g.setIndex(ix); g.computeBoundingSphere();
    const line = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) line.setAttribute(k, g.attributes[k]); line.setIndex(ix.slice(0, A.inkN)); line.boundingSphere = g.boundingSphere;
    const M = new THREE.Matrix4().makeScale(-1, 1, 1), inv = A.inv.map(m => side > 0 ? m : M.clone().multiply(m).multiply(M)), out = { g, line, inv }; sides.set(key, out); return out;
  }

  // ---- closing round something. A handle lies across the palm, along z, its middle at (cx, cy), its radius r: each finger
  // bends at one joint after another, each until that bone touches it. The thumb comes over the top and lies on the fingers.
  const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, h = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - dx * h, py - ay - dy * h); };
  function wrap(r, cx, cy) {
    const out = []; FINGERS.forEach((F, f) => { let x = F.k[0], y = F.k[1], dir = 0; const lim = [1.5, 1.85, 1.2]; for (let b = 0; b < 3; b++) { const R = r + R0[b + (b < 2 ? 1 : 0)] * F.r * 0.93; let a = 0; for (; a < lim[b]; a += 0.02) { const t = dir + a + 0.02, ex = x + Math.sin(t) * F.l[b], ey = y - Math.cos(t) * F.l[b]; if (seg(cx, cy, x, y, ex, ey) < R && a > 0.04) break; } dir += a; x += Math.sin(dir) * F.l[b]; y -= Math.cos(dir) * F.l[b]; out.push(a); } out.push(F.spl * 0.2); });
    return out;
  }
  HA.HOLD = { r: 0.088, x: 0.172, y: -0.468 };   // where a knife's handle sits, in a hand one unit long
  const W1 = wrap(HA.HOLD.r, HA.HOLD.x, HA.HOLD.y), fw = f => W1.slice(f * 4, f * 4 + 4);
  HA.POSES = {
    rest: P([0.22, 0.34, 0.2, 0.05], [0.32, 0.42, 0.25, 0.01], [0.4, 0.48, 0.28, -0.03], [0.46, 0.5, 0.28, -0.08], [0.3, 0.6, 0.1, 0.12, 0.25]),
    open: P([0.02, 0.12, 0.06, 0.12], [0.1, 0.16, 0.08, 0.02], [0.16, 0.2, 0.1, -0.07], [0.16, 0.18, 0.1, -0.2], [-0.05, 0.3, 0, 0.04, 0.08]),
    offer: P([0.12, 0.2, 0.12, 0.08], [0.22, 0.28, 0.16, 0.02], [0.32, 0.34, 0.2, -0.05], [0.38, 0.38, 0.22, -0.14], [0.05, 0.3, 0, 0.1, 0.15]),
    splay: P([-0.15, 0.06, 0.02, 0.24], [-0.1, 0.06, 0.02, 0.06], [-0.1, 0.08, 0.03, -0.14], [-0.14, 0.1, 0.05, -0.34], [-0.3, 0.05, 0, -0.05, -0.1]),
    run: P([0.7, 0.95, 0.5, 0.03], [0.8, 1.05, 0.55, 0], [0.86, 1.1, 0.55, -0.02], [0.9, 1.05, 0.5, -0.05], [0.38, 0.18, 0.61, 0.05, 0.12]),
    fist: P([1.5, 1.8, 1.15, 0.02], [1.54, 1.74, 1.0, 0], [1.54, 1.74, 1.0, -0.02], [1.54, 1.66, 0.95, -0.04], [0.07, -0.08, 0.16, 0.95, 1.1]),
    grip: P(fw(0), fw(1), fw(2), fw(3), [0.68, -0.38, 0.66, 0.05, 0.6]),
    string: P([0.42, 1.35, 0.62, 0.02], [0.5, 1.38, 0.62, 0], [0.56, 1.36, 0.62, -0.02], [0.95, 1.45, 0.7, -0.05], [0.35, 0.5, 0.2, 0.45, 0.5]),
    loosed: P([0.1, 0.35, 0.2, 0.1], [0.14, 0.38, 0.22, 0.02], [0.18, 0.4, 0.24, -0.06], [0.3, 0.45, 0.25, -0.16], [0.1, 0.35, 0, 0.1, 0.1]),
    point: P([0.03, 0.08, 0.04, 0.02], [1.2, 1.55, 0.85, 0], [1.3, 1.6, 0.9, -0.02], [1.36, 1.55, 0.9, -0.04], [0.68, -0.29, 0.5, 0.34, 0.73]),
    brush: P([0.72, 0.72, 0.28, -0.02], [0.82, 0.86, 0.35, 0.0], [1.0, 1.15, 0.5, -0.02], [1.08, 1.2, 0.5, -0.06], [0.64, 0.45, -0.2, 0.02, 0.12]),
    cup: P([0.42, 0.45, 0.25, 0.0], [0.46, 0.48, 0.28, 0.0], [0.5, 0.5, 0.28, 0.0], [0.52, 0.5, 0.28, 0.0], [0.25, 0.25, 0.1, 0.2, 0.25]),
    frame: P([0.0, 0.05, 0.02, 0.05], [1.15, 1.45, 0.8, 0], [1.25, 1.5, 0.8, -0.02], [1.3, 1.45, 0.8, -0.04], [-0.35, 0.1, 0, -0.05, -0.1]),
  };
  // where a bowstring lies in the hooked fingers: in the crook under the end joints of the first three
  { const root = new THREE.Group(), j = joints(root, KIND.woman, 1, 1), c = V(); apply(j, HA.POSES.string); root.updateMatrixWorld(true); for (let f = 0; f < 3; f++) c.add(V(0.045, -0.05, 0).applyMatrix4(j.fingers[f].mid.matrixWorld)); c.multiplyScalar(1 / 3); HA.HOOK = c; }

  // ---- a hand on a figure: its joints while the arm is being built, its skin once the figure stands
  HA.kind = (L, fem, young, H) => young && H < 1.42 ? 'child' : L.face === 'elder' || L.old ? 'elder' : fem ? 'woman' : 'man';
  HA.rig = function (J, n, wr, L, H, fem, young) {
    const kind = HA.kind(L, fem, young, H), side = n === 'R' ? 1 : -1, size = KIND[kind].size * H, hw = new THREE.Group(), j = joints(hw, KIND[kind], size, side); wr.add(hw); j.turn = hw;   /* the hand can turn at the wrist by itself, to meet what it holds */ j.size = size; j.kind = kind; J['hand' + n] = j; J['fingers' + n] = j.fingers; J['thumb' + n] = j.thumb; j.at = Float32Array.from(HA.POSES.rest); apply(j, j.at);
    const g = J['grip' + n] = new THREE.Group(); g.position.set(HA.HOLD.x * size * side, HA.HOLD.y * size, 0); hw.add(g); return j;
  };
  const mats = new Map(), _id = new THREE.Quaternion();
  HA.skin = function (root, J, L, fine) {
    for (const n of ['R', 'L']) { const j = J['hand' + n]; if (!j) continue; const G = shape(j.kind, j.side, fine), S0 = new THREE.Matrix4().makeScale(j.size, j.size, j.size), skel = new THREE.Skeleton(j.bones, G.inv.map(m => S0.clone().multiply(m)));
      let m = mats.get(L.skin); if (!m) { m = new THREE.MeshToonMaterial({ color: L.skin, vertexColors: true, gradientMap: S.gfx.gmapSkin }); S.gfx.rimify(m, 0.35); mats.set(L.skin, m); }
      const mesh = new THREE.SkinnedMesh(G.g, m); mesh.castShadow = S.gfx.tier > 2; mesh.frustumCulled = false; mesh.userData.dyn = true; root.add(mesh); mesh.bind(skel, new THREE.Matrix4()); j.mesh = mesh;
      if (S.gfx.q.ink) { const ink = new THREE.SkinnedMesh(G.line, S.body.inkMat(0.6)); ink.frustumCulled = false; ink.userData.isInk = true; ink.userData.dyn = true; root.add(ink); ink.bind(skel, new THREE.Matrix4()); j.ink = ink; } }
  };
  HA.show = (J, on) => { for (const n of ['R', 'L']) { const j = J['hand' + n]; if (j && j.mesh) j.mesh.visible = on; } };
  // each frame: toward the pose, the fingers a little one after another, and never quite still. hook: a string is in the fingers
  HA.pose = function (J, n, name, dt, t, o) {
    const j = J['hand' + n]; if (!j) return; const want = HA.POSES[name] || HA.POSES.rest, p = j.at, live = o && o.still ? 0 : name === 'rest' || name === 'open' || name === 'offer' ? 1 : 0.25, q = j.now || (j.now = new Float32Array(21)), quick = o && o.quick ? 1.8 : 1;
    for (let i = 0; i < 21; i++) { const f = i >> 2; p[i] += (want[i] - p[i]) * (1 - Math.exp(-dt * quick * (i > 15 ? 13 : 15 - f * 1.6))); q[i] = p[i] + (i < 16 && i % 4 < 2 ? Math.sin(t * 0.9 + f * 0.8 + j.side) * 0.035 * live : 0); }
    if (j.turned) j.turned = false; else if (!j.fixed && j.turn.quaternion.w < 0.9999) j.turn.quaternion.slerp(_id, 1 - Math.exp(-dt * 12));   // nothing to meet any more: straight again
    apply(j, q); const h = j.hook = (j.hook || 0) + ((name === 'string' ? 1 : 0) - (j.hook || 0)) * (1 - Math.exp(-dt * 14)), g = J['grip' + n], A = HA.HOLD, B = HA.HOOK; g.position.set((A.x + (B.x - A.x) * h) * j.size * j.side, (A.y + (B.y - A.y) * h) * j.size, B.z * h * j.size);
  };
  // turn a hand at the wrist, as far as a wrist goes, so that a handle through its fist lies along axis (in the world)
  const _z = V(), _a = V(), _t = new THREE.Quaternion(), _w = new THREE.Quaternion();
  HA.align = function (J, n, axis, most) {
    const j = J['hand' + n], wr = j.turn.parent; wr.updateWorldMatrix(true, false); wr.getWorldQuaternion(_w).invert(); _a.copy(axis).applyQuaternion(_w).normalize(); _z.set(0, 0, 1); _t.setFromUnitVectors(_z, _a);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(_t.w))); if (ang > (most || 0.9)) { _w.identity(); _t.copy(_w.slerp(_t, (most || 0.9) / ang)); } j.turn.quaternion.copy(_t); j.turned = true; j.turn.updateMatrixWorld(true);
  };
  // things carried, set right in the world each frame once the arms are where they are: a staff stands on the ground beside
  // its holder, a broom runs from one hand through the other to the floor, a basket or a candle stays level however the arm turns
  const _g = V(), _h = V(), _d = V(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), UP = V(0, 1, 0);
  HA.tools = function (fig) {
    const J = fig.J, yaw = fig.group.rotation.y, feet = fig.group.position.y; for (const t of J.tools) { const o = t.o, up = o.parent; if (!up || !o.visible) continue;
      if (t.how === 'staff') { _d.set(Math.sin(yaw) * 0.05 - Math.cos(yaw) * 0.04, 1, Math.cos(yaw) * 0.05 + Math.sin(yaw) * 0.04).normalize(); HA.align(J, t.n, _d); _g.setFromMatrixPosition(up.matrixWorld); o.children[0].position.y = t.len / 2 - (_g.y - feet) / _d.y; }
      else if (t.how === 'broom') { _g.setFromMatrixPosition(J.gripR.matrixWorld); _h.setFromMatrixPosition(J.gripL.matrixWorld); _d.subVectors(_g, _h); if (_d.length() < 0.05 || _d.y < 0.25 * _d.length()) _d.set(-Math.sin(yaw) * 0.4, 1, -Math.cos(yaw) * 0.4); _d.normalize(); HA.align(J, 'R', _d, 0.7); HA.align(J, 'L', _d, 0.7); _g.setFromMatrixPosition(up.matrixWorld); o.children[0].position.y = t.len / 2 - (_g.y - feet - t.foot) / _d.y; }
      else { _d.copy(UP); }
      up.getWorldQuaternion(_q1).invert(); _q2.setFromUnitVectors(UP, _d); if (t.how === 'level') _q2.setFromAxisAngle(UP, yaw); o.quaternion.copy(_q1).multiply(_q2); o.updateMatrixWorld(true); }
  };
  HA.carry = (J, n, o, how, more) => { J['grip' + n].add(o); (J.tools = J.tools || []).push(Object.assign({ o, n, how }, more)); return o; };
  HA.wrap = wrap; HA.KIND = KIND; HA._ = { joints, apply, FINGERS, THUMB, R0, T0 };   // (for the workbench: tests/hands.js)
})(window.SH);
