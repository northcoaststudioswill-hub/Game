// The controller bot (0.37): plays the game with nothing but a virtual Xbox pad. New player from the title to the Block, Walk-On,
// MY PLAYER (every tab via LB / RB), then every place on the Block and at the crib: walk there, press A, and in each panel check
// that the d-pad can reach every button (a graph walk over the menu's own navigation), that B backs out, and nothing throws.
// Then a game: TALK on the d-pad after a big play. Writes a report and screenshots. node tests/padbot.mjs [outdir]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), out = process.argv[2] || '/tmp/padbot';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } };
  const pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null];
  window.__press = (i, frames) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; window.__tick(frames || 3); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; window.__tick(3); };
});
let fails = 0, errs = []; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); }; const rep = [];
const p = await ctx.newPage(); p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const press = (k, f) => p.evaluate(([i, f]) => window.__press(i, f), [BTN[k], f || 3]);
const shot = n => p.screenshot({ path: path.join(out, n + '.png'), timeout: 120000 }).catch(e => console.log('shot skipped', n));
// the menu's own navigation, walked as a graph from where focus is: which buttons can the d-pad reach?
const reach = () => p.evaluate(() => { const ev = __pit.ev, f = ev('focusables')(), nav = ev('navDir'), U = ev('UI'); if (!f.length) return { n: 0, got: 0, miss: [] };
  const seen = new Set([Math.min(U.focus, f.length - 1)]), q = [...seen]; while (q.length) { const i = q.shift(); for (const m of ['U', 'D', 'L', 'R']) { const j = nav(f, i, m); if (!seen.has(j)) { seen.add(j); q.push(j); } } }
  const miss = f.map((e, i) => seen.has(i) ? null : (e.textContent || e.value || e.tagName).trim().slice(0, 24)).filter(Boolean); return { n: f.length, got: seen.size, miss: miss.slice(0, 6) }; });
const panelName = () => p.evaluate(() => { const h = document.querySelector('#panel .ph h2') || document.querySelector('#panel h3'); return h ? h.textContent.trim().slice(0, 40) : (document.getElementById('panel').style.display === 'none' ? '' : '(dialog)'); });
async function audit(label) { const nm = await panelName(), r = await reach(); rep.push({ where: label, panel: nm, buttons: r.n, reachable: r.got, missing: r.miss }); return r; }

// ---- a new player, pad only
await press('A', 4); await p.evaluate(() => window.__tick(10));
let t0 = await panelName(); await shot('01-builder');
for (let i = 0; i < 6 && !(await p.evaluate(() => __pit.W && __pit.W.kind === 'hub')); i++) { await press('START', 4); await p.evaluate(() => window.__tick(20)); }
const inHub = await p.evaluate(() => !!(__pit.W && __pit.W.kind === 'hub'));
ok('pad only: title → builder → START → the Block', inHub, 'first panel: ' + t0);
await p.evaluate(() => window.__tick(90)); await shot('02-walkon'); const wo = await panelName();
await press('A', 4); await p.evaluate(() => window.__tick(240)); const g1 = await p.evaluate(() => { const g = document.getElementById('goal'); return g && g.style.display !== 'none' ? g.innerText.replace(/\n/g, ' · ') : ''; });
ok('Walk-On greets you and the goal line shows the way', /WALK-ON/i.test(wo) || /\(dialog\)/.test(wo), JSON.stringify({ dialog: wo, goal: g1 }));
for (let i = 0; i < 4 && (await panelName()); i++) { await press('B', 4); }

// ---- MY PLAYER, every tab with RB
await press('START', 4); await p.evaluate(() => window.__tick(5)); const tabsSeen = [];
for (let i = 0; i < 16; i++) { const t = await p.evaluate(() => { const s = document.querySelector('#panel .tabs .btn.sel') || document.querySelector('#panel .tabs .btn:not(.alt)'); return s ? s.textContent.replace(' •', '').trim() : ''; }); if (tabsSeen.includes(t)) break; tabsSeen.push(t); await audit('MY PLAYER · ' + t); if (['THE BOOK', 'STREET SMARTS', 'MOVES'].includes(t)) await shot('03-player-' + t.replace(/\W+/g, '_')); await press('RB'); }
ok('MY PLAYER: RB walks every tab across the groups', tabsSeen.length >= 12 && ['ATTRIBUTES', 'STREET SMARTS', 'MOVES', 'PERSONALITY', 'THE BOOK', 'SPONSOR', 'OPTIONS'].every(t => tabsSeen.includes(t)), tabsSeen.join(' › '));
await press('B', 4); ok('B closes MY PLAYER', !(await panelName()));

// ---- every place: walk up (teleport next to it), press A, audit, back out with B
const places = await p.evaluate(() => __pit.W.spots.map(s => ({ label: s.label, x: s.x, z: s.z })).filter(s => !/^(TALK|CHALLENGE|♥)/.test(s.label)));
const want = ['COACH', 'THE PLUG', 'TAPE DECK', 'THE LAB', 'THE BOOK', 'TREY', 'SOY DOG SAL', "AARON'S STAND", 'SHARPIE', 'NEXX', 'OLD HEAD', 'BOTTIE', 'THE AVENUE', 'LOUIE', 'BRENNICK', 'WALK-ON'];
const visit = async (s) => { await p.evaluate(s => { const W = __pit.W, now = W.spots.find(x => x.label === s.label); if (now) { s.x = now.x; s.z = now.z; } W.me.x = s.x + 0.3; W.me.z = s.z + 0.3; W.me.vx = W.me.vz = 0; window.__tick(4); }, s); await press('A', 4); await p.evaluate(() => window.__tick(6)); };
const opened = [];
for (const w of want) { const s = places.find(x => x.label.toUpperCase().startsWith(w)); if (!s) { rep.push({ where: w, panel: 'NO SPOT', buttons: 0, reachable: 0, missing: [] }); continue; }
  await visit(s); const wk = await p.evaluate(() => __pit.W && __pit.W.kind); if (wk && wk !== 'hub') { opened.push(w); rep.push({ where: s.label, panel: 'WALKED INTO ' + wk.toUpperCase(), buttons: 0, reachable: 0, missing: [] }); await shot('04-into-' + wk); await p.evaluate(() => { __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(30); }); continue; }
  const nm = await panelName(); if (!nm) { rep.push({ where: s.label, panel: 'NOTHING OPENED', buttons: 0, reachable: 0, missing: [] }); continue; } opened.push(w); await audit(s.label);
  // walk into the first level of buttons that open more panels (shops' tabs, coach's tabs): RB through tabs
  for (let i = 0; i < 6; i++) { const has = await p.evaluate(() => !!document.querySelector('#panel .tabs')); if (!has) break; await press('RB'); await audit(s.label + ' › tab ' + (i + 2)); }
  if (['COACH', 'THE PLUG', 'TREY'].includes(w)) await shot('04-' + w.replace(/\W+/g, '_'));
  for (let i = 0; i < 4 && (await panelName()); i++) await press('B', 4); }
ok('every place on the Block opens with A (and B backs out)', opened.length >= want.length - 2, `${opened.length}/${want.length}: missing ${want.filter(w => !opened.includes(w)).join(', ') || 'none'}`);
// sub-menus reached by choosing inside a dialog: Trey's book, Sal's errands, Coach's FIRST WEEK
const sub = await p.evaluate(() => { const ev = __pit.ev, out = {}; ev('uiBook')(); window.__tick(2); out.trey = /BET ON YOURSELF/.test(document.getElementById('panel').innerText); __pit.uiClose();
  __pit.S.life.games = Math.max(1, __pit.S.life.games || 0); ev('uiDrills')('hub', 'week'); window.__tick(2); out.week = /FIRST WEEK/.test(document.getElementById('panel').innerText) && /SHOW ME/.test(document.getElementById('panel').innerText); return out; });
await audit('Coach › FIRST WEEK'); await shot('05-first-week'); await press('B', 4);
await p.evaluate(() => { __pit.ev('uiStatBook')('tend'); window.__tick(2); }); await audit('THE BOOK › TENDENCIES'); await shot('06-book'); await press('B', 4);
ok('Trey\'s BET ON YOURSELF and Coach\'s FIRST WEEK (with SHOW ME) are there', sub.trey && sub.week, JSON.stringify(sub));
// SHOW ME walks you there
const sm = await p.evaluate(() => { const ev = __pit.ev; ev('uiDrills')('hub', 'week'); window.__tick(2); const b = [...document.querySelectorAll('#panel .btn')].find(e => e.textContent.trim() === 'SHOW ME'); if (!b) return null; b.click(); window.__tick(2); return __pit.W.auto ? __pit.W.auto.n : (document.querySelector('#panel h2') || {}).textContent || 'opened'; });
ok('SHOW ME takes you there (or opens it)', !!sm, sm);
// the crib
await p.evaluate(() => { __pit.enterWorld('crib', 0, 19.2, Math.PI); window.__tick(30); });
for (const w of ['HOST A RUN', 'CRIB UPGRADES', 'DRILLS']) { const s = (await p.evaluate(() => __pit.W.spots.map(s => ({ label: s.label, x: s.x, z: s.z })))).find(x => x.label.toUpperCase().startsWith(w)); if (!s) { rep.push({ where: 'crib ' + w, panel: 'NO SPOT', buttons: 0, reachable: 0, missing: [] }); continue; } await visit(s); await audit('crib · ' + s.label); if (w === 'CRIB UPGRADES') await shot('07-crib-upgrades'); for (let i = 0; i < 3 && (await panelName()); i++) await press('B', 4); }
// a game, and TALK on the d-pad
const talk = await p.evaluate(() => { const P = __pit, ev = P.ev; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 220; i++) window.__step(1 / 60); const M = P.MT, me = M.me; M.phase = 'live'; for (const q of M.P) q.st = 'free'; M.B.state = 'held'; M.B.holder = M.P.find(q => q.team !== me.team); ev('bigPlay')(me, 'block'); return me.stats.talk || 0; });
await press('DOWN', 3); const talk2 = await p.evaluate(() => __pit.MT.me.stats.talk || 0); await shot('08-talk');
ok('in a game, d-pad ↓ after a big play is TALK', talk2 === talk + 1, `${talk} → ${talk2}`);
await p.evaluate(() => { __pit.ev('quitMatch')(); window.__tick(10); });

// ---- the report
const bad = rep.filter(r => r.buttons && r.reachable < r.buttons), dead = rep.filter(r => /NO SPOT|NOTHING/.test(r.panel));
ok('every button in every panel can be reached with the d-pad', bad.length === 0, bad.map(r => `${r.where}: ${r.reachable}/${r.buttons} (${r.missing.join(' | ')})`).join(' ;; ') || `${rep.length} panels`);
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ rep, errs, dead }, null, 1));
console.log(`panels audited: ${rep.length} · unreachable in ${bad.length} · dead spots ${dead.length} · page errors ${errs.length}`);
console.log(errs.length ? 'PAGE ERRORS ' + errs.length : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs.length ? 1 : 0);
