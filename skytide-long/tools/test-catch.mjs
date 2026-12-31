// NODE=1 node tools/test-catch.mjs   The bubble that catches by itself (player/helper.js): when it does and, above all, when it does not. (Hana)
import { openGame } from './lib.mjs'; let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x ?? ''); }; const g = await openGame({ level: 'cathedral', q: 'low' });
const one = o => g.eval(o => { const P = G.player, V = G.THREE.Vector3, S = G.save.data.settings, got = []; P.help.levelStart(); if (o.off) S.assistCatch = false; else delete S.assistCatch; const off = G.events.on('help', e => { if (e.slip && e.step === 'take') got.push(1); }); const kind = o.kind || 'jump', out = [];
  // the stone at (9.75, -76.6), y 23; a free column beside it down to the floor at 8
  let col = null; for (let a = 0; a < 200 && !col; a++) { const x = 9.75 - Math.cos(a) * (2 + a * .05), z = -76.6 + Math.sin(a) * (2 + a * .05), free = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => { const h = G.physics.groundAt(x + u, 25, z + v, 40); return h && h.point.y < 10; }); if (Math.abs(x) < 11 && free) col = [x, z]; } if (!col) return ['no free column'];
  for (let i = 0; i < o.times; i++) { P.teleport(new V(9.75, 23.6, -76.6), 0); P.health = 4; G.test.run(.5); if (i && o.wait) G.time.t += o.wait; const n = got.length, y = G.cam.yaw, w = o.stick ? { x: -Math.cos(y) * o.stick[0] + Math.sin(y) * o.stick[1], y: Math.sin(y) * o.stick[0] + Math.cos(y) * o.stick[1] } : { x: 0, y: 0 };
    P.pos.set(col[0], 23, col[1]); P.launch({ x: 0, y: kind === 'jump' ? 6 : -1, z: 0 }); if (kind === 'slam') { G.test.run(.15); G.test.run(.1, { slam: true, move: { x: 0, y: 0 } }); } G.test.run(2, o.stick ? { move: w } : undefined, 60); out.push(got.length > n ? 'caught' : 'fell to ' + P.pos.y.toFixed(0)); } off?.(); return out; }, o);
let r = await one({ times: 3 }); ok('first slip is his own, second is caught, third within two minutes is his own', /fell/.test(r[0]) && r[1] === 'caught' && /fell/.test(r[2]), r.join(' | '));
r = await one({ times: 2, wait: 70 }); ok('two slips more than a minute apart: nothing', !r.includes('caught'), r.join(' | '));
r = await one({ times: 3, kind: 'walk' }); ok('who walks off, falls', !r.includes('caught'), r.join(' | '));
r = await one({ times: 3, kind: 'slam' }); ok('who slams, falls', !r.includes('caught'), r.join(' | '));
r = await one({ times: 3, stick: [.45, -.9] }); ok('who steers to where nothing higher is, falls', !r.includes('caught'), r.join(' | '));
r = await one({ times: 3, off: 1 }); ok('switched off in Assists: nothing', !r.includes('caught'), r.join(' | '));
await g.eval(() => { delete G.save.data.settings.assistCatch; }); await g.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exitCode = bad ? 1 : 0;
