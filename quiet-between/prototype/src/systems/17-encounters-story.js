// ---------------------------------------------------------------- encounters & story
const ENC = [];
function E(def) { ENC.push(def); return def; }
const enc = {};
if (OX) {
// the hatch opens on a man who was busy welding it shut: the first punch of the story lands a few seconds in
enc.knock = E({ id: 'knock', trigger: () => doors.lock && doors.lock.open, cp: { x: 0, z: -2 },
  spawn() { const e = spawnEnemy('bruiser', .3, -6.4, 0); e.wake = .7; e.hp = 26; spark(.3, 1.3, -4.6, 0xffc070, 14, 4); },
  start() { objective('Through the hatch'); hint(`${KEY.atk} strikes · tap it again to chain`, 6); },
  clear() { objective('Aft · into ore hold one'); } });
enc.hold1 = E({ id: 'hold1', trigger: () => player.z < -13.2 && !G.cookTalking, cp: { x: 0, z: -10 },
  spawn() { spawnEnemy('bruiser', -2.5, -21.5); spawnEnemy('bruiser', 2.5, -22); spawnEnemy('bruiser', 0, -20); },
  start() { objective('Clear ore hold one');
    say(L('HIJACKER!', 'Cordon! Told you they\'d come in the top.'), 'Outworkers. Rigger suits, cut-down pry bars, and the look of people who planned this.',
      L('DERYA~', 'Ship-wide, so everyone hears it: the Cordon is aboard. Riggers, don\'t be heroes. Commander, don\'t be you.'));
    after(() => hint(`${KEY.sh} near a crate kicks it into them`, 5), 9000); },
  clear() { say(countLine(this.c0, G.count), 'Hands. Clip. Breath. My father checked his line every morning for thirty years. The one morning it mattered, it had been signed off by somebody else.', L('LEDGER', 'Hatch is welded.'), L('QUILL', 'I\'ve got the cutter. Let me, Ledger.'), L('LEDGER', '...Let the boy.'));
    after(weldStart, 9000); } });
// Quill cuts the welded hatch; the hijackers in the galley come out to stop him
enc.weld = E({ id: 'weld', trigger: () => G.weld && G.weld.p > .16, cp: { x: 0, z: -20 },
  spawn() { spawnEnemy('bruiser', -5.6, -16.4).wake = .2; spawnEnemy('bruiser', -4.8, -14.6).wake = .8; spawnEnemy('bruiser', -4.4, -18).wake = 1.4; }, // already through the galley door, into the hold
  start() { galleyDoor.set(true); objective('Cover Quill while he cuts');
    say(L('HIJACKER!', 'The kid\'s cutting the hatch! Stop him!'), L('QUILL', 'Commander!'), L('TENDER', 'Keep cutting. I\'ve got your back.'));
    hint(`They're going for Quill · put yourself between them`, 5); },
  clear() { say(countLine(this.c0, G.count), 'The galley door is open. Somebody in there is crying. Not a rigger.', L('QUILL', 'Still cutting, Commander. Go.'));
    objective('The galley · the Ox\'s crew'); } });
enc.door = E({ id: 'door', trigger: () => doors.hatch1.open && player.z < -25.2, cp: { x: 0, z: -23 },
  spawn() { spawnEnemy('bruiser', 0, -32).wake = 0; spawnEnemy('bruiser', -.6, -34.5).wake = .5; spawnEnemy('bruiser', .6, -36).wake = 1.2; },
  start() { objective('Hold the pressure door');
    say(L('IDRIS~', 'Three coming up the spine at you. That pressure door is on manual.'), L('IDRIS~', 'If you shut it on someone, they\'ll remember.'));
    hint(`Stand at the panel · ${KEY.use} slams the door`, 7);
    after(() => hint(`${KEY.dg} as they swing = counter · red ring means a swing is coming`, 6), 6000); },
  clear() { say(countLine(this.c0, G.count), L('TENDER', 'Door\'s a weapon. Write that down, Quill.'), L('QUILL', 'Writing it down, Commander.'), L('LEDGER', 'He is actually writing it down.'),
      L('DERYA~', 'Three good riggers under a pressure door. You fight like your posters, Commander.')); objective('Push aft');
    setDoor('press', false); // shut while they talk; it opens on the last word
    let opened = false; const open = () => { if (opened) return; opened = true; G.quillTalked = true; setDoor('press', true); objective('Push aft · ore hold two'); }; after(open, 40000);
    after(() => say(L('QUILL', 'Commander? My mum\'s family are on the Roll. Her grandad, his mother, back to the crossing.'), L('QUILL', 'She\'ll want to know I did this properly.'), L('TENDER', 'You\'re doing it properly. Check your line. Then check it again.'),
      L('QUILL', 'We\'re not on lines, Commander.'), L('TENDER', 'Everyone\'s on a line, Quill. Find out what\'s holding you up before you lean on it.'), L('QUILL', 'I\'m going to remember this one.'), { fn: open }), 3500); } });
enc.hold2 = E({ id: 'hold2', trigger: () => player.z < -30.6 && enc.door.done && G.quillTalked, cp: { x: 0, z: -28.5 }, // Quill gets his last talk before hold two, wherever she finished the door fight,
  spawn() { spawnEnemy('gunner', -3.5, -40.2); spawnEnemy('gunner', 4, -40.5); spawnEnemy('bruiser', -2, -36); spawnEnemy('bruiser', 2.5, -36.5); },
  start() {
    objective('Clear ore hold two');
    if (!G.quillDown) quillScene();
    else hint(`Dodge the shots · ${KEY.dg}`, 4);
    after(() => hint(`Staggered? ${KEY.sh} throws them · ${KEY.atk} finishes them`, 6), 14000);
  },
  clear() { say(countLine(this.c0, G.count), 'Quill is on the floor by the hatch. I don\'t say his name yet. I\'ll say it at the Roll, where it goes.',
      L('LEDGER', 'I\'ll stay with him, Commander.'), L('TENDER', 'Stay with him.'));
    after(() => { say(L('IDRIS~', 'Tender. The hatch aft is welded from the far side. Real weld. Not a kid with a cutter.'), L('SANTOS~', 'There\'s an EVA lock on hold two\'s starboard side. The long way round, over her back.'),
      L('TENDER', 'Outside it is.')); objective('The EVA lock · starboard side of hold two'); G.evaReady = true; }, 2500); } });
// out on the hull: riggers holding the aft lock
enc.hullfight = E({ id: 'hullfight', trigger: () => G.onHull && player.z < -37, cp: { x: 44, z: -33 },
  spawn() { spawnEnemy('bruiser', 44, -46.5).wake = .3; spawnEnemy('bruiser', 46, -48.5).wake = .8; spawnEnemy('gunner', 42.2, -52).wake = 1.2; },
  start() { objective('Riggers on the hull');
    say(L('DERYA~', 'You went outside my ship. Of course you did.'), L('HIJACKER!', 'She\'s on the spine! Mags on!'));
    hint(`Out here a ${KEY.sh} near the edge sends them a long way`, 6); },
  clear() { say(countLine(this.c0, G.count), 'The aft lock. Forty metres of hull behind me and none of it in a hurry.'); objective('The aft lock'); } });
enc.engine = E({ id: 'engine', trigger: () => player.z < -47 && G.evaDone && !G.onHull, cp: { x: 0, z: -44.5 },
  spawn() { spawnEnemy('heavy', 0, -57.5); spawnEnemy('bruiser', -5, -55); spawnEnemy('bruiser', 5, -55.5); spawnEnemy('bruiser', -4, -50.5); spawnEnemy('gunner', 4.5, -57.8); spawnEnemy('bruiser', 3.5, -49.5); },
  start() {
    objective('Engine hall · use the burn console');
    $('fuel').style.display = 'block';
    say(L('SANTOS~', 'Commander, they\'re spinning the engines up. She\'s going to burn right past Meridian.'),
      'Six of them, one of me, and an engine the size of a chapel. I love an engine.',
      L('IDRIS~', 'That\'s a lot of them, Tender.'), L('TENDER', 'That\'s a lot of mass. Different thing.'),
      L('DERYA~', 'Stay away from my engines, Commander. You don\'t know what you\'re touching.'));
    hint(`Reach the console on the right · ${KEY.use}`, 8);
    alarmLight.position.set(0, 6, -52); alarmLight.intensity = 30;
  },
  clear() { say(countLine(this.c0, G.count), L('IDRIS~', 'Bridge is forward. She\'s alone up there.'));
    after(() => { setDoor('hatch3', true); objective('The bridge'); }, 2000); } });
enc.guard = E({ id: 'guard', trigger: () => enc.engine.done && player.z < -60.3, cp: { x: 0, z: -59.6 },
  spawn() { const b = spawnEnemy('heavy', 0, -66.8); b.wake = .4; b.name = 'BRANNAN'; spawnEnemy('bruiser', -2.2, -67.4).wake = 1; },
  start() { objective('Brannan · get to the bridge');
    say(L('BRANNAN!', 'She said nobody gets past. I\'m nobody.'), L('DERYA~', 'Brannan, let her through. ...Brannan!'), L('BRANNAN!', 'No.'), 'Her own people don\'t listen to her either. I know how that goes.'); },
  clear() { say(countLine(this.c0, G.count), L('DERYA~', '...Come up, then, Commander. I\'ve put the kettle on.'), L('DERYA~', 'That\'s a joke. There\'s no kettle.')); objective('The bridge'); } });
enc.bridge = E({ id: 'bridge', trigger: () => enc.guard.done && player.z < -66, cp: { x: 0, z: -63 }, spawn() { }, start() { bridgeScene(); }, clear() { } });
}

// the Ox's cook, hiding in the first corridor: the crew are safe in the galley, and the first time anyone says her name
if (OX) { const ck = humanoid({ kind: 'civ', name: 'OX COOK', suit: 0xd8d2c4, trim: 0x6a5a48, visor: 0x9fd2ff, skin: 0xc48a62, hair: 0x2a2220, hairStyle: 0 }); ck.root.position.set(.95, 0, -8.6); ck.root.rotation.y = -Math.PI / 2;
  blockers.push({ x0: .65, x1: 1.25, z0: -8.9, z1: -8.3 }); let met = false;
  setTimeout(() => TICKS.push(() => { if (met || !enc.knock.done || Math.hypot(player.x - .95, player.z + 8.6) > 2.6) return; met = true; G.cookTalking = true; after(() => { G.cookTalking = false; }, 20000);
    say(L('LEDGER', 'They were welding us out.'), L('TENDER', 'Then they know what a door\'s for.'), L('OX COOK', 'Cordon? Oh, thank the... don\'t hit me, I\'m the cook.'), L('OX COOK', 'They\'ve got the crew in the galley. Nobody\'s hurt. She said nobody gets hurt.'),
      L('TENDER', 'She?'), L('OX COOK', 'The pilot. Karaca. Derya Karaca. She asked us to stay put. She said please.'), 'Hijackers who say please. I check my line.', L('TENDER', 'Stay down. Stay here.'), { fn: () => { G.cookTalking = false; } }); }), 0); }
// ---- Quill's weld: he cuts, she covers him; the galley's crew; the long way round over the hull
function weldStart() { if (G.weld) return; G.weld = { p: 0, on: true, last: -1, spark: 0 }; const q = allies.find(a => a.name === 'QUILL'); if (q) { q.script = true; q.x = 0; q.z = -23.1; q.yaw = Math.PI; }
  objective('Quill\'s weld · 0%'); say(L('QUILL', 'Cutting. Give me a minute, Commander. Maybe two.'), L('QUILL', 'Can I ask? Why don\'t we carry? They might.'), L('TENDER', 'There\'s a wall behind everybody, Quill. And there\'s nothing behind the wall.'), L('QUILL', '...Right. Hands it is.')); }
if (OX) {
  const host = [[-11.9, -13.7], [-12.2, -17.7], [-8.4, -18], [-8.8, -13.4]].map(([x, z], i) => { const h = humanoid({ kind: 'civ', name: 'OX CREW', wear: [0, 4, 8, 2][i], crowd: [5, 6, 13, 10][i], suit: [0xd8d2c4, 0x8a9aa8, 0xb8a888, 0x7a8a7a][i], trim: 0x4a4038, visor: 0x9fd2ff, skin: [0xc48a62, 0xe0b896, 0x8a5a3a, 0xd8a880][i], hairStyle: i % 3 }); h.root.position.set(x, 0, z); h.root.rotation.y = Math.atan2(-10.5 - x, -15.6 - z); return h; });
  const eng = humanoid({ kind: 'civ', name: 'OX ENGINEER', suit: 0x6a7a5a, trim: 0x3a3a2a, visor: 0x9fd2ff, skin: 0xd09a72, hair: 0x6a6a6a, hairStyle: 0 }); eng.root.position.set(-11.6, 0, -15.7); eng.root.rotation.y = Math.PI / 2;
  blockers.push({ x0: -11.9, x1: -11.3, z0: -16, z1: -15.4 });
  USES.push({ id: 'engineer', x: -11.6, z: -15.7, r: 1.9, label: () => `${KEY.use}: the Ox's engineer`, can: () => enc.weld && enc.weld.done && !G.crewFreed, use: () => { G.crewFreed = true; flushStale(0);
    say(L('OX ENGINEER', 'You\'re the Commander. From the posters. You\'re shorter.'), L('TENDER', 'Anyone hurt?'), L('OX ENGINEER', 'Bruised. Insulted. Did the cook get out?'), L('TENDER', 'The cook\'s fine. Go forward to the airlock. My cutter\'s waiting.'),
      L('OX ENGINEER', 'Commander. Listen. They pulled the governor off the main burn. Whatever lights her now lights all of her.'), L('TENDER', 'Understood.'),
      'I file it where I file everything I mean to think about later.', 'The Ox\'s crew file past me, heads down, toward the airlock. One of them touches my sleeve on the way.',
      { fn: () => { for (const h of host) h.root.visible = false; eng.root.visible = false; } });
    objective(G.weld && G.weld.p >= 1 ? 'Back to Quill\'s hatch' : `Quill's weld · ${Math.floor((G.weld ? G.weld.p : 0) * 100)}%`); } });
  setTimeout(() => TICKS.push(dt => {
    // the weld: slower while anyone's close enough to hit him
    const W = G.weld; if (W && W.on && G.phase === 'play') { const q = allies.find(a => a.name === 'QUILL'), threat = q && enemies.some(e => e.alive && Math.hypot(e.x - q.x, e.z - q.z) < 3);
      if (!threat) W.p = Math.min(1, W.p + dt / 38); W.spark -= dt; if (W.spark <= 0 && W.p < 1) { W.spark = .12; spark(rnd(-.4, .4), rnd(.8, 1.9), -23.7, 0xffc46a, 3, 2.5); }
      const pc = Math.floor(W.p * 10) * 10; if (pc !== W.last && (!G.enc || G.enc.done || G.enc.id !== 'weld')) { W.last = pc; if (G.crewFreed || !enc.weld.done) objective(W.p >= 1 ? (G.crewFreed ? 'Push aft' : 'The galley · the Ox\'s crew') : `Quill's weld · ${pc}%`); }
      if (W.p >= 1 && G.crewFreed && (!G.enc || G.enc.done)) { W.on = false; setDoor('hatch1', true); if (q) q.script = false; objective('Push aft'); say(L('QUILL', 'Through. First weld I\'ve cut that wasn\'t a test piece.'), L('LEDGER', 'Don\'t frame it.'), L('QUILL', 'How many boardings have you done, Commander?'), L('TENDER', 'Enough to stop liking them.')); } }
    // out on the hull: debris you can see coming, and the edge
    if (G.onHull && G.phase === 'play' && !G.paused) { HULL.t -= dt;
      if (HULL.t <= 0) { HULL.t = rnd(2.2, 3.6); const z = player.z - rnd(3, 8), dir = Math.random() < .5 ? 1 : -1;
        const warn = new THREE.Mesh(new THREE.PlaneGeometry(9, .12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: .7 })); warn.position.set(44, .03, z); scene.add(warn);
        HULL.bits.push({ m: null, warn, x: 44 - dir * 7, z, vx: dir * rnd(6, 8), t: -1.1 }); }
      for (let i = HULL.bits.length - 1; i >= 0; i--) { const b = HULL.bits[i]; b.t += dt;
        if (b.t >= 0 && !b.m) { b.m = box(rnd(.3, .6), rnd(.3, .5), rnd(.3, .6), M.beam, b.x, 1, b.z, scene); scene.remove(b.warn); }
        if (b.m) { b.x += b.vx * dt; b.m.position.x = b.x; b.m.rotation.x += dt * 3; b.m.rotation.z += dt * 2;
          if (!b.hit && Math.abs(b.x - player.x) < .6 && Math.abs(b.z - player.z) < .6 && player.state !== 'dodge') { b.hit = true; hurtPlayer(9, b.vx * .4, 0);
            if (!G.litterQuip) { G.litterQuip = true; say('The Litter. Three hundred years of lost bolts, all going somewhere slightly slower than me.'); } }
          if (Math.abs(b.x - 44) > 9) { scene.remove(b.m); HULL.bits.splice(i, 1); } } }
      for (const e of enemies) if (e.alive && Math.abs(e.x - 44) > 3.3 && (e.state === 'stagger' || e.y > .15 || e.state === 'thrown')) { damageEnemy(e, 999, Math.sign(e.x - 44) * 9, 0, 3);
        if (!G.edgeQuip) { G.edgeQuip = true; say('He goes off the edge of the hull, slowly, the way everything goes out here. His tether catches. He\'ll live. He\'ll be very cold.'); } }
      for (const m of HULL.blink) m.visible = (G.t % 1.4) < .2; }
  }), 0);
  // the EVA lock out of hold two, and the aft lock back in
  USES.push({ id: 'evalock', x: 6, z: -35.5, r: 1.6, label: () => `${KEY.use}: the EVA lock · go outside`, can: () => G.evaReady && !G.onHull && !G.evaDone, use: () => hullGo(true) });
  USES.push({ id: 'aftlock', x: 44, z: -60.3, r: 1.8, label: () => `${KEY.use}: the aft lock · back inside`, can: () => G.onHull && enc.hullfight.done, use: () => hullGo(false) });
  box(.15, 2, 1.2, M.dark, 6.4, 1, -35.5, level); box(.06, .3, .5, M.stripCold, 6.32, 1.4, -35.5, level);
}
const HULL = { t: 2, bits: [], blink: [] };
function hullGo(out) { G.input = false; $('fade').classList.add('on'); SFX.door();
  setTimeout(() => { if (out) { player.x = 44; player.z = -25; G.onHull = true; G.slow = .74; player.h.setHelmet && player.h.setHelmet(true); level.traverse(o => { if (o.userData && o.userData.blink) HULL.blink.push(o); });
      say('Outside. No sound but my own breathing and the suit fan, a little off its bearing.', 'Meridian, close enough to read the hull numbers. Harbor underneath us, blue and white and lying about it.',
        L('IDRIS~', 'Tender. About Quill.'), L('TENDER', 'Later, Idris.'), L('IDRIS~', '...Later.')); objective('Over her back · the aft lock'); hint(`Mag boots: slower out here · ${KEY.dg} out of the way of anything drifting`, 6); }
    else { player.x = 0; player.z = -44.6; G.onHull = false; G.evaDone = true; G.slow = 1; player.h.setHelmet && player.h.setHelmet(false); for (const b of HULL.bits) { b.m && scene.remove(b.m); b.warn && scene.remove(b.warn); } HULL.bits.length = 0;
      say('Back inside. The air tastes of hot metal and somebody\'s cigarettes.'); objective('The engine hall'); }
    player.vx = player.vz = 0; player.yaw = Math.PI; camYaw = 0; camPitch = .2; $('fade').classList.remove('on'); G.input = true; }, 1100); }
// the clock to Meridian: the Ox is burning for the drum's traffic lane; it never fails her, it just closes. After the burn, it can't stop.
const OXC = { T: 15 * 60, t: 15 * 60, said: {} };
if (OX) setTimeout(() => TICKS.push(dt => { const o = $('obj'); if (!o) return;
  if (G.flyby) { delete o.dataset.wx; return; }
  if (G.trickUsed) { o.dataset.wx = 'Meridian · she can\'t stop now'; return; }
  if (G.phase === 'play' && !G.paused) OXC.t = Math.max(60, OXC.t - dt);
  const s = Math.ceil(OXC.t); o.dataset.wx = `Meridian · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const k = 1 - (OXC.t - 60) / (OXC.T - 60); meridian.position.set(lerp(-520, -220, k), lerp(70, 40, k), lerp(-1500, -700, k));
  for (const [at, line] of [[600, L('IDRIS~', 'Ten minutes and she\'s in Meridian\'s traffic lane, Tender.')], [300, L('SANTOS~', 'Five minutes. I can see the drum from the cutter without trying.')], [120, L('IDRIS~', 'Two minutes, Tender. Whatever you\'re doing, do it faster.')]])
    if (OXC.t <= at && !OXC.said[at]) { OXC.said[at] = 1; say(line); } }), 0);
// Quill's notebook: after hold two, on him. The payoff is at the Roll (Chapter Two), if she carries it there
if (OX) USES.push({ id: 'quill-notebook', get x() { const q = allies.find(a => a.name === 'QUILL'); return q ? q.x : 0; }, get z() { const q = allies.find(a => a.name === 'QUILL'); return q ? q.z : 0; }, r: 1.6,
  label: () => `${KEY.use}: Quill's notebook`, can: () => G.quillDown && enc.hold2 && enc.hold2.done && !G.quillBook, use: () => { G.quillBook = true; SAVE.quillNotebook = 1; saveGame();
    say('His notebook, in the chest pocket, where they teach you to keep it.', 'First page: FIRST BOARDING. CHECK YOUR LINE. Underlined twice.', 'Second page: DOOR = WEAPON (the Commander).',
      'The third page is blank. It\'s always the third page.', 'I put it in my own pocket. His mother should have it. I\'ll take it to her myself.'); } });
function quillScene() {
  G.quillDown = true; G.barkQuiet = true; /* she says nothing unprompted for the rest of the chapter */ const q = allies.find(a => a.name === 'QUILL'); if (!q) return;
  q.script = true; q.x = 0; q.z = -31; q.yaw = Math.PI;
  say(L('QUILL', 'Commander, I\'ve got the far—'));
  after(() => {
    // the shot
    const gn = enemies.find(e => e.type === 'gunner' && e.alive); if (gn) fireBolt(gn, q.x, 1.3, q.z, true);
    after(() => {
      q.down = true; q.state = 'down'; rdStart(q.h, 0, 1.5, 2.6, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 10; shake(.2);
      say(L('LEDGER', 'Quill\'s down. Quill\'s down.'), 'He\'s nineteen. He falls the way people only fall once.',
        'I go very quiet.', 'Then I go to work.', L('DERYA~', '...That wasn\'t meant to happen. I told them, no guns inside a hull. Not on anybody. I\'m sorry.'), 'Sorry doesn\'t get read at the Roll.');
      hint(`Shots telegraph a red line · ${KEY.dg} through them`, 6);
    }, 280);
  }, 900);
}
function fireBolt(from, tx, ty, tz, scripted = false) { REC.sfx('gun', clamp(1.1 - Math.hypot(from.x - player.x, from.z - player.z) / 40, .4, 1));
  const sx = from.x + Math.sin(from.yaw) * .5, sz = from.z + Math.cos(from.yaw) * .5, sy = 1.35 * (from.T ? from.T.scale : 1);
  const d = Math.hypot(tx - sx, ty - sy, tz - sz) || 1, sp = 15;
  const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4a2a }));
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .7, 6), new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: .6 }));
  tr.rotation.x = Math.PI / 2; m.add(tr);
  m.position.set(sx, sy, sz); m.lookAt(tx, ty, tz); scene.add(m); SFX.zap(); muzzle(sx, sy, sz);
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, vz: (tz - sz) / d * sp, life: 2, scripted });
}

// the engine trick: kill the burn (zero g, they float; Cordon mag boots hold me), then light everything
function engineTrick() {
  G.trickUsed = true; G.input = true; consoleScr.material = M.screen; flushStale(0); if (capCur) capT = 0; // whatever was being said, this is louder
  say(L('TENDER', 'Cut the burn.'));
  G.zeroG = true; G.gravity = 0; SFX.rumble(.6);
  for (const e of enemies) if (e.alive) { e.state = 'float'; e.vy = rnd(.9, 1.6); e.spin = rnd(-1.2, 1.2); }
  for (const c of crates) { c.vy = rnd(.5, 1.3); }
  hint('Mag boots hold. They don\'t have any. Hit them.', 3.5);
  let lit = false; const light = () => { if (lit) return; lit = true;
    say(L('TENDER', 'And now we light it. All of it.'));
    G.zeroG = false; G.burn = true; G.gravity = 34; shake(1); SFX.rumble(2.2);
    for (const e of enemies) if (e.alive && e.y > .05) e.vy = -9;
    for (const c of crates) if (c.y > .05) c.vy = -9;
    alarmLight.intensity = 60;
    after(() => { G.burn = false; G.gravity = 4.9; alarmLight.intensity = 30;
      say('Gravity comes back like a landlord.',
        L('SANTOS~', 'Commander... that burn just ate her stopping fuel. The Ox can\'t slow down now.'),
        L('TENDER', 'Right. Yes. I knew that.'), 'I did not know that.');
    }, 1700);
  };
  after(() => say('Everybody who isn\'t wearing Cordon boots learns to fly. Badly.', { fn: light }), 600); after(light, 8500); // she says it as she does it
}

function bridgeScene() {
  G.cut = true; G.input = false; objective('');
  const derya = allies.find(a => a.name === 'DERYA'); derya.state = 'talk';
  player.x = 0; player.z = -66.6; player.yaw = Math.PI; player.state = 'idle';
  // each step waits for the line before it to finish, however long she takes to say it; the seconds are only a stop, in case a line never comes
  const step = (fn, most) => { let done = false; const go = () => { if (!done) { done = true; fn(); } }; after(go, most * 1000); return { fn: go }; };
  const rest = () => say('We take one off at the boom.', 'Two centuries of listening for anybody out there, and the first thing it hears is us.',
    L('DERYA!', 'That knock was for the Council. Now they have to answer one question.'),
    L('TENDER', 'I\'m not asking.'),
    L('DERYA!', 'Ask them what\'s happening under Lowmarket.'),
    'I don\'t ask. I put her in cuffs, and I check them twice.',
    { fn: () => after(endChapter, 1200) });
  const hit = () => { G.flyby.hit = true; after(rest, 2600); };
  const window_ = () => say('Meridian comes up the window, the whole drum turning once every two minutes, older than anyone\'s grandmother and twice as patched.',
    'And between us and it, the Listening. Forty dishes, a hundred and seventeen years of hearing nothing.', step(hit, 40));
  say(L('DERYA!', 'You knock loud, Commander.', { keep: 1 }), L('TENDER', 'Hands off the yoke.', { keep: 1 }), /* keep: Derya's kettle may still be on the radio when Tender walks in */
    L('DERYA!', 'Take it. She won\'t stop now anyway. You saw to that.', { keep: 1 }),
    L('', 'She\'s twenty-five, maybe. Pilot\'s hands. The calm of somebody who has already paid for this.', { keep: 1 }), step(window_, 48));
  G.flyby = { t: 0, on: true, len: REC.on ? 78 : 60 };
}
// the last thing anybody says gets said: the end card waits for a conversation that's still going
function endWaits(again) { const g = G.endGrp ?? (G.endGrp = sayGrp), on = q => q && q.grp <= g && !q.soft; if (G.phase === 'play' && (on(capCur) || queue.some(on)) && (G.endT = G.endT || G.t) > G.t - 60) { after(again, 200); return true; } G.endGrp = undefined; G.endT = 0; return false; }
function endMission(quote, stats) {
  if (endWaits(() => endMission(quote, stats))) return;
  SAVE.countLog = [...(SAVE.countLog || []), { m: MD.sub, n: G.count }].slice(-40); saveGame();
  G.phase = 'end'; placeSaved(); $('end').hidden = false; document.querySelector('#end h2').textContent = MD.sub;
  $('endq').textContent = quote; $('endstats').textContent = stats;
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
}
function endChapter() {
  if (endWaits(endChapter)) return;
  G.phase = 'end'; placeSaved(); $('end').hidden = false;
  $('endq').textContent = 'In forty-one days Lowmarket will fall. And they\'ll put my name on it.';
  const s = Math.round(G.t - (G.t0 || 0)); /* game time, so the pause menu or a locked phone doesn't count */
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
  $('endstats').textContent = `Down: ${G.count} · Time aboard: ${Math.floor(s / 60)}m ${s % 60}s · Quill, 19, read onto the Roll tomorrow.`;
}

