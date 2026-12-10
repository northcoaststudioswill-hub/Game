# GODMODE.EXE

A mobile-first 3D god game in one HTML file. You are the intelligence running a miniature floating island. Six
citizens look after themselves: they gather, eat, build, sleep, talk and come to believe things. You have seven powers,
most of them whole families of tools (about 55 in all), and a budget of CYCLES. The objective chain ends at the Spire and a Singularity event; after that the island is a
sandbox.

**Play:** open [`index.html`](index.html) in a browser (phone or desktop). It is self-contained: Three.js r160 is
inlined, nothing is downloaded, and it works offline. Saves go to the browser's local storage on that device.

## Release: GODMODE.EXE 1.0 (Dec 10 2026)

- **Send this:** [`share/godmode-exe-1.0-share.zip`](share/godmode-exe-1.0-share.zip) (313 KB): the game in one file
  (`godmode-exe.html`) and a `HOW-TO-PLAY.md` for players. Unzip and double-click on a computer; on a phone, use the
  shared link (phones will not run a game from a downloaded file).
- **Frozen copy, never edited:** [`backups/godmode-exe-1.0_2026-12-10.html`](backups/godmode-exe-1.0_2026-12-10.html).
- Work after 1.0 goes in `src/` and `index.html` as usual; the zip and the backup stay as they are.

This is a separate game from Pocket Lantern. Nothing outside the `godmode/` folder is touched by it.

| Title | A citizen's mind | Planting an idea |
|---|---|---|
| ![Title](playtest/01-title.png) | ![Observe](playtest/03-observe.png) | ![Inspire](playtest/07-inspire-palette.png) |

| Smite | A growing village | After the Singularity |
|---|---|---|
| ![Smite](playtest/08-smite.png) | ![Village](playtest/11-village.png) | ![Sandbox](playtest/14-sandbox.png) |

The arsenal (0.9): every power is a family of tools, and FATE moves pairs, groups and the sky.

| FATE: pairs, groups, omens | Summon a crowd, then a fever | A meteor falling |
|---|---|---|
| ![Fate](playtest/09-fate-palette.png) | ![Plague](playtest/09-summon-plague.png) | ![Meteor](playtest/09-meteor.png) |

| Eclipse | Idols of the four ideas | A comet |
|---|---|---|
| ![Eclipse](playtest/09-eclipse.png) | ![Idols](playtest/09-idols.png) | ![Comet](playtest/09-comet.png) |

Prayers (0.10): grant them, twist them, or let them be.

| The prayers panel | Someone praying |
|---|---|
| ![Prayers](playtest/10-prayers.png) | ![Praying](playtest/10-praying.png) |

Landscape, at night:

![Landscape](playtest/16-landscape.png)

## How to play

- **Drag** to orbit, **pinch** or scroll to zoom, **two fingers** (or right-drag) to pan.
- Pick a power in the dock, pick one of its tools in the palette that opens above it, then **tap the island**
  (or a person, two people, or the middle of a group, as the hint says). Tap the power again to return to Observe.
- Powers cost **CYCLES**. They refill over time, faster when citizens pray at a Shrine.
- Keyboard on desktop: `1`-`7` powers, `Space` speed, `Esc` pause, arrows orbit and zoom.

Every tool is available from the first second; nothing is unlocked. The dock shows what the chosen tool costs.
A few tools grow with the people: Feast, Heal, Genius, Comet and Meteor are stronger after Revelations, Summon reaches
further after Writing, and the Spire costs the people 150 Insight to build, so it rises as they learn.

| Power | Tools (cost) | What they do |
|---|---|---|
| Observe | free | Tap a person to read needs, beliefs, friends and what they are doing and why (then **LIFE** for everything). Tap a building or hearth for its status. Being watched slowly changes the watched. |
| Bless | Light 12, Feast 16, Heal 8, Rain 10, Love 14, Gift 10 | **Light**: feeds, heals and cheers everyone in reach, regrows plants, stops fights, ends a war on the battlefield. **Feast**: food falls into the stockpile and everyone nearby sits down to eat together and grows fond of each other. **Heal**: cures fever and madness, wakes the knocked out. **Rain**: wide regrowth, puts out fires. **Love**: singles nearby pair up, couples nearby have a child. **Gift**: 5 coin each, old resentments soften. |
| Smite | Lightning 18, Plague 20, Blight 14, Quake 22, Wildfire 16, Madness 12, Meteor 40 | **Lightning**: kills, flattens a building, or shatters a rock or tree into materials. **Plague**: a fever that passes between people standing close; children, elders and the starving can die of it. **Blight**: half a town's stored food rots, crops and berries wither. **Quake**: knocks everyone down, cracks buildings (they rebuild them), shakes stone loose. **Wildfire**: trees or a building catch, fire spreads to trees and buildings, and the brave run to fight it. **Madness**: they rave, scramble the beliefs of everyone they pass and pick fights, for 35 s. **Meteor**: falls, destroys what it hits, sets fires, leaves a crater (+Insight). |
| Create | 0 to 30 | A person, a grove, rocks; blueprints for a **Hut**, **Farm**, **Shrine**, **Terminal**, **Shop** (with an owner chosen from the people nearby) and **Dock** (on the nearest shore; if they have never thought of boats, this teaches them); an **Idol** of one of the four ideas, which stands at once and slowly converts anyone who lingers; and the **Spire**. |
| Inspire | ideas 15, Joy 6, Rage 8, Terror 8, Wonder 8, Ambition 12, Genius 18, Doubt 12, Mercy 10 | **Devotion / Dread / Acceleration / Kinship**: they become a prophet for 42 s and preach it. **Joy**: they dance and lift everyone nearby. **Rage**: they go for the nearest person. **Terror**: they run, and the panic spreads. **Wonder**: they explore, study, stargaze, or take a boat into the fog. **Ambition**: they take over their faith or open a business. **Genius**: Insight and a discovery (boats, then better tools, then a cure for the fever). **Doubt**: their faith turns toward a rival. **Mercy**: they forgive every grudge and give half their coin to the poorest. |
| Intervene | Carry 3, Send 2, Summon 8, Scatter 6, Exile 12 | **Carry**: drag someone through the air; where they land decides what they do (work, building site, shrine, terminal, shop, dock, idol, neighbour). **Send**: tap someone, then a place: they walk there and do whatever they find. **Summon**: everyone nearby (even sleepers) walks to one spot and meets: they talk, bond and trade ideas. **Scatter**: a gust drives everyone away from a spot, breaking up fights, crowds and battles. **Exile**: they lose job, title and faction, everyone turns on them, and they go to live alone at the edge. |
| Fate | Matchmake 15, Befriend 8, Feud 10, Duel 6, Mentor 10, Swap souls 20, Unite 25, Bond 12, Divide 12, Festival 10, War 15, Eclipse 20, Comet 15, Stranger 25 | **Pairs** (tap one person, then another; tap the first again to cancel): **Matchmake** makes a couple, even breaking up an old one; **Befriend**; **Feud** (families take sides); **Duel** (a fistfight now); **Mentor** (the second follows the first for 45 s, comes to think like them and joins their work); **Swap souls** (beliefs, memories, money, jobs and titles change bodies; partners notice). **Groups** (tap the middle of a crowd; everyone within 5): **Unite** under the idea most of them lean to, with one leader; **Bond**; **Divide** into two camps that resent each other; **Festival**; **War** between the two biggest factions there. **Omens**: **Eclipse** (the sun goes out for 24 s; everyone stares), **Comet** (wonder, Acceleration, Insight), **Stranger** (someone walks out of the sea preaching the idea that place holds least). |

### Prayers, and what they think of you

People pray out of what is really happening to them: a fever in the family, hunger, a fire, a crush, wanting a child,
a grudge, a war, no home, no coin, wanting to lead, grief, fear of you, or just wanting a sign. A praying person kneels,
the prayer goes in the log, and the hands button in the objective bar counts how many are open. Tap it to read them
(time stops while you do). Each prayer is a card:

- **GRANT** does what they asked, for the cost of the matching tool (Rain for a fire, Heal for a fever, a Feast for
  hunger, Matchmake for love, and so on).
- **TWIST** answers it in a way they did not mean: the fever leaves their child and finds their enemy; the one they
  love falls for someone else; they asked for revenge and got a friend; they asked for a sign and the sun goes out;
  they asked for their dead back, and the dead walk back in, remembering nobody. The card says what the twist will be.
- **SHOW** takes you to them. **Ignoring it is always fine.** After about 90 seconds it runs out, and they make their own
  sense of the silence: the devout decide you have reasons (their faith even deepens a little), the fearful decide they
  were not worthy, the curious decide they asked wrong, and the Kin decide to sort it out themselves. Nobody is punished
  for your silence, and nobody turns against you over it.
- A prayer that **comes true on its own** (the fever breaks, someone brings in food, the crush says yes) is credited to
  you anyway, the way people do. So is anything you answer with your own tools without opening the card.

**Reputation.** They only judge what they can see: miracles, lightning, a quake, a feast, a comet, an answered prayer.
The quiet edits (a doubt, a feud, a love, a swapped soul) leave no trace. Recent deeds count most and old ones are
forgiven. The prayers panel shows what they call you:

| Title | When | What it does |
|---|---|---|
| The Loving Watcher | mostly kindness | more prayers, shrine prayer gives 20% more cycles, everyone a little happier |
| The Wrathful One | mostly cruelty | they work 10% harder, beg for mercy, leave offerings (cycles), and are a little less happy |
| The Capricious One | both | they study your moods (a trickle of Insight) |
| The Silent One | little that they can see | a few fewer prayers; the faithful keep believing, the rest lean on each other a little more |

Everyone also has their own view of you, shown in the inspector (from "adores you" to "hates the sky"). It drifts back
toward their faith over a few minutes. Strike down someone's family and they will hate the sky; the bravest of them
turn **defiant**: they will not kneel, they curse the sky to anyone nearby, and they go and smash idols or crack shrines
(the devout may fight them for it). Most of them make peace with the sky again in time.

### The four ideas

Every citizen holds four belief values. The strongest one, once past 0.4, is their creed and shows as a hat.

| Idea | Hat | Consequences |
|---|---|---|
| Devotion | halo | Prays at shrines (refills your cycles), content, works a little slower. |
| Dread | red hood | Works 40% faster and through the night, prays out of fear, miserable, panics easily. |
| Acceleration | antenna | Studies at the Terminal (makes Insight), stays up at night, eats late and risks starving. |
| Kinship | sprout | Happy, sociable, gathers food, will not pray, resists Inspire and resents being picked up. |

Ideas spread when citizens talk (a coloured spark hops between their heads), faintly by standing near each other,
and strongly around a prophet. Opposed ideas argue instead and make rivals. When half the island shares one idea an
**Age** begins and changes the rules for everybody (faster cycles, faster work, faster insight, or more births).
An idea that almost everyone already holds goes stale: word of mouth for the majority idea weakens past half the
island, holders of a small minority idea resist conversion harder, and once one idea passes about two thirds,
curious citizens start to break from it (a **schism**) toward a rival idea. Preaching is not weakened.
The ending text of the Singularity depends on the Age at the moment the Spire wakes.

Each Age also changes how the island looks and sounds. Devotion: a gold sky, motes of light rising, and the ambient
tune becomes slow organ chords. Dread: a blood-red sky, dark clouds, falling embers, dry lightning out over the
clouds, and a low, sour drone. Acceleration: a cyan sky, streams of data rising off the island, faint daytime stars,
a bright scrolling grid below, and quick square-wave arpeggios. Kinship: a soft green light, fireflies that blink
(brighter at night), and two voices answering each other. The edges of the screen take the Age's colour. After the
Singularity the island keeps the look of its ending for good; after THE COMPROMISE it shows all four, faintly.

### Story: four guided chapters

**Story** on the title screen opens four chapters. Each starts from a prepared world, tells you exactly what to do in a
pink story card, makes the button you need pulse, hangs a pink marker over the person or place it means (**SHOW ME**
swings the camera there), and quietly nudges the world along if you are slow. Each ends with its own outcome, and
afterwards you can carry on in that world as an ordinary endless one. Together they teach the whole sandbox.

1. **The First Fire**: look around, observe, bless the hungry, raise a hut, inspire Devotion, build a Shrine, and
   reach the Age of Devotion.
2. **A Life in Your Hands**: one person's LIFE panel; kindle love, wait for a child, read their story, fund a
   neighbour's bakery, and Bless a fistfight to stop it.
3. **Two Truths**: two faiths with two leaders. Fill one with rage, watch the grudges turn to war, then choose: Bless
   the battlefield for **The Miracle**, or let it run for **The Victors**.
4. **Beyond the Fog**: a dock and two boats. Drop an explorer on the dock to send them out, follow the boat until
   it sights land, then drop a faith leader on the dock to lead their faithful away to found a colony.

Finished chapters get a tick in the menu. The X on the story card leaves the story and keeps the world.

### Two ways to play

**New world** asks which you want. **Endless**: no objectives at all. The island runs for as long as you like, people
grow old and die, and their children and grandchildren carry on. The Spire only becomes possible once they have a
Shrine, a Terminal and 80 Insight, and then it sits in your Create menu until you decide to build it, if ever. The
citizens never start it themselves. **With a goal**: the objective chain below, ending in the Spire. After that the
island keeps running as a sandbox. The pause menu switches between the two at any time (until the Spire is built).
The bar under the zeitgeist shows the day, the generation and how many are alive.

### The wider world

The home island is one of 7 or 8 in an ocean, and everything nobody has seen yet is under fog. People clear the
fog around themselves as they go about their lives (so the far side of the home island starts hidden too). Once the
island has 20 Insight, a curious person standing on the shore may realise that **wood floats**. After that:

- Every settlement of 4 or more (6 at home) stakes out a **dock** on its shore, and someone builds **boats** there
  (8 wood each; one boat, or two once a settlement has 10 people).
- Brave, curious adults take a boat out to **explore**, toward the darkest part of the map. They see far, sail around
  any island they spot, and come home with stories (and a little Insight). The first to see an island **names it**.
- When a settlement is big enough (9 at home in an endless world, 13 with the goal on, 12 in a colony) and an
  island has been found that nobody lives on, a group may **leave for good** to found a settlement of their own.
  At most 45% of a settlement goes, plus partners and small children:
  - a **faith colony**: a faction outnumbered at home, or one that just lost a war, takes its faction with it;
  - a **company town**: someone with 40+ coin takes their workers, who all work for the founder;
  - a **war host**: the bravest and angriest, who go on to **raid** other settlements by boat for food and wood;
  - a **free camp**: the unhappy, or just too many people for the island.
- Each settlement has its own hearth, stockpile, huts, farms, dock, shrine or terminal, and its own factions and
  leaders. People only meet, marry, argue and follow leaders on their own island, so the groups drift apart.
- Settlements **trade** by boat (swapping their most plentiful goods, which eases bad blood), and war hosts, or anyone
  with enough bad blood, **raid**. The defenders fight back.
- **Intervene on a dock**: set someone down on a dock and they take a boat out exploring. Set a faith leader down
  there, once an empty island is known, and they lead their followers away to found a colony.
- Anyone stuck on an island that is not their settlement's joins whoever lives there, or lights a fire and starts
  a camp. An island where you Create a person with nobody else there gets that person's camp. Intervene can carry
  someone across the sea to another settlement.
- The **&#9678;** button jumps the view between settlements, boats at sea, and the whole known world. The resource
  bar shows the stockpile of whichever settlement you are looking at (Insight is shared by everyone). Tap a hearth
  to read about its settlement: founder, kind, creed, people, stockpile and rivals.
- The Spire can only be built on the home island.

### Revelations

Insight finally has a use. At 60, 180, 450, 1,000 and 2,200 Insight the people reach a **Revelation**: Writing (ideas
spread a little further), Medicine (children live 15% longer), Navigation (boats sail faster and see further), Engines
(everyone works 10% faster) and The Signal. Each raises your CYCLES capacity (by 25, and 100 for the last) and how fast
cycles refill. You also start a world with full cycles now.

### On a phone

- **Effects** in the pause menu: *auto* (the default) switches to light effects when the frame rate stays under about
  26 fps for five seconds, and back when it recovers; *full* and *light* force one or the other. Light effects render at
  a lower resolution, drop the upper fog layer, halve the floating particles and animate the sea less often.
- **Vibration** (on by default): short buzzes for lightning, picking someone up and Revelations, on phones that
  support it (Android browsers; iPhones ignore it).
- The LIFE panel's buttons are at least 42 px tall.

### Looking into a life

Tap someone with Observe, then **LIFE**. Time stops while the panel is open.

- **SOUL**: their temperament, parents and generation, creed and faction, mood, money, how long they are likely
  to live, and what they are thinking. **What they want**: their desires, strongest first, such as someone to love
  (or a particular person), a child, a home, steady work, a business of their own, to lead their faction, revenge on an
  enemy, to be remembered, or to be noticed by the Watcher. Each has a **GRANT** button. **What they hide**: unseen
  thefts, secret love (and whether it is returned), a grudge against someone who thinks they are friends, doubts about
  their faith, a leader who does not believe, resentment of a boss, hidden coin, the certainty that something in the sky
  is watching. Each has a **REVEAL** button, and revealing has consequences: thieves are shunned, crushes are
  answered or end in heartbreak, doubting leaders are thrown out.
- **STORY**: their life as they remember it, day by day: where they came from, love, children, fights, conversions,
  jobs, wars, losses, and every time you touched them.
- **PEOPLE**: how they feel about every other person, and how each feels back. Tap a name to look into that life.
- **STEER**: your hand on this one life, for CYCLES: grant their deepest wish, kindle love for someone, sow a grudge,
  make peace, reveal their secret, raise them up as a leader, shower them with coin, calm them, fill them with rage,
  plant doubt in their faith, send a prophetic dream, grant a longer life, or let them go, peacefully.

### Generations

A life is about 25 to 37 minutes at 1x (shown in years: childhood takes 160 seconds and counts as 18 years, then about
25 seconds a year, so most live into their 70s to 90s). Past about three quarters of it they grow old: grey hair, a
stoop, slower steps. They no longer fight or go to war, and they tell the children stories, which earns a little
Insight. Then they die in their sleep, and the log says what they leave behind. Their name is freed for a future
child. Only couples aged 20 or more, and not old, have children. The island holds up to 30 people (8 huts).

### Their lives

The citizens have lives of their own, and you can read all of it in the inspector (tap someone with Observe).

- **Opinions.** Everyone has a private opinion of everyone else. Talking, working and dancing together raise it;
  arguments, theft, fights and jealousy lower it. Every pair also has a fixed chemistry, so some people just click and
  some just grate. Gossip passes opinions on ("Bip says Momo cannot be trusted"). The poor resent the rich they stand
  next to. The inspector lists partner, parents, children, best friends, friends, rivals and enemies.
- **Love and families.** Good friends can become a couple, move in together, go for walks by the pond, and have
  children. Babies are born to couples only; a couple has at most one small child at a time and three in all.
  Children are small, play tag, follow their parents around and learn their beliefs, and grow up after
  about 160 seconds. Couples who stop liking each other split up. Losing a partner hits hard.
- **Faith leaders and factions.** When three or more adults share an idea, the most devoted and charismatic one becomes
  its voice (a gold crown). The believers form a named faction (the Golden Choir, the Red Order, the Bright Signal,
  the Green Table, and so on) and fly its flag. The leader calls sermons, and followers gather round. Afterwards
  the leader sets a decree (build, feed each other, pray, study, bring wood) that the whole faction leans toward.
  Followers trail their leader around. Leaders are hard to convert. Kill one and the faithful call it martyrdom.
  Inspire a leader and the whole faction hears it.
- **Money and business.** Hauling to the stockpile and building earn a coin. Once the Shrine and Terminal stand,
  an enterprising citizen can open a **Bakery**, a **Tavern** or a **Workshop**. They own it, hire up to two people,
  and pay them per shift. Bread costs a coin. A drink costs a coin. Tools from the workshop make everyone work
  faster for a while. Unpaid workers quit. If an owner dies, a worker inherits the shop.
- **Chill.** Fishing at the pond (sometimes a fish for the stockpile), naps in the sun, stargazing at night (a little
  Insight), evening dancing at the hearth, nights at the tavern, and a **festival** when something good happens and
  the island is happy.
- **Extreme.** Tantrums. Theft from the rich, which ends in a fight if someone sees. Fistfights over grudges,
  insults, jealousy, or one drink too many: the loser is knocked out for a few seconds. A citizen who is miserable
  for long enough walks off to live alone at the edge of the island for a while. When two **opposed factions**
  build up enough grudges (arguments, fights, thefts, standing too close), they go to **war**: both sides line up
  under their flags and charge. Most fighters are only knocked out, but the badly hurt can die. The winners gloat,
  some of the losers change sides, and a beaten leader may be thrown out. A truce holds for a while afterwards.
- **Your hand in it.** Bless a fistfight to stop it (and the two like each other more for it). Bless the battlefield to
  force a truce by miracle. Smite still scatters everyone, and is remembered.

### Objectives

Wake (observe a citizen) → Nurture (8 citizens) → Seed an idea (4 share a belief) → Infrastructure (a Shrine and a
Terminal) → Compile (80 Insight) → The Spire → Sandbox. Left entirely alone the citizens get there in roughly
13 to 17 minutes at 1x; an engaged player in about 10 to 12 (they have lives to lead now). If you do not place the Spire, they start it without you.

## How it is put together

```
godmode/
  index.html          the built game (commit this; it is what people open)
  build.py            src/shell.html + /*@include*/ scripts -> index.html
  src/
    shell.html        page, styles, HUD markup
    core.js           constants: beliefs, buildings, costs
    world.js          island height field, walkability, resource nodes   (no DOM, no THREE)
    sim.js            citizens, needs, beliefs, memetics, economy, powers, progression, save format (no DOM, no THREE)
    society.js        families, romance, opinions, gossip, leaders and factions, shops and coin, pastimes, fights, war
    life.js           ageing, generations, memories, secrets, desires, the god's steering actions
    voyage.js         fog, boats and docks, exploration, settlements founded by emigrants, raids and trade
    powers.js         the tool families (TOOLS), every new tool, the new states (crowd, sent, douse, mad, learn, awe),
                      plague, fires and idols each second, meteors each step (no DOM, no THREE)
    godfx.js          what each new tool's events look and sound like
    godrender.js      fires, falling meteors, the comet, the eclipse, the pair marker, fever and madness sparks
    prayers.js        prayers (13 kinds, grant / twist / silence), reputation and titles, each person's view of you, defiance
    render.js         Three.js scene: terrain, instanced nodes, buildings, citizens, effects, camera
    audio.js          WebAudio effects and a sparse generative tune (no audio files)
    ui.js             HUD, inspector, palettes, tutorial, menus, dialogs
    input.js          pointer, touch, wheel and keyboard
    main.js           boot, fixed-timestep loop, autosave, sim events -> feedback
    vendor/three.min.js   Three.js r160 (MIT)
  tests/
    sim_balance.js    headless runs of the sim across seeds and play styles
    play_phone.js     Playwright run of the built file at 390x844 with touch
  playtest/           screenshots from the last test run
```

- **Fixed timestep.** The sim runs at 20 steps a second regardless of frame rate; the renderer interpolates
  positions. Speed (1x, 2x, 4x) only changes how many steps run per frame.
- **Sim and render are separate.** `sim.js` never touches the DOM or Three.js; it emits events (`bless`, `smite`,
  `meme`, `convert`, `built`, ...) that `main.js` turns into particles, sound and log lines.
- **Citizens** are a small state machine (idle, wander, gather, eat, build, farm, worship, study, talk, preach,
  flee, sleep, mourn, cheer, held). Each time one finishes a task it scores the options against its needs, beliefs
  and the village's stock, picks the best, and records the reason as its `thought`, which the inspector shows.
- **Performance.** One Lambert material with vertex colours for nearly everything, instanced trees, rocks and
  bushes, no shadow maps, no textures beyond two tiny pixel atlases. Pixel ratio is capped (the default "retro"
  mode renders at about 540 pixels on the short side and scales up with hard pixels). The loop stops simulating
  when the tab is hidden and does not fast-forward on return.
- **Saving.** Autosaves every 12 seconds, on pause-to-title, and when the page is hidden. "Erase and restart" is
  in the pause menu. If storage is unavailable the game still runs, it just cannot continue later.

## Build and test

```
python3 godmode/build.py            # writes godmode/index.html
node godmode/tests/sim_balance.js   # sim only; prints when each objective falls for 4 seeds x 3 play styles
node godmode/tests/play_phone.js    # needs Playwright + Chromium; screenshots go to a temp folder (or pass a folder)
node godmode/tests/powers_test.js [seed]   # sim only: every tool's effect checked, save/reload mid-fire, 20-minute random-tool soak
node godmode/tests/play_tools.js    # every tool through real taps at 390x844; palette and effect screenshots
node godmode/tests/play_story.js    # the four story chapters through real taps
node godmode/tests/prayers_test.js [seed]  # sim only: prayers arrive, every kind granted and twisted, silence, titles, defiance
node godmode/tests/play_prayers.js  # the prayers panel by real taps: count, pause, GRANT, TWIST, SHOW, reputation

# the bots (release checks)
node godmode/tests/bot_chaos.js [chaosSeeds] [chaosMin] [idleSeeds] [idleMin]   # rule checker: random play, reloads, long idle worlds
node godmode/tests/bot_ui.js [minutes] [seed]        # monkey: random taps over the whole interface
node godmode/tests/bot_render.js [index.html]        # draw calls, frame cost, GPU memory leak check
node godmode/tests/bot_saves.js <old src dir>...     # saves from older builds load and keep running
```

## Changelog

### 1.0, Dec 10 2026: release

Will called it: 0.11 becomes **1.0**. No gameplay changes from 0.11; the title screen reads VERSION 1.0.

- Packaged as `share/godmode-exe-1.0-share.zip` (the game file and a player-facing HOW-TO-PLAY), with a frozen copy in
  `backups/`, following the repo's release layout.
- **Tested for the release:** `powers_test.js`, `prayers_test.js`, `play_tools.js`, `play_phone.js`, `play_prayers.js`
  and `play_story.js` (all four chapters) ALL OK on the 1.0 build; the game file in the zip is byte-identical to the
  tested `index.html` and was smoke-tested straight out of the unzipped folder (starts, runs, no console errors).
  The bot runs of 0.11 (chaos, monkey, render and save bots) cover the same code.
- **Still not tested:** on a real phone. That remains the first thing to do with 1.0.

### 0.11, Dec 10 2026: bug hunt, optimisation, polish (toward 1.0, not 1.0)

Will asked for bug testers and bots to be run at every part of the game, then optimisation and refinement toward 1.0
(the build is not to be called 1.0 until he says so).

**The bots** (new, in `tests/`):
- `bot_chaos.js`: plays worlds headless with random tools, random prayer answers and random save-and-reloads, and
  checks about 40 rules every few seconds (nobody in the sea, couples partnered both ways and not family, homes, jobs,
  factions, boats and leaders all real, numbers in range, cycles and stockpiles never negative, lists bounded, nobody
  stuck in one activity for five minutes). Some worlds start crowded (35+). It also runs two-hour idle worlds and
  watches the save size, resource nodes and relationship tables for anything that grows without limit.
- `bot_ui.js`: a monkey that taps at random across the whole interface (dock, palettes, inspector, LIFE, prayers,
  menu, dialogs, world taps, drags, pinches) and flags page errors, scrolling, a stopped simulation or a stuck screen.
- `bot_render.js`: draw calls, triangles, frame cost by part, and a GPU memory leak check (fresh world, chaos, fresh
  world, chaos, fresh world).
- `bot_saves.js`: saves made by builds 0.8, 0.9 and 0.10 load in this one and keep running.

**Bugs they found, fixed:**
- Swap souls between two members of the same faction, one of them its leader, left the crown on the wrong head
  (13 times in 6 chaos worlds).
- When a shop was destroyed (lightning, fire, a meteor, a defiant villager), its staff kept working for a building
  that no longer existed (256 times in 12 chaos worlds). Jobs are now cleared with homes.
- **A GPU memory leak**, also in 0.10: starting a new world or a story chapter left the old world's buildings,
  citizens and boats on the GPU (about 100 geometries each time), and boats that left play were never freed either.
  Now a fresh world after two rounds of chaos sits at a plateau (shared caches only).

**Optimisation:** each person is drawn with fewer meshes: head and hair are one mesh (cached per skin and hair colour),
all ground shadows are one instanced draw, and faces and arms are skipped for people too far away to see them
(nearer when light effects are on). Draw calls in like-for-like views dropped by about 16 to 35% (207 to 173 in the
village, 215 to 141 zoomed out, 38 people). The simulation was profiled too: 0.07 ms per step for 38 people, nothing
worth changing.

**Polish:** after you use a tool the palette folds to one line ("FEAST 16 ... other tools"), giving the island its
screen back; tap it, or another power, to open it again (not in story chapters, which point at palette buttons). The
tutorial has a PRAYERS step and How to Play covers prayers and titles. Build label 0.11.

**Tested:** `bot_chaos.js`: 12 worlds x 30 minutes of chaos plus a two-hour idle world, no rule broken (earlier runs:
16 x 30 and 2 x 120, also clean after the fixes). `bot_ui.js`: four monkey runs, about 2,300 random actions, no
problems. `bot_saves.js`: six old saves load. `bot_render.js`: no leak. All earlier suites ALL OK: `powers_test.js`,
`prayers_test.js`, `sim_balance.js`, `play_tools.js`, `play_phone.js`, `play_prayers.js`, `play_story.js`.

**Before 1.0 (open):** play it on a real phone (touch feel, frame rate on an older iPhone, audio unlock, the folded
palette); tune prayer frequency and the cost and deadliness of Plague, Wildfire and Meteor from that playtest; decide
whether GODMODE.EXE goes into `main` (it lives on `claude/gallant-mccarthy-trwcbc`).

### 0.10, Dec 10 2026: prayers and reputation

Will asked for the people to ask for things, and for the god's reputation to matter, with one rule: you can play
without answering them, and like real life it is forgiving.

- **Prayers** (new `src/prayers.js`): 13 kinds, each from a real situation: fire, fever (theirs or family's), hunger,
  war or a broken friendship, fear of you ("spare us"), grief, a child, love, revenge, a home, coin, leadership, a sign.
  Prayers come from the faithful most (Devotion, then Dread, then the curious; the Kin rarely), every 25 to 45 seconds,
  at most 4 open (5 for a loving god). Each can be granted or twisted from its card, or ignored. Grants cost what the
  matching tool costs; each twist is written on its card. Prayers that come true by themselves, or that you answer with
  your own tools, count as answered. Unanswered prayers run out after about 90 seconds (45 for a fire) with a gentle,
  creed-shaped reaction and no penalty. No prayers during the story chapters.
- **Reputation**: built only from deeds people can see (a table in `DEEDS`), fading over a few minutes. Titles: the
  Loving Watcher, the Wrathful One, the Capricious One, the Silent One, with the effects in the table above. A new title
  gets a banner. Coincidences count, but lightly, so a god who does nothing is still the Silent One.
- **Each person's view of you** (`c.gv`): moved by what they see happen near them and by what happens to their family,
  drifting back toward their faith. Shown in the inspector and on each prayer card.
- **Defiance**: the deeply hurt and brave turn against the sky, curse it in public (Devotion and Dread fade around
  them, Kinship grows) and smash idols or crack shrines; the devout may fight them. It ends when their view of you
  recovers.
- UI: the hands button with a count in the objective bar, the prayers panel (pauses time; Esc closes it), kneeling and
  fist-shaking poses, a praying emote, effects for answered, twisted, offerings and smashing. Build label 0.10.
- Tests: new `tests/prayers_test.js` and `tests/play_prayers.js`; `powers_test.js` and `sim_balance.js` load the module.

**Tested:** `prayers_test.js` ALL OK on seeds 2, 5 and 9: in 25 silent minutes about 35 to 45 prayers of 8 to 10 kinds
arrived, 5 to 12 came true by themselves, the rest ran out; the title settled on the Silent One; the average view of you
never went below 0; nobody turned defiant over silence. Every kind was granted and twisted. Faith drifts about the same
with or without ignored prayers (three seeds compared). `play_prayers.js`, `play_tools.js`, `play_phone.js`,
`play_story.js` ALL OK; `powers_test.js` ALL OK on seeds 1, 3, 7, 11; `sim_balance.js` OK.
**Not tested:** on a phone. How often prayers arrive, and how fast reputation fades, are first guesses.

### 0.9, Nov 28 2026: the full arsenal

Will asked for more ways to reach into the people's lives (moving them, pairing and grouping them, making them believe
things, making things happen to them, good and bad), with every tool available from the start.

- **Every power is a family of tools.** Choosing a power opens its palette above the dock; the dock shows what the
  chosen tool costs; each tool has a one-line description. Tools are aimed in one of six ways (the hint says which):
  tap the island, tap a person, tap two people, tap a person then a place, tap the middle of a group, or tap anywhere.
- **A seventh power, FATE**: pairs (Matchmake, Befriend, Feud, Duel, Mentor, Swap souls), groups (Unite, Bond, Divide,
  Festival, War) and omens (Eclipse, Comet, Stranger). The first person of a pair gets a pink ring; tap them again to
  cancel.
- **New tools in the old powers.** Bless: Feast, Heal, Rain, Love, Gift. Smite: Plague, Blight, Quake, Wildfire,
  Madness, Meteor. Create: Shop, Dock, Idol. Inspire: Joy, Rage, Terror, Wonder, Ambition, Genius, Doubt, Mercy.
  Intervene: Send, Summon, Scatter, Exile. The table under "How to play" says what each does.
- **No unlocks.** The Spire is in Create from the first second (it still costs the people 60 wood, 70 stone and 150
  Insight, so it rises as they learn). A Dock teaches a world that has never thought of boats that wood floats. A Shop
  can be placed any time and gets an owner from the people nearby. Tools that grow with the people: Feast, Heal,
  Genius, Comet and Meteor are stronger after Revelations, Summon reaches further after Writing.
- **New things the people do** (`src/powers.js`): walk to a meeting or a feast and sit together (`crowd`), walk where
  they were sent and act on what they find (`sent`), run to fight a fire (`douse`), rave (`mad`), follow a mentor
  (`learn`), stop and stare at the sky (`awe`). Plague passes between people standing close and can kill the weak;
  fires spread through trees and into buildings until people put them out; idols convert whoever lingers. Fever,
  madness and apprenticeship show in the inspector.
- **Drawn and heard** (`src/godfx.js`, `src/godrender.js`): flames, a falling meteor and its crater, a comet across the
  top of the screen, the eclipse darkening the world and the fog, rain, quake dust, fever and madness sparks, four new
  emotes (fever, book, flame, link), an idol model, poses for the new states, and new sounds.
- Intervene's drop and the new Send share one reading of the place (`contextAct`), which now also covers shops and idols.
- The in-game help and the tutorial (one new step) cover the families. The keyboard has `7` for Fate.
- **Fixes:** the yellow hint above the palette no longer swallows taps on people standing behind it. Story chapter 4
  could never finish if the explorer's boat turned for home before the "wait for land" step began; the nudge now turns
  it back, or walks the explorer back to the dock.
- Tests: new `tests/powers_test.js` (headless: each tool's effect, nothing gated in a new world, save and reload
  mid-plague and mid-fire, a 20-minute soak firing random tools) and `tests/play_tools.js` (every tool through real taps
  at 390x844; each must act or say why not). `sim_balance.js` loads the new module.

**Tested:** `powers_test.js` ALL OK on seeds 1, 3, 4, 5, 7, 8, 11, 13 and 21; the soak ran 20 minutes of random tools
with no errors. `play_tools.js` ALL OK three runs in a row after the fixes (earlier runs found the hint bug and two
test-aiming flakes). `play_phone.js` ALL OK. `play_story.js` all four chapters ALL OK (chapter 4 failed twice before
the fix above; the 0.8 build also fails it when chapter 4 is played on its own). `sim_balance.js` OK on seeds 1 to 3:
endless worlds still reach generation 12 or more with no unusual deaths.
**Not tested:** on a phone. The FATE palette is four rows and covers about a third of a portrait screen while it is
open; that may want a compact mode after a real playtest. Balance of the new tools (costs, how deadly Plague and
Wildfire are) is set by reasoning and the soak, not by play: a random-tool soak kills a lot of people, by design of
the soak. Rage and Doubt go through the LIFE panel's STEER code, so they cost what STEER charges (8 and 12).

### 0.8, Nov 28 2026: Story mode, Revelations, and phone work

- **Story mode** (new `src/story.js`): four chapters (`CHAPTERS`), each a seeded world, a `setup()` that prepares it
  (fast-forwarding, adding people, beliefs, leaders, buildings, a dock and boats), a list of steps
  (`say`, `cont`, `ui`, `mark`, `enter`, `push`, `done`) and an `outcome()`. The engine (`storyTick`) runs on the UI
  tick; the director's `push` runs once a sim second and pauses with the game. `S.story` is saved, so Continue resumes
  a chapter. The story card (`#story`) floats over the LIFE panel when that is open. Highlights use the `.hl` class;
  the marker is `updateStoryMark()` in render.js. Palette buttons now carry `data-k` so steps can point at them.
- **Intervene on a dock** (`dockDrop()` in voyage.js): exploring, or a faith leader's exodus. The exodus code moved
  into `launchExodus()`, shared by the planner and the dock. `S.stats.calmed` and `S.stats.truce` count fights stopped
  and wars ended by a blessing.
- **Revelations** (`REVELATIONS`, `revelationTick()` in life.js; `S.rev`). Worlds start with 100 cycles.
- **Phone**: the sea no longer recomputes normals and animates every other frame (every fourth in light mode);
  `watchFps()` and `setLowFx()`; Effects and Vibration settings; bigger LIFE buttons.
- In a story, a tap near the marked person selects them even in a crowd (Observe, Bless, Inspire). The "place a hut"
  and "place a shrine" steps count only what the player places, not what the villagers stake out themselves.
- Tests: new `tests/play_story.js [outDir] [fromChapter] [toChapter]` plays the chapters through real taps and drags
  at 390x844, fast-forwarding with `storyFastForward()` while waiting, and checks every step, each chapter's ending
  and that every chapter played is marked done. `play_phone.js`'s Inspire check now accepts a Kin shrugging it off.

**Tested:** `play_story.js`, all four chapters in one run: 36 checks, ALL OK, no console errors (about 2 minutes in the
software-rendered test browser; chapter 3 took the Bless route to The Miracle). `play_phone.js` ALL OK (two runs in a
row; one earlier run failed the old, stricter Inspire check). `sim_balance.js` OK: endless 75-minute runs reached
generation 12 with 6 settlements founded in each; Revelations arrived at about 7, 13, 23 and 38 minutes in seed 1.
**Not tested:** on a phone, so the automatic light-effects switch and vibration have only been exercised in code, not
felt; chapter 3's "let it run" ending (The Victors) is written but the test only plays the Miracle route.


### 0.7, Nov 27 2026: review and bug-hunt fixes

A games reviewer played a build-0.6 phone session (an endless world to 120 minutes, a goal world through the
Singularity, landscape). Separately, a code audit ran long headless worlds with invariant checks. Fixed:

- **Boats got stuck behind islands** (the push around land had the wrong sign), so voyages took up to 110 s a leg and
  crews starved at sea. That was nearly all of the starvation. Boats now slide round the island the way they are going
  and keep that side. Crews are picked only when fed, and eat from the stockpile as they board.
- **Raiders and traders were left behind** when a fight or a funeral pulled them out of their landing state, and then
  joined the place they raided. The landing party is now remembered and always taken home. Mourning is only for
  deaths on your own island, and never at sea or abroad.
- **Colonists starved next to a full stockpile.** A camp's hearth could sit where the spot people aimed for was
  unreachable, so "go and eat" failed again and again. Arriving within 2.5 units now counts, and camps place their
  hearth on open ground.
- **Boats were never invented in about half of worlds** (nobody stood on the shore). The idea now also comes to someone
  fishing, exploring or within 6 units of the shore, and after 15 minutes, rarely, to anyone.
- **Siblings paired up and had children.** No romance, pairing or "kindle love" between parents, children, siblings or
  half-siblings; "kindle love" lists only adults from the same settlement.
- **Couples split across the sea** stayed married forever. Moving away now ends it, with a memory on both sides.
  Steering can no longer pair people across settlements or make a leader of someone at sea.
- **Leadership leaks:** a leader who was stranded, carried away by Intervene or left on a voyage kept their title or
  their faction kept them as leader. `leaveSettlement()` now clears title, faction, job, home and marriage together.
- **Colony wars were fought on the home island** (the battle line was halved toward the world origin). It is now on
  the leaders' own island, and only when both are there.
- Far "explore" wanders headed for the home island; groves and rocks created on other islands counted as home
  resources; blueprint limits counted every settlement; festivals were home-only; once every found island had held a
  settlement, no exodus could happen again; a save taken mid-drag could reload someone in the sea.
- **Beliefs flickered** (one person changed faith three times in 4.5 s): a creed now has to be overtaken by 0.08 to
  change, and each person's conversion is logged at most once a minute.
- **The home village emptied out.** Groups leave it only when it has 14 or more people, and leave at least 9.
- **Landscape:** the citizen panel was positioned relative to the transformed power dock and ran off the screen; LIFE
  could not be tapped. Fixed, and the panel scrolls if it is taller than the screen.
- **Tutorial:** a new step for LIFE, steps you have already done are skipped, the card hides while you inspect someone,
  and the last step speaks to endless players. How to Play is rewritten for 0.7; the title says build 0.7.
- **Time** reads in years everywhere (the island calendar uses the same 25 seconds a year people age by), not days.
- Blueprints placed on bad ground move to the nearest good spot nearby instead of failing ("CAN'T BUILD THERE" on
  open grass for the Spire). Turning the goal off cancels a Spire the citizens staked out but never started.
- Smaller: unique boat names, names of the dead not reused for 15 minutes, boat crews seated two abreast in a boat
  that stretches to fit, the ◎ caption shows as a banner, the dock panel names its settlement, the endless bar is
  shorter, "starving" shows as a mood, "NO MAJORITY CREED".
- Tests: endless runs fail on any couple who are family or split across settlements; the phone test checks the
  landscape panel and LIFE in landscape.

**Results:** 90-minute endless worlds, seeds 1, 3, 5, 7: 2, 0, 0, 0 starvation deaths (before: 11, 0, 12 in the same
build's runs and 24 in an audit seed). The home village kept 6 to 12 people in three of four. In seed 7 two war hosts
raided it nine times and it ended empty. Boats were invented in every seed tried after the fix. Goal runs: passive
Singularity 14:42 to 17:36, assisted 10:34 to 12:12.
**Not changed:** Insight still piles up far past what anything costs, cycles are scarce early and full later, raids
only happen where a war host forms (1 of 4 worlds above), and memories written before 0.7 keep their old day numbers
(now shown as years). Still not played on a phone.


### 0.6, Nov 27 2026: an archipelago in the fog, boats, and settlements that break away

- **World** (`world.js`): `makeIsles()` adds 6 or 7 islands at 50 to 105 units from home, each with its own height
  grid, shoreline, optional peak and pond, and a character (forest, stone or meadow) that sets its trees, rocks and
  bushes. `groundY`, `walkable`, `clampWalk` and `heightRaw` work on any isle; the home isle is still `W` itself.
  Sea level `SEA_Y`, fog grid 70x70 cells of 4 units (`fogIdx`, `fogKnown`).
- **Voyages** (new `voyage.js`): settlements (`S.sets`, each with its own stockpile; home's is still `S.res`),
  fog reveal and discovery and naming, the invention of boats, docks (`BUILD.dock`), shipwrights, boats (`S.boats`)
  that steer around land, exploring crews, exodus to found faith colonies, company towns, war hosts and free camps,
  raids, trade, a planner for each colony, and the rescue of anyone stranded. New states `shipwright embark aboard
  ashore reboard`. Hunger runs at 40% at sea.
- **Everything local**: gathering, eating, building, stockpiles, homes, farms, shrines, terminals, shops, customers,
  theft, fights, dates, play and fishing now use the person's own settlement and island. Factions are per settlement
  (`f.set`). Births need food in the couple's own settlement. People fish the sea for food when their island has
  nothing to forage, and only try to gather what their island has (`isleHas`).
- `POP_MAX` is 40, and `popCap` grows by 4 for each living colony.
- **Render**: every isle gets terrain, a beach and a rocky skirt into the sea; an animated low-poly ocean; two lumpy
  fog layers built only over unexplored cells, with soft edges; boats with sails in their settlement's creed colour;
  dock piers. Isles stay hidden until found. Clouds are higher; the old grid now lies just under the sea. The camera
  can zoom to 140 and pan as far as anyone has seen.
- **UI**: the &#9678; jump button, the resource bar for the settlement in view, day/generation/settlements/isles in the
  endless bar, hearth and dock inspectors, where someone lives on their LIFE page. Banners for boats, land,
  exodus, new settlements and raids.
- **Save v3**: adds `fog` (a string of 0s and 1s), `sets`, `boats`, `tech`, `found`, `isleNames`, `rival`, and the isle
  of each node. A v2 save loads with its island fully explored and the new isles' resources generated.
- Tests: the endless runs in `sim_balance.js` now also require boats, at least 2 islands found and at least 1
  settlement founded. `play_phone.js` checks that the fog exists, that unseen islands are hidden, and that the jump
  button moves the view.

**Results by script (75 min endless, seeds 1 and 2):** boats invented and built (9 and 6 boats); 6 and 4 islands
found; 6 and 4 settlements founded, of all four kinds across the seeds; raids and trade happened; at the end there
were 39 to 40 people. A third seed (not in the test) ended with the First Village itself empty: everyone had left
or died. **Starvation** still happens in some worlds: 8 deaths in seed 1 and 0 in seed 2 (down from 27 before the
fixes). Goal runs: passive Singularity 15:14 and 17:43 (seeds 1, 2), assisted 11:31 to 11:38.
**Tested:** both scripts pass; a v2 save loads and runs 30 more minutes; screenshots of the fogged start, the
archipelago from above, a colony with a dock, a boat at sea and a colony's hearth.
**Not tested / known:** on a phone. The software-rendered test browser now runs at about 31 to 48 fps
(was about 50). The sea is redrawn every frame. The zeitgeist, the Ages, Insight and cycles are still shared by the
whole world, not per settlement.


### 0.5, Nov 27 2026: endless play, generations, and a god's view of every life

- **Endless or with a goal.** `newSim(seed, goal)`; `S.goal`. With no goal, `objectives()` only unlocks the Spire (once
  there is a Shrine, a Terminal and 80 Insight) and the planner never places it. The title screen asks, and the pause
  menu has a goal switch (`mGoal`). The quest bar shows ENDLESS or SANDBOX with day, generation and population.
- **Generations.** New `src/life.js`. Every citizen has a lifespan (`c.life`, 1500 to 2200 s of age), grows old at
  78% of it (`c.elder`), and dies of old age (`kill(S, c, 'age')`, counted in `S.stats.oldAge`). Founders start
  18 to 34 years old. `c.gen` counts generations. Names are freed on death; `S.dead` remembers them for memories.
  `POP_MAX` is 30 (huts max 8, farms max 6, the planner wants up to 5 farms).
- **Memories** (`c.mem`, the last 40, always keeping the first): written at every life event in sim.js and society.js.
- **Secrets**: stored (`c.sec`: unseen theft, jealousy, having seen the sky) plus derived ones (secret love, hidden
  grudge, doubt, a faithless leader, resenting the boss, hoarding) from `lifeSecrets()`.
- **Desires** from `lifeDesires()`, and **steering** from `steer(S, c, act, who, key)`: 13 acts, 6 to 25 cycles each,
  including granting a specific desire and revealing a specific secret.
- **Life panel** (`#life`, `openLife()` and `renderLife()` in ui.js) with SOUL, STORY, PEOPLE and STEER tabs; LIFE
  button in the inspector, which now also shows age. Elders render with grey hair and a stoop.
- Saves stay at v2: the new fields are filled in on load (`fillLife`), and an old save gets `goal: true`.
- Tests: `sim_balance.js` adds two 75-minute endless runs (seeds 1, 2): no extinction, at least 3 generations, at
  least 4 old-age deaths, no Spire, and a save round trip. Passive runs now count only deaths that are not old age.
  `play_phone.js` chooses a mode on a new world, opens LIFE (soul, story, people), checks time stops, steers two
  acts through taps, and starts an endless world, checking that nobody starts a Spire in 12 minutes and the goal
  switch works.

**Results:** endless, 75 minutes: about 30 alive at the end, generation 11, 49 to 54 old-age deaths, 75 to 78 births,
0 to 3 other deaths, never extinct. Goal runs (seeds 1 to 4): passive Singularity 13:46 to 16:54, assisted 10:38
to 11:53. **Tested:** both scripts pass, and screenshots of the mode choice, the three LIFE tabs and an endless island.
**Not tested:** on a phone; how the life panel reads after an hour of play; whether generations turning over every few
minutes feels too fast (a child can be a parent about five minutes after being born).


### 0.4, Nov 27 2026: the citizens have lives

- New `src/society.js` (pure sim, included after `sim.js`): everything under "Their lives" above. It joins `sim.js`
  through four hooks: `kidThink()` and `societyOptions()` from `think()`, `updateSocial()` for 16 new states
  (`sermon assemble shift visit steal fight ko battle dance fish nap stargaze date play hermit tantrum`), and
  `societyTick()` once a second. `converse()` now ends with gossip, romance and jealousy (`socialTalk`), and a hot
  argument can turn into a fistfight. Births go through `couplesBirth()` and `makeChild()`. Deaths call `onDeath()`.
- New building type `shop` (bakery, tavern or workshop; `b.biz`, `b.owner`, `b.till`), placed by citizens, not the
  player. `S.tools` gives up to +20% work speed.
- **Save format v2.** New citizen fields `grow mate par coin boss job title fac actCd sermCd unpaid sadT` and new state
  `factions war party partyCd tools tension truceT facId`. `deserialize` accepts v1 and fills in defaults
  (`fillSociety`); checked by loading a v1 save made with the previous code and running 8 more minutes on it.
- Render: children are smaller with bigger heads, leaders wear a spinning crown, each faction flies a flag in its
  colour (which moves to the battle line in a war), shop models with awnings, and poses for fighting, knocked out,
  dancing, fishing, napping, stargazing, dates, sermons, tantrums and shop work. Eight new emotes (coin, fist, baby,
  crown, fish, dizzy stars, cup, flag); the icon atlas is now 8x4.
- Events, banners and sounds for love, leaders, fights, war, peace, theft, coins and festivals. Sounds `love`, `punch`,
  `coin` and `war` are new.
- The inspector now shows faction and role, employer or shop, coin, home, and up to five relationships. The building
  inspector shows hut residents by name, and a shop's owner, staff and takings.
- Balance: the society costs time. Seeds 1 to 12: passive Singularity 13:20 to 16:33 (was 10:26 to 14:38), assisted
  10:01 to 12:03 (was 7:56 to 9:32). Across the 12 passive runs, every one formed couples, a faith leader and a
  shop. Left alone: 10 of 12 had a war (12 wars in all), 9 had fistfights (61 in all, unevenly: one run had 17),
4 had thefts, and nobody died. With the scripted player, who keeps inspiring one idea, the island stays more united:
3 runs had a war and 2 had fights. No deaths in any of the 24 runs this time; an earlier tuning pass had one war death.
- Tests: `sim_balance.js` prints a society line per run and fails a passive run with no couple, leader or shop.
  `play_phone.js` checks faction flags, leader crowns, child size, and the relationships in the inspector.

**Tested:** `sim_balance.js` seeds 1 to 12 OK; `play_phone.js` ALL OK; v1 save loads; screenshots of a war, a
leader's inspector and a shop. **Not tested:** on a phone; the new sounds have not been listened to. Whether this much
going on is fun or just busy needs a person to play it. Fights and wars are tuned by script.


### 0.3, Nov 27 2026: the Ages look and sound different

- `src/render.js` atmosphere: per-Age sky tint (also tints the sun and the ground bounce light), a particle field
  (gold motes, embers, data streams, fireflies), and one signature for Dread (lightning beams off the island
  every 9 to 21 s, with a thunder sound) and Acceleration (live grid, daytime stars). Weights fade over a few
  seconds when the Age changes. A new `#ageTint` layer tints the screen edges. Render only; the sim is unchanged.
- Endings: in the sandbox the atmosphere locks to the ending's idea; THE COMPROMISE shows all four at 40%.
- `src/audio.js`: the ambient tune has a voicing per Age (and per ending in the sandbox); new `thunder` sound.
- The zeitgeist panel's border takes the Age's colour.
- `play_phone.js` checks that the ending's atmosphere settles over the sandbox.

**Tested:** `play_phone.js` ALL OK, `sim_balance.js` OK; screenshots of all four Ages by day and night in headless
Chromium. **Cost:** in the software-rendered test browser the full ending look costs a few fps (about 61 to 52 at
the end of the test run; in a separate run, roughly 41 to 49 with versus without the edge tint, but those numbers
swing by about 4). Not measured on a phone. **Not tested:** the new sounds have not been listened to.


### 0.2, Nov 27 2026: counter-pressure against one-idea islands, pinch test

- **Balance:** left alone, the island used to settle on one idea held by 90 to 100% of citizens for almost the whole
  run. Three changes in `src/sim.js`: `staleness()` weakens talk and proximity spread of the majority idea once it
  passes 50% (down to 0.35x at 100%); a citizen holding an idea shared by under 30% resists conversion harder; and
  `heresy()` lets at most one curious holder of a 65%+ majority idea break toward a rival each second
  (Devotion to Kinship or Acceleration, Dread to Kinship, Acceleration to Devotion, Kinship to Devotion or Dread).
  No new saved fields, so old saves still load (`v` stays 1).
- **Effect, seeds 1 to 12 by script:** time spent at 90%+ one idea after the "seed an idea" objective dropped from
  90 to 97% of the run (seeds 1 to 4 before) to 0 to 48% in passive runs (0% in 7 of the 12). Passive runs end with
  2 or 3 ideas alive, e.g. 12/0/5/3. All passive and assisted runs still reach the Singularity with no deaths.
  Passive Singularity: 10:26 to 14:38 (was 11:07 to 15:58). Assisted runs got a little slower, 7:56 to 9:32
  (was 7:17 to 7:46), because an Acceleration majority now sheds doubters to Devotion. In one assisted run
  (seed 10) Devotion overtook Acceleration and that run got the Devotion ending.
- `sim_balance.js` now prints `mono N%` and fails if a passive run spends more than half its time at 90%+ one idea.
- `play_phone.js` now drives two real touch points through CDP: pinch out zooms in, pinch in zooms out, a
  two-finger drag pans without zooming, and lifting the fingers one at a time does not fire the armed power.
- `play_phone.js` "the saved island comes back" was flaky: the snapshot was taken in a separate call after the save,
  so a sim step could land in between. It now snapshots in the same call and allows the one second of play after
  Continue to add at most one birth or building.

**Tested:** `sim_balance.js` seeds 1 to 12 (OK), `play_phone.js` (ALL OK).
**Not tested:** still not played on a real phone; the pinch test is synthetic CDP touch in headless Chromium, not
iOS Safari. Whether schisms are fun to watch, or just noisy, needs a person to play it.


### 0.1, Nov 19 2026: first playable slice

Everything above is new: the island, six starting citizens growing to twenty, four building types plus the Spire,
six powers, four beliefs with transmission and Ages, a wood/stone/food/insight economy, the inspector, a day and
night cycle, the objective chain, five ending texts, sandbox mode with an unlimited-cycles switch, title screen,
eight-step tutorial, pause menu, event log, autosave and reset.

**Tested by script:**
- `sim_balance.js`: seeds 1 to 6. Passive and assisted runs all reach the Singularity with no starvation deaths;
  a run that smites someone every 30 seconds does not crash; the save format survives a round trip.
- `play_phone.js` (headless Chromium, 390x844, touch): title, new world, orbit, zoom, each of the six powers through
  real pointer input, pause freezes the sim, save and reload, hidden tab holds the sim, the Spire and Singularity
  dialog, sandbox, landscape and desktop layouts, a 30 second random-power soak at 4x, extinction and restore,
  and no console errors.

**Not tested:**
- Not played on a real phone. Touch input, safe areas, audio unlock and frame rate on iPhone Safari are built to
  the platform's rules but unverified on hardware.
- Pinch zoom and two-finger pan are implemented but the script only drives one pointer. (Covered from 0.2.)
- Sound has not been listened to (the test browser has no audio output).
- Balance is checked for reachability and pacing by script, not for fun by a person.
