// ===== levels4.js (pass 6): Chapter 4 "LID NIGHT", the climax across both domes. Leads rotate: Zeke, Will, Erin. =====
// New mission types: zone hold (explain the antennas), barrage dodge (RED LINE paint balloons), smash quota,
// growing target, rising argument meter with snack-stop rings, demolition derby, and a multi-phase finale.
VEH.lidlifter = { name: "Glenn's Lid Lifter", col: 0xd8b840, max: 30, acc: 16, grip: 6.8, mass: 2.2, price: -1, mesh: 'van', blurb: 'Raises the lid. Temporarily.' };
VEH.limo = { name: 'The Comeback Limo', col: 0x22305a, max: 34, acc: 18, grip: 7, mass: 1.8, price: -1, mesh: 'yukon', blurb: 'It always comes back. So do the parking tickets.' };
const L4RED = M(0xd02030);
const ROT4 = ['zeke', 'zeke', 'will', 'will', 'erin', 'erin', 'zeke', 'will'];
const STAR4 = () => ROT4[Math.min(7, Math.max(0, (S.story || 0) - 24))];
const OUT4 = {
  zeke: [{ name: 'Default (Patch Yellow)', price: 0, top: 0xf0c830, bot: 0x2a3a5a }, { name: 'Department of Explaining Hoodie', price: 180, top: 0x2a2a3a, bot: 0x2a2a3a, tag: 'EXPLAINING' }, { name: 'Lid Night Hazmat', price: 220, top: 0xf0e040, bot: 0xf0e040, tag: 'NOT A LID' }, { name: 'Hotfix Tux', price: 300, top: 0x111111, bot: 0x111111, vest: 0xffffff, tag: 'v1.0' }],
  will: [{ name: 'Default (Lantern Teal)', price: 0, top: 0x38c4b0, bot: 0x3a3a48 }, { name: 'Selfie Stick Bomber', price: 180, top: 0x6a4a2a, bot: 0x2a2a3a, tag: 'LIVE' }, { name: 'Lid Night Lantern Vest', price: 220, top: 0x38c4b0, bot: 0x2a2a3a, vest: 0xffc040, tag: 'RELIGHT' }, { name: 'Louie Dad Shirt', price: 300, top: 0xe8a040, bot: 0x3a6a8a, tag: 'GOOD BOY' }],
  erin: [{ name: 'Default (Garden Purple)', price: 0, top: 0x9070d0, bot: 0xf8dcb0 }, { name: 'Mediator Blazer', price: 180, top: 0x2a3a5a, bot: 0x2a2a3a, vest: 0xf0f0f0, tag: 'BOTH SIDES' }, { name: 'Lid Night Raincoat', price: 220, top: 0xffd040, bot: 0x3a3a48, tag: 'NICE AND STEADY' }, { name: 'Final Boss HR', price: 300, top: 0x111111, bot: 0x111111, tag: 'HR' }],
};
const L4_CARDS = [
  { x: 14, z: 46, title: 'BETWEEN THE DOMES', text: 'Ten meters of countryside between two lids. Cheapest rent in the valley. You can hear Byron in your teeth.' },
  { x: 168, z: 176, title: "KING BIBI'S GATE", text: 'I ALWAYS COME BACK, says the gate. The gate has never left.' },
  { x: -150, z: 178, title: "GLENN'S SOUTH GATE", text: 'ALSO TEMPORARY. Installed Day 3. Inspected never. The goose lives on top.' },
  { x: 250, z: 196, title: 'IRON DOME (WHAT IS LEFT)', text: 'A ring of struts on the hillside. It was temporary. Even here.' },
  { x: 236, z: -70, title: 'THE SCREWDRIVER PODCAST', text: 'Episode 312: "You bought a lantern? With WHAT money?" Completely screwed. Next caller.' },
  { x: -20, z: -50, title: 'THREE HOURS. NO EDITS.', text: "Byron Pains has been live for forty hours. He has not stood up. He is forty feet tall. Sitting." },
  { x: 222, z: 128, title: 'LID NIGHT', text: 'The night both domes tried to close at once. Every town has the right to a lid. Not every lid has the right to a town.' },
];
const L4_DRONES = [[0, 30], [24, -40], [-120, 180], [60, 205], [200, 205], [300, 150], [-280, -120], [120, -150]];
const L4_GAGS = [
  { x: 4, z: 52, name: 'Rent a tent between the domes', run: () => talk([[{ name: 'LANDLORD', col: '#ddd' }, 'Ten bucks a night. Byron is free. You cannot turn him off.'], [LV().star, 'Is that a goose in the tent?'], [{ name: 'LANDLORD', col: '#ddd' }, 'That is your roommate.']]) },
  { x: 176, z: 182, name: "Knock on King Bibi's gate", run: () => talk([['bibi', 'Who is it?'], [LV().star, 'Odd jobs.'], ['bibi', 'I always come back. Come back later.']]) },
  { x: -146, z: 172, name: "Read Glenn's gate inspection", run: () => talk([[LV().star, '"Inspected: TEMPORARILY." Signed: Glenn. Witnessed: Glenn. Approved: the goose.']]) },
  { x: 16, z: -56, name: "Unplug Byron's mic", run: () => { tone(220, 0.4, 'sawtooth', 0.12); talk([['byron', '...'], ['byron', 'IDIOT. That was the backup mic. I have NINE.']]); } },
  { x: 246, z: -56, name: "Read Bobby's whiteboard", run: () => talk([[LV().star, 'A whiteboard: THE WHOLE VALLEY: COMPLETELY SCREWED. Under it: GLENN: VERY SCREWED. BIBI: SCREWED BUT COMES BACK.']]) },
  { x: 262, z: 236, name: 'Stare into the Iron Dome crater', run: () => { for (let i = 0; i < 4; i++) tone(90 - i * 6, 0.5, 'sine', 0.12, i * 0.25); talk([[{ name: 'THE FEED', col: '#ff2aa8' }, 'Every town has the right to a lid.'], [LV().star, "That's Zeke's line."], [{ name: 'THE FEED', col: '#ff2aa8' }, 'Everything is our line eventually.']]); } },
];
const _bc4 = buildCollectibles;
buildCollectibles = function () {
  _bc4();
  L4_DRONES.forEach(pt => freeNear(pt)); L4_CARDS.forEach(freeObj); L4_GAGS.forEach(freeObj);
  L4_DRONES.forEach(([x, z], i) => { const m = droneMesh(); m.position.set(x, 2.2, z); world.add(m); addOutlines(m, true); DRONES.push({ lvl: 4, i: 400 + i, x, z, mesh: m, dead: false, vy: 0 }); });
  L4_CARDS.forEach((c, i) => { const g = new THREE.Group(); const f = signMesh([c.title], 1.4, 2, { bg: '#ffd866', w: 256, h: 360, size: 30 }); g.add(f); g.position.set(c.x, 1.8, c.z); world.add(g); CARDS.push({ lvl: 4, ...c, i: 400 + i, mesh: g }); });
  L4_GAGS.forEach((g2, i) => { const s = labelSprite('★ GAG', '#ff88cc', 4); s.position.set(g2.x, 4.2, g2.z); world.add(s); GAGS.push({ lvl: 4, ...g2, i: 400 + i, mesh: s }); });
};
// ---- helpers for the new mission types ----
function l4Pole(x, z, col, lines) { const g = new THREE.Group(); g.position.set(x, 0, z); cyl(0.25, 9, 0x555566, 0, 4.5, 0, g); const d = cyl(1.4, 0.3, col, 0, 9.2, 0.4, g); d.rotation.x = 1.1; sph(0.4, 0xff2aa8, 0, 9.6, 0.8, g, { emissive: 0xff2aa8, emissiveIntensity: 1.2 }); if (lines) { const s = signMesh(lines, 3, 0.9, { bg: '#ff2aa8', fg: '#fff' }); s.position.set(0, 3, 0.3); g.add(s); } world.add(g); addOutlines(g, true); return g; }
function l4Sign(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); cyl(0.06, 1.1, 0x6a4a2a, -0.5, 0.55, 0, g); cyl(0.06, 1.1, 0x6a4a2a, 0.5, 0.55, 0, g); const s = signMesh(['RE-ELECT GLENN', '(TEMPORARILY)'], 1.6, 0.9, { bg: '#cbb4ec', fg: '#222' }); s.position.set(0, 1.2, 0.04); g.add(s); world.add(g); return g; }
function l4Ring(x, z, col, label) { const g = new THREE.Group(); g.position.set(x, 0, z); const m = new THREE.Mesh(new THREE.TorusGeometry(4, 0.4, 6, 24), new THREE.MeshBasicMaterial({ color: col })); m.position.y = 3.5; g.add(m); if (label) { const l = labelSprite(label, '#ffd23a', 4); l.position.y = 7.5; g.add(l); } world.add(g); return g; }
function l4Keep(M, o) { (M.d.keep = M.d.keep || []).push(o); return o; }
function l4Clean(M) { (M.d.keep || []).forEach(o => { if (o.mesh) world.remove(o.mesh); else world.remove(o); }); M.d.keep = []; }
const ANTENNAS = [[-60, -45], [-160, 45], [-260, -45], [-110, 90]];
const MSNACKS = [[-110, 16, 'GAS-N-GO'], [-192, 13, "JUNE'S"], [120, 132, "PAPPY'S"], [300, 10, "HANK'S"], [220, 15, 'FLOW PROS']];
const REMOTES = [[-200, -60], [-80, 70], [30, -20], [150, 60], [260, -80], [120, -120]];
const L4 = [
  { id: 'explain', title: 'The Department of Explaining', giver: 'glenn', time: 150, reward: 160,
    intro: [['glenn', 'Zeke. Pink antennas popped up overnight. They broadcast The Feed under MY dome.'], ['glenn', 'They keep saying "every town has the right to a lid." That is your line. Explain them away.'], ['zeke', 'Park under each one. Nine screens of explaining. They will fall over from boredom.']],
    outro: [['zeke', 'Four antennas explained. One of them cried.'], ['glenn', 'I will be taking credit for this. Temporarily. Forever.'], ['hal', 'Breaking: four antennas down in Mistake Bay. Witnesses say a man talked at them until they fell over.']],
    obj: M => 'Stop under each Feed antenna until it is EXPLAINED: ' + M.d.n + ' / 4',
    setup: M => { M.d.n = 0; M.d.hold = 0; M.d.a = ANTENNAS.map(([x, z]) => { const pt = [x, z]; freeNear(pt, 1.5); const g = l4Keep(M, l4Pole(pt[0], pt[1], 0xff2aa8, ['THE FEED', 'NOW ON A LID NEAR YOU'])); beacon(pt[0], pt[1], 0xff2aa8, 5); return { x: pt[0], z: pt[1], g, done: false, fall: 0 }; }); ensureInCar(); },
    update: (M, dt) => { let b = null, bd = 1e9; for (const a of M.d.a) { if (a.done) { if (a.fall < 1.5) { a.fall += dt; a.g.rotation.z = Math.min(Math.PI / 2, a.fall * 1.6); } continue; } const d = dist2(a.x, a.z, P.onFoot ? P.x : car.x, P.onFoot ? P.z : car.z); if (d < bd) { bd = d; b = a; } }
      if (!b) return 'win'; M.target = [b.x, b.z]; const sp = P.onFoot ? 0 : Math.abs(carSpeed(car)) * 2.237;
      if (inside(b.x, b.z, 7) && sp < 9) { M.d.hold += dt; meter(M.d.hold / 3 * 100, 'EXPLAINING...'); if (M.d.hold > 0.6 && Math.random() < dt * 1.5) say('zeke', pick(['So technically, a lid is a roof that gave up.', 'Let me share my screen. All nine.', 'Citation needed. Citation provided. Citation explained.', 'Okay but have you considered: no.']), 1.6);
        if (M.d.hold >= 3) { b.done = true; M.d.n++; M.d.hold = 0; SFX.win(); shake(0.4); chaos(10); toast('EXPLAINED! ' + M.d.n + '/4', 1); } }
      else { M.d.hold = Math.max(0, M.d.hold - dt * 2); meter(M.d.hold / 3 * 100, sp >= 9 ? 'SLOW DOWN TO EXPLAIN' : 'GET UNDER THE ANTENNA'); }
      if (M.d.n >= 4) return 'win'; },
    cleanup: M => l4Clean(M) },
  { id: 'redline', title: 'RED LINE (Iron Dome Test)', giver: 'bibi', time: 110, reward: 180,
    intro: [['bibi', 'You. Zeke. I am testing my Iron Dome. It is temporary. Like Glenn.'], ['bibi', 'Drive the Lantern Bypass from my south gate to his. My people will throw RED LINE paint balloons.'], ['zeke', 'At me?'], ['bibi', 'At the line. You are on the line. That is a red line. Next question.']],
    outro: [['bibi', 'Six hits would have been a red line. You did not cross it. I will draw a new one.'], ['zeke', 'My hatchback is pink now.'], ['bibi', 'I always come back. So does paint.']],
    obj: M => (M.d.started ? "Reach Glenn's South Gate! Paint hits: " : "Go to King Bibi's south gate to start. Hits: ") + M.d.hits + ' / 6',
    setup: M => { M.d.hits = 0; M.d.started = false; M.d.balls = []; M.d.t = 0; beacon(170, 192, 0xd02030, 6); ensureInCar(); },
    update: (M, dt) => {
      if (!M.d.started) { M.target = [170, 192]; if (inside(170, 192, 9)) { M.d.started = true; clearBeacons(); beacon(-160, 172, 0xd02030, 7); say('bibi', 'RED LINE. GO.', 1.5); } return; }
      M.target = [-160, 172]; M.d.t -= dt; const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
      if (M.d.t <= 0) { M.d.t = 0.75; const lead = P.onFoot ? 0 : 1.3; const tx = px + (P.onFoot ? 0 : car.vx * lead) + rand(-4, 4), tz = pz + (P.onFoot ? 0 : car.vz * lead) + rand(-4, 4);
        const sh = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.4, 16), new THREE.MeshBasicMaterial({ color: 0xd02030, transparent: true, opacity: 0.7 })); sh.rotation.x = -Math.PI / 2; sh.position.set(tx, 0.06, tz); world.add(sh);
        const bl = new THREE.Mesh(geoSph, L4RED); bl.scale.setScalar(1.6); bl.position.set(tx, 30, tz); world.add(bl); M.d.balls.push({ sh, bl, x: tx, z: tz, t: 1.4 }); l4Keep(M, sh); l4Keep(M, bl); }
      for (const b of M.d.balls) { if (b.t <= 0) continue; b.t -= dt; b.bl.position.y = Math.max(0, 30 * (b.t / 1.4)); if (b.t <= 0) { b.bl.visible = false; b.sh.scale.setScalar(1.8); noise(0.15, 0.25, 600);
        if (Math.hypot(px - b.x, pz - b.z) < 3.6) { M.d.hits++; SFX.bonk(); shake(0.5); toast('SPLAT! RED LINE ' + M.d.hits + '/6', 0.9); if (!P.onFoot) damageCar(4); if (M.d.hits === 3) say('bibi', 'That is three red lines. Three is fine. Three is a coalition.', 2); } } }
      meter(100 - M.d.hits / 6 * 100, 'PAINT LEFT BEFORE THE RED LINE');
      if (M.d.hits >= 6) return 'You crossed the red line. Six times. King Bibi draws a new one and laughs.'; if (inside(-160, 172, 9)) return 'win'; },
    cleanup: M => l4Clean(M) },
  { id: 'audit', title: 'Audit the Campaign', giver: 'bobby', time: 100, reward: 190,
    intro: [['bobby', 'READ ME GLENN\'S TRANSACTIONS. Campaign signs: forty grand. In a dome. With one voter. Him.'], ['bobby', 'Audit them. With your bumper. Fifteen signs.'], ['will', 'Is that legal?'], ['bobby', 'Is anything? SPREADSHEET. NOW.']],
    outro: [['bobby', 'Fifteen signs. Completely screwed. Next caller.'], ['glenn', 'Who is knocking over my signs?!'], ['will', 'Auditors.'], ['glenn', '...Temporarily?']],
    obj: M => 'Smash Re-Elect Glenn signs: ' + M.d.n + ' / 15',
    setup: M => { M.d.n = 0; const nodes = RG.nodes.filter(nd => nd.x < -50 && nd.x > -290 && Math.abs(nd.z) < 120); M.d.s = []; for (let i = 0; i < 15; i++) { const nd = nodes[(i * 5 + 2) % nodes.length]; const a = i * 2.1; const pt = [nd.x + Math.cos(a) * 9, nd.z + Math.sin(a) * 9]; freeNear(pt, 1); const g = l4Keep(M, l4Sign(pt[0], pt[1])); g.rotation.y = a; M.d.s.push({ x: pt[0], z: pt[1], g, done: false, fly: 0 }); } ensureInCar(); },
    update: (M, dt) => { const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, sp = P.onFoot ? 0 : Math.hypot(car.vx, car.vz); let b = null, bd = 1e9;
      for (const s of M.d.s) { if (s.done) { if (s.fly > 0) { s.fly -= dt; s.g.position.y += dt * 6; s.g.rotation.x += dt * 10; if (s.fly <= 0) s.g.visible = false; } continue; }
        const d = Math.hypot(px - s.x, pz - s.z); const kick = P.onFoot && P.kickT > 0.25 && d < 2.4;
        if ((sp > 4 && d < 2.4) || kick) { s.done = true; s.fly = 1.2; M.d.n++; SFX.bonk(); chaos(7); spawnCoins(s.x, s.z, 1); toast('AUDITED ' + M.d.n + '/15', 0.6); if (M.d.n % 5 === 0) say('glenn', pick(['MY SIGNS!', 'Those were temporary!', 'I will be re-elected out of SPITE.']), 1.6); }
        else if (d < bd) { bd = d; b = s; } }
      if (b) M.target = [b.x, b.z]; if (M.d.n >= 15) return 'win'; },
    cleanup: M => l4Clean(M) },
  { id: 'fortyfeet', title: 'Forty Feet Tall', giver: 'byron', time: 0, reward: 200,
    intro: [['byron', 'Kyron Strains is driving a float of himself to Channel Six. It gets bigger every time somebody agrees with him.'], ['byron', 'That is MY bit. Deflate him. Ram the float. Four times.'], ['will', 'You want me to pop a man.'], ['byron', 'A float of a man. IDIOT. Go.']],
    outro: [['byron', 'Deflated. Ratio\'d. I am forty feet tall again.'], [{ name: 'KYRON STRAINS', col: '#8a8a9a' }, 'Stale. Unfit. I will be back. Low value.'], ['hal', 'A large inflatable man has popped over the Lantern Bypass. Nigel?'], ['nigel', 'I saw it, Hal. I will never be the same.']],
    obj: M => 'Ram Kyron\'s float before it reaches Channel Six! Hits: ' + M.d.hits + ' / 4  (size ' + M.d.size.toFixed(1) + 'x)',
    setup: M => { const c = makeCar('van', 270, 110, -Math.PI / 2, 0x8a8a9a); c.path = [[170, 110], [170, 170], [170, 210], [20, 210], [-160, 210], [-160, 150], [-160, 90], [-160, 0], [-160, -90], [-215, -90], [-215, -110]]; c.pi = 0; M.d.t = c; M.d.hits = 0; M.d.size = 1; M.d.cool = 0; M.d.grow = 3;
      const head = new THREE.Group(); box(1.8, 2.2, 1.2, 0x3a3a4a, 0, -1.6, 0, head); box(0.5, 1.8, 0.5, 0x3a3a4a, -1.3, -1.2, 0, head).rotation.z = 0.6; box(0.5, 1.8, 0.5, 0x3a3a4a, 1.3, -1.2, 0, head).rotation.z = -0.6; box(2.4, 2.4, 2.4, 0xe8b890, 0, 1.2, 0, head); box(2.5, 0.6, 2.5, 0x3a2a1a, 0, 2.5, 0, head); box(0.4, 0.4, 0.1, 0x111111, -0.5, 1.5, 1.22, head); box(0.4, 0.4, 0.1, 0x111111, 0.5, 1.5, 1.22, head); box(1.2, 0.2, 0.1, 0x5a2020, 0, 0.7, 1.22, head); head.position.y = 4.6; head.scale.setScalar(1.4); c.mesh.add(head); M.d.head = head;
      const lb = labelSprite('KYRON STRAINS (STALE & UNFIT)', '#c0c0d0', 6); lb.position.y = 7; c.mesh.add(lb); ensureInCar(); },
    update: (M, dt) => { const c = M.d.t; M.d.cool -= dt; M.d.grow -= dt; if (M.d.grow <= 0 && M.d.size < 2.4) { M.d.grow = 6; M.d.size += 0.25; M.d.head.scale.setScalar(1.4 * M.d.size); say({ name: 'KYRON STRAINS', col: '#8a8a9a' }, pick(['Someone agreed with me. Growing.', 'Low value. Idiot. Next.', 'I am FORTY-ONE feet tall.']), 1.6); }
      const arrived = followPath(c, dt, 17 - M.d.size * 2, false); M.target = [c.x, c.z];
      if (!P.onFoot) { const imp = carCarCollide(car, c); if (imp > 2.5 && M.d.cool < 0) { M.d.cool = 0.7; M.d.hits++; M.d.size = Math.max(0.6, M.d.size - 0.45); M.d.head.scale.setScalar(1.4 * M.d.size); SFX.crash(); shake(0.5); noise(0.3, 0.3, 2400); toast('DEFLATE! ' + M.d.hits + '/4', 0.8); } }
      meter(M.d.hits / 4 * 100, 'DEFLATION'); if (M.d.hits >= 4) { boomAt(c.x, c.z, false); return 'win'; } if (arrived) return 'Kyron made it to Channel Six. He is forty-two feet tall now and has a podcast about you.'; },
    cleanup: M => cleanupCar(M) },
  { id: 'mediate', title: 'Mediation', giver: 'todd', time: 170, reward: 210,
    intro: [['todd', 'Erin. Mayor Glenn and King Bibi want to meet. Neutral ground. Between the domes.'], ['todd', 'They are in your back seat. Already. I put them there. Sorry.'], ['erin', 'Three snack stops first. Nobody negotiates hungry. Then the table.'], ['glenn', 'My dome is bigger.'], ['bibi', 'Mine comes back.']],
    outro: [['erin', 'Okay. Name, dome, one thing you like about the other dome.'], ['glenn', '...His gate is shiny.'], ['bibi', 'His goose is... persistent.'], ['erin', 'Growth.'], ['todd', 'I wrote it up. Under OUTCOME I put "snacks."']],
    obj: M => M.d.stops < 3 ? 'Snack stops (drive through): ' + M.d.stops + ' / 3. Keep the argument down!' : 'Get them to the neutral table between the domes!',
    setup: M => { M.d.arg = 20; M.d.stops = 0; M.d.bark = 3; M.d.r = MSNACKS.map(([x, z, n]) => { const pt = [x, z + 8]; return { x: pt[0], z: pt[1], g: l4Keep(M, l4Ring(pt[0], pt[1], 0x7ad850, 'SNACK STOP: ' + n)), used: false }; }); M.d.table = l4Keep(M, (() => { const g = new THREE.Group(); g.position.set(12, 0, 30); box(3, 0.15, 1.6, 0x8a6a4a, 0, 1, 0, g); [-1.3, 1.3].forEach(x => box(0.15, 1, 0.15, 0x5a3a20, x, 0.5, 0, g)); const s = signMesh(['NEUTRAL TABLE', 'NO DOMES BEYOND THIS POINT'], 3, 0.8, { bg: '#fff', fg: '#222' }); s.position.set(0, 2.3, 0); g.add(s); world.add(g); return g; })()); ensureInCar(); },
    update: (M, dt) => { M.d.arg += dt * 1.6 + (car.lastImp > 3 ? car.lastImp * 1.5 : 0) + (Math.abs(carSpeed(car)) > 26 ? dt * 2 : 0); M.d.bark -= dt;
      if (M.d.bark <= 0) { M.d.bark = 4.5; const lines = [['glenn', 'My dome has a goose. A REAL goose.'], ['bibi', 'My dome has a gate that says I ALWAYS COME BACK.'], ['glenn', 'Temporarily, you mean.'], ['bibi', 'That is a red line, Glenn.'], ['glenn', 'Next question!'], ['bibi', 'That is MY line!'], ['glenn', 'Is that lint on your crown?'], ['bibi', 'Is that a dome or a salad bowl?']]; const l = lines[(M.t * 0.22 | 0) % lines.length]; say(l[0], l[1], 2.2); }
      let b = null, bd = 1e9; for (const r of M.d.r) { if (r.used) continue; r.g.children[0].rotation.y += dt * 2; if (inside(r.x, r.z, 6)) { r.used = true; r.g.visible = false; M.d.stops++; M.d.arg = Math.max(0, M.d.arg - 40); SFX.coin(); say(pick(['glenn', 'bibi']), pick(['...Mm. Pretzels.', 'Fine. That is a good snack.', 'I will allow this snack.']), 1.6); } const d = dist2(r.x, r.z, car.x, car.z); if (d < bd) { bd = d; b = r; } }
      meter(100 - M.d.arg, 'ARGUMENT (keep it low!)'); if (M.d.arg >= 100) return 'Glenn and King Bibi started a dome war in your back seat. Todd wrote it up.';
      if (M.d.stops < 3) { if (b) M.target = [b.x, b.z]; return; } M.target = [12, 30]; if (inside(12, 30, 7) && Math.abs(carSpeed(car)) < 5) return 'win'; },
    cleanup: M => l4Clean(M) },
  { id: 'hungry', title: 'The Feed Is Hungry', giver: 'bottie', time: 150, reward: 230,
    intro: [['bottie', 'ALERT. THE FEED HIJACKED EVERY TV REMOTE IN BOTH DOMES. NOBODY CAN CHANGE THE CHANNEL.'], ['bottie', 'COLLECT SIX REMOTES. ALSO: THE FEED TOLD TODD YOU ARE THE BAD GUY.'], ['erin', 'Of course it did.'], ['todd', 'I am chasing you now. The TV said so. Sorry.']],
    outro: [['bottie', 'REMOTES RECOVERED. CHANNEL CHANGED. TO CHANNEL SIX.'], ['hal', 'Welcome back, everyone. You were watching The Feed for nine hours.'], ['nigel', 'I am still watching it, Hal. In my heart.']],
    obj: M => 'Grab the hijacked remotes (and survive Todd): ' + M.d.n + ' / 6',
    setup: M => { M.d.n = 0; M.d.it = REMOTES.map(([x, z]) => { const pt = [x, z]; freeNear(pt, 1.5); const g = new THREE.Group(); box(0.5, 1.6, 0.25, 0x222222, 0, 1.4, 0, g); sph(0.12, 0xff2aa8, 0, 2, 0.14, g, { emissive: 0xff2aa8, emissiveIntensity: 1.5 }); g.position.set(pt[0], 0, pt[1]); world.add(g); l4Keep(M, g); beacon(pt[0], pt[1], 0xff2aa8, 3); return { x: pt[0], z: pt[1], g, got: false }; }); ensureInCar(); HR.v = 100; startChase(); chaos(70); chaos(130); },
    update: (M, dt) => { if (!HR.chase) { HR.v = 100; startChase(); } let b = null, bd = 1e9; for (const r of M.d.it) { if (r.got) continue; r.g.rotation.y += dt * 3; if (inside(r.x, r.z, 5)) { r.got = true; r.g.visible = false; M.d.n++; SFX.coin(); toast('REMOTE ' + M.d.n + '/6', 0.8); say({ name: 'THE FEED', col: '#ff2aa8' }, pick(["Don't change the channel. You never do.", 'We were just getting to the good part.', 'Like and subscribe. Or else. Mostly.']), 1.6); } const d = dist2(r.x, r.z, car.x, car.z); if (d < bd) { bd = d; b = r; } } if (b) M.target = [b.x, b.z]; if (M.d.n >= 6) return 'win'; },
    cleanup: M => { l4Clean(M); if (HR.chase) endChase(false); } },
  { id: 'hasbarahour', title: 'HASBARA HOUR (Derby)', giver: 'marcus', time: 120, reward: 250,
    intro: [['marcus', 'Bro. Byron\'s fans got the narrative installed. They think YOU are the bad guy.'], ['marcus', 'They are waiting at the Iron Dome ruins. In cars. Wreck three. It is a derby, bro.'], ['zeke', 'Who installed the narrative?'], ['marcus', 'Somebody with a desk and three screens. Not naming names. Will.']],
    outro: [['marcus', 'Three wrecks. Narrative uninstalled.'], ['will', 'I only used the desk ONCE.'], ['erin', 'Will.'], ['will', 'Twice.']],
    obj: M => M.d.on ? 'Wreck Byron\'s fans: ' + M.d.n + ' / 3' : 'Get to the Iron Dome ruins arena',
    setup: M => { M.d.n = 0; M.d.on = false; M.d.cars = []; beacon(252, 226, 0xffd23a, 10); ensureInCar(); },
    update: (M, dt) => {
      if (!M.d.on) { M.target = [252, 226]; if (inside(252, 226, 22)) { M.d.on = true; clearBeacons(); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28; const c = makeCar('traffic', 252 + Math.cos(a) * 26, 226 + Math.sin(a) * 26, a + Math.PI, 0xc09030); const lb = labelSprite('BYRON FAN', '#c09030', 4); lb.position.y = 4; c.mesh.add(lb); M.d.cars.push(c); } say({ name: 'BYRON FAN', col: '#c09030' }, 'IDIOT! RATIO! GET HIM!', 2); } return; }
      let alive = null; for (const c of M.d.cars) { if (c.dead5) continue; alive = c; aiDrive(c, car.x, car.z, 19, dt); const imp = carCarCollide(car, c); if (imp > 3) { damageCar(imp * 0.8); if (Math.random() < 0.3) say({ name: 'BYRON FAN', col: '#c09030' }, pick(['Three hours! No edits!', 'Low value driver!', 'Hour forty! FOR BYRON!']), 1.2); } }
      M.d.n = M.d.cars.filter(c => c.dead5).length; if (alive) M.target = [alive.x, alive.z]; meter(M.d.n / 3 * 100, 'WRECKED'); if (M.d.n >= 3) return 'win'; },
    cleanup: M => { M.d.cars.forEach(c => { if (!c.dead5) world.remove(c.mesh); }); } },
  { id: 'lidnight', title: 'FINALE: Lid Night', giver: 'erin', time: 300, reward: 600, finale: true, night: 21, unlock: 'limo',
    intro: [['erin', 'Will. The Feed got into both domes. Glenn and King Bibi are sealing the gates. Tonight.'], ['will', 'Every town has the right to a lid?'], ['zeke', 'THAT IS MY LINE. Pick me up. I can explain it backwards.'], ['erin', 'Grab Zeke, then the Seep. Ram the broadcast van off the air. Then the gate, before the lids drop.'], ['todd', 'I have been told to arrest whoever saves the day. Sorry in advance. Five stars.']],
    outro: [['zeke', 'Every town has the right to a lid. Not a lid on the town.'], ['glenn', 'The gates stay open. Temporarily. Permanently.'], ['bibi', 'I always come back. To the table. Apparently.'], ['bobby', 'Damages tonight: both domes, completely screwed. Next caller.'], ['byron', 'Forty hours. No edits. That was the best episode.'], ['hal', 'Good evening. Both domes stayed open tonight.'], ['nigel', 'Did anybody learn anything, Hal?'], ['hal', 'Nobody learned anything, Nigel. But the gates are open.'], ['nigel', 'LID NIGHT. FOR BOTH DOMES.']],
    obj: M => ['Pick up Zeke at his garage', 'Get to the Seep (the Feed is broadcasting!)', 'Ram The Feed broadcast van off the air!', 'Get to the gate between the domes before the lids drop!'][M.d.ph],
    setup: M => { M.d.ph = 0; beacon(-215, -12, 0xffd23a, 5); ensureInCar(); news('LID NIGHT: both domes begin sealing. Mayor Glenn: "Temporarily." King Bibi: "I always come back." The Feed: "Stay inside."'); },
    update: (M, dt) => {
      if (M.d.ph === 0) { M.target = [-215, -12]; if (inside(-215, -12, 9)) { M.d.ph = 1; clearBeacons(); beacon(230, 136, 0xff2aa8, 6); say('zeke', 'Shotgun. I brought the binder.', 2); HR.v = 100; startChase(); chaos(70); chaos(130); chaos(190); } return; }
      if (!HR.chase) { HR.v = 100; startChase(); }
      if (M.d.ph === 1) { M.target = [230, 136]; if (inside(230, 136, 12)) { M.d.ph = 2; clearBeacons(); wreckSetup(M, 'van', [[230, 110], [270, 110], [270, 0], [170, 0], [170, 110], [230, 110], [270, 110], [270, -110], [170, -110], [170, 0], [270, 0]], 19, true); M.d.t.mesh.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === VEH.van.col) { o.material = o.material.clone(); o.material.color.setHex(0xff2aa8); } }); say({ name: 'THE FEED', col: '#ff2aa8' }, 'Good evening, Will. Every town has the right to a lid.', 2.4); } return; }
      if (M.d.ph === 2) { const r = wreckUpdate(M, dt); if (r === 'win') { boomAt(M.d.t.x, M.d.t.z, true); cleanupCar(M); M.d.ph = 3; beacon(12, 0, 0xffd23a, 7); say({ name: 'THE FEED', col: '#ff2aa8' }, '...We will be right back after these messages. Forever.', 2.4); news('THE FEED IS OFF THE AIR. Viewers report seeing the sky for the first time in nine hours.'); } else if (typeof r === 'string') { M.d.t.pi = 0; } return; }
      M.target = [12, 0]; if (inside(12, 0, 9)) return 'win'; },
    cleanup: M => { cleanupCar(M); if (HR.chase) endChase(false); } },
];

Object.assign(NEWS, { explain: 'Four pink antennas fall over in Mistake Bay after being "explained." The Department of Explaining claims responsibility. And footnotes.', redline: 'King Bibi\'s Iron Dome test paints the Lantern Bypass red. He has drawn a new line. It is also red.', audit: 'Fifteen Re-Elect Glenn signs audited by bumper. Bobby Screwdriver: "Completely screwed." Glenn: "Temporarily."', fortyfeet: 'A forty-foot inflatable Kyron Strains popped over the bypass. Byron Pains is now forty feet tall again. Sitting.', mediate: 'Mayor Glenn and King Bibi meet at a neutral table between the domes. Outcome: snacks.', hungry: 'Six hijacked remotes recovered. The valley changes the channel for the first time in nine hours.', hasbarahour: 'Three cars wrecked at the Iron Dome ruins. The narrative has been uninstalled. Will denies owning a desk.', lidnight: 'LID NIGHT: both domes stay open. The Feed is off the air. Nobody learned anything. The gates are open.' });
const RACES_L4 = [
  { title: 'Highway Race: Lid to Lid', prize: 260, start: [-160, 150], cps: [[-160, 210], [20, 210], [170, 210], [170, 110], [270, 110], [270, 0], [70, 0], [5, 0], [-60, 0], [-60, 90], [-160, 90], [-160, 150]] },
  { title: 'Highway Race: Dome Hopper', prize: 300, start: [70, 0], cps: [[5, 0], [-60, 0], [-160, 0], [-160, 150], [-160, 210], [170, 210], [170, 110], [70, 110], [70, 0]] },
  { title: 'Highway Race: Countryside Scramble', prize: 360, unlock: 'lidlifter', start: [20, 210], cps: [[170, 210], [170, 110], [270, 110], [270, -110], [170, -110], [170, 0], [70, 0], [5, 0], [-60, 0], [-60, -90], [-260, -90], [-260, 90], [-160, 90], [-160, 210], [20, 210]] },
];
const BONUS_L4 = { title: 'Bonus: Lid Night Sprint (time trial)', prize: 320, time: 80, start: [-160, 150], cps: RACES_L4[0].cps, solo: true };
LEVELS[4] = { n: 4, name: '"Lid Night"', get star() { return STAR4(); }, get starName() { const s = STAR4(); return s[0].toUpperCase() + s.slice(1); }, side: 'Both Domes', home: [12, 20], carSpawn: [12, 6, Math.PI / 2],
  get defCar() { const s = STAR4(); return s === 'zeke' ? 'hatch' : s === 'will' ? LEVELS[2].defCar : 'erinwagon'; }, missions: L4, races: RACES_L4, bonus: BONUS_L4, raceGiver: 'hank', bonusGiver: 'derek', shopGiver: 'marcus', garage: [22, -16],
  cards: L4_CARDS, drones: L4_DRONES, gags: L4_GAGS, get outfits() { return OUT4[STAR4()]; }, rivals: [['cruiser', 29], ['yukon', 28.5], ['van', 28]], cars: ['hatch', 'erinwagon', 'cruiser', 'feedvan', 'partybus', 'cart', 'lidlifter', 'limo'] };
const _sli4 = startLevelIntro;
startLevelIntro = function () { _sli4(); if (S.level === 4) talk([['hal', 'Good evening. Tonight: LID NIGHT.'], ['nigel', 'Is that a holiday?'], ['hal', 'Both domes are talking about closing, Nigel. King Bibi. Mayor Glenn. A pink thing in the Seep.'], ['zeke', 'Every town has the right to a lid. I said that once. I regret it now.'], ['zeke', 'Okay. Yellow ! Let us explain some stuff.']]); };
// lead rotation: swap in place (with the Channel Six bumper) once a chapter 4 mission ends
const _uhr8 = updateHR; updateHR = function (dt) { _uhr8(dt); if (S.level === 4 && !MS && mode === 'play' && typeof LAST_STAR !== 'undefined' && LAST_STAR && LV().star !== LAST_STAR) switchStar(); };
// side gigs never collide with story missions: starting a mission cancels a running gig cleanly
const _stm4 = startMission;
startMission = function (m) { if (GIG.on) { endGig(false); toast('SIDE GIG CANCELLED: story calls', 1.6); } return _stm4(m); };

// ===== pass 6 lore drip: barks, Channel Six ticker and KDOME radio that react to your chaos and the story =====
const L4_BARKS = {
  glenn: ['The lid is a temporary permanent solution.', 'Department of Explaining? I explained it FIRST.', 'Re-elect me. Temporarily.'],
  bibi: ['Lid Night is my night. I always come back for it.', 'That is a red line. They are all red lines.', 'My dome is a coalition of one.'],
  byron: ['Hour forty-one. Still sitting. Still forty feet tall.', 'The Feed stole my format. IDIOT.', 'Ratio the lid.'],
  bobby: ['Lid budget: forty grand. Lid: a tarp. READ IT TO ME.', 'Both domes. Completely screwed. Next caller.'],
  todd: ['I have a form for lids. I do not have a form for TWO lids.', 'If the domes close, who do I give the tickets to?'],
  zeke: ['Every town has the right to a lid. I really wish I had not said that.', 'I can explain the lid. In nine screens.'],
  erin: ['Snacks first. Sealing domes second.', 'Name, dome, one feeling.'],
  will: ['If the lids drop, does the stream still go out?', 'Louie does not like lids.'],
  marcus: ['Bro, lid installation is a plumbing job. I am not doing it.', 'The narrative got installed, bro. Wrong pipe.'],
  bottie: ['LID NIGHT REMIX DROPPING AT MIDNIGHT. IF THERE IS A MIDNIGHT.', 'THE FEED SAMPLED MY BEAT. LAWSUIT.exe'],
  vern: ['Lid Night: zero stars. I cannot see the stars.', 'Between the domes: one star. The star is Byron. Begrudgingly.'],
  june: ['If they lid the domes, who buys my sprouts? The goose?', 'Sprouts do not need a lid. Sprouts need RESPECT.'],
};
const CHAOS_BARKS = {
  todd: ['That is a lot of explosions for a weekday.', 'I am writing you up. In crayon. I ran out of pens on you.'],
  glenn: ['Who is blowing up my dome? That is MY job. Temporarily.'], bibi: ['In MY dome we explode things on schedule.'],
  bobby: ['Every crater is a line item. READ ME THE CRATERS.'], vern: ['Explosion count: four stars. Taste: one.'],
  merv: ['NICE BOOM. DO IT AGAIN. NO. WAIT. YES.'], marcus: ['Bro, that was a gas line. That is a Flow Pros job now.'],
};
function react6() { const b = S.booms || 0, k = S.bonked || 0, p = S.portas || 0, st = T5.star || 0, out = [];
  if (st >= 4) out.push(['CHANNEL SIX TRAFFIC', 'Avoid every road. A ' + st + '-star pursuit is going through all of them.'], ['TODD (LIVE)', 'I am in pursuit. I do not know why. The TV said so. Sorry.']);
  if (b >= 3) out.push(['KDOME NEWS', b + ' explosions today. Mayor Glenn calls them "temporary." King Bibi calls them "a good start."'], ['FLOW PROS', 'Blew up your car? Your pipes are next. Flow Pros: if it is on fire, we are not around.']);
  if (k >= 5) out.push(['KDOME NEWS', k + ' neighbors bonked so far. Neighbors advised to stand behind other neighbors.']);
  if (p >= 1) out.push(['GARY (STAGE DIRECTION)', '(Gary stands next to his tipped office. He says nothing. He knows who did it.)']);
  if (S.story >= 24 && S.story < 32) out.push(['KDOME NEWS', 'LID NIGHT update: both domes are still open. For now. Temporarily.'], ['THE FEED (PIRATE SIGNAL)', 'Every town has the right to a lid. Stay inside. Like and subscribe.'], ['BYRON PAINS', 'Hour forty-one. No edits. The lid is a psyop. By whom? By IDIOTS.']);
  if (S.story >= 32) out.push(['KDOME NEWS', 'Both domes stayed open on Lid Night. Nobody learned anything. Gates remain open.'], ['KING BIBI', 'I came back. Again. You are welcome.']);
  if (S.story >= 16 && S.story < 24) out.push(['KDOME NEWS', 'Block party still on. Bring a dish. Do not bring Byron.']);
  if (!out.length) out.push(['KDOME NEWS', 'A quiet day under the dome. Suspicious. Todd is investigating.']);
  return out; }
const _ra6 = radioAd; radioAd = function () { if (Math.random() < 0.55) { const save = RADIO.slice(); RADIO.length = 0; RADIO.push(...react6()); _ra6(); RADIO.length = 0; RADIO.push(...save); } else _ra6(); };
const _news6 = news; news = function (line) { _news6(line); const tk = document.querySelector('#news .tk'); if (tk) { const r = pick(react6()); tk.textContent += ' • ' + (r[0] + ': ' + r[1]).toUpperCase() + ' • CHAPTER ' + S.level + ' • STORY ' + Math.min(S.story, STORY_LEN) + '/' + STORY_LEN; } };
const _amb6 = ambientCast;
ambientCast = function (dt) { const set = S.level === 4 ? L4_BARKS : null, ch = (S.booms || 0) >= 3 || (T5.star || 0) >= 3 ? CHAOS_BARKS : null; const use = Math.random() < 0.5 ? (ch && Math.random() < 0.5 ? ch : set) : null;
  if (!use) return _amb6(dt); const save0 = {}; for (const k in use) { save0[k] = IDLE_LINES[k]; IDLE_LINES[k] = use[k]; } try { _amb6(dt); } finally { for (const k in save0) IDLE_LINES[k] = save0[k]; } };

