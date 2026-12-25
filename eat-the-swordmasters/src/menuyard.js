// The practice yard: somewhere to stand and be swung at, by whoever you have met, as often and as slowly as you like. It is the ring's own drill
// (ringside.js, ring.js) with a page to choose it from, a strip that says how you did, and a way in and out from anywhere. Nothing here is kept.
import { MASTERS, BLADES, TECHS, LESSONS } from './data.js';
import { FOE, phrase, plainBody, fusesOf } from './ring.js';
import { RIGS } from './rigs.js';
import { nameOf } from './ringside.js';
import { icon, pips } from './ringui.js';
import { bout } from './menubout.js';
import { el } from './menu.js';
import { called } from './sofa.js';
const SPEED = [[0.5, 'Half'], [0.75, 'Three quarters'], [1, 'Full']], // prettier-ignore
  who = (k) => (MASTERS[k] || k === 'pell' ? nameOf(k) : FOE[k].name);
export class Yard {
  // c: { ring, led, opt, A, I, has, out() leave wherever we are and give back how to get back, back(that, then), able() }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c, o: { who: 'skit', str: 0, speed: 1, still: 0, mortal: 0 } });
    c.ring.yard = this;
    menu.add('practice', {
      name: 'The practice yard',
      sub: 'Nobody is keeping count',
      field: () => 'weir',
      leaf: () => 'half',
      tabs: () => [{ id: 'who', name: 'Who' }, { id: 'blow', name: 'What they do' }, { id: 'you', name: 'What you bring' }], // prettier-ignore
      body: (box, tab) => this.page(box, tab),
      view: (k) => this.view(k),
      foot: () => [['tech', this.on ? 'Carry on' : 'Step in', () => this.go()]],
      out: () => this.on && this.resume(),
    });
  }
  // are we standing in it
  get on() {
    const f = this.c.ring.on;
    return f && f.k === 'drill' ? f : null;
  }
  // everybody you could ask. Whoever keeps beating you is just who you would want
  masters() {
    const { ring, led } = this.c,
      by = (led().first || {}).by || {};
    return [...new Set([...ring.met(), ...Object.keys(by)])].filter((k) => (MASTERS[k] || k === 'pell') && RIGS[k]);
  }
  small() {
    const d = this.c.led().deeds || {};
    return Object.keys(FOE).filter((k) => k !== 'pell' && !MASTERS[k] && RIGS[k] && this.list(k).length && (k === 'skit' || d['kill_' + k] > 0)); // prettier-ignore
  }
  list(k) {
    return FOE[k].strings.map((s, i) => ({ s, i })).filter(({ s }) => !s.c && !s.opener && s.steps.length && !s.steps.some((q) => q.light && !q.shape && s.steps.length === 1)); // prettier-ignore
  }
  // everything put right: whoever or whatever is no longer there is somebody that is
  mend() {
    const o = this.o,
      F = this.c.ring.found(),
      all = [...this.masters(), ...this.small()];
    if (!all.includes(o.who)) o.who = all[0] || 'skit';
    if (o.str >= 0 && !this.list(o.who).some((q) => q.i === o.str)) o.str = (this.list(o.who)[0] || { i: -1 }).i;
    if (!F.blades.includes(o.blade)) o.blade = this.c.led().blade;
    o.techs = (o.techs || F.techs).filter((k) => F.techs.includes(k));
    if (!o.techs.includes('cut')) o.techs.unshift('cut');
    for (const [k, L] of [['mut', F.muts.map((m) => m.id)], ['lesson', F.lessons]]) o[k] = Object.fromEntries(Object.keys(o[k] || {}).filter((q) => L.includes(q)).map((q) => [q, 1])); // prettier-ignore
    return F;
  }
  body() {
    this.mend();
    const o = this.o,
      m = (this.c.led().mast || {})[o.blade] || {};
    return plainBody({ blade: o.blade, know: m.lv || 0, form: m.form || 0, techs: o.techs.slice(), tech: o.techs[o.techs.length - 1], mut: { ...o.mut }, lesson: { ...o.lesson } }); // prettier-ignore
  }
  // k: somebody
  open(k) {
    if (k) Object.assign(this.o, { who: k, str: 0, red: 0 });
    this.m.open('practice');
  }
  // straight in, with the yard laid out for one idea (menuhow.js)
  show(o) {
    Object.assign(this.o, { still: 0, mortal: 0, str: 0, speed: 1, red: 0, ...o });
    this.go(true);
  }
  // ------------------------------------------------------------ the page
  page(box, tab) {
    const { m, o } = this,
      F = this.mend(),
      put = (f) => () => (f(), (this.moved = 1), m.draw()),
      seg = (k, L, on, f) => {
        const g = el('div', 'setseg');
        L.forEach(([v, t, d]) => {
          const b = m.btn(k + v, null, put(() => f(v)), { on: on(v) }); // prettier-ignore
          b.className = '';
          b.append(t);
          if (d) b.title = d;
          g.append(b);
        });
        return g;
      },
      line = (t, g, p) => {
        const r = el('div', 'setrow');
        r.append(el('b', '', t), g);
        if (p) r.append(el('p', '', p));
        return r;
      };
    const able = this.on || this.c.able();
    box.append(
      m.words(
        m.word('go', this.on ? (this.moved ? 'Like this' : 'Carry on') : 'Step in', () => this.go(), {
          small: this.say(),
          first: 1,
          no: !able,
          id: 'yd-go',
        }),
        this.on ? m.word('leave', 'Leave the yard', () => this.leave(), { id: 'yd-out', c: 'setsmall' }) : null,
      ),
    );
    if (!able)
      box.append(el('p', 'mnote', 'Not from here. Finish what you are in the middle of, or go home, and it will be open.'));
    if (tab === 'who') {
      const M = this.masters();
      if (M.length)
        box.append(m.h('With a name'), m.tiles(...M.map((k) => m.tile('w_' + k, who(k), icon(k), put(() => ((o.who = k), (o.str = o.red = 0), (this.moved = 2))), { on: o.who === k })))); // prettier-ignore
      box.append(m.h('Without'), this.names(this.small(), put));
    } else if (tab === 'blow') {
      const L = this.list(o.who);
      box.append(
        m.h(`${who(o.who)}, over and over`),
        m.rows(
          ...L.map(({ s, i }, n) => {
            const b = m.row('s_' + i, `${['The first', 'The second', 'The third', 'The fourth', 'The fifth', 'The sixth', 'The seventh', 'The eighth', 'The ninth', 'The tenth'][n]}`, null, pips(phrase(s)), put(() => ((o.str = i), (o.ph = s.p || 1))), { on: o.str === i }); // prettier-ignore
            return b;
          }),
          m.row('s_-1', 'All of it', 'As it would be on the stair', null, put(() => (o.str = -1)), { on: o.str === -1 }), // prettier-ignore
        ),
        this.key(),
        line('How fast', seg('sp', SPEED, (v) => o.speed === v, (v) => (o.speed = v))), // prettier-ignore
        line('They', seg('st', [[0, 'Fight back'], [1, 'Stand there']], (v) => o.still === v, (v) => (o.still = v))), // prettier-ignore
        line('You', seg('mo', [[0, 'Cannot be hurt'], [1, 'Can be hurt']], (v) => o.mortal === v, (v) => (o.mortal = v)), o.mortal ? 'When you fall, you get up again and so do they.' : null), // prettier-ignore
      );
    } else {
      const flip = (k) => (v) => (o[k][v] ? delete o[k][v] : (o[k][v] = 1)),
        n = fusesOf(o.mut);
      box.append(
        line('Your sword', seg('b_', F.blades.map((k) => [k, BLADES[k].name.replace(/^The /, ''), BLADES[k].desc]), (v) => o.blade === v, (v) => (o.blade = v)), BLADES[o.blade].desc), // prettier-ignore
        F.techs.length > 1
          ? line('Your arts', seg('t_', F.techs.map((k) => [k, TECHS[k].name, TECHS[k].desc]), (v) => o.techs.includes(v), (v) => v !== 'cut' && (o.techs = o.techs.includes(v) ? o.techs.filter((q) => q !== v) : [...o.techs, v])), 'There is always an egg to spend.') // prettier-ignore
          : '',
        F.lessons.length
          ? line('What you were taught', seg('l_', F.lessons.map((k) => [k, LESSONS[k].name, LESSONS[k].desc]), (v) => !!o.lesson[v], flip('lesson'))) // prettier-ignore
          : '',
        F.muts.length
          ? line('What you have grown', seg('m_', F.muts.map((q) => [q.id, q.name, q.desc]), (v) => !!o.mut[v], flip('mut')), n ? `${n === 1 ? 'One pair of these has' : `${n} pairs of these have`} grown together.` : null) // prettier-ignore
          : el('p', 'mnote', 'What you grow on the stair can be worn here too, once you have grown it.'),
      );
    }
  }
  say() {
    const o = this.o,
      L = this.list(o.who),
      n = L.findIndex((q) => q.i === o.str) + 1;
    return `${who(o.who)}${o.still ? ', standing there' : o.str < 0 ? ', all of it' : L.length > 1 ? `, ${['', 'the first', 'the second', 'the third', 'the fourth', 'the fifth', 'the sixth', 'the seventh', 'the eighth', 'the ninth', 'the tenth'][n]} of them` : ''}${o.speed < 1 ? (o.speed === 0.5 ? ', at half speed' : ', at three quarters') : ''}${o.mortal ? '. It will hurt' : ''}`; // prettier-ignore
  }
  names(L, put) {
    const g = el('div', 'setnames');
    for (const k of L) {
      const b = this.m.btn('w_' + k, who(k), put(() => ((this.o.who = k), (this.o.str = this.o.red = 0), (this.moved = 2))), { on: this.o.who === k }); // prettier-ignore
      b.className = '';
      g.append(b);
    }
    return g;
  }
  key() {
    const p = el('p', 'setkey2');
    for (const [k, t] of [['gold', 'parry'], ['red', 'get out'], ['feint', 'pretend'], ['shot', 'thrown'], ['wave', 'a ring'], ['zone', 'leave']]) {
      const q = el('span');
      q.append(pips([k]), t);
      p.append(q);
    } // prettier-ignore
    return p;
  }
  view(k) {
    const o = this.o,
      w = k && k.startsWith('w_') ? k.slice(2) : o.who,
      s = k && k.startsWith('s_') ? +k.slice(2) : w === o.who ? o.str : 0,
      p = this.body(),
      big = MASTERS[w] ? 1 : 0;
    return bout(this.m, ['yard', w, s, o.still, o.speed, JSON.stringify(p)].join(), {
      foe: w,
      str: s,
      ph: (FOE[w].strings[s] || {}).p || 1,
      body: p,
      rate: o.speed,
      you: [0, 1.4 + big * 0.5],
      them: [0, -1.4 - big * 0.4],
      hand: (i, b) => (o.still ? b.n % 28 === 0 && (i.atk = true) : b.left < 0.09 && (b.red ? (i.dash = true) : (i.guardP = true))),
      start: (b) => o.still && (b.sim.R.still = 1),
      v: { h: big ? 3.6 : 2.6, wide: big ? 5.4 : 4.4, up: big ? 1.8 : 2.4 },
    }); // prettier-ignore
  }
  // ------------------------------------------------------------ in and out
  // from: true if it is the page underneath that sent you, and not this one
  go(from) {
    const { m, o } = this,
      { ring } = this.c;
    if (!this.on && !this.c.able()) return;
    const f = ring.drillOf(o.who, { ...o, p: this.body() });
    if (this.on) {
      // whoever you were with is still there, unless you have asked for something else
      const again = this.moved;
      m.back();
      this.moved = 0;
      if (again) ring.begin(f);
      return;
    }
    this.moved = 0;
    // the page that sent you here is the one you go back to
    m.keep();
    const keep = from === true ? m.stack.slice() : m.stack.slice(0, -1);
    this.way = { ...this.c.out(), keep };
    ring.begin(f);
  }
  // stop and think. True: it has been dealt with
  hold() {
    this.c.stop(true);
    this.moved = 0;
    this.m.open('practice', null, 'blow');
  }
  resume() {
    this.c.stop(false);
  }
  leave() {
    const w = this.way;
    this.way = null;
    this.c.stop(false);
    this.m.stand.shut();
    this.m.stack = [];
    if (this.c.panel()) this.c.show(null);
    this.c.back(w, () => {
      if (!w || !w.keep.length) return;
      Object.assign(this.m, { from: w.from, stack: w.keep });
      this.m.turnTo();
    });
  }
  // somebody who could be hurt has been
  fell(f) {
    this.c.later(() => this.c.ring.on === f && ((f.s.seed += 1), this.c.ring.stand(f)), 1300);
  }
  // ------------------------------------------------------------ what is on the screen while you are at it
  strip(f) {
    const m = this.m,
      { ring } = this.c,
      L = this.list(f.who),
      bar = el('div'),
      low0 = el('div'),
      mid = el('div', 'mid'),
      b = (t, fn, say) => {
        const q = m.btn(null, t, fn);
        q.className = '';
        q.addEventListener('click', () => q.blur());
        if (say) q.setAttribute('aria-label', say);
        return q;
      },
      no = (q) => (q.classList.add('pa-no'), q), // it is on the page behind Change, and there is no button of a pad left over for it
      set = () => {
        const R = ring.c.sim().R,
          q = L.find((w) => w.i === f.str),
          say = q && phrase(q.s).map((k) => (f.s.tw.red ? 'red' : k)); // reddened: nothing about it can be turned away
        if (R) Object.assign(R, { str: f.str, ph: (q && q.s.p) || 1 }); // it can be pressed as you leave, and then there is nobody to tell
        Object.assign(this.o, { str: f.str, speed: f.speed });
        mid.replaceChildren(f.s.tw.still ? 'Standing there' : q ? pips(say) : 'All of it');
        sp.textContent = { 0.5: 'Half speed', 0.75: 'Three quarters', 1: 'Full speed' }[f.speed];
      },
      turn = (n) => {
        const O = [...L.map((q) => q.i), -1];
        f.str = O[(O.indexOf(f.str) + n + O.length) % O.length];
        set();
      },
      sp = b('', () => ((f.speed = f.speed === 1 ? 0.5 : f.speed === 0.5 ? 0.75 : 1), set()));
    bar.id = 'dril';
    low0.id = 'coach';
    const pick = el('div', 'pickb');
    if (!f.s.tw.still && L.length)
      pick.append(no(b('‹', () => turn(-1), 'The one before')), mid, (this.c.ring.c.sim().p.techs.length > 1 ? no : (q) => called(q, 'swap'))(b('›', () => turn(1), 'The next one'))); // prettier-ignore
    else pick.append(mid);
    bar.append(pick, no(sp), no(b('Again', () => ring.stand(f), 'From the beginning')), called(b('Change', () => this.hold()), 'pause'), no(b('Leave', () => this.leave()))); // prettier-ignore
    const w = el('b'),
      d = el('u'),
      cv = el('canvas'),
      top = el('div');
    top.append(w, d);
    low0.append(top);
    if (!f.s.tw.still) low0.append(cv);
    document.body.append(bar, low0);
    document.body.dataset.drill = f.s.tw.mortal ? 'hurt' : 1;
    this.ui = { cv, w, d, f, turn };
    set();
  }
  keys(i) {
    if (i.swap && this.ui && !(this.c.ring.c.sim().p.techs.length > 1)) ((i.swap = 0), this.ui.turn(1));
  }
  event(v) {
    const u = this.ui;
    if (!u || v.k !== 'hit' || !v.dmg) return;
    u.d.textContent = `${v.how === 'heavy' ? 'Heavy cut' : v.how === 'tech' ? 'Art' : 'Last cut'} ${v.dmg}`;
    u.d.className = 'on';
  }
  frame() {
    const u = this.ui;
    if (!this.on || !u) return;
    const C = u.f.coach;
    line(u.cv, C, this.c.ring.c.sim().gt);
    const n = C.news;
    if (n && n !== u.told) {
      u.told = n;
      u.w.textContent = C.say(n) + (C.n.run > 2 ? `. ${C.n.run} in a row` : '');
      u.w.className = 'on ' + (n.how === 'yes' ? 'yes' : n.how === 'away' ? '' : 'bad');
    }
  }
}
// One phrase, left to right. Gold band: when a parry works. The upright line: when it lands. Your presses are the white pegs.
export function line(cv, C, t) {
  const k = Math.min(2, devicePixelRatio || 1),
    W = Math.round(cv.clientWidth * k),
    H = Math.round(cv.clientHeight * k);
  if (!W) return;
  if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
  const q = cv.getContext('2d'),
    from = C.L.length ? Math.min(C.from, C.L[0].seen) - 0.1 : t - 1,
    to = Math.max(from + 1.5, C.L.length ? C.L[C.L.length - 1].at + 0.35 : 0),
    X = (v) => ((v - from) / (to - from)) * W;
  q.fillStyle = '#1b0d2b';
  q.fillRect(0, 0, W, H);
  for (const b of C.L) {
    q.fillStyle = b.red ? '#ff3b2f' : '#ffc400';
    q.globalAlpha = b.how && b.how !== 'yes' ? 0.55 : 0.9;
    q.fillRect(X(b.open), H * 0.26, X(b.shut) - X(b.open), H * 0.48);
    q.globalAlpha = 1;
    q.fillStyle = '#fff4dc';
    q.fillRect(X(b.at) - k, H * 0.12, 2 * k, H * 0.76);
    q.fillStyle = b.red ? '#ff3b2f' : '#ffc400';
    q.beginPath();
    q.arc(X(b.seen), H / 2, 4 * k, 0, 7);
    q.fill();
  }
  for (const p of C.press) {
    const hit = C.L.some((b) => b.how === 'yes' && b.press === p.t),
      x = X(p.t);
    q.fillStyle = hit ? '#ffffff' : '#ff9ad0';
    q.beginPath();
    q.moveTo(x - 7 * k, 2 * k);
    q.lineTo(x + 7 * k, 2 * k);
    q.lineTo(x, 15 * k);
    q.fill();
    q.fillRect(x - 1.2 * k, 10 * k, 2.4 * k, H - 16 * k);
  }
  if (t < to) {
    q.fillStyle = 'rgba(255,244,220,.5)';
    q.fillRect(X(t), 0, k, H);
  }
}
