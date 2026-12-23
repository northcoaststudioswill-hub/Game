// Bodies for the rooms that are not just waves, the new strangers, and whoever lives under the bottom step.
// Same rules as rigs.js: tentacle, shell, straw, string. Added to RIGS and INKCOL so anything that draws a body can draw these.
import * as THREE from 'three';
import { C, V, ink, part, Feet, clamp, lerp, damp, TAU, lathe, ball, merge } from './gfx.js';
import { RIGS, INKCOL, Rig, Foe, legsOff, tipLag, follow } from './rigs.js';
const { sin, cos, PI, abs, max, min, hypot } = Math;
const A = V(),
  B = V(),
  D = V(),
  E = V(),
  Q = new THREE.Quaternion();
const STRAW = 0xffe2a0,
  INKY = 0x1c1230;
// ------------------------------------------------------------ hats and sandals, the two things people leave behind
const HATP = [
  [0, 0.78],
  [0.1, 0.7],
  [0.34, 0.42],
  [0.72, 0.16],
  [1.1, 0],
  [1.12, -0.05],
  [0.98, -0.04],
  [0.5, 0.06],
  [0, 0.12],
];
const hatGeo = (r, h = 1) =>
  lathe(
    HATP.map(([x, y]) => [x * r, y * r * h]),
    18,
  );
// a hat with a band, and two printed rings so it reads as woven straw from above
function hat(rig, r, band, to, o = {}) {
  const g = new THREE.Group(),
    st = o.m || rig.m(o.c ?? STRAW, { shade: o.sh ?? 0xc9772f, rim: 0xffffff, gloss: 0.985 }),
    bm = rig.m(band, { shade: C(band).multiply(C(0x8a5a92)) });
  g.add(part(hatGeo(r, o.h), st, {}));
  const h = o.h || 1,
    at = (q, y, flat) => (flat && q.rotateX(PI / 2), q.translate(0, y, 0)),
    B0 = [at(new THREE.CylinderGeometry(0.3 * r, 0.47 * r, 0.16 * r, 16, 1, true), 0.41 * r * h)];
  for (const k of [0.68, 0.9])
    B0.push(at(new THREE.TorusGeometry(k * r, 0.016 * r, 4, 22), (0.2 - (k - 0.68) * 0.62) * r * h + 0.02, 1));
  // the brim is bound in the same cloth, so a stack of them still reads as nine from above
  if (o.bound) B0.push(at(new THREE.TorusGeometry(1.05 * r, 0.062 * r, 6, 26), 0.02, 1));
  g.add(part(merge(B0), bm, { out: false, sh: false }));
  (to || rig.g).add(g);
  return g;
}
function sandal(m, strap, s = 1) {
  const g = new THREE.Group(),
    sole = new THREE.CapsuleGeometry(0.13, 0.24, 4, 10);
  sole.rotateX(PI / 2);
  sole.scale(1, 0.34, 1);
  g.add(part(sole, m, { p: [0, 0.05, 0] }));
  const S = [-1, 1].map((k) =>
    new THREE.CapsuleGeometry(0.03, 0.16, 3, 6)
      .rotateX(PI / 2 - 0.4)
      .rotateY(0.6 * k)
      .translate(0.055 * k, 0.12, 0.05),
  );
  g.add(part(merge(S), strap, { out: false, sh: false }));
  g.scale.setScalar(s);
  return g;
}

// ------------------------------------------------------------ a hat, a scarf, a pair of sandals, and nothing in between
class HatOnly extends Foe {
  constructor(s, o = {}) {
    super(s);
    this.R = 0.9;
    this.o = o;
    const band = o.band ?? [0x23c7c0, 0xff7fb4, 0x7b5cff, 0xff5a3c][(Math.random() * 4) | 0],
      cloth = this.m(o.cloth ?? band, { shade: C(o.cloth ?? band).multiply(C(0x7a5a9a)) });
    this.ht = new THREE.Group();
    this.g.add(this.ht);
    hat(this, o.size || 0.86, band, this.ht);
    this.nk = this.add(new THREE.TorusGeometry(0.2, 0.085, 8, 18), cloth, { p: [0, 1.22, 0], r: [PI / 2, 0, 0] });
    this.sc = this.strands(3, 9, 5, cloth);
    this.lg = [tipLag(), tipLag(), tipLag()];
    const sm = this.m(0xd9925a, { shade: 0x8a4a4a }),
      st = this.m(band);
    this.sn = [0, 1].map(() => {
      const q = sandal(sm, st, 1.15);
      this.w.add(q);
      return q;
    });
    this.ft = new Feet([[-0.2, 0.05], [0.2, 0.05]], { step: 0.55, T: 0.12, lift: 0.3, max: 1 }); // prettier-ignore
    this.sword = this.blade(o.blade || 1.45, 0.12, 0.14, 0xfffaf0);
    if (o.bare) this.sword.visible = false;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      wd = e.st === 'pre' || e.st === 'glint',
      y = 1.58 - lo * 0.62 + 0.05 * sin(t * 2.1);
    this.ht.position.set(0, y, 0.04);
    this.ht.rotation.set(
      (wd ? -0.32 : e.st === 'act' ? 0.35 : 0.1) + lo * 0.25,
      0,
      0.07 * sin(t * 1.3) + (this.o.cough ? 0.16 * max(0, sin(t * 11)) * (sin(t * 0.9) > 0.86 ? 1 : 0) : 0),
    );
    this.nk.position.y = y - 0.36;
    this.nk.scale.setScalar(1 + 0.05 * sin(t * 2.1));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      this.sn[i].position.set(f.p.x, f.p.y + this.py, f.p.z);
      this.sn[i].rotation.y = this.a + (i ? 0.14 : -0.14);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    // one end of the scarf holds the sword. The other two just hang
    this.L(0.16, y - 0.36, 0.08, A);
    this.L(0.62, y - 0.2, 0.1, B);
    if (this.o.bare) this.L(0.3, y - 0.95, 0.3, D);
    else D.copy(this.sword.position);
    this.sc.bez(0, A, B, E.lerpVectors(B, D, 0.6), D, 0.085, 0.05);
    for (let i = 1; i < 3; i++) {
      const k = i === 1 ? 1 : -1;
      this.L(0.08 * k, y - 0.38, -0.16, A);
      this.L((0.16 + 0.05 * sin(t * 3 + i)) * k, y - 0.98, -0.34 - 0.06 * sin(t * 2.3 + i * 2), D);
      const p = follow(this.lg[i], D.x, D.y, D.z, 9, dt);
      this.L(0.2 * k, y - 0.62, -0.38, B);
      this.sc.bez(i, A, B, E.lerpVectors(B, p, 0.5), p, 0.1, 0.12);
    }
    this.sc.done();
  }
}

// ------------------------------------------------------------ Nobody. A tower of the hats that came down, a bowl for a face
const BANDS = [0xff3b2f, 0x23c7c0, 0xff7fb4, 0xffc400, 0x7b5cff, 0x9be04a, 0xff5a3c, 0x3f7bff, 0xff3b2f];
class Nobody extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.35;
    this.fullness = 0;
    const N = 9;
    this.ht = BANDS.map((b, i) => {
      const u = i / (N - 1),
        g = hat(this, lerp(1.26, 0.58, Math.pow(u, 0.8)), b, this.w, {
          h: 0.92,
          bound: 1,
          c: [STRAW, 0xffd58a, 0xffecc0][i % 3],
        });
      return g;
    });
    this.lag = this.ht.map(() => tipLag());
    const dark = this.m(INKY, { shade: 0x0a0616, rim: 0xfff4dc, gloss: 0.96 });
    // what holds the hats together is mostly habit
    this.sp = this.strands(3, 14, 5, dark, { sh: false });
    // the bowl
    this.bw = new THREE.Group();
    this.w.add(this.bw);
    const rd = this.m(0xff3b2f, { shade: 0x9a1440, rim: 0xffd0b0, gloss: 0.93 }),
      inn = this.m(0x12081c, { glow: 1, rim: 0x12081c });
    this.bw.add(part(lathe([[0, 0], [0.24, 0], [0.26, 0.1], [0.56, 0.3], [0.7, 0.62], [0.72, 0.7], [0.64, 0.7]], 22), rd)); // prettier-ignore
    this.bw.add(part(lathe([[0, 0.12], [0.3, 0.2], [0.56, 0.44], [0.645, 0.69]], 22), this.m(0x3a0f2a, { side: THREE.DoubleSide, shade: 0x1c0a26, rim: 0x3a0f2a }), { out: false, sh: false })); // prettier-ignore
    this.bw.add(part(new THREE.CircleGeometry(0.42, 22), inn, { p: [0, 0.3, 0], r: [-PI / 2, 0, 0], out: false, sh: false }));
    this.soup = part(new THREE.CircleGeometry(0.6, 24), this.m(0xffc400, { glow: 1, rim: 0xfff4c0 }), {
      p: [0, 0.5, 0],
      r: [-PI / 2, 0, 0],
      out: false,
      sh: false,
    });
    this.soup.visible = false;
    this.bw.add(this.soup);
    // a chip out of the rim, mended with gold
    this.bw.add(
      part(new THREE.TorusGeometry(0.69, 0.035, 5, 8, 0.7), this.m(0xffc93d, { glow: 0.6 }), {
        p: [0, 0.68, 0],
        r: [PI / 2, 0, 0.4],
        out: false,
        sh: false,
      }),
    );
    this.bl = tipLag();
    // legs like a centipede that has been brought up properly
    this.lg = this.strands(10, 7, 5, dark);
    const off = [];
    for (let i = 0; i < 5; i++)
      for (const k of [-1, 1]) {
        const a = (i / 5) * TAU + 0.3;
        off.push([sin(a) * 1.0 + cos(a) * 0.16 * k, cos(a) * 0.86 - sin(a) * 0.16 * k]);
      }
    this.ft = new Feet(off, { step: 0.55, T: 0.11, lift: 0.26, max: 4 });
    const sm = this.m(0xd9925a, { shade: 0x8a4a4a });
    this.sn = off.map((_, i) => {
      const q = sandal(sm, this.m(BANDS[(i >> 1) + 1]), 1.12);
      this.w.add(q);
      return q;
    });
    // four arms, four of the swords that fell in
    this.ar = this.strands(4, 11, 6, dark);
    const K = [
      [2.2, 0.15, 0.16, 0xf6fbff],
      [2.0, 0.3, 0.03, 0xffc9a8],
      [2.5, 0.085, 0, 0xfff1d8],
      [1.7, 0.13, 0.3, 0xffd3ea],
    ];
    this.sw = K.map(([l, w, c, col]) => this.blade(l, w, c, col, { grip: 0.4 }));
    this.sword = this.sw[0];
    this.sl = this.sw.map(() => ({ p: null, q: new THREE.Quaternion() }));
  }
  full(k) {
    this.fullness = k;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      wd = e.st === 'pre' || e.st === 'glint',
      suck = s && s.suck && wd ? 1 : 0,
      knock = s && s.under ? (e.st === 'glint' ? 1 : e.st === 'act' || e.st === 'rec' ? -1 : 0) : 0,
      out = s && s.proj && (e.st === 'act' || e.st === 'rec'),
      sp = hypot(this.v.x, this.v.z);
    // it bows to whatever it is asking for
    this.bend = damp(
      this.bend || 0,
      lo ? 0.95 : suck ? 0.75 : wd ? -0.22 : e.st === 'act' ? 0.42 : 0.08 + min(0.25, sp * 0.05),
      lo ? 4 : 9,
      dt,
    );
    this.crouch = damp(this.crouch || 0, knock < 0 ? 0.55 : 0, 22, dt);
    const b = this.bend,
      H = 3.0 * (1 - 0.3 * lo) - this.crouch;
    const at = (u, o) => {
      const an = b * u * 1.1,
        w = 0.13 * sin(t * 1.5 - u * 2.6) * u + 0.05 * sin(t * 2.7 + u * 5);
      return this.L(w * 1.6, 0.78 + H * u * cos(an * 0.55), H * u * sin(an) * 0.62 + 0.1 * u, o);
    };
    this.ht.forEach((g, i) => {
      const u = i / 8.6;
      at(u, A);
      const p = follow(this.lag[i], A.x, A.y, A.z, 26 - i * 1.7, dt);
      // it takes its hat off to nobody in particular when it is hit
      const pop = e.flash > 0 ? 0.12 * (i % 3) : 0;
      g.position.set(p.x, p.y + pop, p.z);
      g.rotation.set(0, 0, 0);
      const ax = this.L(1, 0, 0, B)
        .sub(this.L(0, 0, 0, D))
        .normalize();
      g.quaternion.setFromAxisAngle(ax, b * u * 0.95 + 0.05 * sin(t * 1.9 + i));
      Q.setFromAxisAngle(E.set(0, 1, 0), this.a + i * 0.9 + (out ? t * 6 : 0));
      g.quaternion.multiply(Q);
      g.visible = !(out && i > 1 && i < 5);
    });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      this.sp.set(
        i,
        (u, o) => {
          at(u * 0.98, o);
          o.x += sin(a + u * 5 + t * 0.6) * 0.17;
          o.z += cos(a + u * 5 + t * 0.6) * 0.17;
          o.y += 0.1;
        },
        () => 0.06,
      );
    }
    this.sp.done();
    // the face goes ahead of the rest of it
    at(1.02, A);
    const fw = 0.42 + b * 0.5;
    this.L(0, 0, fw, B).sub(this.L(0, 0, 0, D));
    A.add(B);
    A.y += 0.34 - b * 0.5;
    if (e.st === 'kneel') {
      // held out, level, in both hands
      this.L(0, 1.35 + 0.05 * sin(t * 1.2), 2.05, B);
      A.lerp(B, lo);
    }
    const p = follow(this.bl, A.x, A.y, A.z, 13, dt);
    this.bw.position.copy(p);
    // tilt: 0 is a bowl on a table, 1.2 is a face
    this.face = damp(this.face ?? 1.15, lo ? 0.25 : suck ? 0.75 : 1.15 + 0.08 * sin(t * 1.1), 6, dt);
    if (this.fullness) this.face = 0.2;
    this.bw.rotation.set(this.face, this.a, 0.09 * sin(t * 0.8), 'YXZ');
    this.bw.scale.setScalar(1 + 0.08 * suck * sin(t * 18));
    this.soup.visible = this.fullness > 0;
    this.soup.position.y = 0.2 + 0.36 * this.fullness;
    this.soup.scale.setScalar(0.55 + 0.42 * this.fullness);
    // feet, in pairs
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.42, 0.95 - this.crouch * 0.5, oz * 0.42, A);
      this.L(ox * 1.18, 0.98 - this.crouch * 0.3, oz * 1.18, B);
      E.set(f.p.x, f.p.y + 0.14 + this.py, f.p.z);
      this.lg.leg(i, A, B, E, 0.075, 0.05);
      this.sn[i].position.set(f.p.x, f.p.y + this.py, f.p.z);
      this.sn[i].rotation.y = this.a;
    });
    this.lg.done();
    // the arm that is doing it, and three that are waiting to be asked
    const down = lo > 0.5 && e.st === 'kneel';
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.sw.forEach((w, i) => {
      if (down) {
        // put down side by side, very neat
        this.L(-1.7 + i * 0.36, 0.09, 1.0, A);
        w.position.lerp(A, 1 - Math.exp(-6 * dt));
        Q.setFromEuler(new THREE.Euler(PI / 2, 0, -this.a, 'XYZ'));
        w.quaternion.slerp(Q, 1 - Math.exp(-6 * dt));
      } else if (i) {
        const k = i === 1 ? -1 : i === 2 ? 1 : -1,
          hi = i === 1 ? 1.5 : i === 2 ? 2.3 : 2.6,
          up = wd ? 0.35 : 0;
        this.L((1.25 + 0.1 * i) * k, hi + 0.08 * sin(t * 1.7 + i * 2) + up - lo * 1.2, 0.1 - 0.25 * (i - 1), A);
        const q = follow(this.sl[i], A.x, A.y, A.z, 9, dt);
        w.position.copy(q);
        w.rotation.set(0.5 + up, this.a, -k * (0.75 + 0.12 * sin(t * 1.3 + i) + lo * 0.9), 'YXZ');
      }
      const hands = down && (i === 1 || i === 2),
        h = down ? 0.5 : i ? (i === 1 ? 0.18 : i === 2 ? 0.46 : 0.56) : 0.3;
      at(h, A);
      if (hands) this.L(i === 1 ? -0.62 : 0.62, 1.75, 2.0, D);
      else if (down) this.L(i ? 1.2 : -1.2, 0.9 + 0.05 * sin(t + i), 0.7, D);
      else D.copy(w.position);
      B.lerpVectors(A, D, 0.5);
      B.y += 0.45;
      this.ar.bez(i, A, B, E.lerpVectors(B, D, 0.6), D, 0.11, 0.055);
    });
    this.ar.done();
  }
}

// ------------------------------------------------------------ the Second: a seahorse with very good manners
class Second extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const sk = this.m(0x7fe8c4, { shade: 0x2b7f9a, rim: 0xffffff, gloss: 0.955 }),
      rf = this.m(0xfff4e4, { shade: 0xc9a0d8 }),
      vi = this.m(0x6a3fd0, { shade: 0x2f1a7a });
    this.bd = this.strands(1, 16, 10, sk);
    this.fin = this.strands(5, 5, 4, vi);
    this.hdg = new THREE.Group();
    this.g.add(this.hdg);
    this.hdg.add(part(ball(0.3, 16, 12), sk, { s: [0.85, 1, 1.05] }));
    this.hdg.add(part(new THREE.CapsuleGeometry(0.085, 0.4, 4, 9), sk, { p: [0, -0.1, 0.42], r: [PI / 2 + 0.25, 0, 0] }));
    for (const k of [-1, 1]) {
      const e = part(ball(0.12, 10, 8), this.m(0xffffff), { p: [0.2 * k, 0.07, 0.12] });
      e.add(part(ball(0.055, 8, 6), this.m(INKY, { glow: 1 }), { p: [0.05 * k, 0, 0.075], out: false, sh: false }));
      this.hdg.add(e);
    }
    this.hdg.add(
      part(new THREE.TorusGeometry(0.15, 0.018, 6, 18), this.m(0xffc93d, { glow: 0.5 }), {
        p: [0.24, 0.07, 0.17],
        r: [0, 0.75, 0],
        out: false,
        sh: false,
      }),
    );
    for (let i = 0; i < 5; i++)
      this.hdg.add(
        part(new THREE.ConeGeometry(0.06, 0.36 - abs(i - 2) * 0.07, 5), vi, {
          p: [0, 0.3 - abs(i - 1.5) * 0.05, 0.14 - i * 0.12],
          r: [-0.25 - i * 0.28, 0, 0],
        }),
      );
    // the ruff
    const L = [];
    for (let i = 0; i < 12; i++) {
      const c = new THREE.ConeGeometry(0.12, 0.42, 4);
      c.scale(1, 1, 0.35);
      c.rotateZ(PI / 2);
      c.translate(-0.3, 0, 0);
      c.rotateY((i / 12) * TAU);
      L.push(c);
    }
    this.rf = this.add(merge(L), rf, {});
    this.sword = this.blade(1.75, 0.075, 0.02, 0xf6fbff);
    this.arm = this.strands(1, 8, 5, sk);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.5,
      bob = 0.08 * sin(t * 2.4),
      act = e.st === 'act' ? 0.35 : e.st === 'pre' || e.st === 'glint' ? -0.22 : 0;
    const P = (u, o) => {
      // up the tail, out at the chest, back at the neck
      if (u < 0.34) {
        const a = (1 - u / 0.34) * 5.4,
          r = 0.1 + 0.2 * (u / 0.34);
        return this.L(0, 0.42 + bob - cos(a) * r - r, -0.12 + sin(a) * r, o);
      }
      const v = (u - 0.34) / 0.66;
      return this.L(0, 0.32 + bob + v * (1.42 - lo), 0.34 * sin(v * PI) - 0.12 + act * v, o);
    };
    this.bd.set(
      0,
      (u, o) => P(u, o),
      (u) => (u < 0.34 ? lerp(0.05, 0.15, u / 0.34) : 0.15 + 0.17 * sin(clamp((u - 0.3) / 0.62, 0, 1) * PI)),
    );
    this.bd.done();
    for (let i = 0; i < 5; i++) {
      P(0.46 + i * 0.08, A);
      const f = 0.1 * sin(t * 16 + i);
      this.L(f, 0, -0.42 + 0.05 * abs(i - 2), B)
        .sub(this.L(0, 0, 0, D))
        .add(A);
      this.fin.bez(i, A, E.lerpVectors(A, B, 0.4), D.lerpVectors(A, B, 0.7), B, 0.14, 0.03);
    }
    this.fin.done();
    this.rf.position.set(0, 1.66 + bob - lo, act * 0.9);
    this.rf.rotation.y = 0.1 * sin(t);
    this.hdg.position.set(0, 1.96 + bob - lo, act + 0.02);
    this.hdg.rotation.set(0.08 * sin(t * 1.4) + this.low * 0.5, 0, 0);
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 22);
    P(0.78, A);
    this.L(0.6, 1.5 + bob, 0.05, B);
    this.arm.bez(0, A, B, E.lerpVectors(B, this.sword.position, 0.6), this.sword.position, 0.085, 0.045);
    this.arm.done();
  }
}

// ------------------------------------------------------------ the thief: small, and mostly bag
class Snatch extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.8;
    const sk = this.m(0xff8a3c, { shade: 0xa83a4a, rim: 0xfff0c0, gloss: 0.955 }),
      bg = this.m(0x3f7bff, { shade: 0x23308a, rim: 0xc8e0ff }),
      dk = this.m(INKY, { glow: 1 });
    this.bd = this.add(ball(0.4, 18, 14), sk, { p: [0, 0.72, 0.18], s: [1.05, 0.9, 1] });
    this.bd.add(
      part(new THREE.TorusGeometry(0.36, 0.1, 8, 20), dk, {
        p: [0, 0.09, 0.02],
        r: [PI / 2, 0, 0],
        s: [1.04, 1.02, 0.7],
        out: false,
        sh: false,
      }),
    );
    this.ey = [-1, 1].map((k) => {
      const e = part(ball(0.105, 12, 8), this.m(0xffffff, { glow: 0.7 }), { p: [0.15 * k, 0.1, 0.36], out: false });
      e.add(part(ball(0.05, 8, 6), dk, { p: [0.02, 0, 0.075], out: false, sh: false }));
      this.bd.add(e);
      return e;
    });
    this.bd.add(
      part(new THREE.TorusGeometry(0.14, 0.022, 6, 14, PI), dk, {
        p: [0, -0.08, 0.375],
        r: [0.15, 0, PI],
        out: false,
        sh: false,
      }),
    );
    this.bag = new THREE.Group();
    this.g.add(this.bag);
    this.bag.add(part(lathe([[0, -0.7], [0.55, -0.6], [0.82, -0.12], [0.7, 0.36], [0.34, 0.62], [0.2, 0.7], [0.32, 0.92], [0, 0.86]], 16), bg)); // prettier-ignore
    this.bag.add(
      part(new THREE.TorusGeometry(0.23, 0.05, 6, 14), this.m(0xffc93d), { p: [0, 0.68, 0], r: [PI / 2, 0, 0], sh: false }),
    );
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        y = -0.35 + ((i * 0.37) % 1) * 0.6;
      this.bag.add(
        part(new THREE.CircleGeometry(0.09, 10), this.m(0xffe45c, { glow: 1, side: THREE.DoubleSide }), {
          p: [sin(a) * 0.8, y, cos(a) * 0.8],
          r: [0, a, 0],
          out: false,
          sh: false,
        }),
      );
    }
    this.lg = this.strands(6, 7, 5, sk);
    this.ft = new Feet(legsOff(4, 0.5), { step: 0.42, T: 0.07, lift: 0.3, max: 2 });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      sp = hypot(this.v.x, this.v.z),
      puff = e.puff ? 1 : 0,
      hop = sp > 1 ? abs(sin(t * 15)) * 0.12 : 0,
      lo = this.low * 0.3;
    this.bd.position.y = 0.72 + hop - lo;
    this.bd.rotation.set(puff ? -0.5 + 0.12 * sin(t * 26) : 0.15, 0, 0);
    this.ey.forEach((q) => (q.scale.y = damp(q.scale.y, puff ? 0.25 : 1, 20, dt)));
    this.bag.position.set(0, 1.18 + hop * 1.6 - lo + (puff ? 0.04 * sin(t * 26) : 0), -0.62);
    this.bag.rotation.set(-0.35, 0, 0.12 * sin(t * (sp > 1 ? 15 : 2)));
    this.bag.scale.set(1, 1 - 0.1 * sin(t * (sp > 1 ? 30 : 4)) * 0.6, 1);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.5, 0.6 - lo, oz * 0.5 + 0.1, A);
      this.L(ox * 1.2, 0.62 - lo, oz * 1.2, B);
      E.copy(f.p).setY(f.p.y + this.py);
      this.lg.leg(i, A, B, E, 0.09, 0.045);
    });
    for (const k of [-1, 1]) {
      this.L(0.3 * k, 0.78 + hop - lo, 0.1, A);
      this.L(0.62 * k, 1.1 + hop, -0.1, B);
      this.L(0.22 * k, 1.75 + hop - lo, -0.5, E);
      this.lg.leg(k > 0 ? 4 : 5, A, B, E, 0.08, 0.06);
    }
    this.lg.done();
    this.L(0, 1.6, 0.3, this.sword.position);
  }
}

// ------------------------------------------------------------ Pell's post. Somebody has drawn a face on it
class Post extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.9;
    const wd = this.m(0xc98a52, { shade: 0x7a3f4a, rim: 0xffe2b0 }),
      rp = this.m(0xfff0c9, { shade: 0xc9a07a }),
      dk = this.m(INKY, { glow: 1 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.bd.add(part(new THREE.CylinderGeometry(0.27, 0.31, 2.1, 12), wd, { p: [0, 1.25, 0] }));
    this.bd.add(part(new THREE.CylinderGeometry(0.2, 0.27, 0.12, 12), wd, { p: [0, 2.36, 0] }));
    for (let i = 0; i < 6; i++)
      this.bd.add(
        part(new THREE.TorusGeometry(0.3, 0.055, 6, 16), rp, {
          p: [0, 0.66 + i * 0.1, 0],
          r: [PI / 2 + 0.06 * sin(i * 3), 0, 0],
          sh: false,
          out: i % 2 === 0,
        }),
      );
    // drawn by somebody with a brush and no hands
    for (const k of [-1, 1])
      this.bd.add(
        part(ball(k > 0 ? 0.075 : 0.055, 8, 6), dk, {
          p: [0.11 * k, 1.93 + 0.03 * k, 0.265],
          s: [1, 1.2, 0.3],
          out: false,
          sh: false,
        }),
      );
    this.bd.add(
      part(new THREE.TorusGeometry(0.1, 0.018, 5, 12, PI * 0.8), dk, {
        p: [0.015, 1.74, 0.28],
        r: [0, 0, PI * 1.15],
        out: false,
        sh: false,
      }),
    );
    this.arms = new THREE.Group();
    this.bd.add(this.arms);
    [
      [0.2, 1.5, 0.35],
      [-0.2, 1.22, -0.5],
      [0.2, 1.02, 2.2],
    ].forEach(([, y, a]) => {
      const q = new THREE.Group();
      q.position.y = y;
      q.rotation.y = a;
      q.add(part(new THREE.CylinderGeometry(0.075, 0.1, 1.25, 8), wd, { p: [0, 0, 0.7], r: [PI / 2 - 0.12, 0, 0] }));
      this.arms.add(q);
    });
    this.foot = part(ball(0.38, 14, 8), this.m(0x5fae3c, { shade: 0x1f5a3a }), { p: [0, 0.16, 0], s: [1.2, 0.5, 1.2] });
    this.g.add(this.foot);
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      disc = s && s.shape && s.shape.t === 'disc',
      sp = hypot(this.v.x, this.v.z),
      tw = e.st === 'pre' ? -1.6 * clamp(e.t / 0.5, 0, 1) : e.st === 'glint' ? -1.75 : 0;
    this.spin =
      e.st === 'act' || (e.st === 'rec' && e.t < 0.35 && disc)
        ? (this.spin || 0) + dt * 26
        : damp(this.spin || 0, Math.round((this.spin || 0) / TAU) * TAU, 7, dt);
    this.arms.rotation.y = tw + this.spin;
    const hop = sp > 0.4 ? abs(sin(t * 7)) : 0;
    this.bd.position.y = hop * 0.35;
    this.foot.position.y = 0.16 + hop * 0.3;
    this.bd.rotation.set(0.1 * sin(t * 1.3) + this.low * 0.5, 0, 0.12 * sin(t * 7) * (sp > 0.4 ? 1 : 0.2) + this.sq * 0.8);
    this.L(0, 2.6, 0.2, this.sword.position);
  }
}

// ------------------------------------------------------------ somebody small, with most of an egg still on
export class Chick extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.5;
    const col = this.m(0xff7a4a, { shade: 0xb0285a, rim: 0xffe0a0, gloss: 0.96 }),
      sh = this.m(0xfffaf0, { shade: 0xc9b0e0, side: THREE.DoubleSide });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.bd.add(part(lathe([[0, -0.3], [0.22, -0.24], [0.33, 0], [0.26, 0.24], [0, 0.4]], 14), col)); // prettier-ignore
    const e = part(ball(0.19, 14, 10), this.m(0xffffff, { glow: 0.6 }), { p: [0, 0.06, 0.22], sh: false });
    this.pu = part(ball(0.1, 10, 8), this.m(INKY, { glow: 1 }), { p: [0, 0, 0.12], out: false, sh: false });
    e.add(this.pu);
    this.bd.add(e);
    this.cap = part(new THREE.SphereGeometry(0.34, 14, 7, 0, TAU, 0, PI * 0.46), sh, { p: [0, 0.14, -0.03] });
    this.bd.add(this.cap);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      this.cap.add(
        part(new THREE.ConeGeometry(0.08, 0.12, 3), sh, {
          p: [sin(a) * 0.335, 0.0, cos(a) * 0.335],
          r: [PI, a, 0],
          sh: false,
          out: false,
        }),
      );
    }
    this.lg = this.strands(2, 6, 4, this.m(0x7a1238));
    this.ft = new Feet([[-0.13, 0], [0.13, 0]], { step: 0.26, T: 0.07, lift: 0.16, max: 1 }); // prettier-ignore
    this.sword = new THREE.Group();
  }
  body(e, dt) {
    const t = this.t,
      sc = e.scared || 0;
    this.bd.position.y = 0.52 + 0.05 * abs(sin(t * 9)) * min(1, hypot(this.v.x, this.v.z)) + (e.hop || 0);
    this.bd.rotation.z = 0.12 * sin(t * 5);
    this.bd.rotation.x = e.shiny ? 0.25 : 0;
    this.pu.scale.setScalar(damp(this.pu.scale.x, e.shiny ? 1.5 : 1, 12, dt));
    this.cap.position.y = damp(this.cap.position.y, sc ? -0.12 : 0.14 + (e.hop || 0) * 0.6, 14, dt);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox] = this.ft.off[i];
      this.L(ox, 0.32, 0, A);
      this.L(ox * 1.5, 0.22, 0.1, B);
      this.lg.leg(i, A, B, f.p, 0.045, 0.025);
    });
    this.lg.done();
  }
}

// ------------------------------------------------------------ strangers
class Palm extends Rig {
  // the one from above Little Marrow, on its day off
  constructor(s) {
    super(s);
    const hm = this.m(0x3a2c8c, { shade: 0x160c48, rim: 0xff7fb4, gloss: 0.955 });
    this.bd = this.add(ball(1.0, 22, 14), hm, { p: [0, 0.8, 0], s: [1.18, 0.56, 1.0] });
    this.wr = this.strands(1, 10, 12, hm);
    this.fg = this.strands(5, 10, 8, hm);
    this.nl = [0, 1, 2, 3, 4].map(() => {
      const n = part(ball(0.13, 10, 7), this.m(0xff7fb4, { gloss: 0.9 }), { s: [1, 0.5, 1.1], out: false, sh: false });
      this.w.add(n);
      return n;
    });
    // loose ends, where the strings go
    this.st = this.strands(3, 8, 4, this.m(0xff7fb4, { glow: 0.6 }), { sh: false });
  }
  update(q, dt) {
    this.base(q.x, 0, q.z, q.a, dt, 0);
    const t = this.t;
    this.bd.position.y = 0.82 + 0.04 * sin(t * 1.3);
    this.wr.bez(
      0,
      this.L(0, 0.85, -0.5, A),
      this.L(0, 1.7, -1.7, B),
      this.L(0.4, 4, -2.4, D),
      this.L(0.9, 9, -3.4, E),
      0.62,
      0.5,
    );
    this.wr.done();
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2,
        th = i === 4;
      // drumming, one after the other, politely
      const tap = max(0, sin(t * 2.2 - i * 0.7)) ** 6 * 0.35 * (th ? 0 : 1);
      this.L(k * 0.8, 0.86, 0.55 - abs(k) * 0.2, A);
      this.L(k * 1.15, 1.25 + tap, 1.15 - abs(k) * 0.25, B);
      this.L(k * 1.45 + (th ? 0.5 : 0), 0.62 + tap, (th ? 0.7 : 1.75) - abs(k) * 0.3, D);
      this.L(k * 1.5 + (th ? 0.55 : 0), 0.18 + tap, (th ? 0.95 : 1.85) - abs(k) * 0.3, E);
      this.fg.bez(i, A, B, D, E, 0.3, 0.16);
      this.nl[i].position.copy(E).lerp(D, 0.2);
      this.nl[i].position.z += 0.1;
      this.nl[i].position.y += 0.07;
    }
    this.fg.done();
    for (let i = 0; i < 3; i++) {
      this.L((i - 1) * 1.1, 0.25, 1.75 - abs(i - 1) * 0.2, A);
      this.L((i - 1) * 1.3 + 0.3, 0.04, 2.2, B);
      this.L((i - 1) * 1.5 - 0.4 * sin(i * 3), 0.04, 2.5, D);
      this.L((i - 1) * 1.2 + 0.5, 0.04, 2.9 + 0.2 * i, E);
      this.st.bez(i, A, B, D, E, 0.022, 0.022);
    }
    this.st.done();
  }
}
class Baker extends Rig {
  constructor(s) {
    super(s);
    this.in = RIGS.clam(s);
    const wh = this.m(0xfffaf0, { shade: 0xc9b0e0 }),
      cr = this.m(0xe0913c, { shade: 0x8f3f2f, rim: 0xffe0a0 });
    this.ht = new THREE.Group();
    this.w.add(this.ht);
    this.ht.add(part(new THREE.CylinderGeometry(0.34, 0.3, 0.34, 14), wh, { p: [0, 0.12, 0] }));
    for (const [x, z, r] of [[0, 0, 0.3], [0.24, 0.05, 0.24], [-0.24, 0.02, 0.25], [0.05, 0.22, 0.22], [0, -0.22, 0.24]]) this.ht.add(part(ball(r, 12, 9), wh, { p: [x, 0.42, z], sh: false })); // prettier-ignore
    this.lf = new THREE.Group();
    this.w.add(this.lf);
    this.lf.add(part(new THREE.CapsuleGeometry(0.2, 0.8, 6, 12), cr, { r: [0, 0, PI / 2] }));
    for (let i = 0; i < 4; i++)
      this.lf.add(
        part(new THREE.CapsuleGeometry(0.03, 0.18, 3, 6), this.m(0xffe2a8), {
          p: [-0.33 + i * 0.22, 0.17, 0.06],
          r: [0.6, 0, 0.7],
          out: false,
          sh: false,
        }),
      );
    this.am = this.strands(2, 7, 5, this.m(0x7b5cff, { shade: 0x35208a }));
  }
  dispose() {
    super.dispose();
    this.in.dispose();
  }
  vis(v) {
    super.vis(v);
    this.in.vis(v);
  }
  update(q, dt, g) {
    this.in.update(q, dt, g);
    this.base(q.x, 0, q.z, q.a, dt, 0);
    const t = this.t,
      puff = 0.04 * sin(t * 5);
    this.L(0, 1.22 + puff, -0.12, this.ht.position);
    this.ht.rotation.set(-0.12, this.a, 0.12 * sin(t * 1.4), 'YXZ');
    this.L(0.35, 0.62 + puff * 0.6, 0.86, this.lf.position);
    this.lf.rotation.set(0, this.a, 0.12, 'YXZ');
    [-1, 1].forEach((k, i) => {
      this.L(0.62 * k, 0.5, 0.2, A);
      this.L(0.95 * k, 0.75, 0.6, B);
      this.L(0.35 + 0.4 * k, 0.56, 0.98, E);
      this.am.bez(i, A, B, D.lerpVectors(B, E, 0.6), E, 0.1, 0.07);
    });
    this.am.done();
  }
}
class Seller extends Rig {
  // a wide low person under a pole of sandals
  constructor(s) {
    super(s);
    const sk = this.m(0xb58cff, { shade: 0x4f2f9a, rim: 0xffffff, gloss: 0.955 }),
      wd = this.m(0xb8643e, { shade: 0x6a2f4a }),
      sm = this.m(0xd9925a, { shade: 0x8a4a4a });
    this.bd = this.add(ball(0.75, 20, 14), sk, { p: [0, 0.72, 0], s: [1.25, 0.62, 0.95] });
    this.ap = this.add(ball(0.6, 16, 10), this.m(0xfff4e4, { shade: 0xd8a8c0 }), {
      p: [0, 0.6, 0.3],
      s: [1.15, 0.6, 0.85],
      sh: false,
    });
    this.ey = [-1, 1].map((k) => {
      const e = part(ball(0.16, 12, 9), this.m(0xffffff), {});
      e.add(part(ball(0.075, 8, 6), this.m(INKY, { glow: 1 }), { p: [0.02 * k, -0.02, 0.11], out: false, sh: false }));
      this.w.add(e);
      return e;
    });
    this.sk = this.strands(8, 7, 6, sk);
    this.ft = new Feet([[-0.95, 0.3], [-1.05, -0.1], [-0.85, -0.5], [0.95, 0.3], [1.05, -0.1], [0.85, -0.5]], {}); // prettier-ignore
    this.pl = part(new THREE.CylinderGeometry(0.055, 0.055, 3.7, 8), wd, { r: [0, 0, PI / 2] });
    this.g.add(this.pl);
    this.pr = [];
    this.str = this.strands(6, 5, 4, this.m(0xfff0c9), { sh: false });
    const cs = [0xff3b2f, 0x23c7c0, 0xffc400, 0xff7fb4, 0x9be04a, 0x3f7bff];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(),
        m = this.m(cs[i]);
      for (const k of [-1, 1]) {
        const q = sandal(sm, m, 1.25);
        q.position.set(0.17 * k, 0, 0);
        q.rotation.x = PI / 2 - 0.12;
        q.rotation.z = 0.12 * k;
        g.add(q);
      }
      this.w.add(g);
      this.pr.push(g);
    }
  }
  update(q, dt) {
    this.base(q.x, 0, q.z, q.a, dt, 0);
    const t = this.t;
    this.bd.position.y = 0.74 + 0.03 * sin(t * 1.8);
    const py = 2.42 + 0.04 * sin(t * 1.8);
    this.pl.position.set(0, py, -0.12);
    this.pl.rotation.z = PI / 2 + 0.03 * sin(t * 1.1);
    this.ft.update(q.x, q.z, this.a, 0, 0, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.6, 0.62, oz * 0.6, A);
      this.L(ox * 1.05, 0.72, oz * 1.05, B);
      this.sk.leg(i, A, B, f.p, 0.12, 0.05);
    });
    [-1, 1].forEach((k, i) => {
      // two arms up to the pole, two eyes on stalks
      this.L(0.7 * k, 0.85, 0.05, A);
      this.L(1.25 * k, 1.5, 0.05, B);
      this.L(0.72 * k, py, -0.1, E);
      this.sk.leg(6 + i, A, B, E, 0.13, 0.09);
      this.L(0.26 * k, 1.42 + 0.03 * sin(t * 2 + i), 0.34, this.ey[i].position);
      this.ey[i].rotation.set(0.15, this.a + 0.35 * sin(t * 0.7), 0, 'YXZ');
    });
    this.sk.done();
    this.pr.forEach((g, i) => {
      const x = (i < 3 ? -1.62 + i * 0.44 : 0.74 + (i - 3) * 0.44) + 0,
        l = 0.62 + 0.16 * (i % 2),
        s = 0.06 * sin(t * 1.6 + i * 1.3);
      this.L(x, py, -0.12, A);
      this.L(x + s, py - l, -0.12, E);
      this.str.bez(i, A, B.lerpVectors(A, E, 0.33), D.lerpVectors(A, E, 0.66), E, 0.02, 0.02);
      g.position.copy(E);
      g.position.y -= 0.18;
      g.rotation.set(0, this.a, s * 2, 'YXZ');
    });
    this.str.done();
  }
}
const WAVE = PI + 0.87; // turned so the curl shows from where the camera sits
class Wave extends Rig {
  constructor(s) {
    super(s);
    const sh = new THREE.Shape();
    sh.moveTo(-1.1, 0);
    sh.bezierCurveTo(-0.8, 0.1, -0.75, 1.0, -0.1, 1.24);
    sh.bezierCurveTo(0.45, 1.42, 0.86, 1.1, 0.8, 0.78);
    sh.bezierCurveTo(0.76, 0.6, 0.5, 0.62, 0.48, 0.8);
    sh.bezierCurveTo(0.28, 0.92, 0.05, 0.6, 0.16, 0.36);
    sh.bezierCurveTo(0.25, 0.14, 0.6, 0.06, 1.0, 0);
    sh.lineTo(-1.1, 0);
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: 0.5,
      bevelEnabled: true,
      bevelSize: 0.13,
      bevelThickness: 0.16,
      bevelSegments: 4,
      curveSegments: 14,
    });
    g.translate(0, 0, -0.25);
    g.rotateY(WAVE);
    const wt = this.m(0x23b7c9, { shade: 0x1a5f9a, rim: 0xe0ffff, gloss: 0.93 }),
      fm = this.m(0xffffff, { shade: 0xa8d8f0 });
    this.bd = this.add(g, wt, {});
    const L = [];
    for (const [x, y, r] of [
      [-0.5, 0.92, 0.12],
      [-0.24, 1.16, 0.15],
      [0.06, 1.32, 0.18],
      [0.38, 1.33, 0.19],
      [0.68, 1.16, 0.19],
      [0.84, 0.9, 0.17],
      [0.72, 0.68, 0.13],
    ]) {
      // prettier-ignore
      for (const z of [-0.24, 0.05, 0.3]) {
        const b = ball(r * (z === 0.05 ? 1 : 0.8), 9, 7);
        b.translate(x + 0.05 * z, y + 0.04, z);
        L.push(b);
      }
    }
    const f = merge(L);
    f.rotateY(WAVE);
    this.fm = this.add(f, fm, { to: this.bd, sh: false });
    const eg = new THREE.Group();
    eg.rotation.y = WAVE;
    this.bd.add(eg);
    this.ey = [0, 1].map((i) => {
      const e = part(ball(0.13, 12, 9), this.m(0xffffff, { glow: 0.6 }), {
        p: [-0.24 + i * 0.3, 0.82 - i * 0.02, -0.44],
        sh: false,
      });
      e.add(part(ball(0.065, 8, 6), this.m(INKY, { glow: 1 }), { p: [0.03, 0, -0.09], out: false, sh: false }));
      eg.add(e);
      return e;
    });
  }
  update(q, dt) {
    this.base(q.x, 0, q.z, q.a, dt, 0);
    const t = this.t,
      w = 0.06 * sin(t * 2.6);
    this.bd.scale.set(1 - w * 0.6, 1 + w, 1 - w * 0.6);
    this.bd.rotation.z = 0.05 * sin(t * 1.9);
    this.bd.position.y = -0.04;
    this.fm.position.x = 0.03 * sin(t * 4);
    const bl = t % 3.1 < 0.12 ? 0.1 : 1;
    this.ey.forEach((e) => (e.scale.y = bl));
  }
}
class Snail extends Rig {
  constructor(s) {
    super(s);
    const sk = this.m(0xffb8a0, { shade: 0xa8486a, rim: 0xffffff, gloss: 0.95 }),
      sh = this.m(0x2fb8a8, { shade: 0x155a78, rim: 0xd8fff0, gloss: 0.96 }),
      li = this.m(0xfff4dc);
    this.sh = new THREE.Group();
    this.g.add(this.sh);
    // a shell coiled out of fewer and fewer beads
    let a = 0.4;
    for (let i = 0; i < 17; i++) {
      const r = 0.78 * Math.exp(-i * 0.115),
        b = 0.42 * Math.exp(-i * 0.1);
      this.sh.add(part(ball(b, 14, 10), sh, { p: [0.0 + i * 0.022, cos(a) * r, sin(a) * r], s: [1.1, 1, 1], sh: i < 9 }));
      if (i % 2 === 0 && i < 13) {
        // it keeps count on its own back
        this.sh.add(
          part(new THREE.CapsuleGeometry(0.028, b * 0.75, 3, 6), li, {
            p: [0.0 + i * 0.022 + b * 1.08, cos(a) * r, sin(a) * r],
            r: [a, 0, 0],
            out: false,
            sh: false,
          }),
        );
      }
      a += 0.62;
    }
    this.bd = this.strands(1, 14, 10, sk);
    this.sk = this.strands(2, 6, 6, sk);
    this.hd = part(ball(0.27, 14, 10), sk, {});
    this.w.add(this.hd);
    this.ey = [-1, 1].map(() => {
      const e = part(ball(0.13, 12, 9), this.m(0xffffff), {});
      e.add(part(ball(0.06, 8, 6), this.m(INKY, { glow: 1 }), { p: [0, 0, 0.09], out: false, sh: false }));
      this.w.add(e);
      return e;
    });
  }
  update(q, dt) {
    this.base(q.x, 0, q.z, q.a, dt, 0);
    const t = this.t,
      n = sin(t * 1.2);
    this.sh.position.set(0, 1.16 + 0.02 * n, -0.35);
    this.sh.rotation.x = 0.04 * n;
    this.bd.bez(
      0,
      this.L(0, 0.1, -1.7, A),
      this.L(0, 0.2, -0.4, B),
      this.L(0, 0.02, 0.7, D),
      this.L(0, 0.95 + 0.04 * n, 0.98, E),
      0.1,
      0.27,
      0.45,
    );
    this.hd.position.copy(E);
    this.bd.done();
    [-1, 1].forEach((k, i) => {
      // one eye up the stair, one eye down it
      this.L(0.1 * k, 1.05, 1.0, A);
      this.L(0.2 * k, 1.3, 1.05, B);
      this.L(0.27 * k + 0.05 * sin(t * 1.5 + i * 2), 1.62 + 0.05 * sin(t * 2 + i), 1.12, E);
      this.sk.bez(i, A, B, D.lerpVectors(B, E, 0.5), E, 0.075, 0.05);
      this.ey[i].position.copy(E);
      this.ey[i].rotation.set(i ? -0.5 : 0.35, this.a + 0.4 * sin(t * 0.8 + i * 3), 0, 'YXZ');
    });
    this.sk.done();
  }
}
// a hat on its way out, or on its way home. Gold all round, because it can be turned aside
export function thrownHat() {
  const g = new THREE.Group(),
    gold = ink(0xffc400, { glow: 0.7, rim: 0xffffff });
  g.add(part(hatGeo(0.46, 2), ink(0xffd23d, { glow: 0.8 }), { sh: false }));
  g.add(part(new THREE.TorusGeometry(0.5, 0.07, 6, 22).rotateX(PI / 2).scale(1, 2, 1), gold, { sh: false }));
  return g;
}
Object.assign(RIGS, {
  hat: (s) => new HatOnly(s),
  guest: (s) => new HatOnly(s, { size: 0.82 }),
  her: (s) => new HatOnly(s, { size: 0.95, band: 0xff3b2f, cloth: 0xff3b2f, bare: 1, cough: 1 }),
  // the other one. She has no scarf. It got as far as the water
  whistle: (s) => {
    const r = new HatOnly(s, { size: 0.9, band: 0x23c7c0, cloth: 0x23c7c0, bare: 1 }),
      m = r.m(0xeaf4f8, { shade: 0x8fa6c0, gloss: 0.94 });
    r.nk.visible = r.sc.mesh.visible = false;
    r.ht.add(part(new THREE.CylinderGeometry(0.05, 0.055, 0.34, 9), m, { p: [0.16, -0.42, 0.34], r: [0.3, 0, PI / 2 - 0.35] }));
    r.ht.add(part(new THREE.SphereGeometry(0.095, 10, 8), m, { p: [-0.02, -0.47, 0.34] }));
    return r;
  },
  nobody: (s) => new Nobody(s),
  second: (s) => new Second(s),
  snatch: (s) => new Snatch(s),
  post: (s) => new Post(s),
  chick: (s) => new Chick(s),
  hand: (s) => new Palm(s),
  baker: (s) => new Baker(s),
  seller: (s) => new Seller(s),
  wave: (s) => new Wave(s),
  snail: (s) => new Snail(s),
});
Object.assign(INKCOL, { hat: 0xffe2a0, guest: 0xffe2a0, her: 0xff3b2f, whistle: 0x23c7c0, nobody: 0xffe2a0, second: 0x7fe8c4, snatch: 0xff8a3c, post: 0xc98a52, chick: 0xff7a4a, hand: 0x5b46d0, wave: 0x23b7c9 }); // prettier-ignore
// somebody you ate: the same body, all in one ink
export function oneInk(r, k) {
  const c = C(INKCOL[k] ?? 0xff5fa8),
    m = ink(c.clone().lerp(C(0xffffff), 0.12).getHex(), { shade: c.clone().multiply(C(0x7a5aa8)).getHex(), rim: 0xffffff }),
    b = r.q || r;
  for (const g of [b.g, b.w])
    g.traverse((o) => {
      if (o.material && o.material.uniforms && o.material.uniforms.uCol && !(b.sword && within(o, b.sword))) o.material = m;
    });
  b.mats = [m];
  return r;
}
const within = (o, p) => {
  for (; o; o = o.parent) if (o === p) return true;
  return false;
};
