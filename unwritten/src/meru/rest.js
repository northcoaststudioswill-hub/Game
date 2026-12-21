// The rest in Ahn-Meru (owned by the rest-area part): Brann's dome, ring dome 4, caved in. What it is in canon is
// in notes/meru-rest.md; what stands there is built in rest/build.js, and what moves and sounds in rest/fx.js.
//
// What it does:
//  - Brann's household, left as it was: his kiln, cold a long time, his bench and rack and the rest. By the kiln
//    stands one more of Kolu's song-stones. Touched, it sings only the first of Kolu's two notes, the one that goes
//    out. He kneels by it a while, and is made whole.
//  - The first time, the note goes into the kiln (a kiln is a chamber; kiln-stone holds warmth), and the kiln wakes
//    and stays warm for good (saved): a glow in its mouth, its smoke hole and its crack, rising and falling like a
//    breath; light on the floor; sparks; the air wavering over it.
//  - From then on, if he comes apart anywhere in Ahn-Meru he is drawn again before the kiln (takeCollapse).
//    Before that, or anywhere else, Kolu's fire at the stair's foot takes him (takeCollapse says false).
//  - Every rest, and every waking here, calls rest.onRest (the life part resets its foes on it).
//
// Hooks other parts use (the same as the Descent's RestArea):
//   rest.onRest       array of fn({ reason: 'rest' | 'collapse', first })
//   rest.respawn      { x, y, z, yaw }: where he is drawn again
//   rest.canRest      null, or fn() → false while resting should not be allowed (index.js: while the fight is up)
//   rest.lit          true once he has first rested here (the kiln is awake)
//   rest.takeCollapse(game) → true if it drew him here (only once lit, and only if he came apart in Ahn-Meru)
//   rest.drawHere(game)     → the same without asking where he came apart (the Clay Pits send him here, once lit)
//   rest.inAhnMeru(x, z)    where takeCollapse counts as Ahn-Meru (the level's inMeru, and the cleft from `cleft` on)

import * as THREE from 'three';
import { REST, WAY_IN, ownsGround } from './plan.js';
import * as levelModule from './level.js';
import { REGION } from '../character/anatomy.js';
import { buildRest, finishBuild, FY, KILN, STONE, RESPAWN } from './rest/build.js';
import { slice } from '../hollowfolk/mesher.js';
import { RestFx } from './rest/fx.js';

const STORE = 'unwritten.meru.rest';
const KNEEL_T = 6.5;                  // how long he stays down by the stone, unless he moves
const NEAR_FINE = 34;                 // beyond this the small things are not drawn, and the cords and dust keep still
const SEEN = 120;                     // beyond this nothing here is drawn at all
const SLICE = { from: 220, ms: 3, now: 60 };   // what they made is sculpted a few ms a frame once he is this near; at once this near
const UP = new THREE.Vector3(0, 1, 0);

/** The cleft in from the Descent's bend, from `cleft` on (plan.js WAY_IN): Ahn-Meru's, whatever the level says. */
const CLEFT = WAY_IN.slice(WAY_IN.findIndex((p) => p.id === 'cleft'));
function inCleft(x, z) {
  for (let i = 0; i + 1 < CLEFT.length; i++) {
    const a = CLEFT[i], b = CLEFT[i + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)), w = a.w + (b.w - a.w) * t;
    if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < w / 2 + 1.5) return true;
  }
  return false;
}

export class BrannsDome {
  constructor(world, group, level) {
    this.world = world; this.level = level;
    this.hearth = { x: KILN.x, z: KILN.z };   // the warmth (the life part's cones go to it once it is lit)
    this.group = new THREE.Group(); this.group.name = 'meru-rest'; group.add(this.group);
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* none saved */ }
    this.lit = !!saved.lit; this.rests = saved.n || 0;
    this.warm = this.lit ? 1 : 0;      // how much warmth the kiln holds: rises over a few seconds the first time
    this.built = buildRest(world, this.group);
    this.fx = new RestFx(this, this.group);
    this.fine = [this.built.chips, this.built.wear, this.fx.cords.beads, this.fx.cords.strands];   // (and their small things, once sculpted)
    this.onRest = [];
    this.canRest = null;
    this.respawn = { x: RESPAWN.x, y: FY, z: RESPAWN.z, yaw: RESPAWN.yaw };
    this.focus = new THREE.Vector3(STONE.x, this.built.stoneTop - 0.06, STONE.z);
    this.game = null; this.item = null;
    this.kneelState = 0; this.kneelT = 0; this._myGesture = null;   // 0 none, 1 waiting for the reach to end, 2 kneeling (our own)
    this._notes = []; this._mendT = 0; this._at = new THREE.Vector3(); this._fineOn = true;
  }

  register(interactions, game) {
    this.game = game;
    this.item = interactions.add({ id: 'meru-rest', position: this.focus, radius: 1.85, prompt: this.lit ? 'Rest by the kiln' : 'Touch the song-stone',
      onInteract: () => {
        if (this.canRest && this.canRest() === false) { if (game.hud) game.hud.toast('Not now', 'Something here is still awake, and close.', 3); return; }
        game.controller.startInteract(this.focus, 1.1, () => this.rest());
      } });
  }

  /** The stone sings its one note, the kiln holds the warmth, he is made whole. */
  rest() {
    const g = this.game, first = !this.lit;
    this.lit = true; this.rests++; this.save();
    if (this.item) this.item.prompt = 'Rest by the kiln';
    this.fx.burst(first);
    // Kolu's name is a note that goes out and one that comes back (as the song-stones up the road sing it); this
    // one sings the first, the one that goes out, and no more
    this._notes.length = 0; this._notes.push({ t: 0, i: 3 });
    this.kneelState = 1;
    if (g) {
      const P = g.player;
      if (P) { P.heal(P.health.max - P.health.current); if (first && P.setFlag) P.setFlag('brannKiln'); }
      if (g.character && g.character.surge) { g.character.surge(REGION.TORSO, 0.6, 2.4); g.character.surge(REGION.ARM_R, 0.5, 1.4); }
      if (g.post) g.post.pulse('song', 0.35);
      if (g.rings) { this._at.set(this.focus.x, this.focus.y + 0.02, this.focus.z); g.rings.spawn(this._at, UP, 1.3); }
      if (g.hud) {
        if (first) {
          g.journalNew = true;
          g.hud.toast('Brann\u2019s kiln', 'A household in a fallen dome: a bench with a chamber half cut on it, the way Brann cuts them, a rack with the work still drying on it, and a small kiln, cold a long time. By the kiln stands a song-stone of Kolu\u2019s make. It sang one note, the one that goes out, and the kiln took the warmth and kept it.<br><small>You wait for the note that comes back. Come apart anywhere in Ahn-Meru, and you will be drawn again here, by the kiln.</small>', 13);
        } else g.hud.toast('Rested', 'The note goes out.', 3);
      }
    }
    this._emit('rest', first);
  }

  /** Where takeCollapse counts as Ahn-Meru: the level's own test (level.js inMeru) once it is there, its ground
   *  (plan.js ownsGround) until then, and the cleft in from `cleft` on either way. */
  inAhnMeru(x, z) {
    const f = levelModule.inMeru;
    return (typeof f === 'function' ? !!f(x, z) : ownsGround(x, z)) || inCleft(x, z);
  }

  /** main.js (through life.collapse) asks this when he comes apart: true if the kiln is awake and he was in
   *  Ahn-Meru, and he has been drawn again here. Otherwise false, and Kolu's fire takes him. */
  takeCollapse(game = this.game) {
    if (!this.lit || !game || !game.controller) return false;
    const c = game.controller, p = c.pos;
    if (!this.inAhnMeru(p.x, p.z)) return false;
    return this.drawHere(game);
  }

  /** [The Clay Pits] Draw him again here, by the kiln, wherever he came apart: the Clay Pits' life part asks this
   *  when he comes apart down there with the pit-head's own rest not lit yet (pits/life.js collapse). True if it
   *  drew him here (only once lit). takeCollapse is this, for Ahn-Meru only. */
  drawHere(game = this.game) {
    if (!this.lit || !game || !game.controller) return false;
    const c = game.controller;
    this.finish();
    const R = this.respawn;
    if (game.teleportTo) game.teleportTo(R.x, R.z, R.yaw);
    else { if (game.phase) game.phase.reset(game.character, c); c.teleport(R.x, R.y + 0.15, R.z, R.yaw); if (game.cam) game.cam.snapTo(c, R.yaw); }
    const P = game.player; if (P) P.heal(P.health.max - P.health.current);
    if (game.post) game.post.pulse('memory', 1);
    if (game.hud) game.hud.toast('By the kiln', '<i>You come apart, and the lines draw you again where you last rested: by Brann\u2019s kiln, in Ahn-Meru.</i>', 6);
    this._stopKneel(c); this._notes.length = 0;
    this._emit('collapse', false);
    return true;
  }

  /** Sculpt what they made, a slice at a time (budget in ms), or all at once (budget Infinity). */
  sculpt(budget) {
    const B = this.built; if (B.ready) return true;
    if (budget === Infinity) finishBuild(B);
    else { const d0 = slice.deadline; slice.deadline = performance.now() + budget; try { B.job.next(); } finally { slice.deadline = d0; } }
    if (B.ready) { B.small.visible = this._fineOn; this.fine.push(B.small); }
    return B.ready;
  }
  finish() { return this.sculpt(Infinity); }

  _emit(reason, first) { for (const f of this.onRest) { try { f({ reason, first }); } catch (e) { console.error(e); } } }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ lit: 1, n: this.rests })); } catch (e) { /* storage unavailable */ } }

  /** ctx: { pos, c, sound, night, time } (see index.js) */
  update(dt, ctx) {
    const p = ctx.pos, dC = Math.hypot(p.x - REST.x, p.z - REST.z);
    if (!this.built.ready && dC < SLICE.from) this.sculpt(dC < SLICE.now ? Infinity : SLICE.ms);
    const vis = dC < SEEN;
    if (vis !== this.group.visible) { this.group.visible = vis; if (!vis) this.fx.quiet(ctx.sound); }
    if (!vis) return;
    const fine = dC < NEAR_FINE;
    if (fine !== this._fineOn) { this._fineOn = fine; for (const m of this.fine) m.visible = fine; }
    const d = Math.hypot(p.x - KILN.x, p.z - KILN.z);
    if (this.lit && this.warm < 1) this.warm = Math.min(1, this.warm + dt * 0.3);
    for (let i = this._notes.length - 1; i >= 0; i--) {
      const n = this._notes[i]; n.t -= dt;
      if (n.t <= 0) { if (ctx.sound && ctx.sound.settle) ctx.sound.settle(this.focus, n.i); this._notes.splice(i, 1); }
    }
    const sh = this.world.shared, gust = sh && sh.uGust ? sh.uGust.value : 0;
    this.fx.update(dt, this.warm, d, ctx.night || 0, gust, ctx.sound, fine && dC < 20);
    if (this.kneelState) this._kneel(dt, ctx.c);
    // by the warm kiln he mends slowly, the way he does on written ground
    const G = this.game;
    if (this.lit && d < 3.2 && Math.abs(p.y - FY) < 1.5 && G && G.player) {
      const P = G.player.health;
      this._mendT += dt;
      if (this._mendT > 2 && P.current > 0 && P.current < P.max) G.player.heal(Math.min(P.max - P.current, dt * 2));
    } else this._mendT = 0;
  }

  /** He kneels by the stone after touching it, a while, and gets up when he moves. */
  _kneel(dt, c) {
    if (!c) return;
    if (this.kneelState === 1) {                // waiting for the reach to finish
      if (c.state === 'interact') return;
      this.kneelState = 0;
      if (c.state !== 'ground') return;
      const E = this.game && this.game.encounters;
      if (E && E.perform) { E.perform('kneel', KNEEL_T); return; }   // where the encounters run, they own his gestures
      c.gesture = this._myGesture = { name: 'kneel', w: c.gesture ? c.gesture.w : 0 }; c.crouching = true;
      this.kneelState = 2; this.kneelT = KNEEL_T;
      return;
    }
    // (our own, only where nothing else runs his gestures)
    if (c.gesture !== this._myGesture) { this.kneelState = 0; this._myGesture = null; return; }
    if (c.state !== 'ground' || Math.hypot(c.vel.x, c.vel.z) > 0.4) this.kneelT = 0;
    this.kneelT -= dt;
    const gs = c.gesture, on = this.kneelT > 0;
    gs.w += ((on ? 1 : 0) - gs.w) * (1 - Math.exp(-(on ? 5 : 7) * dt));
    if (!on && c.crouching) c.crouching = false;
    if (!on && gs.w < 0.01) this._stopKneel(c);
  }

  _stopKneel(c) {
    if (this.kneelState === 2 && c && c.gesture === this._myGesture) { c.gesture = null; c.crouching = false; }
    this.kneelState = 0; this._myGesture = null;
  }
}
