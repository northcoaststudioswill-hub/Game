// What stands round somebody in the front menus: three depths of water, whoever is coming with you, and somebody going through every blow of a sword.
// menustand.js holds one of these at a time (v.set). Shapes are kit.js, blows are the ones in data.js, drawn as hitsword.js and hitsmear.js draw them in a fight.
import * as THREE from 'three';
import { C, FX, damp } from './gfx.js';
import { Kit, orb, cyl, disc, poly, ribbon } from './kit.js';
import { Smears, HANDS } from './hitsmear.js';
import { pick } from './hitsword.js';
import { BLADES } from './data.js';
import { RIGS } from './rigs.js';
const { sin, cos, PI, max, abs } = Math,
  INK = 0x1b0d2b;
const flat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: C(col), toneMapped: false, side: THREE.DoubleSide, ...o });
const kit = (f, flatly) => {
  const k = new Kit();
  f(k);
  return flatly ? k.flat() : k.mesh();
};

// ------------------------------------------------------------ a sword, being used. Every blow it has, in order, and a breath
export class Kata {
  constructor() {
    this.g = new THREE.Group();
    this.sm = new Smears(this.g);
    this.fx = new FX(this.g);
    this.fx.update(0); // nothing in the air to begin with
    this.i = -1;
    this.t = -0.5;
  }
  // o: whatever menustand.js moves about. still: hold it, and do not wave it
  step(o, dt, rig, still) {
    const L = BLADES[rig.bl].combo;
    this.sm.update(dt, 1);
    this.fx.update(dt);
    o.st = 'free';
    if (still) return;
    if (this.bl !== rig.bl) Object.assign(this, { bl: rig.bl, i: -1, t: -0.45 });
    this.t += dt;
    const c = L[this.i],
      T = c ? c.pre + c.act + c.rec : 0;
    if (this.t >= T) {
      this.i = this.i + 1 >= L.length ? -1 : this.i + 1;
      this.t = this.i < 0 ? -1.15 : this.t - T;
      if (this.i >= 0) this.swing(o, L[this.i], rig);
    }
    if (this.i < 0) return;
    Object.assign(o, { st: 'atk', c: L[this.i], combo: this.i, t: max(0, this.t), blade: rig.bl });
  }
  // what it leaves in the air
  swing(o, c, rig) {
    const of = rig.hitHand,
      bl = rig.bl,
      B = pick(bl, c, this.i),
      H = HANDS[bl] || HANDS.drowned;
    o.x = o.x || 0;
    o.z = o.z || 0;
    if (this.heard) this.heard(c, this.i);
    if (!of || !B) return;
    if (!['sweep', 'chop', 'spin'].includes(B.go)) return void (this.late = [c.pre * 0.8, c]);
    of.id++;
    Object.assign(of, { c: null, t: 0, u: 0 });
    const s = this.sm.draw(of, o, B, c, c.r, { ...H, heavy: !!c.heavy });
    s.id = of.id + 1;
  }
  tick(o, dt) {
    if (!this.late || (this.late[0] -= dt) > 0) return;
    const c = this.late[1],
      H = HANDS[this.bl] || HANDS.drowned;
    this.late = null;
    this.fx.pierce(o.x + sin(o.a) * 0.5, 1, o.z + cos(o.a) * 0.5, o.a, c.r - 0.3, H.c, c.heavy ? 0.5 : 0.3, 0.24);
  }
}

// ------------------------------------------------------------ three waters. go(k): 'tide' | 'swim' | 'abyss'
const DEEP = {
  tide: { y: -0.5, c: 0xf0cf94, f: 0xf0cf94, a: 1 },
  swim: { y: 0.16, c: 0x21b3b0, f: 0xffffff, a: 0.62 },
  abyss: { y: 0.62, c: 0x3a2a9a, f: 0x9f8bff, a: 0.66 },
};
// ------------------------------------------------------------ whatever goes round somebody: a sword being used, and whoever is with you
export class Round {
  constructor() {
    this.g = new THREE.Group();
    this.kata = new Kata();
    this.g.add(this.kata.g);
    this.mates = [];
    this.mk = '';
  }
  // L: [[rig, x, z, which way]]
  with(L, scene) {
    const key = JSON.stringify(L);
    if (key === this.mk) return;
    this.mk = key;
    this.mates.forEach((m) => m.r.dispose());
    this.mates = L.map(([k, x, z, a]) => ({
      r: RIGS[k](scene),
      o: { k, x, z, y: 0, a: a ?? (x > 0 ? -0.35 : 0.35), st: 'idle', t: 0, combo: 0, flash: 0, spawnT: 0.3, d: {}, r: 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0 }, // prettier-ignore
    }));
  }
  out() {
    this.with([]);
    this.mk = '';
  }
  live(dt) {
    for (const m of this.mates) {
      m.o.t += dt;
      if (m.o.spawnT > 0) m.o.spawnT -= dt;
      if (this.pose) this.pose(m);
      m.r.update(m.o, dt, 0.28);
    }
  }
}
export class Water extends Round {
  constructor() {
    super();
    const g = this.g;
    this.k = 'swim';
    // you can see your own feet in it; further out you cannot see anything
    this.sea = new THREE.Mesh(
      new THREE.CircleGeometry(4.95, 60).rotateX(-PI / 2),
      flat(0x21b3b0, { transparent: true, depthWrite: false }),
    );
    this.sea.renderOrder = 2;
    this.far = new THREE.Mesh(new THREE.RingGeometry(4.95, 90, 60).rotateX(-PI / 2), flat(0x21b3b0));
    this.far.renderOrder = -1;
    this.foam = [1.35, 2.3, 4.9].map((r, i) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.07, 60).rotateX(-PI / 2),
        flat(0xffffff, { transparent: true, depthWrite: false }),
      );
      m.renderOrder = 3;
      m.r = i;
      return m;
    });
    g.add(this.sea, this.far, ...this.foam);
    // low tide: puddles, and somebody small going sideways
    this.crab = new THREE.Group();
    this.legs = [];
    this.crab.add(
      kit((k) => {
        k.add(orb(14, 10), 0xff5a3c, { s: [0.42, 0.26, 0.32], p: [0, 0.3, 0] });
        for (const s of [-1, 1]) {
          k.add(cyl(0.03, 0.03, 6), 0xff5a3c, { p: [0.13 * s, 0.5, 0.18], s: [1, 0.2, 1] });
          k.add(orb(8, 6), 0xfff4dc, { p: [0.13 * s, 0.72, 0.18], s: 0.075 });
          k.add(orb(6, 5), INK, { p: [0.13 * s, 0.73, 0.25], s: 0.035, glow: 1 });
          k.add(orb(8, 6), 0xff5a3c, { p: [0.52 * s, 0.36, 0.26], s: [0.17, 0.12, 0.13] });
        }
      }),
    );
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? -1 : 1,
        m = kit((k) => k.add(cyl(0.02, 0.035, 5), 0xd63d2c, { p: [0, 0, 0], r: [0, 0, s * 2.2], s: [1, 0.42, 1] }));
      m.position.set(0.3 * s, 0.3, ((i % 3) - 1) * 0.16);
      this.legs.push(m);
      this.crab.add(m);
    }
    this.pud = kit((k) => {
      for (const [x, z, a, b] of [[-2.2, 1.4, 0.9, 0.5], [2.5, -1.2, 1.2, 0.6], [3.3, 1.7, 0.5, 0.28], [-3.1, -1.5, 0.7, 0.4]]) k.add(disc(24), 0x8ae3cf, { p: [x, 0.012, z], r: [-PI / 2, 0, 0], s: [a, b, 1], glow: 1 });
    }, true); // prettier-ignore
    this.pud.renderOrder = -1;
    this.low = new THREE.Group();
    this.low.add(this.crab, this.pud);
    // open water: two fins, going round
    this.fins = [0, 1].map((i) => {
      const m = new THREE.Group();
      m.add(
        kit((k) => {
          const s = new THREE.Shape();
          s.moveTo(-0.55, 0);
          s.quadraticCurveTo(-0.2, 0.75, 0.42, 0.98);
          s.quadraticCurveTo(0.16, 0.5, 0.42, 0);
          k.add(
            new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }).translate(0, 0, -0.06),
            i ? 0x4b6fd6 : 0x2f55b8,
            { s: i ? 1.15 : 1.6 },
          );
        }),
      );
      return m;
    });
    // the trench: something very big, behind you, that has brought its own light
    this.big = new THREE.Group();
    this.big.add(
      kit((k) => {
        const body = poly([[-6.4, -2], [-6.2, 2.2, -3.4, 4.6], [0, 6.4, 3.4, 4.6], [6.2, 2.2, 6.4, -2]]);
        k.add(body, 0x150a2e, { haze: -9 });
        for (let i = 0; i < 11; i++) k.add(poly([[-0.42, 0], [0.42, 0], [0.05, 1.05 + 0.4 * sin(i * 2.3)]]), 0xf5e9ff, { p: [-4.4 + i * 0.88, 0.1 + 0.05 * (i - 5) * (i - 5) * 0.6, 0.05], haze: -9 });
        k.add(ribbon([[0, 5.4], [0.4, 7.2], [2.4, 8], [4.2, 7]], 0.34, 0.16), 0x150a2e, { p: [0, 0, 0.02], haze: -9 });
      }, true),
    ); // prettier-ignore
    this.eyes = [-1, 1].map((s) => {
      const e = new THREE.Group(),
        a = new THREE.Mesh(disc(), flat(0xe9ff4d)),
        b = new THREE.Mesh(disc(), flat(INK));
      a.scale.setScalar(0.82);
      b.scale.set(0.2, 0.62, 1);
      b.position.z = 0.03;
      e.add(a, b);
      e.position.set(2.5 * s, 3.2, 0.12);
      this.big.add(e);
      return e;
    });
    this.lamp = new THREE.Mesh(disc(), flat(0xffd65c));
    this.halo = new THREE.Mesh(disc(), flat(0xffd65c, { transparent: true, opacity: 0.28, depthWrite: false }));
    this.lamp.scale.setScalar(0.5);
    this.halo.scale.setScalar(1.15);
    this.lamp.position.set(4.3, 6.7, 0.2);
    this.halo.position.set(4.3, 6.7, 0.15);
    this.big.add(this.lamp, this.halo);
    this.bub = kit((k) => { for (let i = 0; i < 9; i++) k.add(orb(8, 6), 0xcdb8ff, { p: [3.4 * sin(i * 2.4), i * 0.62, 2.6 * cos(i * 2.4)], s: 0.07 + 0.05 * (i % 3), glow: 1 }); }); // prettier-ignore
    g.add(this.low, ...this.fins, this.big, this.bub);
    this.h = { y: -0.5, lo: 0, mid: 0, hi: 0 };
    this.col = C(DEEP.swim.c).clone();
  }
  go(k) {
    this.k = k;
  }
  tick(dt, t) {
    const D = DEEP[this.k],
      h = this.h,
      r = (n, v) => (h[n] = damp(h[n], v, 5, dt)),
      y = r('y', D.y) + 0.03 * sin(t * 1.6);
    this.col.lerp(C(D.c), 1 - Math.exp(-6 * dt));
    this.sea.position.y = y;
    this.far.position.y = y;
    this.sea.material.color.copy(this.col);
    this.far.material.color.copy(this.col);
    this.sea.material.opacity = damp(this.sea.material.opacity, D.a, 6, dt);
    const lo = r('lo', this.k === 'tide' ? 1 : 0),
      mid = r('mid', this.k === 'swim' ? 1 : 0),
      hi = r('hi', this.k === 'abyss' ? 1 : 0);
    for (const f of this.foam) {
      const u = (t * 0.22 + f.r / 3) % 1;
      f.position.y = y + 0.012;
      f.scale.setScalar(f.r > 1 ? 1 + 0.01 * sin(t * 2) : 0.8 + u * 1.1);
      f.material.opacity = (1 - lo) * (f.r > 1 ? 0.9 : 0.75 * (1 - u));
    }
    this.low.visible = lo > 0.02;
    this.pud.scale.setScalar(max(0.01, lo));
    const cx = -1.9 + 1.1 * sin(t * 0.7),
      go = cos(t * 0.7);
    this.crab.position.set(cx, 0.03 * abs(sin(t * 9)) - (1 - lo) * 0.9, 1.7);
    this.crab.rotation.set(0, 0.2, 0.05 * sin(t * 9) * abs(go));
    this.legs.forEach((l, i) => (l.rotation.z = 0.35 * sin(t * 11 + i * 2.1) * abs(go)));
    this.fins.forEach((f, i) => {
      const a = t * (i ? 0.75 : -0.5) + i * 2.4,
        R = i ? 3.6 : 5.6;
      f.visible = mid > 0.02;
      f.position.set(sin(a) * R, y - 0.1 - (1 - mid) * 1.8, cos(a) * R * 0.6 - 1.2);
      f.rotation.set(0, a + (i ? PI : 0), 0.05 * sin(t * 3 + i));
    });
    this.big.visible = hi > 0.02;
    this.big.position.set(0.5 * sin(t * 0.3), -7.4 * (1 - hi) + 0.9 + 0.18 * sin(t * 0.8), -8);
    this.big.scale.setScalar(0.62);
    const bl = t % 4.3 < 0.14 ? 0.08 : 1;
    this.eyes.forEach((e) => (e.scale.y = damp(e.scale.y, bl, 40, dt)));
    this.eyes.forEach((e) => (e.children[1].position.x = 0.26 * sin(t * 0.5)));
    this.halo.scale.setScalar(1.15 + 0.12 * sin(t * 5));
    this.bub.visible = hi > 0.02;
    this.bub.position.y = ((t * 0.7) % 1.2) - 0.8 - (1 - hi) * 4;
    this.live(dt);
  }
}
export { kit, flat };
