// Where the pug-mill meets the game's combat: the Descent's FoeLink (descent/life/foe.js), reused as Ahn-Meru's
// is, with the mill's own words, sounds and parry window. Everything the fight asks of the rest of the game goes
// through here, so a change to how foes meet the game has one file to touch.
//
//  - Being struck: a stand-in goes in `game.cairns` (main.js's blows, the heavy's and the plunge's shockwave and
//    the ray look there; targeting.js picks Focus from it), passing every blow to the mill.
//  - Reading a stroke: only the column can be turned. A blow begun after the tell (the crank stopped dead, the die
//    glinting) and not run on out of another blow, still young when the column's head reaches him, facing it.
//  - Hurting him: the Drafts' hurtPlayer rules (a dodge is untouchable, a dodge right at the stroke is a perfect
//    one and opens a riposte; a hard stroke knocks him off his line: controller.hurt), the mill's own push.
//  - Clogging him: controller.clog (the slip it throws), and nothing else of his changes.

import { FoeLink } from '../../descent/life/foe.js';
import { MILL as K } from './millConfig.js';

export class MillLink extends FoeLink {
  constructor(foe = null) {
    super(foe);
    this.proxy.name = 'pits-mill';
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
        if (this.perfects === 1 && A.hud) A.hud.toast('Untouched', '<i>The wet clay went by where you had been.</i><br><small>Dodge just as it comes, then strike at once: the riposte lands twice as hard.</small>', 6);
        return 'perfect';
      }
      return 'dodged';
    }
    if (parryAt && this.parried(parryAt, toldAt)) { this.parryFeel(at); return 'parried'; }
    if (amount > 0) { if (A.player) A.player.damage(amount, 'mill'); if (A.drafts) { A.drafts.sinceHurt = 0; A.drafts.sinceBlow = 0; } }
    c.posing = false;
    const hard = amount >= 14;
    if (c.hurt && amount > 0) c.hurt(hard);
    const dx = c.pos.x - at.x, dz = c.pos.z - at.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * push, 0, dz / d * push);
    if (amount <= 0) return 'hit';
    if (A.sound && A.sound.land) A.sound.land(c.pos, 14, 'stone');
    if (A.cam) { A.cam.shake = Math.max(A.cam.shake, hard ? 0.1 : 0.07); if (A.cam.kick) A.cam.kick(dx / d * (hard ? 0.14 : 0.09), 0.03, dz / d * (hard ? 0.14 : 0.09), hard ? 1.5 : 0); }
    A.hitStop = Math.max(A.hitStop || 0, hard ? 0.09 : 0.06); if (A.input) A.input.rumble(1, 0.5, hard ? 260 : 200);
    if (A.character) A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('stone', 0.6);
    return 'hit';
  }

  /** A column read and cut. */
  parryFeel(at) {
    const A = this.game; this.parries++; if (!A) return;
    if (A.sound && A.sound.clack) A.sound.clack(at, 1);
    A.hitStop = Math.max(A.hitStop || 0, 0.12); if (A.cam) A.cam.shake = Math.max(A.cam.shake, 0.05);
    if (A.input) A.input.rumble(0.6, 0.9, 160);
    A.slowMo = Math.max(A.slowMo || 0, 0.35);
    if (A.rings) A.rings.spawn(this._p.set(at.x, at.y, at.z), this._up, 1.3);
    if (A.post) A.post.pulse('memory', 0.4);
    if (this.parries === 1 && A.hud) A.hud.toast('Cut', '<i>You met the column at its head as it came, and cut it clean through, and the stub of it stuck fast in the die.</i><br><small>When the crank stops dead and the die glints, strike as the clay comes: then it chokes, and it is open.</small>', 8);
    if (A && A.keeps) A.keeps.ring();
  }

  /** Slip on his feet: slowed a while (a dodge shakes it off). */
  clog(seconds, k) { const c = this.controller; if (c && typeof c.clog === 'function') c.clog(seconds, k); }

  /** He came apart, or rested: nothing of the last push left on him, nothing on his feet. */
  clear() { this.kb.set(0, 0, 0); const c = this.controller; if (c) c.slowT = 0; }
}
