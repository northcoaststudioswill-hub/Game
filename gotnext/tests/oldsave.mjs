// Old saves (0.42): a player made on an older build (OLD_HTML) plays a game, buys an attribute and a piece of drip, a crib
// upgrade, then that exact save is loaded on this build. Nothing lost, nothing throws, and the newer systems start cleanly.
// OLD_HTML=/path/old/index.html node tests/oldsave.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), old = process.env.OLD_HTML;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const init = () => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; };
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
// 1) the old build makes a player with some history
const c1 = await b.newContext({ viewport: { width: 1100, height: 620 } }); await c1.addInitScript(init); const o = await c1.newPage(); const oerr = []; o.on('pageerror', e => oerr.push(e.message));
await o.goto('file://' + old); await o.evaluate(() => window.__tick(60)); await o.click('#titleBtns .btn'); await o.evaluate(() => window.__tick(5));
await o.evaluate(() => { const i = document.querySelector('#panel input[type=text]'); if (i) { i.value = 'OLDTIMER'; i.dispatchEvent(new Event('input', { bubbles: true })); } }); await o.click('#panel .pf .btn');
const made = await o.evaluate(() => { window.__tick(10); const P = __pit, S = P.S; S.tut = 1; P.uiClose(); S.vc = 9000; S.rep = 1200; S.name = 'OLDTIMER';
  P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 300; i++) window.__step(1 / 60); P.MT.score = [7, 3]; P.ev('endMatch')(); window.__tick(10); P.uiClose();
  const D = P.ev('DRIP'), piece = D.find(d => d.slot === 'top' && d.src === 'shop' && d.r === 2 && !S.owned.includes(d.id)); S.owned.push(piece.id); S.worn.top = piece.id; S.attrs.three = (S.attrs.three || 50) + 5; S.crib.floor = 1; S.badges.ankletax = 1; P.save();
  return { v: P.ev('VERSION'), name: S.name, vc: S.vc, rep: S.rep, top: S.worn.top, three: S.attrs.three, floor: S.crib.floor, games: S.life.games, owned: S.owned.length, save: localStorage.getItem('gotnext_v1') }; });
await c1.close(); console.log('made on', made.v, '·', made.name, made.vc, 'HC', made.rep, 'Respect,', made.owned, 'owned', oerr.length ? 'OLD PAGE ERRORS ' + oerr.length : '');
// 2) this build loads it
const c2 = await b.newContext({ viewport: { width: 1100, height: 620 } }); await c2.addInitScript(init); await c2.addInitScript(s => { try { localStorage.setItem('gotnext_v1', s); } catch (e) { } }, made.save);
const p = await c2.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
const ld = await p.evaluate(() => { const S = __pit.S; return { v: __pit.ev('VERSION'), name: S.name, vc: S.vc, rep: S.rep, top: S.worn.top, three: S.attrs.three, floor: S.crib.floor, games: S.life.games, owned: S.owned.length, created: S.created, cont: /continue/i.test(document.getElementById('titleBtns').innerText) }; });
ok(`the ${made.v} save loads on ${ld.v}: name, HC, Respect, drip, attributes, crib, games all kept`, ld.name === made.name && ld.vc === made.vc && ld.rep === made.rep && ld.top === made.top && ld.three === made.three && ld.floor === made.floor && ld.games === made.games && ld.owned >= made.owned && ld.cont, JSON.stringify(ld));
// 3) play forward through the newer things
const fw = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S, out = {}; [...document.querySelectorAll('#titleBtns .btn')].find(b => /Continue/.test(b.textContent)).click(); window.__tick(60); out.hub = P.W && P.W.kind;
  for (const t of ['attrs', 'badges', 'moves', 'pers', 'book', 'spon', 'ach', 'road', 'opt']) { P.uiPlayer(t); window.__tick(2); } P.uiClose();
  ev('uiStatBook')('pro'); window.__tick(2); P.uiClose(); ev('uiShop')(false, 'top'); window.__tick(2); P.uiClose(); ev('uiBook')(); window.__tick(2); P.uiClose(); ev('uiDrills')('hub', 'week'); window.__tick(2); P.uiClose(); ev('uiCrib')(); window.__tick(2); P.uiClose();
  ev('errStart')('sal'); out.errand = !!S.errands.cur; ev('errDrop')();
  const vc0 = S.vc; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 300; i++) window.__step(1 / 60); P.MT.score = [7, 2]; ev('endMatch')(); window.__tick(10); P.uiClose();
  out.paid = S.vc - vc0; out.book = S.vbook && S.vbook.all.g; out.fresh = ev('freshOf')(S.worn).T.n; out.week = S.week && S.week.b >= 0; P.ev('save')(); out.saved = (localStorage.getItem('gotnext_v1') || '').length > 1000; return out; });
ok('…and plays forward: the Block, every MY PLAYER tab, THE BOOK, The Plug, Trey, Coach, the crib, an errand, a game, a save', fw.hub === 'hub' && fw.errand && fw.paid > 0 && fw.book >= 1 && fw.saved, JSON.stringify(fw));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
