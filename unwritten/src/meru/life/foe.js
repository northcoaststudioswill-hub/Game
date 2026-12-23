// Where the Setter meets the game's combat: the Descent's FoeLink (descent/life/foe.js), reused, with the
// Setter's own words, sounds and parry window. Everything the fight asks of the rest of the game goes through
// here, so a change to how foes meet the game has one file to touch.
//
//  - Being struck: a stand-in goes in `game.cairns` (main.js's blows, the heavy's and the plunge's shockwave and
//    the ray look there; targeting.js picks Focus from it), passing every blow to the Setter. A second one, never
//    a target (alive: false), passes blows that meet its rows on to them, so he can knock its work over.
//  - Reading a stroke: a blow begun after the tell (and not run on out of another blow) and still young when the
//    peel reaches him (SETTER.parryS, the Drafts' 0.4 s and a hair: the peel is long and comes round, not down),
//    facing it.
//  - Hurting him: the Drafts' hurtPlayer rules (a dodge is untouchable, a dodge right at the stroke is a perfect
//    one and opens a riposte; a hard stroke knocks him off his line: controller.hurt), the Setter's own push.

import * as THREE from 'three';
import { FoeLink } from '../../descent/life/foe.js';
import { SETTER as K } from './setterConfig.js';

export class SetterLink extends FoeLink {
  constructor(foe = null) {
    super(foe);
    this.proxy.name = 'meru-setter';
    this.rowsProxy = null;
  }

  /** The rows' stand-in (rows.js makeProxy) goes in the list too. */
  _ensure() {
    super._ensure();
    const g = this.game; if (g && this.rowsProxy && !g.cairns.includes(this.rowsProxy)) g.cairns.push(this.rowsProxy);
  }

  parried(at, toldAt = -Infinity) {
    const c = this.controller; if (!c) return false;
    if (c.state !== 'attack' || !this.blowFresh || this.blowAt < toldAt - 0.05 || c.stateTime > K.parryS) return false;
    const dx = at.x - c.pos.x, dz = at.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    return (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / d > 0.35;
  }

  /** A stroke reaches him from `at`: 'dodged', 'perfect', 'parried' or 'hit'. parryAt null: it cannot be turned. */
  hurt(at, amount, push = 6, parryAt = null, toldAt = -Infinity) {
    const A = this.game, c = this.controller; if (!A || !c) return 'dodged';
    if (c.invulnerable) {
      if (A.sound && A.sound.whoosh) A.sound.whoosh(c.pos, 0.5);
      if (c.state === 'dodge' && c.stateT < 0.42 && !(this._perfectCd > 0)) {
        this._perfectCd = 0.8; c.riposteT = 1.1;
        A.slowMo = Math.max(A.slowMo || 0, 0.55); if (A.input) A.input.rumble(0.15, 0.6, 90);
        if (A.character) A.character.flash = Math.max(A.character.flash, 0.5);
        if (A.post) A.post.pulse('memory', 0.3);
        this.perfects++;
        if (this.perfects === 1 && A.hud) A.hud.toast('Untouched', '<i>The peel went through where you had been.</i><br><small>Dodge just as a stroke comes, then strike at once: the riposte lands twice as hard.</small>', 6);
        return 'perfect';
      }
      return 'dodged';
    }
    if (parryAt && this.parried(parryAt, toldAt)) { this.parryFeel(at); return 'parried'; }
    if (A.player) A.player.damage(amount, 'setter');
    if (A.drafts) { A.drafts.sinceHurt = 0; A.drafts.sinceBlow = 0; }
    c.posing = false;
    const hard = amount >= 14;
    if (c.hurt) c.hurt(hard);
    const dx = c.pos.x - at.x, dz = c.pos.z - at.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * push, 0, dz / d * push);
    if (A.sound && A.sound.land) A.sound.land(c.pos, 14, 'stone');
    if (A.cam) { A.cam.shake = Math.max(A.cam.shake, hard ? 0.1 : 0.07); if (A.cam.kick) A.cam.kick(dx / d * (hard ? 0.14 : 0.09), 0.03, dz / d * (hard ? 0.14 : 0.09), hard ? 1.5 : 0); }
    A.hitStop = Math.max(A.hitStop || 0, hard ? 0.09 : 0.06); if (A.input) A.input.rumble(1, 0.5, hard ? 260 : 200);
    if (A.character) A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('stone', 0.6);
    return 'hit';
  }

  /** A stroke read and turned. */
  parryFeel(at) {
    const A = this.game; this.parries++; if (!A) return;
    if (A.sound && A.sound.clack) A.sound.clack(at, 1);
    A.hitStop = Math.max(A.hitStop || 0, 0.12); if (A.cam) A.cam.shake = Math.max(A.cam.shake, 0.05);
    if (A.input) A.input.rumble(0.6, 0.9, 160);
    A.slowMo = Math.max(A.slowMo || 0, 0.35);
    if (A.rings) A.rings.spawn(this._p.set(at.x, at.y, at.z), this._up, 1.3);
    if (A.post) A.post.pulse('memory', 0.4);
    if (this.parries === 1 && A.hud) A.hud.toast('Turned', '<i>You met the peel as it came round, and it rang off your arm and went back the way it came.</i><br><small>Strike just as it swings, facing it, and it staggers: then it is open.</small>', 7);
    if (A && A.keeps) A.keeps.ring();
  }

  /** He came apart, or rested: nothing of the last push left on him. */
  clear() { this.kb.set(0, 0, 0); }

  dispose() {
    super.dispose();
    const g = this.game; if (g && Array.isArray(g.cairns) && this.rowsProxy) { const i = g.cairns.indexOf(this.rowsProxy); if (i >= 0) g.cairns.splice(i, 1); }
  }
}
