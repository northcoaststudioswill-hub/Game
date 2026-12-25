// Ways to play: every one of them is a place, and you can see it. One line each in modes(): what it is, how long it takes, the best you have done, and how to get there.
// What has not turned up yet is not here (unfold.js), unless you have already met what leads to it: then there is a shape, and what to do about it.
import { el } from './menu.js';
import { Places } from './frontplaces.js';
import { mmss } from './ringui.js';
import { RIGS } from './rigs.js';
import { total } from './trials.js';
import { TIDES } from './tides.js';
import { homes } from './shoretalk.js';
// one picture each, drawn the way the cards are
const PIC = {
  hunt: 'M5 42h10v-9h9v-9h9v-9h10M38 4v9M33 9l5-5 5 5',
  shore: 'M4 38q10-9 20-9t20 9M4 44h40M14 30V20l8-7 8 7v9M20 29v-6h4v6M37 31q-1-11 4-15M41 16q-6-3-8 2M41 16q4-3 5 2',
  tides: 'M6 41q6-6 12 0t12 0 12 0M6 31q6-6 12 0t12 0 12 0M24 22V6M17 13l7-7 7 7',
  rush: 'M6 43V7h36v36M24 7v6M24 13a12 12 0 1 0 .1 0M24 21a4 4 0 1 0 .1 0',
  short: 'M9 43V6h20v37M29 8l10 5v26l-10 4M23 25h.5M4 43h40',
  under: 'M5 43h38M5 33h38V21H18L5 33M12 38h7M25 38h3',
  duel: 'M8 7l27 27M40 7L13 34M29 39l9-9M19 39l-9-9M36 36l6 6M12 36l-6 6',
  trials: 'M8 11h32v31H8zM24 11V4M15 30l5 5 13-15M15 19h8',
  table: 'M4 21h40M9 21v21M39 21v21M13 21q0-10 11-10t11 10M24 11V7',
  two: 'M14 8q10 4 8 26H6Q4 12 14 8zM34 8q10 4 8 26H26Q24 12 34 8zM10 22h.5M17 22h.5M30 22h.5M37 22h.5M14 40v3M34 40v3',
  book: 'M24 12q-8-6-19-4v30q11-2 19 4 8-6 19-4V8q-11-2-19 4zM24 12v30M11 17l7 1M11 25l7 1',
  practice: 'M24 20v24M9 25h30M24 8a6 6 0 1 0 .1 0M12 8h24M16 8l4-5h8l4 5',
  road: 'M5 36h38l-4 7H9zM21 36V5M21 8q16 6 16 21H21',
  pell: 'M17 5h14v9H17zM20 14h8l-2 29h-4zM11 22l9-3M37 22l-9-3',
};
function pic(id) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 48 48');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<path class="mis" d="${PIC[id]}"/><path d="${PIC[id]}"/>`;
  return s;
}
const few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
export function modes(F) {
  const { c, menu } = F,
    L = c.led(),
    s = c.store.get(),
    has = (k) => c.unfold.has(k),
    ended = Object.keys(s.ends || {}).length > 0,
    { ring, depths } = c,
    g = ring.g,
    M = [],
    add = (v) => M.push(v),
    // by way of the shore, because that is where it is
    at = (tab, via) => () => F.home(() => (tab ? ring.ui.open(tab) : ring.ui.openBook()), via);
  add({ id: 'hunt', in: 'stair', name: 'The hunt', what: 'Up the stair, a master to a floor. Eat them, or do not.', long: 'About twenty minutes', best: L.best ? `Best ${mmss(L.best)}` : '', go: () => F.fresh() }); // prettier-ignore
  if (F.been) add({ id: 'shore', in: 'stair', name: 'The shore', what: 'Where everybody lives whom you did not eat. It is where hunts come home to.', long: 'As long as you like', best: homes(c.shore.S, L).length ? `${few(homes(c.shore.S, L).length, 'person', 'people')} there` : 'Nobody there yet', go: () => F.home() }); // prettier-ignore
  if (depths.after() && has('tides')) add({ id: 'tides', in: 'stair', name: 'A higher tide', what: 'The same stair, and something worse about it each time you ask.', long: 'About twenty minutes', best: depths.T.done ? `Climbed ${depths.T.done} of ${TIDES.length}` : '', go: () => menu.open('hunt', { k: 'new', at: 't_' + Math.min(depths.top(), depths.T.set || 0) }) }); // prettier-ignore
  if (ended && has('rush')) add({ id: 'rush', in: 'stair', name: 'Five courses', what: 'One master after another, against the clock.', long: 'About five minutes', best: L.rush ? `Best ${mmss(L.rush)}` : '', go: () => menu.open('hunt', { k: 'rush' }) }); // prettier-ignore
  else if (ended) add({ id: 'rush', in: 'stair', name: 'Something with a gong', what: 'It is being put up on the shore. Come home from another hunt or two.' }); // prettier-ignore
  if (c.upper.open() && Object.keys(c.upper.L.ends).length) add({ id: 'short', in: 'stair', name: 'The short way up', what: 'By the back stairs. They come out behind the chair.', long: 'About ten minutes', best: c.upper.L.short ? `${few(c.upper.L.short, 'time')} so far` : '', go: () => menu.open('hunt', { k: 'short' }) }); // prettier-ignore
  if (depths.T.open) add({ id: 'under', in: 'stair', name: 'Under the bottom step', what: 'No sword. Whoever lives on the shore comes down with you.', long: 'About ten minutes', best: depths.T.below ? 'You have been to the bottom' : '', go: () => F.leave(() => depths.under(true)) }); // prettier-ignore
  if (ring.has('ring')) {
    add({ id: 'duel', in: 'ring', name: 'A duel', what: 'Anybody you have met, on the sand, for the pleasure of it.', long: 'Two minutes', best: g.n ? few(g.n, 'bout') : '', go: at('duel', 'ring') }); // prettier-ignore
    if (ring.has('trials')) add({ id: 'trials', in: 'ring', name: 'Trials', what: 'Thirty fights, written on slates. Three marks each.', long: 'A minute each', best: total(g.got) ? few(total(g.got), 'mark') : '', go: at('trials', 'ring') }); // prettier-ignore
    else add({ id: 'trials', in: 'ring', name: 'Some empty hooks', what: 'Something will be hung up here once you have fought in the ring.' }); // prettier-ignore
    if (ring.has('table')) add({ id: 'table', in: 'ring', name: 'The long table', what: 'Course after course, until one of them is you.', long: 'As long as you last', best: g.table.best ? `Best: ${few(g.table.best, 'course')}` : '', go: at('table', 'longtable') }); // prettier-ignore
    if (ring.has('two')) add({ id: 'two', in: 'ring', name: 'Two players', what: 'Somebody beside you, one sword each.', long: 'First to three', best: '', go: at('two', 'ring') }); // prettier-ignore
    if (ring.has('book')) add({ id: 'book', in: 'ring', name: 'Watch a fight again', what: 'Every fight is written down. Look at it from anywhere, or have another go at it.', long: '', best: ring.book.fights.length ? `${ring.book.fights.length} kept` : '', go: at(null, 'fights') }); // prettier-ignore
  }
  if (menu.S.practice) add({ id: 'practice', in: ring.has('ring') ? 'ring' : 'stair', name: 'The practice yard', what: 'Somebody made of straw, who does not mind.', long: 'As long as you like', best: '', go: () => menu.open('practice') }); // prettier-ignore
  if (ended && has('road')) add({ id: 'road', in: 'else', name: 'Along the coast', what: 'A raft, a chart, and a different sea every time.', long: 'About half an hour', best: c.coast.L.done ? `Reached the end ${few(c.coast.L.done, 'time')}` : c.coast.L.n ? few(c.coast.L.n, 'journey') : '', go: () => (c.coast.L.asked ? menu.open('hunt', { k: 'road' }) : F.home()) }); // prettier-ignore
  if (c.pell.found) add({ id: 'pell', in: 'else', name: 'The other one', what: 'You are the scabbard. There is somebody up there with your sword.', long: 'About twenty minutes', best: c.pell.L.run ? 'One going on now' : 'Is at home', go: () => (c.A.play('knock'), F.leave(() => c.pell.enter('title'))) }); // prettier-ignore
  return M;
}
const TABS = [['stair', 'The stair'], ['ring', 'The ring'], ['else', 'Elsewhere']]; // prettier-ignore
export function playScreen(F) {
  const { c, menu } = F;
  let P = null;
  const foe = () => {
    const m = c.ring.masters().filter((k) => k !== 'first');
    return m[m.length - 1];
  };
  return {
    name: 'Ways to play',
    field: () => 'sea',
    tabs() {
      const M = modes(F);
      return M.length < 7 ? [] : TABS.filter(([k]) => M.some((m) => m.in === k)).map(([id, name]) => ({ id, name }));
    },
    view(k) {
      P = P || new Places(menu, c);
      const m = modes(F).find((q) => q.id === k);
      return k == null || !m
        ? undefined
        : m.go
          ? P.view(
              k,
              foe(),
              homes(c.shore.S, c.led()).filter((q) => RIGS[q]),
            )
          : { who: null, key: 'x' + k };
    },
    out: () => P && P.out(),
    body(box, tab) {
      const M = modes(F).filter((m) => !tab || m.in === tab),
        L = el('div', 'frm');
      for (const m of M) {
        const b = el('button', 'frp');
        if (m.go) b.append(pic(m.id));
        else b.append(el('i', 'frq', '?'));
        const t = el('div');
        t.append(el('b', '', m.name), el('span', '', m.what));
        const n = el('small', '', [m.long, m.best].filter(Boolean).join('. '));
        if (m.go) t.append(n);
        b.append(t);
        L.append(menu.bind(b, m.id, () => (m.go ? menu.cut(b, m.go) : 0), { no: !m.go, cut: 1 }));
      }
      box.append(L);
    },
  };
}
