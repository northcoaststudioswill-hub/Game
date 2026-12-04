// KICKS (0.56): the drop, the raffle, resale, condition, collection milestones.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const ev = s => p.evaluate(s); const eq = (l, a, b) => ok(l, a === b, a);
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
// the drop is a drop-only pair, not in the drip shop
eq('drop pair exists', await ev(`(() => { const d = __pit.ev('kkDrop()'); return d && d.src === 'drop' && d.slot === 'shoes' && !!__pit.ev('DRIPS')[d.id]; })()`), true);
// enter the raffle
const v0 = await ev(`__pit.S.vc`);
eq('enter raffle', await ev(`__pit.ev('kkEnter()')`), '');
ok('entry fee taken', (await ev(`__pit.S.vc`)) === v0 - 40, (await ev(`__pit.S.vc`)) - v0);
eq('cannot enter twice', (await ev(`__pit.ev('kkEnter()')`)) !== '', true);
// win it
await ev(`(() => { __pit.ev('kkLuck = 0'); __pit.ev('kkResolve()'); })()`);
const did = await ev(`__pit.ev('kkDrop()').id`);
eq('won: held for you', await ev(`__pit.ev('kicks().wins').includes('${did}')`), true);
eq('the plug texted', await ev(`(__pit.ev('phone().th')['THE PLUG'] || []).length`) >= 1, true);
const br = await ev(`(() => { const v = __pit.S.vc, c = __pit.ev('DRIPS')['${did}'].cost; const r = __pit.ev('kkBuyWin("${did}")'); return [r, __pit.S.vc - v, c, __pit.S.owned.includes('${did}')]; })()`); ok('buy at retail', br[0] && br[1] < 0 && br[1] >= -br[2] && br[3], br);
// condition: a game in them wears them down; beat up halves the boost
await ev(`(() => { __pit.S.worn.shoes = '${did}'; __pit.ev('kkGame({ win: true, stats: {} })'); })()`);
eq('wear after a game', await ev(`__pit.ev('kkCond("${did}")')`), 97);
eq('no longer deadstock', await ev(`__pit.ev('kkDead("${did}")')`), false);
const full = await ev(`__pit.ev('kkWearMul("${did}")')`);
eq('fresh pair full boost', full, 1);
await ev(`__pit.ev('kicks().cond')['${did}'] = 20`);
eq('beat up: half', await ev(`__pit.ev('kkWearMul("${did}")')`), 0.5);
eq('clean', await ev(`__pit.ev('kkClean("${did}")') && __pit.ev('kkCond("${did}")') === 85`), true);
// resale: three listings, buy one, sell one
const L = await ev(`__pit.ev('kkListings()')`);
eq('three listings', L.length, 3);
const buy = L.find(id => id !== did);
eq('buy resale', await ev(`__pit.ev('kkBuyResale("${buy}")')`), true);
eq('resale costs more than retail', await ev(`__pit.ev('kkBuyPrice("${buy}")') > __pit.ev('DRIPS')['${buy}'].cost`), true);
const deadP = await ev(`__pit.ev('kkSellPrice("${buy}")')`);
eq('cannot sell what you wear', await ev(`__pit.ev('kkSell("${did}")')`), false);
const v1 = await ev(`__pit.S.vc`);
ok('sell deadstock', (await ev(`__pit.ev('kkSell("${buy}")')`)) === deadP && (await ev(`__pit.S.vc`)) === v1 + deadP, deadP);
// collection milestone at 5 pairs
await ev(`(() => { const ids = __pit.ev('DRIP').filter(d => d.slot === 'shoes' && d.src === 'shop' && !__pit.S.owned.includes(d.id)).slice(0, 5).map(d => d.id); for (const id of ids) __pit.ev('kkGot')(id); })()`);
ok('milestone hit', await ev(`__pit.ev('kicks().ms')`) >= 1, await ev(`__pit.ev('kkCount()')`));
// the phone tab renders
await ev(`(() => { __pit.ev('uiPhone')('kicks'); window.__tick(3); })()`);
const t = await panel();
ok('KICKS tab', /TODAY'S DROP/.test(t) && /RESALE/.test(t) && /YOUR ROTATION/.test(t), t.slice(0, 120));
await p.screenshot({ path: path.join(shots, 'kicks56.png') });
eq('no page errors', errs, 0);
console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
