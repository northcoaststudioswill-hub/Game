// The ten small people above the chair. Each one is a thing you might find in a workshop, and each looks like what it is about to do.
import * as THREE from 'three';
import { C, V, part, Feet, clamp, lerp, damp, TAU, lathe, ball, merge, bladeGeo } from './gfx.js';
import { RIGS, INKCOL, Foe, legsOff, tipLag, follow } from './rigs.js';
import { box, cyl, hot, wind, limb, vcol, ease } from './upperrigs.js';
const { sin, cos, PI, abs, max, min, hypot, atan2, pow } = Math;
const A = V(),
  B = V(),
  D = V(),
  E = V(),
  F = V(),
  N = V();
const DARK = 0x1c0a26;
// two dots for looking with, and lids
const eyes = (rig, to, dx, y, z, r, o = {}) => {
  const w = rig.m(o.c ?? 0xfff6e2, { glow: 0.7, gloss: 0.94 }),
    k = rig.m(DARK, { glow: 1 }),
    l = o.lid && rig.m(o.lid[0], { shade: o.lid[1] });
  return [-1, 1].map((s) => {
    const e = rig.add(ball(r, 14, 10), w, { to, p: [dx * s, y, z], r: [0, (o.turn ?? 0.25) * s, 0], sh: false });
    e.add(part(ball(r * 0.5, 9, 7), k, { p: [0, 0, r * 0.72], out: false, sh: false }));
    if (l) {
      const q = part(new THREE.SphereGeometry(r * 1.1, 12, 7, 0, TAU, 0, PI / 2), l, { sh: false });
      e.add(q);
      e.lid = q;
    }
    return e;
  });
};
const blink = (rig, L, e, dt, at = -0.45) =>
  L.forEach((q) => q.lid && (q.lid.rotation.x = damp(q.lid.rotation.x, (rig.t % 3.7) < 0.12 ? 1.5 : e.st === 'glint' ? -1.1 : rig.low > 0.4 ? 0.6 : at, 24, dt))); // prettier-ignore

// ================================================================ Top. It has only ever stood up by not stopping
class Top extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const vc = this.m(0xffffff, { vc: 1, shade: 0x5a1450, rim: 0xffffff, gloss: 0.945 }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.92 });
    this.tl = new THREE.Group();
    this.g.add(this.tl);
    this.sp = new THREE.Group();
    this.tl.add(this.sp);
    const c = [C(0xff4f7a), C(0xfff4dc), C(0x2f5fe0), C(0xffc93d)],
      P = [[0, 0.16], [0.12, 0.26], [0.42, 0.52], [0.66, 0.78], [0.72, 0.95], [0.62, 1.08], [0.34, 1.2], [0.14, 1.26], [0.12, 1.52], [0, 1.54]]; // prettier-ignore
    this.sp.add(part(vcol(lathe(P, 36), (x, y, z) => { const a = atan2(x, z) / TAU + 0.5; return y > 1.22 ? c[3] : y > 0.9 && y < 0.99 ? c[1] : c[Math.floor(a * 6 + y * 1.4) % 2 ? 0 : 2]; }), vc, {})); // prettier-ignore
    this.sp.add(part(merge([new THREE.ConeGeometry(0.13, 0.3, 10).rotateX(PI).translate(0, 0.15, 0), ball(0.15, 12, 9).translate(0, 1.6, 0)]), br, {})); // prettier-ignore
    // a rim with an edge on it
    this.sp.add(part(merge([0, 1, 2, 3, 4, 5].map((i) => new THREE.ConeGeometry(0.1, 0.36, 4).scale(1, 1, 0.35).rotateX(PI / 2).rotateZ(0).translate(0, 0.95, 0.82).rotateY((i / 6) * TAU))), br, {})); // prettier-ignore
    // a face that has learned to stay where it is
    this.fc = new THREE.Group();
    this.tl.add(this.fc);
    this.ey = eyes(this, this.fc, 0.2, 1.1, 0.56, 0.15, { lid: [0xff4f7a, 0x5a1450] });
    this.st = this.strands(1, 22, 6, this.m(0xfff4dc, { shade: 0xc99ab8 }));
    this.sl = [tipLag(), tipLag(), tipLag()];
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.an = 0;
  }
  body(e, dt) {
    const t = this.t,
      w = wind(e, e.atk && e.atk.s),
      go = e.st === 'act' || !!e.uGo,
      v = e.st === 'broken' ? 3 * max(0.2, 1 - e.t * 0.4) : hot(e) ? 18 + 22 * w : go ? 44 : 15;
    this.sv = damp(this.sv || v, v, 6, dt);
    this.an += this.sv * dt;
    this.sp.rotation.y = this.an;
    const wb = (e.st === 'broken' ? 0.75 : 0.1 + 0.05 * sin(t * 1.3)) * (1 - 0.6 * w);
    this.tl.rotation.set(
      wb * sin(t * (e.st === 'broken' ? 4 : 5.5)) + (go ? 0.55 : -0.3 * w),
      0,
      wb * cos(t * (e.st === 'broken' ? 4 : 5.5)),
    );
    this.tl.position.y = go ? 0.12 : 0;
    blink(this, this.ey, e, dt);
    // the string, still round it
    this.L(0, 1.5, 0, A);
    this.L(0.35 * sin(t * 2.1), 1.25, -0.7, B);
    const p1 = follow(this.sl[0], B.x, B.y, B.z, 12, dt);
    this.L(0.5 * sin(t * 1.7), 0.75, -1.15, D);
    const p2 = follow(this.sl[1], D.x, D.y, D.z, 8, dt);
    this.L(0.6 * sin(t * 1.4), 0.3, -1.4, E);
    const p3 = follow(this.sl[2], E.x, E.y, E.z, 6, dt);
    N.set(0, -1, 0);
    limb(this.st, 0, A, p1, p2, p3, 0.05, 0.04, { n: N, curl: 0.14, w: 5, k: 0.7 });
    this.st.done();
    this.L(0, 1.05, 0.7, this.sword.position);
    this.sword.quaternion.identity();
    if (go && Math.random() < 0.6) this.sparks = 1;
  }
}
// ================================================================ Tock. It is not in charge. It is only that everybody waits
class Tock extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const wd = this.m(0x16a08c, { shade: 0x0b4a60, rim: 0xb8fff0, gloss: 0.955 }),
      cr = this.m(0xfff4dc, { shade: 0xd99ab8 }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.92 }),
      dk = this.m(DARK, { glow: 1 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    const pyr = (a, b, h, y) => new THREE.CylinderGeometry(a, b, h, 4, 1).rotateY(PI / 4).translate(0, y, 0);
    this.bd.add(part(pyr(0.3, 0.72, 1.55, 0.86), wd, {}));
    this.bd.add(part(merge([pyr(0.8, 0.8, 0.14, 0.12), pyr(0.36, 0.36, 0.1, 1.64)]), br, {}));
    // the front is open. There is a scale, which nobody reads
    const f = new THREE.Shape();
    f.moveTo(-0.33, 0);
    f.lineTo(0.33, 0);
    f.lineTo(0.15, 1.12);
    f.lineTo(-0.15, 1.12);
    this.fr = part(new THREE.ShapeGeometry(f), cr, { p: [0, 0.34, 0.475], r: [-0.19, 0, 0], sh: false, out: false });
    this.bd.add(this.fr);
    const tk = [];
    for (let i = 0; i < 7; i++) tk.push(box(0.22 - i * 0.016, 0.025, 0.01, 0, 0.14 + i * 0.14, 0.012));
    this.fr.add(part(merge(tk), dk, { sh: false, out: false }));
    this.am = new THREE.Group();
    this.am.position.set(0, 0.03, 0.07);
    this.fr.add(this.am);
    this.am.add(part(cyl(0.028, 0.034, 1.75, 7, 0, 0.87, 0), br, {}));
    this.wt = part(cyl(0.17, 0.13, 0.24, 6).rotateY(PI / 6), this.m(0xff3f5f, { shade: 0x8f1450, gloss: 0.92 }), { p: [0, 1.24, 0] }); // prettier-ignore
    this.am.add(this.wt);
    this.ey = eyes(this, this.bd, 0.2, 1.52, 0.36, 0.14, { lid: [0x16a08c, 0x0b4a60] });
    this.lg = this.strands(4, 10, 7, wd);
    this.ft = new Feet(legsOff(4, 0.7), { step: 0.4, T: 0.1, lift: 0.18, max: 2 });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.k = 0;
  }
  body(e, dt) {
    const T = 2.7 / 4,
      u = e.uTick != null ? e.uTick : 2.7 - ((e.t || 0) % 2.7),
      a = e.st === 'broken' ? 0.9 : 0.62 * cos((u / T) * PI),
      near = e.uTick != null && u < T ? 1 - u / T : 0;
    // back and forth, four times, and the fourth is the one
    this.am.rotation.z = damp(this.am.rotation.z, a, 30, dt);
    this.wt.position.y = 1.24;
    this.wt.scale.setScalar(1 + 0.5 * near);
    this.wt.material.uniforms.uGlow.value = near > 0.05 ? 0.9 : 0;
    this.k = damp(this.k, near, 20, dt);
    this.bd.position.y = 0.2 - this.low * 0.1;
    this.bd.rotation.set(hot(e) ? -0.25 : e.st === 'act' ? 0.3 : 0, 0, -0.1 * a + this.low * 0.3);
    blink(this, this.ey, e, dt, near ? -0.9 : -0.35);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.6, 0.34, oz * 0.6, A);
      this.L(ox * 1.05, 0.42, oz * 1.05, B);
      F.copy(f.p);
      F.y += this.py + 0.06;
      this.L(ox * 3, 0.3, oz * 3, N)
        .sub(F)
        .normalize();
      limb(this.lg, i, A, B, B, F, 0.12, 0.05, { n: N, curl: 0.07, w: 4, k: 0.75 });
    });
    this.lg.done();
    this.L(0, 2.1, 0.5, this.sword.position);
  }
}
// ================================================================ Dauber. A brush, walking about on its own hair
class Daub extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.05;
    const wd = this.m(0xb8d82f, { shade: 0x3f7a2a, rim: 0xf6ffb0, gloss: 0.95 }),
      fe = this.m(0xc8d2ea, { shade: 0x5a629a, gloss: 0.92 }),
      hr = this.m(0xffffff, { vc: 1, shade: 0x7a2a4a, rim: 0xffd9b8, gloss: 0.95 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.bd.add(part(lathe([[0.3, 0], [0.34, 0.06], [0.24, 0.3], [0.17, 0.62], [0.24, 0.95], [0.25, 1.12], [0.14, 1.3], [0, 1.34]], 22), wd, { p: [0, 1.12, 0] })); // prettier-ignore
    this.bd.add(part(new THREE.TorusGeometry(0.09, 0.035, 6, 14), wd, { p: [0, 2.5, 0], sh: false }));
    this.bd.add(part(lathe([[0.38, 0], [0.44, 0.03], [0.41, 0.12], [0.41, 0.36], [0.44, 0.42], [0.36, 0.46]], 24), fe, { p: [0, 0.76, 0] })); // prettier-ignore
    this.ey = eyes(this, this.bd, 0.19, 0.99, 0.38, 0.165, { lid: [0xc8d2ea, 0x5a629a] });
    this.n = 13;
    this.hr = this.strands(this.n, 15, 7, hr);
    const a = C(0xf0c890),
      b = C(0xe8774c),
      c = C(0xb8432f);
    for (let i = 0; i < this.n; i++)
      for (let k = 0; k <= 15; k++) {
        const u = k / 15,
          q = u < 0.4 ? a : u < 0.86 ? b : c;
        for (let r = 0; r < 7; r++) this.hr.col.set([q.r, q.g, q.b], ((i * 16 + k) * 7 + r) * 3);
      }
    this.hr.geo.attributes.aC.needsUpdate = true;
    this.ft = new Feet(legsOff(6, 0.5), { step: 0.36, T: 0.09, lift: 0.16, max: 3 });
    this.ar = this.strands(2, 22, 8, wd);
    // a trowel, with a good dollop on it
    this.sword = new THREE.Group();
    const S = new THREE.Shape();
    S.moveTo(-0.05, 0);
    S.lineTo(0.05, 0);
    S.quadraticCurveTo(0.3, 0.2, 0.2, 0.55);
    S.lineTo(0, 1.05);
    S.lineTo(-0.2, 0.55);
    S.quadraticCurveTo(-0.3, 0.2, -0.05, 0);
    const g = new THREE.ShapeGeometry(S, 6);
    this.sword.add(part(g, this.m(0xfff6e2, { shade: 0xffb59a, glow: 0.4, side: THREE.DoubleSide }), { r: [0, PI / 2, 0] }));
    this.sword.add(part(cyl(0.05, 0.06, 0.34, 8, 0, -0.17, 0), wd, {}));
    this.dl = part(ball(0.21, 12, 9), this.m(0xe8774c, { shade: 0x8a2a4a, gloss: 0.93 }), {
      p: [0.07, 0.42, 0],
      s: [0.6, 1.1, 1],
    });
    this.sword.add(this.dl);
    this.w.add(this.sword);
    this.al = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      th = s && s.uDaub,
      y = -lo * 0.45 + 0.05 * sin(t * 3);
    this.bd.position.y = y;
    this.bd.rotation.set(
      (hot(e) ? -0.42 * wind(e, s) : e.st === 'act' ? 0.55 : 0.06 * sin(t * 1.6)) + lo * 0.3,
      0,
      0.09 * sin(t * 2.2) + lo * 0.4,
    );
    blink(this, this.ey, e, dt);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.bd.updateMatrixWorld();
    for (let i = 0; i < this.n; i++) {
      const a = (i / this.n) * TAU,
        r = i < 9 ? 0.34 : 0.15,
        b = i < 9 ? (i / 9) * TAU : a * 3;
      this.bd.localToWorld(A.set(sin(b) * r, 0.8, cos(b) * r));
      const f = this.ft.f[i % 6].p,
        k = i < 9 ? 1 : 0.35;
      F.set(e.x + (f.x - e.x) * k + sin(b) * 0.16, this.py + 0.05 + f.y, e.z + (f.z - e.z) * k + cos(b) * 0.16);
      B.set(lerp(A.x, F.x, 0.2) + sin(b + this.a) * 0.14, lerp(A.y, F.y, 0.42), lerp(A.z, F.z, 0.2) + cos(b + this.a) * 0.14);
      N.set(F.x - e.x, 0.2, F.z - e.z).normalize();
      limb(this.hr, i, A, B, B, F, 0.15, 0.05, { n: N, curl: 0.09, w: 3, k: 0.78, pw: 1.4 });
    }
    this.hr.done();
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 17);
    this.dl.visible = !(th && (e.st === 'act' || e.st === 'rec') && e.t < 1);
    this.L(0.3, 1.0 - lo * 0.4, 0.05, A);
    this.L(0.74, 0.86 - lo * 0.3, 0.1, B);
    D.copy(this.sword.position);
    N.set(0, -1, 0).applyQuaternion(this.sword.quaternion);
    limb(this.ar, 0, A, B, E.lerpVectors(B, D, 0.6), D, 0.12, 0.05, { n: N, curl: 0.09, w: 7, k: 0.68 });
    this.L(-0.3, 1.0 - lo * 0.4, 0.05, A);
    this.L(-0.72, 0.9 - lo * 0.3, 0.2, B);
    this.L(-0.78, 0.62 - lo * 0.3 + 0.06 * sin(t * 2.4), 0.55, F);
    const q = follow(this.al, F.x, F.y, F.z, 13, dt);
    N.set(sin(this.a), 0.4, cos(this.a));
    limb(this.ar, 1, A, B, E.lerpVectors(B, q, 0.6), q, 0.12, 0.04, { n: N, curl: 0.13, w: 5.4, k: 0.62 });
    this.ar.done();
  }
}
// ================================================================ Pod, and what is in it
class Pod extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.1;
    const gr = this.m(0x5fc24a, { shade: 0x14604a, rim: 0xe0ffb0, gloss: 0.95, side: THREE.DoubleSide }),
      pe = this.m(0xb8f05a, { shade: 0x4a9a3a, rim: 0xffffff, gloss: 0.92 }),
      dg = this.m(0x2f8a4a, { shade: 0x0d4a40 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    // two halves, joined up the back
    const half = (k) => {
      const g = new THREE.SphereGeometry(1, 16, 22, k > 0 ? PI * 0.5 : PI * 1.5, PI * 0.0 + PI, 0, PI);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          w = pow(max(0, 1 - y * y), 0.32);
        const r = hypot(p.getX(i), p.getZ(i)) || 1,
          c = p.getX(i) / r,
          q = p.getZ(i) / r;
        p.setXYZ(i, c * w * 0.5 + 0.06 * sin(y * 7) * w * abs(c), y * 1.02 + 1.2, q * w * 0.46 - 0.08 * y * y);
      }
      g.computeVertexNormals();
      return g;
    };
    this.hf = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.position.set(0, 0, -0.4);
      const m = part(half(k), gr, { p: [0, 0, 0.4] });
      q.add(m);
      this.bd.add(q);
      return q;
    });
    this.ps = [0.72, 1.2, 1.66].map((y, i) => {
      const b = part(ball(0.33 - abs(i - 1) * 0.045, 18, 13), pe, { p: [0, y, 0.02], sh: false });
      this.bd.add(b);
      return b;
    });
    this.ey = eyes(this, this.ps[2], 0.11, 0.05, 0.235, 0.095, { c: 0xffffff });
    this.e2 = eyes(this, this.ps[1], 0.12, 0.02, 0.28, 0.09, { c: 0xffffff });
    this.e3 = eyes(this, this.ps[0], 0.1, 0.03, 0.245, 0.08, { c: 0xffffff });
    this.bd.add(part(merge([0, 1, 2, 3, 4].map((i) => new THREE.ConeGeometry(0.09, 0.42, 5).scale(1, 1, 0.4).translate(0, 0.2, 0).rotateX(0.95).rotateY((i / 5) * TAU))), dg, { p: [0, 2.2, -0.06] })); // prettier-ignore
    this.tw = this.strands(1, 20, 6, dg);
    this.lg = this.strands(6, 16, 7, dg);
    this.ft = new Feet(legsOff(4, 0.62), { step: 0.5, T: 0.1, lift: 0.24, max: 2 });
    this.sword = new THREE.Group();
    this.sword.add(part(bladeGeo(1.3, 0.2, 0.3), this.m(0xeaff9a, { shade: 0x3f9a4a, glow: 0.4 }), {}));
    this.w.add(this.sword);
    this.op = 0.3;
    this.al = tipLag();
    this.tl = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      w = wind(e, e.atk && e.atk.s);
    this.bd.position.y = 0.1 - lo * 0.35 + 0.04 * abs(sin(t * 3.4));
    this.bd.rotation.set((e.st === 'act' ? 0.4 : -0.24 * w) + lo * 0.25, 0, 0.07 * sin(t * 2.6) + lo * 0.3);
    this.op = damp(
      this.op,
      lo > 0.4 ? 1.15 : e.st === 'glint' ? 0.85 : e.st === 'stag' ? 0.95 : 0.5 + 0.06 * sin(t * 2.1),
      16,
      dt,
    );
    this.hf.forEach((q, i) => (q.rotation.y = (i ? 1 : -1) * this.op));
    this.ps.forEach((p, i) => (p.position.z = 0.04 + 0.1 * this.op + 0.02 * sin(t * 4 + i)));
    [this.ey, this.e2, this.e3].forEach((L, i) => L.forEach((q) => (q.scale.y = (t + i * 0.7) % 3.1 < 0.12 ? 0.1 : 1)));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.2, 0.42 - lo * 0.2, oz * 0.2, A);
      this.L(ox * 0.9, 0.7 - lo * 0.3, oz * 0.9, B);
      F.copy(f.p);
      F.y += this.py + 0.04;
      this.L(ox * 4, 0, oz * 4, N)
        .sub(F)
        .setY(0.4)
        .normalize();
      limb(this.lg, i, A, B, E.lerpVectors(B, F, 0.7), F, 0.1, 0.035, { n: N, curl: 0.09, w: 4.4, k: 0.74 });
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.L(0.34, 1.15 - lo * 0.3, -0.05, A);
    this.L(0.78, 1.35 - lo * 0.3, 0, B);
    D.copy(this.sword.position);
    N.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    limb(this.lg, 4, A, B, E.lerpVectors(B, D, 0.6), D, 0.1, 0.05, { n: N, curl: 0.09, w: 5.6, k: 0.72 });
    this.L(-0.34, 1.15 - lo * 0.3, -0.05, A);
    this.L(-0.8, 1.3 - lo * 0.3, 0.1, B);
    this.L(-0.72, 0.85 - lo * 0.3 + 0.06 * sin(t * 2), 0.5, F);
    const q = follow(this.al, F.x, F.y, F.z, 12, dt);
    N.set(sin(this.a), 0.6, cos(this.a));
    limb(this.lg, 5, A, B, E.lerpVectors(B, q, 0.6), q, 0.1, 0.035, { n: N, curl: 0.12, w: 6.2, k: 0.62 });
    this.lg.done();
    // the end it used to hang by
    this.bd.updateMatrixWorld();
    this.bd.localToWorld(A.set(0, 2.2, -0.06));
    this.bd.localToWorld(B.set(0.05, 2.62, -0.1));
    this.bd.localToWorld(F.set(0.3, 2.8, -0.35));
    const p = follow(this.tl, F.x, F.y, F.z, 10, dt);
    N.set(0, -1, 0);
    limb(this.tw, 0, A, B, B, p, 0.07, 0.03, { n: N, curl: 0.14, w: 7, k: 0.5 });
    this.tw.done();
  }
}
class Pip extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.62;
    this.bd = this.add(ball(0.32, 18, 13), this.m(0xb8f05a, { shade: 0x4a9a3a, rim: 0xffffff, gloss: 0.92 }), {
      p: [0, 0.62, 0],
    });
    this.ey = eyes(this, this.bd, 0.11, 0.05, 0.255, 0.095, { c: 0xffffff });
    const gr = this.m(0x2f8a4a, { shade: 0x0d4a40 });
    this.lg = this.strands(5, 12, 6, gr);
    this.ft = new Feet(legsOff(3, 0.34, 0), { step: 0.34, T: 0.08, lift: 0.24, max: 1 });
    this.sword = new THREE.Group();
    this.sword.add(part(new THREE.ConeGeometry(0.055, 0.72, 6).translate(0, 0.36, 0), this.m(0xfff6e2, { shade: 0xffb59a, glow: 0.4 }), {})); // prettier-ignore
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      hop = e.mv > 0.5 && e.st === 'idle' ? abs(sin(t * 11)) * 0.24 : 0,
      y = 0.62 + hop - this.low * 0.25;
    this.bd.position.y = y;
    this.bd.rotation.set(hot(e) ? -0.5 : e.st === 'act' ? 0.7 : 0.1 * sin(t * 5), 0, 0.1 * sin(t * 4));
    this.ey.forEach((q) => (q.scale.y = t % 2.7 < 0.1 ? 0.1 : 1));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.4, y - 0.2, oz * 0.4, A);
      this.L(ox * 1.3, y + 0.05, oz * 1.3, B);
      F.copy(f.p);
      F.y += this.py + hop * 0.8 + 0.03;
      this.L(ox * 6, 0.4, oz * 6, N)
        .sub(F)
        .normalize();
      limb(this.lg, i, A, B, B, F, 0.055, 0.022, { n: N, curl: 0.05, w: 4, k: 0.78 });
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.L(0.22, y, 0.05, A);
    this.L(0.46, y + 0.15, 0.05, B);
    limb(this.lg, 3, A, B, B, this.sword.position, 0.05, 0.035, { curl: 0 });
    // a very small leaf
    this.L(0, y + 0.28, 0, A);
    this.L(0, y + 0.46, 0, B);
    this.L(0.06 * sin(t * 6), y + 0.56, -0.14, F);
    N.set(0, -1, 0);
    limb(this.lg, 4, A, B, B, F, 0.05, 0.03, { n: N, curl: 0.06, w: 3, k: 0.7 });
    this.lg.done();
  }
}
// ================================================================ Snips. It stands on its own handles
class Snip extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const st = this.m(0xf4f8ff, { shade: 0x7f8ccc, rim: 0xffffff, gloss: 0.93, glow: 0.12 }),
      hd = this.m(0xff5a2f, { shade: 0x8f1f4a, rim: 0xffd0a0, gloss: 0.94 }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.92 });
    this.bd = new THREE.Group();
    this.bd.position.y = 1.0;
    this.g.add(this.bd);
    // one blade: a long half of a leaf, and a loop to put your thumb in
    const bl = new THREE.Shape();
    bl.moveTo(-0.17, -0.12);
    bl.lineTo(0.13, -0.1);
    bl.quadraticCurveTo(0.17, 0.85, 0.02, 1.62);
    bl.quadraticCurveTo(-0.16, 0.95, -0.17, -0.12);
    const ex = (S, d) => {
      const g = new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -d / 2),
        q = new THREE.BufferGeometry();
      q.setAttribute('position', g.attributes.position);
      q.setAttribute('normal', g.attributes.normal);
      q.setIndex([...Array(g.attributes.position.count).keys()]);
      return q;
    };
    this.bl = [-1, 1].map((k) => {
      const q = new THREE.Group(),
        g = ex(bl, 0.07);
      if (k < 0) {
        const p = g.attributes.position,
          n = g.attributes.normal,
          I = g.index.array;
        for (let i = 0; i < p.count; i++) (p.setX(i, -p.getX(i)), n.setX(i, -n.getX(i)));
        for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
      }
      q.add(part(g, st, { p: [0, 0, 0.045 * k] }));
      // the shank goes across to the other side, as they do
      q.add(part(cyl(0.085, 0.1, 0.46, 9, 0, -0.23, 0), hd, { p: [0.0, -0.08, 0.045 * k], r: [0, 0, 0.32 * k] }));
      q.add(part(new THREE.TorusGeometry(0.25, 0.085, 9, 22).scale(0.86, 1.15, 1), hd, { p: [0.22 * k, -0.72, 0.045 * k], r: [0, 0, 0.16 * k] })); // prettier-ignore
      this.bd.add(q);
      return q;
    });
    // the screw is where it keeps its eye
    this.bd.add(part(cyl(0.2, 0.2, 0.26, 18).rotateX(PI / 2), br, {}));
    this.ey = this.add(ball(0.15, 14, 10), this.m(0xfff6e2, { glow: 0.7, gloss: 0.93 }), { to: this.bd, p: [0, 0, 0.12], s: [1, 1, 0.6], sh: false }); // prettier-ignore
    this.ey.add(part(ball(0.075, 10, 8), this.m(DARK, { glow: 1 }), { p: [0, 0, 0.12], s: [1, 1, 0.6], out: false, sh: false }));
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.op = 0.3;
    this.lie = 0;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      w = wind(e, s),
      mv = e.st === 'idle' ? min(1, (e.mv || 0) / 2) : 0,
      st = t * 9,
      go = e.st === 'act' || (e.st === 'rec' && e.t < 0.3);
    // it walks the way you would walk a pair of scissors along a table
    this.op = damp(this.op, go ? 0.02 : hot(e) ? 0.24 + 0.5 * w : lo > 0.4 ? 1.1 : 0.2 + 0.16 * mv * sin(st) + 0.03 * sin(t * 2), go ? 60 : 16, dt); // prettier-ignore
    this.bl[0].rotation.z = this.op;
    this.bl[1].rotation.z = -this.op;
    this.lie = damp(this.lie, go ? 1.35 : hot(e) ? 0.55 * w : lo * 1.35, go ? 40 : 11, dt);
    this.bd.rotation.set(this.lie, 0.24 * mv * sin(st), 0.13 * mv * cos(st) + 0.03 * sin(t * 1.7));
    this.bd.position.set(0, 1.0 - 0.36 * (this.lie / 1.35) + 0.12 * mv * abs(cos(st)), 0.6 * (this.lie / 1.35));
    this.ey.scale.y = t % 3.3 < 0.12 ? 0.1 : e.st === 'glint' ? 1.25 : 1;
    this.L(0, 1.9 - this.lie * 0.7, 0.3 + this.lie * 0.8, this.sword.position);
  }
}
// ================================================================ Nodder. It has seen you. It is just finishing something
class Nod extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.3;
    const pt = this.m(0xffb81f, { shade: 0xd0482a, rim: 0xfff4a0, gloss: 0.955 }),
      p2 = this.m(0xff7a2f, { shade: 0x9a2a4a }),
      sd = this.m(0x5a2440, { shade: 0x2a0f2c, rim: 0x9a5a5a }),
      gr = this.m(0x3fae5a, { shade: 0x14584a, rim: 0xc8ffb0, gloss: 0.95 });
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    const pet = (n, l, w, tw, z) => {
      const L = [];
      for (let i = 0; i < n; i++) {
        const g = ball(1, 9, 7).scale(w, l, 0.07);
        const p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const y = p.getY(j) / l;
          p.setX(j, p.getX(j) * (1 - 0.35 * max(0, y) ** 2));
          p.setZ(j, p.getZ(j) - 0.16 * y * y);
        }
        g.computeVertexNormals();
        L.push(g.translate(0, 0.62 + l * 0.7, z).rotateZ(((i + tw) / n) * TAU));
      }
      return merge(L);
    };
    this.pa = part(pet(13, 0.36, 0.155, 0, 0.02), pt, {});
    this.pb = part(pet(13, 0.33, 0.16, 0.5, -0.07), p2, {});
    this.hdm.add(this.pb, this.pa);
    this.hdm.add(part(ball(0.66, 28, 18).scale(1, 1, 0.42), sd, {}));
    // seeds, in the order that seeds go
    const L = [];
    for (let i = 5; i < 70; i++) {
      const a = i * 2.39996,
        r = 0.073 * Math.sqrt(i);
      if (r > 0.6) break;
      if (abs(r * sin(a)) < 0.36 && r * cos(a) > -0.1 && r * cos(a) < 0.28) continue; // not over his eyes
      L.push(ball(0.045, 6, 5).translate(sin(a) * r, cos(a) * r, 0.28 * Math.sqrt(max(0, 1 - (r / 0.66) ** 2)) + 0.02));
    }
    this.hdm.add(part(merge(L), this.m(0xffd98a, { shade: 0xb5602b }), { out: false, sh: false }));
    this.ey = eyes(this, this.hdm, 0.2, 0.1, 0.24, 0.175, { lid: [0x5a2440, 0x2a0f2c] });
    this.st = this.strands(1, 18, 11, gr);
    this.lf = [-1, 1].map((k) => {
      const g = ball(1, 14, 8).scale(0.3, 0.06, 0.66),
        p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const z = p.getZ(j) / 0.66;
        p.setX(j, p.getX(j) * (1 - 0.6 * max(0, z) ** 2));
        p.setY(j, p.getY(j) - z * z * 0.12 + abs(p.getX(j)) * 0.3);
      }
      g.computeVertexNormals();
      const b = part(g.translate(0, 0, 0.6), gr, {});
      this.w.add(b);
      b.k = k;
      return b;
    });
    // it brought its own ground
    this.add(ball(0.72, 22, 12).scale(1, 0.42, 1), this.m(0x7a3a4a, { shade: 0x3a1638, rim: 0xc08a7a }), { p: [0, 0.06, 0] });
    this.rt = this.strands(7, 14, 6, this.m(0xc88a6a, { shade: 0x6a2f4a }));
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.hl = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      w = wind(e, s),
      act = e.st === 'act' || (e.st === 'rec' && e.t < 0.25);
    this.L(0, 0.2, 0, A);
    this.L(0.05 * sin(t * 1.4), 1.15 - lo * 0.4, -0.22 - 0.35 * w, B);
    this.L(0.1 * sin(t * 1.1), 2.0 - lo * 0.95 + (act ? -0.35 : 0.12 * w), act ? 0.85 : 0.12 - 0.25 * w + lo * 0.5, F);
    const q = follow(this.hl, F.x, F.y, F.z, act ? 34 : 11, dt);
    E.lerpVectors(B, q, 0.7);
    E.y = max(E.y, q.y + 0.15 - lo * 0.2);
    limb(this.st, 0, A, B, E, q, 0.17, 0.12, { curl: 0 });
    this.st.done();
    this.hdm.position.copy(q);
    this.L(0, 0, 0.16, N).sub(this.L(0, 0, 0, D));
    this.hdm.position.add(N);
    this.hdm.rotation.set(act ? 0.42 : -0.24 * w + 0.06 * sin(t * 1.3) + lo * 0.7, this.a, 0.05 * sin(t * 0.9), 'YXZ');
    this.pa.rotation.z = 0.05 * sin(t * 0.8);
    this.pb.rotation.z = -0.05 * sin(t * 0.8);
    this.pa.scale.setScalar(1 + 0.14 * w + (act ? 0.1 : 0));
    blink(this, this.ey, e, dt, -0.25 + 0.15 * sin(t * 0.7));
    this.lf.forEach((b) => {
      this.L(0, 0.85 - lo * 0.3, -0.12, b.position);
      b.rotation.set(-0.35 + 0.1 * sin(t * 1.5 + b.k) + lo * 0.7 - 0.5 * w, this.a + b.k * (1.35 - 0.4 * w), 0, 'YXZ');
    });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      this.L(sin(a) * 0.4, 0.16, cos(a) * 0.4, A);
      this.L(sin(a) * 0.72, 0.24, cos(a) * 0.72, B);
      this.L(sin(a) * 0.95, 0.05, cos(a) * 0.95, F);
      this.L(sin(a + 1.4) * 3, 0.05, cos(a + 1.4) * 3, N)
        .sub(F)
        .normalize();
      limb(this.rt, i, A, B, B, F, 0.09, 0.03, { n: N, curl: 0.09 + 0.01 * sin(t + i), w: 4.4, k: 0.66 });
    }
    this.rt.done();
    this.sword.position.copy(this.hdm.position);
  }
}
// ================================================================ Plumb. It hangs from something. Nobody has been up to see what
class Plumb extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const br = this.m(0x8a6cf0, { shade: 0x3a2090, rim: 0xe4d8ff, gloss: 0.92 }),
      go = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.92 });
    this.bd = new THREE.Group();
    this.w.add(this.bd);
    this.bd.add(part(lathe([[0, 0], [0.1, 0.18], [0.42, 0.72], [0.52, 0.98], [0.5, 1.12], [0.34, 1.22], [0, 1.24]], 26), br, {})); // prettier-ignore
    this.bd.add(part(merge([new THREE.TorusGeometry(0.51, 0.055, 7, 28).rotateX(PI / 2).translate(0, 1.0, 0), cyl(0.13, 0.2, 0.22, 14, 0, 1.32, 0), new THREE.TorusGeometry(0.11, 0.04, 6, 14).translate(0, 1.5, 0), new THREE.ConeGeometry(0.075, 0.26, 10).rotateX(PI).translate(0, 0.08, 0)]), go, {})); // prettier-ignore
    this.ey = eyes(this, this.bd, 0.19, 0.86, 0.4, 0.15, { lid: [0x8a6cf0, 0x3a2090] });
    this.st = this.strands(1, 10, 5, this.m(0xff5a4a, { shade: 0x8f1450 }));
    // the ones that come down
    this.dr = Array.from({ length: 5 }, () => {
      const b = part(
        lathe(
          [
            [0, 0],
            [0.16, 0.34],
            [0.2, 0.5],
            [0.12, 0.6],
            [0, 0.62],
          ],
          14,
        ),
        br,
        {},
      );
      b.visible = false;
      this.w.add(b);
      return b;
    });
    this.d = [];
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.hl = tipLag();
  }
  body(e, dt, dead) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      w = wind(e, s),
      y = 1.0 - lo * 0.85 + 0.12 * sin(t * 1.9) + 0.5 * w + (e.st === 'act' ? -0.5 : 0);
    F.set(e.x, this.py + max(0.05, y), e.z);
    const q = follow(this.hl, F.x, F.y, F.z, 13, dt);
    this.bd.position.copy(q);
    // it swings from a long way up
    const up = A.set(e.x + 0.4 * sin(t * 0.9) + (q.x - e.x) * -2, 11, e.z + 0.2 * cos(t * 0.7) + (q.z - e.z) * -2);
    this.bd.rotation.set(this.lean.z * 1.4 + (e.st === 'stag' ? 0.5 * sin(t * 20) : 0) + lo * 0.9, this.a + 0.25 * sin(t * 1.3), -this.lean.x * 1.4, 'YXZ'); // prettier-ignore
    blink(this, this.ey, e, dt);
    this.bd.updateMatrixWorld();
    this.bd.localToWorld(B.set(0, 1.55, 0));
    this.st.mesh.visible = !dead;
    this.st.bez(0, B, E.lerpVectors(B, up, 0.35), D.lerpVectors(B, up, 0.7), up, 0.03, 0.03);
    this.st.done();
    this.L(0, 0.4, 0.4, this.sword.position);
    this.dr.forEach((b, i) => {
      const k = this.d[i];
      b.visible = !!k;
      if (!k) return;
      k.t += dt;
      const u = clamp(k.t / k.T, 0, 1);
      b.position.set(k.x, 7 * (1 - u ** 3), k.z);
      if (k.t > k.T + 0.35) this.d[i] = null;
    });
  }
  // called when a mark goes down: something is on its way
  drop(x, z, T) {
    const i = [0, 1, 2, 3, 4].find((j) => !this.d[j]);
    if (i != null) this.d[i] = { x, z, T, t: 0 };
  }
}
// ================================================================ Rough Draft. A circle, a square and three lines, for now
class Draft extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.05;
    const ln = this.m(0x2f5fe0, { glow: 1 }),
      rd = this.m(0xff3f5f, { glow: 1 }),
      pa = this.m(0xffffff, { shade: 0x8fb0ff, rim: 0xffffff, gloss: 0.98 });
    this.ln = ln;
    this.sk = new THREE.Group(); // the lines
    this.fl = new THREE.Group(); // the rest of it
    this.g.add(this.sk, this.fl);
    const loop = (r, w = 0.026) => new THREE.TorusGeometry(r, w, 5, 34);
    // the head, gone round three times, never quite the same
    this.hd0 = new THREE.Group();
    this.sk.add(this.hd0);
    this.hd0.add(part(merge([loop(0.4), loop(0.43).scale(1.02, 0.94, 1).rotateZ(0.4), loop(0.385).scale(0.95, 1.05, 1).rotateY(0.5), loop(0.4).rotateY(1.5), loop(0.4).rotateX(1.5)]), ln, { out: false, sh: false })); // prettier-ignore
    this.hd0.add(
      part(merge([box(0.95, 0.018, 0.018), box(0.018, 0.95, 0.018)]).translate(0, 0, 0.4), rd, { out: false, sh: false }),
    );
    // a body. It is a box. All bodies start as a box
    const edges = (x, y, z, w = 0.028) => {
      const L = [];
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          L.push(box(x * 2.24, w, w, 0.03 * a, y * a, z * b));
          L.push(box(w, y * 2.24, w, x * a, 0.03 * b, z * b));
          L.push(box(w, w, z * 2.24, x * a, y * b, 0.03 * a));
        }
      return merge(L);
    };
    this.bx = new THREE.Group();
    this.sk.add(this.bx);
    this.bx.add(part(edges(0.36, 0.42, 0.26), ln, { out: false, sh: false }));
    this.bx.add(part(merge([box(0.02, 1.7, 0.02), box(0.62, 0.02, 0.02, 0, 0.12, 0.3)]), rd, { out: false, sh: false }));
    this.bs = part(box(0.72, 0.84, 0.52), pa, {});
    this.hs = part(ball(0.4, 22, 16), pa, {});
    this.fl.add(this.bs, this.hs);
    const ht = [];
    for (let i = 0; i < 7; i++)
      ht.push(
        box(0.022, 0.5, 0.012)
          .rotateZ(-0.7)
          .translate(0.02 + i * 0.05, -0.1 + i * 0.03, 0.265),
      );
    this.bs.add(part(merge(ht), ln, { out: false, sh: false }));
    this.ey = eyes(this, this.hs, 0.14, 0.04, 0.33, 0.1, { c: 0x2f5fe0 });
    this.e0 = part(merge([-1, 1].map((k) => new THREE.TorusGeometry(0.09, 0.022, 5, 16).translate(0.14 * k, 0.04, 0.4))), ln, { out: false, sh: false }); // prettier-ignore
    this.hd0.add(this.e0);
    this.lg = this.strands(5, 12, 5, ln, { out: false, sh: false });
    this.ft = new Feet(legsOff(3, 0.6, 0), { step: 0.55, T: 0.1, lift: 0.28, max: 1 });
    // it borrowed the pencil
    this.sword = new THREE.Group();
    this.sword.add(part(cyl(0.085, 0.085, 1.35, 6, 0, 0.55, 0), this.m(0xffc93d, { shade: 0xc0622a }), {}));
    this.sword.add(part(new THREE.ConeGeometry(0.085, 0.26, 6).translate(0, 1.35, 0), this.m(0xffe2b8, { shade: 0xd98a5a }), {}));
    this.sword.add(part(new THREE.ConeGeometry(0.035, 0.11, 6).translate(0, 1.45, 0), this.m(DARK, { glow: 1 }), { sh: false }));
    this.sword.add(part(cyl(0.09, 0.09, 0.16, 8, 0, -0.18, 0), this.m(0xff7f9a), {}));
    this.w.add(this.sword);
    this.k = 0;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      there = !['idle', 'pre', 'roar'].includes(e.st),
      w = wind(e, e.atk && e.atk.s),
      // drawn again twelve times a second, like anything that is only drawn
      j = Math.floor(t * 9),
      jx = 0.022 * sin(j * 7.1),
      jy = 0.022 * sin(j * 4.7),
      y = 0.98 - lo * 0.4 + 0.05 * sin(t * 3);
    this.k = damp(this.k, there ? 1 : 0, there ? 40 : 12, dt);
    this.fl.visible = this.k > 0.06;
    this.fl.scale.setScalar(max(0.02, ease(this.k)));
    this.fl.position.y = (1 - ease(this.k)) * 1.0;
    this.bx.position.set(jx, y + jy, 0);
    this.bx.rotation.set(-0.2 * w + (e.st === 'act' ? 0.35 : 0) + lo * 0.3, 0.05 * sin(j * 3), 0.05 * sin(j * 5) + lo * 0.4);
    this.hd0.position.set(
      -jx + 0.05 * sin(t * 2),
      y + 0.82 - lo * 0.1 + jy,
      0.03 + (e.st === 'act' ? 0.25 : -0.12 * w) + lo * 0.2,
    );
    this.hd0.rotation.set(0.1 * sin(j * 2), 0.1 * sin(j), 0.2 * sin(j * 1.7));
    this.e0.visible = !this.fl.visible;
    this.bs.position.copy(this.bx.position);
    this.bs.rotation.copy(this.bx.rotation);
    this.hs.position.copy(this.hd0.position);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.4, y - 0.4, oz * 0.3, A);
      this.L(ox * 1.1 + jx * 2, y - 0.28, oz * 1.1, B);
      F.copy(f.p);
      F.y += this.py + 0.03;
      limb(this.lg, i, A, B, B, F, 0.045, 0.03, { curl: 0 });
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.L(0.36, y + 0.25, 0, A);
    this.L(0.75, y + 0.32, 0.05 + jx * 3, B);
    limb(this.lg, 3, A, B, B, this.sword.position, 0.045, 0.035, { curl: 0 });
    this.L(-0.36, y + 0.25, 0, A);
    this.L(-0.72, y + 0.05 + jy * 3, 0.1, B);
    this.L(-0.6, y - 0.25, 0.42 + 0.05 * sin(t * 2), F);
    N.set(0, 1, 0);
    limb(this.lg, 4, A, B, B, F, 0.045, 0.03, { n: N, curl: 0.1, w: 5, k: 0.7 });
    this.lg.done();
  }
}
// ================================================================ Hinge. A door that has been waiting for somebody to be going anywhere
class Hinge extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.3;
    const fr = this.m(0xfff4e0, { shade: 0xc99ab8, rim: 0xffffff }),
      dr = this.m(0x2fa8b8, { shade: 0x13507a, rim: 0xc8fff8, gloss: 0.955 }),
      d2 = this.m(0x1b7a94, { shade: 0x0d3a5c }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.92 }),
      dk = this.m(DARK, { glow: 1 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.bd.add(part(merge([box(0.16, 2.1, 0.24, -0.68, 1.05, 0), box(0.16, 2.1, 0.24, 0.68, 1.05, 0), box(1.66, 0.2, 0.3, 0, 2.18, 0), box(1.5, 0.12, 0.36, 0, 0.0, 0)]), fr, {})); // prettier-ignore
    this.bd.add(part(new THREE.CircleGeometry(0.62, 20, 0, PI).scale(1, 0.55, 1), d2, { p: [0, 2.28, 0.0], sh: false }));
    this.bd.add(part(new THREE.TorusGeometry(0.62, 0.075, 7, 22, PI).scale(1, 0.55, 1), fr, { p: [0, 2.27, 0] }));
    // nobody has ever seen what is behind it
    this.bd.add(part(box(1.2, 2.0, 0.04, 0, 1.04, -0.07), dk, { sh: false, out: false }));
    this.lk = [-1, 1].map((k) => {
      const e = part(ball(0.055, 8, 6), this.m(0xffe45c, { glow: 1 }), { p: [0.13 * k, 1.35, 0.0], sh: false, out: false });
      this.bd.add(e);
      return e;
    });
    this.dr = new THREE.Group();
    this.dr.position.set(-0.6, 0.06, 0.1);
    this.bd.add(this.dr);
    const D0 = (g, m, o = {}) => this.dr.add(part(g.translate(0.6, 0, 0), m, o));
    D0(box(1.18, 1.98, 0.12, 0, 1.0, 0), dr);
    D0(merge([box(0.4, 0.5, 0.05, -0.27, 0.42, 0.06), box(0.4, 0.5, 0.05, 0.27, 0.42, 0.06)]), d2, { sh: false });
    // two panes to look out of, and a letterbox to say it with
    this.ey = [-1, 1].map((k) => {
      const q = new THREE.Group();
      q.position.set(0.6 + 0.27 * k, 1.5, 0.07);
      q.add(part(box(0.4, 0.4, 0.05), this.m(0xfff6e2, { glow: 0.7 }), { sh: false }));
      q.p = part(ball(0.095, 10, 8), dk, { p: [0, 0, 0.03], s: [1, 1.2, 0.4], sh: false, out: false });
      q.add(q.p);
      q.l = part(box(0.42, 0.2, 0.05, 0, 0.0, 0), dr, { p: [0, 0.2, 0.035], sh: false });
      q.add(q.l);
      this.dr.add(q);
      return q;
    });
    D0(merge([box(0.52, 0.17, 0.05, 0, 0.98, 0.07)]), br, { sh: false });
    this.mo = part(box(0.4, 0.07, 0.03), dk, { p: [0.6, 0.98, 0.1], sh: false, out: false });
    this.dr.add(this.mo);
    D0(ball(0.085, 12, 9).translate(0.47, 1.02, 0.14), br);
    this.bd.add(part(merge([0.4, 1.75].map((y) => cyl(0.06, 0.06, 0.3, 9, -0.64, y, 0.16))), br, { sh: false }));
    this.lg = this.strands(4, 12, 8, this.m(0xe8c0a8, { shade: 0x9a4a6a, rim: 0xffffff }));
    this.ft = new Feet([[-0.68, 0.34], [0.68, 0.34], [-0.68, -0.34], [0.68, -0.34]], { step: 0.5, T: 0.14, lift: 0.24, max: 2 }); // prettier-ignore
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.op = 0.05;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      w = wind(e, s),
      act = e.st === 'act' || (e.st === 'rec' && e.t < 0.45),
      want = lo > 0.4 ? 2.4 : act ? -2.75 : hot(e) ? 0.0 : -0.1 - 0.08 * max(0, sin(t * 0.9)); // a crack, to look through
    this.op = damp(this.op, want, act ? 32 : 9, dt);
    this.dr.rotation.y = this.op;
    const wk = e.st === 'idle' ? min(1, (e.mv || 0) / 2) : 0;
    this.bd.position.y = 0.42 - lo * 0.2 + 0.05 * wk * abs(sin(t * 8));
    this.bd.rotation.set((act ? 0.16 : -0.16 * w) + lo * -0.3, 0, 0.09 * wk * sin(t * 8) + lo * 0.14);
    this.ey.forEach((q) => {
      q.l.position.y = damp(q.l.position.y, t % 3.9 < 0.12 ? 0.02 : hot(e) ? 0.09 : 0.19, 24, dt);
      q.p.position.x = 0.05 * sin(t * 0.8);
    });
    this.mo.scale.y = hot(e) ? 1.6 : 1;
    this.lk.forEach((q) => (q.scale.y = t % 2.9 < 0.15 ? 0.1 : 1));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.9, 0.5 - lo * 0.2, oz * 0.2, A);
      this.L(ox * 1.05, 0.42, oz * 0.9, B);
      F.copy(f.p);
      F.y += this.py + 0.07;
      this.L(ox * 0.9, 0.0, oz * 9, N)
        .sub(F)
        .setY(0.3)
        .normalize();
      limb(this.lg, i, A, B, B, F, 0.13, 0.065, { n: N, curl: 0.08, w: 4, k: 0.74 });
    });
    this.lg.done();
    this.L(0.3, 1.6, 0.3, this.sword.position);
  }
}
Object.assign(RIGS, {
  top: (s) => new Top(s),
  tock: (s) => new Tock(s),
  daub: (s) => new Daub(s),
  pod: (s) => new Pod(s),
  pip: (s) => new Pip(s),
  snip: (s) => new Snip(s),
  nod: (s) => new Nod(s),
  plumb: (s) => new Plumb(s),
  draft: (s) => new Draft(s),
  hinge: (s) => new Hinge(s),
});
Object.assign(INKCOL, { top: 0xff4f7a, tock: 0x16a08c, daub: 0xe8774c, pod: 0x5fc24a, pip: 0xb8f05a, snip: 0xff5a2f, nod: 0xffb81f, plumb: 0x8a6cf0, draft: 0x2f5fe0, hinge: 0x2fa8b8 }); // prettier-ignore
