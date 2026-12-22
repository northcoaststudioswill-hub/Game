// A whole life in node: hunts played by bots with everything growth.js adds, coming home, talking, wanting, going out again.
import { Sim } from '../src/sim.js';
import * as Grow from '../src/growth.js';
import * as D from '../src/deeds.js';
import * as T from '../src/shoretalk.js';
import { FLOORS, MUTATIONS, DEEP, SEATS, MASTERS, BLADES } from '../src/data.js';
import { ROOMS, room, bond, terms, hunt, beaten, offers, claim, HAZ, seat, stranger, resolve } from '../src/run.js';
import { bot, SKILL } from './bot.mjs';
import { mendLedger } from '../src/save.js';
export const rng = (seed) => {
  let s = (seed * 7919 + 13) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
};
export const person = (o = {}) => ({ led: mendLedger({ blade: 'drowned', blades: ['drowned'], m: {}, ...o.led }), S: { ...T.blank(), ...o.S }, ends: o.ends || {} }); // prettier-ignore
const beats = (k) => ({ cook: 'abbot', puppet: 'thread', toad: 'reed', moth: 'lamp' })[k] || k;
// how a bot copes with the way it set out, and with whatever it has been asked to try. how: { inp(i, sim, run) }
const cope = (run, i) => {
  if (run.way === 'planted' && i.dash) return { ...i, dash: 0, guardP: 1, guard: 1 };
  if (run.way === 'loose' && i.guardP) return { ...i, guardP: 0, guard: 0, dash: 1 };
  return i;
};
// o: { skill, diff, seed, eats(f, k) => bool, fall: leave after this many falls, leave: go home after beating this floor, door(offers, run), inp, stay(run) }
export function play(P, o = {}) {
  const R = o.R || rng(o.seed || 1),
    g = P.led.grow,
    diff = o.diff || 'swim',
    run = {
      deeds: { hunt: 1, floor: 1 }, seats: seat(R, P.led.m), terms: {}, came: {}, met: [], floor: 0, room: 0, door: 'hunt', pooled: 0,
      deaths: 0, fell: 0, eaten: [], spared: [], diff, time: 0, blade: P.led.blade, hunt: hunt(R, P.led.pell), ...o.run,
    }; // prettier-ignore
  if (o.way) g.way = o.way;
  Grow.ready(run, g, P.led, P.S);
  if (o.seats) run.seats = o.seats;
  T.began(P.S);
  const before = { ...P.led.deeds },
    met = [],
    c = () => Grow.context(g, P.led, { run, sim, shore: P.S, ends: P.ends }),
    look = () => met.push(...Grow.check(g, c(), R));
  let sim = new Sim({ seed: (R() * 1e9) | 0, diff }),
    H;
  sim.p.blade = run.blade;
  if ((P.led.pell || {}).n >= 5) sim.p.whet = 1;
  Grow.outfit(sim, run, R);
  if (o.start) o.start(sim, run);
  H = new Grow.Hunt(run, sim);
  const p = sim.p;
  let falls = 0;
  const fight = (start) => {
    for (let fell = 0; ; fell++) {
      start();
      sim.mercy = 1 - Math.min(0.45, 0.12 * fell);
      const b = bot(sim, SKILL[o.skill || 'ok'], R);
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        const E = sim.ev;
        sim.ev = [];
        for (const v of E) {
          D.tally(run.deeds, v, p);
          H.on(v);
          if (v.k === 'left') P.led.pell = beaten(run, v.e, v.how) || P.led.pell;
        }
        if (E.length) look();
        let i = b();
        if (o.inp) i = o.inp(i, sim, run) || i;
        i = cope(run, i);
        Grow.gate(run, i);
        sim.step(i);
        H.tick();
        run.time += 1 / 60;
      }
      const E = sim.ev;
      sim.ev = [];
      for (const v of E) {
        D.tally(run.deeds, v, p);
        H.on(v);
        if (v.k === 'left') P.led.pell = beaten(run, v.e, v.how) || P.led.pell;
      }
      look();
      if (sim.state !== 'dead') return sim.state !== 'fight';
      falls++;
      run.deaths++;
      run.fell = fell + 1;
      if ((o.fall && falls >= o.fall) || fell > 25) return false;
      p.hp = p.max;
      p.saved = 0;
    }
  };
  const growOne = (L) => {
    const q = Grow.pool(run, p, L),
      m = o.pick ? q.find((x) => x.id === o.pick) || q[(R() * q.length) | 0] : q[(R() * q.length) | 0];
    if (!m) return;
    p.mut[m.id] = 1;
    if (m.id === 'stomach') ((p.max += 30), (p.hp += 30));
  };
  let how = 'won';
  climb: for (; run.floor < FLOORS.length; run.floor++) {
    const f = run.floor,
      k = run.seats[f];
    run.pooled = run.metNow = 0;
    run.door = 'hunt';
    D.add(run.deeds, 'floor', f + 1);
    if (k !== 'first')
      for (let r = 0; r < ROOMS; r++) {
        run.room = r;
        if (r) {
          const L = offers(R, run);
          run.door = (o.door && o.door(L, run)) || (p.hp < p.max * 0.45 && L.includes('pool') ? 'pool' : L[(R() * L.length) | 0]);
          D.add(run.deeds, 'door_' + run.door);
        }
        if (run.door === 'stranger') {
          const q = stranger(R, run);
          run.met.push(q.id);
          run.metNow = 1;
          D.add(run.deeds, 'met_' + q.id);
          const pick =
            q.opts.find((x) => x.fx === 'teach') && run.seek.includes('student') ? q.opts[0] : q.opts[(R() * q.opts.length) | 0];
          resolve(sim, run, pick.fx, R);
          continue;
        }
        if (run.door === 'pool') {
          run.pooled = 1;
          claim(sim, 'pool');
          continue;
        }
        const W = Grow.waves(run, room(R, run));
        sim.hunter = run.hunt;
        run.fell = 0;
        if (!fight(() => sim.startWaves(W, f, HAZ[f]))) {
          how = 'left';
          break climb;
        }
        sim.heal(p.max * Grow.rest(run));
        claim(sim, run.door);
        for (let n = Grow.twice(run) && run.door === 'hunt' ? 2 : 1; n--;)
          if (run.door === 'hunt') growOne(MUTATIONS);
          else if (run.door === 'elite') growOne(DEEP);
      }
    run.room = ROOMS;
    if (terms(run)) run.terms[k] = o.terms || (R() < 0.5 ? 'yes' : 'no');
    const B = bond(run);
    if (B && B.feed) sim.heal(999);
    run.fell = 0;
    if (!fight(() => sim.startMaster(k, f, B))) {
      how = 'left';
      break;
    }
    const eat = o.eats ? !!o.eats(f, k) : R() < 0.5,
      m = (P.led.m[k] = P.led.m[k] || { ate: 0, spared: 0 }),
      b = Object.keys(BLADES).find((q) => BLADES[q].from === beats(k));
    m[eat ? 'ate' : 'spared']++;
    if (b && !P.led.blades.includes(b)) P.led.blades.push(b);
    T.note(P.S, P.led, k, eat);
    Grow.chose(g, k, eat);
    for (const q of ['master_' + k, (eat ? 'ate_' : 'spared_') + k, 'blade_' + p.blade]) D.add(run.deeds, q);
    (eat ? run.eaten : run.spared).push(k);
    if (k !== 'first') {
      if (eat) {
        if (!p.techs.includes(k)) p.techs.push(k);
        p.tech = k;
      } else {
        p.lesson[k] = 1;
        if (k === 'abbot') p.max += 40;
      }
      p.hp = p.max;
      p.saved = 0;
    }
    look();
    if (o.leave === f + 1) {
      run.floor++;
      how = 'left';
      break;
    }
  }
  if (how === 'won') {
    run.floor = 4;
    const id = run.eaten.length >= 4 && run.eaten.includes('first') ? 'eater' : run.spared.length >= 4 && run.spared.includes('first') ? 'school' : 'between'; // prettier-ignore
    P.ends[id] = 1;
    D.add(run.deeds, 'end_' + id);
    D.add(run.deeds, 'won');
    Grow.finished(run, 'won');
    run.over = 'won';
    P.led.deeds = D.fold(P.led.deeds, run.deeds);
  }
  const got = Grow.arrive(g, P.led, run, { shore: P.S, ends: P.ends, life: before, left: how === 'left', rnd: R });
  if (!run.over) {
    // gone back up from the bottom: what was half done is over
    run.over = 'left';
    P.led.deeds = D.fold(P.led.deeds, run.deeds);
  }
  T.arrive(P.S, { deaths: run.deaths, end: how === 'won' ? 'between' : null, floor: run.floor });
  return { run, how, met, got, falls, sim, P };
}
export const born = (P, R) => ((P.led.grow = Grow.begin(P.led, { shore: P.S, ends: P.ends }, R)), P);
// a visit to the shore: talk to everybody until they only have small talk. gives: what you do when asked for a thing you found
export function visit(P, { gives = true, each = 2 } = {}) {
  const g = P.led.grow,
    c = T.context(P.S, P.led, { ends: P.ends, more: Grow.voices(g, Grow.context(g, P.led, { shore: P.S, ends: P.ends })) }),
    heard = [];
  const m = T.moment(c);
  if (m && !m.done) {
    T.saw(P.S, m.m.id);
    heard.push('moment:' + m.m.id);
  }
  for (const k of c.home)
    for (let i = 0; i < each; i++) {
      const r = T.talk(c, k);
      if (r.kind !== 'small') heard.push(r.kind + ':' + k + ':' + r.id);
      for (const l of r.lines) {
        if (l.gift) T.give(c, k, l.gift);
        if (l.ask) {
          const a = l.ask[gives ? 0 : l.ask.length - 1];
          if (a[2]) P.S.mem[a[2]] = P.S.day;
        }
      }
    }
  P.S.gift = null;
  return heard;
}
export { Grow, D, T, MASTERS, SEATS };
