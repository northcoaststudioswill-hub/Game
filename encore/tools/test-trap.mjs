// Can the building trap a player? Drops the bull on a grid of spots on every floor, both phases, then steers at 8 headings with leaps. Any spot he cannot leave by 5 m is a trap.
import { openGame } from './lib.mjs'; let bad = 0, n = 0;
for (const phase of ['up', 'down']) { const g = await openGame({ level: 'store', phase, q: 'low' });
  for (let f = 0; f < 5; f++) { const r = await g.eval(async ([f, phase]) => {
    const out = [], P = G.player, V = (x, y, z) => new G.THREE.Vector3(x, y, z); let n = 0; for (const e of [...G.foes.encounters]) G.foes.encounters.delete(e); for (const i of G.stock.items) if (Math.abs(i.pos.y - f * 11) < 5) i.alive = i.alive; G.test.run(.2);
    for (let x = -34.5; x <= 34.6; x += 4.6) for (let z = -25.5; z <= 25.6; z += 4.25) { const h = G.physics.groundAt(x, f * 11 + 5, z, 5.5); if (!h) continue; n++; P.teleport(V(x, h.point.y + .1, z), 0); P.revive(); G.test.run(.15); const p0 = P.pos.clone(); let esc = false, max = 0; for (let k = 0; k < 8 && !esc; k++) { const a = k * 2.36; G.test.run(1.5, t => ({ world: { x: Math.cos(a), z: Math.sin(a) }, jump: t % .8 < .15, charge: t > .5 }), 60, () => { max = Math.max(max, P.pos.distanceTo(p0)); if (max > 5) { esc = true; return false; } }); if (G.game.state !== 'playing') { G.test.run(1.6); esc = true; } } if (!esc) out.push([x, z, +max.toFixed(1), P.pos.toArray().map(v => +v.toFixed(1)).join(',')]); }
    return { n, out }; }, [f, phase]); n += r.n; bad += r.out.length; console.log(phase, 'floor', f, 'spots', r.n, 'traps', r.out.length, JSON.stringify(r.out.slice(0, 6))); }
  await g.close(); }
console.log(bad ? 'FAIL' : 'PASS', n, 'spots,', bad, 'traps');
