// NODE=1 node tools/pip-corner.mjs   WALKS OFF THE OPEN PAIR IN RED (Tess #337): pans at rest first, he stands in one, with or without his bell, and walks off in 16 directions from the middle, at full tilt, slowly, and stopping at 2.6 to 3.6 m, where the corner of the hole is. Who falls through beside the pan? Who did not stand at the start is counted apart and proves nothing.
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'scales', q: 'low' });
const r = await g.eval(() => { const V = G.THREE.Vector3, P = G.player, [A, B] = G.scales.r1b.items, out = {}; G.test.run(3, {}, 60);
  for (const bell of [0, 1]) { const o = out[bell ? 'bell on' : 'without'] = { walked: 0, fell: 0, notStanding: 0, where: [] };
    for (const [n, q] of [['A', A], ['B', B]]) for (const [n2, mag, stop] of [['full', 1, 99], ['slow', .35, 99], ['stop 2.6', .6, 2.6], ['stop 3.1', .6, 3.1], ['stop 3.6', .6, 3.6]]) for (let k = 0; k < 16; k++) { const ox = 0, oz = 0;
      P.teleport(new V(0, 13.3, -12), 0); P.health = 4; if (G.move.mode !== 'on') { G.game.setCheckpoint(new V(0, 13.1, -12), 0); G.events.emit('player:respawn', {}); P.teleport(new V(0, 13.3, -12), 0); }
      for (let i = 0; i < 40 && (Math.abs(A.y - 13) > .1 || Math.abs(B.y - 13) > .1 || i < 3); i++) G.test.run(.25, {}, 60);
      P.teleport(new V(q.at[0] + ox, q.y + .15, q.at[1] + oz), 0); G.test.run(.3, {}, 60); if (!bell) { G.test.run(.35, { slam: true }, 60); G.test.run(1, {}, 60); }
      if (!P.grounded || Math.abs(P.pos.y - q.y) > .6 || (G.move.mode === 'on') !== !!bell) { o.notStanding++; continue; }
      o.walked++; const a = k * Math.PI / 8, w = { x: Math.sin(a) * mag, z: Math.cos(a) * mag }; let halt = false; for (let t = 0; t < 4; t += 1 / 60) { halt ||= Math.hypot(P.pos.x - q.at[0], P.pos.z - q.at[1]) > stop; G.test.run(1 / 60, halt ? {} : { world: w }, 60); if (P.pos.y < Math.min(q.y, 13) - 1.2 && P.pos.y < 11) { o.fell++; o.where.push(`${n} ${n2} dir ${k} ${(P.pos.x - q.at[0]).toFixed(1)},${(P.pos.z - q.at[1]).toFixed(1)} pan ${q.y.toFixed(1)}`); break; } } } }
  return { ...out, r: A.r, err: G.errors.slice(0, 2).map(String) }; });
console.log(JSON.stringify(r)); await g.close(); process.exit(r.without.fell || r['bell on'].fell || r.err.length ? 1 : 0);
