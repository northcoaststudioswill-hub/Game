// The coast, travelled by bots: every place, every master, every order, at every skill and difficulty. No page.
// node test/road.mjs            the checks           node test/road.mjs 24 table   win rates and minutes for each place and master
import { Sim } from '../src/sim.js';
import * as Fg from '../src/forge.js';
import { ROADWANTS } from '../src/roadwants.js';
import * as R from '../src/road.js';
import { bot, SKILL, run as hunt } from './bot.mjs';
import { hunt as pell, beaten } from '../src/run.js';
import { tally } from '../src/deeds.js';
import { Hunt } from '../src/growth.js';
import { Tape, advance, check, pack, unpack } from '../src/replay.js';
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
      // o.tape: write each fight down as the page would, and hand it over at the end
      const T = o.tape && (sim.tape = new Tape(() => run)),
        H = T && new Hunt(run, sim);
      start();
      const b = bot(sim, SKILL[skill], r),
        t0 = sim.t;
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        const E = T ? advance({ sim, hunt: H }, b()) : sim.ev;
        for (const v of E) {
          CNT[v.k + (v.c ? ':' + v.c : '')] = (CNT[v.k + (v.c ? ':' + v.c : '')] || 0) + 1;
          if (v.k === 'glint') v.e.gAt = sim.gt;
          if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) CNT.LATE = (CNT.LATE || 0) + 1;
          if (v.k === 'spawn') seen.foe[v.e.k] = 1;
          if (v.k === 'left') beaten(run, v.e, v.how);
          if (v.k === 'given') R.given(run, v.id);
          tally(run.deeds, v, p);
          R.heed(run.deeds, v);
        }
        if (!T) {
          sim.ev.length = 0;
          sim.step(b());
        }
        if (![p.x, p.z, p.hp].every(Number.isFinite) || sim.enemies.some((e) => !Number.isFinite(e.x + e.z + e.hp)))
          throw new Error('lost somebody: ' + tag);
      }
      const win = sim.state !== 'dead' && sim.state !== 'fight';
      if (T) o.tape(T.end(sim, win), tag);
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
          R.unlifted(run);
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
  const N = +process.argv[2] || 8,
    LEVELS = [
      ['new', 'tide'],
      ['new', 'swim'],
      ['ok', 'swim'],
      ['good', 'swim'],
      ['ok', 'abyss'],
      ['good', 'abyss'],
    ];
  if (process.argv[3] === 'table') {
    for (const [sk, df] of [['first', 'tide'], ['poor', 'tide'], ['poor', 'swim'], ...LEVELS])
      // prettier-ignore
      show(many(sk, df, N, { tide: +(process.env.TIDE || 0), first: process.env.FIRST }), `${sk} @ ${df}`);
    console.log(JSON.stringify(CNT));
  } else {
    let bad = 0;
    const ok = (n, v, m = '') => (v || bad++, console.log(v ? 'pass' : 'FAIL', n, m));
    // ---- the map, on its own
    {
      let lost = '',
        waits = 0,
        same = 0,
        last = '';
      const paths = new Set(),
        led = { road: { n: 3, last: '' } },
        r = rng(5);
      for (let i = 0; i < 500; i++) {
        const J = R.newRoad(r, led),
          run = { road: J };
        if (J.order.join() === last) same++;
        led.road.last = last = J.order.join();
        let n = 0;
        while (R.node(J).kind !== 'end' && n++ < 120) {
          J.done[J.at] = 1;
          R.shoo(J);
          const W = R.ways(J).filter((w) => !w.no && !w.back);
          if (W.length) R.travel(J, W[(r() * W.length) | 0].to.id);
          else (R.wait(J), waits++);
        }
        if (R.node(J).kind !== 'end') lost = `seed ${J.seed} stops at ${R.node(J).name}`;
        paths.add(J.path.map((q) => R.chart(J).N[q].name).join());
        void run;
      }
      ok(
        'every map can be crossed, whatever the water is doing',
        !lost && waits < 1500,
        lost || `${(waits / 500).toFixed(1)} waits a journey`,
      );
      ok('no two journeys go the same way', paths.size === 500 && !same);
    }
    // ---- saves
    {
      let off = '';
      const r = rng(9);
      for (let i = 0; i < 60 && !off; i++) {
        const J = R.newRoad(r, { road: { n: 1 } }),
          sim = new Sim({}),
          run = { road: J };
        sim.p.mut = { eye: 1, slick: 1, barbs: 1 };
        J.grown = ['eye', 'slick', 'barbs'];
        for (let n = 0; n < 30; n++) {
          const M = R.mendRoad(JSON.parse(JSON.stringify(J))),
            f = (q) => JSON.stringify([q.at, q.step, q.w0, q.sea, q.kept, q.path, R.ways(q).map((w) => [w.to.id, w.way, w.no])]);
          if (f(M) !== f(J)) off = `step ${n}: ${f(M)} for ${f(J)}`;
          if (r() < 0.15 && J.at) R.carry(sim, run);
          J.done[J.at] = 1;
          const W = R.ways(J).filter((w) => !w.no);
          if (W.length && r() < 0.8) R.travel(J, W[(r() * W.length) | 0].to.id);
          else R.wait(J);
          if (R.node(J).kind === 'end') break;
        }
      }
      ok('a journey saved anywhere comes back exactly', !off, off);
      const junk = [
        null,
        7,
        'x',
        {},
        { seed: 'a' },
        {
          seed: 5,
          order: ['spit'],
          at: 999,
          sea: 'far',
          path: 'no',
          kept: ['nothing', 'eye'],
          fates: { reed: 'ate', pen: 'ate' },
          done: [1],
        },
      ].map((q) => {
        const m = R.mendRoad(q);
        return m && [m.at, m.kept.join(), Object.keys(m.fates).join(), R.ways(m).length > 0].join('|');
      });
      ok(
        'a broken one is mended or let go',
        !junk[0] && !junk[1] && !junk[3] && junk[5] === '0|eye|pen|true' && R.mendRoadLed('x').n === 0,
        junk.join(' '),
      );
    }
    // ---- everybody travels it
    const all = { region: {}, kind: {}, who: {}, foe: {} },
      A = {},
      orders = [['spit', 'ring', 'bank'], ['bank', 'spit', 'ring'], ['ring', 'bank', 'spit'], ['spit', 'bank', 'ring'], ['bank', 'ring', 'spit'], ['ring', 'spit', 'bank']]; // prettier-ignore
    let spike = '';
    const best = {};
    for (const [sk, df] of LEVELS) {
      const rs = many(sk, df, N * 2, (i) => ({ order: orders[i % 6] })),
        d = (A[sk + df] = avg(rs, (r) => r.tries));
      A['t' + sk + df] = avg(rs, (r) => r.log.reduce((a, l) => a + l.t, 0)) / 60;
      rs.forEach((r) => Object.keys(all).forEach((k) => Object.assign(all[k], r.seen[k])));
      const W = {};
      rs.forEach((r) => ROADWANTS.forEach((q) => (best[q.id] = Math.max(best[q.id] || 0, r.run.deeds[q.key] || 0))));
      rs.forEach((r) => r.log.forEach((l) => ((W[l.rm] = W[l.rm] || [0, 0]), W[l.rm][0]++, (W[l.rm][1] += l.win))));
      for (const k in W)
        if (W[k][0] > 5 && W[k][1] / W[k][0] < (sk === 'good' ? 0.6 : 0.3))
          spike = `${k} ${W[k][1]}/${W[k][0]} for ${sk} @ ${df}`;
      ok(`${sk} @ ${df} gets to the end ${rs.filter((r) => r.done).length}/${rs.length}, picked up ${d.toFixed(1)} times`, rs.every((r) => r.done), CNT.stuckAt || ''); // prettier-ignore
    }
    // ok and good both hardly ever fall in open water, so twelve journeys cannot tell them apart there. The trench can
    ok('skill pays, and a new player is picked up about once or twice', A.newswim > A.okswim && A.okswim >= A.goodswim - 0.35 && A.newtide < A.newswim && A.newswim > 0.6 && A.newswim < 3.5 && A.goodabyss < A.okabyss); // prettier-ignore
    ok('nobody and nowhere is a wall', !spike, spike);
    const st = Array.from({ length: 8 }, (_, i) => hunt('ok', 'swim', i + 1)),
      T = avg(st, (r) => r.log.reduce((a, l) => a + l.t, 0)) / 60;
    ok(
      'about as long as a hunt up the stair',
      A.tokswim > T * 0.65 && A.tokswim < T * 1.5,
      `${A.tokswim.toFixed(1)} minutes of fighting to ${T.toFixed(1)}`,
    );
    const want = { region: Object.keys(R.REGION), kind: Object.keys(R.KINDS).filter((k) => k !== 'start'), who: ['horse', 'pen', 'house', 'rest'], foe: R.NEWFOLK }, // prettier-ignore
      miss = Object.entries(want).flatMap(([k, L]) => L.filter((q) => !all[k][q]));
    ok('every place, kind of place, master and small person is met', !miss.length, miss.join());
    ok('everything anybody can do happens', ['sank', 'trod', 'flow', 'volley', 'delivered', 'snapped', 'fray', 'moored', 'clank', 'blown', 'backfire', 'gasp', 'splash', 'lean', 'gust', 'land', 'whistled', 'letin', 'letter', 'cue:helper', 'here', 'key'].every((k) => CNT[k]) , ['sank', 'trod', 'flow', 'volley', 'delivered', 'snapped', 'fray', 'moored', 'clank', 'blown', 'backfire', 'gasp', 'splash', 'lean', 'gust', 'land', 'whistled', 'letin', 'letter', 'cue:helper', 'here', 'key'].filter((k) => !CNT[k]).join()); // prettier-ignore
    const unmet = ROADWANTS.filter((q) => best[q.id] < q.n);
    ok(
      'what the people out here ask for can be done, by somebody who was not even trying',
      !unmet.length,
      unmet.map((q) => `${q.id} ${best[q.id]}/${q.n}`).join() || JSON.stringify(best),
    );
    const td = [1, 6, 11].map((t) => many('ok', 'swim', 4, { tide: t }));
    ok(
      'it can be travelled at any tide',
      td.flat().every((r) => r.done),
      td.map((L) => avg(L, (r) => r.tries).toFixed(1)).join(' '),
    );
    // ---- the same fight twice: how it began and what was pressed are all there is to it (replay.js counts on that)
    {
      const T = [...Object.keys(R.REGION).filter((k) => !k.startsWith('open')).map((k) => [k]), ...['horse', 'pen', 'house', 'rest'].map((k) => [null, k])], // prettier-ignore
        set = ([region, who], i) => {
          const r = rng(i + 5),
            sim = new Sim({ seed: 900 + i, diff: 'swim' }),
            run = { eaten: [], spared: [], deeds: {}, hunt: pell(r, {}), floor: 0, room: 0, diff: 'swim' };
          R.begin(r, run, { road: { n: 1 }, deeds: {}, m: {} }, i % 2 ? 11 : 0);
          const J = run.road,
            q = R.chart(J).N.find((n) => (who ? n.who === who : n.kind === 'hunt'));
          if (region) q.region = region;
          J.at = q.id;
          J.met = R.NEWFOLK.slice();
          J.kept = ['eye', 'barbs'];
          J.fell = 2;
          if (who && who !== 'horse') J.fates = { horse: 'spared' };
          sim.p.blade = 'drowned';
          Fg.arm(sim.p, {});
          sim.p.old = {};
          Object.assign(sim.p, {
            techs: ['horse', 'pen', 'house'],
            tech: ['horse', 'pen', 'house'][i % 3],
            max: 400,
            hp: 400,
            meterMax: 5,
            meter: 5,
          });
          sim.p.lesson = { horse: 1, pen: 1, house: 1 };
          who ? R.meetMaster(sim, run) : R.arrive(sim, run, r);
          return sim;
        },
        sum = (s) => JSON.stringify([s.seed, s.gt, s.p.x, s.p.z, s.p.hp, s.p.mut, s.A, s.enemies.map((e) => [e.k, e.x, e.z, e.a, e.hp, e.post, e.t]), s.shots.length]), // prettier-ignore
        tapes = T.map((t, i) => {
          const s = set(t, i),
            b = bot(s, SKILL.ok, rng(i)),
            L = [];
          for (let n = 0; n < 60 * 90 && s.state === 'fight'; n++) {
            s.ev.length = 0;
            const inp = { ...b() };
            L.push(inp);
            s.step(inp);
          }
          return [L, sum(s)];
        }),
        off = T.filter((t, i) => {
          const s = set(t, i);
          tapes[i][0].forEach((inp) => ((s.ev.length = 0), s.step({ ...inp })));
          return sum(s) !== tapes[i][1];
        });
      ok(
        'a fight out here, played again from what was pressed, goes the same way',
        !off.length,
        off.join(' ') || `${T.length} fights`,
      );
    }
    // ---- and as the page does it: whole journeys, one body all the way, each fight sent as a code and played back on its own ground
    {
      let n = 0;
      const off = [];
      for (const [i, sk] of ['new', 'ok', 'good', 'new', 'ok', 'good'].entries())
        journey(sk, i % 2 ? 'abyss' : 'swim', 900 + i, {
          tide: i * 2,
          tape: (d, tag) => {
            n++;
            const u = unpack(pack(d));
            if (u.sorry) return off.push(tag + ' ' + u.why);
            const q = check(u);
            if (!q.ok) off.push(`${tag} at ${q.at} of ${d.n}`);
          },
        });
      ok(
        'every fight of a whole journey can be written down and watched again',
        n > 20 && !off.length,
        off.slice(0, 6).join(', ') || n + ' fights',
      );
    }
    ok('every blow landed exactly when it said it would', !CNT.LATE, CNT.LATE || '');
    process.exit(bad ? 1 : 0);
  }
}
