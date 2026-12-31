/* Finds what is on disk, so nobody keeps a list. Used by the build and by Node tests alike. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEPTS = ['data', 'render', 'world', 'people', 'player', 'minute', 'talk', 'fight', 'sound', 'ui', 'flow'];
export const SHIPS = ['.json', '.png', '.jpg', '.webp', '.mp3', '.wav'];          // files the host is known to serve
const ls = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter(e => e.name[0] !== '.').sort((a, b) => a.name < b.name ? -1 : 1) : [];
export const walk = d => ls(d).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
/* a place to build that nobody else is using, gone when the program ends */
export function scratch(name) { const d = path.join(ROOT, '.cache', `${name}-${process.pid}`); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true })); return d; }
/* src/<department>/content/<kind>/<id>.json (or .js, export default), and src/<department>/script/ the same way: what people say. Two files may not share a kind and an id */
export function contentFiles(root = ROOT) {
  const out = [], seen = new Map();
  for (const dept of DEPTS) for (const part of ['content', 'script']) for (const kind of ls(path.join(root, 'src', dept, part))) if (kind.isDirectory() && kind.name !== 'tests') for (const f of ls(path.join(root, 'src', dept, part, kind.name))) {
    const ext = path.extname(f.name); if (ext !== '.json' && ext !== '.js') continue; const id = path.basename(f.name, ext), key = kind.name + '/' + id, file = path.join(root, 'src', dept, part, kind.name, f.name);
    if (seen.has(key)) throw new Error(`two files are both ${key}: ${seen.get(key)} and ${file}`); seen.set(key, file); out.push({ dept, kind: kind.name, id, file });
  } return out;
}
/* assets/<department>/anything */
export function assetFiles(root = ROOT) {
  return walk(path.join(root, 'assets')).map(file => {
    const name = path.relative(path.join(root, 'assets'), file).split(path.sep).join('/'), ext = path.extname(file); if (ext === '.md' || ext === '.txt') return null;
    if (!SHIPS.includes(ext)) throw new Error(`assets/${name}: ${ext} files cannot be served. Use ${SHIPS.join(' ')}`);
    const b = fs.readFileSync(file), h = crypto.createHash('sha1').update(b).digest('hex').slice(0, 8); return { name, file, bytes: b.length, url: 'assets/' + name.slice(0, -ext.length) + '.' + h + ext };
  }).filter(Boolean);
}
/* src/<department>/room.js is ?room=<department>; src/<department>/rooms/<name>.js is ?room=<department>/<name> */
export function roomFiles(root = ROOT) {
  const out = []; for (const d of DEPTS) { const one = path.join(root, 'src', d, 'room.js'); if (fs.existsSync(one)) out.push({ id: d, file: one }); for (const f of ls(path.join(root, 'src', d, 'rooms'))) if (f.name.endsWith('.js')) out.push({ id: d + '/' + f.name.slice(0, -3), file: path.join(root, 'src', d, 'rooms', f.name) }); } return out;
}
