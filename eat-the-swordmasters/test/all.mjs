// node test/all.mjs            builds, then runs every check there is, one line each. Exits with 1 if anything failed
// node test/all.mjs ship ring  only those. `node test/all.mjs list` says what there is. 'ring:book' is one part of one
//   JOBS=4 how many at once (one for each processor, and one more, because they spend some of the time waiting)
//   SLOW=3 longer limits, for a machine that is busy with something else     STRICT=1 a flaky check is a failed one
//   SEED=7 the same random fuzzing as last time
// A long file is cut into parts that do not need each other (see part() in lib.mjs), and each runs by itself. Nothing is left out of any.
// Something that fails is run once more, alone. If it then passes it is called flaky, by name, at the end, and is not counted as passed.
import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'url';
const root = new URL('..', import.meta.url).pathname,
  t0 = Date.now(),
  SLOW = +(process.env.SLOW || 1),
  seed = +(process.env.SEED || (Date.now() % 9973) + 1);
// name, what to run, about how long it takes by itself in seconds (the long ones go first), and its parts, each with its own seconds
const T = [
  ['audio', ['test/audio.mjs'], 30],
  ['life', ['test/life.mjs'], { saves: 12, away: 9, long: 14 }],
  ['shore', ['test/shore.mjs'], { 'words,new': 4, 'day,gift': 9, 'phone,pad': 6 }],
  ['voices', ['test/voices.mjs'], 5],
  ['cost', ['test/cost.mjs', '--check'], 8],
  ['frame', ['test/frame.mjs', '10', '390x844,740x360', '--check'], 14],
  ['feel', ['test/feel.mjs'], { 'pace,table,pads': 4, cost: 8, marks: 8, hands: 45, same: 30 }],
  ['input', ['test/input.mjs'], { keys: 12, 'touch,pad': 10, 'cost,rates': 6 }],
  ['options', ['test/options.mjs'], { set: 5, 'keys,pad': 8, 'right,left': 6 }],
  ['fuzz', ['test/fuzz.mjs', String(14 * SLOW), String(seed)], 18],
  ['fuzz2', ['test/fuzz.mjs', String(14 * SLOW), String(seed + 1), 'coast'], 18],
  ['fuzz3', ['test/fuzz.mjs', String(14 * SLOW), String(seed + 2), 'upper'], 18],
  ['deep', ['test/deep.mjs'], { tides: 18, under: 6 }],
  ['depths', ['test/depths.mjs'], { before: 5, down: 14, rooms: 12 }],
  ['first', ['test/first.mjs'], { 'help,coach,map': 8, 'lesson,air': 40, stuck: 8, said: 25, touch: 30, shore: 45, fits: 20 }],
  ['names', ['node_modules/eslint/bin/eslint.js', 'src'], 3],
  ['rules', ['test/rules.mjs'], 6],
  ['forge', ['test/forge.mjs'], 9],
  ['colour', ['test/colour.mjs', '--check'], 1],
  ['budget', ['test/budget.mjs'], { load: 18, fight: 14 }],
  ['unfold', ['test/unfold.mjs'], 5],
  ['score', ['test/score.mjs'], 1],
  ['growth', ['test/growth.mjs'], { 'words,wants': 6, done: 12, 'twenty,talk': 12, ways: 8 }],
  ['held', ['test/held.mjs'], { stop: 40, stop2: 40, hands: 30, leave: 30, leave2: 30, fall: 40, over: 40, 'map,shore': 25, fits: 30, fits2: 50 }],
  ['home', ['test/home.mjs'], { 'lose,want': 16, end: 12, fits: 18 }],
  ['bots', ['test/bot.mjs', '8', '--check'], 8],
  ['hard', ['test/hard.mjs'], { rules: 10, able: 60, learning: 60 }],
  ['replay', ['test/replay.mjs', '500'], 14],
  ['trials', ['test/trials.mjs', '160'], 16],
  ['table', ['test/table.mjs', '90'], 30],
  ['pair', ['test/pair.mjs'], 7],
  ['ring', ['test/ring.mjs'], { first: 5, 'buttons,two': 14, trials: 10, same: 26, 'book,pictures,again': 13, phone: 10 }],
  ['road', ['test/road.mjs', '6'], 10],
  ['coast', ['test/coast.mjs'], { before: 7, map: 9, end: 9 }],
  ['hit', ['test/hit.mjs'], { duels: 40, page: 60, floor: 20, sound: 12 }],
  ['larder', ['test/larder.mjs'], { 'words,blows': 25, full: 45, 'new,half': 35, pages: 15, 'swords,choose': 35, 'hands,notes': 20, scenes: 40, leak: 35 }], // prettier-ignore
  ['kid', ['test/kid.mjs'], 6],
  ['kidpage', ['test/kidpage.mjs'], { home: 13, last: 11, saves: 9, phone: 9 }],
  ['wide', ['test/wide.mjs', '4'], 40],
  ['widepage', ['test/widepage.mjs'], 40],
  ['tale', ['test/tale.mjs'], 25],
  ['talepage', ['test/talepage.mjs'], 60],
  ['talesound', ['test/talesound.mjs'], 25],
  ['samples', ['test/samples.mjs'], 20],
  ['upper', ['test/upper.mjs', '9'], 60],
  ['uppage', ['test/upperpage.mjs'], 60],
  ['live', ['test/live.mjs'], 32],
  ['livepage', ['test/livepage.mjs'], { sky: 30, hidden: 30, shore: 30, evening: 40, light: 30, badly: 40 }],
  ['pell', ['test/pell.mjs', '6'], { 'tables,hands,things': 14, 'blades,badly': 24, tapes: 16, climbs: 60 }],
  ['pellpage', ['test/pellpage.mjs'], { find: 16, climb: 60, badly: 60, 'leave,home': 40, 'again,phone': 34 }],
  ['front', ['test/front.mjs'], { 'words,first': 30, 'hunt,saves': 30, 'ways,alone': 30, sizes: 60, odd: 20 }],
  ['passing', ['test/passing.mjs'], { rules: 3, page: 30, late: 30, life: 110 }],
  ['bugs', ['test/bugs.mjs'], { 'rules,said': 14, asked: 8, window: 10, looks: 16, sizes: 25, words: 25, files: 14, coast: 6 }],
  ['moments', ['test/moments.mjs', '40', String(seed)], 45],
  ['ship', ['test/ship.mjs'], { 'saves,front': 14, 'trouble,sizes': 18, pads: 6 }],
  ['pads', ['test/pads.mjs'], { edges: 14, lost: 14, odd: 16, layouts: 40, page: 60, page2: 60, two: 10 }],
  ['release', ['test/release.mjs'], 14],
  ['sofa', ['test/sofa.mjs'], { pages1: 30, pages2: 45, pages3: 60, pages4: 45, hunt: 40, spell: 35, words: 30, mash: 60, quiet: 25, far: 40 }],
  ['last', ['test/last.mjs'], { keys: 60, pad: 40, mouse: 60, sea: 40, thumb: 70, fits: 60, fits2: 70, fits3: 60 }],
  ['set', ['test/set.mjs'], { opts: 14, binds: 6, how: 20, yard: 60, ways: 16, books: 14, cards: 30, fits: 30 }],
]; // prettier-ignore
const asked = process.argv.slice(2);
if (asked[0] === 'list') {
  for (const [n, a, t] of T) console.log(n.padEnd(9), typeof t === 'number' ? '' : Object.keys(t).join(' | '), a[0]);
  process.exit();
}
const jobs = T.flatMap(([name, args, t]) => {
  if (typeof t === 'number') return !asked.length || asked.includes(name) ? [{ name, args, t }] : [];
  // ring, or ring:book, or ring:book,two
  const mine = asked.filter((a) => a.split(':')[0] === name);
  if (asked.length && !mine.length) return [];
  const some = mine.filter((a) => a.includes(':')).map((a) => a.split(':')[1]);
  return (some.length ? some : Object.keys(t)).map((p) => ({ name, args, part: p, t: t[p] || 20 }));
}).sort((a, b) => b.t - a.t);
if (!jobs.length) {
  console.log('FAIL nothing is called that. node test/all.mjs list');
  process.exit(1);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ets-')),
  live = new Set();
const run = (j, env = {}, quiet) =>
  new Promise((res) => {
    const limit = (j.t * 10 + 120) * SLOW, // only for something that has really stopped: a busy machine is not a fault
      t = Date.now(),
      c = spawn(process.execPath, j.args, { cwd: root, env: { ...process.env, ...env, ...(j.part ? { PART: j.part } : {}) } }),
      say = (j.name + (j.part ? ':' + j.part.split(',')[0] : '')).padEnd(14);
    live.add(c);
    let out = '',
      late = false;
    c.stdout.on('data', (d) => (out += d));
    c.stderr.on('data', (d) => (out += d));
    const k = setTimeout(() => ((late = true), c.kill('SIGKILL')), limit * 1000);
    c.on('close', (code) => {
      clearTimeout(k);
      live.delete(c);
      const L = out.split('\n').filter((l) => /^(pass|FAIL)/.test(l)),
        bad = L.filter((l) => l.startsWith('FAIL')).map((l) => l.slice(5));
      if (late) bad.push(`still going after ${limit}s`);
      else if (code && !bad.length) bad.push('stopped: ' + out.trim().split('\n').slice(-12).join(' ').slice(0, 500));
      const lines = [...L.filter((l) => l.startsWith('pass')).map((l) => 'pass ' + say + l.slice(5)), ...bad.map((b) => 'FAIL ' + say + b)];
      if (!quiet) lines.forEach((l) => console.log(l));
      res({ ...j, say, bad, n: L.filter((l) => l.startsWith('pass')).length, s: (Date.now() - t) / 1000 });
    });
  }); // prettier-ignore
process.on('SIGINT', () => (live.forEach((c) => c.kill('SIGKILL')), process.exit(1)));
// builds into its own folder, so dist/ is left alone and two copies can run at once
const built = await run({ name: 'build', args: ['build.mjs', tmp], t: 5 });
if (built.bad.length) process.exit(1);
const env = { GAME: pathToFileURL(path.join(tmp, 'index.html')).href },
  done = [],
  left = jobs.slice(),
  N = +(process.env.JOBS || Math.max(2, os.cpus().length + 1));
await Promise.all(
  Array.from({ length: N }, async () => {
    for (let j; (j = left.shift());) done.push(await run(j, env));
  }),
);
// was it the check, or was it the crowd?
const flaky = [];
let failed = 0,
  passed = 0;
for (const d of done) {
  passed += d.n;
  if (!d.bad.length) continue;
  const again = await run(d, env, true);
  if (again.bad.length) {
    failed += again.bad.length;
    again.bad.forEach((b) => console.log('FAIL ' + d.say + 'both times: ' + b));
  } else flaky.push(...d.bad.map((b) => d.say.trim() + ' ' + b));
}
fs.rmSync(tmp, { recursive: true, force: true });
const by = {};
done.forEach((d) => (by[d.name] = (by[d.name] || 0) + d.s));
console.log(`\ntime by itself: ${done.sort((a, b) => b.s - a.s).slice(0, 12).map((d) => `${d.say.trim()} ${d.s.toFixed(0)}s`).join(', ')}`); // prettier-ignore
flaky.forEach((f) => console.log('FLAKY failed once and then passed by itself: ' + f));
const bad = failed || (process.env.STRICT && flaky.length);
console.log(
  `${bad ? 'FAIL' : 'pass'} all: ${passed} passed, ${failed} failed, ${flaky.length} flaky, in ${((Date.now() - t0) / 1000).toFixed(0)}s with ${N} at once`,
);
process.exit(bad ? 1 : 0);
