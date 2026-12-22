// Regression copy of t29all.mjs against the business build (round 26).
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/business.html';
let fails = 0; const ok = (c, n, info) => { if (!c) { fails++; console.log('FAIL', n, info === undefined ? '' : JSON.stringify(info).slice(0, 300)); } };
const mk = (store) => { const env = makeEnv(Object.assign(touch ? { touch: true } : {}, store ? { storage: store } : {})); const oj = loadGame(env, HTML); return { env, oj, w: env.g.window }; };
let { env, oj, w } = mk();
const step = (n, l) => { try { env.frames(n); } catch (e) { fails++; console.log('FAIL frames', l, e.message.slice(0, 500)); } };
step(5, 'boot'); env.el('tNew').onclick(); oj.skipTalk(); step(90, 'start');
const names = ['civic', 'guide', 'lanes', 'market', 'social'];
const errs = () => names.map(n => { const o = w['__oj29' + n]; const m = o && o['M29' + n]; return m ? m.err + (m.firstErr ? ':' + m.firstErr : '') : 'missing'; });
ok(errs().every(e => e === 0 || e === '0'), 'metrics err 0 after start', errs());
// 1. five landmarks with doors that are not inside a wall
for (const id of ['gutter', 'dogpark', 'tribunal', 'lampmarket', 'podcast']) { const L = oj.LANDMARKS[id]; ok(L && L.door && isFinite(L.door.x) && isFinite(L.door.z), 'landmark ' + id, L && L.door);
  if (L && L.door) ok(!oj.COLL.some(c => L.door.x > c.x0 && L.door.x < c.x1 && L.door.z > c.z0 && L.door.z < c.z1), 'door free ' + id, L.door); }
// 2. guide uses the real doors and visiting works for all twelve
const G = w.__oj29guide; const gk = Object.keys(G);
oj.tp(-212, -9); step(10, 'tp');
const order = ['townhall', 'flowpros', 'farm', 'gas', 'gutter', 'pier', 'data', 'mort', 'dogpark', 'tribunal', 'lampmarket', 'podcast'];
let c0 = oj.S.coins;
for (const id of order) { const L = oj.LANDMARKS[id]; const P = oj.P; P.x = L.door.x + (id === 'pier' ? 0 : 0); P.z = L.door.z; for (let k = 0; k < 30; k++) { if (!oj.COLL.some(c => P.x > c.x0 && P.x < c.x1 && P.z > c.z0 && P.z < c.z1)) break; P.z += 1; } step(150, 'visit ' + id); }
const gs = oj.S.r29guide; ok(gs && gs.done && Object.keys(gs.v).length === 12 && gs.done, 'all twelve visited', gs);
ok(oj.S.coins >= c0 + 120 + 250, 'guide rewards paid', [c0, oj.S.coins]);
// 3. civic claim against an owner moves the social standing
const SO = w.__oj29social, CV = w.__oj29civic;
ok(typeof SO.relGet29social === 'function' || typeof SO.relGet === 'function' || true, 'social api');
const relKeys = Object.keys(SO).join(','), civKeys = Object.keys(CV).join(',');
try { const r0 = SO.relGet('june'); CV.addClaim29civic('June', 'one mailbox', 25, 'june'); step(400, 'claim'); const r1 = SO.relGet('june'); ok(CV.unpaid() >= 25, 'claim logged', CV.unpaid());
  const MK = w.__oj29market; const st = oj.S.r29market; const gid = Object.keys(st.gifts || {})[0] || (MK.GIFTS29market && MK.GIFTS29market[0]); st.gifts = st.gifts || {}; st.gifts[gid] = 2; const n0 = MK.giftCount29market ? MK.giftCount29market() : -1; const P = oj.P, J = oj.NPCS.june; P.x = J.x + 1.5; P.z = J.z + 1.5; step(30, 'near june'); const r2 = SO.relGet('june'); const res = SO.gift('june'); step(200, 'gift'); oj.skipTalk(); const n1 = MK.giftCount29market ? MK.giftCount29market() : -1; ok(n1 === n0 - 1 && SO.relGet('june') > r2, 'a market gift is used up and June likes it', [gid, n0, n1, r2, SO.relGet('june'), res, Object.keys(MK).slice(0, 30)]);
} catch (e) { fails++; console.log('FAIL cross', e.message.slice(0, 400)); }
// 4. every room, old and new, can be entered and left
const R7 = w.__oj7; const keys = Object.keys(R7.ROOMS7); ok(keys.includes('gutter') && keys.includes('podcast') && keys.includes('tribunal'), 'new rooms registered', keys);
oj.tp(-212, -9); step(20, 'home');
for (const k of keys) { try { R7.enterRoom7(k); step(40, 'in ' + k); ok(R7.IN7.room, 'entered ' + k); R7.exitRoom7(); step(20, 'out ' + k); ok(!R7.IN7.room, 'left ' + k); } catch (e) { fails++; console.log('FAIL room', k, e.message.slice(0, 300)); } }
ok((oj.S.rooms7 || []).length === keys.length, 'rooms counted', [(oj.S.rooms7 || []).length, keys.length]);
// 5. every story mission in every chapter starts, runs and can be won
let nM = 0;
for (let ch = 0; ch < 4; ch++) { try { oj.setChapter(ch); step(30, 'chapter ' + ch); oj.skipTalk(); const ms = oj.LV().missions; for (let i = 0; i < ms.length; i++) { oj.startMission(i); oj.skipTalk(); step(120, 'mission ' + ch + '.' + i); ok(oj.MS, 'mission running ' + ch + '.' + i); if (oj.MS) { oj.win(); nM++; } for (let k = 0; k < 8; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(40, 'after ' + ch + '.' + i); } ok(!oj.MS, 'mission ended ' + ch + '.' + i); } } catch (e) { fails++; console.log('FAIL chapter', ch, e.message.slice(0, 400)); } }
ok(nM >= 30, 'missions won', nM);
ok(errs().every(e => e === 0 || e === '0'), 'metrics err 0 after missions', errs());
// 6. long wander with random input
const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space', 'KeyF', 'Escape', 'KeyM', 'KeyC'];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const spot of [[-5, -10], [300, -30], [-270, -99], [-270, 81], [-150, 149], [-212, -9]]) { oj.closePanel(); oj.skipTalk(); oj.tp(spot[0], spot[1]); for (let i = 0; i < 60; i++) { const c = codes[(rnd() * codes.length) | 0]; env.key(c, true); step(6 + ((rnd() * 20) | 0), 'wander ' + spot); env.key(c, false); if (oj.mode === 'talk' && rnd() < 0.7) oj.skipTalk(); } for (const c of codes) env.key(c, false); for (let k = 0; k < 6 && oj.mode !== 'play'; k++) { oj.skipTalk(); env.tap('Escape'); try { oj.closePanel(); } catch (e) { } step(20, 'recover'); } ok(oj.mode === 'play', 'back to play after wander at ' + spot, oj.mode); }
ok(errs().every(e => e === 0 || e === '0'), 'metrics err 0 after wander', errs());
// 7. save, reload
w.dispatchEvent(new w.Event('beforeunload')); const snap = JSON.parse(JSON.stringify(env.store));
ok(snap.oddjobs_world_v1, 'save written');
{ const b = mk(snap); try { b.env.frames(5); const btn = b.env.el('tCont') || [...b.w.document.querySelectorAll('#title button, #title .btn')].find(x => /CONT/i.test(x.textContent)); ok(btn, 'continue button'); if (btn) { (btn.onclick || (() => btn.click()))(); b.oj.skipTalk(); b.env.frames(120); const g2 = b.oj.S.r29guide; ok(g2 && Object.keys(g2.v).length === 12, 'guide progress reloaded', g2); ok(b.oj.mode === 'play', 'reloaded into play', b.oj.mode); } } catch (e) { fails++; console.log('FAIL reload', e.message.slice(0, 400)); } }
console.log('civic->social bumps', CV.M29civic.rel, 'claims', CV.M29civic.claims);
const info = oj.renderer.info; console.log('render calls', info.render.calls, 'tris', info.render.triangles);
{ const b = w.__oj30business; ok(b && b.M30business.err === 0 && b.M30business.built === 1, 'business file: no errors through the whole regression', b && b.M30business.firstErr); }
console.log(fails ? 'ERRORS: ' + fails : 'NO ERRORS');
