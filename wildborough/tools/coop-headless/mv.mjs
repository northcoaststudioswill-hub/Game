// Carrying furniture, over and over, between random homes: how often does it get there in one go, and where does it slip?
// node --import ./reg.mjs mv.mjs [trips]
import { start } from './common.mjs';
const S = await start({}), g = S.g, M = g.moving, P1 = S.P(0), P2 = S.P(1), N = +(process.argv[2] || 6), col = g.world.col; let done = 0, slips = 0; const seen = [];
const sd = M.setDown.bind(M); M.setDown = (p, sl) => { if (sl) { slips++; const J = M.J, d = Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z), what = [P1, P2].map((p) => { const L = col.near(p.pos.x, p.pos.z, 0.9, 'world').filter((c) => { const q = { x: p.pos.x, z: p.pos.z }; return c.enabled && !c.walkable && (c.type === 'circle' ? Math.hypot(q.x - c.x, q.z - c.z) < c.r + 0.6 : true); }).slice(0, 2).map((c) => `${c.type}${c.tag ? ':' + c.tag : ''}@${c.x.toFixed(1)},${c.z.toFixed(1)}${c.r ? ' r' + c.r.toFixed(2) : ` ${c.hx.toFixed(1)}x${c.hz.toFixed(1)}`}`); return `(${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}) sp${Math.hypot(p.vel.x, p.vel.z).toFixed(1)} [${L.join(' ')}]`; }); seen.push(`${J.npc}→${J.to} gap ${d.toFixed(1)}, ${Math.hypot(J.x - J.tx, J.z - J.tz).toFixed(0)} m to go: June ${what[0]} Otis ${what[1]}`); } sd(p, sl); };
g.state.hour = 10;
for (let k = 0; k < N; k++) {
  M.clear(); for (let i = 0; i < 60 && (!g.state.moving || g.state.moving.none); i++) { g.state.moving = null; M.roll(); } const J = g.state.moving; g.state.hour = 10; S.place(0, J.x + 1.2, J.z); S.place(1, J.x - 1.2, J.z); P1.yaw = -Math.PI / 2; P2.yaw = Math.PI / 2; S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(20); const s0 = slips;
  // the straight way, as somebody new to town would try it
  S.walk({ 0: { x: J.tx + 0.9, z: J.tz }, 1: { x: J.tx - 0.9, z: J.tz } }, { maxS: 100, stop: 1.6 }); if (J.done && slips === s0) done++; else if (slips === s0) seen.push(`${J.npc}→${J.to} never arrived: June ${P1.pos.x.toFixed(1)},${P1.pos.z.toFixed(1)} Otis ${P2.pos.x.toFixed(1)},${P2.pos.z.toFixed(1)} held ${M.held.length} to ${J.tx.toFixed(1)},${J.tz.toFixed(1)}`); for (const q of M.held.slice()) M.release(q); J.done = true; g.state.moving = null;
}
console.log(`${done}/${N} in one go, ${slips} slips`); for (const s of seen) console.log('  ', s); process.exit();
