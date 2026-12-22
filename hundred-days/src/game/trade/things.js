/**
 * What the post looks like on the plaza: a brass slot beside every door, a hatch at each end of the cellar, a
 * letter crossing the last yard by itself, the big parcel on her back, and what people have done to her kit.
 * All of it is made with the city's kit and its one material.
 */
import * as THREE from 'three';
import { F, tint, Kit } from '../city/kit.js';
import { makeRng } from '../../core/rng.js';

const PI = Math.PI, SLOT = [0.98, 1.06]; // beside the door, and how high
const v = new THREE.Vector3(), q = new THREE.Quaternion();

export class Things {
  constructor(game, courier) {
    this.G = game; this.J = courier; this.group = new THREE.Group(); this.group.name = 'post'; game.scene.add(this.group); this.fly = []; this.worn = {};
    const W = game.world, k = this._kit(); this.boxes = new Map();
    for (const b of W.buildings) { if (b.type !== 'home' || b.name === 'Rookery Row') continue; k.at(b.pos.x, 0, b.pos.z, b.yaw, () => this._slot(k, b)); const p = W._localPos(b, SLOT[0], 0.1); p.y = SLOT[1]; this.boxes.set(b.name, p); }
    const crate = W.stations.find((s) => s.group === 'crate'); if (crate) { const out = crate.pos.clone().normalize(); this.tin = crate.pos.clone().addScaledVector(out, 0.5); this.tin.x += 0.55; W.resolve(this.tin, 0.12); k.at(this.tin.x, 0, this.tin.z, crate.yaw, () => this._tin(k)); this.boxes.set('crates', this.tin.clone().setY(0.62)); }
    const T = W.buildings.find((b) => b.type === 'tavern'), H = W.buildings.find((b) => b.type === 'watch');
    this.hatches = [[T, -3.35], [H, -3.75]].map(([b, x]) => { const at = W._localPos(b, x, 0.62), out = W._localPos(b, x, 1.75), stand = W._localPos(b, x, 1.45); W.resolve(out, 0.35); return { at, out, stand, yaw: b.yaw, b, x }; });
    for (const h of this.hatches) { k.at(h.b.pos.x, 0, h.b.pos.z, h.b.yaw, () => this._hatch(k, h.x)); W.obstacles.push({ x: h.at.x, z: h.at.z, r: 0.62 }); }
    // and over the canal, drawn only from there
    const Q = W.quarter; this.far = new THREE.Group(); this.far.name = 'post:low'; this.group.add(this.far);
    if (Q?.homes) { const l = this._kit(); for (const b of Object.values(Q.homes)) { const d = b.door, yaw = b.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), cx = d.outside.x - fx * 1.4, cz = d.outside.z - fz * 1.4; l.at(cx, b.pos.y, cz, yaw, () => this._slot(l, b)); this.boxes.set(b.name, new THREE.Vector3(cx + Math.cos(yaw) * SLOT[0] + fx * 0.2, b.pos.y + SLOT[1], cz - Math.sin(yaw) * SLOT[0] + fz * 0.2)); } const s = Q.stations.find((x) => x.group === 'dobseat'); if (s) { const p = s.pos.clone(); p.x += Math.cos(s.yaw) * 0.72; p.z -= Math.sin(s.yaw) * 0.72; l.at(p.x, p.y, p.z, s.yaw, () => this._bucket(l)); this.boxes.set('boat', p.setY(p.y + 0.35)); } if (l.bins.size) { l.flush(this.far, W.mat); for (const m of this.far.children) m.updateMatrixWorld(); } }
    k.flush(this.group, W.mat); for (const m of this.group.children) m.updateMatrixWorld();
    this.letter = this._mesh((l) => { l.use(tint(F.paint, '#efe6d0', { r: 0.95 })); l.box(0, 0, 0, 0.19, 0.12, 0.012); l.use(tint(F.paint, '#a8321f')); l.cyl(0, -0.01, 0.006, 0.014, 0.012, 0.004, 8); });
  }
  _kit() { const k = new Kit(); k.rng = makeRng(77); k.chunk = 'post'; k.glow = 0; return k; }
  _mesh(fn, cast = false) { const k = this._kit(); k.cast = cast; fn(k); const g = k.geometry(k.bins.values().next().value), m = new THREE.Mesh(g, this.G.world.mat.plain); m.receiveShadow = true; m.frustumCulled = false; return m; }

  _slot(k, b) {
    k.with({ cast: false }, () => k.at(SLOT[0], SLOT[1], 0.13, 0, () => { // clear of the pilaster it is screwed to
      k.use(tint(F.paint, '#23424a', { r: 0.45 })); k.rbox(0, 0.0, 0.05, 0.3, 0.36, 0.11, 0.022, true); k.use(F.brass); k.rbox(0, 0.075, 0.112, 0.225, 0.062, 0.016, 0.008, true); k.use(F.black); k.box(0, 0.073, 0.121, 0.165, 0.014, 0.004, 'f');
      k.use(F.brass); k.at(0, 0.098, 0.122, 0, () => k.rbox(0, -0.012, 0.004, 0.18, 0.034, 0.008, 0.003, true), 0.5); k.use(tint(F.paint, '#efe6d0', { r: 0.8 })); k.rbox(0, -0.055, 0.108, 0.17, 0.085, 0.006, 0.003, true); k.use(tint(F.paint, '#4a3a30')); for (const [y, w] of [[-0.035, 0.12], [-0.055, 0.1], [-0.075, 0.07]]) k.box(0, y, 0.113, w, 0.008, 0.002, 'f');
      k.use(tint(F.paint, '#1b343b', { r: 0.4 })); k.at(0, 0.2, 0.05, 0, () => k.extrude([[-0.17, -0.02], [0.17, -0.02], [0.1, 0.05], [-0.1, 0.05]], -0.055, 0.075)); k.use(F.brass); k.ball(0, 0.262, 0.05, 0.02, 9);
    }));
  }
  /** Corra has a biscuit tin nailed to a post. */
  _tin(k) {
    k.use(tint(F.wood, '#6a4a34', { r: 0.9 })); k.rbox(0, 0.3, 0, 0.07, 0.6, 0.06, 0.01); k.use(tint(F.paint, '#8c3b2a', { r: 0.4 })); k.at(0, 0.6, 0.06, 0, () => { k.rbox(0, 0.08, 0, 0.26, 0.17, 0.17, 0.02); k.use(tint(F.paint, '#c9a45c', { r: 0.4 })); k.rbox(0, 0.172, 0.01, 0.275, 0.03, 0.19, 0.012, true); k.use(F.black); k.box(0, 0.13, 0.087, 0.17, 0.012, 0.004, 'f'); k.use(tint(F.paint, '#efe6d0')); k.at(0, 0.055, 0.088, 0, () => k.card(0, 0, 0, 0.17, 0.07), 0, 0.06); k.use(tint(F.paint, '#3a2c20')); for (let i = 0; i < 4; i++) k.at(-0.055 + i * 0.036, 0.055, 0.09, 0, () => k.card(0, 0, 0, 0.008, 0.045), 0, (i % 2 ? 1 : -1) * 0.5); });
  }
  /** Dob's: a bucket with POST on it, a stone in the bottom, and a lid that was a saucepan's. */
  _bucket(k) {
    k.use(tint(F.wood, '#6d7f78', { r: 0.7 })); k.lathe([[0.13, 0], [0.165, 0.3], [0.15, 0.3], [0.12, 0.03], [0, 0.03]], 14); k.use(F.iron); for (const [r, y] of [[0.141, 0.06], [0.161, 0.24]]) k.lathe([[r, y], [r + 0.004, y + 0.012], [r, y + 0.024]], 14); k.tube([[-0.16, 0.29, 0], [-0.13, 0.44, 0], [0.13, 0.44, 0], [0.16, 0.29, 0]], 0.007, 5, { smooth: 4 });
    k.use(tint(F.copper, '#a5603c')); k.at(0.02, 0.305, 0.03, 0, () => k.lathe([[0.15, 0], [0.13, 0.02], [0.02, 0.035], [0.02, 0.05], [0, 0.052]], 14), 0.16); k.use(tint(F.paint, '#efe6d0')); k.at(0, 0.15, 0.152, 0, () => k.card(0, 0, 0, 0.13, 0.055), -0.1); k.use(tint(F.paint, '#3a2c20')); for (let i = 0; i < 4; i++) k.at(-0.04 + i * 0.027, 0.15, 0.156, 0, () => k.card(0, 0, 0, 0.007, 0.034), -0.1);
  }
  _hatch(k, x) {
    k.at(x, 0, 0.02, 0, () => {
      k.use(F.slab); k.rbox(0, 0.09, 0.56, 1.32, 0.18, 1.12, 0.03, true); for (const s of [-1, 1]) k.at(s * 0.62, 0, 0, PI / 2, () => k.extrude([[-1.1, 0.16], [0, 0.16], [0, 0.62], [-0.06, 0.62], [-1.1, 0.24]], -0.05, 0.05));
      k.at(0, 0.44, 0.52, 0, () => { for (const s of [-1, 1]) { k.use(tint(F.wood, '#4f6157', { r: 0.7 })); for (let i = 0; i < 4; i++) k.rbox(s * (0.07 + i * 0.137), 0, 0, 0.13, 0.04, 1.1, 0.008); k.use(F.iron); for (const z of [-0.34, 0.3]) k.rbox(s * 0.29, 0.026, z, 0.5, 0.012, 0.05, 0.004, true); k.at(s * 0.09, 0.05, 0.36, 0, () => k.ring(0.045, 0.008, 14, 6), PI / 2 - 0.2); } }, 0.36);
      k.use(tint(F.paint, '#efe6d0', { r: 0.9 }));
    });
  }

  /* ------------------------------------------------------------ on her */

  bone(n) { return this.G.player.body.char.bone(n); }
  _hang(key, bone, make) {
    let m = this.worn[key]; const b = this.bone(bone); if (!b) return null;
    if (!m) { m = this.worn[key] = this._mesh(make); m.name = 'worn:' + key; }
    if (m.parent !== b) b.add(m); m.visible = true; return m;
  }
  /** What she has been given, where it shows. */
  wear() {
    const S = this.J.gains?.S || {}, P = this.G.player; if (!P) return; for (const k in this.worn) if (k !== 'pack' && k !== 'box') this.worn[k].visible = false;
    const M = P.body.char.M;
    if (S.whistle) this._hang('whistle', 'chest', (k) => { // on its cord, clear of the scarf, over her right side
      const x = -M.waistW * 0.62, y = -M.chestTop * 0.35, z = M.chestD * 1.12 + 0.02; k.use(tint(F.cloth, '#6b3f63')); k.tube([[x * 0.5, y + 0.24, z - 0.05], [x * 0.85, y + 0.12, z - 0.004], [x, y + 0.02, z]], 0.0055, 5, { smooth: 4 }); k.use(F.brass); k.at(x, y - 0.012, z + 0.004, 0.3, () => k.lathe([[0, -0.02], [0.022, -0.02], [0.025, -0.013], [0.025, 0.013], [0.022, 0.02], [0, 0.02]], 14), PI / 2); k.rbox(x + 0.034, y + 0.006, z + 0.006, 0.055, 0.017, 0.026, 0.004, true);
    });
    if (S.boots) for (const s of ['L', 'R']) this._hang('boot' + s, 'foot_' + s, (k) => { const y = -M.ankleH * 0.9, L = M.footLen; k.use(F.brass); k.at(0, y + 0.004, -L * 0.13, 0, () => k.lathe([[0.039, 0], [0.042, 0.006], [0.042, 0.022], [0.038, 0.028]], 14, { a0: PI * 0.62, a1: PI * 1.38 })); });
    if (S.bag) this._hang('gusset', 'bag', (k) => { k.use(tint(F.cloth, '#f0694c', { r: 0.85 })); this._bagAt(k, () => { for (const q of [-1, 1]) k.rbox(q * 0.112, -0.012, 0, 0.026, 0.135, 0.07, 0.01); k.rbox(0, -0.082, 0, 0.215, 0.022, 0.07, 0.009); k.use(tint(F.paint, '#ffd9a0')); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) k.box(q * 0.101, -0.06 + i * 0.02, 0.036, 0.013, 0.004, 0.003, 'f'); }); });
  }
  /** In the frame of the satchel on her left hip. */
  _bagAt(k, fn) { const m = this._bagM ||= this._findBag(); k.at(m[0], m[1], m[2], m[3], fn); }
  /** Where the satchel hangs from its bone: the middle of everything that bone carries. */
  _findBag() {
    const c = this.G.player.body.char, box = new THREE.Box3(), p = new THREE.Vector3(); let m = null;
    c.group.traverse((o) => { if (!o.isSkinnedMesh || m) return; const b = o.skeleton.bones.findIndex((x) => x.name === 'bag'), S = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, P = o.geometry.attributes.position; if (b < 0 || !S) return; let n = 0; for (let i = 0; i < S.count; i++) if (S.getX(i) === b && W.getX(i) > 0.9) { p.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[b]); box.expandByPoint(p); n++; } if (n > 40) m = box.getCenter(new THREE.Vector3()); });
    return m ? [m.x, m.y - 0.012, m.z, 2.0] : [0.14, -0.1, 0, 2.0];
  }

  /** The big thing on her back, or a middling one: what's in the bag that wouldn't fit in a bag. */
  pack() {
    const j = this.J.carrying().filter((x) => x.size >= 2 && x.state === 'carrying').sort((a, b) => b.size - a.size)[0], id = j ? (j.size >= 4 ? 'heavy' : j.glass ? 'glass' : j.hot ? 'hot' : 'parcel') : null; if (id === this._pack) return; this._pack = id;
    for (const k of ['p:heavy', 'p:glass', 'p:hot', 'p:parcel']) if (this.worn[k]) this.worn[k].visible = false; if (!id) return;
    const M = this.G.player.body.char.M, z = -(M.chestD * 1.0 + 0.02);
    this._hang('p:' + id, 'chest', (k) => {
      const box = { heavy: [0.36, 0.34, 0.24, '#a57a48'], glass: [0.24, 0.27, 0.2, '#d8c08a'], hot: [0.26, 0.17, 0.22, '#7f9a8d'], parcel: [0.27, 0.2, 0.15, '#b98f56'] }[id], [w, h, d, c] = box, y = -0.02;
      k.at(0, y, z - d / 2, 0, () => {
        k.use(tint(id === 'heavy' ? F.wood : F.cloth, c, { r: 0.85 })); if (id === 'hot') { k.lathe([[0.0, -h / 2], [0.1, -h / 2], [0.125, -h * 0.2], [0.12, h * 0.3], [0.13, h * 0.34], [0.03, h * 0.52], [0, h * 0.54]], 16); k.use(F.cloth, '#a8321f'); k.tube([[-0.12, 0.02, 0.06], [0, -0.03, 0.14], [0.12, 0.02, 0.06]], 0.022, 7, { smooth: 3 }); } else k.rbox(0, 0, 0, w, h, d, 0.014, true);
        if (id === 'heavy') { k.use(tint(F.wood, '#6d4a24')); for (const s of [-1, 1]) { k.rbox(s * (w / 2 - 0.02), 0, -d / 2, 0.045, h + 0.01, 0.014, 0.004, true); k.rbox(0, s * (h / 2 - 0.02), -d / 2, w, 0.04, 0.012, 0.004, true); } }
        else if (id !== 'hot') { k.use(tint(F.cloth, '#6d4a24')); k.box(0.03, 0, 0, 0.01, h + 0.006, d + 0.006); k.box(0, 0.01, 0, w + 0.006, 0.01, d + 0.006); if (id === 'glass') { k.use(tint(F.paint, '#a8321f')); k.box(-0.05, -0.04, -d / 2 - 0.002, 0.09, 0.04, 0.003, 'k'); } }
      });
      k.use(tint(F.cloth, '#5a3a1e', { r: 0.7 })); for (const s of [-1, 1]) k.tube([[s * 0.085, y + h * 0.4, z - 0.01], [s * 0.1, y + 0.2, z * 0.2], [s * 0.095, y + 0.12, M.chestD * 1.02], [s * 0.115, y - 0.06, M.chestD * 0.8], [s * 0.13, y - h * 0.4, z * 0.4]], 0.0095, 5, { smooth: 4 });
    });
  }
  /** A letter goes the last yard by itself. */
  post(to, n = 1) {
    const P = this.G.player; P.body.char.bone('hand_R').getWorldPosition(v);
    for (let i = 0; i < Math.min(3, n); i++) { const m = this.letter.clone(); m.position.copy(v); this.group.add(m); this.fly.push({ m, a: v.clone(), b: to.clone(), t: -i * 0.09 }); }
  }
  update(dt) {
    this.pack(); this.far.visible = this.G.player.pos.x < -36 && this.G.player.pos.x > -400;
    for (const f of this.fly) { f.t += dt / 0.26; const t = Math.max(0, Math.min(1, f.t)), m = f.m; m.visible = f.t > 0; m.position.lerpVectors(f.a, f.b, t); m.position.y += Math.sin(t * PI) * 0.12; m.rotation.set(0.6 * (1 - t), Math.atan2(f.b.x - f.a.x, f.b.z - f.a.z) + PI, (1 - t) * 1.4); m.scale.setScalar(t > 0.85 ? Math.max(0.1, (1 - t) / 0.15) : 1); m.updateMatrix(); if (f.t >= 1) this.group.remove(m); }
    if (this.fly.length) this.fly = this.fly.filter((f) => f.t < 1);
  }
}
