/* node build.mjs [--dev] [--mine=people[,world]] [--out=dir]
   Makes a folder of static files: index.html, one hashed script, assets/. Under a second.
   --dev    not minified, readable stack traces
   --mine   takes only your department(s) from this folder and everybody else's from the last commit, so a half-finished
            file next door cannot stop you. The result goes to dist-<you>/ */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import * as esbuild from 'esbuild';
import { ROOT, contentFiles, assetFiles, roomFiles, SHIPS } from './tools/scan.mjs'; import { mineRoot } from './tools/mine.mjs';
/* what goes to players: the file without its notes and without what is true. A curious person who opens the script learns nothing they should not */
const HIDE = new Set(['_note', '_extra', 'truth']), ship = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8'), (k, v) => HIDE.has(k) ? undefined : v); } catch (e) { throw new Error(`${path.relative(ROOT, f)}: ${e.message}`); } };
const opt = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([\w-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));

export async function build({ dev = false, mine = '', out = '', quiet = false } = {}) {
  const t0 = performance.now(), root = mine ? mineRoot(mine) : ROOT, dist = path.resolve(ROOT, out || (mine ? 'dist-' + mine.replace(/\W+/g, '-') : 'dist')), assets = assetFiles(root); fs.mkdirSync(dist, { recursive: true });
  const js = s => JSON.stringify(s), virtual = {
    '#content': () => { const L = contentFiles(root), kinds = {}; const imp = L.map((c, i) => { (kinds[c.kind] ??= []).push(`${js(c.id)}: c${i}`); return c.file.endsWith('.json') ? `const c${i} = ${JSON.stringify(ship(c.file))};` : `import c${i} from ${js(c.file)};`; }); return imp.join('\n') + `\nexport default { ${Object.entries(kinds).map(([k, v]) => `${js(k)}: { ${v.join(', ')} }`).join(', ')} };`; },
    '#assets': () => `export default ${js(Object.fromEntries(assets.map(a => [a.name, { url: a.url, bytes: a.bytes }])))};`,
    '#rooms': () => `export default { ${roomFiles(root).map(r => `${js(r.id)}: () => import(${js(r.file)}).then(m => m.default)`).join(', ')} };`
  };
  const plugin = { name: 'studio', setup(b) { b.onResolve({ filter: /^#(content|assets|rooms)$/ }, a => ({ path: a.path, namespace: 'studio' })); b.onLoad({ filter: /.*/, namespace: 'studio' }, a => ({ contents: virtual[a.path](), resolveDir: root, loader: 'js' })); } };
  let commit = 'dev'; try { commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* not a checkout */ }
  const r = await esbuild.build({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, write: false, outdir: dist, format: 'iife', target: 'es2022', minify: !dev, sourcemap: dev ? 'inline' : false, legalComments: 'eof', loader: { '.woff2': 'dataurl', '.svg': 'text', '.jpg': 'dataurl' }, define: { __BUILD__: js(commit) }, nodePaths: [path.join(ROOT, 'node_modules')], plugins: [plugin], logLevel: 'silent' });
  const code = r.outputFiles.find(f => f.path.endsWith('.js')).contents, css = r.outputFiles.find(f => f.path.endsWith('.css'))?.text || '', name = `game.${crypto.createHash('sha1').update(code).digest('hex').slice(0, 10)}.js`;
  const still = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'src/still.jpg')).toString('base64');
  /* no <html>, no <head>: the host puts the page in its own skeleton, and a browser that gets it bare makes the same one. The script is a plain
     one, not a module, because a sandboxed frame may not load modules */
  const html = `<!doctype html>\n<meta charset="utf-8">\n` + fs.readFileSync(path.join(root, 'src/index.html'), 'utf8').replace('<div id="scn">', () => `<style>${css}#scn #still{background-image:url(${still})}</style>\n<div id="scn">`) + `<script src="${name}"></script>\n`;
  const keep = new Set(['index.html', name, ...assets.map(a => a.url)]); fs.writeFileSync(path.join(dist, 'index.html'), html); fs.writeFileSync(path.join(dist, name), code);
  for (const a of assets) { const to = path.join(dist, a.url); if (!fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(a.file, to); } }
  const sweep = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { sweep(f); if (!fs.readdirSync(f).length) fs.rmdirSync(f); } else if (!keep.has(path.relative(dist, f).split(path.sep).join('/'))) fs.unlinkSync(f); } }; sweep(dist);
  const boot = assets.filter(a => a.name.split('/')[1] === 'boot').reduce((s, a) => s + a.bytes, 0), sizes = { html: Buffer.byteLength(html), js: code.length, boot, total: Buffer.byteLength(html) + code.length + assets.reduce((s, a) => s + a.bytes, 0) }; sizes.first = sizes.html + sizes.js + boot;
  const odd = [...keep].filter(f => !['.html', '.js', '.css', ...SHIPS].includes(path.extname(f))); if (odd.length) throw new Error('the host cannot serve ' + odd.join(', '));
  if (!dev && sizes.first > 3e6) console.warn(`WARNING: ${(sizes.first / 1e6).toFixed(2)} MB before the first picture. The limit is 3`); if (sizes.total > 25e6) console.warn(`WARNING: ${(sizes.total / 1e6).toFixed(1)} MB in all. The limit is 25`);
  if (!quiet) console.log(`${path.relative(process.cwd(), dist) || dist}  ${name}  first ${(sizes.first / 1e6).toFixed(2)} MB, all ${(sizes.total / 1e6).toFixed(2)} MB, ${assets.length} assets  ${Math.round(performance.now() - t0)} ms`);
  return { dist, name, sizes, ms: performance.now() - t0 };
}
if (import.meta.url === new URL('file://' + path.resolve(process.argv[1] || '')).href) build({ dev: !!opt.dev, mine: opt.mine || '', out: opt.out || '' }).catch(e => { for (const m of e.errors || []) console.error(`${m.location ? m.location.file + ':' + m.location.line + ': ' : ''}${m.text}`); if (!e.errors) console.error(e.message); process.exit(1); });
