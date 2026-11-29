// THE AVENUE (0.25): the gate off the back lot, the street's spots, the corner store's deals, the barbershop (hair + face),
// the wall of fame, a rooftop run (and back to the Avenue after), the map. Screenshots in tests/shots/ave-*.png.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
const spotFn = lab => p.evaluate(lab => { const s = __pit.W.spots.find(s => s.label.startsWith(lab)); if (!s) return false; s.fn(); window.__tick(5); return true; }, lab);
ok('The Block has a gate to the Avenue', await spotFn('THE AVENUE'));
ok('…and it takes you there', await p.evaluate(() => __pit.W.kind === 'ave' && /THE AVENUE/.test(document.getElementById('wtag').textContent)));
await p.evaluate(() => window.__tick(40)); await p.screenshot({ path: path.join(shots, 'ave-street.png') });
const labels = await p.evaluate(() => __pit.W.spots.map(s => s.label)); for (const l of ['CORNER STORE', 'BARBERSHOP', 'ROOFTOP COURT', 'WALL OF FAME', 'BACK TO THE BLOCK']) ok('spot: ' + l, labels.some(x => x.startsWith(l)));
// corner store
await spotFn('CORNER STORE'); const st = await panel(); const deals = (st.match(/BUY · \d+ HC/g) || []).length;
ok('the corner store has three deals, all within your rank', /CORNER STORE/.test(st) && deals === 3, st.replace(/\s+/g, ' ').slice(0, 220));
const bought = await p.evaluate(() => { const n = __pit.S.owned.length, b = [...document.querySelectorAll('#panel .btn')].find(x => /^BUY/.test(x.textContent)); if (!b) return null;
  const card = b.closest('.card'), deal = +b.textContent.replace(/\D/g, ''), plug = +(card.querySelector('s') || { textContent: '0' }).textContent; b.click(); return { deal, plug, got: __pit.S.owned.length - n }; });      /* (a trophy can pay HC in the same click, so the wallet is not the measure) */
ok('buying a deal works, at about 65% of The Plug\'s price', bought && bought.got === 1 && bought.deal < bought.plug && Math.abs(bought.deal - bought.plug * 0.65) <= 1, JSON.stringify(bought));
ok('deals are the same all day', await p.evaluate(() => JSON.stringify(__pit.ev('storeDeals')().map(d => d.id)) === JSON.stringify(__pit.ev('storeDeals')().map(d => d.id))));
await p.evaluate(() => __pit.uiClose());
// barbershop
await spotFn('BARBERSHOP'); const bs = await panel(); ok('the barbershop: hair and face', /BARBERSHOP/.test(bs) && /HAIR/i.test(bs) && /MIRROR/.test(bs) && !/THE PLUG/.test(bs), bs.replace(/\s+/g, ' ').slice(0, 120));
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'MIRROR').click()); await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'Goatee').click());
ok('a new face at the barber', await p.evaluate(() => __pit.S.build.face.fh === 2)); await p.screenshot({ path: path.join(shots, 'ave-barber.png') }); await p.evaluate(() => __pit.uiClose()); await p.waitForTimeout(30);
ok('a change at the barber sits you down for the cut', await p.evaluate(() => !!__pit.W.cut)); await p.evaluate(() => window.__tick(240)); ok('…which finishes on its own', await p.evaluate(() => !__pit.W.cut));
// the barber's chair: change the hair, close, and the cut plays: sit, cape, clippers, the spin, the new look
ok('the barber\'s chair is on the sidewalk', await spotFn('BARBER CHAIR'));
const before = await p.evaluate(() => __pit.S.worn.hair);
await p.evaluate(() => { const b = [...document.querySelectorAll('#panel .btn')].find(x => /^(WEAR|BUY)/.test(x.textContent)); b.click(); __pit.uiClose(); window.__tick(3); });
ok('closing the chair with a new look starts the cut', await p.evaluate(() => !!__pit.W.cut && document.body.classList.contains('fitcheck')));
{ await p.evaluate(() => window.__tick(1)); const r = await p.evaluate(b => ({ spec: __pit.W.me.rig.spec.worn.hair, b, x: +__pit.W.me.x.toFixed(2), cx: __pit.ev('AVE_CHAIR')[0] }), before); ok('…in the old look, in the chair', r.spec === r.b && Math.abs(r.x - r.cx) < 0.05, JSON.stringify(r)); }
await p.evaluate(() => window.__tick(60)); await p.screenshot({ path: path.join(shots, 'ave-cut-clippers.png') });
await p.evaluate(() => window.__tick(110)); await p.screenshot({ path: path.join(shots, 'ave-cut-spin.png') });
await p.evaluate(() => window.__tick(80));
const cut = await p.evaluate(() => ({ done: !__pit.W.cut, hair: __pit.W.me.rig.spec.worn.hair, worn: __pit.S.worn.hair, hud: !document.body.classList.contains('fitcheck'), x: +__pit.W.me.x.toFixed(2) }));
ok('…and you get up with the new look', cut.done && cut.hair === cut.worn && cut.worn !== before && cut.hud, JSON.stringify(cut));
await p.screenshot({ path: path.join(shots, 'ave-cut-done.png') });
// wall of fame
await spotFn('WALL OF FAME'); const wf = await panel(); ok('the wall of fame: you and the ladder', /WALL OF FAME/.test(wf) && /YOU/.test(wf) && /LADDER/.test(wf), wf.replace(/\s+/g, ' ').slice(0, 200)); await p.evaluate(() => __pit.uiClose());
// rooftop run
await spotFn('ROOFTOP COURT'); ok('the rooftop lists the runs', /ROOFTOP COURT/.test(await panel()) && /STREET 2v2/.test(await panel()));
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'CALL NEXT').click()); await p.evaluate(() => window.__tick(3));
ok('…CALL NEXT opens the run, marked ROOFTOP', /ROOFTOP · STREET 2v2/.test(await panel()));
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'RUN IT').click()); await p.evaluate(() => window.__tick(150));
ok('the game is on the roof', await p.evaluate(() => !!__pit.MT && __pit.MT.cfg.roof === true));
const crowd = await p.evaluate(() => { const C = __pit.MT.crowd; return { n: C.used, spots: C.spots.slice(0, C.used).filter(s => Math.abs(s[0]) > 11 || s[1] < -5.5 || s[1] > 17).length }; });
ok('a crowd of twelve on the roof, along the parapet', crowd.n >= 12 && crowd.spots >= 10, JSON.stringify(crowd));
await p.screenshot({ path: path.join(shots, 'ave-rooftop.png') });
await p.evaluate(() => { __pit.MT.cfg.onEnd({ quit: true }); window.__tick(10); });
ok('after the run you are back on the Avenue by the stairs', await p.evaluate(() => __pit.W && __pit.W.kind === 'ave' && Math.hypot(__pit.W.me.x - 0, __pit.W.me.z + 8.6) < 2.5));
// map
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(3)); const mp = await panel();
ok('the map works on the Avenue and travels back', /MAP · THE AVENUE/.test(mp) && /THE BLOCK/.test(mp)); await p.screenshot({ path: path.join(shots, 'ave-map.png') });
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'THE BLOCK').click()); await p.evaluate(() => window.__tick(5));
ok('…THE BLOCK', await p.evaluate(() => __pit.W.kind === 'hub'));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
