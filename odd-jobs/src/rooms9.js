// ===== rooms9.js (pass 9, round 4): four more walk-in rooms, built with the pass 7 room kit =====
// Mort's Cellar (under Mort's Garden), Hank's Road Post, the Pier Shack (King Soggy), Pappy's Parlor.
Object.assign(ROOMS7, {
  mort: { name: "Mort's Cellar", W: 16, D: 12, floor: [0x3a3046, 0x332a40], wall: 0x4a3a62, trim: 0x8a78c0, bg: 0x0a0812, keeper: 'mort',
    amb: ['Hello, meat.', 'Every jar is a minute. Do not pick the minutes.', 'I know how this visit ends. You leave. Through that door.', 'The clock is fast. Or I am slow. One of us is late for something.', 'Sit. Or do not. It ends the same.'] },
  hank: { name: "Hank's Road Post", W: 16, D: 12, floor: [0x8a6a48, 0x7a5c3e], wall: 0x6a4e34, trim: 0xb06038, bg: 0x140e0a, keeper: 'hank',
    amb: ['Evening.', 'Roads are quiet. Too quiet. No. Just quiet.', 'Mind the boulder. That one is Gerald the Fourth.', 'Stay on the dirt.', 'Wrote down a car today. Then another one. Big day.'] },
  pier: { name: 'The Pier Shack', W: 16, D: 12, floor: [0x7a6a52, 0x6e5e48], wall: 0x3a6a70, trim: 0xc84838, bg: 0x08141a, keeper: 'soggy',
    amb: ['I forgot I could stand. Now I stand all day. Selling worms.', 'The lake is wet. I checked. I check every hour.', 'Old Thornback took the warm rock again. Big Merv is sulking.', 'Do not mention the crown. I lost the crown. It is in the lake.', 'Linda says the lake is hers. The fish say nothing.'] },
  pappy: { name: "Pappy's Parlor", W: 16, D: 12, floor: [0x9a6a4a, 0x8a5e40], wall: 0xe8d8b8, trim: 0xa0a0b0, bg: 0x18120c, keeper: 'pappy',
    amb: ['When I was your size this town was three tents and a dream.', 'Bread. Home.', 'That photo? That is the first Dome. It was a tent.', 'In my day the lantern was a candle. In a jar. And we liked it.', 'Sit. Have bread. Then go cause trouble.'] },
});
ROOM7_KEYS.push('mort', 'hank', 'pier', 'pappy');
const R9 = { fishT: 0, breadDay: -1, catches: 0 };
function jar9(g, x, y, z, col) { const j = cyl(0.16, 0.36, 0xdfe8f0, x, y, z, g, { transparent: true, opacity: 0.55 }); cyl(0.17, 0.06, 0x6a4a2a, x, y + 0.2, z, g); sph(0.07, col, x, y - 0.05, z, g, { emissive: col, emissiveIntensity: 0.6 }); return j; }
Object.assign(BUILD7, {
  mort(g, R, K, W, D) {
    // shelves of jarred minutes
    for (let s = 0; s < 2; s++) { const x = -5 + s * 3.4; box(3, 2.6, 0.7, 0x3a2a1a, x, 1.3, -D / 2 + 0.55, g); for (let r = 0; r < 3; r++) { box(3, 0.06, 0.74, 0x2a1a10, x, 0.5 + r * 0.8, -D / 2 + 0.55, g); for (let c = 0; c < 5; c++) jar9(g, x - 1.1 + c * 0.55, 0.72 + r * 0.8, -D / 2 + 0.6, pick([0xb8a8ff, 0xffd866, 0x8affc8])); } K.solid(x, -D / 2 + 0.55, 3, 0.8); }
    K.wallSign(['MINUTES', 'DO NOT PICK'], 3.6, 1.0, -3.3, 3.75, { bg: '#2a2040', fg: '#d8c8ff' });
    // the grandfather clock with a swinging pendulum
    box(1.3, 3.6, 0.8, 0x2a1a10, 5.6, 1.8, -D / 2 + 0.6, g); const face = cyl(0.5, 0.06, 0xf0e8d0, 5.6, 3.0, -D / 2 + 1.02, g); face.rotation.x = Math.PI / 2;
    const hand = new THREE.Group(); hand.position.set(5.6, 3.0, -D / 2 + 1.07); g.add(hand); box(0.05, 0.4, 0.02, 0x1a1a1a, 0, 0.18, 0, hand);
    const pend = new THREE.Group(); pend.position.set(5.6, 2.4, -D / 2 + 1.02); g.add(pend); box(0.04, 1.2, 0.03, 0xc0a040, 0, -0.6, 0, pend); cyl(0.18, 0.05, 0xd0b050, 0, -1.25, 0, pend).rotation.x = Math.PI / 2;
    R.tick.push(() => { pend.rotation.z = Math.sin(T * 2.2) * 0.35; hand.rotation.z = -(S.time / 12) * Math.PI * 2; }); K.solid(5.6, -D / 2 + 0.6, 1.4, 0.9);
    // the big hourglass on a stand, the reading chair, root vegetables
    cyl(0.5, 0.1, 0x2a1a10, -6, 1.0, 1.6, g); cyl(0.5, 0.1, 0x2a1a10, -6, 2.6, 1.6, g); const hg = cone(0.42, 0.7, 0xf0e0b0, -6, 2.15, 1.6, g, { transparent: true, opacity: 0.7 }); hg.rotation.x = Math.PI; cone(0.42, 0.7, 0xe8c060, -6, 1.45, 1.6, g);
    box(0.6, 1.0, 0.6, 0x2a1a10, -6, 0.5, 1.6, g); K.solid(-6, 1.6, 1.0, 1.0);
    box(1.4, 0.5, 1.3, 0x5a3a6a, 2.2, 0.4, 1.2, g); box(1.4, 1.4, 0.3, 0x5a3a6a, 2.2, 1.1, 0.6, g); K.solid(2.2, 1.0, 1.5, 1.5);
    for (let i = 0; i < 7; i++) sph(0.22, pick([0xd86a2a, 0xa83a6a, 0xe8d0a0]), -1.4 + (i % 4) * 0.45, 0.22, 3.6 + (i > 3 ? 0.45 : 0), g);
    frame7(g, ['MORT:', 'STILL ALIVE.', 'HOW TEDIOUS.'], 2.0, 1.2, 0.6, 3.2, -D / 2 + 0.2, '#1a1428', '#d8c8ff');
    K.puppet('mort', 2.2, 1.4, Math.PI); K.pickup('rake', -2.8, 3.8);
    K.spot(2.2, 2.6, 'TALK: MORT', () => talk([['mort', pick(['Hello, meat. Welcome to the cellar. Everyone ends up in a cellar. This one has snacks.', 'You came down the stairs. I knew you would. I know how it ends. You go back up.', 'Root vegetables. They know about endings. They start in the dark too.'])], ['mort', 'Do not pick the minutes.']]));
    K.spot(-3.3, -3.6, 'LOOK: JARS OF MINUTES', () => talk([['you', 'Rows of jars. Each label is a time: "4:12 PM, A TUESDAY." "THE MINUTE BEFORE THE DOME WENT UP." "ZEKE, 0.47, ALMOST."'], ['mort', 'Put that down. That one is Tuesday. Tuesday is fragile.']]));
    K.spot(5.6, -3.4, "WIND MORT'S CLOCK (+3 HOURS)", () => { setClock((S.time + 3) % 24); talk([['you', 'You wind the clock. The pendulum swings harder. Outside, it is suddenly ' + Math.floor(S.time) + " o'clock."], ['mort', 'You moved time. Everyone does eventually. Do not do it again. Do it again.']]); });
    K.spot(-6, 2.8, 'LOOK: THE HOURGLASS', () => talk([['you', 'A huge hourglass. The sand runs up. You watch for a while. It keeps running up.'], ['mort', 'It is a slow day. Even the sand is unsure.']]));
  },
  hank(g, R, K, W, D) {
    // stop sign collection on the back wall
    for (let i = 0; i < 6; i++) { const s = cyl(0.5, 0.05, 0xc02020, -6 + i * 1.3, 3.4 - (i % 2) * 0.6, -D / 2 + 0.25, g, {}); s.rotation.x = Math.PI / 2; }
    K.wallSign(['STAY ON', 'THE DIRT'], 3.0, 1.0, 3.6, 3.8, { bg: '#e8d8a8', fg: '#5a3a20' });
    // the road log desk
    box(3.4, 1.0, 1.3, 0x5a3e28, -3.2, 0.5, -2.6, g); box(3.5, 0.08, 1.4, 0x3a2818, -3.2, 1.04, -2.6, g); K.solid(-3.2, -2.6, 3.5, 1.4);
    const lg = signMesh(['ROAD LOG', 'car. car. boulder.'], 1.2, 0.6, { bg: '#f8f0d8', fg: '#3a2a1a' }); lg.rotation.x = -Math.PI / 2; lg.position.set(-3.6, 1.1, -2.4); g.add(lg);
    box(0.5, 0.2, 0.3, 0x1a1a1a, -2.2, 1.18, -2.6, g);
    // Gerald IV, indoors, with a name tag and a little blanket
    const b = sph(1.1, 0x8a8a84, 3.4, 0.9, -2.2, g); b.scale.set(1.2, 0.85, 1); box(1.6, 0.06, 1.2, 0xc04040, 3.4, 1.72, -2.2, g);
    const nt = signMesh(['GERALD IV'], 1.2, 0.32, { bg: '#fff', fg: '#222' }); nt.position.set(3.4, 1.0, -1.05); g.add(nt); K.solid(3.4, -2.2, 2.6, 2.0);
    // wood stove with a flickering glow, rocking chair, map of the roads
    box(1.2, 1.4, 1.0, 0x2a2a2a, 6.4, 0.7, 1.4, g); cyl(0.15, 2.6, 0x2a2a2a, 6.4, 2.6, 1.4, g); const fire = K.glow(0.6, 0.4, 0.05, 0xff7a20, 6.4, 0.6, 0.88, 1.2); R.tick.push(() => { fire.material.emissiveIntensity = 0.8 + Math.sin(T * 11) * 0.3 + Math.sin(T * 17) * 0.2; }); K.solid(6.4, 1.4, 1.3, 1.1);
    const rk = new THREE.Group(); rk.position.set(-5.6, 0, 2.2); g.add(rk); box(1.2, 0.12, 1.1, 0x6a4a2a, 0, 0.6, 0, rk); box(1.2, 1.2, 0.1, 0x6a4a2a, 0, 1.2, -0.5, rk); const rc = box(0.1, 0.1, 1.4, 0x5a3a20, -0.55, 0.05, 0, rk); box(0.1, 0.1, 1.4, 0x5a3a20, 0.55, 0.05, 0, rk); R.tick.push(() => { rk.rotation.x = Math.sin(T * 1.4) * 0.08; }); K.solid(-5.6, 2.2, 1.3, 1.3);
    K.sideSign(['ROADS OF POCKET LANTERN', '(MOSTLY DIRT)'], 3.4, 1.6, 1, -1.0, 2.6, { bg: '#e8d8a8', fg: '#5a3a20' });
    K.puppet('hank', -3.2, -4.0, 0); K.pickup('wrench', 0.4, 3.6);
    K.spot(-3.2, -1.2, 'TALK: HANK', () => talk([['hank', pick(['Evening. Come in. Wipe your boots. That is dirt from the road. It belongs on the road.', 'I keep the post. The post keeps the road. The road keeps going. Somebody has to watch it.', 'You drove past at a hundred. I wrote it down. I wrote "fast."'])], ['hank', 'Mind the boulder.']]));
    K.spot(-3.6, -1.4, 'READ: THE ROAD LOG', () => talk([['you', 'Pages of careful handwriting. "Car." "Car." "Boulder (Gerald)." "Flow Pros van, parked in one try (Derek says)." "Hatchback, too fast, smelled like Zeke." "Goose."'], ['hank', 'The goose was going the speed limit. Credit where it is due.']]), 1.4);
    K.spot(3.4, -0.4, 'LOOK: GERALD IV', () => talk([['you', 'A boulder in a blanket, with a name tag. It is the warmest-looking rock you have ever seen.'], ['hank', 'Gerald the Fourth. He was here first. So was Gerald the First. They argue about it.']]));
    K.spot(-5.6, 3.6, 'SIT: ROCKING CHAIR', () => { talk([['you', 'You sit. The chair rocks. The stove crackles. For a moment there is no job, no Todd, no Dome. Just the road.'], ['hank', 'That is the job. Sitting. Watching. Evening.']]); addCoins(1); });
  },
  pier(g, R, K, W, D) {
    // wet boards, nets, rods, the worm fridge
    for (let i = 0; i < 6; i++) box(W - 0.6, 0.02, 0.06, 0x4a3a28, 0, 0.03, -D / 2 + 1 + i * 1.9, g);
    box(W - 1, 0.06, 0.06, 0x3a3a3a, 0, 3.6, -D / 2 + 0.3, g); for (let i = 0; i < 12; i++) box(0.04, 1.4, 0.04, 0x6a8a7a, -7 + i * 1.25, 2.9, -D / 2 + 0.3, g);
    for (let i = 0; i < 5; i++) { const rd = cyl(0.04, 3, 0x7a5a3a, -6.6 + i * 0.4, 1.5, -D / 2 + 0.5, g); rd.rotation.z = 0.12; }
    box(1.4, 2.0, 1.0, 0xe0e8e8, 6.2, 1.0, -D / 2 + 0.7, g); const wf = signMesh(['WORMS', 'ALIVE-ISH'], 1.2, 0.6, { bg: '#c84838', fg: '#fff' }); wf.position.set(6.2, 1.5, -D / 2 + 1.22); g.add(wf); K.solid(6.2, -D / 2 + 0.7, 1.5, 1.1);
    // counter + King Soggy, the lost crown display
    box(4.4, 1.0, 1.2, 0x5a4a38, 0, 0.5, -2.4, g); box(4.5, 0.08, 1.3, 0x3a6a70, 0, 1.04, -2.4, g); K.solid(0, -2.4, 4.5, 1.3);
    K.puppet('soggy', 0, -4.0, 0);
    box(0.9, 0.9, 0.9, 0x88c8d8, -1.6, 1.5, -2.4, g, { transparent: true, opacity: 0.4 }); const ct = signMesh(['LOST: CROWN', '(IN LAKE)'], 0.9, 0.36, { bg: '#fff', fg: '#3a6a70' }); ct.position.set(-1.6, 2.15, -1.94); g.add(ct);
    // the wanted poster, the lake deed, the Bessie log
    frame7(g, ['WANTED', 'OLD THORNBACK', 'FOR ROCK THEFT'], 2.0, 1.5, -4.6, 2.4, -D / 2 + 0.2, '#f0e0b0', '#5a1a10');
    K.sideSign(['DEED: WENDING LAKE', "LINDA'S. PER THE DIVORCE."], 3.0, 1.0, -1, 0.8, 2.4, { bg: '#e8f8ff', fg: '#1a4a5a' });
    box(1.0, 0.8, 0.8, 0x4a6a3a, 5.6, 0.4, 2.6, g); const bl = signMesh(['BESSIE LOG', 'SIGHTINGS: 0'], 0.9, 0.5, { bg: '#e8f0d8', fg: '#2a4a1a' }); bl.rotation.x = -Math.PI / 2; bl.position.set(5.6, 0.82, 2.6); g.add(bl); K.solid(5.6, 2.6, 1.1, 0.9);
    // the heat lamp (Big Merv's wish list) and a window onto the lake
    cyl(0.06, 2.6, 0x3a3a3a, -6.4, 1.3, 2.4, g); const lamp = K.glow(0.5, 0.3, 0.5, 0xff6a2a, -6.4, 2.65, 2.4, 1.0); R.tick.push(() => lamp.material.emissiveIntensity = 0.8 + Math.sin(T * 3) * 0.2);
    const sg = signMesh(['HEAT LAMP', 'RESERVED: BIG MERV'], 1.6, 0.5, { bg: '#ff6a2a', fg: '#fff' }); sg.position.set(-6.4, 3.2, 2.4); g.add(sg); K.solid(-6.4, 2.4, 0.8, 0.8);
    K.glow(4.0, 1.6, 0.05, 0x3a8ab0, 3.6, 2.6, -D / 2 + 0.18, 0.5); K.pickup('jet', 2.6, 3.8);
    K.spot(0, -1.0, 'TALK: KING SOGGY', () => talk([['soggy', pick(['Welcome to the Pier Shack. I am King Soggy. I forgot I could stand. Then I opened a shack. Standing is mandatory in a shack.', 'Worms. Rods. Advice. The advice is free. The advice is: the lake is wet.', 'Big Merv wants a warm thing. Old Thornback has the warm rock. I am staying out of it. I am a king, not a judge.'])]]));
    K.spot(-4.6, -3.6, 'READ: WANTED POSTER', () => talk([['you', 'WANTED: OLD THORNBACK. For rock theft (the warm rock). Repeat offender. Last seen: on the warm rock. Reward: a warm thing.'], ['soggy', 'He is right there. On the rock. Everyone knows. Nobody can move him.']]));
    K.spot(-6.6, 0.8, "READ: LINDA'S LAKE DEED", () => talk([['you', 'A framed deed. WENDING LAKE: LINDA\'S. PER THE DIVORCE. Under it, in pen: "Divorced. Thriving. Hydrated."'], ['soggy', 'I rent my wet from Linda. She is a fair landlord. She is a very tan landlord.']]));
    K.spot(5.6, 1.4, 'READ: BESSIE LOG', () => talk([['you', 'A logbook. SIGHTINGS: 0. Every page is a date and the word "almost." The last page says "NOBODY ELSE NAME HER."'], ['soggy', 'The Bessie Watchers come in every morning. They buy no worms. They stare at the lake. I respect it.']]));
    K.spot(3.6, -3.8, 'FISH OUT THE WINDOW', () => fish9());
  },
  pappy(g, R, K, W, D) {
    // rug, rocking chair, the bread box, the radio
    box(7, 0.03, 4.6, 0x8a3a3a, 0, 0.03, 0.4, g); box(6.4, 0.04, 4.0, 0xc87a4a, 0, 0.04, 0.4, g);
    const rk = new THREE.Group(); rk.position.set(-2.4, 0, -0.6); g.add(rk); box(1.3, 0.12, 1.2, 0x6a4a2a, 0, 0.6, 0, rk); box(1.3, 1.4, 0.1, 0x6a4a2a, 0, 1.3, -0.55, rk); box(0.1, 0.1, 1.5, 0x5a3a20, -0.6, 0.05, 0, rk); box(0.1, 0.1, 1.5, 0x5a3a20, 0.6, 0.05, 0, rk);
    R.tick.push(() => { rk.rotation.x = Math.sin(T * 1.1) * 0.07; }); K.solid(-2.4, -0.6, 1.4, 1.5);
    box(1.6, 0.9, 0.9, 0xb07840, 4.6, 0.95, -D / 2 + 0.6, g); box(1.8, 0.9, 1.0, 0x6a4a2a, 4.6, 0.45, -D / 2 + 0.6, g); const bs = signMesh(['BREAD'], 1.0, 0.3, { bg: '#f0d8a0', fg: '#5a3a20' }); bs.position.set(4.6, 1.15, -D / 2 + 1.07); g.add(bs); K.solid(4.6, -D / 2 + 0.6, 1.9, 1.1);
    box(1.0, 0.7, 0.5, 0x5a3a20, 1.8, 1.25, -D / 2 + 0.5, g); K.glow(0.4, 0.3, 0.05, 0xffb040, 1.8, 1.3, -D / 2 + 0.76, 0.6); box(1.6, 0.9, 0.7, 0x4a3020, 1.8, 0.45, -D / 2 + 0.5, g); K.solid(1.8, -D / 2 + 0.5, 1.7, 0.8);
    // the photo wall: the town as three tents and a dream
    frame7(g, ['MISTAKE BAY', 'YEAR ONE', '⛺ ⛺ ⛺ + A DREAM'], 2.6, 1.4, -4.6, 3.0, -D / 2 + 0.2, '#e8dcc0', '#4a3a2a');
    frame7(g, ['THE FIRST DOME', '(A TENT)'], 1.8, 1.0, -1.6, 3.4, -D / 2 + 0.2, '#e8dcc0', '#4a3a2a');
    frame7(g, ['THE LANTERN', 'WAS A CANDLE', 'IN A JAR'], 1.6, 1.1, -1.6, 2.1, -D / 2 + 0.2, '#e8dcc0', '#4a3a2a');
    K.sideSign(['BREAD.', 'HOME.'], 2.2, 1.2, 1, 0.6, 2.6, { bg: '#f0e0c0', fg: '#5a3a20' });
    plant7(g, 6.4, 3.6); plant7(g, -6.4, 3.6, 0.8);
    K.puppet('pappy', -2.4, -0.4, Math.PI * 0.1); K.pickup('skillet', 2.8, 3.6);
    K.spot(-2.4, 1.0, 'TALK: PAPPY', () => talk([['pappy', pick(['Sit, sit. When I was your size this town was three tents and a dream. Now it is a Dome and a goose problem. Progress.', 'You have been driving around too fast. I can tell. You have the look. Have bread.', 'In my day we did odd jobs too. The odd job was building the town.'])], ['pappy', 'Bread. Home.']]));
    K.spot(-3.2, -3.8, 'LOOK: THE PHOTOS', () => talk([['you', 'Old photos: three tents in a field, a man waving (young Pappy?), a tent with a sign that says DOME. A candle in a jar labeled LANTERN.'], ['pappy', 'That tent was temporary too. We lived in it eleven years.']]));
    K.spot(4.6, -3.6, 'TAKE BREAD (ONCE A DAY)', () => { const d = Math.floor(Date.now() / 86400000); if (R9.breadDay === d) { talk([['pappy', 'You had your bread. Bread is once a day. That is how bread works.']]); return; } R9.breadDay = d; addCoins(5); SFX.coin(); talk([['you', 'A warm loaf. Somehow it is always warm. +$5 of morale.'], ['pappy', 'Bread. Home. Now go.']]); });
    K.spot(1.8, -3.6, "LISTEN: PAPPY'S RADIO", () => talk([['radio', pick(['...and that was the weather. It is a Dome. Inside it is fine. Outside, also fine, says Glenn.', '...Channel Six radio, Hal here, Nigel also here. We are both here. That is the news.', "...this hour's song is 'Clankin' in the Cloud' by Lil Bottie. Pappy, turn it down. Pappy has turned it up."])], ['pappy', 'I like the robot. He has rhythm.']]));
  },
});
const FISH9 = [['a boot', 0], ['a sock (the sprouts were here)', 1], ['a fish that gives you two stars', 3], ['a printed copy of Patch 0.47', 2], ["one of Linda's divorce papers", 1], ['a tiny crown (not the crown)', 4], ['a very confused goose', 0], ['a fish', 5], ['nothing. The lake keeps it.', 0], ["a Flow Pros fridge magnet ('WE GO DEEP')", 2]];
function fish9() {
  if (T < R9.fishT) { talk([['soggy', 'The fish need a minute. Even fish have breaks.']]); return; }
  R9.fishT = T + 20; R9.catches++; const [what, amt] = pick(FISH9);
  if (amt) { addCoins(amt); SFX.coin(); }
  talk([['you', 'You cast out the window into Wending Lake. You wait. You reel in... ' + what + '.' + (amt ? ' +$' + amt : '')], ['soggy', pick(['A fine catch. For a Tuesday.', 'The lake gives. The lake takes. Mostly the lake takes.', 'Put it back. Or sell it to Brick. Half up front.', 'Bessie did not take the bait. Bessie never takes the bait.'])]]);
}
window.__oj9r = { R9, fish9 };
