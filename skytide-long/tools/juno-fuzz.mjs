// Random real inputs in a level, looking for: falling through ground, stuck in walls, NaN, camera inside geometry, fast camera spins. node tools/juno-fuzz.mjs mesas 120
import { openGame } from './lib.mjs';
const [level = 'mesas', secs = '90'] = process.argv.slice(2); const g = await openGame({ level, w: 320, h: 180 });
if (!(await g.eval(() => !!G.booted))) { console.log(await g.eval(() => G.errors)); await g.close(); process.exit(2); }
console.log(JSON.stringify(await g.eval(secs => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, P = G.player, V = G.THREE.Vector3, R = { tris: G.physics.triangles, movers: G.physics.movers.size, stuck: 0, under: [], camIn: 0, camNear: 0, spin: 0, soft: 0, states: {}, rings: 0, nan: 0, maxStuck: 0, spots: [] };
  G.events.on('ring', () => R.rings++); G.events.on('player:respawn', () => R.soft++); let still = 0, inp = {}, left = 0, yaw = G.cam.yaw, t0 = performance.now(), sim = 0; const last = new V(), pts = G.game.level.entities.filter(e => e.pos).map(e => e.pos.isVector3 ? e.pos : new V(...e.pos));
  const pearls = G.game.level.pearls || []; for (const p of pearls) { const q = p.pos || p; pts.push(q.isVector3 ? q : new V(...(Array.isArray(q) ? q : [q.x, q.y, q.z]))); }
  const N = Math.round(secs * 60); for (let i = 0; i < N; i++) {
    if (i % 480 === 0 && pts.length) { const p = pts[Math.floor(rnd() * pts.length)]; P.teleport(p.clone().add(new V(0, 1, 0)), rnd() * 6); G.cam.snap(); yaw = G.cam.yaw; P.health = 4; }
    if (left-- <= 0) { left = 6 + rnd() * 30; const a = rnd() * 6.28; inp = { move: { x: Math.cos(a), y: Math.sin(a) }, jump: rnd() < .55, throw: rnd() < .3, slam: rnd() < .15 }; if (rnd() < .5) inp.move = { x: rnd() * .6 - .3, y: 1 }; }
    last.copy(P.pos); const a = performance.now(); G.test.run(1 / 60, inp); sim += performance.now() - a; if (G.game.state !== 'playing') { if (G.game.state !== 'dead') { G.game.setState('playing'); P.setCine(false); } continue; }
    if (![P.pos.x, P.pos.y, P.pos.z, P.vel.x, G.camera.position.x].every(Number.isFinite)) { R.nan++; P.teleport(G.game.checkpoint.pos, 0); continue; }
    R.states[P.state] = (R.states[P.state] || 0) + 1; const q = P.pos.clone(); q.y += .36; const c = G.physics.capsule(q, .43, 1.1); if (c && c.push.length() > .12) { if (P.state === 'cine') { R.cineIn = (R.cineIn || 0) + 1; R.cineAt ??= q.toArray().map(v => +v.toFixed(1)).join(); } else { /* a scene moves him, that is not a player who hangs (Echo) */ R.stuck++; if (R.spots.length < 5) R.spots.push(q.toArray().map(v => +v.toFixed(1)).join() + ' ' + P.state + ' ' + c.push.length().toFixed(2)); } }
    const u = G.physics.raycast(new V(P.pos.x, P.pos.y + 1, P.pos.z), new V(0, -1, 0), 200); if (!u && R.under.length < 5) R.under.push(P.pos.toArray().map(v => +v.toFixed(1)).join());
    const cp = G.camera.position; if (G.physics.capsule(new V(cp.x, cp.y - .12, cp.z), .12, .25)) { R.camIn++; if (R.spots.length < 5) R.spots.push('cam ' + cp.toArray().map(v => +v.toFixed(1)).join() + ' P ' + P.pos.toArray().map(v => +v.toFixed(1)).join() + ' ' + P.state); } if (cp.distanceTo(P.pos) < 2.2) R.camNear++;
    const d = Math.abs(((G.cam.yaw - yaw + 9.4248) % 6.2832) - 3.1416); if (i % 480 && P.pos.distanceTo(last) < 5) R.spin = Math.max(R.spin, d * 60); yaw = G.cam.yaw;
  }
  R.msPerFrame = +(sim / N).toFixed(2); R.frames = N; R.errors = G.errors.slice(0, 3); return R;
}, +secs))); await g.close();
