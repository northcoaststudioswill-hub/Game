/**
 * The courier's own habits: what she does when nobody is steering her. Laid over standing, sitting and walking, and
 * gone the moment she is asked for anything. Her eyes go to whatever is worth looking at: whoever is speaking, a
 * small event, the cat, somebody on the ground, the Heartwell.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';

const v = new THREE.Vector3();

export class IlseHabits {
  constructor(life) { this.life = life; this.G = life.G; this.still = 0; this.next = 4; this.now = null; this.last = null; this.at = null; this.w = 0; this.eye = 0; this.act = null; }
  get P() { return this.G.player; }

  /** Join in with something for a moment: a clip for so many seconds, then done(). The caller holds P.state. */
  perform(clip, secs, done) {
    const P = this.P, C = CLIPS[clip]; this.stop(); if (P.state === 'free') P.state = 'chat'; P.moving = 0;
    if (C.upper) { P.body.play('idle', { fade: 0.25 }); P.body.overlay(clip, 0.3); } else P.body.play(clip, { fade: 0.3 });
    this.act = { clip, t: secs, done, upper: C.upper, hold: clip === 'knock' ? 0.15 : 0.8 };
  }
  /** Knuckles on a door, or a parcel put down on a step. */
  knock() { if (this.P.state === 'free') { this.perform('knock', 1.9, null); for (const t of [700, 1050, 1450]) this.G.later(t, () => this.G.sound.fx?.('latch', { gain: 0.12, rate: 1.4 })); } }
  _endAct(cut) { const a = this.act, P = this.P; this.act = null; if (!a) return; if (a.upper) { if (P.body.anim.overlay?.name === a.clip) P.body.overlay(null, 0.4); } else if (P.body.anim.base.name === a.clip) P.body.play('idle', { fade: 0.4 }); if (P.state === 'chat' && !this.G.dialog) P.state = 'free'; if (!cut) a.done?.(); }
  stop() { if (this.now && this.P.body.anim.overlay?.name === this.now) this.P.body.overlay(null, 0.3); this.now = null; }

  _habit(ctx) {
    const G = this.G, P = this.P, W = G.weather, out = !G.room, cold = out && (G.day >= 84 || W.snow > 0.05 || (G.day > 50 && (ctx.hour > 21 || ctx.hour < 7))), sit = P.state === 'seated', l = [];
    if (out && W.level > 0.3 && !W.snowing) l.push('shade'); if (cold) l.push('blowHands', 'blowHands', 'rubHands'); if (P.energy < 0.3) l.push('holdKey', 'holdKey'); if (G.courier.carrying().length) l.push('satchel', 'satchel'); if (ctx.hour < 9) l.push('stretch');
    l.push('satchel', 'strap', sit ? 'rubHands' : 'shade', 'dust', sit ? 'satchel' : 'stretch', 'scratch'); if (ctx.hour > 21 && !cold) l.push('stretch', 'rubHands'); const k = l.filter((n) => n !== this.last); return k[Math.floor(Math.random() * k.length)];
  }
  update(dt, ctx) {
    const G = this.G, P = this.P, B = P.body, W = G.weather; if (dt <= 0) return;
    if (this.act) { const m = G.input.move; this.act.age = (this.act.age || 0) + dt; if (P.state !== 'chat' || G.dialog) this._endAct(true); else if ((this.act.t -= dt) <= 0 || (this.act.age > this.act.hold && Math.hypot(m.x, m.y) > 0.4)) this._endAct(); return; } // walking off ends it early; nothing is lost by that
    const free = (P.state === 'free' || P.state === 'seated') && !G.dialog && !G.action.busy && !G.fadeTo && !G.action.lamprun.run && G.action.owner !== 'lamprun', o = B.anim.overlay;
    // out in the weather: a collar held shut, a shoulder into the wind
    const wet = free && !G.room && P.state === 'free' && W.level > 0.35, cover = wet && P.moving !== 2 ? (P.moving && Math.hypot(P.pos.x, P.pos.z) > 19 ? 'brace' : 'huddle') : null;
    if (cover !== (B.cover || null)) { const was = B.cover; B.cover = cover; if (!o || o.target === 0 || o.name === was) B.overlay(null, 0.6); }
    const moving = P.moving > 0; this.still = moving ? 0 : this.still + dt;
    if (this.now) { if (!free || moving || (this.t -= dt) <= 0 || (o && o.name !== this.now)) { this.stop(); this.next = 7 + Math.random() * 9; } }
    else if (free && !moving && !cover && (!o || o.target === 0)) { if ((this.next -= dt) <= 0 && this.still > 2.5) { this.now = this.last = this._habit(ctx); const c = CLIPS[this.now]; this.t = c.loop ? 4.5 : c.dur - 0.25; B.overlay(this.now, 0.4); if (this.now === 'satchel') G.sound.fx?.('satchel', { gain: 0.05 }); } } else if (moving) this.next = Math.max(this.next, 1.5);
    this._look(dt, ctx, free);
  }

  /** Something to look at, chosen a couple of times a second. */
  _look(dt, ctx, free) {
    if ((this.eye -= dt) <= 0) {
      this.eye = 0.4; let best = null, bw = 0; const G = this.G, P = this.P, y = P.body.yaw, offer = (o, w, h, head) => { const x = o.x - P.pos.x, z = o.z - P.pos.z, d = Math.hypot(x, z), f = (x * Math.sin(y) + z * Math.cos(y)) / (d || 1); if (f < 0.05 || d < 0.5) return; const k = w * (0.5 + 0.5 * f) / (1 + d * 0.12); if (k > bw) { bw = k; best = { p: o, h, head }; } };
      const L = this.life, R = L.moments.R; if (R && (R.it?.position || R.at || R.M.a?.pos)) offer(R.it?.visible && R.it.position || R.at || R.M.a.pos, 1.5, R.it?.visible ? 0 : 1.2);
      if (!G.room) { offer(L.animals.cat.pos, L.animals.cat.pos.distanceTo(P.pos) < 5 ? 0.9 : 0, 0.2); offer(L.animals.dog.pos, L.animals.dog.pos.distanceTo(P.pos) < 5 ? 0.7 : 0, 0.4); }
      for (const c of G.citizens) { if (!c.awake) continue; const d = c.pos.distanceTo(P.pos); if (d > 9) continue; if (c.state === 'rundown') offer(c.pos, 1.6, 0.4); else if (c.saying > 0) offer(c.pos, 1.3, 0, c); else if (c.fid || c.eye?.at === P) offer(c.pos, 0.6, 0, c); }
      if (!best && this.still > 3 && !G.room && Math.hypot(P.pos.x, P.pos.z) < 18) offer({ x: 0, z: 0 }, 1, 3.4); this.at = best;
    }
    const T = (this.target ||= new THREE.Vector3()); let want = 0; if (this.at && free) { if (this.at.head) { this.at.head.body.headPos(v); v.y += 0.1; } else v.set(this.at.p.x, (this.at.p.y || 0) + this.at.h, this.at.p.z); if (this.w < 0.05) T.copy(v); else T.lerp(v, Math.min(1, dt * 4)); want = this.P.moving === 2 ? 0.25 : this.P.moving ? 0.55 : 0.75; }
    this.w += (want - this.w) * Math.min(1, dt * 3);
  }
}
