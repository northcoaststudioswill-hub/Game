// The Drafts: what the Makers sketched and never finished. They live past the last line, where nothing
// was ever written, and they hunger to be finished by erasing what is. This is their manager: where they
// sleep, the leash that the last line puts on them, the damage they do, and what happens when he is
// undone (he is rebuilt where he last stood on written ground, as the Bright Door always rebuilds him).
//
// Scrawl (scrawl.js) is one drawn figure; this file is the rules around them. Everything here is plain
// numbers, so more kinds of Draft can be added beside the Scrawl later.

import * as THREE from 'three';
import { Scrawl } from './scrawl.js';

const V = THREE.Vector3;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where the last line runs: the same wandering rule as the ground shader's (x → z). */
export const lineZ = (x) => -41.6 + Math.sin(x * 0.21) * 0.22;
const LEASH = 0.55;                     // how far past the line a Draft will come, at most

// where they sleep: [x, z]
const SLEEPERS = [[-1.5, -46.5], [6.5, -49.5], [-9.5, -52.5], [13, -45.5], [2.5, -56.5]];

export class Drafts {
  /**
   * @param app  the game (controller, player, hud, sound, post, cam, rings, world, sunDir)
   */
  constructor(app) {
    this.app = app; this.world = app.world; this.sunDir = app.sunDir;
    this.group = new THREE.Group(); this.group.name = 'drafts';
    this.list = SLEEPERS.map(([x, z], i) => new Scrawl(this, x, z, i));
    for (const s of this.list) this.group.add(s.group);
    this.kb = new V(); this.sinceHurt = 99; this.goneT = new Map();
    this.written = new V(); this.hasWritten = false;       // the last place he stood on written ground
    this.first = false; this.woken = false; this.felled = 0;
    this.time = 0;
    this._p = new V();
  }

  /** What the ray and the melee test: only Drafts that are standing. */
  get targets() { return this.list.filter((s) => s.alive); }

  // ---- the leash: the last line
  leashNear(pos) { return smooth(lineZ(pos.x) - 3.2, lineZ(pos.x) - LEASH, pos.z); }
  leashApply(pos) { const m = lineZ(pos.x) - LEASH; if (pos.z > m) pos.z = m; }
  leashClamp(pp) { const m = lineZ(pp.x) - LEASH; return { x: pp.x, z: Math.min(pp.z, m) }; }
  /** True when he is out of reach of the nearest ground a Draft may stand on. */
  leashBlocked(pos, pp) {
    const m = lineZ(pos.x) - LEASH;
    return pp.z > m && Math.hypot(pp.x - pos.x, pp.z - Math.min(pos.z, m)) > 2.0 && pp.z - m > 1.7;
  }
  /** At most two of them go for him at once; the rest circle. */
  attackSlot(s) { let n = 0; for (const o of this.list) if (o !== s && (o.mode === 'windup' || o.mode === 'strike')) n++; return n < 2; }
  canWake(s, d) {
    const pp = this.app.controller.pos;
    return d < 13 && pp.z < lineZ(pp.x) + 7;
  }
  separate(s) {
    for (const o of this.list) {
      if (o === s || !(o.alive || o.mode === 'draw')) continue;
      const dx = s.pos.x - o.pos.x, dz = s.pos.z - o.pos.z, d = Math.hypot(dx, dz);
      if (d < 1.25 && d > 1e-4) { const k = (1.25 - d) * 0.5; s.pos.x += dx / d * k; s.pos.z += dz / d * k; }
    }
  }

  // ---- events from the Scrawls
  onWake(s) {
    this.app.sound.scratch(s.pos, 1);
    if (!this.woken) {
      this.woken = true;
      this.app.hud.toast('Unfinished', '<i>Lines in the bare ground draw themselves up into something with an eye. It has not been written. It is hungry to be.</i><br><small>Strike it, or fire the ray (two shots). It will not cross the last line.</small>', 9);
    }
  }
  onWindup(s) { this.app.sound.scratch(s.pos, 2); }
  onLunge(s) { this.app.sound.whoosh(s.pos, 0.8); }
  onHit(s, point, isRay) {
    const A = this.app;
    this.kbEnemy = s;
    A.sound.ink(point, isRay);
    if (A.post) A.post.pulse('erase', isRay ? 0.35 : 0.2);
  }
  onShatter(s) {
    const A = this.app;
    A.sound.unmake(s.pos);
    A.cam.shake = Math.max(A.cam.shake, 0.045);
    this.felled++;
    if (A.post) A.post.pulse('erase', 0.5);
    if (this.felled === 1) {
      A.hud.toast('Come apart', '<i>It goes to hatch-dust and the ground takes it. Whatever drew it is long gone; the drawing is still not done.</i>', 7);
      if (A.encounters && A.encounters.heardDraft) A.encounters.heardDraft();
    }
    this.goneT.set(s, 0);
  }

  hurtPlayer(s, amount) {
    const A = this.app, c = A.controller;
    if (c.invulnerable) { A.sound.whoosh(c.pos, 0.5); return; }
    A.player.damage(amount, 'scrawl');
    this.sinceHurt = 0;
    const dx = c.pos.x - s.pos.x, dz = c.pos.z - s.pos.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * 6, 0, dz / d * 6);
    A.sound.smudge(c.pos);
    A.cam.shake = Math.max(A.cam.shake, 0.07); A.hitStop = Math.max(A.hitStop || 0, 0.06);
    A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('erase', 0.75);
  }

  /** Undone: he is rebuilt where he last stood on written ground, and the Drafts lose interest. */
  collapse() {
    const A = this.app, c = A.controller;
    const p = this.hasWritten ? this.written : A.safe;
    A.phase.reset(A.character, c);
    c.teleport(p.x, p.y + 0.15, p.z, c.yaw); A.cam.snapTo(c, A.cam.yaw);
    A.player.heal(A.player.health.max);
    this.sinceHurt = 0; this.kb.set(0, 0, 0);
    for (const s of this.list) if (s.alive || s.mode === 'draw') s.enter('unsketch');
    if (A.post) A.post.pulse('memory', 1);
    A.hud.toast('Rebuilt', '<i>You come apart, and the Bright Door’s lines draw you again where you last stood on written ground.</i>', 6);
  }

  update(dt, time) {
    const A = this.app, c = A.controller;
    this.time = time;
    // where he last stood on written ground
    if (c.grounded && c.state === 'ground' && c.pos.z > lineZ(c.pos.x) + 0.6) { this.written.copy(c.pos); this.hasWritten = true; }
    // a blow: he is pushed back
    if (this.kb.lengthSq() > 0.01) {
      const p = this._p.copy(c.pos); p.x += this.kb.x * dt; p.z += this.kb.z * dt;
      A.world.collision.resolve(p, 0.33, 1.72, 0.2); c.pos.x = p.x; c.pos.z = p.z;
      this.kb.multiplyScalar(Math.exp(-dt * 7));
    }
    // he mends slowly when left alone
    this.sinceHurt += dt;
    const P = A.player.health;
    if (this.sinceHurt > 5 && P.current < P.max && P.current > 0) A.player.heal(Math.min(P.max - P.current, dt * 5));
    for (const s of this.list) {
      if (s.mode === 'gone') {
        const t = (this.goneT.get(s) || 0) + dt; this.goneT.set(s, t);
        if (t > 75 && Math.hypot(c.pos.x - s.home.x, c.pos.z - s.home.z) > 28) { s.revive(); this.goneT.delete(s); }
      }
      s.update(dt, c, time, A.camera);
    }
  }

  dispose() { for (const s of this.list) s.dispose(); }
}
