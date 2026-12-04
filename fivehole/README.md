# FIVE HOLE — Pocket Lantern vs Mistake Bay, on ice

Arcade 3-on-3 hockey in the Pocket Lantern / Mistake Bay universe, built on the
Rootdeep 64 engine (the same engine, models and roster as the fighter), with
the systems from GOT NEXT and ON TWO.

`index.html` is the whole game: one file, no network, no build tools needed to play.

`LORE.md` is the book of everything: every place, person, line, item and trophy, and what each one is a reference to.

## v0.11.0 — the computer gets hands, rivals talk, and P-U-C-K

**The computer stickhandles.** CPU carriers now use the same analog stickhandling you do: the puck rides on the
side away from the nearest stick, and the better a skater's hands (and the harder the rink), the more often they
**dangle** when someone closes in. That's the same double-crossing whip a person does, so poke checks against it
land at the lower dangle rate. Their shots are mixed: **snap** shots off the rush, **wrist** shots
(the rolled, truer one), **slappers** when they have time and room, and the plain wind-up. On the rig, six
CPU-vs-CPU games came out at 80 snaps, 112 wrists, 17 slappers and 65 plain shots, with 99 dangles. v0.10 was 11 snaps and
132 plain wind-ups with no dangles.

**Fixed:** after your first wrist shot, every later wind-up also counted as a wrist shot (the roll flag never
cleared). It clears every frame now.

**Rivals.** Every Pocket Lantern face has an opposite in Mistake Bay (Will and Zeke, Erin and June, Marcus and
Brick...). When opposites are on the ice against each other:
- the booth opens on them (*"BAD BLOOD TONIGHT: WILL, ZEKE." / "I'VE SEEN THE GROUP CHAT, HAL. YOU DON'T WANT TO."*)
  and the Mistake Bay one gets the first word in;
- flattening your rival gets its own call (*"{n} LEVELS {m}!" / "THAT'S NOT HOCKEY, HAL. THAT'S HISTORY."*) and a burn;
- a goal on your rival's shift gets its own call, +15 juice, and usually a burn.

The burns are the trash-talk lines that sat unused in Mistake Bay's line book, plus new ones written for Pocket
Lantern in each skater's voice (Will: *"PATCH NOTES, ZEKE: YOU LOST."*). Any big hit has a one-in-five chance of a
burn at whoever went down. Your record against your own rival is kept forever and shown on the results screen.
Beating them five times is the new trophy, **BAD BLOOD** (300 HC).

**P-U-C-K** (in Merv's drills): the playground letters game, on ice, against Big Merv.
- The setter shoots from anywhere. Make it and the other one has to match it: same spot, same shot (SNAP, WRIST or SLAP).
- Miss a match and you take a letter. Four letters spells PUCK.
- Merv calls his own spots out loud ("THE POINT. SLAP. LIKE IN THE OLD DAYS.") and you match from a glowing ring.
- With the buttons, a tap is a SNAP, a short wind is a WRIST and a full wind is a SLAP. The word shows as you wind, green if it's the call.
- Medals for winning with letters to spare. If you are Merv, you play Old Thornback.

On the rig, with a robot shooting for you, makes ran 40–55% for both sides, and a game takes one to four minutes.

## v0.10.0 — the real skill stick, a sharp picture, wider ice

**The skill stick, done the way EA's NHL games do it** (NHL 25's own control list: snap shot = right stick up,
wrist shot = down then roll up, slap shot = down then up; the deke modifier on LB). The right stick is now the
stick itself, not a set of gestures:

| | Right stick |
|---|---|
| Stickhandle | hold it left / right: the puck goes there, out wide at full tilt (pokes from the far side mostly miss) |
| Dangle | whip it across the middle twice inside 0.6 s: pokes work about 40 % less for a moment (46 % → 28 % measured) and a shot straight after is OFF THE DEKE |
| Snap shot | flick up: quick, from wherever the puck is |
| Wrist shot | down, round a side, up: a third tighter on target (measured scatter 1.09 → 0.72) |
| Slap shot | down, then straight up; hold down longer for more |
| Fake | down, let go |
| One-timer | hold down or up before the pass gets there |
| Body check (no puck) | flick at them |

The named moves (deke, toe drag, between the legs, spin-o-rama, lacrosse, one-handed reach) now need the **DEKE
modifier**, the way NHL keeps them on LB, so ordinary stickhandling never sets one off by accident. Pad: hold LB
(SUPER moved to Y). Keys: hold L. Phone: your right thumb is already on the stick, so DEKE is a tap: tap it (it
lights up), then do the move within a second. The DEKE button now shows in two-stick mode, above the right stick
(it is CHECK when you do not have the puck). The line under the stick, HOW TO PLAY and THE MOVES all say the new
inputs. Online: the guest's stickhandling and wrist shots go over the Link.

**A sharp picture.** The 3D used to be drawn at 240 lines and stretched, which is the fuzz. It is now drawn at the
screen's own resolution (up to 2x on a phone, capped at about 1.7 million pixels) with smoothed edges (MSAA). If the
frame rate drops under about 42 fps for a second and a half it steps the resolution down 15 % at a time (to 45 %
at the least) and climbs back when there is room. OPTIONS > GRAPHICS: SHARP or RETRO 240 (the old look).

**Better light.** Lighting is worked out per pixel now, not per corner: a soft sky/ground ambient, a key light that
wraps, a specular sheen and a rim light on everybody. The ice is glossy: it catches glints off four lamps in the roof
and gets a sheen at low angles.

**Reflections in the ice.** Skaters, goalies and the puck are mirrored in the sheet (drawn only where the ice
is, faded as they get further from it, 20 % strong), on every rink and on the Pond. OPTIONS > ICE REFLECTIONS.

**Wider ice.** The sheet is 172 wide instead of 144 (about NHL-to-Olympic proportions), same length; corners a
touch rounder, faceoff circles moved out with it. Everything built off the rink's size (boards, glass, crowds,
the Dome's walls, the Cage's fence, the Pond's snow banks) follows.

Also: the PLAY chip no longer overprints itself on sharp screens.

Rig: every right-stick motion driven frame by frame (stickhandle both ways, slow swing, dangle, snap, snap from the
side, wrist both ways round, short / long / through-the-middle slap, fake, all six modifier moves held, the phone
tap-then-move, a late tap that has run out); poke odds against a dangle; wrist vs snap scatter; landscape and
portrait phones (iPhone 13 emulated) on the Pond, Lot and Dome; the whole regression set (flows, AI soak in every
mode, online two-tab, fights, Cup, drills, replays, badges). Not tested: a real phone's GPU and frame rate with the
new resolution, and how the stick feels under a real thumb.

## v0.9.0 — rink smarts and replays

Two more from GOT NEXT, done for hockey.

**RINK SMARTS** (GOT NEXT's street smarts badges). Every game you finish earns XP in four kinds of hockey, from
what you did in it: FINISHING (goals 30, shots 5), HANDS (moves 7, goals off a move 20), PLAYMAKING (assists 30,
passes 3), DEFENSE (checks 12, takeaways 15); a win is worth 25 % more. 100 XP is a point. Points buy badge tiers in
LOCKER ROOM > RINK SMARTS: BRONZE, SILVER, GOLD, ICED OUT for 1, 2, 3 and 4 points, each tier also needing one of
your attributes at a set level (the GOT NEXT rule). Thirteen badges, all real in the sim, all small per tier:

| Badge | Kind | Per tier |
|---|---|---|
| SNIPER'S EYE | Finishing | shot spread 8 % tighter |
| QUICK RELEASE | Finishing | wind-up loads 12 % faster |
| ONE-TIMER | Finishing | goalie 3 points worse on your one-timers |
| GARBAGE MAN | Finishing | goalie 3 points worse on your shots from in tight |
| SILK MITTS | Hands | moves come back 10 % sooner |
| VELCRO | Hands | pokes and lifts on you 4 points less likely |
| FLASH THE LEATHER | Hands | goalie 3 more points worse on a shot off a move |
| TAPE TO TAPE | Playmaking | passes 15 % truer and 4 % quicker |
| VISION | Playmaking | goalie 2.5 points worse on shots off your passes |
| PICKPOCKET | Defense | your pokes and lifts 4 points more likely |
| THE WALL | Defense | +6 checking power |
| IRON CHIN | Defense | 12 % shorter knockdowns |
| MOTOR | Defense | turbo burns 8 % slower |

Only your own skater carries badges, and not online (the Link stays even).

**Goal replays.** After a goal (not in the shootout, drills, free skate or online) the last 3.5 seconds play again
at 60 % speed from low on the boards, letterboxed, with REPLAY and who scored. Tap or any button skips it.
OPTIONS > GOAL REPLAYS turns them off.

Rig: a goal goes to the replay and then the faceoff; skip works; replays off, shootout and drills record nothing;
badges bought through the menu (points spent, attribute gate, not-enough-points refusal); a save without the new
fields loads; XP and points show on the results; SNIPER'S EYE ICED OUT measured at about half the shot scatter
(80 shots each); a 12-game AI soak with every badge at ICED OUT and with none, no errors; the full old regression
set and the two-tab online game pass.

## v0.8.0 — the moves

Modelled on the skill-stick moves in EA's NHL games (EA's NHL 21–25 control lists: toe drag, between the legs,
lacrosse deke, spin, one-handed dekes, saucer and drop passes, puck protection, stick lift). Everything is on the
right stick as a short motion, starting with a side flick:

| Move | Right stick | What it does |
|---|---|---|
| Deke | side | quick stickhandle that way (as before) |
| Toe drag | side, then pull back | puck dragged back across you; can't be poked; shot right after it is OFF THE DEKE |
| Between the legs | side, then the other side | through your skates; can't be poked; checks miss 70 % |
| Spin-o-rama | side, round the bottom to the other side | full turn with the puck; can't be poked; checks miss 85 % |
| Lacrosse | side, over the top to the other side | puck up on the blade for 1.6 s, can't be poked; flick up to throw it in. From beside the net (the Michigan) the goalie saves less than half as often |
| One-handed reach | hold a side | puck out wide; pokes from the other side work a third as often |
| Shot off a deke | side, then up | deke and shoot in one motion |

- **OFF THE DEKE**: a shot within 0.7 s of a toe drag, between the legs or spin goes higher and the goalie saves 12
  points less often.
- **Saucer pass**: hold PASS and let go. It flies over sticks; only the man it is for can take it in the air.
- **Drop pass**: PASS while pulling the left stick back against your skating. Left for whoever is behind you.
- **Stick lift**: a poke from behind works better (about 70 % against 55 % from the front). A slow carrier half
  turned away from you is protecting it (worse odds).
- **Buttons scheme**: DEKE twice fast = between the legs, DEKE pulling back = toe drag, DEKE with TURBO held =
  spin, hold DEKE = lacrosse (SHOOT throws it).
- The computer's carriers use them too (about 2.5 moves a minute in a 3 on 3, and the odd lacrosse try behind the net).
- The move's name pops up over your skater as you do it. MENU > THE MOVES and DRILLS > THE MOVES list them all.
- Online: the guest's moves go over the Link; the lacrosse and reach show on both screens.
- Trophies: THE MICHIGAN, OFF THE DEKE, DANGLER.

Rig: each gesture driven frame by frame and checked (deke, toe drag, between the legs, spin, lacrosse and the throw,
reach, shot off a deke, and the old wrist / slap / fake); pokes against each move (0 % steals during a move, 55 %
from the front, 70 % from behind); saucer, tap pass and drop pass; the four button-scheme moves; a guest's moves
reaching the host; AI soak of 8 games (save percentage about 60 %, one lacrosse goal).

## v0.7.0 — drills, homies, play calls

- **Merv's drills** (GOT NEXT's drills board). Merv's door is now DRILLS: the Shootout plus four more, each with
  bronze / silver / gold. The work pays every time (base + per point); a medal pays once, the first time you reach it.
  - TOP SHELF: pucks dropped round the zone, 45 s, skate to one and shoot at the empty net. Lit side of the net 2,
    the rest 1, nothing from inside the hash marks. Medals 10 / 16 / 22.
  - ONE-TIMERS: June feeds from the corner, a minute against a goalie. Medals 3 / 6 / 9 goals.
  - THE WEAVE: six gates with the puck, then score. Fastest time. Medals 11.5 / 9 / 7.6 s.
  - KEEP-AWAY: two checkers, 45 s, a point for every second it is on your stick. Medals 12 / 20 / 30.
- **Homies** (GOT NEXT). Every game with a linemate counts: 3 games LINEMATE (+2 to all their attributes on your
  line), 8 HOMIE (+4), 20 DAY ONE (+6). A win with them pays CHEMISTRY (12 HC per level on the line). MENU >
  YOUR LINE lists them. Not counted online.
- **Play calls** (GOT NEXT's 1 / 2 / 3, ON TWO's huddle). Tap the PLAY chip under MENU, or keys 1 / 2 / 3:
  SPREAD (normal), CRASH (both linemates go to the net when your side has it), HOME (they stay back).
  Only in 3 on 3, and only your AI linemates listen. No pad binding yet.
- Four trophies: RINK RAT, PODIUM, ALL GOLD, DAY ONES. No scraps during drills.

Rig: each drill run start to results by scripted input (a near-perfect script gets 25–28 in TOP SHELF, 6.0 s in
THE WEAVE, 4 in ONE-TIMERS; a deliberately bad one gets 3–8 s in KEEP-AWAY), so the medal lines are estimates
until a person has played them.

## v0.6.0 — a bigger barn

- **Bigger ice**: skaters, sticks and the puck carry are drawn at 0.8 on the sheet (goalies a little bigger), bodies
  bump at 8.2 instead of 9.4, so the same rink plays about a quarter bigger: more room to pass and cut. Menus,
  line-ups and the draft still show everybody full size. `SKS` in `rink.js` is the one number.
- **The Dome is a building now**: stands behind both nets (what you look at all game with the new camera), an upper
  deck down both sides, walls all round, a lit board and banners over each end, lamps in the roof. The Cage gets the
  end stands too.
- **Hockey dressing**: ads along the inside of the boards (Lot, Cage, Dome), posts holding the glass, a red lamp
  behind each net that strobes on a goal, a centre-ice logo, neutral-zone dots.
- **Ice**: each skater leaves a faint smear of team colour on the sheet (reads as wet ice), snow sprays off the
  blades on a hard stop or cut.
- **Puck**: drawn 30 % bigger, and a loose puck has an orange ring pulsing round it.
- Camera retuned for the smaller skaters (back 97 / up 54).

Rig numbers after this: you on screen 100 %, puck 98–99 % (Dome, both orientations); AI soak in every mode finishes
with ordinary scores; flows, gestures, online and scraps re-run clean.

## v0.5.0 — the GOT NEXT camera

The camera now sits behind your skater and looks up the ice at the net you shoot on, in both phone orientations,
the way GOT NEXT's match camera works: it follows you, leans 25–42 % toward the puck (more on a shot or a loose
puck), leads your skating a little, the aim point never jumps, it drops back if the puck gets behind you, pushes in
a touch on a rush and in slow motion, and pushes in on the scorer after a goal. Up on the left stick is always up
the ice. Online, each player sees it from their own end. The Pond is a third-person chase camera that swings round
behind you as you skate. Options > CAMERA: FOLLOW YOU (default) / TV (SIDE ON) / HIGH UP-ICE (the two old ones);
saves from before this version are put on FOLLOW YOU once.

Rig numbers (AI playing your skater, a full game): you on screen 100 % of live play, puck 98 % in both orientations.

## v0.4.0 — two sticks

The default controls are now two sticks, modelled on the Skill Stick scheme in EA's NHL games: the left stick is
your feet and the right stick is your stick. Options > CONTROLS switches back to buttons; the buttons (and J/K/L)
keep working in both.

| | Right stick | Keys |
|---|---|---|
| Wrist shot | flick up | Up arrow |
| Slap shot | pull back (it winds up), then push up | Down, then Up |
| Fake shot | pull back and let go (the goalie may bite) | Down, release |
| Deke | left / right, the way your skater is facing | Left / Right |
| One-timer | hold up while a linemate has it | hold Up |
| Body check | flick at them (no puck) | arrows |
| Win the draw | pull back as the puck drops | Down |
| Scrap | up big one, down jab, left/right duck | arrows |

Touch: PASS, TURBO and SUPER stay as buttons; SUPER turns into POKE when you do not have the puck. A line under
the right stick says what it does right now. Pad: RT pass, RB poke, LT or L3 turbo, LB super.
Shots use "always up" (the stick's own up is toward their net) whichever camera is on; checks go where you point
on screen. Aim with the left stick. Faceoffs are now a timing draw for everybody (SHOOT on the drop in button mode).
The guest's stick gestures travel over the Link too.

## v0.3.0 — the loop, checked against ON TWO and GOT NEXT

Loop: title (CONTINUE / NEW PLAYER) -> build or pick -> the Pond -> a door -> HOW HARD / WHERE / BET / LAST CALL ->
draft against the other captain -> game -> pay, grade, box score, RUN IT BACK -> back out of the same door -> spend -> rank up.

- From ON TWO: HOW HARD (Rookie x0.7 / Pro / Legend x1.5 pay, AI and opponents scale), alternating draft from one
  shared group on the boards (you pick, their captain picks, AUTO available), bets pay more the bigger they are
  (x1.5 / x2 / x2.5 / x3), puck of the game, records.
- From GOT NEXT: title Continue / New player, RUN ONE NOW for a first-timer with button hints during the first game,
  "WIN ≈ HC · Respect" on the setup panel, your line grades you A–F (A +60, B +35, C +15), box score, one daily event
  the same for everyone (Payday, Big Crowd, Ruckus Night, Breakaway Day, Bad Blood, Vern's sale, Open Cup),
  Shootout medals, auto-pause when the tab is hidden, you come back out of the door you went in by.
- Not carried over (deliberately, so far): homies / crews, crib, drip closet beyond sticks and cellys, drills board,
  local two-pad head to head, play calls for your line.

## v0.2.0

- **Gloves off**: flatten the same skater twice and they may come looking for you. A close-up scrap in the
  fighter's style: JAB (shoot), BIG ONE (pass, slow, hits for two, a jab stops it), DUCK (deke). Four hits each.
  Winner gets a full SUPER meter, loser sits twenty seconds. One a game, two in Ruckus. Works online.
- **The North Coast Cup** (The Elder, bottom of the pond): 150 HC to enter, three rounds of 3 on 3 at the Lot,
  the Cage and the Dome, a new draft each round, lose once and you are out. 2000 HC for winning it.
- **Percent done** on the Board: trophies, Ladder, rank, sticks and cellys, the Cup.
- Four more trophies, one more contract, name tags stay on screen, page thumbnail.

## What is in v0.1.0

- **Who you are**: pick any of 40 roster faces (their supers come with them) or build your own
  (name, side, style, skin, hair, hat, colours, height, build, face).
- **The Pond** (walk-around lobby, like the Block / the Corner): skate up to a host.
  - June — PICK-UP 3 ON 3 (first to 5, win by 2, cheap shots sit 15 s)
  - Beef — RUCKUS (no whistle, power-ups on the ice, first to 7, pays x0.75)
  - Mayor Glenn — THE LADDER (1-on-1 + goalies, six rungs per side)
  - Merv — SHOOTOUT (five breakaways, 20 HC a goal)
  - Lil Cache — THE LINK (online: see who has the page open, VERSUS or SAME TEAM)
  - Pappy — THE BOARD (three daily contracts, 20 trophies, your numbers)
  - Mama — LOCKER ROOM (upgrades, stick, celly, change player)
  - Vern — PRO SHOP (sticks with buffs, cellys; rank-locked)
- **Setup like ON TWO**: choose the rink, bet with Brick, buy a one-game boost, then
  draft two linemates off the boards.
- **Money and rank like GOT NEXT**: HC (start 600), Respect, 8 ranks (Nobody → Immortal),
  4 rinks that open by rank (The Pond, Gas-N-Go Lot, The Cage, The Dome) with tougher AI and bigger pay.
- **The booth**: Hal and Nigel call it.
- **Save**: on the device, to the cloud when the page allows it, and as a text save code (Options).

## Controls

Two sticks (the default, Options → CONTROLS):

| | Touch | Keys | Pad |
|---|---|---|---|
| Move | left stick | WASD | left stick |
| The stick: stickhandle / shots / checks | right stick | arrow keys | right stick |
| Deke modifier | tap DEKE, then the move | hold L | hold LB |
| Turbo (hold) | TURBO | Shift | LT / L3 |
| Pass / call for it (hold = saucer) | PASS | K | RT |
| Poke check | POKE | J | RB |
| Super (meter full) | SUPER | I | Y |
| Menu | MENU | Enter | Start |

Buttons scheme:

| | Touch | Keys | Pad |
|---|---|---|---|
| Move | left stick | WASD | left stick |
| Turbo (hold) | TURBO | Shift | RB / RT |
| Pass / call for it | PASS | K | A |
| Shoot (hold, let go) / poke check | SHOOT | J | X |
| Deke / body check | DEKE | L | Y |
| Super (meter full) | SUPER | I | LB / LT |
| Menu | MENU | Enter | Start |

Phone held tall: the controls sit on a deck underneath the picture. The camera is behind your skater either way;
Options → CAMERA has the old side-on and high cameras.

## Building

    python3 build.py      # src/* -> index.html

`src/engine.js`, `src/roster.js`, `src/models.js` are lifted unchanged from
Pocket Lantern vs Mistake Bay (the fighter) so the look is identical; the hockey
stick replaces each fighter's weapon. Everything else is new:
`core.js` (save, sound, input), `rink.js` (data, custom player, skating poses, rinks),
`sim.js` (the game, AI, camera), `stick.js` (two-stick gestures), `moves.js` (dekes and skill moves), `ui.js` (screens), `scrap.js` (scraps, the Cup),
`loop.js` (setup, draft, results), `drills.js` (drills, homies, play calls), `net.js` (the Link), `main.js`.

## Roster notes

- Bibi and Ben-Gvir are on the fighter's roster but are left off the ice here
  (`cut` flag set in `main.js` boot). One line to put them back.
- The fighter's super-scene extras are not built.

## State of testing (rig, not a phone)

Verified in headless Chromium: title → roster pick / creator → pond → station → setup →
draft → a full game → results and pay; all four rinks, Ruckus, Ladder rungs 1 and 6,
Shootout by AI-vs-AI soak (games run 2–4 minutes, no errors); keyboard play (scored a goal by hand);
iPhone-13 portrait layout with touch deck; two-tab online game with a mocked room (invite →
accept → guest pad drives their skater → final horn → both get results).

v0.2.0 rig checks: a scrap played by touch on the iPhone-13 layout, AI soak with scraps, all three Cup rounds paid out, online regression.

v0.11 rig checks: CPU stickhandling and shot mix by CPU-vs-CPU soak, rivalry calls and burns in a Will-vs-Zeke game, the
rivalry record and BAD BLOOD trophy through a Cup run, P-U-C-K played to the end by a scripted shooter (both outcomes), and the
button shot types (tap / short / full wind) by keyboard.

Not verified: feel on a real iPhone, real claude.ai room latency, cloud save against the real db.
Online is host-authoritative with no guest-side prediction, so the guest will feel the lag.
