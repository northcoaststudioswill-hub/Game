import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({});
const oj = loadGame(env, '/home/user/oddjobs/odd-jobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(30);
const W = env.g.window;
const LM = Object.values(oj.LANDMARKS);
console.log(LM.map(l => `${l.id}:${l.name}[${l.side}]@${l.x},${l.z} door ${l.door && l.door.x},${l.door && l.door.z}`).join('\n'));
console.log('ROADS', JSON.stringify(oj.ROADS));
const N = Array.isArray(oj.NPCS) ? oj.NPCS : Object.values(oj.NPCS);
console.log('NPCS', N.map(n => (n.id || n.name) + '@' + Math.round(n.x) + ',' + Math.round(n.z)).join(' '));
console.log('__oj* globals', Object.keys(W).filter(k => k.startsWith('__oj')).join(' '));
const C = 6, X0 = -330, X1 = 330, Z0 = -230, Z1 = 260;
const rows = [];
for (let z = Z0; z < Z1; z += C) { let r = ''; for (let x = X0; x < X1; x += C) {
  let ch = '.';
  for (const b of oj.COLL) if (b.x0 < x + C && b.x1 > x && b.z0 < z + C && b.z1 > z) { ch = '#'; break; }
  if (ch === '.') for (const rd of oj.ROADS) { const [a, b2, c, d] = rd; const hw = 7; if (x + C > Math.min(a, c) - hw && x < Math.max(a, c) + hw && z + C > Math.min(b2, d) - hw && z < Math.max(b2, d) + hw) { ch = '='; break; } }
  if (ch === '.') for (const c2 of oj.CIRC) if (c2.r > 1.2 && Math.hypot(c2.x - x - C / 2, c2.z - z - C / 2) < c2.r + C / 2) { ch = 'o'; break; }
  r += ch; } rows.push((String(z).padStart(5)) + ' ' + r); }
console.log('x from', X0, 'cell', C); console.log(rows.join('\n'));
