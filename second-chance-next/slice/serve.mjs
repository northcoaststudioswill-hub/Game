/* node serve.mjs [--port=8111] [--mine=people] [--dev]      builds again whenever a file has changed and the page is asked for.
   /            the game            /?room=people    one department's work            /?room=x   a list of rooms
   /host        the page the way the host shows it: inside another skeleton, in a sandboxed frame where storage is refused */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT, walk } from './tools/scan.mjs'; import { build } from './build.mjs';
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
export function serve(dist, port = 0, before = null) {
  const s = http.createServer(async (q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), page = u === '/' || u === '/index.html'; try { if (page && before) await before(); } catch (e) { r.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); return r.end('The build failed.\n\n' + ((e.errors || []).map(m => `${m.location ? m.location.file + ':' + m.location.line + ': ' : ''}${m.text}`).join('\n') || e.stack)); }
    const head = { 'cache-control': 'no-store', 'access-control-allow-origin': '*' }, d = typeof dist === 'function' ? dist() : dist;
    if (u === '/host') { r.writeHead(200, { ...head, 'content-type': TYPE['.html'] }); return r.end(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts allow-pointer-lock" src="/wrapped${q.url.slice(5)}"></iframe>`); }
    if (u === '/wrapped') { r.writeHead(200, { ...head, 'content-type': TYPE['.html'] }); return r.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="host" content="skeleton"></head><body style="margin:8px">${fs.readFileSync(path.join(d, 'index.html'), 'utf8')}</body></html>`); }
    const f = path.join(d, page ? 'index.html' : u); if (!f.startsWith(d) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, head); return r.end('no such file'); } r.writeHead(200, { ...head, 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }); return new Promise((ok, no) => { s.on('error', no); s.listen(port, '127.0.0.1', () => ok({ port: s.address().port, close: () => new Promise(done => { s.closeAllConnections(); s.close(done); }) })); });
}
if (import.meta.url === new URL('file://' + path.resolve(process.argv[1] || '')).href) {
  const opt = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; })); let stamp = 0, dist = '';
  const newest = () => Math.max(...['src', 'assets', 'tools'].flatMap(d => walk(path.join(ROOT, d))).map(f => fs.statSync(f).mtimeMs)), again = async () => { const n = newest(); if (n > stamp) { dist = (await build({ dev: !!opt.dev, mine: opt.mine || '' })).dist; stamp = n; } };
  await again().catch(e => console.error(e.message)); const s = await serve(() => dist, +(opt.port || 8111), again); console.log(`http://127.0.0.1:${s.port}/   rooms: /?room=x   as the host shows it: /host   Ctrl+C to stop`);
}
