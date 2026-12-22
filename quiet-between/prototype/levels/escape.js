// escape: Reported Killed. The end of the Exile, from the Lore Bible: "A salvage fortune; she takes the tug; Yusuf's
// ships pull them off-world; she is reported killed in a storm." A storm wall is crossing the coast. Plant the Second
// Opinion's transponder on the old wreck so the concession logs the tug lost with all hands, carry the Landing cache
// (the fortune nobody declared) to the skiff, hold off the wardens sent to look, and lift into the storm before it
// closes. Above the cloud, the Outwork League. On Meridian, a newsfeed.
import * as THREE from 'three';

export function build(ctx) {
  const { E, ENEMY_TYPES, G, HBS, KEY, L, M, MH, SAVE, SFX, USES, after, blockers, box, countLine, endMission, hbFilter, hbPayout, hint, item, level, mat,
    objective, player, saveGame, say, scene, shake, spawnEnemy, TEX, keyLight, hemi, puff, rnd, tone } = ctx;
  const ESS = { beats: {}, planted: false, storm: -1, landed: false };

  // ---- the wreck on the beach: the transponder goes here
  const hullM = mat(TEX.hull, 0x8a8478, .8, .5);
  const wreck = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 14, 24, 1, true, 0, Math.PI * 1.3), hullM); wreck.rotation.set(Math.PI / 2, 0, .35); wreck.position.set(2, 1.4, -32); scene.add(wreck);
  blockers.push({ x0: -3, x1: 7, z0: -38, z1: -27 });
  const mast = box(.3, 6, .3, M.beam, -2.8, 3, -26.6, scene); mast.rotation.z = .2;
  ESS.tx = box(.5, .5, .4, M.stripRed, -2.6, 1.1, -26.4, scene); // where the transponder clamps on
  USES.push({ id: 'es-transponder', x: -2.4, z: -25.4, r: 1.8, label: () => `${KEY.use}: clamp the Second Opinion's transponder on`, can: () => !ESS.planted, use: () => {
    ESS.planted = true; ESS.tx.material = M.screen; SFX.zap(); tone(1200, .2, 'square', .03); shake(.1);
    say('I clamp the Second Opinion\'s transponder to the wreck\'s mast. As of now the tug is right here, on the beach, in the path of the storm.',
      L('SEALER~', 'Captain Sealer is officially standing on a beach on Harbor. He has never felt so far from it.'),
      L('NOOR~', 'Storm wall\'s two minutes out. The cache, Tender. Then the skiff.'));
    ESS.storm = 120; objective('The Landing cache · then the skiff'); } });
  // ---- the fortune: everything the Landing gave up that the concession never logged
  ESS.cache = item('es-cache', 'The Landing cache (undeclared)', 900, -9, -18.5, 'pod');
  item('es-filt', 'Spare filter', 0, 8, -12, 'filter'); item('es-filt2', 'Spare filter', 0, -12, -30, 'filter');
  // the storm wall, out on the sea, coming in
  ESS.wall = new THREE.Mesh(new THREE.CylinderGeometry(260, 260, 120, 48, 1, true, -.6, 1.2), new THREE.MeshBasicMaterial({ color: 0x8a8670, transparent: true, opacity: .55, side: THREE.DoubleSide, fog: false, depthWrite: false }));
  ESS.wall.position.set(0, 50, 120); scene.add(ESS.wall);

  ENEMY_TYPES.warden = ENEMY_TYPES.warden || { hp: 55, speed: 3.3, reach: 1.7, windup: .45, dmg: 13, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'bar', scale: 1.02 };
  ENEMY_TYPES.wardenGun = ENEMY_TYPES.wardenGun || { hp: 40, speed: 2.6, reach: 1.5, windup: .5, dmg: 10, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'gun', scale: 1, ranged: true };
  E({ id: 'inspection', trigger: () => ESS.cache.taken && ESS.planted, cp: { x: 0, z: -14 },
    spawn() { spawnEnemy('warden', 10, -10).wake = .4; spawnEnemy('warden', 12, -14).wake = .7; spawnEnemy('wardenGun', 13, -9).wake = 1; spawnEnemy('heavy', 9, -16).wake = 1.3; },
    start() { G.musicForce = 'fight'; objective('Concession inspectors · between you and the skiff');
      say(L('WARDEN!', 'Second Opinion, you\'re reading on the beach. That\'s a forbidden coast in a storm. Stand down for inspection.'),
        'They came to count the dead before the storm did. They\'re early.', L('NOOR~', 'Storm\'s not waiting for them. Neither should you.')); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'Nobody will report them. In an hour, nobody will be able to.'); objective('To the skiff · before the wall'); HBS.extract = true; } });

  MH.intro = () => {
    objective('Plant the transponder on the wreck');
    say('The coast. The sky\'s gone the colour of an old bruise and the sea\'s standing up in a line along the horizon.',
      'The plan is simple. That\'s what worries me. Make the concession believe the Second Opinion went down on this beach with everyone aboard.',
      L('DERYA~', 'League ships above the cloud. They\'ll hold as long as the storm hides them, and not one minute longer.'),
      '"Read it to them slowly, Commander." Miriam isn\'t here. I hear her anyway.');
    hint(`The transponder clamps to the wreck's mast · ${KEY.use}`, 6);
  };

  MH.update = dt => {
    const p = player, S = HBS;
    hbFilter(dt);
    // the storm wall: a two-minute clock once the transponder is down, then it's on top of you
    if (ESS.storm >= 0) { ESS.storm -= dt; const k = Math.max(0, Math.min(1, 1 - ESS.storm / 120));
      ESS.wall.position.z = 120 - k * 160; ESS.wall.material.opacity = .55 + k * .3; HBS.storm = ESS.storm <= 0;
      const left = Math.max(0, Math.ceil(ESS.storm)), o = document.getElementById('obj'); if (o) o.dataset.wx = ESS.storm > 0 ? `storm wall ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'the storm is here';
      if (ESS.storm <= 0) { // inside the wall: the light goes, the filter burns, lightning
        scene.fog.near = 2; scene.fog.far = 26; hemi.intensity = .35; keyLight.intensity = .25; S.filter = Math.max(0, S.filter - dt * .012);
        if (Math.random() < dt * .35) { SFX.thunder(); hemi.intensity = 2.4; shake(.25); after(() => { hemi.intensity = .35; }, 140); }
        if (!ESS.beats.wall) { ESS.beats.wall = 1; say('The wall comes over the beach like a door closing.', L('NOOR~', 'I\'ve lost you on the scope. Which is the point. Run.')); } } }
    // the skiff home, with the fortune aboard
    if (S.extract && !S.done && p.state !== 'use' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.8 && (!G.enc || G.enc.done) && ESS.cache.taken) {
      S.done = true; G.input = false; SFX.rumble(3);
      const { mine } = hbPayout('escape'); SAVE.reportedKilled = 1; saveGame();
      say('The skiff claws up through the storm. Lightning on both sides, the hull singing, the cache strapped down like a passenger.',
        'Then the cloud tears open and there are stars, and four Outwork League ships sitting dark in the gap, and the Second Opinion already in a tow line between them.',
        L('DERYA~', 'Welcome to the League, Commander. My uncle will want to talk about the price.'), L('TENDER', 'Later.'), L('DERYA~', 'That\'s what everyone says.'),
        'Below us, the transponder on the beach goes quiet under the water. On the concession\'s board, a tug with five convicts aboard turns from green to grey.',
        { fn: () => after(() => endMission('MERIDIAN NEWS: CONVICT TENDER, FORMER CORDON COMMANDER, REPORTED KILLED IN STORM ON HARBOR. SALVAGE TUG LOST WITH ALL HANDS.',
          `End of Act Two · the Exile · The fortune: the Landing cache, undeclared · Yours: ${mine} h · Presumed dead`), 1200) });
    }
    if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
  };
}
