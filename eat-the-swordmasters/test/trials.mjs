// Every trial, by bots: beaten at its first mark by an ordinary one, and each of its marks shown to be possible by a very good one.
// usage: node test/trials.mjs [tries for the best] [one trial]
import { ok } from './lib.mjs';
import { bot, SKILL } from './bot.mjs';
import { TRIALS, startOf, result, marksOf } from '../src/trials.js';
import { open, advance, mendStart } from '../src/replay.js';
import { mendTwists } from '../src/ring.js';
const deep = +process.argv[2] || 160,
  only = process.argv[3];
// somebody who has done nothing else for years
export const BEST = { react: 0.13, slop: 0.007, miss: 0, greed: 0, aps: 5 };
// how a careful person goes about a trial with rules of its own. What each needs is what its line of text says
const HOW = {
  five: { sit: 1 }, red: { sit: 1 }, plates: { eat: 1 }, slow: { sit: 1 }, sender: { sit: 1 }, polite: {}, judge: { few: 1 }, rooted: {},
  touch: { few: 2 }, arts: { art: 1 }, weather: { sit: 1 }, timer: { eat: 1 }, matinee: {}, nogold: { dash: 1 }, nothurt: { dash: 1 }, one: { careful: 1 }, nobody: { careful: 1 },
}; // prettier-ignore
export function fight(id, skill, n, seed = 0) {
  let s = n * 7919 + 13;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
    o = open(startOf(id)),
    sim = o.sim,
    H = HOW[id] || {},
    b = bot(sim, { ...skill, ...(H.careful ? { greed: 0 } : {}) }, R),
    p = sim.p;
  void seed;
  let k = 0;
  while (sim.won === null && k++ < 60 * 240) {
    const i = b(),
      T = sim.target();
    // red that would land on somebody with no better idea is walked out of; parry-only people do not swing at a wall
    if (sim.R.noguard && i.guardP) ((i.dash = 1), (i.guardP = 0), (i.mx = Math.sin(k)), (i.mz = Math.cos(k)));
    // straight at it: that is what going through means
    if (i.dash && T && (sim.R.red || sim.R.noguard)) {
      const e = sim.enemies.find((q) => q.atk && q.st === 'glint') || T;
      i.mx = e.x - p.x;
      i.mz = e.z - p.z;
    }
    if (H.few === 2 && T && T.st !== 'broken' && !(p.parryAt > sim.gt - 0.4)) i.atk = 0;
    if (H.few === 1 && T && T.st !== 'broken' && !(p.poised && T.st !== 'idle' && T.st !== 'glint' && T.st !== 'pre')) i.atk = 0;
    if (H.few && !i.dash && !i.guardP && p.lesson.toad && T && Math.hypot(T.x - p.x, T.z - p.z) < T.r + 2.4) i.mx = i.mz = 0;
    if (H.sit) i.atk = 0;
    if (H.eat && skill.react < 0.15 && T && T.st !== 'broken' && T.hp < 24) i.atk = 0;
    if (H.art && p.meter >= 1 && k % 20 === 0) i.tech = 1;
    if (H.careful && T && T.st !== 'broken' && (T.st === 'pre' || T.st === 'glint' || (T.st === 'idle' && T.cool < 0.25)))
      i.atk = 0;
    if (sim.R.shut && T && T.st !== 'broken' && !p.mut.streak) i.atk = 0;
    advance(o, i);
  }
  return result(sim);
}
if (process.argv[1].endsWith('trials.mjs')) {
  const rows = [];
  let easy = 0;
  for (const t of TRIALS) {
    if (only && t.id !== only) continue;
    const st = startOf(t.id);
    ok(`${t.id} is written properly`, st && JSON.stringify(mendTwists(t.tw)) === JSON.stringify(mendTwists(JSON.parse(JSON.stringify(t.tw)))) && Object.keys(mendTwists(t.tw)).length === Object.keys(t.tw).length && t.marks.length === 3); // prettier-ignore
    const rate = (sk, n) => {
      let w = 0;
      for (let i = 0; i < n; i++) w += fight(t.id, sk, i).won;
      return Math.round((w / n) * 100);
    };
    const row = { id: t.id, new: rate(SKILL.new, 16), ok: rate(SKILL.ok, 16), good: rate(SKILL.good, 16) },
      m = [0, 0, 0];
    const spread = {};
    let time = 0,
      won = 0,
      i = 0;
    for (; i < deep && (i < 12 || m.some((v) => !v)); i++) {
      const r = fight(t.id, { ...BEST, aps: 3 + (i % 5) * 0.7, slop: 0.004 + (i % 3) * 0.006 }, i + 100);
      marksOf(t.id, r).forEach((v, j) => (m[j] += v));
      if (r.won) {
        time += r.t;
        won++;
        for (const k of ['hurt', 'streak', 'broke', 'both', 'art', 'cut', 'parry', 'slip', 'guard', 'eat', 'dash'])
          spread[k] = [Math.min(spread[k]?.[0] ?? 1e9, r[k]), Math.max(spread[k]?.[1] ?? 0, r[k])];
      }
    }
    Object.assign(row, {
      best: Math.round((won / i) * 100),
      second: m[1],
      third: m[2],
      of: i,
      secs: Math.round(time / Math.max(1, won)),
    });
    rows.push(row);
    easy += row.good;
    ok(
      `${t.id} can be beaten, and all of it`,
      (row.new || row.ok || row.good || row.best) && m.every(Boolean),
      JSON.stringify(row) + (m.every(Boolean) ? '' : JSON.stringify(spread)),
    );
  }
  if (!only) {
    const by = [0, 1, 2, 3, 4, 5].map((r) => TRIALS.filter((t) => t.row === r).map((t) => rows.find((q) => q.id === t.id)));
    const mean = (L, k) => Math.round(L.reduce((a, q) => a + q[k], 0) / L.length);
    const M = by.map((L) => ({ new: mean(L, 'new'), ok: mean(L, 'ok'), good: mean(L, 'good'), best: mean(L, 'best') }));
    ok('they get harder, row by row, and start gently', M[0].new >= 70 && M[5].good < 50 && M[0].ok > M[1].ok && M[2].ok > M[4].ok && M[3].ok > M[5].ok && M[4].best > M[5].best, M.map((m) => `${m.new}/${m.ok}/${m.good}/${m.best}`).join('  ')); // prettier-ignore
  }
}
