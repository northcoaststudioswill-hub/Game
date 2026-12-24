// The wall of marks: a stamp for each thing worth having done (shipmarks.js has the table). Done ones are bright and stuck on by somebody in a hurry; the rest
// are a place for one, coloured in from the bottom as far as you have got; the ones nobody will tell you about are only a shape. The one you are on is held up
// beside them, with what it is for.
import * as M from './shipmarks.js';
import { ago } from './ship.js';
import { el, $ } from './menu.js';
const NS = 'http://www.w3.org/2000/svg',
  INK = '#1b0d2b',
  COL = ['#ff5a3c', '#ff7fb6', '#23b7a9', '#ffc400', '#a98bff'],
  // the edge of a stamp: seven bites out of every side
  EDGE = (() => {
    const s = 12,
      a = (x, y) => `a5.4 5.4 0 0 0 ${x} ${y}`,
      side = (x, y) => Array.from({ length: 7 }, () => a(x, y)).join('');
    return `M6 6${side(s, 0)}${side(0, s)}${side(-s, 0)}${side(0, -s)}Z`;
  })(),
  tag = (n, o, ...k) => {
    const e = document.createElementNS(NS, n);
    for (const a in o) e.setAttribute(a, o[a]);
    e.append(...k);
    return e;
  };
let uid = 0;
// how: 'on', 'off' or 'hush'. u: how far along, 0 to 1
export function stamp(glyph, m, how = 'on', u = 1) {
  const s = tag('svg', { viewBox: '0 0 96 96', class: 'stamp ' + how, 'aria-hidden': 'true' }),
    id = 'st' + ++uid,
    col = COL[m.row ?? 3],
    pic = tag('g', { transform: 'translate(18.5 18.5) scale(1.23)', class: 'pic' });
  if (how !== 'hush') pic.append(...glyph(m.pic).childNodes);
  if (how === 'on') s.append(tag('path', { d: EDGE, fill: INK, transform: 'translate(3 4)' }));
  s.append(tag('path', { d: EDGE, class: 'paper', style: how === 'on' ? 'fill:#fffaf0' : '' }));
  if (how === 'on') s.append(tag('path', { d: 'M15 15h66v66H15Z', fill: col }), tag('path', { d: 'M15 81 81 15v66Z', fill: INK, opacity: 0.1 })); // prettier-ignore
  if (how === 'off') {
    const h = 66 * u;
    s.append(tag('path', { d: 'M15 15h66v66H15Z', class: 'hole' }));
    if (u > 0) s.append(tag('clipPath', { id }, tag('path', { d: `M15 ${81 - h + (u < 1 ? 5 : 0)}L81 ${81 - h}V81H15Z` })), tag('path', { d: 'M15 15h66v66H15Z', fill: col, 'clip-path': `url(#${id})` })); // prettier-ignore
  }
  s.append(pic);
  return s;
}
export class Marks {
  // c: { ship, glyph, A, still }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c });
    c.ship.stamp = (m) => stamp(c.glyph, m);
    c.ship.marks = () => menu.open('marks');
    menu.add('marks', {
      name: 'Marks',
      sub: () => `${this.got().length} of ${M.MARKS.length}`,
      field: () => 'rose',
      leaf: () => 'wide',
      body: (box) => this.wall(box),
      view: (k) => this.hold(k),
      foot: () => [['tech', 'Records', () => menu.open('records')]],
      out: () => ((this.fresh = null), $('setbig')?.remove()),
    });
  }
  get led() {
    return this.c.ship.led;
  }
  has(m) {
    return this.led.marks[m.id] != null;
  }
  got() {
    return M.MARKS.filter((m) => this.has(m));
  }
  wall(box) {
    const { m } = this,
      S = this.led,
      ctx = this.c.ship.ctx();
    // the ones not looked at yet, newest first. They are only new until you have gone away again
    if (!this.fresh) {
      this.fresh = S.show.filter((k) => M.MARK[k]).reverse();
      if (S.show.length) this.c.ship.set({ show: [] });
    }
    const one = (q, i, nu) => {
        const on = this.has(q),
          [a, b] = M.far(ctx, q),
          how = on ? 'on' : q.hush ? 'hush' : 'off',
          t = m.btn(q.id, null, () => this.hold(q.id, 1), { snd: 'ui' });
        t.className = 'setst0 ' + how + (nu ? ' nu' : '');
        t.append(stamp(this.c.glyph, q, how, a / b));
        // stuck on by hand: no two of them straight
        if (on) t.style.rotate = `${((((i * 7919) % 13) - 6) * 1.05).toFixed(1)}deg`;
        if (nu) t.style.animationDelay = `${0.15 + i * 0.12}s`;
        t.setAttribute('aria-label', on ? `${q.name}. Done` : q.hush ? 'Something nobody will tell you about' : `${q.name}. ${q.how}${b > 1 ? ` ${Math.floor(a)} of ${b}` : ''}`); // prettier-ignore
        return t;
      },
      wall = (L, nu) => {
        const g = el('div', 'setwall');
        g.append(...L.map((q, i) => one(q, i, nu)));
        return g;
      };
    if (this.fresh.length) {
      box.append(m.h(this.fresh.length === 1 ? 'Just now' : 'Lately'), wall(this.fresh.map((k) => M.MARK[k]), 1)); // prettier-ignore
      if (!this.c.still()) this.fresh.slice(0, 4).forEach((_, i) => m.later(() => m.on && this.c.A.play('hitland', { m: 'wood', n: 0.7 }), 0.3 + i * 0.12)); // prettier-ignore
    }
    M.ROWS.forEach((r, i) => {
      const L = M.MARKS.filter((q) => q.row === i && !this.fresh.includes(q.id));
      if (!L.length) return;
      // what you have, then what you could be doing, then what nobody will tell you about
      L.sort((a, b) => this.has(b) - this.has(a) || (a.hush || 0) - (b.hush || 0));
      const h = m.h(r.name),
        all = M.MARKS.filter((q) => q.row === i);
      h.append(el('small', '', `${all.filter((q) => this.has(q)).length} of ${all.length}`));
      box.append(h, wall(L));
    });
  }
  // held up where you can read it
  hold(k) {
    const q = M.MARK[k] || M.MARKS.find((w) => this.has(w)) || M.MARKS[0],
      on = this.has(q),
      hush = !on && q.hush,
      [a, b] = M.far(this.c.ship.ctx(), q);
    let e = $('setbig');
    if (!e) {
      e = el('div');
      e.id = 'setbig';
      $('mn-win').append(e);
    }
    const t = el('div'),
      at = this.led.marks[q.id];
    t.append(el('b', '', hush ? 'Something else' : q.name), el('p', '', hush ? 'You will know when you have done it.' : q.how));
    if (on) t.append(el('small', '', at > 1e9 ? ago(at).replace(/^./, (c) => c.toUpperCase()) : 'A while ago'));
    else if (!hush && b > 1) t.append(this.m.bar(a / b), el('small', '', `${Math.floor(a).toLocaleString()} of ${b.toLocaleString()}`)); // prettier-ignore
    e.replaceChildren(stamp(this.c.glyph, q, on ? 'on' : hush ? 'hush' : 'off', a / b), t);
    e.className = on ? 'on' : '';
    return { who: 'you', key: 'marks', h: 5.6, wide: 2.6, yaw: 0.35 };
  }
}
