/**
 * Somebody on the other side. They keep a distance, take turns, wind up where it can be seen, and pay for missing.
 *
 *   stance  circling; the fight hands out turns to attack (`F.turn`), so that two never strike in the same breath
 *   attack  a wound pose, held and lit; the blow; and a while afterwards when it can't be taken back: that is the opening
 *   open    parried, broken or dazed: nothing they can do about anything
 *
 * A strike that finds them ready is turned aside. Three that land in a row and they get themselves out of it.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { Grip } from './arms.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = Math.random, D = Math.PI / 180;
const NOBODY = { id: 'nobody', name: '', seed: 1, persona: {}, condition: {}, outfit: [] };
export class Foe {
  constructor(F, K, o) {
    this.F = F; this.G = F.G; this.K = K; this.kind = o.kind; this.level = o.level || 1; this.cit = o.cit || null; this._body = o.body || null; this.env = o.env || this.cit?.env; this.name = o.name || K.name; this.awake = true; this.busy = true;
    const L = [0, 0.8, 1, 1.25][this.level] || 1; this.max = this.hp = Math.max(1, Math.round(K.hp * L * F.kind.hp * 2) / 2); this.slow = ([1, 1.15, 1, 0.88][this.level] || 1) * F.kind.tell; this.rest = ([1, 1.15, 1, 0.8][this.level] || 1) * F.kind.rest;
    this.s = 'stance'; this.t = 0; this.cool = 0.6 + rnd() * 0.8; this.side = rnd() < 0.5 ? 1 : -1; this.sideT = 1; this.v = new THREE.Vector3(); this.blocks = 0; this.took = 0; this.tookT = 0; this.glow = 0; this.radius = K.radius || 0.36; this.phase = 0; this.used = {};
    this.grips = (K.arms || []).map((a) => new Grip(this.body, a, 'R', K.mat)); this.main = this.grips.find((g) => g.side === 'R') || null;
  }
  get body() { return this.cit ? this.cit.body : this._body; }
  get dna() { return this.body.dna || NOBODY; }
  get pos() { return this.body.pos; }
  get live() { return !['beaten', 'gone', 'out'].includes(this.s); }
  get grey() { return !!this.K.grey; }
  /** Can they be hurt by anything that touches them? */
  get opened() { return this.s === 'open' || (this.s === 'attack' && this.t > this.tEnd) || this.s === 'held'; }
  get stance() { return this.K.stance; }
  set(s) { this.s = s; this.t = 0; }
  play(n, fade = 0.12, t = 0) { this.body.play(n, { fade, from: t }); this.body.anim.base.speed = 0; }
  at(t) { const b = this.body.anim.base; b.t = Math.min(t, CLIPS[b.name].dur); }
  chest(out) { return out.copy(this.pos).setY(this.pos.y + this.body.H * 0.7); }
  yawTo(p) { return Math.atan2(p.x - this.pos.x, p.z - this.pos.z); }
  face(yaw, rate, dt) { const b = this.body, d = wrap(yaw - b.yaw); b.yaw += Math.sign(d) * Math.min(Math.abs(d), rate * dt); return Math.abs(d); }

  /* ------------------------------------------------------------ every frame */

  update(dt) {
    const p = this.pos; this.t += dt; this.v.set(0, 0, 0); this.tookT = Math.max(0, this.tookT - dt); if (!this.tookT) this.took = 0; this.block_ = Math.max(0, (this.block_ || 0) - dt);
    this[`_${this.s}`]?.(dt);
    if (this.push) { const q = this.push; q.t += dt; const k = Math.max(0, 1 - q.t / q.T); p.x += q.x * k * dt; p.z += q.z * k * dt; if (k <= 0) this.push = null; }
    p.x += this.v.x * dt; p.z += this.v.z * dt; this.F.keep(p, 0.3, this); for (const g of this.grips) g.sync();
  }
  _enter() { if (this.t > 0.5) this.set('stance'); }

  _stance(dt) {
    const F = this.F, I = F.ilse, p = this.pos, K = this.K, d = F.reach(this), yaw = this.yawTo(I.pos); this.cool -= dt; this.face(yaw, 5.5, dt);
    if (!this.plan && this.cool <= 0 && F.turn(this)) { this.plan = this.choose(d); this.planT = 0; }
    let want = K.dist, sp = K.speed; if (this.plan) { want = Math.max(1.1, this.plan.reach * 0.86); sp = K.speed * 1.35; this.planT += dt; if (d <= this.plan.reach + (this.plan.dash || 0) * 0.55 && Math.abs(wrap(yaw - this.body.yaw)) < 0.5) { const a = this.plan; this.plan = null; return this.attack(a); } if (this.planT > 3.4) { this.plan = null; this.cool = 0.5; F.done(this); } }
    this.sideT -= dt; if (this.sideT < 0) { this.sideT = 1.2 + rnd() * 2; this.side = rnd() < 0.5 ? 1 : -1; }
    let f = clamp((d - want) * 1.6, -1, 1), s = this.plan ? 0.15 : 0.62; if (Math.abs(d - want) < 0.25) f = 0; if (!this.plan && f > 0.8) s = 0.25; const off = F.spread(this); // round her, away from each other
    const S = this.side * s + off, to = f > 0 && d > 1.8 ? this.way() : yaw, side = this.via && f > 0 ? 0 : S, vx = Math.sin(to) * f + Math.cos(yaw) * side, vz = Math.cos(to) * f - Math.sin(yaw) * side, l = Math.hypot(vx, vz), v = Math.min(1, l) * sp * (this.plan ? 1 : 0.8); if (l > 0.05) { this.v.set((vx / l) * v, 0, (vz / l) * v); }
    if (this.F.blocked(this) && this.sideT < 1) { this.side *= -1; this.sideT = 1.5; }
    this.walk(l > 0.08 ? v : 0);
  }
  /** Which way to go to get to her: straight, or round whatever is in between. */
  way() {
    const W = this.F.world, I = this.F.ilse.pos, p = this.pos; if ((this.wayT ?? -1) < this.F.time) { this.wayT = this.F.time + 0.3; this.via = W.los(p, I, 0.28) ? null : W.path(p.clone(), I.clone()); }
    const l = this.via; if (!l) return this.yawTo(I); while (l.length > 1 && Math.hypot(l[0].x - p.x, l[0].z - p.z) < 0.4) l.shift(); return l.length ? this.yawTo(l[0]) : this.yawTo(I);
  }
  /** Feet for however they are being moved. */
  walk(v) { const B = this.body, st = this.stance, A = B.anim; if (v < 0.12) { if (A.base.name !== `fg_${st}`) B.play(`fg_${st}`, { fade: 0.2 }); A.base.speed = 1; return; } const r = wrap(Math.atan2(this.v.x, this.v.z) - B.yaw), d = Math.abs(r) < 0.8 ? 'F' : Math.abs(r) > 2.35 ? 'B' : r > 0 ? 'L' : 'R', n = `fg_${st}_${d}`; if (A.base.name !== n && !(this._turned > this.G.frame)) { this._turned = this.G.frame + 10; B.play(n, { fade: 0.18, from: /_[FBLR]$/.test(A.base.name) ? A.base.t : 0 }); } A.base.speed = clamp(v / 1.7, 0.45, 1.8); }

  /** The next attack: near enough, not the same one twice running, and only what this phase of them does. */
  choose(d) {
    const list = this.K.attacks.filter((a) => (a.phase ?? 0) <= this.phase && !(a.until <= this.phase) && a.name !== this.lastA && (a.min || 0) <= d + 0.3); const l = list.length ? list : this.K.attacks.filter((a) => (a.phase ?? 0) <= this.phase); let w = 0; for (const a of l) w += a.w || 1; let x = rnd() * w; for (const a of l) if ((x -= a.w || 1) <= 0) return a; return l[0];
  }
  attack(a, quick) {
    const C = CLIPS[a.clip]; this.set('attack'); this.a = a; this.lastA = a.name; this.C = C; this.tHit = C.tell * (quick || 1) * this.slow * (a.slow || 1); this.k = C.tell / this.tHit; this.landed = null; this.lit = false; this.swished = false; this.tEnd = this.tHit + (C.hit[1] - C.tell) + 0.02; this.tOver = this.tHit + (C.dur - C.tell); this.play(a.clip, 0.16); this.F.sfx(this.grey ? 'fScrape' : 'cloth', { at: this, gain: 0.4 }); if (a.cry && rnd() < 0.35) this.F.bark(this, a.cry); this.began?.(a);
  }
  /** Time in the clip for time in the attack: the wind-up is stretched, the blow isn't. */
  clock(t) { return t < this.tHit ? t * this.k : this.C.tell + (t - this.tHit); }
  _attack(dt) {
    const a = this.a, C = this.C, F = this.F, I = F.ilse, t = this.t, ct = this.clock(t); this.at(ct); const d = F.reach(this);
    if (t < this.tHit - 0.1) { this.face(this.yawTo(I.pos), a.track ?? 4.2, dt); const f = d - Math.max(1.3, a.reach * 0.8); if (Math.abs(f) > 0.15) { const y = this.yawTo(I.pos), v = clamp(f * 1.6, -0.9, 1.1); this.v.set(Math.sin(y) * v, 0, Math.cos(y) * v); } }
    if (!this.lit && t > this.tHit - Math.min(0.42, 0.36 * this.slow)) { this.lit = true; const g = this.main || this.grips[0]; const p = _v; if (g) { g.mesh.updateWorldMatrix(true, false); g.point(0.92, p); } else this.chest(p).y += 0.3; F.fx.glint(p, !a.parry); F.sfx(a.parry ? 'fTell' : 'fTellLow', { at: this, gain: a.parry ? 0.5 : 0.75 }); }
    if (a.dash && ct > C.tell - 0.03 && ct < C.hit[1]) { const v = a.dash / (C.hit[1] - C.tell + 0.03) * (d < 1.15 ? 0.1 : 1), y = this.body.yaw; this.v.set(Math.sin(y) * v, 0, Math.cos(y) * v); }
    this.swinging = ct > C.tell - 0.02 && ct < C.hit[1] + 0.05; if (!this.swished && ct > C.tell) { this.swished = true; F.sfx(a.dmg >= 1.5 ? 'fSweep' : 'fSwish', { at: this, gain: 0.5, rate: 0.8 }); this.struck?.(a); }
    if (!this.landed && ct >= C.hit[0] && ct <= C.hit[1] && !a.harmless) this.reachFor(a, d);
    if (ct > C.hit[1] && !this.landed) { this.landed = 'missed'; F.stats.whiffs++; }
    // blocked, they pull back quickly; missed, they are left hanging
    if (this.landed === 'missed' && a.after && t < this.tEnd + a.after && ct > C.hit[1] + 0.12) { this.stay = (this.stay || 0) + dt; if (this.stay < a.after) { this.t -= dt; this.v.set(0, 0, 0); } }
    if (a.next && this.landed && ct > C.hit[1] + (a.gap || 0.06) && (this.landed !== 'parry')) { const n = this.K.moves[a.next]; if (!a.sure2 || this.landed === 'hit') { this.stay = 0; this.set('stance'); return this.attack(n, n.quick); } }
    if (t > (this.landed === 'block' || this.landed === 'hit' ? Math.min(this.tOver, this.tEnd + 0.3) : this.tOver - 0.14)) { this.stay = 0; this.swinging = false; this.over(); }
  }
  over() { this.set('stance'); this.cool = (this.K.cool || 1.5) * this.rest * (0.75 + rnd() * 0.6); this.F.done(this); this.walk(0); this.body.anim.base.speed = 1; }
  reachFor(a, d) {
    const F = this.F, I = F.ilse, off = Math.abs(wrap(this.yawTo(I.pos) - this.body.yaw)); if (d > a.reach + 0.28 || off > (a.arc || 30) * D) return;
    if (a.low && I.h > 0.25) return; const r = I.take(a, this); this.landed = r; F.met(this, a, r);
  }

  /* ------------------------------------------------------------ being struck */

  /** m: the move, from: a point. Returns 'hit' | 'block' | 'stone' | 'break'. */
  take(m, from) {
    const F = this.F, K = this.K, front = Math.abs(wrap(this.yawTo(from) - this.body.yaw)) < (K.wide || 75) * D; let dmg = m.dmg;
    if (!this.opened && !m.sure && this.wards(m, front)) { this.blocks++; if (m.breaks && !K.firm) { this.open(1.15); return 'break'; } this.fend(); return 'block'; }
    if (this.opened) dmg *= 1.15; return this.wound(dmg, m, from);
  }
  /** Ready for it? A shield always is, from in front; other people are when nothing else is on their mind. */
  wards(m, front) { const K = this.K; if (!front || this.s === 'hit' || (this.s === 'attack' && !K.armor)) return false; if (this.block_ > 0) return !K.armor; const p = K.guard * ([0, 0.75, 1, 1.15][this.level] || 1) * this.F.kind.guard; return K.shield ? true : rnd() < p; }
  fend() { this.block_ = 0.3; this.set('fend'); this.play(`fg_${this.stance}`, 0.05); this.shoved(this.F.ilse.pos, 1.8, 0.2); this.cool = Math.min(this.cool, 0.5); if (this.blocks >= 2) { this.blocks = 0; this.cool = 0; this.sure_ = true; } }
  _fend() { this.at(0.4 * this.t); if (this.t > 0.26) this._answer(); }
  /** Leaned on too long, they stop defending and hit back. */
  _answer() { this.set('stance'); if (this.sure_ && this.K.attacks.length && !this.grey && this.F.reach(this) < 2.4) { this.sure_ = false; if (this.F.turn(this, true)) { const a = this.choose(this.F.reach(this)); this.attack(a); } } }
  wound(dmg, m, from) {
    const F = this.F; this.hp = Math.max(0, this.hp - dmg); this.took++; this.tookT = 1.3; this.blocks = 0; F.stats.hits++;
    if (this.hp <= 0) { this.fall(from); return 'hit'; }
    this.turnPhase?.();
    this.cool = Math.min(this.cool, 0.7) - 0.15; if (this.K.armor && !this.opened && (!m.heavy || this.grey)) { this.shoved(from, m.push, 0.15); return 'hit'; }
    if (this.s === 'attack') F.done(this); this.stay = 0; this.plan = null; this.swinging = false;
    // three in a row is all anybody stands still for
    if (this.took >= (this.K.stands || 4)) { this.took = 0; this.shoved(from, 4.6, 0.36); this.set('getoff'); this.play(`fg_${this.stance}_B`, 0.08); this.cool = Math.min(this.cool, 0.35); return 'hit'; }
    const long = this.s === 'open' ? Math.max(0, this.openT - this.t) : 0; if (long > 0.45 && !m.heavy) { this.shoved(from, m.push * 2, 0.2); return 'hit'; }
    if (!this.opened) this.sure_ = true; // poked while they were ready: the next thing they do is hit back
    this.set('hit'); this.hitT = m.heavy ? 0.62 : 0.34; this.play('foeHitL', 0.03); this.shoved(from, m.push * 3.4 * (this.K.weight || 1), 0.3); return 'hit';
  }
  _hit() { this.at(Math.min(0.42, this.t * (0.42 / this.hitT))); if (this.t > this.hitT) { this.block_ = 0.75; this._answer(); } }
  _getoff() { this.body.anim.base.speed = 1.7; if (this.t > 0.36) { this.block_ = 1; this.sure_ = true; this.cool = 0; this._answer(); } }
  open(T) { if (this.s === 'attack') this.F.done(this); this.stay = 0; this.plan = null; this.swinging = false; this.set('open'); this.openT = T; this.play('foeOpen', 0.05); this.shoved(this.F.ilse.pos, 1.6, 0.2); }
  _open() { this.at(Math.min(1.09, this.t * (1.1 / Math.max(1.1, this.openT)))); if (this.t > this.openT) { this.set('stance'); this.block_ = 0.6; this.cool = Math.max(this.cool, 0.5); } }
  shoved(from, v, T = 0.3) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.push = { x: Math.sin(a) * v, z: Math.cos(a) * v, t: 0, T }; }
  letGo() { if (this.s === 'held') this.open(1.0); }
  fall(from) { const F = this.F; F.done(this); this.swinging = false; this.shoved(from, 2.4, 0.4); this.set('beaten'); this.play('foeOpen', 0.05); F.beat(this); }
  _beaten() { const t = this.t; if (t < 0.55) this.at(t * 1.2); else { if (this.body.anim.base.name === 'foeOpen') { this.body.play('foeKneel', { fade: 0.4 }); this.F.sfx('fThud', { at: this, gain: 0.35 }); for (const g of this.grips) { this.F.drop(g, this); } } this.body.anim.base.speed = 1; } }
  _out() {}
}
const _v = new THREE.Vector3();
