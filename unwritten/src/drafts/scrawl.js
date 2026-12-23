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
//  - Every stroke is READ the same way (drafts.js TELL_LEAD): while it winds up, the line it means to draw
//    shows in front of it, grey; when the stroke is decided the line turns terracotta and the Draft
//    flickers, with a dry tick, and the stroke lands a fixed beat later (0.3 s). A blow begun on that flicker
//    turns it. Before the flicker it is committed: a blow tears it without stopping it.
//  - Its other strokes: HELD (it rears up and waits, the arm trembling and the grey line redrawn, until he
//    moves; it punishes a blow or a dodge thrown too early), the LONG ARM (from a few strides off it draws its
//    arm back and a line to him, then sends the hand along the line, the arm left behind as construction),
//    and the RULE (down on its haunches, it rules a line across the ground, presses it in black with a low
//    scrape, and pushes it at him: that one cannot be turned, only jumped or dodged; rules.js).
//  - It cannot hold a shape on written ground: it thins toward the last line and will not cross it.
//  - When nothing has alarmed them it goes about its own life (life.js): tracing the still life,
//    mirroring him across the line, reaching for the moths.

import { Draft, clamp, lerp, ease, hash, CONS, TERRA, INK, GHOST, TELL_LEAD } from './draft.js';
import { live, leaveLife } from './life.js';
import { SCRAWL, GESTURE } from './anatomy.js';
import { CLIPS, SWIPE, LASH, REACH, TURNED, BROKEN, FELLED, FELLED_ON, RULED, RULED_BIG } from './clips.js';

/** How a figure study moves and fights: the Scrawl is deliberate; the Gesture (a quick sketch) darts.
 *  wind/lunge: how fast it winds up and strikes; held: how often a swipe is held back (0..1); reach, rule:
 *  whether it has the long arm and the ruled line; dmg: what its swipe does; heavy: slower, deeper cues. */
const TEMPO = { run: 1, wind: 1, lunge: 1, measure: true, retreat: 0, held: 0.25, reach: true, rule: true, dmg: 12, ruleCd: 9, reachCd: 6, hw: 3.2 };
const KIT = { swipe: SWIPE, rule: RULED, turned: TURNED, broken: BROKEN, down: [0.44, 0.72], felled: FELLED, felledOn: FELLED_ON };
const tempo = (T) => ({ ...TEMPO, held: 0, reach: false, rule: false, ...T });

export class Scrawl extends Draft {
  constructor(drafts, x, z, id, plan = SCRAWL) {
    super(drafts, plan, x, z, id);
    this.T = plan.tempo ? tempo(plan.tempo) : TEMPO;
    this.ruleCd = 3 + Math.random() * 3; this.reachCd = 2 + Math.random() * 3; this.rule = null; this.reachE = 0;
    this.kit = plan.kind === 'gesture' ? { ...KIT, swipe: LASH } : plan.scale > 1.6 ? { ...KIT, rule: RULED_BIG } : KIT; this.ruleAt = plan.scale > 1.6 ? 0.62 * plan.scale : 0;      // (how far out its hands come down to rule: rules.js)
    this.gd = 0; this.way = id % 2 ? 1 : -1; this.toldT = 0;
    this.measureCd = 0; this.corrCd = 3 + Math.random() * 4; this.corr = null; this.offs = [];
  }

  /** The first thing it does on its feet: takes his measure (a gesture sketch does not bother). */
  drawn() {
    if (!this.drafts.hunting(this, this.dist)) { this.enter('life'); return; }
    if (!this.T.measure) { this.enter('stalk'); return; }
    this.enter('measure'); this.measureCd = 6 + Math.random() * 4; this.drafts.onMeasure(this);
  }

  mend() { super.mend(); this.corr = null; this.offs = []; }

  /** Begin a stroke: 'swipe' or 'held' (windup), 'rule', 'reach'. */
  begin(pattern) {
    this.pattern = pattern; this.told = false; this.unparry = pattern === 'rule'; this.tellT = null; this.W = null; this.reachE = 0;
    this.enter(pattern === 'rule' || pattern === 'reach' ? pattern : 'windup');
    this.drafts.onWindup(this);
    if (pattern === 'held') this.drafts.note('held');
  }

  /** The stroke's own clip: `t` seconds into its wind-up, its swing or its gathering, on whatever clock this figure keeps. */
  stroke(P, part, t, dur) {
    const id = this.kit.swipe, C = CLIPS[id]; P.clip = id;
    if (part === 0) P.ct = this.told ? C.told + (C.wind - C.told) * clamp((t - this.toldT) / dur, 0, 1) : C.told * clamp(t / dur, 0, 1);
    else if (part === 1) { P.ct = C.wind + (C.hit - C.wind) * clamp(t / dur, 0, 1); P.smear = t / dur < 0.62 ? 1 : 0; }
    else P.ct = C.hit + (C.end - C.hit) * clamp(t / dur, 0, 1);
  }

  /** The ruled line's own clip, on this figure's clock: `t` seconds into it, `lay` when it presses, `press` when it lets go. */
  ruling(P, t, lay, press) {
    const C = CLIPS[RULED]; P.clip = this.kit.rule;
    P.ct = t < lay ? C.press * t / lay : t < press ? C.press + (C.let - C.press) * (t - lay) / (press - lay) : Math.min(C.up, C.let + t - press);
  }
  /** What of the line is there yet: from where its hand came down, out to that end; then after the hand; then flicked out to the other. */
  penned(r, ct) {
    const C = CLIPS[RULED], E = r.hw + 0.25, u = this.motion ? this.motion.pen : 0; if (ct < C.lay) { r.a = r.b = E; r.pen0 = null; return; }
    if (r.pen0 == null) { r.pen0 = u; r.pen = u; } if (ct <= C.off) r.pen = Math.min(r.pen, u);
    r.b = lerp(r.pen0, E, ease(clamp((ct - C.lay) / 0.1, 0, 1))); r.a = lerp(r.pen, -E, clamp((ct - C.off) / 0.09, 0, 1));
  }

  /** The line goes with the hand as it has just been drawn. */
  redraw(P, step, camera) { super.redraw(P, step, camera); if (this.rule && this.rule.phase === 'laid' && P.clip === this.kit.rule) { this.penned(this.rule, P.ct); this.drafts.rules.draw(this.drafts.rules._step); } }

  think(dt, player, d) {
    const D = this.drafts, P = this.blank(), near = this.near;
    let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.9, 0.9);
    this.measureCd -= dt; this.ruleCd -= dt; this.reachCd -= dt;
    if (this.ink > 0 && this.mode !== 'stagger') this.ink = Math.max(0, this.ink - dt * 0.6);
    this.corrections(dt);
    let moving = 0;
    this.erase = near * 0.3;
    switch (this.mode) {
      case 'life': {
        if (this.arena) { moving = this.keepGround(dt, d); break; }
        if (D.hunting(this, d)) { leaveLife(this); if (this.T.measure) { this.enter('measure'); D.onMeasure(this); this.measureCd = 7 + Math.random() * 4; } else this.enter('stalk'); break; }
        if (d > 36) { leaveLife(this); this.enter('unsketch'); break; }
        moving = live(this, dt, player, d, P);
        break;
      }
      case 'stalk': {
        this.turn(dt, 5);
        if (!D.hunting(this, d)) { this.enter('life'); break; }
        const want = D.leashClamp(player.pos, this), tx = want.x - this.pos.x, tz = want.z - this.pos.z, td = Math.hypot(tx, tz);
        const T = this.T, sp = (d > 3 ? 1.8 : 1.15) * T.run, reach = T.measure ? 2.8 : 2.6;
        if (td > 1.5) { this.vel.set(tx / td * sp, 0, tz / td * sp); moving = 1; } else this.vel.multiplyScalar(0.8);
        P.lean = 0.1 * T.run;
        // on its guard as he comes near: lower, the worked hand up between them
        this.gd += ((d < 6.5 ? 1 : 0) - this.gd) * Math.min(1, dt * 4); P.guard = this.gd;
        // waiting its turn: round him, just out of reach, not on top of whoever is at him
        if (this.cd > 0.3 && d < 5.5 && D.company(this)) {
          const ux = (player.pos.x - this.pos.x) / (d || 1), uz = (player.pos.z - this.pos.z) / (d || 1), out = clamp((d - 3.4) * 1.4, -1.3, 1.1), rd = 0.95 * this.way;
          this.vel.x += (ux * out - uz * rd - this.vel.x) * Math.min(1, dt * 6); this.vel.z += (uz * out + ux * rd - this.vel.z) * Math.min(1, dt * 6); moving = 1;
        }
        const free = !D.leashBlocked(this.pos, player.pos, this), dy = Math.abs(player.pos.y - this.pos.y);
        if (T.measure && d > 5 && d < 14 && this.measureCd <= 0) { this.enter('measure'); D.onMeasure(this); this.measureCd = 7 + Math.random() * 5; }
        else if (T.rule && this.ruleCd <= 0 && this.cd <= 0 && d > 2.6 && d < 8 && dy < 1.2 && free && D.attackSlot(this)) { this.begin('rule'); this.ruleCd = T.ruleCd * (0.8 + Math.random() * 0.5); }
        else if (T.reach && this.reachCd <= 0 && this.cd <= 0 && d > 3.6 && d < 7.5 && dy < 1.5 && free && D.attackSlot(this)) { this.begin('reach'); this.reachCd = T.reachCd * (0.8 + Math.random() * 0.5); }
        else if (d < reach && this.cd <= 0 && free && D.attackSlot(this)) this.begin(Math.random() < T.held ? 'held' : 'swipe');
        else if (d < reach && this.cd <= 0) { this.cd = D.full(this) ? 1.2 : 0.45; if (Math.random() < 0.4) this.way = -this.way; }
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
        // rears up; the line it means to draw shows grey in front of it, then turns (the tell) a fixed beat before it lands
        const held = this.pattern === 'held', base = 0.62 / this.T.wind, lead = TELL_LEAD - 0.08 / this.T.lunge;
        if (this.W == null) this.W = held ? base + 0.45 + Math.random() * 0.45 : base;
        // held: it waits for him to move first; if he dodges while it waits, it waits for him to come out of it
        if (held && !this.told && player.state === 'dodge') this.W = Math.max(this.W, this.t + lead + 0.28);
        this.vel.set(0, 0, 0);
        this.turn(dt, held && !this.told ? 6 : 8);
        if (!this.told && this.t >= this.W - lead) { this.told = true; this.toldT = this.t; D.onTell(this); }
        this.stroke(P, 0, this.t, this.told ? lead : base - lead);
        if (held && !this.told && this.t > base * 0.8) P.tremble = 1;
        // a held stroke follows him out of a dodge thrown too early: the lunge reaches as far as he went
        if (this.t >= this.W) { this.lungeMul = held ? clamp((d - 1.5) / 1.0, 1, 3) : 1; this.enter('strike'); this.strikeDir = this.yaw; D.onLunge(this); }
        break;
      }
      case 'strike': {
        const k = clamp(this.t / (0.34 / this.T.lunge), 0, 1);
        this.stroke(P, 1, this.t, 0.34 / this.T.lunge);
        const sp = 6.5 * this.T.lunge * (this.lungeMul || 1) * (1 - k * 0.7);
        this.vel.set(Math.sin(this.strikeDir) * sp, 0, Math.cos(this.strikeDir) * sp);
        P.going = 0.04 + 0.34 / this.T.lunge * ((1 - k) - 0.35 * (1 - k * k)) / (1 - k * 0.7);       // how long it has left to travel, at this speed: where to put its feet
        if (!this.hurtDone && this.t > 0.08 / this.T.lunge && this.t < 0.28 / this.T.lunge && d < 2.0 * Math.max(1, this.scale / 0.92) && Math.abs(player.pos.y - this.pos.y) < 1.6) {
          this.hurtDone = true; D.hurtPlayer(this, this.T.dmg * (this.pattern === 'held' ? 1.2 : 1), this.T.heavy ? 8 : 6);
        }
        if (k >= 1) this.enter('recover');
        break;
      }
      case 'rule': {
        // down on its haunches, the worked hand flat on the ground, the dead arm braced across it: a straightedge
        const T = this.T, lay = 0.62 / T.wind, press = lay + 0.42 / T.wind;
        this.vel.multiplyScalar(0.6);
        if (!this.told) this.turn(dt, 4);
        this.ruling(P, this.t, lay, press); P.rule = ease(clamp(this.t / 0.4, 0, 1)); P.push = this.t > press ? ease(clamp((this.t - press) / 0.35, 0, 1)) : 0;
        if (!this.rule && this.t > 0.22) this.rule = D.rules.lay(this, this.yaw, { hw: T.hw, speed: T.heavy ? 6.2 : 7, max: T.heavy ? 11 : 9.5, dmg: T.heavy ? 18 : 14, at: this.ruleAt }), this.penned(this.rule, 0);
        const r = this.rule;
        if (r && r.phase === 'laid') { const dx = Math.sin(this.yaw), dz = Math.cos(this.yaw); r.dx = dx; r.dz = dz; r.px = -dz; r.pz = dx; r.ox = this.pos.x + dx * 0.9; r.oz = this.pos.z + dz * 0.9; r.oy = this.pos.y; }
        if (!this.told && this.t >= lay) { this.told = true; if (r) D.rules.press(r); D.onTell(this); }
        if (r && r.phase === 'pressed' && this.t >= press) D.rules.release(r);
        if (this.t >= press + 0.6) { this.rule = null; this.enter('recover'); this.recoverFor = 1.1; }
        break;
      }
      case 'reach': {
        // the worked arm drawn back, low; a line from the hand to him; then the hand sent along the line
        const T = this.T, W = 0.78 / T.wind, lead = TELL_LEAD - 0.12;
        this.vel.set(0, 0, 0);
        if (!this.told) { this.turn(dt, 7); this.reachLen = Math.min(d + 0.9, 8.5); }
        P.clip = REACH;
        if (!this.told && this.t >= W - lead) { this.told = true; this.toldT = this.t; this.reachYaw = this.yaw; D.onTell(this); }
        P.ct = this.t >= W ? 0.78 + this.t - W : this.told ? 0.6 + 0.18 * clamp((this.t - this.toldT) / lead, 0, 1) : 0.6 * clamp(this.t / (W - lead), 0, 1);
        if (this.t >= W) {
          const u = this.t - W, out = clamp(u / 0.16, 0, 1), back = clamp((u - 0.3) / 0.28, 0, 1);
          const prev = this.reachE; this.reachE = this.reachLen * ease(out) * (1 - ease(back));
          P.reach = this.reachE; P.aimK = ease(clamp(u / 0.05, 0, 1)) * (1 - ease(clamp((back - 0.5) * 2, 0, 1))); P.ax = Math.sin(this.reachYaw); P.ay = -0.04; P.az = Math.cos(this.reachYaw);
          if (out < 1 && prev === 0) D.onReach(this);
          // the hand along the line: does it pass through him?
          if (!this.hurtDone && out <= 1 && back === 0) {
            const fx = Math.sin(this.reachYaw), fz = Math.cos(this.reachYaw), ex = player.pos.x - this.pos.x, ez = player.pos.z - this.pos.z;
            const a = ex * fx + ez * fz, b = Math.abs(ex * fz - ez * fx), sh = this.pos.y + 1.55 * this.scale;
            if (b < 0.55 && a > prev - 0.4 && a < this.reachE + 0.35 && player.pos.y < sh + 0.4 && player.pos.y + 1.7 > sh - 0.6) { this.hurtDone = true; D.hurtPlayer(this, T.heavy ? 14 : 10, 5); }
          }
          if (back >= 1) { this.reachE = 0; this.enter('recover'); this.recoverFor = 0.9; }
        }
        break;
      }
      case 'recover': {
        // after a stroke it is open: the longer the stroke, the longer it takes to gather itself
        const RF = this.recoverFor || 0.75;
        if (this.pattern === 'swipe' || this.pattern === 'held') this.stroke(P, 2, this.t, RF);
        else if (this.pattern === 'reach') { P.clip = REACH; P.ct = 1.36 + 0.9 * clamp(this.t / RF, 0, 1); }
        P.lean = 0.3 * Math.max(0, 1 - this.t); if (this.pattern === 'rule') P.rule = 1 - ease(clamp(this.t / RF, 0, 1));
        const R = this.T.retreat;
        if (R && this.t < R) {                     // a gesture darts back out of reach after it strikes
          const ax = this.pos.x - player.pos.x, az = this.pos.z - player.pos.z, al = Math.hypot(ax, az) || 1;
          this.vel.set(ax / al * 3.6, 0, az / al * 3.6); moving = 1;
        } else this.vel.multiplyScalar(0.8);
        if (this.t > Math.max(RF, R)) { this.enter('stalk'); this.recoverFor = 0; this.cd = (1.1 + Math.random() * 0.8) * (R ? 0.7 : 1); }
        break;
      }
    }
    this.walkPhase += dt * 6.2 * (moving ? (this.mode === 'life' ? 0.75 : 1) : 0.25);
    P.phase = this.walkPhase; P.amp = moving;
    return P;
  }

  /** Set down away from the Margin (drafts.spawn), with nothing alarmed: back to where it sleeps, and down to sleep. */
  keepGround(dt, d) {
    const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z, hd = Math.hypot(hx, hz);
    if (this.drafts.hunting(this, d)) { this.enter(this.T.measure ? 'measure' : 'stalk'); this.measureCd = 7; return 0; }
    if (hd > 0.6) { this.faceYaw = Math.atan2(hx, hz); this.turn(dt, 3); this.vel.set(hx / hd * 1.2, 0, hz / hd * 1.2); return 1; }
    this.vel.multiplyScalar(0.7);
    if (this.t > 4) this.enter('unsketch');
    return 0;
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
    if (this.pattern === 'rule' && this.mode === 'recover') { const C = CLIPS[RULED]; P.clip = this.kit.rule; P.ct = C.up + (C.end - C.up) * clamp(this.t / (this.recoverFor || 1), 0, 1); }   // up off the ground
    this.resetPose();
    const J = this.J, M = this.motion, t = P.t || 0, amp = P.amp || 0, sw = M.sw, cr = P.crouch || 0;
    const W = P.windup || 0, K = P.strike || 0, ST = P.stagger || 0, MS = P.measure || 0;
    // a long lope: hips rolling, the head carried forward and low, the arms hanging and swinging late
    J.pelvis.position.y = 1.22 - 0.46 * cr + 0.05 * (1 - Math.min(1, Math.abs(sw))) * amp;
    J.pelvis.rotation.y = -sw * 0.16; J.pelvis.rotation.z = sw * 0.05;
    J.spine.rotation.x = 0.16 + 0.6 * cr + (P.lean || 0);
    J.chest.rotation.x = 0.14 + 0.25 * cr; J.chest.rotation.y = sw * 0.28; J.chest.rotation.z = 0.05 * Math.sin(t * 0.8 + this.seed);
    J.neck.rotation.x = 0.42 + 0.3 * cr;
    J.head.rotation.x = -0.42 + (P.headX || 0); J.head.rotation.z = 0.18 * Math.sin(t * 0.55 + this.seed) + (P.tilt || 0); J.head.rotation.y = P.look || 0;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const late = M.late;
      J['hip' + side].rotation.x = -sw * 0.75 * s - 0.6 * cr; J['hip' + side].rotation.z = s * 0.04;
      J['kn' + side].rotation.x = 0.18 + 1.6 * cr;
      J['ank' + side].rotation.x = -(J['hip' + side].rotation.x + J['kn' + side].rotation.x) * 0.6 + 0.1 * amp;
      J['sh' + side].rotation.x = late * 0.55 * s + 0.12 + 0.3 * cr; J['sh' + side].rotation.z = s * (0.1 + 0.05 * Math.sin(t * 1.3 + s));
      J['el' + side].rotation.x = -0.28 - 0.25 * amp - 0.7 * cr; J['wr' + side].rotation.x = -0.18 + 0.12 * Math.sin(t * 2.3 + s);
    }
    // the abandoned arm hangs a little dead; the worked hand never quite stops moving
    J.shL.rotation.z += 0.06; J.elL.rotation.x *= 0.5;
    J.wrR.rotation.z = -0.15 + 0.12 * Math.sin(t * 1.7); J.wrR.rotation.y = 0.2 * Math.sin(t * 1.1);
    const GU = P.guard || 0;
    if (GU > 0) {          // after him, and near: low on its legs, the worked hand up between them and never still, the dead arm trailed
      J.pelvis.position.y -= 0.12 * GU; J.spine.rotation.x += 0.16 * GU; J.chest.rotation.y -= 0.22 * GU; J.neck.rotation.x += 0.1 * GU; J.head.rotation.x -= 0.22 * GU;
      J.shR.rotation.x = lerp(J.shR.rotation.x, -0.75 + 0.1 * Math.sin(t * 1.9 + this.seed), GU); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.32, GU); J.elR.rotation.x = lerp(J.elR.rotation.x, -1.45 + 0.14 * Math.sin(t * 2.6), GU);
      J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0.35 + 0.25 * Math.sin(t * 3.1), GU); J.shL.rotation.x += 0.25 * GU; J.shL.rotation.z += 0.16 * GU;
    }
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
    const TR = P.tremble || 0;
    if (TR > 0) {          // held: the arm up and back, trembling, waiting
      const q = Math.sin(t * 37 + this.seed) * 0.06 + Math.sin(t * 23) * 0.04;
      J.shR.rotation.x += q * TR; J.elR.rotation.x += q * 1.4 * TR; J.wrR.rotation.z += q * 2 * TR; J.head.rotation.z += 0.02 * Math.sin(t * 29) * TR;
    }
    const RU = P.rule || 0, PU = P.push || 0;
    if (RU > 0) {          // the rule: down on its haunches, the worked hand flat on the ground ahead, the dead arm braced across it
      J.pelvis.position.y -= 0.5 * RU; J.spine.rotation.x = lerp(J.spine.rotation.x, 0.95, RU); J.chest.rotation.x = lerp(J.chest.rotation.x, 0.35, RU);
      J.chest.rotation.y = lerp(J.chest.rotation.y, 0, RU); J.neck.rotation.x = lerp(J.neck.rotation.x, -0.1, RU); J.head.rotation.x = lerp(J.head.rotation.x, -0.55, RU);
      for (const [side, sg] of [['L', 1], ['R', -1]]) {
        J['hip' + side].rotation.x = lerp(J['hip' + side].rotation.x, -1.45, RU); J['kn' + side].rotation.x = lerp(J['kn' + side].rotation.x, 2.1, RU);
        J['ank' + side].rotation.x = lerp(J['ank' + side].rotation.x, -0.6, RU); J['hip' + side].rotation.z = lerp(J['hip' + side].rotation.z, sg * 0.3, RU);
      }
      J.shR.rotation.x = lerp(J.shR.rotation.x, -0.9 - 0.75 * PU, RU); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.15, RU); J.elR.rotation.x = lerp(J.elR.rotation.x, -0.1, RU); J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0.9, RU);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -0.8, RU); J.shL.rotation.z = lerp(J.shL.rotation.z, -0.45, RU); J.elL.rotation.x = lerp(J.elL.rotation.x, -0.9, RU);
    }
    const CO = P.coil || 0, RE = P.reach || 0;
    if (CO > 0) {          // the long arm, drawn back: low, wound away, the elbow cocked behind it
      J.pelvis.position.y -= 0.18 * CO; J.spine.rotation.x = lerp(J.spine.rotation.x, 0.5, CO); J.chest.rotation.y = lerp(J.chest.rotation.y, -0.75, CO);
      J.shR.rotation.x = lerp(J.shR.rotation.x, 0.75, CO); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.35, CO); J.elR.rotation.x = lerp(J.elR.rotation.x, -1.9, CO); J.wrR.rotation.x = lerp(J.wrR.rotation.x, -0.3, CO);
      J.hipL.rotation.x = lerp(J.hipL.rotation.x, -0.7, CO); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.9, CO); J.hipR.rotation.x = lerp(J.hipR.rotation.x, 0.35, CO);
      J.shL.rotation.x = lerp(J.shL.rotation.x, -0.5, CO);
    }
    if (RE > 0) {          // and sent: the arm straight at him, the hand going on along the line by itself
      const k = clamp(RE / 1.2, 0, 1), base = (this.plan.joints.find((j) => j.n === 'wrR').pos[1]);
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.35, k); J.chest.rotation.y = lerp(J.chest.rotation.y, 0.25, k);
      J.shR.rotation.x = lerp(J.shR.rotation.x, -1.5, k); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.12, k); J.elR.rotation.x = lerp(J.elR.rotation.x, 0, k); J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0, k);
      J.wrR.position.y = base - Math.max(0, RE - 1.15 * this.scale) / this.scale;
      J.hipL.rotation.x = lerp(J.hipL.rotation.x, -0.9, k); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.7, k);
    }
    for (const [jn, rx, rz, k] of this.offs || []) { const e = ease(clamp(k, 0, 1)); J[jn].rotation.x += rx * e; J[jn].rotation.z += rz * e; }
  }

  /**
   * What it means to draw, drawn before it is drawn (the tells): the swipe's arc in front of it, grey while it
   * winds (trembling and redrawn when held), terracotta once decided; the long arm's line from its hand to him;
   * once sent, the stretched arm as two construction lines. (The rule's line is drawn by rules.js.)
   */
  tellLines(seg, bold, T) {
    const m = this.mode;
    if (m === 'windup' || (m === 'strike' && !this.hurtDone && this.t < 0.2)) {
      const R = T[4], F = T[5], s = this.scale, y0 = this.pos.y + 1.15 * s, told = this.told;
      const yw = m === 'strike' ? this.strikeDir : this.yaw;
      F.set(Math.sin(yw), 0, Math.cos(yw)); R.set(F.z, 0, -F.x);
      const held = this.pattern === 'held' && !told, w = held ? 0.06 : 0.012, k = told ? 1 : clamp(this.t / 0.3, 0, 1);
      const lash = this.kit && this.kit.swipe === LASH ? -1 : 1, N = 10, col = told ? TERRA : GHOST;
      let px = 0, py = 0, pz = 0;
      for (let i = 0; i <= N; i++) {
        const a = i / N, u = -1 + 2 * a;          // from high on the worked side, down and across
        if (a > k) break;
        const reach = (0.85 + 0.45 * (1 - u * u)) * s, side = 0.95 * u * s, h = 0.75 * u * s * lash;
        const x = this.pos.x + F.x * reach + R.x * side, y = y0 - h, z = this.pos.z + F.z * reach + R.z * side;
        if (i) (told ? bold : seg)(px, py, pz, x, y, z, w, col);
        px = x; py = y; pz = z;
      }
      if (told) {           // the head of the stroke: an arrow-tick where it will land
        const x = px, y = py, z = pz;
        seg(x, y, z, x - R.x * 0.18 * s + F.x * 0.1, y + 0.12 * s, z - R.z * 0.18 * s + F.z * 0.1, 0.004, TERRA);
        seg(x, y, z, x - R.x * 0.2 * s - F.x * 0.12, y - 0.02, z - R.z * 0.2 * s - F.z * 0.12, 0.004, TERRA);
      }
    } else if (m === 'reach') {
      const hand = this.handPos(), told = this.told, yw = told ? this.reachYaw : this.yaw, L = this.reachLen || 5;
      const fx = Math.sin(yw), fz = Math.cos(yw), y = this.pos.y + 1.4 * this.scale;
      if (this.reachE <= 0) {   // coiled: the line from its hand to him, dashed grey, then solid terracotta
        const sx = this.pos.x + fx * 0.6, sz = this.pos.z + fz * 0.6;
        const grow = told ? 1 : clamp(this.t / 0.4, 0, 1);
        for (let d = 0; d < L * grow; d += told ? 0.5 : 0.36) {
          const e = Math.min(L * grow, d + (told ? 0.5 : 0.22));
          (told ? bold : seg)(sx + fx * d, y, sz + fz * d, sx + fx * e, y, sz + fz * e, told ? 0.006 : 0.004, told ? TERRA : CONS);
        }
      } else this.stretched(seg, T, hand, fx, fz);
    }
  }
  /** Sent: the forearm stretched to the hand, as construction. */
  stretched(seg, T, hand, fx, fz) {
    const el = T[3].setFromMatrixPosition(this.J.elR.matrixWorld);
    const R = T[4].set(fz, 0, -fx).multiplyScalar(0.04 * this.scale);
    for (const sg of [1, -1]) seg(el.x + R.x * sg, el.y, el.z + R.z * sg, hand.x + R.x * sg * 0.6, hand.y, hand.z + R.z * sg * 0.6, 0.004, CONS);
    for (let d = 0.6; d < el.distanceTo(hand) - 0.2; d += 0.7) { const p = T[2].copy(hand).sub(el).normalize().multiplyScalar(d).add(el); seg(p.x - R.x * 1.3, p.y - 0.04, p.z - R.z * 1.3, p.x + R.x * 1.3, p.y + 0.04, p.z + R.z * 1.3, 0.003, CONS); }
  }

  /** A fast stroke smears: the hand's way through the air, drawn behind it as a sheaf of strokes that thins toward the tail. */
  smear(seg) {
    const M = this.motion, t = M.trail, n = M.trailN; if (n < 2 || M.smear <= 0) return;
    for (let i = 0; i < n - 1; i++) {
      const a = i * 6, b = a + 6, c = Math.max(0, a - 6), e = Math.min((n - 1) * 6, b + 6), w = 5 - i; if (w <= 0 || Math.hypot(t[a] - t[b], t[a + 1] - t[b + 1], t[a + 2] - t[b + 2]) < 0.06) continue;
      for (let q = 0; q < w; q++) {              // from the fingertips in toward the wrist
        const k = q / 5; let px = 0, py = 0, pz = 0;
        for (let s = 0; s <= 3; s++) {
          const u = s / 3, u2 = u * u, u3 = u2 * u, h0 = -0.5 * u3 + u2 - 0.5 * u, h1 = 1.5 * u3 - 2.5 * u2 + 1, h2 = -1.5 * u3 + 2 * u2 + 0.5 * u, h3 = 0.5 * u3 - 0.5 * u2;
          const at = (o) => (t[c + o] + (t[c + 3 + o] - t[c + o]) * k) * h0 + (t[a + o] + (t[a + 3 + o] - t[a + o]) * k) * h1 + (t[b + o] + (t[b + 3 + o] - t[b + o]) * k) * h2 + (t[e + o] + (t[e + 3 + o] - t[e + o]) * k) * h3;
          const x = at(0), y = at(1), z = at(2); if (s) seg(px, py, pz, x, y, z, 0.014, q ? CONS : INK); px = x; py = y; pz = z;
        }
      }
    }
  }

  /** Measuring: a sight line from its eye past its thumb to what it measures (and the height of it, bracketed); tracing: the line it has drawn. */
  extraLines(seg, bold, ring, circle, T) {
    this.tellLines(seg, bold, T); this.smear(seg);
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
