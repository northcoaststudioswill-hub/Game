// The rest in the Clay Pits (owned by the rest-area part): the pit-head, on the pit's west rim (plan.js REST). What
// it is in canon is in notes/pits-rest.md; what stands there is built in rest/build.js, and what moves and sounds in
// rest/fx.js.
//
// What it does:
//  - The Makers' settling tank, where they slaked and settled the clay they dug, with water still standing in it over
//    a bed of clay; round it what the Ouren left when they came up for clay (a windbreak, a hearth, baskets, tools).
//    Along the tank's edge the clay is full of the prints of their small open hands, pressed in as a greeting.
//  - "Lay a hand in the clay": he kneels at the tank and lays his open hand in the clay at the water's edge, beside
//    theirs. The tank rings under it (the Makers made it to sound: the clay settles out the better for it), rings go
//    out across the water, and he kneels there a while. He is made whole.
//  - The first time, the slip in the water settles, slowly, and the clay at the bottom keeps the note as a light,
//    pale as slip, up through the water (saved); his print stays in the clay among theirs.
//  - From then on, if he comes apart anywhere in the Clay Pits he is drawn again before the tank (takeCollapse).
//    Before that, or anywhere else, Ahn-Meru's kiln or Kolu's fire takes him (takeCollapse says false).
//  - Every rest, and every waking here, calls rest.onRest (the life part resets its foes on it).
//
// Hooks other parts use (the same as the Descent's RestArea and Ahn-Meru's BrannsDome):
//   rest.onRest       array of fn({ reason: 'rest' | 'collapse', first })
//   rest.respawn      { x, y, z, yaw }: where he is drawn again
//   rest.canRest      null, or fn() → false while resting should not be allowed (index.js: while the fight is up)
//   rest.lit          true once he has first rested here (the clay holds the note)
//   rest.hearth       { x, z }: the warmth here (the lit water), for small lives
//   rest.takeCollapse(game) → true if it drew him here (only once lit, and only if he came apart in the Clay Pits)
//   rest.inClayPits(x, z)   where takeCollapse counts as the Clay Pits (the level's inPits, and the sand road from
//                           `sand-road` on)

import * as THREE from 'three';
import { REST, WAY_IN, ownsGround } from './plan.js';
import * as levelModule from './level.js';
import { REGION } from '../character/anatomy.js';
import { buildRest, FY, TANK, FOCUS, RESPAWN } from './rest/build.js';
import { RestFx } from './rest/fx.js';

const STORE = 'unwritten.pits.rest';
const KNEEL_T = 6.5;                  // how long he stays down at the tank, unless he moves
const NEAR_FINE = 34;                 // beyond this the small things are not drawn, and the cords and sand keep still
const SEEN = 130;                     // beyond this nothing here is drawn at all
const MEND_R = 3.2;                   // he mends slowly this near the lit water
const UP = new THREE.Vector3(0, 1, 0);

/** The sand road in from `sand-road` on (plan.js WAY_IN): the Clay Pits', whatever the level says. */
const ROAD = WAY_IN.slice(WAY_IN.findIndex((p) => p.id === 'sand-road'));
function onRoad(x, z) {
  for (let i = 0; i + 1 < ROAD.length; i++) {
    const a = ROAD[i], b = ROAD[i + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)), w = a.w + (b.w - a.w) * t;
    if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < w / 2 + 1.5) return true;
  }
  return false;
}

export class PitHead {
  constructor(world, group, level) {
    this.world = world; this.level = level;
    this.group = new THREE.Group(); this.group.name = 'pits-rest'; group.add(this.group);
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* none saved */ }
    this.lit = !!saved.lit; this.rests = saved.n || 0;
    this.glow = this.lit ? 1 : 0;      // how much of the note the settled clay holds as light: rises over a few seconds the first time
    this.built = buildRest(world, this.group);
    this.fx = new RestFx(this, this.group);
    this.hearth = { x: this.built.water.x, z: this.built.water.z };    // the warmth here: the lit water
    this.fine = [this.built.small, this.built.chips, this.built.wear, this.built.printsMesh, this.fx.cords.beads, this.fx.cords.strands];
    this.onRest = [];
    this.canRest = null;
    this.respawn = { x: RESPAWN.x, y: FY, z: RESPAWN.z, yaw: RESPAWN.yaw };
    this.focus = new THREE.Vector3(FOCUS.x, FOCUS.y, FOCUS.z);
    this.game = null; this.item = null;
    this.kneelState = 0; this.kneelT = 0; this._myGesture = null;   // 0 none, 1 waiting for the reach to end, 2 kneeling (our own)
    this._mendT = 0; this._at = new THREE.Vector3(); this._fineOn = true;
  }

  register(interactions, game) {
    this.game = game;
    this.item = interactions.add({ id: 'pits-rest', position: this.focus, radius: 1.85, prompt: this.lit ? 'Rest by the water' : 'Lay a hand in the clay',
      onInteract: () => {
        if (this.canRest && this.canRest() === false) { if (game.hud) game.hud.toast('Not now', 'Something down in the pit is still awake, and close.', 3); return; }
        game.controller.startInteract(this.focus, 1.3, () => this.rest());
      } });
  }

  /** His hand in the clay at the water's edge: the tank rings, the clay settles and keeps the note, he is made whole. */
  rest() {
    const g = this.game, first = !this.lit;
    this.lit = true; this.rests++; this.save();
    if (this.item) this.item.prompt = 'Rest by the water';
    this.fx.burst(first);
    this.kneelState = 1;
    if (g) {
      const P = g.player;
      if (P) { P.heal(P.health.max - P.health.current); if (first && P.setFlag) P.setFlag('pitsHand'); }
      if (g.character && g.character.surge) { g.character.surge(REGION.TORSO, 0.6, 2.4); g.character.surge(REGION.ARM_R, 0.5, 1.4); }
      if (g.post) g.post.pulse('song', 0.3);
      if (g.rings) { this._at.set(this.focus.x, this.focus.y + 0.01, this.focus.z); g.rings.spawn(this._at, UP, 1.1); }
      if (g.hud) {
        if (first) {
          g.journalNew = true;
          g.hud.toast('Hands in the clay', 'At the head of the Makers\u2019 pit, a stone tank where the clay was settled, and round it what the Ouren left when they came up to dig: a windbreak, a hearth, baskets. The clay at the tank\u2019s edge is full of the prints of small open hands. You laid yours among them, and the water rang, and the clay settled and kept the note as a light.<br><small>Come apart anywhere in the Clay Pits, and you will be drawn again here, by the water.</small>', 14);
        } else g.hud.toast('Rested', 'The water rings, and settles.', 3);
      }
    }
    this._emit('rest', first);
  }

  /** Where takeCollapse counts as the Clay Pits: the level's own test (level.js inPits) once it is there, its ground
   *  (plan.js ownsGround) until then, and the sand road in from `sand-road` on either way. */
  inClayPits(x, z) {
    const f = levelModule.inPits;
    return (typeof f === 'function' ? !!f(x, z) : ownsGround(x, z)) || onRoad(x, z);
  }

  /** main.js (through life.collapse) asks this when he comes apart: true if the clay holds the note and he was in
   *  the Clay Pits, and he has been drawn again here. Otherwise false, and Ahn-Meru's kiln or Kolu's fire takes him. */
  takeCollapse(game = this.game) {
    if (!this.lit || !game || !game.controller) return false;
    const c = game.controller, p = c.pos;
    if (!this.inClayPits(p.x, p.z)) return false;
    const R = this.respawn;
    if (game.teleportTo) game.teleportTo(R.x, R.z, R.yaw);
    else { if (game.phase) game.phase.reset(game.character, c); c.teleport(R.x, R.y + 0.15, R.z, R.yaw); if (game.cam) game.cam.snapTo(c, R.yaw); }
    const P = game.player; if (P) P.heal(P.health.max - P.health.current);
    if (game.post) game.post.pulse('memory', 1);
    if (game.hud) game.hud.toast('By the water', '<i>You come apart, and the lines draw you again where you last rested: by the settling tank, at the head of the Clay Pits.</i>', 6);
    this._stopKneel(c);
    this._emit('collapse', false);
    return true;
  }

  _emit(reason, first) { for (const f of this.onRest) { try { f({ reason, first }); } catch (e) { console.error(e); } } }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ lit: 1, n: this.rests })); } catch (e) { /* storage unavailable */ } }

  /** ctx: { pos, c, sound, night, time } (see index.js) */
  update(dt, ctx) {
    const p = ctx.pos, dC = Math.hypot(p.x - REST.x, p.z - REST.z);
    const vis = dC < SEEN;
    if (vis !== this.group.visible) { this.group.visible = vis; if (!vis) this.fx.quiet(ctx.sound); }
    if (!vis) return;
    const fine = dC < NEAR_FINE;
    if (fine !== this._fineOn) { this._fineOn = fine; for (const m of this.fine) m.visible = fine; }
    const W = this.built.water, d = Math.hypot(p.x - W.x, p.z - W.z);
    if (this.lit && this.glow < 1) this.glow = Math.min(1, this.glow + dt * 0.2);
    const sh = this.world.shared, gust = sh && sh.uGust ? sh.uGust.value : 0;
    this.fx.update(dt, this.glow, d, ctx.night || 0, gust, ctx.sound, fine && dC < 20);
    if (this.kneelState) this._kneel(dt, ctx.c);
    // by the lit water he mends slowly, the way he does on written ground
    const G = this.game;
    if (this.lit && Math.hypot(p.x - TANK.x, p.z - TANK.z) < MEND_R && Math.abs(p.y - FY) < 1.5 && G && G.player) {
      const P = G.player.health;
      this._mendT += dt;
      if (this._mendT > 2 && P.current > 0 && P.current < P.max) G.player.heal(Math.min(P.max - P.current, dt * 2));
    } else this._mendT = 0;
  }

  /** He kneels at the tank after laying his hand in it, a while, and gets up when he moves. */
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
