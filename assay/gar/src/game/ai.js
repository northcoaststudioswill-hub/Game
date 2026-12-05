// Captain Vant: the best blade in House Teal, formally trained, never once hungry.
// He keeps the measure, lunges from outside Kael's reach, cuts when crowded, blocks what he can see,
// parries what repeats, and feints (canon: the Ford's pattern is 'feint'). Every attack is telegraphed.
import * as THREE from 'three';

export class DuellistAI {
  constructor(me, foe, opts = {}) {
    this.me = me; this.foe = foe;
    this.think = 0.4; this.circle = Math.random() < 0.5 ? 1 : -1; this.mode = 'measure';
    this.ease = opts.ease ?? 0; // after a lost fight the restart is slightly easier
    this.seen = []; this.tele = 0; this.pending = null; this.cool = 1.2;
    this.taunted = 0;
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
    const w = me.c.wear;
    // telegraph glow while winding up
    const a = me.action, h = a?.clip.hit;
    const wind = a && h && me.state === 'action' && a.t < h[0] ? 1 - a.t / h[0] : 0;
    this.tele += ((wind > 0 ? 1 : 0) - this.tele) * Math.min(1, dt * 18);
    w.uTele.value = this.tele * 0.9;
    if (this.pending) {
      this.pending.t -= dt;
      if (this.pending.t <= 0) { const n = this.pending.name; this.pending = null; me.anim.stop(0.06); me.state = 'idle'; me.action = null; me.act(n); }
    }
    if (me.busy()) { me.move.set(0, 0); return; }
    const half = me.hp < me.maxHp * 0.5;
    const aggr = (half ? 1.35 : 1) * (1 - this.ease * 0.3);
    // react to an attack in progress: block, parry or step out
    const fa = foe.action, fh = fa?.clip.hit;
    if (fa && foe.state === 'action' && fh && fa.t < fh[0] + 0.02 && d < 3) {
      const repeated = this.seen.filter(n => n === fa.name).length >= 2;
      if (repeated && Math.random() < 0.5 * aggr && this.cool < 0.6) { me.act('parry'); this.cool = 0.9; return; }
      if (!fa.clip.guardBreak && Math.random() < 0.85) { me.guarding = true; me.move.set(0, 0); return; }
      if (fa.clip.guardBreak && Math.random() < 0.6 * aggr) { const back = toFoe.clone().negate().addScaledVector(side, this.circle * 0.6).normalize(); me.act('dodge', { dir: back }); return; }
    }
    // measure: keep just outside Kael's reach, circle, then strike
    const want = half ? 1.9 : 2.3;
    const mv = new THREE.Vector3();
    if (d > want + 0.4) mv.add(toFoe);
    else if (d < want - 0.5) mv.addScaledVector(toFoe, -0.8);
    mv.addScaledVector(side, this.circle * 0.55);
    if (this.think < 0) { this.think = 1.2 + Math.random(); if (Math.random() < 0.3) this.circle *= -1; }
    me.move.set(mv.x, mv.z).multiplyScalar(0.55);
    me.guarding = d < 2.6;
    if (this.cool < 0 && d < 2.6) {
      this.cool = (1.1 + Math.random() * 0.8) / aggr + this.ease * 0.6;
      const r = Math.random();
      if (r < 0.22 * aggr) { // the feint: start the lunge, check, cut
        me.act('lunge'); this.pending = { t: 0.13, name: 'cut' };
      } else if (d > 1.7) me.act('lunge');
      else me.act('cut');
      if (Math.random() < 0.25 && this.taunted < 3) { this.onTaunt?.(this.taunted++); }
    }
  }
}
