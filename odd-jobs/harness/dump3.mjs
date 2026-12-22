import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({});
const oj = loadGame(env, '/home/user/oddjobs/odd-jobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(30);
const W = env.g.window; const lots = W.__oj20.T20.lots;
const zs = new Set(); 
const free = (x0, x1, z0, z1) => {
  for (const b of oj.COLL) if (b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0) return false;
  for (const b of lots) if (b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0) return false;
  for (const c of oj.CIRC) if (c.r > 1.0 && c.x > x0 - c.r && c.x < x1 + c.r && c.z > z0 - c.r && c.z < z1 + c.r) return false;
  for (const [a, b, c, d] of oj.ROADS) { const hw = 9; if (x1 > Math.min(a, c) - hw && x0 < Math.max(a, c) + hw && z1 > Math.min(b, d) - hw && z0 < Math.max(b, d) + hw) return false; }
  return true; };
const roadDist = (x, z) => { let m = 1e9; for (const [a, b, c, d] of oj.ROADS) { const dx = Math.max(Math.min(a, c) - x, 0, x - Math.max(a, c)), dz = Math.max(Math.min(b, d) - z, 0, z - Math.max(b, d)); m = Math.min(m, Math.hypot(dx, dz)); } return m; };
const out = [];
for (const [w, d] of [[40, 30], [30, 26]]) for (let x = -320; x < 320; x += 4) for (let z = -220; z < 250; z += 4) {
  if (!free(x, x + w, z, z + d)) continue; const cx = x + w / 2, cz = z + d / 2; const rd = roadDist(cx, cz); if (rd > d / 2 + 16) continue;
  out.push({ w, d, cx, cz, rd: Math.round(rd), zone: oj.zoneName(cx, cz) }); }
// thin: keep spaced
const keep = []; for (const o of out) { if (keep.every(k => Math.hypot(k.cx - o.cx, k.cz - o.cz) > 28)) keep.push(o); }
console.log(keep.map(o => `${o.w}x${o.d} @${o.cx},${o.cz} road ${o.rd} zone "${o.zone}"`).join('\n'));
