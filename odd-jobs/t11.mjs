import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.stack.split('\n').slice(0, 6).join(' | ')); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60);
const W = env.g.window, O = W.__oj, Z = W.__oj10, Y = W.__oj11, log = console.log, PP = () => oj.P;
step(60, 'warm');
// tow calls
oj.tp(-150, 8); step(2); Y.spawnTow(); step(30, 'tow in'); log('in tow', Z.car.type, !PP().onFoot);
Y.T11.offerT = 0; step(5, 'offer'); const K = Y.T11.call; log('tow call', !!K, K && K.w.x.toFixed(0) + ',' + K.w.z.toFixed(0), 'fare offered', !!Z.G10.fare);
oj.skipTalk(); step(2);
if (K) { const c = Z.car; c.x = K.w.x + 4; c.z = K.w.z; c.vx = c.vz = 0; step(5, 'hook'); log('hooked', K.hooked, 'lot', K.lot && K.lot.name);
  c.x = 0; c.z = 0; step(3); log('wreck follows', Math.hypot(K.w.x - c.x, K.w.z - c.z).toFixed(1));
  const coins = oj.S.coins; c.x = K.lot.x; c.z = K.lot.z; c.vx = c.vz = 0; step(5, 'drop'); log('tow done', !Y.T11.call, 'paid', oj.S.coins - coins, 'tows', oj.S.tows11); }
oj.skipTalk(); Y.T11.offerT = 0; step(5); if (Y.T11.call) { Y.T11.call.t = 0.1; step(10, 'towfail'); log('tow fail ended', !Y.T11.call); }
oj.skipTalk();
// citation
oj.S.bonked = 3; oj.S.smashed = 7; log('charges', Y.charges11().join(' | '));
O.chaosRaw(120); step(5); log('chase', oj.HR.chase); env.g.__timeouts.length = 0; Y.bust(); step(10); const tq = env.g.__timeouts.splice(0); tq.forEach(([f]) => { try { f(); } catch (e) { errs.push('timeout: ' + e.message); } }); step(5, 'cite'); log('cite talk', env.el('talk') && env.el('talk').querySelector ? 'shown' : '?'); log('mode after bust', Y.mode, 'cites', oj.S.cites11); oj.skipTalk(); step(5); log('mode', Y.mode);
// card set
const set1 = Y.CARDS.filter(c => c.lvl === 1); const coins2 = oj.S.coins; set1.forEach(c => { if (!oj.S.cards.includes(c.i)) oj.S.cards.push(c.i); }); step(5, 'cards'); log('card sets', JSON.stringify(oj.S.cardSets11), 'reward', oj.S.coins - coins2);
// chatter on a ride
Z.takeCar10 && 0; step(20); oj.skipTalk(); const c = Z.car; c.x = -60; c.z = 30; Z.G10.offerT = 0;
oj.tp(-60, 30); step(2);
log('car type before ride', Z.car.type);
// chatter: hitch-free ride in a normal car
Z.G10.offerT = 0; Y.T11.offerT = 999; const tc = O.TRAFFIC[0]; oj.tp(tc.x + 3, tc.z + 3); PP().onFoot = true; Z.exit(); step(10); PP().x = tc.x + 3; PP().z = tc.z + 3; step(1); Z.hitch10(tc); step(30); oj.skipTalk();
Z.G10.offerT = 0; step(5); const f = Z.G10.fare; log('fare', f && f.F.name); if (f) { Z.car.x = f.x + 2; Z.car.z = f.z; Z.car.vx = Z.car.vz = 0; step(10); }
const R = Z.G10.ride; if (R) { const ch0 = Y.T11.stats.chatter; for (let i = 0; i < 40 && Z.G10.ride; i++) { Z.car.y = i === 5 ? 3 : 0; step(15, 'chat'); } log('chatter lines', Y.T11.stats.chatter - ch0, 'air', R.air11 || 0); if (Z.G10.ride) { Z.car.x = Z.G10.ride.tx; Z.car.z = Z.G10.ride.tz; Z.car.y = 0; step(5); } log('ride end', !Z.G10.ride); }
step(300, 'tail'); log('stats11', JSON.stringify(Y.T11.stats));
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
