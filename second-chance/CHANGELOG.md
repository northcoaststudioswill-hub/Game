# Second Chance: changelog

## v1.1.1 (Dec 31 2026): three mends

- **The last night can't lock up.** Pressing the button in the first second after the last fight could start one
  conversation on top of another and leave the game without its controls until a reload. Two conversations can no longer
  overlap anywhere: the second waits its turn.
- **The notebook scrolls on a controller and the keyboard.** Up and down turn the page on JOBS, CASES and WHO'S WHO, then
  move on to the buttons.
- **SAVED means saved.** If the browser refuses to store the game, as some private windows do, it says so once, and
  Mr. Tally's marks no longer claim otherwise.

`tests/mends.js` checks all three.

## v1.1.0 (Dec 22 2026): the city, lived in

Every place in the game has been dressed again, the barest first. Nothing about the story, the fights or the routes has
changed. This entry is kept spoiler-free.

- **The Rise** has a planted summit with a dry fountain, bare trees, clipped hedges and seats facing the drop; ivy,
  handrails, lamps and washing up the lanes; a portico, shutters and lilies at the house.
- **The house on the Rise** is papered and panelled, with a lit fire and two chairs, long curtains at tall windows, a
  case of stopped watches, small pictures, and a study with a globe, a carpet and papers let fall.
- **The Long Night Chapel** has candle-lit tablets round the crypt, weeping pipes and hooks on chains; coloured glass,
  organ pipes and an altar in the nave; and boards, a hymn board and a high window in the vestry.
- **Canal Street** has lit windows with people crossing them, lamps and doorways on every front, bills, benches by the
  water, a boat repairer, an old painted wall under the el, and a lit passage beside the chapel.
- **Under the arches** the dark walls between the stalls now hold shut shops, a flower seller's buckets, songbirds, a
  key cutter, a paper stand, strings of flags and lamps. Bell Lane has washing across it and windows over it.
- **Friday's block** has people at home over the shops, lamps and washing in the back lanes, hooks swinging in the cold
  store, and old lettering on its walls.
- **The diner and the Hall of Justice** have more on the walls; the diner has a ceiling fan.
- **More moves:** steam, chimney smoke, drips, moths round the lamps, dust in lit rooms, candle flames and laundry.
- **More light in the dark:** wall lamps throw a soft light on the brick, so fewer corners go to plain black.

- **The cold store's lights** are turned down a third, so white coats read as white and Dez's coat is not yellow.
- **Rush jobs:** a scene that starts on the way stops the clock, and can no longer make a drop for you.

It is drawn together, so it costs a phone little: `tests/detail.js` checks that nothing solid stands on a person, a clue
or a doorway, and that each place stays inside a drawing budget.

## v1.0.4 (Dec 22 2026): a five-way polish pass

Five testers each took one side of the game (looks, menus, controls, story and saves, sound and speed) and played it
through on every kind of device. This entry is kept spoiler-free.

**Story and saves**
- **No scene is lost to a reload, anywhere.** Fifteen scenes from Monday to the end of the week counted as done the
  moment they started; quitting or going back to the last crossing partway through skipped them for good, and on
  Wednesday and Thursday that could leave the trial impossible to win or a door shut for good. Every one now plays
  again. Saves already caught by this get back what they missed when they load.
- **Money from a reward is never lost** by quitting straight after earning it.
- **Friday's marker** no longer sits under your feet on the scaffold and at the plank; it leads on.

**Controls and fights**
- **MENU on a controller, or P, pauses a cutscene** instead of skipping it. ESC still skips.
- **Mashing through a conversation no longer starts it again**, and a click straight after one no longer throws a
  punch at the air.
- **B and ESC take a choice's way out** ("Never mind.", "Not yet.", leaving Tally's ledger) wherever there is one.
- **Counters:** a counter pressed late in the window is a counter, not a jab, and a counter can no longer land
  through a wall.
- **A key held while walking** no longer runs the cursor down a menu that opens.
- **The SKIP label** always shows the right button for the device in your hands.
- **No conversation can open on top of a night's last scene.**

**Menus and text**
- **The objective line** no longer runs under the NOTES button on tablets and computers.
- **The difficulty card's descriptions** can be read (they were paper on paper).
- **Who's Who, How to Play and the reply tags** now match the notebook instead of the old comic lettering.
- **Bigger touch targets** for Tally's prices, the court's MENU and the notebook tabs on a phone held upright.
- **2560 x 1440 screens** get properly sized menus, dialogue and HUD.
- **Controller highlights** are no longer cut off in chapter select and in full-width menus.
- **The weekend's case button** says NOTES as soon as a weekend game loads.
- Smaller fixes: a place name no longer prints over a pause menu, wrapped settings labels sit centred, and hint text
  tidied.

**Looks**
- **Cutscene framing:** Nell's stall, the Owl Diner, Tuesday at the Lethe, the lift bridge, a Sunday scene, and the
  Saturday and Monday cold opens all show the faces that are speaking, with nobody standing in the way.
- **Doors:** coming through the Hall of Justice door, down from the Rise, and through five more doors now starts with
  the camera behind Dez, not looking straight down at him.
- **Morning light** no longer turns Dez's coat yellow.

**Sound and speed**
- **Memory stays flat** however many enemies you put down.
- **Sound comes back** after an iPhone call or Siri.
- **A skipped cutscene stops talking**, and lines tapped through quickly no longer pile up.
- **No burst of sound at the first click**, no click when switching SOUND off or on, and the city's sounds come as
  often at any frame rate.
- **Smoother drawing:** the renderer no longer re-checks its shaders every frame.

## v1.0.3 (Dec 17 2026): no scene can be lost to a reload

Two more testers played Saturday to the end with reloads at every step. This entry is kept spoiler-free.

- **Thursday's trial comes back.** Pausing on a testimony card and choosing BACK TO LAST CROSSING put you in the court
  with no trial; now the trial picks up at the testimony you were on.
- **Three scenes play again after a reload.** Closing the game in the middle of a scene near the end of Sunday, while
  reading something on Monday, or during a conversation on the Rise on Monday could leave the night unable to finish.
  Each now plays again from its start, and the night goes on.
- **The court accepts a second right answer.** In the first testimony on Thursday, one statement can now also be
  disproved by an optional lead whose own words contradict it.

## v1.0.2 (Dec 17 2026): a second round of testing

- **Menus never run under the hint bar.** With a keyboard or a controller, every menu (pause, How to Play, chapter
  select, the notebook) now ends above the hint bar at the bottom of the screen, and scrolls if it is taller.
- **Big screens.** At 1920 x 1080 and up, the enlarged menus no longer run off the top and bottom of the screen.
- **Phones.** In landscape on a phone, the objective at the top right no longer sits on the health bar.
- **The story comes first.** Where an optional lead sits next to someone the story needs you to talk to, the
  interact button talks to them; stand right at the lead to read it.
- **Saves.** A damaged save or settings file can no longer leave the clock, the mark's rank or the difficulty in a
  state the game cannot use.

## v1.0.1 (Dec 14 2026): small fixes

- **Chapter select on a controller** starts the cursor on the newest chapter you have reached, not on BACK.
- **Choosing a power has a way back.** From chapter select, BACK returns to the list; at a crossing, it keeps your
  power and returns to the crossing. Your first choice on a new game still has to be made.
- **The maps fit.** With a keyboard or a controller, the hint bar at the bottom no longer sits on the map's BACK
  button. On the weekend map, the labels for cases, leads and side jobs stay inside their own place's box (two rows at
  most, then a +N), and the place's name moves down to make room.

## v1.0.0 (Dec 10 2026): the whole week, tested end to end

Four testers played the game through, each on a different part (the title, the prologue and Friday; Saturday to
Monday; Tuesday to the end; and the systems: saves, controls, phones, memory), with a code review alongside. This
release fixes what they found. This entry is kept spoiler-free.

- **Chapter select opens as you play.** Replay any chapter you have reached; finish the story and every chapter
  opens. (For testing, five quick taps on the CHAPTERS heading open them all.) Playing a chapter no longer touches
  your own game: BACK TO MY OWN GAME puts it back exactly.
- **No night can be left stranded.** Closing the game on an end card, in the middle of an ending, or between Friday
  and Saturday's dawn now picks up where the story leads next. A finished night whose end card was closed offers the
  next night from the pause menu.
- **No fight can be lost for good.** Losing on Monday, on the Rise or at the Lethe now lets you try again: the fight
  starts over from where it should, not from a place where nothing happens.
- **Monday opens properly for everyone.** Having talked to certain people earlier in the week could skip or stall its
  opening; it no longer does.
- **The marker knows the way round.** On Friday, after a fall or a CONTINUE, it leads out of the alley by the Lethe,
  along the quay, up through the rooftops and in by the skylight. On the weekend it finds the stairs in the chapel and
  in the house on the Rise.
- **Pausing**: the cross-examination card can be paused (ESC, the controller's MENU, or its own MENU button) and
  RESUME comes back to it. Controller B resumes from the pause menu, and ESC on a page opened from it goes back a page.
  New: QUIT TO TITLE; in the afternoon prologue, SKIP THE AFTERNOON.
- **Phones**: the case board scrolls so its buttons can always be reached, and a swipe that scrolls a menu no longer
  presses the button it started on.
- **Memory**: leaving a place frees everything it used, and a beaten fighter frees its own, so a long session stays
  as light as a short one.
- **Smaller fixes**: Hask can be shown the list from chapter select; you can't vault through the vestry grille;
  following Tommy gives you a moment before standing close counts; ambushes fire only when you walk into them; the
  afternoon prologue can't use the night's clues; saves that are damaged load safely; a hidden tab goes quiet;
  names keep their capitals in narration; map labels fit; Sunday starts at full health; NEW GAME warns that it
  replaces the saved game.
- **Cleanup**: unused code removed (an old end card, a part switch, a texture helper, a radio flag); the README,
  trailer text and voice script brought up to date.
- New tests: `tests/unlock.js`, `tests/nextnight.js`, `tests/trialpause.js`.

## v0.59.0 (Nov 30 2026): polish: nobody in the scenery, a marker that knows the way

- **Nobody stands inside anything.** Otis's Friday spot was half inside his own dumpster; he is now beside it. The
  Friday crowd (Mags, Ruth, Red and the rest) no longer turns up in other nights' places (Mags had been standing
  inside a canal building); the courthouse benches and seats, the yard talkers and a finale figure were all nudged
  clear. A new check stands every figure in every night's places, and through the prologue step by step, against the
  scenery: none overlap.
- **The objective marker routes you.** It now points across the lift bridge (and off at the far end) when the goal is
  on the other bank, up and down the courthouse stair when the goal is on the other floor, and up the Rise's lanes in
  order, instead of straight through walls and water.
- **Two doors that were hard to leave by**: the courthouse's front doors and the house's door at the top of the Rise
  only let you out if you stood in exactly the right spot; both now open from anywhere in the doorway. Every exit in
  every place was walked into from each side to check.
- **Chapter select waits for the night to load** before it plays its opening, so a slow machine no longer starts a
  night half-built.
- **Fights end with a beat**: the last man down gets a moment of slow motion, a jolt of the camera and a rumble.
- **The streets move**: steam from grates on Ferry Street and Canal Street, and newspapers blowing along the block,
  the canal and the market.
- **Phones and big screens**: the notebook's tabs wrap on a phone held upright and the court's buttons fit; on a large
  desktop screen the menus, conversations and HUD are drawn bigger.
- New tests: `tests/clip.js` (figures against the scenery, every night and the prologue), `tests/camin.js` (the camera
  swung all the way round at a grid of spots in the courthouse and the house: never inside a wall, never jammed
  against Dez), `tests/screens.js` (menus and HUD at 390x844 and 1920x1080, nothing off screen). `tests/bot_pad.js`
  takes `CH=n` to start at any chapter.

## v0.58.0 (Nov 30 2026): something to do in every place, every night

- **Matchbooks.** Twenty-four of them, one from every place that matters (the Lethe, Sal's bait, Kestrel, the Owl, the
  wash & dry, Lock 4, Ida's pawn, Bell Lane, the chapel and its crypt, the Rise, the house, Dot's counter, the night
  desk, the records room, and one from Dez's own old office). Each has a line of the city printed inside. Five scrip
  apiece, and Ida pays for a full set. They glint where somebody dropped them, carry from Friday into the weekend, and
  are kept on the notebook's CASES page.
- **Kestrel rush jobs.** Green callboxes on Ferry Street (Friday and Tuesday), Canal Street (every canal night) and under
  the arches (the weekend). Nell gives three drops and a clock; a beacon stands over each drop; on time pays twenty,
  under par pays forty, and your best time is kept.
- **Ambushes.** Once a night, once the night's story has moved far enough on, somebody is waiting where the street is
  wide: THE WELCOMING COMMITTEE (Friday), LANTERN MEN, OFF THE CLOCK (Saturday), MERCY'S ORPHANS (Sunday), A SECOND
  OPINION (Monday), LAST ORDERS, EARLY (Tuesday), THE SURETY'S ESCORT (Wednesday), WITNESS TAMPERING (Thursday).
- **Three more side cases**, so every night from Friday to Thursday has at least two: THE MUSIC BOX (Saturday and
  Sunday: a widow's music box, a junk man who never saw it, and the tune Dez's father whistled), THE LAMPLIGHTER
  (Monday: who keeps putting out the last lamp on Canal Street, and why that one matters), THE LAST SONG (Tuesday: a
  singer's last night at the Lethe, and her piano player still practising at the end of the ferry landing).
- The map tags each place with matchbooks still to find and rush jobs not yet run under par.
- New test: `tests/extras.js` (every matchbook reachable and collected, each rush job run fast and late, three
  ambushes triggered and seen off); `tests/cases.js` plays the three new cases.

## v0.57.0 (Nov 30 2026): faces that talk, and places that sound like themselves

- **Mouths move.** Whoever has the line opens and closes their mouth while it's on screen, over whatever expression they
  are wearing, in conversations and in the cinematic scenes, and Dez too. With v0.52's hands, every scene in every
  night now moves when people speak.
- **Each place has its own colour under the night's music**: the house on the Rise ticks like the clock in its hall
  and, now and then, a music box nobody wound plays the theme; chimes in the wind on the Rise; a squeezebox somewhere
  in the market.
- **Crowds**: voices from all round, never words, in the market under the arches and in a full Lethe.
- **The last night has its own music.**

## v0.56.0 (Nov 30 2026): previously on, and what's waiting on the map

- **"Previously on Second Chance."** Every night from Saturday to the last opens with the night before, in a few lines of
  Dez's, under a PREVIOUSLY ON card, shot from that night's own opening camera, before its cold open. The lines follow
  what you did (the book burned or given, her terms taken or refused, Otis taken or kept, the leads you found).
  Coming back to a night already under way with CONTINUE plays the same recap circling Dez where he stands, then tells
  you where you'd got to. RECAPS ON/OFF in the pause menu.
- **The map shows what's waiting.** On the pause map each place carries tags: gold for a case you're on, pale with a ?
  for somebody with a problem you haven't heard yet, red for something the big case still has to find there tonight.

## v0.55.0 (Nov 30 2026): the Xbox controller suite

- **The controller, drawn.** CONTROLLER in the pause menu shows a pad with every button labelled with what it does, in
  the pad's own names (Xbox, PlayStation or Nintendo), plus what the buttons do in menus, in scenes and in court.
- **Shoulders and face buttons in menus.** LB/RB turn the notebook's pages (JOBS, WHAT I KNOW, WHO'S WHO, CASES) round
  and back; on Friday's board they open WHO'S WHO and CASES and come back. In court, LB/RB step through the
  testimony, X presses, Y presents, B closes the case: the cursor can stay put. The buttons show their pictures on a
  controller, and the hint line at the bottom says LB/RB PAGES where it applies.
- **Hold B to skip a scene.** A tapped B no longer throws away a whole scene (a thumb mashing through dialogue used to);
  held for a moment, it skips, and the SKIP label fills as you hold. Keys and touch are unchanged.
- **Rumble that follows the sound**: the gavel, gunshots, slams and finishers, doors, clues, the second chance, a
  splash, and the far-off thunder on rain nights. On an Xbox pad the **impulse triggers** kick too (the gavel under the
  right trigger, a gunshot under both), where the browser can reach them. A sustained objection lands with both.
- **Rumble strength**: OFF, SOFT or FULL in the pause menu (it used to be on or off).
- New test: `tests/pad.js` (a simulated Xbox pad through court, the notebook, a scene, the rumble settings and the
  controller map).

## v0.54.0 (Nov 30 2026): the finale, Friday, one week

The last night of the week. This entry is kept spoiler-free on purpose.
- Thursday's end card now goes ON TO FRIDAY. Three chapters (19 to 21), a night of its own on Friday's block.
- A last case, a fight, and three endings, each with its own end card and the week's numbers.
- The trial engine is now shared, so a hearing can be held anywhere.
- New test: `tests/finale.js` (the whole night, two reloads, and every ending to its end card; it prints no story text). `tests/cine.js` gains the finale's five scenes.

## v0.53.0 (Nov 30 2026): more to do on Friday, Wednesday and Thursday

Three new side cases (Coben-sized: somebody with a problem, a thing to find, a liar, and a turn at the end, each with
SMART or STRAIGHT answers and Teddy to call in), two new wagers, and a room to explore.
- **Friday: THE PHOTOGRAPH.** Iggy Marsh shoots the rain on Ferry Street. Tonight he got Halloran Alley at 11:46, heard
  the shots, ran, and dropped his plate holder. It's halfway down the alley, empty; Sal at the bait shack got there
  first. On the print: Dez going into the alley a minute before he died, and across the street a man in a grey bowler
  looking at his pocket watch. Not at Dez. At the time. New lead, IGGY'S PHOTOGRAPH, and conclusion, HE WAS WAITING
  FOR THE TIME.
- **Wednesday: THE PARTNER.** After the courthouse, Frank Dolan, thirty years a cop, sits on the canal wall with a
  photograph of Harry Vance, who chased a black car over the lift bridge eleven years ago and never came back. Mickey
  Shea's bridge log says somebody signed for Harry's bicycle the next morning: H. VANCE. Harry isn't dead; Harry was
  the Process Server in the Hall of Justice tonight. Tell Frank, or let him keep his partner.
- **Wednesday: the judge's chambers.** Judge Pell's door on the gallery now opens (shoulder to it, the way Dez used to
  lean on a hostile witness) into a small panelled room nobody emptied: a desk, a photograph of his retirement dinner
  (Mrs. Calder at his right hand; Teddy at the end of the table, not drinking), a decanter of port FOR THE LONG
  EVENINGS, and a drawer with forty dollars and a note he never sent. New lead and conclusion: SHE SAT AT HIS TABLE.
- **Thursday: THE LEASE.** Agnes Hale at the tobacco kiosk wants a lawyer to read page nine of her lease: the rent rises
  one name a year. Pick the clause that matters (it isn't the monstrous one), read her rent book, and put it to Mr.
  Pocket, the House's collector, who has been stamping it with his own initials and keeping names in a little book of
  his own.
- **Tally's wagers**: THE APPEAL on Wednesday (two waves of adjusters, two hits allowed) and CONTEMPT OF COURT on
  Thursday before the trial (eight in seventy seconds, second chance in your pocket), at the mark on Canal Street.
- Tests: `tests/cases.js` plays the three new cases each twice (once straight, once with Teddy); `tests/wednesday.js`
  walks into the chambers and finds all three things.

## v0.52.0 (Nov 30 2026): polish, look and sound

- **People talk with their hands.** Whoever has the line in the dialogue box gestures while it is on screen: the upper
  body from the talk pose over whatever they were doing, so it works seated, behind a bar or at a desk, on every
  night, for everyone (Nell, Otis, Mags, Josie, Teddy, Abernethy, Mrs. Calder, Mr. Tally), and for Dez when he stands
  still to talk. No script needed per scene.
- **Rooms sound like rooms.** Indoors, the rain is shut outside (the courthouse, the house on the Rise, the Owl Diner)
  instead of drumming on a canopy, and each room has its own ring: the marble hall the longest, the house a library
  hush, the diner close and dry.
- **Marble.** Footsteps on the courthouse floor are heel clicks with a tail; the records room is concrete, the gallery
  boards.
- **Her court sounds like a court.** A gavel (three knocks when the court sits, one when a lead is wrong, one before
  the verdict, three to adjourn), and the public benches stir after a sustained objection and after the verdict.
- **Thursday's own music**: a clock that won't stop, a low pulse like a held breath, and now and then two notes of
  Wednesday's piano.
- **Moonlight in the Hall of Justice**: pale shafts through the tall windows onto the marble, slowly breathing, and the
  windows themselves lighter. The public benches shot was moved so the stair no longer cuts across it.

## v0.51.0 (Nov 30 2026): Thursday, her court

The trial. Wednesday's end card now goes ON TO THURSDAY.
- **Chapter 17, THE WITNESSES.** Dusk on Canal Street. Nell agrees to stand up for him and hands over her dispatch log
  (FRI. J. CALLOWAY CALLED FOR D.C. NOT ON THE BOARD. 11:47 PM). Josie, on the bridge, tells it exactly: her study,
  Mrs. Calder, the clerk, the telephone in the hall by the lilies, and the copy every signer gets the same night. Hers
  has nothing on the surety line. New leads: JOSIE'S COPY, and the conclusion WRITTEN IN AFTER SHE LEFT.
- **Chapter 18, HER COURT.** Midnight in the Hall of Justice: Mrs. Calder on the gallery as the bench, Mr. Tally on the
  stand (and taking the minutes, "which saves on clerks"), the adjusters in the public benches with their hats on their
  knees, Nell and her thermos at the back, Teddy in a grey hat as a joke, Josie in the dock.
- **Cross-examination**, a new way to play: five testimonies (THE PLEA DEAL, THE CHARGES, THE NIGHT SHE SIGNED, THE
  COPY, THE HAND). Step through the statements, PRESS one to push the witness (Josie shouts from the dock; Mrs. Calder
  keeps order), and PRESENT a lead from the week's case at the lie: the plea deal's stamp, the docket's margin, Nell's
  log two minutes after "a quarter to twelve", Josie's blank surety line, and Tally's own words on the bridge. A wrong
  lead costs a mark of CREDIBILITY; lose all five and the testimony starts again; after two misses Nell calls a hint
  from the back row. A panel at the bottom of the screen, so the court stays in view; it works with a controller, keys
  and touch, and on a phone. A reload in the middle of the trial comes back to it.
- **The verdict**: CALLOWAY, D., surety, struck ("The whole hall heard the pen"); Josie's account stands settled
  (with the burned book on Sunday, the fire's debt goes with the name); Tally lays his pen on the rail after four
  hundred and twelve years. The loan is still owed: on Friday at 11:47, one week since Halloran Alley, Mrs. Calder
  settles it herself. End card with OBJECTIONS SUSTAINED and OVERRULED.
- Also: Nell's hints for Thursday, street talk about the court, Thursday lines for Teddy and Dez's thoughts, WHO'S WHO
  notes, a notebook entry HER COURT, a night grade (oxblood), and chapters 17 and 18 in CHAPTERS.
- New test: `tests/thursday.js`; `tests/cine.js` gains the three Thursday scenes.

## v0.50.0 (Nov 30 2026): Wednesday, page nine

The second name in Mrs. Calder's book, the reveal the week has been building to, told in three places in order: the
courthouse for the evidence, Mrs. Calder for the terms, Josie for the truth. Tuesday's end card now goes ON TO
WEDNESDAY.
- **The Hall of Justice, after hours** (a new area): a marble lobby with the night desk, a clock on the back wall
  stopped at 11:47, benches for witnesses, a records room behind a cage door, and up the stair a gallery with Judge
  Pell's chambers and Dez's old office (ASST. DISTRICT ATTORNEY on the glass, his name painted out).
- **Chapter 14, THE RECORDS ROOM.** Mr. Abernethy keeps the night desk and never collected Dez's keys. In the office:
  the briefcase with brass corners Mags remembered, his last notes on the Long Night ("A HOUSE. NO ADDRESS. NO ROAD"),
  and the records key. In the cage: the plea deal, with his name in a copperplate he never wrote and RECEIVED BY HAND.
  THE HOUSE on the back, and the docket, where his forgery charges were withdrawn with no motion and no judge: SETTLED.
  SEE ACCOUNT OF CALLOWAY, J. Then the grey men come for the file, two waves and THE PROCESS SERVER ("You have been
  served, Mr. Calloway." "I've been dead. It's worse."). If Dez has met Teddy, Teddy is at the kerb and drives him to
  the foot of the Rise (on the tab, if you like).
- **Chapter 15, THE TERMS.** Mrs. Calder turns her book round: page nine, CALLOWAY, J. in a girl's hand, and under it
  CALLOWAY, D. SURETY. Her account fell due on Friday at midnight; the surety was collected thirteen minutes early, at
  11:47. The second name is his. And the hand that wrote it, on the plea deal and on page nine, is Mr. Tally's. Dez
  answers like the prosecutor he was: a contract with a forged name on it is evidence. "Then bring your evidence to my
  court, counsellor. Thursday, at midnight."
- **Chapter 16, THE TRUTH.** Josie on the lift bridge, under the streetlamp their father read his loans by: why she
  signed at sixteen, the 11:47 call, the term that made her leave ("if you ever found out, it all fell due"), and the
  list on Saturday with her own name last. Then Tally at the end of the bridge: "I write everybody's name, Mr.
  Calloway. For what it is worth, I wrote yours very carefully." The end card: to be continued, Thursday, her court.
- **The big case** gains five leads (the plea deal, the docket, the judge's door, page nine, Tally's hand) and four
  conclusions: THE POISON AND THE CURE, SHE PAID AND I STOOD BEHIND HER, THE CLERK WROTE IT, THE JUDGE WAS PAID IN
  COMPLIMENTS. The burned-book ending of Sunday changes what Mrs. Calder and Josie say.
- Also: Nell's hints for every Wednesday step; Nell at the stall with Wednesday's talk; thoughts in the courthouse, on
  the bridge and at the stall; Teddy's Wednesday line; WHO'S WHO notes for Tally, Josie and Mrs. Calder; the map
  shows the Hall of Justice; a notebook entry, PAGE NINE; a night grade (marble and brass) and Wednesday's music (a
  slow two-note piano and a knock now and then); three Wednesday chapters in CHAPTERS.
- New test: `tests/wednesday.js`. `tests/nights.js` gains three Wednesday checkpoints and `tests/cine.js` the four
  Wednesday scenes.

## v0.49.0 (Nov 30 2026): the big case, CALLOWAY, J., and every night ends on a hook

One case runs under the whole week: who is stealing souls in this city, and what Josie signed eleven years ago. Each
night Dez works it beside the night's own story, with leads in the places and people that are already there, and it
has its own entry at the top of the notebook's CASES page: every lead found, and what two leads that fit together
mean.
- **Friday**, after the afternoon's card and soup ticket: a new question for Mr. Tally (the man in the grey bowler
  isn't his: "I am a clerk. He is a collector. Same house, different floors"), a new one for Mags (the night before
  Josie left, she signed something on the Lethe's bar), Dad's tab tacked under the third stool (PAID IN FULL. J.C.),
  a clipping behind Josie's photo wall (ASST. D.A. CALLOWAY SUSPENDED), and a carbon in Voss's desk (CALLOWAY, J.:
  HELD BY THE HOUSE). Four conclusions, from SHE PAID DAD'S TAB WITH HER NAME to THE HOUSE HOLDS HER.
- **The rest of the week**: Nell's old dispatch log under her stall (the night Josie signed, she called Kestrel for
  Dez at 11:47 PM); a file in the vestry of names the chapel bought from "the House"; Mr. Abernethy, the retired
  clerk of the court, at the Owl Diner's counter on Sunday, who saw the forged plea deal carried in by a man in a grey
  hat; the visitors' book in the hall of the house on the Rise (CALLOWAY, J. SIGNED. CALLOWAY, D. SEE PAGE NINE); and
  Dad's glass on the Lethe's back shelf on Tuesday ("Paid. Both of them. Don't tell him. J."). Five more conclusions,
  ending at PAGE NINE and SHE PAID FOR BOTH OF US. The case's leads carry from Friday into the weekend.
- **Teddy knew the judge.** Once Abernethy has named him, ask Teddy: he sat at Judge Pell's retirement dinner, where the
  judge toasted "the House, that keeps its books, and keeps its friends"; Teddy asked which house, and a grey hat
  walked him to his car. Conclusion: THE JUDGE WAS THE HOUSE'S FRIEND.
- **Every night ends on a turn in the case**, the way a Coben chapter does: Friday on what happens to an account after it
  falls due, Saturday on the name Josie wrote in herself (and, if Dez read Nell's log, "I don't believe in
  coincidences. I believe in clocks"), Sunday on the road to the house, Monday on the page he didn't turn, Tuesday on
  the second name. (A night's ending can now take an extra shot from elsewhere: `SC.cineAppend`.)
- **Dez's mouth.** A wry line after a fight he wins (not every time) and one the first time a fight goes badly: the
  ex-prosecutor's version of Myron muttering. "Objection sustained."
- New test: `tests/leads.js` (Friday in full, and each later night's lead in its place).

## v0.48.0 (Nov 30 2026): SEVEN HOURS EARLIER, its own sound and movement, and two more cases

- **A new prologue, SEVEN HOURS EARLIER**, told like a Harlan Coben episode. NEW GAME opens cold on Dez's body in
  Halloran Alley at 11:47 ("The night I died, I was on time for once"), a red coat at the end of the alley, the title,
  and then FRIDAY, 4:12 PM. The afternoon is Dez alive, on his rounds, with Nell on the radio, and it teaches the game
  as it goes:
  - an envelope for Viv Castellano on Ferry Street: walking, looking, talking, and **SMART or STRAIGHT** answers;
  - a man in a grey bowler who says one sentence about Josie, the sister Dez hasn't seen in eleven years, and walks
    into Halloran Alley and is gone, leaving a card: THE ACCOUNT OF J. CALLOWAY. FALLS DUE FRIDAY, MIDNIGHT;
  - a flashback: eleven years ago, the night their father didn't come home, Josie on the Lethe's step. "I fixed it.
    Don't ask me how.";
  - corn for Old Man Pruss's pigeons, up the ladder by the hydrant: climbing, and the chapel's soup wagon;
  - three men in flat hats at the ferry landing: a fight before Dez has any powers (combo, dodge, a late dodge);
  - a soup ticket with J. CALLOWAY on the back, and the case board: SOMEBODY IS COLLECTING JOSIE;
  - Sal at the bait shack, and Nell with a cash job at three times the rate, asked for by name: the Parish Drop.
  Then Friday's own opening at 11:31, as before. Nothing is saved until it's over.
- **Thinking out loud.** Stand still somewhere that matters to Dez and he says something about it, once a night:
  his father's stool at the Lethe, the suit Ruth Okafor hemmed for his first day in court, the last ferry and Josie's
  hat, the bridge where he learned to read a contract at fourteen, the pie Dot gave him the night he passed the bar.
  Put together, they tell who he was eleven years ago: the city's sharpest young prosecutor, with a file on the Long
  Night, until a deal with his forged signature on it ended him. (Eleven places on the block and Canal Street.)

Sootborn's 3D chapters were built from an early copy of Second Chance, and carried its sounds and its animation with
them. Second Chance now has its own of both, so the two games no longer sound or move alike.

- **Sound.** All 32 effects the two games shared are new, built around the noir: a coat flapping instead of a swish,
  wet leather and the weight behind it for a blow, a shoe squeak for a dodge, a clock's tick and a bell under water for
  a late dodge, a revolver's cylinder for a lock-on, typewriter keys for the menus, two knocks on a shut door for "no",
  a coin into a pocket, a hinge and the door home, three soft piano notes for a clue, two heartbeats and a breath for
  the second chance, and footsteps with heel and sole in them.
- **Music.** The score moved from D minor to C minor and changed its chords' order; the street plays at 86 beats a
  minute and fights at 108 (they were 92 and 118); the kit is a felt kick and a brushed snare; the music comes into a
  fight fast and leaves it slowly. The stings for a deduction and for the end of a night are new tunes.
- **Movement.** Dez moves like a 1940s boxer and courier now: a bladed, upright guard that rocks hip to hip, and an
  idle with one hand in his coat pocket. The combo is a left jab, a straight right with the hips turned through, and
  a front kick off a raised knee. The dodge is a boxer's slip (dip, duck under, come up the other side) and the
  backstep a lean out of range; a fall ends in a roll over the shoulder that comes up running. Ember is an overhand
  driven down from the air; Shade is the collar up and a rising elbow; Tether is a backhand fling and a haul on the
  line with the heel dug in. The finisher grabs a collar, dips, uppercuts, and straightens the tie; getting back up is a
  fist hammered into the ground from one knee. New run, walk, knockdown and getting up. The Hollows keep their shamble.
- **Mrs. Holloway is Mrs. Calder** (Sootborn's heroine is a Holloway).
- The chapter's end card counts things its own way: PUT AWAY FOR GOOD, CLOSE SHAVES, and HIS MOUTH (how many SMART and
  STRAIGHT answers).
- **Two more cases.** Monday: **THE GOOD SON**. A FINAL NOTICE on the WASH & DRY's door, a betting slip in the gutter,
  Dutch the bookie under the el, and Gloria Petrakis's boy, who paid a debt with his mother's name. Tuesday: **THE
  ENVELOPES**. Somebody leaves money under the doors on Ferry Street, only where somebody is dead or gone; the cards say
  "with compliments", and the cologne is bay rum. It leads to Teddy Ashgrove, and what he's been buying.

## v0.47.0 (Nov 30 2026): cases, a smart mouth, and Teddy Ashgrove

- **Cases.** Small mysteries off the main road, each with somebody who has a problem, people to question, a thing to
  find, a lie to catch and a turn at the end. They have their own page in the notebook, **CASES** (and a button on
  Friday's case board).
  - **Friday: THE HORN.** Viv Castellano sells cigarettes on Ferry Street; her brother Benny, a trumpet player, hasn't
    been home since Thursday. Lou in his cab at the closed end of the street, a mouthpiece at the ferry landing, and
    Sal at the bait shack, who knows nothing about anything. Benny signed the chapel's book for soup and five dollars.
  - **Saturday and Sunday: THE CHOIR GIRL.** Hettie Bloom sells flowers under the arches; her June sings in the Long
    Night choir and hasn't been home since the hymn. An usher on his smoke break in Bell Lane, a ribbon on the coal
    chute grate, and Earl the coal man. June isn't held anywhere: she brings people up the chute at night, for J.
  - Each ends on a choice: tell the family the truth, or keep the secret you were asked to keep.
- **SMART or STRAIGHT.** Where it matters, Dez can answer with his mouth or with the plain truth. The answers are
  marked, and people take them their own way: a cab driver likes a mouth on a man, a bait seller throws him out for
  it, an usher has heard clever from the pulpit. The game counts which way Dez leans.
- **Teddy Ashgrove.** Old money from the hill, in a cream suit in the rain: six years of parcels to his door and the
  worst tips in the city. He's on Ferry Street on Friday and Tuesday and on Canal Street the rest of the week. Once
  met, a case's stubborn witness can be handed to him: a long black car, a moment by the river, an answer. It goes on
  his tab (shown on the CASES page), the people he has talked to remember him, and Nell notices.
- New test: `tests/cases.js` plays both cases by talking, with and without Teddy.

## v0.46.0 (Nov 30 2026): Nell on the radio, and a cast you can tell apart

- **Stuck? Nell comes on the radio.** After about three minutes on the same objective, Nell gives a nudge in her own
  voice. Every hint is hers now, Friday to Tuesday, including Monday's and Tuesday's objectives, which had none. Two
  minutes after that, if Dez still hasn't moved on, she says which way it is from where he's looking and roughly how
  far ("ahead and off to your left, 40 yards or so", "the way out to where you need to be", "and up"). Hints follow
  the TIPS setting.
- **Habits.** The cast do the thing they always do, every ten seconds or so, when Dez isn't right in front of them:
  Mr. Tally checks his pocket watch, Otis holds a glass up to the light, Nell puts a finger to her headset, Mother
  Mercy bows her head, Mrs. Holloway touches her collar, Walt Hask rubs the back of his neck, Dot wipes down, Ida
  counts coins, Josie folds her arms and looks away, and Len Pruitt glances at the door.
- **WHO'S WHO** in the notebook (and from the case board on Friday): a portrait of everybody Dez has spoken with and
  a line on each in his voice. Some lines change as the week goes on.
- Deacon Voss's portrait stands up straight instead of hunching out of the frame. Rosa Feld has dark hair going grey,
  worn long, so she no longer looks like Mags.
- New test: `tests/v46.js`.

## v0.45.0 (Nov 29 2026): ready to be looked at

Before the playtest, polish only, no new features:

- **Faces read better.** Every face is drawn at twice the size it was, so it holds up in a close-up. Eyes have a
  catchlight. The townsfolk's eyes now follow the line the way Dez's always did: wide with shock, hooded with anger,
  heavy when hurt, one narrowed for a smirk. A shadow under the eyes and under the lower lip, for a little depth.
- **Nothing printed over anything else.** The middle of the screen takes turns: a chapter title first, then the name
  of the place, then whatever else is said there. Tips step out of the way while a chapter title is up.
- **Quieter touch controls.** Dim at rest, up when pressed, when the power is ready, when there is something to use,
  or in a fight. On a keyboard or a controller there is no stick on screen, and the buttons are a faint legend.
- **Readable on a small phone.** Nothing under 11px; the objective, toasts, dialogue, the notebook and the captions a
  size up at landscape phone heights. The pause menu keeps to its buttons there (the controls are in How to Play),
  in three columns, so it fits without scrolling; the map always shows its BACK button.
- **Transitions.** A cinematic cuts in and out through a moment of black, so the camera never visibly swings back to
  the street. Changing area holds black a beat while the camera settles. Menus and the dialogue box ease in when they
  open; subtitles fade up.

## v0.44.0 (Nov 29 2026): CHAPTERS, for playtesting

- **CHAPTERS on the title screen:** every chapter of all five nights, open, each starting from a ready save with the
  upgrades and scrip a player would have by then: Friday's four, Saturday's dawn and the chapel, Sunday's lock and the
  loading, Monday's account, the Rise and the house, and Tuesday at the Lethe. Pick one, pick a path, and play.
- **Your own game is kept.** The first time a chapter is started, the save already on the device is put aside;
  BACK TO MY OWN GAME (in CHAPTERS) puts it back exactly and returns to the title.
- New test: `tests/chapters.js` opens every chapter through the menu from a fresh page, checks it is playable (control,
  an objective, the right place and night, the path picked), and checks the player's own save comes back byte for byte.

## v0.43.0 (Nov 29 2026): the street going on around him

- **Traffic.** Cars cross the street beyond the fence at the east end of Canal Street, headlights first, the light
  sweeping the corner. From Ferry Street and the ferry landing, the far bank's road: only the headlights, at that
  distance. From the top of the Rise, the city's traffic a long way down, crawling.
- **A cat on a bin** in Halloran Alley, under the arches, and on the crates on Canal Street: it watches him come (its
  eyes catch the light first) and leaves when he gets close, or when a fight starts.
- **Pigeons** on the pavement by the ferry landing and on Canal Street, pecking, until he comes too close or a fight
  starts, and then up all at once. They come back when he has gone.
- **Rats** along the foot of the canal railings and down the alleys: a dash, a stop, another dash, and gone if he gets
  near.
- None of it is solid or in the way; it goes with each area.

## v0.42.0 (Nov 29 2026): weight

- **Dez moves with weight.** He leans into a start, banks into a bend, plants a foot and sits back to stop, and a hard
  reversal at a run is a pivot on the planted foot rather than a snap. From standing, a big turn takes a step. Going
  up stairs and ramps he leans in and lifts his knees; coming down he leans back.
- **Heavier falls.** A heavy blow puts a man down for longer (longest after a launcher or a throw), and he lands with
  a thud and some dust, then gets up in stages: down, to a knee, to his feet. Fights are a touch easier for it.
- **Clear wind-ups.** When someone winds up, a ring closes on him across the ground and lands when the blow does:
  grey for the grey men, amber for bruisers, pale for the rest.

## v0.41.0 (Nov 29 2026): the film look

- **Each night graded like its own film stock**, the shadows leaning one way and the lights another, still close to
  black and white: Friday blue-black, Saturday ash, Saturday's dawn a grey morning, Sunday sodium-orange mist, Monday
  violet fog, Tuesday green-black rain.
- **Rim light on everyone takes the night's colour**, a little stronger than before, so people stand out from the
  dark: blue on Friday, orange in Sunday's mist, violet on Monday.
- **Grain and vignette** heavier while a cinematic plays. A new **FILM GRAIN** switch in the pause menu turns both off
  for anyone who finds them tiring.
- **Chapter titles like old film credits:** between two thin rules, with a short flicker of exposure on the way in
  (a plain fade for anyone who has asked their system for less motion).
- **The menus that are not documents** (pause, the crossing, a new run, the end of each night) are in the same dark
  glass as the cinematics now. The notebook, the map, the case board and How to Play stay paper, because they are.
- New: `tests/shots_nights.js` takes one frame from each night with Dez in it, to compare the grades.

## v0.40.0 (Nov 29 2026): the first ten minutes

Played from the title as a new player would, timed in game seconds with a reader tapping on every 2.2 s
(`tests/first_minutes.js`), and smoothed where it repeated itself or piled things on screen:

- **The opening says each thing once.** The comic page after the cold open said again what the cold open had just
  said ("My name is Dez Calloway... I don't open them"). Its four beats are now shots in the cold open itself: the
  satchel left behind the bar at the Lethe (Otis in shot), Dez running, Nell on the radio ("Parish drop by midnight,
  Dez. Don't stop for anything." "When have I ever stopped?"), and the front wheel going out from under him at 11:45.
- **The death page is the death.** Its second and third panels introduced Mr. Tally and 11:48 just before the scene
  that introduces Mr. Tally at 11:48. Now it is one panel: three shots, 11:47, Halloran Alley.
- **Less on screen at once.** "The Parish Drop" comes up while Dez gets off the road, not over the run to the alley.
  The camera tip waits until after 11:48 instead of landing on the three-second run with Nell on the radio. After
  waking, the next tip waits for the chapter title to go.
- Timeline now, tapping quickly: control on the street at 38 s, dead at 42 s, Mr. Tally at 53 s, back in hand at 78 s,
  the first fight at 83 s. At reading pace, roughly half again.
- The cold open's lines were renumbered (it has more of them); no recordings existed yet. The voice script is 107 lines.

## v0.39.0 (Nov 29 2026): the banter scenes

- **Three old friends, cut between them properly.** The first time Dez talks to each, the conversation is a cinematic,
  shot and reverse shot, with a line or two of Dez's narration and a little more back-and-forth than before:
  - **Nell at the coffee stall** (Saturday): how she greets him still depends on how Friday ended between them, and she
    has a view on whether he writes things down.
  - **Walt Hask at the Owl Diner** (Sunday): the first exchange at the counter, and the pie. His questions carry on
    as before after it.
  - **Otis behind the bar** (Tuesday): "Ask around. It's a bar. Somebody always talks."
- The voice script is 103 lines in 17 scenes.

## v0.38.0 (Nov 29 2026): the end of each night

- **Every night closes on a short cinematic before its end card:** what it cost, and a line toward tomorrow. Friday on
  the cold store floor and the Meridian roof; Saturday at Nell's stall; Sunday at Lock 4 (what Dez says depends on
  whether the book burned); Monday in Mrs. Holloway's study (and whether he took her terms); Tuesday outside the Lethe.
- **If Otis went with them, the Lethe's sign is off** from then on, the one on Ferry Street and the one down the side,
  and the light they threw on the street with them.

## v0.37.0 (Nov 29 2026): meeting the big players

- **Each of the big players gets a proper entrance:** a cinematic the first time Dez meets them, with their name up on
  the screen the way a film introduces somebody, and Dez's take on them over it.
  - **Mr. Tally, at 11:48** ("keeps the books"): seen from the wet stones, starting at his shoes.
  - **Deacon Voss** ("the wharf, the cold store, and me"): the confrontation on the cold store floor, cut shot to shot,
    before the fight. Coming back to it after a death skips straight to the short version.
  - **Mother Mercy** ("the Long Night Chapel"): down the chapel steps, and the whole exchange with her cut between the
    two of them, before the fight.
  - **Mrs. Holloway** ("holds the pen"): the study at the top of the stairs, and her, before the conversation.
- Coach tips and toasts stay out of the way while a cinematic is on.
- The voice script now has 50 lines in 9 scenes (`voices/SCRIPT.md`).

## v0.36.0 (Nov 29 2026): cinematics, and every night opens on one

- **Cinematics.** Letterboxed scenes that cut from shot to shot, with Dez talking over them: dry, first person, the
  worst week of his life told as if it happened to a friend. A caption card in the top bar names the time and place;
  subtitles sit over the bottom bar, Dez's narration in italic. Lines play on their own at reading pace; a tap moves
  on a line, BACK (or SKIP, bottom right) skips the scene. The band plays under them.
- **Every night opens on one:** Friday (the city, Ferry Street, the Lethe, Dez running, the alley he is about to die
  in, before the opening pages), Saturday (the Meridian roof at dawn, in place of the pages), Sunday (the mist on the
  canal and the dark chapel, in place of the pages), Monday (dusk at Nell's, and the fog: what it feels like depends on
  what Dez did with the book), and Tuesday (the rain back, the Lethe's sign).
- **Every line has an ID, ready for recorded voices.** `voices/SCRIPT.md` lists all 26 lines by ID, who says them and
  over which shot. Drop a recording named after its ID into `voices/`, run `tools/voices_manifest.py`, and the game
  plays it instead of the murmur, ducks the music under it and holds the shot for as long as it runs. Lines without a
  recording work as before. `tools/voices.js` writes the script out again when lines change.
- New tests: `tests/cine.js` plays each cinematic from where the game starts it and keeps a frame per shot;
  `tests/voice_line.js` drops a test recording in for one line and checks it plays and holds its shot.

## v0.35.0 (Nov 29 2026): a score that follows the night, the city's sound, and the Rise lived in

- **The band comes and goes.** On the street the walking bass, the brushes and the trumpet now play for a while after
  something happens (a chapter turning, a clue, a fight won, walking into a new place) and then leave the street to
  the rain. Fights still bring the whole band in.
- **Each night has its own quiet voice** under the rain when the band is gone: Friday and Tuesday a low note and, now
  and then, the trumpet's three notes (Tuesday adds a piano); Saturday the chapel's chords on a far-off organ; Sunday
  a vibraphone in the mist with nothing under it; Monday a clock somewhere and two low notes a semitone apart that
  never settle.
- **The grey men fight to a march:** a snare that never stops and the same two low notes under the kit.
- **The city, by where you are:** the el going over Canal Street and the arches (the clatter crossing from one side to
  the other), dogs a couple of streets off, a church bell on Saturday and Sunday, cars on the wet road, a shout and a
  laugh from the Lethe's end of Ferry Street, ship horns at the river, gusts on the Rise, boards creaking in the house,
  cups at the Owl Diner. On Monday the fog takes some of it away.
- **The Rise, lived in.** Lit windows with curtains and sills on every house face along the lanes, not only the ones
  you see first; front doors with their fanlights lit; gas lamps up each lane; a bench on the first landing. Past the
  second landing's railing there is now a real drop, the city's lights a long way down, instead of a floor.
- **The hall of the house:** the portraits in gilt frames with faces gone dark under the varnish, a table with white
  lilies, a coat stand by the door with somebody's hat still on it, an umbrella stand, ledgers stacked at the foot of
  the stair waiting to go up.
- New: `tests/survey.js` takes a grid of views round any area for finding bare corners; the audio test now measures
  every night's quiet voice against the band, and the grey men's march.

## v0.34.0 (Nov 29 2026): using the place

- **Over the rail.** Knock a man hard into a low railing with water behind it, or throw him at one, and he goes over:
  into the canal on Canal Street ("IN THE CUT!"), into the river off the ferry landing and the pier ("OVERBOARD!"),
  or off the Rise's landings into the long drop ("OVER THE EDGE!"). A moment of slow motion, the clang of the iron
  and the plunge. It counts as putting him down. Hollows, knifers, callers, ushers and the grey men can go over;
  bruisers are too heavy, and nobody's boss goes that easily. A wall is still a wall: that is a splat.
- **Slam them into the Lethe's bar** and it says so: LAST ORDERS! ON THE HOUSE! TIME, GENTLEMEN!
- **The fights that have a railing at their edge** tell you once, the first time: the grey men at Nell's stall on
  Monday, the patrol on the Rise, Friday's pier, and Tally's wagers on Canal Street and the ferry landing (whose
  rings now reach the railings).
- End cards count it: OVER THE RAIL.
- New test: `tests/edges.js` knocks a man at the canal railing, a grey man, a thrown man, a man on the pier, one on
  the Rise's second landing, one into the Lethe's bar (a splat, not overboard), and a bruiser (who stays put).

## v0.33.0 (Nov 29 2026): Monday and Tuesday, filled out

- **Monday's street at dusk.** People are out on Canal Street until the grey men come: shutting up early because of
  the fog, a man in grey who stood two hours in the post office queue to count everybody, and the courier who "only
  had till Monday". When the grey men come out of the fog, the street goes indoors.
- **Final notices (Monday, on the side).** The grey men pinned a card to three doors on Canal Street: the Owl Diner,
  Pruitt's bridge cabin, and Hask's lockhouse over the water. What each one says depends on what Dez did on Sunday.
  Take all three down and bring them to Nell for her stove: a coffee on the house (healed, second chance back). Mrs.
  Holloway has something to say about it, and so does Ferry Street on Tuesday.
- **The man at the end of the bar (Tuesday, on the side).** The ghost in the Lethe can't remember his name. It's on
  the flood board at the end of the ferry landing, under HIGH WATER, MARCH 1938. Tell him, and he drinks his drink and
  goes, and leaves a silver dollar on the bar. Leave it too late and he goes out into the rain with everyone else.
- **A wager each night.** Mr. Tally's THE ADJUSTMENT on Monday (three grey men in fifty seconds, at the mark on Canal
  Street) and LAST ORDERS on Tuesday (five of them, and they may lay a hand on you three times; he counts out loud).
- **Tally keeps a mark on the ferry landing on Tuesday,** so the night has a crossing again: upgrades, a save, a heal.
- New test: `MTX=1 node tests/playthrough.js` plays all of it with the bot.

## v0.32.0 (Nov 29 2026): every night, coming back to it

- **All five nights checked the way a player comes back to them:** a save at each of Friday's four crossings, on
  Saturday, at the Owl Diner on Sunday, and at Monday's and Tuesday's checkpoints, each reopened from CONTINUE on the
  title. Every one lands in the right place at the right time of night with an objective, and the pause menu, the map,
  the notebook (or Friday's case board) open and close there without an error. `tests/nights.js` now covers all twelve.
- **Place names keep their capitals** in objectives: the Owl Diner, Lock 4, the Shepherd, the Almoner, Ida Krupa.
- Load time, measured: building any area takes 16 to 52 ms, and drawing a dialogue portrait 25 to 40 ms, except the
  very first one, which compiles its shaders (seconds on this test machine's software renderer, a fraction of that on
  a phone's GPU). Moving that first portrait to after the title made no difference here, so it stays where it was.

## v0.31.0 (Nov 29 2026): coming back to Monday and Tuesday

- **The map knows the new places.** The Rise (and the house at the top) appears off the west end of Canal Street once
  the stair has; on Tuesday the far block is FERRY STREET, THE LETHE, not "the Meridian, across the river". The Owl
  Diner leaves the map on Monday, when its door does.
- **The notebook keeps to tonight.** Sunday's finished jobs (Mercy's book, the lock, the bridge) drop off on Monday,
  and the night's own job comes first: ON THE HOUSE, then THE ACCOUNT, then the rumours and the IOUs.
- New test: `tests/nights.js` saves at each of Monday's and Tuesday's checkpoints, comes back in through CONTINUE on the
  title screen, and opens the pause menu, the map, the notebook and the board at each.

## v0.30.0 (Nov 29 2026): Monday and Tuesday, finished properly

- **The grey men talk while they work**, low and level, never about anything but the account: "Hold still, Mr.
  Calloway." "Sign here." "Please do not struggle. It adds interest." And when they block: "Noted."
- **Somebody upstairs at a piano.** From the top of the Rise you can just hear it through the house; inside, it is the
  same few chords, slowly, as if waiting for someone. Near her desk, the scratch of her pen.
- **Tuesday's street has people on it again**, on Friday's corners: talking about the men in grey, the stair at the end
  of Canal Street, the courier on his second week of being dead, a Holloway nobody's grandfather ever saw; and, after
  closing time, about Otis, dark sign or whistling behind his bar, depending on what you did.
- **On a small phone:** the cards at the end of a night keep all their buttons on one line (TITLE used to fall off the
  bottom), and starting a conversation clears a chapter title or place name still fading on screen.
- Checked on controllers: Monday on an Xbox pad and Tuesday (standing in the door) on a PlayStation pad, start to end.

## v0.29.0 (Nov 29 2026): Tuesday, on the house

The first name in Mrs. Holloway's book. The end of Monday now says ON TO TUESDAY.

- **Back on Ferry Street, in the rain.** Tuesday night happens on Friday's block, and the Lethe's sign is on, as it
  always is. Otis is behind the bar. He knew on Friday who Mrs. Holloway would send.
- **What Otis owes.** It's a bar: somebody always talks. A man at the end of the bar who has been dead since the flood
  of thirty-eight, and whom you can see the bottles through; and under the end of the counter, Otis's tab book, ON THE
  HOUSE, thirty years of names and *one drink* by each. For thirty years Otis has poured the newly dead one last drink,
  and they have gone somewhere quieter instead of into her book. "A bar has to have a policy."
- **Closing time.** Her men come to the door at midnight. *Stand aside*, her way: Otis folds his apron, pours himself
  one, and goes out with them into the rain, and the man at the end of the bar is gone. Or *stand in the door*, your
  way: a fight in the Lethe against the grey men and THE ADJUSTER, and afterwards Mr. Tally at the bar to tell you
  that thirty-one years of drinks on the house are on your account now.
- In the notebook: ON THE HOUSE, and two new cards.
- Tests: `TUE=1` plays Tuesday from the end of Monday (`HISWAY=1` for standing in the door). The grey men standing
  about (at the Lethe's door, on the Rise) stand up straight now, like clerks, not hunched like Hollows.

## v0.28.0 (Nov 29 2026): the woman who holds the pen

Monday's second part: through the door at the top of the Rise.

- **The house.** A tall hall with a clock stopped at a quarter to twelve and a staircase up through it; at the top,
  open to the hall over a gallery rail, her study: walls of ledgers from floor to ceiling, a great desk, and the city
  in the window.
- **Mrs. Holloway**, the city's oldest creditor. The city borrowed its first stones from her, and its river, and the
  hill it says it does not have; Mother Mercy borrowed from her; Mr. Tally keeps her books. Ask her as much as you
  like (what she is, what Dez is, Josie, the men in grey, and Tally, if you put the rumours to him on Sunday); her
  answers depend on what you did with Mercy's book.
- **Her terms:** work off the debt. Collect for her, one name a night, her way or yours. Take the job or refuse it:
  she writes the answer down either way, and turns the book round to show you the first name. It is someone you know.
- **END OF MONDAY**, and Tuesday night waits at the Lethe.
- Fixes on the way: the card at the end of a night is no longer hidden under the fade to black; Greer, Holloway and
  Rise keep their capitals.
- `MON=1` now plays through the house to the end of Monday (`REFUSE=1` to turn her down); the camera sweep covers the
  house.

## v0.27.0 (Nov 29 2026): Monday, the account comes due

A third night begins. The end of Sunday now says ON TO MONDAY.

- **Dusk at Nell's stall.** Monday comes up foggy and dry, a low violet mist off the river; Canal Street's people
  have stayed indoors. Nell has had men in grey up and down the street since noon, asking after a courier (who burns
  other people's property, or who keeps his word, depending on what you did with Mercy's book).
- **The grey men.** They come out of the fog in a line to collect, and they fight like nothing before them: a plain
  blow from the front they take on the forearm (BLOCK), and it knocks Dez's string apart; they work round to his side
  and back instead of queueing in front of him; one who has just struck gives ground and lets the next one in; and
  once one is swinging, a jab will not stop him. Get round them, throw them, counter them, or hit hard (the last
  blow of a string, a slide, a drop from above, a power): those break the guard (GUARD BROKEN!).
- **The card.** The last of them drops it on the stones: *No. 1, The Rise. Midnight. Bring nothing.* There is no
  Rise in this city. At midnight, at the west end of Canal Street where there was only ever a brick wall, there is a
  stair going up.
- **The Rise**, a new place: a hill where the map says flat. A courtyard, then three lanes in switchbacks, each
  landing higher than the last, iron railings over the drop and the city a long way down, the fog thick at the
  bottom and thinning as you climb. On the second landing the grey men's patrol and THE ADJUSTER hold an iron gate;
  he has the keys, one of them labelled CALLOWAY. At the top, behind a garden fence, a house with its lights on.
- **The door.** It opens by itself. Somebody up the stairs holds the pen. Monday is to be continued.
- In the notebook: THE ACCOUNT, and a new card, THE CARD.
- Tests: `MON=1` plays Monday from the end of Sunday to the door (`GAVE=1` for the other ending of Sunday). The camera
  sweep now covers the Rise and Monday's Canal Street, and climbs ramps and stands on raised floors, which it never
  did before: Friday's block alone goes from 1085 places checked to 3217.

## v0.26.0 (Nov 29 2026): How to Play, readable everywhere

- **How to Play keeps its title and GOT IT on screen.** It used to be one tall card: on a phone held sideways GOT IT
  was three screens down with nothing to say so, and on a computer the card opened scrolled past its own title. Now
  only the panels scroll, fading out at the bottom edge while there is more; on a controller, up and down scroll them.
- **It mentions the new things:** Tally takes wagers at the crossings, and people in the street talk if you walk
  close and listen.
- The full camera and clipping sweep, after today's new people, ladder and gap in the roof's edge: every area clean
  (no lens in a wall, none too close, none hidden, none looking straight down, nobody standing inside anything).

## v0.25.0 (Nov 29 2026): the late fights push back

The opening stays gentle; the fights at the end of each night now ask more of you, on Normal and Hard (Story is
unchanged).

- **Which fights:** Friday's Meridian roof, the pigeon roof and Deacon Voss; Sunday's loading at Lock 4 and Mother
  Mercy.
- **What changes in them:** enemies hit 30% harder, have 15% more health (Voss and Mercy included), and one more of
  them may come at Dez at once.
- Measured with a bot that never dodges, on Normal: Voss now leaves it on 66 health instead of 111, and its lowest
  point of the whole game is 51 instead of 71, in the fight with Mercy. It still never needs its second chance; a
  person who fights less tidily than a bot may.

## v0.24.0 (Nov 29 2026): the same joke twice

- **Friday's ship and devil talk have their own endings.** Both nights had a pair saying the ledger man keeps the
  books for a captain whose ship never docks, answered both times with "Ships dock. That's what they're for." Friday's
  now answers that nothing has come up the river since the war. Likewise Ida's devil: on Friday it is her landlord
  she has been saying it about, for thirty years, and he did burn to death in his bed.
- Every line of dialogue and every caption was swept for doubled words, double spaces, stray emphasis marks and
  quotes, and lines repeated in two places; those two were the only unintended repeats. ("I don't open them. That's
  the whole job." comes back on purpose.)

## v0.23.0 (Nov 29 2026): no more stand-offs over a car bonnet

- **Enemies go round things.** A Hollow with a parked car (or a crate stack) between it and Dez used to stand at
  its circling distance on the far side and wait, and the fight stalled unless you walked round to it. Now an enemy
  only counts itself close when nothing solid is in the way; otherwise it heads for Dez and, finding something in
  front of it, goes round by whichever side is clearer until the way is open. This is what stalled the Brother Cask
  fight in one bot run, behind the white car at the west end of Ferry Street.
- **Tally's wagers read properly in the objective line**: "Tally's wager: The Quick and the Dead · 41 s · no power".
- **Number keys pick any reply**, 1 to 9 (they stopped at 4, and putting the rumours to Tally offers up to eight).
- New tests: `tests/pathing.js` (enemies getting round a car and a crate stack), and `WANDER=1` for the playthrough,
  which walks a Saturday twice round Canal Street and the market and counts what it overhears.

## v0.22.0 (Nov 29 2026): fits on a small phone

- **The crossing fits on a small phone held sideways.** Since the WAGERS button came in, at 568×320 the buttons to
  change path and to GO ON had fallen off the bottom of the card, and you had to scroll the card to find the way out.
  On short screens it now drops the subtitle, tightens the rows, and puts all four buttons on one line.
- **The notebook's CLOSE stays on screen** on a phone held sideways; the lists inside scroll instead. (This one was
  older than today.)
- New test: `tests/phone_ui.js` opens the crossing, Tally's wagers, the conversation with all seven rumours, the
  notebook and a long note at 740×360 and 568×320, photographs them, and fails if anything runs off the screen or a
  card has to scroll.

## v0.21.0 (Nov 29 2026): fixes and polish

- **LOOK / TALK pressed in mid-air now works.** A press made while hopping down off something (a crate, a kerb, a
  car) used to be forgotten if Dez was in the air for more than a sixth of a second; it is now kept for a third of a
  second, long enough to land and act on it. This was behind the controller test's occasional miss at Otis's door:
  the bot pressed TALK as it ran off the crate stack beside him. Three runs in a row now pass where about half failed.
- **Rumours sooner on Friday.** The pairs on Ferry Street get to the talk about Tally's employer on the second visit
  instead of late in the night: names in the rain by the Lethe, the captain by the pier, the devil across the street.
- **A chapter title no longer shows through the notebook** or any other menu opened while it is on screen.
- The test bot now waits for a press to take effect before deciding it did nothing, and says what was in reach.

## v0.20.0 (Nov 29 2026): the sound of the street

The streets were full of people talking and doors with music behind them, and you could only read it. Now you can hear it.

- **Voices.** When townsfolk talk, you hear them under the caption: not words, a voice going up and down, from where
  the speaker stands, quieter the further off. Every one of them has their own pitch; Dez, answering, is the lowest.
- **Music through the walls.** Walk past the Lethe on Friday and you hear its trio through the front door (and
  Otis's side door), muffled, and from the side it is on. At the weekend, the Owl Diner has a radio on, thin and boxy;
  and on Saturday, until the crypt, the hymn comes through the chapel's front door on Canal Street and the vestry door
  in Bell Lane. It plays in time and in key with the street's own music, and gives way to it in a fight.
- **The rain lands on things.** Single drops close by, left and right; under an awning, an arch or a fire escape, a
  heavier drum on whatever is overhead.
- **Sunday is dry.** The rain stopped on Sunday and now the sound of it does too; a wind comes and goes instead.
- The offline audio test renders the three kinds of music through a wall, the voices and the wind, and checks them.

## v0.19.0 (Nov 29 2026): who does Mr. Tally work for?

The rumours about Tally's employer are now a thread you can follow, across both nights.

- **Seven things the street says.** He writes down names in the rain; a bank without a door; a judge who hangs
  people in his sleep; a ship's captain whose ship never docks; the devil; a woman up a hill the city hasn't got;
  nobody. Each is heard in the townsfolk's talk (three on Friday, the rest at the weekend, two only on Sunday), and
  the first time Dez hears one it is noted: *WHO DOES TALLY WORK FOR?* and how many of the seven he has.
- **Friday's carry over.** What Dez heard on Friday is still in his head on Saturday, as Nell's mood and Ruth are.
- **The notebook** has a new card, WHO DOES TALLY WORK FOR?, with everything heard so far, in quotes.
- **Put it to his face.** On Sunday, with three or more, ASK TALLY at a mark lets Dez lay them out one at a time.
  Tally answers each with something that is almost true. One of them he does not like hearing, and it shows; heard
  all seven, and he gives Dez an eighth. He pays 10 scrip a rumour for the entertainment. It solves nothing.
- New test: `tests/rumours.js` hears Friday's three, follows them into Saturday, checks the notebook, and plays the
  whole conversation on Sunday.

## v0.18.0 (Nov 29 2026): Friday's street

Friday night gets the same life the weekend has.

- **The dead courier, overheard.** Four pairs of night people stand out in the rain: by the Lethe's front door, two
  along Ferry Street, and in the wharf yard once it is quiet. They heard the shots behind the Lethe, and they are
  talking about Dez Calloway, who is dead, while he walks past them. 21 conversations; walk away and come back and a
  pair has something new to say, following the night: the blood in the alley, his gutted bicycle, the lit ferry
  landing, Voss's refrigerated trucks, the woman in red on the Meridian roof, Ruth's light coming on. Now and then Dez
  answers, and they turn round. The living breathe out steam in the cold. Dez still does not.
- **Mr. Tally's Friday book.** At the ferry landing mark (and on the cold store roof, before you go through the
  skylight) the crossing has WAGERS: *A Steady Hand* (five Hollows, no power, 30 scrip), *The Quick and the Dead*
  (five, in forty-five seconds, 45), and *Double or Nothing* (two waves in ninety seconds, keeping your second
  chance: a level of an upgrade, free). Won wagers can be played again for less.
- **Brother Cask's collectors.** Once Dez is out on Ferry Street, one of Deacon Voss's collectors and his crew hold
  the dead end at the west of the street, round the fire drum. Walk up and it is a two-wave fight; Brother Cask
  comes in the second. Beat them for 50 scrip, and the fire escape they kept pulled up comes down: a new ladder from
  Ferry Street straight up to the west roofs, the quick way to Ruth's.
- Names like Brother Cask, Big Saul and Bell Lane now keep their capitals in the objective line.
- New test: `FEXTRAS=1 node tests/playthrough.js` plays Friday's wagers, walks the street twice, clears Cask's crew
  and climbs the fire escape; `tests/street.js` also checks Friday's pairs.

## v0.17.0 (Nov 29 2026): the street talks

The weekend's streets have people in them who talk to each other, and what they talk about follows what has happened.

- **Overheard talk.** Six pairs of townsfolk stand about the weekend: three on Canal Street, two in the market, one
  in Bell Lane. Walk near and you hear them, a line at a time over whoever is speaking, in a quieter caption than a
  Hollow's shout. One conversation per pair each time you come into the area; 29 in all, each heard once.
- **The street remembers.** Which conversation a pair is having depends on the night and on what Dez has done: the
  soup and the singing on Saturday; the singing stopping early, and someone spotting the courier, after the crypt;
  Abe's hat once Rosa has it, Tommy Rourke home for supper, Nicky Lark bragging that getting caught is good for
  business, Big Saul in hospital telling everyone it was six men; the dry lock and Pruitt on his bridge on Sunday;
  and after the end, brothers home off the barges, the chapel boarded up, and the book, burned or given.
  Now and then Dez answers.
- **Who does Mr. Tally work for?** Everyone has an answer and no two agree: a bank without a door, a judge who hangs
  people in his sleep, a captain whose ship never docks, the devil, a woman up a hill the city doesn't have, nobody.
- Captions for anyone off screen now sit at the edge of the screen instead of disappearing; and leaving an area
  drops whatever is left of a conversation there.
- New test: `tests/street.js` walks up to every pair at four points in the weekend and checks each says something
  new and stands clear of walls and of other people.

## v0.16.0 (Nov 29 2026): things to do on the side, Saturday and Sunday

Three optional challenges for the weekend. None of them is needed to finish the story.

- **Mr. Tally's wagers.** At the marks on Canal Street and in Bell Lane, the crossing has a new WAGERS button.
  Tally names the terms and stands by with his watch; he pays if you meet them. Each opens the next:
  - *A Clean Sheet:* four Hollows, and you are not to be touched. 40 scrip.
  - *Against the Clock:* six, with a lantern man and a bruiser, in fifty seconds. 60 scrip.
  - *The Long Odds:* three waves in two minutes without spending your second chance. A level of an upgrade, free.
  Lose, and he closes the book and the Hollows go back into the ink. Won wagers can be played again for less.
- **The Bell Lane gang.** After Saturday's work is done, and all Sunday, a crew holds Bell Lane round a fire drum.
  Walk up and it is a two-wave fight; the second wave brings their boss, Big Saul. Clearing it pays 60 scrip and
  gives you the key to THE PASSAGE: a door from Bell Lane round the back of the chapel to Canal Street, both ways.
- **The pickpocket.** After the crypt on Saturday, and on Sunday, a kid at the coat stall in the market lifts up to
  30 scrip and runs for Bell Lane. Catch him (any hit will do, the slide is good for it) and he gives it back, with
  15 for the trouble and a lead: men in grey coats and bowler hats pay him a dollar a night to watch for a courier
  in a scarf. A new thing to know, and a new pin on the board with Tally. If he gets away, he is back in the market
  later, somewhere else.
- The notebook has a new card, ON THE SIDE, once you have come across any of them.
- The test bot plays all three (`EXTRAS=1`).

## v0.15.0 (Nov 29 2026): one game

Second Chance is one game, told in nights, and plays as one.

- **One title screen:** SECOND CHANCE, with Start (or Continue and New Game) and How to Play. No more Part One and
  Part Two buttons.
- **No break between nights:** the end of Friday says END OF FRIDAY and ON TO SATURDAY, and Saturday's dawn on the
  Meridian roof follows on the same page, with no reload and no menu, Dez carrying his path, Tally's upgrades, his
  scrip and how things stand with Nell. Saturday's end goes on to Sunday as before; Sunday's end says END OF SUNDAY,
  to be continued.
- **One save, as far as you can tell:** Continue goes back to whichever night you were in; New Game starts Friday and
  clears the weekend. Saves from before this version carry on where they were.
- **Chapters numbered straight through,** with the day over each: Friday 1 to 4, Saturday 5 and 6, Sunday 7 to 9.
- **Built to grow:** the nights are a list (`SC.ACTS` in `main.js`), each night a story script with its own people
  and save, handing over to the next in place. Each night's script only hears its own events, so Friday's Voss code
  cannot answer Sunday's Mother Mercy. A new night is one more script and one more entry.
- The test bot can play the whole game in one sitting (`FULL=1`).

## v0.14.0 (Nov 29 2026): running, new moves, wet streets, and the camera checked everywhere

Both parts.

**Running and climbing** (no new buttons: it all happens by running at things)
- Run flat out for a second and Dez sprints.
- Run at anything low (a railing, a crate, a desk, the diner counter, a dumpster) and he vaults it, if there is
  floor on the other side. Never over the canal railing or into the river.
- Keep pushing at anything up to head height that has room on top (a crate stack, a car roof, a loading platform)
  and he pulls himself up. Not during a fight, so nobody gets stranded below.
- A long drop taken at a run is rolled out of.

**Fighting**
- **Slide:** dodge while sprinting and he slides in feet first, sweeping Hollows off their feet. Swept ones stay
  down longer than ones knocked over. Attack straight out of it for the rising elbow.
- **Stomp:** attack near a Hollow lying on the ground (with nobody standing closer) and he stomps; a Hollow being
  stomped is pinned until the heel comes down.
- **Spin kick:** with two or more close round him, the kick that ends the string becomes a spin kick that hits
  all round.
- **Vault kick:** attack while vaulting and he comes off the top into the flying knee.
- **Drop attack:** up on a crate, a car or a platform with a Hollow below, attack and he drops onto it with a
  ground slam. (The test bot found the need: it climbed a stack before Voss came, and neither could reach the other.)
- No climbing with enemies about, in a fight or not.
- A tip the first time each comes up; How to Play has them.

**The picture**
- Wet streets: every lamp is laid on the wet ground in a long broken streak toward the eye, as a wet road shows
  a street light. Only out in the open, never indoors or over water; dimmer on Sunday after the rain, faint at dawn.
- Everybody has a soft shadow under their feet, so they stand on the ground even where no lamp casts a shadow.
- Sparks go up off every fire drum. A low mist drifts over the canal, thicker on Sunday.
- The rain no longer splashes on the ground on Sunday, after it has stopped, or at dawn.
- The market under the arches is lit a little better.

**The camera, checked everywhere** (a new test, `tests/sweep.js`, walks every place you can stand in every area of
both parts and looks from four sides). What it found, fixed:
- The camera no longer climbs to look straight down on Dez when there is a wall behind him; it stops at a steep
  angle and steps sideways instead. (376 views were nearly top-down; none now.)
- The diner's front windows let the camera out of the room.
- From above, awnings, fire escapes, the bus shelter, the coffee stall's roof and the market's vault could hide Dez
  completely; the forklift's cab and the warehouse gallery's edge let the camera through. All now keep it out.
- Nothing solid hides Dez anywhere, the lens is never inside anything and never nearer than arm's length.

## v0.13.0 (Nov 28 2026): Part Two brought up to Part One's finish

Part Two had the story but not the finish Part One has. Now it does.

- **What I know is a pin-board again.** The notebook's second page is a case board like Part One's: every clue
  is a card with a picture (the parcel, Josie's note, the shipping order, the list with her name written in red,
  the crates, the hats, the envelopes, the faces). Pin two that belong together: four deductions and five extra
  ones, +10 scrip each, with string between the cards. A nudge tells you when two things are ready to pin.
- **Echoes in Part Two.** Two places remember, as the alley and the office did in Part One: in the crypt, Mother
  Mercy writing Josie's name onto the list herself ("Put her at the end of the line, where I can watch her walk"),
  and on Sunday, the bridge cabin the night before, an usher handing Pruitt his envelope.
- **Nudges when stuck.** Stay on the same objective for a while and Nell or Dez says where to go, once, for every
  step of Saturday and Sunday (as in Part One; off with tips).
- **Coaching for a new player.** Starting with Part Two, without Part One behind you: first steps on the roof
  (move, look), how to talk to people, and the basics of the fight in the crypt. Callouts point at the notebook,
  the objective, your second chance, scrip and the pause menu the first time each matters.
- **The mark sharpens.** Four things known raises your power to its second rank, as three clues do in Part One.
- **Dez talks in a fight again:** finishers, a lantern put out, a second chance spent.
- **Five chapters:** By Hand, The Hymn, The Lock, The Loading, Foreclosure.
- **The end cards** show the fight numbers Part One does (finishers, late dodges, deductions, second chances), set
  two to a row so they fit a phone held sideways.

## v0.12.0 (Nov 28 2026): Part Two, Sunday, and the end of The Long Night

Part Two is finished: Saturday now goes on into Sunday, and Sunday ends the part.

**The tie-ins**
- The end of Part One's ON TO PART TWO now goes straight into a new Part Two game (after the difficulty card),
  instead of stopping at Part Two's title, unless there is already a Part Two game on this device to go back to.
- Saturday's end card has ON TO SUNDAY. Or keep walking and finish what is left; Nell, at the stall, will start
  Sunday when you are ready. What is not done on Saturday stays undone.
- Saturday carries into Sunday: Tommy's tip about the bridge man is proof enough for Pruitt; if Tommy went home he
  is not in the line at the lock (and the Almoner reads his name to nobody); Rosa, given her husband's hat back,
  comes to the lock and finds him afterwards; the list from the crypt is what moves Hask. Part One's last page
  ("I'm counting on it") is answered by Josie in the diner. How you left things with Nell in Part One changes her
  last words.

**Sunday**
- 9:10 PM. The rain has stopped; a mist has come up off the canal instead (a new time of day: dry, misty, no
  thunder). The chapel is dark. Mercy has moved her congregation down to the water.
- A new area: **the Owl Diner** on the south bank. A counter with seven stools, three booths, a jukebox, Dot
  behind the counter. Walt Hask the lock-keeper at the counter; Len Pruitt, who works the lift bridge, in a booth.
- Three jobs, in any order:
  - **The lock.** Show Hask the list (his son is on it), take the paddle key from behind the lockhouse door, and
    wind the paddles at Lock 4. The pound runs out and the barge SHEPHERD settles in the mud, and stays there.
  - **The bridge.** Find proof of Pruitt's arrangement (the envelopes in the bridge cabin, or Tommy's word) and
    tell him the bridge stays down.
  - **Josie.** After the first job, a note signed J.: the back booth. The book is not a list but a deed: whoever
    holds it holds the sixty. Burn it, and they belong to nobody.
- **The loading at Lock 4, 10:50.** The sixty in a line to the plank, the Almoner reading their names. Dez stops
  him at "Calloway, J." He runs with the book: catch him, or Josie trips him at the lockhouse corner. Then
  Mercy's men out of the mist, one wave fewer for each of the lock and the bridge you dealt with.
- **Mother Mercy**, a boss of her own, with her own adds ("UP, MY LAMBS"). Then Mr. Tally and two men in grey
  come for her, and for the book. Give it to him (the account stays in good standing) or burn it (in arrears).
- Afterwards: the hold opened, Nell and the Kestrel couriers walking the sixty home, Rosa and Abe, Hask and his
  boy, and Josie and Dez on the lock gate. END OF PART TWO, with what you chose and how.

**Under the hood**
- Bosses are a kind of enemy now (`boss: true` in `SC.KINDS`), not Deacon Voss by name, so Mercy fights with the
  same rules (armour, the finisher, a second phase with adds). The Almoner is a runner like Part One's lookout.
- Canal Street's pound and barge are built to move (`W.AREAS.canal.drain(k)`).
- New people: Pruitt, Dot, Davey Hask, Abe Feld, and Tally's grey adjusters.
- The test bot plays Sunday too: `P2=1` is now Saturday and Sunday; `SUN=1` is Sunday alone, from the end of a
  Saturday without Tommy (so Pruitt needs the cabin), and `BURN=1` burns the book.

## v0.11.0 (Nov 28 2026): Part Two, The Long Night (first pass: Saturday)

Part Two is a different kind of game from Part One: fewer fights, more of the city. It is played in areas, each one
built when you walk into it and taken down when you leave, the way the old adventure games swap rooms at a door.

**Getting there**
- The title screen of Part One has PART TWO: THE LONG NIGHT, and the end of Part One has ON TO PART TWO. Part Two's
  title has the way back. The game remembers which part you last played on this device.
- If you finished Part One on this device, your path, Tally's upgrades and your scrip come with you, and how you
  left things with Nell changes how she greets you. If not, you choose a path at the start.

**The story, Saturday**
- Dawn on the Meridian roof, in grey morning light: Mr. Tally comes to close the account and changes the terms
  instead. Bring him Mother Mercy's ledger by Sunday midnight. Nell rings: somebody booked a job on Kestrel's line
  at four this morning, for Dez by name, booked by "J."
- Canal Street, 9:40 PM. Nell on screen for the first time, at the coffee stall under the el, with the parcel and
  a notebook. The parcel is for the Almoner of the Long Night Chapel, by hand, after the hymn.
- The front door's usher sends you round the side. The vestry door in Bell Lane, behind the market under the
  arches, wants a word. Ida the pawnbroker will sell it to you, or tell you who to follow to hear it.
- Follow Tommy Rourke (Mags's nephew) through the market to the door without being seen. He turns round at
  stalls; if you are close, in front of him and in the open, a mark over his head fills, and he bolts back.
- Inside, the parcel was never for the Almoner. In the crypt: sixty crates with air holes, a shipping order for
  Sunday night (a barge from Lock 4, the lift bridge raised "by arrangement"), and a list of sixty names. The last
  one is written in by hand: J. Calloway.
- Then the singing upstairs stops and the ushers come down. Ushers carry lanterns; every Hollow in a lantern's
  light is harder to put down and hits harder. Put the lanterns out first.
- Out by the coal chute, and back to Nell. End of Saturday. You can keep walking to finish what is left.

**Side jobs**
- Abe's hat: Rosa Feld, in the soup line, wants her husband's hat back from inside the chapel.
- The Rourke boy: talk Tommy into going home, with proof from the crypt. He tells you who is paid to raise the bridge.
- Tally's IOUs: nine, across the areas.

**New in the game**
- Areas: Canal Street (the canal, a lift bridge, Lock 4 and the keeper's house, the barge, the el overhead, the
  chapel front with its soup line), Under the Arches (the market in the el's viaduct, and Bell Lane behind it),
  the Long Night Chapel (the vestry, the nave through a grille, the crypt), and Part One's block at dawn.
- The notebook (NOTES, or the board button): jobs with their steps, and what Dez knows. What he knows opens
  replies in conversation.
- An area map from the pause menu or the map button.
- A time of day: dawn, as well as night.
- New people: Nell in person, Ida Krupa, Rosa Feld, Tommy Rourke, Brother Cole, the Almoner, the ushers, Joe at the
  coffee stall, a soup line and a congregation. Each has a face drawn for them.
- Music for the chapel: an organ and voices through the wall.

**Fixed along the way**
- The edge of the world was hard-coded to Part One's block, so in other places Dez stopped at an invisible line.
  Each area has its own edge now.

**Tests**
- `P2=1 node tests/playthrough.js ember` plays all of Saturday: the dawn, Nell, the front door, Rosa, the knock,
  Ida, the tail, the vestry, the hats, the parcel, the crypt, the fight, the chute, Tommy, Rosa again, Nell. With
  `PAD=1` or `PAD=ps` it does it on a controller.
- `HASH=part2` on `tests/shot.js` opens the page in Part Two.

## v0.10.0 (Nov 28 2026): a different night, and a noir picture

Sootborn's High Docks level was built on the first build of this slice, and until now the two shared a spine:
the same alley, street, gate, yard, breaker, warehouse, office key, roof door, plank and rooftop boss, at the same
coordinates. This version takes Second Chance somewhere else.

**The mission runs the other way**
- The Hollows' van is backed across the mouth of Halloran Alley when Dez wakes: that was how they meant to carry
  him out. The way off the alley is Otis's side door, through the Lethe, and out of a new front door on Ferry Street.
- There is no street brawl. A lookout by the landing sees him come out and runs for a ladder to the roofs to show
  a lamp. Catch him and the landing is caught asleep (one wave). Lose him and they are ready (two).
- The ferry landing is on the main line now: the pier fight, and a strongbox whose manifest says the freight goes
  in from the river side.
- New ground: the quay north from the landing, and Salt Lane, a slot cut through the east sheds into the wharf yard.
  His satchel, and Josie's photograph, are dumped in the lane.
- The wharf's street gate is chained on the inside. After the yard fight it can be unchained, as a short cut.
- The cold store has no way in from the yard. The woman in the red coat is on the Meridian's parapet, over a ladder.
  Up it is Josie's room, and a new hatch ladder from her room to the Meridian roof.
- The roofs are crossed downward: a two-wave fight on the Meridian roof, the scaffold down to the pigeon roof,
  the plank to the cold store roof. Through the glass, a staged look down at Voss counting envelopes under a lamp.
- In through the office skylight. The ledger and the docket are read with him standing below.
- Voss is fought on the cold store floor, among the racks. Halfway down he shoots out the lamps and whistles up
  two more; a breaker by the shutter puts the light back and catches him flat-footed.
- Gone: the yard key, the gate code, the breaker-and-shutter cutscene, the roof key, the two-wave street fight,
  the warehouse clearance, the rooftop boss.
- Crossings are in new places: the alley, the landing, Salt Lane, the cold store roof.
- Mr. Tally will answer questions once the photograph is found (it used to need the ledger).

**Names: the nines are gone**
- Pier 9 Freight is Gantry Wharf. Warehouse 9 is the cold store. Ninth Street Couriers is Kestrel Couriers.
- Mercy's quota is sixty, not forty (Sootborn has a forty of its own). Chapters two and three are NO SERVICE and
  THE WINDOW.
- "Roof key taken. The back stairs go up." was word for word in both games. It is not in this one any more.

**The picture: noir, not comic**
- No ink outlines, no halftone dots, no words jumping out of punches, no caption boxes.
- Light does the drawing: a soft two-tone falloff under a cold moon, pools from street lamps, neon and lit windows
  that light whoever stands near them (the eight nearest of about forty), and each lamp's glint on the wet ground.
- The frame is graded like film: close to black and white, with the true reds and ambers kept (the scarf, a red
  coat, a neon sign, a fire, a drum of lamp oil) and anything that is itself a light. Bright things bloom into the
  rain. Grain and a vignette over all of it.
- Thicker murk in the distance, finer and heavier rain, weathered walls with rain streaks instead of pen hatching,
  blinds in the lit windows.
- The screen furniture is black glass, thin rules and cold type. Narration and objectives are set in sentence
  case; story pages are photographs with typed captions; menus are case-file paper.

**The city beyond the map**
- A low cloud ceiling lit from underneath, the moon behind it.
- Three ranks of buildings fading into the haze, with runs of lit windows, tanks, masts and red lamps.
- A suspension bridge over the river, searchlights working the cloud, and an elevated train that goes by to
  the north-west.

**Fixed along the way**
- Nell's "you look stuck" nudge could arrive over an open menu and take the controller's cursor with it.
- A boss waiting for his cue no longer counts as a fight (it kept the case board shut and the fight music on).

**Tests**
- The bot plays the new route start to finish. New: `HALL=n` (the fight with Voss, n times), `BOARD=1` (the case
  board by controller), `tests/steps_look.js` (one frame from each part of the map). `WH=n` is gone with the fight
  it tested. Saves from v0.9 are not carried over: the night is a different shape.

## v0.9.0 (Nov 28 2026): the opening, a controller in your hands, a camera that stays outside

**The opening, rebuilt**
- A first page that says who you are: Dez Calloway, courier, a satchel picked up at the Lethe at 11:40, Nell on the
  night desk, a bike that goes out from under him at 11:45.
- Then you play the last two minutes of his life. Up off Ferry Street with Hollows closing from both ends, into
  the only alley, with Nell in your ear working out too late that it is a dead end. It teaches moving and looking.
- The shooting is staged in the alley: a black shape steps out at the far wall, an arm comes up, three shots,
  counted. He never sees the face. The shape takes the satchel.
- The death page is reshot from the ground, under the NO WAY OUT sign. The wake happens where he fell.
- The crossing mark and the second-chance tag stay hidden until he has them. The alley echo's ghost carries the
  satchel. Skip the opening from the pause menu.

**Controller: a full pass, played start to finish on a simulated pad**
- Before this, a controller (or a keyboard alone) could not start the game: no menu took anything but a tap or a
  click. Now every menu, reply, the path card, Tally's shop, the case board and the map take the d-pad or stick,
  with a cursor you can see. Bottom button chooses, right button goes back. Arrows, Enter and Esc do the same.
- The game notices what is in your hands (touch, keys or pad) the moment you use it, and every prompt, coaching
  line, the how-to page, the pause screen's control list and the on-screen buttons change to match. Xbox,
  PlayStation and Nintendo button names, picked from the controller's own id.
- Sticks: a round dead zone, a curve on the camera stick, the camera speed setting now applies, and up/down can
  be flipped.
- More on the pad: left trigger dodges, right trigger attacks, View opens the case board, d-pad up the map, click
  the left stick to bring the camera behind you. Locked on, flick the right stick or use the d-pad for the next one.
- Rumble for hits given and taken, finishers, a second chance, hard landings. It can be turned off.
- A message when a controller connects; the game pauses if it drops out.
- A stick still pushed over from walking no longer drags a menu cursor around when a conversation opens.
- Browsers will not start sound from a controller alone. The game now says so once, so nobody sits in silence
  wondering.
- Push the stick gently and he walks.

**The camera stays out of the walls**
- Rebuilt how it handles walls: it feels along five lines the size of the picture's edges, rides up a wall or steps
  aside when boxed in, and is walked back out if anything still puts it in one. Staged shots get the same check.
- Measured: standing Dez at 103 places and swinging the camera right round at three heights, the lens was inside
  something solid in 144 frames out of 25,956 before, and in none after; close enough to cut the picture in
  1,350 before and 101 after.

**Fighting**
- The string is four hits now: jab, cross, a hook to the body, the kick. PAST DUE still adds the leap.
- Attack out of a full run for a flying knee. Attack coming out of a dodge for a rising elbow that lifts them.
- Hollows fold round a body blow, fall on their faces when hit from behind, and go up in the air off the elbow.
- A Hollow sometimes swings twice (never on Story). A Bruiser with room to run puts its head down and charges.
- While they wait their turn they claw the air, turn the knife over, slap the pipe into a palm.
- Dez kicks back up onto his feet. He stands to talk and to read a wall, and only kneels for things on the ground.

**Sound**
- A short room on everything, so a punch in an alley sounds like it happened in one. Sounds are placed left and
  right of the camera and fade with distance.
- Rain that never stops and the hum of a city, both muffled indoors. Sirens, a ship's horn, a train, a drip.
- Feet sound different on wet street, boards, metal, gravel and the warehouse floor.
- A separate sound for each kind of blow, never quite the same twice. Breath on an effort, a grunt on a hit, the
  Hollows moaning through their masks.
- A score in D minor that changes with what is happening: a walking bass and brushes on the street, a kit and a
  riff in a fight, more of both for Voss, a pulse and a held string in the opening chase, a trio in the bar. Short
  phrases for a chapter card, a deduction and a death.

**For checking the work**
- `PAD=1 node tests/playthrough.js` plays the whole slice through a simulated controller and fails if the cursor
  cannot reach anything. `tests/steps_cam.js` is the camera stress test. `tests/steps_audio.js` renders every
  sound and every kind of music offline and checks for silence, clipping and bad numbers.

## v0.8.0 (Nov 28 2026): a body that moves

**One new skeleton for everybody**
- 38 joints, up from 24, shared by all fourteen characters. New: a second spine joint, collar bones, fingers and a
  thumb on each hand, toes, a second link in each coat tail and robe panel, a hair joint and a forelock joint.
- Arms, legs, trunk and neck are single skins that bend at the elbow, knee, waist and shoulder, in place of stacked
  boxes. Hands have a palm, fingers and a thumb. Boots have a toe that flexes and a sole.
- Poses only name the joints they care about. The rest are worked out: collar bones from the upper arms, fists from
  how hard the arm is working, toes from the foot, second links from the first. All 60 older poses still work.

**Movement layered on top of every pose**
- Looking: the head leads, then the neck and chest. Dez looks at who he is fighting, or at the nearest thing he
  could use. Otis, Mags, Ruth and Mr. Tally watch him walk past. The Hollows keep their eyes on him.
- Leaning: the body banks into a turn and tips with a start or a stop.
- Cloth and hair: coat tails, robes, scarf, hair and forelock lag behind every start, stop and turn, on springs.
- Landing: the knees give when anyone drops from a height, and after a dodge.
- Blinking, for everyone with eyes.

**Moving in every direction**
- Locked on, Dez squares up to the target and moves around it: strafing either way, backpedalling, fists up. Off
  the lock he runs as before, with his hands half up when a fight is on.
- The Hollows sidestep round the ring and back away with their faces to you, where they used to slide.
- Flinches go the way the blow pushed: from the front, from behind, from either side, for Dez and the Hollows.

**New things to see**
- Left alone, Dez looks at his marked arm and flexes the fingers, turns his collar up, wipes the rain off his face.
  A shrug with his one-liners. He reaches a hand out to a clue. Voss touches his hat brim when he talks.
- Fists close on a punch and open on a throw. Wrists cock and snap on the Hollows' swings.

**Picture**
- A cool rim of light on every character, so they stand out from the dark.
- Puddles on the alley, Ferry Street, the yard and the west roof. A ring where each raindrop lands, and under
  Dez's feet when he runs in the open.
- Lightning now and then, with thunder; and once on cue, when the woman in red shows herself.
- Otis breathes out steam in the cold. Dez does not.

**Story**
- Everybody but Mr. Tally now talks in contractions in the game, word for word with Chapter One, so one script
  serves the prose and any voice recording. Mr. Tally still never uses them.
- Nell's first call comes while you find your feet, before the casings, as it does in the chapter.
- The clue counter read "/14"; there are fifteen. It is counted from the board now.

**Fixes (both older than this version, found by this round of test runs)**
- Shadowstep could come up on the far side of a railing: its wall check could not see railings. From there the
  game put Dez back on the quay outside the pier fence, with no way in, and the fight could not be finished. It
  now treats railings as walls and never picks a spot over the river.
- On a slow frame (30 a second) a Shade dodge could pass clean through a railing. Fast movement is now taken in
  short steps; the counter dash, the Ember leap and the step into a finisher walk their path the same way.
- Nobody can be put in the river: a step that lands over the water is taken back.

**For checking the work**
- `tests/steps_poses.js` and `tests/steps_cast.js` draw any character in any pose on a plain backdrop;
  `tests/steps_rig.js` puts every pose on every character and looks for bad numbers.

## v0.7.0 (Nov 28 2026): new players, and the Meridian's top floor

**Onboarding**
- How to play (title and pause), eight panels.
- A card before a new game: Story, Normal or Hard in plain words; tips and coaching on or off.
- Coached first steps (move, look, the clue, the mark) and a coached first fight (combo; a slow, flashing wind-up to
  dodge, with time slowed; the power). The button to press pulses on a phone. Every step moves on by itself.
- Pointers at the power bar, second chance, scrip, case board, objective and pause button, the first time each
  matters. Short coaching for the first finisher, throw and counter.
- A nudge from Dez or Nell when stuck on one objective for over a minute, once per objective.
- Radio calls and pointers wait until a fight and the coaching are over.

**World**
- Josie's room on the Meridian's top floor, up a ladder from the Pier 9 yard: the arched window over the river, her
  chair, her radio tuned to Dez's dispatch, her wall of forty names. A third echo, a clue, an IOU (eleven in all),
  an extra deduction. Fourteen clues.
- The teal block beside the Meridian is now two storeys, so the river shows from the top floor.
- The Cut is dressed: a fire barrel, a chained service door, a stencil, a cart, a mattress.

**Fixes**
- A floating crate on the boardwalk could box a player in; the crates are stacked in the corner now.

## v0.6.0 (Nov 28 2026): more of the block

**New places**
- The Lethe: a bar room and a back room carved out of the west tenement's ground floor, entered by the side door.
  Counter, back bar, stools, booths, pool table, jukebox, photo wall, a safe. Indoor music.
- Ferry Landing: the east end of Ferry Street opens onto the river. Boardwalk, ticket booth, bait shack, crane,
  benches, lamps, a moored tug that rides the swell, and a railed pier.
- Ferry Street shopfronts: diner, pawn shop, pharmacy, the Lethe's windows, Ruth's boarded-up shop.

**New things to do**
- Mags, a new regular at the Lethe, with four topics.
- The jukebox, the photo wall (a clue), Otis's safe (30 scrip), Ruth's shop.
- The smugglers' drop: an optional two-wave fight at the end of the pier, guarding a strongbox with 40 scrip and
  a shipping manifest (a clue).
- Two new IOUs (ten in all), two new clues (thirteen) and two extra deductions.

**Finding your way**
- A map in the pause menu, drawn in ink: places named once visited, IOU counts per place, pins for found IOUs,
  your position and the objective.
- A place name across the screen the first time you walk into somewhere new.

**Changes**
- Otis stands beside the Lethe's door now, not in it.

## v0.5.0 (Nov 28 2026): who keeps the books

**Combat**
- Grab and throw: pick up a downed Hollow with Interact, turn to aim, Attack to throw. Thrown Hollows bowl
  over the ones they hit, splat on walls and set off drums.

**Story**
- Ask Mr. Tally at the crossings once the ledger has been read: four questions, one of them only if Josie's
  warning reached you. His answer about Josie adds a clue and a line to the ending.
- A woman in a red coat watches from the warehouse roof after the yard fight: a short staged look, then she is
  gone. A new clue.
- Voss and Dez trade lines during the boss fight, in speech balloons over each of them.

**Case board**
- Two more cards (the woman in red, Tally's answer) and two more extra deductions.

**Fixes**
- Mr. Tally stands where the camera can see both him and Dez.

## v0.4.0 (Nov 28 2026): closer to home

**The chase**
- After the street fight a Hollow takes the yard key and runs from the far end of Ferry Street for the alley,
  up the fire escape, over both roofs and the plank. Anything that touches him drops him, powers included.
- Caught: he talks (a woman in a red coat gives the orders at Pier 9), and the key, a clue and 25 scrip.
- Lost: Nell gives you the yard's gate code. She knows it a little too readily.

**The twist**
- The courier docket for Dez's last job, stapled behind Voss's ledger: Nell put him on that run.
- On the warehouse roof, a conversation with Nell with three answers: angry (power full), forgiving (health
  full), or asking what else Josie said (a new clue: "not the man with the ledger"). Her call before the boss and
  the last lines of the issue change with your answer.

**Case board**
- Three new cards (the runner, the docket, Josie's warning) and three extra deductions. Ten clues in all.

**Fixes**
- Loading a save clears messages left on screen.

## v0.3.0 (Nov 28 2026): the case turns personal

A mystery-thriller pass: a hero who jokes when it is worst, a friend on the radio, a witness to talk round, and a
case that turns out to be about family. All characters are new to this game.

**Story**
- Josie: Dez's sister, gone eleven years. Her photograph, dated last Thursday, is in the satchel Voss stole. Found
  in the warehouse.
- A last page after the boss when the photo has been found: Josie and Mother Mercy, the same night.
- Four chapter cards: Eleven Forty-Seven, Pier 9, The Ledger, Everybody Pays.

**Characters**
- Nell Szabo, night dispatcher, on the radio at six points in the night. Radio calls play while you keep moving.
- Otis Greer, bartender at the Lethe, in his side door after the alley fight. A conversation with three replies
  (joke, lean on him, pay him), each with its own answer and bonus.
- Dez gets one-liners in a speech balloon: finishers, second chances, climbing, Ruth.

**Investigation**
- The case board: clue cards with pictures of where each was found. Pin two together; four deductions and one
  extra, 10 scrip each. Opens from a CASE button or the pause menu.
- Seven clues now (Otis's story and Josie's photo added); still three for the second rank of your power.

**Fixes**
- Handrails on all three bridges: a hard knock in the boss fight could throw Dez off the scaffold bridge.
- Otis's space runs to the wall, so Dez cannot be wedged behind him.
- The radio and speech balloons hide under menus and story pages.

## v0.2.0 (Nov 28 2026): echoes, rooftops, the ledger

Built out from the v0.1 slice. Same block of the city, same camera rule (third person, always), more to do in it.

**Investigation**
- Echoes: two clues now replay the past with see-through ink figures on the real set, lights down, watched from
  behind Dez. The alley shows his murder (a man in a white coat and wide hat, three shots, counted out loud). The
  warehouse office shows who Voss answers to: Mother Mercy, seen for the first time.

**Exploration**
- Climbable ladders: both tenements over Halloran Alley and the container stack in the Pier 9 yard. Dez climbs
  hand over hand and mantles over the top; Interact at the top climbs back down.
- The two tenement roofs, joined by a plank across the alley: laundry lines, a stair hut, water towers, antennas.
- Ruth Okafor, a ghost on the west roof, and a side quest for her locket. Returning it lets her go, with a reward.
- Eight hidden IOUs from Mr. Tally around the block.

**Combat**
- Counter: Attack inside the late-dodge slowdown; Dez crosses the gap and lands a heavy blow.
- Past Due, a fourth combo hit (bought): a leap and a slam with a ring of force.
- The Caller: a new enemy who keeps its distance and lobs burning lamp oil at where you are heading. A red ring
  shows where it lands.
- Lamp-oil drums on the street, in the yard, in the warehouse and on the roofs. They chain into each other.
- Wall splats when a Hollow is knocked hard into something solid.

**Progression and settings**
- Scrip, dropped by Hollows and crates, spent in Tally's ledger at crossings on five upgrades.
- Challenge setting (Story, Normal, Hard) in the pause menu. Sound, camera speed, picture and challenge are kept on
  the device.
- The pause menu shows IOUs found and the side quest; the end card shows counters, IOUs, Ruth and the challenge.

**Fixes**
- Ladders and other things to use get their own marker, so the red "!" only ever means an attack is coming.
- Markers hide during staged shots.

**Tested and not tested:** see the README. Six full scripted runs pass (three paths, Hard, Story, no dodging).
Still not played by a person or run on a real phone.

## v0.1.0 (Nov 19 2026): first vertical slice, third person

Built clean from the camera and gameplay brief. Third-person 3D action-adventure; there is no first-person view.

**Camera**
- Follows from behind and above with the whole body in frame; eased touch-drag rotation; drifts back behind the
  runner when left alone.
- Shortens near walls and climbs instead of crowding when there is no room behind.
- Pulls back in combat; optional lock-on with a marker on the target.
- Staged angles only for cutscenes, finishers and story beats.

**Look**
- Cel shading in three flat tones, the middle one printed as halftone dots; hard shadows; ink outlines on the
  characters, props and buildings; drawn brick, window, crate and container textures.
- Dez Calloway: a skinned low-poly model with a trench coat, a scarf that streams when he runs, a white streak in
  his hair, a marked left arm that takes the path colour, and a drawn face with seven expressions.
- Comic lettering on impacts (WHAM!, FWOOM!, SHHK!, SNAP!, KA-THOOM!), burst shapes, ink splats, speed lines.
- Dialogue in comic panels with speaker pictures rendered from the models; the opening is a three-panel page.

**Play**
- Run, three-hit melee combo with lunge and soft targeting, dodge roll with a late-dodge slowdown, interact.
- Three paths, each with a power the character visibly performs: Ember (Pyre), Shade (Shadowstep), Tether (Grave
  Chain), each with a passive and a second rank from clues.
- Finishers on staggered Bruisers and the boss, with their own camera.
- The second chance: one revival, restored at crossings.
- Enemies: Hollow, Knifer, Bruiser, Deacon Voss (two phases).
- One connected map: alley, street, freight yard, warehouse interior with a mezzanine, three rooftops joined by a
  plank and a scaffold bridge. Five clues, three doors, three crossings, breakable crates.

**Controls**
- Phone: left-thumb stick, right-thumb camera, Attack, Dodge, Power, Interact and Lock buttons on the right;
  landscape first, portrait works.
- Keyboard and mouse, and gamepad.

**Tested and not tested:** see the README. Scripted full playthroughs pass on all three paths. No person has
played it yet and it has not run on a real phone.
