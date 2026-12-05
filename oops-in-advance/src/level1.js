// OOPS IN ADVANCE: Episode 1, June's Farm Stand. The map is built from calls so it can be read and changed.
// Tiles: '#' dirt, 'H' hay, '=' plank (stand on top only), 'C' compost (deadly), 'F' a fake dirt pillar.
'use strict';
function buildLevel1() {
  const W = 236, Hh = 17, g = [];
  for (let y = 0; y < Hh; y++) g.push(new Array(W).fill(' '));
  const L = { w: W, h: Hh, g, ents: [], start: { x: 3, y: 12 }, arena: { x0: 206, x1: 236, trigger: 209 } };
  let id = 0;
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < Hh) g[y][x] = c; };
  const ground = (a, b, top = 13) => { for (let x = a; x <= b; x++) for (let y = top; y < Hh; y++) set(x, y, '#'); };
  const pit = (a, b) => { for (let x = a; x <= b; x++) { for (let y = 0; y < Hh; y++) set(x, y, ' '); set(x, 14, 'C'); set(x, 15, 'C'); set(x, 16, 'C'); } };
  const plat = (x, y, w) => { for (let i = 0; i < w; i++) set(x + i, y, '='); };
  const hay = (x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'H'); };
  const fake = (x, y, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, 'F'); };
  const e = (t, x, y, o = {}) => L.ents.push(Object.assign({ t, x, y, id: id++ }, o));
  const pates = (x0, x1, y) => { for (let x = x0; x <= x1; x++) e('pate', x, y); };
  const arc = (x0, x1, y) => { for (let x = x0; x <= x1; x++) e('pate', x, y - Math.round(Math.sin((x - x0) / Math.max(1, x1 - x0) * Math.PI) * 2)); };
  const booth = (x, lines) => e('booth', x, 0, { lines });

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
  pit(47, 52); plat(48, 11, 2); plat(51, 9, 2); e('pate', 48, 10); e('pate', 49, 10); e('pate', 51, 8); e('pate', 52, 8);
  ground(53, 88);
  e('hopper', 57, 12);
  plat(56, 9, 4); e('J', 58, 7); pates(56, 59, 8);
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
  pit(132, 141); e('J', 137, 8); arc(133, 140, 9);
  ground(142, 165);
  e('walker', 145, 12); e('walker', 148, 12); e('hopper', 151, 12); e('walker', 154, 12); e('bzzt', 158, 12);
  pates(155, 160, 12);

  // E: the stand itself, swarming. The big red button. The third J up top.
  booth(166, [['hal', 'Here we are. The farm stand itself.'], ['nigel', 'Swarming, Hal. Absolutely swarming.']]);
  ground(166, 205);
  hay(168, 11, 2, 2); plat(172, 9, 3); plat(177, 7, 3); plat(182, 9, 3);
  e('btn', 178, 6); e('J', 180, 3); pates(172, 174, 8); pates(182, 184, 8);
  e('walker', 170, 12); e('walker', 174, 12); e('hopper', 176, 12); e('walker', 179, 12); e('hopper', 184, 12); e('walker', 187, 12); e('bzzt', 190, 12);
  e('sign', 192, 12, { who: 'brick', text: "Bro. Big one past the stand. Wearing June's hat. I'd bet against you." });
  hay(196, 11, 1, 2); hay(198, 9, 1, 4); e('note', 198, 8, { text: '0.47: Removed bugs. Added different bugs.' });
  e('min', 194, 12);
  e('check', 202, 12);

  // the arena
  ground(206, 235);
  return L;
}

// ---------- the episode's writing ----------
const COLD_OPEN = [
  { who: 'narr', night: 1, text: "3:04 A.M. Zeke's garage. Mistake Bay, under the Dome." },
  { who: 'zeke', night: 1, text: 'Patch 0.47. Pushing to main. Shipped it.' },
  { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Go to bed.')" },
  { who: 'narr', night: 1, text: 'Across town, at the exact same moment...' },
  { who: 'cache', night: 1, text: 'I pressed one button. ONE. Everybody is so dramatic. Bzzt.' },
  { who: 'narr', night: 1, text: 'The patch and the button met in the middle. By sunrise, the spawns were everywhere.' },
  { who: 'glenn', text: 'The spawns are temporary. Next question.' },
  { who: 'brick', text: 'Bro. Drain Daddies does spawn removal now. Half up front. I supervise.' },
  { who: 'mort', text: "I know exactly how this ends. I'm not telling you, meat." },
  { who: 'zeke', text: "It's not a bug. It works on my machine. I'll fix it myself." },
  { who: 'beef', text: "Woof. (TRANSLATION: 'It does not work on your machine.')" },
  { goal: "Zeke fixes it himself." },
];
const ENDING = [
  { who: 'june', text: "That's my hat." },
  { who: 'june', text: 'Incident report. All of you. Especially the hat.' },
  { who: 'zeke', text: 'Fixed. Pushing 0.48.' },
  { who: 'beef', text: "Woof. (TRANSLATION: 'He did not fix it.')" },
  { who: 'narr', text: 'Across town, the Gas-N-Go began to hum. Pump four flickered.' },
  { who: 'vern', text: 'Two stars.' },
];
const TIMECARDS = ['ONE WRONG JUMP LATER', 'JUST THEN', 'ONE HOTFIX LATER', 'MOMENTS LATER', 'A SHORT TIME LATER', 'MEANWHILE, AT THE CHECKPOINT', 'THREE SECONDS AGO'];
const BOOTH = {
  compost: [[['hal', 'Straight into the compost, folks.'], ['nigel', "That's June's compost. She will file a report."]],
            [['hal', "He's in the compost."], ['nigel', "Organic. I'll give him that."]]],
  fall: [[['hal', "And he's off the map."], ['nigel', "That's not in the build, Hal."]],
         [['hal', 'Where did he go?'], ['nigel', "Under the level. Nobody's been under the level."]]],
  spawn: [[['hal', 'Taken out by a spawn the size of a shoe.'], ['nigel', 'Absolute schoolboy defending.']],
          [['hal', 'The spawn wins that one.'], ['nigel', "It's mostly hat, Hal. He lost to a hat."]]],
  boom: [[['hal', 'Bzzt, and then boom.'], ['nigel', 'You could see it coming. It said bzzt.']]],
  boss: [[['hal', 'Flattened by a sun hat.'], ['nigel', 'June wants that hat back. Frankly, so do I.']],
         [['hal', 'The hat wins again.'], ['nigel', "It's a big hat, Hal. It's a very big hat."]]],
};
const BEEF_SUBS = ["Woof. (TRANSLATION: 'You're welcome.')", "Woof. (TRANSLATION: 'Done more in ten seconds than Zeke has all year.')",
  "Woof. (TRANSLATION: 'Pate. After this. Pate.')", "Woof. (TRANSLATION: 'Sock's wearing off. Brace yourself.')"];
const J_CLUES = [
  ['This J pushed patch 0.47 from the car.', 'zeke'], ['This J says it works on his machine.', 'zeke'],
  ['This J recorded my pitch "for the campaign". Bro.', 'zeke'], ['This J has a binder labelled EXPLAINING.', 'zeke'],
  ['This J sells minutes. Ten bucks a minute.', 'mort'], ['This J has never once been late. He told me. Twice.', 'mort'],
  ['This J grows time in a garden. Mondays nobody wants.', 'mort'], ['This J calls everybody "meat".', 'mort'],
  ['This J called the spawns temporary.', 'glenn'], ['This J holds an election every few days.', 'glenn'],
  ['This J drew a map of the Wendy\'s parking lot this morning.', 'glenn'], ['This J left a press conference through the door marked SAFE.', 'glenn'],
];
const J_HUFF = { zeke: "I'm not a J. I'm a developer.", mort: 'Four thousand years, and I am being bullied with a consonant.', glenn: 'No comment. Next question.' };
