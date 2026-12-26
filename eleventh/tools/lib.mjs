// const g = await openGame({ q: 'low', w: 640, h: 360 }); await g.run(2, { x: 0, y: 1, a: true }); await g.shot('Ada-tall'); await g.close()     input: stick (y > 0 = away from us) and the one button; a function t => input works through g.eval(() => G.test.run(...))
// NODE=1 in front: the same without a browser and without pictures.   ONE=/abs/longlegs.html: against the finished file.   live: true = the real clock, real listeners
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), shots = path.join(here, '../team/shots');
const SLOTS = 4 /* one lock for the whole house, all games */, lock = i => `/tmp/skytide-slot-${i}`;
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
  if (process.env.NODE) return (await import('./nodegame.mjs')).openGame({ params });   // no browser, only counting (Dov)
  const s = await slot(), free = () => fs.rmSync(lock(s), { force: true }); process.on('exit', free);
  const srv = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const logs = []; page.on('console', m => { if (m.type() !== 'log' && !/GPU stall|swiftshader/i.test(m.text()) && !(/404/.test(m.text()) && /\/src\/\w+\.js$/.test(m.location().url))) logs.push(`${m.type()}: ${m.text()}`); }); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const gone = u => /\/src\/[\w/]+\.js$/.test(u.split('?')[0]);   // a file that is not there yet is no fault: G.missing names it
  page.on('requestfailed', r => { if (!gone(r.url())) logs.push('failed: ' + r.url()); }); page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url()) && !gone(r.url())) logs.push(r.status() + ' ' + r.url()); });
  for (const [f, body] of Object.entries(stub)) await page.route('**/src/' + f, r => r.fulfill({ contentType: 'text/javascript', body }));   // swap a module for a stand-in while its owner is mid-edit
  // ONE=/path/file.html: the test runs against the finished one-file build. Whatever it still asks the server for is a fault (Echo)
  if (process.env.ONE) await page.route(u => u.hostname === 'localhost', r => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(process.env.ONE) }); if (/favicon/.test(u.pathname)) return r.continue(); logs.push('NOT IN THE FILE: ' + u.pathname); return r.abort(); });
  await page.goto(`http://localhost:${srv.port}/?${live ? '' : 'test=1&'}${level ? 'level=' + level + '&' : ''}${z != null ? 'z=' + z + '&' : ''}${day ? 'day=' + day + '&' : ''}${at ? 'at=' + at + '&' : ''}${sun != null ? 'sun=' + sun + '&' : ''}${seed ? 'seed=' + seed + '&' : ''}q=${q}${params ? '&' + params : ''}`);
  await page.waitForFunction(() => window.G?.booted || window.G?.broken?.some(b => b.who === 'boot'), null, { timeout: 90000 }).catch(() => logs.push('BOOT TIMEOUT'));
  return {
    page, logs, eval: (f, a) => page.evaluate(f, a),
    run: (sec, input = null) => page.evaluate(([s, i]) => G.test.run(s, i), [sec, input]),
    state: () => page.evaluate(() => { const S = G.S, r = v => +(+v).toFixed(2); return { t: r(S.t), x: r(S.x), y: r(S.y), z: r(S.z), speed: r(S.speed), L: r(S.L), hold: S.hold, ground: S.ground, st: S.state, game: G.state, missing: G.missing, broken: G.broken }; }),
    async shot(name) { if (!live) await page.evaluate(() => G.test.draw()); const f = path.join(shots, name + '.png'); await page.screenshot({ path: f }); return f; },
    async close() { await browser.close(); srv.close(); free(); if (logs.length) console.log('PAGE LOG:\n' + [...new Set(logs)].slice(0, 25).join('\n')); },
  };
}
