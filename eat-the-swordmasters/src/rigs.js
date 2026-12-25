// The bodies. Everything here is tentacle, shell, stilt or bell: nothing has a human skeleton.
import * as THREE from 'three';
import { C, V, G, ink, part, Strands, Feet, clamp, lerp, damp, TAU, lathe, ball, bladeGeo, merge } from './gfx.js';
import { GLINT } from './data.js';
import { batch, unbatch } from './batch.js';
import { Goo, SHAPE } from './slime.js';
import { WIDE, COLOUR, carry } from './wideblades.js'; // five more swords
import { React } from './hitbody.js'; // how they take a blow, and how they stand about
import * as HS from './hitsword.js'; // how you cut, sword by sword
const { sin, cos, PI, abs, max, min, hypot, atan2 } = Math;
const ease = (u) => u * u * (3 - 2 * u),
  out3 = (u) => 1 - Math.pow(1 - u, 3);
const UPV = V(0, 1, 0),
  _x = V(),
  _y = V(),
  _z = V(),
  _m = new THREE.Matrix4();

export class Rig {
  constructor(scene) {
    this.g = new THREE.Group();
    this.w = new THREE.Group();
    this.scene = scene;
    scene.add(this.g, this.w);
    batch(this);
    this.mats = [];
    this.t = Math.random() * 9;
    this.v = V();
    this.lp = null;
    this.a = 0;
    this.sq = 0;
    this.sqv = 0;
    this.lean = V();
    this.hitRe = null; // hitbody.js
    this.hitW = new Float64Array(13);
    this.hitTall = 1;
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
    unbatch(this);
    this.scene.remove(this.g, this.w);
    // the materials share programs with every other body, so only the shapes are let go
    for (const q of [this.g, this.w]) q.traverse((o) => o.geometry && o.geometry.dispose());
  }
  vis(v) {
    this.g.visible = this.w.visible = v;
  }
  // local (x right, y up, z forward) to world: facing, leaning, squashed, and whatever hitbody.js says has been done to them. base()
  // works all of that out once, because there are hundreds of these in a frame
  L(x, y, z, o = V()) {
    const W = this.hitW,
      h = W[1] * x + W[4] * y + W[7] * z + W[10];
    return o.set(W[0] * x + W[3] * y + W[6] * z + W[9], h < W[12] ? W[12] : h, W[2] * x + W[5] * y + W[8] * z + W[11]);
  }
  hitFold() {
    const W = this.hitW,
      R = this.hitRe,
      M = R ? R.M : ONE,
      s = sin(this.a),
      c = cos(this.a),
      col = (k, x, y, z) => {
        W[k] = M[0] * x + M[4] * y + M[8] * z;
        W[k + 1] = M[1] * x + M[5] * y + M[9] * z;
        W[k + 2] = M[2] * x + M[6] * y + M[10] * z;
      };
    col(0, c, 0, -s);
    col(3, this.lean.x, this.hitTall, this.lean.z);
    col(6, s, 0, c);
    W[9] = this.px + (R ? R.T.x : 0);
    W[10] = this.py + (R ? R.T.y : 0);
    W[11] = this.pz + (R ? R.T.z : 0);
    W[12] = R && this.py > -0.05 ? 0.03 : -99; // nobody goes through the floor by leaning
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
    const s = (this.hitTall = max(0.16, 1 + this.sq + (this.hitRe ? this.hitRe.sq : 0)));
    const fat = min(1.5, 1 / Math.sqrt(s));
    this.g.scale.set(fat, s, fat);
    const R = this.hitRe;
    if (R) {
      R.P0.set(x, y, z);
      this.g.quaternion.premultiply(R.Q);
      this.g.position.add(R.T);
    }
    this.hitFold();
    for (const m of this.mats) m.uniforms.uFlash.value = flash;
  }
  kick(v) {
    this.sqv += v;
  }
  // as: where the hand is kept from one picture to the next, for whoever has another one
  hold(sword, h, d, dt, k = 26, as = this) {
    if (this.hitQuick) k = max(k, 80);
    as.hilt.lerp(h, 1 - Math.exp(-k * dt));
    as.dir.lerp(d, 1 - Math.exp(-k * dt));
    if (as.dir.lengthSq() < 0.01) as.dir.copy(d);
    const s = sin(this.a),
      c = cos(this.a),
      D = _y.set(as.dir.x * c + as.dir.z * s, as.dir.y, -as.dir.x * s + as.dir.z * c).normalize();
    this.L(as.hilt.x, as.hilt.y, as.hilt.z, sword.position);
    const F = _z.set(s, 0.2, c);
    _x.crossVectors(D, F).normalize();
    if (_x.lengthSq() < 0.1) _x.set(1, 0, 0);
    F.crossVectors(_x, D);
    _m.makeBasis(_x, D, F);
    sword.quaternion.setFromRotationMatrix(_m);
    if (this.hitRe) sword.quaternion.premultiply(this.hitRe.Q);
    if (this.hitLong && this.py > -0.05) {
      // the end of it lies on the floor, and does not go through
      _y.set(0, 1, 0).applyQuaternion(sword.quaternion);
      const l = this.hitLong,
        y = clamp((0.07 - sword.position.y) / l, -1, 0.9);
      if (_y.y < y) {
        const k = Math.sqrt(1 - y * y) / (hypot(_y.x, _y.z) || 1);
        sword.quaternion.premultiply(_q0.setFromUnitVectors(_y, _x.set(_y.x * k, y, _y.z * k)));
      }
    }
  }
}
const _q0 = new THREE.Quaternion(),
  ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const GO = 0.8;
// where a weapon is, in body space, for any attack: h = hilt, d = blade direction
export function pose(e, R, h, d, t, glintT) {
  const A = e.atk,
    s = A && A.s,
    sh = s && (s.shape || s.show),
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
  // it lands at the end of the glint, so that is when the blade is in the middle of its mark: it leaves a little before (GO)
  const go = st === 'glint' ? clamp((g - GO) / (1 - GO), 0, 1) : 0,
    end = st === 'rec' ? Math.exp(-e.t * 9) : 0; // and it goes on past, and comes back
  if (kind === 'arc') {
    const H = min(sh.a / 2, 2.6);
    let th =
      st === 'pre'
        ? -H * 1.2 * ease(pre)
        : st === 'glint'
          ? lerp(-H * (1.2 + 0.16 * min(1, g / GO)), -0.1 * H, go * go)
          : st === 'act'
            ? lerp(-0.1 * H, H * 1.12, out3(clamp(e.t / 0.07, 0, 1)))
            : H * (0.95 + 0.4 * end);
    th *= f;
    h.set(sin(th) * 0.95 * R + 0.1, y * (st === 'rec' ? 0.7 : 1.08 - 0.12 * go), cos(th) * 0.95 * R);
    d.set(sin(th * 1.15), st === 'pre' || st === 'glint' ? 0.42 * (1 - go) : st === 'rec' ? -0.12 : 0.02, cos(th * 1.15));
  } else if (kind === 'line') {
    const back =
      st === 'pre'
        ? -0.6 * ease(pre)
        : st === 'glint'
          ? lerp(-0.6 - 0.22 * min(1, g / GO), 1.0, go * go)
          : st === 'act'
            ? 1.55
            : 1.0 + 0.4 * end;
    h.set(0.35 * R, y * 1.02, back * R + 0.3);
    d.set(-0.04, 0.02 + 0.1 * (st === 'pre' ? ease(pre) : 0), 1);
  } else if (kind === 'disc') {
    if (st === 'pre' || st === 'glint') {
      const k = go * go;
      h.set(0.2 * R, lerp(y * (1.55 + 0.35 * (st === 'pre' ? ease(pre) : 1)) + 0.14 * g, 0.75, k), lerp(-0.05, 0.7 * R, k));
      d.set(0, lerp(1, 0.1, k), lerp(-0.5, 1, k));
    } else {
      h.set(0.1, 0.35 + 0.12 * end, 0.75 * R);
      d.set(0, -0.35 + 0.2 * end, 1);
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

export const tipLag = () => ({ p: null });
export function follow(o, x, y, z, k, dt) {
  if (!o.p) o.p = V(x, y, z);
  o.p.x = damp(o.p.x, x, k, dt);
  o.p.y = damp(o.p.y, y, k, dt);
  o.p.z = damp(o.p.z, z, k, dt);
  return o.p;
}

// how far down the ones round the mouth come: no two the same
const MOUTH = [0.5, 0.36, 0.27, 0.33, 0.24, 0.46];
// how much of you is holding itself up
const st0 = (q) => (q.st === 'dead' ? 2.5 : q.st === 'hurt' ? 0.8 : q.sag || 0);
// what people who are not in this file look like on you: id -> f(squid). squid.late holds what has to be moved every frame
export const MUTE = {};
export class Squid extends Rig {
  // you, and the one who ate first
  constructor(scene, o = {}) {
    super(scene);
    this.S = o.size || 1;
    const c = (this.c = {
      skin: 0x8234e0,
      deep: 0x43139a,
      tip: 0xff5fa8,
      eye: 0xe9ff4d,
      cloth: 0xff3b2f,
      blade: 0xf2fdff,
      ...o.c,
    });
    const S = this.S;
    // the soft part, all in one piece (slime.js). The head itself is only a place for things to hang from
    this.head = new THREE.Group();
    this.head.position.set(0, 1.28 * S, 0);
    this.g.add(this.head);
    this.goo = new Goo(this, { glow: 0xff6fd0, rim: o.rim ?? 0xe0b0ff, ...c }, S, { a: o.a, open: o.open });
    this.mats.push(this.goo.mat);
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
    this.feet = new Feet(
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * TAU;
        return [sin(a) * 0.72 * S, cos(a) * 0.72 * S];
      }),
      { step: 0.5 * S, T: 0.1, lift: 0.22, lead: 0.07, max: 4 },
    );
    this.fl = Array.from({ length: 6 }, tipLag);
    this.scarf = this.strands(2, 22, 12, this.m(c.cloth, { shade: 0x9a1440 }));
    this.sl = [0, 1].map(() => [tipLag(), tipLag(), tipLag()]);
    this.collar = this.add(new THREE.TorusGeometry(0.4 * S, 0.12 * S, 10, 30), this.mats[this.mats.length - 1], {
      p: [0, 0.77 * S, 0.02],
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
    this.hitLong = 1.75 * S; // how much of it there is beyond the hand
    this.sword = mkB(1.75 * S);
    this.sword2 = mkB(1.25 * S);
    this.sword2.visible = false;
    this.grow = {};
    this.hd = V();
    this.dd = V();
    this.eatT = 0;
  }
  dispose() {
    super.dispose();
    this.goo.free();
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
      stub: [1.9, 0.2, 0.02, 0xe8ffd0, 0],
    }[id] || [1.75, 0.15, 0.2, 0xf2fdff, 0];
    this.hitLong = { oar: 2.6, clapper: 0, reply: 2.1, question: 1.85, after: 1.8 }[id] ?? P[0];
    if (this.wCarry) this.wCarry.drop();
    this.wCarry = null;
    if (WIDE[id]) {
      this.w.remove(this.sword);
      this.sword = WIDE[id]((c, o) => this.m(c, o));
      this.w.add(this.sword);
      this.wCarry = carry(this, id);
      this.goo.token(id, COLOUR[id]);
      return;
    }
    this.goo.token(null);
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
    this.goo.put(SHAPE.blade, INKCOL[id] ?? 0xffffff, 0.17, 0); // and their sword, which is taking its time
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
    if (id === 'toad') {
      // his eyes, on top, where they can keep an eye on things
      const m = this.m(0x5fae3c, { shade: 0x1f5a3a, rim: 0xe2ff9a, gloss: 0.95 }),
        w = this.m(0x8fd04a, { shade: 0x2f7a3e });
      this.tEyes = [-1, 1].map((k) => {
        this.add(ball(0.25, 14, 10), m, { to: H, p: [0.33 * k, 0.5, -0.02] });
        const e = this.add(ball(0.2, 14, 10), this.m(0xffd23d, { glow: 0.8, gloss: 0.93 }), {
          to: H,
          p: [0.35 * k, 0.6, 0.06],
          sh: false,
        });
        e.add(
          part(ball(0.1, 10, 6), this.m(0x1c0a26, { glow: 1 }), {
            p: [0, 0.1, 0.12],
            s: [1.5, 0.55, 0.8],
            out: false,
            sh: false,
          }),
        );
        return e;
      });
      [
        [0, 0.78, -0.55, 0.13],
        [0.2, 0.62, -0.78, 0.1],
        [-0.22, 0.6, -0.72, 0.12],
        [0.03, 0.55, -1.02, 0.08],
      ].forEach(([x, y, z, r]) => this.add(ball(r, 8, 6), w, { to: H, p: [x, y, z] }));
    }
    if (id === 'moth') {
      this.wings = [-1, 1].map((k) => {
        const g = new THREE.Group();
        g.position.set(0.16 * k, 1.12, -0.36);
        g.add(mothWing(this, k, 0.62));
        this.g.add(g);
        return g;
      });
      const m = this.m(0xffe9cf, { shade: 0xe08a9a, side: THREE.DoubleSide });
      [-1, 1].forEach((k) => {
        const a = this.add(bladeGeo(0.85, 0.12, 0.35), m, { to: H, p: [0.14 * k, 0.5, 0.18] });
        a.rotation.set(0.35, 0, -0.55 * k);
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
    if (MUTE[id]) MUTE[id](this);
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
    if (!this.hitHand) this.hitHand = new HS.Hand(this);
    const cut = this.hitHand.step(q, dt); // where the body and both hands are, if this is a cut. And how they are in themselves
    this.base(q.x, q.y || 0, q.z, q.a, dt, q.flash || 0);
    const goo = this.goo;
    goo.motion(dt, q.x, q.z, st0(q));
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
    if (this.tEyes) this.tEyes.forEach((e) => (e.scale.y = damp(e.scale.y, (t + 1.1) % 5.3 < 0.3 ? 0.1 : 0.85, 14, dt)));
    if (this.wings)
      this.wings.forEach((w, i) => {
        const k = i ? 1 : -1,
          f = st === 'dash' || st === 'leap' ? 1.1 : st === 'eat' ? 0.1 : 0.55 + 0.3 * sin(t * (sp > 1 ? 13 : 3));
        w.rotation.set(-1.15, 0, 0.1 * k);
        w.rotation.y = damp(this.wf || 0, f, 20, dt) * k;
        if (i) this.wf = damp(this.wf || 0, f, 20, dt);
      });
    // legs: planted tentacles, with the last of each lying on the floor and curling
    this.feet.update(q.x, q.z, this.a, this.v.x, this.v.z, dt);
    const a = this._a,
      b = this._b,
      low = q.low || 0,
      duck = 1.28 * S - this.head.position.y, // the head comes down, and what grows out of it comes too
      up = (q.y || 0) * 0.8,
      drag = 0.02; // tips are late for everything
    this.feet.f.forEach((f, i) => {
      const an = ((i + 0.5) / 8) * TAU,
        sx = sin(an) * S,
        cz = cos(an) * S,
        dn = (y) => max(0.1, y * S - low * 0.85 - (duck - low) * 0.4);
      goo.to(this.L(sx * 0.18, 0.98 * S - duck, cz * 0.18, a));
      const rx = a.x,
        rz = a.z;
      goo.to(this.L(sx * 0.5, dn(0.9), cz * 0.5, a));
      goo.to(this.L(sx * 0.82, dn(0.68), cz * 0.82, a));
      const p = f.p;
      let ox = p.x - q.x,
        oz = p.z - q.z;
      const l = hypot(ox, oz) || 1,
        lift = f.t < 1 ? sin(f.t * PI) : 0,
        // each side curls its own way, and never quite the same
        w = (sin(an) > 0 ? -1 : 1) * S,
        c = (1 + 0.16 * sin(t * 1.7 + i * 2.1)) * S,
        vx = this.v.x * drag,
        vz = this.v.z * drag;
      ox /= l;
      oz /= l;
      const put = (o, s, y, k) =>
        goo.at(p.x + ox * o * c - oz * s * w - vx * k, p.y + up + y * S - lift * 0.1 * k, p.z + oz * o * c + ox * s * w - vz * k);
      put(-0.13, 0, 0.27, 0);
      put(0.0, 0, 0.075, 0);
      put(0.17, 0.02, 0.05, 0.6);
      put(0.31, 0.09, 0.045, 1);
      put(0.36, 0.22, 0.06, 1.4);
      put(0.25, 0.3, 0.09, 1.6);
      put(0.15, 0.24, 0.115, 1.6);
      put(0.19, 0.16, 0.115, 1.6);
      goo.vine(i, 0.2 * S, 0.02 * S, rx - q.x, 0.35, rz - q.z);
    });
    // the ones round the mouth
    for (let i = 0; i < 6; i++) {
      const k = (i - 2.5) / 2.5,
        side = k < 0 ? -1 : 1,
        long = MOUTH[i],
        w = sin(t * 2.3 + i * 1.3) * 0.05;
      goo.to(this.L(k * 0.24 * S, 1.06 * S - duck, (0.34 - abs(k) * 0.1) * S, a));
      goo.to(this.L(k * 0.36 * S, 0.96 * S - duck, (0.58 - abs(k) * 0.17) * S, a));
      if (st === 'eat' && q.eatPos) {
        // out, over, and round whoever it is
        const u = clamp(q.t / 0.16, 0, 1),
          r = u * (q.t > 0.42 ? max(0, 1 - (q.t - 0.42) / 0.16) : 1),
          E = q.eatPos,
          tp = this.fl[i];
        this.L(k * 0.5 * S, 0.5 * S, 0.8 * S, b);
        _w.set(E.x, 1 + 0.35 * sin(i * 2.1), E.z);
        _u.lerpVectors(b, _w, r);
        follow(tp, _u.x, _u.y, _u.z, 40, dt);
        goo.to(this.L(k * 0.95 * S, 1.35 * S, 0.8 * S, b));
        b.lerp(tp.p, 0.55);
        b.y += 0.25 * r;
        goo.to(b);
        const g0 = atan2(q.x - E.x, q.z - E.z) + side * (0.7 + 0.3 * abs(k)),
          R = 0.14 + 0.38 * r;
        for (let j = 0; j < 5; j++) {
          const g = g0 + side * j * 0.62;
          goo.at(tp.p.x + sin(g) * R, tp.p.y - j * 0.05, tp.p.z + cos(g) * R);
        }
        goo.vine(8 + i, 0.125 * S, 0.02 * S, side * 0.2, 0.3, 1);
        continue;
      }
      const s0 = sin(this.a),
        c0 = cos(this.a);
      this.L((k * 0.56 + w) * S, max(0.09, long * S - low * 0.6), (0.76 - abs(k) * 0.24 + w * 0.6) * S, b);
      const tp = follow(this.fl[i], b.x, b.y, b.z, 11, dt),
        // a little hook at the end, outwards, opening and closing
        hook = (0.12 + 0.02 * sin(t * 1.9 + i * 1.7)) * S,
        curl = (o, y, z) =>
          goo.at(tp.x + side * o * hook * c0 + z * hook * s0, tp.y + y * hook, tp.z - side * o * hook * s0 + z * hook * c0);
      goo.to(this.L(k * 0.46 * S, 0.78 * S - duck * 0.7, (0.76 - abs(k) * 0.2) * S, b));
      b.lerp(tp, 0.6);
      goo.to(b);
      curl(0, 0.35, 0);
      curl(0.25, -0.45, 0.2);
      curl(1.0, -0.6, 0.5);
      curl(1.55, 0.15, 0.6);
      curl(1.1, 0.75, 0.5);
      curl(0.55, 0.45, 0.4);
      goo.vine(8 + i, 0.125 * S, 0.018 * S, s0, 0.25, c0);
    }
    // sword
    let k = 24;
    if (q.e) {
      const g = q.gl || GLINT;
      this.hitQuick = q.e.st === 'glint' && q.e.t > GO * g;
      pose(q.e, 1.15 * S, h, d, t, g);
      if (this.hitRe) this.hitRe.hand(q.e, h, d, 1.15 * S);
    } else if (cut) {
      h.copy(this.hitHand.h);
      d.copy(this.hitHand.d);
      k = this.hitHand.k;
    } else if (st === 'wind') {
      // drawn back, and shaking a little once it is all the way
      const u = clamp((q.t - 0.12) / 0.75, 0, 1),
        w = u >= 1 ? 0.04 * sin(t * 60) : 0;
      h.set(0.5 + w, 0.95 + 0.4 * u, -0.25 - 0.5 * u);
      d.set(0.1, 0.25 + 0.3 * u, 0.9);
      k = 18;
    } else if (st === 'guard') {
      h.set(0.62, 0.85, 0.72);
      d.set(-0.9, 0.55, 0.12);
      k = 50;
    } else if (st === 'dash') {
      h.set(0.6, 0.7, -0.5);
      d.set(0.3, 0.05, -1);
      k = 40;
    } else if (q.bgDown) {
      // put down behind you, because somebody is being talked to
      h.set(0.72, 0.62, 0);
      d.set(0.2, -0.3, -1);
      k = 9;
    } else if (st === 'reed') {
      h.set(0.2, 0.9, 1.1);
      d.set(0, 0, 1);
      k = 80;
    } else if (st === 'leap') {
      h.set(0.15, 1.9, 0.5);
      d.set(0, -0.75, 0.6);
      k = 40;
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
      if (q.frontAim) (h.set(0.62, 0.92 + 0.02 * sin(t * 2.6), 0.66), d.copy(q.frontAim)); // at the word you are on (the title)
    }
    this.hold(this.sword, h, d, dt, k);
    // one arm out of the shoulder and three times round the handle
    goo.to(this.L(0.16 * S, 1.02 * S - duck * 0.9, 0.04 * S, a)).to(this.L(0.44 * S, 1.06 * S - duck * 0.9, 0.07 * S, a));
    this.L(0.8 * S, 1.02 * S - low * 0.8, 0.02 * S, b);
    b.lerp(this.sword.position, 0.25);
    b.y += 0.08 * S;
    goo
      .to(b)
      .grip(this.sword, b)
      .vine(14, 0.15 * S, 0.03 * S, a.x - q.x, 0.8, a.z - q.z);
    goo.to(this.L(-0.16 * S, 1.02 * S - duck * 0.9, 0.04 * S, a)).to(this.L(-0.44 * S, 1.06 * S - duck * 0.9, 0.07 * S, a));
    this.L(-0.8 * S, 1.0 * S - low * 0.8, 0.06 * S, b);
    const off = st === 'guard' ? 'guard' : this.hitHand.off;
    if (this.sword2.visible) {
      // the other sword has a hand of its own
      if (cut)
        this.hold(this.sword2, this.hitHand.h2, this.hitHand.d2, dt, k, this.hitTwo || (this.hitTwo = { hilt: V(-0.8, 0.8, 0.2), dir: V(0, 0.2, 1) })); // prettier-ignore
      else {
        const g = st === 'guard',
          m = this.hitTwo || (this.hitTwo = { hilt: V(-0.8, 0.8, 0.2), dir: V(0, 0.2, 1) });
        _w.set(g ? -0.3 : -0.78, g ? 0.95 : 0.66 + 0.04 * sin(t * 2), g ? 0.85 : 0.2 - min(0.35, sp * 0.05)).multiplyScalar(S);
        if (g) _u.set(0.9, 0.5, 0.15);
        else _u.set(-0.4, -0.12 + 0.03 * sin(t * 2.2), 0.95 - min(1.7, sp * 0.28));
        if (q.e) (_w.set(-0.85 * S, 0.8 * S, 0.25 * S), _u.set(-0.45, -0.3, 0.85));
        this.hold(this.sword2, _w, _u, dt, g ? 50 : 16, m);
      }
      b.lerp(this.sword2.position, 0.25);
      goo.to(b).grip(this.sword2, b);
    } else if (off === 'hilt' || off === 'shaft') {
      // both hands. On the oar they are a long way apart
      _w.set(0, off === 'shaft' ? 0.62 : -0.24, 0)
        .applyQuaternion(this.sword.quaternion)
        .add(this.sword.position);
      b.lerp(_w, 0.35);
      goo.to(b);
      _u.subVectors(b, _w).normalize();
      for (let j = 0; j < 4; j++) {
        const g = 0.6 + j * 1.7;
        _y.set(cos(g) * 0.14, j * 0.05, sin(g) * 0.14).applyQuaternion(this.sword.quaternion);
        goo.at(_w.x + _y.x, _w.y + _y.y, _w.z + _y.z);
      }
    } else if (off === 'polite' || off === 'hip') {
      // behind your back, with its end tucked in; or on the scabbard you do not have
      const p = off === 'polite';
      goo.to(b.lerp(this.L((p ? -0.62 : -0.66) * S, 0.62 * S, (p ? -0.42 : 0.12) * S, _w), 0.55));
      for (let j = 0; j < 5; j++) {
        const e = j * 1.15;
        goo.to(
          this.L(((p ? -0.12 : 0.18) - cos(e) * 0.13) * S, (0.66 + sin(e) * 0.11) * S, ((p ? -0.66 : 0.6) - 0.01 * j) * S, _w),
        );
      }
    } else if (off === 'out') {
      // flung wide, for balance, and the end of it streaming
      goo.to(b).to(this.L(-1.05 * S, 1.12 * S, -0.1 * S, _w));
      for (let j = 0; j < 4; j++)
        goo.to(this.L((-1.24 - j * 0.1 + j * j * 0.05) * S, (1.2 + 0.1 * sin(t * 9 + j)) * S, (-0.2 - j * 0.08) * S, _w));
    } else {
      // the other has nothing to hold, and curls
      const g = st === 'guard',
        y = (g ? 1.0 : 0.6 + 0.05 * sin(t * 2 + 1)) * S - low * 0.4,
        r = (0.13 + 0.015 * sin(t * 1.3)) * S;
      goo.to(b).to(this.L(-0.92 * S, lerp(0.84 * S, y, g ? 0.7 : 0.2), 0.24 * S, _w));
      for (let j = 0; j < 6; j++) {
        const e = 0.5 - j * 1.05,
          R = r * (1.35 - j * 0.16);
        goo.to(this.L(-0.8 * S + cos(e + PI) * R, y + sin(e + PI) * R + 0.02 * j, (g ? 0.62 : 0.4) * S + j * 0.02 * S, _w));
      }
    }
    goo.vine(15, 0.15 * S, 0.025 * S, a.x - q.x, 0.8, a.z - q.z);
    this.collar.position.y = 0.77 * S - low * 0.62;
    goo.web();
    goo.drawHead(dt, this.head);
    goo.strings(dt);
    goo.done();
    // scarf trails
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        L = this.sl[i];
      this.L(0.2 * s * S, 0.86 * S - low * 0.6, -0.36 * S, a);
      let px = a;
      for (let j = 0; j < 3; j++) {
        const wv = sin(t * 5 - j * 1.2 + i * 2) * 0.08 * (j + 1);
        this.L((0.22 + 0.13 * j) * s * S + wv, max(0.06, (0.72 - j * 0.16) * S - low * 0.6), (-0.65 - j * 0.42) * S, b);
        follow(L[j], b.x, b.y, b.z, 16 - j * 4, dt);
      }
      this.scarf.bez(i, a, L[0].p, L[1].p, L[2].p, 0.085 * S, 0.16 * S, 1, 0.34, 1);
    }
    this.scarf.done();
    if (this.wCarry && this.wCarry.f) this.wCarry.f(q, dt);
    if (this.late) for (const f of this.late) f(q, dt);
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

export class Foe extends Rig {
  // shared enemy update
  constructor(scene, S = 1) {
    super(scene);
    this.S = S;
    this.hd = V();
    this.dd = V();
  }
  blade(L, w, curve, col = 0xfff6e2, o = {}) {
    this.hitLong = max(this.hitLong || 0, L * 0.95); // see hold(): the end of it does not go through the floor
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
    const y = (e.y || 0) - (1 - ease(sp)) * 2.2 + (dead && e.left ? e.t * e.t * 26 : 0);
    if (!this.hitRe) this.hitRe = new React(this);
    this.hitRe.step(e, dt);
    this.base(e.x, y, e.z, a, dt, e.flash > 0 && this.hitRe.white > 0.12 ? fl * min(1, this.hitRe.white * 1.5) : 0);
    this.low = damp(this.low || 0, e.st === 'broken' || e.st === 'kneel' ? 1 : 0, 9, dt);
    pose(e, this.R || 0.9, this.hd, this.dd, this.t, gl);
    if (e.st === 'kneel') {
      this.hd.set(0.8 * this.R, 0.3, 0.4);
      this.dd.set(0.9, 0, 0.4);
    }
    this.hitQuick = e.st === 'glint' && e.t > GO * gl;
    this.hitRe.hand(e, this.hd, this.dd, this.R || 0.9);
    this.body(e, dt, dead);
  }
  sw(k = 26) {
    return (e) => 0;
  }
}
export const legsOff = (n, r, ph = 0.5) =>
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
    // the procession: into the shell, and over and over
    const rl = e.atk && e.atk.s.roll && (e.st === 'glint' || e.st === 'act');
    this.fc.visible = !rl;
    this.ey.forEach((y) => (y.visible = !rl && !this.stk));
    this.bd.position.y = 0.6 * S - lo + 0.03 * sin(t * 2.4);
    this.bd.rotation.y = rl ? this.bd.rotation.y + dt * 26 : 0;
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
    const cl = this.m(0x4b35b4, { shade: 0x20135e, rim: 0xffb84d, side: THREE.DoubleSide });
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
      c: { skin: 0xf0d3bd, deep: 0x8a5a9a, tip: 0xff2f4e, eye: 0xff2f4e, cloth: 0x1c0a26, blade: 0xffe0d8, glow: 0xff5a6a },
      rim: 0xffffff,
      a: 0.8,
    });
    // it has been doing this for longer than you have
    [0xb01c3c, 0x5b2a9d, 0xb01c3c].forEach((c) => this.q.goo.put(SHAPE.blade, c, 0.26, 0));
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
    const m = this.m(0x2f9a6a, { shade: 0x0f4a52, rim: 0xc8ffd8, gloss: 0.95 });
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
    const k =
      hot && e.atk && (e.atk.s.shape || e.atk.s.show || {}).t === 'disc' ? 0.78 : e.st === 'act' ? 1.35 : 1 + 0.03 * sin(t * 3);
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

// ---- the second cast
const wingShape = (P) => {
  const s = new THREE.Shape();
  s.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) s.quadraticCurveTo(...P[i]);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 7 });
  g.translate(0, 0, -0.025);
  return g;
};
const WING = {
  up: [
    [0, 0],
    [0.7, 1.5, 2.1, 1.75],
    [2.45, 1.5, 2.1, 0.75],
    [1.7, -0.1, 0, -0.12],
  ],
  upIn: [
    [0.12, 0.05],
    [0.75, 1.15, 1.75, 1.42],
    [2.0, 1.2, 1.75, 0.7],
    [1.4, 0.05, 0.12, 0.0],
  ],
  lo: [
    [0, 0.1],
    [1.3, 0.15, 1.55, -0.6],
    [1.6, -1.35, 1.0, -1.3],
    [0.35, -1.0, 0, -0.1],
  ],
};
// one side of a moth: k is -1 or 1. The spots on it are eyes, and they are kept on wing.eyes
function mothWing(rig, k, S = 1) {
  const g = new THREE.Group(),
    rd = rig.m(0xff3f6b, { shade: 0x9a1a5a, side: THREE.DoubleSide }),
    cr = rig.m(0xffecd2, { shade: 0xf0a09a, side: THREE.DoubleSide }),
    gd = rig.m(0xffc93d, { glow: 0.7 }),
    dk = rig.m(0x1c0a26, { glow: 1 });
  g.add(part(wingShape(WING.up), rd, {}));
  g.add(part(wingShape(WING.upIn), cr, { s: [1, 1, 1.9], out: false, sh: false }));
  g.add(part(wingShape(WING.lo), cr, { p: [0, 0, -0.07] }));
  g.eyes = [
    [1.42, 0.86, 0.34],
    [0.95, -0.6, 0.24],
  ].map(([x, y, r], i) => {
    const e = new THREE.Group(),
      c = (q, d, m) => part(new THREE.CylinderGeometry(q, q, d, 18), m, { r: [PI / 2, 0, 0], out: false, sh: false });
    e.position.set(x, y, i ? -0.07 : 0);
    e.add(c(r, 0.13, dk), c(r * 0.8, 0.16, gd), c(r * 0.4, 0.19, dk));
    g.add(e);
    return e;
  });
  g.scale.set(k * S, S, S);
  return g;
}
class Toad extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.7;
    const gr = this.m(0x5fae3c, { shade: 0x1f5a3a, rim: 0xe2ff9a, gloss: 0.975 }),
      dk = this.m(0x2f7a3e, { shade: 0x174a38 }),
      ink0 = this.m(0x1c0a26, { glow: 1 });
    // one boulder of an animal, wider than it is anything else
    const g = ball(1.5, 30, 20),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) / 1.5,
        y = p.getY(i) / 1.5,
        z = p.getZ(i) / 1.5;
      y = y < 0 ? y * 0.62 : y * 0.78 + max(0, z) * 0.1;
      x *= 1.16 + max(0, -y) * 0.35;
      z *= z > 0 ? 1.0 : 1.12;
      p.setXYZ(i, x * 1.5, y * 1.5, z * 1.5);
    }
    g.computeVertexNormals();
    this.bd = this.add(g, gr, { p: [0, 0.98, 0] });
    const W = [];
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        u = 0.25 + ((i * 0.618) % 1) * 0.7,
        r = Math.sqrt(1 - u * u * 0.8),
        z = cos(a) * r;
      if (z > 0.35) continue;
      const w = ball(0.1 + ((i * 7) % 5) * 0.025, 8, 6);
      w.translate(sin(a) * r * 1.72, u * 1.17, z * 1.66);
      W.push(w);
    }
    this.add(merge(W), dk, { to: this.bd });
    this.sac = this.add(ball(0.78, 20, 14), this.m(0xffd9a0, { shade: 0xe58a5e, rim: 0xffffff, gloss: 0.96 }), {
      p: [0, 0.66, 0.92],
      s: [1.25, 0.62, 0.8],
    });
    this.add(new THREE.TorusGeometry(1.3, 0.05, 6, 26, PI * 0.86), ink0, {
      to: this.bd,
      p: [0, 0.2, 0.17],
      r: [PI / 2 - 0.2, 0, PI * 0.07],
      s: [1.17, 1.03, 1],
      out: false,
      sh: false,
    });
    this.lids = [];
    this.eyb = [-1, 1].map((k) => {
      this.add(ball(0.46, 16, 12), gr, { to: this.bd, p: [0.78 * k, 1.0, 0.56] });
      const e = this.add(ball(0.37, 16, 12), this.m(0xffc93d, { shade: 0xd9761f, gloss: 0.93 }), {
        to: this.bd,
        p: [0.82 * k, 1.1, 0.93],
      });
      e.add(part(ball(0.2, 12, 8), ink0, { p: [0, 0.03, 0.24], s: [1.25, 0.42, 0.7], out: false, sh: false }));
      const l = part(new THREE.SphereGeometry(0.42, 16, 8, 0, TAU, 0, PI / 2), gr, { sh: false });
      e.add(l);
      this.lids.push(l);
      return e;
    });
    // hind legs, folded up like deckchairs
    this.th = [-1, 1].map((k) =>
      this.add(ball(0.72, 16, 12), gr, { p: [1.62 * k, 0.72, -0.5], s: [0.62, 0.85, 1.15], r: [-0.45, 0.2 * k, -0.12 * k] }),
    );
    const foot = (n) => {
      const L = [ball(0.24, 10, 6)];
      L[0].scale(1, 0.5, 1.2);
      for (let i = 0; i < n; i++) {
        const b = ball(0.13, 8, 6);
        b.scale(1, 0.7, 1.7);
        b.rotateY((i - (n - 1) / 2) * 0.55);
        b.translate(sin((i - (n - 1) / 2) * 0.55) * 0.42, 0, cos((i - (n - 1) / 2) * 0.55) * 0.42);
        L.push(b);
      }
      return merge(L);
    };
    this.ftm = [0, 1, 2, 3].map((i) => {
      const f = part(foot(i < 2 ? 4 : 3), dk, {});
      this.w.add(f);
      f.scale.setScalar(i < 2 ? 1.15 : 0.85);
      return f;
    });
    this.fl = [0, 1, 2, 3].map(tipLag);
    this.lg = this.strands(4, 8, 7, gr);
    // the hat, and the clerk who lives on the hat
    this.hat = new THREE.Group();
    this.hat.position.set(0, 1.27, -0.12);
    this.bd.add(this.hat);
    const pad = this.m(0xc6e84a, { shade: 0x5f9e3a, side: THREE.DoubleSide });
    this.hat.add(part(new THREE.CylinderGeometry(0.92, 0.7, 0.1, 22, 1, false, 0.5, TAU - 0.55), pad, { r: [0, PI, 0] }));
    const ck = this.m(0x3a1a5e, { shade: 0x1c0a36, rim: 0xc9a0ff, gloss: 0.94 });
    this.clk = part(ball(0.23, 14, 10), ck, { p: [0, 0.3, 0.05], s: [1, 0.95, 1.05] });
    this.hat.add(this.clk);
    this.clk.add(part(new THREE.ConeGeometry(0.12, 0.6, 6), ck, { p: [0, -0.04, -0.36], r: [-PI / 2 - 0.35, 0, 0] }));
    [-1, 1].forEach((k) =>
      this.clk.add(
        part(ball(0.085, 8, 6), this.m(0xfff6e2, { glow: 0.8 }), { p: [0.1 * k, 0.08, 0.18], out: false, sh: false }),
        part(ball(0.04, 6, 5), ink0, { p: [0.1 * k, 0.08, 0.25], out: false, sh: false }),
      ),
    );
    this.flg = [0xffc400, 0xff1f3d].map((c, i) => {
      const f = new THREE.Group();
      f.position.set(i ? -0.24 : 0.24, 0.24, 0.1);
      f.add(
        part(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 5), this.m(0x2a1330), { p: [0, 0.42, 0], sh: false }),
        part(new THREE.BoxGeometry(0.42, 0.3, 0.03), this.m(c, { glow: 0.7 }), { p: [i ? -0.22 : 0.22, 0.7, 0] }),
      );
      this.hat.add(f);
      return f;
    });
    // no arms worth the name. He holds the sword in his tongue
    this.tg = this.strands(1, 18, 8, this.m(0xff5f8a, { shade: 0xb01f5e, rim: 0xffd0e0, gloss: 0.95 }));
    this.sword = this.blade(2.3, 0.3, 0.1, 0xfff6e2, { grip: 0.5 });
  }
  body(e, dt, dead) {
    const t = this.t,
      s = e.atk && e.atk.s,
      ln = s && s.shape && s.shape.t === 'line',
      air = (e.y || 0) > 0.25 || dead,
      lo = this.low,
      hot = e.st === 'pre' || e.st === 'glint',
      wait = e.st === 'pre' ? clamp(e.t / (s.pre || 0.5), 0, 1) : e.st === 'glint' ? 1 : 0;
    // breath: the throat fills while he makes up his mind
    this.pf = damp(
      this.pf || 0,
      wait * (s && s.pre > 1 ? 1.5 : 1) + (e.st === 'idle' ? 0.22 + 0.2 * sin(t * 1.6) : 0) - lo * 0.4,
      hot ? 9 : 14,
      dt,
    );
    const f = 1 + this.pf * 0.55;
    this.sac.scale.set(1.25 * (0.75 + 0.25 * f), 0.62 * f, 0.8 * f);
    this.sac.position.set(0, 0.66 + this.pf * 0.06, 0.92 + this.pf * 0.12);
    const crouch = e.st === 'pre' && s.leap ? 0.3 * wait : 0;
    this.bd.position.y = 0.98 - lo * 0.3 - crouch + 0.02 * sin(t * 1.6);
    this.bd.rotation.x = air ? -0.35 : e.st === 'act' ? 0.16 : crouch * 0.5 + lo * 0.12;
    this.bd.scale.set(1 + crouch * 0.25 + lo * 0.08, 1 - crouch * 0.4 - lo * 0.14, 1);
    this.th.forEach((h, i) => {
      h.position.y = air ? 0.55 : 0.72 - crouch;
      h.position.z = air ? -1.0 : -0.5;
      h.rotation.x = air ? 0.7 : -0.45;
    });
    // slow eyes
    const bl = (t % 6.1 < 0.5 ? 1 : 0) || lo > 0.5,
      ld = bl ? 1.62 : e.st === 'glint' || e.st === 'act' || air ? -0.85 : hot ? -0.4 : -0.28;
    this.ld = damp(this.ld ?? 0.6, ld, e.st === 'glint' ? 40 : 7, dt);
    this.lids.forEach((l) => (l.rotation.x = this.ld));
    // the clerk
    this.clk.position.y = 0.3 + (hot ? 0.05 * abs(sin(t * 14)) : 0.02 * sin(t * 3));
    this.flg.forEach((g, i) => {
      const up = e.st === 'glint' && s && (i ? s.red : !s.red);
      g.rotation.z = damp(g.rotation.z, up ? 0 : i ? 1.75 : -1.75, up ? 45 : 10, dt);
      g.scale.setScalar(damp(g.scale.x, up ? 1.55 : 0.8, up ? 45 : 10, dt));
    });
    // feet stay where he put them until he goes somewhere
    [
      [1.75, 0.3, 1],
      [-1.75, 0.3, 1],
      [0.95, 1.35, 0],
      [-0.95, 1.35, 0],
    ].forEach(([x, z, hind], i) => {
      if (air) this.L(x * 0.8, hind ? -0.75 : 0.35, hind ? -2.1 : 1.5, this._b);
      else this.L(x, 0.1, z, this._b);
      const q = follow(this.fl[i], this._b.x, max(0.1, this._b.y), this._b.z, air ? 22 : 40, dt);
      this.ftm[i].position.copy(q);
      this.ftm[i].rotation.set(air ? 0.9 : 0, this.a + (x > 0 ? 0.35 : -0.35), 0, 'YXZ');
      this.L(x * (hind ? 0.95 : 0.85), hind ? 0.5 : 0.75 - crouch, hind ? -0.75 : 0.65, this._a);
      this.L(x * (hind ? 1.12 : 1.28), hind ? 0.35 : 0.55, hind ? -0.35 : 0.85, this._b);
      this.lg.leg(i, this._a, this._b, q, hind ? 0.26 : 0.24, 0.17);
    });
    this.lg.done();
    // tongue and sword
    let k = e.st === 'act' ? 60 : 13;
    if (ln && s.shape) {
      const out = e.st === 'act' || (e.st === 'rec' && !e.atk.hit && e.t < (s.rec || 1) - 0.35);
      if (out) {
        this.hd.set(0, e.st === 'act' ? 0.7 : max(0.16, 0.7 - e.t * 4), s.shape.len - 2.1);
        this.dd.set(0.02, 0.02, 1);
        k = 70;
      } else if (hot) {
        this.hd.set(0, 1.0, 1.05 - 0.35 * wait);
        this.dd.set(0, 0.06, 1);
      }
    } else if (!s && e.st === 'idle') {
      // resting: point down, like a man leaning on a gate
      this.hd.set(1.15, 1.75, 1.75);
      this.dd.set(-0.16, -1, 0.05);
      k = 8;
    }
    if (air && !dead) {
      this.hd.set(0.3, 1.4, 1.5);
      this.dd.set(0.1, -0.5, 0.8);
      k = 24;
    }
    if (e.st === 'kneel' || e.st === 'broken') {
      this.hd.set(1.1, 0.14, 1.9);
      this.dd.set(0.9, 0, 0.45);
    }
    this.hold(this.sword, this.hd, this.dd, dt, k);
    this.L(0, 1.1 - lo * 0.3 - crouch, 1.35, this._a);
    const h = this.sword.position,
      dd = h.distanceTo(this._a),
      sag = ln ? (e.st === 'rec' ? 0.15 : 0.02) : 0.5;
    this.L(0, 1.05 - lo * 0.3, 1.35 + min(1.1, dd * 0.4), this._b);
    _u.lerpVectors(this._b, h, 0.6);
    _u.y += (ln ? -0.1 : 0.35) - sag * 0.3;
    this.tg.bez(
      0,
      this._a,
      this._b,
      _u,
      _w.copy(h).addScaledVector(_y.set(0, 1, 0).applyQuaternion(this.sword.quaternion), -0.15),
      0.2,
      0.13,
    );
    this.tg.done();
  }
}
class Moth extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.0;
    const pl = this.m(0x8a2a66, { shade: 0x431040, rim: 0xffb0d0 }),
      fur = this.m(0xffecd2, { shade: 0xe89a9a, rim: 0xffffff }),
      dk = this.m(0x1c0a26, { glow: 1 });
    this.tors = new THREE.Group();
    this.tors.position.y = 1.9;
    this.g.add(this.tors);
    // a banded body that hangs
    for (let i = 0; i < 5; i++)
      this.add(ball(0.34 - i * 0.045, 14, 9), i % 2 ? fur : pl, {
        to: this.tors,
        p: [0, -0.35 - i * 0.27, -0.03 * i * i],
        s: [1, 0.62, 1],
      });
    // the ruff
    const L = [],
      q = new THREE.Quaternion();
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 12; i++) {
        const a = ((i + r * 0.5) / 12) * TAU,
          c = new THREE.ConeGeometry(0.13, 0.62 - r * 0.12, 5),
          d = V(sin(a), r ? 0.5 : 0.02, cos(a)).normalize();
        q.setFromUnitVectors(UPV, d);
        c.applyQuaternion(q);
        c.translate(d.x * 0.34, d.y * 0.2, d.z * 0.34);
        L.push(c);
      }
    this.add(merge(L), fur, { to: this.tors, p: [0, 0.08, 0] });
    // a head, and over it a face that is not hers
    this.hdm = new THREE.Group();
    this.hdm.position.y = 0.55;
    this.tors.add(this.hdm);
    this.hdm.add(part(ball(0.3, 16, 12), pl, { s: [1, 1.05, 0.95] }));
    const mk = part(ball(0.3, 18, 14), this.m(0xffffff, { shade: 0xc9b8e8, rim: 0xffffff, gloss: 0.97 }), {
      p: [0, 0, 0.13],
      s: [0.95, 1.18, 0.72],
    });
    this.hdm.add(mk);
    this.mask = mk;
    [-1, 1].forEach((k) => {
      mk.add(
        part(ball(0.075, 10, 8), dk, {
          p: [0.12 * k, 0.06, 0.262],
          s: [1.15, 0.75, 0.5],
          r: [0, 0, 0.35 * k],
          out: false,
          sh: false,
        }),
      );
      mk.add(
        part(ball(0.035, 6, 5), this.m(0xff3f6b, { glow: 1 }), {
          p: [0.13 * k, -0.06, 0.28],
          s: [0.7, 2.0, 0.4],
          out: false,
          sh: false,
        }),
      );
    });
    this.lip = part(new THREE.TorusGeometry(0.075, 0.022, 5, 12, PI), this.m(0xff3f6b, { glow: 1 }), {
      p: [0, -0.14, 0.265],
      r: [0.25, 0, PI],
      out: false,
      sh: false,
    });
    mk.add(this.lip);
    this.an = [-1, 1].map((k) => {
      const g = new THREE.Group();
      g.position.set(0.13 * k, 0.24, 0.08);
      const L = [bladeGeo(1.05, 0.05, 0.3)];
      for (let i = 1; i < 7; i++)
        [-1, 1].forEach((z) => {
          const u = i / 7.5,
            c = new THREE.ConeGeometry(0.035, 0.36 * (1 - u * 0.65), 4);
          c.rotateZ(-1.0 * z);
          c.translate(0.14 * z * (1 - u * 0.5), u * 1.05 + 0.05, -0.3 * u * u);
          L.push(c);
        });
      L[0].deleteAttribute('uv');
      g.add(part(merge(L), fur, {}));
      this.hdm.add(g);
      return g;
    });
    this.wg = [-1, 1].map((k) => {
      const g = new THREE.Group();
      g.position.set(0.12 * k, 0.12, -0.22);
      const w = mothWing(this, k, 1.12);
      g.add(w);
      g.eyes = w.eyes;
      this.tors.add(g);
      return g;
    });
    this.am = this.strands(6, 8, 5, pl);
    this.lgs = Array.from({ length: 4 }, tipLag);
    this.sword = this.blade(2.05, 0.09, 0.0, 0xffffff, { grip: 0.35 });
    // the light that looks for you
    this.beam = new THREE.Group();
    const bm = (o) =>
      new THREE.MeshBasicMaterial({
        color: 0xfff1b0,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
        opacity: o,
      });
    const cg = new THREE.CircleGeometry(1.7, 30);
    cg.rotateX(-PI / 2);
    const c0 = new THREE.Mesh(cg, bm(0.55)),
      c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.7, 14, 24, 1, true), bm(0.16));
    c0.position.y = 0.04;
    c1.position.y = 7;
    this.beam.add(c0, c1);
    this.beam.visible = false;
    this.w.add(this.beam);
    // the house: they have come on foot, in the wet, to see her
    this.house = Array.from({ length: 9 }, (_, i) => {
      const a = PI + ((i - 4) / 4) * 1.18,
        c = [0xff3f6b, 0xffc93d, 0x7de3ff, 0xffecd2, 0xc9a0ff][i % 5],
        h = new THREE.Group(),
        b = ball(0.42, 12, 9);
      b.scale(1, 1.15 + (i % 3) * 0.2, 0.9);
      const e = [-1, 1].map((k) => {
        const q = new THREE.ConeGeometry(0.09, 0.5, 5);
        q.rotateZ(-0.4 * k);
        q.translate(0.2 * k, 0.6 + (i % 3) * 0.08, 0);
        return q;
      });
      h.add(part(merge([b, ...e]), this.m(c, {}), {}));
      const y = [-1, 1].map((k) => ball(0.085, 8, 6).translate(0.15 * k, 0.14, 0.36));
      h.add(part(merge(y), dk, { out: false, sh: false }));
      h.position.set(sin(a) * 12.1, 0.4, cos(a) * 8.5);
      h.rotation.y = a + PI;
      this.w.add(h);
      return h;
    });
  }
  body(e, dt, dead) {
    const t = this.t,
      s = e.atk && e.atk.s,
      lo = this.low,
      bow = e.st === 'bow' ? clamp(min(e.t / 0.3, (1.9 - e.t) / 0.3), 0, 1) : 0,
      hot = e.st === 'pre' || e.st === 'glint',
      bob = 0.12 * sin(t * 2.3),
      fly = e.st === 'glint' && s && s.charge;
    this.tors.position.y = 1.95 + bob - lo * 0.95 - bow * 0.25;
    this.tors.rotation.x =
      bow * 1.05 + (fly || (e.st === 'act' && s && s.charge) ? 0.8 : e.st === 'pre' ? -0.2 : 0.05) + lo * 0.45;
    this.hdm.rotation.z = 0.14 * sin(t * 1.1) * (1 - lo) + lo * 0.35;
    this.hdm.rotation.y = 0.2 * sin(t * 0.7);
    this.lip.rotation.z = lo > 0.4 || e.st === 'roar' ? 0 : PI;
    this.lip.position.y = lo > 0.4 ? -0.2 : -0.14;
    this.an.forEach((a, i) =>
      a.rotation.set(0.35 + 0.08 * sin(t * 3 + i), 0, (i ? -1 : 1) * (0.5 + (hot ? -0.2 : 0) + 0.07 * sin(t * 2.2 + i))),
    );
    // wings: closed like a curtain, open like one too
    const op = hot ? 0.08 : e.st === 'act' || bow ? 0.0 : lo > 0.3 ? 1.15 : 0.5 + 0.28 * sin(t * 4.2),
      ey = e.st === 'glint' || e.st === 'act' ? 1.18 : hot ? 0.8 : lo > 0.3 ? 0.1 : t % 4.3 < 0.2 ? 0.1 : 0.62;
    this.op = damp(this.op ?? 0.6, op, hot ? 12 : 9, dt);
    this.ey = damp(this.ey ?? 0.5, ey, e.st === 'glint' ? 45 : 14, dt);
    this.wg.forEach((w, i) => {
      const k = i ? 1 : -1;
      w.rotation.set(-0.42 + 0.1 * this.op, this.op * 1.15 * k, (0.12 - lo * 0.7) * k + (hot ? 0.05 * sin(t * 30) : 0));
      w.eyes.forEach((q) => q.scale.set(1, this.ey, 1));
    });
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 60 : 18);
    if (bow) {
      this.hd.set(0.95, 1.5, 0.1);
      this.dd.set(0.95, 0.35, -0.2);
      this.hold(this.sword, this.hd, this.dd, dt, 18);
    }
    const T = this.tors.position.y;
    this.L(0.2, T + 0.02, 0.14, this._a);
    this.L(0.72, T - 0.2, 0.15, this._b);
    this.am.leg(0, this._a, this._b, this.sword.position, 0.075, 0.045);
    this.L(-0.2, T + 0.02, 0.14, this._a);
    this.L(-0.75, T - 0.05 + bow * 0.2, 0.2, this._b);
    this.L(-0.85 + bow * 0.75, T - 0.6 + 0.08 * sin(t * 2) + (hot ? 0.95 : 0), 0.5, _w);
    this.am.leg(1, this._a, this._b, _w, 0.075, 0.04);
    for (let i = 0; i < 4; i++) {
      const k = i % 2 ? 1 : -1,
        z = i < 2 ? 0.12 : -0.12;
      this.L(0.2 * k, T - 0.35, z, this._a);
      this.L(0.42 * k, T - 0.8, z * 2.2, this._b);
      this.L(0.3 * k + 0.05 * sin(t * 2 + i), max(0.1, T - 1.55), z * 2 - 0.25, _u);
      const p = follow(this.lgs[i], _u.x, _u.y, _u.z, 10, dt);
      this.am.leg(2 + i, this._a, this._b, p, 0.06, 0.03);
    }
    this.am.done();
    const up = e.st === 'pre' && s && s.up && e.t > 0.25;
    this.beam.visible = !!up;
    if (up) this.beam.position.set(e.lx || e.x, 0, e.lz || e.z);
    this.house.forEach((h, i) => {
      const j = e.st === 'bow' || lo > 0.4 ? abs(sin(t * 9 + i * 1.7)) * 0.7 : e.st === 'glint' ? 0.12 : 0.05 * sin(t * 1.5 + i);
      h.position.y = damp(h.position.y, 0.4 + j, 20, dt);
      h.rotation.z = 0.1 * sin(t * 1.3 + i * 2);
    });
  }
}
// The rival. A soft thing that lives in a scabbard, and swings the house
class Pell extends Foe {
  constructor(s) {
    super(s, 1);
    this.R = 1.0;
    const sk = this.m(0xc8f03c, { shade: 0x5f9a2a, rim: 0xfbffd0, gloss: 0.94 }),
      lq = this.m(0x2a0f33, { shade: 0x12061c, rim: 0xff7a5a, gloss: 0.93 }),
      gd = this.m(0xffc93d, { shade: 0xb5602b, gloss: 0.94 }),
      dk = this.m(0x1c0a26, { glow: 1 });
    this.bd = this.add(ball(0.42, 18, 14), sk, { p: [0, 0.95, 0.1], s: [1, 0.92, 1] });
    // one eye it uses, and one it is saving
    this.eys = [
      [0.1, 0.12, 0.27, 0.23],
      [-0.24, 0.2, 0.2, 0.13],
    ].map(([x, y, z, r]) => {
      const e = this.add(ball(r, 14, 10), this.m(0xffffff, { shade: 0xd0c0f0 }), { to: this.bd, p: [x, y, z] });
      e.add(part(ball(r * 0.5, 10, 8), dk, { p: [0, 0, r * 0.72], out: false, sh: false }));
      return e;
    });
    this.lg = this.strands(8, 9, 6, sk);
    this.ft = new Feet(legsOff(5, 0.62), { step: 0.45, T: 0.09, lift: 0.26, max: 3 });
    const S = new THREE.Group();
    S.add(
      part(
        lathe(
          [
            [0.0, 2.42],
            [0.13, 2.38],
            [0.17, 2.1],
            [0.2, 1.2],
            [0.235, 0.1],
            [0.27, 0.0],
            [0.17, -0.02],
          ],
          10,
        ),
        lq,
        { s: [1.25, 1, 0.8] },
      ),
      part(new THREE.CylinderGeometry(0.275, 0.29, 0.2, 10), gd, { p: [0, 0.06, 0], s: [1.25, 1, 0.8] }),
      part(new THREE.CylinderGeometry(0.235, 0.24, 0.09, 10), gd, { p: [0, 0.72, 0], s: [1.25, 1, 0.8] }),
      part(new THREE.CylinderGeometry(0.225, 0.23, 0.09, 10), gd, { p: [0, 0.9, 0], s: [1.25, 1, 0.8] }),
      part(ball(0.2, 10, 8), gd, { p: [0, 2.32, 0], s: [1.05, 1.1, 0.8] }),
      part(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 10), dk, { p: [0, -0.05, 0], s: [1.25, 1, 0.8], out: false, sh: false }),
    );
    // a small window, with a curtain
    S.add(
      part(new THREE.BoxGeometry(0.16, 0.22, 0.05), this.m(0xffe45c, { glow: 1 }), { p: [0, 1.32, 0.17], sh: false }),
      part(new THREE.BoxGeometry(0.05, 0.22, 0.06), this.m(0xff5fa8), { p: [0.055, 1.32, 0.175], sh: false }),
    );
    this.w.add(S);
    this.sword = S;
    this.cord = this.strands(2, 9, 5, this.m(0xff3b2f, { shade: 0x9a1440 }));
    this.cl = [tipLag(), tipLag()];
    this.hilt.set(0, 1, -0.3);
  }
  body(e, dt, dead) {
    const t = this.t,
      lo = this.low * 0.4,
      s = e.atk && e.atk.s,
      busy = s && ['pre', 'glint', 'act', 'rec'].includes(e.st),
      sp = hypot(this.v.x, this.v.z);
    this.bd.position.y = 0.95 - lo + 0.05 * sin(t * 5) + (busy ? 0.1 : 0);
    this.bd.rotation.x = e.st === 'pre' ? -0.2 : e.st === 'act' ? 0.3 : 0;
    const bl = t % 3.1 < 0.12 ? 0.1 : 1;
    this.eys.forEach((q, i) => {
      q.scale.y = damp(q.scale.y, i ? bl * (e.st === 'glint' ? 1.2 : 0.55) : bl, 30, dt);
      q.rotation.x = lo ? 0.5 : 0;
    });
    // at home: the scabbard rides on its back like a chimney
    let k = 13;
    if (!busy && e.st !== 'broken') {
      this.hd.set(0.05, 0.92 - lo, -0.28);
      this.dd.set(0.16 * sin(t * 1.4), 1, -0.5 - min(0.7, sp * 0.12));
    } else if (e.st === 'broken') {
      this.hd.set(0.2, 0.45, -0.2);
      this.dd.set(0.7, 0.25, -0.6);
    } else k = e.st === 'act' ? 60 : 24;
    if (s && s.proj && busy) {
      // a scabbard is also a blowpipe, if you live in the other end
      this.hd.set(0.05, 1.05, 0.35);
      this.dd.set(0, 0.08, 1);
    }
    this.hold(this.sword, this.hd, this.dd, dt, k);
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.35, 0.85 - lo, oz * 0.35 + 0.05, this._a);
      this.L(ox * 1.1, 0.75 - lo, oz * 1.1, this._b);
      _w.copy(f.p);
      _w.y += this.py + 0.03;
      _u.lerpVectors(this._b, _w, 0.7);
      _u.y -= 0.1;
      this.lg.bez(i, this._a, this._b, _u, _w, 0.13, 0.045);
    });
    const up = _y.set(0, 1, 0).applyQuaternion(this.sword.quaternion),
      P = this.sword.position;
    // the part of it that never comes all the way out
    this.L(0, 0.95 - lo, 0.02, this._a);
    _w.copy(P).addScaledVector(up, 0.1);
    this._b.lerpVectors(this._a, _w, 0.5);
    this.lg.bez(5, this._a, this._b, this._b, _w, 0.3, 0.2);
    [1, -1].forEach((q, i) => {
      this.L(0.3 * q, 1.0 - lo, 0.15, this._a);
      this.L(0.75 * q, 1.05 - lo, 0.2, this._b);
      if (busy) _w.copy(P).addScaledVector(up, 0.25 + i * 0.3);
      else this.L(0.6 * q, 0.55 - lo + 0.06 * sin(t * 3 + i * 2), 0.45, _w);
      _u.lerpVectors(this._b, _w, 0.6);
      this.lg.bez(6 + i, this._a, this._b, _u, _w, 0.11, 0.06);
    });
    this.lg.done();
    for (let i = 0; i < 2; i++) {
      _w.copy(P).addScaledVector(up, 0.82);
      const q = follow(this.cl[i], _w.x + 0.2 * (i ? 1 : -1), _w.y - 0.75, _w.z + 0.1, 8 - i * 2, dt);
      _u.lerpVectors(_w, q, 0.5);
      this.cord.bez(i, _w, _u, _u, q, 0.045, 0.09);
    }
    this.cord.done();
  }
}
class Huff extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.7;
    const yl = this.m(0xffd21f, { shade: 0xe0701f, rim: 0xfffbd0, gloss: 0.95 }),
      dk = this.m(0x1c0a26, { glow: 1 });
    this.bl = new THREE.Group();
    this.g.add(this.bl);
    this.bl.add(part(ball(0.5, 20, 14), yl, { s: [1.08, 0.95, 1] }));
    this.bl.add(
      part(ball(0.44, 16, 10), this.m(0xfff6e2, { shade: 0xf0b0a0 }), {
        p: [0, -0.1, 0.09],
        s: [1, 0.9, 1],
        out: false,
        sh: false,
      }),
    );
    const L = [],
      q = new THREE.Quaternion(),
      n = 26;
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 1.6,
        r = Math.sqrt(max(0, 1 - y * y)),
        a = i * 2.39996,
        d = V(cos(a) * r, y, sin(a) * r);
      if (d.z > 0.72) continue;
      const c = new THREE.ConeGeometry(0.06, 0.26, 5);
      c.translate(0, 0.13, 0);
      q.setFromUnitVectors(UPV, d);
      c.applyQuaternion(q);
      c.translate(d.x * 0.52, d.y * 0.46, d.z * 0.48);
      L.push(c);
    }
    this.sp = part(merge(L), this.m(0xff3f6b, { shade: 0x9a1a5a }), {});
    this.bl.add(this.sp);
    this.ee = [-1, 1].map((k) => {
      const e = part(ball(0.15, 12, 8), this.m(0xffffff, { shade: 0xd8c8f0 }), { p: [0.3 * k, 0.16, 0.36] });
      e.add(part(ball(0.075, 8, 6), dk, { p: [0.02 * k, 0, 0.1], out: false, sh: false }));
      this.bl.add(e);
      return e;
    });
    this.bl.add(part(new THREE.TorusGeometry(0.075, 0.035, 6, 12), this.m(0xff3f6b), { p: [0, -0.08, 0.5], sh: false }));
    this.fn = [-1, 1].map((k) => {
      const f = part(ball(0.2, 10, 6), yl, { p: [0.55 * k, -0.02, -0.05], s: [1, 0.18, 0.7] });
      this.bl.add(f);
      return f;
    });
    this.sword = new THREE.Group();
    this.w.add(this.sword);
  }
  body(e, dt) {
    const t = this.t,
      s = e.atk && e.atk.s,
      u = e.st === 'pre' ? clamp(e.t / s.pre, 0, 1) : e.st === 'glint' || e.st === 'act' ? 1 : 0,
      k = 1 + u * 1.05;
    this.sc = damp(this.sc || 1, k, u ? 14 : 8, dt);
    this.bl.position.y = 0.85 + this.sc * 0.12 + 0.08 * sin(t * 3.4) - this.low * 0.35;
    const sh = u > 0.8 ? 0.05 * sin(t * 60) : 0;
    this.bl.scale.setScalar(this.sc + sh);
    this.sp.scale.setScalar(0.84 + u * 0.2);
    this.bl.rotation.z = 0.12 * sin(t * 2.1) + this.low * 0.6;
    this.ee.forEach((q) => q.scale.setScalar(u > 0.3 ? 1.15 : 1));
    this.fn.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * 0.5 * sin(t * (u ? 26 : 9))));
    this.L(0, 1.9, 0.2, this.sword.position);
  }
}
class Angler extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.95;
    const wk = this.m(0xe8964a, { shade: 0x8c3f3a, rim: 0xffdca0 }),
      dk = this.m(0x3a1138, { shade: 0x1b0720 }),
      rd = this.m(0xff4f6b, { shade: 0x9a1a5a });
    // a fishing basket, with somebody in it
    this.bk = new THREE.Group();
    this.g.add(this.bk);
    this.bk.add(
      part(
        lathe(
          [
            [0, -0.42],
            [0.4, -0.4],
            [0.58, -0.1],
            [0.55, 0.22],
            [0.46, 0.32],
          ],
          12,
        ),
        wk,
        { s: [1.15, 1, 0.9] },
      ),
      part(new THREE.TorusGeometry(0.55, 0.05, 6, 18), dk, {
        p: [0, -0.08, 0],
        r: [PI / 2, 0, 0],
        s: [1.17, 0.92, 1],
        sh: false,
      }),
      part(ball(0.44, 14, 8), dk, { p: [0, 0.2, 0], s: [1.12, 0.6, 0.88], out: false }),
    );
    this.eb = [-1, 1].map((k) => {
      const e = part(ball(0.13, 10, 8), this.m(0xfff6e2, { glow: 0.7 }), { p: [0.19 * k, 0.42, 0.28], sh: false });
      e.add(part(ball(0.06, 8, 6), this.m(0x1c0a26, { glow: 1 }), { p: [0, 0, 0.09], out: false, sh: false }));
      this.bk.add(e);
      return e;
    });
    this.lid = new THREE.Group();
    this.lid.position.set(0, 0.32, -0.42);
    this.lid.add(part(new THREE.CylinderGeometry(0.5, 0.56, 0.12, 14), wk, { p: [0, 0.04, 0.42], s: [1.15, 1, 0.92] }));
    this.lid.add(part(ball(0.09, 8, 6), rd, { p: [0, 0.14, 0.42] }));
    this.bk.add(this.lid);
    this.lg = this.strands(5, 8, 5, rd);
    this.ft = new Feet(legsOff(4, 0.8), { step: 0.6, T: 0.13, lift: 0.3, max: 2 });
    this.sword = new THREE.Group();
    this.sword.add(
      part(new THREE.CylinderGeometry(0.025, 0.06, 2.3, 6), this.m(0x2f7a3e, { shade: 0x174a38 }), { p: [0, 1.0, 0] }),
      part(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 8), this.m(0xffc93d), { p: [0, 0.25, 0.1], r: [PI / 2, 0, 0] }),
    );
    this.w.add(this.sword);
    this.ln = this.strands(1, 12, 4, this.m(0xfff6e2, { glow: 1 }), { sh: false });
    this.hk = new THREE.Group();
    this.hk.add(
      part(new THREE.TorusGeometry(0.17, 0.045, 6, 12, PI * 1.35), this.m(0xffffff, { glow: 0.6 }), { r: [0, 0, PI] }),
      part(ball(0.1, 8, 6), this.m(0xff3b2f), { p: [0, 0.25, 0] }),
    );
    this.w.add(this.hk);
    this.hl = tipLag();
  }
  body(e, dt) {
    const t = this.t,
      lo = this.low * 0.5,
      s = e.atk && e.atk.s,
      cast = s && s.pull,
      y = 1.12 - lo + 0.05 * sin(t * 3);
    this.bk.position.y = y;
    this.bk.rotation.x = e.st === 'pre' ? -0.22 : e.st === 'act' ? 0.3 : 0.06;
    this.ld = damp(
      this.ld ?? 0.7,
      this.low > 0.3 ? 1.9 : e.st === 'pre' ? 0.35 : e.st === 'glint' ? 1.25 : 0.72 + 0.1 * sin(t * 1.7),
      14,
      dt,
    );
    this.lid.rotation.x = -this.ld;
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i];
      this.L(ox * 0.45, y - 0.2, oz * 0.45, this._a);
      this.L(ox * 1.25, y + 0.1, oz * 1.25, this._b);
      _w.copy(f.p);
      _w.y += this.py;
      this.lg.leg(i, this._a, this._b, _w, 0.09, 0.035);
    });
    const thrown = cast && (e.st === 'act' || (e.st === 'rec' && e.t < s.rec - 0.35 && !e.atk.hit));
    if (cast) {
      this.hd.set(0.45, 1.25, e.st === 'pre' || e.st === 'glint' ? -0.1 : 0.7);
      this.dd.set(0.1, e.st === 'pre' || e.st === 'glint' ? 0.9 : 0.35, e.st === 'pre' || e.st === 'glint' ? -0.7 : 1);
    } else if (!s) {
      this.hd.set(0.55, 1.15, 0.3);
      this.dd.set(0.2, 0.9, 0.55);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' ? 55 : 14);
    this.L(0.4, y, 0.2, this._a);
    this.L(0.85, y + 0.15, 0.1, this._b);
    this.lg.leg(4, this._a, this._b, this.sword.position, 0.09, 0.06);
    this.lg.done();
    _y.set(0, 1, 0).applyQuaternion(this.sword.quaternion);
    this._a.copy(this.sword.position).addScaledVector(_y, 2.1);
    if (thrown) this.L(0, e.st === 'act' ? 0.8 : 0.15, s.shape.len - 0.3, this._b);
    else this._b.copy(this._a).setY(max(0.25, this._a.y - 1.0));
    const q = follow(this.hl, this._b.x, this._b.y, this._b.z, thrown ? 60 : 9, dt);
    this.hk.position.copy(q);
    this.hk.rotation.y = this.a + PI / 2;
    _u.lerpVectors(this._a, q, 0.5);
    if (!thrown) _u.y += 0.05;
    this.ln.bez(0, this._a, _u, _u, q, 0.018, 0.018);
    this.ln.done();
  }
}
// the Hand, when it comes down for somebody. o.u runs 0 to 1 as it falls
export class Fist extends Rig {
  constructor(scene) {
    super(scene);
    const hm = this.m(0x2b1f6e, { shade: 0x120a3c, rim: 0xff7fb4, gloss: 0.96 });
    this.add(ball(1.5, 22, 14), hm, { p: [0, 1.3, 0], s: [1.25, 0.7, 1.05] });
    this.add(new THREE.CylinderGeometry(0.75, 1.05, 9, 14), hm, { p: [0, 5.6, -1.6], r: [-0.32, 0, 0] });
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2;
      this.add(new THREE.CapsuleGeometry(0.33, 1.0, 5, 9), hm, {
        p: [k * 1.45, 0.75, 1.25 - abs(k) * 0.35],
        r: [0.75, 0, -k * 0.25],
      });
    }
  }
}
const floor8 = (v) => Math.floor(v);

// another one of you, for the ring. e.q: their whole p, which is all a Squid needs
class Rival {
  constructor(s) {
    this.q = new Squid(s, {
      c: { skin: 0x0f8f92, deep: 0x0a4650, tip: 0xffc400, eye: 0xff9ad0, cloth: 0xffc400 },
      rim: 0x9ff5e2,
    });
    this.o = {};
  }
  kick(v) {
    this.q.kick(v);
  }
  vis(v) {
    this.q.vis(v);
  }
  update(e, dt) {
    const p = e.q;
    if (!p) return;
    if (this.b !== p.blade) this.q.setBlade((this.b = p.blade));
    this.q.update(Object.assign(this.o, { x: e.x, z: e.z, a: p.a, st: p.st, t: p.t, combo: p.combo, c: p.c, eatPos: p.eat, flash: e.flash, y: p.y || 0, low: p.st === 'dead' ? min(0.9, p.t * 3) : e.st === 'broken' ? 0.55 : 0 }), dt); // prettier-ignore
  }
  dispose() {
    this.q.dispose();
  }
}
export const RIGS = {
  rival: (s) => new Rival(s),
  skit: (s) => new Skit(s),
  spear: (s) => new Stilt(s),
  jelly: (s) => new Jelly(s),
  shell: (s) => new Shell(s),
  eel: (s) => new Eel(s),
  bell: (s) => new Bell(s),
  clam: (s) => new Clam(s),
  urchin: (s) => new Urchin(s),
  nurse: (s) => new Nurse(s),
  huff: (s) => new Huff(s),
  angler: (s) => new Angler(s),
  half: (s) => new Twin(s, true),
  cook: (s) => new Cook(s),
  puppet: (s) => new Puppet(s),
  reed: (s) => new Heron(s),
  abbot: (s) => new Shell(s, { S: 1.75, tiers: 6, legs: 8, c: 0xffb65c, sh: 0xa83a55, leg: 0x7a1d49 }),
  thread: (s) => new Twin(s),
  lamp: (s) => new Lamp(s),
  first: (s) => new First(s),
  toad: (s) => new Toad(s),
  moth: (s) => new Moth(s),
  pell: (s) => new Pell(s),
};
export const echoRig = (s) => new Twin(s, true);
export const INKCOL = {
  rival: 0x23c7c0,
  skit: 0xff4a2e,
  spear: 0xffa51f,
  jelly: 0x23c7c0,
  shell: 0xf7a59b,
  eel: 0xff4f8b,
  bell: 0xffc21f,
  clam: 0x2f9a6a, // not your own purple
  urchin: 0xff5fa8,
  nurse: 0xff7fb4,
  cook: 0xffc93d,
  puppet: 0xff3b2f,
  reed: 0xff3b2f,
  abbot: 0xffb65c,
  thread: 0xff4f8b,
  lamp: 0xffc93d,
  first: 0xff2f4e,
  toad: 0x9be04a,
  moth: 0xff3f6b,
  pell: 0xc8f03c,
  huff: 0xffd21f,
  angler: 0xff4f6b,
  half: 0x7de3ff,
};
