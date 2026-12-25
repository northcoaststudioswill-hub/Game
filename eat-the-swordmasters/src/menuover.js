// When it is over: falling (`dead`), how a hunt went (`results`, and the same page for the ring, the long table and Pell), and the endings (`ending`).
// Falling happens hundreds of times, so that page asks for one press, takes it at once, and says something new only in small.
// Nothing on any of them waits: whatever moves is done moving in about a second, and a press does not wait for that either.
import * as THREE from 'three';
import { el, spare } from './menu.js';
import { MASTERS, ENEMIES, HUNTER, BLADES, TECHS, LESSONS, FLOORS } from './data.js';
import { RINGTALK } from './ringtalk.js';
import { RIGS, Squid } from './rigs.js';
import { PellRig } from './pellrig.js';
import { NAME } from './pellslime.js';
import { rooms } from './run.js';
import { UPFLOORS } from './upper.js';
import { MARK } from './shipmarks.js';
import { name as roadName } from './road.js';
import * as Fg from './forge.js';
import * as D from './deeds.js';
import * as GU from './growui.js';
import { few, mmss, cap, face, them, svg } from './menuheld.js';
// what they say, standing over you. The masters below the chair already have something to say about it (ringtalk.js)
const SAYS = {
  skit: ['I did that! Was that me?', 'It stopped moving. Is it allowed to stop moving?'],
  spear: ['Sorry. You were at the end of it.', 'I am a long way away. I can still hear that.'],
  jelly: ['It is nothing personal. It is only bright.'],
  shell: ['I was going that way anyway.'],
  eel: ['Was that somebody?'],
  bell: ['And that is the hour.'],
  clam: ['Mine.'],
  urchin: ['You will be finding those for days.'],
  nurse: ['There, there. That is the worst of it.'],
  huff: ['...'],
  angler: ['Too small. Put it back.'],
  half: ['We are both very sorry.'],
  hop: ['One of us did it. We will not say which.'],
  brolly: ['It is only weather.'],
  splice: ['Hold on to that end for me.'],
  moor: ['Nobody goes past.'],
  skim: ['Four, that time. Four!'],
  bellow: ['Mind the draught.'],
  limp: ['I am staying here now.'],
  ditto: ['I did that because you were going to.'],
  top: ['I would have stopped if there had been a wall.'],
  tock: ['Exactly on time.'],
  daub: ['You trod in it. Everybody does.'],
  pip: ['Pip!'],
  snip: ['We agreed! We agreed on something!'],
  nod: ['Mm. Yes. Goodnight.'],
  plumb: ['Perfectly straight.'],
  draft: ['I am not finished. You are.'],
  hinge: ['You jumped. I had hoped you would.'],
  doze: ['Five more minutes.'],
  cask: ['There is more where that came from.'],
  pod: ['There are several of us in here.'],
  pea: ['Pop.'],
  crock: ['I only came out to see what the noise was.'],
  ladle: ['Have you eaten? You look as if somebody has.'],
  drum: ['And rest.'],
  stitch: ['That will need a stitch.'],
  kite: ['You looked down.'],
  snuff: ['Lights out.'],
  pane: ['Did you see yourself? You looked surprised.'],
  clay: ['Oh dear. You have gone flat. It is not the end of the world, flat.', 'I would keep that shape. It is nobody else’s.'],
  clock: ['You are early. You are always early. Lie there until you are not.', 'That is the time, then.'],
  grower: ['You will come up again. Things do.', 'I have trodden you in a bit. It helps.'],
  onion: ['That was only the outside coat.', 'You have made my eyes water. No, I have. Never mind.'],
  joiner: ['Mind the gap. It is me that puts them there.', 'That one was not nailed down yet.'],
  slimy: ['...', '*It has dripped on you, quite kindly.*'],
  nobody: ['.'],
  none: ['The floor has the last word.', 'It was nobody in particular.'],
}; // prettier-ignore
export const lines = (k) => SAYS[k] || (RINGTALK[k] || {}).lost;
const nameOf = (k) =>
  k === 'pell' ? HUNTER.name : k === 'slimy' ? NAME : (MASTERS[k] || ENEMIES[k] || { name: 'Nobody in particular' }).name;

export function overScreens(H) {
  const m = H.menu,
    x = H.x;
  // two of them: whoever it was, and what is left of you
  const over = (k, pell) => ({
    key: 'over' + k + (pell ? 1 : 0), who: k, low: 0.45, h: k && MASTERS[k] ? 3.5 : 2.6, wide: k ? Math.max(4.4, them(k).wide || 0) : 3.6, yaw: 0.12,
    make: (g) => {
      const G = new THREE.Group(), // a small one is brought nearer, so that it is the one standing over you
        big = MASTERS[k] || k === 'slimy' ? 1.08 : 1.5,
        R = k === 'slimy' ? new Squid(G) : RIGS[k] && RIGS[k](G),
        e = { k, x: 0, z: 0, y: 0, a: 0.35, st: k === 'slimy' ? 'free' : 'idle', t: 0, combo: 0, flash: 0, spawnT: 0, d: MASTERS[k] || ENEMIES[k] || {}, r: 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0, master: MASTERS[k] ? 1 : 0 },
        Y = pell ? new PellRig(g) : new Squid(g),
        y = { k: 'you', x: R ? (pell ? 0.85 : 1.15) : 0, z: 1.5, y: 0, a: 0.5, st: 'dead', t: 0.2, flash: 0, spawnT: 0, d: {}, hp: 0, max: 1, r: 0.6 };
      G.scale.setScalar(big);
      G.position.set(-0.7, 0, -0.5);
      g.add(G);
      if (pell) (Y.pl = () => ({ b: null, seams: [] }), (Y.worn = () => x.sim().p.pell), (Y.seams = () => false));
      else Y.setBlade(x.sim().p.blade);
      return {
        update(dt) {
          e.t += dt;
          y.t += dt;
          y.low = Math.min(0.9, y.t * 3);
          if (R) R.update(e, dt, 0.28);
          Y.update(y, dt, 0.28);
        },
        dispose: () => (R && R.dispose(), Y.dispose()),
      };
    },
  }); // prettier-ignore
  let Q = null; // the fall there is, or the results
  // ------------------------------------------------------------ falling. a: { who, why, easy, first, pell, n }
  const dead = {
    name: (a) => (a.who ? nameOf(a.who) : 'The tide takes you back'),
    sub: (t, a) => a.sub,
    field: 'ink',
    leaf: spare,
    hold: 1,
    stay: 1,
    view: () => over(Q.who, Q.pell),
    body: (box, t, a) => {
      Q = a;
      const L = lines(a.who || 'none') || SAYS.none,
        line = L[a.n % L.length];
      const q = el('p', 'heldsaid', /^[*]/.test(line) ? line.replace(/[*]/g, '') : `“${line}”`);
      const W = m.words(
        m.word('again', 'Again', () => x.retry(), { first: 1, id: 'b-retry', quick: 1 }),
        a.easy && m.word('easy', 'Make it gentler', () => x.gentler(), { id: 'b-easy', quick: 1 }),
        m.word('leave', 'Leave', () => x.quit(), { id: 'b-dquit' }),
      );
      W.classList.add('heldbig');
      const w = H.where(),
        st = H.strip(w),
        b = el('div', 'heldfar');
      if (st) b.append(st);
      const p = el('p', 'heldwhy', (typeof a.why === 'function' ? a.why() : a.why) || '');
      p.id = 'dead-p';
      p.hidden = !a.why;
      box.append(a.who ? q : el('p', 'heldsaid', line), p, W, b);
      const own = a.pell ? null : H.parts().slice(1).flatMap((g) => g.L).filter((o) => o.svg); // prettier-ignore
      if (own && own.length > 1) {
        const r = el('div', 'heldown');
        r.append(el('small', '', 'You still have'), ...own.slice(0, 14).map((o) => o.svg));
        r.setAttribute('role', 'img');
        r.setAttribute('aria-label', 'You still have ' + own.map((o) => o.name).join(', '));
        box.append(r);
      }
    },
  };
  // ------------------------------------------------------------ an ending. a: { title, lines, facts, found: [how many, of how many], then }
  const ending = {
    name: (a) => a.title,
    sub: (t, a) => a.sub || '',
    leaf: spare,
    world: true,
    hold: 1,
    stay: 1,
    body: (box, t, a) => {
      if (a.facts) box.append(m.facts(...a.facts.map(([n, s]) => m.fact(n, s))));
      box.append(...a.lines.filter(Boolean).map((s) => el('p', 'heldsaid', s)));
      if (a.found) {
        const d = el('div', 'heldfound');
        for (let i = 0; i < a.found[1]; i++) d.append(svg('0 0 48 48', '<path d="M12 44V22a12 12 0 0 1 24 0v22z"/><path d="M24 33v2"/>', i < a.found[0] ? 'on' : '')); // prettier-ignore
        d.append(el('span', '', `Endings found: ${a.found[0]} of ${a.found[1]}`));
        box.append(d);
      }
      const W = m.words(m.word('on', a.go || 'Back to the water', () => a.then(), { first: 1, id: 'b-end' }));
      W.classList.add('heldbig');
      box.append(W);
    },
  };
  // ------------------------------------------------------------ how it went
  // a: { name, sub, lead, who (who said it), strip, people: [[k, 'ate' or 'spared']], big: [[number, what, a tag]], news: [{ svg, name, more }], rest: [[heading, [[what, how much]] or nodes]],
  //      marks: [[text, on, new]], go: [[key, words, f, { small, id, quick }]], more: [[key, words, f]], field, world, view, next }
  const results = {
    name: (a) => a.name,
    sub: (t, a) => a.sub || '',
    esc: 'Go on',
    // when there is not much to say, you have more of the page than the words do
    leaf: (t, a) => (t !== 'rest' && !(a.people || []).length && !(a.news || []).length && !a.marks ? spare() : 'half'),
    world: (t, a) => !!a.world,
    field: (t, a) => a.field || 'gold',
    hold: 1,
    tabs: (a) =>
      a.rest && a.rest.length
        ? [
            { id: 'main', name: 'How it went' },
            { id: 'rest', name: 'All of it' },
          ]
        : [],
    back: () => {
      const a = m.top.arg;
      return ((a.back || a.go[0][2])(), true);
    },
    view: (k, t, a) => {
      if (a.world) return;
      if (k && k.startsWith('p_') && RIGS[k.slice(2)]) return them(k.slice(2));
      return a.view || H.body();
    },
    body: (box, tab, a) => {
      if (tab === 'rest') {
        for (const [h, L] of a.rest) {
          if (!L.length) continue;
          box.append(m.h(h), Array.isArray(L[0]) ? m.rows(...L.map(([p, n, more]) => m.row(null, p, more || '', String(n)))) : m.tiles(...L)); // prettier-ignore
        }
        return;
      }
      const seq = [];
      if (a.lead) seq.push(el('p', 'heldsaid', a.who ? `“${a.lead}”` : a.lead));
      if (a.strip) seq.push(a.strip);
      if (a.people && a.people.length) {
        const d = el('div', 'heldfolk');
        a.people.forEach(([k, how]) => {
          const b = m.bind(el('button', how), 'p_' + k, () => {});
          b.append(face(k), el('b', '', MASTERS[k].name), el('span', '', how === 'ate' ? 'Eaten' : 'Spared'));
          d.append(b);
        });
        seq.push(d);
      }
      if (a.marks) {
        const d = el('div', 'heldmarks');
        a.marks.forEach(([t, on, nu]) => {
          const p = el('p', (on ? 'on' : '') + (nu ? ' nu' : ''));
          p.append(svg('0 0 24 24', on ? '<path d="M2 12L9 20 22 3"/>' : '<circle cx="12" cy="12" r="8"/>'), el('span', '', t + (nu ? '. New' : ''))); // prettier-ignore
          d.append(p);
        });
        seq.push(d);
      }
      if (a.big && a.big.length) {
        const d = m.facts(...a.big.map(([n, t, tag]) => {
          const f = m.fact(n, t);
          if (tag) f.append(el('small', '', tag));
          return f;
        })); // prettier-ignore
        d.classList.add('heldnums');
        seq.push(d);
      }
      if (a.news && a.news.length) {
        const d = el('div', 'heldnews');
        a.news.slice(0, a.first || 4).forEach((q) => {
          const e = el('div'),
            s = el('div');
          s.append(el('small', '', q.head), el('b', '', q.name));
          if (q.more) s.append(el('span', '', q.more));
          e.append(q.svg, s);
          d.append(e);
        });
        seq.push(d);
      }
      seq.forEach((e, i) => (e.classList.add('heldin'), e.style.setProperty('--i', i)));
      const W = m.words(...a.go.map(([k, t, f, o], i) => m.word(k, t, f, { first: !i, ...o })));
      W.classList.add('heldbig');
      // what to press is there from the beginning, and where the thumb is
      box.append(...seq, W);
      if (a.more && a.more.length) {
        const L = m.line(...a.more.map(([k, t, f]) => m.btn(k, t, f)));
        L.classList.add('heldless');
        box.append(L);
      }
    },
  };
  return { dead, ending, results };
}

// ---------------------------------------------------------------- what a hunt came to
// everything a new hunt has to remember, so that at the end of it somebody can say what is new
export function before(x) {
  const L = x.led(),
    d = L.deeds || {};
  return {
    b: L.blades.length, w: Object.keys((L.grow || {}).met || {}).length, m: Object.keys((L.ship || {}).marks || {}).length,
    s: D.get(d, 'streak'), f: D.get(d, 'floor'), t: L.best || 0, r: L.rush || 0,
  }; // prettier-ignore
}
const fallen = (r) => D.get(r.deeds, 'died');
// r: the hunt. back: what homecoming.js found when it looked through it. then: go on home
export function reckon(H, r, back, then) {
  const x = H.x,
    m = H.menu,
    L = x.led(),
    d = r.deeds,
    was = r.held0,
    get = (k) => D.get(d, k),
    p = r.p || { mut: {}, fus: {}, techs: ['cut'], lesson: {}, blade: r.blade },
    f = r.upper ? 5 + r.upper.f : r.floor | 0,
    fell = !r.over && r.fell > 0,
    won = r.over === 'won' || r.over === 'rush' || r.over === 'below';
  const place = r.road ? cap(roadName(r)) : r.below ? 'Under the bottom step' : r.upper ? UPFLOORS[r.upper.f].name : (FLOORS[r.floor] || FLOORS[0]).name; // prettier-ignore
  const name = r.over === 'rush' ? 'Five courses' : r.road && won ? 'All the way along' : r.below ? (won ? 'Down, and back up' : 'Back up') : won ? 'All the way up' : fell ? 'Sent home' : 'You went home'; // prettier-ignore
  const w = r.road || r.below ? null : { f, r: won && !r.upper ? rooms(r) : r.room, n: rooms(r), all: r.upper || x.upper.open() ? 8 : 5, rooms: (k) => (k > 4 ? 3 : rooms(r, k)), sub: place }; // prettier-ignore
  const people = [...r.eaten.map((k) => [k, 'ate']), ...r.spared.map((k) => [k, 'spared'])].filter(([k]) => MASTERS[k]);
  // the three things most worth saying about it, largest
  const C = [],
    say = (s, n, t, tag) => C.push([s, [String(n), t, tag]]),
    streak = get('streak'),
    time = Math.round(r.time);
  if (r.over === 'rush')
    say(20, mmss(time), `with ${BLADES[p.blade].name}`, was && was.r && time < was.r ? `Your best. It was ${mmss(was.r)}` : was && !was.r ? 'Your first' : `Your best is ${mmss(L.rush || time)}`); // prettier-ignore
  else if (r.over === 'won' && !r.road)
    say(12, mmss(time), 'from the bottom to the top', was && was.t && time < was.t ? `Your best. It was ${mmss(was.t)}` : was && !was.t ? 'Your first' : ''); // prettier-ignore
  else say(2, mmss(time), 'on the way');
  if (streak > 1) say(was && streak > was.s && streak > 2 ? 14 : streak / 3, streak, 'parries in a row', was && streak > was.s && was.s > 0 ? `Your longest. It was ${was.s}` : ''); // prettier-ignore
  if (was && get('floor') > Math.max(1, was.f)) say(13, get('floor'), 'floors up', 'Higher than you have ever been');
  if (get('eat')) say(1 + get('eat') / 6, get('eat'), 'eaten standing up');
  if (get('kill')) say(1.5 + get('kill') / 40, get('kill'), 'went down in front of you');
  say(fallen(r) ? 2.5 + fallen(r) / 4 : won ? 11 : 0.5, fallen(r), fallen(r) === 1 ? 'fall' : 'falls', !fallen(r) && won ? 'You never went down' : ''); // prettier-ignore
  const big = C.sort((a, b) => b[0] - a[0]).slice(0, 3).map((q) => q[1]); // prettier-ignore
  // what is new, the best of it first
  const news = [],
    nu = (head, name0, more, s) => news.push({ head, name: name0, more, svg: s }),
    met = back ? back.met : [];
  met.filter((q) => !q.old).forEach((q) => nu(q.odd ? 'You had not known you wanted this' : 'You wanted this', q.text, `${q.open.head}: ${q.open.name}.`, x.glyph('elite'))); // prettier-ignore
  if (met.some((q) => q.old)) nu('Before you thought to count', `You had already done ${few(met.filter((q) => q.old).length, 'thing')} worth wanting`, '', x.glyph('elite')); // prettier-ignore
  if (was) {
    L.blades.slice(was.b).forEach((k) => nu('A new sword', BLADES[k].name, 'It is waiting on the shore.', x.glyph('b_' + k)));
    if (x.has('marks')) Object.keys((L.ship || {}).marks || {}).slice(was.m).filter((k) => MARK[k]).forEach((k) => nu('Marked', MARK[k].name, MARK[k].how, x.glyph(MARK[k].pic))); // prettier-ignore
  }
  const fus = Fg.FUSIONS.filter((q) => (p.fus || {})[q.id]);
  fus.filter((q) => D.get(L.deeds, 'fuse_' + q.id) <= get('fuse_' + q.id)).forEach((q) => nu('You had never grown this', q.name, q.desc, GU.both(...q.of))); // prettier-ignore
  const tile = (k, n, s, t) => {
      const q = m.tile(k, n, s, () => {});
      if (t) q.append(el('small', '', t));
      return q;
    },
    muts = Object.keys(p.mut || {}).filter((k) => Fg.mutation(k));
  const rest = [
    ['New', news.map((q) => [q.name, q.head, q.more])],
    ['Where', [[place, r.road ? 'on the coast' : r.below ? '' : f < 8 ? `floor ${f + 1}` : ''], ['Time', mmss(time)], ['Falls', fallen(r)]]],
    ['What you did', [['Parried', get('parry')], ['Longest run of them', streak], ['Slipped through', get('slip')], ['Knocked off their feet', get('break')], ['Eaten standing up', get('eat')], ['Went down in front of you', get('kill')], ['Arts used', get('tech')], ['Hurt for', Math.round(get('hurt'))]].filter(([, n]) => n)],
    ['Learned', [...(p.techs || []).filter((k) => k !== 'cut' && TECHS[k]).map((k) => tile('t' + k, Fg.artName(p, k), x.glyph(k), 'an art')), ...Object.keys(p.lesson || {}).filter((k) => LESSONS[k]).map((k) => tile('l' + k, LESSONS[k].name, x.glyph(k), 'a lesson'))]],
    ['Grew', [...fus.map((q) => tile('f' + q.id, q.name, GU.both(...q.of), 'two in one')), ...muts.map((k) => tile('m' + k, Fg.mutation(k).name, x.glyph(k)))]],
    ['Carried', [tile('blade', BLADES[p.blade || 'drowned'].name, x.glyph('b_' + (p.blade || 'drowned')), p.whet > 0 ? `+${12 * p.whet}%` : '')]],
  ]; // prettier-ignore
  return {
    name, sub: place, people, big, news, rest,
    strip: w && H.strip(w),
    field: won ? 'gold' : fell ? 'dusk' : 'sun',
    view: H.body(null, p, r),
    go: [['on', 'Home', then, { id: 'b-on' }]],
    first: 2,
    more: news.length > 2 ? [['rest', `And ${few(news.length - 2, 'more thing')}`, () => m.to('rest', 1)]] : [],
  }; // prettier-ignore
}
