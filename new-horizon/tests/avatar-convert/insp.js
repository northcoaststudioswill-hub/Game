// inspect an FBX in headless Chromium; files are served from the scratchpad through request interception (no server)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.fbx': 'application/octet-stream', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await p.route('http://local/**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ path: f, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://local/conv/inspect.html?f=' + (process.argv[2] || 'Business_Male_01_facial.fbx'));
  await p.waitForFunction(() => window.__out, null, { timeout: 60000 });
  const o = await p.evaluate(() => window.__out);
  if (o.err) console.log(o.err);
  console.log(JSON.stringify(o.meshes));
  console.log('BOX', JSON.stringify(o.box));
  console.log('BONES', o.bones && o.bones.length, (o.bones || []).join(' | ').slice(0, 3500));
  await b.close();
})();
