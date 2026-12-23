// A place to rest in the Low Country: what he does there and what it does for him, the same in every place. What
// stands there, how it looks lit and unlit, and what it sounds like are the place's own (its onLit / fx).
//
//   new Rest(low, { id, at: {x, y, z} (what his hand goes to), respawn: {x, y, z, yaw}, prompt, again, flag,
//                   first: [title, text], rested: [title, text], woke: [title, text], sound(S, at, first), mend })
//   rest.lit        true once he has rested here (saved); rest.glow 0..1 eases up to it, for the place's light
//   rest.onRest     list of fn({ reason: 'rest' | 'collapse', first }): foes set themselves back on it
//   rest.canRest    null, or fn() -> false while something near is still awake
//   rest.draw(game) he is drawn again here

import * as THREE from 'three';
import { REGION } from '../character/anatomy.js';

const UP = new THREE.Vector3(0, 1, 0);
export class Rest {
  constructor(low, o) {
    this.low = low; this.o = o; this.id = o.id; this.key = 'unwritten.low.rest.' + o.id;
    this.at = new THREE.Vector3(o.at.x, o.at.y, o.at.z); this.respawn = o.respawn;
    let s = {}; try { s = JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (e) { /* none saved */ }
    this.lit = !!s.lit; this.n = s.n || 0; this.glow = this.lit ? 1 : 0; this.onRest = []; this.canRest = null;
    this.game = null; this._kneel = false; this._mendT = 0; low.rests.push(this);
  }
  register(I, game) {
    this.game = game; const o = this.o;
    this.item = I.add({ id: 'low-rest-' + o.id, position: this.at, radius: o.radius || 1.9, prompt: this.lit ? o.again : o.prompt, onInteract: () => {
      if (this.canRest && this.canRest() === false) { game.hud.toast('Not now', 'Something near is still awake.', 3); return; }
      game.controller.startInteract(this.at, 1.3, () => this.rest());
    } });
  }
  rest() {
    const g = this.game, first = !this.lit, o = this.o; this.lit = true; this.n++; this.low.lastRest = this.id; this.low.save();
    try { localStorage.setItem(this.key, JSON.stringify({ lit: 1, n: this.n })); } catch (e) { /* storage unavailable */ }
    this.item.prompt = o.again; this._kneel = true;
    g.player.heal(g.player.health.max - g.player.health.current); if (first && o.flag) g.player.setFlag(o.flag);
    g.character.surge(REGION.TORSO, 0.6, 2.4); g.character.surge(REGION.ARM_R, 0.5, 1.4); if (g.post) g.post.pulse('song', first ? 0.5 : 0.3);
    if (g.rings) g.rings.spawn(this.at.clone().setY(this.respawn.y + 0.03), UP, 1.3);
    if (o.sound && g.sound && g.sound.ready) o.sound(g.sound, this.at, first);
    if (first) g.journalNew = true;
    const t = first ? o.first : o.rested; if (t) g.hud.toast(t[0], t[1], first ? 9 : 3);
    this._emit('rest', first);
  }
  draw(g = this.game) {
    const R = this.respawn; g.teleportTo(R.x, R.z, R.yaw); g.player.heal(g.player.health.max - g.player.health.current);
    if (g.post) g.post.pulse('memory', 1); const t = this.o.woke; g.hud.toast(t[0], `<i>${t[1]}</i>`, 6); this._emit('collapse', false); return true;
  }
  _emit(reason, first) { for (const f of this.onRest) { try { f({ reason, first }); } catch (e) { console.error(e); } } }
  /** Every frame while its place is near. */
  update(dt, ctx) {
    if (this.lit && this.glow < 1) this.glow = Math.min(1, this.glow + dt * 0.22);
    const g = this.game, c = ctx.c; if (!g || !c) return;
    if (this._kneel && c.state !== 'interact') { this._kneel = false; const E = g.encounters; if (c.state === 'ground' && E && E.perform) E.perform('kneel', 6.5); }
    const P = g.player.health;
    if (this.lit && Math.hypot(ctx.pos.x - this.at.x, ctx.pos.z - this.at.z) < (this.o.mend || 3.5) && Math.abs(ctx.pos.y - this.respawn.y) < 1.6) { this._mendT += dt; if (this._mendT > 2 && P.current > 0 && P.current < P.max) g.player.heal(Math.min(P.max - P.current, dt * 2)); } else this._mendT = 0;
  }
}
