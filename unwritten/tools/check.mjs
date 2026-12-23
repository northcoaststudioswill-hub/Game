// Runs the checks that live beside the thing they check: node tools/check.mjs [name ...]  (tools/checks/*.mjs)
// Each exports `name` and a default async ({ ev, page, assert }). Same page set-up as tools/regress.mjs, which runs
// them too. Exit code 1 if anything failed.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadChecks } from './checks/load.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const only = process.argv.slice(2), URL = 'file://' + resolve('index.html') + '?play';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
for (const C of await loadChecks()) {
  if (only.length && !only.includes(C.name)) continue;
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), page = await ctx.newPage(), errors = [], t0 = Date.now(); let err = null;
  page.on('pageerror', (e) => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 5).join(' | ')));
  try {
    await page.goto(URL);
    await Promise.race([page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }),
      new Promise((_, no) => page.on('pageerror', (e) => page.evaluate('!window.__game').then((x) => x && no(new Error('did not start: ' + e.message)), () => {})))]);
    await C.fn({ page, ev: (f, a) => page.evaluate(f, a), assert: (c, m) => { if (!c) throw new Error(m); } });
    if (errors.length) throw new Error('page error: ' + errors[0]);
  } catch (e) { err = e; }
  console.log(`${err ? 'FAIL' : 'ok  '} ${C.name} (${Math.round((Date.now() - t0) / 1000)}s)${err ? ': ' + String(err.message).slice(0, 900) + (errors.length ? ' | page: ' + errors[0] : '') : ''}`);
  if (err) failed++; await ctx.close();
}
await browser.close(); process.exit(failed ? 1 : 0);
