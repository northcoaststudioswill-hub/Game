#!/usr/bin/env node
/* The phone performance check from the command line: opens a game on a phone-sized screen, lets it run, and prints the
   estimate and the findings (kits/perf).
     node tests/perf_check.js <game folder or game.greybox.js> [--fix]   (--fix applies every fix and measures again) */
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2), FIXALL = args.includes('--fix'), arg = args.find((a) => !a.startsWith('--'));
if (!arg) { console.error('node tests/perf_check.js <game folder or game.greybox.js> [--fix]'); process.exit(2); }
const file = fs.statSync(arg).isDirectory() ? path.join(arg, 'game.greybox.js') : arg;
const m = fs.readFileSync(file, 'utf8').match(/window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
if (!m) { console.error(file + ': not a game file'); process.exit(2); }
const game = JSON.parse(m[1]); game.modules = Object.assign({}, game.modules, { menus: false });
const show = (r) => {
  console.log('  ≈ ' + r.phoneFps + ' fps on a phone (frame ≈ ' + r.frameMs + ' ms: work ' + r.cpuMs + ', drawing ' + r.gpuMs + ')');
  const c = r.counts; console.log('  draws ' + c.draws + ', triangles ' + Math.round(c.triangles / 1000) + 'k, lights ' + c.pointLights + ', shadow casters ' + c.casters + ', characters ' + c.characters + ' (' + c.skinned + ' skinned), pieces ' + c.pieces);
  console.log('  heaviest parts here: ' + Object.entries(r.parts).sort((a, b) => b[1] - a[1]).slice(0, 4).map((q) => q[0] + ' ' + q[1] + ' ms').join(', '));
  for (const f of r.findings) console.log('  ' + f.level.toUpperCase().padEnd(5) + ' ' + f.text + (f.fix ? '  [fix: ' + f.fix + ']' : ''));
};
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(Object.assign({}, devices['iPhone 13 landscape'])), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((g) => { Object.defineProperty(window, 'GREYBOX_GAME', { get: () => g, set: () => {} }); }, game);
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await p.waitForFunction(() => window.greybox && window.greybox.kit && window.greybox.kit.perfCheck, null, { timeout: 15000 });
  await p.evaluate(() => greybox.test.step(60, { render: true }));
  const r = await p.evaluate(() => greybox.kit.perfCheck());
  console.log((game.title || 'game') + ':'); show(r);
  if (FIXALL) {
    const r2 = await p.evaluate((ids) => { for (const id of ids) greybox.kit.perfFix(id); greybox.test.step(30, { render: true }); return greybox.kit.perfCheck(); }, r.findings.filter((f) => f.fix).map((f) => f.id));
    console.log('after the fixes:'); show(r2);
  }
  for (const e of errs.slice(0, 5)) console.log('  PAGE ERROR ' + e);
  await b.close();
})();
