// node tools/test-last-many.mjs [0,1,2,3,4]   The ending for people who do it badly: rings that cross themselves, spirals, a second round, lost nerve. The hand must come every time. (Knox, after Vera #107)
import { openGame } from './lib.mjs'; import { noArt } from './knox-stubs.mjs'; import { ringSkater } from './knox-ring.mjs'; let bad = 0;
const pick = process.argv[2] ? process.argv[2].split(',').map(Number) : [0, 1, 2, 3, 4], cases = [['one ring of 25 m', 25, 0, 0], ['two rounds on top of each other', 25, 13, 0], ['three rounds, crossing', 32, 34, 0], ['a spiral', -1, 0, 0], ['nerve lost twice', 25, 0, 2]];
for (const n of pick) { const [name, R, extra, nerve] = cases[n];
const g = await openGame({ level: 'plain', walkers: 3, stub: noArt, params: 'nofoes=1' }); await g.eval(ringSkater);
await g.eval(() => { window.P = G.player; window.H = G.hunter; window.ST = []; G.events.on('last', e => ST.push(e.step)); });

  const r = await g.eval(([R, extra, nerve]) => { H.scene.stop(); H.sleep(); P.setCine?.(false); G.game.setState('playing'); G.line.hold = false; ST.length = 0; P.teleport(new G.THREE.Vector3(20, G.ground.height(20, 110) + .1, 110), Math.PI); G.test.run(3, { world: { x: 0, z: 1 } }); H.scene.start(); const c = { x: P.pos.x + 25, z: P.pos.z }, t0 = G.time.t; let k = 0;
    const steer = () => { k += 1 / 60; return ringInput(c, R > 0 ? R + Math.sin(k * .8) * 3 : 14 + k * .9); }; G.test.run(70, steer, 60, () => !H.scene.ready || H.scene.t < 1); const ready = H.scene.ready; if (extra) G.test.run(extra, steer); 
    for (let n = 0; n < nerve; n++) { G.test.run(5, {}); G.test.run(1.2, () => ({ world: { x: P.facing.x, z: P.facing.z } })); }
    const t1 = G.time.t; let stopAt = null; G.test.run(90, {}, 60, () => { if (stopAt === null && P.speed < .3) stopAt = G.time.t - t1; return !ST.includes('hand'); }); return { ready, hand: ST.includes('hand'), handAfter: +(G.time.t - t1).toFixed(0), stoodAfter: stopAt === null ? null : +stopAt.toFixed(1), away: +H.away.toFixed(1), steps: ST.join(' ') }; }, [R, extra, nerve]);
  const ok = r.hand && r.handAfter <= 40; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name, JSON.stringify(r), JSON.stringify(await g.eval(() => G.errors.slice(0, 3)))); await g.close(); }
console.log(bad ? bad + ' FAILED' : 'ALL PASS');
