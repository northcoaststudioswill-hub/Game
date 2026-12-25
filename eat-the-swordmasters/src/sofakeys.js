// Spelling something without a keyboard: a title for a picture, or a save as one long word. One of these, for every box on every page that takes words.
// Whatever is spelled is in the box as it is spelled. The d-pad or the stick picks a letter and A writes it, X rubs out (hold it for more), Y is a space, the
// shoulders move along what is there already, Menu is done, and B leaves the box as it was. A finger or a mouse can press all of it as well.
import * as I from './input.js';
import { el } from './menu.js';
const ROWS = [
  ['1234567890', 'qwertyuiop', "asdfghjkl'", 'zxcvbnm,.?'],
  ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL"', 'ZXCVBNM;:!'],
  ['1234567890', '+-*/=_~^|\\', '()[]{}<>@#', '$%&éèñöüçß'],
];
const TELL = [2, 3, 4, 5, 9, 1]; // the buttons it listens to, by their place
export class Spell {
  constructor(S) {
    Object.assign(this, { S, on: false, up: 0, held: 0, prev: [] });
    const b = (this.box = el('div'));
    b.id = 'pa-keys';
    b.hidden = true;
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-modal', 'true');
    document.body.append(b);
  }
  open(e) {
    this.e = e;
    this.on = true;
    this.was = e.value;
    this.at = e.value.length;
    this.max = e.maxLength > 0 ? e.maxLength : 2e6;
    this.long = e.tagName === 'TEXTAREA';
    this.up = this.long || e.value ? 0 : 1; // a title starts with a big one
    this.msg = '';
    this.prev = TELL.concat(0, 12, 13, 14, 15); // the press that opened it is not one of these
    this.box.hidden = false;
    this.box.setAttribute('aria-label', e.getAttribute('aria-label') || 'Words');
    this.draw();
    this.box.querySelector('[data-c=g]').focus({ preventScroll: true });
    this.S.c.A.play('ok');
  }
  shut(keep) {
    if (!this.on) return;
    if (!keep) this.put(this.was, this.was.length);
    this.on = false;
    this.box.hidden = true;
    this.S.c.A.play(keep ? 'ok' : 'ui');
    if (this.e.isConnected) this.e.focus({ preventScroll: true });
  }
  // v: what it says now. at: where the next one goes
  put(v, at) {
    this.at = Math.max(0, Math.min(v.length, at));
    if (v !== this.e.value) {
      this.e.value = v;
      this.e.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (this.on) this.show();
  }
  type(s) {
    const v = this.e.value,
      room = this.max - v.length;
    if (room <= 0) return this.tell('That is as long as it can be.');
    s = s.slice(0, room);
    this.put(v.slice(0, this.at) + s + v.slice(this.at), this.at + s.length);
    this.msg = '';
    if (this.up === 1 && !this.lock && !this.long) ((this.up = 0), this.draw());
  }
  rub() {
    const v = this.e.value;
    if (!this.at) return;
    this.put(v.slice(0, this.at - 1) + v.slice(this.at), this.at - 1);
  }
  move(n) {
    this.put(this.e.value, this.at + n);
  }
  shift() {
    // small, one big, big until told otherwise
    if (this.up === 1 && !this.lock && !this.long) this.lock = 1;
    else ((this.up = this.up === 1 ? 0 : 1), (this.lock = 0));
    this.draw();
  }
  tell(t) {
    this.msg = t;
    this.show();
    this.S.c.say(t);
  }
  // not every window is let near what somebody copied, and one that is may still want a real key first
  async paste() {
    let t = null;
    try {
      t = await Promise.race([navigator.clipboard.readText(), new Promise((r) => setTimeout(r, 6000, null))]);
    } catch (e) {}
    if (!this.on) return;
    if (t && this.long) (this.put(t.trim(), 1e9), this.tell('Pasted.'));
    else if (t) this.type(t.replace(/\s+/g, ' ').trim());
    else this.tell(t === '' ? 'Nothing has been copied.' : this.long ? 'This window may not look at what you have copied. It wants a real keyboard for that: Ctrl and V, in the box.' : 'This window may not look at what you have copied. Spell it out instead.'); // prettier-ignore
  }
  draw() {
    const A = document.activeElement,
      k = A && this.box.contains(A) ? A.dataset.n : null,
      L = I.LABEL.pad,
      pic = (i) => (I.device === 'pad' ? el('kbd', '', i === 'back' ? L.back : I.picOf(i)) : ''),
      key = (n, t, f, i, c = '') => {
        const b = el('button', c);
        b.dataset.n = n;
        if (i != null) b.append(pic(i));
        b.append(t);
        b.onclick = () => (this.S.c.A.play('ui'), f());
        return b;
      },
      g = el('div', 'pk');
    ROWS[this.up].forEach((r, y) => {
      [...r].forEach((c, x) => {
        const b = key(y * 10 + x, c, () => this.type(c));
        b.dataset.c = c.toLowerCase();
        g.append(b);
      });
    });
    const lo = el('div', 'pl');
    lo.append(
      key('up', this.lock ? 'BIG' : 'Big', () => this.shift(), null, this.up === 1 ? 'in' : ''),
      key('sym', this.up === 2 ? 'abc' : '+ = _', () => ((this.up = this.up === 2 ? 0 : 2), this.draw())),
      key('sp', 'Space', () => this.type(' '), 3, 'wide'),
      key('rub', 'Rub out', () => this.rub(), 2),
      key('l', '←', () => this.move(-1), 4),
      key('r', '→', () => this.move(1), 5),
      key('paste', 'Paste', () => this.paste()),
      key('done', 'Done', () => this.shut(1), 9, 'go'),
    );
    this.line = el('div', 'pt');
    this.note = el('p');
    this.note.setAttribute('role', 'status');
    const top = el('div', 'ph');
    top.append(
      el('b', 'd', this.box.getAttribute('aria-label')),
      key('no', 'Leave it as it was', () => this.shut(0), 'back', 'no'),
    );
    this.box.replaceChildren(el('div', 'pp'));
    this.box.firstChild.append(top, this.line, this.note, g, lo);
    const f = (k != null && this.box.querySelector(`[data-n="${k}"]`)) || this.box.querySelector(`[data-c=g],[data-n="14"]`);
    f.focus({ preventScroll: true });
    this.dev = I.device;
    this.name = L.ok;
    this.show();
  }
  show() {
    const v = this.e.value,
      // only the end of something very long, on either side of where it has got to
      a = v.slice(Math.max(0, this.at - 60), this.at),
      z = v.slice(this.at, this.at + 24);
    this.line.replaceChildren((this.at > 60 ? '…' : '') + a, el('i'), z + (v.length > this.at + 24 ? '…' : ''));
    const n = v.length;
    this.note.textContent =
      this.msg ||
      (this.max < 1e6
        ? `${n} of ${this.max}`
        : n
          ? `${n} letters`
          : 'A save is thousands of letters. Paste it, if you possibly can.');
  }
  // once a frame. Nothing else hears any of it
  step(i, dt) {
    const b = i.raw,
      hit = (n) => b && b[n] && !this.prev.includes(n);
    if (!this.e.isConnected || !this.e.getClientRects().length) return void ((this.on = false), (this.box.hidden = true)); // the page has gone from under it
    if (this.dev !== I.device || this.name !== I.LABEL.pad.ok) this.draw();
    const S = this.S,
      a = document.activeElement;
    if (i.nav) {
      const F = [...this.box.querySelectorAll('button')];
      let to = F.includes(a) ? S.beside(F, a, i.nav) : F[0];
      // round the end of a row, and back in at the other
      if (!to && (i.nav === 'l' || i.nav === 'r')) {
        const y = a.getBoundingClientRect().y,
          R = F.filter((f) => Math.abs(f.getBoundingClientRect().y - y) < 4);
        to = i.nav === 'l' ? R[R.length - 1] : R[0];
      }
      if (to) (to.focus({ preventScroll: true }), S.c.A.play('ui'));
    }
    if (b) {
      if (hit(3)) this.type(' ');
      if (hit(4)) this.move(-1);
      if (hit(5)) this.move(1);
      // held down, the ones that go one at a time go on by themselves
      const h = [2, 4, 5].find((n) => b[n]);
      if (hit(2)) this.rub();
      this.held = h && this.prev.includes(h) ? this.held + dt : 0;
      if (this.held > 0.45) ((this.held -= 0.06), h === 2 ? this.rub() : this.move(h === 4 ? -1 : 1));
      if (hit(9)) this.shut(1);
      else if (hit(1) && i.back) this.shut(0);
      else if (i.ok && this.box.contains(a)) a.click();
      else if (i.back) this.shut(0);
      this.prev = b.map((v, n) => (v ? n : -1)).filter((n) => n >= 0);
    } else {
      this.prev = [];
      if (i.back) this.shut(0);
      if (i.enter && !this.box.contains(a)) this.shut(1);
    }
    I.clear();
    i.atk = i.dash = i.tech = i.guardP = false;
    i.swap = i.mx = i.mz = i.turn = i.look = 0;
  }
}
