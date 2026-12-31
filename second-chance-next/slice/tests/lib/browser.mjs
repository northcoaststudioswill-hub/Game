/* A few browsers at a time on this machine, whoever asks: one lock file for each place at the table. There is a place for every two
   processors (SCN_BROWSERS=1 for a test that measures time). It used to be one for everybody, and eight people stood in line. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const wait = ms => new Promise(r => setTimeout(r, ms)), PLACES = Math.max(1, +process.env.SCN_BROWSERS || Math.floor(os.cpus().length / 2));
const LOCKS = Array.from({ length: PLACES }, (_, i) => path.join(os.tmpdir(), i ? `scn-browser-${i + 1}.lock` : 'scn-browser.lock')); let mine = null, hooked = false;
function take(f) {
  for (let again = 0; again < 2; again++) {
    try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); return 0; } catch (e) { /* somebody has it */ }
    let pid = 0; try { pid = +fs.readFileSync(f, 'utf8'); if (pid) { process.kill(pid, 0); return pid; } return -1; } catch (e) { if (e.code === 'EPERM') return pid; try { fs.unlinkSync(f); } catch (er) { /* gone already */ } }
  } return -1;
}
async function lock(limit = 900000) {
  if (!hooked) { hooked = true; process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { free(); process.exit(1); }); }
  for (let t = 0, said = false; ; t += 500) {
    const held = []; for (const f of LOCKS) { const by = take(f); if (!by) { mine = f; return; } held.push(by); }
    if (!said) { said = true; console.log(`  waiting for a browser (processes ${held.join(', ')} have them)`); } if (t > limit) throw new Error('waited too long for a browser'); await wait(500);
  }
}
function free() { try { if (mine && fs.readFileSync(mine, 'utf8') === String(process.pid)) fs.unlinkSync(mine); } catch (e) { /* not ours */ } mine = null; }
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
