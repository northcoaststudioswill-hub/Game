// OOPS IN ADVANCE: the four maps of Season 1, built from calls so they can be read and changed.
// Tiles: '#' ground, 'H' crate (hay / tires / Drain Daddies crate / ballot box), '=' plank (stand on top only),
// 'C' the episode's deadly stuff, 'F' a fake wall, 'O' oil (slippery), 'S' a spring, 'W' water (swim),
// 'G' and 'g' glitch blocks (solid in turns).
// Reach: Zeke jumps 3 tiles up and about 4 across. Springs throw him about 7 up. Beef floats about 12 across.
'use strict';
function mapMaker(W, Hh = 17) {
  const g = []; for (let y = 0; y < Hh; y++) g.push(new Array(W).fill(' '));
  const L = { w: W, h: Hh, g, ents: [], start: { x: 3, y: 12 }, arena: { x0: W - 30, x1: W, trigger: W - 27 } };
  let id = 0;
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < Hh) g[y][x] = c; };
  const m = {
    L, set,
    ground: (a, b, top = 13) => { for (let x = a; x <= b; x++) for (let y = top; y < Hh; y++) set(x, y, '#'); },
    ceil: (a, b, rows = 2) => { for (let x = a; x <= b; x++) for (let y = 0; y < rows; y++) set(x, y, '#'); },
    pit: (a, b) => { for (let x = a; x <= b; x++) { for (let y = 2; y < Hh; y++) set(x, y, ' '); for (let y = 14; y < Hh; y++) set(x, y, 'C'); } },
    water: (a, b, top = 13) => { for (let x = a; x <= b; x++) { for (let y = top; y < Hh - 1; y++) set(x, y, 'W'); set(x, Hh - 1, '#'); } },
    plat: (x, y, w) => { for (let i = 0; i < w; i++) set(x + i, y, '='); },
    hay: (x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'H'); },
    fake: (x, y, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'F'); },
    oil: (a, b) => { for (let x = a; x <= b; x++) set(x, 13, 'O'); },
    spring: x => set(x, 13, 'S'),
    glitch: (x, y, w, c = 'G') => { for (let i = 0; i < w; i++) set(x + i, y, c); },
    e: (t, x, y, o = {}) => L.ents.push(Object.assign({ t, x, y, id: id++ }, o)),
  };
  m.pates = (x0, x1, y) => { for (let x = x0; x <= x1; x++) m.e('pate', x, y); };
  m.arc = (x0, x1, y) => { for (let x = x0; x <= x1; x++) m.e('pate', x, y - Math.round(Math.sin((x - x0) / Math.max(1, x1 - x0) * Math.PI) * 2)); };
  m.booth = (x, lines) => m.e('booth', x, 0, { lines });
  // Sav's light: a room behind a fake wall, with a roof so it reads as a room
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
  e('sign', 192, 12, { who: 'brick', text: "Bro. Big one past the stand. Wearing June's hat. I'd bet against you." });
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
  booth(171, [['hal', 'And the stage.'], ['nigel', 'Somebody gave the organ a podium.']]);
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
const BUILDERS = [buildLevel1, buildLevel2, buildLevel3, buildLevel4];
