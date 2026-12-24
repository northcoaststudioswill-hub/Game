// The story on the page. main.js makes one of these and calls it at a few named moments: due, page, back, build, hint, heard, room, pause, step,
// away, fought, wear, larder. The rules are in tale.js, the people in talepeople.js, the words in taletalk.js, the pictures in talescenes.js.
import * as T from './tale.js';
import * as P from './talepeople.js';
import { HELP } from './taletalk.js';
import * as Sh from './taleshore.js';
import './talescenes.js';
import { homes } from './shoretalk.js';
import { MASTERS, TECHS, LESSONS, HUNTER } from './data.js';
import { plainBody, match } from './ring.js';
const { min, max, hypot } = Math;
const $ = (id) => document.getElementById(id);
export class Story {
  constructor(c) {
    this.c = c;
    this.cuts = 0;
  }
  // ------------------------------------------------------------ the record
  get t() {
    if (this.t0) return this.t0;
    const led = this.c.led(),
      t = led.tale || T.begin(this.facts({ ...led, tale: undefined }));
    // somebody who has not done anything yet has nothing to keep
    if (this.c.store.get().led) {
      this.t0 = t;
      this.save();
    }
    return t;
  }
  save() {
    this.fc = null;
    this.c.setLed({ tale: this.t0 });
  }
  facts(led = { ...this.c.led(), tale: this.t }) {
    const c = this.c,
      s = c.store.get(),
      S = c.shore().S;
    return T.facts({
      led,
      ends: s.ends,
      homes: homes(S, led),
      n: c.homes(),
      has: c.has,
      run: s.run,
      diff: c.opt.diff,
      day: S.day,
      met: (k) => k === 'pell' || ((S.said[k] || {}).s || []).length > 0,
    });
  }
  finale() {
    return T.finale(this.t, this.facts(), () => this.save());
  }
  // ------------------------------------------------------------ coming home
  // what unfold.js is told is waiting
  due() {
    if (this.mute) return null; // tests that are about something else
    const t = this.t;
    return T.step(t, T.due(t, this.facts()));
  }
  // you have come home from a hunt. news: what unfold.js opened. Plays a page if that is what it was, and then goes on. Returns true if it did
  page(news, on) {
    const t = this.t,
      c = this.facts();
    this.fresh = null;
    if (typeof news === 'string' && news.startsWith('t_') && news !== 't_sand') {
      const q = T.due(t, c),
        L = q ? T.page(t, q, c) : [];
      if (q && 't_' + T.step(t, q) === news && L.length) {
        T.turn(t, q, c);
        t.pend = q;
        T.wake(t, this.facts());
        T.home(t, this.facts(), Date.now());
        this.save();
        this.fresh = q.id;
        this.tell(q, L, c, on);
        return true;
      }
    }
    if (this.c.has('t_sand')) T.wake(t, c);
    T.home(t, this.facts(), Date.now());
    this.save();
    return false;
  }
  get chairless() {
    return ['burnt', 'bench'].includes(P.endOf(this.t, 'first'));
  }
  // Pell has stopped hunting you
  get settled() {
    return !!P.endOf(this.t, 'pell');
  }
  // for the tests, and for whoever builds upstairs
  pageOf(id, c = this.facts()) {
    return T.page(this.t, { id }, c);
  }
  above(on) {
    T.ABOVE.here = () => on;
  }
  // the page went away, or the phone did, in the middle of one
  missed(on) {
    const q = this.t.pend,
      c = this.facts();
    if (!q || this.mute) return false;
    this.tell(q, T.page(this.t, q, c), c, on);
    return true;
  }
  tell(q, L, c, on) {
    const s = this.c,
      ch = T.CH[q.id];
    s.A.music('chapter', 0);
    s.A.play('page');
    s.A.sting(q.id === 'after' ? 'through' : q.what === 'shut' ? 'shut' : 'turn');
    s.stage.start('tale', { pics: L.map((l) => l[0]), home: c.home, scarf: c.road.done, ch: q.id });
    s.cards(
      L.map((l) => l[1]),
      () => {
        this.t.pend = null;
        this.save();
        s.wipe(on);
      },
      ch.name,
    );
  }
  // ------------------------------------------------------------ the shore
  // the shore has been built, except for this
  build(S) {
    const c = this.facts(),
      t = this.t;
    this.S = S;
    this.fc = null;
    this.pell = null;
    this.sk = null;
    if (!S.on || !this.c.has('t_sand') || !this.c.homes()) return this.copy(S, null);
    const q = (this.q = T.read(t, c));
    this.copy(S, q);
    Sh.left(S, t, T.CH, c);
    for (const k in P.ARCS) {
      const e = P.endOf(t, k);
      if (e && Sh.ENDS[e]) Sh.ENDS[e](S, t);
    }
    this.sit(S, c);
    const w = Sh.writing(S, q),
      at = S.things.find((k) => k.id === q.at) || { id: 'stair', x: S.L.stair[0], z: S.L.stair[1] };
    Sh.trail(S, w, at, q.yours);
    S.thing({
      id: 'sand',
      x: w.x,
      z: w.z,
      r: 0.2,
      reach: 1.15 + w.h * 0.3,
      h: 0.9,
      name: () => (q.yours ? 'Your handwriting' : 'Something written in the sand'),
      desc: () => q.say,
      verb: () => 'Read',
      use: () => this.read(),
    });
  }
  // the id of whatever the writing is going to point at, before the shore is built
  aim() {
    return this.c.has('t_sand') && this.c.homes() ? T.read(this.t, this.facts()).at || '' : '';
  }
  read() {
    const S = this.S,
      w = S.things.find((k) => k.id === 'sand');
    this.q = T.read(this.t, this.facts());
    this.c.A.play('scratch');
    this.c.A.sting('sand');
    this.aside(this.q.lines, w.x, w.z);
  }
  aside(L, x, z, then) {
    this.S.speak(L.map((t) => ({ w: null, t })), { x, z, S: 1, q: {}, top: () => 1.1 }, null, then); // prettier-ignore
  }
  // the same writing, copied into the corner, so that it can be seen from anywhere and by anybody. Press it, and it is read out
  copy(S, q) {
    let e = $('sh-sand');
    if (!e) {
      e = document.createElement('button');
      e.id = 'sh-sand';
      e.append(document.createElement('span'), document.createElement('p'));
      e.onclick = () => this.S && this.S.on && !this.S.panel() && (this.c.A.start(), this.read(), e.blur());
      $('shore').append(e);
    }
    this.slip = !!q;
    e.hidden = !q;
    if (!q) return;
    const cv = Sh.strip(S, q);
    cv.setAttribute('aria-hidden', 'true');
    e.firstChild.replaceChildren(cv);
    e.lastChild.textContent = q.say;
    e.style.setProperty('--sand', Sh.hex(S.P.sand));
    e.style.setProperty('--wet', Sh.hex(S.P.wet));
  }
  // it sits under the name of the place, and moves up when that has gone
  draw() {
    const e = $('sh-sand'),
      S = this.S;
    if (!e || e.hidden || !S || !S.on) return;
    const n = $('sh-name'),
      on = n.classList.contains('on'),
      y = on ? n.offsetTop + n.offsetHeight + 8 : n.offsetTop,
      k = y + '|' + !!S.panel();
    if (this.tellWere && !S.panel() && !S.say0) {
      this.tellWere = 0;
      const w = S.things.find((t) => t.id === 'sand');
      if (w) this.aside(T.were(this.t, this.facts()), w.x, w.z);
    }
    if (k === this.sk) return;
    this.sk = k;
    e.style.transform = `translate(0,${y}px)`;
    e.classList.toggle('off', !!S.panel());
  }
  // Pell is always somewhere, once you have been to the top
  sit(S, c) {
    if (c.rank < 3 || !c.pell.n) return;
    let q = S.things.find((k) => k.id === 'pell'),
      A = S.actors.find((a) => a.k === 'pell');
    if (!q) {
      A = Sh.pell(S);
      A.o.d = HUNTER;
      q = S.thing({ id: 'pell', talk: 1, x: A.x, z: A.z, r: 0.6, reach: 1.8, h: 2.6, name: () => 'Pell', desc: () => '', verb: () => 'Sit with', new: () => false, use: () => {} }); // prettier-ignore
      const g = this.c.grow();
      q.use = () => {
        A.look = Math.atan2(S.sim().p.x - q.x, S.sim().p.z - q.z);
        S.speak(S.parse(g.pellSays(), 'pell'), A, 'pell');
      };
      q.new = () => g.pellNew();
    }
    const use = q.use,
      nu = q.new;
    this.pell = { A, q };
    q.new = () => this.has('pell') || nu();
    q.use = () => this.talk('pell') || use();
    const eyes = () => P.of(this.t, 'pell').st === 'asked' && !!P.partOf(this.t, 'pell').do.cuts,
      verb = q.verb;
    // while its eyes are shut there is nothing to press but the sword
    q.verb = () => (eyes() ? '' : verb());
    q.desc = () =>
      eyes() ? 'Has its eyes shut. Make the cut, three times' : P.endOf(this.t, 'pell') === 'back' ? 'Will be ready when you are' : P.endOf(this.t, 'pell') === 'keep' ? 'Is minding the place' : 'Is not passing';
    if (P.endOf(this.t, 'pell') === 'keep') Sh.keeper(S, q.x, q.z);
  } // prettier-ignore
  has(k) {
    // asked every frame while you stand next to somebody, and it means reading the whole save
    const n = performance.now();
    if (!this.fc || n - this.fcT > 700) ((this.fc = this.facts()), (this.fcT = n));
    return !!P.offer(this.t, this.fc, k);
  }
  // somebody has a part of their story to tell. Returns true if they are telling it
  talk(k) {
    const t = this.t,
      c = this.facts(),
      o = P.offer(t, c, k),
      S = this.S;
    if (!o) return false;
    const p = o.part,
      A = k === 'pell' ? this.pell.A : S.who(k),
      me = S.sim().p;
    A.look = max(-1.7, min(1.7, Math.atan2(me.x - A.x, me.z - A.z)));
    if (A.two) A.two.look = max(-1.7, min(1.7, Math.atan2(me.x - A.two.x, me.z - A.two.z)));
    me.a = Math.atan2(A.x - me.x, A.z - me.z);
    let go = false;
    const L = (o.how === 'back' ? p.back || p.won : o.how === 'ready' ? p.say.slice(-2) : p.say).map((l) =>
      this.line(l, k, () => (go = true)),
    );
    if (o.how === 'say' && p.do && (p.do.carry || p.do.fetch))
      L.push({ carry: p.do.carry ? `${p.do.carry}. It goes on the ${['first', 'second', 'third', 'fourth', 'top'][p.do.f]} floor.` : `${p.do.fetch}. It is on the ${['first', 'second', 'third', 'fourth', 'top'][p.do.f]} floor.` }); // prettier-ignore
    S.S.walk = k === 'pell' ? S.S.walk : k;
    S.speak(
      S.parse(L, k).map((l) => (l && l.carry ? { w: null, t: l.carry } : l)),
      A,
      k,
      () => {
        if (o.how === 'back') this.end(k);
        else if (o.how === 'say') P.told(t, c, k);
        this.save();
        if (go) this.fight(k, p);
        else if (P.endOf(t, k) && !P.of(t, k).st) this.stand(k);
        else S.fresh();
      },
    );
    return true;
  }
  line(l, k, go) {
    if (typeof l === 'string') return l;
    if (l.go) return { ask: l.go.map((g, i) => [g, [], null, i ? null : go]) };
    if (l.ask)
      return {
        ask: l.ask.map(([a, L, w]) => [a, L.map((q) => this.line(q, k, go)), null, w ? () => P.keep(this.t, k, w) : null]),
      };
    return l;
  }
  end(k) {
    P.finish(this.t, k);
    this.save();
    // it will not be up there any more to be let off, so that counts as having been done
    const h = this.c.grow(),
      g = h.g;
    if (k === 'pell' && this.settled && g.met.pell == null) {
      g.met.pell = g.open['shore:pell'] = g.n;
      g.want = g.want.filter((w) => w.id !== 'pell');
      h.save();
    }
  }
  // something new is standing there: build it while you are looking
  stand(k) {
    const S = this.S,
      had = this.stood || (this.stood = {});
    if (had[k]) return S.fresh();
    had[k] = 1;
    const p = S.sim().p,
      at = [p.x, p.z, p.a];
    S.build();
    [p.x, p.z, p.a] = at;
    this.c.A.play('found');
    this.wear(this.c.you());
  }
  // ------------------------------------------------------------ fights, here on the sand
  fight(k, p) {
    const c = this.c,
      led = c.led(),
      d = p.do,
      ate = Object.keys(led.m).filter((q) => q !== 'first' && TECHS[q] && led.m[q].ate && q !== k),
      kept = homes(c.shore().S, led).filter((q) => LESSONS[q] && q !== k && q !== 'first'),
      body = plainBody({ blade: led.blade });
    if (ate.length) ((body.techs = ['cut', ...ate.slice(-2)]), (body.tech = ate.at(-1)));
    for (const q of kept.slice(0, 2)) body.lesson[q] = 1;
    this.up = { k, p };
    c.ring.begin({
      k: 'tale',
      name: d.name,
      sub: d.sub,
      tune: d.tune,
      s: { k: 'r', foes: d.fight, f: Math.max(0, match(body) + (d.hard || 0)), seed: (Math.random() * 2e9) | 0, diff: c.opt.diff, p: body, tw: { ...d.tw } },
      then: (won) => this.fought(won),
    }); // prettier-ignore
  }
  fought(won) {
    const { k } = this.up;
    P.did(this.t, k);
    this.save();
    this.up = { ...this.up, won };
    this.c.ring.close();
    this.c.home({ from: 'ring', tale: 1 });
  }
  // back on the shore, and they have something to say about it
  landed() {
    const u = this.up,
      S = this.S;
    this.up = null;
    if (!u || u.won == null || !S || !S.on) return false;
    const { k, p, won } = u,
      A = k === 'pell' ? this.pell && this.pell.A : S.who(k),
      me = S.sim().p;
    if (!A) return (this.end(k), false);
    me.x = A.x + (A.x > 0 ? -1 : 1) * 2.1;
    me.z = A.z + 0.7;
    me.a = Math.atan2(A.x - me.x, A.z - me.z);
    S.close = null;
    A.look = max(-1.7, min(1.7, Math.atan2(me.x - A.x, me.z - A.z)));
    const L = [...(won ? p.won : p.lost), ...(p.then || [])].map((l) => this.line(l, k, () => {}));
    this.c.later(() => {
      if (!S.on || S.panel()) return void this.end(k);
      S.speak(S.parse(L, k), A, k, () => {
        this.end(k);
        if (P.endOf(this.t, k)) this.stand(k);
        else S.fresh();
      });
    }, 550);
    return true;
  }
  // ------------------------------------------------------------ while you walk about
  step(ev) {
    const t = this.t,
      q = this.pell;
    if (!q || !this.S.on) return;
    const p = P.partOf(t, 'pell');
    if (!p || !p.do || !p.do.cuts || P.of(t, 'pell').st !== 'asked') return;
    const me = this.S.sim().p;
    for (const v of ev)
      if (v.k === 'swing' && hypot(q.A.x - me.x, q.A.z - me.z) < 4.2) {
        this.cuts++;
        q.A.q && q.A.q.kick && q.A.q.kick(1.5);
        this.S.quip = 1;
        if (this.cuts >= p.do.cuts) {
          this.cuts = 0;
          P.did(t, 'pell');
          this.save();
          this.c.later(() => this.S.on && !this.S.panel() && this.talk('pell'), 650);
        } else this.S.mutter(q.A, ['Again.', 'And again.'][this.cuts - 1] || 'Again.');
      }
  }
  // ------------------------------------------------------------ somebody who has been away
  // called when the shore is up and nothing else is being said. Once
  arrived(o = {}) {
    const S = this.S;
    if (this.landed() || !S) return;
    if (this.long) {
      this.long = 0;
      this.tellWere = 1; // as soon as nothing else is being said
    } else if (o.from === 'new' && this.slip)
      Object.assign(S.sim().p, S.tall ? { x: -1.5, z: -4.9, a: 1.8 } : { x: 2.5, z: 1.0, a: -2.4 }); // beside it, and not on it
  }
  // as the title comes up, before anything has written down that you are here
  noted() {
    this.long = T.away(this.t, Date.now()) ? 1 : 0;
  }
  // carrying on with a hunt from the title
  before(on) {
    if (!this.long) return on();
    this.long = 0;
    this.t.at = Date.now();
    this.save();
    const c = this.facts(),
      L = T.were(this.t, c);
    this.c.show(null);
    this.c.cards(L.slice(0, 3), on, 'Where you were');
  }
  // ------------------------------------------------------------ on the stair
  // one more line from whoever holds a floor, the first time you are asking
  heard(k, f, L) {
    const r = this.c.run;
    if (!r || r.rush || r.ring || r.road || r.below || !this.c.has('t_student')) return L;
    const l = T.asked(this.t, this.facts(), f, k);
    if (!l) return L;
    this.save();
    this.c.later(() => this.c.A.sting('whistle'), 900);
    return [...L, l];
  }
  // a room has begun
  room() {
    const c = this.c,
      r = c.run,
      A = c.sim().A;
    this.clear();
    if (!r || r.rush || r.ring || r.road || r.below || r.kidL || !this.c.has('t_sand')) return;
    this.t.at = Date.now();
    if (r.room !== 0 || r.floor > 7) return;
    const cx = this.facts(),
      ch = T.now(this.t),
      open = ch.id === 'water' ? T.SIDES.find((k) => this.t.shut[k] != null && T.CH[k].stair) : null,
      id = r.floor < 4 || r.floor > 4 ? (open ? T.CH[open].stair : ch.stair) : null;
    if (id) this.edge = Sh.edge(c.scene, id, A, cx);
    const g = r.fell ? null : P.floorOf(this.t, r.floor);
    if (g) {
      this.save();
      c.later(() => {
        if (c.run !== r) return;
        c.banner(
          g.name.replace(/^An? /, '').replace(/^./, (s) => s.toUpperCase()),
          g.line,
        );
        c.A.play(g.fetch ? 'found' : 'leave');
      }, 3000);
      if (!g.fetch) this.gift = Sh.edge(c.scene, 'parcel', A, cx, 1);
    }
  }
  clear() {
    for (const k of ['edge', 'gift'])
      if (this[k]) {
        this.c.scene.remove(this[k]);
        this[k].children.forEach((m) => m.geometry && m.geometry.dispose());
        this[k] = null;
      }
  }
  // and Pell, done up on your back
  wear(y) {
    if (!y || !y.head || y.taleP || P.endOf(this.t, 'pell') !== 'back') return;
    y.taleP = Sh.onBack(y);
  }
  // ------------------------------------------------------------ in other people's screens
  pause(to) {
    const r = this.c.run;
    if (!r || r.ring || r.kidL || !this.c.has('t_sand') || !this.c.homes()) return;
    const q = T.read(this.t, { ...this.facts(), run: null }),
      d = document.createElement('div'),
      h = document.createElement('h3'),
      L = this.t.bag.length ? [q.say, P.still(this.t.bag[0], this.t)] : [q.say];
    h.textContent = q.yours ? 'You wrote' : 'In the sand, it said';
    d.className = 'pzt';
    d.append(h, ...L.map((l) => Object.assign(document.createElement('p'), { textContent: l })));
    to.prepend(d);
  }
  larder(sec) {
    const t = this.t,
      L = T.CHAPTERS.filter((s) => t.open[s.id] != null && s.id !== 'bite');
    if (L.length)
      sec('What was written', L.map((s) => [s.name, t.shut[s.id] != null || s.id === 'after' ? 'You know now.' : s.q, 1])); // prettier-ignore
  }
  // what the shore plays, by how far along things are
  tune() {
    const t = this.t;
    return [...T.SPINE].reverse().find((s) => s.tune && t.open[s.id] != null).tune;
  }
}
void MASTERS;
void HELP;
void $;
