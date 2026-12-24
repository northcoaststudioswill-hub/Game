// The title, which is the first menu anybody sees: at most six big words down the left, somebody standing there who looks at the one you are on and cuts it with you,
// and, if it is left alone, some fights. main.js makes one of these and tells it: titled, frame. The screens it leads to are in menuplay, menuhunt, menusaves, menufirst, menucredits.
// The buttons keep the names they have always had (b-new, b-cont ...), so whoever wants one can still press it.
import { el } from './menu.js';
import CSS from './menufront.css';
import { homes } from './shoretalk.js';
import { FLOORS } from './data.js';
import { name as roadName } from './road.js';
import { unpack, check } from './replay.js';
import { FIGHTS } from './frontfights.js';
import { playScreen, modes } from './menuplay.js';
import { huntScreen } from './menuhunt.js';
import { savesScreen } from './menusaves.js';
import { firstScreen } from './menufirst.js';
import { creditsScreen, newsScreen } from './menucredits.js';
const $ = (id) => document.getElementById(id),
  few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
const ALONE = 40, // seconds before it starts to amuse itself
  WORDS = ['b-cont', 'b-new', 'b-play', 'b-how', 'b-lard', 'b-opt', 'b-more', 'b-saves', 'b-marks', 'b-recs', 'b-how2', 'b-about', 'b-cred', 'b-less']; // prettier-ignore
export class Front {
  // c: everything menu.js was given, and what only this needs. See where it is made
  constructor(menu, c) {
    Object.assign(this, { menu, c, idle: 0, att: null, n: 0, more: false, last: null });
    document.body.append(el('style', '', CSS));
    menu.add('play', playScreen(this));
    menu.add('hunt', huntScreen(this));
    menu.add('saves', savesScreen(this));
    menu.add('first', firstScreen(this));
    menu.add('credits', creditsScreen(this));
    menu.add('news', newsScreen(this));
    // somebody has opened the page and not touched it yet. It is asked once for a page, however many times the game starts again in it
    this.waiting = !c.shell.frontTouched;
    for (const id of WORDS) this.word($(id));
    const on = (id, f) => ($(id).onclick = () => (c.A.start(), c.A.play('ok'), f()));
    on('b-new', () => this.fresh());
    on('b-cont', () => (c.store.get().run ? c.cont() : this.home()));
    on('b-play', () => menu.open('play'));
    on('b-more', () => this.turn(true));
    on('b-less', () => this.turn(false));
    on('b-how', () => menu.open('how'));
    on('b-how2', () => menu.open('how'));
    on('b-recs', () => menu.open('records'));
    on('b-saves', () => menu.open('saves'));
    on('b-old', () => menu.open('saves', { mode: 'in' }));
    on('b-about', () => menu.open('news'));
    on('b-ver', () => menu.open('news'));
    on('b-cred', () => menu.open('credits'));
    const wake = (e) => this.touched(e);
    addEventListener('keydown', wake, true);
    // a tap that began on nothing must not end on whichever word has turned up under it
    addEventListener('pointerdown', (e) => (this.eat = wake(e)), true);
    addEventListener(
      'click',
      (e) => {
        if (!this.eat || !e.isTrusted) return;
        this.eat = false;
        e.stopImmediatePropagation();
        e.preventDefault();
      },
      true,
    );
    addEventListener('pointerdown', (e) => menu.on && menu.d.mouse && menu.d.mouse(e));
    addEventListener('pointermove', () => (this.idle = 0), { passive: true });
    addEventListener('resize', () => (this.gapK = ''));
  }
  // a press that somebody really made is a cut first, and does what it does when the halves have parted
  word(b) {
    b.className = 'word';
    b.addEventListener(
      'click',
      (e) => {
        if (b.dataset.done) return void delete b.dataset.done;
        if (!e.isTrusted && !this.menu.real) return;
        this.menu.real = 0;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (this.menu.cutting) return;
        this.last = b.id;
        this.c.swing();
        this.menu.cut(b, () => ((b.dataset.done = 1), b.click()));
      },
      true,
    );
  }
  // ------------------------------------------------------------ the words. s: the save. Gives back which of them you are on to begin with
  titled(s = this.c.store.get()) {
    const { c, menu } = this,
      r = c.mendRun(s.run && structuredClone(s.run)),
      old = !!s.tutDone,
      been = old && this.been,
      n = homes(c.shore.S, c.led()).length,
      show = (id, v) => ($(id).hidden = !v);
    show('b-cont', r || been);
    show('b-play', old && modes(this).filter((m) => m.go).length > 1);
    show('b-how', !old && menu.S.how);
    show('b-lard', old && s.led);
    show('b-more', old);
    show('b-recs', been && menu.S.records);
    show('b-how2', menu.S.how);
    show('t-foot', !old);
    $('b-new').firstChild.textContent = old ? 'New hunt' : 'Start';
    const ds = (id, t) => ((c.tx($(id), t)), ($(id).hidden = !t)); // prettier-ignore
    ds('b-new-d', old && !been ? 'By way of the shore' : '');
    ds(
      'b-cont-d',
      !r
        ? n
          ? `The shore, where ${n} ${n === 1 ? 'lives' : 'live'}`
          : 'The shore'
        : r.road
          ? `Along the coast, ${roadName(r)}`
          : `${r.upper ? c.upper.name(r) : FLOORS[r.floor].name}, ${few(r.deaths, 'death')}`,
    );
    c.ship.title(s);
    $('b-more').classList.toggle('new', !!c.ship.news);
    $('b-about').classList.toggle('new', !!c.ship.news);
    this.turn(false, true);
    $('t-words').classList.toggle('few', !old);
    $('title').classList.toggle('press', this.waiting);
    $('t-press').hidden = !this.waiting;
    this.idle = 0;
    this.gapK = '';
    return '#' + (this.at = r || been ? 'b-cont' : 'b-new');
  }
  // six words, or the other six
  turn(more, quiet) {
    this.more = more;
    $('t-words').hidden = more;
    $('t-more').hidden = !more;
    this.gapK = '';
    [...(more ? $('t-more') : $('t-words')).children].filter((b) => !b.hidden).forEach((b, i) => b.style.setProperty('--i', i));
    if (quiet) return;
    this.slide();
    if (this.c.I.device !== 'touch')
      (more ? $('t-more').querySelector('.word:not([hidden])') : $('b-more')).focus({ preventScroll: true });
  }
  slide() {
    const p = $('title');
    p.classList.remove('in');
    void p.offsetWidth;
    if (!this.c.still()) p.classList.add('in');
  }
  // ------------------------------------------------------------ the first press of all, and any press while it is amusing itself
  touched(e) {
    this.idle = 0;
    if (this.att) {
      this.waiting = false;
      this.c.shell.frontTouched = 1;
      this.c.A.start();
      this.home0();
      if (e) (e.preventDefault(), e.stopPropagation());
      return true;
    }
    if (!this.waiting || this.c.panel() !== 'title') return false;
    this.skip();
    this.c.A.start();
    this.c.A.play('ok');
    this.slide();
    this.hush = performance.now() + 220; // and that press was only that
    return true;
  }
  skip() {
    this.waiting = false;
    this.c.shell.frontTouched = 1;
    $('title').classList.remove('press');
    $('t-press').hidden = true;
    this.gapK = '';
    // in a moment, so that a press of Enter does not also land on it; and not if they have gone somewhere already
    setTimeout(() => {
      const a = document.activeElement;
      if (this.c.I.device === 'touch' || this.c.panel() !== 'title' || (a && a.classList.contains('word'))) return;
      $(this.at).focus({ preventScroll: true });
    }, 60);
  }
  // ------------------------------------------------------------ setting out
  // the second word. Somebody new begins. Somebody who has been home chooses; anybody in between goes by way of the shore
  fresh() {
    const s = this.c.store.get();
    if (!s.tutDone) return this.met() ? this.c.begin() : this.menu.open('first');
    if (!this.been) return this.home();
    this.menu.open('hunt');
  }
  // has there ever been a hunt that came home? Then the shore is somewhere to go back to
  get been() {
    return this.c.homes() > 0 || Object.keys(this.c.led().m).length > 0;
  }
  home(then, via) {
    this.then = then || null;
    if (via) this.c.ring.via = via; // so that you are standing beside it
    this.leave(() => this.c.home({ from: then ? 'ring' : 'new' }));
  }
  // which waters. One way in, for whoever asks
  deep(k) {
    this.c.opt.diff = k;
    this.c.saveOpt();
  }
  get modes() {
    return modes(this);
  }
  // has this machine ever been shown what is in its hands?
  met() {
    const S = this.c.shell.saves;
    return this.known || [0, 1, 2].some((n) => S.gist(n) || (S.read(n) || {}).frontFirst);
  }
  // the page stays up until the screen is covered, and nothing on it can be pressed meanwhile
  leave(f) {
    if (this.menu.on) this.menu.going = 1;
    f();
  }
  // ------------------------------------------------------------ every frame. i: what is being pressed
  frame(dt, i) {
    const { menu } = this,
      p = this.c.panel(),
      up = this.c.mode();
    if (this.stir && !p) {
      this.stir = 0;
      if (up === 'shore' && this.c.shore.on) this.c.shore.build();
    }
    if (up === 'shore' && this.then && !p) {
      const f = this.then;
      this.then = null;
      f();
    }
    if (menu.cutting && p === 'title') this.quiet(i); // one word at a time
    if (this.hush > performance.now()) this.quiet(i);
    if (i.any && this.c.I.device === 'pad' && (this.att || this.waiting) && this.touched()) this.quiet(i);
    if (this.att) return this.attract(dt);
    if (menu.on && menu.d.frame && $('mn-ask').hidden && !menu.going) menu.d.frame(i);
    if (p === 'title') {
      if (this.on !== 'title' && this.on && this.last) this.titleBack();
      if (i.any) this.idle = 0;
      if (this.more && (i.back || i.pause)) {
        i.back = i.pause = false;
        this.turn(false);
      }
      const a = document.activeElement;
      if (a && a.classList.contains('word')) this.last = a.id;
      if (!document.hidden && !this.c.still() && up === 'title') this.idle += dt;
      if (this.idle > ALONE) this.start();
    } else this.idle = 0;
    this.on = p;
  }
  quiet(i) {
    i.ok = i.enter = i.back = i.pause = i.any = false;
    i.nav = null;
  }
  // somebody has come back from a page: whatever changed there is said, and they are on the word they left by
  titleBack() {
    const was = this.last,
      more = this.more;
    this.titled();
    if (more) this.turn(true, true);
    this.slide();
    const b = $(was);
    if (b && b.offsetParent && this.c.I.device !== 'touch') b.focus({ preventScroll: true });
  }
  // ------------------------------------------------------------ what the hero looks at, and where there is room to stand (scenes.js, title)
  get look() {
    if (this.c.panel() !== 'title' || this.waiting) return null;
    const h = document.querySelector('#title .word:hover'),
      a = h || (this.menu.cutting && $(this.last)) || document.activeElement;
    if (!a || !a.classList.contains('word') || !a.offsetParent) return null;
    if (this.lookAt !== a || this.lookK !== this.gapK) {
      const r = a.getBoundingClientRect();
      this.lookAt = a;
      this.lookK = this.gapK;
      this.lookP = [(r.right - Math.min(40, r.width / 3)) / innerWidth, (r.y + r.height / 2) / innerHeight];
    }
    return this.lookP;
  }
  // [middle x, middle y, width, height] of what is not covered, as parts of the window
  get gap() {
    const k = `${innerWidth},${innerHeight},${this.more},${this.waiting}`;
    if (k === this.gapK) return this.gapV;
    if (this.c.panel() !== 'title') return this.gapV || [0.66, 0.55, 0.6, 0.9];
    const up = innerWidth / innerHeight < 0.9,
      box = (this.more ? $('t-more') : $('t-words')).getBoundingClientRect(),
      a = $('title').querySelector('h1').getBoundingClientRect().bottom / innerHeight,
      b = box.top / innerHeight,
      r = Math.min(0.62, box.right / innerWidth);
    this.gapK = k;
    return (this.gapV = up
      ? [0.5, (a + b) / 2, 1, Math.max(0.12, b - a)]
      : [Math.max(0.69, Math.min(0.78, (r + 1) / 2)), 0.55, 1 - r, 0.9]);
  }
  // ------------------------------------------------------------ nobody is there: real fights, one after another, until somebody presses anything
  start(n = this.n) {
    const { c } = this,
      L = FIGHTS;
    for (let j = 0; j < L.length; j++) {
      const f = L[(n + j) % L.length],
        d = unpack(f.code),
        good = d.sorry ? null : check(d);
      if (!good || !good.ok) continue; // the rules have changed since. Never show anybody a fight that does not agree with itself
      this.n = (n + j + 1) % L.length;
      this.att = { t: 0, end: d.n / 60 };
      return c.wipe(() => this.att && this.play(d, good, f.at));
    }
    this.idle = -1e9; // there are none left that work
  }
  play(d, good, at) {
    const { c } = this,
      { ring, A } = c;
    if (!this.over) {
      this.over = el('div');
      this.over.id = 't-att';
      this.over.append($('title').querySelector('h1').cloneNode(true), el('p', 'd', 'Press anything'));
      document.body.append(this.over);
      this.vol = { ...A.vol };
      Object.assign(A.vol, { sfx: A.vol.sfx * 0.4, voice: 0 }); // it is only talking to itself
      A.setVol();
    }
    document.body.dataset.attract = 1;
    ring.show.shut();
    ring.close();
    c.stage.stop();
    ring.show.open(d, { peek: 1, good, back: () => this.next() });
    if (ring.show.box) (ring.show.box.remove(), (ring.show.box = null));
    c.world.set(...at);
    A.music('title', 0);
    this.att.on = 1;
  }
  next() {
    this.att && this.start();
  }
  attract() {
    if (document.hidden || this.c.still()) this.home0();
  }
  // at once, and everything where it was
  home0() {
    const { c } = this;
    if (!this.att) return;
    this.att = null;
    delete document.body.dataset.attract;
    if (this.over) this.over.remove();
    this.over = null;
    if (this.vol) (Object.assign(c.A.vol, this.vol), c.A.setVol());
    this.vol = null;
    c.ring.show.shut();
    c.ring.close();
    c.uncover();
    c.title();
    this.slide();
    this.hush = performance.now() + 220;
  }
}
