// Per-player HUD, anchored to that player's viewport (works in shared view, split view and single player).
import * as THREE from 'three';
import { icon } from './icons.js';
import { WEATHER } from '../sim/weather.js';
const _v = new THREE.Vector3();
import { EQUIPMENT, ITEMS } from '../data/items.js';
import { fmtMoney, fmtTime } from '../core/util.js';
import { fmt } from './glyphs.js';
import { dateText } from '../sim/calendar.js';

export class HUD {
  constructor(root, player) {
    this.p = player;
    this.el = document.createElement('div'); this.el.className = 'hud slot' + player.slot; root.appendChild(this.el);
    this.el.innerHTML = `
      <div class="hud-badge" style="--pc:${player.def.color}"><span class="hud-name">${player.name}</span><span class="hud-hearts"></span><span class="hud-buffs"></span></div>
      <div class="hud-equip"></div>
      <div class="hud-clock"><span class="hud-time"></span><span class="hud-funds"></span></div>
      <div class="hud-obj"></div>
      <div class="hud-diner"></div>
      <div class="hud-coach"></div>
      <div class="hud-caption"></div>
      <div class="hud-toasts"></div>
      <div class="hud-prompt"></div>
      <div class="hud-banner"></div>
      <div class="hud-way"><i></i><span></span></div>
      <div class="hud-compass"><div class="cmp"></div></div>
      <div class="hud-photo"><i class="pf-grid"></i><div class="pf-hint"></div></div>`;
    // look-ups are remembered (the HUD's boxes stay put); a box that was replaced is found again
    this._qc = {}; this.q = (s) => { const c = this._qc[s]; return c && c.isConnected ? c : (this._qc[s] = this.el.querySelector(s)); };
    this.cache = {};
  }
  set(key, sel, html) { if (this.cache[key] !== html) { this.cache[key] = html; this.q(sel).innerHTML = html; } }
  layout(rect, sharedSide, H) {
    const s = this.el.style;
    if (sharedSide !== undefined) { s.left = '0px'; s.top = '0px'; s.width = '100%'; s.height = '100%'; this.el.classList.toggle('shared-right', sharedSide === 1); this.el.classList.add('shared'); }
    else { s.left = rect.x + 'px'; s.top = (H - rect.y - rect.h) + 'px'; s.width = rect.w + 'px'; s.height = rect.h + 'px'; this.el.classList.remove('shared', 'shared-right'); }
    this.el.classList.toggle('narrow', rect.w < 560); this.el.classList.toggle('tall', rect.h > 560);
  }
  update(game) {
    // the text parts are rebuilt every other frame (staggered per player): building them each frame was string churn on phones
    this._uf = ((this._uf === undefined ? this.p.slot : this._uf) + 1) % 2; if (this._uf) return;
    const p = this.p, st = game.state;
    const h = p.rec.health;
    this.set('hearts', '.hud-hearts', Array.from({ length: p.rec.maxHealth }, (_, i) => `<i class="heart ${i < h ? 'on' : ''}"></i>`).join(''));
    const dh = (game.racing && game.racing.hud(p)) || (game.diner && game.diner.hud(p)) || (game.park && game.park.hud(p)) || (game.parties && game.parties.hud(p)) || ''; this.set('diner', '.hud-diner', dh); this.q('.hud-diner').style.display = dh ? '' : 'none'; { const o = game.huds[0], low = p.viewShared && p.slot === 1 && dh && o && o.cardOn; this.cardOn = !!dh; this.q('.hud-diner').style.marginTop = low ? '78px' : ''; } // sharing a screen: yours goes under theirs
    this.set('buffs', '.hud-buffs', game.kitchen ? game.kitchen.buffIcons(p) : '');
    const eq = p.equipped();
    this.set('equip', '.hud-equip', eq ? `${icon(EQUIPMENT[eq].icon, 38)}<span>${EQUIPMENT[eq].name}<small>${fmt(p.source, '[tool] use · [swap] swap')}</small></span>` : '');
    const wk = game.weather ? game.weather.kindNow() : 'clear';
    this.set('time', '.hud-time', `${wk !== 'clear' ? `<i class="wx" title="${WEATHER[wk].name}">${WEATHER[wk].icon}</i> ` : ''}${game.calendar && game.calendar.birthdayOn(st.day).length ? '🎂 ' : ''}${game.seasons ? game.seasons.info.icon + ' ' : ''}${dateText(st.day)} · ${fmtTime(st.hour)}`);
    this.set('funds', '.hud-funds', fmtMoney(st.funds));
    const pr = p.prompt;
    let prompt = '';
    if (p.build && game.builder) prompt = game.builder.hint(p);
    else if (p.mode === 'vehicle' && p.racing && game.racing.race && game.racing.race.t > 2) prompt = ''; // eyes on the road
    else if (p.mode === 'vehicle') prompt = p.source === 'touch' ? `[act] Exit${p.vehicle.seat === 0 ? ' · [tool] Horn' : ''}` : `[act] Exit` + (p.vehicle.seat === 0 ? ` · [rt] Gas · [lt] Brake · [tool] Horn` : '') + (p.vehicle.veh.isMount ? '' : ` · [up] Radio`);
    else if (p.carry) prompt = pr && pr.it.acceptsCarry ? `[act] ${pr.label}` : `[act] Put down ${ITEMS[p.carry.item] ? ITEMS[p.carry.item].name : 'cargo'}`;
    else if (p.fishHint) prompt = p.fishHint;
    else if (p.fishing) prompt = '[tool] Reel in · move to stop';
    else if (pr) prompt = `[act] ${pr.label}`;
    else if (p.mode === 'ko') prompt = 'Resting…';
    this.set('prompt', '.hud-prompt', fmt(p.source, prompt));
    this.q('.hud-prompt').classList.toggle('on', !!prompt && !p.menuOpen && !p.dialog);
    this.q('.hud-prompt').classList.toggle('build', !!p.build);
    if (p.photo) this.set('photo', '.pf-hint', fmt(p.source, `📷 [jump] take photo${game.photo.album.length ? ' · [view] save last' : ''} · [move] move · [look] orbit · [up][down] raise · [lb][rb] zoom${game.players.filter(Boolean).length === 1 ? ' · [left][right] time of day' : ''} · [act] pose · [tool] ${p.photo.hidden ? 'show' : 'hide'} yourself · [back] done`));
    this.set('obj', '.hud-obj', fmt(p.source, game.objectiveFor(p) || ''));
    const mv = p.mode === 'vehicle' || (p.speed || 0) > 2.5; const now = performance.now(); if (!mv) this.moveAt = 0; else if (!this.moveAt) this.moveAt = now; this.el.classList.toggle('moving', !!this.moveAt && now - this.moveAt > 900); this.el.classList.toggle('in-vehicle', p.mode === 'vehicle');
    const pt = game.playtest, coach = pt && pt.coachOn(p) && !p.menuOpen && !p.dialog && p.mode !== 'ko' && p.mode !== 'vehicle', tut = !coach && !p.menuOpen && !p.dialog && p.mode !== 'ko' && p.mode !== 'vehicle' && !p.build && !p.photo && game.tutorial && game.tutorial.card(p);
    this.set('coach', '.hud-coach', coach ? `<h4>Controls</h4>${pt.coachRows(p).map(([name, tok, done]) => `<div class="${done ? 'ok' : ''}"><span>${done ? '<b class="gl gl-done">✓</b>' : fmt(p.source, tok)}</span><i>${name}</i></div>`).join('')}` : tut ? `<h4>${tut.title}</h4><b class="tut-head">${tut.head}</b><p class="tut-text">${fmt(p.source, tut.text)}</p>` : '');
  }
  /** Objective waypoint: projects the target into this player's view, clamps to the edge with an arrow when off-screen. */
  waypoint(game, view) {
    const p = this.p, el = this.q('.hud-way');
    const cmpOn = p.loc === 'world' && !p.menuOpen && !p.photo && game.nav && game.state.settings.compass !== false;
    this.q('.hud-compass').classList.toggle('on', !!cmpOn);
    if (cmpOn) { view.cam.getWorldDirection(_v); this.set('cmp', '.cmp', game.nav.compass(p, Math.atan2(_v.x, -_v.z))); }
    let t = !p.menuOpen && !p.dialog && game.state.settings.waypoints !== false ? game.targetFor(p) : null;
    if (t && (t[3] || 'world') !== p.loc) t = null; // interior targets carry their location
    const d = t ? Math.hypot(t[0] - p.pos.x, t[1] - p.pos.z) : 0;
    const shareOther = t && view.players && p.slot === 1 && (() => { const o = view.players[0], t0 = o && game.targetFor(o); return t0 && t0[0] === t[0] && t0[1] === t[1]; })();
    if (!t || d < (t[3] ? 1.5 : 6) || shareOther) { el.classList.remove('on'); return; }
    const v = _v.set(t[0], t[2] !== undefined ? t[2] : game.world.height(t[0], t[1]) + 3, t[1]);
    v.project(view.cam);
    const behind = v.z > 1, w = view.w, h = view.h, m = 34;
    let x = (v.x * 0.5 + 0.5) * w, y = (1 - (v.y * 0.5 + 0.5)) * h;
    if (behind) { x = w - x; y = h - 120; }
    const cx = Math.min(w - m, Math.max(m, x)), cy = Math.min(h - 120, Math.max(150, y));
    const off = behind || cx !== x || cy !== y;
    if (t[3] && !behind && x > 0 && x < w && y > 0 && y < h) { el.classList.remove('on'); return; } // indoors the glowing thing itself is the marker
    el.style.transform = `translate(${cx.toFixed(0)}px, ${cy.toFixed(0)}px)`;
    el.classList.add('on'); el.classList.toggle('edge', off);
    if (off) el.querySelector('i').style.transform = `rotate(${Math.atan2(cy - h / 2, cx - w / 2) + Math.PI / 4}rad)`;
    this.set('way', '.hud-way span', d > 999 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m');
  }
  toast(text, kind = '') {
    const box = this.q('.hud-toasts'), html = fmt(this.p.source, text);
    for (const o of box.children) if (o.dataset.t === html && !o.classList.contains('out')) o.remove(); // the same message again just moves to the front
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = html; t.dataset.t = html; box.appendChild(t);
    const max = innerHeight < 520 || innerWidth < 760 || this.el.classList.contains('narrow') ? 2 : 3;
    while (box.children.length > max) box.firstChild.remove();
    const k = (this.p.game && this.p.game.state.settings.msgTime) || 1;
    setTimeout(() => t.classList.add('out'), (kind === 'big' ? 4200 : 2800) * k); setTimeout(() => t.remove(), (kind === 'big' ? 4800 : 3400) * k);
  }
  /** Captions: a line along the bottom for speech and sounds (Settings › Captions). */
  caption(text) {
    const c = this.q('.hud-caption'); c.textContent = text; c.classList.add('on'); clearTimeout(this.capT);
    const k = (this.p.game && this.p.game.state.settings.msgTime) || 1; this.capT = setTimeout(() => c.classList.remove('on'), 3200 * k);
  }
  /** Banners queue: several at once (a chapter, a standing step, a co-op hello) each get their moment instead of wiping each other. */
  banner(title, sub) {
    const Q = this.bq || (this.bq = []);
    if (Q.some((x) => x[0] === title) || (this.bannerNow === title && this.bannerBusy)) return;
    if (/^Chapter/.test(title)) Q.unshift([title, sub]); else Q.push([title, sub]); if (Q.length > 4) Q.pop();
    if (!this.bannerBusy) this.nextBanner();
  }
  nextBanner() {
    const n = this.bq.shift(); if (!n) { this.bannerBusy = false; this.el.classList.remove('bannering'); return; }
    this.bannerBusy = true; this.bannerNow = n[0];
    const b = this.q('.hud-banner'); b.innerHTML = `<h2>${n[0]}</h2><p>${fmt(this.p.source, n[1] || '')}</p>`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); this.el.classList.add('bannering');
    clearTimeout(this.bannerT);
    // with more waiting, move on once this one has been read; otherwise let it play out
    this.bannerT = setTimeout(() => { if (this.bq.length) this.nextBanner(); else this.bannerT = setTimeout(() => this.nextBanner(), 1200); }, 3400);
  }
  destroy() { this.el.remove(); }
}
