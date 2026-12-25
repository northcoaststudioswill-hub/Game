// The menus you meet in the middle of the game. This file: stopping it (`held`) and looking at yourself (`heldyou`). Beside it: the stair as a thing you can
// look at (menustair.js), everything on the shore (menushore.js), and falling, results and endings (menuover.js).
// main.js makes one Held and tells it: pause, resume, shore, fell, end, results, began. Everything it may touch is x, where it is made.
// Whatever it keeps in a hunt is run.held*, and what lasts is counted in the deeds, under held*.
import * as THREE from 'three';
import { el, spare } from './menu.js';
import CSS from './menuheld.css';
import * as GU from './growui.js';
import * as Fg from './forge.js';
import * as D from './deeds.js';
import * as Grow from './growth.js';
import * as Keep from './keepsakes.js';
import * as K from './kid.js';
import { dress } from './grow.js';
import { wear } from './growths.js';
import { WAYS } from './wants.js';
import { BLADES, LESSONS, MASTERS, MUTATIONS, DEEP } from './data.js';
import { DOORS, rooms } from './run.js';
import { REGION, name as roadName, node } from './road.js';
import { LEVELS } from './below.js';
import { TRIAL } from './trials.js';
import { DRAWS, MODES, MENDS, FOLD, FIND } from './pelldata.js';
import { FLOORNAME, LESSON as PLESSON } from './pelltalk.js';
import * as PR from './pellrun.js';
import { PellRig } from './pellrig.js';
import { INKCOL } from './rigs.js';
import { stairScreen, spot } from './menustair.js';
import { shoreScreens } from './menushore.js';
import { overScreens, before, reckon, lines } from './menuover.js';

export const few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`,
  mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`,
  mid = (s) => s.replace(/^The /, 'the '),
  cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : ''),
  hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
const NS = 'http://www.w3.org/2000/svg';
export const svg = (vb, html, c = '') => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', vb);
  s.setAttribute('aria-hidden', 'true');
  if (c) s.setAttribute('class', c);
  s.innerHTML = html;
  return s;
};
// a small drawn mark from a path, printed twice like all of them
export const mark = (d) => svg('0 0 48 48', `<path class="mis" d="${d}"/><path d="${d}"/>`);
// somebody, as small as they go: the same shape they are on the map of the stair, in their own colour
export const face = (k) =>
  svg('0 0 48 48', `<path d="M10 45q2-7 5-13 2-7 0-13-1-15 9-15t9 15q-2 6 0 13 3 6 5 13z" fill="${hex(INKCOL[k] ?? 0xffecd2)}"/><path d="M20 15v5M28 15v5"/>`, 'heldface'); // prettier-ignore
// somebody standing in the clear part, with enough room for whatever shape they are
const WIDE = { pen: 7, horse: 6.6, house: 5.2, abbot: 4.6, cook: 4.2, clay: 4.4, clock: 4.6, joiner: 5, toad: 4.6 };
export const them = (k, o) => ({ who: k, yaw: 0.35, ...(WIDE[k] ? { wide: WIDE[k] } : {}), ...o });
const PG = {
  blade: 'M8 42l6-6M11 33l6 6M16 34Q34 28 42 6 40 26 20 38z',
  mend: 'M10 38L34 10M34 10a4 4 0 1 1 5 5M10 38q8-2 10-10t12-6 10-8',
  fold: 'M6 34l18-22 18 22zM14 34q10-14 20 0M24 12v10',
};

export class Held {
  constructor(menu, x) {
    this.menu = menu;
    this.x = x;
    document.body.append(el('style', '', CSS));
    this.at = null; // which panel was open when it was stopped
    this.on = false;
    // on glass, where there is no Escape: the same button there is in a fight, on the pages between fights
    const b = el('button', '', 'II');
    b.id = 'held-b';
    b.setAttribute('aria-label', 'Pause');
    b.tabIndex = -1;
    b.onclick = () => x.stop();
    document.body.append(b);
    menu.add('held', this.first());
    menu.add('heldyou', this.you());
    menu.add('stairmap', stairScreen(this));
    for (const [k, d] of Object.entries(shoreScreens(this))) menu.add(k, d);
    for (const [k, d] of Object.entries(overScreens(this))) menu.add(k, d);
  }
  // other people's screens, which may not be there yet
  link(id, k, t, small) {
    const m = this.menu;
    return m.S[id] ? m.word(k, t, () => m.open(id), { small }) : null;
  }
  options() {
    this.menu.S.options ? this.menu.open('options') : this.x.opts();
  }
  // ------------------------------------------------------------ stopping, and going on
  pause() {
    const x = this.x;
    if (this.on && this.menu.on) return;
    this.on = true;
    this.at = x.panel();
    x.freeze(true);
    this.menu.open('held');
  }
  // the clock starts, and whatever was pressed to start it is not also a cut
  go() {
    if (!this.on) return;
    this.on = false;
    this.x.freeze(false);
    this.x.gulp();
  }
  // back from the practice yard to a hunt that had been stopped, and still is
  still(at) {
    this.on = true;
    this.at = at;
  }
  resume() {
    if (!this.on) return;
    // it was a page that was open, and it is still under this one
    if (this.at === 'menu') return void this.menu.back();
    this.menu.shut(this.at);
    this.go();
  }
  shore() {
    this.menu.open('shoremenu');
  }
  // on the sand by the foot of the stair, once you have been up it a time or two: a board, with all of it drawn on
  build(S) {
    if (!this.x.has('wants')) return;
    const [sx, sz] = S.L.stair,
      [X, z] = S.plot('stairmap', { in: 'foot', at: [sx + 2.1, sz + 2.3], r: 0.6 }),
      M = S.M;
    for (const k of [-0.62, 0.62]) S.put(new THREE.CylinderGeometry(0.06, 0.08, 1.7, 7), M.wood, X + k, 0.85, z);
    S.put(new THREE.BoxGeometry(1.6, 1.15, 0.09), M.cream, X, 1.45, z);
    [M.stone, M.red, M.blue, M.teal, M.gold].forEach((c, i) =>
      S.put(new THREE.BoxGeometry(0.25, 0.17 * (i + 1), 0.05), c, X - 0.52 + i * 0.26, 0.98 + 0.085 * (i + 1), z + 0.07, {
        sh: false,
      }),
    );
    S.thing({
      id: 'stairmap', x: X, z, r: 0.6, reach: 1.7, h: 2.4,
      name: () => 'All of the stair',
      desc: () => 'Somebody has drawn it on a board',
      verb: () => 'Look at',
      use: () => this.menu.open('stairmap'),
    }); // prettier-ignore
  }
  // ------------------------------------------------------------ what is written down on the way
  // a room begins: what sort it is, so that the map can say afterwards
  room(run) {
    if (!run || run.ring || run.road || run.below || run.rush) return;
    const k = spot(run) * 10 + run.room;
    if (run.room < rooms(run)) run.heldway = { ...(run.heldway || {}), [k]: run.door };
  }
  // and where you went down
  down(run) {
    if (run && !run.ring && !run.road && !run.rush)
      D.add(run.deeds, `heldfell_${spot(run)}_${run.below ? run.level | 0 : run.room}`);
  }
  before() {
    return before(this.x);
  }
  // who has something to say when they have got you: test/held.mjs asks
  says(k) {
    return lines(k);
  }
  mark(d) {
    return mark(d);
  }
  // ------------------------------------------------------------ when it is over (menuover.js)
  fell(a) {
    this.menu.open('dead', a);
  }
  end(a) {
    let gone = 0;
    this.menu.open('ending', { ...a, then: () => gone++ || a.then() });
  }
  // how a hunt went. True if there was anything to say; then is called when they have seen it
  results(r, back, then) {
    if (!back || !r || !r.deeds || this.mute) return false;
    let gone = 0;
    this.open(reckon(this, r, back, () => gone++ || then()));
    return true;
  }
  open(a) {
    this.menu.open('results', a);
  }
  // ------------------------------------------------------------ where is this?
  // { name, sub, f (which floor of the drawn stair), n (rooms), r (this one), field, kind, say (what to do), why }
  where() {
    const x = this.x,
      run = x.run() || {},
      R = x.ring.on;
    if (x.tut() && !x.pell.on)
      return {
        kind: 'tut',
        name: 'The first lesson',
        sub: 'Nobody can hurt you in here',
        say: ['Do what it says at the bottom. It waits for you.'],
      };
    if (R) {
      const s = (R.s && R.s.tw) || {};
      if (R.k === 'table') return { kind: 'table', name: `Course ${R.T.n + 1}`, sub: 'The long table', say: [`${cap(R.sub || '')}.`] };
      if (R.k === 'trial') return { kind: 'trial', name: R.name, sub: 'A trial', say: [R.sub, ...TRIAL[R.id].marks.map((q) => q[0])], list: 1 };
      if (R.k === 'two') return { kind: 'two', name: 'Two people', sub: 'First to three', say: ['Parry, and they are the one off balance. Fill the gold bar and they fall over.'] };
      if (R.k === 'drill') return { kind: 'drill', name: R.name, sub: 'Practice', say: ['Nobody wins this one. Turn the page at the top to have another blow thrown at you.'] };
      if (R.k === 'tale') return { kind: 'tale', name: R.name || 'A favour', sub: 'For somebody on the shore', say: [R.sub || ''] };
      return { kind: R.k, name: R.name, sub: R.k === 'try' ? 'From where they started' : R.sub || 'A duel', say: [s.turns ? 'They take it in turns.' : 'Break their stance, then cut them while they are down.'] };
    } // prettier-ignore
    if (x.pell.on) {
      const t = x.pell.tut,
        q = x.pell.run || {};
      if (t) return { kind: 'ptut', name: 'The first minute', sub: 'You are the scabbard', say: [(PLESSON[t.i] || PLESSON[0]).t + '.'] };
      if (q.drill) return { kind: 'pdrill', name: x.pell.nameOf(q.drill), sub: 'It is only the post', say: ['Whoever falls over, falls over.'] };
      const n = PR.rooms(q);
      return { kind: 'pell', name: FLOORNAME[q.floor], sub: q.room >= n ? 'At the end of the floor' : `Room ${q.room + 1} of ${n}`, f: q.floor, r: q.room, n, all: 5, rooms: (f) => PR.ROOMS[f], say: ['Open wide as gold lands, and you have their blade. Then let it out.'] };
    } // prettier-ignore
    if (run.kidL) return { kind: 'kid', name: `${x.kid.name}, learning`, sub: 'On the sand', say: ['Let it do it wrong first.'] };
    if (run.below) return { kind: 'below', name: 'Under the bottom step', sub: `${['The first of four', 'The second of four', 'The third of four', 'The last of four'][run.level] || ''}`, r: run.level, n: LEVELS.length, say: ['You have no sword. An open arm hardly hurts, but every parry counts for three.'] }; // prettier-ignore
    if (run.road) {
      const q = node(run.road);
      return {
        kind: 'road',
        name: cap(roadName(run)),
        sub: REGION[q.region] ? REGION[q.region].name : 'Along the coast',
        say: [x.coast.line()],
      };
    }
    const up = run.upper ? run.upper.f + 1 : 0,
      f = Math.min(4, run.floor | 0) + up,
      n = rooms(run),
      door = DOORS[run.door],
      boss = run.room >= n;
    const F = x.F();
    return {
      kind: run.rush ? 'rush' : 'hunt', name: F.name,
      sub: run.rush ? `Course ${run.floor + 1} of 5` : boss ? `The end of the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][f]} floor` : `Room ${run.room + 1} of ${n}`,
      f, r: run.room, n, all: x.upper.open() ? 8 : 5, rooms: (k) => (k > 4 ? 3 : rooms(run, k)), boss,
      say: boss ? [`${(MASTERS[F.master] || { name: 'Somebody' }).name}. ${(MASTERS[F.master] || { epithet: '' }).epithet}.`] : door && run.door !== 'hunt' ? [`${door.name}. ${door.desc.replace(/\.?$/, '.')}`] : [],
    }; // prettier-ignore
  }
  // the stair from the side, as small as it goes: what is behind you, where you are, and how much there is
  strip(w = this.where()) {
    if (w.n == null) return null;
    const one = w.f == null,
      N = one ? 1 : w.all,
      W = 300,
      big = one ? W : Math.max(W / N, 26 + 17 * w.n), // the one you are on is drawn bigger than the rest
      small = (W - big) / Math.max(1, N - 1),
      up = one ? 0 : Math.min(12, 70 / N),
      base = 22 + up * (N - 1);
    let h = '';
    for (let f = 0; f < N; f++) {
      const X = f * small + (!one && f > w.f ? big - small : 0),
        y = base - f * up,
        here = one || f === w.f,
        past = !one && f < w.f,
        step = here ? big : small,
        n = w.n;
      h += `<path class="${past ? 'past' : here ? 'here' : 'yet'}" d="M${X + 1} ${y + 8}h${step - 2}v${base + 14 - y}h${-(step - 2)}z"/>`;
      if (here) {
        const k = (step - 10) / Math.max(1, n + (one ? 0 : 1) - 0.4);
        for (let i = 0; i < n + (one ? 0 : 1); i++) {
          const cx = X + 7 + i * k,
            on = i === Math.min(w.r, n);
          h += on
            ? `<path class="me" d="M${cx} ${y + 6}l-7 -12h14z"/>`
            : i === n
              ? `<path class="${i < w.r ? 'past' : 'dot'}" d="M${cx} ${y - 6}l5 5-5 5-5-5z"/>`
              : `<circle class="${i < w.r ? 'past' : 'dot'}" cx="${cx}" cy="${y - 1}" r="4"/>`;
        }
      }
    }
    const top = Math.min(28, base - (one ? 0 : w.f) * up - 20);
    const s = svg(`0 ${top} ${W} ${base + 24 - top}`, h, 'heldstrip');
    s.setAttribute('aria-hidden', 'false');
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', `${one ? '' : `Floor ${w.f + 1} of ${w.all}. `}${w.sub}`);
    return s;
  }
  // what the writing in the sand says, if there is any and this is the sort of day it matters on
  sand() {
    const { story: s, has, ring, pell } = this.x,
      r = this.x.run();
    if (!has('t_sand') || !s.c.homes() || ring.on || pell.on || (r && (r.ring || r.kidL))) return null;
    return s.said();
  }
  wants() {
    const x = this.x,
      r = x.run();
    if (!x.has('wants') || x.ring.on || x.pell.on || x.tut() || (r && r.kidL)) return [];
    return x.grow.wants();
  }
  wantRow(q) {
    const d = el('div', 'heldwant');
    d.append(el('p', '', q.text));
    if (q.n[1] > 1) {
      const b = this.menu.bar(q.n[0] / q.n[1]);
      d.append(b, el('small', '', `${Math.min(q.n[0], q.n[1])} of ${q.n[1]}`));
    }
    return d;
  }
  // three things about how it is going, no more
  going() {
    const x = this.x,
      m = this.menu,
      r = x.pell.on ? x.pell.run : x.run(),
      R = x.ring.on;
    if (!r || x.tut() || r.kidL || r.drill) return null;
    const s = x.sim().stats || {};
    if (R) return R.k === 'two' || R.k === 'drill' ? null : m.facts(m.fact(mmss(x.sim().t), 'so far'), m.fact(s.parry | 0, s.parry === 1 ? 'parry' : 'parries'), m.fact(Math.round(s.hurt || 0), 'hurt for')); // prettier-ignore
    const L = [m.fact(mmss(r.time), 'so far')];
    if (x.pell.on) L.push(m.fact(r.eaten.length, 'kept'), m.fact(r.spared.length, 'given back'));
    else if (r.eaten.length + r.spared.length) L.push(m.fact(r.eaten.length, 'eaten'), m.fact(r.spared.length, 'spared'));
    else if (D.get(r.deeds, 'streak') > 1) L.push(m.fact(D.get(r.deeds, 'streak'), 'in a row'));
    L.push(m.fact(r.deaths, r.deaths === 1 ? 'fall' : 'falls'));
    return m.facts(...L.slice(0, 4));
  }
  // ------------------------------------------------------------ leaving. [the question, what is kept and what is not, yes, what happens]
  bye() {
    const x = this.x,
      run = x.run() || {},
      w = this.where();
    const T = {
      tut: ['Leave the lesson?', 'It will be here from the beginning when you come back.'],
      ptut: ['Leave the first minute?', 'It will be here from the beginning next time.'],
      pdrill: ['Enough of this?', 'It was only practice. There is nothing to lose.'],
      drill: ['Enough practice?', 'There is nothing to lose. You go back to the shore.'],
      two: ['Stop the two of you?', 'The score goes. You go back to the shore.'],
      tale: ['Leave them to it?', 'They will ask again. You go back to the shore.'],
      kid: ['Stop the lesson?', 'It keeps what it has learned. You can have another one today.'],
      table: ['Leave the table?', `Your chair is kept: you can go back to the start of course ${R1(x)}. This course is not.`],
      below: [
        'Go back up?',
        'What you have grown down here is lost. The step stays open, and it remembers how far down you got.',
      ],
      road: ['Leave the coast?', 'Your place on the map is kept, and everything you have. You can carry on from the shore.'],
      rush: ['Leave the table?', 'Your place is kept, with everything in you, from the start of this course.'],
      pell: ['Go home?', 'Your place on the stair is kept, from the door of this room.'],
    }[w.kind];
    if (T) return [...T, w.kind === 'tut' ? 'Leave the lesson' : w.kind === 'below' ? 'Go back up' : 'Leave'];
    if (x.ring.on) return ['Leave the ring?', 'This one will not be counted, either way.', 'Leave'];
    return ['Leave the hunt?', `You wake on the shore. Your place is kept: ${mid(x.F().name)}, ${run.room >= rooms(run) ? 'at the last door' : `room ${run.room + 1}`}, with everything you have grown. What you have done inside this room is not.`, 'Leave the hunt']; // prettier-ignore
  }
  // the same room from the door. It would be a way out of falling, so it is one
  fair() {
    const x = this.x,
      w = this.where().kind;
    if (x.mode() !== 'fight' || x.sim().state !== 'fight') return null;
    if (['trial', 'duel', 'try'].includes(w)) return ['Start again', 'Nothing is counted yet'];
    if (['hunt', 'rush', 'below', 'pell'].includes(w)) return ['Start again', 'This room. It counts as a fall'];
    return null;
  }
  // ------------------------------------------------------------ the first page
  first() {
    const m = this.menu,
      x = this.x;
    return {
      name: () => this.where().name,
      sub: () => this.where().sub,
      world: true,
      out: () => this.go(),
      body: (box) => {
        const w = this.where(),
          fair = this.fair(),
          foe = x.foe(), // a master you could go and practise against, and come back to
          B = m.S;
        const W = m.words(
          m.word('resume', 'Resume', () => this.resume(), { first: 1, id: 'b-res', bare: 1 }),
          w.kind === 'two' ? null : m.word('you', 'You', () => m.open('heldyou'), { id: 'b-you' }),
          x.sv().tutDone && !x.pell.on && !x.tut()
            ? m.word('stair', 'The stair', () => m.open('stairmap'), { id: 'b-stair' })
            : null,
          fair && m.word('again', fair[0], () => this.again(), { small: fair[1], id: 'b-again', quick: 1 }),
          x.ring.has('album') && !x.tut() && !x.pell.on ? m.word('pic', 'Make a picture', () => x.ring.album.open(), { id: 'b-pic' }) : null, // prettier-ignore
          m.word('options', 'Options', () => this.options(), { id: 'b-popt' }),
          foe && m.word('yard', 'Practise this one', () => x.practise(foe)),
          B.how ? m.word('how', 'How to play', () => m.open('how')) : null,
          m.word('leave', w.kind === 'tut' || w.kind === 'kid' ? 'Leave the lesson' : 'Leave', () => this.leave(), { id: 'b-quit' }), // prettier-ignore
        );
        W.classList.add('heldwords');
        const now = el('div', 'heldnow'),
          more = el('div', 'heldmore'),
          st = this.strip(w),
          say = w.say.filter(Boolean),
          sand = this.sand(),
          want = this.wants(),
          run = x.run() || {};
        if (st) now.append(st);
        if (say.length) {
          if (w.list) {
            const [a, ...L] = say,
              u = el('ul', 'heldlist');
            u.append(...L.map((t) => el('li', '', t)));
            now.append(el('p', 'lead', a), u);
          } else now.append(...say.map((t) => el('p', 'lead', t)));
        }
        if (sand) more.append(m.h(sand.head), ...sand.lines.map((t) => el('p', 'heldsand', t)));
        if (run.way && run.way !== 'plain' && WAYS[run.way] && !x.ring.on) more.append(m.h(WAYS[run.way].name), el('p', '', WAYS[run.way].desc)); // prettier-ignore
        if (want.length) more.append(m.h('You want'), ...want.map((q) => this.wantRow(q)));
        const g = this.going();
        if (g) more.append(g);
        if (!B.how) more.append(x.first.keysRow(x.pell.on ? ['Draw', 'Catch gold', 'Hop red', 'Click'] : undefined));
        const G = el('div', 'heldgrid');
        G.append(now, W, more);
        box.append(G);
      },
    };
  }
  again() {
    if (!this.on) return; // they have left, and the page is only still there because the screen has not closed yet
    this.resume();
    this.x.again();
  }
  leave() {
    if (!this.on) return;
    const [q, t, y] = this.bye();
    this.menu.ask(q, t, y, 'Stay', () => {
      this.on = false;
      this.x.leave();
    });
  }
  // ------------------------------------------------------------ you, as you are now
  // [{ h: heading, L: [{ k, name, desc, svg, more, on (chosen), f, col, act }] }]
  parts() {
    const x = this.x,
      p = x.sim().p;
    if (x.pell.on) return this.pellParts();
    const teach = x.has('sword'),
      q = teach && Fg.mastery(x.led().mast, p.blade),
      B = BLADES[p.blade],
      out = [];
    const sword = {
      k: 'blade', name: B.name, svg: x.glyph('b_' + p.blade), act: 'wind',
      desc: q && q.form ? q.second.desc : B.desc,
      more: [p.whet > 0 && `Sharpened ${p.whet === 1 ? 'once' : p.whet === 2 ? 'twice' : p.whet + ' times'}: it cuts ${12 * p.whet}% harder.`, ...(q ? [...q.known.map((m) => [m.name, m.desc]), q.next && ['Next', Fg.tell(x.led().mast, p.blade).replace(/^It has taught you [^.]*\. /, '')]] : [])],
      dots: q ? q.lv : null,
      n: p.whet > 0 ? `+${12 * p.whet}%` : '',
    }; // prettier-ignore
    if (q && q.second) {
      sword.more.push([q.second.name, q.second.desc]);
      sword.btn = [q.form ? `Second form: ${q.second.name}` : 'First form', () => (x.form(p.blade), this.menu.draw())];
    }
    out.push({ h: 'Your sword', L: [sword] });
    const forks = x.has('fork');
    out.push({
      h: p.techs.length > 1 ? 'Arts. Pick the one to carry' : 'Your art',
      L: p.techs.map((k) => {
        const d = GU.artRow(p, k, forks),
          f = Fg.forkOf(p, k);
        return {
          k: 't_' + k, name: Fg.artName(p, k), desc: d.lastChild.textContent, svg: x.glyph(k), act: 'cast',
          on: p.techs.length > 1 ? k === p.tech : null, n: k === p.tech && p.techs.length > 1 ? 'carried' : f ? 'changed' : '', fork: !!f,
          f: () => {
            if (p.tech === k || p.techs.length < 2) return;
            p.tech = k;
            x.swapped();
            this.menu.draw();
          },
        };
      }),
    }); // prettier-ignore
    const fus = Fg.FUSIONS.filter((f) => p.fus[f.id]),
      kin = x.has('kin'),
      muts = [...MUTATIONS, ...DEEP].filter((m) => p.mut[m.id]);
    if (fus.length || muts.length)
      out.push({
        h: 'What you have grown',
        L: [
          ...fus.map((f) => ({ k: 'f_' + f.id, name: f.name, desc: f.desc, more: [`${f.of.map((m) => Fg.mutation(m).name).join(' and ')}, grown together.`], svg: GU.both(...f.of), col: hex(f.col), n: 'two in one' })),
          ...muts.map((m) => {
            const g = !kin || Fg.spent(p, m.id) ? '' : Fg.kinship({ ...p, mut: { ...p.mut, [m.id]: 0 } }, m.id).goes;
            return { k: 'm_' + m.id, name: m.name, desc: m.desc, more: [g && `Would go with ${g}.`], svg: x.glyph(m.id) };
          }),
        ],
      }); // prettier-ignore
    const les = Object.keys(p.lesson).filter((k) => LESSONS[k]);
    if (les.length) out.push({ h: 'Lessons', L: les.map((k) => ({ k: 'l_' + k, name: LESSONS[k].name, desc: LESSONS[k].desc, more: [MASTERS[k] && `From ${mid(MASTERS[k].name)}.`], svg: x.glyph(k), act: 'guard' })) }); // prettier-ignore
    const run = x.run();
    if (run && run.kid && run.kid.on && x.kid.here) out.push({ h: 'With you', L: [{ k: 'kid', name: x.kid.name, desc: `Came with you. ${x.kid.words_.WAYNAME[K.styleOf(x.kid.k)]}`, svg: x.glyph('ward') }] }); // prettier-ignore
    return out;
  }
  pellParts() {
    const s = this.x.sim().p,
      q = s.pell,
      b = s.pl.b,
      L = [],
      say = (k) => ['q', 's', 'h'].map((m) => [MODES[m], DRAWS[k][m].name]),
      g = (id, f) => ({ ...f, k: id });
    L.push({
      h: 'In you',
      L: [
        ...(b ? [g('b', { name: DRAWS[b.k].name, desc: DRAWS[b.k].d, more: say(b.k), svg: mark(PG.blade), col: hex(DRAWS[b.k].col), n: 'now', act: 'guard' })] : []),
        ...q.kept.map((k) => g('k_' + k, { name: DRAWS[k].name, desc: `Kept. Empty, plant your foot, and let go. ${DRAWS[k].s.name}.`, more: say(k), svg: mark(PG.blade), col: hex(DRAWS[k].col), act: 'guard' })),
        ...(b || q.kept.length ? [] : [g('none', { name: 'Nothing yet', desc: 'Catch something.', svg: mark(PG.blade) })]),
      ],
    }); // prettier-ignore
    const M = Object.keys(q.mend).map((k) => g('m_' + k, { name: MENDS[k].name, desc: MENDS[k].desc, more: [MASTERS[k] && `For giving it back to ${mid(MASTERS[k].name)}.`], svg: mark(PG.mend) })), // prettier-ignore
      F = [
        ...Object.keys(q.fold).map((k) => g('f_' + k, { name: FOLD[k].name, desc: FOLD[k].desc, more: [`${FOLD[k].of.map((o) => FIND[o].name).join(' and ')}, folded together.`], svg: mark(PG.fold), n: 'two in one' })), // prettier-ignore
        ...Object.keys(q.has).map((k) => g('h_' + k, { name: FIND[k].name, desc: FIND[k].desc, svg: mark(FIND[k].g) })),
      ];
    if (F.length) L.push({ h: 'In the lining', L: F });
    if (M.length) L.push({ h: 'Mended', L: M });
    if (s.whet)
      L[0].L.push(g('w', { name: 'Sharp', desc: `Everything you draw is ${12 * s.whet}% harder.`, svg: this.x.glyph('whet') }));
    return L;
  }
  you() {
    const m = this.menu,
      x = this.x;
    let P = [],
      read = null;
    const all = () => P.flatMap((g) => g.L),
      tell = (k) => {
        const q = all().find((o) => o.k === k) || all()[0];
        if (!q || !read) return q;
        read.replaceChildren(
          el('b', '', q.name),
          el('p', '', q.desc),
          ...(q.more || []).filter(Boolean).map((t) => {
            const p = el('p', 'm');
            if (Array.isArray(t)) p.append(el('strong', '', t[0] + '. '), t[1]);
            else p.textContent = t;
            return p;
          }),
        );
        if (q.btn) read.append(m.btn('form', ...q.btn));
        return q;
      };
    return {
      name: 'You',
      sub: () => {
        const p = x.sim().p;
        return `${Math.ceil(p.hp)} of ${p.max} health`;
      },
      field: () => (x.pell.on ? 'rose' : 'gold'),
      leaf: () => (this.parts().flatMap((g) => g.L).length < 4 ? spare() : 'half'),
      view: (k) => {
        if (k === 'form') return this.body('wind');
        const q = tell(k);
        return this.body(q && q.act);
      },
      body: (box) => {
        P = this.parts();
        read = el('div', 'heldread');
        read.setAttribute('aria-live', 'polite');
        const L = el('div', 'heldparts');
        for (const g of P) {
          const G = el('div', 'heldg');
          G.append(
            m.h(g.h),
            m.tiles(
              ...g.L.map((q) => {
                const b = m.tile(q.k, q.name, q.svg, () => (tell(q.k), q.f && q.f()), {
                  on: q.on,
                  first: g === P[0] && q === g.L[0],
                });
                if (q.col) b.style.setProperty('--fc', q.col);
                if (q.col) b.classList.add('col');
                if (q.dots != null) {
                  const d = el('i', 'helddots');
                  d.setAttribute('aria-label', `${q.dots} of 3 learned`);
                  for (let i = 0; i < 3; i++) d.append(el('u', i < q.dots ? 'on' : ''));
                  b.append(d);
                }
                if (q.n) b.append(el('small', '', q.n));
                return b;
              }),
            ),
          );
          L.append(G);
        }
        box.append(read, L);
        tell(m.top.k || (P[0] && P[0].L[0].k));
      },
    };
  }
  // for the stand: your own body, exactly as it is now. act: what it is doing with itself
  body(act, p, run) {
    const x = this.x;
    if (!p && x.pell.on) {
      return {
        key: 'pell' + Object.keys(x.sim().p.pell.has).length, h: 2.3, make: (g) => {
          const r = new PellRig(g),
            p = x.sim().p,
            o = { k: 'pell', x: 0, z: 0, y: 0, a: 0, st: 'free', t: 0, flash: 0, spawnT: 0, hp: p.hp, max: p.max, d: {}, r: 0.6 };
          r.pl = () => p.pl;
          r.worn = () => p.pell;
          r.seams = () => false;
          r.wearing(p.pell);
          return { update: (dt) => ((o.t += dt), r.update(o, dt)), dispose: () => r.dispose() };
        },
      }; // prettier-ignore
    }
    p = p || x.sim().p;
    run = run || x.run() || { eaten: [] };
    return {
      who: 'you', yaw: 0.35, p, run,
      key: [p.blade, ...run.eaten, ...Object.keys(p.mut), ...Object.keys(p.fus)].join(),
      tick: (o) => {
        const w = act === 'wind' ? 'wind' : act;
        if (o.st !== (w || 'free')) ((o.st = w || 'free'), (o.t = 0));
      },
    }; // prettier-ignore
  }
  // called by the stand for anybody who is you (see `dress` where the menu is made)
  dress(q, v) {
    if (!v) return false;
    const x = this.x,
      L = x.led();
    if (v.shore) {
      for (const k of Grow.wearing(x.grow.g, L, x.grow.eaten)) Keep.wear(q, k, (x.grow.g.turn || {})[k] || 0);
      q.setBlade(L.blade);
      return true;
    }
    if (!v.p) return false;
    (v.run.eaten || []).forEach((k) => MASTERS[k] && k !== 'first' && q.mutate(k));
    dress(q, Object.keys(v.p.mut));
    Object.keys(v.p.fus || {}).forEach((k) => wear(q, k));
    if (L.grow && !x.ring.on)
      for (const k of Grow.wearing(L.grow, L, v.run.eaten || [])) Keep.wear(q, k, (L.grow.turn || {})[k] || 0);
    q.setBlade(v.p.blade);
    return true;
  }
}
const R1 = (x) => ((x.ring.on || {}).T ? x.ring.on.T.n + 1 : 1);
