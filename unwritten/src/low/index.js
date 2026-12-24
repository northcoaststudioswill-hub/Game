// The Low Country (low/plan.js): the open land at the bottom of the Second Stratum, and the places in it.
//
//   land.js      the ground, its bounds, its mesh in chunks          height.js   the ground as a function; the roads' lines
//   road.js      the bar at the pit, the roads' flags and posts      rest.js     resting, the same in every place
//   posts.js     going along the sounding posts                      wild.js     what grows, lives and blows over it all
//   forms.js     the rock between the places                         hod/        the hill that walks, in the north-east
//   sites/       the five places (site.js says what one is)
//
// main.js makes one LowCountry after the Clay Pits and calls update every frame; its 'collapse' handler asks
// low.collapse(game) first. It costs almost nothing until he is on his way there: the far sheet of land at the start,
// the rest a few milliseconds a frame once he is past Ahn-Meru (`WAKE`), each place as he comes near it.

import * as THREE from 'three';
import { getEastBounds, setEastBounds } from '../world/layout.js';
import { SITES, FLAGS, TABLE } from './plan.js';
import { Land } from './land.js';
import { roadLine } from './height.js';
import { WAY_ON_PATH } from '../pits/level/field.js';
import { Roads } from './road.js';
import { Posts } from './posts.js';
import { fireAll } from '../world/close.js';
import { Wild } from './wild.js';
import { Forms } from './forms.js';
import { Hod } from './hod/hod.js';
import { House } from './sites/house.js';
import { Rows } from './sites/rows.js';
import { Town } from './sites/town.js';
import { Kiln } from './sites/kiln.js';
import { Blank } from './sites/blank.js';

const WAKE = 330, STORE = 'unwritten.low', BUDGET = 5;       // x he is past before anything is built; ms a frame
const BUILD = 130, SHOW = 105, HIDE = 125, MUST = 45, GONE = 388;        // metres from a place's own ground: built, shown, hidden, finished at once

export class LowCountry {
  constructor(world, scene, prev = {}) {
    this.world = world; this.prev = prev; this.game = null; this.rests = []; this.lastRest = null; this.awake = false;
    try { this.lastRest = JSON.parse(localStorage.getItem(STORE) || '{}').rest || null; } catch (e) { /* none saved */ }
    this.group = new THREE.Group(); this.group.name = 'low'; scene.add(this.group);
    this.land = new Land(world, this.group);
    const C = world.collision, before = C.terrain, L = this.land;
    this.sites = [[House, SITES.house], [Rows, SITES.rows], [Town, SITES.town], [Kiln, SITES.kiln], [Blank, SITES.blank]].map(([K, s]) => { for (const p of K.patches(s)) L.addPatch(p); return new K(this, s); });
    for (const p of Forms.patches()) L.addPatch(p);
    C.setTerrain((x, z) => (x > TABLE.x0 && x <= TABLE.x1 && z >= TABLE.z0 && z <= TABLE.z1 ? L.groundAt(x, z) : before(x, z)));
    const pb = getEastBounds(); if (pb) setEastBounds(L.bounds(pb));
    this.roads = new Roads(this); this.posts = new Posts(this); this.wild = new Wild(this); this.forms = new Forms(this); this.hod = new Hod(this);
    for (const s of this.sites) { this.group.add(s.far); this.group.add(s.near); }
    this._gen = null; this._I = null; this._pt = 0; this.reached = false;
  }
  /** The walked lines, for the map, the tests and what lives here: the road round the pit; each road by its id. */
  get wayIn() { return WAY_ON_PATH; }
  roadLine(id) { return roadLine(id); }
  site(id) { return this.sites.find((s) => s.id === id); }
  save() { try { localStorage.setItem(STORE, JSON.stringify({ rest: this.lastRest })); } catch (e) { /* storage unavailable */ } }

  register(I, game) {
    this._I = I; this.game = game; for (const s of this.sites) s.game = game;
    this.roads.register(I, game); this.posts.register(I, game); this.wild.register(I, game); this.forms.register(I, game); this.hod.register(I, game);
    const DL = game.descent && game.descent.life; this._down = (p) => this.inLow(p.x, p.z);
    if (DL && Array.isArray(DL.alsoDown) && !DL.alsoDown.includes(this._down)) DL.alsoDown.push(this._down);
  }
  inLow(x, z) { return this.land.inLow(x, z); }

  /** Everything near (x, z) made to stand now: called when he is put somewhere (main.js teleportTo). */
  ready(x, z) {
    this._valley(x > GONE);
    if (x < WAKE) return;
    this._wake(); this.land.ready(x, z); this.roads.ready(x, z);
    for (const s of this.sites) if (this._d(s, x, z) < BUILD) this._finish(s);
    this.forms.ready(x, z); this.wild.ready(x, z);
  }
  /** The places' far shapes: all of them, or (walking up) one a frame. */
  _wake(n = 99) { this._far = this._far || 0; while (n-- > 0 && this._far < this.sites.length) { const s = this.sites[this._far++]; s.buildFar(s.far); } this.awake = this._far >= this.sites.length; }
  _d(s, x, z) { return Math.max(0, Math.hypot(x - s.spec.x, z - s.spec.z) - s.spec.r); }
  _finish(s) { if (s.state === 2) return; if (!s._g) s._g = s.build(s.near) || [][Symbol.iterator](); s.state = 1; while (!s._g.next().done); this._built(s); }
  _built(s, hold = false) { s.state = 2; const W = this.game && this.game.warm; s.hold = 0; if (hold && W) { s.hold = 2; W.add(s.near, () => { s.hold = 0; }, true); } s._g = null; if (s !== this.site('blank')) fireAll(s.near); this.world.collision.invalidate(); s.register(this._I, this.game); }

  /** He came apart in the Low Country: the last place he rested takes him, or the pit-head; else false (Kolu's fire). */
  collapse(game) {
    const c = game.controller, p = c.pos; if (!this.inLow(p.x, p.z)) return false;
    if (c.state === 'held' && c.release) c.release();
    if (game.phase && game.phase.reset) game.phase.reset(game.character, c);
    for (const s of this.sites) if (s.state === 2) s.reset('collapse');
    if (this.wild.built) this.wild.screeds.reset(); this.hod.reset();
    let R = this.rests.find((r) => r.id === this.lastRest && r.lit);
    if (!R) { let bd = 1e9; for (const r of this.rests) if (r.lit) { const d = Math.hypot(r.at.x - p.x, r.at.z - p.z); if (d < bd) { bd = d; R = r; } } }
    if (!R && this.lastRest) { const s = this.site(this.lastRest); if (s) { this._finish(s); R = this.rests.find((r) => r.id === this.lastRest && r.lit); } }
    if (R) R.draw(game);
    else {
      const H = game.pits && game.pits.rest; if (!H || !H.lit) return false;
      game.teleportTo(H.respawn.x, H.respawn.z, H.respawn.yaw); game.player.heal(game.player.health.max);
      if (game.hud) game.hud.toast('By the water', '<i>You come apart, and the lines draw you again where you last rested: by the settling tank, at the head of the Clay Pits.</i>', 6);
    }
    if (game.drafts) { game.drafts.sinceHurt = 0; if (game.drafts.kb) game.drafts.kb.set(0, 0, 0); }
    return true;
  }
  /** From the Clay Pits on, nothing of the valley shows but its eastern land, its cliffs and its haze (looked for, piece by
   *  piece, a pixel at a time); the rest was a million triangles drawn behind them every frame. It is taken off the
   *  camera's layer, so nobody's own `visible` is touched, and nor are the lights (that would remake every material). */
  _valley(gone) {
    if (gone === !!this._gone) return;
    if (!gone) { for (const [o, m] of this._gone) o.layers.mask = m; this._gone = null; return; }
    const g = this.game; if (!g) return;
    const L = this._gone = [], off = (o) => o.traverse((q) => { if (!q.isLight && q.layers.mask) { L.push([q, q.layers.mask]); q.layers.mask = 0; } }), keep = /^(terrain-east|cliffs|sky|distance|low-haze|bed-mist)$/;
    for (const top of g.scene.children) if (top.name === 'FirstStratum' || top.name === 'kolus-way') for (const o of top.children) if (!keep.test(o.name)) off(o);
    const D = g.drafts; if (D) { for (const s of [...D.list, D.sitter]) if (s && !s.arena) off(s.group); if (D.margin) { for (const q of D.margin.studies) off(q.group); off(D.margin.ruled); } if (D.crumbs) off(D.crumbs.mesh); }
  }
  /** Something in the Low Country is after him. */
  busy() { return this.sites.some((s) => s.state === 2 && s.awake()) || this.wild.awake(); }

  /** Ahead of his own step: what he may be standing on moves first. */
  before(dt) { if (this.near) this.hod.before(dt); }
  /** ctx: { pos, c, sound, night, time } */
  update(dt, ctx) {
    const p = ctx.pos;
    if (p.x > GONE + 4) this._valley(true); else if (p.x < GONE - 4) this._valley(false);
    this.roads.update(dt, ctx); this.posts.home.update(dt, ctx);
    if (p.x < WAKE) { if (this.near) { this.near = false; for (const s of this.sites) this._show(s, false); this.wild.hide(); this.forms.hide(); this.hod.hide(); } return; }
    this.near = true; if (!this.awake) { this._wake(1); if (!this.awake) return; }
    // build: the ground first, then the nearest place wanting it, a few ms a frame
    let left = BUDGET; const t0 = performance.now();
    if (!this.land.step(left, p.x, p.z)) left = 0; else left -= performance.now() - t0;
    if ((this._pt -= dt) <= 0) { this._pt = 4; this.land.prune(p.x, p.z); }
    let best = null, bd = 1e9;
    for (const s of this.sites) {
      const d = this._d(s, p.x, p.z); s.d = d;
      if (d < MUST && s.state < 2) { this.land.ensure(); this._finish(s); }
      if (s.state < 2 && d < BUILD && d < bd) { bd = d; best = s; }
      if (s.hold > 0) s.hold = d < MUST ? 0 : s.hold - dt;      // (its shaders first: render/warm.js)
      this._show(s, s.state === 2 && !(s.hold > 0) && (d < SHOW || (s.near.visible && d < HIDE)));
    }
    if (best && left > 0 && this.land.T.full) {
      if (best.state === 0) { best.state = 1; best._g = best.build(best.near) || [][Symbol.iterator](); }
      const t1 = performance.now(); let done = false;
      do { done = best._g.next().done; } while (!done && performance.now() - t1 < left);
      if (done) this._built(best, true);
    }
    for (const s of this.sites) if (s.near.visible) { ctx.d = Math.hypot(p.x - s.spec.x, p.z - s.spec.z); s.update(dt, ctx); }
    this.forms.update(dt, ctx); this.posts.update(dt, ctx); this.wild.update(dt, ctx); this.hod.update(dt, ctx);
    if (!this.reached && p.x > 478 && this.inLow(p.x, p.z)) {
      this.reached = true; const g = this.game;
      if (g && !g.player.progress.flags[FLAGS.reached]) {
        g.player.setFlag(FLAGS.reached); g.journalNew = true;
        g.hud.actCard && g.hud.actCard('V', 'The Low Country', 'where the roads go on');
        setTimeout(() => g.hud.toast('The Low Country', 'The road comes out from behind the pit, and there are no more walls. The land goes on, wide and dry, all the way round. Far off along the road a roof stands over a crossing; behind it a hill, with something built up the side of it.', 11), 5200);      // (after the act's card, which it would lie across)
      }
    }
  }
  _show(s, on) { if (s.near.visible === on) return; s.near.visible = on; s.far.visible = !on; if (!on) s.away(); }
}
