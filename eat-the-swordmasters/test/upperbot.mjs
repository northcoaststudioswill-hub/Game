// Bots above the chair. bot.mjs knows how to fight; this adds what it has to know up here: stand behind something, keep up with the
// floor, do not cut a drawing, and go round the back of a Nodder. climb() is a whole second half, starting from a real first half.
import { bot, SKILL, run as hunt } from './bot.mjs';
import * as U from '../src/upper.js';
import * as Up from '../src/uppersim.js';
import * as Fg from '../src/forge.js';
import { claim, resolve, ease } from '../src/run.js';
import { off } from '../src/roadsim.js';
import { landing } from '../src/tides.js';
import { tally, add } from '../src/deeds.js';
import { heed } from '../src/upperwants.js';
import { Hunt } from '../src/growth.js';
import { Tape, advance } from '../src/replay.js';
import { Sim } from '../src/sim.js';
export const CNT = {};
export function upbot(sim, S, R) {
  const b = bot(sim, S, R);
  let hide = null,
    side = 1;
  return () => {
    const p = sim.p,
      i = b(),
      go = (x, z, k = 1) => {
        const d = Math.hypot(x - p.x, z - p.z) || 1;
        i.mx = ((x - p.x) / d) * k;
        i.mz = ((z - p.z) / d) * k;
      };
    if (!sim.up || p.st === 'dead') return i;
    const busy = i.dash || i.guardP;
    // the whole room is about to be wet
    const w = sim.enemies.find((e) => e.atk && e.atk.s.uSpray && (e.st === 'pre' || e.st === 'glint'));
    if (w) {
      const k = w.id + ':' + w.atk.i + ':' + (w.atk.ukey || (w.atk.ukey = R()));
      if (!hide || hide.k !== k) hide = { k, no: R() < S.miss * 0.6, t: sim.gt };
      if (!hide.no && sim.gt - hide.t > S.react && !busy) {
        const L = sim.up.stems.filter(Up.stands).map((q) => {
          const d = Math.hypot(q.x - w.x, q.z - w.z) || 1,
            x = q.x + ((q.x - w.x) / d) * 1.05,
            z = q.z + ((q.z - w.z) / d) * 1.05;
          return [Math.hypot(x - p.x, z - p.z) + (off(sim.A, x, z) > 0 ? 9 : 0), x, z];
        });
        L.sort((a, c) => a[0] - c[0]);
        if (L.length) {
          i.atk = i.tech = i.atkH = false;
          if (L[0][0] > 0.25) go(L[0][1], L[0][2]);
          else i.mx = i.mz = 0;
          if (L[0][0] > 2.2 && p.dash > 0 && w.st === 'pre') i.dash = 1;
        }
      } else if (hide.no) void 0;
      return i;
    }
    // the floor is going
    const A = sim.A;
    if (A.lo != null && A.going && !busy) {
      const m = A.going > 0 ? A.lo + 2.4 : A.hi - 2.4;
      if ((A.going > 0 ? p.x < m : p.x > m) && R() > S.miss * 0.5) {
        i.mx = A.going;
        i.mz = 0;
        return i;
      }
    }
    const T = sim.target();
    if (T && !busy && T.d.face && T.st !== 'broken' && Math.hypot(T.x - p.x, T.z - p.z) < 5 && R() > S.miss) {
      const a = Math.atan2(p.x - T.x, p.z - T.z),
        f = Math.atan2(Math.sin(a - T.uA), Math.cos(a - T.uA));
      if (Math.abs(f) < 2) {
        side = f >= 0 ? 1 : -1;
        const c = a + side * 0.8;
        go(T.x + Math.sin(c) * (T.r + 1.7), T.z + Math.cos(c) * (T.r + 1.7));
        if (R() > S.greed) i.atk = false;
      }
    }
    if (T && T.d.drawn && T.st === 'idle' && R() > S.miss) i.atk = false;
    // wait at the edge of its reach and let it come
    if (T && T.d.weeps && sim.zones.some((z) => z.uTear) && R() > S.miss) i.atk = false;
    void side;
    return i;
  };
}
export const FIRST = [];
// skill, difficulty, seed. o: seats, way ('eat' | 'spare' | 'mix'), tide, tape(d, tag), from: skip the first half with a plain body
export function climb(skill, diff, seed, o = {}) {
  let s = seed * 6151 + 29;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const h = o.half || hunt(skill, diff, seed, { way: o.way, tide: o.tide || 0, after: 1 });
  if (!h.done) return { h, log: [], tries: 0, done: false };
  const sim = h.sim,
    p = sim.p,
    run = { ...h.st, diff, after: 1, deeds: {}, floor: 4, room: 0, tide: o.tide || 0 },
    log = [],
    seen = { foe: {}, who: {}, ev: {} };
  const eats = (i) => (o.way && o.way !== 'mix' ? o.way === 'eat' : (seed >> i) & 1);
  (eats(3) ? run.eaten : run.spared).push('first');
  p.hp = p.max;
  p.saved = 0;
  U.begin(R, run, { m: {}, upper: { met: o.met || {} } });
  if (o.seats) run.upper.seats = o.seats.slice();
  let tries = 0;
  const fight = (tag, start) => {
    let fell = 0;
    for (;;) {
      if (o.tape) sim.tape = new Tape(() => run);
      const H = o.tape && new Hunt(run, sim);
      ease(sim, fell, 1, 0, o.hardW ?? null); // o.hardW: how much of a name they have (hardhand.js)
      sim.ev.length = 0;
      start();
      const b = upbot(sim, SKILL[skill], R),
        t0 = sim.t;
      let n = 0,
        held = 0; // Half a Moment: no time at all goes by for anybody else
      while (sim.state === 'fight' && n++ < 60 * 300) {
        const g0 = sim.gt,
          h0 = Up.held(sim);
        const E = o.tape ? advance({ sim, hunt: H }, b()) : sim.ev;
        if (o.tape && h0) held += sim.gt - g0;
        for (const v of E) {
          CNT[v.k] = (CNT[v.k] || 0) + 1;
          seen.ev[v.k] = 1;
          if (v.k === 'spawn') seen.foe[v.e.k] = 1;
          if (v.k === 'glint') v.e.gAt = sim.gt - held;
          // stopping time by hand is only counted to the nearest step, so a fight with that in it is allowed one more
          if (v.k === 'strike' && Math.abs(sim.gt - held - v.e.gAt - sim.glint) > (held ? 0.052 : 0.035))
            CNT.LATE = (CNT.LATE || 0) + 1;
          tally(run.deeds, v, p);
          heed(run.deeds, add, v, sim);
        }
        if (!o.tape) {
          sim.ev.length = 0;
          sim.step(b());
          if (h0) held += sim.gt - g0;
        }
        if (![p.x, p.z, p.hp].every(Number.isFinite) || sim.enemies.some((e) => !Number.isFinite(e.x + e.z + e.hp + e.post)))
          throw new Error('lost somebody: ' + tag);
      }
      const win = sim.state !== 'dead' && sim.state !== 'fight';
      if (o.tape) o.tape(sim.tape.end(sim, win), tag);
      log.push({ f: run.upper.f + 5, rm: tag, win, t: sim.t - t0, hp: p.hp / p.max, stuck: sim.state === 'fight' });
      if (log[log.length - 1].stuck) CNT.stuckAt = tag + ' ' + sim.enemies.map((e) => e.k + ' ' + e.st).join();
      if (win) return true;
      if (log[log.length - 1].stuck || ++fell > 25) return false;
      tries++;
      p.hp = p.max;
      p.saved = 0;
    }
  };
  const grow = (deep) => {
    const k = Fg.ripe(p);
    if (k) Fg.feed(p, k, Fg.FORKS[k][(R() * 2) | 0].id);
    const q = Fg.draft(R, p, deep);
    if (q.length) Fg.take(p, q[(R() * q.length) | 0].id);
  };
  for (;;) {
    const X = run.upper;
    for (; run.room < U.UPROOMS; run.room++) {
      if (run.room) {
        const w = U.offers(R, run);
        run.door = p.hp < p.max * 0.45 && w.includes('pool') ? 'pool' : w[(R() * w.length) | 0];
      }
      if (run.door === 'pool') {
        run.pooled = 1;
        claim(sim, 'pool');
        continue;
      }
      if (run.door === 'stranger') {
        run.metNow = 1;
        sim.heal(25);
        continue;
      }
      if (!fight('room', () => U.enterRoom(sim, run, R))) return { h, log, tries, done: false, run, seen, sim };
      sim.heal(p.max * 0.2);
      claim(sim, run.door);
      if (run.door === 'hunt') grow(false);
      if (run.door === 'elite') grow(true);
    }
    const k = U.master(run);
    seen.who[k] = 1;
    if (!fight(k, () => U.enterMaster(sim, run))) return { h, log, tries, done: false, run, seen, sim };
    const eat = eats(X.f);
    (eat ? run.eaten : run.spared).push(k);
    U.settle(run, k, eat);
    if (k === 'joiner') {
      if (!tries) add(run.deeds, 'feat_unfallen');
      break;
    }
    if (eat) (p.techs.push(k), (p.tech = k));
    else p.lesson[k] = 1;
    if (!landing(run)) p.hp = p.max;
    p.saved = 0;
    U.onward(run);
  }
  return { h, log, tries, done: true, run, seen, sim, time: log.reduce((a, l) => a + l.t, 0) };
}
// the short way: nobody you have fought, two arts, two lessons and seven things grown behind the chair (upperplay.js does the same)
export function short(skill, diff, seed, o = {}) {
  let s = seed * 4801 + 5;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
    sim = new Sim({ seed: seed * 77 + 3, diff }),
    p = sim.p,
    pick = (L) => L.splice((R() * L.length) | 0, 1)[0],
    A = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth'],
    H = A.slice();
  p.blade = 'drowned';
  Fg.arm(p, {});
  p.old = {};
  for (let i = 0; i < 2; i++) {
    const a = o.arts ? o.arts[i] : pick(A);
    p.techs.push(a);
    p.tech = a;
    p.lesson[pick(H.filter((k) => !p.lesson[k]))] = 1;
  }
  p.max += 30;
  p.whet = 2;
  p.meter = 2;
  for (let i = 0; i < 7; i++) {
    const L = Fg.draft(R, p, i > 4);
    if (L.length) Fg.take(p, L[(R() * L.length) | 0].id);
  }
  return climb(skill, diff, seed, {
    ...o,
    half: { done: true, sim, st: { eaten: [], spared: [], hunt: null, terms: {}, came: {}, met: [] } },
  });
}
