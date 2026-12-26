// Does the hint beside the angler speak again after a missed ride?   NODE=1 node tools/moss-angler.mjs   (Moss)
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'deep', q: 'low' }); console.log(await g.eval(() => {
  const P = G.player, out = [], ui = G.ui; let T = 0; G.ui = new Proxy(ui, { get: (o, k) => k === 'prompt' ? (a, x) => { if (a) out.push(`${T.toFixed(1)} s  SAYS ${x}`); } : o[k] });
  for (const n of ['angler:wake', 'angler:sleep']) G.events.on(n, () => out.push(`${T.toFixed(1)} s  ${n}`)); const h = G.game.level.entities.find(e => e.type === 'hint' && e.until === 'angler:wake'), p = Array.isArray(h.pos) ? new G.THREE.Vector3(...h.pos) : h.pos, an = [...G.entities].find(e => e.get !== 0 && 'state' in e && e.target?.kind === 'gong' && e.mover);
  const put = () => { const q = G.physics.groundAt(p.x, p.y + 4, p.z + 9, 10); P.teleport(q ? q.point.clone() : p.clone(), Math.PI); P.health = 4; }; G.test.run(1, {}); put();
  for (let i = 0; i < 900; i++) { G.test.run(.1, {}); T += .1;  if (Math.abs(T - 14) < .05 || Math.abs(T - 52) < .05) { an.target.onRing({}); out.push(`${T.toFixed(1)} s  he rings and is left behind`); } if (Math.abs(P.pos.y - p.y) > 5) put(); }
  return out.join('\n') + '\nstate ' + an.state; })); await g.close(); process.exit(0);
