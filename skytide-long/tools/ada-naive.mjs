// The child who has never held a pad: pushes the stick where the camera looks, presses jump and the big button at random. No idea of the route.
// node tools/ada-naive.mjs mesas,wrecks 1,2 [seconds]
import { openGame } from './lib.mjs';
const [lv = 'mesas,wrecks,deep,cathedral', seeds = '1,2', secs = '90'] = process.argv.slice(2);
for (const level of lv.split(',')) { const g = await openGame({ level, q: 'low' });
  for (const sd of seeds.split(',').map(Number)) {
    const r = await g.eval(async ([level, sd, secs]) => { await G.game.startLevel(level); G.game.setState('playing'); let s = sd * 7919 + 13; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      const L = { hurts: 0, deaths: 0, rings: 0, slams: 0, foes: 0, first: {}, path: [] }, off = [], at = () => G.player.pos.toArray().map(Math.round).join(','), first = n => L.first[n] ??= +G.game.stats.time.toFixed(0);
      for (const [e, k] of [['player:hurt', 'hurts'], ['player:death', 'deaths'], ['player:slam', 'slams'], ['enemy:die', 'foes']]) off.push(G.events.on(e, () => { L[k]++; first(k); })); off.push(G.events.on('ring', e => { if (e.target) { L.rings++; first('ring'); } })); off.push(G.events.on('checkpoint', () => L.path.push(Math.round(G.game.stats.time) + 's ' + at())));
      let ang = 0, tt = 0, jn = 0, je = 0, tn = 0, back = 0, stuck = 0; const lp = G.player.pos.clone();
      G.test.run(+secs, t => { if (t >= tt) { ang = (R() - .5) * 1.5; tt = t + .5 + R() * 1.6; if (lp.distanceTo(G.player.pos) < 1) stuck++; else stuck = 0; if (stuck > 2) { ang = (R() - .5) * 6; stuck = 0; } lp.copy(G.player.pos); } if (t >= jn) { jn = t + .5 + R() * 1.5; je = t + .1 + R() * .3; } let th = false; if (t >= tn) { th = true; if (t > tn + .1) tn = t + .7 + R() * 1.6; } return { move: { x: Math.sin(ang), y: Math.cos(ang) }, jump: t < je, throw: th, slam: false }; });
      off.forEach(f => f?.()); return { end: at(), hp: G.player.health, pearls: G.game.stats.pearls, ...L }; }, [level, sd, secs]);
    console.log(level, sd, JSON.stringify(r)); }
  await g.close(); }
