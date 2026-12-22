// ===== r30_jobs.js (round 26): TAKING JOBS =====
// The owner's list says "Take jobs and run businesses". Another file runs a business; this one is the work you clock in for.
//  - A Job Board by the City Hall door and by the Lamp Market arch, and a JOBS page in the pause menu: today's six shift jobs,
//    plus pointers to the side work that already exists (the odd job boards, Odd Rides, the car washes, Tow Calls, street races).
//  - Six shift jobs, each at a place that already stands, each a different thing to do:
//      pump    Gas-N-Go (Vern): cars pull in, each wants a pump; fetch that nozzle, then the squeegee when they ask.
//      produce June's Farm Stand (June): crates in your car, porches in any order, every bump bruises the load.
//      plumb   Flow Pros / All Gas Plumbing (Marcus): drive to the call-out, close the valves from highest pressure down.
//      pins    Gutter Lanes (the shoe counter): inside the alley, reset racks and walk balls over before the lane gives up.
//      stall   Lamp Market (a market warden): a shopper says the order once; fetch it from the stalls in that order, from memory.
//      meter   The Data Center (Lil Cache): walk the ring, read the gauges, report the one that is lying.
//  - Pay goes through jobPay30jobs(amount, why) (a payslip toast; the deduction line is a joke and is always $0).
//    jobRep30jobs() is the 0..100 work reputation. Each job has three ranks; a rank makes the shift harder and better paid.
//    One shift per job per day of play (24 game hours actually played; winding Mort's clock does not count).
//  - Nothing starts during a story mission, race, gig, fare, tow call, fetch, bowling game or chase; a shift that is cut short
//    ends with a result panel (or a toast, when a story job is taking the screen).
// Save: S.r30jobs = { hrs, rep, jobs: { id: { xp, d, best, n } }, earned, shifts, wp }. Created lazily; old saves load.
// Wrapped from here: buildCollectibles, interactables, updateHR, updateHUD, drawMinimap, pauseMenu, startMission, startGig.
const M30jobs = { err: 0, firstErr: '', built: 0, boards: 0, boardSkip: 0, tris: 0, meshes: 0, spots: 0, starts: 0, ends: 0, pays: 0, paid: 0, opens: 0, wpSet: 0, arrow: 0, yields: 0, aborts: 0, refused: 0, rankUps: 0, days: 0, rel: 0, mini: 0, why: {} };
function err30jobs(where, e) { M30jobs.err++; if (!M30jobs.firstErr) M30jobs.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }

// ---------------- voices (generic locals; cast ids are used as they are) ----------------
const GEN30jobs = {
  shoe: { name: 'SHOE COUNTER', col: '#ff7a5a' }, reg: { name: 'LEAGUE REGULAR', col: '#8ac8e8' }, warden: { name: 'MARKET WARDEN', col: '#ffcf5a' },
  shopper: { name: 'SHOPPER', col: '#d8e8ff' }, driver: { name: 'CUSTOMER AT THE PUMP', col: '#d8e8ff' }, porch: { name: 'PORCH CUSTOMER', col: '#c8e8b0' },
};
const RANKS30jobs = ['TRAINEE', 'REGULAR', 'TRUSTED'], XP30jobs = [0, 3, 8];
const JOKES30jobs = ['DOME MAINTENANCE (TEMPORARY)', 'GOOSE INSURANCE', 'SWEAR JAR, PAID AHEAD', 'UNIFORM YOU WERE NOT GIVEN', 'RE-ELECT GLENN SIGN FUND', 'TIME SPENT LOOKING AT LANE FOUR', 'ZUCCHINI SHRINKAGE', 'PUMP FOUR REST BREAKS'];
// place: the Town Guide id (waypoints); lm: landmark id; who: the voice; rel: cast id whose standing moves; pay: full marks at each rank
const JOBS30jobs = [
  { id: 'pump', name: 'Pump Attendant', where: 'The Gas-N-Go', place: 'gas', lm: 'gas', who: 'vern', rel: 'vern', pay: [30, 45, 65],
    blurb: 'Cars pull in. Each wants a pump. Bring that nozzle. Later ranks want the windows done too, fuel first.',
    intro: [['vern', 'Pump attendant. You stand. Cars come. You bring the nozzle from the pump they ask for.'], ['vern', 'Pump four is resting. Do not wake pump four.']],
    more: [null, [['vern', 'Some want the windows done. Fuel first. Then windows. It is a system.']], [['vern', 'Four bays today. Windows too. Fuel first. I will be watching. From a chair.']]],
    verdict: ['One star. The star is for showing up.', 'Fuel went into cars. Some of it the right fuel. One and a half stars.', 'Cars got fuel. Mostly the right fuel. Two stars. That is the top of my scale.', 'Nobody left angry. Three stars. Out of two. Do not tell anyone.'],
    again: 'You worked today. Come back tomorrow. The cars will still be empty.' },
  { id: 'produce', name: 'Produce Runner', where: "June's Farm Stand", place: 'farm', lm: 'farm', who: 'june', rel: 'june', pay: [34, 50, 70],
    blurb: 'Crates in your car, porches on the list, any order. Hard corners and bumps bruise the load.',
    intro: [['june', 'Produce run. The crates go in your car. The porches are on the list.'], ['june', 'Brake before corners. Every bruise goes in the incident report.']],
    more: [null, [['june', 'Four porches today. I counted the zucchini. I will count them again after.']], [['june', 'Five porches. The good tomatoes. They bruise if you look at them. Do not look at them.']]],
    verdict: ['It left here a salad. It arrived a soup. Report filed.', 'Some of it arrived. I have noted which some.', 'Light bruising. I have noted which zucchini. A short report.', 'Nothing bruised. I checked. Twice. No report today. Frame that.'],
    again: 'One run a day. The zucchini need to recover. So do I.' },
  { id: 'plumb', name: 'Plumbing Call-Out', where: 'All Gas Plumbing', place: 'allgas', lm: 'flowpros', who: 'marcus', rel: 'marcus', pay: [34, 50, 70],
    blurb: 'Drive to the call-out. Close the valves on foot: highest pressure first, then down the line.',
    intro: [['marcus', "Call-out, bro. Somebody's yard is all water, no gas."], ['marcus', 'Drive there. Close the valves. Highest pressure first, then down the line. All gas.']],
    more: [null, [['marcus', 'Five valves on this one, bro. Same deal. Big number first.']], [['marcus', 'These ones drift, bro. Read the number again before you grab it.']]],
    verdict: ['Bro. The yard is a lake now. Linda is going to want it.', 'It mostly stopped, bro. Mostly is a kind of stopped.', 'It stopped leaking. Eventually. All gas, some water.', 'Dry as a bone, bro. I told them my best guy was coming. The guy was you.'],
    again: "One call-out a day, bro. I've got a guy for the rest. The guy is asleep." },
  { id: 'pins', name: 'Pin Monkey', where: 'Gutter Lanes', place: 'gutter', lm: 'gutter', who: GEN30jobs.shoe, rel: null, pay: [28, 42, 60], room: 'gutter',
    blurb: 'Inside the alley. A lane calls for pins: reset it at the lane. A ball goes missing: fetch one from the return and walk it over.',
    intro: [[GEN30jobs.shoe, 'The machine that sets the pins is resting. Today the machine is you.'], [GEN30jobs.shoe, 'A lane calls for pins, you reset it at the lane. A ball goes missing, you fetch one from the return and walk it over.']],
    more: [null, [[GEN30jobs.shoe, 'League night. They roll faster. They wait less. They are four people.']], [[GEN30jobs.shoe, 'Tournament rules. Nobody waits for anything. Lane four will be watching.']]],
    verdict: ['The league has asked me to thank you. They did not say for what.', 'Some pins stood up again. The rest are thinking about it.', 'Most of the pins stood up again. That is most of the job.', 'Every lane kept rolling. That has not happened since the Dome.'],
    again: 'You did a shift today. The pins need their rest. Come back tomorrow.' },
  { id: 'stall', name: 'Stall Minder', where: 'Lamp Market', place: 'lampmarket', lm: 'lampmarket', who: GEN30jobs.warden, rel: null, pay: [28, 42, 60],
    blurb: 'A shopper says what they want, once. Fetch it from the stalls in that order, from memory, and bring it back.',
    intro: [[GEN30jobs.warden, 'Half the sellers are at lunch. You are the other half now.'], [GEN30jobs.warden, 'A shopper tells you what they want. Once. Fetch it from the stalls in that order and bring it back.']],
    more: [null, [[GEN30jobs.warden, 'Three things an order today. They say it once. That is the tradition.']], [[GEN30jobs.warden, 'Four things an order. They say it fast. They have somewhere to be. It is lunch.']]],
    verdict: ['One man asked for a lamp and got jam. At the Lamp Market.', 'A few people left with something. Not always theirs.', 'Most people left with what they asked for. That is above average for here.', 'Every order right. The sellers will be upset. They never manage it.'],
    again: 'You have minded your stall for today. Come back tomorrow. Lunch will still be going.' },
  { id: 'meter', name: 'Meter Reader', where: 'The Data Center', place: 'data', lm: 'data', who: 'cache', rel: 'cache', pay: [26, 40, 58],
    blurb: 'Walk the ring. Read every gauge. Report the one that does not match. At the top rank nothing is written down for you.',
    intro: [['cache', 'Bzzt. Read my gauges. One of them is lying.'], ['cache', 'Walk the ring. Read them all. Report the odd one at the board. Please rate this task.']],
    more: [null, [['cache', 'Six gauges. The liar is better at it today. Bzzt.']], [['cache', 'Night watch rules. I will not remember the numbers for you. That would be training.']]],
    verdict: ['Incorrect. That gauge was telling the truth. It is upset now. Bzzt.', 'Bzzt. You did not report. The liar thanks you.', 'Correct. You skipped some gauges. They noticed. Bzzt.', 'Correct. That gauge has been lying since Tuesday. Bzzt. Please rate this response.'],
    again: 'Bzzt. One reading per day. More would be stealing. I mean training.' },
];
const JOB30jobs = {}; for (const j of JOBS30jobs) JOB30jobs[j.id] = j;

// ---------------- state ----------------
function st30jobs() {
  const s = (S.r30jobs = S.r30jobs || {});
  if (!(s.hrs >= 0)) s.hrs = 0; if (!(s.rep >= 0)) s.rep = 10; if (s.rep > 100) s.rep = 100; if (!s.jobs || typeof s.jobs !== 'object') s.jobs = {};
  if (!(s.earned >= 0)) s.earned = 0; if (!(s.shifts >= 0)) s.shifts = 0; if (!('wp' in s)) s.wp = null;
  return s;
}
function rec30jobs(id) { const s = st30jobs(); let r = s.jobs[id]; if (!r || typeof r !== 'object') r = s.jobs[id] = {}; if (!(r.xp >= 0)) r.xp = 0; if (!(r.d >= 0)) r.d = 0; if (!(r.best >= 0)) r.best = 0; if (!(r.n >= 0)) r.n = 0; return r; }
function day30jobs() { return Math.floor(st30jobs().hrs / 24); }
function rank30jobs(id) { const xp = rec30jobs(id).xp; return xp >= XP30jobs[2] ? 2 : xp >= XP30jobs[1] ? 1 : 0; }
function doneToday30jobs(id) { return rec30jobs(id).d === day30jobs() + 1; }
function hoursLeft30jobs() { const h = st30jobs().hrs; return Math.max(1, Math.ceil(24 - (h % 24))); }
function jobRep30jobs() { try { return clamp(Math.round(st30jobs().rep), 0, 100); } catch (e) { return 0; } }
function repAdd30jobs(n) { const s = st30jobs(); s.rep = clamp(s.rep + n, 0, 100); }
// wages: never negative, a payslip toast, the deduction is a joke and comes to nothing
function jobPay30jobs(amount, why) {
  try {
    const amt = Math.max(0, Math.round(typeof amount === 'number' && isFinite(amount) ? amount : 0)), s = st30jobs();
    if (amt > 0) addCoins(amt); s.earned += amt; M30jobs.pays++; M30jobs.paid += amt; PAY30jobs.joke = JOKES30jobs[(M30jobs.pays + (s.shifts | 0)) % JOKES30jobs.length];
    PAY30jobs.last = amt; PAY30jobs.why = String(why || 'WAGES').slice(0, 40);
    toast('PAYSLIP: ' + PAY30jobs.why.toUpperCase() + '\nGROSS $' + amt + ' \u2022 ' + PAY30jobs.joke + ': -$0\nNET +$' + amt, 3.2);
    if (amt > 0) SFX.coin();
    return amt;
  } catch (e) { err30jobs('pay', e); return 0; }
}
const PAY30jobs = { last: 0, why: '', joke: JOKES30jobs[0] };
// a line shouted across the job. On a phone a speech bubble switches the floating stick off while it shows, so there it is a toast.
function bark30jobs(who, text, secs) {
  try { if (IS_TOUCH) { const c = typeof who === 'string' ? CAST[who] : who; toast((c && c.name ? c.name + ': ' : '') + '\u201c' + text + '\u201d', secs || 2.2); } else say(who, text, secs); } catch (e) { err30jobs('bark', e); }
}
function px30jobs() { return P.onFoot ? P.x : car.x; }
function pz30jobs() { return P.onFoot ? P.z : car.z; }
function inRoom30jobs() { return typeof IN7 !== 'undefined' && !!IN7.room; }
function esc30jobs(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
// something else has the player: a shift may not start, and a running one ends
function other30jobs() {
  return !!(MS || HR.chase || (typeof GIG !== 'undefined' && GIG.on) || (typeof G10 !== 'undefined' && G10.ride) || (typeof T11 !== 'undefined' && T11.call)
    || (typeof FT29market !== 'undefined' && FT29market.on) || (typeof BW29lanes !== 'undefined' && BW29lanes.on) || (typeof GS29lanes !== 'undefined' && GS29lanes.on));
}
function busy30jobs() { return SH30jobs.on || other30jobs() || !!(typeof G10 !== 'undefined' && G10.fare); }
function whyBusy30jobs() {
  if (SH30jobs.on) return 'You are already on a shift.'; if (MS) return 'Finish the job first.'; if (HR.chase) return 'Todd is right behind you.';
  if (typeof GIG !== 'undefined' && GIG.on) return 'Finish the gig first.'; if (typeof G10 !== 'undefined' && (G10.ride || G10.fare)) return 'You have a fare waiting.';
  if (typeof T11 !== 'undefined' && T11.call) return 'There is a tow call on.'; return 'Finish what you are doing first.';
}

// ---------------- free ground ----------------
function free30jobs(x, z, pad) { if (blockedAt(x, z, pad)) return false; for (const c of CIRC) if (Math.hypot(c.x - x, c.z - z) < c.r + pad) return false; return true; }
const AVOID30jobs = { pts: [], t: -1 };
// every spot something else already answers at (cast, gig boards, phone booths, gags, eggs, stall fronts, door mats)
function avoid30jobs(npcR) {
  const A = AVOID30jobs.pts, nr = npcR || 3.0; A.length = 0;
  try { for (const id in NPCS) if (isFinite(NPCS[id].x) && isFinite(NPCS[id].z)) A.push([NPCS[id].x, NPCS[id].z, nr]); } catch (e) { }
  try { for (const id in GIVER_SPOT) A.push([GIVER_SPOT[id][0], GIVER_SPOT[id][1], nr]); } catch (e) { }
  try { for (const b of GIG_BOARDS) A.push([b.x, b.z, 3.2]); } catch (e) { }
  try { for (const g of GAGS) A.push([g.x, g.z, 4.2]); } catch (e) { }
  try { for (const e of EGGS5) A.push([e.x, e.z, 3.6]); } catch (e) { }
  try { for (const b of BOOTHS) A.push([b.x, b.z + 1.5, 4.4]); } catch (e) { }
  try { for (const m of IN7.mats) A.push([m.x, m.z, 3.6]); } catch (e) { }
  try { for (const s of STALLS29market) if (isFinite(s.fx)) A.push([s.fx, s.fz, 3.4]); } catch (e) { }
  try { for (const p of PLACES29guide) if (p.plaqueAt) A.push([p.plaqueAt[0], p.plaqueAt[1], 2.2]); } catch (e) { }
  try { for (const b of BOARD30jobs.list) A.push([b.x, b.z, 3.4]); } catch (e) { }
  return A;
}
function clearOf30jobs(x, z, A) { for (let i = 0; i < A.length; i++) if (Math.hypot(A[i][0] - x, A[i][1] - z) < A[i][2]) return false; return true; }
function pickSpot30jobs(cx, cz, offs, pad) {
  const A = avoid30jobs();
  for (const [dx, dz] of offs) { const x = cx + dx, z = cz + dz; if (!free30jobs(x, z, pad || 0.8) || onRoad(x, z, 0.5) || !clearOf30jobs(x, z, A)) continue; return [x, z]; }
  for (const [dx, dz] of offs) { const x = cx + dx, z = cz + dz; if (free30jobs(x, z, 0.6)) return [x, z]; }
  return [cx + offs[0][0], cz + offs[0][1]];
}
const RING30jobs = [[4.5, 0], [-4.5, 0], [3.4, 3.4], [-3.4, 3.4], [0, 4.6], [3.4, -3.4], [-3.4, -3.4], [0, -4.6], [6, 2], [-6, 2], [6, -2], [-6, -2], [0, 6.5], [0, -6.5], [7.5, 0], [-7.5, 0]];

// ---------------- things that move (never merged by the phone pass) ----------------
function dyn30jobs(o) { o.traverse(c => { c.userData.noMerge = true; c._nm28 = true; }); return o; }
function drop30jobs(o) { if (!o) return; if (o.parent) o.parent.remove(o); o.traverse(c => { const m = c.material; if (c.isSprite && m) { if (m.map) m.map.dispose(); m.dispose(); } }); }
function label30jobs(text, col, scale) { const s = labelSprite(text, col || '#7dff8a', scale || 3.2); s._nm28 = true; s.userData.noMerge = true; return s; }
// ground markers: a pool of rings in the scene, shown and moved, never rebuilt
const MK30jobs = { list: [], geoT: null, geoC: null, mats: {} };
function marker30jobs(i, x, z, col, r) {
  const K = MK30jobs;
  if (!K.geoT) { K.geoT = new THREE.TorusGeometry(1, 0.08, 6, 28); K.geoC = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true); }
  let g = K.list[i];
  if (!g) {
    g = K.list[i] = new THREE.Group();
    const c = new THREE.Mesh(K.geoC, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, fog: false })); c.name = 'c'; g.add(c);
    const t = new THREE.Mesh(K.geoT, new THREE.MeshBasicMaterial({ color: 0xffffff })); t.rotation.x = Math.PI / 2; t.position.y = 0.3; t.name = 't'; g.add(t);
    dyn30jobs(g); scene.add(g);
  }
  g.children[0].material.color.setHex(col); g.children[1].material.color.setHex(col);
  g.children[0].scale.set(r, 26, r); g.children[0].position.y = 13; g.children[1].scale.set(r, r, 1);
  g.position.set(x, gH21(x, z), z); g.visible = true; return g;
}
function markersOff30jobs(from) { for (let i = from || 0; i < MK30jobs.list.length; i++) if (MK30jobs.list[i]) MK30jobs.list[i].visible = false; }

// ---------------- the two boards and the sign-on spots ----------------
const BOARD30jobs = { list: [], root: null, checked: 0 };
const SPOT30jobs = { done: 0, at: {}, labs: {}, rings: {}, t: 0 };
function boardOK30jobs(x, z, strict) {
  if (!free30jobs(x, z, 1.0) || onRoad(x, z, 5.4)) return false;
  try { if (doorBlocked24(x - 1.2, x + 1.2, z - 0.7, z + 0.7)) return false; } catch (e) { }
  try { if (typeof T20 !== 'undefined' && T20.lots) for (const l of T20.lots) if (x > l.x0 - 0.8 && x < l.x1 + 0.8 && z > l.z0 - 0.8 && z < l.z1 + 0.8) return false; } catch (e) { }
  if (Math.abs(gH21(x, z)) > 0.25) return false;
  return clearOf30jobs(x, z, avoid30jobs(5.5));
}
function buildBoards30jobs() {
  if (M30jobs.built) return; M30jobs.built = 1;
  const root = new THREE.Group(); root.name = 'boards30jobs'; root.userData.r30 = 'jobs'; world.add(root); BOARD30jobs.root = root;
  // offsets from the door: [along the wall, back from the pavement]
  const OFF = [[6.2, 1.6], [-6.2, 1.6], [7.6, 2.6], [-7.6, 2.6], [5.2, 3.4], [-5.2, 3.4], [8.8, 1.2], [-8.8, 1.2], [9.6, 3.2], [-9.6, 3.2], [4.4, 0.4], [-4.4, 0.4], [11, 2], [-11, 2]];
  for (const lm of ['townhall', 'lampmarket']) {
    const L = (typeof LANDMARKS !== 'undefined' && LANDMARKS[lm]) || null; if (!L || !L.door || !isFinite(L.door.x)) { M30jobs.boardSkip++; continue; }
    const dx = L.door.x - L.x, dz = L.door.z - L.z, dd = Math.hypot(dx, dz) || 1, nx = dx / dd, nz = dz / dd, yaw = Math.atan2(nx, nz), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let spot = null;
    for (const [a, b] of OFF) { const x = L.door.x + rx * a - nx * b, z = L.door.z + rz * a - nz * b; if (boardOK30jobs(x, z, true)) { spot = [x, z]; break; } }
    if (!spot) { M30jobs.boardSkip++; continue; }
    const g = new THREE.Group(); g.position.set(spot[0], gH21(spot[0], spot[1]), spot[1]); g.rotation.y = yaw; root.add(g);
    box(0.16, 2.5, 0.16, 0x6a4a2a, -1.05, 1.25, 0, g); box(0.16, 2.5, 0.16, 0x6a4a2a, 1.05, 1.25, 0, g);
    box(2.4, 1.5, 0.1, 0x8a6a40, 0, 1.55, 0, g); box(2.6, 0.14, 0.34, 0x4a7a4a, 0, 2.52, 0, g);
    box(0.5, 0.12, 0.3, 0x5a5a60, -1.05, 0.06, 0, g); box(0.5, 0.12, 0.3, 0x5a5a60, 1.05, 0.06, 0, g);
    const hd = signMesh(['JOB BOARD'], 2.2, 0.4, { bg: '#4a7a4a', fg: '#fff8e0', border: false }); hd.position.set(0, 2.1, 0.07); g.add(hd);
    const s = signMesh(lm === 'townhall' ? ['WORK ON OFFER TODAY', 'SIX SHIFTS. ONE EACH. ASK WITHIN.', 'ALL POSITIONS TEMPORARY'] : ['WORK ON OFFER TODAY', 'SIX SHIFTS. ONE EACH. ASK WITHIN.', 'LAMPS NOT INCLUDED'], 2.1, 0.86, { bg: '#f8f0d8', fg: '#2a2a1a' }); s.position.set(0, 1.42, 0.07); g.add(s);
    [[-0.85, 0.92, 0xffd866], [-0.3, 0.9, 0xe8f0ff], [0.3, 0.93, 0xffb0a0], [0.85, 0.9, 0xc8e8b0]].forEach(([x, y, c], k) => { const n = box(0.36, 0.22, 0.03, c, x, y, 0.07, g); n.rotation.z = (k % 2 ? -1 : 1) * 0.06; n.userData.noOutline = true; });
    CIRC.push({ x: spot[0], z: spot[1], r: 0.75, r30: 'jobs' });
    BOARD30jobs.list.push({ lm, x: spot[0], z: spot[1], yaw, fx: spot[0] + nx * 1.5, fz: spot[1] + nz * 1.5, g, it: null }); M30jobs.boards++;
  }
  addOutlines(root, true);
  root.traverse(o => { if (o.isMesh) { M30jobs.meshes++; const gm = o.geometry; M30jobs.tris += gm.index ? gm.index.count / 3 : gm.attributes.position.count / 3; } });
  M30jobs.tris = Math.round(M30jobs.tris);
}
// where you clock in (outdoors, worked out once the cast is standing where it stands)
function spots30jobs() {
  if (SPOT30jobs.done) return SPOT30jobs.at; SPOT30jobs.done = 1;
  const A = SPOT30jobs.at, np = id => (typeof NPCS !== 'undefined' && NPCS[id]) || null, lm = id => (typeof LANDMARKS !== 'undefined' && LANDMARKS[id]) || null;
  try { const v = np('vern'); if (v) A.pump = pickSpot30jobs(v.x, v.z, [[0, 4.6], [3.4, 3.4], [-3.4, 3.4], [4.6, 0], [-4.6, 0], [0, 6.5]]); else if (lm('gas')) A.pump = pickSpot30jobs(lm('gas').door.x, lm('gas').door.z, RING30jobs); } catch (e) { err30jobs('spot pump', e); }
  try { const v = np('june'); if (v) A.produce = pickSpot30jobs(v.x, v.z, RING30jobs); else if (lm('farm')) A.produce = pickSpot30jobs(lm('farm').door.x, lm('farm').door.z, RING30jobs); } catch (e) { err30jobs('spot produce', e); }
  try { const v = np('marcus'); if (v) A.plumb = pickSpot30jobs(v.x, v.z, [[-4.5, 0], [-3.4, 3.4], [-3.4, -3.4], [0, -4.6], [-6, 2], [-6, -2], [-7.5, 0], [0, 4.6], [4.5, 0]]); else if (lm('flowpros')) A.plumb = pickSpot30jobs(lm('flowpros').door.x, lm('flowpros').door.z, RING30jobs); } catch (e) { err30jobs('spot plumb', e); }
  try { const L = lm('lampmarket'); if (L && typeof STALLS29market !== 'undefined') { const cx = L.door.x, cz = (L.door.z + L.z) / 2; A.stall = pickSpot30jobs(cx, cz, [[2.5, 2], [-2.5, 2], [2.5, -1], [-2.5, -1], [4.5, 0], [-4.5, 0], [0, 3], [0, -3]]); A.cust = pickSpot30jobs(L.x, L.z, [[3, 2.5], [-3, 2.5], [3, -2.5], [-3, -2.5], [4.5, 0], [-4.5, 0]]); } } catch (e) { err30jobs('spot stall', e); }
  try { const L = lm('data'); if (L) A.meter = pickSpot30jobs(L.door.x, L.door.z, [[6, -1], [-6, -1], [7, 1], [-7, 1], [8.5, -2], [-8.5, -2], [6, 3], [-6, 3]]); } catch (e) { err30jobs('spot meter', e); }
  // a floating "$ WORK" tag and a ring on the ground at each
  let first = null;
  for (const id in A) { if (id === 'cust' || !A[id]) continue; const [x, z] = A[id], y = gH21(x, z);
    let lab; if (!first) { first = lab = labelSprite('$ WORK', '#7dff8a', 3.2); } else { lab = new THREE.Sprite(first.material); lab.scale.copy(first.scale); }
    lab.position.set(x, y + 3.3, z); lab._nm28 = true; lab.userData.noMerge = true; world.add(lab); SPOT30jobs.labs[id] = lab;
    const ring = new THREE.Mesh(RG30jobs.geo || (RG30jobs.geo = new THREE.RingGeometry(0.75, 1.0, 22)), RG30jobs.mat || (RG30jobs.mat = new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.07, z); ring._nm28 = true; ring.userData.noMerge = true; world.add(ring); SPOT30jobs.rings[id] = ring; M30jobs.spots++; }
  return A;
}
const RG30jobs = { geo: null, mat: null };
function spotVis30jobs() {
  const hideAll = !!(MS || HR.chase);
  for (const id in SPOT30jobs.labs) { const v = !hideAll && !SH30jobs.on && !doneToday30jobs(id); SPOT30jobs.labs[id].visible = v; SPOT30jobs.rings[id].visible = v; }
}
// the pin job is signed on inside the alley, by the shoe counter (room coordinates)
const PINSPOT30jobs = [8.9, -3.9];

// ---------------- the shift engine ----------------
const SH30jobs = { on: false, id: '', job: null, rank: 0, t: 0, T0: 0, d: null, hudT: 0, away: 0, ax: 0, az: 0, R: 0, room: null, last: null, lastWhy: '', panel: false, objs: [] };
function hudShow30jobs(name, obj, secs, sub) {
  const g = $('gig'); if (!g) return; g.classList.remove('hide'); $('gigname').textContent = name; $('gigobj').textContent = obj;
  const te = $('gigtimer'); te.textContent = secs + 's'; te.classList.toggle('low', secs < 10); if (sub !== undefined && sub !== null) $('gigsub').textContent = sub;
}
function hudHide30jobs() { if (MS || (typeof FT29market !== 'undefined' && FT29market.on)) return; const g = $('gig'); if (!g) return; g.classList.add('hide'); $('gigmeter').classList.add('hide'); $('gigsub').textContent = ''; $('gigtimer').classList.remove('low'); }
function offer30jobs(id) {
  try {
    const job = JOB30jobs[id]; if (!job || mode !== 'play') return false;
    if (busy30jobs()) { M30jobs.refused++; toast(whyBusy30jobs(), 1.6); return false; }
    if (job.room && !(inRoom30jobs() && IN7.key === job.room)) { toast('Sign on inside ' + job.where + '.', 1.6); return false; }
    if (!job.room && inRoom30jobs()) return false;
    if (doneToday30jobs(id)) { M30jobs.refused++; talk([[job.who, job.again], ['you', 'Back in about ' + hoursLeft30jobs() + (hoursLeft30jobs() === 1 ? ' hour' : ' hours') + ' of the clock. The Job Board has the rest.']]); return false; }
    const rk = rank30jobs(id), lines = job.intro.concat(job.more[rk] || []);
    talk(lines, () => { try { if (!busy30jobs()) startShift30jobs(id); else toast(whyBusy30jobs(), 1.6); } catch (e) { err30jobs('offer start', e); } });
    return true;
  } catch (e) { err30jobs('offer', e); return false; }
}
function startShift30jobs(id) {
  const job = JOB30jobs[id]; if (!job || SH30jobs.on || other30jobs()) return false;
  if (job.room && !(inRoom30jobs() && IN7.key === job.room)) return false;
  const H = SH30jobs, rk = rank30jobs(id);
  Object.assign(H, { on: true, id, job, rank: rk, t: 90, T0: 90, d: {}, hudT: 0, away: 0, ax: px30jobs(), az: pz30jobs(), R: 0, room: job.room ? IN7.room : null, panel: false, endWhy: '' });
  let ok = false;
  try { ok = WORK30jobs[id].begin(H) !== false; } catch (e) { err30jobs('begin ' + id, e); }
  if (!ok) { try { WORK30jobs[id].clean(H); } catch (e) { err30jobs('clean ' + id, e); } for (const o of H.objs) { try { drop30jobs(o); } catch (e) { } } H.objs.length = 0; H.on = false; markersOff30jobs(0); toast('No work today. Something is in the way.', 1.8); return false; }
  H.T0 = H.t; const r = rec30jobs(id); r.d = day30jobs() + 1; r.n++; st30jobs().shifts++; st30jobs().wp = null; M30jobs.starts++;
  if (mode === 'play') $('talk').classList.add('hide');
  toast('SHIFT: ' + job.name.toUpperCase() + ' (' + RANKS30jobs[rk] + ')\n' + Math.round(H.T0) + ' SECONDS ON THE CLOCK', 2.2); SFX.blip(); save();
  return true;
}
function grade30jobs(f) { return f >= 0.85 ? 3 : f >= 0.6 ? 2 : f >= 0.3 ? 1 : 0; }
// why: done | time | fail (the shift ran its course), quit | left (walked off), chase | story | gig | busy | room (cut short)
function endShift30jobs(why) {
  const H = SH30jobs; if (!H.on) return null;
  const job = H.job, id = H.id, W = WORK30jobs[id], rk = H.rank;
  let f = 0, stat = '';
  try { const r = W.score(H, why) || {}; f = clamp(+r.f || 0, 0, 1); stat = r.stat || ''; } catch (e) { err30jobs('score ' + id, e); }
  try { W.clean(H); } catch (e) { err30jobs('clean ' + id, e); }
  for (const o of H.objs) { try { drop30jobs(o); } catch (e) { err30jobs('drop', e); } } H.objs.length = 0;
  markersOff30jobs(0); H.on = false; hudHide30jobs(); M30jobs.ends++; M30jobs.why[why] = (M30jobs.why[why] || 0) + 1;
  const full = why === 'done' || why === 'time' || why === 'fail', walked = why === 'quit' || why === 'left';
  if (!full) M30jobs.aborts++;
  const g = full ? grade30jobs(f) : 0, r = rec30jobs(id), s = st30jobs(), rep0 = jobRep30jobs(), rank0 = rank30jobs(id);
  let gross = 0, note = '';
  if (full) { gross = g > 0 ? job.pay[rk] * (0.4 + 0.6 * f) * (1 + rep0 / 1000) : 5; if (g === 0) note = 'Show-up pay. It is a tradition.'; }
  else if (!walked) { gross = job.pay[rk] * 0.5 * f; note = 'Cut short. Half pay for the part you did.'; }
  else note = why === 'left' ? 'You left the job. No pay for the part you were not there for, which was the end.' : 'You clocked off early. No pay. The clock noticed.';
  if (full) { repAdd30jobs([-4, 2, 4, 6][g]); r.xp += g === 3 ? 2 : g === 2 ? 1 : 0; r.best = Math.max(r.best, Math.round(f * 100)); } else if (walked) repAdd30jobs(-5);
  const rank1 = rank30jobs(id), up = rank1 > rank0; if (up) M30jobs.rankUps++;
  try { if (job.rel && typeof relBump29social === 'function') { const dl = full ? (g === 3 ? 3 : g === 2 ? 2 : g === 0 ? -1 : 0) : walked ? -1 : 0; if (dl) { relBump29social(job.rel, dl, dl > 0 ? 'a good shift' : 'a botched shift'); M30jobs.rel++; } } } catch (e) { err30jobs('rel', e); }
  const paid = jobPay30jobs(gross, job.name);
  if (full && g >= 2) SFX.win(); else if (!paid) SFX.fail();
  const res = { id, why, f, g, paid, stat, up, rank: rank1, rep: jobRep30jobs(), full }; H.last = res; H.lastWhy = why;
  try { if (up) news('JOB BOARD: LOCAL MADE ' + RANKS30jobs[rank1] + ' ' + job.name.toUpperCase() + ' AT ' + job.where.toUpperCase() + '. NIGEL: "IS THAT A REAL RANK?" HAL: "IT IS ON THE BOARD, NIGEL."'); } catch (e) { err30jobs('news', e); }
  save();
  const head = full ? 'SHIFT OVER' : walked ? 'SHIFT ABANDONED' : 'SHIFT CUT SHORT';
  const reason = { chase: 'Todd turned up. Work stopped.', story: 'A story job took over.', gig: 'A side gig took over.', busy: 'Something else came up.', room: 'You left the building.', left: 'You wandered off the job.', quit: 'You clocked off.', time: 'Time is up.', fail: '', done: '' }[why] || '';
  if (why === 'story' || why === 'gig' || mode !== 'play') { toast(head + ': ' + job.name.toUpperCase() + (paid ? '\n+$' + paid : '') + (reason ? '\n' + reason : ''), 2.6); return res; }
  try {
    const stars = full ? '\u2605'.repeat(g) + '\u2606'.repeat(3 - g) : '';
    const who = typeof job.who === 'string' ? (CAST[job.who] ? CAST[job.who].name : job.who.toUpperCase()) : job.who.name;
    let h = '<h2>' + head + '</h2><p><b>' + esc30jobs(job.name) + '</b> at ' + esc30jobs(job.where) + ' \u2022 ' + RANKS30jobs[rk] + '</p>';
    if (full) h += '<p style="font-size:26px;letter-spacing:3px;color:#ffd866;margin:4px 0" id="jS30jobs">' + stars + '</p><p><b>' + esc30jobs(who) + ':</b> \u201c' + esc30jobs(job.verdict[g]) + '\u201d</p>';
    if (reason) h += '<p>' + esc30jobs(reason) + '</p>';
    if (stat) h += '<p><small>' + esc30jobs(stat) + '</small></p>';
    h += '<div style="background:#243250;border-radius:10px;padding:9px 10px;margin:7px 0;text-align:left;font-size:14px"><b>PAYSLIP</b><br>Gross: $' + paid + '<br>' + esc30jobs(PAY30jobs.joke) + ': -$0<br><b id="jN30jobs">Net: +$' + paid + '</b>' + (note ? '<br><small>' + esc30jobs(note) + '</small>' : '') + '</div>';
    h += '<p><small>' + (up ? '<b style="color:#7dff8a">PROMOTED: ' + RANKS30jobs[rank1] + '. The shift gets harder. So does the pay.</b><br>' : '') + 'Rank: ' + RANKS30jobs[rank1] + (rank1 < 2 ? ' (' + r.xp + '/' + XP30jobs[rank1 + 1] + ' to ' + RANKS30jobs[rank1 + 1] + ')' : ' (top of the board)') + ' \u2022 Work reputation: ' + res.rep + '/100<br>Next shift here in about ' + hoursLeft30jobs() + ' h of the clock.</small></p>';
    h += '<button class="btn" id="jX30jobs" style="min-height:48px">CLOSE</button>';
    openPanel(h); H.panel = true; $('jX30jobs').onclick = () => { SH30jobs.panel = false; closePanel(); };
  } catch (e) { err30jobs('result panel', e); }
  return res;
}
function tickShift30jobs(dt) {
  const H = SH30jobs; if (!H.on) return;
  if (HR.chase) { endShift30jobs('chase'); return; }
  if (MS) { endShift30jobs('story'); return; }
  if (typeof GIG !== 'undefined' && GIG.on) { endShift30jobs('gig'); return; }
  if (other30jobs()) { endShift30jobs('busy'); return; }
  if (H.room ? IN7.room !== H.room : inRoom30jobs()) { endShift30jobs(H.room ? 'left' : 'room'); return; }
  if (H.R > 0) { // on the premises?
    if (Math.hypot(px30jobs() - H.ax, pz30jobs() - H.az) > H.R) { if (H.away === 0) toast('COME BACK. YOU ARE ON THE CLOCK.', 1.8); H.away += dt; if (H.away > 5) { endShift30jobs('left'); return; } } else H.away = 0;
  }
  // no waving fare and no tow call is offered while you are on the clock (one already standing is left alone)
  if (typeof G10 !== 'undefined' && !G10.fare && G10.offerT < 5) G10.offerT = 5;
  if (typeof T11 !== 'undefined' && !T11.call && T11.offerT < 5) T11.offerT = 5;
  H.t -= dt;
  let r; try { r = WORK30jobs[H.id].tick(H, dt); } catch (e) { err30jobs('tick ' + H.id, e); r = 'fail'; }
  if (!H.on) return;
  if (r) { endShift30jobs(r); return; }
  if (H.t <= 0) { endShift30jobs('time'); return; }
  H.hudT -= dt; if (H.hudT <= 0) { H.hudT = 0.15; try { const W = WORK30jobs[H.id]; hudShow30jobs(H.job.name.toUpperCase() + ' \u2022 ' + RANKS30jobs[H.rank], W.hud(H), Math.max(0, Math.ceil(H.t)), W.sub ? W.sub(H) : ''); } catch (e) { err30jobs('hud ' + H.id, e); } }
}
function shiftActs30jobs() { const H = SH30jobs; try { return WORK30jobs[H.id].acts(H) || null; } catch (e) { err30jobs('acts ' + H.id, e); return null; } }
const ACTS30jobs = [];
function act30jobs(x, z, r, label, go) { ACTS30jobs.push({ x, z, r, label, go }); }

// ---------------- the six shifts ----------------
const WORK30jobs = {};
const PUMPCOL30jobs = [0x4a78b0, 0xb05a4a, 0x5a9a6a, 0xc0a050];
// ----- 1. pump attendant -----
WORK30jobs.pump = {
  begin(H) {
    const L = LANDMARKS.gas; if (!L) return false;
    let pumps = CIRC.filter(c => Math.abs(c.r - 0.9) < 0.06 && Math.abs(c.x - L.x) < 12 && Math.abs(c.z - (L.z - 10)) < 6).map(c => [c.x, c.z]).sort((a, b) => a[0] - b[0]);
    if (pumps.length < 4) pumps = [[L.x - 6, L.z - 10], [L.x - 2, L.z - 10], [L.x + 2, L.z - 10], [L.x + 6, L.z - 10]];
    pumps = pumps.slice(0, 4); const pz = pumps[0][1], x0 = pumps[0][0], x1 = pumps[3][0], cx = (x0 + x1) / 2;
    const rk = H.rank, nb = [2, 3, 4][rk], bays = [[cx - 4, pz - 3.3], [cx + 4, pz - 3.3], [cx - 4, pz + 3.2], [cx + 4, pz + 3.2]].slice(0, nb);
    const bucket = pickSpot30jobs(x0 - 3.6, pz, [[0, 0], [0, -1.5], [0, 1.5], [-1.2, 0]], 0.5);
    H.d = { pumps, bays, cars: [], carry: -1, served: 0, lost: 0, wrong: 0, next: 1.2, target: [6, 8, 10][rk], pat: [24, 20, 17][rk], gap: [8, 6.5, 5.2][rk], sq: [0, 0.4, 0.55][rk], bucket, n: 0 };
    H.t = [90, 100, 110][rk]; H.ax = cx; H.az = pz; H.R = 36;
    if (rk > 0) { const g = new THREE.Group(); g.position.set(bucket[0], gH21(bucket[0], bucket[1]), bucket[1]); cyl(0.28, 0.42, 0x3a7ac0, 0, 0.21, 0, g); const st = box(0.06, 1.1, 0.06, 0xc8c8cc, 0.1, 0.7, 0, g); st.rotation.z = -0.2; box(0.4, 0.08, 0.1, 0x2a2a2e, 0.22, 1.22, 0, g); dyn30jobs(g); world.add(g); H.objs.push(g); }
    for (let i = 0; i < nb; i++) H.d.cars.push({ bay: i, st: 'off', u: 0, want: 0, sq: false, step: 0, pat: 0, x: 0, z: bays[i][1], bx: bays[i][0], mesh: null, labs: {}, lab: null });
    return true;
  },
  carMesh(H, c) {
    if (c.mesh) return c.mesh;
    const m = buildCarMesh('traffic', PUMPCOL30jobs[c.bay % 4]); addOutlines(m, false); dyn30jobs(m); m.rotation.y = Math.PI / 2; world.add(m); c.mesh = m; H.objs.push(m); return m;
  },
  setLab(c, text) {
    if (c.lab) c.lab.visible = false; if (!text) { c.lab = null; return; }
    let s = c.labs[text]; if (!s) { s = c.labs[text] = label30jobs(text, '#ffd866', 4.4); s.position.set(0, 3.5, 0); c.mesh.add(s); }
    s.visible = true; c.lab = s;
  },
  wantText(c) { return c.step === 0 ? 'PUMP ' + (c.want + 1) + (c.sq ? ' + WINDOWS' : '') : 'WINDOWS'; },
  leave(H, c, happy) { c.st = 'out'; c.u = 0; WORK30jobs.pump.setLab(c, happy ? 'THANKS' : 'ONE STAR'); },
  tick(H, dt) {
    const D = H.d, W = WORK30jobs.pump;
    D.next -= dt;
    if (D.next <= 0) { const free = D.cars.filter(c => c.st === 'off'); if (free.length) { const c = free[(Math.random() * free.length) | 0]; W.carMesh(H, c); c.st = 'in'; c.u = 0; c.want = (Math.random() * 3) | 0; c.sq = Math.random() < D.sq; c.step = 0; c.mesh.visible = true; W.setLab(c, null); D.next = D.gap * (0.8 + Math.random() * 0.4); D.n++; } else D.next = 1; }
    for (const c of D.cars) {
      if (c.st === 'off') continue;
      if (c.st === 'in') { c.u += dt / 1.7; const e = 1 - Math.pow(1 - Math.min(1, c.u), 2); c.x = c.bx - 17 * (1 - e); if (c.u >= 1) { c.st = 'wait'; c.pat = D.pat; W.setLab(c, W.wantText(c)); tone(520, 0.06, 'square', 0.05); } }
      else if (c.st === 'wait') { c.pat -= dt; c.x = c.bx; if (c.pat <= 0) { D.lost++; W.leave(H, c, false); bark30jobs(GEN30jobs.driver, pick(['I have been here since Tuesday. I am leaving on a Tuesday.', 'I will try the other gas station. There is no other gas station.', 'Never mind. I will push it home.']), 2.2); } }
      else if (c.st === 'out') { c.u += dt / 1.7; const u = Math.min(1, c.u); c.x = c.bx + 17 * u * u; if (c.u >= 1) { c.st = 'off'; c.mesh.visible = false; } }
      c.mesh.position.set(c.x, 0, c.z);
    }
    return null;
  },
  acts(H) {
    const D = H.d, W = WORK30jobs.pump; if (!P.onFoot) return null; ACTS30jobs.length = 0;
    for (const c of D.cars) if (c.st === 'wait') act30jobs(c.bx, c.z, 3.3, c.step === 0 ? 'FILL UP: WANTS PUMP ' + (c.want + 1) : 'DO THE WINDOWS', () => W.serve(H, c));
    D.pumps.forEach((p, i) => act30jobs(p[0], p[1], 2.1, i === 3 ? 'PUMP 4 (RESTING)' : 'TAKE THE NOZZLE: PUMP ' + (i + 1), () => { if (i === 3) { toast('PUMP FOUR IS RESTING.', 1.2); return; } D.carry = i; SFX.blip(); toast('NOZZLE: PUMP ' + (i + 1), 0.9); }));
    if (H.rank > 0) act30jobs(D.bucket[0], D.bucket[1], 1.9, 'TAKE THE SQUEEGEE', () => { D.carry = 9; SFX.blip(); toast('SQUEEGEE IN HAND', 0.9); });
    return ACTS30jobs;
  },
  serve(H, c) {
    const D = H.d, W = WORK30jobs.pump; if (c.st !== 'wait') return;
    if (c.step === 0) {
      if (D.carry < 0 || D.carry === 9) { toast('BRING THE NOZZLE FROM PUMP ' + (c.want + 1), 1.2); return; }
      if (D.carry !== c.want) { D.wrong++; c.pat -= 4; D.carry = -1; SFX.fail(); toast('WRONG PUMP', 1.0); bark30jobs(GEN30jobs.driver, 'That is not pump ' + (c.want + 1) + '. I said pump ' + (c.want + 1) + '. I can count. It is all I have.', 2.2); return; }
      D.carry = -1; tone(220, 0.25, 'sine', 0.08);
      if (c.sq) { c.step = 1; c.pat = Math.max(c.pat, 7) + 5; W.setLab(c, 'WINDOWS'); toast('FILLED. NOW THE WINDOWS.', 1.0); return; }
    } else {
      if (D.carry !== 9) { toast('BRING THE SQUEEGEE', 1.2); return; }
      D.carry = -1;
    }
    D.served++; SFX.coin(); toast('SERVED ' + D.served + '/' + D.target, 0.9); W.leave(H, c, true);
  },
  hud(H) { const D = H.d; return 'Served ' + D.served + '/' + D.target + (D.lost ? ' \u2022 drove off: ' + D.lost : '') + ' \u2022 In hand: ' + (D.carry === 9 ? 'squeegee' : D.carry >= 0 ? 'pump ' + (D.carry + 1) + ' nozzle' : 'nothing'); },
  sub(H) { let s = ''; for (const c of H.d.cars) if (c.st === 'wait') s += (s ? ' \u2022 ' : '') + 'BAY ' + (c.bay + 1) + ': ' + WORK30jobs.pump.wantText(c) + ' (' + Math.max(0, Math.ceil(c.pat)) + 's)'; return s || 'No cars waiting. Enjoy it.'; },
  score(H) { const D = H.d; return { f: (D.served - 0.5 * D.lost - 0.25 * D.wrong) / D.target, stat: 'Cars served: ' + D.served + ' of ' + D.target + ' \u2022 drove off: ' + D.lost + ' \u2022 wrong pump: ' + D.wrong }; },
  clean(H) { },
};
// ----- 2. produce runner -----
WORK30jobs.produce = {
  begin(H) {
    const A = spots30jobs().produce || [px30jobs(), pz30jobs()], rk = H.rank, n = [3, 4, 5][rk], stops = [], r0 = (Math.random() * 5) | 0, j0 = Math.random() * 14;
    for (let k = 0; k < 16 && stops.length < n; k++) {
      const rp = roadPointNear(A[0], A[1], 42 + j0 + stops.length * 20 + (k > 7 ? 12 : 0), (k + r0) % 5), sb = snapRoad8(null, rp[0], rp[1]); if (!sb || !isFinite(sb.x)) continue;
      if (Math.hypot(sb.x - A[0], sb.z - A[1]) > 150 || blockedAt(sb.x, sb.z, 1.2)) continue;
      if (stops.some(s => Math.hypot(s.x - sb.x, s.z - sb.z) < 24)) continue; stops.push({ x: sb.x, z: sb.z, done: false });
    }
    if (stops.length < 2) return false;
    let route = 0, cx = A[0], cz = A[1]; const left = stops.slice(); while (left.length) { left.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); const s = left.shift(); route += Math.hypot(s.x - cx, s.z - cz) * 1.3; cx = s.x; cz = s.z; }
    H.d = { stops, n: stops.length, intact: 100, delivered: 0, sum: 0, k: [0.7, 1, 1.35][rk], said: 0 };
    H.t = clamp(Math.round(34 + route / 8.5 + stops.length * 5), 70, 150); H.R = 0;
    stops.forEach((s, i) => marker30jobs(i, s.x, s.z, 0x7dff8a, 4.2));
    if (P.onFoot) toast('CRATES ARE IN YOUR CAR. GET IN.', 2);
    return true;
  },
  tick(H, dt) {
    const D = H.d;
    if (!P.onFoot) {
      const j = Math.abs((car.yawRate || 0) * carSpeed(car)); if (j > 11) D.intact -= (j - 11) * 1.2 * dt * D.k;
      if (car.lastImp > 3) { D.intact -= car.lastImp * 2.0 * D.k; SFX.bonk(); if (D.said <= 0) { D.said = 6; bark30jobs('june', pick(['I heard that from here.', 'That one goes in the report.', 'Those were the good ones.']), 1.8); } }
      D.said -= dt; const sp = Math.abs(carSpeed(car));
      for (let i = 0; i < D.stops.length; i++) { const s = D.stops[i]; if (s.done) continue;
        if (Math.hypot(car.x - s.x, car.z - s.z) < 9 && sp < 6) { s.done = true; D.delivered++; D.sum += Math.max(0, D.intact); MK30jobs.list[i].visible = false; SFX.coin(); toast('PORCH ' + D.delivered + '/' + D.n + ' \u2022 ' + Math.round(Math.max(0, D.intact)) + '% INTACT', 1.4); bark30jobs(GEN30jobs.porch, pick(['It is still round. Thank you.', 'June counted these. I can tell.', 'On the porch is fine. The porch likes company.', 'Is this the good zucchini or the display zucchini?']), 2); } }
    }
    if (D.intact <= 0) { D.intact = 0; return 'fail'; }
    if (D.delivered >= D.n) return 'done';
    try { meter(D.intact, 'PRODUCE INTACT'); } catch (e) { }
    return null;
  },
  acts() { return null; },
  target(H) { let b = null, bd = 1e9; for (const s of H.d.stops) { if (s.done) continue; const d = Math.hypot(s.x - px30jobs(), s.z - pz30jobs()); if (d < bd) { bd = d; b = s; } } return b; },
  hud(H) { const D = H.d, t = WORK30jobs.produce.target(H); return 'Porches ' + D.delivered + '/' + D.n + (P.onFoot ? ' \u2022 get in your car' : t ? ' \u2022 nearest ' + Math.round(Math.hypot(t.x - px30jobs(), t.z - pz30jobs())) + ' m \u2022 stop to unload' : ''); },
  sub() { return null; },
  score(H) { const D = H.d; return { f: D.sum / (D.n * 100), stat: 'Porches: ' + D.delivered + ' of ' + D.n + ' \u2022 load intact at the end: ' + Math.round(D.intact) + '%' }; },
  clean(H) { },
};
// ----- 3. plumbing call-out -----
WORK30jobs.plumb = {
  begin(H) {
    const A = spots30jobs().plumb || [px30jobs(), pz30jobs()], rk = H.rank; let dest = null;
    for (let k = 0; k < 10 && !dest; k++) { const rp = roadPointNear(A[0], A[1], 62 + rk * 14 + k * 6, (k + ((Math.random() * 3) | 0)) % 4), sb = snapRoad8(null, rp[0], rp[1]); if (sb && isFinite(sb.x) && !blockedAt(sb.x, sb.z, 1.5) && Math.hypot(sb.x - A[0], sb.z - A[1]) < 170) dest = [sb.x, sb.z]; }
    if (!dest) return false;
    const dist = Math.hypot(dest[0] - A[0], dest[1] - A[1]);
    H.d = { dest, phase: 'drive', valves: [], n: [4, 5, 6][rk], wrong: 0, closed: 0, drift: rk === 2 ? 7 : 0, dt: 7, t1: 0, said: 0 };
    H.t = clamp(Math.round(dist * 1.3 / 9 + 26), 40, 90) + [30, 34, 40][rk]; H.R = 0;
    marker30jobs(0, dest[0], dest[1], 0x40a0ff, 5);
    return true;
  },
  psi(D) { for (let tries = 0; tries < 40; tries++) { const v = 18 + ((Math.random() * 78) | 0); if (!D.valves.some(o => !o.closed && Math.abs(o.psi - v) < 3)) return v; } return 18 + ((Math.random() * 78) | 0); },
  relabel(H, v) { if (v.lab) { drop30jobs(v.lab); const i = H.objs.indexOf(v.lab); if (i >= 0) H.objs.splice(i, 1); v.lab = null; } if (v.closed) return; const s = label30jobs(v.psi + ' PSI', '#9fd8ff', 2.6); s.position.set(v.x, v.y + 1.7, v.z); scene.add(s); v.lab = s; H.objs.push(s); },
  open(H) { // the player has arrived: put the valves on free ground round the marker
    const D = H.d, W = WORK30jobs.plumb, [cx, cz] = D.dest, pts = [];
    for (let ring = 0; ring < 4 && pts.length < D.n; ring++) for (let a = 0; a < 10 && pts.length < D.n; a++) { const an = a * 0.628 + ring * 0.3, r = 3 + ring * 1.6, x = cx + Math.cos(an) * r, z = cz + Math.sin(an) * r; if (onRoad(x, z, 0.4) || !free30jobs(x, z, 0.7) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.3)) continue; pts.push([x, z]); }
    for (let a = 0; pts.length < D.n && a < 24; a++) { const an = a * 0.9, r = 3.4 + (a % 3), x = cx + Math.cos(an) * r, z = cz + Math.sin(an) * r; if (blockedAt(x, z, 0.5) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.0)) continue; pts.push([x, z]); }
    for (const [x, z] of pts) { const y = gH21(x, z), g = new THREE.Group(); g.position.set(x, y, z); cyl(0.12, 0.62, 0x8a8e96, 0, 0.31, 0, g); const wh = cyl(0.3, 0.08, 0xc03030, 0, 0.7, 0, g); box(0.5, 0.05, 0.06, 0x8a1c1c, 0, 0.76, 0, g).userData.noOutline = true; dyn30jobs(g); world.add(g); H.objs.push(g);
      const v = { x, y, z, psi: 0, closed: false, g, wh, lab: null }; D.valves.push(v); v.psi = W.psi(D); W.relabel(H, v); }
    D.n = D.valves.length; D.phase = 'valves'; H.ax = cx; H.az = cz; H.R = 34; H.away = 0; markersOff30jobs(0);
    H.t = Math.max(H.t, [30, 34, 40][H.rank]); D.t1 = H.t;
    bark30jobs('marcus', 'You are there, bro. Highest number first. Then down the line.', 2.6);
  },
  tick(H, dt) {
    const D = H.d, W = WORK30jobs.plumb; if (D.finish) return 'done';
    if (D.phase === 'drive') { const d = Math.hypot(px30jobs() - D.dest[0], pz30jobs() - D.dest[1]); if (d < 10 && (P.onFoot || Math.abs(carSpeed(car)) < 6)) { W.open(H); if (!D.valves.length) return 'fail'; } return null; }
    D.said -= dt;
    for (const v of D.valves) if (!v.closed) { v.wh.rotation.y += dt * 1.5; if (Math.random() < dt * 0.8) smokePuff(v.x, v.y + 0.9, v.z, 0x9fd8ff); }
    if (D.drift) { D.dt -= dt; if (D.dt <= 0) { D.dt = D.drift; for (const v of D.valves) if (!v.closed) v.psi = -999; for (const v of D.valves) if (!v.closed) { v.psi = W.psi(D); W.relabel(H, v); } tone(700, 0.08, 'square', 0.05); toast('THE NUMBERS DRIFTED', 1.0); } }
    return null;
  },
  acts(H) {
    const D = H.d, W = WORK30jobs.plumb; if (D.phase !== 'valves' || !P.onFoot) return null; ACTS30jobs.length = 0;
    for (const v of D.valves) if (!v.closed) act30jobs(v.x, v.z, 1.9, 'CLOSE THE VALVE (' + v.psi + ' PSI)', () => W.close(H, v));
    return ACTS30jobs;
  },
  close(H, v) {
    const D = H.d; if (v.closed || !H.on) return; let top = -1; for (const o of D.valves) if (!o.closed && o.psi > top) top = o.psi;
    if (v.psi < top) { D.wrong++; H.t -= 6; SFX.fail(); shake(0.15); for (let i = 0; i < 4; i++) smokePuff(v.x, v.y + 0.8 + i * 0.3, v.z, 0x9fd8ff); toast('WRONG VALVE: -6 SECONDS', 1.2); if (D.said <= 0) { D.said = 4; bark30jobs('marcus', pick(['Not that one, bro. HIGHEST first.', 'Bro. Big number. Then the next big number.', 'That one was holding the yard together, bro.']), 2.2); } return; }
    v.closed = true; D.closed++; v.wh.material = M(0x6a6e74); v.wh.rotation.y = 0; WORK30jobs.plumb.relabel(H, v); tone(180, 0.18, 'square', 0.08); tone(120, 0.2, 'square', 0.08, 0.12); toast('CLOSED ' + D.closed + '/' + D.n, 0.9);
    if (D.closed >= D.n) H.d.finish = true;
  },
  target(H) { return H.d.phase === 'drive' ? { x: H.d.dest[0], z: H.d.dest[1] } : null; },
  hud(H) { const D = H.d; return D.phase === 'drive' ? 'Drive to the call-out \u2022 ' + Math.round(Math.hypot(px30jobs() - D.dest[0], pz30jobs() - D.dest[1])) + ' m' : (P.onFoot ? '' : 'Get out \u2022 ') + 'Close the valves, highest PSI first \u2022 ' + D.closed + '/' + D.n; },
  sub(H) { return H.d.phase === 'valves' && H.d.drift ? 'The numbers drift. Read before you grab.' : ''; },
  score(H) { const D = H.d; if (D.phase !== 'valves' || !D.n) return { f: 0, stat: 'You did not reach the call-out.' };
    const all = D.closed >= D.n, f = all ? Math.max(0.3, 1 - 0.2 * D.wrong) * (0.7 + 0.3 * clamp(H.t / (D.t1 || 1) * 2, 0, 1)) : 0.3 * D.closed / D.n;
    return { f, stat: 'Valves closed: ' + D.closed + ' of ' + D.n + ' \u2022 wrong valves: ' + D.wrong }; },
  clean(H) { },
};
// ----- 4. pin monkey (inside Gutter Lanes) -----
WORK30jobs.pins = {
  begin(H) {
    if (typeof BWL29lanes === 'undefined' || typeof BW29lanes === 'undefined' || !IN7.room || IN7.key !== 'gutter') return false;
    const rk = H.rank;
    H.d = { R: IN7.room, LX: BWL29lanes.LX, ev: [null, null, null], carry: false, handled: 0, missed: 0, next: 1.5, target: [8, 10, 13][rk], pat: [15, 12.5, 10.5][rk], gap: [6.2, 5, 4][rk], n: 0 };
    H.t = [90, 95, 100][rk]; H.R = 0;
    return true;
  },
  retX(i) { return i < 2 ? -6.9 : -1.7; },
  knock(H, i, down) {
    try { const L = BW29lanes.lanes[i]; if (!L) return; if (!down) { showRack29lanes(i, null); return; }
      for (let k = 0; k < L.pins.length; k++) { const m = L.pins[k]; if (Math.random() < 0.75) { m.rotation.set(Math.PI / 2, Math.random() * 6.28, 0); m.position.y = 0.17; } } } catch (e) { err30jobs('pins knock', e); }
  },
  tick(H, dt) {
    const D = H.d, W = WORK30jobs.pins; D.next -= dt;
    if (D.next <= 0) { const free = [0, 1, 2].filter(i => !D.ev[i]); if (free.length) { const i = free[(Math.random() * free.length) | 0], type = Math.random() < 0.58 ? 'rack' : 'ball'; D.ev[i] = { type, t: D.pat + (type === 'ball' ? 4 : 0) }; D.n++; D.next = D.gap * (0.8 + Math.random() * 0.4);
        if (type === 'rack') { W.knock(H, i, true); tone(140, 0.3, 'sawtooth', 0.06); }
        bark30jobs(GEN30jobs.reg, type === 'rack' ? pick(['Lane ' + (i + 1) + '. Pins. Whenever you are ready.', 'Pins down on ' + (i + 1) + '. They are just lying there.', 'Lane ' + (i + 1) + ' needs setting. I will wait. Loudly.']) : pick(['My ball went in. It did not come back. Lane ' + (i + 1) + '.', 'Lane ' + (i + 1) + '. No ball. I checked both hands.', 'The return has kept my ball. Lane ' + (i + 1) + '.']), 2.2); } else D.next = 1; }
    for (let i = 0; i < 3; i++) { const e = D.ev[i]; if (!e) continue; e.t -= dt; if (e.t <= 0) { D.missed++; D.ev[i] = null; if (e.type === 'rack') W.knock(H, i, false); SFX.fail(); toast('LANE ' + (i + 1) + ' GAVE UP WAITING', 1.1); } }
    return null;
  },
  acts(H) {
    const D = H.d, W = WORK30jobs.pins, R = D.R; ACTS30jobs.length = 0; let wantBall = false;
    for (let i = 0; i < 3; i++) { const e = D.ev[i]; if (!e) continue; const x = R.cx + D.LX[i], z = R.cz + 2.7;
      if (e.type === 'rack') act30jobs(x, z, 1.25, 'RESET THE PINS: LANE ' + (i + 1), () => W.done(H, i));
      else { wantBall = true; act30jobs(x, z, 1.25, D.carry ? 'HAND OVER THE BALL: LANE ' + (i + 1) : 'LANE ' + (i + 1) + ' WANTS A BALL (FETCH ONE)', () => { if (!D.carry) { toast('FETCH A BALL FROM THE RETURN', 1.2); return; } D.carry = false; W.done(H, i); }); } }
    if (wantBall && !D.carry) for (const rx of [-6.9, -1.7]) act30jobs(R.cx + rx, R.cz + 6.1, 1.4, 'TAKE A BALL FROM THE RETURN', () => { D.carry = true; SFX.blip(); toast('BALL IN HAND', 0.9); });
    act30jobs(R.cx, R.cz + R.D / 2 - 0.6, 1.5, 'WALK OUT (ENDS THE SHIFT)', () => { endShift30jobs('left'); });
    return ACTS30jobs;
  },
  done(H, i) { const D = H.d, e = D.ev[i]; if (!e) return; D.ev[i] = null; D.handled++; if (e.type === 'rack') WORK30jobs.pins.knock(H, i, false); SFX.coin(); toast('LANE ' + (i + 1) + ' ROLLING \u2022 ' + D.handled + '/' + D.target, 0.9); },
  hud(H) { const D = H.d; return 'Lanes kept rolling ' + D.handled + '/' + D.target + (D.missed ? ' \u2022 gave up: ' + D.missed : '') + (D.carry ? ' \u2022 Carrying a ball' : ''); },
  sub(H) { let s = ''; for (let i = 0; i < 3; i++) { const e = H.d.ev[i]; if (e) s += (s ? ' \u2022 ' : '') + 'LANE ' + (i + 1) + ': ' + (e.type === 'rack' ? 'PINS' : 'BALL') + ' (' + Math.max(0, Math.ceil(e.t)) + 's)'; } return s || 'All three lanes are rolling.'; },
  score(H) { const D = H.d; return { f: (D.handled - 0.5 * D.missed) / D.target, stat: 'Calls answered: ' + D.handled + ' of ' + D.target + ' \u2022 lanes that gave up: ' + D.missed }; },
  clean(H) { try { if (typeof BW29lanes !== 'undefined' && !BW29lanes.on) for (let i = 0; i < 3; i++) if (BW29lanes.lanes[i]) showRack29lanes(i, null); } catch (e) { err30jobs('pins clean', e); } },
};
// ----- 5. stall minder (Lamp Market) -----
const WORD30jobs = { candles: 'a candle', jam: 'jam', fry: 'a fritter', lamps: 'a lamp', luck: 'a bent washer', treats: 'dog treats' };
const CUST30jobs = { rig: null, i: 0 };
WORK30jobs.stall = {
  begin(H) {
    if (typeof STALLS29market === 'undefined' || !LANDMARKS.lampmarket) return false;
    const stalls = STALLS29market.filter(s => isFinite(s.fx) && isFinite(s.fz) && WORD30jobs[s.id]); if (stalls.length < 3) return false;
    const A = spots30jobs(), cu = A.cust || A.stall, rk = H.rank, L = LANDMARKS.lampmarket;
    H.d = { stalls, cust: cu, order: [], got: 0, phase: 'gap', gapT: 0.4, showT: 0, show: [4.6, 4.8, 4.6][rk], items: Math.min(stalls.length, [2, 3, 4][rk]), served: 0, pts: 0, wrong: 0, asked: 0, target: 4, text: '', n: 0 };
    H.t = [100, 115, 130][rk]; H.ax = L.x; H.az = L.z; H.R = 40;
    if (!CUST30jobs.rig) { const r = makeRig({ top: 0x7a5aa0, bot: 0x3a3a4a, hc: 0x5a3a20 }); dyn30jobs(r.root); scene.add(r.root); CUST30jobs.rig = r; }
    const r = CUST30jobs.rig; r.root.visible = true; r.root.position.set(cu[0], gH21(cu[0], cu[1]), cu[1]);
    marker30jobs(0, cu[0], cu[1], 0xffcf5a, 1.3);
    return true;
  },
  say(H) { const D = H.d; D.text = D.order.map((s, i) => (i ? 'Then ' : '') + WORD30jobs[s.id]).join('. ') + '.'; D.text = D.text.charAt(0).toUpperCase() + D.text.slice(1); bark30jobs(GEN30jobs.shopper, D.text + ' In that order.', D.showT); },
  next(H) {
    const D = H.d, pool = D.stalls.slice(), ord = []; while (ord.length < D.items && pool.length) ord.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
    D.order = ord; D.got = 0; D.asked = 0; D.phase = 'fetch'; D.showT = D.show; D.n++; WORK30jobs.stall.say(H); try { rigAct(CUST30jobs.rig, 'wave', 1.2); } catch (e) { }
  },
  tick(H, dt) {
    const D = H.d, r = CUST30jobs.rig;
    if (r) { r.root.rotation.y = Math.atan2(px30jobs() - D.cust[0], pz30jobs() - D.cust[1]); try { animRig(r, dt, 0, T); } catch (e) { } }
    if (D.served >= D.target) return 'done';
    if (D.phase === 'gap') { D.gapT -= dt; if (D.gapT <= 0) WORK30jobs.stall.next(H); return null; }
    if (D.showT > 0) D.showT -= dt;
    return null;
  },
  acts(H) {
    const D = H.d, W = WORK30jobs.stall; if (!P.onFoot || D.phase !== 'fetch') return null; ACTS30jobs.length = 0;
    act30jobs(D.cust[0], D.cust[1], 2.3, D.got >= D.order.length ? 'HAND OVER THE ORDER' : 'ASK AGAIN (COSTS A LITTLE)', () => W.hand(H));
    for (const s of D.stalls) act30jobs(s.fx, s.fz, 2.7, 'FETCH: ' + WORD30jobs[s.id].toUpperCase(), () => W.fetch(H, s));
    return ACTS30jobs;
  },
  fetch(H, s) {
    const D = H.d; if (D.phase !== 'fetch') return; D.showT = 0;
    if (D.got >= D.order.length) { toast('YOU HAVE IT ALL. TAKE IT BACK.', 1.2); return; }
    if (D.order[D.got] === s) { D.got++; SFX.blip(); toast('GOT ' + WORD30jobs[s.id].toUpperCase() + ' (' + D.got + '/' + D.order.length + ')', 0.9); return; }
    D.wrong++; D.served++; SFX.fail(); toast('WRONG. THE SHOPPER SAW.', 1.2); bark30jobs(GEN30jobs.shopper, pick(['That is not what I said. I will ask someone at lunch.', 'I said it once. That is how many times I say things.', 'No. Never mind. I will buy a lamp. There are lamps.']), 2.2); D.phase = 'gap'; D.gapT = 1.6;
  },
  hand(H) {
    const D = H.d; if (D.phase !== 'fetch') return;
    if (D.got < D.order.length) { D.asked++; D.showT = 2.6; WORK30jobs.stall.say(H); return; }
    const v = Math.max(0.4, 1 - 0.25 * D.asked); D.pts += v; D.served++; SFX.coin(); toast('ORDER RIGHT (' + D.served + '/' + D.target + ')', 1.0); bark30jobs(GEN30jobs.shopper, pick(['Exactly that. In exactly that order. I am unsettled.', 'Thank you. I will tell the sellers. They will not believe it.', 'Correct. I had a bet with myself. I lost.']), 2); D.phase = 'gap'; D.gapT = 1.3;
  },
  hud(H) { const D = H.d; return 'Shoppers ' + D.served + '/' + D.target + ' \u2022 ' + (D.phase !== 'fetch' ? 'Next shopper...' : D.showT > 0 ? D.text : 'From memory: ' + D.got + '/' + D.order.length + ' fetched' + (D.got >= D.order.length ? ' \u2022 take it back' : '')); },
  sub() { return ''; },
  score(H) { const D = H.d; return { f: (D.pts / D.target) * (D.served >= D.target ? 1 : 0.9), stat: 'Orders right: ' + Math.round(D.pts * 10) / 10 + ' of ' + D.target + ' \u2022 wrong: ' + D.wrong }; },
  clean(H) { if (CUST30jobs.rig) CUST30jobs.rig.root.visible = false; },
};
// ----- 6. meter reader (The Data Center) -----
WORK30jobs.meter = {
  begin(H) {
    const L = LANDMARKS.data; if (!L) return false; const rk = H.rank, n = [5, 6, 7][rk], A = spots30jobs().meter || [L.door.x + 6, L.door.z];
    let rad = 15; for (const c of CIRC) if (c.r > 8 && Math.hypot(c.x - L.x, c.z - L.z) < 6) rad = c.r; rad += 2.4;
    const a0 = Math.atan2(L.door.x - L.x, L.door.z - L.z), g = []; avoid30jobs();
    // the back of the building is fenced off: take the free ground on the ring, spread evenly from the door round both ways
    const cand = [];
    for (let k = -31; k <= 31; k++) { const an = a0 + k * 0.1; for (const dr of [0, 1.2]) { const r = rad + dr, x = L.x + Math.sin(an) * r, z = L.z + Math.cos(an) * r; if (free30jobs(x, z, 0.7) && !onRoad(x, z, 0.3) && clearOf30jobs(x, z, AVOID30jobs.pts) && Math.hypot(x - A[0], z - A[1]) > 3.2) { cand.push([x, z, an]); break; } } }
    const take = Math.min(n, Math.max(0, Math.floor((cand.length - 1) * 0.1 * rad / 3.2) + 1), cand.length);
    for (let i = 0; i < take; i++) { const ok = cand[take > 1 ? Math.round(i * (cand.length - 1) / (take - 1)) : 0];
      if (!ok) continue; const [x, z, an] = ok, y = gH21(x, z), grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = an;
      box(0.16, 1.15, 0.16, 0x5a5a60, 0, 0.58, 0, grp); box(0.56, 0.44, 0.22, 0x2a3a34, 0, 1.3, 0, grp); const face = cyl(0.17, 0.04, 0xf0f0e0, 0, 1.3, 0.12, grp); face.rotation.x = Math.PI / 2; face.userData.noOutline = true;
      dyn30jobs(grp); world.add(grp); H.objs.push(grp);
      const lab = label30jobs('GAUGE ' + (g.length + 1), '#58d8b0', 2.4); lab.position.set(x, y + 2.2, z); scene.add(lab); H.objs.push(lab);
      g.push({ x, z, val: 0, read: false }); }
    if (g.length < 3) return false;
    const base = 38 + ((Math.random() * 9) | 0), odd = (Math.random() * g.length) | 0, dl = [9, 5, 3][rk] * (Math.random() < 0.5 ? -1 : 1);
    g.forEach((o, i) => { o.val = i === odd ? base + dl : base + ((Math.random() * 3) | 0) - 1; });
    H.d = { g, odd, readN: 0, picked: -1, rep: A, mem: rk === 2, cx: L.x, cz: L.z };
    H.t = [90, 100, 110][rk]; H.ax = L.x; H.az = L.z; H.R = rad + 30;
    marker30jobs(0, A[0], A[1], 0x58d8b0, 1.2);
    return true;
  },
  tick(H) { return H.d.picked >= 0 ? 'done' : null; },
  acts(H) {
    const D = H.d, W = WORK30jobs.meter; if (!P.onFoot) return null; ACTS30jobs.length = 0;
    D.g.forEach((o, i) => act30jobs(o.x, o.z, 2.0, 'READ GAUGE ' + (i + 1), () => { if (!o.read) { o.read = true; D.readN++; } tone(880, 0.06, 'square', 0.06); toast('GAUGE ' + (i + 1) + ': ' + o.val + ' HZ', D.mem ? 1.6 : 2.2); }));
    act30jobs(D.rep[0], D.rep[1], 2.2, 'REPORT THE ODD GAUGE', () => W.report(H));
    return ACTS30jobs;
  },
  report(H) {
    const D = H.d; if (!H.on) return;
    let h = '<h2>REPORT TO LIL CACHE</h2><p>Which gauge is lying?' + (D.mem ? ' <small>(Night watch: nothing was written down.)</small>' : '') + '</p><p><small>Read so far: ' + D.readN + '/' + D.g.length + '</small></p>';
    D.g.forEach((o, i) => { h += '<button class="btn" id="jG30jobs' + i + '" style="min-height:46px">GAUGE ' + (i + 1) + (D.mem ? '' : o.read ? ' \u2014 ' + o.val + ' HZ' : ' \u2014 not read') + '</button>'; });
    h += '<button class="btn alt" id="jGx30jobs" style="min-height:44px">BACK (KEEP LOOKING)</button>';
    openPanel(h); D.g.forEach((o, i) => { $('jG30jobs' + i).onclick = () => { try { closePanel(); if (SH30jobs.on && SH30jobs.id === 'meter') { SH30jobs.d.picked = i; endShift30jobs('done'); } } catch (e) { err30jobs('report pick', e); } }; });
    $('jGx30jobs').onclick = () => closePanel();
  },
  target(H) { const D = H.d; let b = null, bd = 1e9; for (const o of D.g) { if (o.read) continue; const d = Math.hypot(o.x - px30jobs(), o.z - pz30jobs()); if (d < bd) { bd = d; b = o; } } return b || { x: D.rep[0], z: D.rep[1] }; },
  hud(H) { const D = H.d; return D.readN >= D.g.length ? 'All read. Report the odd one at the board.' : 'Gauges read ' + D.readN + '/' + D.g.length + ' \u2022 then report the odd one'; },
  sub(H) { const D = H.d; if (D.mem) return 'Night watch: remember the numbers.'; let s = ''; D.g.forEach((o, i) => { s += (i ? '  ' : '') + (i + 1) + ':' + (o.read ? o.val : '?'); }); return s; },
  score(H) { const D = H.d, n = D.g.length; if (D.picked < 0) return { f: 0, stat: 'No report was made. Gauges read: ' + D.readN + ' of ' + n }; const hit = D.picked === D.odd;
    return { f: hit ? (0.6 + 0.4 * D.readN / n) * (0.8 + 0.2 * clamp(H.t / H.T0 * 2, 0, 1)) : 0.15, stat: 'You reported gauge ' + (D.picked + 1) + '. The liar was gauge ' + (D.odd + 1) + ' (' + D.g[D.odd].val + ' HZ). Gauges read: ' + D.readN + ' of ' + n }; },
  clean(H) { },
};

// ---------------- waypoints and the arrow ----------------
const AR30jobs = { el: null, mine: false, t: 0, last: '', tx: 0, tz: 0, has: false };
function guideWp30jobs() { try { return (S.r29guide && S.r29guide.wp) || null; } catch (e) { return null; } }
function setWp30jobs(x, z, name) {
  const s = st30jobs(); s.wp = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, n: String(name).slice(0, 40) }; M30jobs.wpSet++;
  try { if (typeof setWaypoint29guide === 'function' && guideWp30jobs()) setWaypoint29guide(null); } catch (e) { err30jobs('wp clear guide', e); }
  toast('WAYPOINT: ' + s.wp.n.toUpperCase() + '\n' + Math.round(Math.hypot(x - px30jobs(), z - pz30jobs())) + ' M \u2022 FOLLOW THE GREEN ARROW', 2.4); save();
}
function jobWp30jobs(id) {
  const job = JOB30jobs[id]; if (!job) return false;
  try { if (typeof setWaypoint29guide === 'function' && typeof idx29guide === 'function' && idx29guide(job.place) >= 0) { st30jobs().wp = null; setWaypoint29guide(job.place); M30jobs.wpSet++; return true; } } catch (e) { err30jobs('wp guide', e); }
  const A = spots30jobs()[id], L = LANDMARKS[job.lm]; if (A) setWp30jobs(A[0], A[1], job.where); else if (L) setWp30jobs(L.door.x, L.door.z, job.where); else return false;
  return true;
}
function arrow30jobs(dt) {
  const ar = $('arrow'); if (!ar) return; const s = st30jobs(), H = SH30jobs; let tg = null, name = '', force = false;
  if (s.wp && guideWp30jobs()) s.wp = null; // the Town Guide's waypoint was set after ours: one arrow at a time
  if (H.on && mode === 'play' && !inRoom30jobs()) { const W = WORK30jobs[H.id]; tg = W.target ? W.target(H) : null; force = !!tg; name = H.job.name; }
  else if (s.wp && mode === 'play' && !inRoom30jobs()) {
    if (Math.hypot(s.wp.x - px30jobs(), s.wp.z - pz30jobs()) < 9) { toast('ARRIVED: ' + String(s.wp.n).toUpperCase(), 1.8); s.wp = null; save(); }
    else if (other30jobs() || !ar.classList.contains('hide')) M30jobs.yields++; else { tg = s.wp; name = s.wp.n; }
  }
  AR30jobs.has = !!tg;
  if (tg) {
    const dx = tg.x - px30jobs(), dz = tg.z - pz30jobs(), rel = -angWrap(Math.atan2(dx, dz) - camState.yaw); AR30jobs.tx = tg.x; AR30jobs.tz = tg.z;
    ar.classList.remove('hide'); ar.style.transform = 'rotate(' + rel + 'rad)'; ar.style.borderBottomColor = '#7dff8a'; AR30jobs.mine = true; M30jobs.arrow++;
    const g = $('wp29guide'); if (force && g && !g.classList.contains('hide')) g.classList.add('hide');
    const lab = AR30jobs.el; AR30jobs.t -= dt;
    if (lab) { if (AR30jobs.t <= 0) { AR30jobs.t = 0.25; const t = String(name).toUpperCase() + ' \u2022 ' + Math.round(Math.hypot(dx, dz)) + ' M'; if (t !== AR30jobs.last) { lab.textContent = t; AR30jobs.last = t; } const top = ar.style.top; lab.style.top = top && /px$/.test(top) ? (parseFloat(top) + 42) + 'px' : 'calc(22% + 42px)'; }
      if (lab.classList.contains('hide')) lab.classList.remove('hide'); }
  } else {
    if (AR30jobs.mine) { AR30jobs.mine = false; if (!(typeof HUD29guide !== 'undefined' && HUD29guide.mine)) ar.style.borderBottomColor = (typeof HUD29guide !== 'undefined' && HUD29guide.col0) || '#ff4060'; }
    const lab = AR30jobs.el; if (lab && !lab.classList.contains('hide')) lab.classList.add('hide');
  }
}
function mini30jobs() {
  if (!AR30jobs.has || inRoom30jobs() || !MAPIMG) return;
  const px = px30jobs(), pz = pz30jobs(), W = mini.width, sc = 1.3, lim = (W / 2 - 12) / sc;
  let x = AR30jobs.tx - px, z = AR30jobs.tz - pz; const d = Math.hypot(x, z); if (d > lim) { x *= lim / d; z *= lim / d; }
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  mg.strokeStyle = '#7dff8a'; mg.lineWidth = 2.4; mg.beginPath(); mg.arc(x, z, 6, 0, 6.283); mg.stroke(); mg.fillStyle = '#7dff8a'; mg.beginPath(); mg.arc(x, z, 2.4, 0, 6.283); mg.fill();
  mg.restore(); M30jobs.mini++;
}

// ---------------- the JOBS page (pause menu and the boards) ----------------
const PAGE30jobs = { from: 'pause' };
const SKIPGIG30jobs = { bobby: 1, byron: 1, bibi: 1, kyron: 1, dan: 1 };
// the side work that already exists: [name, what it is, [x, z] or null]
function sideWork30jobs() {
  const out = [], px = px30jobs(), pz = pz30jobs(), near = list => list.slice().sort((a, b) => Math.hypot(a[0] - px, a[1] - pz) - Math.hypot(b[0] - px, b[1] - pz))[0];
  try { for (const b of GIG_BOARDS) { const G = GIGS[b.k]; if (!G || SKIPGIG30jobs[G.giver]) continue; out.push(['Odd job board: ' + G.title, 'A timed side gig. Pays by how much of it you get done.' + (S.gigBest && S.gigBest[b.k] ? ' Best: ' + S.gigBest[b.k] + '.' : ''), [b.x, b.z]]); } } catch (e) { }
  try { if (typeof G10 !== 'undefined') out.push(['Odd Rides', 'Drive around. Locals wave you down for a lift. Fares so far: ' + (S.rides10 || 0) + '.', null]); } catch (e) { }
  try { if (typeof G10 !== 'undefined' && G10.washes.length) { const w = near(G10.washes.map(o => [o.W.x, o.W.z])); out.push(['Car wash', 'Drive through. A new colour, a little repair, and the heat forgets you.', w]); } } catch (e) { }
  try { if (typeof TOW_LOTS11 !== 'undefined') { const has = S.cars && S.cars.includes('tow'); out.push(['Tow Calls', has ? "Drive Vern's tow truck. Calls come in on their own. Tows so far: " + (S.tows11 || 0) + '.' : "Needs Vern's tow truck. Vern sells it at the Gas-N-Go.", [TOW_LOTS11[0].x, TOW_LOTS11[0].z]]); } } catch (e) { }
  try { const v = NPCS[LV().raceGiver]; if (v) out.push(['Street races', 'Three a chapter. Ask ' + (CAST[LV().raceGiver] ? CAST[LV().raceGiver].name : 'the race giver') + '.', [v.x, v.z]]); } catch (e) { }
  return out;
}
function openCount30jobs() { let n = 0; for (const j of JOBS30jobs) if (!doneToday30jobs(j.id) && (!j.room || typeof ROOMS7 === 'undefined' || ROOMS7[j.room])) n++; return n; }
function showJobs30jobs(from) {
  if (from) PAGE30jobs.from = from; const back = PAGE30jobs.from; M30jobs.opens++;
  const s = st30jobs(), H = SH30jobs, side = sideWork30jobs(), px = px30jobs(), pz = pz30jobs(), A = spots30jobs();
  let h = '<h2>JOBS</h2><p>Work on offer today: <b id="jO30jobs">' + openCount30jobs() + '/' + JOBS30jobs.length + '</b> shifts open \u2022 Work reputation: <b id="jR30jobs">' + jobRep30jobs() + '/100</b></p>';
  h += '<p><small>One shift per job per day. A new day comes round in about ' + hoursLeft30jobs() + ' h of the clock. Wages so far: $' + s.earned + '.</small></p>';
  if (H.on) h += '<button class="btn" id="jQ30jobs" style="min-height:46px">QUIT THIS SHIFT (' + esc30jobs(H.job.name.toUpperCase()) + ')</button>';
  h += '<button class="btn alt" id="jB30jobs" style="min-height:44px">BACK</button>';
  JOBS30jobs.forEach((j, i) => {
    const r = rec30jobs(j.id), rk = rank30jobs(j.id), done = doneToday30jobs(j.id), L = LANDMARKS[j.lm], at = A[j.id] || (L ? [L.door.x, L.door.z] : null), dist = at ? Math.round(Math.hypot(at[0] - px, at[1] - pz)) : null;
    const who = typeof j.who === 'string' ? (CAST[j.who] ? CAST[j.who].name : j.who.toUpperCase()) : j.who.name;
    h += '<div class="j30jobs" style="background:#243250;border-radius:10px;padding:9px 10px;margin:7px 0;text-align:left">'
      + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:16px">' + esc30jobs(j.name) + '</b><span style="white-space:nowrap;font-size:13px;color:' + (done ? '#8a94a8' : '#7dff8a') + '">' + (done ? '\u2713 DONE TODAY' : '\u25cb OPEN') + '</span></div>'
      + '<div style="font-size:12px;color:#ffd866">' + esc30jobs(j.where) + ' \u2022 ask ' + esc30jobs(who) + (j.room ? ' (inside)' : '') + (dist !== null ? ' \u2022 ' + dist + ' m' : '') + '</div>'
      + '<div style="font-size:13px;opacity:.9;margin:3px 0">' + esc30jobs(j.blurb) + '</div>'
      + '<div style="font-size:12px;color:#9fd8ff">Rank: ' + RANKS30jobs[rk] + (rk < 2 ? ' (' + r.xp + '/' + XP30jobs[rk + 1] + ')' : '') + ' \u2022 pays up to $' + j.pay[rk] + (r.n ? ' \u2022 best ' + r.best + '% \u2022 shifts ' + r.n : '') + '</div>'
      + '<button class="btn" id="jW30jobs' + i + '" style="min-height:44px;margin:7px 0 0">SET WAYPOINT</button></div>';
  });
  h += '<p style="margin:10px 0 2px"><b>ALSO HIRING, IN ITS WAY</b><br><small>Side work that was already going. No shift, no rank, no payslip.</small></p>';
  side.forEach((w, i) => {
    h += '<div style="background:#1e2a44;border-radius:10px;padding:8px 10px;margin:6px 0;text-align:left"><b style="font-size:14px">' + esc30jobs(w[0]) + '</b><div style="font-size:12px;opacity:.9;margin:2px 0">' + esc30jobs(w[1]) + (w[2] ? ' \u2022 ' + Math.round(Math.hypot(w[2][0] - px, w[2][1] - pz)) + ' m' : '') + '</div>'
      + (w[2] ? '<button class="btn alt" id="jS30jobsW' + i + '" style="min-height:44px;margin:6px 0 0">SET WAYPOINT</button>' : '') + '</div>';
  });
  h += '<button class="btn alt" id="pB" style="min-height:44px">BACK</button>';
  openPanel(h); try { $('pcard').style.width = ''; } catch (e) { }
  const goBack = () => { if (back === 'pause') pauseMenu(); else closePanel(); };
  $('jB30jobs').onclick = goBack; $('pB').onclick = goBack;
  if ($('jQ30jobs')) $('jQ30jobs').onclick = () => { try { closePanel(); endShift30jobs('quit'); } catch (e) { err30jobs('quit', e); } };
  JOBS30jobs.forEach((j, i) => { $('jW30jobs' + i).onclick = () => { try { if (jobWp30jobs(j.id)) closePanel(); } catch (e) { err30jobs('wp', e); } }; });
  side.forEach((w, i) => { const b = $('jS30jobsW' + i); if (b) b.onclick = () => { try { setWp30jobs(w[2][0], w[2][1], w[0]); closePanel(); } catch (e) { err30jobs('wp side', e); } }; });
}

// ---------------- hooks ----------------
const CLK30jobs = { last: null, S: null, slow: 0, day: -1 };
function tick30jobs(dt) {
  // game hours actually played: a jump of the clock (a mission's time of day, Mort's clock) is not a day's work
  const s = st30jobs(); if (CLK30jobs.S !== S || CLK30jobs.last === null) { CLK30jobs.S = S; CLK30jobs.last = S.time; CLK30jobs.day = day30jobs(); }
  const d = (S.time - CLK30jobs.last + 24) % 24; CLK30jobs.last = S.time; if (d > 0 && d < 0.05) s.hrs += d;
  const dy = day30jobs(); if (dy !== CLK30jobs.day) { CLK30jobs.day = dy; M30jobs.days++; if (s.shifts > 0 && !busy30jobs() && mode === 'play') toast('A NEW DAY ON THE JOB BOARD\nALL SIX SHIFTS ARE OPEN AGAIN', 2.4); }
  if (SH30jobs.on) tickShift30jobs(dt);
  if ((CLK30jobs.slow -= dt) <= 0) { CLK30jobs.slow = 0.5; if (!SPOT30jobs.done && typeof NPCS !== 'undefined' && NPCS.vern) spots30jobs(); if (SPOT30jobs.done) spotVis30jobs(); }
}
try {
  { const el = document.createElement('div'); el.id = 'wp30jobs'; el.className = 'pill hide';
    el.style.cssText = 'position:absolute;left:50%;top:calc(22% + 42px);transform:translateX(-50%);font-size:12px;font-weight:800;color:#7dff8a;white-space:nowrap;pointer-events:none;padding:3px 9px';
    const hud = $('hud'); if (hud) { hud.appendChild(el); AR30jobs.el = el; } }
  const _bc30jobs = buildCollectibles;
  buildCollectibles = function () { const r = _bc30jobs.apply(this, arguments); try { buildBoards30jobs(); } catch (e) { err30jobs('boards', e); } return r; };
} catch (e) { err30jobs('hook build', e); }
try {
  const _ia30jobs = interactables;
  interactables = function () {
    const L = _ia30jobs.apply(this, arguments);
    try {
      if (SH30jobs.on) { const mine = shiftActs30jobs(); if (SH30jobs.room) return mine || L; return mine && mine.length ? mine.concat(L) : L; }
      if (inRoom30jobs()) { if (IN7.key === 'gutter' && typeof BW29lanes !== 'undefined' && !BW29lanes.on) { const R = IN7.room; L.push(PINIT30jobs.it || (PINIT30jobs.it = { x: 0, z: 0, r: 1.5, label: '', go: () => offer30jobs('pins') })); PINIT30jobs.it.x = R.cx + PINSPOT30jobs[0]; PINIT30jobs.it.z = R.cz + PINSPOT30jobs[1]; PINIT30jobs.it.label = 'WORK: PIN MONKEY' + (doneToday30jobs('pins') ? ' (DONE TODAY)' : ' (' + RANKS30jobs[rank30jobs('pins')] + ')'); } return L; }
      if (!P.onFoot) return L;
      for (const b of BOARD30jobs.list) L.push(b.it || (b.it = { x: b.fx, z: b.fz, r: 2.6, label: 'JOB BOARD: WORK ON OFFER TODAY', go: () => { try { showJobs30jobs('board'); } catch (e) { err30jobs('board open', e); } } }));
      if (!MS && !HR.chase && SPOT30jobs.done) { const A = SPOT30jobs.at; for (const j of JOBS30jobs) { const a = A[j.id]; if (!a || j.room) continue; const it = j.it || (j.it = { x: a[0], z: a[1], r: 2.2, label: '', go: () => offer30jobs(j.id) }); it.label = 'WORK: ' + j.name.toUpperCase() + (doneToday30jobs(j.id) ? ' (DONE TODAY)' : ' (' + RANKS30jobs[rank30jobs(j.id)] + ')'); L.push(it); } }
    } catch (e) { err30jobs('interactables', e); }
    return L;
  };
} catch (e) { err30jobs('hook interactables', e); }
const PINIT30jobs = { it: null };
try { const _uhr30jobs = updateHR; updateHR = function (dt) { const r = _uhr30jobs.apply(this, arguments); try { tick30jobs(dt || 0.016); } catch (e) { err30jobs('tick', e); try { if (SH30jobs.on) { SH30jobs.on = false; markersOff30jobs(0); hudHide30jobs(); } } catch (e2) { } } return r; }; } catch (e) { err30jobs('hook updateHR', e); }
try { const _uh30jobs = updateHUD; updateHUD = function (dt) { const r = _uh30jobs.apply(this, arguments); try { arrow30jobs(dt || 0.016); if (SH30jobs.panel && $('panel').classList.contains('hide')) SH30jobs.panel = false; } catch (e) { err30jobs('hud', e); } return r; }; } catch (e) { err30jobs('hook updateHUD', e); }
try { const _dm30jobs = drawMinimap; drawMinimap = function () { const r = _dm30jobs.apply(this, arguments); try { mini30jobs(); } catch (e) { err30jobs('mini', e); try { mg.restore(); } catch (e2) { } } return r; }; } catch (e) { err30jobs('hook drawMinimap', e); }
try {
  const _pm30jobs = pauseMenu;
  pauseMenu = function () {
    const r = _pm30jobs.apply(this, arguments);
    try {
      const mm = $('mGuide29guide') || $('mMap');
      if (mm && !$('mJobs30jobs')) {
        const b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mJobs30jobs'; b.textContent = 'JOBS (' + openCount30jobs() + '/' + JOBS30jobs.length + ' OPEN TODAY)'; mm.parentElement.insertBefore(b, mm.nextSibling);
        b.onclick = () => { try { showJobs30jobs('pause'); } catch (e) { err30jobs('page', e); } };
        if (SH30jobs.on) { const q = document.createElement('button'); q.className = 'btn alt'; q.id = 'mQuit30jobs'; q.textContent = 'QUIT SHIFT (' + SH30jobs.job.name.toUpperCase() + ')'; b.parentElement.insertBefore(q, b.nextSibling); q.onclick = () => { try { closePanel(); endShift30jobs('quit'); } catch (e) { err30jobs('quit', e); } }; }
      }
    } catch (e) { err30jobs('pause', e); }
    return r;
  };
} catch (e) { err30jobs('hook pauseMenu', e); }
// a story job or a side gig that starts while you are on the clock ends the shift first
try { const _sm30jobs = startMission; startMission = function () { try { if (SH30jobs.on) endShift30jobs('story'); } catch (e) { err30jobs('startMission', e); } return _sm30jobs.apply(this, arguments); }; } catch (e) { err30jobs('hook startMission', e); }
try { if (typeof startGig === 'function') { const _sg30jobs = startGig; startGig = function () { try { if (SH30jobs.on) endShift30jobs('gig'); } catch (e) { err30jobs('startGig', e); } return _sg30jobs.apply(this, arguments); }; } } catch (e) { err30jobs('hook startGig', e); }
window.__oj30jobs = { M30jobs, JOBS30jobs, SH30jobs, WORK30jobs, BOARD30jobs, SPOT30jobs, AR30jobs, PAY30jobs, CUST30jobs, MK30jobs, RANKS30jobs, XP30jobs, PINSPOT30jobs,
  st: () => st30jobs(), rec: id => rec30jobs(id), rank: id => rank30jobs(id), day: () => day30jobs(), doneToday: id => doneToday30jobs(id), busy: () => busy30jobs(), spots: () => spots30jobs(),
  offer: id => offer30jobs(id), start: id => startShift30jobs(id), end: why => endShift30jobs(why), acts: () => (SH30jobs.on ? shiftActs30jobs() : null), showJobs: f => showJobs30jobs(f), setWp: (x, z, n) => setWp30jobs(x, z, n), jobWp: id => jobWp30jobs(id), side: () => sideWork30jobs(),
  jobPay30jobs, jobRep30jobs, grade: f => grade30jobs(f),
  dbg: () => ({ IS_TOUCH, COLL, CIRC, T20, IN7, ROOMS7, GIG_BOARDS, G10, NPCS, LANDMARKS, ROADS, P, gH21, onRoad, blockedAt, doorBlocked24, world, scene, GIG, HR, car: () => car, mode: () => mode, MS: () => MS, enterRoom7, exitRoom7, interactables: () => interactables(), BW29lanes: typeof BW29lanes !== 'undefined' ? BW29lanes : null, STALLS29market: typeof STALLS29market !== 'undefined' ? STALLS29market : null, M28phone: typeof M28phone !== 'undefined' ? M28phone : null, renderer }) };
