// Bundles the game into one offline HTML file: node tools/build-single.mjs [out.html]   (needs esbuild; set ESBUILD to its module path)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const root = process.env.FROM || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), game = path.join(root, 'game');
const target = process.argv[2] || path.join(root, 'longlegs.html'); fs.rmSync(target, { force: true });   // an old file must never be taken for the new one
const esbuild = createRequire(import.meta.url)(process.env.ESBUILD || (fs.existsSync('/tmp/claude-0/s/813070407506/scratchpad/npm/node_modules/esbuild') ? '/tmp/claude-0/s/813070407506/scratchpad/npm/node_modules/esbuild' : 'esbuild'));
const alias = { name: 'alias', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(game, 'vendor/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(game, 'vendor/jsm', a.path.slice(13)) }));
  // main.js loads its modules by name: a bundler cannot see that. Between LOAD and DAOL a table of real imports is put in; what is not there yet goes without, what does not parse stops the build
  b.onLoad({ filter: /src[\\/]main\.js$/ }, a => { const t = fs.readFileSync(a.path, 'utf8'), own = path.dirname(a.path), k = [...t.match(/const MODULES = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]), here = k.filter(n => fs.existsSync(path.join(own, n + '.js'))), out = t.replace(/\/\*LOAD\*\/[\s\S]*?\/\*DAOL\*\//, () => 'return __M[k] ? __M[k]() : null;'); if (out === t) throw new Error('main.js loads its modules in another way now: tell the build'); console.log('in:', here.join(' '), '| goes without (stand-in or nothing):', k.filter(n => !here.includes(n)).join(' ') || 'nothing'); return { loader: 'js', resolveDir: own, contents: `const __M = {${here.map(n => `${n}: () => import('./${n}.js')`).join(', ')}};\n` + out }; });
  // import('./x.js') of a file that is not there yet: it fails inside the file, nothing is asked for outside
  b.onResolve({ filter: /^\.\.?\// }, a => fs.existsSync(path.join(a.resolveDir, a.path)) ? null : (console.log('not there, asked for by', path.basename(a.importer) + ':', a.path), { path: a.path, namespace: 'gone' })); b.onLoad({ filter: /.*/, namespace: 'gone' }, a => ({ contents: `export default null; throw new Error('not there: ${a.path}');` }));
  b.onResolve({ filter: /^three-mesh-bvh$/ }, () => ({ path: path.join(game, 'vendor/three-mesh-bvh.js') }));
} };
const r = await esbuild.build({ entryPoints: [path.join(game, 'src/main.js')], bundle: true, format: 'iife', minify: true, write: false, plugins: [alias], target: 'es2022', logLevel: 'warning', define: { 'import.meta.url': '__base' }, banner: { js: 'var __base=location.href;' } });
const assets = {}; const dir = path.join(game, 'assets'); if (fs.existsSync(dir))
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(mp3|jpg|png|json)$/.test(f)) assets[path.relative(game, p)] = (f.endsWith('.mp3') ? 'data:audio/mpeg' : f.endsWith('.jpg') ? 'data:image/jpeg' : f.endsWith('.json') ? 'data:application/json' : 'data:image/png') + ';base64,' + fs.readFileSync(p).toString('base64'); } })(dir);
let html = fs.readFileSync(path.join(game, 'index.html'), 'utf8'); const cssFile = path.join(game, 'src/ui/ui.css'), css = fs.existsSync(cssFile) ? fs.readFileSync(cssFile, 'utf8') : '', esc = s => s.replace(/<\/script/gi, '<\\/script');
html = html.replace(/<link rel="stylesheet" href="\.\/src\/ui\/ui\.css">/, () => `<style>${css}</style>`).replace(/<link rel="modulepreload"[^>]*>\n?/g, '').replace(/<script type="importmap">.*?<\/script>\n?/s, '')
  .replace(/<script type="module" src="\.\/src\/main\.js"><\/script>/, () => `<script>window.__ASSETS=${JSON.stringify(assets)};</script>\n<script>${esc(r.outputFiles[0].text)}</script>`);
const out = process.argv[2] || path.join(root, 'longlegs.html'); fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
