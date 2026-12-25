// The larder: everybody and everything you have met, kept where you can walk round it. A home page of big words, one part of it behind each, and a page
// for every one of them. This file is the shell; the parts are in the files beside it:
//   menularderfolk.js    masters and small ones, and every blow they have (menularderyard.js is the fight, menularderwords.js what it is called)
//   menularderswords.js  the swords, their last blows, what they teach, and choosing which to carry
//   menulardergrow.js    what you grow, arts, lessons
//   menularderplace.js   places, and the scenes that can be watched again
//   menulardermore.js    people, things found, music
//   menulardernote.js    what is written down
// Nothing here changes a hunt or the shore. What has not been met is a shape, or is not there.
import { el, spare } from './menu.js';
import CSS from './menularder.css';
import { Yard } from './menularderyard.js';
import { Notes } from './menulardernote.js';
import { folk } from './menularderfolk.js';
import { swords } from './menularderswords.js';
import { growing } from './menulardergrow.js';
import { places } from './menularderplace.js';
import { more } from './menulardermore.js';
export const few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// c: what every menu has (main.js), and { coast, upper, depths, kid, shore, story, unfold: things that already exist, go(f): put the menu away and do that }
export function larder(menu, base) {
  document.body.append(el('style', '', CSS));
  // reading the save means reading all of it, and a page asks a hundred things. While a menu is open it is read once a page, and once a frame
  let L0 = null,
    S0 = null;
  const again = () => (L0 = S0 = null),
    fresh = (f) => (p) => (again(), f(p)),
    c = Object.create(base, {
      led: { value: () => (menu.on ? (L0 = L0 || base.led()) : base.led()) },
      setLed: { value: fresh(base.setLed) },
      carry: { value: fresh(base.carry) },
      store: { value: { get: () => (menu.on ? (S0 = S0 || base.store.get()) : base.store.get()), set: fresh((p) => base.store.set(p)) } }, // prettier-ignore
    });
  const notes = new Notes(c);
  const X = {
    c,
    menu,
    parts: [],
    notes,
    // the same thing for as long as it is the same thing, so that turning a page does not begin it again
    get yard() {
      return this.yard0 || (this.yard0 = new Yard({ A: c.A, still: c.still, dress: c.dress, diff: () => c.opt().diff, assist: () => c.opt().parry, coast: c.coast, upper: c.upper }, menu.stand)); // prettier-ignore
    },
    // a fight in the gap. key: who it is between. open: what to open the yard with. start(yard): once. each(yard, dt)
    yardView(key, open, start, each, frame) {
      const { yard: Y, menu: m } = this;
      return {
        key,
        yaw: 0,
        make: () => {
          const st = m.stand;
          st.sun.visible = false;
          st.floor.scale.setScalar(1.9);
          st.rings.scale.setScalar(1.9);
          Y.open(open);
          Y.live = key;
          start && start(Y);
          return {
            update: (dt) => (each && each(Y, dt), Y.update(dt)),
            after: (w, h) => Y.look(w, h, frame ? frame(Y) : {}),
            dispose: () => {
              st.sun.visible = true;
              st.floor.scale.setScalar(1);
              st.floor.position.z = 0;
              st.rings.scale.setScalar(1);
              Y.live = null;
              Y.close();
            },
          };
        },
      };
    },
    // a small drawing, in the same hand as the others
    draw(d) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
        p = document.createElementNS(s.namespaceURI, 'path');
      s.setAttribute('viewBox', '0 0 48 48');
      p.setAttribute('d', d);
      s.append(p);
      return s;
    },
    // is this one still in the gap
    on: (key) => X.yard0 && X.yard0.live === key,
    // a fight wants room. Held upright there is only so much of it, and the words need some
    slim: () => (innerWidth / innerHeight < 0.9 ? 'half' : 'slim'),
    // where you are and what is playing, written down the first time (main.js, once a frame)
    tick(id) {
      if (menu.on || (X.n = ((X.n || 0) + 1) % 20)) return; // there is no hurry
      const song = c.A.now().id;
      if (id === X.seen && X.song === song) return;
      X.seen = id;
      X.song = song;
      if (!c.led().deeds.hunt) return;
      if (id) notes.note('place', id);
      if (X.song !== 'other') notes.note('tune', X.song);
    },
    add: (id, d) => menu.add(id, { ...d, body: (...a) => (again(), d.body(...a)), every: (...a) => (again(), d.every && d.every(...a)) }), // prettier-ignore
    part: (id, d) => X.parts.push({ id, ...d }),
    // a list that remembers where you were, with an arrow key held down going on by itself
    every(dt, i) {
      const h = X.held;
      if (h && (h.t -= dt) <= 0 && !i.nav) ((i.nav = h.k), (h.t = 0.075));
      // where there is nothing to either side to go to, left and right turn whoever it is round
      const a = document.activeElement;
      if ((i.nav === 'l' || i.nav === 'r') && !(a && a.closest('.lardhome .words,.mtiles,.lardpick,.mline'))) {
        menu.stand.turn(i.nav === 'l' ? -3.4 : 3.4);
        i.nav = null;
      }
    },
  };
  const AR = { ArrowUp: 'u', ArrowDown: 'd' };
  addEventListener('keydown', (e) => !e.repeat && (X.held = AR[e.code] && menu.on ? { k: AR[e.code], t: 0.34 } : null));
  addEventListener('keyup', () => (X.held = null));
  addEventListener('blur', () => (X.held = null));
  folk(X);
  swords(X);
  growing(X);
  places(X);
  more(X);
  const ORDER = ['masters', 'small', 'swords', 'grow', 'places', 'people', 'found', 'scenes', 'music'];
  X.parts.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const L = () => X.parts.filter((p) => !p.on || p.on()),
    P = (id) => X.parts.find((p) => p.id === id),
    at = () => (menu.top && menu.top.id === 'larder' && P(menu.top.tab)) || null;
  // turning to another part, or going out altogether
  let cur = null;
  const left = (p) => {
    if (cur && cur !== p && cur.out) cur.out();
    cur = p;
  };
  X.add('larder', {
    name: () => 'The larder',
    sub: () => (at() ? (at().sub ? at().sub() : '') : 'Everybody you have met is in here somewhere'),
    field: () => (at() ? at().field || 'sea' : 'sun'),
    // somebody who has met hardly anybody has a short list
    leaf: () => (at() ? (at().leaf ? at().leaf() : Object.keys(c.led().m).length < 3 ? spare() : 'half') : innerHeight < 480 && innerWidth > innerHeight ? 'wide' : spare()), // prettier-ignore
    // the home page has no tabs. Every page behind it has all of them, so that a shoulder button goes from one to the next
    tabs: () => (menu.top.tab && menu.top.tab !== 'home' ? L().map((p) => ({ id: p.id, name: p.name })) : []),
    body(box, tab, arg, m) {
      const p = at();
      left(p);
      box.classList.toggle('lardhome', !p);
      if (p) {
        p.body(box, m);
        // a short list is not a long one with the end missing: what there is has the room
        return void box.classList.toggle('lardfew', box.querySelectorAll('.mrow').length < 6);
      }
      box.append(
        m.words(
          ...L().map((q, i) => {
            const n = q.count(),
              b = m.word(q.id, q.name, () => m.open('larder', null, q.id), { first: !i, c: 'lardw' });
            b.append(el('i', '', Array.isArray(n) ? `${n[0]} of ${n[1]}` : n));
            return b;
          }),
        ),
      );
    },
    view(k) {
      const p = at();
      if (p) {
        // whoever was there for the last page does not stay for this one
        const v = p.view ? p.view(k) : undefined,
          fresh = X.at !== p.id;
        X.at = p.id;
        return v === undefined && fresh && p.face ? p.face() : v;
      }
      X.at = null;
      const q = P(k);
      return q && q.face ? q.face() : undefined;
    },
    foot: () => (at() && at().foot ? at().foot() : []),
    every(dt, i, m) {
      X.every(dt, i);
      if (at() && at().every) at().every(dt, i, m);
    },
    out: () => left(null),
  });
  return X;
}
