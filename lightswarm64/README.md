# Lightswarm 64

Lightswarm (cartridge 6 of Pocket Lantern) as its own game, rebuilt in 3D on the **Rootdeep 64 engine**.

You walk. The sprouts do the throwing. Carry the light through Crooked Hollow for five minutes, calm the dim buddies,
pick upgrades as you level, and at 5:00 light the place's Guardian. Eighteen places on one world map, forty-seven
keepers each with their own auto weapon, and far too much on screen at once.

`index.html` is the whole game in one file. Build it from `src/` with `python3 build.py`.

## Controls

|            | Move              | A: keeper's move | B: whistle | SUPER            | Pause            |
|------------|-------------------|------------------|------------|------------------|------------------|
| Phone      | left thumb (stick)| A                | B          | SUPER (glows when ready) | START    |
| Controller | stick / d-pad     | A                | B          | Y, X or Select   | Start            |
| Keyboard   | WASD / arrows     | Z, J or Space    | X or K     | C, V, Q or Tab   | Enter, P or Esc  |

On a phone, menus can also be tapped: tap a row to pick it, tap it again to go.
The cartridge's SELECT button is called SUPER here, because that is what it does in play (it is also the reroll on the
level-up cards and the second-super switch on the keeper screen).

## What is the same as the cartridge

The rules are the cartridge's own code (`src/sim.js`), unchanged apart from three things listed at its top:
- the stick steers at full speed in any direction (the cartridge had eight directions);
- no SWAP CARTRIDGE on the title;
- the drawing moved out to `src/draw.js`.

The layers described below (CHAOS, the auto weapons, deeper runs) sit on top of those rules and do change how a run
plays: more buddies, more damage, and Guardians with more health.

Same keepers, sprouts, buddies, cards, finds, Keeper's Trail, Sunkeep upgrades, radio lines and story. The save key is
the cartridge's (`lightswarm-v1`), but an artifact or a different web address has its own storage, so a cartridge save
does not carry over by itself.

## What is new

### CHAOS (`src/chaos.js`)

Will's brief: absurd, extreme damage, nonstop action, every joke at full strength. On top of the cartridge's rules:
- Everything hits 1.6 times harder, 15% of hits crit for three times that, and every hit shows its number (times ten,
  because bigger numbers are funnier). OVERKILL when it was far too much.
- Buddies do not go home quietly: they explode into chunks in their own colour, leave splats on the ground, and
  something gets said about it (BONK, SENT TO OHIO, EMOTIONAL DAMAGE, or the keeper's own words).
- Kill streaks with an announcer (DOUBLE DIGITS up to WHO GAVE YOU A LANTERN), a Knockout-style finisher on every
  big one (SELFIE-ALITY, BORK-ALITY, FILIBUSTER-ALITY...) with slow motion, and GUARDIAN-ALITY at the end.
- About three times as much on screen, 26 buddies from the first second, and a stampede, an extra big one, a ring or
  packs from every side every 15 to 22 seconds.
- Some buddies do things: geese HONK, skunks and puffcaps leave gas, spore spitters spit, patchers heal the others,
  Lil Bottie SPAWNS GOT SPAWNS.
- Dying says SKILL ISSUE.

### Every keeper's own auto weapon (`src/sig.js`)

Will's ask: a unique auto move for everyone, more Vampire Survivors than a sword hit. Each keeper has a signature
weapon that fires by itself from the first second, hits harder every level and adds one more of itself every six
levels. It is shown as AUTO on the keeper screen. The A button move and the sprouts are unchanged.
Kinds: orbiting things (Scout's notes, the Sprout King's court, Astra's hands, Bessie's chat hearts), auras (Marcus's
dab cloud, Triston's aura), rings (Will's selfie flash, Bobby's soundwaves, Ruby's stomp), homing shots (Bibi's Iron
Dome rockets, Corbin's kisses, the Hero's notifications), boomerangs (Pip's sandwich, Marc's vig), bouncing shots
(Mama's bottle, Grindset's deadlift), Deb's chain message, spirals (Bottie's guns, Fable's pages, Brad's ticker),
rain (Carl's UFOs, Trench's coins, Trump's money), lobs (Grok's moai, Derek's cold one), mines (Ranger's traps, Kael's
valves), sweeping beams (Fenty's eye laser, Nick Land), cones (Points, Big Eth's rant), trails (Louie's zoomies,
Byron's grass, Gas Guy's cloud), spinning walls (the Dome Guard, Ben Gvir), the Crow's murder of crows,
Dr. Chromewell's data vortex, and Opie, whose weapon is somebody else's and changes every ten seconds.

### Cleaner supers

The cut-in is one band in the keeper's colour with the super's name, the keeper's name and their line (it used to have
two bands, a yellow slam box and the name twice). During a super the field shows one running damage total and one word
for the effect, instead of a number and a word over every buddy; only crits still pop.

### More talk (`src/talk.js`)

Every keeper has a short bio on the keeper screen, three more idle lines and three more kill words. About forty radio
conversations between keepers play out during runs (one every 40 to 60 seconds, mostly ones your keeper is in).
Arriving at the six Sproutwild/Outdoor Cat/Clankawatch places gets two lines from someone who knows the place. The 29
newer keepers have their own super lines. Ben Gvir still only says his two.

### The world map (`src/map.js`)

After the keeper comes THE MAP: every place is a node, grouped by the game it comes from and joined by paths. Move with
the stick or arrows (it jumps to the nearest place in that direction and the camera follows), tap on a phone. Any
open place, in any order. Lit places and the paths between them glow gold; the header counts how many are lit.

### More worlds (`src/worlds.js`)

Eight places from eight more of the studio's games, with their own foes, models, ground, props, fog and radio:

| Place | From | Buddies | Big ones | Guardian |
|---|---|---|---|---|
| The Blood Pit | Guttercrown | Pit Fodder, Pit Bats, Guild Crossbows, Guild Thugs, rats | Grubb, Dolly Two-Teeth, Sister Maul, Kessa Cinderhand, Brakk Ironjaw | Vexa, the Pale Queen |
| Halloran Alley | Second Chance | Hollows, Knifers, Runners, Callers, Grey Men | the Bruiser, the Usher, Mother Mercy | Deacon Voss |
| The Winter Wood | Starhaven 3D | Wolves, Ash Wisps, Glasslings, Brutes | the Pale Alpha, the Glasswright's Hound | the Ash Warden |
| Cinderwell | Sootborn | Tallymen, Cadets, Lancers, Duelists | Captain Vant, Ansa & Oria Vey, Severin Cade | High Auditor Celestine Aurel |
| Harbor at 1.1 G | The Quiet Between | Crew Bruisers, Gunners, Poachers, Sentries | the Heavy, the Loader, the League Foreman, the Poacher Chief | Fletcher |
| The Junk Drawer | Drawerbound | Wind-up Robots, Buzzing Phones, Rolling Pencils and Pens | the Giant Ruler, the Coffee Mug | the Hand |
| The Cages | GOT NEXT | Hoopers, Hecklers, Loose Balls | Lil Kickstand, Two-Ply, Deacon Gains, Mini Mortgage, Static | the Commissioner |
| The Empty Mall | DREAMSTATE | Mannequins, Shades, the Man with a Television for a Head | the Tall One, the Woman in Red | the Giant on the Horizon |

Their lines are the source games' own (Brakk: "FORTY FIGHTS. FORTY STRETCHERS. YOU ARE NUMBER FORTY-ONE."). Big ones and
Guardians say theirs in a box when they arrive; some buddies bark (Tallymen: "RATION DOCKED."). New behaviours: some
foes blink and turn up behind you (Kessa, the Duelists, Severin, Shades, Vexa, Deacon Voss, Celestine), and some only
move while you are not facing them (Mannequins, the Usher, Static, the Tall One, the Giant). Left out on purpose:
anything with a lantern in it, and characters the source games base on real people.

### Profiles, settings and more menus (`src/menus.js`)

- **Profiles ("sign in")**: up to six people can share one device, each with their own name, avatar keeper, keepers,
  seeds, lit places, records and settings. The first time the game opens it asks for a name (or you can play as a
  guest). With more than one profile it asks "Who's playing?" at the start (can be turned off). From a profile you can
  play as it, rename it, change its avatar or delete it (it asks first, and the last profile can't be deleted).
  Names are typed on an on-screen keyboard, or straight from a real keyboard.
  **Everything stays on the device.** There is no server, so there are no online accounts and saves do not move
  between devices. Real accounts would need a server. The first profile keeps the save from before profiles existed.
- **Settings**, in five tabs:
  - SOUND: volume, mute, test sound.
  - SCREEN: screen shake (off / low / full), damage numbers (off / big only / all), kill words, white flashes (can be
    turned off for people bothered by flashing light), camera distance (close / normal / far), frame rate counter.
  - GAME: difficulty (chill / normal / chaos), swarm size (light / full / maximum; light is kinder to older phones),
    radio chatter (off / some / all), watch the story again.
  - CONTROLS: what every button does on keyboard, controller and phone.
  - PROFILE: who is playing, switch profile, edit this profile, ask "who's playing?" at start, reset this profile.
  Settings can also be opened from pause, over the paused field.
- **Collection**: every foe in every place, turning in 3D with its name, where it lives, how many you have calmed and
  its line. Foes you have not met yet are a dark shape and "???". A second tab shows every keeper: rank, wins, auto
  weapon and bio, or how to open them.
- **Records**: expeditions, Guardians lit, buddies calmed, longest run, foes met, keepers open, favourite keeper and
  every place, lit or not.
- **Credits**.
- The title menu now has: start expedition, keeper's trail, Sunkeep, collection, records, settings, how it works,
  credits, profiles, plus the profile's name in the corner (tap it to switch). On short or wide screens it goes into
  two columns. Every new screen has a tappable BACK button.

### The interface (`src/ui.js`, `src/fonts.js`)

- **Every menu and the in-game display were redrawn** to match the 3D picture: chunky rounded buttons, soft panels, a
  proper logo. The buttons, taps and layout of what goes where are the same.
- **Real portraits and icons.** All 47 keepers have a face now, in the picker, the radio, the story, profiles and while
  you play. Every sprout, item and upgrade has a 3D icon instead of a letter. They are photographs of the game's own
  models, taken once the first time each is needed.
- **Wide screens** use the space: the keeper picker is faces on the left, the keeper in the middle, details on the right.
- **Touch buttons** match, and show their own cooldown. In landscape the display no longer draws them twice.
- The super's band sits under the keeper's face instead of across it.
- Two typefaces are packed into the file: Lilita One and Fredoka, both under the SIL Open Font License (`fonts/`).
- Quick double taps on a key count as two on a slow device (they used to count as one).

### Moves and effects (`src/moves.js`, `src/things.js`)

- **Every keeper's A move is its own now.** Seventeen used to share one stomp and sixteen one throw. Names and
  descriptions are unchanged; the move does what they say: Erin's whip goes round twice, Ranger's boulder grows and
  splits, Astra's three hands grab a crowd and slam it, Grok raises a ring of stone, Nick Land leaves a beam behind him
  and is suddenly somewhere else, Gas Guy's cloud catches fire at the end.
- **Keepers act them out**: throw, heave, stomp, sweep, shout, dash, raise, flex, aim, point.
- **Real little 3D models** for the 39 things that used to be flat emoji (cameras, planes, cans, coins, crowns...), in
  the auto weapons, moves and supers. The hallucinations in the Badlands keep their emoji on purpose. Motes are gems.
- **Smoke, sparks, fire and dust** that take the light, soft-edged beams, and shockwaves. Supers send out rings and a
  dozen of the keeper's own things; the camera no longer has buddies standing in front of the keeper's face.
- Nothing stands on the spot where a run starts, and rocks and bins duck when you walk through them.

### The picture (`src/gfx.js`, `src/land.js`)

Built on top of the Rootdeep 64 engine, in this game's own copy.
- **Sharp instead of 240 lines**, with smooth edges and rounded models (every box and ball in the game).
- **Real lighting, worked out per pixel.** Your light falls on whatever is near you: buddies, ground, grass. Explosions,
  Guardians and tasks give off light too. The moon casts shadows, and your own light throws long ones off whatever stands
  near you.
- **A made ground for each of the 18 places**: grass, cobbles, planks, slabs, snow, sand, tiles, a court, metal with lit
  seams, and rock with embers in the cracks, with bumps and shine. Grass sways and parts round you.
- **Air**: fireflies, snow, embers, dust, spores, drizzle and low mist, depending on the place.
- **Glow and colour**: bright things glow, and each place has its own colour grade.
- **SETTINGS > SCREEN > GRAPHICS**: AUTO, CLASSIC, LOW, MEDIUM, HIGH. AUTO starts at HIGH on a computer and MEDIUM on a
  touch screen and steps down by itself if the frame rate drops. CLASSIC is a small, chunky picture for slow devices.

### Deeper runs (`src/deep.js`)

- **Evolutions.** A sprout kind at LV 5 plus the thing from home it pairs with offers an evolution at your next level-up:
  Ember Toss + Marcus's Wrench = BONFIRE, Peb Drop + Acorn Cap = ROCKSLIDE, Dew Ring + Trail Boots = WHIRLPOOL,
  Zip Line + Moon Pebble = THUNDERHEAD, Leaf Patch + Erin's Tea = THE GARDEN, Lucky Star + Nectar = METEOR SHOWER. The
  cards and the pause screen say what goes with what. Evolved sprouts are bigger and glow.
- **Eight more finds:** Bramble Coat, Stopped Watch, Horseshoe, Spare Battery, Berry Jam, Loaded Dice, Picnic Blanket and
  Toolbox (21 finds in all).
- **Something to do.** Three times a run (1:15, 2:45, 3:45) you get one of four tasks: hold a circle, catch a golden
  buddy, wake three stones, or take a dare (twice the dark, twice the motes). An arrow points the way. The first three
  pay a gift, motes and 4 seeds; the dare pays 4 seeds and whatever you can pick up.
- **Guardians that fight their own way.** 17 of the 18 have their own set of three or four attacks, out of 12 new ones and
  the cartridge's three. Whatever is about to land on the ground is drawn in red first. At half health they wake up
  properly and do more. Pythorn keeps the cartridge's own attacks.
- Guardians have more health than before (2.6 times; Pythorn 1.8 times), and a big burst inside one second counts for
  less past a point, so the fight lasts long enough to be one.

### Buddies that move (`src/rig.js`)

- Every buddy, big one and Guardian used to be one stiff shape that slid along. Now they walk, gallop, flap, roll, hop
  or shake along on treads, in step with the ground they cover. They swing when they reach you, rear up before a charge,
  raise an arm before they shoot, flinch when hit and wobble when stunned. Weapons stay in the hand.
- Nothing was modelled again: the rig looks at the shapes each buddy was built from and works out which are legs, arms,
  wings, rotors and tails. The movement happens on the graphics card. Friends and the Collection move too.
- Dark buddies are lifted and have a cool edge light, so they no longer read as holes in the ground. The keeper is drawn
  up to 40% bigger on tall phone screens (looks only; hits are the same).
- The Clanker Yard, Winter Wood and Empty Mall floors are darker, so your light shows on them.
- Everything that shares a model is drawn in one go (`src/engine.js`). With a full swarm that is about 65 draw calls a
  frame, shadows and glow included, instead of about 1,390.

### A longer Keeper's Trail (`src/trail.js`)

The newer places and keepers are earned now instead of all open from the start. The trail has 58 steps (was 30).
- **Places:** Crooked Hollow, the Block and the Ember Wastes are open from the start. Squire's Woods, the Clanker Yard
  and the Ohio Badlands keep their own steps. Every other place opens when you light a place next to it on the map, so
  you choose your own way across.
- **Keepers:** the 29 newer keepers join two or three at a time: for 5, 10 and 20 expeditions, for lighting 2, 3, 4, 5,
  6, 8 and 10 different places, for 1500 and 3500 buddies calmed, 10 big ones, 25 supers and 5 Guardians lit. The
  Keeper Before is last, for lighting every place. The cartridge's own keepers keep their own steps.
- **Saves from before keep everything.** A profile that had already played when this came in gets the new steps marked
  done, so nobody loses a keeper or a place. New profiles start at the start.
- Holding SUPER for two seconds on the trail screen still opens everything.

### Places

| Place | Opens when | Buddies | Elites | Guardian |
|---|---|---|---|---|
| Crooked Hollow | always | the cartridge's own | the cartridge's own | Pythorn |
| Squire's Woods | first Guardian lit | Volthare, Magmoss, Tidebud, Grublet, Root Beetle, Mothshade | the Grub Mother, the Drowned King | Stonesquire |
| The Clanker Yard | Squire's Woods won | Bits, Drones, Darts, Clanker v0.67, Plated, Carriers (split into Bits), Loaders | Unit 404, the Harvester | Bottie Prime |
| The Ohio Badlands | the Yard won | the hallucinations (Sharkini Croissantello and friends) with emoji over their heads | Clank Clank 3000, Final Brain Rot, a hallucination named Gerald, the Council | the Algorithm |
| The Block | always | Outdoor Cat's animals: rats, squirrels, alley cats, crows, the Raccoon Crew, geese, skunks, owls, hawks, coyotes, deer | the Loose Dog, Big Tom | the Dumpster King |
| The Ember Wastes | always | Cindercaps, Ember Wisps, Cuyapups, Spore Spitters, Puffcaps, Embercaps | Cuyaflare, Fernhowl | Bloomboar |
| Gloom Hollow | always | Glass Mites, Shardlings (split into mites), Besslings, Grasskins, Bubble Crabs, Tidestags | Bessie, Mossman | Auricorn |
| Thornback's Hollow | always | Grublets, Root Beetles, Bonehounds, Spore Spitters, Mothshades | the Grub Mother (Overgrown), the Drowned King (Icebound), the Hollow Keeper | Old Thornback |
| Bottie's Tower | always | Bits, Stealths, Patchers, Drillers, Shielders, Hardcases | the Scraper, Lil Bottie, Foreman.exe, Shift Manager, Supervisor 404 | Bottie |
| Zephyr Peak | always | a bit of everything | Auricorn, Volthare, Bloomboar, Embercap | the First Keeper |

### New keepers

From the Keeper's Trail: Louie, the Sprout King, Pip, the Elder, Points, Grok, Fable and Astra.

Open from the start (`src/roster.js`), each with a move, a passive, two supers and their own lines:
- Grok Fable Astra's cast: the Doomscrolling Hero, Kael, David (Oracle of Time), Conspiracy Carl, Lord Grindset, ???
  (Trench), Deb, Marc the bookie, Bobby Screwdriver, Big Eth, Brad Headline, Triston, Detective Slopez, Nick Land,
  Ribbert, Byron Pains, Dr. Chromewell, Bessie · Live.
- Sproutwild and Outdoor Cat: Kiss, the Dome Guard, Gas Guy, the Crow, Opie (every move and super is somebody
  else's), the Keeper Before.
- Mama's kids: Ruby and Bean.
- Knockout's WAR CRIMINAL city scene: Ben Gvir, Trump and Fenty (half Bibi, half cyborg). Ben Gvir only says the two
  things he has really said, the same rule as Knockout. Trump's resort line is Knockout's. Gvir's second super brings
  all three onto the field together.

### Also

- 3D field: moonlit meadow, fog, the keeper's light as a warm pool that shrinks as your light runs down, buddies dim
  until lit with glowing eyes, props from the cartridge's own placement hash.
- Models: Will, Erin, Marcus, Ranger, Scout, Louie, the six sprouts and Will's bike are Rootdeep 64's. Derek, Mama,
  Corbin, Bibi, Lil Bottie and Ruby are new figures on the same jointed body. The buddies, Pythorn (a segmented snake),
  the Flow Pros truck, the Yukon and Erin's paper plane are new.
- Supers: the cartridge's cut-in (bands, the name slamming in, the keeper's line) over a 3D close-up of the keeper.
  The cartridge's hand-drawn super scenes (the Hasbara desk, Ruby's tantrum and so on) are **not** recreated; the
  super's effect on the field is.
- Menus keep the cartridge's layouts, redrawn crisp, over a 3D camp scene (or the chosen keeper on the keeper screen).

## Files

- `src/engine.js`, `src/anim.js`: copied from Rootdeep 64 (`rootdeep64/` on its branch), then changed here only: the
  renderer's state object is named `GL3` instead of `RN` (the cartridge's rules already use `RN`), shapes are rounder,
  and the drawing itself moved to `gfx.js`. Rootdeep 64's own copy is untouched.
- `src/gfx.js` (shaders, lights, shadows, glow, quality levels) and `src/land.js` (grounds, grass, air, colours): new.
- `src/ui.js` (type, buttons, portraits, the display and the main menus), `src/fonts.js` and `fonts/`: new.
- `src/moves.js` (the 47 moves, how they are acted, particles, beams, super landings) and `src/things.js` (the little
  models): new.
- `src/deep.js` (evolutions, the newer finds, tasks, Guardian attacks): new.
- `src/rig.js` (which shapes are limbs, and the poses): new.
- `src/fx.js`: the weapon-trail part of Rootdeep 64's fx.js (anim.js calls it).
- `src/sim.js`: the cartridge's rules. `src/audio.js`, `src/input.js`, `src/models.js`, `src/draw.js`,
  `src/main.js`, `src/shell.html`: new for this game.
- `src/roster.js` (six more places, their buddies, elites and Guardians, 29 more keepers), `src/models3.js` (their
  models, grounds and props) and `src/chaos.js` (see CHAOS above): new.
- `src/sig.js` (auto weapons), `src/talk.js` (bios, lines, conversations), `src/worlds.js` (the eight newest places,
  their foes, models, grounds and props) and `src/map.js` (the world map): new.
- `src/trail.js` (the longer Keeper's Trail: places open along the map, the newer keepers join for milestones): new.
- `src/menus.js` (profiles, settings, collection, records, credits, the new title and pause menus): new.
- `src/places.js` (the new places, their buddies and Guardians, the new keepers and trail goals) and
  `src/models2.js` (their models, ground and props): new.
- `src/engine.js` also reserves the space under the picture for phone controls only when a touch screen is seen.
- `test/trail.js` (a fresh save starts with Will and three places, lighting a place opens its neighbours,
  milestones bring keepers, a save from before keeps everything, a new profile starts fresh).
- `test/look.js` (typefaces load, all 85 portraits and icons are made, no words run off four shapes of screen).
- `test/moves.js` (every A move goes off, cleans up after itself, and is measured against the others).
- `test/gfx.js` (every place at every picture quality, the WebGL 1 fallback, AUTO stepping down).
- `test/deep.js` (every evolution, find, task and Guardian attack; about a minute).
- `test/weapons.js` (every auto weapon alone, measured; about 40 seconds for all 47).
- `test/balance.js` (a bot plays whole expeditions; `node balance.js will,fenty hollow,yard 0,1,2 2` for keepers,
  places, difficulties and runs each; prints who did the damage in each place. `BUILD=1` picks cards sensibly instead
  of at random).
- `test/menus.js` (first launch, making, switching, renaming and deleting profiles, every settings tab, settings
  surviving a reload, collection, records, credits, settings from pause; phone, desktop and landscape) and `test/ui.js`
  (every main screen at desktop and phone sizes).
- `test/sig.js` (every keeper's auto weapon at level 1 and 13), `test/worlds.js` (the map and its moves, a run in each
  of the eight newest places with every big one spawned, the Guardian waking).
- `test/chaos.js` (every keeper from roster.js: move and both supers; every new Guardian waking), `test/roster.js` (every place and new keeper, both supers), `test/smoke.js` (keyboard run: title, story, pick, play, cards, super, Guardian; `node smoke.js port` or
  `node smoke.js land`) and `test/touch.js` (phone profile: menus by tap, A button). Both take screenshots.

## Status

Playable. Progress guess: about 60%. The roster, the map and the auto weapons are in; the balance is not.

Checked (headless Chromium with software WebGL, short runs only): the title, story, keeper screen, play, level-up
cards, a super and the Guardian waking all draw with no script errors, in a 430x932 portrait window, a 932x430
landscape window and an iPhone 13 touch profile. Menus work by tap; the A button fires the keeper's move.

Roster pass (same setup, `test/roster.js`): with everything unlocked, the keeper and place screens, all four places,
the eight new keepers' moves and both supers each, and the four Guardians waking all ran with no script errors.
Stonesquire and Bottie Prime were beaten by setting their health to 1; the Algorithm and Pythorn were not.

Chaos pass (same setup, `test/chaos.js`): all 29 new keepers' moves and both supers, in the six new places, and the
six new Guardians waking, ran with no script errors. The older tests still pass.

Auto weapon, map and worlds pass (same setup): all 47 auto weapons at level 1 and 13, the map's moves, a run in each of
the eight newest places with every big one spawned and the Guardian waking, and close-up screenshots of every new foe and
Guardian, with no script errors. The older tests still pass.

UI pass (`test/ui.js`, same setup): title, keeper screen, map, play, level-up cards, the super cut-in and field,
pause and the report, at 1440x900 and 1920x1080 desktop windows, a 430x932 phone and a 932x430 landscape window, with
no script errors. Fixed from it: the keeper bio was cut off mid-sentence on short screens (now shown only when it fits),
the map's region names overlapped place names, the map was squeezed in landscape, and OVERKILL piled up on the field
(now at most one every 0.6 seconds).

Menus pass (`test/menus.js`, same setup, at 430x932, 1440x900 and 932x430): first launch, making a profile by typing,
picking an avatar, a second profile starting with an empty save, switching back to the first save, rename, delete
(asks first, default is no, the last one can't be deleted), every settings tab, changing shake, volume, difficulty and
the frame rate counter, all of that surviving a reload, collection, records, credits, and settings from pause and back,
with no script errors. Not checked: how the difficulty and swarm settings feel in a real run, and sound (mute and volume
were only checked as saved values).

Balance pass (`test/balance.js`, same setup): a simple bot plays whole expeditions with no rendering, steering away
from buddies and shots, picking up motes when it is safe, and using its move and super when ready. About 450
expeditions across all 18 places and four keepers (Will, Erin, Fenty, Ranger). The bot plays worse than a person, so
the numbers are only used to compare places with each other, with Crooked Hollow (the cartridge's own, not changed) as
the yardstick. What it found and what changed:
- **Bug: two different foes were both called LOADER.** The Harbor's 900-health big one replaced the Clanker Yard's small
  Loader, so after 2:30 the Yard spawned big ones as ordinary buddies and no run ever reached Bottie Prime. The Harbor's
  one is now `DOCKLOADER` inside the code (still called LOADER on screen). The Yard went from 0 of 24 runs reaching the
  Guardian to 5 of 12 won.
- Several newer places opened with foes much stronger than the cartridge's first buddy, and a few fast zigzaggers did
  most of the damage. Made gentler: Pit Fodder, Pit Bat and Guild Thug (Blood Pit), Crew Bruiser and Poacher
  (Harbor), Hooper and Loose Ball (Cages), Wolf (Winter Wood), Knifer and Runner (Halloran Alley). Pit Bats, Loose Balls
  and Runners now arrive a little later; Gunners from 1:00 instead of 0:30.
- Shots from shooting buddies fly a little slower and come every 4.5 seconds instead of every 3.
- Average time survived by the bot (seconds), before and after: Harbor 155 to about 290, Blood Pit 153 to about 225,
  Winter Wood 217 to 296, Cages 221 to 262, Halloran Alley 192 to 218. Crooked Hollow is about 280 to 320.
- Difficulty works in the right order: on CHILL the bot won every run in Hollow, the Block and the Yard; on CHAOS it
  won fewer than on NORMAL.
- Not changed: the Block is the easiest place by far (the bot won 19 of 24 there, against about 6 of 24 in Hollow).
  Erin dies earliest of the four keepers, but she starts with Leaf Patch, which heals you while you stand in it, and
  the bot never stands still; a person probably does better with her. She and the levelling curve are the cartridge's
  own, so they were left alone.

Weapon and movement pass (`test/weapons.js`, `test/balance.js`, same setup). Each auto weapon was measured on its own with
the bot steering, at four points of a run:
- Before, the strongest did about 10 times the damage of the weakest. The homing ones (Erin, Bibi, Corbin, the Hero,
  Slopez) did about a sixth of a typical weapon, and the Crow's pets a quarter. Now the gap is about 2.5 times.
- Homing shots and the Crow's birds burst on what they hit, and send more as you level. Spiral shots go through more
  buddies as you level, chains start in more places, orbits, walls and cones grow, and novas hit Guardians harder. A few
  of the strongest came down (Chromewell, Grok, Trump, Ribbert).
- That was Erin's problem too: the bot won 2 of 36 with her before and 8 of 12 straight after.
- The Block is no longer the easy one: the bot won 19 of 24 there before, 8 of 16 now. Its animals are tougher.
- Halloran Alley: 5 of 16, the same as Crooked Hollow in the same run. The Blood Pit: 6 of 16. Squire's Woods: 5 of 16
  after slowing its quickest hare. The other places were only run four times each; all but Thornback's Hollow (3 of 16) were
  won at least once in four.
- All ten test scripts ran with no script errors, and the game still draws on a browser without batched drawing.

Deeper runs pass (`test/deep.js`, `test/balance.js` with `BUILD=1`, same setup): all six evolutions are offered and raise
damage, six of the eight new finds do what they say (Loaded Dice and Spare Battery only change a number and were not
measured), all four tasks can be won and run out cleanly, and every Guardian used every attack in its set and reached its
second half. Ground attacks warn, hit inside and miss outside. With sensible picks the bot got about one evolution and
two or three tasks a run, won 38 of 64 runs over eight places, and the Guardian fight took about 43 seconds in the
middle case (12 before the extra health). All eleven test scripts ran with no script errors.

Picture pass (`test/gfx.js`, same setup): all 18 places at LOW, MEDIUM, HIGH and CLASSIC draw with no WebGL errors, none
too dark or burnt out; the fallback for browsers without WebGL 2 works; AUTO holds when frames are quick and steps down
when they are slow. All the other test scripts ran with no script errors on the new picture. Speed on a real phone is
not known: this was all drawn in software.

Moves pass (`test/moves.js`, same setup): all 47 go off and clean up with no script errors. The strongest did about 35
times the damage a second of the weakest before; now about 7 times, with Marcus's and Gas Guy's clouds still at the top.
In the middle case a move does somewhat more than it used to, but the bot's results barely moved: 25 of 48 runs won
over six places, Guardian fights about 30 seconds.

Interface passes (`test/look.js`, same setup): 85 portraits and icons made, with and without WebGL2, and nothing written
off the edge at four screen sizes. Drawing the display costs the same as the old one did.

Not checked yet: whether the new keepers and places are fun (the balance pass only compares them with a bot), a person playing a full expedition, every keeper's move and both
supers for each, a real phone, a real controller, sound, and frame rate on a phone (the test machine renders in
software). With up to 240 buddies, flying chunks and splats on screen, frame rate on a phone is the biggest
unknown. Winning against any of the fourteen newest Guardians has not been tried.

Known rough edges:
- The emoji over the hallucinations use the device's emoji font, so they look different on each phone.
- The map's region labels at the edge of the screen are cut off until the camera pans over.
- Orbit and wall weapons still do less damage than most, though they also keep buddies off you.
- Thornback's Hollow may be the hardest place now (see the weapon pass).
- Nothing on the map is locked: the eight newest places are open from the start.
- Zephyr Peak's snow is very bright.
- Zipwig's paper wings are single-sided and vanish from some angles.
