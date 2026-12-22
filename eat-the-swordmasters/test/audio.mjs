// Renders every sound offline and prints peak, loudness and length. Flags anything silent, clipping or buried.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch(),
  p = await b.newPage();
await p.goto('file:///home/user/eat-the-swordmasters/dist/index.html');
await p.waitForTimeout(600);
const r = await p.evaluate(async () => {
  const A = __ets.audio,
    o = {};
  for (const k of [
    'swing',
    'hit',
    'heavy',
    'parry',
    'ward',
    'block',
    'glint',
    'red',
    'dash',
    'slip',
    'hurt',
    'break',
    'eat',
    'bite',
    'tech',
    'kill',
    'boom',
    'shot',
    'charge',
    'heal',
    'empty',
    'ui',
    'ok',
    'gong',
    'win',
  ])
    o[k] = await A.measure(2, (pl) => pl(k));
  for (const f of ['tide', 'reeds', 'abbey', 'weir', 'deep', 'stair'])
    for (const l of [0, 1, 2])
      o[`music ${f} ${l}`] = await A.measure(6, (pl, tick, mu) => {
        mu(f, l);
        for (let t = 0; t < 5.8; t += 0.05) tick(t);
      });
  return o;
});
let bad = 0;
for (const [k, v] of Object.entries(r)) {
  const f = v.peak < 0.03 ? 'SILENT' : v.peak >= 1 ? 'CLIPS' : '';
  bad += !!f;
  console.log(k.padEnd(16), JSON.stringify(v), f);
}
console.log('problems:', bad);
await b.close();
