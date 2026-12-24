// Things you grow: what each of them looks like on you, what it does, and what it would go with. Arts, the two ways each can go, and the ones that know
// each other. Nothing you have not seen is named: it is a shape, and how many of them there are.
import { MUTATIONS, DEEP, TECHS, LESSONS, MASTERS } from './data.js';
import { STYLES, FUSIONS, FORKS, DUETS, kin, mutation } from './forge.js';
import { dress } from './grow.js';
import { wear } from './growths.js';
import { INKCOL } from './rigs.js';
import { el } from './menu.js';
import { ARTS } from './menulardersay.js';
import { few } from './menularder.js';
import { art, grown, play, STRAW } from './menulardershow.js';
const and = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]);
export function growing(X) {
  const { c, menu, notes } = X,
    all = (k) => notes.all(k),
    eaten = (k) => k === 'cut' || all('tech_' + k) > 0 || ((c.led().m || {})[k] || {}).ate > 0,
    // every one of them, in its place
    GROUPS = [
      { id: 'mut', name: 'Growths', L: () => MUTATIONS.map((m) => ({ id: 'm_' + m.id, m, ok: notes.grown(m) })) },
      { id: 'deep', name: 'From very deep', L: () => DEEP.map((m) => ({ id: 'm_' + m.id, m, ok: notes.grown(m) })) },
      { id: 'fus', name: 'Two of them in one', L: () => FUSIONS.map((m) => ({ id: 'f_' + m.id, m, fus: 1, ok: all('fuse_' + m.id) > 0 })) }, // prettier-ignore
      { id: 'art', name: 'Arts', L: () => Object.keys(TECHS).filter((k) => k === 'cut' || notes.hinted(k)).map((k) => ({ id: 'a_' + k, m: TECHS[k], art: k, ok: eaten(k) })) }, // prettier-ignore
      { id: 'fork', name: 'Arts, well fed', L: () => Object.keys(FORKS).filter(eaten).flatMap((k) => FORKS[k].map((f) => ({ id: `k_${k}_${f.id}`, m: f, art: k, fork: f.id, ok: all(`fork_${k}_${f.id}`) > 0 }))) }, // prettier-ignore
      { id: 'pair', name: 'One after another', L: () => (Object.keys(TECHS).filter(eaten).length > 1 ? DUETS.filter((d) => d.of.every(eaten)).map((d) => ({ id: 'd_' + d.id, m: d, art: d.of[0], two: d.of[1], ok: all('duet_' + d.id) > 0 })) : []) }, // prettier-ignore
      { id: 'less', name: 'Lessons', L: () => Object.keys(LESSONS).filter((k) => notes.met(k)).map((k) => ({ id: 'l_' + k, m: LESSONS[k], less: k, ok: ((c.led().m || {})[k] || {}).spared > 0 })) }, // prettier-ignore
    ],
    list = (g) => GROUPS.find((q) => q.id === g).L(),
    groups = () => GROUPS.filter((g) => g.L().some((q) => q.ok));
  let at = 'mut',
    now = null; // the one the words at the top are about
  const total = () => ['mut', 'deep', 'fus', 'art'].map(list).flat();
  // ---- what it goes with, said in full only when it is known
  const goes = (q) => {
    if (q.fus) return `It was ${and(q.m.of.map((k) => mutation(k).name))}.`;
    if (q.two) return `${TECHS[q.art].name}, and ${TECHS[q.two].name} straight after it.`;
    if (q.fork) return `What ${TECHS[q.art].name} can turn into, if you use it enough.`;
    if (q.less) return `From ${MASTERS[q.less].name.replace(/^The /, 'the ')}, for letting them be.`;
    if (q.art) {
      const F = (FORKS[q.art] || []).filter((f) => all(`fork_${q.art}_${f.id}`)),
        n = (FORKS[q.art] || []).length;
      return n ? (F.length ? `Well fed, it was ${and(F.map((f) => f.name))}.` : 'Use it enough, and it turns into one of two other things.') : ''; // prettier-ignore
    }
    const K = kin(q.m.id),
      got = K.filter((f) => all('fuse_' + f.id)),
      L = got.map((f) => `With ${and(f.of.filter((o) => o !== q.m.id).map((o) => mutation(o).name))} it is ${f.name}`);
    if (K.length > got.length) L.push(got.length ? `it would go with ${few(K.length - got.length, 'other thing')} too` : K.length > 1 ? `There are ${K.length} things that it would go with` : 'There is something that it would go with'); // prettier-ignore
    return L.length ? L.map((s, i) => (i && s[0] === 'W' ? 'w' + s.slice(1) : s)).join(', and ') + '.' : '';
  };
  const words = (q) => {
    const d = el('div');
    d.id = 'lardnow';
    if (!q) return d;
    const n = q.ok ? q.m.name : 'Not yet';
    d.append(el('h3', '', n));
    if (q.ok) {
      const s = q.m.style && STYLES[q.m.style];
      d.append(el('p', '', q.m.desc), el('p', 'mnote', [s ? `${s}.` : '', goes(q)].filter(Boolean).join(' ')));
    } else d.append(el('p', '', q.less ? 'They would have something to say to you, if you let them.' : q.art && !q.fork && !q.two ? 'You would have to eat somebody.' : 'It has not happened to you yet.')); // prettier-ignore
    return d;
  };
  // ---- on the hero, and doing it. A clean hero, so that it is plain which of the things on it is this one
  const view = (q) => {
    const key = 'grow_' + q.id;
    now = q;
    if (q.less) return X.body(q.less);
    const blade = c.led().blade;
    return {
      ...X.yardView(
        key,
        {
          foe: STRAW,
          blade,
          dress: (s) => {
            if (q.art) return MASTERS[q.art] && q.art !== 'first' && s.mutate(q.art);
            if (q.fus) (dress(s, q.m.of), wear(s, q.m.id));
            else dress(s, [q.m.id]);
          },
        },
        (Y) => {
          Y.mute = !q.ok;
          if (q.ok) play(Y, () => (q.art ? art(Y, q.art, q.fork, q.two) : grown(Y, q.m, q.fus)));
        },
        null,
        () => (q.art ? { R: 1.7, top: 2.5, el: 0.42, a: 1.3, follow: 1 } : { R: 1.45, top: 2.7, el: 0.3, a: 2.35, you: 1 }),
      ),
      sil: q.ok ? undefined : 0x2a1440,
    };
  };
  X.part('grow', {
    name: 'Things you grow',
    field: 'dusk',
    count: () => [total().filter((q) => q.ok).length, total().length],
    sub: () => few(total().filter((q) => q.ok).length, 'thing') + ', so far',
    on: () => all('hunt') > 1 || total().some((q) => q.ok && q.art !== 'cut'),
    face: () => {
      const L = [...list('fus'), ...list('mut')].filter((q) => q.ok);
      return L.length ? view(L[0]) : 'you';
    },
    body(box, m) {
      const G = groups();
      if (!G.some((g) => g.id === at)) at = (G[0] || GROUPS[0]).id;
      const L = list(at),
        ok = L.filter((q) => q.ok).length,
        pick = el('div', 'lardpick');
      pick.append(...G.map((g) => m.btn('g_' + g.id, g.name, () => ((at = g.id), (menu.top.y = 0), menu.draw()), { on: g.id === at, c: '' }))); // prettier-ignore
      pick.querySelectorAll('button').forEach((b) => (b.className = ''));
      if (!now || !L.some((q) => q.id === now.id)) now = L.find((q) => q.ok) || L[0];
      box.append(
        pick,
        words(now),
        m.tiles(
          ...L.map((q) => {
            const g = q.art || q.less ? X.draw(ARTS[q.art || 'less']) : c.glyph(q.fus ? q.m.of[0] : q.m.id),
              b = m.tile(q.id, q.ok ? q.m.name : '', g, () => (show(q), X.hit()), { no: !q.ok, first: now && q.id === now.id });
            if (q.fus) g.append(...[...c.glyph(q.m.of[1]).children].map((o) => (o.setAttribute('transform', 'translate(9 9) scale(.8)'), o))); // prettier-ignore
            if (q.art) g.style.color = '#' + (INKCOL[q.art] ?? 0x2a7fd0).toString(16).padStart(6, '0');
            if (!q.ok) b.setAttribute('aria-label', 'Not yet');
            return b;
          }),
        ),
        el('p', 'mnote', ok < L.length ? `${ok} of ${L.length}.` : `All ${L.length} of them.`),
      );
    },
    view(k) {
      const q = k && list(at).find((o) => o.id === k);
      if (!q) return now && list(at).some((o) => o.id === now.id) ? view(now) : undefined;
      show(q);
      return view(q);
    },
    foot: () => [['tech', 'Again', () => X.on('grow_' + (now && now.id)) && X.yard.redo && X.yard.redo()]],
  });
  const show = (q) => {
    now = q;
    const w = document.getElementById('lardnow');
    if (w) w.replaceWith(words(q));
  };
  // from somebody else's page: straight to one of them
  X.toGrow = (id) => {
    at = GROUPS.find((g) => g.L().some((q) => q.id === id)).id;
    now = list(at).find((q) => q.id === id);
    menu.open('larder', null, 'grow');
    menu.top.k = id;
    menu.draw(true);
  };
}
