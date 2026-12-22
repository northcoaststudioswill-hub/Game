// Round 26, jobs agent: the Job Board, the JOBS page, six shift jobs, pay, rank, reputation, one shift a day, clean endings, save and reload.
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/jobs.html';
let fails = 0; const ok = (c, n, info) => { if (!c) { fails++; console.log('FAIL', n, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); } return !!c; };
const mk = store => { const env = makeEnv(Object.assign(touch ? { touch: true } : {}, store ? { storage: store } : {})); const oj = loadGame(env, HTML); return { env, oj, w: env.g.window }; };
let { env, oj, w } = mk();
const step = (n, l) => { try { env.frames(n); return true; } catch (e) { fails++; console.log('FAIL frames', l, e.message.slice(0, 600)); return false; } };
step(5, 'boot'); env.el('tNew').onclick(); oj.skipTalk(); step(90, 'start');
const J = w.__oj30jobs, D = J.dbg(), M = J.M30jobs, SH = J.SH30jobs, P = oj.P;
const errs = () => { const out = [M.err + (M.firstErr ? ':' + M.firstErr : '')]; for (const n of ['civic', 'guide', 'lanes', 'market', 'social']) { const o = w['__oj29' + n], m = o && o['M29' + n]; out.push(m ? m.err + (m.firstErr ? ':' + m.firstErr : '') : 'missing'); } return out; };
const clean = l => ok(errs().every(e => e === 0 || e === '0'), 'metrics err 0 ' + l, errs());
const panelOpen = () => !env.el('panel').classList.contains('hide');
const txt = id => (env.el(id) ? env.el(id).textContent : '');
const acts = () => D.interactables();
const find = re => acts().find(a => re.test(a.label));
// walk up to something and press the real ACT key
const press = (re, l) => { const it = find(re); if (!ok(it, 'act exists ' + (l || re), acts().map(a => a.label).slice(0, 30))) return false; P.x = it.x; P.z = it.z; step(2, 'at ' + re); const pr = txt('prompt'); if (!ok(re.test(pr) && !env.el('prompt').classList.contains('hide'), 'prompt shows ' + (l || re), pr)) { it.go(); step(1, 'go'); return true; } env.tap('KeyE'); return true; };
const closeAll = () => { for (let k = 0; k < 6 && oj.mode !== 'play'; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(3, 'close'); } };
const onFoot = () => { if (!P.onFoot) { oj.car.vx = oj.car.vz = 0; step(2, 'stop'); env.tap('KeyE'); step(40, 'exit'); } };
clean('after start');

// ---------- 1. the boards ----------
ok(M.boards === 2 && J.BOARD30jobs.list.length === 2, 'two boards', M);
for (const b of J.BOARD30jobs.list) {
  const L = oj.LANDMARKS[b.lm], d = Math.hypot(b.x - L.door.x, b.z - L.door.z);
  ok(d > 3 && d < 14, 'board by the door ' + b.lm, d);
  ok(!D.blockedAt(b.x, b.z, 0.9) && !D.blockedAt(b.fx, b.fz, 0.4), 'board on free ground ' + b.lm);
  ok(!D.onRoad(b.x, b.z, 5.4), 'board off the road and sidewalk ' + b.lm);
  ok(!D.doorBlocked24(b.x - 1.2, b.x + 1.2, b.z - 0.7, b.z + 0.7), 'board clear of doors ' + b.lm);
  ok(D.IN7.mats.every(m => Math.hypot(m.x - b.x, m.z - b.z) > 3.4), 'board clear of door mats ' + b.lm);
  ok(D.CIRC.filter(c => Math.hypot(c.x - b.x, c.z - b.z) < c.r + 0.9).length === 1, 'board has its own collision only ' + b.lm);
  ok((D.T20.lots || []).every(l => !(b.x > l.x0 && b.x < l.x1 && b.z > l.z0 && b.z < l.z1)), 'board on no lot ' + b.lm);
  if (D.STALLS29market) ok(D.STALLS29market.every(s => Math.hypot(s.fx - b.x, s.fz - b.z) > 4), 'board clear of stalls ' + b.lm);
  const others = acts().filter(a => !/JOB BOARD/.test(a.label) && Math.hypot(a.x - b.fx, a.z - b.fz) < 0.8); ok(!others.length, 'nothing else answers at the board ' + b.lm, others.map(a => a.label));
}
ok(M.tris < 3000 && M.meshes < 80, 'board cost', [M.tris, M.meshes]);
{ const b = J.BOARD30jobs.list[0]; P.x = b.fx; P.z = b.fz; step(3, 'at board'); ok(/JOB BOARD/.test(txt('prompt')), 'board prompt', txt('prompt')); env.tap('KeyE'); step(2, 'open board');
  ok(panelOpen() && /JOBS/.test(env.el('pcard').textContent) && w.document.querySelectorAll('#pcard .j30jobs').length === 6, 'board opens the JOBS page with six jobs');
  const small = [...w.document.querySelectorAll('#pcard button')].filter(x => !(parseFloat(x.style.minHeight) >= 44)); ok(!small.length, 'page buttons are 44 px or taller', small.map(x => x.id));
  env.tap('Escape'); step(3, 'esc'); ok(!panelOpen() && oj.mode === 'play', 'Escape closes the page'); }

// ---------- 2. pause menu page, waypoints ----------
oj.pauseMenu(); step(2, 'pause'); ok(env.el('mJobs30jobs') && /JOBS \(6\/6 OPEN TODAY\)/.test(txt('mJobs30jobs')), 'JOBS button in the pause menu', txt('mJobs30jobs'));
env.el('mJobs30jobs').onclick(); step(2, 'page'); ok(/ALSO HIRING/.test(env.el('pcard').textContent) && /Odd Rides/.test(env.el('pcard').textContent) && /GOOSE PROBLEM/.test(env.el('pcard').textContent), 'side work listed');
ok(!/REPO RUN|STALE/.test(env.el('pcard').textContent), 'parody givers are left off the page');
env.el('pB').onclick(); step(2, 'back'); ok(panelOpen() && env.el('mRes'), 'BACK returns to the pause menu'); env.el('mJobs30jobs').onclick(); step(2, 'page again');
env.el('jW30jobs0').onclick(); step(3, 'wp job'); ok(!panelOpen() && oj.S.r29guide && oj.S.r29guide.wp === 'gas', 'job waypoint reuses the Town Guide waypoint', oj.S.r29guide);
oj.tp(-150, -9); step(30, 'guide arrow'); ok(!env.el('arrow').classList.contains('hide'), 'guide arrow shows');
oj.pauseMenu(); env.el('mJobs30jobs').onclick(); step(2, 'page 3'); { const b = [...w.document.querySelectorAll('#pcard button')].find(x => /^jS30jobsW/.test(x.id)); ok(b, 'side waypoint button'); b.onclick(); step(5, 'wp side'); }
ok(J.st().wp && !oj.S.r29guide.wp, 'own waypoint set, the guide one cleared', [J.st().wp, oj.S.r29guide.wp]);
step(30, 'own arrow'); ok(J.AR30jobs.mine && !env.el('arrow').classList.contains('hide') && !env.el('wp30jobs').classList.contains('hide') && /M$/.test(txt('wp30jobs')), 'green arrow and distance show', txt('wp30jobs'));
{ const a0 = M.arrow; oj.setHR(100); step(20, 'chase'); if (oj.HR.chase) { const a1 = M.arrow; step(20, 'chase 2'); ok(M.arrow === a1, 'arrow yields to a chase', [a0, a1, M.arrow]); } oj.setHR(0); oj.HR.chase = false; step(30, 'calm'); }
{ const wp = J.st().wp; P.x = wp.x + 2; P.z = wp.z + 2; step(10, 'arrive'); ok(!J.st().wp, 'waypoint clears on arrival'); step(5, 'after'); ok(env.el('wp30jobs').classList.contains('hide'), 'label hides'); }
clean('after waypoints');

// ---------- 3. pay and reputation hooks ----------
{ const c0 = oj.S.coins; ok(J.jobPay30jobs(-50, 'test') === 0 && oj.S.coins === c0, 'pay is never negative'); ok(J.jobPay30jobs(12.4, 'test') === 12 && oj.S.coins === c0 + 12, 'pay rounds and lands');
  ok(/PAYSLIP: TEST/.test(txt('toast')) && /NET \+\$12/.test(txt('toast')) && /-\$0/.test(txt('toast')), 'payslip toast', txt('toast')); ok(J.jobPay30jobs(NaN) === 0 && J.jobPay30jobs('x') === 0, 'bad amounts pay nothing');
  const r = J.jobRep30jobs(); ok(r >= 0 && r <= 100 && r === 10, 'reputation starts at 10', r); }

// ---------- helpers for shifts ----------
const SP = J.spots();
const signOn = (id, re) => { closeAll(); onFoot(); const s = SP[id]; if (s) { P.x = s[0]; P.z = s[1]; } step(3, 'at spot ' + id); const pr = txt('prompt'); ok(re.test(pr), 'sign-on prompt ' + id, pr); env.tap('KeyE'); step(2, 'talk ' + id); ok(oj.mode === 'talk', 'the giver talks ' + id, oj.mode); oj.skipTalk(); step(3, 'begun ' + id); return ok(SH.on && SH.id === id, 'shift running ' + id, [SH.on, SH.id]); };
const result = (id, l) => { step(3, 'result ' + id); const r = SH.last; ok(!SH.on && r && r.id === id, 'shift ended ' + l, r); ok(panelOpen() && env.el('jX30jobs'), 'result panel ' + l, env.el('pcard').textContent.slice(0, 80)); ok(env.el('gig').classList.contains('hide'), 'shift HUD gone ' + l); return r; };
const closeResult = l => { if (env.el('jX30jobs')) env.el('jX30jobs').onclick(); step(3, 'close result'); ok(!panelOpen() && oj.mode === 'play', 'result closes ' + l, oj.mode); };
const go = re => { const a = (J.acts() || []).find(x => re.test(x.label)); if (!a) return false; P.x = a.x; P.z = a.z; step(1, 'to ' + re); const b = (J.acts() || []).find(x => re.test(x.label)); if (b) b.go(); return true; };
const pressShift = re => { const a = (J.acts() || []).find(x => re.test(x.label)); if (!a) return false; P.x = a.x; P.z = a.z; step(2, 'to ' + re); if (!re.test(txt('prompt'))) { ok(false, 'shift prompt ' + re, txt('prompt')); a.go(); return true; } env.tap('KeyE'); return true; };
const newDay = () => { J.st().hrs = (Math.floor(J.st().hrs / 24) + 1) * 24 + 0.01; step(3, 'new day'); };
const setRank = (id, rk) => { J.rec(id).xp = J.XP30jobs[rk]; };

// ---------- 4. pump attendant (a good shift, full length) ----------
function playPump(lazy, maxFrames) {
  let n = 0;
  while (SH.on && n < (maxFrames || 8000)) {
    const d = SH.d, c = d.cars.find(x => x.st === 'wait');
    if (c && !lazy) { if (c.step === 0) { go(new RegExp('NOZZLE: PUMP ' + (c.want + 1))); go(new RegExp('FILL UP: WANTS PUMP ' + (c.want + 1))); } else { go(/TAKE THE SQUEEGEE/); go(/DO THE WINDOWS/); } }
    if (D.IS_TOUCH && !env.el('talk').classList.contains('hide') && /CUSTOMER AT THE PUMP/.test(env.el('talk').textContent)) bubble++; if (/CUSTOMER AT THE PUMP/.test(txt('toast') + env.el('talk').textContent)) barks++;
    if (!step(6, 'pump')) break; n += 6;
  }
}
let bubble = 0, barks = 0;
if (signOn('pump', /WORK: PUMP ATTENDANT \(TRAINEE\)/)) {
  ok(J.rec('pump').d === J.day() + 1 && SH.T0 === 90 && SH.d.cars.length === 2, 'pump shift set up', [SH.T0, SH.d.cars.length]);
  step(150, 'first car'); ok(!env.el('gig').classList.contains('hide') && /PUMP ATTENDANT/.test(txt('gigname')) && /Served 0\/6/.test(txt('gigobj')), 'shift HUD', [txt('gigname'), txt('gigobj'), txt('gigsub')]);
  { let n = 0; while (!SH.d.cars.some(x => x.st === 'wait') && n++ < 400) step(2, 'wait car'); const c = SH.d.cars.find(x => x.st === 'wait'); ok(c && c.mesh.visible && c.lab && c.lab.visible, 'a car pulls in with its order shown');
    if (c) { ok(pressShift(/FILL UP/), 'fill prompt'); step(2, 'no nozzle'); ok(SH.d.served === 0, 'no nozzle, no service');
      go(new RegExp('NOZZLE: PUMP ' + ((c.want + 1) % 3 + 1))); go(/FILL UP/); ok(SH.d.wrong === 1 && SH.d.carry === -1, 'wrong pump is noticed', SH.d.wrong);
      go(/PUMP 4/); ok(SH.d.carry === -1, 'pump four is resting');
      pressShift(new RegExp('NOZZLE: PUMP ' + (c.want + 1))); step(2, 'nozzle'); ok(SH.d.carry === c.want, 'nozzle in hand by the real ACT key', SH.d.carry); pressShift(/FILL UP/); step(2, 'served'); ok(SH.d.served === 1, 'right pump serves the car', SH.d.served); } }
  const c0 = oj.S.coins, rep0 = J.jobRep30jobs(); playPump(false);
  const r = result('pump', 'pump good'); ok(r && r.why === 'time' && r.g >= 2 && r.paid > 12 && r.paid <= 33 && oj.S.coins === c0 + r.paid, 'a good pump shift pays a modest wage', r); ok(J.jobRep30jobs() > rep0, 'reputation rises', [rep0, J.jobRep30jobs()]);
  ok(/PAYSLIP/.test(env.el('pcard').textContent) && /-\$0/.test(env.el('pcard').textContent) && /VERN/i.test(env.el('pcard').textContent), 'payslip and Vern on the panel');
  ok(SH.d.cars.every(c => !c.mesh || !c.mesh.parent), 'cars are cleared away'); closeResult('pump');
  ok(typeof w.__oj29social.relGet !== 'function' || w.__oj29social.relGet('vern') > 0, 'Vern thinks better of you', w.__oj29social.relGet && w.__oj29social.relGet('vern'));
}
// once a day
{ P.x = SP.pump[0]; P.z = SP.pump[1]; step(3, 'again'); ok(/DONE TODAY/.test(txt('prompt')), 'done today on the prompt', txt('prompt')); const s0 = M.starts; env.tap('KeyE'); step(2, 'again talk'); oj.skipTalk(); step(3, 'again 2'); ok(!SH.on && M.starts === s0, 'no second shift the same day'); ok(J.SPOT30jobs.labs.pump.visible === false, 'work tag hides when done'); }
clean('after pump');

// ---------- 5. produce runner ----------
if (signOn('produce', /WORK: PRODUCE RUNNER/)) {
  const d = SH.d; ok(d.stops.length === 3 && SH.T0 >= 70 && SH.T0 <= 150, 'three porches, 70 to 150 seconds', [d.stops.length, SH.T0]);
  ok(d.stops.every(s => !D.blockedAt(s.x, s.z, 1)), 'porch stops are reachable'); ok(J.MK30jobs.list.slice(0, 3).every(g => g.visible), 'porch markers show');
  D.G10.offerT = 0.01;   step(30, 'arrow'); ok(J.AR30jobs.mine && /PRODUCE RUNNER/.test(txt('wp30jobs')), 'arrow points at the nearest porch', txt('wp30jobs'));
  oj.enter(); step(40, 'in car'); ok(!P.onFoot, 'in the car');
  oj.car.lastImp = 0; const car = oj.car; car.x = d.stops[0].x; car.z = d.stops[0].z; car.vx = car.vz = 0; step(4, 'stop 1'); ok(d.delivered === 1 && d.stops[0].done, 'first porch', d.delivered);
  const i0 = d.intact; car.x = d.stops[1].x + 20; car.z = d.stops[1].z; car.vx = 12; step(40, 'coast'); ok(d.intact <= i0 && d.delivered === 1, 'load never improves, no delivery at speed or at a distance', [d.intact, d.delivered]);
  car.vx = car.vz = 0; car.x = d.stops[1].x; car.z = d.stops[1].z; step(4, 'stop 2'); car.vx = car.vz = 0; car.x = d.stops[2].x; car.z = d.stops[2].z; step(6, 'stop 3');
  ok(!D.G10.fare && D.G10.offerT >= 4, 'no fare is offered during a shift', D.G10.offerT);
  const r = result('produce', 'produce'); ok(r && r.why === 'done' && r.g >= 1 && r.paid > 0, 'produce run done', r); ok(env.el('gigmeter').classList.contains('hide'), 'intact meter hidden'); closeResult('produce'); ok(J.MK30jobs.list.every(g => !g.visible), 'markers cleared');
}
clean('after produce');
// spill everything: the shift fails with show-up pay and June is not pleased
newDay();
{ const rel0 = w.__oj29social.relGet ? w.__oj29social.relGet('june') : 0; if (signOn('produce', /WORK: PRODUCE RUNNER/)) { oj.car.x = SP.produce[0] + 4; oj.car.z = SP.produce[1]; oj.enter(); step(30, 'in'); SH.d.intact = -1; step(3, 'gone');
  const r = result('produce', 'produce spilled'); ok(r && r.why === 'fail' && r.g === 0 && r.paid === 5, 'a spilled load gets show-up pay only', r); ok(/soup|some/i.test(env.el('pcard').textContent), 'June has a word'); closeResult('spill');
  if (w.__oj29social.relGet) ok(w.__oj29social.relGet('june') < rel0, 'a botched shift costs a little standing', [rel0, w.__oj29social.relGet('june')]); } oj.car.vx = oj.car.vz = 0; oj.car.yawRate = 0; }

// ---------- 6. plumbing call-out ----------
onFoot();
if (signOn('plumb', /WORK: PLUMBING CALL-OUT/)) {
  const d = SH.d; ok(d.phase === 'drive' && SH.T0 >= 60 && SH.T0 <= 150, 'call-out set up', [d.phase, SH.T0]); ok(!(J.acts() || []).length, 'no valves until you arrive');
  step(20, 'arrow'); ok(J.AR30jobs.mine, 'arrow to the call-out');
  oj.enter(); step(40, 'in car'); oj.car.x = d.dest[0] + 3; oj.car.z = d.dest[1]; oj.car.vx = oj.car.vz = 0; step(6, 'arrive');
  ok(d.phase === 'valves' && d.valves.length === 4, 'four valves at the call-out', [d.phase, d.valves.length]); ok(d.valves.every(v => !D.blockedAt(v.x, v.z, 0.3) && v.lab && v.g.parent), 'valves stand on free ground with a reading');
  ok(new Set(d.valves.map(v => v.psi)).size === d.valves.length, 'readings differ', d.valves.map(v => v.psi));
  ok(!(J.acts() || []).length, 'valves want you on foot'); onFoot(); ok(P.onFoot, 'out of the car');
  const sorted = d.valves.slice().sort((a, b) => b.psi - a.psi), t0 = SH.t; go(new RegExp('\\(' + sorted[3].psi + ' PSI\\)')); ok(d.wrong === 1 && SH.t < t0 - 5 && !sorted[3].closed, 'the lowest valve first is wrong and costs time', [d.wrong, t0, SH.t]);
  pressShift(new RegExp('\\(' + sorted[0].psi + ' PSI\\)')); step(2, 'v0'); ok(sorted[0].closed && d.closed === 1 && !sorted[0].lab, 'highest valve closes by the real ACT key');
  for (let i = 1; i < 4; i++) { go(new RegExp('\\(' + sorted[i].psi + ' PSI\\)')); step(2, 'v' + i); }
  const r = result('plumb', 'plumb'); ok(r && r.why === 'done' && r.g >= 2 && r.paid > 15 && r.paid <= 38, 'call-out done', r); ok(/MARCUS/i.test(env.el('pcard').textContent), 'Marcus signs it off'); ok(d.valves.every(v => !v.g.parent), 'valves cleared'); closeResult('plumb');
}
clean('after plumb');

// ---------- 7. stall minder ----------
if (signOn('stall', /WORK: STALL MINDER/)) {
  const d = SH.d; step(40, 'first shopper'); ok(d.phase === 'fetch' && d.order.length === 2 && J.CUST30jobs.rig.root.visible, 'a shopper orders two things', [d.phase, d.order.length]);
  ok(/Then/.test(d.text) && txt('gigobj').includes(d.text), 'the order is said and shown at first', [d.text, txt('gigobj')]);
  step(330, 'forget'); ok(/From memory/.test(txt('gigobj')) && !txt('gigobj').includes(d.text), 'then it is from memory', txt('gigobj'));
  const word = s => new RegExp('FETCH: ' + ({ candles: 'A CANDLE', jam: 'JAM', fry: 'A FRITTER', lamps: 'A LAMP', luck: 'A BENT WASHER', treats: 'DOG TREATS' })[s.id] + '$');
  go(/ASK AGAIN/); ok(d.asked === 1 && d.showT > 0, 'asking again is allowed');
  pressShift(word(d.order[0])); step(2, 'f1'); ok(d.got === 1, 'first item by the real ACT key', d.got); go(word(d.order[1])); go(/HAND OVER/); ok(d.served === 1 && d.pts > 0.7 && d.pts < 1, 'order handed over, a little off for asking', [d.served, d.pts]);
  step(120, 'second'); { const wrong = d.stalls.find(s => s !== d.order[0]); go(word(wrong)); ok(d.wrong === 1 && d.served === 2 && d.phase === 'gap', 'a wrong item loses the shopper', [d.wrong, d.served]); }
  for (let k = 0; k < 2; k++) { step(130, 'shopper'); for (const s of d.order.slice()) go(word(s)); go(/HAND OVER/); }
  step(5, 'end'); const r = result('stall', 'stall'); ok(r && r.why === 'done' && r.g >= 1 && r.paid > 0 && r.paid <= 31, 'stall shift done', r); ok(!J.CUST30jobs.rig.root.visible, 'shopper leaves'); closeResult('stall');
}
clean('after stall');

// ---------- 8. meter reader ----------
if (signOn('meter', /WORK: METER READER/)) {
  const d = SH.d; ok(d.g.length === 5 && d.g.every(o => !D.blockedAt(o.x, o.z, 0.4)), 'five gauges on free ground', d.g.length);
  { const vals = d.g.map(o => o.val), odd = vals[d.odd], rest = vals.filter((_, i) => i !== d.odd); ok(rest.every(v => Math.abs(v - odd) >= 7) && Math.max(...rest) - Math.min(...rest) <= 2, 'one gauge is clearly off', vals); }
  pressShift(/READ GAUGE 1$/); step(2, 'g1'); ok(d.g[0].read && /GAUGE 1: \d+ HZ/.test(txt('toast')), 'reading by the real ACT key', txt('toast'));
  for (let i = 2; i <= 5; i++) go(new RegExp('READ GAUGE ' + i + '$')); step(12, 'hud'); ok(d.readN === 5 && /All read/.test(txt('gigobj')) && /1:\d+/.test(txt('gigsub')), 'all read, the HUD keeps the numbers', [txt('gigobj'), txt('gigsub')]);
  pressShift(/REPORT THE ODD GAUGE/); step(2, 'report'); ok(panelOpen() && env.el('jG30jobs0') && /HZ/.test(txt('jG30jobs0')), 'report panel lists the readings', txt('jG30jobs0'));
  env.el('jGx30jobs').onclick(); step(2, 'keep'); ok(SH.on && oj.mode === 'play', 'BACK keeps the shift going'); go(/REPORT THE ODD GAUGE/); step(2, 'report 2'); env.el('jG30jobs' + d.odd).onclick();
  const r = result('meter', 'meter'); ok(r && r.g === 3 && r.paid >= 22 && r.paid <= 29, 'the right gauge pays full marks', r); ok(/CACHE/i.test(env.el('pcard').textContent), 'Lil Cache signs it off'); closeResult('meter');
}
clean('after meter');

// ---------- 9. pin monkey (inside Gutter Lanes) ----------
closeAll(); onFoot(); D.enterRoom7('gutter'); step(30, 'in gutter');
if (ok(D.IN7.room && D.IN7.key === 'gutter', 'inside Gutter Lanes')) {
  const R = D.IN7.room; ok(find(/WORK: PIN MONKEY/), 'pin monkey sign-on is inside'); ok(find(/BOWL: LANE 1/), 'bowling still on offer before the shift');
  P.x = R.cx + J.PINSPOT30jobs[0]; P.z = R.cz + J.PINSPOT30jobs[1]; step(3, 'pin spot'); ok(/WORK: PIN MONKEY/.test(txt('prompt')), 'pin prompt', txt('prompt')); env.tap('KeyE'); step(2, 't'); oj.skipTalk(); step(3, 'b');
  if (ok(SH.on && SH.id === 'pins', 'pin shift running')) {
    ok(!find(/BOWL/) && find(/WALK OUT/), 'no bowling on shift, the way out is marked');
    let n = 0, sawRack = false, sawBall = false, usedKey = false;
    while (SH.on && n < 7000) { const d = SH.d;
      for (let i = 0; i < 3; i++) { const e = d.ev[i]; if (!e) continue;
        if (e.type === 'rack') { if (!sawRack) { sawRack = true; ok(D.BW29lanes.lanes[i].pins.some(m => m.rotation.x > 1), 'pins lie down on the lane'); }
          if (!usedKey) { usedKey = true; pressShift(new RegExp('RESET THE PINS: LANE ' + (i + 1))); step(2, 'reset'); ok(!d.ev[i] && D.BW29lanes.lanes[i].pins.every(m => m.rotation.x === 0), 'reset by the real ACT key stands them up'); } else go(new RegExp('RESET THE PINS: LANE ' + (i + 1))); }
        else { if (!sawBall) { sawBall = true; go(new RegExp('LANE ' + (i + 1) + ' WANTS A BALL')); ok(d.ev[i] && !d.carry, 'no ball, no hand-over'); } go(/TAKE A BALL/); go(new RegExp('HAND OVER THE BALL: LANE ' + (i + 1))); } }
      if (!step(8, 'pins')) break; n += 8; }
    ok(sawRack && sawBall, 'both kinds of call came up', [sawRack, sawBall]);
    const r = result('pins', 'pins'); ok(r && r.why === 'time' && r.g >= 2 && r.paid >= 15 && r.paid <= 31, 'a good pin shift', r); ok(/SHOE COUNTER/.test(env.el('pcard').textContent), 'the shoe counter signs it off'); closeResult('pins');
    ok(find(/BOWL: LANE 1/), 'bowling is back after the shift');
  }
  D.exitRoom7(); step(20, 'out');
}
clean('after pins');
ok(J.st().shifts === 7 && Object.keys(J.st().jobs).length === 6, 'six jobs worked', J.st());
{ oj.pauseMenu(); step(2, 'pm'); ok(/JOBS \(1\/6/.test(txt('mJobs30jobs')), 'only the pump job (worked yesterday) is open', txt('mJobs30jobs')); oj.closePanel(); step(2, 'c'); }

// ---------- 10. ranks: harder and better paid ----------
newDay(); ok(M.days >= 1 && !J.doneToday('pump'), 'a new day reopens the shifts');
setRank('pump', 1); setRank('plumb', 2); setRank('meter', 2); setRank('stall', 2); setRank('produce', 2); setRank('pins', 2);
if (signOn('pump', /WORK: PUMP ATTENDANT \(REGULAR\)/)) { ok(SH.rank === 1 && SH.d.cars.length === 3 && SH.d.target === 8 && SH.T0 === 100, 'rank two pump shift is bigger', [SH.d.cars.length, SH.d.target, SH.T0]); ok(find(/TAKE THE SQUEEGEE/), 'squeegee on offer');
  SH.d.sq = 1; let n = 0; while (!SH.d.cars.some(x => x.st === 'wait') && n++ < 500) step(2, 'car'); const c = SH.d.cars.find(x => x.st === 'wait');
  if (ok(c && c.sq, 'a car wants windows too')) { go(/TAKE THE SQUEEGEE/); go(/FILL UP/); ok(c.step === 0 && SH.d.served === 0, 'fuel comes first'); go(new RegExp('NOZZLE: PUMP ' + (c.want + 1))); go(/FILL UP/); ok(c.step === 1, 'filled, windows next'); go(/TAKE THE SQUEEGEE/); go(/DO THE WINDOWS/); ok(SH.d.served === 1, 'windows done, car served'); }
  SH.t = 14; playPump(false, 1200); const r = result('pump', 'pump rank 2'); ok(r && r.paid <= 50, 'rank two pay stays inside its band', r); closeResult('pump2'); }
if (signOn('meter', /WORK: METER READER \(TRUSTED\)/)) { const d = SH.d; ok(d.g.length === 7 && d.mem, 'night watch: seven gauges, nothing written down'); go(/READ GAUGE 1$/); step(12, 'h'); ok(!/\d:\d/.test(txt('gigsub')) && /remember/i.test(txt('gigsub')), 'HUD keeps no numbers', txt('gigsub'));
  go(/REPORT/); step(2, 'p'); ok(!/HZ/.test(txt('jG30jobs0')), 'the report panel keeps no numbers either', txt('jG30jobs0')); const wrong = (d.odd + 1) % d.g.length; env.el('jG30jobs' + wrong).onclick(); const r = result('meter', 'meter wrong'); ok(r && r.g === 0 && r.paid === 5, 'the wrong gauge is a botched shift', r); closeResult('meter wrong'); }
if (signOn('plumb', /WORK: PLUMBING CALL-OUT \(TRUSTED\)/)) { const d = SH.d; P.x = d.dest[0] + 2; P.z = d.dest[1] + 2; step(6, 'walk up'); ok(d.phase === 'valves' && d.valves.length === 6 && d.drift > 0, 'six drifting valves', [d.valves.length, d.drift]);
  const before = d.valves.map(v => v.psi).join(); step(440, 'drift'); ok(d.valves.map(v => v.psi).join() !== before && d.valves.every(v => v.lab && v.lab.parent), 'the numbers drift and are relabelled');
  // 11. leaving the area ends the shift cleanly
  P.x += 80; step(60, 'away'); ok(SH.on && SH.away > 0 && /COME BACK/.test(txt('toast')), 'a warning first', txt('toast')); step(300, 'gone'); const r = result('plumb', 'left'); ok(r && r.why === 'left' && r.paid === 0 && !r.full, 'walking off ends it with no pay', r); ok(/ABANDONED/.test(env.el('pcard').textContent), 'abandoned panel'); closeResult('left'); ok(d.valves.every(v => !v.g.parent && (!v.lab || !v.lab.parent)), 'valves and labels cleared'); }
clean('after ranks');

// ---------- 12. quitting, a chase, a story job, a gig ----------
{ const rep0 = J.jobRep30jobs(); if (signOn('stall', /WORK: STALL MINDER \(TRUSTED\)/)) { step(40, 's'); ok(SH.d.order.length === 4, 'four things an order at the top rank', SH.d.order.length);
  env.tap('Escape'); step(3, 'pause'); ok(panelOpen() && env.el('mQuit30jobs'), 'QUIT SHIFT in the pause menu'); const t = SH.t; step(60, 'paused'); ok(SH.t === t, 'the clock stops while paused');
  env.el('mJobs30jobs').onclick(); step(2, 'page'); ok(env.el('jQ30jobs'), 'QUIT on the JOBS page'); env.el('jQ30jobs').onclick(); const r = result('stall', 'quit'); ok(r && r.why === 'quit' && r.paid === 0 && J.jobRep30jobs() < rep0, 'quitting pays nothing and costs reputation', [r, rep0, J.jobRep30jobs()]); closeResult('quit'); ok(J.doneToday('stall'), 'a quit shift still used the day'); } }
if (signOn('produce', /WORK: PRODUCE RUNNER \(TRUSTED\)/)) { ok(SH.d.stops.length >= 4, 'more porches at the top rank', SH.d.stops.length); oj.enter(); step(40, 'in'); const car = oj.car, s = SH.d.stops[0]; car.x = s.x; car.z = s.z; car.vx = car.vz = 0; step(4, 'one');
  oj.setHR(100); let n = 0; while (!oj.HR.chase && n++ < 200) step(2, 'heat'); if (ok(oj.HR.chase, 'Todd gives chase')) { step(3, 'chase'); const r = SH.last; ok(!SH.on && r && r.why === 'chase' && !r.full && r.paid > 0 && r.paid < 20, 'a chase cuts the shift short with half pay for the part done', r); ok(panelOpen() && /CUT SHORT/.test(env.el('pcard').textContent), 'cut short panel'); closeResult('chase');
    P.onFoot || onFoot(); const s0 = M.starts, sp = SP.produce; P.x = sp[0]; P.z = sp[1]; step(3, 'spot in chase'); ok(!/WORK:/.test(txt('prompt')), 'no sign-on while Todd chases', txt('prompt')); ok(J.offer('meter') === false && M.starts === s0, 'offer refused in a chase'); }
  oj.setHR(0); oj.HR.chase = false; for (const c of oj.HR.cops.splice(0)) { try { D.world.remove(c.mesh || c.car && c.car.mesh); } catch (e) { } } step(60, 'calm'); }
closeAll(); onFoot(); newDay();
if (signOn('meter', /WORK: METER READER/)) { oj.startMission(0); step(3, 'story'); const r = SH.last; ok(!SH.on && r && r.why === 'story' && oj.MS, 'a story job ends the shift and runs', [r && r.why, !!oj.MS]); ok(!env.el('jX30jobs') || !panelOpen(), 'no panel over the story'); oj.skipTalk(); step(30, 'mission');
  ok(!env.el('gig').classList.contains('hide'), 'the mission has the HUD'); const s0 = M.starts; ok(J.offer('pump') === false && J.start('pump') === false && M.starts === s0, 'no shift during a mission'); ok(!find(/WORK:/), 'no sign-on spots during a mission'); ok(J.SPOT30jobs.labs.pump.visible === false || (step(40, 'vis'), J.SPOT30jobs.labs.pump.visible === false), 'work tags hide during a mission');
  oj.win(); for (let k = 0; k < 8; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(30, 'after mission'); } ok(!oj.MS, 'mission over'); }
closeAll(); onFoot();
if (signOn('pump', /WORK: PUMP ATTENDANT/)) { oj.startGig('goose'); step(3, 'gig'); ok(!SH.on && SH.last.why === 'gig' && oj.GIG.on, 'a side gig ends the shift', SH.last.why); const s0 = M.starts; ok(J.offer('plumb') === false && M.starts === s0, 'no shift during a gig'); oj.endGig(false); step(20, 'gig over'); }
closeAll(); clean('after endings');
// going indoors during an outdoor shift
if (signOn('plumb', /WORK: PLUMBING CALL-OUT/)) { D.enterRoom7('flowpros'); step(5, 'indoors'); const r = SH.last; ok(!SH.on && r.why === 'room', 'going indoors ends an outdoor shift', r && r.why); closeAll(); D.exitRoom7(); step(20, 'out'); }
// a lazy pump shift: everyone drives off
newDay(); setRank('pump', 0);
if (signOn('pump', /WORK: PUMP ATTENDANT \(TRAINEE\)/)) { const rep0 = J.jobRep30jobs(); playPump(true); ok(bubble === 0 && barks > 0, 'customers bark (on a phone as toasts, so the stick stays live)', [bubble, barks]); const r = result('pump', 'pump lazy'); ok(r && r.g === 0 && r.paid === 5 && J.jobRep30jobs() < rep0 && SH.d.lost > 2, 'doing nothing is a botched shift', [r, SH.d.lost]); closeResult('lazy'); }
// promotion through play
newDay(); J.rec('meter').xp = 2; if (signOn('meter', /WORK: METER READER \(TRAINEE\)/)) { const d = SH.d; for (let i = 1; i <= d.g.length; i++) go(new RegExp('READ GAUGE ' + i + '$')); go(/REPORT/); step(2, 'p'); env.el('jG30jobs' + d.odd).onclick(); const r = result('meter', 'promote'); ok(r && r.up && r.rank === 1 && /PROMOTED: REGULAR/.test(env.el('pcard').textContent), 'three stars at 2 xp promotes', r); closeResult('promote'); }
clean('after more shifts');

// ---------- 13. wander with random input near the new things ----------
{ const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space', 'KeyF', 'Escape', 'KeyM', 'KeyC']; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  newDay();
  for (const spot of [J.BOARD30jobs.list[0], J.BOARD30jobs.list[1], { fx: SP.pump[0], fz: SP.pump[1] }, { fx: SP.stall[0], fz: SP.stall[1] }, { fx: SP.meter[0], fz: SP.meter[1] }]) { closeAll(); onFoot(); P.x = spot.fx; P.z = spot.fz;
    for (let i = 0; i < 50; i++) { const c = codes[(rnd() * codes.length) | 0]; env.key(c, true); step(5 + ((rnd() * 18) | 0), 'wander'); env.key(c, false); if (oj.mode === 'talk' && rnd() < 0.7) oj.skipTalk(); }
    for (const c of codes) env.key(c, false); closeAll(); ok(oj.mode === 'play', 'back to play after wandering', oj.mode); if (SH.on) { J.end('quit'); closeAll(); } } }
clean('after wander');

// ---------- 14. cost ----------
if (touch) { let m = 0, hid = 0; J.BOARD30jobs.root.traverse(o => { if (o.isMesh) { m++; if (o._hb28) hid++; } }); ok(m > 0 && hid === m, 'the phone merge picked the boards up', [m, hid]); ok(Object.values(J.SPOT30jobs.labs).every(o => !o._hb28) && J.MK30jobs.list.every(o => !o._hb28), 'moving things are left alone by the merge'); }
{ let tris = 0, meshes = 0; J.BOARD30jobs.root.traverse(o => { if (o.isMesh && o.geometry) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); console.log('boards: triangles', Math.round(tris), 'meshes before merging', meshes, 'spots', M.spots); ok(tris < 12000, 'boards under budget', tris); }

// ---------- 15. save and reload; an old save without the key ----------
closeAll(); if (oj.MS) { oj.win(); for (let k = 0; k < 8; k++) { oj.skipTalk(); try { oj.closePanel(); } catch (e) { } step(30, 'settle'); } } if (oj.GIG.on) oj.endGig(false); onFoot(); oj.setHR(0); oj.HR.chase = false; newDay(); step(40, 'calm'); if (signOn('pump', /WORK: PUMP ATTENDANT/)) { J.end('quit'); closeAll(); }
const before = JSON.parse(JSON.stringify(J.st()));
w.dispatchEvent(new w.Event('beforeunload')); oj.pauseMenu(); const snap = JSON.parse(JSON.stringify(env.store));
{ const raw = JSON.parse(snap.oddjobs_world_v1 || '{}'); ok(raw.r30jobs && raw.r30jobs.jobs && raw.r30jobs.jobs.meter.xp === before.jobs.meter.xp, 'S.r30jobs is in the save', raw.r30jobs && Object.keys(raw.r30jobs)); }
{ const b = mk(snap); try { b.env.frames(5); b.env.el('tContinue').onclick(); b.oj.skipTalk(); b.env.frames(120); const J2 = b.w.__oj30jobs, s2 = J2.st();
    ok(s2.rep === before.rep && s2.shifts === before.shifts && s2.earned === before.earned && JSON.stringify(s2.jobs) === JSON.stringify(before.jobs), 'job progress reloads', [s2, before]);
    ok(J2.rank('meter') === 1 && J2.doneToday('pump') && !J2.doneToday('stall') && Math.abs(s2.hrs - before.hrs) < 0.5, 'rank and today survive a reload', [J2.rank('meter'), J2.doneToday('meter')]); ok(J2.M30jobs.err === 0 && J2.M30jobs.boards === 2 && b.oj.mode === 'play', 'reloaded clean', J2.M30jobs);
  } catch (e) { fails++; console.log('FAIL reload', e.message.slice(0, 500)); } }
{ const old = JSON.parse(snap.oddjobs_world_v1); delete old.r30jobs; delete old.r29guide; const st = { oddjobs_world_v1: JSON.stringify(old) }; const b = mk(st); try { b.env.frames(5); b.env.el('tContinue').onclick(); b.oj.skipTalk(); b.env.frames(120); const J2 = b.w.__oj30jobs;
    ok(J2.M30jobs.err === 0 && J2.jobRep30jobs() === 10 && J2.rank('pump') === 0 && !J2.doneToday('pump'), 'an older save loads and starts fresh', J2.M30jobs); b.oj.pauseMenu(); b.env.frames(2); b.env.el('mJobs30jobs').onclick(); b.env.frames(2); ok(/6\/6/.test(b.env.el('jO30jobs').textContent), 'page works on an old save'); b.oj.closePanel();
    const J3 = J2, sp = J3.spots().meter; b.oj.P.x = sp[0]; b.oj.P.z = sp[1]; b.env.frames(3); b.env.tap('KeyE'); b.env.frames(2); b.oj.skipTalk(); b.env.frames(3); ok(J3.SH30jobs.on, 'a shift starts on an old save'); J3.end('quit'); b.oj.closePanel(); b.env.frames(5);
  } catch (e) { fails++; console.log('FAIL old save', e.message.slice(0, 500)); } }
oj.closePanel(); step(5, 'end'); clean('at the end');
console.log('shifts', M.starts, 'ends', JSON.stringify(M.why), 'paid', M.paid, 'pays', M.pays, 'rep', J.jobRep30jobs(), 'rank ups', M.rankUps, 'social bumps', M.rel);
const info = oj.renderer.info; console.log('render calls', info.render.calls, 'tris', info.render.triangles);
console.log(fails ? 'ERRORS: ' + fails : 'NO ERRORS');
