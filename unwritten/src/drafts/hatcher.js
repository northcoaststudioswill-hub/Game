// The Hatcher: a shading study that got up (anatomy.js, HATCHER).
//
// Its maker worked the mass of the shoulders and back over and over, toning them down until the
// paper was nearly black, and gave up on the legs. So it goes on its knuckles, rocking forward on
// both arms together and swinging its stub legs after, head low and thrust out, one eye up.
//
// The loose hatching it was shaded with stands up off its back in bundles (six of them). That is
// what it throws: it reaches back over its shoulder, pulls a bundle off, and slings it sidearm; the
// three strokes fan out in flight (drafts.js flies them). Its back is its ammunition, and you can see
// how much it has left. With fewer than three it backs away from him and redraws them, scribbling
// over its own shoulder with the other hand, a bundle every second or two.
//
// When nothing has alarmed them, Hatchers groom each other's backs, hunker, and watch (life.js).
//
// It keeps its distance: comes into throwing range, backs off when he closes, sidesteps otherwise.
// It is the one that can reach across the last line, for as long as a stroke lasts on written ground.

import { Draft, clamp, lerp, ease, hash, INK, CONS } from './draft.js';
import { HATCHER } from './anatomy.js';
import { live, leaveLife } from './life.js';
import { THROW, ROCKED, BOWLED, ROLLED } from './clips.js';

const ORDER = [2, 3, 1, 4, 0, 5];       // the bundles it pulls first, from the middle of the back out

export class Hatcher extends Draft {
  constructor(drafts, x, z, id) {
    super(drafts, HATCHER, x, z, id);
    this.quills = 6; this.regrow = 0; this.holding = false;
    this.kit = { light: ROCKED, broken: BOWLED, down: [0.3, 0.6], felled: ROLLED };
  }
  get ranged() { return true; }
  mend() { super.mend(); this.quills = 6; this.holding = false; }

  think(dt, player, d) {
    const D = this.drafts, P = this.blank();
    let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.8, 0.8);
    this.erase = this.near * 0.3;
    if (this.mode !== 'throw') this.holding = false;
    // the hatching on its back is drawn back, a bundle at a time (faster when it stops to do it)
    if (this.mode !== 'throw' && this.quills < 6) {
      this.regrow += dt * (this.mode === 'redraw' ? 1.7 : 0.6);
      if (this.regrow > 1.6) { this.regrow = 0; this.quills++; if (this.mode === 'redraw') D.onCorrect(this); }
    }
    let moving = 0;
    switch (this.mode) {
      case 'life': {
        if (this.arena) {      // set down away from the Margin (drafts.spawn): back to its ring, and to sleep
          if (D.hunting(this, d)) { this.enter('stalk'); break; }
          const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z, hd = Math.hypot(hx, hz);
          if (hd > 0.6) { this.faceYaw = Math.atan2(hx, hz); this.turn(dt, 3); this.vel.set(hx / hd * 1.3, 0, hz / hd * 1.3); moving = 1; }
          else { this.vel.multiplyScalar(0.7); if (this.t > 4) this.enter('unsketch'); }
          break;
        }
        if (D.hunting(this, d)) { leaveLife(this); this.enter('stalk'); break; }
        if (d > 36) { leaveLife(this); this.enter('unsketch'); break; }
        moving = live(this, dt, player, d, P);
        break;
      }
      case 'stalk': {
        this.turn(dt, 5);
        if (!D.hunting(this, d)) { this.enter('life'); break; }
        if (this.quills < 3) { this.enter('redraw'); break; }
        let mx = 0, mz = 0; const ux = (player.pos.x - this.pos.x) / (d || 1), uz = (player.pos.z - this.pos.z) / (d || 1);
        if (d > 10) { const w = D.leashClamp(player.pos, this), tx = w.x - this.pos.x, tz = w.z - this.pos.z, tl = Math.hypot(tx, tz); if (tl > 1.2) { mx = tx / tl; mz = tz / tl; } }
        else if (d < 5) { mx = -ux; mz = -uz; }
        else { const s = Math.sin(this.t * 0.6 + this.seed) > 0 ? 0.6 : -0.6; mx = -uz * s; mz = ux * s; }
        const sp = d < 5 ? 2.3 : 1.5;
        this.vel.set(mx * sp, 0, mz * sp); moving = mx || mz ? 1 : 0;
        if (d < 17 && d > 1.5 && this.cd <= 0 && D.throwSlot(this) && D.inRange(player.pos, this)) { this.enter('throw'); D.onWindup(this); }
        break;
      }
      case 'throw': {
        // reach back over the shoulder, pull a bundle off, sling it sidearm
        this.turn(dt, 8); this.vel.multiplyScalar(0.7);
        if (!this.holding && !this.hurtDone && this.t > 0.28) { this.holding = true; this.quills = Math.max(0, this.quills - 3); D.onPluck(this); D.onTell(this); }   // decided: it flickers, with the same tick
        P.clip = THROW; P.ct = this.t;
        if (!this.hurtDone && this.t >= 0.6) { this.hurtDone = true; this.holding = false; D.throwStrokes(this, player); }
        if (this.t > 1.0) { this.enter('stalk'); this.cd = 1.6 + Math.random() * 1.2; }
        break;
      }
      case 'redraw': {
        this.turn(dt, 4); P.redraw = 1;
        if (d < 7) { const ux = (player.pos.x - this.pos.x) / (d || 1), uz = (player.pos.z - this.pos.z) / (d || 1); this.vel.set(-ux * 2.0, 0, -uz * 2.0); moving = 1; }
        else this.vel.multiplyScalar(0.8);
        if (this.quills >= 6 || (this.quills >= 3 && (d > 8 || this.t > 2.5))) this.enter('stalk');
        break;
      }
    }
    this.walkPhase += dt * 7.5 * (moving ? 1 : 0.2);
    P.phase = this.walkPhase; P.amp = moving;
    return P;
  }

  /** Where a thrown bundle's flight is reckoned from, in the world. Not where the hand is drawn: how hard a throw is to
   *  stand in front of was set by this (the hand as the sling was first drawn, on twelves: still up behind it about one
   *  time in three, and otherwise already down by the ground, where many of the strokes are lost), and stays so
   *  whatever the arm is drawn doing. drafts.js draws the strokes out of the hand and on to this flight. */
  release(out) {
    const f = clamp((this.t - (this.drafts.time * 12 % 1) / 12 - 0.55) / 0.05, 0, 1), up = f <= 0;
    const x = up ? 0.06 : 0.05 - 0.5 * f, y = up ? 1.745 : -0.105 + 0.07 * f, z = up ? 0.15 : 1.0 + 0.1 * f, c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    return out.set(this.pos.x + x * c + z * s, this.pos.y + y, this.pos.z - x * s + z * c);
  }

  pose(P) {
    this.resetPose();
    const J = this.J, t = P.t || 0, amp = P.amp || 0, ph = P.phase || 0, cr = P.crouch || 0;
    const sw = this.motion.sw * 0, bob = Math.abs(Math.cos(ph)) * amp;
    const TH = P.throw || 0, RD = P.redraw || 0, ST = P.stagger || 0, GR = P.groom || 0, RL = P.rule || 0;
    // which hands it has other work for than standing on (motion.js puts the rest to the ground)
    P.HR = TH > 0 ? Math.min(1, TH * 1.5) : TH < 0 ? 1 : 0; P.HL = Math.max(RD, GR, RL); if (ST > 0.3) P.HR = P.HL = 1;
    // pitched forward over its arms, head thrust out and up
    J.pelvis.position.y = 0.64 - 0.28 * cr + 0.04 * bob;
    J.spine.rotation.x = 1.12 + 0.3 * cr + 0.08 * sw;
    J.chest.rotation.x = 0.18 + 0.2 * cr; J.chest.rotation.z = 0.06 * sw; J.chest.rotation.y = 0.06 * Math.sin(t * 0.9);
    J.neck.rotation.x = -1.1 - 0.1 * cr; J.head.rotation.x = -0.25; J.head.rotation.y = P.look || 0; J.head.rotation.z = 0.12 * Math.sin(t * 0.7 + this.seed);
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      // the arms are the front legs: both reach together, then the stubs swing after
      J['sh' + side].rotation.x = -1.85 + sw * 0.55 + 1.2 * cr; J['sh' + side].rotation.z = s * (0.3 + 0.1 * cr);
      J['el' + side].rotation.x = -0.12 - 0.3 * bob - 0.8 * cr; J['el' + side].rotation.z = -s * 0.25; J['wr' + side].rotation.x = 0.55 + 0.2 * sw;
      J['hip' + side].rotation.x = -0.55 - sw * 0.45 * (s > 0 ? 1 : 0.8) - 0.5 * cr; J['hip' + side].rotation.z = s * 0.12;
      J['kn' + side].rotation.x = 0.75 + 0.3 * bob + 0.6 * cr; J['ank' + side].rotation.x = -0.25;
    }
    // breathing, heavy, through the shoulders
    J.chest.position.y += 0.012 * Math.sin(t * 2.2);
    if (TH > 0) {          // reaching back over the hump for a bundle
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.55, TH); J.chest.rotation.y = lerp(J.chest.rotation.y, -0.55, TH);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -3.3, TH); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.25, TH);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -1.7, TH); J.wrR.rotation.x = lerp(J.wrR.rotation.x, -0.4, TH);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -1.6, TH);
    } else if (TH < 0) {   // and slung: sidearm, the body following it round
      const f = -TH;
      J.spine.rotation.x = lerp(J.spine.rotation.x, 1.05, f); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.65, f);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -1.35, f); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.65, f);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -0.15, f); J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0.3, f);
    }
    if (RD > 0) {          // redrawing its own back: the left hand over the shoulder, scribbling
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.7, RD); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.35, RD);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -2.9, RD); J.shL.rotation.z = lerp(J.shL.rotation.z, -0.35, RD);
      J.elL.rotation.x = lerp(J.elL.rotation.x, -1.9, RD); J.wrL.rotation.x = 0.7 * Math.sin(t * 40) * RD; J.wrL.rotation.z = 0.4 * Math.cos(t * 33) * RD;
      J.head.rotation.y = lerp(J.head.rotation.y, 0.6, RD * 0.5);
    }
    if (GR > 0) {          // grooming another: up off the knuckles, the left hand out over the other's back, scribbling
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.75, GR); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.2, GR);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -1.55, GR); J.shL.rotation.z = lerp(J.shL.rotation.z, 0.1, GR);
      J.elL.rotation.x = lerp(J.elL.rotation.x, -0.5, GR); J.wrL.rotation.x = 0.6 * Math.sin(t * 38) * GR; J.wrL.rotation.z = 0.35 * Math.cos(t * 31) * GR;
      J.head.rotation.x = lerp(J.head.rotation.x, 0.25, GR);
    }
    if (RL > 0) {          // ruling a line on the ground: low, the left hand flat on it, sliding, head down over it
      J.spine.rotation.x = lerp(J.spine.rotation.x, 1.32, RL); J.head.rotation.x = lerp(J.head.rotation.x, 0.4, RL);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -1.25, RL); J.shL.rotation.z = lerp(J.shL.rotation.z, 0.05, RL);
      J.elL.rotation.x = lerp(J.elL.rotation.x, -0.05, RL); J.wrL.rotation.x = lerp(J.wrL.rotation.x, 1.0, RL) + 0.08 * Math.sin(t * 9) * RL;
    }
    if (ST > 0) {          // struck: thrown up off its knuckles, head back, arms out
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.25, ST); J.head.rotation.x = lerp(J.head.rotation.x, -0.7, ST);
      for (const [side, s] of [['L', 1], ['R', -1]]) { J['sh' + side].rotation.x = lerp(J['sh' + side].rotation.x, -1.9, ST); J['sh' + side].rotation.z = lerp(J['sh' + side].rotation.z, s * 0.9, ST); }
    }
  }

  /** The bundles of loose hatching on its back; one in its hand while it is about to throw. */
  extraLines(seg, bold, ring, circle, T) {
    const M = this.J.chest.matrixWorld, sc = this.scale, step = this._step;
    const side = T[2].setFromMatrixColumn(M, 0).normalize(), dir = T[1], base = T[0], tip = T[3];
    const sway = (i) => 0.06 * Math.sin(step * 0.9 + i * 1.7);
    for (let n = 0; n < this.quills; n++) {
      const i = ORDER[n], q = this.plan.quills[i];
      base.set(...q.at).applyMatrix4(M);
      dir.set(q.dir[0] + sway(i), q.dir[1], q.dir[2]).transformDirection(M);
      for (let k = 0; k < 5; k++) {
        const o = (k - 2) * 0.026 * sc, len = q.len * sc * (0.75 + 0.4 * hash(this.seed + i * 7 + k));
        const ax = base.x + side.x * o, ay = base.y + side.y * o, az = base.z + side.z * o;
        tip.set(ax + dir.x * len + side.x * o * 0.8, ay + dir.y * len + side.y * o * 0.8, az + dir.z * len + side.z * o * 0.8);
        bold(ax, ay, az, tip.x, tip.y, tip.z, 0.006, INK);
        seg(ax, ay, az, tip.x - side.x * 0.006, tip.y - side.y * 0.006 + 0.004, tip.z - side.z * 0.006, 0.006, INK);
      }
      // the binding stroke across the root of the bundle
      seg(base.x - side.x * 0.06 * sc, base.y - side.y * 0.06 * sc, base.z - side.z * 0.06 * sc, base.x + side.x * 0.06 * sc, base.y + side.y * 0.06 * sc, base.z + side.z * 0.06 * sc, 0.004, CONS);
    }
    if (this.holding) {
      const H = this.J.wrR.matrixWorld, hs = T[2].setFromMatrixColumn(H, 0).normalize();
      base.set(0, -0.1, 0.05).applyMatrix4(H); dir.set(0, -1, 0.35).transformDirection(H);
      for (let k = 0; k < 4; k++) {
        const o = (k - 1.5) * 0.028 * sc, len = 0.42 * sc;
        bold(base.x + hs.x * o, base.y + hs.y * o, base.z + hs.z * o, base.x + dir.x * len + hs.x * o, base.y + dir.y * len + hs.y * o, base.z + dir.z * len + hs.z * o, 0.006, INK);
      }
    }
  }
}
