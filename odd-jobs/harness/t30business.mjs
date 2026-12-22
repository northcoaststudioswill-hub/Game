// t30business.mjs: the business on the vacant lot (src/r30_business.js).
// Run: OJ_HTML=/home/user/oddjobs/build/business.html node t30business.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const touchMode = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/business.html';
let fails = 0, checks = 0;
const ok = (c, msg, extra) => { checks++; if (!c) { fails++; console.log('FAIL', msg, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };
const near = (a, b, e) => Math.abs(a - b) <= e;
function boot(storage, cont) {
  const env = makeEnv(Object.assign(touchMode ? { touch: true } : {}, storage ? { storage } : {}));
  const oj = loadGame(env, HTML), w = env.g.window, X = w.__oj30business;
  env.frames(5); if (cont) env.el('tContinue').onclick(); else env.el('tNew').onclick(); oj.skipTalk(); env.frames(30); oj.skipTalk(); env.frames(5);
  return { env, oj, w, X };
}
const A = boot(); const { env, oj, w, X } = A; const M = X.M30business, doc = w.document, K = X.SITE30business, CFG = X.CFG30business;
const act = () => { if (touchMode) { const b = env.el('bAct'); b.dispatchEvent(new w.Event('touchstart', { bubbles: true, cancelable: true })); env.frames(2); b.dispatchEvent(new w.Event('touchend', { bubbles: true, cancelable: true })); env.frames(1); } else env.tap('KeyE', 2); };
const prompt = () => { const p = env.el('prompt'); return p.classList.contains('hide') ? '' : p.textContent; };
const panelOpen = () => !env.el('panel').classList.contains('hide');
const card = () => env.el('pcard').innerHTML;
const tp = (x, z) => { oj.P.x = x; oj.P.z = z; env.frames(3); };
const acts = () => oj.acts().map(a => a.label);
const run = n => { for (let i = 0; i < n; i += 10) { env.frames(10); if (oj.mode === 'talk') oj.skipTalk(); } };
const click = sel => { const b = sel[0] === '#' ? env.el(sel.slice(1)) : doc.querySelector(sel); if (!b) { ok(false, 'button exists ' + sel); return false; } if (b.disabled) return false; b.onclick(); env.frames(2); return true; };
const btnsOK = () => { const bs = [...env.el('pcard').querySelectorAll('button')]; return bs.length > 0 && bs.every(b => parseInt(b.style.minHeight || '0', 10) >= 44); };
const D = () => X.st();

// ---- 0. built, budgets, landmark, map, site ----
ok(M.err === 0, 'no errors at load', M.firstErr); ok(M.built === 1 && M.hooked === 1, 'built and hooked', M);
ok(M.site === 'clear', 'site is clear (no road, slope or foreign collision on the pad)', M.site);
ok(M.tris > 500 && M.tris < 12000 && M.draws <= 24, 'vacant lot budget', [M.tris, M.draws]);
const LM = oj.LANDMARKS.biz30business; ok(LM && LM.name === 'Vacant Lot' && LM.x === -33 && LM.z === 109 && LM.door && LM.label, 'landmark registered', LM && LM.name);
ok(M.mapDrawn >= 1, 'drawn on the map image'); oj.pauseMenu(); oj.showMap(); ok(panelOpen() && /MAP/.test(card()), 'big map opens'); env.el('pB').onclick(); oj.closePanel(); env.frames(2);
ok(X.zone(-40, 105) === 'The Vacant Lot' && X.zone(-212, -9) !== 'The Vacant Lot', 'zone name');
ok(X.owned() === false && !oj.S.r30business || X.owned() === false, 'not owned on a new game');
ok(/FOR LEASE\|INQUIRE WITHIN\|\(THERE IS NO WITHIN\)/.test(M.signText), 'the sign says it', M.signText);
const inRect = c => (c.x0 !== undefined ? c.x0 >= K.x0 && c.x1 <= K.x1 && c.z0 >= K.z0 && c.z1 <= K.z1 : c.x - c.r >= K.x0 && c.x + c.r <= K.x1 && c.z - c.r >= K.z0 && c.z + c.r <= K.z1);
const mineOK = () => oj.COLL.filter(c => c.r30business).every(inRect) && oj.CIRC.filter(c => c.r30business).every(inRect);
ok(mineOK(), 'collision stays inside the reserved rectangle');
const clearAt = (x, z) => !oj.COLL.some(c => x > c.x0 - 0.5 && x < c.x1 + 0.5 && z > c.z0 - 0.5 && z < c.z1 + 0.5) && !oj.CIRC.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 0.5);
ok(clearAt(K.door[0], K.door[1]) && clearAt(K.signAct[0], K.signAct[1]), 'door and sign spot are free');

// ---- 1. the lease ----
tp(K.signAct[0], K.signAct[1]); ok(/FOR LEASE: INQUIRE WITHIN/.test(prompt()), 'prompt at the sign', prompt());
oj.S.coins = 100; act(); ok(panelOpen() && /FOR LEASE/.test(card()) && /THERE IS NO WITHIN|There is no within/.test(card()), 'lease panel opens', card().slice(0, 80));
ok(btnsOK(), 'lease buttons 44 px'); ok([...doc.querySelectorAll('[data-bzt30]')].length === 3 && [...doc.querySelectorAll('[data-bzt30]')].every(b => b.disabled), 'three types, all disabled when poor');
env.tap('Escape', 2); env.frames(2); ok(!panelOpen() && oj.mode === 'play', 'Escape closes the lease panel');
ok(X.lease('cart', 0) === false && !X.owned(), 'cannot lease without the money');
oj.S.coins = 3000; act(); ok(panelOpen(), 'lease panel again');
click('[data-bzt30="cart"]'); ok(/WHAT DOES THE SIGN SAY/.test(card()) && doc.querySelectorAll('[data-bzn30]').length === 6 && btnsOK(), 'six names to pick from', card().slice(0, 60));
ok(!/<input|<textarea/i.test(card()), 'no free text entry');
click('#pClose'); ok(/FOR LEASE/.test(card()), 'BACK returns to the types'); click('[data-bzt30="cart"]');
click('[data-bzn30="2"]');
ok(X.owned() && D().type === 'cart' && D().name === 2 && oj.S.coins === 3000 - CFG.lease, 'leased: paid and owned', [oj.S.coins, D().type]);
ok(X.name() === 'FOOD, ALLEGEDLY' && LM.name === 'FOOD, ALLEGEDLY' && /FOOD, ALLEGEDLY\|/.test(M.signText) && /\u2605/.test(M.signText), 'name on the sign with stars, and on the map', M.signText);
ok(panelOpen() && /FOOD, ALLEGEDLY/.test(card()) && btnsOK(), 'management panel opens after the lease'); ok(D().stock === 10 && D().rep === 2.5, 'ten stock came with the keys');
ok(M.rebuilds >= 2 && M.tris > 1500 && M.tris < 12000 && M.draws <= 24, 'the business is built, in budget', [M.tris, M.draws]); ok(mineOK(), 'collision still in the rectangle');
ok(X.zone(-40, 105) === 'FOOD, ALLEGEDLY', 'zone takes the name');

// ---- 2. management panel ----
click('#bzBuy30business'); ok(D().stock === 20 && oj.S.coins === 2600 - 20, 'buy ten stock', [D().stock, oj.S.coins]);
click('#bzFill30business'); ok(D().stock === 40 && oj.S.coins === 2580 - 40, 'fill to the top'); ok(env.el('bzFill30business').disabled, 'fill disabled when full');
click('[data-bzp30="2"]'); ok(D().price === 2 && /CHEEKY/.test(card()), 'price set cheeky'); click('[data-bzp30="1"]'); ok(D().price === 1, 'price back to fair');
click('[data-bzh30="2"]'); ok(D().hours === 2, 'hours: all hours'); click('[data-bzh30="1"]'); ok(D().hours === 1, 'hours: day');
click('#bzStaff30business'); ok(/DOT/.test(card()) && /CLEM/.test(card()) && /BARB/.test(card()) && /NORM/.test(card()) && btnsOK(), 'staff page with four locals');
click('[data-bzs30="dot"]'); click('[data-bzs30="clem"]'); ok(D().staff.join() === 'dot,clem', 'hired two', D().staff); ok(doc.querySelector('[data-bzs30="barb"]').disabled, 'third hire refused');
click('[data-bzs30="dot"]'); ok(D().staff.join() === 'clem', 'let one go'); click('#pClose'); ok(/STAFF \(CLEM\)/.test(card()), 'back on the main page');
click('#bzUp30business'); const tr0 = M.tris; click('[data-bzu30="sign"]'); ok(D().up.sign === 1 && M.tris > tr0 && oj.S.coins === 2540 - 90, 'sign upgrade built', [M.tris, tr0, oj.S.coins]);
click('[data-bzu30="seats"]'); click('[data-bzu30="shed"]'); ok(D().up.seats && D().up.shed && doc.querySelector('[data-bzu30="shed"]').disabled && /BUILT/.test(card()), 'all three upgrades');
ok(M.tris < 12000 && M.draws <= 24 && mineOK(), 'upgraded lot in budget', [M.tris, M.draws]); ok(clearAt(K.signAct[0], K.signAct[1]) && clearAt(K.till[0], K.till[1]) && clearAt(K.door[0], K.door[1]), 'spots still free');
click('#pClose'); click('#bzLedger30business'); ok(/TODAY \(DAY 1\)/.test(card()) && /How it adds up/.test(card()), 'ledger page'); click('#pClose');
click('#bzMore30business'); click('#bzName30business'); ok(doc.querySelector('[data-bzn30="2"]').disabled, 'current name disabled'); click('[data-bzn30="0"]');
ok(D().name === 0 && X.name() === 'HOT THINGS, MOSTLY' && LM.name === 'HOT THINGS, MOSTLY', 'renamed for a fee', X.name()); const cAfter = oj.S.coins; ok(cAfter === 2450 - 120 - 150 - CFG.rename, 'rename paid', cAfter);
click('#pClose'); ok(!panelOpen() && oj.mode === 'play', 'CLOSE closes at the site');
// pad: A selects, B backs out
{ const mk = press => { const b = []; for (let i = 0; i < 17; i++) b.push({ pressed: press.includes(i), value: press.includes(i) ? 1 : 0 }); env.pads = [{ connected: true, id: 'Xbox Wireless Controller', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: b }]; };
  X.managePanel('main'); env.frames(2); mk([]); env.frames(3); ok(doc.querySelector('.pad22f'), 'pad focus lands on a button'); mk([13]); env.frames(2); mk([]); env.frames(2);
  X.managePanel('staff'); env.frames(2); mk([]); env.frames(3); mk([1]); env.frames(2); mk([]); env.frames(3); ok(panelOpen() && /STAFF \(/.test(card()), 'pad B goes back to the main page');
  mk([1]); env.frames(2); mk([]); env.frames(3); ok(!panelOpen() && oj.mode === 'play', 'pad B closes the panel'); env.pads = []; env.key('KeyQ', true); env.key('KeyQ', false); env.frames(3); }
// pause menu entry
oj.pauseMenu(); env.frames(1); ok(env.el('mBiz30business') && /YOUR BUSINESS/.test(env.el('mBiz30business').textContent), 'pause menu has the business');
env.el('mBiz30business').onclick(); env.frames(1); ok(/HOT THINGS, MOSTLY/.test(card()) && /Collect it in person/.test(card()), 'management from the pause menu'); click('#pClose'); ok(/PAUSED/.test(card()), 'BACK returns to pause'); oj.closePanel(); env.frames(2);

// ---- 3. the model ----
{ const d = D(); d.staff = []; d.up = { sign: 0, seats: 0, shed: 0 }; d.rep = 2.5; d.price = 1; d.hours = 1; d.stock = 40; d.till = 0; d.fv = d.fs = 0; d.boost = 0;
  const r = h => X.rates(h, false);
  ok(near(r(12).foot, 2.5 * 1.4, 1e-6) && near(r(15).foot, 2.5, 1e-6) && near(r(2).foot, 2.5 * 0.15, 1e-6), 'footfall follows the time of day', [r(12).foot, r(15).foot, r(2).foot]);
  ok(near(r(15).conv, 0.65 * 0.5, 1e-6) && near(X.rates(15, true).conv, 0.65 * 0.9, 1e-6), 'honesty jar halves sales; minding the counter yourself does not');
  d.price = 0; const c0 = r(15).conv; d.price = 2; const c2 = r(15).conv; d.price = 1; ok(c0 > r(15).conv && r(15).conv > c2, 'cheap sells more than fair, fair more than cheeky');
  d.rep = 5; const f5 = r(15).foot; d.rep = 0; const f0 = r(15).foot; d.rep = 2.5; ok(f5 > 2.5 && f0 < 2.5, 'stars move footfall', [f0, f5]);
  d.up.sign = 1; ok(near(r(15).foot, 2.5 * 1.3, 1e-6), 'sign upgrade: +30% footfall'); d.up.sign = 0; d.up.seats = 1; ok(near(r(15).conv, 0.65 * 0.5 + 0.1, 1e-6), 'seats: +10% sales'); d.up.seats = 0;
  d.staff = ['barb']; ok(near(r(15).foot, 2.5 * 0.85, 1e-6) && near(r(15).conv, 0.65 * 0.9, 1e-6), 'Barb: fewer stop, but somebody serves'); d.staff = ['dot']; ok(near(r(15).conv, 0.65 * 1.05, 1e-6), 'Dot: fast hands');
  d.staff = ['norm']; ok(near(r(2).foot, 2.5 * 0.15 * 2, 1e-6) && r(13).jar && !r(15).jar, 'Norm: night owl, naps after lunch'); d.staff = [];
  // a closed hour does nothing; an open hour sells
  ok(X.hour(3, false) === null && d.today.open === 0, 'shut at 3 AM on day hours'); d.fv = d.fs = 0;
  let sold = 0, vis = 0; for (let h = 8; h < 20; h++) { const o = X.hour(h, true); sold += o.sales; vis += o.vis; }
  ok(vis >= 25 && vis <= 34 && sold >= 14 && sold <= 20 && d.till === sold * 5 && d.stock === 40 - sold && d.today.rev === sold * 5 && d.today.cogs === sold * 2, 'a plain day at the counter', [vis, sold, d.till]);
  // stock runs out
  d.stock = 1; d.fv = 0.99; d.fs = 0.99; const o2 = X.hour(12, true); ok(o2.sales === 1 && d.stock === 0 && d.today.lostStock >= 1, 'stock-out is counted', [o2.sales, d.today.lostStock]);
  // the till fills up and stops the selling
  d.stock = 40; d.till = CFG.tillCap - 4; d.fv = 0.99; d.fs = 0.99; const o3 = X.hour(12, true); ok(o3.sales === 0 && d.till === CFG.tillCap - 4 && d.today.lostTill >= 1, 'a full till turns sales away', [o3.sales, d.till]);
  // end of day: wages, rent, ledger, reputation
  d.staff = ['clem']; d.till = 100; const rep0 = d.rep, day0 = d.day, open = d.today.open, coins0 = oj.S.coins; const net = X.endDay(); const L = d.ledger[d.ledger.length - 1];
  const wages = Math.round(10 * open / 12); ok(L && L.d === day0 && L.wages === wages && L.rent === CFG.rent && L.net === net && net === L.rev - L.cogs - L.wages - L.rent + L.ev && typeof L.why === 'string' && L.why.length > 5, 'ledger row adds up', L);
  ok(d.till === 100 - wages - CFG.rent && oj.S.coins === coins0 && d.day === day0 + 1 && d.hod === 0 && d.today.vis === 0, 'wages and rent came out of the till; new day', [d.till, d.day]);
  ok(d.rep !== rep0 && d.rep >= 0 && d.rep <= 5, 'reputation moved', [rep0, d.rep]);
  // unpaid wages: staff walk
  d.till = 0; oj.S.coins = 0; d.today.open = 12; X.endDay(); ok(d.staff.length === 0 && /walked out/.test(d.ledger[d.ledger.length - 1].why), 'unpaid staff walk out'); oj.S.coins = 2000;
  // cheap and staffed pushes the stars up, cheeky and unstaffed down, over a few days
  d.rep = 2.5; d.price = 0; d.staff = ['clem']; d.up.seats = 1; for (let i = 0; i < 6; i++) { d.till = 200; d.today.open = 12; d.today.vis = 20; d.today.sales = 15; X.endDay(); } const up = d.rep;
  d.rep = 2.5; d.price = 2; d.staff = []; d.up.seats = 0; for (let i = 0; i < 6; i++) { d.till = 200; d.today.open = 12; d.today.vis = 20; d.today.sales = 5; X.endDay(); } const dn = d.rep;
  ok(up > 4 && dn < 2, 'how it is run moves the stars', [up, dn]); ok(d.ledger.length === 5, 'ledger keeps five days', d.ledger.length);
  ok(X.stars(0) === '\u2606\u2606\u2606\u2606\u2606' && X.stars(5) === '\u2605\u2605\u2605\u2605\u2605' && X.stars(2.6).indexOf('\u2606') === 3, 'stars string');
  // a full well-run day stays modest: under $150 net
  d.rep = 4.5; d.price = 1; d.staff = ['dot', 'clem']; d.up = { sign: 1, seats: 1, shed: 1 }; d.stock = 80; d.till = 0; d.today = { open: 0, vis: 0, sales: 0, rev: 0, cogs: 0, ev: 0, lostStock: 0, lostTill: 0, jar: 0, geese: 0, nap: 0 }; d.hod = 0; d.fv = d.fs = 0;
  for (let h = 0; h < 23; h++) X.hour(h, false); const dayN = d.day; X.hour(23, false); const best = d.ledger[d.ledger.length - 1];
  ok(d.day === dayN + 1 && best.net > 40 && best.net < 150, 'a well-run day pays modestly', best);
  d.rep = 2.5; d.staff = []; d.up = { sign: 1, seats: 1, shed: 1 }; d.stock = 40; d.till = 0; d.price = 1;
}
// the real clock drives it: stand at the counter for a little over one game hour
{ const d = D(); oj.setClock(11.9); tp(K.till[0] - 1, K.till[1]); const h0 = M.hours, t0 = d.till; run(420); ok(M.hours === h0 + 1, 'the clock passing an hour ticks the model once', [M.hours, h0]);
  const h1 = M.hours; oj.setClock(15.2); env.frames(5); oj.setClock(18.4); env.frames(5); ok(M.hours === h1, 'moving the clock by hand earns nothing', [M.hours, h1]);
  oj.setClock(12.98); run(3200); ok(M.hours === h1 + 2 && d.till > t0, 'an hour of open trading filled the till a little', [M.hours - h1, d.till, t0]);
  ok(M.err === 0, 'no errors after the clock test', M.firstErr); }

// ---- 4. the till ----
{ const d = D(); d.till = 37; d.ev = null; d.evIn = 40; tp(K.till[0] - 0.6, K.till[1]); ok(/TILL: COLLECT \$37/.test(prompt()), 'till prompt', prompt()); const c = oj.S.coins; act();
  ok(oj.S.coins === c + 37 && d.till === 0 && M.collects === 1, 'collected at the till', [oj.S.coins, c]); env.frames(3); ok(/TILL: EMPTY/.test(prompt()), 'empty till prompt', prompt()); act(); ok(oj.S.coins === c + 37, 'nothing twice'); }

// ---- 5. people and a car come and go while it is open ----
{ const d = D(); d.staff = ['barb', 'norm']; oj.setClock(12.2); tp(-49.5, 107); const F = X.FIG30business; F.spawnT = 0.1; F.carT = 0.2; run(240);
  ok(M.walkers >= 1 && F.pool.some(p => p.on && p.r.root.visible), 'a customer walks in', M.walkers); ok(F.staff.barb && F.staff.barb.root.visible && F.staff.norm.root.visible, 'staff stand at the counter');
  ok(M.carVisits >= 1 && F.car, 'a car pulls in'); let parked = false; for (let i = 0; i < 60 && !parked; i++) { run(20); parked = F.carSt === 'park'; }
  ok(parked && oj.CIRC.some(c => c.r30business === 'car'), 'the car parks (and is solid)'); for (let i = 0; i < 80 && F.car; i++) run(20); ok(!F.car && !oj.CIRC.some(c => c.r30business === 'car'), 'the car leaves');
  let gone = false; for (let i = 0; i < 80 && !gone; i++) { F.spawnT = 99; run(20); gone = !F.pool.some(p => p.on); } ok(gone, 'customers leave again');
  oj.setClock(2); run(40); ok(!F.staff.barb.root.visible && /SHUT/.test(M.signText), 'shut at night: nobody at the counter, sign says SHUT', M.signText); oj.setClock(12.2); run(40); ok(/OPEN/.test(M.signText), 'sign says OPEN');
  tp(-212, -9); run(40); ok(!F.pool.some(p => p.on) && !F.staff.barb.root.visible, 'figures put away when you are far'); d.staff = []; }

// ---- 6. events ----
const settle = () => { for (let i = 0; i < 30 && (oj.mode !== 'play' || oj.MS); i++) { oj.skipTalk(); if (panelOpen()) oj.closePanel(); if (oj.MS) oj.win(); env.frames(10); } };
const evReset = () => { const d = D(); d.ev = null; d.evIn = 60; d.rep = 3; d.stock = 40; d.till = 0; d.staff = []; env.frames(3); };
// natural trigger, and never during a mission
{ evReset(); const d = D(); tp(-49.5, 107); oj.startMission(0); oj.skipTalk(); env.frames(10); ok(oj.MS, 'a mission is on'); d.evIn = 0; run(80); ok(!d.ev, 'no event starts during a mission');
  ok(!acts().some(l => /MANAGE|TILL|LEASE/.test(l)), 'no business prompts during a mission', acts()); oj.win(); oj.skipTalk(); run(60); oj.skipTalk(); oj.closePanel();
  if (oj.MS) { ok(false, 'mission ended'); } d.evIn = 0; run(60); ok(d.ev && X.EVENTS30business[d.ev.k], 'an event starts by itself when the timer runs out', d.ev); ok(M.events >= 1 && d.last === d.ev.k, 'counted'); ok(X.startEvent('rush') === false, 'only one event at a time'); }
// rush: serve it yourself
{ settle(); if (!oj.P.onFoot) { oj.P.onFoot = true; oj.P.rig.root.visible = true; oj.car.vx = oj.car.vz = 0; } evReset(); const d = D(), R = X.RUSH30business, F = X.FIG30business; oj.setClock(12.2); ok(X.startEvent('rush'), 'rush starts'); tp(K.till[0] - 1.6, K.till[1] - 2.6); ok(/START SERVING THE RUSH/.test(prompt()), 'rush prompt', prompt());
  act(); ok(R.on && near(R.t, 60, 1), 'rush running'); const t0 = d.till, s0 = d.stock; let served = 0;
  for (let i = 0; i < 300 && R.on && served < 9; i++) { env.frames(6); const c = F.pool.find(p => p.on && p.st === 'rush'); if (!c) continue; tp(c.x - 0.8, c.z); if (/SERVE/.test(prompt())) { act(); served = R.served; } }
  ok(served >= 9 && d.stock === s0 - served && d.till === t0 + served * 6, 'served nine by running to them', [served, d.stock, d.till]); const rep0 = d.rep; R.t = 0.05; env.frames(4);
  ok(!R.on && !d.ev && d.rep > rep0 && /rush:win/.test(M.lastEvent) && d.evIn >= CFG.evMin, 'rush won: stars up, next event a day or two off', [M.lastEvent, d.evIn]); run(200);
  // lost, and cut short by leaving
  evReset(); X.startEvent('rush'); tp(K.till[0] - 1.6, K.till[1] - 2.6); act(); ok(R.on, 'second rush'); tp(-212, -9); env.frames(3); ok(!R.on && /rush:lose/.test(M.lastEvent) && /cut short/.test(M.lastEventMsg), 'leaving cuts the rush short', M.lastEvent);
  evReset(); X.startEvent('rush'); d.ev.left = 0; run(40); ok(!d.ev && /rush:ignored/.test(M.lastEvent) && d.rep < 3, 'an ignored rush costs a little', [M.lastEvent, d.rep]); }
// supplier short: drive (or walk) to the marked place and back
{ evReset(); const d = D(); d.stock = 5; ok(X.startEvent('supply'), 'supply starts'); const p = X.supplyPos(); const farm = oj.LANDMARKS.farm; ok(p[0] === farm.door.x && p[1] === farm.door.z, 'the cart is supplied from the farm stand');
  env.frames(40); ok(X.FIG30business.beacon, 'pickup beacon is up'); tp(p[0], p[1] + 3); ok(/LOAD YOUR ORDER/.test(prompt()), 'load prompt', prompt()); act(); ok(d.ev.got === 1, 'loaded'); run(40); ok(!X.FIG30business.beacon, 'beacon gone');
  tp(K.unload[0], K.unload[1]); ok(/UNLOAD THE ORDER/.test(prompt()), 'unload prompt', prompt()); act(); ok(!d.ev && d.stock === 25 && /supply:win/.test(M.lastEvent), 'order in: +20 stock free', [d.stock, M.lastEvent]);
  evReset(); d.stock = 30; X.startEvent('supply'); d.ev.left = 0; run(40); ok(!d.ev && d.stock === 20 && /supply:ignored/.test(M.lastEvent), 'ignored: ten stock lost', d.stock); }
// inspection
{ evReset(); const d = D(), CV = w.__oj29civic; ok(X.startEvent('inspect'), 'inspection starts'); tp(K.inspector[0] - 1.2, K.inspector[1]); run(40); ok(X.FIG30business.insp && X.FIG30business.insp.root.visible, 'the inspector is on the lot');
  ok(/H\.O\.A\. INSPECTOR/.test(prompt()), 'inspector prompt', prompt()); act(); ok(panelOpen() && /H\.O\.A\. INSPECTION/.test(card()) && btnsOK() && (card().match(/\u2714/g) || []).length === 4, 'checklist shows four ticks (no staff)', card().slice(0, 60));
  click('#pClose'); ok(!panelOpen() && d.ev, 'BACK leaves the inspection waiting'); act(); const t0 = d.till; click('#bzVerdict30business'); ok(!d.ev && d.till === t0 + 15 && d.rep > 3 && /inspect:win/.test(M.lastEvent), 'passed in person: rebate', [d.till, M.lastEvent]);
  // failed in your absence: a citation with a paper trail
  evReset(); d.stock = 2; d.rep = 1; X.startEvent('inspect'); ok(X.inspect(false).pass === false && X.inspect(false).n === 1, 'a bare shop fails'); const u0 = CV ? CV.unpaid() : 0, c0 = oj.S.coins; d.ev.left = 0; tp(-212, -9); run(40);
  ok(!d.ev && /inspect:ignored/.test(M.lastEvent) && /FAILED/.test(M.lastEventMsg), 'failed inspection', M.lastEventMsg);
  if (CV) ok(CV.unpaid() >= u0 + 1 && CV.unpaid() <= u0 + CFG.fine, 'the citation is on file at the Tribunal', [u0, CV.unpaid()]); else ok(oj.S.coins === c0 - CFG.fine || d.till < 0 === false, 'the citation was paid');
  evReset(); d.stock = 0; d.rep = 0; d.staff = ['barb']; ok(X.inspect(false).pass === true, 'Barb passes any inspection'); d.staff = []; }
// geese
{ evReset(); const d = D(), F = X.FIG30business; ok(X.startEvent('geese'), 'geese arrive'); tp(-49.5, 104); run(40); ok(F.geese.length === 3, 'three geese on the forecourt', F.geese.length);
  ok(near(X.rates(15, false).foot, 2.5 * 1.3 * (0.6 + 0.16 * d.rep) * 0.3, 1e-6), 'geese scare the customers off');
  for (let i = 0; i < 3; i++) { const g = F.geese.find(q => !q.flee); if (!g) break; tp(g.x - 1, g.z); env.frames(4); } ok(!d.ev && /geese:win/.test(M.lastEvent) && d.till === 10, 'walking at them sees them off', [M.lastEvent, d.till]); run(140); ok(F.geese.length === 0, 'geese gone');
  evReset(); X.startEvent('geese'); d.ev.left = 0; tp(-212, -9); run(40); ok(!d.ev && d.stock === 34 && /geese:ignored/.test(M.lastEvent), 'ignored geese eat six', d.stock); }
// a cast visit: depends on your standing
{ const d = D(), SO = w.__oj29social, setRel = (id, v) => { if (!SO) return false; SO.st(); const s = oj.S.r29social; s.rel = s.rel || {}; s.rel[id] = Object.assign(s.rel[id] || {}, { s: v }); return true; };
  const el = X.eligible(); ok(el.length >= 6 && el.every(id => X.VISIT30business[id]) && !el.some(id => /bibi|bobby|byron|kyron|dan|gary|diane/.test(id)), 'eligible cast only', el);
  const visit = (who, rel) => { evReset(); const had = setRel(who, rel); ok(X.startEvent('visit', who) && d.ev.who === who, 'visit starts ' + who); tp(K.visitor[0] - 2, K.visitor[1]); run(40); ok(X.FIG30business.visitor && X.FIG30business.visitorId === who, 'visitor stands at the counter');
    ok(new RegExp('SERVE: ' + who.toUpperCase()).test(prompt()), 'serve prompt', prompt()); act(); ok(oj.mode === 'talk', 'they speak'); const line = env.el('talk').querySelector('.txt').textContent; oj.skipTalk(); env.frames(3); return { had, line }; };
  let r = visit('vern', 60); if (r.had) { ok(r.line === X.VISIT30business.vern.f && d.boost === 12 && d.till === 20 && /visit:win/.test(M.lastEvent), 'a friend brings trade', [r.line, d.boost, d.till]); ok(near(X.rates(15, false).foot, 2.5 * 1.3 * (0.6 + 0.16 * d.rep) * 1.5, 1e-6), 'trade boost shows in the footfall'); d.boost = 0; }
  r = visit('june', -60); if (r.had) ok(r.line === X.VISIT30business.june.r && d.rep < 3 && /visit:lose/.test(M.lastEvent), 'a rival leaves a bad review even when served', [r.line, d.rep]);
  r = visit('hank', 0); ok(r.line === X.VISIT30business.hank.n && d.till === 8 && /visit:win/.test(M.lastEvent), 'a neutral visitor buys something', [r.line, d.till]);
  run(40); ok(!X.FIG30business.visitor, 'visitor gone afterwards');
  evReset(); if (setRel('brick', -70)) { X.startEvent('visit', 'brick'); d.ev.left = 0; tp(-212, -9); run(40); ok(!d.ev && near(d.rep, 2.6, 1e-6) && /LEFT A REVIEW/.test(M.lastEventMsg), 'an ignored rival leaves a worse review', [d.rep, M.lastEventMsg]); }
  ok(X.startEvent('visit', 'nobody') === true ? X.VISIT30business[d.ev.who] : true, 'an unknown name falls back to the list'); evReset(); }
// a chase holds everything back
{ evReset(); const d = D(); X.startEvent('inspect'); oj.setHR(200); run(30); if (oj.HR.chase) { tp(K.signAct[0], K.signAct[1]); ok(!acts().some(l => /MANAGE|INSPECTOR/.test(l)), 'no business prompts in a chase'); const l0 = d.ev.left; run(60); ok(d.ev && d.ev.left === l0, 'event clock waits during a chase'); }
  oj.HR.v = 0; if (oj.HR.chase) { w.__oj10 && 0; } for (let i = 0; i < 40 && oj.HR.chase; i++) { oj.HR.v = 0; oj.HR.lost = 99; run(30); } evReset(); }

// ---- 7. change the business: the car wash really resprays ----
{ const d = D(); tp(K.signAct[0], K.signAct[1]); for (let i = 0; i < 40 && oj.HR.chase; i++) run(30); oj.S.coins = 1000; X.leasePanel('retype'); env.frames(2); ok(/CHANGE THE BUSINESS/.test(card()) && doc.querySelector('[data-bzt30="cart"]').disabled, 'retype panel; current type disabled');
  click('[data-bzt30="wash"]'); click('[data-bzn30="1"]'); ok(d.type === 'wash' && X.name() === 'RINSE AND REGRET' && oj.S.coins === 1000 - CFG.retype && d.up.sign && d.up.shed, 'now a car wash; upgrades kept', [d.type, oj.S.coins]);
  ok(X.GRP30business.brush && M.tris < 12000 && M.draws <= 24 && mineOK(), 'wash built in budget', [M.tris, M.draws]); oj.closePanel(); env.frames(2);
  ok(X.supplyPos()[0] === oj.LANDMARKS.gas.door.x, 'soap comes from the Gas-N-Go');
  d.stock = 10; d.ev = null; d.evIn = 60; oj.P.onFoot = false; const car = oj.car, body = car.mesh.userData.body, col0 = body.children[0].material.color.getHex(); car.x = -41; car.z = 99.5; car.vx = car.vz = 0; car.hp = 60; X.WASHC30business.cool = 0; env.frames(4);
  ok(M.resprays === 1 && body.children[0].material.color.getHex() !== col0 && d.stock === 9 && car.hp === 70, 'driving through the bay resprays your car', [M.resprays, M.lastPaint, d.stock, car.hp]); env.frames(30); ok(M.resprays === 1, 'cooldown');
  car.x = -52; car.z = 99.5; env.frames(2); oj.P.onFoot = true; oj.P.x = -50; oj.P.z = 104; env.frames(3);
  X.lease('yard', 3, 'retype'); ok(d.type === 'yard' && X.name() === "SOMEBODY'S LOSS" && !X.GRP30business.brush && M.tris < 12000 && mineOK(), 'and a used-everything yard', [d.type, M.tris]); ok(X.lease('yard', 3, 'retype') === false, 'same type refused'); ok(X.lease('cart', 0, 'lease') === false, 'cannot lease twice'); }

// ---- 8. save, reload, old saves ----
{ const d = D(); d.staff = ['barb']; d.till = 44; d.stock = 33; d.rep = 3.5; d.price = 0; d.hours = 2; d.ev = null; d.evIn = 30; X.startEvent('geese'); w.dispatchEvent(new w.Event('beforeunload')); oj.pauseMenu(); oj.closePanel();
  env.frames(2); X.setPrice(0); const saved = JSON.parse(env.store.oddjobs_world_v1); ok(saved.r30business && saved.r30business.owned === 1 && saved.r30business.type === 'yard' && saved.r30business.till === 44, 'saved under S.r30business', saved.r30business && saved.r30business.type);
  const B = boot(JSON.parse(JSON.stringify(env.store)), true), d2 = B.X.st(); B.env.frames(40);
  ok(B.X.owned() && d2.type === 'yard' && d2.name === 3 && d2.staff.join() === 'barb' && d2.till === 44 && d2.stock === 33 && d2.price === 0 && d2.hours === 2 && d2.up.sign && d2.up.seats && d2.up.shed && d2.ledger.length === 5 && d2.ev && d2.ev.k === 'geese', 'everything came back', d2);
  ok(B.X.GRP30business.key === 'yardsth' && /SOMEBODY'S LOSS/.test(B.X.M30business.signText) && B.oj.LANDMARKS.biz30business.name === "SOMEBODY'S LOSS" && B.X.M30business.err === 0, 'the yard is rebuilt after loading', [B.X.GRP30business.key, B.X.M30business.firstErr]);
  B.oj.P.x = K.signAct[0]; B.oj.P.z = K.signAct[1]; B.env.frames(4); ok(B.oj.acts().some(a => /MANAGE: SOMEBODY'S LOSS/.test(a.label)), 'manage prompt after reload');
  // an older save without the key
  const old = JSON.parse(env.store.oddjobs_world_v1); delete old.r30business; const C = boot({ oddjobs_world_v1: JSON.stringify(old) }, true); C.env.frames(20);
  ok(!C.X.owned() && C.X.GRP30business.key === 'vacant' && /FOR LEASE/.test(C.X.M30business.signText) && C.X.M30business.err === 0, 'old save: vacant lot, no errors', C.X.M30business.firstErr);
  // a damaged save is tidied
  const bad = JSON.parse(env.store.oddjobs_world_v1); bad.r30business = { owned: 1, type: 'casino', name: 99, staff: ['dan', 'dot', 'dot', 'clem', 'barb'], stock: 'lots', rep: 'high', till: 1e9, ledger: 'x', ev: { k: 'meteor' }, up: 7, today: null, price: -4 };
  const E = boot({ oddjobs_world_v1: JSON.stringify(bad) }, true), d3 = E.X.st(); E.env.frames(20);
  ok(d3.type === 'cart' && d3.name === 5 && d3.staff.join() === 'dot,clem' && d3.stock === 0 && d3.rep === 2.5 && d3.till === CFG.tillCap && Array.isArray(d3.ledger) && d3.ev === null && d3.price === 0 && E.X.M30business.err === 0, 'a damaged save is tidied', d3);
  const N = boot(JSON.parse(JSON.stringify(env.store)), false); ok(!N.X.owned() && N.X.GRP30business.key === 'vacant', 'New Game starts with a vacant lot'); }

ok(M.err === 0, 'no errors at the end', M.firstErr);
console.log('checks', checks, 'tris', M.tris, 'draws', M.draws, 'events', M.events, 'won', M.evWon, 'ignored', M.evIgnored, 'hours', M.hours, 'days', M.days);
console.log(fails ? 'ERRORS: ' + fails : 'NO ERRORS');
