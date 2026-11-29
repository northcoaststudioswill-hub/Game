# Outdoor Cat (working title) — v0.1

A PvE extraction game on the Rootdeep 64 3D engine. You are **Will and Erin's cat**. Their back yard is
home base. **Marcus lives next door** and talks to you over the fence. You go out the gate into the
neighbourhood, search bins and porches, fight or sneak past squirrels, alley cats, crows, raccoons and
one loose dog, and nothing counts until you carry it home. No weapons: claws, a pounce, a hiss, rope
snares, and a skill tree.

`index.html` is the whole game — one file, no network. Open it and play. Phone first (touch controls
appear on the first tap; portrait and landscape both work), also keyboard and controller.
After editing anything in `src/`, rebuild with `python3 build.py`.

## Controls

| | Move | Claw / use | Pounce | Hiss | Rope trap | Sneak | Pause |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Touch | left thumb | CLAW | POUNCE | HISS | TRAP | SNEAK (hold) | START |
| Keyboard | WASD / arrows | Z / J / Space | Shift / L | X / K | C / I | V / O (hold) | Enter |
| Controller | stick / d-pad | A | any shoulder | B | X | Y (hold) | Start |

The CLAW button is also "do the thing here": talk, open, **hold** to search a bin, eat from a bowl.
On touch the buttons rename themselves to what they will do, and HISS / TRAP only appear once learned.
Nothing lives on Select.

## The loop

- **Home (the yard).** Will, Erin, Louie, Marcus (over the east fence) and the Crow each have a chain of
  three missions (15 total). The **scratching post** is the skill tree, the **cardboard box** is the stash,
  the **toy box** is yard decorations, the **gate** goes out.
- **Outside (Maple Street and around).** Nine blocks: houses and yards, the park (pond, playground), the
  alley behind the shops (alley cats, dumpsters), the diner lot (the Dumpster King's corral and hoard) and
  the junk lot (crates, and the dog). Search things by holding CLAW. You carry 6 things; when full, picking
  up something worth more spits out the cheapest. Three ways home: HOME, the STORM DRAIN, the CULVERT —
  stand on one and hold still 3.5 s with nothing chasing you.
- **Knocked out** = everything you were carrying stays out there. XP from fights is kept.
- **Day → dusk (2:30) → night (4:30).** After dark raccoons climb out of the bins and hunt you, more every
  half minute. Coming home after dark is one of Louie's missions.
- **Sneak** halves how far they notice you; in a bush while sneaking you are hidden. Clawing something
  that has not seen you is an AMBUSH (x2, x4 with the skill).
- **Skill tree** (a point per level, some steps also cost something you bring home):
  CLAW — Sharp Claws, Pounce Strike, Hiss, Razor Claws, Nine Lives ·
  PAW — Soft Paws, Ambush, Quick Feet, Double Pounce, Shadow ·
  WHISKER — Deep Pockets, Rope Trap, Keen Nose, Trapper, Pack Rat.
- **Decorations.** Five are made from loot; twelve are given for finishing missions. Pick one in the toy box,
  walk to where it goes, press CLAW. One of each; placing again moves it.

## How it is built

```
src/shell.html   the page and touch buttons (Rootdeep 64's shell, relabelled)
src/data.js      loot, containers, animals, cat numbers, skill tree, missions + all dialogue, decorations
src/world.js     the two maps (yard, city): boxes you bump into, things to search, spawns, draw steps
src/game.js      rules: save, missions, the cat, fighting, animal AI, the trip, night, menus
src/models.js    meshes: cast, animals, props, decorations; bakes each map into ground + scenery
src/scenes.js    camera and 3D drawing
src/ui.js        HUD and menus
src/main.js      boot, loop, test hooks (window.__oc under automation)
```

**Shared with Rootdeep 64, not copied:** `build.py` pulls `engine.js` (renderer), `input.js` (pads, keys,
touch) and `anim.js` (the jointed rigs and springs) straight from `../rootdeep64/src/`. The only change is
two asserted replacements of input.js's tap-to-advance state lists, made at build time; Rootdeep 64's
files are untouched. If those files change upstream, rebuild and run the tests.

Will, Erin, Marcus and Louie are the Rootdeep 64 figures (their four mesh definitions are repeated in
`models.js`). Every four-legged animal — the cat, alley cats, raccoons, squirrels, the dog, the King —
hangs on **Louie's rig**, so they all trot, pounce, flinch and sit with the same animation code.
Buildings are separate meshes that turn to glass when the cat walks behind them.

Save key: `outdoorcat-v1` (localStorage).

## Tests

```
node test/play.js     plays the loop with real key presses: missions, gate, search, fight, get home,
                      turn in, buy skills, place a decoration, knockout, night, 150 s of button mashing
node test/trip.js 8   a mediocre player takes 8 trips; prints time, hits taken, haul - tune against it
node test/shots.js    23 screenshots (look at them before claiming a visual fix)
node test/phone.js    portrait and landscape phone-size screenshots with touch
```

## Canon and placeholders

From Will: it is Will and Erin's cat; Marcus lives next door. Kept from the other games: Marcus opens
with "Bro. I got an idea." and hates everything; Louie is the dog; Will's phone (SELFIE FLASH) is the
thing he loses at the diner.

**Claude's placeholders — rename or cut freely:** the cat has no name and is drawn as an orange tabby
with a blue collar; THE CROW; THE DUMPSTER KING; Maple Street / Main Street; every line of dialogue and
all mission and decoration names; the title "Outdoor Cat".

## Honest state (v0.1)

- **Not phone-confirmed.** It passes the bots and I looked at every screenshot, but no human hands yet.
  Feel of the claw combo, pounce distance, camera height, touch button layout: all waiting on a verdict.
- **Balance is bot-tuned.** The mediocre bot fills its mouth from the bins around home in about 40 s and
  walks back in; that is the floor. Deeper trips (park, alley, diner, lot) are what the missions push you to.
  Squirrels were oppressive at first (the bot died to acorns every trip) and are now three throws, then they bolt.
- Animals walk straight at you; there is no pathfinding. They slide along walls and give up if they get far
  from where they live.
- No music yet. Sound is the two-voice beeps and noise.
- Decorations are cosmetic only.
- One city map. Ideas not built: more districts, indoor places, dropping items on purpose, a second cat
  (co-op), decorations that do something, the Crow selling tips.
