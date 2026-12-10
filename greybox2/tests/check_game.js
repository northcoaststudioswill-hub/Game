#!/usr/bin/env node
/* Checks a game for problems before anyone plays it, and prints the report (kits/checker).
     node tests/check_game.js path/to/game-folder | path/to/game.greybox.js
   Exit code 1 when there are problems (errors), 0 otherwise. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const arg = process.argv[2];
if (!arg) { console.error('node tests/check_game.js <game folder or game.greybox.js>'); process.exit(2); }
const file = fs.statSync(arg).isDirectory() ? path.join(arg, 'game.greybox.js') : arg;
const text = fs.readFileSync(file, 'utf8'), m = text.match(/window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
if (!m) { console.error(file + ': not a game file'); process.exit(2); }
const game = JSON.parse(m[1]);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((g) => { Object.defineProperty(window, 'GREYBOX_GAME', { get: () => g, set: () => {} }); }, game);
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?boot=game');
  await p.waitForFunction(() => window.greybox && window.greybox.kit && window.greybox.kit.checkGame, null, { timeout: 15000 });
  await p.evaluate(() => greybox.test.step(30));
  const r = await p.evaluate(() => greybox.kit.checkGame());
  await b.close();
  const word = { error: 'PROBLEM', warn: 'CHECK  ', tip: 'TIP    ' };
  console.log((game.title || path.basename(path.dirname(file))) + ': ' + r.errors + ' problems, ' + r.warnings + ' to check, ' + r.tips + ' tips');
  for (const i of r.items) console.log('  ' + word[i.level] + ' ' + i.text);
  for (const e of errs) console.log('  PAGE ERROR ' + e);
  process.exit(r.errors || errs.length ? 1 : 0);
})();
