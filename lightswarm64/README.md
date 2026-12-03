# Lightswarm 64

Lightswarm (cartridge 6 of Pocket Lantern) as its own game, rebuilt in 3D on the **Rootdeep 64 engine**.

You walk. The sprouts do the throwing. Carry the light through Crooked Hollow for five minutes, calm the dim buddies,
pick upgrades as you level, and at 5:00 light the place's Guardian. Ten places, forty-seven keepers, and far too much
on screen at once.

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

### Places (pick one after the keeper, once a second one is open)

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

- `src/engine.js`, `src/anim.js`: copied from Rootdeep 64 (`rootdeep64/` on its branch). The only change: the
  renderer's state object is named `GL3` instead of `RN`, because the cartridge's rules already use `RN`.
- `src/fx.js`: the weapon-trail part of Rootdeep 64's fx.js (anim.js calls it).
- `src/sim.js`: the cartridge's rules. `src/audio.js`, `src/input.js`, `src/models.js`, `src/draw.js`,
  `src/main.js`, `src/shell.html`: new for this game.
- `src/roster.js` (six more places, their buddies, elites and Guardians, 29 more keepers), `src/models3.js` (their
  models, grounds and props) and `src/chaos.js` (see CHAOS above): new.
- `src/places.js` (the new places, their buddies and Guardians, the new keepers and trail goals) and
  `src/models2.js` (their models, ground and props): new.
- `src/engine.js` also reserves the space under the picture for phone controls only when a touch screen is seen.
- `test/chaos.js` (every keeper from roster.js: move and both supers; every new Guardian waking), `test/roster.js` (every place and new keeper, both supers), `test/smoke.js` (keyboard run: title, story, pick, play, cards, super, Guardian; `node smoke.js port` or
  `node smoke.js land`) and `test/touch.js` (phone profile: menus by tap, A button). Both take screenshots.

## Status

Playable. Progress guess: about 55%. The roster is all in; the balance is not.

Checked (headless Chromium with software WebGL, short runs only): the title, story, keeper screen, play, level-up
cards, a super and the Guardian waking all draw with no script errors, in a 430x932 portrait window, a 932x430
landscape window and an iPhone 13 touch profile. Menus work by tap; the A button fires the keeper's move.

Roster pass (same setup, `test/roster.js`): with everything unlocked, the keeper and place screens, all four places,
the eight new keepers' moves and both supers each, and the four Guardians waking all ran with no script errors.
Stonesquire and Bottie Prime were beaten by setting their health to 1; the Algorithm and Pythorn were not.

Chaos pass (same setup, `test/chaos.js`): all 29 new keepers' moves and both supers, in the six new places, and the
six new Guardians waking, ran with no script errors. The older tests still pass.

Not checked yet: whether the new keepers and places are fair or fun (numbers are first guesses), a full five-minute expedition start to finish, winning against Pythorn, every keeper's move and both
supers for each, a real phone, a real controller, sound, and frame rate on a phone (the test machine renders in
software). With up to 240 buddies, flying chunks and splats on screen, frame rate on a phone is the biggest
unknown. Winning against any of the six new Guardians has not been tried.

Known rough edges:
- The keeper is small on the field on a phone; the camera may want to come in closer.
- Some buddies (Clover Imps especially) read as dark shapes; they may need more colour.
- The emoji over the hallucinations use the device's emoji font, so they look different on each phone.
- The Clanker Yard ground is bright; the keeper's light pool is hard to see there.
- New keepers and places are open from the start rather than earned on the Keeper's Trail.
- Ten places make the place list tight on a short landscape screen.
- Zephyr Peak's snow is very bright.
- Zipwig's paper wings are single-sided and vanish from some angles.
