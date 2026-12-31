// Movement proof (Juno): node tools/test-move.mjs   Runs the real game (levels/gym.js) through real input and prints PASS/FAIL per rule.
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'gym', q: 'low', w: 320, h: 180 });
if (!(await g.eval(() => !!G.booted))) { console.log(await g.eval(() => G.errors)); await g.close(); process.exit(2); }
const res = await g.eval(() => {
  const out = [], P = G.player, T = G.test, M = P.metrics, V = G.THREE.Vector3, ok = (n, c, v) => out.push([!!c, n, String(v)]), f2 = v => Math.round(v * 100) / 100;
  const at = (x, y, z, yaw = Math.PI) => { P.setCine(false); P.revive(); G.time.freeze = 0; P.teleport(new V(x, y, z), yaw); G.cam.snap(); G.cam.yaw = yaw; T.run(.2, {}); };
  const N = { world: { x: 0, z: -1 } };                       // north = -Z
  const fly = (input, fps = 60, max = 4) => { let top = P.pos.y, y0 = P.pos.y, z0 = P.pos.z, x0 = P.pos.x, air = false, t = 0; for (; t < max; t += 1 / fps) { T.run(1 / fps, typeof input === 'function' ? input(t) : input, fps); top = Math.max(top, P.pos.y); if (!P.grounded) air = true; else if (air) break; } return { h: top - y0, d: Math.hypot(P.pos.x - x0, P.pos.z - z0), t }; };
  let r;
  // --- running
  at(0, 0, 20); T.run(.0834, N); ok('80% of run speed after 0.083 s', P.speed > M.runSpeed * .8, f2(P.speed) + ' m/s'); T.run(.5, N); ok('top run speed', Math.abs(P.speed - M.runSpeed) < .1, f2(P.speed));
  let t = 0, skid = false; while (t < .5 && P.vel.z < M.runSpeed * .7) { T.run(1 / 60, { world: { x: 0, z: 1 } }); skid ||= P.state === 'skid'; t += 1 / 60; } ok('full turnaround under 0.2 s, with a skid', t < .2 && skid, f2(t) + ' s skid=' + skid);
  T.run(.4, N); const z0 = P.pos.z; t = 0; while (P.speed > .1 && t < 1) { T.run(1 / 60, {}); t += 1 / 60; } ok('stops under 0.2 s', t < .2, f2(t) + ' s, ' + f2(Math.abs(P.pos.z - z0)) + ' m');
  // --- jumping, at three frame rates
  for (const fps of [30, 60, 144]) { at(0, 0, 20); r = fly({ jump: true }, fps); ok(`jump height @${fps}`, Math.abs(r.h - M.jumpHeight) < .15, f2(r.h) + ' vs ' + M.jumpHeight); }
  at(0, 0, 20); r = fly(t => ({ jump: t < .04 })); ok('tap jump is lower', r.h < M.tapJumpHeight + .35, f2(r.h) + ' vs ' + M.tapJumpHeight);
  at(6, 0, 50); T.run(.4, N); r = fly({ ...N, jump: true }); ok('running jump distance', Math.abs(r.d - M.jumpDist) < .7, f2(r.d) + ' vs ' + M.jumpDist);
  at(0, 0, 20); r = fly(t => ({ jump: t < .42 || t > .5 })); ok('air jump height', Math.abs(r.h - M.doubleJumpHeight) < .35, f2(r.h) + ' vs ' + M.doubleJumpHeight);
  at(6, 0, 55); T.run(.4, N); r = fly(t => ({ ...N, jump: t < .47 || t > .52 })); ok('air jump distance', Math.abs(r.d - M.doubleJumpDist) < 1.2, f2(r.d) + ' vs ' + M.doubleJumpDist);
  at(6, 0, 55); T.run(.4, N); T.run(.05, { ...N, slam: true }); r = fly({ ...N, slam: true, jump: true }); ok('long jump distance', Math.abs(r.d - M.longJumpDist) < 1.3 , f2(r.d) + ' vs ' + M.longJumpDist); const lj = P.prevState;
  at(6, 0, 57); T.run(.4, N); T.run(.05, { ...N, slam: true }); r = fly(t => ({ ...N, slam: true, jump: t < .4 || t > .45 })); ok('long + air jump distance (info)', true, f2(r.d) + ' vs ' + M.longDoubleDist);
  // --- forgiveness
  at(20, 3, -10); t = 0; while (P.grounded && t < 2) { T.run(1 / 60, N); t += 1 / 60; } T.run(.05, N); T.run(1 / 60, { ...N, jump: true }); ok('coyote jump 0.07 s after the edge is a ground jump', P.airJumps === 1 && P.vel.y > 12, 'vy ' + f2(P.vel.y) + ' air jumps left ' + P.airJumps);
  at(0, 0, 20); fly(t => ({ jump: t < .4 })); at(0, 0, 20); T.run(.02, { jump: true }); T.run(.02, {}); while (P.pos.y > .6 || P.vel.y > 0) T.run(1 / 60, {}); T.run(1 / 60, { jump: true }); T.run(.12, { jump: true }); ok('early press is buffered to landing, air jump not spent', P.airJumps === 1 && P.vel.y > 5, 'vy ' + f2(P.vel.y) + ' left ' + P.airJumps);
  at(20, 0, -5); r = fly(t => ({ ...N, jump: true })); T.run(.4, N); ok('3.0 m ledge reached with one jump', Math.abs(P.pos.y - 3) < .05 || P.pos.z < -7.5 && P.pos.y > 2.9, 'y ' + f2(P.pos.y));
  at(40, 0, -5); fly(t => ({ ...N, jump: t < .42 || t > .5 }), 60, 2); T.run(.3, {}); ok('8 m block not reachable by double jump', P.pos.y < 7.9, 'y ' + f2(P.pos.y));
  at(40, 0, -5); let best = 0; for (let i = 0; i < 360; i++) { T.run(1 / 60, { ...N, jump: i % 14 < 7 }); best = Math.max(best, P.pos.y); } ok('mashing wall jumps on one wall does not climb 8 m', best < 7.9, 'max y ' + f2(best));
  // --- solids
  for (const fps of [30, 60]) { at(10, 0, -4); T.run(1.2, N, fps); ok(`paper wall stops a run @${fps}`, P.pos.z > -10 && P.pos.y < .3, 'z ' + f2(P.pos.z)); }
  at(10, 0, -3); P.launch(new V(0, 6, -60)); T.run(.4, {}, 30); ok('paper wall stops 60 m/s @30', P.pos.z > -10, 'z ' + f2(P.pos.z));
  at(0, 0, 20); P.teleport(new V(0, 60, -40), 0); T.run(2.5, {}, 30); ok('5 cm floor stops a 46 m fall @30', Math.abs(P.pos.y - 14) < .05, 'y ' + f2(P.pos.y));
  P.teleport(new V(0, 60, -40), 0); T.run(1, {}, 30); T.run(.2, { slam: true }, 30); let low = 99; for (let i = 0; i < 40; i++) { T.run(1 / 30, {}, 30); low = Math.min(low, P.pos.y); } ok('5 cm floor stops a slam @30', low > 13.8, 'lowest ' + f2(low));
  at(20, 0, 8); r = fly({ jump: true }); ok('ceiling at 4.7 m not passed', r.h < 3.35, f2(r.h)); at(20, 0, 8); r = fly(t => ({ jump: t < .42 || t > .5 })); ok('air jump under ceiling stays below', P.pos.y < 1 && r.h < 3.4, f2(r.h));
  at(30, 0, 8); fly({ jump: true }); ok('one-way: up through, lands on top', Math.abs(P.pos.y - 2.2) < .03 && P.grounded, 'y ' + f2(P.pos.y));
  at(40, 0, 8); P.teleport(new V(40, 3, 8), 0); low = 0; for (let i = 0; i < 90; i++) { T.run(1 / 60, {}); if (P.state === 'bounce') low = Math.max(low, P.pos.y - .2); } ok('bounce=6 pad throws 6 m', Math.abs(low - 6) < .5, f2(low));
  // --- slopes and steps
  at(-20, 0, 0); let airT = 0; for (let i = 0; i < 140 && P.pos.z > -18; i++) { T.run(1 / 60, N); if (!P.grounded) airT++; } ok('0.3 m stairs run without a jump or a hop', Math.abs(P.pos.y - 3.6) < .05 && airT < 3, 'y ' + f2(P.pos.y) + ' airborne frames ' + airT);
  airT = 0; for (let i = 0; i < 140 && P.pos.z < -2; i++) { T.run(1 / 60, { world: { x: 0, z: 1 } }); if (!P.grounded) airT++; } ok('and back down', P.pos.y < .1 && airT < 4, 'y ' + f2(P.pos.y) + ' airborne frames ' + airT);
  for (const [i, deg] of [20, 40, 48, 62].entries()) { at(-34 - i * 7, 0, -6); airT = 0; let s = 0, k = 0, my = 0; for (; k < 60; k++) { T.run(1 / 60, k < 45 ? N : {}); if (!P.grounded) airT++; my = Math.max(my, P.pos.y); } const y1 = P.pos.y; T.run(.5, {}); const slip = y1 - P.pos.y;
    deg < 50 ? ok(`${deg} degree slope walks up and holds still`, my > 1 && airT < 4 && slip < .05, `y ${f2(my)} air ${airT} slip ${f2(slip)}`) : ok('62 degree slope is refused', my < 2.2, 'y ' + f2(my)); }
  // --- movers
  const ride = (id, sec) => { const m = [...G.physics.movers].find(m => m.id === id); P.setCine(false); P.revive(); P.teleport(new V(m.object.position.x + 1.5, m.object.position.y + .35, m.object.position.z), 0); T.run(.2, {}); const loc = m.object.worldToLocal(P.pos.clone()); let off = 0, gap = 0; for (let i = 0; i < sec * 60; i++) { T.run(1 / 60, {}); if (!P.grounded) off++; m.object.updateMatrixWorld(true); gap = Math.max(gap, m.object.worldToLocal(P.pos.clone()).distanceTo(loc)); } return { off, gap, m }; };
  for (const [id, n] of [['lift', 'lift, 6 m/s up and down'], ['slide', 'sideways, 6 m/s'], ['spin', 'turntable']]) { r = ride(id, 6); ok(`mover carries: ${n}`, r.off === 0 && r.gap < .05, `frames airborne ${r.off}, drift ${f2(r.gap)} m`); }
  r = ride('slide', .1); { let m = r.m, i = 0; while (Math.abs(m.velocity.x) < 5 && i++ < 300) T.run(1 / 60, {}); const v = m.velocity.x; T.run(1 / 60, { jump: true }); ok('jump keeps the platform velocity', Math.abs(P.vel.x - v) < 1.2, f2(P.vel.x) + ' vs ' + f2(v)); }
  // --- throw, fly, ring
  let rung = 0, last = null; const mk = (x, y, z, o = {}) => { const m = new G.THREE.Mesh(new G.THREE.SphereGeometry(.7), G.art.material('brass')); m.position.set(x, y, z); G.scene.add(m); return G.targets.add({ pos: m.position, radius: .7, kind: 'gong', onRing(i) { rung++; last = i; return o; }, m }); };
  let a = mk(0, 2, 10); at(0, 0, 19); T.run(.1, {}); ok('aims at a gong 9 m ahead', P.aimTarget === a, !!P.aimTarget); let tr = 0; T.run(1 / 60, { throw: true }); while (!rung && tr < 1) { T.run(1 / 60, {}); tr += 1 / 60; } ok('one press rings it, press to ring under 0.25 s', rung === 1 && tr < .25, f2(tr) + ' s'); ok('air jump and throw refunded, chain 1', P.airJumps === 1 && P.airThrows === 1 && P.chain === 1, `${P.airJumps} ${P.airThrows} chain ${P.chain}`);
  const yR = P.pos.y; r = fly({}); ok('ring launch height', Math.abs(yR + r.h - P.pos.y) > 3 && r.h > M.ringHeight - .6, f2(r.h) + ' vs ' + M.ringHeight); ok('landing ends the chain', P.chain === 0, P.chain);
  let b = mk(0, 5, 2), c = mk(0, 7, -6); rung = 0; at(0, 0, 18.5); let best2 = 0; for (let i = 0; i < 240 && rung < 3; i++) { T.run(1 / 60, { ...N, throw: P.state !== 'zip' && P.state !== 'ring' ? i % 4 < 2 : P.stateTime > .15 && i % 4 < 2 }); best2 = Math.max(best2, P.chain); } ok('three gongs chained without landing', rung >= 3 && best2 >= 3, `rung ${rung}, chain ${best2}`);
  G.targets.clear(); mk(0, 2, 10, { perfect: true, bounce: 1.6 }); rung = 0; at(0, 0, 18); T.run(1 / 60, { throw: true }); let k = 0; while (!rung && k++ < 60) T.run(1 / 60, {}); r = fly({}); ok('perfect launch height', Math.abs(r.h - M.perfectHeight) < 1, f2(r.h) + ' vs ' + M.perfectHeight);
  G.targets.clear(); mk(10, 1.2, -14); at(10, 0, -5); T.run(.2, {}); ok('does not aim through a wall', !P.aimTarget, !!P.aimTarget);
  // miss: refund rules
  G.targets.clear(); at(6, 0, 40); T.run(.05, { jump: true }); T.run(.2, { jump: true }); const zA = P.pos.z; T.run(.35, { throw: true, jump: true }); ok('held miss zips forward', zA - P.pos.z > 7, f2(zA - P.pos.z) + ' m'); ok('held miss gives no throw back', P.airThrows === 0, P.airThrows); const st = P.clapper.state; T.run(.3, {}); T.run(.05, { throw: true }); ok('second air throw refused', P.clapper.state === 'home', P.clapper.state);
  at(6, 0, 40); T.run(.1, { throw: true }); T.run(.2, {}); ok('100 ms tap hangs', P.clapper.state === 'hang', P.clapper.state); const z1 = P.pos.z; T.run(.05, { throw: true }); T.run(.25, {}); ok('second press zips to it', z1 - P.pos.z > 6, f2(z1 - P.pos.z)); at(6, 0, 40); T.run(.05, { throw: true }); T.run(1.6, {}); ok('hang ends by itself', P.clapper.state === 'home', P.clapper.state);
  at(6, 0, 50); T.run(.4, N); r = fly(t => ({ ...N, jump: t < .47 || t > .75, throw: t > .5 && t < .75 })); ok('jump, miss-zip, air jump distance (info)', true, f2(r.d));
  // slam
  at(0, 0, 20); T.run(.4, { jump: true }); T.run(.05, { slam: true }); k = 0; while (P.state !== 'bounce' && k++ < 60) T.run(1 / 60, { jump: true }); r = fly({ jump: true }); ok('slam bounce, jump held, beats a plain jump', r.h > M.jumpHeight, f2(r.h));
  mk(0, 1, 10); rung = 0; at(0, 0, 20); P.teleport(new V(0, 8, 10), 0); T.run(.05, { slam: true }); T.run(.5, {}); ok('slam onto a target rings it', rung === 1 && last.kind === 'slam', `${rung} ${last?.kind}`);
  G.targets.clear();
  at(0, 0, 20); P.launch(new V(0, 20, 0)); T.run(.05, {}); T.run(.05, { jump: true }); T.run(.02, {}); ok('air jump pressed during a fast rise is not wasted and does not slow it', P.airJumps === 1 && P.vel.y > 15, `vy ${f2(P.vel.y)} left ${P.airJumps}`);
  // damage and falling
  at(0, 0, 20); T.run(1.4, {}); const hp = P.health; P.hurt({ damage: 1, from: new V(0, 0, 18) }); P.hurt({ damage: 1 }); ok('hurt once, then invulnerable', P.health === hp - 1 && P.vel.z > 4, `${P.health} vz ${f2(P.vel.z)}`);
  at(0, 0, 20); T.run(1.5, { world: { x: 1, z: 0 } }); P.pos.y = -30; T.run(.1, {}); ok('falling costs 1 and returns to safe ground', P.health === 3 && P.pos.y > -.1 && P.pos.y < .1, `hp ${P.health} y ${f2(P.pos.y)}`);
  P.setSwim(true); const y3 = P.pos.y; for (let i = 0; i < 90; i++) T.run(1 / 60, { jump: i % 24 < 3 }); ok('swim strokes climb', P.pos.y > y3 + 4, f2(P.pos.y - y3)); P.setSwim(false);
  // cost
  at(-20, 0, 0); const n0 = performance.now(); T.run(4, N); ok('sim cost per 60 fps frame', (performance.now() - n0) / 240 < 4, f2((performance.now() - n0) / 240) + ' ms (whole game, no drawing)');
  if (G.errors.length) ok('no errors', false, G.errors.slice(0, 3).join(' | ')); return out;
});
let bad = 0; for (const [p, n, v] of res) { if (!p) bad++; console.log(`${p ? 'PASS' : 'FAIL'}  ${n}: ${v}`); }
console.log(`${res.length - bad}/${res.length} passed`); await g.close(); process.exit(bad ? 1 : 0);
