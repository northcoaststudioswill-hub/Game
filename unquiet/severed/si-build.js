// Severed Identity: character construction.
// Bodies, heads, hands and garments are sculpted as signed distance fields,
// meshed once with surface nets, and skinned to one shared skeleton.
import * as THREE from './three.module.min.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const BN = ['root', 'pelvis', 'spine1', 'spine2', 'chest', 'neck', 'head', 'jaw', 'eyeL', 'eyeR', 'browL', 'browR',
  'clavL', 'uarmL', 'farmL', 'handL', 'clavR', 'uarmR', 'farmR', 'handR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
  'hood', 'cowl', 'hemF', 'hemB', 'hemL', 'hemR', 'scarf1', 'scarf2', 'hair'];
export const B = {}; BN.forEach((n, i) => B[n] = i);
const PAR = { pelvis: 'root', spine1: 'pelvis', spine2: 'spine1', chest: 'spine2', neck: 'chest', head: 'neck', jaw: 'head',
  eyeL: 'head', eyeR: 'head', browL: 'head', browR: 'head', clavL: 'chest', uarmL: 'clavL', farmL: 'uarmL', handL: 'farmL',
  clavR: 'chest', uarmR: 'clavR', farmR: 'uarmR', handR: 'farmR', thighL: 'pelvis', shinL: 'thighL', footL: 'shinL',
  thighR: 'pelvis', shinR: 'thighR', footR: 'shinR', hood: 'head', cowl: 'chest', hemF: 'pelvis', hemB: 'pelvis',
  hemL: 'pelvis', hemR: 'pelvis', scarf1: 'chest', scarf2: 'scarf1', hair: 'head' };
const PI_ = BN.map(n => n === 'root' ? -1 : B[PAR[n]]);
const isAnc = (a, b) => { let p = PI_[b]; if (p === a) return true; if (p < 0) return false; return PI_[p] === a; };
const adj = (a, b) => a === b || isAnc(a, b) || isAnc(b, a);
export const ARM_A = 40 * Math.PI / 180;

/* ---------- noise ---------- */
const fr = x => x - Math.floor(x);
const h3 = (x, y, z) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
export function n3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = h3(xi, yi, zi), b = h3(xi + 1, yi, zi), c = h3(xi, yi + 1, zi), d = h3(xi + 1, yi + 1, zi),
    e = h3(xi, yi, zi + 1), f = h3(xi + 1, yi, zi + 1), g = h3(xi, yi + 1, zi + 1), h = h3(xi + 1, yi + 1, zi + 1);
  return ((a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v) * (1 - w) + ((e + (f - e) * u) * (1 - v) + (g + (h - g) * u) * v) * w;
}
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const band = (v, c, hw) => clamp(.5 - (Math.abs(v - c) - hw) / .012, 0, 1);

/* ---------- primitives ---------- */
export function RC(b, a, c, r1, r2, sx = 1, sz = 1, o) {
  const q = { t: 0, b, ax: a.x, ay: a.y, az: a.z, bx: c.x, by: c.y, bz: c.z, r1, r2, sx, sz, cx: (a.x + c.x) / 2, cy: (a.y + c.y) / 2, cz: (a.z + c.z) / 2 };
  q.R = a.distanceTo(c) / 2 + Math.max(r1, r2) * Math.max(sx, sz, 1); return Object.assign(q, o);
}
export function EL(b, c, r, o) { return Object.assign({ t: 1, b, cx: c.x, cy: c.y, cz: c.z, rx: r.x, ry: r.y, rz: r.z, R: Math.max(r.x, r.y, r.z) }, o); }
function sdRC(px, py, pz, q) {
  const bax = q.bx - q.ax, bay = q.by - q.ay, baz = q.bz - q.az, l2 = bax * bax + bay * bay + baz * baz, rr = q.r1 - q.r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - q.ax, pay = py - q.ay, paz = pz - q.az, y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const qx = pax * l2 - bax * y, qy = pay * l2 - bay * y, qz = paz * l2 - baz * y, x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - q.r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - q.r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - q.r1;
}
function dP(q, x, y, z) {
  if (q.t === 1) {
    const px = (x - q.cx) / q.rx, py = (y - q.cy) / q.ry, pz = (z - q.cz) / q.rz, k0 = Math.sqrt(px * px + py * py + pz * pz);
    if (k0 < 1e-5) return -Math.min(q.rx, q.ry, q.rz);
    const ax = px / q.rx, ay = py / q.ry, az = pz / q.rz; return k0 * (k0 - 1) / Math.sqrt(ax * ax + ay * ay + az * az);
  }
  return sdRC((x - q.cx) / q.sx + q.cx, y, (z - q.cz) / q.sz + q.cz, q) * Math.min(1, q.sx, q.sz);
}
function fieldOf(prims, k, x, y, z, cut = .14) {
  let d = 9;
  for (let i = 0; i < prims.length; i++) {
    const q = prims[i], ex = x - q.cx, ey = y - q.cy, ez = z - q.cz, bd = Math.sqrt(ex * ex + ey * ey + ez * ez) - q.R;
    if (bd > cut) { if (!q.sub && bd < d) d = bd; continue; }
    const di = dP(q, x, y, z);
    if (q.sub) { const kk = q.k, h = clamp(.5 - .5 * (d + di) / kk, 0, 1); d = d + (-di - d) * h + kk * h * (1 - h); }
    else { const kk = q.k || k, h = Math.max(kk - Math.abs(d - di), 0) / kk; d = Math.min(d, di) - h * h * kk * .25; }
  }
  return d;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

/* ---------- grid + surface nets ---------- */
function fillGrid(fn, g) {
  const [nx, ny, nz] = g.n, f = new Float32Array(nx * ny * nz); let i = 0;
  for (let z = 0; z < nz; z++) { const pz = g.min[2] + z * g.cell; for (let y = 0; y < ny; y++) { const py = g.min[1] + y * g.cell; for (let x = 0; x < nx; x++) f[i++] = fn(g.min[0] + x * g.cell, py, pz); } }
  g.f = f; return g;
}
function mkGrid(min, max, cell) { return { min, cell, n: [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / cell) + 1) }; }
function samp(g, x, y, z) {
  const [nx, ny, nz] = g.n, f = g.f;
  let gx = clamp((x - g.min[0]) / g.cell, 0, nx - 1.001), gy = clamp((y - g.min[1]) / g.cell, 0, ny - 1.001), gz = clamp((z - g.min[2]) / g.cell, 0, nz - 1.001);
  const xi = gx | 0, yi = gy | 0, zi = gz | 0, u = gx - xi, v = gy - yi, w = gz - zi, i = xi + nx * (yi + ny * zi), sy = nx, sz = nx * ny;
  return ((f[i] * (1 - u) + f[i + 1] * u) * (1 - v) + (f[i + sy] * (1 - u) + f[i + sy + 1] * u) * v) * (1 - w) +
    ((f[i + sz] * (1 - u) + f[i + sz + 1] * u) * (1 - v) + (f[i + sz + sy] * (1 - u) + f[i + sz + sy + 1] * u) * v) * w;
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
function surfaceNets(g) {
  const [nx, ny, nz] = g.n, f = g.f, sy = nx, sz = nx * ny, vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], c = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const i = x + sy * y + sz * z; let m = 0;
    for (let k = 0; k < 8; k++) { const v = f[i + (k & 1) + ((k >> 1) & 1) * sy + ((k >> 2) & 1) * sz]; c[k] = v; if (v < 0) m |= 1 << k; }
    if (m === 0 || m === 255) continue;
    let px = 0, py = 0, pz = 0, cnt = 0;
    for (let e = 0; e < 12; e++) {
      const a = EDGES[e][0], b = EDGES[e][1]; if ((c[a] < 0) === (c[b] < 0)) continue;
      const t = c[a] / (c[a] - c[b]);
      px += (a & 1) + ((b & 1) - (a & 1)) * t; py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; pz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; cnt++;
    }
    vid[i] = pos.length / 3; pos.push(g.min[0] + (x + px / cnt) * g.cell, g.min[1] + (y + py / cnt) * g.cell, g.min[2] + (z + pz / cnt) * g.cell);
  }
  const st = [1, sy, sz];
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = x + sy * y + sz * z, v0 = f[i];
    for (let a = 0; a < 3; a++) {
      const v1 = f[i + st[a]]; if ((v0 < 0) === (v1 < 0)) continue;
      const u = st[(a + 1) % 3], v = st[(a + 2) % 3], q0 = vid[i], q1 = vid[i - u], q2 = vid[i - u - v], q3 = vid[i - v];
      if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue;
      if (v0 < 0) idx.push(q0, q1, q2, q0, q2, q3); else idx.push(q0, q2, q1, q0, q3, q2);
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

/* Build a BufferGeometry from a grid. attr(i,x,y,z,out) fills colour, fx and skin data. */
function meshGrid(g, attr, aoR = .04) {
  const { pos, idx } = surfaceNets(g), n = pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 4), fx = new Float32Array(n * 4),
    si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), h = g.cell * .8,
    o = { col: [1, 1, 1], kind: 0, tape: 0, ord: 9, jp: 0, bi: [0, 0, 0, 0], bw: [1, 0, 0, 0] };
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let gx = samp(g, x + h, y, z) - samp(g, x - h, y, z), gy = samp(g, x, y + h, z) - samp(g, x, y - h, z), gz = samp(g, x, y, z + h) - samp(g, x, y, z - h);
    const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; nor.set([gx, gy, gz], i * 3);
    const ao = .5 * clamp(samp(g, x + gx * aoR, y + gy * aoR, z + gz * aoR) / aoR, 0, 1) + .5 * clamp(samp(g, x + gx * aoR * 3, y + gy * aoR * 3, z + gz * aoR * 3) / (aoR * 3), 0, 1);
    attr(i, x, y, z, o);
    col.set([o.col[0], o.col[1], o.col[2], ao], i * 4); fx.set([o.tape, o.kind, o.ord, o.jp], i * 4); si.set(o.bi, i * 4); sw.set(o.bw, i * 4);
  }
  // where the field's gradient is unreliable (thin lips, a crease, two shapes meeting) a vertex can get a normal that points into
  // the body and shades as a dark fleck: check each against the triangles round it and take theirs instead when they disagree
  const gn = new Float32Array(n * 3);
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const fxn = uy * vz - uz * vy, fyn = uz * vx - ux * vz, fzn = ux * vy - uy * vx; for (const q of [a, b, c]) { gn[q] += fxn; gn[q + 1] += fyn; gn[q + 2] += fzn; } }
  let sgn = 0; for (let i = 0; i < n * 3; i++) sgn += gn[i] * nor[i]; sgn = sgn < 0 ? -1 : 1; // whichever way this mesh is wound
  for (let i = 0; i < n; i++) { const l = Math.hypot(gn[i * 3], gn[i * 3 + 1], gn[i * 3 + 2]) * sgn; if (!l) continue; const x = gn[i * 3] / l, y = gn[i * 3 + 1] / l, z = gn[i * 3 + 2] / l;
    if (x * nor[i * 3] + y * nor[i * 3 + 1] + z * nor[i * 3 + 2] < .6) { nor[i * 3] = x; nor[i * 3 + 1] = y; nor[i * 3 + 2] = z; } }
  return { pos, nor, col, fx, si, sw, idx };
}
function toGeo(d) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(d.col, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(d.fx, 4));
  if (d.si) { geo.setAttribute('skinIndex', new THREE.BufferAttribute(d.si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(d.sw, 4)); }
  geo.setIndex(new THREE.BufferAttribute(d.idx, 1)); return geo;
}
function mergeData(list) {
  const n = list.reduce((s, d) => s + d.pos.length / 3, 0), m = list.reduce((s, d) => s + d.idx.length, 0);
  const out = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), col: new Float32Array(n * 4), fx: new Float32Array(n * 4), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), idx: new Uint32Array(m) };
  let v = 0, k = 0;
  for (const d of list) {
    out.pos.set(d.pos, v * 3); out.nor.set(d.nor, v * 3); out.col.set(d.col, v * 4); out.fx.set(d.fx, v * 4); out.si.set(d.si, v * 4); out.sw.set(d.sw, v * 4);
    for (let i = 0; i < d.idx.length; i++) out.idx[k++] = d.idx[i] + v; v += d.pos.length / 3;
  }
  return out;
}

/* ---------- skin weights from the sculpt itself ---------- */
const _d = new Float32Array(96), _wb = new Float32Array(BN.length);
function weightsAt(prims, x, y, z, o, ws = .03, tOff = 0, nBody = 1e9) {
  let dm = 9, im = 0;
  for (let i = 0; i < prims.length; i++) {
    const q = prims[i]; if (q.sub) { _d[i] = 9; continue; }
    const ex = x - q.cx, ey = y - q.cy, ez = z - q.cz, bd = Math.sqrt(ex * ex + ey * ey + ez * ez) - q.R;
    _d[i] = bd > .14 ? 9 : dP(q, x, y, z) - (i < nBody ? tOff : 0); if (_d[i] < dm) { dm = _d[i]; im = i; }
  }
  _wb.fill(0); const b0 = prims[im].b;
  for (let i = 0; i < prims.length; i++) if (_d[i] < 9) { const b = prims[i].b; if (adj(b0, b)) { const w = Math.exp(-(_d[i] - dm) / ws); if (w > _wb[b]) _wb[b] = w; } }
  const dom = prims[im];
  if (dom.hem) {
    const u = sst(0, 1, (dom.hem.top - y) / (dom.hem.top - dom.hem.bot) * 1.25) * .92, a = Math.atan2(x, z), c = Math.cos(a), s = Math.sin(a);
    for (let b = 0; b < _wb.length; b++) _wb[b] *= (1 - u);
    let t = 0; for (let b = 0; b < _wb.length; b++) t += _wb[b]; t = t || 1; const k = u / (1 - u + 1e-4) * t;
    _wb[B.hemF] += k * Math.max(0, c) ** 2; _wb[B.hemB] += k * Math.max(0, -c) ** 2; _wb[B.hemL] += k * Math.max(0, s) ** 2; _wb[B.hemR] += k * Math.max(0, -s) ** 2;
  }
  o.bi = [0, 0, 0, 0]; o.bw = [0, 0, 0, 0];
  for (let k = 0; k < 4; k++) { let bb = 0, bv = 0; for (let b = 0; b < _wb.length; b++) if (_wb[b] > bv) { bv = _wb[b]; bb = b; } o.bi[k] = bb; o.bw[k] = bv; _wb[bb] = 0; }
  const t = o.bw[0] + o.bw[1] + o.bw[2] + o.bw[3] || 1; for (let k = 0; k < 4; k++) o.bw[k] /= t;
  return dom;
}

/* ---------- skeleton ---------- */
export function joints(d) {
  const H = d.H, sw = d.sw || 1, hw = d.hw || 1, al = d.arm || 1, hs = (d.hs || 1.08) * (.6 + .4 * H / 1.75), J = {};
  J.root = V(0, 0, 0); J.pelvis = V(0, .53 * H, 0); J.spine1 = V(0, .58 * H, 0); J.spine2 = V(0, .645 * H, 0); J.chest = V(0, .715 * H, 0);
  J.neck = V(0, .828 * H, -.004 * H); J.head = V(0, .872 * H, 0);
  const hc = J.head.clone().add(V(0, .085 * hs, .012 * hs)), es = d.face.es || 1;
  J.jaw = hc.clone().add(V(0, -.03 * hs, .02 * hs)); J.hair = hc.clone().add(V(0, .06 * hs, -.06 * hs)); J.hood = hc.clone().add(V(0, .08 * hs, -.07 * hs));
  J.cowl = V(0, .83 * H, -.05 * H);
  J.scarf1 = V(.03 * H, .80 * H, .07 * H); J.scarf2 = V(.035 * H, .70 * H, .075 * H);
  J.hemF = V(0, .52 * H, .03); J.hemB = V(0, .52 * H, -.03); J.hemL = V(.03, .52 * H, 0); J.hemR = V(-.03, .52 * H, 0);
  const sh = [], dir = [], elb = [], wr = [], hip = [], knee = [], ank = [];
  ['L', 'R'].forEach((n, i) => {
    const s = i ? -1 : 1;
    J['eye' + n] = hc.clone().add(V(s * .033 * es * hs, .0065 * hs, .0735 * hs)); J['brow' + n] = hc.clone().add(V(s * .03 * hs, .03 * hs, .085 * hs));
    J['clav' + n] = V(s * .02 * H, .805 * H, 0); sh[i] = V(s * .108 * H * sw, .80 * H, -.004 * H); dir[i] = V(s * Math.sin(ARM_A), -Math.cos(ARM_A), 0);
    elb[i] = sh[i].clone().addScaledVector(dir[i], .165 * H * al); wr[i] = elb[i].clone().addScaledVector(dir[i], .148 * H * al);
    J['uarm' + n] = sh[i]; J['farm' + n] = elb[i]; J['hand' + n] = wr[i];
    hip[i] = V(s * .05 * H * hw, .50 * H, 0); knee[i] = V(s * .053 * H * hw, .275 * H, .006 * H); ank[i] = V(s * .055 * H * hw, .045 * H, -.01 * H);
    J['thigh' + n] = hip[i]; J['shin' + n] = knee[i]; J['foot' + n] = ank[i];
  });
  return { J, hc, hs, sh, dir, elb, wr, hip, knee, ank, armLen: .313 * H * al };
}
export function makeRig(J) {
  const bones = BN.map(n => { const b = new THREE.Bone(); b.name = n; return b; });
  BN.forEach((n, i) => { if (i) { bones[PI_[i]].add(bones[i]); bones[i].position.copy(J[n]).sub(J[BN[PI_[i]]]); } });
  bones[0].updateMatrixWorld(true);
  const by = {}; BN.forEach((n, i) => by[n] = bones[i]);
  return { bones, by, root: bones[0], skeleton: new THREE.Skeleton(bones), rest: bones.map(b => b.position.clone()) };
}

/* ---------- body ---------- */
function bodyPrims(d, K) {
  const H = d.H, m = d.mass || 1, lm = .5 + .5 * m, sw = d.sw || 1, hw = d.hw || 1, nk = d.neck || 1, P = [];
  P.push(EL(B.pelvis, V(0, .515 * H, 0), V(.088 * H * hw * (.7 + .3 * m), .062 * H, .06 * H * m)));
  P.push(RC(B.spine1, V(0, .55 * H, 0), V(0, .63 * H, .004 * H), .064 * H * m, .066 * H * m, 1.22, .88));
  P.push(RC(B.spine2, V(0, .63 * H, 0), V(0, .70 * H, 0), .066 * H * m, .074 * H * m, 1.3 * (.5 + .5 * sw), .86));
  P.push(RC(B.chest, V(0, .70 * H, 0), V(0, .772 * H, -.004 * H), .07 * H * m, .056 * H * m, 1.42 * sw, .82));
  P.push(RC(B.neck, V(0, .805 * H, -.008 * H), V(0, .872 * H, .002 * H), .035 * H * nk, .03 * H * nk));
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, o = i * 4, sh = K.sh[i];
    P.push(EL(B.pelvis, V(s * .04 * H * hw, .495 * H, -.028 * H), V(.05 * H * m, .05 * H, .05 * H * m)));
    P.push(RC(B.chest, V(s * .032 * H, .818 * H, -.012 * H), V(sh.x * .86, sh.y + .008 * H, sh.z), .027 * H, .03 * H * lm));
    P.push(EL(B.uarmL + o, sh, V(.039 * H * lm, .04 * H * lm, .039 * H * lm)));
    P.push(RC(B.uarmL + o, sh, K.elb[i], .031 * H * lm, .025 * H * lm));
    P.push(RC(B.farmL + o, K.elb[i], K.wr[i], .025 * H * lm, .0165 * H));
    const tb = B.thighL + i * 3;
    P.push(RC(tb, K.hip[i], K.knee[i], .054 * H * lm * (.6 + .4 * m), .036 * H * lm));
    P.push(RC(tb + 1, K.knee[i], K.ank[i], .035 * H * lm, .022 * H));
    P.push(EL(tb + 1, K.knee[i].clone().add(V(0, -.07 * H, -.014 * H)), V(.03 * H * lm, .06 * H, .032 * H * lm)));
    P.push(RC(tb + 2, V(K.ank[i].x, .032 * H, -.03 * H), V(K.ank[i].x * 1.06, .023 * H, .085 * H), .03 * H, .023 * H));
  }
  return P;
}
function markOrd(b, x, y, z, K, H) {
  if (b === B.handL || b === B.handR) return 0;
  if (b >= B.uarmL && b <= B.farmR) { const w = K.wr[b >= B.uarmR ? 1 : 0]; return .05 + Math.hypot(x - w.x, y - w.y, z - w.z) / K.armLen * .45; }
  if (b === B.neck) return .06 + clamp((y - .80 * H) / (.08 * H), 0, 1) * .12;
  if (b === B.head || b === B.jaw || b === B.browL || b === B.browR) return .2 + clamp((y - (K.hc.y - .11 * K.hs)) / (.22 * K.hs), 0, 1) * .55;
  if (b >= B.spine1 && b <= B.chest) return .5 + clamp((.80 * H - y) / (.3 * H), 0, 1) * .3;
  if (b === B.pelvis) return .8;
  return .8 + clamp((.5 * H - y) / (.5 * H), 0, 1) * .2;
}
function jointProx(K, x, y, z) {
  let m = 0; const f = p => { const w = Math.exp(-Math.hypot(x - p.x, y - p.y, z - p.z) / .085); if (w > m) m = w; };
  for (let i = 0; i < 2; i++) { f(K.sh[i]); f(K.elb[i]); f(K.wr[i]); f(K.knee[i]); f(K.hip[i]); } f(K.J.neck); f(K.J.spine2); return m;
}

// clothes are cut out of a field, and where the cut only just crosses the surface it leaves crumbs: a few loose triangles
// hanging in front of a chin or a wrist. Keep the real pieces and drop anything too small to be one.
function dropIslands(d, min = 90) {
  const n = d.pos.length / 3, par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, I = d.idx;
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]), b = find(I[t + 1]), c = find(I[t + 2]); par[b] = a; par[c] = a; }
  const cnt = new Int32Array(n); for (let t = 0; t < I.length; t += 3) cnt[find(I[t])]++;
  let k = 0; const out = new Uint32Array(I.length); for (let t = 0; t < I.length; t += 3) if (cnt[find(I[t])] >= min) { out[k++] = I[t]; out[k++] = I[t + 1]; out[k++] = I[t + 2]; }
  d.idx = out.slice(0, k); return d;
}
// even out the skinning across a mesh: each vertex takes a share of its neighbours' bone weights, so no single vertex
// follows the jaw or a brow on its own and tears a hole when the face moves
function smoothSkin(d, passes = 2) {
  const n = d.pos.length / 3, nb = Array.from({ length: n }, () => []), I = d.idx;
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; nb[a].push(b, c); nb[b].push(a, c); nb[c].push(a, b); }
  let W = Array.from({ length: n }, (_, v) => { const m = new Map(); for (let k = 0; k < 4; k++) { const w = d.sw[v * 4 + k]; if (w > 0) m.set(d.si[v * 4 + k], (m.get(d.si[v * 4 + k]) || 0) + w); } return m; });
  for (let p = 0; p < passes; p++) W = W.map((m, v) => { const o = new Map(); for (const [b, w] of m) o.set(b, w * 2); for (const u of nb[v]) for (const [b, w] of W[u]) o.set(b, (o.get(b) || 0) + w / nb[v].length); return o; });
  for (let v = 0; v < n; v++) { const top = [...W[v]].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, t) => s + t[1], 0) || 1; for (let k = 0; k < 4; k++) { d.si[v * 4 + k] = top[k] ? top[k][0] : 0; d.sw[v * 4 + k] = top[k] ? top[k][1] / sum : 0; } }
}

/* ---------- head: sculpted at higher resolution, individual per character ---------- */
function buildHead(d, K) {
  const F = Object.assign({ w: 1, jw: 1, ck: 1, br: 1, ns: 1, es: 1, mw: 1, jl: 1, nk: 1 }, d.face), S = [], Hr = [], hs = K.hs, hc = K.hc, T = d.toon ? 1 : 0; // toon: the lead's drawn-looking face, with big clear eyes, a small nose, lashes and a fringe
  S.push(EL(B.head, V(0, .02, -.01), V(.078 * F.w * (T ? 1.05 : 1), .095, .098)));
  S.push(RC(B.head, V(0, -.02, .03), V(0, -.05, .04), .062 * F.w, .05 * F.w));
  S.push(RC(B.jaw, V(0, -.058, .042), V(0, -.082 * F.jl, .052), .045 * F.jw, .031 * F.jw));
  if (T) { S.push(RC(B.head, V(0, .012, .088), V(0, -.022, .101 * F.ns), .0058, .0088)); S.push(EL(B.head, V(0, -.028, .0925), V(.0135 * F.ns, .008, .011))); }
  else { S.push(RC(B.head, V(0, .018, .088), V(0, -.022, .104 * F.ns), .008, .0115)); S.push(EL(B.head, V(0, -.03, .094), V(.017 * F.ns, .009, .012))); }
  S.push(EL(B.head, V(0, -.047, .083 - T * .002), V(.021 * F.mw, .0062, .01 - T * .0012), { tag: 1 })); S.push(EL(B.jaw, V(0, -.058, .081 - T * .002), V(.019 * F.mw, .0072, .01 - T * .0012), { tag: 1 }));
  S.push(RC(B.neck, V(0, -.07, -.022), V(0, -.15, -.03), .046 * F.nk, .049 * F.nk));
  for (const s of [1, -1]) {
    const bb = s > 0 ? B.browL : B.browR;
    if (T) { S.push(EL(B.head, V(s * .034 * F.jw * F.w, -.046, .004), V(.018, .024, .026))); S.push(EL(B.head, V(s * .037 * F.ck * F.w, -.018, .064), V(.016, .014, .013))); } // no jaw corners, and cheeks that sit on the front of the face, not out at the sides
    else { S.push(EL(B.head, V(s * .05 * F.jw * F.w, -.048, 0), V(.022, .03, .03))); S.push(EL(B.head, V(s * .052 * F.ck * F.w, -.008, .058), V(.02, .016, .02))); }
    S.push(RC(bb, V(s * .008, .03, .08), V(s * .046 * F.w, .03, .07), .012 * F.br, .011 * F.br));
    S.push(EL(B.head, V(s * .08 * F.w, 0, -.005), V(.008, .024, .015)));
    if (T) { S.push(RC(bb, V(s * .011, .0335, .0925), V(s * .034, .0375, .088), .0034, .0032, 1, 1, { tag: 2, k: .002 })); S.push(RC(bb, V(s * .034, .0375, .088), V(s * .051, .0325, .077), .0031, .0022, 1, 1, { tag: 2, k: .002 })); }
    else S.push(RC(bb, V(s * .012, .032, .0915 + .008 * (F.br - 1)), V(s * .047, .03, .079), .0042, .0032, 1, 1, { tag: 2, k: .003 }));
  }
  const EX = .033 * F.es - T * .0015, EY = T ? .003 : .006, EW = T ? .0215 : .0165, EH = T ? .0142 : .0085;
  for (const s of [1, -1]) S.push(EL(B.head, V(s * EX, EY, .094), V(EW, EH, T ? .0155 : .0145), { sub: true, k: T ? .004 : .006 }));
  const hair = d.hair || { style: 'none' };
  if (hair.style !== 'none') {
    Hr.push(EL(B.head, V(0, .03, -.012), V(.084 * F.w, .095, .103)));
    if (hair.style === 'fluffy') { // a soft heap of it: volume on top and at the sides, and a fringe that falls over the brow to one side
      Hr.push(EL(B.head, V(0, .112, -.005), V(.074, .034, .085))); Hr.push(EL(B.head, V(0, .05, -.085), V(.07, .075, .04)));
      for (const s of [1, -1]) { Hr.push(EL(B.head, V(s * .072, .058, .005), V(.022, .05, .06))); Hr.push(EL(B.head, V(s * .05, .1, .045), V(.036, .028, .04))); }
      Hr.push(EL(B.head, V(.03, .07, .086), V(.04, .024, .024))); Hr.push(EL(B.head, V(-.024, .078, .088), V(.04, .022, .022))); Hr.push(EL(B.head, V(.06, .054, .072), V(.02, .028, .026))); Hr.push(EL(B.head, V(-.062, .062, .068), V(.018, .024, .026)));
      Hr.push(EL(B.head, V(0, .112, .03), V(.062, .03, .06)));
    }
    if (hair.style === 'messy') { Hr.push(EL(B.head, V(.02, .108, .035), V(.045, .022, .05))); Hr.push(EL(B.head, V(-.03, .104, 0), V(.04, .024, .05))); Hr.push(EL(B.head, V(.005, .095, .07), V(.05, .018, .03))); }
    if (hair.style === 'long') { Hr.push(RC(B.hair, V(0, 0, -.075), V(0, -.16, -.085), .062, .04, 1.35, .7)); for (const s of [1, -1]) Hr.push(RC(B.hair, V(s * .075, .02, .0), V(s * .08, -.12, .01), .022, .014)); }
    if (hair.style === 'bun') Hr.push(EL(B.hair, V(0, .06, -.115), V(.035, .035, .035)));
  }
  const all = S.concat(Hr), g = mkGrid([-.105, -.18, -.14], [.105, T ? .165 : .15, .125], (T ? .0038 : .0046) * Math.min(1.2, K.k || 1) * (K.headK || 1)); // headK: a coarser face for anyone only ever seen from the game's distance
  const line = hair.line || 0;
  const hairD = (x, y, z) => { let dh = fieldOf(Hr, .012, x, y, z, .05); dh = Math.max(dh, (.03 + line - (.07 - z) * .78) - y); if (T) dh = Math.max(dh, Math.min(.004 - y, z + .03)); return dh + (T ? .0028 * Math.sin((x * 1.1 + z * .45 + y * .5) * 105 + n3(x * 12, y * 12, z * 12) * 2.2) : .0032 * Math.sin((x + z * .25) * 230 + n3(x * 30, y * 30, z * 30) * 5)); };
  fillGrid((x, y, z) => { const ds = fieldOf(S, .012, x, y, z, .05); return Hr.length ? smin(ds, hairD(x, y, z), .004) : ds; }, g);
  const sk = d.skin, hcol = hair.col || [.1, .08, .07], st = F.stubble || 0;
  const data = meshGrid(g, (i, x, y, z, o) => {
    const dom = weightsAt(all, x, y, z, o, .012), isHair = Hr.length && hairD(x, y, z) < fieldOf(S, .012, x, y, z, .05) + .0015;
    let c = sk.slice(); o.kind = 0;
    if (isHair || dom.tag === 2) { c = hcol.slice(); o.kind = 4; }
    else {
      var hairW = T && Hr.length ? sst(.0075, .0015, hairD(x, y, z) - fieldOf(S, .012, x, y, z, .05)) : 0; // how near the hairline this skin is: it takes some of the hair's colour, so the edge is soft
      if (dom.tag === 1) c = T ? [sk[0] * .88, sk[1] * .64, sk[2] * .62] : [sk[0] * .78, sk[1] * .55, sk[2] * .52];
      // the Stage's singers: the seam between the lips is the inside of the mouth, so when the jaw drops it opens dark
      if (d.seam) { const yy = (y + .0522) / (T ? .0047 : .0054), hw = .0195 * F.mw * Math.sqrt(Math.max(0, 1 - yy * yy)); if (Math.abs(yy) < 1 && Math.abs(x) < hw && z > .07) { const e = sst(1, .55, Math.abs(yy)) * sst(hw, hw * .7, Math.abs(x)); c = c.map((v, k) => v + ([.08, .025, .03][k] - v) * e); } }
      const de = Math.min(Math.hypot(x - .033 * F.es, y - .008, z - .08), Math.hypot(x + .033 * F.es, y - .008, z - .08)), e = 1 - (T ? .1 : .22) * sst(.03, .012, de);
      const ch = sst(.04, .0, Math.hypot(Math.abs(x) - .05, y + .02, z - .06)) * (T ? .17 : .08); c = [c[0] * e * (1 + ch), c[1] * e * (1 - ch * .5), c[2] * e * (1 - ch * .5)];
      if (T && z > .066) { // lashes: a dark line along the upper lid, heavier at the outer corner, and a faint one under the eye; a touch of colour on the nose
        const u = (Math.abs(x) - EX) / EW, v = (y - EY) / EH, r = Math.hypot(u, v), up = sst(-.15, .25, v), la = sst(.74, .92, r) * sst(1.42, 1.14, r) * sst(1.5, 1.15, Math.abs(u)) * (up * (.9 + .3 * sst(0, .9, u)) + (1 - up) * .1);
        c = c.map((q, k) => q + ([.06, .035, .035][k] - q) * Math.min(1, la));
        const nt = sst(.02, .004, Math.hypot(x, y + .027, z - .1)) * .1; c = [c[0] * (1 + nt), c[1] * (1 - nt * .6), c[2] * (1 - nt * .6)];
      }
      if (st) { const a = st * sst(-.022, -.045, y) * sst(-.01, .03, z) * (dom.tag === 1 ? 0 : 1); c = c.map((v, k) => v + (hcol[k] * 1.3 - v) * a); }
    }
    if (!isHair && dom.tag !== 2 && hairW > 0) c = c.map((v, k) => v + (hcol[k] - v) * hairW * .85);
    o.col = c; o.tape = 0; o.jp = 0;
    const X = hc.x + x * hs, Y = hc.y + y * hs, Z = hc.z + z * hs; o.ord = isHair ? 9 : markOrd(B.head, X, Y, Z, K, d.H);
  }, .012);
  if (T) smoothSkin(data, 3);
  for (let i = 0; i < data.pos.length; i += 3) { data.pos[i] = hc.x + data.pos[i] * hs; data.pos[i + 1] = hc.y + data.pos[i + 1] * hs; data.pos[i + 2] = hc.z + data.pos[i + 2] * hs; }
  // eyes: small spheres carried by their own bones so the gaze can move
  const eyes = [];
  for (let e = 0; e < 2; e++) {
    const c0 = K.J[e ? 'eyeR' : 'eyeL'], c = T ? { x: c0.x - (e ? -1 : 1) * .0015 * hs, y: c0.y - .003 * hs, z: c0.z - .0085 * hs } : c0, r = (T ? .0176 : .0122) * hs, sp = new THREE.SphereGeometry(r, T ? 30 : 14, T ? 22 : 10), n = sp.attributes.position.count;
    const p = sp.attributes.position.array, nr = sp.attributes.normal.array, ed = { pos: new Float32Array(n * 3), nor: new Float32Array(nr), col: new Float32Array(n * 4), fx: new Float32Array(n * 4), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), idx: new Uint32Array(sp.index.array) };
    const ir = d.iris || [.25, .17, .1];
    for (let i = 0; i < n; i++) {
      ed.pos.set([p[i * 3] + c.x, p[i * 3 + 1] + c.y, p[i * 3 + 2] + c.z], i * 3); const f = nr[i * 3 + 2];
      let cc = f > .93 ? [.01, .01, .01] : f > .7 ? ir : [.72, .7, .66];
      if (T) { const nx = nr[i * 3], ny = nr[i * 3 + 1], hl = nx * -.3 + ny * .34 + f * .89; // a big iris, lighter low down, a dark ring round it, and one bright catch-light
        cc = hl > .992 ? [1, 1, 1] : f > .962 ? [.012, .012, .014] : f > .74 ? ir.map(q => q * (.75 + (.5 - ny * 2.2) * .5) + .02) : f > .7 ? ir.map(q => q * .3) : [.9, .89, .86]; }
      ed.col.set([cc[0], cc[1], cc[2], .8], i * 4); ed.fx.set([0, 6, 9, 0], i * 4); ed.si.set([e ? B.eyeR : B.eyeL, 0, 0, 0], i * 4); ed.sw.set([1, 0, 0, 0], i * 4);
    }
    eyes.push(ed);
  }
  return toGeo(mergeData([data, ...eyes]));
}

/* ---------- hands: one sculpt shared by everyone, tinted and scaled per character ---------- */
// two resolutions: the fine one for the Stage's close shots, a lighter one for the game, where a hand is a few pixels tall
const HANDS = {};
function handGeo(cell = .0032) {
  if (HANDS[cell]) return HANDS[cell];
  const P = [EL(0, V(-.002, -.05, 0), V(.014, .048, .04)), RC(0, V(0, .012, 0), V(0, -.02, 0), .021, .024, .85, 1)];
  [[.028, .07], [.0095, .078], [-.009, .073], [-.027, .058]].forEach(([z, l]) => {
    // relaxed, not splayed: each finger curls toward the palm a little more than the one before it
    const cu = .55 + Math.abs(z - .028) * 9, k = V(0, -.092, z * .9), m = V(-.012 * cu, -.092 - l * .46, z * .88), t = V(-.04 * cu, -.092 - l * .74, z * .84);
    P.push(RC(0, k, m, .0096, .0086), RC(0, m, t, .0086, .0073));
  });
  P.push(RC(0, V(-.004, -.028, .032), V(-.014, -.06, .052), .0125, .0105), RC(0, V(-.014, -.06, .052), V(-.03, -.085, .045), .0105, .009));
  const g = fillGrid((x, y, z) => fieldOf(P, .007, x, y, z, .05), mkGrid([-.05, -.2, -.062], [.032, .04, .088], cell));
  const HAND = HANDS[cell] = toGeo(Object.assign(meshGrid(g, (i, x, y, z, o) => { o.col = [1, 1, 1]; o.kind = 0; o.tape = 0; o.ord = clamp(.02 + (y + .18) / .2 * .07, 0, .1); o.jp = sst(-.05, .01, y) * .6; }, .01), { si: null }));
  return HAND;
}

// the same hand closed round a grip (a mic, a lantern's bail): fingers folded to the palm, the thumb across them.
// The grip runs through the fist along z, centred near (-.022, -.09, 0).
let FIST = null;
export function fistGeo() {
  if (FIST) return FIST;
  const P = [EL(0, V(-.002, -.05, 0), V(.014, .048, .04)), RC(0, V(0, .012, 0), V(0, -.02, 0), .021, .024, .85, 1)];
  [[.028, .07], [.0095, .078], [-.009, .073], [-.027, .058]].forEach(([z, l]) => {
    const k = V(0, -.088, z * .9), m = V(-.026, -.106 - l * .05, z * .88), t = V(-.044, -.082, z * .84);
    P.push(RC(0, k, m, .0098, .0088), RC(0, m, t, .0088, .0075));
  });
  P.push(RC(0, V(-.004, -.028, .032), V(-.018, -.058, .05), .0125, .0108), RC(0, V(-.018, -.058, .05), V(-.044, -.07, .04), .0108, .0092));
  const g = fillGrid((x, y, z) => fieldOf(P, .007, x, y, z, .05), mkGrid([-.06, -.2, -.062], [.032, .04, .088], .0032));
  FIST = toGeo(Object.assign(meshGrid(g, (i, x, y, z, o) => { o.col = [1, 1, 1]; o.kind = 0; o.tape = 0; o.ord = clamp(.02 + (y + .18) / .2 * .07, 0, .1); o.jp = sst(-.05, .01, y) * .6; }, .01), { si: null }));
  return FIST;
}

// the hand anywhere between open and closed: g = 0 is the relaxed hand, 1 the fist round a grip. Three or four of these, swapped
// as a clip plays, are the fingers moving: a hand closing on the lantern's haft, or clenching and letting go.
const GRIPS = {};
export function gripGeo(g = 1, cell = .0048) {
  if (g <= .01) return handGeo(cell); const key = g.toFixed(2) + '|' + cell; if (GRIPS[key]) return GRIPS[key];
  const L = (a, b) => a + (b - a) * g, P = [EL(0, V(-.002, -.05, 0), V(.014, .048, .04)), RC(0, V(0, .012, 0), V(0, -.02, 0), .021, .024, .85, 1)];
  [[.028, .07], [.0095, .078], [-.009, .073], [-.027, .058]].forEach(([z, l]) => { const cu = .55 + Math.abs(z - .028) * 9;
    const k = V(0, L(-.092, -.088), z * .9), m = V(L(-.012 * cu, -.026), L(-.092 - l * .46, -.106 - l * .05), z * .88), t = V(L(-.04 * cu, -.044), L(-.092 - l * .74, -.082), z * .84);
    P.push(RC(0, k, m, .0096, .0087), RC(0, m, t, .0087, .0074)); });
  const tm = V(L(-.014, -.018), L(-.06, -.058), L(.052, .05)); P.push(RC(0, V(-.004, -.028, .032), tm, .0125, .0106), RC(0, tm, V(L(-.03, -.044), L(-.085, -.07), L(.045, .04)), .0106, .0091));
  const gr = fillGrid((x, y, z) => fieldOf(P, .007, x, y, z, .05), mkGrid([-.06, -.2, -.062], [.032, .04, .088], cell));
  return GRIPS[key] = toGeo(Object.assign(meshGrid(gr, (i, x, y, z, o) => { o.col = [1, 1, 1]; o.kind = 0; o.tape = 0; o.ord = clamp(.02 + (y + .18) / .2 * .07, 0, .1); o.jp = sst(-.05, .01, y) * .6; }, .01), { si: null }));
}

/* ---------- control layer: the wires under the surface ---------- */
function buildWires(d, K, prims) {
  const J = K.J, H = d.H, lines = [], back = V(0, 0, -.025 * H);
  lines.push([J.pelvis, J.spine1.clone().add(back), J.spine2.clone().add(back), J.chest.clone().add(back), J.neck, J.head, K.hc]);
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1;
    lines.push([J.chest, J['clav' + 'LR'[i]], K.sh[i], K.elb[i], K.wr[i]]); lines.push([J.pelvis, K.hip[i], K.knee[i], K.ank[i]]);
    for (const [a, b, c, r] of [[K.sh[i], K.elb[i], K.wr[i], .012 * H], [K.hip[i], K.knee[i], K.ank[i], .016 * H]]) for (let k = 0; k < 2; k++) {
      const pts = []; for (let t = 0; t <= 10; t++) { const u = t / 10, p = u < .5 ? a.clone().lerp(b, u * 2) : b.clone().lerp(c, u * 2 - 1), an = u * 7 + k * 3.1 + i; pts.push(p.add(V(Math.cos(an) * r, 0, Math.sin(an) * r))); }
      lines.push(pts);
    }
    for (let k = 0; k < 4; k++) { const y = (.70 + k * .028) * H, pts = []; for (let t = 0; t <= 6; t++) { const a = t / 6 * Math.PI; pts.push(V(s * Math.sin(a) * .075 * H * (d.sw || 1), y - a * .012 * H, -Math.cos(a) * .045 * H)); } lines.push(pts); }
  }
  const list = [], o = {};
  for (const pts of lines) {
    const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * ((K.headK || 1) > 1.1 ? 2 : 5), .0036, (K.headK || 1) > 1.1 ? 3 : 4, false), n = t.attributes.position.count, p = t.attributes.position.array;
    const dd = { pos: new Float32Array(p), nor: new Float32Array(t.attributes.normal.array), col: new Float32Array(n * 4), fx: new Float32Array(n * 4), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), idx: new Uint32Array(t.index.array) };
    for (let i = 0; i < n; i++) { weightsAt(prims, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], o); dd.col.set([.015, .013, .014, 1], i * 4); dd.fx.set([0, 5, 9, 0], i * 4); dd.si.set(o.bi, i * 4); dd.sw.set(o.bw, i * 4); }
    list.push(dd);
  }
  return toGeo(mergeData(list));
}

/* ---------- the whole character ---------- */
const tick = () => new Promise(r => setTimeout(r, 0));
// k: coarser sculpting (1 = full). Enemies and bosses on phones use a little over 1: about half the triangles, built twice as fast.
export async function buildCharacter(d, say = () => { }, k = 1, opt = {}) {
  const K = joints(d), H = d.H, prims = bodyPrims(d, K), cell = (d.cell || .0145) * k;
  K.H = H; K.d = d; K.k = k; K.headK = opt.head || 1;
  K.armT = (x, y, z, i) => (x - K.sh[i].x) * K.dir[i].x + (y - K.sh[i].y) * K.dir[i].y;
  K.armR = (x, y, z, i) => { const t = K.armT(x, y, z, i); return Math.hypot(x - K.sh[i].x - K.dir[i].x * t, y - K.sh[i].y - K.dir[i].y * t, z - K.sh[i].z); };
  K.armCut = (x, y, z, f) => Math.max(K.armT(x, y, z, 0), K.armT(x, y, z, 1)) - f * K.armLen;
  K.headEl = (grow, o) => EL(B.head, K.hc.clone().add(V(0, .012 * K.hs, 0)), V((.08 + grow) * K.hs, (.105 + grow) * K.hs, (.1 + grow) * K.hs), o);
  K.skirt = (top, bot, r1, r2, sx = 1.1) => RC(B.pelvis, V(0, top * H, 0), V(0, bot * H, 0), r1 * H, r2 * H, sx, 1, { hem: { top: .52 * H, bot: bot * H } });
  const pieces = d.pieces(K), zx = d.zext || .24, xm = Math.abs(K.wr[0].x) + .15;
  const top = K.hc.y + .115 * K.hs + (d.topExt || .08);
  say(d.name + ': sculpting the body'); await tick();
  const g = fillGrid((x, y, z) => fieldOf(prims, .028, x, y, z), mkGrid([-xm, -.03, -zx], [xm, top, zx], cell));
  const skin = d.skin, o2 = {};
  const body = toGeo(meshGrid(g, (i, x, y, z, o) => {
    const dom = weightsAt(prims, x, y, z, o), boot = dom.b === B.footL || dom.b === B.footR;
    o.col = boot ? (d.boots || [.06, .055, .05]) : skin; o.kind = boot ? 5 : 0;
    if (boot && d.bootTrim) { const bt = d.bootTrim, yn = y / H; o.col = yn < .014 ? o.col.map(v => v * .35) : z > K.J.footL.z + .06 * H && yn < .04 ? bt.map(v => v * .7) : Math.abs(yn - .075) < .006 || Math.abs(yn - .058) < .004 ? bt : o.col; } // a dark sole, a capped toe, two straps at the ankle o.tape = 0; o.ord = boot ? 9 : markOrd(dom.b, x, y, z, K, H); o.jp = jointProx(K, x, y, z);
  }));
  say(d.name + ': cutting the clothes'); await tick();
  const pv = (pc, b, x, y, z) => {
    let v = pc.noBody ? 9 : b - pc.t;
    if (pc.extra) { const e = fieldOf(pc.extra, .03, x, y, z); v = pc.noBody ? e : smin(v, e, .03); }
    if (v < .05 && pc.fold) v -= pc.fold(x, y, z);
    return Math.max(v, pc.reg(x, y, z));
  };
  const gg = { min: g.min, cell: g.cell, n: g.n }; let ci = 0;
  fillGrid((x, y, z) => { const b = g.f[ci++]; let v = 9; for (const pc of pieces) { if (!pc.extra && b - pc.t > .06) continue; const pvv = pv(pc, b, x, y, z); if (pvv < v) v = pvv; } return v; }, gg);
  const garment = toGeo(dropIslands(meshGrid(gg, (i, x, y, z, o) => {
    const b = samp(g, x, y, z); let best = pieces[0], bv = 9; for (const pc of pieces) { const v = pv(pc, b, x, y, z); if (v < bv) { bv = v; best = pc; } }
    const pl = best.noBody ? best.extra : best.extra ? prims.concat(best.extra) : prims;
    weightsAt(pl, x, y, z, o, .03, best.t, best.noBody ? 0 : prims.length);
    o.col = best.colFn ? best.colFn(x, y, z) : best.col; o.kind = best.kind; o.tape = best.tape ? best.tape(x, y, z) : 0; o.ord = 9; o.jp = jointProx(K, x, y, z);
  })));
  say(d.name + ': shaping the face'); await tick();
  const head = buildHead(d, K);
  await tick();
  const wires = buildWires(d, K, prims);
  const geo = { body, garment, head, wires, hand: handGeo(d.fineHands ? .0032 : .0048) };
  // hull: one coarse skinned mesh of body, clothes and head together, for the shadows and echoes of lite characters
  const hk = opt.hull || opt.shadowHull; // shadowHull: the coarse mesh for the shadow only; the echoes keep the full sculpt (the lead)
  if (hk) {
    const hp = prims.concat([K.headEl(0)]), gh = mkGrid([-xm, -.03, -zx], [xm, top, zx], cell * (hk > 1 ? hk : 2.6));
    fillGrid((x, y, z) => { const b = fieldOf(hp, .028, x, y, z); let v = b; for (const pc of pieces) { if (!pc.extra && b - pc.t > .06) continue; const pvv = pv(pc, b, x, y, z); if (pvv < v) v = pvv; } return v; }, gh);
    geo[opt.hull ? 'hull' : 'shadowHull'] = toGeo(meshGrid(gh, (i, x, y, z, o) => { weightsAt(hp, x, y, z, o); o.col = skin; o.kind = 0; o.tape = 0; o.ord = 9; o.jp = 0; }));
    geo.hullHand = handGeo(.009);
  }
  return { def: d, K, geo };
}
