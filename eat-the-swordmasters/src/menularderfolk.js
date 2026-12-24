// Masters and small ones: a list, a page each, and every blow they have, done in front of you by the real rules, as slowly as you like.
import { MASTERS, ENEMIES, TECHS, LESSONS, FLOORS, SEATS, DIFFS, GLINT } from './data.js';
import { FOES } from './below.js';
import { FOLK } from './roaddata.js';
import { UPPER, UPFOLK, UPSEATS } from './upperdata.js';
import { WFOLK } from './widedata.js';
import { UPFLOORS } from './upper.js';
import { isRival, RIVALS } from './widerivals.js';
import { el } from './menu.js';
import { few, clock } from './menularder.js';
import { defOf } from './menularderyard.js';
import { blowName, adviceOf, answer, times } from './menularderwords.js';
import { SMALL } from './menulardersay.js';
import { SIZE } from './menulardersize.js';
export { SIZE };
export const sizeOf = (k) => ({ h: (SIZE[k] || [2.6])[0], wide: (SIZE[k] || [0, 2.6])[1] });
const para = (t, k = '') => el('p', k, t); // menu.p is the panel itself
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function folk(X) {
  const { c, menu, notes } = X,
    all = Object.keys(MASTERS),
    odd = ['nobody', 'rest'],
    who = () => [...all, ...odd].filter((k) => notes.hinted(k)),
    WHERE = [
      ['The Reed Flats', ['skit', 'spear', 'clam']],
      ['The Shell Abbey', ['jelly', 'shell', 'urchin', 'nurse']],
      ['The Thread Weir', ['eel', 'bell', 'half']],
      ['The Lantern Deep', ['huff', 'angler']],
      ['On the way up', Object.keys(WFOLK)],
      ['Along the coast', Object.keys(FOLK)],
      ['Above the chair', Object.keys(UPFOLK).filter((k) => k !== 'pod')],
      ['Under the bottom step', ['hat', 'guest']],
      ['Special occasions', ['second', 'snatch', 'post']],
    ],
    small = WHERE.flatMap(([, L]) => L).filter((k, i, A) => defOf(k) && A.indexOf(k) === i),
    seen = () => small.filter((k) => notes.met(k)),
    nameOf = (k) => (defOf(k) || {}).name,
    lineOf = (k) => (defOf(k) || {}).epithet || SMALL[k] || '';
  X.nameOf = nameOf;
  X.body = (k, o = {}) => ({ who: k, yaw: 0.35, ...sizeOf(k), ...o });
  // what stands there for somebody you have not met
  const shape = (k) => X.body(k, { key: 'shape', sil: 0x2a1440 });
  const seat = (k) => {
    const f = SEATS.findIndex((L) => L.includes(k));
    if (f >= 0) return FLOORS[f].name;
    const u = UPSEATS.findIndex((L) => L.includes(k));
    return u >= 0
      ? UPFLOORS[u].name
      : k === 'nobody'
        ? 'Under the bottom step'
        : UPPER[k]
          ? 'Above the chair'
          : 'Along the coast';
  };
  // ================================================================ the two lists
  const said = (k) => {
    const r = notes.record(k),
      L = [r.ate && `eaten ${r.ate}`, r.spared && `spared ${r.spared}`].filter(Boolean);
    return L.join(', ') || (r.fell ? `fell to them ${r.fell}` : 'met');
  };
  X.part('masters', {
    name: 'Masters',
    field: 'sea',
    count: () => [who().filter((k) => notes.met(k)).length, who().length],
    sub: () => `${who().filter((k) => notes.met(k)).length} of ${who().length} met`,
    face: () => {
      const k = [...who()].reverse().find((q) => notes.met(q));
      return k ? X.body(k) : shape('reed');
    },
    body(box, m) {
      // whoever is waiting where you have already been is a shape. Of the rest it is only said that there are some
      const near = (k) => SEATS.findIndex((q) => q.includes(k)) < Math.max(1, notes.all('floor')),
        L = who().filter((k) => notes.met(k) || near(k)),
        left = who().length - L.length;
      box.append(
        m.rows(
          ...L.map((k) => {
            const ok = notes.met(k);
            return m.row(k, ok ? nameOf(k) : 'Somebody', ok ? lineOf(k) : 'You have not met.', ok ? said(k) : '', ok ? () => m.open('lardwho', { k }) : () => {}, { no: !ok }); // prettier-ignore
          }),
          left ? m.row('none', 'More of them', 'Further on.', null, null, { no: 1 }) : null,
        ),
      );
    },
    view: (k) => (!k || !defOf(k) ? undefined : notes.met(k) ? X.body(k) : shape(k)),
  });
  X.part('small', {
    name: 'Small ones',
    field: 'gold',
    on: () => seen().length > 0,
    count: () => few(seen().length, 'kind'),
    sub: () => `${few(seen().length, 'kind')}, so far`,
    face: () => X.body(seen()[seen().length - 1]),
    body(box, m) {
      for (const [t, L] of WHERE) {
        const S = L.filter((k) => seen().includes(k));
        if (!S.length) continue;
        const left = L.length - S.length;
        box.append(
          m.h(t),
          m.rows(
            ...S.map((k) =>
              m.row(k, nameOf(k), SMALL[k], notes.all('kill_' + k) || null, () => m.open('lardwho', { k, small: 1 })),
            ),
            left && t !== 'Special occasions' ? m.row('none', left === 1 ? 'One more' : 'More of them', 'You have not met.', null, null, { no: 1 }) : null, // prettier-ignore
          ),
        );
      }
    },
    view: (k) => (k && defOf(k) ? X.body(k) : undefined),
  });
  // ================================================================ one of them
  const list = (a) => (a.small ? seen() : who().filter((k) => notes.met(k)));
  const step = (d) => {
    const a = menu.top.arg,
      L = list(a);
    a.k = L[(L.indexOf(a.k) + d + L.length) % L.length];
    a.i = 0;
    Object.assign(menu.top, { k: null, y: 0 });
    menu.draw(true);
  };
  const RATE = [
    [1, 'As it is'],
    [0.5, 'Half as fast'],
    [0.22, 'Slowly'],
    [0, 'One moment at a time'],
  ];
  let rate = 0,
    mode = 'answer';
  const strings = (k) => {
      const ph = k in MASTERS || k === 'nobody' || k === 'rest' ? notes.record(k).ph : 3;
      return defOf(k)
        .strings.filter((s) => s.steps.length)
        .map((s, i) => ({ s, i, known: (s.p || s.only || 1) <= ph }));
    },
    glintOf = () => GLINT * (DIFFS[c.opt().diff] || DIFFS.swim).glint;
  // the yard, and which blow it is in the middle of
  const yard = (a) => {
    const key = 'yard_' + a.k,
      B = () => strings(a.k).filter((q) => q.known)[a.i || 0];
    return X.yardView(
      key,
      { foe: a.k },
      (Y) => {
        a.step = 0;
        const b = B();
        if (b) set(Y, b.s);
      },
      (Y) => paint(Y, a),
      () => ({ top: Math.min(5.6, sizeOf(a.k).h + 0.1), R: 1.7 }),
    );
  };
  const set = (Y, s) => {
    const r = c.still() ? 0 : RATE[rate][0];
    Y.rate = r || 1;
    if (r) {
      Y.held = 0;
      Y.blow(s, mode);
    } else {
      Y.mode = mode;
      Y.show = s;
      Y.gap = null;
      Y.blow({ ...s }, mode);
      Y.held = 1;
      moment(Y, menu.top.arg, 0);
    }
  };
  // one moment at a time
  const moment = (Y, a, d) => {
    const n = Math.max(0, (a.step || 0) + d),
      got = Y.stop(n);
    a.step = got ? n : 0;
    a.at = got || Y.stop(0);
    a.said = 0;
  };
  // the bar along the top goes with it
  let bar = null;
  const paint = (Y, a) => {
    if (!bar || !bar.isConnected) return;
    const n = Y.held ? (a.at ? [a.at[0], a.at[1], a.at[1] === 'pre' ? 0.95 : 0.6] : null) : Y.now();
    [...bar.children].forEach((q, i) => {
      const T = q.T,
        on = n && n[0] === i,
        past = n && n[0] > i,
        sum = T[0] + T[1],
        u = past ? 1 : !on ? 0 : n[1] === 'pre' ? (n[2] * T[0]) / sum : n[1] === 'glint' ? (T[0] + n[2] * T[1]) / sum : 1; // prettier-ignore
      q.firstChild.style.setProperty('--u', u.toFixed(3));
      q.classList.toggle('hit', !!on && (n[1] === 'act' || (n[1] === 'rec' && n[2] < 0.5)));
    });
    if (Y.held && a.at && !a.said) {
      a.said = 1;
      const w = document.getElementById('lardat');
      if (w) w.textContent = { pre: 'The wind-up. Nothing to do yet.', glint: 'The glint. This is when to decide.', act: 'It lands. This is when to have done it.' }[a.at[1]]; // prettier-ignore
    }
  };
  const nowBox = (a) => {
    const L = strings(a.k).filter((q) => q.known),
      b = L[(a.i = Math.min(a.i || 0, L.length - 1))],
      d = el('div');
    d.id = 'lardnow';
    if (!b) return d;
    bar = el('div', 'lardbar');
    bar.setAttribute('aria-hidden', 'true');
    const T = times(b.s, glintOf());
    b.s.steps.forEach((s, i) => {
      const q = el('span', answer(s)[0]),
        sum = T[i][0] + T[i][1];
      q.T = T[i];
      q.style.setProperty('--w', Math.max(0.3, sum + Math.min(0.5, T[i][2])).toFixed(2));
      const g = el('b');
      g.style.width = `${Math.round((T[i][1] / Math.max(0.05, sum)) * 100)}%`;
      q.append(el('u'), g);
      bar.append(q);
    });
    const st = c.still() || !RATE[rate][0];
    d.append(el('h3', '', blowName(b.s)), bar, el('p', '', mode === 'answer' || st ? adviceOf(b.s) : 'You are only standing there. Watch where it lands.')); // prettier-ignore
    if (st) {
      const w = el('p');
      w.id = 'lardat';
      d.append(
        w,
        menu.line(
          menu.btn('lardback', 'Before', () => X.on('yard_' + a.k) && moment(X.yard, a, -1)),
          menu.btn('lardon', 'And then', () => X.on('yard_' + a.k) && moment(X.yard, a, 1)),
        ),
      );
    }
    return d;
  };
  const pick = (a, i) => {
    if (a.i === i && document.getElementById('lardnow')) return;
    a.i = i;
    a.step = 0;
    const was = document.getElementById('lardnow');
    if (was) was.replaceWith(nowBox(a));
    [...document.querySelectorAll('.lardblow')].forEach((q) =>
      q.setAttribute('aria-current', String(q.dataset.k === 'blow' + i)),
    );
    const b = strings(a.k).filter((q) => q.known)[i];
    if (b && X.on('yard_' + a.k)) set(X.yard, b.s);
  };
  const blows = (box, a, m) => {
    const L = strings(a.k),
      K = L.filter((q) => q.known);
    box.append(nowBox(a));
    box.append(
      m.rows(
        ...K.map(({ s }, i) => {
          const b = m.row('blow' + i, '', '', null, () => (pick(a, i), X.on('yard_' + a.k) && !X.yard.held && ((X.yard.show = null), set(X.yard, s)))), // prettier-ignore
            t = el('div'),
            p = el('div', 'lardpips');
          b.classList.add('lardblow');
          t.append(el('span', '', blowName(s)));
          s.steps.forEach((q) => p.append(el('i', answer(q)[0])));
          b.replaceChildren(el('b', '', i + 1), t, p);
          b.setAttribute('aria-current', String(i === (a.i || 0)));
          if (i === (a.i || 0)) b.dataset.first = 1;
          return b;
        }),
        K.length < L.length ? m.row('none', '', `${cap(few(L.length - K.length, 'other'))}, that you have not seen yet.`, null, null, { no: 1 }) : null, // prettier-ignore
      ),
    );
  };
  const about = (box, a, m) => {
    const k = a.k,
      d = defOf(k),
      n = strings(k).length,
      go = m.word('watch', a.small ? 'Watch what it does' : 'Watch every blow', () => m.to('blows', true), {
        first: 1,
        c: 'lardgo',
      });
    if (a.small) {
      const f = notes.all('kill_' + k);
      box.append(para(SMALL[k]));
      if (n) box.append(m.words(go));
      box.append(m.facts(f ? m.fact(f, 'put down') : null, d.hp < 500 ? m.fact(d.hp, 'health') : null));
      const t = traits(d);
      if (t.length) box.append(m.rows(...t.map(([x, y]) => m.row('none', x, y))));
      return;
    }
    const r = notes.record(k);
    box.append(para(lineOf(k), 'mnote'));
    if (n) box.append(m.words(go));
    box.append(
      m.facts(
        m.fact(Math.max(1, r.met), r.met > 1 ? 'times met' : 'time met'),
        r.ate ? m.fact(r.ate, 'eaten') : null,
        r.spared ? m.fact(r.spared, 'spared') : null,
        r.fell ? m.fact(r.fell, r.fell === 1 ? 'fall to them' : 'falls to them') : null,
        r.quick ? m.fact(clock(r.quick), 'quickest') : null,
        r.clean ? m.fact(r.clean, 'without a mark on you') : null,
      ),
    );
    if (d.down && (r.ate || r.spared)) box.append(m.h('What they said when they fell'), para(d.down, 'lardsay'));
    if (r.ate && d.eat) box.append(m.h('Eaten'), para(d.eat));
    if (r.spared && d.spare) box.append(m.h('Spared'), para(d.spare));
    if (TECHS[k] && r.ate) box.append(m.h('Their art'), m.rows(m.row('art', TECHS[k].name, TECHS[k].desc, null, () => X.toGrow('a_' + k)))); // prettier-ignore
    if (LESSONS[k] && r.spared) box.append(m.h('Their lesson'), m.rows(m.row('lesson', LESSONS[k].name, LESSONS[k].desc)));
    if ((TECHS[k] && !r.ate) || (LESSONS[k] && !r.spared)) box.append(para(!r.ate && !r.spared ? 'There is something to be had from them either way.' : r.ate ? 'There is something else to be had, if you left them alone.' : 'There is something else to be had, if you did not.', 'mnote')); // prettier-ignore
    box.append(para(`You will find them here: ${seat(k)}.`, 'mnote'));
  };
  menu.add('lardwho', {
    name: (a) => nameOf(a.k),
    field: (t, a) => (t === 'blows' ? 'sea' : a.small ? 'gold' : isRival(a.k) ? 'dusk' : 'sea'),
    leaf: (t) => (t === 'blows' ? X.slim() : 'half'),
    tabs: (a) => (strings(a.k).length ? [{ id: 'about', name: 'About them' }, { id: 'blows', name: 'Their blows', n: strings(a.k).filter((q) => q.known).length }] : []), // prettier-ignore
    body: (box, tab, a, m) => (tab === 'blows' ? blows(box, a, m) : about(box, a, m)),
    view(k, tab, a) {
      if (tab !== 'blows') return X.body(a.k);
      if (k && k.startsWith('blow')) pick(a, +k.slice(4));
      return yard(a);
    },
    foot: (tab, a) =>
      tab === 'blows'
        ? [
            [
              'tech',
              mode === 'answer' ? 'Only stand there' : 'Show me the answer',
              () => ((mode = mode === 'answer' ? 'stand' : 'answer'), again(a)),
            ],
            ...(c.still()
              ? []
              : [['swap', RATE[(rate + 1) % RATE.length][1], () => ((rate = (rate + 1) % RATE.length), again(a))]]),
          ]
        : list(a).length > 1
          ? [
              ['tech', 'Next', () => step(1)],
              ['swap', 'The one before', () => step(-1)],
            ]
          : [],
    every(dt, i, m) {
      X.every(dt, i);
      const a = m.top.arg;
      if (m.tab !== 'blows' || !X.on('yard_' + a.k) || !X.yard.held) return;
      if (i.nav === 'l' || i.nav === 'r') (moment(X.yard, a, i.nav === 'l' ? -1 : 1), (i.nav = null));
    },
  });
  const again = (a) => {
    menu.draw();
    if (!X.on('yard_' + a.k)) return;
    const b = strings(a.k).filter((q) => q.known)[a.i || 0];
    X.yard.show = null;
    set(X.yard, b.s);
  };
  X.lineOf = lineOf;
  X.list = { who, small, seen, strings };
  void ENEMIES;
  void FOES;
  void RIVALS;
}
// what is odd about somebody small, from what the rules say about them
const TRAIT = {
  heavy: ['Heavy', 'A parry does not knock it back. Its stance has to break.'],
  float: ['Floats', 'It keeps away, and lets what it throws come to you.'],
  front: ['Safe from the front', 'Go round it, or parry, and it is blown inside out.'],
  nurse: ['Looks after somebody', 'Whoever it is tied to hardly feels anything. Start with it.'],
  crowd: ['Never alone', 'One cut each.'],
  rope: ['Two on a rope', 'The rope is the weapon. It can be cut.'],
  shut: ['Shuts', 'It opens to hit you. That is the time.'],
  burst: ['Bursts', 'On you, or on them, if you are quick.'],
  pop: ['Goes off', 'Near other people is a good place for it to do that.'],
  tock: ['Counts', 'When it ticks, everybody lands at once.'],
  waits: ['Watches your feet', 'It opens when you dash.'],
  sleep: ['Asleep', 'Until somebody makes a noise.'],
  drum: ['Drums', 'Everybody is quicker while it does.'],
  kite: ['Up in the air', 'You can only reach it when it comes down.'],
  pane: ['Glass', 'It sends back whatever is thrown at it.'],
  split: ['Full', 'There are more of them inside.'],
  crock: ['In a pot', 'Only a heavy blow gets through to it.'],
  ape: ['Copies you', 'It does whatever you did last.'],
  drawn: ['Only a drawing', 'It has to be there to hit you, and then you can hit it.'],
  face: ['Turns slowly', 'Go round.'],
  flee: ['Runs', 'It has something of yours.'],
  sit: ['Sits', 'It would like to show you one thing.'],
};
const traits = (d) => Object.keys(TRAIT).filter((k) => d[k]).map((k) => TRAIT[k]); // prettier-ignore
