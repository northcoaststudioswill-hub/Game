// Bundles the game into one offline HTML file: node tools/build-single.mjs [out.html]   (needs esbuild; set ESBUILD to its module path)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), game = path.join(root, 'game');
const target = process.argv[2] || path.join(root, 'the-long-line.html'); fs.rmSync(target, { force: true });   // an old file must never be taken for the new one
const esbuild = createRequire(import.meta.url)(process.env.ESBUILD || (fs.existsSync('/tmp/claude-0/s/813070407506/scratchpad/npm/node_modules/esbuild') ? '/tmp/claude-0/s/813070407506/scratchpad/npm/node_modules/esbuild' : 'esbuild'));
const alias = { name: 'alias', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(game, 'vendor/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(game, 'vendor/jsm', a.path.slice(13)) }));
  // main.js and hand/play.js load by name what is there; a bundler cannot see that, so the names become real imports here
  b.onLoad({ filter: /src[\\/](main|hand[\\/]play)\.js$/ }, a => { const t = fs.readFileSync(a.path, 'utf8'), dir = path.dirname(a.path), urls = [...new Set([...t.matchAll(/'(\.\.?\/[\w\/-]+\.js)'/g)].map(m => m[1]))].filter(u => fs.existsSync(path.join(dir, u))); return { loader: 'js', contents: `const __M = {${urls.map(u => `'${u}': () => import('${u}')`).join(', ')}};\n` + (/play\.js$/.test(a.path) ? swapPlay : swap)(t) }; });
  b.onResolve({ filter: /^three-mesh-bvh$/ }, () => ({ path: path.join(game, 'vendor/three-mesh-bvh.js') }));
} };
const change = (t, a, b, who) => { if (t.split(a).length !== 2) throw new Error(who + ' loads its modules in another way now, mend tools/build-single.mjs'); return t.replace(a, () => b); };
const swap = t => change(change(t, "const u = new URL(f, import.meta.url), r = await fetch(u, { method: 'HEAD' }); if (!r.ok) continue;", 'if (!__M[f]) continue;', 'main.js'), 'await import(f)', 'await __M[f]()', 'main.js');
const swapPlay = t => change(t, "return (await fetch(new URL(f, import.meta.url), { method: 'HEAD' })).ok ? await import(f) : null;", 'return __M[f] ? await __M[f]() : null;', 'play.js');
const r = await esbuild.build({ entryPoints: [path.join(game, 'src/main.js')], bundle: true, format: 'iife', minify: true, write: false, plugins: [alias], target: 'es2022', logLevel: 'warning', define: { 'import.meta.url': '__base' }, banner: { js: 'var __base=location.href;' } });
const assets = {}; const dir = path.join(game, 'assets'); if (fs.existsSync(dir))
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(mp3|jpg|png|json)$/.test(f)) assets[path.relative(game, p)] = (f.endsWith('.mp3') ? 'data:audio/mpeg' : f.endsWith('.jpg') ? 'data:image/jpeg' : f.endsWith('.json') ? 'data:application/json' : 'data:image/png') + ';base64,' + fs.readFileSync(p).toString('base64'); } })(dir);
let html = fs.readFileSync(path.join(game, 'index.html'), 'utf8'); const cssFile = path.join(game, 'src/ui/ui.css'), css = fs.existsSync(cssFile) ? fs.readFileSync(cssFile, 'utf8') : '', esc = s => s.replace(/<\/script/gi, '<\\/script');
html = html.replace(/<link rel="stylesheet" href="\.\/src\/ui\/ui\.css">/, () => `<style>${css}</style>`).replace(/<link rel="modulepreload"[^>]*>\n?/g, '').replace(/<script type="importmap">.*?<\/script>\n?/s, '')
  .replace(/<script type="module" src="\.\/src\/main\.js"><\/script>/, () => `<script>window.__ASSETS=${JSON.stringify(assets)};</script>\n<script>${esc(r.outputFiles[0].text)}</script>`);
const out = process.argv[2] || path.join(root, 'the-long-line.html'); fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
