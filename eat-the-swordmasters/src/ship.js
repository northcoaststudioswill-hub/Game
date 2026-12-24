// The front of the game, and what is kept of it. main.js makes one of these and tells it: title, over, home, event, tick, back.
// Saves are shipsaves.js (made by shipshell.js, before anything else), marks are shipmarks.js, words are shipwords.js.
import * as M from './shipmarks.js';
import { gist } from './shipsaves.js';
import { VERSION } from './shipwords.js';
export const WHICH = ['The first', 'The second', 'The third'],
  few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
const $ = (id) => document.getElementById(id),
  el = (t, c, s) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (s != null) e.textContent = s;
    return e;
  },
  P = () => window.__ship;
export const span = (s) => {
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} m` : `${m} m`;
};
export const ago = (t, now = Date.now()) => {
  if (!t) return '';
  const d = new Date(t),
    n = new Date(now),
    days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); // prettier-ignore
  if (now - t < 90e3) return 'just now';
  if (now - t < 36e5) return few(Math.round((now - t) / 6e4), 'minute') + ' ago';
  if (days <= 0) return 'earlier today';
  if (days === 1) return 'yesterday';
  if (days < 14) return few(days, 'day') + ' ago';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
};
const CSS = `
#t-foot button{min-height:44px;padding:4px;font-size:15px;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}#t-foot button:is(:hover,:focus-visible){color:var(--cream);background:var(--ink);text-decoration:none}#t-foot i{font-style:normal;background:var(--gold);padding:1px 7px;margin-left:7px;display:inline-block;color:var(--ink)}
#t-note{background:var(--gold);font-weight:600;font-size:15px;line-height:1.35;padding:9px 14px 10px;max-width:460px;display:flex;gap:6px 14px;align-items:center;flex-wrap:wrap;outline:2px solid var(--ink)}#t-note span{flex:1 1 200px}#t-note button{font-weight:700;min-height:44px;padding:4px 12px;background:var(--ink);color:var(--cream)}
#marks.panel{align-items:center;justify-content:center;background:var(--scrim)}.sheet .top{position:sticky;top:0;z-index:2;background:var(--cream);display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 0 10px}.sheet>.top::before{content:'';position:absolute;top:4px;height:2px;left:calc(4px - var(--pad));right:calc(4px - var(--pad));background:var(--ink)}#marks .sheet{padding-top:0;width:min(980px,100%)}
/* marks */
#mk-n{font-weight:700;font-size:17px;margin-right:auto;padding-top:6px}.mkg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#marks h3{margin:10px 0 0}.mkt{display:grid;grid-template-columns:58px minmax(0,1fr);background:#fff;box-shadow:inset 0 0 0 2.5px var(--ink);min-height:62px;align-items:center}.mkt svg{width:58px;height:100%;min-height:62px;padding:9px;background:var(--gold);fill:none;stroke:var(--ink);stroke-width:4;stroke-linejoin:round;stroke-linecap:round;border-right:2.5px solid var(--ink)}.mkt svg .mis{stroke:#fff;stroke-width:4.4;transform:translate(1.8px,1.5px)}.mkt div{padding:7px 12px 8px}.mkt b{display:block;font-size:16px;line-height:1.2;text-wrap:balance}.mkt span{font-size:14px;line-height:1.3;display:block}.mkt u{display:block;height:7px;margin-top:5px;background:color-mix(in srgb,var(--ink) 16%,#fff);text-decoration:none;max-width:200px}.mkt u i{display:block;height:100%;background:var(--ink)}
.mkt.no{background:none;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--ink) 45%,var(--cream))}.mkt.no svg{background:color-mix(in srgb,var(--ink) 9%,var(--cream));stroke:color-mix(in srgb,var(--ink) 50%,var(--cream));border-color:color-mix(in srgb,var(--ink) 45%,var(--cream))}.mkt.no svg .mis{display:none}.mkt.new{animation:stampd .3s cubic-bezier(.2,1.5,.4,1) both}@keyframes stampd{from{transform:scale(1.25) rotate(-3deg);opacity:0}}
/* one of them, as it happens */
#mk{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));z-index:30;pointer-events:none;width:max-content;max-width:min(420px,calc(100vw - 24px));transform:translate(-50%,-140%);opacity:0;transition:transform .3s cubic-bezier(.2,1.3,.4,1),opacity .2s}#mk.on{transform:translate(-50%,0);opacity:1}#mk .mkt{outline:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink)}#mk small{display:block;font-size:13px;font-weight:700}body[data-still] #mk{transform:translate(-50%,0)}
@media(max-width:760px){.mkg{grid-template-columns:minmax(0,1fr)}#mk{top:max(8px,env(safe-area-inset-top))}}
@media(max-height:480px){#marks .sheet{max-height:calc(96vh/var(--ts,1))}.sheet .top{padding:12px 0 6px}#marks .top{padding:9px 0 4px}}
@media(prefers-reduced-motion:reduce){.mkt.new{animation:none}}`;

export class Ship {
  // c: store, led, setLed, show, panel, device, glyph, screen(id, arg): menu.open, wipe, A, say, still, has, run, busy() (is a fight on?)
  constructor(c) {
    this.c = c;
    this.s = P().saves;
    P().version = VERSION;
    this.queue = [];
    this.t = 0; // seconds since they were last written down
    document.head.append(el('style', '', CSS));
    const box = (id, h, more = '') => {
      const e = el('section', 'panel');
      e.id = id;
      e.innerHTML = `<div class="sheet"><div class="top"><h2 id="${id}-t">${h}</h2>${more}<button class="btn" id="${id}-b">Back</button></div></div>`;
      e.setAttribute('role', 'dialog');
      e.setAttribute('aria-modal', 'true');
      e.setAttribute('aria-labelledby', id + '-t');
      document.body.append(e);
      $(id + '-b').onclick = () => this.back();
      return e.firstChild;
    };
    box('marks', 'Marks', '<span id="mk-n"></span>').insertAdjacentHTML('beforeend', '<div id="mk-l"></div>');
    const toast = el('div', '');
    toast.id = 'mk';
    toast.setAttribute('aria-hidden', 'true');
    document.body.append(toast);
  }
  btn(c, s, f, o = {}) {
    const b = el('button', c, s);
    b.onclick = (e) => {
      this.c.A.start();
      this.c.A.play(o.snd || 'ui');
      f(e, b);
    };
    if (o.id) b.id = o.id;
    if (o.first) b.dataset.first = 1;
    return b;
  }
  get led() {
    return this.c.led().ship;
  }
  set(p) {
    this.c.setLed({ ship: { ...this.led, ...p } });
  }
  // ------------------------------------------------------------ the title
  title(s) {
    const g = gist(s),
      n = this.s.note,
      known = !!g;
    $('b-marks').hidden = !(known && this.c.has('marks'));
    $('b-saves-d').textContent = this.s.slot ? `You are ${WHICH[this.s.slot].toLowerCase()}` : '';
    $('b-saves-d').hidden = !this.s.slot;
    $('b-ver').textContent = `Version ${VERSION}`;
    this.news = known && s.led && this.led.seen !== VERSION && !!s.tutDone; // something has been written about that they have not read
    // one thing at a time, and only if there is something wrong
    const tell = (t, b, f) => {
      $('t-note').hidden = !t;
      if (t) $('t-note').replaceChildren(el('span', '', t), ...(b ? [this.btn('', b, f)] : []));
    };
    if (n && n.k === 'mended')
      tell(`Your save was damaged. This is how it was ${ago(n.at)}.`, 'All right', () => ((this.s.note = null), this.title(s)));
    else if (n)
      tell('What was kept here could not be read, and there was no copy. It has been put to one side.', 'All right', () => ((this.s.note = null), this.title(s))); // prettier-ignore
    else if (!this.s.ok)
      tell(
        known
          ? 'This window will not keep anything once it is closed. Copy your save out before you go.'
          : 'This window will not keep anything once it is closed. You can copy your save out before you go.',
        known ? 'Copy it' : '',
        () => this.saves('out'),
      );
    else if (this.s.full)
      tell('There is no room left on this machine, so the last of it is not kept. Taking down a few pictures would do it.', 'Copy my save', () => this.saves('out')); // prettier-ignore
    else tell('');
  }
  open(id, first) {
    if (this.c.panel() !== id) this.from = this.c.panel();
    this.c.show(id, first);
  }
  // Escape, B, and the button. True if it was one of ours
  back() {
    const p = this.c.panel();
    if (p !== 'marks') return false;
    this.c.A.play('ui');
    this.c.show(this.from || null);
    if (this.from === 'title') this.title(this.c.store.get());
    return true;
  }
  // ------------------------------------------------------------ saves are menusaves.js. mode: null | 'out' | 'in'. n: which of them
  saves(mode = null, n = this.s.slot) {
    this.c.screen('saves', { mode, n });
  }
  // something under the game has changed, so it starts from the beginning again, without loading the page
  again() {
    this.t = 0;
    this.c.wipe(() => P().again());
  }
  // ------------------------------------------------------------ marks
  ctx(run = this.c.run()) {
    return M.context({ led: this.c.led(), run, ends: this.c.store.get().ends });
  }
  // has anything been done? Said out loud only once they have been shown what marks are
  look(run) {
    const s = this.c.store.get();
    if (!s.led || !s.tutDone) return;
    const S = this.led,
      got = M.check(S, this.ctx(run), Date.now());
    if (!got.length) return;
    this.set({ marks: S.marks, show: [...S.show, ...got.map((m) => m.id)] });
    if (!this.c.has('marks')) return;
    if (got.length > 3) return this.say({ pic: got[0].pic, name: `${got.length} marks, all at once` }, 'You had already done');
    got.forEach((m) => this.say(m));
  }
  say(m, head = 'Marked') {
    this.queue.push([m, head]);
    this.nudge();
  }
  tile(m, how) {
    const d = el('div', 'mkt'),
      t = el('div');
    if (how) t.append(el('small', '', how));
    t.append(el('b', '', m.name));
    d.append(this.c.glyph(m.pic), t);
    return d;
  }
  nudge() {
    if (!this.queue.length || this.c.busy()) return;
    const [m, head] = this.queue.shift(),
      e = $('mk');
    // one voice at a time (firstplay.js)
    this.c.air().put(
      'mk',
      head + m.name,
      3.6,
      () => {
        e.replaceChildren(this.tile(m, head));
        e.className = 'on';
        this.c.A.play('ok');
        this.c.say(`${head}: ${m.name}`);
      },
      () => (e.className = ''),
    );
  }
  marks() {
    const c = this.ctx(),
      S = this.led,
      fresh = new Set(S.show),
      has = (m) => S.marks[m.id] != null,
      line = (m) => {
        const got = has(m),
          [a, b] = M.far(c, m),
          d = this.tile(got || !m.hush ? m : { pic: null, name: 'Something else' }),
          t = d.lastChild;
        d.classList.toggle('no', !got);
        d.classList.toggle('new', got && fresh.has(m.id));
        t.append(el('span', '', got || !m.hush ? m.how : 'You will know when you have done it.'));
        if (!got && !m.hush && b > 1) {
          const u = el('u'),
            i = el('i');
          i.style.width = (a / b) * 100 + '%';
          u.append(i);
          u.setAttribute('role', 'img');
          u.setAttribute('aria-label', `${Math.floor(a)} of ${b}`);
          t.append(u);
        }
        return d;
      };
    $('mk-n').textContent = `${M.MARKS.filter(has).length} of ${M.MARKS.length}`;
    $('mk-l').replaceChildren(
      ...M.ROWS.flatMap((r, i) => {
        const g = el('div', 'mkg'),
          L = M.MARKS.filter((m) => m.row === i);
        // what you have, then what you could be doing, then what nobody will tell you about
        L.sort((a, b) => has(b) - has(a) || (a.hush || 0) - (b.hush || 0));
        g.append(...L.map(line));
        return [el('h3', '', r.name), g];
      }),
    );
    if (S.show.length) this.set({ show: [] });
    this.open('marks');
    $('marks').querySelector('.sheet').scrollTop = 0;
  }
  // ------------------------------------------------------------ what main.js tells it
  // every frame. dt: real seconds. playing: is there anybody there
  tick(dt, playing) {
    if (playing && dt < 0.5) this.t += dt;
    if (this.queue.length) this.nudge();
  }
  // write the time down. Never in the middle of a fight
  flush() {
    if (this.t < 1 || !this.c.store.get().led) return;
    this.set({ t: this.led.t + this.t, at: Date.now() });
    this.t = 0;
  }
  event(v) {
    if (v.k === 'clear' || v.k === 'kneel' || v.k === 'dead') this.look();
  }
  // a hunt is over, and its deeds are about to go into the record
  over(r, how) {
    if (how === 'won' && !r.deaths) r.deeds.feat_unfallen = 1;
  }
  home(fresh) {
    this.flush();
    this.look();
    if (fresh) {
      const n = Object.keys(this.led.marks).length;
      this.say({ pic: 'memory', name: n ? `Somebody has been counting. You have ${few(n, 'mark')}` : 'Somebody is counting what you do' }, 'In the menu, under Marks'); // prettier-ignore
    }
    this.s.backup();
  }
}
