// The long table, eaten by bots: it gets harder all the way, better players get further, and it always ends.
// usage: node test/table.mjs [sittings]
import { ok } from './lib.mjs';
import { bot, SKILL } from './bot.mjs';
import { BEST } from './trials.mjs';
import { open, advance } from '../src/replay.js';
import { sit, course, served, heat, mendTable, isMaster, ODDS } from '../src/table.js';
const N = +process.argv[2] || 30;
function meal(skill, seed, cap = 80) {
  let s = seed * 7919 + 13;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let T = sit({ seed: seed * 977 + 5, blade: ['drowned', 'needle', 'penance', 'pair', 'wick'][seed % 5] }),
    secs = 0,
    stuck = 0;
  while (T.n < cap) {
    // hungry people heal; everyone else takes what is worth most
    const V = { heal: T.p.hp < T.p.max * 0.55 ? 5 : 0, deep: 3, lesson: 2.4, art: 2, mut: 2, whet: 1.6, max: 1.8, charge: 1 },
      v = T.cards.map((c) => V[c.gift.k] - ODDS[c.odd].c * 0.4 + R()),
      i = v.indexOf(Math.max(...v)),
      st = course(T, i),
      o = open(st),
      b = bot(o.sim, skill, R);
    let k = 0;
    while (o.sim.won === null && k++ < 60 * 200) advance(o, b());
    secs += o.sim.gt;
    if (o.sim.won === null) stuck++;
    if (!o.sim.won) {
      T.last = [st.foes, st.tw, o.sim.gt, o.sim.S.parry, o.sim.S.hits];
      break;
    }
    // out to storage and back, as the page does
    const q = mendTable(JSON.parse(JSON.stringify(T)));
    if (!q || JSON.stringify(course(q, i)) !== JSON.stringify(st)) return { broke: 1 };
    T = served(q, i, o.sim);
  }
  return {
    n: T.n,
    tw: T.tw,
    last: T.last,
    secs,
    stuck,
    odd: T.odd,
    key: T.odd.join() + Object.keys(T.p.mut).slice(0, 3).join(),
  };
}
const all = {};
for (const [k, S, n] of [['new', SKILL.new, N], ['ok', SKILL.ok, N], ['good', SKILL.good, N], ['best', BEST, Math.ceil(N / 3)]]) all[k] = Array.from({ length: n }, (_, i) => meal(S, i + 1)); // prettier-ignore
const flat = Object.values(all).flat(),
  med = (L) => L.map((r) => r.n).sort((a, b) => a - b)[L.length >> 1],
  say = Object.entries(all).map(([k, L]) => `${k} ${Math.min(...L.map((r) => r.n))}/${med(L)}/${Math.max(...L.map((r) => r.n))} (${Math.round(L.reduce((a, r) => a + r.secs, 0) / L.length / 60 * 10) / 10} min)`).join('  '); // prettier-ignore
ok('a sitting can be put away and taken out again', !flat.some((r) => r.broke));
ok(
  'nobody eats for ever',
  flat.every((r) => r.n < 80),
  'fewest/middle/most courses: ' + say,
);
ok('nothing in it stops moving', !flat.some((r) => r.stuck), flat.filter((r) => r.stuck).length);
ok('better hands sit longer', med(all.new) < med(all.ok) && med(all.ok) < med(all.good) && med(all.good) <= med(all.best));
ok('a new player gets to the first master', all.new.filter((r) => r.n >= 2).length > all.new.length * 0.7);
let up = true;
for (let n = 1; n < 80; n++) if (heat(n + 1) - heat(n) < (n > 1 ? heat(n) - heat(n - 1) - 0.011 : 0)) up = false;
ok('each course is harder than the last, by more each time', up);
// how many who sit down to a course get up from it, for masters and for the rest
const live = (f) => {
  const L = [];
  for (let a = 1; a < 40; a += 6) {
    const c = [...all.ok, ...all.good, ...all.best],
      n = c.filter((r) => r.n >= a - 1).length,
      m = c.filter((r) => r.n >= a + 5).length;
    if (n > 7) L.push(m / n);
  }
  return f(L);
};
ok('fewer get through each stretch of it', live((L) => L.every((v, i) => !i || v <= L[i - 1] + 0.12)), live((L) => L.map((v) => Math.round(v * 100) + '%').join(' '))); // prettier-ignore
ok('no two sittings are alike', new Set(flat.map((r) => r.key)).size > flat.length * 0.85, `${new Set(flat.map((r) => r.key)).size} of ${flat.length}`); // prettier-ignore
void isMaster;
if (process.env.WHY) for (const k of ['good', 'best']) for (const r of all[k]) console.log(k, r.n, JSON.stringify(r.last));
