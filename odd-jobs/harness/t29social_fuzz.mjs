// t29social_fuzz.mjs: mash keys, buttons and the pad around the cast with random standings; nothing may throw or get stuck.
// Run: OJ_HTML=/home/user/oddjobs/build/social.html node t29social_fuzz.mjs [--touch]   (SEED=n N=n optional)
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL: ' + m); } };
const seeds = process.env.SEED ? [+process.env.SEED] : [11, 29];
for (const seed0 of seeds) {
  const env = makeEnv(touch ? { touch: true } : {}); const oj = loadGame(env, '/home/user/oddjobs/build/social.html');
  const w = env.g.window, so = w.__oj29social, M = so.M29social;
  env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(30); oj.skipTalk();
  let seed = seed0; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bag = { n: 6 }; w.giftCount29market = () => bag.n; w.giftTake29market = () => bag.n > 0 ? (bag.n--, { name: ['Lava Lamp', 'Oil Lantern', 'Desk Lamp', 'Neon Sign', 'Squeaky Ball', 'Box'][bag.n % 6], value: 10 + bag.n * 9 }) : null;
  w.fine29civic = (a, r) => { oj.S.coins = Math.max(0, oj.S.coins - a); };

  // a town full of nemeses never blocks the story: the giver's prompt is still TALK, and the mission starts
  for (const id of so.IDS29social) so.relBump(id, -100, 'fuzz');
  { const b = oj.NPCS.beef; oj.P.x = b.x + 2.4; oj.P.z = b.z; oj.car.x = b.x + 60; env.frames(45); if (oj.mode === 'talk') { ok(env.el('talk').querySelector('.txt').textContent === so.DATA29social.beef.mr[0][1], 'the one-time rival scene comes first'); oj.skipTalk(); } env.frames(4); const pr = env.el('prompt').textContent; ok(/TALK: /.test(pr), 'story prompt with everyone a nemesis: ' + pr);
    if (touch) { const e = new w.Event('touchstart', { bubbles: true, cancelable: true }); env.el('bAct').dispatchEvent(e); env.frames(2); env.el('bAct').dispatchEvent(new w.Event('touchend', { bubbles: true, cancelable: true })); env.frames(1); } else env.tap('KeyE');
    ok(oj.mode === 'talk', 'intro talk starts'); oj.skipTalk(); env.frames(5); ok(!!oj.MS && oj.MS.m.id === 'pate', 'the story mission started'); oj.win(); oj.skipTalk(); env.frames(5); oj.skipTalk(); }

  const ids = so.IDS29social.filter(id => oj.NPCS[id] && oj.NPCS[id].rig.root.visible);
  const keys = ['Escape', 'KeyE', 'KeyE', 'KeyE', 'KeyF', 'KeyH', 'KeyM', 'KeyL', 'Enter', 'KeyC'];
  const pad = { connected: true, id: 'Xbox Fuzz', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const N = +process.env.N || 900; let maxTalk = 0, talkRun = 0, stuck = 0; const modes = {};
  for (let i = 0; i < N; i++) {
    const r = R();
    if (r < 0.3) { const k = keys[(R() * keys.length) | 0]; env.key(k, true); env.frames(2); env.key(k, false); env.frames(1); }
    else if (r < 0.42) { const id = ids[(R() * ids.length) | 0], n = oj.NPCS[id], d = 1.5 + R() * 6, a = R() * 6.283; if (oj.mode === 'play') { if (oj.P.onFoot) { oj.P.x = n.x + Math.cos(a) * d; oj.P.z = n.z + Math.sin(a) * d; oj.P.yaw = Math.atan2(n.x - oj.P.x, n.z - oj.P.z); } else { oj.car.x = n.x + Math.cos(a) * (d + 2); oj.car.z = n.z + Math.sin(a) * (d + 2); oj.car.vx = (R() - 0.5) * 20; oj.car.vz = (R() - 0.5) * 20; } } env.frames(3); }
    else if (r < 0.52) { so.relBump(ids[(R() * ids.length) | 0], Math.round((R() - 0.5) * 120), 'fuzz'); env.frames(2); }
    else if (r < 0.62) { const bs = [...env.el('pcard').querySelectorAll('button')].filter(b => !b.disabled && b.id !== 'mQuit'); if (!env.el('panel').classList.contains('hide') && bs.length) bs[(R() * bs.length) | 0].click(); env.frames(2); }
    else if (r < 0.68) { try { if (oj.mode === 'play') oj.enter(); } catch (e) { } env.frames(8); }
    else if (r < 0.74) { env.pads = [pad]; const bi = [0, 1, 3, 9, 12, 13][(R() * 6) | 0]; pad.buttons[bi].pressed = true; pad.buttons[bi].value = 1; env.frames(3); pad.buttons[bi].pressed = false; pad.buttons[bi].value = 0; env.frames(2); if (R() < 0.5) env.pads = []; }
    else if (r < 0.78) { so.addHours(6 + R() * 30); so.clearCooldowns(); so.SPR29social.cool = 0; so.CL29social.cmpT = 0; env.frames(40); }
    else if (r < 0.81) { if (oj.mode === 'play' && !oj.MS) { so.offerSprint(ids[(R() * ids.length) | 0]); env.frames(5); if (R() < 0.6) so.acceptSprint(); } env.frames(30); }
    else if (r < 0.84) { if (oj.mode === 'play' && !oj.MS && R() < 0.5) { oj.carShop(R() < 0.5 ? 'garage' : 'booth'); } else if (oj.mode === 'play' && !oj.MS) oj.brickShop(); env.frames(2); }
    else env.frames(1 + ((R() * 30) | 0));
    modes[oj.mode] = (modes[oj.mode] || 0) + 1;
    if (oj.mode === 'talk') { talkRun++; maxTalk = Math.max(maxTalk, talkRun); if (talkRun > 40) { oj.skipTalk(); } } else talkRun = 0;
    if (oj.mode === 'menu' && env.el('panel').classList.contains('hide')) stuck++;
    if (oj.mode === 'play' && !env.el('panel').classList.contains('hide')) stuck++;
    if (!isFinite(oj.S.coins) || oj.S.coins < 0) { ok(false, 'coins went bad: ' + oj.S.coins + ' at step ' + i); break; }
  }
  // always a way back to play
  env.pads = []; for (let k = 0; k < 12 && oj.mode !== 'play'; k++) { if (oj.mode === 'talk') oj.skipTalk(); else if (oj.mode === 'menu') { const q = env.el('pQuit') || env.el('pClose'); if (q && !env.el('panel').classList.contains('hide')) q.click(); else { env.key('Escape', true); env.frames(2); env.key('Escape', false); } } else if (oj.mode === 'photo') oj.togglePhoto(); env.frames(3); }
  ok(oj.mode === 'play', 'back to play (mode ' + oj.mode + ')'); ok(stuck === 0, 'no menu-without-panel or panel-during-play (' + stuck + ')');
  ok(M.err === 0, 'M29social.err ' + M.err + ' ' + M.firstErr);
  for (const id of so.IDS29social) { const s = so.relGet(id); ok(s >= -100 && s <= 100 && Number.isInteger(s), id + ' standing in range: ' + s); }
  ok(JSON.stringify(so.st()).length < 6000, 'saved state stays small: ' + JSON.stringify(so.st()).length);
  env.frames(120);
  console.log('seed', seed0, touch ? 'touch' : 'desktop', 'modes', JSON.stringify(modes), 'maxTalk', maxTalk, 'M', JSON.stringify({ bumps: M.bumps, chats: M.chats, gifts: M.gifts, moments: M.moments, sprints: M.sprints, complaints: M.complaints, hits: M.hits, bonks: M.bonks, pageOpens: M.pageOpens, towFees: M.towFees, rebates: M.rebates, surcharges: M.surcharges }));
}
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('NO ERRORS');
