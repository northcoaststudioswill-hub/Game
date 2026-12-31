/* node tools/import-studio.mjs <folder with map.json and minute.json>
   Brings the puzzle designer's two files in as maps/ferry and minutes/friday. Run it again whenever they change; do not edit the copies. */
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './scan.mjs'; const from = process.argv[2]; if (!from) { console.error('which folder?'); process.exit(1); }
for (const [a, b] of [['map.json', 'src/world/content/maps/ferry.json'], ['minute.json', 'src/minute/content/minutes/friday.json']]) { const j = JSON.parse(fs.readFileSync(path.join(from, a), 'utf8')); const to = path.join(ROOT, b); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, JSON.stringify(j) + '\n'); console.log(b, (fs.statSync(to).size / 1024).toFixed(0) + ' KB'); }
