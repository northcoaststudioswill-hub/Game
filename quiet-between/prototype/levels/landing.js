// landing: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { E, ENEMY_TYPES, G, HBS, L, LDS, M, MH, SAVE, SFX, USES, after, blockers, box, canvasTex, countLine, endMission, hbFilter, hbPayout, hint, item, ldCharter, level, loyal, mat, objective, player, puff, rnd, saveGame, say, scene, spawnAlly, spawnEnemy, tone, crewSuit, enemies } = ctx;
  // from prototype/src/levels/29-the-landing-forbidden.js
  {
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
  // ---- the Record Hall: the work-crew roster on the wall, and a child's drawing of the sea wall in a case
  const roster = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1c2024'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8c0a0'; g.font = 'bold 26px serif'; g.fillText('SEA WALL · SHIFT ROSTER · WY 31', 24, 44);
    g.font = '19px serif'; const fam = ['TENDER', 'COLDWRIGHT', 'TENDER', 'LAMPKEEPER', 'TENDER', 'SEALER', 'GAUGE', 'TENDER', 'QUILL', 'TENDER', 'FERRIER', 'TENDER', 'LEDGER', 'TENDER', 'TENDER', 'COLDWRIGHT', 'TENDER'];
    fam.forEach((f, i) => g.fillText(`${String(i + 1).padStart(2, '0')}  ${f}`, 30 + (i % 2) * 240, 92 + Math.floor(i / 2) * 44)); }, false);
  { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: roster })); r.position.set(-5.95, 2, -58); r.rotation.y = Math.PI / 2; level.add(r); }
  USES.push({ id: 'l-roster', x: -5, z: -58, r: 1.6, label: () => 'Look: the shift roster', can: () => !LDS.beats.roster, use: () => { LDS.beats.roster = 1;
    say('The sea-wall shifts for the year of the Drowning. Seventeen crews. I read every name, slowly, the way Miriam taught me.', 'Tender. Tender. Tender. Eight of the seventeen.',
      LDS.read ? 'Eight crews below the upper domes when the leadership sealed them. I know how the door feels from the other side now.' : L('MIRIAM', 'Read the back of the hall before you decide what that means.')); } });
  const drawing = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a5a8a'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < w; x += 8) g.lineTo(x, 120 + Math.sin(x / 14) * 10); g.stroke();
    g.fillStyle = '#6a5a48'; g.fillRect(20, 80, w - 40, 30); g.fillStyle = '#2a2a2a'; g.font = '16px sans-serif'; g.fillText('THE WALL. MY DAD BILT IT', 30, 40); g.fillStyle = '#c8402a'; for (let i = 0; i < 5; i++) g.fillRect(40 + i * 40, 66, 8, 14); }, false);
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(.9, .68), new THREE.MeshBasicMaterial({ map: drawing })); d.position.set(4, 1.62, -61); d.rotation.x = -Math.PI / 2; level.add(d); }
  USES.push({ id: 'l-drawing', x: 4, z: -59.2, r: 1.5, label: () => 'Look: a drawing in the case', can: () => !LDS.beats.drawing, use: () => { LDS.beats.drawing = 1;
    say('A child\'s drawing, kept under glass. The sea, the wall, five little red people standing on top of it.', '"The wall. My dad bilt it." Spelled like that.', 'Somebody kept this for three hundred years. Somebody thought it was a record.'); } });
  // ---- the tide: over the low middle of the causeway, rising through the visit, and fast once the Charter is out
  LDS.tide = 0; LDS.water = new THREE.Mesh(new THREE.PlaneGeometry(9, 13), new THREE.MeshStandardMaterial({ color: 0x5a7a86, transparent: true, opacity: .72, roughness: .15, metalness: .5 }));
  LDS.water.rotation.x = -Math.PI / 2; LDS.water.position.set(0, .05, -21.5); scene.add(LDS.water);
  // salvage worth carrying out: the archive's data cores
  item('l-core1', 'Colony archive core', 120, -4.6, -58, 'core'); item('l-core2', 'Colony archive core', 120, 4.6, -58, 'core'); item('l-filt', 'Spare filter', 0, 1.6, -36, 'filter');
  // Miriam comes down; Ruslan too, if he trusts her
  LDS.miriam = spawnAlly('MIRIAM', { suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, follow: [-1, 1.5], ...crewSuit('MIRIAM') }, -1, 1.8); LDS.miriam.noFight = true;
  if (loyal('ruslan') >= 2) LDS.ruslan = spawnAlly('RUSLAN', { suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, follow: [1.2, 1.6], ...crewSuit('RUSLAN') }, 1, 1.8);
  USES.push({ id: 'l-badge', get x() { return LDS.miriam ? LDS.miriam.x : 0; }, get z() { return LDS.miriam ? LDS.miriam.z : 0; }, r: 1.6, label: () => 'Take Miriam\'s badge', can: () => !!(LDS.miriam && LDS.miriam.down && !LDS.badge && (!G.enc || G.enc.done)), use: () => {
    LDS.badge = true; SAVE.miriamBadge = 1; saveGame(); SFX.ui();
    say('Her archivist\'s badge. Structure Records, Meridian. Revoked, nine years ago, and she kept wearing it under the convict grey.', 'I\'ll keep it. Somebody should keep the record of the person who kept the records.'); } });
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
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), L('MIRIAM', 'Give me a moment at the door. I\'ve waited nine years. I can wait one more minute.'),
        'She puts her glove flat on the door. She doesn\'t push. She just stands there with her hand on it, like you\'d stand with your hand on someone\'s shoulder.');
      objective('The archive'); hint('Into the Record Hall · the Charter is at the back', 5); } });
  E({ id: 'archive', trigger: () => LDS.read && LDS.stormed, cp: { x: 0, z: -56 },
    spawn() { LDS.cap = spawnEnemy('captain', 0, -51.5); spawnEnemy('warden', -2, -52); spawnEnemy('warden', 2, -52.4); if (extra) spawnEnemy('wardenGun', 0, -50.6); },
    start() { G.musicForce = 'fight'; objective('Get the Charter out'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'I don\'t count her with them. I will never count her with them.', L('NOOR~', 'Skiff\'s coming in low. The storm\'s on top of you. Run.'));
      objective('Back to the shelf'); HBS.extract = true; } });

  }
  // from prototype/src/levels/29-the-landing-forbidden.js
  {
MH.intro = () => {
  objective('Cross the causeway to the Record Hall');
  say('The Landing. The first colony, three hundred years under the sea. The Council forbids it even to the Drop.',
    L('MIRIAM', 'I was an archivist. I came down here once without permission. They gave me the Drop for it. I\'ve wanted to come back every day since.'),
    loyal('ruslan') >= 2 ? L('RUSLAN', 'I said I\'d come. Don\'t make it a thing.') : L('NOOR~', 'Nobody on this tug thinks this is a good idea. Filters.'));
  if (loyal('derya') >= 1) say(L('DERYA~', 'I\'m flying a decoy run north of you. Owe me.'));
  hint('Miriam follows you · keep her alive', 6);
};
  }
  // from prototype/src/levels/29-the-landing-forbidden.js
  {
MH.update = dt => {
  const p = player, S = HBS;
  hbFilter(dt);
  { const m = LDS.miriam; // she has to reach that archive: knocked about on the way, never put down (the scene there needs her on her feet)
    if (m && !LDS.stormed && m.hp !== undefined) m.hp = Math.max(m.hp, 45);
    // the wardens come in while the scene still has her hands: nobody swings until she can swing back
    if (LDS.stormed && m && !m.down) { p.inv = Math.max(p.inv, .4); for (const e of enemies) if (e.alive) e.wake = Math.max(e.wake || 0, .5); } }
  // the tide: ankle-deep at first, waist-deep by the end; four times faster once the storm and the Charter are out
  LDS.tide = Math.min(1, LDS.tide + dt / (LDS.stormed ? 110 : 420)); const depth = .12 + LDS.tide * .7;
  LDS.water.position.y = depth; LDS.water.material.opacity = .62 + .1 * Math.sin(G.t * 1.3);
  const wading = p.z < -15 && p.z > -28 && Math.abs(p.x) < 4.5;
  G.slow = wading ? Math.max(.38, .85 - depth * .6) : 1;
  if (wading && Math.hypot(p.vx || 0, p.vz || 0) > .5 && Math.random() < dt * 6) puff(p.x + rnd(-.3, .3), depth, p.z + rnd(-.3, .3), 0xc8d8dc, 1, .35, .5, .5);
  if (wading && !LDS.beats.wade) { LDS.beats.wade = 1; say('The tide\'s over the middle of the causeway. Sterile water, clear as glass, nothing in it at all. Not a weed. Not a shell.', L('MIRIAM', 'It came in like this the night of the Drowning. Only faster, and higher, and in the dark.')); }
  if (LDS.tide > .45 && !LDS.beats.tide1) { LDS.beats.tide1 = 1; say(L('NOOR~', 'Tide\'s turning. The causeway goes under at high water. Don\'t be on it.')); }
  if (LDS.stormed && !LDS.beats.tide2) { LDS.beats.tide2 = 1; after(() => say(L('NOOR~', 'Storm surge. The tide\'s coming up the causeway fast. Go now or swim.')), 8000); }
  { const o = document.getElementById('obj'), left = Math.ceil((1 - LDS.tide) * (LDS.stormed ? 110 : 420)); if (o) { if (S.done || LDS.tide >= 1) delete o.dataset.wx; else o.dataset.wx = `high tide ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; } }
  // Miriam, inside the hall she worked in
  if (p.z < -52 && !LDS.beats.inside) { LDS.beats.inside = 1; say(L('MIRIAM', 'Record Hall. I had a desk like this. Smaller. Further from the sea.'), L('MIRIAM', 'Everything they wanted forgotten, they filed. Archivists are a dangerous profession, Commander. We keep things.')); }
  if (S.extract && !S.done && p.state !== 'use' && p.z > -5.5 && Math.hypot(p.x, p.z + 1) < 3.8) {
    S.done = true; G.input = false; SFX.rumble(2.5);
    const { tug, con, mine } = hbPayout('landing'); SAVE.landing = 1; saveGame();
    { const n = S.got.filter(i => i.kind === 'core').length; say(`The skiff lifts out of the storm with a Charter, ${n ? ['', 'one archive core', 'two archive cores'][n] || n + ' archive cores' : 'nothing else'}, and one empty seat.`,
      `${S.hours} hours of salvage. ${mine} for me. The Charter isn't for sale.`,
      L('SEALER~', 'Captain Sealer would like to know what you\'ve brought aboard his tug.'), L('TENDER', 'Proof.'),
      { fn: () => after(() => endMission('An equal share in the founding.', `Found: the founding Charter · Learned: the truth of the Drowning · Lost: Miriam Achterberg${LDS.badge ? ' · Kept: her archivist\'s badge' : ''} · Hauled: ${S.hours} h · Yours: ${mine} h${loyal('ruslan') >= 2 ? ' · Ruslan came down with you' : ''}`), 1000) }); }
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};
  }
}
