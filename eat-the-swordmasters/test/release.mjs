// What goes in release/: the zips open, the file asks for nothing, and the one on a server works with the server gone. With sounds beside
// the page and without.
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execFileSync } from 'child_process';
import { pack, sounds } from '../tools/pack.mjs';
import { launch, ok, done, errs, until } from './lib.mjs';
process.chdir(new URL('..', import.meta.url).pathname);
const temp = (n) => fs.mkdtempSync(path.join(os.tmpdir(), n)),
  out = temp('ets-rel-'),
  noise = temp('ets-snd-'),
  full = path.join(noise, 'full'),
  bare = path.join(noise, 'bare');
// three sounds that are not sounds: only the bytes matter here
['reed', 'cut-2', 'long'].forEach((n, i) => fs.writeFileSync(path.join(noise, n + '.mp3'), Buffer.from(Array.from({ length: 900 + i * 70000 }, (_, k) => (k * 7 + i) & 255)))); // prettier-ignore
for (const [f, dir] of [[full, noise], [bare, path.join(noise, 'nowhere')]]) execFileSync(process.execPath, ['build.mjs', f], { env: { ...process.env, SOUND_DIR: dir } }); // prettier-ignore
ok(
  'sounds go next to the page when there are any, and it builds without them',
  fs.readdirSync(full + '/sound').length === 3 && !fs.existsSync(bare + '/sound') && fs.existsSync(bare + '/index.html'),
);
const html = fs.readFileSync(full + '/index.html', 'utf8');
pack(html, {
  out,
  licences: 'three.js\nall of it',
  version: '1.0',
  site: 'https://example.org/swords',
  sound: sounds(noise),
});
const host = (f) => path.join(out, 'to host', f),
  L = fs.readdirSync(out);
ok('two folders and a zip of each', L.length === 4, L.join(', '));
for (const z of L.filter((f) => f.endsWith('.zip'))) {
  let said = '';
  try {
    said = execFileSync('python3', ['-I', '-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(len(z.namelist()), " ".join(z.namelist()))', path.join(out, z)], { encoding: 'utf8' }).trim(); // prettier-ignore
  } catch (e) {
    said = String(e).slice(0, 200);
  }
  ok(`${z} opens, and is whole`, /^\d+ /.test(said) && (said.match(/sound\//g) || []).length === 3, said);
}
const page = fs.readFileSync(host('index.html'), 'utf8'),
  man = JSON.parse(fs.readFileSync(host('manifest.webmanifest'), 'utf8')),
  size = (f) => ((b) => `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`)(fs.readFileSync(host(f)));
ok(
  'a link to it has a picture, a name and a line',
  page.includes('og:image" content="https://example.org/swords/preview.png"') &&
    page.includes('og:title') &&
    fs.existsSync(host('preview.png')),
);
ok(
  'every picture the manifest talks about is there, and the size it says',
  man.icons.length === 3 && man.icons.every((i) => size(i.src) === i.sizes),
);
ok(
  'the page itself asks nobody else for anything',
  !/<link[^>]+href="(?!data:)/.test(html) && !/(src|href)="https?:/.test(html) && !/serviceWorker/.test(html),
);
// ---- on a server, and then without one
const TYPES = { mp3: 'audio/mpeg', html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png' }, // prettier-ignore
  asked = [],
  s = http.createServer((q, r) => {
    const f = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html');
    asked.push(f);
    try {
      const b = fs.readFileSync(host(path.normalize(f)));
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
  away = [],
  title = (pg) => until(pg, () => window.__ets && __ets.panel === 'title', 25000),
  credit = (pg) =>
    pg.evaluate(() => {
      document.getElementById('b-about').click();
      document.querySelector('#ab-t').children[2].click();
      return document.getElementById('ab-x').textContent;
    });
p.on('pageerror', (e) => errs.push(String(e)));
p.on('request', (q) => /^(https?|wss?):/.test(q.url()) && !q.url().startsWith(at) && away.push(q.url()));
await p.goto(at);
await title(p);
const kept = await until(p, () => navigator.serviceWorker.controller && caches.keys().then((k) => k.length >= 1), 20000),
  loud = await until(
    p,
    async () => {
      const n = (await caches.keys()).find((q) => q.includes('sound'));
      return !!n && (await (await caches.open(n)).keys()).length === 3;
    },
    20000,
  );
await p.evaluate(() => __ets.store.set({ tutDone: 1, led: { deeds: { hunt: 4 } } }));
s.closeAllConnections?.();
await new Promise((r) => s.close(r));
await p.goto(at + '?again');
const back = (await title(p)) && (await p.evaluate(() => __ets.store.get().led.deeds.hunt === 4));
ok('with the server gone it opens all the same, with your save in it', kept && back, `${asked.length} things were asked for while it was there`); // prettier-ignore
const heard = await p
  .evaluate(async () => {
    const a = await fetch('sound/long.mp3').then((r) => r.arrayBuffer()),
      b = await fetch('sound/long.mp3', { headers: { range: 'bytes=100-199' } });
    return [a.byteLength, b.status, (await b.arrayBuffer()).byteLength, b.headers.get('content-range')].join();
  })
  .catch(String);
ok('and every sound is still there, whole or a piece at a time', loud && heard === '140900,206,100,bytes 100-199/140900', heard);
const there = await credit(p);
// ---- opened from a disk, where a page may not fetch what is next to it
const q = await c.newPage();
q.on('request', (r) => /^(https?|wss?):/.test(r.url()) && away.push(r.url()));
await q.goto('file://' + path.join(out, 'to open/Eat the Swordmasters.html'));
ok('the file opens, and nothing was asked of anybody', (await title(q)) && !away.length, away.slice(0, 3).join());
const disk = await q
  .evaluate(async () => {
    const get = (n) => fetch(n).then((r) => r.arrayBuffer()),
      [a, b] = await Promise.all([get('sound/long.mp3'), get('sound/long.mp3')]),
      c = await get('./sound/cut-2.mp3'),
      no = await get('sound/nobody.mp3').then(
        () => 'came',
        () => 'did not',
      );
    return [a.byteLength, b.byteLength, c.byteLength, new Uint8Array(a)[9] === ((9 * 7 + 2) & 255), no].join();
  })
  .catch(String);
ok('an ordinary fetch still gets its sound there, and is told when there is none', disk === '140900,140900,70900,true,did not', disk); // prettier-ignore
await q.goto('file://' + bare + '/index.html');
await title(q);
const none = await credit(q);
ok('what made them is in the credits only when they are there', /ElevenLabs/.test(there) && !/ElevenLabs/.test(none) && /no pictures or recordings/.test(none)); // prettier-ignore
fs.rmSync(out, { recursive: true, force: true });
fs.rmSync(noise, { recursive: true, force: true });
await done(b);
