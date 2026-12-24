// Hands for playing Pell, from somebody who has never held anything to somebody who has, and whole climbs with them. No page.
// react: seconds after a glint before they know. slop: how badly they time it. miss: how often they do nothing. greed: how often they cut
// when they ought to be catching. still: do they wait for the foot. click: do they do it up, and how well. first: do they cut into a glint
import { DT, wrap } from '../src/sim.js';
import * as PR from '../src/pellrun.js';
import { DRAWS } from '../src/pelldata.js';
import { MASTERS } from '../src/data.js';
export const SKILL = {
  poor: {
    react: 0.34,
    slop: 0.12,
    miss: 0.48,
    greed: 0.6,
    still: 0.25,
    click: 0.25,
    first: 0,
    mix: 0.2,
    dither: 0.18,
    take: 0.5,
  },
  new: {
    react: 0.27,
    slop: 0.085,
    miss: 0.34,
    greed: 0.45,
    still: 0.45,
    click: 0.5,
    first: 0.03,
    mix: 0.07,
    dither: 0.06,
    take: 0.75,
  },
  ok: {
    react: 0.22,
    slop: 0.052,
    miss: 0.16,
    greed: 0.25,
    still: 0.7,
    click: 0.8,
    first: 0.15,
    mix: 0.02,
    dither: 0,
    take: 0.95,
  },
  good: { react: 0.18, slop: 0.028, miss: 0.05, greed: 0.12, still: 0.9, click: 0.95, first: 0.35, mix: 0, dither: 0, take: 1 },
};
const hyp = Math.hypot,
  ang = Math.atan2;
export function hands(sim, S, R) {
  let plan = null,
    seen = new Set(),
    next = 0,
    hold = null,
    clickAt = 0,
    still = 0,
    guard = 0,
    wasCut = 9;
  return () => {
    const p = sim.p,
      q = p.pl,
      i = { mx: 0, mz: 0, aim: null, guard: guard > sim.t },
      t = sim.t,
      T = sim.target() || sim.enemies.find((e) => e.st !== 'dead' && e.st !== 'kneel');
    if (p.st === 'dead') return i;
    // ---- what is coming
    const danger = [];
    for (const e of sim.enemies) {
      const A = e.atk;
      if (!A || (e.st !== 'glint' && e.st !== 'act')) continue;
      const left = e.st === 'glint' ? sim.glint - e.t : 0;
      if (A.shape && sim.inShape(A.shape, p.x, p.z, p.r + 0.25)) danger.push({ id: e.id + ':' + A.i + ':' + Math.round((t - e.t) * 60), left, red: !!A.s.red, x: A.shape.x, z: A.shape.z, r: A.shape.r || A.shape.w || 1, a0: A.shape.a0, sh: A.shape, e }); // prettier-ignore
    }
    for (const z of sim.zones)
      if (hyp(z.x - p.x, z.z - p.z) < z.r + 0.5)
        danger.push({ id: z, left: z.T - z.t, red: true, x: z.x, z: z.z, r: z.r, sh: { t: 'disc' } });
    for (const z of sim.after) if (sim.inShape(z.shape, p.x, p.z, p.r + 0.2)) danger.push({ id: z, left: z.T - z.t, red: !!z.red, x: z.shape.x, z: z.shape.z, r: z.shape.r || 1, a0: z.shape.a0, sh: z.shape }); // prettier-ignore
    for (const s of sim.shots) {
      if (s.own) seen.delete(s); // a letter comes back
      if (!s.own) {
        const d = hyp(s.x - p.x, s.z - p.z);
        if (d < 5 && Math.abs(wrap(ang(p.x - s.x, p.z - s.z) - s.a)) < 0.35)
          danger.push({ id: s, left: Math.max(0, (d - 0.7) / s.v), red: false, x: s.x, z: s.z, r: 0.4, sh: { t: 'shot' } });
      }
    }
    for (const r of sim.rings) {
      const d = hyp(p.x - r.x, p.z - r.z) - r.R;
      if (d > -0.2 && d < 3 && !r.res)
        danger.push({ id: r, left: Math.max(0, (d - 0.4) / r.v), red: r.red, x: r.x, z: r.z, r: 9, sh: { t: 'ring' } });
    }
    danger.sort((a, b) => a.left - b.left);
    for (const d of danger) {
      if (seen.has(d.id)) continue;
      seen.add(d.id);
      if (R() < S.miss * (d.sh.t === 'ring' || d.sh.t === 'shot' ? 0.7 : 1)) continue;
      if (hold && R() < S.greed) continue;
      let red = d.red;
      if (R() < S.mix) red = !red;
      const lead = red ? 0.13 : 0.075,
        at = t + Math.max(S.react * 0.9 - (sim.glint - d.left), d.left - lead) + (R() + R() - 1) * S.slop * 1.5;
      // cut it off, if there is something to cut it off with
      if (d.e && hold && R() < S.first && q.b) {
        const D = DRAWS[q.b.k].s,
          far = D.sh.len || D.sh.r;
        if (hyp(d.e.x - p.x, d.e.z - p.z) - d.e.r < far && q.plant + d.left - 0.12 > sim.plStill) {
          hold.until = t + Math.max(0.02, Math.min(d.left - 0.11, sim.plStill - q.plant + 0.03));
          hold.sure = 1;
          continue;
        }
      }
      if (!plan || at < plan.at) plan = { at, red, d };
    }
    if (seen.size > 90) seen = new Set([...seen].slice(-40));
    if (plan && t >= plan.at) {
      const d = plan.d;
      plan = null;
      hold = null;
      if (d.red || (R() < 0.04 && p.dash)) {
        // over it, or out of it
        const out =
            d.sh.t === 'line' ? d.a0 + (wrap(ang(p.x - d.x, p.z - d.z) - d.a0) >= 0 ? 1 : -1) * 1.57 : ang(p.x - d.x, p.z - d.z),
          edge = Math.min(1, hyp(p.x / sim.A.x, p.z / sim.A.z));
        i.dash = 1;
        i.dashTo = edge > 0.8 && d.sh.t !== 'line' ? ang(d.x - p.x, d.z - p.z) : out;
        return i;
      }
      i.guardP = 1;
      guard = t + 0.12;
      i.guard = true;
      return i;
    }
    if (still > t) return i;
    if (R() < S.dither / 60) still = t + 0.3 + R();
    if (!T) return i;
    const d = hyp(T.x - p.x, T.z - p.z) || 1,
      to = ang(T.x - p.x, T.z - p.z),
      br = sim.enemies.find((e) => e.st === 'broken' && !e.bit),
      go = (a, k = 1) => ((i.mx = Math.sin(a) * k), (i.mz = Math.cos(a) * k));
    // ---- do it up
    if (q.cutT < wasCut && q.cutT < 0.05) clickAt = R() < S.click ? t + 0.24 + (R() + R() - 1) * S.slop * 2.2 : 0;
    wasCut = q.cutT;
    if (clickAt && t >= clickAt && !hold) {
      clickAt = 0;
      if (sim.plSeams().length) return ((i.tech = 1), i);
    }
    if (hold) {
      i.atkH = true;
      i.aim = to;
      const D = q.b ? DRAWS[q.b.k] : null,
        far = D ? (hold.s ? D.s.sh.len || D.s.sh.r + (D.s.sh.at || 0) + (D.s.go || 0) * 0.2 : D.q.sh.len || D.q.sh.r) : 3;
      if (t >= hold.until && (hold.sure || d - T.r < far + 1.2 || t > hold.until + 1.2)) {
        i.atkH = false;
        hold = null;
        next = t + 0.12;
      }
      return i;
    }
    if (br && R() < S.take) {
      const a = ang(br.x - p.x, br.z - p.z),
        e = hyp(br.x - p.x, br.z - p.z) - br.r;
      go(a);
      if (e < 3.2 && t > next) ((i.atk = 1), (i.aim = a), (next = t + 0.3));
      return i;
    }
    const busy = danger.length || (T.atk && T.st === 'pre');
    if (q.b && t > next && p.st === 'free') {
      const D = DRAWS[q.b.k],
        far = D.s.sh.len || D.s.sh.r + (D.s.sh.at || 0),
        rest = !sim.enemies.some((e) => e.atk && e.st !== 'rec' && hyp(e.x - p.x, e.z - p.z) < 6);
      if (d - T.r < far + 0.6 && (rest || R() < S.greed * 0.06)) {
        const s = R() < S.still;
        i.atk = 1;
        i.atkH = s;
        i.aim = to;
        if (s) hold = { s, until: t + sim.plStill + 0.03 + R() * S.slop * 2 + (R() < S.first ? 0.5 : 0) };
        else next = t + 0.3;
        return i;
      }
    }
    if (!q.b && t > next && !busy && d - T.r < 3.1 && (T.st === 'idle' || T.st === 'rec')) {
      i.atk = 1;
      i.aim = to;
      next = t + 0.35 + R() * 0.7;
      if (sim.plKept() && R() < S.still) {
        i.atkH = true;
        hold = { s: 1, until: t + sim.plStill + 0.04 };
      }
      return i;
    }
    if (!q.b && q.knock <= 0 && t > next && R() < 0.01 && !busy) return ((i.tech = 1), (next = t + 0.4), i);
    // ---- where to stand: close enough to be swung at
    const want = q.b ? 3.2 : 2.7,
      side = (sim.t % 6 < 3 ? 1 : -1) * 1.45;
    if (d > want + 0.5) go(to);
    else if (d < want - 1.1) go(to + Math.PI, 0.7);
    else if (!busy) go(to + side, 0.45);
    // not off the edge
    if (hyp(p.x / sim.A.x, p.z / sim.A.z) > 0.86) go(ang(-p.x, -p.z), 0.8);
    return i;
  };
}
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// one fight. Gives back how it went
export function fight(sim, S, R, max = 240, each) {
  const h = hands(sim, S, R),
    ev = {},
    t0 = sim.t;
  while (['fight', 'idle'].includes(sim.state) && sim.t - t0 < max) {
    sim.step(h());
    for (const v of sim.ev) ((ev[v.k] = (ev[v.k] || 0) + 1), each && each(v));
    sim.ev = [];
  }
  return { won: sim.state === 'clear' || sim.state === 'choice', t: sim.t - t0, ev, state: sim.state };
}
// a whole climb, falling and getting up again as the page would. o: { skill, diff, led, choose: 'keep' | 'give' | 'mix', seed }
export function climb(o) {
  const R = rng(o.seed || 1),
    S = SKILL[o.skill || 'ok'],
    led = o.led || {},
    run = PR.newRun(R, led, o.diff || 'swim'),
    rec = { t: 0, deaths: 0, rooms: [], caught: {}, finds: 0, bosses: {}, gave: 0, ev: {}, stuck: 0, by: {} };
  let sim = PR.newSim(run, (R() * 1e9) | 0, led);
  if (sim.p.pell.last.pocket) PR.take(sim, PR.draft(R, sim.p.pell, !!sim.p.pell.last.pocket2, 1)[0].id);
  const go = (start, name) => {
    for (let n = 0; ; n++) {
      PR.snap(sim, run);
      if (n) {
        run.p.hp = run.p.max;
        sim = PR.newSim(run, (R() * 1e9) | 0, led);
      }
      PR.ease(sim, run.fell);
      start();
      if (o.onStart) o.onStart(sim, name);
      const r = fight(sim, S, R, 260, (v) => {
        if (v.k === 'parry' && v.b) rec.caught[v.b] = (rec.caught[v.b] || 0) + 1;
        if (v.k === 'dead' && sim.foe) rec.by[sim.foe.k] = (rec.by[sim.foe.k] || 0) + 1;
      });
      if (o.onEnd) o.onEnd(sim, r, name);
      for (const k in r.ev) rec.ev[k] = (rec.ev[k] || 0) + r.ev[k];
      rec.t += r.t;
      if (r.won) {
        rec.rooms.push([name, run.fell, r.t]);
        run.fell = 0;
        sim.mercy = 1;
        return true;
      }
      if (r.state !== 'dead') rec.stuck++;
      rec.deaths++;
      run.fell++;
      if (n > 14) return false;
    }
  };
  for (; run.floor <= PR.TOP; run.floor++) {
    for (run.room = 0; run.room < PR.rooms(run); run.room++) {
      if (run.floor === PR.TOP) {
        PR.newFloor(sim, run);
        sim.heal(999);
        continue;
      }
      if (PR.fights(run.door)) {
        if (!go(() => PR.enter(sim, run, R), `f${run.floor}`)) return { ...rec, done: 0, at: [run.floor, run.room] };
        PR.rest(sim);
        if (run.door === 'pl_stone') sim.p.whet++;
        else {
          const L = PR.draft(R, sim.p.pell, run.door === 'pl_crowd');
          const m = o.want && L.find((f) => o.want.includes(f.id));
          PR.take(sim, (m || L[(R() * L.length) | 0]).id);
          rec.finds++;
        }
      } else if (run.door === 'pl_line') (sim.heal(sim.p.max * 0.65), (run.lined = 1));
      else if (run.door === 'pl_box') {
        const K = Object.keys(DRAWS).filter((k) => !DRAWS[k].y);
        sim.p.pell.lend = K[(R() * K.length) | 0];
        run.lend = 4;
        run.boxed = 1;
      } else if (run.door === 'pl_knock')
        (PR.resolve(sim, run, ['heal', 'max20', 'find', 'whet'][(R() * 4) | 0], R), (run.knocked = 1));
      else if (run.door === 'pl_basket') (PR.resolve(sim, run, 'half', R), (run.mended = 1));
      if (run.room < PR.rooms(run) - 1) {
        const O = PR.offers(R, run, sim);
        run.door = sim.p.hp < sim.p.max * 0.45 && O.includes('pl_line') ? 'pl_line' : O[(R() * O.length) | 0];
      }
    }
    run.door = 'pl_stairs';
    if (!go(() => PR.enterMaster(sim, run), 'm_' + run.seats[run.floor])) return { ...rec, done: 0, at: [run.floor, 'm'] };
    const k = run.seats[run.floor],
      give = o.choose === 'give' || (o.choose !== 'keep' && R() < 0.5);
    give ? (PR.giveBack(sim, run, k), rec.gave++) : PR.keep(sim, run, k);
    PR.rest(sim);
  }
  run.floor = PR.TOP;
  sim.heal(999);
  const won = go(() => PR.enterMaster(sim, run, true), 'slimy');
  return { ...rec, done: won ? 1 : 0, run, sim, hp: sim.p.hp / sim.p.max };
}
export const life = (n = 1) => ({ deeds: { cut: 900 * n, heavy: 300 * n, parry: 120 * n, slip: 60 * n, tech: 60 * n, tech_reed: 20, tech_abbot: 12 }, blade: 'drowned', m: Object.fromEntries(Object.keys(MASTERS).map((k) => [k, { ate: 1, spared: 1 }])), lastHunt: { eaten: ['reed', 'abbot'] }, pellrun: { v: 1, n, won: n > 2 ? 1 : 0 } }); // prettier-ignore
void DT;
// node test/pellbot.mjs 12 swim            tables for all four kinds of hands
if (process.argv[1] && process.argv[1].endsWith('pellbot.mjs')) {
  const N = +process.argv[2] || 12,
    D = (process.argv[3] || 'swim').split(',');
  for (const diff of D)
    for (const skill of process.argv[4] ? process.argv[4].split(',') : Object.keys(SKILL)) {
      const L = Array.from({ length: N }, (_, i) =>
          climb({ skill, diff, seed: 1000 + i * 77, led: life(i % 3), choose: process.env.CHOOSE }),
        ),
        av = (f) => L.reduce((a, r) => a + f(r), 0) / N,
        M = {};
      for (const r of L)
        for (const [k, d, t] of r.rooms) {
          const q = (M[k] = M[k] || [0, 0, 0]);
          q[0]++;
          q[1] += d;
          q[2] += t;
        }
      console.log(`${diff} ${skill.padEnd(5)} done ${av((r) => r.done).toFixed(2)} min ${(av((r) => r.t) / 60).toFixed(1)} deaths ${av((r) => r.deaths).toFixed(1)} finds ${av((r) => r.finds).toFixed(1)} stuck ${av((r) => r.stuck).toFixed(2)} | catch ${av((r) => r.ev.parry || 0).toFixed(0)} draw ${av((r) => r.ev.pldraw || 0).toFixed(0)} click ${av((r) => r.ev.plclick || 0).toFixed(0)} first ${av((r) => r.ev.plfirst || 0).toFixed(0)} hurt ${av((r) => r.ev.hurt || 0).toFixed(0)} break ${av((r) => r.ev.break || 0).toFixed(0)} lash ${av((r) => r.ev.pllash || 0).toFixed(0)} slip ${av((r) => r.ev.slip || 0).toFixed(0)}`); // prettier-ignore
      console.log('   ' + Object.entries(M).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, q]) => `${k} ${(q[2] / q[0]).toFixed(0)}s/${(q[1] / q[0]).toFixed(2)}`).join('  ')); // prettier-ignore
    }
}
