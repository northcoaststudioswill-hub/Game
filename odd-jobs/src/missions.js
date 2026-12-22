// ===== missions.js: Level 1 (Mistake Bay, starring Zeke) =====
CAST.volt = { name: 'VOLT', col: '#f06828', look: { top: 0xf06828, bot: 0x2a2a2a, hat: 'cap', hatc: 0x111111 } };
const L1_DRONES = [[-250, -70], [-150, -120], [-60, -40], [-80, 90], [-240, 90], [-170, 40], [-200, -140], [-100, 140], [-280, -40], [-30, 30]];
const L1_CARDS = [
  { x: -250, z: -120, title: 'THE DOME', text: 'Day 1468 under the Dome. It was supposed to come down in March. The signs say THIS DOME IS TEMPORARY.' },
  { x: -232, z: -52, title: 'PATCH 0.47', text: 'Pushed from Zeke\'s garage at 3:04 A.M. "Shipped it." It met Lil Cache\'s button in the middle of town.' },
  { x: -130, z: -126, title: 'ONE BUTTON', text: 'Lil Cache pressed one button. ONE. Everybody is so dramatic. (She meant to.)' },
  { x: -88, z: 66, title: 'TWO STARS', text: 'Vern reviews everything on the backs of receipts. He once gave Gary five stars. In private. He will deny it.' },
  { x: -245, z: 82, title: 'THE SWEAR JAR', text: 'Five dollars a swear, straight into June\'s wedding fund. Wedding dates picked: 0. (Monday.)' },
  { x: -232, z: 130, title: 'MEAT', text: 'Mort sells minutes off a crate and grows them in his garden. He knows how it ends. He calls you meat.' },
  { x: -306, z: 10, title: 'NOT PICTURED', text: 'Diane is never seen. She leaves notes and cans. She pays half the rent. She is real.' },
];
const BOOTH_POS = [[-140, 13, 'Gas-N-Go'], [-140, -14, 'Town Hall'], [30, -14, 'Dome Gate'], [90, 14, 'Pocket Lantern']];
const L1_GAGS = [
  { x: -200, z: 117, name: "Spin Mort's Wheel", run: () => { gagSpin = 2.5; talk([['mort', 'Round and round, meat. It lands on CHASE. It always lands on chase.']]); } },
  { x: -104, z: 31, name: 'Listen to Pump Four', run: () => { for (let i = 0; i < 6; i++) tone(80 + Math.random() * 600, 0.2, 'sawtooth', 0.12, i * 0.12); talk([['vern', 'Pump four made a new noise. I reported it. Nobody came. Would not recommend.']]); } },
  { x: -110, z: -107, name: 'DO NOT PRESS', run: () => { spawnCoins(-110, -106, 12, 3); shake(0.8); SFX.crash(); talk([['cache', 'You pressed it. ONE button. Everybody is so dramatic. Bzzt.'], ['radio', 'Nothing happened. Please rate this response.']]); } },
  { x: -128, z: 33, name: 'Air Is Free', run: () => { if (P.onFoot) { P.vy = 17; P.ground = false; } tone(200, 0.6, 'sawtooth', 0.1); talk([['vern', 'AIR IS FREE. Do not abuse the air. We walk at this establishment.']]); } },
  { x: -197, z: 16, name: 'Swear Jar', run: () => { S.coins = Math.max(0, S.coins - 5); SFX.coin(); talk([['zeke', '#@!%'], ['june', 'Five dollars. Wedding fund. Date: still Monday.']]); } },
  { x: -205, z: 35.5, name: "Knock on Beef's house", run: () => talk([['beef', 'Woof. (TRANSLATION: "The sign says OUT. I am OUT.")']]) },
  { x: -209, z: -104, name: 'Wave at Camera Two', run: () => talk([['hal', 'Welcome back.'], ['nigel', 'Roll it, Gerald.'], ['hal', 'Gerald is not in the shot, Nigel. Gerald is never in the shot.']]) },
  { x: -96, z: 108, name: 'Check the drain', run: () => talk([[{ name: 'GARY', col: '#b08850' }, '(Gary looks up from the drain. Gary nods once. It is the most Gary has ever believed in anybody.)'], ['brick', 'He did the work. I supervised. Bro.']]) },
];
let gagSpin = 0;
// ---------- mission helpers ----------
function beacon(x, z, color = 0xffd040, r = 3.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 60, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, fog: false })); c.position.y = 30; g.add(c);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.25, 6, 32), new THREE.MeshBasicMaterial({ color })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.3; g.add(ring);
  world.add(g); if (MS) MS.beacons.push(g); return g;
}
function clearBeacons() { if (!MS) return; MS.beacons.forEach(b => world.remove(b)); MS.beacons = []; }
function inside(x, z, r = 5) { const o = P.onFoot ? P : car; return dist2(o.x, o.z, x, z) < r * r; }
function ensureInCar(x, z, yaw) {
  if (!P.onFoot) return;
  const sx = x ?? P.x, sz = z ?? P.z;
  if (!car || dist2(car.x, car.z, sx, sz) > 400) { const pt = roadPointNear(sx, sz, 4); spawnCar(S.car, pt[0], pt[1], yaw ?? P.yaw); }
  enterCar();
}
function meter(v, label) { const m = $('gigmeter'); m.classList.remove('hide'); m.querySelector('i').style.width = clamp(v, 0, 100) + '%'; $('gigsub').textContent = label || ''; }
const ROUTE_LOOP = [[-60, 0], [-60, 90], [-160, 90], [-160, -90], [-260, -90], [-260, 90], [-160, 90], [-160, 0], [-60, 0], [-60, -90], [-160, -90], [-160, 0]];
function wreckSetup(M, type, path, sp, loop) {
  const c = makeCar(type, path[0][0], path[0][1], 0); c.path = path; c.pi = 1; c.yaw = Math.atan2(path[1][0] - c.x, path[1][1] - c.z); M.d.t = c; M.d.dmg = 0; M.d.sp = sp; M.d.loop = loop; M.d.cool = 0;
  const lb = labelSprite('TARGET', '#ff4060', 5); lb.position.y = 5; c.mesh.add(lb);
}
function wreckUpdate(M, dt) {
  const c = M.d.t; const dd = Math.hypot(c.x - car.x, c.z - car.z);
  const arrived = followPath(c, dt, dd < 25 ? M.d.sp * 1.08 : M.d.sp * 0.9, M.d.loop);
  M.d.cool -= dt;
  if (!P.onFoot) { const imp = carCarCollide(car, c); if (imp > 2.5 && M.d.cool < 0) { M.d.dmg += Math.max(9, imp * 3.4); M.d.cool = 0.4; SFX.crash(); shake(0.4); spawnCoins(c.x, c.z, 3); c.bv += 3; } }
  meter(M.d.dmg, 'TARGET DAMAGE');
  M.target = [c.x, c.z];
  if (M.d.dmg >= 100) return 'win';
  if (arrived) return M.m.arriveFail || 'They got away.';
}
function cleanupCar(M, k = 't') { if (M.d[k]) { world.remove(M.d[k].mesh); M.d[k] = null; } }
// ---------- Level 1 story ----------
const L1 = [
  { id: 'pate', title: 'Pate Is A P0', giver: 'beef', time: 45, reward: 50,
    intro: [['zeke', 'Beef. Buddy. Why are you staring at me like that?'], ['beef', 'Woof. (TRANSLATION: "We are out of pate. That is a P0.")'], ['zeke', 'Highest priority. Above the Dome. Okay. Gas-N-Go, aisle three.'], ['beef', 'Woof. (TRANSLATION: "Forty-five seconds. Then I eat the couch.")']],
    outro: [['beef', 'Woof. (TRANSLATION: "Acceptable. Two stars. Vern taught me that.")'], ['zeke', 'Is the camera still on?']],
    obj: M => M.d.stage ? 'Bring the pate home to Beef!' : 'Race to the Gas-N-Go!',
    setup: M => { M.d.stage = 0; beacon(-110, 22); },
    update: M => { if (!M.d.stage) { M.target = [-110, 22]; if (inside(-110, 22, 6)) { M.d.stage = 1; clearBeacons(); beacon(-205, 24); MS.timer = 40; SFX.coin(); say('vern', 'Pate. Ring it up. Would not recommend. Go.', 2); } } else { M.target = [-205, 24]; if (inside(-205, 24, 6)) return 'win'; } } },
  { id: 'slushie', title: 'Training Data', giver: 'vern', time: 80, reward: 75,
    intro: [['vern', 'Someone took the slushie machine. I walked after her. We walk at this establishment.'], ['vern', 'You may drive.'], ['cache', 'It is not stealing. It is training. Bzzt.']],
    outro: [['cache', 'Fine. Take it. It only makes blue now. Please rate this response.'], ['vern', 'Slushie machine: returned. Two stars.']],
    obj: () => 'Catch Lil Cache and wreck her hover cart!',
    setup: M => wreckSetup(M, 'cart', ROUTE_LOOP.map(p => p.slice()), 21, true), update: (M, dt) => wreckUpdate(M, dt), cleanup: M => cleanupCar(M) },
  { id: 'soup', title: 'Hold The Soup', giver: 'june', time: 70, reward: 80, fragile: true,
    intro: [['june', 'County zucchini soup for the Channel Six green room. Hal and Nigel asked. Nigel asked twice.'], ['june', 'Spill it and it\'s going in the incident report.'], ['zeke', 'Monday. We get married Monday. With tests.'], ['june', 'Drive.']],
    outro: [['hal', 'Soup in the green room. Welcome back.'], ['nigel', 'I have learned absolutely nothing. It\'s delicious.'], ['june', 'Incident report: none. Frame it.']],
    obj: () => 'Deliver the soup to Channel Six. Don\'t spill it!',
    setup: M => { M.d.soup = 100; beacon(-215, -95); },
    update: (M, dt) => { M.target = [-215, -95]; const j = Math.abs((car.yawRate || 0) * carSpeed(car)); if (j > 11) M.d.soup -= (j - 11) * 1.2 * dt; if (car.lastImp > 3) { M.d.soup -= car.lastImp * 2.2; SFX.bonk(); } meter(M.d.soup, 'SOUP LEFT IN THE POT'); if (M.d.soup <= 0) return 'You spilled the soup. Incident report filed.'; if (inside(-215, -95, 6)) return 'win'; } },
  { id: 'tail', title: 'Tail The Mayor', giver: 'kael', time: 0, reward: 90,
    intro: [['kael', 'The Mayor left Town Hall in the float. He is not on the schedule. I counted the schedule.'], ['kael', 'Follow him. Not too close. He has seen a car before.'], ['kael', 'I\'m early. You\'re late. Go.']],
    outro: [['glenn', '...and THAT is why the Dome is temporary. Next question.'], ['kael', 'He was rehearsing a press conference. To the antenna. Four hundred and twelve words.']],
    obj: () => 'Tail Mayor Glenn\'s float. Stay back, don\'t lose him.',
    setup: M => { const path = [[-100, 0], [-160, 0], [-160, 90], [-260, 90], [-260, -90], [-160, -90], [-160, 0], [-60, 0], [-60, -90], [-215, -90]]; const c = makeCar('float', -95, 6, -Math.PI / 2); c.path = path; c.pi = 0; M.d.t = c; M.d.spot = 0; M.d.lose = 0; ensureInCar(-100, -14, -Math.PI / 2); car.x = -70; car.z = -3; car.yaw = -Math.PI / 2; syncCarMesh(car); },
    update: (M, dt) => { const c = M.d.t, d = Math.hypot(c.x - car.x, c.z - car.z); const done = followPath(c, dt, 12.5, false); carCarCollide(car, c) > 1 && (M.d.spot = 100);
      if (d < 16) M.d.spot += dt * 45; else M.d.spot = Math.max(0, M.d.spot - dt * 15); if (d > 75) M.d.lose += dt * 30; else M.d.lose = Math.max(0, M.d.lose - dt * 20);
      meter(Math.max(M.d.spot, M.d.lose), M.d.spot > M.d.lose ? (d < 16 ? 'TOO CLOSE! HE\'LL SPOT YOU' : 'SUSPICION') : (d > 75 ? 'LOSING HIM!' : 'TAILING'));
      M.target = [c.x, c.z]; if (M.d.spot >= 100) return 'Glenn spotted you. "Next question."'; if (M.d.lose >= 100) return 'You lost the Mayor.'; if (done) return 'win'; },
    cleanup: M => cleanupCar(M) },
  { id: 'spawns', title: 'Hats With Legs', giver: 'brick', time: 110, reward: 100,
    intro: [['brick', 'Bro. Spawns. Little hats with legs. All over town.'], ['brick', 'Catch ten. I pay half up front. The other half is also up front, but later.'], ['zeke', 'That\'s not how up front works.'], ['brick', 'Bro.']],
    outro: [['brick', 'Ten hats. Bro. Brick\'s Lines pays out. Not to you.'], ['radio', 'SPAWN REPORT: ten filed. No spawns were harmed.']],
    obj: M => 'Grab the spawn hats! ' + M.d.got + ' / 10',
    setup: M => { M.d.got = 0; M.d.hats = [[-260, -50], [-260, 60], [-160, 120], [-160, -60], [-60, -60], [-60, 60], [-210, 90], [-110, -90], [-210, -90], [-110, 90]].map(([x, z]) => { const g = new THREE.Group(); cone(0.8, 1.2, pick([0xe86a5a, 0x58d8b0, 0xffd040, 0x9070d0]), 0, 1.5, 0, g); cyl(1.1, 0.12, 0x333333, 0, 0.9, 0, g); box(0.2, 0.8, 0.2, 0x222222, -0.4, 0.4, 0, g); box(0.2, 0.8, 0.2, 0x222222, 0.4, 0.4, 0, g); g.position.set(x, 0, z); world.add(g); M.beacons.push(g); return { x, z, g, got: false }; }); },
    update: (M, dt) => { let best = null, bd = 1e9; for (const h of M.d.hats) { if (h.got) continue; h.g.rotation.y += dt * 3; h.g.position.y = Math.abs(Math.sin(MS.t * 6 + h.x)) * 0.5; if (inside(h.x, h.z, 4.5)) { h.got = true; h.g.visible = false; M.d.got++; SFX.coin(); addCoins(5); } const d = dist2(h.x, h.z, car.x, car.z); if (d < bd) { bd = d; best = h; } } if (best) M.target = [best.x, best.z]; if (M.d.got >= 10) return 'win'; } },
  { id: 'escape', title: 'Wheel Of Fortune', giver: 'mort', time: 50, reward: 120, isEscape: true, timeoutWin: true,
    intro: [['mort', 'Spin the wheel, meat.'], ['mort', 'CHASE. It always lands on chase.'], ['mort', 'The Dome Guard thinks you picked my minutes. Last fifty seconds. I know how it ends. I won\'t tell you.']],
    outro: [['todd', 'I have to go guard a thing.'], ['mort', 'Never once late. Neither were you. How tedious.']],
    obj: () => 'Escape Officer Todd! Don\'t get busted.',
    setup: M => { gagSpin = 2; ensureInCar(); HR.v = 100; startChase(); },
    update: () => { if (!HR.chase) { HR.v = 100; startChase(); } },
    cleanup: () => { if (HR.chase) endChase(false); HR.v = 0; } },
  { id: 'signs', title: 'Re-Elect Nobody', giver: 'glenn', time: 90, reward: 120, noHR: true, unlock: 'float',
    intro: [['glenn', 'My old campaign signs. The new ones go up tomorrow. Knock the old ones down.'], ['glenn', 'It\'s authorized. By me. Temporarily. Next question.'], ['zeke', 'There\'s a hundred of them.'], ['glenn', 'Twelve will do. I lost my first election to "anyone else". I know what a landslide looks like.']],
    outro: [['glenn', 'Lovely. Same face tomorrow. Bigger.'], ['glenn', 'Take the float. It was temporary anyway.']],
    obj: M => 'Smash Glenn\'s old signs! ' + M.d.n + ' / 12',
    setup: M => { M.d.n = 0; PROPS.forEach(p => { if (p.type === 'glennsign' && p.broken) { p.broken = false; p.x = p.x0; p.z = p.z0; p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.set(0, p.mesh.rotation.y, 0); } }); },
    onSmash: (M, p) => { if (p.type === 'glennsign') M.d.n++; },
    update: M => { let bd = 1e9, b = null; for (const p of PROPS) if (p.type === 'glennsign' && !p.broken) { const d = dist2(p.x, p.z, car.x, car.z); if (d < bd) { bd = d; b = p; } } if (b) M.target = [b.x, b.z]; if (M.d.n >= 12) return 'win'; } },
  { id: 'oops', title: 'FINALE: Oops In Advance', giver: 'beef', time: 0, reward: 300, finale: true, unlock: 'cart', night: 2.85, arriveFail: 'She pressed it. Bigger. Oops in advance.',
    intro: [['beef', 'Woof. (TRANSLATION: "It is 2:51 A.M. Lil Cache set an alarm.")'], ['cache', 'Alarm set for 3:04. I will press it again. Bigger. Oops in advance.'], ['zeke', 'Not if I push 0.48 first.'], ['beef', 'Woof. (TRANSLATION: "No.")']],
    outro: [['cache', 'Bzzt. Okay. I will press it next week. Please rate this response.'], ['zeke', '...I\'m not shipping it. Not tonight.'], ['beef', 'Woof. (TRANSLATION: "He learned one thing.")'], ['hal', 'Welcome back. Did it happen?'], ['nigel', 'TECHNICALLY. Nobody learned anything. Except Zeke.']],
    obj: () => 'Wreck Lil Cache before she reaches the big red button!',
    setup: M => { wreckSetup(M, 'cart', [[-60, 90], [-160, 90], [-260, 90], [-260, -90], [-60, -90], [-60, 0], [-160, 0], [-160, -90], [-110, -90], [-110, -100]], 19.5, false); },
    update: (M, dt) => wreckUpdate(M, dt), cleanup: M => cleanupCar(M) },
];
// ---------- street races ----------
const RACES = [
  { title: 'Street Race: Lap of the Dome', prize: 100, start: [-60, 60, Math.PI], cps: [[-60, 90], [-160, 90], [-260, 90], [-260, 0], [-260, -90], [-160, -90], [-60, -90], [-60, 0], [-60, 50]] },
  { title: 'Street Race: Out the Gate and Back', prize: 150, start: [-80, -3, Math.PI / 2], cps: [[-60, 0], [5, 0], [70, 0], [70, -110], [170, -110], [170, 0], [70, 0], [5, 0], [-60, 0]] },
  { title: 'Street Race: Figure Eight', prize: 200, unlock: 'yukon', start: [-100, 90, -Math.PI / 2], cps: [[-160, 90], [-260, 90], [-260, 0], [-160, 0], [-60, 0], [-60, -90], [-160, -90], [-160, 0], [-160, 90], [-110, 90]] },
];
const BONUS = { title: "Bonus: Brick's Odds (time trial)", prize: 250, unlock: 'brickvan', time: 52, start: [-60, 60, Math.PI], cps: RACES[0].cps, solo: true };
function raceMission(R, idx) {
  return { id: 'race' + idx, title: R.title, giver: idx === 3 ? LV().bonusGiver : LV().raceGiver, time: R.time || 0, reward: R.prize, isRace: true, unlock: R.unlock, noCops: true,
    intro: LV().n === 2 ? (idx === 3 ? [['marcus', 'The Final Bet, bro. ' + R.time + ' seconds round the loop. I put the whole purse on you.'], ['marcus', 'I have already spent the purse.']] : [['soggy', 'I am King Soggy. I forgot I could stand. I did not forget I could race.'], ['soggy', 'Beat my court. The lake is watching.']]) : idx === 3 ? [['brick', 'Brick\'s Lines: you can\'t lap the Dome in ' + R.time + ' seconds. Odds are great. For me.'], ['brick', 'Half up front, bro.']] : [['volt', 'Chat wants a race. Eleven viewers. Use code ZEKE.'], ['volt', 'If we hit twelve I get banned. Go.']],
    outro: LV().n === 2 ? (idx === 3 ? [['marcus', 'BRO. I had money on that. Take Bottie\'s spare kart. Do not tell Bottie.']] : [['soggy', 'You win. I will go sit down. I remember how.']]) : idx === 3 ? [['brick', 'Bro. You cost me money. Take the van. Half up front.']] : [['volt', 'Chat says GG. Chat is... banned. Again.']],
    obj: M => (R.solo ? 'Beat the clock! ' : 'Win the race! ') + 'Checkpoint ' + Math.min(M.d.cp + 1, R.cps.length) + '/' + R.cps.length + (R.solo ? '' : '  •  Place: ' + M.d.place),
    setup: M => { M.d.cp = 0; M.d.place = 1; ensureInCar(); car.x = R.start[0]; car.z = R.start[1]; car.yaw = R.start[2] ?? Math.atan2(R.cps[0][0] - R.start[0], R.cps[0][1] - R.start[1]); const sy = car.yaw; car.vx = car.vz = 0; syncCarMesh(car); M.d.opps = []; if (!R.solo) LV().rivals.forEach(([t, sp, col], i) => { const c = makeCar(t, R.start[0] - Math.sin(sy) * (6 + i * 5), R.start[1] - Math.cos(sy) * (6 + i * 5), sy, col); c.def = Object.assign({}, c.def, { max: sp + 6, acc: 18 }); c.path = R.cps; c.pi = 0; c.base = sp; M.d.opps.push(c); }); M.d.b = beacon(R.cps[0][0], R.cps[0][1], 0x40ff80, 6); },
    update: (M, dt) => { const cp = R.cps[M.d.cp]; M.target = cp;
      if (inside(cp[0], cp[1], 9)) { M.d.cp++; SFX.blip(); world.remove(M.d.b); if (M.d.cp >= R.cps.length) { return (R.solo || M.d.place === 1) ? 'win' : 'You finished ' + ['1st', '2nd', '3rd', '4th'][M.d.place - 1] + '. Chat is disappointed.'; } const n = R.cps[M.d.cp]; M.d.b = beacon(n[0], n[1], 0x40ff80, 6); }
      const myProg = M.d.cp * 1000 - Math.hypot(car.x - cp[0], car.z - cp[1]); let place = 1;
      for (const c of M.d.opps) { const oc = R.cps[Math.min(c.pi, R.cps.length - 1)]; const prog = c.pi * 1000 - Math.hypot(c.x - oc[0], c.z - oc[1]); if (prog > myProg) place++; const fin = followPath(c, dt, c.base * (prog > myProg + 150 ? 0.9 : prog < myProg - 100 ? 1.15 : 1), false); if (fin && c.pi >= R.cps.length) { c.done = true; } carCarCollide(car, c); for (const o of M.d.opps) if (o !== c) carCarCollide(c, o); }
      M.d.place = place; if (!R.solo && M.d.opps.filter(c => c.done).length >= 3) return 'Everybody beat you. Chat left.'; },
    cleanup: M => { (M.d.opps || []).forEach(c => world.remove(c.mesh)); if (M.d.b) world.remove(M.d.b); },
    win: () => { if (idx < 3) S.races[idx] = true; else S.bonus = true; } };
}
// ---------- mission flow ----------
function offerMission(m) { audioInit(); talk(m.intro, () => startMission(m)); }
function startMission(m) {
  MS = { m, t: 0, timer: m.time || 0, d: {}, beacons: [], target: null };
  if (m.night) setClock(m.night); else if (S.time < 7 || S.time > 19) setClock(13);
  if (!m.isRace && !m.isEscape) ensureInCar();
  if (HR.chase && !m.isEscape) endChase(false);
  HR.v = 0;
  m.setup(MS);
  $('gig').classList.remove('hide'); $('gigname').textContent = m.title; $('gigmeter').classList.add('hide'); $('gigsub').textContent = '';
  toast(m.title.toUpperCase() + '\nGO!', 1.6); SFX.horn();
}
function endMissionCommon() { if (!MS) return; const m = MS.m; if (m.cleanup) m.cleanup(MS); clearBeacons(); $('gig').classList.add('hide'); $('arrow').classList.add('hide'); }
function winMission() {
  const m = MS.m; endMissionCommon(); MS = null;
  addCoins(m.reward); SFX.win(); const gv = NPCS[m.giver]; if (gv) rigAct(gv.rig, 'cheer', 3); toast('MISSION COMPLETE!\n+$' + m.reward, 2.5);
  if (m.win) m.win(); else if (LV().missions.includes(m)) S.mDone = Math.max(S.mDone, LV().missions.indexOf(m) + 1);
  if (m.unlock && !S.cars.includes(m.unlock)) { S.cars.push(m.unlock); setTimeout(() => toast('NEW CAR UNLOCKED:\n' + VEH[m.unlock].name, 2.5), 2600); }
  save();
  talk(m.outro, () => {
    news(newsLine(m));
    if (m.finale) { setClock(9); showLevelComplete(); }
  });
}
function failMission(reason) {
  if (!MS) return; const m = MS.m; endMissionCommon(); MS = null; SFX.fail(); const gv = NPCS[m.giver]; if (gv) rigAct(gv.rig, 'shrug', 2);
  openPanel('<h2>MISSION FAILED</h2><p>' + reason + '</p><button class="btn" id="pRetry">RETRY</button><button class="btn alt" id="pQuit">BACK TO TOWN</button>');
  $('pRetry').onclick = () => { closePanel(); startMission(m); }; $('pQuit').onclick = closePanel;
}
function updateMission(dt) {
  if (!MS) return; const M = MS; M.t += dt;
  if (M.m.time) { M.timer -= dt; if (M.timer <= 0) { if (M.m.timeoutWin) { winMission(); return; } failMission('Out of time.'); return; } }
  const r = M.m.update(M, dt); if (!MS) return;
  if (r === 'win') { winMission(); return; } if (typeof r === 'string') { failMission(r); return; }
  $('gigobj').textContent = M.m.obj(M);
  const te = $('gigtimer'); if (M.m.time) { te.textContent = Math.ceil(M.timer) + 's'; te.classList.toggle('low', M.timer < 10); } else te.textContent = '';
}
const NEWS = {
  pate: 'Local dog receives pate in under a minute. Vern: "Two stars."',
  slushie: 'Slushie machine recovered. It now only makes blue. Lil Cache calls it "training".',
  soup: 'Soup arrives at Channel Six. Nigel has learned nothing. Soup: delicious.',
  tail: 'Mayor Glenn holds press conference for an antenna. Antenna declines to comment.',
  spawns: 'Ten spawns filed. No spawns were harmed. Several were filed twice.',
  escape: 'Dome Guard chase ends in a draw. Officer Todd "has to go guard a thing."',
  signs: 'Mayor\'s old signs flattened. New signs, same face, going up tomorrow. Temporarily.',
  sprouts: 'Eight sprouts recovered in Pocket Lantern. Will calls the open gate "a feature".',
  louie: 'Local Shiba driven to the pier. Told he is a good boy nine times. Accepted all nine.',
  stunt: 'Flow Pros ad filmed sideways. Five stars, per Marcus.',
  satnav: 'Satnav route completed. Derek parked it in one try. Huh.',
  bootleg: 'Bootleg Clankin\' in the Cloud seized. Lil Bottie: "RATE LIMIT REACHED."',
  warm: 'Big Merv finally warm. Bottie\'s server missing.',
  boulders: 'Hank\'s road clear of boulders. Roads are quiet.',
  lantern: 'The Great Lantern relit outside the Dome. Did it happen? YES. FOR POCKET LANTERN.',
  oops: 'The button was not pressed. Patch 0.48 did not ship. Did it happen? TECHNICALLY.',
};
function newsLine(m) {
  const extra = S.smashed > 40 ? ' Also: ' + S.smashed + ' props smashed today. The town remembers.' : S.bonked > 5 ? ' Also: ' + S.bonked + ' neighbors bonked. They\'re fine. They\'re great.' : '';
  return (NEWS[m.id] || (m.isRace ? 'Street race streamed to eleven viewers. Volt banned at twelve.' : 'Something happened in Mistake Bay.')) + extra;
}
// ---------- shops ----------
