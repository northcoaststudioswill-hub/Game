import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.stack.split('\n').slice(0, 6).join(' | ')); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60);
const W = env.g.window, O = W.__oj, X = W.__oj8, Z = W.__oj10, log = console.log, PP = () => oj.P;
if (!Z) { log('no __oj10'); process.exit(1); }
X.setTime(12); step(120, 'warm');
log('built', Z.G10.built, 'washes', Z.G10.washes.length, 'parked', Z.G10.parked.map(p => p.H.id + '@' + p.c.x.toFixed(0) + ',' + p.c.z.toFixed(0)).join(' '));
// 1. hitch
oj.S.coins = 200;
const tc = X.TRAFFIC.find(c => !c.rage8 && !c.dead5 && Math.hypot(c.x - O.car.x, c.z - O.car.z) > 30);
const n0 = X.TRAFFIC.length; oj.tp(tc.x + 3, tc.z + 3); PP().x = tc.x + 3; PP().z = tc.z + 3; step(1);
const acts = O.acts().map(a => a.label); log('hitch prompt', acts.filter(l => l.startsWith('HITCH')).length > 0);
const ha = O.acts().find(a => a.label.startsWith('HITCH')); if (ha) ha.go(); step(30, 'hitch');
log('hitched', Z.car === tc, 'onFoot', PP().onFoot, 'traffic', n0, '->', X.TRAFFIC.length, 'walkers', Z.G10.walkers.length, 'def', Z.car.def.name, 'S.car', oj.S.car);
step(600, 'walk'); log('walkers after', Z.G10.walkers.length);
Z.repair(); log("repair hitched ok", Z.car === tc); 
// 2. hidden rides
for (const p of Z.G10.parked.slice()) {
  if (!PP().onFoot) { Z.exit(); }
  step(20); oj.tp(p.c.x + 3.5, p.c.z); PP().onFoot = true; PP().x = p.c.x + 3.5; PP().z = p.c.z; step(2, 'hid tp');
  const a = O.acts().find(a => a.label.startsWith('HOP IN')); log(' ', p.H.id, 'prompt', !!a, 'lab', p.lab.visible);
  if (a) a.go(); step(40, 'hid ' + p.H.id);
}
log('hidden', JSON.stringify(oj.S.hidden10), 'cars', oj.S.cars.join(','), 'car now', Z.car.type);
// 3. heat: chase, then hide behind the Data Center
step(30); oj.tp(-110, -90); step(5); O.chaosRaw(120); step(5); log('chase', oj.HR.chase);
const c = Z.car; c.x = -110; c.z = -160; c.vx = c.vz = 0; PP().x = c.x; PP().z = c.z; oj.HR.cops.forEach((k, i) => { k.x = -110 + i * 4; k.z = -60; });
let lost = 0; for (let i = 0; i < 40 && oj.HR.chase; i++) { oj.HR.cops.forEach((k, j) => { k.x = -110 + j * 4; k.z = -60; k.vx = k.vz = 0; }); step(10, 'heat'); }
log('heat unseen', Z.G10.heat.unseen.toFixed(1), 'lostSight', Z.G10.stats.lostSight, 'chase', oj.HR.chase, 'v', oj.HR.v.toFixed(0));
// 4. wash
oj.S.coins = 100; O.chaosRaw(120); step(5); log('chase2', oj.HR.chase);
const w = Z.G10.washes[0]; c.x = w.W.x - 6; c.z = w.W.z + 2; c.yaw = Math.PI / 2; c.vx = 10; c.vz = 0; const col0 = c.mesh.userData.body.children[0].material.color.getHex();
for (let i = 0; i < 30; i++) { c.vx = 10; c.vz = 0; c.yaw = Math.PI / 2; step(2, 'wash'); }
log('after wash chase', oj.HR.chase, 'coins', oj.S.coins, 'color changed', c.mesh.userData.body.children[0].material.color.getHex() !== col0, 'washes', Z.G10.stats.washes);
oj.S.coins = 5; step(400); O.chaosRaw(120); step(5); w.cool = 0; const v1 = oj.HR.v; c.x = w.W.x - 4; c.z = w.W.z; c.vx = 8; for (let i = 0; i < 20; i++) { c.vx = 8; c.vz = 0; c.yaw = Math.PI / 2; step(2, 'wash2'); }
log('broke wash v', v1.toFixed(0), '->', oj.HR.v.toFixed(0), 'chase', oj.HR.chase);
if (oj.HR.chase) { oj.HR.v = 0; step(10); }
// 5. odd rides
step(30); c.x = -60; c.z = 30; c.vx = c.vz = 0; Z.G10.offerT = 0; step(10, 'offer');
const f = Z.G10.fare; log('fare', f && f.F.name, f && f.F.to);
if (f) { c.x = f.x + 2; c.z = f.z; c.vx = c.vz = 0; step(10, 'pickup'); }
const R = Z.G10.ride; log('ride', R && R.F.name, R && R.t0, R && Math.round(R.dist));
if (R) { const coins = oj.S.coins; c.x = R.tx; c.z = R.tz; c.vx = c.vz = 0; step(5, 'drop'); log('ride done', !Z.G10.ride, 'rides', oj.S.rides10, 'paid', oj.S.coins - coins, 'streak', oj.S.streak10); }
Z.G10.offerT = 0; c.x = 150; c.z = 60; step(10); if (Z.G10.fare) { c.x = Z.G10.fare.x + 2; c.z = Z.G10.fare.z; step(10); }
if (Z.G10.ride) { Z.G10.ride.t = 0.2; step(20, 'fail'); log('ride fail', !Z.G10.ride, 'streak', oj.S.streak10); }
for (let i = 0; i < 4; i++) { Z.G10.offerT = 0; c.x = [-200, 100, 230, -100][i]; c.z = [60, 80, -60, -60][i]; step(10); if (Z.G10.fare) { c.x = Z.G10.fare.x + 2; c.z = Z.G10.fare.z; step(10); } if (Z.G10.ride) { c.x = Z.G10.ride.tx; c.z = Z.G10.ride.tz; step(5); } }
log('rides total', oj.S.rides10, 'offers', Z.G10.stats.offers, 'completion', Z.completion10() + '%');
step(600, 'tail'); log('stats10', JSON.stringify(Z.G10.stats));
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
