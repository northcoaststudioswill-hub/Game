#!/usr/bin/env node
/* Greybox 2 tests: every spec in tests/specs runs in a headless browser against the real kit.
     node tests/run.js              all specs
     node tests/run.js items sound  only specs whose file name contains one of the words
   Needs Playwright with Chromium (npm install in tests/, then npx playwright install chromium) and python3
   (to make the template game). The game is stepped at a fixed 60 fps with greybox.test.step, without drawing,
   so results do not depend on how fast the machine renders. */
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { execFileSync } = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is missing: cd tests && npm install && npx playwright install chromium'); process.exit(2); }
const KIT = path.resolve(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
const filter = process.argv.slice(2);

// A template game made with new_game.py (when there is one), served at /game/.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'greybox2-tests-'));
execFileSync('python3', [path.join(KIT, 'build.py')], { stdio: 'ignore' });   // test what the source says
const ROOTS = {};   // longest prefix first
if (fs.existsSync(path.join(KIT, 'new_game.py'))) {
  execFileSync('python3', [path.join(KIT, 'new_game.py'), 'testgame', '--dest', tmp], { stdio: 'ignore' });
  ROOTS['/game/'] = path.join(tmp, 'testgame');
}
ROOTS['/'] = KIT;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const base = Object.keys(ROOTS).find((b) => url.startsWith(b));
  const file = path.join(ROOTS[base], url.slice(base.length) || 'index.html');
  if (!file.startsWith(ROOTS[base]) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

function makeT(page, errors) {
  const t = {
    page, errors, checks: 0, failed: [],
    ev: (f, a) => page.evaluate(f, a),
    step: (seconds) => page.evaluate((s) => greybox.test.seconds(s), seconds),
    frames: (n) => page.evaluate((k) => greybox.test.step(k), n),
    // Keys go straight into the page as events, so each press lands on a known frame.
    down: (code) => page.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true })), code),
    up: (code) => page.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true })), code),
    key: async (code, seconds) => { await t.down(code); await t.step(seconds || 1 / 30); await t.up(code); await t.frames(1); },
    hold: async (codes, seconds) => { codes = [].concat(codes); for (const c of codes) await t.down(c); await t.step(seconds); for (const c of codes) await t.up(c); },
    ok: (cond, msg) => { t.checks++; if (!cond) t.failed.push(msg); },
    near: (a, b, tol, msg) => t.ok(Math.abs(a - b) <= tol, msg + ' (got ' + (+a).toFixed(3) + ', want ' + b + ' ± ' + tol + ')'),
    shot: async (name) => { await page.evaluate(() => greybox.test.step(1, { render: true })); fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); }
  };
  return t;
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const launch = { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] };
  if (process.env.GREYBOX_CHROMIUM) launch.executablePath = process.env.GREYBOX_CHROMIUM;
  const browser = await chromium.launch(launch);
  const specs = fs.readdirSync(path.join(__dirname, 'specs')).filter((f) => f.endsWith('.js') && (!filter.length || filter.some((w) => f.includes(w)))).sort();
  let pass = 0, fail = 0;
  const t0 = Date.now();
  for (const file of specs) {
    const spec = require(path.join(__dirname, 'specs', file));
    for (const test of spec.tests) {
      const ctx = await browser.newContext({ viewport: { width: 800, height: 450 } }), page = await ctx.newPage();
      const errors = [];
      const config = Object.assign({}, spec.config, test.config);
      const where = (test.game || spec.game) ? '/game/' : '/';
      const query = test.query || spec.query || '';
      // a page with the game on it (and its config merged into the game file); t.twin() opens a second one beside it
      const prepare = async (pg) => {
        pg.on('pageerror', (e) => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' | ')));
        if (Object.keys(config).length) {
          await pg.route('**/game.greybox.js', async (route) => {   // merged into the page's game file
            const r = await route.fetch(), body = r.ok() ? await r.text() : 'window.GREYBOX_GAME = {};';
            route.fulfill({ status: 200, contentType: 'text/javascript', body: body + '\n(function (o) { const C = window.GREYBOX_GAME = window.GREYBOX_GAME || {}; for (const k in o) C[k] = o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) && C[k] ? Object.assign({}, C[k], o[k]) : o[k]; })(' + JSON.stringify(config) + ');' });
          });
        }
      };
      const open = async (pg, tt) => {
        await pg.goto(origin + where + 'index.html' + query);
        await pg.waitForFunction(() => window.greybox && window.greybox.test, null, { timeout: 30000 });
        await pg.evaluate(() => greybox.test.hold(true));
        await tt.frames(2);
      };
      await prepare(page);
      const t = makeT(page, errors);
      t.twin = async () => { const pg = await ctx.newPage(); await prepare(pg); const tt = makeT(pg, errors); await open(pg, tt); tt.checks = 0; tt.ok = t.ok; tt.near = t.near; return tt; };
      const name = file.replace(/\.js$/, '') + ' › ' + test.name;
      const start = Date.now();
      try {
        await open(page, t);
        await test.run(t);
      } catch (e) { t.failed.push('threw: ' + String(e.message || e).split('\n')[0]); }
      if (errors.length) t.failed.push('page errors: ' + errors.slice(0, 3).join(' ;; '));
      const secs = ((Date.now() - start) / 1000).toFixed(1);
      if (t.failed.length) { fail++; console.log('✗ ' + name + '  (' + secs + ' s)'); for (const f of t.failed) console.log('    - ' + f); }
      else { pass++; console.log('✓ ' + name + '  (' + t.checks + ' checks, ' + secs + ' s)'); }
      await ctx.close();
    }
  }
  await browser.close(); server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n' + pass + ' passed, ' + fail + ' failed in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  process.exit(fail ? 1 : 0);
})();
