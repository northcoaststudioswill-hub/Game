// TOWNSFOLK: the people of Scrap City. Before this the streets were empty but for the six locals and the
// rivals; now there are shopkeepers behind the market stalls, a queue at the drive-in snack bar, people
// waiting for the bus, eating at the picnic tables and walking round the fountain, down Gutter Street, past
// the diner and along the rail yard dock.
//   · They notice Kip: within a few metres they turn their heads to watch him.
//   · They get out of the way: ride at someone and they hop aside, then drift back.
//   · They cheer: bank a big combo near them and they throw their arms up. ("People round here notice
//     that," as Nana says.)
// Nobody blocks a line: they have no collision, and the bot townsfolk.txt checks every path and spot is
// clear of anything solid. Everything is instanced (six meshes for everyone), and people far from the
// camera aren't drawn.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { mergeGeos } from './builder.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// walking routes: [points, loop?, walkers]
export const ROUTES = [
  { name: 'fountain', pts: Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * Math.PI * 2) * 8.6, 4 + Math.sin(i / 16 * Math.PI * 2) * 8.6]), loop: true, n: 3 },
  { name: 'west plaza', pts: [[-25, -8.5], [-14, -8.5], [-14, 9.5], [-25, 9.5]], loop: true, n: 3 },
  { name: 'Gutter Street', pts: [[-30, 30.6], [20, 30.6]], loop: false, n: 4 },
  { name: 'the diner', pts: [[52, 48.6], [66, 48.6]], loop: false, n: 2 },
  { name: 'the dock', pts: [[68, 106.6], [104, 106.6]], loop: false, n: 2 },
];
// people standing about: [x, z, yaw (the way they face), pose]; pose: stand, sit, lean
export const SPOTS = [
  // the market stalls: a keeper behind each counter, a customer or two in front
  [-55, -2.75, 0, 'stand'], [-49.5, -2.75, 0, 'stand'], [-44, -2.75, 0, 'stand'],
  [-49.8, 0.3, Math.PI, 'stand'], [-48.7, 0.6, Math.PI + 0.4, 'stand'], [-44.3, 0.5, Math.PI - 0.2, 'stand'],
  // the food cart: the vendor and a customer
  [14.7, 9.6, -Math.PI / 2, 'stand'], [11.7, 9.2, Math.PI / 2, 'stand'], // at the hot-bolts cart
  // the picnic tables
  [13.1, 24.78, 0, 'sit'], [14.1, 26.22, Math.PI, 'sit'], [17.7, 21.8, 0.2, 'sit'],
  // two chatting by the east benches, one on the bench by the planters
  [9.6, 13.2, -2.3, 'stand'], [10.5, 12.4, 0.8, 'stand'],
  // bus stop 3 on Gutter Street
  [-36.6, 31.2, 0, 'stand'], [-39.2, 31.1, 0.3, 'stand'],
  // the diner's front
  [58.2, 48.9, Math.PI / 2, 'stand'], [59.4, 49.0, -Math.PI / 2, 'stand'],
  // the drive-in snack bar queue
  [-69, 105.0, Math.PI, 'stand'], [-69.2, 106.1, Math.PI, 'stand'], [-68.8, 107.2, Math.PI, 'stand'],
  // the Rail Yard: a worker on the dock with a clipboard
  [76, 105.4, Math.PI / 2, 'stand'],
];
const SHIRT = [0xd8483a, 0x3f7fc4, 0xf0c33c, 0x5fae7b, 0xe8e1d0, 0x8a5ac8, 0x2f8a8a, 0xe07a3a, 0x50607a];
const PANTS = [0x2a2a3a, 0x3a4a6a, 0x5a4636, 0x2f3a2f, 0x6a6a72];
const FUR = [0x9a6a3e, 0xc8a070, 0x7a7a82, 0xd8c8a8, 0xb86a3a, 0x5a4a40, 0xe8e0d0];
const SHOE = [0xf4f1ea, 0x1f1c24, 0xd8483a, 0x3f7fc4, 0xf0c33c];
const HAT = [0xd8483a, 0x3f7fc4, 0xf0c33c, 0x2f8a8a, 0x1f1c24, 0xe8e1d0, 0x8a5ac8];
const DRAW = 40; // metres: people further from the camera than this aren't drawn

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export class Townsfolk {
  constructor(game) {
    this.g = game; this.people = []; this.cheerT = 0; this.blocked = [];
    const r = rng(7);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const r2 = rng(19), pick2 = (a) => a[Math.floor(r2() * a.length)]; // looks drawn from their own stream: who stands where stays put
    const mk = (o) => {
      const p = { x: 0, z: 0, y: 0, yaw: 0, ox: 0, oz: 0, hop: 0, head: 0, cheer: 0, phase: r() * 6.28, h: 0.92 + r() * 0.16,
        shirt: new THREE.Color(pick(SHIRT)), pants: new THREE.Color(pick(PANTS)), fur: new THREE.Color(pick(FUR)),
        shoe: new THREE.Color(pick2(SHOE)), hat: r2() < 0.45 ? new THREE.Color(pick2(HAT)) : null, w: 0.88 + r2() * 0.3, ...o };
      this.people.push(p); return p;
    };
    for (const rt of ROUTES) {
      const segs = []; let len = 0;
      const pts = rt.loop ? [...rt.pts, rt.pts[0]] : rt.pts;
      for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); segs.push({ ax, az, bx, bz, l, s0: len }); len += l; }
      rt.segs = segs; rt.len = len;
      for (let k = 0; k < rt.n; k++) mk({ rt, s: (k + r() * 0.5) / rt.n * (rt.loop ? len : len * 2), speed: 1.0 + r() * 0.4, pose: 'walk' });
    }
    for (const [x, z, yaw, pose] of SPOTS) mk({ x, z, yaw, home: yaw, pose });
    // ground heights for the standers
    for (const p of this.people) if (!p.rt) p.y = this.groundAt(p.x, p.z, 3);
    this.check();
    this.build();
  }
  groundAt(x, z, yMax = 3) { return this.g.world.ground(x, z, yMax, this._g || (this._g = { normal: new THREE.Vector3() })).y; }

  // a route point and its heading at distance s
  routeAt(rt, s) {
    let d = rt.loop ? ((s % rt.len) + rt.len) % rt.len : ((s % (rt.len * 2)) + rt.len * 2) % (rt.len * 2), back = false;
    if (!rt.loop && d > rt.len) { d = rt.len * 2 - d; back = true; }
    const sg = rt.segs.find((q) => d <= q.s0 + q.l) || rt.segs[rt.segs.length - 1];
    const t = (d - sg.s0) / sg.l, dx = sg.bx - sg.ax, dz = sg.bz - sg.az;
    return [sg.ax + dx * t, sg.az + dz * t, Math.atan2(back ? -dx : dx, back ? -dz : dz)];
  }

  // every route and spot must be clear of anything solid (for the bot, and as a guard while building)
  check() {
    const cw = this.g.world, bad = this.blocked;
    const solidAt = (x, z) => {
      const y = this.groundAt(x, z, 3);
      for (const c of cw.colliders) {
        if (c.y1 < y + 0.3 || c.y0 > y + 1.5) continue;
        const [lx, lz] = c.toLocal(x, z); if (c.inside(lx, lz)) return true;
      }
      return false;
    };
    for (const rt of ROUTES) for (let s = 0; s < rt.len; s += 0.5) { const [x, z] = this.routeAt(rt, s); if (solidAt(x, z)) { bad.push(`${rt.name} @${x.toFixed(1)},${z.toFixed(1)}`); break; } }
    for (const p of this.people) if (!p.rt && solidAt(p.x, p.z)) bad.push(`spot @${p.x},${p.z}`);
  }

  build() {
    const N = this.people.length;
    // rounder folk: a capsule body, a proper head (eyes and nose in their own dark mesh), hands, shoes, and a
    // cap on about half of them. Still all instanced: nine meshes for everybody.
    const torsoG = new THREE.CapsuleGeometry(0.2, 0.3, 3, 11).scale(1, 1, 0.8).translate(0, 0.87, 0);
    const headG = mergeGeos([
      new THREE.SphereGeometry(0.22, 14, 9).translate(0, 1.38, 0),
      new THREE.ConeGeometry(0.07, 0.17, 6).translate(-0.13, 1.6, 0), new THREE.ConeGeometry(0.07, 0.17, 6).translate(0.13, 1.6, 0),
      new THREE.SphereGeometry(0.1, 9, 6).scale(1, 0.78, 1).translate(0, 1.33, 0.18),
    ]);
    const faceG = mergeGeos([
      // flat decals just off the face: a few triangles each
      new THREE.CircleGeometry(0.033, 8).scale(1, 1.3, 1).translate(-0.075, 1.44, 0.214), new THREE.CircleGeometry(0.033, 8).scale(1, 1.3, 1).translate(0.075, 1.44, 0.214),
      new THREE.CircleGeometry(0.04, 8).scale(1.25, 0.8, 1).translate(0, 1.37, 0.284),
    ]);
    const hatG = mergeGeos([
      new THREE.SphereGeometry(0.232, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.43, -0.005),
      new THREE.CylinderGeometry(0.15, 0.15, 0.02, 8, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 1.25).translate(0, 1.44, 0.18),
    ]);
    const legG = new THREE.CylinderGeometry(0.092, 0.078, 0.52, 9, 1, true).translate(0, -0.26, 0);
    const shoeG = new THREE.SphereGeometry(0.1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.86, 1.05, 1.4).translate(0, -0.575, 0.045);
    const armG = new THREE.CylinderGeometry(0.062, 0.054, 0.44, 8, 1, true).translate(0, -0.22, 0);
    const handG = new THREE.SphereGeometry(0.072, 8, 5).translate(0, -0.47, 0.005);
    const blobG = new THREE.CircleGeometry(0.42, 16).rotateX(-Math.PI / 2);
    const mat = toon(0xffffff, { cache: false });
    const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
    const mk = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; this.g.scene.add(im); return im; };
    this.torso = mk(torsoG, mat, N); this.headM = mk(headG, mat, N); this.legs = mk(legG, mat, N * 2); this.arms = mk(armG, mat, N * 2); this.blob = mk(blobG, blobMat, N);
    this.face = mk(faceG, toon(0x1a1220), N); this.hats = mk(hatG, mat, N); this.shoes = mk(shoeG, mat, N * 2); this.hands = mk(handG, mat, N * 2);
    // an ink outline like Kip's: the same shapes drawn again, back faces only, a little fatter; they share the poses
    this.inks = this.g.low ? [] : [this.torso, this.headM, this.legs, this.arms, this.hats, this.shoes, this.hands].map((o) => { const im = mk(o.geometry, outline(0.013), 1); im.instanceMatrix = o.instanceMatrix; im.instanceColor = null; im._of = o; return im; });
    // colours are set per slot as people are drawn (the visible ones are packed to the front)
    for (const im of [this.torso, this.headM, this.legs, this.arms, this.hats, this.shoes, this.hands]) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(im.count * 3), 3);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1);
  }

  // a big banked combo near people: they cheer
  onBank(score) {
    if (score < 1500) return;
    const P = this.g.player.pos; let n = 0;
    for (const p of this.people) if (Math.hypot(p.x + p.ox - P.x, p.z + p.oz - P.z) < 16) { p.cheer = 1.6 + Math.random() * 0.4; n++; }
    if (n >= 3 && this.cheerT <= 0 && !this.g.opening?.hush) { this.g.hud.toast(['The crowd goes wild!', 'Somebody whistles!', 'People are watching!'][Math.floor(Math.random() * 3)], 'good'); this.cheerT = 12; }
    this.lastCheer = n;
  }

  update(dt) {
    const g = this.g, P = g.player, kp = P.pos, cam = g.camera.position, t = g.entities?.time ?? 0;
    this.cheerT -= dt;
    const fast = P.speedH > 2.2;
    let vis = 0, near = 0; const far = this._far ||= []; far.length = 0;
    for (const p of this.people) {
      // walk the route (people pause while Kip is right next to them)
      if (p.rt) {
        const by = Math.hypot(p.x - kp.x, p.z - kp.z) < 2.2;
        if (!by && p.cheer <= 0) p.s += p.speed * dt;
        const [x, z, yaw] = this.routeAt(p.rt, p.s); p.x = x; p.z = z;
        p.yaw += Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)) * Math.min(1, dt * 6);
        p.walking = !by && p.cheer <= 0;
        p._gy = (p._gy ?? 0) - dt; if (p._gy <= 0) { p._gy = 0.4; p.y = this.groundAt(x, z, 3); }
      }
      // Kip close: turn the head to watch; ride at them and they hop aside
      const wx = p.x + p.ox, wz = p.z + p.oz, dx = kp.x - wx, dz = kp.z - wz, d = Math.hypot(dx, dz);
      const want = d < 9 && Math.abs(kp.y - p.y) < 4 ? Math.atan2(dx, dz) - p.yaw : 0;
      const wrapped = Math.atan2(Math.sin(want), Math.cos(want)), lim = 1.1;
      p.head += (Math.max(-lim, Math.min(lim, wrapped)) - p.head) * Math.min(1, dt * 5);
      if (d < 1.7 && fast && Math.abs(kp.y - p.y) < 2) {
        const k = (1.9 - d) / (d || 1); p.ox -= dx * k * Math.min(1, dt * 10); p.oz -= dz * k * Math.min(1, dt * 10);
        if (p.hop <= 0) { p.hop = 0.35; p.dodged = (p.dodged || 0) + 1; }
      } else if (d > 3) { p.ox *= 1 - Math.min(1, dt * 0.8); p.oz *= 1 - Math.min(1, dt * 0.8); }
      p.hop -= dt; p.cheer -= dt;
      // draw
      const cx = cam.x - wx, cz = cam.z - wz, dd = cx * cx + cz * cz; if (dd > DRAW * DRAW || (dd < 200 && g.cine?.blocks(wx, wz))) continue;
      if (dd > 400) far.push(p); else this.pose(p, vis++, t); // the near ones fill the front slots: only they get an ink outline
    }
    near = vis; for (const p of far) this.pose(p, vis++, t);
    for (const im of [this.torso, this.headM, this.blob, this.face, this.hats]) { im.count = vis; im.instanceMatrix.needsUpdate = true; }
    for (const im of [this.legs, this.arms, this.shoes, this.hands]) { im.count = vis * 2; im.instanceMatrix.needsUpdate = true; }
    for (const im of [this.torso, this.headM, this.legs, this.arms, this.hats, this.shoes, this.hands]) im.instanceColor.needsUpdate = true;
    for (const im of this.inks) im.count = near * (im._of.count > vis ? 2 : 1);
    this.visible = vis;
  }

  pose(p, i, t) {
    const m = this._m, q = this._q, e = this._e, v = this._p, s = this._s;
    const x = p.x + p.ox, z = p.z + p.oz;
    const hop = p.hop > 0 ? Math.sin((0.35 - p.hop) / 0.35 * Math.PI) * 0.3 : 0;
    const cheer = p.cheer > 0;
    const ph = t * 7 * (p.speed || 1) + p.phase, sw = p.walking ? Math.sin(ph) : 0;
    const bob = (p.walking ? Math.abs(Math.cos(ph)) * 0.05 : Math.sin(t * 1.6 + p.phase) * 0.012) + (cheer ? Math.abs(Math.sin(t * 9 + p.phase)) * 0.18 : 0);
    const sit = p.pose === 'sit', y = p.y + hop + bob - (sit ? 0.3 : 0), h = p.h;
    const set = (im, k, lx, ly, lz, rx, ry, rz, col, wide = 1, sc = 1) => {
      v.set(lx, ly, lz).multiplyScalar(h).applyAxisAngle(_up, p.yaw); v.x += x; v.z += z; v.y += y;
      e.set(rx, p.yaw + ry, rz, 'YXZ'); q.setFromEuler(e); s.set(h * wide * sc, h * sc, h * wide * sc);
      m.compose(v, q, s); im.setMatrixAt(k, m); if (col) im.instanceColor.setXYZ(k, col.r, col.g, col.b);
    };
    set(this.torso, i, 0, 0, 0, sit ? -0.1 : 0, 0, 0, p.shirt, p.w);
    set(this.headM, i, 0, 0, 0, 0, p.head, 0, p.fur);
    set(this.face, i, 0, 0, 0, 0, p.head, 0, null);
    set(this.hats, i, 0, 0, 0, 0, p.head, 0, p.hat || p.fur, 1, p.hat ? 1 : 0.0001);
    for (const sd of [0, 1]) {
      const sg = sd ? 1 : -1;
      const lr = sit ? -1.45 : sw * 0.5 * sg, lx = sg * 0.09 * p.w;
      set(this.legs, i * 2 + sd, lx, 0.55, 0, lr, 0, 0, p.pants);
      set(this.shoes, i * 2 + sd, lx, 0.55, 0, lr, 0, 0, p.shoe);
      const up = cheer ? -2.8 + Math.sin(t * 10 + sd) * 0.25 : -sw * 0.4 * sg, ax = sg * (0.2 * p.w + 0.07), az = cheer ? sg * 0.35 : sg * 0.1;
      set(this.arms, i * 2 + sd, ax, 1.1, 0, up, 0, az, p.shirt);
      set(this.hands, i * 2 + sd, ax, 1.1, 0, up, 0, az, p.fur);
    }
    v.set(x, p.y + 0.03, z); q.identity(); s.setScalar(h); m.compose(v, q, s); this.blob.setMatrixAt(i, m);
  }
}
const _up = new THREE.Vector3(0, 1, 0);
