// The front of the game, and what is kept of it. main.js makes one of these and tells it: title, over, home, event, tick, back.
// Saves are shipsaves.js (made by shipshell.js, before anything else), marks are shipmarks.js, words are shipwords.js.
/* global __LICENCES__, __SOUNDS__ */
import * as M from './shipmarks.js';
import { gist, fromText, SLOTS } from './shipsaves.js';
import { VERSION, MAKER, NEWS, NOTE, MADE, REST, SOUND } from './shipwords.js';
import { FLOORS } from './data.js';
const $ = (id) => document.getElementById(id),
  el = (t, c, s) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (s != null) e.textContent = s;
    return e;
  },
  P = () => window.__ship,
  WHICH = ['The first', 'The second', 'The third'],
  few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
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
#title{align-items:stretch}#title .in{justify-content:center;min-height:0}#title .row{gap:12px}#t-foot{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:center;width:max-content;max-width:100%;padding:0 10px;background:color-mix(in srgb,var(--cream) 86%,transparent)}
#t-foot button{min-height:44px;padding:4px;font-size:15px;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}#t-foot button:is(:hover,:focus-visible){color:var(--cream);background:var(--ink);text-decoration:none}#t-foot i{font-style:normal;background:var(--gold);padding:1px 7px;margin-left:7px;display:inline-block;color:var(--ink)}
#t-note{background:var(--gold);font-weight:600;font-size:15px;line-height:1.35;padding:9px 14px 10px;max-width:460px;display:flex;gap:6px 14px;align-items:center;flex-wrap:wrap;outline:2px solid var(--ink)}#t-note span{flex:1 1 200px}#t-note button{font-weight:700;min-height:44px;padding:4px 12px;background:var(--ink);color:var(--cream)}
:is(#saves,#marks,#about).panel{align-items:center;justify-content:center;background:var(--scrim)}.sheet .top{position:sticky;top:0;z-index:2;background:var(--cream);display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 0 10px}.sheet>.top::before{content:'';position:absolute;top:4px;height:2px;left:calc(4px - var(--pad));right:calc(4px - var(--pad));background:var(--ink)}#saves .sheet,#marks .sheet,#about .sheet{padding-top:0;width:min(980px,100%)}
/* saves */
#sv-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.slot{position:relative;background:#fff;padding:0 0 12px;display:grid;align-content:start;gap:2px;box-shadow:inset 0 0 0 2.5px var(--ink);transition:background .12s}.slot canvas{width:100%;aspect-ratio:4/3;display:block;border-bottom:3px solid var(--ink);background:#8fe3d2}.slot b{font:400 var(--h2)/1.15 Dela,Impact;margin:9px 12px 2px}.slot span{font-size:15px;line-height:1.35;margin:0 12px}.slot small{font-size:14px;margin:0 12px;opacity:.85}.slot[aria-pressed=true]{background:var(--gold);box-shadow:inset 0 0 0 4px var(--ink)}.slot em{position:absolute;left:0;top:10px;font-style:normal;font-weight:700;font-size:14px;background:var(--red);color:var(--cream);padding:3px 10px}.slot:hover:not([aria-pressed=true]){background:color-mix(in srgb,var(--gold) 30%,#fff)}
#sv-w{font-size:15px;font-weight:600;background:var(--gold);padding:8px 12px}#sv-x{display:grid;gap:10px}#sv-x textarea{width:100%;height:118px;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;background:#fff;color:var(--ink);border:2.5px solid var(--ink);border-radius:0;padding:9px;user-select:text;-webkit-user-select:text;touch-action:pan-y;resize:vertical;overflow-wrap:anywhere}#sv-x p{font-size:15px;text-wrap:pretty}#sv-x input[type=file]{position:absolute;width:1px;height:1px;opacity:0}
/* marks */
#mk-n{font-weight:700;font-size:17px;margin-right:auto;padding-top:6px}.mkg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#marks h3{margin:10px 0 0}.mkt{display:grid;grid-template-columns:58px minmax(0,1fr);background:#fff;box-shadow:inset 0 0 0 2.5px var(--ink);min-height:62px;align-items:center}.mkt svg{width:58px;height:100%;min-height:62px;padding:9px;background:var(--gold);fill:none;stroke:var(--ink);stroke-width:4;stroke-linejoin:round;stroke-linecap:round;border-right:2.5px solid var(--ink)}.mkt svg .mis{stroke:#fff;stroke-width:4.4;transform:translate(1.8px,1.5px)}.mkt div{padding:7px 12px 8px}.mkt b{display:block;font-size:16px;line-height:1.2;text-wrap:balance}.mkt span{font-size:14px;line-height:1.3;display:block}.mkt u{display:block;height:7px;margin-top:5px;background:color-mix(in srgb,var(--ink) 16%,#fff);text-decoration:none;max-width:200px}.mkt u i{display:block;height:100%;background:var(--ink)}
.mkt.no{background:none;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--ink) 45%,var(--cream))}.mkt.no svg{background:color-mix(in srgb,var(--ink) 9%,var(--cream));stroke:color-mix(in srgb,var(--ink) 50%,var(--cream));border-color:color-mix(in srgb,var(--ink) 45%,var(--cream))}.mkt.no svg .mis{display:none}.mkt.new{animation:stampd .3s cubic-bezier(.2,1.5,.4,1) both}@keyframes stampd{from{transform:scale(1.25) rotate(-3deg);opacity:0}}
/* one of them, as it happens */
#mk{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));z-index:30;pointer-events:none;width:max-content;max-width:min(420px,calc(100vw - 24px));transform:translate(-50%,-140%);opacity:0;transition:transform .3s cubic-bezier(.2,1.3,.4,1),opacity .2s}#mk.on{transform:translate(-50%,0);opacity:1}#mk .mkt{outline:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink)}#mk small{display:block;font-size:13px;font-weight:700}body[data-still] #mk{transform:translate(-50%,0)}
/* about */
#ab-t{background:none;gap:4px;width:100%}#ab-t button{background:color-mix(in srgb,var(--ink) 11%,var(--cream));flex:1 1 auto;text-align:center}#ab-t button[aria-pressed=true]{background:var(--ink);color:var(--cream)}#ab-x{display:grid;gap:12px;align-content:start;min-height:min(340px,46vh)}#ab-x h3{margin-top:4px}#ab-x h3 small{font:600 14px Familjen,sans-serif;margin-left:8px}#ab-x p{font-size:16px;text-wrap:pretty}#ab-x ul{padding:0;list-style:none;display:grid;gap:5px}#ab-x li{font-size:16px;padding-left:20px;position:relative}#ab-x li::before{content:'';position:absolute;left:1px;top:.5em;width:9px;height:9px;border-radius:50%;background:var(--red)}#ab-x dl{display:grid;gap:12px}#ab-x dt{font-weight:700}#ab-x dd{margin:0;font-size:16px;text-wrap:pretty}.md{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1.3fr);gap:4px 14px;padding:7px 0;border-top:2px solid var(--ink);font-size:15px}#ab-x summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}#ab-x summary:focus-visible{outline:4px solid var(--pink)}#ab-x pre{white-space:pre-wrap;font:13px/1.45 Familjen,sans-serif;overflow-wrap:anywhere}
@media(max-width:760px){#title .in{justify-content:flex-end}#title .row{gap:8px}#title .row>*{flex:1 1 27%;text-align:center;padding-left:8px;padding-right:8px}#title :is(#b-cont,#b-new){flex:1 1 40%;text-align:left;padding-left:14px}#title #b-rush{flex:1 1 100%;text-align:left;padding-left:14px}#title .seg{width:100%}#title .seg button{flex:1 1 auto;text-align:center}#sv-l{grid-template-columns:minmax(0,1fr);gap:8px}.slot{grid-template-columns:112px minmax(0,1fr);padding:0;min-height:88px;align-content:center;column-gap:0}.slot canvas{grid-row:1/5;height:100%;min-height:84px;object-fit:cover;border-bottom:0;border-right:3px solid var(--ink);aspect-ratio:auto}.slot b{margin:7px 10px 0}.slot small{margin-bottom:7px}.slot em{top:auto;bottom:6px}.mkg{grid-template-columns:minmax(0,1fr)}.md{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.md span:last-child{grid-column:1/3}#mk{top:max(8px,env(safe-area-inset-top))}}
@media(max-height:480px){#title.panel{padding-top:10px;padding-bottom:10px}#title .in{justify-content:flex-end;gap:8px;max-width:min(560px,66vw)}#title h1{font-size:min(17vh,9vw);margin-bottom:auto;line-height:.9}#title h1 span:first-child{font-size:.4em}#title .row{gap:8px}#title .row>*{flex:0 0 auto;padding-left:14px;padding-right:14px}#title :is(#b-cont,#b-new,#b-rush){flex:0 0 auto}#diff-d{display:none}#title .seg{width:max-content}#t-foot{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:8px}#t-note{font-size:14px;padding:4px 10px;max-width:none}#title:has(#t-note:not([hidden])) h1{font-size:10vh}
#saves .sheet,#marks .sheet,#about .sheet{max-height:calc(96vh/var(--ts,1))}#saves.panel{padding-top:6px;padding-bottom:6px}#saves .sheet{gap:7px}#sv-l{gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}.slot{grid-template-columns:minmax(0,1fr);padding-bottom:6px}.slot canvas{height:min(96px,26vh);min-height:0;aspect-ratio:auto;object-fit:cover;object-position:50% 40%;border-right:0;border-bottom:3px solid var(--ink);grid-row:auto}.slot b{margin:4px 8px 0}.slot span,.slot small{margin:0 8px;font-size:13px;line-height:1.3}.slot em{top:5px;bottom:auto;font-size:13px}.sheet .top{padding:12px 0 6px}#saves .top,#marks .top,#about .top{padding:9px 0 4px}#saves .btn{min-height:44px;padding:6px 12px;font-size:15px}}
@media(prefers-reduced-motion:reduce){.mkt.new{animation:none}}`;

export class Ship {
  // c: store, led, setLed, show, panel, device, glyph, snap(save, canvas), wipe, A, say, still, has, run, busy() (is a fight on?)
  constructor(c) {
    this.c = c;
    this.s = P().saves;
    P().version = VERSION;
    this.sel = this.s.slot;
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
    box('saves', 'Three of you').insertAdjacentHTML('beforeend', '<p id="sv-w" hidden></p><div id="sv-l"></div><div class="row" id="sv-a"></div><div id="sv-x" hidden></div>'); // prettier-ignore
    box('marks', 'Marks', '<span id="mk-n"></span>').insertAdjacentHTML('beforeend', '<div id="mk-l"></div>');
    box('about', 'About this').insertAdjacentHTML('beforeend', '<div class="seg" id="ab-t" role="group" aria-label="What about it"></div><div id="ab-x"></div>'); // prettier-ignore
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
    $('b-saves').textContent = this.s.slot ? `Saves: ${WHICH[this.s.slot].toLowerCase()}` : 'Saves';
    const about = $('b-about');
    about.replaceChildren(`Version ${VERSION}`);
    if (known && s.led && this.led.seen !== VERSION && s.tutDone) about.append(el('i', '', 'New'));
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
    if (!['saves', 'marks', 'about'].includes(p)) return false;
    this.c.A.play('ui');
    if (p === 'saves' && this.mode) return (this.saves(), true);
    this.c.show(this.from || null);
    if (this.from === 'title') this.title(this.c.store.get());
    return true;
  }
  // ------------------------------------------------------------ saves. mode: null | 'out' | 'in'
  saves(mode = null, n = mode ? this.sel : this.s.slot) {
    const fresh = this.c.panel() !== 'saves';
    this.mode = mode;
    this.sel = n;
    this.flush();
    const S = this.s,
      w = $('sv-w');
    w.hidden = S.ok && !S.full;
    w.textContent = S.ok
      ? 'There is no room left on this machine. Copy out anything you would mind losing.'
      : 'This window will not keep anything once it is closed. Text you copy out will still be good tomorrow.';
    $('sv-l').hidden = !!mode;
    $('sv-a').hidden = !!mode;
    $('sv-x').hidden = !mode;
    $('saves-t').textContent = mode === 'out' ? 'Copy it out' : mode === 'in' ? 'Bring one in' : 'Three of you';
    if (mode === 'out') this.out(n);
    else if (mode === 'in') this.bringIn(n);
    else {
      if (fresh || !$('sv-l').children.length) this.cards();
      this.pick(n);
    }
    this.open('saves', mode ? 'textarea' : `.slot:nth-child(${n + 1})`);
  }
  cards() {
    $('sv-l').replaceChildren(
      ...Array.from({ length: SLOTS }, (_, i) => {
        const g = this.s.gist(i),
          b = this.btn('slot', null, () => (this.sel === i && i !== this.s.slot ? this.play(i) : this.pick(i))),
          cv = el('canvas');
        cv.width = 320;
        cv.height = 240;
        cv.setAttribute('aria-hidden', 'true');
        b.append(cv);
        if (i === this.s.slot) b.append(el('em', '', 'You are here'));
        b.append(el('b', '', WHICH[i]));
        if (g) {
          b.append(
            el('span', '', `Hunt ${Math.max(1, g.hunts)}, ${g.run && !g.run.road ? (FLOORS[g.run.floor] || FLOORS[0]).name : g.run ? 'along the coast' : 'at home'}`), // prettier-ignore
            el('span', '', [few(g.ate, 'master') + ' eaten', `${g.spared} spared`, g.ends ? few(g.ends, 'ending') : '', g.marks ? few(g.marks, 'mark') : ''].filter(Boolean).join(', ')), // prettier-ignore
            el(
              'small',
              '',
              [g.t >= 60 ? span(g.t) : '', g.at ? ago(g.at) : ''].filter(Boolean).join(', ') || 'Older than the clock',
            ),
          );
          this.c.snap(this.s.read(i), cv);
        } else {
          b.append(el('span', '', 'Nobody yet.'), el('small', '', 'Somewhere to begin again, or for somebody else.'));
          nobody(cv);
        }
        return b;
      }),
    );
  }
  pick(n) {
    this.sel = n;
    [...$('sv-l').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    const g = this.s.gist(n),
      here = n === this.s.slot,
      bak = this.s.back(n),
      A = [];
    A.push(this.btn('btn', here ? (g ? 'Carry on as this one' : 'Begin here') : g ? 'Play this one' : 'Begin here', () => this.play(n), { id: 'sv-go', snd: 'ok' })); // prettier-ignore
    if (g) A.push(this.btn('btn alt', 'Copy it out', () => this.saves('out', n), { id: 'sv-out' }));
    A.push(this.btn('btn alt', 'Bring one in', () => this.saves('in', n), { id: 'sv-in' }));
    // only when it is not simply the same thing
    if (bak) A.push(this.sure('btn alt', !g ? 'Fetch it back' : bak.gone ? 'Put back what was here' : `Back to ${ago(bak.at)}`, () => (this.s.restore(n, bak.which), this.moved(n)), 'sv-bak')); // prettier-ignore
    if (g) A.push(this.sure('btn alt', 'Empty it', () => (this.s.clear(n), this.moved(n)), 'sv-no'));
    $('sv-a').replaceChildren(...A);
  }
  // a button that asks again
  sure(c, s, f, id) {
    let t = 0;
    return this.btn(
      c,
      s,
      (e, b) => {
        if (performance.now() - t < 3500 && t) return f();
        t = performance.now();
        b.textContent = 'Sure? Press again';
        setTimeout(() => b.isConnected && ((b.textContent = s), (t = 0)), 3500);
      },
      { id },
    );
  }
  play(n) {
    if (n === this.s.slot) return this.back();
    this.s.choose(n);
    this.again();
  }
  // something under the game has changed, so it starts from the beginning again, without loading the page
  again() {
    this.t = 0;
    this.c.wipe(() => P().again());
  }
  moved(n) {
    this.c.A.play('ok');
    if (n === this.s.slot) return this.again();
    this.cards();
    this.saves(null, n);
  }
  async out(n) {
    const x = $('sv-x'),
      box = el('textarea'),
      ms = el('p', '', 'This is all of it, as one long word. Keep it in a note, or send it to yourself.'),
      cp = this.btn('btn', 'Copy', async () => {
        const ok = await P().copy(box.value, box);
        ms.textContent = ok
          ? 'Copied. On the other machine: Saves, then Bring one in.'
          : 'This window will not copy by itself. It is all selected: copy it the way you usually would.';
        if (!ok) box.select();
        this.c.say(ms.textContent);
      }, { id: 'sv-cp', snd: 'ok' }), // prettier-ignore
      fl = this.btn('btn alt', 'Save a file', () => {
        // some windows quietly refuse to hand over files, and do not say so
        const a = el('a');
        a.href = URL.createObjectURL(new Blob([box.value], { type: 'text/plain' }));
        a.download = `eat-the-swordmasters-${n + 1}.txt`;
        document.body.append(a);
        a.click();
        setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 4000);
        ms.textContent =
          'If a file did not arrive, this window is not allowed to give you one. The text above is the same thing.';
      }),
      row = el('div', 'row');
    box.readOnly = true;
    box.setAttribute('aria-label', 'Your save, as text');
    box.onfocus = () => box.select();
    row.append(cp, fl);
    x.replaceChildren(box, ms, row, el('p', '', 'Fights you kept are in it. Pictures on the line are not: they are too big. Neither are the options, which belong to this machine.')); // prettier-ignore
    box.value = await this.s.text(n);
  }
  bringIn(n) {
    const x = $('sv-x'),
      box = el('textarea'),
      ms = el(
        'p',
        '',
        `It will go in ${WHICH[n].toLowerCase()} place.${this.s.gist(n) ? ' What is there now can be fetched back afterwards.' : ''}`,
      ),
      file = Object.assign(el('input'), { type: 'file', accept: '.txt,text/plain,application/json' }),
      row = el('div', 'row');
    let got = null;
    const go = this.btn('btn', 'Put it here', () => {
        if (!got) return look();
        this.s.bring(n, got);
        this.moved(n);
      }, { id: 'sv-put', snd: 'ok' }), // prettier-ignore
      look = async () => {
        const t = box.value,
          o = await fromText(t);
        if (box.value !== t) return;
        const g = !o.err && gist(o.save);
        got = g ? o : null;
        go.disabled = !got;
        ms.textContent = g
          ? `That is hunt ${Math.max(1, g.hunts)}. ${few(g.ate, 'master')} eaten, ${g.spared} spared, ${few(g.ends, 'ending')}${g.t >= 60 ? `, ${span(g.t)}` : ''}${o.at ? `, copied out ${ago(o.at)}` : ''}.`
          : o.err
            ? P().why[o.err]
            : 'That one has nothing in it.';
        this.c.say(ms.textContent);
      };
    go.disabled = true;
    box.placeholder = 'Paste it here. It starts with EATS1.';
    box.setAttribute('aria-label', 'A save, as text');
    box.setAttribute('autocapitalize', 'off');
    box.spellcheck = false;
    box.oninput = look;
    file.tabIndex = -1;
    file.setAttribute('aria-label', 'A save, as a file');
    file.onchange = async () => {
      if (file.files[0]) ((box.value = await file.files[0].text()), look());
    };
    row.append(
      go,
      this.btn('btn alt', 'Choose a file', () => file.click()),
      file,
    );
    x.replaceChildren(box, ms, row);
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
    if (this.up || !this.queue.length || this.c.busy()) return;
    const [m, head] = this.queue.shift(),
      e = $('mk');
    e.replaceChildren(this.tile(m, head));
    this.up = 3.6;
    e.className = 'on';
    this.c.A.play('ok');
    this.c.say(`${head}: ${m.name}`);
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
  // ------------------------------------------------------------ about
  about(k = 'new') {
    const T = [
        ['new', 'What is new'],
        ['note', 'What is in it'],
        ['made', 'What it is made of'],
      ],
      x = $('ab-x');
    $('ab-t').replaceChildren(
      ...T.map(([id, t]) => {
        const b = this.btn('', t, () => this.about(id));
        b.setAttribute('aria-pressed', String(id === k));
        if (id === k) b.dataset.first = 1;
        return b;
      }),
    );
    if (k === 'new') {
      x.replaceChildren(
        ...NEWS.flatMap((n) => {
          const h = el('h3', '', n.name),
            u = el('ul');
          h.append(el('small', '', n.v));
          u.append(...n.what.map((l) => el('li', '', l)));
          return [h, u];
        }),
      );
      if (this.c.store.get().tutDone && this.led.seen !== VERSION) this.set({ seen: VERSION });
    } else if (k === 'note') {
      const d = el('dl');
      d.append(
        ...NOTE.map(([a, b]) => {
          const e = el('div');
          e.append(el('dt', '', a), el('dd', '', b));
          return e;
        }),
      );
      x.replaceChildren(d);
    } else {
      const L = el('div'),
        d = el('details'),
        files = typeof __SOUNDS__ === 'number' && __SOUNDS__ > 0;
      L.append(
        ...[...MADE, ...(files ? [SOUND] : [])].map((r) => {
          const e = el('div', 'md');
          e.append(el('b', '', r[0]), el('span', '', r[1]), el('span', '', r[2]));
          return e;
        }),
      );
      d.append(
        el('summary', '', 'The licences, in full'),
        el('pre', '', (typeof __LICENCES__ === 'string' ? __LICENCES__ : '').replace(/(\S)\n(?=\S)/g, '$1 ')),
      );
      x.replaceChildren(...(MAKER ? [el('p', '', `Made by ${MAKER}.`)] : []), el('p', '', REST(files)), L, d);
    }
    this.open('about');
  }
  // ------------------------------------------------------------ what main.js tells it
  // every frame. dt: real seconds. playing: is there anybody there
  tick(dt, playing) {
    if (playing && dt < 0.5) this.t += dt;
    if (this.up && (this.up -= Math.min(dt, 0.1)) <= 0) {
      this.up = 0;
      $('mk').className = '';
      this.gap = 0.4;
    } else if (!this.up && this.queue.length && (this.gap = (this.gap || 0) - dt) <= 0) this.nudge();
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
// an empty place: water, and the sun, and nobody in front of it
function nobody(cv) {
  const q = cv.getContext('2d');
  q.fillStyle = '#8fe3d2';
  q.fillRect(0, 0, 320, 240);
  q.fillStyle = '#7ad3c4';
  q.beginPath();
  q.arc(196, 118, 74, 0, 7);
  q.fill();
  q.fillStyle = '#4db3ab';
  q.fillRect(0, 150, 320, 40);
  q.fillStyle = '#e9dcb0';
  q.fillRect(0, 176, 320, 64);
  q.strokeStyle = '#1b0d2b';
  q.lineWidth = 5;
  q.setLineDash([3, 11]);
  q.lineCap = 'round';
  q.beginPath();
  q.ellipse(160, 206, 74, 16, 0, 0, 7);
  q.stroke();
}
