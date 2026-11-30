// ---------------------------------------------------------------- Fletcher: the Gannet's boss fights like he means it
if (HL) MH.boss = dt => {
  const B = HBS.boss, p = player; if (!B) return;
  if (!B.alive) { if (!HBS.bossLine) { HBS.bossLine = 1; say(L('FLETCHER!', 'Keep the coast, then. It\'ll kill you slower than I would.')); } if (HBS.chg) { scene.remove(HBS.chg.lane); HBS.chg = null; } return; }
  if (!HBS.p2 && B.hp < B.T.hp * .5) {
    HBS.p2 = true; B.T = { ...B.T, speed: 3.1, windup: .65 }; SFX.warn(true); shake(.3);
    say(L('FLETCHER!', 'Gannet! Off the lander, all of you! She\'s one convict!'), 'He\'s right. I\'m one convict. I am also extremely annoyed.');
    spawnEnemy('rival', 13.5, -12.5).wake = .3; spawnEnemy('rival', 12, -17.8).wake = .6;
  }
  // stage three: a quarter left, he tears a strut off the wreck and swings that instead; and he stops waiting between charges
  if (HBS.p2 && !HBS.p3 && B.hp < B.T.hp * .25) {
    HBS.p3 = true; B.T = { ...B.T, reach: 2.9, dmg: 26, windup: .8, speed: 2.6 }; SFX.clang(); shake(.35); debris(B.x, 1.4, B.z, 10, 0x9a968c, 4);
    if (B.h.parts && B.h.parts.rFore) { const strut = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, 2.2), M.beam); strut.position.set(0, -.3, .9); B.h.parts.rFore.add(strut); }
    say(L('FLETCHER!', 'You think the wreck\'s yours? Have some.'), 'He rips a strut off the lander one-handed. One point one g, and he does it one-handed.', 'Longer reach, slower swing. He\'ll come twice now. Don\'t be where he\'s looking.');
    HBS.chT = 1.2; }
  // the charge: a lane lights up on the ground, then he comes down it
  HBS.chT = (HBS.chT === undefined ? 5 : HBS.chT) - dt;
  const d = Math.hypot(p.x - B.x, p.z - B.z);
  if (!HBS.chg && HBS.chT <= 0 && d > 3.2 && d < 13 && B.state === 'idle' && B.y === 0) {
    const a = Math.atan2(p.x - B.x, p.z - B.z), len = Math.min(d + 2, 14);
    const lane = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, len), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .5, depthWrite: false }));
    lane.position.set(B.x + Math.sin(a) * len / 2, .04, B.z + Math.cos(a) * len / 2); lane.rotation.y = a; scene.add(lane);
    HBS.chg = { t: 0, a, lane, hit: false, second: !!HBS.second }; HBS.second = false; B.wake = 2; B.yaw = a; B.charging = false; B.chargeWall = false; SFX.warn(true);
    if (!HBS.beats.charge) { HBS.beats.charge = 1; hint(`Red lane: he's about to charge · ${KEY.dg} out of it`, 4); }
  }
  const c = HBS.chg;
  if (c) {
    c.t += dt; B.yaw = c.a; B.h.visorMat.emissiveIntensity = 4;
    if (c.t < .85) c.lane.material.opacity = .35 + .4 * Math.abs(Math.sin(c.t * 14));
    else if (c.t < 1.35 && !B.chargeWall) {
      B.charging = true; B.vx = Math.sin(c.a) * 13; B.vz = Math.cos(c.a) * 13; c.lane.material.opacity = .15;
      if (!c.hit && Math.hypot(p.x - B.x, p.z - B.z) < 1.35) { c.hit = true; if (hurtPlayer(20, Math.sin(c.a) * 2, Math.cos(c.a) * 2)) { if (!SAVE.boots) playerKnockdown(Math.sin(c.a) * 7, Math.cos(c.a) * 7); else SFX.big(); } }
    } else { scene.remove(c.lane); HBS.chg = null; B.wake = 0; B.charging = false; B.vx *= .2; B.vz *= .2;
      if (B.chargeWall) { B.chargeWall = false; B.state = 'stagger'; B.st = -.9; SFX.clang(); shake(.4); spark(B.x, 1.2, B.z, 0xffffff, 12, 4); debris(B.x, 1.3, B.z, 14, 0x55595e, 5); puff(B.x, 1, B.z, DUST, 8, 1.2, 1.3, .5); smoke(B.x, 1.4, B.z, 4, .5, 1.4, 4); } HBS.chT = HBS.p3 && !c.second ? .45 : HBS.p2 ? rnd(3.5, 5) : rnd(5.5, 8); HBS.second = HBS.p3 && !c.second;
      if (!c.hit && !HBS.beats.missed) { HBS.beats.missed = 1; say('He hits the wreck behind me instead. It doesn\'t move. Neither, for a second, does he.'); B.state = 'stagger'; B.st = -.6; } }
  }
};

