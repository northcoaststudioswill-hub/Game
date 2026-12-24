// The Drafts that live on the page: two small groups, set down with drafts.spawn(), each with ground of its own.
//
// Nobody frightens them here, so they are up whenever he is about, and go on with what the Drafts at the Mouth do with
// themselves (drafts/life.js), on what there is here to do it to. By the house, two Scrawls and a Gesture: one traces the
// columns, and what it traces fills in a little while it is at it; they redraw each other; one draws itself a face. By the
// hill, two Hatchers groom each other's backs, and a Scrawl takes the hill's measure (or the finished figure's, once there
// is one). Any of the tall ones comes to the edge of what is rubbed out when he stands on the other side of it, and copies
// him. If he holds a pose they come and draw him.
//
// They turn on him if he comes right up to them, raises the arm near them, strikes or fires; left alone they forget it.
// While the one on the island is up, they lie down.

import * as THREE from 'three';
import { Scrawl, Gesture } from '../../../drafts/scrawl.js';
import { Hatcher } from '../../../drafts/hatcher.js';
import { live, leaveLife } from '../../../drafts/life.js';
import { clamp } from '../../../drafts/draft.js';
import { FLAGS } from '../../plan.js';
import { LEVEL, COLS, colX, COL_H, HOUSE, HILL_OUT, ISLE } from './plan.js';
import { FIG_H } from './figure.js';

const UP_AT = 36, DOWN_AT = 46, NEAR = 5, rnd = Math.random;
/** What can be traced: a piece of the wash (drawings.js `part`), where it is, how big round. */
export const MARKS = [
  ...[2, 3, 4].flatMap((k, i) => [-1, 1].map((s, j) => ({ part: i * 2 + j, x: colX(COLS[k].z) + s * 3.5, y: LEVEL + COL_H * 0.55, z: COLS[k].z, r: 0.95 }))),
  { part: 6, x: HOUSE.x + Math.cos(HOUSE.yaw) * 3.9, y: LEVEL + 3.2, z: HOUSE.z - Math.sin(HOUSE.yaw) * 3.9, r: 1.3 },
];
const GROUPS = [
  { x: 719, z: -121, r: 15.5, who: [[Scrawl, 714, -124, 'tracer'], [Scrawl, 722, -128, 'face'], [Gesture, 716, -116, 'copier']] },
  { x: 673, z: -146, r: 16, who: [[Hatcher, 668, -146, 'groomer'], [Hatcher, 673, -150, 'other'], [Scrawl, 677, -141, 'measurer']] },
];

export class Keepers {
  constructor(site) { this.site = site; this.page = site.page; this.groups = []; this.down = false; this.traced = new Float32Array(16); this._t = 0; }
  register(game) {
    const D = this.D = game.drafts; this.game = game; if (!D) return;
    for (const g of GROUPS) {
      const arena = { x: g.x, z: g.z, r: g.r }, list = g.who.map(([K, x, z, habit]) => { const s = D.spawn({ make: (d, a, b, id) => this._live(new K(d, a, b, id), habit), x, z, y: LEVEL, arena, wake: -1e3, respawn: 90 }); s.keep = habit; return s; });
      this.groups.push({ list, arena: list[0].arena });
    }
  }
  get awake() { return this.groups.some((g) => g.arena.alarm > 0.3 && g.list.some((s) => s.alive && s.mode !== 'life')); }

  /** One that lives here: up when he is about, off the holes, its days its own. */
  _live(s, habit) {
    const K = this, think = s.think.bind(s), common = s.common.bind(s), sync = s.syncGround.bind(s);
    s.common = (dt, d) => {
      if (s.mode === 'sketch') { s.erase = 1; s.ink = 0; if (!K.down && d < UP_AT - s.id % 5 && s.t > 0.4) { s.enter('draw'); if (d < 20) K.D.app.sound.scratch(s.pos, 1); } return s.blank({ crouch: 1 }); }
      if (K.down && s.alive && s.mode !== 'unsketch' && s.mode !== 'stagger' && s.mode !== 'draw') { leaveLife(s); s.enter('unsketch'); }
      return common(dt, d);
    };
    s.think = (dt, player, d) => {
      if (s.mode !== 'life') return think(dt, player, d);
      if (K.D.hunting(s, d)) { leaveLife(s); s.enter(s.T && s.T.measure ? 'measure' : 'stalk'); s.measureCd = 7; return s.blank(); }
      if (d > DOWN_AT) { leaveLife(s); s.enter('unsketch'); return s.blank(); }
      if (d < 18) K.D.note('page-first'); if (s.act && s.act.k === 'trace' && s.act.on >= 1 && d < 24) K.D.note('page-trace');
      const P = s.blank(); let a = s.faceYaw - s.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.look = clamp(a, -0.9, 0.9); s.erase = 0; if (s.corrections) s.corrections(dt); if (s.quills < 6 && (s.regrow += dt * 0.6) > 1.6) { s.regrow = 0; s.quills++; }
      const A = s.act; if (!A || A.t > A.dur || (A.k === 'sit2') !== !!K.D.sitting) { if (A) leaveLife(s); s.act = K._choose(s, habit, player, d); s.act.t = 0; }
      const m = OWN[s.act.k] ? (s.act.t += dt, s.act.dt = dt, s.sight = null, OWN[s.act.k](s, s.act, P, player, d, K) ? 1 : 0) : live(s, dt, player, d, P);
      s.walkPhase += dt * (s.quills === undefined ? 4.65 : 7.5) * (m ? 1 : 0.25); P.phase = s.walkPhase; P.amp = m; return P;
    };
    s.syncGround = () => {
      const G = K.page; if (!G.ready) { sync(); return; }
      if (s.mode !== 'sketch' && s.mode !== 'gone') { const x = s.pos.x, z = s.pos.z, q = G.solid(x, z); if (q < 0.9) { const gx = G.solid(x + 0.6, z) - G.solid(x - 0.6, z), gz = G.solid(x, z + 0.6) - G.solid(x, z - 0.6), l = Math.hypot(gx, gz); if (l > 1e-3) { const m = Math.min(0.35, 0.9 - q); s.pos.x += gx / l * m; s.pos.z += gz / l * m; } } }
      s.pos.y = LEVEL;
    };
    return s;
  }
  /** Somewhere whole on its ground. */
  _spot(s, r) { for (let i = 0; i < 8; i++) { const a = rnd() * 6.283, l = 2 + rnd() * r, x = s.home.x + Math.cos(a) * l, z = s.home.z + Math.sin(a) * l; if (Math.hypot(x - s.arena.x, z - s.arena.z) < s.arena.r - 1 && this.page.solid(x, z) > 1.4) return { x, z }; } return { x: s.home.x, z: s.home.z }; }
  _choose(s, habit, player, d) {
    const D = this.D, r = rnd(), others = s.arena ? D.list.filter((o) => o !== s && o.arena === s.arena && o.alive && o.mode === 'life') : [], tall = s.kind !== 'hatcher';
    if (D.sitting && d < 24) return { k: 'sit2', dur: 1e9, slot: D.sitN++, a: Math.atan2(s.pos.x - player.pos.x, s.pos.z - player.pos.z) };
    const kept = D.keptFor(s); if (kept) { kept.claim = s; return { k: 'take', dur: 25, kept }; }
    if (tall && !player.armed && d < 17 && this.page.solid(player.pos.x, player.pos.z) < 5 && r < 0.75 && this._across(s, player.pos)) return { k: 'across', dur: 22, cr: 0 };
    if (tall) {
      if (habit === 'tracer' && r < 0.72 || r < 0.16) { const m = this._mark(s); if (m) return { k: 'trace', dur: 12 + rnd() * 8, mark: m, ph: rnd() * 6, at: this._stand(s, m) }; }
      if (habit === 'face' && r < 0.45) return { k: 'face', dur: 8 + rnd() * 3 };
      if (habit === 'measurer' && r < 0.6) return { k: 'survey', dur: 9 + rnd() * 6 };
      if (r < 0.55) { const o = others.find((q) => q.kind === 'scrawl' && q.act && ['wander', 'stand', 'face'].includes(q.act.k)); if (o) { o.act = { k: 'held', t: 0, dur: 14, by: s }; return { k: 'study', dur: 14, o }; } }
    } else {
      const o = others.find((q) => q.kind === 'hatcher' && !(q.act && ['groom', 'groomed'].includes(q.act.k)));
      if (o && r < (habit === 'groomer' ? 0.6 : 0.25)) { o.act = { k: 'groomed', t: 0, dur: 11, by: s }; return { k: 'groom', dur: 11, o, beat: 0 }; }
      if (r < 0.75) return { k: 'hunker2', dur: 5 + rnd() * 6 }; if (r < 0.85) return { k: 'scribble', dur: 2.5 + rnd() * 2 };
    }
    if (r < 0.85) { const p = this._spot(s, 7); return { k: 'wander', dur: 14, x: p.x, z: p.z, arrived: -1 }; }
    return { k: 'stand', dur: 3 + rnd() * 4 };
  }
  _mark(s) { const K = this, taken = K.D.list.filter((o) => o !== s && o.act && o.act.k === 'trace').map((o) => o.act.mark.part), f = MARKS.filter((m) => !taken.includes(m.part) && Math.hypot(m.x - s.arena.x, m.z - s.arena.z) < s.arena.r && K.traced[m.part] < 0.5); if (!f.length) return null; const m = f[Math.floor(rnd() * f.length)]; return { part: m.part, r: m.r, pos: new THREE.Vector3(m.x, m.y, m.z), study: { traced: (p, dt) => { K.traced[p] = Math.min(0.75, K.traced[p] + dt * 0.075); } } }; }
  _stand(s, m) { const dx = s.pos.x - m.pos.x, dz = s.pos.z - m.pos.z, l = Math.hypot(dx, dz) || 1; return { x: m.pos.x + dx / l * (m.r + 1.5), z: m.pos.z + dz / l * (m.r + 1.5) }; }
  /** The edge between it and him, on its own side, if something rubbed out lies between. */
  _across(s, p) { let x = s.pos.x, z = s.pos.z, L = Math.hypot(p.x - x, p.z - z), n = Math.ceil(L / 0.6), best = null, gap = false; for (let i = 0; i <= n; i++) { const X = x + (p.x - x) * i / n, Z = z + (p.z - z) * i / n, q = this.page.solid(X, Z); if (q < 0) { gap = true; break; } if (q > 0.95) { this._e = this._e || {}; this._e.x = X; this._e.z = Z; best = this._e; } } return gap && best && Math.hypot(best.x - s.arena.x, best.z - s.arena.z) < s.arena.r ? best : null; }

  lie(on) { this.down = on; }
  reset() { this.down = false; for (const g of this.groups) { g.arena.alarm = 0; for (const s of g.list) { if (s.mode === 'gone') s.revive(); else if (s.alive && s.mode !== 'life') { leaveLife(s); s.enter('unsketch'); } } } }
  away() { for (const g of this.groups) { g.arena.alarm = 0; for (const s of g.list) if (s.alive || s.mode === 'draw') { leaveLife(s); s.enter('unsketch'); } } }

  update(dt, ctx) {
    const D = this.D, c = ctx.c, U = this.site.U.uFill.value; if (!D) return;
    for (let i = 0; i < 7; i++) { this.traced[i] = Math.max(0, this.traced[i] - dt * 0.006); U[i] = this.traced[i]; }      // it slips back, in a couple of minutes
    let loud = false; for (const e of c.events) if (e.type === 'fire' || e.type === 'attack') loud = true;
    for (const g of this.groups) {
      const a = g.arena, on = Math.hypot(c.pos.x - a.x, c.pos.z - a.z) < a.r + 1.5; let near = 99; for (const s of g.list) if (s.alive) near = Math.min(near, Math.hypot(s.pos.x - c.pos.x, s.pos.z - c.pos.z));
      if (this.down || D.sitting || D.time < (D.calmUntil || 0)) continue;
      if ((on && D.calmT <= 0 && near < NEAR) || (c.armed && near < 9) || (loud && near < 13)) a.alarm = 1;
    }
  }
}

const walk = (s, x, z, sp, r) => { const tx = x - s.pos.x, tz = z - s.pos.z, d = Math.hypot(tx, tz); if (d < r) { s.vel.multiplyScalar(0.75); return true; } const k = clamp(d / 1.2, 0.3, 1) * sp; s.vel.set(tx / d * k, 0, tz / d * k); s.faceYaw = Math.atan2(tx, tz); return false; };
const face = (s, x, z) => { s.faceYaw = Math.atan2(x - s.pos.x, z - s.pos.z); };
const aim = (s, p) => clamp(Math.atan2(p.y - (s.pos.y + 2.05 * s.scale), Math.hypot(p.x - s.pos.x, p.z - s.pos.z)), -0.9, 0.8);
const OWN = {
  /** Over the gap from him, doing what he does. */
  across(s, A, P, player, d, K) {
    const pp = player.pos; if ((A.look = (A.look || 0) - A.dt) <= 0) { A.look = 0.4; const e = player.armed || d > 20 ? null : K._across(s, pp); if (!e) { A.dur = A.t; return false; } (A.at = A.at || {}).x = e.x; A.at.z = e.z; }
    const there = walk(s, A.at.x, A.at.z, 2.3, 0.35); if (there) face(s, pp.x, pp.z); s.turn(A.dt, 6);
    A.cr += ((player.crouching ? 0.55 : 0) - A.cr) * Math.min(1, A.dt * 7); P.crouch = A.cr; for (const e of player.events) if (e.type === 'jump' && s.hopY <= 0.001) s.hopV = 3;
    A.still = there && player.speed < 0.2 ? (A.still || 0) + A.dt : 0; const u = A.still > 2 ? (A.still - 2) % 6 : 9, m = u < 1.8 ? clamp(u / 0.35, 0, 1) : 0; P.measure = m; if (m) { P.aim = aim(s, pp); if (m > 0.5) s.sight = { p: s._spp.set(pp.x, pp.y + 1.2, pp.z), h: 1.85, at: pp }; }
    if (A.t > 3 && d < 14) { s.drafts.note('mirror'); s.drafts.note('page-across'); } return !there;
  },
  /** The thumb up to the hill nobody drew, or to the one figure that was finished. */
  survey(s, A, P, player, d, K) {
    const done = K.site.has(FLAGS.blank), x = done ? ISLE.x : HILL_OUT.x + 1.6, z = done ? ISLE.z : HILL_OUT.z, h = done ? FIG_H : HILL_OUT.h; if (!A.at) A.at = K._spot(s, 6);
    if (!walk(s, A.at.x, A.at.z, 1, 0.5)) { s.turn(A.dt, 4); return true; } face(s, x, z); s.turn(A.dt, 3);
    const u = A.t % 5, m = clamp(u / 0.4, 0, 1) * clamp((3.2 - u) / 0.4, 0, 1), t = s._spp.set(x, LEVEL + h * 0.92, z); if (A.t > 3 && d < 24) s.drafts.note('page-survey'); P.measure = m; P.aim = aim(s, t); P.tilt = 0.25; P.sweep = 0.08 * Math.sin(A.t); if (m > 0.5) s.sight = { p: t, h: 0, faint: !done }; return false;
  },
  hunker2(s, A, P, player, d) { s.vel.multiplyScalar(0.8); if (d < 18) face(s, player.pos.x, player.pos.z); else face(s, ISLE.x, ISLE.z); s.turn(A.dt, 2); P.crouch = 0.5 * Math.min(1, A.t * 2); P.look = 0.35 * Math.sin(A.t * 0.5 + s.seed); return false; },
  /** He is holding a pose: round him, as near as the page lets them, drawing him. */
  sit2(s, A, P, player, d, K) {
    const D = s.drafts, pp = player.pos; if (!A.at) { const a = A.a + ((A.slot % 2) ? 1 : -1) * Math.ceil(A.slot / 2) * 0.72, r = s.kind === 'hatcher' ? 3.4 : 4.3; A.at = { x: pp.x + Math.sin(a) * r, z: pp.z + Math.cos(a) * r }; }
    A.go = (A.go || 0) + A.dt; const there = walk(s, A.at.x, A.at.z, 1, 0.5) || A.go > 9; s.turn(A.dt, 4); if (!there) { A.on = 0; return true; }
    s.vel.multiplyScalar(0.7); face(s, pp.x, pp.z); A.on = Math.min(1, (A.on || 0) + A.dt * 2); D.drawnT += A.dt; s.sat = (s.sat || 0) + A.dt;
    if (s.kind === 'hatcher') { P.crouch = 0.5; P.redraw = 0.6 + 0.4 * Math.sin(A.t * 9); return false; }
    const y = (A.t + A.slot * 1.3) % 7; if (y < 2.2) { const m = clamp(y / 0.35, 0, 1) * clamp((2.2 - y) / 0.35, 0, 1), h = s._spp.set(pp.x, pp.y + 1.75, pp.z); P.measure = m * A.on; P.aim = aim(s, h); if (m > 0.5) s.sight = { p: h, h: 1.85, at: pp }; s.trail.length = 0; }
    else { A.ph = (A.ph || 0) + A.dt * 1.3; const p = s.stylus || (s.stylus = new THREE.Vector3()), u = Math.cos(A.ph); p.set(pp.x + Math.cos(s.yaw) * u * 0.42, pp.y + 0.92 + Math.sin(A.ph) * 0.95, pp.z - Math.sin(s.yaw) * u * 0.42); s.trailPush(p); P.measure = 0.8 * A.on; P.aim = aim(s, p); P.tilt = 0.3; s.sight = { p, h: 0 }; }
    if (A.t > 3 && d < 20) D.note('sat'); return false;
  },
};
