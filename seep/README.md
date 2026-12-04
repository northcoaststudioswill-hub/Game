# THE SEEP — a Pocket Lantern story

A party RPG set on Hearthside Street on Day 101, after *See One, Send One* ends.
The slopverse is seeping back into town. Will, Erin and Louie go and deal with it.

Status: **rig-verified, awaiting Will and Erin's verdict.** It has been driven
end to end by a headless browser (both campaigns, simulated Xbox pads), not yet
played by a person on a couch.

## Play

Open `seep/index.html` in a browser. One file, no server, no libraries.
Plug in Xbox controllers before or after loading.

| | Xbox | Keyboard | Phone |
|---|---|---|---|
| Move / point a wheel | Left stick | WASD | Left thumb, anywhere on the left |
| Camera turn / zoom | Right stick | Arrow keys | Drag the picture, pinch to zoom |
| Talk / confirm / aim / send | A | Space or Enter | A (or tap the picture on "next" screens) |
| Back | B | Esc or Backspace | B |
| Replant the front sprout | X | F | X |
| End turn | Y | R | Y |
| Cycle moves / targets / leader | LB RB, or D-pad left/right | Q E | LB RB |
| Quick wheel (street) / LOOK at anything (fight) | LT | Z | LT |
| Move wheel (fight) / name tags (street) | RT | C | RT |
| Feed a pate to whoever is most hurt / journal | D-pad up / down | I / K | from the quick wheel |
| Reset camera | L3 | X | |
| Isometric / third person | VIEW or R3 | V or G | VIEW |
| Pause: party, bag, journal, map, options, controls | START | P | MENU |

Wheels: hold the trigger, point with the stick, let go to choose (or tap the
trigger to latch it open and press A).

On a phone held upright the picture sits wide across the top and the whole pad
sits underneath it, like Rootdeep 64. Held sideways the pad moves into the
corners and the HUD shifts out from under your thumbs.

OPTIONS (title screen and pause): sound, music, difficulty (gentle / keeper /
thorny), camera mode, camera speed, invert X/Y, text speed, battle speed, how Y
ends a turn (ask / hold / one press), auto end turn, name tags, HUD size,
rumble, screen shake, swap A/B, touch button size and opacity. Saved in
`seep.options.v1`.

Login works like Drawerbound: press A to take a seat, pick account 1–4
(Y renames it), then the first seat hosts and picks CONTINUE / NEW STORY: WILL /
NEW STORY: ERIN. Guests ready up. Profiles and the save live in the browser's
localStorage (`seep.profiles.v1`), inside the host's account.

Up to four players. Seat 1 plays the story's keeper, seat 2 the other keeper,
seats 3–4 the next party members. With one player you drive everybody.

## The rule (no dice anywhere)

**SEE ONE, SEND ONE.** Every hero carries a row of sprouts. You can see the
front one. Every action sends it:

- sprout type matches the move's type, or it is LUCKY → **BLOOM** (×1.5 and the move's bloom extra)
- it is a SLOP sprout → **FLOP** (half strength, the slop sprout is gone)
- anything else → a clean hit

The sent sprout walks to the back of the row. X replants (front to back) once
per turn. Three blooms fill GLOW for a SUPER. LIGHT pays for spells.
Because you can see the row, the damage number shown while aiming is exact.
Talk choices marked `SEND n TYPE` spend sprouts until you REST at the Lantern.

Erin's SHOW THEM THE LIGHT removes a weakened slop thing without a fight
and counts toward the third ending.

## Layout

```
seep/
  build.py        concatenates src/*.js into src/shell.html -> index.html
  index.html      the built game (commit it; it is what gets published)
  src/
    shell.html    page, CSS, touch pad
    00_engine.js  Rootdeep 64 renderer (lifted as-is), input, audio, HUD text
    10_models.js  people, dogs, creatures, world builder
    20_data.js    moves (M), HEROES, FOES, statuses, surfaces, items, keepsakes
    30_core.js    profiles, run state, camera, FX, exploring, dialogue
    35_combat.js  turns, aiming, the row, AI, boss scripts, combat HUD
    32_wheel.js   the radial wheels
    40_story.js   acts 1-3: quests, areas, fights, conversations
    45_story2.js  act 4: the other cartridges, their bosses, capsule machine, map
    49_more.js    border dressing, region light, fades, the opening, arrival scenes, fight beats
    50_pretty.js  the dressing pass: decor kit, per-map props, cartridge shells, slop stains
    51_glitch.js  the slip: screen tears, Grok/Fable/Astra slip-ins, set pieces, ELEVEN WORDS
    52_slip2.js   the slip in the rules: copies, reshuffled fights, Astra's thirty seconds, the scrolling Page
    53_bench.js   the bench: three conversations with each of fourteen people, and BOND
    54_notes.js   the other mornings: seven notes Will and Erin left themselves
    55_town.js    THE HEARTHSIDE LEAF (reactive newspaper), Derek's lamp, Day 102 epilogues
    56_marcus.js  Marcus's comments and clouds, THE ORACLE'S LEDGER, cloud shadows / butterflies / ground
    57_knacks.js  tricks (feats), know-how (tagged lines and fight edges), sparks, breathers, NUDGE / LEG IT
    58_bg.js      SNAP BACK reactions, SNEAK and ambush, THE SLIVER (tempting powers)
    59_patch.js   level-ups as Will's patches: HEARTHSIDE v1.x.y patch notes, major versions
    61_cast.js    the cast, cut to six: CUT table, guest fights, the ten's jobs on the street
    62_six.js     the six, deeper: THE SHOWING (Sav), THE LAST PERCENT (Lil Bottie), area lines for Sav, Bottie, Louie
    63_mistake.js MISTAKE BAY: the sitcom's regulars (Zeke, June, Beef, Brick) on the east beach, and the fight
    64_cine2.js   the cinematic camera (shots, close-ups on the speaker, timed beats, slop pools), the new first morning
    65_converge.js  channel bleeds, playable Mistake Bay regulars, the bracket tease
    66_fates.js   three Mistake Bay outcomes, a loose end and a choice for each of the ten, ending lines
    67_chance.js  twelve one-time cutscenes drawn by chance while exploring
    68_street.js  home on Hearthside: companions at the Lantern, head home from anywhere, the neighbour builder
    69_edges.js   each of the ten says they have a job when they throw in
    70_cinema.js  boss reveals, finishing blows, hero shots, chapter cards, the credits drift
    99_boot.js    boot() and window.SEEP. Must stay last: the title screen builds the valley.
    48_world.js   the connected valley: region offsets, the three new stretches, wild fights, routing
    47_cine.js    cutscene steps, interludes, camp scenes, points of interest, barks
    46_oracle.js  the villain: hatches, the Oracle's tunnels, cellar, Hour Garden, throne fight, endings
    50_screens.js title, login lobby, pause menus, frame loop
```

Rebuild after any edit: `cd seep && python3 build.py`.

## For the next Claude

- Console handle: `window.SEEP` (run state, `startFight(id)`, `enterArea(id)`,
  `runTalk(id)`, `setF(flag)`, `recruit(id)`). `window.__speed = 6` runs the sim
  six steps a frame for sweeps. `window.__pads` can stand in for real gamepads.
- Errors caught by the frame loop land in `window.__err`.
- Talk scripts: `['who','line']`, `{q:[{t,go,send:[type,n],need,if,do,once}]}`,
  `{l:'label'}`, `{go}`, `{if,go}`, `{do}`, `{end:1}`. A `go` only reaches labels
  in the **same** script (this bit once already).
- Canon move names (SELFIE FLASH, MAZEL TOV LASER, BIKE LANE, TOWEL WHIP,
  LEASH LASSO, SPROUT STAMPEDE, HYDRO JET, DAB CLOUD...) are kept as they were.
  Do not rename them.
- What is canon and what is new: the cast, Hearthside Street, the slopverse
  look, Grok/Fable/Astra, Kael, David, King Bibi, Lil Bottie and The Algorithm
  come from the other games. The slop creatures (Bitebloom, Clog, Helping Hand,
  the Hallucination, the House That Was A Horse, the Unrendered, the Hollow
  Keeper, the Toothbed) and all of this game's dialogue are new, written here.

## The story, in order

The villain is **David, Oracle of Time**, written as he is in Guttercrown: he turns
the clock back, everything is on account, he owns the day. Day 101 has not ended
because he keeps rewinding it, and the slop is what a day turns into when it has been
used four hundred times. It seeps up through his tunnels: a clock over a hatch in every place.

1. **Day 101** - Hearthside Street. The front flower bed bites. A stopped clock stands where no clock was, with a note signed "D."
2. **The neighbours** - town, meadow, woods. Grok, Fable, Astra, Kael, King Bibi, Lil Bottie, and a wizard in the Hour Garden who will "lend you his hours".
3. **The For-You Page** - your own slop double, then The Algorithm. It was only a tenant.
4. **Every world fell into one sky** - David takes his hours back (he leaves the party if you recruited him) and
   calls in every cartridge on the Pocket Lantern shelf. The hatches open: THE ORACLE'S TUNNELS link every place.
   Four sun shards: THE NORTH COAST (Pebble Beach, the Wending Lake, Bessie, the North Light),
   THE ROOTDEEP (the Grub Mother can be talked down; the Drowned King), THE ROOFTOP (Knockout arcade ladder;
   Louie is the final boss), SUNKEEP (alphas, the First Keeper).
   Side: THE JUNK DRAWER, THE LONG BEDS (wave defence around the Garden Heart), TENT FOUR (Roko's Basilisk),
   THE ORACLE COLLECTS (his five collectors in the Fallen Tunnel), the capsule machine, Patch & Plate.
   Whoever you are not walking with turns up where they would be: Marcus at the job site, Sav on the roof, Bibi under his old dome...
5. **Your hour is up** - relight the North Light so everyone comes. Down the Long Stair (the whole cast is on it),
   through the Oracle's Cellar (four hundred stopped clocks), out the wrong door into THE HOUR GARDEN:
   the ten souls he kept, then David on his throne. He does not get up until he has to. While a stopped clock
   stands he turns the fight back; each stretch he replays a villain you already beat (YESTERDAY, AGAIN);
   every round somebody on the bench answers the call. Three endings; the third needs 10 things shown the light.

### One valley

The outdoor maps are one continuous world (`48_world.js`). Hearthside Street sits in the middle; the town is west
of it and the North Coast west of that; the meadow is east, the woods north of the meadow, Sunkeep beyond the woods.
Three new stretches join them up: THE NORTH MEADOW (the Crooked River and its three bridges, Lantern Field,
Sunny Orchard, Dew Pond, Thornback's Hollow, the ruins, the Old Camp where you can rest), THE SOUTH ROAD (the
overpass, the gas station shop, the bus stop, the end of the road) and THE ZEPHYR FOOTHILLS (the switchbacks,
Ember Vents, Gloom Hollow). Slop packs stand in the open country and fight you if you walk into them.

You go *into* the house, the junk drawer, the rooftop (TV), the For-You Page, the Rootdeep (Root Door, or the back
of Thornback's Hollow), the Oracle's tunnels (any hatch, or Gloom Hollow) and the Hour Garden.

How it is built: each region still has its own builder and its own local coordinates. The world area builds every
region with its own mesh, offsets it by `O[id]`, and merges solids, neighbours, things and triggers. `enterArea`,
`startFight`, `saveRun`, the cutscene camera and the gold marker translate through `WP()`. `G.area` is the region
the leader is standing in. The coast and Sunkeep stay shut until act 4; everything else opens after the first morning.

### Joins, the opening, beats (`49_more.js`)

- **Joins**: ground colour bleeds across every border, cliffs line the sea side, signposts stand where roads cross,
  the light shifts in the woods, on the coast and up the mountain, and going indoors or underground fades through black.
- **Opening**: studio card, a two-line cold open from the dark ("7:01." "...Again, then."), title, DAY 101, the
  morning, a dream question whose answer David quotes back at the throne, then a pan across the street
  (Thornback, the clock that was not there yesterday) into the first fight.
- **Arrivals**: the first time you walk into each region there is a short scene.
- **Beats**: fights have lines on a strip under the turn order, by round (`BEATS[fightId]`). The first fight uses
  them to teach the controls.

### Dressing (`50_pretty.js`)

Every map is dressed with a small decor kit (`D.*`) scattered by seeded `strew()` that keeps off roads and solids.
Each map carries what says where it is from: bunting and hopping sprouts on Hearthside, festival tents and THE STAPLE
in the meadow, shells, reeds and boats on the coast, mushrooms/crystal/ember biomes in the Rootdeep, P1/P2 marks and
spotlights on the Knockout roof, flags and full water bowls at Sunkeep, paperclips and a bus-length pencil in the
drawer, brass pipes, clocks and the hourglass seal in David's tunnels and garden. Worlds that fell in have a
half-buried cartridge labelled FELL OUT OF: <game>. Slop stains (`seep()`) grow with `G.flags.seep`.

### The slip (`51_glitch.js`)

- `glitch(level,seconds,message)` tears the screen (bands, render cubes in the world, the wrong light, a typed
  message). Talk steps: `C.glitch(level,msg)`, `C.slip(id,model,x,z)`, `C.unslip(id)`. The Screen Shake option
  switches the canvas tear and tint off.
- **Early slips**: Astra, Grok and Fable each fall through after a fight in act 1, before you have met them, and
  leave. Later fights end with a set piece (the woods fail to load, the dome buffers, the Page scrolls you past
  drafts of your street, a third health bar on the Knockout roof, Astra holding a second still in the tunnels).
- **Slip-ins**: in most fights one of the three drops in for a single move on a set round (`IN[fightId]`): Grok
  lands on the biggest foe, Fable guards everyone, Astra renders the worst-hurt keeper again.
- **Cartridges**: the first time into the Rootdeep, the roof, the drawer and the Page there is an INSERT CARTRIDGE
  scene. The Long Stair loops once (STEP 451) before it lets you down.
- **ELEVEN WORDS**: round 5 at the throne. Grok said early on that somebody typed eleven words and three answers
  came out at once. The words appear, and the three answer: a hit, a guard, and everyone healed with one stopped
  clock set ticking. Each time David turns the day back the whole screen rewinds with him.
- **Fights load wrong** (`52_slip2.js`, `MOD[fightId]`): a foe renders twice (the copy has 1 HP and flickers), the
  field reshuffles, or Astra moves a hit thirty seconds early (a guard on the worst-hurt keeper). On the For-You Page
  the floor scrolls you backwards every few seconds until the Algorithm is beaten. Anyone who slipped in flickers.
- **Ambient**: once the seep has started the valley slips on its own every minute or so, more often as it worsens,
  sometimes with one of the three standing there for three seconds in the wrong tab.

### The bench (`53_bench.js`)

By the Great Lantern there is a bench (SIT). It offers up to three of the people you have recruited who have something
to say. Fourteen people (`BT`), three talks each: the first any time, the second from act 3, the third from act 4.
They are about who each person is: what Louie's ten is, why Marcus walks the street at night, Derek's list, Mama's
notches in the counter, Fable's one page that says No, what Astra saw past thirty seconds. Finishing all three
sets `bond_<id>`: that person starts every fight guarded, and David mentions the bench at the throne if you have
three bonds or more. All of it is new writing and Will's to keep or strike.

### The other mornings (`54_notes.js`)

David turns the day back but not the wear on things. From act 2 there are seven notes in the valley (pale light with
a green core), all in Will's and Erin's own hands, from mornings they do not remember: tallies inside the wardrobe,
SAY IT TODAY cut into the porch rail (with a choice to say it), VALVES FIRST under the diner counter, a groove one dog
wide, W + E carved down a whole tree, a commit log / sowing trial on a rock, and a page under a stone signed "us, #411".
Finding all seven plays a scene and sets `morn_all`: the throne fight starts with one clock already cracked, and
David has something to say about cutlery. New writing, Will's to keep or strike.

### The street answers back (`55_town.js`)

- **THE HEARTHSIDE LEAF**: a newspaper box on the street. Staff: one sprout. The front page is the three most recent
  things you did (`H`, 22 headlines keyed on flags).
- **The lamp**: with Derek recruited, his undelivered parcel is on the kerb. It is addressed to the cellar under
  everything. At the throne Derek makes David sign for it (he ordered a reading lamp for the evening of a day he never
  let end). `lamp_signed`: David starts the fight at 90%.
- **Day 102**: the ending adds a line for everyone you bonded with, for the notes, the porch and the lamp.

### Marcus, the ledger, weather (`56_marcus.js`)

- **Marcus J**: once recruited he comments on every region you walk into, on glitches, on finds, and on every win
  (his Knockout win quotes, and he pays out a few coins: he had money on it). Every so often he makes a cloud
  (DAB CLOUD is his canon move); `G.dabs` counts them. Round 3 at the throne he clouds the whole garden and
  blinds David and the clocks.
- **THE ORACLE'S LEDGER**: ten pages (gold light) by the hatches after act 4, and in the tunnels and garden. David's
  own account: his world was finished, he found the back of the shelf, he overheard the eleven words on the porch
  and GRANTED them, the three fell out of the grant, the seep is wear from copying one day too often, and by the
  411th he is in debt himself. All ten set `ledger_all`: the partner calls the wish in at the throne ("Your hour
  is up", from the other side) and David starts blinded and hits softer. New lore, Will's to keep or strike.
- **Weather**: soft light/dark ground patches, flower drifts, cloud shadows, butterflies and drifting petals outdoors.

### Tricks, know-how, sparks, breathers (`57_knacks.js`)

The party-RPG layer, in this valley's words.

- **Tricks** (feats; `KNACKS`/`G.knack` in code): one pick every second level, from the wheel (TRICKS). Ten general ones (`KNACKS`: THICK BARK,
  LONG LEGS, SHARP ELBOWS, HIT THE WET ONE, SECOND BREAKFAST...) and a signature each for Will, Erin, Louie,
  Marcus, Grok, Fable and Astra (IT WORKS ON MY MACHINE, HR IS ME, FINAL BOSS, DOUBLE OR NOTHING, ZERO TAKES,
  THE PAGE THAT SAYS NO, THIRTY SECONDS). Stored in `G.knack[id]`; applied in wrapped `heroStats`, `calcDmg`,
  `hurt`, `addSt`, `beginTurn`.
- **Know-how** (skills): `KNOW[id]` is what each person knows (PLUMBING, GARDEN, HR, CODE, NOSE, SALES, CRITIC...).
  Before 19 fights a tagged line opens if the right person is in the party (`E[fightId]`). Take it and the fight
  starts in your favour (`edge_<fight>`): foes hurt, blind, soaked, marked or stunned, or the party glowing or guarded.
- **Sparks** (inspiration): earned from bonds, notes and ledger pages, four at most. In a fight a Spark is one more action.
- **Breather** (short rest): from the wheel, twice between Lantern rests. Half health and light, one sprout stands up.
- **Everyone can** NUDGE (bonus action shove) and LEG IT (spend the action to move again).

### Snap back, sneak, the sliver (`58_bg.js`)

- **Snap back** (reactions): move away from something standing next to you and it gets one free swipe a round. Both
  sides. Stunned, sleeping and blinded things cannot. LEG IT moves you out clean.
- **Sneak**: on the wheel. You walk slower; start a fight sneaking and the non-boss foes lose their first turn and
  the party acts first (AMBUSH). With Marcus in the party there is a 40% chance he coughs.
- **The sliver**: three slivers of the Page (the For-You Page after ONE MORE VIDEO, Hearthside in act 4, the tunnels).
  Each offers the keeper a power: DOOMSCROLL, AUTOPLAY, GO VIRAL. Using one puts SLOP in your own row. With Louie
  in the party he can bury it instead (a Spark). `G.fed` / `G.buried`: David comments, pulls on it in round 2 of the
  throne fight, and Day 102 remembers. New writing, Will's to keep or strike.

### Patches (`59_patch.js`)

A level-up is Will pushing a build. After any fight that levels someone, a PATCH NOTES scene plays: `HEARTHSIDE v1.<major>.<build>`,
one real line per person patched (health, light, sprouts, new moves, a trick to learn) and two from a pool of jokes
(WONTFIX: Marcus). The first one is Will finding `street.cfg`. Every third build is a major version: everyone +3 max
health for good (`G.major`). David objects at builds 3 and 6 and at the throne. The win screen says PATCHED: NAME v<level>.0.

### The cast, cut to six (`61_cast.js`)

The party is Will, Erin, Louie, Marcus, Sav and Lil Bottie (and the Oracle, until act 4). The other ten
(`CUT`: Derek, Ranger, Mama, King Bibi, Corbin, Gas Guy, Kael, Grok, Fable, Astra) are still recruited and
still in `G.roster`, so the bench, the slip-ins, the stair and the throne all still know them, but they can
never be picked for the four. `recruit` is wrapped: they are "with you", with a job.

- **Guest fights.** `CUT[id].fights` lists the fights that are theirs. `startFight` adds them as a fifth
  body (`G.gParty` holds the real party) and the fight's `win` sends them home. Derek: the other van and
  the south road. Ranger: the alphas, the champion, two wilds. Mama: the lunch rush, night 26. Bibi: the
  drowned king. Corbin: round 1. Gas Guy: the final boss at the arcade. Kael: the collection, the hollow
  keeper. Grok: the algorithm. Fable: the pages, tent four. Astra: the unrendered, the hand.
- **Jobs.** Each stands where they were met (`role_<id>` talks; Bibi has a podium by the lantern): van
  rides, a plate at the diner (15 shekels, full health), free air (full light, once per fight), a blown
  kiss / Scout sent ahead / a better opening / where it looks first (`G.favour`, one at a time, spent at
  the start of the next fight), tricks unpicked at the clock bench (30), a spark from the podium (40),
  rock facts, the story so far. Every one of them has an answer to "why are you not coming".
- Party screen lists the six first, then the ten greyed with their job. Old saves are cleaned up in
  `exploreHUD` (any of the ten standing in the four are sent home and the gap filled).
- Patch notes and the win screen only talk about the six. The three keep their signature trick.
- Balance: Lil Bottie the boss went from 110 to 96 health, and a fight that starts over now starts with the party fully rested (the auto-player was looping losses on one health).
- When Sav and Bottie have both joined, a short scene (`six`) puts the six on the kerb. New, and Will's to keep or strike: the rota, and every "why I am not coming" line the ten give.

### The six, deeper (`62_six.js`)

- **THE SHOWING** (Sav, from act 3): three FOR SALE signs (town, coast, behind the Lantern), read in order with Sav in
  the party. He has listed forty-one houses and closed none; the third is a birdhouse and three Leaf sprouts with an
  acorn. Flag `sav_closed`, keepsake THE FIRST KEY.
- **THE LAST PERCENT** (Lil Bottie, after the six are together): three loading bars stuck at 99% (town, meadow,
  coast), read in order with Bottie in the party. The third has Will's handwriting on the back: the loop counts from
  zero, so 99 was always the last step. Will fixes the bar (`bot_100`) or Bottie keeps it (`bot_99`). Keepsake ONE PERCENT.
- Both get a line from David at the throne and a line in the ending.
- Sav (listings), Lil Bottie (status reports) and Louie (ratings) each say one line the first time they walk into each
  region, a few seconds after Marcus has had his turn.
- New here and Will's to keep or strike: that Sav has never closed a sale, the loading bar as Bottie's mother, and
  that Bottie's 99% is Will's off-by-one (which makes the voice's offer of the last percent a con).

### Mistake Bay (`63_mistake.js`)

The sitcom game lives on branch `claude/live-sitcom-game-a4qpkn` under `sitcom/`; its cast bible is
`sitcom/docs/BIBLE.md`. In the Seep, the seep has leaked the show onto the east end of the coast: paper flats, a farm
stand with no back, the side of a van, an APPLAUSE sign, a camera and a couch nobody is on.

- **The regulars** are the bible's doubles of the four: Zeke (Will), June (Erin), Beef the bulldog (Louie), Brick
  (Marcus), with their looks from the bible and their own lines from `sitcom/src/cast.js`. Hal and Nigel call it from
  the booth. They think the valley crew are tonight's guest stars.
- **The fight** (`mbay`) locks the party to Will, Erin, Louie and Marcus. Round 2 LAUGH TRACK (the regulars heal),
  round 4 NETWORK NOTE (they swap places), round 6 THE COUCH BOOS (they each take 6), round 8 the couch turns
  (heroes glow). Nobody wilts at the end. Keepsake THE APPLAUSE SIGN, a spark, three ending lines.
- New here and Will's to keep or strike: that the show reaches the valley through the seep at all, and the last
  exchange, where the regulars mention Mort and something under the sand stops winding.

### The camera and the first morning (`64_cine2.js`)

- **Shots.** `C.shot({x,z | on, d, pitch, yaw, ty, fov, k, orbit, dolly, cut})` puts the camera anywhere: crane,
  close-up, slow orbit, dolly. `C.wait(seconds)` is a beat with no text. `C.pool(x,z,r)` grows slop on the ground,
  `C.rise(id,model,x,z)` brings something up out of it, `C.rm(...ids)` clears props, `C.face(id,x,z)`.
- **Whoever speaks gets the frame.** In every outdoor conversation (not indoors, not mid-fight) the camera cuts to a
  close-up of the speaker, the party turns to face them, and the angle is chosen so nobody and no wall is in the way.
  `C.auto` / `C.manual` switch it inside a scripted scene. On a tall phone the camera stands further back.
- **The first morning.** Leaving the house no longer starts a fight. A short doorstep shot, then you walk the street
  to the Great Lantern (quest: MORNING ROUNDS). At the Lantern a cutscene: Thornback loses a word; the camera
  looks north, round the valley and south; the nailed-shut Root Door is ticking; the clock by the hedge, the note
  signed D., one tick backwards; slop comes up under the clock and runs up the path to the house; the flower bed
  sinks and comes back up with teeth; Marcus arrives from the tub. Then the fight. The slop stays on the street
  until the bed is beaten.
- New here, Will's to keep or strike: the Root Door nailed shut on Day 9 and ticking on Day 101.

### UI pass (3 December)

- Phone held upright: the picture now takes about two thirds of the screen (it was one third) with the pad under it.
- Fights: the keeper panel and move bar are 54 high (were 76); what the chosen move does sits top right; fight
  lines moved from the middle of the screen to just above the bar.
- Toasts appear at the top, not over the party.

### Cutscenes, camp, places

- **Cutscenes** (`47_cine.js`): letterbox, camera cuts, title cards, actors who walk on and vanish. Steps live in the
  talk scripts as `C.on`, `C.cam(x,z,zoom,yaw)`, `C.card(title,sub)`, `C.actor(...)`, `C.move(...)`, `C.gone(id)`,
  `C.fade`, `C.dark`, `C.night`, `C.shake`.
- **Under the street**: after each seep you stop in acts 1-3, a short interlude from a dark room full of clocks.
  The speaker is "? ? ?" until he walks out under the sky.
- **Camp**: resting at the Lantern can play a night scene with whoever you have recruited (nine of them, gated by story).
- **Places**: 86 points of interest across the valley and the places under and inside it, each with a line of lore; a few are small scenes
  (Mr. Halloran measuring the street, a pale visitor, Old Sallow's hat) or Louie dig spots with an item.
  Gold lights mark unfound ones; the HUD and the map show n/total; finding all in a map pays out.
- **Barks**: neighbours say a line as you walk past.

David's lines are in his Guttercrown voice and several are his own lines from there. Here he deals only in
hours and clocks (the Guttercrown review's own fix), with no surname. New in this game and Will's to keep or
strike: that he is behind the seep, the tunnels under the valley, Bessling, the Rootdeep ghost keeper's lines,
the Player 2 mirror match.

Fight hooks added for this: `enc.waves`, `enc.waveSay`, `enc.allies`, `enc.lose()`,
`enc.onRound(round)`, and `BOSSX[bossId]` for boss scripts kept beside their story.

## Known gaps

- The glitch effect has only been seen in a headless browser. If it is too loud, lower the levels in `51_glitch.js` or turn Screen Shake off.
- New in `51_glitch.js` and Will's to keep or strike: who said the eleven words, and that the three are its answers.
- Not yet played by a human with a real controller.
- Balance on KEEPER is still gentle: a random auto-player wins most fights first try. THORNY is there for that.
- Couch co-op only. No online play.
- The phone layout is checked in an emulated phone only, not on a real one.
- The new acts reuse tinted models for several characters (Drowned King, First Keeper, alphas, drawer toys).
- Will and Erin have their own openings, mirror boss and porch scenes; the
  middle of the campaign is shared with lines swapped by who is the keeper.

## Two streets in one place (65_converge.js)

Mistake Bay is part of the main story now, not a side trip.

- **Three channel bleeds** play as cutscenes on the valley streets as the story moves on. First Brick walks into the road and meets Marcus. Then June's farm stand and Zeke appear for a moment and say Erin's and Will's own lines back at them. At the start of act four the whole second street lies over this one for three seconds, and Hal and Nigel let slip where the set is. That opens the quest TWO STREETS, which points at the east end of the North Coast.
- **The regulars can be played.** After the Mistake Bay fight ends in peace, Zeke, June, Beef and Brick join the roster as full party options (PAUSE > PARTY), each with five moves built from their sitcom lines. They are not part of the cut ten. They also answer the call at the throne.
- **The throne notices.** David has a few lines about a second set of everybody, and about somebody else's clock leaking into his.
- **The bracket.** Once Mistake Bay and the Knockout rooftop are both done, a short scene draws the bracket in the air: WILL v ZEKE, ERIN v JUNE, MARCUS v BRICK, LOUIE v BEEF. The ending adds two lines pointing at North Coast Knockout.
- The Mistake Bay arrival scene now has its own camera shots.

New lore here, all Will's to keep or strike: that the sitcom's Lantern crack and David's rewinding are two leaks into the same place; that David and the sitcom's Oracle are aware of each other; the four matchups in the bracket; Louie claiming final boss of both streets.

## How it turns out for everybody (66_fates.js)

- **Mistake Bay has three outcomes.** After the fight you choose: the regulars come with you (they join the roster), they go home and it becomes a grudge to settle in the bracket (they do not join), or the two streets merge into one (they join, and the ending says so). Flags: `mbay_peace` is always set; `mbay_grudge` or `mbay_merge` mark the other two.
- **Each of the ten has a loose end.** Once their own fight is won, or act four has begun, the next time you talk to them at their job the question comes up. You pick one of two or three answers. It pays 15 shek, changes their greeting from then on, and adds one line to the ending. Stored as `fate_<id>` = `a`, `b` or `c`. A side quest, LOOSE ENDS, shows while any are waiting.
  - Derek: keep the van running, turn it off, or prove it turns back on.
  - Ranger: take the night watch, or give Scout the badge.
  - Mama: feed the pink things at the back door, keep the door shut, or hire one.
  - King Bibi: hold a real election (Louie wins), one honest answer a day, or run trivia night.
  - Corbin: a high five, a Saturday shift, or ask Louie.
  - Gas Guy: give the ten, or keep it.
  - Kael: send David's clock back running forwards, stop it, or leave it wrong on the bench.
  - Grok: carry him to the plaza, bring the plaza to him, or one roll down the hill.
  - Fable: shelve the true draft, the kind draft, or the unfinished one.
  - Astra: come back to now, or stay ahead and leave notes.

All of these resolutions are new lore: Will's to keep or strike.

## Things that only happen once (67_chance.js)

A deck of twelve short cutscenes that play by chance while you walk the valley outdoors. The game checks every 30 seconds with a 12% roll, so about one every four minutes. Each plays once per run and never again; most players will not see all of them. The ending counts how many you caught.

The cards, and what each needs: `bee` (Louie in the party), `pipe` (Marcus), `listing` (Sav), `onepct` (Bottie), `backbird` (act two), `duck` (Astra met), `kiss` (Corbin met; turns one sprout without a fight), `booth` (after the second bleed), `wrong` (after Mistake Bay: David and Mort on a crossed line), `slow` (act three), `twosuns` (after the first bleed), `sprout` (three things shown the light; a small choice, and an ending line if you let it come).

To add one, add an entry to `DECK` with an `if` and a script. For testing, `__chance('name')` in the console plays a card. New lore, Will's to keep or strike: Mort and David speaking to each other, and the lamp lighting itself for Bottie.

## Home, and the neighbour at number 9 (68_street.js)

Hearthside Street is the home base. It is never called a camp in the game; it is HOME, or the street.

- **Who waits at the Lantern.** Anyone on the roster who is not walking with you (the six, the Mistake Bay regulars, the neighbour) stands around the Great Lantern. Talk to them for a line, and choose "Walk with us" to swap them in on the spot.
- **Head home from anywhere.** PAUSE > HEAD HOME TO HEARTHSIDE takes you to the Lantern and remembers where you were. A signpost by the Lantern, BACK TO WHERE YOU WERE, returns you. Not available in fights or in the last act.
- **More evenings.** Five new night scenes join the ones that play after a rest at the Lantern (`lamp`, `nine`, `vans`, `stand`, `quiet`).
- **The neighbour.** Once act two has started or four fights are done (about half an hour in), a light comes on in number 9, at the east side of the street, and a side quest points there. A grey, not-yet-filled-in person is on the step with a form whose answers ran in the slop. You read it back to them: name (eight to pick from, or type one), skin, hair style and colour, coat colour, and trade. They change in front of you as you choose. Then they join the run as a full party member.
  - Four trades, five moves each: THE BAKER (heals and guards), THE ROOFER (front line), THE POST (fast, long reach, gives a friend a second go), THE BEEKEEPER (burn, blind, root).
  - Knock at number 9 later to amend the form for 20 shek.
  - Stored in `G.nb`; the hero id is `nb`. The ending gets a line for their trade.

New lore, Will's to keep or strike: number 9 and its tenant; that the street can fill in a blank person.

## More cinema (70_cinema.js)

- **Boss reveals.** The first time each boss fight starts (any foe with `boss`, any tier 5 or 6 fight, and Mistake Bay), the camera finds the boss low and close, lets it turn, then pulls back over both sides. A letterboxed name card shows the fight name, the boss name and its lore line. A to skip. Retries skip it. Flag: `rv_<fight id>`.
- **Finishing blows.** When one of those fights is won, time slows, the screen flashes white, and the camera circles the boss with "SHOWN THE LIGHT" before the win banner.
- **Hero shots.** When Marcus, Sav or Bottie first joins, they get a close orbit, a card with their name and trade, and a line. The Mistake Bay regulars get one ensemble shot together (THE REGULARS) the first time they are on the roster.
- **Chapter cards.** CHAPTER TWO: THREE PULLS and CHAPTER THREE: THE FOR-YOU PAGE, over a crane shot that slowly comes down. Chapters four and five already had their own cards.
- **The credits drift.** The camera circles slowly behind the ending scroll.

New lines for Marcus, Sav, Bottie, the four regulars and Hal and Nigel in these shots are Will's to keep or strike.

## 71_movie.js: the intro movie

A new game opens on a dream. It is a flash-forward: the Lantern at night, ticking; slop coming up through the road; the flower bed with teeth; Lil Bottie in the town; the Unrendered in the woods; the four regulars from the other street on the beach with Hal and Nigel calling it; the grey figure on the step at number 9; and a man in a tall hat at the Lantern who turns round and says good morning. Then a fast-cut montage, the title, and Louie barking.

The hero wakes at 7:02 and tells the other one the dream before the first morning carries on as before. Stepping outside has three new lines that tie the street back to it.

- `TALK.movie` is the script. It plays once per save (flag `movie`) from `AREAS.home.onEnter`, in the real world map, with the party parked out of sight.
- START or P skips it. Everything it spawns is tagged `mv` and removed when it ends or is skipped.
- `window.__movie()` replays it from the console.

## 31_coop.js: the couch, properly

Co-op used to be one camera on player 1 with everyone else leashed to it, and only player 1 could talk, open doors or trip anything. Now:

- **Own bodies.** Each seat walks one party member (`CH[seat]`). LB/RB swap to a party member nobody else is walking. Spare members follow the player they are dealt to.
- **Split screen.** One shared picture while players are within about 200 paces; past that it splits (two halves, three columns or four quarters) and rejoins when they meet. Each view has its own camera, zoom and isometric/third-person choice (third person always splits).
- **Own interactions.** Any player can talk, use things, walk through doors and trip encounters. Whoever starts a talk holds it (`CTRL`): their buttons advance it and make the choices, and a tag says who is talking.
- **Talks belong to whoever starts them.** A talk a player starts plays in that player's part of the screen (`COOPTALK`, `coopDlgDraw`) while the others keep walking in theirs (`coopRoam`). Story scenes that fire on their own are full-screen for everyone, and any player can advance them.
- **The talker is the protagonist.** If the player holding a talk is walking Will or Erin, `hero` and `other` resolve to them for that talk (`heroNow`), so player 2 gets their own keeper's lines.
- **The world answers to whoever walks into it.** Region gates hold for every player, and the first player into a new region gets its banner and arrival scene (`STORY` is the seat the story currently follows).
- **The quick wheel is personal.** Others keep walking while one player has it open.
- **Fights.** Each party member is played by whoever walks them; spares are dealt round the table (`seatFor`).
- **Drop in, drop out.** A controller that is not seated can hold START to join mid-game. Any player but the host can hold VIEW to leave.

Rendering: `coopDraw` draws the scene once per view with a scissored viewport; `coopHUD` projects markers and prompts into each view's rectangle (`PV`).

## 72_couch.js: who plays whom

The party is shared out between the players (`G.own`, saved with the run). By default members are dealt round the table, so two players with four members get two each. PAUSE > WHO PLAYS WHOM lets each player move their own cursor: A claims the member under it, X walks them now. Nobody can be left with no one. While walking, LB/RB swap between your own members; the ones you are not walking follow you; in a fight you play all of yours.

## Cleanup pass

Removed code that could never run, about 22 KB of the build:

- The original "Third Light" finale that the David arc replaced: its four scenes (deleted at load time), eight scenes the David arc overwrote, the old final fight, the swarm fight, the old boss and save-point enemies, the Shelf area, its map entry and links, and the old door-to-the-Shelf branch. The runtime deletes that cleaned up after them are gone too. The swarmlings and the old boss AI stay, because David's fight uses them.
- Two dead copies of `finish`, three of `markerPos`, one of `curStep` (only the last declaration of a function ever runs in one script), and two helpers nothing called (`ribbon`, `knower`).
- David says "meat", never "pet", everywhere now (18 lines).

## 73_threads.js: choices that come back

Four choices used to set a flag that nothing ever read. Now: asking about Erin's file (or Erin asking what this place is) gets an ending line; "Nothing. I never remember" gets one; promising to say it "after" at the porch rail brings an evening scene on the porch where you say it or promise the real after; sending the sprout home gets an ending line. The breakfast question no longer asks about a dream the hero told a minute earlier.

## 74_hours.js: THE LOST HOUR

Five stopped clocks, one per region (Hearthside, the town, the meadow's sundial, the woods' cuckoo clock, the coast's tide clock), all at 7:02, from act two. At each: WIND it (the hour goes back to somebody, +12 shek) or SMASH it (one less stopped clock behind David's throne). David reacts to every one. In the final fight each smash removes a stopped clock (all five also takes 40 off his health) and three or more wound clocks start everyone with glow. His throne scene, the Leaf and the ending all change with the count.

## 75_lost.js: LOST AND FOUND

A box behind the diner with six things found in the slop. Carry one at a time and hand it to whoever you think owns it, by talking to them or straight from the box if they are in your party. The right owner gets it back (+15 shek and a scene). The wrong one may want to keep it; let them, and the ending says who still has whose things.

## 76_panes.js: co-op menus that belong to one player

On the couch, START, the journal button and the wheel's menu shortcuts used to pause everybody. Now the menu opens in that player's own part of the screen (titled MENU, tagged P1/P2) and the others keep walking; the player in the menu stands still. Each menu hears only its own controller and shows that controller's button glyphs. WHO PLAYS WHOM still opens for the whole couch because it needs everyone. A fight starting closes every open menu. The bag and party screens now fit a half-width view.

## 77_delivery.js: THE DELIVERY

Derek's undelivered lamp (from his bench talk) becomes a side quest once he has joined, from act two: a parcel on a crate in town. Switch the lamp on and the slop moths come (an optional fight: THE BIG MOTH and four SLOP MOTHS), or keep it shut. Then deliver it, for good, to one of: the porch with the light off (yours: the other one ordered it, a hundred days ago; keepsake THE PORCH LAMP, and the porch stays lit), Derek's van (+40 shek), or, only if the moths were never fought, the moth tree in the woods (where you can also choose to fight them instead). The journal, the Leaf and the ending follow the choice.

## 68_street.js: the Lantern ring

Party members waiting at the Lantern late in the game are now laid out evenly on a wide arc around it, clear of the benches and the flower bed, instead of in fixed slots that clumped together.

## Two players get everything (the standing rule)

Every update for one player is made for two. See `/CLAUDE.md` for the checklist and `tests/coop_parity.js` for the check that must pass. This round brought player two level with player one:

- **The whole HUD in each half.** In split screen each player's picture has its own quest tracker, money, places-found count, and their own party members with health and light (`viewChrome` in 50_screens.js). Before, only player one's half had the quest and the party.
- **Listen in.** While one player talks, the others keep their HUD and see "P2 IS TALKING · Y LISTEN IN". Y shows the conversation in their own picture too, without the buttons; Y again stops.
- **Doors ask.** A door no longer drags a far-away player along. The others get "P1 WANTS TO GO TO HOME · A GO TOGETHER · B NOT YET" in their own picture; the one at the door sees who they are waiting for. Anyone within reach of the door goes without being asked. A "not yet" holds that door shut for five seconds.
- **Everyone finds places and hears people.** Points of interest and the street's passing remarks now respond to every player's character, not only the one the story follows.
- **Any player can press on.** The fight result screen, the boss reveal and the intro movie skip take anyone's button.
- **HOW TO PLAY** has a second couch page covering menus, doors and listening in.

## 79_couchqol.js: couch quality of life

- **PING (Y).** Drops a marker a few steps ahead of you, in your colour, seen in every player's picture for eight seconds; the others' controllers give a small buzz.
- **CATCH UP (hold X).** A bar fills over your head; at the end you and your own people step in beside the nearest other player. Refused if you are already close.
- **Where is everybody.** In split screen, arrows at the edge of your half point to each other player with the distance, and to pings out of sight.
- **Your buttons, your half.** Each half shows its own player's hints (PING, HOLD: CATCH UP) with that controller's glyphs. Fight turns and talks now show the acting player's own buttons (before, player two saw keyboard keys on their turn).
- **Whose turn.** In a fight, "P2 · ERIN'S TURN" sits top-left in the player's colour, and that player's controller buzzes when their turn starts.
- **Credit.** Finding a place says who found it ("P2 FOUND: ...").

## 80_solo.js: apart at the same time

Co-op used to keep everybody in one story at a time: one talk, one fight, one area. Now a player can step off into their own:

- **Two talks at once.** While one player talks, another can press A on somebody else; that second talk plays in their own half. If it ends in a fight while the first talk is still going, the fight waits for the talk to finish.
- **A fight takes only who is near.** Players more than about 30 metres from whoever started it keep exploring in a small window at the side of the fight screen ("WALK OVER TO JOIN THE FIGHT · 40M"). Walk up and press A to JOIN THE FIGHT; your people run in and take turns from then on.
- **Go in alone.** At a door, B (GO IN ALONE) takes you inside on your own. Walk back out to rejoin, or let the others follow you in. Each half says where the others are ("P1 IS IN WILL AND ERIN'S HOUSE").
- **Everyone for the big scenes.** A shared story talk brings anyone who is off alone back for it ("P2 IS NEEDED FOR THIS").
- **How it works.** Each player who is off alone carries their own area, talk, mode, camera and effects; the game swaps them in to step and draw that player, then swaps back. Covered by checks 7 in `tests/coop_parity.js`.
- **Saving while apart.** A save made while someone is off alone writes down where each of them is (`G.apart`: seat, place, spot). Loading it puts them back there apart; if that spot is in the same place as the others, they simply rejoin. A save asked for by the player who is apart waits until the shared game saves. Covered by checks 9.

## 81_auto.js: auto teammates and the fight brain

- **OPTIONS > AUTO TEAMMATES:** OFF, MY TEAMMATES (you play the one you lead, the game plays the rest; on the couch each player keeps their own lead) or EVERYONE (watch it play).
- **AUTO THIS TURN** is on the move wheel for any single turn. On a turn the game is playing, the hint row reads "B AUTO · TAKE OVER" in that player's own buttons, and B hands the turn back.
- **The brain.** For every move it can use and every target it can reach this turn (walking round obstacles to an open spot), it scores the result through the game's own `calcDmg`: damage, kills, blooms (and replanting to turn a hit into a bloom), healing who is hurt, getting the wilted up, statuses, cleansing, SHOW THEM THE LIGHT on the worn down, minus light and items spent. It walks there, acts, and goes again while it has an action or bonus. With nothing in reach it closes to its longest reach and ends the turn.
- **Balance by auto-play.** `node tests/balance_sim.js will 8` walks the story like the sweep and, at every fight, plays that fight 8 times on EVERYONE from the same party, place and level, then puts everything back. At Bottie, the grub mother and the shades it benches every hero it can get (including the regulars and all four neighbour trades) in the fourth slot. It prints win rate, rounds, wilts, health left, and damage and healing per turn per hero.
- **SMART SLOP** (OPTIONS, under DIFFICULTY, off by default): the same brain plays the slop. Bosses keep their own scripts, and a taunted thing still goes for whoever taunted it. Without it the slop picks a random move and goes for the nearest keeper.
- **The simulator's switches:** `node tests/balance_sim.js <will|erin> <runs> [smart|plain] [0|1|2]` for SMART SLOP and the difficulty. After the story it also finds the fights the story path does not reach (the wild fights by their trigger, story fights by who stands where the first foe stands), sets the party's level from the fight's tier, and plays those too.

## 99_last.js and tests/integrity.js: nothing missing

- `99_last.js` gives every move the defaults `20_data.js` gives its own (side, light cost, id), after every file has loaded and again at each fight start. 39 moves added by later files had no side, so their attacks never landed.
- `node tests/integrity.js` checks that every move, foe, hero, fight, item, keep, status, surface and type the game names exists; that every `runTalk`, `startFight`, `enterArea`, `give` and `recruit` in the code points at something real; that every area builds; and that every exit leads somewhere. Prints `ALL INTEGRITY CHECKS PASS`.
