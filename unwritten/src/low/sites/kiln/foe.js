// Where the kiln meets the game's combat: the Descent's FoeLink (descent/life/foe.js), reused as the pug-mill's is,
// with the Stoker's own parry (its fork, met as it falls), the kiln's heat, and the two dampers, which are struck like
// anything else that can be struck but are nobody's foe.

import * as THREE from 'three';
import { FoeLink } from '../../../descent/life/foe.js';
import { STOKER as K } from './stokerConfig.js';

export class KilnLink extends FoeLink {
  constructor(foe = null) { super(foe); this.proxy.name = 'low-stoker'; }

  parried(at, toldAt = -Infinity) {
    const c = this.controller; if (!c) return false;
    if (c.state !== 'attack' || !this.blowFresh || this.blowAt < toldAt - 0.05 || c.stateTime > K.parryS) return false;
    const dx = at.x - c.pos.x, dz = at.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    return d < 0.6 || (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / d > 0.2;
  }
  /** Something reaches him from `at`: 'dodged', 'perfect', 'parried' or 'hit'. parryAt null: it cannot be turned. */
  hurt(at, amount, push = 6, parryAt = null, toldAt = -Infinity, name = 'kiln') {
    const A = this.game, c = this.controller; if (!A || !c) return 'dodged';
    if (c.invulnerable) {
      if (A.sound && A.sound.whoosh) A.sound.whoosh(c.pos, 0.5);
      if (c.state === 'dodge' && c.stateT < 0.42 && !(this._perfectCd > 0)) {
        this._perfectCd = 0.8; c.riposteT = 1.1; this.perfects++;
        A.slowMo = Math.max(A.slowMo || 0, 0.55); if (A.input) A.input.rumble(0.15, 0.6, 90);
        if (A.character) A.character.flash = Math.max(A.character.flash, 0.5);
        if (A.post) A.post.pulse('memory', 0.3);
        return 'perfect';
      }
      return 'dodged';
    }
    if (parryAt && this.parried(parryAt, toldAt)) { this.parryFeel(at); return 'parried'; }
    if (A.player) A.player.damage(amount, name);
    if (A.drafts) { A.drafts.sinceHurt = 0; A.drafts.sinceBlow = 0; }
    c.posing = false; const hard = amount >= 16;
    if (c.hurt) c.hurt(hard);
    const dx = c.pos.x - at.x, dz = c.pos.z - at.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * push, 0, dz / d * push);
    if (A.sound && A.sound.land) A.sound.land(c.pos, 13, 'stone');
    if (A.cam) { A.cam.shake = Math.max(A.cam.shake, hard ? 0.11 : 0.07); if (A.cam.kick) A.cam.kick(dx / d * (hard ? 0.14 : 0.08), 0.03, dz / d * (hard ? 0.14 : 0.08), hard ? 1.5 : 0); }
    A.hitStop = Math.max(A.hitStop || 0, hard ? 0.09 : 0.05); if (A.input) A.input.rumble(1, 0.5, hard ? 260 : 180);
    if (A.character) A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('stone', 0.6);
    return 'hit';
  }
  /** Coals underfoot, or standing too near the hearth: it stings, and does not throw him. */
  burn(amount) {
    const A = this.game, c = this.controller; if (!A || !c || c.invulnerable) return;
    A.player.damage(amount, 'kiln'); if (A.drafts) A.drafts.sinceHurt = 0;
    if (A.character) A.character.flash = Math.max(A.character.flash, 0.45); if (A.input) A.input.rumble(0.4, 0.3, 90);
  }
  parryFeel(at) {
    const A = this.game; this.parries++; if (!A) return;
    if (A.sound && A.sound.clack) A.sound.clack(at, 1);
    A.hitStop = Math.max(A.hitStop || 0, 0.12); A.cam.shake = Math.max(A.cam.shake, 0.05); if (A.input) A.input.rumble(0.6, 0.9, 160);
    A.slowMo = Math.max(A.slowMo || 0, 0.35); if (A.rings) A.rings.spawn(this._p.set(at.x, at.y, at.z), this._up, 1.3); if (A.post) A.post.pulse('memory', 0.4);
    if (A && A.keeps) A.keeps.ring();
  }
  clear() { this.kb.set(0, 0, 0); }
}

/** Something of the kiln's that a blow does something to: at (x, y, z), within r; hit(ray) -> true when it took it. */
export function strikeable(name, x, y, z, r, hit) {
  return { name, group: new THREE.Group(), attention: { enabled: false }, x, z, y0: y - r, top: y + r, state: 'standing', mode: null, on: true,
    strike(p, dx, dz, power, ray) { if (!this.on) return false; if (!ray && (Math.hypot(p.x - x, p.z - z) > r + 0.35 || Math.abs(p.y - y) > r + 0.7)) return false; return hit(ray); }, update() {} };
}
