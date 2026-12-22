// The bodies. Everything here is tentacle, shell, stilt or bell: nothing has a human skeleton.
import * as THREE from 'three';
import { C, V, G, ink, part, Strands, Feet, clamp, lerp, damp, TAU, lathe, ball, bladeGeo, merge } from './gfx.js';
import { GLINT } from './data.js';
const { sin, cos, PI, abs, max, min, hypot, atan2 } = Math;
const ease = (u) => u * u * (3 - 2 * u),
  out3 = (u) => 1 - Math.pow(1 - u, 3);
const UPV = V(0, 1, 0),
  _x = V(),
  _y = V(),
  _z = V(),
  _m = new THREE.Matrix4();

class Rig {
  constructor(scene) {
    this.g = new THREE.Group();
    this.w = new THREE.Group();
    this.scene = scene;
    scene.add(this.g, this.w);
    this.mats = [];
    this.t = Math.random() * 9;
    this.v = V();
    this.lp = null;
    this.a = 0;
    this.sq = 0;
    this.sqv = 0;
    this.lean = V();
    this.hilt = V(0.6, 0.8, 0.4);
    this.dir = V(0, 1, 0);
  }
  m(c, o) {
    const m = ink(c, o);
    this.mats.push(m);
    return m;
  }
  add(geo, mat, o) {
    const p = part(geo, mat, o);
    ((o && o.to) || this.g).add(p);
    return p;
  }
  strands(n, s, r, mat, o) {
    const t = new Strands(n, s, r, mat, o);
    this.w.add(t.mesh);
    return t;
  }
  dispose() {
    this.scene.remove(this.g, this.w);
    // the materials share programs with every other body, so only the shapes are let go
    for (const q of [this.g, this.w]) q.traverse((o) => o.geometry && o.geometry.dispose());
  }
  vis(v) {
    this.g.visible = this.w.visible = v;
  }
  // local (x right, y up, z forward) to world
  L(x, y, z, o = V()) {
    const s = sin(this.a),
      c = cos(this.a);
    return o.set(
      this.px + x * c + z * s + this.lean.x * y,
      this.py + y * (1 + this.sq),
      this.pz - x * s + z * c + this.lean.z * y,
    );
  }
  base(x, y, z, a, dt, flash) {
    this.t += dt;
    if (!this.lp) {
      this.lp = V(x, 0, z);
      this.a = a;
    }
    const idt = 1 / max(dt, 0.001);
    if (dt > 0) {
      const vx = clamp((x - this.lp.x) * idt, -30, 30),
        vz = clamp((z - this.lp.z) * idt, -30, 30);
      this.v.x = damp(this.v.x, vx, 14, dt);
      this.v.z = damp(this.v.z, vz, 14, dt);
      this.lp.set(x, 0, z);
    }
    let d = a - this.a;
    d = atan2(sin(d), cos(d));
    this.a += d * (1 - Math.exp(-20 * dt));
    this.px = x;
    this.py = y;
    this.pz = z;
    this.sqv += (-this.sq * 190 - this.sqv * 13) * dt;
    this.sq = clamp(this.sq + this.sqv * dt, -0.45, 0.5);
    this.lean.x = damp(this.lean.x, clamp(this.v.x * 0.022, -0.3, 0.3), 10, dt);
    this.lean.z = damp(this.lean.z, clamp(this.v.z * 0.022, -0.3, 0.3), 10, dt);
    this.g.position.set(x, y, z);
    this.g.rotation.set(0, 0, 0);
    this.g.matrixAutoUpdate = true;
    this.g.quaternion
      .setFromAxisAngle(
        _x.set(this.lean.z, 0, -this.lean.x).lengthSq() > 1e-6 ? _x.normalize() : UPV,
        hypot(this.lean.x, this.lean.z),
      )
      .multiply(_q0.setFromAxisAngle(UPV, this.a));
    const s = 1 + this.sq;
    this.g.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
    for (const m of this.mats) m.uniforms.uFlash.value = flash;
  }
  kick(v) {
    this.sqv += v;
  }
  hold(sword, h, d, dt, k = 26, edge = null) {
    this.hilt.lerp(h, 1 - Math.exp(-k * dt));
    this.dir.lerp(d, 1 - Math.exp(-k * dt));
    if (this.dir.lengthSq() < 0.01) this.dir.copy(d);
    const s = sin(this.a),
      c = cos(this.a),
      D = _y.set(this.dir.x * c + this.dir.z * s, this.dir.y, -this.dir.x * s + this.dir.z * c).normalize();
    this.L(this.hilt.x, this.hilt.y, this.hilt.z, sword.position);
    const F = _z.set(s, 0.2, c);
    _x.crossVectors(D, F).normalize();
    if (_x.lengthSq() < 0.1) _x.set(1, 0, 0);
    F.crossVectors(_x, D);
    _m.makeBasis(_x, D, F);
    sword.quaternion.setFromRotationMatrix(_m);
  }
}
const _q0 = new THREE.Quaternion();
// where a weapon is, in body space, for any attack: h = hilt, d = blade direction
export function pose(e, R, h, d, t, glintT) {
  const A = e.atk,
    s = A && A.s,
    sh = s && s.shape,
    st = e.st,
    y = R * 1.0;
  const f = s && s.flip ? -1 : 1;
  if (!s || (st !== 'pre' && st !== 'glint' && st !== 'act' && st !== 'rec')) {
    if (st === 'broken') {
      h.set(0.9 * R, 0.35, 0.3 * R);
      d.set(0.8, -0.1, 0.5);
      return;
    }
    if (st === 'stag' || st === 'roar') {
      h.set(1.0 * R, 1.1 * y, -0.1);
      d.set(0.6, 0.9, -0.5);
      return;
    }
    h.set(0.75 * R, 0.85 * y + 0.04 * sin(t * 2), 0.35 * R);
    d.set(0.35, 0.75, 0.55);
    return;
  }
  const kind = sh ? sh.t : 'cast',
    pre = clamp(e.t / 0.25, 0, 1),
    g = clamp(e.t / glintT, 0, 1);
  if (kind === 'arc') {
    const H = sh.a / 2;
    let th =
      st === 'pre'
        ? -H * 1.15 * ease(pre)
        : st === 'glint'
          ? -H * (1.15 + 0.12 * g)
          : st === 'act'
            ? lerp(-H, H, out3(clamp(e.t / 0.07, 0, 1)))
            : H * 1.05;
    th *= f;
    h.set(sin(th) * 0.95 * R + 0.1, y * (st === 'rec' ? 0.75 : 1), cos(th) * 0.95 * R);
    d.set(sin(th * 1.15), st === 'pre' || st === 'glint' ? 0.35 : 0.02, cos(th * 1.15));
  } else if (kind === 'line') {
    const back = st === 'pre' ? -0.5 * ease(pre) : st === 'glint' ? -0.6 : st === 'act' ? 1.5 : 1.1;
    h.set(0.35 * R, y * 1.02, back * R + 0.3);
    d.set(-0.04, 0.02, 1);
  } else if (kind === 'disc') {
    if (st === 'pre' || st === 'glint') {
      h.set(0.2 * R, y * 1.9 + 0.1 * g, 0.1);
      d.set(0, 1, -0.35);
    } else {
      h.set(0.1, 0.35, 0.75 * R);
      d.set(0, -0.35, 1);
    }
  } else {
    h.set(0.5 * R, y * 1.6, 0.4);
    d.set(0.1, 1, 0.1);
    if (st === 'act' || st === 'rec') {
      h.set(0.2, y, 0.9 * R);
      d.set(0, 0.2, 1);
    }
  }
}

const tipLag = () => ({ p: null });
function follow(o, x, y, z, k, dt) {
  if (!o.p) o.p = V(x, y, z);
  o.p.x = damp(o.p.x, x, k, dt);
  o.p.y = damp(o.p.y, y, k, dt);
  o.p.z = damp(o.p.z, z, k, dt);
  return o.p;
}

export class Squid extends Rig {
  // you, and the one who ate first
  constructor(scene, o = {}) {
    super(scene);
    this.S = o.size || 1;
    const c = (this.c = {
      skin: 0x5b2a9d,
      deep: 0x2b1260,
      tip: 0xff5fa8,
      eye: 0xe9ff4d,
      cloth: 0xff3b2f,
      blade: 0xf2fdff,
      ...o.c,
    });
    const S = this.S;
    const skin = this.m(c.skin, { shade: c.deep, rim: o.rim ?? 0xc9a0ff, gloss: 0.955 }),
      vc = this.m(0xffffff, { vc: 1, shade: 0x6b5aa8, rim: o.rim ?? 0xffb8dc, gloss: 0.95 });
    const hg = ball(0.6 * S, 28, 20),
      p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) / S,
        y = p.getY(i) / S,
        z = p.getZ(i) / S;
      const u = max(0, y);
      z -= u * u * 1.35;
      y *= 1 + u * 0.75;
      x *= 1 - u * 0.42;
      if (z > 0 && y < 0.15) z *= 0.92;
      p.setXYZ(i, x * S, y * S, z * S);
    }
    hg.computeVertexNormals();
    this.head = this.add(hg, skin, { p: [0, 1.28 * S, 0] });
    const eg = ball(0.17 * S, 14, 10);
    this.eyes = [-1, 1].map((s) => {
      const e = this.add(eg, this.m(c.eye, { glow: 1, gloss: 0.9 }), {
        to: this.head,
        p: [0.33 * s * S, 0.02, 0.44 * S],
        s: [1, 0.72, 0.6],
        r: [0, 0.5 * s, -0.35 * s],
        sh: false,
      });
      e.add(
        part(ball(0.075 * S, 10, 8), this.m(0x180828, { glow: 1 }), {
          p: [0, 0, 0.13 * S],
          s: [1.5, 0.6, 1],
          out: false,
          sh: false,
        }),
      );
      return e;
    });
    this.legs = this.strands(8, 9, 7, vc);
    this.feet = new Feet(
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * TAU;
        return [sin(a) * 0.72 * S, cos(a) * 0.72 * S];
      }),
      { step: 0.5 * S, T: 0.1, lift: 0.22, lead: 0.07, max: 4 },
    );
    this.face = this.strands(6, 9, 6, vc);
    this.arm = this.strands(2, 10, 7, vc);
    for (let i = 0; i < 8; i++) this.legs.color(i, c.skin, c.tip);
    for (let i = 0; i < 6; i++) this.face.color(i, c.skin, c.tip);
    this.arm.color(0, c.skin, c.tip);
    this.arm.color(1, c.skin, c.tip);
    this.fl = Array.from({ length: 6 }, tipLag);
    this.scarf = this.strands(2, 8, 4, this.m(c.cloth, { shade: 0x9a1440 }));
    this.sl = [0, 1].map(() => [tipLag(), tipLag(), tipLag()]);
    this.add(new THREE.TorusGeometry(0.42 * S, 0.12 * S, 8, 20), this.mats[this.mats.length - 1], {
      p: [0, 0.88 * S, 0.02],
      r: [PI / 2, 0, 0],
    });
    const mkB = (L) => {
      const s = new THREE.Group();
      s.add(part(bladeGeo(L, 0.15, 0.2), this.m(c.blade, { shade: 0x9fd4ff, glow: 0.55 })));
      s.add(part(new THREE.CylinderGeometry(0.045, 0.05, 0.36, 7), this.m(0x2a1330), { p: [0, -0.17, 0] }));
      s.add(part(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 12), this.m(0xffc93d), {}));
      this.w.add(s);
      return s;
    };
    this.mkB = mkB;
    this.sword = mkB(1.75 * S);
    this.sword2 = mkB(1.25 * S);
    this.sword2.visible = false;
    this.grow = {};
    this.hd = V();
    this.dd = V();
    this.eatT = 0;
  }
  setBlade(id) {
    if (this.bl === id) return;
    this.bl = id;
    const P = {
      drowned: [1.75, 0.15, 0.2, 0xf2fdff, 0],
      needle: [2.75, 0.09, 0, 0xfff1d8, 0],
      penance: [1.75, 0.36, 0.04, 0xffc9a8, 0],
      pair: [1.3, 0.14, 0.34, 0xffd3ea, 0],
      wick: [1.65, 0.13, 0.1, 0xffdf6b, 0.5],
    }[id];
    const mk = () => {
      const s = new THREE.Group();
      s.add(part(bladeGeo(P[0], P[1], P[2], P[4]), this.m(P[3], { shade: C(P[3]).multiply(C(0x9fb4ff)), glow: 0.5 })));
      s.add(part(new THREE.CylinderGeometry(0.045, 0.05, 0.4, 7), this.m(0x2a1330), { p: [0, -0.18, 0] }));
      s.add(
        part(
          id === 'penance' ? new THREE.BoxGeometry(0.5, 0.09, 0.16) : new THREE.CylinderGeometry(0.13, 0.13, 0.035, 12),
          this.m(id === 'wick' ? 0xff3b2f : 0xffc93d),
          {},
        ),
      );
      if (id === 'wick')
        s.add(part(ball(0.13, 10, 8), this.m(0xffb01f, { glow: 1, rim: 0xffffff }), { p: [0, 1.72, 0.32], sh: false }));
      this.w.add(s);
      return s;
    };
    this.w.remove(this.sword);
    this.sword = mk();
    if (id === 'pair') {
      this.w.remove(this.sword2);
      this.sword2 = mk();
      this.sword2.visible = true;
    }
  }
  mutate(id) {
    if (this.grow[id]) return;
    this.grow[id] = 1;
    const S = this.S;
    const H = this.head;
    if (id === 'reed') {
      const m = this.m(0xfff4e0, { shade: 0xffa58c });
      for (let i = 0; i < 5; i++)
        this.add(new THREE.ConeGeometry(0.05, 0.85 - abs(i - 2) * 0.13, 5), m, {
          to: H,
          p: [(i - 2) * 0.13, 0.78, -0.62],
          r: [-1.05, 0, -(i - 2) * 0.28],
        });
    }
    if (id === 'abbot') {
      const m = this.m(0xffc27a, { shade: 0xa8483c });
      for (let i = 0; i < 3; i++)
        this.add(ball(0.42 - i * 0.07, 14, 8), m, {
          to: H,
          p: [0, 0.02 - i * 0.27, -0.42 - i * 0.05],
          s: [1.15, 0.5, 0.75],
          r: [-0.5, 0, 0],
        });
    }
    if (id === 'cook') {
      const m = this.m(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.94 });
      this.add(
        lathe(
          [
            [0, 0.42],
            [0.3, 0.4],
            [0.46, 0.22],
            [0.5, 0],
            [0.58, -0.02],
            [0.58, -0.08],
            [0.44, -0.08],
          ],
          16,
        ),
        m,
        { to: H, p: [0, 0.62, -0.42], r: [-0.55, 0, 0.12] },
      );
      this.add(new THREE.TorusGeometry(0.13, 0.035, 6, 14), m, { to: H, p: [0.02, 1.06, -0.72], r: [-0.55, 0, 0] });
    }
    if (id === 'puppet') {
      this.strs = this.strands(4, 3, 4, this.m(0xff7fb4));
      this.bar = part(new THREE.BoxGeometry(0.9, 0.09, 0.14), this.m(0xb5733c), {});
      this.bar.add(part(new THREE.BoxGeometry(0.12, 0.09, 0.8), this.mats[this.mats.length - 1], {}));
      this.w.add(this.bar);
      this.bb = tipLag();
    }
    if (id === 'thread') this.sword2.visible = true;
    if (id === 'lamp') {
      this.lampS = this.strands(1, 8, 5, this.m(0x5b2a9d));
      this.lamp = part(ball(0.17, 12, 10), this.m(0xffd23d, { glow: 1, rim: 0xffffff }), {});
      this.w.add(this.lamp);
      this.ll = tipLag();
    }
  }
  update(q, dt) {
    // q: {x,z,y,a,st,t,combo,c,win,eatPos,flash,e (enemy sim object when it is a foe), guard}
    const S = this.S;
    this.base(q.x, q.y || 0, q.z, q.a, dt, q.flash || 0);
    const t = this.t,
      st = q.st,
      h = this.hd,
      d = this.dd,
      sp = hypot(this.v.x, this.v.z);
    this.head.position.y = 1.28 * S + 0.035 * sin(t * 2.6) - (st === 'dash' ? 0.35 : 0) - (q.low || 0);
    this.head.rotation.x = st === 'dash' ? 0.7 : st === 'hurt' ? -0.4 : st === 'eat' ? 0.35 : 0.05 * sin(t * 1.7);
    this.head.rotation.z = 0.05 * sin(t * 1.3);
    const bl = t % 3.7 < 0.12 || st === 'hurt' ? 0.12 : 0.72;
    this.eyes.forEach((e) => (e.scale.y = damp(e.scale.y, bl * S, 40, dt)));
    // legs: planted tentacles
    this.feet.update(q.x, q.z, this.a, this.v.x, this.v.z, dt);
    const a = this._a,
      b = this._b,
      c = this._c;
    this.feet.f.forEach((f, i) => {
      const an = ((i + 0.5) / 8) * TAU,
        hx = sin(an) * 0.3 * S,
        hz = cos(an) * 0.3 * S;
      this.L(hx, 0.92 * S - (q.low || 0), hz, a);
      this.L(hx * 2.7, 0.62 * S, hz * 2.7, b);
      const tip = c.copy(f.p);
      tip.y += 0.05 + (q.y || 0) * 0.8;
      _w.set(f.p.x + (f.p.x - q.x) * 0.25, 0.02 + tip.y, f.p.z + (f.p.z - q.z) * 0.25);
      _u.set(lerp(q.x, f.p.x, 0.9), 0.05 + tip.y, lerp(q.z, f.p.z, 0.9));
      this.legs.bez(i, a, b, _u, _w, 0.2 * S, 0.035 * S, 0.8);
    });
    this.legs.done();
    // face tentacles
    for (let i = 0; i < 6; i++) {
      const k = (i - 2.5) / 2.5;
      this.L(k * 0.3 * S, (1.05 - abs(k) * 0.02) * S - (q.low || 0), (0.5 - abs(k) * 0.16) * S, a);
      const w = sin(t * 3 + i * 1.3) * 0.08;
      if (st === 'eat' && q.eatPos) {
        const u = clamp(q.t / 0.16, 0, 1),
          r = u * (q.t > 0.42 ? max(0, 1 - (q.t - 0.42) / 0.16) : 1);
        this.L(k * 0.5, 0.5, 0.8, b);
        _w.set(q.eatPos.x + cos(i * 2.1) * 0.45, 1 + sin(i * 2.1) * 0.4, q.eatPos.z + sin(i * 3) * 0.4);
        _u.lerpVectors(b, _w, r);
        follow(this.fl[i], _u.x, _u.y, _u.z, 40, dt);
        this.L(k * 1.1 * S, 1.6 * S, 0.9 * S, b);
        this.face.bez(i, a, b, _u.lerpVectors(b, this.fl[i].p, 0.6), this.fl[i].p, 0.1 * S, 0.05 * S);
        continue;
      }
      this.L((k * 0.52 + w) * S, (0.36 + 0.08 * sin(t * 2.2 + i * 2)) * S, (0.72 - abs(k) * 0.2 + w * 0.6) * S, b);
      const tp = follow(this.fl[i], b.x, b.y, b.z, 11, dt);
      this.L(k * 0.42 * S, 0.78 * S, 0.82 * S, b);
      _u.lerpVectors(b, tp, 0.55);
      _u.y -= 0.1;
      this.face.bez(i, a, b, _u, tp, 0.1 * S, 0.028 * S, 0.8);
    }
    this.face.done();
    // sword
    let k = 24;
    if (q.e) pose(q.e, 1.15 * S, h, d, t, q.gl || GLINT);
    else if (st === 'atk') {
      const c0 = q.c,
        n = q.combo,
        A = c0.a / 2,
        f = c0.flip ? -1 : 1,
        u = q.t < c0.pre ? 0 : clamp((q.t - c0.pre) / c0.act, 0, 1),
        th = (c0.heavy ? lerp(-A * 1.3, A * 1.25, out3(u)) : lerp(-A, A, out3(u))) * f;
      if (c0.thrust) {
        h.set(0.25, 0.95, u ? lerp(0.3, 1.5, out3(u)) : -0.5);
        d.set(-0.05, 0.02, 1);
      } else {
        h.set(sin(th) * 0.95, c0.heavy ? lerp(1.5, 0.75, u) : 0.9, cos(th) * 0.95);
        d.set(sin(th * 1.2), c0.heavy ? lerp(0.8, -0.1, u) : 0.05, cos(th * 1.2));
      }
      k = 55;
    } else if (st === 'guard') {
      h.set(0.62, 0.85, 0.72);
      d.set(-0.9, 0.55, 0.12);
      k = 50;
    } else if (st === 'dash') {
      h.set(0.6, 0.7, -0.5);
      d.set(0.3, 0.05, -1);
      k = 40;
    } else if (st === 'reed') {
      h.set(0.2, 0.9, 1.1);
      d.set(0, 0, 1);
      k = 80;
    } else if (st === 'cast') {
      h.set(0.1, 1.5, 0.9);
      d.set(0, 0.7, 0.7);
      k = 40;
    } else if (st === 'hurt') {
      h.set(0.95, 0.6, -0.1);
      d.set(0.9, 0.3, -0.3);
    } else if (st === 'eat') {
      h.set(0.9, 0.8, -0.1);
      d.set(0.8, 0.5, -0.4);
    } else if (st === 'dead') {
      h.set(0.8, 0.15, 0.2);
      d.set(1, 0.02, 0.2);
    } else {
      h.set(0.74, 0.62 + 0.03 * sin(t * 2.6), 0.18 - min(0.35, sp * 0.05));
      d.set(0.35, -0.16 + 0.02 * sin(t * 2.6), 0.95 - min(1.7, sp * 0.28));
      k = 14;
    }
    this.hold(this.sword, h, d, dt, k);
    this.L(0.4 * S, 1.0 * S, 0.12 * S, a);
    this.L(0.85 * S, 1.15 * S, 0.1 * S, b);
    _u.copy(this.sword.position).addScaledVector(_y.set(0, 1, 0).applyQuaternion(this.sword.quaternion), -0.55);
    _w.copy(this.sword.position).addScaledVector(_y, -0.1);
    this.arm.bez(0, a, b, _u, _w, 0.13 * S, 0.07 * S);
    this.L(-0.4 * S, 1.0 * S, 0.12 * S, a);
    this.L(-0.85 * S, 1.05 * S, 0.1 * S, b);
    if (this.sword2.visible) {
      this.L(-0.85 * S, (0.8 + 0.05 * sin(t * 2)) * S, 0.25 * S, this.sword2.position);
      this.sword2.quaternion.setFromEuler(
        _e.set(1.9 + 0.1 * sin(t * 2), this.a, st === 'atk' ? (q.c && q.c.flip ? -1.3 : 0.2) : 0.5, 'YXZ'),
      );
      _w.copy(this.sword2.position);
    } else if (st === 'guard') this.L(-0.35, 1.0, 0.85, _w);
    else this.L(-0.62 * S, (0.45 + 0.05 * sin(t * 2 + 1)) * S, 0.42 * S, _w);
    _u.lerpVectors(b, _w, 0.6);
    this.arm.bez(1, a, b, _u, _w, 0.13 * S, 0.05 * S);
    this.arm.done();
    // scarf trails
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        L = this.sl[i];
      this.L(0.2 * s * S, 0.92 * S, -0.35 * S, a);
      let px = a;
      for (let j = 0; j < 3; j++) {
        const wv = sin(t * 5 - j * 1.2 + i * 2) * 0.08 * (j + 1);
        this.L((0.22 + 0.13 * j) * s * S + wv, (0.72 - j * 0.16) * S, (-0.65 - j * 0.42) * S, b);
        follow(L[j], b.x, b.y, b.z, 16 - j * 4, dt);
      }
      this.scarf.bez(i, a, L[0].p, L[1].p, L[2].p, 0.1 * S, 0.13 * S);
    }
    this.scarf.done();
    if (this.strs) {
      this.L(0, 3.1, -0.5, b);
      const p = follow(this.bb, b.x, b.y, b.z, 6, dt);
      this.bar.position.copy(p);
      this.bar.rotation.set(0.15 * sin(t * 1.4), this.a, 0.2 * sin(t * 1.1), 'YXZ');
      [
        [-0.4, 0, -0.6, 1.0, 0.1],
        [0.4, 0, 0.6, 1.0, 0.1],
        [0, -0.35, 0, 1.9, -0.7],
        [0, 0.35, 0, 1.6, 0.35],
      ].forEach(([bx, bz, x, y, z], i) => {
        a.set(p.x + bx, p.y, p.z + bz);
        this.L(x, y, z, _w);
        this.strs.bez(i, a, _u.lerpVectors(a, _w, 0.3), b.lerpVectors(a, _w, 0.7), _w, 0.02, 0.02);
      });
      this.strs.done();
    }
    if (this.lamp) {
      this.L(0, 2.0, -0.3, a);
      this.L(0.05 * sin(t * 2), 2.35, 0.75, b);
      const p = follow(this.ll, b.x, b.y, b.z, 9, dt);
      this.lamp.position.copy(p);
      this.L(0, 2.9, -0.1, b);
      this.lampS.bez(0, a, b, _u.copy(p).setY(p.y + 0.5), p, 0.07, 0.03);
      this.lampS.done();
    }
  }
}
for (const k of ['_a', '_b', '_c']) Rig.prototype[k] = V();
const _w = V(),
  _u = V(),
  _e = new THREE.Euler();

class Foe extends Rig {
  // shared enemy update
  constructor(scene, S = 1) {
    super(scene);
    this.S = S;
    this.hd = V();
    this.dd = V();
  }
  blade(L, w, curve, col = 0xfff6e2, o = {}) {
    const s = new THREE.Group();
    s.add(part(bladeGeo(L, w, curve, o.hook || 0), this.m(col, { shade: 0xffb59a, glow: 0.4 })));
    s.add(part(new THREE.CylinderGeometry(0.04, 0.045, o.grip || 0.3, 6), this.m(0x2a1330), { p: [0, -(o.grip || 0.3) / 2, 0] }));
    this.w.add(s);
    return s;
  }
  update(e, dt, gl) {
    const dead = e.st === 'dead',
      sp = e.spawnT > 0 ? clamp(1 - e.spawnT / 0.7, 0, 1) : 1;
    this.e = e;
    const wob = e.st === 'broken' ? 0.12 * sin(e.t * 22) * max(0, 1 - e.t) : 0;
    const a = e.a + (e.st === 'broken' || e.st === 'kneel' ? 0 : 0) + wob;
    const fl = e.master ? 0.3 : 0.7;
    const y = (e.y || 0) - (1 - ease(sp)) * 2.2 - (dead ? e.t * 1.6 : 0);
    this.base(e.x, y, e.z, a, dt, e.flash > 0 ? fl : 0);
    if (dead) this.g.rotateX(-min(1.2, e.t * 4));
    this.low = damp(this.low || 0, e.st === 'broken' || e.st === 'kneel' ? 1 : 0, 9, dt);
    pose(e, this.R || 0.9, this.hd, this.dd, this.t, gl);
    if (e.st === 'kneel') {
      this.hd.set(0.8 * this.R, 0.3, 0.4);
      this.dd.set(0.9, 0, 0.4);
    }
    this.body(e, dt, dead);
  }
  sw(k = 26) {
    return (e) => 0;
  }
}
const legsOff = (n, r, ph = 0.5) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + ph) / n) * TAU;
    return [sin(a) * r, cos(a) * r];
  });

class Skit extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.85;
    const col = 0xff4a2e;
    const m = this.m(col, { shade: 0xa3154a, gloss: 0.97 });
    this.bd = this.add(
      lathe(
        [
          [0, -0.42],
          [0.3, -0.3],
          [0.42, 0],
          [0.34, 0.35],
          [0.14, 0.72],
          [0, 1.0],
        ],
        12,
      ),
      m,
      { p: [0, 0.95, 0] },
    );
    this.add(ball(0.17, 12, 8), this.m(0xfff6e2, { glow: 0.6 }), { to: this.bd, p: [0, 0.08, 0.36] }).add(
      part(ball(0.08, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0, 0.13], out: false, sh: false }),
    );
    this.lg = this.strands(5, 8, 5, this.m(0x7a1238));
    this.ft = new Feet(legsOff(4, 0.78), { step: 0.6, T: 0.1, lift: 0.3 });
    this.sword = this.blade(1.35, 0.14, 0.2);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.45;
    this.bd.position.y = 0.95 - lo + 0.05 * sin(t * 6);
    this.bd.rotation.x = 0.25 * this.low + (e.st === 'pre' || e.st === 'glint' ? -0.25 : e.st === 'act' ? 0.4 : 0.1);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.3, 0.85 - lo, oz * 0.3, this._a);
      this.L(ox * 1.15, 1.25 - lo, oz * 1.15, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      this.lg.leg(i, this._a, this._b, _w, 0.075, 0.025);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 22);
    this.L(0.25, 1.0 - lo, 0.1, this._a);
    this.L(0.7, 1.35 - lo, 0.1, this._b);
    this.lg.leg(4, this._a, this._b, this.sword.position, 0.08, 0.05);
    this.lg.done();
  }
}
class Stilt extends Foe {
  constructor(s) {
    super(s);
    this.R = 1.1;
    const m = this.m(0xffa51f, { shade: 0xb0402c });
    this.bd = this.add(
      lathe(
        [
          [0, -0.25],
          [0.28, -0.2],
          [0.5, 0],
          [0.3, 0.12],
          [0.1, 0.45],
          [0, 0.5],
        ],
        10,
      ),
      m,
      { p: [0, 1.95, 0] },
    );
    this.add(ball(0.14, 10, 8), this.m(0xfff6e2, { glow: 0.6 }), { to: this.bd, p: [0, -0.12, 0.3] }).add(
      part(ball(0.065, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0, 0.1], out: false, sh: false }),
    );
    this.lg = this.strands(4, 8, 5, this.m(0x5e1d3a));
    this.ft = new Feet(legsOff(3, 0.85, 0), { step: 0.8, T: 0.14, lift: 0.5, max: 1 });
    this.sword = this.blade(1.9, 0.12, 0.02, 0xfff6e2, { grip: 1.2 });
  }
  body(e, dt) {
    const lo = this.low * 0.95,
      t = this.t;
    this.bd.position.y = 1.95 - lo + 0.06 * sin(t * 3);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.25, 1.9 - lo, oz * 0.25, this._a);
      this.L(ox * 1.2, 1.55 - lo * 0.3, oz * 1.2, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      this.lg.leg(i, this._a, this._b, _w, 0.07, 0.025);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    this.L(0.2, 1.85 - lo, 0.1, this._a);
    this.L(0.65, 1.7 - lo, 0, this._b);
    this.lg.leg(3, this._a, this._b, this.sword.position, 0.07, 0.05);
    this.lg.done();
  }
}
class Jelly extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.8;
    this.bd = this.add(
      lathe(
        [
          [0, 0.55],
          [0.3, 0.5],
          [0.52, 0.28],
          [0.62, 0],
          [0.55, -0.16],
          [0.42, -0.08],
          [0, 0.0],
        ],
        16,
      ),
      this.m(0x23c7c0, { shade: 0x136a92, rim: 0xe4fff4, gloss: 0.95 }),
      { p: [0, 1.5, 0] },
    );
    this.cr = this.add(ball(0.22, 12, 8), this.m(0xffe45c, { glow: 1 }), { p: [0, 1.38, 0] });
    this.tn = this.strands(6, 8, 5, this.m(0x14808f));
    this.lg = Array.from({ length: 6 }, tipLag);
  }
  body(e, dt) {
    const t = this.t,
      pu = sin(t * 3),
      y = 1.55 + 0.14 * pu - this.low * 0.9;
    this.bd.position.y = y;
    const c = e.st === 'pre' || e.st === 'glint' ? 1.35 : 1;
    this.bd.scale.set(c * (1 + 0.06 * pu), (1 / c) * (1 - 0.06 * pu), c * (1 + 0.06 * pu));
    this.cr.position.y = y - 0.1;
    this.cr.scale.setScalar(damp(this.cr.scale.x, e.st === 'glint' ? 2 : e.st === 'pre' ? 1.5 : 1, 14, dt));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      this.L(sin(a) * 0.35, y - 0.05, cos(a) * 0.35, this._a);
      this.L(sin(a) * 0.42 + 0.1 * sin(t * 2 + i), y - 1.15 + 0.1 * pu, cos(a) * 0.42, this._b);
      const p = follow(this.lg[i], this._b.x, this._b.y, this._b.z, 7, dt);
      this.L(sin(a) * 0.5, y - 0.5, cos(a) * 0.5, this._b);
      this.tn.bez(i, this._a, this._b, _u.lerpVectors(this._b, p, 0.5), p, 0.06, 0.02);
    }
    this.tn.done();
  }
}
const coil = (r, hgt, tiers, n = 18) => {
  const P = [[r * 0.8, -0.1]];
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers,
      v = (i + 1) / tiers,
      R0 = r * (1 - u * 0.86),
      R1 = r * (1 - v * 0.86);
    P.push(
      [R0, hgt * u + 0.02],
      [R0 * 1.04, hgt * (u + 0.35 / tiers)],
      [lerp(R0, R1, 0.55), hgt * (u + 0.85 / tiers)],
      [R1 * 0.95, hgt * v],
    );
  }
  P.push([0, hgt * 1.08]);
  return lathe(P, n);
};
class Shell extends Foe {
  constructor(s, o = {}) {
    super(s, o.S || 1);
    const S = this.S;
    this.R = 1.35 * S;
    const n = (this.n = o.legs || 6);
    this.bd = this.add(
      o.geo || coil(0.95 * S, 1.35 * S, o.tiers || 4),
      this.m(o.c || 0xf7a59b, { shade: o.sh || 0x9d3b6e, gloss: 0.975 }),
      { p: [0, 0.6 * S, 0] },
    );
    this.fc = this.add(ball(0.42 * S, 14, 10), this.m(0x3a1138, { shade: 0x1b0720 }), {
      p: [0, 0.62 * S, 0.62 * S],
      s: [1.3, 0.7, 0.8],
    });
    this.ey = [-1, 1].map((k) =>
      this.add(ball(0.1 * S, 8, 6), this.m(o.eye || 0xffe45c, { glow: 1 }), {
        p: [0.24 * k * S, 0.66 * S, 0.93 * S],
        out: false,
        sh: false,
      }),
    );
    this.lg = this.strands(n + 2, 8, 6, this.m(o.leg || 0x8c2b56));
    this.ft = new Feet(legsOff(n, 1.35 * S), { step: 0.65 * S, T: 0.15, lift: 0.3 * S, max: 2 });
    this.sword = this.blade(1.75 * S, 0.3 * S, 0.05, 0xfff6e2, { grip: 0.5 * S });
  }
  body(e, dt) {
    const S = this.S,
      t = this.t,
      lo = this.low * 0.35 * S;
    this.bd.position.y = 0.6 * S - lo + 0.03 * sin(t * 2.4);
    this.bd.rotation.x = e.st === 'pre' || e.st === 'glint' ? -0.22 : e.st === 'act' ? 0.3 : -0.06 + this.low * 0.25;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.45, 0.65 * S - lo, oz * 0.45, this._a);
      this.L(ox * 0.98, 0.95 * S - lo, oz * 0.98, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      this.lg.leg(i, this._a, this._b, _w, 0.15 * S, 0.05 * S);
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 50 : 14);
    const n = this.n;
    this.L(0.55 * S, 0.75 * S - lo, 0.55 * S, this._a);
    this.L(1.3 * S, 1.15 * S - lo, 0.5 * S, this._b);
    this.lg.leg(n, this._a, this._b, this.sword.position, 0.16 * S, 0.1 * S);
    this.L(-0.55 * S, 0.7 * S - lo, 0.55 * S, this._a);
    this.L(-1.25 * S, 0.95 * S, 0.7 * S, this._b);
    this.L(-0.75 * S, (0.45 + 0.06 * sin(t * 2)) * S, 1.25 * S, _w);
    this.lg.leg(n + 1, this._a, this._b, _w, 0.16 * S, 0.12 * S);
    this.lg.done();
  }
}
class Eel extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.7;
    this.rb = this.strands(1, 22, 8, this.m(0xffffff, { vc: 1, shade: 0x5a46a0, gloss: 0.96 }));
    this.rb.color(0, 0xff4f8b, 0x3f2bd6);
    this.fins = this.strands(2, 8, 4, this.m(0xffd23d));
    this.hist = [];
    this.hdm = this.add(ball(0.3, 14, 10), this.m(0xff4f8b, { shade: 0x8c1a7c, gloss: 0.95 }), {
      p: [0, 1.0, 0],
      s: [0.9, 0.8, 1.5],
    });
    [-1, 1].forEach((k) =>
      this.add(ball(0.08, 8, 6), this.m(0xf4ffd0, { glow: 1 }), {
        to: this.hdm,
        p: [0.2 * k, 0.12, 0.14],
        out: false,
        sh: false,
      }),
    );
    this.sword = this.blade(1.35, 0.13, -0.05);
  }
  body(e, dt) {
    const t = this.t,
      y = 1.0 + 0.12 * sin(t * 3) - this.low * 0.7;
    this.hdm.position.y = y;
    const c = e.st === 'pre' || e.st === 'glint';
    this.L(0, y, 0, this._a);
    const H = this.hist;
    if (!H.length)
      for (let i = 0; i < 24; i++) {
        this.L(0, y, -i * 0.13, this._b);
        H.push(this._b.clone());
      }
    H[0].copy(this._a);
    for (let i = 1; i < H.length; i++) {
      const k = i / H.length;
      this.L(
        sin(t * 4 - i * 0.55) * 0.1 * (c ? 2.4 : 1),
        y - 0.35 * k + 0.12 * sin(t * 3 - i * 0.4),
        -i * (c ? 0.05 : 0.1),
        this._b,
      );
      H[i].lerp(this._b, 1 - Math.exp(-(3 + 5 * (1 - k)) * dt));
      const d = _u.subVectors(H[i], H[i - 1]),
        l = d.length(),
        mx = 0.135;
      if (l > mx) H[i].copy(H[i - 1]).addScaledVector(d, mx / l);
    }
    this.rb.set(
      0,
      (u, o) => {
        const f = u * (H.length - 1),
          i = min(H.length - 2, f | 0);
        o.lerpVectors(H[i], H[i + 1], f - i);
      },
      (u) => 0.25 * (1 - u * 0.85) * (1 + 0.2 * sin(u * 9)),
    );
    this.rb.done();
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      this.L(0.15 * s, y + 0.1, 0, this._a);
      this.L((0.7 + 0.1 * sin(t * 6)) * s, y + 0.35, -0.6, this._b);
      this.L(0.5 * s, y + 0.5, 0, _w);
      this.fins.bez(i, this._a, _w, _u.lerpVectors(_w, this._b, 0.7), this._b, 0.06, 0.09);
    }
    this.fins.done();
    this.hd.set(0, y - 0.05, 0.35 + (e.st === 'act' ? 0.3 : c ? -0.15 : 0));
    this.dd.set(0, 0.02, 1);
    this.hold(this.sword, this.hd, this.dd, dt, 40);
  }
}
class Bell extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.9;
    this.bd = this.add(
      lathe(
        [
          [0.62, -0.5],
          [0.7, -0.42],
          [0.52, -0.1],
          [0.44, 0.4],
          [0.3, 0.7],
          [0.1, 0.8],
          [0.12, 0.95],
          [0, 1],
        ],
        16,
      ),
      this.m(0xffc21f, { shade: 0xb5482b, gloss: 0.96 }),
      { p: [0, 1.35, 0] },
    );
    this.cl = this.add(ball(0.2, 10, 8), this.m(0xff3b5c, { gloss: 0.9 }), { to: this.bd, p: [0, -0.6, 0] });
    this.lg = this.strands(3, 8, 5, this.m(0x7a1d49));
    this.ft = new Feet(legsOff(3, 0.8, 0), { step: 0.55, T: 0.16, max: 1 });
    [-1, 1].forEach((k) =>
      this.add(ball(0.09, 8, 6), this.m(0x2a0b2c, { glow: 1 }), {
        to: this.bd,
        p: [0.18 * k, 0.12, 0.43],
        s: [1, 1.7, 0.6],
        out: false,
        sh: false,
      }),
    );
  }
  body(e, dt) {
    const t = this.t,
      w = e.st === 'pre' ? 0.5 * sin(e.t * 9) : e.st === 'glint' ? 0.3 : 0.06 * sin(t * 2);
    this.bd.rotation.z = damp(this.bd.rotation.z, w, 18, dt);
    this.cl.position.x = -this.bd.rotation.z * 0.7;
    const lo = this.low * 0.5;
    this.bd.position.y = 1.35 - lo;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.6, 0.95 - lo, oz * 0.6, this._a);
      this.L(ox * 1.25, 0.75, oz * 1.25, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      this.lg.leg(i, this._a, this._b, _w, 0.09, 0.04);
    });
    this.lg.done();
  }
}

class Heron extends Foe {
  constructor(s) {
    super(s, 1.25);
    this.R = 1.35;
    const wh = this.m(0xfffaf0, { shade: 0x9aa7e0, rim: 0xffffff }),
      rd = this.m(0xff3b2f, { shade: 0x9a1440 });
    const g = ball(0.7, 22, 14),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      if (z < 0) {
        z *= 1.9;
        x *= 1 + z * 0.22;
        y *= 1 + z * 0.3;
        y += z * 0.12;
      }
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    this.bd = this.add(g, wh, { p: [0, 2.15, -0.1] });
    for (let i = 0; i < 5; i++)
      this.add(new THREE.ConeGeometry(0.13, 1.5, 5), i % 2 ? rd : wh, {
        to: this.bd,
        p: [(i - 2) * 0.17, -0.12, -1.35],
        r: [-1.85, 0, (i - 2) * 0.16],
      });
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 3; i++)
        this.add(ball(0.5, 12, 8), wh, {
          to: this.bd,
          p: [0.5 * k, 0.12 - i * 0.12, -0.2 - i * 0.35],
          s: [0.3, 0.55 - i * 0.05, 1.1 - i * 0.15],
          r: [0.15 + i * 0.1, 0.12 * k, 0.2 * k],
        });
    });
    this.nk = this.strands(1, 14, 8, wh);
    this.hdm = new THREE.Group();
    this.w.add(this.hdm);
    this.hdm.add(
      part(ball(0.21, 14, 10), wh, { s: [0.8, 0.8, 1.35] }),
      part(new THREE.ConeGeometry(0.085, 1.45, 6), this.m(0xffb21f, { shade: 0xc24a2a }), {
        p: [0, -0.04, 0.92],
        r: [PI / 2, 0, 0],
      }),
    );
    [-1, 1].forEach((k) =>
      this.hdm.add(part(ball(0.06, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0.155 * k, 0.05, 0.14], out: false, sh: false })),
    );
    for (let i = 0; i < 3; i++)
      this.hdm.add(
        part(new THREE.ConeGeometry(0.06, 1.0, 5), rd, {
          p: [(i - 1) * 0.08, 0.2, -0.55],
          r: [-1.2 - i * 0.12, 0, (i - 1) * 0.2],
        }),
      );
    this.lg = this.strands(4, 10, 6, this.m(0xff7a2f, { shade: 0x9a2a4a }));
    this.ft = new Feet(
      [
        [0.28, 0.1],
        [-0.28, 0],
      ],
      { step: 0.95, T: 0.16, lift: 0.7, max: 1, lead: 0.16 },
    );
    this.hl = tipLag();
    this.sword = this.blade(2.7, 0.14, 0.07, 0xfff6e2, { grip: 0.7 });
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 1.25,
      act = e.st === 'act' || e.st === 'glint' || e.st === 'pre',
      idle = !act && hypot(this.v.x, this.v.z) < 0.9 && !this.low;
    this.bd.position.y = 2.15 - lo + 0.05 * sin(t * 1.8);
    this.bd.rotation.x = act ? 0.15 : -0.12;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.one = damp(this.one || 0, idle ? 1 : 0, 6, dt);
    this.ft.f.forEach((f, i) => {
      const s = i ? -1 : 1;
      this.L(0.22 * s, 1.95 - lo, -0.05, this._a);
      this.L(0.34 * s, 1.15 - lo * 0.2, i ? 0.5 * this.one - 0.28 : -0.34, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      if (i) {
        this.L(-0.12, 1.0, 0.15, _u);
        _w.lerp(_u, this.one);
      }
      this.lg.leg(i, this._a, this._b, _w, 0.085, 0.045);
    });
    const th = e.st === 'act' ? 1.5 : e.st === 'pre' || e.st === 'glint' ? 0.35 : 0.85;
    this.L(0.12 * sin(t * 1.3), 3.95 - lo * 1.5 + 0.05 * sin(t * 2) - (th > 1 ? 0.6 : 0), th, this._b);
    const hp = follow(this.hl, this._b.x, this._b.y, this._b.z, 15, dt);
    this.hdm.position.copy(hp);
    this.hdm.rotation.set(0.15 + this.low * 0.6, this.a, 0, 'YXZ');
    this.L(0, 2.45 - lo, 0.4, this._a);
    this.L(0, 2.55 - lo, 1.75, this._b);
    this.L(0, 3.5 - lo, -0.75, _u);
    this.nk.bez(0, this._a, this._b, _u, hp, 0.25, 0.12, 0.5);
    this.nk.done();
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 16);
    this.L(0.5, 2.2 - lo, 0.15, this._a);
    this.L(1.05, 2.05 - lo, -0.1, this._b);
    this.lg.leg(2, this._a, this._b, this.sword.position, 0.1, 0.06);
    this.L(-0.5, 2.2 - lo, 0.15, this._a);
    this.L(-1.0, 1.9 - lo, 0, this._b);
    _w.copy(this.sword.position).addScaledVector(_y.set(0, 1, 0).applyQuaternion(this.sword.quaternion), -0.5);
    this.lg.leg(3, this._a, this._b, _w, 0.1, 0.06);
    this.lg.done();
  }
}
class Twin extends Foe {
  constructor(s, alt) {
    super(s, 1);
    this.R = 1.05;
    const c = alt ? { a: 0x16102e, b: 0x7de3ff, m: 0xffffff } : { a: 0xfff6ee, b: 0xff4f8b, m: 0x16102e };
    const cl = this.m(c.a, { shade: alt ? 0x05030f : 0xb8a7e8, rim: c.b, side: THREE.DoubleSide });
    this.bd = this.add(
      lathe(
        [
          [0.06, 0.95],
          [0.2, 0.8],
          [0.3, 0.45],
          [0.42, 0],
          [0.62, -0.5],
          [0.72, -0.75],
        ],
        14,
      ),
      cl,
      { p: [0, 1.5, 0] },
    );
    this.hdm = this.add(ball(0.32, 16, 12), this.m(c.m, { rim: c.b, gloss: 0.97 }), { p: [0, 2.6, 0.06], s: [0.75, 1.25, 0.6] });
    this.add(ball(0.09, 8, 6), this.m(c.b, { glow: 1 }), {
      to: this.hdm,
      p: [0, 0.02, 0.3],
      s: [0.6, 2.6, 0.7],
      out: false,
      sh: false,
    });
    this.st = this.strands(7, 9, 5, this.m(c.b, { shade: alt ? 0x2b5ca8 : 0xa8206e }));
    this.am = this.strands(2, 8, 5, cl);
    this.lgs = Array.from({ length: 7 }, tipLag);
    this.sword = this.blade(1.95, 0.13, 0.12, alt ? 0x9ff0ff : 0xffffff);
    this.s2 = this.blade(1.2, 0.12, 0.12, alt ? 0x9ff0ff : 0xffffff);
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.8,
      bob = 0.1 * sin(t * 2.4);
    this.bd.position.y = 1.5 - lo + bob;
    this.hdm.position.y = 2.72 - lo + bob;
    this.hdm.rotation.z = 0.12 * sin(t * 1.7) + this.low * 0.5;
    this.bd.rotation.y = t * 0.5;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        hr = i < 5;
      if (hr) {
        this.L(sin(a) * 0.5, 0.9 - lo + bob, cos(a) * 0.5, this._a);
        this.L(sin(a) * 0.7 + 0.1 * sin(t * 3 + i), 0.12, cos(a) * 0.7 - 0.1, this._b);
      } else {
        const s = i === 5 ? 1 : -1;
        this.L(0.12 * s, 2.95 - lo, -0.12, this._a);
        this.L(0.4 * s + 0.12 * sin(t * 2 + i), 1.4 - lo, -1.1, this._b);
      }
      const p = follow(this.lgs[i], this._b.x, this._b.y, this._b.z, hr ? 9 : 5, dt);
      this.L(hr ? sin(a) * 0.75 : 0, hr ? 0.5 : 3.1 - lo, hr ? cos(a) * 0.75 : -0.7, this._b);
      this.st.bez(i, this._a, this._b, _u.lerpVectors(this._b, p, 0.6), p, hr ? 0.09 : 0.1, 0.025);
    }
    this.st.done();
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 20);
    this.L(0.2, 2.15 - lo, 0, this._a);
    this.L(0.8, 2.0 - lo, -0.15, this._b);
    this.am.leg(0, this._a, this._b, this.sword.position, 0.09, 0.05);
    this.L(-0.75, 1.25 - lo, 0.4, this.s2.position);
    this.s2.quaternion.setFromEuler(_e.set(1.2, this.a, 0.5, 'YXZ'));
    this.L(-0.2, 2.15 - lo, 0, this._a);
    this.L(-0.85, 1.95 - lo, -0.1, this._b);
    this.am.leg(1, this._a, this._b, this.s2.position, 0.09, 0.05);
    this.am.done();
  }
}
class Lamp extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.0;
    const cl = this.m(0x2c1a6b, { shade: 0x120838, rim: 0xffb84d, side: THREE.DoubleSide });
    this.bd = this.add(
      lathe(
        [
          [0.02, -1.2],
          [0.12, -0.8],
          [0.34, -0.2],
          [0.62, 0.35],
          [0.7, 0.6],
          [0.5, 0.72],
          [0.3, 0.66],
        ],
        14,
      ),
      cl,
      { p: [0, 1.9, 0] },
    );
    this.lt = this.add(ball(0.4, 16, 12), this.m(0xffc93d, { glow: 1, rim: 0xffffff }), { p: [0, 2.95, 0], s: [1, 1.15, 1] });
    this.cg = this.add(new THREE.TorusGeometry(0.42, 0.04, 6, 20), cl, { p: [0, 2.95, 0] });
    this.cg2 = this.add(new THREE.TorusGeometry(0.42, 0.04, 6, 20), cl, { p: [0, 2.95, 0], r: [0, PI / 2, 0] });
    this.add(new THREE.ConeGeometry(0.62, 0.42, 14), cl, { p: [0, 3.58, 0] });
    [-1, 1].forEach((k) =>
      this.add(ball(0.07, 8, 6), this.m(0x2a0b2c, { glow: 1 }), {
        p: [0.15 * k, 2.95, 0.38],
        s: [1, 2, 0.6],
        out: false,
        sh: false,
      }),
    );
    this.bl = Array.from({ length: 6 }, () => this.blade(1.15, 0.13, 0.08, 0xffe9a8, { grip: 0.2 }));
    this.tn = this.strands(3, 9, 5, cl);
    this.lg = [tipLag(), tipLag(), tipLag()];
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 1.1,
      bob = 0.16 * sin(t * 1.9),
      sp = e.st === 'pre' ? 5 : e.st === 'glint' ? 1.5 : e.st === 'act' ? 14 : 1.3;
    this.ph = (this.ph || 0) + dt * sp;
    this.rr = damp(
      this.rr || 1.2,
      e.st === 'pre' || e.st === 'glint' ? 0.95 : e.st === 'act' || e.st === 'rec' ? 2.2 : 1.35,
      14,
      dt,
    );
    this.g.children.forEach((c) => {
      if (c.userData.y == null) c.userData.y = c.position.y;
      c.position.y = c.userData.y - lo + bob;
    });
    this.lt.scale.setScalar(1 + 0.05 * sin(t * 9) + (e.st === 'glint' ? 0.35 : 0));
    this.bl.forEach((b, i) => {
      const a = this.ph + (i / 6) * TAU;
      if (this.low > 0.4) {
        b.position.set(this.px + sin(a) * 1.4, 0.1, this.pz + cos(a) * 1.4);
        b.rotation.set(PI / 2, 0, a);
      } else {
        b.position.set(this.px + sin(a) * this.rr, this.py + 1.6 + bob + 0.15 * sin(t * 3 + i), this.pz + cos(a) * this.rr);
        b.rotation.set(0.2, a, e.st === 'act' ? 1.5 : 0.25, 'YXZ');
      }
    });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      this.L(sin(a) * 0.1, 1.0 - lo + bob, cos(a) * 0.1, this._a);
      this.L(sin(a) * 0.35, 0.25 + 0.1 * sin(t * 2 + i), cos(a) * 0.35 - 0.3, this._b);
      const p = follow(this.lg[i], this._b.x, this._b.y, this._b.z, 6, dt);
      this.tn.bez(i, this._a, _u.lerpVectors(this._a, p, 0.3), _w.lerpVectors(this._a, p, 0.7), p, 0.09, 0.02);
    }
    this.tn.done();
  }
}
class First {
  constructor(s) {
    this.q = new Squid(s, {
      size: 1.45,
      c: { skin: 0xf3e6d2, deep: 0x9c7fb0, tip: 0xff2f4e, eye: 0xff2f4e, cloth: 0x1c0a26, blade: 0xffe0d8 },
      rim: 0xffffff,
    });
    ['reed', 'abbot', 'thread', 'lamp'].forEach((k) => this.q.mutate(k));
    this.q.setBlade && 0;
    this.o = {};
  }
  update(e, dt, gl) {
    this.low = damp(this.low || 0, e.st === 'broken' || e.st === 'kneel' ? 0.6 : 0, 9, dt);
    const o = this.o;
    o.x = e.x;
    o.z = e.z;
    o.y = (e.y || 0) - (e.spawnT > 0 ? e.spawnT * 2 : 0);
    o.a = e.a;
    o.st = 'x';
    o.t = e.t;
    o.e = e;
    o.gl = gl;
    o.low = this.low;
    o.flash = e.flash > 0 ? 0.3 : 0;
    this.q.update(o, dt);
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

class Clam extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.8;
    const m = this.m(0x7b5cff, { shade: 0x35208f, rim: 0xd9ccff, gloss: 0.95 });
    const half = () => {
      const g = ball(0.72, 22, 10),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          a = Math.atan2(p.getX(i), p.getZ(i));
        const k = 1 + 0.07 * cos(a * 11);
        p.setXYZ(i, p.getX(i) * k * 1.15, max(0, y) * 0.62, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      return g;
    };
    this.up = new THREE.Group();
    this.dn = new THREE.Group();
    this.up.position.set(0, 0.42, -0.62);
    this.dn.position.set(0, 0.4, -0.62);
    this.up.add(part(half(), m, { p: [0, 0, 0.66] }));
    this.dn.add(part(half(), m, { p: [0, 0, 0.66], s: [1, -0.62, 1] }));
    this.g.add(this.up, this.dn);
    this.add(ball(0.3, 14, 10), this.m(0xffe9f2, { glow: 0.5 }), { p: [0, 0.5, 0.15] }).add(
      part(ball(0.14, 10, 8), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0.02, 0.2], out: false, sh: false }),
    );
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      c =
        e.st === 'pre'
          ? 0.05
          : e.st === 'glint'
            ? 0
            : e.st === 'act' || e.st === 'rec'
              ? 1.25
              : this.low > 0.3
                ? 1.5
                : 0.5 + 0.12 * sin(t * 2.2);
    this.o = damp(this.o ?? 0.5, c, e.st === 'act' ? 60 : 12, dt);
    this.up.rotation.x = -this.o;
    if (!this.low) this.g.position.y += abs(sin(t * 5)) * 0.12 * min(1, hypot(this.v.x, this.v.z));
    this.L(0, 1.1, 0.2, this.sword.position);
  }
}
class Urchin extends Foe {
  constructor(s) {
    super(s);
    this.R = 1;
    const L = [],
      b = ball(0.62, 16, 12);
    L.push(b);
    const q = new THREE.Quaternion(),
      n = 46;
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 2,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        d = V(cos(a) * r, y, sin(a) * r),
        c = new THREE.ConeGeometry(0.075, 0.62, 5);
      q.setFromUnitVectors(UPV, d);
      c.applyQuaternion(q);
      c.translate(d.x * 0.85, d.y * 0.85, d.z * 0.85);
      L.push(c);
    }
    this.rl = new THREE.Group();
    this.rl.add(part(merge(L), this.m(0x2b1f5e, { shade: 0x120a33, rim: 0xff5fa8 }), {}));
    this.g.add(this.rl);
    this.ey = this.add(ball(0.27, 12, 10), this.m(0xff5fa8, { glow: 0.8 }), { p: [0, 1.0, 0.72], sh: false });
    this.ey.add(part(ball(0.12, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0, 0.2], out: false, sh: false }));
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      sp = hypot(this.v.x, this.v.z),
      hot = e.st === 'pre' || e.st === 'glint';
    this.rl.position.y = 1.0 - this.low * 0.3;
    this.rl.rotateX(sp * dt * 1.1 + (hot ? dt * 16 : 0));
    const k = hot && e.atk && e.atk.s.shape.t === 'disc' ? 0.78 : e.st === 'act' ? 1.35 : 1 + 0.03 * sin(t * 3);
    this.sc = damp(this.sc || 1, k, e.st === 'act' ? 60 : 12, dt);
    this.rl.scale.setScalar(this.sc);
    this.ey.visible = sp < 5;
    this.ey.scale.y = this.low > 0.3 ? 0.3 : 1;
    this.L(0, 1.8, 0.3, this.sword.position);
  }
}
class Nurse extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.8;
    const w = this.m(0xfff4ee, { shade: 0xf09ab8, rim: 0xffffff }),
      pk = this.m(0xff7fb4, { shade: 0xa8205e });
    this.bd = this.add(
      lathe(
        [
          [0.05, 0.75],
          [0.24, 0.6],
          [0.3, 0.35],
          [0.36, 0.05],
          [0.62, -0.45],
          [0.5, -0.42],
          [0, -0.2],
        ],
        16,
      ),
      w,
      { p: [0, 1.5, 0] },
    );
    this.hdm = this.add(ball(0.27, 14, 10), pk, { p: [0, 2.35, 0.02] });
    [-1, 1].forEach((k) =>
      this.add(ball(0.055, 8, 6), this.m(0x1c0a26, { glow: 1 }), {
        to: this.hdm,
        p: [0.1 * k, 0, 0.24],
        s: [1, 0.4, 1],
        out: false,
        sh: false,
      }),
    );
    this.wg = [-1, 1].map((k) => this.add(ball(0.5, 12, 8), w, { p: [0.55 * k, 1.95, -0.2], s: [1.1, 0.12, 0.6] }));
    this.tn = this.strands(5, 8, 5, pk);
    this.lg = Array.from({ length: 5 }, tipLag);
    this.ln = this.strands(1, 16, 5, this.m(0xff3f8f, { glow: 1, rim: 0xffffff }), { sh: false });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      y = 0.12 * sin(t * 2.2) - this.low * 0.9;
    this.bd.position.y = 1.5 + y;
    this.hdm.position.y = 2.35 + y;
    this.wg.forEach((w, i) => {
      w.position.y = 1.95 + y;
      w.rotation.z = (i ? 1 : -1) * (0.35 + 0.5 * sin(t * 9));
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      this.L(sin(a) * 0.4, 1.1 + y, cos(a) * 0.4, this._a);
      this.L(sin(a) * 0.5, 0.3, cos(a) * 0.5, this._b);
      const p = follow(this.lg[i], this._b.x, this._b.y, this._b.z, 7, dt);
      this.tn.bez(i, this._a, _u.lerpVectors(this._a, p, 0.3), _w.lerpVectors(this._a, p, 0.7), p, 0.07, 0.02);
    }
    this.tn.done();
    const o = this.mate && this.mate.st !== 'dead' && e.st !== 'broken' && e.st !== 'dead' && e.spawnT <= 0 ? this.mate : null;
    this.ln.mesh.visible = !!o;
    if (o) {
      this.L(0, 1.7, 0.3, this._a);
      _w.set(o.x, 1.3 + max(-1.3, o.y || 0), o.z);
      this.ln.set(
        0,
        (u, q) => {
          q.lerpVectors(this._a, _w, u);
          q.y += sin(u * PI) * 0.9 + sin(u * 20 - t * 9) * 0.07;
        },
        () => 0.055 + 0.02 * sin(t * 8),
      );
      this.ln.done();
    }
    this.L(0, 2.0, 0.4, this.sword.position);
  }
}
const POT = lathe(
  [
    [0.35, -0.12],
    [0.95, 0.05],
    [1.25, 0.55],
    [1.22, 1.15],
    [1.02, 1.5],
    [1.2, 1.62],
    [1.2, 1.76],
    [0.98, 1.74],
    [0.92, 1.45],
    [0, 1.42],
  ],
  22,
);
class Cook extends Shell {
  constructor(s) {
    super(s, { S: 1.45, legs: 6, geo: POT, c: 0x3b57b0, sh: 0x1d2a6b, leg: 0xff5a3c });
    const S = this.S;
    this.soup = this.add(ball(1, 20, 6), this.m(0xffc93d, { shade: 0xe07a1f, gloss: 0.93 }), {
      to: this.bd,
      p: [0, 1.44, 0],
      s: [0.96, 0.12, 0.96],
    });
    this.ey.forEach((e) => {
      e.visible = false;
    });
    this.stk = this.strands(2, 7, 6, this.m(0xff5a3c, { shade: 0x9a1f3a }));
    this.eb = [-1, 1].map(() => {
      const b = part(ball(0.2, 12, 10), this.m(0xfff6e2, { glow: 0.5 }), {});
      b.add(part(ball(0.095, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0, 0.14], out: false, sh: false }));
      this.w.add(b);
      return b;
    });
    this.lad = new THREE.Group();
    this.lad.add(
      part(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 7), this.m(0xffc93d, { shade: 0xb5602b }), { p: [0, 0.95, 0] }),
      part(ball(0.34, 14, 8), this.mats[this.mats.length - 1], { p: [0, 1.95, 0.12], s: [1, 0.7, 1] }),
    );
    this.w.add(this.lad);
  }
  body(e, dt) {
    super.body(e, dt);
    const S = this.S,
      t = this.t,
      lo = this.low * 0.5;
    [-1, 1].forEach((k, i) => {
      this.L(0.3 * k * S, 0.75 * S - lo, 0.75 * S, this._a);
      this.L(0.42 * k * S + 0.05 * sin(t * 2 + i), (1.65 + 0.05 * sin(t * 3 + i * 2)) * S - lo * 2, 1.05 * S, this._b);
      _u.lerpVectors(this._a, this._b, 0.5);
      _u.z += 0.1;
      this.stk.bez(i, this._a, _u, _u, this._b, 0.12, 0.08);
      this.eb[i].position.copy(this._b);
      this.eb[i].rotation.set(this.low * 0.5, this.a, 0, 'YXZ');
    });
    this.stk.done();
    this.L(-0.75 * S, 0.5 * S, 1.25 * S, this.lad.position);
    this.lad.rotation.set(0.5 + 0.12 * sin(t * 2), this.a, 0.45, 'YXZ');
  }
}
class Puppet extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const wd = this.m(0xffe3c2, { shade: 0xc98a6a }),
      rd = this.m(0xff3b2f, { shade: 0x9a1440 }),
      dk = this.m(0x1c0a26);
    this.bd = this.add(
      lathe(
        [
          [0.46, -0.42],
          [0.4, -0.3],
          [0.24, 0.1],
          [0.3, 0.42],
          [0.1, 0.58],
          [0, 0.6],
        ],
        12,
      ),
      rd,
      { p: [0, 1.15, 0] },
    );
    this.hdm = this.add(ball(0.36, 16, 12), wd, { p: [0, 2.05, 0] });
    [-1, 1].forEach((k) => {
      this.add(ball(0.06, 8, 6), dk, { to: this.hdm, p: [0.13 * k, 0.03, 0.32], out: false, sh: false });
      this.add(ball(0.075, 8, 6), rd, { to: this.hdm, p: [0.21 * k, -0.1, 0.26], s: [1, 0.7, 0.4], out: false, sh: false });
    });
    this.add(ball(0.2, 10, 8), dk, { to: this.hdm, p: [0, 0.34, -0.08], s: [1, 0.8, 1] });
    this.lm = this.strands(4, 8, 5, wd);
    this.st = this.strands(5, 6, 4, this.m(0xff7fb4, { glow: 1 }), { sh: false });
    this.sword = this.blade(1.7, 0.13, 0.12);
    this.hand = new THREE.Group();
    const hm = this.m(0x2b1f6e, { shade: 0x120a3c, rim: 0xff7fb4, gloss: 0.96 });
    this.hand.add(
      part(ball(0.95, 18, 12), hm, { s: [1.3, 0.55, 1.05] }),
      part(new THREE.CylinderGeometry(0.42, 0.62, 2.6, 12), hm, { p: [0, 0.9, -1.35], r: [-0.85, 0, 0] }),
    );
    this.w.add(this.hand);
    this.fg = this.strands(5, 9, 7, hm);
    this.hl = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low,
      act = e.st === 'pre' || e.st === 'glint' || e.st === 'act',
      sp = hypot(this.v.x, this.v.z),
      jt = floor8(t * 8),
      hop = sp > 0.6 ? abs(sin(t * 9)) * 0.22 : 0,
      y = hop - lo * 0.62;
    this.bd.position.y = 1.15 + y;
    this.hdm.position.y = 2.05 + y * 1.1;
    this.hdm.rotation.z = 0.22 * sin(jt * 1.7) + lo * 0.7;
    this.bd.rotation.z = 0.12 * sin(jt * 1.1);
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 16);
    const slam = e.atk && e.atk.s.zones && e.st !== 'pre' ? 1 : 0;
    this.L(0.25 * sin(t * 1.1), 4.9 + 0.15 * sin(t * 1.7) + (act ? 0.35 : 0) - slam * 1.6 + lo * 1.4, -1.6 - lo * 0.8, this._b);
    const H = follow(this.hl, this._b.x, this._b.y, this._b.z, 7, dt);
    this.hand.position.copy(H);
    this.hand.rotation.set(0.25, this.a, 0.12 * sin(t * 1.3), 'YXZ');
    const tips = [];
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2;
      this.L(k * 0.98, 0, 0, _u).sub(_w.set(this.px, this.py, this.pz));
      const bx = H.x + _u.x,
        bz = H.z + _u.z;
      this._a.set(bx, H.y, bz);
      const s = sin(this.a),
        c = cos(this.a),
        f = 1.5 - abs(k) * 0.3;
      this._b.set(bx + s * 0.8, H.y + 0.4, bz + c * 0.8);
      const tp = V(bx + s * f, H.y - 0.75 + 0.2 * sin(t * 5 + i * 1.4), bz + c * f);
      this.fg.bez(i, this._a, this._b, _w.set(bx + s * f, H.y + 0.1, bz + c * f), tp, 0.27, 0.13);
      tips.push(tp);
    }
    this.fg.done();
    this.L(0.22, 1.5 + y, 0, this._a);
    this.L(0.62, 1.35 + y, -0.05, this._b);
    this.lm.leg(0, this._a, this._b, this.sword.position, 0.09, 0.07);
    this.L(-0.22, 1.5 + y, 0, this._a);
    this.L(-0.6, 1.4 + y, 0, this._b);
    const lh = this.L(-0.75, 1.15 + y + 0.25 * sin(jt * 2), 0.35, V());
    this.lm.leg(1, this._a, this._b, lh, 0.09, 0.07);
    const ft = [];
    [1, -1].forEach((k, i) => {
      const w = sp > 0.6 ? sin(t * 9 + i * PI) : 0;
      this.L(0.16 * k, 0.8 + y, 0, this._a);
      this.L(0.24 * k, 0.45 + y * 0.6, 0.18, this._b);
      const q = this.L(0.2 * k, max(0.05, w * 0.25), 0.05 + w * 0.35, V());
      this.lm.leg(2 + i, this._a, this._b, q, 0.1, 0.08);
      ft.push(q);
    });
    this.lm.done();
    const hp = this.L(0, 2.4 + y, 0, V()),
      to = [lh, ft[1], hp, ft[0], this.sword.position];
    tips.forEach((q, i) => {
      _u.lerpVectors(q, to[i], 0.5);
      if (lo > 0.3) _u.y -= 0.6;
      this.st.bez(i, q, _u, _u, to[i], 0.02, 0.02);
    });
    this.st.done();
  }
}
const floor8 = (v) => Math.floor(v);

export const RIGS = {
  skit: (s) => new Skit(s),
  spear: (s) => new Stilt(s),
  jelly: (s) => new Jelly(s),
  shell: (s) => new Shell(s),
  eel: (s) => new Eel(s),
  bell: (s) => new Bell(s),
  clam: (s) => new Clam(s),
  urchin: (s) => new Urchin(s),
  nurse: (s) => new Nurse(s),
  cook: (s) => new Cook(s),
  puppet: (s) => new Puppet(s),
  reed: (s) => new Heron(s),
  abbot: (s) => new Shell(s, { S: 1.75, tiers: 6, legs: 8, c: 0xffb65c, sh: 0xa83a55, leg: 0x7a1d49 }),
  thread: (s) => new Twin(s),
  lamp: (s) => new Lamp(s),
  first: (s) => new First(s),
};
export const echoRig = (s) => new Twin(s, true);
export const INKCOL = {
  skit: 0xff4a2e,
  spear: 0xffa51f,
  jelly: 0x23c7c0,
  shell: 0xf7a59b,
  eel: 0xff4f8b,
  bell: 0xffc21f,
  clam: 0x7b5cff,
  urchin: 0xff5fa8,
  nurse: 0xff7fb4,
  cook: 0xffc93d,
  puppet: 0xff3b2f,
  reed: 0xff3b2f,
  abbot: 0xffb65c,
  thread: 0xff4f8b,
  lamp: 0xffc93d,
  first: 0xff2f4e,
};
