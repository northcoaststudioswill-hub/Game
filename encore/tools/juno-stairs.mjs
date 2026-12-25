// Up and down every staircase at a trot, at a charge, and with the cup. node tools/juno-stairs.mjs
import { openGame } from './lib.mjs'; import { start, end } from './film.mjs';
const g = await openGame({ level: 'store', floor: 0, q: 'low', w: 640, h: 360 }); if (!(await g.eval(() => !!G.booted))) { console.log(await g.eval(() => G.errors)); process.exit(2); } if (process.env.FILM) await start(g);
console.log((await g.eval(() => {
  const P = G.player, V = G.THREE.Vector3, out = []; for (const m of [...G.physics.movers]) if (/gate/i.test(m.id || m.object?.name || '')) G.physics.removeMover(m); for (let f = 0; f < 4; f++) G.events.emit('centre:break', { floor: f }); G.test.run(3, {});
  const st = [[-32, 14, -14, 0], [32, -14, 14, 1], [-32, 14, -14, 2], [32, -14, 14, 3]]; let clonk = 0; G.events.on('player:clonk', e => { clonk++; }); G.events.on('player:scramble', e => out.push('   scramble at ' + e.pos.toArray().map(v => v.toFixed(1))));
  for (const [x, z0, z1, f] of st) for (const [name, up, o] of [['up trot', 1, {}], ['up charge', 1, { charge: true }], ['down trot', 0, {}], ['down charge', 0, { charge: true }]]) {
    const a = up ? z0 : z1, b = up ? z1 : z0, y = up ? f * 11 : f * 11 + 11; P.revive(); P.teleport(new V(x, y + .3, a), a > b ? Math.PI : 0); clonk = 0; G.cam.snap(); let t = 0, air = 0, jerk = 0, vy = P.pos.y, cupm = 0; P.cup.take(); P.cup.rattle = 0; const c0 = G.game.stats.cupCracks;
    while (Math.sign(b - P.pos.z) === Math.sign(b - a) && t < 8) { G.test.run(1 / 60, { ...o, world: { x: (x - P.pos.x) * .3, z: Math.sign(b - a) } }); t += 1 / 60; if (!P.grounded) air++; jerk = Math.max(jerk, Math.abs(P.pos.y + P.visualOffset - vy)); vy = P.pos.y + P.visualOffset; cupm = Math.max(cupm, P.cup.rattle); if (o.charge) P.cup.rattle = 0; } P.cup.drop();
    out.push(`${Math.abs(P.pos.y - (up ? f * 11 + 11 : f * 11)) < .3 && t < 8 ? 'PASS' : 'FAIL'}  stairs ${f}-${f + 1} ${name}: ${t.toFixed(1)} s, end y ${P.pos.y.toFixed(1)}, airborne frames ${air}, biggest step ${jerk.toFixed(2)} m, clonks ${clonk}${o.charge ? '' : ', cup max ' + cupm.toFixed(2)}`);
  } return out; })).join('\n')); if (process.env.FILM) await end(g); await g.close();
