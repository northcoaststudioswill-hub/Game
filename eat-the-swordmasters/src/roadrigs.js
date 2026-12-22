// The bodies along the coast: eight small people, three masters and the rest of you. Same rules as rigs.js: shell, stilt, rope, water.
import * as THREE from 'three';
import { C, V, part, Feet, clamp, lerp, damp, TAU, lathe, ball, merge, bladeGeo } from './gfx.js';
import { RIGS, INKCOL, Rig, Foe, Squid, legsOff, tipLag, follow } from './rigs.js';
const { sin, cos, PI, abs, max, min, hypot, atan2 } = Math;
const A = V(),
  B = V(),
  D = V(),
  E = V(),
  F = V(),
  Y = V(),
  QT = new THREE.Quaternion(),
  UP = V(0, 1, 0);
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const DARK = 0x1c0a26;
const box = (x, y, z, X = 0, Y0 = 0, Z = 0) => {
  const g = new THREE.BoxGeometry(x, y, z);
  g.translate(X, Y0, Z);
  return g;
};
const cyl = (a, b, h, n = 8, X = 0, Y0 = 0, Z = 0) => {
  const g = new THREE.CylinderGeometry(a, b, h, n);
  g.translate(X, Y0, Z);
  return g;
};
const at = (g, x, y, z) => (g.translate(x, y, z), g);
// two dots for looking with
const eyes = (rig, to, dx, y, z, r, o = {}) => {
  const w = rig.m(o.c ?? 0xfff6e2, { glow: 0.7, gloss: 0.94 }),
    k = rig.m(DARK, { glow: 1 });
  return [-1, 1].map((s) => {
    const e = rig.add(ball(r, 12, 9), w, { to, p: [dx * s, y, z], sh: false });
    e.add(part(ball(r * 0.5, 8, 6), k, { p: [0, 0, r * 0.72], out: false, sh: false }));
    return e;
  });
};
const hot = (e) => e.st === 'pre' || e.st === 'glint';

// ================================================================ the small ones
// Several. A bean on two long legs with a pin
class Hop extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.55;
    const c = [0xff5a3c, 0xff7a2f, 0xff3f6b][(Math.random() * 3) | 0];
    this.bd = this.add(ball(0.27, 12, 9), this.m(c, { shade: 0x8f1f56, gloss: 0.95 }), { p: [0, 0.6, 0], s: [1, 0.86, 1.25] });
    this.ey = this.add(ball(0.13, 10, 8), this.m(0xfff6e2, { glow: 0.8 }), { to: this.bd, p: [0, 0.1, 0.24], sh: false });
    this.ey.add(part(ball(0.065, 8, 6), this.m(DARK, { glow: 1 }), { p: [0, 0, 0.09], out: false, sh: false }));
    this.lg = this.strands(3, 6, 4, this.m(0x6d1238));
    this.ft = new Feet([[-0.24, -0.05], [0.24, -0.05]], { step: 0.34, T: 0.08, lift: 0.26, max: 1 }); // prettier-ignore
    this.sword = this.blade(0.8, 0.07, 0.05, 0xfff6e2, { grip: 0.14 });
  }
  body(e, dt) {
    const t = this.t,
      hop = e.mv > 0.5 && e.st === 'idle' ? abs(sin(t * 9)) * 0.28 : 0,
      y = 0.6 + hop - this.low * 0.3;
    this.bd.position.y = y;
    this.bd.rotation.x = hot(e) ? -0.4 : e.st === 'act' ? 0.5 : 0;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const k = i ? 1 : -1;
      this.L(0.12 * k, y - 0.08, -0.05, A);
      this.L(0.34 * k, y + 0.42, -0.42, B);
      F.copy(f.p);
      F.y += this.py + hop * 0.7;
      this.lg.leg(i, A, B, F, 0.06, 0.022);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.L(0.15, y, 0.1, A);
    this.L(0.4, y + 0.16, 0.1, B);
    this.lg.leg(2, A, B, this.sword.position, 0.05, 0.035);
    this.lg.done();
  }
}
// an umbrella, and whoever is under it
class Brolly extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const red = this.m(0xff3f6b, { shade: 0x8f1450, side: THREE.DoubleSide, gloss: 0.965 }),
      cr = this.m(0xfff1d8, { shade: 0xd99ab0, side: THREE.DoubleSide }),
      dk = this.m(0x2a1330);
    this.cn = new THREE.Group();
    this.g.add(this.cn);
    const P = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      P.push(new THREE.Vector2(1.18 * sin(u * 1.36), 0.62 * cos(u * 1.36)));
    }
    // eight panels, two inks, and a scalloped hem
    [red, cr].forEach((m, k) => {
      const L = [];
      for (let i = k; i < 8; i += 2) {
        const g = new THREE.LatheGeometry(P, 5, (i / 8) * TAU, TAU / 8),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const r = hypot(p.getX(j), p.getZ(j)),
            a = ((atan2(p.getX(j), p.getZ(j)) / TAU + 1) % 1) * 8,
            q = abs((a % 1) - 0.5) * 2;
          p.setY(j, p.getY(j) - (r / 1.18) ** 4 * 0.16 * q);
        }
        g.computeVertexNormals();
        L.push(g);
      }
      this.cn.add(part(merge(L), m, {}));
    });
    this.cn.add(part(cyl(0.035, 0.045, 1.9, 6, 0, -0.42, 0), dk, {}));
    this.cn.add(part(new THREE.TorusGeometry(0.13, 0.04, 6, 12, PI), dk, { p: [0.13, -1.37, 0], r: [PI, 0, 0] }));
    this.bd = this.add(ball(0.36, 16, 12), this.m(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.94 }), { p: [0, 0.8, -0.1], s: [1, 1.15, 0.95] }); // prettier-ignore
    this.ey = eyes(this, this.bd, 0.14, 0.12, 0.3, 0.1);
    this.lg = this.strands(6, 8, 5, this.m(0x26337d));
    this.ft = new Feet(legsOff(4, 0.55), { step: 0.45, T: 0.11, lift: 0.2 });
    // the spike on the end is the sword
    this.sword = this.blade(1.0, 0.07, 0, 0xfff6e2, { grip: 0.1 });
    this.k = { p: V(0, 1.5, 0.6), x: 0.9, open: 1 };
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      s = e.atk && e.atk.s,
      ln = s && s.shape && s.shape.t === 'line',
      go = e.st === 'glint' || e.st === 'act' || e.st === 'rec',
      blown = e.blown > 0 || e.st === 'broken',
      K = this.k;
    // held out in front like a door; shut to stab with; inside out once you have answered it
    const op = blown ? 1 : go ? (ln ? 0.22 : 0.55) : 1,
      sw = e.st === 'act' ? min(1, e.t / 0.06) : e.st === 'rec' ? 1 : 0;
    K.open = damp(K.open, op, 22, dt);
    K.x = damp(K.x, blown ? 0.1 : go ? (ln ? 1.5 : 1.2) : hot(e) ? 0.75 : 1.02, 16, dt);
    K.yw = damp(K.yw || 0, go && !ln ? lerp(-1.2, 1.2, sw) * (s.flip ? -1 : 1) : 0, 30, dt);
    Y.set(0, blown ? 1.85 : 1.28, blown ? 0 : 0.5 + (ln ? (e.st === 'glint' ? -0.35 : sw * 0.9) : 0));
    K.p.lerp(Y, 1 - Math.exp(-20 * dt));
    this.cn.position.copy(K.p);
    this.cn.position.y -= lo * 0.5;
    this.cn.rotation.set(K.x, K.yw, 0, 'YXZ');
    this.cn.scale.set(K.open, blown ? -0.8 - 0.1 * sin(t * 24) : 1 + (1 - K.open) * 0.8, K.open);
    this.cn.rotation.z = blown ? 0.4 + 0.1 * sin(t * 17) : 0.03 * sin(t * 2);
    this.bd.position.y = 0.8 - lo * 0.35 + 0.04 * sin(t * 3);
    this.ey.forEach((q) => q.scale.set(1, blown ? 1.35 : t % 3.1 < 0.12 ? 0.1 : 0.8, 1));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.5, 0.7 - lo * 0.35, oz * 0.5, A);
      this.L(ox * 1.35, 0.85 - lo * 0.2, oz * 1.35, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.085, 0.03);
    });
    // both hands on the handle
    const h = this.cn.localToWorld(E.set(0, -0.95, 0));
    for (const k of [-1, 1]) {
      this.L(0.3 * k, 0.95 - lo * 0.35, 0.05, A);
      this.L(0.52 * k, 0.95, 0.4, B);
      this.lg.leg(k > 0 ? 4 : 5, A, B, h, 0.075, 0.05);
    }
    this.lg.done();
    this.cn.updateMatrixWorld();
    this.cn.localToWorld(D.set(0, 0.55, 0));
    this.sword.position.copy(D);
    this.cn.getWorldQuaternion(this.sword.quaternion);
    this.sword.visible = go || hot(e);
  }
}
// one end of a rope. The rope between them belongs to whichever one is leading
class Splice extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.9;
    const r = this.m(0xf0b04e, { shade: 0x9a4a2c, rim: 0xffe9b0 }),
      b = this.m(0x18a08f, { shade: 0x0f4f6a });
    // a turk's head of a body
    this.bd = new THREE.Group();
    this.bd.position.y = 0.95;
    this.g.add(this.bd);
    const L = [0, 1, 2].map((i) => {
      const g = new THREE.TorusGeometry(0.36, 0.15, 8, 20);
      g.rotateX(0.95);
      g.rotateY((i / 3) * PI);
      return g;
    });
    this.bd.add(part(merge(L), r, {}));
    this.bd.add(part(ball(0.33, 14, 10), b, {}));
    this.ey = eyes(this, this.bd, 0.14, 0.06, 0.36, 0.11);
    this.lg = this.strands(6, 8, 5, r);
    this.ft = new Feet(legsOff(4, 0.6), { step: 0.55, T: 0.1, lift: 0.26 });
    this.rp = this.strands(1, 22, 6, r);
    this.fr = this.strands(3, 5, 4, r);
    this.sword = this.blade(1.15, 0.12, 0.12, 0xfff6e2);
    this.mate = null;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.4,
      m = e.d.rope && !e.cut ? this.mate : null,
      taut = e.atk && e.atk.s.taut;
    this.bd.position.y = 0.95 - lo + 0.05 * sin(t * 4);
    this.bd.rotation.y = 0.12 * sin(t * 2.3);
    this.bd.rotation.x = hot(e) ? -0.3 : 0.05;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.45, 0.8 - lo, oz * 0.45, A);
      this.L(ox * 1.2, 1.0 - lo, oz * 1.2, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.085, 0.045);
    });
    this.sword.visible = !m;
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 22);
    this.L(0.32, 0.98 - lo, 0.1, A);
    this.L(0.7, 1.15 - lo, 0.1, B);
    if (m) this.L(0.5, 0.95 - lo + 0.05 * sin(t * 5), 0.45, D);
    else D.copy(this.sword.position);
    this.lg.leg(4, A, B, D, 0.085, 0.06);
    this.L(-0.32, 0.98 - lo, 0.1, A);
    this.L(-0.65, 0.8 - lo, 0.25, B);
    this.L(-0.5, 0.55 - lo, 0.4, F);
    this.lg.leg(5, A, B, F, 0.085, 0.05);
    this.lg.done();
    this.rp.mesh.visible = !!(m && e.lead);
    if (this.rp.mesh.visible) {
      const y0 = 0.95,
        l = hypot(m.x - e.x, m.z - e.z),
        sag = taut && (e.st === 'glint' || e.st === 'act') ? 0 : taut ? 0.35 : clamp(1.6 - l * 0.12, 0.2, 0.75),
        vib = taut && e.st === 'glint' ? 0.05 * sin(t * 90) : 0;
      this.sag = damp(this.sag ?? 0.6, sag, taut ? 26 : 8, dt);
      this.rp.set(
        0,
        (u, o) => {
          const k = 4 * u * (1 - u);
          o.set(lerp(e.x, m.x, u), max(0.1, y0 - this.sag * k + vib * k), lerp(e.z, m.z, u));
        },
        () => (taut ? 0.1 : 0.085),
      );
      this.rp.done();
    }
    // frayed ends, afterwards
    this.fr.mesh.visible = !!e.cut;
    if (e.cut) {
      for (let i = 0; i < 3; i++) {
        this.L(-0.4, 0.6 - lo, 0.35, A);
        this.L(-0.6 - 0.1 * i, 0.4, 0.4 + 0.12 * (i - 1), B);
        this.L(-0.75 - 0.05 * i, 0.12, 0.45 + 0.25 * (i - 1) + 0.05 * sin(t * 3 + i), F);
        this.fr.bez(i, A, B, B, F, 0.05, 0.02);
      }
      this.fr.done();
    }
  }
}
// a bollard that has had enough of holding still
class Moor extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.25;
    const ir = this.m(0x34405f, { shade: 0x141a38, rim: 0x9fb8ff, gloss: 0.95 }),
      ye = this.m(0xffc93d, { shade: 0xb5602b });
    this.bd = this.add(
      lathe([[0, 0], [0.62, 0.02], [0.66, 0.14], [0.44, 0.24], [0.38, 0.85], [0.46, 1.0], [0.72, 1.1], [0.74, 1.3], [0.5, 1.46], [0, 1.52]], 16), // prettier-ignore
      ir,
      { p: [0, 0.28, 0] },
    );
    this.add(new THREE.TorusGeometry(0.45, 0.09, 7, 18), ye, { to: this.bd, p: [0, 0.6, 0], r: [PI / 2, 0, 0] });
    this.ey = eyes(this, this.bd, 0.2, 1.18, 0.62, 0.14, { c: 0xffe45c });
    const w = this.m(0xfff1d8, { shade: 0xc9a0b8 });
    this.add(merge([[0.45, 0.3, 0.25, 0.13], [0.5, 0.5, 0.05, 0.09], [-0.42, 0.42, 0.28, 0.12], [-0.3, 0.2, 0.5, 0.1]].map(([x, y, z, r]) => { const g = new THREE.ConeGeometry(r, r * 1.3, 7); g.rotateX(1.2); g.rotateY(atan2(x, z)); return at(g, x, y, z); })), w, { to: this.bd, sh: false }); // prettier-ignore
    this.lg = this.strands(7, 8, 6, this.m(0x26304f));
    this.ft = new Feet(legsOff(5, 0.95), { step: 0.55, T: 0.16, lift: 0.24, max: 2 });
    // the anchor. It has always wanted to throw it
    this.sword = new THREE.Group();
    this.sword.add(
      part(merge([cyl(0.08, 0.08, 1.4, 7, 0, 0.55, 0), cyl(0.06, 0.06, 0.7, 6, 0, 0, 0).rotateZ(PI / 2).translate(0, 0.05, 0)]), ir, {}), // prettier-ignore
      part(new THREE.TorusGeometry(0.55, 0.09, 7, 16, PI), ir, { p: [0, 1.25, 0] }),
      part(merge([-1, 1].map((k) => at(new THREE.ConeGeometry(0.17, 0.34, 4), 0.55 * k, 1.2, 0).rotateX(0))), ye, {
        r: [0, 0, 0],
      }),
      part(new THREE.TorusGeometry(0.14, 0.045, 6, 12), ye, { p: [0, -0.22, 0] }),
    );
    this.w.add(this.sword);
    this.ch = this.strands(1, 12, 5, ye);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.3,
      s = e.atk && e.atk.s,
      th = s && s.moor;
    this.bd.position.y = 0.28 - lo;
    this.bd.rotation.x = hot(e) ? -0.25 : e.st === 'act' ? 0.3 : 0.04 * sin(t * 2);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.5, 0.42 - lo, oz * 0.5, A);
      this.L(ox * 1.05, 0.75 - lo, oz * 1.05, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.15, 0.06);
    });
    const out = th && e.atk.shape && (e.st === 'glint' || e.st === 'act' || (e.st === 'rec' && e.t < 0.55));
    if (out) {
      // through the air, and down, exactly on its mark
      const u = e.st === 'glint' ? clamp(e.t / (this.gl || 0.34), 0, 1) : 1,
        S = e.atk.shape;
      this.sword.position.set(lerp(e.x, S.x, u), 1.6 + sin(u * PI) * 2.6 - 0.6 * u, lerp(e.z, S.z, u));
      this.sword.quaternion.setFromEuler(new THREE.Euler(PI * (1 + (1 - u) * 1.5), t * 3 * (1 - u), 0));
      this.hilt.set(0.4, 1.2, 0.6);
    } else this.hold(this.sword, this.hd.setY(this.hd.y + 0.25), this.dd, dt, e.st === 'act' ? 50 : 12);
    const n = 5;
    this.L(0.45, 1.05 - lo, 0.2, A);
    this.L(1.0, 1.3 - lo, 0.2, B);
    if (out) this.L(0.7, 1.4, 0.7, D);
    else D.copy(this.sword.position);
    this.lg.leg(n, A, B, D, 0.15, 0.1);
    this.L(-0.45, 1.0 - lo, 0.2, A);
    this.L(-0.95, 0.9 - lo, 0.35, B);
    this.L(-0.6, 0.65 - lo, 0.75, F);
    this.lg.leg(n + 1, A, B, F, 0.15, 0.1);
    this.lg.done();
    this.ch.mesh.visible = !!out;
    if (out) {
      Y.set(0, -0.2, 0).applyQuaternion(this.sword.quaternion).add(this.sword.position);
      this.ch.bez(0, D, E.lerpVectors(D, Y, 0.3).setY(2.0), F.lerpVectors(D, Y, 0.7).setY(1.8), Y, 0.05, 0.05);
      this.ch.done();
    }
  }
  update(e, dt, gl) {
    this.gl = gl;
    super.update(e, dt, gl);
  }
}
// flat, patient, and very good at stones
class Skim extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const g = ball(0.62, 22, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / 0.62,
        y = p.getY(i) / 0.62,
        z = p.getZ(i) / 0.62;
      p.setXYZ(
        i,
        x * 0.92 * (1 - max(0, -z) * 0.45),
        y * 0.2 * (1 - abs(x) * 0.5) - abs(x) ** 2.2 * 0.14,
        z * 0.78 - max(0, -z) * 0.25,
      );
    }
    g.computeVertexNormals();
    this.bd = this.add(g, this.m(0x4a90ff, { shade: 0x1f3fa8, rim: 0xd8ecff, gloss: 0.95 }), { p: [0, 1.25, 0] });
    this.add(merge([[0.3, 0.12, 0.1, 0.09], [-0.34, 0.1, -0.05, 0.11], [0.12, 0.13, -0.3, 0.07], [-0.1, 0.14, 0.24, 0.06]].map(([x, y, z, r]) => ball(r, 8, 5).scale(1, 0.25, 1).translate(x, y - 0.0, z))), this.m(0xd8ecff, { glow: 0.4 }), { to: this.bd, out: false, sh: false }); // prettier-ignore
    this.ey = [-1, 1].map((k) => {
      const q = this.add(ball(0.12, 10, 8), this.m(0xfff6e2, { glow: 0.7 }), {
        to: this.bd,
        p: [0.17 * k, 0.17, 0.4],
        sh: false,
      });
      q.add(part(ball(0.06, 8, 6), this.m(DARK, { glow: 1 }), { p: [0, 0.02, 0.09], out: false, sh: false }));
      return q;
    });
    this.lg = this.strands(5, 8, 5, this.m(0x23409e));
    this.ft = new Feet(legsOff(3, 0.7, 0), { step: 0.6, T: 0.12, lift: 0.3, max: 1 });
    this.tl = tipLag();
    const st = this.m(0xb9c4d8, { shade: 0x5a5f8a, gloss: 0.96 });
    // the pile of good ones, on its back, and the one in its hand
    this.pile = this.add(merge([0, 1, 2].map((i) => ball(0.2 - i * 0.035, 10, 6).scale(1, 0.4, 0.85).translate(0.02 * i, 0.22 + i * 0.13, -0.18))), st, { to: this.bd }); // prettier-ignore
    this.sword = new THREE.Group();
    this.sword.add(part(ball(0.2, 12, 7), st, { s: [1, 0.36, 0.85] }));
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.7,
      th = e.st === 'act' || e.st === 'rec';
    this.bd.position.y = 1.25 - lo + 0.07 * sin(t * 2.4);
    this.bd.rotation.set(hot(e) ? -0.3 : 0.12, hot(e) ? -0.5 : e.st === 'act' ? 0.6 : 0, 0.08 * sin(t * 1.9));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.35, 1.18 - lo, oz * 0.35, A);
      this.L(ox * 1.15, 1.0 - lo * 0.4, oz * 1.15, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.07, 0.028);
    });
    this.hd.set(hot(e) ? 1.05 : 0.7, hot(e) ? 0.8 : th ? 0.7 : 0.95, hot(e) ? -0.55 : th ? 0.9 : 0.35);
    this.dd.set(0, 1, 0);
    this.hold(this.sword, this.hd, this.dd, dt, th ? 45 : 14);
    this.sword.visible = !(th && e.t < 0.9);
    this.L(0.4, 1.2 - lo, 0.15, A);
    this.L(0.85, 1.3 - lo, 0.05, B);
    this.lg.leg(3, A, B, this.sword.position, 0.075, 0.05);
    this.L(0, 1.22 - lo, -0.62, A);
    this.L(0.2 * sin(t * 2), 0.95 - lo, -1.5, B);
    const q = follow(this.tl, B.x, B.y, B.z, 7, dt);
    this.lg.bez(4, A, E.lerpVectors(A, q, 0.4), F.lerpVectors(A, q, 0.7), q, 0.07, 0.015);
    this.lg.done();
  }
}
// all lungs
class Bellow extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.2;
    const mg = this.m(0xb04ad0, { shade: 0x4a1a78, rim: 0xf0c0ff }),
      br = this.m(0xffc93d, { shade: 0xa85a2b, gloss: 0.94 }),
      P = [[0, 0]];
    for (let i = 0; i <= 10; i++) P.push([i % 2 ? 0.8 : 0.58, i * 0.11]);
    P.push([0, 1.1]);
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.pl = part(lathe(P, 18), mg, {});
    this.bd.add(this.pl);
    this.cap = part(lathe([[0, -0.08], [0.72, -0.08], [0.78, 0.04], [0.5, 0.22], [0, 0.28]], 18), br, {}); // prettier-ignore
    this.bd.add(this.cap);
    this.bd.add(part(cyl(0.72, 0.66, 0.16, 18), br, { p: [0, -0.02, 0] }));
    // the mouth it does it with
    this.nz = part(lathe([[0.2, 0], [0.16, 0.34], [0.2, 0.52], [0.34, 0.72], [0.3, 0.74], [0.14, 0.52]], 14), br, { p: [0, 0.42, 0.6], r: [PI / 2, 0, 0] }); // prettier-ignore
    this.bd.add(this.nz);
    this.ey = eyes(this, this.cap, 0.26, 0.2, 0.46, 0.14);
    this.lg = this.strands(5, 8, 6, this.m(0x5a1f86));
    this.ft = new Feet(legsOff(5, 0.95), { step: 0.55, T: 0.16, lift: 0.2, max: 2 });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.q0 = 1;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      w = e.st === 'pre' ? ease(e.t / 0.6) : e.st === 'glint' ? 1 : 0,
      k = e.st === 'act' ? 0.42 : e.st === 'rec' ? lerp(0.45, 1, ease(e.t)) : lerp(1 + 0.05 * sin(t * 2.2), 1.7, w) - lo * 0.45;
    this.q0 = damp(this.q0, k, e.st === 'act' ? 45 : 12, dt);
    this.bd.position.y = 0.55 - lo * 0.2;
    this.bd.rotation.x = e.st === 'act' ? 0.25 : w * -0.22;
    this.pl.scale.set(1 + (1 - this.q0) * 0.18, this.q0, 1 + (1 - this.q0) * 0.18);
    this.cap.position.y = 1.1 * this.q0;
    this.nz.position.y = 0.42 * this.q0;
    this.nz.scale.setScalar(e.st === 'act' ? 1.35 : 1);
    this.ey.forEach((q) => q.scale.set(1, e.st === 'glint' ? 1.3 : w ? 0.4 : t % 3.7 < 0.12 ? 0.1 : 0.85, 1));
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.6, 0.62 - lo * 0.2, oz * 0.6, A);
      this.L(ox * 1.1, 0.72, oz * 1.1, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.15, 0.07);
    });
    this.lg.done();
    this.L(0, 1.0, 1.2, this.sword.position);
  }
}
// a hat that is also a house that is also a tooth
class Limp extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const P = [[0, 1.0], [0.16, 0.86], [0.42, 0.48], [0.68, 0.14], [0.82, 0], [0.7, -0.04], [0, -0.02]], // prettier-ignore
      g = lathe(P, 22),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = atan2(p.getX(i), p.getZ(i)),
        r = hypot(p.getX(i), p.getZ(i)),
        k = 1 + 0.1 * cos(a * 11) * clamp(r / 0.7, 0, 1);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k + p.getY(i) * 0.0);
    }
    g.computeVertexNormals();
    this.sh = new THREE.Group();
    this.g.add(this.sh);
    this.sh.add(part(g, this.m(0xfff1e4, { shade: 0x9a86c8, rim: 0xffffff }), {}));
    this.sh.add(part(new THREE.TorusGeometry(0.4, 0.05, 6, 22), this.m(0x7b5cff, { shade: 0x3a2aa0 }), { p: [0, 0.5, 0], r: [PI / 2, 0, 0], out: false, sh: false })); // prettier-ignore
    this.sh.add(part(new THREE.TorusGeometry(0.62, 0.05, 6, 22), this.m(0x7b5cff, { shade: 0x3a2aa0 }), { p: [0, 0.22, 0], r: [PI / 2, 0, 0], out: false, sh: false })); // prettier-ignore
    this.ft0 = this.add(ball(0.58, 16, 10), this.m(0xff8a3c, { shade: 0xa83a3a, gloss: 0.94 }), { p: [0, 0.28, 0], s: [1.1, 0.6, 1.1] }); // prettier-ignore
    this.ey = eyes(this, this.g, 0.2, 0.5, 0.56, 0.13);
    this.lg = this.strands(2, 8, 5, this.m(0xff8a3c, { shade: 0xa83a3a }));
    this.sword = this.blade(1.15, 0.16, 0.16, 0xfff6e2);
    this.up = 0.5;
  }
  body(e, dt) {
    const t = this.t,
      shut = e.held,
      lo = this.low,
      up = shut ? 0.02 : hot(e) ? 0.95 : e.st === 'act' ? 0.3 : lo > 0.3 ? 0.85 : 0.5 + 0.06 * sin(t * 2.4);
    this.up = damp(this.up, up, shut ? 34 : 13, dt);
    this.sh.position.y = this.up;
    this.sh.rotation.set(-0.16 * this.up - lo * 0.7, 0, shut ? 0.03 * sin(t * 40) * (e.air < 0.6 ? 1 : 0) : 0.05 * sin(t * 1.7));
    const f = clamp(this.up * 1.3, 0.1, 1);
    this.ft0.scale.set(1.1, 0.72 * f, 1.1);
    this.ft0.position.y = 0.3 * f;
    this.ey.forEach((q) => {
      q.visible = this.up > 0.2;
      q.position.y = 0.18 + this.up * 0.62;
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.sword.visible = !shut;
    this.lg.mesh.visible = !shut;
    this.L(0.4, 0.3, 0.2, A);
    this.L(0.8, 0.7, 0.2, B);
    this.lg.leg(0, A, B, this.sword.position, 0.11, 0.06);
    this.L(-0.4, 0.3, 0.2, A);
    this.L(-0.8, 0.5, 0.3, B);
    this.L(-0.62, 0.18, 0.62, F);
    this.lg.leg(1, A, B, F, 0.11, 0.06);
    this.lg.done();
  }
}
// It is you, done from memory, in chalk
class Ditto {
  constructor(s) {
    this.q = new Squid(s, { size: 0.92, c: { skin: 0xeafbff, deep: 0x7fb2d8, tip: 0x7de3ff, eye: 0x1c0a26, cloth: 0x9adcf0, blade: 0xd98a4a }, rim: 0xffffff }); // prettier-ignore
    this.o = {};
  }
  update(e, dt, gl) {
    const lo = e.st === 'broken' || e.st === 'kneel' ? 0.5 : 0;
    this.low = damp(this.low || 0, lo, 9, dt);
    const o = this.o,
      dead = e.st === 'dead';
    Object.assign(o, { x: e.x, z: e.z, y: (e.y || 0) - (e.spawnT > 0 ? e.spawnT * 2 : 0) - (dead ? e.t * 1.6 : 0), a: e.a, t: e.t, gl, low: this.low, flash: e.flash > 0 ? 0.6 : 0 }); // prettier-ignore
    if (e.poised > 0) {
      o.st = 'guard';
      o.e = null;
    } else {
      o.st = 'x';
      o.e = e;
    }
    this.q.update(o, dt);
  }
  get sword() {
    return this.q.sword;
  }
  kick(v) {
    this.q.kick(v);
  }
  dispose() {
    this.q.dispose();
  }
  vis(v) {
    this.q.vis(v);
  }
}

// ================================================================ The Cavalry
// Barrel, four long legs in brass boots, a neck like a question. There is a saddle. There has never been anybody in it
class Horse extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.35;
    const co = this.m(0xffffff, { vc: 1, shade: 0x8f3a78, rim: 0xffd6c8, gloss: 0.965 }),
      skin = this.m(0xff6a70, { shade: 0x9a2460, rim: 0xffd6c8, gloss: 0.96 }),
      cr = this.m(0xfff1d8, { shade: 0xd98a8a }),
      nv = this.m(0x1f2f8f, { shade: 0x0f1650, gloss: 0.94 }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.93 }),
      tl = this.m(0x17b3a4, { shade: 0x0d5f7c, rim: 0xc8fff0 }),
      dk = this.m(DARK, { glow: 1 });
    this.sp = this.strands(2, 26, 12, co);
    // banded all the way down, like something wound on a reel
    const stripe = (i, a, b, n) => {
      const p = C(a),
        q = C(b),
        T = this.sp;
      for (let k = 0; k <= T.S; k++) {
        const c = k % n === 0 ? q : p;
        for (let r = 0; r < T.R; r++) {
          const under = sin((r / T.R) * TAU) < -0.35 ? 0.6 : 0; // paler underneath
          const m = c.clone().lerp(q, under);
          T.col.set([m.r, m.g, m.b], ((i * (T.S + 1) + k) * T.R + r) * 3);
        }
      }
      T.geo.attributes.aC.needsUpdate = true;
    };
    stripe(0, 0xff6a70, 0xffe0cc, 3);
    stripe(1, 0xff6a70, 0xffe0cc, 3);
    // the head, mostly nose
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    this.hdm.add(part(ball(0.4, 18, 14), skin, { s: [0.82, 1, 1.05] }));
    this.hdm.add(part(lathe([[0, 0], [0.24, 0.02], [0.19, 0.3], [0.16, 0.72], [0.22, 0.98], [0.27, 1.1], [0.2, 1.16], [0, 1.12]], 14), skin, { p: [0, -0.06, 0.2], r: [PI / 2 + 0.24, 0, 0] })); // prettier-ignore
    this.hdm.add(
      part(merge([-1, 1].map((k) => ball(0.05, 8, 6).translate(0.12 * k, -0.24, 1.3))), dk, { out: false, sh: false }),
    );
    this.ey = [-1, 1].map((k) => {
      const e = part(ball(0.19, 14, 10), this.m(0xfff6e2, { glow: 0.6, gloss: 0.93 }), { p: [0.27 * k, 0.12, 0.16], r: [0, 0.75 * k, 0], sh: false }); // prettier-ignore
      e.add(part(ball(0.1, 10, 8), dk, { p: [0, 0, 0.12], out: false, sh: false }));
      const l = part(new THREE.SphereGeometry(0.215, 14, 8, 0, TAU, 0, PI / 2), skin, { sh: false });
      l.rotation.x = -0.5;
      e.add(l);
      e.lid = l;
      this.hdm.add(e);
      return e;
    });
    // a crest she did not ask for, and wears as if she had
    this.hdm.add(part(merge([0, 1, 2, 3, 4].map((i) => { const g = new THREE.ConeGeometry(0.09, 0.62 - abs(i - 2) * 0.13, 5); g.translate(0, 0.3, 0); g.rotateX(-0.5 + (i - 2) * 0.38); return at(g, 0, 0.3, -0.02 - (i - 2) * 0.05); })), tl, {})); // prettier-ignore
    this.fin = [-1, 1].map((k) => {
      const f = part(new THREE.CircleGeometry(0.34, 10, 0, PI), this.m(0x17b3a4, { shade: 0x0d5f7c, side: THREE.DoubleSide }), { p: [0.3 * k, -0.05, -0.18] }); // prettier-ignore
      this.hdm.add(f);
      return f;
    });
    // bridle, loose
    this.hdm.add(part(new THREE.TorusGeometry(0.235, 0.035, 6, 16), nv, { p: [0, -0.2, 0.78], r: [0.24, 0, 0], out: false }));
    this.rn = this.strands(2, 12, 4, nv);
    // the saddle
    this.sd = new THREE.Group();
    this.g.add(this.sd);
    this.sd.add(
      part(ball(0.62, 18, 12, 0), nv, { p: [0, 0, 0], s: [1.08, 0.62, 1.02] }),
      part(new THREE.TorusGeometry(0.34, 0.09, 7, 16, PI), br, { p: [0, 0.18, 0.44], s: [1, 1.1, 1] }),
      part(new THREE.TorusGeometry(0.42, 0.09, 7, 16, PI), br, { p: [0, 0.16, -0.46], s: [1, 1.2, 1] }),
    );
    this.stp = [-1, 1].map(() => {
      const g = new THREE.Group();
      g.add(part(cyl(0.02, 0.02, 0.6, 5, 0, -0.3, 0), nv, {}), part(new THREE.TorusGeometry(0.13, 0.035, 6, 12), br, { p: [0, -0.7, 0] })); // prettier-ignore
      this.w.add(g);
      return g;
    });
    this.lg = this.strands(5, 9, 7, skin);
    this.off = [[-0.52, 0.72], [0.52, 0.72], [-0.52, -0.82], [0.52, -0.82]]; // prettier-ignore
    this.ft = new Feet(this.off, { step: 0.85, T: 0.13, lift: 0.5, lead: 0.1, max: 2 });
    this.boots = this.off.map(() => {
      const b = part(lathe([[0, 0], [0.24, 0], [0.27, 0.08], [0.2, 0.2], [0.16, 0.42], [0.22, 0.48], [0.2, 0.52], [0, 0.5]], 12), br, {}); // prettier-ignore
      this.w.add(b);
      return b;
    });
    this.mn = this.strands(8, 7, 5, tl);
    this.ml = Array.from({ length: 8 }, tipLag);
    // lance: a long one, with a flag that says nothing yet
    this.sword = new THREE.Group();
    this.sword.add(
      part(bladeGeo(1.5, 0.13, 0), this.m(0xfff6e2, { shade: 0xffb59a, glow: 0.4 }), { p: [0, 1.5, 0] }),
      part(cyl(0.05, 0.07, 3.0, 8, 0, 0.1, 0), cr, {}),
      part(new THREE.ConeGeometry(0.26, 0.4, 12, 1, true).rotateX(PI), br, { p: [0, 0.05, 0] }),
    );
    this.w.add(this.sword);
    this.pn = this.strands(1, 8, 4, tl);
    this.pl = [tipLag(), tipLag()];
    this.neck = Array.from({ length: 7 }, () => V());
    this.hb = 0;
    void cr;
  }
  body(e, dt, dead) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      sp = hypot(this.v.x, this.v.z),
      gal = clamp((sp - 5) / 6, 0, 1),
      ph = t * 17,
      rear = s && s.rear && hot(e) ? ease(min(1, e.t / 0.4) + (e.st === 'glint' ? 1 : 0)) : 0,
      kick = s && s.hind ? (e.st === 'pre' ? -0.25 : e.st === 'glint' ? -0.45 : e.st === 'act' ? 0.6 : 0.15) : 0;
    this.hb = damp(this.hb, gal * sin(ph) * 0.2 + rear * 0.55, 20, dt);
    const by = 1.72 - lo * 0.92 + this.hb * 0.9 + 0.03 * sin(t * 2),
      pit = rear * 0.62 - kick * 0.8 + gal * 0.12 * sin(ph + 1) - lo * 0.05;
    // barrel and neck in one piece, from the tail end to the back of the head
    const P = (u, o) => {
      // u: 0 rump, .5 chest, 1 poll
      let y, z;
      if (u < 0.5) {
        const k = u / 0.5;
        z = lerp(-0.95, 0.62, k);
        y = 0.1 * sin(k * PI) - 0.02;
      } else {
        const k = (u - 0.5) / 0.5;
        z = 0.62 + 0.62 * sin(k * 2.2) * (1 - k * 0.15) - 0.14 * k;
        y = ease(k) * 1.62 - lo * k * 0.9;
        z += lo * k * 0.5 + gal * k * 0.4;
      }
      const c = cos(pit),
        q = sin(pit);
      return this.L(0, by + y * c + z * q, z * c - y * q * 0.7, o);
    };
    this.sp.set(0, P, (u) =>
      u < 0.06 ? 0.3 + u * 4 : u < 0.5 ? 0.56 + 0.1 * sin((u - 0.06) * 7) : lerp(0.52, 0.25, ease((u - 0.5) / 0.32)),
    );
    // and the tail, which has nothing to do with horses
    this.sp.set(
      1,
      (u, o) => {
        const a = u * 7.6,
          r = 0.62 * (1 - u * 0.86),
          cy = 0.32 + 0.1 * sin(t * 1.7),
          cz = -1.62;
        const y = u < 0.12 ? lerp(0, cy - 0.62 + r, u / 0.12) : cy - r * cos(a - 0.9) * 1.0 - 0.3,
          z = u < 0.12 ? lerp(-0.9, cz + 0.45, u / 0.12) : cz + r * sin(a - 0.9 + PI) * -1.0;
        this.L(0.06 * sin(t * 3 + u * 3), by + y - pit * 0.9, z, o);
      },
      (u) => lerp(0.34, 0.09, Math.pow(u, 0.6)),
    );
    this.sp.done();
    // head
    P(1, A);
    P(0.9, B);
    const nod = 0.05 * sin(t * 2.1) + gal * 0.2 * sin(ph + 2) + lo * 0.6;
    this.hdm.position.copy(A);
    this.hdm.rotation.set(
      nod + (e.st === 'glint' ? -0.15 : 0) - rear * 0.3,
      this.a + 0.1 * sin(t * 0.8),
      0.05 * sin(t * 1.3),
      'YXZ',
    );
    this.hdm.scale.set(this.g.scale.x, this.g.scale.y, this.g.scale.z);
    const bl = t % 4.1 < 0.14 ? 1.5 : lo > 0.4 ? 0.5 : e.st === 'glint' ? -1.1 : -0.35;
    this.ey.forEach((q) => (q.lid.rotation.x = damp(q.lid.rotation.x, bl, 24, dt)));
    this.fin.forEach((f, i) => f.rotation.set(0, (i ? 0.5 : PI - 0.5) + 0.3 * sin(t * 5 + i), (i ? -1 : 1) * 0.5));
    // mane, streaming
    for (let i = 0; i < 8; i++) {
      const u = 0.56 + i * 0.058;
      P(u, A);
      const q = this.hold1(u, 0.42 + 0.02 * i);
      F.set(A.x - sin(this.a) * q, A.y + 0.25 - 0.1 * (i % 2), A.z - cos(this.a) * q);
      const f = follow(this.ml[i], F.x + 0.08 * sin(t * 4 + i), F.y, F.z, 13, dt);
      this.mn.bez(i, A, E.lerpVectors(A, f, 0.4).setY(A.y + 0.2), E, f, 0.17, 0.02);
    }
    this.mn.done();
    // legs
    this.ft.o.step = 0.85 + gal * 0.7;
    this.ft.o.T = lerp(0.14, 0.08, gal);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.off[i],
        front = i < 2,
        k = front ? rear : kick > 0 ? kick * 1.6 : 0;
      const hy = by - 0.12 + sin(pit) * oz;
      this.L(ox * 0.72, hy, oz * 0.8, A);
      if (k > 0.02) {
        // off the ground altogether
        this.L(ox, lerp(0.1, front ? by + 0.55 : by - 0.2, min(1, k)), oz + (front ? 0.75 : -1.5) * min(1, k), F);
      } else {
        F.copy(f.p);
        F.y += this.py;
      }
      E.lerpVectors(A, F, 0.5);
      B.set(E.x + sin(this.a) * (front ? 0.3 : -0.36), E.y + 0.12, E.z + cos(this.a) * (front ? 0.3 : -0.36));
      const b = this.boots[i];
      b.position.copy(F);
      b.rotation.set(0, this.a, 0);
      F.y += 0.42;
      this.lg.leg(i, A, B, F, 0.24, 0.13);
    });
    // saddle rides the barrel, and the stirrups knock
    this.sd.position.set(0, by + 0.4 - this.py + this.py * 0, -0.12);
    this.sd.rotation.x = -pit;
    this.stp.forEach((g, i) => {
      const k = i ? 1 : -1;
      this.L(0.66 * k, by + 0.25, -0.05, g.position);
      g.rotation.set(0.4 * sin(t * (gal > 0.2 ? 17 : 2) + i) * (0.3 + gal), this.a, 0);
    });
    // reins, nobody holding them
    for (const k of [-1, 1]) {
      E.set(0.2 * k, -0.24, 0.74)
        .applyQuaternion(this.hdm.quaternion)
        .add(this.hdm.position);
      this.L(0.2 * k, by + 0.6, 0.25, B);
      F.lerpVectors(E, B, 0.35);
      F.y -= 0.5 + 0.1 * sin(t * 3);
      D.lerpVectors(E, B, 0.75);
      D.y -= 0.35;
      this.rn.bez(k > 0 ? 1 : 0, E, F, D, B, 0.035, 0.035);
    }
    this.rn.done();
    // lance
    if (s && s.gallop && (e.st === 'pre' || e.st === 'glint' || e.st === 'act')) {
      this.hd.set(0.72, by - 0.15, 0.9 + (e.st === 'act' ? 0.7 : 0));
      this.dd.set(-0.08, -0.04, 1);
    } else if (!s) {
      this.hd.set(0.85, by - 0.1 + 0.05 * sin(t * 2), 0.55);
      this.dd.set(0.12, 0.94, 0.3);
    } else {
      this.hd.y += by - 1.45;
      this.hd.z += 0.45;
    }
    if (e.st === 'kneel' || lo > 0.6) {
      this.hd.set(1.0, 0.2, 0.9);
      this.dd.set(0.75, 0.0, 0.6);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 15);
    P(0.5, A);
    this.L(0.7, by + 0.1, 0.8, B);
    this.lg.leg(4, A, B, this.sword.position, 0.16, 0.09);
    this.lg.done();
    Y.set(0, 1.4, 0).applyQuaternion(this.sword.quaternion).add(this.sword.position);
    F.copy(Y).addScaledVector(E.set(sin(this.a), 0, cos(this.a)), -0.7);
    F.y -= 0.15;
    const q1 = follow(this.pl[0], F.x, F.y, F.z, 14, dt);
    F.addScaledVector(E, -0.6);
    F.y += 0.16 * sin(t * 6);
    const q2 = follow(this.pl[1], F.x, F.y, F.z, 9, dt);
    this.pn.bez(0, Y, E.lerpVectors(Y, q1, 0.6), q1, q2, 0.16, 0.05);
    this.pn.done();
    if (dead) this.hdm.visible = true;
  }
  hold1(u, r) {
    return r + 0.12 * u;
  }
}

// ================================================================ The Correspondent
// One very large claw, one very small one, and forty years of post
class Pen extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.35;
    const sh = this.m(0x23538f, { shade: 0x12245c, rim: 0xa8d8ff, gloss: 0.95 }),
      cl = this.m(0xff4a2e, { shade: 0x9a1746, rim: 0xffc8a0, gloss: 0.955 }),
      cr = this.m(0xfff1d8, { shade: 0xd99a9a }),
      br = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.93 }),
      dk = this.m(DARK, { glow: 1 }),
      rd = this.m(0xff3b2f, { shade: 0x9a1440 });
    this.bd = new THREE.Group();
    this.bd.position.y = 0.95;
    this.g.add(this.bd);
    const g = ball(1.2, 28, 16),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / 1.2,
        y = p.getY(i) / 1.2,
        z = p.getZ(i) / 1.2;
      p.setXYZ(i, x * 1.32 * (1 + 0.16 * z), y * (y > 0 ? 0.56 : 0.42), z * 0.86 + 0.05 * cos(x * 9) * max(0, z));
    }
    g.computeVertexNormals();
    this.bd.add(part(g, sh, {}));
    this.bd.add(part(merge([-1, 0, 1].map((k) => ball(0.1, 8, 6).translate(0.42 * k, 0.32, 0.78))), cr, { sh: false }));
    // moustache, kept up in case of visitors
    this.ms = [-1, 1].map((k) => {
      const g = new THREE.Group(),
        b = bladeGeo(0.72, 0.17, 0.5).scale(2.2, 1, 1);
      b.rotateZ(-PI / 2 - 0.25);
      if (k < 0) {
        // the other half is the same half, looked at from the other side
        const p = b.attributes.position,
          n = b.attributes.normal,
          I = b.index.array;
        for (let i = 0; i < p.count; i++) (p.setX(i, -p.getX(i)), n.setX(i, -n.getX(i)));
        for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
      }
      g.add(part(b, cr, {}));
      g.position.set(0.04 * k, 0.03, 1.06);
      this.bd.add(g);
      return g;
    });
    // tall eyes, and a glass for one of them
    this.st = this.strands(2, 7, 7, sh);
    this.ey = [-1, 1].map((k) => {
      const e = new THREE.Group();
      e.add(part(ball(0.24, 16, 12), this.m(0xfff6e2, { glow: 0.6, gloss: 0.93 }), { sh: false }));
      e.add(part(ball(0.12, 10, 8), dk, { p: [0, 0, 0.17], s: [1, 1, 0.6], out: false, sh: false }));
      const l = part(new THREE.SphereGeometry(0.265, 14, 8, 0, TAU, 0, PI / 2), sh, { sh: false });
      e.add(l);
      e.lid = l;
      if (k > 0) e.add(part(new THREE.TorusGeometry(0.3, 0.045, 7, 20), br, { p: [0, 0, 0.12], sh: false }));
      this.w.add(e);
      return e;
    });
    this.gc = this.strands(1, 9, 4, br);
    // the post. None of it has been sent
    this.stack = new THREE.Group();
    this.stack.position.set(-0.1, 0.52, -0.2);
    this.bd.add(this.stack);
    const cols = [
      cr,
      this.m(0xffd9e4, { shade: 0xc97a9a }),
      cr,
      this.m(0xd8ecff, { shade: 0x8a9ad0 }),
      cr,
      this.m(0xffe9a8, { shade: 0xc98a4a }),
    ];
    for (let i = 0; i < 6; i++)
      this.stack.add(part(box(1.1 - i * 0.05, 0.15, 0.74), cols[i], { p: [0.03 * sin(i * 3), 0.08 + i * 0.155, 0], r: [0, 0.22 * sin(i * 2.3), 0] })); // prettier-ignore
    this.stack.add(
      part(merge([box(0.06, 0.98, 0.8, 0, 0.46, 0), box(1.14, 0.98, 0.06, 0, 0.46, 0)]), rd, { out: false, sh: false }),
    );
    this.stack.add(part(merge([-1, 1].map((k) => new THREE.TorusGeometry(0.13, 0.04, 6, 12).rotateY(0.6 * k).translate(0.13 * k, 1.05, 0))), rd, { sh: false })); // prettier-ignore
    this.bd.add(part(lathe([[0, 0], [0.2, 0.01], [0.22, 0.2], [0.12, 0.26], [0.13, 0.33], [0, 0.32]], 12), this.m(0x2a1a5e, { shade: 0x120a3c, gloss: 0.92 }), { p: [0.78, 0.36, -0.1] })); // prettier-ignore
    // the claw
    this.claw = new THREE.Group();
    this.w.add(this.claw);
    this.claw.add(part(ball(0.72, 22, 16), cl, { s: [0.62, 1.05, 0.95], p: [0, 0.35, 0] }));
    const finger = (r, n, k) => {
      // a fat crescent that comes to a point
      const P = [],
        I = [],
        m = 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          a = u * 2.05,
          w = 0.33 * Math.pow(1 - u * 0.93, 0.7),
          cy = 0.75 + r * sin(a) * 1.15,
          cz = k * (0.66 - r * (1 - cos(a)) * 0.62);
        for (let j = 0; j < m; j++) {
          const b = (j / m) * TAU;
          P.push(cos(b) * w * 0.8, cy + sin(b) * w * -cos(a) * 0.0 + sin(b) * w * 0.25, cz + sin(b) * w * 0.9);
        }
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const a = i * m + j,
            b = i * m + ((j + 1) % m);
          I.push(...(k > 0 ? [a, a + m, b, b, a + m, b + m] : [a, b, a + m, b, b + m, a + m]));
        }
      const G0 = new THREE.BufferGeometry();
      G0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      G0.setIndex(I);
      G0.computeVertexNormals();
      return G0;
    };
    const dbl = this.m(0xff4a2e, { shade: 0x9a1746, rim: 0xffc8a0, side: THREE.DoubleSide });
    this.claw.add(part(finger(1.0, 11, -1), dbl, {}));
    this.jaw = new THREE.Group();
    this.jaw.add(part(finger(0.9, 11, 1), dbl, {}));
    this.claw.add(this.jaw);
    this.claw.add(
      part(merge([0, 1, 2, 3].map((i) => ball(0.09, 7, 5).translate(0, 0.98 + i * 0.13, -0.2 - 0.05 * i))), cr, { sh: false }),
    );
    this.ca = this.strands(1, 9, 9, cl);
    this.lg = this.strands(8, 9, 6, this.m(0x1b3f78, { shade: 0x0f1c4c }));
    this.ft = new Feet(
      [-1, 1].flatMap((k) => [[1.5 * k, 0.75], [1.8 * k, 0.05], [1.55 * k, -0.65]]), // prettier-ignore
      { step: 0.6, T: 0.1, lift: 0.3, max: 3 },
    );
    // a letter opener
    this.sword = this.blade(1.55, 0.13, 0.06, 0xfff6e2, { grip: 0.36 });
    this.sword.add(part(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), br, {}));
    this.cp = V(1.1, 1.3, 0.7);
    this.cr = { x: 0.2, z: -0.3, y: 0 };
    void rd;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      big = s && ((s.shape && s.shape.t !== 'line') || s.rally),
      wr = s && s.zones,
      sw = e.swat > 0 ? 1 - e.swat / 0.3 : 0;
    const y = 0.95 - lo * 0.42 + 0.04 * sin(t * 2.2);
    this.bd.position.y = y;
    this.bd.rotation.set(hot(e) ? -0.12 : e.st === 'act' ? 0.16 : 0.03 * sin(t * 1.4), 0, 0.05 * sin(t * 1.1) + lo * 0.08);
    this.stack.rotation.z = -this.lean.x * 0.8 + 0.03 * sin(t * 2.4);
    this.ms.forEach((m, i) => (m.rotation.z = (i ? -1 : 1) * (0.1 * sin(t * 3) + (e.st === 'glint' ? -0.45 : 0.1))));
    // eyes on stalks, one of them reading
    this.ey.forEach((q, i) => {
      const k = i ? 1 : -1;
      this.L(0.42 * k, y + 0.42, 0.62, A);
      const h = y + (1.5 - lo * 0.85) + 0.06 * sin(t * 1.9 + i * 2);
      this.L((0.52 + 0.05 * sin(t * 1.3 + i)) * k, h, 0.7 + (e.st === 'glint' ? 0.15 : 0), B);
      this.L(0.5 * k, y + 0.9, 0.5, E);
      this.st.bez(i, A, E, E, B, 0.13, 0.08);
      q.position.copy(B);
      q.rotation.set(0.1 + lo * 0.4, this.a, 0, 'YXZ');
      const c = t % 5.1 < 0.14 ? 1.5 : lo > 0.4 ? 0.7 : e.st === 'glint' ? -1.1 : i ? -0.15 : -0.6;
      q.lid.rotation.x = damp(q.lid.rotation.x, c, 26, dt);
    });
    this.st.done();
    const E1 = this.ey[1].position;
    this.L(0.6, y + 0.1, 0.9, B);
    F.lerpVectors(E1, B, 0.5);
    F.y -= 0.35;
    this.gc.bez(0, D.copy(E1).setY(E1.y - 0.28), F, F, B, 0.025, 0.025);
    this.gc.done();
    // the claw: held up like a door, swung like a racket
    const c = this.cr,
      p = this.cp;
    let px = 1.35,
      py = 1.15,
      pz = 0.75,
      rx = 0.15,
      ry = 0.25,
      rz = -0.25,
      jw = 0.12 + 0.06 * sin(t * 1.7),
      k = 13;
    if (sw > 0) {
      px = lerp(1.6, 0.3, ease(sw * 1.6));
      pz = lerp(0.2, 1.5, ease(sw * 1.6));
      py = 1.35;
      rx = 0.5;
      ry = lerp(1.2, -0.7, ease(sw * 1.6));
      k = 60;
    } else if (big) {
      const disc = s.shape && s.shape.t === 'disc';
      if (hot(e)) {
        const w = e.st === 'glint' ? 1 : ease(e.t / 0.3);
        px = lerp(1.35, disc ? 0.5 : 1.9, w);
        py = lerp(1.15, disc ? 2.6 : 1.4, w);
        pz = lerp(0.75, disc ? 0.2 : -0.4, w);
        rx = disc ? -0.5 : 0.1;
        ry = disc ? 0 : 1.5;
        jw = 0.65 * w;
      } else {
        px = disc ? 0.2 : -0.6;
        py = disc ? 0.55 : 1.0;
        pz = disc ? 1.7 : 1.5;
        rx = disc ? 1.5 : 0.8;
        ry = disc ? 0 : -1.1;
        jw = 0.02;
        k = 55;
      }
    } else if (s && s.shape && s.shape.t === 'line') {
      px = 1.0;
      pz = hot(e) ? 0 : 2.2;
      rx = 1.35;
      jw = hot(e) ? 0.6 : 0.02;
      k = hot(e) ? 14 : 55;
    }
    if (lo > 0.4 || e.st === 'kneel') {
      px = 1.5;
      py = 0.35;
      pz = 0.9;
      rx = 1.35;
      rz = 0.2;
      jw = 0.35;
      k = 9;
    }
    p.lerp(Y.set(px, py, pz), 1 - Math.exp(-k * dt));
    c.x = damp(c.x, rx, k, dt);
    c.y = damp(c.y, ry, k, dt);
    c.z = damp(c.z, rz, k, dt);
    this.jw = damp(this.jw ?? 0.1, jw, 30, dt);
    this.L(p.x, p.y - lo * 0.1, p.z, this.claw.position);
    this.claw.rotation.set(c.x, this.a + c.y, c.z, 'YXZ');
    this.claw.scale.setScalar(1.12);
    this.jaw.rotation.x = this.jw;
    this.L(0.95, y + 0.05, 0.45, A);
    this.L(1.5, y + 0.15, 0.5, B);
    this.ca.bez(0, A, B, E.lerpVectors(B, this.claw.position, 0.6), this.claw.position, 0.24, 0.3);
    this.ca.done();
    // legs go sideways, on principle
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.58, y - 0.12, oz * 0.6, A);
      this.L(ox * 0.98, y + 0.42 - lo * 0.4, oz * 0.95, B);
      F.copy(f.p);
      F.y += this.py;
      this.lg.leg(i, A, B, F, 0.15, 0.045);
    });
    // the small claw has the pen
    if (wr && hot(e)) {
      this.hd.set(-0.5, 1.9, 0.9);
      this.dd.set(0.2 * sin(t * 20), 1, 0.2);
    } else {
      this.hd.x = -abs(this.hd.x) * 0.95;
      this.dd.x *= -1;
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 50 : 14);
    this.L(-0.95, y + 0.02, 0.45, A);
    this.L(-1.35, y + 0.3, 0.6, B);
    this.lg.leg(6, A, B, this.sword.position, 0.14, 0.09);
    this.L(-0.95, y, 0.3, A);
    this.L(-1.1, y - 0.1, 0.4, B);
    this.lg.leg(7, A, B, B, 0.1, 0.06);
    this.lg.done();
  }
}

// ================================================================ Mrs Vacancy
// A boarding house. It has legs. Whoever is in it has never been seen from below
const signs = {};
function sign(txt) {
  if (signs[txt]) return signs[txt];
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const q = c.getContext('2d');
  q.fillStyle = txt[0] === 'N' ? '#ff3b2f' : '#fff4dc';
  q.fillRect(0, 0, 256, 128);
  q.strokeStyle = '#1b0d2b';
  q.lineWidth = 10;
  q.strokeRect(5, 5, 246, 118);
  q.fillStyle = txt[0] === 'N' ? '#fff4dc' : '#1b0d2b';
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  if (txt[0] === 'N') {
    q.font = '400 42px Dela,Impact';
    q.fillText('NO', 128, 38);
    q.font = '400 40px Dela,Impact';
    q.fillText('VACANCY', 128, 86, 226);
  } else {
    q.font = '400 44px Dela,Impact';
    q.fillText('VACANCY', 128, 68, 226);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return (signs[txt] = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false }));
}
const prism = (w, h, d) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  const q = new THREE.BufferGeometry(),
    n = g.attributes.position.count;
  q.setAttribute('position', g.attributes.position);
  q.setAttribute('normal', g.attributes.normal);
  q.setIndex([...Array(n).keys()]);
  return q;
};
class House extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.7;
    const wl = this.m(0x9fe0c8, { shade: 0x3f7f96, rim: 0xf0fff4 }),
      wl2 = this.m(0xc8f0d8, { shade: 0x5f9aa6 }),
      rf = this.m(0xff5a4a, { shade: 0x9a1f56, rim: 0xffc0a0 }),
      cr = this.m(0xfff4dc, { shade: 0xd99a9a }),
      dk = this.m(0x2a1330),
      lt = this.m(0xffd23d, { glow: 1, rim: 0xffffff }),
      dr = this.m(0x2b4fc0, { shade: 0x16246e, gloss: 0.95 });
    this.hs = new THREE.Group();
    this.hs.position.y = 1.55;
    this.g.add(this.hs);
    const add = (g, m, o = {}) => {
      const p = part(g, m, o);
      (o.to || this.hs).add(p);
      return p;
    };
    // downstairs, and a bigger upstairs leaning out over it
    add(box(1.7, 1.15, 1.45, 0, 0.6, 0), wl2);
    add(box(2.15, 1.35, 1.75, 0, 1.85, 0.02), wl);
    add(merge([box(1.86, 0.14, 1.6, 0, 0.04, 0), box(2.3, 0.13, 1.9, 0, 1.18, 0.02), box(2.3, 0.13, 1.9, 0, 2.5, 0.02)]), cr);
    add(merge([0, 1, 2, 3].map((i) => box(2.17, 0.035, 1.77, 0, 1.42 + i * 0.29, 0.02))), dk, { out: false, sh: false });
    // roof, and a chimney with an opinion
    add(prism(2.75, 1.25, 2.15), rf, { p: [0, 2.55, 0.02] });
    add(prism(1.5, 0.72, 0.1), wl2, { p: [0, 2.62, 1.06], out: false, sh: false });
    add(new THREE.TorusGeometry(0.2, 0.05, 6, 16), cr, { p: [0, 2.88, 1.12], sh: false });
    add(ball(0.18, 12, 8).scale(1, 1, 0.3), lt, { p: [0, 2.88, 1.11], out: false, sh: false });
    this.cy = add(merge([box(0.42, 1.1, 0.42, 0.72, 3.25, -0.4), box(0.54, 0.14, 0.54, 0.72, 3.78, -0.4)]), rf);
    add(merge([-0.1, 0.1].map((x) => cyl(0.08, 0.1, 0.24, 7, 0.72 + x, 3.95, -0.4))), cr);
    // two upstairs windows with shutters. Somebody is standing back from the one on the left
    this.wn = [-1, 1].map((k) => {
      const g = new THREE.Group();
      g.position.set(0.55 * k, 1.86, 0.92);
      this.hs.add(g);
      add(box(0.62, 0.78, 0.06), cr, { to: g, sh: false });
      add(box(0.5, 0.66, 0.05, 0, 0, 0.03), lt, { to: g, out: false, sh: false });
      add(merge([box(0.05, 0.66, 0.05, 0, 0, 0.06), box(0.5, 0.05, 0.05, 0, 0, 0.06)]), cr, { to: g, out: false, sh: false });
      const cu = [-1, 1].map((j) => add(box(0.17, 0.62, 0.03, 0.17 * j, 0, 0.055), this.m(0xffa9c4, { shade: 0xc95a8a }), { to: g, out: false, sh: false })); // prettier-ignore
      const sh = [-1, 1].map((j) => {
        const q = new THREE.Group();
        q.position.set(0.33 * j, 0, 0.05);
        add(box(0.3, 0.8, 0.05, 0.15 * j, 0, 0), rf, { to: q, sh: false });
        add(merge([-1, 0, 1].map((i) => box(0.2, 0.05, 0.02, 0.15 * j, i * 0.2, 0.035))), dk, { to: q, out: false, sh: false });
        g.add(q);
        return q;
      });
      add(box(0.7, 0.08, 0.2, 0, -0.44, 0.1), cr, { to: g });
      add(merge([-0.2, 0, 0.2].map((x) => ball(0.08, 7, 5).translate(x, -0.33, 0.12))), this.m(k < 0 ? 0xff7fb4 : 0xffc93d), { to: g, sh: false }); // prettier-ignore
      return { g, cu, sh, k };
    });
    this.who = new THREE.Group();
    this.wn[0].g.add(this.who);
    this.who.add(part(ball(0.2, 14, 10).scale(1, 1.15, 0.2), dk, { p: [0, -0.08, 0.05], out: false, sh: false }));
    this.who.add(part(ball(0.12, 10, 8).scale(1, 1, 0.2), dk, { p: [0, 0.15, 0.05], out: false, sh: false }));
    this.who.add(part(merge([-1, 1].map((k) => ball(0.035, 8, 6).translate(0.07 * k, 0.0, 0.1))), this.m(0xfff6e2, { glow: 1 }), { out: false, sh: false })); // prettier-ignore
    // front door, awning, and a mat
    this.dr = new THREE.Group();
    this.dr.position.set(-0.31, 0.12, 0.74);
    this.hs.add(this.dr);
    add(box(0.62, 0.98, 0.06, 0.31, 0.49, 0), dr, { to: this.dr });
    add(merge([ball(0.05, 8, 6).translate(0.52, 0.46, 0.06), box(0.24, 0.05, 0.03, 0.31, 0.62, 0.04)]), this.m(0xffc93d), { to: this.dr, out: false, sh: false }); // prettier-ignore
    add(box(0.7, 1.04, 0.04, 0, 0.62, 0.71), dk, { out: false, sh: false });
    for (let i = 0; i < 6; i++)
      add(box(0.22, 0.05, 0.6), i % 2 ? cr : rf, { p: [-0.55 + i * 0.22, 1.22, 0.98], r: [0.42, 0, 0], sh: !(i % 3) });
    // the sign
    this.sg = new THREE.Group();
    this.sg.position.set(1.28, 1.05, 0.72);
    this.hs.add(this.sg);
    add(box(0.75, 0.06, 0.06, -0.05, 0.12, 0), dk, { to: this.sg });
    this.brd = new THREE.Group();
    this.sg.add(this.brd);
    add(box(0.98, 0.5, 0.05, 0.1, -0.24, 0), dk, { to: this.brd });
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.46), sign('VACANCY'));
    this.face.position.set(0.1, -0.24, 0.035);
    this.face.frustumCulled = false;
    this.brd.add(this.face);
    // legs, in slippers
    this.lg = this.strands(7, 9, 8, this.m(0x2f3f8a, { shade: 0x161f56, rim: 0xb8c8ff }));
    this.off = [[-1.25, 0.95], [1.25, 0.95], [-1.6, -0.35], [1.6, -0.35], [0, -1.35]]; // prettier-ignore
    this.ft = new Feet(this.off, { step: 0.75, T: 0.2, lift: 0.55, max: 1 });
    const pk = this.m(0xff7fb4, { shade: 0xa8205e }),
      po = this.m(0xfff1d8);
    this.sl = this.off.map(() => {
      const g = new THREE.Group();
      g.add(part(ball(0.3, 14, 9), pk, { s: [0.85, 0.55, 1.25], p: [0, 0.14, 0.1] }), part(ball(0.13, 8, 6), po, { p: [0, 0.32, 0.26], sh: false })); // prettier-ignore
      this.w.add(g);
      return g;
    });
    this.tl = this.off.map(tipLag);
    // she cuts bread with it
    this.sword = this.blade(2.0, 0.3, 0.06, 0xfff6e2, { grip: 0.5 });
    // a broom for the other window
    this.br = new THREE.Group();
    this.br.add(part(cyl(0.05, 0.05, 2.2, 6, 0, 0.8, 0), this.m(0xb5733c), {}), part(cyl(0.12, 0.36, 0.6, 9, 0, 2.05, 0).rotateX(0), this.m(0xffd36b, { shade: 0xb5602b }), {})); // prettier-ignore
    this.w.add(this.br);
    this.b2 = { p: V(-1.3, 2.6, 1.0), d: V(-0.3, 1, 0.2) };
    this.mat = this.strands(1, 14, 8, this.m(0xff3b2f, { shade: 0x9a1440, rim: 0xffc0a0 }));
    this.mb = this.strands(1, 14, 8, this.m(0xfff1d8));
  }
  body(e, dt, dead) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      wait = e.st === 'pre' ? clamp(e.t / (s.pre || 0.5), 0, 1) : e.st === 'glint' ? 1 : 0,
      stomp = s && s.under,
      disc = s && s.shape && s.shape.t === 'disc' && !s.under,
      ln = s && s.shape && s.shape.t === 'line';
    // it sits down on you, if it is that kind of evening
    const sit = disc ? (e.st === 'act' || (e.st === 'rec' && e.t < 0.5) ? 1.15 : -0.35 * wait) : 0;
    this.st0 = damp(this.st0 || 0, sit, e.st === 'act' ? 45 : 10, dt);
    const y = 1.55 - lo * 1.15 - this.st0 + 0.05 * sin(t * 1.7) + (stomp ? 0.12 * wait : 0),
      tilt = e.stuck > 0 ? 0.2 : 0;
    this.hs.position.y = y;
    this.hs.rotation.set(
      (e.st === 'act' ? 0.09 : -0.07 * wait) + lo * 0.12 + tilt,
      0,
      0.035 * sin(t * 1.2) + (e.st === 'stag' ? 0.1 : 0) + tilt * 0.8 * sin(t * 9),
    );
    // sign
    const no = (e.phase || 1) > 1 || e.full;
    const m = sign(no ? 'NO VACANCY' : 'VACANCY');
    if (this.face.material !== m) {
      this.face.material = m;
      this.flap = 1;
    }
    this.flap = damp(this.flap || 0, 0, 2, dt);
    this.brd.rotation.set(0.12 * sin(t * 2.3) + this.lean.z * 1.5 + this.flap * 3 * sin(t * 14), 0, -this.lean.x);
    // windows: whichever one is going to open, opens
    this.wn.forEach((w, i) => {
      const mine = s && s.shape && s.shape.t === 'arc' && (s.flip ? i === 0 : i === 1),
        op = mine && (hot(e) || e.st === 'act') ? 1.75 : lo > 0.4 ? 0.3 : 1.15 + 0.05 * sin(t * 2 + i);
      w.o = damp(w.o ?? 1, op, 18, dt);
      w.sh.forEach((q, j) => (q.rotation.y = (j ? 1 : -1) * (PI - 1.75 - w.o) * 1.0));
      const c = lo > 0.4 ? 0.62 : mine ? 1.2 : 1;
      w.cu.forEach((q, j) => (q.position.x = (j ? 1 : -1) * (c - 1) * 0.12));
    });
    this.who.position.x = 0.07 * sin(t * 0.6) + clamp(this.v.x * 0.02, -0.08, 0.08);
    this.who.position.y = e.st === 'glint' ? 0.05 : 0.02 * sin(t * 1.3);
    this.who.visible = !(t % 7.3 > 6.2);
    this.dr.rotation.y = damp(this.dr.rotation.y, ln || (disc && wait) ? -1.9 : 0.0, 16, dt);
    // legs. One of them comes down where you are
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    const far = stomp && e.atk.shape ? e.atk.shape : null;
    if (stomp && e.st === 'pre' && e.t < 0.05) this.pick = null;
    if (far && this.pick == null) {
      let b = 9e9;
      this.ft.f.forEach((f, i) => {
        const d = hypot(f.p.x - far.x, f.p.z - far.z);
        if (d < b) ((b = d), (this.pick = i));
      });
    }
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.off[i];
      F.copy(f.p);
      let k = 40;
      if (stomp && i === this.pick && far) {
        const u = e.st === 'glint' ? clamp(e.t / 0.34, 0, 1) : 1;
        F.set(
          lerp(f.p.x, far.x, ease(min(1, u * 1.4))),
          e.st === 'glint' ? 3.0 * (1 - u ** 4) : 0,
          lerp(f.p.z, far.z, ease(min(1, u * 1.4))),
        );
        if (e.st === 'rec' && e.t > 0.45) F.copy(f.p);
        k = e.st === 'glint' ? 50 : 60;
      } else if (stomp && e.st === 'pre' && i < 2) F.y = 0.35 * wait * (i === (t % 1 < 0.5 ? 0 : 1) ? 1 : 0.2);
      if (dead) F.y = this.py;
      const q = follow(this.tl[i], F.x, F.y + this.py, F.z, k, dt),
        sl = this.sl[i];
      sl.position.copy(q);
      sl.rotation.set(0, this.a + (ox ? Math.sign(ox) * 0.35 : PI), 0);
      this.L(ox * 0.55, y + 0.05, oz * 0.5, A);
      B.lerpVectors(A, q, 0.45);
      const out = 0.75 + this.st0 * 0.5 + lo * 0.7;
      B.x += (ox * cos(this.a) + oz * sin(this.a)) * 0.42 * out;
      B.z += (-ox * sin(this.a) + oz * cos(this.a)) * 0.42 * out;
      B.y += 0.35 + lo * 0.6 + max(0, this.st0) * 0.5;
      D.copy(q);
      D.y += 0.2;
      this.lg.leg(i, A, B, D, 0.25, 0.15);
    });
    // arms, out of the windows
    const arc = s && s.shape && s.shape.t === 'arc',
      L0 = arc && s.flip;
    if (arc && !L0) {
      this.hd.multiplyScalar(1.35);
      this.hd.y = lerp(y + 1.7, 1.2, e.st === 'act' || e.st === 'rec' ? 1 : 0.2);
      this.hd.z += 0.7;
      this.dd.y -= e.st === 'act' ? 0.35 : 0;
    } else {
      this.hd.set(1.25, y + 1.75 + 0.06 * sin(t * 2), 1.35);
      this.dd.set(0.35, 0.95, 0.35);
    }
    if (lo > 0.5) {
      this.hd.set(1.4, y + 0.5, 1.5);
      this.dd.set(0.8, -0.5, 0.4);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 13);
    this.L(0.55, y + 1.9, 0.95, A);
    this.L(0.85, y + 2.0, 1.5, B);
    this.lg.leg(5, A, B, this.sword.position, 0.17, 0.11);
    // the broom goes the other way
    const Q = this.b2;
    if (L0) {
      const H = s.shape.a / 2,
        u = e.st === 'act' ? min(1, e.t / 0.07) : e.st === 'rec' ? 1 : 0,
        th = lerp(H * 1.1, -H, u);
      Y.set(sin(th) * 2.0, lerp(1.9, 1.0, u), cos(th) * 1.9);
      E.set(sin(th * 1.15), 0.05 - 0.25 * u, cos(th * 1.15));
    } else {
      Y.set(-1.3, y + 1.55, 1.25);
      E.set(-0.35, 0.95, 0.3 + 0.1 * sin(t * 1.9));
    }
    const k = 1 - Math.exp(-(e.st === 'act' ? 55 : 13) * dt);
    Q.p.lerp(Y, k);
    Q.d.lerp(E, k).normalize();
    this.L(Q.p.x, Q.p.y, Q.p.z, this.br.position);
    const sa = sin(this.a),
      ca = cos(this.a);
    this.br.quaternion.setFromUnitVectors(UP, Y.set(Q.d.x * ca + Q.d.z * sa, Q.d.y, -Q.d.x * sa + Q.d.z * ca).normalize());
    this.L(-0.55, y + 1.9, 0.95, A);
    this.L(-0.9, y + 2.0, 1.5, B);
    this.lg.leg(6, A, B, this.br.position, 0.17, 0.11);
    this.lg.done();
    // the mat, unrolled a long way
    const out = ln && e.atk.shape && (e.st === 'act' || (e.st === 'rec' && !e.atk.hit && e.t < (s.rec || 1) - 0.3));
    this.mk = damp(this.mk || 0, out ? 1 : 0, out ? 60 : 16, dt);
    const len = lerp(1.5, ln && s.shape ? s.shape.len - 0.4 : 9, this.mk);
    for (const [S, w, dy] of [
      [this.mb, 0.42, 0.05],
      [this.mat, 0.33, 0.085],
    ]) {
      // prettier-ignore
      S.set(
        0,
        (u, o) => {
          const z = 0.95 + (len - 0.95) * u + (S === this.mat ? 0.05 * (1 - u) : 0),
            drop = clamp((z - 0.95) / 1.1, 0, 1);
          this.L(0, max(dy, lerp(y + 0.16, dy, ease(drop))) + (this.mk > 0.1 && this.mk < 0.95 ? 0.15 * sin(u * 9 + t * 30) * (1 - this.mk) : 0), z, o); // prettier-ignore
        },
        (u) => (u > 0.97 || u < 0.01 ? w * 0.6 : w),
        0.1,
      );
      S.done();
    }
    if (Math.random() < 0.12 && !dead) this.puff = 1;
  }
}

// ================================================================ The Rest of You
// The same shape as you, because you are the shape it is. It has picked things up on the way, in case any of them were yours
class Rest extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.9;
    const wt = this.m(0xffffff, { vc: 1, shade: 0x2a4f9a, rim: 0xe8fff8, gloss: 0.93 }),
      fm = this.m(0xffffff, { shade: 0x9fd0ea, rim: 0xffffff }),
      arm = this.m(0xffffff, { vc: 1, shade: 0x2f5aa6, rim: 0xe8fff8, gloss: 0.945 });
    const g = ball(1.75, 34, 26),
      p = g.attributes.position,
      n = p.count,
      K = new Float32Array(n * 3),
      c0 = C(0x1668a8),
      c1 = C(0x1fa7b8),
      c2 = C(0x6fe0cf),
      c3 = C(0xe8fff4);
    for (let i = 0; i < n; i++) {
      let x = p.getX(i) / 1.75,
        y = p.getY(i) / 1.75,
        z = p.getZ(i) / 1.75;
      const u = max(0, y);
      // your head, but it breaks forward instead of leaning back
      z += u * u * 0.95 - u * 0.75;
      y = y * (1 + u * 0.42) - max(0, u - 0.72) * 1.9 * 0.6;
      x *= 1 - u * 0.3;
      if (y < 0) y *= 0.8;
      p.setXYZ(i, x * 1.75, y * 1.75, z * 1.75);
      const w = y + 0.12 * sin(x * 6 + z * 3),
        c = w > 0.98 ? c3 : w > 0.5 ? c2 : w > -0.1 ? c1 : c0;
      K.set([c.r, c.g, c.b], i * 3);
    }
    g.computeVertexNormals();
    g.setAttribute('aC', new THREE.BufferAttribute(K, 3));
    this.hdm = new THREE.Group();
    this.g.add(this.hdm);
    this.hdm.add(part(g, wt, {}));
    // the crest, coming over
    const L = [];
    for (let i = 0; i < 15; i++) {
      const a = (i - 7) / 7,
        r = 0.34 - abs(a) * 0.12 + 0.05 * sin(i * 2.7);
      L.push(
        ball(r, 9, 7).translate(a * 1.12, 1.98 - a * a * 0.95 + 0.08 * sin(i * 3.1), 0.52 - a * a * 0.55 + 0.1 * cos(i * 2)),
      );
    }
    this.foam = part(merge(L), fm, {});
    this.hdm.add(this.foam);
    const e0 = this.m(0xe9ff4d, { glow: 1, gloss: 0.92 }),
      dk = this.m(0x0d1840, { glow: 1 }),
      ld = this.m(0x1fa7b8, { shade: 0x1b5a9a, rim: 0xc8fff0 });
    this.ey = [-1, 1].map((k) => {
      const e = part(ball(0.43, 18, 14), e0, {
        p: [0.72 * k, 0.16, 1.36],
        r: [-0.05, 0.42 * k, 0],
        s: [1, 0.95, 0.62],
        sh: false,
      });
      const q = part(ball(0.2, 12, 9), dk, { p: [-0.05 * k, -0.02, 0.33], s: [1, 1.15, 0.6], out: false, sh: false });
      e.add(q);
      e.add(part(ball(0.07, 8, 6), this.m(0xffffff, { glow: 1 }), { p: [-0.05 * k + 0.08, 0.1, 0.43], out: false, sh: false }));
      const l = part(new THREE.SphereGeometry(0.47, 18, 10, 0, TAU, 0, PI / 2), ld, { sh: false });
      l.rotation.order = 'ZXY';
      l.rotation.z = -0.3 * k; // worried
      e.add(l);
      e.lid = l;
      e.pu = q;
      this.hdm.add(e);
      return e;
    });
    this.arms = this.strands(10, 12, 9, arm);
    for (let i = 0; i < 10; i++) {
      const T = this.arms;
      for (let k = 0; k <= T.S; k++) {
        const u = k / T.S,
          c = u > 0.86 ? c3 : u > 0.6 ? c2 : u > 0.25 ? c1 : c0;
        for (let r = 0; r < T.R; r++) T.col.set([c.r, c.g, c.b], ((i * (T.S + 1) + k) * T.R + r) * 3);
      }
    }
    this.arms.geo.attributes.aC.needsUpdate = true;
    this.al = Array.from({ length: 10 }, tipLag);
    this.tip = Array.from({ length: 10 }, () => {
      const b = part(
        merge([ball(0.2, 8, 6), ball(0.15, 8, 6).translate(0.18, 0.02, 0.06), ball(0.13, 8, 6).translate(-0.14, 0.05, 0.1)]),
        fm,
        {},
      );
      this.w.add(b);
      return b;
    });
    // things it has picked up
    const st = this.m(0xffe2a0, { shade: 0xc9772f }),
      rd = this.m(0xff3b2f, { shade: 0x9a1440 }),
      ye = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.94 }),
      wd = this.m(0xb8643e, { shade: 0x6a2f3a }),
      pk = this.m(0xff7fb4, { shade: 0xa8205e }),
      cr = this.m(0xfff1d8, { shade: 0xc9a0b8 });
    const T = [
      (o) => o.add(part(lathe([[0, 0.5], [0.08, 0.44], [0.3, 0.2], [0.62, 0], [0.56, -0.04], [0, 0.02]], 14), st, {}), part(cyl(0.29, 0.32, 0.1, 12, 0, 0.17, 0), rd, { out: false })), // prettier-ignore
      (o) => o.add(part(lathe([[0, 0], [0.26, 0.02], [0.3, 0.2], [0.16, 0.36], [0.07, 0.4], [0, 0.46]], 12), ye, {}), part(new THREE.TorusGeometry(0.2, 0.035, 6, 14, PI), ye, { p: [0, 0.3, 0] })), // prettier-ignore
      (o) => o.add(part(new THREE.SphereGeometry(0.42, 12, 8, 0, TAU, PI / 2, PI / 2).scale(0.6, 0.6, 1.2), this.m(0xff3b2f, { shade: 0x9a1440, side: THREE.DoubleSide }), {}), part(cyl(0.03, 0.03, 0.7, 5, 0, 0.3, 0), wd, {})), // prettier-ignore
      (o) =>
        o.add(part(ball(0.3, 12, 8).scale(0.6, 0.35, 1.1), wd, {}), part(box(0.3, 0.05, 0.08, 0, 0.1, 0.1), pk, { out: false })),
      (o) => o.add(part(merge([box(0.5, 0.08, 0.5, 0, 0, 0), box(0.5, 0.6, 0.07, 0, 0.32, -0.22), box(0.07, 0.4, 0.07, 0.2, -0.22, 0.2), box(0.07, 0.4, 0.07, -0.2, -0.22, 0.2)]), cr, {})), // prettier-ignore
    ];
    this.th = T.map((f, i) => {
      const o = new THREE.Group();
      f(o);
      o.scale.setScalar(1.15);
      this.hdm.add(o);
      o.k = [[-1.05, 1.5, -0.5, 0.5], [1.25, 1.15, -0.45, -0.6], [-1.5, 0.35, -0.55, 0.9], [1.55, 0.1, 0.1, -1.1], [0.15, 1.75, -1.05, -0.2]][i]; // prettier-ignore
      return o;
    });
    // yours, if it has any
    this.mine = Array.from({ length: 6 }, (_, i) => {
      const b = part(ball(0.2, 12, 9), this.m([0xff5fa8, 0xffc400, 0x7de3ff, 0x9be04a, 0xff7a4a, 0xc9a0ff][i], { gloss: 0.9, glow: 0.4 }), {}); // prettier-ignore
      this.w.add(b);
      return b;
    });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.h2 = V(-1.6, 1.2, 1.0);
  }
  body(e, dt, dead) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      wait = e.st === 'pre' ? clamp(e.t / (s.pre || 0.5), 0, 1) : e.st === 'glint' ? 1 : 0,
      sp = hypot(this.v.x, this.v.z),
      run = clamp((sp - 5) / 6, 0, 1),
      disc = s && s.shape && s.shape.t === 'disc',
      slam = disc && (e.st === 'act' || (e.st === 'rec' && e.t < 0.25)) ? 1 : 0;
    this.sl = damp(this.sl || 0, slam ? 1 : disc ? -0.45 * wait : 0, slam ? 40 : 9, dt);
    const y = 1.75 - lo * 0.95 - this.sl * 0.75 + 0.1 * sin(t * 1.5),
      br = 1 + 0.03 * sin(t * 1.5);
    this.hdm.position.set(0, y, 0);
    this.hdm.rotation.set(
      0.06 * sin(t * 0.9) + this.sl * 0.35 + run * 0.32 + lo * 0.12,
      0.08 * sin(t * 0.6),
      0.05 * sin(t * 1.1),
    );
    this.hdm.scale.set(br + this.sl * 0.14, (1 / br) * (1 - this.sl * 0.16), br + this.sl * 0.1);
    this.foam.position.y = 0.05 * sin(t * 3);
    this.foam.rotation.z = 0.05 * sin(t * 1.9);
    // it looks at you the whole time
    const ld = t % 4.6 < 0.16 ? 1.6 : e.st === 'kneel' ? -0.5 : lo > 0.4 ? 0.2 : e.st === 'glint' ? -0.95 : hot(e) ? -0.7 : -0.42;
    this.ey.forEach((q, i) => {
      q.lid.rotation.x = damp(q.lid.rotation.x, ld, 20, dt);
      q.pu.position.x = (i ? -0.05 : 0.05) + 0.05 * sin(t * 0.7);
    });
    this.th.forEach((o, i) => {
      const [x, yy, z, r] = o.k;
      o.position.set(x, yy + 0.07 * sin(t * 1.6 + i * 2), z);
      o.rotation.set(0.25 * sin(t * 0.9 + i), r + 0.2 * sin(t * 0.7 + i * 3), r * 0.6 + 0.12 * sin(t * 1.3 + i));
    });
    // eight that hold it up, and two for you
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * TAU + 0.12 * sin(t * 0.7),
        r = (2.05 + 0.16 * sin(t * 1.3 + i * 1.7) + lo * 0.5 + this.sl * 0.5) * (1 - run * 0.1);
      this.L(sin(a) * 0.95, y - 0.55, cos(a) * 0.95, A);
      this.L(sin(a) * r * 1.02, y - 0.25 - 0.3 * abs(sin(t + i)), cos(a) * r * 1.02, B);
      this.L(sin(a) * r, 0.14, cos(a) * r, F);
      const q = follow(this.al[i], F.x, max(0.12, 0.14 + this.py), F.z, 7, dt);
      E.set(lerp(B.x, q.x, 0.8), 0.1, lerp(B.z, q.z, 0.8));
      this.arms.bez(i, A, B, E, q, 0.62, 0.16, 0.8);
      this.tip[i].position.copy(q);
      this.tip[i].rotation.y = a + t * 0.2;
    }
    const arc = s && s.shape && s.shape.t === 'arc',
      ln = s && s.shape && s.shape.t === 'line' && !s.fan && !s.gallop && !s.surf;
    let k = e.st === 'act' ? 50 : 12;
    const X = this.hd,
      Z = this.h2;
    if (arc) {
      // one side and then the other
      const H = s.shape.a / 2,
        f = s.flip ? -1 : 1,
        u = e.st === 'act' ? min(1, e.t / 0.07) : e.st === 'rec' ? 1 : 0,
        th = lerp(-H * 1.1, H, u) * f,
        q = s.flip ? Z : X,
        o = s.flip ? X : Z;
      Y.set(sin(th) * s.shape.r * 0.8, 1.0 + 0.5 * wait * (1 - u), cos(th) * s.shape.r * 0.8);
      q.lerp(Y, 1 - Math.exp(-k * dt));
      o.lerp(Y.set(s.flip ? 1.9 : -1.9, 1.3, 1.2), 1 - Math.exp(-9 * dt));
    } else if (ln && s.shape) {
      const out = e.st === 'act' || (e.st === 'rec' && !e.atk.hit && e.t < (s.rec || 1) - 0.35);
      Y.set(0.2, out ? 0.6 : 1.6, out ? s.shape.len - 0.5 : 0.9 - 0.5 * wait);
      X.lerp(Y, 1 - Math.exp(-(out ? 60 : 12) * dt));
      Z.lerp(Y.set(-1.9, 1.4, 1.0), 1 - Math.exp(-9 * dt));
    } else {
      // held out, for a cuddle
      const up = disc || (s && !s.gallop) ? 1.9 * wait : 0;
      X.lerp(Y.set(2.0 + 0.1 * sin(t * 1.4), 1.25 + up + 0.12 * sin(t * 1.7) - slam, 1.35 + run), 1 - Math.exp(-9 * dt));
      Z.lerp(Y.set(-2.0 - 0.1 * sin(t * 1.6), 1.25 + up + 0.12 * sin(t * 1.9 + 1) - slam, 1.35 + run), 1 - Math.exp(-9 * dt));
    }
    if (lo > 0.4) {
      X.lerp(Y.set(1.5, 0.3, 1.9), 0.1);
      Z.lerp(Y.set(-1.5, 0.3, 1.9), 0.1);
    }
    [X, Z].forEach((h, j) => {
      const i = 8 + j,
        d = j ? -1 : 1;
      this.L(1.15 * d, y - 0.15, 0.55, A);
      this.L(h.x, h.y, h.z, F);
      const q = follow(this.al[i], F.x, F.y, F.z, e.st === 'act' ? 60 : 22, dt);
      this.L(lerp(1.15 * d, h.x, 0.35) + 0.75 * d, y + 0.35, lerp(0.55, h.z, 0.35), B);
      E.lerpVectors(B, q, 0.65);
      E.y += 0.1;
      this.arms.bez(i, A, B, E, q, 0.5, 0.24, 0.9);
      this.tip[i].position.copy(q);
      this.tip[i].scale.setScalar(1.7);
      if (!j) this.sword.position.copy(q);
    });
    this.sword.quaternion.setFromAxisAngle(UP, 0);
    this.arms.done();
    const N = (e.kept || []).length;
    this.mine.forEach((b, i) => {
      b.visible = i < N && !dead;
      const a = t * 0.8 + (i / max(1, N)) * TAU;
      this.L(sin(a) * 2.0, y + 1.5 + 0.2 * sin(t * 2 + i), cos(a) * 1.6 - 0.2, b.position);
    });
  }
}
QT.identity();
void Rig;
Object.assign(RIGS, {
  hop: (s) => new Hop(s),
  brolly: (s) => new Brolly(s),
  splice: (s) => new Splice(s),
  moor: (s) => new Moor(s),
  skim: (s) => new Skim(s),
  bellow: (s) => new Bellow(s),
  limp: (s) => new Limp(s),
  ditto: (s) => new Ditto(s),
  horse: (s) => new Horse(s),
  pen: (s) => new Pen(s),
  house: (s) => new House(s),
  rest: (s) => new Rest(s),
});
Object.assign(INKCOL, { hop: 0xff5a3c, brolly: 0xff3f6b, splice: 0xf0b04e, moor: 0x7a94d8, skim: 0x4a90ff, bellow: 0xb04ad0, limp: 0xff8a3c, ditto: 0x7de3ff, horse: 0xff6a70, pen: 0xff4a2e, house: 0x9fe0c8, rest: 0x23b7c9 }); // prettier-ignore
