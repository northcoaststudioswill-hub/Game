// Per-player HUD, anchored to that player's viewport (works in shared view, split view and single player).
import { icon } from './icons.js';
import { EQUIPMENT, ITEMS } from '../data/items.js';
import { fmtMoney, fmtTime } from '../core/util.js';

const BTN = { act: 'X', jump: 'A', tool: 'Y', back: 'B', menu: '☰' };
export class HUD {
  constructor(root, player) {
    this.p = player;
    this.el = document.createElement('div'); this.el.className = 'hud slot' + player.slot; root.appendChild(this.el);
    this.el.innerHTML = `
      <div class="hud-badge" style="--pc:${player.def.color}"><span class="hud-name">${player.name}</span><span class="hud-hearts"></span></div>
      <div class="hud-equip"></div>
      <div class="hud-clock"><span class="hud-time"></span><span class="hud-funds"></span></div>
      <div class="hud-obj"></div>
      <div class="hud-toasts"></div>
      <div class="hud-prompt"></div>
      <div class="hud-banner"></div>`;
    this.q = (s) => this.el.querySelector(s);
    this.cache = {};
  }
  set(key, sel, html) { if (this.cache[key] !== html) { this.cache[key] = html; this.q(sel).innerHTML = html; } }
  layout(rect, sharedSide, H) {
    const s = this.el.style;
    if (sharedSide !== undefined) { s.left = '0px'; s.top = '0px'; s.width = '100%'; s.height = '100%'; this.el.classList.toggle('shared-right', sharedSide === 1); this.el.classList.add('shared'); }
    else { s.left = rect.x + 'px'; s.top = (H - rect.y - rect.h) + 'px'; s.width = rect.w + 'px'; s.height = rect.h + 'px'; this.el.classList.remove('shared', 'shared-right'); }
    this.el.classList.toggle('narrow', rect.w < 560);
  }
  update(game) {
    const p = this.p, st = game.state;
    const h = p.rec.health;
    this.set('hearts', '.hud-hearts', Array.from({ length: p.rec.maxHealth }, (_, i) => `<i class="heart ${i < h ? 'on' : ''}"></i>`).join(''));
    const eq = p.equipped();
    this.set('equip', '.hud-equip', eq ? `${icon(EQUIPMENT[eq].icon, 38)}<span>${EQUIPMENT[eq].name}<small>Y use · LB/RB swap</small></span>` : '');
    this.set('time', '.hud-time', `Day ${st.day} · ${fmtTime(st.hour)}`);
    this.set('funds', '.hud-funds', fmtMoney(st.funds));
    const pr = p.prompt;
    let prompt = '';
    if (p.mode === 'vehicle') prompt = `<b>X</b> Exit` + (p.vehicle.seat === 0 ? ` · <b>RT</b> Gas · <b>LT</b> Brake` : '');
    else if (p.carry) prompt = pr && pr.it.acceptsCarry ? `<b>X</b> ${pr.label}` : `<b>X</b> Put down ${ITEMS[p.carry.item] ? ITEMS[p.carry.item].name : 'cargo'}`;
    else if (pr) prompt = `<b>X</b> ${pr.label}`;
    else if (p.mode === 'ko') prompt = 'Resting…';
    this.set('prompt', '.hud-prompt', prompt);
    this.q('.hud-prompt').classList.toggle('on', !!prompt && !p.menuOpen && !p.dialog);
    this.set('obj', '.hud-obj', game.objectiveFor(p) || '');
  }
  toast(text, kind = '') {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = text;
    const box = this.q('.hud-toasts'); box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), kind === 'big' ? 4200 : 2800); setTimeout(() => t.remove(), kind === 'big' ? 4800 : 3400);
  }
  banner(title, sub) {
    const b = this.q('.hud-banner'); b.innerHTML = `<h2>${title}</h2><p>${sub || ''}</p>`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  }
  destroy() { this.el.remove(); }
}
