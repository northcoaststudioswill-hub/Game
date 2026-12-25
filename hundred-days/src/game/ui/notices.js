/**
 * News, and the card that opens a day.
 *
 * Everything there is to be told goes through one queue and comes up in one place (#toast: at the left, under the goal), one
 * thing at a time. Each stays long enough to read, a waiting one hurries the present one along, and calls that can't wait
 * ("Go!", someone in danger) go to the front. Nothing is lost by looking away: the last ones are on the Today page, and the
 * satchel opens on whatever the latest was about. `danger` (true, or whose: a cast key) is a warning: at once, longer, louder, and
 * then the name stays under the day's goal until it is settled (#hDanger, hud.js).
 */
import { ICONS, dial, ic, setDial } from './kit.js';
import { calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
/** Kinds, as the icons of kit.js. */
const ICON = { deliver: 'post2', mark: 'thread', goal: 'arrow' };
const read = (t) => Math.min(9, 2.2 + t.length * 0.052);
/** What a line is about: [picture, the page that says more]. */
const KINDS = [[/won’t forget this/i, 'book', 'lives'], [/is in danger/i, 'key', 'people'], [/has run down|runs down/i, 'key'], [/Stillness|the grey|gone grey|goes grey/i, 'still', 'map'], [/trust you|counts you as|would do anything/i, 'star'], [/Delivered|satchel|in the bag|parcel|letter/i, 'deliver'], [/thread/i, 'mark']];

export class Notices {
  constructor(game) {
    this.game = game; this.el = $('#toast'); this.queue = []; this.now = null; this.left = 0; this.gap = 0; this.log = []; this.page = null; this.pageTill = 0;
    this.card = $('#dayCard'); this.ring = this.card.querySelector('.d'); this.ring.innerHTML = dial(96, 0, 50);
    addEventListener('pointerdown', () => { if (this.cardO?.t > 0.5) { this.cardO.t = 1e3; } }); // a tap anywhere will do for the card
  }
  toast(text, { now = text?.length < 12, urgent = false, icon = null, page = null, danger = /is in danger/.test(text || '') } = {}) {
    if (danger) { urgent = true; icon = 'key'; page = 'people'; (this.grave ||= new Set()).add(text); if (typeof danger === 'string') this.who = danger; }
    if (!text || text === this.now || this.queue.includes(text)) { if (text && text === this.now) this.left = Math.max(this.left, read(text)); return; }
    const k = KINDS.find(([re]) => re.test(text)); (this.about ||= new Map()).set(text, [icon || k?.[1] || 'bubble', page || k?.[2] || null]); if (this.about.size > 40) this.about.delete(this.about.keys().next().value);
    if (text.length >= 24) { this.log.push({ text: this._html(text), day: this.game.day, hour: this.game.hour, icon: icon || k?.[1] || 'bubble' }); if (this.log.length > 20) this.log.shift(); }
    if (now) { this.queue = this.queue.filter((q) => q.length >= 12); this._show(text); return; }
    if (urgent) { const G = this.grave; if (this.now && G?.has(this.now)) this.queue.unshift(text); else { if (this.now && this.left > this.full * 0.4) this.queue.unshift(this.now); this._show(text); return; } } else this.queue.push(text);
    if (this.queue.length > 5) this.queue.splice(0, this.queue.length - 5);
    if (!this.now && this.gap <= 0) this._show(this.queue.shift());
  }
  /** Where the news is on the screen, for whatever has to keep clear of it (or null). */
  get box() { if (!this.now || !this.el.classList.contains('on')) return null; const k = `${this.now}|${innerWidth}x${innerHeight}`; if (this.boxK !== k) { const r = (this.el.querySelector('div') || this.el).getBoundingClientRect(); if (!r.height) return null; this.boxK = k; this.boxR = { right: r.right, bottom: r.bottom }; } return this.boxR; }
  _html(t) { const h = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;(\/?[bi])>/g, '<$1>'); return /\{\w+\}/.test(h) ? this.game.input.say(h) : h; }
  _show(t) {
    const [icon, page] = this.about?.get(t) || ['bubble', null]; const grave = !!this.grave?.has(t); this.now = t; this.left = this.full = grave ? Math.max(9, read(t) * 1.3) : read(t); this.gap = 0; this.el.classList.toggle('grave', grave); if (grave) { this.game.sound?.fx?.('mend', { gain: 0.34, rate: 0.5, pri: 3 }); this.game.rumble?.(0.5, 0.3, 320); }
    this.el.innerHTML = `${ic(ICONS[ICON[icon] || icon] ? ICON[icon] || icon : 'bubble', 16)}<div>${this._html(t)}</div>`; this.el.dataset.kind = icon; this.el.classList.add('on'); if (page) { this.page = page; this.pageTill = performance.now() + 14000; }
  }
  clear() { this.queue.length = 0; this.now = null; this.gap = 0; this.el.classList.remove('on'); }

  /** The day card, over black. Resolves the fade when it is done or a button is pressed. */
  dayCard({ title, sub = '', note = '', frac = 1, number = '', hold = 3.2 }) {
    this.clear(); const c = this.card; c.hidden = false; c.classList.remove('off');
    c.querySelector('h2').textContent = title; c.querySelector('p').textContent = sub; c.querySelector('small').textContent = note; c.querySelector('b').textContent = number;
    this.cardO = { frac, number, t: 0, hold: hold + note.length * 0.03 };
    const f = $('#fade'); if (!f.classList.contains('on')) { f.style.transition = 'none'; f.classList.add('on'); f.offsetWidth; f.style.transition = ''; } // straight to black
    this._dial(); f.offsetWidth; document.body.classList.add('carded');
    this.game.sound?.ui?.('page');
  }
  _dial() {
    const o = this.cardO, k = calm() ? 1 : Math.min(1, o.t / 1.1), e = 1 - (1 - k) ** 3;
    setDial(this.ring.firstChild, o.frac * (0.4 + 0.6 * e));
  }
  get holding() { return !!this.cardO; }
  /** Called when a fade would lift: the card keeps it down until it has been read. */
  release() { if (!this.cardO) $('#fade').classList.remove('on'); }
  _endCard() { this.cardO = null; document.body.classList.remove('carded'); this.card.classList.add('off'); $('#fade').classList.remove('on'); setTimeout(() => { if (!this.cardO) this.card.hidden = true; }, 700); }

  update(dt, I) {
    if (this.cardO) {
      const o = this.cardO; o.t += dt; if (o.t < 1.4) this._dial();
      if (o.t > o.hold || (o.t > 0.5 && I && ['interact', 'cancel', 'menu'].some((k) => I.pressed.has(k)))) { I?.pressed.clear(); this._endCard(); }
      return;
    }
    // a page is open, or a fight on: whatever there is to say waits until it is over
    const G = this.game, wait = G.paused || (G.dialog && (!G.dialog.c || innerHeight < 480 || (G.ui.talkcam.free.bottom < 0.45 && !this.grave?.has(this.now || this.queue[0])))) || G.fight?.busy || G.action?.rhythm?.busy; // (never over a face)
    if (wait) { if (this.el.classList.contains('on')) this.el.classList.remove('on'); return; } if (this.now && !this.el.classList.contains('on')) this.el.classList.add('on');
    if (this.now) {
      this.left -= dt * (this.queue.length && !this.grave?.has(this.now) ? 1.5 : 1);
      if (this.left <= 0) { this.now = null; this.el.classList.remove('on'); this.gap = 0.35; }
    } else if (this.queue.length && (this.gap -= dt) <= 0) this._show(this.queue.shift());
    else if (this.gap > 0) this.gap -= dt;
  }
}
