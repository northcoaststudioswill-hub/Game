// ===== genre10.js: round 5. Classic mission-driving structure, Mistake Bay style =====
// Hitch a ride into any car, hidden rides, out-of-sight / search-area escapes, car wash resprays,
// Odd Rides (a taxi-style side job with the regulars), and a completion percentage.
const G10 = { stats: { hitch: 0, hidden: 0, washes: 0, rides: 0, lostSight: 0, leftArea: 0, offers: 0 }, built: false, walkers: [], parked: [], washes: [], fare: null, ride: null, offerT: 14, heat: { lx: 0, lz: 0, unseen: 0, said: 0 }, hud: null };
const S10 = () => { S.hidden10 = S.hidden10 || []; S.rides10 = S.rides10 || 0; S.streak10 = S.streak10 || 0; S.bestStreak10 = S.bestStreak10 || 0; S.hitch10 = S.hitch10 || 0; return S; };
const px10 = () => P.onFoot ? P.x : car.x, pz10 = () => P.onFoot ? P.z : car.z;

function hud10(txt) {
  let e = G10.hud; if (!e) { e = G10.hud = document.createElement('div'); e.id = 'hud10'; e.style.cssText = 'position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:31;background:#0b1a20e6;color:#5ff0ff;font:900 15px system-ui;padding:5px 12px;border-radius:10px;border:2px solid #5ff0ff;pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis'; document.body.appendChild(e); }
  e.style.display = txt ? 'block' : 'none'; if (txt) e.textContent = txt;
}
function ring10(x, z, color, r) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 40, 18, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, fog: false })); c.position.y = 20; g.add(c);
  const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.25, 6, 28), new THREE.MeshBasicMaterial({ color })); t.rotation.x = Math.PI / 2; t.position.y = 0.3; g.add(t);
  scene.add(g); return g;
}
function drop10(g) { if (!g) return; scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); }

// ---------- swapping the player's car ----------
function takeCar10(c) {
  const old = car;
  if (old && old !== c) world.remove(old.mesh);
  car = c; c.vx = c.vz = 0; c.bv = 0; c.steer = 0; c.rage8 = 0; c.hp = Math.max(40, c.hp || 100);
  enterCar();
}
const _repair10 = repairCar;
repairCar = function () { if (car && (car.hitch10 || !VEH[car.type] || !S.cars.includes(car.type))) { car.hp = 100; car.dents = 0; toast('GOOD AS NEW\n(it is still borrowed)', 1.4); return; } return _repair10.apply(this, arguments); };

// ---------- 1. hitch a ride ----------
const HITCH_LINES10 = [
  "Sure, take it. I'll walk. I'm telling Vern. He'll give it two stars.",
  "Most polite carjacking I've had all week. It's Tuesday.",
  "My mom's gonna ask where the car is. I'm saying 'odd jobs.'",
  'Bring it back with the same amount of goose on it.',
  'I was just driving in a circle under the Dome. Like always.',
  "Keep the radio on KDOME. It gets upset if you don't.",
  'Do I get a receipt? Brick gives receipts. Half of one.',
  "Mayor Glenn says this is temporary, so I'll wait right here.",
  "The seat's warm. That's from me. Sorry.",
  'Fine. But if Todd asks, I was never in it. I was never anywhere.',
  "There's a sandwich in the glovebox. That's a loan, not a gift.",
  "Okay but the check engine light is a feature. Zeke said so.",
];
const DRIVER_NAMES10 = ['COMMUTER', 'DOME LOCAL', 'NIGHT SHIFT GUY', 'SWEAR JAR TELLER', 'PATCH NOTES READER', 'LANTERN-SIDE AUNTIE', 'H.O.A. VOLUNTEER', 'GAS-N-GO REGULAR'];
function hitchable10(c) { return c && !c.dead5 && !(c.rage8 > 0) && !c.wreckT && !(GIG.on && GIG.target === c) && (c.y || 0) < 0.5; }
function hitch10(c) {
  const i = TRAFFIC.indexOf(c); if (i < 0 || !hitchable10(c)) return;
  TRAFFIC.splice(i, 1);
  const [fx, fz] = carFwd(c), sx = c.x + fz * 2.8, sz = c.z - fx * 2.8;
  const who = c.drv8 || pick(DRIVER_NAMES10), line = c.hitL9 ? pick(c.hitL9) : pick(HITCH_LINES10);
  const rig = makeRig({ top: [0x4060a0, 0xa04040, 0x40a060, 0xc0a040, 0x8060a0][(Math.random() * 5) | 0], bot: 0x2a2a3a, hc: [0x2a1a10, 0x6a4a2a, 0xe0c080][(Math.random() * 3) | 0] });
  rig.root.position.set(sx, 0, sz); scene.add(rig.root); rigAct(rig, pick(['angry', 'shrug', 'facepalm']), 1.6);
  const sb = snapRoad8(null, sx, sz) || { x: sx + fz * 5, z: sz - fx * 5 };
  G10.walkers.push({ rig, x: sx, z: sz, tx: sb.x + (sb.x - c.x) * 0.4, tz: sb.z + (sb.z - c.z) * 0.4, t: 9 });
  say({ name: who, col: '#d8e8ff' }, line, 2.8);
  c.hitch10 = true; const nm = c.lv9 ? (LORE_VEH9.find(L => L.id === c.lv9) || {}).lines : null;
  c.def = Object.assign({}, VEH.traffic, { name: nm ? nm[0] : 'Borrowed Car', max: 29, acc: 17, grip: 7, mass: 1.3 });
  const home = VEH[S.car] ? VEH[S.car].name : 'your car';
  takeCar10(c); respawnTraffic(); S10().hitch10++; G10.stats.hitch++;
  setTimeout(() => toast('HITCHED A RIDE\n' + home + ' went home to the garage', 2), 500);
  if (MS && MS.m.fragile) setTimeout(() => toast('(the cargo came with you. carefully.)', 1.6), 2600);
}
function tickWalkers10(dt) {
  for (let i = G10.walkers.length - 1; i >= 0; i--) { const w = G10.walkers[i]; w.t -= dt;
    const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz);
    if (d > 0.4 && !w.rig.act) { w.x += dx / d * 2.2 * dt; w.z += dz / d * 2.2 * dt; w.rig.root.rotation.y = Math.atan2(dx, dz); }
    w.rig.root.position.set(w.x, 0, w.z); animRig(w.rig, dt, d > 0.4 && !w.rig.act ? 2.2 : 0, T);
    if (w.t <= 0) { scene.remove(w.rig.root); G10.walkers.splice(i, 1); } }
}

// ---------- 2. hidden rides ----------
Object.assign(VEH, {
  clockcar: { name: "Mort's Minute Machine", col: 0x5a3a7a, max: 34, acc: 19, grip: 7.5, mass: 1.1, price: -1, mesh: 'traffic', blurb: 'Runs on borrowed minutes. Do not pick them.' },
  poolcar: { name: "Linda's Pool Patrol", col: 0x30c8e0, max: 33, acc: 18, grip: 7, mass: 1.5, price: -1, mesh: 'yukon', blurb: 'Divorced. Thriving. Four-wheel drive.' },
  stopcar: { name: "Hank's Stop Sign Hauler", col: 0xb03030, max: 31, acc: 17, grip: 7.5, mass: 2.0, price: -1, mesh: 'yukon', blurb: 'Every stop is a stop. It obeys none of them.' },
  porchcar: { name: "Pappy's Porch Cruiser", col: 0x8a5a2a, max: 30, acc: 16, grip: 8, mass: 1.4, price: -1, mesh: 'traffic', blurb: 'Rocks gently at any speed. She bites.' },
});
const DECOR10 = {
  clockcar: b => { const f = cyl(0.75, 0.14, 0xf4ead8, 0, 2.85, -0.3, b); f.rotation.x = Math.PI / 2; box(1.7, 0.18, 0.3, 0x3a2a4a, 0, 2.4, -0.3, b); box(0.08, 0.55, 0.05, 0x222222, 0, 3.07, -0.21, b); const h = box(0.08, 0.42, 0.05, 0x222222, 0.14, 2.92, -0.2, b); h.rotation.z = -1.1; const s = signMesh(["MORT'S MINUTE", 'DO NOT PICK'], 2.6, 0.6, { bg: '#2a1a3a', fg: '#e8d8ff', border: false }); s.position.set(1.07, 1.05, 0); s.rotation.y = Math.PI / 2; b.add(s); },
  poolcar: b => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.26, 8, 18), M(0xff70b0)); r.rotation.x = Math.PI / 2; r.position.set(0, 3.1, -0.3); b.add(r); box(0.15, 0.6, 0.15, 0xf0f0f0, 0, 3.2, 1.0, b); const s = signMesh(['DIVORCED.', 'THRIVING.'], 1.2, 0.7, { bg: '#30c8e0', fg: '#0a2030' }); s.position.set(0, 3.7, 1.0); b.add(s); },
  stopcar: b => { box(0.12, 1.7, 0.12, 0x9a9a9a, 0, 2.9, -2.1, b); const s = signMesh(['STOP'], 1.1, 1.1, { bg: '#c82020', fg: '#ffffff' }); s.position.set(0, 3.9, -2.1); b.add(s); const s2 = signMesh(['STOP', '(ALSO)'], 0.9, 0.9, { bg: '#c82020', fg: '#ffffff' }); s2.position.set(0, 3.0, 0.4); b.add(s2); },
  porchcar: b => { const wd = 0x6a4020; box(0.95, 0.12, 0.9, wd, 0, 2.55, -0.4, b); box(0.95, 0.9, 0.12, wd, 0, 3.0, -0.85, b); box(0.08, 0.08, 1.2, 0x4a2a10, -0.42, 2.42, -0.4, b); box(0.08, 0.08, 1.2, 0x4a2a10, 0.42, 2.42, -0.4, b); box(0.1, 0.4, 0.1, wd, -0.45, 2.75, 0, b); box(0.1, 0.4, 0.1, wd, 0.45, 2.75, 0, b); const s = signMesh(["PAPPY'S PORCH", 'ON THE GO'], 2.4, 0.55, { bg: '#5a3a1a', fg: '#ffe0a0', border: false }); s.position.set(1.07, 1.05, 0); s.rotation.y = Math.PI / 2; b.add(s); },
};
const _mc10 = makeCar;
makeCar = function (type, x, z, yaw, color) { const c = _mc10(type, x, z, yaw, color); const d = DECOR10[type]; if (d) { const g = new THREE.Group(); c.mesh.userData.body.add(g); d(g); addOutlines(g, true); } return c; };
const HIDDEN10 = [
  { id: 'clockcar', at: [-232, 128], yaw: 0.6, who: 'mort', line: 'You found my Minute Machine. It runs on borrowed minutes. Return them when you are done.' },
  { id: 'poolcar', at: [318, -160], yaw: -2.2, who: { name: 'LINDA', col: '#30e0ff' }, line: 'He took the boat. I kept the Pool Patrol. Take it. Thrive in it.' },
  { id: 'stopcar', at: [-128, 224], yaw: 1.57, who: 'hank', line: 'That hauler carries every stop sign I have ever pulled up. Obey them. All of them. In order.' },
  { id: 'porchcar', at: [312, 132], yaw: -1.2, who: 'pappy', line: 'Ha! My Porch Cruiser. Rock her gently. She bites, same as the real porch.' },
];
function buildParked10() {
  for (const H of HIDDEN10) { if (S10().hidden10.includes(H.id)) continue;
    const pt = [H.at[0], H.at[1]]; freeNear(pt, 3.2);
    const c = makeCar(H.id, pt[0], pt[1], H.yaw); c.hid10 = H;
    const lab = labelSprite('?', '#ffd866', 3); lab.position.set(pt[0], 4.6, pt[1]); scene.add(lab); lab.visible = false;
    G10.parked.push({ H, c, lab, hinted: false }); }
}
function claimHidden10(p) {
  const i = G10.parked.indexOf(p); if (i < 0) return; G10.parked.splice(i, 1); scene.remove(p.lab);
  const H = p.H; takeCar10(p.c); if (!S.cars.includes(H.id)) S.cars.push(H.id); S10().hidden10.push(H.id); S.car = H.id; G10.stats.hidden++;
  addCoins(25); SFX.win(); toast('HIDDEN RIDE FOUND ' + S.hidden10.length + '/' + HIDDEN10.length + '\n' + VEH[H.id].name + ' is in your garage now', 2.6);
  setTimeout(() => say(H.who, H.line, 3.4), 900); save();
}
function tickParked10(dt) {
  const x = px10(), z = pz10();
  for (const p of G10.parked) { const d2 = dist2(x, z, p.c.x, p.c.z); p.lab.visible = d2 < 34 * 34; if (p.lab.visible) p.lab.position.y = 4.6 + Math.sin(T * 3) * 0.25;
    if (!P.onFoot && d2 < 100) { const imp = carCarCollide(car, p.c); p.c.vx = p.c.vz = 0; if (imp > 6) SFX.crash(); }
    if (P.onFoot && d2 < 9) { const o = { x: P.x, z: P.z }, dx = o.x - p.c.x, dz = o.z - p.c.z, d = Math.hypot(dx, dz) || 1, r = p.c.r + 0.4; if (d < r) { P.x = p.c.x + dx / d * r; P.z = p.c.z + dz / d * r; } }
    if (!p.hinted && d2 < 55 * 55) { p.hinted = true; toast("Something's parked back here.", 1.6); } }
}

// ---------- 3. out of sight + the search area ----------
const SIGHT_LINES10 = ['Where did... okay. Okay. Mayor Glenn, I have lost visual. Of everything.', 'I am searching the area. The area is big. I did not know that.', "Suspect last seen being a car. I'm looking at cars."];
const AREA_LINES10 = ['They left the search circle. Is that allowed? I am checking.', 'Searching... searching... I found a goose. Not the suspect.'];
function tickHeat10(dt) {
  const H = G10.heat; if (!HR.chase) { H.unseen = 0; H.on = false; return; }
  const x = px10(), z = pz10(); let seen = false;
  for (const c of HR.cops) { const d = Math.hypot(c.x - x, c.z - z); if (d < 28 || (d < 80 && lineClear(c.x, c.z, x, z))) { seen = true; break; } }
  if (seen || !H.on) { H.lx = x; H.lz = z; H.on = true; }
  if (seen) { if (H.unseen > 1.5) hud10(null); H.unseen = 0; return; }
  H.unseen += dt; if (H.unseen < 1.5) return;
  const out = Math.hypot(x - H.lx, z - H.lz) > 60;
  HR.v = Math.max(0, HR.v - (out ? 16 : 7) * dt);
  if (H.unseen - dt < 1.5) { G10.stats.lostSight++; if ((H.said -= 1) < 0) { H.said = 2; say('todd', pick(SIGHT_LINES10), 2.6); } }
  if (out && !H.out) { G10.stats.leftArea++; if (Math.random() < 0.6) say('todd', pick(AREA_LINES10), 2.4); }
  H.out = out;
  if (!G10.ride) hud10(out ? 'LEFT THE SEARCH AREA. KEEP GOING.' : 'OUT OF SIGHT. LEAVE THE CIRCLE.');
}
const _ec10 = endChase; endChase = function (b) { _ec10(b); G10.heat.on = false; G10.heat.unseen = 0; if (!G10.ride) hud10(null); };

// ---------- 4. the car washes (respray) ----------
const WASH10 = [
  { id: 'pump4', lines: ['PUMP FOUR MEMORIAL', 'CAR WASH'], x: -84, z: 0, along: 'x', who: 'vern', bg: '#8898a8', fg: '#1a1a22' },
  { id: 'rinse', lines: ['FLOW PROS', 'PRESSURE RINSE'], x: 270, z: 54, along: 'z', who: 'marcus', bg: '#e88020', fg: '#1a1a1a' },
];
const PAINT10 = [[0xe04040, 'red'], [0x3070e0, 'blue'], [0x40b060, 'green'], [0xf0d040, 'yellow'], [0xf0f0f0, 'white'], [0x2a2a2a, 'black'], [0xa060e0, 'purple'], [0xff8030, 'orange'], [0x40d0d0, 'teal'], [0xff80c0, 'pink']];
const WASH_SAY10 = {
  vern: { paid: ['Pump four died so this wash could live. Forty bucks. Two stars.', 'New paint. Same driver. Would not recommend. To Todd.'], broke: ['Soap is forty. You have less. Rinse only.'], free: ['Free rinse. Pump four would have wanted it. Probably.'], closed: ['Closed for a private event. Your private event.'] },
  marcus: { paid: ['Bro, fresh paint, fresh content. Forty bucks.', 'Pressure rinse complete. Todd is NOT in the video.'], broke: ["Bro. Forty. You don't have forty. Quick rinse."], free: ['Free rinse for the content, bro.'], closed: ['Bro, we are closed. Private shoot.'] },
};
const TODD_WASH10 = ['I am looking for a {a} car. That one is {b}. Carry on, citizen.', 'Suspect vehicle was {a}. This is {b}. Case closed. Case paused.', '{b}? No. I wrote {a} in my notebook. In pen.'];
function buildWashes10() {
  for (const W of WASH10) {
    const g = new THREE.Group(); g.position.set(W.x, 0, W.z); if (W.along === 'z') g.rotation.y = Math.PI / 2; world.add(g);
    for (const s of [-1, 1]) { box(0.6, 5.2, 0.6, 0xd8d8e0, 0, 2.6, s * 7.3, g); const br = cyl(0.55, 3.2, 0x2a6ae0, 0, 1.9, s * 6.6, g); br.userData.brush = 1; }
    box(0.8, 0.7, 15.2, 0xd8d8e0, 0, 5.4, 0, g);
    const sg = signMesh(W.lines, 7, 1.6, { bg: W.bg, fg: W.fg }); sg.position.set(0.45, 6.4, 0); sg.rotation.y = Math.PI / 2; g.add(sg);
    const lab = labelSprite('CAR WASH • LOSE THE HEAT', '#9fd8ff', 7); lab.position.set(W.x, 9, W.z); scene.add(lab);
    addOutlines(g, true);
    const posts = W.along === 'x' ? [[W.x, W.z - 7.3], [W.x, W.z + 7.3]] : [[W.x - 7.3, W.z], [W.x + 7.3, W.z]];
    posts.forEach(([x, z]) => CIRC.push({ x, z, r: 0.5 }));
    G10.washes.push({ W, g, lab, cool: 0 });
  }
}
function baseColor10(c) { const b = c.mesh.userData.body, m = b && b.children[0]; return m && m.material && m.material.color ? m.material.color.getHex() : c.def.col; }
function repaint10(c, hex) { const old = baseColor10(c); c.mesh.userData.body.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === old) o.material = M(hex); }); }
function colorName10(hex) { let best = 'gray', bd = 1e9; for (const [h, n] of PAINT10) { const d = Math.abs((h >> 16) - (hex >> 16)) + Math.abs(((h >> 8) & 255) - ((hex >> 8) & 255)) + Math.abs((h & 255) - (hex & 255)); if (d < bd) { bd = d; best = n; } } return best; }
function washCar10(w) {
  const L = WASH_SAY10[w.W.who];
  w.flash = 1.2; tone(300, 0.4, 'sine', 0.05); tone(500, 0.3, 'sine', 0.04, 0.2);
  if (MS && MS.m.isEscape) { say(w.W.who, pick(L.closed), 2.4); return; }
  if (HR.chase || HR.v > 15) {
    if (S.coins >= 40) {
      S.coins -= 40; const a = colorName10(baseColor10(car)); let p = pick(PAINT10); while (p[1] === a) p = pick(PAINT10);
      repaint10(car, p[0]); car.hp = Math.min(100, car.hp + 20); G10.stats.washes++; S.wash10 = (S.wash10 || 0) + 1;
      const was = HR.chase; HR.v = 0; if (was) { const keep = _ec10; keep(false); G10.heat.on = false; hud10(null); }
      SFX.coin(); toast('RESPRAYED ' + p[1].toUpperCase() + '  -$40\nHEAT CLEARED', 2.2); say(w.W.who, pick(L.paid), 2.6);
      if (was) setTimeout(() => say('todd', pick(TODD_WASH10).replace('{a}', a).replace('{b}', p[1]), 3), 2700);
    } else { HR.v *= 0.5; toast('RINSE ONLY (need $40)\nHEAT HALVED', 1.8); say(w.W.who, pick(L.broke), 2.4); }
  } else if (car.hp < 100) { car.hp = Math.min(100, car.hp + 15); toast('FREE RINSE  +15 CAR', 1.4); say(w.W.who, pick(L.free), 2.2); }
  else toast('SPARKLING', 1);
}
function tickWashes10(dt) {
  for (const w of G10.washes) { w.cool -= dt;
    w.g.traverse(o => { if (o.userData.brush) o.rotation.y += dt * (w.flash > 0 ? 18 : 2); }); if (w.flash > 0) w.flash -= dt;
    if (P.onFoot || w.cool > 0) continue;
    const dx = Math.abs(car.x - w.W.x), dz = Math.abs(car.z - w.W.z), along = w.W.along === 'x' ? dx : dz, across = w.W.along === 'x' ? dz : dx;
    if (along < 2.6 && across < 6.6) { w.cool = 10; washCar10(w); } }
}

// ---------- 5. Odd Rides (taxi-style side job) ----------
const FARES10 = [
  { name: 'TRISTON', col: '#b88aff', look: { top: 0xb88aff, bot: 0x2a2a3a, hc: 0xe8c060 }, to: 'sunkeep', a: 'Drive with intention. Sunkeep, please.', m: 'Your steering is minus five aura. Respectfully.', b: 'Plus one aura. For you. That is rare.' },
  { name: 'H.O.A. DEBRA', col: '#f0d8e0', look: { top: 0xf0d8e0, bot: 0x5a4a5a, hc: 0xc8a070, acc: ['clipboard'] }, to: 'townhall', a: 'Town Hall. I have forms. You may be one of them.', m: 'Is this an approved route? I am writing it down.', b: 'I am noting your speed. In the newsletter. Page one.' },
  { name: 'LINDA', col: '#30e0ff', look: { top: 0x30c8e0, bot: 0xf0f0f0, hc: 0xe8b060, hair: 'long', shades: 1 }, to: 'pier', a: 'The Pier. My lake. Step on it.', m: 'He took the boat. I took the lake. And now I took this ride.', b: 'Thriving. Keep the change. There is no change.' },
  { name: 'BIG KEITH', col: '#9ab0ff', look: { top: 0x9ab0ff, bot: 0x2a2a3a, hc: 0x2a1a10, beard: 1 }, to: 'ch6', a: 'Sorry. It is live. Channel Six, please.', m: 'Chat says you drive like Vern rates things. Sorry. Still live.', b: 'Sorry. Thank you. Say bye to chat. Sorry.' },
  { name: 'CARDIO GREG', col: '#30e0a0', look: { top: 0x30e0a0, bot: 0x2a2a3a, hc: 0x3a2a1a, hat: 'cap', hatc: 0xf04080 }, to: 'booth', a: 'I am cooling down. Get me to the Guard Booth.', m: 'This counts as cardio. For you. You are sweating.', b: 'PR! For both of us!' },
  { name: 'SLOPVERSE SURVIVOR', col: '#c0c0d0', look: { top: 0x6a6a7a, bot: 0x3a3a4a, hc: 0x3a2a1a }, to: 'seep', a: 'The Seep, please. Meetings are Tuesdays.', m: 'Day three without the Feed. Say something real. Anything.', b: 'That was real. Thank you. I am fine. I am fine.' },
  { name: 'BESSIE WATCHER', col: '#9ad070', look: { top: 0x5a7a4a, bot: 0x4a4a3a, hc: 0x9a7a5a, hat: 'cap', hatc: 0x3a5a2a, beard: 1 }, to: 'pier', a: 'To the water. She could surface any minute.', m: 'Slow down by the lake. Log anything with a long neck.', b: 'No sighting. Logging it anyway. Nobody else names her.' },
  { name: 'GUARDIAN OF THE LIGHT', col: '#ffd866', look: { top: 0xf0e0a0, bot: 0x6a5a3a, hc: 0x8a6a40, hat: 'wide', hatc: 0xc0a040 }, to: 'sunkeep', a: 'To the Great Lantern. A dim guardian spells peril.', m: 'Keep your headlights bright, traveler. It is a responsibility.', b: 'The light thanks you. The fee is on you.' },
  { name: 'GLIMMER & CO. REP', col: '#ffd866', look: { top: 0xffd866, bot: 0x2a2a3a, hc: 0x2a1a10, vest: 0xe0b040, acc: ['clipboard'] }, to: 'gas', a: 'Gas-N-Go. Then Gas-N-Go. Then Gas-N-Go.', m: 'Three stops. All the same place. Efficient.', b: 'That counts as three. Glimmer & Co. thanks you three times.' },
  { name: 'FLOW PROS TRAINEE', col: '#e88020', look: { top: 0xe88020, bot: 0x2a2a3a, hc: 0x2a1a10, hat: 'cap', hatc: 0x1a1a1a }, to: 'flowpros', a: 'Flow Pros Yard, bro. Marcus needs content by noon.', m: 'Bro, film this. No. Drive. Then film.', b: 'Content secured, bro. You are in the vlog. Maybe.' },
  { name: 'CH6 INTERN', col: '#58a8ff', look: { top: 0x58a8ff, bot: 0x2a2a3a, hc: 0x6a4a2a, tie: 0xffd000 }, to: 'ch6', a: 'Channel Six! Hal needs coffee! I AM the coffee!', m: 'Nigel said if I am late, I am the story.', b: 'I made it! I am not the story! Today!' },
  { name: 'SCAPULA', col: '#f0f0f0', look: { top: 0xf0f0f0, bot: 0x3a3a4a, hc: 0x1a1a1a }, to: 'data', a: 'Data Center. Do not talk. Your jaw is distracting.', m: 'Four. Still a four. I checked in the mirror.', b: 'Tip: chew more. You are a four. A fast four.' },
];
const CRASH10 = ['HEY. I am a passenger, not a crash test.', 'Is this a ride or a demolition?', 'I felt that in my teeth.', 'Two stars. Vern would agree.', 'Mayor Glenn says crashes are temporary. My neck disagrees.'];
const CHASE10 = ['Is that Officer Todd? Do NOT stop. I mean, legally, stop. But don\'t.', 'Are we being chased? This is the most exciting thing since the Dome.'];
function offerFare10() {
  const x = car.x, z = car.z;
  for (let k = 0; k < 6; k++) {
    const rp = roadPointNear(x, z, 55 + k * 10, k % 3), sb = snapRoad8(null, rp[0], rp[1]); if (!sb || blockedAt(sb.x, sb.z, 1.2)) continue;
    const F = FARES10[(S10().rides10 + G10.stats.offers * 5 + k) % FARES10.length], dest = LANDMARKS[F.to]; if (!dest || !dest.door) continue;
    if (Math.hypot(dest.door.x - sb.x, dest.door.z - sb.z) < 80) continue;
    const rig = makeRig(F.look); rig.root.position.set(sb.x, 0, sb.z); scene.add(rig.root);
    const lab = labelSprite('$ RIDE', '#5ff0ff', 3.5); lab.position.set(sb.x, 4.2, sb.z); scene.add(lab);
    G10.fare = { F, rig, lab, x: sb.x, z: sb.z, t: 70, wave: 0 }; G10.stats.offers++;
    toast('ODD RIDE: ' + F.name + ' NEEDS A LIFT\n(cyan on the map)', 2.2); tone(880, 0.07, 'square', 0.05); tone(1320, 0.07, 'square', 0.05, 0.09);
    return true;
  }
  return false;
}
function clearFare10() { const f = G10.fare; if (!f) return; scene.remove(f.rig.root); drop10(f.lab); G10.fare = null; }
function startRide10() {
  const f = G10.fare, F = f.F, D = LANDMARKS[F.to]; scene.remove(f.rig.root); drop10(f.lab); G10.fare = null;
  const dist = Math.hypot(D.door.x - car.x, D.door.z - car.z), time = Math.round(dist / 13 + 14);
  G10.ride = { F, D, tx: D.door.x, tz: D.door.z, t: time, t0: time, dist, crashes: 0, mid: false, chase: false, ring: ring10(D.door.x, D.door.z, 0x5ff0ff, 6), crashT: 0 };
  SFX.door(); car.bv += 1.4; say({ name: F.name, col: F.col }, F.a, 2.8);
}
function endRide10(win, why) {
  const R = G10.ride; if (!R) return; drop10(R.ring); G10.ride = null; hud10(null);
  if (win) {
    const left = R.t / R.t0, base = Math.round(25 + R.dist * 0.22), tip = R.crashes === 0 && left > 0.3 ? Math.round(base * 0.5) : 0;
    S10().streak10++; S.rides10++; S.bestStreak10 = Math.max(S.bestStreak10, S.streak10); G10.stats.rides++;
    const bonus = (S.streak10 - 1) * 10, pay = base + tip + bonus; addCoins(pay); SFX.win();
    toast('ODD RIDE DONE  +$' + pay + (tip ? '\nTIP $' + tip : '') + (bonus ? '  STREAK x' + S.streak10 : ''), 2.4);
    say({ name: R.F.name, col: R.F.col }, R.F.b, 2.8); G10.offerT = 9 + Math.random() * 6;
    if (S.rides10 === 5 || S.rides10 === 15) news('Channel Six: "Local odd-jobber now giving rides. Hal: Would I get in? Nigel: You already did."');
    save();
  } else {
    S10().streak10 = 0; SFX.fail(); toast('ODD RIDE OVER\n' + (why || 'Out of time'), 2);
    say({ name: R.F.name, col: R.F.col }, pick(['I will walk. Two stars.', 'I am getting out here. This counts as nowhere.', 'Never mind. I will ask Vern. He walks here.']), 2.4); G10.offerT = 22;
  }
}
function tickRides10(dt) {
  const busy = MS || GIG.on || IN7.room;
  if (G10.ride) {
    const R = G10.ride;
    if (busy) { endRide10(false, 'Something came up'); return; }
    if (P.onFoot) { endRide10(false, 'You got out'); return; }
    R.t -= dt; R.ring.rotation.y += dt;
    if ((car.lastImp || 0) > 6 && R.crashT <= 0) { R.crashes++; R.crashT = 5; say({ name: R.F.name, col: R.F.col }, pick(CRASH10), 2.2); }
    R.crashT -= dt;
    if (!R.mid && R.t < R.t0 * 0.55) { R.mid = true; say({ name: R.F.name, col: R.F.col }, R.F.m, 2.8); }
    if (HR.chase && !R.chase) { R.chase = true; setTimeout(() => G10.ride && say({ name: R.F.name, col: R.F.col }, pick(CHASE10), 2.6), 1500); }
    const d = Math.hypot(car.x - R.tx, car.z - R.tz);
    hud10('ODD RIDE: ' + R.F.name + ' to ' + R.D.name.replace(/ \(.*\)/, '') + '  ' + Math.max(0, Math.ceil(R.t)) + 's  ' + Math.round(d) + 'm');
    if (d < 9 && Math.abs(carSpeed(car)) < 6) { endRide10(true); return; }
    if (R.t <= 0) endRide10(false);
    return;
  }
  if (G10.fare) {
    const f = G10.fare; f.t -= dt; f.lab.position.y = 4.2 + Math.sin(T * 4) * 0.2;
    if ((f.wave -= dt) <= 0) { f.wave = 2.2; rigAct(f.rig, 'wave', 1.2); }
    animRig(f.rig, dt, 0, T);
    const near = !P.onFoot && dist2(car.x, car.z, f.x, f.z) < 8 * 8;
    if (near) f.rig.root.rotation.y = Math.atan2(car.x - f.x, car.z - f.z);
    if (busy || f.t <= 0) { clearFare10(); G10.offerT = 25; return; }
    if (near && Math.abs(carSpeed(car)) < 5) startRide10();
    return;
  }
  if (busy || P.onFoot || HR.chase) return;
  if ((G10.offerT -= dt) <= 0) { G10.offerT = 30 + Math.random() * 15; offerFare10(); }
}

// ---------- 6. completion ----------
function completion10() {
  const parts = [];
  const add = (have, of) => { if (of > 0) parts.push(Math.min(1, have / of)); };
  add(Math.min(S.story || 0, STORY_LEN), STORY_LEN);
  let races = 0, bon = 0; for (const k in S.raceW) races += S.raceW[k].filter(Boolean).length; for (const k in S.bonusW) bon += S.bonusW[k] ? 1 : 0;
  add(races, 12); add(bon, 4); add(S.cards.length, CARDS.length); add(S.drones.length, DRONES.length); add(S.gags.length, GAGS.length);
  add((S.notes || []).length, 16); add((S.eggs5 || []).length, EGGS5.length); add(Object.keys(S.gigBest || {}).length, Object.keys(GIGS).length);
  add(S10().hidden10.length, HIDDEN10.length); add(Math.min(S.rides10, 10), 10);
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
const _prog10 = progressHTML;
progressHTML = function () {
  S10(); return '<div class="row" style="font-size:1.15em">Overall <b>' + completion10() + '%</b></div>' + _prog10() +
    '<div class="row">Hidden rides <b>' + S.hidden10.length + ' / ' + HIDDEN10.length + '</b> • Odd Rides <b>' + S.rides10 + '</b> (best streak ' + S.bestStreak10 + ')</div>' +
    '<div class="row">Rides hitched <b>' + S.hitch10 + '</b> • Car wash resprays <b>' + (S.wash10 || 0) + '</b></div>';
};

// ---------- hooks ----------
const _ia10 = interactables;
interactables = function () {
  const L = _ia10();
  if (P.onFoot && mode === 'play' && !IN7.room) {
    for (const p of G10.parked) if (dist2(P.x, P.z, p.c.x, p.c.z) < 64) L.push({ x: p.c.x, z: p.c.z, r: 5, label: 'HOP IN: ??? (HIDDEN RIDE)', go: () => claimHidden10(p) });
    if (!(MS && MS.m.isRace) && !(car && dist2(P.x, P.z, car.x, car.z) < 25)) for (const c of TRAFFIC) if (hitchable10(c) && dist2(P.x, P.z, c.x, c.z) < 36) L.push({ x: c.x, z: c.z, r: 5.2, label: 'HITCH A RIDE' + (c.drv8 ? ' (' + c.drv8 + ')' : ''), go: () => hitch10(c) });
  }
  return L;
};
const _uhr10 = updateHR;
updateHR = function (dt) {
  _uhr10(dt);
  if (!G10.built && car && S.cards) { G10.built = true; S10(); buildWashes10(); buildParked10(); }
  if (mode !== 'play') return;
  tickWalkers10(dt);
  if (IN7.room) return;
  tickParked10(dt); tickHeat10(dt); tickWashes10(dt); tickRides10(dt);
};
const _dm10 = drawMinimap;
drawMinimap = function () {
  _dm10(); if (IN7.room) return;
  const px = px10(), pz = pz10(), W = mini.width, sc = 1.3;
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  const H = G10.heat;
  if (HR.chase && H.on && H.unseen > 1.5) { mg.strokeStyle = (performance.now() / 300 | 0) % 2 ? '#ff4040' : '#4060ff'; mg.lineWidth = 2; mg.setLineDash([5, 4]); mg.beginPath(); mg.arc(H.lx - px, H.lz - pz, 60, 0, 6.283); mg.stroke(); mg.setLineDash([]); }
  const dot = (x, z, c, r) => { mg.fillStyle = c; mg.beginPath(); mg.arc(x - px, z - pz, r, 0, 6.283); mg.fill(); };
  for (const w of G10.washes) dot(w.W.x, w.W.z, '#9fd8ff', 3.2);
  if (G10.fare) dot(G10.fare.x, G10.fare.z, '#5ff0ff', 5);
  if (G10.ride) dot(G10.ride.tx, G10.ride.tz, '#5ff0ff', 6.5);
  mg.restore();
};
window.__oj10 = { G10, HIDDEN10, FARES10, WASH10, hitch10, claimHidden10, offerFare10, startRide10, endRide10, washCar10, completion10, takeCar10, exit: () => { if (!P.onFoot) exitCar(); }, repair: () => repairCar(), get car() { return car; } };
