// Title screen: a slow flyover of the valley, controller/keyboard/touch joining, continue or new game.
// Player 1 joins with A / Space / Enter / tap. Player 2 joins with A on a second controller (or N on the keyboard's right half).
import { canPrompt, promptInstall, installSteps, SAVE_TIP } from './install.js';
import * as THREE from 'three';
import { PLAYABLE } from '../data/characters.js';
import { save, SLOTS } from '../core/state.js';
import { fmtMoney } from '../core/util.js';
import { logo, favicon } from './brand.js';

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
    this.hasSave = save.any(); this.page = 'main'; favicon();
    this.render();
    setTimeout(() => window.WB_BOOT_DONE && window.WB_BOOT_DONE(), 400);
  }
  get items() {
    if (this.page === 'slots') {
      const rows = [];
      for (let i = 0; i < SLOTS; i++) {
        const m = save.meta(i);
        if (!m) rows.push([`new:${i}`, `Slot ${i + 1} · <i>empty – start a new game</i>`]);
        else {
          const ago = m.at ? this.ago(m.at) : '';
          rows.push([`load:${i}`, `Slot ${i + 1} · Day ${m.day} · ${fmtMoney(m.funds)} · Chapter ${m.chapter}${ago ? ` · <i>${ago}</i>` : ''}`]);
          rows.push([`erase:${i}`, this.armed === i ? `<b class="warn">Press again to erase slot ${i + 1}</b>` : `<small>Erase slot ${i + 1}</small>`]);
        }
      }
      rows.push(['back', '‹ Back']);
      return rows;
    }
    if (this.page === 'extras') return [['install', '📲 Install on this phone or computer'], ['gallery', 'Asset gallery'], ['anim', 'Animation inspector'], ['back', '‹ Back']];
    if (this.page === 'install') return [['back', '‹ Back']];
    const cont = this.hasSave && save.exists(save.slot) ? [['continue', `Continue · slot ${save.slot + 1}`]] : [];
    return [...cont, ['slots', this.hasSave ? 'Load or new game' : 'New game'], ['extras', 'Extras']];
  }
  ago(t) { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; }
  join(src) {
    if (this.joined.length >= 2 || this.joined.includes(src)) return;
    if (src === 'touch' && this.joined.length) return;
    this.joined.push(src); this.game.audio.init(); this.game.audio.sfx('chime'); this.render();
  }
  choose(a) {
    const g = this.game;
    if (a === 'gallery') { location.hash = 'gallery'; location.reload(); return; }
    if (a === 'anim') { location.hash = 'anim'; location.reload(); return; }
    if (a === 'install') { if (canPrompt()) { promptInstall(); return; } this.page = 'install'; this.sel = 0; this.render(); return; }
    if (a === 'slots' && !this.hasSave) a = 'new:' + save.slot;
    if (a === 'extras') { this.page = 'extras'; this.sel = 0; this.render(); return; }
    if (a === 'slots') { this.page = 'slots'; this.sel = 0; this.render(); return; }
    if (a === 'back') { this.page = 'main'; this.sel = 0; this.armed = undefined; this.render(); return; }
    if (a.startsWith('erase:')) { const n = +a.slice(6); if (this.armed !== n) { this.armed = n; this.render(); return; } save.clear(n); this.armed = undefined; this.hasSave = save.any(); this.sel = 0; this.render(); return; }
    if (a.startsWith('load:')) { save.use(+a.slice(5)); a = 'continue'; }
    else if (a.startsWith('new:')) { save.use(+a.slice(4)); a = 'new'; }
    if (a === 'continue') { const s = save.read(); if (s) g.state = s; }
    if (!this.joined.length) this.joined.push(g.mobile ? 'touch' : 'kb1'); // a game always has someone in it
    this.joined.forEach((src, i) => g.addPlayer(i, src));
    this.el.remove();
    if (g.touch) g.touch.wrap.classList.add('on');
    if (a === 'continue') g.continueGame(); else g.newGame();
  }
  /** During play: a second controller (or kb2) pressing Start/A joins as player 2. */
  /** In game: Player 2 joins with Start on a free controller (or A on a second controller, or N on the keyboard).
   *  Playing solo, P1 hot-swaps between keyboard/mouse and a controller just by using it – no accidental split screen. */
  lateJoin() {
    const g = this.game, inp = g.input, list = g.players.filter(Boolean);
    if (list.length >= 2) return;
    const p1 = list[0]; if (!p1) return;
    const used = (s) => s && (Object.values(s.pressed).some(Boolean) || Math.hypot(s.mx, s.my) > 0.5 || Math.hypot(s.lx, s.ly) > 0.6);
    for (const [id, s] of Object.entries(inp.sources)) {
      if (id === p1.source || id === 'touch') continue;
      const pad = id.startsWith('pad');
      // join as Player 2
      if ((pad && s.pressed.menu) || (pad && s.pressed.jump && p1.source.startsWith('pad') && !p1.lostController) || (id === 'kb2' && s.pressed.jump)) {
        const p = g.addPlayer(1, id);
        const x = p1.pos.x + 1.5, z = p1.pos.z + 1.5; p.teleport(x, g.groundAt(x, z, p1.pos.y + 2, p1.loc), z, p1.loc, p1.yaw);
        g.toast(null, `${p.def.name} joined! (${SRC_NAME(id)}) · Leave from Settings`, 'big'); g.audio.sfx('chime');
        return;
      }
      // solo hot-swap: keyboard/mouse <-> controller
      if (id === 'kb2' || (!pad && !inp.kbUsedSince(this.swapT || 0))) continue;
      if (pad ? used(s) : used(s) || inp.mouseMoved) {
        if (!pad && p1.source === 'touch') continue;
        // Player 1 is already on a working controller: a bump on another pad (say, the one Player 2 just put down) must not steal their character
        if (pad && p1.source.startsWith('pad') && !p1.lostController) { const now = performance.now(); if (now - (this.padHintT || -1e9) > 20000) { this.padHintT = now; g.toast(p1, 'Another controller · press Start on it to join as Player 2'); } continue; }
        p1.source = id; p1.lostController = false; this.swapT = performance.now();
        g.toast(p1, pad ? 'Using controller · Start lets Player 2 join' : 'Using keyboard & mouse · click the view to steer the camera with the mouse');
        if (pad) inp.releasePointer(); else inp.mouseMoved = false;
        return;
      }
    }
    inp.mouseMoved = false;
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
      if (s.pressed.back && this.page !== 'main') this.choose('back');
      else if ((s.pressed.back || (this.joined[1] && inp.state(this.joined[1]).pressed.back)) && this.joined.length > 1) { this.joined.pop(); g.audio.sfx('tick'); this.render(); } // either player's B lets player 2 step back out
      this.ready = true;
    }
  }
  render() {
    const j = this.joined, items = this.items;
    const slot = (i) => {
      const def = PLAYABLE[i], src = j[i];
      return `<div class="tslot ${src ? 'on' : ''}" style="--pc:${def.color}"><em class="tav">${def.name[0]}</em><div><small class="tp">Player ${i + 1}</small><b>${def.name}</b><span>${src ? '✓ ' + SRC_NAME(src) : i === 0 ? 'Press A · Space · tap' : 'Press A on a 2nd controller · or N'}</span></div></div>`;
    };
    const head = this.page === 'slots' ? 'Save slots' : this.page === 'extras' ? 'Extras' : this.page === 'install' ? 'Install Wildborough' : '';
    const note = this.page === 'install' ? `<p class="tnote">${installSteps()}<br><br>${SAVE_TIP}</p>` : '';
    this.logo = this.logo || logo();
    this.el.innerHTML = `${this.logo}
      <div class="tslots">${slot(0)}${slot(1)}</div>
      <div class="tmenu ${j.length ? 'on' : ''}">${head ? `<h3>${head}</h3>` : ''}${note}${items.map(([id, name], i) => `<button data-a="${id}" class="${i === this.sel ? 'sel' : ''} ${id.startsWith('erase') ? 'erase' : ''} ${id === 'back' ? 'back' : ''}">${name}</button>`).join('')}</div>
      <div class="thint">${j.length ? 'Stick or arrows to choose · A / Space to confirm · Player 2 can join any time with Start' : 'A cosy co-op adventure for one or two · controller recommended · keyboard, mouse and touch work too'}</div>`;
    clearTimeout(this.introT); this.introT = setTimeout(() => this.el.classList.add('shown'), 1200);
  }
}
