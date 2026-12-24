// What this life has come to, in large figures and a few plain bars. Most of it is read from what was already written down (deeds.js, the ledger); what was not
// is kept here, in led.setrec: how quickly each master went, who it was that got you and with what, and one line for each of the last forty hunts.
// A thing that has not happened is not on the page: no noughts, no empty charts, nothing to give away.
import { MASTERS, BLADES, TECHS, ENDINGS } from './data.js';
import { FOE } from './ring.js';
import { RIGS } from './rigs.js';
import { SUPPER } from './below.js';
import { ENDTEXT } from './uppertalk.js';
import { MAXTIDE } from './tides.js';
import * as D from './deeds.js';
import { bout } from './menubout.js';
import { span } from './ship.js';
import { el } from './menu.js';
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  num = (v) => (Number.isFinite(v) && v > 0 ? v : 0),
  own = (o, k) => (Object.hasOwn(o, k) ? o[k] : undefined),
  mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`,
  big = (n) => Math.round(n).toLocaleString(),
  few = (n, a, b = a + 's') => (n === 1 ? a : b),
  LOG = 40;
// led.setrec, made safe. quick: { master: seconds }   by: { who: [gold, red] }   log: [[floor, how, parries, falls, seconds, sword]], oldest first
export function mendRec(r) {
  const o = obj(r),
    out = { v: 1, quick: {}, by: {}, log: [] };
  for (const [k, t] of Object.entries(obj(o.quick))) if (own(MASTERS, k) && num(t)) out.quick[k] = t;
  for (const [k, a] of Object.entries(obj(o.by))) if (own(FOE, k) && Array.isArray(a)) out.by[k] = [num(a[0]), num(a[1])];
  if (Array.isArray(o.log))
    out.log = o.log.filter((a) => Array.isArray(a) && num(a[0])).slice(-LOG).map((a) => [Math.min(8, num(a[0])), ['won', 'rush'].includes(a[1]) ? a[1] : 'left', num(a[2]), num(a[3]), num(a[4]), own(BLADES, a[5]) ? a[5] : 'drowned']); // prettier-ignore
  return out;
}
export class Records {
  // c: { led, setLed, store, ship }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c, hit: null });
    menu.add('records', {
      name: 'Records',
      sub: () => (this.life().hunts ? 'What it has come to' : 'Nothing yet. Go and do something'),
      field: (t) => ({ life: 'gold', fight: 'sea', swords: 'weir', masters: 'dusk', falls: 'rose' })[t],
      leaf: () => 'half',
      tabs: () => this.tabs(),
      body: (box, tab) => box.append(...[this['page_' + tab](this.life())].flat().filter(Boolean)),
      view: (k, tab) => this.view(k, tab),
    });
  }
  // ------------------------------------------------------------ writing it down
  get rec() {
    return mendRec(this.c.led().setrec);
  }
  // something has happened in a hunt of your own
  event(v, sim) {
    if (v.k === 'hurt') {
      const q = sim.foe,
        k = q && (q.k || (q.e && q.e.k));
      this.hit = k ? [k, sim.stats.red > (this.red || 0) ? 1 : 0] : null;
      this.red = sim.stats.red;
    } else if (v.k === 'dead' && this.hit && own(FOE, this.hit[0])) {
      const r = this.rec,
        [k, red] = this.hit,
        a = (r.by[k] = r.by[k] || [0, 0]);
      a[red]++;
      this.c.setLed({ setrec: r });
      this.hit = null;
    } else if (v.k === 'kneel' && v.e && own(MASTERS, v.e.k)) {
      const r = this.rec,
        k = v.e.k,
        t = Math.round(sim.gt * 10) / 10;
      if (t > 1 && !(r.quick[k] <= t)) ((r.quick[k] = t), this.c.setLed({ setrec: r }));
    }
    if (v.k === 'clear' || v.k === 'kneel') this.red = 0;
  }
  over(r, how) {
    const d = r.deeds || {};
    if (!d.floor || !(d.kill || d.died || r.time > 20)) return;
    const q = this.rec;
    q.log = [...q.log, [d.floor, how, D.get(d, 'parry'), r.deaths | 0, Math.round(r.time), (r.p || {}).blade || r.blade || 'drowned']].slice(-LOG);
    this.c.setLed({ setrec: q });
  } // prettier-ignore
  // ------------------------------------------------------------ reading it
  life() {
    const led = this.c.led(),
      ctx = this.c.ship.ctx(),
      m = obj(led.m),
      n = (w) => Object.keys(m).reduce((a, k) => a + num(m[k][w]), 0),
      s = this.c.store.get(),
      all = (k) => num(ctx.all(k));
    return {
      led, all, m, rec: this.rec,
      ends: obj(s.ends), up: obj((led.upper || {}).ends),
      hunts: Math.max(all('hunt'), num((s.shore || {}).hunts)),
      ate: n('ate'), spared: n('spared'), t: num((led.ship || {}).t) + num(this.c.ship.t),
    }; // prettier-ignore
  }
  tabs() {
    const L = this.life(),
      T = [['life', 'This life', 1]];
    T.push(['fight', 'The fighting', L.all('cut') + L.all('kill') + L.all('parry')]);
    T.push(['swords', 'Swords', Object.keys(BLADES).some((k) => L.all('blade_' + k))]);
    T.push(['masters', 'Masters', L.ate + L.spared]);
    T.push(['falls', 'Falls', L.all('died')]);
    return T.filter((q) => q[2]).map(([id, name]) => ({ id, name }));
  }
  facts(...L) {
    L = L.filter((q) => q && q[0]);
    return L.length ? this.m.facts(...L.map(([n, t]) => this.m.fact(typeof n === 'number' ? big(n) : n, t))) : null; // prettier-ignore
  }
  // one line each: what it is, a bar as long as it is, and how many. L: [key, name, number, what to say instead of the number]
  bars(L, o = {}) {
    L = L.filter((q) => q[2] > 0);
    if (!L.length) return null;
    const max = Math.max(...L.map((q) => q[2])),
      box = el('div', 'setbars');
    for (const [k, name, n, say, part] of L) {
      const b = el(k ? 'button' : 'div', 'setbar'),
        t = el('i');
      t.append(el('u'));
      t.firstChild.style.width = (n / max) * 100 + '%';
      // some of it is another sort
      if (part) {
        const p = el('s');
        p.style.width = (part / n) * 100 + '%';
        t.firstChild.append(p);
      }
      b.append(el('b', '', name), t, el('em', '', say || big(n)));
      if (k) this.m.bind(b, k, () => this.m.look(this.view(k)));
      box.append(b);
    }
    if (o.c) box.classList.add(o.c);
    return box;
  }
  page_life(L) {
    const { m } = this,
      { all, led } = L,
      T = {
        ...Object.fromEntries(Object.keys(ENDINGS).map((k) => [k, ENDINGS[k].title])),
        supper: SUPPER.title,
        tide: 'There and Back',
      },
      ends = [...Object.keys(L.ends).filter((k) => own(T, k)).map((k) => T[k]), ...Object.keys(L.up).filter((k) => own(ENDTEXT, k)).map((k) => ENDTEXT[k].title)], // prettier-ignore
      ring = obj((led.ring || {}).table),
      top = [
        ['The whole stair', num(led.best) && mmss(led.best)],
        ['Five courses', num(led.rush) && mmss(led.rush)],
        ['The long table', num(ring.best) && `${ring.best} ${few(ring.best, 'course')}`],
        ['How high the water has been', num((led.tide || {}).done) && `${led.tide.done} of ${MAXTIDE}`],
      ].filter((q) => q[1]),
      log = L.rec.log;
    return [
      this.facts([L.t >= 60 && span(L.t), 'in here'], [L.hunts, few(L.hunts, 'hunt')], [L.ate + L.spared, 'masters beaten'], [all('died'), few(all('died'), 'fall')]) || el('p', '', 'Go up the stair. It will be written down here.'), // prettier-ignore
      log.length > 1 && m.h('How far up, hunt by hunt'),
      log.length > 1 && this.steps(log),
      top.length && m.h('The best of it'),
      top.length && this.facts(...top.map(([t, n]) => [n, t.toLowerCase()])),
      ends.length && m.h(few(ends.length, 'How it ended', 'The ways it has ended')),
      ends.length && m.rows(...ends.map((t) => m.row(null, t))),
    ];
  }
  // a column for each hunt, as high as you got. Whole ones have a flag on the top, so it is not only a colour
  steps(log) {
    const box = el('div', 'setsteps'),
      top = Math.max(5, ...log.map((q) => q[0])),
      won = log.filter((q) => q[1] === 'won').length;
    for (const [f, how, , falls] of log) {
      const c = el('i', how === 'won' ? 'won' : '');
      c.style.height = (f / top) * 100 + '%';
      c.title = `Floor ${f}, ${falls} ${few(falls, 'fall')}`;
      box.append(c);
    }
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `The last ${log.length} hunts, by the floor each one got to: ${log.map((q) => q[0]).join(', ')}. ${won} of them went all the way.`); // prettier-ignore
    const w = el('div', 'setchart');
    w.append(el('span', 'hi', `Floor ${top}`), box, el('span', 'lo', log.length < LOG ? won ? 'First to last. A flag is all the way up' : 'First to last' : `The last ${LOG}${won ? '. A flag is all the way up' : ''}`)); // prettier-ignore
    return w;
  }
  page_fight({ all }) {
    const m = this.m,
      T = Object.keys(TECHS).map((k) => [null, TECHS[k].name, all('tech_' + k)]).sort((a, b) => b[2] - a[2]).slice(0, 8); // prettier-ignore
    return [
      this.facts([all('parry'), 'blows turned away'], [all('streak'), 'the most in a row'], [all('slip'), 'dashed out of, just in time']), // prettier-ignore
      m.h('What you did'),
      this.bars([['cut', 'Cuts that landed', all('cut')], ['cut', 'Heavy ones', all('heavy')], ['guard', 'Parried', all('parry')], ['guard', 'Up too early', all('blocked')], ['tech', 'Arts let out', all('tech')]]), // prettier-ignore
      all('kill') + all('eat') > 0 && m.h('What came of it'),
      this.bars([
        ['eat', 'Knocked off their feet', all('break')],
        ['eat', 'Eaten', all('eat')],
        ['eat', 'Beaten', all('kill')],
      ]),
      T.some((q) => q[2] > 0) && m.h('Which arts'),
      this.bars(T),
      all('hurt') > 0 && el('p', 'mnote', `It has all hurt for ${big(all('hurt'))}.`),
    ];
  }
  page_swords({ all, led }) {
    const L = Object.keys(BLADES).map((k) => ['b_' + k, BLADES[k].name, all('blade_' + k)]).sort((a, b) => b[2] - a[2]), // prettier-ignore
      n = (led.blades || []).length;
    return [
      this.facts([n, few(n, 'sword')], [L[0][1].replace(/^The /, ''), 'the one you reach for']),
      this.m.h('Masters beaten with each'),
      this.bars(L),
    ];
  }
  page_masters({ m, all, rec }) {
    const L = Object.keys(MASTERS).filter((k) => m[k] && num(m[k].ate) + num(m[k].spared) > 0),
      Q = L.filter((k) => rec.quick[k]).sort((a, b) => rec.quick[a] - rec.quick[b]),
      clean = L.filter((k) => all('clean_' + k));
    return [
      this.facts([L.length, 'different masters beaten'], [Q.length && mmss(rec.quick[Q[0]]), Q.length && `the quickest: ${MASTERS[Q[0]].name}`], [clean.length, 'without being touched']), // prettier-ignore
      this.m.rows(
        ...L.map((k) => {
          const r = m[k];
          return this.m.row('m_' + k, MASTERS[k].name, [r.ate && `eaten ${r.ate}`, r.spared && `spared ${r.spared}`, all('clean_' + k) && 'never touched you once'].filter(Boolean).join(', '), rec.quick[k] ? mmss(rec.quick[k]) : null, () => {}); // prettier-ignore
        }),
      ),
      Q.length ? el('p', 'mnote', 'The time is the quickest you have been about it.') : null,
    ];
  }
  page_falls({ all, rec }) {
    const by = Object.entries(rec.by),
      gold = by.reduce((a, [, q]) => a + q[0], 0),
      red = by.reduce((a, [, q]) => a + q[1], 0),
      L = by.map(([k, [g, r]]) => ['m_' + k, FOE[k].name, g + r, null, r]).sort((a, b) => b[2] - a[2]).slice(0, 10); // prettier-ignore
    return [
      this.facts([all('died'), few(all('died'), 'fall')], [L.length && L[0][2] > 1 && L[0][1], 'has done it most']),
      L.length && this.m.h('Who it was'),
      this.bars(L, { c: 'split' }),
      gold + red > 0 && this.key(gold, red),
      !L.length && el('p', 'mnote', 'Nobody wrote down who it was, until now.'),
    ];
  }
  key(gold, red) {
    const p = el('p', 'setkey2'),
      q = (c, t) => {
        const s = el('span');
        s.append(el('i', 'sw ' + c), t);
        return s;
      };
    p.append(q('g', `gold, which can be parried: ${gold}`), q('r', `red, which cannot: ${red}`));
    return p;
  }
  // ------------------------------------------------------------ whoever it is about
  view(k, tab = this.m.tab) {
    const near = { you: [0, 1.3], them: [0, -1.2] },
      led = this.c.led(),
      [a, b] = String(k || '').split('_');
    if (a === 'b' && BLADES[b])
      return bout(this.m, 'rb' + b, { foe: 'skit', steps: [], ...near, body: { blade: b }, hand: (i, q) => q.n % 26 === 0 && (i.atk = true) }); // prettier-ignore
    if (a === 'm' && RIGS[b]) return { who: b, yaw: 0.35 };
    if (['cut', 'guard', 'eat', 'tech'].includes(k)) return this.m.S.how.view(null, { guard: 'gold', tech: 'arts' }[k] || k);
    if (tab === 'swords') return this.view('b_' + led.blade);
    if (tab === 'fight') return this.view('cut');
    return { who: 'you', yaw: 0.35 };
  }
}
