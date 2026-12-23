// The Corrected: three tries at one figure, drawn over each other, and none of them ever let stand (the Blank's far
// middle, low/sites/blank/fight.js, which gives it its ground).
//
// The Sitter was drawn once and held still. This one was never held to anything: somebody drew it, saw it was wrong, and
// drew it again on top without rubbing the first one out, and again. Only one of its tries is inked at any moment, and
// that is the one that is there; the others are lines, a beat behind it, a little to one side. It fights by changing its
// mind about which one it is, and about the ground:
//
//   the stroke, again   it strikes; then it is one of the others, somewhere else about him, and strikes from there, once
//                       for every try it has left. Each stroke shows as every Draft's does (turn any of them, or dodge)
//   the rule            down on its haunches, a line across the whole ground, pushed at him (jump it, or dodge); with two
//                       tries left the other one rules a second line, crosswise, a beat later
//   the rub             the heel of its hand to the page: squares go grey, then go. Be off them
//   the lane            it sights along its arm at him, and two walls are ruled up either side of the line; then the arm
//                       comes down the lane, along the ground (step out of the end, over a wall, or turn it; blows and
//                       the ray bring a wall down)
//   itself, again       it rubs itself out and draws itself far off, mending as it goes: the ray stops that, or any blow
//
// A line he writes through it holds it, for a while. When its first strength goes, it gives one try up; when the second
// goes, another; and what it gave up stays given up, however he comes apart, till he rests somewhere else (host.kept). The last try does not correct itself any more. It stands, with one arm not done, and does nothing at
// all, until he puts one line through it (or drives the ink home with his hands). Then it is finished.
//
// Everything about the ground goes through `host`: solid(x, z), rub(who), lane(who), clear(), spot(...), felled().

import { Scrawl } from './scrawl.js';
import { SCRAWL } from './anatomy.js';
import { clamp, lerp, ease, CONS, TERRA, TELL_LEAD } from './draft.js';
import { cue } from './cues.js';
import { NOTES, KINDS } from './notes.js';

export const CORRECTED = {
  ...SCRAWL, kind: 'corrected', scale: 2.05, hp: 40, paper: '#efe4cb', accent: '#b4532f', tone: 0.06, annotate: true,
  tempo: { run: 1, wind: 0.74, lunge: 0.95, measure: false, retreat: 0, held: 0, reach: false, rule: false, dmg: 14, heavy: true, hw: 4.4 },
};
NOTES.corrected = 'There are three of it in the one place, and they do not agree. Only one is inked at a time. The others hang about it a beat late, and when I thought I had it, it was one of the others.';
NOTES['corrected-ground'] = 'It corrects the page the way it corrects itself. Where it leans the heel of its hand the squares go grey, and then they are not there.';
NOTES['corrected-last'] = 'Two tries it gave up. The third stopped changing. It stood with one arm not done and waited, and it was the first Draft I had seen that was not trying to be something else.';
NOTES['corrected-done'] = 'I put one line through it and it took it. It is stone from the feet up now, as good as anything they finished, and it looks out over the written land.';
KINDS.splice(6, 0, { id: 'corrected', name: 'The Corrected', sub: 'three tries at one figure', notes: ['corrected', 'corrected-ground', 'corrected-last', 'corrected-done'] });

const LAG = 9;                                        // how many redraws back the others may be
const QUEUE = [['chain', 'rub', 'lane', 'chain', 'rule'], ['rule', 'again', 'chain', 'lane', 'rub', 'chain']];

/** What carries its weight, on top of the shared poses (scrawl.js): every one 0..1, so the tries that follow it a beat late
 *  carry it too.
 *    dip    it sinks before it rises          back   on its hind leg, turned away from what it will hit
 *    rise   drawn up, all of it, on the beat that decides                step   the front foot thrown out and landed on
 *    over   the blow carried past where it was meant to stop, the head after it
 *    lift   the worked hand high and flat, over the page                 rock   its whole back behind the heel of its hand
 *    bear   how heavily it walks                                         drag   the sent arm hauled home, the body hung off it */
function weight(J, P) {
  const d = P.dip || 0, b = P.back || 0, u = P.rise || 0, st = P.step || 0, o = P.over || 0, l = P.lift || 0, r = P.rock || 0, w = P.bear || 0, g = P.drag || 0;
  if (w > 0) { const f = Math.abs(Math.sin(P.phase || 0)), sw = Math.sin(P.phase || 0); J.pelvis.position.y -= 0.1 * w * (1 - f) ** 2; J.pelvis.rotation.z += 0.07 * sw * w; J.spine.rotation.z -= 0.09 * sw * w; J.chest.rotation.x += 0.1 * w * (1 - f) ** 2; J.shL.rotation.x += 0.18 * w * Math.sin((P.phase || 0) - 1.5); }
  if (d > 0) { J.pelvis.position.y -= 0.2 * d; J.spine.rotation.x += 0.26 * d; J.head.rotation.x -= 0.1 * d; for (const s of SIDES) { J['hip' + s].rotation.x -= 0.42 * d; J['kn' + s].rotation.x += 0.8 * d; J['ank' + s].rotation.x -= 0.36 * d; } J.shL.rotation.x += 0.4 * d; }
  if (b > 0) { J.pelvis.position.z -= 0.24 * b; J.pelvis.position.y -= 0.1 * b; J.pelvis.rotation.y -= 0.34 * b; J.head.rotation.y += 0.5 * b; J.hipR.rotation.x += 0.16 * b; J.knR.rotation.x += 0.3 * b; J.hipL.rotation.x -= 0.42 * b; J.knL.rotation.x += 0.12 * b; J.ankL.rotation.x -= 0.18 * b; J.shL.rotation.x -= 0.5 * b; J.shL.rotation.z += 0.25 * b; }
  if (u > 0) { J.pelvis.position.y += 0.1 * u; J.spine.rotation.x -= 0.16 * u; J.knL.rotation.x *= 1 - 0.5 * u; J.knR.rotation.x *= 1 - 0.4 * u; J.elR.rotation.x += 0.55 * u; J.shR.rotation.x -= 0.12 * u; J.ankR.rotation.x += 0.35 * u; }
  if (st > 0) { J.pelvis.position.z += 0.36 * st; J.pelvis.position.y -= 0.24 * st; J.pelvis.rotation.y += 0.3 * st; J.hipL.rotation.x -= 0.2 * st; J.knL.rotation.x += 0.3 * st; J.ankL.rotation.x += 0.2 * st; J.hipR.rotation.x += 0.75 * st; J.knR.rotation.x += 0.12 * st; J.ankR.rotation.x += 0.5 * st; }
  if (o !== 0) { J.chest.rotation.y += 0.5 * o; J.spine.rotation.x += 0.22 * o; J.spine.rotation.z -= 0.16 * o; J.shR.rotation.z += 0.5 * o; J.shR.rotation.x += 0.4 * o; J.head.rotation.x += 0.28 * o; J.shL.rotation.x += 0.5 * o; }
  if (l > 0) { J.shR.rotation.x = lerp(J.shR.rotation.x, -2.7, l); J.shR.rotation.z = lerp(J.shR.rotation.z, 0.1, l); J.elR.rotation.x = lerp(J.elR.rotation.x, -0.35, l); J.wrR.rotation.x = lerp(J.wrR.rotation.x, 0.9, l); J.spine.rotation.x -= 0.4 * l; J.head.rotation.x += 0.35 * l; }
  if (r !== 0) { J.pelvis.position.z += 0.16 * r; J.spine.rotation.x += 0.12 * r; J.chest.rotation.y += 0.16 * r; J.head.rotation.x += 0.05 * r; J.hipL.rotation.x -= 0.12 * r; J.hipR.rotation.x -= 0.12 * r; }
  if (g > 0) { J.pelvis.position.z -= 0.2 * g; J.pelvis.position.y -= 0.16 * g; J.spine.rotation.x += 0.1 * g; J.chest.rotation.y -= 0.35 * g; J.knL.rotation.x += 0.3 * g; J.knR.rotation.x += 0.35 * g; J.hipR.rotation.x -= 0.2 * g; }
}
const SIDES = ['L', 'R'], bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI)), up = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));

/** One of the tries that is not the inked one: only its lines, posed from what the inked one did a moment ago. */
class Try extends Scrawl {
  constructor(D, x, z, id) { super(D, x, z, id, CORRECTED); this.mode = 'stalk'; this.erase = 1; this.gone = false; this.sx = x; this.sz = z; this.fix.fill(-1.6); this.plan = { ...this.plan, ring: false, annotate: false }; this.want = 0; }
  syncGround() { }
  pose(P) { if (P.reach > 2.3) P.reach = 2.3; super.pose(P); weight(this.J, P); }      // (its arm goes no further than an arm does: only the inked one's is sent)
  drive(dt, P, step, camera, y) {
    this.erase += clamp(this.want - this.erase, -dt * 3.2, dt * 4); this.pos.y = y; this.fix.fill(-1.6);
    const on = this.erase < 0.98; this.lines.visible = on; this.mesh.visible = this.hull.visible = false;
    if (on && step !== this._step) { this._step = step; this.redraw(P, step, camera); this.lmat.opacity = 0.78 * (1 - this.erase); }
  }
}

export class Corrected extends Scrawl {
  constructor(drafts, x, z, id, host) {
    super(drafts, x, z, id, CORRECTED); this.host = host; this.poise = 6; this.bodyR = 0.55; this.boost = 0.12;
    this.tries = [new Try(drafts, x, z, id + 1), new Try(drafts, x, z, id + 2)]; for (const t of this.tries) drafts.group.add(t.group);
    this.hist = Array.from({ length: LAG }, () => ({})); this.hi = 0; this._z = { crouch: 1 }; this.start();
  }
  /** As it is when he comes to it: with as many tries as it had left the last time (host.kept). */
  start() { this.phase = this.host && this.host.kept ? this.host.kept() : 0; this.qi = 0; this.left = 2 - this.phase; this.maxHp = this.plan.hp; this.hp = this.maxHp; this.chain = 0; this.heldCd = 0; this.steady = 0; this.inks = 0; this.tryOut = 0; this.away = 0; for (const t of this.tries || []) { t.want = 1; t.erase = 1; } }
  get heavy() { return true; }
  get threat() { return super.threat || (this.mode === 'arm' && this.told && !this.hurtDone); }
  get committed() { return super.committed || this.mode === 'arm'; }
  get state() { return this.alive ? 'standing' : 'down'; }

  // ---------------------------------------------------------------- what happens to it
  /** It is never bound and never undone: a line holds it; its strength going, it gives up a try. */
  enter(m) {
    if (m === 'bound') {
      if (this.phase === 2 && this.mode === 'still') { this.finish(); return; }
      if (['amend', 'sketch', 'draw', 'unsketch', 'finished'].includes(this.mode)) return;
      this._drop(); this.holdFor = this.heldCd > 0 ? 0.9 : 3.2; this.heldCd = 9; m = 'held';
    } else if (m === 'inked') { this.giveUp(); return; }
    else if (m === 'stagger') this._drop();
    if (this.mode === 'stagger' && m === 'stalk') { this.steady = 4.5; this.mustCd = 0.1; }      // on its feet again, and it will have its turn
    super.enter(m); if (this.mustCd) { this.cd = this.mustCd; this.mustCd = 0; }
  }
  _drop() { this.chain = 0; this.reachE = 0; if (this.rule) { this.drafts.rules.cancel(this.rule); this.rule = null; } if (this.rule2) { this.drafts.rules.cancel(this.rule2); this.rule2 = null; } if (this.host.drop) this.host.drop(); }
  drawn() { this.enter('stalk'); this.cd = 0.7; }
  mend() { super.mend(); this.boost = 0.12; }
  revive() { super.revive(); this.start && this.start(); }

  strike(point, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    if (!ray && !this.reaches(point)) return false;
    const D = this.drafts;
    if (this.mode === 'still') {                      // the last one: every blow drives the ink further in
      if (this.t < 0.8) return true;
      this.flash = 1; this.inks += ray ? 0.5 : power >= 1.75 ? 1.5 : 1; this.ink = Math.min(1.6, this.inks * 0.35); D.onHit(this, point, ray); if (this.inks >= 4) this.finish(); return true;
    }
    if (this.mode === 'amend' || this.mode === 'draw') { this.flash = Math.max(this.flash, 0.4); D.onHit(this, point, ray); return true; }
    if (this.mode === 'again') {                      // caught drawing itself: all of it comes loose
      this.hp -= ray ? 1.2 : power; D.onHit(this, point, ray); this.erase = Math.min(this.erase, 0.35);
      if (this.hp <= 0.05) { this.giveUp(); return true; }
      this.broken = true; this.staggerFor = 1.8; this.enter('stagger'); this.vel.set(0, 0, 0); D.onBreak(this, dx, dz); return true;
    }
    if (this.away > 1) power *= 0.25;                 // from off its ground he can hardly mark it
    // reeling, it takes what comes but is not knocked down over and over; just up from it, only its own stroke turned moves it
    const open = this.mode === 'stagger', turned = this.committed && this.told && !this.hurtDone && !this.unparry && !ray;
    if (open || (this.steady > 0 && !turned && this.mode !== 'held')) {
      this.hp -= (ray ? 1.6 * power / 2.2 : power) * (open ? 1.25 : 0.8); this.flash = 1; const pi = this.nearestPart(point), local = point.clone().applyMatrix4(this._inv.copy(this.parts[pi]).invert());
      if (ray) { this.wound.part = pi; this.wound.local.copy(local); this.mats.uniforms.uWound.value.copy(point); } else this.tear(pi, local, Math.min(0.2, 0.05 + 0.03 * power));
      if (open) D.onHit(this, point, ray); else D.onGuard(this, point, ray); if (this.hp <= 0.05) this.giveUp(); return true;
    }
    return super.strike(point, dx, dz, this.mode === 'held' ? power * 1.5 : power, ray);
  }

  giveUp() {
    const D = this.drafts, A = D.app; this._drop(); this.hp = this.maxHp; this.phase++; this.qi = 0; this.heldCd = 3; this.ink = 1.2; this.flash = 1; this.vel.set(0, 0, 0);
    A.hitStop = Math.max(A.hitStop || 0, 0.12); A.slowMo = Math.max(A.slowMo || 0, 0.6); A.cam.shake = Math.max(A.cam.shake, 0.08); if (A.post) A.post.pulse('erase', 0.8); A.sound.unmake(this.pos);
    this.left = this.phase === 1 ? 1 : 0; super.enter('amend'); this.host.gave(this.phase);
  }
  finish() {
    const D = this.drafts, A = D.app, c = A.controller; if (this.mode === 'finished') return;
    this.faceYaw = this.restYaw = 0; this.faceYaw = Math.atan2(c.pos.x - this.pos.x, c.pos.z - this.pos.z); super.enter('finished'); this.flash = 1; this.hp = this.maxHp; this.vel.set(0, 0, 0);
    A.sound.ink(this.pos, true); if (A.post) A.post.pulse('memory', 1); A.slowMo = Math.max(A.slowMo || 0, 0.9); A.input.rumble(0.7, 0.5, 400); D.note('corrected-done'); this.host.felled();
  }

  // ---------------------------------------------------------------- what it does
  syncGround() { this.pos.y = this.host ? this.host.level : this.pos.y; }

  common(dt, d) {
    const D = this.drafts;
    if (this.mode === 'sketch') { this.erase = 1; this.ink = 0; if (this.arena && this.arena.alarm > 0.9 && this.t > 0.4 && D.time > (D.calmUntil || 0)) { this.start(); if (this.phase === 2) { const s = this.host.middle(); this.pos.x = s.x; this.pos.z = s.z; this.yaw = 0; super.enter('still'); D.onWake(this); this.host.woke(); this.host.still(); return this.blank({ crouch: 1 }); } super.enter('draw'); D.onWake(this); this.host.woke(); } return this.blank({ crouch: 1 }); }
    if (this.mode === 'draw') {                       // each try gets up in turn, and the last one stays
      const k = clamp(this.t / 3.0, 0, 1), u = (k * 3) % 1; this.erase = k < 1 ? (k < 0.667 ? 0.25 + 0.75 * Math.abs(1 - 2 * u) : 1 - ease(u)) : 0; this.turn(dt, 3);
      if (this.tryOut < this.left && k > 0.33 * (this.tryOut + 1)) { const t = this.tries[this.tryOut++]; t.pos.copy(this.pos); t.yaw = this.yaw; t.want = 0; D.onCorrect(this); D.app.sound.scratch(this.pos, 1); }
      if (k >= 1) { this.tryOut = 0; this.drawn(); }
      return this.blank({ crouch: 0.75 * (1 - ease(clamp(k * 1.2 - 0.1, 0, 1))) });
    }
    if (this.mode === 'unsketch') { for (const t of this.tries) t.want = 1; if (this.t > 1.2) this.start(); }
    return super.common(dt, d);
  }

  think(dt, player, d) {
    const D = this.drafts, H = this.host; this.heldCd = Math.max(0, this.heldCd - dt); this.steady = Math.max(0, this.steady - dt); this.player = player;
    if (this.mode === 'life' || this.mode === 'measure') super.enter('stalk');
    // off its ground: it mends, and after a while lies down again
    this.away = H.off(player.pos) ? this.away + dt : 0;
    if (this.away > 1 && this.phase < 2) { this.hp = Math.min(this.maxHp, this.hp + dt * 1.2); if (this.away > 14 && this.mode === 'stalk') { super.enter('unsketch'); H.clear(); return this.blank(); } }
    if (this.mode === 'windup' || this.mode === 'strike' || this.mode === 'rule') {
      const was = this.mode, P = super.think(dt, player, d);
      if (was === 'windup') {                        // sinks, winds back on to its hind leg, and is drawn up tall on the beat that decides
        const q = this.t; P.dip = bump(q, 0, 0.36); P.back = up(q, 0.14, 0.62); P.rise = this.told ? up(D.time - (this.tellT ?? D.time), 0, 0.09) : 0;
      } else if (was === 'strike' && this.mode === 'strike') {
        const q = this.t; P.back = 1 - up(q, 0, 0.1); P.step = up(q, 0.02, 0.17); P.over = up(q, 0.16, 0.34); this._foot(q, dt, 0.14, 0.02);
      } else if (was === 'strike') { P.strike = P.step = P.over = 1; }
      else if (this.mode === 'rule') {               // the hand up first, and brought down flat; then its back put into the push
        const q = this.t, laid = 0.84, press = 1.41; P.lift = bump(q, 0, 0.42); this._foot(q, dt, 0.36, 0.015); P.rock = q < press ? -0.8 * up(q, laid, press) : lerp(-0.8, 1.3, up(q, press, press + 0.22)); if (this.told && q < press) P.rock += 0.16 * Math.sin(q * 60);
      }
      if (was === 'rule') this._second();
      if (this.mode === 'recover') { if (this.chain > 0) { this.recoverFor = 0.5; } else this.recoverFor = was === 'rule' ? 1.2 : 1.35; }
      return P;
    }
    const P = this.blank(); let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.9, 0.9);
    if (this.ink > 0 && !['stagger', 'still', 'held'].includes(this.mode)) this.ink = Math.max(0, this.ink - dt * 0.6);
    this.erase = 0; let moving = 0;
    switch (this.mode) {
      case 'stalk': {
        this.corrections(dt); this.turn(dt, 3.5); moving = this._stalk(dt, player, d, P); break;
      }
      case 'recover': {
        this.vel.multiplyScalar(0.8); if (this.pattern === 'swipe') {               // it has thrown itself: it stays down over its foot a moment, then hauls itself up
          const q = this.t, e = this.chain > 0 ? 0.42 : 1.05, h = 1 - up(q, this.chain > 0 ? 0.08 : 0.26, e); P.strike = h; P.step = h; P.over = h * (1 + 0.22 * Math.sin(q * 9) * Math.exp(-q * 4)); P.dip = 0.5 * bump(q, e * 0.55, e + 0.25);
        } P.lean = 0.3 * Math.max(0, 1 - this.t); if (this.pattern === 'rule') P.rule = 1 - ease(clamp(this.t / this.recoverFor, 0, 1));
        if (this.t > (this.recoverFor || 1)) { if (this.chain > 0) this._other(player); else { super.enter('stalk'); this.recoverFor = 0; this.cd = this.phase ? 0.8 : 1.1; } }
        break;
      }
      case 'rub': {                                   // the heel of its hand to the page, back and forth
        this.vel.multiplyScalar(0.6); if (this.t < 0.5) this.turn(dt, 4); const k = ease(clamp(this.t / 0.45, 0, 1)) * ease(clamp((2.5 - this.t) / 0.4, 0, 1));
        { const s = Math.sin((this.t - 0.4) * 11); P.lift = bump(this.t, 0, 0.5); P.rule = k; P.push = 0.5 + 0.5 * s * k; P.rock = s * k * 0.9; P.look = 0; this._foot(this.t, dt, 0.42, 0.02); }
        if (!this.told && this.t > 0.4) { this.told = true; H.rub(this, player.pos); D.note('corrected-ground'); }
        if (Math.floor(this.t * 5) !== Math.floor((this.t - dt) * 5) && this.t > 0.4 && this.t < 2) D.app.sound.scratch(this.pos, 5);
        if (this.t > 2.5) { this.pattern = ''; super.enter('recover'); this.recoverFor = 0.7; }
        break;
      }
      case 'lane': {                                  // it sights along its arm; the walls are ruled up either side of the line
        this.vel.multiplyScalar(0.6); P.measure = ease(clamp(this.t / 0.4, 0, 1)); P.aim = -0.5; P.tilt = 0.25 * P.measure; P.back = 0.55 * P.measure; P.sweep = this.told ? 0.34 * Math.sin(Math.min(1, (this.t - 0.55) / 0.62) * Math.PI * 2) : 0;
        if (!this.told) this.turn(dt, 5);
        if (!this.told && this.t > 0.55) { this.told = true; this.laneYaw = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z); H.lane(this, player.pos, this.laneYaw); }
        if (this.t > 1.75) { this.told = false; this.tellT = null; this.unparry = false; this.reachE = 0; this.pattern = ''; super.enter('arm'); D.onWindup(this); }
        break;
      }
      case 'arm': {                                   // and the arm comes down it, along the ground
        const W = 0.95, lead = TELL_LEAD - 0.06; this.vel.set(0, 0, 0); if (!this.told) this.turn(dt, 3); this.reachLen = 12.5;
        P.coil = ease(clamp(this.t / 0.55, 0, 1)); P.dip = bump(this.t, 0, 0.4); P.back = up(this.t, 0.1, 0.6); P.lift = 0.9 * bump(this.t, -0.1, 0.42);      // (its hand goes up, and the walls with it)
         P.rise = this.told ? up(this.t, W - lead, W - lead + 0.09) : 0;
        if (!this.told && this.t >= W - lead) { this.told = true; this.reachYaw = this.yaw; D.onTell(this); }
        if (this.t >= W) {
          const u = this.t - W, out = clamp(u / 0.24, 0, 1), back = clamp((u - 0.5) / 0.4, 0, 1), prev = this.reachE; this.reachE = this.reachLen * ease(out) * (1 - ease(back)); P.coil = P.rise = P.dip = 0; P.back = 1 - up(u, 0, 0.12); P.step = up(u, 0, 0.16) * (1 - up(u, 0.5, 0.9)); P.over = 0.5 * up(u, 0.1, 0.26) * (1 - up(u, 0.45, 0.7)); P.drag = bump(u, 0.46, 0.98); this._foot(u, dt, 0.12, 0.03);
          // its hand goes down on to the page in front of it and along it: the arm is held at where the hand has got to
          { const e = this.J.shR.matrixWorld.elements, gx = this.pos.x + Math.sin(this.reachYaw) * Math.max(1.5, this.reachE), gz = this.pos.z + Math.cos(this.reachYaw) * Math.max(1.5, this.reachE), hx = gx - e[12], hy = this.pos.y + 0.3 - e[13], hz = gz - e[14], l = Math.hypot(hx, hy, hz) || 1;
            P.reach = l * Math.min(1, u / 0.05); P.ax = hx / l; P.ay = hy / l; P.az = hz / l; P.aimK = up(u, 0, 0.07) * (1 - up(back, 0.6, 1)); }
          P.down = Math.atan2(3.0, Math.max(1.4, this.reachE)); if (out < 1 && prev === 0) D.onReach(this);
          if (!this.hurtDone && back === 0) { const fx = Math.sin(this.reachYaw), fz = Math.cos(this.reachYaw), ex = player.pos.x - this.pos.x, ez = player.pos.z - this.pos.z, l = ex * fx + ez * fz, b = Math.abs(ex * fz - ez * fx);
            if (b < 0.85 && l > prev - 0.5 && l < this.reachE + 0.4 && player.pos.y < this.pos.y + 1.7) { this.hurtDone = true; D.hurtPlayer(this, 13, 6); } }
          if (back >= 1) { this.reachE = 0; this.pattern = ''; super.enter('recover'); this.recoverFor = 1.3; }
        }
        break;
      }
      case 'again': {                                 // out here, and drawn again a long way off, mending
        this.vel.set(0, 0, 0); const up = 2.9;
        if (this.t < 0.55) this.erase = ease(this.t / 0.55);
        else { if (!this.told) { this.told = true; const s = H.spot(player.pos, 9, 13); if (s) { this.pos.x = s.x; this.pos.z = s.z; } this.yaw = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z); D.onSitterRedraw(this); this.mats && this.mend(); }
          const k = clamp((this.t - 0.55) / up, 0, 1); this.erase = 1 - 0.9 * k; this.hp = Math.min(this.maxHp, this.hp + dt * 1.4); P.crouch = 0.5 * (1 - k); P.tremble = 1; if (k >= 1) { super.enter('stalk'); this.cd = 0.5; } }
        break;
      }
      case 'held': {                                  // inside a line he wrote: drawn in, and still
        this.ink = Math.max(this.ink, 0.9 * Math.min(1, this.t * 3)); this.vel.multiplyScalar(Math.exp(-dt * 12)); const l = this.holdFor - this.t; P.stagger = 0.16 + (l < 0.9 ? 0.2 * Math.abs(Math.sin(this.t * 40)) : 0); P.look = 0;
        if (l <= 0) { this.ink = 0.3; super.enter('stalk'); this.cd = 0.8; }
        break;
      }
      case 'amend': {                                 // one of its tries given up, rubbed out for good
        this.vel.multiplyScalar(0.8); const k = clamp(this.t / 2.6, 0, 1); P.stagger = 0.5 * (1 - k); P.crouch = 0.5 * Math.sin(Math.min(1, k * 1.2) * Math.PI); P.look = (this.left ? -1 : 1) * 0.8 * bump(this.t, 0.15, 1.9); P.stagger += 0.16 * bump(this.t, 0.2, 1.5) * Math.abs(Math.sin(this.t * 17)); P.over = -0.35 * bump(this.t, 0.1, 1.7);      // it looks at the one that is going
        this.erase = 0.3 * Math.sin(k * Math.PI);
        for (let i = 0; i < 2; i++) if (i >= this.left) this.tries[i].want = 1;
        if (this.phase === 2 && this.t > 1.0) { this.erase = this.t < 1.8 ? ease((this.t - 1.0) / 0.8) : 1; if (this.t > 1.9) { const s = H.middle(); this.pos.x = s.x; this.pos.z = s.z; this.yaw = 0; this.mend(); super.enter('still'); D.app.sound.scratch(this.pos, 1); D.note('corrected-last'); H.still(); } }
        else if (k >= 1) { super.enter('stalk'); this.cd = 0.6; }
        break;
      }
      case 'still': {                                 // the last one. It looks at him
        this.erase = this.t < 2.2 ? 1 - ease(this.t / 2.2) : 0; this.vel.set(0, 0, 0); this.turn(dt, 0.8); P.tilt = 0.1 * Math.sin(this.t * 0.4); P.open = ease(clamp((this.t - 1.5) / 2, 0, 1));
        const l = this.index; for (const n of ['shL', 'elL', 'wrL']) this.fixT[l[n]] = -0.7; for (const n of ['pelvis', 'chest', 'neck', 'head', 'hipL', 'hipR', 'knL', 'knR']) this.fixT[l[n]] = 0.45;
        break;
      }
      default: super.enter('stalk');
    }
    this.walkPhase += dt * 3.9 * (moving ? 1 : 0.25); P.phase = this.walkPhase; P.amp = moving; P.bear = moving;
    if (moving > 0.2 && Math.floor(this.walkPhase / Math.PI) !== Math.floor((this.walkPhase - dt * 3.9) / Math.PI)) { D.onStep(this); if (d < 7) D.app.cam.shake = Math.max(D.app.cam.shake, 0.008); }
    return P;
  }
  /** Something of it comes down on the page at `at`: heard, and felt in the ground if he is near. */
  _foot(t, dt, at, shake) { if (!(t >= at && t - dt < at)) return; const A = this.drafts.app; this.drafts.onStep(this); if (A.sound.ready) A.sound.scratch(this.pos, 4); if (this.dist < 11) { A.cam.shake = Math.max(A.cam.shake, shake); } }

  /** On its feet: round him at a few strides, and the next thing on its list when it is ready. */
  _stalk(dt, player, d, P) {
    const Q = QUEUE[Math.min(1, this.phase)], want = Q[this.qi % Q.length], close = want === 'chain', H = this.host, ux = (player.pos.x - this.pos.x) / (d || 1), uz = (player.pos.z - this.pos.z) / (d || 1);
    if (this.away > 0.6) { this.vel.multiplyScalar(0.85); return 0; }
    P.lean = 0.06;
    if (this.cd <= 0) {
      if (close && (d < 4.9 || this.t > 5)) { if (d < 7) { this.qi++; this.chain = this.left; this.begin('swipe'); this._round(player); return 0; } this.qi++; }
      else if (!close) {
        this.qi++; this.told = false; this.pattern = ''; this.tellT = null;
        if (want === 'rule') { this.begin('rule'); this._rule2 = this.phase ? 1 : 0; } else { super.enter(want); D_wind(this); }
        return 0;
      }
    }
    // it walks: at him when it means to strike, otherwise round him, never quite in reach
    let mx = 0, mz = 0; const s = Math.sin(this.seed + Math.floor(this.t / 3)) > 0 ? 1 : -1;
    if (close ? d > 3.6 : d > 7.5) { mx = ux; mz = uz; } else if (!close && d < 4.6) { mx = -ux + -uz * s * 0.7; mz = -uz + ux * s * 0.7; } else if (!close) { mx = -uz * s; mz = ux * s; }
    const sp = close ? 2.7 : 1.7, l = Math.hypot(mx, mz); if (l < 0.01) { this.vel.multiplyScalar(0.8); return 0; }
    mx /= l; mz /= l;
    // round what is out, not over it
    if (H.solid(this.pos.x + mx * 1.6, this.pos.z + mz * 1.6) < 0.8) { for (const t of [0.8, -0.8, 1.5, -1.5]) { const c = Math.cos(t), q = Math.sin(t), nx = mx * c + mz * q, nz = -mx * q + mz * c; if (H.solid(this.pos.x + nx * 1.6, this.pos.z + nz * 1.6) >= 0.8) { mx = nx; mz = nz; break; } } }
    this.vel.x += (mx * sp - this.vel.x) * Math.min(1, dt * 5); this.vel.z += (mz * sp - this.vel.z) * Math.min(1, dt * 5); return Math.min(1, sp / 2);
  }
  /** The others go where they will strike from: round him, well apart. */
  _round(player) {
    const a = Math.atan2(this.pos.x - player.pos.x, this.pos.z - player.pos.z);
    this.tries.forEach((t, i) => { if (i >= this.left) return; const sd = i ? -1 : 1; let p = null; for (const o of [1.15, 1.5, 0.95, 1.95]) { const x = player.pos.x + Math.sin(a + o * sd) * 3.7, z = player.pos.z + Math.cos(a + o * sd) * 3.7; if (this.host.solid(x, z) > 0.9) { p = { x, z }; break; } } t.go = p; t.want = 1; });
  }
  /** It is one of the others now. */
  _other(player) {
    const t = this.tries[this.chain - 1]; this.chain--; const x = this.pos.x, z = this.pos.z, yaw = this.yaw;
    if (t && t.go && this.host.solid(t.go.x, t.go.z) > 0.7) { this.pos.x = t.go.x; this.pos.z = t.go.z; t.pos.x = x; t.pos.z = z; t.yaw = yaw; t.go = null; t.want = 0; t.erase = 0.1; }
    this.yaw = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z); this.vel.set(0, 0, 0); this.ghostN = 0; this.flash = 0.7; this.drafts.onCorrect(this); this._step = -1; this.begin('swipe');
  }
  /** The second line, crosswise, from the other try's side. */
  _second() {
    const D = this.drafts, r = this.rule, t = this.tries[0];
    if (this._rule2 === 1 && r && r.phase === 'pressed') {
      this._rule2 = 2; const s = this.host.side(this.player.pos, this.yaw), yaw = Math.atan2(this.player.pos.x - s.x, this.player.pos.z - s.z);
      this._from = this._from || { pos: this.pos.clone(), seed: 5, dist: 0 }; this._from.pos.set(s.x, this.pos.y, s.z); this._from.dist = 6; t.pos.x = s.x; t.pos.z = s.z; t.yaw = yaw; t.want = 0; t.erase = 1; t.hold = 2.6;
      this.rule2 = D.rules.lay(this._from, yaw, { hw: 4.0, speed: 6.4, max: 11, dmg: 15, at: this.ruleAt }); this._r2T = 0;
    }
    const q = this.rule2; if (q) { this._r2T += 1 / 60; if (q.phase === 'laid' && this._r2T > 0.45) D.rules.press(q); else if (q.phase === 'pressed' && q.t > 0.55) { D.rules.release(q); this.rule2 = null; } }
  }

  // ---------------------------------------------------------------- how it is drawn
  update(dt, player, time, camera) {
    super.update(dt, player, time, camera);
    if (this.mode === 'finished') { const k = this.host.peel(); if (k > 0) { this.mats.uniforms.uErase.value = k; this.mesh.visible = this.hull.visible = k < 0.99; this.lmat.opacity = 0.3 * (1 - k); } }
    if (this.rule2 && this.mode !== 'rule') { const q = this.rule2; this._r2T += dt; if (q.phase === 'laid' && this._r2T > 0.45) this.drafts.rules.press(q); else if (q.phase === 'pressed' && q.t > 0.55) { this.drafts.rules.release(q); this.rule2 = null; } }
    // the others: beside it and behind the beat, unless they are placed
    const step = this._step, H = this.host;
    this.tries.forEach((t, i) => {
      if (!t.go) {
        t.hold = Math.max(0, (t.hold || 0) - dt);
        if (!t.hold && i < this.left && this.alive && !['draw', 'again', 'amend'].includes(this.mode)) { t.want = 0; }
        if (this.mode === 'again' || this.mode === 'finished' || this.mode === 'sketch' || (i >= this.left && this.phase)) t.want = 1;
        if (!t.hold) { const s = i ? -1 : 1, k = 0.85 + 0.35 * Math.sin(time * 0.7 + i * 2), x = this.pos.x + Math.cos(this.yaw) * s * k - Math.sin(this.yaw) * 0.5, z = this.pos.z - Math.sin(this.yaw) * s * k - Math.cos(this.yaw) * 0.5, far = Math.hypot(x - t.pos.x, z - t.pos.z) > 3.5; if (far && t.erase < 0.95) t.want = 1; else { const e = far ? 1 : Math.min(1, dt * 3); t.pos.x += (x - t.pos.x) * e; t.pos.z += (z - t.pos.z) * e; } t.yaw = this.yaw + s * 0.1; }
      } else if (t.erase > 0.95) { t.pos.x = t.go.x; t.pos.z = t.go.z; t.want = 0; t.yaw = Math.atan2(player.pos.x - t.pos.x, player.pos.z - t.pos.z); }
      t.drive(dt, this.hist[(this.hi - (i ? 6 : 3) + LAG * 2) % LAG], step, camera, H ? H.level : this.pos.y);
    });
  }
  redraw(P, step, camera) { super.redraw(P, step, camera); if (!this.hist) return; const h = this.hist[this.hi = (this.hi + 1) % LAG]; for (const k in h) h[k] = 0; for (const k in P) h[k] = P[k]; }

  pose(P) {
    super.pose(P); weight(this.J, P); const J = this.J, D = P.down || 0, O = P.open || 0;
    if (D > 0) { J.chest.rotation.y = 0; J.pelvis.rotation.y = 0; J.shR.rotation.x = -1.5 + D - 0.36; J.shR.rotation.z = 0.48 / Math.max(2, this.reachE); J.elR.rotation.x = 0; }
    if (O > 0) { J.spine.rotation.x = lerp(J.spine.rotation.x, 0.02, O); J.chest.rotation.x = lerp(J.chest.rotation.x, 0.02, O); J.neck.rotation.x = lerp(J.neck.rotation.x, 0.12, O); J.head.rotation.x = lerp(J.head.rotation.x, 0.1, O); J.shR.rotation.x = lerp(J.shR.rotation.x, -0.55, O); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.28, O); J.elR.rotation.x = lerp(J.elR.rotation.x, -0.5, O); J.knL.rotation.x = lerp(J.knL.rotation.x, 0.05, O); J.knR.rotation.x = lerp(J.knR.rotation.x, 0.05, O); }
  }
  tellLines(seg, bold, T) {
    if (this.mode === 'arm' && this.reachE <= 0) {    // where the arm will come: along the ground, grey, then decided
      const told = this.told, yw = told ? this.reachYaw : this.yaw, fx = Math.sin(yw), fz = Math.cos(yw), y = this.pos.y + 0.09, L = 12.5 * (told ? 1 : clamp(this.t / 0.5, 0, 1));
      for (const s of [-0.8, 0, 0.8]) for (let d = 1.2; d < L; d += told ? 0.7 : 0.5) { const e = Math.min(L, d + (told ? 0.7 : 0.28)); (told ? bold : seg)(this.pos.x + fx * d + fz * s, y, this.pos.z + fz * d - fx * s, this.pos.x + fx * e + fz * s, y, this.pos.z + fz * e - fx * s, 0.01, told ? TERRA : CONS); }
      return;
    }
    if (this.mode === 'arm') { const h = this.handPos(); if (this.reachE > 2.6) for (let k = 0; k < 2; k++) this.stretched(k ? bold : seg, T, h, Math.sin(this.reachYaw), Math.cos(this.reachYaw)); return; }
    if (this.mode === 'lane' && this.player) {        // the sight line, past its thumb to him
      const p = this.player.pos, h = this.handPos(); for (let k = 0; k < 12; k++) { const a = k / 12, b = a + 0.05; seg(lerp(h.x, p.x, a), lerp(h.y, p.y + 1.2, a), lerp(h.z, p.z, a), lerp(h.x, p.x, b), lerp(h.y, p.y + 1.2, b), lerp(h.z, p.z, b), 0.006, TERRA); }
    }
    super.tellLines(seg, bold, T);
  }
  dispose() { super.dispose(); for (const t of this.tries) { this.drafts.group.remove(t.group); t.dispose(); } }
}
const D_wind = (s) => { s.drafts.onWindup(s); cue(s.drafts.app.sound, 'pressed', s.pos, 1.2); };
