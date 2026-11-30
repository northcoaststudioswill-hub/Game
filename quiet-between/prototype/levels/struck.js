// struck: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { $, COARSE, E, G, L, M, MH, STS, USES, after, angDiff, blockers, box, canvasTex, countLine, enemies, flushStale, hemi, hint, humanoid, level, mat, objective, player, poseFor, rnd, say, scene, spawnEnemy, stBell, stDescent, stStrike } = ctx;
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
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
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.intro = () => {
  objective('The Vaults');
  say('Day fifty. The Vaults, under the forward cap: empty pods in rows, and the Roll on every wall.',
    'My mother is the Keeper. She asked to do this herself.');
  hint(COARSE ? 'Left stick moves · walk to your mother' : 'WASD moves · walk to your mother', 6);
};
  }
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.update = dt => {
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
  }
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.world = dt => { if (STS.phase === 'car') STS.shaft.offset.y -= dt * (1.2 + STS.ride * 2); };
  }
}
