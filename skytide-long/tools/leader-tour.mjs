// Contact sheet of a level: camera follows the bot route points. node tools/leader-tour.mjs <level> <out> "x,z;x,z..." [q]
import { openGame } from './lib.mjs'; import { execFileSync } from 'child_process';
const [level, out, pts, q = 'medium'] = process.argv.slice(2); const g = await openGame({ level, q, w: 640, h: 360 }); await g.run(1); const fs = [];
const list = pts ? pts.split(';').map(p => p.split(',').map(Number)) : await g.eval(() => { const P = G.game.level.entities.filter(e => /checkpoint|gong|finish|relic|encounter/.test(e.type)).map(e => { const p = e.pos; return [p.x ?? p[0], p.z ?? p[2], (p.y ?? p[1])]; }); return P.slice(0, 12); });
for (let i = 0; i < list.length; i++) { const [x, z, y] = list[i];
  await g.eval(([x, z, y]) => { const h = G.physics.groundAt(x, (y ?? 80) + 3, z, 120); const p = G.player.pos.clone().set(x, h ? h.point.y + .1 : y ?? 5, z + 2); G.player.teleport(p, Math.PI); G.cam.snap(); }, [x, z, y]); await g.run(.6); fs.push(await g.shot(`_t${i}`)); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fs.flatMap(f => ['-i', f]), '-filter_complex', fs.map((_, i) => `[${i}]`).join('') + `xstack=inputs=${fs.length}:layout=${fs.map((_, i) => `${i % 3 * 640}_${Math.floor(i / 3) * 360}`).join('|')}:fill=black`, '-frames:v', '1', `team/shots/${out}.png`]); await g.close();
