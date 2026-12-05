// Bundles each entry into one self-contained HTML file.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'fs';
const pages = [['src/suite/suite.js', 'src/suite/suite.html', 'suite.html']];
if (process.argv.includes('--game') || true) try { readFileSync('src/game/main.js'); pages.push(['src/game/main.js', 'src/game/index.html', 'index.html']); } catch {}
for (const [entry, shell, out] of pages) {
  const r = await build({ entryPoints: [entry], bundle: true, minify: !process.argv.includes('--dev'), format: 'iife', write: false, target: 'es2020', legalComments: 'none' });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  writeFileSync(out, readFileSync(shell, 'utf8').replace('/*BUNDLE*/', () => js));
  console.log(out, (js.length / 1024).toFixed(0) + ' KB');
}
