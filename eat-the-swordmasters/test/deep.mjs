// Past the first ending, played by bots: every tide in order, the stair with no sword, and everything under the bottom step. No page.
import { part } from './lib.mjs';
import * as D from '../src/data.js';
import { offers } from '../src/run.js';
import { SPECIAL, FEAST, goalFor } from '../src/goals.js';
import { MAXTIDE, mendTide, reached } from '../src/tides.js';
import { NEWFIVE, LATER } from '../src/strangers.js';
import { CLUES, NEED, ready, DARKPOOLS, MIRROR, ENDCLUE } from '../src/below.js';
import { run as hunt, below, CNT } from './bot.mjs';
let bad = 0;
const ok = (n, v, m = '') => (v || bad++, console.log(v ? 'pass' : 'FAIL', n, m));
const rng = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
if (part('tides')) {
  // every tide in order. Better play still does better, all the way up
  const by = {};
  for (const sk of ['new', 'ok', 'good'])
    for (let t = 1; t <= MAXTIDE; t += sk === 'new' ? 5 : 1) {
      const rs = Array.from({ length: t === MAXTIDE ? 24 : 3 }, (_, i) =>
        hunt(sk, 'swim', i + 1, { tide: t, after: 1, hunts: 9, hardW: 1 }),
      ); // nobody gets up there without a name
      by[sk + t] = rs.reduce((a, r) => a + r.tries, 0) / rs.length;
      if (!rs.every((r) => r.done)) by.bad = sk + ' ' + t;
    }
  const t = MAXTIDE;
  ok(
    'bots climb every tide, and skill still pays on the last',
    !by.bad &&
      by['new' + t] > by['ok' + t] * 1.5 &&
      by['ok' + t] > by['good' + t] * 1.2 &&
      by['ok' + t] > 0.8 &&
      by['good' + t] < 1.4,
    `${by.bad || ''} tide ${t} deaths: new ${by['new' + t].toFixed(1)}, ok ${by['ok' + t].toFixed(1)}, good ${by['good' + t].toFixed(1)}`,
  );
  const bare = Array.from({ length: 6 }, (_, i) => hunt('good', 'swim', i + 1, { tide: 1, after: 1, bare: 1 }));
  ok(
    'the whole stair can be climbed with no sword',
    bare.every((r) => r.done),
    (bare.reduce((a, r) => a + r.tries, 0) / 6).toFixed(1) + ' deaths',
  );
}
if (part('under')) {
  // under the step
  const all = D.SEATS.slice(0, 4).flat(),
    R = {};
  for (const [n, home, ate] of [
    ['spared', all, []],
    ['ate', [], all],
  ])
    // prettier-ignore
    for (const sk of ['new', 'good']) {
      const rs = Array.from({ length: 12 }, (_, i) => below(sk, i + 1, home, ate));
      R[n + sk] = rs.reduce((a, r) => a + r.tries, 0) / 12;
      if (!rs.every((r) => r.done)) R.bad = n + sk;
    }
  ok(
    'bots reach the bottom and finish, whoever they ate',
    !R.bad && R.atenew > R.ategood + 0.5 && R.sparednew > R.sparedgood,
    JSON.stringify(R),
  );
  const T = mendTide(null);
  ok('the step stays shut until you have finished once and heard enough', !ready(T, {}) && !ready(T, { eater: 1 }) && !ready({ ...T, heard: Object.fromEntries(CLUES.map((k) => [k, 1])) }, {}) && ready({ ...T, heard: Object.fromEntries(CLUES.slice(0, NEED).map((k) => [k, 1])) }, { school: 1 })); // prettier-ignore
  const said =
    [DARKPOOLS, MIRROR, Object.values(ENDCLUE)].flat(3).join(' ') +
    JSON.stringify(LATER) +
    JSON.stringify(NEWFIVE) +
    JSON.stringify(FEAST);
  ok(
    'every clue is somewhere to be heard',
    CLUES.every(
      (k) =>
        k === 'place' ||
        k === 'pool' ||
        k === 'mirror' ||
        said.includes(`"${k}"`) ||
        Object.values(ENDCLUE).some((q) => q[0] === k),
    ),
    CLUES.filter((k) => !said.includes(k)).join(),
  );
  // a first hunt meets none of it
  const R1 = rng(6),
    seen = new Set();
  for (let i = 0; i < 900; i++) offers(R1, { met: [], pooled: 0, metNow: 0 }).forEach((k) => seen.add(k));
  ok(
    'a first hunt has no special rooms, no new faces and no tide',
    !Object.keys(SPECIAL).some((k) => seen.has(k)) && goalFor({ door: 'hunt', floor: 0 }, R1, []) === null,
  );
  const odd = [
    mendTide({ best: 99, met: { a: 1, b: { n: 1, fx: ['x'] } }, heard: 'yes' }),
    mendTide(4),
    mendTide('no'),
    mendTide([]),
  ];
  ok(
    'any old tide record can be read',
    odd[0].best === MAXTIDE &&
      !odd[0].met.a &&
      odd[0].met.b &&
      odd[1].best === 4 &&
      odd[2].best === 0 &&
      reached({ best: 2 }, 0) === 2,
  );
}
ok('every blow landed exactly when it said it would', !CNT.LATE, CNT.LATE || '');
process.exit(bad ? 1 : 0);
