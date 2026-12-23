// node test/all.mjs: builds, then runs every check, three at a time, one line each. Exits with 1 if anything failed. About a minute.
import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'url';
// SLOW=4 gives everything four times as long, for a machine that is busy with other things
const root = new URL('..', import.meta.url).pathname,
  t0 = Date.now(),
  SLOW = +(process.env.SLOW || 1), // SLOW=3 on a machine that is busy with something else
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ets-'));
const run = (name, args, limit, env = {}) =>
  new Promise((res) => {
    limit *= +process.env.SLOW || 1;
    const t = Date.now(),
      c = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env } });
    let out = '',
      late = false;
    c.stdout.on('data', (d) => (out += d));
    c.stderr.on('data', (d) => (out += d));
    const k = setTimeout(() => ((late = true), c.kill('SIGKILL')), limit * SLOW * 1000);
    c.on('close', (code) => {
      clearTimeout(k);
      const s = ((Date.now() - t) / 1000).toFixed(0) + 's',
        L = out.split('\n').filter((l) => /^(pass|FAIL)/.test(l));
      L.forEach((l) => console.log(l.slice(0, 4), name.padEnd(9), l.slice(5)));
      const bad = L.filter((l) => l.startsWith('FAIL')).length,
        died = late || (code && !bad);
      if (died)
        console.log(
          'FAIL',
          name.padEnd(9),
          late ? `still going after ${limit * SLOW}s` : 'stopped: ' + out.trim().split('\n').slice(-12).join(' ').slice(0, 500),
        );
      res({ name, bad: bad + (died ? 1 : 0), n: L.length, s });
    });
  });
// builds into its own folder, so dist/ is left alone and two copies can run at once
const built = await run('build', ['build.mjs', tmp], 30);
if (built.bad) process.exit(1);
const env = { GAME: pathToFileURL(path.join(tmp, 'index.html')).href },
  jobs = [
    ['audio', ['test/audio.mjs'], 130],
    ['life', ['test/life.mjs'], 150],
    ['shore', ['test/shore.mjs'], 90],
    ['voices', ['test/voices.mjs'], 40],
    ['cost', ['test/cost.mjs', '--check'], 40],
    ['frame', ['test/frame.mjs', '5', '390x844,740x360', '--check'], 60],
    ['feel', ['test/feel.mjs'], 10],
    ['input', ['test/input.mjs'], 60],
    ['options', ['test/options.mjs'], 60],
    ['fuzz', ['test/fuzz.mjs', String(14 * SLOW), String(process.argv[2] || (Date.now() % 9973) + 1)], 60],
    ['fuzz2', ['test/fuzz.mjs', String(14 * SLOW), String((Date.now() % 9967) + 1), 'coast'], 60],
    ['deep', ['test/deep.mjs'], 110],
    ['depths', ['test/depths.mjs'], 90],
    ['wide', ['test/wide.mjs', '4'], 110],
    ['widepage', ['test/widepage.mjs'], 110],
    ['names', ['node_modules/eslint/bin/eslint.js', 'src'], 60],
    ['rules', ['test/rules.mjs'], 45],
    ['forge', ['test/forge.mjs'], 60],
    ['colour', ['test/colour.mjs', '--check'], 20],
    ['budget', ['test/budget.mjs'], 60],
    ['unfold', ['test/unfold.mjs'], 40],
    ['score', ['test/score.mjs'], 20],
    ['growth', ['test/growth.mjs'], 120],
    ['home', ['test/home.mjs'], 110],
    ['bots', ['test/bot.mjs', '8', '--check'], 40],
    ['replay', ['test/replay.mjs', '500'], 90],
    ['trials', ['test/trials.mjs', '160'], 120],
    ['table', ['test/table.mjs', '30'], 60],
    ['pair', ['test/pair.mjs'], 30],
    ['ring', ['test/ring.mjs'], 150],
    ['road', ['test/road.mjs', '6'], 110],
    ['coast', ['test/coast.mjs'], 200],
    ['tale', ['test/tale.mjs'], 60],
    ['talepage', ['test/talepage.mjs'], 150],
    ['talesound', ['test/talesound.mjs'], 60],
    ['samples', ['test/samples.mjs'], 60],
    ['kid', ['test/kid.mjs'], 60],
    ['kidpage', ['test/kidpage.mjs'], 150],
  ],
  done = [];
await Promise.all(
  [0, 1, 2].slice(SLOW > 1 ? 1 : 0).map(async () => {
    for (let j; (j = jobs.shift());) done.push(await run(...j, env));
  }),
);
fs.rmSync(tmp, { recursive: true, force: true });
const bad = done.reduce((a, d) => a + d.bad, 0),
  n = done.reduce((a, d) => a + d.n, 0);
console.log(
  `${bad ? 'FAIL' : 'pass'} all      ${n - bad} of ${n} checks in ${((Date.now() - t0) / 1000).toFixed(0)}s (${done.map((d) => d.name + ' ' + d.s).join(', ')})`,
);
process.exit(bad ? 1 : 0);
