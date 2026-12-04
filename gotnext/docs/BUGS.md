# GOT NEXT · open bug list

Real bugs only (things that behave wrong), not design wishes. Newest review first. When one is fixed, move it to
"Fixed" with the version and the test that covers it.

Source: four blind reviews, 0.19.34 (Couch Co-Op, Pixel Press, FullCourt Press, Coin-Op Courtside). The reviewers
got 4 to 20 minutes each, mostly menus and drills, so games themselves are still lightly covered.

## Open

Nothing open from the four blind reviews. Add new real bugs here.

Design questions from the same reviews, settled in 0.21: a 7'3" slasher's Dunk cap is 89 now (above 6'10" every inch takes 3
off); OVR is three quarters the best 12 ratings plus a quarter of all 19 (weighted), so twelve 90s and seven 40s reads 88, not 92;
a brand-new player gets RUN ONE NOW next to HIT THE BLOCK, straight into a Street 2v2. (Game length is decided: lucky 7, win by 2.)

## Added (0.42.0) — small tuning

- **Sky hook:** it goes over the top of the block (block chance ×0.35) and is a slightly better shot (+4%). Over a hand from
  4.6 m: hook about 53%, sky hook about 69% (it was 53% against 56%).
- **Jump the Lane** medals 5 / 10 / 15 → 7 / 14 / 21 (a perfect bot scored 27; gold now takes about seven reads).
- **Old saves** (tests/oldsave.mjs): a player made on 0.21 (a game, HC, Respect, drip worn, an attribute, a crib upgrade, a
  street smart) loads on 0.42 with everything kept and plays forward through every newer system (MY PLAYER tabs, THE BOOK,
  The Plug, Trey, Coach's FIRST WEEK, the crib, an errand, a game, a save). No errors.
- **Phones:** bystanders on the Block use the light body (about half the parts; the cast you talk to stays full), ones more
  than 24 m away are skipped, and the render scale is 1.5 (was 1.75: about a quarter fewer pixels a frame). Phone Block draw
  calls 1,592 → 1,466.
- **Drives** (tests/drives.mjs replaces blowby.mjs, which pressed keys that never reached the player: it reported 0 in 40
  even with nobody guarding). A straight turbo drive with no move, 30 tries: SIDE COURT about half to four in five clean,
  MAIN COURT about 1 in 10 before, a little better now, THE CAGE and KINGS COURT rarely. The defender's read of where a
  sprinting driver is going now grows with the court (it was near perfect from MAIN COURT up). Noisy measurement: this needs
  a person's hands to judge.
- **Fixed: no music when opened from the North Coast Arcade.** The sound only started on a tap, click or key inside the game; in the arcade the tap that opens the game lands on the arcade, and a controller press does not count as a tap to a browser. Now a controller button or any key starts it, and inside another page the game tries at load and whenever it gets focus (the arcade's frame allows autoplay, so that works once you have clicked the arcade).
- **Fixed (0.40 regression):** sprint-reverse-sprint planted feet slid at p90 2.4 m/s (0.39: 0.8). The 0.40 layers lowered the body on a first step and a hard stop, and turned the hips on a turn, while a foot was planted. Starts and stops now lean without dipping, turns lead with the head and chest only. Back to 0.8 (tests/accept.mjs check 1 still fails on its reversal timing, as it did on 0.31).

## Added (0.41.0) — before the playtest

- **Frame cost** (tests/perf.mjs): the Block was 2,492 draw calls in 0.40 against 2,110 in 0.31, mostly 0.39's clothing detail
  on thirty bystanders. Shorts stripes and shoe detail are now only on players in a game and on you: the Block is 2,020.
  A 3v3 is about 1,000–1,070 (0.31: 968).
- **Difficulty and economy** (tests/balance.mjs: your fresh rookie, played by an AI at a new player's level, full Street 2v2
  games). SIDE COURT: the rookie won about 4 in 12 (close games, −1 on average). SIDE COURT now gives you a better teammate
  (63 OVR instead of 56): 7 in 16, −0.3 on average. (Lowering the opponents' OVR also lowered your teammate's and made it
  worse: 3 in 16.) Economy left alone: a game pays about 160–210 HC and 40 Respect; Local in ~4 games, Regular ~11, Problem
  ~25, Certified ~49; a GRAIL piece ~20–26 games of HC before drills, errands and contracts.
- **Audio:** a limiter on the master (a dunk, the crowd and the effects together no longer clip). New sounds: the rim bending
  and springing back, a heavy landing and a fall (thud), a stumble (scuff), FIRED UP (hype) and WOKE HIM UP (uh-oh).
  Levels could not be checked by machine (no audio device here): they need ears.
- **Playtest notes:** a PLAYTEST NOTES button on the title screen and in MY PLAYER → OPTIONS: what to try, known issues, how
  to report.

## Added (0.40.0) — animation: starts and stops, dribble moves, dunks, contact

- **Fixed (old):** in a real game a made dunk switched the dunker straight to his celebration in mid-air, so the hang on the
  rim (`hangT`) only ever ran in practice. Now he finishes the hang and lands, then celebrates (the dead ball waits 0.45 s more).
- **Starts, stops, turns** (animLayers40): the first step from a stand leans into it and dips a little; a hard stop sits back
  on the heels with the lead leg out to brake and the arms out; on a sharp turn the head goes first, then the chest, the hips
  last (from how fast he is turning).
- **Dribble moves** snap through the middle (slow load, fast cross, settle: an ease on the move's clock) and the body drops and
  shifts through the cross. The ball follows the hand, as before.
- **Dunks and hang time:** a beat longer on the rim (0.3 s street, 0.42 RUCKUS); the rim hangs from a hinge at the bracket and
  bends under him (about 11°), then springs back with a wobble (the net goes with it); he lands heavy (knees, dust, a shake).
- **Contact and falls:** a medium bump (0.36) now shows: a lurch to the side, an arm out, a catch step. A fall lands: dust and
  a thud when the body hits the floor. Test: tests/anim40.mjs.

## Added (0.39.0) — the look, part two: effects, clothes, plates, motion

- **Big plays look big** (fx.js: rings, flashes and sparks, stepped with the game). A green lights the rim (green ring, flash,
  sparks). A dunk sends a gold shockwave across the floor from the dunker, flashes the rim and throws sparks (bigger on a logo
  dunk or an alley-oop). A block pops a cyan flash and ring where the ball was. A steal flashes at the ball. Ankles ring the
  floor under the man who fell.
- **Clothes detail.** Shorts have a side stripe and a hem band; kicks have a toe cap, stripes down both sides, laces and a
  collar; tops have a collar trim; hoodies a front pocket and drawstrings. Trim colour is the piece's accent, or a lighter /
  darker shade of it that reads against the cloth. Not on low-detail people (the crowd).
- **Name plates on the Block.** The people and stands (Coach, THE BOOK, Trey, Sal, Aaron, Sharpie, Nexx, Bottie, Old Head,
  Brennick, Walk-On, the back lot) get the same floating plate: name, what it is for, a colour bar. Readable from across the
  street, gone once you are close enough to use it (the prompt takes over). Buildings with signs over their doors need none.
- **Menu motion.** Panels rise in (header, tabs, then the page), a tab change fades the page in, buttons press down, cards
  lift a pixel under the mouse. Off for anyone with reduced motion set.

## Added (0.38.0) — the look: light, shading, the night, cards

- **Shading.** Every cel-shaded material gets a rim light (a fresnel edge, one shared colour each place sets: blue-violet on the
  Block and the courts, magenta in RUCKUS, warm on the roof, lilac at the crib), so players lift off the court and buildings
  off the sky. The toon ramp has four bands instead of three (the shadow side steps down instead of falling off a cliff).
- **Shadows.** The blob under every player is a soft gradient, stays on the floor when he jumps, and shrinks and fades the
  higher he goes (it used to be a hard disc that rose with him).
- **Skies.** A gradient dome everywhere instead of one flat colour: night up top, the city's glow at the horizon.
- **The Block at night.** Purple haze (nearer fog), a darker sky light so the neon carries the scene, signs that flicker now
  and then, and four street vents with steam rising off them.
- **Cards and icons.** Every piece at The Plug and in the closet has a small drawing of itself in its own colours (shirt
  shape by kind, shorts or pants, a sneaker or boot, cap, glasses, sleeve, socks, cape or chain, hair, ball) with a ring in
  its rarity colour (a glow on GRAIL and 1 OF 1) instead of a colour square; fits show their pieces the same way. HC and
  Respect have one icon each (coin, star) in the header chips.
- **Tests:** tests/lookshots.mjs takes the same four shots (a game, a close-up, the Block, The Plug) for before/after.
  smoke.mjs follows 0.37's grouped MY PLAYER (TROPHIES and RANK ROAD are under CAREER).

## Added (0.37.0) — UI / UX: the controller bot, onboarding, MY PLAYER, phones

- **Controller bot** (tests/padbot.mjs): plays with nothing but a virtual Xbox pad. Title → builder → START → the Block,
  Walk-On, MY PLAYER through every tab with RB, then every place on the Block and at the crib (walk up, A, B back out), Coach's
  FIRST WEEK and SHOW ME, Trey's self-bets, THE BOOK, and TALK on the d-pad in a game. In every panel it walks the menu's own
  d-pad navigation as a graph: 63 panels, every button reachable, no dead spots, no page errors. Writes report.json and
  screenshots. (It found the Avenue gate is a walk-in, not a menu, and that Louie's spot moves with the dog: both fine.)
- **First week** (onboard.js): fifteen goals in five threes covering everything from 0.21 on (win, TALK, a green · THE BOOK,
  an errand, TRY ON · Block Party bronze, a smart grown by doing, a celebration per moment · bet on yourself, host a run, a
  personality to level 2 · FRESH, the Avenue, a sponsor). Each pays HC and Respect (+500 for all), the next three open when
  these are done or the next day, the goal line on the Block points at the next one, and Coach's board has a FIRST WEEK tab
  with SHOW ME. **Just-in-time tips** the first time each thing matters: a big play (TALK), a mistimed block, near Sal or Aaron
  (errands), THE PLUG (try-on, FRESH), Trey (self-bets), THE BOOK, your crib (HOST A RUN), smarts progress after a game.
  HOW IT WORKS has six new entries.
- **MY PLAYER grouped:** PLAYER (attributes, smarts, moves, personality, builds) · CAREER (THE BOOK, trophies, CAGE mag, rank
  road) · SOCIAL (crew, friends, sponsor) · OPTIONS. LB / RB still walk every tab in order across groups. A dot marks a tab (and
  its group) with something new until you open it. The header shows your FRESH rating.
- **Phones** (tests/phone37.mjs): 25 panels at iPhone size, nothing past the screen edge (wide tables scroll inside themselves),
  TALK on screen and clear of the other buttons. Toasts move to the bottom while a menu is open on a phone (they sat on the
  panel's title).
- **Test fixes:** bigs.mjs counted a blocked hook as the last shot's make (stale `B.make`); blocked shots are misses now, 300
  tries a side. The sky hook still beats the hook over a hand, but only by about 3–5 points in 100.

## Added (0.36.0) — polish: misses, bumps, fouls, camera

- **Misses that look real.** An airball is decided at the release and flies short of the rim (it used to fly to the rim and pop
  off below it); no rim sound. About three in ten near misses (and one in ten makes that are not greens) go round the rim first
  (0.3–0.65 s): IN AND OUT, or round and down. Rebounds off long shots come off longer (up to +40% from deep). Your own misses
  say FRONT RIM / BACK IRON / IN AND OUT.
- **Bumps.** Opponents rub: while two bodies overlap, the sideways slide is damped (you grind past, you do not glide). A medium
  collision (between the jolt and the knock-down) turns the man running into the other off his line, away from the side he
  hit, up to ~0.5 rad by weight, and costs him a step (BUMPED OFF YOUR LINE; the defender sees CUT HIM OFF).
- **Fouls that say why.** The big call names the foul (REACH-IN, HAND CHECK, BLOCKING, SHOOTING FOUL) with a plain reason; a
  shooting foul says how (flew into the shooter, lunged at the shot, jumped into his body). An orange arrow on the floor runs
  from the man who fouled to the man he hit for 1.6 s, with a beat of slow motion. Your first foul of each kind explains how
  not to do it again.
- **Camera.** Leads the play a little in the direction it is going (eased), weighs the ball more on shots and loose balls,
  never moves its aim faster than 7.5 m/s (a steal at the other end glides over instead of cutting), and pushes in a touch on
  drives. Test: tests/polish36.mjs.

## Added (0.35.0) — Coach's new drills, personality levels

- **Four new drills on Coach Overtime's board** (and at home). They bring scripted players with them (`p.script` runs instead
  of the AI): **Block Party** (D): a shooter goes up ten times; a block is 2, REJECTED 3; jump early and he waits you out.
  **Jump the Lane** (D): two passers swing it ten times; a pick is 2, a PERFECT READ 3. **Post Work** (F): 45 s on the block with
  a man on your back; a post bucket (within 2.5 s of backing him down) is 2, anything else 1. **Score & Talk** (P): layup lines;
  TALK inside the window after a make is +2, talking with nothing to say −1. Medals, pay and smarts XP like the others.
- **Personality levels (Tape Deck).** A personality you wear gets 10 XP a game, +4 per trash talk that lands. Level 2 at 60
  (about six games), level 3 at 180. Its edge is ×1.5 at level 2 and ×2 at level 3; from level 2 your TALK uses its lines and
  lands up to 6% more often (2% per level above 1, per personality worn). Level and XP show on each card.
  Test: tests/coach35.mjs.

## Added (0.34.0) — drip worth buying, bet on yourself

- **Fixed (0.33 bug):** THE BOOK saved into `S.book`, which is also Trey's ticket book. After a bet with Trey, the end of a game
  threw (bookGame read `all` from Trey's object). The Book lives in `S.vbook` now, and anything 0.33 left in `S.book` is moved.
- **Every piece is worth something.** Boosts scale with rarity: GR +1, LIMITED +2, EXCLUSIVE +4, GRAIL +6, 1 OF 1 +9 in total
  (never weaker than before). Pieces that gave nothing get a boost that fits the slot (kicks: speed, vertical, burst, dunk;
  sleeves: three, handle, passing...). Drip stops at +8 on any one rating. Hair and balls are looks (and FRESH) only.
- **FRESH:** everything you have on adds up (GR 1, LIMITED 2, EXCLUSIVE 3, GRAIL 5, 1 OF 1 8, +6 for a full fit from one
  game). PLAIN → FRESH (10, +4% Respect) → CLEAN (18, +8%, 5% Bravado to start) → ICED (28, +13%, 12%) → UNTOUCHABLE (40, +20%,
  20%). A **full fit** also pays +10% HC. Shown at the top of The Plug and the closet, and in the game results.
- **The Plug:** TRY ON any piece (it goes on you right there; walk out without buying and it comes off), each card shows the
  boost in plain words and its FRESH value. Rare tops show it: a star on the chest from EXCLUSIVE up, a glint on a GRAIL, a
  faint glow round a 1 OF 1.
- **Bet on yourself at Trey's.** Up to three picks for your next real game (win, win by 4, score 4+ / 7+, 2+ assists, a dunk, a
  green, 2+ from deep, a steal, a block, ankles, no fouls), each with odds; all have to hit. 25–500 HC. It settles after your
  next game at the Cages, the roof or your crib; quit and Trey keeps it. Counts toward his daily cap and your record with him.
  Test: tests/drip34.mjs.

## Added (0.33.0) — THE BOOK, errands, the home court

- **THE BOOK at THE LAB** (a new spot beside the Lab door). Your player on paper, like the old VIP
  profiles: PROFILE (career line, W-L and per-game averages, by mode including home games and the roof, career highs),
  SHOOTING (Sharpie's shot chart, splits by zone and by look), TENDENCIES (shot mix, drive side, catch-and-shoot vs off the
  dribble, favourite moves, plays called; on defense block timing on time / early / late, steal tries that hit, lane jumps),
  GAME LOG (last 40), SCOUTING (Sharpie's read plus a defensive read). A new career high is called out after the game.
- **The Block reads your book.** Drive one way 65%+ of the time (10+ drives) and good defenders (AI level above 0.35, not in
  RUCKUS) shade that hand, up to 0.38 m: "SITTING ON YOUR RIGHT". Mix it up and they can't.
- **Errands.** SOY DOG SAL and AARON have work: GOT ANY WORK? in their menus, three a day each. Run a plate to someone on the
  Block, find a ball that went over the fence (a column of light marks it) and bring it back, or hand out flyers to three
  people. 70 / 90 / 110 HC and 8 / 10 / 12 Respect; fast work pays 40% more. The job shows on the map (JOB: ...).
- **The home court.** Two new CRIB UPGRADES: Court Lights (string lights, stadium poles, a showtime rig with a glowing rim) and
  a Scoreboard (chalk tally, LED, jumbotron; it shows your home record, and the live score in a home game). **HOST A RUN** on
  your court: Street 2v2 or 3v3 at your rank's competition, on your surface and your hoop. Lights add up to +35% HC and the
  board up to +25% Respect for home games. You come back to your crib after. Test: tests/lab33.mjs.

## Added (0.32.0) — block timing, smarts you earn, trash talk, celebrations

- **Block timing.** A block counts when you are at the top of your jump (0.31 s up) as the ball leaves his hand: perfect timing
  is about three times the odds of jumping early. On your own misses you see JUMPED EARLY / JUMPED LATE. What the block does:
  **pinned to the glass** at the rim (you keep it, their trip is over), **tipped to a teammate**, or swatted away as before. From
  behind the finisher it is a **CHASE-DOWN!** (+4 Respect); a perfectly timed one is **REJECTED!**
- **Street smarts you earn by doing.** Every smart has its thing (Ankle Breaker: ankles broken; No Fly Zone: blocks; Leave Him
  Open: open threes made; Clamps: body-up stops; Hard Hat: clean contests; and so on). Fill its bar in real games and the tier
  comes to you, as long as the attribute backs it up (then it comes the moment it does). Bars under each smart in MY PLAYER →
  STREET SMARTS. Smarts points still buy a tier straight away.
- **Trash talk.** A big play (make, dunk, block, steal, ankles) opens a 3 s window: TALK (T · d-pad ↓ · TALK on a phone). It
  either FIRES YOU UP (+5 to everything for 16 s) or WAKES UP the man guarding you (+7 to his defense for 22 s). Dunks, blocks
  and ankles back it up (72%); a plain make 58%; trailing by 3+ is a gamble (about 33%). On a live ball it costs you a beat (a
  0.8 s celebration). The other team talks too, now and then.
- **Celebrations.** Respect unlocks them now (reach the rank, it is yours). Set one for each moment in MY PLAYER → MOVES: after
  a dunk, after a three, after a stop (on TALK), the game-winner; or MIX IT UP. Three new ones: The Shimmy, Finger Wag, Stare
  Down. Test: tests/talk32.mjs.

## Added (0.31.0) — RUCKUS, refined

- **Logo dunks.** In RUCKUS a dunk from beyond 4.2 m is a logo dunk: real hang time (up to 1.6 s), way up, a show style (360,
  between the legs, windmill, back scratcher, cradle), the world slows at the top, FROM THE LOGO!, the highlight camera, a big
  burst and shake.
- **Fighting.** Every swing costs stamina (haymaker 14, clothesline 20, shove 5); gassed, a punch is a pillow: no knockouts and
  most do nothing (GASSED, PILLOW PUNCH). **Block:** hold LT facing the swing and it is BLOCKED, the swinger is the one off
  balance (the AI gets a hand up 15–35% of the time). Not with your back to him. A landed hit freezes the game a beat (hit-stop).
- **Four new power-ups** (nine in all): MAGNET HANDS (loose balls bend toward you, +boards), FREEZE (the two nearest of them
  slowed for 2.6 s), GIANT (bigger for 8 s: blocks, boards, the rim), GHOST (through bodies, and hits and shoves go straight through).
  A pickup never talks over the ref's WE HAVE TO CALL THAT.
- **RUCKUS TIME.** Each side's meter (under the scoreboard) fills with buckets, dunks, hits, blocks, steals and power-ups; full,
  the whole side is on fire for 8 seconds. `tests/ruckus2.mjs`. (Online guests see the effects but not the meters yet.)

## Added (0.30.0) — steal and strip moves

- **Poke from behind.** Chasing a driver (him moving at speed, you behind his line): the reach goes at the ball he is pushing
  ahead and he cannot see it coming: ×1.75, POKED FROM BEHIND (a reach from behind still risks the foul it always did).
- **Rip at the gather.** In the first 0.2 s of a layup or dunk the ball is out in two hands: a reach from within 1.3 m is a real
  chance (it was ×0.3 all through a finish), RIPPED AT THE GATHER. Not in RUCKUS.
- **Lane jump, timed.** Jumping the passing lane within 0.15 s of the ball leaving the passer's hands is a read: +20% to pick it
  (PERFECT READ). Later, it is a guess. 18 of 40 against 14 in `tests/steals.mjs`.

## Added (0.29.0) — skill moves for bigs

- **Sky hook.** A post hook (stick toward the rim from further out, or flick ↑ in the post) by a 6'10"+ player with 60+ Close goes up
  from the top of his reach: SKY HOOK. It carries further (the distance penalty starts at 3.6 m, not 2.2) and a hand bothers it
  less (contest × 0.45). From 4.6 m over a hand: 79 of 120 against 72 for a plain hook.
- **Drop-step dunk.** With 72+ Dunk (anyone in RUCKUS), a drop step inside 3 m spins off the man on your back and throws it down.
- **Short roll.** When the ball handler is trapped (two of them on him) the screener stops at the free-throw line instead of
  rolling to the rim, SHORT ROLL, hand up. With the ball there he plays 4-on-3: the open man, a floater over the back line, or a
  drive. Your AI handlers find him too. `tests/bigs.mjs`.

## Added (0.28.0) — sponsors

- **Respect brings the offers** (`src/spon.js`): at Regular, Certified, City Legend and Immortal a brand's rep finds you on the
  Block (GRIP LAB kicks, STATIC SODA, NORTHLINE apparel, APEX 2145 kicks: 700 / 1,500 / 2,800 / 5,000 HC a week). Not now is
  fine: MY PLAYER → SPONSOR lists every brand you have earned, with SIGN.
- **One sponsor at a time.** Signing another drops the one you have (the offer says so). You keep the gear.
- **The deal:** wear their piece (it is given to you when you sign; never sold in a shop) and hit the two goals they set for the
  week, picked from what fits the brand (dunks, ankles, wins, points, greens, assists, makes from deep). Both done: paid at once.
  Games without their piece do not count (a toast says so; SPONSOR has PUT IT ON). Goals change every Monday; a missed week is a
  warning, two in a row and they drop you. `tests/spon.mjs`.

## Added (0.27.0) — new shots

- **Bank shots.** From the wings (about 25–70° off the line through the rim, 2 to 5.6 m out) a smart shooter uses the glass, more
  often the higher his Shot IQ. The ball really flies to a spot on the backboard above the rim and comes off it, and the glass is a
  little forgiving (+4%). OFF THE GLASS on a make. Never from straight on.
- **Tip-ins.** Jump for an offensive board at the rim and keep holding jump: if you catch it in the air up high, you tip it straight
  back up (Close and Rebound make it). Dunkers still get the putback dunk. The AI tips about half the time.
- **Heaves.** Shot clock under 1.4 s and more than 8.2 m out: it is a heave (HEAVE), a long arc and long odds (3–9%). If it goes:
  FROM WAY OUT, and the buzzer-beater highlight. The AI puts one up rather than lose the ball to the clock.
- **Off the glass to yourself.** F on a keyboard, View on a controller, or GLASS on a phone (the button shows only when it is on):
  with 70+ Dunk and a run at the rim from 3.6–7.6 m, throw it off the backboard, go up and catch it: the alley-oop's dunk. Too
  far and it comes off loose. In RUCKUS anyone can.
- The give-and-go read was loosened: inside 3.2 m he throws it to you even through traffic (6–9 of 12 now).
- `tests/shots.mjs`.

## Added (0.26.0) — the barber's chair and a rooftop crowd

- **The barber's chair** on the Avenue's east sidewalk (BARBER CHAIR), and the barbershop door: change your hair or face and
  close, and you sit down for the cut. Cape on, Razor works the clippers behind you, the chair spins, and you come round with
  the new look (the old one stays on until you are facing away). About 4 seconds, no HUD; menus wait until it is done.
- **A rooftop crowd:** rooftop runs start with twelve people, shoulder to shoulder along the parapet on both baselines and
  sidelines, and react to big plays like any crowd. `tests/ave.mjs` (screenshots ave-cut-*.png, ave-rooftop.png).

## Changed (0.25.1) — the Block on a phone

- The emote bar took the whole right edge of a phone (nine buttons over the shop signs). On a phone the seven emotes now fold
  behind 😀 (tap it to open them, an emote closes it again); chat 💬 and the map 🗺 stay out. On a computer nothing changed.
  `tests/touchui.mjs` taps 😀 first.

## Added (0.25.0) — THE AVENUE

- **A second street** (`src/ave.js`), through the alley at the east end of the back lot (THE AVENUE →), or TRAVEL on the map:
  - **ROOFTOP COURT:** the same runs as The Cages on a roof: a parapet instead of the cage, a water tower, AC boxes, a
    billboard, bulbs and a dusk sky; after the run you are back on the Avenue by the stairs. Solo and homies (online crews still
    run from The Cages).
  - **CORNER STORE:** three deals a day at 65% of The Plug's price, chosen from what your rank can buy (the same for everyone at
    your rank that day).
  - **BARBERSHOP:** the hair the Plug sells, plus the MIRROR (your face).
  - **WALL OF FAME:** you, your homies, your friends (web build) and the ladder, painted on the wall at the end of the street
    (repainted each visit), and your career line (games, wins, points, best game, shutouts; best game is new, from 0.25).
  - Razor (the barber) and Dot (the store) out front.
- The closet's face tab is called **MIRROR** now (the eyewear slot was already called Face). `tests/ave.mjs`.

## Added (0.24.0) — the map

- **MAP** (M, the 🗺 button on the emote bar, or View/Select on a controller) in every place: a top-down plan with every spot
  labelled and you as the red dot, then the list, nearest first. **GO** walks you there with the goal arrow (GOING TO …; push the
  stick to take over; it gives up with BLOCKED if a wall is in the way), **⚡** puts you there now, **TRAVEL** goes to The Block,
  The Cages or your crib. GO waits out a conversation (the first-day greeter) and carries on after. `tests/map.mjs`.

## Added (0.23.0) — smarter teammates

- **Play calls** (your team, on offense): **ISO** (d-pad ←, key 1) clears your teammates to the far side and deep, nobody comes
  to screen, and an AI with the ball gets it to you; **PICK & ROLL** (d-pad ↑, key 2) brings the nearest teammate to set one (if
  you do not have the ball, they get it to you first); **CUTTER** (d-pad →, key 3) sends your best finisher on the weak side
  through the lane calling for it, and an AI with the ball hits him. On a phone: **PLAY** (top right) opens the three. A call
  lasts the possession, until the shot, or 6–9 s. A tip explains it the first time you have the ball with AI teammates.
- **Give and go.** An AI teammate who passes and has an open lane often goes straight to the rim for it back (GIVE & GO). When
  you pass and cut, the man you gave it to reads it first: he holds it a beat and hits you once you have a lane and a step on
  your man (6–8 of 12 in `tests/plays.mjs`; it was 0 of 12 before, he drove or shot before you got near the rim).
- Online guests cannot call plays yet (the call is not sent to the host).

## Fixed (0.22.1) — the drive at full speed

- **A dunker laid it up from 4 m.** Pushing the skill stick ↑ (attack the rim) started the finish wherever you were, up to
  0.6 m past dunk range, so a sprinting slasher pressing it a step early went up for a long layup. Now, a step or two out and
  flying at the rim, he **gathers** (GATHER) and goes up the moment it is in reach: the dunk, the euro or the reverse you asked
  for. If it never gets in reach (about half a second), the finish starts anyway.
- **Let go at speed gave a pull-up, not a hop step.** Just past finish range the drive used to turn into a pull-up jumper; with the
  move stick let go it is the hop step now, as the controls say.
- Found by `tests/gestures.mjs` (dunk toward the rim, hop step), which had been failing since the run got faster. The third
  failure (`tests/input.mjs`, stick flick left) was the test: the ball was still bouncing loose from its previous shot.

## Added (0.22.0) — faces and the fit check

- **Faces.** Every player used to have the same face: two dark eyes and two brows. Now a face has a shape (round, long, square),
  a nose (button, straight, wide), brows (straight, arched, thick, mean), facial hair (clean, stubble, goatee, mustache, full
  beard, chin strap), ears and a mouth. Picked in the builder, changed any time at the closet's mirror (CLOSET → FACE), kept on the
  build, sent online in the build code, and AI players get one from the game's seed (the same on every screen).
  In a game: a grin after a bucket, a grimace on a miss, a mean mug guarding the ball. `tests/facesheet.mjs` draws them all.
- **Fit check.** CLOSET → FIT CHECK: the HUD goes away, a light comes on, the camera circles you; ◀ ▶ picks a pose (lean,
  arms crossed, hands on hips, hype, your celebration, just stand), SNAP takes a 3:4 photo. CLOSET → PHOTOS keeps the last
  four: SAVE to the device, put one on a CAGE cover, or delete. Keyboard: ← → poses, Space snaps, Esc is done.
  `tests/faces.mjs` (and screenshots in tests/shots/fit-*.png).

## Fixed (0.21.0) — how games feel

- **Feet skated on cuts, spins and step-backs.** The running curves own the legs at speed and the stepping layer owns them
  otherwise; the hand-over between the two (every hard cut, every move out of a run) let the planted foot slide. A last pass on the
  legs (`footPin`, src/gfx.js) now holds a foot on the floor where it landed, whatever drove the leg, and when the leg cannot reach
  any more the foot takes a quick lifted step instead of skating or popping. Support-foot slide, slowest tenth of frames
  (`tests/footslide.mjs`): sprint 1.99 → 0.12 m/s, hard cuts 3.68 → 0.78, spins 5.32 → 0.66, crossovers 2.90 → 0.13, step-backs
  4.51 → 0.17; frames skating faster than 3 m/s: 2/23/40/17/24 → 0/7/3/1/0.
- **The ball went through his hips.** The drawn ball was steered round the legs but not the trunk; now round the trunk too.
  Frames with the ball over 3 cm into the body: spins 9 → 0, crossovers 2 → 1, step-backs 6 → 3 (deepest 12 → 8 cm; the rest is the
  ball held in the hand right at the hip).
- **Pump fake ate quick shots.** Letting go before 30% of the release was a fake, which for Slow Cooker meant anything under
  0.24 s. Now a fake is a tap (under 0.11 s, or 30% of the release if that is shorter) for every jumper (`tests/feelfix.mjs`).

## Fixed (0.19.36)

| # | Bug | Fix | Test |
|---|---|---|---|
| B1 | Finishing drills: "stick up" did not point at the rim from a cone, and up out of range is a jumper | Layup Lines and the Mikan drill draw your finishing range on the floor; it lights green with the ball inside it ("IN RANGE · SKILL STICK ↑") | tests/lucky7.mjs |
| B2 | TEAMMATE GRADE gave a letter with no reason | The two biggest pluses and the biggest minus print with it; the bar scales with game length | tests/lucky7.mjs |
| B3 | "Too much hand" and "take it back" never explained | A one-time plain-words tip the first time each happens (S.tips) | tests/lucky7.mjs |
| B4 | Check-up: you and your man lined up with the camera, so he vanished behind you ("standing inside me") | The check is taken a step off the middle (x 1.1), so the camera sees both | tests/smoke.mjs |
| B5 | "Nobody" next to the HC read like a missing name | The chip reads RANK · Nobody | tests/lucky7.mjs |
| B6 | Nepo Baby's starting total never shown | The builder footer says YOU START WITH 1,000 HC (600 + 400 from Nepo Baby) | tests/lucky7.mjs |
| B7 | HOW IT WORKS listed keyboard, pad and phone buttons together | It names only the device you are using | tests/lucky7.mjs |

Also 0.19.36: every game is LUCKY 7, WIN BY 2 (STREET, RUCKUS, Ones, Brennick, the ladder, the book's simulated games);
7-6 plays on. Game point is called when one bucket can win it.

## Fixed (0.19.35)

| # | Bug | Fix | Test |
|---|---|---|---|
| F1 | Name keyboard: RIGHT from DONE went to N on the next row; brisk taps typed "OQS" for ACE | Menu moves prefer the same row / column; the keyboard is a fixed 10-wide grid (RANDOM greys out instead of vanishing) | tests/kbnav.mjs |
| F2 | DOWN at the bottom of a menu wrapped to the top / bounced between sliders and HIT THE BLOCK | The pinned footer is the end of the page: DOWN reaches it, UP leaves it, nothing wraps | tests/kbnav.mjs, tests/padmenus.mjs |
| F3 | START did nothing in the builder | START is HIT THE BLOCK (shown on the button) | tests/kbnav.mjs |
| F4 | A pressed soon after a menu opened was dropped (450 ms of real time) | The guard is 200 ms counted in game frames (1.1 s on the results screen, as before) | tests/kbnav.mjs |
| F5 | Drill results ignored A; Walk-On's OPEN THE BOARD did nothing | Same cause as F4; both open now | manual run |
| F6 | DOWN from the coach board tabs went to the last drill | Same row/column rule as F1 | tests/kbnav.mjs |
| F7 | The UPTOWN LINE gate took the A prompt from Coach standing next to it | Smaller, low-priority spot | |
| F8 | Brennick (88 OVR) offered Ones on THE CAGE court to a brand-new player; spent your boosts | Ones with him unlocks at Certified (he says so); his challenge never takes boosts | |
| F9 | A perfect release under a heavy contest went in 18% of the time | About half at worst (max(0.45, 1 − (c − 0.12) × 0.9)) | tests/contest.mjs |
| F10 | Jumping near a shooter fouled 30–75% of the time | Straight up is clean; only flying in or lunging fouls (2–45%, closer than 0.62 m) | tests/fouls.mjs |
| F11 | Drills paid for scoring 0 and kept paying 35% forever; Spot Shooting printed ~840 HC a minute | Base pay needs half of bronze; points past gold pay nothing; runs 4–6 pay 60/35/15%, then nothing that day | tests/grind.mjs |
| F12 | Defensive Slides: the first touch only counted on the right line; bronze 11 was out of reach | Either line first; medals 8 / 11 / 14 | tests/grind.mjs |
| F13 | Layup Lines tip said "push up to attack" from the cone, which shoots a jumper | Tip says drive in first, then push up | |
| F14 | "5-0 RUN · YOUR TEAM" banner in solo drills | The follow-up run banner is skipped in practice too | |
| F15 | Coach board header showed the old HC after a lesson paid | Lessons pay before the header is drawn | |
| F16 | Builder said "you can wear three" personalities but allows one | Copy: pick one now, two more slots at Tape Deck | |
| F17 | Hint bar said X jumps and "A X" steals; the manual says Y and X | Hints match the manual | |
| F18 | Walk-On's greeting replayed on every load until you reached Coach | It plays once | |

## 0.43
- Run styles with the ball: every style keeps its own look (legs, head, free arm, posture), but the ball looks right in all of them. The trunk stays over the ball (Upright / High stepper / Natural / Glider were dribbling from behind it), and the chest twist (Pump, Shifty), side rock (Heavy) and extra bounce (Bouncy, High stepper, Heavy) are calmed while the ball is down. Measured with tests/dribcarry.mjs: the tall styles' dribble hand came down from 0.84 m to 0.79 m (Forward lean 0.76), side wobble of the ball hand Pump 4.5→3.3 cm, Shifty 4.8→2.8 cm. Sheet: tests/runsheet.mjs. Walking dribbles are the same for every style.

## 0.44 — contact at the ball (src/contact.js)
All automatic, Strength / Handles / Steal / Perimeter D decide it; street rules (almost nothing called).
- ARM BAR: a man in front or on the off side, or reaching, and the handler's off arm comes up; a reach into it finds less of the ball and he is held off a little.
- RIP THROUGH: a ball in two hands (just caught, a shot fake, held) ripped low across the body away from a swipe; the swipe at air costs the defender a step and the handler gets a first step. A dribbler who sees the swipe pulls the ball back and away.
- HAND CHECK & RIDE: a good defender in front gets a hand on the hip (weak ones rarely do), steers him toward the sideline and takes the edge off his first step. Comes off by itself after ~1.2 s; left on past 1.7 s (LT held, or a sloppy AI) it can be called. Not on a man at full speed.
- CHEST UP: a driver into a set man who beat him to the spot is stopped and slides off his shoulder (once per 1.5 s, so it never stalls him); a much bigger man runs through him instead. A hard one can pop the ball loose.
- SHOULDER RIDE: side by side on a drive the stronger man moves the other off the line; even men just grind.
- BOX OUT BATTLE: the boxer sits into him, the man behind leans on his back, the stronger one wins the spot; a quick man spins off.
- CUTTERS: a defender still in front gets an arm on a cutter going by: a strong cutter swims through, a weak one is turned away.
- Drives (tests/drives.mjs) are as open or more than 0.43 at every court (Side Court 29/30 straight). Fouls per game unchanged. Tests: contact44.mjs (11 checks), contactsim.mjs (how often in real games), contactshots.mjs (pictures).

## 0.45 — post fights, scrums, and who remembers it
- POST FIGHTS (before the catch): a teammate on the block with a man on him while the ball is out on the floor. The AI defender picks behind / three-quarter / front (big, good-inside post men get fronted more) and moves there; to front he has to get round you (a swim, Strength + Perimeter D vs your Strength + IQ) or you SEAL him on your back. Behind, the stronger man wins ground (backing in deep). Poses: the post man low with a hand up for it and the other arm barred; the defender's forearm in his back; fronting with a hand back feeling for him.
- SCRUMS: both sides reach a loose ball (up to waist-high) at once, or one is on it with the other arriving: they go down on it and wrestle for 0.6–1.1 s, more can pile in. Strength, rebounding and a dive decide it: one comes up with it (counts a rebound if it was one), or it is a TIE UP and the arrow decides. About one a game.
- MEMORY: every contact won/lost counts (game stats physW/physL, THE BOOK → tendencies → CONTACT card by kind, and a scouting line once there are 15). The loud ones (chest-up, ran through him, rip, spun off, scrum) open the TALK window with new lines (TALK_LINES.phys). Win two dozen and clearly more than you lose in a game and the other side gets CHIPPY with you: a little more hand checking and bodying (kept small: drives still open, see drives.mjs).
- Tests: contact45.mjs (7 checks). contactsim.mjs counts scrums, seals, fronts.

## 0.46 — the finishing package
- THE FINISH READ: at the rim the finisher reads the man (more often the better his Layup and IQ, never in arcade): a man in the air (or one who bit on your fake) gets the UP AND UNDER (and the contest on it is cut nearly in half); a chaser on your hip and you GET IT UP EARLY (quick or finger roll); a big waiting at the rim straight on gets it OVER THE TOP from out, or HUNG AND WAITED up close; help coming from the side and you SWITCH HANDS away from it (scoop if Layup is low). Users get the read too, the call floats up.
- GLASS BY ANGLE: layups (not dunks, not lobs) from the angle (roughly 30–70° off the middle, 0.8–2.6 m out) kiss off the glass about 60% of the time, with a small make bonus; down the middle never.
- THE RUNNER: a drive from mid range (2.1–4.3 m) at speed, straight at a big waiting at the rim, becomes a one-foot RUNNER (needs Close 55+; users always, AI about half the time).
- Note on tests/drives.mjs: the opponent is a random build each page load, so one run can read 8/30 or 30/30 at Side Court. Quick defenders (speed 65+) stay in front of a 75 driver, slow bigs get blown by. 0.44, 0.45 and 0.46 all land in the same spread over 4–8 loads; judge drives over several loads.
- Tests: finish46.mjs (7 checks).

## 0.47 — passing variety
- The pass fits the look (automatic, for you and the AI): a fronted post man gets an ENTRY over the top; a man with his hands up in your face gets a BOUNCE under them (and still when the lane is shut); side to side across the floor is a SKIP, a high arc over the help; long ones go overhead, on the run one hand, else chest.
- Height matters in the lane now: a pass over a man's standing reach (about 1.28 × his height) goes over him. A skip clears a 6'1" man, a 7-footer can still get a hand on it; chest passes through a man still get picked.
- NO LOOK: a passer with Pass 70+ (or a showman) with a man sitting near the lane looks one way and throws it the other (eyes and chest off the target). Harder to read: steal chance on it −14%. Counted in stats.nolook.
- LOB TIMING: the lob to a cutter has to be on time. Pass, IQ, and a cutter who called for it make it more likely; miss it and it is LATE ON THE LOB / TOO HIGH / LED HIM TOO FAR: he has to catch it and come down (no oop). Arcade: always on time.
- In real games (contactsim + pass count, 4 games): chest 90, skip 10, overhead 11, one-hand 10, plus a few bounce, lob and no-look. Steals per game normal.
- Tests: pass47.mjs (6 checks), passshots.mjs (picture of the no-look next to a plain pass).

## 0.48 — defensive stances by logic (src/defense.js)
The AI on-ball defender reads who he has and the moment, not just how far away the man is:
- PRESSURE (up on him, active hands, reaches more): a shooter (3PT 72+ out by the arc, counting a hot hand or ON FIRE), a loose handler (Handle 48 or less, away from the rim), anyone when the shot clock is under 4.
- SAG (a step off, reaches much less): a man who can't shoot (3PT 52 or less) out by the arc, or a quicker man (10+ Speed on the defender) who can't really shoot. Takes away the drive, gives up the jumper.
- DEAD: a picked-up dribble. He swarms it, and the man one pass away denies (sits in the lane).
- FORCE on top of it: on the wing to the sideline (he shades the middle), in the middle to the weak hand (lefties the other way). THE BOOK's "sitting on your right" still wins when it applies.
- The pose follows the stance (tight active hands / sag). On you, a line now and then: UP ON YOU, GIVING YOU ROOM, DEAD! DEAD!, FORCING YOU SIDELINE / YOUR WEAK HAND.
- How much a defender plays it grows with court level and IQ: SIDE COURT hardly at all, MAIN COURT about half, KINGS COURT all of it. Never in arcade, never for your own man (you play your own D).
- Drives (tests/drives.mjs) A/B on the same page with stances on and off: no real change at SIDE or MAIN COURT.
- Tests: stance48.mjs (8 checks).

## 0.63 — scout them back
- SHARPIE'S READ ON THEM: before a real game (not RUCKUS, online, practice or drills), a toast with each opponent's weapon and how to guard him (shooter, finisher, quick handle, passer, weak defender, lockdown).
- THE REGULARS: the book keeps your record against everybody you play (games, your wins, what he scores on you); it shows in the next read and on the SCOUTED page.
- docs/HANDOFF.md for whoever picks this up next.
- Test: tests/opp63.mjs (7 checks).

## 0.62 — the Block notices
- Street talk about your kicks: drop pairs get asked about, beat-up pairs get roasted, a big collection gets a mention.
- Your room's windows follow your clock: a day sky with clouds and sunlight on the floor, dusk, dawn, or the city at night.
- Test: tests/street62.mjs (10 checks).

## 0.61 — your rep on the Block, the film room
- THE POSTER: once Sharpie's book has you labelled, a wheatpaste goes up next to your tag on the back lot wall (your top label, your name, rank, and how the Block guards you).
- STREET TALK: about a third of the Block's chatter is about you, from your labels, the scouting report and your last five games.
- FILM BOARD (450 HC, home): a whiteboard with your shot chart and labels drawn on it; E opens Sharpie's book.
- CAREER HIGH FRAME (150 HC, home): your best game in a frame; E shows your lifetime numbers.
- Test: tests/rep61.mjs (12 checks).

## 0.60 — Sharpie's book, deeper (and the Block reads it)
- New in the book (real games only): release timing (early / green / late), clutch shots, pass types, pump fakes you bit on, what your man shoots on you, and a 30-game form log.
- WHO YOU ARE: up to three labels from your real numbers (SNIPER, SLASHER, CLOSER, STEP-BACK ARTIST, LOCKDOWN...).
- THE SCOUTING REPORT (MAIN COURT and up, not arcade/online): defenses press real shooters at the arc, sag off bricklayers, crowd a money step-back, read a go-to move, stay attached to spot-up shooters, pump fake you more if you jump at fakes, and switch their best defender onto a closer at game point. "THEY READ YOUR BOOK" toast before tip-off; every item says how to beat it.
- Book tabs: THE READ / MORE / FORM / SCOUTED. EXPORT copies the whole book as one line of JSON (paste it back for tuning).
- Test: tests/vip60.mjs (25 checks).

## 0.59 — polish (phone-size sweep)
- Toasts no longer sit on top of what you are reading on a phone: with a side panel open (phone, shop, player) they go bottom left, off the panel; with a dialog open they stay up top, off its text; in a game they sit under the stamina bars on the left, off the scoreboard and the buttons.
- The phone's tabs fit one row on a phone (THIS WEEK is WEEK, tighter tabs).
- Walking into your crib, the camera sat inside the gate's name sign, so a giant "ROOKIE'S" filled the top of the screen. The sign hides while the camera is in it.
- In a game on a phone, crowd speech bubbles are kept left of the buttons on the right (they showed through JUMP).
- Test: tests/polish59.mjs (6 checks).

## 0.58 — home, lived in (src/home2.js)
- STARTER ROOM: a room that has never been set up gets a floor mattress (NAP, daily), a milk crate with your phone charging on it (its screen blinks when you have unread texts; E opens the phone), a duffel bag and a boombox. Real pieces: move, store or sell them. Placed once; empty it and it stays empty.
- STARTER YARD: the same for an empty yard: two milk crates, a cooler, cones.
- TITLE SHELF (600 HC, DISPLAY): a gold cup per Saturday Classic, a silver cup per Contest Night (eight fit), your squad's name and level on top. E shows your titles. Your first title puts one in storage for free.
- SNEAKER WALL: beat-up pairs (condition under 35) show dirty.
- FIX: the name sign over your room's door showed through the faded wall backwards ("MOOR S'EIKOOR") when the camera was behind it. It now disappears with its wall.
- Test: tests/home58.mjs (14 checks).

## 0.57 — the Block reacts (src/world.js)
The street shows what is going on in the week and in your life (built when you walk onto the Block).
- THE DROP: a line of 3-5 people outside THE PLUG every day (the first one already wearing the pair), a DROP TODAY sign over the window with the day's pair on a shelf. Talk to the line: it points you to KICKS.
- CONTEST NIGHT (Wed): the money rack goes up by Sharpie with a banner on the back wall; a spot there enters the contest.
- BLOCK PARTY (Fri): bunting across the lot, balloons on the lamps, a DJ table with spinning decks, four more people dancing.
- THE SATURDAY CLASSIC (Sat): a bracket board by the Cages gate with the four teams and where you stand (semis / final / out / champs); it opens THIS WEEK.
- YOUR TAG: from rank 1, your name is sprayed on the back lot wall in your rank's colour, with your rank under it; any title (contest or Classic) adds a crown and the count.
- YOUR SQUAD: squad mates hang out by the Cages with a plate in the squad colour (name, squad, chemistry). Talk to them: a line by chemistry and RUN ONE AT THE CAGES.
- Test: tests/world57.mjs (16 checks).

## 0.56 — sneaker collecting (src/kicks.js)
Phone tab KICKS, run by a new contact, THE PLUG.
- THE DROP: one drop-only pair a day (the same for everyone; six of them, EXCLUSIVE to 1 OF 1). Raffle entry 40 HC. Odds by rarity 35% / 20% / 8% (+1% per heart with THE PLUG, up to +10%). The result comes by text after your next game, or the next morning. A win holds the pair at retail until you buy it.
- RESALE: three listings a day. Drop pairs 1.6-2.8x retail, shop pairs 1.1-1.5x. Sell your own pairs (not the ones on your feet): drops at 0.8x today's market, shop pairs at 0.45x retail, scaled by condition, deadstock (never played in) +25%.
- CONDITION: every real game in a pair takes 3. Under 35 they are BEAT UP and give half the boost (your own player only). CLEAN (30 + 20 x rarity HC) brings them back to 85; they are not deadstock again.
- COLLECTION: milestones at 5 / 10 / 15 / 20 / 30 pairs pay 150 x n HC and 40 x n Respect.
- Drop pairs are hidden from the drip shop (they still show in the closet once owned).
- Test: tests/kicks56.mjs (20 checks).

## 0.55 — block events (src/events.js)
- THE WEEK: three nights of their own on top of the daily event, in the phone under THIS WEEK (★), with the organizer's text that morning.
- WEDNESDAY · CONTEST NIGHT (Sharpie): one official round on the Money Rack against three shooters (names and scores seeded by the day: about 15-19, 11-15, 8-12). 1st +400 HC +80 Respect and a contest title, 2nd +200/+40, 3rd +100/+20. The rack's usual pay comes on top. Walking out of the round uses it. One a day.
- FRIDAY · BLOCK PARTY (Sal): every real game pays +30% Respect and +10% HC all day.
- SATURDAY · THE SATURDAY CLASSIC (Coach): a four-team bracket against three named teams. Street 3v3 if your squad has two mates, otherwise 2v2, on your best court. Semifinal win: +120 HC +30 Respect, into the final (tougher: +4 OVR, +0.08 AI). Final win: +600 HC × the court's multiplier, +150 Respect, a Classic title. Lose and you're out until next Saturday. A Classic game's results screen has no RUN IT BACK (the next round comes from the phone).
- Titles are kept in S.events.titles.
- Tests: events55.mjs (10 checks).

## 0.54 — your squad (src/squad.js)
- NAMING: in-game it is the SQUAD, because "crew" already means the online party (real people following you). The squad is your set of homies.
- START ONE: phone → SQUAD tab. Needs at least one homie (beat somebody on the ladder, beat Brennick, or meet people online). Name (18 characters) and a color. Up to two homies on it; drop and add any time (chemistry is kept if they come back).
- DEFAULT TEAMMATES: squad mates are picked first for your teammates in the Cages; the teammate button shows SQUAD and their chemistry.
- CHEMISTRY 0-100 per mate: +6 for a win together, +3 for a loss, + up to 4 for your assists. STRANGERS / KNOW EACH OTHER (25) / IN SYNC (50) / TELEPATHIC (80). On the court a mate's AI level goes up by chemistry/100 × 0.2 (capped at 1).
- WEEKLY GOALS: three a week (Monday start, the same for everyone that week) from: win 3, play 5, 8 assists, 30 points, a skunk, two grade A's. Each pays HC and squad rep once.
- SQUAD LEVELS 1-5 at 0 / 100 / 260 / 480 / 800 squad rep (+12 a win, +5 a loss, + goals). Squad games pay +3% HC per level above 1.
- After a squad game, one of the mates texts you (phone).
- Tests: squad54.mjs (9 checks).

## 0.53 — your phone (src/phone.js)
- THE PHONE: the 📱 button (next to the map), O on a keyboard, or PHONE on the map. A red badge counts unread texts. Tabs: TEXTS (threads, newest first), THIS WEEK, PEOPLE.
- MORNING TEXTS: the first time you are out in the world each day, Trey texts the weather and the day's event, and one of the regulars invites you to a run at THE CAGES, THE ROOF or YOUR CRIB.
- RUN INVITES: play a game at that court that day and it pays the invite on top of the game (+60 HC, +12 per heart point with whoever sent it; half if you lose; +10 / +4 Respect). Once a day. Shows in the game's notes.
- REACTIONS: after every real game one person texts about the most notable thing in it (9+ points: Sharpie; 2+ dunks: Bottie; broke ankles: Old Head; 4+ assists or a teammate grade A: Coach; 2+ blocks: Nexx; skunked or a cold shooting loss: Coach; a skunk win: Trey; otherwise Sal, Aaron or Old Head).
- REPLIES & HEARTS: most texts have two replies. Replying (and showing up to their runs) raises how much that person likes you (0-10, shown as five hearts). Whoever likes you most is the likeliest to send the day's invite, and their invites pay more.
- THIS WEEK: seven days ahead, each day's event and weather (the same hash the game uses), with today's invite.
- Tests: phone53.mjs (11 checks).

## 0.52 — pick & roll reads (src/pnr.js)
- COVERAGE BY LOGIC, called when the screen is planted (both defenders AI): TRAP on a star handler (Handle + shot + Layup) against a smart defense with clock left; SWITCH when the two defenders are within 7 cm and the big can guard (Perimeter D); DROP when the handler can't shoot it; HEDGE when he can and the big has feet (Speed + Perimeter D); otherwise FIGHT OVER. The call shows over the screener's man when a person is in the action.
- THE COVERAGE PLAYED: drop = the big sits in the paint between the ball and the rim, the man on the ball goes under; hedge = the big jumps out on the ball for 0.9 s then recovers; trap = both on the ball for ~2 s; over = fights over; switch = men traded on the spot (the old random trade on a screen hit is off while a coverage is live).
- POP OR ROLL: a screener with Three 60+ (nAtt 0.45) pops to the arc against a drop, against fight-over if he really shoots it, or on a switch when he isn't bigger; otherwise he rolls (or short-rolls out of a trap, as before).
- THE AI HANDLER READS IT: the pocket pass BEHIND THE HEDGE / OUT OF THE TRAP to the free roller; against the drop, hit the popper or PULL UP vs DROP in the space; off a switch, drive the big (BIG ON AN ISLAND) or feed the screener posting a small (SMALL ON ME, into the 0.51 post game).
- THE REJECT: his man jumps the screen side before it is set: the handler goes the other way, the screen is waved off, his man is slowed 0.3 s (REJECTED IT). AI and user.
- THE SPLIT: driving through the gap between the hedge and his man (0.9-2.4 m apart) at speed: Handle against their Steal and the gap. Made it, both slowed 0.4 s (SPLIT IT); didn't, one of them reaches.
- Not in arcade. Tests: pnr52.mjs (10 checks).

## 0.51 — the post game (src/post.js)
- THE READ: when a post move starts, the man on your back is read. LEANING (you backed into him and he held: his weight is on you), OFF (more than ~1 m off you), SHORT (you are 7+ cm taller), or TIGHT.
- THE MOVE AGAINST IT (contest multiplier, kept for the shot or finish that follows): drop step / spin on a leaner x0.55 and he is slowed 0.35 s (HE WAS LEANING); drop step into a man waiting off you x1.2 (HE WAS WAITING); turnaround / fade with room x0.65 (ALL THE ROOM), on a tight man x1.1; hook over a shorter man x0.65 (OVER THE TOP), into a taller man x1.25 (INTO HIS LENGTH).
- THE DOUBLE by logic: a help man leaves his man to double a post-up only on a real threat (Close + Strength against the post defender's Interior D + Strength, deeper is scarier) and only if his own man can't punish it (a shooter is not left: STAY HOME). He comes from the blind side, hands up (DOUBLE TEAM). A post-up that isn't worth doubling no longer pulls the old help-at-the-rim collapse.
- KICK OUT: the AI post man reads the double once and kicks it to whoever it left open (45-95% by level).
- AI MOVE CHOICE: at the end of a back-down, the AI picks the move the read calls for (turnaround on a man off him, drop step close in, hook over a smaller man or from further out).
- FACE UP: flicking sideways from outside drop-step range now squares up to the rim (it used to shove you sideways). Put it on the floor within ~1 s against a slower man (Speed, Handle, Accel against Speed, Perimeter D) and he is slowed 0.45 s (FACE UP, GONE).
- Not in arcade. Tests: post51.mjs (8 checks).

## 0.50 — footwork & fakes (src/footwork.js)
- WHO BITES is a read, not a coin: the defender's discipline (Perimeter D, IQ, level), how much he respects your shot from that spot (your Three / Mid / Close there; a non-shooter gets NOT BUYING IT), how hard he is running at you (a hot closeout bites more and FLEW BY carries him past), how close he is (nothing past ~2.3 m), and how many you have shown (x0.55 each; SEEN IT). Sold from triple threat x1.1, a dead-ball pump x0.8, late clock +0.15. User defenders decide for themselves.
- UP FAKE, GONE: a man who bit, and you go by him within ~1 s (a drive from triple threat, or the AI going by), can't recover (slowed 0.75 s).
- THE JAB: from triple threat (user, holding it), a stick tap under 0.14 s is a jab, not a dribble. A defender who fears your first step (Handle, Speed, Accel against his Speed, Perimeter D) slides back and gives ~0.4 m for a second (GAVE GROUND); repeated jabs lose it. Holding the stick, or sprint, still starts the dribble (now 0.14 s later).
- THE PIVOT: a dead ball can move about 1.2 m/s within 0.45 m of where it was picked up (it used to be frozen, facing only).
- STEP THROUGH: dead ball, you just faked, he bit and is still up within ~1.9 m: push toward the rim and it is a hop into a finish (inside 4.5 m) or a jumper.
- AI: a shooter pumps a man flying at him at the arc; once one bites it drives. The old random fake is now rarer and mostly for shooters. (The AI has no triple threat, so it doesn't jab.)
- Not in arcade for the AI pump. Tests: foot50.mjs (11 checks).

## 0.49 — rebounding depth (src/rebound.js)
- READ THE MISS: while the shot is up, a good rebounder (Rebounding, IQ, level) reads it off the shooter's hand. Short (front rim) comes back out toward the shooter, long (back iron) goes over to the far side and low, an about-right miss spreads out in front of the rim, and all of it is longer off longer shots. The spots are fitted to 90 real misses from the wing; the read spot is about 0.6 m nearer where misses come down than the old spot. A bad rebounder just goes to the front of the rim like before.
- THE LONG ONE: on a three, the best-reading teammate who isn't chasing hangs at the long-rebound spot (about 4.6 m out on the shooter's side).
- TIMING: high in your jump when you get there beats on the way up or down (a mistimed jump is only a little better than standing). A high one on your board: SKIED FOR IT.
- OFF HIS HANDS: a stronger man (Strength, Rebounding, against the board man's Strength, Rebounding, a bit of Handle) right on a rebounder can RIP IT AWAY, up to 30%. Counts as contact (THE BOOK: "Ripped a board away", opens TALK).
- KEPT IT ALIVE: up in traffic on the offensive glass, near the rim, and he can't hold it: he taps it up to himself instead of tipping it out.
- Not in arcade. Tests: reb49.mjs (7 checks).
