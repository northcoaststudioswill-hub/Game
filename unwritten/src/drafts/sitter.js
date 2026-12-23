// The Sitter: the Makers' life drawing on the model's stand, at the east end of the Margin.
//
// Ochre drew Gault standing on the stand, twice the size of life, "so whoever comes next will know
// how a person stands" (the echo, once it is undone). Gault left; the drawing did not. It is still
// holding the pose: weight on one leg, the worked hand on its hip, head turned out over the blank.
//
// How it fights (the slice's one large Draft, built to use everything he has):
//  - It wakes when he comes up close (or strikes it), straightens off the stand and takes his measure.
//  - THE SWEEP: the worked arm drawn back over its head, then a long swipe across the front. It flickers
//    at the tell like the others, so a strike at that moment turns it (the parry) and it reels.
//  - THE STAMP: the knee comes up high (slowly: it is the warning) and the foot comes down, and the
//    ground breaks round it. Jump, or dodge as it lands. Afterwards it is down on one knee, open, and
//    blows land harder.
//  - It is too big to be knocked about by a single blow: only the heavy, the plunge, every fifth blow,
//    a parry or a blow while it is redrawing makes it reel.
//  - REDRAWING: once, past half torn, it rubs itself out and draws itself again, mending. A blow stops
//    it. A line written through it holds it, like any Draft.
//  - If he goes, it goes back to the stand, mends, and takes up the pose again.

import { Scrawl } from './scrawl.js';
import { clamp, lerp, ease } from './draft.js';
import { SITTER } from './anatomy.js';
import { STAMP, BROKEN } from './clips.js';
import { STAND } from './study.js';

export { STAND };

export class Sitter extends Scrawl {
  constructor(drafts, id) {
    super(drafts, STAND.x, STAND.z, id, SITTER);
    this.mode = 'pose'; this.erase = 0;
    this.yaw = this.visYaw = this.faceYaw = STAND.yaw;
    this.hits = 0; this.redrawn = false; this.stampCd = 2.5; this.sweeps = 0;
    this.corrCd = 1e9;                       // it does not correct itself: it was drawn from life
  }
  /** How far its body reaches out from where it stands (a blow, a lunge and a push all allow for it). */
  get bodyR() { return 0.5; }
  get alive() { return !['sketch', 'draw', 'unsketch', 'inked', 'shatter', 'gone', 'finished'].includes(this.mode); }

  /** Drawn again on the stand, mended, in the pose. */
  reset() { this.pos.set(STAND.x, this.pos.y, STAND.z); this.vel.set(0, 0, 0); this.hp = this.maxHp; this.hits = 0; this.redrawn = false; this.mend(); this.enter('pose'); this.erase = 0; this.ink = 0; this.yaw = STAND.yaw; this.group.visible = true; }
  revive() { this.reset(); }

  common(dt, d) {
    if (this.mode === 'pose') {
      this.erase = 0; this.ink = 0; this.vel.set(0, 0, 0);
      this.faceYaw = STAND.yaw; this.turn(dt, 2);
      if (d < 8.5 && this.drafts.time > (this.drafts.calmUntil || 0)) { this.enter('rise'); this.drafts.onSitterWake(this); }
      return this.blank({ sit: 1, phase: this.walkPhase });
    }
    return super.common(dt, d);
  }

  think(dt, player, d) {
    const D = this.drafts, P = this.blank();
    let moving = 0;
    const sd = Math.hypot(this.pos.x - STAND.x, this.pos.z - STAND.z);
    const engaged = d < 18 && Math.hypot(player.pos.x - STAND.x, player.pos.z - STAND.z) < 16;
    this.stampCd -= dt;
    let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.9, 0.9);
    switch (this.mode) {
      case 'rise': {             // straightens off the stand, turns to him, and takes his measure
        const k = clamp(this.t / 1.7, 0, 1);
        this.turn(dt, 2.5); this.vel.set(0, 0, 0);
        P.sit = 1 - ease(clamp(k / 0.5, 0, 1));
        P.measure = k > 0.4 ? ease((k - 0.4) / 0.6) : 0; P.tilt = 0.3 * P.measure;
        if (k >= 1) { this.enter('stalk'); this.cd = 0.5; }
        break;
      }
      case 'stalk': {
        this.turn(dt, 3.2);
        if (!engaged) { this.enter('return'); break; }
        if (!this.redrawn && this.hp < this.maxHp * 0.5) { this.redrawn = true; this.enter('redraw'); D.onSitterRedraw(this); break; }
        const tx = player.pos.x - this.pos.x, tz = player.pos.z - this.pos.z;
        if (d > 2.9) { const sp = d > 7 ? 2.2 : 1.5; this.vel.set(tx / d * sp, 0, tz / d * sp); moving = 1; } else this.vel.multiplyScalar(0.8);
        P.lean = 0.08;
        if (this.cd <= 0 && d < 4.2) {
          if (d < 3.4 && this.stampCd <= 0 && (this.sweeps >= 2 || Math.random() < 0.3)) { this.enter('stamp'); this.sweeps = 0; this.stampCd = 6 + Math.random() * 2; D.onTell(this); }
          else { this.enter('windup'); this.told = false; this.sweeps++; }
        }
        break;
      }
      case 'windup': {
        const W = 0.95;
        this.turn(dt, 5); this.vel.set(0, 0, 0);
        if (!this.told && this.t >= W - 0.22) { this.told = true; this.toldT = this.t; D.onTell(this); }
        this.stroke(P, 0, this.t, this.told ? 0.22 : W - 0.22);
        if (this.t >= W) { this.enter('strike'); this.strikeDir = this.yaw; D.onLunge(this); }
        break;
      }
      case 'strike': {           // a long swipe across the front: the whole arc is dangerous
        const k = clamp(this.t / 0.42, 0, 1);
        this.stroke(P, 1, this.t, 0.42);
        const sp = 3.8 * (1 - k * 0.7);
        this.vel.set(Math.sin(this.strikeDir) * sp, 0, Math.cos(this.strikeDir) * sp);
        if (!this.hurtDone && this.t > 0.1 && this.t < 0.34 && d < 3.9 && Math.abs(player.pos.y - this.pos.y) < 2.2) {
          let b = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z) - this.strikeDir; b = Math.atan2(Math.sin(b), Math.cos(b));
          if (Math.abs(b) < 1.3) { this.hurtDone = true; D.hurtPlayer(this, 18, 8); }
        }
        if (k >= 1) this.enter('recover');
        break;
      }
      case 'recover': {
        this.stroke(P, 2, this.t, 0.9); this.vel.multiplyScalar(0.8);
        if (this.t > 0.9) { this.enter('stalk'); this.cd = 0.8 + Math.random() * 0.8; }
        break;
      }
      case 'stamp': {            // the knee comes up (slowly: the warning), then the foot comes down
        const up = 0.95; this.vel.multiplyScalar(0.7); this.turn(dt, 2);
        P.clip = STAMP; P.ct = this.t;
        if (!this.hurtDone && this.t >= up + 0.08) { this.hurtDone = true; D.onStamp(this, d); }
        if (this.t > up + 0.45) this.enter('open');
        break;
      }
      case 'open': {             // thrown off balance by its own stamp: down on one knee, open
        this.vel.set(0, 0, 0);
        P.clip = BROKEN; P.ct = this.t < 1.6 ? 0.66 + 0.06 * Math.sin(this.t * 4.2) : 0.72 + 0.28 * clamp((this.t - 1.6) / 0.5, 0, 1);      // down on one knee, heaving
        if (this.t > 2.1) { this.enter('stalk'); this.cd = 0.4; }
        break;
      }
      case 'redraw': {           // rubbing itself out and drawing itself again, mending; a blow stops it
        this.vel.set(0, 0, 0);
        const k = clamp(this.t / 3.4, 0, 1);
        this.erase = 0.12 + 0.5 * Math.sin(k * Math.PI);
        this.hp = Math.min(this.maxHp * 0.85, this.hp + dt * 1.7);
        P.crouch = 0.25; P.faceDraw = 0.85; P.tilt = 0.25;
        if (k >= 1) { this.enter('stalk'); this.erase = 0; }
        break;
      }
      case 'return': {           // he has gone: back to the stand, and the pose
        this.faceYaw = Math.atan2(STAND.x - this.pos.x, STAND.z - this.pos.z); this.turn(dt, 3);
        if (sd > 0.4) { this.vel.set((STAND.x - this.pos.x) / sd * 1.5, 0, (STAND.z - this.pos.z) / sd * 1.5); moving = 1; }
        else this.reset();
        if (engaged && d < 12 && this.mode === 'return') this.enter('stalk');
        break;
      }
      default: return super.think(dt, player, d);
    }
    if (this.mode !== 'redraw') this.erase = 0;
    this.walkPhase += dt * 4.4 * (moving ? 1 : 0.25);
    P.phase = this.walkPhase; P.amp = moving;
    return P;
  }

  /** Too big to be moved by one blow: most land and tear without making it reel. */
  strike(point, dx, dz, power, ray = false) {
    const prev = this.mode, prevT = this.t, prevHurt = this.hurtDone, prevTold = this.told;
    if (prev === 'open' && this.alive) this.hp -= (ray ? 1.6 * power / 2.2 : power) * 0.4;   // down on one knee: open
    const r = super.strike(point, dx, dz, power, ray);
    if (!r) return false;
    if (this.mode === 'inked') return true;
    this.hits++;
    if (prev === 'pose') this.drafts.onSitterWake(this);
    const heavy = power >= 1.75 && !ray;              // the heavy, the plunge (hold), a riposte
    const reel = (prev === 'windup' && prevTold) || prev === 'redraw' || prev === 'pose' || prev === 'return' || heavy || this.hits % 5 === 0;
    if (!reel) { this.mode = prev; this.t = prevT; this.hurtDone = prevHurt; this.told = prevTold; this.vel.multiplyScalar(0.12); }
    else {
      this.vel.multiplyScalar(0.35); this.staggerFor = prev === 'redraw' ? 1.5 : 0.8;
      if (prev === 'redraw') { this.erase = 0; this.drafts.onSitterBroken(this); }
    }
    return true;
  }

  pose(P) {
    super.pose(P);
    const S = P.sit || 0;
    if (S > 0) {                 // the pose: weight on the left leg, the worked hand on its hip, looking out over the blank
      const J = this.J;
      J.pelvis.rotation.z = lerp(J.pelvis.rotation.z, 0.12, S); J.pelvis.position.x = lerp(J.pelvis.position.x, 0.05, S);
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.02, S); J.chest.rotation.z = lerp(J.chest.rotation.z, -0.16, S); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.2, S);
      J.neck.rotation.x = lerp(J.neck.rotation.x, 0.08, S); J.head.rotation.x = lerp(J.head.rotation.x, -0.08, S); J.head.rotation.y = lerp(J.head.rotation.y, 0.62, S);
      J.hipR.rotation.x = lerp(J.hipR.rotation.x, -0.12, S); J.knR.rotation.x = lerp(J.knR.rotation.x, 0.42, S); J.hipR.rotation.z = lerp(J.hipR.rotation.z, -0.1, S);
      J.hipL.rotation.x = lerp(J.hipL.rotation.x, 0.02, S); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.04, S);
      J.shR.rotation.x = lerp(J.shR.rotation.x, 0.15, S); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.62, S);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -1.55, S); J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0.2, S);
      J.shL.rotation.x = lerp(J.shL.rotation.x, 0.04, S); J.shL.rotation.z = lerp(J.shL.rotation.z, 0.08, S);
    }
  }
}
