// The new bodies: ten small ones, three who come back, and the one who poles the ferry. Same rules as rigs.js: shell, straw, string,
// tentacle, bell; feet are planted, everything hanging is late, and nothing has a skeleton anybody would recognise.
import * as THREE from 'three';
import { V, part, Strands, Feet, clamp, lerp, damp, TAU, lathe, ball, bladeGeo, merge } from './gfx.js';
import { RIGS, INKCOL, Foe, legsOff, tipLag, follow } from './rigs.js';
import { WIDE, carry } from './wideblades.js';
const { sin, cos, PI, abs, max, min, hypot } = Math;
const _w = V(),
  _u = V(),
  _v = V(),
  _q = new THREE.Quaternion(),
  UP = V(0, 1, 0),
  cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  tor = (r, t, arc = TAU, n = 20) => new THREE.TorusGeometry(r, t, 7, n, arc);
// something with a spine you can bend: moves the points of a shape once, when it is made
const bend = (g, f) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    _w.fromBufferAttribute(p, i);
    f(_w);
    p.setXYZ(i, _w.x, _w.y, _w.z);
  }
  g.computeVertexNormals();
  return g;
};
// a limb that bends instead of having a knee. k: where the bend goes
const _s = V();
const soft = (S, i, a, k, b, r0, r1) => {
  _s.lerpVectors(a, b, 0.5);
  _s.subVectors(k, _s).multiplyScalar(0.34).add(k);
  S.bez(i, a, _s, _s, b, r0, r1, 0.8, 1, 1);
};
class Small extends Foe {
  // an eye with a lid. Returns the ball; o: size, white, pupil
  eye(to, x, y, z, r, o = {}) {
    const e = part(ball(r, 14, 10), this.m(o.c ?? 0xfff6e2, { glow: 0.65 }), { p: [x, y, z], sh: false });
    e.add(part(ball(r * 0.48, 10, 8), this.m(o.p ?? 0x1c0a26, { glow: 1 }), { p: [0, 0, r * 0.68], out: false, sh: false }));
    to.add(e);
    return e;
  }
  walk(e, dt) {
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
  }
  // one leg: from (x, y, z) in body space, a knee out at k, down to planted foot i
  leg(i, f, hx, hy, hz, kx, ky, kz, r0, r1) {
    this.L(hx, hy, hz, this._a);
    this.L(kx, ky, kz, this._b);
    _w.copy(f.p);
    _w.y += this.py + r1;
    soft(this.lg, i, this._a, this._b, _w, r0, r1);
  }
  arm(i, x, y, z, ex, ey, ez, r = 0.09) {
    this.L(x, y, z, this._a);
    this.L(ex, ey, ez, this._b);
    soft(this.lg, i, this._a, this._b, this.sword.position, r, r * 0.65);
  }
  wound(e) {
    return e.st === 'pre' || e.st === 'glint';
  }
}
const blink = (t, k = 0) => ((t + k) % 3.9 < 0.13 ? 0.12 : 1);

// ---------------------------------------------------------------- a heap of blankets with somebody under it
class Doze extends Small {
  constructor(s) {
    super(s);
    this.R = 1.15;
    const bl = this.m(0x6a7bff, { shade: 0x2c2f9a, rim: 0xd0dcff, gloss: 0.97 }),
      sk = this.m(0xffc9a0, { shade: 0xc0605a, gloss: 0.95 });
    const g = bend(ball(0.95, 26, 16), (p) => {
      const a = Math.atan2(p.x, p.z),
        low = clamp(0.35 - p.y, 0, 1);
      p.multiplyScalar(1);
      p.x *= 1.05 + 0.16 * low * (1 + 0.5 * sin(a * 7));
      p.z *= 1.0 + 0.16 * low * (1 + 0.5 * sin(a * 7));
      p.y = max(-0.5, p.y * 0.86);
    });
    this.bd = this.add(g, bl, { p: [0, 0.62, 0] });
    // the stripes on it
    for (let i = 0; i < 2; i++)
      this.bd.add(part(tor(0.9 - i * 0.24, 0.05), this.m(0xfff4dc), { p: [0, 0.02 + i * 0.3, 0], r: [PI / 2, 0, 0], s: [1.09, 1.05, 1.4], sh: false })); // prettier-ignore
    this.nose = part(
      bend(ball(0.3, 14, 10), (p) => p.z > 0 && (p.z *= 1.5)),
      sk,
      { p: [0, 0.02, 0.86], s: [1.15, 0.8, 1] },
    );
    this.bd.add(this.nose);
    this.ey = [-1, 1].map((k) => this.eye(this.bd, 0.27 * k, 0.24, 0.8, 0.15));
    // a nightcap, and the end of it, which goes up and down
    this.cap = part(new THREE.ConeGeometry(0.42, 0.75, 14), this.m(0xff5f7a, { shade: 0x9a1a5a }), { p: [0, 0.86, 0.1], r: [-0.25, 0, 0] }); // prettier-ignore
    this.bd.add(this.cap);
    this.lg = this.strands(6, 13, 6, sk);
    this.ft = new Feet(legsOff(4, 0.95), { step: 0.6, T: 0.13, lift: 0.26, max: 2 });
    this.tail = this.strands(1, 10, 7, this.m(0xff5f7a, { shade: 0x9a1a5a }));
    this.pom = this.add(ball(0.15, 10, 8), this.m(0xfff4dc), { to: this.w, sh: false });
    this.pl = tipLag();
    this.sword = this.blade(1.65, 0.24, 0.12, 0xfff6e2, { grip: 0.5 });
    this.z = 0;
  }
  body(e, dt) {
    const t = this.t,
      s = !!e.asleep,
      lo = this.low * 0.3,
      br = s ? 0.07 * sin(t * 1.6) : 0.03 * sin(t * 4);
    this.up = damp(this.up || 0, s ? 0 : 1, 7, dt);
    this.bd.position.y = 0.42 + 0.34 * this.up - lo;
    this.bd.scale.set(1 + br * 0.6, (s ? 0.9 : 1.02) + br, 1 + br * 0.6);
    this.bd.rotation.x = this.wound(e) ? -0.24 : e.st === 'act' ? 0.3 : 0.05;
    this.ey.forEach(
      (q, i) => (q.scale.y = damp(q.scale.y, s ? 0.05 : blink(t, i * 0.02) * (e.st === 'glint' ? 1.25 : 1), 16, dt)),
    );
    this.nose.scale.setScalar(1 + (s ? 0.14 * max(0, sin(t * 1.6)) : 0));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i],
        u = this.up;
      this.leg(i, f, x * 0.5, 0.5 * u + 0.1, z * 0.5, x * lerp(0.7, 1.2, u), 0.12 + 0.5 * u - lo, z * lerp(0.7, 1.2, u), 0.12 * (0.4 + 0.6 * u), 0.05 * (0.4 + 0.6 * u)); // prettier-ignore
    });
    if (s) {
      // it holds on to it in its sleep, like a hot water bottle
      this.hd.set(0.75, 0.3, 0.5);
      this.dd.set(-0.9, 0.12, 0.5);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 15);
    this.arm(4, 0.5, 0.75 - lo, 0.45, 1.1, 0.95 - lo, 0.3, 0.12);
    this.L(-0.5, 0.7 - lo, 0.45, this._a);
    this.L(-1.0, 0.85 - lo, 0.4, this._b);
    this.L(-0.75, 0.4 + 0.05 * sin(t * 2), 0.8, _w);
    soft(this.lg, 5, this._a, this._b, _w, 0.12, 0.09);
    this.lg.done();
    this.L(0, this.bd.position.y + 1.12, -0.12, this._a);
    this.L(0.35 * sin(t * 1.1), this.bd.position.y + 0.95 + (s ? 0.12 * sin(t * 1.6) : 0), -0.75, _w);
    const p = follow(this.pl, _w.x, _w.y, _w.z, 7, dt);
    _u.lerpVectors(this._a, p, 0.5).y += 0.35;
    this.tail.bez(0, this._a, _u, _u, p, 0.14, 0.05);
    this.tail.done();
    this.pom.position.copy(p);
  }
}
// ---------------------------------------------------------------- a barrel, and the arms and legs that come out of it
class Cask extends Small {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const wd = this.m(0xe0823c, { shade: 0x8a3324, gloss: 0.97 }),
      ir = this.m(0x3b2a7a, { shade: 0x1a1040, gloss: 0.95 }),
      sk = this.m(0x37c6b0, { shade: 0x156a7a, gloss: 0.95 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.ro = new THREE.Group();
    this.bd.add(this.ro);
    const g = lathe(
      [
        [0, -0.62],
        [0.44, -0.62],
        [0.56, -0.3],
        [0.6, 0],
        [0.56, 0.3],
        [0.44, 0.62],
        [0, 0.62],
      ],
      14,
    );
    this.ro.add(part(g, wd, {}));
    for (const [y, r] of [[-0.4, 0.545], [0.4, 0.545], [0, 0.61]]) this.ro.add(part(tor(r, 0.045), ir, { p: [0, y, 0], r: [PI / 2, 0, 0], sh: false })); // prettier-ignore
    // the bung, and what looks out of it
    this.bg = part(cyl(0.2, 0.2, 0.12, 14), ir, { p: [0, 0.06, 0.58], r: [PI / 2, 0, 0], sh: false });
    this.ro.add(this.bg);
    this.e0 = this.eye(this.ro, 0, 0.06, 0.62, 0.15);
    this.lg = this.strands(5, 13, 6, sk);
    this.ft = new Feet(legsOff(4, 0.62), { step: 0.5, T: 0.1, lift: 0.28, max: 2 });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.rl = 0;
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s.tumble,
      roll = (s && (e.st === 'glint' || e.st === 'act')) || (e.wbowl && e.st === 'stag'),
      sp = hypot(this.v.x, this.v.z);
    this.u = damp(this.u || 0, roll ? 1 : e.st === 'pre' && s ? 0.55 : 0, 14, dt);
    if (e.wbowl && e.st !== 'stag') e.wbowl = 0;
    this.rl += dt * (roll ? 8 + sp * 1.6 : 0);
    if (!roll) this.rl = damp(this.rl % TAU, 0, 10, dt);
    this.bd.position.y = lerp(1.05 + 0.05 * sin(t * 5) - this.low * 0.4, 0.6, this.u);
    // it lies down on its side to do it
    this.ro.rotation.set(0, 0, 0);
    this.ro.quaternion.setFromAxisAngle(_w.set(1, 0, 0), this.rl * this.u + (this.wound(e) ? -0.3 : 0.06) * (1 - this.u)); // prettier-ignore
    this.ro.quaternion.multiply(_q.setFromAxisAngle(_u.set(0, 0, 1), (PI / 2) * this.u));
    this.e0.scale.y = damp(this.e0.scale.y, roll ? 0.1 : blink(t), 20, dt);
    this.walk(e, dt);
    const k = 1 - this.u;
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.L(x * 0.5, this.bd.position.y - 0.45 * k, z * 0.5, this._a);
      this.L(x * 1.2, 0.5 * k + 0.3, z * 1.2, this._b);
      _w.copy(f.p).lerp(this._a, this.u);
      _w.y += 0.05;
      soft(this.lg, i, this._a, this._b.lerp(this._a, this.u), _w, 0.1 * (0.15 + 0.85 * k), 0.045 * (0.15 + 0.85 * k));
    });
    // one arm, waving about over the top
    this.L(0.2, this.bd.position.y + 0.5, 0, this._a);
    this.L(0.75 * k + 0.1, this.bd.position.y + 0.95 * k, 0.1, this._b);
    this.L((0.6 + 0.15 * sin(t * 4)) * k, this.bd.position.y + (1.25 + 0.12 * sin(t * 6)) * k, 0.4 * k, _w);
    soft(this.lg, 4, this._a, this._b, _w, 0.09 * (0.1 + k), 0.06 * (0.1 + k));
    this.lg.done();
    this.L(0, this.bd.position.y + 0.9, 0.2, this.sword.position);
  }
}
// ---------------------------------------------------------------- two peas
const peaBody = (r, m, m2) => {
  const g = new THREE.Group();
  g.add(part(ball(r, 18, 12), m, { s: [1, 0.96, 1] }));
  g.add(part(new THREE.ConeGeometry(r * 0.34, r * 0.9, 5), m2, { p: [0, r * 1.1, 0], r: [0, 0, 0.35] }));
  return g;
};
class Pea extends Small {
  constructor(s) {
    super(s);
    this.R = 0.55;
    this.bd = peaBody(0.31, this.m(0x9be04a, { shade: 0x3c8a3a, rim: 0xf0ffc0, gloss: 0.93 }), this.m(0x2f8a4a));
    this.g.add(this.bd);
    this.e0 = this.eye(this.bd, 0, 0.05, 0.24, 0.13);
    this.lg = this.strands(4, 6, 5, this.m(0x2f8a4a));
    this.ft = new Feet(legsOff(3, 0.34), { step: 0.34, T: 0.075, lift: 0.26, max: 2 });
    this.sword = this.blade(0.85, 0.1, 0.1);
  }
  body(e, dt) {
    const t = this.t;
    this.bd.position.y = 0.58 + 0.07 * abs(sin(t * 9)) - this.low * 0.25;
    this.bd.rotation.x = this.wound(e) ? -0.3 : e.st === 'act' ? 0.5 : 0.1;
    this.e0.scale.y = blink(t);
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.4, 0.42, z * 0.4, x * 1.25, 0.42, z * 1.25, 0.055, 0.025);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 24);
    this.arm(3, 0.16, 0.6, 0.05, 0.42, 0.72, 0.05, 0.05);
    this.lg.done();
  }
}
class Pod extends Small {
  constructor(s) {
    super(s);
    this.R = 0.85;
    const sh = this.m(0x3fae5a, { shade: 0x176a58, rim: 0xd8ffb0, side: THREE.DoubleSide, gloss: 0.96 }),
      pe = this.m(0x9be04a, { shade: 0x3c8a3a, rim: 0xf0ffc0, gloss: 0.93 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    // two halves of a pod, and two people who are not getting on
    const half = (k) => {
      const g = new THREE.SphereGeometry(0.62, 22, 10, k > 0 ? 0 : PI, PI, 0, PI);
      return part(
        bend(g, (p) => ((p.y *= 1.35), (p.x *= 0.95), (p.z *= 0.8), (p.x += 0.1 * k * (1 - (p.y / 0.84) ** 2)))),
        sh,
        {},
      );
    };
    this.hv = [-1, 1].map((k) => {
      const h = new THREE.Group();
      h.add(half(k));
      this.bd.add(h);
      return h;
    });
    this.ps = [0.33, -0.33].map((y) => {
      const g = peaBody(0.34, pe, this.m(0x2f8a4a));
      g.children[1].visible = false;
      g.position.set(0, y, 0.12);
      this.bd.add(g);
      g.userData.e = this.eye(g, 0, 0.03, 0.28, 0.13);
      return g;
    });
    this.bd.add(part(new THREE.ConeGeometry(0.1, 0.5, 6), this.m(0x176a58), { p: [0.05, 1.0, 0], r: [0, 0, -0.4] }));
    this.lg = this.strands(4, 13, 5, this.m(0x176a58));
    this.ft = new Feet(legsOff(4, 0.6), { step: 0.5, T: 0.11, lift: 0.3, max: 2 });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      w = this.wound(e),
      y = 1.12 + 0.05 * sin(t * 4) - this.low * 0.35 - (w ? 0.18 : 0);
    this.bd.position.y = y;
    this.bd.rotation.set(w ? -0.2 : e.st === 'act' ? 0.35 : 0.05, 0, 0.09 * sin(t * 3.1));
    const o = damp(this.o || 0, w ? 0.55 : this.low > 0.3 ? 0.5 : 0.22 + 0.05 * sin(t * 2.3), 12, dt);
    this.o = o;
    this.hv.forEach((h, i) => (h.rotation.y = (i ? 1 : -1) * o));
    this.ps.forEach((p, i) => {
      p.position.x = 0.06 * sin(t * 7 + i * PI);
      p.rotation.y = 0.35 * sin(t * 1.7 + i * 2.2);
      p.userData.e.scale.y = blink(t, i * 1.4);
    });
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.4, y - 0.6, z * 0.4, x * 1.3, y - 0.35, z * 1.3, 0.075, 0.03);
    });
    this.lg.done();
    this.L(0, y + 1.0, 0.2, this.sword.position);
  }
}
// ---------------------------------------------------------------- somebody soft, in a pot that is not theirs
class Crock extends Small {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const sk = this.m(0xff8fb8, { shade: 0xa02a78, rim: 0xffe0ee, gloss: 0.92 }),
      cl = this.m(0xf4ead8, { shade: 0xb98a9a, gloss: 0.96 }),
      bl = this.m(0x3a5fd0, { shade: 0x1c2a80 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.sf = part(
      bend(ball(0.5, 20, 14), (p) => p.y < 0 && (p.y *= 0.8)),
      sk,
      { p: [0, 0.6, 0.05] },
    );
    this.bd.add(this.sf);
    this.ey = [-1, 1].map((k) => {
      const g = new THREE.Group();
      g.position.set(0.18 * k, 0.86, 0.38);
      g.add(part(cyl(0.045, 0.06, 0.36, 7), sk, { p: [0, 0.1, 0], r: [0.3, 0, -0.2 * k], sh: false }));
      this.bd.add(g);
      return this.eye(g, 0.04 * k, 0.34, 0.06, 0.13);
    });
    this.pot = new THREE.Group();
    this.pot.position.set(0, 0.62, -0.12);
    this.bd.add(this.pot);
    this.pot.add(
      part(lathe([[0, 0.98], [0.34, 0.96], [0.4, 0.86], [0.36, 0.74], [0.62, 0.48], [0.74, 0.1], [0.66, -0.26], [0.5, -0.36], [0.44, -0.3]], 18), cl, {}), // prettier-ignore
      part(tor(0.66, 0.04), bl, { p: [0, 0.4, 0], r: [PI / 2, 0, 0], sh: false }),
      part(tor(0.73, 0.03), bl, { p: [0, 0.02, 0], r: [PI / 2, 0, 0], sh: false }),
    );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      this.pot.add(part(ball(0.07, 8, 6), bl, { p: [sin(a) * 0.71, 0.21, cos(a) * 0.71], sh: false, out: false }));
    }
    // the crack, for when there is one
    this.ck = [0, 1, 2].map((i) => {
      const q = part(new THREE.BoxGeometry(0.05, 0.34, 0.03), this.m(0x1c0a26, { glow: 1 }), { p: [0.18 + 0.11 * (i % 2), 0.45 - i * 0.24, 0.6 + 0.02 * i], r: [-0.3, 0.3, i % 2 ? 0.6 : -0.5], out: false, sh: false }); // prettier-ignore
      this.pot.add(q);
      return q;
    });
    this.lg = this.strands(8, 13, 6, sk);
    this.ft = new Feet(legsOff(6, 0.82), { step: 0.45, T: 0.11, lift: 0.2, max: 3 });
    this.sword = this.blade(1.3, 0.2, 0.05, 0xfff6e2, { grip: 0.4 });
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.25,
      on = e.pot > 0;
    this.bd.position.y = 0.05 * sin(t * 3) - lo;
    this.bd.rotation.x = this.wound(e) ? -0.2 : e.st === 'act' ? 0.25 : 0;
    this.pk = damp(this.pk ?? 1, on ? 1 : 0, 18, dt);
    this.pot.visible = this.pk > 0.05;
    this.pot.scale.setScalar(max(0.01, this.pk));
    this.ck.forEach((q) => (q.visible = e.pot === 1));
    const run = on ? 0 : 0.12 * abs(sin(t * 12));
    this.sf.scale.set(1 + (on ? 0 : 0.12) - run * 0.4, 1 + run, 1);
    this.sf.position.y = 0.6 + run;
    this.ey.forEach((q, i) => {
      q.scale.y = blink(t, i * 0.05) * (on ? 1 : 1.25);
      q.parent.rotation.z = 0.12 * sin(t * 2 + i * 2);
      q.parent.position.y = 0.86 + (on ? 0 : 0.1);
    });
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.L(x * 0.42, 0.42 - lo, z * 0.42, this._a);
      this.L(x * 1.05, 0.5 - lo, z * 1.05, this._b);
      _w.copy(f.p);
      _w.y += this.py + 0.03;
      _u.lerpVectors(this._b, _w, 0.75);
      this.lg.bez(i, this._a, this._b, _u, _w, 0.13, 0.04);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 16);
    this.arm(6, 0.4, 0.62 - lo, 0.3, 0.98, 0.85 - lo, 0.25, 0.11);
    this.L(-0.4, 0.6 - lo, 0.3, this._a);
    this.L(-0.95, 0.75 - lo, 0.35, this._b);
    this.L(-0.62, 0.42 + 0.06 * sin(t * 2.4), 0.72, _w);
    soft(this.lg, 7, this._a, this._b, _w, 0.11, 0.07);
    this.lg.done();
  }
}
// ---------------------------------------------------------------- tall, damp, and carrying more than it can manage
class Ladler extends Small {
  constructor(s) {
    super(s);
    this.R = 1.05;
    const st = this.m(0xff7a3c, { shade: 0xa02a3a, rim: 0xffe0a0, gloss: 0.96 }),
      wh = this.m(0xfff4e4, { shade: 0xd890a8 });
    this.bd = this.add(lathe([[0, 0.62], [0.2, 0.58], [0.34, 0.34], [0.3, 0.02], [0.46, -0.44], [0.4, -0.5], [0, -0.44]], 16), st, { p: [0, 1.25, 0] }); // prettier-ignore
    // an apron, and a hat that has fallen over
    this.bd.add(part(new THREE.SphereGeometry(0.44, 14, 8, PI * 0.18, PI * 0.64, PI * 0.42, PI * 0.3), wh, { p: [0, -0.02, 0.02], s: [1.06, 1.3, 1.08], sh: false })); // prettier-ignore
    this.hat = new THREE.Group();
    this.hat.position.set(0, 0.58, 0);
    this.hat.add(part(cyl(0.25, 0.24, 0.16, 14), wh, { p: [0, 0.04, 0] }), part(ball(0.3, 14, 10), wh, { p: [0.08, 0.26, -0.03], s: [1.12, 0.72, 1] })); // prettier-ignore
    this.bd.add(this.hat);
    this.ey = [-1, 1].map((k) => this.eye(this.bd, 0.15 * k, 0.24, 0.27, 0.12));
    this.lg = this.strands(5, 13, 6, this.m(0x7a1d49));
    this.ft = new Feet(legsOff(3, 0.6, 0), { step: 0.55, T: 0.13, lift: 0.34, max: 1 });
    this.sword = new THREE.Group();
    const me = this.m(0xd8e4ff, { shade: 0x7a86c8, gloss: 0.92 });
    this.sword.add(
      part(cyl(0.035, 0.045, 1.5, 7), me, { p: [0, 0.55, 0] }),
      part(new THREE.SphereGeometry(0.27, 16, 8, 0, TAU, PI * 0.5, PI * 0.5), this.m(0xd8e4ff, { shade: 0x7a86c8, side: THREE.DoubleSide }), { p: [0, 1.32, 0.2] }), // prettier-ignore
    );
    this.so = part(cyl(0.22, 0.22, 0.03, 14), this.m(0xffb02e, { glow: 0.9 }), { p: [0, 1.28, 0.2], out: false, sh: false });
    this.sword.add(this.so);
    this.w.add(this.sword);
    // the pot it carries about in the other arm
    this.pt = part(lathe([[0, 0], [0.24, 0.02], [0.36, 0.16], [0.34, 0.36], [0.4, 0.4], [0.3, 0.4], [0.28, 0.3], [0, 0.3]], 16), this.m(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.94 }), {}); // prettier-ignore
    this.pt.add(part(cyl(0.29, 0.29, 0.02, 14), this.m(0xffb02e, { glow: 0.9 }), { p: [0, 0.34, 0], out: false, sh: false }));
    this.w.add(this.pt);
    this.pl = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.5,
      z = e.atk && e.atk.s.zones,
      y = 1.25 - lo + 0.05 * sin(t * 2.6);
    this.bd.position.y = y;
    this.bd.rotation.set(this.wound(e) ? -0.25 : e.st === 'act' ? 0.4 : 0.07, 0, 0.07 * sin(t * 1.9));
    this.hat.rotation.z = 0.15 * sin(t * 2.2) - 0.1;
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.04)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, zz] = this.ft.off[i];
      this.leg(i, f, x * 0.4, y - 0.42, zz * 0.4, x * 1.3, y - 0.3, zz * 1.3, 0.085, 0.035);
    });
    if (z) {
      const up = this.wound(e);
      this.hd.set(0.5, up ? 1.5 : 1.3, up ? -0.3 : 0.6);
      this.dd.set(0.05, up ? 0.85 : 0.35, up ? -0.55 : 1);
    } else if (!e.atk) {
      this.hd.set(0.55, 1.0, 0.35);
      this.dd.set(0.25, 0.85, 0.4);
    }
    this.so.visible = !(z && (e.st === 'act' || e.st === 'rec'));
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 14);
    this.arm(3, 0.28, y + 0.1, 0.08, 0.85, y - 0.02, 0.05, 0.085);
    this.L(-0.62, y - 0.42, 0.42, _w);
    const p = follow(this.pl, _w.x, _w.y, _w.z, 14, dt);
    this.pt.position.copy(p);
    this.pt.rotation.set(0.08 * sin(t * 2), this.a, 0.1 * sin(t * 2.7), 'YXZ');
    this.L(-0.28, y + 0.08, 0.08, this._a);
    this.L(-0.95, y - 0.1, 0.1, this._b);
    _w.copy(p);
    _w.y += 0.12;
    soft(this.lg, 4, this._a, this._b, _w, 0.085, 0.06);
    this.lg.done();
  }
}
// ---------------------------------------------------------------- it is mostly drum
class Drum extends Small {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const sk = this.m(0xff4f8b, { shade: 0x8c1a7c, gloss: 0.95 }),
      dr = this.m(0x20b8c8, { shade: 0x155a92, gloss: 0.96 });
    this.dm = new THREE.Group();
    this.g.add(this.dm);
    this.dm.add(part(cyl(0.62, 0.5, 0.72, 20), dr, {}));
    this.sk = part(new THREE.SphereGeometry(0.62, 20, 6, 0, TAU, 0, PI * 0.5), this.m(0xfff4dc, { shade: 0xe0a8b8 }), { p: [0, 0.35, 0], s: [1, 0.16, 1] }); // prettier-ignore
    this.dm.add(this.sk, part(tor(0.62, 0.055, TAU, 26), this.m(0xffc93d, { shade: 0xb5602b }), { p: [0, 0.34, 0], r: [PI / 2, 0, 0] }), part(tor(0.51, 0.05, TAU, 26), this.m(0xffc93d, { shade: 0xb5602b }), { p: [0, -0.34, 0], r: [PI / 2, 0, 0] })); // prettier-ignore
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        b = a + (i % 2 ? 0.26 : -0.26);
      const q = part(cyl(0.02, 0.02, 0.72, 4), this.m(0xfff4dc), {
        p: [sin((a + b) / 2) * 0.585, 0, cos((a + b) / 2) * 0.585],
        out: false,
        sh: false,
      });
      q.rotation.set(0.0, (a + b) / 2, i % 2 ? 0.42 : -0.42, 'YXZ');
      this.dm.add(q);
    }
    // the drummer: a head behind it, just high enough to see over
    this.hdm = this.add(
      bend(ball(0.34, 18, 12), (p) => p.y > 0 && (p.y *= 1.25)),
      sk,
      { p: [0, 1.5, -0.5] },
    );
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.14 * k, 0.12, 0.26, 0.11));
    this.lg = this.strands(6, 13, 6, sk);
    this.ft = new Feet(legsOff(4, 0.78), { step: 0.5, T: 0.12, lift: 0.26, max: 2 });
    this.st2 = [0, 1].map(() => {
      const g = part(cyl(0.03, 0.035, 0.9, 6), this.m(0xffb45a, { shade: 0xa8483c }), { p: [0, 0, 0] });
      g.add(part(ball(0.1, 10, 8), this.m(0xffffff), { p: [0, 0.46, 0], sh: false }));
      this.w.add(g);
      return g;
    });
    this.sword = this.st2[0];
    this.sw = [0, 0];
    this.n = 0;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.4;
    if ((e.beat ?? 9) > (this.b0 ?? 0) + 0.5) {
      this.sw[(this.n = 1 - this.n)] = 1;
      this.hit = 1;
      this.kick(-2.5);
    }
    this.b0 = e.beat ?? 9;
    this.hit = damp(this.hit || 0, 0, 9, dt);
    this.dm.position.set(0, 0.86 - lo, 0.12);
    this.dm.rotation.x = 0.22 + (this.wound(e) ? -0.2 : 0);
    this.sk.scale.y = 0.16 - 0.12 * this.hit;
    this.hdm.position.y = 1.5 - lo + 0.06 * sin(t * 3.6) + 0.1 * this.hit;
    this.hdm.rotation.set(0.12 + 0.2 * this.hit, 0, 0.1 * sin(t * 1.8));
    this.ey.forEach((q, i) => (q.scale.y = this.hit > 0.4 ? 0.15 : blink(t, i * 0.03)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.45, 0.7 - lo, z * 0.45 - 0.1, x * 1.2, 0.72 - lo, z * 1.2, 0.095, 0.04);
    });
    [1, -1].forEach((k, i) => {
      this.sw[i] = max(0, this.sw[i] - dt * 3.4);
      const u = this.sw[i],
        lift = u > 0.75 ? 0 : 0.42 + 0.18 * sin(t * 3 + i * 2) + (this.wound(e) ? 0.4 : 0);
      this.L(0.52 * k, 1.42 - lo + lift * 0.6, 0.02, _w);
      this.st2[i].position.copy(_w);
      _v.set(-k * 0.55, -0.35 + lift * 1.1, 0.7);
      const s = sin(this.a),
        c = cos(this.a);
      _u.set(_v.x * c + _v.z * s, _v.y, -_v.x * s + _v.z * c).normalize();
      this.st2[i].quaternion.setFromUnitVectors(UP, _u);
      this.L(0.26 * k, 1.35 - lo, -0.42, this._a);
      this.L(0.78 * k, 1.4 - lo + lift * 0.3, -0.35, this._b);
      _w.addScaledVector(_u, -0.36);
      soft(this.lg, 4 + i, this._a, this._b, _w, 0.08, 0.055);
    });
    this.lg.done();
  }
}
// ---------------------------------------------------------------- a pin cushion on long pins, with a needle
class Stitch extends Small {
  constructor(s) {
    super(s);
    this.R = 1.0;
    const cu = this.m(0xff3f6b, { shade: 0x8a1250, rim: 0xffc0d8, gloss: 0.97 });
    this.bd = this.add(bend(ball(0.46, 24, 14), (p) => {
      const a = Math.atan2(p.x, p.z);
      const k = 1 + 0.09 * cos(a * 6);
      p.x *= k;
      p.z *= k;
      p.y *= 0.74;
    }), cu, { p: [0, 1.62, 0] }); // prettier-ignore
    this.bd.add(part(ball(0.1, 10, 8), this.m(0xffc93d), { p: [0, 0.35, 0], s: [1.2, 0.6, 1.2] }));
    // pins, with heads of different colours
    [[0.3, 0.3, -0.12, 0x7de3ff], [-0.26, 0.32, -0.2, 0xffe45c], [0.05, 0.34, -0.34, 0xffffff], [-0.4, 0.14, 0.02, 0x9be04a]].forEach(([x, y, z, c]) => {
      const q = part(cyl(0.012, 0.012, 0.42, 4), this.m(0xe8f0ff, { glow: 0.6 }), { p: [x * 1.3, y + 0.1, z * 1.3], out: false, sh: false });
      q.quaternion.setFromUnitVectors(UP, _w.set(x, y, z).normalize());
      q.add(part(ball(0.07, 8, 6), this.m(c, { gloss: 0.9 }), { p: [0, 0.22, 0], sh: false }));
      this.bd.add(q);
    }); // prettier-ignore
    this.ey = [-1, 1].map((k) => this.eye(this.bd, 0.15 * k, 0.03, 0.4, 0.115));
    this.lg = this.strands(5, 13, 5, this.m(0xc8d4f4, { shade: 0x5a66b0, gloss: 0.93 }));
    this.ft = new Feet(legsOff(4, 0.9), { step: 0.7, T: 0.11, lift: 0.4, max: 2 });
    this.sword = new THREE.Group();
    this.sword.add(part(new THREE.ConeGeometry(0.075, 1.9, 7), this.m(0xf4f8ff, { shade: 0x9fb4ff, glow: 0.5 }), { p: [0, 0.85, 0] }), part(tor(0.12, 0.035, TAU, 14), this.m(0xf4f8ff, { shade: 0x9fb4ff, glow: 0.5 }), { p: [0, -0.2, 0], s: [0.75, 1.4, 1] })); // prettier-ignore
    this.w.add(this.sword);
    this.th = this.strands(1, 18, 5, this.m(0xffe45c, { glow: 0.4 }), { sh: false });
    this.tl = [tipLag(), tipLag()];
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.8,
      y = 1.62 - lo + 0.06 * sin(t * 3.3),
      sew = e.atk && e.atk.s.seam;
    this.bd.position.y = y;
    this.bd.rotation.set(this.wound(e) ? -0.2 : e.st === 'act' ? 0.4 : 0.08, 0, 0.08 * sin(t * 2.1));
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.03)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.35, y - 0.12, z * 0.35, x * 0.95, y + 0.38, z * 0.95, 0.05, 0.02);
    });
    if (sew && this.wound(e)) {
      this.hd.set(0.55, 1.9, 0.1);
      this.dd.set(0.2 * sin(t * 16), -0.2, 1);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.arm(4, 0.3, y, 0.15, 0.8, y + 0.15, 0, 0.055);
    this.lg.done();
    // the thread goes with it, eventually
    _v.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    this._a.copy(this.sword.position).addScaledVector(_v, -0.28);
    this.L(0.7, 0.75, -0.5, _w);
    const p = follow(this.tl[0], _w.x, _w.y, _w.z, 6, dt);
    this.L(0.25, 0.1, -1.2, _w);
    const q = follow(this.tl[1], _w.x, _w.y, _w.z, 3.5, dt);
    this.th.bez(0, this._a, p, _u.lerpVectors(p, q, 0.5).setY(0.15), q, 0.022, 0.022);
    this.th.done();
  }
}
// ---------------------------------------------------------------- paper, two sticks, and a long tail with bows on it
class Kite extends Small {
  constructor(s) {
    super(s);
    this.R = 0.9;
    const a = this.m(0xffd23d, { shade: 0xe0702a, side: THREE.DoubleSide }),
      b = this.m(0xff5f4a, { shade: 0x9a1a4a, side: THREE.DoubleSide }),
      tri = (P, m) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setIndex([0, 1, 2]);
        g.computeVertexNormals();
        return part(g, m, {});
      },
      T = [0, 0.95, -0.1],
      B = [0, -1.05, -0.1],
      L = [-0.78, 0.22, -0.24],
      R = [0.78, 0.22, -0.24],
      C = [0, 0.2, 0.12];
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    this.bd.add(tri([...T, ...L, ...C], a), tri([...T, ...C, ...R], b), tri([...B, ...C, ...L], b), tri([...B, ...R, ...C], a));
    this.bd.add(part(cyl(0.03, 0.03, 2.0, 5), this.m(0x5b1f4a), { p: [0, -0.05, -0.12], sh: false }), part(cyl(0.028, 0.028, 1.56, 5), this.m(0x5b1f4a), { p: [0, 0.22, -0.24], r: [0, 0, PI / 2], sh: false })); // prettier-ignore
    this.ey = [-1, 1].map((k) => this.eye(this.bd, 0.22 * k, 0.32, 0.1, 0.15));
    this.tl = this.strands(1, 26, 5, this.m(0xfff4dc, { glow: 0.3 }));
    this.H = [];
    this.bows = [0, 1, 2, 3].map((i) => {
      const g = new THREE.Group(),
        m = this.m([0xff5fa8, 0x7de3ff, 0xffd23d, 0x9be04a][i]);
      [-1, 1].forEach((k) =>
        g.add(part(new THREE.ConeGeometry(0.1, 0.26, 4), m, { p: [0.12 * k, 0, 0], r: [0, 0, (PI / 2) * k], sh: false })),
      );
      this.w.add(g);
      return g;
    });
    this.sword = this.blade(1.2, 0.1, 0.05);
  }
  body(e, dt) {
    const t = this.t,
      k = clamp(e.ky ?? 1, 0, 1),
      w = this.wound(e),
      y = lerp(0.75, 3.1 + 0.22 * sin(t * 1.7), k) - this.low * 0.4 + (e.st === 'pre' ? 0.5 * clamp(e.t / 0.4, 0, 1) : 0);
    this.y0 = damp(this.y0 ?? y, y, e.st === 'act' || e.st === 'glint' ? 26 : 9, dt);
    this.bd.position.y = this.y0;
    const dive = e.st === 'act' || (e.st === 'glint' && !e.kup);
    this.bd.rotation.set(
      dive ? 1.25 : w ? -0.5 : k > 0.5 ? 0.35 + 0.12 * sin(t * 2.2) : 0.9,
      0,
      (dive ? 0 : 0.22) * sin(t * 1.9),
    );
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.05) * (e.st === 'glint' ? 1.3 : 1)));
    this.hd.set(0, this.y0 - 0.1, 0.35);
    this.dd.set(0, dive ? -0.25 : -0.5, 1);
    this.hold(this.sword, this.hd, this.dd, dt, 30);
    // a tail that has been everywhere it has been, a little after
    const H = this.H;
    this.L(0, this.y0 - 0.85, -0.25, this._a);
    if (!H.length) for (let i = 0; i < 26; i++) H.push(this._a.clone().add(_w.set(0, 0, -i * 0.08)));
    H[0].copy(this._a);
    for (let i = 1; i < H.length; i++) {
      const u = i / H.length;
      _w.copy(H[i]);
      _w.y += (-1.2 + 0.4 * sin(t * 3 + i)) * dt;
      _w.x += 0.5 * sin(t * 4 - i * 0.6) * dt;
      _w.y = max(0.06, _w.y);
      _u.subVectors(_w, H[i - 1]);
      const l = _u.length() || 1,
        m = 0.1;
      if (l > m) _w.copy(H[i - 1]).addScaledVector(_u, m / l);
      H[i].copy(_w);
      void u;
    }
    this.tl.set(0, (u, o) => {
      const f = u * (H.length - 1),
        i = min(H.length - 2, f | 0);
      o.lerpVectors(H[i], H[i + 1], f - i);
    }, () => 0.028); // prettier-ignore
    this.tl.done();
    this.bows.forEach((b, i) => {
      b.position.copy(H[5 + i * 6]);
      b.rotation.set(0, t * 0.6 + i, 0.3 * sin(t * 5 + i));
    });
  }
}
// ---------------------------------------------------------------- it is after your light. A candle snuffer, on the end of a neck
class Snuff extends Small {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const dk = this.m(0x5b46d0, { shade: 0x24136e, rim: 0xb8a8ff, gloss: 0.95 }),
      br = this.m(0xffb347, { shade: 0x9a3a2a, gloss: 0.92 });
    this.bd = this.add(
      bend(ball(0.42, 20, 12), (p) => p.z < 0 && ((p.z *= 1.5), (p.y += 0.12 * p.z))),
      dk,
      { p: [0, 0.95, -0.1] },
    );
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    this.hdm.add(part(new THREE.ConeGeometry(0.34, 0.62, 18, 1, true), this.m(0xffb347, { shade: 0x9a3a2a, side: THREE.DoubleSide, gloss: 0.92 }), { p: [0, 0, 0.18], r: [-PI / 2, 0, 0] })); // prettier-ignore
    this.hdm.add(part(tor(0.34, 0.045, TAU, 20), br, { p: [0, 0, 0.49], sh: false }));
    this.in = part(ball(0.17, 12, 8), this.m(0x7de3ff, { glow: 1 }), { p: [0, 0, 0.32], out: false, sh: false });
    this.hdm.add(this.in);
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.2 * k, 0.24, 0.02, 0.12));
    this.lg = this.strands(6, 13, 6, dk);
    this.ft = new Feet(legsOff(4, 0.75), { step: 0.6, T: 0.08, lift: 0.3, max: 2 });
    this.hl = tipLag();
    this.sword = this.blade(1.1, 0.1, 0.25);
    this.can = [0, 1].map((i) => {
      const g = new THREE.Group();
      g.add(part(cyl(0.07, 0.08, 0.34, 8), this.m(0xfff4dc), {}), part(new THREE.ConeGeometry(0.05, 0.18, 6), this.m(0xffc93d, { glow: 1 }), { p: [0, 0.25, 0], sh: false })); // prettier-ignore
      g.position.set(i ? 0.16 : -0.16, 0.34, -0.25);
      this.bd.add(g);
      return g;
    });
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.35,
      w = this.wound(e),
      act = e.st === 'act';
    this.bd.position.y = 0.95 - lo + 0.05 * sin(t * 5);
    this.bd.rotation.x = act ? 0.3 : 0;
    // candles on its back: one for every charge it has had off you
    this.can.forEach((c, i) => (c.visible = (e.loot || 0) > i * 0.9 + 0.1));
    this.in.scale.setScalar(damp(this.in.scale.x, (e.loot || 0) > 0.1 ? 1 : 0.25, 8, dt));
    this.L(0.1 * sin(t * 2.2), (w ? 1.95 : act ? 0.95 : 1.6) - lo * 1.6, w ? 0.15 : act ? 1.35 : 0.75, _w);
    const p = follow(this.hl, _w.x, _w.y, _w.z, act ? 45 : 14, dt);
    this.hdm.position.copy(p);
    this.hdm.rotation.set(act ? 0.6 : w ? -0.2 : 0.35 + 0.1 * sin(t * 1.6), this.a, 0, 'YXZ');
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.04)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.4, 0.88 - lo, z * 0.4 - 0.1, x * 1.15, 1.15 - lo, z * 1.15 - 0.1, 0.085, 0.03);
    });
    this.L(0, 1.05 - lo, 0.2, this._a);
    this.L(0, 1.15 - lo, 0.85, this._b);
    _u.copy(p);
    _u.y += 0.3;
    this.lg.bez(4, this._a, this._b, _u, p, 0.14, 0.09);
    this.hold(this.sword, this.hd, this.dd, dt, act ? 60 : 22);
    this.arm(5, 0.3, 1.0 - lo, 0.05, 0.8, 1.15 - lo, -0.1, 0.075);
    this.lg.done();
  }
}
// ---------------------------------------------------------------- a mirror that has got up to see who it is
class Pane extends Small {
  constructor(s) {
    super(s);
    this.R = 1.05;
    const fr = this.m(0xffc93d, { shade: 0xa8483c, gloss: 0.93 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    const gl = (this.gl = this.m(0xc4f0ff, { shade: 0x6aa8f0, rim: 0xffffff, gloss: 0.86, glow: 0.35 }));
    this.bd.add(part(cyl(0.62, 0.62, 0.09, 30), gl, { r: [PI / 2, 0, 0], s: [1, 1, 1.35] }));
    this.bd.add(part(tor(0.64, 0.085, TAU, 34), fr, { s: [1, 1.35, 1] }));
    // light, going across it
    this.sh = [0, 1].map((i) => {
      const q = part(new THREE.BoxGeometry(0.1 - i * 0.05, 1.0, 0.012), this.m(0xffffff, { glow: 1 }), { p: [0, 0, 0.06], r: [0, 0, -0.5], out: false, sh: false }); // prettier-ignore
      this.bd.add(q);
      return q;
    });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.35;
      this.bd.add(part(ball(0.1, 8, 6), i % 3 ? fr : this.m(0xff4f6b), { p: [sin(a) * 0.68, cos(a) * 0.9, 0], sh: false }));
    }
    this.ey = [-1, 1].map((k) => this.eye(this.bd, 0.21 * k, 0.2, 0.05, 0.14, { c: 0xffffff }));
    this.lg = this.strands(5, 13, 6, this.m(0x7a1d49));
    this.ft = new Feet(legsOff(4, 0.62), { step: 0.5, T: 0.12, lift: 0.28, max: 2 });
    this.sword = this.blade(1.6, 0.14, 0.02, 0xe8f8ff);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.45,
      y = 1.45 - lo + 0.05 * sin(t * 2.7);
    this.bd.position.y = y;
    const tl = (e.paneT || 0) - (this.pt0 || 0) > 0.1 ? 1 : 0;
    if (tl) this.fl = 1;
    this.pt0 = e.paneT || 0;
    this.fl = damp(this.fl || 0, 0, 6, dt);
    this.gl.uniforms.uGlow.value = 0.35 + 0.65 * this.fl;
    this.bd.rotation.set(
      this.wound(e) ? -0.22 : e.st === 'act' ? 0.35 : 0.03 + (this.low > 0.3 ? 0.4 : 0),
      0,
      0.06 * sin(t * 1.6),
    );
    const u = (t * 0.35) % 1.6;
    this.sh.forEach((q, i) => {
      q.position.x = -0.75 + u * 1.5 + i * 0.16;
      q.visible = abs(q.position.x) < 0.42;
      q.scale.y = Math.sqrt(max(0.05, 1 - (q.position.x / 0.6) ** 2)) * 0.95;
    });
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.02)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.45, y - 0.75, z * 0.3, x * 1.25, y - 0.6, z * 1.25, 0.09, 0.035);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.arm(4, 0.6, y - 0.1, 0, 1.05, y - 0.25, -0.1, 0.085);
    this.lg.done();
  }
}
// ================================================================ Nettle. It is small, it is spiny, and every time it is more like you
class Nettle extends Small {
  constructor(s) {
    super(s, 1);
    this.k0 = -1;
  }
  build(n, sword, kind) {
    // nothing is thrown away when they have changed: this body is only ever built once, on the first frame
    const S = (this.S = 0.8 + 0.075 * min(6, n)),
      gr = this.m(0x7ee04a, { shade: 0x2c7a48, rim: 0xf0ffc0, gloss: 0.94 }),
      dk = this.m(0x2c7a48, { shade: 0x134a3a });
    this.gr = gr;
    this.R = 1.0 * S;
    this.n = n;
    this.hdm = new THREE.Group();
    this.g.add(this.hdm);
    this.hdm.add(
      part(
        bend(ball(0.46 * S, 22, 16), (p) => p.y > 0 && (p.y *= 1.12)),
        gr,
        {},
      ),
    );
    // spines, laid back. More of them every time
    const L = [],
      N = 9 + min(6, n) * 3;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N,
        a = i * 2.4,
        r = Math.sqrt(u) * 1.15,
        d = _w.set(sin(a) * r, 0.75, -0.55 + cos(a) * r * 0.8).normalize();
      if (d.z > 0.45) continue;
      const c = new THREE.ConeGeometry(0.055 * S, (0.34 + 0.12 * sin(i * 3)) * S, 5).translate(0, 0.16 * S, 0);
      c.applyQuaternion(_q.setFromUnitVectors(UP, _u.set(d.x, d.y, d.z - 0.5).normalize()));
      c.translate(d.x * 0.44 * S, d.y * 0.48 * S, d.z * 0.44 * S);
      L.push(c);
    }
    this.hdm.add(part(merge(L), dk, {}));
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.19 * k * S, 0.06 * S, 0.37 * S, (k > 0 ? 0.16 : 0.13) * S));
    // a leaf, sticking up
    this.leaf = part(bladeGeo(0.6 * S, 0.14, 0.4), dk, { p: [0, 0.42 * S, -0.05] });
    this.hdm.add(this.leaf);
    this.lg = this.strands(8, 13, 6, gr);
    this.ft = new Feet(legsOff(5, 0.62 * S), { step: 0.42 * S, T: 0.085, lift: 0.24, max: 3 });
    // the scarf: a rag, then half of one, then the end of yours
    this.sc = this.strands(2, 14, 9, this.m(kind > 1 ? 0xff3b2f : 0xc99a5a, { shade: kind > 1 ? 0x9a1440 : 0x7a4a3a }));
    this.cl = this.add(tor(0.33 * S, 0.1 * S, TAU, 22), kind > 1 ? this.mats[this.mats.length - 1] : this.m(0xc99a5a, { shade: 0x7a4a3a }), { p: [0, 0.75 * S, 0], r: [PI / 2, 0, 0] }); // prettier-ignore
    this.sl = [0, 1].map(() => [tipLag(), tipLag()]);
    const mk = (c, o) => this.m(c, o);
    if (n && WIDE[sword]) {
      this.sword = WIDE[sword](mk);
      this.w.add(this.sword);
      this.wCarry = carry(this, sword);
    } else {
      // a kitchen knife, to begin with. After that, whatever yours was, made out of what it could find
      const P = { drowned: [1.6, 0.14, 0.2], needle: [2.4, 0.08, 0], penance: [1.6, 0.34, 0.04], pair: [1.2, 0.13, 0.34], wick: [1.5, 0.12, 0.1], stub: [0.9 + 0.2 * n, 0.18, 0.02] }[n ? sword : 'x'] || [0.8, 0.15, 0.02]; // prettier-ignore
      this.sword = this.blade(P[0], P[1], P[2], n ? 0xd8c8a0 : 0xe8f0ff, { grip: 0.34 });
      if (n) for (let i = 0; i < 3; i++) this.sword.add(part(tor(0.09, 0.03, TAU, 10), this.m(0xff8a5a), { p: [0, 0.25 + i * 0.3, 0], r: [PI / 2, 0, 0], sh: false })); // prettier-ignore
      if (sword === 'pair' && n) {
        this.s2 = this.blade(1.1, 0.12, 0.3, 0xd8c8a0);
      }
      if (sword === 'wick' && n)
        this.sword.add(part(ball(0.12, 10, 8), this.m(0xffb01f, { glow: 1 }), { p: [0, 1.55, 0.2], sh: false }));
    }
  }
  body(e, dt) {
    if (this.k0 < 0) {
      this.k0 = 1;
      const m = e.wriv || {};
      this.build(m.n || 0, m.sword || 'drowned', m.kind || 0);
      for (const p of [this.g, this.w]) p.traverse((o) => (o.frustumCulled = false));
    }
    const S = this.S,
      t = this.t,
      lo = this.low * 0.4,
      w = this.wound(e),
      sp = hypot(this.v.x, this.v.z);
    this.hdm.position.y = 1.16 * S - lo + 0.05 * sin(t * 4.4) + 0.05 * min(1, sp * 0.2) * abs(sin(t * 11));
    this.hdm.rotation.set(w ? -0.2 : e.st === 'act' ? 0.35 : 0.06, 0, 0.07 * sin(t * 1.9));
    this.leaf.rotation.set(-0.35 + 0.15 * sin(t * 2.4) - min(0.8, sp * 0.1), 0, 0.12 * sin(t * 1.7));
    this.ey.forEach((q, i) => (q.scale.y = damp(q.scale.y, blink(t, i * 0.03) * (i || !w ? 1 : 0.55), 30, dt)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.L(x * 0.3, 0.8 * S - lo, z * 0.3, this._a);
      this.L(x * 1.15, 0.66 * S - lo, z * 1.15, this._b);
      _w.copy(f.p);
      _w.y += this.py + 0.03;
      _u.lerpVectors(this._b, _w, 0.72);
      _u.y -= 0.08;
      this.lg.bez(i, this._a, this._b, _u, _w, 0.13 * S, 0.035 * S);
    });
    this.lg.bez(5, this.L(0, 0.9 * S - lo, 0, this._a), this.L(0, 0.8 * S - lo, 0, this._b), this._b, this.L(0, 0.55 * S - lo, 0, _w), 0.26 * S, 0.2 * S); // prettier-ignore
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.arm(6, 0.2 * S, 0.88 * S - lo, 0.08, 0.72 * S, 1.02 * S - lo, 0.05, 0.105 * S);
    this.L(-0.2 * S, 0.88 * S - lo, 0.08, this._a);
    this.L(-0.72 * S, 0.95 * S - lo, 0.05, this._b);
    if (this.s2) {
      this.L(-0.7 * S, 0.75 * S, 0.4, this.s2.position);
      this.s2.quaternion.setFromEuler(new THREE.Euler(1.9, this.a, w ? -0.9 : 0.4, 'YXZ'));
      _w.copy(this.s2.position);
    } else this.L(-0.55 * S, 0.55 * S + 0.05 * sin(t * 2.6), 0.42 * S, _w);
    soft(this.lg, 7, this._a, this._b, _w, 0.105 * S, 0.06 * S);
    this.lg.done();
    if (this.wCarry && this.wCarry.f) this.wCarry.f({ x: e.x, z: e.z, a: e.a, st: 'free' }, dt);
    this.cl.position.y = 0.78 * S - lo;
    [0, 1].forEach((i) => {
      const k = i ? 1 : -1,
        L = this.sl[i];
      this.L(0.14 * k * S, 0.8 * S - lo, -0.26 * S, this._a);
      this.L(0.2 * k * S, 0.62 * S - lo, -0.7 * S, _w);
      const p = follow(L[0], _w.x, _w.y, _w.z, 13, dt);
      this.L((0.26 * k + 0.1 * sin(t * 5 + i)) * S, 0.36 * S, -1.05 * S, _w);
      const q = follow(L[1], _w.x, _w.y, _w.z, 7, dt);
      this.sc.bez(i, this._a, p, p, q, 0.075 * S, 0.12 * S, 1, 0.3, 1);
    });
    this.sc.done();
  }
}
// ================================================================ Mr Plank. A box, upright, with somebody in it who fits it exactly
class Plank extends Small {
  constructor(s) {
    super(s, 1);
    this.R = 1.35;
    const wd = this.m(0xc98a4a, { shade: 0x6a3040, rim: 0xffe0b0, gloss: 0.97 }),
      dk = (this.dk = this.m(0x2a1440, { shade: 0x120826, side: THREE.DoubleSide })),
      sk = this.m(0xd8d0f8, { shade: 0x7a6ac0, rim: 0xffffff, gloss: 0.94 }),
      br = this.m(0xffc93d, { shade: 0xa8483c, gloss: 0.92 });
    const O = [
        [-0.42, -1.15],
        [0.42, -1.15],
        [0.62, 0.45],
        [0.34, 1.2],
        [-0.34, 1.2],
        [-0.62, 0.45],
      ],
      out = (k, d) => {
        const sh = new THREE.Shape();
        O.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x * k, y * k));
        return new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
      },
      ring = () => {
        const sh = new THREE.Shape(),
          h = new THREE.Path();
        O.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y));
        O.forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x * 0.84, y * 0.9));
        sh.holes.push(h);
        return new THREE.ExtrudeGeometry(sh, { depth: 0.56, bevelEnabled: false });
      };
    const fix = (g) => {
      const n = g.attributes.position.count;
      if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
      return g;
    };
    this.bx = new THREE.Group();
    this.g.add(this.bx);
    this.bx.add(part(fix(ring()), wd, { p: [0, 0, -0.42] }), part(fix(out(0.92, 0.06)), dk, { p: [0, 0, -0.4], out: false }));
    for (const [x, y] of [[-0.6, -0.1], [0.6, -0.1], [-0.52, -0.75], [0.52, -0.75]]) this.bx.add(part(tor(0.12, 0.035, PI, 10), br, { p: [x, y, -0.12], r: [0, PI / 2, PI], sh: false })); // prettier-ignore
    // who is in it: long, pale, and folded
    this.hdm = new THREE.Group();
    this.bx.add(this.hdm);
    this.hdm.add(
      part(
        bend(ball(0.3, 18, 14), (p) => ((p.y *= 1.45), p.y < 0 && (p.x *= 0.82))),
        sk,
        {},
      ),
    );
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.12 * k, 0.08, 0.23, 0.095));
    this.hdm.add(part(tor(0.09, 0.022, PI, 8), this.m(0x2a1440, { glow: 1 }), { p: [0, -0.17, 0.27], r: [0, 0, 0], out: false, sh: false })); // prettier-ignore
    // a tall hat, for work
    const ht = this.m(0x3a1f5a, { shade: 0x160a2e, rim: 0xa080ff, gloss: 0.94 });
    this.hat = new THREE.Group();
    this.hat.position.set(0, 0.4, -0.02);
    this.hat.add(part(cyl(0.36, 0.36, 0.05, 18), ht, {}), part(cyl(0.25, 0.22, 0.5, 18), ht, { p: [0, 0.26, 0] }), part(cyl(0.235, 0.23, 0.09, 18), this.m(0xff5a7a), { p: [0, 0.08, 0], sh: false })); // prettier-ignore
    this.hdm.add(this.hat);
    // the lid
    this.lid = new THREE.Group();
    this.lid.add(part(fix(out(1, 0.1)), wd, { p: [0, 0, 0] }));
    this.win = part(new THREE.CircleGeometry(0.2, 18), this.m(0xffe45c, { glow: 1 }), {
      p: [0, 0.72, 0.115],
      out: false,
      sh: false,
    });
    this.wr = part(tor(0.21, 0.04, TAU, 18), br, { p: [0, 0.72, 0.1], sh: false });
    this.lid.add(this.win, this.wr);
    for (const [x, y] of [[-0.44, 0.42], [0.44, 0.42], [-0.32, -0.98], [0.32, -0.98]]) this.lid.add(part(ball(0.05, 8, 6), br, { p: [x, y, 0.11], sh: false, out: false })); // prettier-ignore
    this.w.add(this.lid);
    this.lp0 = tipLag();
    this.lg = this.strands(6, 14, 8, sk);
    this.ft = new Feet(legsOff(4, 0.72), { step: 0.62, T: 0.17, lift: 0.4, max: 1 });
    // a spade
    this.sword = new THREE.Group();
    this.sword.add(part(cyl(0.045, 0.05, 1.7, 7), this.m(0x8a4a3a), { p: [0, 0.35, 0] }), part(bend(new THREE.BoxGeometry(0.06, 0.72, 0.56, 1, 4, 4), (p) => p.y < 0 && (p.z *= 0.9)), this.m(0xe4ecff, { shade: 0x7a86c8, glow: 0.3, gloss: 0.94 }), { p: [0, 1.45, 0] }), part(new THREE.CapsuleGeometry(0.05, 0.3, 4, 8), this.m(0x8a4a3a), { p: [0, -0.52, 0], r: [PI / 2, 0, 0] })); // prettier-ignore
    this.w.add(this.sword);
    this.tape = this.strands(1, 14, 4, this.m(0xffe45c, { glow: 0.5 }), { sh: false });
    this.tt = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.45,
      s = e.atk && e.atk.s,
      w = this.wound(e),
      n = (e.wriv || {}).n || 0,
      off = e.wlid > 0,
      slide = s && s.charge && (e.st === 'glint' || e.st === 'act');
    this.win.visible = this.wr.visible = n >= 2;
    this.bx.position.y = 1.55 - lo + 0.04 * sin(t * 2.1);
    this.bx.rotation.set(slide ? 0.55 : w ? -0.16 : e.st === 'act' ? 0.2 : 0.02, 0, 0.035 * sin(t * 1.5));
    const up = e.st === 'broken' ? -0.25 : off ? 0.3 : 0.12;
    this.pop = damp(this.pop || 0, up, 9, dt);
    this.hdm.position.set(0.03 * sin(t * 1.3), 0.72 + this.pop + 0.03 * sin(t * 2.5), 0.02 + 0.12 * this.pop);
    this.hdm.rotation.set(0.05 * sin(t * 1.9), 0.2 * sin(t * 0.9), 0.06 * sin(t * 1.4));
    this.ey.forEach((q, i) => (q.scale.y = damp(q.scale.y, blink(t, i * 0.02) * (off ? 1.35 : 0.8), 24, dt)));
    this.hat.position.y = 0.4 + (off ? 0.05 * abs(sin(t * 10)) : 0);
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const [x, z] = this.ft.off[i];
      this.leg(i, f, x * 0.4, 0.62 - lo, z * 0.3 - 0.12, x * 1.1, 0.85 - lo, z * 1.1, 0.1, 0.045);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 16);
    this.arm(4, 0.42, 1.75 - lo, 0.1, 1.05, 1.6 - lo, 0.15, 0.09);
    // the lid is held in front, until it is not
    if (off || e.st === 'broken') this.L(-1.0, 0.75, -0.25, _w);
    else this.L(-0.32, 1.42 - lo + 0.03 * sin(t * 2.4), 0.72 - (w ? 0.1 : 0), _w);
    const p = follow(this.lp0, _w.x, _w.y, _w.z, off ? 7 : 18, dt);
    this.lid.position.copy(p);
    this.la = damp(this.la || 0, off || e.st === 'broken' ? 1 : 0, 9, dt);
    this.lid.rotation.set(-0.1 - 0.7 * this.la, this.a + 0.12 + 0.5 * this.la, 0.35 * this.la + 0.03 * sin(t * 2), 'YXZ');
    this.lid.scale.setScalar(0.92);
    this.L(-0.42, 1.75 - lo, 0.1, this._a);
    this.L(-1.0, 1.55 - lo, 0.2, this._b);
    soft(this.lg, 5, this._a, this._b, p, 0.09, 0.07);
    this.lg.done();
    // the tape measure
    const out = s && s.pull && (e.st === 'act' || (e.st === 'rec' && e.t < 0.8 && !e.atk.hit));
    this.L(0.2, 2.2 - lo, 0.4, this._a);
    if (out) this.L(0, 0.9, s.shape.len - 0.3, _w);
    else this.L(0.24, 1.75 - lo, 0.45, _w);
    const q = follow(this.tt, _w.x, _w.y, _w.z, out ? 55 : 12, dt);
    _u.lerpVectors(this._a, q, 0.5);
    _u.y -= out ? 0 : 0.25;
    this.tape.bez(0, this._a, _u, _u, q, 0.05, 0.05, 1, 0.3);
    this.tape.done();
  }
}
// ================================================================ Bunting. A mast with a gull's idea of a coat, and a flag for everything
export const FLAG = { up: null };
class Bunting extends Small {
  constructor(s) {
    super(s, 1);
    this.R = 1.15;
    const wh = this.m(0xfff8ec, { shade: 0x9a90e0, rim: 0xffffff }),
      nv = this.m(0x2f55d0, { shade: 0x18206e, rim: 0xa8c0ff }),
      or = this.m(0xffa02e, { shade: 0xb0402c });
    // a round body in a coat with two rows of buttons
    this.bd = this.add(lathe([[0, 0.7], [0.2, 0.66], [0.38, 0.42], [0.5, 0.05], [0.62, -0.42], [0.56, -0.5], [0, -0.42]], 18), nv, { p: [0, 1.25, 0] }); // prettier-ignore
    for (let i = 0; i < 6; i++) this.bd.add(part(ball(0.055, 8, 6), this.m(0xffc93d), { p: [(i % 2 ? 0.14 : -0.14), 0.22 - (i >> 1) * 0.24, 0.42 + (i >> 1) * 0.065], sh: false, out: false })); // prettier-ignore
    this.hdm = new THREE.Group();
    this.g.add(this.hdm);
    this.hdm.add(part(ball(0.33, 18, 14), wh, { s: [0.95, 1, 1.05] }), part(new THREE.ConeGeometry(0.1, 0.42, 7), or, { p: [0, -0.06, 0.46], r: [PI / 2 + 0.12, 0, 0] })); // prettier-ignore
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.15 * k, 0.08, 0.26, 0.085));
    // a cap with a little pole on top, for the weather
    const cp = new THREE.Group();
    cp.position.set(0, 0.26, -0.02);
    cp.rotation.x = -0.12;
    cp.add(part(cyl(0.33, 0.28, 0.17, 16), nv, { p: [0, 0.06, 0] }), part(new THREE.SphereGeometry(0.34, 16, 6, 0, TAU, 0, PI * 0.5), wh, { p: [0, 0.13, 0], s: [1, 0.35, 1] }), part(cyl(0.02, 0.02, 0.5, 5), or, { p: [0, 0.45, 0], sh: false })); // prettier-ignore
    this.vane = part(bladeGeo(0.42, 0.13, 0), this.m(0xff4f6b, { side: THREE.DoubleSide }), { p: [0, 0.62, 0], sh: false });
    this.vane.rotation.x = PI / 2;
    cp.add(this.vane);
    this.hdm.add(cp);
    this.lg = this.strands(4, 13, 6, or);
    this.ft = new Feet(
      [
        [0.26, 0.05],
        [-0.26, 0.05],
      ],
      { step: 0.6, T: 0.12, lift: 0.34, max: 1, lead: 0.12 },
    );
    this.wg = this.strands(2, 10, 7, nv);
    this.sword = this.blade(1.75, 0.13, 0.16, 0xfff6e2, { grip: 0.4 });
    // the halyard, and what is on it
    this.rope = this.strands(2, 16, 4, this.m(0xf3e6d2), { sh: false });
    this.fl = Array.from({ length: 5 }, () => {
      const g = new THREE.Group(),
        sh = new THREE.Shape();
      sh.moveTo(-0.27, 0);
      sh.lineTo(0.27, 0);
      sh.lineTo(0.27, -0.52);
      sh.lineTo(0, -0.38);
      sh.lineTo(-0.27, -0.52);
      const ge = new THREE.ShapeGeometry(sh),
        mt = this.m(0xffc400, { glow: 0.9, side: THREE.DoubleSide });
      g.add(part(ge, mt, { sh: false }));
      const mk = new THREE.Group();
      // gold ones have a round hole in them, red ones a cross: nobody has to go by the colour
      mk.add(part(new THREE.CircleGeometry(0.11, 14), this.m(0x1c0a26, { glow: 1, side: THREE.DoubleSide }), { p: [0, -0.22, 0.02], out: false, sh: false })); // prettier-ignore
      const x = new THREE.Group();
      [1, -1].forEach((k) => x.add(part(new THREE.BoxGeometry(0.42, 0.08, 0.01), this.m(0xffffff, { glow: 1 }), { p: [0, -0.22, 0.02], r: [0, 0, k * 0.75], out: false, sh: false }))); // prettier-ignore
      g.add(mk, x);
      g.userData = { mt, mk, x };
      this.w.add(g);
      return g;
    });
    this.h = 0;
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.5,
      w = this.wound(e),
      sp = hypot(this.v.x, this.v.z);
    this.bd.position.y = 1.25 - lo + 0.04 * sin(t * 2.8);
    this.bd.rotation.set(w ? -0.1 : e.st === 'act' ? 0.3 : 0.04, 0, 0.05 * sin(t * 1.8) + 0.06 * min(1, sp * 0.3) * sin(t * 10));
    this.L(0.04 * sin(t * 1.4), 2.2 - lo * 1.3 + 0.04 * sin(t * 2.8), 0.06, _w);
    this.hdm.position.set(0.04 * sin(t * 1.4), 2.2 - lo * 1.3 + 0.04 * sin(t * 2.8), 0.08 + (e.st === 'act' ? 0.2 : 0));
    this.hdm.rotation.set(0.08 + (this.low > 0.4 ? 0.5 : 0), 0.35 * sin(t * 0.8) * (e.atk ? 0 : 1), 0.05 * sin(t * 2));
    this.vane.rotation.z = t * 1.2;
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.02)));
    this.walk(e, dt);
    this.ft.f.forEach((f, i) => {
      const k = i ? -1 : 1;
      this.leg(i, f, 0.24 * k, 0.85 - lo, 0, 0.32 * k, 0.45, -0.2, 0.075, 0.05);
      // three toes would be too many
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.L(0.36, 1.6 - lo, 0.05, this._a);
    this.L(0.95, 1.5 - lo, 0, this._b);
    soft(this.wg, 0, this._a, this._b, this.sword.position, 0.16, 0.07);
    // up go the flags: what is coming, in order, from left to right
    const str = e.atk && e.atk.str.flags,
      show = str && ['pre', 'glint', 'act', 'rec'].includes(e.st);
    this.h = damp(this.h, show ? 1 : 0, show ? 11 : 7, dt);
    const F = show ? (this.F = str) : this.F || [],
      at = show ? e.atk.i : 99,
      n = F.length || 1,
      W = 0.72 * n;
    this.L(-0.36, 1.6 - lo, 0.05, this._a);
    this.L(-0.95, lerp(1.45, 2.2, this.h) - lo, 0.05, this._b);
    this.L(lerp(-0.6, -0.72, this.h), lerp(0.95, 2.75, this.h) - lo * 0.5, 0.2, _w);
    soft(this.wg, 1, this._a, this._b, _w, 0.16, 0.07);
    this.wg.done();
    const top = lerp(1.2, 3.75, this.h);
    this.rope.bez(0, _w, _u.copy(_w).setY(top), _v.set(this.px - W / 2 - 0.2, top, this.pz), _v, 0.02, 0.02);
    _u.set(this.px - W / 2 - 0.2, top, this.pz);
    _v.set(this.px + W / 2 + 0.2, top, this.pz);
    _w.lerpVectors(_u, _v, 0.5).y -= 0.12;
    this.rope.bez(1, _u, _w, _w, _v, 0.02 * this.h + 0.001, 0.02 * this.h + 0.001);
    this.rope.done();
    this.rope.mesh.visible = this.h > 0.05;
    this.fl.forEach((g, i) => {
      const on = i < F.length && this.h > 0.08;
      g.visible = on;
      if (!on) return;
      const r = F[i],
        D = g.userData,
        now = i === at,
        done = i < at && at < 90;
      D.mt.uniforms.uCol.value.setHex(done ? 0x8a80a8 : r ? 0xff1f3d : 0xffc400);
      D.mk.visible = !r;
      D.x.visible = !!r;
      g.position.set(this.px - W / 2 + 0.36 + i * 0.72, top - 0.08 - 0.04 * sin(t * 3 + i), this.pz + 0.02);
      g.rotation.set(-0.42 + 0.06 * sin(t * 6 + i), 0, 0.05 * sin(t * 4 + i));
      g.scale.setScalar(this.h * (now ? 1.22 + 0.06 * sin(t * 22) : done ? 0.72 : 1));
    });
  }
}
// ================================================================ the one with the pole. She does not fight. She has a timetable
class Ferry extends Small {
  constructor(s) {
    super(s, 1);
    this.R = 1;
    const oil = this.m(0xffd23d, { shade: 0xc0562a, rim: 0xfffbd0, gloss: 0.95 }),
      sk = this.m(0x4a7a8a, { shade: 0x1d3a5a, gloss: 0.94 });
    this.bd = this.add(bend(lathe([[0, 0.95], [0.16, 0.9], [0.34, 0.6], [0.5, 0.1], [0.7, -0.5], [0.66, -0.56], [0, -0.45]], 20), (p) => (p.z -= 0.1 * max(0, p.y))), oil, { p: [0, 1.1, 0] }); // prettier-ignore
    this.hdm = new THREE.Group();
    this.g.add(this.hdm);
    this.hdm.add(part(ball(0.3, 16, 12), sk, { s: [1, 0.9, 1.1] }), part(lathe([[0, 0.34], [0.2, 0.26], [0.34, 0.06], [0.66, -0.12], [0.62, -0.17], [0.28, -0.04], [0, 0]], 20), oil, { p: [0, 0.14, -0.04], r: [-0.12, 0, 0] })); // prettier-ignore
    this.ey = [-1, 1].map((k) => this.eye(this.hdm, 0.13 * k, 0.0, 0.27, 0.09));
    this.pipe = part(cyl(0.035, 0.025, 0.36, 6), this.m(0x7a3a2a), {
      p: [0.1, -0.13, 0.42],
      r: [PI / 2 - 0.25, 0, 0],
      sh: false,
    });
    this.pipe.add(part(cyl(0.07, 0.06, 0.12, 10), this.m(0x7a3a2a), { p: [0, 0.16, 0.05], r: [-PI / 2, 0, 0], sh: false }));
    this.hdm.add(this.pipe);
    this.lg = this.strands(2, 13, 6, sk);
    this.sword = WIDE.oar((c, o) => this.m(c, o));
    this.sword.scale.setScalar(1.25);
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      u = (t * 0.55) % 1,
      pull = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45,
      s = pull * pull * (3 - 2 * pull);
    this.bd.position.y = 1.1 + 0.04 * sin(t * 2);
    this.bd.rotation.x = -0.12 + 0.34 * s;
    this.hdm.position.set(0, 2.1 - 0.12 * s, 0.12 + 0.28 * s);
    this.hdm.rotation.set(0.1, 0.25 * sin(t * 0.7), 0.04 * sin(t));
    this.ey.forEach((q, i) => (q.scale.y = blink(t, i * 0.03) * 0.7));
    this.L(0.55, 1.35, 0.35 + 0.35 * s, this.sword.position);
    _v.set(0.12, -1, 0.5 - 1.0 * s).normalize();
    const S = sin(this.a),
      c = cos(this.a);
    _u.set(_v.x * c + _v.z * S, _v.y, -_v.x * S + _v.z * c);
    this.sword.quaternion.setFromUnitVectors(UP, _u);
    [0, 1].forEach((i) => {
      const k = i ? -1 : 1;
      this.L(0.3 * k, 1.6, 0.05, this._a);
      this.L(0.72 * k + 0.15, 1.45, 0.15, this._b);
      _w.copy(this.sword.position).addScaledVector(_u, i ? -0.55 : 0.15);
      soft(this.lg, i, this._a, this._b, _w, 0.1, 0.07);
    });
    this.lg.done();
    void e;
    void dt;
  }
}
Object.assign(RIGS, {
  doze: (s) => new Doze(s),
  cask: (s) => new Cask(s),
  pod: (s) => new Pod(s),
  pea: (s) => new Pea(s),
  crock: (s) => new Crock(s),
  ladle: (s) => new Ladler(s),
  drum: (s) => new Drum(s),
  stitch: (s) => new Stitch(s),
  kite: (s) => new Kite(s),
  snuff: (s) => new Snuff(s),
  pane: (s) => new Pane(s),
  nettle: (s) => new Nettle(s),
  plank: (s) => new Plank(s),
  bunting: (s) => new Bunting(s),
  ferry: (s) => new Ferry(s),
});
Object.assign(INKCOL, { doze: 0x6a7bff, cask: 0xe0823c, pod: 0x9be04a, pea: 0x9be04a, crock: 0xff8fb8, ladle: 0xff7a3c, drum: 0x20b8c8, stitch: 0xff3f6b, kite: 0xffd23d, snuff: 0xffb347, pane: 0x7de3ff, nettle: 0x7ee04a, plank: 0xc98a4a, bunting: 0x2f7bff, ferry: 0xffd23d }); // prettier-ignore
void Strands;
