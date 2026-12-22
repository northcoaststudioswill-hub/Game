// The coast, travelled by bots: every place, every master, every order, at every skill and difficulty. No page.
// node test/road.mjs            the checks           node test/road.mjs 24 table   win rates and minutes for each place and master
import { Sim } from '../src/sim.js';
import * as Fg from '../src/forge.js';
import * as R from '../src/road.js';
import { bot, SKILL, run as hunt } from './bot.mjs';
import { hunt as pell, beaten } from '../src/run.js';
import { tally } from '../src/deeds.js';
const rng = R.rng;
export const CNT = {};
export function journey(skill, diff, seed, o = {}) {
  const r = rng(seed * 7919 + 13),
    sim = new Sim({ seed: seed * 101 + 7, diff }),
    p = sim.p,
    run = { eaten: [], spared: [], deeds: {}, hunt: pell(r, {}), floor: 0, room: 0, diff },
    log = [],
    seen = { region: {}, kind: {}, who: {}, foe: {} },
    led = { road: { n: o.first ? 0 : 1, last: '' }, deeds: {}, m: {} };
  R.begin(r, run, led, o.tide || 0);
  if (o.order) run.road.order = o.order;
  p.blade = o.blade || 'drowned';
  Fg.arm(p, {});
  p.old = {};
  R.pack(p, o.art, o.lesson);
  const Q = run.road,
    fight = (start, tag, q) => {
      start();
      const b = bot(sim, SKILL[skill], r),
        t0 = sim.t;
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        for (const v of sim.ev) {
          CNT[v.k + (v.c ? ':' + v.c : '')] = (CNT[v.k + (v.c ? ':' + v.c : '')] || 0) + 1;
          if (v.k === 'glint') v.e.gAt = sim.gt;
          if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) CNT.LATE = (CNT.LATE || 0) + 1;
          if (v.k === 'spawn') seen.foe[v.e.k] = 1;
          if (v.k === 'left') beaten(run, v.e, v.how);
          if (v.k === 'bite' && v.e.k === 'rest') R.giveBack(sim, run);
          tally(run.deeds, v, p);
        }
        sim.ev.length = 0;
        sim.step(b());
        if (![p.x, p.z, p.hp].every(Number.isFinite) || sim.enemies.some((e) => !Number.isFinite(e.x + e.z + e.hp)))
          throw new Error('lost somebody: ' + tag);
      }
      const win = sim.state !== 'dead' && sim.state !== 'fight';
      log.push({
        f: q.leg,
        rm: tag,
        win,
        t: sim.t - t0,
        hp: p.hp / p.max,
        stuck: sim.state === 'fight',
        kind: q.kind,
        region: q.region,
      });
      if (log[log.length - 1].stuck) CNT.stuckAt = tag + ' ' + sim.enemies.map((e) => e.k + ' ' + e.st).join();
      return win;
    };
  let moves = 0;
  const names = [];
  while (moves++ < 140) {
    const q = R.node(Q);
    // what is here
    if (!Q.done[q.id] && q.kind !== 'start') {
      seen.region[q.region] = seen.kind[q.kind] = 1;
      let win = true;
      if (R.FIGHTS.includes(q.kind)) {
        const boss = q.kind === 'master' || q.kind === 'end';
        win = fight(() => (boss ? R.meetMaster(sim, run) : R.arrive(sim, run, r)), boss ? q.who : q.region, q);
        if (win && q.kind === 'end') {
          seen.who.rest = 1;
          return { log, tries: Q.taken, done: true, moves, seen, run, sim, names, time: log.reduce((a, l) => a + l.t, 0) };
        }
        if (win && boss) {
          const eat = o.way ? o.way === 'eat' : (seed >> q.leg) & 1;
          seen.who[q.who] = 1;
          Q.done[q.id] = 1;
          R.settle(run, q.who, eat);
          if (eat) (p.techs.push(q.who), (p.tech = q.who));
          else p.lesson[q.who] = 1;
          p.hp = p.max;
        } else if (win) {
          sim.heal(p.max * 0.2);
          const g = R.takings(sim, run);
          if (g) {
            const L = Fg.draft(r, p, g === 'deep');
            if (L.length) {
              const m = L[(r() * L.length) | 0].id;
              Fg.take(p, m);
              Q.grown.push(m);
            }
          }
          const k = Fg.ripe(p);
          if (k) Fg.feed(p, k, Fg.FORKS[k][(r() * 2) | 0].id);
        }
      } else if (q.kind === 'pool') R.restHere(sim, run);
      else {
        Q.done[q.id] = 1;
        if (q.kind === 'flotsam') R.giveBack(sim, run) || sim.heal(20);
      }
      if (!win) {
        if (log[log.length - 1].stuck || Q.taken > 25) return { log, tries: Q.taken, done: false, moves, seen, run, names };
        R.carry(sim, run);
        continue;
      }
      names.push(q.name);
    }
    const W = R.ways(Q),
      go = W.filter((w) => !w.no && !w.back),
      hurt = p.hp < p.max * 0.5,
      side = W.filter((w) => !w.no && w.back && !Q.done[w.to.id]);
    if (!go.length && side.length && R.gap(Q) > 2) R.travel(Q, side[0].to.id);
    else if (!go.length) R.wait(Q);
    else {
      const best = go
        .map((w) => [(hurt && w.to.kind === 'pool' ? 3 : 0) + (w.to.kind === 'deep' ? 1 : 0) - (w.cost - 1) * 0.5 + r(), w])
        .sort((a, b) => b[0] - a[0])[0][1];
      R.travel(Q, best.to.id);
    }
  }
  return { log, tries: Q.taken, done: false, lost: 1, moves, seen, run, names };
}
const many = (sk, df, n, o) => Array.from({ length: n }, (_, i) => journey(sk, df, i + 1, typeof o === 'function' ? o(i) : o)),
  avg = (L, f) => L.reduce((a, x) => a + f(x), 0) / Math.max(1, L.length);
const show = (rs, title) => {
  const by = {};
  rs.forEach((r) =>
    r.log.forEach(
      (l) => (
        (by[l.rm] = by[l.rm] || { n: 0, w: 0, t: 0, hp: 0, s: 0 }),
        by[l.rm].n++,
        (by[l.rm].w += l.win),
        (by[l.rm].t += l.t),
        (by[l.rm].hp += l.win ? l.hp : 0),
        (by[l.rm].s += l.stuck)
      ),
    ),
  );
  console.log(
    `${title}: finished ${rs.filter((r) => r.done).length}/${rs.length}, taken ${avg(rs, (r) => r.tries).toFixed(2)}, ${avg(rs, (r) => r.log.length).toFixed(1)} fights, ${(avg(rs, (r) => r.log.reduce((a, l) => a + l.t, 0)) / 60).toFixed(1)} min, ${avg(rs, (r) => r.moves).toFixed(1)} moves`,
  );
  console.log(
    '  ' +
      Object.entries(by)
        .map(
          ([k, b]) =>
            `${k} ${((b.w / b.n) * 100).toFixed(0)}%/${(b.t / b.n).toFixed(0)}s/${((b.hp / Math.max(1, b.w)) * 100).toFixed(0)}hp${b.s ? ' STUCK ' + b.s : ''}`,
        )
        .join(' | '),
  );
};
if (process.argv[1].endsWith('road.mjs')) {
  const N = +process.argv[2] || 8;
  if (process.argv[3] === 'table') {
    for (const [sk, df] of [['new', 'tide'], ['new', 'swim'], ['ok', 'swim'], ['good', 'swim'], ['ok', 'abyss'], ['good', 'abyss']]) show(many(sk, df, N, { tide: +(process.env.TIDE || 0), first: process.env.FIRST }), `${sk} @ ${df}`); // prettier-ignore
    console.log(JSON.stringify(CNT));
  }
}
void hunt;
