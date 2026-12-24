// Bundles each entry into one self-contained HTML file.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'fs';
import { bodies } from './tools/shape.mjs';
const pages = [['src/suite/suite.js', 'src/suite/suite.html', 'suite.html']];
if (process.argv.includes('--game') || true) try { readFileSync('src/game/main.js'); pages.push(['src/game/main.js', 'src/game/index.html', 'index.html']); } catch {}
// the bodies sculpted ahead of time (tools/bake.mjs). Out of date, they are left out: the game sculpts them itself, slowly
const files = bodies(); if (!files) console.log('!! bodies/ does not match the sculpting code: the game will load SLOWLY. Run: node tools/bake.mjs, then build again');
for (const [entry, shell, out] of pages) {
  const r = await build({ entryPoints: [entry], bundle: true, loader: { '.txt': 'text' }, minify: !process.argv.includes('--dev'), format: 'iife', write: false, target: 'es2020', legalComments: 'none', define: { __BODIES__: JSON.stringify(out === 'index.html' && files || {}) } });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  writeFileSync(out, readFileSync(shell, 'utf8').replace('/*BUNDLE*/', () => js));
  console.log(out, (js.length / 1024).toFixed(0) + ' KB');
}
