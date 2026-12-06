// The Scrawl: a tall, hungry figure study (anatomy.js, SCRAWL).
//
// How it behaves, and why:
//  - It sleeps as a ruled ring and a few scribbles until something written comes near, then draws
//    itself up from the feet.
//  - The first thing it does on its feet is MEASURE him, the way a draughtsman does: the worked arm
//    held out straight, thumb up, head tipped, sighting along it (a dashed terracotta sight line runs
//    from its eye past its thumb to him, and his height is bracketed). It is taking his proportions
//    to copy them. It does it again from time to time while it stalks.
//  - It CORRECTS itself: a limb is rubbed out (the paper goes and the construction shows) and drawn
//    again a little differently. The old position stays behind as a pentimento.
//  - It STALKS with a long, loping, slightly wrong gait (the legs were never resolved), head carried
//    forward, the abandoned arm swinging dead.
//  - It STRIKES with the worked hand: rears up with the arm drawn back over its head, then a swipe
//    down and across with the whole body thrown after it. What it reaches, it smudges.
//  - It cannot hold a shape on written ground: it thins toward the last line and will not cross it.
//  - When nothing has alarmed them it goes about its own life (life.js): tracing the still life,
//    mirroring him across the line, reaching for the moths.

import { Draft, clamp, lerp, ease, CONS, TERRA, INK } from './draft.js';
import { live, leaveLife } from './life.js';
import { SCRAWL, GESTURE } from './anatomy.js';

/** How a figure study moves: the Scrawl is deliberate; the Gesture (a quick sketch) darts. */
const TEMPO = { run: 1, wind: 1, lunge: 1, measure: true, retreat: 0 };

export class Scrawl extends Draft {
  constructor(drafts, x, z, id, plan = SCRAWL) {
    super(drafts, plan, x, z, id);
    this.T = plan.tempo || TEMPO;
    this.measureCd = 0; this.corrCd = 3 + Math.random() * 4; this.corr = null; this.offs = [];
  }

  /** The first thing it does on its feet: takes his measure (a gesture sketch does not bother). */
  drawn() {
    if (!this.drafts.hunting(this, this.dist)) { this.enter('life'); return; }
    if (!this.T.measure) { this.enter('stalk'); return; }
    this.enter('measure'); this.measureCd = 6 + Math.random() * 4; this.drafts.onMeasure(this);
  }

  mend() { super.mend(); this.corr = null; this.offs = []; }

  think(dt, player, d) {
    const D = this.drafts, P = this.blank(), near = this.near;
    let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.9, 0.9);
    this.measureCd -= dt;
    this.corrections(dt);
    let moving = 0;
    this.erase = near * 0.3;
    switch (this.mode) {
      case 'life': {
        if (D.hunting(this, d)) { leaveLife(this); if (this.T.measure) { this.enter('measure'); D.onMeasure(this); this.measureCd = 7 + Math.random() * 4; } else this.enter('stalk'); break; }
        if (d > 36) { leaveLife(this); this.enter('unsketch'); break; }
        moving = live(this, dt, player, d, P);
        break;
      }
      case 'stalk': {
        this.turn(dt, 5);
        if (!D.hunting(this, d)) { this.enter('life'); break; }
        const want = D.leashClamp(player.pos), tx = want.x - this.pos.x, tz = want.z - this.pos.z, td = Math.hypot(tx, tz);
        const T = this.T, sp = (d > 3 ? 1.8 : 1.15) * T.run, reach = T.measure ? 2.8 : 2.6;
        if (td > 1.5) { this.vel.set(tx / td * sp, 0, tz / td * sp); moving = 1; } else this.vel.multiplyScalar(0.8);
        P.lean = 0.1 * T.run;
        if (T.measure && d > 5 && d < 14 && this.measureCd <= 0) { this.enter('measure'); D.onMeasure(this); this.measureCd = 7 + Math.random() * 5; }
        else if (d < reach && this.cd <= 0 && !D.leashBlocked(this.pos, player.pos) && D.attackSlot(this)) { this.enter('windup'); D.onWindup(this); this.told = false; }
        else if (d < reach && this.cd <= 0) this.cd = 1.2;
        break;
      }
      case 'measure': {
        this.turn(dt, 6); this.vel.multiplyScalar(0.75);
        P.measure = ease(clamp(this.t / 0.35, 0, 1)) * (this.t > 1.55 ? clamp(1 - (this.t - 1.55) / 0.25, 0, 1) : 1);
        P.tilt = 0.3 * P.measure;
        if (this.t > 1.8 || d < 3) { this.enter('stalk'); this.cd = Math.max(this.cd, 0.4); }
        break;
      }
      case 'windup': {
        const W = 0.62 / this.T.wind;
        P.windup = ease(clamp(this.t / (W * 0.8), 0, 1)); this.turn(dt, 8); this.vel.set(0, 0, 0);
        // the tell: the stroke is decided a moment before it is drawn (a parry reads it; drafts.js)
        if (!this.told && this.t >= W - 0.2) { this.told = true; D.onTell(this); }
        if (this.t >= W) { this.enter('strike'); this.strikeDir = this.yaw; D.onLunge(this); }
        break;
      }
      case 'strike': {
        const k = clamp(this.t / (0.34 / this.T.lunge), 0, 1);
        P.windup = 1 - k; P.strike = Math.min(1, k * 2.2);
        const sp = 6.5 * this.T.lunge * (1 - k * 0.7);
        this.vel.set(Math.sin(this.strikeDir) * sp, 0, Math.cos(this.strikeDir) * sp);
        if (!this.hurtDone && this.t > 0.08 / this.T.lunge && this.t < 0.28 / this.T.lunge && d < 2.0 && Math.abs(player.pos.y - this.pos.y) < 1.6) { this.hurtDone = true; D.hurtPlayer(this, 12); }
        if (k >= 1) this.enter('recover');
        break;
      }
      case 'recover': {
        P.strike = 1 - ease(clamp(this.t / 0.5, 0, 1)); P.lean = 0.3 * (1 - this.t);
        const R = this.T.retreat;
        if (R && this.t < R) {                     // a gesture darts back out of reach after it strikes
          const ax = this.pos.x - player.pos.x, az = this.pos.z - player.pos.z, al = Math.hypot(ax, az) || 1;
          this.vel.set(ax / al * 3.6, 0, az / al * 3.6); moving = 1;
        } else this.vel.multiplyScalar(0.8);
        if (this.t > Math.max(0.75, R)) { this.enter('stalk'); this.cd = (1.1 + Math.random() * 0.8) * (R ? 0.7 : 1); }
        break;
      }
    }
    this.walkPhase += dt * 6.2 * (moving ? (this.mode === 'life' ? 0.75 : 1) : 0.25);
    P.phase = this.walkPhase; P.amp = moving;
    return P;
  }

  /** Now and then a limb is rubbed out and drawn again somewhere else; the new line does not last either. */
  corrections(dt) {
    this.corrCd -= dt;
    if (!this.corr && this.corrCd <= 0 && (this.mode === 'stalk' || this.mode === 'measure' || (this.mode === 'life' && !(this.act && ['mirror', 'hush'].includes(this.act.k)))) && this.dist > 3.5) {
      const opts = [['shL', 'elL', 'wrL'], ['hipL', 'knL', 'ankL'], ['hipR', 'knR', 'ankR'], ['neck', 'head'], ['shL', 'elL', 'wrL']];
      this.corr = { ch: opts[Math.floor(Math.random() * opts.length)], t: 0, done: false };
      this.corrCd = 4 + Math.random() * 5;
    }
    const C = this.corr;
    if (C) {
      C.t += dt;
      for (const jn of C.ch) this.fixT[this.index[jn]] = C.t < 0.4 ? -1.3 : 0;
      if (!C.done && C.t > 0.4) {
        C.done = true; this._ghostNow = true;
        for (const jn of C.ch.slice(0, 2)) this.offs.push([jn, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.5, 1]);
        // the face it drew itself goes with the head
        if (C.ch.includes('head') && this.face > 0.3) { if (this.dist < 14) this.drafts.note('face-gone'); this.face = 0; }
        this.drafts.onCorrect(this);
      }
      if (C.t > 0.9) this.corr = null;
    }
    for (const o of this.offs) o[3] -= dt * 0.22;
    if (this.offs.length && this.offs[0][3] <= 0) this.offs.shift();
  }

  pose(P) {
    this.resetPose();
    const J = this.J, t = P.t || 0, amp = P.amp || 0, ph = P.phase || 0, sw = Math.sin(ph) * amp, cr = P.crouch || 0;
    const W = P.windup || 0, K = P.strike || 0, ST = P.stagger || 0, MS = P.measure || 0;
    // a long lope: hips rolling, the head carried forward and low, the arms hanging and swinging late
    J.pelvis.position.y = 1.22 - 0.46 * cr + 0.05 * Math.abs(Math.cos(ph)) * amp;
    J.pelvis.rotation.y = -sw * 0.16; J.pelvis.rotation.z = sw * 0.05;
    J.spine.rotation.x = 0.16 + 0.6 * cr + (P.lean || 0);
    J.chest.rotation.x = 0.14 + 0.25 * cr; J.chest.rotation.y = sw * 0.28; J.chest.rotation.z = 0.05 * Math.sin(t * 0.8 + this.seed);
    J.neck.rotation.x = 0.42 + 0.3 * cr;
    J.head.rotation.x = -0.42 + (P.headX || 0); J.head.rotation.z = 0.18 * Math.sin(t * 0.55 + this.seed) + (P.tilt || 0); J.head.rotation.y = P.look || 0;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const late = Math.sin(ph - 0.7) * amp;
      J['hip' + side].rotation.x = -sw * 0.75 * s - 0.6 * cr; J['hip' + side].rotation.z = s * 0.04;
      J['kn' + side].rotation.x = 0.18 + amp * 1.1 * Math.max(0, Math.cos(ph) * s) + 1.6 * cr;
      J['ank' + side].rotation.x = -(J['hip' + side].rotation.x + J['kn' + side].rotation.x) * 0.6 + 0.1 * amp;
      J['sh' + side].rotation.x = late * 0.55 * s + 0.12 + 0.3 * cr; J['sh' + side].rotation.z = s * (0.1 + 0.05 * Math.sin(t * 1.3 + s));
      J['el' + side].rotation.x = -0.28 - 0.25 * amp - 0.7 * cr; J['wr' + side].rotation.x = -0.18 + 0.12 * Math.sin(t * 2.3 + s);
    }
    // the abandoned arm hangs a little dead; the worked hand never quite stops moving
    J.shL.rotation.z += 0.06; J.elL.rotation.x *= 0.5;
    J.wrR.rotation.z = -0.15 + 0.12 * Math.sin(t * 1.7); J.wrR.rotation.y = 0.2 * Math.sin(t * 1.1);
    if (MS > 0) {          // measuring him: the arm straight out, thumb up, sighting along it
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.0, MS); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.4, MS);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -1.5 - (P.aim || 0), MS); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.22 + (P.sweep || 0), MS);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -0.04, MS); J.wrR.rotation.x = lerp(J.wrR.rotation.x, -0.5, MS); J.wrR.rotation.y = lerp(J.wrR.rotation.y, 1.3, MS);
      J.neck.rotation.x = lerp(J.neck.rotation.x, 0.15, MS); J.head.rotation.x = lerp(J.head.rotation.x, -0.2, MS); J.head.rotation.y = lerp(J.head.rotation.y, -0.35, MS);
      J.shL.rotation.x = lerp(J.shL.rotation.x, 0.3, MS);
    }
    if (W > 0) {           // rears up, the worked arm drawn back over its head, the body wound away from it
      J.spine.rotation.x = lerp(J.spine.rotation.x, -0.3, W); J.chest.rotation.y = lerp(J.chest.rotation.y, -0.6, W); J.head.rotation.x = lerp(J.head.rotation.x, -0.2, W);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -2.9, W); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.55, W);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -1.0, W); J.wrR.rotation.x = 0.45 * W;
      J.shL.rotation.x = lerp(J.shL.rotation.x, -0.7, W); J.shL.rotation.z = lerp(J.shL.rotation.z, 0.55, W);
      J.hipR.rotation.x -= 0.3 * W; J.knR.rotation.x += 0.45 * W;
    }
    if (K > 0) {           // the swipe: down and across, the whole body thrown after the hand
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.85, K); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.8, K); J.head.rotation.x = lerp(J.head.rotation.x, -0.05, K);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -0.75, K); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.8, K);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -0.12, K); J.wrR.rotation.x = -0.35 * K;
      J.hipL.rotation.x = lerp(J.hipL.rotation.x, -0.85, K); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.75, K);
      J.shL.rotation.x = lerp(J.shL.rotation.x, 0.6, K);
    }
    if (ST > 0) {          // struck: the head snaps back, the arms fly, it comes off its line
      J.spine.rotation.x = lerp(J.spine.rotation.x, -0.5, ST); J.head.rotation.x = lerp(J.head.rotation.x, -0.9, ST); J.head.rotation.z += 0.5 * ST;
      for (const [side, s] of [['L', 1], ['R', -1]]) { J['sh' + side].rotation.x = lerp(J['sh' + side].rotation.x, -1.3, ST); J['sh' + side].rotation.z = lerp(J['sh' + side].rotation.z, s * 0.95, ST); }
      J.knL.rotation.x += 0.4 * ST; J.hipR.rotation.x -= 0.3 * ST;
    }
    const FD = P.faceDraw || 0;
    if (FD > 0) {          // the worked hand up to its own blank face, the pencil-point going
      J.shR.rotation.x = lerp(J.shR.rotation.x, -2.05, FD); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.5, FD);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -2.1, FD); J.wrR.rotation.x = -0.4 * FD + 0.25 * Math.sin(t * 23) * FD; J.wrR.rotation.z = 0.3 * Math.cos(t * 17) * FD;
      J.head.rotation.x = lerp(J.head.rotation.x, -0.1, FD); J.neck.rotation.x = lerp(J.neck.rotation.x, 0.2, FD);
    }
    const SP = P.stamp || 0;
    if (SP > 0) {          // stamping: the knee high, the arms out for balance, head down at its feet
      J.hipR.rotation.x = lerp(J.hipR.rotation.x, -1.45, SP); J.knR.rotation.x = lerp(J.knR.rotation.x, 1.75, SP); J.ankR.rotation.x = lerp(J.ankR.rotation.x, -0.2, SP);
      J.hipL.rotation.x = lerp(J.hipL.rotation.x, 0.08, SP); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.22, SP);
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.35, SP);
      J.shL.rotation.z = lerp(J.shL.rotation.z, 0.9, SP); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.9, SP);
      J.pelvis.position.y += 0.04 * SP;
    }
    for (const [jn, rx, rz, k] of this.offs || []) { const e = ease(clamp(k, 0, 1)); J[jn].rotation.x += rx * e; J[jn].rotation.z += rz * e; }
  }

  /** Measuring: a sight line from its eye past its thumb to what it measures (and the height of it, bracketed); tracing: the line it has drawn. */
  extraLines(seg, bold, ring, circle, T) {
    const tr = this.trail;
    for (let i = 1; i < tr.length; i++) { const a = tr[i - 1], b = tr[i]; seg(a[0], a[1], a[2], b[0], b[1], b[2], 0.004, TERRA); }
    // the face it keeps drawing itself: an eye, the other eye, a mouth (until a correction takes the head)
    if (this.face > 0.02 && this.alive) {
      const Hm = this.J.head.matrixWorld, e = this.plan.eye[1], f = this.face, A0 = T[0], B0 = T[1];
      const st = (ax, ay, az, bx, by, bz, k) => { if (f < k) return; A0.set(ax, ay, az).applyMatrix4(Hm); B0.set(bx, by, bz).applyMatrix4(Hm); seg(A0.x, A0.y, A0.z, B0.x, B0.y, B0.z, 0.0045, INK); };
      st(e[0] - 0.024, e[1] + 0.004, e[2], e[0] + 0.02, e[1], e[2] - 0.004, 0.15);
      st(-e[0] - 0.02, e[1], e[2] - 0.004, -e[0] + 0.024, e[1] + 0.004, e[2], 0.45);
      st(-0.028, e[1] - 0.066, e[2] - 0.006, 0.0, e[1] - 0.072, e[2] - 0.004, 0.75); st(0.0, e[1] - 0.072, e[2] - 0.004, 0.03, e[1] - 0.064, e[2] - 0.006, 0.85);
    }
    let tgt = null, h = 0, at = null, faint = false;
    if (this.mode === 'measure' && this.t >= 0.3 && this.t <= 1.6) { tgt = T[2].set(this.pp.x, this.pp.y + 1.2, this.pp.z); h = 1.85; at = this.pp; }
    else if (this.mode === 'life' && this.sight) { const S = this.sight; tgt = T[2].set(S.p.x, S.p.y, S.p.z); h = S.h; at = S.at; faint = S.faint; }
    if (!tgt) return;
    const R = this._R, eye = T[0].set(...this.plan.eye[1]).applyMatrix4(this.J.head.matrixWorld);
    const thumb = T[1].set(0.07, -0.15, 0.07).applyMatrix4(this.J.wrR.matrixWorld);
    seg(eye.x, eye.y, eye.z, thumb.x, thumb.y, thumb.z, 0.003, CONS);
    const d = T[3].copy(tgt).sub(thumb), L = d.length(); d.multiplyScalar(1 / (L || 1));
    for (let s = 0.1; s < L - 0.15; s += 0.32) {
      const e = Math.min(L - 0.15, s + 0.18);
      seg(thumb.x + d.x * s, thumb.y + d.y * s, thumb.z + d.z * s, thumb.x + d.x * e, thumb.y + d.y * e, thumb.z + d.z * e, 0.004, faint ? CONS : TERRA);
    }
    if (!h || !at) return;
    // his height, bracketed: feet and crown, joined, ticked in eighths
    const x = at.x + R.x * 0.45, z = at.z + R.z * 0.45, y0 = at.y + 0.02, y1 = at.y + h;
    seg(x, y0, z, x, y1, z, 0.004, TERRA);
    for (const y of [y0, y1]) seg(x - R.x * 0.12, y, z - R.z * 0.12, x + R.x * 0.12, y, z + R.z * 0.12, 0.003, TERRA);
    for (let i = 1; i < 8; i++) { const y = y0 + (y1 - y0) * i / 8; seg(x - R.x * 0.04, y, z - R.z * 0.04, x + R.x * 0.04, y, z + R.z * 0.04, 0.002, TERRA); }
  }
}

/** The Gesture: a quick sketch of a figure in motion. Fast, light, one blow tears it. */
export class Gesture extends Scrawl {
  constructor(drafts, x, z, id) { super(drafts, x, z, id, GESTURE); this.corrCd = 1.5 + Math.random() * 2; }
}
