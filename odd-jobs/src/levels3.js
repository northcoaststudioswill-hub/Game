// ===== levels3.js: Level 3 "All Hands" (Erin, both sides of the Dome gate) =====
VEH.erinwagon = { name: "Erin's Wagon", col: 0x9070d0, max: 32, acc: 19, grip: 7.1, mass: 1.3, price: -1, mesh: 'yukon', blurb: "Let's circle back on that." };
VEH.feedvan = { name: 'The Feed Van', col: 0xff2aa8, max: 30, acc: 17, grip: 6.8, mass: 1.6, price: -1, mesh: 'van', blurb: "Good evening. Don't get up. You never do." };
VEH.partybus = { name: 'Block Party Float', col: 0xffd040, max: 26, acc: 14, grip: 6.4, mass: 2, price: -1, mesh: 'float', blurb: 'Both sides. One street. Snacks.' };
const OUTFITS_L3 = [
  { name: 'Default (Garden Purple)', price: 0, top: 0x9070d0, bot: 0xf8dcb0 },
  { name: 'HR Lanyard Blazer', price: 150, top: 0x2a3a5a, bot: 0x2a2a3a, vest: 0xf0f0f0, tag: 'HR' },
  { name: 'Block Party Apron', price: 200, top: 0xe86a5a, bot: 0x6a4a3a, vest: 0xffd866, tag: 'BLOCK PARTY' },
  { name: 'Sproutwild Rain Jacket', price: 250, top: 0x7ad850, bot: 0x3a6a2a, tag: 'NICE AND STEADY' },
];
const L3_CARDS = [
  { x: -51, z: -40, title: 'THE DOME GATE', text: 'THIS DOME IS TEMPORARY. Day 1468. Today the gate stayed open long enough for both sides to wave. Todd wrote it up.' },
  { x: 40, z: 9, title: 'BOTH SIDES', text: 'Mistake Bay under the Dome. Pocket Lantern outside it. One road between them. Everybody thinks the other side is the weird one.' },
  { x: 228, z: 128, title: 'THE SEEP', text: 'The drain hums. The Feed broadcasts from somewhere under it. "Don\'t get up. You never do."' },
  { x: 160, z: -100, title: 'SPROUTWILD', text: 'Sprouts come from Sproutwild. They pulled the Hearthside folks out of the slopverse. They also eat socks.' },
  { x: -150, z: 80, title: 'TWO STARS', text: 'Vern has reviewed every place he has ever been. Including the inside of the Dome. Two stars. "For the road."' },
  { x: -112, z: -9, title: 'THE JAR', text: 'Swear Jar Savings & Loan. Est. one bad week. Interest paid in apologies.' },
  { x: 279, z: 60, title: 'HR, BOTH SIDES', text: 'Erin has now done HR for a dome, a dog, a lantern, and Will. The dog filed the fewest complaints.' },
];
const L3_DRONES = [[-50, 20], [20, -10], [55, 12], [-150, -80], [-250, 40], [80, 60], [160, 60], [260, -60], [-70, 80], [180, -150]];
let partyBell = 0;
const L3_GAGS = [
  { x: 6, z: 12, name: 'Read the Dome sign', run: () => talk([['todd', 'THIS DOME IS TEMPORARY.'], ['todd', 'It has said that for one thousand four hundred and sixty-eight days.'], ['todd', 'I believe it. Every day.']]) },
  { x: 32, z: 27, name: 'Ask Todd for papers', run: () => talk([['todd', 'Papers.'], ['erin', 'Which papers?'], ['todd', '...I will look it up. Have a nice day. Both sides.']]) },
  { x: 40, z: 14, name: 'Ring the block party bell', run: () => { partyBell = 3; for (let i = 0; i < 6; i++) tone([523, 659, 784, 659, 523, 784][i], 0.18, 'triangle', 0.12, i * 0.15); talk([['marcus', 'Block party, bro! Bring a dish.'], ['vern', 'I brought a review.']]); } },
  { x: -97, z: 110, name: "Gary's cooler", run: () => talk([['radio', '(Gary opens the cooler. Gary looks inside for a long time. Gary closes the cooler.)'], ['brick', 'Brick\'s Lines: GARY SPEAKS. Not today, though.']]) },
  { x: 118, z: 26, name: 'Introduce Louie to Beef', run: () => { louieZoom = 3; talk([['louie', 'WOOF? (Are you also a good boy?)'], ['beef', 'Woof. (Pate?)'], ['erin', 'They are best friends now. That was fast.']]); } },
  { x: -108, z: -14, name: 'Feed the Swear Jar', run: () => { SFX.coin(); talk([['erin', 'Darn.'], ['radio', '(The Jar accepts the coin. The Jar does not judge. The Jar judges a little.)']]); } },
  { x: 92, z: -14, name: 'Pet a Sproutwild sprout', run: () => talk([['erin', 'Hello, small one.'], ['radio', '(The sprout eats one sock. Not yours. Somebody\'s.)']]) },
  { x: 226, z: 140, name: 'Ask the Seep a question', run: () => { for (let i = 0; i < 4; i++) tone(110 - i * 8, 0.5, 'sine', 0.12, i * 0.25); talk([[{ name: 'THE FEED', col: '#ff2aa8' }, 'Good evening, Erin. HR, isn\'t it?'], [{ name: 'THE FEED', col: '#ff2aa8' }, 'We have no complaints. We have only content.'], ['erin', 'That is the most HR thing I have ever heard.']]); } },
];
const CAN_SPOTS = [[-200, -80], [-60, 60], [30, -10], [170, 60], [270, -40], [90, 110]];
const DIANE_CANS = ['Soup. Do not microwave the can. Love, D.', 'Zeke: the garage door is not a dartboard. -D', 'I know about the slushie machine. -D', 'Pocket Lantern has nicer porches. Do not tell Mort I said that. -D', 'Extra can in case Vern visits. He will. -D', 'If you found all six you have too much free time. Proud of you. -D'];
function taxiFare(M, fares) { // shared taxi logic: stop slowly to load / unload
  const f = fares[M.d.i]; if (!f) return 'win'; const sp = Math.abs(carSpeed(car)) * 2.237; const n = NPCS[f.who];
  if (!M.d.on) { M.target = f.from; if (inside(f.from[0], f.from[1], 7) && sp < 6) { M.d.on = true; if (n) n.rig.root.visible = false; clearBeacons(); beacon(f.to[0], f.to[1], 0x60ffa0, 4); SFX.coin(); say(f.who, f.board, 2.5); M.d.lbl = labelSprite(CAST[f.who].name + ' ON BOARD', '#60ffa0', 4); M.d.lbl.position.y = 4.5; car.mesh.add(M.d.lbl); M.d.bark = 6; } }
  else { M.target = f.to; M.d.bark -= 1 / 60; if (M.d.bark < 0) { M.d.bark = 7; say(f.who, pick(f.barks), 2.2); }
    if (car.lastImp > 3) say(f.who, pick(f.hurt || ['HEY.', 'Watch it!']), 1.2);
    if (inside(f.to[0], f.to[1], 7) && sp < 6) { M.d.on = false; if (n) { n.rig.root.visible = true; n.x = f.to[0] + 3; n.z = f.to[1] + 3; n.rig.root.position.set(n.x, 0, n.z); } if (M.d.lbl) car.mesh.remove(M.d.lbl); say(f.who, f.thanks, 2.5); addCoins(20); SFX.win(); M.d.i++; clearBeacons(); const nx = fares[M.d.i]; if (!nx) return 'win'; beacon(nx.from[0], nx.from[1], 0x60ffa0, 4); } }
}
const L3 = [
  { id: 'shuttle', title: 'Cross-Town Shuttle', giver: 'zeke', time: 150, reward: 90,
    intro: [['zeke', 'Erin. The gate is open. Everyone wants to see the other side.'], ['zeke', 'I built a shuttle app. It is you. You are the app.'], ['erin', 'Two pickups. Stop gently. Nice and steady.']],
    outro: [['zeke', 'Five stars on the app.'], ['vern', 'Two.'], ['zeke', 'He always says two.']],
    obj: M => (M.d.on ? 'Drop off ' : 'Pick up ') + CAST[M.d.fares[Math.min(M.d.i, 1)].who].name + ' (stop under 6 mph)  ' + (M.d.i + 1) + '/2',
    setup: M => { M.d.i = 0; M.d.on = false; M.d.home = ['vern', 'june'].map(id => [id, NPCS[id].x, NPCS[id].z]);
      M.d.fares = [{ who: 'vern', from: [-103, 8], to: [112, 8], board: 'Night shift. In the daytime. Feels wrong.', barks: ['Pocket Lantern. Huh. Nicer porches.', 'I am reviewing this ride as we go.', 'Is that a giant turtle?'], thanks: 'Two stars. For the road.' },
        { who: 'june', from: [-186, 8], to: [90, -8], board: 'I want to see the sprouts before they see me.', barks: ['Is it true they eat socks?', 'Slow down near the nursery. Please.', 'Mistake Bay has better soup. Write that down.'], thanks: 'They are SO small. I am moving here. For an hour.' }];
      beacon(-103, 8, 0x60ffa0, 4); ensureInCar(); },
    update: M => taxiFare(M, M.d.fares),
    cleanup: M => { if (M.d.lbl) car.mesh.remove(M.d.lbl); (M.d.home || []).forEach(([id, x, z]) => { const n = NPCS[id]; n.x = x; n.z = z; n.rig.root.position.set(x, 0, z); n.rig.root.visible = true; }); } },
  { id: 'live', title: 'Live on Location', giver: 'glenn', time: 0, reward: 100,
    intro: [['glenn', 'Channel Six is doing a live piece on the gate. Both sides.'], ['glenn', 'Escort their van to the pier. Keep it in sight. Make sure I am in the shot.'], ['erin', 'You are not in the van, Glenn.'], ['glenn', 'Spiritually.']],
    outro: [['hal', 'We are live at the pier. That went smoothly.'], ['nigel', 'There was a car behind us the whole time.'], ['hal', 'That was our escort, Nigel.'], ['nigel', 'Oh. Hello, escort.']],
    obj: M => M.d.go ? 'Stay close to the Channel Six van! ' + (M.d.far > 0 ? 'LOSING THEM ' + Math.ceil(7 - M.d.far) + 's' : '') : 'Pull up next to the Channel Six van',
    setup: M => { ensureInCar(); const c = makeCar('van', -95, -4, Math.PI / 2, 0x2a5aa0); c.path = [[-60, 0], [5, 0], [70, 0], [70, 110], [170, 110], [170, 0], [270, 0], [270, -110], [170, -110], [170, -160]]; c.pi = 0; c.lane = 2; M.d.t = c; M.d.go = false; M.d.far = 0;
      const lb = labelSprite('CHANNEL SIX', '#ffd040', 5); lb.position.y = 5; c.mesh.add(lb); },
    update: (M, dt) => { const c = M.d.t, d = Math.hypot(c.x - car.x, c.z - car.z); M.target = [c.x, c.z];
      if (!M.d.go) { aiDrive(c, c.x, c.z, 0, dt); if (d < 25 && !P.onFoot) { M.d.go = true; say('hal', 'Rolling. Live in five.', 2); } return; }
      const done = followPath(c, dt, 15, false); carCarCollide(car, c);
      if (car.lastImp > 3 && d < 8) say('nigel', pick(['We felt that live.', 'Hal, the car hit us.', 'That will be in the shot.']), 1.4);
      M.d.far = d > 45 ? M.d.far + dt : Math.max(0, M.d.far - dt * 2); meter(100 - M.d.far / 7 * 100, d > 45 ? 'TOO FAR!' : 'IN THE SHOT');
      if (M.d.far > 7) return 'You lost the van. Channel Six ran a rerun of a pothole.'; if (done) return 'win'; },
    cleanup: M => { if (M.d.t) world.remove(M.d.t.mesh); } },
  { id: 'teambuild', title: 'Team Building Exercise', giver: 'marcus', time: 70, reward: 110, noHR: true,
    intro: [['marcus', 'Team building, bro. Corporate said "bonding."'], ['marcus', 'Bump five different cars. Gently. It is bonding.'], ['erin', 'That is not what bonding means.'], ['marcus', 'It is today.']],
    outro: [['marcus', 'Look at us. Bonded.'], ['derek', 'My van has a dent.'], ['marcus', 'That is a trust fall, Derek.']],
    obj: M => 'Bump 5 different cars (gently!): ' + M.d.hit.size + ' / 5',
    setup: M => { M.d.hit = new Set(); ensureInCar(); },
    update: M => { let b = null, bd = 1e9; for (const c of TRAFFIC) { if (M.d.hit.has(c)) continue; const d = Math.hypot(c.x - car.x, c.z - car.z); if (d < car.r + c.r + 0.6 && Math.abs(carSpeed(car)) > 3) { M.d.hit.add(c); SFX.bonk(); toast('BONDED ' + M.d.hit.size + '/5', 0.9); say({ name: 'DRIVER', col: '#ddd' }, pick(['Is this a team thing?', 'I did NOT consent to bonding.', 'Oh! Hi! Both sides!', 'I will be telling HR.']), 1.6); } if (d < bd) { bd = d; b = c; } } if (b) M.target = [b.x, b.z]; if (M.d.hit.size >= 5) return 'win'; } },
  { id: 'cans', title: "Diane's Cans", giver: 'mort', time: 140, reward: 100,
    intro: [['mort', 'Diane left soup cans on both sides of the gate. With notes.'], ['mort', 'Six of them. I would get them myself but it is my minute.'], ['erin', 'Is Diane here?'], ['mort', 'Diane is never here. Diane is everywhere.']],
    outro: [['mort', 'All six. She will know. She always knows.'], ['erin', 'I respect her a lot, actually.']],
    obj: M => "Collect Diane's soup cans: " + M.d.got + ' / 6',
    setup: M => { M.d.got = 0; M.d.items = CAN_SPOTS.map(([x, z], i) => { const g = new THREE.Group(); cyl(0.6, 1.2, 0xd03030, 0, 1.2, 0, g); cyl(0.62, 0.5, 0xf0f0f0, 0, 1.2, 0, g); g.position.set(x, 0, z); world.add(g); M.beacons.push(g); beacon(x, z, 0xff6060, 2.5); return { x, z, g, i, got: false }; }); },
    update: (M, dt) => { let b = null, bd = 1e9; for (const h of M.d.items) { if (h.got) continue; h.g.rotation.y += dt * 2; if (inside(h.x, h.z, 4.5)) { h.got = true; h.g.visible = false; M.d.got++; SFX.coin(); addCoins(5); say({ name: "DIANE'S NOTE", col: '#ffb0c0' }, DIANE_CANS[M.d.got - 1], 3); } const d = dist2(h.x, h.z, car.x, car.z); if (d < bd) { bd = d; b = h; } } if (b) M.target = [b.x, b.z]; if (M.d.got >= 6) return 'win'; } },
  { id: 'feedvan', title: 'The Feed Is Live', giver: 'bottie', time: 90, reward: 120,
    intro: [['bottie', 'HELLO. SOMETHING CRAWLED OUT OF THE SEEP AND STOLE A VAN.'], ['bottie', 'IT IS BROADCASTING THE FEED ON BOTH SIDES. NOBODY CAN STOP WATCHING.'], ['erin', 'I will handle it. HR is mostly stopping people from watching things.']],
    outro: [['bottie', 'BROADCAST TERMINATED. PLEASE RATE THIS RESPONSE.'], [{ name: 'THE FEED', col: '#ff2aa8' }, '...We will be back after these messages.']],
    obj: () => 'Wreck The Feed van before everyone gets hooked!',
    setup: M => { wreckSetup(M, 'van', [[170, 0], [70, 0], [5, 0], [-60, 0], [-60, -90], [-160, -90], [-160, 0], [70, 0], [70, 110], [170, 110], [170, 0]], 21, true); M.d.t.mesh.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === VEH.van.col) { o.material = o.material.clone(); o.material.color.setHex(0xff2aa8); } }); ensureInCar(); },
    update: (M, dt) => wreckUpdate(M, dt) },
  { id: 'park', title: 'Park It In One Try', giver: 'derek', time: 90, reward: 110,
    intro: [['derek', 'Parked it in one try.'], ['erin', 'You did not park anything yet, Derek.'], ['derek', 'Prove it. Three spots. Stop dead inside the box.']],
    outro: [['derek', '...Huh.'], ['derek', 'One try. Each.'], ['marcus', 'He is crying a little, bro.']],
    obj: M => 'Park in the box: STOP inside it (spot ' + (M.d.i + 1) + '/3)',
    setup: M => { M.d.i = 0; M.d.spots = [[150, 4], [70, -60], [200, 112]]; M.d.mk = M.d.spots.map(([x, z]) => { const g = new THREE.Group(); box(5, 0.08, 7, 0xffffff, 0, 0.05, 0, g, { emissive: 0xffffff, emissiveIntensity: 0.3 }); box(4.2, 0.1, 6.2, 0x2a2a30, 0, 0.07, 0, g); g.position.set(x, 0, z); world.add(g); M.beacons.push(g); return g; }); ensureInCar(); },
    update: M => { const [x, z] = M.d.spots[M.d.i]; M.target = [x, z]; const sp = Math.abs(carSpeed(car)) * 2.237; if (inside(x, z, 3.2)) { meter(100 - sp * 10, sp < 2 ? 'PARKED!' : 'SLOW... STOP...'); if (sp < 1.5) { M.d.i++; SFX.win(); toast('PARKED IN ONE TRY', 1.2); M.d.mk[M.d.i - 1].visible = false; if (M.d.i >= 3) return 'win'; } } } },
  { id: 'cooler', title: "Gary's Cooler", giver: 'brick', time: 110, reward: 130, fragile: true, unlock: 'cruiser',
    intro: [['brick', 'Brick\'s Lines: GARY\'S COOLER. Pappy wants it for the block party.'], ['radio', '(Gary hands over the cooler. Gary does not let go. Gary lets go.)'], ['brick', 'Do not shake it. Ice is money. Half up front.']],
    outro: [['pappy', 'In my day a cooler was a hole in the ground. This is better.'], ['todd', 'I am confiscating this cruiser. Into your custody. I do not want it. It judges me.']],
    obj: M => "Get Gary's cooler to Pappy's porch. Don't rattle the ice!",
    setup: M => { M.d.ice = 100; ensureInCar(); beacon(122, 132, 0x80d0ff, 4); const g = new THREE.Group(); box(1.6, 1, 1, 0x2060c0, 0, 0, 0, g); box(1.7, 0.2, 1.1, 0xf0f0f0, 0, 0.55, 0, g); g.position.set(0, 2.2, -0.8); car.mesh.add(g); M.d.box = g; },
    update: (M, dt) => { if (car.lastImp > 3) { M.d.ice -= car.lastImp * 2.5; SFX.bonk(); } if (car.air > 0.2) M.d.ice -= dt * 25; M.d.ice -= dt * 0.25; meter(M.d.ice, 'ICE LEFT'); if (M.d.ice <= 0) return 'The ice is gone. Gary stares at you. (That is a stage direction.)'; M.target = [122, 132]; if (inside(122, 132, 7)) return 'win'; },
    cleanup: M => { if (M.d.box) car.mesh.remove(M.d.box); } },
  { id: 'allhands', title: 'FINALE: All Hands', giver: 'will', time: 0, reward: 450, finale: true, night: 21, unlock: 'partybus',
    intro: [['will', 'Erin. Both towns want one block party at the gate. Tonight.'], ['erin', 'An all-hands meeting. I was born for this.'], ['erin', 'Four delegates. Glenn, Brick, Pappy, Marcus. Drive through, they hop on.'], ['todd', 'Unlicensed gathering detected. I think. I am coming. Sorry in advance.']],
    outro: [['erin', 'Okay, everyone. Name, side, one fun fact.'], ['pappy', 'Three tents and a dream.'], ['glenn', 'Vote Glenn.'], ['hal', 'Good evening. At the Dome gate tonight, both sides held a block party.'], ['nigel', 'Did anybody learn anything?'], ['hal', 'Nobody learned anything, Nigel. Mostly.'], ['nigel', 'YES. FOR BOTH SIDES.']],
    obj: M => M.d.n < 4 ? 'Pick up the delegates (drive through): ' + M.d.n + ' / 4' : 'Bring everyone to the block party at the Dome gate!',
    setup: M => { M.d.n = 0; M.d.d = [[-117, -8, 'glenn'], [-104, 96, 'brick'], [120, 128, 'pappy'], [214, 6, 'marcus']].map(([x, z, w]) => ({ x, z, w, got: false })); M.d.d.forEach(o => beacon(o.x, o.z, 0xffd040, 5)); ensureInCar(); },
    update: M => { if (M.d.n < 4) { let b = null, bd = 1e9; for (const o of M.d.d) { if (o.got) continue; if (inside(o.x, o.z, 8)) { o.got = true; M.d.n++; SFX.coin(); say(o.w, pick(['Is this the meeting?', 'Shotgun. Wait. I am in the back.', 'Both sides! Allegedly!']), 1.8); if (M.d.n === 2 && !HR.chase) { HR.v = 100; startChase(); } if (M.d.n >= 4) { clearBeacons(); beacon(30, 0, 0xffd040, 6); } } const d = dist2(o.x, o.z, car.x, car.z); if (d < bd) { bd = d; b = o; } } if (b) M.target = [b.x, b.z]; return; }
      if (!HR.chase) { HR.v = 100; startChase(); } M.target = [30, 0]; if (inside(30, 0, 8)) { partyBell = 5; endChase(false); return 'win'; } },
    cleanup: () => { if (HR.chase) endChase(false); } },
];
Object.assign(NEWS, { shuttle: 'Gate shuttle launches. One rider gave it two stars. The other moved here for an hour.', live: 'Channel Six broadcasts live from the pier. A car was in every shot. Glenn was in none.', teambuild: 'Five drivers report unexpected bonding. Three have filed with HR. HR was the driver.', cans: 'Six soup cans recovered across both sides. Diane has not been seen. Diane has been felt.', feedvan: 'The Feed goes off the air. Ratings for real life up four percent.', park: 'Local van driver Derek witnesses a car parked in one try. He is taking the day off.', cooler: 'Gary\'s cooler arrives on Pappy\'s porch. Ice intact. Gary stared.', allhands: 'Both towns hold one block party at the Dome gate. Nobody learned anything. Mostly.' });
const RACES_L3 = [
  { title: 'Street Race: Gate to Gate', prize: 150, start: [-60, 40], cps: [[-60, -90], [-160, -90], [-160, 0], [70, 0], [70, -110], [170, -110], [170, 0], [30, 0]] },
  { title: 'Street Race: Two Grids', prize: 190, start: [-160, 60], cps: [[-160, 90], [-260, 90], [-260, 0], [70, 0], [70, 110], [270, 110], [270, 0], [100, 0]] },
  { title: 'Street Race: The Long Way Round', prize: 240, unlock: 'feedvan', start: [-30, 0], cps: [[-60, 0], [-60, 90], [-260, 90], [-260, -90], [-60, -90], [-60, 0], [270, 0], [270, 110], [70, 110], [70, 0], [0, 0]] },
];
const BONUS_L3 = { title: 'Bonus: Both Sides Sprint (time trial)', prize: 280, unlock: 'cart', time: 70, start: [-60, 40], cps: RACES_L3[0].cps, solo: true };
LEVELS[3] = { n: 3, name: '"All Hands"', star: 'erin', starName: 'Erin', side: 'Both Sides', home: [28, -14], carSpawn: [36, -5, Math.PI / 2], defCar: 'erinwagon', missions: L3, races: RACES_L3, bonus: BONUS_L3, raceGiver: 'todd', bonusGiver: 'brick', shopGiver: 'june', garage: [22, -16], cards: L3_CARDS, drones: L3_DRONES, gags: L3_GAGS, outfits: OUTFITS_L3, rivals: [['yukon', 28], ['van', 27.5], ['cruiser', 28.5]], cars: ['erinwagon', 'cruiser', 'feedvan', 'partybus', 'cart'] };
function buildCollectibles() {
  [[1, L1_DRONES, L1_CARDS, L1_GAGS], [2, L2_DRONES, L2_CARDS, L2_GAGS], [3, L3_DRONES, L3_CARDS, L3_GAGS]].forEach(([lvl, dr, cd, gg]) => {
    dr.forEach(([x, z], i) => { const m = droneMesh(); m.position.set(x, 2.2, z); world.add(m); addOutlines(m, true); DRONES.push({ lvl, i, x, z, mesh: m, dead: false, vy: 0 }); });
    cd.forEach((c, i) => { const g = new THREE.Group(); const f = signMesh([c.title], 1.4, 2, { bg: '#ffd866', w: 256, h: 360, size: 34 }); g.add(f); g.position.set(c.x, 1.8, c.z); world.add(g); CARDS.push({ lvl, i, ...c, mesh: g }); });
    gg.forEach((g2, i) => { const s = labelSprite('★ GAG', '#ff88cc', 4); s.position.set(g2.x, 4.2, g2.z); world.add(s); GAGS.push({ lvl, i, ...g2, mesh: s }); });
  });
  BOOTH_POS.forEach(([x, z, n]) => { const g = new THREE.Group(); box(1.6, 3, 1.6, 0x3060c0, 0, 1.5, 0, g); box(1.2, 1.6, 0.1, 0x9fd8ff, 0, 1.8, 0.81, g, { emissive: 0x204060, emissiveIntensity: 0.4 }); const s = signMesh(['PHONE'], 1.4, 0.4, { bg: '#3060c0', fg: '#fff', border: false }); s.position.set(0, 3.2, 0.82); g.add(s); g.position.set(x, 0, z); world.add(g); CIRC.push({ x, z, r: 0.9 }); BOOTHS.push({ x, z, name: n }); });
  buildPartyGate();
}
function buildPartyGate() { // block party dressing at the gate (L3 flavor, harmless in other levels)
  const g = new THREE.Group(); g.position.set(40, 0, 18);
  const s = signMesh(['BOTH SIDES BLOCK PARTY', 'BRING A DISH • BRING A REVIEW'], 9, 1.8, { bg: '#ffd040', fg: '#3a2a10' }); s.position.set(0, 4.2, 0); g.add(s);
  cyl(0.15, 4.2, 0x6a4a2a, -4.4, 2.1, 0, g); cyl(0.15, 4.2, 0x6a4a2a, 4.4, 2.1, 0, g);
  for (let i = 0; i < 3; i++) { box(2.4, 0.15, 1.1, [0xe86a5a, 0x7ad850, 0x9070d0][i], -3 + i * 3, 1, 2.5, g); box(0.1, 1, 0.1, 0x444444, -3 + i * 3, 0.5, 2.5, g); }
  for (let i = 0; i < 8; i++) sph(0.25, [0xff4060, 0xffd040, 0x40c0ff, 0x7ad850][i % 4], -4 + i * 1.15, 3.3 - Math.sin(i / 7 * Math.PI) * 0.6, 0, g, { emissive: 0x332200, emissiveIntensity: 0.5 });
  world.add(g); addOutlines(g, true);
}
function startLevelIntro() {
  if (S.level === 2) talk([['hal', 'Welcome back. Tonight we leave the Dome.'], ['nigel', 'Is that allowed?'], ['hal', 'Pocket Lantern, Nigel. Will. Erin. A dog called Louie. A lantern with a crack in it.'], ['erin', 'Will. Walk to the yellow ! Nice and steady.'], ['will', 'Let me just push this first.']]);
  if (S.level === 3) talk([['hal', 'Good evening. Breaking news: the Dome gate is open.'], ['nigel', 'Both sides can see each other, Hal.'], ['hal', 'Mistake Bay. Pocket Lantern. One road. Somebody has to keep it civil.'], ['erin', 'I do HR. I have been training for this my whole life.'], ['erin', 'Okay. Walk to the yellow ! Nice and steady.']]);
}
