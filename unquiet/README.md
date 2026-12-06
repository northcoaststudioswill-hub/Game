# UNQUIET

*The city wants you quiet.*

An isometric action roguelite in our own universe, built on **Severed Identity**, our four-layer 3D character system.
Everything lives in `severed/`: `play.html` is the game, `index.html` is the character lab. See `severed/README.md` for the code map.

## The world

- **Halcyon** is a pale walled city that runs on silence. Its creed, **the Stillness**, teaches that to stop making sound is to find peace. The Cantors call death *the long hush*.
- **The Cantors** are seven robed rulers in deep indigo and brass who hum the city still. **Hollis**, the First Cantor, leads them. **Orsolo** keeps the north gate.
- **The Stilled** are citizens who gave up their voices. The Stillness glazes their hands and throats to cracked porcelain.
- **Bellwardens** are the Cantors' giant enforcers, and **Lantern Moths** are pale creatures drawn to light that spit violet hush.
- **The Static** are rebels who keep noise alive out on **the Saltreach**, a salt-flat desert beyond the walls. Their colour is signal teal, and they wear wraps of coloured wire.
- **Calder** leads the Static and carries a teal signal lamp.
- **Saltwire** are the Static's band. They play every night from the roof of the old signal tower, and the Cantors have never found it.
- **Ode** keeps waking up inside Halcyon and keeps trying to get out.

The Stillness is the Control layer: porcelain spreading from the hands, the inner threads showing at the joints, the body *stilled* into someone else's pose. Each character's Echo is the part of them that refuses to go quiet.

## Music

The soundtrack is by **Saltwire**: *Salt Reach* (title and camp), *Stalking Silence* (instrumental, only in rooms with foes; Orsolo's gate holds on an organ drone until it gets its own track) and *Porcelain* (when the gate breaks, and on the radio). Inside Halcyon only instrumentals play; the songs with words are for the camp, the radio and the way out. *Everybody Hums* plays on the camp radio once Saltwire's stage is built. The files are in `severed/music/`.

The mix follows the game (`severed/audio.js`):
- **Fights:** the song plays full and open while enemies are up.
- **Quiet rooms:** it drops behind a low-pass filter once a room goes quiet.
- **Stingers:** it dips under the stinger when a room clears or a reward lands.
- **Menus and dialogue:** it sinks under water in menus and ducks under dialogue.
- **Low health:** it pinches when Ode is low, with a heartbeat.
- **Death:** it slows to a stop when Ode goes quiet.
- **Orsolo, phase two:** *Porcelain* jumps to its loudest section when he drops below half.

The songs loop on their own sections, so the fade-outs never play mid-fight.

Every attack has a sound that swells into the exact moment it lands:
- the Stilled chop at 0.5 s;
- the Bellwarden slam at 0.9 s;
- the Moth spit at 0.6 s;
- Orsolo's ring, matched to his cast;
- the bells, 1.1 s before they toll.

## The camp

Between runs Ode wakes at the Static's fire on the Saltreach (`severed/hub.js`) and walks around it:
- **Calder** has the story. Lines are told by priority, and react to how the last run went: what killed you, how far you got, whether you broke the gate.
- **Pell** keeps the workbench, with three upgrades that last: Spool of Wire (HP), Lamp Oil (damage) and Tuning Fork (noise cooldown).
- **The radio** plays Saltwire.
- **The Static's board** takes scrap for camp projects (below). The map is on Tab or View.
- **The practice dummy** (once built) takes hits at camp: strike it to feel the Rattle land.
- **The salt arch** leads back into Halcyon.

A "!" marks whoever has something new to say. Dialogue lives in `severed/dialogue.js`.

### The gear case

The road case by the logs holds Saltwire's old gear. Everything you unlock here stays.

**Weapons** (bought with tones; restring each one up to three times for 2 scrap a level, +12% damage per level):

| Weapon | Cost | Combo |
|---|---|---|
| The Rattle | free | Two swings, then a slam that cracks the floor |
| The Mic Stand | 60 tones | Two long, narrow jabs, then a full spin that hits all around |
| The Cymbals | 90 tones | Three fast crashes, then a thrown disc that cuts through everything and comes back |
| The Bass | 130 tones | A wide heavy sweep, then a smash with a shockwave that reaches whoever the blow missed |

Every weapon also has a **dash strike**: strike right out of a dash and Ode lunges low for heavy damage.

**Layers.** Every body in Unquiet is drawn in layers on one skeleton: the self, the identity (clothes), the control (the Cantors' wire and glaze) and two echoes replaying the moment before. Ode can work their own layers. Carry one at a time and use it with F (RB on a controller):

| Layer | Ability | Unlock |
|---|---|---|
| Echo | **Encore**: for 8 s both echoes step out to Ode's sides and repeat every strike from where they stand | from the start |
| Identity | **Slip**: drop the coat; 3 s unseen and untouchable, faster, and the next strike hits three times as hard | 50 tones |
| Shadow | **Shadow Walk**: sink into your own shadow for 2 s, untouchable and fast; rising knocks back and hurts everything close | 80 tones |
| Control | **Glaze Turn**: seize everything within 4.5 m for 3 s (Orsolo for 1 s, and it breaks his song); seized enemies take 50% more damage. Costs 6 HP | break Orsolo's gate |

**Keepsakes** (carry one at a time; earned, not bought):

| Keepsake | Effect | How to get it |
|---|---|---|
| Calder's lighter | +15 max HP | Go into Halcyon twice |
| Pell's spare spool | +1 Sparkwire coil | Buy 3 upgrades at Pell's bench |
| Torn setlist | Noise recharges 20% faster | Find 3 lyric sheets |
| Glass tuning peg | Dash recharges 35% faster | Fall 4 times |
| Bell clapper | +30% damage to Bellwardens and Cantors | Reach the Bellyard |
| Saltwire's pick | +12% double-damage chance | Break Orsolo's gate |

**Coats** (Ode is rebuilt in the new colours on the spot): Rust jacket (to start), Signal coat (break the gate), Night run (3 scrap), Stage jacket (build Saltwire's stage), Unglazed (find 6 lyric sheets).

### The tapes, the shelf and lore

- **Signal tapes** (6): recordings from before and during the Hush. One waits somewhere in each district, one is behind Orsolo's gate, and Calder leaves the last one in the deck once you have the rest. Play them on **the tape deck** by the radio; each one is a transcript over the hiss, and together they tell how the Hush began, who Orsolo was, and what Calder did. Calder talks about each one.
- **Lost things** (8): what the Stilled were carrying when they went quiet. A Stilled or a Bellwarden sometimes drops one as it shatters. They appear one by one on **the shelf of lost things** near the fire.
- **Lore hints** (16): the first time Ode meets each district, the gate, each kind of foe, the hum, the echoes, Noise, the Saltreach, the signal tower and the seven Cantors, a short "From Halcyon" note tells what it was and what that means in a fight. They show even with hints turned off, once each, and stay in the journal under **Lore**.

### Camp projects

Scrap comes from doors marked SCRAP and from breaking Orsolo's gate. Spend it at the board:

| Project | Cost | What it does |
|---|---|---|
| More lights | 2 | A second ring of bulbs over the fire |
| Salt garden | 2 | Glowing salt crystals along the path to the arch |
| Practice dummy | 3 | A glazed dummy to strike at camp |
| Saltwire's stage | 4, plus 2 lyric sheets | A stage by the radio; unlocks *Everybody Hums* on the radio |
| Pell's gift rack | 6 | Start every run with a random gift |

## Controls

Desktop first. Keyboard and mouse and an Xbox controller are both complete. Touch still works on phones.

| | Keyboard and mouse | Xbox controller |
|---|---|---|
| Move | WASD or arrows | Left stick |
| Strike (hold to keep swinging) | Left click toward the cursor, or J | X or RT |
| Aim | Mouse | Right stick |
| Dash | Space or Shift | A or LB |
| Noise | Right click or Q | Y |
| Sparkwire (throw) | R or middle click, toward the cursor | B or LT |
| Layer ability | F | RB |
| Talk, use (camp) | E | A |
| Ledger (map, gifts, journal) | Tab or M | View |
| Ledger tabs | Q and E, or 1 and 3 | LB and RB |
| Skip a conversation | Esc | Y |
| Pause, back | Esc | Menu, B |

These are the defaults. Strike, dash, noise, the Sparkwire, talk and the ledger can be rebound on the Controls screen (title, pause, or Settings). Each action has two slots per device. Binding a button that is already in use swaps the two. Movement, aiming, Esc/Enter and A/B in menus stay fixed. The Controls screen draws the controller with what every button does.

Every menu works with the d-pad or stick, plus A and B. A legend in the bottom corner shows the buttons for the screen you are on, in whatever you last touched.

### Help for new players

- **Hints.** The first time something happens (two doors, a gift, Lantern Moths, a Bellwarden, a hush pool, a bell, low health, Orsolo), a short card explains it with the right buttons. Each appears once. Settings can turn them off or bring them back.
- **The ledger.** The map now has two more tabs. *Gifts* lists this run's gifts and Pell's upgrades. *Journal* fills in as Ode meets people, foes, districts and hazards; each entry has a tip on how to deal with it.
- **Unbroken mode.** An optional assist in Settings. You take 20% less damage, plus 2% more each time you fall, up to 80%. After a few falls the camp suggests it once.
- **Aim assist.** Off, Light or Strong. It turns strikes toward the nearest enemy in front of you.
- **Controller settings.** Vibration strength and stick deadzone sliders.
- Making Noise while Orsolo winds up his song now breaks it, as Calder says.

## Chapter one: the way to the north gate

Eight rooms, 17 m square: two in the Quiet Market (stalls, fountain), two on the Hushed Stair, two in the Bellyard, one in the Listening Halls, then Orsolo's gate. The layouts and waves are authored in `severed/levels.js`.

**Rewards.** Every cleared room leaves its reward in the middle of the room: walk into it to take it, then the two doors open. Each door promises a gift, tones, a mend or scrap. Fallen enemies burst into tones that fly to Ode, and sometimes drop a balm that heals a little.

**Hazards and traps.** All of them telegraph first, and all of them hurt the Stilled too.
- **Hush pools** (Stair): slow and drain whoever stands in them. Dash across.
- **Falling glaze** (Stair): a pale circle marks where a drop will shatter. It stuns enemies it lands on.
- **Bells** (Bellyard): swing, then toll a ring.
- **Hush vents** (Market, Bellyard, Halls): a grate glows violet, then breathes out hush.
- **Listening ears** (Halls): strike near one and it charges, then spits three shots back.

**Lyrics.** Saltwire's lyrics are part of the world (see `LYRICS.md`). Torn lyric sheets are hidden two to a district and go into the journal. The Static spray single lines on the walls, the Cantors paste notices over them, and the death screen quotes a sheet you've found.

**Scenes.** Ode talks to themselves the first time through the arch. Cantor Orsolo speaks before every fight at the gate, with a longer first meeting. Both freeze the fight, and Y or Esc skips them.

**The Sparkwire.** Ode's ranged attack: a coil of live wire off the Static's own antenna. Thrown, it sticks in the first Stilled it hits and crackles for a couple of seconds, and every crackle jumps to the nearest other enemy. A throw that misses lies on the floor and crackles there. Ode carries two coils, and each winds back in about 3 seconds. The *Live Coil* gift adds a third coil and hits harder.

**Moves.**
- **Dash strike**: strike straight out of a dash to lunge.
- **Off-beat**: dash through a blow at the last instant; time slips for a moment and the next strike is a sure double.
- **Full volume**: hold Noise for half a second, then let go. The ring turns gold when it's ready: 5.5 m instead of 3.6, harder, longer stun, longer recharge.
- **Short circuit**: with no Sparkwire coils left, throw again and every coil still crackling goes off at once.
- **Shatter**: a finisher (slam, spin, smash, lunge) on a stunned or seized enemy below about a third of its health breaks it outright.

**Hits.** Strikes draw a swing arc and a star where they land. Enemies lean away from the blow and squash. Porcelain shards fly, bounce and settle on the floor, and slams crack the floor for a few seconds.
