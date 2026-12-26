// Web release: one readable (unminified) script plus stylesheet and assets. node tools/release.mjs <out>   (ESBUILD = path to esbuild module)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), game = path.join(root, 'game'), out = path.resolve(process.argv[2]);
const esbuild = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: [path.join(game, 'src/main.js')], bundle: true, format: 'esm', outfile: path.join(out, 'deadstick.js'), target: 'es2022', logLevel: 'warning', define: { 'import.meta.url': '__base' }, banner: { js: '// Bundled from game/src (see the repository for the separate source files).\nconst __base = new URL("src/core/x.js", document.baseURI).href;' },
  plugins: [{ name: 'alias', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(game, 'vendor/three.module.js') })); b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(game, 'vendor/jsm', a.path.slice(13)) })); b.onResolve({ filter: /^three-mesh-bvh$/ }, () => ({ path: path.join(game, 'vendor/three-mesh-bvh.js') })); } }] });
fs.copyFileSync(path.join(game, 'src/ui/ui.css'), path.join(out, 'ui.css'));
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(game, 'index.html'), 'utf8').replace('./src/ui/ui.css', './ui.css').replace(/<script type="importmap">.*?<\/script>\n?/s, '').replace('./src/main.js', './deadstick.js'));
fs.cpSync(path.join(game, 'assets'), path.join(out, 'assets'), { recursive: true, filter: s => !/\.(md|txt)$/.test(s) });
const L = []; (function w(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? w(p) : L.push(path.relative(out, p) + ' ' + (fs.statSync(p).size / 1e3 | 0) + 'k'); } })(out); console.log(L.join('\n'));
