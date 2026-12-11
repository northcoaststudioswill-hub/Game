# UNQUIET

> **Current lore lives in [LORE.md](LORE.md).** That file is generated from the game's own data (journal, lore cards, letters, tapes, dialogue, cutscenes), so it always matches the build. The lore written out below was put together by hand and may be out of date in places; where the two disagree, LORE.md is right.

*A lampbearer's story. Keep it lit.*

An isometric action roguelite in our own universe, built on **Severed Identity**, our four-layer 3D character system.
Everything lives in `severed/`: `play.html` is the game, `index.html` is the character lab. See `severed/README.md` for the code map.

## The world

- **Halcyon** is a pale walled city that runs on silence. Its creed, **the Stillness**, teaches that to stop making sound is to find peace. The Cantors call death *the long hush*.
- **The Cantors** are seven robed rulers in deep indigo and brass who hum the city still. **Hollis**, the First Cantor, leads them; the deeper Ode goes, the harder Hollis pulls on their hands to walk them back. **Orsolo** keeps the north gate.
- **The Stilled** are citizens who gave up their voices. The Stillness glazes their hands and throats to cracked porcelain. From the second room they also reach for you with both hands from a few steps off (a long pale streak marks the lunge; if it closes, they hold on and Ode is slowed for a moment; if it misses, they stumble), and from the third room some follow a chop with a wider backhand rake. Some are **Glazers**, who lob porcelain that slows you, and some are **Penitents**, who throw themselves at you.
- **Bellwardens** are the Cantors' giant enforcers, and **Lantern Moths** are pale creatures drawn to light that spit violet hush.
- **The Static** are rebels out on **the Saltreach**, a salt-flat desert beyond the walls. They are **lampbearers**: their colour is signal teal, and every night they light the lamp on the old signal tower so anyone still awake in Halcyon knows which way is out.
- **Ode** keeps waking up inside Halcyon and keeps trying to get out. Every time, they write a letter for the next Ode to find.
- **Kesh** is a small creature of the salt with antlers of glowing crystal. It chose Ode, and it gives them its antlers: the only thing that cuts a Cantor deep.
- **Vesper** is the teal-fire dragon that tore Ode out of Hollis's grip the first time. It comes when you are loud enough, fights beside you for a while, and flies home.

The Stillness is the Control layer: porcelain spreading from the hands, the inner threads showing at the joints, the body *stilled* into someone else's pose. Each character's Echo is the part of them that refuses to go quiet.

## Music

Every place has its own track; `severed/music/README.md` lists them.
- **Songs with words** play only outside Halcyon: *Salt Reach* (title and camp), *Porcelain* (when the gate breaks), *Everybody Hums* (radio only).
- **Districts:** *Stalking Silence* for the Market and the Bellyard, *Submerged Minor Key* for the Hushed Stair and the Listening Halls, *Concrete Labyrinth* for the inner city.
- **Fights:** *Danger Just Outside* for Wardens, *Machine Combat* for Vell and Mereth, *Fragments of a Broken Loop* for Orsolo's gate, *Final Dungeon Loop* for Hollis. At half health each fight's music jumps to its loudest section.
- **The lamp songs:** *Lamplight Carry Me* and *Keep My Lamp Lit* can turn up anywhere. Each time you come back to camp, and each time you reach a new district, one of them may play instead of the usual track.
- The mix follows the moment: muffled in menus and quiet rooms, pinched at low health, slowed when Ode falls. In the world nobody sings; the music is just the soundtrack. Every track is on the camp radio.

## The camp

Between runs Ode wakes at the Static's fire on the Saltreach (`severed/hub.js`). The camp is bigger now and has five people in it:
- **Calder** keeps the fire and has the story; lines react to how the last run went.
- **Pell** keeps the workbench: Spool of Wire (HP), Lamp Oil (damage), Mirror Glass (Flare recharge).
- **Sable**, a courier who runs the drains under Halcyon, keeps a post with courier's goods: Courier's Soles (dash recharge), Deep Pockets (more glints), Salt for Vesper (Vesper's gauge fills faster).
- **Kesh** wanders near its den. Talk to it after you've heard about the antlers and it gives them to you.
- **Vesper's rock**: once Vesper has come for you, it perches here between runs.
- **The radio**, **the tape deck**, **the shelf of lost things**, **the Static's board** (camp projects), **the gear case**, and **the salt arch** back into Halcyon.

A "!" marks whoever has something new to say. Walk past and people mutter to themselves over their heads; Sable paces the post and walks back when you come over. Dialogue lives in `severed/dialogue.js`.

### Out in Halcyon: gifts and friends

After a room is cleared, its reward waits in the middle; take it and the two doors open. Each door promises one thing:
- **GIFT**: a choice of three gifts from one camp person. Each person gives their own kind: Calder (fire and damage), Pell (wire, armour, deflecting), Sable (dashes, speed, glints), Kesh (salt and antlers), Vesper (the dragon). Sometimes a gift is **bright** and 50% stronger. 25 gifts in all.
- **A FRIEND**: one of the camp meets you in the next quiet room, tells you a piece of their story, and hands you a gift. Each of them has a story told in chapters, in order, some only in the right district: Calder and bell three, Pell and their mum's lamplighter badge (find the badge and it pays off), Sable the Cantors' courier who started carrying the other way (and who hides Ode's letters), Kesh and the notices it scratches at. Someone with a chapter left is always picked first.
- **GLINTS**, **MEND** or **SCRAP**.

### Weapons

The gear case holds the Static's old lampbearer kit. Buy with glints; refit each up to three times for 2 scrap a level (+12% damage).

| Weapon | Cost | How it fights |
|---|---|---|
| The Torch | free | Three swings of teal fire; the third is a slam that cracks the floor and leaves it burning |
| The Wick Pike | 60 glints | Long jabs that reach twice as far; the third is a full spin |
| The Wire Hooks | 90 glints | Four fast rakes; the fourth flings a hook on its wire that cuts through everything and reels back |
| The Bellbreaker | 130 glints | A wide heavy sweep, then a smash with a shockwave |
| Kesh's antlers | a gift from Kesh | Three twin slashes; the third gores. Double damage to Cantors, half again to Bellwardens |

### Moves

- **Double dash**: two dash charges. **The Comet**: dash twice quickly, then strike, for a burning slam where you land.
- **Dash strike**: strike out of a dash to lunge. **Flicker**: dash through a blow at the last instant; time slips and the next strike is a sure double.
- **Deflect**: a strike that meets a shot turns it back as your own.
- **Flare** (hold for a **Blaze**): a ring of light that stuns and pushes back; it also loosens Hollis's hold.
- **The Sparkwire**: a thrown coil of live wire that crackles to nearby foes. With no coils left, throw again to set them all off (**Short circuit**).
- **Shatter**: a finisher on a stunned or seized foe below a third of its health breaks it outright.
- **Call Vesper**: hits and kills fill the dragon gauge; when it is full, call Vesper to fight beside you for about 10 seconds.

**How a swing lands.** The Torch has a four-swing chain: a cut or a quick jab (they alternate chain to chain), a backhand, then a rising cut, or a full spinning backhand when two or more foes crowd Ode, and the slam. Every swing steps Ode in to meet a foe that is a little out of reach, so blows connect instead of whiffing at air. The weapon leaves a smooth, white-edged smear for the whole cutting part of the swing; the arc of light on the floor sweeps the way the blow travels; a spin chases right round. Where a blow lands it draws a bright cut across the body and throws sparks the way it was going, and blows on the same foe add up in one swelling number. Ode eases into a run and out of it instead of snapping to full speed. The inverted impact frame is kept for the rare huge moments (the Comet, a Blaze, a Shatter), so an ordinary slam doesn't white the screen out.

**Every weapon's chain.** Each weapon has its own string of swings, and each swing its own smear, floor arc and cut mark:
- **Torch:** cut or jab, backhand, rising cut (or a spinning backhand in a crowd), slam.
- **Pike:** a straight thrust, a low second stab, a wide sweep, then the spin.
- **Hooks:** a right cut, a left cut (the same swing mirrored), a two-handed crash, then the fling.
- **Bellbreaker:** a hip sweep, a backswing the other way, then the hopping smash. Its swings are slow, so it gives you longer to follow up before the chain resets.
- **Antlers:** a right slash, a left slash, the two-handed rake, then the gore.

**Bodies in a fight.** Every body is the layered Severed Identity model, so blows land on it:
- **Flinches by direction:** foes (and Ode) twist away from the side a blow came from, or are shoved forward when hit from behind.
- **Stagger:** a heavy finisher on a Stilled, Glazer or Penitent knocks it two steps back and interrupts its attack.
- **Knockdown:** a heavy finisher that lands a sure double lifts it off its feet onto its back; it lies there, then gets up stiffly.
- **Poise:** Bellwardens shrug off light hits, but heavy blows wear down their poise; when it breaks, they stagger and can be punished.
- **Deaths:** thrown back by heavy blows, turned half round by doubles, or folding at the knees.
- **Waking:** as a Stilled is hurt, its porcelain glaze draws back and the white warms toward skin, so you can read how close it is to being woken.
- **Waking instead of breaking:** a Stilled, Glazer or Penitent below a quarter of its glaze and stunned (by a Flare, stagger or knockdown) gets a warm ring on the floor. Strike beside it and Ode lowers the torch and puts a bare hand to the glaze: it kneels, looks up, and goes home as light. Waking heals 6 and doubles the glints.
- **Penitents cling:** half the time a Penitent's lunge lands, it hangs off Ode's back, slowing them and bleeding a little HP. Strike or dash three times to shake it off (it's thrown flat), or Flare to burn it off.
- **Orsolo:** he has poise too (he staggers when it breaks). At half health Hollis takes him: he's lifted by violet strings from the wrists and the neck, moves on the count from then on, and Hollis reels Ode in on a string of their own ("Come here, little light.") straight into his hum. Dash or Flare to tear free.
- **Afterimages:** finishers, deflects, Blazes and tearing free of Hollis freeze Ode's two echoes in the pose for a moment. Big moments (a knockdown, a Shatter, poise breaking, the Comet) briefly pull the camera in.
- **Ode's own moves:** each weapon has its own body motion: the antlers rake with both hands and gore head-down, and the Bellbreaker sweeps with the hips and hops into its smash. The Comet is a real leap, the Flare lifts the torch overhead, calling Vesper throws a hand at the sky. Below a third of HP, Ode hunches and the stride shortens.

**Hollis's hold.** From the second district on, the HOLLIS bar fills: Ode moves slower and the hands go white. Now and then Hollis pulls, a violet tether dragging Ode back toward the way they came; dash against it, Flare, or call Vesper to tear it.

**Layers** (one at a time, F or RB): Two Echoes (from the start), Slip (50 glints), Shadow Walk (80), Glaze Turn (break Orsolo's gate).

**Keepsakes** (one at a time, earned): Calder's lighter, Pell's spare spool, a bundle of letters, a moth in a jar, a bell clapper, a sliver of the gate.

**Coats**: Rust jacket, Signal coat, Night run, Lamplighter red (build the lamp platform), Unglazed (find 6 letters).

### Letters, tapes, lost things, lore

- **Letters** (8): Ode's own letters to the next Ode, and a few from other lampbearers, two to a district. They fill the journal and the death screen.
- **Signal tapes** (6) play on the tape deck; **lost things** (8) fill the shelf.
- **Relics** (8, `severed/relics.js`): in some rooms a cairn of three stones, a candle and a relic sits under a violet seal. When the room goes quiet the seal lifts. Walk to it and Ode picks it up, holds it over his head, and it goes to light. A relic lasts one run like a gift, but each one costs something: the Cracked Lamp Glass (wider Flare, slower recharge), a Spool of Teal Wire, the White Envelope, the Bell-ringer's Mallet (every fourth strike rings and shoves), a Kiln Shard, a Coat Button (an echo takes the killing blow once), a Salt Reach Shell and a Porcelain Hand. Each comes out of a song. They show under This run in the ledger, and once carried they go on the shelf at camp.
- **Lore** (19 entries): each place, foe and person names itself once and fills the journal under Lore.

### Camp projects

Spend scrap at the board: More lights (2), Salt garden (2), Practice dummy (3), The lamp platform (4, plus 2 letters; unlocks *Everybody Hums* on the radio), Pell's gift rack (6: start every run with a gift).

Later projects open as you get further: **Chart table** (2, once you reach district 2; the ledger map on a table), **Lookout tower** (5, district 3; Wardens pay half again), **Shrine to the woken** (4, after 30 woken; +2 glints per waking), **Rehang the bell** (4, after Vell; you start runs with a little Vesper), **Relight Mereth's lanterns** (5, after Mereth; +15 max health).

### The camp grows

The camp changes with what you have done, not only with what you buy. After a couple of runs the first freed Static settle in a tent by the fire, and more tents, sitters, a washing line of bells, a Static flag and lamps appear after you beat Vell, after your first win, after Mereth and after an ending. The **tally wall** gains a mark for every five Stilled you wake. The **relic table** holds what you carry back from each Cantor you fell. The **settlers**, **tally**, **relics**, **chart**, **lookout** and **shrine** can all be used, and each has its own lore. Calder and Pell have new lines about all of it.

A rope on stakes with cloth tags marks the edge of camp. You stop at it.

### Saves

The title screen has **Saves**: three slots. Load one, or delete it to test from fresh.

## The cast's look

Every Cantor now has their own body and regalia, and the regalia shows what's coming. Full notes are in `docs/CHARACTERS.md`.
- **Vell** is built like a bell. He has a yoke of five bells that jangle on every windup, a hand bell, and a bronze gag. He tears bells off his yoke as his phases turn.
- **Corra** has a potter's build: a kiln-brown robe scorched black at the hem with an ember line, a leather apron run with old glaze, and a porcelain face and hands (she glazed herself first). She carries a long iron ladle of glaze that steams, and a cord of fired cups at her hips that chink when she moves. In her last phase a pale shell of glaze closes round her and thins as each coat cracks.
- **Aurel** is long and stooped, head tipped to listen: a slate-blue robe, a porcelain-white collar sewn with eight small porcelain ears, a shaved head, a linen bandage over his eyes and a brass ear-horn at his right ear. The horn lifts and the collar ears quiver toward every sound he hears. The bandage comes off in his last phase.
- **Ismay** is tall, slight and very upright: a pale lavender-grey robe buttoned to a high collar, a close white hood, and a long white pointer. Seven paper slips are pinned down her front, one per rule. Each rule Ode breaks tears one off.
- **Mereth** is tall and narrow as a headstone. She carries a crook with a swinging lantern, wears a black veil, and has three grave candles circling her. The candles spread out in her second phase and go out in her third, when the lantern drops to red.
- **Orsolo** wears a ring of gate keys and has the great gate key across his back.
- **Hollis** has a halo of seven discs, one per Cantor. A Cantor's disc is dark once you've silenced them.
- **Ode** has a satchel strap, a belt and buckle, a hip satchel, a bedroll, a lamp-oil flask, knee wraps, a scarf tail and a spare wick.

## The look

Every place has its own colour. The market's shadows are warm dust, the Stair's are cold blue, the Bellyard is rust and brass, the Halls lean violet, and the gate is the coldest of all. The dark past the edge of each room takes the same tint, so the ground reads as a ledge over something deep. Only coloured light glows: the campfire, lamps, glints and teal flame bloom, while white porcelain stays clean. The edges of the screen darken as Ode gets hurt, and a big hit splits the colours for a moment. All of this turns off on the low quality setting. The surfaces carry only a fine, still tooth (no crawling film grain, no scanlines), echoes are soft washes of colour rather than stippled dots, and the cliff under each room's edge is laid stone that falls away into the dark. Particles are never squares: sparks and embers are soft glows with a hot core that shrink as they die, porcelain breaks into small tumbling chips, and dust rises as soft puffs that thin away. Rubble, the fire ring and the salt boulders are irregular stones, falling glaze is a glossy lit drop, woken souls glow at their edges and fade toward their feet, and damage numbers that land together stack instead of overprinting.

**Light and stone (the environment pass, benchmarked on the Quiet Market).** Inside Halcyon the city itself is lit cooler and lower than its people, so the room's own lights read as pools: lit street lamps and paper lanterns throw amber, braziers violet, the Static's painted tags and dropped wicks teal. The shader takes the nearest eight (six on medium, four on low), each flickering on its own; there are no extra passes and no shadow maps. Every square is laid with the same border: dark slate between two brass inlays, the Cantors' seven-spoke rosette repeated along it, and a grated drain just inside. Each flagstone comes from a slightly different bed, some corners are chipped, and old spills are worked into the stone. Stone and timber blocks have their edges taken off so they catch the light. Crates are framed, banded and braced, and stall awnings stir. Everything solid sits in a soft contact shade (one instanced draw per room). Characters keep their long shadow, now softer and never pure black, plus a soft pool right under the feet. Below the open edges the rest of the city falls away into haze, rooftops with the odd lit window, so each room reads as one square of a bigger place. The Quiet Market also has its own set pieces: a tall Cantor stele with a porcelain seal behind the monument, notice boards pasted over with the Cantors' orders, and stalls left mid-sale (stool kicked over, scale dropped, fruit rolled away, a teal wick still burning in the dust). Every other district has the same treatment with its own light balance and set pieces: a Stilled knelt at a porcelain altar on the Hushed Stair, casting pits still glowing in the Bellyard, lecterns with an ear-horn in the Listening Halls, open glaze vats in the Glazeworks (the kilns throw orange light), visited graves with a brown wreath and candles in the Honoured Garden, and petition tables in the Seven Seats. The later districts now go further: the Glazeworks has chimney stacks, a glowing glaze trough and a cooling yard of fresh statues on pallets; the Garden has gravel paths, a lych gate, mourner statues, benches and lines of grave lanterns; the Seven Seats hang seven banners on the north wall (one rod bare), with galleries, monuments and wax-sealed scrolls on the petition tables. Hush pools and lit grave stones give off a faint violet light of their own, so danger still reads as violet.

Bodies are posed with care: Ode carries whatever is in hand upright with the forearm level (both hands for the Wire Hooks and the antlers), the free arm never locks straight when a strike throws it out, hands rest half-curled with the wrists turned in, Calder carries his lamp close at the chest, and anyone speaking lifts a hand a little as they talk. Hands are skin until the Stillness actually takes hold.

## Controls

Desktop first. Keyboard and mouse and an Xbox controller are both complete. Touch still works on phones.

| | Keyboard and mouse | Xbox controller |
|---|---|---|
| Move | WASD or arrows | Left stick |
| Strike (hold to keep swinging) | Left click toward the cursor, or J | X or RT |
| Aim | Mouse | Right stick |
| Dash | Space or Shift | A or LB |
| Flare (hold for a Blaze) | Right click or Q | Y |
| Sparkwire (throw) | R or middle click, toward the cursor | B or LT |
| Layer ability | F | RB |
| Call Vesper (when the gauge is full) | C | D-pad up or R3 |
| Talk, use (camp) | E | A |
| Ledger (map, gifts, journal) | Tab or M | View |
| Ledger tabs | Q and E, or 1 and 3 | LB and RB |
| Skip a conversation | Esc | Y |
| Pause, back | Esc | Menu, B |

These are the defaults. Strike, dash, Flare, the Sparkwire, talk and the ledger can be rebound on the Controls screen (title, pause, or Settings). Each action has two slots per device. Binding a button that is already in use swaps the two. Movement, aiming, Esc/Enter and A/B in menus stay fixed. The Controls screen draws the controller with what every button does.

Every menu works with the d-pad or stick, plus A and B. A legend in the bottom corner shows the buttons for the screen you are on, in whatever you last touched.

### Help for new players

- **No words shouted over the fight.** Move names (Blaze, Flicker, Turned back…) and labels like POISE BROKEN or OPEN no longer appear; the effects show what happened. Damage numbers stay, smaller. Pickups and room results show as one small line above the ability bar, and the hit counter in the corner is small.
- **Playtest guide.** Every time you press *Wake up*, a short guide comes up first: welcome, how a run works, fighting, controls (keyboard and Xbox), the camp, and **known issues**. You can open it again from the title screen or the pause menu. Flip pages with Q/E or LB/RB. *Start playing* already has the focus, so one press (Enter or A) skips it.
- **Hints.** In Halcyon they are a small tag in the top-right corner that never covers the fight: lore and letters only name themselves and wait in the journal, tips keep one short line. Only at camp do they show as a full card. Settings → Hints turns them all off (lore still fills the journal). The first time something happens (two doors, a gift, Lantern Moths, a Bellwarden, a hush pool, a bell, low health, Orsolo), a short card explains it with the right buttons. Each appears once. Settings can turn them off or bring them back.
- **The ledger.** The map now has two more tabs. *Gifts* lists this run's gifts and Pell's upgrades. *Journal* fills in as Ode meets people, foes, districts and hazards; each entry has a tip on how to deal with it.
- **Unbroken mode.** An optional assist in Settings. You take 20% less damage, plus 2% more each time you fall, up to 80%. After a few falls the camp suggests it once.
- **Aim assist.** Off, Light or Strong. It turns strikes toward the nearest enemy in front of you.
- **Controller settings.** Vibration strength and stick deadzone sliders.
- A Flare while Orsolo winds up his hum breaks it, as Calder says.

## Accessibility and phones

Settings has an **Accessibility** section:
- **Text size** (Normal, Large, Larger) scales menus, dialogue, hints and the words that float over the fight.
- **Game speed** (100%, 85%, 70%) slows the whole fight down. Menus are not affected.
- **Flashes: Reduced** removes the white impact frames and softens the hurt glow.
- **High contrast** makes panels solid black with bright borders and full-strength text.
- **Hold to keep striking** lets you hold Strike to keep swinging instead of tapping. Holding no longer Gathers while it's on.
- **Dialogue text: Instant** shows each line at once instead of typing it out.
- **Touch buttons** (Small, Normal, Large) and **Touch layout** (buttons on the right or the left; the joystick side swaps with them).

On phones:
- In camp the use prompt is a large button pinned to the bottom right instead of floating over the thing you're near, which could be off the top of a landscape screen.
- An arrow at the edge of the screen points to the salt arch when it is out of view.
- Tapping skips a district's arrival card.
- Short landscape screens get a compact title menu and dialogue box.
- The first room's enemies come after six seconds even if Ode hasn't walked yet.
- Erasing a save asks for a second tap instead of a browser dialog, which pages in a frame can't show.

## Arriving in a district

The first room of each district opens with a short letterboxed shot: the camera starts wide over the room and comes down onto Ode while the district's name comes up and Calder says a line over the radio. The first visit runs about four seconds, later visits about two and a half. Strike, use, Space or Esc skips it. The fight starts when it ends.

## Boss details

Vell's torn-off bells land on the deck and stay there as cover; strike one and it tolls, stunning nearby Stilled. Orsolo's gate key goes white while he hangs strung. Hollis's halo loses a disc for every eighth of his health.

## Things to break

Every chamber outside the big fights has a few little clusters of breakable things by the walls and in the open: clay pots and crates in the Market and the Glazeworks, porcelain urns on the Stair, in the Halls and the Seven Seats, crates in the Bellyard, grave lamps in the Garden. A strike or a dash smashes them. About half drop a few glints, and now and then one holds a balm (more often when Ode is below half health).

## Who's talking

When someone speaks, the dialogue box shows their portrait beside their name and who they are, the way Hades does. The portrait is their own 3D model, rendered live as a three-quarter bust. It moves as they talk and reflects how they look right now: Ode's porcelain hands, outfits and gear. Each speaker's colour lights the backdrop and the box edge. Anyone who isn't in the scene gets a sigil with their initial instead.

## How rooms unfold

A few rules borrowed from how Hades paces its chambers, rebuilt for Halcyon:

- **The room wakes in stages.** When you walk in, only some of its bells, vents, ears and lit stones are live. Each time a wave falls, more of them stir (a violet flare and a soft toll: "The room stirs"). On the Stair the glaze falls faster as the room wakes.
- **A lamp on a door means a quiet room.** At most once per district, one door may show a lamp. Behind it there's no fight, just a lamp someone kept lit. It mends about a third of your health and gives a few glints.
- **Early on, sometimes only one way on.** In the Market and the Stair, one door is sometimes sealed. Choices widen as you climb.
- **A skull on a door is a Warden** (as before): a harder fight off the main road.

## Ranks

Ode keeps growing across runs. Everything earns experience, and it is never lost: waking a Stilled (+2), stilling any foe (+1), a Warden (+10), a Cantor (+25), clearing a room (+3). A rank-up shows a short card and takes effect at once.

| Rank | Experience | Unlock |
|---|---|---|
| 2 | 40 | **Ember Flurry**: with the Torch, strike twice, wait a beat, strike again for three quick cuts ending in a shove |
| 3 | 110 | +10 max health |
| 4 | 210 | **Lighthouse**: hold strike to gather light (slow walk), let go to cleave all the way round. Hold to the flash for +45% |
| 5 | 340 | Flare recharges 20% faster |
| 6 | 500 | **Afterglow**: big finishers that land leave a ring of teal light that hurts what it rolls over |
| 7 | 700 | +1 dash charge |
| 8 | 950 | +10% damage |

The end-of-run screen shows your rank and how far to the next. From rank 4, holding strike gathers light instead of repeating swings; tap to chain.

## Chapter one: the way to the north gate

Four big rooms, 24 m square, each fought in four growing waves, then Orsolo's gate: the Quiet Market (stalls, fountain), the Hushed Stair (terraces, hush pools), the Bellyard (bell frames, ropes), the Listening Halls (pillars, ears). Foes get about 16% tougher per room. Layouts and waves are in `severed/levels.js`.

**Woken.** When a Stilled or a Bellwarden breaks, a warm figure of the person it was rises out of the glaze and fades. The light they hid comes loose as **glints**, which come home with you even if you fall.

**Air.** Every district has its own: dust in the market's lamp light, hush mist on the Stair, rust off the bells, violet motes in the Halls, porcelain flakes at the gate.

## Chapter two: past the gate, up to Hollis

Breaking Orsolo's gate no longer ends the run. The gate opens inward, into the inner city where the Cantors live, and the run goes on (the way Clancy goes back into Dema): nine rooms in all, about 16% tougher each.
- **The Glazeworks** (district six): beehive kilns, vats of glaze that drink sound like hush pools, racks of figures waiting to be fired, flues that breathe on a count.
- **The Honoured Garden** (district seven): rows of stones, some lit violet. Come near a lit stone and it brightens, then one of the Honoured gets up in front of it. Porcelain cypresses, a tomb with its door glazed shut. Kites everywhere.
- **The Seven Seats** (district eight): seven thrones round a dais, Orsolo's in pieces; ears in the walls, two bells, flues.
- **The Spire**: **Hollis**, the First Cantor (the lore's Nico). Rings and volleys like Orsolo, plus the hum drawn as violet lines across the floor (dash through them, never along them); reels Ode in; steps out of his body. At two thirds he calls kites and raises the Honoured; at one third he calls more, and Vesper comes on its own. Beat Hollis to finish the run. If you're wearing Orsolo's robe, the ending is different.
- Breaking the gate still counts as a gate broken (and still pays scrap, the tape and the robe); silencing Hollis counts as an ending.
- New letters (6), tapes (3) and lost things (4) for the inner districts, new lore entries, and new camp conversations with Calder and Pell.

**Floor plans.** Street chambers, Warden rooms and quiet rooms are no longer always square. Each takes one of eight outlines, never the same twice running: an octagon, a round court, a cross, a funnel that opens out from the door, a taper that closes toward the far doors, a hall pinched in the middle, a stepped dog-leg, or the plain square. Wall mass fills what the outline leaves out: tall to the north and west, broken down to a parapet on the open south and east. Nothing is built inside the walls, a dash goes through props but never through a wall, and shots stop at them (`PLANS` in `levels.js`). District halls take an outline too, but only one that swallows nothing the hall already put down and keeps both doors and the way in clear; when no stock outline fits, each free corner is cut back as far as it will go, so a hall gets an outline of its own (every hall but the Quiet Market's now has one). The boss arenas do the same, keeping clear the points their fights use (the star, Hollis's anchors, the gate's bells): Orsolo's gate cuts its south corners, the Spire takes the taper, Mereth's garden the cross; Vell's bellyard has no free corner and stays square. The pools of light in a dark room, where they drift, and where the Honoured are summoned are only ever picked on open floor.

**Troubles.** After your first run, about six chambers in ten have one thing about them that is different this time, chosen fresh every run and never the same twice running. It is named when you walk in, and seeing it off pays 8 glints (`TROUBLES` in `game.js`):
- **The Bell Hour**: a bell over the room tolls every seven seconds or so. Its ring hurts the Stilled too. Commonest in the Bellyard.
- **Lamps Out**: the room is dark but for Ode's torch and two drifting pools of light. Not in the Quiet Market; commonest in the Halls, the Glazeworks and the Seats.
- **The Hush Rises**: hush closes in from the walls while the fight lasts, and stings outside its edge. It draws back when the room is clear.
- **Watched**: an extra kite in each wave.
- **A Kept Lamp**: a Static lamp stands in the room. Inside its ring of light Ode's strikes do 30% more.
- **The Drill**: the Stilled move on one count, all together, in hard surges.
- **The Firing** (Glazeworks only): every few seconds the kiln floor takes a breath and fires: orange discs glow under Ode and under one of the Stilled, then flash. Glaze holds whoever is standing in them, Stilled included (they take a hit and are stunned).
- **The Vigil** (Honoured Garden only): four kneeling porcelain mourners hold violet candles, threaded to every Stilled in the room. While any candle burns, the Stilled take half damage. Strike a candle to put it out.
- **What They Take** (from the Stair on): porcelain hands come out of the walls, one at a time, along a pale streak. One that catches Ode takes a few glints and glazes him for a moment. Strike a hand while it is out and it breaks, giving back twice what it took.
- **The Lullaby** (from the Bellyard on): the hum swells for six seconds in every nine, and a violet ring closes in on Ode while he stands about. Swinging and dashing push it back; let it close and Ode nods off (slowed, can't swing for a moment).
- **In Session** (Seven Seats only): the council sits. Every five seconds a verdict is drawn across the floor as a straight violet line, and comes down a moment later on whoever is in it. Stilled caught under a verdict are hurt and stunned, so stand crooked and make them rule on each other.

**Wirebinders** (past the gate). White-robed Stilled with a spool of teal wire. One keeps to the middle distance, draws its arm back along a pale streak, and throws the wire down it. Caught, Ode can't go further than the wire, and the binder backs off reeling him in. Strike the binder, or dash against the wire twice, to snap it (a dash snap staggers it).

**Glaze breaks off.** When Ode is glazed, every swing or dash knocks some of it off.

**Verses** (journal, *Songs*). Lines from *Keep My Lamp Lit* and *Lamplight, Carry Me* come back to Ode when he lives them inside Halcyon: a room with its lamps out, hands in the walls, the lullaby, a kept lamp, a rule, an echo, the white-handed echo, the letter under the bed, a lit beacon, a Wirebinder broken, being glazed, the council in session, a letter found, glaze broken off, the knocking kiln, the wire, the hidden hummer, a relic lifted, every lantern carried. Each line is +1 scrap, and locked lines say where to find them. The whole of *Keep My Lamp Lit*: the torch flares 15% sooner on every run. The whole of *Lamplight, Carry Me*: +10 max health on every run.

**Happenings.** Things occur in a run because of what Ode has already done. They are planned when the run starts, each tied to one chamber, and the same set is not used two runs running (`planHappenings` in `game.js`).
- **Where you fell** (always, after a death): the chamber where the last Ode fell has their guttered torch, a half-written letter and a wick still lit. Walk to it for glints and a little health; the banner says what stopped them.
- **A procession** (after two runs): in the lull after a chamber's first wave, six Stilled cross the room in file behind a bell. Keep back and don't strike, and they pass without looking up, for 12 glints. Touch one and all six turn.
- **Hollis looks in** (after breaking the gate, or three deaths): mid-fight every Stilled stops and faces Ode, Hollis says one line, and they come on a fifth faster. His line depends on your history: the robe, an ending, which Cantors you have silenced, how many times you have died.
- **One you let go** (after freeing three kites): a warm-eyed kite comes over the wall once and stoops on the biggest thing in the room.
- **If you hear anyone** (after two runs): somebody is hiding in one of the room's barrels or crates, humming the wrong notes so they stay awake. Follow the teal ripples and the sound, and break it open: they are woken, 10 glints.
- **A beacon** (after two runs): an old signal brazier, cold. Strike it and it lights; the Static see it from the Saltreach, and in the next room a supply drop comes over the wall (+30 HP, +10 glints).
- **Friend or foe?** (after five runs): once the room is quiet, somebody stands behind Ode in his coat with his torch, and white hands. It fights the way Ode does: a three-strike combo, a dash in from range, and it steps out of your swing. Break it for 20 glints and 20 HP.
- **The inner city has moments of its own** (after the first run, most runs, one per district past the gate):
  - *Glazeworks: knocking.* A small bricked kiln with an iron door, and someone inside knocking, three then three. Break the door (three strikes) to let them out: they are woken, and pay 12 glints.
  - *Honoured Garden: a stone with your name.* A lit grave stone reads ODE, honoured, kept, with fresh flowers. Walking up to it is a banner and a line from Ode. Break it (three strikes) for +10 max health this run.
  - *Seven Seats: a petition.* A lectern with a petition from someone in the city, signed by more names than fit on the page. Read it when nothing is close (8 glints), and Ode signs under them.
- **Somebody you woke** (after waking six Stilled): when Ode is under about half health, someone at a window shouts, stuns the Stilled nearby and throws down a balm. The banner counts how many are awake now.

**The districts remember.** On the way into a hall, the line you get can come from your history, and the district plays that way: with Vell silenced the Bellyard's bells toll much less often and the Bell Hour never happens there; with Mereth silenced the Garden's stones raise the Honoured less often. The Seats, the Halls, the Market and the Glazeworks each have a line for the gate broken, the Stilled you have woken, your deaths and the kites you have freed.

**How they move.**
- The **Stilled** no longer queue. Each holds its own angle and comes round the side, and they walk on the Cantors' count: held a beat, then forward, so a crowd surges and stops.
- **Penitents** come in weaving side to side, and skid and stumble when a lunge misses.
- **Glazers** spring away sideways after every throw.
- **Lantern Moths** flick off to one side when Ode swings near them (once every couple of seconds).
- **Bellwardens charge.** From mid range one sets its shoulder and follows Ode with it, a streak on the floor showing the line; then it stops following, and goes. It knocks its own Stilled aside on the way. If it runs into a wall it is stunned and open.

**Attacks look like what makes them** (`fx.js`):
- A **Stilled**'s chop crazes the floor in a fan where the arm will land. A **Bellwarden**'s slam crazes a full circle and a bronze bell-mouth closes over the cracks.
- **Rings** are drawn as the sound they are, in a band that stays the same width however far it travels: the Cantors' hum is a trembling five-line stave, bells send a bright lip with ripples behind it, Mereth's rings are small flames, a slam throws porcelain grit. Ode's own rings stay Static teal.
- **Thrown things** are what the thrower carries: a Lantern Moth spits a violet drop with wing dust, a Glazer lobs a turning porcelain shard, a Listening Ear sends arcs of whisper, Mereth throws lantern flame, Orsolo throws brass keys, Hollis throws pins trailing string.
- A **Penitent**'s lunge is drawn first as the drag of knees and hands down the line it will throw itself along. A **Snuffer**'s smother is the mouth of its cup coming down with smoke curling under it. A **kite**'s gaze is an eye on the floor.
- **Vell**'s bell swing is ruled across the deck as the path of the bell's lip, and his falling bells show the bell's mouth where they will land. **Mereth**'s hunting mark is her lantern's light on the ground, barred by the cage.
- Whatever the Cantors **call up** comes through their seal: a ring, seven lights and a seven-pointed star, turning on the floor.

**Regions, not rooms.** Each district is now walked through like a Hades region: a **street chamber** first, then (if you take the skull door) a **Warden**, then the district's own **hall**. Street chambers are built fresh every run from one of five shapes (lanes, crossroads, a ring round one great piece, a wall with gaps lined up on the doors, narrows that make a switchback), using that district's own pieces and hazards, mirrored and jittered at random, never the same shape twice running.

**Wardens** (skull doors): one per district, a Stilled the Cantors watched so long it grew to fill the attention: the Porter, the Stair-Keeper, the Great Bellwarden, the First Penitent, the Kiln Mother, the Sexton, the Usher. Huge, with a health bar; calls for help every few seconds; at half health it rages and breathes rings of hush off a violet warning disc. Pays glints and a gift.

**Four bosses a run, as in Hades.** Two districts now end with a Cantor of their own. Once you clear the Bellyard's hall or the Honoured Garden's hall, both doors are marked **A CANTOR**. Beating one pays glints, 2 scrap and a gift, and the run goes on to the next district.
- **Cantor Aurel, the Listener, keeper of the Listening Halls** (end of the Listening Halls; the third Cantor; he built the great ears so nobody would call for help unheard, then took his own eyes to hear only the hum). His arena is the oldest hall, round, with great porcelain ears all round the wall. The district hall now offers his door.
  - *How he hunts:* he goes where he last **heard** Ode (a pale ring on the floor), not where Ode is. Strikes carry ten paces, dashes seven, a Flare the whole hall, footsteps two. He is deaf while he attacks. Go quiet and he loses you and stops to listen; your next strike **from the silence** lands at 2.2× and staggers him. A Sparkwire coil buzzing on the floor lures him to it.
  - *First third:* the **lance** (a long line) and the **pounce** (he leaps onto the spot he heard and lands in a ring).
  - *Second third:* raises **four great ears**. While any stands he takes a third of the harm, hears farther, and the nearest ear spits hush at every sound you make. Breaking them is loud. With all four down he is open. He adds a **shout** (a cone).
  - *Last third:* the bandage comes off and he **sings**: a ring spreads from him every few seconds, and wherever it passes over Ode he hears him, however quiet. Dash through it.
  - Silencing him: journal and lore entries, a seventh burn on Ode's coat, the third disc goes dark on Hollis's halo (and the third seat goes dark in Ismay's council), a charm (*Aurel's ear-horn*: the Listening Ears hear you at half the distance, and your first strike on anything lands 50% harder), and new lines from Calder, Pell, Sable and Hollis.
- **Cantor Vell, the Ringer** (end of the Bellyard; the fourth Cantor; he hung the bell that rang the night of the Hush). His arena is the **belfry**: a timber deck under four great bells, with slack bell-ropes, scaffolds along the walls, a boarded-over clapper well and a broken rail above the yard.
  - *First third:* a brawler. He **swings his hand bell** in an arc that is marked on the deck first; stand behind him. He also stamps out rings and tolls a corner bell, which sends a gap ring.
  - *Second third:* tears the ropes loose, so **bells fall out of the rafters**: one marked where Ode is heading, more round about, in waves. Two Bellwardens come up. He now swings twice, and two bells toll back to back.
  - *Last third:* **the peal**: all four bells, one after another, each sending its own gap ring. He also swings **the clapper** round the deck like a spoke; keep moving the way it turns, or dash through it.
- **Cantor Corra, Keeper of the Glazeworks** (end of the Glazeworks; the fifth Cantor; she fired the glass for every lamp in Halcyon, then fired the people). Her arena is the **firing yard**: a round firing floor, four beehive kilns and their chimneys, rows of fresh-fired figures, and three cold iron rings where her own kilns will stand. The district hall now offers her door.
  - *First third:* **pours** a line of glaze discs from her ladle along a streak toward Ode (it glazes whoever it lands on, and stuns Stilled caught in it), **lobs** glaze shots, and **glazes your throat**: a pale cone that, if it lands on Ode, takes Flare and Spark away for a few seconds ("glaze my throat and steal the sound from the air").
  - *Second third:* **lights her kilns** on the three rings. While any burns she takes a third of the harm, the kilns spit glaze, and the floor under Ode fires every few seconds. Break the kilns and she is **open**.
  - *Last third:* **one more coat.** She glazes herself, three coats; each takes three strikes to crack off and lets almost nothing through. With the last coat off she is open, and ten seconds later she coats herself again. Her pour fans out in three lines, and she sends a ring.
  - Silencing her: the journal's Corra entries, a fifth burn on Ode's coat, her disc goes dark on Hollis's halo, a charm (*Corra's ladle-chip*: glaze wears off 60% faster and a glazed throat clears sooner), and new lines from Calder, Pell, Sable and Hollis.
- **Cantor Ismay, the Teacher, keeper of the Seven Seats** (end of the Seven Seats; the seventh Cantor; she wrote the Seven Rules and taught them to the city's children in their sleep). Her arena is the **council floor**: seven high seats in a half ring, petition benches and braziers. A seat is lit while its Cantor still sits (Hollis and Ismay always; Aurel, the third, until silenced; Orsolo until you have won once; Vell, Corra and Mereth until silenced). The district hall now offers her door.
  - *Her rules:* every few seconds she lays one of the Seven Rules on Ode, with its line as a banner, and a ring closes round Ode's feet. **Break it before the ring closes** and she cracks (a big hit, open for two seconds, a slip tears off her robe). **Keep it** and she mends. KEEP STILL: she pulses rings; dash twice. KEEP YOUR TEETH TOGETHER: she fires volleys; Flare. KILL THE LIGHT: the room goes dark; strike her three times. STAND IN LINE: five Stilled march across in a line; strike one and the whole line wakes. If the line is kept, they turn on you.
  - *Between rules:* **raps** her pointer down a long straight line, and throws **fans of paper slips**. From the second third she also sends a ring, and the rules come quicker.
  - *Last third:* **the council rises.** Every lit seat throws a verdict beam across the floor through where Ode stands. Silence the other Cantors first and fewer seats can speak.
  - Silencing her: the journal's Ismay entries, a sixth burn on Ode's coat, the seventh disc goes dark on Hollis's halo, a charm (*Ismay's red pencil*: Flare recharges 15% faster, dashes 10% faster), and new lines from Calder, Pell, Sable and Hollis.
- **Cantor Mereth, Keeper of the Garden** (end of the Honoured Garden; the sixth Cantor). Her arena is the oldest part of the garden: an inner and an outer ring of blank stones with gaps to walk through, a great tomb with a figure lying on it, cypresses, candles and four lantern posts.
  - *First third:* keeps her distance. She throws **fans of light**, sends slow **lantern-orbs** that drift after Ode and burst into a small ring, and raises the Honoured.
  - *Second third:* lights **four lantern stones** on the posts. While any of them burns she takes only a third of the harm, and each stone throws light at Ode. Break all four and she staggers, **open**.
  - *Last third:* **goes under the garden.** A mark on the ground hunts Ode, stops for a breath, then she comes up through it. This happens three times, and after the third she is open.

**The bosses**, rebuilt in thirds (the bar has two notches; a phase always stops on its notch, and the boss can't be hurt while the fight changes):
- **Orsolo, Orsolo's Gate.** A round listening court: brass rings and spokes in the floor, seven lights in an indigo seal, banners on the pillars, the whole city kneeling round the edge facing in, two great bells on frames by the gate.
  - *First third:* hums rings, spirals shot, steps out of his body, and **rings the bells**: each toll rolls out a huge ring with one teal gap. Stand in the gap.
  - *Second third:* **"Lamps out."** The court goes dark but for three drifting pools of light; the dark slows and stings. The Honoured rise. Both bells ring now, one after the other.
  - *Last third:* **Hollis takes the strings** and walks him. **The procession:** walls of hush march down the court, each with one gap (or dash through as it passes).
- **Hollis, the Spire.** A seven-pointed star cut into the floor in brass, strings hanging from the dark, Stilled hung round the edge like puppets, a parapet with the city far below.
  - *First third:* rings, volleys, the lines of hum, steps out of his body.
  - *Second third:* lets go of three **puppets**, which drop and fight; calls kites and the Honoured; **the star**: three of its seven lines brighten, then the hum runs through them.
  - *Last third:* **rises out of reach** on three violet **string anchors** while **the stillness closes in** from the edges. Break all three anchors and he falls, **open** (half again damage) for a few seconds. He rises again every fifteen seconds or so. Five lines of the star at a time now. Vesper comes.

**What they carry** (`regalia.js`). The Stilled and what the Cantors made of them can be told apart across a room:
- A **Stilled** wears a porcelain collar fired shut round the throat, and one of three things it was still holding when it stopped: a house lamp gone out, a Cantors' notice pinned to the chest, or a hand bell with the clapper taken out.
- A **Glazer** carries a crock of wet glaze on its back, slopping over, and the ladle it throws with.
- A **Penitent** has a rope round the neck with the stone it was told to carry, bound wrists, and a tally of apologies down its back.
- A **Snuffer** carries a rack of lamps it has put out, and the last smoke still comes off its cup.
- A **Bellwarden** wears an iron yoke, a cracked bell chained to its chest, and the chain it would be led by.

**Snuffers** (new foe, districts 6 to 8): grey Stilled with a long pole and a brass cup, Halcyon's lamp-killers. They keep their distance, hold a violet thread to another Stilled (it takes half damage until the Snuffer falls), and smother the ground where Ode is heading in heavy smoke that slows and stings. Kill them first.

**New at camp**
- **The Static's tunnel** (6 scrap, after breaking the gate): a hatch by the arch. Use it to choose where runs start: the Quiet Market, or up the tunnel in the Glazeworks with two free gifts.
- **The kite perch** (3 scrap, after letting 3 kites go): a pole by the arch where the kites you let go come to rest.
- **Dawn coat**: silence Hollis.
- **The Seven Rules** (appears after breaking the gate): a grey stone by the gate with Halcyon's laws cut in it (Dema's seven rules, made ours). Choose any of them before a run; the lines you take glow violet. Speak softly (+25% life on everything but Cantors), Wear the grey (+20% enemy damage), Gather together (+1 Stilled per wave), No lamp after dark (Mend heals half), Bow to the Seven (+33% life on Orsolo and Hollis), Keep still (dash recharges 30% slower), Mind the Eyes (+12% enemy speed). Each rule adds 15% to the glints you carry home; reaching the top under rules pays a scrap per rule. Win under 3 and under all 7 for new lore; win under 4 for the **Broken grey** coat.
- **Settings: Combat effects**: a slider for how strong the swing smears, sparks, trail, afterimages and glow are (30% to 130%).
- **Keepsakes**: a kite's feather (let 8 kites go: kites take twice as long to see you, +8% speed), a candle from row four (reach the Garden: +10 HP, +40% damage to the Honoured), the sixth seat-plate (reach the Seven Seats: +20% damage to Cantors).

**From the newer lore.** Four pieces taken from the band's later story and made our own:
- **Kites** (the Bishops' vultures): pale carrion birds the Cantors look out through. One circles high, out of reach, and its gaze is a violet ring on the floor that follows Ode a step behind. Stand in it too long and it tells Hollis: "SEEN", a Stilled is called to the spot and the hold tightens. Then it stoops, and only low (stooping, or knocked out of the air by a Flare) can it be struck. A kite that falls is let go: its eyes go warm and it flies off over the salt. From the Hushed Stair on.
- **The Honoured** (the Glorious Gone): when Orsolo calls for help, violet-lit grave stones rise out of the floor and a Stilled gets up from each. Wake it and its stone goes warm and sinks.
- **The robe** (Clancy taking Nico's robe): the first time Orsolo falls, his robe lies where he fell. Walk over it and it's yours as a keepsake: +35% damage, but Hollis's hold starts in the first district and tightens half again as fast. Or walk on and leave it.
- **The whetstone** (Voldsoy and the Paladin Strait): a slab of black stone by Kesh's den, carried back from an island past a strait of brine where nothing is ever quiet. Once you carry Kesh's antlers, 4 scrap whets them: +25% damage with the antlers.

**Hazards** all telegraph first and hurt the Stilled too: hush pools, falling glaze, tolling bells, hush vents and listening ears.
