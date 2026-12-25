// The menus: one place they all live, so that they all work the same way. A screen is a line in a table: menu.add('larder', { ... }) and menu.open('larder').
//   name    what it says at the top: a word or f(arg)          sub     a short line beside it: f(tab, arg)
//   field   the colour of the place behind it (FIELDS in menustand.js), or f(tab, arg)
//   leaf    how much of the screen the paper takes: slim, half (left out), wide, full, none, or a function. spare: slim if there is room for that
//   tabs    f(arg) => [{ id, name, n (a small number), fresh (a dot) }]. Leave it out if there is only one page
//   body    f(box, tab, arg, menu): fill it. Called again by menu.draw(), which keeps your place
//   view    f(k, tab, arg) => who stands there (menustand.js). k is data-k of whatever is picked. Return undefined to leave them as they are
//   foot    f(tab, arg) => [['tech', 'Turn the page', fn], ...]: more than the usual, along the bottom. tech and swap are buttons on everything
//   every   f(dt, i, menu): once a frame while it is on top. Put out whatever it takes from i, and nothing else will see it
//   out     f(): it has been closed (not only covered)          back    f() => true if it dealt with back itself
//   world   true, or f(tab, arg): the clear part shows the game as it is, moved over to where there is room, and nobody has to stand in for anybody
//   esc     what going back is called on this one, if it is not back
//   backId  what the button that goes back is called in the page, for whoever looks for it by name
//   stay    true: there is no going back from it, only on
//   hold    true: for a third of a second it does not listen, because whoever is there was in the middle of hitting something
// Buttons in a body: give each a data-k that is its own name. Use word(), row(), tile(), fact(), bar(), btn() here before making anything new.
import { Stand } from './menustand.js';
import CSS from './menu.css';
export const $ = (id) => document.getElementById(id);
export const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
// for a page with little on it: the picture has the room, where there is room to spare
export const spare = () => (innerHeight > 600 && innerWidth > innerHeight ? 'slim' : 'half');
const val = (f, ...a) => (typeof f === 'function' ? f(...a) : f);
export class Menu {
  // c: R, A, I, show, panel, still, dress, opt
  constructor(c) {
    this.c = c;
    this.S = {};
    this.stack = [];
    this.wait = [];
    this.stand = new Stand({ dress: c.dress, still: c.still });
    document.body.append(el('style', '', CSS)); // after ui.css, which would otherwise have the last word
    const p = (this.p = el('section', 'panel'));
    p.id = 'menu';
    p.innerHTML =
      '<div id="mn-win" aria-hidden="true"></div><i id="mn-e1"></i><i id="mn-e2"></i><div id="mn-leaf"><div id="mn-h"><h2 id="mn-t"></h2><p id="mn-s"></p></div><div id="mn-tabs" role="tablist"></div><div id="mn-b"></div></div><div id="mn-f"></div><div id="mn-ask" hidden></div>';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-modal', 'true');
    p.setAttribute('aria-labelledby', 'mn-t');
    document.body.append(p);
    p.addEventListener('focusin', () => this.seen());
    // whoever was pointed at last stays there, or nobody could go over with the mouse to have a look at them
    p.addEventListener('pointerover', (e) => {
      const q = e.pointerType === 'mouse' && e.target.closest('[data-k]');
      if (q) this.seen(q);
    });
    // turn whoever it is round with a thumb
    const w = $('mn-win');
    let at = null;
    w.addEventListener('pointerdown', (e) => (at = e.clientX));
    addEventListener('pointerup', () => (at = null));
    addEventListener('pointermove', (e) => {
      if (at == null || !this.on) return;
      this.stand.turn((e.clientX - at) * 0.03);
      at = e.clientX;
    });
  }
  add(id, d) {
    this.S[id] = { id, ...d };
  }
  get on() {
    return this.c.panel() === 'menu';
  }
  get top() {
    return this.stack[this.stack.length - 1];
  }
  get d() {
    return this.top && this.S[this.top.id];
  }
  get tab() {
    return this.top && this.top.tab;
  }
  // tab: which page to open at. On top of whatever is open; back() goes down again
  open(id, arg, tab) {
    if (!this.on) {
      this.from = this.c.panel();
      this.going = 0;
      this.stack = [];
      this.stand.shut(); // whoever was there last time may have changed since
    } else this.keep();
    this.stack.push({ id, arg, tab: tab || null });
    this.turnTo();
  }
  turnTo() {
    this.c.show('menu');
    this.draw(true);
    this.p.classList.remove('in');
    void this.p.offsetWidth;
    if (!this.c.still()) this.p.classList.add('in');
  }
  keep() {
    const t = this.top,
      a = document.activeElement;
    if (t) Object.assign(t, { k: (a && a.dataset && a.dataset.k) || this.was, y: $('mn-b').scrollTop });
  }
  back() {
    if (!this.on) return false;
    if (!$('mn-ask').hidden) return (this.no && this.no(), true);
    if (this.d.stay) return true;
    if (this.d.back && this.d.back()) return true;
    this.c.A.play('ui');
    const was = this.stack.pop();
    if (this.S[was.id].out) this.S[was.id].out(was.arg);
    // closing it may have opened something else
    if (this.c.panel() !== 'menu') return true;
    if (this.stack.length) this.turnTo();
    else this.shut();
    return true;
  }
  // the clear part is the game itself
  get world() {
    return this.on && !!this.d && !!val(this.d.world, this.tab, this.top.arg);
  }
  // all of it away, and back to what was there before
  shut(to = this.from) {
    this.stack.reverse().forEach((t) => this.S[t.id].out && this.S[t.id].out(t.arg));
    this.stack = [];
    this.stand.shut();
    this.c.show(to || null);
  }
  tabs() {
    return val(this.d.tabs, this.top.arg) || [];
  }
  turn(d) {
    const L = this.tabs();
    if (L.length < 2) return;
    this.to(L[(L.findIndex((t) => t.id === this.tab) + d + L.length) % L.length].id, true);
  }
  to(id, stay) {
    if (id === this.tab) return;
    Object.assign(this.top, { tab: id, k: null, y: 0 });
    this.c.A.play('swing', { w: 'needle', n: 0 });
    this.draw(true);
    if (stay) (this.first() || $('mn-tabs').querySelector('[aria-selected=true]')).focus({ preventScroll: true });
  }
  first() {
    return $('mn-b').querySelector('[data-first]') || $('mn-b').querySelector('button,input,select');
  }
  // puts the page together again, and you where you were on it. fresh: it is another page
  draw(fresh) {
    const d = this.d,
      t = this.top,
      L = this.tabs(),
      A = t.arg,
      box = $('mn-b');
    if (!fresh) this.keep();
    if (L.length && !L.some((q) => q.id === t.tab)) t.tab = L[0].id;
    this.p.dataset.leaf = val(d.leaf, t.tab, A) || 'half';
    this.p.dataset.screen = t.id;
    this.stand.field(val(d.field, t.tab, A) || 'sea');
    $('mn-t').textContent = val(d.name, A);
    $('mn-s').textContent = val(d.sub, t.tab, A) || '';
    $('mn-tabs').replaceChildren(
      ...L.map((q) => {
        const b = el('button', q.fresh ? 'new' : '', q.name);
        if (q.n != null) b.append(el('i', '', q.n));
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', q.id === t.tab);
        b.dataset.tab = q.id;
        b.tabIndex = q.id === t.tab ? 0 : -1;
        b.onclick = () => this.to(q.id, this.c.I.device !== 'touch');
        return b;
      }),
    );
    const on = $('mn-tabs').querySelector('[aria-selected=true]');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    box.replaceChildren();
    d.body(box, t.tab, A, this);
    box.scrollTop = t.y || 0;
    this.foot();
    this.was = null;
    const f = (t.k && box.querySelector(`[data-k="${CSS_(t.k)}"]`)) || this.first() || on; // with nothing on it to press, the name of the page
    if (this.c.I.device !== 'touch' && f) f.focus({ preventScroll: true });
    if (d.near && f && !t.y) f.scrollIntoView({ block: 'nearest' }); // the first of them that can be chosen may be the third, on a short screen
    this.seen(f);
    this.fit();
  }
  foot() {
    const { I } = this.c,
      dev = I.device,
      f = $('mn-f'),
      key = (s, t, fn, c) => {
        const b = el('button', c || '');
        if (s) b.append(el('kbd', '', s));
        b.append(t);
        b.onclick = fn;
        b.tabIndex = -1;
        return b;
      },
      L = I.LABEL[dev],
      down = key(dev === 'kb' ? 'Esc' : dev === 'pad' ? L.back : '', this.d.esc || (this.stack.length > 1 || this.from ? 'Back' : 'Close'), () => this.back()), // prettier-ignore
      more = (this.more = val(this.d.foot, this.tab, this.top.arg) || []);
    f.replaceChildren(
      ...(this.d.stay ? [] : [down]),
      ...(dev !== 'touch' && this.tabs().length > 1
        ? [key(dev === 'kb' ? '[ ]' : I.TURN(), 'Turn the page', () => this.turn(1))]
        : []),
      ...more.map(([a, t, fn]) => key(dev === 'touch' ? '' : a === 'tech' ? (dev === 'kb' ? 'T' : L.mtech) : dev === 'kb' ? 'R' : L.mswap, t, () => (fn(), this.c.A.play('ui')))), // prettier-ignore
    );
    if (this.d.backId) down.id = this.d.backId;
    // and at both ends of the names of the pages, the two that turn them
    const T = $('mn-tabs').dataset,
      two = dev === 'pad' && this.tabs().length > 1;
    T.l = two ? I.picOf(4) : '';
    T.r = two ? I.picOf(5) : '';
    this.fdev = dev;
  }
  // whatever is picked decides who is standing there
  seen(e) {
    const a = e || document.activeElement,
      k = a && a.dataset ? a.dataset.k : null;
    if (!this.on || !this.d) return;
    if (k === this.was && this.was != null) return;
    this.was = k;
    if (!this.d.view) return;
    const v = this.d.view(k, this.tab, this.top.arg);
    if (v !== undefined) this.stand.look(v);
  }
  look(v) {
    this.stand.look(v);
  }
  // where on the screen there is no paper
  fit() {
    const w = innerWidth,
      h = innerHeight,
      up = w / h < 0.9,
      leaf = this.p.dataset.leaf;
    if (up) {
      const t = { slim: 0.46, half: 0.33, wide: 0.24, full: 0.2, none: 0.6 }[leaf];
      this.stand.win = [0.5, t / 2 + 0.02, 0.96, t];
    } else {
      const l = { slim: 0.46, half: 0.6, wide: 0.76, full: 1.1, none: 0.42 }[leaf];
      this.stand.win = [Math.min(0.94, l + (1 - l) / 2 + 0.01), 0.49, Math.max(0.16, 1 - l - 0.02), 0.9];
    }
  }
  // every frame that a menu is open. i: what is being pressed. dt: real seconds, because the game's own have stopped
  frame(dt, i) {
    for (const w of [...this.wait]) if ((w.t -= dt) <= 0) ((this.wait = this.wait.filter((q) => q !== w)), w.f());
    // something else has been shown instead (a fight, the shore): nobody is standing here any more
    if (!this.on) {
      if (this.stack.length && (this.going || !this.c.panel())) (this.stack.reverse().forEach((t) => this.S[t.id].out && this.S[t.id].out(t.arg)), (this.stack = []), this.stand.shut()); // prettier-ignore
      this.going = 0;
      return;
    }
    if (this.fdev !== this.c.I.device) this.foot();
    if (this.going) return; // on the way out: the page stays up until the screen is covered
    if (i.back || i.pause) {
      i.back = i.pause = false;
      return void this.back();
    }
    if (!$('mn-ask').hidden) return;
    if (this.d.every && (this.d.every(dt, i, this), !this.on)) return;
    if (i.tab) this.turn(i.tab);
    if (i.key === 'KeyT' || (this.c.I.device === 'pad' && i.tech)) this.more[0] && this.more.find((m) => m[0] === 'tech')?.[2]();
    if (i.key === 'KeyR' || (this.c.I.device === 'pad' && i.swap)) this.more[0] && this.more.find((m) => m[0] === 'swap')?.[2]();
    if (Math.abs(i.turn || 0) > 0.25) this.stand.turn(i.turn * dt * 26);
    this.fit();
  }
  // the game's own camera, looking a little to one side, so that what matters is not behind the paper
  aside(cam) {
    if (!this.world) return void (cam.view && cam.view.enabled && cam.clearViewOffset());
    const w = innerWidth,
      h = innerHeight,
      [x, y, ww, wh] = this.stand.win,
      [ax, ay, dx, dy] = (this.c.aim && this.c.aim()) || [0.5, 0.5, 0, 0], // where on the screen it would have been, if there were no paper, and how big
      z = Math.max(0.58, Math.min(0.86, (ww * 0.62) / (dx || 0.01), (wh * 0.5) / (dy || 0.01))); // far enough back for both of them, and their legs
    cam.setViewOffset(w * z, h * z, (ax * z - x) * w, (ay * z - y) * h, w, h);
  }
  // quiet: how long nobody has touched anything. They hold still in the end, and then there is nothing to draw
  draw3(dt, quiet = 0) {
    // unless it is something to watch: a fight that shows how, a tune, everybody taking a bow
    if (this.d.every || (this.stand.v && this.stand.v.make)) quiet = 0;
    const k = Math.max(0, Math.min(1, (18 - quiet) / 2));
    if (!k && this.slept) return;
    this.slept = !k;
    dt *= k;
    this.stand.frame(dt, innerWidth, innerHeight);
    this.stand.render(this.c.R);
  }
  // the next press comes from a pad or a key, and counts as a real one
  hand() {
    this.real = 1;
  }
  later(f, s) {
    if (s <= 0) return f();
    this.wait.push({ t: s, f });
  }
  // ------------------------------------------------------------ what a page is made of
  bind(b, k, f, o = {}) {
    if (k != null) b.dataset.k = k;
    if (o.first) b.dataset.first = 1;
    if (o.id) b.id = o.id;
    if (o.no) (b.classList.add('no'), b.setAttribute('aria-disabled', 'true'));
    if (o.fresh) b.classList.add('new');
    if (o.on != null) b.setAttribute('aria-pressed', !!o.on);
    b.onclick = (e) => {
      if (this.going) return;
      this.c.A.start();
      if (o.no) return void this.c.A.play(o.snd || 'ui');
      if (!o.cut) this.c.A.play(o.snd || 'ui');
      f && f(e, b);
    };
    return b;
  }
  // one big word. Picking it cuts it in two, and what it does happens when the halves have parted. o: small (a line under it), no, first, id, quick
  word(k, t, f, o = {}) {
    const b = el('button', 'word' + (o.c ? ' ' + o.c : ''), t);
    if (o.small) b.append(el('small', '', o.small));
    if (o.bare) return this.bind(b, k, f, o); // not cut at all: it is gone before you would see it
    // quick: it does what it does at once, and the halves fall over the top of it. A press by a script does not wait either
    return this.bind(b, k, (e) => this.cut(b, f, o.quick || !(e.isTrusted || this.real)), { ...o, cut: 1 });
  }
  words(...L) {
    const b = el('div', 'words');
    b.append(...L.filter(Boolean));
    return b;
  }
  // through anything with words on it. Nothing else can be picked until it is done
  cut(b, then, now) {
    if (this.cutting) return;
    this.real = 0;
    const at = () => (this.on ? this.top : null),
      was = at();
    const { A } = this.c,
      r = b.getBoundingClientRect();
    A.play('swing', { w: 'drowned', n: 1 });
    if (this.c.still() || !r.width) return void (A.play('ui'), then && then());
    A.play('heavy');
    this.cutting = now ? 0 : 1;
    const st = getComputedStyle(b),
      z = b.currentCSSZoom || 1, // it may have been made bigger than it says (options.js fit)
      home = b.closest('.panel:not(#menu)') || document.body, // where whatever makes it look as it does still applies
      L = ['a', 'b'].map((c) => {
        const q = b.cloneNode(true);
        q.className += ' halfword ' + c;
        // what it was wearing may have been its own, by name
        if (home !== document.body)
          ((q.style.background = st.backgroundColor),
            q.style.setProperty('--pc', st.getPropertyValue('--pc')),
            q.style.setProperty('color', st.color, 'important'));
        q.removeAttribute('id');
        q.tabIndex = -1;
        q.setAttribute('aria-hidden', 'true');
        q.style.cssText += `;left:${r.x / z}px;top:${r.y / z}px;width:${r.width / z}px;height:${r.height / z}px;font:${st.font};padding:${st.padding};zoom:${z}`; // prettier-ignore
        return q;
      }),
      s = el('i', 'slashline');
    s.style.cssText = `left:${r.x - 60}px;top:${r.y + r.height * 0.52 - 6}px;width:${r.width + 170}px;rotate:${(-Math.atan2(r.height * 0.28, r.width) * 180) / Math.PI}deg`;
    b.classList.add('halved');
    home.append(...L, s);
    if (now) then && then();
    else
      this.later(() => {
        this.cutting = 0;
        // somebody has gone back in the meantime, and it is not to happen to them somewhere else
        if (then && !this.c.wiping() && at() === was && (was || b.isConnected)) then();
      }, 0.24);
    this.later(() => ([...L, s].forEach((q) => q.remove()), b.classList.remove('halved')), 0.32);
  }
  row(k, name, more, side, f, o = {}) {
    const b = el(f ? 'button' : 'div', 'mrow'),
      l = el('div');
    l.append(el('b', '', name));
    if (more) (l.append(el('br')), l.append(el('span', '', more)));
    b.append(l);
    if (side instanceof Node) b.append(side);
    else if (side != null) b.append(el('em', '', side));
    return f ? this.bind(b, k, f, o) : (o.no && b.classList.add('no'), b);
  }
  rows(...L) {
    const b = el('div', 'mrows');
    b.append(...L.filter(Boolean));
    return b;
  }
  // a strip cut from the paper: a picture on a colour, a name, and a line or two. For whatever is one of a few and leads somewhere at once. o: col, tag, and what bind takes
  slab(k, svg, name, lines, f, o = {}) {
    const b = el('button', 'mslab');
    if (o.col) b.style.setProperty('--sc', o.col);
    if (svg) b.append(svg);
    const t = el('div');
    t.append(el('b', '', name), ...lines.filter(Boolean).map((s, i) => (s instanceof Node ? s : el(i ? 'span' : 'em', '', s))));
    b.append(t);
    return this.bind(b, k, f, o);
  }
  tile(k, name, svg, f, o = {}) {
    const b = el('button', 'mtile');
    if (svg) b.append(svg);
    b.append(name);
    return this.bind(b, k, f, o);
  }
  tiles(...L) {
    const b = el('div', 'mtiles');
    b.append(...L.filter(Boolean));
    return b;
  }
  btn(k, t, f, o = {}) {
    return this.bind(el('button', 'mbtn' + (o.c ? ' ' + o.c : ''), t), k, f, o);
  }
  line(...L) {
    const b = el('div', 'mline');
    b.append(...L.filter(Boolean));
    return b;
  }
  fact(n, t) {
    const b = el('div', 'mfact');
    b.append(el('b', '', n), el('span', '', t));
    return b;
  }
  facts(...L) {
    const b = el('div', 'mfacts');
    b.append(...L.filter(Boolean));
    return b;
  }
  bar(u) {
    const b = el('div', 'mbar'),
      i = el('i');
    i.style.transform = `scaleX(${Math.max(0, Math.min(1, u))})`;
    b.append(i);
    return b;
  }
  h(t) {
    return el('h3', '', t);
  }
  // are you sure? yes and no are what the buttons say. Whichever is safe is picked first
  ask(title, text, yes, no, f) {
    const q = $('mn-ask'),
      b = el('div'),
      was = document.activeElement,
      end = (g) => () => {
        q.hidden = true;
        this.no = null;
        was && was.isConnected && this.c.I.device !== 'touch' && was.focus({ preventScroll: true });
        g && g();
      },
      N = this.btn(null, no, end(), { first: 1 });
    this.no = end();
    b.append(el('h2', '', title), el('p', '', text), this.line(N, this.btn(null, yes, end(f), { c: 'yes' })));
    q.replaceChildren(b);
    q.hidden = false;
    if (this.c.I.device !== 'touch') N.focus({ preventScroll: true });
  }
}
const CSS_ = (s) => String(s).replace(/["\\]/g, '\\$&');
