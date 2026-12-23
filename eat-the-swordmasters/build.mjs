// node build.mjs [folder] -> dist/index.html (or folder/index.html), one self-contained file. Spaces are squeezed out of the script; names are kept, so an error still says where it was.
import { build } from 'esbuild';
import fs from 'fs';
const out = process.argv[2] || 'dist';
process.chdir(new URL('.', import.meta.url).pathname);
// Recordings, if there are any in sound/ (see sound/README.md). They are copied to sit beside the page, and the page is told which there are, so
// that it never asks for one that is not. None at all is how the game ships, and then nothing here does anything
const sound = process.env.SOUND || 'sound/',
  there = new Set(fs.existsSync(sound) ? fs.readdirSync(sound).filter((f) => f.endsWith('.mp3')) : []),
  mp3 = [],
  ix = {};
if (there.size)
  for (const { id, n, kind, db, under, load, as, loop, pair } of JSON.parse(fs.readFileSync('sound/list.json', 'utf8'))) {
    const N = [...Array(n + 1).keys()].filter((i) => there.has(i ? `${id}-${i}.mp3` : `${id}.mp3`));
    if (!N.length) continue;
    ix[id] = { n: N, kind, db, under, load, as, loop: loop || undefined, pair: pair && 1 };
    mp3.push(...N.map((i) => (i ? `${id}-${i}.mp3` : `${id}.mp3`)));
  }
const r = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  target: 'es2021',
  legalComments: 'none',
  charset: 'utf8',
  minifyWhitespace: true,
  define: { RECORDED: mp3.length ? JSON.stringify(ix) : 'null' },
  alias: { three: './node_modules/three/build/three.module.min.js' },
});
const f = (n, file, w) =>
  `@font-face{font-family:${n};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${file}`).toString('base64')}) format("woff2")}`;
const fonts =
  f('Dela', 'dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2', 400) +
  ['500', '600', '700'].map((w) => f('Familjen', `familjen-grotesk/files/familjen-grotesk-latin-${w}-normal.woff2`, w)).join('');
// The title is only words, so it is painted first. Nearly two megabytes of script is then run as one function, which the browser skims
// on the way past instead of reading twice, once there is something to look at
const boot = (t) => {
  const a = t.indexOf('(()=>{'),
    b = t.lastIndexOf('})();');
  if (a < 0 || b < a) throw new Error('esbuild wraps things differently now: see build.mjs');
  return `function __boot() {${t.slice(a + 6, b)}}\nrequestAnimationFrame(() => setTimeout(__boot));`;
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
  .replace('<!--APP-->', () => `<script>\n${boot(r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'))}</script>`);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', h);
for (const f of mp3) {
  fs.mkdirSync(out + '/sound', { recursive: true });
  fs.copyFileSync(sound + f, `${out}/sound/${f}`);
}
console.log((h.length / 1024).toFixed(0) + ' KB' + (mp3.length ? `, and ${mp3.length} recordings beside it` : ''));
