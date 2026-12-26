// const g = await openGame({level:'mesas', q:'low'}); await g.run(2, {move:{x:0,y:1}}); await g.shot('Moss-start'); await g.close()
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), shots = path.join(here, '../team/shots');
const SLOTS = 2, lock0 = i => `/tmp/skytide-slot-${i}`, COUNTS = 4, lock1 = i => `/tmp/skytide-count-${i}`;   // four counts in plain node in the whole house, too (Hana, 07:59)
let counting = false;
async function slot(lock = lock0, SL = SLOTS, what = 'a browser slot') {
  // who came first goes first (Hana, 19:52): a ticket with the time; the dead ones are thrown away
  const kind = lock(0).replace(/^.*skytide-/, '').replace(/-0$/, ''), dir = '/tmp', mine = `skytide-wait-${kind}-${Date.now()}-${process.pid}`, give = () => fs.rmSync(`${dir}/${mine}`, { force: true }); fs.writeFileSync(`${dir}/${mine}`, ''); process.on('exit', give);
  const first = () => { for (const f of fs.readdirSync(dir).filter(f => f.startsWith(`skytide-wait-${kind}-`)).sort()) { if (f === mine) return true; try { process.kill(+f.split('-').pop(), 0); return false; } catch { fs.rmSync(`${dir}/${f}`, { force: true }); } } return true; };
  for (let n = 0; ; n++) {
    if (first()) for (let i = 0; i < SL; i++) {
      try { fs.writeFileSync(lock(i), String(process.pid), { flag: 'wx' }); give(); return i; } catch {
        try { const pid = +fs.readFileSync(lock(i), 'utf8'); if (pid) process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') { const d = lock(i) + '.' + process.pid; try { fs.renameSync(lock(i), d); /* did I take away a living one that came in between? then back with it */ const p = +fs.readFileSync(d, 'utf8'); let alive = false; try { process.kill(p, 0); alive = true; } catch { } if (alive) try { fs.linkSync(d, lock(i)); } catch { } fs.rmSync(d, { force: true }); } catch { } } }
      }
    }
    if (n === 20) console.log('waiting for ' + what + '...'); await new Promise(r => setTimeout(r, 500));
  }
}
export async function openGame({ level, q = 'low', w = 960, h = 540, params = '', live = false, touch = false } = {}) {
  if (process.env.NODE && !counting) { counting = true; const c = await slot(lock1, COUNTS, 'a count slot'); process.on('exit', () => fs.rmSync(lock1(c), { force: true })); }
  if (process.env.NODE) return (await import('./nodegame.mjs')).openGame({ level, w, h, params });   // no browser, no pictures: only counting (Tess)
  const s = process.env.FIRST ? 9 : await slot(), free = () => fs.rmSync(lock0(s), { force: true }); process.on('exit', free);
  const srv = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const logs = []; page.on('console', m => { if (m.type() !== 'log' && !/GPU stall|swiftshader/i.test(m.text())) logs.push(`${m.type()}: ${m.text()}`); }); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', r => logs.push('failed: ' + r.url())); page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) logs.push(r.status() + ' ' + r.url()); });
  // ONE=/path/skytide.html: the test runs against the finished one-file build instead of the tree. Whatever it still asks the server for is a fault, except modules a test itself imports (Echo)
  if (process.env.ONE) { const own = new Set((process.env.OWN || '').split(',').filter(Boolean)); await page.route(u => u.hostname === 'localhost', r => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(process.env.ONE) }); if (/favicon/.test(u.pathname) || own.has(u.pathname)) return r.continue(); logs.push('NOT IN THE FILE: ' + u.pathname); return r.abort(); }); }
  await page.goto(`http://localhost:${srv.port}/?${live ? '' : 'test=1&'}${level ? 'level=' + level + '&' : ''}q=${q}${params ? '&' + params : ''}`);
  await page.waitForFunction(() => window.G?.booted || window.G?.errors?.length, null, { timeout: 90000 }).catch(() => logs.push('BOOT TIMEOUT'));
  return {
    page, logs, eval: (f, a) => page.evaluate(f, a),
    run: (sec, input = null) => page.evaluate(([s, i]) => G.test.run(s, i), [sec, input]),
    state: () => page.evaluate(() => ({ p: G.player.pos.toArray().map(v => +v.toFixed(2)), v: G.player.vel.toArray().map(v => +v.toFixed(2)), st: G.player.state, gr: G.player.grounded, hp: G.player.health, game: G.game.state, stats: G.game.stats })),
    async shot(name) { if (!live) await page.evaluate(() => G.test.draw()); const f = path.join(shots, name + '.png'); await page.screenshot({ path: f }); return f; },
    async close() { await browser.close(); srv.close(); free(); if (logs.length) console.log('PAGE LOG:\n' + [...new Set(logs)].slice(0, 25).join('\n')); },
  };
}
