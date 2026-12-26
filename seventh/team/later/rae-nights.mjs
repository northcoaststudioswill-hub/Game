// Rae: the four nights, asleep with gold on the floor and at the second he wakes. node tools/rae-nights.mjs <out>
import { openGame } from './lib.mjs'; const out = process.argv[2], g = await openGame({ q: 'medium', w: 960, h: 540, seed: 5 }); const shot = async n => { await g.eval(() => G.test.draw()); await g.page.screenshot({ path: `${out}/night-${n}.jpg`, type: 'jpeg', quality: 88 }); };
await g.eval(() => { document.getElementById('ui').style.display = 'none'; G.test.run(9); }); for (let k = 0; k < 4; k++) { await g.eval(k => { G.stage.room.setNight(k); G.test.run(.05); }, k); await shot('a' + k); }
await g.eval(() => { G.test.run(60, null, 60, G => !(G.S.bear.phase === 'tell' && G.S.bear.pt > .3)); }); for (let k = 0; k < 4; k++) { await g.eval(k => { G.stage.room.setNight(k); G.test.run(.02); }, k); await shot('b' + k); }
console.log(await g.eval(() => G.errors.slice(0, 3))); await g.close();
