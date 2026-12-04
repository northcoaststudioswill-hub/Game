// 0.53 the phone: the morning texts and the run invite, the 📱 button and badge, the inbox / thread / reply (and the relationship it
// builds), the week calendar, the invite paying out after a game at that court, and a reaction text. node tests/phone53.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
const r1 = await p.evaluate(() => { const P = __pit, S = P.S; window.__tick(5); const ph = S.phone; return { texts: ph ? Object.keys(ph.th) : [], unread: ph && ph.unread, inv: ph && ph.inv, btn: !!document.querySelector('#emobar [data-em=phone]'), badge: document.querySelector('#emobar [data-em=phone]').classList.contains('badge') }; });
ok('first walk on the Block: Trey says good morning and somebody invites you to a run', r1.texts.includes('TREY') && r1.inv && r1.texts.includes(r1.inv.by) && r1.unread >= 2, JSON.stringify(r1));
ok('the 📱 button is there with a badge', r1.btn && r1.badge);
await p.click('#emobar [data-em=phone]').catch(() => p.evaluate(() => __pit.ev('uiPhone')())); await p.evaluate(() => window.__tick(5));
let t = await panel(); ok('the phone opens on the inbox', /PHONE/.test(t) && /TREY/.test(t), t.replace(/\s+/g, ' ').slice(0, 160));
await p.screenshot({ path: path.join(shots, 'phone-inbox.png') });
// open Trey's thread and reply
await p.evaluate(() => { const c = [...document.querySelectorAll('#panel .card')].find(x => /TREY/.test(x.textContent)); c.querySelector('.btn').click(); window.__tick(3); });
t = await panel(); ok('Trey\'s thread shows the day\'s event and weather', /Morning/.test(t) && /today/.test(t), t.replace(/\s+/g, ' ').slice(0, 200));
const rel0 = await p.evaluate(() => __pit.S.phone.rel.TREY || 0);
await p.evaluate(() => { const b = [...document.querySelectorAll('#panel .card .btn')].pop(); b.click(); window.__tick(3); });
const r2 = await p.evaluate(() => ({ rel: __pit.S.phone.rel.TREY || 0, mine: __pit.S.phone.th.TREY.some(m => m.from === 'me'), unread: __pit.S.phone.unread }));
ok('replying sends your text and Trey likes you more', r2.mine && r2.rel > rel0, JSON.stringify(r2));
await p.screenshot({ path: path.join(shots, 'phone-thread.png') });
// the week
await p.evaluate(() => { [...document.querySelectorAll('#panel .tabs .btn')].find(x => /WEEK/.test(x.textContent)).click(); window.__tick(3); });
t = await panel(); ok('THIS WEEK: seven days, today first, with the invite', (t.match(/·/g) || []).length >= 7 && /TODAY/.test(t) && /run at/.test(t), t.replace(/\s+/g, ' ').slice(0, 200));
await p.evaluate(() => { [...document.querySelectorAll('#panel .tabs .btn')].find(x => /PEOPLE/.test(x.textContent)).click(); window.__tick(3); });
t = await panel(); ok('PEOPLE: everybody with hearts and what their invites pay', /COACH OVERTIME/.test(t) && /♥|♡/.test(t) && /invites pay/.test(t));
await p.evaluate(() => __pit.uiClose());
// the invite pays after a game at that court
const r3 = await p.evaluate(() => { const P = __pit, S = P.S, I = S.phone.inv, st = I.place === 'roof' ? { roof: true } : I.place === 'crib' ? { crib: true } : {};
  const res = { win: true, score: [11, 6], stats: { pts: 10, ast: 1, reb: 2, stl: 0, blk: 0, ankles: 0, dunks: 0, greens: 0, threes: 0, fga: 8, fgm: 5 } };
  const out = P.ev('phoneGame')(res, P.MODES[0], st), again = P.ev('phoneGame')(res, P.MODES[0], st); return { out, again, vc: I.vc }; });
ok('a game at the invited court pays the invite (once)', r3.out && r3.out.vc === r3.vc && !r3.again, JSON.stringify(r3));
const r4 = await p.evaluate(() => { const re = __pit.ev('phoneReact'); const s = { pts: 10, ast: 0, reb: 0, stl: 0, blk: 0, ankles: 0, dunks: 0, greens: 0, threes: 0, fga: 9, fgm: 5 }; const a = re({ win: true, score: [11, 4] }, s), b2 = re({ win: false, score: [0, 11] }, Object.assign({}, s, { pts: 0, fgm: 0 })); return [a[0], b2[0], b2[1]]; });
ok('the reaction fits the game: 10 points → Sharpie, a skunk → Coach', r4[0] === 'SHARPIE' && r4[1] === 'COACH OVERTIME', JSON.stringify(r4));
const r5 = await p.evaluate(() => { const S = __pit.S; S.phone.day = 'x'; const n = Object.values(S.phone.th).flat().length; __pit.ev('phoneDaily')(); const n2 = Object.values(S.phone.th).flat().length; __pit.ev('phoneDaily')(); return [n2 - n, Object.values(S.phone.th).flat().length - n2, __pit.ev('evWeekly')() ? 1 : 0]; });
ok('a new day brings new morning texts, once (plus the organizer on an event night)', r5[0] === 2 + r5[2] && r5[1] === 0, JSON.stringify(r5));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
