/* A copy of the slice as of the last commit, with only the named departments (code, content, assets) taken from the working folder.
   Ten people share this folder: this is how one of them builds and tests while another is half way through a file. */
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { ROOT, DEPTS } from './scan.mjs';
const made = new Set();
export function mineRoot(mine) {
  const who = mine.split(',').filter(Boolean); for (const w of who) if (!DEPTS.includes(w) && w !== 'core') throw new Error(`no department "${w}": ${DEPTS.join(' ')} core`);
  const dir = path.join(ROOT, '.cache', 'mine-' + who.join('-') + '-' + process.pid); if (!made.has(dir)) { made.add(dir); process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true })); } fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  execSync(`git archive HEAD src assets tools tests package.json | tar -x -C "${dir}"`, { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'], shell: '/bin/bash' });
  for (const w of who) for (const k of ['src', 'assets']) { const from = path.join(ROOT, k, w), to = path.join(dir, k, w); fs.rmSync(to, { recursive: true, force: true }); if (fs.existsSync(from)) fs.cpSync(from, to, { recursive: true }); }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules')); return dir;
}
