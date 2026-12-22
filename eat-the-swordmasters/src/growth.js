// What lasts between hunts: what you want, what comes home with you, and how you set out. Rules only, no DOM, so bots can live it.
// Everything is kept in led.grow. What you have done is read from deeds.js, and a few finer things are added to it here:
//   feat_*   something done in one fight (see Hunt.on)      most_*   the best of something in one fight or one hunt
//   bit_reed eaten, by kind      wonway_loud  won, by how you set out      trench  masters beaten there
import * as D from './deeds.js';
import { Exact } from './exact.js';
import { MASTERS, SEATS, MUTATIONS, DEEP, STRANGERS, LESSONS, TECHS, FLOORS, BLADES, ENEMIES, HUNTER } from './data.js';
import { WANTS, WAYS, NEWMUT, NEWDEEP, NEWSTRANGERS, PLACES, WEAR, FINDS, GHOST, NOBODY, HATCH } from './wants.js';
import { homes } from './shoretalk.js';
import { ARC, REC, GIVE, NAG, BECAUSE, OUT, LATELY, num, times } from './longtalk.js';
const DT = 1 / 60;
// new things join the ordinary tables, marked so that they stay out of the way until somebody has wanted them
const join = (T, L, k) => L.forEach((m) => T.some((q) => q.id === m.id) || T.push({ ...m, lock: `${k}:${m.id}` }));
join(MUTATIONS, NEWMUT, 'mut');
join(DEEP, NEWDEEP, 'mut');
join(STRANGERS, NEWSTRANGERS, 'stranger');
export const WANT = Object.fromEntries(WANTS.map((w) => [w.id, w]));
const FIND = Object.fromEntries(FINDS.map((f) => [f.id, f]));
const has = (T, k) => Object.hasOwn(T, k),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  nums = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => Number.isFinite(v))),
  strs = (L) => (Array.isArray(L) ? L.filter((s) => typeof s === 'string') : []);

// ------------------------------------------------------------------ the record
// n: hunts that have come home   want: [{id, at, x}]   met: {id: hunt}   open: {'way:loud': hunt}   news: not yet shown
export const blank = () => ({
  v: 1,
  n: 0,
  want: [],
  met: {},
  open: {},
  finds: [],
  way: 'plain',
  worn: null,
  turn: {},
  told: [],
  news: [],
  late: {},
  looked: 0,
  ate: null,
  by: null, // what sent you home last
  last: null, // the last hunt, for anybody who would like to bring it up
});
export function mend(g) {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return null;
  const b = blank(),
    o = { ...b, ...g };
  o.n = Number.isFinite(g.n) ? Math.max(0, g.n) : 0;
  for (const k of ['met', 'open', 'late', 'turn']) o[k] = nums(g[k]);
  o.want = (Array.isArray(g.want) ? g.want : []).filter((w) => w && has(WANT, w.id) && o.met[w.id] == null);
  o.want.forEach((w) => (w.at = Number.isFinite(w.at) ? w.at : o.n));
  o.want = o.want.filter(
    (w, i, L) =>
      (w.id !== 'blade' || has(BLADES, w.x)) &&
      (w.id !== 'grudge' || has(ENEMIES, w.x)) &&
      L.findIndex((q) => q.id === w.id) === i,
  );
  o.finds = [...new Set(strs(g.finds))].filter((k) => has(FIND, k));
  o.told = strs(g.told).slice(-8);
  o.news = (Array.isArray(g.news) ? g.news : []).filter((q) => q && has(WANT, q.id));
  o.way = has(WAYS, g.way) && (g.way === 'plain' || o.open['way:' + g.way] != null) ? g.way : 'plain';
  o.worn = Array.isArray(g.worn) ? strs(g.worn) : null;
  o.ate = has(TECHS, g.ate) ? g.ate : null;
  o.by = has(ENEMIES, g.by) ? g.by : null;
  o.last = g.last && typeof g.last === 'object' && Array.isArray(g.last.ate) ? g.last : null;
  return o;
}
// Everything a want might ask about, in one place. o: { run, sim, shore, ends }
export function context(g, led, o = {}) {
  const run = o.run || null,
    life = led.deeds || {},
    d = (run && run.deeds) || {},
    done = !run || run.over; // already folded into the lifetime record
  const all = (k) => (D.isMax(k) ? Math.max(D.get(life, k), D.get(d, k)) : D.get(life, k) + (done ? 0 : D.get(d, k)));
  const ends = o.ends || {},
    c = {
      g,
      led,
      run,
      sim: o.sim,
      d,
      life,
      all,
      ends,
      ended: Object.keys(ends).length > 0 || all('won') > 0,
      home: o.home || (o.shore ? homes(o.shore, led) : []),
    };
  const m = Object.values(led.m || {});
  c.fed = m.reduce((a, q) => a + (q.ate || 0), 0);
  c.kept = m.reduce((a, q) => a + (q.spared || 0), 0);
  // roughly how far along somebody is: 0 has hardly begun, 3 has been to the top, 4 lives there
  const w = Math.max(all('won'), Object.keys(ends).length),
    f = Math.max(all('floor'), m.length > 1 ? 2 : m.length, w ? 5 : 0);
  c.L = w >= 3 ? 4 : w ? 3 : f >= 4 ? 2 : f >= 2 ? 1 : 0;
  c.met = (id) => g.met[id] != null;
  c.open = (id) => g.open[id] != null;
  return c;
}
const say = (v, w) => (typeof v === 'function' ? v(w) : v);
export const textOf = (w) => say(WANT[w.id].t, w);
// how far along it is: [so far, how many it takes]
export function progress(c, w) {
  const W = WANT[w.id],
    k = say(W.key, w),
    v = W.val ? W.val(c, w) : W.per === 'ever' ? c.all(k) : D.get(c.d, k);
  return [Math.min(W.n, v), W.n];
}
const reached = (c, w) => {
  const [a, b] = progress(c, w);
  return a >= b;
};
// what an old record already proves
function proven(c, w) {
  const W = WANT[w.id];
  if (W.x) return false;
  if (W.val || W.per === 'ever') return reached(c, w);
  const k = say(W.key, w);
  return (W.n === 1 || D.isMax(k)) && c.all(k) >= W.n;
}
// the voice it comes in
export function voice(c, w) {
  const W = WANT[w.id];
  if (W.who !== 'self') {
    if (c.home.includes(W.who)) return say(W.ask, w)[0].replace(/^2:/, '');
    const m = c.led.m[W.who];
    if (m && m.ate) return GHOST[W.who];
  }
  return W.v ? say(W.v, w) : NOBODY;
}
export const asker = (c, w) => (WANT[w.id].who !== 'self' && c.home.includes(WANT[w.id].who) ? WANT[w.id].who : null);

// ------------------------------------------------------------------ choosing what to want
const seatOf = (k) => SEATS.findIndex((s) => s.includes(k));
const clash = (a, b) => (a.need || []).some((k) => (b.need || []).some((q) => q !== k && seatOf(q) === seatOf(k)));
export const KEEP = 3;
export function fill(g, c, rnd = Math.random, n = KEEP) {
  const added = [];
  while (g.want.length < n) {
    const on = g.want.map((w) => WANT[w.id]),
      left = WANTS.filter((W) => g.met[W.id] == null && !on.includes(W)).map((W) => ({ W, w: wish(W, c) }));
    if (!left.length) break;
    // four sieves, each looser than the last, so that there is always something
    const able = (q) => (!q.W.can || q.W.can(c)) && (!q.W.x || q.w.x),
      fresh = (q) => !reached(c, q.w),
      near = (q) => q.W.lv <= c.L + (c.L ? 1 : 0),
      free = (q) => !on.some((o) => clash(o, q.W)) && !(g.late[q.W.id] > g.n - 3);
    const L =
      [[able, fresh, near, free], [able, fresh, free], [able, fresh], [able], [(q) => !q.W.x || q.w.x]]
        .map((F) => left.filter((q) => F.every((f) => f(q))))
        .find((q) => q.length) || [];
    if (!L.length) break;
    const score = (q) =>
      -Math.abs(q.W.lv - c.L) * 1.1 +
      (q.W.lv > c.L ? -0.8 : 0) +
      (c.home.includes(q.W.who) ? 1.6 : 0) +
      ((c.led.m[q.W.who] || {}).ate ? 0.5 : 0) +
      (on.some((o) => o.who === q.W.who) ? -1.4 : 0) +
      (q.w.x || (q.W.per === 'ever' && progress(c, q.w)[0] > 0) ? 0.5 : 0) +
      rnd();
    L.forEach((q) => (q.s = score(q)));
    // the first is always within reach
    const best = L.sort((a, b) => b.s - a.s).find((q) => g.want.some((w) => WANT[w.id].lv <= c.L) || q.W.lv <= c.L) || L[0];
    g.want.push(best.w);
    added.push(best.w);
  }
  return added;
}
const wish = (W, c) => {
  const w = { id: W.id, at: c.g.n };
  if (W.x) w.x = W.x(c);
  if (W.id === 'grudge' && !c.g.by) w.y = 1;
  return w;
};
// not now: it goes to the back, and something else comes forward
export function letGo(g, c, id, rnd) {
  const i = g.want.findIndex((w) => w.id === id);
  if (i < 0) return null;
  const [w] = g.want.splice(i, 1);
  g.late[id] = g.n;
  const got = fill(g, c, rnd, g.want.length + 1);
  if (!got.length || got[0].id === id) g.want = [...g.want.filter((q) => q.id !== id), w];
  return got[0] || null;
}
export function opened(id) {
  const [k, x] = id.split(':');
  if (k === 'way') return { k, x, head: 'A new way to set out', name: WAYS[x].name, desc: WAYS[x].desc };
  if (k === 'mut') {
    const deep = NEWDEEP.find((m) => m.id === x),
      m = deep || NEWMUT.find((q) => q.id === x);
    return { k, x, head: deep ? 'Something deep can grow in you' : 'Something new can grow in you', name: m.name, desc: m.desc };
  }
  if (k === 'stranger') {
    const s = NEWSTRANGERS.find((q) => q.id === x);
    return { k, x, head: 'Somebody new is sitting on the stair', name: s.name, desc: s.text[0] };
  }
  if (k === 'wear') return { k, x, head: 'Something to wear', name: WEAR[x].name, desc: WEAR[x].desc };
  return { k, x, head: 'Something new on the shore', name: PLACES[x].name, desc: PLACES[x].desc };
}
function meet(g, w, odd) {
  g.met[w.id] = g.n;
  g.want = g.want.filter((q) => q.id !== w.id);
  const W = WANT[w.id];
  g.open[W.open] = g.n;
  g.news.push({ id: w.id, ...(w.x ? { x: w.x } : {}), ...(w.y ? { y: 1 } : {}), ...(odd ? { odd: 1 } : {}) });
  return { w, W, odd, text: textOf(w), open: opened(W.open) };
}
// Look at what has been done and say what it met. Call it whenever something might have been
export function check(g, c, rnd) {
  const out = [];
  for (const w of g.want.slice()) if (reached(c, w)) out.push(meet(g, w));
  if (out.length) {
    if (c.run) c.run.fed = (c.run.fed || 0) + out.length;
    fill(g, c, rnd, KEEP - 1);
  }
  return out;
}
// A hunt that met nothing you were after may still have done something you did not know you wanted
function surprise(g, c) {
  const W = WANTS.filter(
    (q) => g.met[q.id] == null && !q.x && q.lv <= c.L + 1 && (!q.can || q.can(c)) && reached(c, { id: q.id }),
  );
  W.sort((a, b) => a.lv - b.lv);
  return W.length ? [meet(g, { id: W[0].id }, 1)] : [];
}
// Nobody wants the same thing for ever. What has got nowhere for five hunts goes to the back for a while
function tire(g, c) {
  const old = g.want.filter((w) => g.n - w.at >= 5 && !(WANT[w.id].per === 'ever' && progress(c, w)[0]));
  const w = old.sort((a, b) => a.at - b.at)[0];
  if (!w || WANTS.filter((W) => g.met[W.id] == null).length <= KEEP + 1) return;
  g.want = g.want.filter((q) => q !== w);
  g.late[w.id] = g.n;
}
// The first time this record is opened. Somebody who has played for weeks has already met some of it
export function begin(led, o = {}, rnd) {
  const g = blank(),
    c0 = context(g, led, o),
    S = o.shore || {};
  g.n = Math.max(D.get(led.deeds, 'hunt'), S.hunts || 0, D.get(led.deeds, 'won'), Object.keys(o.ends || {}).length);
  for (const W of WANTS) {
    const w = { id: W.id };
    if (!W.x && proven(c0, w)) meet(g, w);
  }
  g.news.forEach((q) => (q.old = 1));
  fill(g, context(g, led, o), rnd);
  return g;
}

// ------------------------------------------------------------------ setting out
const own = (g, k) => g.open['way:' + k] != null;
export const waysOf = (g) => Object.keys(WAYS).filter((k) => k === 'plain' || own(g, k));
export const lastMeal = (g, led) =>
  g.ate && has(TECHS, g.ate) ? g.ate : Object.keys(led.m).find((k) => k !== 'first' && has(TECHS, k) && led.m[k].ate) || 'cut';
export const walker = (S, led) => {
  const L = homes(S, led).filter((k) => has(LESSONS, k));
  return L.includes(S.walk) ? S.walk : L[0] || null;
};
// Mark a new hunt with what the want and the way ask of it. Call once, before anything else reads the run
export function ready(run, g, led, S = null) {
  run.way = g.way;
  run.open = Object.keys(g.open);
  run.seek = [];
  const held = new Set();
  for (const w of g.want) {
    const W = WANT[w.id];
    if (W.seek) run.seek.push(W.seek);
    (W.need || []).forEach((k) => {
      const i = seatOf(k);
      if (i >= 0 && run.seats && !held.has(i)) run.seats[i] = k;
      held.add(i); // two wants cannot have one chair: whoever asked first
    });
  }
  if (run.way === 'meal') run.meal = lastMeal(g, led);
  if (run.way === 'walked') {
    run.walk = S && walker(S, led);
    if (!run.walk) run.way = 'plain';
  }
  if (run.rush && run.way === 'window') run.way = 'plain';
  return run;
}
const PLANT = ['tongue'],
  LOOSE = ['twodash', 'slick', 'husk'];
// the first moment of a hunt: what you set out with
export function outfit(sim, run, rnd = Math.random) {
  const p = sim.p;
  if (run.way === 'meal') {
    const k = run.meal || 'cut';
    if (!p.techs.includes(k)) p.techs.push(k);
    p.tech = k;
    p.meter = 3;
    p.max = p.hp = 70;
  }
  if (run.way === 'walked') {
    p.lesson[run.walk] = 1;
    if (run.walk === 'abbot') ((p.max += 40), (p.hp += 40));
    p.meterMax = 1;
    p.meter = Math.min(1, p.meter);
  }
  if (run.way === 'planted') {
    PLANT.forEach((k) => (p.mut[k] = 1));
    p.max = p.hp = 80;
  }
  if (run.way === 'loose') LOOSE.forEach((k) => (p.mut[k] = 1));
  if (run.way === 'window' && !run.floor) {
    run.floor = 1;
    const L = pool(run, p, MUTATIONS);
    for (let i = 0; i < 2 && L.length; i++) {
      const m = L.splice((rnd() * L.length) | 0, 1)[0];
      p.mut[m.id] = 1;
      if (m.id === 'stomach') ((p.max += 30), (p.hp += 30));
    }
  }
}
const NOT = {
  planted: ['slick', 'wake', 'twodash', 'slip', 'husk', 'rude'],
  loose: ['eye', 'reverb', 'splinter', 'streak', 'tongue', 'memory'],
};
// what may be offered: not what you have, not what is still shut, and nothing you could never use
export const pool = (run, p, T) =>
  T.filter(
    (m) =>
      !p.mut[m.id] &&
      (!m.wide || !!(run && run.wide && run.wide.on.grow)) &&
      (!m.lock || ((run && run.open) || []).includes(m.lock)) &&
      !((run && NOT[run.way]) || []).includes(m.id),
  );
export const waves = (run, W) =>
  run.way === 'loud' && !run.rush && W.length > 1 && !W.some((w) => w[0][0] === '@')
    ? [...W, [...W[1], ...W[0]].filter((k) => !k.includes(':')).slice(0, 5)].filter((w) => w.length)
    : W;
export const twice = (run) => run.way === 'loud' && !run.rush;
export const rest = (run) => (twice(run) ? 0 : run && run.wide && run.wide.n > 4 ? 0.14 : 0.2); // how much a cleared room gives back
export function gate(run, i) {
  if (run.way === 'planted' && i.dash) {
    i.dash = false;
    return 'dash';
  }
  if (run.way === 'loose' && (i.guard || i.guardP)) {
    const w = i.guardP;
    i.guard = i.guardP = false;
    return w && 'parry';
  }
  return null;
}

// ------------------------------------------------------------------ one hunt, watched
// make one for every Sim, feed it every event, and call tick() after every step
export class Hunt {
  constructor(run, sim) {
    this.run = run;
    this.sim = sim;
    this.over = true;
    this.later = [];
    this.F = this.fight();
    if (run.way === 'shrimp') this.shrimp();
  }
  fight() {
    const s = this.sim;
    return { t0: s.t, hurt: 0, par: 0, dash: 0, tech: 0, slip: 0, ward: 0, arts: {}, bites: [], back: {}, last: null };
  }
  // it stands in front of you, once a room, and it gets to the plate before you do
  shrimp() {
    const s = this.sim,
      dmg = s.damage,
      bite = s.bite,
      H = this;
    s.damage = function (d, a, blocked) {
      if (H.F.friend || blocked || s.state !== 'fight') return dmg.call(this, d, a, blocked);
      H.F.friend = 1;
      s.p.inv = 0.9;
      s.p.vx = -Exact.sin(a) * 3;
      s.p.vz = -Exact.cos(a) * 3;
      s.emit('friend', { a, x: s.p.x, z: s.p.z });
    };
    s.bite = function (e) {
      const h = s.heal;
      s.heal = () => {};
      bite.call(this, e);
      s.heal = h;
    };
  }
  feat(k, n = 1) {
    D.add(this.run.deeds, k, n);
  }
  on(v) {
    const { run, sim } = this,
      d = run.deeds,
      p = sim.p,
      e = v.e;
    let F = this.F;
    if (v.k === 'spawn' && this.over) {
      this.over = false;
      F = this.F = this.fight();
    }
    // they heard you, and have had time to stretch
    if (v.k === 'spawn' && run.way === 'loud' && !run.rush && e.master && !e.guest) e.hp = e.max *= 1.25;
    switch (v.k) {
      case 'hurt':
      case 'block':
        F.hurt += v.d || 0;
        if (v.k === 'hurt' && p.mut.receipt) F.owed = Math.min(70, (F.owed || 0) + 2 * v.d);
        if (p.mut.panic && !F.panic && p.hp > 0 && p.hp < p.max * 0.3) {
          F.panic = 1;
          p.meter = Math.min(sim.meterCap, p.meter + 2);
          this.shove(5, 16, 40);
          sim.emit('roar', { x: p.x, z: p.z });
        }
        break;
      case 'parry':
        F.par++;
        for (const s of sim.shots) if (s.own && s.v === 17 && s.home) F.back[s.home.id] = 1;
        break;
      case 'dash':
        F.dash++;
        break;
      case 'slip':
        this.feat('most_slip', ++F.slip);
        if (p.mut.rude) {
          const q = sim.threat();
          if (q && sim.alive(q) && q.st !== 'broken') {
            q.post += q.postMax * (q.master ? 0.22 : 0.5);
            q.postT = 1.6;
            if (q.post >= q.postMax) sim.brk(q);
          }
        }
        break;
      case 'tech':
        F.tech++;
        F.arts[v.id] = 1;
        this.feat('most_arts', Object.keys(F.arts).length);
        break;
      case 'ward':
        if (e.k === 'toad') F.ward++;
        break;
      case 'hit': {
        e.lastHow = v.how;
        if (e.master && !e.guest) F.last = v.how;
        if (e.k === 'moth' && e.st === 'bow') F.rude = 1;
        const cut = v.how === 'cut' || v.how === 'heavy';
        if (cut && F.owed && sim.alive(e)) {
          const n = F.owed;
          F.owed = 0;
          sim.hurt(e, n, n * 0.4, v.a, 'self');
          sim.emit('paid', { e, n: Math.round(n) });
        }
        if (v.how === 'heavy' && p.mut.aftertaste && !v.again)
          this.later.push({ t: 0.32, f: () => this.aftertaste(e, v.dmg * 0.45, v.a) });
        break;
      }
      case 'burst':
        F.burst = sim.gt;
        break;
      case 'kill':
        if (F.burst != null && sim.gt - F.burst < 0.1 && e.k !== 'huff') this.feat('feat_huff');
        if (e.k === 'jelly' && e.lastHow === 'shot' && F.back[e.id]) this.feat('feat_back');
        if (p.mut.share && e.lastHow && !['cut', 'heavy', 'ink'].includes(e.lastHow)) sim.gain(0.5);
        break;
      case 'bite':
        this.feat('bit_' + e.k);
        F.bites = [...F.bites.filter((t) => sim.gt - t < 6), sim.gt];
        this.feat('most_breath', F.bites.length);
        if (e.hunter) F.bit = 1;
        if (F.low) this.feat('feat_hungry');
        if (p.mut.crowd) this.shove(4.2, 12, 26, e);
        if (run.way === 'starving') sim.heal(e.master ? 16 : 24);
        break;
      case 'eat':
        F.low = p.hp < p.max / 3; // before it does you any good
        break;
      case 'break':
        if (e.hunter) F.broke = 1;
        this.feat('most_break', (F.breaks = (F.breaks || 0) + 1));
        break;
      case 'left':
        if (e.hunter && F.broke && !F.bit) this.feat('feat_mercy');
        break;
      case 'tongue':
        if (e.k === 'toad') this.feat('feat_tongue');
        break;
      case 'told':
        this.feat('feat_told');
        break;
      case 'gift':
        this.feat('feat_owed');
        break;
      case 'cue':
        if (v.c === 'walkon') this.feat('feat_walkon');
        break;
      case 'bow':
        F.bow = 1;
        break;
      case 'strike':
        if (!v.e) break;
        this.by = { k: v.e.hunter ? 'pell' : v.e.k, t: sim.gt };
        break;
      case 'clear':
        this.over = true;
        if (!F.hurt) {
          this.feat('feat_dry');
          if (p.mut.exhale) {
            sim.heal(20);
            sim.gain(1);
          }
        }
        if (!F.dash) this.feat('feat_rooted');
        if (run.fell) this.feat('feat_again');
        break;
      case 'kneel':
        this.over = true;
        this.kneel(e, F);
        break;
      case 'dead':
        this.over = true;
        run.by = this.by ? this.by.k : null;
        break;
    }
    if (run.student === 'taught' && !d.feat_taught) this.feat('feat_taught');
    if ((run.met || []).length) this.feat('most_met', run.met.length);
  }
  kneel(e, F) {
    const { run, sim } = this,
      p = sim.p,
      said = (run.terms || {})[e.k];
    if (!F.hurt) this.feat('feat_clean');
    if (run.fell) this.feat('feat_again');
    if (!F.tech) this.feat('feat_plain');
    if (!F.par) this.feat('feat_hands');
    if (F.last === 'tech') this.feat('feat_last');
    if (p.hp < p.max * 0.2) this.feat('feat_thin');
    if (sim.t - F.t0 < 30) this.feat('feat_quick');
    if (e.k === 'toad' && !F.ward) this.feat('feat_patient');
    if (e.k === 'moth' && F.bow && !F.rude) this.feat('feat_bow');
    if (e.k === 'cook' && said === 'yes') this.feat('feat_supped');
    if ((e.k === 'lamp' || e.k === 'moth') && said === 'yes') this.feat(e.k === 'lamp' ? 'feat_dark' : 'feat_undusted');
    if (run.floor > 0 && run.way !== 'window' && !run.eaten.length && !D.get(run.deeds, 'eat')) this.feat('feat_fast');
    if (run.way && run.way !== 'plain') this.feat('feat_other');
    if (run.diff === 'abyss') this.feat('trench');
    if (run.egg) {
      run.egg = 0;
      p.max += HATCH;
      p.hp = Math.min(p.max, p.hp + HATCH);
      sim.emit('hatch', {});
    }
  }
  shove(r, dmg, post, not = null) {
    const s = this.sim,
      p = s.p;
    for (const q of s.enemies.slice())
      if (q !== not && s.alive(q) && Exact.hypot(q.x - p.x, q.z - p.z) < r + q.r) {
        if (!q.master && q.st !== 'broken') Object.assign(q, { st: 'stag', stagT: 0.9, t: 0, atk: null, y: 0 });
        s.hurt(q, dmg, post, Exact.atan2(q.x - p.x, q.z - p.z), 'tech');
      }
  }
  aftertaste(e, n, a) {
    const s = this.sim;
    if (!s.alive(e)) return;
    s.emit('selfcut', { x: e.x + Exact.sin(a) * (e.r + 1.1), z: e.z + Exact.cos(a) * (e.r + 1.1), a: a + Math.PI });
    s.hurt(e, n, n * 0.4, a + Math.PI, 'self');
  }
  tick() {
    const s = this.sim,
      p = s.p;
    if (this.later.length) {
      this.later.forEach((q) => (q.t -= DT) <= 0 && q.f());
      this.later = this.later.filter((q) => q.t > 0);
    }
    if (this.run.way === 'starving' && s.state === 'fight' && p.st !== 'dead' && s.stop <= 0)
      if (s.enemies.some((e) => s.alive(e)) && p.hp > p.max * 0.15) p.hp -= 1.6 * DT;
  }
}
// call when a master has been eaten or spared
export function chose(g, k, eat) {
  if (eat && k !== 'first') g.ate = k;
}
// call once when a hunt is over for good, before its deeds are folded into the lifetime record. how: 'won' | 'rush' | 'left'
export function finished(run, how) {
  if (how === 'won') {
    D.add(run.deeds, 'wonway_' + (run.way || 'plain'));
    if (run.spared.length >= 5) D.add(run.deeds, 'feat_spared');
  }
}

// ------------------------------------------------------------------ coming home
// The things worth saying about a hunt. s: how much it is worth saying, 0 for not at all. t: said to the creature, by nobody
const nm = (k) =>
  k === 'pell' ? HUNTER.name : MASTERS[k] ? MASTERS[k].name : ((ENEMIES[k] || {}).name || 'something').toLowerCase();
const an = (k) => (MASTERS[k] || k === 'pell' ? nm(k) : (/^[aeiou]/.test(nm(k)) ? 'an ' : 'a ') + cap1(nm(k)));
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
const cleanOf = (c) => Object.keys(MASTERS).filter((k) => c.d['clean_' + k]);
const WELL = [
  ['untouched', (c) => (cleanOf(c).length ? 9 : 0), (c) => `${nm(cleanOf(c)[0])} never touched you. It will be all they talk about.`],
  ['spares', (c) => (c.run.over === 'won' && c.run.spared.length > 4 ? 10 : 0), () => 'You went all the way up and nobody is missing.'],
  ['mercy', (c) => c.d.feat_mercy && 8, () => 'You had Pell off its feet, and you waited until it got up.'],
  ['streak', (c) => (c.d.streak >= 6 ? 4 + c.d.streak / 4 : 0), (c) => `You knocked ${num(c.d.streak)} away in a row. Somewhere around the ${c.d.streak > 9 ? 'eighth' : 'fourth'} you stopped counting.`],
  ['streak3', (c) => (c.d.streak >= 3 && c.d.streak < 6 ? 2.6 : 0), (c) => `${cap1(num(c.d.streak))} parries, one after another. The last one was not luck.`],
  ['breath', (c) => (c.d.most_breath >= 3 ? 7 : 0), (c) => `You ate ${num(c.d.most_breath)} things without breathing out.`],
  ['thin', (c) => c.d.feat_thin && 7.5, () => 'You won one of those with almost nothing left. Your knees went afterwards. You do not have knees.'],
  ['quick', (c) => c.d.feat_quick && 6, () => 'One of them was over before you had put the other foot down. Any of the other feet.'],
  ['huff', (c) => c.d.feat_huff && 5, () => 'You popped a Huff at exactly the right people.'],
  ['back', (c) => c.d.feat_back && 5, () => 'You handed a Lampling its own light, quite hard.'],
  ['tongue', (c) => c.d.feat_tongue && 5.5, () => 'You cut the judge’s tongue. He was more interested than hurt.'],
  ['patient', (c) => c.d.feat_patient && 6, () => 'You let Old Verdict finish a thought. You may be the first.'],
  ['bow', (c) => c.d.feat_bow && 6.5, () => 'You let her bow, all the way down and all the way up.'],
  ['walkon', (c) => c.d.feat_walkon && 5, () => 'A small wooden man came in through a door and stood on somebody for you.'],
  ['dark', (c) => (c.d.feat_dark || c.d.feat_undusted) && 5, () => 'You fought one of them plain, because they asked.'],
  ['dry', (c) => (c.d.feat_dry >= 2 ? 3 + Math.min(4, c.d.feat_dry) : 0), (c) => `In ${num(c.d.feat_dry)} of those rooms nothing laid a hand on you.`],
  ['dry1', (c) => (c.d.feat_dry === 1 ? 3 : 0), () => 'There was one room where nothing touched you at all. You remember which.'],
  ['elite', (c) => (c.d.kill_elite >= 2 ? 5 : 0), (c) => `You followed the silence ${times(c.d.kill_elite)}, and it was right to be quiet.`],
  ['elite1', (c) => (c.d.kill_elite === 1 ? 3.2 : 0), () => 'You followed the silence, and came out of the other end of it.'],
  ['rooted', (c) => c.d.feat_rooted && 2.8, () => 'You walked the whole of one room. You did not jump once.'],
  ['slip', (c) => (c.d.slip >= 6 ? 3 + c.d.slip / 12 : 0), (c) => `${cap1(num(c.d.slip))} times something was going to hit you, and you were on the other side of it.`],
  ['taught', (c) => c.d.feat_taught && 6, () => 'You stopped, and showed something small how to hold a sword.'],
  ['arts', (c) => (c.d.most_arts >= 3 ? 4.5 : 0), (c) => `You used ${num(c.d.most_arts)} different people in the one fight.`],
  ['eat', (c) => (c.d.eat >= 8 ? 3.4 + c.d.eat / 16 : 0), (c) => `You ate ${num(c.d.eat)} things. You could stop there. You have thought about it.`],
  ['eat1', (c) => (c.d.eat > 0 && c.d.eat < 8 ? 1.6 : 0), (c) => (c.d.eat === 1 ? 'You broke one of them, and ate it standing up.' : `You ate ${num(c.d.eat)} of them, standing up.`)],
  ['break', (c) => (c.d.break >= 5 ? 2.2 : 0), (c) => `${cap1(num(c.d.break))} of them lost their feet in front of you.`],
  ['parry', (c) => (c.d.parry >= 1 ? 1.4 : 0), (c) => (c.d.parry === 1 ? 'You parried once. It made that noise.' : `You parried ${times(c.d.parry)}. It makes a good noise.`)],
  ['up', (c) => (c.d.died >= 3 ? 4.2 : 0), (c) => `You fell ${times(c.d.died)}, and you got up ${times(c.d.died)}. It is the second number that counts.`],
  ['kill', (c) => (c.d.kill >= 1 ? 1 : 0), (c) => `${cap1(num(c.d.kill))} ${c.d.kill === 1 ? 'thing' : 'things'} went down in front of you, and you kept your scarf on.`],
  ['wet', () => 0.1, () => 'You went and looked. It is a start. It is how everybody starts.'],
]; // prettier-ignore
const mid = (k) => MASTERS[k].name.replace(/^The /, 'the ');
const list = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '');
const BYE = {
  skit: 'A Reedling had the last word. It has gone to tell its friends.',
  spear: 'A Stilt got you from a long way off, and said sorry.',
  jelly: 'You were looking at somebody else, and then there was a light.',
  shell: 'A Barnacle fell on you. It was not even in a hurry.',
  eel: 'Something went past very fast, and it turned out to have been through you.',
  bell: 'A Toller rang, and you were standing in the ring.',
  clam: 'The ground had a Snapper in it.',
  urchin: 'A Burr went through you. You are still finding bits.',
  nurse: 'A Midwife got you. She was very nice about it.',
  huff: 'A Huff went off. You had thought it was somebody else’s Huff.',
  angler: 'You were caught, and landed, and weighed.',
  pell: 'Pell won. It did not know what to do then. It put your scarf straight.',
};
// Everything the arrival says. Pure: give it the same hunt and it says the same thing. Changes nothing but what has been told
export function tell(g, c, o = {}) {
  const r = c.run,
    f = FLOORS[Math.min(FLOORS.length - 1, r.floor || 0)],
    fell = !r.over && r.fell > 0,
    out = {};
  out.title =
    r.over === 'won'
      ? 'All the way up, and back'
      : r.over === 'rush'
        ? 'Five courses, and a lie down'
        : fell
          ? `${f.name} sent you home`
          : `Home from ${f.name.replace(/^The /, 'the ')}`;
  const L = [];
  const E = (r.eaten || []).map((k) => ({ k, how: 'ate' })),
    P = (r.spared || []).map((k) => ({ k, how: 'spared' }));
  out.who = [...(r.seats || []), ...Object.keys(MASTERS)]
    .filter((k, i, A) => A.indexOf(k) === i)
    .flatMap((k) => [...E, ...P].filter((q) => q.k === k));
  if (E.length && P.length)
    L.push(`You ate ${list(E.map((q) => mid(q.k)))}. You left ${list(P.map((q) => mid(q.k)))} breathing.`);
  else if (E.length > 3 && r.over === 'won') L.push('You ate every one you could reach.');
  else if (E.length) L.push(`You ate ${list(E.map((q) => mid(q.k)))}.`);
  else if (P.length > 4) L.push('You ate nobody. Not one of them.');
  else if (P.length) L.push(`You left ${list(P.map((q) => mid(q.k)))} breathing, and went on hungry.`);
  else if (fell && has(BYE, r.by)) L.push(BYE[r.by]);
  else if (fell && has(MASTERS, r.by)) L.push(`${MASTERS[r.by].name} put you out like the washing. You saw every bit of how.`);
  else L.push('You did not get as far as anybody with a name.');
  out.what = L;
  // one or two things done well, and not the same two as last time
  const W = WELL.map(([id, s, t]) => ({ id, s: (+s(c) || 0) * (g.told.includes(id) ? 0.45 : 1), t }))
    .filter((q) => q.s > 0)
    .sort((a, b) => b.s - a.s);
  const top = W.filter((q, i) => i < 1 || (i < 2 && q.s >= 2));
  out.well = top.map((q) => q.t(c));
  out.ids = top.map((q) => q.id);
  const prev = o.life || {};
  const best = [
    ['floor', (n) => n > 1 && n < 6 && `That is as far up as you have ever been.`],
    ['streak', (n) => n >= 5 && `That is your longest: ${num(n)}.`],
  ].find(([k, t]) => D.get(c.d, k) > D.get(prev, k) && t(D.get(c.d, k)));
  out.best = best ? best[1](D.get(c.d, best[0])) : null;
  return out;
}
// The sea brings one thing for every hunt. Lower floors first, then whatever is left
export function findFor(g, run, rnd = Math.random) {
  const left = FINDS.filter((f) => !g.finds.includes(f.id)),
    f = run.floor || 0,
    ok = left.filter((q) => q.f == null || q.f <= f),
    near = ok.filter((q) => q.f === f),
    L = near.length && rnd() < 0.7 ? near : ok.length ? ok : left;
  return L.length ? L[(rnd() * L.length) | 0] : null;
}
// Was there enough of a hunt to come home from?
export const worth = (run) => !!run && !!run.deeds && D.get(run.deeds, 'kill') + D.get(run.deeds, 'died') > 0;
// Call when a hunt comes down to the water, finished or not. o: { shore, ends, life (the record before this hunt), left, rnd }
// Returns what the arrival should show. The same hunt can come home more than once, but the sea only pays once
export function arrive(g, led, run, o = {}) {
  const first = !run.home;
  if (first) {
    run.home = 1;
    g.n++;
    if (g.n < 1) g.n = 1;
  }
  if (!run.over && o.left && !D.get(run.deeds, 'died') && (run.eaten.length || run.spared.length))
    D.add(run.deeds, 'feat_supper');
  if (has(ENEMIES, run.by)) g.by = run.by;
  g.last = { ate: run.eaten.slice(), spared: run.spared.slice(), by: !run.over && run.fell ? run.by : null, floor: run.floor || 0, how: run.over || 'left', way: run.way || 'plain', falls: D.get(run.deeds, 'died'), eat: D.get(run.deeds, 'eat'), streak: D.get(run.deeds, 'streak'), dry: D.get(run.deeds, 'feat_dry') }; // prettier-ignore
  const c = context(g, led, { ...o, run });
  // o.shy: they do not know about wanting yet, so nothing is met behind their back (unfold.js)
  const now = o.shy ? [] : check(g, c, o.rnd);
  if (first && !run.fed && !o.shy) now.push(...surprise(g, c));
  tire(g, c);
  const t = tell(g, c, o);
  g.told = [...g.told.filter((k) => !t.ids.includes(k)), ...t.ids].slice(-8);
  t.find = first && o.sea !== false ? findFor(g, run, o.rnd) : null;
  if (t.find) g.finds.push(t.find.id);
  t.met = g.news.map((q) => ({ id: q.id, text: textOf(q), odd: q.odd, old: q.old, open: opened(WANT[q.id].open) }));
  g.news = [];
  fill(g, c, o.rnd);
  t.want = g.want.map((w) => ({
    id: w.id,
    text: textOf(w),
    n: progress(c, w),
    per: WANT[w.id].per,
    voice: voice(c, w),
    fresh: w.at >= g.n && first,
  }));
  // the nearest one first: it is the one they will go back up for
  t.want.sort((a, b) => b.n[0] / b.n[1] - a.n[0] / a.n[1]);
  t.now = now;
  return t;
}

// ------------------------------------------------------------------ having something to say
// What shoretalk.js asks when it has got to the end of itself. S is the shore's memory, k is who you are talking to
export function voices(g, c0) {
  const ex = (S, k) => {
    const M = S.said[k] || (S.said[k] = { s: [], on: {}, day: 0, rday: 0, small: 0 });
    return M.x || (M.x = {});
  };
  const all = (c) => {
    if (c.grown) return c;
    c.grown = 1;
    Object.assign(c, {
      all: c0.all,
      g,
      fed: c0.fed,
      kept: c0.kept,
      met: c0.met,
      open: c0.open,
      gave: (id) => c.S.mem['gave_' + id] != null,
    });
    return c;
  };
  // the things that will not keep: thank you, what is that, would you, have you, I noticed
  const soon = (c, k) => {
    all(c);
    const S = c.S,
      X = ex(S, k),
      day = S.day,
      fresh = (id) => X[id] == null;
    if (X.day === day) return null;
    for (const W of WANTS) if (W.who === k && W.after && g.met[W.id] != null && fresh('a_' + W.id)) return ['a_' + W.id, W.after];
    const f = FINDS.find((q) => {
      if (q.to !== k || !GIVE[q.id] || !g.finds.includes(q.id) || S.mem['gave_' + q.id] != null) return false;
      const no = S.mem['kept_' + q.id];
      return no == null || (day - no >= 4 && (X['g_' + q.id] || 0) < 2);
    });
    if (f) return ['g_' + f.id, GIVE[f.id], (X['g_' + f.id] || 0) + 1];
    for (const w of g.want) {
      const W = WANT[w.id];
      if (W.who === k && W.ask && fresh('q_' + W.id)) return ['q_' + W.id, say(W.ask, w)];
    }
    for (const w of g.want)
      if (
        WANT[w.id].who === k &&
        X['q_' + w.id] != null &&
        day - X['q_' + w.id] >= 4 &&
        fresh('n_' + w.id) &&
        NAG[k] &&
        fresh('nag' + Math.floor(day / 9))
      )
        return ['n_' + w.id, NAG[k], day, 'nag' + Math.floor(day / 9)];
    if (day - (X.rec || -9) >= 3)
      for (const r of REC[k] || []) if (fresh('r_' + r.id) && r.if(c)) return ['r_' + r.id, r.say(c), day, 'rec'];
    // how you set out, once each. Then the last hunt, now and then, from one person a day
    const l = g.last;
    if (!l || S.lately === day) return null;
    if ((OUT[l.way] || {})[k] && fresh('w_' + l.way)) return ['w_' + l.way, OUT[l.way][k], day, 'lately'];
    if (c.done(k) && day - (X.latelyDay ?? -9) >= 3)
      for (const r of LATELY[k] || [])
        if (day - (X['l_' + r.id] ?? -99) >= 12 && r.if(l, c)) return ['l_' + r.id, r.say(l, c), day, 'lately'];
    return null;
  };
  // and the things that will: one a day between everybody, or two in a full house, so that there is always some tomorrow
  const later = (c, k) => {
    all(c);
    const S = c.S,
      X = ex(S, k),
      A = ARC[k] || [],
      i = X.arc || 0,
      q = S.arc || {};
    if (i >= A.length || X.arcDay === S.day || (q.day === S.day && q.n >= (c.n > 6 ? 2 : 1))) return null;
    // whoever has said least goes first, if they are here and have got that far
    if (c.home.some((o) => o !== k && (ex(S, o).arc || 0) < i && (ARC[o] || []).length > i && c.done(o))) return null;
    return ['arc' + i, A[i]];
  };
  return {
    moments: BECAUSE,
    ready: all,
    waiting: (c, k) => !!soon(c, k),
    more: (c, k) => !!later(c, k),
    soon(c, k) {
      const r = soon(c, k);
      if (!r) return null;
      const X = ex(c.S, k);
      X[r[0]] = r[2] ?? c.S.day;
      if (r[3] === 'lately') ((c.S.lately = c.S.day), (X.latelyDay = c.S.day));
      else if (r[3]) X[r[3]] = c.S.day;
      X.day = c.S.day;
      return { kind: 'soon', id: r[0], lines: r[1] };
    },
    later(c, k) {
      const r = later(c, k);
      if (!r) return null;
      const X = ex(c.S, k),
        q = c.S.arc && c.S.arc.day === c.S.day ? c.S.arc : { day: c.S.day, n: 0 };
      X.arc = (X.arc || 0) + 1;
      X.arcDay = c.S.day;
      c.S.arc = { day: q.day, n: q.n + 1 };
      return { kind: 'arc', id: r[0], lines: r[1] };
    },
  };
}
// what is still on the plank: everything found, less what you gave away
export const plank = (g, S) => g.finds.filter((id) => !S.mem || S.mem['gave_' + id] == null).map((id) => FIND[id]);

// ------------------------------------------------------------------ what you wear at home
// Parts of people you have eaten, and other things that have stuck to you. null: whoever you ate last
export const parts = (g, led) => [
  ...Object.keys(MASTERS).filter((k) => k !== 'first' && (led.m[k] || {}).ate),
  ...Object.keys(WEAR).filter((k) => g.open['wear:' + k] != null),
];
export function wearing(g, led, eaten) {
  const P = parts(g, led);
  return g.worn
    ? g.worn.filter((k) => P.includes(k))
    : (eaten || P.filter((k) => !WEAR[k])).filter((k) => P.includes(k) || (eaten && eaten.includes(k)));
}
export const partName = (k) => (WEAR[k] ? WEAR[k].name : PART[k] || MASTERS[k].name);
export const PART = {
  reed: 'Her feathers',
  toad: 'His eyes',
  abbot: 'His shell',
  cook: 'Her lid',
  thread: 'The other one’s sword',
  puppet: 'The strings',
  lamp: 'The light',
  moth: 'Her wings',
};
