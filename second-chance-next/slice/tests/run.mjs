/* node tests/run.mjs [--logic | --smoke] [--mine=people] [name...]
   Logic tests are tests/logic/*.test.mjs and src/<department>/tests/*.test.mjs, on Node's own runner. Add a file and it runs.
   Smoke tests are tests/smoke/*.smoke.mjs and src/<department>/tests/*.smoke.mjs: export default async ({ open, base, ok, shot }) => {}. One browser, one after another. */
import path from 'node:path'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import { ROOT, walk, scratch } from '../tools/scan.mjs'; import { mineRoot } from '../tools/mine.mjs';
const args = process.argv.slice(2), flag = n => args.some(a => a === '--' + n), mine = (args.find(a => a.startsWith('--mine=')) || '').slice(7), names = args.filter(a => a[0] !== '-'), root = mine ? mineRoot(mine) : ROOT, t0 = performance.now(); let bad = 0;
const find = end => ['tests', 'src'].flatMap(d => walk(path.join(root, d))).filter(f => f.endsWith(end) && (!names.length || names.some(n => f.includes(n))));
if (!flag('smoke')) { const f = find('.test.mjs'); if (f.length) { const r = spawnSync(process.execPath, ['--expose-gc', '--max-semi-space-size=64', '--test', '--test-reporter=' + (names.length ? 'spec' : 'dot'), ...f], { cwd: root, stdio: 'inherit' }); if (r.status) bad++; console.log(`logic: ${f.length} files, ${r.status ? 'FAILED' : 'passed'}, ${((performance.now() - t0) / 1000).toFixed(1)} s`); } }
if (!flag('logic') && !(bad && !names.length)) {
  const { build } = await import('../build.mjs'), { serve } = await import('../serve.mjs'), { openBrowser } = await import('./lib/browser.mjs'), files = find('.smoke.mjs'); const { dist } = await build({ mine, quiet: true, out: scratch('test') }), s = await serve(dist), base = `http://127.0.0.1:${s.port}`, out = path.join(ROOT, 'tests/out'); fs.mkdirSync(out, { recursive: true }); const b = await openBrowser();
  for (const f of files) { const t = performance.now(), wrong = [], pages = [], ok = (v, m) => { if (!v) wrong.push(m); }, open = async (q = '', o) => { const p = await b.open(base + q, o); pages.push(p); return p; };
    try { await (await import(pathToFileURL(f))).default({ open, base, ok, root, shot: (p, n) => p.screenshot({ path: path.join(out, n + '.jpg'), quality: 88, type: 'jpeg' }) }); } catch (e) { wrong.push(e.stack || String(e)); } for (const p of pages) { for (const e of p.errors) wrong.push('page error: ' + e); await p.context().close(); }
    if (wrong.length) bad++; console.log(`${wrong.length ? 'FAILED' : 'ok    '} ${path.basename(f, '.smoke.mjs')}  ${((performance.now() - t) / 1000).toFixed(1)} s`); for (const w of [...new Set(wrong)].slice(0, 12)) console.log('       ' + w); }
  await b.close(); await s.close();
} else if (bad) console.log('browser tests skipped until the logic passes');
console.log(`${bad ? 'NOT GOOD' : 'all good'}, ${((performance.now() - t0) / 1000).toFixed(1)} s`); process.exit(bad ? 1 : 0);
