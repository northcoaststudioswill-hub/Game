// const g = await openGame({level:'mesas', q:'low'}); await g.run(2, {move:{x:0,y:1}}); await g.shot('Moss-start'); await g.close()
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), shots = path.join(here, '../team/shots');
const SLOTS = 4, lock = i => `/tmp/skytide-slot-${i}`;
async function slot() {
  for (let n = 0; ; n++) {
    for (let i = 0; i < SLOTS; i++) {
      try { fs.writeFileSync(lock(i), String(process.pid), { flag: 'wx' }); return i; } catch {
        try { const pid = +fs.readFileSync(lock(i), 'utf8'); if (pid) process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') fs.rmSync(lock(i), { force: true }); }
      }
    }
    if (n === 20) console.log('waiting for a browser slot...'); await new Promise(r => setTimeout(r, 500));
  }
}
export async function openGame({ level, z, day, at, sun, seed, q = 'low', w = 960, h = 540, params = '', live = false, touch = false, stub = {} } = {}) {
  const s = await slot(), free = () => fs.rmSync(lock(s), { force: true }); process.on('exit', free);
  const srv = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const logs = []; page.on('console', m => { if (m.type() !== 'log' && !/GPU stall|swiftshader/i.test(m.text())) logs.push(`${m.type()}: ${m.text()}`); }); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', r => logs.push('failed: ' + r.url())); page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) logs.push(r.status() + ' ' + r.url()); });
  for (const [f, body] of Object.entries(stub)) await page.route('**/src/' + f, r => r.fulfill({ contentType: 'text/javascript', body }));   // swap a module for a stand-in while its owner is mid-edit
  // ONE=/path/dead-stick.html: every test runs against the finished one-file build instead of the tree. Whatever it still asks the server for is a fault (only the bots may come from the tree)
  if (process.env.ONE) await page.route(u => u.hostname === 'localhost', r => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(process.env.ONE) }); if (/\/src\/run\/bot\.js$/.test(u.pathname)) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(here, '../game/src/run/bot.js'), 'utf8').replace("from 'three'", "from '/vendor/three.module.js'") }); if (/\/vendor\/three\.[a-z.]+$|\/src\/ui\/letter\.js$|favicon/.test(u.pathname)) return r.continue(); logs.push('NOT IN THE FILE: ' + u.pathname); return r.abort(); });
  await page.goto(`http://localhost:${srv.port}/?${live ? '' : 'test=1&'}${level ? 'level=' + level + '&' : ''}${z != null ? 'z=' + z + '&' : ''}${day ? 'day=' + day + '&' : ''}${at ? 'at=' + at + '&' : ''}${sun != null ? 'sun=' + sun + '&' : ''}${seed ? 'seed=' + seed + '&' : ''}q=${q}${params ? '&' + params : ''}`);
  await page.waitForFunction(() => window.G?.booted || window.G?.errors?.length, null, { timeout: 90000 }).catch(() => logs.push('BOOT TIMEOUT'));
  return {
    page, logs, eval: (f, a) => page.evaluate(f, a),
    run: (sec, input = null) => page.evaluate(([s, i]) => G.test.run(s, i), [sec, input]),
    state: () => page.evaluate(() => { const f = G.flight; return { pos: f.pos.toArray().map(v => +v.toFixed(1)), speed: +f.speed.toFixed(1), agl: +f.agl.toFixed(1), st: f.stateName, gain: +(f.gain || 0).toFixed(2), day: G.game.day, sun: +G.game.sun.toFixed(2), game: G.game.state }; }),
    async shot(name) { if (!live) await page.evaluate(() => G.test.draw()); const f = path.join(shots, name + '.png'); await page.screenshot({ path: f }); return f; },
    async close() { await browser.close(); srv.close(); free(); if (logs.length) console.log('PAGE LOG:\n' + [...new Set(logs)].slice(0, 25).join('\n')); },
  };
}
