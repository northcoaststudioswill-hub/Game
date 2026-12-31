/* node tools/sculpt/look.mjs <pictures.mjs> [out folder]      pictures of figures, many from one page.
   The file exports default [{ at: 'room=people&who=dez' (the page), w, h, name, do: 'javascript run in the page before the picture', cam: { at, look, fov } }] ;
   pictures with the same "at" share a page, so they are quick. Uses the same copy as try.mjs. */
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { copy } from './try.mjs';
const list = (await import(pathToFileURL(path.resolve(process.argv[2])))).default, out = path.resolve(process.argv[3] || 'tests/out'), dir = copy(); fs.mkdirSync(out, { recursive: true });
const { build } = await import(pathToFileURL(path.join(dir, 'build.mjs'))), { serve } = await import(pathToFileURL(path.join(dir, 'serve.mjs'))), { openBrowser } = await import(pathToFileURL(path.join(dir, 'tests/lib/browser.mjs')));
const { dist } = await build({ dev: true, quiet: true }), s = await serve(dist), b = await openBrowser(); let at = null, p = null;
for (const q of list) {
  if (q.at !== at) { if (p) { for (const e of p.errors.slice(0, 3)) console.log('  ! ' + e.slice(0, 400)); await p.context().close(); } at = q.at; p = await b.open(`http://127.0.0.1:${s.port}/?manual&fresh&tier=high&${at}`, { w: q.w || 800, h: q.h || 800 }); await p.waitForTimeout(400); }
  try { await p.setViewportSize({ width: q.w || 800, height: q.h || 800 }); const r = await p.evaluate(async q => { const g = SCN.game, F = n => g.people.get(n || 'dez'), step = s => SCN.game.loop.step(s, false); g.loop.manual = true; if (q.do) { const r = await (0, eval)('(async (g, F, step, q) => {' + q.do + '})')(g, F, step, q); if (r !== undefined) return JSON.stringify(r); } SCN.shot({ ui: false, grain: false, ...(q.tier ? { tier: q.tier } : {}), scale: 1, ...(q.cam ? { cam: q.cam } : {}) }); SCN.step(1 / 60); }, q); if (r) console.log(q.name, r); await p.waitForTimeout(60); await p.screenshot({ path: path.join(out, q.name + '.jpg'), type: 'jpeg', quality: 90 }); } catch (e) { console.log(q.name, 'FAILED', String(e).slice(0, 500)); }
}
if (p) for (const e of p.errors.slice(0, 3)) console.log('  ! ' + e.slice(0, 400)); await b.close(); await s.close();
