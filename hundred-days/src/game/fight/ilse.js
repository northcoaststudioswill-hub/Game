/**
 * Ilse with the key-blade in her hands: what she can do, how long it takes, and what it can be broken off into.
 *
 * Her health is her spring, in turns. Every move is a clip plus a row of times: when it lands (the clip says), when the next
 * strike may follow, when she may step out of it, when she is free. Presses are buffered (hands.js), so the string plays as
 * fast as it is asked for and no faster.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { Grip } from './arms.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI / 180;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** go: [from, to, metres]; arc: degrees either side; push: how far it sends them. */
export const MOVES = {
  cut1: { clip: 'fgCut1', chain: 0.2, dodge: 0.2, free: 0.36, dmg: 1, reach: 1.85, arc: 75, go: [0.03, 0.15, 0.5], push: 0.35, next: 'cut2' },
  cut2: { clip: 'fgCut2', chain: 0.22, dodge: 0.21, free: 0.38, dmg: 1, reach: 1.85, arc: 75, go: [0.03, 0.16, 0.5], push: 0.35, next: 'cut3' },
  cut3: { clip: 'fgCut3', dodge: 0.36, free: 0.56, dmg: 2, reach: 2.1, arc: 40, go: [0.1, 0.25, 0.7], push: 1.5, heavy: 1 },
  spin: { clip: 'fgSpin', dodge: 0.52, free: 0.7, dmg: 3, reach: 2.15, arc: 180, go: [0.04, 0.36, 0.5], push: 1.5, heavy: 1, round: [0.05, 0.5, 1], breaks: 1 },
  spin2: { clip: 'fgSpin', dodge: 0.52, free: 0.72, dmg: 4, reach: 2.9, arc: 180, go: [0.04, 0.36, 0.5], push: 2, heavy: 1, round: [0.05, 0.5, 2], breaks: 1 },
  leap: { clip: 'fgLeap', dodge: 0.56, free: 0.7, dmg: 2.5, reach: 2.0, arc: 45, go: [0.08, 0.43, 2.5], push: 1.2, heavy: 1, up: [0.08, 0.43, 0.62], breaks: 1, safe: [0.1, 0.36] },
  plunge: { clip: 'fgLeap', dodge: 0.56, free: 0.68, dmg: 3.5, reach: 2.4, arc: 70, go: [0, 0.01, 0], push: 1.7, heavy: 1, breaks: 1, safe: [0, 0.6] }, // from a roof (move/tricks.js)
  thrust: { clip: 'fgThrust', dodge: 0.3, free: 0.44, dmg: 3, reach: 2.4, arc: 30, go: [0.06, 0.18, 0.9], push: 1.4, heavy: 1, sure: 1 },
  shove: { clip: 'fgShove', dodge: 0.28, free: 0.4, dmg: 0.5, reach: 1.45, arc: 60, go: [0.08, 0.2, 0.6], push: 1.5, heavy: 1, breaks: 1, blunt: 1 },
};
const STEPS = {
  sideL: { clip: 'fgSideL', T: 0.36, go: 1.7, safe: [0.02, 0.27], free: 0.27 }, sideR: { clip: 'fgSideR', T: 0.36, go: 1.7, safe: [0.02, 0.27], free: 0.27 },
  hop: { clip: 'fgHopB', T: 0.42, go: 1.9, safe: [0.02, 0.27], free: 0.31 }, roll: { clip: 'roll', T: 0.56, go: 2.7, safe: [0.03, 0.42], free: 0.42 },
};
const FULL = 0.62, FULLER = 1.5;

export class Fighter {
  constructor(F) { this.F = F; this.G = F.G; this.P = F.G.player; this.hit = new Set(); this.max = 8; this.turns = 8; this.v = new THREE.Vector3(); this.reset(); }
  reset() { this.s = 'move'; this.t = 0; this.safe = 0; this.tire = 0; this.warded = 0; this.fresh = 9; this.lean = 0; this.h = 0; this.wind = 0; this.unarmed = false; this.stiff = 0; this.combo = 0; this.push = null; this.spun = 0; this.riposte = 0; this.last = null; this.stepped = 9; this.anti = 0; }
  get B() { return this.P.body; } get pos() { return this.P.body.pos; }
  get grip() { if (!this._grip || this._grip.body !== this.B) this._grip = new Grip(this.B, 'keyblade'); return this._grip; }
  get guarding() { return this.s === 'move' && this.warded > 0.04 && !this.unarmed; }
  get busy() { return this.s !== 'move'; }

  /* ------------------------------------------------------------ playing clips by the fight's own clock */

  _play(name, fade = 0.07, t = 0) { const B = this.B; B.anim.overlay && B.overlay(null, 0.1); B.play(name, { fade, from: t }); B.anim.base.speed = 0; }
  _at(t) { const b = this.B.anim.base; b.t = Math.min(t, CLIPS[b.name]?.dur ?? t); }
  enter(s, o = {}) { this.s = s; this.t = 0; this.hit.clear(); this.m = o.m || null; this.step = o.step || null; this.yaw0 = this.B.yaw; }

  start(name, H) {
    const m = MOVES[name], F = this.F, T = F.target; this.enter('strike', { m }); this.name = name; this.last = { name, at: F.time };
    // a strike goes to whoever it is plainly meant for
    const aim = F.nearest(this.pos, m.reach + m.go[2] + 1.2, H.m > 0.3 && !H.guard ? H.yaw : this.B.yaw, H.m > 0.3 && !H.guard ? 1.0 : 1.9) || (T && F.reach(T) < 5 ? T : null); this.aim = aim;
    this.want = aim ? Math.atan2(aim.pos.x - this.pos.x, aim.pos.z - this.pos.z) : H.m > 0.3 ? H.yaw : this.B.yaw;
    this._play(m.clip, name === 'cut1' || name === 'leap' ? 0.07 : 0.05); this.didSwish = false; F.stats.strikes++; F.swung?.(this.last);
  }
  dodge(H) {
    const T = this.F.target, F = this.F; let k = 'hop', yaw = this.B.yaw + Math.PI;
    if (H.m > 0.3) { const face = T ? Math.atan2(T.pos.x - this.pos.x, T.pos.z - this.pos.z) : this.B.yaw, r = wrap(H.yaw - face); yaw = H.yaw; k = !T || H.run || Math.abs(r) < 0.75 ? 'roll' : Math.abs(r) > 2.4 ? 'hop' : r > 0 ? 'sideL' : 'sideR'; }
    const st = STEPS[k]; this.enter('step', { step: st }); this.name = k; this.go = yaw; this.stepped = 0; F.stats.dodges++; if (k === 'roll') { this.want = yaw; } this._play(st.clip, 0.05); F.sfx('cloth', { gain: 0.4 }); F.sfx('fSwish', { gain: 0.1, rate: 0.7 });
  }
  ward(on) { this.warded = on ? this.warded + 0.0001 : 0; }

  /* ------------------------------------------------------------ every frame */

  update(dt, H) {
    const F = this.F, P = this.P, p = this.pos, T = F.target; this.t += dt; this.fresh += dt; this.stepped += dt; this.riposte = Math.max(0, this.riposte - dt); this.anti = Math.max(0, this.anti - dt); this.tire = Math.max(0, this.tire - dt * (this.guarding ? 0.14 : 0.4)); this.safe = Math.max(0, this.safe - dt); this.v.set(0, 0, 0);
    // a parry is a guard raised at the last moment, or A
    if (H.wants('guard') && !(this.anti > 0)) { H.take('guard'); this.fresh = 0; this.anti = 0.34; } if (H.wants('parry') && ['move', 'parry'].includes(this.s)) { H.take('parry'); if (!this.anti) { this.fresh = 0; this.anti = 0.5; if (this.s === 'move' && !H.guard) { this.enter('parry'); this._play('fgParry', 0.04); this.whiff = true; } } }
    this[`_${this.s}`]?.(dt, H, T);
    if (this.push) { const q = this.push; q.t += dt; const k = Math.max(0, 1 - q.t / q.T); p.x += q.x * k * dt; p.z += q.z * k * dt; if (k <= 0) this.push = null; }
    p.x += this.v.x * dt; p.z += this.v.z * dt; F.keep(p, 0.28, this); P.lift = this.h > 0.002 ? this.G.world.floor(p.x, p.z) + this.h : undefined;
    this.grip.sync();
  }
  _face(yaw, rate, dt) { const d = wrap(yaw - this.B.yaw); this.B.yaw += Math.sign(d) * Math.min(Math.abs(d), rate * dt * Math.min(1, 0.25 + Math.abs(d))); return Math.abs(d); }

  _move(dt, H, T) {
    const F = this.F, B = this.B, p = this.pos, A = B.anim;
    if (this.unarmed && F.lost && Math.hypot(F.lost.x - p.x, F.lost.z - p.z) < 0.95) F.pickUp();
    if (H.take('dodge')) return this.dodge(H);
    if (H.wants('strike')) {
      const far = T ? F.reach(T) : 9;
      if (this.unarmed) { H.take('strike'); return this.start('shove', H); }
      if (H.guard && this.F.knows('lean') && far < 1.9) { H.take('strike'); return this.start('shove', H); }
      if (this.riposte > 0 && this.F.knows('count')) { H.take('strike'); this.riposte = 0; return this.start('thrust', H); }
      if (((H.run && H.m > 0.5) || (H.guard && H.m > 0.5 && Math.abs(wrap(H.yaw - B.yaw)) < 0.7)) && far > 1.9 && far < 5.5) { H.take('strike'); return this.start('leap', H); }
      H.take('strike'); return this.start('cut1', H);
    }
    const guard = H.guard && !this.unarmed, run = H.run && H.m > 0.4 && !guard, face = T && !run && F.soft(H) ? Math.atan2(T.pos.x - p.x, T.pos.z - p.z) : null; this.warded = guard ? this.warded + dt : 0;
    if (H.m > 0.12) {
      const sp = run ? this.P.runSpeed * 0.96 : (guard ? 1.75 : 2.55) * Math.max(0.45, H.m); this.v.set(Math.sin(H.yaw) * sp, 0, Math.cos(H.yaw) * sp);
      this._face(face ?? H.yaw, face === null ? 11 : 13, dt);
      if (run) { if (A.base.name !== 'run') B.play('run', { fade: 0.18 }); A.base.speed = 1.05; }
      else { const r = wrap(H.yaw - B.yaw), d = Math.abs(r) < 0.8 ? 'F' : Math.abs(r) > 2.35 ? 'B' : r > 0 ? 'L' : 'R', n = `fg_${guard ? 'ward' : 'ilse'}_${d}`; if (A.base.name !== n) B.play(n, { fade: 0.14, from: /_[FBLR]$/.test(A.base.name) ? A.base.t : 0 }); A.base.speed = sp / 1.75; }
    } else { if (face !== null) this._face(face, 13, dt); const n = guard ? 'fg_ward' : 'fg_ilse'; if (A.base.name !== n) B.play(n, { fade: 0.14 }); A.base.speed = 1; }
    // the hand that goes on holding X after a strike has landed is winding up for the next
    if (H.strike && !guard && !this.unarmed && (this.wind += dt) > 0.12) { this.enter('charge'); this.full = 0; B.play('fgCharge', { fade: 0.16 }); }
    if (!H.strike) this.wind = 0;
  }
  _strike(dt, H, T) {
    const m = this.m, t = this.t, F = this.F, C = CLIPS[m.clip]; void T; this._at(t);
    if (t < 0.12 && !m.round) { if (this.aim && this.aim.live) this.want = Math.atan2(this.aim.pos.x - this.pos.x, this.aim.pos.z - this.pos.z); this._face(this.want, 22, dt); }
    if (m.round) { const u = sm(m.round[0], m.round[1], t); this.B.yaw = this.yaw0 + Math.PI * 2 * m.round[2] * u; }
    // in towards them, but never through them
    const [a, b, L] = m.go; if (t > a && t < b) { let v = L / (b - a); const d = this.aim?.live ? F.reach(this.aim) : 9, y = m.round ? this.yaw0 : this.B.yaw; if (d < 1.15) v = 0; else if (d - 1.1 < L && m.go[2] > 1) v = Math.min(v, (d - 1.1) / Math.max(0.05, b - t)); else if (d > 1.6 && d < 3 && !m.round) v *= 1.35; this.v.set(Math.sin(y) * v, 0, Math.cos(y) * v); }
    if (m.up) { const u = clamp((t - m.up[0]) / (m.up[1] - m.up[0]), 0, 1); this.h = u < 1 ? m.up[2] * 4 * u * (1 - u) : 0; }
    this.swinging = t > C.hit[0] - 0.05 && t < C.hit[1] + 0.06;
    if (!this.didSwish && t > C.hit[0] - 0.05) { this.didSwish = true; F.sfx(m.heavy ? 'fSweep' : 'fSwish', { gain: m.heavy ? 0.4 : 0.32, rate: m.next === 'cut3' ? 1.12 : m.heavy ? 1 : 1.0 }); if (m.up) this.landed = false; }
    if (m.up && !this.landed && t > m.up[1]) { this.landed = true; F.fx.puff(this.pos, 5); F.sfx('fThud', { gain: 0.35 }); F.G.rumble(0.35, 0.15, 90); F.fx.kick(0.25); }
    if (t >= C.hit[0] && t <= C.hit[1]) F.cut(this, m);
    if (!H.strike) this.held = false; else if (t < 0.05) this.held = true;
    const go = H.guard && H.wants('dodge') ? m.dodge * 0.9 : m.dodge;
    if (t > go && H.take('dodge')) { this.h = 0; return this.dodge(H); }
    if (m.next && t > m.chain && H.wants('strike') && !H.guard) { H.take('strike'); return this.start(m.next, H); }
    if (t > m.free) {
      if (m.next && H.strike && this.held) { this.enter('charge'); this.full = 0; this.B.play('fgCharge', { fade: 0.16 }); return; }
      if (H.m > 0.2 || H.guard || H.wants('strike') || t >= C.dur) this.free(0.16);
    }
  }
  free(fade = 0.15) { this.s = 'move'; this.t = 0; this.h = 0; this.swinging = false; this.wind = 0; const n = this.B.anim.base.name; if (n !== 'fg_ilse') this.B.play('fg_ilse', { fade }); this.B.anim.base.speed = 1; }

  _charge(dt, H, T) {
    const F = this.F, B = this.B; B.anim.base.speed = 1; if (H.take('dodge')) return this.dodge(H);
    if (T && F.soft(H)) this._face(Math.atan2(T.pos.x - this.pos.x, T.pos.z - this.pos.z), 9, dt); if (H.m > 0.15) this.v.set(Math.sin(H.yaw) * 1.25, 0, Math.cos(H.yaw) * 1.25);
    const was = this.full; this.full += dt; if (Math.floor(was / 0.12) !== Math.floor(this.full / 0.12) && this.full < FULL + 0.05) { F.sfx('ratchet', { gain: 0.16 + 0.2 * this.full, rate: 0.9 + this.full * 0.9 }); F.G.rumble(0.05, 0.15 + 0.2 * this.full, 50); }
    if (was < FULL && this.full >= FULL) { F.sfx('fFull', { gain: 0.5 }); F.G.rumble(0.2, 0.5, 120); this.grip.mesh.updateWorldMatrix(true, false); F.fx.glint(this.grip.point(0.9, _v)); }
    if (F.knows('second') && was < FULLER && this.full >= FULLER) { F.sfx('fFull', { gain: 0.6, rate: 1.335 }); F.G.rumble(0.5, 0.7, 160); F.fx.sparks(this.grip.point(0.9, _v), 8, { v: 2 }); }
    if (this.full > FULL && F.G.frame % 5 === 0) F.fx.sparks(this.grip.point(0.6 + Math.random() * 0.4, _v), 1, { v: 1.2, life: 0.25 });
    if (!H.strike) { if (this.full >= FULL) { const s2 = F.knows('second') && this.full >= FULLER; this.start(s2 ? 'spin2' : 'spin', H); this.yaw0 = this.B.yaw; F.stats.spins++; } else this.free(); }
  }
  _step(dt, H) {
    const st = this.step, t = this.t, C = CLIPS[st.clip], u = t / st.T; this._at(u * C.dur); void dt;
    if (st.clip === 'roll') { this._face(this.want, 26, dt); this.P.env.surfaceY = this.G.world.floor(this.pos.x, this.pos.z); }
    const v = (st.go / st.T) * (u < 0.75 ? 1.22 : 0.35); this.v.set(Math.sin(this.go) * v, 0, Math.cos(this.go) * v);
    if (t > st.safe[0] && t < st.safe[1]) this.safe = Math.max(this.safe, 0.02);
    if (t > st.free) {
      // out of a roll and straight up into them
      if (H.wants('strike') && !this.unarmed) { H.take('strike'); const T = this.F.target, d = T ? this.F.reach(T) : 9; return this.start(this.name === 'roll' && d > 1.6 ? 'leap' : this.riposte > 0 && this.F.knows('count') ? 'thrust' : 'cut1', H); }
      if (H.wants('dodge') && t > st.T * 0.86) { H.take('dodge'); return this.dodge(H); }
    }
    if (t >= st.T) this.free(0.12);
  }
  _parry(dt, H) { this._at(this.t); if (this.t > 0.18 && !this.whiff) { if (H.wants('strike') && this.F.knows('count')) { H.take('strike'); this.riposte = 0; return this.start('thrust', H); } if (H.wants('strike')) { H.take('strike'); return this.start('cut1', H); } } if (this.t > 0.2 && H.take('dodge')) return this.dodge(H); if (this.t > (this.whiff ? 0.42 : 0.3)) this.free(0.12); }
  _block(dt, H) { this._at(this.t); this.warded += dt; if (this.t > 0.16 && H.take('dodge')) return this.dodge(H); if (this.t > 0.2 && H.wants('strike')) { H.take('strike'); return this.start(this.F.knows('lean') && H.guard ? 'shove' : 'cut1', H); } if (this.t > 0.26) { this.free(0.1); this.warded = 0.1; } }
  _hurt(dt, H) { this._at(this.t); if (this.t > 0.28 && H.take('dodge')) return this.dodge(H); if (this.t > 0.42) this.free(0.12); }
  _down(dt, H) { const t = this.t; this._at(t < 0.62 ? 0.25 + t * 1.6 : 1.3 + 0.5 * sm(0.62, 1, t)); this.safe = 0.3; if (t > 0.75 && (H.take('dodge') || t > 1.15)) { this.enter('rise'); this._play('getUp', 0.12, 0.5); } }
  _rise() { this._at(0.5 + this.t * 2.9); this.safe = 0.35; if (this.t > 0.6) this.free(0.12); }
  _held(dt, H) { this._at(Math.min(0.2, this.t)); if (H.take('dodge') && this.by) { const f = this.by; this.by = null; f.letGo?.(); return this.dodge(H); } if (this.t > 0.7) { this.by = null; this.free(); } }
  _stiffen(dt) { void dt; if (this.t > this.stiff) { this.B.anim.speed = 1; this.free(0.25); this.safe = 0.5; } }
  _draw() { this._at(this.t); if (this.t > 0.2) this.grip.where !== 'hand' && !this.unarmed && this.grip.put('hand'); if (this.t > 0.6) this.free(0.12); }
  _sheathe() { this._at(Math.max(0, 0.42 - this.t)); if (this.t > 0.24 && this.grip.where === 'hand') { this.grip.put('back'); this.F.sfx('latch', { gain: 0.25 }); } if (this.t > 0.44) { this.s = 'none'; this.B.play('idle', { fade: 0.35 }); } }
  _finish() { this._at(this.t); }
  _none() {}

  /* ------------------------------------------------------------ being hit */

  /** a: the attack, f: who by. Returns what became of it: miss is the fight's business, the rest are said here. */
  take(a, f) {
    const F = this.F, to = Math.atan2(f.pos.x - this.pos.x, f.pos.z - this.pos.z), front = Math.abs(wrap(to - this.B.yaw)) < 1.35, W = F.window;
    if (this.safe > 0 || ['down', 'rise', 'sheathe', 'finish', 'none', 'draw'].includes(this.s) || (this.s === 'strike' && this.m.safe && this.t > this.m.safe[0] && this.t < this.m.safe[1])) return 'dodged';
    const ready = this.s === 'move' || this.s === 'parry' || this.s === 'block';
    if (ready && this.fresh < W && front && a.parry && !this.unarmed) { this.enter('parry'); this.whiff = false; this._play('fgParry', 0.03); this.riposte = 1.2; this.safe = 0.35; this.anti = 0; this.fresh = 9; return 'parry'; }
    if (ready && this.warded > 0 && front && !a.sure && !this.unarmed) {
      this.tire += a.dmg * 0.24 * F.kind.harm; F.stats.blocks++;
      if (this.tire < 1) { this.enter('block'); this._play('fgBlock', 0.03); this.shoved(f, 1.6 + a.dmg); return 'block'; }
      this.tire = 0.4; this.enter('hurt'); this._play('fgHurt', 0.03); this.shoved(f, 3); this.safe = 0.5; F.say('Your arms give. Don’t hold it up for ever.', 1); return 'broke';
    }
    this.lose(a.dmg * F.harm); this.B.yaw = this.s === 'strike' && this.m?.round ? this.yaw0 : this.B.yaw; this.h = 0; this.swinging = false;
    if (a.down && this.turns > 0) { this.enter('down'); this._play('fall', 0.06, 0.25); this.shoved(f, 5); } else { this.enter('hurt'); this._play('fgHurt', 0.03); this.shoved(f, a.push ?? 3); }
    this.safe = 0.75; return 'hit';
  }
  lose(x) { this.turns = Math.max(0, Math.round((this.turns - x) * 4) / 4); this.F.stats.lost += x; }
  shoved(f, v) { const a = Math.atan2(this.pos.x - f.pos.x, this.pos.z - f.pos.z); this.push = { x: Math.sin(a) * v, z: Math.cos(a) * v, t: 0, T: 0.32 }; }
  freeze(T) { this.enter('stiffen'); this.stiff = T; this.B.anim.base.speed = 0; }
  /** The fight begins with her landing on them. */
  plunge(fall = 2) { this.grip.put('hand'); this.start('plunge', { m: 0, yaw: this.B.yaw }); this.m = { ...this.m, dmg: clamp(2 + fall * 0.4, 2.5, 5) }; this.t = 0.36; this.didSwish = true; this.safe = 0.5; }
  draw() { this.enter('draw'); this.grip.put('back'); this._play('fgDraw', 0.2); this.F.sfx('fSwish', { gain: 0.2, rate: 0.8 }); this.F.G.later(260, () => this.F.sfx('fParry', { gain: 0.16, rate: 1.5 })); }
}
const _v = new THREE.Vector3();
void D;
