// ================================================================ THE LANDING (forbidden)
// The drowned first colony. Miriam comes down with her. Lindqvist wardens, thicker the closer you get; the colony's own
// machines in the forecourt; the founding Charter in the archive, with the clause the Meridian copy lacks; the truth of
// the Drowning. Miriam dies there.
const LDS = { beats: {}, read: false };
if (LD) {
  // drowned domes, half under a sterile sea; a port crane rusting
  const glassM = new THREE.MeshStandardMaterial({ color: 0x9fc0c8, transparent: true, opacity: .18, roughness: .1, metalness: .6, side: THREE.DoubleSide, depthWrite: false });
  const frameM = new THREE.MeshBasicMaterial({ color: 0x4a5258, wireframe: true });
  for (const [x, z, r, y] of [[-48, -40, 34, -12], [52, -90, 42, -16], [-30, -130, 30, -8], [0, -60, 22, -3]]) {
    const geo = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const d = new THREE.Mesh(geo, glassM); d.position.set(x, y, z); scene.add(d); const f = new THREE.Mesh(geo, frameM); f.position.copy(d.position); scene.add(f);
  }
  const rust = mat(null, 0x5a3a24, .9, .5);
  const crane = new THREE.Group(); crane.position.set(14, 0, -24); scene.add(crane);
  box(1.2, 22, 1.2, rust, 0, 11, 0, crane); box(18, 1, 1, rust, -6, 22, 0, crane); box(.1, 12, .1, M.beam, -13, 16, 0, crane);
  // causeway railings, broken in places; the forecourt; flood water inside the archive's lower edge
  for (const sx of [-2.25, 2.25]) for (let z = -7; z > -33; z -= 2) if (Math.random() > .25) box(.06, .9, 1.8, M.beam, sx, .45, z, level);
  for (const [x, z, w, d, h] of [[-6, -40, 2, 2, 2.2], [6.5, -44, 2.4, 1.6, 1.6], [-3, -47, 1.6, 1.6, 1.2], [4, -37.5, 1.4, 1.4, 2.6]]) { box(w, h, d, mat(null, 0x6a6e70, .8, .3), x, h / 2, z, scene); blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h }); }
  // the sign over the archive door
  const sign = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#20262c'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d0b0'; g.font = 'bold 40px serif'; g.fillText('HARBOR  ·  RECORD HALL', 26, 62); }, false);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, 4.4, -49.6); level.add(sg);
  // the archive: cases, and the Charter's case lit at the back
  for (const [x, z] of [[-4, -55], [4, -55], [-4, -61], [4, -61]]) { box(1.4, 1.6, 3, M.dark, x, .8, z, level); blockers.push({ x0: x - .7, x1: x + .7, z0: z - 1.5, z1: z + 1.5 }); }
  LDS.caseM = new THREE.MeshBasicMaterial({ color: 0x9fe8ff }); box(1.6, 1.1, 1, M.dark, 0, .55, -66.4, level); LDS.case = box(1.4, .05, .8, LDS.caseM, 0, 1.13, -66.4, level);
  blockers.push({ x0: -.8, x1: .8, z0: -66.9, z1: -65.9 });
  USES.push({ id: 'charter', x: 0, z: -65.4, r: 1.8, can: () => !LDS.read && (!G.enc || G.enc.done), use: ldCharter });
  // salvage worth carrying out: the archive's data cores
  item('l-core1', 'Colony archive core', 120, -4.6, -58, 'core'); item('l-core2', 'Colony archive core', 120, 4.6, -58, 'core'); item('l-filt', 'Spare filter', 0, 1.6, -36, 'filter');
  // Miriam comes down; Ruslan too, if he trusts her
  LDS.miriam = spawnAlly('MIRIAM', { suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, follow: [-1, 1.5] }, -1, 1.8); LDS.miriam.noFight = true;
  if (loyal('ruslan') >= 2) LDS.ruslan = spawnAlly('RUSLAN', { suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, follow: [1.2, 1.6] }, 1, 1.8);
  ENEMY_TYPES.warden = { hp: 55, speed: 3.3, reach: 1.7, windup: .45, dmg: 13, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'bar', scale: 1.02 };
  ENEMY_TYPES.wardenGun = { hp: 40, speed: 2.6, reach: 1.5, windup: .5, dmg: 10, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'gun', scale: 1, ranged: true };
  ENEMY_TYPES.colony = { hp: 85, speed: 2, reach: 2, windup: .85, dmg: 15, poise: 1, suit: 0xd8dcd8, trim: 0x2a4a4a, visor: 0x40fff0, weapon: 'maul', scale: 1.3 };
  ENEMY_TYPES.captain = { hp: 170, speed: 2.8, reach: 2.2, windup: .7, dmg: 20, poise: 1, suit: 0x16202c, trim: 0x080c10, visor: 0xff3a2a, weapon: 'maul', scale: 1.25 };
  const extra = loyal('sealer') <= -1;
  E({ id: 'causeway', trigger: () => player.z < -12, cp: { x: 0, z: -8 },
    spawn() { if (!(loyal('derya') >= 1)) spawnEnemy('warden', 0, -24); spawnEnemy('warden', -.8, -28); spawnEnemy('wardenGun', .6, -32); if (extra) spawnEnemy('warden', .4, -30); },
    start() { G.musicForce = 'fight'; objective('The causeway');
      say(L('WARDEN!', 'Concession wardens! This site is closed by order of the Berth Council. Turn around.'), L('TENDER', 'I\'m already sentenced for life. What\'s the next step up?'));
      if (extra) say('There are more of them than there should be. Somebody told them we were coming. Sealer has a long memory.'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), L('MIRIAM', 'Keep moving. They\'ll have called it in.')); objective('The forecourt'); } });
  E({ id: 'forecourt', trigger: () => player.z < -36, cp: { x: 0, z: -33 },
    spawn() { spawnEnemy('colony', -5, -46); spawnEnemy('colony', 5, -47); spawnEnemy('warden', 0, -44); if (!(loyal('miriam') >= 1)) spawnEnemy('wardenGun', 7, -48); },
    start() { G.musicForce = 'fight'; objective('The forecourt');
      say(L('MIRIAM', 'Colony security. Still running on cells they buried three hundred years ago.'), 'Machines that were built to keep people in. Or out. After this long, they\'ve forgotten which.');
      if (loyal('miriam') >= 1) say(L('MIRIAM', 'Left of the door, a maintenance hatch. The wardens never found it. I did.')); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('The archive'); hint('Into the Record Hall · the Charter is at the back', 5); } });
  E({ id: 'archive', trigger: () => LDS.read && LDS.stormed, cp: { x: 0, z: -56 },
    spawn() { LDS.cap = spawnEnemy('captain', 0, -51.5); spawnEnemy('warden', -2, -52); spawnEnemy('warden', 2, -52.4); if (extra) spawnEnemy('wardenGun', 0, -50.6); },
    start() { G.musicForce = 'fight'; objective('Get the Charter out'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'I don\'t count her with them. I will never count her with them.', L('NOOR~', 'Skiff\'s coming in low. The storm\'s on top of you. Run.'));
      objective('Back to the shelf'); HBS.extract = true; } });
}
function ldCharter() {
  LDS.read = true; G.input = false; flushStale(0); queue.length = 0; LDS.caseM.color.set(0xffd27a);
  say(L('MIRIAM', 'There. The founding copy. Signed here, at the Landing, the year of the Waking.'),
    L('MIRIAM', 'Read the fourth article. The one Meridian\'s copy doesn\'t have.'),
    '"The descendants of those who kept the watch shall hold an equal share in the founding of Harbor."',
    'An equal share. Every Tender. Every family that turned the sleepers for two hundred years.',
    L('MIRIAM', 'And the station logs from the Drowning. Read the last page.'),
    'When the sea wall went, the Preserved leadership lifted off first and sealed the upper domes behind them, with the Tender work crews still below.',
    'They sealed the doors with people behind them. To save the rest.',
    'Like I did.',
    { fn: () => { LDS.stormed = true; } },
    L('CAPTAIN!', 'That document is property of the Berth Council. Step away from it.'),
    { fn: () => { const m = LDS.miriam; after(() => { const c = LDS.cap; if (c) { fireBolt(c, m.x, 1.3, m.z, true); bolts[bolts.length - 1].target = m; }
      after(() => { m.down = true; m.state = 'down'; rdStart(m.h, 0, 1.2, 2.2, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 4; shake(.3);
        say(L('MIRIAM', 'Nine years. ...Worth it. Read it to them, Commander. Read it slowly.'), 'Miriam Achterberg, seventy-four, archivist. She stood her watch.'); G.input = true; }, 300); }, 600); } });
}
if (LD) MH.intro = () => {
  objective('Cross the causeway to the Record Hall');
  say('The Landing. The first colony, three hundred years under the sea. The Council forbids it even to the Drop.',
    L('MIRIAM', 'I was an archivist. I came down here once without permission. They gave me the Drop for it. I\'ve wanted to come back every day since.'),
    loyal('ruslan') >= 2 ? L('RUSLAN', 'I said I\'d come. Don\'t make it a thing.') : L('NOOR~', 'Nobody on this tug thinks this is a good idea. Filters.'));
  if (loyal('derya') >= 1) say(L('DERYA~', 'I\'m flying a decoy run north of you. Owe me.'));
  hint('Miriam follows you · keep her alive', 6);
};
if (LD) MH.update = dt => {
  const p = player, S = HBS;
  hbFilter(dt);
  if (S.extract && !S.done && p.z > -5.5 && Math.hypot(p.x, p.z + 1) < 3.8) {
    S.done = true; G.input = false; SFX.rumble(2.5);
    const { tug, con, mine } = hbPayout('landing'); SAVE.landing = 1; saveGame();
    say('The skiff lifts out of the storm with a Charter, two archive cores, and one empty seat.',
      `${S.hours} hours of salvage. ${mine} for me. The Charter isn't for sale.`,
      L('SEALER~', 'Captain Sealer would like to know what you\'ve brought aboard his tug.'), L('TENDER', 'Proof.'),
      { fn: () => after(() => endMission('An equal share in the founding.', `Found: the founding Charter · Learned: the truth of the Drowning · Lost: Miriam Achterberg · Hauled: ${S.hours} h · Yours: ${mine} h${loyal('ruslan') >= 2 ? ' · Ruslan came down with you' : ''}`), 1000) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};

