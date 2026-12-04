// Title screen: a slow flyover of the valley, controller/keyboard/touch joining, continue or new game.
// Player 1 joins with A / Space / Enter / tap. Player 2 joins with A on a second controller (or N on the keyboard's right half).
import * as THREE from 'three';
import { PLAYABLE } from '../data/characters.js';
import { save } from '../core/state.js';

const SRC_NAME = (s) => (s.startsWith('pad') ? `Controller ${+s.slice(3) + 1}` : s === 'kb1' ? 'Keyboard (left)' : s === 'kb2' ? 'Keyboard (right)' : 'Touch');
export class Title {
  constructor(game) {
    this.game = game; this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 900); this.t = 0; this.hour = 17.2;
    this.joined = []; this.sel = 0; this.navT = 0;
    const el = this.el = document.createElement('div'); el.className = 'title interactive'; game.ui.appendChild(el);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (!this.joined.length) this.join(game.mobile ? 'touch' : 'kb1');
      this.choose(b.dataset.a);
    });
    this.hasSave = save.exists();
    this.render();
  }
  get items() { return [...(this.hasSave ? [['continue', 'Continue']] : []), ['new', this.hasSave ? (this.armedNew ? 'New game – press again to overwrite save' : 'New game') : 'Begin'], ['gallery', 'Asset gallery'], ['anim', 'Animation inspector']]; }
  join(src) {
    if (this.joined.length >= 2 || this.joined.includes(src)) return;
    if (src === 'touch' && this.joined.length) return;
    this.joined.push(src); this.game.audio.init(); this.game.audio.sfx('chime'); this.render();
  }
  choose(a) {
    const g = this.game;
    if (a === 'gallery') { location.hash = 'gallery'; location.reload(); return; }
    if (a === 'anim') { location.hash = 'anim'; location.reload(); return; }
    if (a === 'new' && this.hasSave && !this.armedNew) { this.armedNew = true; this.render(); return; }
    if (a === 'continue') { const s = save.read(); if (s) g.state = s; }
    this.joined.forEach((src, i) => g.addPlayer(i, src));
    this.el.remove();
    if (g.touch) g.touch.wrap.classList.add('on');
    if (a === 'continue') g.continueGame(); else g.newGame();
  }
  /** During play: a second controller (or kb2) pressing Start/A joins as player 2. */
  lateJoin() {
    const g = this.game;
    if (g.players.filter(Boolean).length >= 2) return;
    const assigned = new Set(g.players.filter(Boolean).map((p) => p.source)); assigned.add('touch');
    for (const [id, s] of Object.entries(g.input.sources)) {
      if (assigned.has(id)) continue;
      if (s.pressed.menu || (id.startsWith('pad') && s.pressed.jump) || (id === 'kb2' && s.pressed.jump)) {
        const p = g.addPlayer(1, id); const p1 = g.players[0];
        if (p1) { const x = p1.pos.x + 1.5, z = p1.pos.z + 1.5; p.teleport(x, g.groundAt(x, z, p1.pos.y + 2, p1.loc), z, p1.loc, p1.yaw); }
        g.toast(null, `${p.def.name} joined! (${SRC_NAME(id)})`, 'big'); g.audio.sfx('chime');
        return;
      }
    }
  }
  update(dt) {
    const g = this.game, inp = g.input;
    this.t += dt;
    // camera flyover
    const a = this.t * 0.04 + 1.2, r = 70;
    this.cam.position.set(Math.cos(a) * r + 10, 34 + Math.sin(this.t * 0.1) * 4, Math.sin(a) * r + 10);
    this.cam.lookAt(6, 6, 10);
    this.hour = 17.2 + Math.sin(this.t * 0.02) * 0.6;
    // joining
    const src = inp.joinPress(new Set(this.joined));
    if (src && !(this.joined.length && src === this.joined[0])) {
      if (!this.joined.length) this.join(src);
      else if (src !== 'touch') this.join(src);
    }
    // player 1 drives the menu
    const lead = this.joined[0];
    if (lead) {
      const s = inp.state(lead), items = this.items;
      this.navT -= dt;
      let d = 0; if (s.pressed.up) d = -1; else if (s.pressed.down) d = 1; else if (Math.abs(s.my) > 0.6 && this.navT < 0) d = s.my > 0 ? -1 : 1;
      if (d) { this.navT = 0.25; this.sel = (this.sel + d + items.length) % items.length; g.audio.sfx('tick'); this.render(); }
      if (Math.abs(s.my) < 0.3) this.navT = 0;
      if ((s.pressed.act || s.pressed.jump || s.pressed.menu) && this.ready) this.choose(items[this.sel][0]);
      if (s.pressed.back && this.joined.length > 1) { this.joined.pop(); this.render(); }
      this.ready = true;
    }
  }
  render() {
    const j = this.joined, items = this.items;
    const slot = (i) => {
      const def = PLAYABLE[i], src = j[i];
      return `<div class="tslot ${src ? 'on' : ''}" style="--pc:${def.color}"><b>${def.name}</b><span>${src ? SRC_NAME(src) : i === 0 ? 'Press A / Space / tap' : 'Player 2: press A on a second controller<br>or N (right-hand keys)'}</span><small>${def.tagline || ''}</small></div>`;
    };
    this.el.innerHTML = `<div class="tlogo"><h1>WILDBOROUGH</h1><p>Two lives. One waking valley.</p></div>
      <div class="tslots">${slot(0)}${slot(1)}</div>
      <div class="tmenu ${j.length ? 'on' : ''}">${items.map(([id, name], i) => `<button data-a="${id}" class="${i === this.sel ? 'sel' : ''}">${name}</button>`).join('')}</div>
      <div class="thint">${j.length ? 'Choose with the stick or arrows · A to start · Player 2 can also join later by pressing Start' : 'A cooperative adventure for one or two players · Xbox controllers, keyboard or touch'}</div>`;
  }
}
