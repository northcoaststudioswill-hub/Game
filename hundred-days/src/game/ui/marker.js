/**
 * Her own mark: a bit of red thread, tied to the map (or put down where she stands, from the quick-pick wheel). It guides
 * her like the day's goal does, and the thread is gone once she has got there.
 *   at      null, or { pos, label, who }      set(pos, label, who)   here()   clear()
 */
import * as THREE from 'three';
import { iconSprite } from './icons.js';

export class Marker {
  constructor(game) { this.G = game; this.at = null; this.sprite = iconSprite('mark', 0.95); this.sprite.visible = false; game.scene.add(this.sprite); this.v = new THREE.Vector3(); }
  set(pos, label = 'Your mark', who = null) { this.at = { pos: new THREE.Vector3(pos.x, pos.y || 0, pos.z), label, who }; this.left = this._far() > 5; this.G.sound?.ui?.('select'); }
  /** Down where she is standing, or up again. */
  here() { if (this.at) { this.clear(); this.G.toast('You take the thread back up.'); return; } const p = this.G.player.pos; this.set(p, 'Your mark'); this.left = false; this.G.toast('You tie a bit of red thread here. It’s on the map.'); }
  clear() { this.at = null; this.sprite.visible = false; }
  /** Where it is now: a person walks about. */
  get where() { const A = this.at; if (!A) return null; const c = A.who; if (!c) return A.pos; return c.stopped || c.state === 'inside' ? this.G.campaign.whereabouts(c) : c.pos; }
  _far() { const p = this.where; return p ? (this.G.gap ? this.G.gap(this.G.player.pos, p) : p.distanceTo(this.G.player.pos)) : 0; }
  update(playing) {
    if (!this.at) return; const p = this.where, d = this._far(), G = this.G; if (d > 5) this.left = true; else if (d < 2.2 && this.left && playing) { this.clear(); G.sound?.ui?.('note'); return; }
    const at = G.lead?.(p) || p; this.v.copy(at); this.sprite.position.set(at.x, (at.y > 0.5 ? at.y : G.world.floor(at.x, at.z)) + (this.at.who ? 2.6 : 2.15), at.z); this.sprite.visible = d > 2.6; this.sprite.userData.dim = 0.95;
    if (playing && d > 5) G.arrows.put('mark', 'mark', this.sprite.position, this.at.who ? this.at.who.name.split(' ')[0] : 'Your mark');
  }
  save() { const A = this.at; return A && !A.who ? { x: A.pos.x, z: A.pos.z, l: A.label } : null; }
}
