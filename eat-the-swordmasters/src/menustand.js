// Who stands beside the page in a menu. A small place of its own, with its own floor and sky, that is drawn instead of the world while a menu is open,
// so nothing behind it has to be tidied away or made to move. menu.js owns one and tells it who, and where on the screen there is room for them.
import * as THREE from 'three';
import { C, G, damp, clamp } from './gfx.js';
import { RIGS, Squid } from './rigs.js';
import { TALL } from './see.js';
import { ENEMIES, MASTERS } from './data.js';
import { gather } from './batch.js';
const { sin, cos, tan, max, min, PI } = Math;
// a sky, a sun and a floor for each colour a screen can be
export const FIELDS = {
  sea: [0x8ae3cf, 0xff5a3c, 0xf3d9a4, 0xd8a566],
  sun: [0xff6a45, 0xffc400, 0xffe0b0, 0xf2a35e],
  gold: [0xffc931, 0xff5a3c, 0xfff0c9, 0xe0a63c],
  rose: [0xff9ec0, 0xfff0d8, 0xffd9e4, 0xe97fa6],
  dusk: [0x7a55d6, 0xff8d6b, 0xcdb8ff, 0x8f76dd],
  night: [0x20164a, 0xffd65c, 0x4a3b9a, 0x2f2470],
  ink: [0x2a1440, 0xff3b2f, 0x55307a, 0x3b2058],
  weir: [0x2f9aa0, 0xffe9b8, 0x9fe0d6, 0x4fb3b0],
};
const flat = (col) => new THREE.MeshBasicMaterial({ color: C(col), toneMapped: false, side: THREE.DoubleSide });
export class Stand {
  // c: dress(squid) puts on whatever you are wearing, still()
  constructor(c) {
    this.c = c;
    this.scene = new THREE.Scene();
    this.scene.background = C(0x8ae3cf);
    this.scene.onBeforeRender = gather;
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.5, 120);
    this.sun = new THREE.Mesh(new THREE.CircleGeometry(1, 64), flat(0xff5a3c));
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(4.6, 72).rotateX(-PI / 2), flat(0xf3d9a4));
    this.floor.renderOrder = -2;
    this.rings = new THREE.Group();
    this.ringM = flat(0xd8a566);
    for (const r of [1.5, 2.6, 3.7, 4.55])
      this.rings.add(new THREE.Mesh(new THREE.RingGeometry(r, r + (r > 4 ? 0.14 : 0.035), 72).rotateX(-PI / 2), this.ringM));
    this.rings.position.y = 0.006;
    this.rings.children.forEach((q) => (q.renderOrder = -1));
    this.scene.add(this.sun, this.floor, this.rings);
    this.yaw = 0.35;
    this.spin = 0;
    this.t = 0;
    this.key = '';
    this.win = [0.72, 0.5, 0.5, 1]; // middle x, middle y, width and height of the clear part, as parts of the screen
    this.seat = { x: 0.5, y: 0.5, d: 12 };
    this.keep = {};
  }
  field(k) {
    const [sky, sun, floor, line] = FIELDS[k] || FIELDS.sea;
    this.scene.background.copy(C(sky));
    this.sun.material.color.copy(C(sun));
    this.floor.material.color.copy(C(floor));
    this.ringM.color.copy(C(line));
    this.sky = C(sky);
  }
  // v: a master, a small one, 'you', or { who, blade, h (how tall), yaw, up, wide, set: what is round them, wait (longer, for something that takes some making), sil (only the shape of them: a colour), tick(o, t, dt, rig),
  // make(group, stand) -> { update(dt, t), dispose(), after(w, h, dt): once the camera is where it would be, air(): lights and haze of its own } }. Nothing: an empty floor
  // orbit: 1 walks the camera round them instead of turning them (menubout.js, where a whole fight is going on). near: how close it may come
  // key: one that changes is somebody else, or the same body with something new on it. bare: no floor under them. low: how far to look down
  look(v) {
    if (typeof v === 'string') v = { who: v };
    const key = v ? [v.who, v.blade, v.key, v.make ? 1 : 0].join() : '';
    this.v = v;
    // whatever goes round them: { g, tick(dt, t) }. It is kept from one look to the next
    const set = (v && v.set) || null;
    if (set !== this.set) {
      if (this.set) this.scene.remove(this.set.g);
      if (set) this.scene.add(set.g);
      this.set = set;
    }
    if (key === this.key) return;
    this.key = key;
    // nobody is here at all yet: at once, so that there is never an empty floor to look at
    if (!this.was) return this.put(v);
    this.late = (v && v.wait) || 0.07; // somebody running down a list does not want every one of them made
    this.next = v;
  }
  put(v) {
    this.drop();
    this.sil = v ? v.sil : null;
    this.floor.visible = this.rings.visible = !(v && v.bare);
    if (!v) return;
    this.t = 0;
    if (v.yaw != null) this.yaw = v.yaw;
    if (v.make) {
      const g = new THREE.Group();
      this.scene.add(g);
      const m = v.make(g, this) || {};
      this.r = {
        after: m.after,
        air: m.air,
        update: (o, dt) => m.update && m.update(dt, this.t),
        dispose: () => (m.dispose && m.dispose(), this.scene.remove(g)),
      };
      this.o = { a: 0 };
      this.g = g;
      return;
    }
    const you = v.who === 'you';
    if (!you && !RIGS[v.who]) return;
    this.r = you ? new Squid(this.scene) : RIGS[v.who](this.scene);
    if (you) this.c.dress && this.c.dress(this.r, v);
    if (v.blade && this.r.setBlade) this.r.setBlade(v.blade);
    const d = ENEMIES[v.who] || MASTERS[v.who] || {};
    this.o = { k: v.who, x: 0, z: 0, y: 0, a: this.yaw, st: you ? 'free' : 'idle', t: 0, combo: 0, flash: 0, spawnT: this.c.still() ? 0 : 0.42, d, r: d.r || 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0 }; // prettier-ignore
    if (MASTERS[v.who]) this.o.master = 1;
  }
  drop() {
    if (this.r) this.r.dispose();
    this.r = this.g = null;
  }
  tall() {
    const v = this.v || {};
    return v.h || TALL[v.who] || (MASTERS[v.who] ? 3 : v.who === 'you' ? 2.5 : 1.9);
  }
  // turning them with a thumb, a mouse or the other stick
  turn(d) {
    this.spin = clamp(this.spin + d, -9, 9);
  }
  frame(dt, w, h) {
    this.t += dt;
    if (this.late > 0 && (this.late -= dt) <= 0) this.put(this.next);
    this.yaw += this.spin * dt;
    this.spin = damp(this.spin, 0, 5, dt);
    const o = this.o,
      v = this.v || {};
    if (this.r) {
      o.t += dt;
      if (o.spawnT > 0) o.spawnT -= dt;
      o.a = this.yaw + (this.c.still() ? 0 : 0.06 * sin(this.t * 0.7));
      if (this.g && !v.orbit) this.g.rotation.y = this.yaw;
      if (v.tick) v.tick(o, this.t, dt, this.r);
      this.r.update(o, dt, 0.28);
    }
    if (this.set) this.set.tick(dt, (this.st = (this.st || 0) + dt));
    // stand far enough back that they fit in the clear part, whatever shape it is
    const [mx, my, ww, wh] = this.win,
      H = this.tall(),
      W = v.wide || max(2.6, H * 0.95),
      fov = (this.cam.fov * PI) / 180,
      d = max((H * (h > w ? 1.62 : 1.38)) / wh, (W * 1.25 * h) / (ww * w)) / (2 * tan(fov / 2)),
      S = this.seat,
      k = this.was ? 9 : 1e4;
    this.was = 1;
    S.x = damp(S.x, mx, k, dt);
    S.y = damp(S.y, my, k, dt);
    S.d = damp(S.d, max(d, v.near || 5), k, dt);
    this.cam.aspect = w / h;
    const way = v.orbit ? -this.yaw : 0,
      ex = sin(way),
      ez = cos(way),
      out = S.d * 0.98;
    this.cam.position.set(ex * out, H * 0.5 + S.d * 0.2 + (v.up || 0) - (v.low || 0), ez * out);
    if (this.jolt > 0) {
      this.jolt = max(0, this.jolt - dt * 2.4);
      const q = this.jolt * this.jolt * 0.9;
      this.cam.position.x += (Math.random() - 0.5) * q;
      this.cam.position.y += (Math.random() - 0.5) * q;
    }
    this.cam.lookAt(0, H * 0.47 - (v.low || 0), 0);
    this.cam.setViewOffset(w, h, (0.5 - S.x) * w, (0.5 - S.y) * h, w, h); // and it puts them where the room is
    // a sun behind them, always the same size on the screen
    const f = 40;
    this.sun.position.set(-ex * f + ez * S.d * 0.04, H * 0.62 - (v.low || 0), -ez * f - ex * S.d * 0.04);
    this.sun.quaternion.copy(this.cam.quaternion);
    this.sun.scale.setScalar(((S.d + f) / S.d) * H * 0.52);
    this.cam.updateMatrixWorld();
    if (this.r && this.r.after) (this.r.after(w, h, dt), this.cam.updateMatrixWorld());
  }
  // the lights and the haze are shared with the world, so they are borrowed and put back
  render(R) {
    const g = [G.uFog.value, G.uOut.value, G.uShCol.value],
      was = g.map((q) => q.clone()),
      mid = G.uMid.value.clone(),
      sil = this.sil,
      see = G.uSee.value.map((q) => q.w);
    G.uFog.value.copy(this.sky);
    G.uOut.value.copy(C(0x160c26));
    G.uShCol.value.copy(C(0x2a1440));
    G.uMid.value.set(0, 0);
    G.uSee.value.forEach((q) => (q.w = 0));
    if (sil != null) G.uSil.value.set(...C(sil).toArray(), 1);
    if (this.r && this.r.air) this.r.air(); // somewhere with a sky of its own
    R.render(this.scene, this.cam);
    if (sil != null) G.uSil.value.w = 0;
    g.forEach((q, i) => q.copy(was[i]));
    G.uMid.value.copy(mid);
    G.uSee.value.forEach((q, i) => (q.w = see[i]));
  }
  shut() {
    this.drop();
    if (this.set) this.scene.remove(this.set.g);
    this.set = null;
    this.key = '';
    this.sil = this.next = this.v = null;
    this.late = 0;
    this.was = 0;
  }
}
void min;
