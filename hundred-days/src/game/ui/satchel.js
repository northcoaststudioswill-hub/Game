/**
 * The satchel: everything she carries, and every menu there is while a day is running. One button opens it, on the page
 * that matters just then; LB and RB turn the pages; the rest is the stick or the d-pad, A and B. The game stands still.
 *
 *   open(page?, { note })   'map' 'tasks' 'people' 'bag' 'lives' 'settings'; none: whatever matters now
 *   close()                 back to the plaza        isOpen, page
 *
 * A page is { name, html(), mount(root), input(I) -> used, foot() -> [[glyph, words], …], focus(id), unmount() }. The settings
 * are the title's own page (menu.js), moved in here while the satchel is open.
 */
import { MapPage } from './mappage.js';
import { TasksPage, PeoplePage, BagPage, LivesView } from './pages.js';
import { SettingsPage } from './settings.js';
import { navigate } from './nav.js';
import { calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
/** Luggage tags, each with a small drawing of what is under it. */
const TAGS = [
  ['map', 'Map', 'M3 6l6-2.500 6 2.500 6-2.500V18l-6 2.500-6-2.500-6 2.500zM9 3.500V18M15 6v14.500'],
  ['tasks', 'Tasks', 'M5 3.500h14v17H5zM8.500 8h7M8.500 12h7M8.500 16h4'],
  ['people', 'People', 'M12 12.500a4.200 4.200 0 1 0 0-8.400 4.200 4.200 0 0 0 0 8.400zM4.500 20.500c.8-4.300 3.700-6 7.500-6s6.700 1.700 7.500 6'],
  ['bag', 'Bag', 'M3.500 9h17v11h-17zM3.500 9l2-4h13l2 4M3.500 13.500h17M10.500 12h3v3.500h-3z'],
  ['lives', 'Lives', 'M4 6h16M4 6c4 0 4 6 8 6h8M4 6c5 0 5 12 10 12h6'],
  ['settings', 'Settings', 'M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM12 2.500v3.500M12 18v3.500M2.500 12H6M18 12h3.500M5.300 5.300l2.500 2.500M16.200 16.200l2.500 2.500M5.300 18.700l2.500-2.500M16.200 7.800l2.500-2.500'],
];
const WORD = { confirm: 'interact', alt1: 'alt1', alt2: 'alt2' };
export const ORDER = TAGS.map(([id]) => id);

export class Satchel {
  constructor(game, ui) {
    this.G = game; this.ui = ui; this.el = $('#satchel'); this.body = $('#satchelPage'); this.foot = $('#satchelFoot'); this.page = null; this.t = 0;
    this.pages = { map: new MapPage(game, this), tasks: new TasksPage(game, this), people: new PeoplePage(game, this), bag: new BagPage(game, this), lives: new LivesView(game, this), settings: new SettingsPage(game, this) };
    $('#satchelTabs .tags').innerHTML = TAGS.map(([id, t, d]) => `<button type="button" data-skip data-tab="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${t}</span></button>`).join('');
    this.el.addEventListener('click', (e) => { const t = e.target.closest('#satchelTabs [data-tab]'); if (t) this.turn(t.dataset.tab); if (e.target.closest('[data-close]')) this.G.input.pressed.add('cancel'); const w = e.target.closest('[data-word]')?.dataset.word; if (w) this.G.input.pressed.add(w); }); // the words along the foot can be pressed as well
  }
  get isOpen() { return this.page !== null; }
  /** It covers the whole screen, so nothing under it needs drawing. */
  get covers() { return this.isOpen && this.t > 0.35; }

  /** What she would be opening it for. */
  now() {
    const G = this.G, N = this.ui.notices; if (G.fight?.busy) return 'bag';
    if (N.page && performance.now() < N.pageTill) { const k = N.page === 'people' && (N.who || this.ui.dangers()[0]?.k), c = k && G.campaign.c(k); if (c) this.pages.people.sel = c.dna.id; const p = N.page; N.page = null; return p; } return 'tasks'; // the map has a button of its own
  }
  open(page = null, { note = '' } = {}) {
    const G = this.G; if (this.isOpen) { if (page) this.turn(page); return; }
    page ||= this.now(); G.paused = true; this.t = 0; this.el.hidden = false; this.note(note); document.body.classList.add('sheeted');
    const n = G.reserveNow(), W = $('#satchelTop'); W.innerHTML = `<b>Day ${G.day}</b><span>${this.hhmm(G.hour)}</span><span>${Math.round(n * 100)} days of wind left</span>`;
    G.sound.start?.(); G.sound.fx?.('satchel', { gain: 0.5, pri: 2 }); G.rumble(0.25, 0.15, 120, 'ui'); this.turn(page, true);
  }
  hhmm(h) { return `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; }
  note(t) { const n = $('#satchelNote'); n.hidden = !t; n.textContent = t; }
  close(quiet) {
    if (!this.isOpen) return; this.pages[this.page].unmount?.(); this.page = null; this.el.hidden = true; this.body.innerHTML = ''; this.G.paused = false; document.activeElement?.blur?.();
    if (!quiet) { this.G.sound.fx?.('satchel', { gain: 0.4, rate: 0.86, pri: 2 }); this.G.rumble(0.12, 0.1, 80, 'ui'); } this.G.input.pressed.clear();
  }
  turn(id, quiet) {
    if (id === this.page) return; const from = ORDER.indexOf(this.page), to = ORDER.indexOf(id); if (this.page) this.pages[this.page].unmount?.();
    this.page = id; this.el.dataset.page = id; const P = this.pages[id], b = this.body; b.className = `p-${id}`; b.innerHTML = P.html(); b.scrollTop = 0; P.mount(b);
    this.el.querySelectorAll('#satchelTabs [data-tab]').forEach((e) => e.classList.toggle('on', e.dataset.tab === id));
    if (!calm() && b.animate) b.animate(quiet ? [{ opacity: 0, transform: 'translateY(1.2rem)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: `translateX(${to > from ? 2 : -2}rem)` }, { opacity: 1, transform: 'none' }], { duration: quiet ? 240 : 170, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (!quiet) { this.G.sound.ui?.('page'); } this.footing(true);
  }
  /** What the buttons do here, along the bottom. Always how to get out. */
  footing(force) {
    const I = this.G.input, P = this.pages[this.page], touch = I.mode === 'touch', l = P.foot().filter(([g, t]) => !touch || (!['nav', 'scroll'].includes(g) && t !== 'Go in')), key = l.map((x) => x.join()).join('|') + I.mode; if (key === this._foot && !force) return; this._foot = key;
    this.foot.innerHTML = `<span class="out" data-close>${I.glyph('back')}<b>${P.back?.() || 'Close the satchel'}</b></span>${l.map(([g, t]) => `<span data-word="${WORD[g] || ''}">${touch ? '' : I.glyph(g)}<b>${t}</b></span>`).join('')}`;
  }

  update(dt, I) {
    this.t += dt; const P = this.pages[this.page], p = I.pressed, S = (k) => this.G.sound.ui?.(k);
    if (P.raw?.(I)) { this.footing(); return; } // a page that is listening for a button gets it first
    const d = p.has('tabR') ? 1 : p.has('tabL') ? -1 : 0; if (d) { this.turn(ORDER[(ORDER.indexOf(this.page) + d + ORDER.length) % ORDER.length]); p.clear(); return; }
    // the button that opened it closes it; the other ones go to their page
    if (p.has('menu')) { this.close(); return; } if (p.has('map')) { if (this.page === 'map') this.close(); else this.turn('map'); return; } if (p.has('journal')) { if (this.page === 'tasks') this.close(); else this.turn('tasks'); return; }
    if (!P.input(I, dt)) navigate(this.body, I, S);
    if (this.isOpen && p.has('cancel') && !P.cancel?.()) { this.close(); return; }
    if (this.isOpen) { P.update?.(dt); this.footing(); }
  }
}
