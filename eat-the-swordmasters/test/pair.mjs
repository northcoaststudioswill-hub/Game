// Two bots, one sand. The rules are fair to both sides, a parry is worth making, and every round ends.
import { ok } from './lib.mjs';
import { Pair } from '../src/pair.js';
import { BLADES } from '../src/data.js';
// guard: how often they see a cut coming; care: how long they wait between their own
function hand(R, S, o) {
  let next = 0,
    seen = null,
    plan = 0;
  return () => {
    const p = S.p,
      q = S.other.p,
      i = { mx: 0, mz: 0, aim: null },
      dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz);
    if (q.st === 'atk' && q.c !== seen && d < q.c.r + 1.4) {
      seen = q.c;
      if (R() < o.guard) plan = S.gt + q.c.pre - 0.07 + (R() - 0.5) * o.slop;
    }
    // a cut that has gone by and not landed yet is drawn in the air, and anybody can see that too
    for (const w of S.other.wlate)
      if (!w.seen && w.T - w.t < 0.3 && Math.hypot(p.x - w.x, p.z - w.z) < w.c.r + 0.5) {
        w.seen = 1;
        if (R() < o.guard) plan = S.gt + w.T - w.t - 0.07 + (R() - 0.5) * o.slop;
      }
    if (plan && S.gt >= plan) {
      plan = 0;
      if (R() < 0.8) return { ...i, guardP: 1, guard: 1 };
      return { ...i, dash: 1, mx: -dz, mz: dx };
    }
    if (d > 2.1) ((i.mx = dx / d), (i.mz = dz / d));
    if (d < 3.2 && S.gt > next && (!plan || S.e.st === 'broken')) {
      i.atk = 1;
      next = S.gt + (R() < 0.6 ? 0.16 : o.care * (0.5 + R()));
    }
    return i;
  };
}
function bout(seed, a, b, blades) {
  let s = seed * 7919 + 1;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
    P = new Pair({ seed, blades }),
    H = [hand(R, P.S[0], a), hand(R, P.S[1], b)],
    N = { parry: 0, bite: 0, break: 0, hurt: 0 };
  while (!P.over && P.t < 120) {
    P.step(H[0](), H[1]());
    for (const q of P.S) {
      for (const v of q.ev) if (v.k in N) N[v.k]++;
      q.ev = [];
    }
  }
  return { who: P.over ? P.who : null, t: P.t, N, P };
}
const same = { guard: 0.55, slop: 0.1, care: 0.8 },
  sharp = { guard: 0.8, slop: 0.04, care: 0.8 },
  rash = { guard: 0.2, slop: 0.12, care: 0.4 },
  L = Array.from({ length: 400 }, (_, i) => bout(i + 1, same, same)),
  w = L.filter((r) => r.who === 0).length / L.filter((r) => r.who >= 0).length,
  t = L.map((r) => r.t).sort((a, b) => a - b),
  sumOf = (k) => L.reduce((a, r) => a + r.N[k], 0) / L.length;
ok(
  'every round ends',
  L.every((r) => r.who !== null),
);
ok('neither side of the sand is luckier', Math.abs(w - 0.5) < 0.08, w.toFixed(2));
ok('rounds are short', t[200] > 6 && t[200] < 40 && t[399] < 100, `middle ${t[200].toFixed(0)}s, longest ${t[399].toFixed(0)}s`);
ok('everything happens: parries, falls, bites', sumOf('parry') > 0.6 && sumOf('break') > 0.2 && sumOf('bite') > 0.1, ['parry', 'break', 'bite', 'hurt'].map((k) => k + ' ' + sumOf(k).toFixed(1)).join(', ')); // prettier-ignore
const v = (a, b, bl) => Array.from({ length: 200 }, (_, i) => bout(i + 900, a, b, bl).who).filter((q) => q === 0).length / 200;
ok(
  'better hands win',
  v(sharp, rash) > 0.65 && v(rash, sharp) < 0.35,
  `${v(sharp, rash)} against ${v(rash, sharp)} from the other side`,
);
const B = Object.keys(BLADES),
  tab = B.map((k) => [k, Math.round((v(same, same, [k, 'drowned']) + 1 - v(same, same, ['drowned', k])) * 50)]);
ok('no sword is hopeless and none is certain', tab.every(([, q]) => q > 14 && q < 86), tab.map((q) => q.join(' ')).join('%, ') + '%'); // prettier-ignore
{
  // the same presses, the same round
  const P = [1, 2].map(() => bout(77, same, same).P.S.map((s) => [s.p.x, s.p.hp, s.post]));
  ok('and it is as exact as everything else', JSON.stringify(P[0]) === JSON.stringify(P[1]));
}
