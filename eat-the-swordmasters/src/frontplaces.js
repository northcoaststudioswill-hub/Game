// A small model of each way to play, with whoever is in it. One line in PLACES each: build it, and give a function of time. menuplay.js picks one.
import * as THREE from 'three';
import { box, orb, cyl, disc, spun, poly, hoop } from './kit.js';
import { stairway, lantern, HAT, PTS } from './rooms.js';
import { Round, Water, kit, flat } from './frontset.js';
import { Squid } from './rigs.js';
const { sin, cos, PI, abs, max, min, floor } = Math,
  INK = 0x1b0d2b,
  WOOD = 0xb5733c,
  DARK = 0x7a4326,
  CREAM = 0xfff4dc,
  RED = 0xff3b2f,
  GOLD = 0xffc400;
const P = { out: INK, lamp: 0xffc93d };
// h: how tall a thing has to fit, wide: how wide. you: does the hero wave a sword about in it. field: whose sky (menustand.js)
export const PLACES = {
  hunt: { field: 'sea', h: 3.6, wide: 4.2, build(g, S) {
    S.add(kit((f) => stairway(f, 0, -0.4, -14, 2.5, 0x4db3ab, 0x3a9c98, 5), true));
    S.add(kit((k) => { for (const s of [-1, 1]) { k.add(cyl(0.07, 0.09, 6), DARK, { p: [s * 2, 0, -1.6], s: [1, 2.4, 1] }); lantern(k, s * 2, 2.6, -1.6, 0.42, P); } for (let i = 0; i < 4; i++) k.add(box(), i % 2 ? 0xe8c98f : 0xd8a566, { p: [0, 0.1 + i * 0.22, -2.1 - i * 0.5], s: [3 - i * 0.25, 0.22, 0.6] }); }));
  } },
  shore: { you: [-1.2, 1.2], field: 'sea', h: 3.4, wide: 4.8, home: 1, build(g, S) {
    S.add(kit((k) => { k.add(box(), WOOD, { p: [1.9, 0.95, -2.6], s: [2, 1.9, 1.5] }); k.add(cyl(0.02, 1, 4), RED, { p: [1.9, 1.88, -2.6], s: [1.75, 1.15, 1.4], r: [0, PI / 4, 0] }); k.add(box(), INK, { p: [1.7, 0.6, -1.82], s: [0.6, 1.15, 0.05] }); lantern(k, 0.7, 1.75, -1.7, 0.26, P); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.add(orb(8, 6), 0xbfb4c9, { p: [0.5 + 0.42 * sin(a), 0.08, 0.1 + 0.42 * cos(a)], s: 0.14 }); } }));
    const f = [0, 1].map((i) => S.add(kit((k) => k.add(orb(8, 6), i ? GOLD : RED, { p: [0, 0.3, 0], s: [0.2 - 0.07 * i, 0.4 - 0.1 * i, 0.2 - 0.07 * i], glow: 1 }))));
    return (t) => f.forEach((q, i) => (q.position.set(0.5, 0.02, 0.1 + 0.08 * i), q.scale.set(1, 1 + 0.18 * sin(t * 9 + i * 2), 1)));
  } },
  tides: { water: 1, field: 'weir', h: 3, wide: 3.6 },
  rush: { you: [-1.7, 0.2], field: 'rose', h: 3.4, wide: 4.8, build(g, S) {
    S.add(kit((k) => { for (const s of [-1, 1]) k.add(cyl(0.12, 0.15, 7), RED, { p: [s * 1.5, 0, -1.9], s: [1, 3.5, 1] }); k.add(box(), RED, { p: [0, 3.5, -1.9], s: [3.9, 0.22, 0.3] }); }));
    const gong = S.add(kit((k) => { k.add(cyl(1, 1, 28), GOLD, { p: [0, -1.25, -0.07], s: [1.1, 0.14, 1.1], r: [PI / 2, 0, 0] }); k.add(cyl(1, 1, 18), 0xe8a200, { p: [0, -1.25, 0.05], s: [0.36, 0.1, 0.36], r: [PI / 2, 0, 0] }); }));
    gong.position.set(0, 3.3, -1.9);
    const lids = Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * 1.12, z = 1.5 - 0.22 * (i - 2) * (i - 2);
      S.add(kit((k) => k.add(cyl(1, 0.7, 18), CREAM, { p: [x, 0.02, z], s: [0.46, 0.09, 0.46] })));
      const l = S.add(kit((k) => { k.add(new THREE.SphereGeometry(0.38, 18, 9, 0, PI * 2, 0, PI / 2), 0xbfd3e6); k.add(orb(8, 6), GOLD, { p: [0, 0.42, 0], s: 0.075 }); }));
      l.position.set(x, 0.1, z);
      l.r = i;
      return l;
    });
    return (t) => { gong.rotation.x = 0.09 * sin(t * 5) * Math.exp(-(t % 3.4) * 1.2) * 3; lids.forEach((l) => { const u = max(0, sin(((t * 0.8 - l.r * 0.42) % 3.2) * PI) * (((t * 0.8 - l.r * 0.42) % 3.2) < 1 ? 1 : 0)); l.position.y = 0.1 + u * 0.55; l.rotation.z = u * 0.4; }); };
  } },
  short: { you: [0.95, 0.5], field: 'gold', h: 3.4, wide: 4, build(g, S) {
    S.add(kit((k) => { k.add(box(), CREAM, { p: [-1.5, 1.6, -2], s: [0.24, 3.3, 0.3] }); k.add(box(), CREAM, { p: [0.5, 1.6, -2], s: [0.24, 3.3, 0.3] }); k.add(box(), CREAM, { p: [-0.5, 3.3, -2], s: [2.6, 0.28, 0.42] }); k.add(box(), 0xffffff, { p: [-0.5, 1.6, -2.1], s: [1.8, 3.2, 0.05], glow: 1 }); for (let i = 0; i < 4; i++) k.add(box(), 0xf2c46a, { p: [-0.5, 0.12 + i * 0.24, -2.6 + i * -0.4], s: [1.8, 0.24, 0.5] }); }));
    const d = S.add(kit((k) => { k.add(box(), 0x2fa8b8, { p: [0.9, 1.55, 0], s: [1.8, 3.05, 0.12] }); k.add(orb(8, 6), GOLD, { p: [1.6, 1.5, 0.12], s: 0.1 }); }));
    d.position.set(-1.4, 0.03, -1.85);
    const dust = S.add(kit((k) => { for (let i = 0; i < 12; i++) k.add(orb(6, 5), 0xffffff, { p: [-0.5 + sin(i * 2.4) * 0.8, i * 0.32, -1.6 + 0.3 * cos(i * 5)], s: 0.05, glow: 1 }); }));
    return (t) => { d.rotation.y = -1.75 - 0.12 * sin(t * 1.2); dust.position.y = -((t * 0.5) % 0.32); };
  } },
  under: { you: [-1.45, 0.4], field: 'ink', h: 3, wide: 3.6, build(g, S) {
    S.add(kit((k) => { for (let i = 1; i < 4; i++) k.add(box(), i % 2 ? 0x8b6fd0 : 0x7a5ec2, { p: [0, 0.15 + i * 0.36, -1.7 - i * 0.7], s: [4.6, 0.36, 0.8] }); k.add(box(), INK, { p: [0, 0.16, -1.55], s: [4.4, 0.32, 0.7], glow: 1 }); k.add(orb(10, 8), 0xbfb4c9, { p: [1.8, 0.2, -1.1], s: 0.24 }); }));
    const lid = S.add(kit((k) => k.add(box(), GOLD, { p: [0, 0, 0.42], s: [4.7, 0.22, 0.9] })));
    lid.position.set(0, 0.62, -2);
    const eyes = [-1, 1].map((s) => { const e = new THREE.Mesh(disc(), flat(CREAM)); e.position.set(0.2 * s + 0.9, 0.2, -1.15); S.g.add(e); return e; });
    return (t) => { lid.rotation.x = -0.62 - 0.08 * sin(t * 0.9); eyes.forEach((e) => e.scale.set(0.09, t % 4.1 < 0.16 ? 0.01 : 0.12, 1)); };
  } },
  duel: { field: 'sun', h: 3.6, wide: 5, foe: 1, build(g, S) {
    const n = 14;
    S.add(kit((k) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; k.add(cyl(0.05, 0.06, 6), DARK, { p: [sin(a) * 3.7, 0, cos(a) * 3.7], s: [1, 0.62, 1] }); } k.add(hoop(0.018, PI * 2, 60), RED, { p: [0, 0.5, 0], r: [PI / 2, 0, 0], s: 3.7 }); }));
  } },
  trials: { you: [-1.3, 0.6], field: 'weir', h: 3.4, wide: 4.6, build(g, S) {
    S.add(kit((k) => { for (const s of [-1, 1]) k.add(cyl(0.08, 0.1, 6), DARK, { p: [s * 2.3, 0, -1.7], s: [1, 3.3, 1] }); k.add(box(), DARK, { p: [0, 3.2, -1.7], s: [5, 0.1, 0.12] }); }));
    const L = [-1.65, -0.55, 0.55, 1.65].map((x, i) => {
      const s = S.add(kit((k) => { k.add(box(), 0x3a3550, { p: [0, -0.95, 0], s: [0.9, 1.15, 0.07] }); k.add(box(), WOOD, { p: [0, -0.36, 0.01], s: [1, 0.09, 0.1] }); k.add(box(), WOOD, { p: [0, -1.54, 0.01], s: [1, 0.09, 0.1] }); for (let j = 0; j < 3; j++) j <= 2 - (i % 3) ? k.add(cyl(1, 1, 5), CREAM, { p: [-0.24 + j * 0.24, -1.2, 0.04], s: [0.085, 0.03, 0.085], r: [PI / 2, 0, 0], glow: 1 }) : 0; k.add(box(), CREAM, { p: [0, -0.72, 0.045], s: [0.55 - 0.1 * i, 0.05, 0.02], r: [0, 0, 0.4 * (i % 2 ? 1 : -1)], glow: 1 }); }));
      s.position.set(x, 3.2, -1.65);
      return s;
    });
    return (t) => L.forEach((s, i) => (s.rotation.z = 0.05 * sin(t * 1.4 + i * 1.3)));
  } },
  table: { you: [-1.35, 0.9], field: 'gold', h: 3.2, wide: 4.6, build(g, S) {
    S.add(kit((k) => { k.add(box(), WOOD, { p: [0, 0.86, -5.2], s: [2.3, 0.14, 8.4] }); k.add(box(), RED, { p: [0, 0.94, -5.2], s: [0.8, 0.03, 8.4] }); for (let i = 0; i < 6; i++) { const z = -1.5 - i * 1.4; for (const s of [-1, 1]) { k.add(spun('bowl', PTS.bowl, 12), i % 2 ? CREAM : 0x8ae3cf, { p: [s * 0.75, 0.94, z], s: 0.4 }); k.add(cyl(0.32, 0.36, 10), DARK, { p: [s * 1.75, 0, z], s: [1, 0.55, 1] }); } } for (const s of [-1, 1]) k.add(cyl(0.08, 0.08, 6), DARK, { p: [s * 0.95, 0, -1.2], s: [1, 0.84, 1] }); })).position.set(0.75, 0, 0.6);
  } },
  two: { field: 'dusk', h: 3, wide: 5.4, twin: 1 },
  book: { field: 'sea', h: 3.2, wide: 4.4, build(g, S) {
    S.add(kit((k) => { k.add(box(), RED, { p: [0, 0.06, 1.1], s: [3.6, 0.12, 2.3] }); for (const s of [-1, 1]) k.add(box(), CREAM, { p: [s * 0.86, 0.17, 1.1], s: [1.64, 0.14, 2.1], r: [0, 0, s * -0.06] }); for (let i = 0; i < 6; i++) k.add(box(), INK, { p: [-0.86, 0.3, 0.45 + i * 0.25], s: [1.2 - 0.3 * abs(sin(i * 3)), 0.01, 0.04], glow: 1 }); k.add(disc(18), RED, { p: [0.86, 0.31, 1.1], r: [-PI / 2, 0, 0], s: 0.42, glow: 1 }); }));
    const pg = S.add(kit((k) => k.add(box(), 0xffffff, { p: [0.8, 0, 0], s: [1.6, 0.012, 2.05] })));
    pg.position.set(0, 0.3, 1.1);
    return (t) => { const u = (t % 2.6) / 0.8; pg.visible = u < 1; pg.rotation.z = min(1, u) * PI; };
  } },
  practice: { you: [-0.4, 0], field: 'sun', h: 3, wide: 4.6, build(g, S) {
    const d = S.add(kit((k) => { k.add(cyl(0.09, 0.11, 7), DARK, { s: [1, 2.1, 1] }); k.add(cyl(0.36, 0.46, 12), 0xe8c063, { p: [0, 0.75, 0], s: [1, 1.05, 1] }); k.add(cyl(0.48, 0.48, 12), RED, { p: [0, 1.1, 0], s: [1, 0.12, 1] }); k.add(cyl(0.06, 0.06, 6), DARK, { p: [-0.8, 1.55, 0], r: [0, 0, -PI / 2], s: [1, 1.6, 1] }); k.add(orb(12, 9), 0xe8c063, { p: [0, 2.15, 0], s: 0.33 }); k.add(spun('hat', HAT, 10), 0xffe6b0, { p: [0, 2.3, 0], s: 0.5 }); }));
    d.position.set(1.75, 0, 1.0);
    return (t, dt) => { const c = S.kata.i >= 0 && S.kata.t > 0.08 && S.kata.t < 0.2; S.hitT = c ? 0 : (S.hitT ?? 9) + dt; const a = 0.4 * Math.exp(-S.hitT * 3.2) * cos(S.hitT * 13); d.rotation.set(0, 0, -a); };
  } },
  road: { field: 'weir', h: 3.8, wide: 4.6, build(g, S) {
    const sea = new THREE.Mesh(new THREE.CircleGeometry(60, 40).rotateX(-PI / 2), flat(0x21b3b0)); sea.position.y = 0.03; sea.renderOrder = -1; S.g.add(sea);
    S.add(kit((k) => { k.add(poly([[-9, 0], [-7, 1.6, -4.5, 0.9], [-2, 0.3, 0, 0]]), 0x1f8f92, { p: [-1, -0.2, -20], s: 1.6, haze: -9 }); k.add(poly([[0, 0], [2, 2.6, 4, 1.4], [6, 0.8, 8, 0]]), 0x2f9f9c, { p: [2, -0.2, -21], s: 1.6, haze: -9 }); }, true));
    const raft = S.add(kit((k) => { for (let i = 0; i < 7; i++) k.add(cyl(0.21, 0.21, 9), i % 2 ? WOOD : 0xc98347, { p: [-1.26 + i * 0.42, 0.1, -1.7 + 0.12 * (i % 2)], r: [PI / 2, 0, 0], s: [1, 3.4, 1] }); k.add(cyl(0.07, 0.09, 7), DARK, { p: [0, 0.2, -1.35], s: [1, 3.6, 1] }); k.add(poly([[0, 0], [1.9, 0.35], [0.9, 1.6, 0, 2.7]]), RED, { p: [0.05, 0.95, -1.3] }); k.add(poly([[0, 0], [-0.9, 0.3], [-0.4, 1.2, 0, 2]]), CREAM, { p: [-0.05, 1.2, -1.3] }); }));
    const birds = [0, 1, 2].map((i) => { const b = S.add(kit((k) => k.add(poly([[-0.5, 0.18], [-0.2, 0.3, 0, 0], [0.2, 0.3, 0.5, 0.18], [0.2, 0.16, 0, -0.1], [-0.2, 0.16, -0.5, 0.18]]), CREAM, { haze: -9 }), true)); b.r = i; return b; });
    return (t) => { raft.rotation.set(0.04 * sin(t * 1.3), 0, 0.05 * sin(t * 1.05)); raft.position.y = 0.05 * sin(t * 1.5); S.lift = raft.position.y + 0.25; birds.forEach((b) => b.position.set(((t * 0.5 + b.r * 2.3) % 9) - 4.5, 3.6 + 0.5 * b.r + 0.12 * sin(t * 5 + b.r), -6)); };
  } },
  pell: { field: 'rose', h: 2.6, wide: 4, who: 'pellyou', build(g, S) {
    S.add(kit((k) => { for (const s of [-1, 1]) k.add(cyl(0.07, 0.09, 6), DARK, { p: [s * 1.9, 0, -1.4], s: [1, 2.7, 1] }); k.add(box(), DARK, { p: [0, 2.6, -1.4], s: [4.2, 0.08, 0.1] }); k.add(box(), RED, { p: [-0.9, 2, -1.38], s: [0.7, 1.1, 0.03] }); k.add(box(), 0x8ae3cf, { p: [0.95, 2.1, -1.38], s: [0.9, 0.9, 0.03] }); }));
  } },
}; // prettier-ignore

class Place extends Round {
  constructor(d) {
    super();
    this.d = d;
    this.t0 = null;
    this.f = d.build ? d.build(this.g, this) : null;
  }
  add(m) {
    this.g.add(m);
    return m;
  }
  // somebody like you, but not you
  pair(scene) {
    if (this.twin) return;
    this.twin = new Squid(scene, { c: { skin: 0x1aa7a0, deep: 0x0b5a6b, tip: 0xffc400, cloth: 0xfff4dc } });
    this.twin.setBlade('penance');
    this.tk = this.tk || new (this.kata.constructor)(); // prettier-ignore
    if (!this.tk.g.parent) this.g.add(this.tk.g);
    this.to = { x: 1.9, z: 0, y: 0, a: -PI / 2 + 0.35, st: 'free', t: 0, combo: 0, flash: 0, low: 0 };
  }
  out() {
    super.out();
    if (this.twin) this.twin.dispose();
    this.twin = null;
  }
  tick(dt, t) {
    this.t0 ??= t;
    if (this.f) this.f(t - this.t0, dt);
    if (this.twin) {
      this.to.t += dt;
      this.tk.step(this.to, dt, this.twin, this.calm);
      this.twin.update(this.to, dt);
    }
    this.live(dt);
  }
}
// the model for one of them, kept until all of them are put away
export class Places {
  constructor(menu, c) {
    Object.assign(this, { menu, c, all: {} });
  }
  // foe: who is in the ring with you
  view(id, foe, home = []) {
    const d = PLACES[id] || PLACES.hunt,
      S = this.all[id] || (this.all[id] = d.water ? new Water() : new Place(d)),
      still = this.c.still(),
      sc = this.menu.stand.scene;
    for (const k in this.all) if (k !== id) this.all[k].out();
    this.menu.stand.field(d.field);
    this.wk = -1;
    S.calm = still;
    if (d.foe) S.with([[foe || 'reed', 1.9, -0.5, -0.9]], sc);
    if (d.home)
      S.with(
        home.slice(0, 2).map((k, i) => [k, [1.9, -2.3][i], [0, -2.4][i], [-0.8, 0.5][i]]),
        sc,
      );
    if (d.twin) S.pair(sc);
    const side = d.foe || d.twin;
    return {
      who: d.who || 'you',
      key: id,
      h: d.h,
      wide: d.wide,
      yaw: d.foe || d.twin ? 0.95 : id === 'practice' ? 0.75 : 0.3,
      set: S,
      tick: (o, t, dt, rig) => {
        [o.x, o.z] = d.you || (side ? [-1.7, 0] : [0, 0]);
        o.y = S.lift || 0;
        if (d.water) {
          const k = floor((t / 2.6) % 3);
          S.go(['tide', 'swim', 'abyss'][k]);
          if (k !== this.wk) this.menu.stand.field(['sea', 'weir', 'night'][(this.wk = k)]);
        }
        if (d.who || !rig.hitHand) return;
        S.kata.step(o, dt, rig, still || id === 'book' || id === 'road' || id === 'table' || id === 'under');
        S.kata.tick(o, dt);
      },
    };
  }
  out() {
    for (const k in this.all) this.all[k].out();
  }
}
