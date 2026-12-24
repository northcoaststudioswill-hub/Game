// Who was in it, one after another, taking a bow; and what it is made of. And what is new in it, which is the same words it has always had (shipwords.js).
/* global __LICENCES__, __SOUNDS__ */
import { MASTERS, HUNTER } from './data.js';
import { VERSION, MAKER, NEWS, NOTE, MADE, REST, SOUND } from './shipwords.js';
import { el } from './menu.js';
import { RIGS } from './rigs.js';
import * as K from './kid.js';
import { Round } from './frontset.js';
const COL = ['sea', 'rose', 'gold', 'dusk', 'weir', 'sun', 'night'],
  STAY = 4.2; // seconds each of them has
export function creditsScreen(F) {
  const { c, menu } = F;
  let set = null,
    at = 0,
    t = 0,
    wait = 0,
    L = [];
  const cast = () => {
    const led = c.led(),
      met = Object.keys(MASTERS).filter((k) => led.m[k] && RIGS[k]),
      left = Object.keys(MASTERS).filter((k) => RIGS[k]).length - met.length;
    return [
      { k: 'you', name: 'You', as: 'A thing from the tide' },
      ...met.map((k) => ({ k, name: MASTERS[k].name, as: MASTERS[k].epithet })),
      ...((led.pell || {}).n ? [{ k: 'pell', name: HUNTER.name, as: HUNTER.epithet }] : []),
      ...(c.kid.k.st === 'here' ? [{ k: 'kid', name: K.nameOf(c.kid.k), as: 'Who would like to know how you do that' }] : []),
      ...(left ? [{ k: null, name: `And ${left} more`, as: 'You have not met. They have been practising' }] : []),
    ];
  };
  const show = (n, by) => {
    at = (n + L.length) % L.length;
    t = 0;
    const B = [...document.querySelectorAll('.frz')];
    B.forEach((b, i) => b.setAttribute('aria-current', String(i === at)));
    const b = B[at];
    if (b && by !== 'hand') b.scrollIntoView({ block: 'center', behavior: c.still() ? 'auto' : 'smooth' });
    if (by !== 'hand' && document.activeElement && document.activeElement.classList.contains('frz') && b)
      b.focus({ preventScroll: true });
    menu.stand.field(COL[at % COL.length]);
    menu.look(who());
  };
  const who = () => {
    const q = L[at] || { k: 'you' };
    return {
      who: q.k,
      key: 'cast' + at,
      set: (set = set || Object.assign(new Round(), { tick })),
      // in, a bow, and up again
      tick: (o, T) => {
        const down = T > 1.1 && T < 2.6;
        if (q.k === 'you') o.low = (o.low || 0) + ((down ? 0.6 : 0) - (o.low || 0)) * 0.12;
        else if (!c.still()) Object.assign(o, { st: down ? 'kneel' : 'idle', ex: 60, ez: 0, ea: 0, eyes: 1 });
      },
    };
  };
  function tick(dt) {
    if (c.still() || wait > 0) return void (wait -= dt);
    if ((t += dt) > STAY) show(at + 1);
  }
  return {
    name: 'Credits',
    sub: (tab) => (tab === 'cast' ? 'Everybody who was in it' : ''),
    tabs: () => [
      { id: 'cast', name: 'The cast' },
      { id: 'made', name: 'What it is made of' },
    ],
    field: () => COL[at % COL.length],
    out() {
      set = null;
      at = t = wait = 0;
    },
    view(k, tab) {
      if (tab !== 'cast') return { ...who(), who: 'you', key: 'made', set: null };
      const n = L.findIndex((q, i) => 'c' + i === k);
      if (n >= 0 && n !== at) {
        wait = 9; // somebody is looking for somebody
        show(n, 'hand');
      }
      return who();
    },
    body(box, tab) {
      if (tab === 'cast') {
        L = cast();
        const g = el('div', 'frzs');
        L.forEach((q, i) => {
          const b = el('button', 'frz' + (q.k ? '' : ' no'));
          b.append(el('b', '', q.name), el('span', '', q.as));
          b.setAttribute('aria-current', String(i === at));
          g.append(menu.bind(b, 'c' + i, () => ((wait = 9), show(i, 'hand')), { first: i === at }));
        });
        if (MAKER) g.append(el('p', '', `Made by ${MAKER}.`));
        box.append(g);
        return;
      }
      const files = typeof __SOUNDS__ === 'number' && __SOUNDS__ > 0,
        d = el('details', 'frlic');
      d.append(
        el('summary', '', 'The licences, in full'),
        el('pre', '', (typeof __LICENCES__ === 'string' ? __LICENCES__ : '').replace(/(\S)\n(?=\S)/g, '$1 ')),
      );
      d.id = 'fr-lic';
      box.append(
        ...(MAKER ? [el('p', '', `Made by ${MAKER}.`)] : []),
        el('p', '', REST(files)),
        menu.rows(...[...MADE, ...(files ? [SOUND] : [])].map((r) => menu.row(null, r[0], r[1], r[2]))),
        d,
      );
    },
  };
}
export function newsScreen(F) {
  const { c, menu } = F;
  return {
    name: (a) => (a, 'What is new'),
    sub: () => `Version ${VERSION}`,
    tabs: () => [
      { id: 'new', name: 'What is new' },
      { id: 'note', name: 'What is in it' },
    ],
    field: (tab) => (tab === 'note' ? 'weir' : 'gold'),
    view: () => ({ who: 'you', key: 'news' }),
    body(box, tab) {
      if (tab === 'note') {
        for (const [a, b] of NOTE) box.append(menu.h(a), el('p', '', b));
        return;
      }
      for (const n of NEWS) {
        const u = el('ul', 'frnw');
        u.append(...n.what.map((l) => el('li', '', l)));
        const h = menu.h(n.name);
        h.append(el('small', '', n.v));
        box.append(h, u);
      }
      const b = menu.btn('cred', 'Who was in it', () => menu.open('credits'), { c: 'alt' });
      box.append(menu.line(b));
      if (c.store.get().tutDone && c.ship.led.seen !== VERSION) c.ship.set({ seen: VERSION });
    },
  };
}
