import { build } from '/tmp/claude-0/-home-user/b7bd90ab-6317-562e-982f-c5437a7c53e1/scratchpad/up5/new/hollowkin/hollowkin/node_modules/esbuild/lib/main.js';
import fs from 'fs'; import path from 'path';
const [dir, entry, map] = [process.argv[2], process.argv[3], JSON.parse(process.argv[4])];
const plugin = { name: 'importmap', setup(b) { b.onResolve({ filter: /^three/ }, a => { for (const [k, v] of Object.entries(map).sort((x, y) => y[0].length - x[0].length)) { if (a.path === k || (k.endsWith('/') && a.path.startsWith(k))) return { path: path.resolve(dir, v + (k.endsWith('/') ? a.path.slice(k.length) : '')) }; } }); } };
await build({ entryPoints: [path.join(dir, entry)], bundle: true, format: 'esm', minify: true, outfile: path.join(dir, 'app.js'), plugins: [plugin], loader: { '.png': 'file', '.jpg': 'file', '.glsl': 'text', '.wgsl': 'text' }, logLevel: 'error', target: 'es2020' });
console.log('ok', fs.statSync(path.join(dir, 'app.js')).size);
