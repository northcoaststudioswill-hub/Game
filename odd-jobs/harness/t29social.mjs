// t29social.mjs: the relationship layer (src/r29_social.js). Run: OJ_HTML=/home/user/oddjobs/build/social.html node t29social.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/social.html';
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('FAIL: ' + msg); } };
const eq = (a, b, msg) => ok(a === b, msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')');

function boot(storage, cont) {
  const env = makeEnv(touch ? { touch: true, storage } : { storage });
  const oj = loadGame(env, HTML);
  const w = env.g.window, so = w.__oj29social;
  env.frames(5); (cont ? env.el('tContinue') : env.el('tNew')).onclick(); oj.skipTalk(); env.frames(30); oj.skipTalk();
  return { env, oj, w, so };
}
function tools(ctx) {
  const { env, oj, w, so } = ctx;
  const ev = (id, type) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [{ identifier: 7, clientX: 0, clientY: 0 }]; env.el(id).dispatchEvent(e); };
  const tapBtn = id => { ev(id, 'touchstart'); env.frames(2); ev(id, 'touchend'); env.frames(1); };
  const act = () => { if (touch) tapBtn('bAct'); else env.tap('KeyE'); };
  const menu = () => { if (touch) tapBtn('bMenu'); else env.tap('Escape'); };
  const kick = () => { if (touch) { ev('bGas', 'touchstart'); env.frames(3); ev('bGas', 'touchend'); env.frames(1); } else { env.key('KeyF', true); env.frames(3); env.key('KeyF', false); env.frames(1); } };
  const prompt = () => env.el('prompt').classList.contains('hide') ? '' : env.el('prompt').textContent;
  const talkTxt = () => env.el('talk').querySelector('.txt').textContent;
  const panelOpen = () => !env.el('panel').classList.contains('hide');
  const N = id => oj.NPCS[id];
  // stand on foot `d` metres from an NPC, facing them, on a free spot
  const standBy = (id, d = 2.6) => {
    const n = N(id); if (!oj.P.onFoot) throw new Error('standBy needs to be on foot');
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, x = n.x + Math.cos(a) * d, z = n.z + Math.sin(a) * d; if (!oj.COLL.some(c => x > c.x0 - 0.7 && x < c.x1 + 0.7 && z > c.z0 - 0.7 && z < c.z1 + 0.7)) { oj.P.x = x; oj.P.z = z; oj.P.yaw = Math.atan2(n.x - x, n.z - z); return true; } }
    oj.P.x = n.x + d; oj.P.z = n.z; return false;
  };
  const parkFar = () => { oj.car.x = oj.P.x + 60; oj.car.z = oj.P.z + 0.5; oj.car.vx = oj.car.vz = 0; };
  const settle = n => { env.frames(n || 40); };
  const pad = () => { const p = { connected: true, id: 'Xbox Test Pad', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; env.pads = [p]; return p; };
  const press = (p, i, n = 3) => { p.buttons[i].pressed = true; p.buttons[i].value = 1; env.frames(n); p.buttons[i].pressed = false; p.buttons[i].value = 0; env.frames(2); };
  const getOut = () => { if (oj.P.onFoot) return; oj.car.vx = oj.car.vz = 0; oj.car.x = -160; oj.car.z = 45; env.frames(3); for (let k = 0; k < 3 && !oj.P.onFoot; k++) { act(); env.frames(70); } };
  return { getOut, ev, tapBtn, act, menu, kick, prompt, talkTxt, panelOpen, N, standBy, parkFar, settle, pad, press };
}

// =====================================================================================================
const A = boot({}, false);
{
  const { env, oj, w, so } = A, T = tools(A), M = so.M29social, D = so.DATA29social;
  ok(!!so, 'window.__oj29social exists'); eq(M.err, 0, 'no load errors: ' + M.firstErr);
  eq(so.IDS29social.length, 21, '21 eligible cast');
  for (const bad of ['bibi', 'bobby', 'byron', 'dan', 'gary', 'hal', 'nigel', 'cache', 'diane']) ok(!so.IDS29social.includes(bad), bad + ' is left out');
  // every character has 3+ lines per relevant tier, and scenes of 2-3 lines; nobody outside the cast speaks
  for (const id of so.IDS29social) { const d = D[id]; ok(d && d.f.length >= 3 && d.r.length >= 3 && d.bf.length >= 1 && d.nm.length >= 1, id + ' has tier lines');
    ok(d.mf.length >= 2 && d.mf.length <= 3 && d.mr.length >= 2 && d.mr.length <= 3, id + ' scenes are 2-3 lines');
    for (const l of d.mf.concat(d.mr)) ok(!!oj.NPCS[l[0]] && !['bibi', 'bobby', 'byron', 'dan', 'gary'].includes(l[0]), id + ' scene speaker ' + l[0] + ' is allowed');
    ok(typeof d.hint === 'string' && typeof d.cmp === 'string' && d.gl && d.go && d.gh && d.like instanceof w.RegExp && d.hate instanceof w.RegExp, id + ' has hint, complaint and gift lines'); }
  const all = JSON.stringify(D); ok(!/bibi|hasbara|screwdriver|byron|kyron|cousin dan/i.test(all), 'no parody character or Cousin Dan in any line');
  ok(M.lines >= 300, 'line count ' + M.lines);
  ok(!!env.el('rel29social'), 'chip element exists');

  // ---- the shared functions ----
  eq(so.relGet('vern'), 0, 'fresh standing is 0'); eq(so.tier('vern').k, 'stranger', 'fresh tier');
  eq(so.relBump('bibi', 20, 'x'), 0, 'parody ids are ignored'); eq(so.relBump('dan', 20, 'x'), 0, 'Cousin Dan ignored'); eq(so.relBump('nobody', 20, 'x'), 0, 'unknown ignored');
  ok(!so.st().rel.bibi && !so.st().rel.dan, 'no record made for them');
  eq(so.relBump('zeke', 9, 'x'), 0, 'the chapter star (you) has no standing with yourself');
  eq(so.relBump('pappy', 500, 'test'), 100, 'clamped high'); eq(so.relBump('pappy', -900, 'test'), -100, 'clamped low'); eq(so.relBump('pappy', NaN, 'x'), -100, 'NaN ignored');
  so.st().rel.pappy = { s: 0 }; so.st().seen = {}; so.st().q = []; so.CHIP29social.acc = {}; so.CHIP29social.tier = {};
  eq(so.tier('x') && so.TIERS29social.length, 6, 'six tiers');
  const names = so.TIERS29social.map(t => t.k).join(','); eq(names, 'nemesis,rival,stranger,neighbor,friend,best', 'tier order');

  // ---- daily chat ----
  T.standBy('june'); T.parkFar(); env.frames(4);
  ok(/^\[(E|ACT)\] CHAT: JUNE/.test(T.prompt()), 'chat prompt on June: ' + T.prompt());
  T.act(); eq(oj.mode, 'talk', 'chat opens a talk'); const idle = T.talkTxt(); ok(idle.length > 0, 'June says something');
  oj.skipTalk(); env.frames(40);
  eq(so.relGet('june'), 3, 'first chat of the day is +3'); ok(so.st().rel.june.m === 1, 'June is met');
  ok(/JUNE/.test(so.CHIP29social.last) && /\u25B2/.test(so.CHIP29social.last), 'chip shows name and up mark: ' + so.CHIP29social.last);
  eq(env.el('rel29social').style.opacity, '1', 'chip visible'); env.frames(200); eq(env.el('rel29social').style.opacity, '0', 'chip fades');
  T.standBy('june'); env.frames(4); T.act(); oj.skipTalk(); env.frames(10); eq(so.relGet('june'), 3, 'second chat same day: no change');
  so.addHours(24); T.standBy('june'); env.frames(4); T.act(); oj.skipTalk(); env.frames(10); eq(so.relGet('june'), 6, 'next day: +3');
  // rate limit: many bumps, few chips
  const t0 = M.toasts; for (let i = 0; i < 10; i++) so.relBump('kael', 1, 'spam'); env.frames(120); ok(M.toasts - t0 <= 2, 'chips are rate-limited (' + (M.toasts - t0) + ' for 10 bumps)');
  so.st().rel.kael.s = 0;

  // an interaction that already exists on somebody counts as the hello and keeps priority (story giver Beef)
  T.standBy('beef'); env.frames(4); ok(/TALK: /.test(T.prompt()), 'story prompt wins on the story giver: ' + T.prompt());
  ok(!oj.acts().some(a => a.chat29social === 'beef'), 'no chat entry competes with the story giver');
  ok(!oj.acts().some(a => a.chat29social === 'brick'), 'none on the shop giver'); ok(!oj.acts().some(a => a.chat29social === 'volt'), 'none on the race giver');

  // ---- friend: one-time scene, greeting lines, hint, wave, snack ----
  oj.P.x = -150; oj.P.z = 40; env.frames(5);
  so.relBump('june', 34, 'test'); eq(so.tier('june').k, 'friend', 'June is a friend at 40'); eq(so.tier('june').name, 'GOOD PEOPLE', 'tier name');
  eq(so.st().q.length, 1, 'friend scene queued'); env.frames(60); eq(oj.mode, 'play', 'scene waits until you are next to them');
  // ...and never interrupts a mission
  oj.startMission(0); env.frames(70); const n0 = T.N('june'); oj.car.x = n0.x + 6; oj.car.z = n0.z + 6; oj.car.vx = oj.car.vz = 0; env.frames(80);
  ok(!!oj.MS && oj.mode === 'play' && so.st().q.length === 1, 'no scene during a mission');
  env.el('panel'); T.menu(); env.frames(2); ok(!!env.el('mAbort'), 'abandon button there'); env.el('mAbort').onclick(); env.frames(2); env.el('pQuit').onclick(); env.frames(5);
  eq(so.relGet('beef'), -5, 'walking off Beef\'s job is -5');
  // the job is over and the car stands next to June: now the scene plays
  env.frames(45); eq(oj.mode, 'talk', 'friend scene plays once the mission is over and you are next to June'); eq(T.talkTxt(), D.june.mf[0][1], 'it is her scene');
  oj.skipTalk(); env.frames(5); eq(M.moments, 1, 'one moment'); eq(so.st().q.length, 0, 'queue empty');
  T.getOut(); ok(oj.P.onFoot, 'on foot again');
  so.relBump('june', -30, 'test'); so.relBump('june', 30, 'test'); eq(so.st().q.length, 0, 'the friend scene is one-time');
  so.addHours(24); oj.damage(40); const hp0 = oj.car.hp; ok(hp0 < 100, 'car damaged');
  T.standBy('june'); env.frames(4); T.act(); ok(D.june.f.includes(T.talkTxt()) || D.june.bf.includes(T.talkTxt()), 'friend greeting: ' + T.talkTxt());
  T.act(); env.frames(2); eq(T.talkTxt(), D.june.hint, 'then her tip'); T.act(); env.frames(2); ok(/muffin/i.test(T.talkTxt()), 'then the snack');
  oj.skipTalk(); env.frames(5); eq(Math.round(oj.car.hp), Math.round(Math.min(100, hp0 + 15)), 'snack repairs the car a little'); eq(M.snacks, 1, 'snack counted');
  // wave + call-out when you come back
  so.clearCooldowns(); oj.P.x = n0.x + 60; env.frames(40); const g0 = M.greets; oj.P.x = T.N('june').x + 6; oj.P.z = T.N('june').z + 3; env.frames(45);
  eq(M.greets, g0 + 1, 'a friend greets you'); ok(T.N('june').rig.wave29social > 0, 'and waves');

  // ---- shops: a friend gives some back, a rival charges more ----
  so.relBump('brick', 50, 'test'); oj.S.coins = 500; oj.S.debt = 0; oj.brickShop(); ok(T.panelOpen(), 'shop open');
  ok(/likes you/.test(env.el('sN29social').textContent), 'shop note: ' + env.el('sN29social').textContent);
  let b = env.el('pcard').querySelector('[data-ob="1"]'); ok(!!b, 'outfit button'); b.onclick(); env.frames(2);
  eq(oj.S.coins, 500 - 75 + 8, 'friend: 10% of the $75 paid comes back'); eq(M.rebates, 1, 'rebate counted'); eq(so.relGet('brick'), 51, 'good customer +1');
  ok(/gave you \$8 back/.test(env.el('sN29social').textContent), 'note says so');
  so.relBump('brick', -90, 'test'); eq(so.tier('brick').k, 'rival', 'Brick is a rival'); oj.S.debt = 0; oj.S.coins = 500; oj.brickShop();
  b = env.el('pcard').querySelector('[data-ob="2"]'); b.onclick(); env.frames(2); eq(oj.S.coins, 500 - 150 - 15, 'rival: 10% more'); eq(M.surcharges, 1, 'surcharge counted');
  oj.closePanel(); env.frames(2);
  so.relBump('vern', 40, 'test'); oj.S.coins = 1000; oj.carShop('garage'); b = env.el('pcard').querySelector('[data-buy="tow"]'); ok(!!b, 'tow truck for sale'); b.onclick(); env.frames(2);
  eq(oj.S.coins, 1000 - 350 + 35, "Vern's friend rate on his tow truck"); ok(oj.S.cars.includes('tow'), 'bought'); oj.closePanel();
  oj.carShop('booth'); ok(/waved the tow fee/.test(env.el('pcard').textContent), 'booth: Vern waved the fee'); oj.closePanel();

  // ---- Todd: small things slide for a friend, the meter fills faster for a rival ----
  so.relBump('todd', 40, 'test'); oj.HR.v = 0; oj.chaosRaw(5); eq(oj.HR.v, 0, 'friend Todd lets $5 of heat slide'); eq(M.slides, 1, 'slide counted');
  oj.chaosRaw(20); eq(oj.HR.v, 20, 'bigger things still count');
  for (let i = 0; i < 12; i++) oj.chaosRaw(5); ok(oj.HR.v > 20, 'the daily slide budget runs out');
  so.relBump('todd', -70, 'test'); eq(so.tier('todd').k, 'rival', 'Todd rival'); oj.HR.v = 0; oj.chaosRaw(10); eq(Math.round(oj.HR.v * 10), 110, 'rival Todd: +10% heat');
  // busted
  const tb = so.relGet('todd'); oj.HR.v = 0; oj.chaosRaw(120); env.frames(3); ok(oj.HR.chase, 'chase on'); oj.HR.hits = 3; env.frames(3); ok(!oj.HR.chase, 'busted');
  eq(so.relGet('todd'), tb - 3, 'getting busted is -3 with Todd'); for (let k = 0; k < 4; k++) { env.frames(40); oj.skipTalk(); } eq(oj.mode, 'play', 'back in play after the bust');

  // ---- bonk, car hit, honk, smash ----
  so.st().q = [];
  T.standBy('kael', 1.6); T.parkFar(); env.frames(3); T.kick(); eq(so.relGet('kael'), -6, 'kicking Kael is -6'); eq(M.bonks, 1, 'bonk counted');
  T.kick(); eq(so.relGet('kael'), -6, 'cooldown: one bonk per kick window'); oj.skipTalk();
  // into the car, then into Glenn
  oj.car.x = oj.P.x + 3; oj.car.z = oj.P.z; env.frames(2); oj.enter(); env.frames(60); ok(!oj.P.onFoot, 'in the car');
  const gl = T.N('glenn'); oj.car.x = gl.x + 2.2; oj.car.z = gl.z; oj.car.vx = -8; oj.car.vz = 0; env.frames(1);
  eq(so.relGet('glenn'), -10, 'hitting Glenn with the car is -10'); eq(M.hits, 1, 'hit counted');
  for (let i = 0; i < 2; i++) { so.clearCooldowns(); oj.car.x = gl.x + 2.2; oj.car.z = gl.z; oj.car.vx = -8; env.frames(1); }
  eq(so.relGet('glenn'), -30, 'three hits'); eq(so.tier('glenn').k, 'rival', 'Glenn is now a rival'); eq(so.tier('glenn').name, 'TWO STARS', 'rival tier name');
  // honk near Mort
  const mo = T.N('mort'); oj.car.vx = oj.car.vz = 0; oj.car.x = mo.x + 9; oj.car.z = mo.z + 4; env.frames(3); env.tap('KeyH'); env.frames(2); eq(so.relGet('mort'), -1, 'honking at Mort is -1');
  // smash a prop by somebody's place
  { const p = oj.PROPS.find(q => !q.broken && q.type !== 'boulder'); const tr = T.N('trish'); tr.home8 = [p.x + 3, p.z]; so.clearCooldowns(); const s0 = so.relGet('trish');
    oj.car.x = p.x - 1; oj.car.z = p.z; oj.car.vx = 9; oj.car.vz = 0; env.frames(3); ok(p.broken, 'prop smashed'); eq(so.relGet('trish'), s0 - 2, 'smashing by Trish\'s place is -2'); ok(M.smashes >= 1, 'smash counted'); }
  oj.HR.v = 0; env.frames(5); if (oj.HR.chase) { oj.HR.hits = 3; env.frames(3); }
  // the rival scene for Glenn plays when you pull up next to him, slowly
  oj.car.vx = oj.car.vz = 0; oj.car.x = gl.x + 7; oj.car.z = gl.z + 5; so.clearCooldowns(); so.st().q = so.st().q.filter(e => e[0] === 'glenn'); eq(so.st().q.length, 1, 'Glenn rival scene queued');
  env.frames(50); eq(oj.mode, 'talk', 'rival scene'); eq(T.talkTxt(), D.glenn.mr[0][1], "Glenn's line"); oj.skipTalk(); env.frames(5);
  // heckle
  so.clearCooldowns(); const h0 = M.heckles; oj.car.x = gl.x + 30; env.frames(40); oj.car.x = gl.x + 7; env.frames(45); eq(M.heckles, h0 + 1, 'a rival heckles');

  // ---- jobs ----
  const bf0 = so.relGet('beef'); oj.startMission(0); env.frames(5); oj.win(); oj.skipTalk(); env.frames(5); eq(so.relGet('beef'), bf0 + 8, 'finishing Beef\'s job is +8');
  const vn0 = so.relGet('vern'); oj.startMission(1); env.frames(5); oj.MS.timer = 0.01; env.frames(3); ok(T.panelOpen(), 'fail panel'); eq(so.relGet('vern'), vn0 - 2, 'botching Vern\'s job is -2');
  env.el('pRetry').onclick(); env.frames(5); oj.MS.timer = 0.01; env.frames(3); eq(so.relGet('vern'), vn0 - 2, 'retries the same day cost nothing more'); env.el('pQuit').onclick(); env.frames(3);
  const vo0 = so.relGet('volt'); oj.startRace(0); env.frames(5); oj.win(); oj.skipTalk(); env.frames(5); eq(so.relGet('volt'), vo0 + 6, 'winning Volt\'s race: he respects it (+6)');
  if (oj.P.onFoot) { oj.enter(); env.frames(60); }
  const gg0 = so.relGet('glenn'); oj.startGig('goose'); oj.skipTalk(); env.frames(3); oj.endGig(true); oj.skipTalk(); env.frames(3); eq(so.relGet('glenn'), gg0 + 5, "doing Glenn's odd job is +5");

  // ---- the sprint ----
  so.relBump('volt', -60, 'test'); eq(so.tier('volt').k, 'rival', 'Volt rival'); so.st().q = []; so.clearCooldowns();
  const vt = T.N('volt'); oj.car.vx = oj.car.vz = 0;
  // never during a mission
  oj.startMission(0); env.frames(70); oj.car.x = vt.x + 14; oj.car.z = vt.z + 2; oj.car.vx = oj.car.vz = 0; so.SPR29social.cool = 0; env.frames(80); eq(so.SPR29social.id, null, 'no sprint offer during a mission');
  T.menu(); env.frames(2); env.el('mAbort').onclick(); env.frames(2); env.el('pQuit').onclick(); env.frames(3);
  if (oj.P.onFoot) { oj.enter(); env.frames(60); }
  oj.car.x = vt.x + 14; oj.car.z = vt.z + 2; oj.car.vx = oj.car.vz = 0; so.SPR29social.cool = 0; env.frames(80);
  eq(so.SPR29social.id, 'volt', 'Volt offers a sprint'); ok(M.sprintOffers >= 1, 'offer counted');
  env.frames(3); ok(/TAKE THE SPRINT: VOLT/.test(T.prompt()), 'sprint prompt: ' + T.prompt());
  // ...but a story talk in reach keeps the button
  { const bx = oj.car.x, bz = oj.car.z, be = T.N('beef'); oj.car.x = be.x + 3; oj.car.z = be.z + 3; env.frames(3); ok(/TALK: /.test(T.prompt()), 'story talk keeps priority over the sprint: ' + T.prompt()); oj.car.x = bx; oj.car.z = bz; env.frames(3); }
  T.act(); env.frames(3); ok(oj.MS && oj.MS.m.id === 'sprint29social', 'sprint is a mission'); ok(!!oj.MS.d.c && !!oj.MS.d.mk, 'rival car and marker');
  const mk = oj.MS.d.mk, c0 = oj.MS.d.c; const dd = Math.hypot(mk[0] - oj.car.x, mk[1] - oj.car.z); ok(dd >= 85 && dd <= 205, 'marker is nearby (' + dd.toFixed(0) + ' m)');
  env.frames(120); ok(Math.hypot(c0.vx, c0.vz) > 3, 'the rival drives');
  const coins0 = oj.S.coins, v0 = so.relGet('volt'); oj.car.x = mk[0]; oj.car.z = mk[1]; oj.car.vx = oj.car.vz = 0; env.frames(3);
  ok(!oj.MS, 'sprint over'); eq(oj.mode, 'talk', 'outro'); eq(T.talkTxt(), D.volt.sp.win, 'Volt respects it'); oj.skipTalk(); env.frames(3);
  eq(so.relGet('volt'), v0 + 10, 'beating a rival in a sprint is +10'); ok(oj.S.coins >= coins0 + 15, 'small prize'); eq(M.sprintWins, 1, 'win counted');
  // lose one
  oj.car.x = vt.x + 14; oj.car.z = vt.z + 2; oj.car.vx = oj.car.vz = 0; env.frames(3); ok(so.offerSprint('volt'), 'offer again'); ok(so.acceptSprint(), 'accept'); env.frames(3);
  { const m2 = oj.MS.d.mk, c2 = oj.MS.d.c; c2.x = m2[0] + 2; c2.z = m2[1]; env.frames(3); ok(T.panelOpen() && /got there first/.test(env.el('pcard').textContent), 'lost the sprint'); eq(M.sprintLosses, 1, 'loss counted'); env.el('pQuit').onclick(); env.frames(3); }
  eq(so.relGet('volt'), v0 + 10, 'losing a sprint costs nothing');

  // ---- complaints ----
  const cm0 = M.complaints; ok(so.complaint(), 'a rival files a complaint'); eq(M.complaints, cm0 + 1, 'counted'); ok(/complaint/.test(so.CHIP29social.last), 'chip');
  if (w.__oj29civic) { const f0 = M.fines; ok(so.complaint('glenn'), 'with the real civic fine'); eq(M.fines, f0 + 1, 'fine29civic called'); }
  else { let fined = null; w.fine29civic = (a, r) => { fined = [a, r]; }; ok(so.complaint('glenn'), 'with the civic fine'); ok(fined && fined[0] === 4 && /GLENN/.test(fined[1]), 'fine29civic(amount, reason) called: ' + JSON.stringify(fined)); delete w.fine29civic; }

  // ---- gifts (a stub bag when this file is built alone; the real Lamp Market bag in a merged build) ----
  const mkt = w.__oj29market, real = !!(mkt && mkt.giftCount29market && mkt.ITEMS29market);
  const bag = [{ name: 'Zucchini Seed Lantern', value: 30 }, { name: 'Neon Strobe', value: 40 }, { name: 'Plain Brown Box', value: 40 }, { name: 'Desk Lamp', value: 24 }, { name: 'Disco Ball', value: 60 }];
  let count, peek, empty;
  if (real) { mkt.giftCount29market(); const g = oj.S.r29market.gifts; g.shade = 1; g.jam = 2; g.candle = 2; const order = ['shade', 'jam', 'candle'];
    count = () => mkt.giftCount29market(); peek = () => { for (const id of order) if (g[id] > 0) return { name: mkt.ITEMS29market[id].name, value: mkt.ITEMS29market[id].gift }; return null; }; empty = () => { for (const id of order) g[id] = 0; }; }
  else { w.giftTake29market = () => bag.shift() || null; w.giftCount29market = () => bag.length; count = () => bag.length; peek = () => bag[0]; empty = () => { bag.length = 0; }; }
  const expect = (id, g) => D[id].like.test(g.name) ? ['loved', 12, D[id].gl] : D[id].hate.test(g.name) ? ['hated', -4, D[id].gh] : ['fine', Math.max(2, Math.min(8, Math.round(g.value / 8))), D[id].go];
  T.getOut(); ok(oj.P.onFoot, 'on foot for gifts');
  so.addHours(24); so.clearCooldowns(); so.st().q = []; so.st().rel.june.s = 50;
  T.standBy('june'); T.parkFar(); env.frames(4); ok(/CHAT \/ GIVE GIFT: JUNE/.test(T.prompt()), 'gift prompt: ' + T.prompt());
  let n0g = count(), e1 = expect('june', peek()), j0 = so.relGet('june'); T.act(); env.frames(2); ok(T.panelOpen() && !!env.el('cG29social'), 'gift panel'); eq(env.el('cG29social').style.minHeight, '44px', 'thumb-sized');
  env.el('cG29social').onclick(); env.frames(2); eq(oj.mode, 'talk', 'she reacts'); eq(T.talkTxt(), e1[2], 'her line for a gift she ' + e1[0]); oj.skipTalk(); env.frames(3);
  eq(so.relGet('june'), j0 + e1[1], 'gift ' + e1[0] + ': ' + e1[1]); eq(count(), n0g - 1, 'one gift left the bag'); if (!real) eq(e1[0], 'loved', 'the seed lantern is loved (+12)');
  const e2 = expect('june', peek()); j0 = so.relGet('june'); T.standBy('june'); env.frames(4); T.act(); env.frames(2); env.el('cG29social').onclick(); env.frames(2); eq(T.talkTxt(), e2[2], 'second gift: ' + e2[0]); oj.skipTalk(); env.frames(3); eq(so.relGet('june'), j0 + e2[1], 'second gift ' + e2[1]); if (!real) eq(e2[0], 'hated', 'the neon strobe is hated (-4)');
  T.standBy('june'); env.frames(4); T.act(); env.frames(2); env.el('cG29social').onclick(); env.frames(2); eq(count(), n0g - 2, 'third gift the same day is not taken'); if (T.panelOpen()) oj.closePanel(); oj.skipTalk();
  // "just chat" and close in the choice panel
  T.standBy('june'); env.frames(4); T.act(); env.frames(2); env.el('pClose').onclick(); env.frames(2); eq(oj.mode, 'play', 'CLOSE closes');
  T.act(); env.frames(2); env.el('cC29social').onclick(); env.frames(2); eq(oj.mode, 'talk', 'JUST CHAT chats'); oj.skipTalk(); env.frames(3);

  // ---- the People page ----
  T.standBy('kael', 3); T.parkFar(); env.frames(4);
  T.menu(); env.frames(2); ok(T.panelOpen() && !!env.el('mPeople29social'), 'PEOPLE in the pause menu');
  eq(env.el('mPeople29social').previousElementSibling.id, 'mLedger', 'under the chaos ledger');
  env.el('mPeople29social').click(); env.frames(2);
  const rows = [...env.el('pcard').querySelectorAll('.p29social')]; const metN = so.IDS29social.filter(id => so.st().rel[id] && so.st().rel[id].m && id !== 'zeke').length;
  eq(rows.length, metN, 'one row per person met'); ok(rows.length >= 8, 'several met: ' + rows.length);
  const rj = rows.find(r => r.getAttribute('data-id') === 'june'); ok(!!rj.querySelector('img') && /^data:image\/webp/.test(rj.querySelector('img').src), 'portrait'); ok(/GOOD PEOPLE|FIVE STARS/.test(rj.querySelector('.t29social').textContent), 'tier shown'); ok(!!rj.querySelector('.b29social'), 'bar'); ok(/Last: /.test(rj.textContent), 'last change shown');
  const rs = rows.find(r => r.getAttribute('data-id') === 'volt'); ok(rs && !rs.querySelector('img') ? true : !!rs, 'Volt row');
  const first = rows[0].getAttribute('data-id'), last = rows[rows.length - 1].getAttribute('data-id'); ok(so.relGet(first) >= so.relGet(last), 'sorted best first');
  eq(+env.el('pF29social').textContent, so.IDS29social.filter(id => ['friend', 'best'].includes(so.tier(id).k)).length, 'friend count');
  // gift from the page to whoever stands next to you
  const gb = env.el('pcard').querySelector('[data-gift29social="kael"]'); ok(!!gb, 'GIVE GIFT on the row of the person next to you'); eq(gb.style.minHeight, '44px', 'thumb-sized');
  ok(!env.el('pcard').querySelector('[data-gift29social="june"]'), 'not on people far away');
  const k0 = so.relGet('kael'), e3 = expect('kael', peek()); gb.onclick(); env.frames(2); eq(so.relGet('kael'), k0 + e3[1], 'gift from the page: ' + e3[0] + ' ' + e3[1]); if (!real) eq(e3[1], 5, 'a plain gift goes by its value (+5)'); ok(T.panelOpen(), 'page stays open'); eq(count(), n0g - 3, 'bag down by three');
  env.el('pB').onclick(); env.frames(2); ok(!!env.el('mRes'), 'BACK returns to the pause menu'); T.menu(); env.frames(3); eq(oj.mode, 'play', 'pause key closes it');
  // by controller: Menu, down to PEOPLE, A, B, B
  { const p = T.pad(); T.press(p, 9); ok(T.panelOpen(), 'pad: Menu pauses');
    for (let i = 0; i < 14; i++) { const f = env.el('pcard').querySelector('.pad22f'); if (f && f.id === 'mPeople29social') break; T.press(p, 13, 2); env.frames(26); }
    eq((env.el('pcard').querySelector('.pad22f') || {}).id, 'mPeople29social', 'pad: cursor reaches PEOPLE'); T.press(p, 0); ok(!!env.el('pT29social'), 'pad: A opens the page');
    T.press(p, 1); ok(!!env.el('mRes') && !env.el('pT29social'), 'pad: B goes back'); T.press(p, 1); eq(oj.mode, 'play', 'pad: B resumes');
    // pad Y chats
    T.standBy('trish'); T.parkFar(); env.frames(4); ok(/\[Y\] CHAT/.test(T.prompt()), 'pad glyph on the chat prompt: ' + T.prompt()); T.press(p, 3); ok(T.panelOpen() && !!env.el('cG29social'), 'pad: Y opens the chat / gift choice'); T.press(p, 1); eq(oj.mode, 'play', 'pad: B closes it');
    empty(); env.frames(3); T.press(p, 3); eq(oj.mode, 'talk', 'pad: Y chats'); T.press(p, 0); env.frames(3); oj.skipTalk(); env.frames(3);
    env.pads = []; env.frames(3); }
  delete w.giftTake29market; delete w.giftCount29market;

  // ---- the in-game day, a swung tool, a blown-up cruiser, a tow call, the barks ----
  { const h0 = so.st().hrs; env.frames(600); const dh = so.st().hrs - h0; ok(dh > 0.15 && dh < 0.25, 'ten seconds of play is about 0.2 in-game hours (' + dh.toFixed(3) + ')');
    const h1 = so.st().hrs; oj.setClock((oj.S.time + 9) % 24); env.frames(3); ok(so.st().hrs - h1 < 0.01, 'a clock jump (a mission setting the time) is not counted as hours lived'); }
  { T.getOut(); so.clearCooldowns(); const W7 = w.__oj7.W7; T.standBy('mort', 4.5); T.parkFar(); env.frames(3); const m0 = so.relGet('mort'); W7.atkT = 0.3; env.frames(1); eq(so.relGet('mort'), m0 - 1, 'swinging a tool near Mort is -1');
    T.standBy('mort', 1.8); so.clearCooldowns(); W7.atkT = 0.3; env.frames(1); eq(so.relGet('mort'), m0 - 7, 'bonking him with it is -6'); W7.atkT = 0; oj.skipTalk(); env.frames(20); }
  { oj.HR.v = 0; oj.chaosRaw(130); env.frames(3); ok(oj.HR.chase && oj.HR.cops.length > 0, 'chase for the cruiser test'); const t1 = so.relGet('todd'); oj.explodeCar(oj.HR.cops[0]); env.frames(2); eq(so.relGet('todd'), t1 - 6, "blowing up Todd's cruiser is -6");
    oj.HR.hits = 3; env.frames(3); for (let k = 0; k < 4; k++) { env.frames(40); oj.skipTalk(); } }
  { const o11 = w.__oj11; o11.spawnTow(); env.frames(70); oj.skipTalk(); const v1 = so.relGet('vern'); let had = false; for (let k = 0; k < 5 && !had; k++) { o11.offerTow11(); had = !!o11.T11.call; }
    if (had) { const K = o11.T11.call, c1 = oj.S.coins; oj.car.x = K.w.x + 3.5; oj.car.z = K.w.z; oj.car.vx = oj.car.vz = 0; env.frames(4); ok(K.hooked, 'wreck hooked');
      oj.car.x = K.lot.x; oj.car.z = K.lot.z; oj.car.vx = oj.car.vz = 0; env.frames(4); ok(!o11.T11.call, 'tow done'); eq(so.relGet('vern'), Math.min(100, v1 + 3), 'a finished tow call is +3 with Vern');
      ok(oj.S.coins >= c1 + 45 + 10, 'friend Vern tips $10 on top of the tow pay'); } else ok(false, 'could not start a tow call'); oj.skipTalk(); env.frames(5); ok(isFinite(oj.S.coins), 'coins are a number'); }
  { T.getOut(); so.st().q = []; const gl2 = T.N('glenn'); eq(so.tier('glenn').k, 'rival', 'Glenn still a rival'); oj.P.x = gl2.x + 7; oj.P.z = gl2.z + 4; T.parkFar();
    const rnd = w.Math.random; w.Math.random = () => 0.1; let heard = false; const pool = D.glenn.r.concat(D.glenn.nm);
    for (let k = 0; k < 2400 && !heard; k++) { env.frames(1); if (oj.mode === 'talk') oj.skipTalk(); if (!env.el('talk').classList.contains('hide') && pool.includes(T.talkTxt())) heard = true; oj.P.x = gl2.x + 7; oj.P.z = gl2.z + 4; }
    w.Math.random = rnd; ok(heard, 'a rival barks his rival lines when you stand near'); }

  // ---- chapter 2: you are Will; Zeke is a neighbour now ----
  oj.setChapter(2); oj.skipTalk(); env.frames(20); oj.skipTalk(); eq(oj.LV().star, 'will', 'chapter 2');
  eq(so.relBump('will', 9, 'x'), 0, 'no standing with yourself'); ok(oj.NPCS.zeke.rig.root.visible, 'Zeke is in town');
  so.relBump('zeke', 45, 'test'); oj.damage(30); const zc = oj.S.coins; oj.carShop('garage'); eq(env.el('pRep').textContent, 'FREE HOTFIX (ZEKE)', 'free repair offered'); ok(!env.el('pRep').disabled, 'enabled');
  env.el('pRep').onclick(); env.frames(2); eq(Math.round(oj.car.hp), 100, 'repaired'); eq(oj.S.coins, zc, 'free'); eq(M.freeRepairs, 1, 'counted');
  oj.damage(30); oj.carShop('garage'); ok(/REPAIR \$25/.test(env.el('pRep').textContent), 'once a day'); oj.closePanel();
  so.relBump('vern', -200, 'test'); oj.S.coins = 50; oj.carShop('booth'); ok(/tow fee for you/.test(env.el('pcard').textContent), 'booth note for a rival');
  env.el('pcard').querySelector('[data-use]').onclick(); env.frames(5); eq(oj.S.coins, 42, "nemesis Vern's tow fee ($8)"); eq(M.towFees, 1, 'counted');
  so.relBump('vern', 100 + 45, 'test');
  eq(M.err, 0, 'no errors: ' + M.firstErr);
  // save through a chat (chapter 2: Erin has nothing else on)
  env.frames(60); T.getOut();
  so.st().q = []; so.clearCooldowns(); so.addHours(24); T.standBy('hank'); T.parkFar(); env.frames(4); ok(/CHAT: HANK/.test(T.prompt()), 'chapter 2 chat prompt: ' + T.prompt()); const hk = so.relGet('hank'); T.act(); oj.skipTalk(); env.frames(5); eq(so.relGet('hank'), hk + 3, 'chat in chapter 2');
  ok(!!env.store.oddjobs_world_v1 && /r29social/.test(env.store.oddjobs_world_v1), 'saved under S.r29social');
  A.snap = { june: so.relGet('june'), volt: so.relGet('volt'), glenn: so.relGet('glenn'), vern: so.relGet('vern'), day: so.day(), seen: JSON.stringify(so.st().seen), n: Object.keys(so.st().rel).length };
}

// ===================================== reload from the same storage =====================================
{
  const B = boot(JSON.parse(JSON.stringify(A.env.store)), true), { env, oj, so } = B, T = tools(B), s = A.snap;
  eq(so.relGet('june'), s.june, 'June persisted'); eq(so.relGet('volt'), s.volt, 'Volt persisted'); eq(so.relGet('glenn'), s.glenn, 'Glenn persisted'); eq(so.relGet('vern'), s.vern, 'Vern persisted');
  eq(so.day(), s.day, 'day persisted'); eq(JSON.stringify(so.st().seen), s.seen, 'seen flags persisted'); eq(Object.keys(so.st().rel).length, s.n, 'all records persisted');
  T.menu(); env.frames(2); env.el('mPeople29social').click(); env.frames(2); ok(env.el('pcard').querySelectorAll('.p29social').length >= 8, 'People page after reload'); env.el('pT29social').onclick(); env.frames(2); T.menu(); env.frames(3); eq(oj.mode, 'play', 'back to play');
  env.frames(120); eq(so.M29social.err, 0, 'no errors after reload: ' + so.M29social.firstErr);
}
// ===================================== an older save (no S.r29social), and a damaged one =====================================
for (const variant of ['old', 'bad']) {
  const raw = JSON.parse(A.env.store.oddjobs_world_v1); if (variant === 'old') delete raw.r29social; else raw.r29social = { rel: 5, q: 'x', hrs: 'soon', seen: null, fd: 3 };
  const C = boot({ oddjobs_world_v1: JSON.stringify(raw) }, true), { env, oj, so } = C, T = tools(C);
  env.frames(60); eq(so.relGet('june'), 0, variant + ' save: standings start at 0'); eq(so.relBump('june', 5, 'hello'), 5, variant + ' save: bump works'); eq(so.day(), 0, variant + ' save: day 0');
  T.menu(); env.frames(2); env.el('mPeople29social').click(); env.frames(2); eq(env.el('pcard').querySelectorAll('.p29social').length, 1, variant + ' save: page lists June'); env.el('pB').onclick(); env.frames(2); T.menu(); env.frames(3);
  env.frames(60); eq(so.M29social.err, 0, variant + ' save: no errors: ' + so.M29social.firstErr);
}
console.log('mode', touch ? 'touch 390x844' : 'desktop', '| checks', checks, '| fails', fails, '| M', JSON.stringify(A.so.M29social));
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('NO ERRORS');
