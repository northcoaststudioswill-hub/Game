// OOPS IN ADVANCE: the first act of each of Season 1's seven episodes, built from calls so they can be read and changed. The other acts are in acts.js and run.js.
// Tiles: '#' ground, 'H' crate (hay / tires / Drain Daddies crate / ballot box), '=' plank (stand on top only),
// 'C' the episode's deadly stuff, 'F' a fake wall, 'O' oil (slippery), 'S' a spring, 'W' water (swim),
// 'G' and 'g' glitch blocks (solid in turns), 'T' TEMPORARY planks (drop half a second after you land, come back later).
// Things: 'fan' (an updraft h tiles tall), 'steam' (a vent on a timer; group g), 'valve' (shuts every vent in its group g).
// Reach: Zeke jumps 3 tiles up and about 4 across. Springs throw him about 7 up. Beef floats about 12 across.
'use strict';
// Maps can be taller than the screen: oy extra rows above street level. Every helper takes "logical" rows:
// the street is row 13 (you stand on row 12), the bottom is row 16, and the sky goes up to row -oy.
function mapMaker(W, oy = 0) {
  const Hh = 17 + oy, g = []; for (let y = 0; y < Hh; y++) g.push(new Array(W).fill(' '));
  const L = { w: W, h: Hh, oy, g, ents: [], start: { x: 3, y: 12 + oy }, arena: { x0: W - 30, x1: W, trigger: W - 27 } };
  let id = 0;
  const R = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < Hh) g[y][x] = c; }; // raw rows
  const set = (x, y, c) => R(x, y + oy, c);
  const m = {
    L, set,
    ground: (a, b, top = 13) => { for (let x = a; x <= b; x++) for (let y = top; y <= 16; y++) set(x, y, '#'); },
    ceil: (a, b, rows = 2) => { for (let x = a; x <= b; x++) for (let y = 0; y < rows; y++) R(x, y, '#'); },
    pit: (a, b) => { for (let x = a; x <= b; x++) { for (let y = 2; y < Hh; y++) R(x, y, ' '); for (let y = 14; y <= 16; y++) set(x, y, 'C'); } },
    water: (a, b, top = 13) => { for (let x = a; x <= b; x++) { for (let y = top; y < 16; y++) set(x, y, 'W'); set(x, 16, '#'); } },
    plat: (x, y, w) => { for (let i = 0; i < w; i++) set(x + i, y, '='); },
    hay: (x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'H'); },
    fake: (x, y, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'F'); },
    oil: (a, b) => { for (let x = a; x <= b; x++) set(x, 13, 'O'); },
    spring: x => set(x, 13, 'S'),
    glitch: (x, y, w, c = 'G') => { for (let i = 0; i < w; i++) set(x + i, y, c); },
    temp: (x, y, w = 2) => { for (let i = 0; i < w; i++) set(x + i, y, 'T'); },
    e: (t, x, y, o = {}) => L.ents.push(Object.assign({ t, x, y: y + oy, id: id++ }, o)),
  };
  m.pates = (x0, x1, y) => { for (let x = x0; x <= x1; x++) m.e('pate', x, y); };
  m.arc = (x0, x1, y) => { for (let x = x0; x <= x1; x++) m.e('pate', x, y - Math.round(Math.sin((x - x0) / Math.max(1, x1 - x0) * Math.PI) * 2)); };
  m.booth = (x, lines) => L.ents.push({ t: 'booth', x, y: 0, id: id++, lines });
  // Diane's stash: a room behind a fake wall, with a roof so it reads as a room
  m.sav = x => { m.fake(x, 9, 3, 4); for (let i = -1; i <= 3; i++) set(x + i, 8, '#'); m.e('sav', x + 1, 12); };
  return m;
}

// ---------- Episode 1: June's Farm Stand ----------
function buildLevel1() {
  const m = mapMaker(236), { e, ground, pit, plat, hay, fake, pates, arc, booth } = m;
  // A: the stand's front yard. Learn to stomp.
  ground(0, 38);
  e('sign', 5, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Jump on them. They're mostly hat.')" });
  pates(7, 11, 12);
  booth(12, [['hal', "And we're live from June's farm stand."], ['nigel', 'Lovely morning for it. Spawns everywhere.']]);
  e('walker', 15, 12);
  hay(18, 12); hay(19, 11, 1, 2); e('pate', 19, 10); e('pate', 18, 11);
  pit(22, 24); arc(21, 25, 10);
  e('zuc', 28, 12);
  e('walker', 31, 12); e('walker', 36, 12);
  pates(32, 34, 9);
  // B: stepping planks over the compost, a hopper, the first J, a fake pillar.
  ground(39, 46);
  e('sign', 42, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Hold jump to go higher. Even you can do that.')" });
  pit(47, 52); plat(48, 11, 2); plat(51, 10, 2); e('pate', 48, 10); e('pate', 49, 10); e('pate', 51, 9); e('pate', 52, 9);
  ground(53, 88);
  e('hopper', 57, 12);
  plat(56, 10, 4); e('J', 58, 8); pates(56, 59, 9);
  e('check', 62, 12);
  e('walker', 66, 12); e('hopper', 70, 12);
  e('sign', 74, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'That pillar is fake. You've walked past it four times.')" });
  fake(78, 8, 2, 5); e('note', 78, 12, { text: '0.47: Fixed the Dome. Broke the lake.' });
  hay(81, 12, 2); hay(82, 11);
  e('cool', 85, 12);
  // C: hay wagons across the long compost. Spawns that go bzzt.
  booth(87, [['hal', 'Hay wagons over the compost.'], ['nigel', 'Bold design. Very June.']]);
  pit(89, 104);
  e('wagon', 89, 11, { to: 95 }); e('wagon', 98, 10, { to: 102, ph: 1.5 });
  arc(90, 96, 8); arc(98, 103, 7);
  ground(105, 125);
  e('bzzt', 109, 12); e('walker', 113, 12); e('hopper', 117, 12); e('bzzt', 121, 12);
  hay(110, 11, 1, 2); plat(112, 9, 3); e('note', 113, 8, { text: '0.47: Spawns now multiply. (Known issue.)' });
  pates(106, 108, 12);
  e('check', 123, 12);
  // D: the sock. Beef takes over and floats the big gap.
  ground(126, 131);
  e('sign', 126, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Grab the sock. I'll handle the next part. Hold jump to float.')" });
  e('sock', 129, 12);
  pit(132, 141); e('J', 137, 10); arc(133, 140, 12);
  ground(142, 165);
  e('walker', 145, 12); e('walker', 148, 12); e('hopper', 151, 12); e('walker', 154, 12); e('bzzt', 158, 12);
  pates(152, 157, 12);
  m.sav(161);
  // E: the stand itself, swarming. The big red button. The third J up top.
  booth(166, [['hal', 'Here we are. The farm stand itself.'], ['nigel', 'Swarming, Hal. Absolutely swarming.']]);
  ground(166, 205);
  hay(168, 11, 2, 2); plat(172, 9, 3); plat(177, 7, 3); plat(182, 9, 3);
  e('btn', 178, 6); e('J', 180, 4); pates(172, 174, 8); pates(182, 184, 8);
  e('walker', 170, 12); e('walker', 174, 12); e('hopper', 176, 12); e('walker', 179, 12); e('hopper', 184, 12); e('walker', 187, 12); e('bzzt', 190, 12);
  e('sign', 192, 12, { who: 'brick', text: "Bro. Barn's next. Then the back forty. I'd bet against you." });
  hay(196, 11, 1, 2); hay(198, 9, 1, 4); e('note', 198, 8, { text: '0.47: Removed bugs. Added different bugs.' });
  e('min', 194, 12);
  e('check', 202, 12);
  ground(206, 235);
  return m.L;
}

// ---------- Episode 2: The Gas-N-Go ----------
function buildLevel2() {
  const m = mapMaker(236), { e, ground, pit, plat, hay, pates, arc, booth, oil, spring } = m;
  // A: the forecourt. Oil, an air pump, the first J.
  ground(0, 37);
  e('sign', 4, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Oil is slippery. Like Zeke's promises.')" });
  oil(8, 13); pates(7, 12, 12);
  booth(10, [['hal', 'Live from the Gas-N-Go, where it is always three A.M.'], ['nigel', 'Vern is on. Vern is always on.']]);
  e('walker', 16, 12); e('roll', 21, 12);
  spring(26); plat(23, 7, 5); e('J', 25, 5); arc(24, 28, 10);
  e('sign', 29, 12, { who: 'vern', text: 'Air is free. Everything else is four forty-seven.' });
  e('walker', 32, 12); e('roll', 36, 12);
  pit(38, 40); arc(37, 41, 10);
  // B: car roofs over the spilled premium.
  ground(41, 50);
  e('zuc', 44, 12); e('hopper', 48, 12);
  pit(51, 66);
  e('wagon', 51, 11, { to: 57, k: 'car' }); e('wagon', 59, 10, { to: 64, k: 'car', ph: 1.5 });
  arc(52, 58, 8); arc(60, 65, 7);
  ground(67, 90);
  e('check', 70, 12);
  e('bzzt', 74, 12); e('roll', 78, 12);
  hay(80, 12); hay(81, 11, 1, 2);
  m.sav(84);
  e('cool', 89, 12);
  // C: the Yukon. Trish does not use the drive-thru.
  booth(91, [['hal', 'The Yukon is in the building.'], ['nigel', 'Trish does not use the drive-thru. Trish IS the drive-thru.']]);
  pit(92, 108);
  e('wagon', 92, 11, { to: 104, k: 'yukon' });
  arc(93, 107, 8);
  ground(109, 130);
  e('sign', 110, 12, { who: 'trish', text: "Up since four. If you were on my roof, you're paying for the roof." });
  pates(111, 113, 12);
  plat(113, 10, 3); plat(117, 8, 3); e('note', 118, 7, { text: '0.47.1: Pumps now accept exposure as payment.' });
  e('walker', 114, 12); e('bzzt', 120, 12); e('hopper', 124, 12);
  e('check', 127, 12);
  // D: the sock. Beef floats the long puddle.
  ground(131, 138); oil(133, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. I'll float it. Air is free and so am I.')" });
  e('sock', 135, 12);
  pit(139, 148); e('J', 144, 10); arc(140, 147, 12);
  ground(149, 170);
  e('walker', 154, 12); e('walker', 157, 12); e('roll', 160, 12); e('bzzt', 165, 12);
  pates(155, 160, 12);
  e('note', 168, 12, { text: '0.47.1: Fixed pump four. (Did not fix pump four.)' });
  // E: pumps one through three. Air pumps up to the button and the last J.
  booth(171, [['hal', 'Pumps one through three.'], ['nigel', 'Pump four is around the back. Doing a thing.']]);
  ground(171, 205);
  spring(175); plat(173, 7, 5); plat(179, 5, 3); e('btn', 180, 4); pates(173, 177, 6);
  spring(186); plat(184, 7, 4); plat(189, 5, 3); e('J', 190, 3); pates(184, 187, 6);
  e('walker', 177, 12); e('roll', 182, 12); e('hopper', 192, 12); e('bzzt', 200, 12);
  hay(195, 11, 1, 2); hay(197, 11, 1, 2); e('note', 196, 12, { text: '0.47.1: Air is now free. (Air was already free.)' });
  e('min', 199, 12);
  e('check', 203, 12);
  ground(206, 235);
  return m.L;
}

// ---------- Episode 3: Drain Daddies ----------
function buildLevel3() {
  const m = mapMaker(236), { e, ground, ceil, pit, plat, hay, pates, arc, booth, water } = m;
  ceil(0, 235);
  // A: down the manhole. The first Reedkin. The tuning fork.
  ground(0, 40);
  e('sign', 3, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Stomp the pink pipe-mouths on top. Not the brown water. Never the brown water.')" });
  booth(8, [['hal', "We're under the town."], ['nigel', 'Drain Daddies on the job. Brick is in the van. Supervising.']]);
  pates(5, 9, 12);
  e('walker', 12, 12); e('drip', 15, 2); e('picc', 19, 12);
  water(22, 28); pates(23, 27, 14);
  e('fork', 30, 12);
  e('sign', 31, 12, { who: 'brick', text: 'Bro. Tuning fork. Hit THROW. The pipes hate it. Gary found it in a drain.' });
  e('picc', 33, 12); e('strider', 37, 12);
  // B: grates over the sludge, a pool with a J at the bottom.
  pit(41, 46); plat(42, 11, 2); plat(45, 10, 2); e('pate', 42, 10); e('pate', 45, 9);
  ground(47, 62);
  e('drip', 50, 2); e('drip', 54, 2); e('spring', 58, 12); pates(48, 52, 12);
  e('check', 60, 12);
  water(63, 74); e('J', 68, 15); pates(64, 67, 14); pates(70, 73, 14);
  ground(75, 90);
  e('picc', 77, 12);
  m.sav(80);
  e('strider', 85, 12); e('cool', 87, 12); e('note', 89, 12, { text: '0.47.2: Merged two shows. Resolved conflicts by keeping both.' });
  // C: the raft across the long sludge, drips overhead, then the Reedkin yard.
  booth(91, [['hal', "That's a Strider."], ['nigel', 'Marching-band plume, a sash, a snare drum on the hip. Lovely kit. Wrong show.']]);
  pit(92, 110);
  e('wagon', 92, 12, { to: 106, k: 'raft' }); e('drip', 97, 2); e('drip', 102, 2);
  arc(93, 108, 9);
  ground(111, 130);
  e('spring', 114, 12); e('picc', 118, 12); e('strider', 122, 12); e('spring', 126, 12);
  plat(115, 10, 3); plat(119, 8, 3); e('note', 120, 7, { text: '0.47.2: Pipes now play music. (Won\'t fix.)' });
  pates(112, 114, 12);
  e('check', 128, 12);
  // D: the sock. Beef's gas is the one sound they can't eat.
  ground(131, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. Hold jump. My gas is the one sound they can't eat.')" });
  e('sock', 134, 12);
  pit(138, 147); e('J', 143, 10); arc(139, 146, 12);
  ground(148, 170);
  e('picc', 153, 12); e('strider', 157, 12); e('bellows', 163, 12);
  pates(151, 156, 12); e('min', 168, 12);
  // E: the main line, flooded and humming.
  booth(171, [['hal', 'The main line.'], ['nigel', "It's humming, Hal. The pipes are humming."]]);
  ground(171, 205);
  e('fork', 173, 12);
  water(176, 186); e('btn', 181, 15); e('note', 184, 14, { text: '0.47.2: Removed the drain. Added more drain.' }); pates(177, 180, 14);
  plat(189, 10, 3); plat(193, 8, 3); e('J', 194, 6);
  e('strider', 190, 12); e('picc', 192, 12); e('spring', 197, 12); e('bellows', 200, 12);
  e('check', 203, 12);
  ground(206, 235); m.spring(210); m.spring(231); // steam valves: the way up to the Calliope's pipes
  return m.L;
}

// ---------- Episode 4: Election Day ----------
function buildLevel4() {
  const m = mapMaker(236), { e, ground, pit, plat, hay, pates, arc, booth, spring, glitch } = m;
  // A: Town Hall steps. The picture tears.
  ground(0, 40);
  e('sign', 3, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'The blinking blocks blink. Wait for them. Unlike him.')" });
  booth(7, [['hal', 'Election day at the polling place.'], ['nigel', 'Fourth one this week. Turnout is the Mayor.']]);
  pates(5, 9, 12);
  e('walker', 12, 12); e('kite', 16, 8); e('bzzt', 20, 12);
  pit(23, 30); glitch(24, 12, 2, 'G'); glitch(27, 11, 2, 'g'); arc(24, 29, 9);
  spring(35); plat(33, 7, 5); e('J', 35, 5);
  e('hopper', 38, 12);
  // B: the campaign trail, the float, the clerk's office.
  ground(41, 90);
  e('sign', 43, 12, { who: 'glenn', text: 'Vote Glenn. Again. And again. I always come back.' });
  hay(48, 12); hay(49, 11, 1, 2); e('pate', 49, 10);
  e('kite', 52, 7); e('walker', 55, 12); e('strider', 58, 12); e('kite', 61, 8);
  pit(63, 68);
  e('wagon', 63, 11, { to: 66, k: 'float' }); arc(64, 67, 8);
  e('check', 74, 12);
  e('zuc', 77, 12);
  m.sav(81);
  e('note', 86, 12, { text: '0.47.3: Elections now run every thirty-five seconds.' });
  e('cool', 88, 12);
  // C: the tear. Thirty tiles of hole and blocks that take turns.
  booth(91, [['hal', 'The picture is tearing.'], ['nigel', "That's 0.47. Stop messing with the game."]]);
  ground(91, 91);
  pit(92, 121);
  glitch(93, 12, 2, 'G'); glitch(96, 11, 2, 'g'); glitch(99, 10, 2, 'G'); glitch(102, 11, 2, 'g');
  m.set(105, 13, '#'); m.set(106, 13, '#'); // a rest stop
  glitch(108, 11, 2, 'g'); glitch(111, 10, 2, 'G'); e('note', 111, 8, { text: '0.47.3: Fixed the Dome. It is now temporarily fixed.' });
  glitch(114, 11, 2, 'g'); glitch(117, 12, 2, 'G');
  arc(93, 103, 8); arc(108, 118, 8); e('kite', 107, 6);
  ground(122, 130);
  e('walker', 124, 12); e('check', 127, 12);
  // D: the sock. Beef floats the void.
  ground(131, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. I'll float it. I am the only thing in this town that works.')" });
  e('sock', 134, 12);
  pit(138, 147); e('J', 143, 10); arc(139, 146, 12);
  ground(148, 170);
  e('bellows', 155, 12); e('min', 158, 12); e('strider', 161, 12); e('kite', 164, 8); e('bzzt', 167, 12);
  pates(151, 154, 12);
  // E: the stage. Ballot boxes, blinking stairs, the button.
  booth(171, [['hal', 'The town square.'], ['nigel', 'The polls close in thirty-five seconds, Hal. Again.']]);
  ground(171, 205);
  spring(175); plat(173, 7, 5); glitch(179, 6, 2, 'G'); glitch(182, 5, 2, 'g'); e('J', 183, 3); pates(173, 177, 6);
  e('btn', 188, 12);
  e('kite', 178, 9); e('walker', 185, 12); e('strider', 191, 12);
  hay(193, 11, 1, 2); hay(195, 11, 1, 2); e('note', 194, 12, { text: '0.48: It works. (Do not touch it.)' });
  e('bellows', 198, 12); e('picc', 201, 12);
  e('check', 203, 12);
  ground(206, 235); m.spring(210); m.spring(231); // ballot boxes: the way up to the Organ's crown
  return m.L;
}
// ---------- Episode 5: The Dome ----------
function buildLevel5() {
  const m = mapMaker(236), { e, ground, pit, plat, hay, pates, arc, booth, spring, temp } = m;
  // A: the bottom of the scaffolding. Learn that TEMPORARY means it.
  ground(0, 19);
  e('sign', 3, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'TEMPORARY planks drop half a second after you land. Do not stand there admiring them.')" });
  booth(7, [['hal', "We're live from the top of the Dome."], ['nigel', 'Most of the top. The scaffolding is temporary.']]);
  pates(5, 9, 12);
  e('walker', 12, 12); e('hopper', 16, 12);
  pit(20, 27); temp(21, 12, 2); temp(25, 11, 2); arc(21, 26, 9);
  ground(28, 40);
  plat(31, 10, 4); e('J', 33, 8); pates(31, 34, 9);
  e('kite', 36, 8); e('walker', 38, 12);
  // B: up the tower and across on the planks. Officer Todd, who has never seen anybody go up.
  ground(41, 47);
  e('sign', 43, 12, { who: 'todd', text: 'Nobody goes up. ...You are going up. I am writing that down.' });
  ground(48, 55, 10); pates(49, 54, 9); e('hopper', 52, 9);
  pit(56, 64); temp(57, 10, 2); temp(61, 10, 2); arc(57, 62, 7);
  ground(65, 70, 10); ground(71, 90);
  e('check', 74, 12);
  e('zuc', 77, 12);
  m.sav(81);
  e('note', 86, 12, { text: '0.47.4: Dome now 4% more temporary.' });
  e('cool', 88, 12);
  // C: across the crack. A long way down, and every plank is temporary.
  booth(91, [['hal', 'And there it is. The crack.'], ['nigel', 'About the size of a Tuesday, Hal.']]);
  ground(91, 91);
  pit(92, 118);
  temp(93, 12, 3); temp(98, 11, 3);
  for (const x of [102, 103, 105]) m.set(x, 13, '#'); m.set(104, 13, 'S'); // a lift: the one solid thing up here
  plat(102, 5, 4); e('note', 103, 4, { text: '0.47.4: Fixed the crack. Crack is now a feature.' });
  temp(108, 11, 3); temp(113, 10, 3);
  arc(93, 100, 8); arc(108, 115, 7); e('kite', 106, 7);
  ground(118, 121);
  ground(122, 130);
  e('walker', 124, 12); e('check', 127, 12);
  // D: the sock. Beef floats the gap where the glass is missing.
  ground(131, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. Hold jump. The only temporary thing up here that works is me.')" });
  e('sock', 134, 12);
  pit(138, 147); e('J', 143, 10); arc(139, 146, 12);
  ground(148, 170);
  e('walker', 151, 12); e('bzzt', 155, 12); e('min', 158, 12); e('hopper', 161, 12); e('kite', 164, 8); e('walker', 167, 12);
  pates(151, 154, 12);
  // E: the press area. A lift, a stairway of planks, the button.
  booth(171, [['hal', 'The first ring of the scaffold.'], ['nigel', 'The crack is further up, Hal. It is always further up.']]);
  ground(171, 205);
  spring(175); plat(173, 7, 5); temp(179, 6, 2); temp(182, 5, 2); e('J', 183, 3); pates(173, 177, 6);
  e('btn', 188, 12);
  e('walker', 185, 12); e('hopper', 191, 12);
  hay(193, 11, 1, 2); hay(195, 11, 1, 2); e('note', 194, 12, { text: '0.48.1: Press conferences can no longer be ended.' });
  e('bzzt', 198, 12); e('walker', 201, 12);
  e('check', 203, 12);
  ground(206, 235); m.spring(210); m.spring(231);
  return m.L;
}

// ---------- Episode 6: Down the Pipes ----------
function buildLevel6() {
  const m = mapMaker(236), { e, ground, ceil, pit, plat, hay, pates, arc, booth, water } = m;
  ceil(0, 235);
  // A: the valve room. Steam on a timer; red wheels to shut it.
  ground(0, 40);
  e('sign', 3, 12, { who: 'kael', text: 'Somebody has to fix the valves. Touch a red wheel: the steam on that line stops. The rest, you time.' });
  booth(8, [['hal', "We're under under."], ['nigel', "Under Drain Daddies, Hal. Brick doesn't come down here. Brick supervises from above above."]]);
  pates(5, 9, 12);
  e('picc', 12, 12);
  e('valve', 15, 12, { g: 1 }); e('steam', 18, 12, { g: 1 }); e('steam', 21, 12, { g: 1, off: 50 });
  e('strider', 25, 12);
  e('steam', 29, 12, { g: 0 }); e('steam', 34, 12, { g: 0, off: 75 });
  e('fork', 37, 12);
  e('sign', 38, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Steam with no wheel: wait for it to stop hissing, then go.')" });
  // B: the scald pit, a valve line, the deep pool.
  pit(41, 46); plat(42, 11, 2); plat(45, 10, 2); e('pate', 42, 10); e('pate', 45, 9);
  ground(47, 62);
  e('valve', 48, 12, { g: 2 }); e('steam', 51, 12, { g: 2 }); e('steam', 54, 12, { g: 2, off: 40 });
  e('spring', 57, 12); pates(49, 53, 12);
  e('check', 60, 12);
  water(63, 74); e('J', 68, 15); pates(64, 67, 14); pates(70, 73, 14);
  ground(75, 90);
  e('cool', 77, 12);
  m.sav(80);
  e('bellows', 86, 12); e('note', 89, 12, { text: '0.47.5: Pipes now go somewhere. (Under review.)' });
  // C: the raft through the pipe organ, then the long hiss.
  booth(91, [['hal', 'Those are organ pipes, Nigel.'], ['nigel', 'Under a town. Humming. That is not plumbing, Hal. That is a set.']]);
  pit(92, 110);
  e('wagon', 92, 12, { to: 106, k: 'raft' }); e('kite', 99, 7);
  arc(93, 108, 9);
  ground(111, 130);
  e('valve', 112, 12, { g: 3 }); e('steam', 115, 12, { g: 3 }); e('steam', 118, 12, { g: 3, off: 50 }); e('steam', 121, 12, { g: 3, off: 100 });
  plat(115, 10, 3); plat(119, 8, 3); e('note', 120, 7, { text: '0.47.5: The hum is a feature. Do not mute the hum.' });
  e('picc', 124, 12);
  e('check', 128, 12);
  // D: the sock. Beef's gas is the one sound they can't eat.
  ground(131, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. Hold jump. Down here I am the loudest thing.')" });
  e('sock', 134, 12);
  pit(138, 147); e('J', 143, 10); arc(139, 146, 12);
  ground(148, 170);
  e('picc', 151, 12); e('strider', 155, 12); e('min', 158, 12); e('spring', 161, 12); e('bellows', 166, 12);
  pates(151, 154, 12);
  // E: the wings of the stage. Lights through the pipes.
  booth(171, [['hal', 'The valve room goes on.'], ['nigel', 'Four hundred and twelve valves, Hal. He counted.']]);
  ground(171, 205);
  e('fork', 173, 12);
  water(176, 186); e('btn', 181, 15); e('note', 184, 14, { text: '0.47.5: Merged the drain with a game show. Tests pass.' }); pates(177, 180, 14);
  plat(189, 10, 3); plat(193, 8, 3); e('J', 194, 6);
  e('strider', 190, 12); e('valve', 196, 12, { g: 4 }); e('steam', 199, 12, { g: 4 }); e('picc', 201, 12);
  e('check', 203, 12);
  ground(206, 235); m.spring(210); m.spring(231); // steam valves: the way up to the crown
  return m.L;
}

// ---------- Episode 7: 3 A.M. ----------
function buildLevel7() {
  const m = mapMaker(236), { e, ground, ceil, pit, plat, hay, pates, arc, booth, spring, glitch, temp, oil, water } = m;
  ceil(0, 235);
  // A: the server floor. Fans blow you up the racks. Then the oil from the backup generator.
  ground(0, 19);
  e('sign', 3, 12, { who: 'cache', text: 'Welcome to my Data Center. Floor fans blow you up. Wires bite. Everything else is training data. Bzzt.' });
  booth(8, [['hal', 'The finale. Live from the Data Center.'], ['nigel', 'It is 2:51 in the morning, Hal. Nobody is watching. Everybody is watching.']]);
  pates(5, 9, 12);
  e('walker', 12, 12); e('bzzt', 15, 12);
  e('fan', 19, 12, { h: 9 }); ground(20, 27, 7); pates(21, 26, 6); e('J', 24, 4);
  ground(28, 40); ground(28, 29, 10); oil(31, 37); e('roll', 34, 12);
  // B: a wire pit with a fan in it, a valve line, the coolant pool.
  pit(41, 48); e('fan', 44, 13, { h: 10 }); arc(42, 47, 8);
  ground(49, 62);
  e('valve', 50, 12, { g: 1 }); e('steam', 53, 12, { g: 1 }); e('spring', 57, 12); pates(54, 56, 12);
  e('check', 60, 12);
  water(63, 74); pates(64, 73, 14);
  ground(75, 90);
  e('zuc', 77, 12);
  m.sav(80);
  e('hopper', 85, 12); e('note', 87, 12, { text: '0.49 (scheduled): Pushes itself at 3:04. Do not ask.' }); e('cool', 89, 12);
  // C: the season, in one corridor: planks, glitch blocks, a fan, more planks.
  booth(91, [['hal', "It's all here, Nigel. Every bad week."], ['nigel', 'Planks from the Dome. Blocks from the election. A fan. A whole season of bugs.']]);
  ground(91, 91);
  pit(92, 118);
  temp(93, 12, 3); glitch(98, 11, 3, 'G');
  for (const x of [102, 103, 104, 105]) m.set(x, 13, '#'); e('fan', 104, 12, { h: 9 });
  plat(102, 5, 4); e('note', 103, 4, { text: '0.47.6: Fixed everything. (Temporarily.) (Oops in advance.)' });
  glitch(108, 11, 3, 'g'); temp(113, 10, 3);
  arc(93, 100, 8); arc(108, 115, 7); e('kite', 107, 6);
  ground(118, 121);
  ground(122, 130);
  e('walker', 124, 12); e('check', 127, 12);
  // D: the sock, once more, over the wires.
  ground(131, 137);
  e('sign', 131, 12, { who: 'beef', text: "Woof. (TRANSLATION: 'Sock. Last time. Hold jump. Then let him do the hard part. It's his patch.')" });
  e('sock', 134, 12);
  pit(138, 147); e('J', 143, 10); arc(139, 146, 12);
  ground(148, 170);
  e('walker', 150, 12); e('picc', 153, 12); e('bzzt', 156, 12); e('min', 158, 12); e('strider', 161, 12); e('hopper', 164, 12); e('bellows', 167, 12);
  pates(151, 154, 12);
  // E: the button room. A fan up to the last J; the patch waits past the door.
  booth(171, [['hal', 'The end of the server floor.'], ['nigel', 'The button is further down, Hal. The laptop is under it.']]);
  ground(171, 205);
  e('fan', 175, 12, { h: 10 }); plat(173, 5, 5); e('J', 175, 3); pates(173, 177, 4);
  e('btn', 188, 12);
  e('walker', 180, 12); e('kite', 184, 8); e('roll', 190, 12);
  hay(193, 11, 1, 2); hay(195, 11, 1, 2); e('note', 194, 12, { text: '0.48.9: Removed the snooze button. Kept the big one.' });
  e('bzzt', 198, 12); e('spring', 201, 12);
  e('check', 203, 12);
  ground(206, 235); m.spring(210); m.spring(231);
  return m.L;
}
const BUILDERS = [buildLevel1, buildLevel2, buildLevel3, buildLevel4, buildLevel5, buildLevel6, buildLevel7];
