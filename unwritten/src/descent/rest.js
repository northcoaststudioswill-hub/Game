// The rest at the stair's foot (owned by the rest-area part): Kolu's fire. What it is in canon is in
// notes/descent-rest.md; what stands there is built in rest/build.js, and what moves and sounds in rest/fx.js.
//
// What it does:
//  - "Rest at the fire": he touches the song-stone by the hearth, it sings Kolu's two notes (one that goes out,
//    and one that comes back), the old kiln ash takes the warmth, and he kneels by it a while. He is made whole.
//  - The first time, the ash wakes and stays warm for good (saved): a glow, sparks, the air wavering over it.
//  - From then on, if he comes apart anywhere down here he is drawn again by this fire (takeCollapse).
//  - Every rest, and every waking here, calls rest.onRest (the life part resets its foes on it).
//
// Hooks other parts use:
//   rest.onRest   array of fn({ reason: 'rest' | 'collapse', first })
//   rest.respawn  { x, y, z, yaw }: where he is drawn again
//   rest.canRest  null, or fn() → false while resting should not be allowed (e.g. a fight close by)
//   rest.lit      true once he has first rested here

import * as THREE from 'three';
import { STAIR } from './plan.js';
import { REGION } from '../character/anatomy.js';
import { buildRest, FY, HEARTH, STONE, RESPAWN } from './rest/build.js';
import { RestFx } from './rest/fx.js';

const STORE = 'unwritten.descent.rest';
const KNEEL_T = 6.5;                  // how long he stays down by the fire, unless he moves
const UP = new THREE.Vector3(0, 1, 0);

export class RestArea {
  constructor(world, group, level) {
    this.world = world; this.level = level;
    this.group = new THREE.Group(); this.group.name = 'descent-rest'; group.add(this.group);
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* none saved */ }
    this.lit = !!saved.lit; this.rests = saved.n || 0;
    this.warm = this.lit ? 1 : 0;      // how much heat the ash holds: rises over a few seconds the first time
    this.built = buildRest(world, this.group);
    this.fx = new RestFx(this, this.group);
    this.onRest = [];
    this.canRest = null;
    this.respawn = { x: RESPAWN.x, y: FY, z: RESPAWN.z, yaw: Math.atan2(HEARTH.x - RESPAWN.x, HEARTH.z - RESPAWN.z) };
    this.focus = new THREE.Vector3(STONE.x, this.built.stoneTop - 0.06, STONE.z);
    this.game = null; this.item = null;
    this.kneelState = 0; this.kneelT = 0; this._myGesture = null;   // 0 none, 1 waiting for the reach to end, 2 kneeling (our own)
    this._notes = []; this._mendT = 0; this._at = new THREE.Vector3();
  }

  register(interactions, game) {
    this.game = game;
    this.item = interactions.add({ id: 'descent-rest', position: this.focus, radius: 1.85, prompt: this.lit ? 'Rest at the fire' : 'Touch the song-stone',
      onInteract: () => {
        if (this.canRest && this.canRest() === false) { if (game.hud) game.hud.toast('Not now', 'Something down here is still awake, and close.', 3); return; }
        game.controller.startInteract(this.focus, 1.1, () => this.rest());
      } });
  }

  /** The stone sings, the ash takes the warmth, he is made whole. */
  rest() {
    const g = this.game, first = !this.lit;
    this.lit = true; this.rests++; this.save();
    if (this.item) this.item.prompt = 'Rest at the fire';
    this.fx.burst();
    // Kolu's name: a note that goes out, and one that comes back (as the song-stones up the road sing it)
    this._notes.length = 0; this._notes.push({ t: 0, i: 3 }, { t: 0.55, i: 1 });
    this.kneelState = 1;
    if (g) {
      const P = g.player;
      if (P) { P.heal(P.health.max - P.health.current); if (first) P.setFlag('koluFire'); }
      if (g.character && g.character.surge) { g.character.surge(REGION.TORSO, 0.6, 2.4); g.character.surge(REGION.ARM_R, 0.5, 1.4); }
      if (g.post) g.post.pulse('song', 0.35);
      if (g.rings) { this._at.set(this.focus.x, this.focus.y + 0.02, this.focus.z); g.rings.spawn(this._at, UP, 1.3); }
      if (g.hud) {
        if (first) {
          g.journalNew = true;
          g.hud.toast('Kolu\u2019s fire', 'A ring of kiln brick at the foot of the stair, and beside it a song-stone like the ones up the road. It sang Kolu\u2019s two notes, and the old ash took the warmth and kept it.<br><small>Kolu\u2019s marks are cut in the beam: they rested here every spring, going down. Come apart anywhere below, and you will be drawn again here, by the fire.</small>', 12);
        } else g.hud.toast('Rested', 'The note goes out, and comes back.', 3);
      }
    }
    this._emit('rest', first);
  }

  /** main.js asks this first when he comes apart: true if he was down here, and has been drawn again. */
  takeCollapse(game = this.game) {
    if (!game || !game.controller) return false;
    const c = game.controller, p = c.pos;
    // down here: on the stair or below it (the stair runs east from its head at STAIR.x0, and only goes down)
    if (!(p.x > STAIR.x0 - 1 && p.y < STAIR.topY + 2)) return false;
    // before he has ever rested here, the lines draw him at the head of the stair, on the last of the Way
    const R = this.lit ? this.respawn : { x: STAIR.x0 - 2.5, y: STAIR.topY, z: STAIR.z, yaw: Math.PI / 2 };
    if (game.teleportTo) game.teleportTo(R.x, R.z, R.yaw);
    else { if (game.phase) game.phase.reset(game.character, c); c.teleport(R.x, R.y + 0.15, R.z, R.yaw); if (game.cam) game.cam.snapTo(c, R.yaw); }
    const P = game.player; if (P) P.heal(P.health.max - P.health.current);
    if (game.post) game.post.pulse('memory', 1);
    if (game.hud) game.hud.toast(this.lit ? 'By the fire' : 'Drawn again', this.lit
      ? '<i>You come apart, and the lines draw you again where you last rested: by Kolu\u2019s fire, at the foot of the stair.</i>'
      : '<i>You come apart, and the lines draw you again at the head of the stair.</i>', 6);
    this._stopKneel(c); this._notes.length = 0;
    this._emit('collapse', false);
    return true;
  }

  _emit(reason, first) { for (const f of this.onRest) { try { f({ reason, first }); } catch (e) { console.error(e); } } }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ lit: 1, n: this.rests })); } catch (e) { /* storage unavailable */ } }

  /** ctx: { pos, c, sound, night, time } (see index.js) */
  update(dt, ctx) {
    const p = ctx.pos;
    // from back up Kolu's Way it cannot be seen at all; from the stair head it can (a warm point far below)
    const vis = p.x > 100;
    if (vis !== this.group.visible) { this.group.visible = vis; if (!vis) this.fx.quiet(ctx.sound); }
    if (!vis) return;
    const d = Math.hypot(p.x - HEARTH.x, p.z - HEARTH.z);
    if (this.lit && this.warm < 1) this.warm = Math.min(1, this.warm + dt * 0.35);
    for (let i = this._notes.length - 1; i >= 0; i--) {
      const n = this._notes[i]; n.t -= dt;
      if (n.t <= 0) { if (ctx.sound && ctx.sound.settle) ctx.sound.settle(this.focus, n.i); this._notes.splice(i, 1); }
    }
    const sh = this.world.shared, gust = sh && sh.uGust ? sh.uGust.value : 0;
    this.fx.update(dt, this.warm, d, ctx.night || 0, gust, ctx.sound, d < 22);
    if (this.kneelState) this._kneel(dt, ctx.c);
    // by the warm fire he mends slowly, the way he does on written ground
    const G = this.game;
    if (this.lit && d < 3.2 && Math.abs(p.y - FY) < 1.5 && G && G.player) {
      const P = G.player.health;
      this._mendT += dt;
      if (this._mendT > 2 && P.current > 0 && P.current < P.max) G.player.heal(Math.min(P.max - P.current, dt * 2));
    } else this._mendT = 0;
  }

  /** He kneels by the fire after touching the stone, a while, and gets up when he moves. */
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
