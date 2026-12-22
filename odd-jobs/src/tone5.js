// ===== tone5.js: Will's tone note: "Keep being inspired by Hit & Run and GTA in our world. It's crass. Violent. All the lore. Edgy humor."
// Cartoon violence (no gore): peds fight back or flee, cars explode into wrecks, porta-johns tip, the wanted level escalates with Todd's cruisers.
// Crass but clean: insults aim at the characters and the town, never at real peoples; nothing sexual. =====
const T5 = { fx: [], wrecks: [], portas: [], radioT: 25, star: 0 };
const PED_INSULTS = ['My chiropractor thanks you, jerk!', 'I JUST got this spine adjusted!', 'You drive like Gary mops.', "I'm telling Vern. One star. ONE.", 'Watch it, you dome-brained goober!', "That's going on my podcast, bozo.", "I'm suing! Bobby Screwdriver says I can't afford it, but I'm SUING!", 'Tire marks on my good shirt!', 'My insurance is a jar of pennies, you menace!', "I'm fine. My dignity is in that bush.", 'You absolute traffic cone.', 'Did you get your license out of a cereal box?', 'I hope your hatchback gets a virus.', 'Mayor Glenn will hear about this! Temporarily!'];
const PED_FIGHT = ['Square up, Lantern boy!', "Oh it's ON, you sidewalk bowling ball!", 'Hold my soda.', 'I took one karate class. ONE.', "I've been waiting all week to slap somebody.", 'Come here, you walking pothole!'];
const PED_FLEE = ['NOPE!', 'Not again!', "It's the Odd Jobs maniac! RUN!", 'I left the stove on! FOREVER!', 'Every man for himself! And Louie!', 'Somebody call Todd! Actually, never mind.'];
const SLAP_BACK = { zeke: ['Patch notes: I deserved that.', 'Works on my machine. My face is not my machine.'], will: ["Okay. Okay. That one's going in the vlog.", 'Louie saw nothing.'], erin: ['Noted. Filing an HR complaint. Against myself.', 'That was fair, honestly.'] };
const TODD_STAR = { 2: 'Backup! I mean, the other cruiser!', 3: 'Shots fired! Of... radar. Radar shots.', 4: "I'm calling Mayor Glenn. He says this is temporary.", 5: 'MAXIMUM TODD. Both domes on lockdown. Probably.' };
const BOOM_NEWS = ["BREAKING: car explodes on a public road. Witnesses describe it as 'pretty sick, honestly.'", "Mayor Glenn calls the fireball 'temporary.' Next question.", "Nigel: 'Is the fire part of the show?' Hal: 'Everything is part of the show, Nigel.'", "Another fireball. Vern gives it two stars: 'Loud. No snacks.'", "Brick reports a 'half-off explosion sale.' Nobody knows what that means."];
const COP_BOOM = ["Todd's cruiser exploded. Todd says the city will 'probably' buy another. The city says no.", "Todd: 'That was a rental.'", "Channel Six confirms Todd is fine, his cruiser is not, his pride was never there."];
const TICK5 = ["MAYOR GLENN: 'THE DOME IS FINE' (THE DOME IS LEAKING)", "KING BIBI: 'I ALWAYS COME BACK' (HE LEFT FOR LUNCH)", 'GAS-N-GO BATHROOM KEY STILL ON A HUBCAP', "BYRON PAINS HITS HOUR 40. NO EDITS. NO SHOWER.", "BOBBY SCREWDRIVER: 'THE WHOLE TOWN IS SCREWED.' TOWN: 'FAIR'", "LIL BOTTIE: 'CLANK CLANK.' CRITICS: 'CLANK.'", 'TODD STILL LOOKING IT UP', "THE SEEP SMELLS 'NORMAL' SAY PEOPLE WHO LIVE NEAR THE SEEP", "MORT'S TOMATOES NOW VISIBLE FROM SPACE", 'FLOW PROS: PIPES FIXED 3, PIPES BROKEN 11', 'GARY STARED AT A MOP FOR SIX HOURS. A GOOD DAY.'];
const RADIO = [
  ['FLOW PROS', "Your pipes are broke and so are you. Marcus will fix ONE of those. Flow Pros: if it's brown, we're around."],
  ["BRICK'S HALF-OFF MARKET", 'Everything half off. Including the expiration dates.'],
  ['LIL BOTTIE', "New album CLANKIN' IN THE CLOUD. Now streaming in two towns. Rated E for Electricity."],
  ['GAS-N-GO', "Gas, snacks, and a bathroom key on a hubcap. Don't ask what's on the hubcap."],
  ['RE-ELECT MAYOR GLENN', 'Temporarily. Permanently. Next question. Paid for by the Goose Problem Committee.'],
  ['BACK BIBI', 'He always comes back. Like a rash. Paid for by The Coalition.'],
  ['THE SCREWDRIVER PODCAST', 'Bobby reads your bank statement live on air. Spoiler: completely screwed. Next caller.'],
  ['BYRON PAINS', 'Three hours, no edits. He will call you an idiot. You will deserve it.'],
  ["MORT'S GARDEN", "Our tomatoes are huge and we will NOT be explaining why."],
  ["VERN'S REVIEWS", 'Everything is two stars. The sunset? Two stars. This ad? One.'],
  ['CHANNEL SIX', 'HOLD THAT NOTE! Tonight at 8. Nigel learns a word. Hal regrets it.'],
  ["TODD'S CRUISERS", "We'll get you eventually. Probably. Papers, please."],
];
// ---- fx ----
function boomAt(x, z, big) {
  const n = big ? 7 : 4;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: [0xffe040, 0xff8020, 0xff4010][i % 3], transparent: true, opacity: 0.95, depthWrite: false })); m.position.set(x + rand(-1.5, 1.5), 1 + rand(0, 2), z + rand(-1.5, 1.5)); m.scale.setScalar(0.5); world.add(m); T5.fx.push({ m, t: 0, life: 0.6 + i * 0.08, grow: (big ? 9 : 6) + rand(0, 3), kind: 'fire' }); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(geoBox || new THREE.BoxGeometry(1, 1, 1), M(0x2a2a2a)); m.scale.setScalar(0.4); m.position.set(x, 1.5, z); world.add(m); T5.fx.push({ m, t: 0, life: 1.6, v: [rand(-9, 9), rand(8, 15), rand(-9, 9)], kind: 'debris' }); }
  noise(0.8, 0.6, 400); tone(60, 0.5, 'sawtooth', 0.2); shake(big ? 1.2 : 0.8);
  for (const p of PEDS) { const d = Math.hypot(p.x - x, p.z - z); if (d < 12 && p.down <= 0) bonkPed(p, (p.x - x) / (d || 1) * 14, (p.z - z) / (d || 1) * 14); }
}
function smokePuff(x, y, z, col) { const m = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: col || 0x222222, transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(x + rand(-0.4, 0.4), y, z + rand(-0.4, 0.4)); m.scale.setScalar(0.8); world.add(m); T5.fx.push({ m, t: 0, life: 2.2, grow: 3, rise: 2.5, kind: 'smoke' }); }
function tickFx(dt) {
  for (let i = T5.fx.length - 1; i >= 0; i--) { const f = T5.fx[i]; f.t += dt; const k = f.t / f.life;
    if (f.kind === 'debris') { f.v[1] -= 30 * dt; f.m.position.x += f.v[0] * dt; f.m.position.y = Math.max(0.2, f.m.position.y + f.v[1] * dt); f.m.position.z += f.v[2] * dt; f.m.rotation.x += dt * 8; }
    else { f.m.scale.setScalar(0.5 + f.grow * Math.min(1, k * 1.6)); f.m.material.opacity = Math.max(0, (f.kind === 'smoke' ? 0.55 : 0.95) * (1 - k)); if (f.rise) f.m.position.y += f.rise * dt; }
    if (k >= 1) { world.remove(f.m); if (f.kind !== 'debris') f.m.material.dispose(); T5.fx.splice(i, 1); } }
}
// ---- cars explode into wrecks ----
function wreckify(c) { c.mesh.traverse(o => { if (o.isMesh && o.material && o.material.type === 'MeshToonMaterial') o.material = M(0x26221e); }); c.def = Object.assign({}, c.def, { mass: 4 }); c.vx = c.vz = 0; c.wreckT = 45; T5.wrecks.push(c); }
function explodeCar(c) {
  if (c.dead5) return; c.dead5 = true; boomAt(c.x, c.z, true); S.booms = (S.booms || 0) + 1;
  const ti = TRAFFIC.indexOf(c); if (ti >= 0) TRAFFIC.splice(ti, 1);
  const ci = HR.cops.indexOf(c); const cop = ci >= 0; if (cop) HR.cops.splice(ci, 1);
  wreckify(c); chaos(cop ? 45 : 30); spawnCoins(c.x, c.z, 3);
  news(pick(cop ? COP_BOOM : BOOM_NEWS)); if (cop) say('todd', pick(["That was a RENTAL!", 'My cruiser! My lunch was in there!', 'Okay now I am mad. Medium mad.']), 2.4);
}
function respawnTraffic() {
  const cols = [0x4060a0, 0xa04040, 0x40a060, 0xe0e0e0, 0x303030, 0xc0a040]; const camx = camera.position.x, camz = camera.position.z;
  for (let k = 0; k < 20; k++) { const e = RG.edges[(Math.random() * RG.edges.length) | 0]; const A = RG.nodes[e[0]], B = RG.nodes[e[1]]; const x = lerp(A.x, B.x, 0.5), z = lerp(A.z, B.z, 0.5); if (Math.hypot(x - camx, z - camz) < 90) continue;
    const c = makeCar('traffic', x, z, Math.atan2(B.x - A.x, B.z - A.z), cols[(Math.random() * cols.length) | 0]); c.from = e[0]; c.to = e[1]; c.next = -1; c.cruise = 12; TRAFFIC.push(c); return; }
}
const _ccc5 = carCarCollide;
carCarCollide = function (a, b) {
  const imp = _ccc5(a, b);
  if (imp > 3 && a === car && b !== car && !b.dead5) { b.dmg5 = (b.dmg5 || 0) + imp; if (b.mesh && b.dmg5 > 18) smokePuff(b.x, 1.6, b.z); if (b.dmg5 > (HR.cops.includes(b) ? 70 : 45)) explodeCar(b); }
  return imp;
};
const _dmg5 = damageCar;
damageCar = function (n) { const was = car.hp; if (was - n * (MS && MS.m.fragile ? 0.6 : 1) <= 0) { boomAt(car.x, car.z, true); news(pick(BOOM_NEWS)); chaos(25); } return _dmg5(n); };
// ---- pedestrians: fight back or flee ----
function pedGetUp(p) {
  p.mood5 = null; const r = Math.random(); const pd = Math.hypot(P.x - p.x, P.z - p.z);
  if (P.onFoot && pd < 30 && r < 0.38) { p.mood5 = 'fight'; p.moodT = 8; p.fx = p.x; p.fz = p.z; floatLine(p.P.name, pick(PED_FIGHT)); rigAct(p.rig, 'angry', 1); }
  else if (r < 0.75) { p.mood5 = 'flee'; p.moodT = 6; floatLine(p.P.name, pick(PED_FLEE)); }
  else floatLine(p.P.name, pick(PED_INSULTS));
}
function pedReproject(p) { const [x1, z1, x2, z2] = p.road; p.t = clamp(p.vert ? (p.z - z1) / ((z2 - z1) || 1) : (p.x - x1) / ((x2 - x1) || 1), 0, 1); }
function pedMood(p, sp, dt) {
  if (!p.mood5) return sp;
  p.moodT -= dt;
  if (p.mood5 === 'flee') {
    if (p.moodT <= 0) { p.mood5 = null; return sp; }
    const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z; const [x1, z1, x2, z2] = p.road; const along = p.vert ? Math.sign(z2 - z1) : Math.sign(x2 - x1);
    const away = p.vert ? Math.sign(p.z - pz) : Math.sign(p.x - px); p.dir = (away * along) || p.dir; return p.sp * 3.2;
  }
  // fight: walk straight at the player, slap on contact
  const dx = P.x - p.fx, dz = P.z - p.fz, d = Math.hypot(dx, dz);
  if (p.moodT <= 0 || !P.onFoot || d > 45) { p.mood5 = null; p.x = p.fx; p.z = p.fz; pedReproject(p); return sp; }
  p.slapCd = (p.slapCd || 0) - dt;
  if (d > 1.3) { const s = 4.2 * dt / d; p.fx += dx * s; p.fz += dz * s; } else if (p.slapCd <= 0 && P.y < 0.5) {
    p.slapCd = 1.4; rigAct(p.rig, 'punch', 0.5); P.vy = 5; P.ground = false; P.x += dx / (d || 1) * 1.6; P.z += dz / (d || 1) * 1.6; shake(0.5); SFX.bonk();
    const fine = Math.min(S.coins, 3); S.coins -= fine; toast('SLAPPED!' + (fine ? ' They took $' + fine + ' for emotional damages.' : ''), 1.4);
    if (Math.random() < 0.5) { const st = LV().star; say(st, pick(SLAP_BACK[st] || ['Ow.']), 1.8); } else floatLine(p.P.name, pick(['Stay down!', "And THAT'S for parking on my lawn!", 'Tell Todd. I dare you.']));
  }
  p.x = p.fx; p.z = p.fz; p.rig.root.rotation.y = Math.atan2(dx, dz); p.rig.root.position.set(p.x, 0, p.z); animRig(p.rig, dt, d > 1.3 ? 4 : 0, T);
  return -1;
}
// ---- gross-out: porta-johns ----
function buildPortas() {
  [[230, 128], [44, 22], [204, 28], [-98, 30], [-196, 26], [-96, -112], [8, -30], [176, 176]].forEach(([x, z], i) => {
    const pt = c5Free([x, z], 1.6); const g = new THREE.Group(); g.position.set(pt[0], 0, pt[1]); g.rotation.y = i * 1.1; world.add(g);
    box(1.5, 2.4, 1.5, [0x3a7ad8, 0x40a860, 0xe08030][i % 3], 0, 1.2, 0, g); box(1.6, 0.2, 1.6, 0xeeeeee, 0, 2.5, 0, g); box(0.9, 1.7, 0.05, 0xdddddd, 0, 1.1, 0.78, g);
    const s = signMesh([i % 2 ? "GARY'S OFFICE" : 'OUT OF ORDER', i % 2 ? 'KNOCK. HE WON\'T ANSWER.' : 'SINCE DAY 3'], 1.3, 0.6, { bg: '#fff', fg: '#222' }); s.position.set(0, 1.8, 0.82); g.add(s); portaDetail24(g, [0x3a7ad8, 0x40a860, 0xe08030][i % 3]);
    addOutlines(g, true); T5.portas.push({ g, x: pt[0], z: pt[1], tipped: false });
  });
}
function tipPorta(o, fx, fz) {
  if (o.tipped) return; o.tipped = true; o.g.rotation.order = 'YXZ'; const yaw = Math.atan2(fx, fz); o.g.rotation.set(Math.PI / 2 * 0.95, yaw, 0); o.g.position.y = 0.6;
  const splat = new THREE.Mesh(new THREE.CircleGeometry(2.6, 14), new THREE.MeshBasicMaterial({ color: 0x6a4a1a })); splat.rotation.x = -Math.PI / 2; splat.position.set(o.x + fx * 2.2, 0.05, o.z + fz * 2.2); world.add(splat);
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(geoSph, M(0x5a3a12)); m.scale.setScalar(0.35); m.position.set(o.x, 1.2, o.z); world.add(m); T5.fx.push({ m, t: 0, life: 1.2, v: [fx * 6 + rand(-4, 4), rand(5, 10), fz * 6 + rand(-4, 4)], kind: 'debris' }); }
  noise(0.4, 0.4, 300); tone(120, 0.3, 'sine', 0.15); toast('SPLOOSH.', 1.2); chaos(12); S.portas = (S.portas || 0) + 1;
  news(pick(['Porta-john tipped. Smell-O-Vision viewers are advised to change the channel.', "Gary's office was knocked over. Gary was not in it. Gary is never in it.", 'Flow Pros dispatched to a porta-john incident. Marcus: "That\'s a two-truck job, bro."']));
  for (const p of PEDS) if (p.down <= 0 && dist2(p.x, p.z, o.x, o.z) < 225) { floatLine(p.P.name, pick(['OH GOD THE SMELL', 'It got on my SHOES!', 'Why would you DO that?!', "I'm gonna hurl. Hold my soda."])); break; }
}
// ---- wanted level (stars) ----
function starHud() { let e = document.getElementById('stars5'); if (!e) { e = document.createElement('div'); e.id = 'stars5'; e.style.cssText = 'font:900 15px system-ui;color:#ffd23a;letter-spacing:2px;text-shadow:0 2px 0 #000;margin-top:2px'; const hr = document.getElementById('hr'); (hr || document.body).appendChild(e); } e.textContent = HR.chase ? '★★★★★'.slice(0, T5.star) + '☆☆☆☆☆'.slice(0, 5 - T5.star) : ''; }
function addCruiser(ahead) { const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z; const pt = roadPointNear(px, pz, ahead ? 50 : 80, HR.cops.length % 3); const c = makeCar('cruiser', pt[0], pt[1], 0); c.yaw = Math.atan2(px - c.x, pz - c.z); HR.cops.push(c); }
const _sc5 = startChase; startChase = function () { _sc5(); T5.star = 1; T5.heat = 0; starHud(); };
const _ec5 = endChase; endChase = function (b) { _ec5(b); T5.star = 0; starHud(); };
const _chaos5 = chaos;
chaos = function (amount, why) {
  const was = HR.chase; _chaos5(amount, why);
  if (was && HR.chase && T5.star < 5) { T5.heat = (T5.heat || 0) + amount; if (T5.heat >= 60 * T5.star) { T5.heat = 0; T5.star++; addCruiser(T5.star >= 3); if (T5.star >= 4) addCruiser(true); say('todd', TODD_STAR[T5.star], 2.4); toast('WANTED ' + '★'.repeat(T5.star), 1.4); starHud(); } }
};
const _news5 = news; news = function (line) { _news5(line); const tk = document.querySelector('#news .tk'); if (tk) tk.textContent += ' • BOOMS: ' + (S.booms || 0) + ' • ' + pick(TICK5) + ' • ' + pick(TICK5); };
// ---- radio ads while driving ----
function radioAd() {
  let e = document.getElementById('radio5'); if (!e) { e = document.createElement('div'); e.id = 'radio5'; e.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);max-width:min(92vw,560px);z-index:30;background:#1a1420e8;color:#fff;font:600 13px system-ui;padding:8px 12px;border-radius:10px;border:2px solid #ff4fa8;pointer-events:none;transition:opacity .4s'; document.body.appendChild(e); }
  const [who, txt] = pick(RADIO); e.innerHTML = '<b style="color:#ff9fd0">RADIO KDOME 88.1 • ' + who + '</b><br>' + txt; e.style.opacity = '1'; T5.radioShow = 7; tone(880, 0.06, 'square', 0.05); tone(660, 0.08, 'square', 0.05, 0.08);
}
// ---- satirical billboards on the bypass ----
function buildBillboards5() {
  [[-130, ["TODD'S CRUISERS", "WE'LL GET YOU EVENTUALLY. PROBABLY."], '#1a3a8a', '#fff'], [-90, ['HIT SOMEBODY?', 'CALL 1-800-NOT-ME • ZEKE LAW (NOT A LAWYER)'], '#ffd23a', '#111'], [-40, ['FLOW PROS', "IF IT'S BROWN, WE'RE AROUND"], '#e88020', '#fff'], [0, ['DRIVE SAFE. OR DON\'T.', '— MAYOR GLENN (TEMPORARY)'], '#cbb4ec', '#222'], [180, ["GARY'S OFFICE IS A PORTA-JOHN", 'RESPECT IT'], '#3a7ad8', '#fff']].forEach(([x, l, bg, fg]) => {
    const q = new THREE.Group(); q.position.set(x, 0, x === 180 ? 226 : 222); q.rotation.y = Math.PI; world.add(q); cyl(0.25, 5, 0x6a6a6a, -3.5, 2.5, 0, q); cyl(0.25, 5, 0x6a6a6a, 3.5, 2.5, 0, q); c5Sign(l, 9, 2.4, bg, fg, 0, 5.6, 0, 0, q); billboardDetail24(q, 'pole'); addOutlines(q, true);
  });
}
const _bpg6 = buildPartyGate; buildPartyGate = function () { _bpg6(); buildPortas(); buildBillboards5(); };
// ---- per-frame ----
let _kick5 = 0;
function tick5(dt) {
  tickFx(dt);
  for (let i = T5.wrecks.length - 1; i >= 0; i--) { const w = T5.wrecks[i]; w.wreckT -= dt; if (!P.onFoot) _ccc5(car, w); w.vx = w.vz = 0; w.mesh.position.set(w.x, w.mesh.position.y, w.z); if (Math.random() < dt * 3) smokePuff(w.x, 1.4, w.z);
    if (w.wreckT <= 0 && Math.hypot(w.x - camera.position.x, w.z - camera.position.z) > 70) { world.remove(w.mesh); T5.wrecks.splice(i, 1); respawnTraffic(); } }
  // porta-johns: kick them or ram them
  if (P.onFoot && P.kickT > 0.3 && _kick5 <= 0) { _kick5 = 0.4; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); for (const o of T5.portas) if (dist2(o.x, o.z, P.x + fx * 1.5, P.z + fz * 1.5) < 4) tipPorta(o, fx, fz); }
  _kick5 -= dt;
  if (!P.onFoot) { const s = Math.hypot(car.vx, car.vz); if (s > 5) for (const o of T5.portas) if (!o.tipped && dist2(o.x, o.z, car.x, car.z) < 6) { tipPorta(o, car.vx / s, car.vz / s); car.vx *= 0.8; car.vz *= 0.8; } }
  // radio
  if (!P.onFoot && mode === 'play') { T5.radioT -= dt; if (T5.radioT <= 0) { T5.radioT = 45 + Math.random() * 25; radioAd(); } }
  if (T5.radioShow > 0) { T5.radioShow -= dt; if (T5.radioShow <= 0) { const e = document.getElementById('radio5'); if (e) e.style.opacity = '0'; } }
}
const _uhr5 = updateHR; updateHR = function (dt) { tick5(dt); _uhr5(dt); };
