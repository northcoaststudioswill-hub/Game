import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.json': 'application/json', '.wav': 'audio/wav' };
export function serve(port = 0) {
  return new Promise(r => { const s = http.createServer((q, a) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(a);
  }).listen(port, () => r({ port: s.address().port, close: () => s.close() })); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(+process.argv[2] || 8080).then(s => console.log('http://localhost:' + s.port));
