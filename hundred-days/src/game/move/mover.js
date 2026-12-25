/**
 * Ilse off the pavement: jumps, vaults, ledges, ladders, lines, slides and landings.
 *
 * One button (B, or C) and the run. Running flows by itself: over whatever is low enough, up a step, across a gap
 * that a run would carry her over. The button is for the rest: a longer leap, a high ledge, a ladder, a line, a slide.
 * It is read generously. A press a little early waits for the edge, a little late still counts, and a leap bends toward
 * the place she is plainly going for. Without it nobody walks off a roof: she stops at the edge.
 *
 *   aloft   she is on something in the height map (field.js) rather than on the street
 *   mode    null: on her feet (Player walks her, through `walk`) · air · act (a vault, a ledge: a path with a clip)
 *           · climb · rope · slide · wall · swing · pole · hang (tricks.js) · scale (scale.js: up a house front).  While there is one, Player.state is 'move'
 *   flow    0..1, how well one thing is following on another: faster, surer, and heard and seen in the music and the scarf
 *   goal    what the leap she is in was for, if it was for something to take hold of
 *
 * A fall costs a moment and a little of her spring. Where there is nowhere to come down to, she always finds an edge
 * to hold on to instead (`_scramble`), so there is no way out of the city and nowhere she can't get back from.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { onSpan, STEP } from './field.js';
import { onClimb, onRope } from './routes.js';
import { WATER } from '../quarter/plan.js';
import { Lines } from './recorder.js';
import { Tricks } from './tricks.js';
import { Scale } from './scale.js';
import { Splash } from './splash.js';

const V = () => new THREE.Vector3(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const GRAV = 13, UPV = 4.65; // a leap: 0.83 m high, 0.72 s on the level
const REACH = 2.6;          // the highest ledge her hands find from standing
const HELP = { off: { wide: 0.2, auto: 0, stretch: 1.16, wait: 0.5 }, some: { wide: 0.42, auto: 3.0, stretch: 1.16, wait: 1.5 }, lots: { wide: 0.75, auto: 4.6, stretch: 1.4, wait: 2.4 } };
const KEY = 'lhd-climb';

export class Mover {
  constructor(player) {
    this.P = player; this.W = player.world; this.R = this.W.routes;
    this.v = V(); this.side = 1; this.reach = {}; this.hands = { L: V(), R: V(), l: V(), r: V() };
    this.stats = { leaps: 0, vaults: 0, climbs: 0, lines: 0, falls: 0, slips: 0, high: 0, walls: 0, kicks: 0, bars: 0, poles: 0, bounces: 0, hangs: 0, rolls: 0, beams: 0 };
    this.help = 'some'; try { this.help = localStorage.getItem(KEY) || 'some'; } catch (e) { /* */ }
    this.wet = 0; this.log = null; this.prey = null; this.flow = 0; this.ears = []; this.lines = new Lines(this); this.reset();
    for (const o of this.W.obstacles) if (o.r === 1.2) this.R.posts.push({ x: o.x, z: o.z, r: 0.24, y0: 0, y1: 3 });
  }
  setHelp(h) { this.help = h; try { localStorage.setItem(KEY, h); } catch (e) { /* */ } }
  get H() { return HELP[this.help] || HELP.some; }
  get pos() { return this.P.body.pos; }
  /** The height map she is in: the plaza's or the Low Water's. */
  get F() { return this.W.fieldAt(this.pos.x, this.pos.z); }
  /** Indoors, where there's a ceiling; the inside of a clock tower is another matter (tower/). */
  get shut() { return this.pos.x > 400 && !this.F.tower; }
  /** How high she is over the street there. */
  get up() { const p = this.pos; return p.y - this.F.base(p.x, p.z); }
  /** On a roof, a wall or in the air: not somewhere to talk to people. */
  get high() { return (this.aloft || !!this.mode) && this.up > 1.3; }
  get owns() { return this.aloft || !!this.mode; }
  /** Coat, boots, hands, line. x: how hard. */
  sfx(kind, x = 1, soft) {
    const S = this.P.game.sound, f = (n, o) => S?.fx?.(n, { pri: 1, ...o }), t = performance.now(); if (!S?.fx) return;
    if (kind === 'leap') f('cloth', { gain: 0.2 + 0.05 * x }); else if (kind === 'grab') { f('stepSlab', { gain: 0.25, rate: 1.3 }); f('cloth', { gain: 0.2 }); } else if (kind === 'flump') f('awning', { gain: 0.6 }); else if (kind === 'plant' || kind === 'kick') { f('stepSlab', { gain: kind === 'kick' ? 0.5 : 0.35, rate: kind === 'kick' ? 0.8 : 1.1 }); f('cloth', { gain: 0.3, rate: 1.2 }); } else if (kind === 'wallstep') f('stepSlab', { gain: 0.24, rate: 1.25 }); else if (kind === 'grip') f('cloth', { gain: 0.14, rate: 1.4 }); else if (kind === 'creak') f('creak', { gain: 0.1 + 0.16 * Math.min(1, x), rate: 1.5 }); else if (kind === 'whoosh') f('fSwish', { gain: 0.16, rate: 0.6 });
    else if (kind === 'land') { const g = Math.min(0.8, 0.16 + 0.1 * x); f(this.up > 1.5 ? 'stepWood' : 'stepSlab', { gain: soft ? g * 0.4 : g, rate: 0.95 - Math.min(0.25, x * 0.04) }); f('satchel', { gain: g * 0.6 }); if (x > 3) f('cloth', { gain: 0.5, rate: 0.8 }); }
    else if (t > (this._sfxT || 0)) { this._sfxT = t + (kind === 'whirr' ? 95 - 55 * x : 130); f(kind === 'whirr' ? 'ratchet' : 'cloth', kind === 'whirr' ? { gain: 0.05 + 0.07 * x, rate: 1.3 + 0.8 * x } : { gain: 0.1 + 0.2 * x, rate: 0.7 }); }
  }
  /** Set down on the street, wherever the story put her. */
  reset() {
    this.aloft = false; this.mode = null; this.act = null; this.buffer = 0; this.queue = 0; this.coyote = 0; this.vy = 0; this.hint = null; this.teeter = 0; this.blockT = 0; this.narrow = false; this.slow = 0; this.tryT = 0; this.frontQ = 0; this.holdT = 0; this.holding = false; this.letGo = false; this.heldT = 0; this.goal = null; this.walls = null; this.grace = null; this.noT = 0; this.tapped = false; this.dropping = false; this.beamL = 0; this.w = null; this.barQ = 0; this.lastOn = this.cameOff = null; this.diving = null;
    const E = this.P.env; if (E) { E.loose = 0; E.reach = null; E.surfaceY = 0; }
    this.last = null; this.W.aloft = false; const o = this.P.body?.anim.overlay?.name; if (o === 'balance' || o === 'teeter') this.P.body.overlay(null, 0.2);
  }

  /* ------------------------------------------------------------ every frame, before she is moved */

  begin(dt, input, ctx) {
    const P = this.P, p = this.pos;
    // whatever goes wrong, there's ground: back to the last she stood on
    if (P.state === 'free' && !this.mode && P.moving && !this.shut && this.up > -0.5 && (this.aloft || this.W.inWalkable(p.x, p.z, 0.1))) (this.firm ||= V()).copy(p); else if (this.mode && p.y < this.F.base(p.x, p.z) - 7 && this.firm) { const q = this.firm; P.state = 'free'; this.reset(); p.copy(q); this.aloft = this.up > 0.1 || !this.W.inWalkable(p.x, p.z, 0.1); P.body.play('idle', { fade: 0 }); P.game.cam.cur = null; }
    if (this.last && (Math.hypot(p.x - this.last.x, p.z - this.last.z) > 3 || (this.mode && P.state !== 'move'))) { if (P.state === 'move') P.state = 'free'; this.reset(); }
    if (P.state === 'move' && !this.mode) { P.state = 'free'; }
    if (!(this.mode === 'act' && this.act.t > this.act.T * 0.4)) this.buffer = Math.max(0, this.buffer - dt); /* (a press in the second half of something waits for the end of it) */ this.noT = Math.max(0, this.noT - dt); this.noFront = Math.max(0, (this.noFront || 0) - dt); this.turning = Math.max(0, (this.turning || 0) - dt); this.coyote = Math.max(0, this.coyote - dt); this.queue = Math.max(0, this.queue - dt); this.slow = Math.max(0, this.slow - dt); this.tryT = Math.max(0, this.tryT - dt); this.cool = Math.max(0, (this.cool || 0) - dt);
    this.ready = P.state === 'free' || P.state === 'move' ? (this.ready || 0) + dt : 0; // the press that closed a conversation isn't a jump
    if (this.ready > 0.12 && input.pressed?.has('leap')) { this.buffer = this.mode ? (this.help === 'off' ? 0.2 : this.help === 'lots' ? 0.34 : 0.26) : 0.16; this.tapped = true; }
    { const h = this.ready > 0.12 && !!input.held?.('leap'); this.letGo = this.holding && !h; this.heldT = h ? this.heldT + dt : 0; this.holding = h; } this._st = this._stick(input);
    this._around(); this.ctx = ctx; this.wet = P.game.weather ? Math.max(P.game.weather.level, P.game.weather.snow || 0) : 0;
    // late on there is less in the spring to jump with
    this.k = 0.9 + 0.1 * clamp(ctx.reserve * 2.5, 0, 1); if (P.energy < 0.15) this.k *= 0.94;
    if (this.mode) this[this.mode === 'act' ? '_act' : '_' + this.mode](dt, input);
    if (this.high) this.stats.high += dt; this.still = P.moving || this.mode ? 0 : (this.still || 0) + dt; this._flowing(dt);
  }
  end(dt) { this.W.aloft = this.owns && this.up > 0.8; (this.last ||= V()).copy(this.pos); this.lines.tick(dt); this.splash?.update(dt); }
  /** on('move', fn): fn({ kind, at, clean }) for everything she does. Returns the way to stop listening. */
  on(what, fn) { const e = [what, fn]; this.ears.push(e); return () => { this.ears = this.ears.filter((q) => q !== e); }; }
  tell(kind, clean = true, more) { const o = { kind, at: this.pos.clone(), clean, ...more }; for (const [w, fn] of this.ears) if (w === 'move') fn(o); }
  /** Cloth, and what has stopped in the air, within a few leaps of her: the height map asks for these (field.js). */
  _around() {
    const p = this.pos, L = (this.F.loose = []), put = (x, z, y, hw, hd, yaw, slope, of) => L.push({ x, z, y, hw, hd, c: Math.cos(yaw), s: Math.sin(yaw), slope, of });
    for (const b of this.R.bounces) if (Math.abs(b.x - p.x) < 12 && Math.abs(b.z - p.z) < 12) put(b.x, b.z, b.y, b.hw, b.hd, b.yaw, b.slope || 0, b);
    for (const q of this.R.stopped) if (Math.abs(q.pos.x - p.x) < 12 && Math.abs(q.pos.z - p.z) < 12 && q.taken()) put(q.pos.x, q.pos.z, q.pos.y + q.half.y, q.half.x, q.half.z, q.yaw || 0, 0, q);
    if (this.R.decks) for (const d of this.R.decks) if (Math.abs(d.x - p.x) < 12 && Math.abs(d.z - p.z) < 12) L.push(d); // boards that are up for a while, one over the other (rule/build/make.js)
  }

  /* ------------------------------------------------------------ on her feet */

  /** Player has moved her from (x0, z0): keep her on what there is. sp: metres a second. Returns true if a move began. */
  walk(x0, z0, dt, { m, run, sp, want }) {
    const P = this.P, p = this.pos, W = this.W, F = this.F, yaw = P.body.yaw;
    if (this.barQ > 0) { this.barQ -= dt; if (run && this._barAhead(yaw)) { const q = this.plan(yaw, sp, true); if (q?.r.bar) { this.barQ = 0; this._launch(q); return true; } } if (this.barQ <= 0) this.buffer = 0.05; } // pressed a little early for a bar: now, or else a plain leap
    if (this.frontQ > 0) { this.frontQ -= dt; if (m < 0.4 || Math.abs(wrap(want - yaw)) > 1) this.frontQ = 0; else { const f = this._front(yaw, true); if (f) { this.frontQ = 0; return this._scaleOn(f); } } } // pressed on the way to a house: she waits till she's there
    if (!this.aloft && this.F.loose.length && !this.shut) { const h = this.F.floor(p.x, p.z, p.y); if (h > this.F.base(p.x, p.z) + 0.05 && this.F.looseAt(p.x, p.z, h)) this.aloft = true; } // up on to the first of something
    if (!this.aloft) {
      const nx = p.x, nz = p.z; W.resolve(p, P.radius); this.narrow = false;
      if (this.shut) { this.buffer = 0; return false; }
      if (this.buffer > 0) { this.buffer = 0; return this.leap(m > 0.3 ? want : yaw, m, run, sp); }
      if (run && m > 0.6 && Math.abs(wrap(want - yaw)) < 0.6) { void nx; void nz; return this._flow(yaw, sp); }
      return false;
    }
    // walls first: slide along whatever is too high to step on
    const dx = p.x - x0, dz = p.z - z0, l = Math.hypot(dx, dz); let y = p.y; p.x = x0; p.z = z0;
    if (this.buffer > 0) { this.buffer = 0; if (this.leap(m > 0.3 ? want : yaw, m, run, sp)) return true; }
    const upon = this.upon; this.upon = F.loose.length ? F.looseAt(x0, z0, y)?.of : null; if (this.upon && this.upon !== this.lastOn) { this.cameOff = this.lastOn; this.lastOn = this.upon; } if (upon && !this.upon && y - F.floor(x0, z0, y) > 0.3) { this._launch({ yaw, v: sp * 0.9, vy: 0, quiet: true }); this.coyote = 0.2; return true; } // what she was standing on has gone
    if (l > 1e-5) {
      if (run && m > 0.6 && this._flow(yaw, sp)) return true;
      const shut = (x, z) => { let n = 0; for (let a = 0; a < 8; a++) if (F.wall(x + Math.cos(a * 0.785) * 0.2, z + Math.sin(a * 0.785) * 0.2, y)) n++; return n; }, was = shut(x0, z0), free = (x, z) => shut(x, z) <= Math.max(0, was - 1) || (was > 0 && shut(x, z) <= was && !F.wall(x, z, y));
      const span = this.R.spans.find((s) => s.w < 0.8 && Math.abs(s.a.y - y) < 0.9 && onSpan(s, x0, z0, 0.1)); this.narrow = !!span || (this.up > 0.9 && this._onNarrow(x0, z0, y, yaw)); if (this.narrow && run) { this.beamL += l; if (this.beamL > 1.6 && this.beamL - l <= 1.6) { this.stats.beams++; this.did('beam'); } } else if (!this.narrow) this.beamL = 0;
      const ok = (x, z) => { if (!free(x, z)) return -1; const h = F.floor(x, z, y); if (y - h > 0.5) return 0; const n = F.normal(x, z, y, _n); return n.y < 0.5 && h > y + 0.02 ? -1 : 1; };
      let nx = x0 + dx, nz = z0 + dz;
      if (span) { const ux = span.b.x - span.a.x, uz = span.b.z - span.a.z, L = Math.hypot(ux, uz), s = ((nx - span.a.x) * ux + (nz - span.a.z) * uz) / L, cx = span.a.x + (ux / L) * s, cz = span.a.z + (uz / L) * s, k = Math.min(1, dt * 7); nx += (cx - nx) * k; nz += (cz - nz) * k; }
      let r = ok(nx, nz);
      if (r === 0) { // an edge
        const h = F.floor(nx, nz, y), drop = y - h, sure = !F.street_(nx, nz, h) || F.ground(nx, nz);
        if ((run || this.queue > 0) && this.tryT <= 0) { const q = this.plan(yaw, sp, this.queue > 0); if (q) { this.queue = 0; this._launch(q); return true; } if (run && this.queue > 0) { const f = this._sim(x0, z0, y, yaw, sp, UPV * this.k); if (f.ok && y - f.h < 7.6) { this.queue = 0; this._launch({ yaw, v: sp, vy: UPV * this.k }); return true; } } this.tryT = 0.09; }
        if (sure && this._landing(nx + Math.sin(yaw) * 0.5, nz + Math.cos(yaw) * 0.5, y) && (drop < 1.1 || (run && drop < 2.6))) { // a step down, never past what she was stepping down on to
          for (const [v, vy] of [[Math.max(1.4, sp * 0.8), drop < 0.8 ? 1.2 : 1.8], [1.4, 0.6], [1.0, 0.3]]) { const f = this._sim(x0, z0, y, yaw, v, vy); if (f.ok && y - f.h < (run ? 2.7 : 1.25)) { this._launch({ yaw, v, vy, quiet: true }); this.coyote = 0.08 + this.E.grace; return true; } }
        }
        // keep to it: along the edge if she is going along it
        const e = 0.3; let best = null; for (const s of [0.5, -0.5, 1.0, -1.0, 1.35, -1.35]) { const a = Math.atan2(dx, dz) + s, x = x0 + Math.sin(a) * l * Math.cos(s), z = z0 + Math.cos(a) * l * Math.cos(s); if (ok(x, z) === 1 && ok(x + Math.sin(a) * e, z + Math.cos(a) * e) !== 0) { best = [x, z]; break; } }
        if (best) { [nx, nz] = best; r = 1; } else { this.teeter = Math.min(0.6, this.teeter + dt * 2); this.blockT = Math.min(0.4, this.blockT + dt * 2); nx = x0; nz = z0; r = 1; }
      } else if (r < 0) { // along the wall, whichever way it runs
        const a0 = Math.atan2(dx, dz); nx = x0; nz = z0;
        for (const s of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) { const q = l * Math.max(0.3, Math.cos(s)), x = x0 + Math.sin(a0 + s) * q, z = z0 + Math.cos(a0 + s) * q; if (ok(x, z) === 1) { nx = x; nz = z; break; } }
      }
      p.x = nx; p.z = nz;
    }
    this.teeter = Math.max(0, this.teeter - dt); this.blockT = Math.max(0, this.blockT - dt);
    { // set down too near a wall: eased off it
      let ax = 0, az = 0; for (let a = 0; a < 8; a++) { const c = Math.cos(a * 0.785), q = Math.sin(a * 0.785); if (F.wall(p.x + c * 0.2, p.z + q * 0.2, y)) { ax -= c; az -= q; } }
      const n = Math.hypot(ax, az); if (n > 0.1) { const x = p.x + (ax / n) * dt * 1.2, z = p.z + (az / n) * dt * 1.2; if (!F.wall(x, z, y) && y - F.floor(x, z, y) < 0.4) { p.x = x; p.z = z; } }
    }
    const h = F.floor(p.x, p.z, y); y += (h - y) * Math.min(1, dt * (h > y ? 22 : 16)); if (Math.abs(h - y) < 0.004) y = h; p.y = y;
    // steep ground gives way, sooner in the wet
    const n = F.normal(p.x, p.z, y, _n); this.slope = n.y;
    if (n.y < (this.wet > 0.4 && this.help !== 'lots' ? 0.72 : 0.62) && this.up > 1.5) { this.holdT += dt; if (this.holdT > 0.22) { this._slideFrom(Math.atan2(n.x, n.z), 1.2); return true; } } else this.holdT = 0;
    if (F.loose.length && F.looseAt(p.x, p.z, p.y)) this.lost = 0; else if (this.up < 0.06 && !F.ground(p.x, p.z) && this._kerb(1.3)) this.lost = 0; else if (this.up < 0.06 && !F.ground(p.x, p.z)) { this.lost = (this.lost || 0) + dt; if (this.lost > 0.6) { this.lost = 0; if (F.flat || !this._ashore()) this._scramble(12); return true; } } else this.lost = 0; // behind the houses: no place to be
    // wedged at street level, behind a cask or a heap of parts: pushing for a second sets her back on the pavement
    this.wedge = this.up < 0.3 && m > 0.3 && Math.hypot(p.x - x0, p.z - z0) < dt * 0.3 ? (this.wedge || 0) + dt : 0; if (this.wedge > 1) { this.wedge = 0; this.aloft = false; W.resolve(p, P.radius); p.y = F.base(p.x, p.z); return false; }
    if (this.up < 0.06 && W.inWalkable(p.x, p.z, 0.2)) { this.aloft = false; p.y = F.base(p.x, p.z); W.resolve(p, P.radius); }
    const B = P.body, o = B.anim.overlay?.name, worn = this.teeter > 0.25 ? 'teeter' : this.narrow ? 'balance' : null;
    if (worn) B.overlay(worn, 0.25); else if (o === 'balance' || o === 'teeter') B.overlay(null, 0.3);
    return false;
  }
  /** How fast she can go here, of what she could on the street. */
  get pace() { const run = this.P.moving === 2, f = run ? 1 + 0.1 * this.flow : 1; if (this.slow > 0) return 0.55; if (!this.aloft) return f; return f * (this.narrow ? (run ? 0.9 + 0.1 * this.flow : 0.7) : 1) * (1 - 0.14 * this.wet) * (this.slope < 0.9 ? 0.93 : 1); }

  /** Running: what is in the way is taken in her stride. */
  _flow(yaw, sp) {
    const q = this._probe(yaw, 0.42 + sp * 0.07); if (q && this._over(q, yaw, sp, 1.3)) return true;
    const c = this.cool > 0 ? null : this._climbAt(yaw, 0.75, 0.86); if (c && this.holdRun()) return this._mount(c, 0);
    return false;
  }
  holdRun() { return this.help !== 'off'; }

  /** The button. */
  leap(yaw, m, run, sp) {
    const p = this.pos, F = this.F;
    const r = this._ropeAt(), c = this._climbAt(yaw, 1.15, 0.15) || this._climbHead(yaw), far = c && Math.hypot((c.c ? c.c.head : c.foot).x - p.x, (c.c ? c.c.head : c.foot).z - p.z); // a line and a ladder side by side: whichever she faces
    if (r && (!c || Math.cos(wrap(r.yaw - yaw)) > 0.4 || Math.hypot(r.a.x - p.x, r.a.z - p.z) < far)) return this._hook(r);
    if (c) return this._mount(c.c || c, c.c ? 1 : 0);
    if (run) { const T = this.help === 'off' ? 0.12 : this.help === 'lots' ? 0.6 : 0.4; if (!this._barAhead(yaw) && this._barAhead(yaw, sp * T)) { const q = this.plan(yaw, sp, true); if (q && (q.r.on || (this.aloft && q.gap))) { this._launch(q); return true; } this.barQ = T + 0.05; return false; } }
    const near = run && this._barAhead(yaw); if (near && near.d < 3.2) { const plan = this.plan(yaw, sp, true); if (plan?.r.bar) { this._launch(plan); return true; } }
    const q = this._probe(yaw, run ? 1.25 : 0.85); if (q && this._over(q, yaw, sp, REACH)) return true;
    { const f = this._front(yaw, run); if (f) return this._scaleOn(f); if (m > 0.5 && !this.aloft && this._frontAhead(yaw)) { this.frontQ = 2.4; return false; } }
    const edge = this.aloft ? this._edge(yaw, this.H.wait) : 9;
    // down the slates
    if (this.aloft && this.up > 2 && m > 0.3 && edge > 0.9) { const n = F.normal(p.x, p.z, p.y, _n); if (n.y < 0.88 && Math.cos(wrap(Math.atan2(n.x, n.z) - yaw)) > 0.55) return this._slideFrom(Math.atan2(n.x, n.z), Math.max(2, sp)); }
    const plan = this.plan(yaw, Math.max(sp, m > 0.3 ? 2.1 : 0), true), held = plan && (plan.r.bar || plan.r.pole || plan.r.on);
    if (held) { this._launch(plan); return true; }
    // no run at it, and a long way down: over the edge, and hang
    if (this.aloft && !run && edge < 0.85 && this.up > 2.3 && !(F.tower && m > 0.3) /* (in there, forward is forward) */ && !(plan?.gap && m > 0.3 && p.y - plan.r.h < 1.6) && this._lower(yaw)) return true;
    // a little early: at the edge, then, unless this is already a good leap to somewhere she can stand
    if (run && edge < this.H.wait && edge > 0.3 && !(plan?.gap && !plan.r.grab && !plan.r.climb && plan.r.firm !== false && p.y - plan.r.h < 1.6)) { this.queue = 0.12 + edge / Math.max(2.5, sp); return false; }
    // at a wall, along it or straight at it
    if (run) { const s = Math.sin(yaw), c = Math.cos(yaw); for (const d of [0.4, 0.9, 1.5, 2.1]) { const w = this._wallAt(p.x + s * d, p.z + c * d, p.y, 0.45); if (w && w.top > p.y + 2.2 && s * w.nx + c * w.nz < -0.1) { this._launch({ yaw, v: Math.max(3.6, sp), vy: UPV * this.k }); return true; } } }
    if (plan && (plan.gap || edge > this.H.wait)) { this._launch(plan); return true; }
    const fall = this._sim(p.x, p.z, p.y, yaw, sp, UPV * this.k);
    if (fall.ok && (p.y - fall.h < 3.3 || run)) { this._launch({ yaw, v: sp, vy: UPV * this.k }); return true; }
    // nowhere to go: a hop where she stands
    this._launch({ yaw: this.P.body.yaw, v: 0, vy: 3.1, small: true }); return true;
  }

  /** Metres to the nearest drop ahead, up to `max`. */
  _edge(yaw, max) { const p = this.pos, F = this.F, s = Math.sin(yaw), c = Math.cos(yaw); let y = p.y; for (let d = 0.1; d < max + 0.1; d += 0.1) { const h = F.floor(p.x + s * d, p.z + c * d, y); if (y - h > 0.5) return d; y = h; } return 9; }
  /** Could she come down here from height y? */
  _landing(x, z, y) {
    const F = this.F, h = F.floor(x, z, y); if (F.wall(x, z, h)) return false;
    if (!F.street_(x, z, h)) return F.normal(x, z, h, _n).y > 0.6;
    return F.ground(x, z) && !(F.flat ? this.W : this.W.quarter).obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.1) && Math.hypot(x, z) > 3.9;
  }

  /* ------------------------------------------------------------ leaps */

  /** Where a jump from here comes down. */
  _sim(x, z, y, yaw, v, vy) {
    const F = this.F, s = Math.sin(yaw), c = Math.cos(yaw), near = this.R.climbs.filter((q) => q.kind !== 'lift' && y > F.base(x, z) + 2 && Math.hypot(q.pts[0].x - x, q.pts[0].z - z) < 5 && Math.cos(wrap(q.yaw - yaw)) > 0.4); let gap = 0, low = y;
    for (let t = 0.035; t < 2.4; t += 0.035) {
      const d = v * t, x1 = x + s * d, z1 = z + c * d, y1 = y + vy * t - 0.5 * GRAV * t * t, fall = vy - GRAV * t < 0;
      if (t > 0.13) for (const q of near) { const a = q.pts[0]; if (y1 > a.y - 0.4 && y1 < q.pts.at(-1).y - 0.9 && Math.hypot(a.x - x1, a.z - z1) < 0.55) return { ok: true, climb: q, h: y1, d, t, gap: true, firm: true }; }
      const w = F.wall(x1 + s * 0.2, z1 + c * 0.2, y1) || (fall && gap > 0.5 ? F.lip(x1 + s * 0.2, z1 + c * 0.2, y1) : 0);
      if (w) { const up = w - y1; if (up < 1.8 && t > 0.1 && this._stand(x1 + s * 0.62, z1 + c * 0.62, w)) return { ok: true, grab: true, h: w, d, t, gap: gap > 0.35 }; if (F.wall(x1 + s * 0.2, z1 + c * 0.2, y1)) return { ok: false, d, h: 0 }; }
      const h = F.floor(x1, z1, y1); low = Math.min(low, h); if (y - h > 0.9) gap += v * 0.035;
      if (fall && y1 <= h + 0.01) {
        const ok = this._landing(x1, z1, h + 0.1), firm = F.floor(x1 - s * 0.18, z1 - c * 0.18, h + 0.1) > h - 0.45;
        return { ok, firm, h, d, t, gap: gap > 0.35 || h < y - 0.9 };
      }
      if (y1 < F.base(x1, z1) - 0.5) break;
    }
    return { ok: false, h: 0, d: 0 };
  }
  _stand(x, z, top) { const h = this.F.floor(x, z, top + 0.3); return Math.abs(h - top) < 0.6 && !this.F.wall(x, z, h) && this.F.normal(x, z, h, _n).y > 0.58; }
  /**
   * The best leap about this way: small turns and changes of pace are tried, and whichever comes down surest wins.
   * pressed: the player asked for it; otherwise only what a run carries her over anyway.
   */
  plan(yaw, v, pressed, { vy = UPV * this.k, wide } = {}) {
    const p = this.pos, F0 = this.F, H = this.H; let best = null, bs = 1e9;
    if (!pressed && !H.auto) return null;
    const turns = [0, 0.1, -0.1, 0.2, -0.2, 0.32, -0.32, 0.46, -0.46, 0.6, -0.6, 0.75, -0.75].filter((a) => Math.abs(a) <= (wide ?? H.wide) * (pressed ? 1 : 0.8) + 0.01), cloth = (r, w) => r.gap && !r.grab && !r.climb && F0.loose.length && !!F0.looseAt(p.x + Math.sin(w) * r.d, p.z + Math.cos(w) * r.d, r.h)?.of.up;
    for (const a of turns) for (const k of [1, 1.08, 0.9, H.stretch, 0.78, 0.62]) {
      const u = Math.max(1.2, v * k), r = this._sim(p.x, p.z, p.y, yaw + a, u, vy); if (!r.ok) continue;
      const drop = p.y - r.h, g0 = F0.base(p.x, p.z), street = r.h < g0 + 0.1 && drop > 1.6; if (!pressed && (r.grab || r.climb || drop > 2.6 || street || !r.gap || r.d > H.auto)) continue;
      const s = Math.abs(a) * 1.6 + Math.abs(k - 1) * 0.8 + Math.max(0, drop - 1.4) * (r.climb ? 0.5 : cloth(r, yaw + a) ? 0.05 : 0.22) + (r.grab ? 0.35 : r.climb ? 0.2 : 0) + (r.firm === false ? 0.5 : 0) + (street ? 2.2 : 0) + (r.gap ? 0 : 0.7);
      if (s < bs) { bs = s; best = { yaw: yaw + a, v: u, vy, gap: r.gap, r }; }
    }
    if (pressed) this._reachFor(yaw, Math.max(1.2, v), vy, (wide ?? H.wide) + 0.02, H.stretch, (s, q) => { if (s < bs) { bs = s; best = q; } });
    if (best && this.up > 3.3 && !best.r.bar && !best.r.pole && best.r.h < F0.base(p.x, p.z) + 0.1) return null; // not on purpose, not the street
    return best;
  }
  _enter(mode, loose = 1) { const P = this.P; this.mode = mode; P.state = 'move'; P.env.loose = loose; P.moving = 0; const o = P.body.anim.overlay?.name; if (o === 'balance' || o === 'teeter') P.body.overlay(null, 0.12); this.teeter = 0; this.narrow = false; }
  _launch({ yaw, v, vy, small, quiet, clip, r }) {
    const P = this.P, B = P.body, p = this.pos; this._enter('air'); this.yaw = yaw; this.v.set(Math.sin(yaw) * v, 0, Math.cos(yaw) * v); this.vy = vy; this.v0 = vy; this.peak = this.from = p.y; this.airT = 0; this.free = !!small; this.bounced = false; this.trail = this.aloft; this.goal = r?.bar || r?.pole || r?.on ? r : null; this.dropping = false; this.grace = null; if (quiet) this.tapped = false; else { this.walls = null; if (!small) this.did('leap', true); }
    if (!quiet) { this.stats.leaps++; this.sfx('leap', v); } P.energy = Math.max(0.03, P.energy - (small || quiet ? 0.001 : 0.003));
    this.side = B.anim.base.gait || B.anim.base.clip.gait ? ((B.anim.base.t / B.anim.clipDur(B.anim.base.clip)) % 1 < 0.5 ? 1 : -1) : -this.side;
    this.clip = clip ? (clip === 'kick' && this.side < 0 ? 'kickR' : clip) : v > 1.6 ? (this.side > 0 ? 'leap' : 'leapR') : 'spring'; B.play(this.clip, { fade: 0.09, speed: 0 }); P.env.reach = null; this.log?.push(['leap', +v.toFixed(2), +p.y.toFixed(2)]);
  }
  _air(dt, input) {
    const P = this.P, B = P.body, p = this.pos, F = this.F, A = B.anim; this.airT += dt;
    B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 16);
    if (this.coyote > 0 && this.buffer > 0) { this.buffer = 0; this.coyote = 0; const v = Math.hypot(this.v.x, this.v.z), q = this.plan(this.yaw, Math.max(v, 3.2), true); if (q) { this._launch(q); return; } }
    if (this.grace) { if ((this.grace.T -= dt) < 0) this.grace = null; else if (this.buffer > 0) { const w = this.grace.w; this.buffer = 0; this._kick(w, this._st); return; } }
    if (this.diving) { this.diving.t += dt; this.vy -= 5 * dt; } else if (input.hit?.('strike') && this.airT > 0.08) this._dive();
    const drawn = this._drawIn(dt);
    // a hand on the stick bends an unaimed jump a little
    if (!drawn && !this.free && !this.goal && !this.dropping && this.airT < 0.75 && this._st.m > 0.3) { const v = Math.hypot(this.v.x, this.v.z), d = wrap(this._st.yaw - this.yaw); if (v > 1 && Math.abs(d) < 1.9) { this.yaw += clamp(d, -1, 1) * dt * 0.9; this.v.x = Math.sin(this.yaw) * v; this.v.z = Math.cos(this.yaw) * v; } }
    if (this.free || this.airT > 0.75) { const s = this._stick(input); if (s.m > 0.3) { this.v.x += (Math.sin(s.yaw) * 2.6 * s.m - this.v.x) * Math.min(1, dt * 1.6); this.v.z += (Math.cos(s.yaw) * 2.6 * s.m - this.v.z) * Math.min(1, dt * 1.6); } }
    const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const vy0 = this.vy; this.vy -= GRAV * h; const nx = p.x + this.v.x * h, nz = p.z + this.v.z * h, ny = p.y + ((vy0 + this.vy) / 2) * h, l = Math.hypot(this.v.x, this.v.z), s = l > 0.1 ? this.v.x / l : 0, c = l > 0.1 ? this.v.z / l : 0;
      if (!this.diving && this._grabs(ny)) return;
      if (this.holding && !this.diving && l < 0.6 && this.airT > 0.12) { const S = Math.sin(this.yaw), C = Math.cos(this.yaw); let t = 0; for (const e of [0.1, 0.36]) { const X = nx + S * e, Z = nz + C * e, u = F.wall(X, Z, ny); t ||= F.lip(X, Z, ny) || (u < ny + 1.9 ? u : 0); } if (t && this._ledge(nx, nz, this.yaw, t, ny)) return; }
      const w = F.wall(nx + s * 0.2, nz + c * 0.2, ny) || (this.vy < 0 && this.airT > 0.3 && this.from > F.base(p.x, p.z) + 2 ? F.lip(nx + s * 0.2, nz + c * 0.2, ny) : 0);
      if (w) {
        if (w - ny < 1.95 && this.airT > 0.08 && this._ledge(nx, nz, Math.atan2(s, c), w, ny)) return;
        if (!F.wall(nx + s * 0.2, nz + c * 0.2, ny)) { p.x = nx; p.z = nz; p.y = ny; } else { this.v.set(0, 0, 0); p.y = ny; } if (F.wall(p.x, p.z, p.y)) { const q = this._out(p); p.x = q.x; p.z = q.z; }
      } else { p.x = nx; p.z = nz; p.y = ny; }
      this.peak = Math.max(this.peak, p.y);
      // a ladder in reach is as good as a ledge
      if (this.airT > 0.12 && !this.goal) { const cl = this._climbAt(this.yaw, 0.62, 0.4, true); if (cl) { this._mount(cl, 0); return; } }
      const g = F.floor(p.x, p.z, p.y);
      if (this.vy < 0 && p.y <= g) { if (!F.street_(p.x, p.z, g) || F.ground(p.x, p.z)) { p.y = g; this._land(g); return; } }
      if (!F.flat && !F.ground(p.x, p.z) && F.street_(p.x, p.z, g)) { if (p.y < this._water(p.x, p.z) && this._ashore()) return; continue; } // over the water: down into it, and out again at the nearest quay
      if (p.y < Math.min(this.from - 1.1, 90) && F.street_(p.x, p.z, g) && this.vy < 0 && !F.ground(p.x, p.z)) { if (this._kerb(1.3)) return; if (this._scramble()) return; }
      const gy = F.base(p.x, p.z); if (p.y <= gy && (F.flat || p.y < gy - 1.2)) { if (!F.flat) this.W.resolve(p, P.radius); p.y = F.base(p.x, p.z); this._land(p.y); return; }
    }
    // the clip follows the arc, not the clock
    const u = this.vy > 0 ? 0.47 * (1 - this.vy / Math.max(0.5, this.v0)) : Math.min(1, 0.47 + 0.53 * (-this.vy / Math.max(3.6, this.v0)));
    if (this.diving) A.base.t = Math.min(0.32, this.diving.t * 0.9 + 0.04); else if (this.vy < -7.4 && this.clip !== 'falling') { this.clip = 'falling'; B.play('falling', { fade: 0.25 }); } else if (this.clip !== 'falling') A.base.t = clamp(this.clip === 'drop' ? this.airT * 2.2 : u, 0, 1) * A.base.clip.dur;
    if (this.vy < -9) P.game.rumble?.(0, 0.1, 60, 'steps');
  }
  _out(p) { for (let r = 0.15; r < 1.6; r += 0.15) for (let a = 0; a < 12; a++) { const x = p.x + Math.sin(a * 0.5236) * r, z = p.z + Math.cos(a * 0.5236) * r; if (!this.F.wall(x, z, p.y)) return { x, z }; } return p; }
  _stick(input) { const x = input.move.x, y = input.move.y, m = Math.min(1, Math.hypot(x, y)), cy = this.P.game.cam?.yaw || 0, fx = -Math.sin(cy), fz = -Math.cos(cy); return { m, yaw: Math.atan2(-fz * x + fx * y, fx * x + fz * y), y, x }; }

  _land(h) {
    const P = this.P, B = P.body, F = this.F, p = this.pos, fall = this.peak - h, v = Math.hypot(this.v.x, this.v.z), G = P.game;
    const g0 = F.base(p.x, p.z), cloth = h > g0 + 1.9 && h < g0 + 3.6 && !F.inside(p.x, p.z) && !this.R.spans.some((s) => onSpan(s, p.x, p.z, 0.35));
    this.aloft = h > g0 + 0.1 || !this.W.inWalkable(p.x, p.z, 0.1); if (!this.aloft) this._makeRoom();
    if (this.diving) { this._strikeDown(h, fall); return; }
    if (this._bounced(h, v)) return;
    if (cloth && fall > 0.7 && !this.bounced) { this.bounced = true; this.vy = Math.min(3, 1.4 + fall * 0.35); this.v0 = this.vy; this.peak = this.from = h; this.sfx('flump'); G.rumble?.(0.2, 0.4, 120, 'steps'); this.clip = 'spring'; B.play('spring', { fade: 0.1, speed: 0 }); return; }
    const E = P.env, meant = (this.holding || this.buffer > 0) && fall > 1.6; E.loose = 0; E.surfaceY = h; this.mode = null; this.walls = null; this.goal = null; this.tapped = false; E.reach = null; P.state = 'free'; B.anim.shift = 0; this.sfx('land', fall, cloth);
    if (fall > 1.9) G.courier?.round?.jolt?.(Math.min(1.1, 0.2 * (fall - 1.2))); // and whatever is made of glass in the bag feels it
    let rolled = 0; { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); if ((fall > 1.9 || meant) && v > 1.5) for (let d = 0.2; d <= 2.5; d += 0.2) { const g = F.floor(p.x + s * d, p.z + c * d, h); if (Math.abs(g - h) > 0.35 || F.wall(p.x + s * d, p.z + c * d, h) || (!this.aloft && !this.W.los(p, { x: p.x + s * d, z: p.z + c * d }, 0.2))) break; rolled = d; } }
    const sore = rolled > 0.9 && meant ? (this.help === 'off' ? 5.6 : 6.8) : { off: 3.4, some: 4.4, lots: 5.6 }[rolled > 0.9 ? this.help : 'off'];
    if (fall > sore) { // it hurts, and that is all it does
      const hurt = Math.min(0.12, 0.022 * (fall - 2.4)) * (this.help === 'lots' ? 0.5 : 1); P.energy = Math.max(Math.min(P.energy, 0.08), P.energy - hurt); this.stats.falls++; G.rumble?.(Math.min(1, 0.4 + fall * 0.07), 0.4, 320, 'steps'); G.high?.fell(fall); this.did('land', false);
    } else G.rumble?.(Math.min(0.5, 0.1 + fall * 0.1), 0.15, 90, 'steps');
    const yaw = this.yaw, dir = { x: Math.sin(yaw), z: Math.cos(yaw) };
    if (rolled > 0.9) { // over a shoulder, as there is room for it: meant, it loses nothing
      const x0 = p.x, z0 = p.z, T = meant ? 0.5 : 0.62, D = Math.min(rolled - 0.1, meant ? clamp(v * 0.52, 1.8, 2.4) : 1.9); this.stats.rolls++; if (fall <= sore) this.did('roll', true, { meant }); if (meant) this.buffer = 0;
      this._do({ clip: 'roll', T, fade: 0.05, loose: 0, yaw, cut: 0.74, out: fall > sore ? 2.2 : meant ? Math.max(4.4, v) : 3.6, at: (u, q) => { q.x = x0 + dir.x * D * u; q.z = z0 + dir.z * D * u; q.y = this.aloft ? F.floor(q.x, q.z, h + 0.3) : F.base(q.x, q.z); E.surfaceY = q.y; } }); return;
    }
    if (fall > 1.5) for (const d of [0.3, 0.55]) if (F.wall(p.x + dir.x * d, p.z + dir.z * d, h)) { const x = p.x - dir.x * (0.6 - d), z = p.z - dir.z * (0.6 - d); if (Math.abs(F.floor(x, z, h) - h) < 0.3 && !F.wall(x, z, h)) { p.x = x; p.z = z; } break; } // room to fold up in
    if (fall > sore) { this._do({ clip: 'thud', T: 1.05, fade: 0.05, loose: 0, yaw, at: () => {} }); return; }
    if (fall > 1.5 && v < 3) { this._do({ clip: 'land', T: 0.3, fade: 0.05, loose: 0, yaw, at: () => {} }); return; }
    if (v > 2.6) { P.pace = Math.max(P.pace, clamp((v - 3.6) / 0.8, 0, 1)); const g = this.side > 0 ? 0.02 : 0.52; B.play('run', { fade: 0.13, from: g * B.anim.clipDur(CLIPS.run) }); } else B.play('idle', { fade: 0.22 });
  }
  /** Nobody is landed on: she comes down beside them. */
  _makeRoom() { const p = this.pos; for (let n = 0; n < 3; n++) for (const c of this.ctx?.bodies || []) { if (c === this.P || !c.awake) continue; const dx = p.x - c.pos.x, dz = p.z - c.pos.z, d = Math.hypot(dx, dz); if (d < 0.7) { const a = d > 0.01 ? Math.atan2(dx, dz) : this.yaw; p.x = c.pos.x + Math.sin(a) * 0.72; p.z = c.pos.z + Math.cos(a) * 0.72; } } this.W.resolve(p, this.P.radius); }

  /* ------------------------------------------------------------ over things and up on them */

  /** The first thing in the way: { d, top, end } or null. end: how far on it is clear again (or 9). */
  _probe(yaw, max) {
    const p = this.pos, F = this.F, s = Math.sin(yaw), c = Math.cos(yaw), y = p.y; let hit = null;
    for (let d = 0.08; d < max; d += 0.05) { const x = p.x + s * d, z = p.z + c * d, w = F.wall(x, z, y); if (w && w < 90 && Math.hypot(x, z) > 3.9) { hit = { d, top: w }; break; } }
    if (!hit) { // the edge of an awning over her head
      for (let d = 0.1; d < Math.min(max, 0.8); d += 0.07) { const x = p.x + s * d, z = p.z + c * d, h = F.top(x, z); if (!F.inside(x, z) && h - y > 0.9 && h - y < REACH + 0.1 && F.normal(x, z, h, _n).y > 0.6) return { d, top: h, end: 9, over: true }; }
      return null;
    }
    hit.end = 9; for (let d = hit.d + 0.05; d < hit.d + 2; d += 0.05) { const w = F.wall(p.x + s * d, p.z + c * d, y); if (w > 90) break; if (w) hit.top = Math.max(hit.top, w); else { hit.end = d; break; } }
    return hit;
  }
  /** Take what _probe found: over it, or on to it. max: the highest it may be. */
  _over(q, yaw, sp, max) {
    const p = this.pos, F = this.F, s = Math.sin(yaw), c = Math.cos(yaw), up = q.top - p.y; if (up > max + 0.05) return false;
    const thick = q.end - q.d;
    if (up <= 1.5 && thick < 1.35 && !q.over) {
      for (const past of [0.5, 0.7, 0.36]) {
        const L = q.end + past, x = p.x + s * L, z = p.z + c * L, h = F.floor(x, z, p.y + 0.3);
        if (p.y - h > 1.3 || !this._landing(x, z, p.y + 0.3) || this._people(p.x + (s * (q.d + q.end)) / 2, p.z + (c * (q.d + q.end)) / 2, 0.75) || this._people(x, z, 0.5)) continue;
        return this._vault(q, yaw, sp, L, h, up);
      }
    }
    const t = this._stand(p.x + s * (q.d + 0.45), p.z + c * (q.d + 0.45), q.top); if (!t || this._people(p.x + s * (q.d + 0.4), p.z + c * (q.d + 0.4), 0.7)) return false;
    return this._up(p.x, p.z, p.y, yaw, q.d, F.floor(p.x + s * (q.d + 0.45), p.z + c * (q.d + 0.45), q.top + 0.3), q.top, sp);
  }
  _people(x, z, r) { return this.up < 1.2 && (this.ctx?.bodies || []).some((c) => c !== this.P && c.awake && Math.hypot(c.pos.x - x, c.pos.z - z) < r); }
  _vault(q, yaw, sp, L, h, up) {
    const p = this.pos, x0 = p.x, z0 = p.z, y0 = p.y, s = Math.sin(yaw), c = Math.cos(yaw), v = Math.max(3.3, sp * 1.02), T = clamp(L / v, 0.4, 0.8), side = (this.side = -this.side), um = (q.d + q.end) / 2 / L, lift = Math.max(0.16, q.top - 0.42 - y0), hand = this.hands.R.set(x0 + s * (q.d + 0.1) + c * -0.3 * side, q.top + 0.015, z0 + c * (q.d + 0.1) + s * 0.3 * side);
    this.stats.vaults++; this.did('vault'); this.P.energy = Math.max(0.03, this.P.energy - 0.002); this.sfx('leap', 2.5); void up;
    const key = side > 0 ? 'hand_R' : 'hand_L';
    this._do({ clip: side > 0 ? 'vault' : 'vaultR', T, yaw, fade: 0.1, out: v, at: (u, o) => { o.x = x0 + s * L * u; o.z = z0 + c * L * u; const w = u < um ? u / um : (1 - u) / (1 - um); o.y = y0 + (h - y0) * smooth(um, 1, u) + (u < um ? lift : lift + y0 - h > 0 ? lift + (y0 - h) * 0 : lift) * Math.sin(w * Math.PI / 2) ** 0.9; }, hold: (u, R) => { R[key] = { p: hand, w: smooth(0.04, 0.2, u) * (1 - smooth(0.42, 0.62, u)) }; }, then: () => { this.aloft = h > this.F.base(p.x, p.z) + 0.1 || !this.W.inWalkable(p.x, p.z, 0.1); p.y = h; } });
    if (this.P.game.high) this.P.game.high.seen('vault'); return true;
  }
  /** Up on to a ledge `d` ahead whose lip is at `lip`; she ends standing at height h. */
  _up(x0, z0, y0, yaw, d, h, lip, sp, hung = false) {
    const p = this.pos, s = Math.sin(yaw), c = Math.cos(yaw), up = lip - y0, ex = x0 + s * d, ez = z0 + c * d, H = this.hands;
    this.P.energy = Math.max(0.03, this.P.energy - 0.003); this.side = -this.side;
    if (up <= 1.05 && !hung) {
      const T = 0.3 + 0.16 * up, foot = H.r.set(ex + s * 0.2, lip, ez + c * 0.2), key = this.side > 0 ? 'foot_L' : 'foot_R';
      this._do({ clip: this.side > 0 ? 'stepUp' : 'stepUpR', T, yaw, fade: 0.08, out: Math.max(sp, 1.6), at: (u, o) => { const k = smooth(0.1, 1, u); o.x = x0 + s * (d + 0.4) * (0.35 * u + 0.65 * k); o.z = z0 + c * (d + 0.4) * (0.35 * u + 0.65 * k); o.y = y0 + (h - y0) * smooth(0.12, 0.8, u); }, hold: (u, R) => { R[key] = { p: foot, w: smooth(0.1, 0.34, u) * (1 - smooth(0.75, 0.95, u)) }; }, then: () => { this.aloft = true; p.y = h; } });
      return true;
    }
    const T = (hung ? 0.62 : 0.52 + 0.22 * up) / (0.85 + 0.15 * this.k), xw = ex - s * 0.27, zw = ez - c * 0.27, yh = Math.max(y0, lip - 1.98), u0 = hung ? 0.14 : 0;
    H.L.set(ex + s * 0.05 + c * 0.22, lip + 0.015, ez + c * 0.05 - s * 0.22); H.R.set(ex + s * 0.05 - c * 0.22, lip + 0.015, ez + c * 0.05 + s * 0.22); H.r.set(ex + s * 0.2 - c * 0.12 * this.side, lip, ez + c * 0.2 + s * 0.12 * this.side); const key = this.side > 0 ? 'foot_R' : 'foot_L'; void H.l;
    this._do({ clip: this.side > 0 ? 'mantle' : 'mantleR', T, u0, yaw, fade: hung ? 0.12 : 0.1, out: 1.4, at: (u, o) => {
      const a = smooth(0, 0.2, u), b = smooth(0.56, 0.98, u); o.x = x0 + (xw - x0) * a + s * 0.68 * b; o.z = z0 + (zw - z0) * a + c * 0.68 * b;
      o.y = u < 0.2 ? y0 + (yh - y0) * smooth(0, 0.2, u) : u < 0.62 ? yh + (lip - 0.62 - yh) * smooth(0.2, 0.62, u) : lip - 0.62 + (h - lip + 0.62) * smooth(0.6, 0.94, u);
    }, hold: (u, R) => { const w = smooth(0.02, 0.16, u) * (1 - smooth(0.76, 0.9, u)); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; R[key] = { p: H.r, w: smooth(0.5, 0.66, u) * (1 - smooth(0.86, 0.97, u)) }; }, then: () => { this.aloft = true; p.y = h; } });
    this.sfx('grab'); return true;
  }
  /** Coming at a wall in the air with its top in reach. */
  _ledge(x, z, yaw, top, y) {
    const s = Math.sin(yaw), c = Math.cos(yaw); let d = 0.02; for (; d < 0.4; d += 0.03) if (this.F.wall(x + s * d, z + c * d, y) || this.F.lip(x + s * d, z + c * d, y)) break;
    if (!this._stand(x + s * (d + 0.45), z + c * (d + 0.45), top)) return false;
    const h = this.F.floor(x + s * (d + 0.45), z + c * (d + 0.45), top + 0.3), p = this.pos; p.x = x; p.z = z; p.y = y; this.yaw = yaw; this.P.game.rumble?.(0.35, 0.2, 120, 'steps');
    if (this.holding && this.heldT > 0.2 && top - y > 1.0) return this._hangOn(x, z, y, yaw, d, top, this.dropping ? 'catch' : 'hang');
    this.did('up'); return this._up(x, z, y, yaw, d, h, top, 1.4, top - y > 1.0);
  }
  /** Nothing under her that she could stand on: a hand finds the nearest edge, late, and it costs her a moment. */
  /** A step past the end of the street: a step back. */
  _kerb(most) {
    const p = this.pos; if (this.W.inWalkable(p.x, p.z, 0.02)) return false;
    for (let r = 0.1; r < most; r += 0.1) for (let a = 0; a < 16; a++) { const x = p.x + Math.sin(a * 0.3927) * r, z = p.z + Math.cos(a * 0.3927) * r; if (!this.W.inWalkable(x, z, 0.24) || this.F.wall(x, z, p.y)) continue; const k = Math.min(1, 0.12 / r); p.x += (x - p.x) * k; p.z += (z - p.z) * k; return true; }
    return false;
  }

  /** How high the water stands at (x, z) in the Low Water. */
  _water(x, z) { const w = WATER.find(([a, b, c, d]) => -x > a && -x < b && z > c && z < d); return (w && this.W.quarter.levels?.[w[4]]) ?? Math.min(-1, this.F.base(x, z) - 0.4); }
  /** In the water, or as good as: she comes up at the nearest edge of a quay, wet, and not pleased. */
  _ashore() {
    const p = this.pos, W = this.W, F = this.F; let q = null; for (let r = 0.3; r < 16 && !q; r += 0.3) for (let a = 0; a < 24; a++) { const x = p.x + Math.sin(a * 0.2618) * r, z = p.z + Math.cos(a * 0.2618) * r; if (F.ground(x, z) && W.inWalkable(x, z, 0.3) && !F.wall(x, z, F.base(x, z))) { q = { x, z, r, yaw: a * 0.2618 }; break; } } if (!q) return false;
    const top = F.base(q.x, q.z), s = Math.sin(q.yaw), c = Math.cos(q.yaw), x0 = p.x, z0 = p.z, y0 = p.y, x1 = q.x - s * 0.75, z1 = q.z - c * 0.75, y1 = top - 1.94, H = this.hands, wet = this._water(x0, z0); (this.splash ||= new Splash(this.P.game.scene)).go(x0, wet, z0); this.stats.falls++; this.P.energy = Math.max(Math.min(this.P.energy, 0.08), this.P.energy - 0.03); this.did('slip', false); this.goal = null; for (const [n, o] of [['lap', { gain: 0.9, rate: 0.8 }], ['drip', { gain: 0.6 }], ['stepWet', { gain: 0.7 }]]) this.P.game.sound?.fx?.(n, { pri: 1, ...o }); this.P.game.rumble?.(0.5, 0.4, 260, 'steps');
    H.L.set(q.x - s * 0.4 + c * 0.22, top + 0.02, q.z - c * 0.4 - s * 0.22); H.R.set(q.x - s * 0.4 - c * 0.22, top + 0.02, q.z - c * 0.4 + s * 0.22);
    this._do({ clip: 'hang', T: 0.75 + q.r * 0.13, yaw: q.yaw, fade: 0.2, at: (u, o) => { const k = smooth(0.12, 0.85, u); o.x = x0 + (x1 - x0) * k; o.z = z0 + (z1 - z0) * k; const deep = wet - 1.08 + 0.07 * Math.sin(u * 16); o.y = y0 + (deep - y0) * smooth(0, 0.16, u); o.y += (y1 - o.y) * smooth(0.7, 1, u); }, hold: (u, R) => { const w = smooth(0.8, 0.95, u); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; }, then: () => { this._up(x1, z1, y1, q.yaw, 0.35, top, top, 1, true); this.slow = 2.4; } }); return true;
  }
  _scramble(most = 5) {
    const p = this.pos, F = this.F; let best = null, bs = 1e9;
    for (let r = 0.2; r < most - 0.4; r += 0.2) { for (let a = 0; a < 24; a++) { const yaw = a * 0.2618, x = p.x + Math.sin(yaw) * r, z = p.z + Math.cos(yaw) * r; if (!F.inside(x, z)) continue; const t = F.top(x, z); if (t > p.y + most || t < F.base(x, z) + 1 || !this._stand(x + Math.sin(yaw) * 0.45, z + Math.cos(yaw) * 0.45, t)) continue; const s = r + Math.max(0, t - p.y) * 0.25 + Math.max(0, p.y - t) * 0.5 + (1 - Math.cos(wrap(yaw - this.yaw))) * 0.4; if (s < bs) { bs = s; best = { yaw, r, t }; } } if (best && r > best.r + 0.8) break; }
    if (!best) return false;
    const s = Math.sin(best.yaw), c = Math.cos(best.yaw), x0 = p.x, y0 = p.y, z0 = p.z, x1 = x0 + s * (best.r - 0.3), z1 = z0 + c * (best.r - 0.3), y1 = Math.max(F.base(x1, z1), best.t - 1.98); this.stats.slips++; this.did('slip', false); this.P.energy = Math.max(0.03, this.P.energy - 0.012); this.P.game.rumble?.(0.6, 0.4, 200, 'steps'); this.sfx('grab'); this.P.game.high?.seen('slip');
    const H = this.hands; H.L.set(x1 + s * 0.33 + c * 0.22, best.t + 0.015, z1 + c * 0.33 - s * 0.22); H.R.set(x1 + s * 0.33 - c * 0.22, best.t + 0.015, z1 + c * 0.33 + s * 0.22);
    this._do({ clip: 'hang', T: 0.95, yaw: best.yaw, fade: 0.18, chain: true, at: (u, o) => { const k = smooth(0, 0.34, u); o.x = x0 + (x1 - x0) * k; o.z = z0 + (z1 - z0) * k; o.y = y0 + (y1 - y0) * k - 0.07 * Math.sin(smooth(0.3, 0.6, u) * Math.PI); }, hold: (u, R) => { const w = smooth(0.1, 0.32, u); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; }, then: () => { this._up(x1, z1, y1, best.yaw, 0.3, F.floor(x1 + s * 0.75, z1 + c * 0.75, best.t + 0.3), best.t, 1, true); } });
    return true;
  }

  /** Play a move out: at(u, pos) places her, hold(u, reach) gives hands and feet, then() finishes it. */
  _do(a) {
    const B = this.P.body; a.t = (a.u0 || 0) * a.T; this.act = a; this._enter('act', a.loose ?? 1); this.yaw = a.yaw; const d = CLIPS[a.clip].dur;
    if (a.clip === 'hang') B.play(a.clip, { fade: a.fade }); else B.play(a.clip, { fade: a.fade, speed: d / a.T, from: (a.u0 || 0) * d });
  }
  _act(dt) {
    const a = this.act, P = this.P, B = P.body; a.t = Math.min(a.T, a.t + dt); const u = a.t / a.T; B.yaw += wrap(a.yaw - B.yaw) * Math.min(1, dt * 18);
    a.at(u, this.pos); if (a.hold) { const R = (P.env.reach = {}); a.hold(u, R); } else P.env.reach = null;
    if (a.cut && u > a.cut && this.buffer > 0) { this.act = null; this.mode = null; P.state = 'free'; P.env.loose = 0; P.env.reach = null; B.anim.shift = 0; return; } // straight out of it into the next leap
    if (u < 1) return;
    this.act = null; a.then?.(); if (this.mode !== 'act' || this.act) return; P.env.reach = null; // one move led straight into another
    this.mode = null; P.state = 'free'; P.env.loose = 0; B.anim.shift = 0; B.yaw = a.yaw;
    if (!this.aloft) { this._makeRoom(); }
    if (a.out > 2.4) { P.pace = Math.max(P.pace, clamp((a.out - 3.6) / 0.8, 0, 1)); B.play('run', { fade: 0.14, from: (this.side > 0 ? 0.55 : 0.05) * B.anim.clipDur(CLIPS.run) }); } else B.play('idle', { fade: 0.25 });
  }

  /* ------------------------------------------------------------ ladders and hoists */

  _climbAt(yaw, reach, face, air) {
    const p = this.pos; let best = null, bd = reach;
    for (const c of this.R.climbs) {
      const a = c.pts[0]; if (air) { if (c.kind === 'lift' || p.y < a.y - 0.4 || p.y > c.pts.at(-1).y - 0.9) continue; } else if (Math.abs(p.y - c.foot.y) > 0.8 && Math.abs(p.y - a.y) > 0.8) continue;
      let q = a; if (air && c.pts.length > 2 && p.y > c.pts[1].y) continue; q = c.pts[0];
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), side = dx * c.f.x + dz * c.f.z; if (d > bd || side < -0.1) continue;
      if (Math.cos(wrap(c.yaw - yaw)) < face && !(d > 0.2 && !air && face < 0.5 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d > 0.5)) continue;
      bd = d; best = c;
    }
    return best;
  }
  /** From above: the top of a ladder within a step. */
  _climbHead(yaw) {
    const p = this.pos; if (!this.aloft) return null;
    for (const c of this.R.climbs) { const d = Math.hypot(c.head.x - p.x, c.head.z - p.z); if (d < 1.0 && Math.abs(c.head.y - p.y) < 0.7 && Math.cos(wrap(c.yaw + Math.PI - yaw)) > 0.2) return { c }; }
    return null;
  }
  _mount(c, from) {
    const P = this.P, B = P.body, p = this.pos; this._enter('climb'); this.stats.climbs++; this.did('climb'); this.goal = null; this.c = c; this.yaw = c.yaw; this.jerk = 0;
    const T = onClimb(c, c.len, V());
    this.vy = 0; this.s = from ? c.len - 0.25 : clamp(p.y - c.pts[0].y, 0, c.len - 0.6); if (c.kind === 'lift') this.dir = from ? -1 : 1; else this.dir = 0;
    this.join = { t: 0, x: p.x, y: p.y, z: p.z, T: from ? 0.55 : 0.3 }; void T; B.play(c.kind === 'lift' ? 'hoist' : 'ladder', { fade: 0.22 }); this.sfx('grab'); P.game.high?.seen(c.kind === 'lift' ? 'lift' : 'climb'); this.log?.push(['climb', c.id, from]);
  }
  _climb(dt, input) {
    const P = this.P, B = P.body, c = this.c, p = this.pos, st = this._stick(input), J = this.join, E = P.env; J.t = Math.min(J.T, J.t + dt);
    if (c.kind === 'lift') { const near = this.dir > 0 ? c.len - this.s : this.s; this.vy = clamp((this.vy || 0) + dt * 9, 0.6, 7.6); const v = Math.min(this.vy, 0.8 + near * 3.6); this.s = clamp(this.s + this.dir * v * dt, 0, c.len); }
    else {
      const dot = Math.cos(wrap(st.yaw - c.yaw)); let up = st.m > 0.25 ? (Math.abs(dot) > 0.4 ? Math.sign(dot) * st.m : Math.abs(st.y) > 0.3 ? st.y : 0) : 0; if (J.t < J.T) up = Math.max(0, up) && 0;
      const v = (input.run ? 2.75 : 1.85) * (0.8 + 0.2 * this.k) * (1 - 0.18 * this.wet) * (P.energy < 0.12 ? 0.75 : 1) * (up < 0 ? 1.25 : 1); this.s = clamp(this.s + up * v * dt, 0, c.len); this.dir = up; P.energy = Math.max(0.03, P.energy - Math.abs(up) * v * dt * 0.0012);
      if (this.buffer > 0 && J.t >= J.T) { this.buffer = 0; // off, backwards, if there is anywhere to come down
        if (this.s < 3.2 || this._sim(p.x, p.z, p.y, c.yaw + Math.PI, 2.2, 3).ok) { const y = p.y - c.foot.y; if (y < 0.5) { this._off(); return; } if (y < 3.3 || this._sim(p.x, p.z, p.y, c.yaw + Math.PI, 2.2, 3).h > 0.1) { this._launch({ yaw: c.yaw + Math.PI, v: 2.0, vy: 2.6 }); return; } } }
    }
    const q = onClimb(c, this.s, _a), back = c.kind === 'lift' ? 0.02 : c.kind === 'trellis' ? 0.3 : 0.33, k = smooth(0, 1, J.t / J.T), tx = q.x - c.f.x * back, tz = q.z - c.f.z * back, ty = q.y;
    p.set(J.x + (tx - J.x) * k, J.y + (ty - J.y) * k, J.z + (tz - J.z) * k);
    if (c.kind === 'lift') { p.x -= c.f.z * 0.12 * 0; B.yaw += wrap(c.yaw + 0.9 - B.yaw) * Math.min(1, dt * 6); } else B.yaw += wrap(c.yaw - B.yaw) * Math.min(1, dt * 14);
    this._rungs(c, k);
    if (J.t < J.T) return;
    if (this.s >= c.len - (c.kind === 'lift' ? 0.02 : 0.32) && this.dir > 0) { // over the top
      const x0 = p.x, y0 = p.y, z0 = p.z, h = c.head, lip = c.pts.at(-1), H = this.hands; H.L.set(lip.x + c.f.x * 0.16 + c.f.z * 0.23, Math.max(h.y, lip.y) + 0.03, lip.z + c.f.z * 0.16 - c.f.x * 0.23); H.R.set(lip.x + c.f.x * 0.16 - c.f.z * 0.23, Math.max(h.y, lip.y) + 0.03, lip.z + c.f.z * 0.16 + c.f.x * 0.23); E.reach = null;
      if (c.kind === 'lift') this._do({ clip: 'stepUp', T: 0.42, yaw: c.yaw, fade: 0.14, out: 1.5, at: (u, o) => { const b = smooth(0, 1, u); o.x = x0 + (h.x - x0) * b; o.z = z0 + (h.z - z0) * b; o.y = y0 + (h.y - y0) * b + 0.16 * Math.sin(b * Math.PI); }, then: () => { this.aloft = true; p.copy(h); } });
      else this._do({ clip: this.side > 0 ? 'mantle' : 'mantleR', T: 0.85, u0: 0.42, yaw: c.yaw, fade: 0.14, out: 1.5, at: (u, o) => { const w = (u - 0.42) / 0.58, b = smooth(0.15, 1, w); o.x = x0 + (h.x - x0) * b; o.z = z0 + (h.z - z0) * b; o.y = y0 + (h.y - y0) * smooth(0, 0.8, w); }, hold: (u, R) => { const w = 1 - smooth(0.7, 0.86, u); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; }, then: () => { this.aloft = true; p.copy(h); } });
    } else if (this.s <= 0.02 && this.dir < 0) { if (!c.open) this._off(); else if (this.tryT <= 0) { this.tryT = 0.3; const q = this.plan(c.yaw + Math.PI, 2.6, true); if (q) this._launch(q); } }
  }
  /** Down off the bottom of a ladder; and not straight back up it. */
  _off() { const c = this.c, P = this.P, p = this.pos; this.cool = 0.9; this.mode = null; P.state = 'free'; P.env.loose = 0; P.env.reach = null; p.copy(c.foot); P.body.anim.shift = 0; this.aloft = this.up > 0.1 || !this.W.inWalkable(p.x, p.z, 0.05); if (!this.aloft) this._makeRoom(); P.body.play('idle', { fade: 0.25 }); this.slow = 0; }
  /** Hands and feet take the rungs two at a time, left and right in turn. */
  _rungs(c, w) {
    const R = (this.P.env.reach = {}), f = c.f, H = this.hands, q = _b;
    if (c.kind === 'lift') { onClimb(c, this.s, q); H.R.set(q.x - f.z * -0.13, q.y + 1.92, q.z + f.x * -0.13); R.hand_R = { p: H.R, w }; H.l.set(q.x - f.z * -0.13, q.y + 0.33, q.z + f.x * -0.13); R.foot_R = { p: H.l, w: w * 0.9 }; return; }
    const G = c.kind === 'pipe' ? 0.62 : 0.6, half = c.kind === 'pipe' ? 0.1 : 0.19;
    for (const [key, v, off, y0, lat, out] of [['hand_L', H.L, 0, 1.36, 1, 0.02], ['hand_R', H.R, 0.5, 1.36, -1, 0.02], ['foot_R', H.r, 0.12, 0.04, -1, 0.0], ['foot_L', H.l, 0.62, 0.04, 1, 0.0]]) {
      const n = this.s / G + off, i = Math.floor(n), r = n - i, m = smooth(0.62, 1, r), s = (i - off + m) * G + y0 + G * 0.5; // still for most of a step, then up two rungs at once
      const cl = onClimb(c, clamp(s, 0, c.len + 0.35), q), over = Math.max(0, s - c.len), lift = Math.sin(m * Math.PI) * 0.1;
      v.set(cl.x + f.z * lat * half - f.x * (out + lift) + f.x * Math.min(0.2, over), cl.y + Math.min(over, 0.5), cl.z - f.x * lat * half - f.z * (out + lift) + f.z * Math.min(0.2, over)); R[key] = { p: v, w: key[0] === 'f' ? w * 0.95 : w };
    }
  }

  /* ------------------------------------------------------------ lines */

  _ropeAt() { const p = this.pos, R = 1.7 + { off: 0, some: 0.35, lots: 0.6 }[this.help]; return this.R.ropes.find((r) => { const d = Math.hypot(r.a.x - p.x, r.a.z - p.z); return d < R && r.a.y - p.y > 0.9 && r.a.y - p.y < 1.7 + R; }) || null; }
  _hook(r, at = 0.9) {
    const p = this.pos, x0 = p.x, y0 = p.y, z0 = p.z, q = onRope(r, at / r.len, V()), yaw = r.yaw, H = this.hands, s = Math.sin(yaw), c = Math.cos(yaw); this.stats.lines++; this.did('rope'); this.P.game.high?.seen('rope');
    H.L.copy(q).add(_a.set(c * 0.07, 0.0, -s * 0.07)); H.R.copy(q).add(_a.set(-c * 0.07, 0.0, s * 0.07)); this.log?.push(['rope', r.id]);
    this._do({ clip: 'spring', T: 0.42, yaw, fade: 0.12, at: (u, o) => { const k = smooth(0, 1, u); o.x = x0 + (q.x - x0) * k; o.z = z0 + (q.z - z0) * k; o.y = y0 + (q.y - 2.02 - y0) * k + 0.12 * Math.sin(k * Math.PI); }, hold: (u, R) => { const w = smooth(0.35, 0.8, u); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; }, then: () => { this._enter('rope'); this.r = r; this.t = at / r.len; this.speed = Math.max(2.2, at > 1 ? 4 : 0); this.P.body.play('zip', { fade: 0.2 }); } });
    return true;
  }
  _rope(dt) {
    const P = this.P, B = P.body, r = this.r, p = this.pos, q = _a, left = (1 - this.t) * r.len, top = r.len > 20 ? 21 : 9; this.speed = Math.min(left < 9 ? 4.2 + left * 1.9 : top, this.speed + dt * 14); this.t += (this.speed * dt) / r.len; onRope(r, this.t, q);
    p.set(q.x, q.y - 2.02, q.z); B.yaw += wrap(r.yaw - B.yaw) * Math.min(1, dt * 10); const s = Math.sin(r.yaw), c = Math.cos(r.yaw), H = this.hands; H.L.set(q.x + c * 0.07, q.y, q.z - s * 0.07); H.R.set(q.x - c * 0.07, q.y, q.z + s * 0.07); P.env.reach = { hand_L: { p: H.L, w: 1 }, hand_R: { p: H.R, w: 1 } };
    this.sfx('whirr', this.speed / top); if (P.game.frame % 6 === 0) P.game.rumble?.(0.05, 0.12 + 0.2 * (this.speed / top), 90, 'steps');
    if ((1 - this.t) * r.len < 1.1) { const g = this.F.floor(p.x + s * 0.4, p.z + c * 0.4, p.y + 0.6); this._launch({ yaw: r.yaw, v: 2.6, vy: Math.max(0.6, (g - p.y) * 3 + 1.6) }); this.free = false; }
  }

  /* ------------------------------------------------------------ down the slates */

  _slideFrom(yaw, v) { this._enter('slide'); this.did('slide'); this.yaw = yaw; this.speed = v; this.slid = 0; this.P.body.play('slide', { fade: 0.18 }); this.P.game.high?.seen('slide'); return true; }
  _slide(dt, input) {
    const P = this.P, B = P.body, p = this.pos, F = this.F, n = F.normal(p.x, p.z, p.y, _n), st = this._stick(input); this.slid += dt;
    if (n.y < 0.97) this.yaw += wrap(Math.atan2(n.x, n.z) - this.yaw) * Math.min(1, dt * 5);
    if (st.m > 0.3) this.yaw += clamp(wrap(st.yaw - this.yaw), -0.6, 0.6) * dt * 1.4;
    this.speed = clamp(this.speed + (GRAV * Math.sqrt(1 - n.y * n.y) * n.y - (3.2 - 1.2 * this.wet)) * dt, 0, 7); B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 9); this.sfx('scrape', this.speed / 7);
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), nx = p.x + s * this.speed * dt, nz = p.z + c * this.speed * dt, h = F.floor(nx, nz, p.y);
    if (F.wall(nx + s * 0.2, nz + c * 0.2, p.y)) { this._stop(); return; }
    if (p.y - h > 0.55) { // off the end of it
      const run = Math.max(3, this.speed), q = (this.buffer > 0 || input.run || st.m > 0.5) && this.plan(this.yaw, run, true); this.buffer = 0; if (q) { this._launch(q); return; }
      const f = this._sim(p.x, p.z, p.y, this.yaw, this.speed, 1); if (f.ok && p.y - f.h < 3) { this._launch({ yaw: this.yaw, v: this.speed, vy: 1 }); return; }
      this._stop(true); return;
    }
    p.x = nx; p.z = nz; p.y = h; if (this.speed < 0.8 || n.y > 0.93) this.speed -= dt * 9;
    if (this.speed <= 0.25 || (this.buffer > 0 && this.slid > 0.2)) { const jump = this.buffer > 0; this.buffer = 0; if (jump) { const q = this.plan(this.yaw, Math.max(3, this.speed), true); if (q) { this._launch(q); return; } } this._stop(); }
  }
  _stop(edge) { const P = this.P; this.mode = null; P.state = 'free'; P.env.loose = 0; P.body.anim.shift = 0; this.holdT = -0.6; P.body.play('idle', { fade: 0.25 }); if (edge) { this.teeter = 0.6; P.game.rumble?.(0.3, 0.3, 120, 'steps'); } }

  /** What the camera should know (FollowCam.update). It looks where she is going, from the open side of a wall, and down when there is a long way to go. */
  view(moving) {
    const p = this.pos, M = this.mode, b = this.R.belfry, bell = !M && p.y > 11 && Math.hypot(p.x - b.x, p.z - b.z) < 2.4, up = this.up, high = !this.owns || bell ? 0 : smooth(1.5, 4.5, up), away = M === 'climb' || M === 'rope', w = this.w, tall = (this.P.game.camera?.aspect || 1) < 0.8, run = M === 'wall' && w.run;
    let steep = false, close = 0; const deep = M === 'air' && this.vy < -1.5 ? smooth(2.2, 6, p.y - this.F.floor(p.x, p.z, p.y)) : 0; this.deep = deep; // how much air there is under her
    let yaw = M === 'climb' ? this.c.yaw : M === 'rope' ? this.yaw + 0.42 : M ? this.yaw : this.P.body.yaw, swing = M === 'climb' ? 1.6 : M === 'rope' ? 1.4 : 0, pitch = bell ? 0.02 : high > 0.3 ? (M === 'climb' ? (this.c.kind === 'lift' ? 0.3 : 0.12) : M === 'rope' ? 0.0 : 0.36) : M === 'climb' ? 0.12 : null;
    if (run) { yaw += w.left * (tall ? 0.2 : 0.3); swing = 2.4; pitch = 0.2; } else if (M === 'wall') { yaw = this.P.game.cam.yaw + Math.PI; pitch = 0.14; } // (up a wall and off it again: hold still, or the thumb has to follow)
    else if (M === 'scale') { swing = 1.5; pitch = up > 6 ? 0.2 : 0.1; }
    else if (M === 'swing') { yaw += tall ? 0.12 : 0.34; swing = 1.3; pitch = 0.12; } else if (M === 'pole') { const c = this.P.game.cam.yaw + Math.PI; yaw = c; const h = up > 0.5 && this._wallAt(w.q.x, w.q.z, p.y, 2.6), over = h && -Math.sin(c) * -h.nx - Math.cos(c) * -h.nz > 0.2; steep = over; if (over) close = 3.7; pitch = over ? 1.25 : up > 2.5 ? 0.62 : 0.26; } // a house behind the lens: from over her head, so that its eaves never come between
    else if (M === 'air' && this.goal?.pole && up > 3) { pitch = 0.95; steep = true; } else if (M === 'hang' || this.act?.clip === 'lower') { swing = this.turning > 0 ? 6 : 0.9; pitch = 0.24; } else if (deep > 0.05) pitch = 0.3 + 0.32 * deep;
    return { near: bell ? 2.7 : close, moving: M ? 2 : moving, yaw, up: high, swing, fall: ['air', 'slide', 'rope', 'swing', 'pole', 'wall'].includes(M) ? 1 : 0, pitch, quick: steep ? 2.2 : run || deep > 0.05 || M === 'pole' || M === 'swing' ? 1 : 0, flow: this.flow, wide: run || M === 'scale' || M === 'swing' || M === 'pole' ? 1 : deep, vista: !bell && !moving && !M && up > 10.8 && away === false && this.still > 1.2 ? 1 : 0 };
  }

  /* ------------------------------------------------------------ what the button would do */

  look() {
    const P = this.P; if (P.state !== 'free' || this.mode || this.shut) return (this.hint = null);
    const yaw = P.body.yaw, p = this.pos, c = this._climbAt(yaw, 1.15, 0.15), names = { ladder: 'Climb', rungs: 'Climb', pipe: 'Climb the pipe', trellis: 'Climb the trellis', lift: 'Ride the hoist' };
    const r = this._ropeAt(), h = !c && this._climbHead(yaw); if (r && ((!c && !h) || Math.cos(wrap(r.yaw - yaw)) > 0.4)) return (this.hint = 'Slide down the line');
    if (c) return (this.hint = names[c.kind]);
    if (h) return (this.hint = 'Climb down');
    const q = this._probe(yaw, 0.95); if (q && q.top - p.y <= REACH && q.top - p.y > 0.3) { const s = Math.sin(yaw), k = Math.cos(yaw); if ((q.end - q.d < 1.35 && q.top - p.y < 1.5 && !q.over && this._landing(p.x + s * (q.end + 0.5), p.z + k * (q.end + 0.5), p.y + 0.3)) && !this._people(p.x + s * q.d, p.z + k * q.d, 0.9)) return (this.hint = 'Over it'); if (this._stand(p.x + s * (q.d + 0.45), p.z + k * (q.d + 0.45), q.top) && !this._people(p.x + s * q.d, p.z + k * q.d, 0.8)) return (this.hint = 'Climb up'); }
    if (P.moving < 2 && this._front(yaw, false)) return (this.hint = 'Climb up');
    if (P.moving === 2 && this._barAhead(yaw)?.d < 3) return (this.hint = 'Swing');
    if (this.aloft && this._edge(yaw, 1.2) < 1.3) { const f = this.plan(yaw, P.runSpeed * 1.15, true); if (f?.gap) return (this.hint = f.r.pole ? 'Jump for the pole' : f.r.bar ? 'Swing' : f.r.h < p.y - 1.5 ? 'Jump down' : 'Jump'); if (P.moving < 2 && this.up > 2.3 && this._edge(yaw, 0.9) < 1) return (this.hint = 'Hang from the edge'); }
    return (this.hint = null);
  }
}
Object.defineProperties(Mover.prototype, Object.getOwnPropertyDescriptors(Tricks)); Object.defineProperties(Mover.prototype, Object.getOwnPropertyDescriptors(Scale));
const _n = V(), _a = V(), _b = V();
