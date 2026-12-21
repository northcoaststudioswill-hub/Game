// What lives and fights in Ahn-Meru (the life part). The rule holds down here as everywhere: every small life is
// something the Makers left, woken, doing what it was for (WORLD.md "Down Kolu's Way"). Ahn-Meru's domes were the
// Makers' kilns before the Ouren lived in them, and what they left at their kilns is the furniture of firing:
//
//   life/cones.js    witness cones: go to warmth and bow to it, in threes; slump at night, straighten in the sun
//   life/stilts.js   kiln stilts: scuttle on their three points and stand under things (and under slumped cones)
//   life/setter.js   the Setter: the Makers' kiln-setter, the hard fight on the spire floor (plan.js ARENA)
//   life/rows.js     its work: the rows of set ware round the spire's foot, and the bungs across the way west
//   life/ground.js   where all of it stands until the level part's ground is in (swap there, once)
//   life/foe.js      the one place the Setter meets the game's combat (the Descent's FoeLink, reused)
//   life/setterConfig.js, notes.js, voices.js, shapes.js: its numbers, journal notes, sounds, shapes
//
// Hooks (index.js builds this as `new MeruLife(world, group, level, levelModule)`):
//   life.setRest(rest)       the rest area (rest.js): its onRest (a list, or a function to chain onto) sets the fight
//                            back whole; once it is lit, its fire is a warmth the cones go to at night
//   life.onArenaWon          callbacks, called once when the Setter settles (and again at register() with
//                            { restored: true } if it settled in an earlier session). The level part's door is not
//                            opened from here: the bungs coming down is the way to it, west, and the way on east
//                            down the Makers' road to the Clay Pits (a second stack of bungs shuts that road till then).
//   life.collapse(game)      main.js's 'collapse' handler asks this first: true only if he came apart in Ahn-Meru
//                            and Brann's dome took him (rest.takeCollapse). Either way, coming apart here sets the
//                            Setter back; if the rest did not take him the Descent's handler sends him to Kolu's fire.
//   life.fightAwake()        true while the Setter is awake and after him (no resting then)
//   life.resetFight(why)     sets the Setter and its rows back whole (not once it has settled)
//   life.warmAt(x, z, strength, id)   a warmth the cones go to at night and bow to (strength 0 takes it away);
//                            the rest part calls it for Brann's fire once it is lit (until then, a lit rest's
//                            centre is used)

import * as THREE from 'three';
import { A, REST } from './plan.js';
import { makeGround } from './life/ground.js';
import { Puffs } from '../descent/life/puffs.js';
import { Rows } from './life/rows.js';
import { Setter } from './life/setter.js';
import { SetterLink } from './life/foe.js';
import { Cones } from './life/cones.js';
import { Stilts } from './life/stilts.js';
import { registerNotes } from './life/notes.js';
import { bungsFall, setterClack, stiltClatter } from './life/voices.js';

const FLAG = 'meruSettled';

export class MeruLife {
  constructor(world, group, level, levelModule = null) {
    this.world = world; this.level = level;
    this.group = new THREE.Group(); this.group.name = 'meru-life'; group.add(this.group);
    this.ground = makeGround(level, levelModule);
    this.puffs = new Puffs(this.group); this.puffs.pts.name = 'meru-puffs';
    this.rows = new Rows(this.group, this.ground, world, this.puffs);
    this.link = new SetterLink(); this.link.rowsProxy = this.rows.proxy;
    this.setter = new Setter(world, this.group, this.ground, this.puffs, this.link, this.rows);
    this.link.foe = this.setter;
    this.cones = new Cones(this.group, this.ground, this.puffs, world);
    this.stilts = new Stilts(this.group, this.ground, this.puffs, world); this.stilts.cones = this.cones;
    this.onArenaWon = [];
    this.rest = null; this.game = null; this._won = false; this._down = (p) => this.inMeru(p);
    const note = (id, x, z, r) => { if (this.game && this.game.lives) this.game.lives.note(id, x, z, r); };
    this.cones.onNote = note; this.stilts.onNote = note; this.setter.onNote = note;
    this.setter.onToast = (what) => this._toast(what);
    this.setter.onWon = () => this._arenaWon(false);
    // a piece of a row knocked over: a clack and a little clatter of its stilt
    this.rows.onKnock = (s) => { const S = this.game && this.game.sound; if (S) { const p = { x: s.x, y: s.y + 0.4, z: s.z }; setterClack(S, p, 0.45); stiltClatter(S, p); } };
    if (this.setter.settled) this._settledRows();
  }

  /** The rest area (rest.js): its rest and its wakings set the fight back; its fire, once lit, warms the cones. */
  setRest(rest) {
    this.rest = rest; if (!rest) return;
    const fire = () => this.resetFight('rest');
    if (Array.isArray(rest.onRest)) rest.onRest.push(fire);
    else { const prev = rest.onRest; rest.onRest = (...a) => { if (typeof prev === 'function') prev.apply(rest, a); fire(); }; }
  }

  /** A warmth the cones go to at night (Brann's fire): strength 0 takes it away. */
  warmAt(x, z, strength = 1, id = 'fire') { this.cones.warmAt(x, z, strength, id); if (id !== 'rest-lit') { this._ownWarm = true; this.cones.warmAt(0, 0, 0, 'rest-lit'); } }

  register(interactions, game) {
    this.game = game;
    registerNotes();
    this.link.attach(game);
    // won in an earlier session (the flag, or the Setter's own store)
    const F = game && game.player && game.player.progress ? game.player.progress.flags : null;
    if (F && F[FLAG] && !this.setter.settled) { this.setter._restoreSettled({}); this._settledRows(); }
    if (this.setter.settled) this._arenaWon(true);
    // coming apart in Ahn-Meru before Brann's fire is lit: the Descent's handler takes him to Kolu's fire
    const DL = game && game.descent && game.descent.life;
    if (DL && Array.isArray(DL.alsoDown) && !DL.alsoDown.includes(this._down)) DL.alsoDown.push(this._down);
  }

  /** In Ahn-Meru (the hollow, and the cleft down into it)? */
  inMeru(p) { return p.y < -50 && this.ground.inMeru(p.x, p.z); }

  /** The rows as they stand once it has settled: the bungs down, its last piece in its place. */
  _settledRows() {
    this.rows.reset(true);
    const s = this.rows.slots[this.setter.lastSlot];
    if (s && s.state === 'gone') this.rows.place(s);
  }

  /**
   * He came apart. In Ahn-Meru the Setter is set back whole, whatever takes him; Brann's dome takes him once its
   * fire is lit (true: handled here). Otherwise false, and main.js's next handler (the Descent's) takes him to
   * Kolu's fire.
   */
  collapse(game = this.game) {
    const A = game, c = A && A.controller; if (!c || !this.inMeru(c.pos)) return false;
    if (c.state === 'held' && c.release) c.release();
    this.resetFight('collapse');
    const R = this.rest;
    if (!R || !R.lit || typeof R.takeCollapse !== 'function') return false;
    if (A.phase && A.phase.reset) A.phase.reset(A.character, c);
    let byRest = false; try { byRest = R.takeCollapse(A) === true; } catch (e) { byRest = false; }
    if (!byRest) return false;
    if (A.player) A.player.heal(A.player.health.max);
    this.link.clear();
    if (A.drafts) { A.drafts.sinceHurt = 0; if (A.drafts.kb) A.drafts.kb.set(0, 0, 0); }
    return true;
  }

  fightAwake() { return !!(this.setter.awake && this.setter.alive); }

  resetFight(why) {
    if (this.setter.settled) return;
    this.setter.reset(); this.rows.reset(false); this.link.clear();
  }

  _arenaWon(restored) {
    if (this._won) return; this._won = true;
    if (!restored) {
      this.rows.down(false);
      // both stacks, the west and the east: a fall of boxes from each
      const S = this.game && this.game.sound;
      if (S) for (const side of ['west', 'east']) { const bs = this.rows.bungs.filter((b) => b.stack === side), b = bs[(bs.length / 2) | 0]; if (b) bungsFall(S, { x: b.x, y: b.y + 1, z: b.z }); }
      if (this.game && this.game.player && this.game.player.setFlag) this.game.player.setFlag(FLAG);
      this._toast('won');
    }
    for (const f of this.onArenaWon) { try { f({ restored }); } catch (e) { /* one hook failing must not stop the others */ } }
  }

  _toast(what) {
    const H = this.game && this.game.hud; if (!H) return;
    if (what === 'wake') H.toast('The Setter', '<i>Round the spire\u2019s foot, rows of set pieces, close but not touching. Among them a tall frame of fired clay on three feet turns its spyhole on you, and comes with its peels held out, the way you would come for a piece of ware.</i><br><small>When the spyhole flickers bright, strike as the peel comes round. When it glows low and red it cannot be turned: jump, or dodge.</small>', 10);
    else if (what === 'held') H.toast('Lifted', '<i>It has you up on its peels like a piece of ware, and it is taking you to its row.</i><br><small>Feel for the peels shifting under you: strike or dodge just then, and you slip off.</small>', 7);
    else if (what === 'won') H.toast('Set', '<i>It set its last piece at the end of its row and stood back from it, peels down. It has not moved since. Across the way west, and across the road east, its bungs have come down.</i>', 9);
  }

  /** ctx: { pos, c, sound, night, time } */
  update(dt, ctx) {
    const W = this.world, sun = W.sun ? W.sun.dir : null, gust = W.shared && W.shared.uGust ? W.shared.uGust.value : 0;
    // Brann's fire, once lit, until the rest part says where it is itself (warmAt)
    if (!this._ownWarm && this.rest && this.rest.lit && !this._restWarm) { this._restWarm = true; const h = this.rest.hearth || REST; this.cones.warmAt(h.x, h.z, 1, 'rest-lit'); }
    // the spire floor's rows, bungs and the Setter are hidden from far off (beyond the bend, up the stair)
    const P = ctx.pos, near = Math.hypot(P.x - A.x, P.z - A.z) < 125;
    this.rows.group.visible = near; this.setter.root.visible = near;
    this.link.update(dt, ctx.c);
    this.rows.update(dt, ctx.pos);
    this.setter.update(dt, ctx);
    this.cones.update(dt, ctx, sun, gust);
    this.stilts.update(dt, ctx, sun, gust);
    this.puffs.update(dt);
  }
}
