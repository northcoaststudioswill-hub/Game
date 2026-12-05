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
  }
  noteFoe(name) { this.seen.push(name); if (this.seen.length > 6) this.seen.shift(); }
  update(dt) {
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
    const aggr = (half ? 1.3 : 1) * (1 - this.ease * 0.25);
    if (me.busy()) {
      me.move.set(0, 0);
      if (me.state === 'hit' || me.state === 'stagger') this.wasHurt = true;
      // three taken: he sets himself and answers through the fourth
      if (me.state === 'hit' && me.steadyT > 0 && me.t > 0.14) { me.state = 'idle'; this.wasHurt = false; me.act(d > 2.2 ? 'lunge' : Math.random() < 0.35 ? 'over' : 'cut', { target: foe }); this.cool = 0.7; }
      // the second blow of a pair
      if (this.follow && me.canCancel()) { const n = this.follow; this.follow = null; me.act(n, { target: foe }); }
      return;
    }
    // set: he answers through whatever is coming
    if (me.steadyT <= 0) this.answered = false;
    else if (!this.answered && d < 3.1 && foe.alive()) { this.answered = true; this.wasHurt = false; me.act(d > 2.3 ? 'lunge' : Math.random() < 0.35 ? 'over' : 'cut', { target: foe }); this.cool = 0.6; return; }
    // out of a beating: he does not stand there for the next one
    if (this.wasHurt) {
      this.wasHurt = false;
      if (me.struck >= 2 && d < 2.6) {
        if (Math.random() < 0.6) { const back = toFoe.clone().negate().addScaledVector(side, this.circle * 0.5).normalize(); me.act('dodge', { dir: back }); this.cool = 0.25; }
        else { me.act('cut', { target: foe }); this.cool = 0.9; }
        return;
      }
    }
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
    const want = half ? 2.3 : 2.7;
    const mv = new THREE.Vector3();
    if (d > want + 0.4) mv.add(toFoe);
    else if (d < want - 0.6) mv.addScaledVector(toFoe, -0.9);
    mv.addScaledVector(side, this.circle * 0.6);
    if (this.think < 0) { this.think = 1.0 + Math.random(); if (Math.random() < 0.35) this.circle *= -1; }
    me.move.set(mv.x, mv.z).multiplyScalar(0.58);
    me.guarding = d < 2.8 && me.struck === 0;
    if (this.cool < 0 && d < 3.7 && foe.state !== 'down') {
      this.cool = (0.75 + Math.random() * 0.7) / aggr + this.ease * 0.5;
      const r = Math.random();
      if (r < 0.2 * aggr) { me.act('lunge', { target: foe }); this.pending = { t: 0.16, name: 'cut' }; }     // the feint
      else if (d > 2.1) { me.act('lunge', { target: foe }); if (half && Math.random() < 0.5) this.follow = 'cut'; }
      else if (r < 0.55) { me.act('over', { target: foe }); }
      else { me.act('cut', { target: foe }); if (half && Math.random() < 0.5) this.follow = 'lunge'; }
      if (Math.random() < 0.25 && this.taunted < 3) { this.onTaunt?.(this.taunted++); }
    }
  }
}

// A cadet of the line. Shared `ring` hands out the one attack token, so they come one at a time.
export class CadetAI {
  // o: what kind of man he is. { cool, atk (speed of his blows), guards (holds a guard), parry (chance he reads a cut) }
  constructor(me, foe, ring, i = 0, o = {}) {
    this.me = me; this.foe = foe; this.ring = ring; this.i = i; this.o = o;
    this.cool = (o.cool ?? 1) + i * 0.8; this.circle = i % 2 ? 1 : -1; this.tele = 0; this.read = null;
  }
  update(dt) {
    const me = this.me, foe = this.foe, ring = this.ring;
    if (!me.alive()) { if (ring.token === this) ring.token = null; me.c.wear.uTele.value = 0; return; }
    const d = me.pos.distanceTo(foe.pos);
    const toFoe = foe.pos.clone().sub(me.pos).setY(0).normalize();
    const side = new THREE.Vector3(toFoe.z, 0, -toFoe.x);
    me.lockFace = d < 6 ? foe.pos : null;
    this.cool -= dt;
    const a = me.action, h = a?.clip.hit;
    const wind = a && h && me.state === 'action' && a.t < h[0] ? 1 : 0;
    this.tele += (wind - this.tele) * Math.min(1, dt * 18);
    me.c.wear.uTele.value = this.tele * 0.9;
    const o = this.o;
    if (ring.token === this && !(me.state === 'action' && h)) { ring.token = null; this.cool = Math.max(this.cool, (o.cool ?? 1) + Math.random()); }
    me.guarding = false;
    if (me.busy()) { me.move.set(0, 0); return; }
    // a picket holds his guard while nobody has got through it; a trained blade reads a cut now and then
    me.guarding = !!o.guards && d < 3.2 && me.struck === 0;
    const fa = foe.action, fh = fa?.clip.hit;
    if (o.parry && fa && fa !== this.read && foe.state === 'action' && fh && fa.t < fh[0] + 0.02 && d < 3 && (fa.clip.kind || 'blade') === 'blade') {
      this.read = fa;
      if (Math.random() < o.parry) { me.act('parry'); me.move.set(0, 0); return; }
    }
    const want = 1.9 + this.i * 0.35;
    const mv = new THREE.Vector3();
    if (d > want + 0.25) mv.add(toFoe);
    else if (d < want - 0.4) mv.addScaledVector(toFoe, -0.8);
    else mv.addScaledVector(side, this.circle * 0.6);
    // keep off each other
    for (const o of ring.all) { if (o === this || !o.me.alive()) continue; const off = me.pos.clone().sub(o.me.pos).setY(0), od = off.length(); if (od < 1.5 && od > 0.01) mv.addScaledVector(off, 0.9 / od); }
    const l = mv.length(); if (l > 1) mv.multiplyScalar(1 / l);
    me.move.set(mv.x, mv.z).multiplyScalar(d > 4 ? 1 : 0.62);
    if (d < 2.6 && this.cool <= 0 && !ring.token && foe.alive() && foe.state !== 'down') {
      ring.token = this;
      const r = Math.random();
      me.act(d > 2.1 || r < 0.3 ? 'lunge' : r < 0.8 ? 'cut' : 'over', { target: foe, speed: o.atk ?? 0.72 });
    }
  }
}
