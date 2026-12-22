// ===== levels.js: level data, Level 2 (Pocket Lantern, starring Will), level switching =====
CAST.soggy = { name: 'KING SOGGY', col: '#4a9a8a', look: { top: 0x3a7a70, bot: 0x2a4a48, hc: 0x6a8a60, hair: 'long', acc: ['crown', 'seaweed'], skin: 0xa8c8a0 } };
const OUTFITS_L2 = [
  { name: 'Default (Developer Teal)', price: 0, top: 0x30a898, bot: 0x2a8a7c },
  { name: '"Pushing To Main" Hoodie', price: 150, top: 0x1a1a1a, bot: 0x2a8a7c, tag: 'PUSHING TO MAIN' },
  { name: 'Wedding Planner Suit', price: 300, top: 0x283a6a, bot: 0x202a48, vest: 0xf0f0f0 },
  { name: "Keeper's Cloak", price: 250, top: 0xd8a830, bot: 0x6a4a20, vest: 0xffd866 },
];
VEH.willcar = { name: "Will's Hatchback", col: 0x30a898, max: 34, acc: 21, grip: 7.2, mass: 1, price: -1, mesh: 'hatch', blurb: 'Let me just push this first.' };
VEH.pappycar = { name: "Pappy's Sedan", col: 0xa0a0b0, max: 26, acc: 13, grip: 6.5, mass: 1.4, price: -1, mesh: 'traffic', blurb: 'Three tents and a dream. And a sedan.' };
VEH.hankpick = { name: "Hank's Pickup", col: 0xb06038, max: 31, acc: 18, grip: 7, mass: 1.9, price: -1, mesh: 'tow', blurb: 'Stay on the dirt.' };
const L2_CARDS = [
  { x: 96, z: -62, title: 'SUNKEEP', text: 'The Great Lantern cracked. It skips once a night, like it is calling a second light. Nobody answered. Yet.' },
  { x: 98, z: 44, title: 'EST. 2018', text: 'Louie: evolved Shiba, est. 2018. He has been told he is a good boy by nine separate people. He accepted all nine.' },
  { x: 246, z: 28, title: 'ALL GAS, BRO', text: 'Flow Pros Plumbing. Marcus books jobs he cannot do for money he has already spent. Derek drives the van.' },
  { x: 244, z: -64, title: "CLANKIN' IN THE CLOUD", text: 'lil Bottie\'s album. Recorded in the Cloud. "I am the original clanka." Rate limit: reached.' },
  { x: 158, z: -172, title: 'HELLO, SMALL ONES', text: 'Big Merv. Ancient. Enormous. Just wants to be warm. Old Thornback keeps taking the warm rock.' },
  { x: 142, z: 162, title: 'THREE TENTS', text: 'Pappy remembers when this town was three tents and a dream. He dug the hole for most of the people he has outlived.' },
  { x: 292, z: 92, title: 'HEARTHSIDE STREET', text: 'Everyone on the street came out of the slopverse. The sprouts got them out. Nobody talks about it much.' },
];
const L2_DRONES = [[90, -80], [150, -130], [250, -90], [292, -40], [250, 62], [200, 90], [140, 92], [95, 130], [300, 130], [50, 14]];
const L2_GAGS = [
  { x: 120, z: -28, name: 'Tap the Great Lantern', run: () => { lanternPulse = 3; talk([['radio', '(The Great Lantern skips. Once. Like it is calling someone.)'], ['pappy', 'It used to do that when I was small. Bread. Home.']]); } },
  { x: 230, z: 140, name: 'Listen to the Seep', run: () => { for (let i = 0; i < 5; i++) tone(120 - i * 10, 0.4, 'sine', 0.12, i * 0.2); talk([[{ name: 'THE FEED', col: '#ff2aa8' }, 'Good evening. Don\'t get up. You never do.']]); } },
  { x: 314, z: 8, name: 'Read the ROAD CLOSED sign', run: () => talk([['hank', 'ROAD CLOSED. In my opinion.'], ['hank', 'Most of my opinions are about boulders.']]) },
  { x: 116, z: 22, name: 'Scratch Louie', run: () => { louieZoom = 4; talk([['louie', '*ZOOM ZOOM ZOOM*'], ['erin', 'Three laps of the garden at a speed nobody could measure.']]); } },
  { x: 124, z: 140, name: "Sit on Pappy's porch", run: () => talk([['pappy', 'Speak up. No, not that much.'], ['pappy', 'In my day we would have traded you for a goat. A good goat. You are improving.']]) },
  { x: 214, z: -28, name: "Bottie's gold mic", run: () => { for (let i = 0; i < 8; i++) tone([196, 0, 247, 0, 294, 247, 196, 0][i] || 60, 0.12, 'square', 0.1, i * 0.12); talk([['bottie', 'CLANK CLANK. I AM THE ORIGINAL CLANKA.'], ['bottie', 'Track two is called "Rate Limit". It is four seconds long.']]); } },
  { x: 205, z: -186, name: "Pat Big Merv's shell", run: () => talk([['merv', 'I am awake, you know.'], ['merv', 'The small ones tickle.']]) },
  { x: 232, z: 22, name: 'Honk the Flow Pros van', run: () => { SFX.horn(); talk([['derek', 'VAN.'], ['marcus', 'Bro. Do not honk the van. The van honks you.']]) } },
];
let lanternPulse = 0, louieZoom = 0;
const SPROUT_SPOTS = [[90, -20], [150, -60], [250, -20], [290, 60], [200, 70], [140, 125], [80, 90], [250, -130]];
const L2 = [
  { id: 'sprouts', title: 'Sprout Roundup', giver: 'erin', time: 110, reward: 60,
    intro: [['erin', 'The sprouts got out. Someone left the gate open.'], ['erin', 'Will. It was Will.'], ['will', 'That was a feature, not a bug.'], ['erin', 'Eight sprouts. Nice and steady. Go.']],
    outro: [['erin', 'Eight! A slow day is still a good day.'], ['will', 'Shipped it.']],
    obj: M => 'Round up the sprouts! ' + M.d.got + ' / 8',
    setup: M => { M.d.got = 0; M.d.items = SPROUT_SPOTS.map(([x, z]) => { const g = new THREE.Group(); sph(0.8, 0x7ad850, 0, 0.9, 0, g, { emissive: 0x40a020, emissiveIntensity: 0.4 }); cone(0.25, 0.7, 0x3a8a2a, 0, 1.9, 0, g); box(0.15, 0.15, 0.1, 0x111111, -0.25, 1.05, 0.72, g); box(0.15, 0.15, 0.1, 0x111111, 0.25, 1.05, 0.72, g); g.position.set(x, 0, z); world.add(g); M.beacons.push(g); return { x, z, g, got: false }; }); },
    update: (M, dt) => { let b = null, bd = 1e9; for (const h of M.d.items) { if (h.got) continue; h.g.position.y = Math.abs(Math.sin(MS.t * 5 + h.x)) * 1.2; h.g.rotation.y += dt * 2; if (inside(h.x, h.z, 4.5)) { h.got = true; h.g.visible = false; M.d.got++; SFX.coin(); addCoins(5); } const d = dist2(h.x, h.z, car.x, car.z); if (d < bd) { bd = d; b = h; } } if (b) M.target = [b.x, b.z]; if (M.d.got >= 8) return 'win'; } },
  { id: 'louie', title: 'Scenic Route (Carry Louie)', giver: 'louie', time: 130, reward: 80, fragile: true,
    intro: [['erin', 'Louie needs his walk. Louie does not walk. Louie gets driven.'], ['louie', 'WOOF.'], ['will', 'Scenic route. Three sniff stops, then the pier.'], ['louie', 'IS IT PATE TIME?']],
    outro: [['merv', '...Oh. Hello, small one.'], ['louie', 'MUCH VICTORY. VERY GOOD BOY.'], ['will', 'Nine good boys today. He accepted all nine.']],
    obj: M => M.d.stop < 3 ? 'Sniff stop ' + (M.d.stop + 1) + '/3: roll through SLOWLY (under 12 mph)' : 'Take Louie to the pier!',
    setup: M => { M.d.happy = 100; M.d.stop = 0; M.d.stops = [[170, 40], [270, 90], [120, 110]]; M.d.b = beacon(170, 40, 0xffa040, 4); M.d.dog = makeDog(0xe89040, 0xfff0d8, false); M.d.dog.root.scale.setScalar(0.8); car.mesh.add(M.d.dog.root); M.d.dog.root.position.set(0, 2.1, -0.6); },
    update: (M, dt) => { const sp = Math.abs(carSpeed(car)) * 2.237; animRig(M.d.dog, dt, 0, T);
      if (car.lastImp > 3) { M.d.happy -= car.lastImp * 2; SFX.bonk(); say('louie', pick(['BORK!', 'AROO?']), 1); }
      const j = Math.abs((car.yawRate || 0) * carSpeed(car)); if (j > 12) M.d.happy -= (j - 12) * dt;
      if (car.air > 0.2) M.d.happy -= dt * 30;
      meter(M.d.happy, "LOUIE'S MOOD"); if (M.d.happy <= 0) return 'Louie is NOT having it. He jumped out at a hydrant.';
      if (M.d.stop < 3) { const [x, z] = M.d.stops[M.d.stop]; M.target = [x, z]; if (inside(x, z, 6) && sp < 12) { M.d.stop++; SFX.coin(); M.d.happy = Math.min(100, M.d.happy + 15); say('louie', '*sniff sniff* WOOF.', 1.2); world.remove(M.d.b); const n = M.d.stop < 3 ? M.d.stops[M.d.stop] : [182, -170]; M.d.b = beacon(n[0], n[1], 0xffa040, 4); } }
      else { M.target = [182, -170]; if (inside(182, -170, 7)) return 'win'; } },
    cleanup: M => { if (M.d.dog) car.mesh.remove(M.d.dog.root); if (M.d.b) world.remove(M.d.b); } },
  { id: 'stunt', title: 'Content, Bro (Ramp Stunts)', giver: 'marcus', time: 80, reward: 90,
    intro: [['marcus', 'Bro. Flow Pros needs an ad. Content, bro.'], ['marcus', 'Hit three ramps. Big air. I film it on my phone. Sideways.'], ['derek', 'I drive the van.'], ['marcus', 'Not today, Derek.']],
    outro: [['marcus', 'Built different, bro. Read my reviews. Five stars.'], ['derek', 'Yep.']],
    obj: M => 'Land 3 big jumps off the orange ramps! ' + M.d.n + ' / 3',
    setup: M => { M.d.n = 0; RAMPS.filter(r => r[0] > 0).forEach(r => beacon(r[0], r[1], 0xffb030, 4)); },
    update: M => { if (car.landed) { const a = car.landed; car.landed = 0; if (a > 0.5) { M.d.n++; SFX.win(); toast('BIG AIR! ' + a.toFixed(1) + 's', 1.2); } else toast('MORE AIR, BRO', 1); }
      let b = null, bd = 1e9; for (const r of RAMPS) { if (r[0] < 0) continue; const d = dist2(r[0], r[1], car.x, car.z); if (d < bd) { bd = d; b = r; } } if (b) M.target = [b[0] - Math.sin(b[2]) * 30, b[1] - Math.cos(b[2]) * 30]; if (M.d.n >= 3) return 'win'; } },
  { id: 'satnav', title: 'Satnav Says', giver: 'derek', time: 75, reward: 90,
    intro: [['derek', 'Satnav says go.'], ['derek', 'I drive the van. You drive the route.'], ['marcus', 'Last week he reversed through a fence because the satnav said so.'], ['derek', 'Yep.']],
    outro: [['derek', 'Parked it in one try.'], ['derek', '...Huh. Well. That is a thing.']],
    obj: M => 'Hit the satnav gates IN ORDER: ' + (M.d.i + 1) + ' / ' + M.d.g.length,
    setup: M => { M.d.i = 0; M.d.g = [[170, 20], [170, 100], [270, 110], [270, 20], [220, 0], [170, -60], [70, -110], [70, -20], [115, 0]]; M.d.b = beacon(170, 20, 0x60c0ff, 5); M.d.lbl = labelSprite('1', '#60c0ff', 4); M.d.lbl.position.set(170, 6, 20); world.add(M.d.lbl); },
    update: M => { const [x, z] = M.d.g[M.d.i]; M.target = [x, z]; if (inside(x, z, 7)) { M.d.i++; SFX.blip(); world.remove(M.d.b); if (M.d.i >= M.d.g.length) return 'win'; MS.timer += 3; const n = M.d.g[M.d.i]; M.d.b = beacon(n[0], n[1], 0x60c0ff, 5); world.remove(M.d.lbl); M.d.lbl = labelSprite(String(M.d.i + 1), '#60c0ff', 4); M.d.lbl.position.set(n[0], 6, n[1]); world.add(M.d.lbl); say('derek', pick(['Recalculating.', 'Satnav says left. I say yep.', 'Turn around when possible. Or don\'t.']), 1.2); } },
    cleanup: M => { if (M.d.b) world.remove(M.d.b); if (M.d.lbl) world.remove(M.d.lbl); } },
  { id: 'bootleg', title: 'Bootleg Clanka', giver: 'bottie', time: 85, reward: 100,
    intro: [['bottie', 'HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING.'], ['bottie', "A bootleg bot is selling fake copies of my album. Clankin' in the Cloud. The REAL one."], ['bottie', 'Wreck it. Gently. Then not gently.']],
    outro: [['bottie', 'RATE LIMIT REACHED. FOR YOU.'], ['bottie', 'SMILE.EXE COMPLETE.']],
    obj: () => 'Wreck the bootleg clanka kart!',
    setup: M => wreckSetup(M, 'kart', [[220, -110], [270, -110], [270, 110], [170, 110], [170, -110], [70, -110], [70, 110], [170, 110], [170, 0], [270, 0], [270, -110]], 22, true), update: (M, dt) => wreckUpdate(M, dt), cleanup: M => cleanupCar(M) },
  { id: 'warm', title: 'Just Wants To Be Warm', giver: 'merv', time: 95, reward: 110,
    intro: [['merv', '...Oh. Hello, small ones.'], ['merv', 'Old Thornback is on the warm rock again. I would like a warm thing of my own.'], ['merv', "Bottie's studio runs hot. Bring me something warm. Do not let it cool. Do not stop."]],
    outro: [['merv', 'Warm. I will curl up by it now. The small ones tickle. Goodbye.'], ['bottie', 'THAT WAS MY SERVER. PLEASE RATE THIS RESPONSE.']],
    obj: M => M.d.has ? 'Keep it warm! Keep moving to the pier!' : "Grab the hot server from Bottie's Studio",
    setup: M => { M.d.has = false; M.d.heat = 100; beacon(220, -22, 0xff6020); },
    update: (M, dt) => { if (!M.d.has) { M.target = [220, -22]; if (inside(220, -22, 6)) { M.d.has = true; clearBeacons(); beacon(182, -170, 0xff6020); SFX.coin(); say('bottie', 'WHY IS MY SERVER LEAVING.', 1.5); } return; }
      const sp = Math.abs(carSpeed(car)) * 2.237; M.d.heat += (sp > 22 ? 4 : -12) * dt; M.d.heat = Math.min(100, M.d.heat); meter(M.d.heat, sp > 22 ? 'WARM. KEEP MOVING.' : 'COOLING! SPEED UP!');
      M.target = [182, -170]; if (M.d.heat <= 0) return 'It went cold. Merv is polite about it.'; if (inside(182, -170, 7)) return 'win'; } },
  { id: 'boulders', title: 'Mind The Boulder', giver: 'hank', time: 100, reward: 120, unlock: 'pappycar',
    intro: [['hank', 'Evening. Mind the boulder.'], ['hank', 'Four of them on my road. I have opinions about boulders.'], ['hank', 'Shove them off the road. Then stay on the dirt.']],
    outro: [['hank', 'Roads are quiet.'], ['pappy', 'Take my sedan. It has seen more boulders than Hank.']],
    obj: M => 'Shove the boulders off the main road: ' + M.d.n + ' / 4',
    setup: M => { M.d.n = 0; PROPS.filter(p => p.type === 'boulder').forEach(p => { p.x = p.x0; p.z = p.z0; p.mesh.position.set(p.x, 0, p.z); }); },
    update: M => { let n = 0, b = null; for (const p of PROPS) if (p.type === 'boulder') { if (Math.abs(p.z) > 9.5) n++; else b = p; } M.d.n = n; if (b) M.target = [b.x, b.z]; if (n >= 4) return 'win'; } },
  { id: 'lantern', title: 'FINALE: Relight Night', giver: 'pappy', time: 0, reward: 400, finale: true, night: 22, unlock: 'hankpick',
    intro: [['pappy', 'When I was your size this town was three tents and a dream. And a lantern.'], ['pappy', 'It skipped tonight. The lens fell down the Seep. Go get it.'], ['erin', 'Officer Todd says nobody takes lantern parts out of the Seep. We\'re not even in the Dome.'], ['todd', "Halt. Mayor's orders. I think."]],
    outro: [['pappy', 'We were the brightest street in the valley once. Again, now.'], ['erin', 'Nice and steady, Will.'], ['hal', 'Welcome back. Outside the Dome tonight, the Great Lantern relit.'], ['nigel', 'I have learned absolutely nothing. It is very bright.'], ['hal', 'Did it happen?'], ['nigel', 'YES. FOR POCKET LANTERN.']],
    obj: M => M.d.has ? 'Get the lens to Sunkeep! Don\'t get busted!' : 'Grab the lantern lens at the Seep drain',
    setup: M => { M.d.has = false; beacon(230, 136, 0xffe080); },
    update: M => { if (!M.d.has) { M.target = [230, 136]; if (inside(230, 136, 6)) { M.d.has = true; clearBeacons(); beacon(120, -24, 0xffe080); SFX.win(); HR.v = 100; startChase(); } return; }
      if (!HR.chase) { HR.v = 100; startChase(); } M.target = [120, -24]; if (inside(120, -24, 7)) { lanternPulse = 6; endChase(false); return 'win'; } },
    cleanup: () => { if (HR.chase) endChase(false); } },
];
const RACES_L2 = [
  { title: 'Street Race: Lantern Loop', prize: 120, start: [70, 30], cps: [[70, 110], [170, 110], [270, 110], [270, 0], [270, -110], [170, -110], [70, -110], [70, 0], [70, 50]] },
  { title: 'Street Race: Pier Dash', prize: 170, start: [170, 90], cps: [[170, 0], [170, -110], [170, -165], [170, -110], [270, -110], [270, 110], [170, 110]] },
  { title: 'Street Race: Hearthside Shortcut', prize: 220, unlock: 'van', start: [120, 0], cps: [[70, 0], [70, -110], [170, -110], [170, 110], [270, 110], [270, 0], [318, 0], [170, 0]] },
];
const BONUS_L2 = { title: 'Bonus: The Final Bet (time trial)', prize: 260, unlock: 'kart', time: 50, start: [70, 30], cps: RACES_L2[0].cps, solo: true };
const LEVELS = {
  1: { n: 1, name: '"Patch 0.47"', star: 'zeke', starName: 'Zeke', side: 'Mistake Bay', home: [-212, -9], carSpawn: [-215, -6, -Math.PI / 2], defCar: 'hatch', missions: L1, races: RACES, bonus: BONUS, raceGiver: 'volt', bonusGiver: 'brick', shopGiver: 'brick', garage: [-215, -15], cards: L1_CARDS, drones: L1_DRONES, gags: L1_GAGS, outfits: OUTFITS, rivals: [['yukon', 27], ['tow', 25.5], ['traffic', 28, 0xf06828]], cars: ['hatch', 'tow', 'yukon', 'float', 'brickvan', 'cart'] },
  2: { n: 2, name: '"Relight Night"', star: 'will', starName: 'Will', side: 'Pocket Lantern', home: [112, 20], carSpawn: [100, 6, Math.PI / 2], defCar: 'willcar', missions: L2, races: RACES_L2, bonus: BONUS_L2, raceGiver: 'soggy', bonusGiver: 'marcus', shopGiver: 'marcus', garage: [96, 22], cards: L2_CARDS, drones: L2_DRONES, gags: L2_GAGS, outfits: OUTFITS_L2, rivals: [['van', 27], ['hankpick', 26], ['traffic', 28.5, 0x3a7a70]], cars: ['willcar', 'pappycar', 'van', 'hankpick', 'kart'] },
};
let RCH = 0; // chapter whose race/bonus is running (0 = current chapter)
const LV = () => LEVELS[RCH || S.level] || LEVELS[1];
// --- overrides that make the Level 1 systems level-aware ---
function nextStory() { const L = LV().missions; return S.mDone < L.length ? L[S.mDone] : null; }
function buildPlayerRig() {
  if (P.rig) world.remove(P.rig.root);
  const L = LV(), o = L.outfits[S.outfit] || L.outfits[0], base = CAST[L.star].look;
  P.rig = makeRig(Object.assign({}, base, { top: o.top, bot: o.bot, vest: o.vest })); world.add(P.rig.root);
  const tag = S.level === 1 ? (S.outfit === 1 ? 'SHIPPED IT' : '') : (o.tag || '');
  if (tag) { const s = signMesh([tag], 0.8, 0.3, { bg: '#222', fg: '#ffd866', border: false }); s.position.set(0, 0.6, 0.27); P.rig.torso.add(s); }
  P.rig.root.visible = P.onFoot;
}
function refreshCollectibleVis() {
  DRONES.forEach(d => { d.dead = d.lvl !== S.level || S.drones.includes(d.i); d.mesh.visible = !d.dead; d.mesh.position.y = 2.2; d.vy = 0; });
  CARDS.forEach(c => c.mesh.visible = c.lvl === S.level && !S.cards.includes(c.i));
  GAGS.forEach(g => g.mesh.visible = g.lvl === S.level);
  PICKUPS.forEach(p => { p.got = S.notes.includes(p.kind + p.i); p.mesh.visible = !p.got; });
}
function progressHTML() {
  const L = LV(), owned = S.cars.map(c => VEH[c].name).join(', ');
  return '<div class="row">Level <b>' + S.level + ': ' + L.name + ' (' + L.starName + ')</b></div><div class="row">Story missions <b>' + Math.min(S.mDone, 7) + ' / 7</b></div><div class="row">Finale <b>' + (S.mDone >= 8 ? 'DONE' : '—') + '</b></div>' +
    '<div class="row">Street races <b>' + S.races.filter(Boolean).length + ' / 3</b> • bonus ' + (S.bonus ? '✔' : '—') + '</div><div class="row">Collector cards <b>' + S.cards.length + ' / 7</b></div>' +
    '<div class="row">Data Center drones <b>' + S.drones.length + ' / 10</b></div><div class="row">Gags <b>' + S.gags.length + ' / ' + L.gags.length + '</b></div>' +
    '<div class="row">Patch notes & Diane\'s notes <b>' + S.notes.length + ' / 16</b></div><div class="row">Outfits <b>' + S.outfits.length + ' / 4</b></div><div class="row" style="display:block">Cars: ' + owned + '</div>';
}
function carShop(where) {
  const L = LV(), list = L.cars.concat(S.cars.filter(c => !L.cars.includes(c)));
  const how = { hatch: 'Yours', tow: 'Buy: $350', yukon: 'Win Street Race 3, or buy $500', float: 'Mission 7 reward, or buy $600', brickvan: 'Win the bonus race', cart: 'Finale reward', willcar: 'Yours', pappycar: 'Mission 7 reward, or buy $250', van: 'Win Street Race 3, or buy Derek\'s spare $550', hankpick: 'Finale reward', kart: 'Win the bonus race' };
  const price = { tow: 350, yukon: 500, float: 600, pappycar: 250, van: 550 };
  let h = '<h2>' + (where === 'booth' ? 'PHONE BOOTH: CALL A CAR' : (S.level === 1 ? "ZEKE'S GARAGE" : "WILL & ERIN'S GARAGE")) + '</h2><p>Coins: <b>$' + S.coins + '</b>' + (S.debt ? ' (owed to Brick: $' + S.debt + ')' : '') + '</p>';
  if (where !== 'booth') h += '<div class="row"><div><b>Repair ' + car.def.name + '</b><br><small>Health ' + Math.max(0, Math.round(car.hp)) + '%</small></div><button class="btn" id="pRep" ' + (car.hp >= 100 || S.coins < 25 ? 'disabled' : '') + '>REPAIR $25</button></div>';
  list.forEach(k => { const own = S.cars.includes(k); h += '<div class="row"><div><b>' + VEH[k].name + '</b><br><small>' + (own ? VEH[k].blurb : how[k] || 'locked') + '</small></div>' + (own ? '<button class="btn" data-use="' + k + '">' + (S.car === k ? 'CALL AGAIN' : 'DRIVE') + '</button>' : price[k] && where !== 'booth' ? '<button class="btn" data-buy="' + k + '" ' + (S.coins < price[k] ? 'disabled' : '') + '>$' + price[k] + '</button>' : '<small>locked</small>') + '</div>'; });
  h += '<button class="btn alt" id="pClose">CLOSE</button>';
  openPanel(h); $('pClose').onclick = closePanel;
  if ($('pRep')) $('pRep').onclick = () => { S.coins -= 25; repairCar(); SFX.coin(); save(); carShop(where); };
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const k = b.dataset.buy; if (S.coins >= price[k]) { S.coins -= price[k]; S.cars.push(k); SFX.coin(); save(); carShop(where); } });
  document.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { const k = b.dataset.use; closePanel(); const pt = roadPointNear(P.onFoot ? P.x : car.x, P.onFoot ? P.z : car.z, 6); if (!P.onFoot) exitCar(); spawnCar(k, pt[0], pt[1], P.yaw); P.x = pt[0] + 2; P.z = pt[1]; enterCar(); save(); toast(VEH[k].name, 1.5); });
}
function repairCar() { const k = car.type, x = car.x, z = car.z, y = car.yaw, foot = P.onFoot; spawnCar(k, x, z, y); if (!foot) { P.rig.root.visible = false; } toast('GOOD AS NEW', 1.2); }
function brickShop() {
  const L = LV(), half = S.level === 1;
  let h = '<h2>' + (half ? "BRICK'S MARKET" : S.level === 3 ? "JUNE'S BLOCK PARTY STALL" : "MARCUS'S GUY (IT'S MARCUS)") + '</h2><p>' + (half ? 'Outfits for Zeke. Half up front. The other half comes out of your next coins.' : S.level === 3 ? 'Outfits for Erin. "Soup is free. Clothes are not." Full price.' : 'Outfits for Will. "I\'ve got a guy. The guy is me." Full price, bro.') + '</p><p>Coins: <b>$' + S.coins + '</b>' + (half ? ' • Owed: <b>$' + S.debt + '</b>' : '') + '</p>';
  L.outfits.forEach((o, i) => { const own = S.outfits.includes(i), up = half ? Math.ceil(o.price / 2) : o.price; h += '<div class="row"><b>' + o.name + '</b>' + (own ? '<button class="btn" data-wear="' + i + '">' + (S.outfit === i ? 'WEARING' : 'WEAR') + '</button>' : '<button class="btn" data-ob="' + i + '" ' + (S.coins < up || (half && S.debt > 0) ? 'disabled' : '') + '>$' + up + (half ? ' now + $' + (o.price - up) + ' later' : '') + '</button>') + '</div>'; });
  if (S.races.every(Boolean)) h += '<button class="btn" id="pBonus">' + (S.bonus ? 'REPLAY ' : '') + 'BONUS: ' + L.bonus.title.replace('Bonus: ', '').toUpperCase() + '</button>'; else h += '<p><small>Win all 3 street races to unlock the bonus race.</small></p>';
  h += '<button class="btn alt" id="pClose">CLOSE</button>';
  openPanel(h); $('pClose').onclick = closePanel;
  document.querySelectorAll('[data-ob]').forEach(b => b.onclick = () => { const i = +b.dataset.ob, o = L.outfits[i], up = half ? Math.ceil(o.price / 2) : o.price; if (S.coins >= up) { S.coins -= up; if (half) S.debt += o.price - up; S.outfits.push(i); S.outfit = i; buildPlayerRig(); SFX.coin(); save(); brickShop(); } });
  document.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { S.outfit = +b.dataset.wear; buildPlayerRig(); save(); brickShop(); });
  if ($('pBonus')) $('pBonus').onclick = () => { closePanel(); offerMission(raceMission(L.bonus, 3)); };
}
