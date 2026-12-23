// Writing: the verb that answers the Drafts. He is made of line, and on ground nobody finished writing he
// can lay line of his own.
//
// How it plays (prototype, milestone 1):
//  - Write (T · d-pad down · the Write button) raises the writing hand. A pale guide line runs from his feet
//    the way the camera looks; look up and it rises (a ramp), look level and it runs flat (a bridge).
//    It stops where it would run into the ground, and at what his light can pay for.
//  - Strike lays it. The line draws itself out and, once drawn, can be walked on: two rails and the
//    ruled rungs between them, like a surveyor's ladder.
//  - A line drawn through a Draft binds it: the Draft is drawn in, held still and half-inked for a few
//    seconds, and blows land harder.
//  - Writing costs light (the glow in his chest). It comes back slowly by itself, quickly near the
//    Ouren's hearths and near any of them (they like the light, and give it back).
//  - Written land does not keep his writing long; blank ground past the Mouth keeps it for a minute.
//    At most three lines stand at once; a fourth unwrites the oldest.
//
// Learned past the Mouth (the 'line' memory), or at once in the sandbox.

import * as THREE from 'three';
import { Lines, inkMaterial } from './lightLines.js';
import { BoxShape } from '../physics/colliders.js';
import { HOLLOW, CAMP } from '../hollowfolk/hollow.js';

const MAX_LEN = 7.5, MIN_LEN = 1.2, COST = 0.085;          // light per metre (a full charge is about 11.7 m)
const HALF_W = 0.34;                                       // half the walking width
const RAILS = 12, TICKS = 16;
const KEEP_WRITTEN = 25, KEEP_BLANK = 60, FADE = 2.5, GROW = 13;   // seconds, seconds, seconds, metres per second
const MAX_LINES = 3;
const LIFT = 0.1;                                          // drawn a little above the ground (the sand mesh ripples above the collision ground)
export const BLANK_Z = -37;                                // north of here (past the Mouth) is ground nobody finished

const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** One line's geometry: two rails and the rungs between, drawn with light lines. */
class Stroke {
  constructor(mat, ghost) {
    this.L = new Lines([RAILS, RAILS, ...Array(TICKS).fill(2)]);
    this.mesh = new THREE.Mesh(this.L.geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
    this.ghost = ghost; this.seed = Math.random() * 100;
  }
  /** Draws from o along d (unit, with rise) for `len` metres, of which `shown` is drawn; alpha a. */
  draw(o, d, len, shown, a, warm) {
    const L = this.L, sx = -d.z, sz = d.x, sl = Math.hypot(sx, sz) || 1, px = sx / sl * HALF_W, pz = sz / sl * HALF_W;
    const w = this.ghost ? 0.09 : 0.13, s = this.seed;
    for (let r = 0; r < 2; r++) {
      const side = r ? 1 : -1;
      for (let j = 0; j < RAILS; j++) {
        const t = j / (RAILS - 1) * shown, wob = this.ghost ? 0 : (hash(s + j * 3.1 + r * 17) - 0.5) * 0.03;
        L.set(r, j, o.x + d.x * t + px * side + wob, o.y + d.y * t + LIFT, o.z + d.z * t + pz * side + wob, d.x, d.y, d.z, w, shown > 0.01 ? a : 0, warm);
      }
    }
    for (let k = 0; k < TICKS; k++) {
      const t = (k + 0.5) / TICKS * len, on = t <= shown ? a * 0.8 : 0;
      const j = (hash(s + k * 7.7) - 0.5) * 0.06;
      for (let e = 0; e < 2; e++) {
        const side = e ? 1.12 : -1.12;
        L.set(2 + k, e, o.x + d.x * (t + j) + px * side, o.y + d.y * (t + j) + LIFT, o.z + d.z * (t + j) + pz * side, -pz, 0, px, w * 0.8, on, warm);
      }
    }
    L.commit();
  }
  dispose() { this.L.geo.dispose(); this.mesh.removeFromParent(); }
}

export class Writing {
  /** app: the game (world, controller, cam, camera, drafts, village, sound, character, player, hud) */
  constructor(app, parent) {
    this.app = app; this.parent = parent;
    this.mat = inkMaterial('#ffd27a', '#3a2212', 1.7);
    this.ghostMat = inkMaterial('#d8ecff', '#1d2a3a', 1.3);
    this.ghost = new Stroke(this.ghostMat, true); this.ghost.mesh.visible = false; parent.add(this.ghost.mesh);
    this.lines = [];
    this.light = 1; this.aiming = false; this.plan = { o: new THREE.Vector3(), d: new THREE.Vector3(), len: 0, ok: false };
    this._mid = new THREE.Vector3();
    this.bound = 0;                                      // Drafts bound (for the journal and things to try)
    this.laid = 0;
    this._f = new THREE.Vector3();
  }

  get max() { return this.app.keeps ? this.app.keeps.lines : MAX_LINES; }
  get learned() { const P = this.app.player; return !!(this.app.sandbox || (P && P.progress.flags.line)); }

  /** Write pressed: raise or lower the writing hand. */
  toggle() {
    if (!this.learned) return false;
    this.aiming = !this.aiming;
    this.app.sound.armUp(this.app.controller.pos, this.aiming);
    if (this.aiming) this.app.character.surge && this.app.character.surge(3, 1.0, 1.0);
    return true;
  }
  cancel() { this.aiming = false; this.ghost.mesh.visible = false; }

  /** Where the line would go now. */
  _plan() {
    const A = this.app, c = A.controller, W = A.world.collision, p = this.plan;
    const f = A.camera.getWorldDirection(this._f); f.y = 0;
    if (f.lengthSq() < 1e-6) f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    f.normalize();
    // look up: it rises; look level or down: it runs flat (never steeper than a stair)
    // (a band around the usual camera pitch stays level, so bridges are easy to aim)
    let rise = THREE.MathUtils.clamp((0.1 - A.cam.pitch) * 1.1, 0, 0.62);
    p.o.set(c.pos.x + f.x * 0.45, c.pos.y + 0.02, c.pos.z + f.z * 0.45);
    const afford = this.light / COST;
    let len = Math.min(MAX_LEN, afford);
    // ground that rises ahead tips the line up to clear it (as far as a stair's pitch)
    for (let t = 0.8; t <= len; t += 0.25) {
      const gy = W.groundHeight(p.o.x + f.x * t, p.o.z + f.z * t, p.o.y + 6);
      const need = Math.atan2(gy - p.o.y + 0.06, t);
      if (need > rise && need <= 0.62) rise = need;
    }
    p.d.set(f.x * Math.cos(rise), Math.sin(rise), f.z * Math.cos(rise));
    // stop where it would still run into the ground (a little way in, so it meets it)
    for (let t = 0.6; t <= len; t += 0.2) {
      const x = p.o.x + p.d.x * t, y = p.o.y + p.d.y * t, z = p.o.z + p.d.z * t;
      if (W.groundHeight(x, z, y + 3) > y + 0.12) { len = Math.min(len, t + 0.25); break; }
    }
    p.len = len; p.ok = len >= MIN_LEN && c.state !== 'climb';
    p.short = afford < MIN_LEN;
    return p;
  }

  /** Strike while aiming: lay the line. */
  lay() {
    const p = this._plan();
    if (!p.ok) { this.app.hud.toast(p.short ? 'Not enough light' : 'No room', p.short ? 'Rest by a hearth, or near one of them, and it comes back.' : 'There is no room to write there.', 3); return false; }
    const A = this.app;
    this.light = Math.max(0, this.light - p.len * COST);
    if (this.lines.length >= this.max) this._unwrite(this.lines[0]);
    const s = new Stroke(this.mat, false); this.parent.add(s.mesh);
    const blank = p.o.z < BLANK_Z;
    const L = { s, o: p.o.clone(), d: p.d.clone(), len: p.len, shown: 0, t: 0, keep: (blank ? KEEP_BLANK : KEEP_WRITTEN) * (A.keeps ? A.keeps.keepFor : 1), shape: null, blank, hit: new Set() };
    this.lines.push(L); this.laid++;
    if (A.village && A.village.sawLine) A.village.sawLine(this._mid.copy(p.o).addScaledVector(p.d, p.len / 2), blank);
    A.sound.scratch(p.o, 3); A.sound.whoosh(p.o, 0.5, true);
    if (A.character.surge) A.character.surge(0, 1.6, 1.2);
    if (A.post) A.post.pulse('memory', 0.35);
    this.cancel();
    return true;
  }

  /** A short line in the air at chest height, for showing someone (no footing, and it binds nothing). */
  flourish() {
    const A = this.app, c = A.controller, f = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    const o = new THREE.Vector3(c.pos.x + f.x * 0.5 - f.z * 0.5, c.pos.y + 1.25, c.pos.z + f.z * 0.5 + f.x * 0.5);
    const d = new THREE.Vector3(f.z, 0.18, -f.x).normalize();
    if (this.lines.length >= this.max) this._unwrite(this.lines[0]);
    const s = new Stroke(this.mat, false); this.parent.add(s.mesh);
    this.lines.push({ s, o, d, len: 1.0, shown: 0, t: 0, keep: 4 + FADE, shape: null, blank: false, air: true, hit: new Set() });
    A.sound.scratch(o, 1.5);
    if (A.character.surge) A.character.surge(3, 1.2, 1);
  }

  _collider(L) {
    const end = L.len, hz = end * Math.hypot(L.d.x, L.d.z) / 2;
    const cx = L.o.x + L.d.x * end / 2, cz = L.o.z + L.d.z * end / 2, yaw = Math.atan2(L.d.x, L.d.z);
    const y1 = L.o.y, y2 = L.o.y + L.d.y * end;
    return new BoxShape({ x: cx, z: cz, hx: HALF_W + 0.06, hz, yaw, y0: Math.min(y1, y2) - 0.3, y1, yEnd: y2, solid: false, climbable: false, blocksCamera: false, tag: 'written' });
  }

  _unwrite(L) {
    const W = this.app.world.collision;
    if (L.shape) { const i = W.shapes.indexOf(L.shape); if (i >= 0) W.shapes.splice(i, 1); L.shape = null; }
    L.s.dispose();
    const i = this.lines.indexOf(L); if (i >= 0) this.lines.splice(i, 1);
  }

  /** Binds any Draft the drawn part of the line passes through. */
  _bind(L) {
    const D = this.app.drafts; if (!D) return;
    for (const s of (D.all || D.list)) {
      if (!s.alive || L.hit.has(s)) continue;
      const vx = s.pos.x - L.o.x, vz = s.pos.z - L.o.z, hl = Math.hypot(L.d.x, L.d.z) || 1;
      const along = (vx * L.d.x + vz * L.d.z) / hl;
      if (along < 0 || along > L.shown * hl) continue;
      const off = Math.abs(vx * L.d.z - vz * L.d.x) / hl;
      const y = L.o.y + L.d.y * (along / hl);
      const sc = s.plan ? s.plan.scale || 1 : 1;
      if (off < 0.95 + (s.bodyR || 0) && y > s.pos.y - 0.6 && y < s.pos.y + 2.2 * sc) {
        L.hit.add(s);
        // after the song, a second line through one already held finishes it
        if (s.mode === 'bound' && this.app.player.progress.flags.finale) { D.finish(s); continue; }
        s.boundFor = s.bodyR ? 3 : 5.5; s.enter('bound'); s.vel.set(0, 0, 0); s.flash = 1;
        this.bound++;
        this.app.sound.ink(s.pos, false);
        D.note && D.note('bound');
      }
    }
  }

  /** Where light comes back quickly: the hearths, and near any of the Ouren. */
  _rest(pos) {
    const near = (x, z, r) => Math.hypot(pos.x - x, pos.z - z) < r;
    if (near(CAMP.hearth.x, CAMP.hearth.z, 6) || near(HOLLOW.gather.x, HOLLOW.gather.z, 6)) return true;
    const V = this.app.village;
    if (V) for (const p of V.people) if (p.rig && near(p.pos.x, p.pos.z, 4)) return true;
    return false;
  }

  update(dt) {
    const A = this.app, c = A.controller;
    this.light = Math.min(1, this.light + dt * (this._rest(c.pos) ? 0.22 : 0.035) * (A.keeps ? A.keeps.lightBack : 1));
    if (this.aiming && (A.phase && A.phase.active || c.state === 'wave' || !this.learned)) this.cancel();
    // the guide
    if (this.aiming) {
      const p = this._plan();
      this.ghost.mesh.visible = true;
      const pulse = 0.62 + 0.2 * Math.sin(A.time * 6);
      this.ghost.draw(p.o, p.d, Math.max(p.len, 0.4), Math.max(p.len, 0.4), p.ok ? pulse : 0.3, 0);
    } else this.ghost.mesh.visible = false;
    // the lines
    for (const L of [...this.lines]) {
      L.t += dt;
      if (L.shown < L.len) {
        L.shown = Math.min(L.len, L.shown + GROW * dt);
        if (Math.floor(L.t * 9) !== Math.floor((L.t - dt) * 9)) A.sound.scratch(L.o, 1);
        if (L.shown >= L.len && !L.shape && !L.air) { L.shape = this._collider(L); A.world.collision.add(L.shape); }
      }
      if (!L.air) this._bind(L);
      const left = L.keep - L.t;
      let a = 0.95;
      if (left < FADE) a *= Math.max(0, left / FADE) * (0.6 + 0.4 * Math.sin(L.t * 30));   // it flickers before it goes
      L.s.draw(L.o, L.d, L.len, L.shown, a, 0.9);
      if (left <= 0) { A.sound.fade && A.sound.fade(L.o); this._unwrite(L); }
    }
  }

  /** Is he standing on something he wrote? */
  standingOn(pos) {
    for (const L of this.lines) if (L.shape && L.shape.sd(pos.x, pos.z) < 0 && Math.abs(L.shape.top(pos.x, pos.z) - pos.y) < 0.1) return true;
    return false;
  }

  clear() { for (const L of [...this.lines]) this._unwrite(L); this.cancel(); }
}
