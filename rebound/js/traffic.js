// TRAFFIC: the Rivet Bros. scrap van. It trundles up and down Rust Avenue and along Rivet Road to Gutter
// Street, turns round at each end, and comes back. It's solid (and its roof carries you), and from behind,
// on the board, the grab button grabs the bumper: a SKITCH. Kip is towed with a balance needle to keep
// centred; let go (grab again or jump) to slingshot off at the van's speed plus a kick.
import * as THREE from 'three';
import { toon } from './materials.js';
import * as TX from './textures.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROUTE = [V3(-109, 0, -54), V3(-109, 0, 39), V3(-30, 0, 39)];
const SPEED = 7.5, HX = 1.1, HZ = 2.6, TURN_T = 2.2;

export class Traffic {
  constructor(g) {
    this.g = g;
    // route as segments with lengths
    this.segs = []; this.len = 0;
    for (let i = 0; i < ROUTE.length - 1; i++) { const a = ROUTE[i], b = ROUTE[i + 1], l = a.distanceTo(b); this.segs.push({ a, b, l, s0: this.len }); this.len += l; }
    this.s = 20; this.dir = 1; this.turnT = 0; this.speed = SPEED;
    this.pos = V3(); this.yaw = 0; this.vel = V3(); this.fwd = V3();
    // the van
    const grp = this.group = new THREE.Group(); g.scene.add(grp);
    const paint = toon(0x3f7f6f), cream = toon(0xe8d8b0), dark = toon(0x1d1a22), glass = toon(0x1e2a3a), chrome = toon(0xcfd4da), rust = toon(0xb5652e);
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; grp.add(o); return o; };
    box(2.2, 1.9, 3.6, paint, 0, 1.35, -0.7);          // cargo box
    box(2.1, 1.3, 1.5, paint, 0, 1.05, 1.85);          // cab
    box(2.12, 0.55, 1.2, glass, 0, 1.45, 1.95);        // cab windows
    box(1.9, 0.5, 0.06, glass, 0, 1.4, 2.61);          // windscreen
    box(2.24, 0.14, 4.9, cream, 0, 0.62, 0.05);        // cream stripe at the sill
    box(2.3, 0.18, 0.25, chrome, 0, 0.42, 2.62);       // front bumper
    box(2.3, 0.2, 0.3, chrome, 0, 0.42, -2.62);        // rear bumper: grab here
    box(1.7, 0.08, 0.8, rust, 0.2, 2.32, -0.6);        // rusty patch on the roof
    for (const sx of [-0.8, 0.8]) { box(0.3, 0.16, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3030).multiplyScalar(1.7) }), sx, 0.9, -2.53); box(0.32, 0.18, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b0).multiplyScalar(2.4) }), sx, 0.82, 2.62); }
    this.wheels = [];
    for (const [x, z] of [[-1, 1.7], [1, 1.7], [-1, -1.6], [1, -1.6]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); grp.add(w); this.wheels.push(w);
    }
    // the sign on each side and on the back doors
    for (const [x, yaw] of [[1.11, Math.PI / 2], [-1.11, -Math.PI / 2]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: TX.signTexture('RIVET BROS. SCRAP & SALVAGE', '#e8d8b0', '#2a2530', 512, 128) }));
      m.position.set(x, 1.55, -0.7); m.rotation.y = yaw; grp.add(m);
    }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.55), new THREE.MeshLambertMaterial({ map: TX.signTexture('HOW\'S MY DRIVING?', '#2a2530', '#ffd23f', 512, 150) }));
    back.position.set(0, 1.75, -2.51); back.rotation.y = Math.PI; grp.add(back);
    // collider: solid, and it carries anything standing on its roof
    this.col = g.world.add({ type: 'box', x: 0, z: 0, y0: 0, y1: 2.3, hx: HX, hz: HZ, yaw: 0, tags: { van: true } });
    this.col.vel = V3();
    this.place(0);
  }
  pointAt(s, out) {
    s = Math.max(0, Math.min(this.len, s));
    for (const sg of this.segs) if (s <= sg.s0 + sg.l + 1e-6) { const t = (s - sg.s0) / sg.l; out.copy(sg.a).lerp(sg.b, t); return sg; }
    const sg = this.segs[this.segs.length - 1]; out.copy(sg.b); return sg;
  }
  place(dt) {
    const sg = this.pointAt(this.s, this.pos);
    const d = sg.b.clone().sub(sg.a).normalize().multiplyScalar(this.dir);
    let want = Math.atan2(d.x, d.z);
    // round the corner smoothly: blend toward the next segment's heading in the last 5 m
    const i = this.segs.indexOf(sg), toEnd = this.dir > 0 ? sg.s0 + sg.l - this.s : this.s - sg.s0;
    const nx = this.segs[i + this.dir];
    if (nx && toEnd < 5) { const d2 = nx.b.clone().sub(nx.a).normalize().multiplyScalar(this.dir); const w2 = Math.atan2(d2.x, d2.z); let df = w2 - want; df = Math.atan2(Math.sin(df), Math.cos(df)); want += df * (1 - toEnd / 5) * 0.5; }
    if (this.turnT > 0) want = this.turnFrom + (this.turnTo - this.turnFrom) * (1 - this.turnT / TURN_T);
    this.yaw = want;
    this.fwd.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.group.position.copy(this.pos); this.group.rotation.y = this.yaw;
    this.col.x = this.pos.x; this.col.z = this.pos.z; this.col.setYaw(this.yaw);
    this.col.vel.copy(this.vel);
  }
  update(dt) {
    dt = Math.min(dt, 0.05);
    const prev = this.pos.clone();
    if (this.turnT > 0) {
      // three-point turn at the end of the route: swing round on the spot
      this.turnT -= dt; this.vel.set(0, 0, 0);
      if (this.turnT <= 0) { this.turnT = 0; }
    } else {
      // slow for a skater standing in the road ahead
      const P = this.g.player, ahead = P.pos.clone().sub(this.pos); const fwdD = ahead.dot(this.fwd), side = Math.abs(ahead.x * this.fwd.z - ahead.z * this.fwd.x);
      const blocked = fwdD > 0 && fwdD < 8 && side < 1.6 && Math.abs(P.pos.y - this.pos.y) < 2 && P.state !== 'skitch';
      this.speed += ((blocked ? 0 : SPEED) - this.speed) * Math.min(1, dt * (blocked ? 4 : 0.8));
      if (blocked && !this._honked && fwdD < 6) { this._honked = true; this.g.audio?.tone?.(330, 330, 0.25, 'square', 0.06); this.g.audio?.tone?.(262, 262, 0.25, 'square', 0.05, 0.02); }
      if (!blocked) this._honked = false;
      this.s += this.dir * this.speed * dt;
      if (this.s >= this.len || this.s <= 0) {
        this.s = Math.max(0, Math.min(this.len, this.s)); this.turnFrom = this.yaw; this.turnTo = this.yaw + Math.PI; this.turnT = TURN_T; this.dir *= -1;
      }
    }
    this.place(dt);
    if (dt > 0) this.vel.copy(this.pos).sub(prev).divideScalar(dt);
    this.col.vel.copy(this.vel);
    for (const w of this.wheels) w.rotation.x += this.speed * dt / 0.42 * (this.turnT > 0 ? 0 : 1);
    // the skitch prompt: on the board, on the ground, just behind the rear bumper
    const P = this.g.player;
    if (P.mode === 'board' && P.state === 'ground' && this.turnT <= 0) {
      const rel = P.pos.clone().sub(this.pos), back = -rel.dot(this.fwd), side = rel.x * this.fwd.z - rel.z * this.fwd.x;
      if (back > HZ && back < HZ + 3.2 && Math.abs(side) < 1.3) this.g.prompt(true, 'Skitch the van', () => P.startSkitch(this));
    }
  }
  // where a skitcher holds on: just behind the rear bumper, shifted sideways by the balance
  hold(off, out) { const sx = this.fwd.z, sz = -this.fwd.x; return out.set(this.pos.x - this.fwd.x * (HZ + 0.65) + sx * off, 0, this.pos.z - this.fwd.z * (HZ + 0.65) + sz * off); }
}
