/**
 * Porcelain heads.
 *
 * headform.js holds the sculpt. This file cuts it into a mask that works like a face: almond eye
 * openings with a real rim, a mouth that parts along the mandible seam while the cheeks stay joined,
 * brows modelled on the surface so they move with it, lids and lashes on their own bones, ears, teeth
 * and the hinge hardware. Everything of porcelain is one skinned mesh with morph targets; the eyes are
 * a second. The crowd version is a small vertex-coloured head whose eyes, brows and mouth are simple
 * raised shapes, slightly enlarged, so a face still reads across the plaza.
 */
import * as THREE from 'three';
import { sphere, cyl, torus, xf, DETAIL } from './geom.js';
import { METAL_COLORS, eyeMaterial, faceMaterial } from './materials.js';
import { PI, gs, sst, mix, clamp, layout, base, surface, solveU, jawY, seamY, mouthY, lipUp, lipDn, morphAt, outward, MORPHS } from './headform.js';
import { paintFace, faceUV, eyeOutline, BLANK } from './facepaint.js';
import { buildHair, earsHidden } from './hair.js';
import { hatLine } from './headwear.js';

export { MORPHS };
export { EXPRESSIONS, FACE_KEYS } from './expressions.js';

const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3();

/** Collects vertices of the one-piece porcelain mesh, in head space. */
class Shell {
  constructor(L, index) { this.L = L; this.index = index; this.pos = []; this.uv = []; this.col = []; this.si = []; this.sw = []; this.face = []; this.idx = []; this.weld = new Map(); this.n = 0; }
  /** p: position, uv, c: [r,g,b], bones: name | [nameA, nameB, weightB], fc: [X, Y, f] if it moves with expressions. */
  vert(p, uv, c, bones, fc = null) {
    this.pos.push(p.x, p.y, p.z); this.uv.push(uv[0], uv[1]); this.col.push(c[0], c[1], c[2]);
    if (typeof bones === 'string') { this.si.push(this.index[bones], 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    else { this.si.push(this.index[bones[0]], this.index[bones[1]], 0, 0); this.sw.push(1 - bones[2], bones[2], 0, 0); }
    this.face.push(fc);
    return this.n++;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, b, d, c); }
  /** rows of equal length; wound so that rows going up and columns going to +u face outward. */
  strip(rows, flip = false) { for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < rows[j].length; i++) flip ? this.quad(rows[j][i], rows[j + 1][i], rows[j][i + 1], rows[j + 1][i + 1]) : this.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]); }
  /** Add an ordinary geometry (already in head space). */
  geo(g, c, bone, shade = null) {
    const o = this.n, p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = shade ? shade(v) : 1; this.vert(v, BLANK, Array.isArray(k) ? k : [c[0] * k, c[1] * k, c[2] * k], bone); }
    const x = g.index; if (x) for (let i = 0; i < x.count; i++) this.idx.push(o + x.getX(i)); else for (let i = 0; i < p.count; i++) this.idx.push(o + i);
    g.dispose();
  }
  normals(pos) {
    const nor = new Float32Array(this.n * 3), I = this.idx;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      const ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2], bx = pos[c] - pos[a], by = pos[c + 1] - pos[a + 1], bz = pos[c + 2] - pos[a + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      for (const k of [a, b, c]) { nor[k] += nx; nor[k + 1] += ny; nor[k + 2] += nz; }
    }
    for (const [i, j] of this.weld) for (let k = 0; k < 3; k++) { const s = nor[i * 3 + k] + nor[j * 3 + k]; nor[i * 3 + k] = nor[j * 3 + k] = s; }
    for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    return nor;
  }
  build(headWorld, morphs = true) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(this.pos), nor = this.normals(pos), n3 = this.n * 3;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx);
    if (morphs) {
      const mp = [], mn = [], d = new THREE.Vector3(), moved = new Float32Array(n3);
      for (let k = 0; k < MORPHS.length; k++) {
        const dp = new Float32Array(n3);
        this.face.forEach((f, i) => { if (!f) return; morphAt(this.L, k, f[0], f[1], f[2], d); dp[i * 3] = d.x; dp[i * 3 + 1] = d.y; dp[i * 3 + 2] = d.z; });
        for (let i = 0; i < n3; i++) moved[i] = pos[i] + dp[i];
        const dn = this.normals(moved);
        for (let i = 0; i < n3; i++) dn[i] -= nor[i];
        mp.push(new THREE.BufferAttribute(dp, 3)); mn.push(new THREE.BufferAttribute(dn, 3));
      }
      g.morphAttributes.position = mp; g.morphAttributes.normal = mn; g.morphTargetsRelative = true;
    }
    g.applyMatrix4(headWorld); // the head has no rotation in the bind pose, so this only translates
    return g;
  }
}

/** Soft shading baked into the glaze: occlusion in the hollows, warmth where a face is warm. */
function tint(L, fin, X, Y, f, u, out) {
  const ax = Math.abs(X);
  let ao = 0;
  ao += 0.2 * gs(ax - 0.17, 0.09) * gs(Y - L.ey - 0.03, 0.1) + 0.2 * gs(ax - L.ex, 0.2) * gs(Y - L.ey - 0.09, 0.09);
  ao += 0.3 * gs(X, 0.15 * L.f.noseWidth) * gs(Y - L.tipY + 0.105, 0.035);
  ao += 0.2 * gs(X, 0.2) * gs(Y - L.my + 0.15, 0.04) + 0.12 * gs(ax - 0.19 * L.f.noseWidth, 0.03) * gs(Y - L.tipY + 0.05, 0.05);
  ao += 0.12 * (1 - L.full) * gs(ax - 0.62, 0.17) * gs(Y + 0.5, 0.15);
  ao *= f;
  const jl = Y - jawY(L, u); ao += 0.3 * gs(jl, 0.06);
  const lip = tint.lip;
  let b = fin.blush * f * (0.75 * gs(ax - 0.55, 0.22) * gs(Y + 0.27, 0.15) + 0.4 * gs(X, 0.12) * gs(Y - L.tipY, 0.08) + 0.18 * gs(X, 0.2) * gs(Y + 0.88, 0.1));
  b = Math.min(0.75, b * 1.1);
  const k = 1 - ao, warm = Math.min(1, ao * 1.4);
  out[0] = k * (1 + 0.1 * warm) * mix(1, 0.62 + 0.38 * lip.r, b); out[1] = k * (1 - 0.06 * warm) * mix(1, 0.32 + 0.5 * lip.g, b); out[2] = k * (1 - 0.1 * warm) * mix(1, 0.32 + 0.5 * lip.b, b);
  return out;
}

/** How much of the jaw's rotation a point follows: the lips part, everything else stretches like one skin. */
function jawWeight(L, u, X, Y, lower) {
  const s = seamY(L, u), a = Math.abs(X), in_ = Math.abs(u) < 1.2 ? 1 - sst(L.mw * 0.55, L.mw * 1.03, a) : 0;
  const cheek = lower ? 0.5 + 0.5 * sst(0, 0.2, s - Y) : 0.5 * (1 - sst(0, 0.2, Y - s));
  return mix(cheek, lower ? 1 : 0, in_) * (1 - sst(1.2, 1.8, Math.abs(u)));
}

/** z of the ball the rim and lids ride on. */
const onBall = (c, R, x, y) => c.z + Math.sqrt(Math.max(R * R * 0.04, R * R - (x - c.x) ** 2 - (y - c.y) ** 2));

function buildMask(S, L, dna, eyes) {
  const fin = dna.finish, seamCol = [0.62, 0.5, 0.44];
  const NU = 96, UP = 48, LO = 15;
  const uAt = (i) => { const t = (2 * i) / NU - 1; return PI * (0.4 * t + 0.6 * t * t * t); };
  const c = [1, 1, 1];
  const put = (u, Y, lower, inset = 0) => {
    const r = surface(L, u, Y, v), X = r.X, f = r.f;
    tint(L, fin, X, Y, f, u, c);
    if (inset) { outward(L, v, w); v.addScaledVector(w, -inset); }
    const jw = jawWeight(L, u, X, Y, lower);
    return S.vert(v, faceUV(u, Y), inset && Math.abs(u) > 1.02 ? [c[0] * seamCol[0], c[1] * seamCol[1], c[2] * seamCol[2]] : c, jw > 0.002 ? ['head', 'jaw', jw] : 'head', f > 0 ? [X, Y, f] : null);
  };
  // the mandible seam is cut only near the hinge; from there to the lips the cheek is one skin
  const groove = (u) => 0.009 * L.W * sst(0.95, 1.3, Math.abs(u));
  // ---- upper part: from the seam to the crown ----
  const tAt = (j) => { const t = j / UP; return t < 0.7 ? 0.6 * (t / 0.7) : 0.6 + 0.4 * Math.sin(((t - 0.7) / 0.3) * PI * 0.5); };
  const yUp = (u, j) => { const s = seamY(L, u); return s + (1 - s) * tAt(j); };
  const rows = [], uy = [];
  // the two eye windows: cut a block of cells, loft from its border to the almond
  const near = (list, val) => { let b = 0; for (let i = 1; i < list.length; i++) if (Math.abs(list[i] - val) < Math.abs(list[b] - val)) b = i; return b; };
  const cols = Array.from({ length: NU + 1 }, (_, i) => uAt(i));
  const holes = [1, -1].map((s) => {
    const xa = L.ex - L.eyeW * 1.3, xb = L.ex + L.eyeW * 1.42, ua = near(cols, solveU(L, s * xa, L.ey)), ub = near(cols, solveU(L, s * xb, L.ey));
    const i0 = Math.min(ua, ub), i1 = Math.max(ua, ub), um = cols[Math.round((i0 + i1) / 2)];
    const yl = Array.from({ length: UP + 1 }, (_, j) => yUp(um, j));
    return { s, i0, i1, j0: near(yl, L.ey - L.eyeDn * 1.55 - 0.02), j1: near(yl, L.ey + L.eyeUp * 1.4 + 0.02) };
  });
  const inside = (i, j, open) => holes.some((h) => (open ? i > h.i0 && i < h.i1 && j > h.j0 && j < h.j1 : i >= h.i0 && i < h.i1 && j >= h.j0 && j < h.j1));
  for (let j = 0; j <= UP; j++) {
    const row = [], ry = [];
    for (let i = 0; i <= NU; i++) { const u = cols[i], Y = yUp(u, j); ry.push(Y); row.push(inside(i, j, true) ? -1 : put(u, Y, false, j === 0 ? groove(u) : 0)); }
    rows.push(row); uy.push(ry);
    S.weld.set(row[0], row[NU]);
  }
  for (let j = 0; j < UP; j++) for (let i = 0; i < NU; i++) if (!inside(i, j, false)) S.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]);
  // upper lip turns in behind the seam
  const inLip = cols.map((_, i) => i).filter((i) => Math.abs(cols[i]) < L.uMouth * 1.25);
  const edgeOf = (lower) => inLip.map((i) => { const u = cols[i], Y = seamY(L, u), X = surface(L, u, Y, v).X; v.z -= 0.004 * L.D; return S.vert(v, BLANK, [0.45, 0.2, 0.18], ['head', 'jaw', jawWeight(L, u, X, Y, lower)], [X, Y, 1]); });
  const lipIn = (dy, lower) => inLip.map((i) => {
    const u = cols[i];
    const X = surface(L, u, seamY(L, u), v).X; v.z -= 0.055 * L.D; v.y += dy * L.Hh;
    return S.vert(v, BLANK, [0.3, 0.1, 0.1], ['head', 'jaw', jawWeight(L, u, X, seamY(L, u), lower)], [X, seamY(L, u), 1]);
  });
  S.strip([lipIn(0.02, false), edgeOf(false)]);

  // ---- eye windows ----
  holes.forEach((h, k) => {
    const eye = eyes[k], per = [];
    for (let i = h.i0; i < h.i1; i++) per.push([i, h.j0]);
    for (let j = h.j0; j < h.j1; j++) per.push([h.i1, j]);
    for (let i = h.i1; i > h.i0; i--) per.push([i, h.j1]);
    for (let j = h.j1; j > h.j0; j--) per.push([h.i0, j]);
    const K = 7, R = L.re * 1.115, cx = h.s * L.ex, rings = [per.map(([i, j]) => rows[j][i])];
    const info = per.map(([i, j]) => { const u = cols[i], Y = uy[j][i], X = surface(L, u, Y, v).X; const th = Math.atan2((Y - L.ey) / (Y > L.ey ? L.eyeUp : L.eyeDn), (h.s * (X - cx)) / L.eyeW); const e = eyeOutline(L, th < 0 ? th + PI * 2 : th); return { X, Y, xe: cx + h.s * e[0], ye: L.ey + e[1] }; });
    for (let r = 1; r <= K; r++) {
      const t = 1 - (1 - r / K) ** 1.5, ring = [];
      for (const o of info) {
        const X = mix(o.X, o.xe, t), Y = mix(o.Y, o.ye, t), u = solveU(L, X, Y), sf = surface(L, u, Y, v);
        const zb = onBall(eye, R, v.x, v.y) + 0.012 * L.D * gs(t - 0.86, 0.1), b = sst(0.25, 1, t);
        v.z = mix(v.z, zb, b);
        tint(L, fin, X, Y, sf.f, u, c);
        const rim = 1 - 0.3 * sst(0.8, 1, t); ring.push(S.vert(v, faceUV(u, Y), [c[0] * rim, c[1] * rim * (1 - 0.12 * (1 - rim)), c[2] * rim], 'head', [X, Y, sf.f]));
      }
      rings.push(ring);
    }
    for (const [sh, dz, ck] of [[0.99, 0.05, 0.5], [0.97, 0.4, 0.2]]) rings.push(info.map((o) => { surface(L, solveU(L, o.xe, o.ye), o.ye, v); v.z = onBall(eye, R, v.x, v.y) - dz * L.re; v.x = eye.x + (v.x - eye.x) * sh; v.y = eye.y + (v.y - eye.y) * sh; return S.vert(v, BLANK, [ck, ck * 0.8, ck * 0.75], 'head', [o.xe, o.ye, 1]); }));
    const n = per.length;
    for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const a = rings[r][i], b = rings[r][(i + 1) % n], d = rings[r + 1][i], e = rings[r + 1][(i + 1) % n]; S.quad(a, b, d, e); }
  });

  // ---- jaw: from under the chin to the seam ----
  const low = [];
  for (let j = 0; j <= LO; j++) {
    const row = [];
    for (let i = 0; i <= NU; i++) { const u = cols[i], a = jawY(L, u), b = seamY(L, u), t = 1 - (1 - j / LO) ** 1.0; row.push(put(u, mix(Math.min(a, b - 0.02), b, t), true, j === LO ? groove(u) : 0)); }
    low.push(row); S.weld.set(row[0], row[NU]);
  }
  S.strip(low);
  S.strip([edgeOf(true), lipIn(-0.02, true)]);
  // underside, rolled in toward the neck
  const under = [low[0]];
  for (const [k, dy, sh] of [[0.93, -0.018, 0.7], [0.76, 0.0, 0.5], [0.52, 0.1, 0.25]]) under.unshift(cols.map((u) => { const y0 = jawY(L, u); surface(L, u, y0, v); v.x *= k; v.z = v.z * k; v.y += dy * L.Hh; return S.vert(v, BLANK, [sh, sh * 0.88, sh * 0.82], ['head', 'jaw', 1 - sst(1.2, 1.8, Math.abs(u))]); }));
  S.strip(under);
  // hairline seam: across the cheeks both halves share one normal, so only the groove shows
  for (let i = 0; i <= NU; i++) if (Math.abs(cols[i]) > L.uMouth * 1.05) S.weld.set(rows[0][i], low[LO][i]);
}

/** Ear: an outline swept through a small profile, tilted back and out from the head. */
function buildEar(S, L, s, col) {
  const u = s * 1.72, Y = -0.1, h = 0.2 * L.Hh * (1 + 0.25 * L.age), wd = 0.5;
  base(L, u, Y, v);
  const C = v.clone(); C.x -= s * 0.05 * L.W;
  const up = new THREE.Vector3(0, 0.985, -0.17), back = new THREE.Vector3(s * 0.52, 0.12, -0.85).normalize(), out = new THREE.Vector3(s * 0.85, 0, 0.5).normalize();
  const prof = [[0, 0.02], [0.28, 0.0], [0.5, 0.1], [0.62, 0.3], [0.74, 0.22], [0.86, 0.42], [0.96, 0.44], [1.0, 0.28], [0.9, 0.05], [0.6, -0.2]], n = 22, rows = [];
  for (const [r, z] of prof) {
    const row = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * PI * 2, sy = Math.sin(a), cx = Math.cos(a);
      const lobe = gs(sy + 1, 0.45), x = (cx * (0.62 + 0.13 * sy) + 0.12) * wd * 1.55, y = sy * (1 - 0.1 * lobe);
      const front = sst(0.2, -0.9, cx), zz = z * (1 - 0.75 * front) * (1 - 0.6 * lobe * (r < 0.8 ? 0 : 1)) + 0.12 * lobe * (r > 0.3 ? 1 : 0);
      w.copy(C).addScaledVector(back, x * r * h).addScaledVector(up, y * r * h).addScaledVector(out, zz * h * 0.6);
      const k = r < 0.55 ? 0.62 : r < 0.8 ? 0.8 : 1;
      row.push(S.vert(w, BLANK, [col[0] * k, col[1] * k * (0.94), col[2] * k * 0.92], 'head'));
    }
    S.weld.set(row[0], row[n]); rows.push(row);
  }
  S.strip(rows, s > 0);
}

/** Brow: overlapping lacquer strokes following the sculpted ridge. */
function browPath(L, t) {
  const F = L.f, X = 0.145 + 0.5 * t;
  const Y = L.browY - 0.012 - 0.022 * (1 - t) ** 2 + 0.03 * (0.4 + F.browArch) * Math.sin(PI * Math.pow(t, 1.25)) - 0.035 * t * t - 0.012 * L.ridge * (1 - t);
  return [X, Y, 0.034 * F.browThick * (0.55 + 0.75 * Math.sin(PI * Math.min(1, 0.22 + t * 0.62))) * (1 - 0.75 * Math.pow(t, 3))];
}
function buildBrow(S, L, s, col) {
  const n = 20, prof = [[-1, -0.006], [-0.72, 0.012], [-0.1, 0.02], [0.55, 0.016], [1, -0.006]], rows = [];
  for (const [a, lift] of prof) {
    const row = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, [X, Y, h] = browPath(L, t);
      const hair = (i % 3) / 2, yy = Y + a * h * (a > 0 ? 0.95 + 0.1 * hair : 1), xx = s * (X + a * h * 0.35);
      const sf = surface(L, solveU(L, xx, yy), yy, v);
      outward(L, v, w); v.addScaledVector(w, (lift * (1 - 0.7 * t ** 4) * (0.8 + 0.2 * hair)) * L.W);
      const k = 0.8 + 0.5 * hair * (a > -0.5 ? 1 : 0.4);
      row.push(S.vert(v, BLANK, [col[0] * k, col[1] * k, col[2] * k], 'head', [xx, Y, sf.f]));
    }
    rows.push(row);
  }
  S.strip(rows, s < 0);
}

/** Lids: caps on the eyeball whose edges curve down to the corners, with a lash fringe. Built closed-to-level; the bones turn them. */
function buildLids(S, L, eye, sd, s, P, fin) {
  const shade = new THREE.Color(fin.paintColor).lerp(new THREE.Color('#5a3630'), 0.65), dark = new THREE.Color(fin.brow).multiplyScalar(0.55);
  const n = 22, at = (R, az, el) => v.set(eye.x + R * Math.sin(az) * Math.cos(el), eye.y + R * Math.sin(el), eye.z + R * Math.cos(az) * Math.cos(el));
  for (const upper of [true, false]) {
    const R = L.re * (upper ? 1.075 : 1.05), bone = (upper ? 'lidU_' : 'lidD_') + sd, sg = upper ? 1 : -1;
    const edge = (az) => -sg * (upper ? 0.25 : 0.3) * Math.min(1.5, Math.pow(Math.abs(Math.sin(az)) / 0.8, 2.2)) + L.tilt * 1.2 * s * Math.sin(az);
    const rows = [];
    for (const [de, r, k] of [[0.03, 0.95, 0.35], [0, 0.975, 0.6], [0.012, 1, 0.85], [0.1, 1.006, 0.8], [0.3, 1, 0.9], [0.65, 1, 1], [1.1, 1, 1], [1.6, 1, 1]]) {
      const tone = upper ? sst(0.75, 0.0, de) * (0.3 + 0.35 * L.f.lash) : sst(0.4, 0, de) * 0.25, row = [];
      for (let i = 0; i <= n; i++) { const az = -1.65 + (3.3 * i) / n; at(R * r, az, edge(az) + sg * de); row.push(S.vert(v, BLANK, [k * mix(1, shade.r * 1.2, tone), k * 0.95 * mix(1, shade.g * 1.2, tone), k * 0.92 * mix(1, shade.b * 1.2, tone)], bone)); }
      rows.push(row);
    }
    S.strip(rows, !upper);
    // lash line, then the fringe
    const fr = [], long = upper ? 0.04 + 0.23 * L.f.lash : 0.045 * L.f.lash, m = upper ? 81 : 45;
    for (const [r, e, k] of [[0.985, 0.03, 0], [1.02, 0.0, 0], [1.0, -0.035, 0], [1, 0, 1]]) {
      const row = [];
      for (let i = 0; i <= m; i++) {
        const t = i / m, az = (-1.02 + 2.04 * t), out = clamp((s * Math.sin(az) + 1) / 2, 0, 1), spike = i % 3 === 1 ? 0.7 + 0.3 * ((i * 7) % 5) / 4 : 0.06;
        const len = k * long * (0.35 + 0.95 * out * out) * spike * sst(0, 0.08, t) * sst(1, 0.92, t);
        const th = k ? 1 : (0.45 + 0.55 * out);
        at(R * (r + len), az + k * s * 0.1 * out * L.f.lash, edge(az) + sg * (e * th * (upper ? 1 : 0.6) + len * 0.55));
        row.push(S.vert(v, BLANK, [dark.r, dark.g, dark.b], bone));
      }
      fr.push(row);
    }
    S.strip(fr, upper); S.strip(fr, !upper);
  }
  void P;
}

function skinTo(g, bone, headWorld) {
  g.applyMatrix4(headWorld);
  const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return g;
}

/** Colour of the head under the hair where a hairline or a shave would show skin. */
function buildFar(S, L, dna, eyes, P) {
  const fin = dna.finish, NU = 26, rowsY = [], c = [1, 1, 1], C = (hex, k = 1) => { const q = new THREE.Color(hex).multiplyScalar(k); return [q.r, q.g, q.b]; };
  const lip = new THREE.Color(fin.lip), brow = C(fin.brow), porc = [P.r, P.g, P.b];
  for (const y of [0, 0.35, 0.7, 1]) rowsY.push((u) => mix(jawY(L, u), L.my + 0.39 * sst(0.3, 1.62, Math.abs(u)), y));
  for (const y of [0.14, 0.3, 0.42, 0.52, 0.66, 0.84, 1]) rowsY.push((u) => mix(L.my + 0.39 * sst(0.3, 1.62, Math.abs(u)), 1, y));
  const rows = [];
  rows.push(Array.from({ length: NU + 1 }, (_, i) => { const t = (2 * i) / NU - 1, u = PI * (0.5 * t + 0.5 * t ** 3); surface(L, u, jawY(L, u), v); v.multiplyScalar(0.55); return S.vert(v, BLANK, [porc[0] * 0.4, porc[1] * 0.36, porc[2] * 0.33], 'head'); }));
  rowsY.forEach((fy) => rows.push(Array.from({ length: NU + 1 }, (_, i) => {
    const t = (2 * i) / NU - 1, u = PI * (0.5 * t + 0.5 * t ** 3), Y = fy(u), r = surface(L, u, Y, v);
    tint(L, fin, r.X, Y, r.f, u, c);
    return S.vert(v, BLANK, [porc[0] * c[0], porc[1] * c[1], porc[2] * c[2]], 'head');
  })));
  S.strip(rows);
  // raised, slightly enlarged features: vertices sit on the sculpt, a hair in front of it
  const E = 1.16;
  const patch = (pts, col, bone, lift, turn = null) => {
    const ids = pts.map(([X, Y]) => { surface(L, solveU(L, X, Y), Y, v); v.z += lift * L.D; if (turn) turn(v); return S.vert(v, BLANK, col, bone); });
    for (let i = 1; i + 1 < ids.length; i++) S.tri(ids[0], ids[i], ids[i + 1]);
  };
  const neutral = L.lidShut + (L.lidTop - L.lidShut) * 0.64; // where the lid bone rests: undo it, so the eye faces front
  [1, -1].forEach((s, k) => {
    const eye = eyes[k], sd = s > 0 ? 'L' : 'R', cx = s * L.ex, order = (a) => (s > 0 ? a : a.reverse());
    const disc = (rx, ryU, ryD, n, X0 = 0, Y0 = 0) => order(Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [cx + s * X0 + s * Math.cos(a) * rx, L.ey + Y0 + Math.sin(a) * (Math.sin(a) > 0 ? ryU : ryD)]; }));
    // on the lid bone: when the lids close, the eye turns down out of sight and only the lash line is left
    const flat = (z) => (p) => { p.z = eye.z + L.re * z; p.sub(eye).applyAxisAngle(AX, neutral).add(eye); };
    patch(disc(L.eyeW * E * 1.06, L.eyeUp * E, L.eyeDn * E * 1.05, 10), C('#2c1c1a'), 'lidU_' + sd, 0, flat(1.16));
    patch(disc(L.eyeW * E * 0.94, L.eyeUp * E * 0.74, L.eyeDn * E * 0.95, 10), C('#ece4d8'), 'lidU_' + sd, 0, flat(1.19));
    const ir = 0.11 * L.f.eyeSize * E;
    patch(disc(ir, ir * 0.78, ir * 0.78, 8), C(dna.eyes.iris, 0.85), 'lidU_' + sd, 0, flat(1.215));
    patch(disc(ir * 0.52, ir * 0.42, ir * 0.42, 6), C('#0b0908'), 'lidU_' + sd, 0, flat(1.235));
    patch(disc(ir * 0.24, ir * 0.2, ir * 0.2, 5, s * -ir * 0.4, ir * 0.36), C('#ffffff'), 'lidU_' + sd, 0, flat(1.25));
    patch(disc(L.eyeW * E, 0.02, 0.012, 6, 0, -0.03), C('#3a2420'), 'head', 0.05);
    const top = [], bot = [];
    for (let i = 0; i <= 5; i++) { const [X, Y, h] = browPath(L, i / 5); const hh = Math.max(0.02, h * 1.25); top.push([s * X, Y + hh]); bot.unshift([s * X, Y - hh]); }
    // fan-friendly: emit as quads
    for (let i = 0; i < 5; i++) patch(order([bot[5 - i], bot[4 - i], top[i + 1], top[i]].map((p) => p.slice())), brow, 'brow_' + sd, 0.055);
  });
  const M = L.mw * 1.05, red = [lip.r, lip.g, lip.b];
  patch([[0, L.my], [M, L.my + 0.014], [0.1, L.my + lipUp(L, 0.1) * 1.25], [0, L.my + lipUp(L, 0) * 1.15], [-0.1, L.my + lipUp(L, 0.1) * 1.25], [-M, L.my + 0.014]], red.map((x) => x * 0.72), 'head', 0.09);
  patch([[M, L.my - 0.008], [-M, L.my - 0.008], [-0.12, L.my - lipDn(L, 0) * 1.2], [0.12, L.my - lipDn(L, 0) * 1.2]], red, 'jaw', 0.09);
  patch([[0, L.my - 0.013], [M, L.my + 0.006], [M, L.my + 0.018], [0, L.my + 0.005], [-M, L.my + 0.018], [-M, L.my + 0.006]], [0.09, 0.03, 0.03], 'jaw', 0.1);
  patch([[-0.07, L.tipY - 0.085], [0.07, L.tipY - 0.085], [0.045, L.tipY - 0.055], [-0.045, L.tipY - 0.055]], porc.map((x, i) => x * [0.4, 0.28, 0.25][i]), 'head', 0.05);
}
const AX = new THREE.Vector3(1, 0, 0);

/**
 * Build the head. Lays out facial bones on the sculpt (call before the skeleton's bind inverses are
 * computed), adds rigid parts through `pb`, and returns the mask and eyes as SkinnedMeshes.
 */
export function buildHead(pb, rig, dna) {
  const { M, bones, index } = rig, far = DETAIL.k < 1;
  const L = layout(dna, M), fin = dna.finish, MET = METAL_COLORS[fin.metal], FR = fin.frame, P = new THREE.Color(fin.porcelain);
  tint.lip = new THREE.Color(fin.lip);
  const headWorld = bones.head.matrixWorld;

  // ---- facial bones ----
  const eyes = [];
  for (const [sd, s] of [['L', 1], ['R', -1]]) {
    base(L, solveU(L, s * L.ex, L.ey), L.ey, v);
    const e = new THREE.Vector3(v.x, v.y, v.z - L.re * 1.2);
    eyes.push(e);
    for (const b of ['eye_', 'lidU_', 'lidD_']) bones[b + sd].position.copy(e);
    surface(L, solveU(L, s * 0.36, L.browY), L.browY, v);
    bones['brow_' + sd].position.copy(v);
  }
  bones.jaw.position.set(0, L.c.y - 0.2 * L.Hh, -0.06 * L.D);
  L.jawAt = bones.jaw.position.clone();
  bones.root.updateMatrixWorld(true);
  // angles (up positive) at which the lids clear the opening; faceanim.js moves between these
  L.lidTop = Math.asin(clamp((L.eyeUp * L.Hh) / (L.re * 1.06), 0, 0.95)) + 0.05;
  L.lidBottom = -Math.asin(clamp((L.eyeDn * L.Hh) / (L.re * 1.05), 0, 0.9)) - 0.04;
  L.lidShut = -0.3;
  L.lidRest = L.lidTop * 0.7;
  L.hat = hatLine(dna);

  const S = new Shell(L, index), meshes = [], hideEars = earsHidden(dna);
  const mk = (g, mat, name, shadow) => { const m = new THREE.SkinnedMesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; meshes.push(m); return m; };
  const earCol = [1.0, 0.93, 0.9];
  let mat = null, eMat = null;
  if (far) {
    buildFar(S, L, dna, eyes, P);
    if (!hideEars) for (const s of [1, -1]) { base(L, s * 1.72, -0.1, v); S.geo(xf(sphere(1, 12, 8), [v.x + s * 0.03 * L.W, v.y, v.z - 0.03 * L.D], [0, s * 25, 0], [0.09 * L.W, 0.19 * L.Hh, 0.11 * L.D]), fin.ears === 'brass' ? new THREE.Color(MET).toArray() : [P.r * 0.95, P.g * 0.88, P.b * 0.85], 'head'); }
    mk(S.build(headWorld, false), new THREE.MeshBasicMaterial(), 'face:mask', true);
  } else {
    buildMask(S, L, dna, eyes);
    if (!hideEars && fin.ears === 'porcelain') for (const s of [1, -1]) buildEar(S, L, s, earCol);
    const bc = new THREE.Color(fin.brow);
    // these parts share the mask's material, so divide out the porcelain tint their colours get multiplied by
    const un = [Math.min(4, bc.r / P.r), Math.min(4, bc.g / P.g), Math.min(4, bc.b / P.b)];
    ['L', 'R'].forEach((sd, k) => { buildBrow(S, L, k ? -1 : 1, un); buildLids(S, L, eyes[k], sd, k ? -1 : 1, P, fin); });
    // teeth: one enamelled arc, behind the lips
    const arc = xf(cyl(L.mw * 1.3 * L.W, L.mw * 1.24 * L.W, 0.1 * L.Hh, 30, true), [0, L.c.y + (L.my + 0.04) * L.Hh, 0.56 * L.D], [0, 0, 0], [1, 1, (0.23 * L.D) / (L.mw * L.W)]);
    S.geo(arc, [1.02, 0.99, 0.93], 'head', (p) => { const a = Math.atan2(p.x, p.z - 0.56 * L.D); return 0.62 + 0.38 * Math.min(1, Math.abs(Math.sin(a * 7.5)) * 3); });
    mat = faceMaterial(paintFace(dna, L), { color: P, gloss: fin.gloss, crackle: clamp(0.06 + 0.5 * dna.persona.age * dna.persona.age + 0.35 * dna.condition.wear, 0, 0.75) });
    const mask = mk(S.build(headWorld), mat, 'face:mask', true);
    mask.morphTargetInfluences = MORPHS.map(() => 0);
    mask.morphTargetDictionary = Object.fromEntries(MORPHS.map((k, i) => [k, i]));
    // ---- eyes ----
    eMat = eyeMaterial(dna.eyes.iris, dna.condition.energy);
    const pos = [], nor = [], si = [], sw = [], idx = [];
    ['L', 'R'].forEach((sd, k) => {
      const g = new THREE.SphereGeometry(1, 30, 20, 0, PI * 2, 0, PI * 0.62); g.rotateX(PI / 2);
      const n = g.attributes.position, o = pos.length / 3;
      for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i); nor.push(v.x, v.y, v.z); const bulge = 1 + 0.012 * sst(0.8, 0.95, v.z); v.multiplyScalar(L.re * bulge).add(eyes[k]); pos.push(v.x, v.y, v.z); si.push(index['eye_' + sd], 0, 0, 0); sw.push(1, 0, 0, 0); }
      for (let i = 0; i < g.index.count; i++) idx.push(o + g.index.getX(i));
      g.dispose();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx); g.applyMatrix4(headWorld);
    mk(g, eMat, 'eyes', false).receiveShadow = true;
    // the dark inside of the head: what the seams, mouth and eye corners open onto
    pb.add(xf(sphere(1, 18, 12), [0, L.c.y + 0.06 * L.Hh, -0.05 * L.D], [0, 0, 0], [L.W * 0.7, L.Hh * 0.7, L.D * 0.66]), 'head', 'dark', '#fff', { tag: 'skull' });
    pb.add(xf(sphere(1, 16, 10), [0, L.c.y + (L.my - 0.03) * L.Hh, L.D * 0.4], [0, 0, 0], [L.W * 0.44, L.Hh * 0.2, L.D * 0.28]), 'head', 'dark', '#fff', { tag: 'mouth' });
    pb.add(xf(sphere(1, 12, 8), [0, L.c.y + (L.my - 0.13) * L.Hh - L.jawAt.y, L.D * 0.5 - L.jawAt.z], [14, 0, 0], [L.W * 0.17, L.Hh * 0.045, L.D * 0.22]), 'jaw', 'porcelain', '#8c3f3a', { tag: 'mouth' });
    // jaw hinge: a slotted pivot under each ear, and two pins holding the mask to the back plate
    if (!hideEars) for (const s of [1, -1]) {
      const at = (u, Y, r, h, matn, col, hex) => { base(L, u, Y, v); outward(L, v, w); const g2 = hex ? new THREE.CylinderGeometry(r, r * 1.15, h, hex) : cyl(r, r * 1.15, h, 16); q.set(0, 1, 0); g2.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(q, w)); g2.translate(v.x + w.x * h * 0.3, v.y + w.y * h * 0.3, v.z + w.z * h * 0.3); pb.add(g2, 'head', matn, col, { tag: 'ear' }); };
      at(s * 1.5, -0.215, 0.075 * L.W, 0.03 * L.W, 'metal', MET); at(s * 1.5, -0.215, 0.038 * L.W, 0.055 * L.W, 'frame', FR, 6);
      at(s * 1.82, 0.32, 0.028 * L.W, 0.03 * L.W, 'metal', MET);
      if (fin.ears === 'brass') { // turned brass sound-cups in place of ears
        at(s * 1.72, -0.06, 0.25 * L.W, 0.1 * L.W, 'metal', MET); at(s * 1.72, -0.06, 0.18 * L.W, 0.16 * L.W, 'frame', FR); at(s * 1.72, -0.06, 0.12 * L.W, 0.19 * L.W, 'metal', MET);
        base(L, s * 1.72, -0.06, v); pb.add(xf(torus(0.25 * L.W, 0.03 * L.W, 6, 22), [v.x + s * 0.06 * L.W, v.y, v.z], [0, 90 - s * 8, 0]), 'head', 'metal', MET, { tag: 'ear' });
      }
    }
  }
  buildHair(pb, L, dna);
  return { meshes, faceMaterial: mat, eyeMaterial: eMat, layout: L };
}
void mouthY;
