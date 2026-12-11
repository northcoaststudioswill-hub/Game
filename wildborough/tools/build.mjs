// Single-file build: bundles src/ + vendored three into dist/wildborough.html (no server needed, works offline).
// Requires esbuild: `npm i -D esbuild` (or NODE_PATH pointing at a node_modules that has it).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const esbuild = require('esbuild');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let rev = ''; try { rev = require('node:child_process').execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim(); } catch (e) { /* not a checkout */ }
const BUILD = `${new Date().toISOString().slice(0, 10)}${rev ? ' · ' + rev : ''}`;
const r = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')], bundle: true, format: 'esm', minify: true, write: false, target: 'es2020',
  alias: { three: path.join(root, 'vendor/three.js') }, legalComments: 'none', define: { __BUILD__: JSON.stringify(BUILD) },
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = fs.readFileSync(path.join(root, 'src/ui/style.css'), 'utf8');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*>/, `<style>${css}</style>`).replace(/<script type="importmap">.*?<\/script>\n?/s, '')
  .replace(/<script type="module" src="src\/main.js"><\/script>/, () => `<script type="module">${js}</script>`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/wildborough.html'), html);
console.log('dist/wildborough.html', (html.length / 1024).toFixed(0) + ' KB');
