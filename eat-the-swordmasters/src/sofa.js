// For somebody on a sofa with a pad, three metres from the picture, who has no keyboard and no mouse within reach. main.js makes one, and tells it:
//   first(i, dt)   straight after the pad has been read: if somebody is spelling something, nothing else hears of it (sofakeys.js)
//   nav(i, dt)     moving about on whatever is up, and choosing things on it. Everything with buttons on it, and not only the menus
//   last(i, dt)    what is drawn round whatever is chosen, prompts that were written for something else, the sound, and the screen staying on
//   dev()          something else has been picked up, or it has been told that its buttons are called something else
// A button that is not on a page (a strip along the bottom, over a fight) is given a button of the pad with  called(button, 'tech')  or a number.
// Its picture is put on it, it is only there while there is a pad in hand, and it changes with everything else.
import * as I from './input.js';
import { el } from './menu.js';
import { Spell } from './sofakeys.js';
import CSS from './sofa.css';
const $ = (id) => document.getElementById(id),
  WHAT = 'button,input,textarea,select,summary',
  // is it there to be seen? What is only scrolled away is
  there = (e) =>
    (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : !!e.offsetParent) && e.getClientRects().length > 0,
  spells = (e) => !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && e.type === 'text')) && !e.readOnly,
  range = (e) => !!e && e.type === 'range';
// what stays where it is while the rest of the page goes by
const STUCK = '.frgo,.heldbig,.laststay,.lastsay,.heldread,.heldfloor,#lardnow,#cm-go,.cpart',
  stuck = (e, sc) => {
    for (let q = e; q && q !== sc; q = q.parentElement) if (getComputedStyle(q).position === 'sticky') return true;
    return false;
  };
// words that depend on what is in somebody's hands, and change when that does. f(): what they are now
export const live = (e, f) => ((e.dataset.paf = 1), (e.paF = f), (e.textContent = f()), e);
export const called = (b, what) => ((b.dataset.pa = what), write(b), b);
const write = (b) => {
  const w = b.dataset.pa;
  b.dataset.pap = /^\d+$/.test(w) ? I.picOf(+w) : I.LABEL.pad[w] || '';
};
export class Sofa {
  // c: { menu(), panel(), mode(), paused(), still(), fresh(), A, opt, first, say(words) for whoever is having it read, told(k): has this save been told k? told(k, 1): it has now }
  constructor(c) {
    Object.assign(this, { c, lost: 0, was: null, box: null, wakes: 0, line: null, idle: 0 });
    document.head.append(el('style', '', CSS));
    this.cur = Object.assign(el('div'), { id: 'pa-cur' });
    this.cur.setAttribute('aria-hidden', 'true');
    document.body.append(this.cur);
    this.spell = new Spell(this);
    called($('talk-go'), 'ok');
    called($('skip'), 8);
    // the arrow of a mouse is put away while there is a pad in hand. A knock on the table does not bring it back, and picking the mouse up does
    let x = 0,
      at = 0;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.mouse = 1;
      const t = performance.now();
      if (t - at > 500) ((at = t), (x = 0));
      x += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (x > 60) this.away = 1;
    });
    addEventListener('pointerdown', () => ((this.down = 1), (this.away = 1)), true);
    for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => (this.down = 0), true);
    document.addEventListener('visibilitychange', () => document.hidden && this.dark());
  }
  get pad() {
    return I.device === 'pad';
  }
  // whatever is on top, and is waiting for somebody to choose
  get top() {
    const p = this.c.panel();
    return !p ? null : $(p === 'menu' && !$('mn-ask').hidden ? 'mn-ask' : p);
  }
  stops(P = this.top) {
    return P ? [...P.querySelectorAll(WHAT)].filter((b) => !b.disabled && b.tabIndex >= 0 && there(b)) : [];
  }
  // what it moves about in, if that is bigger than it looks
  scroller(e) {
    const goes = (q) => q.scrollHeight > q.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(q).overflowY);
    for (let q = e; q && q !== document.body; q = q.parentElement) if (goes(q)) return q;
    const P = this.top;
    return P && (P.id === 'menu' ? goes($('mn-b')) && $('mn-b') : [P, ...P.querySelectorAll('div,section,p,textarea')].find(goes)); // prettier-ignore
  }
  // [top, bottom] of what can be seen of it, leaving out whatever stays where it is while the rest goes by underneath
  pane(sc) {
    const q = sc.getBoundingClientRect(),
      o = [q.top, q.bottom];
    for (const e of sc.querySelectorAll(STUCK)) {
      const r = e.getBoundingClientRect();
      if (!r.height || !stuck(e, sc)) continue;
      if (Math.abs(r.top - q.top) < 24) o[0] = Math.max(o[0], r.bottom);
      else if (r.bottom > q.bottom - 24) o[1] = Math.min(o[1], r.top);
    }
    return o[1] - o[0] > 80 ? o : [q.top, q.bottom];
  }
  // is it off the edge of what it moves about in? -1, 1 or 0
  off(e, sc = this.scroller(e.parentElement)) {
    if (!sc || !sc.contains(e) || sc === e) return 0;
    if (stuck(e, sc)) return 0;
    const r = e.getBoundingClientRect(),
      [t, b] = this.pane(sc);
    return r.bottom < t + 12 ? -1 : r.top > b - 12 ? 1 : 0;
  }
  // ------------------------------------------------------------ before anything else has heard
  first(i, dt) {
    if (this.pad) {
      if (i.any || i.look || Math.abs(i.mx) + Math.abs(i.mz) > 0.3) this.idle = this.away = 0;
    }
    if (this.spell.on) this.spell.step(i, dt);
    const sk = !!i.raw && i.raw[this.free];
    if (sk && !this.skip && !this.c.panel() && there($('skip'))) ($('skip').click(), (i.you = false));
    this.skip = sk;
  }
  // ------------------------------------------------------------ moving about
  nav(i, dt) {
    const P = this.top;
    if (!P) return;
    if (i.look) {
      const sc = this.scroller(document.activeElement);
      if (sc) sc.scrollTop += i.look * Math.abs(i.look) * dt * 1100;
    }
    if (!(i.nav || i.ok)) return; // looking for every button on the page is not cheap
    const F = this.stops(P),
      a = document.activeElement,
      n = i.nav,
      sc = this.scroller(F.includes(a) ? a.parentElement : P),
      by = (k) => sc && sc.scrollBy({ top: k * innerHeight, behavior: this.c.still() ? 'auto' : 'smooth' });
    // it is further on than the page has been turned to yet
    if (F.includes(a) && this.off(a, sc) === { u: -1, d: 1 }[n]) this.see(a);
    if (n) {
      if (!F.length) return void (n === 'u' ? by(-0.4) : n === 'd' && by(0.4));
      if (range(a) && (n === 'l' || n === 'r')) {
        n === 'r' ? a.stepUp() : a.stepDown();
        a.dispatchEvent(new Event('input'));
      } else if (a && a.dataset.tab && F.includes(a) && (n === 'l' || n === 'r') && this.c.menu().tabs().length > 1) {
        this.c.menu().turn(n === 'l' ? -1 : 1);
        const t = $('mn-tabs').querySelector('[aria-selected=true]');
        if (t) t.focus({ preventScroll: true });
      } else if (!F.includes(a)) this.go(this.nearest(F) || F[0]);
      else if (this.off(a, sc)) {
        // it was read past. Whatever is on the page now is where it goes on from
        const L = F.filter((f) => sc.contains(f) && !this.off(f, sc));
        L.length ? this.go(L[n === 'u' ? L.length - 1 : 0]) : by(n === 'u' ? -0.4 : 0.4);
      } else {
        const b = this.beside(F, a, n),
          r = a.getBoundingClientRect(),
          q = b && b.getBoundingClientRect();
        // nothing to choose that way, but there may be more to read. And a long way off is past something that should be read first
        const far = b && Math.max(q.top - r.bottom, r.top - q.bottom) > innerHeight * 0.6;
        if (sc && (n === 'u' || n === 'd') && (!b || far)) by(n === 'u' ? -0.4 : 0.4);
        if (b && !(far && this.off(b, sc) && this.more(sc, n))) this.go(b);
      }
    }
    if (i.ok && this.c.panel() !== 'cards' && F.includes(a) && !this.c.fresh()) {
      if (this.off(a, sc)) a.scrollIntoView({ block: 'center' });
      else if (this.pad && spells(a)) this.spell.open(a);
      else if (['BUTTON', 'SUMMARY'].includes(a.tagName)) (this.c.menu().hand(), a.click());
    }
  }
  more(sc, n) {
    return (
      sc && (n === 'u' ? sc.scrollTop > innerHeight * 0.3 : sc.scrollHeight - sc.clientHeight - sc.scrollTop > innerHeight * 0.3)
    );
  }
  go(b) {
    if (!b) return;
    b.focus({ preventScroll: true });
    this.see(b);
    this.c.A.play('ui');
  }
  // all of it, and a little of what is next to it
  see(b) {
    const sc = this.scroller(b.parentElement);
    if (!sc || !sc.contains(b)) return;
    if (stuck(b, sc)) return;
    const r = b.getBoundingClientRect(),
      [t, z] = this.pane(sc),
      m = Math.min(64, (z - t) * 0.12),
      d = r.top - m < t ? r.top - m - t : r.bottom + m > z ? Math.min(r.bottom + m - z, r.top - m - t) : 0;
    if (Math.abs(d) > 1) sc.scrollBy({ top: d / (sc.currentCSSZoom || 1), behavior: 'auto' });
  }
  // the one the eye would go to, that way
  beside(F, a, n) {
    const r = a.getBoundingClientRect(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2,
      side = n === 'l' || n === 'r';
    let b = null,
      bs = 1e9;
    // what stays along the edge is after everything that goes by, however near it looks; and what is on another part of the page is after that
    const sc = side ? null : this.scroller(a);
    for (const f of F) {
      if (f === a) continue;
      const q = f.getBoundingClientRect(),
        dx = q.x + q.width / 2 - cx,
        dy = q.y + q.height / 2 - cy,
        m = n === 'l' ? -dx : n === 'r' ? dx : n === 'u' ? -dy : dy,
        // how far apart they are across the way we are going: nothing, if they overlap
        o = side
          ? Math.max(0, q.top - r.bottom, r.top - q.bottom) * 4 + Math.abs(dy) * 1.6
          : Math.max(0, q.left - r.right, r.left - q.right) * 2 + Math.abs(dx) * 0.1;
      if (m < 6) continue;
      if ((n === 'r' && q.left - r.left < 6) || (n === 'l' && r.left - q.left < 6)) continue; // it is only wider, and under this one
      if (!side && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > Math.min(r.height, q.height) * 0.6) continue; // it is beside this one, and not over or under it
      const s = m + o * 1.6 + (!sc || !sc.contains(a) ? 0 : !sc.contains(f) ? 1e5 : stuck(f, sc) ? 5e4 : 0);
      if (s < bs) ((bs = s), (b = f));
    }
    return b;
  }
  // to where the last one was, when it has gone from under somebody
  nearest(F) {
    const w = this.was;
    if (!w || w.p !== this.c.panel()) return F.find((f) => f.dataset.first) || F[0];
    const d = (f) => {
      const r = f.getBoundingClientRect();
      return Math.hypot(r.x - w.x, (r.y - w.y) * 1.5);
    };
    return F.reduce((a, b) => (d(b) < d(a) ? b : a), F[0]);
  }
  // ------------------------------------------------------------ and after everything else has
  last(i, dt) {
    const on = this.pad && !this.away;
    document.body.classList.toggle('pa-still', on && !!this.mouse);
    this.idle += dt;
    this.keep(on);
    this.told(dt);
    this.awake();
    this.again();
  }
  // a frame round whatever is chosen, and somebody is always on something
  keep(on) {
    const m = this.c.menu(),
      busy = this.c.mode() === 'wipe' || (m.on && (m.going || m.cutting)), // on the way out, or being cut in two
      P = on && !busy && (this.spell.on ? this.spell.box : this.top),
      a = document.activeElement,
      ok = P && P.contains(a) && a !== P && there(a);
    if (P && !ok) {
      // a page that has only just come up puts them where it wants them
      if (++this.lost > 7) {
        this.lost = 0;
        const F = this.stops(P);
        if (F.length) (this.nearest(F) || F[0]).focus({ preventScroll: true });
      }
    } else this.lost = 0;
    const st = this.cur.style;
    if (!ok || !a.matches(WHAT)) return void (this.box && ((this.box = null), (this.cur.className = '')));
    if (a !== this.at) {
      const fresh = this.at;
      this.at = a;
      if (fresh !== undefined) this.see(a);
    }
    const r = a.getBoundingClientRect(),
      k = [r.x, r.y, r.width, r.height].map(Math.round);
    this.was = { p: this.c.panel(), x: r.x, y: r.y };
    if (this.box && this.box.join() === k.join()) return;
    // across the page in one go, and not behind something that is moving under it
    this.cur.className = this.box && Math.hypot(k[0] - this.box[0], k[1] - this.box[1]) > 4 ? 'on go' : 'on';
    this.cur.classList.toggle('bare', a.matches('.word,.pick,.big'));
    this.cur.classList.toggle('in', a.matches('.pick,.big') || k[0] + k[2] > innerWidth - 16 || k[1] + k[3] > innerHeight - 14);
    this.box = k;
    // and on it, whatever does something about it
    const what = range(a) ? '‹ ›' : a.readOnly ? '' : I.LABEL.pad.ok;
    if (this.cur.dataset.k !== what) this.cur.dataset.k = what;
    this.cur.classList.toggle('none', !what);
    st.left = k[0] + 'px';
    st.top = k[1] + 'px';
    st.width = k[2] + 'px';
    st.height = k[3] + 'px';
  }
  // ------------------------------------------------------------ prompts written for whatever was in somebody's hands before
  dev() {
    // the lesson can be left with whichever button is not doing anything else
    const free = [8, 10, 11, 16].find((n) => !Object.entries(I.binds.pad).some(([a, L]) => a !== 'you' && L.includes(n)));
    $('skip').dataset.pa = this.free = free ?? 8;
    document.querySelectorAll('[data-pa]').forEach(write);
    document.querySelectorAll('[data-paf]').forEach((e) => (e.textContent = e.paF()));
    this.stale = 1;
    this.box = null;
    if (this.c.menu()) this.c.menu().fdev = null; // what is along the bottom of a page is put right at once
  }
  again() {
    if (!this.stale || this.down) return;
    // the press that changed it has to be over first, or what was pressed is gone from under it
    if (this.stale++ < 12) return;
    this.stale = 0;
    this.c.first.paAgain();
    const m = this.c.menu();
    if (!m.on || m.going || m.cutting || !$('mn-ask').hidden || this.spell.on || m.d.id === 'options') return;
    const B = $('mn-b');
    if (B.querySelector('kbd') || /[\ue000-\ue07f]/.test(B.textContent)) m.draw();
  }
  // ------------------------------------------------------------ what a pad cannot do for itself, said once and quietly
  say(k, text, over, T = 14) {
    if (this.line || (this.said ||= {})[k]) return;
    this.said[k] = 1;
    const e = el('div');
    live(e, text);
    e.id = 'pa-line';
    e.setAttribute('role', 'status');
    document.body.append(e);
    this.line = { e, over, T };
  }
  told(dt) {
    const q = this.line;
    if (q && ((q.T -= dt) < 0 || q.over() || !this.pad)) (q.e.remove(), (this.line = null));
    if (!this.pad) return;
    const { A, c } = this,
      quiet = A.asleep() && c.opt.music + c.opt.sfx + c.opt.voice > 0;
    // a browser will not start the sound for a pad. It has been asked, and a second later there is still none
    if (quiet) {
      if (!((this.ask = (this.ask || 0) - dt) > 0)) ((this.ask = 1.5), A.start());
      if ((this.mute = (this.mute || 0) + dt) > 1.2) this.say('snd', () => 'No sound yet. Browsers wait for a key or a click before they allow any, and a pad does not count. One of either will do it, once.', () => !A.asleep()); // prettier-ignore
    } else this.mute = 0;
    // there is a great deal behind one button, and nothing on the shore says so. Once ever
    if (c.mode() === 'shore' && !c.panel()) this.here = (this.here || 0) + dt;
    if (this.here > 4 && !this.line && !c.panel() && !c.told('paMenu')) {
      c.told('paMenu', 1);
      this.say('menu', () => `${I.LABEL.pad.pause} stops everything, here or in a fight. The rest of it is in there.`, () => c.panel() === 'menu', 8); // prettier-ignore
    }
    // a big picture, seen from a long way off, on another evening than that. Nobody new is told: they are asked how big the words should be before they begin
    if (innerWidth >= 1600 && innerHeight >= 850 && c.opt.text === 1 && this.here > 20 && c.mode() === 'shore' && !c.panel() && !this.line && !(this.said || {}).menu && !c.told('paFar')) {
      c.told('paFar', 1);
      this.say('far', () => 'Sitting a long way back? The words can be bigger: Options, then Reading.', () => c.opt.text !== 1 || (c.panel() && c.panel() !== 'menu'), 9);
    } // prettier-ignore
  }
  get A() {
    return this.c.A;
  }
  // ------------------------------------------------------------ nobody has touched a key for an hour, and the machine thinks that nobody is there
  awake() {
    const c = this.c,
      want = this.pad && !document.hidden && !c.paused() && this.idle < 300 && ['fight', 'wait', 'dead', 'intro', 'climb', 'wipe', 'shore', 'cards', 'choice', 'grow', 'end'].includes(c.mode()) && c.panel() !== 'menu'; // prettier-ignore
    if (!want) return this.wake && this.dark();
    if (this.wake || this.asking || !navigator.wakeLock || this.wakes > 5) return;
    this.asking = 1;
    navigator.wakeLock
      .request('screen')
      .then((w) => {
        this.wakes = 0;
        this.wake = w;
        w.addEventListener?.('release', () => this.wake === w && (this.wake = null));
      })
      .catch(() => this.wakes++) // some windows are not allowed to ask. A few times, and then it is left alone
      .finally(() => (this.asking = 0));
  }
  dark() {
    const w = this.wake;
    this.wake = null;
    if (w) w.release().catch(() => {});
  }
}
