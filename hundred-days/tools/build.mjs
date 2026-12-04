// Build: bundle each page with esbuild, then inline it into a self-contained HTML file that runs
// from file://, an artifact viewer or a phone with no server.
//   dist/game.html  the district (Phase B)      dist/lab.html  the Character Laboratory
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
mkdirSync('dist', { recursive: true });
const minify = !process.argv.includes('--dev');
const pages = [
  { entry: 'src/game/game.js', bundle: 'dist/game.bundle.js', html: 'game.html', out: 'dist/game.html' },
  { entry: 'src/lab/lab.js', bundle: 'dist/lab.bundle.js', html: 'index.html', out: 'dist/lab.html' },
];
for (const p of pages) {
  await build({ entryPoints: [p.entry], bundle: true, format: 'iife', minify, outfile: p.bundle, logLevel: 'warning', legalComments: 'none' });
  const js = readFileSync(p.bundle, 'utf8').replace(/<\/script/gi, '<\\/script');
  const tag = `<script src="${p.bundle}"></script>`;
  const src = readFileSync(p.html, 'utf8');
  if (!src.includes(tag)) throw new Error(`${p.html}: missing ${tag}`);
  const html = src.replace(tag, () => `<script>${js}</script>`);
  writeFileSync(p.out, html);
  console.log(`${p.out} ${(html.length / 1024).toFixed(0)} KiB`);
}
