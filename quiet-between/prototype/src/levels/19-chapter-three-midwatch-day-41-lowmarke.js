// ================================================================ CHAPTER THREE · MIDWATCH (Day 41, Lowmarket)
// The silent hour. The Section Eight keel fails, the yard floor tears open to space, Tender gets who she can
// behind Bulkhead Eight, and then she has to seal it with sixty-one people on the other side, Sami among them.
const MWS = { phase: 'festival', air: 1, sealP: 0, rescued: 0, beats: {}, lanterns: [], civs: [], hazards: [], ice: 0 };
if (MW) {
  scene.background.set(0x05070c); scene.fog.color.set(0x080b12); scene.fog.near = 26; scene.fog.far = 240;
  hemi.color.set(0x8090bd); hemi.groundColor.set(0x3a2a1a); hemi.intensity = 1.35; keyLight.color.set(0xa8b6e0); keyLight.intensity = .4;
  player.x = 0; player.z = -2.6; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -9 };
  // the drum overhead: the far side of Meridian, every district lit by hand-held lanterns, lightline dark
  const far = canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#070910'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${26 + rnd(0, 18) | 0},${30 + rnd(0, 18) | 0},${40 + rnd(0, 22) | 0},.95)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(12, 70), rnd(8, 40)); }
    g.fillStyle = 'rgba(10,16,28,1)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(40, 120), rnd(20, 60), 0, 0, 7); g.fill(); } // reservoirs
    for (let c = 0; c < 140; c++) { const cx = rnd(0, w), cy = rnd(0, h), sp = rnd(15, 60); // districts: clusters of lantern light
      for (let i = 0; i < 26; i++) { const b = Math.random(), x = cx + (Math.random() - .5) * sp * 2, y = cy + (Math.random() - .5) * sp, rr = 1 + b * 2.2, gr = g.createRadialGradient(x, y, 0, x, y, rr * 2.2);
        gr.addColorStop(0, `rgba(255,${190 + rnd(0, 50) | 0},${110 + rnd(0, 40) | 0},${.35 + b * .5})`); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(x - rr * 2.2, y - rr * 2.2, rr * 4.4, rr * 4.4); } }
    g.strokeStyle = 'rgba(255,190,120,.10)'; g.lineWidth = 2; for (let i = 0; i < 50; i++) { g.beginPath(); g.moveTo(0, rnd(0, h)); g.lineTo(w, rnd(0, h)); g.stroke(); }
  }, true);
  far.repeat.set(4, 2);
  const R = 300, drumIn = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3000, 72, 1, true), new THREE.MeshBasicMaterial({ map: far, side: THREE.BackSide, fog: false }));
  drumIn.rotation.x = Math.PI / 2; drumIn.position.set(0, R - 3, -600); scene.add(drumIn);
  const lightline = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3000, 8), new THREE.MeshBasicMaterial({ color: 0x4a3216, fog: false }));
  lightline.rotation.x = Math.PI / 2; lightline.position.set(0, R - 3, -600); scene.add(lightline);
  // Bulkhead Eight: a district door, open for three hundred years
  const plate = mat(null, 0x4c535b, .5, .8);
  box(.9, 8, 1, M.beam, -4, 4, -14, level); box(.9, 8, 1, M.beam, 4, 4, -14, level); box(9, 1.3, 1, M.beam, 0, 8, -14, level);
  box(8.9, .25, 1.02, M.hazard, 0, 7.3, -14, level, .5);
  const nine = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; g.font = 'bold 100px monospace'; g.fillText('8', 34, 100); }, false);
  const nineM = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: nine })); nineM.position.set(0, 8, -13.48); level.add(nineM);
  MWS.slab = box(7.2, 6.4, .45, plate, 0, 3.2 + 6.6, -14, level); MWS.slabY = 6.6; MWS.slabT = 6.6;
  MWS.bk = { x0: -3.6, x1: 3.6, z0: -14.3, z1: -13.7, on: false }; blockers.push(MWS.bk);
  blockers.push({ x0: -4.45, x1: -3.55, z0: -14.5, z1: -13.5 }, { x0: 3.55, x1: 4.45, z0: -14.5, z1: -13.5 });
  box(.4, .9, .5, M.dark, 4.9, 1.25, -12.9, level); MWS.panelScr = box(.05, .5, .38, M.stripRed, 4.68, 1.3, -12.9, level);
  blockers.push({ x0: 4.6, x1: 5.2, z0: -13.2, z1: -12.6 });
  // the yard floor, laid over Section Eight: water shielding two metres down, then nothing
  box(18, .2, 6, M.cobble, 0, -.1, -43, level, 3); box(18, .2, 7, M.cobble, 0, -.1, -33.5, level, 3);
  MWS.cover = box(18, .2, 3, M.cobble, 0, -.1, -38.5, level, 3);
  const hole = new THREE.Group(); level.add(hole); hole.visible = false; MWS.hole = hole;
  const space = new THREE.Mesh(new THREE.PlaneGeometry(18, 3), new THREE.MeshBasicMaterial({ map: TEX.stars, fog: false })); space.rotation.x = -Math.PI / 2; space.position.set(0, -3.2, -38.5); hole.add(space);
  const water = new THREE.MeshBasicMaterial({ color: 0x2a5a78, transparent: true, opacity: .8 });
  for (const z of [-40, -37]) { box(18, 3, .15, M.dark, 0, -1.7, z, hole); box(18, 1.8, .16, water, 0, -1.2, z + (z < -38 ? .02 : -.02), hole); }
  for (let i = 0; i < 14; i++) for (const z of [-40, -37]) { // torn edges: bent down, outward, toward space
    const pl = box(rnd(.8, 1.6), .08, rnd(.5, 1), M.cobble, -8.5 + i * 1.25, -.3, z + (z < -38 ? .35 : -.35), hole, 1); pl.rotation.x = (z < -38 ? -1 : 1) * rnd(.5, 1.1); pl.rotation.z = rnd(-.2, .2);
  }
  MWS.breach = { x0: -9, x1: 9, z0: -40.1, z1: -36.9, on: false }; blockers.push(MWS.breach);
  // Number Four air plant: the yard's back wall, three big fans behind grilles
  MWS.fans = [];
  for (const fx_ of [-5.5, 0, 5.5]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, .22, 8, 32), M.beam); ring.position.set(fx_, 4.6, -45.6); level.add(ring);
    const fan = new THREE.Group(); fan.position.set(fx_, 4.6, -45.7); level.add(fan); MWS.fans.push(fan);
    for (let b = 0; b < 5; b++) { const bl = box(.35, 1.7, .05, M.dark, 0, .85, 0, fan); bl.parent.remove(bl); const pv = new THREE.Group(); pv.rotation.z = b / 5 * Math.PI * 2; pv.add(bl); fan.add(pv); }
  }
  const sign4 = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#20262c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e7d9b0'; g.font = 'bold 44px monospace'; g.fillText('AIR PLANT No.4', 40, 64); }, false);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, .95), new THREE.MeshBasicMaterial({ map: sign4 })); sg.position.set(0, 7.6, -45.65); level.add(sg);
  // stalls and awnings along the lane and the square; laundry across the street
  const cloth = [0x9a3b2a, 0x2f6a7a, 0xb08a2a, 0x5a3a6a, 0x3a7a4a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .9, side: THREE.DoubleSide }));
  const stall = (x, z, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; level.add(g);
    box(1.8, .9, .8, M.crate, 0, .45, 0, g, 1); const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), cloth[(Math.random() * cloth.length) | 0]); aw.position.set(0, 2.2, .1); aw.rotation.x = -1.1; g.add(aw);
    box(.06, 2.2, .06, M.beam, -1, 1.1, -.35, g); box(.06, 2.2, .06, M.beam, 1, 1.1, -.35, g);
    const c = Math.cos(rot), sn = Math.sin(rot); blockers.push({ x0: x - (Math.abs(c) * .9 + Math.abs(sn) * .4), x1: x + (Math.abs(c) * .9 + Math.abs(sn) * .4), z0: z - (Math.abs(sn) * .9 + Math.abs(c) * .4), z1: z + (Math.abs(sn) * .9 + Math.abs(c) * .4), y1: .9 }); };
  stall(-8, -3, Math.PI / 2); stall(-8, -10, Math.PI / 2); stall(8, -4, -Math.PI / 2); stall(8, -11, -Math.PI / 2); stall(-4.5, -1.2); stall(4.5, -1.2);
  for (let z = -16; z > -30; z -= 3.5) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(7, .5), cloth[(Math.abs(z) | 0) % 5]); ln.position.set(0, 4.2, z); ln.rotation.x = .2; level.add(ln); }
  // the first lantern: a post in the square, dark until she lights it
  box(.16, 3.6, .16, M.beam, 0, 1.8, -7, level); box(.9, .08, .08, M.beam, .4, 3.55, -7, level);
  MWS.lanternMat = new THREE.MeshStandardMaterial({ color: 0x3a2a18, emissive: 0xffa040, emissiveIntensity: 0 });
  MWS.lantern = new THREE.Mesh(new THREE.SphereGeometry(.32, 16, 12), MWS.lanternMat); MWS.lantern.position.set(.8, 3.2, -7); level.add(MWS.lantern);
  blockers.push({ x0: -.25, x1: .25, z0: -7.25, z1: -6.75 });
  MWS.lanternLight = new THREE.PointLight(0xffa850, 0, 22, 1.3); MWS.lanternLight.position.set(.8, 3, -7); scene.add(MWS.lanternLight);
  MWS.alarm = new THREE.PointLight(0xff3020, 0, 26, 1.2); MWS.alarm.position.set(0, 6, -30); scene.add(MWS.alarm);
  // the crowd in the square, each with a lantern
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffb060 });
  const civCols = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x4a4a4a, 0x202020], [0x3a5a4a, 0x1a261e]];
  const civ = (x, z, o = {}) => { const cc = civCols[(Math.random() * civCols.length) | 0]; const h = humanoid({ suit: cc[0], trim: cc[1], visor: 0x2a1c10, kind: 'civ', scale: o.scale || rnd(.88, 1) });
    h.root.position.set(x, 0, z); return { h, x, z, yaw: o.yaw || 0, state: o.state || 'crowd', phase: rnd(0, 6), speed: 0 }; };
  for (const [x, z] of [[-4, -4], [-2.4, -3.3], [3, -3.8], [4.4, -5.2], [-5.2, -8.5], [5.6, -9], [-3, -11.5], [3.4, -12]]) {
    const c = civ(x, z, { state: 'crowd' }); c.yaw = Math.atan2(0 - x, -7 - z); const lp = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), lampMat); lp.position.set(0, -.08, .12); c.h.hand.add(lp); MWS.civs.push(c);
  }
  // the people who will need her: in the lane and the near yard; one pinned under fallen stock
  const spots = [[-2.4, -17], [2.6, -19.5], [-2.2, -23.5], [1.9, -27.5], [-6.2, -32], [5.6, -31.6], [-3.2, -35.3], [3.4, -35.6], [7.2, -33.8], [.3, -21.5]];
  spots.forEach(([x, z], i) => { const c = civ(x, z, { state: 'wait', scale: i === 3 ? .72 : undefined }); c.yaw = rnd(-1, 1); c.rescue = true; MWS.civs.push(c); c.h.root.visible = false; });
  MWS.pinned = MWS.civs[MWS.civs.length - 1]; MWS.pinCrate = null;
  // Sami Coldwright: nights at the Number Four air plant, a terrible joke on the hour
  MWS.sami = humanoid({ suit: 0xd07a2a, trim: 0x3a2412, visor: 0x9fd2ff, stripe: 0xe8e0c8 }); MWS.sami.root.position.set(2, 0, -6.2);
  MWS.samiS = { x: 2, z: -6.2, yaw: Math.PI * .8, state: 'idle', phase: 0, speed: 0, goal: null };
  // floating lanterns released when she lights the first one
  const flMat = new THREE.MeshBasicMaterial({ color: 0xff9a3a });
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(.035, .06), 6, 5), flMat); m.position.set(rnd(-9, 9), rnd(3.5, 9), rnd(-13, -1)); m.visible = false; level.add(m); MWS.lanterns.push({ m, vy: rnd(.25, .6), ph: rnd(0, 6) }); }
  const warnGeo = new THREE.RingGeometry(.85, 1.15, 32);
  MWS.dropHazard = (x, z) => {
    const ring = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .7, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .04, z); scene.add(ring);
    const beam = box(.35, .35, 2.4, M.beam, x, 12, z, scene); beam.rotation.y = rnd(0, 3);
    MWS.hazards.push({ x, z, t: 0, ring, beam, hit: false });
  };
  USES.push({ id: 'lantern', x: 0, z: -7, r: 2.2, can: () => MWS.phase === 'festival' && MWS.samiDone, use: mwLightLantern });
  USES.push({ id: 'seal', x: 4.6, z: -12.6, r: 2.1, can: () => MWS.phase === 'seal', use: () => { } });
  MWS.civs.filter(c => c.rescue).forEach((c, i) => USES.push({ id: 'civ' + i, get x() { return c.x; }, get z() { return c.z; }, r: 1.8,
    can: () => MWS.phase === 'rescue' || MWS.phase === 'seal' ? c.state === 'wait' && !mwPinned(c) && MWS.civs.filter(o => o.state === 'follow').length < 3 : false,
    use: () => { c.state = 'follow'; SFX.ui(); if (!MWS.beats.firstGrab) { MWS.beats.firstGrab = 1; say(L('TENDER', 'Hold my belt. Don\'t let go. Don\'t look at the hole.')); } } }));
  $('start').textContent = MD.go;
}
function mwPinned(c) { return c === MWS.pinned && MWS.pinCrate && Math.hypot(MWS.pinCrate.x - c.x, MWS.pinCrate.z - c.z) < 1.1; }
function mwLightLantern() {
  MWS.phase = 'silent'; MWS.lanternMat.emissiveIntensity = 2.4; MWS.lanternLight.intensity = 26; SFX.bell(); objective('Midwatch');
  MWS.lanterns.forEach(l => l.m.visible = true);
  G.musicSilentUntil = G.t + 9999;
  say('The lantern takes. Then forty thousand more, all down the district, hand to hand.',
    'The bell.', 'And then nothing. Forty thousand people in Lowmarket, six hundred thousand in Meridian, all keeping one hour for somebody who will never know they kept it.',
    'Eight generations of Tenders kept that hour on the voyage. I always thought it was the best thing we ever did.');
  hint('The silent hour. Walk, or keep it.', 6);
  MWS.samiS.goal = { x: 3, z: -44 }; // back to his fans
  after(mwBreach, 19000);
}
function mwBreach() {
  MWS.phase = 'rescue'; G.windOn = true; G.musicSilentUntil = 0; G.musicForce = 'fight'; G.checkpoint = { x: 0, z: -10 };
  SFX.rumble(3); SFX.thunder(); shake(1.4); groan();
  MWS.cover.visible = false; MWS.hole.visible = true; MWS.breach.on = true; MWS.alarm.intensity = 40;
  for (let i = 0; i < 40; i++) spark(rnd(-8, 8), .2, -38.5, 0xd8e8ff, 1, 6);
  MWS.civs.filter(c => c.rescue).forEach(c => { c.h.root.visible = true; });
  // fallen stock pins one of them
  MWS.pinCrate = crate(MWS.pinned.x + .1, MWS.pinned.z - .2, 1.1);
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'LOWMARKET AIR';
  objective('Get them behind Bulkhead Eight');
  say('The floor of the yard opens like a mouth.',
    L('IDRIS~', 'Tender! Section Eight\'s gone, the whole yard\'s open to space—'),
    L('TENDER', 'I can see it. Everyone toward me. Behind the Eight!'),
    'The air goes past me toward the stars like it has somewhere better to be.');
  hint(`${KEY.use} on a person: they hold on and follow · three at a time`, 7);
  after(() => hint('Red ring: something is falling there. Move.', 5), 9000);
}
function mwSealDone() {
  MWS.phase = 'sealed'; G.sealed = true; G.windOn = false; G.musicForce = null; G.musicSilentUntil = G.t + 9999; MWS.bk.on = true; MWS.alarm.intensity = 0;
  MWS.panelScr.material = M.screen; SFX.door(); SFX.big(); shake(.8);
  let lost = 0; for (const c of MWS.civs) if (c.rescue && c.state !== 'safe') { lost++; c.state = 'lost'; c.h.root.visible = false; }
  objective('');
  say({ who: '', text: '', dur: 2.5 },
    'Bulkhead Eight comes down on its own weight, the way it was built to, three hundred years ago, by people who knew this day would come.',
    'Sixty-one on the far side. I count them. I make myself count every one.',
    L('IDRIS~', '...'),
    'Idris doesn\'t say anything. He doesn\'t say anything for a long time.',
    'Three hundred and forty, by morning.',
    'Through the port in the bulkhead I can see the edge of the hole. The plates are bent down. Out. Toward space.',
    'Nothing hit it. It broke.',
    { fn: () => after(() => endMission('It wasn\'t hit. It broke.', `Brought through Bulkhead Eight: ${MWS.rescued}${lost ? ` · Left in the lane: ${lost}` : ''} · Behind it: 61, Sami Coldwright among them · By morning: 340 · Day 41, Midwatch`), 1500) });
}
if (MW) MH.intro = () => {
  objective('Find Sami at the lantern');
  say('Day forty-one. Midwatch.', 'Forty days of medals since the Patient Ox. The Council likes me on a stage. Tonight the stage is a lamp post.',
    L('IDRIS~', 'You\'re on in five. Sami says he\'s got a joke for you. I apologise in advance.'),
    L('TENDER', 'You always apologise in advance.'), L('IDRIS~', 'Saves time.'));
  hint(COARSE ? 'Left stick moves · drag to look' : 'WASD moves · drag to look', 6);
};
if (MW) MH.update = dt => {
  const p = player, S = MWS;
  // Sami at the lantern
  if (S.phase === 'festival' && !S.samiMet && Math.hypot(p.x - S.samiS.x, p.z - S.samiS.z) < 3.4) {
    S.samiMet = true; flushStale(0);
    say(L('SAMI', 'Commander. It\'s eleven fifty-nine, which means it\'s nearly the hour, which means—'),
      L('TENDER', 'Sami.'), L('SAMI', 'Why did the air plant break up with the reservoir?'), L('TENDER', 'Don\'t.'),
      L('SAMI', 'It needed space.'), 'It is the worst joke I have ever heard. I will think about it every day for the rest of my life.',
      L('SAMI', 'Light it before the bell, or they\'ll say we did it wrong. Then I\'m back to the fans. If the air stops, it\'s my fault. If it doesn\'t, nobody notices.'),
      { fn: () => { S.samiDone = true; objective('Light Lowmarket\'s first lantern'); hint(`${KEY.use} at the lantern post`, 6); } });
  }
  if (S.phase === 'rescue' || S.phase === 'seal') {
    S.air = Math.max(0, S.air - dt / 120); $('fuelbar').style.width = (S.air * 100).toFixed(1) + '%';
    // decompression: everything on this side of the Eight is pulled toward the tear
    if (G.windOn) {
      const pull = z => z < -14 && z > -36.9 ? 6.2 / (1 + Math.abs(z + 38.5) * .22) : 0;
      const wp = pull(p.z); if (wp && p.state !== 'dodge') moveCircle(p, -p.x * .05 * dt, -wp * dt * .62, .38);
      for (const c of crates) { const w = pull(c.z); if (w) c.vz -= w * dt * 1.6; if (c.z < -36.3 && !c.gone) { c.gone = true; c.m.visible = false; c.x = 99; c.z = 99; spark(c.m.position.x, 0, -38.5, 0xd8e8ff, 5, 4); } }
      if (Math.random() < dt * 30) spark(rnd(-8, 8), -.2, -38.5 + rnd(-1.2, 1.2), 0xd8e8ff, 1, 3);
      S.hzT = (S.hzT || 2) - dt;
      if (S.hzT <= 0 && p.z < -14.5) { S.hzT = rnd(2.2, 3.6); MWS.dropHazard(clamp(p.x + rnd(-1.6, 1.6), -3, 3) * (p.z < -30 ? 2.5 : 1), clamp(p.z + rnd(-2.5, .5), -36, -15)); }
    }
    for (let i = S.hazards.length - 1; i >= 0; i--) {
      const h = S.hazards[i]; h.t += dt;
      if (h.t < 1.1) { h.ring.material.opacity = .4 + .5 * Math.abs(Math.sin(h.t * 12)); h.ring.scale.setScalar(.6 + h.t * .4); }
      else if (h.t < 1.35) { h.beam.position.y = lerp(12, .25, (h.t - 1.1) / .25); }
      else if (!h.hit) { h.hit = true; scene.remove(h.ring); SFX.clang(); shake(.3); spark(h.x, .2, h.z, 0xffd090, 8, 4);
        if (Math.hypot(p.x - h.x, p.z - h.z) < 1.25) hurtPlayer(18, (p.x - h.x) || .1, (p.z - h.z) || .1); }
      else if (h.t > 4) { scene.remove(h.beam); S.hazards.splice(i, 1); }
    }
    // people: cling, follow, cross the line
    const fol = S.civs.filter(c => c.state === 'follow');
    fol.forEach((c, i) => {
      const f = facingVec(p.yaw), tx = p.x - f[0] * (1 + i * .85), tz = p.z - f[1] * (1 + i * .85), d = Math.hypot(tx - c.x, tz - c.z);
      if (d > .2) { const a = Math.atan2(tx - c.x, tz - c.z); c.speed = Math.min(5.4, d * 3.2); c.yaw += angDiff(c.yaw, a) * Math.min(1, dt * 8); moveCircle(c, Math.sin(a) * c.speed * dt, Math.cos(a) * c.speed * dt, .3); } else c.speed = 0;
      if (c.z > -13.2) { c.state = 'safe'; c.goal = { x: rnd(-7, 7), z: rnd(-9, -3) }; S.rescued++; G.count = S.rescued; bigCount(S.rescued);
        if (S.rescued === 1) say('One.'); }
    });
    if (S.pinCrate && !S.beats.pinHint && Math.hypot(p.x - S.pinned.x, p.z - S.pinned.z) < 2.5 && mwPinned(S.pinned)) { S.beats.pinHint = 1; hint(`She's pinned · ${KEY.sh} the crate off her`, 5); }
    if (S.phase === 'rescue' && (S.air < .22 || S.civs.every(c => !c.rescue || c.state === 'safe'))) {
      S.phase = 'seal'; G.musicForce = 'fight'; objective('Seal Bulkhead Eight'); hint(`Hold ${KEY.use} at the panel beside the Eight`, 8); flushStale(0);
      say(L('IDRIS~', 'Plant crew\'s on the far side of the tear. Sixty of them. Sami\'s with them.'),
        L('IDRIS~', 'Tender, the air plant can\'t hold the whole district. If the Eight stays open, Lowmarket goes.'),
        'Forty thousand on this side. Sixty-one on that one. I\'m very good at arithmetic. I have always hated that about myself.');
    }
    if (S.phase === 'seal') {
      const near = Math.hypot(p.x - 4.6, p.z + 12.6) < 2.1 && p.z > -13.6;
      if (near && G.useHeld && G.input) {
        S.sealP = Math.min(1, S.sealP + dt / 9); p.state = 'use'; p.st = 0; p.dur = .3; hint(`Sealing Bulkhead Eight… ${Math.round(S.sealP * 100)}%`, .4);
        if (S.sealP > .05 && !S.beats.s1) { S.beats.s1 = 1; flushStale(0); say(L('SAMI~', 'Tender? We\'re at the plant door. There\'s a lot of us. The floor\'s gone between—', { keep: true })); }
        if (S.sealP > .4 && !S.beats.s2) { S.beats.s2 = 1; say(L('IDRIS~', 'Sami.'), L('SAMI~', 'I know. I know. It\'s okay.')); }
        if (S.sealP > .75 && !S.beats.s3) { S.beats.s3 = 1; say(L('SAMI~', 'It\'s on the hour, you know. I had one ready. It was a good one.')); }
        if (S.sealP >= 1) mwSealDone();
      }
      S.slabT = 6.6 * (1 - S.sealP);
    }
    if (S.air <= 0 && S.phase !== 'sealed' && !G.failed) {
      G.failed = true; G.input = false; G.reloadOnRetry = true; $('deadline').textContent = 'The air plant can\'t hold. Lowmarket goes, all forty thousand of it. The Eight has to come down.'; $('dead').hidden = false;
    }
  }
  // the crowd and the saved stand and watch; the saved walk into the square
  for (const c of S.civs) {
    if (c.state === 'safe' && c.goal) { const d = Math.hypot(c.goal.x - c.x, c.goal.z - c.z); if (d > .3) { const a = Math.atan2(c.goal.x - c.x, c.goal.z - c.z); c.speed = 2.4; c.yaw += angDiff(c.yaw, a) * Math.min(1, dt * 6); moveCircle(c, Math.sin(a) * 2.4 * dt, Math.cos(a) * 2.4 * dt, .3); } else { c.speed = 0; c.yaw += angDiff(c.yaw, Math.atan2(-c.x, -14 - c.z)) * dt * 2; } }
    c.phase += dt * strideRate(c.speed || 0);
    const st = c.state === 'wait' ? 'cower' : c.state === 'crowd' ? 'lantern' : c.state === 'follow' && !c.speed ? 'idle' : 'idle';
    c.h.root.position.set(c.x, 0, c.z); c.h.root.rotation.y = c.yaw;
    c.h.pose(poseFor({ state: st, t: G.t + c.x, phase: c.phase, speed: c.speed || 0 }), 8, dt);
  }
  // Sami walks back to his fans
  const sm = S.samiS;
  if (sm.goal) { const d = Math.hypot(sm.goal.x - sm.x, sm.goal.z - sm.z); if (d > .3) { const a = Math.atan2(sm.goal.x - sm.x, sm.goal.z - sm.z); sm.speed = 2.2; sm.yaw += angDiff(sm.yaw, a) * Math.min(1, dt * 5); sm.x += Math.sin(a) * 2.2 * dt; sm.z += Math.cos(a) * 2.2 * dt; } else { sm.speed = 0; sm.yaw = 0; } }
  else sm.yaw += angDiff(sm.yaw, Math.atan2(p.x - sm.x, p.z - sm.z)) * dt * 4;
  sm.phase += dt * (4 + sm.speed * 2);
  S.sami.root.position.set(sm.x, 0, sm.z); S.sami.root.rotation.y = sm.yaw;
  S.sami.pose(poseFor({ state: S.samiMet && !S.samiDone ? 'talk' : 'idle', t: G.t, phase: sm.phase, speed: sm.speed }), 8, dt);
};
if (MW) MH.world = dt => {
  const S = MWS;
  S.fans.forEach((f, i) => f.rotation.z += dt * (G.windOn ? 9 : 3) * (i % 2 ? 1 : -1));
  S.slabY = damp(S.slabY, S.slabT, 6, dt); S.slab.position.y = 3.2 + S.slabY;
  if (S.lanternMat.emissiveIntensity > 0) { S.lanternLight.intensity = 24 + Math.sin(G.t * 9) * 2; }
  for (const l of S.lanterns) if (l.m.visible) { l.m.position.y += l.vy * dt; l.m.position.x += Math.sin(G.t * .5 + l.ph) * dt * .2 + (G.windOn ? 0 : 0); if (l.m.position.y > 60) l.m.position.y = 3.5; }
  if (S.alarm.intensity > 0) S.alarm.intensity = 40 * (.55 + .45 * Math.sin(G.t * 5));
};

