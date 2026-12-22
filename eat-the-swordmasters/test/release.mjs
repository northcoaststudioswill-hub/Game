// What goes in release/: the zips open, the file asks for nothing, and the one on a server works with the server gone.
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { pack } from '../tools/pack.mjs';
import { launch, ok, done, errs, URL_, until } from './lib.mjs';
process.chdir(new URL('..', import.meta.url).pathname);
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ets-rel-')),
  html = fs.readFileSync(fileURLToPath(URL_), 'utf8');
pack(html, { out, licences: 'three.js\nall of it', version: '1.0', site: 'https://example.org/swords' });
const L = fs.readdirSync(out);
ok('two folders and a zip of each', L.length === 4, L.join(', '));
for (const z of L.filter((f) => f.endsWith('.zip'))) {
  let said = '';
  try {
    said = execFileSync('python3', ['-I', '-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(len(z.namelist()), " ".join(z.namelist()))', path.join(out, z)], { encoding: 'utf8' }).trim(); // prettier-ignore
  } catch (e) {
    said = String(e).slice(0, 200);
  }
  ok(`${z} opens, and is whole`, /^\d+ /.test(said) && !/release/.test(said), said);
}
const page = fs.readFileSync(path.join(out, 'to host/index.html'), 'utf8'),
  man = JSON.parse(fs.readFileSync(path.join(out, 'to host/manifest.webmanifest'), 'utf8'));
ok(
  'a link to it has a picture, a name and a line',
  /og:image" content="https:\/\/example\.org\/swords\/preview\.png"/.test(page) &&
    /og:title/.test(page) &&
    fs.existsSync(path.join(out, 'to host/preview.png')),
);
ok(
  'every picture the manifest talks about is there, and the size it says',
  man.icons.length === 3 &&
    man.icons.every((i) => {
      const b = fs.readFileSync(path.join(out, 'to host', i.src));
      return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` === i.sizes;
    }),
);
ok('the page itself is still one page that asks for nothing', !/<link[^>]+href="(?!data:)/.test(html) && !/(src|href)="https?:/.test(html) && !/serviceWorker/.test(html)); // prettier-ignore
const TYPES = {
    html: 'text/html',
    js: 'text/javascript',
    webmanifest: 'application/manifest+json',
    png: 'image/png',
    txt: 'text/plain',
  },
  asked = [],
  s = http.createServer((q, r) => {
    const f = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html');
    asked.push(f);
    try {
      const b = fs.readFileSync(path.join(out, 'to host', path.normalize(f)));
      r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' });
      r.end(b);
    } catch (e) {
      r.writeHead(404);
      r.end();
    }
  });
await new Promise((r) => s.listen(0, '127.0.0.1', r));
const at = `http://127.0.0.1:${s.address().port}/`,
  b = await launch(),
  c = await b.newContext({ viewport: { width: 640, height: 360 } }),
  p = await c.newPage(),
  out1 = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('request', (q) => /^(https?|wss?):/.test(q.url()) && !q.url().startsWith(at) && out1.push(q.url()));
await p.goto(at);
await p.waitForFunction(() => window.__ets);
const kept = await until(p, () => navigator.serviceWorker.controller && caches.keys().then((k) => k.length === 1), 20000);
await p.evaluate(() => __ets.store.set({ tutDone: 1, led: { deeds: { hunt: 4 } } }));
s.closeAllConnections?.();
await new Promise((r) => s.close(r));
await p.goto(at + '?again');
const back = await until(p, () => window.__ets && __ets.panel === 'title' && __ets.store.get().led.deeds.hunt === 4, 20000);
ok(
  'with the server gone it opens all the same, with your save in it',
  kept && back,
  `${asked.length} things were asked for while it was there`,
);
// and by opening the file
const q = await c.newPage();
q.on('request', (r) => /^(https?|wss?):/.test(r.url()) && out1.push(r.url()));
await q.goto('file://' + path.join(out, 'to open/Eat the Swordmasters.html'));
ok(
  'the file opens, and nothing was asked of anybody',
  (await until(q, () => window.__ets && __ets.panel === 'title')) && !out1.length,
  out1.slice(0, 3).join(),
);
fs.rmSync(out, { recursive: true, force: true });
await done(b);
