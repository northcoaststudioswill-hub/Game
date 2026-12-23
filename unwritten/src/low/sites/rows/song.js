// The note in the rows, and what stops it.
//
// He lays a hand on the first jar of a row and it gives its note, and the note goes along the row from jar to jar.
// It goes on only while someone is by to hear it: it runs a few jars ahead of him and waits. If he makes a noise it
// goes down into the jar it was in, and comes up out of the same one when it is quiet again. Nothing here can be
// lost for good, and nothing has to be walked twice.
//
// Ten of the thirteen rows hum and pass it from end to end. Three do not (field.js FAULTS): it stops at the jar
// before whatever is wrong, and stays there, breathing, until that is put right, and then goes on.
//   sand    the next jar is full to the rim               scoop it out
//   turn    the next jar has been turned on its foot,     turn it: the two notes throb together, slower as it comes
//           and gives not quite the same note             round, and are still when it stands as it was set
//   gap     there is no next jar, only its worn ring      stand in the place and keep still
// When all three rows hum, every row takes the note up (Field: the finale, and what stays different after).

import { clamp, clamp01, smoothstep } from '../../../core/math.js';
import { REGION } from '../../../character/anatomy.js';
import { F, ROWS, NROWS, FAULTS, SILENT, PLACES, jarAt } from './field.js';
import { N, NT, RIM } from './jars.js';
import { pitch, jarRing, jarDull, sandOut, jarHome, through, rowSwell, dustFall } from './voices.js';
import * as THREE from 'three';

const PACE = 1.72, AHEAD = 8.5, LOST = 34;           // jars a second; metres it goes ahead of him; metres off and it is gone
const UP = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _w = new THREE.Vector3();

export class Song {
  constructor(site) {
    this.site = site; this.env = new Float32Array(N + NT); this.wm = new Float32Array(N + NT); this.on = new Float32Array(NROWS);
    this.n = null; this.turning = null; this.beatPh = 0; this.thru = 0; this.fin = null; this.t = 0; this.onStop = null; this.onRow = null; this.onDone = null;
    this.stat = { stops: 0, hushed: 0 };
  }
  get S() { return this.site.saved; }
  fixed(f) { return !!this.S[f.id]; }
  sound(i) { return this.site.done || SILENT.indexOf(i) < 0 || !!this.S['row' + i]; }
  /** Where a jar's mouth is. */
  mouth(j, out) { const J = this.site.jars; return out.set(J.x[j.id], J.y[j.id] + J.h[j.id], J.z[j.id]); }

  start(row) {
    if (this.fin) return; const j = jarAt(row, 0);
    this.n = { row, k: 0, u: 0, st: 'run', warm: this.site.done ? 0.5 : 0, away: 0, f: null, t: 0, near: 0 }; this._hit(j, 1);
    this.site.game.character.surge(REGION.ARM_R, 0.5, 1.4);
  }
  _hit(j, loud) { this.env[j.id] = 1; this.wm[j.id] = this.n ? this.n.warm : 0; if (loud) jarRing(this.site.S, this.mouth(j, _p), j.row, loud); }

  update(dt, ctx) {
    this.t += dt; const n = this.n, p = ctx.pos, site = this.site, env = this.env;
    const dk = Math.exp(-dt * 1.15); for (let i = 0; i < env.length; i++) if (env[i] > 0) env[i] = env[i] < 0.004 ? 0 : env[i] * dk;
    if (this.fin) { this._finale(dt, ctx); return; }
    if (this.turning) this._turn(dt, ctx);
    site.voices.throb(0, 200, 0);
    if (!n) return;
    const r = ROWS[n.row], j = jarAt(n.row, n.k), d = Math.hypot(p.x - j.x, p.z - j.z); n.d = d; n.t += dt;
    // too far off to hear it
    n.away = d > LOST ? n.away + dt : 0; if (n.away > 5) { this.n = null; return; }
    if (n.st === 'down') { if (site.hush < 0.25) { n.st = n.f ? 'stop' : 'run'; n.u = 0; this._hit(j, 0.6); } return; }
    if (site.hush > 0.6) { n.st = 'down'; this.stat.hushed++; this.thru = 0; for (let q = -6; q <= 1; q++) { const k = n.k + q; if (k >= 0 && k < r.n) env[jarAt(n.row, k).id] *= 0.1; } jarDull(site.S, this.mouth(j, _p), n.row); return; }
    if (n.st === 'run') {
      if (d > AHEAD) { env[j.id] = Math.max(env[j.id], 0.62 + 0.25 * Math.sin(this.t * 3.2)); this.wm[j.id] = n.warm; return; }
      n.u += dt * PACE; if (n.u < 1) { env[j.id] = Math.max(env[j.id], 0.8); return; }
      n.u = 0;
      if (n.k + 1 >= r.n) { this._end(); return; }
      const nx = jarAt(n.row, n.k + 1), f = nx.fault;
      if (f && !this.fixed(f)) { n.f = f; n.st = 'stop'; n.t = 0; this.stat.stops++; if (f.kind === 'gap') this.mouth(j, _p); else this.mouth(nx, _p); jarDull(site.S, _p, n.row); if (f.kind === 'turn') env[nx.id] = 0.9; if (this.onStop) this.onStop(f); return; }
      n.k++; if (f && f.kind === 'gap') { this.wm[nx.id] = 1; n.warm = 1; } else this._hit(nx, 0.72); return;
    }
    if (n.st === 'stop') {
      const f = n.f, nx = jarAt(n.row, n.k + 1), ph = 0.5 + 0.5 * Math.sin(this.t * 2.1); this.wm[j.id] = n.warm;
      if (this.fixed(f)) { this._go(); return; }
      if (f.kind === 'turn') {
        const off = this.off(f), beat = Math.sign(off) * Math.pow(Math.abs(off), 0.8) * 2.6; this.beatPh += dt * beat * Math.PI * 2; const b = 0.5 + 0.5 * Math.cos(this.beatPh);
        env[j.id] = Math.max(0.3, 0.25 + 0.7 * b); env[nx.id] = Math.max(0.12, 0.1 + 0.85 * b); this.wm[nx.id] = n.warm;
        const L = ctx.sound && ctx.sound.listener, dx = nx.x - p.x, dz = nx.z - p.z, dd = Math.hypot(dx, dz) || 1, pan = L && dd > 1 ? clamp((dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / dd, -1, 1) * -0.6 : 0;
        site.voices.throb(clamp01(1.25 - dd / 15), pitch(n.row), beat, pan);
      } else env[j.id] = Math.max(env[j.id], 0.45 + 0.4 * ph);
      if (f.kind === 'gap') this._stand(dt, ctx, nx, f);
    }
  }
  _go() { const n = this.n; n.f = null; n.st = 'run'; n.u = 0.6; n.t = 0; }
  fix(f) { this.S[f.id] = 1; this.site.save(); if (this.n && this.n.f === f) this._go(); }
  _end() {
    const n = this.n, row = n.row; this.n = null;
    if (!this.sound(row)) { this.S['row' + row] = 1; this.site.save(); if (this.onRow) this.onRow(row); if (SILENT.every((i) => this.S['row' + i])) this.done(); }
  }

  // ---------------------------------------------------------------- the jar full of sand
  scoop(f) { const j = jarAt(f.row, f.k); this.S.scoop = (this.S.scoop || 0) + 1; this.site.save(); sandOut(this.site.S, this.mouth(j, _p)); if (this.S.scoop >= 2) { jarRing(this.site.S, _p, f.row, 0.5); this.fix(f); this.site.pileFrom(1); } }

  // ---------------------------------------------------------------- a jar turned on its foot
  off(f) { return this.fixed(f) ? 0 : this.site.offs[f.id]; }
  take(f) {
    const c = this.site.game.controller, j = jarAt(f.row, f.k), J = this.site.jars; const a = Math.atan2(c.pos.x - j.x, c.pos.z - j.z);
    this.turning = { f, j, a, v: 0, t: 0, still: 0, out: 0, grip: 0, base: J.yaw[j.id] - this.site.offs[f.id], c0: this.site.offs[f.id] }; this._reach(); c.startInteract(_w, 1.6, null);
  }
  _reach() { const T = this.turning, J = this.site.jars, a = T.a + T.grip; _w.set(T.j.x + Math.sin(a) * 0.44, J.y[T.j.id] + J.h[T.j.id] * 0.72, T.j.z + Math.cos(a) * 0.44); }
  _turn(dt, ctx) {
    const T = this.turning, g = this.site.game, c = g.controller, I = g.input, f = T.f, O = this.site.offs; T.t += dt;
    const leave = c.state !== 'interact' || (T.t > 0.4 && (I.interactPressed || I.jumpPressed || I.dodgePressed || I.attackPressed));
    const x = Math.abs(I.moveX) > 0.15 && Math.abs(I.moveX) >= Math.abs(I.moveY) * 0.7 ? I.moveX : 0; T.out = Math.abs(I.moveY) > 0.6 && !x ? T.out + dt : 0;
    if (leave || T.out > 0.35) { this.site.voices.grind(0); this.turning = null; if (c.state === 'interact') c.stateTime = Math.max(c.stateTime, 1.15); return; }
    c.stateTime = Math.min(c.stateTime, 0.8);                        // hands kept on it
    const slow = 0.35 + 0.65 * smoothstep(0.05, 0.5, Math.abs(O[f.id]));   // heavier to hurry near home
    T.v += (x * 0.95 * slow - T.v) * Math.min(1, dt * (x ? 4 : 9)); if (!x && Math.abs(T.v) < 0.02) T.v = 0;
    let o = O[f.id] + T.v * dt; if (o > Math.PI) o -= Math.PI * 2; if (o < -Math.PI) o += Math.PI * 2; T.grip += T.v * dt; if (Math.abs(T.grip) > 0.34) T.grip = -T.grip * 0.9;   // hand over hand
    if (Math.abs(o) < 0.11 && Math.abs(T.v) < 0.3) { o *= Math.exp(-dt * 3); T.still += dt; } else T.still = 0;
    O[f.id] = o; const J = this.site.jars; J.yaw[T.j.id] = T.base + o; J.tilt[T.j.id] = 0.018 * Math.sin(this.t * 7) * Math.min(1, Math.abs(T.v) * 2); J.place(T.j.id); this._reach(); c.interactWorld.copy(_w);
    this.site.voices.grind(Math.min(1, Math.abs(T.v) * 1.2)); this.site.turnsLeft = o;
    if (T.still > 0.55) {
      O[f.id] = 0; J.yaw[T.j.id] = T.base; J.tilt[T.j.id] = 0; J.place(T.j.id); this.turning = null; this.site.voices.grind(0); c.stateTime = Math.max(c.stateTime, 1.15);
      this.env[T.j.id] = 1; jarHome(this.site.S, this.mouth(T.j, _p), f.row); g.rings.spawn(_p.set(T.j.x, T.j.top + 0.03, T.j.z), UP, 1.1); this.site.puff(T.j, 0.4); if (g.input.rumble) g.input.rumble(0.3, 0.1, 120); this.fix(f);
    }
  }

  // ---------------------------------------------------------------- the empty place
  /** He stands where the jar stood, and keeps still, and it goes through him. */
  _stand(dt, ctx, nx, f) {
    const c = ctx.c, p = ctx.pos, g = this.site.game, d = Math.hypot(p.x - nx.x, p.z - nx.z), in_ = d < 0.52 && c.state === 'ground' && c.speed < 0.35; this.inGap = d < 0.52;
    if (!in_) { this.thru = Math.max(0, this.thru - dt * 1.5); this._k = 0; return; }
    const was = this.thru; this.thru += dt / 3.1; const step = (a) => was < a && this.thru >= a, ch = g.character;
    if (step(0.2)) { through(this.site.S, _p.set(p.x, p.y + 1.2, p.z), nx.row); g.rings.spawn(_p.set(nx.x, nx.top + 0.03, nx.z), UP, 0.7); ch.surge(REGION.LEG_L, 0.9, 0.9); }
    if (step(0.36)) ch.surge(REGION.LEG_R, 0.9, 0.9);
    if (step(0.52)) { ch.surge(REGION.TORSO, 1.3, 0.8); if (g.post) g.post.pulse('song', 0.6); }
    if (step(0.74)) { ch.surge(REGION.HEAD, 0.9, 0.9); ch.flash = Math.max(ch.flash, 0.35); }
    if (this.thru >= 1) { this.thru = 0; this.n.warm = 1; this.fix(f); this.n.k++; this.n.u = 0.9; g.rings.spawn(_p.set(nx.x, nx.top + 0.03, nx.z), UP, 1.6); if (g.input.rumble) g.input.rumble(0.15, 0.4, 300); if (this.onThrough) this.onThrough(); }
  }

  // ---------------------------------------------------------------- every row
  done() { this.site.finish(); this.fin = { t: -1.7, rung: -1, back: NROWS, fell: false, said: false }; this.n = null; }
  /** A single light over the field, front to back (when he is there at dusk, afterwards). */
  wave() { if (!this.fin && !this.n) this.fin = { t: 0, rung: -1, back: -1, fell: true, said: true, short: true }; }
  _finale(dt, ctx) {
    const E = this.fin, J = this.site.jars, env = this.env, wm = this.wm, S = this.site.S; E.t += dt; const t = E.t;
    const at = (i) => 0.6 + i * 0.52, bk = (i) => 9.2 + (NROWS - 1 - i) * 0.4;                    // when each row takes it up, going out; and coming back
    const near = (i) => { const p = ctx.pos, dx = p.x - F.x, dz = p.z - F.z, a = clamp(Math.atan2(dz, dx) < -1.6 ? Math.atan2(dz, dx) + 6.283 : Math.atan2(dz, dx), ROWS[i].a0, ROWS[i].a1), R = ROWS[i].R; _p.set(F.x + Math.cos(a) * R, ROWS[i].y + 1, F.z + Math.sin(a) * R); return _p; };
    while (E.rung < NROWS - 1 && t > at(E.rung + 1)) { E.rung++; rowSwell(S, near(E.rung), E.rung, 0, E.short ? 0.5 : 1); }
    if (!E.short) while (E.back > 0 && t > bk(E.back - 1)) { E.back--; rowSwell(S, near(E.back), E.back, 0, 0.7); }
    if (!E.fell && t > 6.5) { E.fell = true; dustFall(S, _p.set(ctx.pos.x, ctx.pos.y + 3, ctx.pos.z)); }
    if (!E.said && t > 8.2) { E.said = true; if (this.onDone) this.onDone(); }
    const pulse = (u, up, fall) => (u <= 0 ? 0 : u < up ? smoothstep(0, up, u) : Math.exp(-(u - up) / fall));
    for (let i = 0; i < N; i++) {
      const q = PLACES[i], lag = Math.abs(q.k / ROWS[q.row].n - 0.5) * 0.7;
      let g = pulse(t - at(q.row) - lag, 0.55, 2.6), w = 0;
      if (!E.short) {
        const b = pulse(t - bk(q.row) - lag, 0.6, 1.9) * 0.9; if (b > g) { g = b; w = 0.75; }
        const s = pulse(t - 16.6 - q.k / ROWS[q.row].n * 3.4, 0.8, 1.3) * 0.75; if (s > g) { g = s; w = 0.35; }
        if (t > 21.5) { const br = 0.62 * Math.pow(Math.sin((t - 21.5) / 4.6 * Math.PI), 2) * (1 - clamp01((t - 21.5) / 14) * 0.7); if (br > g) { g = br; w = 0.45; } }
        const du = clamp01((t - at(q.row) - lag) / 1.6); if (du > 0) J.dyn[i * 4 + 1] = Math.min(J.dyn[i * 4 + 1], J.dust0[i] * (1 - 0.86 * du));
      } else g *= 0.7;
      env[i] = g; wm[i] = w || (E.short ? 0.4 : 0.1);
    }
    for (let k = 0; k < NT; k++) env[N + k] = pulse(t - at(NROWS) - k * 0.09, 0.5, 2.6);
    if (t > (E.short ? 11 : 35.3)) this.fin = null;
  }
  get lift() { return this.fin && !this.fin.short ? this.fin.t : -1; }
}
export { RIM };
