// Builds diary/index.html from team/log.jsonl (the real message bus), team/chapters.json (Leader's notes) and team/shots.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), out = path.join(dir, '../diary');
const log = fs.readFileSync(path.join(dir, 'log.jsonl'), 'utf8').split('\n').filter(Boolean).map((l, i) => ({ id: i + 1, ...JSON.parse(l) }));
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'chapters.json'), 'utf8'));
const used = new Set(), seen = new Map();
function img(p) {
  if (!p) return null; const src = path.isAbsolute(p) ? p : fs.existsSync(path.join(dir, '..', p)) ? path.join(dir, '..', p) : path.join(dir, 'shots', path.basename(p)); if (!fs.existsSync(src)) return null;
  const h = createHash('md5').update(fs.readFileSync(src)).digest('hex'); if (seen.has(h)) return seen.get(h);
  const name = (src.includes('/posted/') ? 'm' : '') + path.basename(src).replace(/\.\w+$/, '') + '.jpg', dst = path.join(out, 'img', name);
  if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-vf', "scale='min(960,iw)':-2", '-q:v', '9', dst]);
  used.add(name); seen.set(h, name); return name;
}
const kept = id => ['.png', '.jpg'].map(e => path.join(dir, 'shots/posted', id + e)).find(f => fs.existsSync(f));
const msgs = log.map(m => ({ ...m, img: m.img ? img(kept(m.id) || m.img.split(',')[0]) : undefined }));
meta.gallery = (meta.gallery || []).map(g => ({ ...g, img: img(g.img) })).filter(g => g.img); if (meta.cover) meta.cover = img(meta.cover);
for (const f of fs.readdirSync(path.join(out, 'img'))) if (!used.has(f)) fs.rmSync(path.join(out, 'img', f));
const pics = Object.fromEntries([...used].map(n => [n, 'data:image/jpeg;base64,' + fs.readFileSync(path.join(out, 'img', n)).toString('base64')]));
const data = JSON.stringify({ msgs, ...meta, pics, updated: new Date().toISOString() }).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(dir, 'diary.template.html'), 'utf8').replace('/*DATA*/', () => data));
console.log((fs.statSync(path.join(out, 'index.html')).size / 1e6).toFixed(1) + ' MB'); console.log('diary:', msgs.length, 'messages,', used.size, 'images');
