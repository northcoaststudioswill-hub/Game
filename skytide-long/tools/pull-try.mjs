// NODE=1 node tools/pull-try.mjs   the field of PULL, station by station, by hand (Esme)
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'try_pull' });
console.log(await g.eval(() => { const P = G.player, out = [], L = () => [...G.moves.all.pull.list], run = (s, i) => G.test.run(s, i, 60), at = (x, y, z) => { P.teleport({ x, y, z }, Math.PI); run(.15, {}); }, say = (n, x) => out.push(n.padEnd(34) + x), pos = () => `he ${P.pos.x.toFixed(1)} ${P.pos.y.toFixed(1)} ${P.pos.z.toFixed(1)} ${P.state}`, W = { x: 0, z: -1 }; let ev = []; G.events.on('ring', e => ev.push('ring:' + e.kind)); G.events.on('try:end', () => ev.push('END'));
  let top = -99; const track = (s, f) => { top = -99; run(s, t => { top = Math.max(top, P.pos.y); return typeof f === 'function' ? f(t) : f; }); };
  say('loose things', L().map(l => l.kind + ':' + l.state).join(' '));
  // 1 tap on the ground, wait, jump
  at(0, .1, 11); const g1 = L()[0]; run(.2, {}); run(.08, { throw: true }); run(.7, {}); say('1 after the tap', g1.state + ' d ' + g1.object.position.distanceTo(P.pos).toFixed(1) + ' ' + pos()); ev = []; track(1.4, t => ({ jump: t < .5, world: W })); say('1 jump into it', ev.join() + ' top ' + top.toFixed(1) + ' ' + pos());
  // throw again from the wait
  at(0, .1, 14); run(2, {}); run(.08, { throw: true, world: W }); run(.6, {}); const s0 = g1.state; run(.06, { throw: true }); run(1.2, {}); say('1 thrown out of the wait', s0 + ' > ' + g1.state + ' z ' + g1.object.position.z.toFixed(1));
  // 2a in the leap
  at(0, 6.5, -20); ev = []; run(.3, {}); let thrown = 0; track(3, t => { const tr = !P.grounded && P.vel.y < 2 && !thrown && P.pos.z < -24; if (tr) thrown = t || .01; return { world: W, jump: t < .5 || ev.length && P.vel.y < 0, throw: thrown && t - thrown < .08 }; }); say('2a gap with one tap', ev.join() + ' ' + pos());
  // 2b crate
  at(0, 6.5, -51); ev = []; thrown = 0; run(.2, {}); const c = L().find(l => l.kind === 'crate'); let on = 0; track(2.6, t => { if (!thrown && !P.grounded && P.vel.y < 1) thrown = t || .01; if (!on && thrown && P.grounded) { on = t; ev.push('stands ' + P.pos.z.toFixed(1)); } return { world: W, jump: t < .5 || on && t - on > .25 && t - on < .7 || on && t - on > .95, throw: thrown && t - thrown < .08 }; }); say('2b crate under his feet', ev.join() + ' ' + c.state + ' ' + pos() + ' stands ' + (P.groundMover === c.mover));  
  // 2c hold, tow, let go
  at(3, 6.5, -76); run(.2, {}); const g2 = L().filter(l => l.kind === 'gong')[2]; run(.4, { throw: true, world: { x: .2, z: -1 } }); const st = g2.state; let far = 0; run(1.6, () => { far = Math.max(far, g2.object.position.distanceTo(P.pos)); return { throw: true, world: { x: -P.pos.x * .3, z: -1 } }; }); const z1 = P.pos.z; run(1.3, {}); say('2c hold, run, let go', st + ' rope ' + far.toFixed(1) + ' he at ' + z1.toFixed(0) + ' > ' + g2.state + ' at ' + ['x', 'y', 'z'].map(k => g2.object.position[k].toFixed(1)).join(' '));
  ev = []; track(2.4, t => { const p = g2.object.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1; return ev.length ? { world: W, jump: P.vel.y < 1 } : { world: { x: dx / l, z: dz / l }, jump: l < 6 }; }); say('2c up the wall', ev.join() + ' top ' + top.toFixed(1) + ' ' + pos());
  return out.join('\n') + '\nerrors ' + G.errors.slice(0, 4).join('|'); })); await g.close();
