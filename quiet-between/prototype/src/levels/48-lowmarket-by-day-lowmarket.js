// ================================================================ LOWMARKET BY DAY (#lowmarket)
const LMS = { seen: {} };
if (LM) {
  player.x = 0; player.z = -1.5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 }; MER.day = .32;
  const cloth = [0x9a3b2a, 0x2f6a7a, 0xb08a2a, 0x5a3a6a, 0x3a7a4a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .9, side: THREE.DoubleSide }));
  for (const [x, z, rot] of [[-8, -3, Math.PI / 2], [-8, -10, Math.PI / 2], [8, -4, -Math.PI / 2], [8, -11, -Math.PI / 2], [-4.5, -1.2, 0], [4.5, -1.2, 0]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; level.add(g); box(1.8, .9, .8, M.crate, 0, .45, 0, g, 1);
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), cloth[(WRNG() * cloth.length) | 0]); aw.position.set(0, 2.2, .1); aw.rotation.x = -1.1; g.add(aw);
    box(.06, 2.2, .06, M.beam, -1, 1.1, -.35, g); box(.06, 2.2, .06, M.beam, 1, 1.1, -.35, g);
    for (let k = 0; k < 5; k++) box(wr(.15, .3), wr(.1, .25), wr(.15, .3), cloth[k % 5], wr(-.7, .7), .98, wr(-.25, .25), g); // goods on the counter
    const c = Math.abs(Math.cos(rot)), sn = Math.abs(Math.sin(rot)); blockers.push({ x0: x - (c * .9 + sn * .4), x1: x + (c * .9 + sn * .4), z0: z - (sn * .9 + c * .4), z1: z + (sn * .9 + c * .4), y1: .9 }); }
  // Bulkhead Eight, open as it has been for three hundred years, its number high on the frame
  box(.9, 8, 1, M.beam, -4, 4, -14, level); box(.9, 8, 1, M.beam, 4, 4, -14, level); box(9, 1.3, 1, M.beam, 0, 8, -14, level); box(8.9, .25, 1.02, M.hazard, 0, 7.3, -14, level, .5);
  blockers.push({ x0: -4.45, x1: -3.55, z0: -14.5, z1: -13.5 }, { x0: 3.55, x1: 4.45, z0: -14.5, z1: -13.5 });
  { const nine = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; g.font = 'bold 100px monospace'; g.fillText('8', 34, 100); }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: nine })); m.position.set(0, 8, -13.48); level.add(m); }
  // Number Four air plant at the back of the yard: three fans turning behind grilles
  LMS.fans = []; for (const fx_ of [-5.5, 0, 5.5]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, .22, 8, 32), M.beam); ring.position.set(fx_, 4.6, -45.6); level.add(ring);
    const fan = new THREE.Group(); fan.position.set(fx_, 4.6, -45.7); level.add(fan); LMS.fans.push(fan);
    for (let b = 0; b < 5; b++) { const pv = new THREE.Group(); pv.rotation.z = b / 5 * Math.PI * 2; fan.add(pv); box(.35, 1.7, .05, M.dark, 0, .85, 0, pv); } }
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, .95), new THREE.MeshBasicMaterial({ map: signTex('AIR PLANT No.4', '#20262c', '#e7d9b0', 512, 96, 44) })); sg.position.set(0, 7.6, -45.65); level.add(sg); }
  // the yard floor over Section Eight: hairline cracks, and Structure's survey paint ringing them
  const crack = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(15,12,10,.85)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { let x = wr(40, w - 40), y = wr(40, h - 40); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += wr(-30, 30); y += wr(-12, 12); g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(200,60,40,.85)'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(wr(60, w - 60), wr(60, h - 60), wr(18, 40), 0, 7); g.stroke(); } }, false);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(17, 15), new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); cr.rotation.x = -Math.PI / 2; cr.position.set(0, .01, -38); level.add(cr);
  for (const [x, z] of [[-4, -37], [3.5, -40]]) { const h = humanoid({ suit: 0x4a4a52, trim: 0x22222a, visor: 0x9fd2ff, kind: 'work' }); h.root.position.set(x, 0, z); const P = ZERO(); P.spine[0] = .9; P.head[0] = .5; P.lKnee[0] = 1.6; P.rKnee[0] = 1.4; P.lLeg[0] = -1.2; P.rLeg[0] = -1; P.crouch = .45; P.rArm = [-1, 0, -.2]; P.rFore[0] = -.8; h.pose(P, 99, 1); LOOKERS.push({ h, x, z, yaw: 0 }); }
  // Sami Coldwright at the tea stall, between shifts; Idris on the bulkhead, Cordon blue
  LMS.sami = humanoid({ name: 'SAMI', suit: 0xd07a2a, trim: 0x3a2412, visor: 0x9fd2ff, stripe: 0xe8e0c8 }); LMS.sami.root.position.set(6.6, 0, -5.2); LMS.sami.root.rotation.y = -Math.PI / 2; LOOKERS.push({ h: LMS.sami, x: 6.6, z: -5.2, yaw: -Math.PI / 2 });
  LMS.idris = humanoid({ name: 'IDRIS', suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, kind: 'cordon' }); LMS.idris.root.position.set(2.6, 0, -12.6); LMS.idris.root.rotation.y = Math.PI; LOOKERS.push({ h: LMS.idris, x: 2.6, z: -12.6, yaw: Math.PI });
  blockers.push({ x0: 6.2, x1: 7, z0: -5.6, z1: -4.8 }, { x0: 2.2, x1: 3, z0: -13, z1: -12.2 });
  USES.push({ id: 'talk-sami', x: 6.6, z: -5.2, r: 1.8, label: () => `${KEY.use}: talk to Sami`, can: () => !LMS.seen.sami, use: () => { LMS.seen.sami = 1; LMS.talk = G.t + 6;
    say(L('SAMI', 'Commander! I\'m off shift, so I\'m allowed to tell you this one.'), L('SAMI', 'Why don\'t they ever fix the drum\'s spin?'), L('SAMI', 'Because it keeps coming round.'), 'It\'s terrible. He knows it\'s terrible. That\'s the joke.', L('SAMI', 'I\'ve got a better one for Midwatch. Saving it.')); } });
  USES.push({ id: 'talk-idris', x: 2.6, z: -12.6, r: 1.8, label: () => `${KEY.use}: talk to Idris`, can: () => !LMS.seen.idris, use: () => { LMS.seen.idris = 1;
    say(L('IDRIS', 'Did he do the spin one? He\'s been doing the spin one for a week.'), L('IDRIS', 'Number Four\'s running hot again. Sami says the yard floor hums when the haulers go over.'), L('TENDER', 'Structure says it\'s fine.'), L('IDRIS', 'Structure has drawings that say it\'s fine.')); } });
  // the day's people, busy
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e]];
  for (let i = 0; i < (COARSE ? 6 : 10); i++) { const c = cc[i % cc.length], x = wr(-2.6, 2.6); walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1) }, [[x, -2, wr(0, 2)], [x * .5, -16], [x, -28, wr(1, 3)], [x * .3, -36, wr(1, 3)], [x, -18]], {}); }
  travelPoint('go-floor', 0, -1, 2.2, 'take the tram back to the promenade', () => travel('meridian', 'lowmarket', 'The tram out of Lowmarket. It smells of tea and fan oil.'), 'TRAM · THE PROMENADE', { p: [0, 3.4, 1.2], ry: Math.PI });
  MH.intro = () => { objective('Sami at the tea stall · Idris on the bulkhead · the yard floor');
    say('Lowmarket by day. Forty thousand people, the Number Four air plant, and stalls that sell everything twice.', 'Forty days to Midwatch. Nobody here is counting yet.'); };
  MH.update = dt => { for (const f of LMS.fans) f.rotation.z += dt * 2.4;
    if (!LMS.seen.yard && player.z < -33) { LMS.seen.yard = 1; say('The yard floor over Section Eight. You can feel it in your boots when a hauler goes over.', 'Somebody from Structure has painted red rings round the cracks. Rings are what you draw when you\'ve decided to watch instead of fix.'); }
    const k = ['sami', 'idris', 'yard'].filter(x => LMS.seen[x]).length; objective(k >= 3 ? 'Lowmarket is yours · the tram home is at the square' : `${LMS.seen.sami ? '✓ ' : ''}Sami at the tea stall · ${LMS.seen.idris ? '✓ ' : ''}Idris on the bulkhead · ${LMS.seen.yard ? '✓ ' : ''}the yard floor`);
    if (LMS.talk > G.t) LMS.sami.pose(poseFor({ state: 'talk', t: G.t, phase: 0, speed: 0 }), 6, dt); };
}
if (MF) { // a second tram stop at the street's head, for Lowmarket
  { const g = new THREE.Group(); g.position.set(8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-lowmarket', 8, 23, 2.4, 'take the tram to Lowmarket', () => travel('lowmarket', 'lm', 'The Lowmarket tram. Down-spin, past the reservoirs, toward the air plant.'), 'LOWMARKET TRAM · AIR PLANT No.4', { p: [8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'lowmarket') { player.x = 8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
