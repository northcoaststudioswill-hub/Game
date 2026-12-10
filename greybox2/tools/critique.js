#!/usr/bin/env node
/* The game critic: plays a game (tests/play_game.js) and writes CRITIQUE.md beside it with plain notes on what to make
   better, each with the game-file lines that would do it.
     node tools/critique.js <game folder or game.greybox.js> [minutes=4] [seed=1] [--again]
   --again reads the last play (critique/play_report.json) instead of playing again.
   It looks at pacing (quiet stretches with nothing happening, how much of the play was action), challenge (deaths,
   hurt, how long quests took), rewards (how often something was picked up), space (how much of the level was
   visited, dead ends), the look and sound (plain grey, no music, no weather), and problems (stuck places, blocked
   quests, page errors, the checker). Each note says why and what to add. Writes critique/ (the play's pictures and
   report) and CRITIQUE.md, and prints the notes. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const args = process.argv.slice(2), again = args.includes('--again');
const [arg, MIN = '4', SEED = '1'] = args.filter((a) => !a.startsWith('--'));
if (!arg) { console.error('node tools/critique.js <game folder or game.greybox.js> [minutes] [seed] [--again]'); process.exit(2); }
const file = fs.statSync(arg).isDirectory() ? path.join(arg, 'game.greybox.js') : arg, dir = path.dirname(path.resolve(file));
const OUT = path.join(dir, 'critique'), REP = path.join(OUT, 'play_report.json');
if (!again || !fs.existsSync(REP)) {
  console.log('Playing ' + MIN + ' min of game time ...');
  const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'tests', 'play_game.js'), file, MIN, SEED, '--out', OUT], { encoding: 'utf8' });
  if (!fs.existsSync(REP)) { console.error(r.stdout + r.stderr); process.exit(2); }
}
const R = JSON.parse(fs.readFileSync(REP, 'utf8'));
const notes = critique(R);
fs.writeFileSync(path.join(dir, 'CRITIQUE.md'), markdown(R, notes));
console.log((R.facts && R.facts.title || 'Game') + ': ' + notes.length + ' notes (CRITIQUE.md)');
for (const n of notes) console.log('  ' + ['!!', '! ', '- '][n.level] + ' ' + n.title + ': ' + n.why);

function critique(R) {
  const F = R.facts || {}, S = R.session || { time: R.time, trail: [], events: [] }, T = Math.max(1, S.time || R.time || 1), E = S.events || [], types = F.types || {};
  const notes = [], add = (level, area, title, why, fix) => notes.push({ level, area, title, why, fix });
  const at = (k) => E.filter((e) => k.includes(e.k));
  const enemies = types.enemy || 0, pickups = types.pickup || 0;
  // ---- problems first
  for (const e of (R.errors || []).slice(0, 3)) add(0, 'Problems', 'The page threw an error', e, 'Fix the game\'s own code (game.js) at the line in the error.');
  const unfinished = (R.quests || []).filter((q) => q.state !== 'done');
  for (const q of unfinished) {
    const why = Object.entries(R.blocked || {}).filter((b) => b[0].startsWith(q.id + ':')).map((b) => b[1]).join('; ');
    add(0, 'Problems', 'Quest not finished: ' + q.title, (why || 'the bot ran out of time') + ' (' + q.goals.join(', ') + ')', 'Check the goal can be done: `node tests/check_game.js` lists missing pickups, enemies and places.');
  }
  const chase = (R.stuck || []).filter((q) => /defeat|fight|loot/.test(q.doing)), walkStuck = (R.stuck || []).filter((q) => chase.indexOf(q) < 0);
  const where = (L) => L.slice(0, 4).map((q) => 'at ' + q.at[0] + ', ' + q.at[2] + ' while ' + q.doing).join('; ');
  if (walkStuck.length) add(walkStuck.length > 2 ? 0 : 1, 'Problems', 'Stuck ' + walkStuck.length + ' time' + (walkStuck.length > 1 ? 's' : ''), where(walkStuck), 'Look at those places in play_heatmap.png (purple). Widen gaps, add a ramp, or move the thing she was going for.');
  if (chase.length > 2) add(2, 'Problems', 'Stuck ' + chase.length + ' times chasing foes', where(chase) + '. Often the foe just kept moving (the bot is a plain chaser), but check those spots.', 'If foes stand where she cannot reach (water, ledges), move them or give them a patrol on open ground.');
  if (R.check && R.check.errors) add(0, 'Problems', 'The checker found ' + R.check.errors + ' problem' + (R.check.errors > 1 ? 's' : ''), R.check.items.filter((i) => i.level === 'error' || i.error).slice(0, 3).map((i) => i.text || i.msg || JSON.stringify(i)).join('; '), 'Run `node tests/check_game.js` on the game folder.');
  // ---- pacing: the longest stretch with nothing happening
  const busy = at(['picked', 'hurt', 'defeated', 'alert', 'questDone', 'questStart', 'bought', 'wave', 'died']).map((e) => e.t).sort((a, b) => a - b);
  let gap = 0, gapAt = 0, last = 0;
  for (const t of busy.concat([T])) { if (t - last > gap) { gap = t - last; gapAt = last; } last = t; }
  const fightT = new Set(at(['hurt', 'defeated', 'alert']).map((e) => Math.floor(e.t / 5))).size * 5, action = Math.min(1, fightT / T);
  if (gap > 45) add(1, 'Pacing', 'A long quiet stretch: ' + Math.round(gap) + ' s with nothing happening (from ' + Math.round(gapAt) + ' s)',
    'Players drift off when nothing happens for more than half a minute.',
    F.director ? 'The director is on: lower its quiet time, e.g. `"director": { "quiet": 25 }`, or put pickups along the long walks.'
      : enemies ? 'Turn on the director, which sends a few foes from out of sight after a quiet spell and puts small rewards ahead: `"modules": { "director": true }`.'
        : 'Put something on the way: pickups along the long walks (`{ "type": "pickup", "what": "coin", "at": [x, 0, z] }`), or a talker, or a short side quest.');
  if (enemies && action > 0.75 && T > 120) add(1, 'Pacing', 'Fighting most of the time (' + Math.round(action * 100) + '% of the play)', 'Without rests fights stop feeling special.', F.director ? 'Fewer foes in the level itself (the director brings more when it is quiet), or a gentler director: `"director": { "quiet": 60, "max": 2 }`.' : 'Spread the foes out into groups (`"group"`), or turn on the director (`"modules": { "director": true }`), which holds off after a hard stretch.');
  if (enemies && action < 0.1 && T > 60) add(2, 'Pacing', 'Hardly any fighting (' + Math.round(action * 100) + '% of the play)', 'There are ' + enemies + ' foes but they rarely met her.', 'Put foes on the way to the goals, or give them patrols (`"patrol": [[x, z], ...]`) that cross her path.');
  // ---- challenge
  const deaths = at(['died']).length, hurt = at(['hurt']).length, hpEnd = R.health ? R.health.hp / R.health.max : 1;
  if (deaths >= 3) add(1, 'Challenge', 'Hard: ' + deaths + ' deaths in ' + Math.round(T / 60) + ' min', 'Causes: ' + Object.entries(R.play && R.play.causes || {}).map((q) => q[0] + ' ' + q[1]).join(', ') + ' (the bot only kicks and never dodges, so a player does better; still a sign)', 'Add hearts near the hard parts (`{ "type": "heart", "at": [x, 0, z] }`), a checkpoint before them, or fewer foes in the first fight.');
  else if (enemies && !deaths && hurt < 3 && T > 90) add(2, 'Challenge', 'Easy: she was hardly hurt (' + hurt + ' times)', 'Fights that never threaten are quickly dull.', 'Mix in other kinds (ranged foes keep their distance: `"kind": "archer"`), more in a group, or `"difficulty": "hard"` in the enemies section.');
  if (!enemies && !types.hazard) add(2, 'Challenge', 'Nothing can hurt her', 'Fine for a calm game; otherwise there is nothing to overcome.', 'Hazards (`{ "type": "hazard", "area": [...] }`), a timed course, or a few foes.');
  const qt = (R.quests || []).filter((q) => q.took !== undefined).map((q) => q.took);
  if (qt.length && Math.max(...qt) < 30 && (R.quests || []).length < 3) add(1, 'Challenge', 'Over quickly: every quest done within ' + Math.max(...qt) + ' s', 'Short quests are fine if there are many; here there are ' + R.quests.length + '.', 'Add a second quest that opens after the first (`"after": "first-id"`), or a bigger goal (collect more, a place further off).');
  // ---- rewards
  const picks = at(['picked']), perMin = picks.length / (T / 60);
  if (!pickups && !types.shop) add(1, 'Rewards', 'Nothing to pick up', 'Finding things is the cheapest reason to explore.', 'Coins or gems in corners and on high places: `{ "type": "pickup", "what": "gem", "at": [x, y, z] }`; the director puts some ahead of her too.');
  else if (pickups && perMin < 0.5 && T > 90) add(2, 'Rewards', 'Rewards are rare: ' + picks.length + ' picked up in ' + Math.round(T / 60) + ' min', 'About one a minute or more keeps walks lively.', 'More pickups along the paths she takes (the blue trail in play_heatmap.png).');
  if (R.balance && /Too poor|Generous/.test(R.balance.verdict)) add(1, 'Rewards', 'Shop money is off', R.balance.verdict, /Too poor/.test(R.balance.verdict) ? 'Give more coins (pickups, loot) or lower prices (`"itemPrices"`).' : 'Fewer coins or dearer goods, so choosing what to buy matters.');
  if (!F.achievements && T > 60) add(2, 'Rewards', 'No achievements', 'Small extra goals give players something of their own to chase.', '`"achievements": [{ "id": "all-gems", "title": "Every gem", "when": { "stat": "collected", "n": 10 } }]` (KITS.md, quests).');
  // ---- space
  const seen = new Set((S.trail || []).map((p) => Math.floor(p[0] / 2) + ',' + Math.floor(p[1] / 2))).size, cover = F.walkCells ? seen / F.walkCells : 1;
  if (F.walkCells > 60 && cover < 0.15 && T > 150) add(1, 'Space', 'Most of the level was never visited (' + Math.round(cover * 100) + '% walked in ' + Math.round(T / 60) + ' min)', 'Large empty parts make a level feel unfinished, or are built for nothing.', 'Put rewards, a side quest or a landmark in the empty parts (dark in play_heatmap.png), or make the level smaller (`"room"`, or a smaller `"generate"` size).');
  const ext = F.extent || [0, 0, 0, 0], span = Math.max(ext[2] - ext[0], ext[3] - ext[1]);
  if (span > 0 && span < 20 && !types.course) add(2, 'Space', 'A small level (' + span + ' m across)', 'Small is fine for an arena; for exploring it ends fast.', 'Grow it with `"generate": { "kind": "area", "size": 60 }` or more rooms.');
  // ---- look and sound
  if (!F.look && !F.floor && !types.floor) add(1, 'Look', 'Plain grey', 'Without a look every block is the grey grid.', '`"look": "textured"` (dresses every block by its colour and shape) and `"floor": "grass"`.');
  if (!F.music) add(1, 'Sound', 'No music', 'Music carries mood more than anything else on screen.', '`"music": { "play": "town", "fight": "battle" }` (themes: town, calm, mystery, cave, battle, lantern ...).');
  if (!F.weather && span > 40) add(2, 'Look', 'Always the same light', 'A sky that changes makes a big place feel alive.', '`"daynight": { "hour": 17 }` or `"weather": { "kind": "rain" }`.');
  if (!F.terrain && span > 50 && !types.course && !types.door && !types.key && !types.runtrack && !(F.floating > 6)) add(2, 'Look', 'Flat ground everywhere', 'Hills and water give a big level shape and places to look out from.', '`"terrain": { "seed": 1, "hills": 0.5, "water": 0.3 }` (kits/terrain).');
  if (enemies && !types.tallgrass && F.terrain) add(2, 'Play', 'No way to sneak', 'With foes in the open, a place to hide gives another way to play.', '`{ "type": "tallgrass", "area": [x0, z0, x1, z1], "height": 1.2 }` between the start and the foes; crouched in it she is nearly invisible.');
  if (!F.cast && !types.npc && !types.talker && !F.story) add(2, 'Play', 'Nobody to meet', 'A character who talks gives the goals a reason.', 'A talker in `"cast"` with a line or a quest to give (KITS.md: cast, dialogue).');
  if ((R.quests || []).length === 0 && !F.missions) add(1, 'Play', 'No goals', 'Players need something to aim for.', '`"quests": [{ "id": "find", "title": "Find the gems", "goals": [{ "collect": "gem", "n": 5 }] }]`.');
  if (!types.checkpoint && T > 120 && deaths) add(2, 'Play', 'No checkpoints', 'After a death she starts over from the beginning.', '`{ "type": "checkpoint", "at": [x, 0, z] }` before the hard parts.');
  return notes.sort((a, b) => a.level - b.level);
}

function markdown(R, notes) {
  const F = R.facts || {}, S = R.session || {}, T = Math.round((S.time || R.time || 0) / 6) / 10;
  const L = ['# Critique: ' + (F.title || 'game'), '',
    'Played by the bot for ' + T + ' min of game time. ' + (R.quests || []).filter((q) => q.state === 'done').length + ' of ' + (R.quests || []).length + ' quests done, ' +
    ((S.events || []).filter((e) => e.k === 'died').length) + ' deaths, ' + ((S.events || []).filter((e) => e.k === 'picked').length) + ' things picked up.', '',
    'Pictures: critique/play_heatmap.png (where she went: blue; hurt: orange; died: red; stuck: purple) and critique/play_end.png.', ''];
  if (!notes.length) L.push('Nothing stood out. Try more minutes or another seed.');
  const head = ['Fix first', 'Worth doing', 'Ideas'];
  for (let lv = 0; lv < 3; lv++) {
    const N = notes.filter((n) => n.level === lv); if (!N.length) continue;
    L.push('## ' + head[lv], '');
    for (const n of N) L.push('- **' + n.title + '** (' + n.area.toLowerCase() + '). ' + n.why, '  ' + n.fix, '');
  }
  L.push('Not checked: how it feels to a real player on a phone, and anything the bot cannot do (puzzles that need thought, game code it does not know).', '');
  return L.join('\n');
}
