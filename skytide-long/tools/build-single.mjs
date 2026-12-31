// Bundles the game into one offline HTML file: node tools/build-single.mjs [out.html]   (needs esbuild; set ESBUILD to its module path)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const JUMP = process.argv.includes('--jump'), OUT = process.argv.slice(2).find(a => !a.startsWith('--'));   // --jump: the test version with the list of points (dev/jump.js) and a save of its own
const root = process.env.FROM || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), game = path.join(root, 'game');
const esbuild = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild');
const alias = { name: 'alias', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(game, 'vendor/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(game, 'vendor/jsm', a.path.slice(13)) }));
  b.onResolve({ filter: /^three-mesh-bvh$/ }, () => ({ path: path.join(game, 'vendor/three-mesh-bvh.js') }));
} };
const r = await esbuild.build({ ...(JUMP ? { stdin: { contents: "import './src/main.js'; import './src/dev/jump.js';", resolveDir: game, sourcefile: 'test.js' } } : { entryPoints: [path.join(game, 'src/main.js')] }), bundle: true, format: 'iife', minify: true, write: false, plugins: [alias], target: 'es2022', logLevel: 'warning', define: { 'import.meta.url': '__base' }, banner: { js: 'var __base=location.href;' } });
const assets = {}; const dir = path.join(game, 'assets');
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(mp3|jpg|png)$/.test(f)) assets[path.relative(game, p)] = (f.endsWith('.mp3') ? 'data:audio/mpeg' : f.endsWith('.jpg') ? 'data:image/jpeg' : 'data:image/png') + ';base64,' + fs.readFileSync(p).toString('base64'); } })(dir);
let html = fs.readFileSync(path.join(game, 'index.html'), 'utf8'); const css = fs.readFileSync(path.join(game, 'src/ui/ui.css'), 'utf8'), esc = s => s.replace(/<\/script/gi, '<\\/script');
html = html.replace(/<link rel="stylesheet" href="\.\/src\/ui\/ui\.css">/, () => `<style>${css}</style>`).replace(/<link rel="modulepreload"[^>]*>\n?/g, '').replace(/<script type="importmap">.*?<\/script>\n?/s, '')
  .replace(/<script type="module" src="\.\/src\/main\.js"><\/script>/, () => `<script>${JUMP ? "window.__SAVEKEY='skytide-test-v1';" : ''}window.__ASSETS=${JSON.stringify(assets)};</script>\n<script>${esc(r.outputFiles[0].text)}</script>`);
if (JUMP) html = html.replace(/<title>[^<]*/, '<title>Skytide, test version').replace(/<meta name="claude:search"[^>]*>\n?/, '');
const out = OUT || path.join(root, JUMP ? 'skytide-test.html' : 'skytide.html'); fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
