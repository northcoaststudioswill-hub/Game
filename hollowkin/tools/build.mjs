// Bundles the game into ONE self-contained, offline HTML file (hollowkin/index.html):
// all JavaScript (including three.js) and CSS are inlined into src/shell.html.
//   node tools/build.mjs          production build (minified)
//   node tools/build.mjs --watch  rebuild on change
//   node tools/build.mjs --dev    unminified, with inline source maps
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, watch } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');
const watchMode = process.argv.includes('--watch');

async function build() {
  const t0 = Date.now();
  const res = await esbuild.build({
    entryPoints: [join(root, 'src/main.js')], bundle: true, write: false, format: 'iife',
    minify: !dev, sourcemap: dev ? 'inline' : false, target: ['es2020', 'safari15'], legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const css = readFileSync(join(root, 'src/ui/styles.css'), 'utf8');
  const shell = readFileSync(join(root, 'src/shell.html'), 'utf8');
  const html = shell.replace('/*@css*/', () => css).replace('/*@js*/', () => js);
  writeFileSync(join(root, 'index.html'), html);
  console.log(`built index.html — ${(html.length / 1024).toFixed(0)} KB in ${Date.now() - t0} ms`);
}

await build();
if (watchMode) {
  let timer = null;
  watch(join(root, 'src'), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(() => build().catch((e) => console.error(e.message)), 120); });
  console.log('watching src/ …');
}
