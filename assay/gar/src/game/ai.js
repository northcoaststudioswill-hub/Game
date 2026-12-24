// The Accredited, fighting the Measure.
//
// Captain Vant: the best blade in House Teal, formally trained, never once hungry. He keeps his
// distance and comes in from outside Kael's reach: the thrust, the cross cut, the overhead. His guard
// turns a light cut while he is composed; his parry answers by itself; he feints (canon: the Ford's
// pattern is 'feint'). Every attack is telegraphed, and a blow landed at the end of his wind-up stops it.
//
// Cadets fight the same form, slower and without the guard, one at a time, as in the first style test.
import * as THREE from 'three';

export class DuellistAI {
  constructor(me, foe, opts = {}) {
    this.me = me; this.foe = foe;
    this.think = 0.4; this.circle = Math.random() < 0.5 ? 1 : -1;
    this.ease = opts.ease ?? 0; // after a lost fight the restart is slightly easier
    this.seen = []; this.tele = 0; this.pending = null; this.cool = 1.0; this.follow = null;
    this.taunted = 0; this.wasHurt = false;
    this.o = opts;   // { cool, quick, pincer, stance, long, triple }: see update
  }
  noteFoe(name) { this.seen.push(name); if (this.seen.length > 6) this.seen.shift(); }
  // The patterns of the later fights sit round the Measure:
  //  stance: the halberd is planted. While he is composed a cut is turned and answered (combat.js); a kick, a
  //          guard-breaker or the hook line opens him for a few seconds. He holds no ordinary guard.
  //  pincer: two of them. Each keeps to the far side of Kael from her sister, and when one cuts the other's
  //          cut follows a beat later.
  //  triple: his blows come in threes.
  update(dt) {
    const me = this.me, o = this.o, foe = this.foe;
    if (o.stance) { me.openT = Math.max(0, (me.openT || 0) - dt); me.stance = me.openT <= 0; }
    const P = o.pincer && this.pair, sis = P && this.sister;
    if (P && P.cue === this) { P.t -= dt; if (!sis.me.alive() || P.t < -1.2) P.cue = null; else if (P.t <= 0 && !me.busy() && me.pos.distanceTo(foe.pos) < 3.9 && foe.state !== 'down') { P.cue = null; this.cued = true; me.act(me.pos.distanceTo(foe.pos) > 2.2 ? 'lunge' : 'cut', { target: foe }); this.cool = 1.1; } }
    const wasAct = me.state === 'action';
    // boots: when Kael goes up, he goes up after him (the Pinning: "he has them too")
    if (o.flier) { const r = this.fly(dt); if (me.air) me.stance = false; if (r) return; }
    else if (o.boots && this.air(dt)) return;
    this._update(dt);
    if (o.stance) me.guarding = false;
    if (me.state === 'action' && !wasAct && me.action?.clip.hit) {
      if (P && sis.me.alive() && !this.cued && !P.cue) { P.cue = sis; P.t = 0.42; sis.cool = Math.max(sis.cool, 0.5); }
      this.cued = false;
      if (o.triple && !this.follow && me.action.name !== 'answer') { this.follow = 'cut'; this.third = 'over'; }
    }
    if (o.triple && this.third && !this.follow && me.canCancel?.() && me.state === 'action') { const n = this.third; this.third = null; me.act(n, { target: foe }); }
    // the pincer: drift round to the side of him her sister is not on
    if (P && sis.me.alive() && !me.busy()) {
      const a = sis.me.pos.clone().sub(foe.pos).setY(0), b = me.pos.clone().sub(foe.pos).setY(0);
      if (a.lengthSq() > 0.01 && b.lengthSq() > 0.01) { a.normalize(); b.normalize(); if (a.dot(b) > -0.75) { let tx = -b.z, tz = b.x; if (tx * a.x + tz * a.z > 0) { tx = -tx; tz = -tz; } me.move.x += tx * 0.55; me.move.y += tz * 0.55; if (me.move.length() > 0.8) me.move.setLength(0.8); } }
    }
  }
  // In the air: rise to Kael's height, close, cut (two at most), then let the boots go and come down with him.
  air(dt) {
    const me = this.me, foe = this.foe; me.boots = true;
    const dx = foe.pos.x - me.pos.x, dz = foe.pos.z - me.pos.z, d = Math.hypot(dx, dz);
    this.airCool = Math.max(0, (this.airCool || 0) - dt);
    if (!me.air) {
      me.hover = false;
      if (foe.air && (foe.hovering || foe.lift > 1.1) && d < 4.5 && !this.airCool && !me.busy() && foe.state !== 'down' && (me.state === 'idle' || me.state === 'move')) {
        if (me.jump(true)) { me.hover = true; me.airN = 0; this.airCool = 2.6; me.faceTo?.(foe.pos, 20, 1); return true; }
      }
      return false;
    }
    me.move.set(0, 0);
    me.hover = foe.air && foe.lift > me.lift - 0.25 && me.airN < 2;
    if (d > 0.01 && me.state !== 'hit') { const k = Math.min(1, dt * 3), v = d > 1.7 ? me.speedMax * 0.9 : 0; me.vel.x += (dx / d * v - me.vel.x) * k; me.vel.z += (dz / d * v - me.vel.z) * k; me.facing = Math.atan2(dx, dz); }
    if (me.airN < 2 && d < 2.3 && Math.abs(foe.lift - me.lift) < 0.9 && (me.state !== 'action' || me.canCancel?.()) && me.state !== 'hit') {
      if (me.act('aircut', { target: foe, force: true })) me.airN++;
    }
    return true;
  }
  // The Assayer on his boots (day thirty-one, "in the air and then on the ground"): he hangs at a halberd's length
  // over Kael's head and circles; when he is ready he comes down on him, cutting as he falls, and stands planted a
  // moment where he lands (the ground fight, stance and all); then he goes up again. If Kael jumps to him he meets
  // him in the air. The pattern is ours; the canon is that he is fought in the air first.
  fly(dt) {
    const me = this.me, foe = this.foe; me.boots = true; me.fuel = 1;
    const dx = foe.pos.x - me.pos.x, dz = foe.pos.z - me.pos.z, d = Math.hypot(dx, dz) || 1e-3;
    this.flyT = (this.flyT ?? 0) - dt;
    if (!me.air) {
      if (this.wasAir) { this.wasAir = false; this.dive = false; this.flyT = 1.6 + Math.random() * 0.8; }
      me.hover = false;
      if (this.flyT > 0 || me.busy() || foe.state === 'down') return false;
      if (me.jump(true)) { me.hover = true; this.cool = 1.4 + Math.random(); this.wasAir = true; }
      return true;
    }
    this.wasAir = true; this.cool -= dt; me.move.set(0, 0);
    me.facing = Math.atan2(dx, dz);
    const can = me.state !== 'hit' && (me.state !== 'action' || me.action?.name === 'jump' || me.canCancel?.());
    const steer = (vx, vz, k) => { k = Math.min(1, dt * k); me.vel.x += (vx - me.vel.x) * k; me.vel.z += (vz - me.vel.z) * k; };
    if (this.dive) {
      me.hover = false; steer(dx / d * 5.5, dz / d * 5.5, 6);
      if (me.airN < 1 && d < 2.3 && can && me.act('aircut', { target: foe, force: true })) me.airN++;
      return true;
    }
    me.hover = me.lift < 1.2; if (me.lift > 1.5) me.vy = Math.min(me.vy, 0);
    // round him, a halberd's length off
    const want = 2.9, rx = -dz / d * this.circle, rz = dx / d * this.circle, inn = (d - want) * 1.4;
    steer(dx / d * inn + rx * 1.6, dz / d * inn + rz * 1.6, 2.5);
    if (this.think < 0) { this.think = 1.2 + Math.random(); if (Math.random() < 0.3) this.circle *= -1; } this.think -= dt;
    // he comes up after him: Kael jumping to his height is met with the halberd
    if (foe.air && d < 2.4 && Math.abs(foe.lift - me.lift) < 1.0 && me.airN < 2 && can) { if (me.act('aircut', { target: foe, force: true })) me.airN++; return true; }
    if (this.cool <= 0 && d < 5 && foe.state !== 'down' && foe.alive()) {
      this.dive = true; me.airN = 0; me.vy = Math.min(me.vy, -1.2);
    }
    return true;
  }
  _update(dt) {
    const me = this.me, foe = this.foe;
    const d = me.pos.distanceTo(foe.pos);
    const toFoe = foe.pos.clone().sub(me.pos).setY(0).normalize();
    const side = new THREE.Vector3(toFoe.z, 0, -toFoe.x);
    me.lockFace = foe.pos;
    me.guarding = false;
    this.cool -= dt; this.think -= dt;
    // telegraph glow while winding up
    const a = me.action, h = a?.clip.hit;
    const wind = a && h && me.state === 'action' && a.t < h[0] ? 1 : 0;
    this.tele += (wind - this.tele) * Math.min(1, dt * 18);
    me.c.wear.uTele.value = this.tele * 0.9;
    if (this.pending) {
      this.pending.t -= dt;
      if (this.pending.t <= 0) { const n = this.pending.name; this.pending = null; if (me.state === 'action') { me.anim.stop(0.06); me.state = 'idle'; me.action = null; me.act(n, { target: foe }); } }
    }
    const half = me.hp < me.maxHp * 0.5;
    const aggr = (half ? 1.3 : 1) * (1 - this.ease * 0.25) * (this.o.quick || 1);
    if (me.busy()) {
      me.move.set(0, 0);
      if (me.state === 'hit' || me.state === 'stagger') this.wasHurt = true;
      // three taken: he sets himself and answers through the fourth
      if (me.state === 'hit' && me.steadyT > 0 && me.t > 0.14 && !this.teach) { me.state = 'idle'; this.wasHurt = false; me.act(d > 2.2 ? 'lunge' : Math.random() < 0.35 ? 'over' : 'cut', { target: foe }); this.cool = 0.7; }
      // the second blow of a pair
      if (this.follow && me.canCancel()) { const n = this.follow; this.follow = null; me.act(n, { target: foe }); }
      return;
    }
    // set: he answers through whatever is coming
    if (me.steadyT <= 0) this.answered = false;
    else if (!this.answered && !this.teach && d < 3.1 && foe.alive()) { this.answered = true; this.wasHurt = false; me.act(d > 2.3 ? 'lunge' : Math.random() < 0.35 ? 'over' : 'cut', { target: foe }); this.cool = 0.6; return; }
    // out of a beating: he does not stand there for the next one
    if (this.wasHurt) {
      this.wasHurt = false;
      if (this.teach) return this.lesson(dt, d, toFoe, side);
      if (me.struck >= 2 && d < 2.6) {
        if (Math.random() < 0.6) { const back = toFoe.clone().negate().addScaledVector(side, this.circle * 0.5).normalize(); me.act('dodge', { dir: back }); this.cool = 0.25; }
        else { me.act('cut', { target: foe }); this.cool = 0.9; }
        return;
      }
    }
    // taught, not fought: on the first night the forms are shown one at a time (see the Pairing)
    if (this.teach) return this.lesson(dt, d, toFoe, side);
    // react to an attack in progress
    const fa = foe.action, fh = fa?.clip.hit;
    if (fa && foe.state === 'action' && fh && fa.t < fh[0] + 0.02 && d < 3.2) {
      const repeated = this.seen.filter(n => n === fa.name).length >= 2;
      const blade = (fa.clip.kind || 'blade') === 'blade';
      if (blade && this.cool < 0.8 && Math.random() < (repeated ? 0.5 : 0.16) * aggr) { me.act('parry'); this.cool = 0.5; return; }
      if (fa.clip.guardBreak && Math.random() < 0.3 * aggr) { const back = toFoe.clone().negate().addScaledVector(side, this.circle * 0.6).normalize(); me.act('dodge', { dir: back }); this.cool = Math.max(this.cool, 0.3); return; }
      me.guarding = !fa.clip.guardBreak && me.struck === 0;
      me.move.set(0, 0);
      if (me.guarding) return;
    }
    // the measure: just outside Kael's reach, circling, then in
    const want = (half ? 2.3 : 2.7) + (this.o.long ? 0.5 : 0);
    const mv = new THREE.Vector3();
    if (d > want + 0.4) mv.add(toFoe);
    else if (d < want - 0.6) mv.addScaledVector(toFoe, -0.9);
    mv.addScaledVector(side, this.circle * 0.6);
    if (this.think < 0) { this.think = 1.0 + Math.random(); if (Math.random() < 0.35) this.circle *= -1; }
    me.move.set(mv.x, mv.z).multiplyScalar(0.58);
    me.guarding = d < 2.8 && me.struck === 0;
    if (this.cool < 0 && d < 3.7 + (this.o.long ? 0.5 : 0) && foe.state !== 'down') {
      this.cool = (0.75 + Math.random() * 0.7) / aggr * (this.o.cool || 1) + this.ease * 0.5;
      const r = Math.random();
      if (r < 0.2 * aggr) { me.act('lunge', { target: foe }); this.pending = { t: 0.16, name: 'cut' }; }     // the feint
      else if (d > 2.1) { me.act('lunge', { target: foe }); if (half && Math.random() < 0.5) this.follow = 'cut'; }
      else if (r < 0.55) { me.act('over', { target: foe }); }
      else { me.act('cut', { target: foe }); if (half && Math.random() < 0.5) this.follow = 'lunge'; }
    }
  }
}

// teach: 'hold' (circles at the measure and lets himself be hit), 'parry' (a slow, plain cut now and then,
// to be parried), 'guard' (holds his guard and does not attack, to be broken)
DuellistAI.prototype.lesson = function (dt, d, toFoe, side) {
  const me = this.me, foe = this.foe, mode = this.teach;
  const want = mode === 'parry' ? 2.0 : 2.4, mv = new THREE.Vector3();
  if (d > want + 0.3) mv.add(toFoe); else if (d < want - 0.5) mv.addScaledVector(toFoe, -0.9);
  mv.addScaledVector(side, this.circle * (mode === 'guard' ? 0.25 : 0.5));
  if (this.think < 0) { this.think = 1.4 + Math.random(); if (Math.random() < 0.4) this.circle *= -1; }
  me.move.set(mv.x, mv.z).multiplyScalar(0.5);
  me.guarding = mode === 'guard';
  if (mode === 'parry' && this.cool < 0 && d < 3.2 && foe.state !== 'down') { this.cool = 2.6; me.act('cut', { target: foe, speed: 0.7 }); }
};

// A cadet of the line: Teal's rank and file, and Violet's beside Kael.
// `foe` is one man, or a function giving everyone he might fight; then he picks the nearest who is not
// already crowded. `ring` is shared by a side: it holds every AI of that side (`all`) and the attack
// tokens. One man at a time attacks any one opponent, except Kael, who may be given `ring.max` at once.
export class CadetAI {
  // o: what kind of man he is. { cool, atk (speed of his blows), guards (holds a guard), parry (chance he reads a cut),
  //      long (a lance: thrusts only, from further out), keen (how much he would rather fight Kael than a cadet) }
  constructor(me, foe, ring, i = 0, o = {}) {
    this.me = me; this.ring = ring; this.i = i; this.o = o;
    this.pick = typeof foe === 'function' ? foe : null; this.foe = this.pick ? null : foe; this.rethink = Math.random() * 0.3;
    this.cool = (o.cool ?? 1) * (0.5 + Math.random() * 0.6) + (i % 4) * 0.5; this.circle = i % 2 ? 1 : -1; this.tele = 0; this.read = null; this.held = null;
    this.way = o.way || null; this.scare = 0; this.hop = 0; this.due = 0; this.order = 1.6 + Math.random(); this.calling = 0; this.jig = 0; this.mood = null; this.rout = null; this.lift = null;
  }
  drop() { const h = this.held; if (!h) return; if (h.player) this.ring.tokens?.delete(this); else if (h._att === this) h._att = null; this.held = null; if (this.ring.token === this) this.ring.token = null; }
  free(foe) {
    if (foe.player) { const R = this.ring; if (!R.tokens) R.tokens = new Set(); for (const a of R.tokens) if (!a.me.alive() || a.held !== foe) R.tokens.delete(a); return R.tokens.size < (R.max || 1) + (R.now < R.callTill ? 1 : 0); }
    const a = foe._att; return !a || a === this || !a.me.alive() || a.held !== foe;
  }
  // what kind of day it is, and what that makes of him (ring.day, set by main.js: dayTick). skirmish: in, one blow, and out again. battle: he keeps his place
  // in the line and they strike by twos, until it breaks. blade: while the one who was taught is up, the rest stand off and let him
  take(foe) { if (foe.player && this.ring.day?.type === 'battle' && !this.ring.day.broke) for (const b of this.ring.all) if (b !== this && b.foe === foe && b.me.alive() && b.cool < 1.1 && b.me.pos.distanceTo(foe.pos) < 3.3) { b.cool = Math.min(b.cool, 0.07); break; }
    if (foe.player) { (this.ring.tokens || (this.ring.tokens = new Set())).add(this); this.ring.token = this; } else foe._att = this; this.held = foe; }
  // somebody near enough to be looked to
  led() { if (this.way === 'lead') return null; for (const b of this.ring.all) if (b.way === 'lead' && b.me.alive() && b.me.pos.distanceTo(this.me.pos) < 9) return b; return null; }
  // the four ways a cadet can be other than plain (OURS). True when it has decided his move for him.
  //  early: he goes off before he is near enough. Nothing in front of the blade, and he falls after it (main.js, strike, says whether it landed)
  //  wait:  he steps out of a cut and comes back in behind it. A boot is not a cut
  //  lead:  he keeps behind the others, points, and two of them go in together
  //  wall:  behind his shield while he has one
  own(dt, foe, d, toFoe, side) {
    const me = this.me, R = this.ring, w = this.way, fa = foe.action, fh = fa && foe.state === 'action' ? fa.clip.hit : null;
    this.hop -= dt; this.due -= dt;
    if (w === 'wait' && foe.alive() && this.scare <= 0) {
      const cut = fh && (fa.clip.kind || 'blade') === 'blade';
      if (cut && fa !== this.read && fa.t < fh[0] + 0.02 && d < 2.9) { this.read = fa; if (this.hop <= 0 && Math.random() < 0.75) { this.hop = 2.4; this.due = 1.0; me.act('dodge', { dir: toFoe.clone().negate().addScaledVector(side, this.circle * 0.5).normalize() }); me.move.set(0, 0); return true; } }
      if (this.due > 0 && d < 3.3 && !(cut && fa.t < fh[1]) && foe.state !== 'down' && this.free(foe)) { this.due = 0; this.take(foe); me.act('answer', { target: foe, speed: this.o.atk }); this.cool = 2.6; return true; }
    }
    if (w === 'lead') {
      if (this.calling > 0) {
        this.calling -= dt; me.move.set(0, 0); me.lockFace = foe.pos; if (this.calling < 0.5) me.pose = 'order';
        if (this.calling <= 0) { me.pose = this.mood; this.order = 4.6 + Math.random() * 1.6; R.callTill = R.now + 2.4;
          R.all.filter(b => b !== this && b.me.alive() && b.way !== 'wait' && b.me.composed()).sort((a, b) => a.me.pos.distanceTo(foe.pos) - b.me.pos.distanceTo(foe.pos)).slice(0, 2).forEach(b => { b.cool = 0; b.scare = 0; }); }
        return true;
      }
      this.order -= dt;
      if (this.order <= 0 && d > 2.4 && R.all.some(b => b !== this && b.me.alive())) { this.calling = 0.85; me.pose = 'orderUp'; R.onOrder?.(me); return true; }
    }
    return false;
  }
  choose() {
    const me = this.me; let best = null, bs = 1e9;
    for (const c of this.pick()) {
      if (!c.alive() || c.state === 'cine' || c.coming) continue;   /* let them come to him */
      let n = 0; for (const a of this.ring.all) if (a !== this && a.foe === c && a.me.alive()) n++;
      const sc = me.pos.distanceTo(c.pos) + Math.min(4, n) * (c.player ? 0.9 : 2.2) - (c.player ? (this.o.keen ?? 1.5) : 0) - (c === this.foe ? 1 : 0) + (c.state === 'down' ? 3 : 0) - (c.draws || 0) + (this.o.by ? this.o.by.pos.distanceTo(c.pos) * 0.9 : 0) - (this.o.finish && (c.state === 'stagger' || c.state === 'hit') ? 2.4 : 0);
      if (sc < bs) { bs = sc; best = c; }
    }
    return best;
  }
  // The line goes (OURS). Most turn their backs and run until they find nobody has run after them; a steady one gives ground with his face to it;
  // a shield shuts; and whoever leads them is shouting at the rest to stand
  breaks(by, i = 0) {
    const w = this.way, how = w === 'lead' ? 'call' : w === 'wall' ? 'shut' : w === 'wait' || w === 'duel' || w === 'long' ? 'back' : 'run'; this.drop(); this.calling = 0; this.next = null;
    this.rout = { by, how, wait: 0.05 + (i % 4) * 0.11, t: how === 'run' ? 1.95 + (i % 3) * 0.25 : 1.8, sp: this.me.speedMax, turn: i % 2 ? 1 : -1 }; this.cool = Math.max(this.cool, 1.9 + (i % 3) * 0.3);
  }
  going(dt) {
    const me = this.me, r = this.rout, x = me.pos.x - r.by.pos.x, z = me.pos.z - r.by.pos.z, l = Math.hypot(x, z) || 1; me.guarding = false; me.lockFace = r.by.pos; me.move.set(0, 0);
    if (r.wait > 0) { r.wait -= dt; return; } r.t -= dt; if (r.t <= 0) { this.rout = null; me.pose = this.mood; me.speedMax = r.sp; return; }
    let dx = x / l, dz = z / l; const clear = (a, b) => me.world.walkable(me.pos.x + a * 1.1, me.pos.z + b * 1.1); for (let k = 1; k <= 4 && !clear(dx, dz); k++) { const a = r.turn * k * 0.42, c = Math.cos(a), s = Math.sin(a); dx = (x * c - z * s) / l; dz = (x * s + z * c) / l; }
    const ok = clear(dx, dz);
    if (r.how === 'run') { if (r.t > 0.5 && ok) { me.speedMax = r.sp * 1.3; me.pose = null; me.lockFace = null; me.move.set(dx, dz); } else me.pose = this.mood; }   /* and then round again */
    else if (r.how === 'back') { if (ok) me.move.set(dx, dz).multiplyScalar(0.55); }
    else if (r.how === 'shut') { me.guarding = true; if (ok) me.move.set(dx, dz).multiplyScalar(0.3); }
    else me.pose = r.t > 0.9 ? 'orderUp' : r.t > 0.25 ? 'order' : this.mood;
  }
  // the others' line has gone, and he is one of those it was standing against. Nobody shouts for it: each lets go of what he was holding
  // himself up with (after: how he stands when it is over), watches them run, looks to `by`, and goes in after them, quicker than he was
  lifts(by, i = 0) { this.drop(); if (this.tend) this.tended(); this.next = null; const w = this.way; this.lift = { by, t: 0, wait: 0.12 + i * 0.13, end: w === 'quick' ? 1.15 : w === 'wall' ? 1.75 : 1.5, sp: this.me.speedMax, on: false, press: 0 }; }
  lifted(dt) {
    const me = this.me, L = this.lift; L.t += dt;
    if (!L.press && L.t < L.end && me.alive()) {
      if (me.busy() || L.t < L.wait) return false;
      const f = this.foe; me.move.set(0, 0); me.guarding = false; me.lockFace = f ? f.pos : null; if (!L.on) { L.on = true; me.pose = me.after || null; }
      me.anim.look = L.t < L.end * 0.58 && f ? f.headPos() : L.by.headPos(); if (L.t > L.end - 0.22) me.pose = null; return true;
    }
    if (!L.press) { L.press = 1; if (L.on) { me.pose = null; me.anim.look = null; } me.speedMax = L.sp * 1.3; this.cool = Math.min(this.cool, this.i * 0.12); L.end = L.t + 3.4; }
    if (L.t >= L.end || !me.alive()) { me.speedMax = L.sp; this.lift = null; } return false;
  }
  // one of their own has gone down (OURS). The nearest of them who can goes and stands over whoever it is, between them and Teal, until it is plain
  // nobody is getting up; and then goes back in. A blow meant for him ends it: he is still in a fight
  tends(who) { if (this.rout || this.lift || this.tend || this.me.coming) return false; this.drop(); this.next = null; this.calling = 0; this.tend = { who, t: 0, there: 0, sp: this.me.speedMax }; return true; }
  tending(dt, foe, d) {
    const me = this.me, T = this.tend, F = T.who; T.t += dt; const h = foe.action?.clip.hit, struck = foe.state === 'action' && h && foe.action.t < h[1] && d < 1.9 && foe.ai?.foe === me;
    if (T.t > 3.4 || T.there > 1.5 || struck || F.state !== 'down') { this.tended(); this.cool = Math.min(this.cool, 0.1); return false; }
    const p = F.pos, x = foe.pos.x - p.x, z = foe.pos.z - p.z, l = Math.hypot(x, z) || 1, mx = p.x + x / l * 0.85 - me.pos.x, mz = p.z + z / l * 0.85 - me.pos.z, m = Math.hypot(mx, mz); me.guarding = false; me.lockFace = foe.pos;
    if (m > 0.35 && !T.there) { me.speedMax = T.sp * 1.4; me.move.set(mx / m, mz / m); me.anim.look = F.headPos(); if (m > 2) me.lockFace = null; }
    else { me.speedMax = T.sp; T.there += dt; me.move.set(0, 0); me.guarding = T.there > 0.75 && !!this.o.guards && !me.shieldOff; me.anim.look = T.there < 0.75 ? F.headPos() : foe.headPos(); }   /* down at them, and then up at whoever is next */
    return true;
  }
  tended() { this.me.speedMax = this.tend.sp; this.me.anim.look = null; this.tend = null; }
  // a file coming on while the fight is going: at a run, together, from out of the picture, and he is nobody's to fight until he is on the ground
  arrive(dt) {
    const me = this.me, q = me.coming, dx = q.x - me.pos.x, dz = q.z - me.pos.z, l = Math.hypot(dx, dz) || 1; q.t += dt; me.guarding = false; me.lockFace = null; me.c.wear.uTele.value = 0;
    if (q.halt == null && q.on && !q.in && l < 0.6) { q.in = q.t; }   /* on to the ground: and he does not stop at the edge of it, where nobody can see him */
    if (q.in) return this.pullUp(dt, q);
    if (l < 0.5 || q.t > 6 || (q.near() < 2 && me.world.walkable(me.pos.x, me.pos.z))) { this.arrived(q); return; }
    if (me.busy()) { me.move.set(0, 0); return; }
    let mx = dx / l, mz = dz / l; for (const w of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const c = Math.cos(w), n = Math.sin(w), x = (dx * c - dz * n) / l, z = (dx * n + dz * c) / l; if (Math.max(me.world.waterDepth(me.pos.x + x * 0.35, me.pos.z + z * 0.35), me.world.waterDepth(me.pos.x + x * 0.7, me.pos.z + z * 0.7)) < 0.46) { mx = x; mz = z; break; } }   /* round a hole in the river, not against the side of it */
    me.move.set(mx, mz);
  }
  arrived(q) { const me = this.me; me.coming = null; me.guarding = false; me.speedMax = q.speed; this.rethink = 0; this.cool = Math.max(this.cool, 0.5); }
  // on an ordinary day (OURS): the file runs on in to where he can be seen, pulls up together a few paces off, and the blades come up. Then it is a fight
  pullUp(dt, q) {
    const me = this.me; if (me.state === 'down' || me.state === 'hit' || me.state === 'stagger') return this.arrived(q);   /* somebody has got to him first */
    let foe = null, d = 1e9; for (const c of this.pick ? this.pick() : []) if (c.alive() && !c.coming) { const l = c.pos.distanceTo(me.pos); if (l < d) { d = l; foe = c; } }
    if (!foe) return this.arrived(q); const x = (foe.pos.x - me.pos.x) / (d || 1), z = (foe.pos.z - me.pos.z) / (d || 1);
    if (q.halt == null) {
      if (d > 4.6 && q.t - q.in < 2.6) { let mx = x, mz = z; for (const b of this.ring.all) if (b !== this && b.me.alive()) { const ox = me.pos.x - b.me.pos.x, oz = me.pos.z - b.me.pos.z, l = Math.hypot(ox, oz); if (l < 1.3 && l > 0.01) { mx += ox / l * 0.7; mz += oz / l * 0.7; } } const l = Math.hypot(mx, mz) || 1; me.move.set(mx / l, mz / l); return; }
      q.halt = 0; }
    q.halt += dt; me.move.set(0, 0); me.lockFace = foe.pos; me.speedMax = q.speed; me.guarding = q.halt > 0.12 + (this.i % 3) * 0.07;
    if (q.halt > 0.62 || d < 2.2) this.arrived(q);
  }
  update(dt) {
    const me = this.me, ring = this.ring, o = this.o;
    if (!me.alive()) { this.drop(); if (this.tend) this.tended(); if (this.lift) { me.pose = null; me.anim.look = null; this.lifted(0); } me.c.wear.uTele.value = 0; if (this.calling > 0) { this.calling = 0; me.pose = null; } return; }
    if (me.coming) return this.arrive(dt);
    if (this.pick) { this.rethink -= dt; if (this.rethink <= 0 || !this.foe || !this.foe.alive()) { this.rethink = 0.45 + Math.random() * 0.4; const f = this.choose(); if (f !== this.foe) { if (!(me.state === 'action')) this.drop(); this.foe = f; } } }
    const foe = this.foe;
    this.cool -= dt;
    const a = me.action, h = a?.clip.hit;
    const wind = a && h && me.state === 'action' && a.t < h[0] ? 1 : 0;
    this.tele += (wind - this.tele) * Math.min(1, dt * 18);
    me.c.wear.uTele.value = this.tele * 0.9;
    if (this.held && !(me.state === 'action' && h)) { this.drop(); this.cool = Math.max(this.cool, (o.cool ?? 1) * (0.7 + Math.random() * 0.7) * (this.led() ? 0.75 : 1)); }
    me.guarding = false;
    if (!foe) { me.lockFace = null; me.move.set(0, 0); return; }
    const d = me.pos.distanceTo(foe.pos);
    const toFoe = foe.pos.clone().sub(me.pos).setY(0).normalize();
    const side = new THREE.Vector3(toFoe.z, 0, -toFoe.x);
    me.lockFace = d < 6 ? foe.pos : null;
    this.scare -= dt;
    if (me.busy()) {
      me.move.set(0, 0); if (this.calling > 0) { this.calling = 0; this.order = 2.5; me.pose = this.mood; }   /* struck in the middle of it: nobody heard */
      if (this.way === 'early' && h && a && me.state === 'action' && a.t > h[1] + 0.09 && !a.landed && !a.over) { a.over = true; this.drop(); me.stagger(toFoe, 0, 'turned'); this.cool = 1.6; }
      return;
    }
    if (this.rout) return this.going(dt);
    if (this.lift && this.lifted(dt)) return;
    if (this.tend && this.tending(dt, foe, d)) return;
    if (this.way && this.own(dt, foe, d, toFoe, side)) return;
    // a picket holds his guard while nobody has got through it; a trained blade reads a cut now and then
    me.guarding = !!o.guards && d < 3.4 && !me.shieldOff && (this.way === 'wall' || me.struck === 0);
    const fa = foe.action, fh = fa?.clip.hit;
    if (o.parry && fa && fa !== this.read && foe.state === 'action' && fh && fa.t < fh[0] + 0.02 && d < 3 && (fa.clip.kind || 'blade') === 'blade') {
      this.read = fa;
      if (Math.random() < o.parry) { me.act('parry'); me.move.set(0, 0); return; }
    }
    const reachOut = o.long ? 0.75 : 0;
    const D = foe.player ? ring.day : null, loose = D?.type === 'skirmish', off = D?.type === 'blade' && D.lead?.alive() && D.lead !== me, shy = (!!D && D.shy > 0 && me !== D.lead) || this.scare > 0;
    const early = this.way === 'early' && !this.led(), lead = this.way === 'lead' && ring.all.some(b => b !== this && b.me.alive());   /* one who has been told when does not go early */
    // the one who has stood ready longest goes next: the others leave it to him. (Whoever stood nearest used to take every turn, and one of them could stand a whole fight out)
    const after = D && D.type !== 'blade' && this.cool <= 0 && ring.all.some(b => b !== this && b.cool < -2.5 && b.cool > -6.5 && b.cool < this.cool - 1 && b.foe === foe && b.way !== 'lead' && !(b.scare > 0) && b.me.alive() && !b.me.coming && !b.me.busy() && b.me.pos.distanceTo(foe.pos) < 3.5);
    const his = !after && this.cool <= 0 && !shy && !off && !lead && foe.alive() && foe.state !== 'down' && this.free(foe);   /* it is his turn: he steps in to where he can reach. (He used to walk round at arm's length and a bit for good) */
    const want = his ? Math.min(2.3, 1.9 + (this.i % 3) * 0.2) + reachOut : 1.9 + reachOut + (this.i % 3) * 0.35 + (this.cool > 0.6 && foe.player ? 0.5 : 0) + (loose && this.cool > 0.4 ? 0.9 : 0) + (off ? 2.1 : 0) + (shy ? 2.4 : 0) + (early ? 1.3 : 0) + (lead ? 2.2 : 0) + (this.way === 'wait' ? 0.45 : 0);
    if (early && (this.jig -= dt) < 0) { this.jig = 0.35 + Math.random() * 0.6; if (Math.random() < 0.6) this.circle *= -1; }   /* he cannot keep his feet still */
    if (Math.abs(d - want) < 0.5 && !me.world.walkable(me.pos.x + side.x * this.circle * 0.9, me.pos.z + side.z * this.circle * 0.9)) this.circle *= -1;   /* the edge of the ground: round the other way */
    const mv = new THREE.Vector3();
    if (d > want + 0.25) mv.add(toFoe);
    else if (d < want - 0.4) mv.addScaledVector(toFoe, -0.8);
    else mv.addScaledVector(side, this.circle * (loose || early ? 0.95 : off || this.way === 'wall' ? 0.35 : 0.6));
    if (D?.type === 'battle' && !D.broke && D.ax && d > 3.2) { const p = (me.pos.x - D.c.x) * D.ax.x + (me.pos.z - D.c.z) * D.ax.z; mv.multiplyScalar(p > 0.35 ? 0.3 : p < -0.6 ? 1 : 0.66); }   /* nobody gets out in front of it */
    // keep off each other
    for (const b of ring.all) { if (b === this || !b.me.alive()) continue; const by = me.pos.clone().sub(b.me.pos).setY(0), od = by.length(); if (od < 1.5 && od > 0.01) mv.addScaledVector(by, 0.9 / od); }
    const l = mv.length(); if (l > 1) mv.multiplyScalar(1 / l);
    me.move.set(mv.x, mv.z).multiplyScalar(d > 4 ? 1 : loose || shy ? 0.88 : 0.62);
    if (shy || (off && d > 2.3)) return;
    if (lead && d > 2.3) return;
    if (after) return;
    if (d < 2.6 + reachOut + (early ? 1.35 : 0) && this.cool <= 0 && foe.alive() && foe.state !== 'down' && this.free(foe)) {
      this.take(foe);
      const r = Math.random();
      me.act(o.long && me.anim.moves.pike ? 'pike' : this.way === 'wall' ? (r < 0.75 ? 'over' : 'cut') : early || o.long || d > 2.1 || r < 0.3 ? 'lunge' : r < 0.8 ? 'cut' : 'over', { target: foe, speed: o.atk ?? 0.72 });
    }
  }
}

// Thorne with his hands up (day three, bare hands: see anim/fists.js). Three men, one after another, by how much he has left:
//   the pupil:  at arm's length, circling, one straight right at a time and out again. He covers up, so go under it or round it.
//   the captain: he has been hit. The right and then the left behind it, his guard slower to come up.
//   the boy:    he has been knocked about in front of forty people. He walks in swinging; each one can be seen coming, and when it
//               misses it carries him past, and he stands there with his hands down getting his breath.
export class FistAI {
  constructor(me, foe, o = {}) { this.me = me; this.foe = foe; this.o = o; this.cool = 1.4; this.circle = 1; this.think = 1; this.n = 0; this.next = null; this.tele = 0; this.held = null; this.taunted = 0; this.age = 0; }
  drop() {}
  get stage() { const h = this.me.hp / this.me.maxHp; return h > 0.68 ? 0 : h > 0.36 ? 1 : 2; }
  update(dt) {
    const me = this.me, foe = this.foe, s = this.stage, a = me.action, h = a?.clip.hit;
    this.cool -= dt; this.think -= dt; this.age += dt;
    this.tele += ((a && h && me.state === 'action' && a.t < h[0] ? 1 : 0) - this.tele) * Math.min(1, dt * 18); me.c.wear.uTele.value = this.tele * 0.55;
    me.guarding = false; if (!me.alive()) { me.move.set(0, 0); return; }
    me.lockFace = foe.pos;
    const d = me.pos.distanceTo(foe.pos), to = foe.pos.clone().sub(me.pos).setY(0).normalize(), side = new THREE.Vector3(to.z, 0, -to.x);
    if (me.busy()) {
      me.move.set(0, 0); if (me.state === 'hit' || me.state === 'stagger') this.hurt = me.struck;
      if (me.state === 'hit' && me.struck >= 3 && me.t > 0.12) { me.state = 'idle'; return; }   /* nobody is held for a fifth */
      if (this.next && me.canCancel()) { const n = this.next; this.next = null; if (foe.state !== 'down' && d < 2.2) me.act(n, { target: foe, speed: this.o.atk }); return; }
      // the wild one missed: he goes on past, and it is a moment before his hands come up
      if (h && a && a.name === 'over' && a.t > h[1] + 0.18 && !me.hitDone.has(foe) && !a.spent) { a.spent = true; this.blown = true; }
      return;
    }
    if (this.blown) { this.blown = false; this.cool = 1.1; if (me.anim.moves.winded) me.act('winded', { force: true }); return; }
    this.next = null;
    // three of them taken and he remembers he has feet: back out of it, or an answer thrown from where he stands
    if (this.hurt) { const n = this.hurt; this.hurt = 0; if (n >= (s === 2 ? 3 : 2) && d < 2) { if (s < 2 && Math.random() < 0.4) { me.act('dodge', { dir: to.clone().negate().addScaledVector(side, this.circle * 0.6).normalize() }); this.cool = Math.max(this.cool, 0.4); } else { me.act(s === 2 ? 'over' : 'answer', { target: foe, speed: this.o.atk }); me.steadyT = s === 2 ? 0.8 : 0.6; this.cool = 1.2; }   /* thrown through whatever is coming at him */ return; } }
    // his hands: up in front of him while he remembers them
    me.guarding = s < 2 && d < 1.9 && me.struck < (s ? 1 : 2) && this.cool > 0.15;
    const mv = new THREE.Vector3(), want = s === 0 ? 1.65 : s === 1 ? 1.45 : 1.15;
    if (d > want + 0.2) mv.add(to); else if (d < want - 0.3) mv.addScaledVector(to, -0.9);
    mv.addScaledVector(side, this.circle * (s === 2 ? 0.2 : 0.55)); if (this.think < 0) { this.think = 1 + Math.random() * 1.4; if (Math.random() < 0.45) this.circle *= -1; }
    const l = mv.length(); if (l > 1) mv.multiplyScalar(1 / l); me.move.set(mv.x, mv.z).multiplyScalar(d > 3 ? 0.9 : s === 2 ? 0.7 : 0.5);
    if (this.cool > 0 || d > 2.1 || foe.state === 'down' || !foe.alive()) return;
    this.n++; const r = Math.random();
    if (s === 0) { me.act('lunge', { target: foe, speed: this.o.atk }); this.cool = 1.5 + Math.random() * 0.8; }
    else if (s === 1) { me.act('lunge', { target: foe, speed: this.o.atk }); if (r < 0.75) this.next = 'cut'; this.cool = 1.5 + Math.random() * 0.7; }
    else { me.act('over', { target: foe, speed: this.o.atk * 1.05 }); me.steadyT = 0.7; this.cool = 1.1 + Math.random() * 0.5; }
  }
}
