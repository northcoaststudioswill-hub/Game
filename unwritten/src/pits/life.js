// What lives and fights in the Clay Pits (the life part). The rule holds down here as everywhere: every small life is
// something the Makers left, woken, doing what it was for (WORLD.md "Down Kolu's Way"). The pit is where they dug
// the clay their jars were made of, and what they left at their clay workings is the gear of getting clay ready:
//
//   life/bobs.js     plumb bobs: hang true down the worked faces on their cords, and sound the water at the bottom
//   life/ladles.js   slaking ladles: carry water up from the pool and pour it on the clay where it has dried
//   life/mill.js     the pug-mill: the Makers' kneader, the hard fight on the pit floor (plan.js ARENA, POOL)
//   life/work.js     its work: the columns it pushes out and leaves lying, the stack of them across the stair's foot,
//                    the slip it throws, the rings it sends over the wet floor
//   life/ground.js   where all of it stands until the level part's ground is in (swap there, once)
//   life/foe.js      the one place the mill meets the game's combat (the Descent's FoeLink, reused)
//   life/millConfig.js, notes.js, voices.js, shapes.js: its numbers, journal notes, sounds, shapes
//
//   bobs ──sound── the pool ──churned by── the mill;  ladles ──wet── the clay, and the mill's lying columns;
//   the mill ──takes in── what it rolls over;  ladles ──keep off── the floor while the mill is after him
//
// Hooks (index.js builds this as `new PitsLife(world, group, level, levelModule)`):
//   life.setRest(rest)       the rest area (rest.js): its onRest (a list, or a function to chain onto) sets the fight
//                            back whole
//   life.onArenaWon          callbacks, called once when the mill runs down (and again at register() with
//                            { restored: true } if it ran down in an earlier session). The stack across the stair's
//                            foot is gone then; the stair's door (the level part's) is still his to open from below.
//   life.collapse(game)      main.js's 'collapse' handler asks this first: true if he came apart in the Clay Pits
//                            and a rest took him: the pit-head once lit (rest.takeCollapse), else Brann's dome once
//                            lit (meru rest.drawHere). Either way coming apart here sets the mill back; if neither
//                            rest takes him, false, and the Descent's handler sends him to Kolu's fire (alsoDown).
//   life.fightAwake()        true while the mill is awake and after him (no resting then)
//   life.resetFight(why)     sets the mill and its work back whole (not once it has run down)
//   life.inPits(pos)         where coming apart counts as the Clay Pits

import * as THREE from 'three';
import { P, FLOOR, POOL } from './plan.js';
import { makeGround } from './life/ground.js';
import { Puffs } from '../descent/life/puffs.js';
import { Work, STACK } from './life/work.js';
import { Mill } from './life/mill.js';
import { MillLink } from './life/foe.js';
import { Bobs } from './life/bobs.js';
import { Ladles } from './life/ladles.js';
import { registerNotes } from './life/notes.js';

const FLAG = 'pitsPugged';

export class PitsLife {
  constructor(world, group, level, levelModule = null) {
    this.world = world; this.level = level;
    this.group = new THREE.Group(); this.group.name = 'pits-life'; group.add(this.group);
    this.ground = makeGround(level, levelModule);
    this.puffs = new Puffs(this.group, 96, '#c9b394'); this.puffs.pts.name = 'pits-puffs';
    this.work = new Work(this.group, this.ground, world, this.puffs);
    this.link = new MillLink();
    this.mill = new Mill(world, this.group, this.ground, this.puffs, this.link, this.work);
    this.link.foe = this.mill;
    this.bobs = new Bobs(this.group, this.ground, this.puffs, world);
    this.ladles = new Ladles(this.group, this.ground, this.puffs, world);
    this.onArenaWon = [];
    this.rest = null; this.game = null; this._won = false; this._down = (p) => this.inPits(p);
    const note = (id, x, z, r) => { if (this.game && this.game.lives) this.game.lives.note(id, x, z, r); };
    this.bobs.onNote = note; this.ladles.onNote = note; this.mill.onNote = note;
    this.bobs.rings = (x, z) => this.work.ring(x, z, POOL.y, 0.05, 0.5, 0.9, 0.5);
    this.mill.onToast = (what) => this._toast(what);
    this.mill.onWon = () => this._arenaWon(false);
    if (this.mill.settled) this.mill.restoreWork();
  }

  /** The rest area (rest.js): its rest and its wakings set the fight back. */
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
    // won in an earlier session (the flag, or the mill's own store)
    const F = game && game.player && game.player.progress ? game.player.progress.flags : null;
    if (F && F[FLAG] && !this.mill.settled) { this.mill._restoreSettled({}); this.mill.restoreWork(); }
    if (this.mill.settled) this._arenaWon(true);
    // coming apart in the Clay Pits with neither rest lit: the Descent's handler takes him to Kolu's fire
    const DL = game && game.descent && game.descent.life;
    if (DL && Array.isArray(DL.alsoDown) && !DL.alsoDown.includes(this._down)) DL.alsoDown.push(this._down);
  }

  /** In the Clay Pits? The level's own test (inPits; plan.js ownsGround until it is in), below the low country's
   *  floor, and not where Ahn-Meru claims (its road east, where the two meet). */
  inPits(p) {
    if (p.y > -60 || !this.ground.inPits(p.x, p.z)) return false;
    const M = this.game && this.game.meru && this.game.meru.life;
    return !(M && typeof M.inMeru === 'function' && M.inMeru(p));
  }

  /**
   * He came apart. In the Clay Pits the mill is set back whole, whatever takes him; then the nearest lit rest back
   * up the way draws him: the pit-head (rest.takeCollapse), or Brann's dome in Ahn-Meru (its drawHere). True if
   * one did. Otherwise false, and main.js's next handlers (Ahn-Meru's says no; the Descent's, through alsoDown)
   * take him to Kolu's fire.
   */
  collapse(game = this.game) {
    const A = game, c = A && A.controller; if (!c || !this.inPits(c.pos)) return false;
    if (c.state === 'held' && c.release) c.release();
    this.resetFight('collapse');
    this.link.clear();
    if (A.phase && A.phase.reset) A.phase.reset(A.character, c);
    let byRest = false;
    const R = this.rest;
    if (R && R.lit && typeof R.takeCollapse === 'function') { try { byRest = R.takeCollapse(A) === true; } catch (e) { byRest = false; } }
    if (byRest) this.collapsedTo = 'pits';
    else {
      const M = A.meru && A.meru.rest;
      if (M && M.lit && typeof M.drawHere === 'function') { try { byRest = M.drawHere(A) === true; } catch (e) { byRest = false; } }
      if (byRest) this.collapsedTo = 'meru';
    }
    if (!byRest) { this.collapsedTo = 'descent'; return false; }
    if (A.player) A.player.heal(A.player.health.max);
    this.link.clear();
    if (A.drafts) { A.drafts.sinceHurt = 0; if (A.drafts.kb) A.drafts.kb.set(0, 0, 0); }
    return true;
  }

  fightAwake() { return !!(this.mill.awake && this.mill.alive); }

  resetFight(why) {
    if (this.mill.settled) return;
    this.mill.reset(); this.link.clear();
    if (!this.mill.settled) this.work.reset(false);   // (beaten as he rested: it finished running down instead)
  }

  _arenaWon(restored) {
    if (this._won) return; this._won = true;
    if (!restored) {
      if (this.game && this.game.player && this.game.player.setFlag) this.game.player.setFlag(FLAG);
      this._toast('won');
    }
    for (const f of this.onArenaWon) { try { f({ restored }); } catch (e) { /* one hook failing must not stop the others */ } }
  }

  _toast(what) {
    const H = this.game && this.game.hud; if (!H) return;
    if (what === 'wake') H.toast('The pug-mill', '<i>A squat barrel of fired clay stands on the wet floor, a crank on its top. The crank stops. It turns the mouth in its side to you, and comes over the clay.</i><br><small>When the crank stops dead and the mouth glints, the clay is coming: strike as it comes, facing it. Watch the floor round its foot: rings going out, jump; rings coming in, get away.</small>', 11);
    else if (what === 'held') H.toast('Drawn in', '<i>It has you by the legs in the clay at its foot, and it is drawing you in.</i><br><small>Watch the crank: as its arm comes round to you the clay gives. Strike or dodge just then.</small>', 7);
    else if (what === 'clogged') H.toast('Slip', '<i>Your feet are clogged with wet slip.</i><br><small>Dodge, and you throw it off.</small>', 5);
    else if (what === 'won') H.toast('Pugged', '<i>Its knocking slowed. It took in the stack at the foot of the stair, piece by piece, and pushed out one last column, long and even, and laid it down by the way up. Then the crank stopped.</i>', 10);
  }

  /** ctx: { pos, c, sound, night, time } */
  update(dt, ctx) {
    const W = this.world, sun = W.sun ? W.sun.dir : null, gust = W.shared && W.shared.uGust ? W.shared.uGust.value : 0;
    const p = ctx.pos, dP = Math.hypot(p.x - P.x, p.z - P.z), near = dP < 110;
    this.work.group.visible = near; this.mill.root.visible = near;
    this.link.update(dt, ctx.c);
    this.mill.update(dt, ctx);
    if (dP < FLOOR.r + 2) this.mill.footing(ctx.c);
    if (!this.mill.settled && Math.hypot(p.x - STACK.x, p.z - STACK.z) < 9) this._noteAt('mill-stack', STACK.x, STACK.z, 9);
    this.bobs.update(dt, ctx, sun, gust, this.mill);
    this.ladles.update(dt, ctx, sun, gust, this.mill);
    this.puffs.update(dt);
  }
  _noteAt(id, x, z, r) { if (this.game && this.game.lives) this.game.lives.note(id, x, z, r); }
}
