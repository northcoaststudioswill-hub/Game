> **STOP. This file gives away the story, right to the end.** It is the finished game's own notes, kept for the people building the new one.

# SECOND CHANCE NEXT (working title)

**The next-generation version of Second Chance, in progress.** It began on 31 December 2026 as an exact copy of
Second Chance v1.1.0. The finished game stays as it was, on its own branch (`claude/beautiful-heisenberg-98swtn`,
folder `second-chance/`), and nothing here changes it.

What the owner decided at the start:

- **Same heart, new body.** Dez, the cast, the city and the mystery stay. Everything else is open: structure, systems,
  fights, look, interface, and any scene a better one can replace.
- **Computer and controller first.** The best picture on a computer with a graphics chip; phones get a lighter version
  that still plays well.
- **The studio chooses the order of work.** A finished slice comes before the rest.
- **No story spoilers for the owner** in commits, notes, pictures or design pages.

Status: nothing has been changed yet; the studio is studying the game. Everything below describes v1.1.0.

---

# SECOND CHANCE

**One game, told in nights.** A third-person supernatural action-adventure in one HTML file, built phone-first
(landscape), and shot like a film noir: a wet city close to black and white, lamp pools, hard shadow, and a few
colours kept (a scarf, a red coat, a neon sign).

You are Dez Calloway, a courier shot dead in Halloran Alley at 11:47 PM. At 11:48 a man with a ledger offers you
your life back until dawn, on terms: find out who is stealing souls in this city. Friday night is the block around
the Lethe and the wharf; Saturday and Sunday are Canal Street; Monday climbs the Rise; Tuesday is the Lethe; Wednesday
is the Hall of Justice and page nine; Thursday is her court; and the week ends a week later, on Friday. The nights run straight on from one to the next, one
save, Dez carrying everything he has learned and bought. As of v1.0 the story is complete, start to finish.

**Play:** open [`index.html`](index.html) in a browser, on a phone or a desktop. For playtesting, **CHAPTERS** on the
title replays any chapter you have reached; finishing the story opens all of them (for testing, five quick taps on the
CHAPTERS heading open every chapter at once). It is self-contained (Three.js r160
is inlined), downloads nothing, and works offline. Progress saves to the browser on that device.

This is its own game. Nothing outside the `second-chance/` folder is touched by it.

| The alley, and their van | Ferry Street | The ferry landing |
|---|---|---|
| ![Alley](playtest/59-alley-van.jpg) | ![Street](playtest/60-ferry-street.jpg) | ![Landing](playtest/61-landing.jpg) |

| Salt Lane | She is watching | The Meridian roof |
|---|---|---|
| ![Lane](playtest/62-salt-lane.jpg) | ![Watched](playtest/63-watched.jpg) | ![Roof](playtest/64-meridian-roof.jpg) |

| Through the skylight | Deacon Voss | A story page |
|---|---|---|
| ![Office](playtest/65-office.jpg) | ![Voss](playtest/66-voss.jpg) | ![Page](playtest/67-page.jpg) |

The pictures further down this page from before v0.10 show the old comic-book look and the old route.

New in v0.2:

| Echo: the alley remembers | Echo: the office | Ruth on the tenement roof |
|---|---|---|
| ![Echo alley](playtest/15-echo-alley.jpg) | ![Echo office](playtest/16-echo-office.jpg) | ![Ruth](playtest/18-ruth.jpg) |

| Tally's ledger | Counter after a late dodge | Lamp-oil drum |
|---|---|---|
| ![Ledger](playtest/19-ledger.jpg) | ![Counter](playtest/20-counter.jpg) | ![Drum](playtest/21-drum.jpg) |

| A Caller's bottle | Up the containers | The roofs and the plank |
|---|---|---|
| ![Caller](playtest/22-caller.jpg) | ![Climb](playtest/23-climb.jpg) | ![Rooftops](playtest/17-rooftops-laundry.jpg) |

New in v0.3, the mystery:

| Otis at the Lethe | Nell on the radio | The case board |
|---|---|---|
| ![Otis](playtest/24-otis.jpg) | ![Nell](playtest/25-nell-radio.jpg) | ![Case board](playtest/27-case-board.jpg) |

| A chapter card | The last page |
|---|---|
| ![Chapter](playtest/26-chapter.jpg) | ![Cliffhanger](playtest/28-cliffhanger.jpg) |

New in v0.4:

| The chase | What Nell did |
|---|---|
| ![Chase](playtest/29-chase.jpg) | ![Nell](playtest/30-nell-confront.jpg) |

New in v0.5:

| Grab and throw | A woman in red | Asking Mr. Tally | Voss talks back |
|---|---|---|---|
| ![Throw](playtest/31-throw.jpg) | ![Red](playtest/32-woman-in-red.jpg) | ![Tally](playtest/33-tally.jpg) | ![Voss](playtest/34-voss-lines.jpg) |

New in v0.6, more of the block:

| Inside the Lethe | Mags's booth and the jukebox | Ferry Street shopfronts |
|---|---|---|
| ![Lethe](playtest/35-lethe-bar.jpg) | ![Booths](playtest/36-lethe-booths.jpg) | ![Shops](playtest/37-shopfronts.jpg) |

| Ferry Landing | The map |
|---|---|
| ![Landing](playtest/38-ferry-landing.jpg) | ![Map](playtest/39-map.jpg) |

New in v0.7, for new players and up on the Meridian's top floor:

| How to play | Before a new game | First steps, coached |
|---|---|---|
| ![How to play](playtest/40-how-to-play.jpg) | ![New game](playtest/41-new-game.jpg) | ![Coach](playtest/42-coach-first-steps.jpg) |

| The coached dodge | Josie's room | 11:47 PM, eleven blocks away |
|---|---|---|
| ![Dodge](playtest/43-coach-dodge.jpg) | ![Room](playtest/44-josie-room.jpg) | ![Echo](playtest/45-josie-echo.jpg) |

New in v0.9, the opening and a controller:

| The first page | Off the bike, Hollows at both ends | The dead end |
|---|---|---|
| ![Page](playtest/52-opening-page.jpg) | ![Street](playtest/53-opening-street.jpg) | ![Dead end](playtest/54-the-dead-end.jpg) |

| The page he dies on | Paused, on a controller | The case board with a cursor |
|---|---|---|
| ![Death](playtest/55-death-page.jpg) | ![Pause](playtest/56-controller-pause.jpg) | ![Board](playtest/57-controller-case-board.jpg) |

| New moves |
|---|
| ![Moves](playtest/58-new-moves.jpg) |

New in v0.8, a new skeleton for the whole cast (the pictures above were taken before it and show the older models):

| The cast, front and back | Sixteen of Dez's poses | Left alone, he looks at the mark |
|---|---|---|
| ![Cast](playtest/46-cast-new-skeleton.jpg) | ![Poses](playtest/47-pose-sheet.jpg) | ![Fidget](playtest/48-fidget-marked-arm.jpg) |

| Strafing on a lock | The wet alley | Lightning |
|---|---|---|
| ![Strafe](playtest/49-strafe-on-lock.jpg) | ![Wet](playtest/50-wet-alley.jpg) | ![Lightning](playtest/51-lightning.jpg) |

## Saturday and Sunday (from v0.11)

Saturday and Sunday on Canal Street, the two nights after Friday, straight on from the end of Friday with no break.
The weekend is played in **areas**: Canal Street, the market Under the Arches with Bell
Lane behind it, the Long Night Chapel with its vestry and crypt, and (on Sunday) the Owl Diner. Walk through a
doorway and the next area is built and the last taken away.

It is mostly not fighting. A delivery that gets you through a door; a door that wants a word; a boy to follow
without being seen; people who want something; one fight a day. The **notebook** (NOTES, top right) keeps your
jobs, and its second page, **What I Know**, is a pin-board like Part One's case board: every clue a card with a
picture, and two that belong together pinned for a deduction. What you know also opens replies in conversation.
The **map** is in the pause menu. As in Part One there are **echoes** (the crypt, and the bridge cabin on Sunday),
radio nudges when you are stuck, coaching for a player who starts here, and chapter cards.

**Saturday**: the dawn deal with Tally, the parcel, the crypt, two side jobs, nine IOUs, and an end card with ON TO
SUNDAY. **Sunday** (from v0.12): the rain stopped and a mist on the water; three jobs in any order (Walt Hask and the
lock, Len Pruitt and the lift bridge, a note from Josie); the loading at Lock 4, the Almoner and the book, Mercy's
men, Mother Mercy herself, and Mr. Tally come to collect. Give him the book or burn it. Then the end of Part Two.
What you did on Saturday (Tommy, Rosa's hat) and in Part One (Nell) changes what happens on Sunday.

**Monday (v0.27 and v0.28):** the account comes due. Men in grey come to collect at Nell's stall at dusk; one drops
a card for an address on a hill the city doesn't have; at midnight a stair goes up out of the west wall of Canal Street
to the Rise, and at the top, in a house full of ledgers, Mrs. Calder, who holds the pen, offers Dez terms: collect
for her, one name a night. The first name is somebody he knows.

**Cinematics (v0.36 to v0.39):** each night opens and closes on a letterboxed scene with Dez narrating over the shots;
the big players get an entrance the first time Dez meets them; and Nell, Hask and Otis get proper two-handers. Every line has an ID for
a recorded voice: see [voices/README.md](voices/README.md) and [voices/SCRIPT.md](voices/SCRIPT.md).

**Tuesday (v0.29):** on the house. The first name is Otis Greer, and what he owes is thirty years of free drinks to
the newly dead. At closing time, her men come to the Lethe's door: stand aside, or stand in it.

**Wednesday (v0.50):** page nine. The second name in Mrs. Calder's book, in three places, in order. The **Hall of
Justice** after hours, a new area: Mr. Abernethy at the night desk, Dez's old office up the stair (his briefcase, and
his own key to the records room), the records cage, the plea deal that ended him (his name in a copperplate he never
wrote, RECEIVED BY HAND. THE HOUSE) and the docket (charges withdrawn: SETTLED. SEE ACCOUNT OF CALLOWAY, J.), the
judge's painted-over door, and the grey men who come for the file, with THE PROCESS SERVER. Teddy is at the kerb if
Dez knows him. Then **Mrs. Calder** turns her book round: CALLOWAY, J., and under it, CALLOWAY, D. SURETY. Her
account fell due on Friday at midnight; the surety was collected at 11:47. Then **Josie**, on the lift bridge where
their father read his loans, tells him the truth, and **Mr. Tally**, who wrote the name both times, comes to say that
her court sits on Thursday. Three chapters (14 THE RECORDS ROOM, 15 THE TERMS, 16 THE TRUTH), new leads and
conclusions for the big case, Nell's hints for every step, a night grade (marble and brass) and its own music.

| The Hall of Justice | They came for the file | Page nine | The lift bridge |
|---|---|---|---|
| ![Hall](playtest/138-wed-hall.jpg) | ![Fight](playtest/139-wed-lobby-fight.jpg) | ![Page nine](playtest/140-wed-page-nine.jpg) | ![Bridge](playtest/141-wed-bridge.jpg) |

**Thursday (v0.51):** her court. At dusk on Canal Street Dez gathers what a lawyer needs: Nell, who hands over her
dispatch log (11:47), and Josie, whose carbon copy of page nine, given the same night, has nothing on the surety line.
At midnight Mrs. Calder's court sits in the Hall of Justice: Mrs. Calder on the gallery as the bench, Mr. Tally on the
stand, the adjusters in the public benches with Nell and Teddy at the back, Josie in the dock. Then **cross-examination**,
five testimonies: step through the statements with ◀ ▶, PRESS one to push the witness, PRESENT a lead from the
week's case at the lie. A wrong lead costs a mark of CREDIBILITY (five; lose them all and the testimony starts again),
and after two misses Nell calls a hint from the back row. The plea deal, the docket, the dispatch log, Josie's copy, and
Tally's own words on the bridge. The verdict: CALLOWAY, D. struck, Josie's account settled, Tally's pen laid on the rail,
and the loan still owed: Friday at 11:47, one week since Halloran Alley. Chapters 17 THE WITNESSES and 18 HER COURT.

| Her court | Cross-examination | The public benches |
|---|---|---|
| ![Court](playtest/142-thu-court.jpg) | ![Cross](playtest/143-thu-cross.jpg) | ![Benches](playtest/144-thu-benches.jpg) |

**Polish (v0.59):** nobody stands inside the scenery (checked in every night's places and through the prologue by
`tests/clip.js`), the objective marker routes over the lift bridge, the courthouse stair and the Rise's lanes, fights
end with a beat of slow motion, steam and blowing newspapers on the streets, and the menus fit a phone held upright
and a big desktop screen (`tests/screens.js`); the indoor camera is checked by `tests/camin.js`.

**v1.0:** four play testers and a code review went through the whole week, and everything they found is fixed: no
night or fight can be left stranded, chapter select opens as you play, the trial can be paused, menus behave on a
phone, and a long session no longer gathers memory. See CHANGELOG.md.

**The city, lived in (v1.1):** every place is dressed a second time by `src/detail.js`, which runs inside each area's own
build (`SC.detail`, called from `src/world.js`) and draws into the same batch. It hangs things on walls with `wall(face,
at, floor)`: pipes, doorways, lit windows with somebody in them, bills, lamps and their light. `tests/detail.js` checks
that nothing solid it adds is in anybody's way and that each place stays inside a drawing budget.

**Something to do everywhere (v0.58):** 24 matchbooks across every place (each with a line of the city inside),
Kestrel rush jobs from green callboxes (three drops against Nell's clock), an ambush a night where the street is
wide, and three more side cases (THE MUSIC BOX, THE LAMPLIGHTER, THE LAST SONG). All of it is in `src/extras.js`
and `src/cases.js`, and on the notebook's CASES page.

**Previously on, and the map (v0.56):** each night opens with a short PREVIOUSLY ON recap of the night before (and
CONTINUE mid-night plays it too, then says where you'd got to); the pause map tags each place with the cases and
leads waiting there tonight. RECAPS ON/OFF in the pause menu.

| The map, tagged |
|---|
| ![Map](playtest/147-map-cases.jpg) |

**On a controller (v0.55):** CONTROLLER in the pause menu draws the pad with every button labelled; LB/RB turn the
notebook's pages and step through testimony in court (X presses, Y presents); hold B to skip a scene; rumble follows
the sound, with the Xbox pad's impulse triggers; rumble OFF, SOFT or FULL.

| The controller map |
|---|
| ![Controller](playtest/146-controller-map.jpg) |

**Friday, one week (v0.54):** the finale. No spoilers here: a last case, the biggest fight in the game, and three
endings that the week has been weighting. `tests/finale.js` plays all three without printing the story.

On the side, Friday, Wednesday and Thursday (v0.53): THE PHOTOGRAPH (Iggy Marsh's plate of Halloran Alley at
11:46), THE PARTNER (Frank Dolan's missing partner, and the bridge keeper's log), the judge's chambers off the
courthouse gallery, THE LEASE (Agnes Hale's page nine, and the collector with a book of his own), and Tally's wagers
THE APPEAL and CONTEMPT OF COURT.

| The judge's chambers |
|---|
| ![Chambers](playtest/145-wed-chambers.jpg) |

On the side, Monday and Tuesday (v0.33): people on Canal Street at dusk until the grey men come; three final notices
pinned to doors on Canal Street, to take down before anybody reads them; the man at the end of the Lethe's bar, who
can't remember his name; and one of Mr. Tally's wagers each night, with a mark on the ferry landing on Tuesday.

On the side (v0.16): Mr. Tally's wagers at the marks (fight on his terms, for scrip and a free upgrade), the Bell
Lane gang and its boss Big Saul (clearing it opens a passage from Bell Lane to Canal Street), and a pickpocket in
the market who knows who is watching Dez.

The street (v0.17): six pairs of townsfolk talk as Dez passes, and what they say changes with the nights and with what
he has done. They all have a theory about who Mr. Tally works for. None of them agree.

Friday's street (v0.18): the night people on Ferry Street gossip about the dead courier while he walks past them;
Mr. Tally's Friday wagers at the ferry landing and on the cold store roof; and Brother Cask, one of Voss's collectors,
whose crew holds the west end of Ferry Street and its fire escape up to the roofs.

Who does Mr. Tally work for? (v0.19): seven rumours, heard over both nights and kept in the notebook. On Sunday, at a
mark, Dez can put them to Tally's face one at a time. He answers every one. None of the answers is the answer.

The sound of the street (v0.20): voices under the townsfolk's talk, the Lethe's trio and the Owl Diner's radio and
Saturday's hymn heard through their doors, rain that lands on things, and a wind on Sunday when the rain has gone.

| Area | Where it joins |
|---|---|
| Canal Street | the arches (north bank, under the el) |
| Under the Arches | Canal Street (south arch), Bell Lane (north arch) |
| Bell Lane | the vestry door (with the word), the coal hatch (from the crypt) |
| The Long Night Chapel | Bell Lane (the vestry door), the coal chute |
| The Owl Diner (Sunday) | Canal Street (south bank, under its sign) |

| Dawn on the Meridian | Canal Street, 9:40 PM | Ida's, under the arches |
|---|---|---|
| ![Dawn](playtest/70-dawn.jpg) | ![Canal](playtest/71-canal.jpg) | ![Arches](playtest/72-arches.jpg) |

| The nave, through the grille | The crypt | The notebook |
|---|---|---|
| ![Vestry](playtest/73-vestry.jpg) | ![Crypt](playtest/74-crypt.jpg) | ![Notebook](playtest/75-notebook.jpg) |

| Sunday: the Owl Diner | The loading at Lock 4 | The lock gate, later | The end of Part Two |
|---|---|---|---|
| ![Diner](playtest/78-owl-diner.jpg) | ![Loading](playtest/79-the-loading.jpg) | ![Gate](playtest/80-lock-gate.jpg) | ![End](playtest/81-end-of-part-two.jpg) |

How it is built: `src/areas.js` builds the areas with the same kit Friday's block uses (`W.kit`), and
`W.loadArea(id)` swaps them (`src/world.js`). `src/part2.js` is the weekend's story, people and jobs.

**One game, nights in a list** (`src/main.js`). Each night is a story module with its own script and save:
Friday is `story.js`, the weekend is `part2.js`. `SC.ACTS` lists them; `SC.toAct(id, 'new' | 'load')` hands over to
the next one in place, without a reload, carrying Dez. Event handlers a night registers while it sets up belong to
that night (`SC.on` remembers `SC.owner`), so a night's script only answers its own events. The title is Friday's
(New Game clears every night; Continue goes to the night you are in, kept in `second-chance-act`). `#weekend` on the
address opens straight onto the weekend's script, for tests and for working on it. A new night is one more script,
one more entry in `SC.ACTS`, and a handover from the end of the night before.

## The camera rule

**Third person, always.** There is no first-person mode in the game, for aiming, powers or anything else.

- The camera rides behind and a little above Dez and keeps the whole body in frame.
- Drag to turn it; the drag is eased so a thumb never jerks the view. Leave it alone while running and it drifts
  back behind you, the way PS2-era action games did.
- Near a wall it shortens. If there is no room behind at all it **climbs** and looks down rather than closing in.
- In a fight it pulls back for a wider view, and further still while locked on to someone far away.
- It only leaves Dez's back for staged shots: the opening, taking the mark, the shutter rising, Voss's entrance,
  finishers and the ending.

The automated playthrough (below) checks this on every frame of a whole run.

## Controls

The game notices what you last touched (the screen, the keyboard or a controller) and every prompt and hint changes
to match. Button names follow the controller: Xbox letters below; PlayStation and Nintendo pads show their own.

| | Phone | Keyboard and mouse | Controller |
|---|---|---|---|
| Move | Left thumb, anywhere on the left side | `W A S D` | Left stick (push gently to walk) |
| Camera | Drag on the right side | Drag the mouse, or arrow keys | Right stick; click the left stick to swing behind |
| Attack | ATTACK | `J`, or click | X, or right trigger |
| Dodge | DODGE | `Space` or `K` | B, or left trigger |
| Power | The path button | `L` or `Q` | Y, or LB |
| Interact | LOOK (its label changes) | `E` or `F` | A |
| Lock-on | LOCK | `Tab` or `R` | RB, or click the right stick; d-pad or a flick of the right stick for the next one |
| Case board / map | CASE, and the pause menu | `C` / `M` | View / d-pad up |
| Pause | II | `Esc` or `P` | Menu |
| Menus and replies | Tap | Arrows or `W A S D`, `Enter`, `Esc` | D-pad or left stick, A to choose, B to go back |

- **Attack** and keep attacking: a jab, a cross, a hook to the body, a spinning kick. Buy PAST DUE from Tally and one
  more leaps and slams the string home. Attack out of a full run for a flying knee; attack as you come out of a dodge
  for a rising elbow.
- **Dodge** is a roll with a moment of safety. Dodge just as a blow lands and time slows ("TOO SLOW!"). Hit
  **Attack** inside that slowdown to **counter**: Dez crosses the gap and lands a heavy blow.
- **Power** costs a third of the bar. Hits, kills and late dodges refill it.
- **Interact** looks at clues, opens things, climbs ladders, talks, and finishes a staggered enemy.
- **Second chance:** the first time you go down you get back up. A crossing gives it back.

## The three paths

You choose at the first crossing (the glowing mark in the alley) and can change at any crossing. The path colours
Dez's scarf, eye and marked arm.

| Path | Power | What Dez does | Passive |
|---|---|---|---|
| **Ember**, the Furnace | Pyre | Leaps and slams a burning fist into the ground: a ring of fire around him | The third combo hit bursts into flame |
| **Shade**, the Long Dark | Shadowstep | Drops into his shadow and comes up behind the target with a rising slash | Dodge goes further and forgives more |
| **Tether**, the Drowned Chain | Grave Chain | Throws spectral chains, drags up to three enemies in and holds them still | Every Hollow put down heals a little |

Finding three of the five clues deepens the mark: Pyre II (wider, harder), Shadowstep II (chains to a second
enemy), Grave Chain II (five targets).

## What is in the slice

One connected block of the city (my estimate is ten to fifteen minutes for a person; nobody has timed it):

1. **Halloran Alley.** Wake up, look at where you died, choose a path, first Hollows. Their van has the alley shut.
2. **The Lethe.** Otis at the side door, then through the bar and out of its front door.
3. **Ferry Street.** A lookout runs for the roofs. Catch him, or the landing will be ready for you. Your bike.
4. **The ferry landing.** The pier fight, the strongbox, the manifest.
5. **The quay and Salt Lane.** The satchel, the photograph, and the river way into Gantry Wharf.
6. **The wharf yard.** A Bruiser who needs finishing. Crates of masks. Somebody on the Meridian, looking down.
7. **Josie's room and the Meridian roof.** Her wall of names; up the hatch ladder; two waves on the roof.
8. **Down over the roofs.** The scaffold to the pigeon roof, the plank to the cold store, a look through the glass.
9. **The cold store.** In through the office skylight. The ledger. Then Deacon Voss on the floor below: two phases,
   the lamps shot out, a breaker by the shutter, a finisher, and the end of part one.

Four crossings save, heal and restore the second chance. Breakable crates hold health and power. Falling off a
roof is allowed; the stairs and ladders take you back up.

Enemies: **Hollows** (swing), **Knifers** (lunge from range), **Callers** (keep their distance and lob burning
lamp oil; a red ring shows where it lands), **Bruisers** (armoured, ground slam, must be finished), **Deacon
Voss** (combo, leap, and in phase two a blink behind you).

### The mystery (v0.3)

A crime story in the mould of modern mystery thrillers: a hero who jokes when things are worst, a friend on the
other end of the line, a case that turns out to be about his own family.

- **Nell Szabo**, night dispatcher at the courier firm, calls Dez on the radio at each turn of the case. Her calls
  play while you keep moving; nothing to tap.
- **Otis Greer**, bartender at the Lethe, stands in his side door once the alley is clear. Get the story out of him
  with a joke, by leaning on him, or with 10 scrip. Each way gets a different answer and a different bonus.
- **Josie.** Dez's sister walked out eleven years ago and never came back. A photograph of her, dated last
  Thursday, is in the satchel Voss stole.
- **The case board** (CASE, top right, or the pause menu): pin two clues together. Four deductions make the shape
  of the case and a fifth is extra; each pays 10 scrip. Wrong pairs get a remark from Dez.
- **Chapters**: four chapter cards mark the turns of the night. Dez has a line for finishers, close calls and
  climbing.
- **The last page**: find Josie's photo and the issue ends on one more page, somewhere you have already been.

### Running, new moves, wet streets (v0.14)

In both parts. Run flat out and Dez sprints; run at anything low and he vaults it; keep pushing at anything up to
head height with room on top and he climbs up. A long drop at a run is rolled out of. In a fight: dodge out of a
sprint to slide in and sweep their legs, attack one that is down to stomp it, and when they crowd him the last kick
of the string spins and hits all round. Lamps lie in long streaks on the wet street, everybody has a shadow under
their feet, sparks go up off the fire drums and a mist sits on the canal. The camera was walked through every place
you can stand (`tests/sweep.js`) and no longer looks straight down on you with a wall at your back.

| The vault | The slide | The spin kick | Wet street, Canal Street |
|---|---|---|---|
| ![Vault](playtest/82-vault.jpg) | ![Slide](playtest/83-slide.jpg) | ![Spin](playtest/84-spin-kick.jpg) | ![Wet](playtest/85-wet-street.jpg) |

| Overheard on Canal Street | Overheard in Bell Lane |
|---|---|
| ![Canal](playtest/86-overheard-canal.jpg) | ![Bell Lane](playtest/87-overheard-bell-lane.jpg) |

| Friday: three shots behind the Lethe | Brother Cask | The fire escape, left down |
|---|---|---|
| ![Overheard](playtest/88-friday-overheard.jpg) | ![Cask](playtest/89-brother-cask.jpg) | ![Fire escape](playtest/90-fire-escape.jpg) |

| The notebook: what the street says | Put to his face |
|---|---|
| ![Notebook](playtest/91-who-does-tally-work-for.jpg) | ![Tally](playtest/92-who-told-you-about-her.jpg) |

| How to Play on a small phone |
|---|
| ![How to Play](playtest/94-how-to-play-phone.jpg) |

| Monday: dusk at Nell's | The grey men | The stair at midnight |
|---|---|---|
| ![Dusk](playtest/95-monday-dusk.jpg) | ![Grey men](playtest/96-the-grey-men.jpg) | ![Stair](playtest/97-the-stair-at-midnight.jpg) |
| **The Rise** | **The patrol on the second landing** | **The house at the top** |
| ![Rise](playtest/98-the-rise.jpg) | ![Patrol](playtest/99-the-patrol.jpg) | ![House](playtest/100-the-house-at-the-top.jpg) |
| **The hall** | **Mrs. Calder** | **The first name** |
| ![Hall](playtest/101-the-hall.jpg) | ![Calder](playtest/102-mrs-holloway.jpg) | ![First](playtest/103-the-first-name.jpg) |
| **Tuesday: the Lethe** | **Otis, and the man at the end of the bar** | **Closing time** |
| ![Lethe](playtest/105-tuesday-the-lethe.jpg) | ![Otis](playtest/106-otis-and-the-dead-man.jpg) | ![Closing](playtest/107-closing-time.jpg) |

| Monday at dusk, before the grey men | A final notice on Hask's door |
|---|---|
| ![Dusk](playtest/109-monday-dusk-talk.jpg) | ![Notice](playtest/110-final-notice.jpg) |
| **The flood board on the landing** | **Walter Ames** |
| ![Board](playtest/111-the-flood-board.jpg) | ![Ames](playtest/112-walter-ames.jpg) |

| The Rise, lane two | Over the second landing's railing | The hall |
|---|---|---|
| ![Lane](playtest/113-the-rise-lane-two.jpg) | ![Drop](playtest/114-over-the-railing.jpg) | ![Hall](playtest/115-the-hall-dressed.jpg) |

| Cold open: Friday, 11:31 PM | "Two speeding tickets. Both on a bicycle." |
|---|---|
| ![Friday](playtest/116-cold-open-friday.jpg) | ![Dez](playtest/117-cold-open-dez.jpg) |
| **Saturday, on the Meridian roof** | **Tuesday: the Lethe's sign** |
| ![Saturday](playtest/118-cold-open-saturday.jpg) | ![Tuesday](playtest/119-cold-open-tuesday.jpg) |
| **Mr. Tally, at 11:48** | **Deacon Voss** |
| ![Tally](playtest/120-meet-tally.jpg) | ![Voss](playtest/121-meet-voss.jpg) |
| **Mother Mercy** | **Mrs. Calder** |
| ![Mercy](playtest/122-meet-mercy.jpg) | ![Calder](playtest/123-meet-holloway.jpg) |
| **The end of Tuesday, Otis gone** | **The end of Saturday** |
| ![Tuesday](playtest/124-end-tuesday.jpg) | ![Saturday](playtest/125-end-saturday.jpg) |

| Nell, at the coffee stall | Hask, at the Owl Diner | Otis, behind the bar |
|---|---|---|
| ![Nell](playtest/126-banter-nell.jpg) | ![Hask](playtest/127-banter-hask.jpg) | ![Otis](playtest/128-banter-otis.jpg) |

| The cold open: the satchel at the Lethe | The Parish Drop, as Dez gets off the road |
|---|---|
| ![Satchel](playtest/129-cold-open-the-satchel.jpg) | ![Parish](playtest/130-the-parish-drop.jpg) |

| Sunday's grade, and a title card | Monday's | The pause menu, dark |
|---|---|---|
| ![Sunday](playtest/131-grade-sunday.jpg) | ![Monday](playtest/132-grade-monday.jpg) | ![Pause](playtest/133-pause-dark.jpg) |

| A cat on the crates, Canal Street | CHAPTERS, on the title |
|---|---|
| ![Cat](playtest/134-the-cat.jpg) | ![Chapters](playtest/135-chapters.jpg) |
| **Faces, at twice the size** | **The pause menu on a small phone** |
| ![Faces](playtest/137-faces.jpg) | ![Pause](playtest/136-pause-phone.jpg) |

### A different night, a noir picture (v0.10)

- **Why.** Sootborn's High Docks level was built on the first build of this slice and still shared its whole spine.
  This version changes the route, the set pieces, the order of the story, the names and the look. The full list
  is in [CHANGELOG.md](CHANGELOG.md).
- **The route** is the list above. What is new on the ground: the van across the alley, the Lethe's front door,
  the ladder on the corner of Ferry Street, the quay, Salt Lane, a hatch ladder from Josie's room to the Meridian
  roof, a skylight that breaks, a breaker inside the cold store.
- **The look.** No outlines, no halftone, no lettered impacts. Shape comes from light: a cold moon, about forty
  lamps (street lamps, neon, windows, fires) of which the eight nearest light the scene, their glints on wet
  ground, bloom, grain, and a grade that keeps only the true reds and ambers.
- **The city beyond the map.** Cloud lit from below, three ranks of buildings, a bridge, searchlights, a train.
- **The page.** Black glass and cold type on the HUD; narration in sentence case; story pages as photographs.

### The opening, a controller, the camera, the noise (v0.9)

- **The opening:** a page that says who Dez is and what the job is, then the last two minutes of his life, played:
  off the bike, off the street, into the alley, three shots from a man he never sees. Then the page he dies on.
- **Controller:** everything works on one, start to finish, with a cursor on every menu and the right button names.
  Rumble, a flipped look, lock switching, and a pause when it disconnects.
- **Camera:** it no longer goes into buildings. It rides up a wall or steps aside instead.
- **Fighting:** a four-hit string, a running knee, a rising elbow, body blows that fold a Hollow in half, Hollows
  that swing twice, a Bruiser that charges.
- **Sound:** a room on everything, rain and a city behind it, feet that change with the ground, a blow for every
  kind of hit, breath and moans, and a score that follows the night.

### A body that moves (v0.8)

Every character stands on one skeleton of 38 joints: a trunk in four, collar bones, fingers and thumbs, toes, coat
tails and hair in two links. Limbs and trunk are single skins that bend at the joints.

- **Layers over every pose:** looking (head, then neck, then chest), a lean into turns, cloth and hair on springs,
  knees that give on a landing, blinking. No pose has to ask for any of it.
- **Any direction:** on a lock, Dez faces the target and strafes or backpedals round it. The Hollows sidestep and
  back away with their faces to you. Flinches follow the blow.
- **Small things:** Dez looks at his marked arm when left alone, turns his collar up, wipes off the rain, shrugs at
  his own jokes. Voss touches his hat. Otis breathes steam; Dez does not.
- **The night:** rim light on the cast, puddles, a ring where each drop lands, lightning.
- **One script:** game lines match the prose chapter word for word (contractions for everyone but Mr. Tally).

### For a new player (v0.7)

- **How to play**, from the title screen and the pause menu: eight panels covering movement, fighting, dodging, the
  power, interacting, the top of the screen, finding your way and the case.
- **Before a new game**, a card to choose Story, Normal or Hard in plain words, and to turn tips and coaching on or
  off (also in the pause menu).
- **Coached first steps.** On waking: move, turn the camera, look at the **?**, step into the mark. In the first
  fight the Hollows hold back while you land a combo; then one winds up slowly, flashing, with time slowed, so you
  can practise the dodge (it lets you try twice); then the power. On a phone the button to press pulses; on a
  keyboard the key is named. Every step gives up and moves on by itself if you take too long.
- **Pointers.** The first time the power bar, the second chance, scrip, the case board, the objective and the pause
  button matter, a caption points at each.
- **Short coaching** the first time a finisher, a throw or a counter is possible.
- **Nudges.** Stuck on the same objective for over a minute, and Dez thinks aloud or Nell radios a hint for it,
  once per objective.

### Up on the Meridian (v0.7)

- **Josie's room.** Once the wharf yard is clear, a ladder on the Meridian's south wall climbs to a window on its
  top floor. Inside: the arched window from her photograph, looking out over the river (the teal block next door is
  lower now, so the river is in view); a chair facing it; a mattress; a shortwave radio tuned to Dez's dispatch
  channel; and her own case board, forty names, most crossed out. A new clue, a new IOU, and an extra deduction.
- **A third echo.** Sit in her chair and the room shows you 11:47 PM last night: Josie at the window when the three
  shots came.
- **The Cut**, behind the warehouse: a fire barrel, a chained service door into the Meridian, a stencil on the wall,
  a shopping cart, a mattress.

### More of the block (v0.6)

- **The Lethe.** Walk in through the side door Otis keeps propped open. A bar room with a back bar of bottles, stools,
  a pool table, red booths under the front windows, a jukebox that knows one song, and a wall of thirty years of
  photographs. Through a doorway at the back: Otis's storeroom and his safe. Indoors the music changes.
- **Mags**, a regular in the corner booth since before Dez could walk. Ask her about the street, the Meridian,
  Mother Mercy's soup kitchen on Canal Street, and Josie as a kid.
- **The photo wall.** Dez and Josie on her sixteenth birthday, their father on his Friday stool, and the Meridian
  the year it opened. A clue if you have found Josie's photo.
- **Ferry Landing.** The barricade at the east end of Ferry Street is gone. A boardwalk on the river with a ticket
  booth, a bait shack, a crane and benches; a moored tug, the Perseverance; and a pier out over the water.
- **The smugglers' drop.** Hollows are guarding a strongbox at the end of the pier. Optional: take the pier and the
  strongbox holds 40 scrip and a shipping manifest.
- **Ferry Street shopfronts.** A diner, a pawn shop, a pharmacy, the Lethe's front windows, and Ruth's sewing shop,
  boarded up from the inside.
- **The map.** In the pause menu: the block in ink, places named once you have been there, IOU counts for each
  place, red pins for the IOUs you have. Walking somewhere new puts its name across the top of the screen.
- Ten IOUs now (one in the Lethe's back room, one at the end of the pier) and thirteen clues.

### Who keeps the books (v0.5)

- **Grab and throw.** A Hollow on the ground can be picked up with **Interact**. Turn to aim, **Attack** to throw:
  into another Hollow (it bowls them over), into a wall (it splats), or into a lamp-oil drum (it goes up).
- **Asking Mr. Tally.** Once you have read Voss's ledger, ASK TALLY appears at the crossings. Who he works for,
  what he knows about Josie, why he brought Dez back, and, if Josie's warning reached you, whether to trust him.
  What he says about Josie changes how the issue ends.
- **A woman in red.** When the yard goes quiet, Dez feels watched: a figure in a red coat on the warehouse roof,
  there and then gone. A new clue.
- **Voss talks back.** He and Dez trade lines as the fight opens, at the half-way mark and near the end.
- Two more case board cards and two more extra deductions. Eleven clues in all.

### Closer to home (v0.4)

- **The chase.** When the street fight ends, a Hollow takes the yard key and breaks from the far end of Ferry
  Street for the alley. Cut him off: anything that touches him drops him, powers included. Catch him and he talks
  about a woman in a red coat. Lose him and he is up the fire escape, over both roofs and gone, and Nell finds you
  another way in.
- **The docket.** Stapled behind Voss's ledger: the courier docket for Dez's last job. Nell put him on that run.
- **Having it out with Nell.** On the warehouse roof she calls. Three answers: angry (power bar full), forgiving
  (health full) or "what else did she say?" (a new clue, and a doubt about someone you trusted). Her later calls
  and the last lines of the issue change with it.
- **Three more deductions** for the case board, all extra.

### Off the main road (v0.2)

- **Echoes.** Two clues replay what happened there as see-through ink figures, with the lights down: Dez's own
  murder in the alley, and who Voss answers to, in the warehouse office.
- **Ladders and roofs.** Fire-escape ladders climb both tenements over Halloran Alley; a plank joins the two roofs.
  A ladder in the wharf yard climbs the container stack.
- **Ruth Okafor.** A ghost who still hangs out her washing on the west roof. Her locket is somewhere in the yard.
- **Tally's IOUs.** Eight notes hidden around the block, 15 scrip each.
- **Scrip and the ledger.** Hollows and crates drop scrip. At any crossing after the first, Mr. Tally sells five
  upgrades: Hard to Kill (health), Heavy Hands (damage), Deep Well (cheaper power), Last Word (finishers heal),
  Past Due (a fourth combo hit).
- **The street fights back.** Hit a red lamp-oil drum and get clear: it takes anything close with it, Dez
  included. Callers' bottles light them too. Knock a Hollow hard into a wall and it splats.
- **Challenge**, in the pause menu: Story, Normal or Hard. Kept on the device with the other settings.

## How it is built

- Build: `python3 second-chance/build.py` writes `second-chance/index.html` from `src/`.
- `src/core.js` tunables and the path table. `gfx.js` renderer: the surface material (soft two-tone light, the lamp
  list, wet glints), the film grade and bloom, the sky and far city, drawn textures, static batching, effects. `rig.js` the 38-joint skeleton, skinned people, drawn faces, poses and the movement layers. `world.js` the level and collision.
  `camera.js` the third-person camera. `actors.js` player, powers, enemies. `echo.js` the ghost replays. `ui.js` (HUD,
  dialogue with choices, the radio, the case board),
  `story.js`, `audio.js`, `input.js`, `main.js`. `cases.js` the side cases and Teddy Ashgrove: people put into an
  area when it is built (`W.loadArea` calls `SC.cases`), steps kept as `cs_` flags in the night's save, and `td_` for
  Teddy. A case is one `CASES.push({...})` with its steps and a `build(area)`; a choice marked `tone: 'smart'` or
  `'straight'` shows its tag and is counted.
  `leads.js` the big case, CALLOWAY, J.: questions added to the people who have them (`S.ask`), things to find built with
  each area (`SC.leads`), leads as `bc_` flags, conclusions from pairs, and its entry on the CASES page.
  `prologue.js` SEVEN HOURS EARLIER: the cold open, the afternoon and its teaching, on the Friday block; the Friday
  script hands its update and objective to it while `SC.prologue.on`, and calls it from `S.newGame`.
- Everything visible is made in code: no image, model or sound files.
- With six enemies on screen the frame is about 110 draw calls and 36,000 triangles (a character is about 1,700
  triangles; it was about 600 before v0.8). Since v0.10 the frame is drawn to a buffer and graded: four small extra
  passes on high quality, one on low.
- Adding a light: `G.addLamp(x, y, z, colour, power, radius)` in `world.js`. Any number; the shader takes the eight
  nearest the player each frame. They do not cast shadows, so keep the radius short near thin walls.

### The skeleton, and adding an animation

Every character is built by `SC.makeHumanoid(kind)` in `rig.js` on the same 38 joints:

| Part | Joints |
|---|---|
| Trunk and head | `hips`, `spine`, `spine2`, `chest`, `neck`, `head`, `hair`, `lock` (forelock) |
| Each arm (`L`, `R`) | `cl` collar bone, `sh` shoulder, `el` elbow, `ha` wrist, `fi` fingers, `thu` thumb |
| Each leg (`L`, `R`) | `th` hip, `shn` knee, `ft` ankle, `to` toes |
| Cloth | `tailL`, `tailL2`, `tailR`, `tailR2`, `tailB`, `tailB2` (coat and robe), `sc1`, `sc2`, `sc3` (scarf) |

A pose is a plain object: joint name to `[x, y, z]` in radians, plus `y` (how far the hips drop) and `gripL` /
`gripR` (0 an open hand, 1 a fist). Leave out any joint you do not care about.

- `x` swings forward and back (negative lifts an arm or a thigh forward, bends an elbow; positive bends a knee),
  `y` twists, `z` goes out to the side (positive for the left side, negative for the right).
- Collar bones, fingers, thumbs, toes, `spine2` and the second tail links are worked out when a pose leaves them
  out, so a pose can be as short as `{ shL: [-1.5, 0, 0.2], elL: [-0.4, 0, 0] }`.
- `SC.mixPose(a, b, k)` blends two poses. `SC.clip([[time, pose], ...], t)` plays keyframes.
- `SC.pose.move(phase, speed, forward, left, guard)` is the any-direction run; `SC.pose.hurtDir(forward, left)` the
  directional flinch.
- On top of whatever pose is playing, `model.anim.lookAt(x, y, z, weight)` turns the head and chest for one frame,
  and `model.anim.land(strength)` dips the knees. The lean, the cloth and the blinking look after themselves.
- To see a pose: add it to `SC.pose` and run
  `POSES=myPose node tests/shot.js out 1500 900 tests/steps_poses.js`.

## Tests

From the `second-chance/` folder, after building (needs Node and Playwright):

| Command | What it does |
|---|---|
| `node tests/playthrough.js ember` (or `shade`, `tether`) | A bot plays the whole slice on a fixed clock and fails if anything blocks it, if there is a console error, if the camera ever comes within 1.2 m of Dez, or if Dez is out of frame for more than 1% of play |
| `SKILL=0 node tests/playthrough.js ember` | The same bot, never dodging |
| `DIFF=hard node tests/playthrough.js shade` | The same bot on Hard (or `story`) |
| `PAD=1 node tests/playthrough.js ember` (or `PAD=ps`) | The same whole playthrough, but every action goes through a simulated controller: sticks, buttons, the d-pad cursor on every menu. Fails if the cursor cannot reach something |
| `node tests/shot.js <dir> 1280 640 tests/steps_cam.js` | Camera stress test: Dez at 103 places from a real run, the camera swung right round at three heights; counts frames with the lens inside or against a wall |
| `node tests/shot.js <dir> 800 400 tests/steps_audio.js` | Renders all 65 sounds and seven kinds of music offline through the game's mixer and checks for silence, clipping and bad numbers |
| `node tests/shot.js <dir> 1280 640 tests/steps_open.js` | Plays and photographs the opening, beat by beat |
| `node tests/shot.js <dir> 1280 640 tests/steps_pad.js` | What a controller player sees: cursor, button names, pause screen (`PADKIND=ps` or `nin`) |
| `PIER=30 node tests/playthrough.js shade` | Repeats just the pier fight and reports any stall |
| `FULL=1 node tests/playthrough.js ember` (with `PAD`, `SKILL`, `DIFF`, `BURN`) | **The whole game in one sitting:** Friday, ON TO SATURDAY with no reload, then Saturday and Sunday to the end |
| `FEXTRAS=1 node tests/playthrough.js ember` | Friday's extras, from a save at the ferry landing: Tally's three Friday wagers, two walks along Ferry Street past the townsfolk, Brother Cask's collectors, and the climb up the fire escape they leave down |
| `EXTRAS=1 node tests/playthrough.js ember` | The weekend's optional challenges: Tally's three wagers at the mark, the pickpocket chase, the Bell Lane gang, and the passage it opens, both ways |
| `P2=1 node tests/playthrough.js ember` (with `PAD=1`, `PAD=ps`, `DIFF=hard`, `SKILL=0`, `BURN=1`) | Part Two start to finish: Saturday (the dawn, Nell, the tail, the chapel, the crypt fight, both side jobs, the end card), then Sunday (the diner, Hask, Pruitt on Tommy's word, Josie, the key and the paddles, the loading, the Almoner, the bank, Mercy, Tally, the end of Part Two) |
| `node tests/sweep.js [out.json]` (`SWEEP=part1,diner` for some) | Walks every place you can stand in every area of both parts, lets the camera settle from four sides, and counts views with the lens in a wall, too close, looking nearly straight down, or with Dez hidden by something solid or drawn; and anyone standing inside a wall |
| `node tests/athletics.js [shotsDir]` | The moves without buttons and the new fight moves, with the real controls: a vault over the diner counter, onto a car roof, never over the canal railing, the sprint and slide into three Hollows, the stomp, the spin kick, a roll out of a fall |
| `node tests/phone_ui.js [shotsDir]` | The crossing, the wagers, the conversation with all seven rumours, the notebook and a long note on two phone sizes held sideways; fails if anything runs off the screen or a card has to scroll |
| `MON=1 node tests/playthrough.js ember` (`GAVE=1` for the other Sunday) | Monday from the end of Sunday: ON TO MONDAY, Nell, the grey men, the card, midnight, the stair, up the Rise, the patrol and the gate, the door, TO BE CONTINUED |
| `node tests/extras.js [shotsDir]` | Every matchbook in every area reachable and picked up, each rush job run fast (bonus) and late (nothing), three ambushes triggered and seen off, the CASES page lists them |
| `node tests/pad.js [shotsDir]` | A simulated Xbox pad: LB/RB/X/Y/B in court, LB/RB through the notebook's pages, a tapped B against a held one in a scene, rumble and trigger kicks at each strength, the controller map |
| `node tests/finale.js [shotsDir]` | The last night from the end of Thursday: the whole night, two reloads along the way, and each ending to its end card (prints no story text) |
| `node tests/unlock.js` | Chapter select opens as you play: a new player sees only the first chapter, reaching a chapter opens it and those before, finishing opens them all, and the testers' switch opens everything |
| `node tests/nextnight.js` | A finished night whose end card was closed still leads on: after a reload, the objective says the night is done and the pause menu's ON TO button starts the next night |
| `node tests/trialpause.js` | The cross-examination card pauses (ESC, the pad's MENU, or its own MENU button) and RESUME comes back to the same card; pages opened from the pause go back to it |
| `node tests/thursday.js [shotsDir]` (`VW=740 VH=360` for a phone) | Thursday end to end from the end of Wednesday: Nell and the log, Josie and her copy, the court, all five cross-examinations (each with a PRESS, one wrong PRESENT and the right lead), a reload in the middle of the trial, the verdict, the end card |
| `node tests/wednesday.js [shotsDir]` | Wednesday end to end from a save at the end of Tuesday: the courthouse (the stair to the office, the cage, the plea deal and the docket, the fight, a reload after it, Teddy's ride), page nine, Josie, Tally and the end card; checks the objective and the big case at every step |
| `node tests/leads.js` | The big case on Friday: the new questions for Tally and Mags, the three places, all seven leads and four conclusions, and the CASES page |
| `node tests/bot_pad.js [shotsDir] [minutes]` | A bot plays from NEW GAME on a simulated Xbox controller (sticks and buttons only, no teleporting) for 15 minutes of game time and reports every step reached, when, and anywhere it got stuck (`BOTTRACE=1` logs its position) |
| `node tests/prologue.js [shotsDir]` | SEVEN HOURS EARLIER from NEW GAME: the cold open, every step of the afternoon, the fight, the board, and on into Friday's 11:31 opening; nothing saved before it ends. Other tests skip the prologue (`window.SC_NOPROLOGUE`, or `#noprologue`; `PROLOGUE=1` keeps it in `tests/shot.js`) |
| `node tests/cases.js [shotsDir]` | THE HORN (Friday), THE CHOIR GIRL (Saturday), THE GOOD SON, THE ENVELOPES, THE PHOTOGRAPH, THE PARTNER and THE LEASE played through by talking, each once straight and once with Teddy Ashgrove; checks every step opens the next, the case closes and the tab |
| `node tests/v46.js [shotsDir]` | Nell's radio nudges at three and five minutes on Friday and on Monday, and WHO'S WHO from the notebook |
| `node tests/chapters.js [shotsDir]` | CHAPTERS: every chapter from the title menu is playable, and the player's own save comes back exactly |
| `node tests/shots_nights.js <dir>` | One frame from each night, Dez near a lamp, with a title card up: the grades and the rim side by side |
| `node tests/first_minutes.js [shotsDir]` | From the title as a new player: what is on screen and when, a screenshot of each new thing, up to and into the first fight |
| `node tests/cine.js [shotsDir] [id ...]` | Every cinematic, started where the game starts it: all shots and lines play, a frame per shot, and Dez is handed back |
| `node tests/voice_line.js` | A test recording for one line plays instead of the murmur and holds the shot for its length |
| `node tests/survey.js <dir> [area ...]` | A grid of views round an area (two directions per spot, at walking height), for finding bare corners |
| `node tests/edges.js` | Railings with water or a drop behind them: a heavy blow or a throw sends a man over; a wall or the Lethe's bar is a splat; a bruiser stays put |
| `MTX=1 node tests/playthrough.js ember` | Monday's and Tuesday's side things: the street at dusk, the final notices and Nell, THE ADJUSTMENT, LAST ORDERS at the ferry landing, and Walter Ames's name |
| `TUE=1 node tests/playthrough.js ember` (`HISWAY=1` to stand in the door) | Tuesday from the end of Monday: the Lethe, Otis, the man at the end of the bar, the tab book, the confession, closing time, END OF TUESDAY |
| `node tests/nights.js [shotsDir]` | Twelve checkpoints from Friday to Tuesday (Friday's four crossings, Saturday, Sunday's diner, Monday's and Tuesday's): each comes back through CONTINUE on the title into the right place with an objective, and the pause menu, map, notebook and board open there |
| `node tests/pathing.js` | Dez on one side of a parked car or a crate stack, a Hollow on the other: each must find a clear line to him within four seconds |
| `WANDER=1 node tests/playthrough.js ember` | A Saturday walked twice round Canal Street, the market and Bell Lane, past every pair of townsfolk; reports how many conversations and rumours it heard |
| `node tests/rumours.js` | The rumours about Tally's employer: three heard on Friday, carried into Saturday, the notebook card, and the whole conversation with Tally on Sunday, all seven put to him |
| `node tests/street.js` | Walks up to every pair of townsfolk on Saturday, after the crypt, on Sunday and after the end, and checks each pair has something new to say and nobody stands in a wall or in someone else |
| `SUN=1 node tests/playthrough.js ember` | Sunday alone, from the end of a Saturday without Tommy, so Pruitt needs the envelopes from the bridge cabin |
| `HASH=part2 node tests/shot.js <dir> 1280 640 <steps>` | Opens the page in Part Two for screenshot scripts |
| `HALL=10 node tests/playthrough.js shade` | The fight with Voss on the cold store floor, ten times: does anybody get stuck among the racks |
| `PAD=1 BOARD=1 node tests/playthrough.js ember` | The case board alone, by controller: every card reached with the d-pad |
| `node tests/shot.js <dir> 1280 640 tests/steps_look.js` | One frame from each part of the map, for judging light and the far city (`ONLY=street-e,roof`) |
| `node tests/shot.js <dir> 1280 640 tests/steps_v3.js` | Screenshots of Otis's choices, the radio, a chapter card, a one-liner, the case board and the last page |
| `node tests/shot.js <dir> 1280 640 tests/steps_v2.js` | Checks the counter, a drum, a Caller's bottle, a wall splat, the fourth hit, the ledger and a climb, and prints what happened. Out of date since v0.5: its ledger step fails |
| `node tests/shot.js <dir> 1280 640 tests/steps_rig.js` | Puts every pose on every character and reports bad numbers or skin weights; then a turnaround of Dez |
| `KIND=bruiser SHEET=c node tests/shot.js <dir> 1500 900 tests/steps_poses.js` | A sheet of 16 poses on one character on a plain backdrop (`SHEET=a`, `b` or `c`, or `POSES=idle,guard`) |
| `node tests/shot.js <dir> 1500 1724 tests/steps_cast.js` | The whole cast, front and back |
| `node tests/shot.js <dir> 1280 640 tests/steps_v8.js` | Fidgets, the lean, strafing on a lock, the Hollows circling |
| `node tests/shot.js <dir> 1280 640 tests/steps_wet.js` | Puddles, Otis's breath, and the lightning flash by number |
| `node tests/shot.js <dir> 1280 640 tests/steps_fx.js` | Screenshots of the powers, finisher, dodge, lock-on, second chance, pause |

## Releasing

The trailer page (the story, three stills a night, a play button) is built from `trailer/` by
`trailer/build.py`; see RELEASE.md.

Every version is built, tested and pushed to this branch. It goes to the game's own Claude link only when the owner
asks; the steps are in [RELEASE.md](RELEASE.md). (Since v1.0.1 it is no longer put in the North Coast Arcade.)

## Planned

The story is finished in v1.0. Anything after it is polish, and whatever the owner decides to add.

## What was and was not tested (Nov 30 2026, v0.51)

- Pass: `tests/thursday.js` (new), at 1280 x 640 and at phone size (740 x 360, the trial panel and the record looked
  at by eye), `cine.js` for the three Thursday scenes (each looked at frame by frame; three cameras moved), and the
  regression set listed with the commit. Not checked: the trial on a real phone or controller by a person.

## Earlier: what was tested for v0.50

- Pass: `tests/wednesday.js` (new), `chapters.js` (all fifteen, the three new Wednesday chapters among them, and the
  save restored), `nights.js` (with three Wednesday checkpoints added), `cine.js` for the four Wednesday scenes,
  `leads.js`, `cases.js`, `prologue.js` and `v46.js`. Each Wednesday scene was looked at frame by frame; two cameras
  were moved (one was behind the lift bridge's counterweight frame). Not checked: Wednesday played by hand on a phone or
  a controller, and the controller bot has not been run on Wednesday.

## Earlier: what was tested for v0.48

- Pass: `tests/prologue.js`, `cases.js` (eight runs), `v46.js`, `nights.js`, `athletics.js`, `edges.js`,
  `phone_ui.js`, `chapters.js` (all twelve and the save restored), `cine.js` (all seventeen, with the prologue
  skipped), and, run by the animation work, `steps_rig`, `steps_fx` and `P2=1 playthrough.js ember`. In 15 minutes
  of game time the controller bot plays from NEW GAME through the prologue and Friday to the skylight over Voss's
  office. Not checked: the new movement and sounds on a real phone and a real controller, by a person. `tests/bot_pad.js` (a controller bot, 15 minutes from NEW GAME) found and drove the
  fixes to the prologue's ladder and roof marker, Friday's Lethe, quay, plank and alley markers, and the parked car
  on the lookout's route.

## Earlier: what was tested for v0.47

- `tests/cases.js`: pass (four runs). `tests/nights.js`: pass. `tests/chapters.js`: all twelve chapters playable (the
  last step, restoring the player's own save, crashed once on a page reload and is being re-run). `tests/v46.js`: pass
  after its timing margin was widened. `tests/cine.js` and `tests/phone_ui.js` were still running at commit time.
  Where each new person stands was checked by eye from the test's screenshots.

## Earlier: what was tested for v0.46

- `tests/v46.js`, `tests/chapters.js`, `tests/nights.js`, `tests/phone_ui.js`, `tests/cine.js`: see the commit.
- The habits were checked by eye on a sheet of all ten mid-gesture; the portraits of the whole cast in four
  expressions. Not played through by a person: whether three minutes is the right wait.

## Earlier: what was tested for v0.45

- `tests/cine.js` (all seventeen), `FULL=1`, `P2=1`, `tests/nights.js`, `tests/phone_ui.js`: pass. The pause menu and
  the map were checked by eye at 568 x 320.
- Not checked on a real phone: the button opacity in sunlight, and the black blink into cinematics at 60 frames.

## Earlier: what was tested for v0.44

- `tests/chapters.js`: all twelve chapters open from the title and are playable there; BACK TO MY OWN GAME restores
  the player's save exactly.

## Earlier: what was tested for v0.43

- `FULL=1`, `MON=1`, `TUE=1`, `EXTRAS=1`, `tests/athletics.js`, `tests/edges.js`, `tests/nights.js`, `tests/street.js`:
  pass with the heavier falls, the turning and the street life in.
- The cat, the pigeons and the traffic were checked in close-up frames; the lean and pivot were not judged frame by
  frame (they are small on purpose) and want a look in hand.

## Earlier: what was tested for v0.41

- `tests/shots_nights.js`: a frame from each of the five nights, checked by eye for the grade, the rim and the title
  card. `tests/phone_ui.js` passes with the dark menus at both phone sizes.
- Not measured: how the grain looks on a real phone screen. It can be turned off from the pause menu.

## Earlier: what was tested for v0.40

- `tests/first_minutes.js` from the title to the first fight: control at 38 s, the first fight at 83 s of game time,
  with a reader tapping every 2.2 s. It plays on into the fight (combo, dodge, grab-and-throw tips seen).
- `FULL=1` passes with the reworked opening; `tests/cine.js fri.open fri.tally` passes.
- Not measured: anything past the first fight at a new player's pace. The test is slow in this machine's software
  renderer (about five real seconds a game second), so it stops there.

## Earlier: what was tested for v0.39

- `tests/cine.js`, seventeen scenes: the five openings, four first meetings, five night endings and three banter scenes,
  each started where the game starts it. All shots and lines play, and each hands on to what comes next.
- `FULL=1` (both ways through Friday's ending), `P2=1`, `SUN=1`, `MON=1` (and `REFUSE=1`), `TUE=1` (and `HISWAY=1`),
  `tests/nights.js`: pass.
- The voice script: 103 lines in 17 scenes, none recorded yet.

## Earlier: what was tested for v0.37

- `tests/cine.js`, nine scenes now (the five openings and the four first meetings): all shots and lines play, and
  each hands on to what comes next (the fight, the conversation, or Dez in hand).
- `FULL=1` and `MON=1` play through them.

## Earlier: what was tested for v0.36

- `tests/cine.js`: the five night openings, each started the way the game starts it, play every shot and every line and
  hand Dez back (Friday hands on to the opening pages). `tests/voice_line.js`: a 4 s recording for one line plays and
  the line holds 4.4 s.
- `FULL=1`, `P2=1`, `MON=1`, `TUE=1` play through with the openings in (the bot taps through them, as a player can).
- Not done: recordings. The murmur stands in for every voice until they exist.

## Earlier: what was tested for v0.35

- Audio, measured (no one can listen in a test): every night's street with the band gone is quieter than with it, none
  silent and none clipping; the grey men's march is there; every new city sound renders. See below for the run.
- `SWEEP=hill,house tests/sweep.js`: no camera in a wall, too close, hidden or too steep. Seven thin things (lamp heads,
  two window sills on lane 3) pass briefly between the camera and Dez on the Rise.
- `MON=1` passes over the dressed Rise.
- Not heard by a person: whether the street is now too quiet for too long. The band comes back for about half a minute
  after each event; that number is easy to change (`A.swell` in `src/audio.js`).

## Earlier: what was tested for v0.34

- `tests/edges.js`, seven cases (canal railing with a heavy blow, a grey man, a thrown man; the pier; the Rise's second
  landing; the Lethe's bar; a bruiser): pass, no console errors.
- Still passing with it: `MON=1`, `TUE=1` both ways, `EXTRAS=1`, `FEXTRAS=1`, `tests/phone_ui.js`.
- Not checked by eye: what a man going over the canal railing looks like from the normal camera. The test frames I
  took caught Dez's swing and not the fall.

## Earlier: what was tested for v0.33

- `MTX=1 node tests/playthrough.js ember`, Monday's and Tuesday's side things played by the bot: two conversations
  overheard at dusk, all three notices and Nell, both new wagers (won), the flood board and Walter Ames: pass, no
  console errors, no camera in a wall. The bot was never hit in LAST ORDERS, so losing it on the fourth hit was not
  played through.
- Still passing: `MON=1`, `TUE=1 HISWAY=1`, `tests/nights.js` (12 of 12), `tests/street.js`, `tests/phone_ui.js`.
- Screenshots: `node tests/shots_mtx.js <dir>`.

## Earlier: what was tested for v0.32

- `tests/nights.js`, all twelve checkpoints across the five nights: pass, no console errors.
- Load time on this machine (software rendering, so slow at drawing): the page is ready in 0.4 s; the title shows at
  about 3.2 s, nearly all of it compiling shaders for the first frames. Not measured on a real phone.

## Earlier: what was tested for v0.31

- `tests/nights.js`: all six checkpoints of Monday and Tuesday load from the title's CONTINUE, in the right place, at
  the right time of night, with an objective, and the pause menu, map, notebook and board open and close without a
  console error. The maps were looked at.
- Monday (`MON=1`), Sunday alone, the weekend's extras and `tests/rumours.js` pass after the notebook change.

## Earlier: what was tested for v0.30

- Monday on an Xbox controller (Shade) and Tuesday on a PlayStation controller standing in the door (Ember): both
  pass, every menu and reply reached with the d-pad.
- `tests/phone_ui.js` now also opens Mrs. Calder's questions and the end of Monday: both fit at 740×360 and 568×320
  (the end-of-night card did not, before).
- `tests/street.js` now includes Tuesday, before closing and after: every pair has something to say.
- The grey men's lines: four said in one bot run of Monday. The piano and the pen: rendered in the audio test, no
  problems; not heard on speakers.
- The whole game, Monday, Tuesday, the extras, `tests/rumours.js`: all pass.

## Earlier: what was tested for v0.29

- **Tuesday, both ways, played by the bot** (`TUE=1`): Ember and Tether standing aside, Shade standing in the door
  (seven grey men and the Adjuster in the Lethe, then Tally at the bar). All reach END OF TUESDAY with no console
  errors and the camera never in a wall. Looked at on screen: the street, the bar, the dead man, closing time.
- The whole game in one sitting, Monday (`MON=1`), the weekend's extras, the camera sweep of Friday's block (where
  Tuesday happens), `tests/rumours.js`, `tests/street.js`, `tests/phone_ui.js`: all pass.
- Not tested: the townsfolk and Friday's own people on Tuesday's street (Friday's pairs, Mags, Ruth): they belong to
  Friday's script and are not there on Tuesday. The Lethe has Otis, three drinkers and the dead man.

## Earlier: what was tested for v0.28

- **Monday through to its end, played by the bot:** Shade, taking the job; Tether, never dodging, after giving the
  book away on Sunday and refusing her terms. Both reach END OF MONDAY with every one of her questions asked and the
  first name in the notebook; no console errors; the camera never in a wall.
- The camera sweep of the house (182 places) and the Rise: nothing in a wall, too close, hidden or too steep, and
  nobody standing inside anything (Mrs. Calder was, inside her own chair; it moved).
- The weekend on an Xbox controller, the whole game, the weekend's extras, `tests/rumours.js`, `tests/street.js`,
  `tests/phone_ui.js`: all pass. The conversation and the end card were looked at on screen.
- Not tested: Mrs. Calder's conversation on a phone or a controller (it is the ordinary dialogue box, which is).

## Earlier: what was tested for v0.27

- **Monday, played by the bot** (`MON=1`): Ember, Shade never dodging, and Tether after giving Mercy's book away on
  Sunday: all three reach the door and TO BE CONTINUED with no console errors and the camera never in a wall.
- **The grey men's weight:** a bot that never dodges loses 54 of 150 health over Monday's thirteen of them (the grey
  men blocked 11 of its blows); a bot that dodges well loses none. Before the grey men held their swing through
  jabs, the never-dodging bot lost 17: too easy for a "disciplined" enemy.
- **The camera sweep, rebuilt:** it used to skip anywhere standing on something solid (a landing, a stair, a roof);
  now it climbs ramps and stands on raised floors. Every area, the Rise and Monday's Canal Street included: no lens in
  a wall, no view too close, none hidden, none looking straight down, nobody standing inside anything. The places
  checked: Friday's block 3217 (was 1085), Canal Street 845 (618), the chapel 325 (288), the Rise 505.
- The whole game in one sitting (Ember), the weekend on Hard on an Xbox controller (Shade), both nights' extras,
  `tests/rumours.js`, `tests/street.js`, `tests/phone_ui.js`, `tests/athletics.js`, `tests/pathing.js` and the audio
  test: all pass.
- Not tested: Monday on a phone or a controller, and Monday after loading a save made in the middle of it (the
  checkpoints are the canal at dusk, the canal at midnight, and the Rise's second landing).

## Earlier: what was tested for v0.26

- How to Play measured at 568×320 and 1280×640: the card fits the screen, the title and GOT IT are on it, the
  panels scroll inside. Looked at on screen.
- `tests/sweep.js`, every area: Friday's block 1085 places, Canal Street 618 (and again on Sunday), the market 456,
  the chapel 288, the Owl Diner 37: no lens in a wall, no view too close, none hidden, none too steep; anyone
  standing inside something: none. Views with a prop partly in the way: 26, 1, 15, 5, 1, all at old places.
- `tests/phone_ui.js`, `tests/rumours.js` and the controller screen check pass.

## Earlier: what was tested for v0.25

- The late fights' new weight, measured: the whole game with a bot that never dodges (Ember, Normal) passes with its
  lowest health at 51 (was 71); Voss leaves it on 66 (was 111). The ordinary bot (Shade) passes the whole game, lowest
  81; the weekend on Hard with an Xbox controller (Tether) passes, lowest 78; Sunday on Story passes untouched.
- Not tested: how this feels to a person. The multipliers (`SC.LATE` in `src/core.js`) are one line to change.

## Earlier: what was tested for v0.24

- **Difficulty, as far as a bot can say:** the whole game with a bot that never dodges (`FULL=1 SKILL=0`, Ember, on
  Normal) passes without once spending its second chance; its lowest health all game was 71 of 100, on the Meridian
  roof and the pigeon roof. It still attacks and uses its power perfectly, so a person who neither dodges nor fights
  well will find it harder than that. Nothing was changed for it: that wants a person's playtest first.
- `tests/street.js` passes with the two rewritten conversations.

## Earlier: what was tested for v0.23

- `tests/pathing.js`: three enemies find a clear line to Dez in 0.2 to 2.2 s; on v0.22, two of the three never did.
- The whole game in one sitting (Ember), the weekend on Hard on an Xbox controller (Shade), both nights' extras
  (Shade on Friday, Tether at the weekend) and `tests/athletics.js`: all pass with the new enemy movement.
- `WANDER=1`: one Saturday round past every pair hears all six first conversations and five rumours (two of them
  carried from Friday); a second round adds two conversations and no new rumours, since most pairs have one thing to
  say until the story moves on. Three, the number it takes to put them to Tally, comes easily.
- Not tested: whether the fights feel harder now that enemies come round obstacles. The bot was never hurt in the
  extras runs; it dodges better than people do.

## Earlier: what was tested for v0.22

- `tests/phone_ui.js` at 740×360 and 568×320: passes; it failed on v0.21 for the crossing at 568×320 and the
  notebook at both sizes. The screenshots were looked at.
- Not tested: phones held upright (the game asks to be turned sideways), and real phone browsers.

## Earlier: what was tested for v0.21

- Friday on an Xbox controller with Shade, the run that stopped at Otis about half the time: three in a row pass.
  The cause was found by logging the moment of the press: Dez was in the air coming off a crate stack, and the press
  was dropped before he landed.
- The whole game in one sitting (Shade), Friday on a PlayStation controller (Tether), Sunday alone (Ember), Friday's
  extras (Ember), `tests/rumours.js`, `tests/street.js` and `tests/athletics.js`: all pass.
- The bot, on its direct route, still hears only two of the seven rumours: it passes each pair once, and a pair's
  first conversation sets the scene. A player who walks by twice gets a rumour from it.

## Earlier: what was tested for v0.20

- **Measured, not listened to.** `tests/steps_audio.js` renders every sound offline through the game's mixer: the
  voices (peak 0.066, about as loud as a footstep), the bar, hymn and radio through a wall (each adding a little under
  the street's own music, none clipping) and Sunday's wind; no silence, no clipping, no bad numbers. A 22-second
  render of Dez walking up Ferry Street to the Lethe's door, past two people talking, gets louder toward the door and
  quieter after it, as it should. Nobody has heard it on speakers or headphones yet.
- The whole game in one sitting (Ember), the weekend on Hard (Shade), both nights' extras, `tests/rumours.js` and
  `tests/street.js`: all pass.

## Earlier: what was tested for v0.19

- `tests/rumours.js`: Friday's three rumours heard and noted, one note each; all three carried into Saturday by the
  hand-over at the end of Friday; the notebook card; on Sunday, ASK TALLY at the Canal Street mark, all seven put to
  him in turn, the slip when the woman on the hill comes up, the eighth answer for all seven, 70 scrip paid, and back
  to the mark. No console errors. The notebook and the conversation were looked at on screen.
- **The whole game in one sitting** (Tether), the weekend on an Xbox controller (Ember), Sunday alone (Shade), and
  both nights' extras (Tether at the weekend, Shade on Friday): all pass; `tests/street.js` passes. The whole-game
  bot heard two of the seven rumours (the captain and the devil) on its direct route, one short of what it takes to
  ask Tally, so the conversation itself is covered by `tests/rumours.js` alone.
- Not tested: how many rumours a person actually hears in a normal playthrough. Each pair says one new thing per
  visit, so it depends on how much they walk about; three by Sunday should be easy, all seven takes looking.

## Earlier: what was tested for v0.18

- **Friday's extras, played by the bot** (`FEXTRAS=1`) with Ember and Tether: all three wagers played (the first lost
  both times, because the bot uses its power, which that wager forbids; the other two won, one paying a free level of
  HARD TO KILL), seven conversations heard over two walks down Ferry Street, Brother Cask's crew cleared, and the
  fire escape climbed to the roof. No console errors, the camera never in a wall.
- `tests/street.js`: all four Friday pairs have something new at three points in the night, and nobody stands in a
  wall; the weekend's six pairs as before.
- **The whole game in one sitting** (Ember), Friday never dodging (Tether), Friday on a PlayStation controller
  (Ember) and the weekend's extras: all pass. Friday on an Xbox controller with Shade passed twice and twice stopped
  at Otis (the bot pressed to talk and no conversation started; the night went on to the end). v0.17 does the same
  on that run, so it is older than this version; it is not yet understood, and the bot now reports what was in
  reach when a press does nothing. The camera sweep of Friday's block found nothing new: no lens in a
  wall, none too close, none looking straight down; its 26 views with a prop in the way are all at old places (the
  yard gate, the cold store wall, the landing).
- Not tested: whether *A Steady Hand* is pitched right for a person. Five Hollows without the power is easy for
  someone who dodges well and hard for someone who leans on it.

## Earlier: what was tested for v0.17

- **Every pair of townsfolk at four points in the weekend** (`tests/street.js`): each has a new conversation every
  time, 24 of the 29 heard, nobody inside a wall or another person, no console errors. The captions were looked at on
  screen in Canal Street and Bell Lane.
- **The whole game in one sitting** (Ember), the weekend on Hard on an Xbox controller (Shade), Sunday alone
  (Tether), the challenges (Shade), and the athletics checks: all pass. The first runs found a pair of townsfolk
  standing on the line people walk along the north pavement of Canal Street; they now stand against the wall.
- Not tested: whether the talk is too much or too little for a person walking about. It is one conversation per
  pair per visit, and only when Dez comes within about five metres.

## Earlier: what was tested for v0.16

- **The three challenges, played by the bot** with Ember, Shade and Tether: all three wagers (won, and The Long Odds
  paid a free level of HARD TO KILL), the pickpocket (30 scrip lifted, caught, 45 back), the Bell Lane gang cleared,
  and the passage both ways. No console errors, the camera never in a wall.
- **The whole game in one sitting, twice,** after the change (Ember; Tether never dodging on a PlayStation
  controller, burning the book), and the weekend on Hard on an Xbox controller: all pass.
- Not tested: whether the wagers are pitched right for a person. The bot won all three first time; it dodges far
  better than most people do. The clock on the second, the clean sheet on the first, may want loosening or
  tightening once people play them.

## Earlier: what was tested for v0.15

- **The whole game in one sitting, twice, on the final build:** Friday with Ember, ON TO SATURDAY on the same page,
  then Saturday and Sunday to the end; and the same with Tether never dodging on a PlayStation controller, burning
  the book. Both pass both halves. The weekend alone also passes on Hard on an Xbox controller, and Sunday alone.
- Checked by script: a first visit shows SECOND CHANCE with Start; with a weekend save, Continue goes straight back
  to it in place (the market, the scrip, the path); New Game starts Friday and clears the weekend; the end of Friday
  hands over to Saturday's dawn without a reload, carrying the path, the scrip and Nell's mood. No console errors.
- The athletics test and the camera sweep were run again on the joined game: unchanged.

Not tested: a save made by an older version being continued by a person (the code path is the one the script used).

## Earlier: what was tested for v0.14

- **Both parts, start to finish, on the final build, five runs, all passing:** Part One with Ember, and with Tether
  never dodging on a PlayStation controller; Part Two (Saturday and Sunday) with Ember, and with Shade on Hard on an
  Xbox controller; Sunday alone with Tether never dodging on a PlayStation controller, burning the book. The bot
  sprints, vaults (five or six times a run in Part One), throws spin kicks, and in one run dropped from above six
  times. No console errors, the camera never in a wall, never nearer Dez than 1.41 m.
- **The new moves, one by one with the real controls** (`tests/athletics.js`, every case passing several runs in a
  row): the vault over the diner counter, up onto a car roof, never over the canal railing, the sprint and slide
  into three Hollows, the stomp, the spin kick hitting all three, the drop from the car roof, and the roll.
- **The camera sweep** over every area of both parts (6,000-odd views): no lens in a wall, none too close, none
  looking nearly straight down (there were 376 before), nothing solid hiding Dez. 26 views in Part One and a few in
  Part Two still have a thin post or pillar across the line to him; looked at, he is visible in them.
- **Every pose on every character,** 33 kinds, 2,079 combinations, no bad numbers.
- What testing turned up and is fixed: the camera looking straight down on Dez with a wall at his back; the diner's
  windows letting the camera out; awnings, fire escapes and roofs hiding him from above; the forklift cab and the
  gallery edge letting the camera through; the rain splashing on Sunday after it had stopped; and the bot climbing
  a stack before Voss arrived, where neither could reach the other (now the drop attack, and no climbing with
  enemies about).

Not tested, and worth knowing:
- **Nobody has run, vaulted or climbed with their own hands yet.** Whether the push before a climb feels right, and
  whether people vault things they meant to walk round, are open questions.
- **The wet-street streaks and the mist on a phone,** for speed and for look.

## Earlier: what was tested for v0.13

- **All of Part Two, played by the bot on the final build, four ways:** Saturday and Sunday on Normal (Ember) and
  on Hard on an Xbox controller (Shade); Sunday alone never dodging on a PlayStation controller, burning the book
  (Tether), and on Normal (Ember). The full runs pin a deduction on the new board (and check a wrong pair is not
  taken); the Sunday-alone runs play the bridge cabin's echo; the full runs play the crypt's. No console errors,
  the camera never in a wall, never nearer Dez than 1.74 m.
- **Part One passes** on the build before the last two fixes, which touch only Part Two's Sunday; **every pose on
  every character** (33 kinds, 1,947 combinations) likewise.
- The echoes, the board and both end cards were looked at in screenshots, at 1280x640 and at a phone held
  sideways (844x390); the end cards' numbers now sit two to a row so they fit.
- What it turned up: the cabin echo first stood Dez in the canal, where he stayed; Mercy's men could hide in the
  pockets between the lock's balance beams, where a lantern-thrower kept the bot pinned until it died on Hard.
  Both fixed (the fight on the bank keeps to the bank now).

Not tested, and worth knowing:
- **Nobody has played Part Two.** The coaching for a player who starts in Part Two has only been seen by the bot.
- **Mercy is still easy for the bot,** which dodges perfectly; it never fell below 96% on any run.

## Earlier: what was tested for v0.12

- **All of Part Two, Saturday then Sunday, played start to finish by the bot on the final build, three times:**
  Ember on Normal (Pruitt convinced by Tommy's tip, the book given to Tally); Shade on Hard on an Xbox controller;
  Tether never dodging, on a PlayStation controller, burning the book. Before that, Sunday alone (from a Saturday
  without Tommy, so the envelopes from the bridge cabin) twice, once on Hard with Shade. Each Sunday takes the
  diner, Hask, Pruitt, Josie's note and the back booth, the key, the paddles, the loading, the Almoner, the fight
  on the bank, Mother Mercy and her finisher, Tally's choice, both story pages and the end card, with no console
  errors, the camera never in a wall and never nearer Dez than 1.82 m.
- **Part One still passes** on the final build (Ember), and its ON TO PART TWO was checked separately: it reloads
  into Part Two at the difficulty card, then the dawn, carrying Part One's path, scrip and Nell's mood; with a
  Part Two game already saved it shows Part Two's title instead.
- **Every pose on every character,** 33 of them now: 1,947 combinations, no bad numbers.
- What it turned up: the last two story pages of Sunday were drawn under the fade to black; Josie's note could
  arrive while you were sitting in the diner and she would not come in until you left and came back; the loading's
  trigger covered the lockhouse, so finishing the lock job after Josie would have started the finale instead.
  Mercy was put down too easily by the bot and was made tougher (the bot never dodging still finished at 74%).

Not tested, and worth knowing:
- **Nobody has played Part Two,** Saturday or Sunday. The bot took about seven minutes for the whole of it, knowing
  the way. Whether people find the diner, and whether Mercy is hard enough, are open questions.
- **Speed on a phone,** as before, and the Sunday mist on a real screen.

## Earlier: what was tested for v0.11

- **Part Two, played start to finish by the bot on the final build, five times:** Ember, Shade on Hard on an Xbox
  controller, Tether never dodging, plus Shade and Tether (the second on a PlayStation controller, never dodging)
  on the build before. Each takes the title, the dawn, Nell, the front door, Rosa, the knock, Ida, the tail, the
  vestry, the hat, the parcel, the crypt, the fight, the chute, Tommy, Rosa again and Nell, and ends on the end
  card with all twelve story flags set, no console errors, the camera never in a wall and never nearer Dez than
  1.82 m. The tail was never seen by Tommy: the bot follows 12 m back, which a person may well not.
- **Part One still passes,** twice on the final build (Ember, and Tether on a PlayStation controller).
- **Every pose on every character,** 28 of them now: 1,652 combinations, no bad numbers.
- What it turned up: Part One's edge of the world was hard-coded, so Dez stopped at an invisible line in the
  market; a brick pier in the crypt pushed the camera to 0.55 m from Dez in one fight (now an iron column); the
  first bot routes walked into a desk, a post and the stairwell gate.

Not tested, and worth knowing:
- **Nobody has played Part Two.** Whether the tail is too easy or too hard, whether people find Bell Lane, and how
  long Saturday takes for a person are all unknown. The bot took about four and a half minutes, knowing the way.
- **The crypt fight is easy for the bot** (it ended with full health on Normal and on Hard). It was made harder
  once in this round; it may need more.
- **Speed on a phone,** as before, and the dawn's light on a real screen.

## Earlier: what was tested for v0.10

Tested, by script, in headless Chromium:

- **Full playthroughs of the new route.** Eight passed over the last three builds, which differ from one another
  only by one caption and one style rule; the last one was on the final build. Ember (three times), Shade, Shade on
  Hard, Tether never dodging, Tether on an Xbox controller and Ember on a PlayStation controller. Each starts at
  the title, plays the opening and the whole new mission, makes thirteen deductions, beats Voss in the cold store
  and ends at PLAY AGAIN with no console errors.
- **Camera.** In every run the lens was never inside a wall and never closer to Dez than 1.43 m. The stress test
  (Dez at 311 places from a real run of the new route, camera swung right round at three heights; 22,428 frames):
  inside a wall 0, close enough to cut the picture 0.
- **The new fights.** Voss on the cold store floor ten times in a row, and the pier ten times: nobody stuck.
- **On a controller.** Both controller runs reached every menu, reply, shop button and case-board card by d-pad.
- **Sound and poses.** All 65 effects and seven kinds of music render clean; 826 pose-and-character combinations,
  no bad numbers. Neither changed in this version.
- **The look** was judged from pictures: one frame from each part of the map, before and after, and the bot's own
  screenshots at every stage.

What went wrong on the way:

- The first bot run of the new route failed on one of the bot's own waypoints (it aimed at a crate).
- The controller run failed three times. The cause was in the test, not the game: its cursor walker went back and
  forth between two shop buttons once the buttons changed size. A person pressing down reaches the button. The
  walker now notices when it has gone there and back.
- Two things it turned up were real and are fixed: Nell's nudge could arrive over an open menu, and Voss standing
  in wait counted as a fight.

Not tested, and worth knowing:

- **Speed on a real phone.** The picture is now drawn to a buffer and graded, with bloom on high quality, and every
  surface checks eight lamps. All of this ran only on a software renderer, where frame rate means nothing. Low
  quality drops the bloom and the anti-aliasing. If it is slow on your phone, that is the first thing to tell me.
- **Brightness on a real screen.** It is a dark picture by design. Nobody has looked at it on a phone outdoors,
  and there is no brightness setting yet.
- **How hard it is.** Lowest health over a run was 84 to 96 on Normal, 75 on Hard and 96 never dodging: with the
  street brawl gone and the pier sometimes one wave, the bot is barely scratched. No person has played it.
- **Old screenshot scripts** (`steps_v2` to `steps_v7`, `steps_fx`, `steps_phone`) were not rerun; several place
  Dez by the old route and will be out of date.
- **Sootborn** was not touched. Only this game moved.

## Earlier: what was tested for v0.9

Tested, by script, in headless Chromium:

- **Nine full playthroughs pass on the final build:** Ember, Shade (twice) and Tether on Normal, Shade on Hard, Ember
  never dodging, Tether on Story never dodging, and two on a controller. Each starts at the title, plays the new
  opening, makes thirteen deductions and ends at PLAY AGAIN, with no console errors, the camera never in a wall and
  never closer to Dez than 1.2 m. Lowest health over a run: 68 to 84 on Normal, 36 on Hard, 50 never dodging, 91 on
  Story.
- Earlier runs in this round failed five times before they passed. Two were real and are fixed: the camera could
  end up on top of Dez after a Shadowstep, and a hair inside its minimum distance in tight corners. Three were the
  test bot: it turned comic pages faster than the page allows, and twice walked on into scenery after a fight.
- **On a controller:** two of those runs were played entirely through a simulated pad (one Xbox, one PlayStation),
  from the title screen to PLAY AGAIN: every menu, reply, the path card, Tally's shop and fourteen pairs on the
  case board by d-pad cursor. The first attempt could not get past the title; later ones found the stick
  dragging the cursor and an Xbox pad being taken for a PlayStation one. All fixed.
- **Camera:** in the stress test the lens is never inside a wall (144 frames before), and in the full runs never
  (30 frames before, in a run where the bot does not even turn the camera).
- **Sound:** all 65 effects and seven kinds of music render without silence, clipping or bad numbers, and their
  loudness was balanced from those measurements.
- **Poses:** 826 pose-and-character combinations, no bad numbers. The new moves were checked on a studio sheet.
- The opening was photographed beat by beat and adjusted from the pictures.

Not tested:

- **No person has played it**, and it has not run on a real phone or with a real controller. The pad was simulated:
  real sticks drift, real triggers are analogue, and rumble strength can only be judged in the hand.
- **Nobody has heard any of it.** The sound was measured, not listened to. Levels are balanced by numbers; whether
  the score is any good is a matter for ears.
- Nobody has watched the new moves, the walk or the opening in motion; they were checked from still frames.
- Button remapping is not offered.
- The new moves change the fighting: the bot's lowest health over a run is in the same range as before (Hard is tighter: 36, from 58),
  but a person may find the Bruiser's charge or the Hollows' second swing harder or easier than the numbers say.
- The old `steps_v2.js` and `steps_phone.js` scripts no longer run (they failed the same way before v0.8).
- iOS Safari is untested.
- Two IOUs (the back alley behind the warehouse, and the Meridian roof) are not on the bot's route, so only their
  placement has been checked, not a walk to them.
- Balance of scrip and upgrade prices is a first guess. A thorough player can afford almost everything by the boss.
