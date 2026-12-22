// Bots of different skill play the real rules. usage: node test/bot.mjs [runs]
import { Sim, DT } from '../src/sim.js';
import { FLOORS, MUTATIONS, DEEP, BLADES } from '../src/data.js';
import { ROOMS, waves, offers, claim, HAZ, seat, stranger, resolve } from '../src/run.js';
const N = +process.argv[2] || 60;
// react: seconds after the glint before acting; slop: timing error (s); miss: chance to not react at all; greed: attacks while threatened
export const SKILL = {
  new: { react: 0.27, slop: 0.09, miss: 0.38, greed: 0.5, aps: 3 },
  ok: { react: 0.22, slop: 0.055, miss: 0.17, greed: 0.3, aps: 4 },
  good: { react: 0.18, slop: 0.03, miss: 0.05, greed: 0.15, aps: 5 },
};
export function bot(sim, S, R) {
  const nurse = sim.nurseOf ? 1 : 0;
  let plan = null,
    seen = new Set(),
    next = 0,
    wander = 0;
  return () => {
    const p = sim.p,
      i = { mx: 0, mz: 0, aim: null };
    let T = sim.target();
    if (!T) return i;
    const nn = sim.nurseOf(T);
    if (nn && R() > S.miss * 0.5 && sim.alive(nn)) T = nn;
    const key = (e) => e.id + ':' + e.atk.i + ':' + (e.atk.key || (e.atk.key = R()));
    for (const e of sim.enemies)
      if (e.st === 'glint' && e.atk) {
        const k = key(e);
        if (!seen.has(k)) {
          seen.add(k);
          const s = e.atk.s;
          if (R() < S.miss) continue;
          const near = e.atk.shape ? sim.inShape(e.atk.shape, p.x, p.z, p.r + 0.7) : false;
          if (!near) continue;
          const land = sim.gt + sim.glint - e.t;
          const lead = s.red ? 0.12 : 0.085;
          const at = Math.max(sim.gt + S.react - e.t, land - lead + (R() + R() + R() - 1.5) * S.slop * 1.6);
          plan = { at, red: s.red, e };
        }
      }
    if (!plan)
      for (const s of sim.shots)
        if (!s.own && !s.seen) {
          const d = Math.hypot(s.x - p.x, s.z - p.z);
          if (d < 3.4) {
            s.seen = 1;
            if (R() < S.miss) continue;
            const eta = (d - p.r - s.r) / s.v;
            plan = { at: sim.gt + Math.max(0.02, eta - 0.08 + (R() + R() - 1) * S.slop), e: s };
          }
        }
    if (!plan)
      for (const r of sim.rings)
        if (!r.seen) {
          const d = Math.hypot(r.x - p.x, r.z - p.z) - r.R;
          if (d < 1.8 && d > 0) {
            r.seen = 1;
            if (R() < S.miss) continue;
            plan = { at: sim.gt + Math.max(0, d / r.v - 0.09 + (R() + R() - 1) * S.slop), red: r.red, e: r, thru: 1 };
          }
        }
    if (!plan)
      for (const q of sim.after)
        if (!q.seen && q.T - q.t < 0.42) {
          q.seen = 1;
          if (R() < S.miss || !sim.inShape(q.shape, p.x, p.z, p.r + 0.5)) continue;
          plan = {
            at: sim.gt + Math.max(0.02, q.T - q.t - 0.09 + (R() + R() - 1) * S.slop),
            red: q.red,
            e: { x: q.shape.x, z: q.shape.z },
          };
        }
    let flee = null;
    for (const z of sim.zones) if (z.t > S.react && Math.hypot(z.x - p.x, z.z - p.z) < z.r + 0.8) flee = z;
    const dx = T.x - p.x,
      dz = T.z - p.z,
      d = Math.hypot(dx, dz);
    if (plan && sim.gt >= plan.at) {
      const q = plan;
      plan = null;
      if (q.red) {
        i.dash = 1;
        const a = Math.atan2(q.e.x - p.x, q.e.z - p.z) + (q.thru ? 0 : R() < 0.5 ? 1.7 : -1.7);
        i.mx = Math.sin(a);
        i.mz = Math.cos(a);
      } else {
        i.guardP = 1;
        i.guard = 1;
        next = sim.t + 0.2;
      }
      return i;
    }
    if (flee) {
      const a = Math.atan2(p.x - flee.x, p.z - flee.z) || 1;
      i.mx = Math.sin(a);
      i.mz = Math.cos(a);
      return i;
    }
    const want = (BLADES[p.blade].combo[0].thrust ? 2.8 : 1.7) + T.r;
    if (d > want) {
      i.mx = dx / d;
      i.mz = dz / d;
    }
    if (plan && R() > S.greed) return i;
    if (sim.t > next && d < want + 1.3) {
      i.atk = 1;
      next = sim.t + 1 / S.aps;
    }
    if (p.meter >= 2 && sim.t > next - 0.1 && d < 6 && R() < 0.05) i.tech = 1;
    return i;
  };
}
export const CNT = {};
// opt.way: 'eat' | 'spare' | alternate by seed. opt.blade: which sword.
export function run(skill, diff, seed, opt = {}) {
  let s = seed * 7919 + 13;
  const R = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const sim = new Sim({ seed: seed * 101 + 7, diff }),
    p = sim.p,
    log = [];
  let tries = 0;
  p.blade = opt.blade || 'drowned';
  const eat = opt.way ? opt.way === 'eat' : seed % 2;
  const fight = (f, rm, start) => {
    let fell = 0;
    while (true) {
      start();
      sim.mercy = 1 - Math.min(0.45, 0.12 * fell);
      const b = bot(sim, SKILL[skill], R),
        t0 = sim.t;
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        for (const v of sim.ev) CNT[v.k] = (CNT[v.k] || 0) + 1;
        sim.ev.length = 0;
        sim.step(b());
      }
      log.push({
        f,
        rm,
        win: sim.state !== 'dead' && sim.state !== 'fight',
        t: sim.t - t0,
        hp: p.hp / p.max,
        stuck: sim.state === 'fight',
      });
      if (sim.state !== 'dead') return true;
      fell++;
      tries++;
      if (fell > 25) return false;
      p.hp = p.max;
      p.saved = 0;
    }
  };
  const grow = (L) => {
    const q = L.filter((m) => !p.mut[m.id]);
    if (!q.length) return;
    const m = q[(R() * q.length) | 0];
    p.mut[m.id] = 1;
    if (m.id === 'stomach') {
      p.max += 30;
      p.hp += 30;
    }
  };
  const st = { met: [] },
    M = seat(R);
  for (let f = 0; f < FLOORS.length; f++) {
    const F = { master: M[f] };
    st.pooled = 0;
    st.metNow = 0;
    let door = 'hunt';
    if (F.master !== 'first')
      for (let r = 0; r < ROOMS; r++) {
        if (r) {
          const o = offers(R, st);
          door = p.hp < p.max * 0.45 && o.includes('pool') ? 'pool' : o[(R() * o.length) | 0];
        }
        if (door === 'stranger') {
          const q = stranger(R, st);
          st.met.push(q.id);
          st.metNow = 1;
          resolve(sim, st, q.opts[(R() * q.opts.length) | 0].fx, R);
          continue;
        }
        if (door === 'pool') {
          st.pooled = 1;
          claim(sim, door);
          continue;
        }
        const w = waves(R, f, r, door);
        if (!fight(f, door === 'elite' ? 'elite' : 'room', () => sim.startWaves(w, f, HAZ[f])))
          return { log, tries, done: false };
        sim.heal(p.max * 0.2);
        claim(sim, door);
        if (door === 'hunt') grow(MUTATIONS);
        if (door === 'elite') grow(DEEP);
      }
    if (!fight(f, F.master, () => sim.startMaster(F.master, f))) return { log, tries, done: false };
    if (F.master !== 'first') {
      if (eat) {
        p.techs.push(F.master);
        p.tech = F.master;
      } else {
        p.lesson[F.master] = 1;
        if (F.master === 'abbot') p.max += 40;
      }
      p.hp = p.max;
      p.saved = 0;
    }
  }
  return { log, tries, done: true, sim };
}
if (process.argv[1].endsWith('bot.mjs') && process.argv[3] === '--check') {
  // the short version for test/all.mjs: everyone finishes, nothing hangs, and being better helps
  let bad = 0;
  const D = {};
  for (const [sk, df] of [
    ['new', 'tide'],
    ['new', 'swim'],
    ['ok', 'swim'],
    ['good', 'swim'],
    ['good', 'abyss'],
  ]) {
    const rs = Array.from({ length: N * 2 }, (_, i) => run(sk, df, i + 1)),
      stuck = rs.some((r) => r.log.some((l) => l.stuck)),
      d = (D[sk + df] = rs.reduce((a, r) => a + r.tries, 0) / rs.length),
      ok = rs.every((r) => r.done) && !stuck;
    if (!ok) bad++;
    console.log(
      ok ? 'pass' : 'FAIL',
      `${sk} @ ${df} finishes ${rs.filter((r) => r.done).length}/${rs.length}, ${d.toFixed(1)} deaths a run${stuck ? ', STUCK' : ''}`,
    );
  }
  const ok = D.newswim > D.okswim && D.okswim >= D.goodswim - 0.2 && D.newtide < D.newswim && D.newswim > 0.7 && D.newswim < 3.5;
  if (!ok) bad++;
  console.log(ok ? 'pass' : 'FAIL', 'better play does better, a new player dies about 1 to 3 times');
  process.exit(bad ? 1 : 0);
} else if (process.argv[1].endsWith('bot.mjs')) {
  const blade = process.argv[3],
    sets = blade
      ? [['ok', 'swim']]
      : [
          ['new', 'tide'],
          ['new', 'swim'],
          ['ok', 'swim'],
          ['good', 'swim'],
          ['ok', 'abyss'],
          ['good', 'abyss'],
        ];
  for (const [sk, df] of sets) {
    const rs = Array.from({ length: N }, (_, i) => run(sk, df, i + 1, { blade })),
      by = {};
    rs.forEach((r) =>
      r.log.forEach((l) => {
        const k = l.f + l.rm,
          b = by[k] || (by[k] = { n: 0, w: 0, t: 0, hp: 0, stuck: 0 });
        b.n++;
        b.w += l.win;
        b.t += l.t;
        b.hp += l.win ? l.hp : 0;
        b.stuck += l.stuck;
      }),
    );
    const tot = rs.reduce((a, r) => a + r.log.reduce((x, l) => x + l.t, 0), 0) / N / 60;
    console.log(
      `${blade || ''} ${sk} @ ${df}: finished ${rs.filter((r) => r.done).length}/${N}, deaths/run ${(rs.reduce((a, r) => a + r.tries, 0) / N).toFixed(1)}, fight ${tot.toFixed(1)} min`,
    );
    console.log(
      '  ' +
        Object.entries(by)
          .sort()
          .map(
            ([k, b]) =>
              `${k} ${((b.w / b.n) * 100).toFixed(0)}%/${(b.t / b.n).toFixed(0)}s/${((b.hp / Math.max(1, b.w)) * 100).toFixed(0)}hp${b.stuck ? ' STUCK ' + b.stuck : ''}`,
          )
          .join(' | '),
    );
  }
}
