// outpost: Survey Station Fourteen. A Structure survey outpost on Harbor's coast shelf that is on no chart; the Council
// says nobody has built anything down here in two hundred years. Three half-buried modules (bunks, survey, core), a
// dead beacon mast, a sump of acid run-off in the yard. Taking the survey core brings the concession wardens down,
// and their sergeant, Ashcombe, who charges. From the Lore Bible: "survey outposts, some officially never built";
// wardens are Lindqvist's enforcers. World-building only: what the survey was for is left for the story.
import * as THREE from 'three';

export function build(ctx) {
  const { E, ENEMY_TYPES, G, HBS, KEY, L, M, MH, SAVE, SFX, TEX, USES, acidPool, after, blockers, box, chargeAI, choose, countLine, damp, endMission, enemies, hbFilter, hbPayout, hint, item, level, mat, objective, player, saveGame, say, scene, shake, spawnAlly, spawnEnemy, standAdd } = ctx;
  const OPS = { beats: {}, open: false };

  // ---- enemies: the wardens (as at the Landing), and their sergeant
  ENEMY_TYPES.warden = ENEMY_TYPES.warden || { hp: 55, speed: 3.3, reach: 1.7, windup: .45, dmg: 13, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'bar', scale: 1.02 };
  ENEMY_TYPES.wardenGun = ENEMY_TYPES.wardenGun || { hp: 40, speed: 2.6, reach: 1.5, windup: .5, dmg: 10, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'gun', scale: 1, ranged: true };
  ENEMY_TYPES.ashcombe = { hp: 190, speed: 2.9, reach: 2.2, windup: .7, dmg: 20, poise: 1, suit: 0x16202c, trim: 0xc8a24a, visor: 0x7fd0ff, weapon: 'maul', scale: 1.22, charger: true };

  // ---- the modules: Structure grey-green, survey paint, frost of acid salt on the windward side
  const shellM = mat(TEX.hull, 0x6f7a6c, .75, .45), paintM = mat(null, 0xd8c84a, .6, .1), darkM = M.dark;
  for (const [x0, x1, z0, z1, h] of [[-13, -5, -40, -30, 3], [-4, 4, -42, -30, 3.2], [5, 13, -40, -30, 3]]) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    box(w + .4, .5, d + .4, shellM, cx, h + .25, cz, level);                                  // roof
    const gritM = mat(null, 0x6b6250, .95, 0); // grit banked up against the outside walls (and over the back)
    for (const sx of [-1, 1]) { const b = box(1.4, h * .6, d + .8, gritM, cx + sx * (w / 2 + .75), h * .3 - .25, cz, level); b.rotation.z = sx * .35; }
    box(w + 2.6, h * .8, 1.6, gritM, cx, h * .4 - .3, z0 - .85, level);
    box(w * .5, .02, .5, paintM, cx, h + .52, cz + d / 2 - .6, level);                         // survey stripe on the roof
  }
  // the module numbers, stencilled like Structure does it
  const sten = (txt, x, z) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d8c84a'; g.font = 'bold 64px monospace'; g.textAlign = 'center'; g.fillText(txt, 128, 84);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(x, 2.5, z); level.add(m); };
  sten('14-A', -9, -29.95); sten('14-B', 0, -29.95); sten('14-C', 9, -29.95);
  // the beacon mast, dead, and a dish turned to the sea
  box(.35, 9, .35, M.beam, -14, 4.5, -18, scene); blockers.push({ x0: -14.3, x1: -13.7, z0: -18.3, z1: -17.7 });
  OPS.beacon = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0x331010 })); OPS.beacon.position.set(-14, 9.2, -18); scene.add(OPS.beacon);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 6, 0, Math.PI * 2, 0, .8), mat(null, 0xd0d0c8, .5, .4)); dish.position.set(-14, 7.4, -17.2); dish.rotation.x = -1.1; scene.add(dish);
  // yard: crates of core samples, a drill rig, the run-off sump
  const crateM = mat(TEX.hull, 0x8a7a52, .8, .3);
  for (const [x, z, w, d, h] of [[-8, -20, 1.6, 1.2, 1.1], [-6.4, -22.5, 1.2, 1.2, .9], [7.5, -19, 1.6, 1.2, 1.1], [11, -24, 2.4, 1.4, 1.6]]) {
    box(w, h, d, crateM, x, h / 2, z, scene); blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h }); }
  box(.4, 6, .4, M.beam, 12.5, 3, -14, scene); box(2.2, .4, 2.2, M.hazard, 12.5, .2, -14, scene, .6); box(.25, 2.4, .25, darkM, 12.5, 1.2, -14, scene);
  blockers.push({ x0: 11.4, x1: 13.6, z0: -15.1, z1: -12.9, y1: .4 });
  acidPool(2.5, -21, 1.8); acidPool(-3, -14.5, 1.2);

  // ---- 14-A, the bunks: made beds, and a mug with a ring in it
  for (const z of [-32.5, -35, -37.5]) { box(2.2, .5, 1, mat(null, 0x3a4048, .8, .2), -11.4, .45, z, level); blockers.push({ x0: -12.5, x1: -10.3, z0: z - .5, z1: z + .5, y1: .7 }); }
  box(1.2, .8, .7, darkM, -6.2, .4, -38.6, level); const mug = box(.12, .14, .12, mat(null, 0xc8c0b0, .5, .1), -6.1, .87, -38.5, level);
  USES.push({ id: 'op-mug', x: -6.4, z: -37.6, r: 1.6, label: () => `${KEY.use}: look`, can: () => !OPS.beats.mug, use: () => { OPS.beats.mug = 1;
    say('A mug. There\'s a ring of tea dried in the bottom, and the dust on the table stops where the mug was.', 'Two hundred years. Nobody\'s been here in two hundred years. Somebody had tea here this year.'); } });

  // ---- 14-B, the survey module: core racks, a sounding table, the logs
  for (const x of [-3.2, 3.2]) for (const z of [-33, -36.5, -40]) { box(.5, 2.2, 2.4, mat(null, 0x4a4e48, .7, .4), x, 1.1, z, level); blockers.push({ x0: x - .25, x1: x + .25, z0: z - 1.2, z1: z + 1.2 }); }
  box(2, .9, 1.2, darkM, 0, .45, -36, level); blockers.push({ x0: -1, x1: 1, z0: -36.6, z1: -35.4, y1: .9 });
  OPS.logScr = box(1.6, .02, .9, M.screen, 0, .92, -36, level);
  USES.push({ id: 'op-logs', x: 0, z: -34.6, r: 1.7, label: () => `${KEY.use}: read the survey`, can: () => !OPS.logsRead, use: () => {
    OPS.logsRead = true; HBS.hours += 50; HBS.got.push({ name: 'Survey logs' }); OPS.logScr.material = M.stripAmber; hint('+50 h · Survey logs', 3);
    say('Structure\'s survey format. I\'ve seen a thousand of these on Meridian. Core samples, the coast shelf, bearing strata.',
      'Sea-wall footings, measured. Every one of them, along forty kilometres of coast.',
      'The last entry is two years old.',
      L('NOOR~', 'Two years? Tender, the Council says nobody\'s been down here since the Deferral.'),
      L('TENDER', 'The Council says a lot of things. Structure writes them down.')); } });

  // ---- 14-C, the core module: a Structure lock, fresh
  OPS.hatch = box(2, 2.4, .2, mat(null, 0x55605a, .5, .7), 9, 1.2, -30.05, level); OPS.hatchB = { x0: 8, x1: 10, z0: -30.2, z1: -29.9, on: true }; blockers.push(OPS.hatchB);
  OPS.lock = box(.3, .3, .06, M.stripRed, 10.3, 1.3, -29.9, level);
  USES.push({ id: 'op-lock', x: 9, z: -28.8, r: 1.6, label: () => `${KEY.use}: force the lock`, can: () => !OPS.open, use: () => {
    OPS.open = true; OPS.hatchB.on = false; OPS.lock.material = M.screen; SFX.door(); shake(.2);
    say('Structure lock. Not two hundred years old. Not two years old either. The seal\'s still soft.', 'A convict pry bar opens it anyway. That\'s the thing about locks: they\'re a polite request.');
    objective('Take the survey core'); } });
  for (const [x, z] of [[6.4, -33], [11.6, -33], [6.4, -38], [11.6, -38]]) { box(1, 2.6, 1.6, mat(null, 0x3c4440, .6, .6), x, 1.3, z, level); blockers.push({ x0: x - .5, x1: x + .5, z0: z - .8, z1: z + .8 }); }
  OPS.core = item('op-core', 'Survey data core', 240, 9, -38.4, 'core');
  // salvage worth a convict's hours
  item('op-plate1', 'Module plate', 35, -15, -26, 'plate'); item('op-plate2', 'Module plate', 35, 14.5, -27, 'plate');
  item('op-cable', 'Mast cable', 55, -12.5, -16, 'cable'); item('op-samples', 'Crate of core samples', 60, -7.4, -24.5, 'cable');
  item('op-filt', 'Spare filter', 0, 6, -12, 'filter');

  // ---- the wardens' skiff: blue lights, coming down over the ridge
  OPS.wskiff = new THREE.Group(); OPS.wskiff.position.set(12, 40, -10); OPS.wskiff.visible = false; scene.add(OPS.wskiff);
  box(3.4, 1.3, 4.6, mat(TEX.hull, 0x1d2a3a, .6, .6), 0, 1.2, 0, OPS.wskiff); box(2.8, .2, 3.8, mat(null, 0x7fd0ff, .4, .2), 0, 1.95, 0, OPS.wskiff);
  OPS.wlight = new THREE.PointLight(0x7fd0ff, 0, 18, 1.4); OPS.wlight.position.set(0, 3, 0); OPS.wskiff.add(OPS.wlight);

  E({ id: 'wardens', trigger: () => OPS.core.taken && OPS.landed, cp: { x: 0, z: -24 },
    spawn() { spawnEnemy('warden', 9, -12).wake = .3; spawnEnemy('warden', 13, -16).wake = .6; spawnEnemy('wardenGun', 15, -11).wake = 1; spawnEnemy('warden', 5, -9).wake = 1.4; },
    start() { G.musicForce = 'fight'; objective('Concession wardens · between you and the pad');
      say(L('WARDEN!', 'Concession wardens! Put the core down, convict.'), 'Lindqvist blue. Wardens don\'t come down for salvage. They come down for places.', L('NOOR~', 'They\'re on the pad side. Of course they are.')); },
    clear() { say(countLine(this.c0, G.count), 'Four wardens. Somebody up there will notice four wardens.'); OPS.wave1 = true; } });
  E({ id: 'ashcombe', trigger: () => OPS.wave1, cp: { x: 0, z: -20 },
    spawn() { OPS.boss = spawnEnemy('ashcombe', 10, -11); OPS.boss.wake = .8; OPS.boss.name = 'SGT ASHCOMBE'; },
    start() { objective('Warden-Sergeant Ashcombe');
      say(L('ASHCOMBE', 'Commander Tender. I watched you get the medal.'), L('ASHCOMBE', 'You\'re standing in a place that doesn\'t exist. So are you, now.'),
        'He charges like a man who\'s never had to stop for anyone. The ground lights up red where he\'s going.');
      hint(`Red lane: ${KEY.dg} out of it · a miss into the crates staggers him · ${KEY.sh} him into the sump`, 7); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'Ashcombe. I\'ll remember the name. Someone up there will remember mine.', L('SEALER~', 'Pad. Now. Captain Sealer is warming the skiff and his excuses.'));
      standAdd('council', -1, 'wardens down'); HBS.extract = true;
      if (OPS.derya && !OPS.derya.down) after(() => choose('Derya Karaca fought beside you. The core is worth 240 hours. She came down on her own.', [
        { text: 'Split it. Half the core\'s worth is hers. (−120 h)', fn: () => { HBS.hours = Math.max(0, HBS.hours - 120); SAVE.loyal.derya = (SAVE.loyal.derya || 0) + 1; SAVE.deryaAlly = 1; saveGame();
          say(L('TENDER', 'Half. You earned it.'), L('DERYA~', '...You know they\'ll write that down somewhere. A Cordon Commander splitting a haul with the woman who hit the Listening.'), L('TENDER', 'I\'m not a Commander.'), L('DERYA~', 'No. You\'re something worse. You\'re fair.'));
          objective('Back to the pad'); } },
        { text: 'Keep it. It\'s Second Opinion salvage.', fn: () => { SAVE.loyal.derya = (SAVE.loyal.derya || 0) - 1; saveGame();
          say(L('DERYA~', 'Course it is. Next time the wardens come, I\'ll wave from the Gannet.'), 'She means it. Mostly.'); objective('Back to the pad'); } }]), 2500);
      else objective('Back to the pad'); } });

  MH.intro = () => {
    objective('Survey Station Fourteen · get inside');
    say('The skiff puts me down on a ridge over the coast shelf. Three modules, half buried, Structure grey. A mast with a dead light.',
      L('NOOR~', 'Sealer. It\'s not on the chart. Sealer, it\'s not on any chart.'),
      L('SEALER~', 'Then we were never here, and neither was it. Captain Sealer is very much not here.'),
      'Structure\'s survey paint, still yellow. Officially nobody has built anything on Harbor in two hundred years.', 'The paint didn\'t get the memo.');
    hint(`Three modules: 14-A, 14-B, 14-C · ${KEY.use} to look, read, force`, 7);
  };

  MH.update = dt => {
    const p = player, S = HBS;
    hbFilter(dt);
    for (const e of enemies) if (e.T.charger) chargeAI(e, dt);
    if (OPS.open) OPS.hatch.position.y = damp(OPS.hatch.position.y, 3.6, 3, dt);
    // taking the core wakes the beacon, and the beacon calls the wardens
    if (OPS.core.taken && !OPS.beats.core) { OPS.beats.core = 1; OPS.beacon.material.color.set(0x7fd0ff); SFX.warn(true);
      say('The core comes out of its cradle and the mast lights up blue over my head.', 'A Structure beacon. It doesn\'t call Structure.', L('NOOR~', 'Skiff on the scope, coming over the ridge. Blue running lights.'),
        L('NOOR~', '...Two skiffs. The second one\'s the Gannet.'), L('DERYA~', 'Morning, Commander. I heard a beacon nobody\'s supposed to have. So did they.'),
        L('DERYA~', 'Fletcher sat this one out. It\'s just me. Those are wardens. They shoot convicts. Both kinds.'));
      OPS.derya = spawnAlly('DERYA', { suit: 0x55604c, trim: 0x2a3026, visor: 0xffc070, stripe: 0xd8a040, scale: .95, weapon: 'bar', follow: [1.3, 1.4] }, -10, -6); OPS.derya.h.root.visible = false;
      objective('Wardens inbound'); OPS.wskiff.visible = true; OPS.wT = 0; }
    if (OPS.wT !== undefined && !OPS.landed) { OPS.wT += dt; const k = Math.min(1, OPS.wT / 5); OPS.wskiff.position.y = 40 - 39.8 * (1 - (1 - k) * (1 - k)); OPS.wlight.intensity = 30 * k; shake(.03);
      if (k >= 1) { OPS.landed = true; SFX.rumble(1.5); if (OPS.derya) { OPS.derya.h.root.visible = true; OPS.derya.x = -8; OPS.derya.z = -10; } } }
    if (OPS.beacon && OPS.beats.core) OPS.beacon.material.color.setRGB(.5, .8, 1).multiplyScalar(.6 + .4 * Math.sin(G.t * 6));
    if (OPS.landed) OPS.wlight.intensity = 22 + 8 * Math.sin(G.t * 5);
    // the sergeant calls two more off the skiff at half strength
    const B = OPS.boss; if (B && B.alive && !OPS.half && B.hp < B.T.hp * .5) { OPS.half = true; say(L('ASHCOMBE', 'Off the skiff! All of you!')); spawnEnemy('warden', 12, -10).wake = .5; spawnEnemy('wardenGun', 14, -14).wake = .9; if (G.enc) G.enc.done = false; }
    if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
    if (S.extract && !S.done && p.state !== 'use' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6 && (!G.enc || G.enc.done)) {
      S.done = true; G.input = false; SFX.rumble(2.5);
      const { tug, con, mine } = hbPayout('outpost'); SAVE.outpost = { logs: !!OPS.logsRead, mug: !!OPS.beats.mug }; saveGame();
      say('The skiff lifts. Below me the mast blinks blue at nobody.',
        `${S.hours} hours. The tug's cut, the concession's cut. ${mine} for me.`,
        L('SEALER~', 'Captain Sealer would like it on record that he has never heard of Station Fourteen.'),
        OPS.logsRead ? 'Sea-wall footings. Nobody measures sea walls on a planet they\'ve given up on.' : 'I didn\'t read the logs. I\'ll wish I had.',
        { fn: () => after(() => endMission(OPS.beats.mug ? 'Fourteen isn\'t on the chart. Neither is whoever drank that tea.' : 'Some places don\'t exist until somebody sends wardens to them.',
          `Hauled: ${S.hours} h · Second Opinion's cut: ${tug} h · Lindqvist concession: ${con} h · Yours: ${mine} h · Wardens down: ${G.count}`), 1200) });
    }
  };
}
