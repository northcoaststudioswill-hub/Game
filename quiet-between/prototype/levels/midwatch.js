// midwatch: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { $, SAVE, COARSE, HR, LMK, MER, handLantern, handTo,  G, KEY, L, M, MD, MH, MWS, NUM, SFX, TEX, USES, angDiff, bigCount, blockers, box, canvasTex, cap1, clamp, crates, damp, facingVec, flushStale, hemi, hint, humanoid, hurtPlayer, inWalk, keyLight, lerp, level, mat, moveCircle, mwLightLantern, mwPinned, mwSealDone, objective, player, poseFor, rnd, say, scene, shake, spark, strideRate, tone } = ctx;
  // from prototype/src/levels/19-chapter-three-midwatch-day-41-lowmarke.js
  {
  scene.background.set(0x05070c); scene.fog.color.set(0x080b12); scene.fog.near = 60; scene.fog.far = 1500;
  hemi.color.set(0x8494c4); hemi.groundColor.set(0x6a4426); hemi.intensity = 1.5; keyLight.color.set(0xa8b6e0); keyLight.intensity = .55;
  player.x = 0; player.z = -2.6; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -9 };
  // the streets, the bulkhead and the plant are 43b's; the drum overhead is the Floor's own (43), at midnight
  const K = LMK.K, lin = K.lin;
  // Bulkhead Eight: a district door, open for three hundred years
  MWS.slab = new THREE.Group(); MWS.slab.position.set(0, 3.2 + 6.6, -14); level.add(MWS.slab); LMK.slab(MWS.slab); MWS.slabY = 6.6; MWS.slabT = 6.6;
  MWS.bk = { x0: -3.6, x1: 3.6, z0: -14.3, z1: -13.7, on: false }; blockers.push(MWS.bk);
  blockers.push({ x0: -4.45, x1: -3.55, z0: -14.5, z1: -13.5 }, { x0: 3.55, x1: 4.45, z0: -14.5, z1: -13.5 });
  MWS.panelScr = box(.05, .5, .38, M.stripRed, 4.68, 1.3, -12.9, level);
  blockers.push({ x0: 4.6, x1: 5.2, z0: -13.2, z1: -12.6 });
  // the yard floor, laid over Section Eight: setts, plate, two metres of water for shielding, plate again, the old keel, then nothing
  MWS.cover = new THREE.Group(); level.add(MWS.cover); LMK.yardLid(MWS.cover);
  const hole = new THREE.Group(); level.add(hole); hole.visible = false; MWS.hole = hole;
  { const R = K.R, st = TEX.stars.clone(); st.wrapS = THREE.RepeatWrapping; st.repeat.set(1, 1); st.wrapT = THREE.RepeatWrapping; st.needsUpdate = true; MWS.stars = st;
    const sg = new THREE.SphereGeometry(70, 32, 20, 0, Math.PI); sg.rotateX(Math.PI / 2); const P = sg.attributes.position; let up = 0; for (let i = 0; i < P.count; i++) up += P.getY(i); if (up > 0) sg.rotateZ(Math.PI); // the half that's under the street
    const sky = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: st, side: THREE.DoubleSide, fog: false, color: new THREE.Color(3.4, 3.4, 3.6) })); sky.position.set(0, -3.4, -38.5); hole.add(sky);
    const o = { flat: 1, zone: 2 }, lay = [[0, -.18, '#7a705f', 'stone'], [-.18, -.42, '#5a666a', 'plate'], [-.42, -1.9, '#4c7488', 'wood'], [-1.9, -2.2, '#5a666a', 'plate'], [-2.2, -3.4, '#2c3236', 'plate']];
    for (const [za, sg_] of [[-37, 1], [-40, -1]]) { for (const [y1, y0, c, k] of lay) for (let x = -9.8; x < 9.7; x += .7) { const d = R(0, .34) * (y1 < -1 ? 1.4 : 1); K.box(k, lin(c).map(v => v * R(.8, 1.15) * (k === 'wood' ? 1.05 : 1)), x, x + .72, y0, y1, za + sg_ * (.5 - d) - .5, za + sg_ * (.5 - d) + .5, o); }
      for (let i = 0; i < 26; i++) { const x = R(-9.6, 9.6), l = R(.4, 1.3), g = new THREE.BoxGeometry(R(.5, 1.2), .07, l); g.translate(0, 0, -sg_ * l / 2); K.put('plate', K.at(g, x, i % 3 ? -.4 : -2, za + sg_ * .1, sg_ * -R(.7, 1.35), R(-.2, .2), R(-.15, .15)), lin(['#7a878c', '#5e6a70', '#8a7f6a'][i % 3]), o); } // every plate bent the same way: down, and out
      for (let i = 0; i < 30; i++) { const l = R(.2, .9); K.put('wood', K.at(new THREE.ConeGeometry(R(.03, .09), l, 5), R(-9.6, 9.6), -1.9 - l / 2 + .1, za - sg_ * R(0, .15), Math.PI + R(-.2, .2)), lin('#d4ecf6').map(v => v * 1.6), o); } } // what's left of the water, frozen as it went
    for (const x of [-7.4, -3.4, .8, 4.6, 8.2]) { const b = R(-.25, .25), broke = x === .8 || x === -3.4; for (const [a, c] of broke ? [[-41, -39.3], [-37.5, -36]] : [[-41, -36]]) { K.put('plate', K.at(K.cube(-.09, .09, -.45, .45, a + 38.5, c + 38.5), x, -2.9, -38.5, broke ? (a < -40 ? .16 : -.16) : 0, b * .3), lin('#6a5444'), o); for (const y of [-.45, .45]) K.put('plate', K.at(K.cube(-.26, .26, y - .05, y + .05, a + 38.5, c + 38.5), x, -2.9, -38.5, broke ? (a < -40 ? .16 : -.16) : 0, b * .3), lin('#7a6250'), o); } }
    K.flush(hole); const rim = new THREE.Mesh(new THREE.PlaneGeometry(19, 3.4), new THREE.MeshBasicMaterial({ color: 0x6aa8d8, transparent: true, opacity: .025, blending: THREE.AdditiveBlending, depthWrite: false })); rim.rotation.x = -Math.PI / 2; rim.position.set(0, -.5, -38.5); hole.add(rim);
    // everything loose, going out: streaks of air, and paper, pennants, somebody's hat
    const N = COARSE ? 46 : 90, im = MWS.gale = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .8, fog: false }), N); im.frustumCulled = false; im.visible = false; level.add(im); MWS.galeP = [];
    for (let i = 0; i < N; i++) { const air = i % 2; MWS.galeP.push({ air, x: rnd(-1, 1), y: rnd(.1, 1), u: Math.random(), v: rnd(.5, 1.1), s: air ? [.004, .004, rnd(1, 2.6)] : [rnd(.08, .22), .008, rnd(.08, .26)], r: rnd(0, 6) }); im.setColorAt(i, new THREE.Color(...(air ? [.55, .68, .8] : lin(['#e8dcc0', '#d8542a', '#e8b030', '#c8d4d8', '#2f7a8a'][i % 5])))); } }
  MWS.breach = { x0: -9, x1: 9, z0: -40.1, z1: -36.9, on: false }; blockers.push(MWS.breach);
  MWS.fans = LMK.fans;
  // stalls and awnings along the lane and the square; laundry across the street
  const stall = (x, z, rot = 0) => {
    const c = Math.cos(rot), sn = Math.sin(rot); blockers.push({ x0: x - (Math.abs(c) * .9 + Math.abs(sn) * .4), x1: x + (Math.abs(c) * .9 + Math.abs(sn) * .4), z0: z - (Math.abs(sn) * .9 + Math.abs(c) * .4), z1: z + (Math.abs(sn) * .9 + Math.abs(c) * .4), y1: .9 }); }; // the stalls themselves are 43b's
  stall(-8, -3, Math.PI / 2); stall(-8, -10, Math.PI / 2); stall(8, -4, -Math.PI / 2); stall(8, -11, -Math.PI / 2); stall(-4.5, -1.2); stall(4.5, -1.2);
  // the first lantern: a post in the square, dark until she lights it
  { const o = { flat: 1, zone: 0 }, ir = [.07, .08, .085], br = lin('#c9a050'), put = (k, g, c) => K.put(k, g, c, o), cyl = (a, b, h, x, y, z, n = 10) => K.at(new THREE.CylinderGeometry(a, b, h, n), x, y, z);
    put('stone', cyl(.4, .44, .16, 0, .08, -7, 8), lin('#cbbfa8')); put('iron', cyl(.1, .17, .5, 0, .4, -7), ir); put('iron', cyl(.055, .085, 3, 0, 2, -7), ir); for (const y of [.66, 1.4, 3.4]) put('iron', K.at(new THREE.TorusGeometry(.085, .028, 6, 12), 0, y, -7, Math.PI / 2), br);
    put('iron', K.at(new THREE.TorusGeometry(.4, .03, 6, 14, Math.PI), .4, 3.5, -7), ir); put('iron', cyl(.004, .012, .22, 0, 3.6, -7), br); put('iron', cyl(.012, .012, .16, .8, 3.44, -7, 5), ir); put('iron', cyl(.06, .2, .1, .8, 3.52, -7), br); put('iron', cyl(.13, .09, .05, .8, 2.88, -7), br);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .2 + (i % 3) * .06; K.put('leaf', K.at(new THREE.IcosahedronGeometry(.09, 0), Math.cos(a) * r, .24, -7 + Math.sin(a) * r), lin(['#e8604a', '#f0c050', '#6b9a44', '#f0b8c0'][i % 4]), o); } // what people leave at the foot of it
    K.flush(level); }
  MWS.lanternMat = new THREE.MeshStandardMaterial({ color: 0xb09468, emissive: 0xff9838, emissiveIntensity: 0, roughness: .8 });
  if (SAVE.lantern) { // the picture Sami let her choose, by day, over the socks (lowmarket.js): brushed on the paper, and it only really shows once it's lit
    const t = canvasTex(1024, 512, (g, W, H) => { g.fillStyle = '#fff2dc'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(150,96,40,${.02 + (i % 5) * .012})`; g.fillRect(0, (i * 53) % H, W, 2); } g.strokeStyle = g.fillStyle = '#2a120a'; g.lineWidth = 17; g.lineCap = g.lineJoin = 'round';
      for (const cx of [256, 768]) { g.save(); g.translate(cx, H / 2); g.beginPath(); if (SAVE.lantern === 'fan') { g.arc(0, 0, 118, .15, 6.2); g.stroke(); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(8, -16); g.quadraticCurveTo(52, -62, 24, -98); g.lineTo(-16, -96); g.quadraticCurveTo(-4, -50, -8, -16); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); }
        else if (SAVE.lantern === 'kettle') { g.moveTo(-84, 84); g.quadraticCurveTo(-104, -28, -34, -48); g.lineTo(38, -48); g.quadraticCurveTo(104, -28, 86, 84); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(88, 22); g.quadraticCurveTo(134, 6, 142, -42); g.stroke(); g.beginPath(); g.arc(0, -50, 62, 3.4, 6.02); g.stroke(); g.beginPath(); g.arc(0, -60, 9, 0, 7); g.fill(); g.lineWidth = 9; for (const x of [150, 174]) { g.beginPath(); g.moveTo(x, -66); g.bezierCurveTo(x + 20, -88, x - 18, -104, x + 4, -128); g.stroke(); } }
        else { g.moveTo(-34, -112); g.lineTo(-30, 22); g.quadraticCurveTo(-30, 60, 6, 74); g.lineTo(72, 100); g.quadraticCurveTo(112, 104, 104, 62); g.quadraticCurveTo(98, 40, 40, 6); g.lineTo(38, -112); g.closePath(); g.stroke(); g.lineWidth = 11; g.beginPath(); for (const y of [-84, -64]) { g.moveTo(-32, y); g.lineTo(38, y); } g.moveTo(-28, 30); g.quadraticCurveTo(6, 20, 22, 2); g.stroke(); g.lineWidth = 6; for (const [x, y] of [[64, 66], [0, -20]]) for (const d of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + d, y - 11); g.lineTo(x + d, y + 11); g.moveTo(x - 11, y + d); g.lineTo(x + 11, y + d); g.stroke(); } } g.restore(); } });
    MWS.lanternMat.map = MWS.lanternMat.emissiveMap = t; }
  MWS.lantern = new THREE.Mesh(LMK.lantern(.3, .62), MWS.lanternMat); MWS.lantern.position.set(.8, 3.2, -7); if (SAVE.lantern) MWS.lantern.rotation.y = -Math.PI / 2; level.add(MWS.lantern);
  blockers.push({ x0: -.25, x1: .25, z0: -7.25, z1: -6.75 });
  MWS.lanternLight = new THREE.PointLight(0xffa850, 0, 22, 1.3); MWS.lanternLight.position.set(.8, 3, -7); scene.add(MWS.lanternLight);
  MWS.alarm = new THREE.PointLight(0xffa050, 20, 26, 1.2); MWS.alarm.position.set(0, 5.4, -7.5); // the square's own light, until it's the alarm
  scene.add(MWS.alarm);
  if (!HR) { // everything from here down is that night, and hour.js comes back to these streets months after it
  // the crowd in the square, each with a lantern
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.15, .4) });
  const civCols = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x4a4a4a, 0x202020], [0x3a5a4a, 0x1a261e]];
  const civ = (x, z, o = {}) => { const cc = civCols[(Math.random() * civCols.length) | 0]; const h = humanoid({ suit: cc[0], trim: cc[1], visor: 0x2a1c10, kind: 'civ', crowd: o.crowd, scale: o.scale || rnd(.88, 1) });
    h.root.position.set(x, 0, z); return { h, x, z, yaw: o.yaw || 0, state: o.state || 'crowd', phase: rnd(0, 6), speed: 0 }; };
  for (const [x, z] of [[-4, -4], [-2.4, -3.3], [3, -3.8], [4.4, -5.2], [-5.2, -8.5], [5.6, -9], [-3, -11.5], [3.4, -12]]) {
    const c = civ(x, z, { state: 'crowd' }); c.yaw = Math.atan2(0 - x, -7 - z); handLantern(c.h, lampMat); MWS.civs.push(c);
  }
  // the people who will need her: in the lane and the near yard; one pinned under fallen stock
  const spots = [[-2.4, -17], [2.6, -19.5], [-2.2, -23.5], [1.9, -27.5], [-6.2, -32], [5.6, -31.6], [-3.2, -35.3], [3.4, -35.6], [7.2, -33.8], [.3, -21.5]];
  // each has a name, and says one thing when she takes hold of them (the Bible: count them, every one)
  const WHO = [['Teodora', 'My stall. My whole stall went in. Thirty years of—yes. Yes, I\'m holding.'], ['Kasimir', 'I sell the lanterns. I sold them all tonight. Isn\'t that funny.'],
    ['Laila', 'I can\'t feel my ears. Is that the air? That\'s the air, isn\'t it.'], ['Joss', 'Are you the one off the poster?'],
    ['Nadia', 'My brother\'s at the plant. He\'s at the plant, Commander.'], ['Piet', 'Ninety-one years and I\'ve never once been pulled anywhere. Go on, then.'],
    ['Amara', 'Don\'t let go of me. Don\'t you dare let go of me.'], ['Dima', 'I had the lantern. I dropped the lantern. Sorry. Sorry.'],
    ['Marek', 'I\'m fine, I\'m fine, take her first—fine, both of us.'], ['Yusra', 'The crate. It moved. Thank you. Thank you.']];
  spots.forEach(([x, z], i) => { const c = civ(x, z, { state: 'wait', scale: i === 3 ? .72 : undefined, crowd: [4, 5, 10, 3, 2, 11, 6, 9, 17, 12][i] }); c.yaw = rnd(-1, 1); c.rescue = true; c.name = WHO[i][0]; c.grab = WHO[i][1]; MWS.civs.push(c); c.h.root.visible = false; });
  MWS.saved = [];
  MWS.pinned = MWS.civs[MWS.civs.length - 1]; MWS.pinCrate = null;
  // Sami Coldwright: nights at the Number Four air plant, a terrible joke on the hour
  MWS.sami = humanoid({ name: 'SAMI', kind: 'civ', suit: 0xd07a2a, trim: 0x3a2412, visor: 0x9fd2ff, stripe: 0xe8e0c8 }); MWS.sami.root.position.set(2, 0, -6.2);
  MWS.samiS = { x: 2, z: -6.2, yaw: Math.PI * .8, state: 'idle', phase: 0, speed: 0, goal: null };
  // floating lanterns released when she lights the first one
  { const N = COARSE ? 60 : 130, im = MWS.sky = new THREE.InstancedMesh(LMK.lantern(.11, .24), new THREE.MeshBasicMaterial({ color: 0xffffff }), N); im.frustumCulled = false; im.visible = false; level.add(im);
    for (let i = 0; i < N; i++) { im.setColorAt(i, new THREE.Color(...[[2.6, 1.2, .4], [2.6, 1.5, .6], [2.5, .8, .3]][i % 3])); const near = i < 46; MWS.lanterns.push({ m: { visible: false, position: new THREE.Vector3(near ? rnd(-9, 9) : rnd(-60, 60), near ? 1.7 : rnd(6, 14), near ? rnd(-13, -1) : rnd(-80, 20)) }, vy: rnd(.35, .8), ph: rnd(0, 6), d: rnd(0, 7) }); } }
  const warnGeo = new THREE.RingGeometry(.85, 1.15, 32);
  MWS.dropHazard = (x, z) => {
    const ring = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .7, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .04, z); scene.add(ring);
    const beam = new THREE.Group(); box(.3, .07, 2.3, M.beam, 0, .16, 0, beam); box(.3, .07, 2.3, M.beam, 0, -.16, 0, beam); box(.07, .3, 2.3, M.dark, 0, 0, 0, beam); beam.position.set(x, 12, z); scene.add(beam); beam.rotation.set(rnd(-.12, .12), rnd(0, 3), rnd(-.3, .3)); // a length of somebody's roof frame
    MWS.hazards.push({ x, z, t: 0, ring, beam, hit: false });
  };
  USES.push({ id: 'lantern', x: 0, z: -7, r: 2.2, can: () => MWS.phase === 'festival' && MWS.samiDone && !MWS.flame.on, use: () => MWS.flame.start() });
  USES.push({ id: 'seal', x: 4.6, z: -12.6, r: 2.1, can: () => MWS.phase === 'seal', use: () => { } });
  MWS.civs.filter(c => c.rescue).forEach((c, i) => USES.push({ id: 'civ' + i, get x() { return c.x; }, get z() { return c.z; }, r: 1.8,
    can: () => MWS.phase === 'rescue' || MWS.phase === 'seal' ? c.state === 'wait' && !mwPinned(c) && MWS.civs.filter(o => o.state === 'follow').length < 3 : false,
    use: () => { c.state = 'follow'; SFX.ui(); if (!MWS.beats.firstGrab) { MWS.beats.firstGrab = 1; say(L('TENDER', 'Hold my belt. Don\'t let go. Don\'t look at the hole.')); } say(L(c.name.toUpperCase(), c.grab)); } }));
  }
  // (the title's main button keeps the menu's Play / Continue label)

  }
  // from prototype/src/levels/19-chapter-three-midwatch-day-41-lowmarke.js
  {
if (!HR) MH.intro = () => {
  objective('Find Sami at the lantern');
  say('Day forty-one. Midwatch.', 'Forty days of medals since the Patient Ox. The Council likes me on a stage. Tonight the stage is a lamp post.',
    L('IDRIS~', 'You\'re on in five. Sami says he\'s got a joke for you. I apologise in advance.'),
    L('TENDER', 'You always apologise in advance.'), L('IDRIS~', 'Saves time.'));
  hint(`${KEY.move} · ${KEY.look}`, 6);
};
  }
  // from prototype/src/levels/19-chapter-three-midwatch-day-41-lowmarke.js
  {
if (!HR) MH.update = dt => {
  const p = player, S = MWS;
  // Sami at the lantern
  if (S.phase === 'festival' && !S.samiMet && Math.hypot(p.x - S.samiS.x, p.z - S.samiS.z) < 3.4) {
    S.samiMet = true; flushStale(0);
    say(L('SAMI', 'Commander. It\'s eleven fifty-nine, which means it\'s nearly the hour, which means—'),
      L('TENDER', 'Sami.'), L('SAMI', 'Why did the air plant break up with the reservoir?'), L('TENDER', 'Don\'t.'),
      L('SAMI', 'It needed space.'), 'It is the worst joke I have ever heard. I will think about it every day for the rest of my life.',
      ...(SAVE.lantern ? { fan: [L('SAMI', 'I put the fan on. Number Four. The whole plant\'s been out to look at it.'), L('SAMI', 'They want one each now.')], kettle: [L('SAMI', 'I put the kettle on. The lantern, I mean.'), L('SAMI', 'That\'s not even the joke. That one just happened.')], sock: [L('SAMI', 'I did the sock. They asked me what it means.'), L('TENDER', 'What did you say?'), L('SAMI', 'I said you\'d explain.')] }[SAVE.lantern] : []),
      L('SAMI', 'Light it before the bell, or they\'ll say we did it wrong. Then I\'m back to the fans. If the air stops, it\'s my fault. If it doesn\'t, nobody notices.'),
      { fn: () => { S.samiDone = true; objective('Light Lowmarket\'s first lantern'); hint(`${KEY.use} at the lantern post`, 6); } });
  }
  if (S.phase === 'silent') { S.silentT = (S.silentT || 0) + dt;
    if (S.silentT > 9 && !S.beats.drift) { S.beats.drift = 1; say('The lanterns overhead are drifting. All of them, the same way. Toward the yard.', 'There\'s no wind on the Floor. There is never wind on the Floor.'); }
    if (S.silentT > 14.5 && !S.beats.groan) { S.beats.groan = 1; tone(38, 2.4, 'sawtooth', .16, -6); tone(55, 1.8, 'sine', .2, -12); shake(.12);
      say('Something under the street groans. Long and low, like a ship I used to know.', 'Nobody moves. You don\'t break the hour. I don\'t either. I\'ll think about that for a long time.'); } }
  if (S.phase === 'rescue' || S.phase === 'seal') {
    S.air = Math.max(0, S.air - dt / 120); $('fuelbar').style.width = (S.air * 100).toFixed(1) + '%';
    // decompression: everything on this side of the Eight is pulled toward the tear
    if (G.windOn) {
      const pull = z => z < -14 && z > -36.9 ? 6.2 / (1 + Math.abs(z + 38.5) * .22) : 0;
      const wp = pull(p.z); if (wp && p.state !== 'dodge') moveCircle(p, -p.x * .05 * dt, -wp * dt * .62, .38);
      for (const c of crates) { if (c === S.pinCrate && !S.pinFree) { if (Math.hypot(c.vx, c.vz) > 1.5) S.pinFree = true; else { c.vx = c.vz = 0; continue; } } /* wedged on her until it's shoved: the wind used to clear it first */ const w = pull(c.z); if (w) c.vz -= w * dt * 1.6; if (c.z < -36.3 && !c.gone) { c.gone = true; c.m.visible = false; c.x = 99; c.z = 99; spark(c.m.position.x, 0, -38.5, 0xd8e8ff, 5, 4); } }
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
    // they walk where she walked. They used to make straight for her back, and a stall in between held them there until the air ran out
    const TR = S.trail || (S.trail = []); { const l = TR[TR.length - 1]; if (!l || Math.hypot(p.x - l[0], p.z - l[1]) > .35) { TR.push([p.x, p.z]); if (TR.length > 400) { TR.splice(0, 100); for (const c of fol) c.at = Math.max(0, (c.at ?? 0) - 100); } } }
    fol.forEach((c, i) => {
      if (c.at === undefined) c.at = Math.max(0, TR.length - 1); c.at = Math.min(c.at, TR.length - 1); const home = p.z > -13.2; let gap = Math.hypot(p.x - TR[TR.length - 1][0], p.z - TR[TR.length - 1][1]); for (let k = TR.length - 1; k > c.at; k--) gap += Math.hypot(TR[k][0] - TR[k - 1][0], TR[k][1] - TR[k - 1][1]);
      const n = TR[c.at], d = Math.hypot(n[0] - c.x, n[1] - c.z), keep = home ? .5 : 1 + i * .85, go = gap + d > keep; if (d < .28 && c.at < TR.length - 1 && go) c.at++;
      if (go && d > .06) { const a = Math.atan2(n[0] - c.x, n[1] - c.z); c.speed = clamp((gap + d - keep) * 3.2, 1.6, 5.4); c.yaw += angDiff(c.yaw, a) * Math.min(1, dt * 8); const st = Math.min(d, c.speed * dt); if (c.over) { c.x += Math.sin(a) * st; c.z += Math.cos(a) * st; c.over += st; if (c.over > .4 && inWalk(c.x, c.z, .3)) c.over = 0; } else moveCircle(c, Math.sin(a) * st, Math.cos(a) * st, .3);
        if (c.n !== n || d < c.near - .03) { c.n = n; c.near = d; c.stuck = 0; } else c.stuck += dt; if (c.stuck > .7) { c.over = .01; c.stuck = 0; } /* no nearer for most of a second (a crate the wind has moved, or sliding to and fro along a stall): over it, and all the way over, till there's clear floor */ } else c.speed = damp(c.speed, 0, 10, dt);
      if (!c.over) for (const o of fol) if (o !== c) { const x = c.x - o.x, z = c.z - o.z, q = Math.hypot(x, z); if (q < .5) moveCircle(c, (q > .01 ? x / q : i - 1) * dt * .9, (q > .01 ? z / q : .5) * dt * .9, .3); }
      if (c.z > -13.2) { c.state = 'safe'; c.goal = { x: rnd(-7, 7), z: rnd(-9, -3) }; S.rescued++; G.count = S.rescued; bigCount(S.rescued);
        S.saved.push(c.name); say([`${c.name}. You're through.`, `I've got you, ${c.name}.`, `${c.name}. Keep walking. Don't look back.`, `That's ${c.name}. Go.`][(S.rescued - 1) % 4]); }
    });
    if (S.pinCrate && !S.beats.pinHint && Math.hypot(p.x - S.pinned.x, p.z - S.pinned.z) < 2.5 && mwPinned(S.pinned)) { S.beats.pinHint = 1; hint(`She's pinned · ${KEY.sh} the crate off her`, 5); }
    if (S.phase === 'rescue' && (S.air < .22 || S.civs.every(c => !c.rescue || c.state === 'safe'))) {
      S.phase = 'seal'; G.musicForce = 'fight'; objective('Seal Bulkhead Eight'); hint(`Hold ${KEY.use} at the panel beside the Eight`, 8); flushStale(0);
      say(L('IDRIS~', 'Plant crew\'s on the far side of the tear. Sixty of them. Sami\'s with them.'),
        L('IDRIS~', 'Tender, the air plant can\'t hold the whole district. If the Eight stays open, Lowmarket goes.'),
        'Forty thousand on this side. Sixty-one on that one. I know some of their names.');
    }
    if (S.phase === 'seal') {
      const near = Math.hypot(p.x - 4.6, p.z + 12.6) < 2.1 && p.z > -13.6;
      const holding = near && G.useHeld && G.input;
      if (holding !== !!S.sealCut) { S.sealCut = holding; G.cut = holding; } // close on her face while her hand is on it
      if (!holding && S.sealP > .08) { S.letGo = (S.letGo || 0) + dt; if (S.letGo > 1.8 && !S.beats.letGo) { S.beats.letGo = 1; say(L('IDRIS~', 'Tender. The air.'), L('IDRIS~', '...Bring it down.')); } } else S.letGo = 0;
      if (holding && S.sealP > .55 && !S.beats.hala) { S.beats.hala = 1; say(L('SAMI~', 'The oil seller\'s here. She says if anybody sees her cousin, she\'s sorry about the shoes. I don\'t know what that means.'), ...(SAVE.cups ? ['I do.'] : [])); }
      if (holding) {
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
    { const P = poseFor({ state: st, t: G.t + c.x, phase: c.phase, speed: c.speed || 0, h: c.h }); if (c.hold) handTo(c.h, P, -1, c.hold); c.h.pose(P, 8, dt); } // a lantern held out to be lit
  }
  // Sami walks back to his fans
  const sm = S.samiS;
  if (sm.goal) { const d = Math.hypot(sm.goal.x - sm.x, sm.goal.z - sm.z); if (d > .3) { const a = Math.atan2(sm.goal.x - sm.x, sm.goal.z - sm.z); sm.speed = 2.2; sm.yaw += angDiff(sm.yaw, a) * Math.min(1, dt * 5); sm.x += Math.sin(a) * 2.2 * dt; sm.z += Math.cos(a) * 2.2 * dt; } else { sm.speed = 0; sm.yaw = 0; } }
  else sm.yaw += angDiff(sm.yaw, Math.atan2(p.x - sm.x, p.z - sm.z)) * dt * 4;
  sm.phase += dt * (4 + sm.speed * 2);
  S.sami.root.position.set(sm.x, 0, sm.z); S.sami.root.rotation.y = sm.yaw;
  S.sami.pose(poseFor({ state: S.samiMet && !S.samiDone ? 'talk' : 'idle', t: G.t, phase: sm.phase, speed: sm.speed, h: S.sami }), 8, dt);
};
  }
  // from prototype/src/levels/19-chapter-three-midwatch-day-41-lowmarke.js
  {
if (!HR) MH.world = dt => {
  const S = MWS;
  S.fans.forEach((f, i) => f.rotation.z += dt * (G.windOn ? 9 : 3) * (i % 2 ? 1 : -1));
  S.slabY = damp(S.slabY, S.slabT, 6, dt); S.slab.position.y = 3.2 + S.slabY;
  if (S.lanternMat.emissiveIntensity > 0) { S.lanternLight.intensity = 24 + Math.sin(G.t * 9) * 2; }
  // the hour: windows go down all over the district, and the lanterns go up, near first and then right round the drum
  const lit = S.phase !== 'festival', on = lit ? 1 : 0, gale = G.windOn ? 1 : 0; S.dim = damp(S.dim ?? 1, lit ? (gale ? .12 + (Math.random() < .06 ? .5 : 0) : .14) : 1, 1.1, dt);
  for (const m of LMK.K.night) m.emissiveIntensity = .85 * S.dim; LMK.globes.material.color.setRGB(.2 + 2.3 * S.dim, .16 + 1.6 * S.dim, .12 + .8 * S.dim); LMK.pools.material.opacity = .14 + .24 * S.dim; MER.hush = S.dim;
  if (on) { S.litT = (S.litT || 0) + dt; MER.U.wave.value = Math.min(1.6, S.litT / 11); }
  LMK.wind = damp(LMK.wind, gale, gale ? 2.2 : .8, dt); LMK.works.color.setScalar(gale ? .5 + .5 * Math.random() : 1);
  const O = S.O = S.O || new THREE.Object3D();
  S.sky.visible = S.lanterns[0].m.visible; if (S.sky.visible) { S.lanterns.forEach((l, i) => { const k = clamp(((S.litT || 0) - l.d) / 1.4, 0, 1), p = l.m.position; if (k > 0) { p.y += l.vy * k * dt; if ((S.silentT || 0) > 7 && !G.sealed) p.z -= dt * (gale ? 3 : .5); p.x += Math.sin(G.t * .5 + l.ph) * dt * .2; if (p.y > 90) p.y = 12; } O.position.copy(p); O.rotation.set(Math.sin(G.t * .8 + l.ph) * .08, 0, Math.cos(G.t * .7 + l.ph) * .08); O.scale.setScalar(k); O.updateMatrix(); S.sky.setMatrixAt(i, O.matrix); }); S.sky.instanceMatrix.needsUpdate = true; }
  S.gale.visible = !!gale; if (gale) { S.galeP.forEach((a, i) => { a.u += dt * a.v * (.35 + a.u * a.u * 1.5); if (a.u > 1) { a.u = 0; a.x = rnd(-1, 1); a.y = rnd(.1, 1); } const u = a.u, z = lerp(-14.5, -38.5, u), w = z > -30 ? 3.2 : 7.5, drop = clamp((u - .86) / .14, 0, 1); O.position.set(a.x * w, a.y * 3.2 * (1 - u * .55) + .15 - drop * 3.5, z); O.rotation.set(a.air ? drop * -.9 : G.t * 5 + a.r, a.air ? 0 : G.t * 3 + a.r, 0); O.scale.set(...a.s); O.updateMatrix(); S.gale.setMatrixAt(i, O.matrix); }); S.gale.instanceMatrix.needsUpdate = true; }
  if (S.hole.visible) S.stars.offset.x += dt * MER.w / Math.PI; // the drum turns, so the stars go by underneath
  S.alarm.intensity = S.phase === 'rescue' || S.phase === 'seal' ? 40 * (.55 + .45 * Math.sin(G.t * 5)) : 20 * S.dim;
};
  }
  if (!HR) flame(ctx);
}

// ================================================================ THE FIRST LIGHT: a taper, a hand round it, and a draught there shouldn't be
// The first lantern comes down on its cord to be lit; then three people come up with theirs, because that's how it's done: everybody gets it from somebody.
// Keep the hand on the side the wind's coming from. It's nearly always coming from the same side, going the same way: toward the yard. What's left of
// the taper goes to somebody (SAVE.light). Kasimir, Dima and Nadia are three of the ten she'll be going back for in about a minute
function flame(ctx) {
  const { COARSE, G, L, MWS, PUFF_TEX, REC, SAVE, SFX, SIDE, TICKS, XS, choose, clamp, damp, handLantern, handTo, hint, level, mwLightLantern, objective, player, poseFor, queue, rnd, saveGame, say, scene } = ctx, PI = Math.PI;
  const S = t => L('SAMI', t), T = t => L('TENDER', t), F = MWS.flame = { on: false, st: 0, k: 1, prog: 0, side: 1, w: 0, lean: 0, t: 0 }; XS.flame = F;
  const FX = .86, FY = 1.36, FZ = -6.62, PX = .5, PZ = -6.22, tall = () => innerWidth < innerHeight; // the flame, where she stands, the wick
  // ---- the taper and its flame, and the light it throws
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8923f, roughness: .35, metalness: .7 }), wax = new THREE.MeshStandardMaterial({ color: 0xe8dcb8, roughness: .7 }), taper = new THREE.Group(); { const a = new THREE.Mesh(new THREE.CylinderGeometry(.007, .009, .16, 8), wax), b = new THREE.Mesh(new THREE.CylinderGeometry(.0115, .0095, .1, 10), brass); a.position.y = -.085; b.position.y = -.21; taper.add(a, b); } taper.visible = false; level.add(taper);
  const tongue = c => { const g = new THREE.SphereGeometry(.5, 12, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + .5, q = 1 - Math.max(0, y - .3) * 1.32; P.setX(i, P.getX(i) * q); P.setZ(i, P.getZ(i) * q); P.setY(i, y * (y > .5 ? 1.25 : 1)); } return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: .92, depthWrite: false, fog: false })); };
  const out = tongue([1.5, .55, .1]), inn = tongue([2.1, 1.5, .7]), fire = new THREE.Group(); fire.add(out, inn); fire.visible = false; level.add(fire); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: 0xff9030, transparent: true, opacity: .26, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), pl = new THREE.PointLight(0xffa050, 0, 5, 1.5); halo.visible = false; scene.add(halo, pl);
  // bits of paper on the wind: which way, and how hard, before it gets there
  const bits = Array.from({ length: COARSE ? 14 : 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.028, .02), new THREE.MeshBasicMaterial({ color: [0xe8604a, 0xf0c050, 0xf4ecd8, 0x6aa8a8][i % 4], side: THREE.DoubleSide, transparent: true })); m.visible = false; level.add(m); return { m, z: rnd(-1, 1), y: rnd(-.3, .5), x: rnd(-.5, .15), s: rnd(.8, 1.3), r: rnd(0, 6) }; });
  // ---- who comes up
  const who = n => MWS.civs.find(c => c.name === n), dim = new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: .8 }), litM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.15, .4) });
  const ST = [
    { cap: 'The first lantern', need: 6.5, open: [S('It only has to catch. I trimmed the wick myself. Twice.')], blow: [S('That\'s only the fans. Put your hand round it.'), T('The fans blow this way, Sami.'), S('...Huh. So they do.')], lit: ['It takes.'] },
    { n: 'Kasimir', cap: 'Kasimir', need: 4, open: ['They come up one at a time with theirs. Everybody gets it from somebody. That\'s the whole idea.', L('KASIMIR', 'I\'ve sold these for thirty years. I\'ve never once been near enough to see it done.')], lit: [L('KASIMIR', 'Oh. That\'s nice, isn\'t it.')] },
    { n: 'Dima', cap: 'Dima', need: 4.5, open: [L('DIMA', 'Can you hold the bottom? I drop things.')], lit: [T('Both hands.'), L('DIMA', 'Both hands. Yes.')] },
    { n: 'Nadia', cap: 'Nadia', need: 5, open: [L('NADIA', 'I\'ve got two. The other one\'s my brother\'s. He\'s on at the plant till six.')], lit: ['It\'s hard work now. I\'ve got my back to it and it still finds the flame.'] } ];
  const come = i => { const c = who(ST[i].n); if (!c) return; c.home = c.home || [c.x, c.z, c.yaw]; c.x = .84; c.z = -7.72; c.yaw = -.12; c.hold = [FX - .03, 1.62, -7.16]; c.state = 'crowd'; c.h.root.visible = true; c.lamp = c.lamp || handLantern(c.h, dim); c.lamp.material = dim; F.who = c; }, go = () => { const c = F.who; if (!c) return; c.hold = null; c.x = [-2.1, -1.2, 2.3][F.st - 1]; c.z = [-5.4, -4.4, -4.9][F.st - 1]; c.yaw = Math.atan2(.4 - c.x, -7 - c.z); F.who = null; };
  const home = () => { for (const n of ['Kasimir', 'Dima', 'Nadia']) { const c = who(n); if (!c || !c.home) continue; [c.x, c.z, c.yaw] = c.home; c.state = 'wait'; c.h.root.visible = false; if (c.lamp) { c.lamp.removeFromParent(); c.lamp = null; } } };
  const cam = () => { const t = tall(); return t ? { p: [FX + 2.5, 1.62, FZ - .28], l: [FX - .5, F.st ? 1.36 : 1.5, FZ - .34], fov: 58 } : { p: [FX + 1.62, 1.56, FZ - .05], l: [FX - .5, F.st ? 1.38 : 1.5, FZ - .2], fov: 45 }; };
  // the wind: goes slack, then a push you can see coming. Each lantern it's steadier, and more one way
  function wind(dt) { F.gt = (F.gt ?? 2.2) - dt; if (F.gt <= 0) { if (F.next) { F.push = F.next; F.next = 0; F.gt = 1.5 + F.st * .45; if (!F.blown) { F.blown = 1; F.bt = G.t; } } else { F.push = F.st * .16; const back = F.blown && F.last > 0 && Math.random() < [.7, .55, .4, .22][F.st]; F.next = back ? -.75 : .8 + F.st * .12; F.last = F.next; F.gt = .75; } }
    F.w = damp(F.w, (F.push || 0) * (1 + .15 * Math.sin(G.t * 7)), 5, dt); F.vis = damp(F.vis || 0, F.next || F.push || 0, 6, dt); REC.loop('mw-gale', Math.abs(F.w) * .1, 1.5, .2); }
  function her(dt) { const p = player, P = poseFor({ state: 'idle', t: G.t, phase: 0, speed: 0, h: p.h }); p.x = PX; p.z = PZ; p.yaw = Math.atan2(FX - PX, FZ - PZ) + .18; const up = F.up || 0; p.z -= up * (F.st ? .27 : .16); /* she leans in with it: her arm isn't long enough to hold it out there on its own */ p.root.position.set(p.x, 0, p.z); p.root.rotation.y = p.yaw; const z = FZ - up * (F.st ? .27 : .16), Y = FY + (F.st ? 0 : up * .2);
    handTo(p.h, P, -1, [FX - .035, Y - .2, z + .02], [1, -.6, 0]); handTo(p.h, P, 1, [FX - .06 + .02 * Math.abs(F.side), Y + .05 - .06 * (1 - Math.abs(F.side)), z + F.side * .15], [.9, -.9, .1], [.3, .05, .3]); P.lWrist = [0, 0, F.side * .5]; P.head[0] = .2; P.head[1] = -.1; P.spine[0] = .08; p.h.pose(P, 13, dt); }
  function tick(dt, I) { const s = ST[F.st]; F.t += dt; wind(dt); if (F.wait) { if (!queue.length && !ctx.capCur || F.t > 9) { F.wait = 0; F.t = 0; if (F.st < 3) { go(); F.st++; begin(); } else { SIDE.stop(); last(); } } draw(dt); return; }
    const w = clamp(I.x, -1, 1); if (I.dx) F.side = clamp(F.side - I.dx * 3, -1, 1); if (w) F.side = clamp(F.side - w * dt * 5.2, -1, 1); else if (!I.held) F.side *= Math.exp(-dt * .55); // her arm gets tired
    F.ease = (F.outs || 0) > 3 ? .6 : 1; // screen left is up the street
    const up = Math.sign(F.w) || 1, cover = clamp(F.side * up, 0, 1), bare = Math.abs(F.w) * F.ease * (1 - cover * .92); F.lean = damp(F.lean, F.w * (1 - cover * .85), 9, dt);
    if (F.k > 0) { F.k = clamp(F.k + (bare > .3 ? -(bare - .2) * .8 : .4) * dt, 0, 1); if (F.k <= 0) { F.dead = G.t; F.outs = (F.outs || 0) + 1; F.prog = Math.max(0, F.prog - .25); REC.sfx('mw-puff') || SFX.ui(); if (!queue.length) say(S(['Nobody saw that.', 'That one was me. I breathed.', 'Take your time. It\'s only everybody.'][(F.outs - 1) % 3])); } } else if (G.t - F.dead > 1.3) { F.k = .75; F.push = 0; F.next = 0; F.gt = 1.6; REC.sfx('mw-lantern', .5); }
    if (F.bt && G.t - F.bt > .9 && s.blow && !s.said) { s.said = 1; say(...s.blow); }
    const near = F.k > .45; F.up = damp(F.up || 0, near && F.t > .8 ? 1 : 0, 2.4, dt); if (F.k > 0 && F.up > .75) F.prog = Math.min(1, F.prog + dt / s.need * clamp(F.k * 1.2, .3, 1)); if (F.prog >= 1) { F.wait = 1; F.t = 0; F.up = 0; REC.sfx('mw-lantern') || SFX.ui(); queue.length = 0; say(...s.lit); if (F.st) { if (F.who && F.who.lamp) F.who.lamp.material = litM; } else { MWS.lanternMat.emissiveIntensity = 1.2; F.hoist = 1; } }
    draw(dt); }
  function draw(dt) { const z = FZ - (F.up || 0) * (F.st ? .27 : .16), Y = FY + (F.st ? 0 : (F.up || 0) * .2), k = F.k, f = 1 + .09 * Math.sin(G.t * 23) + .06 * Math.sin(G.t * 37); taper.position.set(FX, Y, z); taper.rotation.set(-.12, 0, -.2); const h = (.05 + .06 * k) * f; fire.visible = k > 0; fire.position.set(FX, Y - .004, z); fire.rotation.x = -clamp(F.lean, -1, 1) * 1.15; out.scale.set(.03 + .012 * k, h, .03 + .012 * k); inn.scale.set(.015 + .006 * k, h * .55, .015 + .006 * k); halo.visible = k > 0; halo.position.set(FX, Y + .04, z); halo.scale.setScalar((.3 + .5 * k) * f); pl.position.set(FX + .12, Y + .1, z); pl.intensity = k * .8 * f;
    for (const b of bits) { b.z += -F.vis * b.s * dt * 1.7; if (b.z < -1.2) b.z += 2.4; if (b.z > 1.2) b.z -= 2.4; const a = Math.min(1, Math.abs(F.vis) * 1.5); b.m.visible = F.on && a > .12; b.m.material.opacity = a * .9; b.m.position.set(FX + b.x, FY + b.y + Math.sin(G.t * 3 + b.r) * .05, FZ + b.z); b.m.rotation.set(G.t * 4 * b.s + b.r, b.r, G.t * 3); }
    SIDE.arc(0); SIDE.card(F.st || F.prog < 1 ? `<b>${ST[F.st].cap}</b><span style="display:block;height:7px;background:#2c241833;border-radius:2px"><span style="display:block;height:7px;width:${(F.prog * 100).toFixed(0)}%;background:#d8702a;border-radius:2px"></span></span>` : ''); }
  function begin() { const s = ST[F.st]; F.prog = 0; F.up = 0; F.k = Math.max(F.k, .8); F.gt = 1.4; F.push = 0; F.next = 0; F.last = 1; if (F.st) come(F.st); say(...s.open); }
  function start() { F.on = true; F.st = 0; F.prog = 0; F.t = 0; objective(''); taper.visible = true; player.x = PX; player.z = PZ; MWS.samiS.x = -.75; MWS.samiS.z = -8.1; MWS.samiS.goal = null; REC.sfx('mw-lantern', .5); begin();
    SIDE.start({ keep: true, ease: 1, labels: {}, help: () => 'Drag, or left and right: move your hand round the flame', cam, her, tick, stop() { REC.loop('mw-gale', 0, 1.5, .3); fire.visible = halo.visible = false; pl.intensity = 0; for (const b of bits) b.m.visible = false; } }); hint(COARSE ? 'Stick or drag · keep your hand on the side the wind comes from' : 'Left and right · keep your hand on the side the wind comes from', 8); }
  function last() { G.input = false; F.st = 3; const t = tall(), s = MWS.samiS; go(); s.x = 1.35; s.z = -6.9; s.yaw = -PI / 2 + .5; taper.visible = true; SIDE.frame([FX + (t ? 1.7 : 1.5), 1.62, FZ + (t ? 2.4 : 1.75)], [FX - .1, 1.3, FZ - .02], t ? 56 : 44, { cut: true }); SIDE.on.her = her; F.side = .7; F.up = 0; F.gust = 0; fire.visible = halo.visible = true; F.lean = .3; F.k = .7; F.idle = 1;
    say('There\'s about an inch of taper left. It\'s bad luck to blow it out, so somebody has to have it.', { fn: () => choose('The last of the flame.', [
      { text: 'Sami. He hasn\'t got one.', fn: () => fin('sami', [S('I\'m going on shift. We\'re not supposed to have a flame by the fans.'), T('Is that a rule?'), S('It\'s a really good rule.'), 'He takes it anyway. He carries it like an egg.']) },
      { text: 'Nadia\'s other lantern. For her brother.', fn: () => fin('nadia', [L('NADIA', 'I\'ll take it over to him after the hour. He\'ll say he forgot. He never forgets.')]) },
      { text: 'Keep it. Dad used to let me hold the last bit.', fn: () => fin('dad', ['It\'s lighter than I remember. I suppose my hands were smaller.', S('You all right, Commander?'), T('It\'s only smoke.')]) } ]) }); }
  function fin(k, lines) { SAVE.light = k; saveGame(); if (k === 'sami') { handLantern(MWS.sami, litM); } if (k !== 'dad') { taper.visible = false; F.k = 0; } say(...lines, { fn: () => { SIDE.stop(); F.on = false; F.idle = 0; taper.visible = fire.visible = halo.visible = false; pl.intensity = 0; home(); player.x = 0; player.z = -5.4; player.yaw = PI; mwLightLantern(); } }); }
  // the lantern comes down on its cord to be lit, and goes up again after
  let ly = 3.2; setTimeout(() => TICKS.push(dt => { const low = F.on && F.st === 0 && !F.hoist; ly = damp(ly, low ? 1.98 : 3.2, low ? 3 : 1.6, dt); MWS.lantern.position.y = ly; cord.visible = ly < 3.15; cord.scale.y = Math.max(.01, 3.44 - ly - .3); cord.position.y = 3.44 - cord.scale.y / 2; if (F.on && F.hoist) { MWS.lanternLight.position.y = ly; MWS.lanternLight.intensity = damp(MWS.lanternLight.intensity, 14, 1.5, dt); } if (F.idle) { F.t += dt; draw(dt); SIDE.card(''); } }), 0);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 5), new THREE.MeshStandardMaterial({ color: 0x4a3a24, roughness: 1 })); cord.position.set(.8, 3, -7); cord.visible = false; level.add(cord);
  F.start = start;
}
