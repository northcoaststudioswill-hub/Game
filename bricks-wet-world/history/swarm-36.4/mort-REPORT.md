# MORT'S CELLAR: "ELEVEN FORTY-SEVEN" (key `mort`)

Apply: `python3 patch.py base.html out.html`. It inserts one `BLV.def('mort',...)` block before
`/* ---------- BLV levels end ---------- */` and changes nothing else. Source: `mort.js`
(the block), `gen.py` (rebuilds `patch.py` from it). Test page: `S/work52.html`.

## ENGINE CHANGES

None. Everything is level-local: the clock doors, minute stands, stalks, stream, Metronome,
HUD chip and the payday extras all live in the level block and its `L.tick` / `L.onEnter`.
One thing to know: to make the J call the fixed one (LEVELS 2.8.5) without a flicker, the level
empties `J_LINES` and `J_BACK.zeke` down to the toilet burn and "...Works on my machine." during the
celebration's sesh phase and puts the full pools back at the write-up, at `out`, or whenever the
celebration ends (skip included). Nothing in base.html is edited.

## What is built

Signature mechanic: **ON THE MINUTE.** One cellar minute is 6 s. Every door is a clock door with a face,
hands and a red/amber/green lamp. It opens for 2 s on its minute, then slams. Minute stands
("MINUTES · $10" plate) sell a minute for $10: the door holds for 6 s, a counter goes on the HUD chip
("CELLAR 11:47 · MINUTES n"), and the payday card gets a `MINUTES BOUGHT · n × $10` row with the total
cut to match. Broke: "Refund denied, meat." Standing still ticks louder and gets the heckle (free).

| Area | What's in it |
|---|---|
| M1 Jar Shelves | 3 shelf tiers (2.5/5/7.5 m) as stairs, 60 instanced jars that rattle on the beat, first clock door + stand, 2 striders + spawn, sheckels b01–b06 up the shelves |
| M2 Garden That Grows Backwards | 14 instanced clock-flower minute-stalks: within 3 m they sink 2 m/s, past 6 m they regrow. Sprinkler (ground-pound valve) grows them 50% for 20 s. Shallow sludge channel, gallery ledge, Tuesday bed. Trail b07–b12 across 6 stalks, J1 on the watered 12 m stalk, 3 striders, 2 piccolos, spawn |
| M3 Hourglass | 28 m glass column, sand stream flows up (rides at 7 m/s; jump in it to kick out the way you face onto ledges), 5 ledges + the J2 niche, 2 bellows, b13–b20 in the stream, the neck throws you onto the top bulb |
| M4 Ticking Hall | 5 clock doors 8 m apart, offset 1.2 s so a sprint hits each on its minute; deep sludge gap in bay two; 2 stands; 6 striders, 2 piccolos, spawn; b21–b28; the trapdoor clock face drops you into the chute |
| Secret: the 11:47 door | The hall clock reads 11:44 when you walk in and 11:47 three cellar minutes later. Then the east door opens (can't be bought: "Your hour is up. Mine isn't."). Room: dresser, sock drawer, hourglass that runs up, J3 |
| Clock chute | slide down 28 m with b29–b34 and a sand run-out |
| M5 Metronome Room | the boss (below), pink organ pipes, sand pinwheel of shallow sludge, the drain under its base |

**Boss: THE METRONOME.** COUNT: "ONE. TWO. THREE. FOUR." in floor letters, the arm sweeps 120° at 1 m
on each beat (jump it, or lose $10 / a can). On FOUR, 2 striders step out. WIND DOWN: the arm droops into
a ramp for 3 s; run up it onto the pink weight to stomp it (bounce). A fork ring during COUNT skips to FOUR.
Miss the window and it COUNTS YOU BACK (6 m shove toward the door). 3 stomps, 15% faster each time.
Defeat: "THR—", Mort's line, patch note, the base slides off the drain.

Specials: **Picked Tuesdays ×5** (calendar pages reading TUE on stems): s1 grows backwards (only
there when you back off), s2 on a watered stalk, s3 on the east hourglass ledge behind a bellows, s4 on
a ledge over door three (6 m: only a strider-stomp bounce plus double jump reaches it), s5 Mort's
challenge (all five hall doors without buying a minute, appears at the chute mouth).

Collectibles: 34 sheckels, 3 J, 5 specials, 4 checkpoints. Pay `L.end({pay:550})`.
Ending: payday card with `MINUTES BOUGHT`, Mort's two payday lines, Mort leaving ("I must go…"),
"See it and send it!", `SD.sesh` "theory about Mort" scene, Brick calls Zeke a J with the fixed toilet
burn, Zeke's "...Works on my machine.", June's write-up "Subject: Tuesdays." with the shovel joke on
write-up ten.

## Cut / changed

- Striders holding clock doors shut/open in a doorway: cut (enemies don't hold colliders). Striders do
  freeze between beats and piccolos hop on the beat.
- Coordinates are mine, not the design's grid (same areas, same order, same counts).
- The 11:47 door opens every time the hall clock reaches 11:47 (minutes 3–4 of a 5-minute loop), not
  once per run, so a player who misses it can wait.
- s4: you bounce off a stomped strider (stomp kills it) rather than stand on a frozen one.
- The stomp: reaching the top two steps of the ramp (or the weight) inside the 3 s window is the stomp.
  A precision jump onto a 1 m weight failed every real-input attempt, so I made it a run, not a jump.
- The hourglass: jump while riding the stream and you kick out of it the way you face (mine). Without
  it the stream held you and the ledges and J2 couldn't be reached.
- After the third stomp, the boss's leftover striders fold up so the drain and payday are calm.

## Mine (inventions)

Layout, sizes and coordinates; the stream kick-out; 6 s minute and 2 s opening; per-door 1.2 s offsets; the lamp colours;
stand look and `MINUTES BOUGHT` row; stalk rules and numbers; sprinkler numbers; the stream speed and
the jump-out kick; the bellows; the Metronome's look, pattern, ramp and rewind; the sand pinwheel;
the Tuesday page look; the HUD chip; the floor-letter count.

Lines and text that are mine:
- BRICK: "Bro. Brick owes you a minute? On credit, bro."
- BRICK: "Bro, I don't pick things. I supervise things. I supervised that Tuesday right into my pocket."
- Booth: "Up the hourglass, Nigel." / "Wrong way, Hal. Correct for the cellar."
- Patch note "0.47.9: Tuesdays are now load-bearing. Do not pick them. (You picked them.)"
- Signs: "IT IS ALWAYS 11:47" (sub under MORT'S CELLAR), "THE HOURGLASS / THE SAND GOES UP",
  "CLOCK CHUTE / SLIDE · FIVE BUCKS", "MINUTES · $10" plates.
- Banners: WATERED, ONE MINUTE · −$10, THE TICKING HALL, 11:47, MORT'S CHALLENGE, THE METRONOME,
  SKIPPED A BEAT, n OF 3, COUNTED BACK, THR— (floor), and their one-line subs.
- Write-up subject "Tuesdays." and its body; June's shovel stage direction on write-up ten.
- The joke placements: "Three minutes early. I love it." when you are exactly on time; "Early. I love it.
  I hate it." for the challenge; the Metronome in Mort's cellar.

Everything else Mort, Brick, booth and patch-note text is canon as cited in LEVELS.md §2.7.

## Checks (test page `S/work52.html`, swiftshader at 4–5.5 fps, so inputs are held until the game state says so)

- `node --check` on the module: pass. Page errors in every run (t0–t9, LITE, regression): none.
- Build 72–84 ms. Colliders 388. Merged static meshes 46. Enemies 27 (+6 from the boss).
- Draw calls, HQ: entry 57, shelves top 56, garden 104–112, hourglass 56–60, hall 133–135,
  Metronome room 74, celebration 73–123. LITE: 56–133 across 12 spots (max 133 at the hourglass top).
- Real playthrough, part 1 (t1): through the cellar door to the start, shelf sheckels by walking and
  jumping, D1 blocks Brick when shut (stopped at z 9.87), "E · Buy a minute · $10" opened it (−$10),
  walked into the garden, a stalk sank to 0.45 m under Brick and regrew to 4.2, real ground pound on the
  sprinkler, J1 taken with two real jumps off the watered stalk, s1 and s2 taken.
- Part 2 (t5, t7): walked into the stream at the floor and rode it to 31 m, landed on the top bulb;
  J2 taken by a real jump out of the stream at 18.3 m; all five hall doors run with real W (real jump
  over the sludge gap; Brick was placed back in front of each door while it was shut), Mort's challenge
  earned (s5 appeared); s4 reached by stomping a strider (held still by script under the ledge) and a
  real double jump at the bounce top: apex 34.59 vs ledge 34, while a floor double jump peaks at 32.56;
  the 11:47 door opened at 11:47 with "Three minutes early. I love it." (bay enemies frozen while waiting),
  walked in, J3 taken; trapdoor fall and full chute slide (6 sheckels); the sweep hit (−$10); Metronome
  beaten with 3 real ramp runs (Brick placed at the ramp foot each cycle, since the ramp angle changes);
  real jump + ground pound on the drain started the celebration: drain, pay, rope, walk, shout, sesh,
  j, wu, out. +$550 paid, job done, save holds 3 got ids and write-up 9.
- LITE (t8): real E buy at the first stand → payday card shows `MINUTES BOUGHT 1 × $10 = −$10`, TOTAL
  $540; J call lines are exactly the toilet burn then "...Works on my machine."; job done. (The arena was
  cleared by script in this run; the boss itself was beaten for real in t7.)
- Script check (t4): all 34 sheckels, 3 J and 5 Tuesdays can be picked up where they sit (34/34, 3/3, 5/5).
- Reload mid-level: saved inside the cellar, reloaded → outside, 2.30 m from Mort's cellar door, job done kept.
- Regression (`runreg52.sh`, `runreg52b.sh`, scripts copied into `reg/`): audit identical to `reg31.log`
  (water 0, npcIn 1, npcRoad 0, npcWater 0, npcFloat 2); errp no errors; reach 0; drive all 14 rows the
  same (stall 0.6). audit and errp ran on the build before the last two level-only edits (boss striders
  fold, J pools); those edits only run inside the cellar.

Shots (`shots/`, 1280×720, dsf 1): jar shelves, buying a minute (LITE), garden stalks, sprinkler,
hourglass ride, ticking hall with striders, the 11:47 door, clock chute, Metronome count, Metronome ramp,
payday card with MINUTES BOUGHT (LITE), June's write-up. Test-only shots are in `testshots/`.
