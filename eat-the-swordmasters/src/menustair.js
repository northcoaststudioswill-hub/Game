// The map of the stair (`stairmap`): what is known about every floor of it, on this hunt and all the others. menutower.js draws it.
// Everything here is read out of what is kept already: the hunt, who has been met, and where you fell (deeds.heldfell_<floor>_<room>, floors from 0, 9 under the step).
import { el } from './menu.js';
import { face } from './menuheld.js';
import { FLOORS, SEATS, MASTERS } from './data.js';
import { DOORS, rooms } from './run.js';
import { mendRun } from './save.js';
import { UPFLOORS, LAW } from './upper.js';
import { UPSEATS } from './upperdata.js';
import { LEVELS } from './below.js';
import { PIECES } from './wideset.js';
import { homes } from './shoretalk.js';
import * as D from './deeds.js';
import { tower, TALL } from './menutower.js';
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  num = (n) => NUM[n] || String(n),
  times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : num(n) + ' times'),
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  mid = (k) => MASTERS[k].name.replace(/^The /, 'the ');
// one number for a place on the way up, for the deeds and for run.heldway
export const spot = (run) => (run.below ? 9 : run.upper ? 5 + run.upper.f : run.floor | 0);
export function floors(x) {
  const led = x.led(),
    S = (x.sv().shore && x.shore.S) || x.shore.S,
    live = x.run(),
    // on the shore there may still be a hunt that is waiting
    run =
      live && !live.ring && !live.kidL && !live.road && !x.pell.on
        ? live
        : live
          ? null
          : mendRun(x.sv().run ? structuredClone(x.sv().run) : null),
    R = run && !run.road ? run : null,
    here = R ? spot(R) : -1,
    way = (R && R.heldway) || {},
    d = D.fold(led.deeds || {}, live && live.deeds && live === R ? live.deeds : {}),
    met = (k) => !!(led.m[k] && (led.m[k].ate || led.m[k].spared)),
    home = homes(S, led),
    got = [0, 1, 2, 3, 4].map((f) => !f || f <= here || f < D.get(d, 'floor') || SEATS[f - 1].some(met) || SEATS[f].some(met)),
    out = [],
    one = (key, id, name, seats, known, n, o = {}) => {
      const r = here === key ? (key === 9 ? R.level | 0 : R.room) : -1,
        done = here < 0 || (key === 9) !== (here === 9) ? 0 : key < here ? n : key === here ? r : 0,
        today = R && R.seats && !R.rush && key < 5 && key <= here ? R.seats[key] : R && R.upper && key > 4 && key <= here ? (R.upper.seats || [])[key - 5] : null, // prettier-ignore
        m = seats.filter(met).sort((a, b) => (b === today) - (a === today));
      out.push({
        key, id, name, known, n, done, seats, today, met: m, home: seats.filter((k) => home.includes(k)), here: r, y: (key + 1) * TALL,
        who: known ? m : [], fell: Array.from({ length: n + 1 }, (_, j) => D.get(d, `heldfell_${key}_${j}`)),
        way: Array.from({ length: n }, (_, j) => (Object.hasOwn(DOORS, way[key * 10 + j]) ? way[key * 10 + j] : null)), ...o,
      }); // prettier-ignore
    };
  const T = led.tide || {},
    U = x.upper.L;
  if (T.open || T.below || here === 9) one(9, 'under', 'Under the bottom step', [], true, LEVELS.length, { y: -TALL, law: 'There is no sword down there. There is a table.', n: LEVELS.length }); // prettier-ignore
  out.push({ key: 'shore', id: 'tide', name: 'The shore', flat: 1, known: true, y: 0, n: 0, done: 0, here: live ? -1 : 0, seats: [], met: [], who: [], home, fell: [0], way: [] }); // prettier-ignore
  FLOORS.forEach((f, i) => {
    const w = R && R.wide,
      n = i < 4 ? (R ? rooms(R, i) : x.has('wlong') ? 5 : x.has('wpiece') ? 4 : 3) : x.has('wlong') || (w && w.top) ? 1 : 0,
      p = w && !R.rush && i >= Math.min(4, here) && (i < 4 ? w.mid >= 0 : w.top) ? w.pc[i] : null,
      j = i < 4 ? w && w.mid : 0;
    one(i, f.id, f.name, SEATS[i], got[i], n, {
      ahead: p && got[i] && !(i === here && R.room >= j) ? [j, ((led.wide || {}).seen || {})[p] ? PIECES[p].name : null] : null,
    });
  });
  if (x.upper.open() || here > 4) UPFLOORS.forEach((f, i) => one(5 + i, f.id, f.name, UPSEATS[i], here >= 5 + i || U.top > i || UPSEATS[i].some(met), 3, { law: LAW[f.id] + '.' })); // prettier-ignore
  return { F: out, home, run: R, here };
}
// all of it, for anybody who wants it standing there. at: which floor to look at
export function towerView(H, at) {
  const x = H.x;
  return {
    key: 'tower' + at, h: 8.6, wide: 9.6, low: 4.9, bare: 1, yaw: 0,
    make: (g) => {
      const D0 = floors(x),
        i = D0.F.findIndex((f) => f.key === (D0.here >= 0 ? D0.here : at)),
        t = make(H, g, D0);
      t.set(i < 0 ? 0 : i);
      return { update: (dt, c) => t.update(dt, c, x.still()), dispose: () => t.dispose() };
    },
  }; // prettier-ignore
}
const make = (H, g, D0) => {
  const f = D0.F.find((q) => q.key === D0.here);
  return tower(g, D0.F, { home: D0.home, blade: H.x.sim().p.blade || H.x.led().blade, you: f && !f.flat ? `${f.key}.${Math.min(f.here, f.n)}` : null }); // prettier-ignore
};
export function stairScreen(H) {
  const m = H.menu,
    x = H.x;
  let D0 = null,
    T = null,
    sel = 0,
    say = null;
  const pick = (i) => {
    if (i < 0 || i >= D0.F.length) return;
    sel = i;
    if (T) T.set(i);
    tell(D0.F[i]);
    const b = document.querySelector(`#mn-b [data-k="${i}"]`);
    if (!b) return;
    document.querySelectorAll('.heldst .mrow').forEach((q) => q.setAttribute('aria-current', q === b));
    b.scrollIntoView({ block: 'nearest' });
  };
  // everything known about one floor
  const tell = (f) => {
    if (!say) return;
    const L = [],
      led = x.led(),
      of = D0.F.filter((q) => q.key < 9).length,
      fell = f.fell.reduce((a, b) => a + b, 0);
    if (f.flat) {
      L.push(el('p', '', f.home.length ? `${cap(num(f.home.length))} ${f.home.length === 1 ? 'person lives' : 'people live'} here because you left them breathing.` : 'Nobody lives here yet. Anybody you spare may come down.')); // prettier-ignore
      if (f.home.length) {
        const u = el('div', 'heldwho');
        u.append(...f.home.map((k) => chip(k, MASTERS[k].name)));
        L.push(u);
      }
    } else if (!f.known) L.push(el('p', '', 'You have not been this far. From below it is a shape.'));
    else {
      if (f.key < 9) L.push(el('small', '', `Floor ${f.key + 1} of ${of}`));
      if (f.law) L.push(el('p', '', f.law));
      const doors = el('ol', 'heldrooms');
      for (let j = 0; j <= f.n; j++) {
        const q = el('li'),
          k = f.way[j],
          last = j === f.n,
          past = j < f.done,
          ahead = f.ahead && f.ahead[0] === j;
        if (last && f.key === 9) break;
        q.className = j === f.here ? 'now' : past ? 'past' : '';
        const t = last ? 'The end' : k ? DOORS[k].name : past ? 'A fight' : ahead ? f.ahead[1] || 'Something is going on' : j === f.here ? 'This one' : ''; // prettier-ignore
        q.append(last ? (f.met.length ? face(f.met[0]) : el('b', '', '?')) : k ? x.glyph(k) : past ? x.glyph('hunt') : ahead ? x.glyph('stranger') : el('b', '', j + 1)); // prettier-ignore
        q.append(el('span', '', t || (D0.run && !last ? 'Not yet' : '')));
        if (f.fell[j]) q.append(el('i', '', f.fell[j]));
        q.title = t;
        doors.append(q);
      }
      if (f.n || f.key < 9) L.push(doors);
      if (f.seats.length) {
        const u = el('div', 'heldwho');
        for (const k of f.seats) {
          const r = led.m[k],
            on = f.met.includes(k);
          const c = chip(on ? k : null, on ? MASTERS[k].name : 'Somebody you have not met', on ? [f.today === k && (f.done > f.n - 1 && f.key < D0.here ? 'was here today' : 'here today'), r.ate && `eaten ${times(r.ate)}`, r.spared && `spared ${times(r.spared)}`, f.home.includes(k) && 'lives on the shore'].filter(Boolean).join(', ') : ''); // prettier-ignore
          u.append(c);
        }
        L.push(u);
      }
      if (fell) {
        const top = f.fell.indexOf(Math.max(...f.fell));
        L.push(el('p', 'heldfell', `You have fallen here ${times(fell)}${fell > 1 && f.fell[top] > 1 ? `, ${f.fell[top] === fell ? 'always' : 'mostly'} ${top >= f.n && f.key < 9 ? 'at the last door' : `in the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][top]} room`}` : ''}.`)); // prettier-ignore
      }
    }
    say.replaceChildren(el('b', '', f.known ? f.name : 'Further up'), ...L);
  };
  const chip = (k, name, more) => {
    const c = el('div', k ? '' : 'no'),
      t = el('span');
    c.append(k ? face(k) : el('b', '', '?'));
    t.append(el('strong', '', name));
    if (more) t.append(' ' + cap(more) + '.');
    c.append(t);
    return c;
  };
  let y0 = null;
  addEventListener('pointerdown', (e) => (y0 = e.target.id === 'mn-win' ? e.clientY : null));
  addEventListener('pointerup', () => (y0 = null));
  const mine = () => m.on && m.top.id === 'stairmap' && D0;
  addEventListener('pointermove', (e) => {
    if (y0 == null || !mine() || Math.abs(e.clientY - y0) < 56) return;
    const d = e.clientY > y0 ? 1 : -1;
    y0 = e.clientY;
    go(d);
  });
  let turned = 0;
  addEventListener('wheel', (e) => {
    if (!mine() || e.target.id !== 'mn-win' || performance.now() - turned < 160) return;
    turned = performance.now();
    go(e.deltaY < 0 ? 1 : -1);
  }, { passive: true }); // prettier-ignore
  const go = (d) => {
    const i = sel + d;
    if (i < 0 || i >= D0.F.length) return;
    x.A.play('ui');
    const b = document.querySelector(`#mn-b [data-k="${i}"]`);
    if (x.I.device !== 'touch') b.focus({ preventScroll: true });
    pick(i);
  };
  return {
    name: 'The stair',
    sub: () => {
      const q = D0 || floors(x),
        f = q.F.find((o) => o.key === q.here);
      if (!f) return '';
      const at = f.key === 9 ? 'under the bottom step' : `at ${f.name.replace(/^The /, 'the ')}`;
      return x.run() ? `You are ${at}` : `Your place is kept ${at}`;
    },
    field: () => 'sea',
    out: () => ((T = null), (D0 = null)),
    view: (k) => {
      if (k != null) pick(+k);
      return {
        key: 'tower' + D0.at, h: 8.6, wide: 9.6, low: 4.9, bare: 1, yaw: 0,
        make: (g) => {
          const t = (T = make(H, g, D0)); // it is still standing there for a moment after the page has gone
          t.set(sel);
          return { update: (dt, c) => t.update(dt, c, x.still()), dispose: () => t.dispose() };
        },
      }; // prettier-ignore
    },
    body: (box) => {
      if (!D0) ((D0 = floors(x)), (D0.at = performance.now()));
      const i0 = D0.F.findIndex((f) => f.key === D0.here);
      if (m.top.k == null) sel = i0 >= 0 ? i0 : D0.F.findIndex((f) => f.key === 0);
      else sel = +m.top.k || 0;
      say = el('div', 'heldfloor');
      say.setAttribute('aria-live', 'polite');
      const L = m.rows(
        ...D0.F.map((f, i) => {
          const n = f.fell.reduce((a, b) => a + b, 0),
            s = el('em');
          if (i === i0) s.append(el('u', '', 'You'));
          if (n) s.append(el('i', '', n));
          if (!f.known) s.append('Not yet');
          const b = m.row(String(i), f.name, '', s, () => pick(i), { first: i === sel });
          b.setAttribute('aria-label', `${f.name}${i === i0 ? ', you are here' : ''}${n ? `, fallen here ${times(n)}` : ''}${f.known ? '' : ', not yet'}`); // prettier-ignore
          if (!f.known) ((b.querySelector('b').textContent = 'Further up'), b.classList.add('un'));
          return b;
        }).reverse(),
      );
      const G = el('div', 'heldst');
      G.style.setProperty('--n', D0.F.length);
      G.append(L, say);
      box.append(G);
      pick(sel);
    },
  };
}
