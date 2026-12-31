// NODE=1 node tools/pull-try2.mjs   PULL: the fight, the well, the chain, the end (Esme)
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'try_pull' });
console.log(await g.eval(() => { const P = G.player, out = [], L = () => [...G.moves.all.pull.list], run = (s, i) => G.test.run(s, i, 60), at = (x, y, z) => { P.teleport({ x, y, z }, Math.PI); run(.15, {}); }, say = (n, x) => out.push(n.padEnd(30) + x), pos = () => `he ${P.pos.x.toFixed(1)} ${P.pos.y.toFixed(1)} ${P.pos.z.toFixed(1)} ${P.state}`; let ev = []; for (const n of ['enemy:die', 'enemy:hit', 'encounter:start', 'encounter:clear', 'pull:hit', 'pull:come', 'try:end']) G.events.on(n, e => ev.push(n.replace('enemy:', ''))); G.events.on('ring', e => ev.push('ring:' + e.kind)); G.events.on('player:hurt', () => ev.push('HURT'));
  const go = (x, z, o) => { const dx = x - P.pos.x, dz = z - P.pos.z, l = Math.hypot(dx, dz) || 1; return { world: { x: dx / l, z: dz / l }, ...o }; };
  // 3
  at(0, 13.5, -131); run(1.2, {}); say('3 begun', ev.join() + ' pots ' + L().filter(l => l.worn).length); ev = []; let t0 = 0, press = 0;
  run(25, t => { if (ev.includes('encounter:clear')) return {}; const foes = [...G.entities].filter(e => e.ctl?.type && !e.ctl.dead && e.ctl.pos.distanceTo(P.pos) < 30), near = foes.sort((a, b) => a.ctl.pos.distanceTo(P.pos) - b.ctl.pos.distanceTo(P.pos))[0]; if (!near) return {}; const d = near.ctl.pos.distanceTo(P.pos), tap = (t % .8) < .07; return go(near.ctl.pos.x, near.ctl.pos.z, d < 6 ? { world: { x: (P.pos.x - near.ctl.pos.x) / d * .02, z: .02 }, throw: tap, move: undefined } : { throw: tap }); });
  say('3 the fight', ev.filter(e => e !== 'pull:come').join(' ') + ' hp ' + P.health);
  // 4
  at(19, 13.6, -129.4); const lid = L().find(l => l.kind === 'lid'); say('4 lid', lid.state + ' ' + pos()); ev = []; run(.08, { throw: true, world: { x: 0, z: -1 } }); run(1.2, {}); say('4 after the tap', lid.state + ' ' + ['x', 'y', 'z'].map(k => lid.object.position[k].toFixed(1)).join(' ')); run(1.2, t => go(19, -134)); say('4 in the well', pos() + ' relics ' + G.game.stats.relics.join());
  // 5
  at(0, 13.5, -158); ev = []; let tp = -1; run(9, t => { if (P.grounded && P.pos.z < -219) return {}; const T = P.aimTarget, tr = !P.grounded && T && P.vel.y < 6 && t - tp > .35; if (tr) tp = t; const x = T ? T.pos.x : 0; return { world: { x: Math.max(-.8, Math.min(.8, (x - P.pos.x) * .15)), z: -1 }, jump: P.grounded || P.vel.y < -3 && t - tp > .5, throw: t - tp < .07 }; }); say('5 chain', ev.join(' ') + ' ' + pos());
  // 6
  at(0, 21.1, -229); ev = []; tp = -1; run(9, t => { const T = P.aimTarget, tr = T && !T.loose && t - tp > .3 && P.vel.y < 9; if (tr) tp = t; const x = T ? T.pos.x : 0; return { world: { x: Math.max(-.8, Math.min(.8, (x - P.pos.x) * .15)), z: -1 }, jump: P.grounded, throw: t - tp < .07 }; }); say('6 the fixed stair', ev.join(' ') + ' ' + pos());
  return out.join('\n') + '\nerrors ' + G.errors.slice(0, 4).join('|'); })); await g.close();
