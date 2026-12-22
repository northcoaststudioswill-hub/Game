// t29market.mjs: Lamp Market and The Dog Park (src/r29_market.js). Run: OJ_HTML=/home/user/oddjobs/build/market.html node t29market.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const touchMode = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/market.html';
let fails = 0, checks = 0;
const ok = (c, msg, extra) => { checks++; if (!c) { fails++; console.log('FAIL', msg, extra === undefined ? '' : JSON.stringify(extra)); } };
const near = (a, b, e) => Math.abs(a - b) <= e;
function boot(storage, cont) {
  const env = makeEnv(Object.assign(touchMode ? { touch: true } : {}, storage ? { storage } : {}));
  const oj = loadGame(env, HTML), w = env.g.window, X = w.__oj29market;
  env.frames(5); if (cont) env.el('tContinue').onclick(); else env.el('tNew').onclick(); oj.skipTalk(); env.frames(30); oj.skipTalk(); env.frames(5);
  return { env, oj, w, X };
}
const A = boot(); const { env, oj, w, X } = A; const M = X.M29market, doc = w.document;
const press = (code, n = 2) => env.tap(code, n);
const act = () => { if (touchMode) { const b = env.el('bAct'); b.dispatchEvent(new w.Event('touchstart', { bubbles: true, cancelable: true })); env.frames(2); b.dispatchEvent(new w.Event('touchend', { bubbles: true, cancelable: true })); env.frames(1); } else press('KeyE'); };
const actDown = () => { if (touchMode) env.el('bAct').dispatchEvent(new w.Event('touchstart', { bubbles: true, cancelable: true })); else env.key('KeyE', true); };
const actUp = () => { if (touchMode) env.el('bAct').dispatchEvent(new w.Event('touchend', { bubbles: true, cancelable: true })); else env.key('KeyE', false); };
const prompt = () => { const p = env.el('prompt'); return p.classList.contains('hide') ? '' : p.textContent; };
const panelOpen = () => !env.el('panel').classList.contains('hide');
const tp = (x, z, yaw) => { oj.P.x = x; oj.P.z = z; if (yaw !== undefined) oj.P.yaw = yaw; env.frames(3); };
const acts = () => oj.acts().map(a => a.label);
const run = n => { for (let i = 0; i < n; i += 10) { env.frames(10); if (oj.mode === 'talk') oj.skipTalk(); } }; // long waits: the town may start a conversation of its own

// ---- 0. built, metrics, budgets ----
ok(M.err === 0, 'no errors at load', M.firstErr); ok(M.built === 2, 'both places built', M.built);
const triM = M.tris.market, triD = M.tris.dog;
ok(triM > 3000 && triM < 12000, 'market triangles under 12k', triM); ok(triD > 3000 && triD < 12000, 'dog park triangles under 12k', triD);
ok(M.draws.market <= 8 && M.draws.dog <= 8, 'draw calls', M.draws);
const LM = oj.LANDMARKS;
ok(LM.lampmarket && LM.lampmarket.name === 'Lamp Market' && LM.lampmarket.side === 'MB' && LM.lampmarket.x === -5 && LM.lampmarket.z === -27 && LM.lampmarket.door && LM.lampmarket.label, 'lampmarket landmark');
ok(LM.dogpark && LM.dogpark.name === 'The Dog Park' && LM.dogpark.side === 'PL' && LM.dogpark.x === 300 && LM.dogpark.z === -49 && LM.dogpark.door && LM.dogpark.label, 'dogpark landmark');
ok(M.mapDrawn >= 1, 'drawn on the map image', M.mapDrawn);
oj.pauseMenu(); oj.showMap(); ok(panelOpen() && /MAP/.test(env.el('pcard').innerHTML), 'big map opens'); env.el('pB').onclick(); oj.closePanel(); env.frames(2);
ok(X.zone(-5, -27) === 'Lamp Market' && X.zone(300, -46) === 'The Dog Park' && X.zone(-215, -8) !== 'Lamp Market', 'zone names');

// ---- 1. collision: inside the reserved rectangles, off roads and sidewalks, nobody trapped ----
const mine = oj.COLL.filter(c => c.r29market), mineC = oj.CIRC.filter(c => c.r29market);
ok(mine.length >= 12 && mineC.length >= 10, 'collision registered', [mine.length, mineC.length]);
const inRect = (x, z, r) => (x >= -20 - r && x <= 10 + r && z >= -40 - r && z <= -14 + r) || (x >= 280 - r && x <= 320 + r && z >= -64 - r && z <= -34 + r);
ok(mine.every(c => inRect(c.x0, c.z0, 0.01) && inRect(c.x1, c.z1, 0.01)), 'boxes inside the reserved sites', mine.filter(c => !(inRect(c.x0, c.z0, 0.01) && inRect(c.x1, c.z1, 0.01))));
ok(mineC.every(c => inRect(c.x, c.z, -c.r + 0.01)), 'circles inside the reserved sites', mineC.filter(c => !inRect(c.x, c.z, -c.r + 0.01)));
const walk = 6 + 0.2 + 4.6; // road half width + kerb + sidewalk
ok(mine.every(c => c.z1 < -walk - 0.5 || c.x0 > 100) && mine.every(c => c.x0 > 270 + walk + 0.5 || c.x1 < 100), 'boxes clear of the gate road and the x=270 road sidewalks');
ok(mineC.every(c => (c.x < 100 ? c.z + c.r < -walk - 0.5 : c.x - c.r > 270 + walk + 0.5)), 'circles clear of sidewalks');
// flood fill: from each place a body of radius r reaches the road
function reach(sx, sz, tx, tz, r, box) {
  const s = 0.5, nx = Math.round((box[1] - box[0]) / s), nz = Math.round((box[3] - box[2]) / s), seen = new Uint8Array(nx * nz);
  const blocked = (x, z) => { for (const c of oj.COLL) { if (x + r < c.x0 || x - r > c.x1 || z + r < c.z0 || z - r > c.z1) continue; const cx = Math.max(c.x0, Math.min(x, c.x1)), cz = Math.max(c.z0, Math.min(z, c.z1)); if (Math.hypot(x - cx, z - cz) < r) return true; }
    for (const c of oj.CIRC) if (Math.hypot(x - c.x, z - c.z) < r + c.r) return true; return false; };
  const q = [[Math.round((sx - box[0]) / s), Math.round((sz - box[2]) / s)]]; seen[q[0][1] * nx + q[0][0]] = 1; if (blocked(sx, sz)) return 'start blocked';
  while (q.length) { const [i, j] = q.pop(), x = box[0] + i * s, z = box[2] + j * s; if (Math.hypot(x - tx, z - tz) < 1) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz || seen[b * nx + a]) continue; seen[b * nx + a] = 1; if (!blocked(box[0] + a * s, box[2] + b * s)) q.push([a, b]); } }
  return false;
}
const mbox = [-40, 30, -60, 6], dbox = [262, 340, -84, -10];
ok(reach(-5, -24, -5, 0, 0.5, mbox) === true, 'walker gets from the market to the road');
ok(reach(-5, -24, -5, 0, 2.4, mbox) === true, 'the widest car gets out of the market', reach(-5, -24, -5, 0, 2.4, mbox));
ok(reach(-10, -30, -5, 0, 2.4, mbox) === true, 'car out of the market from between the stalls');
ok(reach(300, -47, 270, -46, 0.5, dbox) === true, 'walker gets from the dog park to the road');
ok(reach(300, -47, 270, -46, 2.4, dbox) === true, 'the widest car gets out of the dog park', reach(300, -47, 270, -46, 2.4, dbox));
ok(reach(315, -40, 270, -20, 2.4, dbox) === true, 'car out of the far corner of the dog park');
for (const st of X.STALLS29market) ok(reach(st.fx, st.fz, -5, 0, 0.5, mbox) === true, 'stall front reachable ' + st.id);
ok(reach(X.DP29market.bin[0], X.DP29market.bin[1] + 1.3, 270, -46, 0.5, dbox) === true, 'ball bin reachable');
// the things that were there before are still there
ok(oj.DRONES.some(d => near(d.x, 292, 0.1) && near(d.z, -40, 0.1)), 'drone at (292,-40) untouched');
ok(oj.PROPS.some(p => p.type === 'lamp' && near(p.x, 277, 0.1)) && oj.PROPS.some(p => p.type === 'fence' && near(p.x, 280.1, 0.2)), 'street lamp and fence prop untouched');
ok(oj.T5.portas.some(p => near(p.x, 8, 2) && near(p.z, -30, 2)), 'the porta-john in the market corner is still there');
// scenery sits on the ground
const gH = w.__oj21.gH21;
{ const g = X.DP29market.meshes.solid.geometry, pa = g.attributes.position; let low = 0, n = 0; for (let i = 0; i < pa.count; i += 7) { const d = pa.getY(i) - gH(pa.getX(i), pa.getZ(i)); if (d < -0.25) low++; n++; } ok(low === 0, 'dog park scenery follows the ground (nothing buried)', [low, n]);
  g.computeBoundingBox(); ok(g.boundingBox.max.y - gH(300, -49) < 6, 'nothing floating high'); }
ok(gH(-5, -27) === 0, 'market ground flat');

// ---- 2. walk into the market on foot, with the real controls ----
tp(-5, -9.5, Math.PI); if (w.__oj28anim) env.frames(5);
{ const z0 = oj.P.z; env.key('KeyW', true); env.frames(150); env.key('KeyW', false); env.frames(5);
  ok(oj.P.z < z0 - 6 && oj.P.z > -40, 'walked north into the market', [z0, oj.P.z]); ok(env.el('where').textContent === 'Lamp Market' || X.zone(oj.P.x, oj.P.z) === 'Lamp Market', 'HUD says Lamp Market', [oj.P.x, oj.P.z]); }

// ---- 3. stalls: prompt, panel, buying, effects ----
const D = () => X.st(); oj.S.coins = 1000;
const stall = id => X.STALLS29market.findIndex(s => s.id === id);
const openStall = id => { const st = X.STALLS29market[stall(id)]; tp(st.fx, st.fz); ok(prompt().includes(st.name), 'prompt at ' + id, prompt()); act(); ok(panelOpen() && oj.mode === 'menu' && env.el('pcard').innerHTML.includes(st.name), 'panel opened at ' + id); };
const btn = id => doc.querySelector('[data-b29="' + id + '"]');
openStall('candles');
ok([...doc.querySelectorAll('#pcard button')].every(b => b.id === 'pClose' || /min-height:\s*44px/.test(b.getAttribute('style') || '')), 'row buttons at least 44 px tall');
ok(doc.querySelectorAll('#pcard button, #pcard .btn').length >= 3, 'buttons for the pad cursor');
{ const c0 = oj.S.coins; btn('candle').click(); ok(oj.S.coins === c0 - 10 && D().gifts.candle === 1 && D().stock.candle === 2, 'bought a candle', [oj.S.coins, D().gifts, D().stock]); ok(panelOpen(), 'panel redrawn after buying');
  btn('candle').click(); btn('candle').click(); ok(D().stock.candle === 0 && btn('candle').disabled && /SOLD OUT/.test(btn('candle').textContent), 'candles sell out'); const c1 = oj.S.coins; btn('candle').click(); ok(oj.S.coins === c1 && D().gifts.candle === 3, 'cannot buy when sold out');
  btn('shade').click(); ok(D().gifts.shade === 1 && D().stock.shade === 0, 'lampshade bought'); }
press('Escape'); ok(!panelOpen() && oj.mode === 'play', 'Escape closes the stall');
openStall('jam'); btn('jam').click(); ok(D().gifts.jam === 1, 'jam bought');
ok(w.__oj29market.giftCount29market() === 5, 'gift count', w.__oj29market.giftCount29market());
env.el('pClose').click(); ok(!panelOpen() && oj.mode === 'play', 'CLOSE closes the stall'); env.frames(2);
// gifts hook
{ const g1 = X.giftTake29market(); ok(g1 && g1.name === 'Second-Best Lampshade' && g1.value === 35, 'giftTake gives the best gift first', g1); const g2 = X.giftTake29market('candle'); ok(g2 && g2.value === 10 && D().gifts.candle === 2, 'giftTake by id');
  let n = 0; while (X.giftTake29market()) n++; ok(n === 3 && X.giftCount29market() === 0 && X.giftTake29market() === null, 'bag empties, then null', n); }
// pepper: faster on foot
const runDist = () => { tp(-70, 6, Math.PI / 2); const x0 = oj.P.x, z0 = oj.P.z; env.key('KeyD', true); env.frames(60); env.key('KeyD', false); env.frames(2); return Math.hypot(oj.P.x - x0, oj.P.z - z0); };
const dPlain = runDist();
openStall('jam'); btn('pepper').click(); ok(D().boost > 40 && D().stock.pepper === 2, 'pepper eaten', D().boost); ok(btn('pepper').disabled, 'no second pepper while it burns'); press('Escape');
const dFast = runDist(); ok(dPlain > 2 && dFast > dPlain * 1.3, 'pepper makes you faster on foot', [dPlain, dFast]);
D().boost = 0.2; env.frames(40); ok(D().boost === 0, 'pepper wears off'); const dAfter = runDist(); ok(near(dAfter, dPlain, dPlain * 0.1), 'back to normal speed', [dPlain, dAfter]);
// fritter: repairs the car
openStall('fry'); ok(btn('fritter').disabled, 'no fritter for a healthy car'); press('Escape');
oj.car.hp = 50; openStall('fry'); btn('fritter').click(); ok(oj.car.hp === 75, 'fritter repairs 25', oj.car.hp); oj.car.hp = 90; X.buy('fritter'); ok(oj.car.hp === 100, 'repair capped at 100'); press('Escape');
// roof lamps: cosmetic, on the car, saved
openStall('lamps'); btn('rooflamp').click();
const lampOn = () => { let g = null; oj.car.mesh.traverse(o => { if (o.userData.lamp29market && o.type === 'Group') g = o; }); return g; };
ok(D().lamps.includes('rooflamp') && D().lamp === 'rooflamp' && lampOn(), 'roof lamp bought and fitted'); ok(lampOn().position.y > 0.8 && lampOn().position.y < 3.5, 'lamp sits on the roof', lampOn().position.y);
{ const b = doc.querySelector('[data-l29="rooflamp"]'); ok(b && /TAKE OFF/.test(b.textContent), 'owned lamp shows TAKE OFF'); b.click(); ok(D().lamp === '' && !lampOn(), 'lamp taken off'); doc.querySelector('[data-l29="rooflamp"]').click(); ok(D().lamp === 'rooflamp' && lampOn(), 'lamp put back on'); }
btn('roofred').click(); ok(D().lamp === 'roofred' && D().lamps.length === 2 && lampOn(), 'paper lantern bought, replaces the other'); ok(!btn('roofred'), 'no second paper lantern'); press('Escape');
oj.carShop('garage'); { const b = doc.querySelector('[data-use]'); if (b) b.click(); else oj.closePanel(); } env.frames(40); ok(lampOn(), 'lamp follows you to a newly called car'); if (!oj.P.onFoot) { env.tap('KeyE'); env.frames(90); } oj.closePanel(); env.frames(5);
// washer: 40% off the next bust fine
openStall('luck'); btn('washer').click(); ok(D().charms === 1, 'washer bought'); press('Escape');
{ oj.S.coins = 500; const b0 = oj.S.busts; X.endChase(true); ok(oj.S.busts === b0 + 1 && oj.S.coins === 470 && D().charms === 0, 'washer took 40% off the $50 fine', [oj.S.coins, D().charms]); X.endChase(true); ok(oj.S.coins === 420, 'next fine is full price', oj.S.coins); oj.skipTalk(); env.frames(5);
  D().charms = 1; ok(X.fineCut29market(30) === 18 && D().charms === 0 && X.fineCut29market(30) === 30, 'fineCut hook'); }
// treats
openStall('treats'); btn('treats').click(); btn('treats').click(); ok(D().treats === 2 && D().stock.treats === 2, 'treats bought'); press('Escape');
// poor
oj.S.coins = 3; openStall('treats'); ok(btn('treats').disabled, 'cannot afford: disabled'); ok(X.buy('treats') === false && oj.S.coins === 3, 'buy refused without coins'); press('Escape'); oj.S.coins = 300;
// unstaffed stall still sells (the jar)
{ const i = X.STALLS29market.findIndex(s => !s.staffed); if (i >= 0) { X.stallPanel(i); ok(/jar/.test(env.el('pcard').innerHTML), 'unstaffed stall has the jar'); oj.closePanel(); } }
// restock at midnight
ok(D().stock.candle === 0, 'candles still sold out'); { const d0 = D().day; oj.setClock(23.97); run(400); ok(D().day === d0 + 1 && D().stock.candle === 3 && D().stock.shade === 1, 'restocked after midnight', [D().day, D().stock]); }
// night: the lamps glow (existing day/night), no new lights
{ let lights = 0; oj.world.parent.traverse(o => { if (o.isLight && o.castShadow) lights++; }); oj.setClock(1); run(20); const la = X.MK29market.meshes.la.material, lb = X.MK29market.meshes.lb.material; ok(la.emissiveIntensity > 1 && lb.emissiveIntensity > 0.9, 'lamps glow at night', [la.emissiveIntensity, lb.emissiveIntensity]);
  oj.setClock(13); run(20); ok(la.emissiveIntensity < 0.1 && lb.emissiveIntensity < 0.4, 'lamps off by day', [la.emissiveIntensity, lb.emissiveIntensity]); ok(lights <= 1, 'no new shadow lights', lights); }
// people: stallholders and browsers are vignette people; browsers stroll
{ const vs = oj.VIG.filter(v => v.r29market); ok(vs.length >= 4 && M.people >= 4, 'vignette people added', [vs.length, M.people]);
  tp(-5, -18); const k = X.MK29market.walkers[0].k; let path = 0, lx = k.x, lz = k.z, inside = true; tp(-8, -17); for (let i = 0; i < 150; i++) { run(10); path += Math.hypot(k.x - lx, k.z - lz); lx = k.x; lz = k.z; if (!(k.x > -20 && k.x < 10 && k.z > -40 && k.z < -14)) inside = false; } ok(path > 4 && inside, 'a browser strolled inside the market', [path, k.x, k.z]); ok(near(k.r.root.position.x, k.x, 0.01) && k.home[0] === k.x, 'browser rig follows'); }
// not offered during a mission or a chase
{ tp(X.STALLS29market[0].fx, X.STALLS29market[0].fz); ok(acts().some(l => /LAMP MARKET/.test(l)), 'stall offered in free roam'); oj.startMission(0); oj.skipTalk(); env.frames(10); ok(oj.MS && !acts().some(l => /LAMP MARKET|DOG PARK|PET:/.test(l)), 'nothing of mine offered during a mission'); oj.win(); oj.skipTalk(); env.frames(30); oj.skipTalk(); oj.closePanel(); env.frames(10); oj.skipTalk();
  if (oj.MS) { ok(false, 'mission still running'); } if (!oj.P.onFoot) { env.tap('KeyE'); env.frames(100); } }

// ---- 4. the dog park ----
oj.closePanel(); oj.skipTalk(); env.frames(5);
const K = X.DP29market, F = X.FT29market;
tp(281, -46, Math.PI / 2);
{ env.key('KeyW', true); env.frames(120); env.key('KeyW', false); env.frames(3); ok(oj.P.x > 285 && near(oj.P.z, -46, 3), 'walked in through the west gate', [oj.P.x, oj.P.z]); ok(near(oj.P.y, gH(oj.P.x, oj.P.z), 0.2), 'player on the ground'); }
ok(K.dogs.length === 3 && K.dogs.every(d => d.rig.root.visible), 'three dogs out');
{ const p0 = K.dogs.map(d => [d.x, d.z]); K.dogs.forEach(d => { d.wait = 0; }); tp(316, -38); run(500); const moved = K.dogs.filter((d, i) => Math.hypot(d.x - p0[i][0], d.z - p0[i][1]) > 1).length; ok(moved >= 2, 'dogs run about', moved);
  ok(K.dogs.every(d => X.inField(d.x, d.z, 0.5)), 'dogs stay inside the fence', K.dogs.map(d => [d.x, d.z])); ok(K.dogs.every(d => near(d.rig.root.position.y, gH(d.x, d.z), 0.4)), 'dogs stand on the slope', K.dogs.map(d => [d.rig.root.position.y, gH(d.x, d.z)])); }
// they react: with treats in the bag they come to you
{ ok(D().treats === 2, 'still two treats'); tp(300, -46); K.dogs.forEach(d => { d.st = 'idle'; d.wait = 99; d.x = 304; d.z = -46 + Math.random(); }); run(150); ok(K.dogs.every(d => Math.hypot(d.x - oj.P.x, d.z - oj.P.z) < 3.2), 'dogs come over for treats', K.dogs.map(d => Math.hypot(d.x - oj.P.x, d.z - oj.P.z)));
  ok(acts().some(l => /^PET: (GRAVY|PERMIT|TEMPORARY)/.test(l)), 'a dog can be petted', acts()); const d = K.dogs[0]; oj.P.x = d.x + 0.5; oj.P.z = d.z; env.frames(2); ok(/PET: /.test(prompt()), 'pet prompt', prompt()); act(); env.frames(3); ok(d.hop > 0 || K.dogs.some(q => q.hop > 0), 'the dog hops when petted'); env.frames(200); }
// fetch: start at the bin
const startFetch = () => { tp(K.bin[0], K.bin[1] + 1.6, Math.PI / 2); ok(/DOG PARK: PLAY FETCH/.test(prompt()), 'fetch prompt at the bin', prompt()); act(); env.frames(2); };
const throwBall = (hold, yaw) => { if (yaw !== undefined) oj.P.yaw = yaw; env.frames(2); ok(/HOLD TO THROW/.test(prompt()), 'throw prompt', prompt()); actDown(); env.frames(hold); actUp(); env.frames(3); };
startFetch(); ok(F.on && F.t > 49 && F.t <= 50 && D().treats === 1, 'round started, treats gave +10 s', [F.on, F.t, D().treats]);
ok(!env.el('gig').classList.contains('hide') && env.el('gigname').textContent === 'FETCH' && /Points: 0/.test(env.el('gigobj').textContent), 'fetch HUD shown', env.el('gigobj').textContent);
ok(F.ball.visible, 'ball in hand');
// aim with the stick while charging: position locked, facing turns
{ oj.P.yaw = Math.PI / 2; env.frames(2); const x0 = oj.P.x, z0 = oj.P.z; actDown(); env.frames(4); ok(F.ph === 'charge' && F.arrow.visible, 'charging shows the aim arrow', F.ph); env.key('KeyD', true); env.frames(14); env.key('KeyD', false); ok(near(oj.P.x, x0, 0.01) && near(oj.P.z, z0, 0.01), 'feet stay put while aiming', [oj.P.x - x0, oj.P.z - z0]); ok(Math.abs(oj.P.yaw - Math.PI / 2) > 0.1, 'stick turns the aim', oj.P.yaw);
  ok(F.pw > 0.2 && !env.el('gigmeter').classList.contains('hide'), 'power meter fills', F.pw); oj.P.yaw = Math.PI / 2; env.frames(22); actUp(); env.frames(2); ok(F.ph === 'fly' && F.d > 15 && M.throws === 1, 'thrown on release, held long = far', [F.ph, F.d]); }
{ let n = 0; while (F.ph !== 'ready' && n++ < 900) env.frames(1); ok(F.ph === 'ready' && F.catches === 1 && F.score >= 2, 'a dog brought it back, long throw scores more', [F.ph, F.catches, F.score, n]); }
// a short tap is a short throw worth 1
{ const s0 = F.score; throwBall(1, Math.PI / 2); ok(F.ph === 'fly' && F.d < 9, 'tap = short throw', F.d); let n = 0; while (F.ph !== 'ready' && n++ < 900) env.frames(1); ok(F.score === s0 + 1, 'short throw scores 1', [s0, F.score]); }
// over the fence: no points
{ const s0 = F.score; tp(286, -50); throwBall(70, -Math.PI / 2); let n = 0; while (F.ph === 'fly' && n++ < 300) env.frames(1); ok(F.ph === 'lost' && M.lost === 1 && F.score === s0, 'over the fence scores nothing', [F.ph, F.score]); env.frames(140); ok(F.ph === 'ready', 'a new ball arrives'); }
// run the clock out: paid, best saved
{ const c0 = oj.S.coins, sc = F.score; F.t = 0.2; env.frames(30); ok(!F.on && F.last && F.last.done && F.last.score === sc && D().best === sc && D().rounds === 1, 'round over, best saved', [F.last, D().best]); ok(oj.S.coins === c0 + F.last.pay && F.last.pay === sc + 5, 'paid a few coins (+5 for a best)', [oj.S.coins - c0, F.last.pay]);
  ok(env.el('gig').classList.contains('hide') && !F.ball.visible && !F.arrow.visible, 'HUD and props put away'); }
// a round with no catches pays nothing (the losing case), and does not beat the best
{ startFetch(); ok(F.on && near(F.t, 50, 0.2), 'second round (last treat)', F.t); const c0 = oj.S.coins, b0 = D().best; F.t = 0.2; env.frames(30); ok(!F.on && F.last.score === 0 && F.last.pay === 0 && oj.S.coins === c0 && D().best === b0, 'no catches: no pay', F.last); ok(/BEST/.test(acts().find(l => /PLAY FETCH/.test(l)) || ''), 'best shown at the bin'); }
// a third round has no treats: 40 s; walking out of the park calls it off
{ startFetch(); ok(F.on && near(F.t, 40, 0.2) && D().treats === 0, 'plain round is 40 s', F.t); tp(250, -46); env.frames(3); ok(!F.on && F.last && !F.last.done, 'leaving the park ends the round'); }
// a mission starting ends the round; nothing offered meanwhile
{ startFetch(); ok(F.on, 'round on'); oj.startMission(0); oj.skipTalk(); env.frames(5); ok(!F.on && oj.MS, 'mission start ends fetch'); ok(!env.el('gig').classList.contains('hide'), 'mission HUD kept'); tp(K.bin[0], K.bin[1] + 1.6); ok(!acts().some(l => /FETCH|PET:/.test(l)) && X.fetchStart() === false, 'no fetch during a mission'); oj.win(); oj.skipTalk(); env.frames(30); oj.skipTalk(); oj.closePanel(); env.frames(10); oj.skipTalk(); if (!oj.P.onFoot) { env.tap('KeyE'); env.frames(100); } }
// not during a chase
{ tp(K.bin[0], K.bin[1] + 1.6); oj.HR.chase = true; ok(!acts().some(l => /FETCH|LAMP MARKET/.test(l)) && X.fetchStart() === false, 'no fetch during a chase'); oj.HR.chase = false; }
// pad: Y held charges
{ const mk = () => ({ connected: true, id: 'Xbox Test', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  oj.closePanel(); oj.skipTalk(); tp(K.bin[0], K.bin[1] + 1.6, Math.PI / 2); const gp = mk(); env.pads = [gp]; env.frames(3);
  gp.buttons[3] = { pressed: true, value: 1 }; env.frames(2); gp.buttons[3] = { pressed: false, value: 0 }; env.frames(3); ok(F.on, 'pad Y starts fetch at the bin', prompt());
  oj.P.yaw = Math.PI / 2; env.frames(2); gp.buttons[3] = { pressed: true, value: 1 }; env.frames(30); ok(F.ph === 'charge' && F.pw > 0.3, 'pad Y held charges', [F.ph, F.pw]); gp.buttons[3] = { pressed: false, value: 0 }; env.frames(3); ok(F.ph === 'fly', 'pad release throws', F.ph);
  X.fetchEnd(false, 'test'); ok(!F.on, 'round called off');
  // pad in the shop: B closes
  const st = X.STALLS29market[0]; tp(st.fx, st.fz); gp.buttons[3] = { pressed: true, value: 1 }; env.frames(2); gp.buttons[3] = { pressed: false, value: 0 }; env.frames(3); ok(panelOpen(), 'pad Y opens a stall'); ok(!!doc.querySelector('#pcard .sel, #pcard button'), 'pad has buttons to walk');
  gp.buttons[1] = { pressed: true, value: 1 }; env.frames(2); gp.buttons[1] = { pressed: false, value: 0 }; env.frames(3); ok(!panelOpen() && oj.mode === 'play', 'pad B closes the stall'); env.pads = []; env.frames(5); }

// ---- 5. Louie ----
{ const L = X.LOU29market, n = oj.NPCS.louie; oj.closePanel(); oj.skipTalk(); ok(L.visits >= 0 && L.home && near(L.home[0], 115, 0.01) && near(L.home[1], 19, 0.01), 'his home spot is remembered', L.home); X.louieHome(); const v0 = L.visits;
  ok(L.at === 'home' && near(n.x, 115, 4) && near(n.z, 19, 4), 'Louie starts at home', [n.x, n.z]);
  tp(112, 12); L.t = 0; run(400); ok(L.at === 'home' && near(n.x, 115, 4.5), 'he never leaves while you are near his home', [n.x, n.z]);
  tp(300, -46); L.t = 0; run(400); ok(L.at === 'home', 'he does not pop in while you stand in the park');
  tp(-215, -8); L.t = 0; run(300); ok(L.at === 'park' && near(n.x, L.spot[0], 4) && near(n.z, L.spot[1], 4) && L.visits === v0 + 1, 'with you far away, he goes to the park', [L.at, n.x, n.z]);
  ok(oj.NPCS.louie === n && Object.keys(oj.NPCS).filter(k => k === 'louie').length === 1, 'still one Louie');
  tp(292, -46); run(120); ok(L.at === 'park' && n.rig.root.visible && near(n.rig.root.position.y, gH(n.x, n.z), 0.15), 'he is there when you arrive, standing on the ground', [n.rig.root.position.y, gH(n.x, n.z)]);
  ok(X.inField(n.x, n.z, 0.3), 'inside the fence'); ok(acts().includes('PET: LOUIE'), 'PET: LOUIE offered', acts());
  oj.P.x = n.x + 1; oj.P.z = n.z; env.frames(3); if (/PET: LOUIE/.test(prompt())) act(); else X.louiePet(); ok(oj.mode === 'talk' && L.pets === 1, 'petting Louie talks', oj.mode); oj.skipTalk(); env.frames(5);
  L.t = 0; run(200); ok(L.at === 'park', 'he stays while you are with him');
  // a mission starts: he is home at once, and the mission runs
  oj.setChapter(2); oj.skipTalk(); oj.closePanel(); env.frames(20); oj.skipTalk();
  const ms = oj.LV().missions, li = ms.findIndex(m => m.id === 'louie'); ok(li >= 0, 'the Louie mission exists in chapter 2', ms.map(m => m.id));
  L.t = 0; tp(-215, -8); run(300); const wasPark = L.at === 'park';
  oj.startMission(li); ok(L.at === 'home' && near(n.x, L.home[0], 0.01) && near(n.z, L.home[1], 0.01) && n.rig.root.position.y === 0, 'mission start sends him home', [wasPark, L.at, n.x, n.z]);
  oj.skipTalk(); env.frames(120); ok(!!oj.MS && L.at === 'home', 'the Louie mission runs with him at home'); L.t = 0; env.frames(200); ok(L.at === 'home', 'he does not leave during a mission'); oj.win(); oj.skipTalk(); env.frames(30); oj.skipTalk(); oj.closePanel(); env.frames(10); oj.skipTalk(); if (!oj.P.onFoot) { env.tap('KeyE'); env.frames(100); }
  // when he is the next mission giver he stays home
  oj.S.mDone = li; L.t = 0; tp(-215, -8); run(300); ok(L.at === 'home', 'he stays home when he has the next job to hand out', L.at);
  oj.S.mDone = Math.min(ms.length, li + 1) === li ? li : (ms[li + 1] && ms[li + 1].giver === 'louie' ? li + 2 : li + 1);
  // he comes home when you head for his house
  L.t = 0; tp(-215, -8); run(300); if (L.at === 'park') { tp(60, 20); env.frames(30); ok(L.at === 'home' && near(n.x, L.home[0], 0.5), 'he is home before you get there', [L.at, n.x]); } else ok(true, 'skip');
  // his zoomies gag still works at home
  const gag = oj.GAGS.find(g => g.name === 'Scratch Louie'); if (gag) { tp(116, 22); gag.run(); oj.skipTalk(); env.frames(60); ok(L.at === 'home', 'zoomies gag fine'); env.frames(300); }
}

// ---- 6. the phone merge leaves the places intact, moving things are not merged ----
run(600);
{ const P28 = w.__oj28phone; if (P28) { ok(P28.M28phone.err === 0, 'phone merge no errors', P28.M28phone.firstErr);
    ok(K.dogs.every(d => { let m = false; d.rig.root.traverse(o => { if (o._mg28) m = true; }); return !m; }), 'dogs are not merged away');
    for (const key of ['solid', 'thin', 'la', 'signs']) for (const Pl of [X.MK29market, K]) { const m = Pl.meshes[key]; ok(m && m.parent && m.visible, 'mesh ' + key + ' still in the scene'); } } }
ok(M.err === 0, 'no errors after everything', M.firstErr);

// ---- 7. save, reload in a second env ----
oj.closePanel(); oj.skipTalk(); const snap = JSON.parse(JSON.stringify(D())); w.__oj.S.coins = 77; tp(-215, -8); oj.pauseMenu(); env.frames(2); oj.closePanel();
{ const b = doc.getElementById('mQuit'); void b; }
// save through the game's own save (buying saves; force one more through a purchase-free path)
X.lampToggle('roofred'); X.lampToggle('roofred'); ok(D().lamp === 'roofred', 'lantern on before saving');
const saved = JSON.parse(env.store.oddjobs_world_v1); ok(saved.r29market && saved.r29market.best === snap.best && saved.r29market.lamp === 'roofred' && saved.r29market.lamps.length === 2, 'saved under S.r29market', saved.r29market);
ok(Object.keys(saved).filter(k => /29market/.test(k)).length === 1, 'exactly one new key on S');
const Bv = boot(env.store, true);
{ const D2 = Bv.X.st(); ok(D2.best === snap.best && D2.best > 0 && D2.rounds === snap.rounds && D2.lamp === 'roofred' && D2.lamps.length === 2 && D2.stock.pepper === snap.stock.pepper && D2.day === snap.day, 'reloaded: best, lamps, stock', D2);
  Bv.env.frames(60); let g = null; Bv.oj.car.mesh.traverse(o => { if (o.userData.lamp29market && o.type === 'Group') g = o; }); ok(!!g, 'lantern back on the car after reload');
  ok(Bv.X.M29market.err === 0, 'second env no errors', Bv.X.M29market.firstErr);
  const st = Bv.X.STALLS29market[0]; Bv.oj.P.x = st.fx; Bv.oj.P.z = st.fz; Bv.env.frames(3); ok(Bv.oj.acts().some(a => /SORRY CANDLES/.test(a.label)), 'stalls work after reload'); }
// an old save without the key: created lazily
{ const old = JSON.parse(env.store.oddjobs_world_v1); delete old.r29market; const store = { oddjobs_world_v1: JSON.stringify(old) }; const C = boot(store, true); ok(C.oj.S.r29market && C.X.st().best === 0 && C.X.st().stock.candle === 3 && C.X.giftCount29market() === 0, 'old save: state made lazily'); C.env.frames(120); ok(C.X.M29market.err === 0, 'old save runs clean'); }
// New Game wipes it
{ const C = boot(Object.assign({}, env.store), false); ok(C.X.st().best === 0 && C.X.st().lamps.length === 0, 'New Game starts clean'); }

// the desktop head count (4 stallholders, 2 browsers, 2 owners): the harness always looks like a touch screen, so a storage switch asks for it
{ const C = boot({ oj29market_full: '1' }, false); ok(C.X.M29market.people === 8 && C.X.MK29market.walkers.length === 2 && C.X.STALLS29market.filter(s => s.staffed).length === 4 && C.X.M29market.err === 0, 'desktop population', C.X.M29market.people);
  C.oj.P.x = -8; C.oj.P.z = -17; for (let i = 0; i < 60; i++) { C.env.frames(10); if (C.oj.mode === 'talk') C.oj.skipTalk(); } ok(C.X.M29market.err === 0, 'desktop population runs clean', C.X.M29market.firstErr); }

console.log('checks', checks, 'fails', fails, 'tris', JSON.stringify(M.tris), 'draws', JSON.stringify(M.draws), 'people', M.people, 'mode', touchMode ? 'touch' : 'desktop');
console.log(JSON.stringify({ buys: M.buys, rounds: M.rounds, throws: M.throws, catches: M.catches, lost: M.lost, charmUsed: M.charmUsed, louieHops: M.louieHops, lampFits: M.lampFits, restocks: M.restocks, err: M.err }));
if (fails || M.err) { console.log('FAILED', fails); process.exit(1); }
console.log('NO ERRORS');
