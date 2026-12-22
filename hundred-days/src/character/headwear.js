/**
 * Hats, headscarves, helmets and spectacles, fitted to the actual head: every one starts from the ring
 * the head makes at its hat line, so it sits level, has thickness, a band and a lining.
 */
import * as THREE from 'three';
import { dn, DETAIL, sphere, cyl, torus, xf } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { PI, gs, sst, mix, base, layout, outward, solveU } from './headform.js';

const A = new THREE.Vector3(), N = new THREE.Vector3();
/** Height of the hat's edge at angle u, for hair to lie flat under. null = no hat. */
const LINES = {
  cap: [0.44, 0.1], top: [0.5, 0.26], brimmed: [0.46, 0.14], beret: [0.52, 0.2], bowler: [0.47, 0.18], helmet: [0.42, -0.12], turban: [0.42, 0.08], kerchief: [0.56, -0.3], shawl: [0.6, -0.4], bonnet: [0.6, -0.2],
};
const lineFn = ([f, b]) => (u) => mix(b, f, 0.5 + 0.5 * Math.cos(u));
export function hatLine(dna) { const h = dna.outfit.find((g) => g.type === 'hat'); return h && LINES[h.style] ? lineFn(LINES[h.style]) : null; }

export function buildHat(pb, M, dna, item) {
  const L = layout(dna, M), W = L.W, H = L.Hh, HK = 1.3 * L.Hh, style = item.style, line = lineFn(LINES[style]), NU = 44, far = DETAIL.k < 1;
  const C = new THREE.Color(item.color), TR = new THREE.Color(item.trim), LIN = C.clone().multiplyScalar(0.45), MET = METAL_COLORS[dna.finish.metal];
  const bare = dna.hair.style === 'none' || dna.hair.style === 'receding', fit = bare ? 0.04 : 0.09;
  const tilt = Math.atan2((LINES[style][0] - LINES[style][1]) * H, 2 * L.D * 0.92); // the hat's own up leans back
  const up = new THREE.Vector3(0, Math.cos(tilt), -Math.sin(tilt)), mid = new THREE.Vector3();
  const rim = (u, out) => { base(L, u, line(u), out); const r = Math.hypot(out.x, out.z), k = 1 + (fit * W) / r; out.x *= k; out.z *= k; return out; };
  for (let i = 0; i < 8; i++) mid.add(rim((i / 8) * PI * 2, A)); mid.multiplyScalar(1 / 8);
  /**
   * A ring surface. rows: [scale of the rim ring, height along the hat's up (H), forward shift (D), fn(u, p)?]
   * listed from the inside of the opening outward and over the top; faces out.
   */
  const shell = (rows, mat, color, { k = 1, flip = false, wear = 1 } = {}) => {
    const nu = dn(NU, 16), pos = [], uv = [], idx = [];
    for (const [s, h, f = 0, fn] of rows) for (let i = 0; i <= nu; i++) {
      const u = -PI + (2 * PI * i) / nu; rim(u, A); A.sub(mid).multiplyScalar(s).add(mid).addScaledVector(up, h * HK); A.z += f * L.D;
      if (fn) fn(u, A); pos.push(A.x, A.y, A.z); uv.push((i / nu) * 5.5, (A.y - L.c.y) * 9);
    }
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i += nu + 1) { const x = n.getX(i) + n.getX(i + nu), y = n.getY(i) + n.getY(i + nu), z = n.getZ(i) + n.getZ(i + nu), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); n.setXYZ(i + nu, x / l, y / l, z / l); }
    pb.add(g, 'head', mat, new THREE.Color(color).multiplyScalar(k), { tag: 'garment', wear });
  };
  const at = (g, p, rot = [0, 0, 0], mat = 'metal', col = MET, sc = [1, 1, 1]) => pb.add(xf(g, p, rot, sc), 'head', mat, col, { tag: 'garment' });
  const band = (h0, h1, s, mat = 'fabric', col = TR) => shell([[s - 0.03, h0], [s + 0.012, h0 + 0.01], [s + 0.02, (h0 + h1) / 2], [s + 0.012, h1 - 0.01], [s - 0.03, h1]], mat, col);
  const seam = (a) => (u, p) => { const g = gs(Math.sin(u * 4), 0.12); p.x *= 1 - a * g; p.z *= 1 - a * g; };
  const stitch = (h, s) => { if (!far) shell([[s, h - 0.006], [s + 0.008, h], [s, h + 0.006]], 'fabric', TR); };

  switch (style) {
    case 'cap': { // eight panels, soft crown falling onto a stiff peak
      const slouch = (u, p) => { p.y -= 0.05 * H * Math.max(0, Math.cos(u)) + 0.02 * H * Math.sin(u * 2); };
      shell([[0.95, -0.02], [1.0, -0.03], [1.025, 0.02], [1.02, 0.09]], 'fabric', C, { k: 0.8 });
      shell([[1.01, 0.08], [1.08, 0.12, 0.03, seam(0.012)], [1.12, 0.22, 0.05, seam(0.018)], [1.1, 0.34, 0.06, seam(0.018)], [0.98, 0.45, 0.06, (u, p) => { seam(0.018)(u, p); slouch(u, p); }], [0.66, 0.53, 0.05, slouch], [0.3, 0.56, 0.04, slouch], [0.02, 0.565, 0.04, slouch]], 'fabric', C);
      at(sphere(0.055 * W, 10, 6), mid.clone().addScaledVector(up, 0.555 * HK).add(new THREE.Vector3(0, -0.05 * H, 0.04 * L.D)).toArray(), [0, 0, 0], 'fabric', C, [1, 0.55, 1]);
      const pk = (d, dy) => (u, p) => { const c = Math.max(0, Math.cos(u)), f = sst(0.32, 0.75, c); p.z += d * f * L.D; p.y -= (dy * f + 0.09 * f * d * (1 + 1.2 * Math.sin(u) ** 2)) * H; };
      shell([[1.0, 0.03], [1.02, 0.02, 0, pk(0.28, 0.04)], [1.03, 0.012, 0, pk(0.5, 0.12)], [1.03, -0.012, 0, pk(0.505, 0.13)], [1.0, -0.02, 0, pk(0.28, 0.06)], [0.98, -0.02]], 'leather', TR, { k: 0.7, flip: true });
      break;
    }
    case 'top': case 'bowler': case 'brimmed': {
      const T = style === 'top', B = style === 'bowler', w = T ? 1.36 : B ? 1.34 : 1.75, wave = (a, c) => (u, p) => { p.y += (a * Math.cos(2 * u) * -1 + c) * H; };
      const br = T ? wave(0.055, 0) : B ? wave(0.03, 0) : (u, p) => { p.y += (-0.05 - 0.05 * Math.cos(2 * u) + 0.03 * Math.sin(3 * u)) * H; };
      const curl = T || B ? 0.075 : 0.0, th = 0.022;
      shell([[0.97, 0.0], [1.0, -0.012], [mix(1, w, 0.55), -0.012], [w - 0.03, curl * 0.5, 0, br], [w, curl, 0, br], [w + 0.01, curl + th, 0, br], [w - 0.03, curl + th, 0, br], [mix(1, w, 0.55), th * 0.6], [1.0, th]], 'fabric', C);
      if (T || B) shell([[w + 0.004, curl - 0.004, 0, br], [w + 0.03, curl + th * 0.5, 0, br], [w + 0.004, curl + th + 0.006, 0, br]], 'fabric', TR);
      const bh = T ? 0.17 : 0.12;
      if (T) shell([[1.0, 0], [0.99, 0.12], [0.96, 0.5], [0.98, 0.86], [1.03, 1.1], [1.035, 1.14], [1.0, 1.165], [0.6, 1.17], [0.02, 1.165]], 'fabric', C);
      else if (B) shell([[1.0, 0], [1.03, 0.14], [1.03, 0.32], [0.95, 0.47], [0.76, 0.58], [0.45, 0.645], [0.02, 0.665]], 'fabric', C);
      else { const pinch = (u, p) => { p.y -= 0.16 * H * gs((p.x - mid.x) / W, 0.2); p.x *= 1 - 0.18 * sst(0, 1, Math.cos(u)); }; shell([[1.0, 0], [1.02, 0.12], [0.98, 0.34], [0.93, 0.5, 0, (u, p) => { p.x *= 1 - 0.1 * sst(0, 1, Math.cos(u)); }], [0.8, 0.58, 0, pinch], [0.45, 0.59, 0, pinch], [0.02, 0.56, 0, pinch]], 'fabric', C); }
      band(0.02, bh, 1.02);
      if (!far) { rim(1.35, A); const p = A.clone().sub(mid).multiplyScalar(1.05).add(mid).addScaledVector(up, bh * 0.55 * HK); if (T) { at(torus(0.075 * W, 0.016 * W, 6, 4), p.toArray(), [0, 78, 45]); } else { const f = (dy, dz, r, s) => at(sphere(1, 10, 6), [p.x + 0.02 * W, p.y + dy * H, p.z + dz * L.D], [r, 0, -8], 'fabric', TR.clone().multiplyScalar(1.15), s.map((x) => x * W)); f(0.02, 0, 0, [0.04, 0.06, 0.07]); f(0.1, -0.1, -30, [0.03, 0.2, 0.06]); f(0.12, -0.02, -8, [0.03, 0.23, 0.055]); } }
      break;
    }
    case 'beret': {
      const sl = (a) => (u, p) => { p.x += 0.2 * a * W; p.y -= 0.17 * a * H * (0.5 + 0.5 * Math.sin(u)); p.z -= 0.05 * a * L.D; };
      band(-0.02, 0.07, 1.0, 'fabric', C.clone().multiplyScalar(0.7));
      shell([[1.0, 0.05], [1.18, 0.07, 0, sl(0.5)], [1.4, 0.15, 0, sl(1)], [1.45, 0.22, 0, sl(1.1)], [1.36, 0.3, 0, sl(1)], [1.0, 0.385, 0, sl(0.9)], [0.5, 0.43, 0, sl(0.85)], [0.03, 0.44, 0, sl(0.85)]].map(([a, b, c, f]) => [a, b, c, f && ((u, p) => { const g = 0.012 * Math.sin(u * 7 + 1) * W; p.x += Math.sin(u) * g; p.z += Math.cos(u) * g; f(u, p); })]), 'fabric', C);
      at(cyl(0.014 * W, 0.022 * W, 0.12 * H, 7), mid.clone().addScaledVector(up, 0.45 * HK).add(new THREE.Vector3(0.17 * W, -0.075 * H, -0.04 * L.D)).toArray(), [0, 0, -14], 'fabric', C);
      if (!far) { rim(0.62, A); at(cyl(0.065 * W, 0.065 * W, 0.025 * W, 12), A.addScaledVector(up, 0.03 * H).toArray(), [90, 34, 0]); }
      break;
    }
    case 'helmet': { // the Watch: a raised bowl, a comb, a turned brim, a badge and a chin strap
      const d = (u, p) => { const b = sst(-0.2, -0.9, Math.cos(u)), f = sst(0.5, 1, Math.cos(u)); p.z += (f * 0.1 - b * 0.08) * L.D; p.y -= (0.05 * f + 0.09 * b) * H; };
      shell([[0.97, 0.03], [1.0, 0.0], [1.22, -0.03, 0, d], [1.24, -0.018, 0, d], [1.23, 0.008, 0, d], [1.05, 0.035]], 'metal', C);
      shell([[1.03, 0.03], [1.07, 0.12], [1.06, 0.3], [0.96, 0.46], [0.74, 0.58], [0.42, 0.65], [0.02, 0.67]], 'metal', C);
      band(0.04, 0.11, 1.055, 'metal', TR);
      const comb = []; for (let i = 0; i <= 10; i++) { const a = mix(1.15, -1.2, i / 10); comb.push(mid.clone().addScaledVector(up, (0.05 + 0.625 * Math.cos(a)) * HK).add(new THREE.Vector3(0, -Math.sin(a) * Math.sin(tilt) * 0.0, Math.sin(a) * L.D * 1.0))); }
      const cg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(comb), dn(18, 8), 0.055 * W, 6); cg.translate(0, 0, 0); pb.add(cg, 'head', 'metal', TR, { tag: 'garment' });
      rim(0, A); const f = A.clone().addScaledVector(up, 0.24 * H); at(cyl(0.17 * W, 0.17 * W, 0.04 * W, 6), [f.x, f.y, f.z + 0.03 * L.D], [82, 0, 0], 'metal', TR); at(cyl(0.09 * W, 0.09 * W, 0.07 * W, 12), [f.x, f.y, f.z + 0.03 * L.D], [82, 0, 0], 'metal', C);
      for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = s * mix(1.38, 0.0, t ** 1.2), Y = mix(line(1.38) - 0.02, -1.0, Math.sin(t * PI * 0.5) ** 0.9); base(L, u, Y, A); outward(L, A, N); A.addScaledVector(N, (0.05 + 0.05 * gs(t - 0.95, 0.3)) * W); pts.push(A.clone()); } pb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), dn(16, 6), 0.03 * W, 5), 'head', 'leather', '#2a211c', { tag: 'garment' }); }
      break;
    }
    case 'turban': {
      for (let k = 0; k < 6; k++) { const tw = (u, p) => { p.y += H * (0.075 * Math.sin(u + k * 1.1) + 0.02 * Math.sin(u * 9 + k)); }; const h = 0.02 + k * 0.085, s = 1.06 + 0.13 * Math.sin(PI * (0.25 + k * 0.13)); shell([[s - 0.12, h - 0.03, 0, tw], [s + 0.03, h, 0, tw], [s + 0.06, h + 0.05, 0, tw], [s, h + 0.105, 0, tw], [s - 0.16, h + 0.12, 0, tw]], 'fabric', C, { k: k % 2 ? 0.88 : 1.05 }); }
      shell([[1.0, 0.44], [0.8, 0.57], [0.45, 0.63], [0.02, 0.64]], 'fabric', C, { k: 0.85 });
      rim(0, A); const p = A.clone().addScaledVector(up, 0.2 * H); at(sphere(1, 12, 8), [p.x, p.y, p.z + 0.1 * L.D], [0, 0, 0], 'metal', MET, [0.1 * W, 0.13 * W, 0.05 * W]); at(sphere(1, 10, 6), [p.x, p.y, p.z + 0.14 * L.D], [0, 0, 0], 'lacquer', TR, [0.055 * W, 0.08 * W, 0.04 * W]);
      break;
    }
    default: headcloth(pb, L, style, { C, TR, LIN, MET, far });
  }
}

/** Cloth over the head: kerchief (tied at the nape), shawl (over head and shoulders), bonnet (stiff brim, ribbons). */
function headcloth(pb, L, style, { C, TR, LIN, MET, far }) {
  const W = L.W, H = L.Hh, nu = dn(56, 20), shawl = style === 'shawl', bonnet = style === 'bonnet', nv = dn(shawl ? 22 : 14, 7);
  // edge angle around the face as a function of height: the opening is a tall oval
  const open = (Y) => (bonnet ? 1.12 : shawl ? 1.16 : 1.02) * Math.pow(Math.max(0, 1 - ((Y - 0.62) / 0.02 > 0 ? 1 : 0)), 1) * (Y > 0.6 ? 0 : 1);
  void open;
  const rows = [], bottom = shawl ? -1.38 : bonnet ? -0.62 : -0.5;
  const pos = [], uv = [], idx = [];
  // columns run from one face edge, over the back, to the other; rows from the brow line back over the crown and down
  const edge = (t) => { // the face opening, t: 0 = chin left .. 0.5 = top .. 1 = chin right
    const a = (t - 0.5) * 2, s = Math.sign(a) || 1, k = Math.abs(a), Y = mix(shawl ? 0.6 : 0.56, shawl ? -1.0 : bonnet ? -0.78 : -0.2, Math.pow(k, 1.25)), u = s * mix(0, shawl ? 1.12 : 1.42, Math.pow(Math.sin(k * PI * 0.5), 0.8));
    return [u, Y];
  };
  const p = new THREE.Vector3(), q = new THREE.Vector3(), dir = (u, Y) => { const r = Math.sqrt(Math.max(0, 1 - Y * Y)); return new THREE.Vector3(r * Math.sin(u), Y, r * Math.cos(u)); };
  const over = (d, off, out) => { const u = Math.atan2(d.x, d.z); if (d.y > -0.05) base(L, u, Math.min(0.999, d.y), out); else { base(L, u, -0.05, out); } outward(L, out, N); return out.addScaledVector(N, off * W); };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const t = i / nu, v = j / nv, [u0, Y0] = edge(t), Yc = Math.max(-0.95, Y0), a = dir(u0, Yc);
    // each column goes from the edge to the matching point at the back hem
    const ub = (t - 0.5) * 2, bu = PI + ub * -1.15 * (shawl ? 1.25 : 0.9), back = dir(bu, shawl ? -0.3 : -0.25), c = a.clone().lerp(back, v);
    const topness = 1 - Math.abs(ub); c.y += Math.sin(PI * v) * 0.75 * Math.pow(topness, 0.6); c.normalize();
    const fold = 0.018 * Math.sin(t * 34 + v * 5) * sst(0.1, 0.5, v) + 0.02 * Math.sin(t * 13 - v * 7);
    over(c, (shawl ? 0.2 : 0.13) + (shawl ? 0.05 * Math.sin(PI * v) : 0.02) + fold - 0.05 * (j === 0 ? 1 : 0), p);
    if (Y0 < -0.95) p.y = L.c.y + Y0 * H;
    // side panels hang
    const low = sst(0.55, 1, Math.abs(ub)); p.y = mix(p.y, L.c.y + mix(Y0, bottom * 0.8, v) * H, low * (shawl ? 0.9 : 0.35));
    if (bonnet && j < nv * 0.3) { const f = 1 - j / (nv * 0.3); p.z += 0.3 * f * f * L.D * (1 - 0.6 * Math.abs(ub)); p.y += 0.16 * f * H * topness; p.x *= 1 + 0.12 * f; }
    pos.push(p.x, p.y, p.z); uv.push(t * 5, v * 3);
  }
  const push = (P, U, I, mat, col, k = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); pb.add(g, 'head', mat, new THREE.Color(col).multiplyScalar(k), { tag: 'garment' }); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  push(pos, uv, idx, 'fabric', C);
  // trimmed edge with thickness
  const hem = (list, r, col, mat = 'fabric') => pb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list), dn(40, 14), r * W, 6), 'head', mat, col, { tag: 'garment' });
  const pt = (j, i) => new THREE.Vector3().fromArray(pos, (j * (nu + 1) + i) * 3), front = []; for (let i = 0; i <= nu; i += far ? 3 : 2) front.push(pt(0, i)); hem(front, shawl ? 0.05 : 0.035, TR);
  if (shawl) { // the fall behind and across the shoulders, crossed under the chin
    const P = [], U = [], I = [], m = dn(10, 5); for (let j = 0; j <= m; j++) for (let i = 0; i <= nu; i++) { const v = j / m; p.copy(pt(nv, i)); const t = i / nu, sd = Math.abs(t - 0.5) * 2; q.set(p.x, 0, p.z).normalize(); p.y -= (0.95 - 0.25 * sd) * v * H; p.addScaledVector(q, (0.1 * v + 0.38 * v * v + 0.03 * Math.sin(t * 30) * v) * W); P.push(p.x, p.y, p.z); U.push(t * 5, 3 + v * 1.4); }
    for (let j = 0; j < m; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); } push(P, U, I, 'fabric', C);
    const last = []; for (let i = 0; i <= nu; i += far ? 3 : 2) last.push(new THREE.Vector3().fromArray(P, (m * (nu + 1) + i) * 3)); hem(last, 0.035, TR);
    base(L, 0, -0.98, A); pb.add(xf(sphere(1, 12, 8), [0, A.y - 0.14 * H, A.z + 0.02 * L.D], [0, 0, 0], [0.3 * W, 0.15 * H, 0.14 * W]), 'head', 'fabric', C, { tag: 'garment' }); pb.add(xf(cyl(0.09 * W, 0.09 * W, 0.04 * W, 12), [0, A.y - 0.14 * H, A.z + 0.02 * L.D + 0.14 * W], [90, 0, 0]), 'head', 'metal', MET, { tag: 'garment' });
  } else if (bonnet) {
    const r = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI - PI / 2; base(L, a * 0.92, mix(-0.98, -0.2, Math.sin(Math.abs(a)) ** 2), A); outward(L, A, N); A.addScaledVector(N, 0.05 * W); r.push(A.clone()); } hem(r, 0.03, TR);
    base(L, 0.5, -0.92, A); for (const [x, z] of [[-1, 24], [1, -24]]) pb.add(xf(sphere(1, 12, 8), [A.x + x * 0.15 * W, A.y - 0.03 * H, A.z + 0.07 * L.D], [0, 20, z], [0.16 * W, 0.09 * W, 0.05 * W]), 'head', 'fabric', TR, { tag: 'garment' }); pb.add(xf(sphere(0.055 * W, 10, 6), [A.x, A.y - 0.03 * H, A.z + 0.09 * L.D]), 'head', 'fabric', TR, { tag: 'garment' });
  } else { // knot and two tails at the nape
    base(L, PI, -0.34, A); const z = A.z - 0.12 * L.D; pb.add(xf(sphere(1, 12, 8), [0, A.y, z], [0, 0, 0], [0.13 * W, 0.1 * W, 0.1 * W]), 'head', 'fabric', C, { tag: 'garment' });
    for (const s of [1, -1]) pb.add(xf(sphere(1, 12, 8), [s * 0.13 * W, A.y - 0.26 * H, z - 0.03 * L.D], [-8, 0, s * 16], [0.12 * W, 0.28 * H, 0.03 * W]), 'head', 'fabric', C, { tag: 'garment' });
  }
  void rows; void LIN;
}

export function buildGlasses(pb, M, dna, item) {
  const L = layout(dna, M), W = L.W, st = item.style, far = DETAIL.k < 1, col = new THREE.Color(item.color), wire = 0.017 * W * (far ? 1.7 : 1), low = st === 'half' ? -0.1 : 0;
  const add = (g, mat, c) => pb.add(g, 'head', mat, c, { tag: 'garment', wear: 0.3 });
  const tube = (pts, r, mat, c) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), dn(18, 8), r, 5), mat, c), centre = [];
  base(L, solveU(L, L.ex, L.ey), L.ey, A); const zf = A.z + 0.17 * L.D, rx = (L.eyeW + 0.045) * W;
  for (const s of st === 'monocle' ? [dna.seed % 2 ? 1 : -1] : [1, -1]) {
    const c = new THREE.Vector3(s * L.ex * W * 1.02, L.c.y + (L.ey + low + (st === 'half' ? 0 : 0.01)) * L.Hh, zf - (st === 'half' ? -0.03 : 0) * L.D); centre.push([s, c]);
    const pts = [], n = 20; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, sq = st === 'square' ? 1 / Math.max(0.78, Math.pow(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 0.2)) * 0.88 : 1; let x = Math.cos(a) * rx * sq, y = Math.sin(a) * rx * sq * (st === 'square' ? 0.8 : 0.95); if (st === 'half') y = y > 0 ? y * 0.12 : y * 0.75; pts.push(new THREE.Vector3(c.x + x, c.y + y, c.z - 0.22 * Math.abs(s * x > 0 ? x : 0))); }
    const ring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), dn(34, 12), st === 'goggles' ? 0.05 * W : wire, st === 'goggles' ? 8 : 6, true); add(ring, st === 'square' ? 'lacquer' : 'metal', col);
    if (st === 'goggles') add(xf(cyl(rx * 0.98, rx * 1.12, 0.2 * L.D, 22, true), [c.x, c.y, c.z - 0.1 * L.D], [90, 0, 0]), 'leather', item.trim);
    if (st === 'monocle' && !far) { const ch = []; for (let i = 0; i <= 8; i++) { const t = i / 8; ch.push(new THREE.Vector3(c.x + s * (rx + 0.03 * W + 0.12 * W * Math.sin(PI * t)), c.y - (0.1 + 1.05 * t) * L.Hh, mix(c.z - 0.06 * L.D, 0.35 * L.D, t))); } tube(ch, 0.009 * W, 'metal', col); }
    if (st !== 'monocle') { base(L, s * 1.62, L.ey + 0.06, A); const e = A.clone(); e.x += s * 0.05 * W; const o = new THREE.Vector3(c.x + s * rx, c.y + (st === 'half' ? 0 : 0.04 * L.Hh), c.z - 0.2 * rx); base(L, s * 1.15, L.ey + 0.05, A); outward(L, A, N); const m = A.clone().addScaledVector(N, 0.1 * W); m.y = mix(o.y, e.y, 0.5); const pts2 = [o, m, e]; if (st !== 'goggles') pts2.push(new THREE.Vector3(e.x, e.y - 0.12 * L.Hh, e.z - 0.12 * L.D)); tube(pts2, st === 'goggles' ? 0.05 * W : wire * 0.85, st === 'goggles' ? 'leather' : st === 'square' ? 'lacquer' : 'metal', st === 'goggles' ? item.trim : col); }
  }
  if (centre.length === 2) { const [[, a], [, b]] = centre; tube([new THREE.Vector3(a.x - rx * 0.97, a.y + 0.03 * L.Hh, a.z), new THREE.Vector3(0, a.y + (st === 'half' ? 0.02 : 0.06) * L.Hh, a.z + 0.1 * L.D), new THREE.Vector3(b.x + rx * 0.97, b.y + 0.03 * L.Hh, b.z)], wire * (st === 'goggles' ? 1.8 : 1.1), st === 'square' ? 'lacquer' : 'metal', col); }
  if (st === 'goggles') { const s = []; for (let i = 0; i <= 14; i++) { const u = mix(1.6, 2 * PI - 1.6, i / 14); base(L, u, L.ey + 0.12, A); outward(L, A, N); A.addScaledVector(N, 0.14 * W); s.push(A.clone()); } tube(s, 0.05 * W, 'leather', item.trim); }
}
