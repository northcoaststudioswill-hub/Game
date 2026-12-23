/**
 * Short messages and the card that opens a day.
 *
 * Toasts queue: each stays long enough to read, a waiting one hurries the present one along, and
 * calls that can't wait ("Go!", someone has just run down) go straight to the front.
 */
import { drawDial } from './icons.js';
import { calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
const read = (t) => Math.min(8, 1.9 + t.length * 0.05);

export class Notices {
  constructor(game) {
    this.game = game; this.el = $('#toast'); this.queue = []; this.now = null; this.left = 0; this.gap = 0;
    this.card = $('#dayCard'); this.cardT = 0;
  }
  toast(text, { now = text.length < 12 } = {}) {
    if (!text || text === this.now || this.queue.includes(text)) { if (text === this.now) this.left = Math.max(this.left, read(text)); return; }
    if (now) { this.queue = this.queue.filter((q) => q.length >= 12); this._show(text); return; }
    this.queue.push(text);
    if (this.queue.length > 5) this.queue.splice(0, this.queue.length - 5);
    if (!this.now && this.gap <= 0) this._show(this.queue.shift());
  }
  _show(t) { this.now = t; this.left = this.full = read(t); this.el.innerHTML = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;(\/?[bi])>/g, '<$1>'); if (/\{\w+\}/.test(t)) this.el.innerHTML = this.game.input.say(this.el.innerHTML); this.el.classList.add('on'); this.gap = 0; }
  clear() { this.queue.length = 0; this.now = null; this.gap = 0; this.el.classList.remove('on'); }

  /** The day card, over black. Resolves the fade when it is done or a button is pressed. */
  dayCard({ title, sub = '', note = '', frac = 1, number = '', hold = 3.2 }) {
    this.clear(); const c = this.card; c.hidden = false; c.classList.remove('off');
    c.querySelector('h2').textContent = title; c.querySelector('p').textContent = sub; c.querySelector('small').textContent = note;
    this.cardO = { frac, number, t: 0, hold: hold + note.length * 0.03 };
    const f = $('#fade'); if (!f.classList.contains('on')) { f.style.transition = 'none'; f.classList.add('on'); f.offsetWidth; f.style.transition = ''; } // straight to black
    this._dial();
    this.game.sound?.ui?.('page');
  }
  _dial() {
    const o = this.cardO, k = calm() ? 1 : Math.min(1, o.t / 1.1), e = 1 - (1 - k) ** 3;
    drawDial(this.card.querySelector('canvas'), { px: this.card.querySelector('canvas').clientWidth || 180, frac: o.frac, number: o.number, sweep: 0.4 + 0.6 * e, thin: true });
  }
  get holding() { return !!this.cardO; }
  /** Called when a fade would lift: the card keeps it down until it has been read. */
  release() { if (!this.cardO) $('#fade').classList.remove('on'); }
  _endCard() { this.cardO = null; this.card.classList.add('off'); $('#fade').classList.remove('on'); setTimeout(() => { if (!this.cardO) this.card.hidden = true; }, 700); }

  update(dt, I) {
    if (this.cardO) {
      const o = this.cardO; o.t += dt; if (o.t < 1.4) this._dial();
      if (o.t > o.hold || (o.t > 0.5 && I && ['interact', 'cancel', 'menu'].some((k) => I.pressed.has(k)))) { I?.pressed.clear(); this._endCard(); }
      return;
    }
    // a page is open: whatever there is to say waits until it is closed
    const page = (this.game.dialog && !this.game.dialog.c) || this.game.fight?.busy; if (page) { this.el.classList.remove('on'); return; } if (this.now && !this.el.classList.contains('on')) this.el.classList.add('on');
    if (this.now) {
      this.left -= dt * (this.queue.length ? 1.6 : 1);
      if (this.left <= 0) { this.now = null; this.el.classList.remove('on'); this.gap = 0.35; }
    } else if (this.queue.length && (this.gap -= dt) <= 0) this._show(this.queue.shift());
    else if (this.gap > 0) this.gap -= dt;
  }
}
