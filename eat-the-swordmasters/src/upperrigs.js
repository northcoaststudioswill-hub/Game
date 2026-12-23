// The five masters above the chair. Same rules as rigs.js: nothing here has a skeleton anybody would recognise. One is wet clay on a
// wheel, one is a clock on three legs, one is a snail with a glasshouse, one is an onion, and one is a folding rule.
// Every limb is one smooth taper from inside the body to a tip that curls, or a plank.
import * as THREE from 'three';
import { C, V, part, Feet, clamp, lerp, damp, TAU, lathe, ball, merge, bladeGeo } from './gfx.js';
import { RIGS, INKCOL, Foe, legsOff, tipLag, follow } from './rigs.js';
const { sin, cos, PI, abs, max, min, hypot, atan2, pow } = Math;
const A = V(),
  B = V(),
  D = V(),
  E = V(),
  F = V(),
  G0 = V(),
  H = V(),
  Y = V(),
  X = V(),
  Z = V(),
  M4 = new THREE.Matrix4(),
  UP = V(0, 1, 0);
export const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const DARK = 0x1c0a26;
export const box = (x, y, z, X0 = 0, Y0 = 0, Z0 = 0) => new THREE.BoxGeometry(x, y, z).translate(X0, Y0, Z0);
export const cyl = (a, b, h, n = 10, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
export const hot = (e) => e.st === 'pre' || e.st === 'glint';
export const wind = (e, s) => (e.st === 'pre' ? clamp(e.t / ((s && s.pre) || 0.5), 0, 1) : e.st === 'glint' ? 1 : 0);
// a limb: a curve out of the body, and then a curl. a root, b and c where it bends, d where the curl starts, n which way the curl turns
// (a direction), r0 r1 how thick, curl how tight, w how far round
const _t = V(),
  _n = V(),
  _c = Array.from({ length: 96 }, () => V()),
  _u = V(),
  _v = V(),
  _d = V();
// A tube along any path, however it turns: the same two directions are carried along it, so it never twists or pinches.
// up: which way is up at the start. flat: how thick it is across that
export function tube(S, i, fn, rf, flat = 1, up = null) {
  const n = S.S,
    R = S.R;
  for (let k = 0; k <= n; k++) fn(k / n, _c[k]);
  for (let k = 0; k <= n; k++) {
    _d.subVectors(_c[min(n, k + 1)], _c[max(0, k - 1)]);
    if (_d.lengthSq() < 1e-10) _d.set(0, 1, 0);
    _d.normalize();
    if (!k) {
      _u.copy(up || UP);
      _u.addScaledVector(_d, -_u.dot(_d));
      if (_u.lengthSq() < 1e-3) _u.set(1, 0, 0).addScaledVector(_d, -_d.x);
    } else _u.addScaledVector(_d, -_u.dot(_d));
    _u.normalize();
    _v.crossVectors(_u, _d);
    const r = rf(k / n),
      // how fast it is getting thinner, so that a round end is shaded round
      sl = clamp(
        (rf(max(0, (k - 1) / n)) - rf(min(1, (k + 1) / n))) / max(1e-4, _c[min(n, k + 1)].distanceTo(_c[max(0, k - 1)])),
        -3,
        3,
      ),
      l = 1 / Math.sqrt(1 + sl * sl);
    for (let j = 0; j < R; j++) {
      const an = (j / R) * TAU,
        c = cos(an),
        q = sin(an),
        o = ((i * (n + 1) + k) * R + j) * 3,
        nx = _v.x * c + _u.x * q,
        ny = _v.y * c + _u.y * q,
        nz = _v.z * c + _u.z * q;
      S.nor[o] = (nx + _d.x * sl) * l;
      S.nor[o + 1] = (ny + _d.y * sl) * l;
      S.nor[o + 2] = (nz + _d.z * sl) * l;
      S.pos[o] = _c[k].x + (_v.x * c + _u.x * q * flat) * r;
      S.pos[o + 1] = _c[k].y + (_v.y * c + _u.y * q * flat) * r;
      S.pos[o + 2] = _c[k].z + (_v.z * c + _u.z * q * flat) * r;
    }
  }
}
export function limb(S, i, a, b, c, d, r0, r1, o = {}) {
  const k = o.k ?? 0.72,
    R = o.curl ?? 0.2,
    W = o.w ?? 4.2;
  _t.subVectors(d, c).normalize();
  _n.copy(o.n || UP);
  _n.addScaledVector(_t, -_n.dot(_t));
  if (_n.lengthSq() < 1e-4) _n.set(_t.z, 0, -_t.x);
  _n.normalize();
  const T = X0T.copy(_t),
    N = X0N.copy(_n);
  tube(
    S,
    i,
    (u, q) => {
      if (u <= k || !R) {
        const v = R ? u / k : u,
          w = 1 - v,
          k0 = w * w * w,
          k1 = 3 * w * w * v,
          k2 = 3 * w * v * v,
          k3 = v * v * v;
        return q.set(a.x * k0 + b.x * k1 + c.x * k2 + d.x * k3, a.y * k0 + b.y * k1 + c.y * k2 + d.y * k3, a.z * k0 + b.z * k1 + c.z * k2 + d.z * k3); // prettier-ignore
      }
      // round and in, like a fern
      const v = (u - k) / (1 - k),
        an = v * W,
        r = R * (1 - v * 0.72),
        cx = d.x + N.x * R,
        cy = d.y + N.y * R,
        cz = d.z + N.z * R,
        s = sin(an) * r,
        co = -cos(an) * r;
      return q.set(cx + T.x * s + N.x * co, cy + T.y * s + N.y * co, cz + T.z * s + N.z * co);
    },
    // it ends in a round tip, not a cut one
    (u) => lerp(r0, r1, pow(u, o.pw ?? 0.75)) * (u > 0.93 ? Math.sqrt(max(0.004, 1 - ((u - 0.93) / 0.07) ** 2)) : 1),
    o.flat ?? 1,
    o.up,
  );
}
const X0T = V(),
  X0N = V();
// paint a strand: f(u, across) gives a colour
export function paint(S, i, f) {
  for (let s = 0; s <= S.S; s++)
    for (let r = 0; r < S.R; r++) {
      const c = f(s / S.S, r / S.R);
      S.col.set([c.r, c.g, c.b], ((i * (S.S + 1) + s) * S.R + r) * 3);
    }
  S.geo.attributes.aC.needsUpdate = true;
}
// a mesh between two places
export function between(m, a, b, roll = 0, w = null) {
  Y.subVectors(b, a);
  const l = Y.length() || 1e-3;
  Y.divideScalar(l);
  X.copy(w || UP).cross(Y);
  if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
  X.normalize();
  Z.crossVectors(X, Y);
  M4.makeBasis(X, Y, Z);
  m.position.copy(a);
  m.quaternion.setFromRotationMatrix(M4);
  if (roll) m.rotateY(roll);
  return l;
}
export const vcol = (g, f) => {
  const p = g.attributes.position,
    K = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = f(p.getX(i), p.getY(i), p.getZ(i), i);
    K.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('aC', new THREE.BufferAttribute(K, 3));
  return g;
};

// ================================================================ Uncle Slip
// A pot that has not been fired, and does not mind. What he is about to do is whatever shape he has made himself
const FORMS = {
  // how wide he is, from the foot to the lip, and how tall
  rest: { h: 2.05, r: [0.5, 0.78, 0.98, 1.05, 0.98, 0.82, 0.7, 0.74, 0.8] },
  tall: { h: 2.95, r: [0.4, 0.55, 0.66, 0.66, 0.56, 0.44, 0.36, 0.4, 0.52] },
  bowl: { h: 1.45, r: [0.5, 0.66, 0.92, 1.18, 1.4, 1.56, 1.68, 1.76, 1.8] },
  jug: { h: 2.2, r: [0.55, 0.95, 1.24, 1.3, 1.18, 0.88, 0.6, 0.58, 0.78] },
  lid: { h: 1.35, r: [0.95, 1.3, 1.45, 1.46, 1.36, 1.18, 0.9, 0.55, 0.16] },
  low: { h: 1.05, r: [0.95, 1.25, 1.35, 1.32, 1.22, 1.1, 1.0, 1.02, 1.12] },
};
const at9 = (L, u) => {
  const k = clamp(u, 0, 1) * 8,
    i = min(7, Math.floor(k)),
    f = k - i,
    p0 = L[max(0, i - 1)],
    p1 = L[i],
    p2 = L[i + 1],
    p3 = L[min(8, i + 2)];
  return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)));
};
class Clay extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.35;
    const wet = this.m(0xffffff, { vc: 1, shade: 0x8a2a4a, rim: 0xffd9b8, gloss: 0.95 }),
      cl = this.m(0xe8774c, { shade: 0x8a2a4a, rim: 0xffd0a8, gloss: 0.955 }),
      wd = this.m(0x6a3a2a, { shade: 0x33182a }),
      ir = this.m(0x2b2f6e, { shade: 0x14143f, gloss: 0.94 });
    this.N = 38; // rings
    this.K = 46; // round
    const n = (this.N + 1) * this.K,
      I = [];
    for (let i = 0; i < this.N; i++)
      for (let j = 0; j < this.K; j++) {
        const a = i * this.K + j,
          b = i * this.K + ((j + 1) % this.K);
        I.push(a, b, a + this.K, b, b + this.K, a + this.K);
      }
    const g = (this.vg = new THREE.BufferGeometry());
    this.vp = new Float32Array(n * 3);
    this.vn = new Float32Array(n * 3);
    const col = new Float32Array(n * 3),
      c0 = C(0xe8774c),
      c1 = C(0xf39a6a),
      c2 = C(0xcf5a40),
      bl = C(0x2f5fe0),
      bl2 = C(0x7fb0ff);
    // rings from his own thumbs, and a glaze poured over the top that has not finished running
    for (let i = 0; i <= this.N; i++)
      for (let j = 0; j < this.K; j++) {
        const u = i / this.N,
          an = (j / this.K) * TAU,
          run = 0.8 - 0.16 * max(0, sin(an * 3 + 0.4)) ** 2 - 0.11 * max(0, sin(an * 5 + 2)) ** 3,
          o = u > run ? (u > run + 0.045 ? bl : bl2) : i % 5 === 0 ? c2 : i % 5 === 2 ? c1 : c0;
        col.set([o.r, o.g, o.b], (i * this.K + j) * 3);
      }
    g.setAttribute('position', new THREE.BufferAttribute(this.vp, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.vn, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aC', new THREE.BufferAttribute(col, 3));
    g.setIndex(I);
    this.pot = part(g, wet, {});
    this.g.add(this.pot);
    // inside of the lip: dark, so that he is hollow
    this.in = this.add(new THREE.CircleGeometry(1, 30).rotateX(-PI / 2), this.m(0x5a1838, { glow: 1 }), {
      out: false,
      sh: false,
    });
    this.lidk = this.add(merge([ball(0.2, 12, 9).translate(0, 0.16, 0), cyl(0.09, 0.14, 0.14, 10, 0, 0.02, 0)]), ir, {});
    // the wheel he stands on, and what it stands on
    this.bat = this.add(lathe([[0, 0], [0.86, 0], [0.92, 0.07], [0.86, 0.16], [0, 0.17]], 26), wd, { p: [0, 0.34, 0] }); // prettier-ignore
    this.add(new THREE.TorusGeometry(0.9, 0.035, 6, 30).rotateX(PI / 2), this.m(0xffc93d, { gloss: 0.93 }), { p: [0, 0.42, 0], out: false, sh: false }); // prettier-ignore
    this.lg = this.strands(6, 9, 8, cl);
    this.ft = new Feet(legsOff(6, 1.02), { step: 0.55, T: 0.12, lift: 0.22, max: 3 });
    // two thumbs did his face
    const dk = this.m(0x3a1030, { glow: 1 }),
      gl = this.m(0xffffff, { glow: 1 });
    this.fc = new THREE.Group();
    this.g.add(this.fc);
    this.ey = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.add(part(ball(0.215, 16, 12), cl, { s: [1, 1.12, 0.5], sh: false }));
      q.add(part(ball(0.155, 14, 10), dk, { p: [0, -0.015, 0.075], s: [0.9, 1.1, 0.5], out: false, sh: false }));
      const w = part(ball(0.05, 8, 6), gl, { p: [0.045, 0.05, 0.155], out: false, sh: false });
      q.add(w);
      const b = part(new THREE.TorusGeometry(0.2, 0.065, 7, 14, PI), cl, { p: [0, 0.05, 0.05], sh: false });
      q.add(b);
      q.brow = b;
      q.k = k;
      this.fc.add(q);
      return q;
    });
    this.mo = part(new THREE.TorusGeometry(0.17, 0.045, 6, 14, PI), dk, { out: false, sh: false });
    this.fc.add(this.mo);
    // arms: two coils
    this.ar = this.strands(2, 30, 12, cl);
    this.al = [tipLag(), tipLag()];
    // what he cuts with was fired a long time ago, and somebody has painted it
    this.sword = new THREE.Group();
    const po = this.m(0xffffff, { vc: 1, shade: 0x9ab4ff, glow: 0.45, gloss: 0.95 }),
      bg = vcol(bladeGeo(2.0, 0.24, 0.1), (x, y) => (y > 1.66 || (y * 3.1) % 1 < 0.2 ? C(0x2f5fe0) : C(0xfffaf0)));
    this.sword.add(part(bg, po, {}), part(cyl(0.07, 0.08, 0.5, 9, 0, -0.24, 0), wd, {}), part(cyl(0.2, 0.2, 0.07, 14), ir, {}));
    this.w.add(this.sword);
    this.f = { ...FORMS.rest, r: FORMS.rest.r.slice(), n: 'rest' };
    this.sp = 0;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      w = wind(e, s),
      name = lo > 0.35 ? 'low' : s && s.uForm && e.st !== 'stag' ? s.uForm : e.st === 'roar' ? 'tall' : 'rest',
      to = FORMS[name],
      f = this.f,
      K = 1 - Math.exp(-(name === 'rest' ? 7 : 15) * dt);
    f.h += (to.h - f.h) * K;
    for (let i = 0; i < 9; i++) f.r[i] += (to.r[i] - f.r[i]) * K;
    this.sp += dt * (hot(e) ? 15 : e.st === 'act' ? 22 : 4.5);
    // the pot itself. He is never quite in the middle of himself
    const y0 = 0.5 + this.lean.y,
      P = this.vp,
      Q = this.vn,
      off = 0.035 + 0.05 * (hot(e) ? 1 : 0) + (e.st === 'stag' ? 0.08 : 0),
      dent = clamp((e.max - e.hp) / e.max, 0, 1) || 0;
    for (let i = 0; i <= this.N; i++) {
      const u = i / this.N,
        inn = u > 0.93 && name !== 'lid', // the lip turns in
        r0 = at9(f.r, u) * (inn ? 1 - (u - 0.93) * 1.6 : 1),
        y = y0 + f.h * (inn ? 0.93 + (u - 0.93) * 0.35 : u) * (1 + 0.012 * sin(t * 2.2)),
        cx = off * sin(this.sp + u * 1.4) * u + 0.05 * sin(t * 1.3) * u * u,
        cz = off * cos(this.sp + u * 1.4) * u;
      for (let j = 0; j < this.K; j++) {
        const an = (j / this.K) * TAU,
          // thumb rings, and wherever you have hit him
          r = r0 * (1 + 0.011 * sin(u * 33) + 0.05 * dent * sin(an * 3 + u * 5) * sin(u * PI)) + 0.02 * sin(an * 2 + this.sp),
          o = (i * this.K + j) * 3;
        P[o] = cx + sin(an) * r;
        P[o + 1] = y;
        P[o + 2] = cz + cos(an) * r;
      }
    }
    // which way each bit of it faces, from its neighbours
    for (let i = 0; i <= this.N; i++)
      for (let j = 0; j < this.K; j++) {
        const o = (i * this.K + j) * 3,
          a = (max(0, i - 1) * this.K + j) * 3,
          b = (min(this.N, i + 1) * this.K + j) * 3,
          c = (i * this.K + ((j + 1) % this.K)) * 3,
          d = (i * this.K + ((j + this.K - 1) % this.K)) * 3,
          ux = P[b] - P[a],
          uy = P[b + 1] - P[a + 1],
          uz = P[b + 2] - P[a + 2],
          vx = P[c] - P[d],
          vy = P[c + 1] - P[d + 1],
          vz = P[c + 2] - P[d + 2];
        let nx = vy * uz - vz * uy,
          ny = vz * ux - vx * uz,
          nz = vx * uy - vy * ux;
        const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
        nx *= -l;
        ny *= -l;
        nz *= -l;
        // outwards, whichever way that came out
        const k = nx * sin((j / this.K) * TAU) + nz * cos((j / this.K) * TAU) < -0.2 ? -1 : 1;
        Q[o] = nx * k;
        Q[o + 1] = ny * k;
        Q[o + 2] = nz * k;
      }
    this.vg.attributes.position.needsUpdate = this.vg.attributes.normal.needsUpdate = true;
    const lip = at9(f.r, 0.97) * 0.93,
      ty = y0 + f.h * 0.945;
    this.in.position.set(0, ty, 0);
    this.in.scale.setScalar(lip);
    this.in.visible = name !== 'lid' || f.r[8] > 0.4;
    this.lidk.position.set(0, y0 + f.h * 0.97, 0);
    this.lidk.scale.setScalar(damp(this.lidk.scale.x, name === 'lid' ? 1.15 : 0.001, 14, dt));
    this.bat.rotation.y = this.sp;
    // his face stays where it is, whatever the rest of him does
    const fu = lo > 0.35 ? 0.6 : name === 'bowl' ? 0.55 : name === 'tall' ? 0.7 : name === 'lid' ? 0.5 : 0.66,
      fy = y0 + f.h * fu,
      fr = at9(f.r, fu),
      sl = atan2(at9(f.r, fu - 0.05) - at9(f.r, fu + 0.05), f.h * 0.1),
      gap = min(0.36, 0.34 / max(0.5, fr) + 0.05);
    this.ey.forEach((q) => {
      const a = gap * q.k;
      q.position.set(sin(a) * fr * 1.0, fy, cos(a) * fr);
      q.rotation.set(-sl, a, 0, 'YXZ');
      const bl = t % 4.3 < 0.13 ? 0.1 : e.st === 'glint' ? 1.25 : lo > 0.4 ? 0.55 : 1;
      q.scale.set(1, damp(q.scale.y, bl, 26, dt), 1);
      q.brow.rotation.z = q.k * (hot(e) ? -0.34 : lo > 0.4 ? 0.4 : 0.1 + 0.06 * sin(t * 1.1));
      q.brow.position.y = 0.05 + (e.st === 'glint' ? 0.05 : 0);
    });
    this.mo.position.set(0, fy - 0.36, fr * 1.0 + 0.02);
    this.mo.rotation.set(-sl, 0, hot(e) || e.st === 'act' ? PI : lo > 0.4 ? 0 : PI);
    this.mo.scale.set(1, hot(e) ? 1.3 : 0.45 + 0.1 * sin(t * 1.7), 1);
    // feet: six fat coils
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((q, i) => {
      const [ox, oz] = this.ft.off[i],
        l = hypot(ox, oz);
      this.L(ox * 0.52, 0.46, oz * 0.52, A);
      this.L(ox * 0.98, 0.5, oz * 0.98, B);
      F.copy(q.p);
      F.y += this.py + 0.13;
      E.set(F.x, F.y + 0.24, F.z);
      this.L((ox / l) * 2, 0.4, (oz / l) * 2, G0);
      G0.sub(this.L(0, 0.4, 0, H)).normalize();
      limb(this.lg, i, A, B, E, F, 0.21, 0.1, { n: G0, curl: 0.1, k: 0.76, w: 3.4 });
    });
    this.lg.done();
    // arms
    const sh = lo > 0.35 ? 0.55 : name === 'bowl' ? 0.42 : 0.52,
      sr = at9(f.r, sh),
      sy = y0 + f.h * sh,
      jug = name === 'jug';
    if (jug && hot(e)) {
      // hands on hips. They are handles
      this.hd.set(sr + 0.42, sy + 0.15, 0.1);
      this.dd.set(0.5, 0.85, -0.2);
    } else {
      this.hd.x += max(0, sr - 0.9) * 0.8;
      this.hd.y += name === 'tall' ? 0.45 : 0;
      this.hd.z += max(0, sr - 1) * 0.5;
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 15);
    // out of the side of him, down, and up: the way a handle goes. The end is rolled up, like the end of a coil
    this.L(sr * 0.8, sy - 0.1, 0.02, A);
    this.L(sr + 0.52, sy - 0.18, 0.02, B);
    D.copy(this.sword.position);
    E.lerpVectors(B, D, 0.55);
    E.y -= 0.24;
    Z.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    limb(this.ar, 0, A, B, E, D, 0.27, 0.115, { n: Z, curl: 0.15, w: 8.2, k: 0.64, pw: 0.8 });
    const y2 = jug ? sy + 0.1 : 0.85 + 0.08 * sin(t * 1.9) - lo * 0.3,
      x2 = jug ? sr + 0.14 : sr + 0.46 + 0.05 * sin(t * 1.4);
    this.L(-sr * 0.8, sy - 0.1, 0.02, A);
    this.L(-(sr + 0.5), sy + (jug ? 0.62 : 0.05), jug ? 0 : 0.05, B);
    this.L(-x2, y2, jug ? 0.12 : 0.6 + 0.35 * w, F);
    const q = follow(this.al[0], F.x, F.y, F.z, 14, dt);
    E.lerpVectors(B, q, 0.55);
    E.y -= jug ? 0 : 0.26;
    this.L(-x2 + (jug ? 1 : 0.4), y2 + (jug ? -0.4 : 1.4), jug ? 0 : 0.5, G0)
      .sub(q)
      .normalize();
    limb(this.ar, 1, A, B, E, q, 0.27, 0.1, { n: G0, curl: 0.17, w: 6.2, k: 0.66, pw: 0.8 });
    this.ar.done();
  }
}

// ================================================================ Half Past
// Somebody took the clock out of the house, and it went for a walk. Two hands, and springs to hold them with
class Clock extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.45;
    const wd = this.m(0xd02a62, { shade: 0x64104e, rim: 0xffb0c0, gloss: 0.955 }),
      wd2 = this.m(0x7a1650, { shade: 0x3a0a34 }),
      br = this.m(0xffc93d, { shade: 0xb5602b, rim: 0xfff0b0, gloss: 0.92 }),
      cr = this.m(0xfff4dc, { shade: 0xe0a8b8, glow: 0.35 }),
      dk = this.m(DARK, { glow: 1 }),
      st = this.m(0x2a1330, { shade: 0x120616 });
    // the case: a long skirt with a door in it
    this.cs = new THREE.Group();
    this.g.add(this.cs);
    const prof = [[0, 0], [0.74, 0], [0.8, 0.07], [0.7, 0.2], [0.56, 0.7], [0.47, 1.25], [0.46, 1.6], [0.6, 1.74], [0.62, 1.84], [0.4, 1.92], [0, 1.92]]; // prettier-ignore
    const sq = (g, k = 0.24) => {
      // rounder than a box, squarer than a bell
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = atan2(x, z),
          m = 1 + k * pow(abs(sin(2 * a)), 3) * 0.55;
        p.setX(i, x * m);
        p.setZ(i, z * m);
      }
      g.computeVertexNormals();
      return g;
    };
    this.cs.add(part(sq(lathe(prof, 32)), wd, {}));
    this.cs.add(
      part(
        sq(
          lathe(
            [
              [0.72, 0.02],
              [0.84, 0.05],
              [0.84, 0.13],
              [0.72, 0.17],
            ],
            32,
          ),
        ),
        br,
        { sh: false },
      ),
    );
    this.cs.add(
      part(
        sq(
          lathe(
            [
              [0.44, 1.56],
              [0.52, 1.6],
              [0.44, 1.66],
            ],
            32,
          ),
        ),
        br,
        { sh: false, out: false },
      ),
    );
    // the door is open, and it is dark in there, and something is going back and forth
    const door = new THREE.Shape();
    door.moveTo(-0.25, 0);
    door.lineTo(0.25, 0);
    door.lineTo(0.2, 0.82);
    door.quadraticCurveTo(0, 1.08, -0.2, 0.82);
    door.lineTo(-0.25, 0);
    const dg = new THREE.ShapeGeometry(door, 10);
    this.dr = part(dg, this.m(0x3a0a34, { glow: 1 }), { p: [0, 0.26, 0.76], r: [-0.21, 0, 0], out: false, sh: false });
    this.cs.add(this.dr);
    const rim = [];
    const pts = door.getPoints(10);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length],
        l = hypot(q.x - p.x, q.y - p.y);
      if (l < 1e-3) return;
      rim.push(new THREE.CylinderGeometry(0.032, 0.032, l + 0.02, 5).rotateZ(-atan2(q.x - p.x, q.y - p.y)).translate((p.x + q.x) / 2, (p.y + q.y) / 2, 0)); // prettier-ignore
    });
    this.dr.add(part(merge(rim), br, { sh: false, out: false }));
    this.pd = new THREE.Group();
    this.pd.position.set(0, 0.95, 0.07);
    this.dr.add(this.pd);
    this.pd.add(part(cyl(0.022, 0.022, 0.62, 6, 0, -0.31, 0), br, { sh: false, out: false }));
    this.pd.add(part(ball(0.155, 16, 10), br, { p: [0, -0.66, 0], s: [1, 1, 0.45], sh: false }));
    // the face
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    this.hdm.add(part(cyl(0.86, 0.86, 0.36, 40).rotateX(PI / 2), wd, {}));
    this.hdm.add(part(new THREE.TorusGeometry(0.84, 0.1, 10, 40), br, { p: [0, 0, 0.17] }));
    this.hdm.add(part(new THREE.CircleGeometry(0.79, 40), cr, { p: [0, 0, 0.19], out: false, sh: false }));
    const tk = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        big = i % 3 === 0;
      tk.push(box(big ? 0.075 : 0.04, big ? 0.17 : 0.1, 0.02).rotateZ(-a).translate(sin(a) * 0.65, cos(a) * 0.65, 0.2)); // prettier-ignore
    }
    this.hdm.add(part(merge(tk), dk, { out: false, sh: false }));
    // two small holes to wind her up by. She looks at you with them
    this.ey = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.position.set(0.27 * k, 0.13, 0.2);
      q.add(part(cyl(0.135, 0.135, 0.05, 20).rotateX(PI / 2), br, { sh: false }));
      q.add(part(cyl(0.1, 0.1, 0.06, 18).rotateX(PI / 2), dk, { sh: false, out: false }));
      q.p = part(ball(0.035, 8, 6), this.m(0xffffff, { glow: 1 }), { p: [0.03, 0.03, 0.04], sh: false, out: false });
      q.add(q.p);
      const l = part(new THREE.CircleGeometry(0.14, 18, 0, PI), cr, { p: [0, 0, 0.045], out: false, sh: false });
      l.rotation.z = 0;
      q.lid = l;
      q.add(l);
      this.hdm.add(q);
      return q;
    });
    // her mouth is at six, and it is only a line
    this.mo = part(new THREE.TorusGeometry(0.13, 0.028, 6, 14, PI), dk, { p: [0, -0.28, 0.21], out: false, sh: false });
    this.hdm.add(this.mo);
    // a pediment, like eyebrows
    const pe = [-1, 1].map((k) => new THREE.TorusGeometry(0.4, 0.12, 9, 18, PI * 0.8).rotateZ(k > 0 ? 0.05 : PI * 0.15).translate(0.45 * k, 0.74, 0)); // prettier-ignore
    this.hdm.add(part(merge(pe), wd, {}));
    this.hdm.add(part(ball(0.13, 12, 9), br, { p: [0, 1.0, 0] }));
    this.hdm.add(part(cyl(0.05, 0.11, 0.16, 10, 0, 0.84, 0), br, { sh: false }));
    // neck, legs, springs
    this.nk = this.strands(1, 9, 9, wd2);
    this.lg = this.strands(3, 12, 8, wd2);
    this.ft = new Feet([[0, 1.0], [-1.0, -0.6], [1.0, -0.6]], { step: 0.9, T: 0.15, lift: 0.5, max: 1, lead: 0.14 }); // prettier-ignore
    this.shoe = this.ft.f.map(() => {
      const b = part(merge([ball(0.17, 12, 8).scale(1, 0.75, 1).translate(0, 0.1, 0), cyl(0.09, 0.13, 0.16, 10, 0, 0.22, 0)]), br, {}); // prettier-ignore
      this.w.add(b);
      return b;
    });
    this.sg = this.strands(2, 84, 6, br);
    this.cf = [0, 1].map(() => {
      const b = part(ball(0.14, 12, 9), br, {});
      this.w.add(b);
      return b;
    });
    // the big hand, and the little hand
    const hand = (L, w0) => {
      const S = new THREE.Shape();
      S.moveTo(-0.05, -0.1);
      S.lineTo(0.05, -0.1);
      S.lineTo(0.045, L * 0.44);
      S.quadraticCurveTo(w0 * 1.5, L * 0.5, w0, L * 0.64);
      S.quadraticCurveTo(w0 * 0.7, L * 0.76, 0.05, L * 0.8);
      S.lineTo(0, L);
      S.lineTo(-0.05, L * 0.8);
      S.quadraticCurveTo(-w0 * 0.7, L * 0.76, -w0, L * 0.64);
      S.quadraticCurveTo(-w0 * 1.5, L * 0.5, -0.045, L * 0.44);
      S.lineTo(-0.05, -0.1);
      const h = new THREE.Path();
      h.moveTo(0, L * 0.53);
      h.quadraticCurveTo(w0 * 0.75, L * 0.56, w0 * 0.55, L * 0.64);
      h.quadraticCurveTo(w0 * 0.3, L * 0.7, 0, L * 0.72);
      h.quadraticCurveTo(-w0 * 0.3, L * 0.7, -w0 * 0.55, L * 0.64);
      h.quadraticCurveTo(-w0 * 0.75, L * 0.56, 0, L * 0.53);
      S.holes.push(h);
      const g = new THREE.ExtrudeGeometry(S, { depth: 0.07, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.035),
        q = new THREE.BufferGeometry(),
        n = g.attributes.position.count;
      q.setAttribute('position', g.attributes.position);
      q.setAttribute('normal', g.attributes.normal);
      q.setIndex([...Array(n).keys()]);
      const o = new THREE.Group();
      o.add(part(q, this.m(0xfff6e2, { shade: 0xff9a9a, glow: 0.4 }), { r: [0, PI / 2, 0] }));
      o.add(part(cyl(0.12, 0.12, 0.12, 14).rotateZ(PI / 2), st, { p: [0, 0, 0] }));
      this.w.add(o);
      return o;
    };
    this.sword = hand(2.7, 0.2);
    this.sword2 = hand(1.7, 0.22);
    this.h2 = V(-1.2, 1.4, 0.4);
    this.d2 = V(-0.3, 0.8, 0.4);
    this.pk = 0;
  }
  // a spring from a to b
  coil(i, a, b, r, n) {
    Y.subVectors(b, a);
    const l = Y.length() || 1e-3;
    Y.divideScalar(l);
    X.set(0, 1, 0).cross(Y);
    if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
    X.normalize();
    Z.crossVectors(Y, X);
    const ax = X.clone(),
      az = Z.clone(),
      sag = max(0, 1.5 - l) * 0.28;
    tube(
      this.sg,
      i,
      (u, q) => {
        const an = u * n * TAU,
          k = r * min(1, u * 9, (1 - u) * 9),
          c = cos(an) * k,
          s = sin(an) * k;
        q.set(lerp(a.x, b.x, u) + ax.x * c + az.x * s, lerp(a.y, b.y, u) + ax.y * c + az.y * s - sag * sin(u * PI), lerp(a.z, b.z, u) + ax.z * c + az.z * s); // prettier-ignore
      },
      () => 0.045,
    );
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      w = wind(e, s),
      y = 1.0 - lo * 0.55 + 0.03 * sin(t * 2),
      // the beat: she rocks from one side to the other, whatever is happening
      bt = e.st === 'broken' ? 0 : sin(t * (e.phase > 1 ? 7.4 : 5.15));
    this.cs.position.set(0, y, 0);
    this.cs.rotation.set(e.st === 'act' ? 0.16 : -0.1 * w + lo * 0.2, 0, 0.035 * bt + lo * 0.16);
    this.pd.rotation.z = (e.st === 'kneel' ? 0.04 : 0.5) * bt;
    // the face, on a neck, always half a beat behind
    this.L(0.1 * bt + lo * 0.4, y + 2.75 - lo * 0.95 + 0.04 * abs(bt), 0.12 + (e.st === 'act' ? 0.25 : 0) + lo * 0.35, B);
    this.pk = damp(this.pk, 0, 5, dt);
    this.hdm.position.copy(B);
    this.hdm.rotation.set(0.02 + lo * 0.5 + (e.st === 'glint' ? -0.1 : 0), this.a, -0.09 * bt - lo * 0.35, 'YXZ');
    this.L(0, y + 1.75, 0, A);
    E.copy(A);
    E.y += 0.2;
    F.copy(B);
    F.y -= 0.72;
    this.nk.bez(0, A, E, E, F, 0.3, 0.15);
    this.nk.done();
    const bl = t % 3.9 < 0.13 ? -0.02 : e.st === 'glint' ? 0.2 : lo > 0.4 ? 0.02 : 0.1;
    this.ey.forEach((q, i) => {
      q.lid.position.y = damp(q.lid.position.y, bl, 24, dt);
      q.p.position.x = 0.03 + 0.03 * bt;
      q.lid.rotation.z = (i ? 1 : -1) * (lo > 0.4 ? -0.25 : hot(e) ? 0.3 : 0.04);
    });
    this.mo.rotation.z = lo > 0.4 ? 0 : hot(e) ? 0 : PI;
    this.mo.scale.set(1, hot(e) ? 0.9 : 0.18, 1);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.42, y + 0.2, oz * 0.42, A);
      this.L(ox * 1.1, y + 0.55 - lo * 0.2, oz * 1.1, B);
      F.copy(f.p);
      F.y += this.py + 0.2;
      E.lerpVectors(B, F, 0.4);
      E.x += (B.x - A.x) * 0.24;
      E.z += (B.z - A.z) * 0.24;
      this.lg.bez(i, A, B, E, F, 0.15, 0.07);
      this.shoe[i].position.set(F.x, F.y - 0.2, F.z);
    });
    this.lg.done();
    // hands
    const hands = s && s.uHands != null && (hot(e) || e.st === 'act' || e.st === 'rec'),
      sw = s && (s.uAcross || s.uSame) && (hot(e) || e.st === 'act' || e.st === 'rec'),
      Q = this.h2,
      R = this.d2;
    let k = e.st === 'act' ? 60 : 16;
    if (hands) {
      // both at once, flat, like the time
      const u = e.st === 'glint' ? 0 : e.st === 'pre' ? 0.15 : 0.6;
      this.hd.set(0.1, y + 0.75, 0.9 + u);
      this.dd.set(0, -0.12, 1);
      const a = PI * 0.62;
      F.set(sin(a) * (0.9 + u), y + 0.75, cos(a) * (0.9 + u));
      G0.set(sin(a), -0.12, cos(a));
      k = 34;
    } else if (sw) {
      // across the whole of the floor, and back
      const d = (e.uSw || 0) % 2 ? -1 : 1,
        u = e.st === 'act' ? 1 : e.st === 'rec' ? 1 : -1;
      this.hd.set(d * u * 1.5, y + 0.8 - (e.st === 'act' ? 0.4 : 0), 1.0);
      this.dd.set(d * u * 0.9, -0.1, 0.8);
      F.set(-1.0, y + 0.9, 0.7);
      G0.set(-0.3, 0.8, 0.4);
      k = e.st === 'act' ? 40 : 12;
    } else {
      this.hd.y += 0.35 - lo * 0.4;
      F.set(-1.15 - 0.06 * bt, y + 0.62 - lo * 0.5, 0.5);
      G0.set(-0.3, s && w ? 1 : 0.55 + 0.2 * bt, 0.5);
    }
    this.hold(this.sword, this.hd, this.dd, dt, k);
    const K = 1 - Math.exp(-k * dt);
    Q.lerp(F, K);
    R.lerp(G0, K).normalize();
    const sa = sin(this.a),
      ca = cos(this.a);
    this.L(Q.x, Q.y, Q.z, this.sword2.position);
    Y.set(R.x * ca + R.z * sa, R.y, -R.x * sa + R.z * ca).normalize();
    F.set(sa, 0.2, ca);
    X.crossVectors(Y, F).normalize();
    Z.crossVectors(X, Y);
    M4.makeBasis(X, Y, Z);
    this.sword2.quaternion.setFromRotationMatrix(M4);
    this.L(0.5, y + 1.42, 0.1, A);
    this.coil(0, A, this.sword.position, 0.12, 9);
    this.cf[0].position.copy(A);
    this.L(-0.5, y + 1.42, 0.1, B);
    this.coil(1, B, this.sword2.position, 0.12, 8);
    this.cf[1].position.copy(B);
    this.sg.done();
  }
}

// ================================================================ The Under-Gardener
// One foot, and a glasshouse, and a flowerpot he has forgotten is on his head
class Snail extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.6;
    const bd = this.m(0xffffff, { vc: 1, shade: 0xa03a3a, rim: 0xfff2c0, gloss: 0.94 }),
      sk = this.m(0xffb93d, { shade: 0xa8443a, rim: 0xfff0b0, gloss: 0.94 }),
      gr = this.m(0x3fae5a, { shade: 0x14584a, rim: 0xc8ffb0, gloss: 0.95 }),
      gd = this.m(0x1f7a4a, { shade: 0x0d4038 }),
      cr = this.m(0xfff4e0, { shade: 0xc99ab8 }),
      tc = this.m(0xe0603c, { shade: 0x7a2246 }),
      dk = this.m(DARK, { glow: 1 }),
      zn = this.m(0xa8bcd8, { shade: 0x4a5088, rim: 0xffffff, gloss: 0.93 });
    // foot and neck, one piece
    this.bs = this.strands(1, 38, 18, bd);
    const c0 = C(0xffb93d),
      c1 = C(0xffe08a),
      c2 = C(0xe8842a);
    paint(this.bs, 0, (u, v) => {
      const sp = sin(u * 41 + v * 19) * sin(v * 25 - u * 13) > 0.62 && v > 0.03 && v < 0.47;
      return v > 0.56 && v < 0.94 ? c1 : sp ? c2 : c0;
    });
    this.fr = this.strands(2, 34, 7, this.m(0xffe08a, { shade: 0xc0603a, rim: 0xffffff, gloss: 0.94 }));
    // eyes on stalks
    this.st = this.strands(4, 10, 9, sk);
    this.ey = [-1, 1].map(() => {
      const q = new THREE.Group();
      q.add(part(ball(0.235, 18, 13), this.m(0xfffaf0, { glow: 0.6, gloss: 0.93 }), { sh: false }));
      q.add(part(ball(0.115, 12, 9), dk, { p: [0, 0, 0.165], s: [1, 1.1, 0.6], out: false, sh: false }));
      const l = part(new THREE.SphereGeometry(0.262, 18, 9, 0, TAU, 0, PI / 2), sk, { sh: false });
      q.add(l);
      q.lid = l;
      this.w.add(q);
      return q;
    });
    // the glasshouse. It has a ridge, and a door, and it is warm
    this.gh = new THREE.Group();
    this.w.add(this.gh);
    const rib = [],
      n = 10,
      Rr = 1.22,
      pt = (a, h) => {
        const v = h * PI * 0.5;
        return V(sin(a) * cos(v) * Rr, sin(v) * Rr * 1.18, cos(a) * cos(v) * Rr);
      };
    const tube = (p, q, r) => {
      const d = V().subVectors(q, p),
        l = d.length(),
        g = new THREE.CylinderGeometry(r, r, l + 0.03, 5);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
      return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
    };
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      for (let j = 0; j < 5; j++) rib.push(tube(pt(a, j / 5.4), pt(a, (j + 1) / 5.4), 0.045));
      for (const h of [0.36, 0.68]) rib.push(tube(pt(a, h), pt(a + TAU / n, h), 0.036));
    }
    this.gh.add(part(merge(rib), cr, { sh: false }));
    this.gh.add(part(new THREE.TorusGeometry(Rr + 0.02, 0.12, 8, 34).rotateX(PI / 2), tc, { p: [0, 0.02, 0] }));
    this.gh.add(part(merge([ball(0.12, 10, 8).translate(0, 1.55, 0), cyl(0.2, 0.3, 0.1, 12, 0, 1.4, 0), new THREE.ConeGeometry(0.05, 0.3, 6).translate(0, 1.75, 0)]), cr, {})); // prettier-ignore
    const pane = this.m(0x9ff0e0, { alpha: 0.3, glow: 1, side: THREE.FrontSide }),
      dome = new THREE.SphereGeometry(Rr - 0.01, n * 2, 10, 0, TAU, 0, PI / 2).scale(1, 1.18, 1);
    const gl = new THREE.Mesh(dome, pane);
    gl.frustumCulled = false;
    gl.renderOrder = 6;
    this.gh.add(gl);
    // two flashes, like the ones on a jar
    const fl = [];
    for (const [a, h0, h1, w] of [[-0.75, 0.2, 0.62, 0.13], [-0.52, 0.26, 0.5, 0.06]]) {
      const S = [];
      for (let j = 0; j <= 6; j++) S.push([pt(a - w, lerp(h0, h1, j / 6)), pt(a + w, lerp(h0, h1, j / 6))]);
      const P = [],
        I = [];
      S.forEach(([p, q], j) => {
        P.push(p.x * 1.012, p.y * 1.012, p.z * 1.012, q.x * 1.012, q.y * 1.012, q.z * 1.012);
        if (j < 6) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      fl.push(g);
    } // prettier-ignore
    this.gh.add(part(merge(fl), this.m(0xffffff, { glow: 1, side: THREE.DoubleSide }), { out: false, sh: false }));
    // what he keeps in it
    this.gh.add(
      part(cyl(Rr * 0.96, Rr * 0.96, 0.18, 26, 0, 0.12, 0), this.m(0x6a2f3a, { shade: 0x33142c }), { out: false, sh: false }),
    );
    const leaf = (x, z, r, h, k) => {
      const L = [];
      for (let i = 0; i < 6; i++) L.push(ball(r * 0.62, 9, 6).scale(1, 0.62, 0.55).rotateX(-0.75).translate(0, r * 0.42, r * 0.55).rotateY((i / 6) * TAU + k)); // prettier-ignore
      return merge(L).translate(x, h, z);
    };
    this.gh.add(part(merge([leaf(0, 0.1, 0.52, 0.3, 0), leaf(-0.62, -0.25, 0.34, 0.24, 1), leaf(0.62, -0.1, 0.36, 0.24, 2), leaf(0.1, -0.68, 0.34, 0.24, 0.4), leaf(-0.3, 0.68, 0.28, 0.22, 0.4)]), gr, { sh: false })); // prettier-ignore
    this.gh.add(part(merge([leaf(0, 0.1, 0.3, 0.58, 0.5), cyl(0.04, 0.05, 0.62, 6, -0.5, 0.52, 0.18), cyl(0.04, 0.05, 0.8, 6, 0.46, 0.6, 0.3)]), gd, { sh: false, out: false })); // prettier-ignore
    this.gh.add(part(merge([ball(0.17, 12, 9).translate(-0.5, 0.92, 0.18), ball(0.14, 12, 9).translate(0.6, 0.5, 0.52)]), this.m(0xff4a6a, { gloss: 0.92 }), { sh: false })); // prettier-ignore
    this.gh.add(part(ball(0.19, 12, 9), this.m(0xffd23d, { glow: 0.4 }), { p: [0.46, 1.06, 0.3], sh: false }));
    // the pot on his head, and what is in it
    this.ht = new THREE.Group();
    this.w.add(this.ht);
    this.ht.add(part(lathe([[0, 0], [0.24, 0], [0.33, 0.36], [0.4, 0.37], [0.4, 0.5], [0.3, 0.5], [0, 0.44]], 18), tc, {})); // prettier-ignore
    this.sp = this.strands(3, 18, 6, gr);
    this.sl = [0, 1, 2].map(tipLag);
    // arms like the ends of a vine
    this.ar = this.strands(2, 24, 9, gr);
    this.lv = [0, 1, 2, 3].map(() => {
      const b = part(ball(0.2, 9, 6).scale(0.55, 0.16, 1).translate(0, 0, 0.16), gr, {});
      this.w.add(b);
      return b;
    });
    // shears
    this.sword = new THREE.Group();
    this.bl = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.add(part(bladeGeo(1.55, 0.2, 0.12 * k), this.m(0xfff6e2, { shade: 0xffb59a, glow: 0.4 }), { p: [0, 0.35, 0] }));
      q.add(part(new THREE.TorusGeometry(0.17, 0.05, 7, 16).scale(0.8, 1.2, 1).rotateY(PI / 2).translate(0, -0.12, 0.15 * k), tc, {})); // prettier-ignore
      this.sword.add(q);
      return q;
    });
    this.sword.add(part(ball(0.08, 9, 7), this.m(0xffc93d), { p: [0, 0.36, 0] }));
    this.w.add(this.sword);
    // and a can
    this.can = new THREE.Group();
    this.can.add(
      part(
        lathe(
          [
            [0, 0],
            [0.36, 0],
            [0.38, 0.06],
            [0.34, 0.5],
            [0.3, 0.56],
            [0, 0.54],
          ],
          18,
        ),
        zn,
        {},
      ),
    );
    this.can.add(part(new THREE.TorusGeometry(0.28, 0.045, 7, 16, PI).translate(0, 0.52, 0), zn, {}));
    const sp = new THREE.CylinderGeometry(0.05, 0.1, 0.86, 8).rotateX(0.85).translate(0, 0.46, 0.62);
    this.can.add(part(sp, zn, {}));
    this.can.add(part(cyl(0.2, 0.09, 0.14, 14).rotateX(0.85).translate(0, 0.79, 0.99), zn, {}));
    this.w.add(this.can);
    this.cq = { p: V(-1.4, 1.2, 0.6), x: 0.1 };
    this.snp = 0.3;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      w = wind(e, s),
      sp = hypot(this.v.x, this.v.z),
      spr = s && s.uSpray && (hot(e) || e.st === 'act' || (e.st === 'rec' && e.t < 0.7)),
      up = spr ? 0.5 * w + (e.st === 'act' || e.st === 'rec' ? 0.5 : 0) : 0,
      wv = t * (2 + sp * 1.6),
      nh = 2.0 - lo * 1.25 + up * 0.5 + 0.05 * sin(t * 1.7),
      nz = 1.35 + 0.05 * sin(t * 1.1) + lo * 0.5 + (e.st === 'act' ? 0.25 : -0.2 * w);
    // the whole of him, tail to chin. It never quite leaves the ground
    const P = (u, o) => {
      if (u < 0.62) {
        const k = u / 0.62;
        return this.L(0.1 * sin(wv * 0.6 - k * 3) * (1 - k), 0.34 + 0.12 * sin(k * PI) + 0.025 * sin(wv * 2 - k * 14), lerp(-2.55, 1.05, k), o); // prettier-ignore
      }
      const k = (u - 0.62) / 0.38,
        q = k * k * (3 - 2 * k);
      return this.L(0.05 * sin(t * 1.3) * k, lerp(0.36, nh, q), lerp(1.05, nz, k) + sin(k * PI) * 0.3, o);
    };
    tube(
      this.bs,
      0,
      P,
      (u) =>
        (u < 0.3 ? lerp(0.07, 0.56, pow(u / 0.3, 0.7)) : u < 0.62 ? lerp(0.56, 0.6, (u - 0.3) / 0.32) : lerp(0.6, 0.4, ease((u - 0.62) / 0.3))) *
        (u > 0.88 ? Math.sqrt(max(0.004, 1 - ((u - 0.88) / 0.12) ** 2)) : 1),
      1,
    ); // prettier-ignore
    // nothing of him goes through the floor: he is flat underneath
    {
      const Q = this.bs.pos;
      for (let i = 1; i < Q.length; i += 3) if (Q[i] < this.py + 0.03) Q[i] = this.py + 0.03;
    }
    this.bs.done();
    // the hem
    for (const k of [-1, 1])
      tube(
        this.fr,
        k > 0 ? 1 : 0,
        (u, o) => {
          const v = lerp(0.04, 0.66, u),
            r = 0.62 * pow(sin(min(1, u * 1.04 + 0.03) * PI), 0.45) + 0.05;
          P(v, o);
          const ca = cos(this.a),
            sa = sin(this.a),
            x = k * (r + 0.05 * sin(u * 26 - wv * 3.2));
          o.x += x * ca;
          o.z -= x * sa;
          o.y = this.py + 0.09 + 0.03 * sin(u * 26 - wv * 3.2 + 1);
          return o;
        },
        (u) => 0.15 * pow(sin(u * PI), 0.4) + 0.02,
        0.55,
      );
    this.fr.done();
    // glasshouse, riding
    P(0.34, A);
    P(0.42, B);
    this.gh.position.set(A.x, A.y + 0.3 + (this.py || 0) * 0, A.z);
    this.gh.rotation.set(-0.13 - lo * 0.05 + 0.02 * sin(t * 2.1) - this.lean.z * 0.4, this.a, 0.03 * sin(t * 1.3), 'YXZ');
    this.gh.scale.setScalar(1.06 + 0.012 * sin(t * 2.1));
    // eyes
    const hx = this.L(0.05 * sin(t * 1.3), nh, nz, H),
      fwd = V(sin(this.a), 0, cos(this.a));
    this.ey.forEach((q, i) => {
      const k = i ? 1 : -1,
        long = lo > 0.4 ? 0.42 : e.st === 'glint' ? 1.12 : 0.95 + 0.07 * sin(t * 1.6 + i * 2);
      this.L(0.2 * k, nh + 0.12, nz + 0.12, A);
      this.L((0.46 + 0.06 * sin(t * 1.2 + i)) * k, nh + long, nz + 0.36 + lo * 0.2, B);
      this.L(0.34 * k, nh + 0.42, nz + 0.05, E);
      limb(this.st, i, A, E, F.lerpVectors(E, B, 0.6), B, 0.17, 0.11, { curl: 0, up: fwd });
      q.position.copy(B);
      q.rotation.set(0.08 + lo * 0.4, this.a - k * 0.06, 0, 'YXZ');
      const c = (t + i * 0.05) % 4.7 < 0.14 ? 1.5 : lo > 0.4 ? 0.6 : e.st === 'glint' ? -1.1 : -0.42;
      q.lid.rotation.x = damp(q.lid.rotation.x, c, 24, dt);
      // the short ones, for reading labels
      this.L(0.12 * k, nh - 0.3, nz + 0.28, A);
      this.L(0.17 * k, nh - 0.36, nz + 0.52, E);
      this.L((0.2 + 0.04 * sin(t * 2.3 + i)) * k, nh - 0.52 + 0.03 * sin(t * 2 + i), nz + 0.6, B);
      limb(this.st, 2 + i, A, E, E, B, 0.1, 0.06, { curl: 0, up: fwd });
    });
    this.st.done();
    // hat
    this.L(0, nh + 0.26, nz - 0.1, this.ht.position);
    this.ht.rotation.set(-0.22 + lo * 0.5 + 0.03 * sin(t * 2), this.a, 0.14 + 0.03 * sin(t * 1.4), 'YXZ');
    this.ht.updateMatrixWorld();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      this.ht.localToWorld(A.set(0.08 * sin(a), 0.42, 0.08 * cos(a)));
      this.ht.localToWorld(B.set(0.36 * sin(a), 0.98 - 0.1 * i, 0.36 * cos(a)));
      const q = follow(this.sl[i], B.x + 0.05 * sin(t * 2 + i), B.y, B.z, 10, dt);
      E.copy(A);
      E.y += 0.35;
      G0.subVectors(q, A).setY(0).normalize();
      limb(this.sp, i, A, E, F.lerpVectors(E, q, 0.7), q, 0.075, 0.03, { n: G0.negate().setY(-0.8), curl: 0.13, w: 4 });
    }
    this.sp.done();
    // shears, wide open until they are not
    const cr = s && s.uCross,
      op = cr ? (hot(e) ? 0.75 * w + 0.12 : e.st === 'act' ? 0.02 : 0.1) : 0.2 + 0.08 * sin(t * 1.9);
    this.snp = damp(this.snp, op, e.st === 'act' ? 60 : 16, dt);
    this.bl.forEach((q, i) => (q.rotation.x = (i ? 1 : -1) * this.snp));
    if (cr) {
      this.hd.set(0.9, 1.25, hot(e) ? 0.9 : 2.3);
      this.dd.set(-0.1, 0.02, 1);
    }
    this.hd.y += 0.15 - lo * 0.3;
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 14);
    this.L(0.3, nh * 0.62 + 0.1, nz * 0.86 + 0.12, A);
    this.L(1.05, nh * 0.62 + 0.45, nz * 0.7, B);
    D.copy(this.sword.position);
    E.lerpVectors(B, D, 0.62);
    E.y += 0.18;
    Z.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    limb(this.ar, 0, A, B, E, D, 0.19, 0.09, { n: Z.negate(), curl: 0.16, w: 6.4, k: 0.72 });
    this.lf(0, A, B, E, D, 0.45, 1);
    this.lf(1, A, B, E, D, 0.68, -1);
    // the can: carried, and then not
    const Q = this.cq;
    F.set(-1.35, spr ? 3.0 : 1.0 - lo * 0.75 + 0.05 * sin(t * 1.8), spr ? 1.5 : 0.95);
    Q.p.lerp(F, 1 - Math.exp(-(spr ? 9 : 12) * dt));
    Q.x = damp(Q.x, spr && !hot(e) ? 0.95 : spr ? -0.3 : 0.08, 14, dt);
    this.L(Q.p.x, Q.p.y - 0.8, Q.p.z, this.can.position);
    this.can.rotation.set(Q.x, this.a + (spr ? t * 9 : -0.35), 0, 'YXZ');
    if (spr) this.L(Q.p.x + 1.0, Q.p.y - 0.4, Q.p.z, this.can.position);
    this.L(-0.3, nh * 0.62 + 0.1, nz * 0.86 + 0.12, A);
    this.L(-1.0, nh * 0.62 + 0.5 + up * 0.8, nz * 0.7, B);
    D.copy(this.can.position);
    D.y += 0.84;
    E.lerpVectors(B, D, 0.62);
    E.y += 0.24;
    limb(this.ar, 1, A, B, E, D, 0.19, 0.09, { n: G0.set(0, -1, 0), curl: 0.13, w: 6.2, k: 0.74 });
    this.lf(2, A, B, E, D, 0.4, -1);
    this.lf(3, A, B, E, D, 0.62, 1);
    this.ar.done();
    void hx;
  }
  // a leaf, part of the way along an arm
  lf(i, a, b, c, d, u, k) {
    const v = 1 - u,
      q = this.lv[i];
    q.position.set(0, 0, 0).addScaledVector(a, v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(c, 3 * v * u * u).addScaledVector(d, u * u * u); // prettier-ignore
    q.rotation.set(-0.5, this.a + k * 1.2 + (i > 1 ? PI : 0), 0.3 * k, 'YXZ');
  }
}

// ================================================================ Many Coats
// Every time you get anywhere with him, there is less of him, and it is in more of a hurry
const COATS = [
  { r: 1.25, h: 2.3, a: 0xf4a63c, b: 0xffd487, s: 0x9a3a4a, rim: 0xfff0c0 },
  { r: 0.98, h: 1.95, a: 0xe2508c, b: 0xffa6c4, s: 0x7a1a62, rim: 0xffe0ea },
  { r: 0.72, h: 1.55, a: 0xf4ffd8, b: 0xffffff, s: 0x7fbf8a, rim: 0xffffff },
];
const bulb = (r, h, n = 40, open = 0) => {
  const P = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20,
      // flat at the roots, fat in the middle, and in to a neck
      k = pow(sin(pow(u, 0.72) * PI * 0.94 + 0.09), 0.78) * (1 - 0.1 * u);
    P.push([max(u > 0.96 ? 0.12 : 0.02, k * r), u * h]);
  }
  if (open) P.splice(-open);
  const g = lathe(P, n);
  return g;
};
class Onion extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.45;
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    // three of him, one inside another
    this.cl = COATS.map((c, i) => {
      const m = this.m(0xffffff, { vc: 1, shade: c.s, rim: c.rim, gloss: 0.955, side: THREE.DoubleSide }),
        ca = C(c.a),
        cb = C(c.b),
        cd = C(c.a).multiplyScalar(0.84),
        g = vcol(bulb(c.r, c.h, 44, 0), (x, y, z) => {
          const a = atan2(x, z),
            k = sin(a * 9 + y * 0.6);
          return k > 0.72 ? cb : k < -0.8 ? cd : ca;
        }),
        q = new THREE.Group();
      q.add(part(g, m, {}));
      this.bd.add(q);
      if (i < 2) {
        // it does up down the front, and it has a collar
        const col = [];
        for (let j = 0; j < 9; j++) {
          const a = (j / 9) * TAU + 0.35;
          if (abs(atan2(sin(a), cos(a))) < 0.42) continue;
          col.push(new THREE.ConeGeometry(0.24 * c.r, 0.72 * c.r, 4).scale(1, 1, 0.24).rotateX(0.62).translate(0, c.h * 0.93, 0.33 * c.r).rotateY(a)); // prettier-ignore
        }
        q.add(part(merge(col), m, { sh: false }));
        vcol(q.children[1].geometry, () => cb);
        const bt = this.m(i ? 0x3b57b0 : 0xb0305a, { gloss: 0.92 });
        for (let j = 0; j < 3; j++) {
          const y = c.h * (0.24 + j * 0.13),
            u = y / c.h,
            r = pow(sin(pow(u, 0.72) * PI * 0.94 + 0.09), 0.78) * (1 - 0.1 * u) * c.r;
          q.add(part(cyl(0.075, 0.075, 0.05, 12).rotateX(PI / 2), bt, { p: [0.14, y, r + 0.015], sh: false }));
        }
      }
      return q;
    });
    // a face that is always about to
    const wh = this.m(0xfffdf5, { glow: 0.6, gloss: 0.92 }),
      dk = this.m(DARK, { glow: 1 }),
      sk = this.m(0xf4a63c, { shade: 0x9a3a4a });
    this.skm = sk;
    this.fc = new THREE.Group();
    this.bd.add(this.fc);
    this.ey = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.add(part(ball(0.27, 20, 14), wh, { s: [0.92, 1.1, 0.6], sh: false }));
      const p = part(ball(0.155, 14, 11), dk, { p: [-0.02 * k, -0.03, 0.115], s: [1, 1.1, 0.5], out: false, sh: false });
      p.add(part(ball(0.055, 8, 6), wh, { p: [0.055, 0.06, 0.13], out: false, sh: false }));
      p.add(part(ball(0.03, 8, 6), wh, { p: [-0.05, -0.06, 0.13], out: false, sh: false }));
      q.add(p);
      q.pu = p;
      const l = part(new THREE.SphereGeometry(0.3, 18, 9, 0, TAU, 0, PI / 2).scale(0.92, 1.1, 0.62), sk, { sh: false });
      l.rotation.order = 'ZXY';
      l.rotation.z = -0.36 * k;
      q.add(l);
      q.lid = l;
      q.k = k;
      this.fc.add(q);
      return q;
    });
    this.mo = part(new THREE.TorusGeometry(0.15, 0.038, 6, 16, PI), dk, { out: false, sh: false });
    this.fc.add(this.mo);
    // tears. There are always some on the way
    const tr = this.m(0x7fd8ff, { shade: 0x3a7ad0, rim: 0xffffff, gloss: 0.88, glow: 0.3 });
    this.tr = [0, 1, 2, 3].map(() => {
      const b = part(
        lathe(
          [
            [0, 0],
            [0.085, 0.05],
            [0.095, 0.1],
            [0.06, 0.19],
            [0, 0.3],
          ],
          12,
        ),
        tr,
        { sh: false },
      );
      this.fc.add(b);
      return b;
    });
    // roots to stand on
    const rt = this.m(0xfff1d0, { shade: 0xc0789a, rim: 0xffffff, gloss: 0.96 });
    this.lg = this.strands(10, 20, 7, rt);
    this.ft = new Feet(legsOff(10, 1.0), { step: 0.5, T: 0.09, lift: 0.2, max: 5 });
    this.hr = this.strands(8, 7, 5, rt);
    // greens
    const gr = this.m(0xffffff, { vc: 1, shade: 0x145a48, rim: 0xe0ffb0, gloss: 0.955 });
    this.sh = this.strands(5, 26, 8, gr);
    const g0 = C(0xf4ffd8),
      g1 = C(0x8fdc4a),
      g2 = C(0x2f9a4a);
    const grad = (u) => (u < 0.2 ? g0 : u < 0.55 ? g1 : g2);
    for (let i = 0; i < 5; i++) paint(this.sh, i, grad);
    this.sl = Array.from({ length: 5 }, tipLag);
    this.ar = this.strands(2, 20, 10, gr);
    for (let i = 0; i < 2; i++) paint(this.ar, i, (u) => (u < 0.24 ? g0 : u < 0.75 ? g1 : g2));
    // a long leaf, with an edge on it. He is sorry about it
    this.sword = new THREE.Group();
    const lf = vcol(bladeGeo(2.25, 0.27, 0.34), (x, y, z) => (z > 0.06 - 0.34 * (y / 2.25) ** 2 * 2.2 ? C(0xe8ff9a) : y < 0.4 ? C(0x8fdc4a) : C(0x3fb04f))); // prettier-ignore
    this.sword.add(part(lf, this.m(0xffffff, { vc: 1, shade: 0x1f7a50, glow: 0.35, rim: 0xffffff }), {}));
    this.w.add(this.sword);
    this.k = 0; // coats off
    this.fly = [];
    this.sz = 1;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      w = wind(e, s),
      ph = clamp((e.phase || 1) - 1, 0, 2),
      roll = s && s.roll && (e.st === 'act' || e.st === 'glint' || (e.st === 'rec' && e.t < 0.25)) ? 1 : 0;
    // off it comes
    while (this.k < ph) {
      const q = this.cl[this.k];
      this.fly.push({ q, t: 0, d: this.k % 2 ? 1 : -1 });
      this.k++;
    }
    for (const f of this.fly) {
      f.t += dt;
      f.q.position.set(f.d * f.t * 5.5, f.t * 5 - f.t * f.t * 9, -f.t * 2.4);
      f.q.rotation.set(f.t * 3, 0, -f.d * f.t * 5);
      f.q.scale.set(1 + f.t * 0.9, max(0.12, 1 - f.t * 1.4), 1 + f.t * 0.9);
      f.q.visible = f.t < 0.75;
    }
    const c = COATS[this.k],
      r = c.r,
      sq = 1 - lo * 0.34 - 0.1 * w + (e.st === 'act' ? 0.08 : 0) + 0.02 * sin(t * (2.4 + ph * 1.4)),
      sob = e.st === 'idle' || e.st === 'kneel' ? max(0, sin(t * 1.3)) ** 6 * 0.05 * sin(t * 26) : 0;
    this.rl = roll ? (this.rl || 0) + dt * 17 : damp(this.rl || 0, Math.round((this.rl || 0) / TAU) * TAU, 12, dt);
    const by = 0.42 - lo * 0.24 + sob;
    this.bd.position.set(0, by + (roll ? r * 0.2 : 0), 0);
    this.bd.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    // rolled up, he goes over his own head
    if (roll || abs(this.rl % TAU) > 0.05) {
      this.bd.position.y = by + c.h * 0.45 - cos(this.rl) * c.h * 0.45;
      this.bd.position.z = -sin(this.rl) * c.h * 0.45;
      this.bd.rotation.set(this.rl, 0, 0);
    } else this.bd.rotation.set((e.st === 'act' ? 0.2 : -0.14 * w) + lo * 0.12, 0, 0.05 * sin(t * 1.7) + lo * 0.12);
    this.cl.forEach((q, i) => i >= this.k && (q.visible = i < this.k + 2));
    // face
    const fu = 0.5,
      fr = pow(sin(pow(fu, 0.72) * PI * 0.94 + 0.09), 0.78) * (1 - 0.1 * fu) * r,
      fs = lerp(1, r / 1.05, 0.55);
    this.fc.position.set(0, c.h * fu, 0);
    this.skm.uniforms.uCol.value.set(c.a);
    this.skm.uniforms.uShade.value.set(c.s);
    this.ey.forEach((q) => {
      const a = q.k * (0.3 / fr) * fs;
      q.position.set(sin(a) * fr, 0.08 * fs, cos(a) * fr - 0.02);
      q.rotation.set(-0.12, a * 0.9, 0);
      q.scale.setScalar(fs * (e.st === 'glint' ? 1.12 : 1));
      const l = (t + (q.k > 0 ? 0.04 : 0)) % 3.3 < 0.12 ? 1.5 : lo > 0.4 ? 0.15 : hot(e) ? -0.75 : -0.42 + 0.1 * sin(t * 2.3);
      q.lid.rotation.x = damp(q.lid.rotation.x, l, 22, dt);
      q.pu.position.x = -0.02 * q.k + 0.02 * sin(t * 0.9);
      q.pu.position.y = -0.03 + (lo > 0.4 ? 0.05 : 0);
    });
    this.mo.position.set(0, -0.3 * fs, fr * 0.985);
    this.mo.rotation.set(0.1, 0, 0.1 * sin(t * 9) * (sob ? 1 : 0.3));
    this.mo.scale.set(fs * (1 + 0.3 * w), fs * (0.75 + 0.7 * w + 0.12 * sin(t * 6)), fs);
    this.tr.forEach((q, i) => {
      const u = (t * (0.55 + 0.12 * ph) + i * 0.31) % 1,
        k = i % 2 ? 1 : -1,
        a = k * ((0.34 + 0.05 * (i > 1 ? 1 : 0)) / fr) * fs;
      q.position.set(sin(a) * (fr + 0.05 + u * u * 0.28), (-0.12 - u * u * 0.75) * fs, cos(a) * (fr + 0.03 + u * u * 0.28));
      q.scale.setScalar(fs * min(1, u * 5) * (u > 0.88 ? (1 - u) * 8 : 1) * (roll ? 0.01 : 1.1));
    });
    // roots
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i],
        k = 0.55 + 0.45 * (r / 1.25);
      this.L(ox * 0.34 * k, by + 0.16, oz * 0.34 * k, A);
      this.L(ox * 0.75 * k, by + 0.34 - lo * 0.1, oz * 0.75 * k, B);
      F.copy(f.p);
      F.x = lerp(e.x, F.x, k);
      F.z = lerp(e.z, F.z, k);
      F.y += this.py + 0.05;
      if (roll) F.lerp(A, 0.7);
      E.set(lerp(B.x, F.x, 0.75), F.y + 0.1, lerp(B.z, F.z, 0.75));
      G0.set(F.x - e.x, 0, F.z - e.z).normalize();
      X.set(-G0.z, 0.5, G0.x).multiplyScalar(i % 2 ? 1 : -1);
      limb(this.lg, i, A, B, E, F, 0.115 * k, 0.03, { n: X, curl: 0.13, w: 4.6, k: 0.68 });
    });
    this.lg.done();
    for (let i = 0; i < 8; i++) {
      // and the ones that do not reach
      const a = (i / 8) * TAU + 0.2,
        k = r / 1.25;
      this.L(sin(a) * 0.3 * k, by + 0.12, cos(a) * 0.3 * k, A);
      this.L(sin(a) * 0.52 * k, by - 0.02, cos(a) * 0.52 * k, B);
      this.L(sin(a) * 0.6 * k + 0.04 * sin(t * 3 + i), max(0.05, by - 0.26), cos(a) * 0.6 * k, F);
      this.hr.bez(i, A, B, B, F, 0.05, 0.014, 1, 1, 1);
    }
    this.hr.done();
    // greens on top
    this.bd.updateMatrixWorld();
    const T = c.h * 0.95;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.6,
        l = (1.5 - 0.14 * (i % 3)) * (0.72 + 0.28 * (r / 1.25));
      this.bd.localToWorld(A.set(sin(a) * 0.07, T - 0.12, cos(a) * 0.07));
      this.bd.localToWorld(B.set(sin(a) * 0.14, T + l * 0.5, cos(a) * 0.14));
      this.bd.localToWorld(E.set(sin(a) * (0.62 + lo * 0.4), T + l * (0.86 - lo * 0.5), cos(a) * (0.62 + lo * 0.4)));
      const q = follow(this.sl[i], E.x + 0.07 * sin(t * 2.2 + i * 1.9), E.y, E.z, roll ? 60 : 9, dt);
      G0.set(q.x - A.x, -1.6, q.z - A.z).normalize();
      limb(this.sh, i, A, B, F.lerpVectors(B, q, 0.6), q, 0.13, 0.05, { n: G0, curl: 0.26, w: 2.7, k: 0.74 });
    }
    this.sh.done();
    // arms, which are also greens
    const k = r / 1.25,
      sy = by + c.h * 0.5;
    this.hd.multiplyScalar(lerp(0.72, 1, k));
    this.hd.y += 0.2 - lo * 0.1;
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 16);
    this.sword.visible = this.ar.mesh.visible = !roll;
    this.sword.scale.setScalar(lerp(0.74, 1, k));
    this.L(fr * 0.8, sy, 0.05, A);
    this.L(fr + 0.5, sy + 0.42, 0, B);
    D.copy(this.sword.position);
    E.lerpVectors(B, D, 0.6);
    E.y += 0.12;
    Z.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    limb(this.ar, 0, A, B, E, D, 0.2, 0.1, { n: Z, curl: 0.13, w: 5.6, k: 0.74 });
    // the other one is for his eyes
    const wipe = (e.st === 'idle' || e.st === 'kneel') && sin(t * 0.9) > 0.25;
    this.L(-fr * 0.8, sy, 0.05, A);
    this.L(-(fr + 0.55), sy + (wipe ? 0.15 : 0.35), 0.35, B);
    if (wipe) this.L(-0.32 * fs + 0.05 * sin(t * 8), by + c.h * fu + 0.02, fr + 0.22, F);
    else this.L(-(fr + 0.45), sy - 0.35 + 0.06 * sin(t * 2), 0.6, F);
    const q = follow((this.a2 = this.a2 || tipLag()), F.x, F.y, F.z, 11, dt);
    this.L(0, sy + 0.4, 1.6, G0)
      .sub(q)
      .normalize();
    limb(this.ar, 1, A, B, E.lerpVectors(B, q, 0.65), q, 0.2, 0.07, { n: G0, curl: 0.14, w: 4.8, k: 0.74 });
    this.ar.done();
  }
}

// ================================================================ The Joiner
// A folding rule, a level, and everything he has ever planed off anything, which he has kept
const SLAT = [1.0, 0.94, 0.86];
class Joiner extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.45;
    const ye = this.m(0xffffff, { vc: 1, shade: 0xc0622a, rim: 0xfffbd0, gloss: 0.97 }),
      br = this.m(0xf2a93a, { shade: 0x9a4a2a, rim: 0xfff0b0, gloss: 0.9 }),
      dk = this.m(DARK, { glow: 1 }),
      rd = this.m(0xe8402f, { shade: 0x8a1440, gloss: 0.95 }),
      wd = this.m(0xc97a4a, { shade: 0x6a2f3a }),
      ir = this.m(0x56689a, { shade: 0x232a5c, rim: 0xd8e4ff, gloss: 0.93 });
    this.ye = ye;
    // one leaf of the rule, with the inches on it
    const y0 = C(0xffd84a),
      y1 = C(0x241038),
      yr = C(0xe8402f);
    this.slat = (L, w = 0.3, d = 0.085) => {
      const Q = [],
        n = Math.round(L / 0.09);
      const g = box(w, L, d, 0, L / 2, 0);
      vcol(g, () => y0);
      Q.push(g);
      for (let i = 1; i < n; i++) {
        const y = (i / n) * L,
          big = i % 5 === 0,
          l = big ? w * 0.55 : w * 0.3;
        for (const k of [-1, 1]) Q.push(vcol(box(l, 0.02, 0.012, (w / 2 - l / 2 - 0.012) * -1, y, k * (d / 2 + 0.002)), () => (big ? yr : y1))); // prettier-ignore
      }
      const m = merge(Q),
        c = new Float32Array(m.attributes.position.count * 3);
      let o = 0;
      Q.forEach((q) => (c.set(q.attributes.aC.array, o), (o += q.attributes.aC.array.length)));
      m.setAttribute('aC', new THREE.BufferAttribute(c, 3));
      const p = part(m, ye, {});
      this.w.add(p);
      p.len = L;
      return p;
    };
    const pin = (r = 0.13) => {
      const p = part(merge([cyl(r, r, 0.17, 18).rotateX(PI / 2), cyl(r * 0.45, r * 0.45, 0.21, 10).rotateX(PI / 2)]), br, {});
      this.w.add(p);
      return p;
    };
    // a pair of compasses to stand on, and one more behind, so as not to fall over
    this.legs = [0, 1, 2].map(() => ({ a: this.slat(1.0, 0.27), b: this.slat(1.02, 0.25), k: pin(0.115), f: null }));
    this.legs.forEach((l) => {
      l.f = part(new THREE.ConeGeometry(0.1, 0.24, 8).rotateX(PI).translate(0, 0.1, 0), br, {});
      this.w.add(l.f);
    });
    this.ft = new Feet([[-0.62, 0.5], [0.62, 0.5], [0, -0.85]], { step: 0.8, T: 0.12, lift: 0.5, max: 1, lead: 0.13 }); // prettier-ignore
    // the rest of him
    this.sp = SLAT.map((l, i) => this.slat(l, 0.34 - i * 0.02, 0.1));
    this.jt = [0, 1, 2, 3].map((i) => pin(0.17 - i * 0.012));
    // a level for a head. The bubble is looking at you
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    this.hdm.add(part(box(1.75, 0.52, 0.4), rd, {}));
    this.hdm.add(part(merge([box(0.16, 0.6, 0.48, -0.86, 0, 0), box(0.16, 0.6, 0.48, 0.86, 0, 0)]), br, {}));
    const vial = new THREE.CapsuleGeometry(0.2, 0.98, 6, 16).rotateZ(PI / 2);
    this.hdm.add(part(vial, this.m(0xd4ff5a, { shade: 0x6ab43a, glow: 0.55, rim: 0xffffff, gloss: 0.9 }), { p: [0, 0.02, 0.15], sh: false })); // prettier-ignore
    this.hdm.add(part(merge([-0.3, 0.3].map((x) => new THREE.TorusGeometry(0.205, 0.016, 5, 20).rotateY(PI / 2).translate(x, 0.02, 0.15))), dk, { out: false, sh: false })); // prettier-ignore
    this.bub = new THREE.Group();
    this.bub.position.set(0, 0.04, 0.22);
    this.hdm.add(this.bub);
    this.bub.add(
      part(ball(0.19, 18, 13), this.m(0xffffff, { glow: 0.8, rim: 0xffffff, gloss: 0.9 }), { s: [1.2, 0.86, 0.8], sh: false }),
    );
    this.pu = part(ball(0.095, 12, 9), dk, { p: [0, 0, 0.13], s: [1, 1.1, 0.5], out: false, sh: false });
    this.bub.add(this.pu);
    this.lid = part(new THREE.SphereGeometry(0.2, 16, 8, 0, TAU, 0, PI / 2).scale(1.22, 0.9, 0.84), this.m(0xa8e03a, { shade: 0x4a8a2a }), { sh: false }); // prettier-ignore
    this.bub.add(this.lid);
    // a pencil behind where an ear would be
    this.hdm.add(
      part(
        cyl(0.045, 0.045, 0.95, 6)
          .rotateZ(PI / 2 - 0.3)
          .translate(0.35, 0.36, -0.12),
        this.m(0x2f9a7a, { shade: 0x145a5a }),
        {},
      ),
    );
    this.hdm.add(part(new THREE.ConeGeometry(0.045, 0.16, 6).rotateZ(-PI / 2 - 0.3 + 0.0).translate(0.88, 0.2, -0.12), wd, {}));
    // a beard, all shavings
    this.bdd = this.strands(7, 20, 6, this.m(0xffe2a8, { shade: 0xd98a5a, rim: 0xffffff, side: THREE.DoubleSide }));
    this.bl = Array.from({ length: 7 }, tipLag);
    // arms: two leaves each
    this.ar = [0, 1].map(() => ({
      a: this.slat(0.98, 0.25, 0.08),
      b: this.slat(0.98, 0.23, 0.08),
      s: pin(0.12),
      e: pin(0.105),
      h: pin(0.12),
    }));
    // a saw
    const SW = new THREE.Shape();
    SW.moveTo(0.04, 0.0);
    SW.lineTo(0.3, 0.05);
    const nT = 17,
      L = 2.15;
    for (let i = 0; i < nT; i++) {
      const y = 0.05 + (i / nT) * L,
        y2 = 0.05 + ((i + 1) / nT) * L,
        x = lerp(0.3, 0.12, (i + 1) / nT);
      SW.lineTo(x + 0.075, y + (y2 - y) * 0.35);
      SW.lineTo(x, y2);
    }
    SW.lineTo(-0.02, 0.05 + L);
    SW.lineTo(-0.12, 0.05 + L * 0.97);
    SW.lineTo(-0.13, 0.02);
    SW.lineTo(0.04, 0);
    const sg = new THREE.ExtrudeGeometry(SW, { depth: 0.035, bevelEnabled: false }).translate(0, 0, -0.018).rotateY(-PI / 2),
      q = new THREE.BufferGeometry();
    q.setAttribute('position', sg.attributes.position);
    q.setAttribute('normal', sg.attributes.normal);
    q.setIndex([...Array(sg.attributes.position.count).keys()]);
    this.sword = new THREE.Group();
    this.saw = new THREE.Group();
    this.saw.add(part(q, this.m(0xfff6e2, { shade: 0xffb59a, glow: 0.45 }), { r: [0, 0, 0] }));
    this.saw.add(part(merge([new THREE.TorusGeometry(0.19, 0.065, 8, 16).scale(1, 1.25, 1).rotateY(PI / 2).translate(0, -0.18, 0.06)]), rd, {})); // prettier-ignore
    // and a hammer
    this.ham = new THREE.Group();
    this.ham.add(part(cyl(0.05, 0.065, 1.7, 9, 0, 0.6, 0), wd, {}));
    this.ham.add(part(merge([cyl(0.2, 0.2, 0.46, 16).rotateX(PI / 2).translate(0, 1.5, 0.22), box(0.26, 0.3, 0.3, 0, 1.5, -0.06), new THREE.ConeGeometry(0.15, 0.5, 4).rotateX(-PI / 2 - 0.35).translate(0, 1.44, -0.42)]), ir, {})); // prettier-ignore
    this.sword.add(this.saw, this.ham);
    this.w.add(this.sword);
    // a weight on a string, so as to know which way down is
    this.str = this.strands(1, 12, 5, this.m(0xfff4dc));
    this.bob = part(lathe([[0, 0], [0.16, 0.3], [0.17, 0.44], [0.08, 0.52], [0.06, 0.6], [0, 0.62]], 14), br, {}); // prettier-ignore
    this.w.add(this.bob);
    this.bo = tipLag();
    // the long rule: laid out along the floor, exactly where it is going to be
    this.rule = [0, 1, 2, 3].map(() => ({ s: this.slat(3.5, 0.62, 0.05), p: pin(0.24) }));
    this.pts = [V(), V(), V(), V()];
    this.fold = 0.5;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      w = wind(e, s),
      act = e.st === 'act' || (e.st === 'rec' && e.t < 0.3),
      disc = s && s.shape && s.shape.t === 'disc' && !s.uTrail,
      bend = s && s.uBend,
      trail = s && s.uTrail,
      hy = 1.5 - lo * 0.85 + 0.03 * sin(t * 2.1) + (e.st === 'roar' ? 0.2 : 0);
    // hips
    this.L(0, hy, 0, D);
    this.jt[0].position.copy(D);
    const fw = E.set(sin(this.a), 0, cos(this.a)).clone();
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.legs.forEach((l, i) => {
      const f = this.ft.f[i];
      F.copy(f.p);
      F.y += this.py + 0.2;
      this.L((i - 1) * 0.12 * (i < 2 ? 1 : 0), hy, 0, A);
      if (i === 0) this.L(-0.13, hy, 0, A);
      if (i === 1) this.L(0.13, hy, 0, A);
      // the knee goes wherever two planks that long have to have a knee
      const d = A.distanceTo(F),
        h = Math.sqrt(max(0.01, 1.0 - (min(d, 1.98) / 2) ** 2));
      B.lerpVectors(A, F, 0.5);
      G0.set(F.x - e.x, 0, F.z - e.z).normalize();
      B.addScaledVector(G0, h * 0.86);
      B.y += h * 0.5;
      X.copy(G0);
      this.put(l.a, A, B, G0);
      this.put(l.b, B, F, G0);
      l.k.position.copy(B);
      l.k.quaternion.copy(l.a.quaternion);
      l.k.rotateY(PI / 2);
      l.f.position.set(F.x, F.y - 0.2, F.z);
    });
    // up from there: folded when he is thinking, straight when he is not
    this.fold = damp(this.fold, lo > 0.35 ? 1.18 : hot(e) ? 0.62 + 0.25 * w : e.st === 'act' ? 0.12 : e.st === 'roar' ? 0.05 : 0.5 + 0.06 * sin(t * 1.3), e.st === 'act' ? 34 : 9, dt); // prettier-ignore
    const fo = this.fold,
      lean = (e.st === 'act' ? 0.42 : -0.12 * w) + lo * 0.25;
    let py = hy,
      pz = 0,
      px = 0;
    this.sp.forEach((p, i) => {
      const a = (i % 2 ? 1 : -1) * fo * (i === 1 ? 1.05 : 0.8) + lean,
        l = SLAT[i];
      this.L(px, py, pz, A);
      py += cos(a) * l;
      pz += sin(a) * l;
      px += 0.04 * sin(t * 1.1 + i);
      this.L(px, py, pz, B);
      this.put(p, A, B, this.side(H));
      p.rotateY(PI / 2);
      this.jt[i + 1].position.copy(B);
      this.jt[i + 1].quaternion.copy(p.quaternion);
      this.jt[i + 1].rotateY(0);
      if (i === 1) this.pts[0].copy(B);
    });
    this.jt[0].quaternion.copy(this.sp[0].quaternion);
    // head
    const tl = 0.09 * sin(t * 0.9) + clamp(this.lean.x, -0.2, 0.2) + (e.st === 'glint' ? 0 : 0.03 * sin(t * 2.7)) + lo * 0.42;
    this.L(px, py + 0.24, pz + 0.12, this.hdm.position);
    this.hdm.rotation.set(0.04 + lo * 0.25, this.a, tl, 'YXZ');
    // the bubble goes to whichever end is up, and then it looks at you
    this.bx = damp(this.bx || 0, clamp(-tl * 1.7, -0.42, 0.42) * -1, 6, dt);
    this.bub.position.x = this.bx;
    this.pu.position.x = 0.04 * sin(t * 0.7) - this.bx * 0.12;
    const bl = t % 4.4 < 0.13 ? 1.5 : lo > 0.4 ? 0.5 : e.st === 'glint' ? -1.0 : hot(e) ? -0.35 : -0.55;
    this.lid.rotation.x = damp(this.lid.rotation.x, bl, 24, dt);
    // shavings
    this.hdm.updateMatrixWorld();
    for (let i = 0; i < 7; i++) {
      const k = (i - 3) / 3,
        l = 0.95 - abs(k) * 0.3 + 0.1 * (i % 2);
      this.hdm.localToWorld(A.set(k * 0.6, -0.2, 0.1));
      this.hdm.localToWorld(B.set(k * 0.68, -0.2 - l * 0.62, 0.3 - abs(k) * 0.08));
      const q = follow(this.bl[i], B.x, B.y, B.z, 13, dt);
      E.lerpVectors(A, q, 0.4);
      E.addScaledVector(fw, 0.1);
      G0.copy(fw)
        .multiplyScalar(i % 2 ? 1 : 1)
        .setY(0.2);
      limb(this.bdd, i, A, E, F.lerpVectors(E, q, 0.6), q, 0.13, 0.075, { n: G0, curl: 0.13, w: 7.5, k: 0.5, flat: 0.16 });
    }
    this.bdd.done();
    // arms
    this.pts[0].y += 0.0;
    const sh = this.pts[0];
    if (disc) {
      this.saw.visible = false;
      this.ham.visible = true;
    } else {
      this.saw.visible = !trail && !bend;
      this.ham.visible = trail || bend ? false : false;
    }
    if (!s) this.ham.visible = !(this.saw.visible = (Math.floor(t / 7) + 1) % 2 === 0 || true);
    if (bend) {
      this.hd.set(0.5, hot(e) ? 2.2 - 0.6 * w : 0.7, hot(e) ? 0.4 : 1.1);
      this.dd.set(0, 0.2, 1);
    } else this.hd.y += 0.45 - lo * 0.4;
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 15);
    this.arm(this.ar[0], 0.24, sh, this.sword.position, 1);
    this.sword.visible = !(bend && (act || hot(e))) && !e.bare;
    // the other hand has the string
    const up = trail ? (hot(e) ? 1.1 * w : 0.9) : 0;
    this.L(-1.05 - 0.05 * sin(t * 1.5), 1.75 + up - lo * 1.0, 0.75 + up * 0.35, F);
    const hq = follow((this.h2 = this.h2 || tipLag()), F.x, F.y, F.z, 14, dt);
    this.arm(this.ar[1], -0.24, sh, hq, -1);
    // the weight hangs straight down. It is the only thing that does
    B.set(hq.x, max(this.py + 0.05, hq.y - 1.35 + 0.0), hq.z);
    const b = follow(this.bo, B.x, B.y, B.z, 7, dt);
    this.bob.visible = this.str.mesh.visible = !(trail && (e.st === 'act' || e.st === 'glint' || e.st === 'rec'));
    this.bob.position.copy(b);
    G0.subVectors(hq, b).normalize();
    this.bob.quaternion.setFromUnitVectors(UP, G0);
    A.copy(b).addScaledVector(G0, 0.6);
    this.str.bez(0, hq, E.lerpVectors(hq, A, 0.35), F.lerpVectors(hq, A, 0.7), A, 0.022, 0.022);
    this.str.done();
    // the rule goes down on the floor, one leaf after another, along its own mark
    const n = bend ? s.uBend.n : 0,
      on = bend && e.atk.shape && (e.st === 'glint' || e.st === 'act' || (e.st === 'rec' && e.t < 0.34));
    if (on && e.st === 'glint' && e.t < 0.05)
      this.r0 = { x: e.atk.shape.x, z: e.atk.shape.z, a: e.atk.shape.a0, k: s.uBend, L: s.shape.len };
    this.rule.forEach((q, i) => {
      const R = this.r0;
      q.s.visible = q.p.visible = !!(on && R && i < n);
      if (!q.s.visible) return;
      let x = R.x,
        z = R.z,
        a = R.a;
      const w0 = R.a - R.k.a; // the way it was all pointing
      for (let j = 0; j < i; j++) {
        x += sin(a) * (R.L - 0.3);
        z += cos(a) * (R.L - 0.3);
        a = w0 + ((j + 1) % 2 ? -R.k.a : R.k.a);
      }
      const g = e.st === 'glint' ? clamp(e.t / 0.34, 0, 1) : 1,
        u = e.st === 'glint' ? ease(clamp(g * 1.5 - i * 0.16, 0, 1)) : 1,
        y = e.st === 'glint' ? 1.9 * (1 - u) + 0.75 * (1 - g ** 5) : 0.07;
      A.set(x, y + this.py, z);
      B.set(x + sin(a) * R.L * max(0.05, u), y + this.py, z + cos(a) * R.L * max(0.05, u));
      this.put(q.s, A, B, UP);
      q.s.scale.y = max(0.05, u) * (R.L / 3.5);
      q.p.position.copy(A);
      q.p.rotation.set(PI / 2, 0, 0);
    });
  }
  side(o) {
    return o.set(cos(this.a), 0, -sin(this.a));
  }
  put(m, a, b, w) {
    // flat side towards w
    Y.subVectors(b, a);
    const l = Y.length() || 1e-3;
    Y.divideScalar(l);
    Z.copy(w).addScaledVector(Y, -w.dot(Y));
    if (Z.lengthSq() < 1e-4) Z.set(0, 0, 1).addScaledVector(Y, -Y.z);
    Z.normalize();
    X.crossVectors(Y, Z);
    M4.makeBasis(X, Y, Z);
    m.position.copy(a);
    m.quaternion.setFromRotationMatrix(M4);
    m.scale.set(1, l / m.len, 1);
  }
  arm(q, x, sh, hand, k) {
    const s = sin(this.a),
      c = cos(this.a);
    A.set(sh.x + x * c, sh.y, sh.z - x * s);
    const d = min(1.94, A.distanceTo(hand)),
      h = Math.sqrt(max(0.01, 0.96 - (d / 2) ** 2));
    B.lerpVectors(A, hand, 0.5);
    B.x += c * k * h * 0.9;
    B.z -= s * k * h * 0.9;
    B.y += -h * 0.42;
    this.side(H);
    G0.set(s, 0.3, c).normalize();
    this.put(q.a, A, B, G0);
    this.put(q.b, B, hand, G0);
    q.s.position.copy(A);
    q.e.position.copy(B);
    q.h.position.copy(hand);
    for (const p of [q.s, q.e]) p.quaternion.copy(q.a.quaternion);
    q.h.quaternion.copy(q.b.quaternion);
  }
}
Object.assign(RIGS, {
  clay: (s) => new Clay(s),
  clock: (s) => new Clock(s),
  grower: (s) => new Snail(s),
  onion: (s) => new Onion(s),
  joiner: (s) => new Joiner(s),
});
Object.assign(INKCOL, { clay: 0xe8774c, clock: 0xe83a72, grower: 0xffb93d, onion: 0xf4a63c, joiner: 0xffd84a });
export { A as _A };
