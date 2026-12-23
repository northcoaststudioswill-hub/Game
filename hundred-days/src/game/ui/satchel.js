/**
 * The satchel: every menu there is while a day is running, on six pages (docs/LOOK.md). A page is a real scene, lit and still,
 * with words on it: each one says what it wants behind it, and stage.js takes the picture.
 *
 *   open(page?, { note })   'map' 'tasks' 'people' 'bag' 'lives' 'settings'; none: whatever matters now
 *   close()                 back to the plaza        isOpen, page
 *
 * A page is { html(), shot(), mount(root), input(I, dt) -> used, foot() -> [[action, words], …], cancel() -> used, unmount() }.
 * LB and RB turn the pages; the rest is the stick or the d-pad, A and B. The game stands still.
 */
import './skin.js';
import { ic } from './kit.js';
import { MapPage } from './mappage.js';
import { TodayPage } from './today.js';
import { PeoplePage } from './people.js';
import { BagPage } from './bag.js';
import { LivesView } from './lives.js';
import { SettingsPage } from './settings.js';
import { navigate, follow } from './nav.js';
import { calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
const TABS = [['map', 'map', 'Map'], ['tasks', 'list', 'Today'], ['people', 'ppl', 'People'], ['bag', 'bag', 'Bag'], ['lives', 'lives', 'Lives'], ['settings', 'gear', 'Settings']];
const WORD = { confirm: 'interact', alt1: 'alt1', alt2: 'alt2' };
export const ORDER = TABS.map(([id]) => id);

export class Satchel {
  constructor(game, ui) {
    this.G = game; this.ui = ui; this.el = $('#satchel'); this.body = $('#satchelPage'); this.foot = $('#satchelFoot'); this.veil = $('#satchelVeil'); this.page = null;
    this.pages = { map: new MapPage(game, this), tasks: new TodayPage(game, this), people: new PeoplePage(game, this), bag: new BagPage(game, this), lives: new LivesView(game, this), settings: new SettingsPage(game, this) };
    $('#satchelTabs .tags').innerHTML = TABS.map(([id, i, t]) => `<button type="button" data-skip data-tab="${id}">${ic(i, 21)}<span>${t}</span></button>`).join(''); follow(this.body);
    this.el.addEventListener('click', (e) => { const t = e.target.closest('#satchelTabs [data-tab]'); if (t) this.turn(t.dataset.tab); else if (e.target.closest('[data-close]')) this.G.input.pressed.add('cancel'); else { const w = e.target.closest('#satchelFoot [data-word]')?.dataset.word; if (w) this.G.input.pressed.add(w); } }); // the words along the foot can be pressed as well
    addEventListener('resize', () => this._resized());
  }
  get isOpen() { return this.page !== null; }
  /** The screen has been turned round, or the window pulled about: the page is framed again. */
  _resized() { clearTimeout(this._rs); this._rs = setTimeout(() => { if (!this.isOpen) return; const P = this.pages[this.page]; P.resize?.(); this.ui.stage.show(P.shot()); }, 140); }

  /** What she would be opening it for. */
  now() {
    const G = this.G, N = this.ui.notices; if (G.fight?.busy) return 'bag';
    if (N.page && performance.now() < N.pageTill) { const k = N.page === 'people' && (N.who || this.ui.dangers()[0]?.k), c = k && G.campaign.c(k); if (c) this.pages.people.sel = c.dna.id; const p = N.page; N.page = null; return p; } return 'tasks'; // the map has a button of its own
  }
  open(page = null, { note = '' } = {}) {
    const G = this.G; if (this.isOpen) { if (page) this.turn(page); return; }
    page ||= this.now(); this.alone = !G.started; this.el.classList.toggle('alone', this.alone); G.paused = true; this.el.hidden = false; this.note(note); document.body.classList.add('sheeted'); this.ui.stage.open('satchel');
    G.sound.start?.(); G.sound.fx?.('satchel', { gain: 0.5, pri: 2 }); G.rumble(0.25, 0.15, 120, 'ui'); this.turn(page, true);
  }
  hhmm(h) { return `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; }
  note(t) { const n = $('#satchelNote'); n.hidden = !t; n.textContent = t; }
  close(quiet) {
    if (!this.isOpen) return; this.pages[this.page].unmount?.(); this.page = null; this.el.hidden = true; this.body.innerHTML = ''; this.G.paused = false; this.ui.faces.rest(); this.ui.stage.close('satchel'); document.activeElement?.blur?.();
    if (!quiet) { this.G.sound.fx?.('satchel', { gain: 0.4, rate: 0.86, pri: 2 }); this.G.rumble(0.12, 0.1, 80, 'ui'); } this.G.input.pressed.clear();
  }
  turn(id, quiet) {
    if (id === this.page) { this.pages[id].again?.(); return; } if (this.page) this.pages[this.page].unmount?.();
    this.page = id; this.el.dataset.page = this.veil.dataset.page = id; const P = this.pages[id], b = this.body; b.className = `p-${id}`; b.innerHTML = P.html(); b.scrollTop = 0; P.mount(b); this.ui.stage.show(P.shot());
    this.el.querySelectorAll('#satchelTabs [data-tab]').forEach((e) => { const on = e.dataset.tab === id; e.classList.toggle('on', on); e.setAttribute('aria-current', on ? 'page' : 'false'); });
    if (!calm() && b.animate) b.animate([{ opacity: 0, transform: 'translateY(.6rem)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (!quiet) this.G.sound.ui?.('page'); this.footing(true);
  }
  /** What the buttons do here, along the bottom, for hands that have buttons; for a finger, only the way out. */
  footing(force) {
    const I = this.G.input, P = this.pages[this.page], touch = I.mode === 'touch', back = P.back?.() || (this.alone ? 'Back to the menu' : 'Back to the street'), l = touch ? [] : P.foot(), key = l.map((x) => x.join()).join('|') + back + I.mode + I.bindings.rev; if (key === this._foot && !force) return; this._foot = key;
    $('#satchelBack').innerHTML = `${touch ? ic('back', 16) : I.glyph('back')}<b>${back}</b>`; this.foot.innerHTML = touch ? '' : `${l.map(([g, t]) => `<span data-word="${WORD[g] || ''}">${I.glyph(g)}<b>${t}</b></span>`).join('')}`;
  }

  update(dt, I) {
    const P = this.pages[this.page], p = I.pressed, S = (k) => this.G.sound.ui?.(k);
    if (P.raw?.(I)) { this.footing(); return; } // a page that is listening for a button gets it first
    const d = this.alone ? 0 : p.has('tabR') ? 1 : p.has('tabL') ? -1 : 0; if (this.alone) for (const k of ['menu', 'map', 'journal']) if (p.has(k)) { p.delete(k); if (k === 'menu') p.add('cancel'); } /* from the main menu there is only the one page */ if (d) { this.turn(ORDER[(ORDER.indexOf(this.page) + d + ORDER.length) % ORDER.length]); p.clear(); return; }
    // the button that opened it closes it; the other ones go to their page
    if (p.has('menu')) { this.close(); return; } if (p.has('map')) { if (this.page === 'map') this.close(); else this.turn('map'); return; } if (p.has('journal')) { if (this.page === 'tasks') this.close(); else this.turn('tasks'); return; }
    if (!P.input(I, dt)) navigate(this.body, I, S);
    if (this.isOpen && p.has('cancel')) { if (P.cancel?.()) S('back'); else { this.close(); return; } }
    if (this.isOpen) { this.pages[this.page].update?.(dt); this.footing(); }
  }
}
