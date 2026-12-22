// round 25 "guide": the Town Guide page, waypoint, visiting, plaques, map markers. Run: OJ_HTML=build/guide.html node t29guide.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const HTML = process.env.OJ_HTML || '/home/user/oddjobs/build/guide.html';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const NAMES = ['City Hall', 'All Gas Plumbing', "June's Farm Stand", 'The Gas-N-Go', 'Gutter Lanes', 'The Pier', 'The Data Center', "Mort's Cellar of Gold", 'The Dog Park', 'The H.O.A. Tribunal', 'Lamp Market', 'The Podcast Studio'];
const FB = { gutter: [-289, -99], dogpark: [300, -49], tribunal: [-133, 149], lampmarket: [-5, -27], podcast: [-289, 81] };
function boot(storage, cont) {
  const env = makeEnv(touch ? { touch: true, storage } : { storage }); const oj = loadGame(env, HTML);
  env.frames(5); env.el(cont ? 'tContinue' : 'tNew').onclick(); oj.skipTalk(); env.frames(30); oj.skipTalk(); env.frames(10);
  const G = env.g.window.__oj29guide; return { env, oj, G, M: G.M29guide };
}
const pad = (env, press) => { const B = []; for (let i = 0; i < 17; i++) B.push({ pressed: i === press, value: i === press ? 1 : 0 }); env.pads = [{ connected: true, id: 'test pad', buttons: B, axes: [0, 0, 0, 0] }]; };
const padTap = (env, b) => { pad(env, b); env.frames(2); pad(env, -1); env.frames(2); };
const toastT = env => env.el('toast').textContent;
const panelOpen = env => !env.el('panel').classList.contains('hide');
const calm = (env, oj) => { oj.skipTalk(); if (panelOpen(env)) oj.closePanel(); oj.HR.v = 0; };

// ================= A. this build alone: the five new places are missing =================
{
  const { env, oj, G, M } = boot({}, false); const S = () => oj.S, doc = env.g.window.document;
  ok(M.err === 0, 'A no setup errors ' + M.firstErr);
  ok(G.PLACES29guide.map(p => p.name).join('|') === NAMES.join('|'), 'A twelve names, owner order, exact');
  ok(M.found === 7 && M.fallback === 5, 'A 7 landmarks found, 5 on fallback coordinates (' + M.found + '/' + M.fallback + ')');
  for (const [i, id] of [[4, 'gutter'], [8, 'dogpark'], [9, 'tribunal'], [10, 'lampmarket'], [11, 'podcast']]) ok(G.POS29guide.x[i] === FB[id][0] && G.POS29guide.z[i] === FB[id][1], 'A fallback position for ' + id);
  ok(G.POS29guide.x[0] === -110 && G.POS29guide.z[0] === -20 && G.POS29guide.x[7] === -215 && G.POS29guide.z[7] === 104, 'A existing doors used (townhall, mort)');
  // plaques
  ok(M.plaques === 3 && M.plaqueSkip === 0, 'A three plaques built (' + M.plaques + ', skipped ' + M.plaqueSkip + ') tris ' + M.tris + ' meshes ' + M.meshes);
  for (const p of G.PLACES29guide.filter(p => p.plaque)) { const [x, z] = p.plaqueAt; const L = oj.LANDMARKS[p.lm];
    ok(!G.dbg.blockedAt(x, z, 0.6) && !G.dbg.onRoad(x, z, 5) && !G.dbg.doorBlocked24(x - 0.9, x + 0.9, z - 0.5, z + 0.5), 'A plaque ' + p.id + ' clear of walls, pavement and door at ' + x.toFixed(1) + ',' + z.toFixed(1));
    ok(Math.hypot(x - L.door.x, z - L.door.z) < 6 && G.dbg.mats().every(m => Math.hypot(m.x - x, m.z - z) > 2.3), 'A plaque ' + p.id + ' near the door, off the mat'); }
  { const root = G.HUD29guide.plaqueRoot; ok(root.children.length === 3 && root.children.every(g => Math.abs(g.position.y - G.dbg.gH21(g.position.x, g.position.z)) < 1e-6), 'A plaques sit on gH21'); }
  ok(oj.LANDMARKS.townhall.name === 'Town Hall' && oj.LANDMARKS.flowpros.name === 'Flow Pros Yard' && oj.LANDMARKS.mort.name === "Mort's Garden", 'A nothing renamed');
  // pause menu entry -> guide page
  env.tap('Escape'); ok(panelOpen(env) && !!env.el('mGuide29guide'), 'A pause menu has TOWN GUIDE');
  ok(env.el('mMap').nextSibling === env.el('mGuide29guide') && /TOWN GUIDE \(0\/12\)/.test(env.el('mGuide29guide').textContent), 'A entry sits after MAP, shows 0/12');
  env.el('mGuide29guide').click(); env.frames(2);
  const rows = [...doc.querySelectorAll('#pcard .g29guide')];
  ok(rows.length === 12 && rows.every((r, i) => r.querySelector('b').textContent === (i + 1) + '. ' + NAMES[i]), 'A page lists the twelve in order');
  ok(/Also known as: Town Hall/.test(rows[0].textContent) && /Also known as: Flow Pros Yard/.test(rows[1].textContent) && /Also known as: Mort's Garden/.test(rows[7].textContent) && rows.filter(r => /Also known as/.test(r.textContent)).length === 3, 'A three "also known as" lines');
  ok(rows.every(r => /(Mistake Bay|Pocket Lantern) • \d+ m from here/.test(r.textContent)) && /Pocket Lantern/.test(rows[1].textContent) && /Pocket Lantern/.test(rows[8].textContent) && /Mistake Bay/.test(rows[9].textContent), 'A town and distance on every row');
  ok(rows.every(r => /NOT YET/.test(r.textContent)) && rows.every(r => r.querySelector('button').textContent === 'SET WAYPOINT'), 'A nothing visited yet, a Set waypoint button each');
  ok([...doc.querySelectorAll('#pcard button')].every(b => parseFloat(b.style.minHeight || '0') >= 44 || b.id === 'x'), 'A buttons at least 44 px');
  ok(new Set(G.PLACES29guide.map(p => p.blurb)).size === 12 && G.PLACES29guide.every(p => p.blurb.length > 20 && p.blurb.length < 110), 'A twelve one-line blurbs');
  // back, escape
  env.el('pB').click(); env.frames(1); ok(!!env.el('mRes'), 'A BACK returns to the pause menu');
  env.el('mGuide29guide').click(); env.frames(1); env.tap('Escape'); ok(!panelOpen(env) && oj.mode === 'play', 'A Escape closes the guide');
  // pad: open pause (Menu), walk to the entry, A, move down, B = back
  padTap(env, 9); ok(panelOpen(env), 'A pad Menu opens pause');
  for (let k = 0; k < 12 && !(env.el('mGuide29guide') && env.el('mGuide29guide').classList.contains('pad22f')); k++) padTap(env, 13);
  ok(env.el('mGuide29guide').classList.contains('pad22f'), 'A pad reaches TOWN GUIDE'); padTap(env, 0);
  ok(!!env.el('gW29guide0') && env.el('gW29guide0').classList.contains('pad22f'), 'A pad A opens the guide, cursor on the first Set waypoint');
  padTap(env, 13); padTap(env, 13); ok(env.el('gW29guide2').classList.contains('pad22f'), 'A pad down moves through the places');
  padTap(env, 1); ok(!!env.el('mRes'), 'A pad B goes back'); padTap(env, 1); ok(!panelOpen(env), 'A pad B resumes'); env.pads = []; env.frames(3);
  // waypoint: June's Farm Stand is close but not within 14 m
  oj.tp(-215, 4); env.frames(5);
  env.tap('Escape'); env.el('mGuide29guide').click(); env.el('gW29guide3').click(); env.frames(3);
  ok(!panelOpen(env) && oj.mode === 'play' && S().r29guide.wp === 'gas', 'A Set waypoint closes the page and stores it');
  ok(/^WAYPOINT: THE GAS-N-GO\n\d+ M • FOLLOW THE GOLD ARROW/.test(toastT(env)), 'A waypoint toast: ' + JSON.stringify(toastT(env)));
  const ar = env.el('arrow'), lab = env.el('wp29guide');
  ok(!ar.classList.contains('hide') && G.HUD29guide.mine && /rotate\(/.test(ar.style.transform), 'A HUD arrow shown for the waypoint');
  ok(!lab.classList.contains('hide') && /^THE GAS-N-GO • \d+ M$/.test(lab.textContent), 'A HUD distance line: ' + lab.textContent);
  { const m0 = M.mini; env.frames(3); ok(M.mini > m0, 'A minimap markers drawn'); }
  // big map
  env.tap('KeyM'); ok(!!env.el('mapHold') && !!env.el('mG29guide') && M.bigmap >= 12, 'A big map: 12 markers drawn, TOWN GUIDE button');
  ok(/Town Guide/.test(doc.querySelector('#pcard small').textContent), 'A big map legend mentions the guide');
  env.el('mG29guide').click(); env.frames(1); ok(!!env.el('gW29guide0') && env.el('gW29guide3').textContent === 'CLEAR WAYPOINT' && /Waypoint: The Gas-N-Go/.test(env.el('gWp29guide').textContent), 'A map button opens the guide; active waypoint shown');
  env.el('pB').click(); env.frames(1); ok(!!env.el('mapHold'), 'A BACK from the guide returns to the map'); oj.closePanel(); env.el('pcard').style.width = ''; env.frames(2);
  // gives way to a mission and comes back
  oj.startMission(0); env.frames(5); oj.skipTalk(); env.frames(5);
  ok(!!oj.MS && lab.classList.contains('hide') && !G.HUD29guide.mine && S().r29guide.wp === 'gas', 'A waypoint hidden while a mission runs (kept in the save)');
  ok(ar.style.borderBottomColor !== '#ffd23a' && ar.style.borderBottomColor !== 'rgb(255, 210, 58)', 'A arrow colour handed back to the mission');
  { const v0 = M.visits; const o = oj.P.onFoot ? oj.P : oj.car; const sx = o.x, sz = o.z; o.x = -192; o.z = 16; env.frames(20); ok(M.visits === v0 && !S().r29guide.v.farm, 'A no visit is counted during a mission'); o.x = sx; o.z = sz; env.frames(2); }
  env.tap('Escape'); env.frames(1); if (env.el('mAbort')) env.el('mAbort').click(); env.frames(20); calm(env, oj); env.frames(30); calm(env, oj); env.frames(10);
  ok(!oj.MS, 'A mission over');
  if (!oj.P.onFoot) { oj.car.x = -215; oj.car.z = 4; } else oj.tp(-215, 4); env.frames(10); calm(env, oj); env.frames(5);
  ok(!lab.classList.contains('hide') && G.HUD29guide.mine, 'A waypoint comes back after the mission');
  // gives way to a chase
  oj.setHR(100); env.frames(5); ok(oj.HR.chase && lab.classList.contains('hide') && !G.HUD29guide.mine, 'A waypoint hidden during a chase (chase ' + oj.HR.chase + ')');
  { const v0 = M.visits; const sx = oj.P.x, sz = oj.P.z; oj.P.x = -192; oj.P.z = 16; env.frames(15); ok(M.visits === v0, 'A no visit is counted during a chase'); oj.P.x = sx; oj.P.z = sz; }
  for (let k = 0; k < 4000 && oj.HR.chase; k++) { env.frames(10); calm(env, oj); } ok(!oj.HR.chase, 'A chase over'); calm(env, oj); oj.tp(-215, 4); env.frames(10); calm(env, oj); env.frames(5); ok(!lab.classList.contains('hide'), 'A waypoint back after the chase');
  // visiting: first the farm stand (not the waypoint), then arrive at the waypoint
  const goto = i => { const x = G.POS29guide.x[i], z = G.POS29guide.z[i]; const o = oj.P.onFoot ? oj.P : oj.car; o.x = x + 6; o.z = z + 6; if (!oj.P.onFoot) { oj.car.vx = oj.car.vz = 0; } env.frames(20); calm(env, oj); };
  let c0 = S().coins; goto(2);
  ok(S().r29guide.v.farm === 1 && /^TOWN GUIDE: JUNE'S FARM STAND \(1\/12\)/.test(toastT(env)) && S().coins >= c0 + 10, 'A first visit: toast, coins: ' + JSON.stringify(toastT(env)));
  c0 = S().coins; env.frames(40); ok(S().coins < c0 + 10 && M.visits === 1, 'A a second visit pays nothing');
  ok(S().r29guide.wp === 'gas', 'A waypoint untouched by visiting another place');
  goto(3); ok(S().r29guide.v.gas === 1 && S().r29guide.wp === null && M.wpArrive === 1 && lab.classList.contains('hide'), 'A arriving visits the place and clears the waypoint');
  // re-set a visited one and arrive: "ARRIVED"
  oj.tp(-215, 4); env.frames(3); G.setWaypoint('farm'); env.frames(3); goto(2); ok(/^ARRIVED: JUNE'S FARM STAND/.test(toastT(env)) && S().r29guide.wp === null, 'A arriving at a visited place: ' + JSON.stringify(toastT(env)));
  // clear from the page
  oj.tp(-215, 4); env.frames(3); G.setWaypoint('pier'); env.tap('Escape'); env.el('mGuide29guide').click(); ok(/VISITED/.test(doc.querySelectorAll('#pcard .g29guide')[2].textContent) && !/NOT YET/.test(doc.querySelectorAll('#pcard .g29guide')[2].textContent), 'A visited tick on the page');
  env.el('gW29guide5').click(); env.frames(2); ok(S().r29guide.wp === null && panelOpen(env) && env.el('gW29guide5').textContent === 'SET WAYPOINT', 'A CLEAR WAYPOINT clears and stays on the page'); oj.closePanel(); env.frames(2);
  // one visit by car
  { const car = oj.car; oj.tp(car.x + 2.5, car.z); env.frames(3); oj.enter(); env.frames(10); ok(!oj.P.onFoot, 'A in the car'); goto(0); ok(S().r29guide.v.cityhall === 1, 'A a visit counts from a car'); }
  // the rest; the last one gives the bonus and the ticker line, once
  for (const i of [1, 4, 5, 6, 7, 8, 9, 10]) goto(i);
  ok(G.count() === 11 && !S().r29guide.done, 'A eleven visited, no bonus yet');
  c0 = S().coins; env.el('news').classList.add('hide'); goto(11);
  ok(G.count() === 12 && S().r29guide.done === 1 && S().coins >= c0 + 260 && M.all === 1, 'A all twelve: one-time reward (+' + (S().coins - c0) + ')');
  ok(/Town Guide/.test(env.el('news').querySelector('.ln').textContent), 'A Channel Six ticker line: ' + env.el('news').querySelector('.ln').textContent);
  c0 = S().coins; for (const i of [0, 11]) goto(i); ok(S().coins < c0 + 10 && M.all === 1, 'A nothing is paid twice');
  env.frames(300); ok(M.err === 0, 'A no errors after 300 more frames ' + M.firstErr);
  // save -> a second env from the same storage
  const saved = JSON.parse(env.store.oddjobs_world_v1); ok(saved.r29guide && Object.keys(saved.r29guide.v).length === 12 && saved.r29guide.done === 1, 'A saved under S.r29guide');
  const B = boot(env.store, true);
  ok(B.G.count() === 12 && B.oj.S.r29guide.done === 1, 'A reload keeps the visits'); const c1 = B.oj.S.coins;
  { const o = B.oj.P; o.x = B.G.POS29guide.x[2] + 5; o.z = B.G.POS29guide.z[2] + 5; B.env.frames(30); ok(B.oj.S.coins === c1 && B.M.visits === 0 && B.M.all === 0, 'A reload pays nothing again'); }
  B.env.tap('Escape'); ok(/TOWN GUIDE \(12\/12\)/.test(B.env.el('mGuide29guide').textContent), 'A reload: pause entry shows 12/12'); B.oj.closePanel(); B.env.frames(60); ok(B.M.err === 0, 'A reload no errors');
}
// ================= B. an old save without S.r29guide, a saved waypoint, and five injected landmarks =================
{
  const A = boot({}, false); A.G.setWaypoint('dogpark'); A.env.frames(3);
  const sv = JSON.parse(A.env.store.oddjobs_world_v1); ok(sv.r29guide.wp === 'dogpark', 'B waypoint saved');
  const old = JSON.parse(A.env.store.oddjobs_world_v1); delete old.r29guide;
  const O = boot({ oddjobs_world_v1: JSON.stringify(old) }, true); O.env.frames(30);
  ok(O.M.err === 0 && O.oj.S.r29guide && O.G.count() === 0 && O.oj.S.r29guide.wp === null, 'B old save without the key loads clean');
  const { env, oj, G, M } = boot(A.env.store, true);
  ok(oj.S.r29guide.wp === 'dogpark' && !env.el('wp29guide').classList.contains('hide') && /^THE DOG PARK/.test(env.el('wp29guide').textContent), 'B waypoint survives a reload');
  const d0 = G.HUD29guide.d;
  // the five, as the other files will register them (one with an odd door, one with no door, one broken)
  const LM = oj.LANDMARKS;
  LM.gutter = { id: 'gutter', name: 'Gutter Lanes', side: 'MB', x: -289, z: -99, door: { x: -275, z: -99 }, color: '#f0a' };
  LM.dogpark = { id: 'dogpark', name: 'The Dog Park', side: 'PL', x: 300, z: -49, door: { x: 281, z: -49 }, color: '#0f0' };
  LM.tribunal = { id: 'tribunal', name: 'H.O.A. Tribunal', side: 'MB', x: -133, z: 149, door: [-146, 149], color: '#00f' };
  LM.lampmarket = { id: 'lampmarket', name: 'Lamp Market', side: 'MB', x: -5, z: -27, color: '#ff0' };
  LM.podcast = { id: 'podcast', name: 'The Podcast Studio', side: 'MB', door: { x: NaN, z: 'x' } };
  env.frames(150);
  ok(M.found === 11 && M.fallback === 1, 'B found by id at runtime (' + M.found + ' found, ' + M.fallback + ' fallback)');
  ok(G.POS29guide.x[4] === -275 && G.POS29guide.x[8] === 281 && G.POS29guide.x[9] === -146 && G.POS29guide.x[10] === -5 && G.POS29guide.z[10] === -27 && G.POS29guide.x[11] === -289 && G.POS29guide.z[11] === 81, 'B door used when there, centre without a door, fallback when broken');
  ok(G.HUD29guide.d !== d0 && Math.abs(G.HUD29guide.d - Math.round(G.dist(8))) <= 1, 'B live waypoint follows the real door (' + d0 + ' -> ' + G.HUD29guide.d + ' m)');
  env.tap('Escape'); env.el('mGuide29guide').click(); env.frames(1);
  const rows = [...env.g.window.document.querySelectorAll('#pcard .g29guide')];
  ok(rows.length === 12 && rows.filter(r => /Also known as/.test(r.textContent)).length === 3, 'B page still twelve rows, no extra aka for "H.O.A. Tribunal"/"The ..." names');
  oj.closePanel(); env.tap('KeyM'); ok(M.bigmap >= 12 && !!env.el('mG29guide'), 'B big map draws with the injected five'); oj.closePanel(); env.el('pcard').style.width = '';
  oj.P.x = 281 + 5; oj.P.z = -49 + 5; env.frames(20);
  ok(oj.S.r29guide.v.dogpark === 1 && oj.S.r29guide.wp === null && /^TOWN GUIDE: THE DOG PARK \(1\/12\)/.test(env.el('toast').textContent), 'B arriving at the injected door visits it and clears the waypoint');
  delete LM.gutter; delete LM.dogpark; env.frames(150); ok(M.err === 0 && G.POS29guide.x[4] === -289 && G.POS29guide.x[8] === 300, 'B a landmark that goes away falls back, no throw');
  env.frames(120); ok(M.err === 0, 'B no errors ' + M.firstErr);
}
console.log(fails ? 'FAILED ' + fails : 'NO ERRORS');
