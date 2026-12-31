/* node tools/sculpt/try.mjs <command...>      runs any of the slice's commands on a copy in which src/people/index.js hands over to src/people/core:
     node tools/sculpt/try.mjs node tests/run.mjs --logic
     node tools/sculpt/try.mjs node tools/shoot.mjs "at=step&tier=high" /tmp/a.jpg
   Until that one line is in index.js itself, this is how the figures are seen in the game. Harmless afterwards: it changes nothing that is already so. */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { ROOT } from '../scan.mjs';
const LINES = "\nimport { install as core } from './core/install.js'; import { overlap } from './outline.js'; import { castFigure } from './cast/index.js';\nexport const install = game => core(game, overlap, { cast: castFigure });\n";
export function copy() {
  const dir = path.join(ROOT, '.cache', 'try-' + process.pid); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  for (const f of fs.readdirSync(ROOT)) if (!['node_modules', '.cache', 'dist'].includes(f) && !f.startsWith('dist-')) fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true }); fs.symlinkSync(fs.realpathSync(path.join(ROOT, 'node_modules')), path.join(dir, 'node_modules'));
  const i = path.join(dir, 'src/people/index.js'), s = fs.readFileSync(i, 'utf8'); if (!/core\/install\.js/.test(s)) fs.writeFileSync(i, s.slice(0, s.indexOf('*/') + 2) + (/core\/poses/.test(fs.readFileSync(path.join(dir, 'src/people/cast/index.js'), 'utf8')) ? LINES : LINES.replace(/import \{ castFigure[^;]*;/, '').replace(', { cast: castFigure }', ''))); return dir;
}
if (process.argv[1] && import.meta.url === new URL('file://' + path.resolve(process.argv[1])).href) { const d = copy(), a = process.argv.slice(2), r = spawnSync(a[0], a.slice(1), { cwd: d, stdio: 'inherit' }); const out = path.join(d, 'tests/out'); process.exit(r.status || 0); }
