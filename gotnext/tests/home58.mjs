// HOME, LIVED IN (0.58): starter room and yard, the phone on the crate, the title shelf, the door sign, beat-up kicks.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const ev = s => p.evaluate(s); const eq = (l, a, b) => ok(l, a === b, a);
await ev(`(() => { __pit.enterWorld('room', 0, 1, Math.PI); window.__tick(10); __pit.uiClose(); })()`);
eq('starter room seeded', await ev(`__pit.ev('homeRoom()').items.map(i => i.i).sort().join(',')`), 'boombox,duffel,mattress,nightcrate');
eq('starter pieces on screen', await ev(`__pit.W.homeG.children.length`), 4);
eq('phone spot', await ev(`__pit.W.spots.some(s => s.label === 'CHECK YOUR PHONE')`), true);
eq('nap spot (mattress)', await ev(`__pit.W.spots.some(s => s.label === 'NAP (daily)')`), true);
await ev(`(() => { __pit.W.spots.find(s => s.label === 'CHECK YOUR PHONE').fn(); window.__tick(3); })()`);
ok('phone opens', /PHONE/.test(await ev(`document.getElementById('panel').textContent`)), true);
await ev(`__pit.uiClose()`);
// seeded once: empty the room, come back, it stays empty
await ev(`(() => { __pit.ev('homeRoom()').items.length = 0; __pit.enterWorld('room', 0, 1, Math.PI); window.__tick(5); })()`);
eq('seeded only once', await ev(`__pit.ev('homeRoom()').items.length`), 0);
// the door sign: hidden when the camera is behind its wall (it read backwards before)
await ev(`(() => { window.__tick(40); })()`);
const sg = await ev(`(() => { let m = null; for (const w of __pit.W.walls) for (const x of w.mats) if (x.userData.wsign) m = x; return m ? { v: m.visible, o: +m.opacity.toFixed(2) } : null; })()`);
ok('door sign hidden from behind', sg && sg.v === false, JSON.stringify(sg));
// the yard
await ev(`(() => { __pit.enterWorld('crib', 0, 19.2, Math.PI); window.__tick(5); __pit.uiClose(); })()`);
ok('starter yard seeded', (await ev(`__pit.ev('home()').items.length`)) >= 3, await ev(`__pit.ev('home()').items.map(i => i.i).join(',')`));
// title gift
eq('no gift without a title', await ev(`__pit.ev('homeTitleGift()')`), false);
await ev(`(() => { __pit.S.events = { day: '', titles: { contest: 1, classic: 0 } }; })()`);
eq('first title: a shelf', await ev(`__pit.ev('homeTitleGift()') && __pit.ev('home()').store.titles`), 1);
eq('gift once', await ev(`__pit.ev('homeTitleGift()')`), false);
// the shelf shows cups
const cups = await ev(`(() => { const S = __pit.S; S.events.titles = { contest: 2, classic: 1 }; const g = new (__pit.ev('THREE').Group)(); __pit.ev('HOME_ITEM').titles.build(g); let n = 0; g.traverse(o => { if (o.isGroup && o !== g) n++; }); return n; })()`);
eq('three cups on the shelf', cups, 3);
// beat-up kicks look it
const cols = await ev(`(() => { const d = __pit.ev('DRIP').find(x => x.slot === 'shoes' && x.src === 'shop'); __pit.S.owned.push(d.id); const a = __pit.ev('kkShoeCol')(d)[0]; __pit.ev('kicks()').cond[d.id] = 10; const b = __pit.ev('kkShoeCol')(d)[0]; return [a, b, d.c]; })()`);
ok('beat-up pair is dimmer', cols[0] === cols[2] && cols[1] !== cols[2], cols);
await p.screenshot({ path: path.join(shots, 'home58.png') });
eq('no page errors', errs, 0);
console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
