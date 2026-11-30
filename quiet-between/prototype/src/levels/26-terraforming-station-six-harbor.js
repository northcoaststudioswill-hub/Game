// ================================================================ TERRAFORMING STATION SIX (Harbor)
// Huge machines, small interiors. Restore the relay, get through the hall's old automation to the processor core
// before Derya's crew does, read the logs for Miriam, and get back to the pad.
const TFS = { powered: false, race: 230, beats: {}, coreLost: false };
if (TF) {
  // the station: processor towers on the horizon, the size of districts
  const towerM = mat(null, 0x3d3b35, .8, .5), ventM = new THREE.MeshBasicMaterial({ color: 0x2a2620, fog: false });
  for (const [x, z, r, h] of [[0, -95, 22, 140], [-80, -160, 16, 110], [90, -190, 18, 120], [-140, -60, 10, 70]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r, h, 28), towerM); t.position.set(x, h / 2 - 2, z); scene.add(t);
    for (let k = 1; k < 5; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - k * .04) + .6, 1.2, 6, 28), ventM); ring.rotation.x = Math.PI / 2; ring.position.set(x, k * h / 5, z); scene.add(ring); }
  }
  // the yard: condenser blocks, fan housings, a relay pylon
  const condM = mat(null, 0x55524a, .7, .6);
  for (const [x, z, w, d, h] of [[-9, -12, 3, 2.2, 2.6], [9.5, -11, 2.4, 3, 3], [-10, -22, 2.6, 2.6, 3.4], [-4.5, -19, 1.6, 1.6, 1.8], [6, -24, 3.2, 1.8, 2.2]]) {
    box(w, h, d, condM, x, h / 2, z, scene); blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h });
    box(w * .8, .1, d * .8, M.hazard, x, h + .05, z, scene, .6);
  }
  TFS.fans = [];
  for (const [x, z] of [[-9, -12], [9.5, -11]]) { const f = new THREE.Group(); f.position.set(x, 3.2, z); scene.add(f); for (let b = 0; b < 4; b++) { const pv = new THREE.Group(); pv.rotation.y = b * Math.PI / 2; box(.25, .05, 1.1, M.dark, 0, 0, .55, pv); f.add(pv); } TFS.fans.push(f); }
  // the relay
  box(.8, 3.2, .8, M.beam, 11, 1.6, -18, scene); TFS.relayScr = box(.05, .6, .5, M.stripRed, 10.58, 1.4, -18, scene); blockers.push({ x0: 10.6, x1: 11.4, z0: -18.4, z1: -17.6 });
  TFS.relayLight = new THREE.PointLight(0xff3020, 6, 8, 1.4); TFS.relayLight.position.set(10, 2.6, -18); scene.add(TFS.relayLight);
  USES.push({ id: 'relay', x: 10.2, z: -18, r: 1.8, can: () => !TFS.powered, use: tfPower });
  // the hall's door, dead until the relay is back
  TFS.door = box(3.2, 3.4, .3, mat(null, 0x4c535b, .5, .8), 0, 1.7, -28.1, level); TFS.doorB = { x0: -1.6, x1: 1.6, z0: -28.3, z1: -27.9, on: true }; blockers.push(TFS.doorB);
  // the hall: dead processors, a floor fan the size of a house, the logs, the core
  for (const [x, z] of [[-5.5, -32], [5.5, -32], [-5.5, -40], [5.5, -40]]) { box(2.4, 4.5, 3, condM, x, 2.25, z, level); blockers.push({ x0: x - 1.2, x1: x + 1.2, z0: z - 1.5, z1: z + 1.5 }); box(.05, .8, 2, M.stripRed, x + (x < 0 ? 1.23 : -1.23), 2.4, z, level); }
  const grate = new THREE.Mesh(new THREE.RingGeometry(1.2, 3, 32), new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: .6, metalness: .7, side: THREE.DoubleSide })); grate.rotation.x = -Math.PI / 2; grate.position.set(0, .02, -36); level.add(grate);
  TFS.floorFan = new THREE.Group(); TFS.floorFan.position.set(0, -.3, -36); level.add(TFS.floorFan);
  for (let b = 0; b < 6; b++) { const pv = new THREE.Group(); pv.rotation.y = b / 6 * Math.PI * 2; box(.5, .05, 2.6, M.beam, 0, 0, 1.4, pv); TFS.floorFan.add(pv); }
  box(.6, 1.2, 1, M.dark, -7.4, .6, -44, level); TFS.logScr = box(.05, .6, .8, M.screen, -7.08, 1.2, -44, level); blockers.push({ x0: -7.8, x1: -7.1, z0: -44.5, z1: -43.5 });
  USES.push({ id: 'logs', x: -6.6, z: -44, r: 1.8, can: () => TFS.powered && !TFS.logsRead, use: tfLogs });
  // salvage
  item('t-plate1', 'Voyage alloy plate', 35, -12, -16, 'plate'); item('t-plate2', 'Voyage alloy plate', 35, 12.5, -25.5, 'plate');
  item('t-cable', 'Spool of voyage cable', 55, -2, -25, 'cable'); item('t-coil', 'Condenser coil', 70, 6.5, -46, 'cable');
  TFS.core = item('t-core', 'Atmospheric processor core', 260, 0, -46.5, 'core');
  item('t-filt', 'Spare filter', 0, -12.5, -26, 'filter');
  E({ id: 'machines', trigger: () => TFS.powered && player.z < -29.6, cp: { x: 0, z: -26 },
    spawn() { spawnEnemy('loader', -2.5, -42); spawnEnemy('loader', 3, -43.5); spawnEnemy('sentry', -6, -47); spawnEnemy('sentry', 6.5, -36); },
    start() { G.musicForce = 'fight'; objective('The station\'s machines are awake');
      say('Two hundred years alone and the station still has opinions about visitors.', L('MIRIAM~', 'Loaders and sentries. They were built to keep weather out. They\'ve decided you\'re weather.')); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'Machines don\'t count as people. I count them anyway. It keeps the arithmetic honest.'); objective(TFS.core.taken ? 'Back to the pad' : 'Take the processor core'); } });
}
function tfPower() {
  TFS.powered = true; TFS.relayScr.material = M.screen; TFS.relayLight.color.set(0x3fd28a); SFX.door(); SFX.rumble(2); shake(.3);
  TFS.doorB.on = false; TFS.doorOpen = true;
  say('The relay takes. Somewhere under my feet, something very large remembers what it was for.', L('NOOR~', 'Power on the hall. Which means power on whatever\'s inside the hall.'));
  objective('Into the processor hall');
}
function tfLogs() {
  TFS.logsRead = true; HBS.hours += 60; HBS.got.push({ name: 'Station logs' }); TFS.logScr.material = M.stripAmber; hint('+60 h · Station logs', 3);
  say(L('MIRIAM~', 'Read them to me. Slowly.'),
    'Station Six ran for forty-one years. Every quarter the same line: air chemistry improving. Then, in the last log, a single order.',
    '"Cease operation. By vote of the Berth Council."',
    L('MIRIAM~', 'There it is. It didn\'t fail. Somebody turned it off.'),
    L('TENDER', 'Why would the Council stop the one thing that could make Harbor live?'),
    L('MIRIAM~', 'Now you\'re asking the right question. Ask it quietly.'));
}
if (TF) {
  ENEMY_TYPES.loader = { hp: 95, speed: 1.9, reach: 2.1, windup: .95, dmg: 14, poise: 1, suit: 0xc9a227, trim: 0x1c1a14, visor: 0xff2a10, weapon: 'maul', scale: 1.35 };
  ENEMY_TYPES.sentry = { hp: 40, speed: 2.2, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x8a8f94, trim: 0x2a2c2e, visor: 0xff2a10, weapon: 'gun', scale: 1.05, ranged: true };
}
if (TF) MH.intro = () => {
  objective(`Restore the relay · Derya reaches the core in ${Math.ceil(TFS.race / 60)} min`);
  say('Terraforming Station Six. From orbit it looked small. From here the towers go up into the cloud and don\'t come back.',
    L('DERYA~', 'Morning, Commander. We\'re down on the north side. Race you to the core?'),
    L('TENDER', 'It\'s not a race.'), L('DERYA~', 'Then you won\'t mind losing it.'),
    L('NOOR~', 'Hall\'s dead. There\'s a relay on the east side of the yard. Filters, Tender.'));
  hint(`The relay is on the right side of the yard · ${KEY.use} to restore it`, 7);
};
if (TF) MH.update = dt => {
  const p = player, S = HBS;
  hbFilter(dt);
  // Derya's crew, working in from the north
  if (!TFS.core.taken && !TFS.coreLost) {
    TFS.race -= dt; const m = Math.max(0, Math.ceil(TFS.race));
    if (!G.enc || G.enc.done || G.enc.id !== 'machines') objective(`${TFS.powered ? 'Take the processor core' : 'Restore the relay'} · Derya: ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`);
    if (TFS.race < 60 && !TFS.beats.minute) { TFS.beats.minute = 1; say(L('DERYA~', 'I can see your core from here, Commander. One minute.')); }
    if (TFS.race <= 0) {
      TFS.coreLost = true; TFS.core.taken = true; TFS.core.g.visible = false; S.extract = true; SFX.warn(true);
      say(L('DERYA~', 'Thanks for waking the hall up. Made the core much easier to find.'), 'She\'s faster than me. I hate it. I respect it. Mostly I hate it.');
      objective('Back to the pad');
    }
  }
  if (TFS.core.taken && !TFS.coreLost && !TFS.beats.core) { TFS.beats.core = 1; S.extract = true; say(L('DERYA~', 'Fine. Fine. Next one\'s mine.')); if (!G.enc || G.enc.done) objective('Back to the pad');
    after(() => choose('Derya\'s crew came all this way for nothing. She refused to testify against you.', [
      { text: 'Radio her where the condenser coil is. (−70 h)', fn: () => { const coil = HBS.items.find(i => i.id === 't-coil'); if (coil && !coil.taken) { coil.taken = true; coil.g.visible = false; } else S.hours = Math.max(0, S.hours - 70);
          SAVE.loyal.derya = (SAVE.loyal.derya || 0) + 1; saveGame(); say(L('TENDER', 'North end of the hall. A condenser coil. Seventy hours.'), L('DERYA~', '...Why?'), L('TENDER', 'You know why.')); } },
      { text: 'Say nothing.', fn: () => say('I say nothing. On the Drop, nothing is the most common currency.') } ]), 3500); }
  if (TFS.doorOpen) TFS.door.position.y = damp(TFS.door.position.y, 5.2, 3, dt);
  if (S.extract && !S.done && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6 && (!G.enc || G.enc.done || G.enc.id !== 'machines')) {
    S.done = true; G.input = false; SFX.rumble(2.5);
    const { tug, con, mine } = hbPayout('terra');
    say('The skiff lifts. Behind me the towers go back to waiting.',
      `${S.hours} hours. Forty percent to the tug. Thirty-five to the concession. ${mine} for me.`,
      TFS.logsRead ? 'And one sentence I can\'t sell: by vote of the Berth Council.' : 'I didn\'t read the logs. Miriam will be disappointed in me. She\'ll be right.',
      { fn: () => after(() => endMission(TFS.logsRead ? 'It didn\'t fail. Somebody turned it off.' : 'Some pages you sell. Some you should read first.', `Hauled: ${S.hours} h · Second Opinion's cut: ${tug} h · Lindqvist concession: ${con} h · Yours: ${mine} h · ${TFS.coreLost ? 'Derya took the core' : 'You beat Derya to the core'} · Your hours on the tug: ${SAVE.hours} h`), 800) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
  for (const f of TFS.fans) f.rotation.y += dt * (TFS.powered ? 3 : .2);
  TFS.floorFan.rotation.y += dt * (TFS.powered ? 4 : 0);
};

