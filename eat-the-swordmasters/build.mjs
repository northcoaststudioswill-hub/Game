// node build.mjs          -> dist/index.html, one self-contained file, and release/: a version to open and a version to host, each with a zip
// node build.mjs [folder] -> folder/index.html and nothing else. SITE=https://... says where the hosted one will live, for link previews
// Spaces are squeezed out of the script; names are kept, so an error still says where it was.
import { build, transform } from 'esbuild';
import fs from 'fs';
import { sounds } from './tools/pack.mjs';
const out = process.argv[2] || 'dist';
process.chdir(new URL('.', import.meta.url).pathname);
// Recordings, if there are any in sound/ (see sound/README.md). They are copied to sit beside the page, and the page is told which there are, so
// that it never asks for one that is not. None at all is how the game ships, and then nothing here does anything
const recorded = sounds(process.env.SOUND || process.env.SOUND_DIR || 'sound'),
  there = new Set(recorded.map(([n]) => n.slice(6))),
  ix = {};
if (there.size)
  for (const { id, n, kind, db, under, load, as, loop, pair } of JSON.parse(fs.readFileSync('sound/list.json', 'utf8'))) {
    const N = [...Array(n + 1).keys()].filter((i) => there.has(i ? `${id}-${i}.mp3` : `${id}.mp3`));
    if (!N.length) continue;
    ix[id] = { n: N, kind, db, under, load, as, loop: loop || undefined, pair: pair && 1 };
  }
// what the libraries and the letters ask in return: that this comes with them
function licences() {
  const L = (f) => fs.readFileSync(`node_modules/${f}/LICENSE`, 'utf8').trim(),
    [a, b] = ['@fontsource/dela-gothic-one', '@fontsource/familjen-grotesk'].map(L);
  return `three.js\n${L('three')}\n\nDela Gothic One: ${a.split('\n')[0]}\nFamiljen Grotesk: ${b.split('\n')[0].split(' FamiljenGrotesk-Italic')[0]}\n${a.split('\n').slice(1).join('\n').trim()}`;
}
const r = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  plugins: [
    {
      // the look of a thing, next to the thing: import CSS from './menu.css' is its text, packed
      name: 'css',
      setup: (b) => b.onLoad({ filter: /\.css$/ }, async (a) => ({ contents: (await transform(await fs.promises.readFile(a.path, 'utf8'), { loader: 'css', minify: true, target: 'es2021' })).code, loader: 'text' })), // prettier-ignore
    },
  ],
  target: 'es2021',
  legalComments: 'none',
  charset: 'utf8',
  minify: true,
  // how many sound files there are beside the page. The credits only mention what made them if it is more than none
  define: {
    RECORDED: there.size ? JSON.stringify(ix) : 'null',
    __LICENCES__: JSON.stringify(licences()),
    __SOUNDS__: String(there.size),
  },
  alias: { three: './node_modules/three/build/three.module.min.js' },
});
// what is still standing when the rest is not: a script of its own, before the game (src/shipshell.js)
const shell = await build({
  entryPoints: ['src/shipshell.js'],
  bundle: true,
  format: 'iife',
  write: false,
  target: 'es2021',
  charset: 'utf8',
  minify: true,
});
const f = (n, file, w) =>
  `@font-face{font-family:${n};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${file}`).toString('base64')}) format("woff2")}`;
const fonts =
  f('Dela', 'dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2', 400) +
  // pictures of pad buttons, in both, so that they turn up wherever a button is named
  // Once for each weight, because a browser only looks in the face that matches
  [['Dela', 400], ...[500, 600, 700].map((w) => ['Familjen', w])]
    .map(
      ([n, w]) =>
        `@font-face{font-family:${n};font-weight:${w};font-display:block;size-adjust:142%;unicode-range:U+E000-E07F;src:url(data:font/woff2;base64,${fs.readFileSync('src/shippads.woff2').toString('base64')}) format("woff2")}`,
    )
    .join('') +
  ['500', '600', '700'].map((w) => f('Familjen', `familjen-grotesk/files/familjen-grotesk-latin-${w}-normal.woff2`, w)).join('');
// The title is only words, so it is painted first. Nearly two megabytes of script is then run as one function, which the browser skims
// on the way past instead of reading twice, once there is something to look at
const boot = (t) => {
  const a = t.indexOf('(()=>{'),
    b = t.lastIndexOf('})();');
  if (a < 0 || b < a) throw new Error('esbuild wraps things differently now: see build.mjs');
  return `function __boot() {${t.slice(a + 6, b)}}\nrequestAnimationFrame(() => setTimeout(__ship.start));`;
};
const h = fs
  .readFileSync('src/index.html', 'utf8')
  .replace('/*FONTS*/', () => fonts)
  .replace('/*UI*/', () =>
    fs
      .readFileSync('src/ui.css', 'utf8')
      .replace(/\/\*[^]*?\*\//g, '')
      .replace(/\s+/g, ' '),
  )
  .replace(
    '<!--APP-->',
    () =>
      `<script>${shell.outputFiles[0].text.trim().replace(/<\/script/g, '<\\/script')}</script>\n<script>\n${boot(r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'))}</script>`,
  );
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', h);
// music and effects, if anybody has put any in sound/. The page asks for them by name, and plays its own when they are not there
fs.rmSync(out + '/sound', { recursive: true, force: true });
if (recorded.length) fs.mkdirSync(out + '/sound');
for (const [n, b] of recorded) fs.writeFileSync(`${out}/${n}`, b);
console.log((h.length / 1024).toFixed(0) + ' KB' + (recorded.length ? `, and ${recorded.length} recordings beside it` : ''));
if (!process.argv[2]) {
  const { pack } = await import('./tools/pack.mjs'),
    version = /VERSION = '([^']+)'/.exec(fs.readFileSync('src/shipwords.js', 'utf8'))[1];
  pack(h, { licences: licences(), version, sound: recorded });
  console.log('release/ is ready: "to open", "to host", and a zip of each');
}
