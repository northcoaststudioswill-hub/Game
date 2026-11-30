// ================================================================ CHAPTER FOUR · STRUCK (about Day 50)
// The inquiry in narration, Ruth Tender reading her daughter off the Roll, the harness bell. Then the spoke lift:
// four minutes from the Floor to the Spine, gravity falling from 0.9 g to nothing, in chains, against Ruslan Ferrier's three.
const STS = { phase: 'vaults', ride: 0, beats: {} };
if (ST) {
  scene.background.set(0x05070a); scene.fog.color.set(0x070a0e); scene.fog.near = 14; scene.fog.far = 60;
  hemi.intensity = 1.5; player.x = 0; player.z = -1.5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  // the Roll: steel plates engraved with every Tender who stood a watch
  const rollTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5d646b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 400; i++) g.fillRect(rnd(0, w), rnd(0, h), rnd(10, 80), 1);
    g.fillStyle = '#2a2e33'; for (let y = 18; y < h - 10; y += 14) for (let x = 14; x < w - 60; x += 124) g.fillRect(x + rnd(0, 8), y, rnd(50, 100), 3);
    g.strokeStyle = '#3a3f45'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  }, true);
  const rollM = new THREE.MeshStandardMaterial({ map: rollTex, roughness: .45, metalness: .8 });
  for (const sx of [-1, 1]) for (let z = -1.5; z > -12.5; z -= 2.2) { const pl = box(.06, 3, 2, rollM, sx * 5.75, 2.1, z, level, 2); pl.rotation.y = 0; }
  for (let x = -4.4; x < 4.5; x += 2.2) box(2, 3, .06, rollM, x, 2.1, -12.75, level, 2);
  // her line on the Roll, lit until it isn't
  STS.lineMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  STS.line = box(1.2, .05, .02, STS.lineMat, 0, 2.6, -12.7, level);
  // the old preservation halls: rows of empty pods
  const podM = mat(null, 0x3a4047, .4, .8);
  for (const sx of [-3.6, 3.6]) for (let z = -3; z > -11; z -= 2.6) { const pod = new THREE.Mesh(new THREE.CapsuleGeometry(.38, 1.5, 4, 10), podM); pod.rotation.z = Math.PI / 2; pod.position.set(sx, .55, z); level.add(pod); blockers.push({ x0: sx - 1.2, x1: sx + 1.2, z0: z - .45, z1: z + .45, y1: .95 }); }
  // Ruth Tender, Keeper of the Roll
  STS.ruth = humanoid({ suit: 0x2a4a4e, trim: 0x15262a, visor: 0xbfe6e0, stripe: 0xe8e4d8 }); STS.ruthS = { x: .9, z: -11.2, yaw: Math.PI, phase: 0 };
  // the lift car: handholds, a port onto the spoke shaft sliding past as it climbs
  for (const sx of [-3.75, 3.75]) box(.06, .06, 10, M.beam, sx, 1.6, -28.5, level);
  const shaft = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#14171b'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = '#3a3f45'; g.fillRect(0, y, w, 10); g.fillStyle = '#d9a21b'; g.fillRect(10, y + 20, 30, 4); } }, true);
  STS.shaft = shaft; shaft.repeat.set(1, 3);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: shaft })); sh.position.set(4.8, 2, -28.5); sh.rotation.y = -Math.PI / 2; level.add(sh);
  USES.push({ id: 'bell', x: .9, z: -11.2, r: 2.2, can: () => STS.phase === 'bell', use: stBell });
  E({ id: 'car', trigger: () => STS.phase === 'car', cp: { x: 0, z: -25.2 },
    spawn() { STS.ruslan = spawnEnemy('ruslan', 0, -31); spawnEnemy('convict', -2.2, -30.4); spawnEnemy('convict', 2.3, -30.2); enemies.forEach(e => { e.wake = 2.5; e.yaw = 0; }); },
    start() {
      objective('The lift to the Spine');
      say('Four minutes from the Floor to the Spine. Three men in the car with me, and one of them hasn\'t stopped looking at me since the doors closed.',
        L('RUSLAN!', 'My sister lived in Lowmarket. Over the Eight.'), L('RUSLAN!', 'Sixty-one, they said. They said you counted them.'), L('RUSLAN!', 'Count us.'));
      hint('Chained: no reach, so get close · gravity falls as the car climbs', 6);
      after(() => hint('Near the Spine a hit sends them flying · use the walls', 5), 12000);
      $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'CAR · FLOOR TO SPINE';
    },
    clear() {
      say(countLine(this.c0, G.count), 'The car reaches the Spine. The doors open on zero g, and nobody else gets up.',
        L('RUSLAN!', '...she counted us.'));
      after(stDescent, 9000);
    } });
}
function stStrike() {
  STS.phase = 'struck'; G.input = false; objective('');
  say('The inquiry takes four days.', 'Advocate-General Okafor holds up a piece of Listening dish and says they pulled it out of the breach. My knock on Day 0 broke Lowmarket.',
    'Idris testifies that I sealed the Eight early. He doesn\'t look at me. He has every right.',
    'Derya Karaca is asked to testify against me. She says no, which costs her, and I don\'t understand why.',
    'Speaker Gauge calls for the Drop. Tobias Lindqvist says nothing at all. Sentence: the Drop, for life.',
    'They let me watch them strike me from the Roll. That\'s a courtesy.',
    L('RUTH', 'Tender. Commander, the Cordon. Stood her watch at the blockade and the bearing.'),
    { fn: () => { STS.lineMat.color.set(0x2a2e33); SFX.clang(); shake(.2); } },
    L('RUTH', 'Struck.'),
    'Being struck from the Roll is nothing, legally. Socially, it is death. My mother is very good at her job.',
    { fn: () => { stFade(() => { STS.phase = 'bell'; G.input = true; objective('The cell'); hint(`${KEY.use} · take what she brought`, 6);
      say('That night she comes to my cell.', L('RUTH', 'They gave me your father\'s things after. I kept this back.')); }); } });
}
function stBell() {
  STS.phase = 'given'; G.input = false; tone(1320, 1.4, 'sine', .08); tone(1980, 1, 'sine', .03);
  const bellM = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, .09, 10), new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .3, metalness: .9 })); bellM.position.set(-.17, .02, .14); player.h.parts.spine.add(bellM);
  say('His harness bell. Riggers wear them so the crew can hear where they are on the hull.',
    L('TENDER', 'You struck me.'), L('RUTH', 'I struck you so they\'d leave the rest of us alone. One day you\'ll understand it, and you\'ll hate that you do.'),
    L('RUTH', 'Wear it where they\'re sending you. Let somebody hear where you are.'),
    { fn: () => stFade(() => { STS.phase = 'car'; player.x = 0; player.z = -25.2; player.yaw = Math.PI; G.input = true; camYaw = 0; }) });
}
function stFade(fn) { const f = $('flash'); f.style.background = '#000'; f.style.transition = 'opacity .6s'; f.style.opacity = 1; after(() => { fn(); f.style.opacity = 0; after(() => { f.style.background = '#ff2a1a'; f.style.transition = ''; }, 700); }, 700); }
function stDescent() {
  stFade(() => { objective(''); });
  say('They put us in a Lindqvist lander with the ore buckets. The news shows the launch. Somewhere a canteen goes back to lunch.',
    'The lander drops through the cloud, and for the first time in my life the sky doesn\'t have another side.',
    L('MIRIAM', 'Welcome to the promised land.'),
    { fn: () => after(() => endMission('Welcome to the promised land.', `Struck from the Roll · Sentence: the Drop, for life · Counted in the lift: ${G.count} · Carried: one harness bell`), 1200) });
}
if (ST) MH.intro = () => {
  objective('The Vaults');
  say('Day fifty. The Vaults, under the forward cap: empty pods in rows, and the Roll on every wall.',
    'My mother is the Keeper. She asked to do this herself.');
  hint(COARSE ? 'Left stick moves · walk to your mother' : 'WASD moves · walk to your mother', 6);
};
if (ST) MH.update = dt => {
  const p = player, r = STS.ruthS;
  if (STS.phase === 'vaults' && Math.hypot(p.x - r.x, p.z - r.z) < 3.2) { flushStale(0); stStrike(); }
  STS.ruth.root.position.set(r.x, 0, r.z); r.yaw += angDiff(r.yaw, STS.phase === 'struck' ? Math.PI * .9 : Math.atan2(p.x - r.x, p.z - r.z)) * dt * 3; STS.ruth.root.rotation.y = r.yaw;
  r.phase += dt; STS.ruth.pose(poseFor({ state: STS.phase === 'struck' || STS.phase === 'bell' || STS.phase === 'given' ? 'talk' : 'idle', t: G.t, phase: r.phase, speed: 0 }), 6, dt);
  if (STS.phase === 'car' && G.enc && G.enc.id === 'car' && !G.enc.done) {
    STS.ride = Math.min(1, STS.ride + dt / 75); G.gravity = 8.8 * (1 - STS.ride) + .3; $('fuelbar').style.width = ((1 - STS.ride) * 100).toFixed(1) + '%';
    G.slow = .8; // chains
    if (STS.ride > .55 && !STS.beats.mid) { STS.beats.mid = 1; say('Halfway up the spoke my stomach stops believing in the floor.'); }
  }
};
if (ST) MH.world = dt => { if (STS.phase === 'car') STS.shaft.offset.y -= dt * (1.2 + STS.ride * 2); };

