# Development log: every commit on the Game repo, oldest first

Full commit messages. They are written for players and say what was tested.

## 2026-11-14 01:38:23 +0000  `e2344a75`

Add North Coast Knockout, a 2D fighter, as cartridge 2

Import the Pocket Lantern console (Sprouts) as split sources under src/
with a small build script, and add a second cartridge: a one-on-one
fighter with 8 fighters, 8 stages, specials, supers, finishers, arcade
and quick-fight modes, CPU opponents and chiptune music.



## 2026-11-14 04:40:30 +0000  `c22a279f`

Knockout: GBA-style sprites, second specials, direction+button controls

Taller shaded fighters with dithered skies, a second special for every
fighter on forward+Select (Mazel Tov Laser, Towel Whip, Shiba Plane,
Clanker Guns, Chain Stun and more), double-tap dash, and renames to
Lil Bottie and Corbin.



## 2026-11-14 15:44:29 +0000  `b1e05bd5`

Knockout: four-button layout, heavier hits, Marcus, per-fighter moves, battle theme

- X and Y face buttons appear only for this cartridge; super moves to
  Select, so nothing needs two buttons at once
- More impact: higher gravity, longer hitstop, white hit flash, victim
  shake, stronger screen shake, zoom punch, landing dust
- Every fighter gets named basic attacks and a move list screen
- Louie: Chomp, Need More Loaf, Zoom Zoom Zoom, Turbo Zoom, Judgement
- Erin: redrawn head, Bean Dip launcher
- Marcus replaces Points: wrench, plunger, drain snake, Dab Cloud,
  Double or Nothing, Hydro Jet, Flush-ality
- Retro Battle Theme is the only track in this cartridge



## 2026-11-14 15:51:41 +0000  `30fd20ee`

Bring in the Sprouts changes from the live console

Another session republished the console with Sprouts updates (Marcus's
Waterworks lines and dap, Thornback scene, camera and scene work). Take
that Sprouts code as the base and keep the Knockout input hooks on it.



## 2026-11-14 11:56:57 -0500  `2ce413de`

Pocket Lantern v0.1 (pre-alpha): pause point before importing new cartridges



## 2026-11-14 12:16:15 -0500  `7d75a9e9`

Pocket Lantern v0.1: add standalone music files as a manual backup



## 2026-11-15 02:25:58 +0000  `e849d672`

Add Knockout dev timeline

Dated history of the fighter cartridge, matching each commit to the
artifact version it was published in, up to Pocket Lantern v0.1
(live Version 19).



## 2026-11-15 00:53:56 -0500  `f1e3f600`

Add muse/ dev resources (1/3): message to Claude, Pocket Lantern handoffs, timelines, command log, design/research docs, source module, art + music scripts, all test rigs — new folder only, no existing files touched

## 2026-11-15 00:54:46 -0500  `3be6654a`

Add muse/ dev resources (2/3): Sprouts+Rootdeep.html — the handed-off two-cartridge game file

## 2026-11-15 00:58:04 -0500  `3e1ae54e`

Add muse/ dev resources (3/3): Sprouts+Rootdeep+Sproutwild.html — the full trilogy game file (Sproutwild v4.7)

## 2026-11-15 02:09:25 -0500  `616b3d22`

Add muse/send-folder: Will's living Pocket Lantern send folder (how-to + readme)

## 2026-11-16 08:52:22 -0500  `292019a9`

muse: add Thornwatch v3.4 docs (changelog, research, playtest)

## 2026-11-16 08:53:22 -0500  `242a9c11`

muse: add Thornwatch v3.4 game file (quad cartridge, slot 4)

## 2026-11-16 09:34:25 -0500  `f328c670`

Thornwatch v3.5 docs: changelog, BTD6-first research, playtest + text audit

## 2026-11-16 09:40:44 -0500  `6ac8950d`

Thornwatch v3.5 game file: three gardens, farm/grands/powers/training, modes, endless

## 2026-11-16 19:40:18 -0500  `c623acc2`

Thornwatch v3.7 (noob round): changelog + playtest + fun research

## 2026-11-16 19:40:33 -0500  `9d216c92`

Thornwatch v3.7 game file (noob round)

## 2026-11-16 23:26:51 -0500  `6b1bfacf`

muse: Thornwatch HANDOFF.md — current status, Will's standing directions, open items, update process

## 2026-11-17 00:18:01 -0500  `346b7298`

Scrub personal bio paragraph from MESSAGE-TO-CLAUDE.md (owner request)

## 2026-11-17 16:41:28 +0000  `02465879`

Thornwatch: handoff cleaned up, v4 direction added, research round v4.0



## 2026-11-17 16:45:26 +0000  `3ec82a42`

Thornwatch: read-first pointer, universe notes for v4, Pocket Lantern progress document



## 2026-11-17 16:47:50 +0000  `9c4fde8d`

Progress estimates corrected: Rootdeep 40%, Sprouts and others below it, Patch & Plate named as the cooking game



## 2026-11-17 16:50:15 +0000  `dbad9bee`

Progress: Sootborn added, working notes from Will



## 2026-11-17 16:52:16 +0000  `59cd112b`

Pocket Lantern: static cleanup report (dead functions, dead copies, dead branches)



## 2026-11-17 16:52:49 +0000  `3aef83c2`

Cleanup report: all games checked, false alarms cleared



## 2026-11-17 16:53:35 +0000  `642a0d35`

Progress: resume list for when usage is back



## 2026-11-17 16:54:22 +0000  `797554c1`

Progress: backlog wording, nothing forced to happen first



## 2026-11-17 17:00:50 +0000  `aba10cfe`

Decisions from Will: Derek kept as recurring, reuse rules, Bessie, fighting game feeds other games, monster art later



## 2026-11-17 17:05:16 +0000  `f6de6231`

Pocket Lantern: refinement list for the slice up to the cottage



## 2026-11-17 17:07:20 +0000  `05692ede`

Refinement list: castle puzzle and Buddy Barn gate before the first alpha



## 2026-11-17 17:09:14 +0000  `0de5d5c0`

Pocket Lantern: resource map from the code, with Data Center and Buddy Barn history



## 2026-11-17 17:11:35 +0000  `e9fc881d`

Ideas: expeditions for overflow sprouts and buddies (idea, not built)



## 2026-11-17 17:13:04 +0000  `c7186a4a`

Refinement: tutorial battle lesson blocked by its own gating; defeat vs calm needs Will's call



## 2026-11-17 17:15:09 +0000  `600a520a`

Story notes: defeat is permanent with no penalty, soul tribute idea, Marcus's reaction



## 2026-11-17 17:17:44 +0000  `8c591b62`

Story notes: Aaron is Erin, King Bibi's whisper, the keeper's device



## 2026-11-17 17:19:02 +0000  `0b519369`

Story notes: Aaron is a dictation error for Erin; HASBARA stays



## 2026-12-02 07:19:35 -0500  `25925abe`

Update README.md

## 2026-12-03 05:24:18 +0000  `5f37e580`

New game: Pocket Lantern vs Mistake Bay, a 3D weapon fighter for the couch

Everyone from Pocket Lantern against their opposite from the show, on the
Rootdeep 64 engine. Open lanternbay/index.html.

- 38 fighters (19 pairs), each with a weapon, two specials and a super.
  Canon names and lines are kept exactly as written: HASBARA, RED LINE,
  IRON DOME, WAR CRIMINAL, and the show cast's lines word for word.
- 12 stages, six from each universe, with walls or open edges for ring outs.
- 8-way run, horizontal / vertical / kick, guard, guard impact, throws,
  strings, launchers, guard breaks.
- Versus (two pads or two keyboards), VS CPU with five levels, Arcade
  ending on your opposite, Training, Options.
- Xbox controller first: X/Y/B attack, A guard, LB/LT specials, RB throw,
  RT super.

Tested by script in a headless browser: every screen, every fighter and
stage rendered, 57 full CPU matches with no errors. Not tested: a real
controller, two humans, touch, sound on a real device. Rig-verified,
awaiting a verdict.



## 2026-12-03 05:40:32 +0000  `8d84e6da`

Officer Todd's opposite is now Ben Gvir, as written in Knockout

The Dome Guard is gone. Ben Gvir takes his place, drawn the way he is in
Knockout's WAR CRIMINAL scene (white kippah, dark hair, glasses, white
shirt) and saying only his two lines from that scene:
"WE'RE THE LANDLORDS HERE. REMEMBER THAT." and "WE ARE IN CHARGE HERE."
His specials and super are named from those lines.

Tested by script: he renders, and CPU matches with him run to the end
with no errors. Not tested on a real controller.



## 2026-12-03 06:04:37 +0000  `dba2746d`

Every fighter gets their own move set and their own super

Each of the 38 fighters now has 16 named moves picked for them, and no
two fighters share a set. Louie bites and pounces, Big Merv belly-flops,
Corbin hip-checks, and Ben Gvir's move names use only words from his two
lines. The pause menu lists them.

Every super is now its own scene instead of a shared effect. HASBARA,
THE FINAL BET, NUKE THE DATA CENTER and WAR CRIMINAL are staged the way
Knockout shows them (five Bibis; twelve legs and the cash-out; the
giant with Ben Gvir and Trump saying their lines). The other supers
were made up from each character's lines and job.

Guarding now works against supers that land on top of you, whichever
way you are facing. A blocked super still chips.

Tested by script: all 38 supers fired at an open and a guarding
opponent with no errors, one screenshot of each looked at; 57 CPU
matches ran clean; move sets checked for duplicates.
Not tested: a real controller, two humans, balance, and most of the new
attack poses were not looked at one by one.



## 2026-12-03 06:31:44 +0000  `4d6cc628`

Ten new fighters, six cut, more moves, and HASBARA as Knockout plays it

Out: Scout, Piper, Bessie, Linda, the Drowned King and King Soggy.
In, each with their opposite from the show:
- Kael Brennick from Sootborn, and Edric Sorrel, the clerk he is in
  Mistake Bay
- Bobby Screwdriver and Bobby Ratchet
- Byron Pains and Kyron Strains
- Ruby and Saphhy
- The Algorithm and The Feed
They are written as their own games and the show write them. 42
fighters now.

Every fighter carries a weapon nobody else has.

Every fighter has four more moves (20 each): a running attack, and
three moves on two buttons together (X+Y, Y+B, X+B). Hold guard and
press Y to taunt. There are new attack, taunt and win animations.

HASBARA is rebuilt around Knockout's version: the command desk with the
IDF HASBARA DESK, the target and the thread on its screens, the mind
flip, and the other fighter hitting themselves. After it they stay
PROGRAMMED for ten seconds: stick backwards, weaker hits, talking
points coming out of them.

Brick and Marcus call you a J, with Brick's lines from the show. Zeke,
Mort and the Mayor answer back.

Tested by script: every super fired open and guarded, every fighter's
new moves and taunt run, CPU matches across every fighter and stage,
all with no errors; move sets and weapons checked for duplicates; the
new fighters, HASBARA's screens, the move list and the new supers were
looked at in screenshots.
Not tested: a real controller, two-button presses on a pad or on
touch, two humans, balance, and most of the new poses one by one.



## 2026-12-03 06:57:31 +0000  `ef2da042`

Byron cut down to size, eight new stages, and life in all twenty

Byron Pains was the biggest and one of the hardest hitters in the game.
He is now 1.14 times normal height (was 1.36), hits at normal power,
has a little less health, and his super does about 25 instead of 33.
He still grows for the super, but less, so you can see more than his
legs. Kyron Strains, his opposite, got the same cut.

Eight new stages, twenty in all:
- GVIR'S PRISON: the yard at night, searchlights, his lines on the walls
- THE SLOP VERSE: the Slop-O-Matic, Mount Dataset, twelve slop ducks
- CINDERWELL, TIER SIX: a gantry over the furnace
- THE IDIOT DEBATE: day 400, a full crowd, Byron at forty feet
- THE PODCAST STUDIO: the table, ON AIR, fifteen notification bells
- MORT'S CELLAR OF GOLD: the fighting pit under it
- THE DOG PARK: no Mayors
- THE H.O.A. TRIBUNAL: the people versus the Mayor, postponed
Fighters who belong to them now call them home.

The first twelve stages have a lot more in them, and every stage now
has signs in its world's own words, things that move (traffic, boats,
bowling balls, the lighthouse, smoke, fireflies), and characters who
are not in the fight standing around watching it.

Fixed: signs were drawn upside down, and some were solid black. The
stage picker shows two rows of ten, and its camera no longer ends up
inside a wall at Gutter Lanes.

Tested by script: all 20 stages drawn from two sides and in a fight,
and looked at; 63 CPU matches across every fighter and stage with no
errors, including ring outs on the new stages; all 42 supers.
Not tested: frame rate on a real machine with the busier stages, a
real controller, two humans, and whether Byron's cut is enough.



## 2026-12-03 07:00:49 +0000  `cdb8f9f7`

Gvir's Prison is now a riot

The prison was a quiet yard. It is now mid-riot: inmates running the
wall tops and yelling at the fight, arms through the bars, cans, chairs
and toilet paper coming over the wall, burning barrels, cells on fire,
people climbing out of the windows on bedsheets, LOCKDOWN flashing, tear
gas, and a helicopter with a searchlight. Ben Gvir is on the balcony
shouting his two lines while a guard gets chased behind him.

None of this comes from the other games; no prison appears in any of
them. The README says so.

Tested by script: the stage drawn from four sides and in a fight, and
looked at; 63 CPU matches with no errors.
Not tested: frame rate on a real machine. This is now the busiest stage.



## 2026-12-03 07:02:34 +0000  `d1b56564`

Byron loses his reach, and gets his podcast questions

Byron was still too strong because of how far he could hit. His boom
arm is now an ordinary-length weapon instead of a long one, and he is
only a little taller than normal, so his reach drops from about 1.74
(when he was added) to about 1.06. He also hits slightly under normal
power.

Against Erin, Mama, June and Trish, Byron Pains and Kyron Strains now
open with a question ("WHAT'S YOUR BODY COUNT?", "WOULD YOU SAY YOU'RE
HIGH VALUE?", "WHAT DO YOU BRING TO THE TABLE?" and more), ask again
through the fight, and gloat or make excuses at the end. She answers
every time, with June's and Trish's lines from the show. Ruby and
Saphhy are small children and are left out of it.

Tested by script: 63 CPU matches and all supers with no errors; the
lines were seen on screen against June and Trish.
Not tested: whether Byron now feels fair against a person.



## 2026-12-03 07:16:04 +0000  `6381057f`

Knockout's music, and a full pass over every menu

The game now plays Knockout's chiptune: the menu song on menus and the
fight song in fights, dimmed while paused. There are no recorded songs
in the repo, so this is the built-in chiptune, ported note for note.

Went through every screen at three window shapes (16:9, 4:3 and a
phone-wide strip) and fixed what was off:
- Move list: long move names no longer spill into the next column.
- Stage picker: tiles no longer overlap at 4:3.
- Character select at 4:3: the fighters no longer stand on the text,
  and READY no longer hides under the yellow banner.
- How To Play now covers two-button moves and shows strings with the
  buttons of the device in use.
- Marcus's mirror line now calls him a J, as asked.

Tested: build, smoke, menu flow, roster, 63 CPU matches on all 20
stages, all 42 supers, and the new test/ui.js screen walkthrough, all
with no errors. Checked 42 fighters, 20 stages, unique weapons and move
sets, and that no cut fighter is left.

Not tested: a real controller, two people on a couch, frame rate on a
real machine, and the music by ear (the sequencer was checked running,
not heard).



## 2026-12-03 14:47:02 +0000  `f5b0888f`

David redrawn, faces for everyone, and a third pass over every arena

David (THE ORACLE) now looks the way he does in Grok Fable Astra: dark
teal robe and hair, long grey beard, a clock face on him, two pale
blue rings turning round him, and the Hour Garden's hourglass. The
gold hooded robe he had before was ours and wrong.

Every fighter got a face (eyebrows, nose, ears, mouth) and something
of their job on them: tool belts, holsters, aprons, lapels, goggles,
braces, hi-vis, a cigarette. Glasses are frames now, so you can see
eyes through them. Dogs got tongues and tags; robots got chains,
bolts and joints. Who scowls and who grins is our read, not a source.

All 20 arenas got more scenery and more that moves. The big ones:
the Great Lantern itself behind Lantern Hill, the round vault door
and a drowned king's head in the Flooded Vault, a forge, bones and a
lava serpent at the Ember Core, towers and a town under Sunkeep, the
Dome's ribs and a blimp over City Hall. Everywhere else: birds, fish,
rats, chickens, moths, a robot vacuum, a window cleaner, an ore cart,
a disco ball, ceiling fans. The Slop Verse's rotating ads are Grok
Fable Astra's own words; the rest of this pass is set dressing of ours.

Tested: build, smoke, menu flow, all 42 models looked at close up,
all 20 arenas looked at from the picker and in a fight, 63 CPU matches
and all 42 supers with no errors.

Not tested: a real controller, two people, frame rate on a real
machine with the busier arenas, and the new moving scenery watched
over time (it was checked in still pictures).



## 2026-12-03 15:03:24 +0000  `832a30ba`

Faster, punchier, bloodier fights

Faster: every attack starts about a sixth sooner and recovers about a
fifth sooner, and everyone walks and runs quicker.

Punchier: longer freeze on impact, more shake, a camera punch-in on
big hits, a white flash on the heaviest hits and every knockout,
heavier hit sounds with a crack on counters, and CRUNCH / SPLAT / WHAM
on big hits. Normal hits push a third further. Hits do a tenth more
damage, counters a quarter more, walls cost 6 instead of 3.

More violent: hits throw blood, big hits knock teeth out, and the
blood stays on the floor for the whole match. Robots lose oil and
bolts, the two eyes leak their own colour, the shell-backs bleed
green. Ruby and Saphhy throw stars and leave no stains; they are
toddlers and that exception is ours.

The flash and shake turn off with SCREEN SHAKE in Options.

Tested: build, smoke, menu flow, 63 CPU matches (all finish, 22 to 88
seconds, about 50 typical) and all 42 supers with no errors; blood and
floor stains looked at in a fight.

Not tested: how the new speed feels to a person, and whether faster
recovery opened combos or loops nobody has found. A real controller
and two people are still untested.



## 2026-12-03 15:12:11 +0000  `cc99bc46`

Party mode, an easier CPU, and a balance report

PARTY is on the main menu: two players, or one against the CPU.
Nobody picks a fighter. Each game is one round with random fighters
and one rule bent, the winner takes a point, first to 3, 5, 7 or 10.
Fourteen games: RANDOM RUMBLE, ONE HIT, PUSHING MATCH, SUPER SPAM,
TINY TERRORS, FORTY FEET TALL, NUKE THE DATA CENTER (pass the bomb),
HASBARA HOUR (reversed sticks), HOLD THE LANTERN (king of the hill),
THE HOUSE ALWAYS WINS (grab the gold in Mort's cellar), BLEED OUT,
NO NAP (Ruby against Saphhy), AIR IS FREE (low gravity) and OPPOSITE
DAY (you swap bodies every seven seconds). Start, then SKIP THIS GAME,
throws one away.

The CPU is about 35% worse on every level: it blocks, punishes,
breaks throws and uses its super about 35% less often, attacks a bit
less, and takes about half again as long to decide.

BALANCE.md is a report, not a patch: 1,260 CPU against CPU matches,
60 for every fighter. Win rates run from 13% (Louie) to 75% (Old
Thornback). Body size is the biggest factor; the small fighters sit
at the bottom. Nobody was changed.

Tested: build, smoke, menu flow, the party menu, lobby, wheel and
score screens looked at, all fourteen party games run CPU against CPU
to a finish, 63 CPU matches and all 42 supers, all with no errors.

Not tested: party with two people (fun, fairness and length are
unknown, and the body swap was never tried on two real controllers),
the easier CPU against a person, and a real controller at all. The
balance numbers are the CPU's play, not a person's.



## 2026-12-03 15:28:35 +0000  `8e609e19`

Guttercrown mode: nine gates, a debt, and a brass crown

A new mode on the main menu. Pick one fighter and climb the pit:
- Nine gates, one round each, on a clock. Gate eight is Kael. Gate nine
  is Vexa, the Pale Queen, a new boss who is not on the roster.
- The health you have left carries through each gate.
- Marc takes a bet on you before every gate and pays double.
- Die and the Oracle of Time drags you back and charges you for it.
  Three deaths at the same gate is a contract and the run is over.
- Clear gate nine and the brass crown is yours. It is brass. The Blood
  Ledger says whether you ended up paid in full.
- A second player can press A on the gate screen to fight for the Guild.

Also a new arena, THE PIT, playable in every mode: the nine gates, three
tiers of crowd shouting, the crown on its pedestal, Marc's stall and the
Blood Ledger.

Marc's, the bookie's and the Oracle's lines, the chants and the setting
are Guttercrown's as its other games quote them. The Guttercrown repo was
not available, so the numbers, the arena layout and everything about Vexa
beyond her name and title are written for this game (README says which).

Tested by script: both endings reached with no errors, a CPU-played climb
through all nine gates, every screen looked at, and the older smoke, flow,
party, match and super tests still pass. Not tested: a person playing it,
the second player with a real controller, or whether the economy is fair.



## 2026-12-03 15:35:50 +0000  `041c42f0`

Tournament mode: eight fighters, one bracket, one to eight people

A new mode on the main menu for a full couch.
- Pick how many people are playing; the CPU fills the empty seats.
- Everyone picks a fighter in turn on the first pad, then the bracket is
  shuffled: quarter finals, semi finals, the final.
- Against the CPU you play on the first pad. When two people meet, left
  takes the first pad and right takes the second.
- CPU against CPU is settled off screen.

Also: Guttercrown remembers how many crowns you have taken and your best
final ledger, the select screen now says which mode you are in, and the
main menu was tightened to fit nine entries.

Tested by script: a three-person bracket played through to a champion with
no errors, pad assignment when two people meet, and the smoke, flow, party
and Guttercrown tests still pass. Not tested: real people passing real
pads, or reading the saved record back after a reload.



## 2026-12-03 15:51:23 +0000  `636cd161`

Team Battle mode, and Vexa unlocks when you take the crown

Team Battle (new on the main menu): three fighters each, one round a
fight, the winner stays on with the health they have left plus a quarter
of their bar. A second player joins on the pick screen; otherwise the CPU
brings three at random. Portraits by the clock show who is left.

Take the brass crown in Guttercrown once and Vexa, the Pale Queen, joins
the character grid in the bottom right corner for every mode.

Tested by script: a whole team battle stepped until one side was out,
taking a pick back, a clean rematch, Vexa appearing on the grid and being
picked, and the smoke, flow, party, Guttercrown and tournament tests still
pass. Not tested: two people picking teams on two pads, or Vexa played by
a person (she still has her boss numbers).



## 2026-12-03 16:08:35 +0000  `ea743aa2`

Hazards, replays, handicap, records, combo trials, endings and a balance patch

For the couch:
- Stage hazards on all 21 arenas (sprouts, falling rocks, a car at the
  Gas-N-Go, the crowd throwing bottles in the pit). They hit either
  fighter, can be guarded, and can be turned off in Options.
- The knockout that decides a match is replayed from the other side.
- Handicap: a health setting for each side, 50% to 150%.
- A Records screen: who you play, how it has gone, crowns, trials.

Training:
- Combo trials, two to five per fighter, 146 in all. Each is a real combo
  found by a script and re-checked by test/trials.js.
- Frame data on the move list (X).
- Record six seconds of yourself as the dummy and it plays it back.

Arcade: every fighter now has their own ending, 43 of them, all written
for this game.

Balance: the fighters at the two ends were adjusted and small fighters
lose less reach for their size. Over 1,260 CPU matches the spread went
from 13%-75% to 30%-73%. Details in BALANCE.md.

Tested by script: every hazard fired on every arena, a replay through to
the result screen, handicap numbers, all trials completable, the dummy
recording and playing back, all endings drawn, and the older tests still
pass. Not tested: any of it by a person; the replay camera on most
arenas; the endings as writing.



## 2026-12-03 16:21:51 +0000  `450c87ea`

Profiles, a controller select screen, and Xbox button prompts by default

After the title there is now a WHO IS PLAYING screen. The controller
that pressed A sits down as player 1; anyone else presses A on their
own pad (K on the keyboard, Numpad 5 for the second layout) and takes
the next seat. Each seat picks a profile with up / down: a saved name,
GUEST, or NEW PROFILE, with the name entered on the pad. A profile
keeps its own records, last fighter, Arcade and Tournament wins,
Guttercrown crowns (so the Vexa unlock belongs to whoever earned it)
and combo trial clears. Versus, Team Battle, Party and Tournament start
with player 2 already seated, and both profiles get the match. B on the
main menu comes back to this screen. An old save becomes PLAYER 1.

Every prompt now draws the coloured Xbox buttons by default, including
the move list, combo trials and How to Play, which opens on the Xbox
controller page with the two keyboard layouts a press away. OPTIONS >
BUTTON PROMPTS can switch keyboards back to key names.

Profiles live in this browser. Opened as a claude.ai artifact, the
signed-in person's profile shows their first name; only an id is
stored.

Tested: test/who.js (17 checks) covers migration, seating, joining,
name entry, per-profile records for both players, reload, delete and
guest; smoke, flow, party, gc, tour, team, extras, train, trials and
supers all pass on this build. Not tested: the signed-in name (it only
exists inside the published artifact), real pads on the new screen
(two keyboard layouts stood in for them), and name entry on touch.



## 2026-12-03 16:33:25 +0000  `7ea700ae`

Bug pass: fit the WHO IS PLAYING footer on 4:3 screens

Full regression run on this build: smoke, flow, ui (every screen at
16:9, 4:3 and a phone on its side), party, gc, tour, team, extras,
train, trials, supers, sim and who all pass with no page errors.

Fixed: the bottom line of WHO IS PLAYING ran off both edges on a 4:3
window; it now squeezes to fit. A button prompt naming a button the
game does not know now prints as written instead of "undefined" (none
do today; this is a guard). The screen walk test now visits WHO IS
PLAYING at all three shapes.

Not tested: real Xbox pads, the claude.ai signed-in name, touch name
entry.



## 2026-12-03 16:57:36 +0000  `ed2f0f83`

Kael's Gilding, gilded Kael, friendlier faces, and harder ring outs

Kael's super is now THE GILDING. It plays the Gilding as drawn pages,
the way Sootborn shows his memories in a fight: the Table under Tier
Six, Ilse Marrin's "Come along, soot", bones / throat / eyes, the burns
he would not give up, and the mirror ("a face my own mother would walk
past"). He stands up solid gold, the gold falls away to the Accredited
coat, and he counts ELEVEN. He stays gilded for the rest of the match
at the valve tech's power, and every later super is ELEVEN again with
no scene.

Gilded Kael wears Sootborn's look: ivory coat, gilt pauldrons, violet
sash and cape, gold hair with the one dark streak, the band, the smudge,
gold eyes, the scar, Seren's washer, and a bronze ram. He has his own
16 moves, 4 extras and 2 specials (NOTED, GRANTED, MY TIME, PLUNGE,
ROUNDHOUSE, STRUCK DOWN, UP HERE, THE ROAR, LITTLE EMBER, BANKED...),
and he narrates the fight in a caption box, mostly in his own lines
from Sootborn. README says which lines and names are new.

Faces: brows sit level by default and more fighters smile or smirk.
Only King Bibi, Gas Guy, Ben Gvir, Kael, Trish and Bobby Ratchet keep
the angry set.

Ring outs: a hit has to still be carrying you outward hard to put you
over an open edge. Otherwise you TEETER on the lip. Measured over the
same 90 CPU rounds on open stages: 39% of rounds ended in a ring out
before, 29% after.

Tested: new test/gild.js (9 checks) plus smoke, flow, ui, party, gc,
tour, team, extras, train, trials, supers, sim, who and roster all pass
with no page errors. The scene, the reveal, the narration and the model
were looked at. Not tested: against a human, or how the scene feels the
second time you see it.



## 2026-12-03 17:16:00 +0000  `c0c5d99b`

Skip the Gilding, practise gilded Kael, and balance patch 2

The Gilding scene can be skipped with A. In Training the pause menu has
KAEL: GILDED / VALVE TECH, and gilded Kael has four combo trials of his
own. In Team Battle a gilded Kael who wins his bout stays gilded into
the next one (before, the new bout turned him back).

Balance patch 2, after the harder ring outs: The Algorithm, Desmond,
Mort and Big Merv down a little; Todd, Louie, Lil Cache, Trish, Ruby,
Byron, Gas Guy and Vern up a little. Measured with 4,200 CPU matches
(200 a fighter): everyone now wins between 35% and 67%, where the last
report had 30% to 73%. BALANCE.md has the table and says why the small
in-between runs were not used for tuning (they were mostly noise).

Combo trials: re-checked after the balance change. One of Kael's (it
ends in his super, which now plays the scene and changes him mid-trial),
one of Zeke's (flaky: passed one run, failed the next) and one of Gas
Guy's were replaced or dropped; 148 in all, every one completed twice
in a row by the script. The trials test now fails the run when a trial
breaks; before, it printed the failure and still passed.

Tested: smoke, flow, ui, party, gc, tour, team, extras, train, trials,
supers, sim, who, gild (14 checks) and roster all pass. Not tested:
any of it with a person holding a pad.



## 2026-12-03 19:03:14 +0000  `ef2d4702`

Bobby Screwdriver: THE SCREWDRIVER PODCAST, and new swings

His super is now an episode of the show. The studio builds itself where
the fight is (his red chair, the blue OTHER CHAIR, the table, two mics,
the big screen) and the other fighter is sat down in the other chair.
Their transactions come up on the screen and Bobby reads them out. The
guest answers back, the screen stamps SCREWED LEVEL: N OUT OF 10, and
Bobby gives his verdict. Then he charges them one transaction at a time,
the screen tears off its stand, lands on them and tips over flat on top
of them. A skips to the verdict. It does 30 damage (the old super did
about 32).

The episodes for Will, Marcus, King Bibi, Lil Bottie, Louie, David and
Derek are Grok Fable Astra's, word for word. So are "SIT DOWN. NAME?",
the screwed level and the four verdict lines. Everyone else's sheet is
new for this game. Where a guest answers, the answer is one of their
own lines.

All 16 of his swings get their own animations: a pen-poke, a backhand
flick, an ice-pick stab, TIGHTEN UP screwing it in, a pry launcher, a
gavel slam, a push kick, and the dismissive NEXT. shove. Timing, reach
and damage are unchanged, so his trials and balance stay where they were.

Tested: test/bobby.js fires it at all 44 opponents (all pass, 8-14s
episodes). Marcus's episode, the drop and the 16 swings were looked at
in screenshots. Regression: smoke and flow pass; the rest were still
running at commit time. Not tested: with a person, or the new swings at
full speed.



## 2026-12-03 19:09:27 +0000  `97e58ced`

Four supers restaged, and 23 specials that each do their own thing

AIR IS FREE (Gas Guy): a pump comes up beside you, the hose goes on, you
swell up and pop. TWO STARS.
FIRST LIGHT (The Elder): the arena goes dark except around him, he lifts
the lantern, and the light comes down on you.
GOING LIVE (Nexx): the fight shows on his phone, with LIVE, a viewer
count that jumps on every hit, hearts and chat.
THERE IS ALWAYS ONE MORE (The Algorithm): the screen becomes his feed,
with your face in every video, WATCH TIME climbing and ONE MORE counting
the hits.

The 23 shout and flash specials were all the same staggering ring. Each
now has its own shape and effect: SELFIE FLASH blinds you (stick
backwards), MOM VOICE stuns ahead, BACK IN MY DAY slows you, WORKS ON MY
MACHINE gives half a second of no damage, HALT stops you dead, BZZT arcs
to you, HI. heals Saphhy, A YAWN puts you to sleep, SPREADSHEET. NOW.
drops a sheet and shoves you back, and so on. Super names and fighters'
lines are their own; the staging, effects and Nexx's chat are new.

Tested: test/finishers.js. All 23 specials land and do 3-13 damage (HI.
heals instead). The four supers do 26-34 damage and clean up after
themselves, and each was looked at in four frames. The full regression
was still running at commit time. Not tested: with people, balance after
the special changes, and GOING LIVE on 4:3 or phone screens.



## 2026-12-03 19:11:43 +0000  `e63b72ee`

Work in progress: PATCH NOTES, LAZY RIVER and FOUR HUNDRED UNREAD restaged

Zeke's super brings up a patch notes window that fills in one line per
hit, while the other fighter glitches, then SHIPPED. Brick floods the
floor; you float round him in an inner tube, then a wave takes you out
(ALL GAS, BRO.). Volt's notifications pile up down the right of the
screen while the unread count climbs to 400.

Not yet verified: test/finishers.js and the full regression were still
running on this build when it was committed.



## 2026-12-03 19:12:44 +0000  `67248596`

Volt's notifications: readable text, unread count off the health bar; README for the second batch



## 2026-12-03 19:20:58 +0000  `86d77416`

Gas Guy's super grabs on its first frame (keeps his y1 y2 super trial), Volt's bubbles hurt less

Being re-verified: trials and finishers tests were running at commit time.



## 2026-12-03 19:24:04 +0000  `3811f4b2`

Zeke's PATCH NOTES drops land close enough to connect every time

The six notes fell up to 20 away from the target and one run of the
finishers test came in at 19 damage. They now fall within 7 and do 6
each, 10 for SHIPPED. (about 40 in all). Finishers test re-running at
commit time.



## 2026-12-03 19:34:56 +0000  `1ea74bc3`

Faces react during fights, every fighter has a temperament, hair and headband clipping fixed

Eyes, brows and mouths are drawn live: fighters wince, see stars, go
wide-eyed, yell, grit their teeth, sweat at low health, grin or smirk
after landing a hit, glare after taking one, get X eyes on a KO, and
blink. Dogs, robots, turtles and the eye-headed fighters do it with
eyelids. Eleven temperaments change how fighters stand between
exchanges (bouncing, slumping and yawning, hand behind the back,
nervous glances, waving you in). The temperaments are our read of the
characters, not from a source; README says so.

Clipping pass over all 44 models from front, side and back: Bibi's,
June's and Vexa's under-hat hair panels and Gilded Kael's square
headband are fixed.

Tested: face sheets and model sheets rendered and looked at
(test/faces.js). The full regression was still running at commit time.
Not tested: with people, or mid-attack clipping.



## 2026-12-03 19:47:17 +0000  `b59d1e36`

Four more finishers get their own staging: the Oracle's clock, Vern's review, Mort's rewind, Saphhy's cracked screen

YOUR HOUR IS UP opens a clock face under the frozen fighter and strikes
the hours. WOULD NOT RECOMMEND fills in a two-star customer review of
the opponent. NEVER ONCE LATE plays as a tape on rewind. RAGE MODE
cracks the screen with every crash. Damage and timing are unchanged;
the staging is new and the README says which lines were already theirs.

Tested: finishers test passes for all eleven restaged supers and the
frames were looked at. A wider regression was running at commit time.



## 2026-12-03 19:54:55 +0000  `e9b971f6`

Fourth batch of restaged finishers: Ratchet's statement, Desmond's receipt, the Feed's ad, Vexa's dark arena (work in progress)

Not yet verified: the finishers test was still running at commit time
and no frames have been looked at. README not updated yet.



## 2026-12-03 19:56:33 +0000  `50a8da8c`

Batch four finishers checked on screen: plain text on the statement and receipt, receipt moved off the name plate, README

All four passed the finishers test (20-45 damage, nothing left behind)
before these text fixes; a re-run was in progress at commit time.



## 2026-12-03 20:00:10 +0000  `5a387455`

Win, taunt, lose and walk-in poses follow each fighter's temperament

The proud ones win without looking at you and turn their back when
they lose; the tired ones stretch and check the time; the nervous ones
flinch and cover their heads; Ruby stamps; the Algorithm puts its head
on one side. Fighters without a pose of their own for a moment keep
the shared ones. These are our choices, as the README says.

Tested: one sheet of seven fighters in the four states was looked at.
The regression was running at commit time.



## 2026-12-03 20:01:50 +0000  `4f8655b2`

Test hook: the line-up screen can hold fighters mid-swing (for the clipping check)

Source only; index.html is not rebuilt in this commit because a
regression run is using it.



## 2026-12-03 20:04:00 +0000  `05266da9`

Rebuild with the mid-swing line-up test hook

No change for players. Full regression was running at commit time.



## 2026-12-03 20:04:21 +0000  `7dc4932f`

UI walk-through test can run at desktop sizes (node test/ui.js desk)

Test only; not yet run at those sizes.



## 2026-12-03 20:13:38 +0000  `12d6a85a`

Add PLAYTEST.md: a twenty-minute route, what to report, what was and was not checked (draft; desktop UI walk still running)



## 2026-12-03 20:16:21 +0000  `780ea6cb`

Playtest prep: OPTIONS title no longer touches the first row, desktop UI checked, playtest sheet finished

All 18 suites passed on the build before the one-line OPTIONS fix;
smoke, flow and ui were re-running at commit time. Every screen was
captured at 1080p, a small laptop size and ultrawide, and 28 were
looked at. Never played by a person: PLAYTEST.md says what to try and
what is still unknown.



## 2026-12-04 01:25:57 +0000  `f8bed63b`

Six more finishers staged as scenes (work in progress): Corbin's scope, Trish's mirror and rear cam, Glenn's breaking news, Pappy's old film, Todd's citation, Mama's baby monitor

Not yet verified: the finishers test was running at commit time and no
frames had been looked at. README not updated yet.



## 2026-12-04 01:29:05 +0000  `a80ed6b7`

Six more finishers as full scenes, and set dressing on the floor is solid now

Corbin's sniper scope, Trish's rearview mirror and backup cam, Glenn's
breaking news, Pappy's old sepia film with intertitles, Todd's
citation, Mama's baby monitor. Mama's waves push less so all four land.

Props that stand on the fighting floor at body height (City Hall's
planters and bench, the data center's pedestal, the pier crates, the
tribunal's table) used to be walked through; they are now found
automatically when a stage is built and push fighters out.

Tested: finishers test for the six (20-45 damage, nothing left on
screen); frames looked at; a fighter walked into a City Hall planter
stops at its edge. Full regression not yet run.



## 2026-12-04 01:54:40 +0000  `b44c5cf2`

Ten new stages, long weapons reworked, edges you can read

New stages: the Hour Garden, Lift Zero, Mount Dataset, the Crossroads,
the Lazy River, the frozen lake, the Dome Wall, Three Tents, the van on
the highway, and the Lamp Market. Each has its own hazard, its own ring
out caption, people watching and things moving. The stage select grid
is now three rows on a wide screen.

Long weapons reach a little less (1.28 to 1.22), hit softer with the
shaft up close and harder with the tip, and recover slower after a
miss. The CPU steps back out to its tip. See BALANCE.md, Patch 3.

Open edges now have a striped lip, and they glow orange under a
fighter who gets close.

Tested: all suites pass (who.js failed once in the full run and
passed alone, as before). New collide test (no fighter ends a frame
inside a prop over four CPU matches). Hazards fired on all 31 stages.
The ten new stages were rendered three ways each and looked at. 1,260
CPU matches for the balance numbers. Two combo trials (Oracle, Brick)
stopped working with the shorter reach; trials were re-baked, 150 in
all, every one completable. Not tested: how long weapons feel to a
person, and frame rate on the new stages.



## 2026-12-04 02:08:02 +0000  `453148ce`

Swap the six invented stages for seven places from the cast

The Crossroads, the Lazy River, the frozen lake, the Dome Wall, Three Tents
and the van are gone. In their place are seven places that belong to someone
on the roster, built from what Will's newer games say is in them:

- Thornback's Hollow (The Seep, Lightswarm 64)
- The Oracle's Cellar (The Seep)
- Ranger's Cabin (See One Send One, The Seep)
- Bottie's Tower (Lightswarm 64)
- Marcus's Garage (Outdoor Cat, See One Send One)
- Derek's Lot (See One Send One, The Seep)
- The Mayor's Office (See One Send One)

Each has its owner watching, signs in the source games' own words, and its
own hazard. Layouts, walls, ring out captions and hazards are ours; the
README says which parts are canon and which are invented. 32 stages now.

Tested by script only: all seven render without errors (picker view and a
CPU fight looked at), hazards fire on all 32 stages, the collision check
passes (Bottie's Tower antennas are solid), the 150 trials still complete.
Not played with a controller.



## 2026-12-04 02:23:33 +0000  `698e6378`

Six more ultimates get their own scenes, weapons get their own hit words

Restaged supers, each with a card or dial over the fight:
- SPROUT STAMPEDE (Erin): a seed packet counts the sprouts, then HARVEST.
- OLD STONES (Ranger): night falls, a trail map, the stones hum as they rise.
- OLD ROOTS (Old Thornback): roots grow in from the screen edges.
- DEREK PULLS UP (Derek): the van's speedometer tops out at eleven.
- COUNTY ZUCCHINI (June): GROWS IT. COOKS IT. ENDS IT. and a blue ribbon.
- THE BIG RED BUTTON (Lil Cache): a CONFIRM box with YES and ALSO YES.

Big weapon hits now pop that weapon's own words (CLANG for the skillet,
SHLOOP for the plunger, CTRL+Z for the keyboard...), with sparks in the
attacker's colour. Kicks keep the old words.

Balance: The Elder was winning 20% of matches. He gets a little more
power, speed and health. Lil Bottie, Corbin and Old Thornback were at 72%
and come down a little. A quick check (82 matches each) has all four
between 50% and 56%; the full balance run was not redone.

Tested by script: the six supers do 25 to 40 damage and clear their cards
(all six looked at mid-super), all 150 trials still complete, all 42
supers fire open and guarded, no page errors. Not played with a
controller.



## 2026-12-04 02:33:36 +0000  `9562b492`

Ring outs get their own scene, scenery fades instead of popping, stages come alive

Ring outs: the edge bursts, the fight stops for a beat, the one going over
shouts, tumbles and whistles down, and the camera goes out past the edge
to watch the fall. Water throws spray and they sink, lava sparks and they
sink, the ground throws dust and they lie there. The stage's caption now
comes up when they land instead of covering the fall.

Camera pop-in: tall scenery, signs and watchers between the camera and
the fight used to blink out at a fixed angle. They now fade over a band
of angles, and nothing farther out than the camera is hidden.

Stages: the people watching turn toward the fight, jump up on big hits
and ring outs, and sometimes shout one of their own lines. Every stage
has moving air (leaves and birds, litter, spray, embers, dust, sparks),
and running kicks up dust in the floor's colour.

Tested by script: ring outs on eight stages (six looked at frame by
frame), hazards on all 32 stages, the collision check, all 150 trials and
the menu and replay flow pass with no errors. The scenery fade was not
watched while the camera turned. Not played with a controller.



## 2026-12-04 06:24:15 +0000  `a740f24c`

Five more supers get their own scene, plus fixes from the review

Louie judges you on a BEST IN SHOW card (0 / 10 for everything, VERY
JUDGED.). Gary's van super plays out as a script page and ends on THAT IS
HIS WHOLE PART. Beef's can label counts the cans down to PATE TIME. Hank
puts up a road sign per boulder (FALLING ROCKS ... TOLD YOU.). Big Merv's
thermometer climbs until he lands: WARM NOW. Damage and timing unchanged.

From the review: a BLOOD option (LOTS / SOME / OFF), the PATCH NOTES
window no longer sits empty, Trish's first car passes behind the fight
instead of filling the camera, and pop-up words that would stack get
nudged apart.

Tested: the finisher suite (each new super does 24-40 damage and leaves
nothing on screen), smoke, supers, trials and the UI walk-through all
pass; two frames of each new super were looked at. Not tested: BLOOD on
SOME/OFF through a full fight, or the new supers on a 4:3 screen.



## 2026-12-04 06:27:48 +0000  `c35ecf4b`

Marcus, Lil Bottie and Edric's supers get their own scene

THE FINAL BET shows Marcus's twelve-leg parlay slip ticking WON down both
columns until the cash lands and it is stamped PAID. NUKE THE DATA CENTER
opens Lil Bottie's chat window: THINKING..., a usage bar, then RATE LIMIT
REACHED. FOR YOU. and PLEASE RATE THIS RESPONSE. THE STAMP COMES DOWN
fills Edric's FORM 11 page by page (NINE. TEN. ELEVEN.) and stamps it
DENIED. Damage and timing unchanged.

Tested: each does 29-41 damage and leaves nothing on screen
(test/finishers.js); two frames of each were looked at; smoke passes.



## 2026-12-04 06:37:40 +0000  `b33c936e`

Supers fit on 4:3 screens; Training hint no longer covers move names

At 640x480 Beef's can label, Hank's road signs and Edric's form header
ran past their edges; they are tightened. In Training on a 4:3 screen
the START hint ran over the special-move names in the corners; on narrow
screens it now reads START: TRAINING MENU.

Tested: all eight newest supers looked at at 640x480 and 960x540; the
full finisher suite (38 checks), smoke and trials pass.



## 2026-12-04 06:54:37 +0000  `3f67b64b`

Three new modes: Survival, Time Attack and Game Night

Arcade, Party and every other mode are unchanged; these sit beside them
on the main menu.

SURVIVAL: pick a fighter and fight until you lose. Your health carries
into the next fight (plus a quarter of the bar), the CPU steps up every
three wins, and every fifth fight is a CHAMPION with more health. Your
best run per fighter and on the machine are kept.

TIME ATTACK: Arcade's six fights, one round each, on a clock that only
runs while you are fighting. Lose and you retry, but the clock keeps
going. Best times are kept.

GAME NIGHT: Party's flow (first to 3/5/7/10, a second player joins with
A) with eight new games: THE BRASS CROWN, FIVE CLEAN HITS, GLASS JAW,
MIRROR MATCH, CLOSING TIME, HAZARD PAY, SUPERS ONLY and POWER CUT.

Records now shows the best Survival run and fastest Time Attack.

Tested: test/modes.js plays all eight Game Night games CPU v CPU to the
end, three Survival wins with health carried, a champion fight and a
loss, and a whole Time Attack run; frames of each were looked at. Party,
Guttercrown, Team Battle, Tournament, training, profiles and the flow
tests still pass (three tests now find their menu entry by name since
the menu grew). Not tested: a full run of either new mode by hand on a
pad, or two people in Game Night.



## 2026-12-04 07:07:50 +0000  `b9aca27d`

Limbs come off: a new PAY-PER-LIMB mode on a new arena, THE CHOPPING BLOCK

Arms and legs now come off. A fighter loses a limb as their health
passes 70%, 45% and 20%, and another at the knockout. It flies off in a
burst of blood, bounces and stays on the floor, and the weapon goes with
the weapon arm. No arm: softer hits. No leg: a slower hop. Stumps bleed.

PAY-PER-LIMB is Party's flow (random fighters, one round, first to N)
with limbs always on, on THE CHOPPING BLOCK: a butcher's block the size
of a house under studio lights, with a cleaver stuck in it, saws on the
corner posts and a commentary desk. Six bouts: THE MAIN EVENT, GRUDGE
MATCH, ONE ARM TIED, HOP TO IT, SAW NIGHT and FIRST LIMB LOSES.

Everywhere else (Guttercrown, the supers, Versus and the rest, never
Training) it is the new Options setting LIMBS COME OFF, off by default.
Party and Game Night never deal the new arena, so they play as before.

Tested: test/limbs.js plays all six bouts CPU v CPU to the end, checks
the option on and off in VS CPU, a super taking a limb, Guttercrown and
Training; frames were looked at. Party, Game Night, Survival, Time
Attack, flow, UI, team and finisher tests still pass. Not tested: a fight
by hand on a pad, or two people in Pay-Per-Limb.



## 2026-12-04 07:20:53 +0000  `5ea8fb6d`

Arcade menu, NO PARTS RETURNED in the Rib Cage, and polish on the new modes

ARCADE on the main menu now opens its own menu: Classic Arcade, Survival,
Time Attack, Pay-Per-Limb and the new NO PARTS RETURNED. Game Night stays
on the main menu.

NO PARTS RETURNED is Party's flow locked in THE RIB CAGE, a new steel cage
built like a giant rib cage with a lid. Every throw that lands tears a limb
off mid-fight. Limbs on the floor can be picked up with the throw button and
thrown back for 8 damage. Hard knocks into the bars are CAGE SLAMs. Three
bouts: LOCKED IN, GRUDGE IN THE CAGE, and THREE PARTS (tear three off to win).

Polish: Time Attack shows splits against your best, Survival shows who you
beat, the Chopping Block desk calls each limb, Pay-Per-Limb keeps a tally,
Records count Game Nights and Cleaver Belts, and the KO replay shows limbs
flying again.

Tested with scripted and CPU-vs-CPU runs in the test browser (test/cage.js,
test/polish.js, plus the existing regressions). Nobody has played the cage
by hand yet; whether the throw damage and limb pickups feel right is unknown.



## 2026-12-04 07:34:22 +0000  `64543aa1`

The cage: character select, limbs bust off from hits, crawling, NO REFUNDS finishers

NO PARTS RETURNED now starts on the character select (a second player joins
with A; otherwise pick who the CPU plays) and is a normal match in the Rib Cage.

- Every limb has its own health. Low hits wear down the legs, high hits the
  arms; a worn limb cracks and bleeds, then comes off. Throws still tear one off.
- Both legs can go: then you crawl, face down, at a bit over half speed.
- Much more blood: wounds spread over the chest and limbs as they take damage,
  every hit sprays more, and each health bar has a body chart of the limbs.
- NO REFUNDS at match point: X TEAR (legs, they crawl away, then the arms),
  Y SPIN (everything flies at once), B STOMP (leap onto them). CPU always picks.

Tested with scripted and CPU-vs-CPU fights in the test browser (test/cage.js
and the existing regressions) and checked in screenshots. Nobody has played
it by hand yet, so how fast limbs go and how the crawl feels are unknown.



## 2026-12-04 07:46:07 +0000  `f85a6e45`

The cage: triple health, and the only way to win is the kill

In NO PARTS RETURNED, health is three times the usual and nobody can die
with a limb still on: a hit at zero health takes a limb instead. With all
four limbs gone a fighter can't fight back, one hit KILLS them, and left
alone they BLED OUT in about twenty seconds. Time up goes to whoever has
more limbs on.

Every round that ends in a kill now gets a NO REFUNDS finisher, and every
finisher takes the head (TEAR pulls it off, SPIN sends it flying, STOMP pops
it). The body chart shows the head; crawlers can't break into a run; losers
are eased off the bars so the finisher stays inside the cage.

Tested with scripted and CPU-vs-CPU fights in the test browser (test/cage.js
plus the existing regressions) and checked in screenshots. Not played by hand.



## 2026-12-04 08:03:35 +0000  `e39c5832`

Finishing pass: How To Play covers the modes, Records fits at 4:3, tougher cage limbs

- How To Play has a fourth page, THE MODES: every mode in a line or two,
  the limb rules, the cage kill and the NO REFUNDS buttons.
- Records counts CAGE KILLS; at 4:3 long names and values shrink to fit
  instead of overlapping.
- Cage limbs are tougher (34 instead of 24) so health and limbs run out
  closer together.
- The UI walk-through test now visits the arcade menu, THE MODES, Records,
  the cage select, the cage HUD and the finisher prompt at three shapes.

Every test suite was run before this commit and passes (who.js on its
second run, a known flake). Still not played by hand.



## 2026-12-04 08:29:21 +0000  `a8f2dc72`

Toward finished: remappable keys, colour-blind HUD, signature finishers, perf overlay, safer code

For players:
- OPTIONS > KEYBOARD KEYS rebinds the WASD-side keyboard (a key in use
  swaps; prompts and How To Play follow the new keys; Space/Enter still work).
- OPTIONS > COLOUR-BLIND HUD: cage body charts and Time Attack splits stop
  relying on red vs green.
- The cage's NO REFUNDS gets A SIGNATURE: each fighter's own finisher with
  their weapon and its words, the head launched over the bars, and a line of
  theirs. The cage result says who WALKS OUT OF THE CAGE with limbs and heads.
- F2 shows a performance overlay (FPS, worst frame, particle counts); F3
  with it showing starts a stress fight, for reading numbers off a real machine.

Under the hood: the round reset, fight update, HUD, super overlays and result
screen are one core function plus a hook list each, instead of being wrapped
over and over by every mode. Nothing should change for players.

Balance was measured on this build (2,100 CPU matches) and reported in the
README. No fighter was changed: the roster stays exactly as it is.

New tests: test/save.js (records, options and cage kills survive a reload;
a corrupt save still boots) and test/keys.js. Every suite in test/ passes;
the Game Night FIVE CLEAN HITS check now accepts a ring out, which the game
allows. Not played by hand.


