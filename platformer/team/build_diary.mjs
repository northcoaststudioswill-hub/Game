// Builds diary/index.html from team/log.jsonl (the real message bus), team/chapters.json (Leader's notes) and team/shots.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), out = path.join(dir, '../diary');
const log = fs.readFileSync(path.join(dir, 'log.jsonl'), 'utf8').split('\n').filter(Boolean).map((l, i) => ({ id: i + 1, ...JSON.parse(l) }));
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'chapters.json'), 'utf8'));
const used = new Set();
function img(p) {
  if (!p) return null; const src = path.isAbsolute(p) ? p : fs.existsSync(path.join(dir, '..', p)) ? path.join(dir, '..', p) : path.join(dir, 'shots', path.basename(p)); if (!fs.existsSync(src)) return null;
  const name = (src.includes('/posted/') ? 'm' : '') + path.basename(src).replace(/\.\w+$/, '') + '.jpg', dst = path.join(out, 'img', name);
  if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-vf', "scale='min(1280,iw)':-2", '-q:v', '4', dst]);
  used.add(name); return 'img/' + name;
}
const kept = id => ['.png', '.jpg'].map(e => path.join(dir, 'shots/posted', id + e)).find(f => fs.existsSync(f));
const msgs = log.map(m => ({ ...m, img: m.img ? img(kept(m.id) || m.img.split(',')[0]) : undefined }));
meta.gallery = (meta.gallery || []).map(g => ({ ...g, img: img(g.img) })).filter(g => g.img); if (meta.cover) meta.cover = img(meta.cover);
for (const f of fs.readdirSync(path.join(out, 'img'))) if (!used.has(f)) fs.rmSync(path.join(out, 'img', f));
const data = JSON.stringify({ msgs, ...meta, updated: new Date().toISOString() }).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(dir, 'diary.template.html'), 'utf8').replace('/*DATA*/', () => data));
console.log('diary:', msgs.length, 'messages,', used.size, 'images');
