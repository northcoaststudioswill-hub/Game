// What `node build.mjs` puts in release/ (not committed): the game as a file to open, and the game as a folder to put on a web server.
// Nothing here sends anything anywhere. Pictures come from art/, which tools/store.mjs draws with the game itself.
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';
import { createHash } from 'crypto';
// a zip is a list of files and then the list again. Big enough for this, and one thing fewer to install
const crcT = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
export function zip(files) {
  const out = [],
    dir = [];
  let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name),
      z = zlib.deflateRawSync(data, { level: 9 }),
      deep = z.length < data.length,
      body = deep ? z : data,
      h = Buffer.alloc(30),
      d = Buffer.alloc(46);
    // the date is always the same, so the same game always makes the same file
    h.writeUInt32LE(0x04034b50, 0);
    h.writeUInt16LE(20, 4);
    h.writeUInt16LE(0x0800, 6);
    h.writeUInt16LE(deep ? 8 : 0, 8);
    h.writeUInt32LE(0x5a210000, 10);
    h.writeUInt32LE(crc(data), 14);
    h.writeUInt32LE(body.length, 18);
    h.writeUInt32LE(data.length, 22);
    h.writeUInt16LE(n.length, 26);
    d.writeUInt32LE(0x02014b50, 0);
    d.writeUInt16LE(20, 4);
    h.copy(d, 6, 4, 30);
    d.writeUInt32LE(at, 42);
    out.push(h, n, body);
    dir.push(d, n);
    at += 30 + n.length + body.length;
  }
  const size = dir.reduce((a, b) => a + b.length, 0),
    e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0);
  e.writeUInt16LE(files.length, 8);
  e.writeUInt16LE(files.length, 10);
  e.writeUInt32LE(size, 12);
  e.writeUInt32LE(at, 16);
  return Buffer.concat([...out, ...dir, e]);
}
const NAME = 'Eat the Swordmasters',
  LINE = 'You are a slimy thing from the tide with one cut and an appetite. Climb the stair, beat a swordmaster on every floor, and then decide.',
  WORKER = (v) => `// Keeps the whole game on this machine, so that it opens with no connection. A new one is fetched quietly and used next time.
const HERE = 'swordmasters-${v}', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', (e) => e.waitUntil(caches.open(HERE).then((c) => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith('swordmasters-') && k !== HERE).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(HERE).then(async (c) => {
    const kept = await c.match(page ? './' : e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => (r.ok && (page || FILES.some((f) => u.pathname.endsWith('/' + f))) && c.put(page ? './' : e.request, r.clone()), r));
    if (!kept) return fresh;
    e.waitUntil(fresh.catch(() => 0));
    return kept;
  }));
});
`; // prettier-ignore
const png = (f) => (fs.existsSync('art/' + f) ? fs.readFileSync('art/' + f) : null);
// html: the page as it is. o: { out, licences, version, site: where it is going to live, if that is known }
export function pack(html, { out = 'release', licences, version, site = process.env.SITE || '' }) {
  const small = png('icon-64.png'),
    icon = small ? `<link rel="icon" href="data:image/png;base64,${small.toString('base64')}">` : '',
    esc = (s) => s.replace(/"/g, '&quot;'),
    put = (dir, files) => {
      const d = path.join(out, dir);
      fs.rmSync(d, { recursive: true, force: true });
      for (const [n, b] of files) {
        fs.mkdirSync(path.dirname(path.join(d, n)), { recursive: true });
        fs.writeFileSync(path.join(d, n), b);
      }
    },
    B = (s) => Buffer.from(s);
  const read = `${NAME}, version ${version}

Open "${NAME}.html" in a browser: Chrome, Edge, Firefox or Safari, on a computer or a phone. That is all there is to it.
It needs no connection, installs nothing, and sends nothing anywhere.

What you do is kept by the browser you open it with. If you move the file, or clear the browser, it may start again from
nothing, so now and then: Saves, Copy it out, and put the text somewhere you will find it.

Keys: WASD to move, left click to cut, right click to parry, Space to dash, Q for an art, Escape to stop for a moment.
All of them can be changed under Options. A pad works, and so do two thumbs.
`;
  const file = [
    [`${NAME}.html`, B(html.replace('<title>', () => icon + '<title>'))],
    ['READ ME.txt', B(read)],
    ['LICENCES.txt', B(licences)],
  ];
  const at = (f) => (site ? new URL(f, site.endsWith('/') ? site : site + '/').href : f),
    head = `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png" type="image/png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="theme-color" content="#8fe3d2"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="description" content="${esc(LINE)}"><meta property="og:type" content="website"><meta property="og:title" content="${NAME}"><meta property="og:description" content="${esc(LINE)}"><meta property="og:image" content="${at('preview.png')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">${site ? `<meta property="og:url" content="${at('')}">` : ''}<meta name="twitter:card" content="summary_large_image">`,
    page = html
      .replace('<title>', () => head + '<title>')
      .replace(/<\/body>|$/, (m) => `<script>if ('serviceWorker' in navigator && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>${m}`), // prettier-ignore
    v = createHash('sha256').update(page).digest('hex').slice(0, 12);
  const web = [
    ['index.html', B(page)],
    ['sw.js', B(WORKER(v))],
    ['manifest.webmanifest', B(JSON.stringify({
      name: NAME, short_name: 'Swordmasters', description: LINE, id: './', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
      orientation: 'any', background_color: '#8fe3d2', theme_color: '#8fe3d2', lang: 'en', categories: ['games'],
      icons: [['icon-192.png', 192, 'any'], ['icon-512.png', 512, 'any'], ['icon-maskable-512.png', 512, 'maskable']].map(([src, n, purpose]) => ({ src, sizes: `${n}x${n}`, type: 'image/png', purpose })),
    }, null, 1))],
    ['LICENCES.txt', B(licences)],
    ...['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'preview.png'].map((f) => [f, png(f)]).filter(([, b]) => b),
  ]; // prettier-ignore
  put('to open', file);
  put('to host', web);
  fs.writeFileSync(path.join(out, 'eat-the-swordmasters-to-open.zip'), zip(file.map(([n, b]) => [`${NAME}/${n}`, b])));
  fs.writeFileSync(path.join(out, 'eat-the-swordmasters-to-host.zip'), zip(web));
  return { file: file.length, web: web.length, v };
}
