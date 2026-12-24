// The swords, in the hero's hands and going: what each is like, its blows, the five ways it ends something, what it teaches. And choosing one to carry.
import { BLADES } from './data.js';
import { WBLADES } from './widedata.js';
import * as Fg from './forge.js';
import { el, $ } from './menu.js';
import { few } from './menularder.js';
import { stepName } from './menularderwords.js';
import { chain, lesson, last, play, STRAW } from './menulardershow.js';
const para = (t, k = '') => el('p', k, t),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
export const LASTS = [
  ['last', 'Nobody else is left'],
  ['edge', 'With their back to the water'],
  ['parry', 'Straight after a parry'],
  ['back', 'From behind'],
  ['plain', 'In passing'],
];
const FLOOR = { reed: 'the Reed Flats', abbot: 'the Shell Abbey', thread: 'the Thread Weir', lamp: 'the Lantern Deep' };
// how to find it: only what the game says already
export const hintOf = (k) => BLADES[k].how || `Beat the master of ${FLOOR[BLADES[k].from]}.`;
// how far, how heavy and how quick, each from the least of them to the most
const RAW = Object.fromEntries(
    Object.entries(BLADES).map(([k, B]) => {
      const T = B.combo.reduce((a, c) => a + c.pre + c.act + c.rec, 0);
      return [k, [Math.max(...B.combo.map((c) => c.r)), B.combo.reduce((a, c) => a + c.dmg, 0) / B.combo.length, B.combo.length / T]]; // prettier-ignore
    }),
  ),
  span = [0, 1, 2].map((i) => [
    Math.min(...Object.values(RAW).map((r) => r[i])),
    Math.max(...Object.values(RAW).map((r) => r[i])),
  ]);
export const gauge = (k) => RAW[k].map((v, i) => 0.14 + (0.86 * (v - span[i][0])) / (span[i][1] - span[i][0]));
export function swords(X) {
  const { c, menu } = X,
    led = () => c.led(),
    has = (k) => led().blades.includes(k),
    shown = () => Object.keys(BLADES).filter((k) => !WBLADES[k] || has(k) || c.has('wswords')),
    know = (k) => Fg.mastery(led().mast, k),
    dots = (k) => {
      const q = el('div', 'lardpips');
      q.setAttribute('aria-label', `${know(k).lv} of 3 lessons`);
      for (let i = 0; i < 3; i++) q.append(el('i', i < know(k).lv ? '' : 'none'));
      return q;
    };
  // ---- the yard, with somebody made of straw in it, and whichever sword
  let at = {};
  const arm = (Y, k, o = {}) => {
    const p = Y.sim.p,
      ok = has(k);
    p.blade = k;
    Y.you.setBlade(k);
    Fg.arm(p, ok ? led().mast : {});
    if (o.form != null) ((p.form = o.form), (p.len = o.form ? 5 : 1));
    if (o.full) ((p.know = 3), (p.len = 5));
    play(Y, o.make ? () => o.make(Y) : () => chain(Y));
  };
  X.straw = (k, id, o) => {
    const key = 'straw';
    if (X.on(key) && (at.k !== k || at.id !== id)) arm(X.yard, k, o);
    at = { k, id };
    const v = X.yardView(key, { foe: STRAW, blade: k }, (Y) => arm(Y, k, o), null, () => ({ R: 1.85, top: 2.6, el: 0.34, a: 1.7, follow: 1 })); // prettier-ignore
    if (!has(k) && !(o && o.any)) v.sil = 0x2a1440;
    return v;
  };
  X.hit = () => X.on('straw') && ((X.yard.press = 1), true);
  // ---- hitting it with a thumb: a tap in the gap that was not a turn
  let down = null;
  $('mn-win').addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY, performance.now()]));
  addEventListener('pointerup', (e) => {
    if (down && menu.on && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 12 && performance.now() - down[2] < 400)
      X.hit();
    down = null;
  });
  const hitFoot = ['tech', 'Cut it yourself', () => X.hit()];
  X.part('swords', {
    name: 'Swords',
    field: 'rose',
    leaf: X.slim,
    count: () => [led().blades.length, shown().length],
    sub: () => `${led().blades.length} of ${shown().length} found`,
    face: () => X.straw(led().blade, 'chain'),
    body: (box, m) =>
      box.append(
        m.rows(
          ...shown().map((k) =>
            has(k)
              ? m.row(k, BLADES[k].name, BLADES[k].desc, c.has('sword') ? dots(k) : null, () => m.open('lardsword', { k }), { first: k === led().blade }) // prettier-ignore
              : m.row(k, 'Not yet', hintOf(k), null, () => {}, { no: 1 }),
          ),
        ),
      ),
    view: (k) => (BLADES[k] ? X.straw(k, 'chain') : undefined),
    foot: () => [hitFoot],
  });
  // ================================================================ one of them
  const step = (d) => {
    const a = menu.top.arg,
      L = shown().filter(has);
    a.k = L[(L.indexOf(a.k) + d + L.length) % L.length];
    Object.assign(menu.top, { k: null, y: 0 });
    menu.draw(true);
  };
  const moves = (k) => {
    const M = Fg.MAST[k],
      q = know(k);
    return [...M.moves.map((m, i) => ({ m, id: 'move' + i, ok: q.lv > i })), { m: M.form, form: 1, id: 'form', ok: q.lv > 2 }];
  };
  const about = (box, a, m) => {
    const k = a.k,
      q = know(k),
      g = el('div', 'lardgauge'),
      M = Fg.MAST[k],
      V = gauge(k);
    ['How far', 'How heavy', 'How quick'].forEach((t, i) => g.append(el('span', '', t), m.bar(V[i])));
    box.append(para(BLADES[k].desc), g);
    const mine = led().blade === k;
    if (!c.run() || !c.run().p) box.append(m.line(mine ? el('span', 'mnote', 'You are carrying this one.') : m.btn('carry', 'Carry this one', () => (c.carry(k), menu.draw()), { snd: 'ok' }))); // prettier-ignore
    if (!c.has('sword')) return;
    box.append(m.h('What it teaches'));
    box.append(
      m.rows(
        ...moves(k).map(({ m: d, id, ok, form }, i) => {
          if (ok) return m.row(id, d.name, d.desc, form ? (q.form ? 'In use' : 'Not in use') : null, form ? () => (turnForm(k), menu.draw()) : () => X.hit()); // prettier-ignore
          if (i > q.lv) return m.row('none', 'Something else', 'After that.', null, null, { no: 1 });
          const e = M.deeds[i],
            r = m.row(id, 'The next one', `${e.t}.`, e.n > 1 ? `${q.n} of ${e.n}` : '', null);
          r.append(m.bar(q.n / e.n));
          r.lastChild.style.gridColumn = '1/-1';
          return r;
        }),
      ),
    );
    if (q.lv > 2) box.append(para('It has nothing left to teach. The last of them may be put away again: press it.', 'mnote'));
  };
  const turnForm = (k) => {
    const mast = structuredClone(led().mast || {});
    mast[k].form = mast[k].form ? 0 : 1;
    c.setLed({ mast });
    if (led().blade === k) c.carry(k);
  };
  const blows = (box, a, m) => {
    const L = Fg.combo({ blade: a.k, form: know(a.k).form });
    box.append(
      m.rows(
        m.row('chain', 'All of it, one after another', cap(L.map((q) => cutName(q)).join(', ')) + '.', few(L.length, 'cut'), () => X.hit(), { first: 1 }), // prettier-ignore
        ...moves(a.k)
          .filter((q) => q.ok && !q.form)
          .map(({ m: d, id }) => m.row(id, d.name, Fg.ON[d.on] + '.', null, () => X.hit())),
      ),
      m.h('The last blow'),
      para('There are five reasons for a blow to be the last one, and this sword has its own way with each.', 'mnote'),
      m.rows(...LASTS.map(([id, t]) => m.row('last_' + id, t, null, null, () => X.hit()))),
    );
  };
  menu.add('lardsword', {
    name: (a) => BLADES[a.k].name,
    field: 'rose',
    leaf: X.slim,
    tabs: () => [
      { id: 'about', name: 'About it' },
      { id: 'blows', name: 'Its blows' },
    ],
    body: (box, tab, a, m) => (tab === 'blows' ? blows(box, a, m) : about(box, a, m)),
    view(k, tab, a) {
      const q = k && moves(a.k).find((o) => o.id === k);
      if (q && q.form) return X.straw(a.k, 'form', { form: 1 });
      if (q && q.ok) return X.straw(a.k, k, { make: (Y) => lesson(Y, q.m), form: 0 });
      if (k && k.startsWith('last_')) return X.straw(a.k, k, { make: (Y) => last(Y, k.slice(5)) });
      return X.straw(a.k, 'chain');
    },
    foot: () => [hitFoot, ...(shown().filter(has).length > 1 ? [['swap', 'The next sword', () => step(1)]] : [])],
    every: (dt, i) => X.every(dt, i),
  });
  // ================================================================ choosing one to carry. arg: { rush, then(k) }. One press
  menu.add('swords', {
    name: (a) => (a && a.rush ? 'Five courses' : 'Which sword?'),
    sub: (t, a) => (a && a.rush ? 'With which sword?' : 'It will be the one in your hands'),
    field: 'rose',
    leaf: X.slim,
    body: (box, t, a, m) =>
      box.append(
        m.rows(
          ...shown().map((k) => {
            const ok = has(k),
              f = ok && know(k).form ? Fg.MAST[k].form.name : null;
            return m.row(k, ok ? BLADES[k].name : 'Not yet', ok ? (f ? `${BLADES[k].desc} Second form: ${f}.` : BLADES[k].desc) : hintOf(k), ok && c.has('sword') ? dots(k) : null, () => a.then(k), { no: !ok, first: k === led().blade, on: k === led().blade, snd: ok ? 'ok' : 'ui' }); // prettier-ignore
          }),
        ),
      ),
    view: (k) => (BLADES[k] ? X.straw(k, 'chain') : undefined),
    foot: () => {
      const k = (document.activeElement && document.activeElement.dataset.k) || led().blade;
      return [
        hitFoot,
        ...(Object.keys(BLADES).some((q) => has(q) && know(q).lv > 2)
          ? [['swap', 'Its other form', () => BLADES[k] && turned()]]
          : []),
      ];
    },
    every: (dt, i) => X.every(dt, i),
  });
  const turned = () => {
    const k = document.activeElement && document.activeElement.dataset.k;
    if (!BLADES[k] || !has(k) || know(k).lv < 3) return;
    turnForm(k);
    at = {};
    menu.was = null;
    menu.draw();
  };
  X.swords = { shown, has };
}
// one cut of a chain, in a word or two
const cutName = (q) =>
  q.vault ? 'a plant, and over the top'
  : q.call ? 'and it all lands'
  : q.whirl ? 'round'
  : q.slam ? 'and down'
  : q.hook ? 'a hook'
  : q.turn ? 'a turn'
  : q.rip ? 'a rip'
  : q.away ? 'and throw it'
  : stepName({ shape: { t: q.thrust ? 'line' : 'arc', len: q.heavy ? 9 : 3, a: q.heavy ? 3 : q.a > 5 ? 3 : 2 }, flip: q.flip }) + (q.shot ? ', with a flame' : ''); // prettier-ignore
