// sample Rocketbox mocap clips into conv/anims.json (headless Chromium, files served by interception)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.fbx': 'application/octet-stream' };
const FILES = ['m_idle_neutral_01', 'm_idle_nervous_01', 'm_idle_breathe_01', 'm_walk_neutral_01', 'm_walk_fast_01', 'm_run_neutral_01', 'm_run_fast_01', 'm_walk_bruised', 'm_run_injured', 'm_crouch_idle'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await p.route('http://local/**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ path: f, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://local/conv/anim.html?f=' + FILES.join(','));
  await p.waitForFunction(() => window.__res, null, { timeout: 240000 });
  const res = await p.evaluate(() => window.__res);
  Object.keys(res).forEach(k => { const r = res[k]; console.log(k, r.err ? 'ERR ' + r.err.slice(0, 300) : ('frames ' + r.n + ' dur ' + r.dur.toFixed(2) + 's bones ' + Object.keys(r.q).length + ' travel ' + r.travel.toFixed(1) + 'cm pel0 ' + r.pel.slice(0, 3))); });
  fs.writeFileSync(path.join(ROOT, 'conv', 'anims.json'), JSON.stringify(res));
  console.log('size', (fs.statSync(path.join(ROOT, 'conv', 'anims.json')).size / 1024).toFixed(0) + 'KB');
  await b.close();
})();
