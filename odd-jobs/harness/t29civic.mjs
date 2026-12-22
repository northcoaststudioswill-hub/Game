// t29civic.mjs (round 25, civic): the H.O.A. Tribunal, damage claims, service, hearings, disputes, persistence.
// OJ_HTML=/home/user/oddjobs/build/civic.html node t29civic.mjs [--touch]
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const HTML = '/home/user/oddjobs/build/civic.html';
let fails = 0, checks = 0;
const ok = (c, msg, extra) => { checks++; if (!c) { fails++; console.log('FAIL', msg, extra === undefined ? '' : JSON.stringify(extra)); } };
function boot(storage, cont) {
  const env = makeEnv(Object.assign(touch ? { touch: true } : {}, storage ? { storage } : {}));
  const oj = loadGame(env, HTML); env.frames(5);
  if (cont) env.el('tContinue').onclick(); else env.el('tNew').onclick();
  oj.skipTalk(); env.frames(60 * 8); oj.skipTalk(); env.frames(5); // (the one-time WALK IN tip toast is out of the way)
  const w = env.g.window; return { env, oj, w, cv: w.__oj29civic, o7: w.__oj7 };
}
function mk(G) {
  const { env, oj, w, cv, o7 } = G;
  const ev = (el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true, cancelable: true }));
  G.act = () => { if (touch) { ev(env.el('bAct'), 'mousedown'); env.frames(2); ev(env.el('bAct'), 'mouseup'); env.frames(1); } else env.tap('KeyE'); };
  G.kick = () => { if (touch) { ev(env.el('bGas'), 'touchstart'); env.frames(2); ev(env.el('bGas'), 'touchend'); } else env.tap('KeyF'); env.frames(45); };
  G.prompt = () => { env.frames(2); return o7.act || ''; };
  G.panel = () => !env.el('panel').classList.contains('hide');
  G.ptxt = () => env.el('pcard').textContent;
  G.toastTxt = () => env.el('toast').textContent;
  G.talkAll = () => { let n = 0; while (oj.mode === 'talk' && n++ < 40) { G.act(); env.frames(2); } return n; };
  G.click = id => { const b = env.el(id); if (!b) throw new Error('no button ' + id + ' in panel: ' + G.ptxt().slice(0, 200)); b.click(); env.frames(3); };
  const KEYS = ['KeyW', 'KeyS', 'KeyA', 'KeyD'];
  G.walkTo = (x, z, tol = 0.5, max = 600) => { // camera-relative walking with the real movement keys
    let n = 0; const P = oj.P;
    for (; n < max; n++) {
      const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d < tol || oj.mode !== 'play') break;
      const cam = oj.camera.position; let fx = P.x - cam.x, fz = P.z - cam.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; const rx = -fz, rz = fx;
      const f = (dx * fx + dz * fz) / d, r = (dx * rx + dz * rz) / d;
      const want = { KeyW: f > 0.35, KeyS: f < -0.35, KeyD: r > 0.35, KeyA: r < -0.35 };
      for (const k of KEYS) env.key(k, !!want[k]);
      env.frames(1);
    }
    for (const k of KEYS) env.key(k, false); env.frames(2);
    return Math.hypot(x - oj.P.x, z - oj.P.z);
  };
  G.room = () => o7.IN7.room;
  G.walkRoom = (lx, lz, tol = 0.6) => { const R = o7.IN7.room; return G.walkTo(R.cx + lx, R.cz + lz, tol, 500); };
  G.enterTribunal = () => { const m = o7.IN7.mats.find(q => q.key === 'tribunal'); oj.tp(m.x - 2.5, m.z); env.frames(3); G.walkTo(m.x, m.z, 0.8); const p = G.prompt(); ok(/GO INSIDE: THE H\.O\.A\. TRIBUNAL/.test(p), 'door prompt', [p, oj.mode, oj.P.onFoot, oj.P.x, oj.P.z, !!oj.MS, oj.HR.chase, G.panel()]); G.act(); env.frames(5); ok(o7.IN7.key === 'tribunal', 'inside the tribunal', o7.IN7.key); };
  G.leaveRoom = () => { const R = o7.IN7.room; if (!R) return; G.walkTo(R.cx, R.cz + R.D / 2 + 2, 0.5, 500); env.frames(5); ok(!o7.IN7.room, 'walked out of the room'); };
  G.spot = (re) => { const R = o7.IN7.room, s = R.spots.find(q => re.test(q.label)); if (!s) throw new Error('no spot ' + re); return s; };
  // the room has furniture in the way (dock, gallery, dais): walk the aisles like a person would
  G.gotoSpot = (re) => {
    const s = G.spot(re), R = o7.IN7.room, lx = oj.P.x - R.cx, lz = oj.P.z - R.cz, path = [];
    if (lz < 0.3 && Math.abs(lx) < 1) path.push([0, 1.2]);
    else if (lz < 0.3 && lx < 0) path.push([lx, -2.7], [-2.4, -2.7], [-2.4, 1.2]);
    else if (lz < 0.3) path.push([2.6, -2.6], [2.6, 1.2]);
    else if (lx < -3 && lz > 0.5) path.push([-2.4, lz]);
    if (/BYLAWS/.test(s.label)) path.push([-2.4, 1.2], [-2.4, -2.7], [-6.9, -2.7]);
    else if (/BENCH/.test(s.label)) path.push([-2.4, 1.2], [-2.4, -2.7]);
    else if (/GALLERY/.test(s.label)) path.push([-2.4, 1.2]);
    else if (/CLERK/.test(s.label)) path.push([2.6, 1.2]);
    else if (/DOCK/.test(s.label)) path.push([0, 1.2]);
    for (const [x, z] of path) G.walkRoom(x, z, 0.5);
    G.walkRoom(s.lx, s.lz, 0.7); const p = G.prompt(); ok(re.test(p), 'prompt at spot ' + re, [p, (oj.P.x - R.cx).toFixed(1), (oj.P.z - R.cz).toFixed(1)]);
  };
  G.errs = () => { const bad = []; for (const k of Object.keys(w)) if (k.startsWith('__oj') && w[k] && typeof w[k] === 'object') for (const mkk of Object.keys(w[k])) { let M; try { M = w[k][mkk]; } catch (e) { continue; } if (M && typeof M === 'object' && typeof M.err === 'number' && M.err) bad.push(k + '.' + mkk + ': ' + M.err + ' ' + (M.firstErr || '')); } return bad; };
  return G;
}
const pad = (env, press) => { const b = []; for (let i = 0; i < 17; i++) b.push({ pressed: press.includes(i), value: press.includes(i) ? 1 : 0 }); env.pads = [{ connected: true, id: 'Xbox Wireless Controller', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: b }]; };
const padTap = (env, i) => { pad(env, [i]); env.frames(3); pad(env, []); env.frames(3); };

// =============== run 1: a new game ===============
const G = mk(boot()); const { env, oj, w, cv, o7 } = G;
const rel = []; w.relBump29social = (id, d, why) => { rel.push([id, d, why]); };
const C = () => cv.st();

// --- A. the place exists ---
{
  const L = oj.LANDMARKS.tribunal;
  ok(L && L.name === 'The H.O.A. Tribunal' && L.side === 'MB' && L.x === -133 && L.z === 149 && L.door && L.color, 'landmark registered', L && [L.name, L.side, L.x, L.z]);
  ok(L.door.x < L.x - 8 && Math.abs(L.door.z - 149) < 0.1, 'door faces the x=-160 road');
  ok(L.label && L.label.parent, 'big-map / world label exists');
  ok(oj.COLL.some(c => c.x0 < -140 && c.x1 > -128 && c.z0 < 142 && c.z1 > 156), 'building collision (also painted on the map image)');
  ok(o7.IN7.mats.some(m => m.key === 'tribunal'), 'walk-in mat (also the minimap door square)');
  ok(Object.keys(o7.ROOMS7).includes('tribunal'), 'room registered');
  ok(cv.M29civic.pool === 1, 'H.O.A. Headquarters removed from the shopfront pool');
  ok(cv.M29civic.err === 0, 'no setup errors', cv.M29civic.firstErr);
  ok(cv.M29civic.tris > 800 && cv.M29civic.tris < 12000, 'outside triangles in budget', cv.M29civic.tris);
  ok(cv.M29civic.draws <= 24, 'outside draw calls in budget', cv.M29civic.draws);
  for (const [x, z] of [[-148, 136], [-118, 136], [-148, 162], [-133, 149]]) ok(Math.abs(w.__oj21.gH21(x, z)) < 0.01, 'site is flat at ' + x + ',' + z);
  // everything stays inside the reserved rectangle (the walk to the sidewalk excepted) and inside the Dome
  for (const [x, z] of cv.SPOTS29civic) ok(x >= -148 && x <= -118 && z >= 136 && z <= 162 && Math.hypot(x + 160, z) < 163, 'service spot inside the site', [x, z]);
  oj.showMap(); ok(G.panel() && /MAP/.test(G.ptxt()), 'big map opens'); oj.closePanel(); env.frames(2);
  ok(C().claims.length === 0 && cv.unpaid() === 0, 'fresh file is empty');
}

// --- B. damage claims: kick things that belong to somebody ---
let firstOwner = '';
{
  const props = oj.PROPS.filter(p => !p.broken && p.def && p.def.v);
  const pickProp = (types, skip) => props.find(p => types.includes(p.type) && !p.broken && p !== skip && !oj.COLL.some(c => p.x - 1.4 > c.x0 && p.x - 1.4 < c.x1 && p.z > c.z0 && p.z < c.z1));
  const kickProp = p => { oj.tp(p.x - 1.4, p.z); oj.P.x = p.x - 1.4; oj.P.z = p.z; oj.P.yaw = Math.PI / 2; env.frames(2); oj.P.yaw = Math.PI / 2; G.kick(); return p.broken; };
  const t0 = cv.M29civic.toasts;
  const a = pickProp(['mailbox', 'gnome', 'fence', 'trash']); ok(!!a, 'found a private prop');
  const ownA = cv.ownerOf29civic(a.x0, a.z0, a.type); firstOwner = ownA.who;
  ok(kickProp(a), 'kicked the ' + a.type + ' over');
  ok(C().claims.length === 1 && C().claims[0].what === a.def.name && C().claims[0].amt === a.def.v && C().claims[0].who === ownA.who, 'itemised claim: who / what / how much', C().claims[0]);
  const b = pickProp(['glennsign']); ok(!!b, 'found a Glenn sign');
  ok(kickProp(b), 'kicked the sign over');
  ok(C().claims.some(c => /Re-Elect Glenn/.test(c.who) && c.amt === 40), 'the campaign claims its sign', C().claims);
  ok(rel.some(r => r[0] === 'glenn' && r[1] < 0), 'relBump29social called for the owner', rel);
  ok(cv.M29civic.toasts === t0, 'no toast spam while things are still breaking');
  env.frames(60 * 5);
  ok(cv.M29civic.toasts === t0 + 1, 'one batched toast for both claims', cv.M29civic.toasts - t0);
  ok(/DAMAGE CLAIM FILED/.test(G.toastTxt()) && /2 items/.test(G.toastTxt()) && /UNPAID AT THE TRIBUNAL: \$/.test(G.toastTxt()), 'toast text', G.toastTxt());
  ok(cv.unpaid() === a.def.v + 40, 'unpaid total', cv.unpaid());
  // public street furniture belongs to the town
  ok(/Public Works|Road Committee|County/.test(cv.ownerOf29civic(-153, 130, 'lamp').who), 'a street lamp is public property');
  ok(cv.ownerOf29civic(-110, 30, 'trash').who === 'Gas-N-Go', 'ownership from the nearest landmark', cv.ownerOf29civic(-110, 30, 'trash'));
  const lot = w.__oj20.T20.lots.find(l => !l.shop && !l.park && !l.yard); const oh = cv.ownerOf29civic((lot.x0 + lot.x1) / 2, (lot.z0 + lot.z1) / 2, 'gnome');
  ok(/^the \w+s \(No\. \d+\)$/.test(oh.who) || oj.LANDMARKS && !!oh.who, 'ownership from the nearest house', oh);
  // a fine from another file
  const id = cv.fine29civic(25, 'testing the paper trail'); ok(id > 0 && C().claims.some(c => c.id === id && c.amt === 25 && /fine/.test(c.who)), 'fine29civic logs a claim');
  ok(cv.fine29civic(0, 'x') === null && cv.fine29civic('abc') === null, 'fine29civic ignores nonsense');
  env.frames(60 * 5);
}

// --- B2. cars: a parked car and a driver on the road ---
{
  const pk = cv.RT29civic.parks; ok(Array.isArray(pk) && pk.length > 3, 'parked cars known', pk && pk.length);
  oj.tp(oj.car.x + 2.5, oj.car.z); oj.P.x = oj.car.x + 2.5; oj.P.z = oj.car.z; env.frames(3); oj.enter(); env.frames(200); G.talkAll();
  ok(!oj.P.onFoot, 'in the car');
  if (!oj.P.onFoot) {
    const n0 = C().claims.length; let hit = false;
    for (const p of pk.slice(0, 12)) {
      for (const [ux, uz, yaw] of [[-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2], [0, -1, 0], [0, 1, Math.PI]]) {
        const sx = p.x + ux * 9, sz = p.z + uz * 9; if (oj.COLL.some(c => sx > c.x0 - 2 && sx < c.x1 + 2 && sz > c.z0 - 2 && sz < c.z1 + 2)) continue;
        oj.car.x = sx; oj.car.z = sz; oj.car.yaw = yaw; oj.car.vx = oj.car.vz = 0; env.frames(2);
        env.key('KeyW', true); env.frames(110); env.key('KeyW', false); env.frames(5);
        if (C().claims.some(c => /parked car/.test(c.what))) { hit = true; break; }
      }
      if (hit) break;
    }
    ok(hit, 'ramming a parked car logs a claim against the nearest household', C().claims.slice(n0));
    // a driver: the collision listener
    const tc = oj.TRAFFIC.find(c => !c.dead5); let got = false;
    if (tc) { for (let k = 0; k < 6 && !got; k++) { const fx = Math.sin(tc.yaw), fz = Math.cos(tc.yaw); oj.car.x = tc.x - fx * 9; oj.car.z = tc.z - fz * 9; oj.car.yaw = tc.yaw; oj.car.vx = fx * 30; oj.car.vz = fz * 30; env.key('KeyW', true); env.frames(40); env.key('KeyW', false); got = C().claims.some(c => c.what === 'dented car'); } }
    ok(got, 'hitting a driver logs a dented car', C().claims.map(c => c.what));
    if (oj.HR.chase) w.__oj11.bust();
    env.frames(120); G.talkAll(); oj.setHR(0); env.frames(5);
    oj.car.vx = oj.car.vz = 0; env.frames(30); G.act(); env.frames(120); G.talkAll();
    ok(oj.P.onFoot, 'out of the car again');
  }
  env.frames(60 * 6); oj.skipTalk();
}

// --- C. the pause menu shows the count, quietly ---
{
  env.tap('Escape'); env.frames(2);
  ok(G.panel() && env.el('mClaims29civic'), 'pause menu has the claims row');
  ok(/H\.O\.A\. CLAIMS: \d+ UNPAID \(\$\d+\)/.test(env.el('mClaims29civic').textContent), 'row text', env.el('mClaims29civic') && env.el('mClaims29civic').textContent);
  G.click('mClaims29civic'); ok(/H\.O\.A\. CLAIMS/.test(G.ptxt()) && !env.el('cPay29civic') && /UNPAID/.test(G.ptxt()), 'read-only claims panel from pause');
  ok([...env.el('pcard').querySelectorAll('button')].every(b => parseInt(b.style.minHeight) >= 44), 'buttons at least 44 px');
  G.click('cClose29civic'); ok(/PAUSED/.test(G.ptxt()), 'BACK returns to the pause menu');
  env.tap('Escape'); env.frames(2); ok(!G.panel() && oj.mode === 'play', 'Escape closes');
}

// --- D. nothing starts during a mission or a chase ---
{
  oj.tp(-150, 149); env.frames(3);
  oj.startMission(0); env.frames(5); oj.skipTalk(); env.frames(5);
  ok(!!oj.MS, 'a mission is running');
  ok(!oj.acts().some(a => /NOTICE BOARD|COMMUNITY SERVICE|DISPUTE|FOLLOW UP/.test(a.label)), 'no civic prompts during a mission');
  ok(cv.startService29civic() === false && cv.startHearing29civic() === false && cv.takeDispute29civic('hedge') === false, 'service / hearing / dispute refuse to start');
  cv.showBoard29civic(); env.frames(2); ok(!G.panel(), 'the notice board stays shut during a mission');
  const t1 = cv.M29civic.toasts; cv.fine29civic(5, 'mission-time fine'); env.frames(60 * 6); ok(cv.M29civic.toasts === t1, 'claim toast waits for the mission to end');
  env.tap('Escape'); env.frames(2); G.click('mAbort'); env.frames(5); G.click('pQuit'); env.frames(30); oj.skipTalk(); env.frames(10);
  ok(!oj.MS, 'mission abandoned');
  if (!oj.P.onFoot) { oj.car.vx = oj.car.vz = 0; oj.tp(-150, 120); env.frames(20); G.act(); env.frames(150); G.talkAll(); } ok(oj.P.onFoot, 'on foot after the mission'); oj.tp(-150, 149); env.frames(3);
  env.frames(60 * 5); ok(cv.M29civic.toasts === t1 + 1, 'the held toast lands afterwards');
  oj.setHR(100); env.frames(5); ok(oj.HR.chase, 'Todd is chasing');
  ok(!oj.acts().some(a => /NOTICE BOARD|COMMUNITY SERVICE|DISPUTE/.test(a.label)), 'no civic prompts during a chase');
  ok(cv.startService29civic() === false && cv.takeDispute29civic('hedge') === false, 'nothing starts during a chase');
  w.__oj11.bust(); env.frames(140); G.talkAll(); env.frames(10); oj.skipTalk(); ok(!oj.HR.chase && oj.mode === 'play', 'chase over (Todd wrote his own citation, untouched)');
}

// --- E. summons ---
{
  const need = cv.CFG29civic.summons - cv.unpaid() + 20; cv.fine29civic(need, 'a great deal of conduct');
  ok(C().summons === 0, 'no summons before the batch lands'); env.frames(60 * 5);
  ok(C().summons === 1 && /SUMMONS ISSUED/.test(G.toastTxt()), 'summons issued above the threshold', G.toastTxt());
  oj.setHR(0); const v0 = oj.HR.v; oj.chaosRaw(10); ok(Math.abs(oj.HR.v - v0 - 10 * cv.CFG29civic.heat) < 0.01, 'Todd has your file: Hit & Run fills faster', oj.HR.v - v0); oj.setHR(0);
  env.tap('Escape'); env.frames(2); ok(/SUMMONS/.test(env.el('mClaims29civic').textContent), 'pause row mentions the summons'); env.tap('Escape'); env.frames(2);
  const n0 = C().claims.reduce((a, c) => a + c.n, 0); C().lateT = C().t - cv.CFG29civic.lateEvery - 1; env.frames(3);
  ok(C().late === 1 && C().claims.some(c => /late notice/.test(c.what)), 'an ignored summons grows a late notice'); env.frames(60 * 5);
}

// --- F. inside: the room, the clerk, paying ---
let total0;
{
  const rooms0 = (oj.S.rooms7 || []).length; const coins0 = oj.S.coins;
  G.enterTribunal();
  ok(/NEW PLACE: THE H\.O\.A\. TRIBUNAL/.test(G.toastTxt()) && new RegExp('\\(' + (rooms0 + 1) + '/' + Object.keys(o7.ROOMS7).length + ' found\\)').test(G.toastTxt()), 'NEW PLACE count works', G.toastTxt());
  ok(oj.S.rooms7.includes('tribunal') && oj.S.coins === coins0 + 5, 'room discovery saved');
  const R = G.room(); ok(R.puppets.length === 4 && ['chair29civic', 'treas29civic', 'atl29civic', 'clerk29civic'].every(id => R.puppets.some(p => p.id === id)), 'three board members and a clerk');
  ok(R.spots.length === 5, 'five spots', R.spots.map(s => s.label));
  let tris = 0, draws = 0; R.g.traverse(o => { if (o.isMesh && o.visible && !o.userData.isOutline) { let rig = false; for (let p = o; p; p = p.parent) if (R.puppets.some(q => q.r.root === p)) rig = true; if (rig) return; draws++; const gg = o.geometry; tris += (gg.index ? gg.index.count : gg.attributes.position.count) / 3; } });
  console.log('room furniture: triangles', tris, 'meshes', draws, '| outside: triangles', cv.M29civic.tris, 'draw calls', cv.M29civic.draws);
  ok(tris < 10000, 'room furniture under 10k triangles', tris);
  env.frames(60 * 16); // the clerk mutters without breaking anything
  G.gotoSpot(/READ: THE BYLAWS/); G.act(); ok(oj.mode === 'talk', 'bylaws talk'); G.talkAll();
  G.gotoSpot(/LOOK: THE PUBLIC GALLERY/); G.act(); G.talkAll();
  G.gotoSpot(/THE BENCH/); G.act(); ok(oj.mode === 'talk', 'bench with no dispute just talks'); G.talkAll(); ok(!G.panel(), 'no panel');
  total0 = cv.unpaid(); oj.S.coins = 50;
  G.gotoSpot(/CLERK: CLAIMS/); G.act(); ok(oj.mode === 'talk', 'clerk talks first'); G.talkAll(); env.frames(2);
  ok(G.panel() && /H\.O\.A\. CLAIMS/.test(G.ptxt()) && env.el('cPay29civic') && env.el('cSvc29civic') && env.el('cHear29civic'), 'claims panel with pay / service / contest', G.ptxt().slice(0, 120));
  ok(G.ptxt().includes(firstOwner) || C().claims.length > 7, 'panel lists who claimed');
  ok(/PAY WHAT I HAVE \(\$50\)/.test(env.el('cPay29civic').textContent), 'partial pay offered', env.el('cPay29civic').textContent);
  ok([...env.el('pcard').querySelectorAll('button')].every(b => parseInt(b.style.minHeight) >= 44), 'buttons at least 44 px');
  env.tap('Escape'); env.frames(2); ok(!G.panel() && oj.mode === 'play', 'Escape closes the claims panel');
  G.act(); G.talkAll(); env.frames(2); G.click('cPay29civic'); G.talkAll(); env.frames(120);
  ok(oj.S.coins === 0 && cv.unpaid() === total0 - 50 && C().paid === 50 && C().paidN === 1, 'paid what I had', [oj.S.coins, cv.unpaid(), total0]);
  ok(C().summons === 0, 'paying under the threshold answers the summons', cv.unpaid());
  ok(rel.some(r => r[1] > 0 && /paid/.test(r[2])) || !C().claims.every(c => !c.cast), 'paying an owner back is noticed');
  // closing with the close button, then with the pad's B
  G.act(); G.talkAll(); env.frames(2); G.click('cClose29civic'); ok(!G.panel(), 'CLOSE closes');
  G.act(); G.talkAll(); env.frames(2); ok(G.panel(), 'open again for the pad'); pad(env, []); env.frames(3); padTap(env, 1); ok(!G.panel() && oj.mode === 'play', 'pad B closes the panel'); env.pads = []; env.key('KeyQ', true); env.key('KeyQ', false); env.frames(3);
}

// --- G. community service ---
{
  G.act(); G.talkAll(); env.frames(2); G.click('cSvc29civic'); ok(oj.mode === 'talk', 'clerk explains the service'); G.talkAll(); env.frames(3);
  ok(C().sv && C().sv.d.length === 5, 'service started');
  G.leaveRoom(); env.frames(10);
  ok(cv.RT29civic.flags.every(f => f.userData.tip === true) && cv.RT29civic.rings.every(r => r.visible), 'five flags down, five rings up');
  ok(env.el('hud29civic') && env.el('hud29civic').style.display === 'block' && /0\/5/.test(env.el('hud29civic').textContent), 'service HUD line');
  const before = cv.unpaid();
  cv.SPOTS29civic.forEach(([x, z], i) => { oj.tp(x - 2.6, z + (i < 3 ? 1.5 : -1.5)); oj.P.x = x - 2.6; env.frames(2); G.walkTo(x, z, 0.9); const p = G.prompt(); ok(/COMMUNITY SERVICE: RE-PLANT THE FLAG/.test(p), 'flag prompt ' + i, p); G.act(); env.frames(4); });
  ok(!C().sv && C().served === 1, 'service complete'); ok(cv.unpaid() === before - Math.min(before, cv.CFG29civic.service), 'service cleared part of the debt', [before, cv.unpaid()]);
  env.frames(5); ok(cv.RT29civic.flags.every(f => f.userData.tip === false) && cv.RT29civic.rings.every(r => !r.visible), 'flags upright, rings gone');
  ok(/COMMUNITY SERVICE DONE/.test(G.toastTxt()), 'service toast', G.toastTxt()); env.frames(60 * 4);
}

// --- H. hearings ---
{
  for (let k = cv.unpaid(); k < 140; k += 60) cv.fine29civic(60, 'hearing fodder ' + k); cv.addClaim29civic('the Testers (No. 0)', 'prize hedge', Math.max(120, ...C().claims.map(c => c.amt + 40))); env.frames(60 * 5);
  G.enterTribunal();
  // 1: with evidence (a receipt and a service record), picked with the keyboard / touch buttons
  G.gotoSpot(/THE DOCK/); G.act(); ok(oj.mode === 'talk' && cv.RT29civic.hear, 'the board reads the claim');
  const H1 = cv.RT29civic.hear, c1 = H1.c, amt1 = c1.amt; ok(H1.n === 3 && c1.what === 'prize hedge', 'biggest claim, three exchanges', [H1.n, c1.what]);
  const E = cv.evidence29civic().map(e => e.ev); ok(E.includes('receipt') && E.includes('service'), 'evidence on file', E);
  G.talkAll(); env.frames(2);
  ok(G.panel() && /HEARING • 1 OF 3/.test(G.ptxt()), 'argument panel', G.ptxt().slice(0, 80));
  ok(env.el('pcard').querySelectorAll('button').length === 4, 'three arguments and a way out');
  ok(H1.ex.every(X => X.a.length === 3 && X.a.some(a => a.k < 0) && X.a.some(a => a.k >= 2)), 'each exchange has a backfire and a strong option');
  ok(H1.ex[0].a.some(a => a.ev === 'receipt') && /\[RECEIPT\]/.test(G.ptxt()), 'having paid before unlocks the receipt argument');
  ok(H1.ex[1].a.some(a => a.ev === 'service'), 'having served unlocks the service argument');
  for (let i = 0; i < 3; i++) { const X = H1.ex[i]; let bj = 0; X.a.forEach((a, j) => { if (a.k > X.a[bj].k) bj = j; }); G.click('hA' + bj + '29civic'); ok(oj.mode === 'talk', 'the board answers'); G.talkAll(); env.frames(2); }
  G.talkAll(); env.frames(5);
  ok(!cv.RT29civic.hear && c1.amt === Math.ceil(amt1 * 0.25) && /reduced/.test(c1.heard) && C().wins === 1 && C().hearings === 1, 'ruling: reduced', [amt1, c1.amt, c1.heard]);
  ok(/RULING: CLAIM REDUCED/.test(G.toastTxt()), 'ruling toast', G.toastTxt());
  // 2: backfires, chosen with the Xbox pad (D-pad down, A)
  env.frames(30); G.gotoSpot(/THE DOCK/); G.act(); const H2 = cv.RT29civic.hear; ok(!!H2 && H2.c !== c1, 'next claim (each is heard once)'); const amt2 = H2.c.amt, c2 = H2.c; G.talkAll(); env.frames(2);
  pad(env, []); env.frames(4);
  for (let i = 0; i < H2.n; i++) { const X = H2.ex[i], bj = X.a.findIndex(a => a.k < 0); ok(G.panel(), 'pad: panel ' + i); const list = [...env.el('pcard').querySelectorAll('button')]; let guard = 0; while (!list[bj].classList.contains('pad22f') && guard++ < 8) padTap(env, 13); ok(list[bj].classList.contains('pad22f'), 'pad cursor on the argument'); padTap(env, 0); let n = 0; while (oj.mode === 'talk' && n++ < 20) padTap(env, 0); env.frames(2); }
  { let n = 0; while (oj.mode === 'talk' && n++ < 20) padTap(env, 0); } env.frames(5);
  env.pads = []; env.key('KeyQ', true); env.key('KeyQ', false); env.frames(3);
  ok(!cv.RT29civic.hear && c2.amt === amt2 * 2 && /doubled/.test(c2.heard), 'ruling: doubled', [amt2, c2.amt, c2.heard]);
  // 3: walking out (Escape) rests your case: upheld
  env.frames(30); G.gotoSpot(/THE DOCK/); G.act(); const H3 = cv.RT29civic.hear; ok(!!H3, 'third hearing'); const c3 = H3 && H3.c, amt3 = c3 && c3.amt; G.talkAll(); env.frames(2);
  ok(G.panel(), 'panel up'); env.tap('Escape'); env.frames(4); ok(oj.mode === 'talk' && !cv.RT29civic.hear, 'Escape = resting your case'); G.talkAll(); env.frames(4);
  ok(c3.amt === amt3 && /upheld/.test(c3.heard), 'ruling: upheld', c3);
  // 4: NO FURTHER ARGUMENT button, and an empty docket
  { env.frames(20); G.gotoSpot(/THE DOCK/); G.act(); ok(!!cv.RT29civic.hear, 'fourth hearing'); G.talkAll(); env.frames(2); ok(/^NO/.test(env.el('hNo29civic').textContent), 'a NO button for pad B'); G.click('hNo29civic'); G.talkAll(); env.frames(3); ok(!cv.RT29civic.hear, 'NO FURTHER ARGUMENT ends it'); }
  { let guard = 0; while (guard++ < 60 && cv.startHearing29civic()) { G.talkAll(); env.frames(2); G.click('hNo29civic'); G.talkAll(); env.frames(3); } G.talkAll(); }
  env.frames(20); G.gotoSpot(/THE DOCK/); G.act();
  ok(!cv.RT29civic.hear && C().claims.every(c => c.heard) && oj.mode === 'talk', 'everything heard once; the dock says so'); G.talkAll();
  ok(cv.M29civic.err === 0, 'no errors in hearings', cv.M29civic.firstErr);
  G.leaveRoom();
}

// --- I. neighborhood disputes ---
{
  const D = cv.DISP29civic; ok(D.length >= 4 && D.length <= 6, 'four to six disputes', D.length);
  const june = oj.NPCS.june, mort = oj.NPCS.mort;
  for (const d of D) for (const id of [d.a, d.b]) { const n = oj.NPCS[id], q = cv.sidePt29civic(id); ok(n && n.rig.root.visible, 'party exists: ' + id); ok(Math.hypot(q.x - n.x, q.z - n.z) > 1.9 && !oj.COLL.some(c => q.x > c.x0 - 0.5 && q.x < c.x1 + 0.5 && q.z > c.z0 - 0.5 && q.z < c.z1 + 0.5), 'open ground beside ' + id, [q.x, q.z, n.x, n.z]); }
  // the board
  oj.tp(-150.5, 142.4); oj.P.x = -150.5; oj.P.z = 142.4; env.frames(2); G.walkTo(-148.6, 142.4, 0.6);
  ok(/NOTICE BOARD: NEIGHBORHOOD DISPUTES/.test(G.prompt()), 'notice board prompt', G.prompt()); G.act(); env.frames(2);
  ok(G.panel() && D.every(d => G.ptxt().includes(d.title)) && D.every(d => env.el('bT_' + d.id + '29civic')), 'all disputes on the board');
  G.click('bLaw29civic'); ok(oj.mode === 'talk', 'bylaws from the board'); G.talkAll();
  G.act(); env.frames(2); G.click('bT_hedge29civic'); ok(C().cur === 'hedge' && !G.panel() && /DISPUTE TAKEN: THE HEDGE/.test(G.toastTxt()), 'took THE HEDGE');
  G.act(); env.frames(2); ok(!env.el('bT_goose29civic') && env.el('bDrop29civic'), 'one at a time'); G.click('bDrop29civic'); ok(C().cur === null && env.el('bT_hedge29civic'), 'can put it back'); G.click('bT_hedge29civic');
  // both sides: the normal prompt at the neighbor is untouched, the dispute is an extra prompt beside them
  env.frames(5); ok(cv.RT29civic.marks.filter(m => m && m.visible).length === 2, 'two markers out');
  { const q = cv.sidePt29civic('june'); ok(Math.hypot(q.x - june.x, q.z - june.z) > 1.9 && !oj.COLL.some(c => q.x > c.x0 && q.x < c.x1 && q.z > c.z0 && q.z < c.z1), 'the hearing spot is beside June, on open ground', q); oj.tp(q.x, q.z - 2); oj.P.x = q.x; oj.P.z = q.z - 2; env.frames(2); G.walkTo(q.x, q.z, 0.6); } ok(/DISPUTE: HEAR JUNE'S SIDE/.test(G.prompt()), 'extra prompt beside June', G.prompt());
  G.act(); ok(oj.mode === 'talk', 'June talks'); G.talkAll(); env.frames(2); ok(C().dis.hedge.a === 1 && !C().dis.hedge.b, 'June heard');
  ok(!/DISPUTE/.test(G.prompt()), 'her prompt is gone once heard');
  // half a dispute is refused at the bench
  G.enterTribunal(); G.gotoSpot(/THE BENCH/); G.act(); ok(oj.mode === 'talk', 'half a dispute'); G.talkAll(); ok(!G.panel() && C().cur === 'hedge', 'no ruling yet'); G.leaveRoom();
  { const q = cv.sidePt29civic('mort'); oj.tp(q.x, q.z); oj.P.x = q.x; oj.P.z = q.z; } ok(/DISPUTE: HEAR MORT'S SIDE/.test(G.prompt()), 'extra prompt beside Mort', G.prompt()); G.act(); G.talkAll(); env.frames(2);
  ok(C().dis.hedge.b === 1 && /BOTH SIDES HEARD/.test(G.toastTxt()), 'both heard');
  // the ruling, for a fee
  oj.S.coins = 100; rel.length = 0; G.enterTribunal(); G.gotoSpot(/THE BENCH/); G.act(); env.frames(2);
  ok(G.panel() && /RULING: THE HEDGE/.test(G.ptxt()) && env.el('rA29civic') && env.el('rB29civic') && env.el('rC29civic') && env.el('rN29civic'), 'ruling panel');
  G.click('rN29civic'); ok(!G.panel() && C().cur === 'hedge', 'NOT YET backs out'); G.act(); env.frames(2);
  G.click('rA29civic'); ok(oj.mode === 'talk', 'so ruled'); G.talkAll(); env.frames(3);
  ok(C().dis.hedge.st === 2 && C().dis.hedge.win === 'a' && C().cur === null, 'resolved');
  ok(oj.S.coins === 100 - cv.CFG29civic.fee + cv.CFG29civic.thanks, 'fee paid, thank-you received', oj.S.coins);
  ok(rel.some(r => r[0] === 'june' && r[1] > 0) && rel.some(r => r[0] === 'mort' && r[1] < 0), 'winner likes you more, loser less', rel);
  G.leaveRoom();
  ok(cv.takeDispute29civic('hedge') === false, 'each dispute resolves once per save');
  // the follow-up, later
  { const q = cv.sidePt29civic('june'); oj.P.x = q.x; oj.P.z = q.z; } ok(!/FOLLOW UP/.test(G.prompt()), 'no follow-up straight away');
  C().t += 61; ok(/FOLLOW UP: THE HEDGE/.test(G.prompt()), 'follow-up prompt later', G.prompt()); G.act(); ok(oj.mode === 'talk', 'follow-up line'); G.talkAll(); env.frames(2);
  ok(C().dis.hedge.fu === 1 && !/FOLLOW UP/.test(G.prompt()), 'follow-up happens once');
  // a compromise on credit (no coins: the fee goes on the file as a favour)
  oj.S.coins = 0; const un0 = cv.unpaid();
  // Vern is a story giver here: his normal prompt is untouched at his feet, the dispute is an extra prompt beside him
  const story0 = oj.S.story; oj.S.story = 1; const vern = oj.NPCS.vern; oj.tp(vern.x, vern.z + 0.3); oj.P.x = vern.x; oj.P.z = vern.z + 0.3; const normal = G.prompt(); ok(/^TALK: /.test(normal), 'Vern has a normal prompt', normal);
  ok(cv.takeDispute29civic('goose') === true, 'took THE GOOSE');
  oj.P.x = vern.x; oj.P.z = vern.z + 0.3; ok(G.prompt() === normal, 'the neighbor keeps the normal prompt', [normal, G.prompt()]);
  { const q = cv.sidePt29civic('vern'); ok(!oj.COLL.some(c => q.x > c.x0 - 0.5 && q.x < c.x1 + 0.5 && q.z > c.z0 - 0.5 && q.z < c.z1 + 0.5), 'the spot beside Vern is not inside the Gas-N-Go', q); oj.P.x = q.x; oj.P.z = q.z; } ok(/DISPUTE: HEAR VERN'S SIDE/.test(G.prompt()), 'the dispute is an extra prompt beside him', G.prompt());
  G.act(); ok(oj.mode === 'talk', 'Vern gives his side'); G.talkAll(); env.frames(2); ok(C().dis.goose.a === 1, 'Vern heard'); oj.S.story = story0;
  cv.hearSide29civic('b'); G.talkAll(); env.frames(3);
  G.enterTribunal(); G.gotoSpot(/THE BENCH/); G.act(); env.frames(2); ok(/favour owed/.test(G.ptxt()), 'short of the fee: a favour'); G.click('rC29civic'); G.talkAll(); env.frames(3);
  ok(C().dis.goose.win === 'c' && cv.unpaid() === un0 + cv.CFG29civic.tab && C().claims.some(c => /favour owed/.test(c.what)) && oj.S.coins === 30, 'compromise, fee on the tab', [cv.unpaid(), un0, oj.S.coins]);
  // the rest, so every line of every dispute runs once; a party who cannot be found files in writing
  for (const d of D) { if (C().dis[d.id] && C().dis[d.id].st === 2) continue; ok(cv.takeDispute29civic(d.id) === true, 'took ' + d.id);
    if (d.id === 'inch') { oj.NPCS.kael.rig.root.visible = false; cv.hearSide29civic('b'); G.talkAll(); } else { cv.hearSide29civic('a'); G.talkAll(); cv.hearSide29civic('b'); G.talkAll(); }
    env.frames(3); G.gotoSpot(/THE BENCH/); G.act(); G.talkAll(); env.frames(2); ok(G.panel(), 'ruling panel ' + d.id); G.click('rB29civic'); G.talkAll(); env.frames(3); oj.NPCS.kael.rig.root.visible = true; }
  ok(D.every(d => C().dis[d.id].st === 2) && C().ruled === D.length, 'all disputes ruled', C().ruled);
  for (const d of D) { C().t += 100; if (!C().dis[d.id].fu) { cv.followUp29civic(d); ok(oj.mode === 'talk', 'follow-up ' + d.id); G.talkAll(); } }
  G.leaveRoom();
  oj.tp(-148.6, 142.4); oj.P.x = -148.6; oj.P.z = 142.4; G.prompt(); G.act(); env.frames(2); ok(G.panel() && (G.ptxt().match(/RULED/g) || []).length === D.length && !env.el('bT_hedge29civic'), 'board shows the rulings'); G.click('bClose29civic');
  env.tap('Escape'); env.frames(2); G.click('mProg'); ok(/H\.O\.A\. Tribunal: unpaid/.test(G.ptxt()), 'progress row'); G.click('pB'); env.tap('Escape'); env.frames(2);
}

// --- J. frames outdoors with the minimap dots, then save ---
{
  cv.fine29civic(400, 'for the reload test'); env.frames(60 * 5); ok(C().summons === 1, 'summons out again');
  ok(cv.takeDispute29civic('hedge') === false, 'still resolved');
  C().sv = { d: [1, 0, 1, 0, 0] }; env.frames(30); ok(cv.RT29civic.flags[0].userData.tip === false && cv.RT29civic.flags[1].userData.tip === true, 'flags follow the saved state');
  env.tap('Escape'); env.frames(2); env.tap('Escape'); env.frames(2);
  oj.tp(-150, 149); env.frames(120);
}
const snap = JSON.parse(JSON.stringify(C())); w.__oj.pauseMenu(); env.frames(2); oj.closePanel();
// save happens through the game's own save() (called by the civic code on every change); make sure the last state is written
cv.fine29civic(1, 'one more for the road'); env.frames(60 * 5); snap.claims = JSON.parse(JSON.stringify(C().claims)); snap.total = C().total; snap.seq = C().seq; snap.t = undefined;
ok(G.errs().length === 0, 'no errors anywhere (run 1)', G.errs());

// =============== run 2: reload the same save in a second page ===============
{
  const saved = JSON.parse(env.store.oddjobs_world_v1); ok(saved.r29civic && saved.r29civic.claims.length === snap.claims.length, 'saved under S.r29civic');
  const G2 = mk(boot(env.store, true)); const c2 = G2.cv.st();
  ok(JSON.stringify(c2.claims) === JSON.stringify(snap.claims), 'claims persist');
  ok(c2.paid === snap.paid && c2.paidN === snap.paidN && c2.served === snap.served && c2.hearings === snap.hearings && c2.wins === snap.wins && c2.summons === 1, 'counters persist');
  ok(G2.cv.DISP29civic.every(d => c2.dis[d.id] && c2.dis[d.id].st === 2 && c2.dis[d.id].fu === 1) && c2.dis.hedge.win === 'a', 'rulings persist');
  ok(G2.cv.takeDispute29civic('hedge') === false, 'resolved disputes stay resolved after a reload');
  G2.env.frames(30); ok(c2.sv && G2.cv.RT29civic.flags[1].userData.tip === true && G2.cv.RT29civic.flags[0].userData.tip === false, 'a service in progress resumes');
  ok(G2.oj.S.rooms7.includes('tribunal'), 'the found room persists');
  // finish the service after the reload, pay everything off
  [1, 3, 4].forEach(i => { const [x, z] = G2.cv.SPOTS29civic[i]; G2.oj.tp(x, z); G2.oj.P.x = x; G2.oj.P.z = z; ok(/COMMUNITY SERVICE/.test(G2.prompt()), 'flag prompt after reload'); G2.act(); G2.env.frames(3); });
  ok(!G2.cv.st().sv && G2.cv.st().served === snap.served + 1, 'service finished after reload');
  G2.oj.S.coins = 5000; G2.env.frames(60 * 4); G2.enterTribunal(); G2.gotoSpot(/CLERK: CLAIMS/); G2.act(); G2.talkAll(); G2.env.frames(2);
  ok(/PAY IT ALL/.test(G2.env.el('cPay29civic').textContent), 'pay it all offered'); G2.click('cPay29civic'); G2.talkAll(); G2.env.frames(130);
  ok(G2.cv.unpaid() === 0 && G2.cv.st().claims.length === 0 && G2.cv.st().summons === 0, 'file cleared, summons answered');
  G2.act(); G2.talkAll(); G2.env.frames(2); ok(/file is empty/.test(G2.ptxt()) && !G2.env.el('cPay29civic'), 'empty file panel'); G2.click('cClose29civic');
  G2.gotoSpot(/THE DOCK/); G2.act(); ok(G2.oj.mode === 'talk' && !G2.cv.RT29civic.hear, 'empty dock'); G2.talkAll(); G2.leaveRoom();
  ok(G2.errs().length === 0, 'no errors anywhere (run 2)', G2.errs());
}

// =============== run 3: an older save without S.r29civic ===============
{
  const old = JSON.parse(env.store.oddjobs_world_v1); delete old.r29civic; old.rooms7 = (old.rooms7 || []).filter(k => k !== 'tribunal');
  const G3 = mk(boot({ oddjobs_world_v1: JSON.stringify(old) }, true));
  ok(G3.oj.S.r29civic === undefined || G3.oj.S.r29civic.claims.length === 0, 'old save loads');
  G3.env.frames(60); ok(G3.cv.unpaid() === 0 && G3.cv.st().cur === null, 'state made lazily');
  G3.env.tap('Escape'); G3.env.frames(2); ok(/H\.O\.A\. CLAIMS: NONE/.test(G3.env.el('mClaims29civic').textContent), 'pause row on an old save'); G3.env.tap('Escape'); G3.env.frames(2);
  G3.enterTribunal(); ok(/NEW PLACE/.test(G3.toastTxt()), 'old save finds the new place'); G3.leaveRoom();
  // New Game from a page that had a save: state starts clean
  ok(G3.errs().length === 0, 'no errors anywhere (run 3)', G3.errs());
}
console.log('checks', checks, 'fails', fails, touch ? '(touch)' : '(desktop)');
console.log('metrics', JSON.stringify(cv.M29civic));
console.log(fails === 0 ? 'NO ERRORS' : 'ERRORS: ' + fails);
