// ===== r29_civic.js (round 25, civic): The H.O.A. Tribunal, damage claims with a paper trail, hearings, neighborhood disputes =====
// Builds ON what is already there: smashProp / chaos / Hit & Run / Todd's citations are untouched; this file only listens to them.
//  1. The H.O.A. Tribunal at (-133,149): a pompous little courthouse (landmark id 'tribunal') and a walk-in room (room key 'tribunal').
//  2. Claims: smash something that belongs to somebody and an itemised claim is logged in S.r29civic (who, what, how much).
//     Pay at the clerk, do community service on the Tribunal lawn, or contest the biggest claim at a hearing in the dock.
//  3. Five standing neighborhood disputes on the notice board outside: take one, hear both sides, rule on it at the bench.
// Other files: fine29civic(amount, reason) logs a fine with a paper trail.
const M29civic = { err: 0, firstErr: '', built: 0, room: 0, tris: 0, draws: 0, signs: 0, claims: 0, toasts: 0, hearings: 0, rulings: 0, services: 0, summons: 0, rel: 0, pool: 0 };
function err29civic(e, where) { M29civic.err++; if (!M29civic.firstErr) M29civic.firstErr = (where || '') + ': ' + String(e && e.stack || e).slice(0, 400); }
const SITE29civic = { x: -133, z: 149, ox: -134, oz: 149, door: [-145.5, 149], board: [-147, 142.4], pole: [-147, 155.6] };
const CFG29civic = { summons: 300, service: 80, fee: 15, tab: 20, thanks: 45, lateEvery: 240, lateMax: 5, heat: 1.2, maxOpen: 30 };
const CHAIR29civic = { name: 'THE CHAIR', col: '#b8a8e8' }, TREAS29civic = { name: 'THE TREASURER', col: '#c9a040' }, ATL29civic = { name: 'MEMBER-AT-LARGE', col: '#8ad0a0' }, CLERK29civic = { name: 'TRIBUNAL CLERK', col: '#e8c8a0' };
const RT29civic = { q: null, hear: null, flags: [], rings: [], flag: null, marks: [], hud: null, parks: null, own: {}, ambT: 6, sumT: 0, room: null };

// ---------- 0. only one H.O.A. building in town: the random shopfront pool loses its 'H.O.A. Headquarters' ----------
try { if (typeof SHOPS_MB !== 'undefined') { const i = SHOPS_MB.indexOf('H.O.A. Headquarters'); if (i >= 0) { SHOPS_MB.splice(i, 1); M29civic.pool = 1; } } } catch (e) { err29civic(e, 'pool'); }

// ---------- saved state (one key on S, made lazily: old saves and New Game do not have it) ----------
function st29civic() {
  const C = S.r29civic = S.r29civic || {};
  if (!Array.isArray(C.claims)) C.claims = [];
  C.seq = C.seq || 0; C.paid = C.paid || 0; C.paidN = C.paidN || 0; C.served = C.served || 0; C.hearings = C.hearings || 0; C.wins = C.wins || 0;
  C.summons = C.summons || 0; C.late = C.late || 0; C.lateT = C.lateT || 0; C.t = C.t || 0; C.total = C.total || 0;
  if (!C.dis || typeof C.dis !== 'object') C.dis = {};
  if (C.cur === undefined) C.cur = null;
  if (C.sv && !Array.isArray(C.sv.d)) C.sv = null;
  return C;
}
function unpaid29civic() { let t = 0; for (const c of st29civic().claims) t += c.amt; return t; }
function busy29civic() { return !!(MS || HR.chase || (typeof GIG !== 'undefined' && GIG.on) || (typeof G10 !== 'undefined' && G10.ride) || (typeof T11 !== 'undefined' && T11.call)); }
function esc29civic(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function rel29civic(id, d, why) { try { if (id && typeof relBump29social === 'function' && NPCS[id] && !(LV() && LV().star === id)) { relBump29social(id, d, why); M29civic.rel++; } } catch (e) { err29civic(e, 'rel'); } }

// ---------- 1. whose was it? nearest house / named shop / landmark ----------
const SURN29civic = ['Pruitt', 'Okafor', 'Lindqvist', 'Babcock', 'Halloran', 'Mendez', 'Whitlow', 'Nakamura', 'Dunmore', 'Castellano', 'Yoder', 'Abernathy', 'Kowalczyk', 'Fenwick', 'Osei', 'Tran', 'Marchetti', 'Grubb', 'Vance', 'Petrakis', 'Holloway', 'Sandoval', 'Birch', 'Nwosu'];
const LMCAST29civic = { gas: 'vern', farm: 'june', townhall: 'glenn', brick: 'brick', mort: 'mort', garage: 'zeke', flat: 'trish', house: 'will', flowpros: 'marcus', bottie: 'bottie', pappy: 'pappy', hank: 'hank', pier: 'soggy' };
const PUBLIC29civic = { lamp: 1, hydrant: 1, cone: 1 };
function zonePublic29civic(x, z) { return inDome(x, z) ? 'Mistake Bay Public Works' : x > 40 ? 'Pocket Lantern Road Committee' : 'the County (it is pending)'; }
function ownerOf29civic(x, z, type) {
  if (type === 'glennsign') return { who: 'Re-Elect Glenn (the campaign)', cast: 'glenn' };
  if (type === 'tempsign') return { who: 'The Dome (Temporary Signs Dept.)' };
  if (type === 'crate') return { who: "June's Farm Stand (county zucchini)", cast: 'june' };
  if (PUBLIC29civic[type]) return { who: zonePublic29civic(x, z) };
  let best = null, bd = 1e9;
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (k === 'booth' || k === 'sunkeep' || k === 'seep') continue; const d = Math.hypot(L.x - x, L.z - z) - 14; if (d < 14 && d < bd) { bd = d; best = { who: L.name, cast: LMCAST29civic[k] }; } }
  if (typeof FILLER !== 'undefined') for (const b of FILLER) { if (!b.name) continue; const dx = Math.max(0, Math.abs(x - b.x) - b.w / 2), dz = Math.max(0, Math.abs(z - b.z) - b.d / 2), d = Math.hypot(dx, dz); if (d < 12 && d < bd) { bd = d; best = { who: b.name }; } }
  if (typeof T20 !== 'undefined' && T20.lots) for (let i = 0; i < T20.lots.length; i++) { const l = T20.lots[i]; if (l.park || l.yard) continue; const dx = Math.max(0, l.x0 - x, x - l.x1), dz = Math.max(0, l.z0 - z, z - l.z1), d = Math.hypot(dx, dz); if (d < 10 && d < bd) { bd = d; best = { who: l.shop ? 'a shopfront in ' + (inDome(x, z) ? 'Mistake Bay' : 'Pocket Lantern') + ' (lot ' + (i + 1) + ')' : 'the ' + SURN29civic[i % SURN29civic.length] + 's (No. ' + (i + 1) + ')' }; } }
  return best || { who: zonePublic29civic(x, z) };
}

// ---------- 2. the paper trail ----------
function addClaim29civic(who, what, amt, cast) {
  amt = Math.max(1, Math.round(amt) || 1);
  const C = st29civic(); let c = C.claims.find(q => q.who === who && q.what === what && !q.heard);
  if (!c && C.claims.length >= CFG29civic.maxOpen) { who = 'Various neighbors'; what = 'sundry damage'; cast = null; c = C.claims.find(q => q.who === who && q.what === what && !q.heard); }
  if (c) { c.n++; c.amt += amt; } else { c = { id: ++C.seq, who, what, amt, n: 1 }; if (cast) c.cast = cast; C.claims.push(c); }
  C.total += amt; M29civic.claims++;
  const Q = RT29civic.q || (RT29civic.q = { n: 0, amt: 0, who: [], t: 0, age: 0 });
  Q.n++; Q.amt += amt; Q.t = 0; if (!Q.who.includes(who)) Q.who.push(who);
  return c;
}
// for other files: a fine with a paper trail (goes on the player's file at the Tribunal)
function fine29civic(amount, reason) {
  try { const a = Math.round(+amount); if (!(a > 0)) return null; return addClaim29civic('H.O.A. Tribunal (a fine)', String(reason || 'conduct unbecoming a resident').slice(0, 80), a).id; } catch (e) { err29civic(e, 'fine'); return null; }
}
function flushToast29civic() {
  const Q = RT29civic.q; RT29civic.q = null; if (!Q || !Q.n) return;
  const C = st29civic(), tot = unpaid29civic();
  let t = 'DAMAGE CLAIM FILED\n' + (Q.n > 1 ? Q.n + ' items • ' : '') + '$' + Q.amt + ' • ' + Q.who[0] + (Q.who.length > 1 ? ' +' + (Q.who.length - 1) + ' more' : '') + '\nUNPAID AT THE TRIBUNAL: $' + tot;
  if (!C.summons && tot >= CFG29civic.summons) {
    C.summons = 1; C.lateT = C.t; M29civic.summons++; t += '\nSUMMONS ISSUED. SEE THE H.O.A. TRIBUNAL.';
    try { news('H.O.A. Tribunal issues a summons. The respondent "knows who they are."'); } catch (e) { }
  }
  toast(t, 3.4); M29civic.toasts++; save();
}
function closeClaims29civic(amount, how) { // takes money off the oldest claims first; returns what was actually cleared
  const C = st29civic(); let left = amount, done = 0;
  while (left > 0 && C.claims.length) { const c = C.claims[0], k = Math.min(left, c.amt); c.amt -= k; left -= k; done += k; if (c.amt <= 0) { C.claims.shift(); if (c.cast && how === 'paid') rel29civic(c.cast, 1, 'paid for the damage'); } }
  if (C.summons && unpaid29civic() < CFG29civic.summons) { C.summons = 0; C.late = 0; setTimeout(() => { try { toast('SUMMONS ANSWERED\nThe board is "satisfied, for now."', 2.4); } catch (e) { } }, 1800); }
  return done;
}
// listeners on the existing systems (they keep doing exactly what they did)
{ const _sp29civic = smashProp;
  smashProp = function (p, vx, vz, byFoot) {
    const was = p && p.broken; const r = _sp29civic.apply(this, arguments);
    try { if (p && !was && p.broken && p.def && p.def.v && !(MS && MS.m.onSmash) && !(typeof GIG !== 'undefined' && GIG.on)) {
      const o = ownerOf29civic(p.x0 !== undefined ? p.x0 : p.x, p.z0 !== undefined ? p.z0 : p.z, p.type); addClaim29civic(o.who, p.def.name, p.def.v, o.cast);
      if (o.cast && (RT29civic.own[o.cast] || 0) < T) { RT29civic.own[o.cast] = T + 25; rel29civic(o.cast, -2, 'wrecked their property'); }
    } } catch (e) { err29civic(e, 'smash'); }
    return r; }; }
{ const _cc29civic = carCarCollide;
  carCarCollide = function (a, b) {
    const r = _cc29civic(a, b);
    if (r > 6 && a === car && !P.onFoot && !MS) { try { if (TRAFFIC.indexOf(b) >= 0 && !((b.claim29civic || 0) > T)) { b.claim29civic = T + 20; addClaim29civic(b.drv8 ? String(b.drv8).toLowerCase() + ' (a driver)' : 'a driver on the main drag', 'dented car', 45); } } catch (e) { err29civic(e, 'cc'); } }
    return r; }; }
{ const _ex29civic = explodeCar;
  explodeCar = function (c) {
    let tr = false; try { tr = !!c && !c.dead5 && !MS && TRAFFIC.indexOf(c) >= 0; } catch (e) { }
    const r = _ex29civic.apply(this, arguments);
    try { if (tr) addClaim29civic(c.drv8 ? String(c.drv8).toLowerCase() + ' (a driver)' : 'a driver on the main drag', 'one car (an "unplanned car event")', 250); } catch (e) { err29civic(e, 'boom'); }
    return r; }; }
// while a summons is out, Todd has your file: the Hit & Run meter fills a little faster
{ const _ch29civic = chaos;
  chaos = function (amount, why) { let a = amount; try { if (S.r29civic && S.r29civic.summons && !MS) a = amount * CFG29civic.heat; } catch (e) { } return _ch29civic.call(this, a, why); }; }
function parkedTick29civic() {
  // (static collisions report no impact in this game, so a hit is: touching a parked car's box while still carrying speed)
  if (!RT29civic.parks) { RT29civic.parks = []; if (typeof PARK20 !== 'undefined') for (const q of PARK20) { const p = q.W(q.du, q.v), side = Math.abs(Math.sin(q.rot)) > 0.5; RT29civic.parks.push({ x: p[0], z: p[1], hx: side ? 2.6 : 1.2, hz: side ? 1.2 : 2.6, t: 0 }); } }
  if (P.onFoot || MS || !car) return;
  const sp2 = car.vx * car.vx + car.vz * car.vz; if (!(sp2 > 64)) return;
  const reach = (car.r || 2) + 0.45;
  for (const p of RT29civic.parks) { const dx = Math.abs(p.x - car.x) - p.hx, dz = Math.abs(p.z - car.z) - p.hz; if (dx > reach || dz > reach || p.t > T) continue; const ex = dx > 0 ? dx : 0, ez = dz > 0 ? dz : 0; if (ex * ex + ez * ez > reach * reach) continue;
    p.t = T + 30; const o = ownerOf29civic(p.x, p.z, 'car'); addClaim29civic(o.who, 'parked car (dented)', 60, o.cast); return; }
}

// ---------- 3. the Tribunal, outside ----------
function prism29civic() { // a pediment: triangle in (z,y), extruded along x; the flat triangle at -x faces the street
  const a = [-0.5, 0, -0.5], b = [-0.5, 0, 0.5], c = [-0.5, 1, 0], a2 = [0.5, 0, -0.5], b2 = [0.5, 0, 0.5], c2 = [0.5, 1, 0];
  const v = [a, b, c, a2, c2, b2, a, c, c2, a, c2, a2, b, c2, c, b, b2, c2, a, a2, b2, a, b2, b].flat();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
function wallSign29civic(lines, w, h, opt, x, y, z, ry, parent) { const s = signMesh(lines, w, h, opt); while (s.children.length) s.remove(s.children[0]); s.position.set(x, y, z); s.rotation.y = ry; parent.add(s); M29civic.signs++; return s; }
function still29civic(o) { o.matrixAutoUpdate = false; o.updateMatrix(); o.matrixWorldNeedsUpdate = true; return o; } // animated by hand: never frozen or merged by the phone pass
function buildOutside29civic() {
  if (M29civic.built) return; M29civic.built = 1;
  const ox = SITE29civic.ox, oz = SITE29civic.oz, L = P23();
  const stone = 0xb8b2a8, stone2 = 0xa8a298, wall = 0xece4cc, trim = 0xd8cfbe, green = 0x6a8a3a, wood = 0x5a3a22, hedge = 0x3f7a2c;
  // body, plinth, cornice, roof, a cupola nobody asked for
  L.box(14.6, 0.5, 16.6, stone, 0, 0.25, 0); L.box(14, 6.0, 16, wall, 0, 3.5, 0); L.box(14.6, 0.5, 16.6, trim, 0, 6.75, 0); L.box(14.2, 0.3, 16.2, 0x5a5a66, 0, 7.15, 0);
  L.box(2.4, 1.5, 2.4, wall, 1.5, 8.05, 0); L.box(2.8, 0.2, 2.8, trim, 1.5, 8.9, 0); L.ball(1.15, 0.95, 1.15, green, 1.5, 9.0, 0); L.cyl(0.05, 1.3, 0xe0c060, 1.5, 10.3, 0, 0, 0, 0, true); L.ball(0.14, 0.14, 0.14, 0xe0c060, 1.5, 11.0, 0, true);
  // portico: floor, two steps, four columns, entablature, pediment with the seal
  L.box(3.6, 0.5, 16.6, stone, -8.8, 0.25, 0); L.box(0.45, 0.34, 9, stone2, -10.82, 0.17, 0); L.box(0.4, 0.17, 9.6, stone2, -11.22, 0.085, 0);
  for (const z of [-6.6, -2.3, 2.3, 6.6]) { L.box(1.0, 0.3, 1.0, trim, -9.9, 0.65, z); L.cyl(0.4, 5.35, 0xf4eedc, -9.9, 3.47, z); L.cyl(0.47, 0.16, trim, -9.9, 1.0, z); L.box(1.05, 0.32, 1.05, trim, -9.9, 6.29, z); }
  L.box(3.6, 1.1, 16.6, 0xe4dcc4, -8.8, 7.0, 0); L.box(3.9, 0.14, 16.9, trim, -8.8, 7.6, 0);
  L.add(prism29civic(), 0xe8e0c8, [-8.8, 7.67, 0], [3.6, 2.1, 16.6]); L.cyl(0.72, 0.12, green, -10.64, 8.25, 0, 0, 0, Math.PI / 2); L.cyl(0.5, 0.14, 0xf4eedc, -10.66, 8.25, 0, 0, 0, Math.PI / 2);
  // door, windows
  L.box(0.2, 3.7, 2.9, trim, -7.02, 2.35, 0); L.box(0.16, 3.3, 2.4, 0x3a2a1a, -7.08, 2.15, 0); L.box(0.18, 3.3, 0.06, 0x241810, -7.1, 2.15, 0);
  for (const s of [-1, 1]) { L.ball(0.07, 0.07, 0.07, 0xe0c060, -7.2, 2.0, s * 0.18, true); L.box(0.12, 2.6, 1.3, 0x334455, -7.03, 3.5, s * 4.6); L.box(0.16, 0.14, 1.6, trim, -7.05, 2.13, s * 4.6); L.box(0.14, 2.6, 0.08, trim, -7.06, 3.5, s * 4.6);
    for (const x of [-3.4, 0.6, 4.6]) { L.box(1.3, 2.6, 0.12, 0x334455, x, 3.6, s * 8.03); L.box(1.6, 0.14, 0.16, trim, x, 2.23, s * 8.05); }
    L.box(0.8, 0.9, 3.5, hedge, -11.0, 0.45, s * 6.5); L.box(0.7, 0.2, 3.3, 0x4a8a30, -11.0, 0.98, s * 6.5); }
  // the walk to the sidewalk, edged like everything the board approves
  L.box(6.3, 0.05, 3.2, 0xd8cfbe, -14.55, 0.035, 0); for (const s of [-1, 1]) L.box(6.3, 0.09, 0.18, stone2, -14.55, 0.05, s * 1.69);
  // notice board (bylaws and disputes) on the north side of the walk
  { const bx = SITE29civic.board[0] - ox, bz = SITE29civic.board[1] - oz; for (const s of [-1, 1]) L.box(0.14, 2.3, 0.14, wood, bx, 1.15, bz + s * 1.2); L.box(0.1, 1.55, 2.4, 0x6a4a2a, bx, 1.55, bz); L.box(0.6, 0.1, 2.9, 0x4a2a1a, bx, 2.42, bz); L.box(0.5, 0.08, 2.7, 0x3a2012, bx - 0.02, 2.5, bz); }
  // flagpole on the south side, and a small sign for the lawn
  { const px = SITE29civic.pole[0] - ox, pz = SITE29civic.pole[1] - oz; L.box(0.8, 0.3, 0.8, stone2, px, 0.15, pz); L.cyl(0.07, 8.2, 0xd0d4d8, px, 4.4, pz, 0, 0, 0, true); L.ball(0.14, 0.14, 0.14, 0xe0c060, px, 8.6, pz, true); }
  L.cyl(0.04, 0.9, 0x6a6e74, -12.9, 0.45, 3.9, 0, 0, 0, true); L.box(0.05, 0.5, 1.2, 0x4a2a1a, -12.9, 0.95, 3.9);
  // a bench for people waiting to be found at fault
  { const bx = -12.9, bz = -3.6; L.box(0.5, 0.08, 1.8, wood, bx, 0.5, bz); L.box(0.08, 0.5, 1.8, wood, bx + 0.24, 0.8, bz); for (const s of [-1, 1]) L.box(0.5, 0.5, 0.1, 0x3a3c40, bx, 0.25, bz + s * 0.8); }
  const m = merge23(world, L); if (m) { m.position.set(ox, 0, oz); m.userData.r29civic = 1; M29civic.tris += m.geometry.attributes.position.count / 3; M29civic.draws++; }
  // signs (single faced: they sit on walls)
  wallSign29civic(['THE H.O.A. TRIBUNAL', 'NO AUDIBLE JOY AFTER 9 P.M.'], 12.4, 1.0, { bg: '#e4dcc4', fg: '#3a4a22', border: false, w: 1024, h: 96 }, ox - 10.62, 7.0, oz, -Math.PI / 2, world);
  wallSign29civic(['H.O.A. NOTICES', 'STANDING DISPUTES: ASK WITHIN', 'BYLAW 44: ONE GNOME PER HOUSEHOLD', 'BYLAW 31: KEEP WIND BELOW A MURMUR', 'BYLAW 7: MAILBOXES SHALL NOT EXPRESS OPINIONS'], 2.2, 1.4, { bg: '#f4eedc', fg: '#3a2a4a', w: 512, h: 320 }, SITE29civic.board[0] - 0.06, 1.55, SITE29civic.board[1], -Math.PI / 2, world);
  wallSign29civic(['KEEP OFF THE GRASS', 'LOOKING IS PERMITTED'], 1.15, 0.46, { bg: '#f4eedc', fg: '#3a4a22', w: 512, h: 200 }, ox - 12.93, 0.95, oz + 3.9, -Math.PI / 2, world);
  M29civic.draws += 3;
  // collision: the building with its portico and steps, the board, the pole, the lawn sign, the bench
  addColl(ox - 2.07, oz, 18.75, 16.7); addColl(SITE29civic.board[0], SITE29civic.board[1], 0.6, 2.7); addColl(ox - 12.75, oz - 3.6, 0.7, 1.9);
  CIRC.push({ x: SITE29civic.pole[0], z: SITE29civic.pole[1], r: 0.4 }, { x: ox - 12.9, z: oz + 3.9, r: 0.3 });
  // the H.O.A. flag (approved beige, one approved lawn): waves by hand
  { const F = new THREE.Group(); F.position.set(SITE29civic.pole[0], 7.6, SITE29civic.pole[1]); const FL = P23(); FL.box(0.04, 1.1, 1.8, 0xf4eedc, 0, 0, 0.95); FL.box(0.05, 0.34, 1.2, green, 0, -0.25, 0.95); FL.box(0.05, 0.12, 0.3, 0xe0c060, 0, 0.3, 0.5);
    const fm = merge23(F, FL); world.add(F); if (fm) { still29civic(fm); M29civic.tris += fm.geometry.attributes.position.count / 3; M29civic.draws++; } still29civic(F); RT29civic.flag = F; }
  // five little lawn flags (community service re-plants them) and their rings
  SPOTS29civic.forEach(([x, z], i) => { const G = new THREE.Group(); G.position.set(x, 0, z); const FL = P23(); FL.cyl(0.03, 0.95, 0xd0d4d8, 0, 0.475, 0, 0, 0, 0, true); FL.box(0.4, 0.26, 0.03, i % 2 ? 0xf4eedc : green, 0.22, 0.8, 0);
    const fm = merge23(G, FL); world.add(G); if (fm) { still29civic(fm); M29civic.tris += fm.geometry.attributes.position.count / 3; M29civic.draws++; } G.userData.tip = false; still29civic(G); RT29civic.flags.push(G);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 20), new THREE.MeshBasicMaterial({ color: 0x8ae860, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.07, z); ring.visible = false; ring.userData.noOutline = true; world.add(ring); RT29civic.rings.push(ring); });
  landmark('tribunal', 'The H.O.A. Tribunal', 'MB', SITE29civic.x, SITE29civic.z, SITE29civic.door, '#a8c870');
}
const SPOTS29civic = [[-147.0, 138.6], [-142.5, 138.0], [-137.5, 138.4], [-146.6, 159.4], [-141.5, 159.8]];
// the place exists before the map picture is painted and before the terrain and the area passes run (they keep clear of landmarks)
{ const _bmi29civic = buildMapImage; buildMapImage = function () { try { buildOutside29civic(); } catch (e) { err29civic(e, 'outside'); } return _bmi29civic.apply(this, arguments); }; }

// ---------- 4. the Tribunal, inside (pass 7 room kit) ----------
const BYLAWS29civic = ['BYLAW 7: Mailboxes shall not express opinions.', 'BYLAW 12: Lawns may be green or approved beige.', 'BYLAW 31: Wind must be kept below a murmur.', 'BYLAW 44: One (1) gnome per household. The gnome must face the street.', 'BYLAW 58: No audible joy after 9 p.m.', 'BYLAW 60: This board is a bylaw.'];
const CLERKAMB29civic = ['Take a number. The number is always nine.', 'Claims are filed in pen. Appeals are filed in pencil.', 'The board is deliberating. They are deliberating lunch.', 'Exact change is a bylaw.', 'Please hold your applause. Applause requires a variance.'];
try {
  ROOMS7.tribunal = { name: 'The H.O.A. Tribunal (inside)', W: 18, D: 13, floor: [0x6a5a48, 0x5e5040], wall: 0xe8e0c8, trim: 0x6a8a3a, bg: 0x14160e, keeper: null, amb: [] };
  if (!ROOM7_KEYS.includes('tribunal')) ROOM7_KEYS.push('tribunal');
  // furniture is authored at the old room numbers and brought to the cast's size here (sizes and heights x 0.76, the
  // same factor detail24 uses for the pass 7 rooms); places stay where they are written, so spots and solids line up
  BUILD7.tribunal = function (g, R, K, W, D) {
    const wood = 0x5a3a22, dark = 0x3a2414, green = 0x6a8a3a, k = 0.76;
    const B = (w, h, d, col, x, y, z) => box(w * k, h * k, d * k, col, x, y * k, z, g), Cy = (r, h, col, x, y, z) => cyl(r * k, h * k, col, x, y * k, z, g), solid = (x, z, w, d) => K.solid(x, z, w * k, d * k);
    const sign = (lines, w, h, opt, x, y, z) => { const s = signMesh(lines, w, h, opt); s.position.set(x, y, z); g.add(s); return s; };
    B(2.6, 0.03, 7.6, green, 0, 0.03, 2.6);
    // the bench on its dais, three members, name plates, the gavel
    B(13, 0.5, 2.8, 0x4a3424, 0, 0.25, -5.0); B(12, 1.5, 0.9, wood, 0, 1.25, -4.15); B(12.3, 0.12, 1.15, dark, 0, 2.06, -4.15); solid(0, -5.0, 13, 2.9);
    [['THE CHAIR', 0], ['TREASURER', -3.6], ['AT-LARGE', 3.6]].forEach(([t, x]) => sign([t], 1.3, 0.28, { bg: '#e0c060', fg: '#3a2414' }, x, 1.0, -3.79));
    B(0.5, 0.08, 0.5, dark, 1.0, 2.16, -4.1); { const h = Cy(0.11, 0.4, 0x7a4a2a, 1.0, 2.32, -4.1); h.rotation.z = Math.PI / 2; const st = Cy(0.04, 0.6, 0x7a4a2a, 1.0, 2.32, -3.92); st.rotation.x = Math.PI / 2; }
    B(0.7, 0.5, 0.5, 0xf4eedc, -1.2, 2.37, -4.15); B(0.7, 0.3, 0.5, 0xf4eedc, 4.4, 2.27, -4.15); B(0.5, 0.36, 0.4, 0xf4eedc, -4.6, 2.3, -4.15);
    const looks = { chair29civic: { top: 0x4a3a6a, bot: 0x2a2a3a, hc: 0xd8d8d8, hair: 'long', acc: ['clipboard'] }, treas29civic: { top: 0x6a6a4a, bot: 0x3a3a2a, hair: 'bald', hc: 0x888888, acc: ['receipt'] }, atl29civic: { top: 0x8ab0a0, bot: 0x4a4a5a, hc: 0x5a3a20, hat: 'cap', hatc: 0x6a8a3a, acc: ['nametag'], tagText: 'AT LARGE' }, clerk29civic: { top: 0xf0e8d0, vest: 0x6a8a3a, bot: 0x3a3020, hc: 0x2a1a10, acc: ['clipboard', 'nametag'], tagText: 'CLERK' } };
    [['chair29civic', 0], ['treas29civic', -3.6], ['atl29civic', 3.6]].forEach(([id, x]) => { const r = K.puppet(id, x, -5.3, 0, looks[id]); r.root.position.y = 0.5 * k; });
    K.wallSign(['THE H.O.A. TRIBUNAL', 'IN SESSION. ALWAYS.'], 6.4, 1.15, 0, 3.9, { bg: '#6a8a3a', fg: '#f4eedc' });
    [-1, 1].forEach(s => { cyl(0.05, 3.4, 0xd0d4d8, s * 8.0, 1.7, -5.9, g); box(1.0, 0.66, 0.05, s < 0 ? 0xb8a8e8 : 0xf4eedc, s * 8.0 - s * 0.55, 3.0, -5.9, g); cyl(0.3, 0.12, dark, s * 8.0, 0.06, -5.9, g); });
    // the dock
    B(2.4, 1.0, 0.14, wood, 0, 0.5, -1.2); B(2.7, 0.1, 0.3, dark, 0, 1.04, -1.2); solid(0, -1.2, 2.6, 0.3);
    [-1, 1].forEach(s => { B(0.14, 1.0, 1.6, wood, s * 0.91, 0.5, -0.6); B(0.26, 0.1, 1.7, dark, s * 0.91, 1.04, -0.6); solid(s * 0.91, -0.6, 0.2, 1.6); });
    sign(['THE DOCK'], 1.2, 0.3, { bg: '#f4eedc', fg: '#3a2414' }, 0, 0.42, -1.13);
    // the clerk
    B(3.0, 1.1, 1.3, 0x5a4a38, 6.0, 0.55, -0.6); B(3.2, 0.1, 1.5, green, 6.0, 1.15, -0.6); solid(6.0, -0.6, 3.2, 1.5);
    for (let i = 0; i < 3; i++) B(0.6, 0.12 + i * 0.1, 0.8, 0xf4eedc, 5.3 + i * 0.6, 1.27 + i * 0.05, -0.6); Cy(0.14, 0.2, 0xc02020, 6.95, 1.3, -0.4); Cy(0.05, 0.3, dark, 6.95, 1.5, -0.4);
    sign(['CLAIMS', 'PAY HERE'], 1.5, 0.5, { bg: '#f4eedc', fg: '#c02020' }, 6.0, 0.44, -0.09);
    K.puppet('clerk29civic', 6.0, -1.9, 0, looks.clerk29civic);
    K.sideSign(['EXACT CHANGE', 'IS A BYLAW'], 2.6, 0.9, 1, -0.6, 3.0, { bg: '#f4eedc', fg: '#3a4a22' });
    const ns = K.sideSign(['NOW SERVING', '9'], 1.5, 0.9, 1, 2.4, 2.7, { bg: '#1a1420', fg: '#ff6060' }); R.tick.push(() => { ns.visible = (T * 0.7 | 0) % 6 !== 0; });
    // the public gallery, with one member of the public
    B(6.2, 0.9, 0.12, wood, -5.6, 0.45, 0.3); B(6.4, 0.1, 0.24, dark, -5.6, 0.94, 0.3); solid(-5.6, 0.3, 6.2, 0.4);
    [1.7, 3.3, 4.9].forEach(z => { B(5.2, 0.14, 0.7, wood, -5.8, 0.6, z); B(5.2, 0.7, 0.1, wood, -5.8, 1.0, z + 0.29); [-1, 1].forEach(s => B(0.12, 0.6, 0.7, dark, -5.8 + s * 1.85, 0.3, z)); solid(-5.8, z + 0.05, 5.2, 0.95); });
    { const q = goose7(g, -7.0, 0.5, 4.86, 0.5); q.scale.setScalar(k); }
    sign(['RESERVED', 'DEBRA'], 0.8, 0.36, { bg: '#f4eedc', fg: '#3a2a4a' }, -4.6, 0.78, 2.05);
    K.sideSign(['PUBLIC GALLERY', 'NO AUDIBLE JOY'], 3.0, 0.9, -1, 3.3, 3.0, { bg: '#f4eedc', fg: '#3a2a4a' });
    K.wallSign(['BYLAWS', '7 • 12 • 31 • 44 • 58 • 60', '(60 IS THIS BOARD)'], 2.6, 1.4, -6.9, 3.2, { bg: '#f4eedc', fg: '#3a2a4a' });
    K.wallSign(['DOCKET', 'YOU • YOU • A GOOSE • YOU'], 2.6, 1.0, 6.6, 3.4, { bg: '#fff8e0', fg: '#222' });
    // interaction spots
    K.spot(6.0, 1.0, 'CLERK: CLAIMS / PAY / SERVICE', () => clerk29civic(), 1.9);
    K.spot(0, -0.3, 'THE DOCK: CONTEST A CLAIM', () => startHearing29civic(), 1.5);
    K.spot(-3.0, -2.7, 'THE BENCH: RULE ON A DISPUTE', () => bench29civic(), 1.7);
    K.spot(-6.9, -3.6, 'READ: THE BYLAWS', () => talk([['you', BYLAWS29civic.slice(0, 3).join(' ')], ['you', BYLAWS29civic.slice(3).join(' ')], [CLERK29civic, 'There are sixty. The other fifty-four are about the first six.']]), 1.6);
    K.spot(-2.5, 3.3, 'LOOK: THE PUBLIC GALLERY', () => talk([['you', 'Three empty benches. One seat is RESERVED: DEBRA. In the back row sits a goose. Nobody has asked it to leave. Nobody knows the procedure.'], [CLERK29civic, 'It attends every session. It has never been ruled against. The board finds this suspicious.']]), 1.6);
    // the clerk mutters
    R.tick.push(dt => { RT29civic.ambT -= dt; if (RT29civic.ambT > 0 || mode !== 'play') return; RT29civic.ambT = rand(10, 15); const pp = R.puppets.find(p => p.id === 'clerk29civic'); if (pp && dist2(R.cx + pp.x, R.cz + pp.z, P.x, P.z) < 64) { say(CLERK29civic, pick(CLERKAMB29civic), 2.6); rigAct(pp.r, 'talk', 1.5); } });
    RT29civic.room = R; M29civic.room = 1;
  };
} catch (e) { err29civic(e, 'room'); }

// ---------- 5. the clerk: claims, paying, community service ----------
function claimsHTML29civic() {
  const C = st29civic(), tot = unpaid29civic(); let h = '';
  if (!C.claims.length) h += '<p>Your file is empty. The clerk has checked twice. The clerk seems let down.</p>';
  else { const show = C.claims.slice(-7).reverse(); for (const c of show) h += '<div class="row"><span>' + esc29civic(c.who) + '<br><small>' + esc29civic(c.what) + (c.n > 1 ? ' ×' + c.n : '') + (c.heard ? ' • ' + esc29civic(c.heard) : '') + '</small></span><b>$' + c.amt + '</b></div>';
    if (C.claims.length > show.length) h += '<div class="row">…and ' + (C.claims.length - show.length) + ' older item' + (C.claims.length - show.length > 1 ? 's' : '') + '</div>'; }
  h += '<div class="row"><b>UNPAID</b><b>$' + tot + (C.summons ? ' • SUMMONS' : '') + '</b></div>';
  h += '<div class="row"><small>Paid to date $' + C.paid + ' • service ' + C.served + ' • hearings ' + C.hearings + ' (won ' + C.wins + ') • summons at $' + CFG29civic.summons + '</small></div>';
  return h;
}
const BTN29civic = 'style="min-height:46px"';
function showClaims29civic(atClerk) {
  const C = st29civic(), tot = unpaid29civic(); let h = '<h2>H.O.A. CLAIMS</h2>' + claimsHTML29civic();
  if (atClerk) {
    if (tot > 0) {
      const can = Math.min(S.coins, tot);
      h += '<button class="btn" ' + BTN29civic + ' id="cPay29civic"' + (can > 0 ? '' : ' disabled') + '>' + (can >= tot ? 'PAY IT ALL ($' + tot + ')' : can > 0 ? 'PAY WHAT I HAVE ($' + can + ')' : 'PAY (YOU HAVE $0)') + '</button>';
      h += '<button class="btn alt" ' + BTN29civic + ' id="cSvc29civic">' + (C.sv ? 'COMMUNITY SERVICE: IN PROGRESS' : 'COMMUNITY SERVICE (CLEARS $' + Math.min(tot, CFG29civic.service) + ')') + '</button>';
      h += '<button class="btn alt" ' + BTN29civic + ' id="cHear29civic">CONTEST IT (STAND IN THE DOCK)</button>';
    }
  } else h += '<p><small>Pay, serve or contest at the H.O.A. Tribunal (Mistake Bay, south, by the South Gate road).</small></p>';
  h += '<button class="btn' + (atClerk && tot > 0 ? ' alt' : '') + '" ' + BTN29civic + ' id="cClose29civic">' + (atClerk ? 'CLOSE' : 'BACK') + '</button>';
  openPanel(h);
  $('cClose29civic').onclick = atClerk ? closePanel : pauseMenu;
  if ($('cPay29civic')) $('cPay29civic').onclick = () => { try { pay29civic(); } catch (e) { err29civic(e, 'pay'); closePanel(); } };
  if ($('cSvc29civic')) $('cSvc29civic').onclick = () => { closePanel(); try { startService29civic(); } catch (e) { err29civic(e, 'svc'); } };
  if ($('cHear29civic')) $('cHear29civic').onclick = () => { closePanel(); toast('Step into THE DOCK, in front of the bench.', 2.2); };
}
function pay29civic() {
  const C = st29civic(), tot = unpaid29civic(), amt = Math.min(S.coins, tot); if (amt <= 0) return;
  S.coins -= amt; closeClaims29civic(amt, 'paid'); C.paid += amt; C.paidN++; SFX.coin(); save(); closePanel();
  const rest = unpaid29civic();
  talk([[CLERK29civic, 'Received: $' + amt + '. Stamped. The stamp is also a receipt. Keep the stamp.'], [CLERK29civic, rest > 0 ? 'Still outstanding: $' + rest + '. I will keep the file warm.' : 'Your file is empty. Please do not make it interesting again.']]);
}
function clerk29civic() {
  const C = st29civic(), tot = unpaid29civic();
  talk([[CLERK29civic, C.summons ? 'You answered the summons. In person. The board will be told. It will act surprised.' : tot > 0 ? pick(['Name? Never mind. We know the name. We have a file.', 'Ah. The respondent. Take a number. It is nine.']) : pick(['No claims against you. I checked twice. Then I checked the goose.', 'Nothing on file. You may loiter. Quietly.'])]], () => showClaims29civic(true));
}
// community service: re-plant the five lawn flags in front of the Tribunal (on foot, ACT at each ring)
function startService29civic() {
  const C = st29civic();
  if (busy29civic()) { toast('Finish the job first.', 1.4); return false; }
  if (unpaid29civic() <= 0) { toast('Nothing to work off.', 1.4); return false; }
  if (!C.sv) C.sv = { d: [0, 0, 0, 0, 0] };
  talk([[CLERK29civic, 'Community service. Somebody knocked over the lawn flags. The wind, officially. Bylaw thirty-one.'], [CLERK29civic, 'Five flags on the lawn out front. Stand them up. Straight. The board owns a level.']], () => { toast('COMMUNITY SERVICE\nRe-plant the 5 lawn flags outside (green rings)', 2.8); save(); });
  return true;
}
function plantFlag29civic(i) {
  const C = st29civic(); if (!C.sv || C.sv.d[i]) return;
  C.sv.d[i] = 1; const n = C.sv.d.reduce((a, b) => a + b, 0); SFX.coin(); try { rigAct(P.rig, 'cheer', 0.6); } catch (e) { }
  if (n < 5) { toast('FLAG ' + n + '/5 UPRIGHT', 1.2); save(); return; }
  const cleared = closeClaims29civic(CFG29civic.service, 'served'); C.sv = null; C.served++; M29civic.services++; SFX.win(); save();
  toast('COMMUNITY SERVICE DONE\n-$' + cleared + ' off your claims • UNPAID: $' + unpaid29civic(), 3);
  setTimeout(() => { try { if (mode === 'play') say(CLERK29civic, 'Five flags. Upright. The board will be told. It will not be impressed.', 3); } catch (e) { } }, 3100);
}

// ---------- 6. hearings ----------
// k: what the argument is worth. Sensible +1, absurd-but-right-for-this-town +2, backfire -2. Which kind sits where changes per question.
const EXCH29civic = [
  { who: CHAIR29civic, q: 'How does the respondent plead? The options are "guilty" and "guilty, with a form".', a: [
    { t: 'It was an accident. I will be more careful.', k: 1, r: [TREAS29civic, 'Careful is not a currency. But it is noted. In pencil.'] },
    { t: 'I plead "temporary". Like the Dome.', k: 2, r: [CHAIR29civic, '...That is the town\'s own defence. We cannot rule against the Dome. It sets a precedent.'] },
    { t: 'Guilty, with a form.', k: -2, r: [ATL29civic, 'There is no form. That was a test. The respondent has failed the form.'] }] },
  { who: TREAS29civic, q: 'The damage is valued per the Chaos Ledger. Does the respondent dispute the valuation?', a: [
    { t: 'It was already damaged. I have a photo.', k: 1, r: [TREAS29civic, 'The photo is of a thumb. Possibly yours. Partial credit.'] },
    { t: 'Vern rated it two stars. Two-star property depreciates.', k: 2, r: [TREAS29civic, 'Vern\'s ratings are admissible. Regrettably.'] },
    { t: 'I could buy three of those for that money.', k: -2, r: [TREAS29civic, 'Then the respondent owes us three. Clerk, write that down.'] }] },
  { who: ATL29civic, q: 'Was the property approved for being where it was in the first place?', a: [
    { t: 'I do not know. Was it?', k: 1, r: [CHAIR29civic, 'A fair question. The permit is pending. It has been pending since the tents.'] },
    { t: 'It was not an approved colour. I was enforcing the bylaws.', k: 2, r: [TREAS29civic, 'Bylaw twelve. They know the bylaw. That is unsettling. And persuasive.'] },
    { t: 'It looked better broken.', k: -2, r: [ATL29civic, 'Taste is not a defence. Taste requires a variance.'] }] },
  { who: CHAIR29civic, q: 'Does the respondent have anything to say to the owner?', a: [
    { t: 'I am sorry. It will not happen again.', k: -2, r: [CHAIR29civic, 'An apology is an admission. Clerk: in pen.'] },
    { t: 'I will fix it myself, if they let me.', k: 1, r: [TREAS29civic, 'An offer of labour. The board likes labour. Other people\'s.'] },
    { t: 'Grass is for looking at. I was looking at it. At speed.', k: 2, r: [ATL29civic, 'That is the bylaw, word for word. Almost. The board is moved.'] }] },
  { who: TREAS29civic, q: 'Why should this board show the respondent any leniency?', a: [
    { t: 'Because I showed up.', k: 1, r: [TREAS29civic, 'Attendance is forty percent of the grade.'] },
    { t: 'Because I am a resident. Geese are not.', k: 2, r: [CHAIR29civic, 'Geese are not residents. It says so on the sign. The respondent outranks a goose.'] },
    { t: 'Because the Mayor said it was fine.', k: -2, r: [CHAIR29civic, 'The Mayor says many things. This board is the other thing.'] }] },
  { who: ATL29civic, q: 'Were there any witnesses?', a: [
    { t: 'A neighbor saw. Ask them.', k: 1, r: [ATL29civic, 'We did. They were in the group chat. They saw the group chat.'] },
    { t: 'The goose in your gallery saw everything. Call the goose.', k: -2, r: [CHAIR29civic, 'Geese are not residents. Geese are not witnesses. The respondent has called a hostile bird.'] },
    { t: 'Officer Todd was there. Under CAUSE he wrote "Tuesday".', k: 2, r: [TREAS29civic, 'Todd\'s reports are binding. Nobody knows why. So noted.'] }] },
];
function evidence29civic() { // what you really have on file opens better arguments
  const C = st29civic(), E = [];
  if (C.paidN > 0) E.push({ t: '[RECEIPT] I have paid this tribunal before. Here is the stamp.', k: 3, ev: 'receipt', r: [TREAS29civic, 'A stamp. Our stamp. ...The board recognises its own stamp.'] });
  if (C.served > 0) E.push({ t: '[SERVICE] I re-planted your lawn flags. All five. By hand.', k: 3, ev: 'service', r: [ATL29civic, 'They are very straight. I checked with the level. Noted, warmly.'] });
  if (C.claims.length <= 2) E.push({ t: '[THIN FILE] This is nearly the only thing in my file.', k: 3, ev: 'file', r: [CHAIR29civic, 'A thin file. The board distrusts a thin file. But it respects one.'] });
  return E;
}
function startHearing29civic() {
  const C = st29civic();
  if (busy29civic()) { toast('Finish the job first.', 1.4); return false; }
  if (RT29civic.hear) return false;
  const open = C.claims.filter(c => !c.heard).sort((a, b) => b.amt - a.amt), c = open[0];
  if (!c) { talk([[CHAIR29civic, C.claims.length ? 'Everything in the respondent\'s file has been heard. Once. That is the number of times things are heard.' : 'The dock is occupied. The file is empty. The board finds this confusing.'], [CLERK29civic, 'Please step down. You are making the dock look busy.']]); return false; }
  const n = c.amt >= 100 ? 3 : 2, idx = EXCH29civic.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, n), ev = evidence29civic();
  const H = RT29civic.hear = { c, n, i: 0, score: 0, wait: false, used: [], ex: idx.map((ei, j) => { const X = EXCH29civic[ei]; let a = X.a.slice(); if (ev[j]) { const si = a.findIndex(q => q.k === 1); a[si] = ev[j]; } a = a.sort(() => Math.random() - 0.5); return { who: X.who, q: X.q, a }; }) };
  M29civic.hearings++;
  talk([[CHAIR29civic, 'Case nine-' + String(100 + c.id).slice(-3) + '. ' + c.who + ' versus the respondent. The respondent is the one in the dock.'],
    [TREAS29civic, 'Item: ' + c.what + (c.n > 1 ? ', ' + c.n + ' counts' : '') + '. Claimed: $' + c.amt + '.'],
    [ATL29civic, 'The respondent may speak. ' + (n === 3 ? 'Three times.' : 'Twice.') + ' Briefly.']], () => hearStep29civic());
  return H;
}
function hearStep29civic() {
  const H = RT29civic.hear; if (!H) return;
  if (H.i >= H.n) { ruling29civic(); return; }
  const X = H.ex[H.i];
  let h = '<h2>HEARING • ' + (H.i + 1) + ' OF ' + H.n + '</h2><p><b style="color:' + X.who.col + '">' + X.who.name + ':</b> ' + esc29civic(X.q) + '</p>';
  X.a.forEach((a, j) => { h += '<button class="btn' + (j ? ' alt' : '') + '" ' + BTN29civic + ' id="hA' + j + '29civic">' + esc29civic(a.t) + '</button>'; });
  h += '<button class="btn alt" ' + BTN29civic + ' id="hNo29civic">NO FURTHER ARGUMENT</button>';
  openPanel(h); H.wait = true;
  X.a.forEach((a, j) => { $('hA' + j + '29civic').onclick = () => { try { hearPick29civic(j); } catch (e) { err29civic(e, 'pick'); RT29civic.hear = null; closePanel(); } }; });
  $('hNo29civic').onclick = () => { H.wait = false; closePanel(); H.i = H.n; H.conceded = true; ruling29civic(); };
}
function hearPick29civic(j) {
  const H = RT29civic.hear; if (!H) return; const a = H.ex[H.i].a[j];
  H.wait = false; H.score += a.k; H.used.push(a.ev || (a.k > 1 ? 'absurd' : a.k > 0 ? 'sensible' : 'backfire')); H.i++; closePanel();
  talk([['you', a.t], a.r], () => hearStep29civic());
}
function ruling29civic() {
  const H = RT29civic.hear; if (!H) return; RT29civic.hear = null;
  const C = st29civic(), c = H.c, avg = H.score / H.n, was = c.amt; let out, lines;
  if (H.conceded && avg < 0.5) { out = 'upheld'; lines = [[CHAIR29civic, 'The respondent rests. The board was already resting. Claim upheld: $' + was + '.']]; }
  else if (avg >= 1.5) { c.amt = Math.max(1, Math.ceil(was * 0.25)); out = 'reduced'; lines = [[CHAIR29civic, 'The board has conferred. It did not enjoy it.'], [TREAS29civic, 'Claim reduced to $' + c.amt + '. The rest is written off as "weather".']]; }
  else if (avg >= 0.5) { c.amt = Math.max(1, Math.ceil(was * 0.5)); out = 'reduced'; lines = [[CHAIR29civic, 'The board finds the respondent half persuasive.'], [TREAS29civic, 'Claim halved: $' + c.amt + '. The other half is a warning. Warnings are free. For now.']]; }
  else if (avg > -1) { out = 'upheld'; lines = [[CHAIR29civic, 'The board has heard the respondent. All of it.'], [TREAS29civic, 'Claim upheld: $' + was + '. Exact change is a bylaw.']]; }
  else { c.amt = was * 2; out = 'doubled'; lines = [[CHAIR29civic, 'The board has heard enough. More than enough.'], [TREAS29civic, 'Claim doubled: $' + c.amt + '. The second half is for the board\'s time.'], [ATL29civic, 'And the goose\'s.']]; }
  c.heard = out === 'reduced' ? 'reduced at hearing' : out === 'doubled' ? 'doubled at hearing' : 'upheld at hearing';
  C.hearings++; if (out === 'reduced') C.wins++; C.lastRuling = out; M29civic.rulings++;
  if (C.summons && unpaid29civic() < CFG29civic.summons) { C.summons = 0; C.late = 0; }
  lines.push([CLERK29civic, 'Filed. In pen. Pay at the desk, or do not, and see what the pen does.']);
  if (out === 'reduced') SFX.win(); else if (out === 'doubled') SFX.fail();
  save(); talk(lines, () => toast('RULING: CLAIM ' + out.toUpperCase() + '\n$' + was + ' → $' + c.amt + ' • UNPAID: $' + unpaid29civic(), 3));
  return out;
}

// ---------- 7. standing neighborhood disputes ----------
const DISP29civic = [
  { id: 'hedge', vs: "June v. Mort: a nine-foot hedge", title: 'THE HEDGE', a: 'june', b: 'mort', an: 'JUNE', bn: 'MORT', sum: 'June says Mort\'s hedge is nine feet tall and looming over her zucchini. Mort says the hedge has four good years left.',
    as: [['june', 'Mort\'s hedge is nine feet. It looms. I wrote it up. That\'s his ninth.'], ['june', 'My zucchini need sun. They have an agent. The agent is upset.']],
    bs: [['mort', 'The hedge grows, meat. Everything grows. Then it stops. I know when.'], ['mort', 'June wants it cut. It has four good years left. Let it have them.']],
    ra: 'The hedge is to be trimmed to six feet. Mort may keep the clippings. He has asked to.', rb: 'The hedge stays. The zucchini are to be moved toward the sun, at their agent\'s expense.', rc: 'The hedge is declared a tree. Trees are a different committee. That committee has never met.',
    fa: ['june', 'The zucchini got their sun. The agent sent a fruit basket. It was zucchini.'], fb: ['mort', 'The hedge stands. Four years. I have marked the day. Thank you, meat.'], fc: ['mort', 'They call it a tree now. It knows what it is. So do I.'] },
  { id: 'goose', vs: "Vern v. Mayor Glenn: a goose that buys nothing", title: 'THE GOOSE AT PUMP FOUR', a: 'vern', b: 'glenn', an: 'VERN', bn: 'MAYOR GLENN', sum: 'Vern says a goose stands at pump four all day and buys nothing. Mayor Glenn says the goose is a coalition partner and has standing.',
    as: [['vern', 'There is a goose at pump four. All day. It buys nothing. One star.'], ['vern', 'Glenn calls it a coalition partner. I call it loitering. With wings.']],
    bs: [['glenn', 'The goose is a member of my coalition. It has standing. It is standing right now.'], ['glenn', 'Vern wants it moved. Next question. There are no more questions.']],
    ra: 'The goose is barred from pump four. It may use pump three, at its own risk.', rb: 'The goose is granted customer status. It need not buy anything. Nobody does.', rc: 'The goose is appointed pump attendant, unpaid. Vern is to review it monthly.',
    fa: ['vern', 'Pump four is clear. The goose stands at pump three now. Pump three eats people. Two stars.'], fb: ['glenn', 'The coalition holds. Approved. Pending me.'], fc: ['vern', 'The goose works here now. First review: two stars. Punctual. Bites.'] },
  { id: 'spot', vs: "Derek v. Hank: a van that will not move", title: 'THE PARKING SPOT', a: 'derek', b: 'hank', an: 'DEREK', bn: 'HANK', sum: 'Derek parked the van in one try, on Hank\'s dirt, and will not risk moving it. Hank says roads are for going.',
    as: [['derek', 'Parked the van. One try.'], ['derek', 'Hank says move it. Can\'t. Won\'t get it in one try again.']],
    bs: [['hank', 'Van is on the dirt. My dirt. Been there since Tuesday. Wrote it down.'], ['hank', 'Roads are for going. That van is not going.']],
    ra: 'The van stays. The spot is declared a monument to the one try.', rb: 'The van moves by sundown. Derek gets as many tries as he needs. Nobody is to count.', rc: 'The van stays where it is. The road is to move over. Hank will stay on the new dirt.',
    fa: ['derek', 'Van\'s a monument now. Yep.'], fb: ['hank', 'Van moved. Took him eleven tries. I wrote down "one".'], fc: ['hank', 'Moved the road over. The boulder did not mind. Evening.'] },
  { id: 'chimes', vs: "Pappy v. Lil Bottie: chimes off the beat", title: 'THE WIND CHIMES', a: 'pappy', b: 'bottie', an: 'PAPPY', bn: 'LIL BOTTIE', sum: 'Pappy hung wind chimes on the porch. Lil Bottie says they are off the beat and keep ending up on the album.',
    as: [['pappy', 'In my day the wind was quiet. And we liked it. Now I have chimes. I like them too.'], ['pappy', 'The robot says they are off the beat. They are wind. Wind has no beat.']],
    bs: [['bottie', 'CHIMES DETECTED. TEMPO: NONE. KEY: ALSO NONE.'], ['bottie', 'I AM RECORDING AN ALBUM. THE CHIMES KEEP GETTING A FEATURE CREDIT.']],
    ra: 'The chimes stay. Wind is ruled "not a performer" and owes nobody a tempo.', rb: 'The chimes are to be silent during recording hours. Recording hours are whenever the red light is on.', rc: 'The chimes receive a feature credit and a royalty, payable in bread.',
    fa: ['pappy', 'Chimes are ringing. Bread. Home.'], fb: ['bottie', 'SILENCE.WAV RECORDED. IT IS MY BEST TRACK.'], fc: ['bottie', 'TRACK NINE: "CLANKIN\' IN THE WIND." FEATURING: A PORCH.'] },
  { id: 'inch', vs: "Kael v. Trish: a fence, one inch over", title: 'THE FENCE, ONE INCH OVER', a: 'kael', b: 'trish', an: 'KAEL', bn: 'TRISH', sum: 'Kael measured Trish\'s new fence and it is one inch over the line. Trish built it at five in the morning and is not moving it.',
    as: [['kael', 'Her fence is one inch over the line. I measured. Four hundred and twelve times.'], ['kael', 'One inch. I counted it. It is still one.']],
    bs: [['trish', 'Up since four. Built that fence at five. One hand. Baby in the other.'], ['trish', 'One inch! Don\'t make me turn this whole fence around!']],
    ra: 'The fence is to move one inch. Kael is to supervise. Silently.', rb: 'The line moves one inch. The fence was there first, as of five a.m.', rc: 'The inch is declared common ground. Both parties are to mow it on alternate Tuesdays.',
    fa: ['kael', 'The fence moved. One inch. I counted it. Zero now.'], fb: ['trish', 'Fence stays! Did it in one morning. Up since four.'], fc: ['kael', 'We mow the inch on Tuesdays. It takes four seconds. I am early for it.'] },
];
const SIDES29civic = ['a', 'b'];
function disp29civic(id) { return DISP29civic.find(d => d.id === id); }
// where to stand to hear somebody: beside them on their open side (their own spot keeps its normal prompt). Cached per person.
const CAND29civic = [[1.3, 1.7], [1.3, -1.7], [2.4, 0], [-1.3, 1.7], [-1.3, -1.7]];
function sidePt29civic(id) {
  const n = NPCS[id], C = RT29civic.pts || (RT29civic.pts = {}); let q = C[id];
  if (q && Math.abs(q.nx - n.x) < 0.4 && Math.abs(q.nz - n.z) < 0.4) return q;
  q = C[id] || (C[id] = { x: 0, z: 0, nx: 0, nz: 0 }); q.nx = n.x; q.nz = n.z;
  const y = n.yaw || 0, fx = Math.sin(y), fz = Math.cos(y);
  for (let i = 0; i <= CAND29civic.length; i++) { const c = CAND29civic[i % CAND29civic.length], x = n.x + fx * c[0] + fz * c[1], z = n.z + fz * c[0] - fx * c[1]; q.x = x; q.z = z; if (i === CAND29civic.length) break;
    let hit = false; for (const b of COLL) if (x > b.x0 - 0.6 && x < b.x1 + 0.6 && z > b.z0 - 0.6 && z < b.z1 + 0.6) { hit = true; break; }
    if (!hit) for (const b of CIRC) if (Math.abs(x - b.x) < b.r + 0.6 && Math.abs(z - b.z) < b.r + 0.6) { hit = true; break; }
    if (!hit) break; }
  return q;
}
function partyOK29civic(id) { const n = NPCS[id]; return !!(n && n.rig && n.rig.root.visible); }
function showBoard29civic() {
  if (MS) { toast('Finish the job first.', 1.4); return; }
  if (HR.chase) { toast('Todd is right behind you.', 1.4); return; }
  const C = st29civic(); let h = '<h2>H.O.A. NOTICE BOARD</h2><p>Standing disputes. Any resident may hear both sides and rule at the bench inside. Filing fee $' + CFG29civic.fee + '.</p>', btn = '';
  for (const d of DISP29civic) { const st = C.dis[d.id];
    if (st && st.st === 2) h += '<div class="row"><span><b>' + d.title + '</b> • RULED' + '<br><small>' + esc29civic(st.win === 'a' ? d.ra : st.win === 'b' ? d.rb : d.rc) + (st.fu ? '' : ' (Somebody will want a word about this.)') + '</small></span></div>';
    else if (C.cur === d.id) { h += '<div class="row"><span><b>' + d.title + '</b> • YOURS<br><small>' + esc29civic(d.sum) + '<br>Heard: ' + d.an + (st && st.a ? ' ✓' : ' …') + ' • ' + d.bn + (st && st.b ? ' ✓' : ' …') + '</small></span></div>'; btn += '<button class="btn alt" ' + BTN29civic + ' id="bDrop29civic">PUT IT BACK: ' + d.title + '</button>'; }
    else if (!C.cur) btn += '<button class="btn" ' + BTN29civic + ' id="bT_' + d.id + '29civic">TAKE: ' + d.title + '<br><small style="font-weight:600">' + esc29civic(d.vs) + '</small></button>';
    else h += '<div class="row"><span><b>' + d.title + '</b> • <small>' + esc29civic(d.vs) + '</small></span></div>'; }
  h += btn + '<button class="btn alt" ' + BTN29civic + ' id="bLaw29civic">READ THE BYLAWS</button><button class="btn alt" ' + BTN29civic + ' id="bClose29civic">CLOSE</button>';
  openPanel(h);
  $('bClose29civic').onclick = closePanel;
  $('bLaw29civic').onclick = () => { closePanel(); talk([['you', BYLAWS29civic.slice(0, 3).join(' ')], ['you', BYLAWS29civic.slice(3).join(' ')]]); };
  if ($('bDrop29civic')) $('bDrop29civic').onclick = () => { delete C.dis[C.cur]; C.cur = null; save(); showBoard29civic(); };
  for (const d of DISP29civic) { const b = $('bT_' + d.id + '29civic'); if (b) b.onclick = () => { try { takeDispute29civic(d.id); } catch (e) { err29civic(e, 'take'); closePanel(); } }; }
}
function takeDispute29civic(id) {
  const C = st29civic(), d = disp29civic(id); if (!d || C.cur || busy29civic() || (C.dis[id] && C.dis[id].st === 2)) return false;
  C.cur = id; C.dis[id] = { st: 1, a: 0, b: 0 }; save(); closePanel();
  toast('DISPUTE TAKEN: ' + d.title + '\nHear ' + d.an + ' and ' + d.bn + ' (pink on the map), then rule at the bench', 3.4); return true;
}
function hearSide29civic(side) {
  const C = st29civic(), d = disp29civic(C.cur); if (!d) return; const st = C.dis[d.id];
  talk(side === 'a' ? d.as : d.bs, () => { st[side] = 1; save(); toast(st.a && st.b ? 'BOTH SIDES HEARD\nRule on it at the bench in the H.O.A. Tribunal' : 'HEARD: ' + (side === 'a' ? d.an : d.bn) + '\nNow the other side: ' + (side === 'a' ? d.bn : d.an), 2.8); });
}
function bench29civic() {
  const C = st29civic(), d = disp29civic(C.cur);
  if (!d) { talk([[CHAIR29civic, pick(['The bench is not a counter. The counter is over there. It is also not a counter.', 'Approach. Not that close. That is the approved distance.'])], [ATL29civic, 'Disputes are posted on the board outside. Bring one in. We are out.']]); return; }
  const st = C.dis[d.id]; const wr = [];
  for (const s of SIDES29civic) if (!st[s] && !partyOK29civic(d[s])) { st[s] = 1; wr.push(s === 'a' ? d.an : d.bn); } // somebody who cannot be found files in writing
  if (!st.a || !st.b) { talk([[CHAIR29civic, 'The board will not hear half a dispute. Half a dispute is an opinion.'], [CLERK29civic, 'Still to be heard: ' + (!st.a ? d.an : '') + (!st.a && !st.b ? ' and ' : '') + (!st.b ? d.bn : '') + '.']]); return; }
  const go = () => {
    const tab = S.coins < CFG29civic.fee;
    openPanel('<h2>RULING: ' + d.title + '</h2><p>' + esc29civic(d.sum) + '</p><p><small>' + (tab ? 'Filing fee $' + CFG29civic.fee + ': you are short, so it goes on your file as a $' + CFG29civic.tab + ' favour owed.' : 'Filing fee: $' + CFG29civic.fee + '.') + '</small></p>' +
      '<button class="btn" ' + BTN29civic + ' id="rA29civic">RULE FOR ' + d.an + '</button><button class="btn" ' + BTN29civic + ' id="rB29civic">RULE FOR ' + d.bn + '</button><button class="btn alt" ' + BTN29civic + ' id="rC29civic">A COMPROMISE NOBODY ASKED FOR</button><button class="btn alt" ' + BTN29civic + ' id="rN29civic">NOT YET</button>');
    $('rN29civic').onclick = closePanel;
    for (const [bid, w] of [['rA29civic', 'a'], ['rB29civic', 'b'], ['rC29civic', 'c']]) $(bid).onclick = () => { try { rule29civic(w); } catch (e) { err29civic(e, 'rule'); closePanel(); } };
  };
  if (wr.length) talk([[CLERK29civic, wr.join(' and ') + ' could not be found and filed in writing. The writing is mostly underlining.']], go); else go();
}
function rule29civic(w) {
  const C = st29civic(), d = disp29civic(C.cur); if (!d) return false; const st = C.dis[d.id];
  closePanel();
  if (S.coins >= CFG29civic.fee) S.coins -= CFG29civic.fee; else addClaim29civic('H.O.A. Tribunal (the clerk)', 'a favour owed: filing fee, ' + d.title.toLowerCase(), CFG29civic.tab);
  st.st = 2; st.win = w; st.t = C.t; st.fu = 0; C.cur = null; C.ruled = (C.ruled || 0) + 1;
  const pay = w === 'c' ? 30 : CFG29civic.thanks;
  if (w === 'c') { rel29civic(d.a, 3, 'a fair-ish ruling'); rel29civic(d.b, 3, 'a fair-ish ruling'); } else { rel29civic(w === 'a' ? d.a : d.b, 10, 'you ruled for them'); rel29civic(w === 'a' ? d.b : d.a, -6, 'you ruled against them'); }
  addCoins(pay); SFX.win(); save();
  talk([[CHAIR29civic, 'So ruled. ' + (w === 'a' ? d.ra : w === 'b' ? d.rb : d.rc)], [ATL29civic, pick(['The board could not have put it worse itself.', 'Binding. Until somebody appeals. Nobody knows how.'])], [CLERK29civic, 'Filed. In pen.']],
    () => toast('RULED: ' + d.title + '\n' + (w === 'c' ? 'Both sides chipped in' : (w === 'a' ? d.an : d.bn) + ' sent a thank-you') + ' +$' + pay, 3));
  return true;
}
function followUp29civic(d) {
  const C = st29civic(), st = C.dis[d.id]; if (!st || st.fu) return;
  const l = st.win === 'a' ? d.fa : st.win === 'b' ? d.fb : d.fc; st.fu = 1; save(); talk([l]);
}
function fuWho29civic(d, st) { return (st.win === 'a' ? d.fa : st.win === 'b' ? d.fb : d.fc)[0]; }

// ---------- 8. prompts ----------
{ const _ia29civic = interactables;
  interactables = function () {
    const L = _ia29civic();
    try {
      if (IN7.room || MS || HR.chase || mode !== 'play') return L;
      const C = S.r29civic;
      if (P.onFoot) {
        L.push({ x: SITE29civic.board[0] - 1.5, z: SITE29civic.board[1], r: 2.6, label: 'NOTICE BOARD: NEIGHBORHOOD DISPUTES', go: showBoard29civic });
        if (C && C.sv && !busy29civic()) SPOTS29civic.forEach(([x, z], i) => { if (!C.sv.d[i]) L.push({ x, z, r: 2.2, label: 'COMMUNITY SERVICE: RE-PLANT THE FLAG', go: () => plantFlag29civic(i) }); });
      }
      if (C && C.dis) {
        const d = C.cur && disp29civic(C.cur), st = d && C.dis[d.id];
        if (d && st) for (const s of SIDES29civic) { const id = d[s]; if (st[s] || !partyOK29civic(id)) continue; const q = sidePt29civic(id); L.push({ x: q.x, z: q.z, r: 2.1, label: 'DISPUTE: HEAR ' + (s === 'a' ? d.an : d.bn) + "'S SIDE", go: () => hearSide29civic(s) }); }
        for (const q of DISP29civic) { const s2 = C.dis[q.id]; if (!s2 || s2.st !== 2 || s2.fu || (C.t || 0) - (s2.t || 0) < 60) continue; const id = fuWho29civic(q, s2); if (!partyOK29civic(id)) continue; const pt = sidePt29civic(id); L.push({ x: pt.x, z: pt.z, r: 2.1, label: 'FOLLOW UP: ' + q.title, go: () => followUp29civic(q) }); }
      }
    } catch (e) { err29civic(e, 'prompts'); }
    return L; }; }

// ---------- 9. per-frame (inside updateHR, so only while playing) ----------
function hud29civic(txt) {
  let e = RT29civic.hud; if (!e) { if (!txt) return; e = RT29civic.hud = document.createElement('div'); e.id = 'hud29civic'; e.style.cssText = 'position:fixed;left:50%;top:132px;transform:translateX(-50%);z-index:31;background:#141a0ee6;color:#c8f08a;font:900 14px system-ui;padding:5px 12px;border-radius:10px;border:2px solid #8ae860;pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;display:none'; document.body.appendChild(e); }
  const on = !!txt; if (e._on !== on) { e._on = on; e.style.display = on ? 'block' : 'none'; } if (on && e._t !== txt) { e._t = txt; e.textContent = txt; }
}
function mark29civic(i, on, x, z, txt) {
  let m = RT29civic.marks[i];
  if (!on) { if (m) m.visible = false; return; }
  if (!m || m.userData.txt !== txt) { if (m) { world.remove(m); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } m = RT29civic.marks[i] = labelSprite(txt, '#ff9ad8', 5); m.userData.txt = txt; world.add(m); }
  m.visible = true; m.position.set(x, 3.3 + Math.sin(T * 3 + i) * 0.15, z);
}
function tick29civic(dt) {
  const C = st29civic(); C.t += dt;
  // batched claim toast: wait for a quiet few seconds, never over a mission or a chase
  const Q = RT29civic.q; if (Q) { Q.t += dt; Q.age += dt; if ((Q.t > 3.5 || Q.age > 9) && !MS && !HR.chase && mode === 'play') flushToast29civic(); }
  parkedTick29civic();
  // a summons that is ignored grows late notices (a few, then the board loses interest)
  if (C.summons && !MS && C.late < CFG29civic.lateMax && C.t - C.lateT > CFG29civic.lateEvery) { C.lateT = C.t; C.late++; addClaim29civic('H.O.A. Tribunal (a fine)', 'late notice (the notice was also late)', 15); }
  // a hearing panel closed with Escape counts as resting your case
  const H = RT29civic.hear; if (H && H.wait && mode === 'play') { H.wait = false; H.i = H.n; H.conceded = true; ruling29civic(); }
  const out = !IN7.room, quiet = !MS && !HR.chase;
  // the flag
  const F = RT29civic.flag; if (F && out && dist2(P.x, P.z, SITE29civic.pole[0], SITE29civic.pole[1]) < 120 * 120) { F.rotation.y = Math.sin(T * 1.7) * 0.22 + Math.sin(T * 0.6) * 0.12; F.updateMatrix(); F.matrixWorldNeedsUpdate = true; }
  // lawn flags: knocked over while service is owed, upright otherwise
  const sv = C.sv; let left = 0;
  for (let i = 0; i < RT29civic.flags.length; i++) { const G = RT29civic.flags[i], tip = !!(sv && !sv.d[i]); if (tip) left++; if (G.userData.tip !== tip) { G.userData.tip = tip; G.rotation.z = tip ? 1.42 : 0; G.rotation.y = tip ? i * 1.3 : 0; G.position.y = tip ? 0.05 : 0; G.updateMatrix(); G.matrixWorldNeedsUpdate = true; }
    const r = RT29civic.rings[i]; if (r) { const v = tip && quiet && out; if (r.visible !== v) r.visible = v; if (v) r.material.opacity = 0.35 + Math.abs(Math.sin(T * 3)) * 0.4; } }
  hud29civic(sv && quiet && out && mode === 'play' ? 'COMMUNITY SERVICE: re-plant the lawn flags at the Tribunal  ' + (5 - left) + '/5' : null);
  // dispute markers beside the two parties (or beside whoever wants a word afterwards)
  let mi = 0; const d = C.cur && disp29civic(C.cur), st = d && C.dis[d.id];
  if (d && st && quiet && out) for (const s of SIDES29civic) { if (st[s] || !partyOK29civic(d[s])) continue; const pt = sidePt29civic(d[s]); mark29civic(mi++, true, pt.x, pt.z, 'HEAR MY SIDE'); }
  if (mi < 2 && quiet && out) for (const q of DISP29civic) { const s2 = C.dis[q.id]; if (mi >= 2 || !s2 || s2.st !== 2 || s2.fu || C.t - (s2.t || 0) < 60) continue; const id = fuWho29civic(q, s2); if (!partyOK29civic(id)) continue; const pt = sidePt29civic(id); mark29civic(mi++, true, pt.x, pt.z, 'A WORD'); }
  for (; mi < 2; mi++) mark29civic(mi, false);
}
{ const _uhr29civic = updateHR; updateHR = function (dt) { const r = _uhr29civic.apply(this, arguments); try { tick29civic(dt); } catch (e) { err29civic(e, 'tick'); } return r; }; }

// ---------- 10. minimap dots, pause menu row, progress row ----------
{ const _dm29civic = drawMinimap;
  drawMinimap = function () {
    _dm29civic.apply(this, arguments);
    try { const C = S.r29civic; if (!C || IN7.room) return; const d = C.cur && disp29civic(C.cur), st = d && C.dis[d.id];
      if (!C.summons && !C.sv && !st) return;
      const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, W = mini.width, sc = 1.3;
      mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
      if (C.summons || C.sv) { mg.fillStyle = C.sv ? '#8ae860' : (performance.now() / 300 | 0) % 2 ? '#ffe14a' : '#c02020'; mg.beginPath(); mg.arc(SITE29civic.door[0] - px, SITE29civic.door[1] - pz, 5, 0, 6.283); mg.fill(); }
      if (st) { mg.fillStyle = '#ff9ad8'; for (const s of SIDES29civic) { if (st[s] || !partyOK29civic(d[s])) continue; const n = NPCS[d[s]]; mg.beginPath(); mg.arc(n.x - px, n.z - pz, 5, 0, 6.283); mg.fill(); } if (st.a && st.b) { mg.beginPath(); mg.arc(SITE29civic.door[0] - px, SITE29civic.door[1] - pz, 5, 0, 6.283); mg.fill(); } }
      mg.restore(); } catch (e) { err29civic(e, 'minimap'); } }; }
{ const _pm29civic = pauseMenu;
  pauseMenu = function () {
    const r = _pm29civic.apply(this, arguments);
    try { const q = $('mQuit'); if (q && q.parentElement && !$('mClaims29civic')) { const C = st29civic(), tot = unpaid29civic(), b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mClaims29civic';
      b.textContent = 'H.O.A. CLAIMS: ' + (tot > 0 ? C.claims.length + ' UNPAID ($' + tot + ')' + (C.summons ? ' • SUMMONS' : '') : 'NONE'); q.parentElement.insertBefore(b, q); b.onclick = () => showClaims29civic(false); } } catch (e) { err29civic(e, 'pause'); }
    return r; }; }
{ const _pr29civic = progressHTML;
  progressHTML = function () { let h = _pr29civic.apply(this, arguments); try { const C = st29civic(); h += '<div class="row">H.O.A. Tribunal: unpaid <b>$' + unpaid29civic() + '</b> • hearings won <b>' + C.wins + ' / ' + C.hearings + '</b> • disputes ruled <b>' + (C.ruled || 0) + ' / ' + DISP29civic.length + '</b></div>'; } catch (e) { err29civic(e, 'progress'); } return h; }; }

window.__oj29civic = { M29civic, CFG29civic, SITE29civic, SPOTS29civic, DISP29civic, EXCH29civic, RT29civic, st: () => st29civic(), unpaid: () => unpaid29civic(), ownerOf29civic, addClaim29civic, fine29civic, flushToast29civic, closeClaims29civic,
  showClaims29civic, clerk29civic, pay29civic, startService29civic, plantFlag29civic, startHearing29civic, hearPick29civic, ruling29civic, evidence29civic, showBoard29civic, takeDispute29civic, sidePt29civic, hearSide29civic, bench29civic, rule29civic, followUp29civic, busy29civic, tick29civic };
