// round 25 (r29) "lanes": Gutter Lanes and The Podcast Studio. Run: OJ_HTML=/home/user/oddjobs/build/lanes.html node t29lanes.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const TOUCH = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/lanes.html';
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('FAIL: ' + msg); } };
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function boot(storage, cont) {
  const env = makeEnv(Object.assign(TOUCH ? { touch: true } : {}, storage ? { storage } : {}));
  const oj = loadGame(env, HTML); const w = env.g.window; w.Math.random = seeded(20261219);
  env.frames(5); if (cont) env.el('tContinue').onclick(); else env.el('tNew').onclick(); oj.skipTalk(); env.frames(40); oj.skipTalk();
  const L = w.__oj29lanes, D = L.dbg();
  const tev = (el, type, t) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); e.changedTouches = t || [{ identifier: 1, clientX: 5, clientY: 5 }]; e.touches = e.changedTouches; el.dispatchEvent(e); };
  const act = () => { if (TOUCH) { tev(env.el('bAct'), 'touchstart'); env.frames(2); tev(env.el('bAct'), 'touchend'); env.frames(1); } else env.tap('KeyE'); };
  const prompt = () => { const p = env.el('prompt'); return p.classList.contains('hide') ? '' : p.textContent; };
  const toastTxt = () => env.el('toast').textContent;
  const steer = v => { // hold the stick / keys sideways (v: -1, 0, 1)
    if (TOUCH) { const z = env.el('zone28phone'); if (v === 0) { tev(z, 'touchend', [{ identifier: 9, clientX: 100, clientY: 700 }]); return; } tev(z, 'touchstart', [{ identifier: 9, clientX: 100, clientY: 700 }]); tev(z, 'touchmove', [{ identifier: 9, clientX: 100 + v * 70, clientY: 700 }]); }
    else { env.key('KeyA', v < 0); env.key('KeyD', v > 0); } };
  const goMat = key => { const m = D.IN7.mats.find(q => q.key === key); oj.P.x = m.x; oj.P.z = m.z; env.frames(3); return m; };
  const inRoom = (lx, lz) => { const R = D.IN7.room; oj.P.x = R.cx + lx; oj.P.z = R.cz + lz; env.frames(3); };
  return { env, oj, w, L, D, tev, act, prompt, toastTxt, steer, goMat, inRoom };
}
// free space as collideStatic sees it (boxes, circles, the Dome's wall)
function freeAt(D, x, z, r) {
  for (const c of D.COLL) { const cx = Math.min(Math.max(x, c.x0), c.x1), cz = Math.min(Math.max(z, c.z0), c.z1); if (Math.hypot(x - cx, z - cz) < r) return false; }
  for (const c of D.CIRC) if (Math.hypot(x - c.x, z - c.z) < r + c.r) return false;
  const dd = Math.hypot(x - D.DC.x, z - D.DC.z); if (Math.abs(dd - D.DR) < r + 0.8) return false;
  return true;
}
function reach(D, sx, sz, r, goal, box) { // flood fill on a 0.5 m grid inside box [x0,x1,z0,z1]
  const s = 0.5, key = (i, j) => i + ',' + j, seen = new Set(), q = [[Math.round(sx / s), Math.round(sz / s)]]; seen.add(key(q[0][0], q[0][1]));
  while (q.length) { const [i, j] = q.pop(), x = i * s, z = j * s; if (goal(x, z)) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, X = a * s, Z = b * s; if (X < box[0] || X > box[1] || Z < box[2] || Z > box[3] || seen.has(key(a, b)) || !freeAt(D, X, Z, r)) continue; seen.add(key(a, b)); q.push([a, b]); } }
  return false;
}

// ============ run 1: a new game ============
const A = boot(); const { env, oj, w, L, D } = A; const M = L.M29lanes, B = L.BW29lanes, C = L.BWL29lanes;
ok(M.err === 0, 'setup errors: ' + M.firstErr); ok(M.stage === 2 && M.ext === 1, 'exteriors built');
// --- map, landmarks, the shop name pool ---
for (const [id, name, x, z] of [['gutter', 'Gutter Lanes', -289, -99], ['podcast', 'The Podcast Studio', -289, 81]]) {
  const lm = oj.LANDMARKS[id]; ok(lm && lm.id === id && lm.name === name && lm.side === 'MB' && lm.x === x && lm.z === z && lm.door && typeof lm.door.x === 'number' && typeof lm.color === 'string' && lm.label, 'landmark ' + id);
  ok(lm.door.x > lm.x && Math.abs(lm.door.z - lm.z) < 0.01, id + ' door faces the x=-260 road');
  ok(D.IN7.mats.some(m => m.key === id), id + ' has a door mat (minimap square)');
  const s = L.SITE29lanes[id]; ok(D.COLL.some(c => Math.abs(c.x0 - (s.bx - s.bw / 2)) < 0.01 && Math.abs(c.z1 - (s.bz + s.bd / 2)) < 0.01), id + ' collision box (drawn on the map image)');
  ok(s.bx - s.bw / 2 >= x - 15 && s.bx + s.bw / 2 <= x + 15 && s.bz - s.bd / 2 >= z - 13 && s.bz + s.bd / 2 <= z + 13, id + ' building inside its 30x26 rectangle');
}
ok(!D.SHOPS_MB.includes('Gutter Lanes') && D.SHOPS_MB.includes('Dome Wax & Polish'), 'Gutter Lanes left the random shop name pool');
{ let n = 0; D.world.traverse(o => { if (o.isSprite && o.material && o.material.map && o === oj.LANDMARKS.gutter.label) n++; }); ok(n === 1, 'one Gutter Lanes label'); }
ok(!!oj.mapImg(), 'map image'); oj.pauseMenu(); oj.showMap(); env.frames(2); ok(env.el('mapHold') && env.el('mapHold').children.length === 1, 'big map opens'); oj.closePanel(); env.el('pcard').style.width = ''; env.frames(2);
ok(D.ROOM7_KEYS.includes('gutter') && D.ROOM7_KEYS.includes('podcast'), 'room keys');
// --- collision: doors clear, road and sidewalk clear, nothing traps a walker or a car ---
const mine = D.COLL.filter(c => Object.values(L.SITE29lanes).some(s => Math.abs(c.x0 - (s.bx - s.bw / 2)) < 0.01 && Math.abs(c.z0 - (s.bz - s.bd / 2)) < 0.01));
ok(mine.length === 2, 'two building boxes'); for (const c of mine) ok(c.x1 <= -284, 'building clear of the sidewalk');
for (const c of D.CIRC.filter(c => c.r29 === 'lanes')) { ok(c.x + c.r < -272.5, 'post clear of the sidewalk'); ok(!w.__oj24.doorBlocked24(c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r), 'post not in a door path'); }
for (const c of mine) ok(!w.__oj24.doorBlocked24(c.x0 + 0.1, c.x1 - 0.1, c.z0 + 0.1, c.z1 - 0.1), 'building not in a neighbour door path');
ok(freeAt(D, -279.4, 70.6, 0.5) && freeAt(D, -279.4, 72.5, 0.5), 'the shop door south of the studio is clear');
for (const id of ['gutter', 'podcast']) { const m = D.IN7.mats.find(q => q.key === id); ok(freeAt(D, m.x, m.z, 0.5) && freeAt(D, m.x + m.nx * 2.9, m.z + m.nz * 2.9, 0.5), id + ' mat and exit point are free');
  ok(reach(D, m.x + m.nx * 2.9, m.z + m.nz * 2.9, 0.5, (x) => x > -262, [-310, -255, m.z - 30, m.z + 30]), id + ': a walker reaches the road from the door'); }
ok(reach(D, -279, -92, 2.0, (x) => x > -262, [-310, -255, -112, -80]), 'a car drives from the car park to the road');
ok(reach(D, -280.5, -103, 2.0, (x) => x > -262, [-310, -255, -112, -80]), 'a car gets out of the south bay by the Dome wall');
ok(reach(D, -280, 81, 2.0, (x) => x > -262, [-310, -255, 60, 100]), 'a car gets off the studio forecourt');
ok(freeAt(D, -280, 85, 0.5) && oj.acts, 'the patch note at -280,85 stays reachable');
for (const [x, z] of [[-279, -96], [-281, -90], [-276, -104], [-270, -93], [-280, 81], [-277, 84], [-283, -99], [-284.4, 81]]) ok(Math.abs(D.gH21(x, z)) < 0.06, 'flat ground at ' + x + ',' + z + ' (' + D.gH21(x, z).toFixed(2) + ')');
// walking into the wedge between the alley and the Dome wall does not break anything
oj.P.x = -283.4; oj.P.z = -108.4; env.frames(20); ok(isFinite(oj.P.x) && isFinite(oj.P.z), 'wedge by the Dome wall: position stays finite'); ok(freeAt(D, oj.P.x, oj.P.z, 0.44), 'pushed out to free ground');
// a car parked in a bay and driven a little
{ const car = oj.car; car.x = -280; car.z = -91.3; car.yaw = -Math.PI / 2; car.vx = car.vz = 0; env.frames(10); ok(Math.hypot(car.x + 280, car.z + 91.3) < 0.5, 'a car sits in a bay without being pushed'); }
// --- costs ---
ok(M.tris.exterior < 12000, 'exterior triangles ' + M.tris.exterior);
// --- scoring rules (pure) ---
ok(L.score29lanes([10, 10, 10, 10, 10, 10, 10]) === 150, 'perfect game 150'); ok(L.score29lanes([9, 0, 9, 0, 9, 0, 9, 0, 9, 0]) === 45, 'open frames 45');
ok(L.score29lanes([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]) === 75, 'all spares 75'); ok(L.score29lanes([10, 3, 4, 0, 0, 0, 0, 0, 0]) === 24, 'strike counts the next two'); ok(L.score29lanes([7, 3, 4, 0, 0, 0, 0, 0, 0, 0]) === 18, 'spare counts the next one');
ok(L.score29lanes([0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10]) === 30 && L.score29lanes([0, 0, 0, 0, 0, 0, 0, 0, 6, 4, 7]) === 17, 'last frame bonus rolls');
ok(L.marks29lanes([[10], [7, 3], [0, 4], [9, 0], [10, 10, 3]]).join('|') === 'X|7/|-4|9-|XX3', 'frame marks ' + L.marks29lanes([[10], [7, 3], [0, 4], [9, 0], [10, 10, 3]]).join('|'));
ok(L.payout29lanes(69) === 0 && L.payout29lanes(70) === 6 && L.payout29lanes(95) === 12 && L.payout29lanes(120) === 25 && L.payout29lanes(150) === 60, 'payout table');
{ const g = L.sim29lanes(-0.75, 0.2, -0.5, 1023); ok(g.gutter && g.standing === 10, 'a ball in the gutter hits nothing'); let st = 0, sum = 0; for (let i = 0; i < 60; i++) { const r = L.sim29lanes(0.1, 0.8, 0.14, 1023); sum += 10 - r.standing; if (!r.standing) st++; } ok(sum / 60 > 6 && st > 3 && st < 60, 'pocket shots knock most pins, some strikes, not all (' + (sum / 60).toFixed(1) + ' avg, ' + st + '/60 strikes)'); }

// ============ Gutter Lanes ============
A.goMat('gutter'); ok(/GO INSIDE: GUTTER LANES/.test(A.prompt()), 'door prompt: ' + A.prompt());
const coins0 = oj.S.coins; A.act(); env.frames(5);
ok(D.IN7.key === 'gutter', 'walked in'); ok(/NEW PLACE: GUTTER LANES/.test(A.toastTxt()) && A.toastTxt().includes('/' + D.ROOM7_KEYS.length + ' found'), 'NEW PLACE toast with the count: ' + A.toastTxt().replace(/\n/g, ' '));
ok(oj.S.rooms7.includes('gutter') && oj.S.coins === coins0 + 5, 'found bonus'); ok(env.el('where').textContent === 'Gutter Lanes (inside)', 'HUD place name');
ok(M.tris.gutter < 10000, 'gutter room triangles ' + M.tris.gutter); ok(B.lanes.length === 3 && B.lanes.every(l => l.pins.length === 10), 'three working lanes with ten pins');
const R = D.IN7.room;
// cannot walk down the lanes
A.inRoom(-5.6, -2); ok(oj.P.z - R.cz > 1.5, 'lanes are solid');
// too poor
oj.S.coins = 2; A.inRoom(C.LX[0], 3.0); ok(/BOWL: LANE 1 \(\$4, 5 FRAMES\)/.test(A.prompt()), 'lane prompt: ' + A.prompt()); A.act(); env.frames(2); ok(!B.on && oj.S.coins === 2, 'no game without four dollars');
// guards
oj.S.coins = 100; oj.HR.chase = true; L.bowlStart29lanes(0); ok(!B.on, 'no bowling during a chase'); oj.HR.chase = false;
const hud = env.el('hud29lanes'); ok(hud && hud.classList.contains('hide'), 'bowling HUD hidden');
function startOn(lane) { A.inRoom(C.LX[lane], 3.0); A.act(); env.frames(3); }
function rollWhen(lo, hi) { let n = 0; while (!(B.pow >= lo && B.pow <= hi && B.phase === 'aim') && n++ < 400) env.frames(1); A.act(); }
function aimTo(x) { let n = 0; while (Math.abs(B.aim - x) > 0.04 && n++ < 300) { A.steer(B.aim < x ? 1 : -1); env.frames(1); } A.steer(0); env.frames(1); }
function playGame(lane, aimFor, lo, hi) { // real inputs: steer to an aim, wait for the meter, press ACT, watch the roll
  const c0 = oj.S.coins; startOn(lane); if (!B.on) return null; let guard = 0, sawRoll = false, maxFrames = 0;
  while (B.on && guard++ < 40) { aimTo(aimFor(B)); const before = B.rolls.length; rollWhen(lo, hi); env.frames(2); if (B.phase === 'roll') sawRoll = true; let n = 0; while (B.on && B.rolls.length === before && n++ < 900) env.frames(1); maxFrames = Math.max(maxFrames, n); if (B.on) env.frames(3); }
  return { paid: oj.S.coins - c0 + C.COST, score: B.lastScore, sawRoll, maxFrames, guard };
}
// a losing game: stand left on the lane that pulls left, roll soft: gutters
startOn(0); ok(B.on && oj.S.coins === 96 && !hud.classList.contains('hide'), 'game started, $4 taken, HUD shown'); ok(hud.querySelector('button').textContent === 'LEAVE LANE' && /LANE 1/.test(hud.querySelector('.hd').textContent), 'HUD header: ' + hud.querySelector('.hd').textContent);
ok(A.prompt().includes('ROLL THE BALL'), 'roll prompt: ' + A.prompt());
{ const x0 = oj.P.x; A.steer(-1); env.frames(20); A.steer(0); env.frames(1); ok(B.aim < -0.3 && oj.P.x < x0 - 0.3, 'aiming moves the bowler (' + B.aim.toFixed(2) + ')'); ok(Math.abs(oj.P.z - (R.cz + C.ZF + 0.85)) < 0.01 && Math.abs(oj.P.yaw - Math.PI) < 0.01, 'bowler stands at the foul line facing the pins'); }
{ const p0 = B.pow; env.frames(7); ok(B.pow !== p0 && parseInt(hud.querySelector('.mt i').style.width) === Math.round(B.pow * 100), 'power meter moves'); }
env.tap('Space'); env.frames(3); ok(oj.P.y < 0.01, 'no jumping at the line');
let lose = (() => { let guard = 0; while (B.on && guard++ < 30) { aimTo(-0.75); const before = B.rolls.length; rollWhen(0.05, 0.3); let n = 0; while (B.on && B.rolls.length === before && n++ < 900) env.frames(1); if (B.on) env.frames(2); } return B.lastScore; })();
ok(!B.on && lose === 0 && B.lastPay === 0, 'gutter game scores 0 and pays nothing (' + lose + ')'); ok(oj.S.coins === 96, 'coins after a lost game'); ok(hud.classList.contains('hide'), 'HUD hidden after the game');
ok(L.st29lanes().games === 1 && L.st29lanes().best === 0, 'games counted'); ok(/FINAL SCORE: 0/.test(A.toastTxt()), 'final toast: ' + A.toastTxt().replace(/\n/g, ' '));
ok(B.lanes[0].pins.every(p => p.visible && Math.abs(p.rotation.x) < 1e-6) && !B.ball.visible, 'rack reset after the game');
// winning games: aim for the pocket on the straight lane, roll in the green
let best = 0, wins = 0, tries = 0, totalPaid = 0;
while (wins < 1 && tries < 10) { tries++; const g = playGame(1, () => 0.1, 0.72, 0.86); ok(g && g.sawRoll && g.maxFrames < 900, 'game ' + tries + ' ran'); ok(g.score >= 0 && g.score <= 150 && g.paid === L.payout29lanes(g.score), 'game ' + tries + ' paid by the table (score ' + g.score + ', paid ' + g.paid + ')'); best = Math.max(best, g.score); if (g.paid > 0) wins++; totalPaid += g.paid; }
ok(wins === 1, 'won a prize within ten games (best ' + best + ')'); ok(L.st29lanes().best === best && L.st29lanes().games === 1 + tries, 'best score kept: ' + best);
console.log('bowling: lost game 0, then', tries, 'game(s), best', best, 'paid', totalPaid);
// the rolls of the last game make sense
{ const fr = B.fr; ok(fr.length === 5 && fr.slice(0, 4).every(f => f.length <= 2 && f[0] + (f[1] || 0) <= 10) && fr[4].length >= 2 && fr[4].length <= 3, 'frames well formed: ' + L.marks29lanes(fr).join('|')); }
// leave at any time: Escape, the LEAVE button, the pad's B; a second Escape opens the pause menu as usual
startOn(2); ok(B.on, 'game on lane 3'); const cE = oj.S.coins; env.tap('Escape'); env.frames(2); ok(!B.on && oj.mode === 'play' && D.IN7.key === 'gutter' && hud.classList.contains('hide') && oj.S.coins === cE, 'Escape leaves the lane, stays in the room');
env.tap('Escape'); env.frames(2); ok(oj.mode === 'menu', 'Escape again pauses'); oj.closePanel(); env.frames(2);
startOn(2); rollWhen(0.5, 0.9); env.frames(12); ok(B.phase === 'roll' && B.ball.visible, 'ball rolling'); if (TOUCH) A.tev(hud.querySelector('button'), 'touchstart'); else hud.querySelector('button').click(); env.frames(2); ok(!B.on && !B.ball.visible, 'LEAVE button stops the game mid-roll'); ok(B.lanes[2].pins.every(p => p.visible), 'pins back');
{ // Xbox pad: Y starts, stick aims, A rolls, B leaves
  const pad = { connected: true, id: 'Xbox test pad', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; env.pads = [pad];
  const press = (i, n = 2) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; env.frames(n); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; env.frames(1); };
  A.inRoom(C.LX[1], 3.0); press(3); env.frames(2); ok(B.on && B.lane === 1, 'pad Y starts a game'); pad.axes[0] = 0.9; env.frames(15); pad.axes[0] = 0; env.frames(1); ok(B.aim > 0.2, 'pad stick aims (' + B.aim.toFixed(2) + ')');
  ok(/A or Y: roll/.test(hud.querySelector('.tip').textContent), 'pad hint: ' + hud.querySelector('.tip').textContent);
  press(0); env.frames(3); ok(B.phase === 'roll' && oj.P.y < 0.01, 'pad A rolls and does not jump'); let n = 0; while (B.phase !== 'aim' && B.on && n++ < 900) env.frames(1); ok(B.rolls.length === 1, 'pad roll counted');
  press(1); env.frames(2); ok(!B.on && D.IN7.key === 'gutter', 'pad B leaves the lane');
  env.pads = []; env.frames(3);
}
// a mission starting ends the game cleanly
startOn(0); ok(B.on, 'game on'); oj.startMission(0); env.frames(4); oj.skipTalk(); env.frames(4); ok(!B.on && hud.classList.contains('hide'), 'bowling stops when a job starts'); L.bowlStart29lanes(0); ok(!B.on, 'no bowling while a job runs');
// the save has it
ok(JSON.parse(env.store.oddjobs_world_v1).r29lanes.best === best, 'best score saved');
ok(M.err === 0, 'no lanes errors so far: ' + M.firstErr);

// ============ run 2: continue from the save; the Podcast Studio ============
const A2 = boot(env.store, true); const o2 = A2.oj, L2 = A2.L, D2 = A2.D, e2 = A2.env, st = () => L2.st29lanes();
ok(o2.S.r29lanes && o2.S.r29lanes.best === best && o2.S.r29lanes.games === 1 + tries, 'bowling record loaded from the save'); ok(o2.S.rooms7.includes('gutter') && !o2.S.rooms7.includes('podcast'), 'found rooms loaded');
A2.goMat('gutter'); A2.act(); e2.frames(4); ok(D2.IN7.key === 'gutter' && !/NEW PLACE/.test(A2.toastTxt()), 'second visit is not a new place'); A2.inRoom(0, 18 / 2 - 0.6); ok(/GO OUTSIDE/.test(A2.prompt()), 'exit prompt'); A2.act(); e2.frames(4);
{ const m = D2.IN7.mats.find(q => q.key === 'gutter'); ok(!D2.IN7.room && Math.hypot(o2.P.x - (m.x + m.nx * 2.9), o2.P.z - m.z) < 1.5 && freeAt(D2, o2.P.x, o2.P.z, 0.45), 'back outside by the door, on free ground'); }
A2.goMat('podcast'); ok(/GO INSIDE: THE PODCAST STUDIO/.test(A2.prompt()), 'studio door prompt: ' + A2.prompt()); A2.act(); e2.frames(5);
ok(D2.IN7.key === 'podcast' && /NEW PLACE: THE PODCAST STUDIO/.test(A2.toastTxt()) && A2.toastTxt().includes('(2/' + D2.ROOM7_KEYS.length + ' found)'), 'studio found: ' + A2.toastTxt().replace(/\n/g, ' '));
ok(L2.M29lanes.tris.podcast < 10000, 'studio triangles ' + L2.M29lanes.tris.podcast);
const gear = L2.gearList29lanes(); ok(gear.length === 5 && gear.every(o => o.userData.gear29lanes === true && /^gear29lanes_/.test(o.name) && o.parent === D2.IN7.room.g) && ['micA', 'micB', 'mixer', 'headphones', 'recorder'].every(n => gear.some(o => o.userData.gearName === n)), 'five separate pieces of recording gear');
// the booth is glass with a door gap: you cannot walk through the glass
A2.inRoom(-4.5, -0.6); o2.P.z = D2.IN7.room.cz - 1.45; e2.frames(3); ok(Math.abs(o2.P.z - D2.IN7.room.cz + 1.4) > 0.4, 'glass is solid');
const panelOpen = () => !e2.el('panel').classList.contains('hide');
const toMic = () => A2.inRoom(-4.3, -2.35);
toMic(); ok(/GUEST SPOT/.test(A2.prompt()), 'mic prompt: ' + A2.prompt());
const c1 = o2.S.coins; A2.act(); e2.frames(2);
ok(panelOpen() && o2.mode === 'menu' && L2.GS29lanes.on, 'guest spot panel open');
{ const btns = [...e2.el('pcard').querySelectorAll('button')]; ok(btns.length === 4 && btns.every(b => parseInt(b.style.minHeight) >= 44) && /^CANCEL/.test(btns[3].textContent), 'three replies and a cancel, thumb sized'); ok(/CALLER 1 OF 3/.test(e2.el('pcard').textContent), 'caller 1'); }
const pickPts = want => { const G = L2.GS29lanes, q = L2.CALLS29lanes[G.qs[G.i]]; const k = G.order.findIndex(r => q[1][r][1] === want); e2.el('g29r' + k).click(); e2.frames(1); };
pickPts(2); ok(/CALLER 2 OF 3/.test(e2.el('pcard').textContent), 'caller 2'); pickPts(2); pickPts(2);
ok(!L2.GS29lanes.on && L2.GS29lanes.lastStars === 5 && o2.S.coins === c1 + 15, 'three dry answers: five stars, $15'); ok(/★★★★★/.test(e2.el('pcard').textContent) && e2.el('g29d'), 'result card');
ok(!e2.el('news').classList.contains('hide') && /FIVE STARS FOR "LOST & FOUND HOUR"/.test(e2.el('news').querySelector('.ln').textContent), 'Channel Six ticker: ' + e2.el('news').querySelector('.ln').textContent);
ok(st().spots === 1 && st().bestRating === 5 && Math.abs(st().nextSpot - st().clock - 3) < 1e-9, 'count, best rating, cooldown set');
e2.el('g29d').click(); e2.frames(2); ok(!panelOpen() && o2.mode === 'play', 'DONE closes the panel');
// cooldown: no second spot, however often you ask; winding the clock does not help; played time does
toMic(); A2.act(); e2.frames(2); ok(!panelOpen() && o2.mode === 'talk', 'cooldown: the hosts send you away'); o2.skipTalk(); e2.frames(2); ok(st().spots === 1 && o2.S.coins === c1 + 15, 'nothing paid on cooldown');
{ const k0 = st().clock; e2.frames(300); const dk = st().clock - k0; ok(dk > 0.09 && dk < 0.11, 'the cooldown clock runs with game time (' + dk.toFixed(3) + ' h in 5 s)'); const k1 = st().clock; o2.setClock((o2.S.time + 5) % 24); e2.frames(3); ok(st().clock - k1 < 0.01, 'jumping the clock does not shorten the cooldown'); }
L2.guestStart29lanes(); ok(!panelOpen(), 'still on cooldown'); o2.skipTalk(); e2.frames(2);
st().clock += 3; // three game hours later
toMic(); A2.act(); e2.frames(2); ok(panelOpen() && L2.GS29lanes.on, 'after the cooldown the mic is open again');
const c2 = o2.S.coins; pickPts(0); pickPts(0); pickPts(0); ok(L2.GS29lanes.lastStars === 1 && o2.S.coins === c2 + 2 && st().spots === 2 && st().bestRating === 5, 'three bad answers: one star, $2, best stays 5'); ok(/ONE STAR/.test(e2.el('news').querySelector('.ln').textContent), 'one-star ticker');
e2.tap('Escape'); e2.frames(2); ok(!panelOpen() && o2.mode === 'play', 'Escape closes the result');
ok(L2.rating29lanes(0) === 1 && L2.rating29lanes(2) === 2 && L2.rating29lanes(3) === 3 && L2.rating29lanes(5) === 4 && L2.rating29lanes(6) === 5, 'rating table');
// walking out: cancel button and Escape, no pay and no cooldown
st().clock += 3; toMic(); A2.act(); e2.frames(2); const c3 = o2.S.coins, n3 = st().nextSpot; pickPts(2); e2.el('g29x').click(); e2.frames(2); ok(!panelOpen() && !L2.GS29lanes.on && o2.S.coins === c3 && st().nextSpot === n3 && st().spots === 2, 'cancel: nothing paid, no cooldown');
toMic(); A2.act(); e2.frames(2); ok(panelOpen(), 'open again'); e2.tap('Escape'); e2.frames(3); ok(!panelOpen() && !L2.GS29lanes.on && o2.mode === 'play' && o2.S.coins === c3, 'Escape walks out');
{ // pad: A picks the focused reply, B cancels
  const pad = { connected: true, id: 'Xbox test pad', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; e2.pads = [pad];
  const press = (i, n = 2) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; e2.frames(n); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; e2.frames(2); };
  toMic(); press(3); ok(panelOpen() && L2.GS29lanes.i === 0, 'pad Y opens the guest spot'); press(13); press(0); ok(L2.GS29lanes.i === 1 && panelOpen(), 'pad A answers the caller'); press(1); ok(!panelOpen() && o2.mode === 'play', 'pad B walks out'); e2.pads = []; e2.frames(3);
}
// missing gear (the later mission hides it): no show
gear[0].visible = false; toMic(); A2.act(); e2.frames(2); ok(!panelOpen() && o2.mode === 'talk', 'no guest spot without the mics'); o2.skipTalk(); gear[0].visible = true; e2.frames(2);
// guards
o2.HR.chase = true; L2.guestStart29lanes(); ok(!panelOpen(), 'no guest spot during a chase'); o2.HR.chase = false;
// the other spots in the room talk without errors
for (const s of D2.IN7.room.spots) { if (/GUEST SPOT/.test(s.label)) continue; s.go(); e2.frames(2); o2.skipTalk(); e2.frames(1); }
ok(o2.mode === 'play', 'studio talk spots'); A2.inRoom(0, 12 / 2 - 0.6); A2.act(); e2.frames(4); ok(!D2.IN7.room, 'left the studio');
// ON AIR lights at night
o2.setClock(22); e2.frames(40); ok(L2.night29lanes() && L2.EXT29lanes.glow.material.emissiveIntensity > 1 && L2.EXT29lanes.onAir.material.color.r === 1, 'ON AIR lit at night');
o2.setClock(12); e2.frames(40); ok(L2.EXT29lanes.glow.material.emissiveIntensity === 0 && L2.EXT29lanes.onAir.material.color.r < 0.5 && L2.EXT29lanes.tip.material.emissiveIntensity === 0, 'ON AIR dark by day');
// phone merge: let it run, then make sure the animated sign was left alone and nothing broke
e2.frames(500); { const P28 = D2.M28phone; ok(!P28 || P28.err === 0, 'phone merge errors: ' + (P28 && P28.firstErr)); ok(!L2.EXT29lanes.glow._mg28 && !L2.EXT29lanes.onAir._mg28 && L2.EXT29lanes.glow.layers.mask !== 0, 'ON AIR sign not merged away');
  let left = 0, total = 0; L2.EXT29lanes.g.traverse(o => { if (!o.isMesh || o.userData.isOutline) return; total++; if (o.layers.mask !== 0) left++; }); console.log('exterior:', L2.M29lanes.tris.exterior, 'triangles in', L2.M29lanes.tris.exteriorMeshes, 'meshes with outlines before merging;', left, 'of', total, 'own meshes still drawn separately after the merges; phone merge groups', P28 && P28.merged); ok(left <= 24, 'exterior draw calls after merging: ' + left); }
o2.setClock(22); e2.frames(40); ok(L2.EXT29lanes.glow.material.emissiveIntensity > 1, 'ON AIR still lights after the merge');
// gutter room talk spots (run 2 has no mission running)
A2.goMat('gutter'); A2.act(); e2.frames(4); for (const s of D2.IN7.room.spots) { if (/^BOWL/.test(s.label)) continue; s.go(); e2.frames(2); o2.skipTalk(); e2.frames(1); } ok(o2.mode === 'play' && D2.IN7.key === 'gutter', 'alley talk spots');
e2.frames(1100); ok(o2.mode === 'play', 'idle in the alley (ambient lines)');
ok(L2.M29lanes.err === 0, 'no lanes errors in run 2: ' + L2.M29lanes.firstErr);
console.log('rooms: gutter', L2.M29lanes.tris.gutter, 'tris /', L2.M29lanes.tris.gutterMeshes, 'meshes; podcast', L2.M29lanes.tris.podcast, 'tris /', L2.M29lanes.tris.podcastMeshes, 'meshes');
ok(JSON.parse(e2.store.oddjobs_world_v1).r29lanes.spots === 2 && JSON.parse(e2.store.oddjobs_world_v1).r29lanes.bestRating === 5, 'guest spots saved');

// ============ run 3: an old save without S.r29lanes ============
{ const old = JSON.parse(e2.store.oddjobs_world_v1); delete old.r29lanes; old.rooms7 = (old.rooms7 || []).filter(k => k !== 'gutter' && k !== 'podcast'); old.coins = 40;
  const A3 = boot({ oddjobs_world_v1: JSON.stringify(old) }, true); const o3 = A3.oj, L3 = A3.L; A3.env.frames(10);
  ok(o3.S.r29lanes && o3.S.r29lanes.best === 0 && o3.S.r29lanes.spots === 0 && o3.S.r29lanes.nextSpot === 0, 'old save: S.r29lanes made lazily');
  A3.goMat('podcast'); A3.act(); A3.env.frames(4); ok(A3.D.IN7.key === 'podcast', 'old save: studio opens'); A3.inRoom(-4.3, -2.35); A3.act(); A3.env.frames(2); ok(L3.GS29lanes.on, 'old save: guest spot starts at once'); A3.env.tap('Escape'); A3.env.frames(3);
  A3.inRoom(0, 5.4); A3.act(); A3.env.frames(4); A3.goMat('gutter'); A3.act(); A3.env.frames(4); A3.inRoom(L3.BWL29lanes.LX[2], 3.0); A3.act(); A3.env.frames(3); ok(L3.BW29lanes.on && o3.S.coins === 40 + 5 + 5 - 4, 'old save: bowling starts (' + o3.S.coins + ')'); A3.env.tap('Escape'); A3.env.frames(3);
  // New Game from here: state is fresh again
  ok(L3.M29lanes.err === 0, 'no lanes errors in run 3: ' + L3.M29lanes.firstErr); }

console.log('checks', checks, 'fails', fails, TOUCH ? '(touch)' : '(desktop)');
if (!fails) console.log('NO ERRORS');
