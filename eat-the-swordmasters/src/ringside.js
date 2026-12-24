// The ring, the trials, the long table, the book of fights and the picture line: everything between their rules and main.js.
// main.js makes one of these and calls: tape, event, next, tick, camera, redraw, keys, build, leave, over, hold. No rules in here.
import { MASTERS, MUTATIONS, DEEP, BLADES, FLOORS, SEATS, DIFFS, HUNTER } from './data.js';
import { INKCOL } from './rigs.js';
import { LAND } from './roadsim.js';
import { Tape, Reel, open, pack, unpack, check, better, mendStart } from './replay.js';
import { RingSim, homeground, Coach, match, plainBody } from './ring.js';
import { TRIAL, startOf, result, marksOf, mendGot, total, shelf } from './trials.js';
import { sit, course, served, mendTable, giftName, isMaster } from './table.js';
import { RINGTALK, SOME } from './ringtalk.js';
import { Squid } from './rigs.js';
import { Panels } from './ringui.js';
import { Theatre, place } from './theatre.js';
import { Album } from './album.js';
import { Duo } from './duo.js';
import { props } from './ringprops.js';
const clone = (o) => JSON.parse(JSON.stringify(o)),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
export const nameOf = (k) => (k === 'pell' ? HUNTER.name : (MASTERS[k] || { name: 'Somebody' }).name);
// The order things turn up on the shore. Never more than one at a time, and only when you come back to it
const PARTS = [
  ['ring', (g, m) => m.length > 0, 'Somebody has laid a rope in a circle on the sand'],
  ['trials', (g) => g.n >= 1 || g.chalk > 0, 'There are slates hanging up beside the ring'],
  ['book', (g) => g.n >= 2, 'Somebody has been writing the fights down'],
  ['album', (g) => g.n >= 4 || g.watched > 0, 'There is a line up between two posts, with pegs on it'],
  ['table', (g, m) => total(g.got) >= 6 || (g.n >= 5 && m.length >= 4), 'Somebody has put out a very long table'],
  ['two', (g) => g.n >= 7, 'There is a second sword stuck in the sand by the ring'],
];
export class Ringside {
  // c: what main.js lends. See where it is made
  constructor(c) {
    Object.assign(this, { c, on: null, slow: 1, rec: new Tape(() => c.run()), last: null });
    this.ui = new Panels(this);
    this.show = new Theatre(this);
    this.album = new Album(this);
    this.duo = new Duo(this);
  }
  // ------------------------------------------------------------ what is kept
  get g() {
    const o = obj(this.c.led().ring);
    return { ...o, got: mendGot(o.got), mut: Array.isArray(o.mut) ? o.mut : [], pref: obj(o.pref), table: obj(o.table), has: obj(o.has), n: o.n | 0, watched: o.watched | 0 }; // prettier-ignore
  }
  set(p) {
    this.c.setLed({ ring: { v: 1, ...obj(this.c.led().ring), ...p } });
  }
  // codes and pictures are big, so they live by themselves and the rest of the game never has to read them
  get book() {
    if (!this.bk) {
      let b = {};
      try {
        b = obj(JSON.parse(localStorage.getItem(window.__ship.saves.book)));
      } catch (e) {}
      const L = (a) => (Array.isArray(a) ? a.filter((f) => f && typeof f.code === 'string') : []);
      this.bk = { fights: L(b.fights), recent: L(b.recent), best: obj(b.best), pics: (Array.isArray(b.pics) ? b.pics : []).filter((p) => p && /^data:image\//.test(p.src)) }; // prettier-ignore
    }
    return this.bk;
  }
  keep() {
    const BOOK = window.__ship.saves.book; // each save has its own
    // nowhere to put anything at all: it lasts as long as the page does, and that is something
    try {
      localStorage.setItem(BOOK + '.try', '1');
      localStorage.removeItem(BOOK + '.try');
    } catch (e) {
      return false;
    }
    // if there is no more room, the oldest of what nobody asked to keep goes first
    for (let i = 0; i < 30; i++) {
      try {
        localStorage.setItem(BOOK, JSON.stringify(this.bk));
        return true;
      } catch (e) {
        if (this.bk.recent.length > 1) this.bk.recent.pop();
        else if (this.bk.pics.length > 1) this.bk.pics.pop();
        else return false;
      }
    }
    return false;
  }
  met() {
    const L = this.c.led(),
      m = Object.keys(MASTERS).filter((k) => L.m[k] && (L.m[k].ate || L.m[k].spared));
    if ((L.pell || {}).n >= 1) m.push('pell');
    return m;
  }
  masters() {
    return this.met().filter((k) => k !== 'pell');
  }
  spared(k) {
    const m = this.c.led().m[k];
    return k === 'pell' || !!(m && m.spared && (!m.ate || this.c.lives(k)));
  }
  has(k) {
    return !!this.g.has[k];
  }
  // what you may bring: only what you have found
  found() {
    const L = this.c.led(),
      did = Object.keys(L.deeds || {}).some((k) => k.startsWith('end_') || k === 'won'),
      seen = new Set(this.g.mut);
    return {
      blades: Object.keys(BLADES).filter((k) => L.blades.includes(k)),
      techs: ['cut', ...Object.keys(MASTERS).filter((k) => k !== 'first' && L.m[k] && L.m[k].ate)],
      lessons: Object.keys(MASTERS).filter((k) => k !== 'first' && L.m[k] && L.m[k].spared),
      muts: [...MUTATIONS, ...DEEP].filter((m) => seen.has(m.id) || (did && !m.lock)),
    };
  }
  // ------------------------------------------------------------ on the stair: every fight is written down, quietly
  tape(sim) {
    this.rec = new Tape(() => this.c.run());
    sim.tape = this.rec;
  }
  // everything that happens comes past here first. True: main.js should not also do what it does on the stair
  event(v) {
    const sim = this.c.sim();
    if (this.on && this.on.k === 'two') return true;
    if (v.k === 'kneel' || v.k === 'clear' || v.k === 'dead' || v.k === 'bout') this.ending = { won: v.k === 'dead' ? 0 : v.k === 'bout' ? v.won : 1, k: v.k, sim }; // prettier-ignore
    if (!this.on) {
      if (v.k === 'kneel') this.noticed(sim.p);
      return false;
    }
    const f = this.on;
    if (f.k !== 'watch' && f.k !== 'two') f.hunt.on(v);
    if (f.coach) (f.coach.on(v), this.yard && this.yard.event(v));
    if (v.k === 'sword') this.c.setBlade(v.blade);
    if (v.k === 'say') this.ui.bubble(v.e, this.line(v.e.k, 'say', v.n));
    if (v.k === 'left') {
      this.c.A.play('left');
      this.c.fx.burst(v.e.x, 1, v.e.z, 20, 0, Math.PI * 2, 7, INKCOL[v.e.k] ?? 0xffffff, { up: 5, s: 0.13 });
    }
    if (f.k === 'watch') this.show.event(v);
    // some of them end without anybody falling over
    if (v.k === 'bout') this.over('bout');
    return true;
  } // prettier-ignore
  noticed(p) {
    const g = this.g,
      nu = Object.keys(p.mut).filter((k) => !g.mut.includes(k));
    if (nu.length) this.set({ mut: [...g.mut, ...nu] });
  }
  line(k, what, n = Math.floor(Math.random() * 1000)) {
    const T = RINGTALK[k];
    if (!T) return '';
    const L = T[what];
    return Array.isArray(L) ? L[n % L.length] : L;
  }
  // ------------------------------------------------------------ the step before the step
  // gives back what is to be pressed: yours, or what somebody pressed once. null: there is nothing to do this time
  next(i) {
    if (this.ending) this.ended();
    const f = this.on;
    if (!f) return i;
    if (f.k === 'watch') return this.show.next();
    if (f.k === 'two') return this.duo.next();
    if (f.ghost) f.ghost.step();
    return i;
  }
  ended() {
    const e = this.ending;
    if (!e) return;
    this.ending = null;
    if (this.on && this.on.k === 'watch') return;
    const T = e.sim.tape;
    if (!T || !T.on) return;
    const d = T.end(e.sim, e.won);
    if (!d) return;
    this.last = d;
    if (this.on) this.on.d = d;
    else if (e.k === 'kneel' && this.has('book')) this.recent(d, `${nameOf(d.s.a[0])}, on the stair`);
  }
  recent(d, name) {
    const B = this.book;
    B.recent.unshift({ name, code: pack(d), won: d.r.won, t: d.r.t, hurt: d.r.hurt });
    B.recent.length = Math.min(B.recent.length, 8);
    this.keep();
  }
  // after every step, before what happened in it is told
  tick() {
    const f = this.on;
    if (!f) return;
    if (f.k === 'two') return this.duo.tick();
    if (f.hunt) f.hunt.tick();
    if (f.coach) f.coach.tick();
  }
  // how fast the clock runs, or undefined for whatever the options say
  get rate() {
    const f = this.on;
    return !f ? undefined : f.k === 'watch' ? this.show.rate : f.k === 'drill' ? f.speed : undefined;
  }
  // ------------------------------------------------------------ stepping in
  runFor(s, f) {
    const p = s.p || {};
    return {
      hunt: {}, met: [], spared: [], came: {}, terms: {}, seats: FLOORS.map((q) => q.master), floor: 0, room: 0, ...clone(s.run || {}),
      ring: f.k, rush: 1, picks: 0, deeds: {}, time: 0, deaths: 0, fell: 0, diff: s.diff, eaten: (p.techs || []).filter((k) => k !== 'cut' && MASTERS[k]),
    }; // prettier-ignore
  }
  // where a fight looks like it is happening
  scene(s) {
    const L = s.k === 'r' ? homeground(s) : s.land,
      w = s.k === 'r' ? s.foes[0] : s.a[0];
    if (s.k !== 'r' && /^[wp]_/.test(L || '')) {
      // one of the places on the stair (wideground.js)
      const f = Math.min(4, s.a[1] | 0),
        q = LAND[L];
      return [FLOORS[f].id, f + 1, null, q.kind === 'bar' || q.hole || q.x !== 11 ? L : null];
    }
    if (L) return [L.startsWith('open') ? 'open1' : L, 1, s.k === 'w' || w === 'rest' ? null : w];
    if (s.k !== 'r') {
      const f = Math.min(4, s.a[1] | 0),
        m = s.k === 'm' && MASTERS[s.a[0]] ? s.a[0] : null;
      return [FLOORS[f].id, m ? 3 : f + 1, m];
    }
    const deep = (s.tw || {}).deep,
      k = s.foes.flat().find((q) => MASTERS[q]);
    if (deep) return [FLOORS[Math.floor((deep - 1) / 3) % 4].id, deep, null];
    if (!s.id || !k) return ['tide', 0, null];
    const f = SEATS.findIndex((L) => L.includes(k));
    return f < 0 ? ['stair', 3, k === 'first' ? 'first' : null] : [FLOORS[f].id, 3, k];
  }
  // f: { k: 'duel' | 'trial' | 'table' | 'try' | 'drill', name, s: the start, best: a fight to race }
  begin(f) {
    f.s = mendStart(f.s) || f.s;
    f.s.assist = this.c.opt.parry;
    this.c.wipe(() => this.stand(f));
  }
  stand(f) {
    const c = this.c,
      o = open(f.s);
    this.close();
    this.on = f;
    this.ending = null;
    Object.assign(f, { hunt: o.hunt, d: null, done: 0, ghost: null, sat: null });
    const T = new Tape();
    if (f.k !== 'drill') T.start(clone(f.s));
    o.sim.tape = T;
    c.leaveShore();
    c.stand(o.sim, this.runFor(f.s, f));
    c.world.set(...this.scene(f.s));
    c.dress(o.sim);
    const k = f.s.k === 'r' ? f.s.foes.flat().find((q) => MASTERS[q] || q === 'pell') : f.s.a[0];
    c.A.music(f.tune || (MASTERS[k] || k === 'pell' ? k : c.world.id), 2);
    if (f.k === 'drill') {
      f.coach = new Coach(o.sim);
      f.speed = f.speed || 1;
      this.yard.strip(f);
    }
    if (f.best && f.ghosted !== false) this.haunt(f);
    c.go('fight');
    if (f.k !== 'drill') c.later(() => this.on === f && c.banner(f.name, f.sub || ''), 350);
    const hi = this.hi(f);
    if (hi) c.later(() => this.on === f && c.sim().enemies[0] && this.ui.bubble(c.sim().enemies.find((e) => e.k === hi[0]), hi[1], 2.6), 700); // prettier-ignore
  }
  hi(f) {
    if (f.k !== 'duel' && f.k !== 'drill') return null;
    const k = f.s.foes.flat().find((q) => this.spared(q));
    return k ? [k, this.line(k, 'hi')] : null;
  }
  // somebody pale, making every move of the best you ever did from here
  haunt(f) {
    const c = this.c,
      r = new Reel(f.best),
      sq = new Squid(c.scene, { c: { skin: 0xbfe8f2, deep: 0x6aa8c9, tip: 0xffffff, eye: 0xffffff, cloth: 0x9fdcff, blade: 0xffffff }, rim: 0xffffff }); // prettier-ignore
    sq.setBlade(r.sim.p.blade);
    f.ghost = {
      r,
      sq,
      step() {
        if (r.at < r.d.n + 40) r.step();
      },
      draw(dt) {
        const p = r.sim.p,
          me = c.sim().p,
          out = r.over || Math.hypot(p.x - me.x, p.z - me.z) < 1.1; // never where it would hide you
        sq.vis(!out);
        if (!out) sq.update({ x: p.x, z: p.z, a: p.a, st: p.st, t: p.t, combo: p.combo, c: p.c, eatPos: p.eat, flash: 0.35, y: p.y || 0, low: 0 }, dt); // prettier-ignore
      },
      hp: () => r.sim.enemies.find((e) => e.master),
    };
  }
  close() {
    const f = this.on;
    if (f && f.ghost) f.ghost.sq.dispose();
    this.ui.clear();
    this.duo.shut();
    this.on = null;
  }
  draw(dt) {
    const f = this.on;
    if (!f) return;
    if (f.ghost) f.ghost.draw(dt);
    this.ui.frame(dt);
    if (f.k === 'watch') this.show.frame(dt);
  }
  // ------------------------------------------------------------ it is over. how: 'kneel' | 'clear' | 'dead'
  over(how) {
    const f = this.on,
      c = this.c;
    if (!f) return false;
    if (f.k === 'watch' || f.k === 'two' || f.done) return true;
    f.done = 1;
    if (f.k === 'drill') return (this.yard.fell(f), true); // nothing is won or lost here
    c.go('wait', true);
    const sim = c.sim(),
      // a trial may still say no to somebody who has just won, but not until the step is over
      won = sim instanceof RingSim && sim.won !== null ? sim.won === 1 : how !== 'dead';
    c.A.sting(won ? 'win' : 'death');
    if (how === 'dead') c.slow(0.3, 1);
    else if (how === 'kneel') c.slow(0.25, 0.9);
    c.later(() => this.on === f && this.result(f, won), how === 'kneel' ? 1900 : 1100);
    return true;
  }
  result(f, won) {
    this.ended();
    if (this.c.sim() instanceof RingSim) won = this.c.sim().won === 1;
    if (f.k === 'tale') return f.then(won); // part of somebody's story, and no business of the slates
    const c = this.c,
      sim = c.sim(),
      g = this.g,
      r = sim instanceof RingSim ? result(sim) : { won: won ? 1 : 0, hurt: sim.stats.hurt, t: sim.t, parry: sim.stats.parry, hp: sim.p.hp, max: sim.p.max }; // prettier-ignore
    const foe = f.s.k === 'r' ? f.s.foes.flat().find((k) => MASTERS[k] || k === 'pell') : f.s.a[0],
      o = { f, r, won, d: f.d, line: null, who: null, marks: null, best: false };
    if (f.k === 'duel') this.set({ n: g.n + 1 });
    if (f.k === 'duel' || f.k === 'try') {
      const friend = f.s.k === 'r' ? f.s.foes.flat().find((k) => this.spared(k)) : foe && this.spared(foe) ? foe : null;
      if (friend) Object.assign(o, { who: friend, line: this.line(friend, won ? 'won' : 'lost') });
      else o.line = foe && won && RINGTALK[foe] ? RINGTALK[foe].gone : SOME[won ? 'won' : 'lost'][g.n % 2];
    }
    if (f.k === 'trial') {
      const was = g.got[f.id] || [0, 0, 0],
        now = marksOf(f.id, r),
        got = was.map((v, i) => (v || now[i] ? 1 : 0));
      o.marks = TRIAL[f.id].marks.map((m, i) => ({ t: m[0], on: got[i], nu: now[i] && !was[i], now: now[i] }));
      const rows = shelf(g.got, this.met()).filter((q) => q.open).length;
      this.set({ n: g.n + 1, got: { ...g.got, [f.id]: got } });
      if (shelf(this.g.got, this.met()).filter((q) => q.open).length > rows) o.more = 'Another row of slates has been hung up.';
      if (f.d && won) {
        const B = this.book,
          old = B.best[f.id] && unpack(B.best[f.id]);
        if (!old || old.sorry || better(f.d.r, old.r) || !check(old).ok) {
          B.best[f.id] = pack(f.d);
          this.keep();
          o.best = !!old;
        }
      }
    }
    if (f.k === 'try' && f.best) o.beat = f.d && better(f.d.r, f.best.r);
    f.sat = f.k === 'table' && won ? null : { t: 0 };
    if (f.k === 'table') return this.tabled(f, won, sim, o);
    c.go('end');
    if (f.d && this.has('book') && f.k !== 'try') this.recent(f.d, f.name);
    this.ui.result(o);
  }
  again() {
    const f = this.on;
    if (!f) return;
    // a duel is dealt afresh. A trial, or somebody's fight, is the same one every time
    if (f.k === 'duel') f.s = { ...f.s, seed: (Math.random() * 2e9) | 0 };
    if (f.k === 'trial') return this.trial(f.id);
    this.begin(f);
  }
  // ------------------------------------------------------------ each kind of fight
  duel(o) {
    const p = { ...plainBody(), ...o.p };
    this.begin({
      k: 'duel',
      name: o.foes.map(nameOf).join(', '),
      sub: ['They go easy', 'For the pleasure of it', 'Nobody is holding back'][o.hard ?? 1],
      s: { k: 'r', foes: o.foes, f: Math.max(0, match(p) + [-1, 0, 1.4][o.hard ?? 1]), seed: (Math.random() * 2e9) | 0, diff: this.c.opt.diff, p, tw: o.foes.length > 1 ? { turns: o.rude ? 0 : 1 } : {} },
    }); // prettier-ignore
  }
  // practice (menuyard.js). o: str, speed, ph, still, mortal, p (your body)
  drillWith(k, o = {}) {
    this.begin(this.drillOf(k, o));
  }
  drillOf(k, o = {}) {
    return { k: 'drill', name: nameOf(k), who: k, str: o.str ?? 0, speed: o.speed || 1, ph: o.ph || 1, s: { k: 'r', foes: [k], f: 0, seed: (Math.random() * 2e9) | 0, diff: this.c.opt.diff, p: o.p || plainBody({ blade: this.c.led().blade }), tw: { drill: 1, str: o.str ?? 0, ph: o.ph || 1, still: o.still ? 1 : 0, mortal: o.mortal ? 1 : 0, red: o.red ? 1 : 0 } } }; // prettier-ignore
  }
  trial(id) {
    const c = this.book.best[id],
      best = c && this.g.pref.ghost !== 0 ? unpack(c) : null;
    this.begin({ k: 'trial', id, name: TRIAL[id].name, sub: TRIAL[id].say, s: startOf(id), best: best && !best.sorry && check(best).ok ? best : null }); // prettier-ignore
  }
  // one that is open and has not been done: the easiest, or one of those in like (the slates on the stair, liveplay.js)
  nextTrial(after, like = []) {
    const L = shelf(this.g.got, this.met())
      .flatMap((q) => (q.open ? q.L : []))
      .filter((q) => q.open && !q.marks[0] && q.t.id !== after);
    return (L.find((q) => like.includes(q.t.id)) || L[0] || { t: null }).t;
  }
  // the same start as somebody else's fight, with them in it
  attempt(d, name) {
    this.begin({ k: 'try', name: name || 'The same again', sub: 'From where they started', s: clone(d.s), best: check(d).ok ? d : null }); // prettier-ignore
  }
  // ---- the long table
  get meal() {
    return mendTable(this.g.table.at);
  }
  sitDown(blade) {
    const L = this.c.led(),
      m = (L.mast || {})[blade] || {},
      T = sit({ seed: (Math.random() * 2e9) | 0, blade, know: m.lv || 0, form: m.form || 0, diff: this.c.opt.diff, open: this.found().muts.map((q) => q.lock).filter(Boolean) }); // prettier-ignore
    this.set({ table: { ...this.g.table, at: T } });
    this.c.wipe(() => this.cards(T));
  }
  cards(T) {
    const c = this.c;
    c.leaveShore();
    this.close();
    this.on = { k: 'table', s: course(T, 0), T, done: 1 };
    const o = open(this.on.s);
    this.on.hunt = o.hunt;
    c.stand(o.sim, this.runFor(this.on.s, this.on));
    o.sim.enemies = [];
    c.world.set(...this.scene(this.on.s));
    c.go('reward');
    c.rest();
    c.A.music(c.world.id, 0);
    this.ui.table(T);
  }
  takeCard(T, i) {
    const cd = T.cards[i];
    this.begin({ k: 'table', T, i, name: `Course ${T.n + 1}`, sub: isMaster(T.n + 1) ? cd.foes.flat().filter((k) => MASTERS[k] || k === 'pell').map(nameOf).join(' and ') : giftName(cd.gift), s: course(T, i) }); // prettier-ignore
  }
  tabled(f, won, sim, o) {
    const g = this.g,
      t = g.table;
    if (won) {
      const T = served(f.T, f.i, sim);
      this.set({ table: { ...t, at: T } });
      return this.c.wipe(() => this.cards(T));
    }
    const n = f.T.n,
      rec = !t.best || n > t.best;
    this.set({ n: g.n + 1, table: { best: Math.max(n, t.best || 0), blade: rec ? sim.p.blade : t.blade, last: n, at: null } });
    if (f.d && this.has('book')) this.recent(f.d, `The long table, course ${n + 1}`);
    this.c.go('end');
    this.ui.result({ ...o, table: { n, rec, was: t.best || 0, T: f.T } });
  }
  // ------------------------------------------------------------ watching
  // back: what to do afterwards. from: where to begin
  watch(d, o = {}) {
    const q = check(d);
    if (!q.at) return this.ui.sorry('That fight cannot happen any more. The rules have changed since.');
    const go = () => {
      this.close();
      this.c.leaveShore();
      const g = this.g;
      this.set({ watched: g.watched + 1 });
      this.show.open(d, { ...o, good: q });
    };
    o.now ? go() : this.c.wipe(go);
  }
  canPeek() {
    this.ended();
    return this.has('ring') && !!this.last && this.last.s.k !== 'r' && check(this.last).ok;
  }
  // the last few seconds of whoever is kneeling, from nearer
  peek() {
    if (!this.last) return;
    const live = this.c.freezeFrame(),
      d = this.last;
    this.show.open(d, { from: Math.max(0, d.n - 330), peek: 1, good: { ok: true, at: d.n }, back: () => this.c.thaw(live) });
  }
  // ------------------------------------------------------------ the shore
  arrive() {
    const g = this.g,
      m = this.masters();
    this.news = '';
    if (this.came === this.c.shoreDay() + ':' + g.n) return;
    this.came = this.c.shoreDay() + ':' + g.n;
    if (this.c.shown()) return; // one new thing a visit, whoever brings it
    for (const [k, f, say] of PARTS)
      if (!g.has[k]) {
        if (!f(g, m)) break;
        this.set({ has: { ...g.has, [k]: 1 } });
        this.news = say;
        this.isNew = k;
        break;
      }
  }
  build(S) {
    this.arrive();
    if (this.has('ring')) props(S, this);
  }
  // you come back out of the ring, not up out of the sea
  landed(S) {
    const t = S.things.find((q) => q.id === (this.via || 'ring')) || S.things.find((q) => q.id === 'ring'),
      p = this.c.sim().p;
    if (t) Object.assign(p, { x: t.x, z: t.z + (t.r || 0.5) + 0.8, a: 0.2 });
    document.getElementById('sh-name').className = this.news ? 'on' : '';
  }
  shoreStep() {
    if (this.reopen) {
      const t = this.reopen;
      this.reopen = null;
      return this.ui.open(t);
    }
    if (!this.news) return;
    const e = document.getElementById('sh-s');
    e.textContent = this.news;
    this.c.say(this.news);
    this.news = '';
  }
  // home again
  leave() {
    if (this.on && this.on.k === 'drill') return this.yard.leave();
    this.close();
    this.show.shut();
    this.c.home({ from: 'ring' });
  }
  // somebody pressed pause. True: it has been dealt with
  hold() {
    if (this.on && this.on.k === 'watch') return (this.show.frozen || this.show.halt(true), true);
    if (this.on && this.on.k === 'drill') return (this.yard.hold(), true);
    return false;
  }
  camera(dt, cam) {
    if (this.on && this.on.sat && !this.album.on) return this.after(dt, cam);
    return this.album.camera(dt, cam) || (this.on && this.on.k === 'watch' && this.show.camera(dt, cam));
  }
  // how it went, with whoever is left standing kept above the words
  after(dt, cam) {
    const p = this.c.sim().p,
      e = this.c.sim().enemies.find((q) => q.st === 'kneel') || p,
      q = this.on.sat,
      tall = cam.aspect < 0.8;
    q.t += dt;
    place(cam, {
      x: p.x * 0.55 + e.x * 0.45,
      z: p.z * 0.55 + e.z * 0.45,
      y: 1.3,
      yaw: 0.35 + 0.12 * Math.sin(q.t * 0.25),
      pit: 0.13,
      d: (7.6 + Math.hypot(e.x - p.x, e.z - p.z) * 0.6 + (e.r || 0)) * (tall ? 1.75 : 1),
    });
    cam.rotateX(tall ? -0.13 : innerHeight < 480 ? -0.12 : -0.15);
    return true;
  }
  redraw() {
    return this.show.redraw();
  }
  // keys while there is no panel of the ordinary kind in the way
  keys(i, dt) {
    const P = this.c.panel();
    if ((i.back || i.pause) && ['rg', 'bk', 'ro'].includes(P)) {
      i.back = i.pause = false;
      P === 'ro' ? this.leave() : this.ui.shut();
      return true;
    }
    if (this.album.on) return this.album.keys(i, dt);
    if (this.on && this.on.k === 'watch') return this.show.keys(i, dt);
    if (this.on && this.on.k === 'drill') this.yard.keys(i);
    return false;
  }
  diffName() {
    return DIFFS[this.c.opt.diff].name.toLowerCase();
  }
}
