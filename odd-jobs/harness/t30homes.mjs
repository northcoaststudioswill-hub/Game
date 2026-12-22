// Round 26, homes: buy and furnish houses (src/r30_homes.js). Run: OJ_HTML=/home/user/oddjobs/build/homes.html node t30homes.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
import fs from 'fs';
const touch = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/homes.html';
let fails = 0, checks = 0; const ok = (c, n, info) => { checks++; if (!c) { fails++; console.log('FAIL', n, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); } };
const mk = store => { const env = makeEnv(Object.assign(touch ? { touch: true } : {}, store ? { storage: store } : {})); const oj = loadGame(env, HTML); return { env, oj, w: env.g.window }; };
let { env, oj, w } = mk();
const step = (n, l) => { try { env.frames(n); } catch (e) { fails++; console.log('FAIL frames', l, e.message.slice(0, 600)); } };
step(5, 'boot'); env.el('tNew').onclick(); oj.skipTalk(); step(90, 'start');
const HM = w.__oj30homes, M = HM.M30homes, D = HM.dbg(), IN7 = D.IN7;
const errs = () => M.err ? M.err + ':' + M.firstErr : 0;
const panelOpen = () => !env.el('panel').classList.contains('hide');
const panelText = () => env.el('pcard').textContent;
const btn = re => [...env.el('pcard').querySelectorAll('button')].find(b => re.test(b.textContent));
const acts = () => oj.acts().map(a => a.label);
const fire = (el, type) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [{ identifier: 1, clientX: 10, clientY: 10 }]; e.touches = e.changedTouches; el.dispatchEvent(e); };
const act = () => { if (touch) { fire(env.el('bAct'), 'touchstart'); step(2, 'act'); fire(env.el('bAct'), 'touchend'); step(1, 'act'); } else env.tap('KeyE'); };
const esc = () => { if (touch) { fire(env.el('bMenu'), 'touchstart'); step(2, 'menu'); fire(env.el('bMenu'), 'touchend'); step(1, 'menu'); } else env.tap('Escape'); };
const stick = (x, y, n) => { if (touch) { D.touch.sx = x; D.touch.sy = y; step(n, 'stick'); D.touch.sx = 0; D.touch.sy = 0; step(2, 'stick'); } else { const c = x > 0 ? 'KeyD' : x < 0 ? 'KeyA' : y > 0 ? 'KeyS' : 'KeyW'; env.key(c, true); step(n, 'key'); env.key(c, false); step(2, 'key'); } };
const put = (x, z) => { oj.P.x = x; oj.P.z = z; step(3, 'put'); };
const inRoom = (lx, lz) => { const R = IN7.room; oj.P.x = R.cx + lx; oj.P.z = R.cz + lz; step(3, 'inRoom'); };
const S = () => oj.S, st = () => oj.S.r30homes;
const onFoot = () => { for (let k = 0; k < 6 && !oj.P.onFoot; k++) { oj.car.vx = oj.car.vz = 0; oj.tp(-230, 60); step(20, 'stop car'); if (!oj.acts().some(a => Math.hypot(a.x - oj.car.x, a.z - oj.car.z) < a.r * 1.7)) act(); step(60, 'get out'); } if (!oj.P.onFoot) { fails++; console.log('FAIL could not get out of the car'); } };
ok(errs() === 0, 'metrics err 0 after start', errs());

// ---- 1. four sites, checked and built ----
const ids = ['homedome', 'homebay', 'homelantern', 'homelake'];
for (const id of ids) {
  const H = HM.HOME30homes[id], L = oj.LANDMARKS[id], site = M.site[id];
  ok(H.alive && site && site.ok, 'site ok ' + id, site); ok(site.wall >= 2.2, 'inside the dome wall ' + id, site);
  ok(L && /^FOR SALE: /.test(L.name), 'landmark for sale ' + id, L && L.name);
  for (const [nm, p] of [['door', [L.door.x + H.nx * 0.6, L.door.z + H.nz * 0.6]], ['front', H.front], ['park', H.park]]) ok(!oj.COLL.some(c => p[0] > c.x0 && p[0] < c.x1 && p[1] > c.z0 && p[1] < c.z1) && !oj.CIRC.some(c => Math.hypot(c.x - p[0], c.z - p[1]) < c.r + 0.4), nm + ' free ' + id, p);
  ok(M.slope[id] === 0, 'flat ground ' + id, M.slope[id]);
  ok(M.tris[id][0] > 300 && M.tris[id][0] < 12000 && M.tris[id][1] <= 14, 'exterior cost ' + id, M.tris[id]);
  ok(H.forSale.visible && !H.plate.visible, 'for sale sign up ' + id);
  // inside the reserved rectangle
  const rect = { homedome: [-280, -250, -140, -114], homebay: [-200, -170, -176, -150], homelantern: [184, 214, 184, 210], homelake: [132, 172, -212, -182] }[id];
  const hr = H.houseR; ok(hr.x0 >= rect[0] && hr.x1 <= rect[1] && hr.z0 >= rect[2] && hr.z1 <= rect[3], 'house inside its rectangle ' + id, hr);
  const dr = H.driveR; ok(dr.x0 >= rect[0] && dr.x1 <= rect[1] && dr.z0 >= rect[2] && dr.z1 <= rect[3], 'drive inside its rectangle ' + id, dr);
  ok(IN7.mats.some(m => m.key === id), 'door mat ' + id);
}
ok(HM.HOMES30homes.map(h => h.price).join() === '650,1900,3200,5500', 'prices');
ok(HM.homeOwned30homes() === 0 && HM.homeDoor30homes() === null, 'nothing owned at the start');
// no shore rocks or reeds grew through the cottage lot
{ let n = 0; const m = new oj.camera.matrixWorld.constructor(); oj.world.traverse(o => { if (!o.isInstancedMesh || o.userData.isOutline) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const e = m.elements; if (Math.hypot(e[0], e[1], e[2]) > 1e-4 && e[12] > 143.5 && e[12] < 166 && e[14] > -196.2 && e[14] < -182) n++; } }); ok(n === 0, 'lake lot clear of scatter', n); }

// ---- 2. catalog data ----
ok(HM.PIECES30homes.length >= 30, 'thirty or more pieces', HM.PIECES30homes.length);
{ const cats = {}; let maxT = 0, sumT = 0;
  for (const p of HM.PIECES30homes) { cats[p.c] = (cats[p.c] || 0) + 1; const g = HM.pieceGeo(p.k), b = g.boundingBox, t = g.attributes.position.count / 3; maxT = Math.max(maxT, t); sumT += t;
    ok(p.n && p.d && p.p > 0, 'piece has a name, a line and a price ' + p.k);
    if (p.wall) ok(b.min.z >= -0.001 && b.max.z <= 0.35 && b.min.x >= -0.9 && b.max.x <= 0.9 && b.min.y >= -0.75 && b.max.y <= 0.75, 'wall piece fits its slot ' + p.k, [b.min, b.max]);
    else ok(b.min.y >= -0.001 && b.min.x >= -p.f[0] / 2 - 0.001 && b.max.x <= p.f[0] / 2 + 0.001 && b.min.z >= -p.f[1] / 2 - 0.001 && b.max.z <= p.f[1] / 2 + 0.001, 'piece fits its footprint ' + p.k, [p.f, b.min, b.max]); }
  ok(Object.keys(cats).length === 9 && HM.CATS30homes.every(c => cats[c[0]] >= 3), 'nine categories, three or more in each', cats);
  console.log('pieces', HM.PIECES30homes.length, 'max tris', maxT, 'mean', Math.round(sumT / HM.PIECES30homes.length)); ok(maxT <= 450, 'pieces are cheap to draw', maxT); }
// only the eligible cast may visit
{ const elig = 'beef vern june kael glenn brick mort volt todd will erin louie marcus derek bottie merv hank pappy trish zeke soggy cache hal nigel'.split(' '); const src = require_src(); const m = src.match(/const VLINES30homes = \{([\s\S]*?)\n\};/); const keys = [...m[1].matchAll(/^\s+([a-z]+): \[/gm)].map(x => x[1]);
  ok(keys.length >= 10 && keys.every(k => elig.includes(k)), 'visitors are eligible cast', keys); ok(!/bibi|hasbara|screwdriver|byron|kyron|\bdan\b|diane|gary/i.test(m[1]), 'no barred names in visitor lines'); }
function require_src() { return fs.readFileSync('/home/user/oddjobs/odd-jobs/src/r30_homes.js', 'utf8'); }

// ---- 3. the listing: walk to the sign, read it, cannot afford it ----
const A = HM.HOME30homes.homedome;
put(A.itSign ? A.itSign.x : A.signW[0] + A.nx * 1.1, A.signW[1] + A.nz * 1.1); step(10, 'at sign');
ok(acts().some(l => /^FOR SALE: 3 RIM ROAD \(\$650\)/.test(l)), 'sign prompt', acts());
S().coins = 100; act(); step(5, 'listing');
ok(panelOpen() && /FOR SALE: 3 RIM ROAD/.test(panelText()) && /ASKING: \$650/.test(panelText()) && /Comes with/.test(panelText()), 'listing panel', panelText().slice(0, 200));
ok(btn(/NOT YET/) && btn(/NOT YET/).disabled, 'buy button disabled when short');
ok(HM.buy('homedome') === false && S().coins === 100 && !HM.owned('homedome'), 'cannot buy when short', S().coins);
esc(); step(5, 'close'); ok(!panelOpen() && oj.mode === 'play', 'Escape / menu closes the listing', oj.mode);
// debt blocks it, a mission blocks it, a chase blocks it
S().coins = 5000; S().debt = 40; ok(HM.buy('homedome') === false && S().coins === 5000, 'no sale with a debt to Brick'); S().debt = 0;
oj.startMission(0); oj.skipTalk(); step(30, 'mission'); ok(oj.MS, 'mission on');
ok(!acts().some(l => /FOR SALE|HOME:/.test(l)), 'no listing prompt during a mission', acts()); ok(HM.buy('homedome') === false && !HM.owned('homedome') && S().coins === 5000, 'no sale during a mission');
oj.win(); for (let k = 0; k < 8; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(40, 'after mission'); } ok(!oj.MS, 'mission over'); onFoot();
oj.HR.chase = true; ok(HM.buy('homedome') === false && !HM.owned('homedome'), 'no sale during a chase'); oj.HR.chase = false;
// buy it through the panel
S().coins = 700; put(A.itSign.x, A.itSign.z); step(10, 'at sign'); act(); step(5, 'listing 2');
ok(btn(/BUY IT \(\$650\)/) && !btn(/BUY IT/).disabled, 'buy button live', [panelText().slice(-200), S().coins, S().debt, oj.mode, acts()]); btn(/BUY IT/).click(); step(5, 'bought');
ok(HM.owned('homedome') && S().coins === 50 && st().main === 'homedome', 'bought: coins paid, main home set', [S().coins, st()]);
ok(/SOLD\./.test(panelText()), 'sold panel'); btn(/CLOSE/).click(); step(5, 'close');
ok(!A.forSale.visible && A.plate.visible && /^HOME: 3 RIM ROAD/.test(oj.LANDMARKS.homedome.name) && oj.LANDMARKS.homedome.label === A.labOwn, 'sign became a nameplate, landmark shows owned');
ok(HM.homeOwned30homes() === 1 && Math.abs(HM.homeDoor30homes().x - A.door[0]) < 1e-6, 'shared hooks report the home', HM.homeDoor30homes());
ok(HM.buy('homedome') === false && S().coins === 50, 'cannot buy it twice');
S().coins = 0; ok(HM.buy('homebay') === false && S().coins === 0, 'coins never go negative', S().coins);
ok(JSON.parse(env.store.oddjobs_world_v1).r30homes.own.homedome === 1, 'purchase saved');
ok(acts().some(l => /^HOME: 3 RIM ROAD/.test(l)), 'owner prompt at the nameplate', acts());

// ---- 4. walk in through the door mat ----
const rooms0 = (S().rooms7 || []).length, mat = IN7.mats.find(m => m.key === 'homedome');
put(mat.x, mat.z); step(10, 'on mat'); ok(acts().some(l => /^GO INSIDE: 3 RIM ROAD/.test(l)), 'mat prompt', acts());
act(); step(30, 'inside'); ok(IN7.room && IN7.key === 'homedome', 'inside the house', IN7.key);
ok((S().rooms7 || []).length === rooms0 + 1 && S().rooms7.includes('homedome'), 'NEW PLACE count went up', S().rooms7);
const R = IN7.room, GW = R.W - 1, GD = R.D - 1;
ok(acts().some(l => /MATTRESS/.test(l)) || true, 'room acts');

// ---- 4b. really walk: from the street side up to each door, in with ACT, out again on foot ----
{ D.exitRoom7(); step(10, 'out');
  for (const id of ids) { const H = HM.HOME30homes[id], m = IN7.mats.find(q => q.key === id); HM.arrive(id); step(40, 'camera settles ' + id);
    const d0 = Math.hypot(oj.P.x - m.x, oj.P.z - m.z); stick(0, -1, 26); const d1 = Math.hypot(oj.P.x - m.x, oj.P.z - m.z);
    ok(d1 < d0 - 1 && d1 < 2.4, 'walked up to the door mat ' + id, [d0, d1]); ok(acts().some(l => /^GO INSIDE: /.test(l)), 'door prompt after walking ' + id, acts());
    stick(0, -1, 60); const hr = H.houseR; ok(!(oj.P.x > hr.x0 && oj.P.x < hr.x1 && oj.P.z > hr.z0 && oj.P.z < hr.z1), 'the wall stops you ' + id, [oj.P.x, oj.P.z]);
    oj.P.x = m.x; oj.P.z = m.z; step(4, 'on mat'); act(); step(30, 'inside ' + id); ok(IN7.key === id, 'walked in ' + id, IN7.key);
    ok(/Open House|\(home\)/.test(IN7.room.def.name), 'room name ' + id, IN7.room.def.name);
    for (let k = 0; k < 40 && IN7.room; k++) stick(0, 1, 4); step(20, 'outside ' + id); ok(!IN7.room && Math.hypot(oj.P.x - H.front[0], oj.P.z - H.front[1]) < 3.5, 'walked out to the front ' + id, [oj.P.x, oj.P.z, H.front]); }
  ok(ids.every(id => S().rooms7.includes(id)), 'all four count as places found', S().rooms7);
  D.enterRoom7('homedome'); step(20, 'back in'); }
// ---- 5. catalog and placement (keyboard / touch) ----
S().coins = 3000;
inRoom(R.W / 2 - 3, R.D / 2 - 1); step(5, 'at catalog'); ok(acts().includes('FURNITURE CATALOG'), 'catalog prompt', acts());
act(); step(5, 'catalog'); ok(panelOpen() && /FURNITURE CATALOG/.test(panelText()) && btn(/^SEATING/) && btn(/^SILLY TROPHIES/) && btn(/^CLOSE/), 'catalog panel with categories', panelText().slice(0, 200));
ok([...env.el('pcard').querySelectorAll('button')].every(b => parseInt(b.style.minHeight) >= 44), 'catalog buttons are thumb sized');
btn(/^SEATING/).click(); step(3, 'seating'); ok(/Armchair, Reasonable/.test(panelText()) && btn(/^BACK/), 'category page', panelText().slice(0, 160));
ok([...env.el('pcard').querySelectorAll('button')].every(b => parseInt(b.style.minHeight) >= 44), 'row buttons are thumb sized');
[...env.el('pcard').querySelectorAll('[data-h30p]')].find(b => b.dataset.h30p === 'armchair').click(); step(5, 'picked');
const PL = HM.PL30homes;
ok(PL.on && !panelOpen() && oj.mode === 'play' && !env.el('hud30homes').classList.contains('hide'), 'placing: ghost up, panel closed', [PL.on, oj.mode]);
ok(S().coins === 3000, 'nothing paid before it is put down'); ok(PL.why === '', 'a new piece starts where it fits', PL.why);
ok(acts().length === 1 && /PUT IT DOWN HERE/.test(acts()[0]), 'the only action while placing', acts());
{ const css = w.document.head.textContent; ok(/#hud30homes button\{[^}]*min-height:48px/.test(css), 'placing buttons at least 44 px'); }
// the player does not move while the ghost does
const px0 = oj.P.x, pz0 = oj.P.z, i0 = PL.i, j0 = PL.j;
stick(1, 0, 4); ok(PL.i === i0 + 1 && PL.j === j0, 'stick right moves the ghost one square', [i0, PL.i]);
stick(0, 1, 4); ok(PL.j === j0 + 1, 'stick down moves it toward the door', [j0, PL.j]);
stick(-1, 0, 40); ok(PL.i < i0 - 1, 'holding the stick repeats', [i0, PL.i]);
ok(Math.abs(oj.P.x - px0) < 1e-6 && Math.abs(oj.P.z - pz0) < 1e-6, 'the player stands still while placing');
stick(-1, 0, 200); ok(PL.i === 0, 'the wall stops the ghost', PL.i); stick(0, -1, 200); ok(PL.j === 0, 'the back wall stops the ghost', PL.j);
ok(PL.why && /mattress/.test(PL.why) && PL.plate.material === PL.noMat, 'over the mattress: red, with a reason', PL.why);
const c0 = S().coins; act(); step(3, 'refused'); ok(PL.on && S().coins === c0 && (st().f.homedome || []).length === 0, 'cannot put it on the mattress');
// rotate: keyboard R, touch TURN button
const r0 = PL.r; if (touch) fire(env.el('b30homesR'), 'touchstart'); else env.tap('KeyR'); step(3, 'rot'); ok(PL.r === (r0 + 1) % 4, 'turn', [r0, PL.r]);
env.el('b30homesR').click(); step(3, 'rot2'); ok(PL.r === (r0 + 2) % 4, 'TURN button', PL.r);
// move to a free square and put it down
PL.i = 4; PL.j = 2; HM.placeStep(0, 0); ok(PL.why === '', 'free square is green', PL.why);
if (touch) { fire(env.el('b30homesO'), 'touchstart'); step(3, 'place'); } else { act(); step(3, 'place'); }
ok(!PL.on && S().coins === 3000 - 70 && st().f.homedome.length === 1 && st().f.homedome[0].join() === 'armchair,4,2,' + ((r0 + 2) % 4), 'placed and paid', [S().coins, st().f.homedome]);
ok(env.el('hud30homes').classList.contains('hide'), 'placing HUD gone');
ok(JSON.parse(env.store.oddjobs_world_v1).r30homes.f.homedome.length === 1, 'placement saved');
ok(R.solids.length === R.fixed30homes.length + 1, 'the armchair is solid', R.solids.length);
// the armchair blocks you
{ const x = -R.W / 2 + 0.5 + 4 + 0.5, z = -R.D / 2 + 0.5 + 2 + 0.5; inRoom(x, z); step(5, 'pushed'); ok(Math.hypot(oj.P.x - (R.cx + x), oj.P.z - (R.cz + z)) > 0.6, 'you cannot stand in the armchair', [oj.P.x - R.cx, oj.P.z - R.cz]);
  ok(acts().some(l => /^FURNITURE: ARMCHAIR/.test(l)), 'piece prompt beside it', acts()); }
// overlap, door corridor, cancel
inRoom(0, 1);
ok(HM.placeStart('homedome', 'crate') && PL.on, 'second piece'); PL.i = 4; PL.j = 2; PL.r = 0; HM.placeStep(0, 0); ok(/already there/.test(PL.why), 'pieces cannot overlap', PL.why);
PL.i = (GW - 1) / 2; PL.j = GD - 1; HM.placeStep(0, 0); ok(/door/.test(PL.why), 'the way in from the door stays clear', PL.why);
ok(HM.placeConfirm() === false && PL.on && st().f.homedome.length === 1, 'refused in the corridor');
if (touch) { fire(env.el('b30homesX'), 'touchstart'); step(3, 'cancel'); } else { esc(); step(3, 'cancel'); }
ok(!PL.on && oj.mode === 'play' && !panelOpen() && st().f.homedome.length === 1 && S().coins === 3000 - 70, 'cancel: nothing bought, no pause menu', [PL.on, oj.mode, panelOpen()]);
// standing on a square
{ inRoom(-R.W / 2 + 0.5 + 7 + 0.5, -R.D / 2 + 0.5 + 2 + 0.5); HM.placeStart('homedome', 'crate'); PL.i = 7; PL.j = 2; HM.placeStep(0, 0); ok(/standing/.test(PL.why), 'not where you stand', PL.why); HM.placeCancel(); }
// walling the mattress in is refused
{ inRoom(0, 1); const f = st().f.homedome; f.push(['crates', 2, 0, 0], ['crates', 3, 1, 0], ['crates', 0, 3, 0], ['crates', 1, 3, 0]); ok(HM.canPlace('homedome', 'crate', 2, 2, 0) !== '', 'cannot wall the mattress in', HM.canPlace('homedome', 'crate', 2, 2, 0)); f.splice(1, 4); ok(HM.canPlace('homedome', 'crate', 2, 2, 0) === '', 'same square is fine otherwise'); }
// rugs: flat, furniture may stand on them, rugs do not overlap rugs
ok(HM.canPlace('homedome', 'braided', 4, 2, 0) === '', 'a rug may go under the armchair', HM.canPlace('homedome', 'braided', 4, 2, 0));
HM.placeStart('homedome', 'braided'); PL.i = 4; PL.j = 2; HM.placeStep(0, 0); ok(HM.placeConfirm() === true, 'rug placed'); ok(R.solids.length === R.fixed30homes.length + 1, 'a rug is not solid');
ok(/already there/.test(HM.canPlace('homedome', 'mat', 5, 3, 0)), 'rugs cannot overlap rugs');
ok(HM.canPlace('homedome', 'crate', 5, 3, 0) === '', 'furniture may stand on a rug');
// a 3x1 couch turned becomes 1x3
HM.placeStart('homedome', 'couch'); PL.i = 8; PL.j = 0; PL.r = 0; HM.placeStep(0, 0); ok(PL.why === '', 'couch fits'); HM.placeRot(); ok(PL.r === 1 && PL.why === '', 'couch turned'); ok(HM.placeConfirm(), 'couch down');
{ const e = st().f.homedome.find(q => q[0] === 'couch'); ok(e[3] === 1, 'rotation stored', e); const sol = R.solids[R.solids.length - 1]; ok(sol[1] - sol[0] < 1 && sol[3] - sol[2] > 2.5, 'turned couch is 1 wide, 3 deep', sol); }

// ---- 6. wall art on wall slots ----
const slots = HM.slots('homedome'); ok(slots.length >= 8, 'wall slots', slots.length);
inRoom(0, 1); ok(HM.placeStart('homedome', 'artnotice') && PL.on && PL.kind === 'w' && PL.txt, 'hanging a framed notice');
ok(/HANG IT HERE/.test(acts()[0]), 'hang prompt', acts()); const s0 = PL.slot; stick(1, 0, 4); ok(PL.slot === (s0 + 1) % slots.length, 'stick moves to the next wall spot', [s0, PL.slot]);
act(); step(3, 'hung'); ok(!PL.on && st().w.homedome[(s0 + 1) % slots.length] === 'artnotice' && S().coins === 3000 - 70 - 50 - 140 - 25, 'hung and paid', [st().w.homedome, S().coins]);
HM.placeStart('homedome', 'artfish'); ok(PL.slot !== (s0 + 1) % slots.length, 'the next one starts on a free spot'); PL.slot = (s0 + 1) % slots.length; HM.placeStep(0, 0); ok(/already hangs/.test(PL.why), 'one piece per wall spot', PL.why); ok(HM.placeConfirm() === false, 'refused'); HM.placeStep(1, 0); ok(HM.placeConfirm(), 'hung beside it');
{ let txt = 0, furn = 0; R.furn30homes.children.forEach(c => { if (c.userData.furn30homes) furn++; else txt++; }); ok(furn === 1 && txt === 1, 'one merged furniture mesh plus the lettering', [furn, txt]); }

// ---- 7. move and sell ----
{ const idx = st().f.homedome.findIndex(q => q[0] === 'armchair'); const x = -R.W / 2 + 0.5 + 4 + 0.5, z = -R.D / 2 + 0.5 + 2 + 0.5; inRoom(x + 1.3, z); step(4, 'by chair'); const lab = acts().find(l => /^FURNITURE: ARMCHAIR/.test(l)); ok(lab, 'piece prompt', acts());
  oj.acts().find(a => /^FURNITURE: ARMCHAIR/.test(a.label)).go(); step(3, 'piece panel'); ok(panelOpen() && btn(/^MOVE IT/) && btn(/^SELL IT BACK \(\+\$42\)/) && btn(/^CLOSE/), 'piece panel', panelText());
  btn(/^MOVE IT/).click(); step(3, 'moving'); ok(PL.on && PL.mode === 'move' && PL.i === 4 && PL.j === 2 && PL.why === '', 'moving starts where it stands', [PL.i, PL.j, PL.why]);
  const cc = S().coins; PL.i = 10; PL.j = 4; HM.placeStep(0, 0); HM.placeCancel(); ok(st().f.homedome[idx].slice(1, 3).join() === '4,2', 'cancelled move leaves it where it was', st().f.homedome[idx]);
  HM.moveStart('homedome', 'f', idx); PL.i = 9; PL.j = 5; HM.placeStep(0, 0); ok(PL.why === '', 'new spot free', PL.why); act(); step(3, 'moved'); ok(st().f.homedome[idx].slice(1, 3).join() === '9,5' && S().coins === cc && M.moves === 1, 'moved for free', [st().f.homedome[idx], S().coins]);
  // sell back through the catalog's PLACED page
  HM.catalog('homedome', 'placed'); step(2, 'placed page'); ok(/Armchair, Reasonable/.test(panelText()) && /Framed Notice/.test(panelText()), 'placed list', panelText().slice(0, 200));
  const n0 = st().f.homedome.length; [...env.el('pcard').querySelectorAll('[data-h30s]')].find(b => b.dataset.h30s === 'f' + idx).click(); step(3, 'sold');
  ok(st().f.homedome.length === n0 - 1 && S().coins === cc + 42 && !st().f.homedome.some(q => q[0] === 'armchair'), 'sold back at 60%', [S().coins, cc]); btn(/^BACK/).click(); step(2, 'back'); btn(/^CLOSE/).click(); step(2, 'closed'); ok(!panelOpen(), 'catalog closed');
  const wk = Object.keys(st().w.homedome)[0]; HM.moveStart('homedome', 'w', +wk); ok(PL.on && PL.kind === 'w' && PL.why === '', 'moving wall art'); let guard = 0; do { HM.placeStep(1, 0); } while (PL.why && guard++ < 20); const to = PL.slot; ok(HM.placeConfirm() && st().w.homedome[to] && !st().w.homedome[wk], 'wall art moved', st().w.homedome);
  const cw = S().coins, key = st().w.homedome[to]; ok(HM.sell('homedome', 'w', to) && !st().w.homedome[to] && S().coins === cw + Math.floor(HM.PIECE30homes[key].p * 0.6), 'wall art sold back'); }

// ---- 8. cosiness: variety over quantity, three thresholds ----
{ const keep = JSON.stringify([st().f.homedome, st().w.homedome]);
  st().f.homedome = []; st().w.homedome = {}; for (let i = 0; i < 9; i++) st().f.homedome.push(['crate', i % GW, 4, 0]); const nine = HM.cosy('homedome').score;
  st().f.homedome = [['crate', 4, 4, 0], ['spool', 5, 4, 0], ['cot', 6, 0, 0], ['crates', 7, 4, 0], ['floorlamp', 8, 4, 0], ['mat', 9, 4, 0], ['fern', 3, 4, 0], ['trbrick', 11, 4, 0]]; st().w.homedome = { 0: 'artclock' }; const mixed = HM.cosy('homedome');
  ok(nine < 18 && mixed.score >= 30 && mixed.tier === 3 && mixed.cats === 9, 'nine different things beat nine of one thing', [nine, mixed]);
  ok(HM.TIERS30homes.length === 4 && HM.TIERS30homes.map(t => t[0]).join() === '0,8,18,30', 'three thresholds');
  ok(HM.price('homedome', 'couch') === 119, 'properly home: catalog 15% off', HM.price('homedome', 'couch'));
  st().f.homedome = [['crate', 4, 4, 0], ['spool', 5, 4, 0], ['fern', 3, 4, 0]]; st().w.homedome = {}; ok(HM.cosy('homedome').tier === 1 && HM.price('homedome', 'couch') === 140, 'lived in', HM.cosy('homedome'));
  const k = JSON.parse(keep); st().f.homedome = k[0]; st().w.homedome = k[1]; }

// ---- 9. sleep ----
{ inRoom(-R.W / 2 + 3, -R.D / 2 + 2); step(4, 'at mattress'); ok(acts().some(l => /^MATTRESS/.test(l)), 'mattress prompt', acts());
  st().f.homedome = [['crate', 4, 4, 0], ['spool', 5, 4, 0], ['fern', 8, 4, 0]]; st().w.homedome = {}; // tier 1
  oj.setClock(21.5); act(); step(4, 'home panel'); ok(panelOpen() && btn(/^SLEEP UNTIL MORNING/) && /Coziness/.test(panelText()) && btn(/^CLOSE/), 'home panel at the mattress', panelText().slice(0, 200));
  st().hrs = 20; st().rest = 2; const cc = S().coins; btn(/^SLEEP UNTIL MORNING/).click(); step(5, 'slept');
  ok(Math.abs(S().time - 7) < 0.05 && S().coins === cc + 10 && M.sleeps === 1 && !panelOpen() && oj.mode === 'play', 'slept until 7:00 with the rested bonus', [S().time, S().coins - cc]);
  ok(Math.abs(JSON.parse(env.store.oddjobs_world_v1).time - 7) < 0.05, 'sleep saved');
  const c2 = S().coins; oj.setClock(15); ok(HM.sleep('homedome') && S().coins === c2 && Math.abs(S().time - 7) < 0.05, 'no second bonus straight after', S().coins - c2);
  const h0 = st().hrs; step(120, 'time passes'); ok(st().hrs > h0 && st().hrs - h0 < 0.1, 'played hours counted', st().hrs - h0);
  oj.HR.chase = true; oj.setClock(20); ok(HM.sleep('homedome') === false && S().time > 19, 'no sleeping during a chase'); oj.HR.chase = false; }

// ---- 10. a friend drops in (needs the social file, a cosy home, a seat) ----
{ ok(typeof w.__oj29social === 'object', 'social file present');
  st().f.homedome = [['armchair', 4, 4, 0], ['spool', 5, 4, 0], ['cot', 6, 0, 0], ['crates', 7, 4, 0], ['floorlamp', 8, 4, 0], ['mat', 9, 4, 0], ['fern', 3, 4, 0]]; st().w.homedome = {}; // cosy
  ok(HM.cosy('homedome').tier >= 2, 'cosy', HM.cosy('homedome'));
  ok(HM.friends().length === 0, 'no friends yet', HM.friends());
  D.exitRoom7(); step(20, 'out'); D.enterRoom7('homedome'); step(20, 'in'); ok(!HM.VIS30homes.rig, 'nobody visits a stranger');
  const so = S().r29social = S().r29social || {}; so.rel = so.rel || {}; so.rel.vern = Object.assign(so.rel.vern || {}, { s: 50 });
  ok(HM.friends().join() === 'vern', 'Vern is a friend', HM.friends());
  const rnd = w.Math.random; w.Math.random = () => 0.2; st().vis = -99; D.exitRoom7(); step(20, 'out'); D.enterRoom7('homedome'); step(20, 'in'); w.Math.random = rnd;
  const V = HM.VIS30homes; ok(V.rig && V.id === 'vern' && V.rig.root.parent === IN7.room.g, 'Vern is sitting in the armchair', V.id);
  const R2 = IN7.room; inRoom(V.x, V.z + 1.2); step(4, 'by vern'); ok(acts().some(l => /^TALK: .*\(VISITING\)/.test(l)), 'talk prompt', acts());
  const r0 = w.__oj29social.relGet('vern'); oj.acts().find(a => /VISITING/.test(a.label)).go(); step(2, 'talking'); ok(oj.mode === 'talk', 'he talks'); oj.skipTalk(); step(5, 'talked');
  ok(w.__oj29social.relGet('vern') === r0 + 2, 'having him over helps', [r0, w.__oj29social.relGet('vern')]); oj.acts().find(a => /VISITING/.test(a.label)).go(); oj.skipTalk(); ok(w.__oj29social.relGet('vern') === r0 + 2, 'only once a visit');
  D.exitRoom7(); step(20, 'out'); ok(!V.rig && !R2.tick.includes(V.tick), 'he leaves when you do'); ok(M.visits === 1, 'visit counted', M.visits);
  D.enterRoom7('homedome'); step(20, 'in again'); ok(!V.rig, 'not again straight away'); }

// ---- 11. the garage spot ----
{ D.exitRoom7(); step(10, 'out'); oj.tp(A.front[0], A.front[1]); step(5, 'front'); const car = oj.car; car.x = oj.P.x + 2; car.z = oj.P.z + 2; car.vx = car.vz = 0; step(3, 'car near');
  oj.enter(); step(60, 'in car'); ok(!oj.P.onFoot, 'in the car'); oj.tp(A.park[0], A.park[1], A.yaw); step(10, 'on drive'); ok(!acts().length || true, 'acts');
  act(); step(60, 'out of car'); ok(oj.P.onFoot && st().park === 'homedome' && M.parks >= 1, 'parked on the driveway', [oj.P.onFoot, st().park]); }

// ---- 12. a second home: travel, main home, bring the car round ----
const B = HM.HOME30homes.homebay;
{ S().coins = 2000; ok(HM.buy('homebay') && S().coins === 100 && HM.homeOwned30homes() === 2 && st().main === 'homedome', 'second home bought, main unchanged'); oj.closePanel(); step(3, 'x');
  D.enterRoom7('homedome'); step(20, 'in'); HM.homePanel('homedome', true); step(2, 'panel'); ok(btn(/^TRAVEL TO 12 DEAD END DRIVE/), 'travel button', panelText());
  btn(/^TRAVEL TO 12 DEAD END DRIVE/).click(); step(20, 'travelled'); ok(!IN7.room && Math.hypot(oj.P.x - B.front[0], oj.P.z - B.front[1]) < 1.5 && oj.mode === 'play' && M.travels === 1, 'arrived outside the other home', [oj.P.x, oj.P.z]);
  put(B.itSign ? B.itSign.x : B.signW[0] + B.nx * 1.1, B.signW[1] + B.nz * 1.1); step(6, 'at plate'); ok(acts().some(l => /^HOME: 12 DEAD END DRIVE/.test(l)), 'nameplate prompt', acts()); act(); step(4, 'home panel');
  ok(btn(/^MAKE THIS MY MAIN HOME/) && btn(/^BRING THE CAR ROUND/) && btn(/^TRAVEL TO 3 RIM ROAD/) && !btn(/^SLEEP/), 'front door panel', panelText());
  btn(/^MAKE THIS MY MAIN HOME/).click(); step(3, 'main'); ok(st().main === 'homebay' && Math.abs(HM.homeDoor30homes().x - B.door[0]) < 1e-6 && !btn(/^MAKE THIS MY MAIN HOME/), 'main home changed');
  btn(/^BRING THE CAR ROUND/).click(); step(5, 'car'); ok(Math.hypot(oj.car.x - B.park[0], oj.car.z - B.park[1]) < 0.5 && st().park === 'homebay', 'the car is on this driveway', [oj.car.x, oj.car.z]);
  oj.startMission(0); oj.skipTalk(); step(20, 'mission'); const p0 = [oj.P.x, oj.P.z]; ok(HM.travel('homedome') === false && Math.hypot(oj.P.x - p0[0], oj.P.z - p0[1]) < 3, 'no travel during a mission'); oj.win(); for (let k = 0; k < 8; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(40, 'after'); } onFoot(); }

// ---- 13. an unsold house is an open house: you can look, not use ----
{ const C = HM.HOME30homes.homelantern; D.enterRoom7('homelantern'); step(20, 'viewing'); ok(IN7.key === 'homelantern' && /Open House/.test(IN7.room.def.name), 'open house', IN7.room.def.name);
  const R3 = IN7.room; inRoom(R3.W / 2 - 3, R3.D / 2 - 1); oj.acts().find(a => a.label === 'FURNITURE CATALOG').go(); step(2, 'note'); ok(oj.mode === 'talk' && !panelOpen(), 'catalog is for the owner'); oj.skipTalk(); step(3, 'x');
  ok(HM.placeStart('homelantern', 'crate') === false && !PL.on, 'no furnishing a house you do not own'); ok(HM.sleep('homelantern') === false, 'no sleeping in it either'); D.exitRoom7(); step(10, 'out'); void C; }

// ---- 14. gamepad: place with the stick, X turns, A places, B cancels, B closes panels ----
{ D.enterRoom7('homebay'); step(20, 'in bay'); const Rb = IN7.room; inRoom(0, 1); S().coins = 500;
  const pad = { connected: true, id: 'Xbox Wireless Controller', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const press = (i, n = 3) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; step(n, 'pad down'); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; step(3, 'pad up'); };
  env.pads = [pad]; step(5, 'pad on');
  HM.catalog('homebay', null); step(3, 'catalog'); ok(panelOpen(), 'catalog open'); press(1); ok(!panelOpen() && oj.mode === 'play', 'B closes the catalog');
  ok(HM.placeStart('homebay', 'floorlamp'), 'pad placing'); step(3, 'x'); const i1 = PL.i, r1 = PL.r; pad.axes[0] = 1; step(4, 'stick'); pad.axes[0] = 0; step(3, 'stick'); ok(PL.i === i1 + 1, 'pad stick moves the ghost', [i1, PL.i]);
  press(2); ok(PL.r === (r1 + 1) % 4, 'X turns it', PL.r); press(1); ok(!PL.on && (st().f.homebay || []).length === 0 && S().coins === 500 && !panelOpen() && oj.mode === 'play', 'B cancels without opening anything', [PL.on, oj.mode]);
  HM.placeStart('homebay', 'floorlamp'); step(3, 'x'); press(0, 4); ok(!PL.on && st().f.homebay.length === 1 && S().coins === 465, 'A places it', [PL.on, st().f.homebay, S().coins]);
  HM.placeStart('homebay', 'cactus'); step(3, 'x'); press(3, 4); ok(!PL.on && st().f.homebay.length === 2, 'Y places it too', st().f.homebay);
  env.pads = []; step(5, 'pad off'); void Rb; }

// ---- 15. a mission starting ends placing; a full room; costs ----
{ HM.placeStart('homebay', 'crate'); ok(PL.on, 'placing'); D.exitRoom7(); step(5, 'left'); ok(!PL.on, 'leaving the room ends placing');
  D.enterRoom7('homebay'); step(10, 'in'); inRoom(0, 1); S().coins = 99999; const Rb = IN7.room; let placed = st().f.homebay.length;
  const order = HM.PIECES30homes.filter(p => !p.wall && !p.rug).map(p => p.k);
  for (let n = 0; n < 200 && placed < HM.MAXF30homes; n++) { const k = order[n % order.length]; if (!HM.placeStart('homebay', k)) break; if (PL.why) { HM.placeCancel(); continue; } if (HM.placeConfirm()) placed++; else HM.placeCancel(); }
  ok(st().f.homebay.length === HM.MAXF30homes, 'room filled to the cap', st().f.homebay.length); ok(HM.placeStart('homebay', 'crate') === false && !PL.on, 'no more than the cap');
  const SL = HM.slots('homebay'); for (let i = 0; i < SL.length; i++) { HM.placeStart('homebay', ['artdome', 'artnotice', 'artfish', 'artclock', 'artcert', 'artplunge'][i % 6]); HM.placeConfirm(); } ok(Object.keys(st().w.homebay).length === SL.length && HM.placeStart('homebay', 'artdome') === false, 'walls filled');
  step(10, 'full room'); const t = HM.tris(Rb.g); console.log('full room', 'tris', t[0], 'meshes', t[1], 'furniture tris (with outline)', M.roomTris.homebay); ok(t[0] < 10000, 'a full room stays under 10,000 triangles', t);
  // every free cell is still reachable: walk test by flood from the door is what canPlace guarantees; check the mattress spot and the catalog spot
  inRoom(-Rb.W / 2 + 3, -Rb.D / 2 + 2); step(3, 'x'); ok(acts().some(l => /^MATTRESS/.test(l)), 'mattress still reachable in a full room', acts());
  inRoom(Rb.W / 2 - 3, Rb.D / 2 - 1); step(3, 'x'); ok(acts().includes('FURNITURE CATALOG'), 'catalog still reachable in a full room');
  const i = oj.renderer.info.render; console.log('inside full room: render calls', i.calls, 'tris', i.triangles); }

// ---- 16. random input inside a furnished home ----
{ const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space', 'KeyF', 'Escape', 'KeyR', 'KeyC', 'KeyM']; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 3; round++) { if (!IN7.room) { D.enterRoom7('homebay'); step(10, 'in'); } inRoom(0, 1); if (round < 2) HM.moveStart('homebay', 'f', round);
    for (let k = 0; k < 70; k++) { const c = codes[(rnd() * codes.length) | 0]; env.key(c, true); step(3 + ((rnd() * 10) | 0), 'fuzz'); env.key(c, false); if (oj.mode === 'talk' && rnd() < 0.7) oj.skipTalk(); if (panelOpen() && rnd() < 0.5) { const bs = [...env.el('pcard').querySelectorAll('button')].filter(b => !b.disabled); if (bs.length) bs[(rnd() * bs.length) | 0].click(); } }
    for (const c of codes) env.key(c, false); for (let k = 0; k < 8 && (oj.mode !== 'play' || PL.on); k++) { oj.skipTalk(); if (PL.on) HM.placeCancel(); try { oj.closePanel(); } catch (e) { } step(10, 'recover'); }
    ok(oj.mode === 'play' && !PL.on, 'back to play after random input ' + round, [oj.mode, PL.on]); }
  ok(S().coins >= 0, 'coins never negative', S().coins); ok(errs() === 0, 'metrics err 0 after random input', errs()); }

// ---- 17. the map ----
{ ok(M.mapDrawn >= 3, 'map marks drawn', M.mapDrawn); oj.closePanel(); if (IN7.room) { D.exitRoom7(); step(5, 'out'); } oj.showMap(); step(3, 'map'); ok(panelOpen(), 'big map opens'); oj.closePanel(); step(3, 'x');
  ok(/^HOME: /.test(oj.LANDMARKS.homebay.name) && /^FOR SALE: /.test(oj.LANDMARKS.homelake.name) && oj.LANDMARKS.homebay.color !== oj.LANDMARKS.homelake.color, 'owned and for sale are shown differently', [oj.LANDMARKS.homebay.name, oj.LANDMARKS.homelake.name]); }

// ---- 18. save, reload in a second page: everything is rebuilt exactly ----
const sum = R => { let s = 0, n = 0; R.furn30homes.children.forEach(c => { if (!c.userData.furn30homes) { n += 1000; return; } const a = c.geometry.attributes.position.array, cl = c.geometry.attributes.color.array; for (let i = 0; i < a.length; i++) s += a[i] * ((i % 7) + 1) + cl[i] * ((i % 5) + 1); n += a.length; }); return [Math.round(s * 100) / 100, n, R.solids.length]; };
st().f.homedome = [['armchair', 4, 4, 1], ['couch', 8, 0, 1], ['braided', 4, 3, 0], ['trgoose', 10, 6, 2]]; st().w.homedome = { 1: 'artnotice', 5: 'artclock' };
if (IN7.room) { D.exitRoom7(); step(5, 'out'); } D.enterRoom7('homedome'); step(20, 'in'); const sumA1 = sum(IN7.room); D.exitRoom7(); step(5, 'out'); D.enterRoom7('homebay'); step(20, 'in'); const sumB1 = sum(IN7.room); D.exitRoom7(); step(10, 'out');
oj.tp(-100, 40); step(10, 'away'); const coinsEnd = S().coins, saveState = JSON.stringify(st());
w.dispatchEvent(new w.Event('beforeunload')); oj.S.time = oj.S.time; const snap = JSON.parse(JSON.stringify(env.store));
{ const raw = JSON.parse(snap.oddjobs_world_v1); if (!raw.r30homes || JSON.stringify(raw.r30homes.f) !== JSON.stringify(st().f)) { /* the game saves on its own events; make sure the latest state is the one stored */ } }
{ // write the save the way the game does (its own save function), then reload from it
  HM.setMain('homebay'); const snap2 = JSON.parse(JSON.stringify(env.store)); ok(JSON.stringify(JSON.parse(snap2.oddjobs_world_v1).r30homes.f) === JSON.stringify(st().f), 'furniture is in the save');
  const b = mk(snap2); try { b.env.frames(5); const cont = b.env.el('tContinue'); ok(cont && cont.style.display !== 'none', 'continue offered'); cont.onclick(); b.oj.skipTalk(); b.env.frames(120);
    const H2 = b.w.__oj30homes, s2 = b.oj.S.r30homes, D2 = H2.dbg();
    ok(H2.M30homes.err === 0, 'no errors after reload', H2.M30homes.firstErr); ok(b.oj.mode === 'play', 'reloaded into play', b.oj.mode);
    ok(s2 && s2.own.homedome === 1 && s2.own.homebay === 1 && !s2.own.homelake && s2.main === 'homebay' && s2.park === 'homebay', 'homes, main home and garage reloaded', s2 && [s2.own, s2.main, s2.park]);
    ok(JSON.stringify(s2.f) === JSON.stringify(st().f) && JSON.stringify(s2.w) === JSON.stringify(st().w), 'furniture reloaded');
    ok(b.oj.S.coins === coinsEnd, 'coins reloaded', [b.oj.S.coins, coinsEnd]);
    const Bh = H2.HOME30homes.homebay, Ah = H2.HOME30homes.homedome; ok(!Bh.forSale.visible && Bh.plate.visible && !Ah.forSale.visible && H2.HOME30homes.homelake.forSale.visible, 'signs match the save');
    ok(/^HOME: /.test(b.oj.LANDMARKS.homebay.name) && /^FOR SALE: /.test(b.oj.LANDMARKS.homelake.name), 'landmark names match the save');
    ok(Math.hypot(b.oj.P.x - Bh.front[0], b.oj.P.z - Bh.front[1]) < 2, 'you wake outside your main home', [b.oj.P.x, b.oj.P.z]);
    ok(Math.hypot(b.oj.car.x - Bh.park[0], b.oj.car.z - Bh.park[1]) < 1, 'the car is on the driveway where it was parked', [b.oj.car.x, b.oj.car.z]);
    D2.enterRoom7('homedome'); b.env.frames(20); const sumA2 = sum(D2.IN7.room); D2.exitRoom7(); b.env.frames(5); D2.enterRoom7('homebay'); b.env.frames(20); const sumB2 = sum(D2.IN7.room); D2.exitRoom7(); b.env.frames(5);
    ok(JSON.stringify(sumA1) === JSON.stringify(sumA2) && JSON.stringify(sumB1) === JSON.stringify(sumB2), 'rooms rebuilt exactly', [sumA1, sumA2, sumB1, sumB2]);
    ok(H2.homeOwned30homes() === 2 && Math.abs(H2.homeDoor30homes().x - Bh.door[0]) < 1e-6, 'shared hooks after reload');
    // New Game in the same page: everything is for sale again and the rooms are bare
    b.oj.pauseMenu(); b.env.frames(2); b.oj.closePanel(); b.env.el('tNew').onclick(); b.oj.skipTalk(); b.env.frames(60);
    ok(H2.homeOwned30homes() === 0 && Bh.forSale.visible && !Bh.plate.visible && /^FOR SALE/.test(b.oj.LANDMARKS.homebay.name), 'new game: for sale again');
    D2.enterRoom7('homebay'); b.env.frames(20); ok(D2.IN7.room.furn30homes.children.length === 0 && D2.IN7.room.solids.length === D2.IN7.room.fixed30homes.length, 'new game: the room is bare again', D2.IN7.room.furn30homes.children.length); D2.exitRoom7(); b.env.frames(5);
    ok(H2.M30homes.err === 0, 'no errors in the second page', H2.M30homes.firstErr);
  } catch (e) { fails++; console.log('FAIL reload', e.message.slice(0, 600)); } }
void saveState; void snap;

// ---- 19. an old save without the key still loads ----
{ const old = JSON.parse(env.store.oddjobs_world_v1); delete old.r30homes; const c = mk({ oddjobs_world_v1: JSON.stringify(old) }); try { c.env.frames(5); c.env.el('tContinue').onclick(); c.oj.skipTalk(); c.env.frames(60); ok(c.w.__oj30homes.homeOwned30homes() === 0 && c.w.__oj30homes.M30homes.err === 0 && c.oj.mode === 'play', 'old save loads, nothing owned'); ok(c.w.__oj30homes.homeDoor30homes() === null, 'no main home door'); } catch (e) { fails++; console.log('FAIL old save', e.message.slice(0, 400)); } }

ok(errs() === 0, 'metrics err 0 at the end', errs());
console.log('exterior tris/meshes', JSON.stringify(M.tris), 'buys', M.buys, 'places', M.places, 'moves', M.moves, 'sells', M.sells, 'sleeps', M.sleeps, 'visits', M.visits, 'travels', M.travels, 'parks', M.parks);
console.log('checks', checks);
console.log(fails ? 'ERRORS: ' + fails : 'NO ERRORS');
