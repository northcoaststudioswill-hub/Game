/* One browser at a time on this machine, whoever asks: a lock file says whose turn it is. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const LOCK = path.join(os.tmpdir(), 'scn-browser.lock'), wait = ms => new Promise(r => setTimeout(r, ms));
async function lock(limit = 900000) {
  for (let t = 0, said = false; ; t += 500) {
    try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { free(); process.exit(1); }); return; } catch (e) { /* somebody has it */ }
    let pid = 0; try { pid = +fs.readFileSync(LOCK, 'utf8'); process.kill(pid, 0); } catch (e) { if (e.code !== 'EPERM') { try { fs.unlinkSync(LOCK); } catch (er) { /* gone already */ } continue; } }
    if (!said) { said = true; console.log(`  waiting for the browser (process ${pid} has it)`); } if (t > limit) throw new Error('waited too long for the browser'); await wait(500);
  }
}
function free() { try { if (fs.readFileSync(LOCK, 'utf8') === String(process.pid)) fs.unlinkSync(LOCK); } catch (e) { /* not ours */ } }
function playwright() { const req = createRequire(import.meta.url); for (const p of ['playwright', ...(process.env.NODE_PATH || '').split(':').filter(Boolean).map(d => d + '/playwright')]) { try { return req(p); } catch (e) { /* next */ } } return req(execSync('npm root -g').toString().trim() + '/playwright'); }
export async function openBrowser() {
  await lock(); const b = await playwright().chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  return {
    /* a page on the built game, with the clock stopped. page.errors collects everything that went wrong */
    async open(url, { w = 960, h = 540, touch = false, ready = true } = {}) {
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|swiftshader|software WebGL|GL Driver Message|AudioContext/i.test(m.text()))) p.errors.push(m.text().slice(0, 900)); });
      await p.goto(url); if (ready) {
        await p.waitForFunction(() => (window.SCN && (SCN.ready || SCN.errors.length)) || (document.querySelector('#still p') || {}).textContent, null, { timeout: 90000 }).catch(() => {});
        const bad = await p.evaluate(() => window.SCN && SCN.ready ? '' : (window.SCN && SCN.errors.join(' | ')) || (document.querySelector('#still p') || {}).textContent || 'no answer'); if (bad) throw new Error(`${url} never got ready: ${bad}`);
      } return p;
    },
    async close() { await b.close(); free(); }
  };
}
