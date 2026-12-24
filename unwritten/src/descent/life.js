// What lives and fights in the Descent (the life part). The rule from the First Stratum holds down here:
// every small life is something the Makers left, woken, doing what it was for (WORLD.md "Down Kolu's Way").
// What they left at the foot of their stair and out on the low country:
//
//   life/cramps.js   cramps: the ties across the joints of the stair's parapets, a few of them loose
//   life/paces.js    paces: the measuring frames that still walk their survey lines round the loop
//   life/striker.js  the Striker: the long-hafted clay striker they sounded the jars with; the hard fight,
//                    in the round (plan.js ARENA)
//   life/ground.js   where all of it stands until the level part's ground is in (swap there, once)
//   life/foe.js      the one place the Striker meets the game's combat (swap there for the combat part's API)
//   life/notes.js, voices.js, puffs.js: journal notes, sounds, dust
//
// Hooks for the merge (index.js builds this as `new DescentLife(world, group, level)`):
//   life.setRest(rest)       the rest area: its respawn() is where he wakes after coming apart down here, and
//                            its onRest (a list, or a function to chain onto) sets the Striker back whole
//   life.onArenaWon          a list of callbacks, called once when the Striker settles (and again at
//                            register() if it had already settled in an earlier session, with { restored: true }),
//                            e.g. life.onArenaWon.push(() => openDoor())
//   life.collapse(game)      main.js's 'collapse' handler asks this first: true if it was handled here
//   life.resetFight(why)     sets the Striker back whole (not once it has settled)

import * as THREE from 'three';
import { STAIR, REST, BOUNDS } from './plan.js';
import { makeGround } from './life/ground.js';
import { Puffs } from './life/puffs.js';
import { Cramps } from './life/cramps.js';
import { Paces } from './life/paces.js';
import { Striker } from './life/striker.js';
import { FoeLink } from './life/foe.js';
import { registerNotes } from './life/notes.js';

export class DescentLife {
  constructor(world, group, level, levelModule = null) {
    this.world = world; this.level = level; this.group = new THREE.Group(); this.group.name = 'descent-life'; group.add(this.group);
    this.ground = makeGround(level, levelModule);
    this.puffs = new Puffs(this.group);
    this.cramps = new Cramps(this.group, this.ground, this.puffs, world);
    this.paces = new Paces(this.group, this.ground, this.puffs, world);
    this.link = new FoeLink();
    this.striker = new Striker(world, this.group, this.ground, this.puffs, this.link);
    this.link.foe = this.striker;
    this.onArenaWon = []; this.alsoDown = [];
    this.rest = null; this.game = null; this._won = false;
    const note = (id, x, z, r) => { if (this.game && this.game.lives) this.game.lives.note(id, x, z, r); };
    this.cramps.onNote = note; this.paces.onNote = note; this.striker.onNote = note;
    this.striker.onToast = (what) => this._toast(what);
    this.striker.onWon = () => this._arenaWon(false);
    // the level part's door, if it is a method on the level (if it is a module export, index.js adds it)
    if (level && typeof level.openDoor === 'function') this.onArenaWon.push(() => level.openDoor());
  }

  /** The rest area (rest.js RestArea): where he wakes down here, and its rest sets the fight back. */
  setRest(rest) {
    this.rest = rest; if (!rest) return;
    const fire = () => this.resetFight('rest');
    if (Array.isArray(rest.onRest)) rest.onRest.push(fire);
    else { const prev = rest.onRest; rest.onRest = (...a) => { if (typeof prev === 'function') prev.apply(rest, a); fire(); }; }
  }

  register(interactions, game) {
    this.game = game;
    registerNotes();
    this.link.attach(game);
    if (this.striker.settled) this._arenaWon(true);
  }

  /** Down here, past the top of the stair? (Or in a place beyond that hands its comings-apart on to Kolu's fire:
   *  `alsoDown`, a list of fn(pos) → true, which Ahn-Meru fills: there, what Brann's fire does not take comes here; meru/life.js.) */
  inDescent(p) { return (p.x > STAIR.x0 + 0.4 && p.x < BOUNDS.x1 + 12 && p.z > BOUNDS.z0 - 12 && p.z < BOUNDS.z1 + 12) || this.alsoDown.some((f) => f(p)); }

  /**
   * He came apart. In the Descent he wakes at the rest area, whole, and the Striker is set back; returns true
   * when handled (main.js then skips the Drafts' collapse, which would put him back on the last written ground).
   */
  collapse(game = this.game) {
    const A = game, c = A && A.controller; if (!c || !this.inDescent(c.pos)) return false;
    if (A.phase && A.phase.reset) A.phase.reset(A.character, c);
    let byRest = false;
    if (this.rest && typeof this.rest.takeCollapse === 'function') { try { byRest = this.rest.takeCollapse(A) !== false; } catch (e) { byRest = false; } }
    else if (this.rest && typeof this.rest.respawn === 'function') { try { byRest = this.rest.respawn(A) !== false; } catch (e) { byRest = false; } }
    if (!byRest) {
      // the stand-in: on the rest area's floor, facing out the way the loop goes
      const y = this.ground.at(REST.x, REST.z);
      c.teleport(REST.x - 1.5, y + 0.15, REST.z, Math.atan2(211 - REST.x, 8 - REST.z));
      if (A.cam && A.cam.snapTo) A.cam.snapTo(c, A.cam.yaw);
    }
    if (A.player) A.player.heal(A.player.health.max);
    this.link.kb.set(0, 0, 0);
    if (A.drafts) { A.drafts.sinceHurt = 0; if (A.drafts.kb) A.drafts.kb.set(0, 0, 0); }
    this.resetFight('collapse');
    if (A.post) A.post.pulse('memory', 1);
    if (!byRest && A.hud) A.hud.toast('Rebuilt', '<i>You come apart, and the lines draw you again where you last rested, at the foot of the stair.</i>', 6);
    return true;
  }

  resetFight(why) { this.striker.reset(); }

  _arenaWon(restored) {
    if (this._won) return; this._won = true;
    if (!restored) this._toast('won');
    const P = this.game && this.game.player; if (P && P.setFlag && !P.progress.flags.strikerSettled) P.setFlag('strikerSettled');
    for (const f of this.onArenaWon) { try { f({ restored }); } catch (e) { /* one hook failing must not stop the others */ } }
  }

  _toast(what) {
    const H = this.game && this.game.hud; if (!H) return;
    if (what === 'wake') H.toast('The Striker', '<i>A long haft stands on its end in the middle of the round, a heavy clay head across the top. It leans toward you, the way you lean to listen.</i><br><small>When it leans back it is about to come down: step aside, or strike just as it falls.</small>', 9);
    else if (what === 'won') H.toast('Settled', '<i>It came down at last on its own head, and the note was clear and long. It is lying still, listening to it.</i>', 8);
  }

  /** ctx: { pos, c, sound, night, time } */
  update(dt, ctx) {
    const sun = this.world.sun ? this.world.sun.dir.y : 0.6;
    this.link.update(dt, ctx.c);
    this.cramps.update(dt, ctx, sun);
    this.paces.update(dt, ctx);
    this.striker.update(dt, ctx);
    this.puffs.update(dt);
  }
}
