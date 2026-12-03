// ---------------------------------------------------------------- encounters & story
const ENC = [];
function E(def) { ENC.push(def); return def; }
const enc = {};
if (OX) {
enc.hold1 = E({ id: 'hold1', trigger: () => player.z < -13.2 && !G.cookTalking, cp: { x: 0, z: -10 },
  spawn() { spawnEnemy('bruiser', -2.5, -21.5); spawnEnemy('bruiser', 2.5, -22); spawnEnemy('bruiser', 0, -20); },
  start() { objective('Clear ore hold one');
    say(L('HIJACKER!', 'Cordon! Told you they\'d come in the top.'), 'Outworkers. Rigger suits, cut-down pry bars, and the look of people who planned this.',
      L('DERYA~', 'Ship-wide, so everyone hears it: the Cordon is aboard. Riggers, don\'t be heroes. Commander, don\'t be you.'));
    hint(`${KEY.atk} strikes · tap it again to chain`, 6);
    after(() => hint(`${KEY.sh} near a crate kicks it into them`, 5), 9000); },
  clear() { say(countLine(this.c0, G.count), 'Hands. Clip. Breath. My father checked his line every morning for thirty years. The one morning it mattered, it had been signed off by somebody else.', L('LEDGER', 'Hatch is welded.'), L('QUILL', 'I\'ve got the cutter. Let me, Ledger.'), L('LEDGER', '...Let the boy.'));
    after(() => { setDoor('hatch1', true); objective('Push aft'); say(L('QUILL', 'Through. First weld I\'ve cut that wasn\'t a test piece.')); }, 5000); } });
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
    after(() => say(L('QUILL', 'Commander? My mum\'s family are on the Roll. Her grandad, his mother, back to the crossing.'), L('QUILL', 'She\'ll want to know I did this properly.'), L('TENDER', 'You\'re doing it properly.'),
      L('QUILL', 'How many boardings have you done, Commander?'), L('TENDER', 'Enough to stop liking them.'), L('QUILL', 'I\'m going to remember this one.'), { fn: open }), 3500); } });
enc.hold2 = E({ id: 'hold2', trigger: () => player.z < -30.6 && enc.door.done && G.quillTalked, // Quill gets his last talk before hold two, wherever she finished the door fight cp: { x: 0, z: -28.5 },
  spawn() { spawnEnemy('gunner', -3.5, -40.2); spawnEnemy('gunner', 4, -40.5); spawnEnemy('bruiser', -2, -36); spawnEnemy('bruiser', 2.5, -36.5); },
  start() {
    objective('Clear ore hold two');
    if (!G.quillDown) quillScene();
    else hint(`Dodge the shots · ${KEY.dg}`, 4);
    after(() => hint(`Staggered? ${KEY.sh} throws them · ${KEY.atk} finishes them`, 6), 14000);
  },
  clear() { say(countLine(this.c0, G.count), 'Quill is on the floor by the hatch. I don\'t say his name yet. I\'ll say it at the Roll, where it goes.',
      L('LEDGER', 'I\'ll stay with him, Commander.'), L('TENDER', 'Stay with him.'));
    after(() => { setDoor('hatch2', true); objective('Take the engine hall'); }, 2500); } });
enc.engine = E({ id: 'engine', trigger: () => player.z < -47, cp: { x: 0, z: -44.5 },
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
enc.bridge = E({ id: 'bridge', trigger: () => player.z < -66, cp: { x: 0, z: -63 }, spawn() { }, start() { bridgeScene(); }, clear() { } });
}

// the Ox's cook, hiding in the first corridor: the crew are safe in the galley, and the first time anyone says her name
if (OX) { const ck = humanoid({ kind: 'civ', name: 'OX COOK', suit: 0xd8d2c4, trim: 0x6a5a48, visor: 0x9fd2ff, skin: 0xc48a62, hair: 0x2a2220, hairStyle: 0 }); ck.root.position.set(.95, 0, -8.6); ck.root.rotation.y = -Math.PI / 2;
  blockers.push({ x0: .65, x1: 1.25, z0: -8.9, z1: -8.3 }); let met = false;
  setTimeout(() => TICKS.push(() => { if (met || !doors.lock || !doors.lock.open || Math.hypot(player.x - .95, player.z + 8.6) > 2.6) return; met = true; G.cookTalking = true; after(() => { G.cookTalking = false; }, 20000);
    say(L('OX COOK', 'Cordon? Oh, thank the... don\'t hit me, I\'m the cook.'), L('OX COOK', 'They\'ve got the crew in the galley. Nobody\'s hurt. She said nobody gets hurt.'),
      L('TENDER', 'She?'), L('OX COOK', 'The pilot. Karaca. Derya Karaca. She asked us to stay put. She said please.'), 'Hijackers who say please. I check my line.', L('TENDER', 'Stay down. Stay here.'), { fn: () => { G.cookTalking = false; } }); }), 0); }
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
  G.quillDown = true; const q = allies.find(a => a.name === 'QUILL'); if (!q) return;
  q.script = true; q.x = 0; q.z = -31; q.yaw = Math.PI;
  say(L('QUILL', 'Commander, I\'ve got the far—'));
  after(() => {
    // the shot
    const gn = enemies.find(e => e.type === 'gunner' && e.alive); if (gn) fireBolt(gn, q.x, 1.3, q.z, true);
    after(() => {
      q.down = true; q.state = 'down'; rdStart(q.h, 0, 1.5, 2.6, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 10; shake(.2);
      say(L('LEDGER', 'Quill\'s down. Quill\'s down.'), 'He\'s nineteen. He falls the way people only fall once.',
        'I go very quiet.', 'Then I go to work.');
      after(() => say(L('DERYA~', '...That wasn\'t meant to happen. I told them, no guns on the Cordon. I\'m sorry.'), 'Sorry doesn\'t get read at the Roll.'), 9000);
      hint(`Shots telegraph a red line · ${KEY.dg} through them`, 6);
    }, 280);
  }, 900);
}
function fireBolt(from, tx, ty, tz, scripted = false) {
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
  G.trickUsed = true; G.input = true; consoleScr.material = M.screen;
  say(L('TENDER', 'Cut the burn.'));
  G.zeroG = true; G.gravity = 0; SFX.rumble(.6);
  for (const e of enemies) if (e.alive) { e.state = 'float'; e.vy = rnd(.9, 1.6); e.spin = rnd(-1.2, 1.2); }
  for (const c of crates) { c.vy = rnd(.5, 1.3); }
  hint('Mag boots hold. They don\'t have any. Hit them.', 3.5);
  after(() => say('Everybody who isn\'t wearing Cordon boots learns to fly. Badly.'), 600);
  after(() => {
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
  }, 3800);
}

function bridgeScene() {
  G.cut = true; G.input = false; objective('');
  const derya = allies.find(a => a.name === 'DERYA'); derya.state = 'talk';
  player.x = 0; player.z = -66.6; player.yaw = Math.PI; player.state = 'idle';
  const T = (s, fn) => after(fn, s * 1000);
  say(L('DERYA!', 'You knock loud, Commander.'), L('TENDER', 'Hands off the yoke.'),
    L('DERYA!', 'Take it. She won\'t stop now anyway. You saw to that.'),
    'She\'s twenty-five, maybe. Pilot\'s hands. The calm of somebody who has already paid for this.');
  G.flyby = { t: 0, on: true };
  T(16, () => {
    say('Meridian comes up the window, the whole drum turning once every two minutes, older than anyone\'s grandmother and twice as patched.',
      'And between us and it, the Listening. Forty dishes, two hundred years of hearing nothing.');
  });
  T(27, () => { G.flyby.hit = true; });
  T(30, () => {
    say('We take one off at the boom.', 'Two centuries of listening for anybody out there, and the first thing it hears is us.',
      L('DERYA!', 'That knock was for the Council. Now they have to answer one question.'),
      L('TENDER', 'I\'m not asking.'),
      L('DERYA!', 'Ask them what\'s happening under Lowmarket.'),
      'I don\'t ask. I put her in cuffs, and I check them twice.',
      { fn: () => after(endChapter, 1200) });
  });
}
function endMission(quote, stats) {
  SAVE.countLog = [...(SAVE.countLog || []), { m: MD.sub, n: G.count }].slice(-40); saveGame();
  G.phase = 'end'; $('end').hidden = false; document.querySelector('#end h2').textContent = MD.sub;
  $('endq').textContent = quote; $('endstats').textContent = stats;
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
}
function endChapter() {
  G.phase = 'end'; $('end').hidden = false;
  $('endq').textContent = 'In forty-one days Lowmarket will fall. And they\'ll put my name on it.';
  const s = Math.round((performance.now() - G.started) / 1000);
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
  $('endstats').textContent = `Down: ${G.count} · Time aboard: ${Math.floor(s / 60)}m ${s % 60}s · Quill, 19, read onto the Roll tomorrow.`;
}

