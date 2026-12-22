# RETURN JOBS (36.5): Mario 64 stars for the six basements

S = /tmp/claude-0/s/082809106407/scratchpad. This is a design for the builders. Nothing has been built or edited.

**Sources.**
- Canon comes from `S/blv/design/canon-index.md` and `S/blv/design/LEVELS.md`, cited the same way: `(SCRIPT:818)`, `(MOTEL:406)`, `(GAME:2963)`.
- Level facts come from what each builder **shipped**, per `S/blv/{hall,mort,gas,spin,lanes,dome}/REPORT.md`.
- Anything invented is marked **mine**. Job titles are written like star titles. A title quoting a canon line is canon. A title without a citation is **mine**.

**Will's rules.**
- Will approved 3–4 jobs per basement, so every level has **job 1, the level as built, plus jobs 2, 3 and 4**.
- Following Will's Dec 18 note ("shekels should just be the money around the whole game"), **all pay is in sheckels**.

## 0. Shared rules for every return job

### 0.1 The framework

This design follows the API I was told to expect: `L.job(n,{name,brief,spawn,setup(L,J),goal})`, with these goal helpers:

| Helper | Form I use here |
|---|---|
| timer | `{timer:secs}`, usually together with `reach` |
| no-hit | `{nohit:true}` |
| collect N placed items | `{collect:{n, at:[[x,y,z],...], make}}` |
| defeat an enemy | `{defeat:{kind|ref, n}}` |
| reach a point | `{reach:[x,y,z,r]}` |

A job may combine two helpers, for example a timer with reach. If the engine's names differ, the parameters still map directly.

- **The spawn point** is one of the level's **shipped checkpoints**. Each is given as the builder's `L.start`/`L.checkpoint` coordinates, in the level's local metres. Builders should check the area label against their own code.
- **Job items** (the placed items for a collect goal) are per attempt and **not saved**. Only the job's done flag is saved: `bl:<key>:job2`…`job4`.
  - Sheckels, J tokens and specials keep their job-1 save ids and stay collected across jobs.
  - Exception (**mine**): sheckels picked up during a return job pay out normally, the same as on a replay. A Mario 64 coin works the same way.

### 0.2 Unlocking and choosing (mine)

- Jobs 2–4 unlock once job 1 is done (`bl:<key>:pay`).
- At the cellar door the E prompt opens a small **job card**: four lines, each with its star title, a tick when done, and the brief.
- Mario 64 lets you choose any star, so all three return jobs are open together. The card's look and the tick are **mine**.

### 0.3 Boss rematches

- Each level's boss flag (`bl:<key>:boss`) currently keeps the arena cleared on re-entry. A rematch job's `setup` must **re-arm the arena** for that attempt.
- The drain stays where it is. On a rematch it is the job's exit: the job completes when the boss dies, then the drain finishes it.

### 0.4 Money (pay in sheckels)

- Will made sheckels the only currency, so job pay below is in **sheckels**.
- **Assumption for the engine agent:** the wallet total is now counted in sheckels at today's numbers. Job 1's paydays stay at **450 / 550 / 650 / 750 / 850 / 1,250 sheckels**, and a pickup coin is still worth **10 sheckels**.
- Return jobs pay **200–400**, so a full level of return jobs is worth roughly one more job 1. Every figure is **mine** and needs Will's economy check.

### 0.5 How return jobs end

Following Will's ask that every job ends in a payday, a sesh and a write-up, kept short so 18 endings don't drag (the format is **mine**):

- **Every return job** ends the same way:
  1. The PAYDAY card: job pay, plus the sheckels found this visit.
  2. The client's line for that job.
  3. Brick: **"See it and send it!"** (Will-canon).
  4. One `SD.rit` light/hit/send.
  5. The after lines (GAME:5121).
  6. Brick calls Zeke a J (`callJ`; the engine picks the burn).
  7. June's write-up card with the subject given for that job. The numbering continues from job 1.
- **The boss rematches** also get one full three-amigo scene. Only the **canon scenes not used by any job 1** are used, so nothing repeats:
  - `SD.sesh[7]` ("He pays in cash."): City Hall
  - `SD.sesh[9]` ("I can't feel my 'bro', bro."): Mort
  - `SD.sesh[1]` (the handbook that's all "no"): Gas-N-Go
  - `SD.sesh[0]` (the smoke detector, "This is an OSHA violation."): Lucky Dome
  - Scenes 2 and 10 stay unused because they mention the retired goose (BIBLE:175).
- Gary says no sentence in any return job; he is never seen.

### 0.6 The mix

| Level | Job 2 | Job 3 | Job 4 |
|---|---|---|---|
| City Hall | collect 8 | timed reach (hidden office) | boss rematch, variant |
| Mort's cellar | collect 12 (costs sheckels) | timed reach, no minutes for sale | boss rematch, no-hit |
| Gas-N-Go | variant: rising slushie, reach | collect 10 | boss rematch, timed |
| Spin City | variant: lights out, no-noise reach | collect 10 (drum-locked) | enemy hunt: 14 spawns |
| Gutter Lanes | timed reach (ball form) | no-hit run | boss rematch, strikes only |
| Lucky Dome | reach a hidden spot | timed reach, fast planks | boss rematch, watch-time limit |

Across the 18 jobs:

| Type | Count |
|---|---|
| timed | 5 |
| no-hit | 2, plus 1 no-noise |
| find N | 4 |
| boss rematch | 5 |
| named hunt | 1 |
| hidden spot | 2 |
| variant layout | 4 |

No level repeats a type twice, apart from boss rematches combined with a twist.

---

## 1. CITY HALL BASEMENT (key `hall`, Mayor Glenn)

**Shipped facts used:**
- the 35 s election, with red (A) and blue (B) TEMPORARY boxes
- Recount-O-Matic, landslide ramp, Clerk's office through a blue box at the top of A3, records catwalk, the Chamber with the Grand Organ
- checkpoints: start (2.6,0,2.4); A2 doorway (12,0,20.2); A3 foot (46,0,21); A4 catwalk (40.6,18,68.4); A5 Chamber (−18,0,Z0+2.4)

### Job 1: THE RECOUNT

The level as built (LEVELS.md §1).

### Job 2: BALLOTS NOW COUNT THEMSELVES

- **Brief:** "The ballots got loose. They've counted to four. Bring eight back."
- **Objective:** collect **8** placed ballots, with no timer.
- **What changes:**
  - **Placement.** 8 ballots (a folded white card with a red or blue stripe, **mine**) are placed in the shipped areas. Each sits on a box, so it can only be reached while its party is in office:
    - A1, on a stanchion post: 1
    - A2, on booth roofs: 2
    - A2, on a chair coalition, riding it: 1
    - A3, on ledge boxes: 2
    - A4, on flip boxes: 2
  - **Ballots count themselves.** Each ballot shows a little counter, "1… 2… 3… 4…", that ticks once per election. At **4** it hops to the next box of the *other* colour, after canon "They've counted to four." (SCRIPT:818). So a ballot you ignore moves; the move is **mine**.
  - The Chamber door stays shut and the Organ is not built.
- **Spawn:** the A2 doorway checkpoint (12,0,20.2).
- **Pay:** 200 sheckels.
- **Lines:**
  - Entry, PATCH NOTE: "0.47.3: Ballots now count themselves. They've counted to four." (SCRIPT:818)
  - First pickup, HAL and NIGEL: "The recount." / "They are recounting the recount, Hal. In the gym." (SCRIPT:816–817)
  - Done, GLENN: "So decreed. Temporarily." (GAME:2963)
- **Write-up subject (mine):** "Ballots. Brick returned eight. Seven of them were his."
- **Source:** canon SCRIPT:818. Items, placement and the hop are **mine**.
- **Size:** about 70 lines: 8 item positions, a per-ballot counter on the election event, a hop table.

### Job 3: THE POLLS CLOSE IN THIRTY-FIVE SECONDS

- **Brief:** "Three elections. Get to the Clerk's office before the third one."
- **Objective:** **timer 105 s** (three terms) plus **reach** the Clerk's desk (the shipped J3 desk position, r 1.5).
- **What changes:**
  - The timer shows as election terms: "TERM 1/3 · 0:35".
  - At the start the election clock is set so **red is in office**. The Clerk's blue door box is only solid in blue terms, so the player must climb the ramp in time to catch the blue term (terms 2 or 3) at the top.
  - Landslides run as normal. All sheckels already taken stay gone.
  - No Organ.
- **Spawn:** start (2.6,0,2.4).
- **Pay:** 250 sheckels.
- **Lines:**
  - Each flip, NIGEL: "The polls close in thirty-five seconds, Hal. Again." (SCRIPT:769). This line is shipped already.
  - Done, the office patch note "0.47.3: The clerk now has a secret office. He counted it." (SCRIPT:788)
  - Done, GLENN: "Your mayor is here. Temporarily." (GAME:2963)
  - Fail (the time runs out), GLENN: "Vote Glenn. Again. And again. I always come back." (SCRIPT:762)
- **Write-up subject (mine):** "Brick ran in a polling place. Per my last email, we walk."
- **Source:** canon SCRIPT:769. The run and the 105 s are **mine**.
- **Size:** about 60 lines.

### Job 4: ORGANS MAY NOW HOLD OFFICE

- **Brief:** "The Organ got re-elected. It slides every election now."
- **Objective:** **defeat** the Grand Organ (boss rematch, 9 stomps).
- **What changes:**
  - The arena is re-armed, and the **phase-3 rule runs from the first stomp**: the podium slides 6 m at every election (the shipped phase 3).
  - Note rings come in pairs from phase 1.
  - Only the spring pads "in office" work, as shipped.
- **Spawn:** the A5 Chamber checkpoint (−18,0,Z0+2.4).
- **Pay:** 300 sheckels.
- **Lines:**
  - Entry, PATCH NOTE: "0.48: Organs may now hold office." (SCRIPT:853)
  - Entry, GLENN: "The Organ has endorsed me. I have endorsed the Organ. Very bipartisan." (SCRIPT:881)
  - Defeat, EDRIC: "The count is in. Glenn: all of it. The Grand Organ: one. The Organ voted for itself." (SCRIPT:887), then GLENN "As planned. Temporarily." (SCRIPT:888). Both are shipped.
- **Ending scene:** `SD.sesh[7]` ("He pays in cash." / "...Pass the rig.").
- **Write-up subject (mine):** "The Organ. Second term. Same incident."
- **Source:** canon SCRIPT:853 and 881. Phase 3 from the start is **mine**.
- **Size:** about 50 lines, flags on the shipped boss.

---

## 2. MORT'S CELLAR (key `mort`, Mort: punctuality, "meat" and rudeness only)

**Shipped facts used:**
- the clock doors (6 s minute, open 2 s), minute stands at $10 (now 10 sheckels)
- the garden of 14 backwards stalks, sprinkler, hourglass stream up, Ticking Hall with 5 doors, the 11:47 door, clock chute, the Metronome
- checkpoints: start (5,0,7.9); garden (17.5,0,16.2); hourglass foot (34.4,0,23.4); Ticking Hall (41,28,21.4); Metronome Room (36.6,0,−65.4)

### Job 1: ELEVEN FORTY-SEVEN

The level as built (LEVELS.md §2).

### Job 2: DO NOT PICK THE MINUTES

- **Brief:** "Mort's garden grew minutes. Pick twelve. He'll charge you."
- **Objective:** collect **12** placed minutes in the garden.
- **What changes:**
  - **Placement.** 12 minutes (clock-face flower heads, **mine**) grow on the shipped minute-stalks and in the beds.
  - **They grow backwards**, using the shipped stalk rule: a minute is only there while Brick is **more than 6 m away**, and sinks when he comes within 3 m. You grab it by jumping in from distance or riding a watered stalk. The sprinkler grows them 50% too.
  - **Each minute picked costs 10 sheckels** at once, after canon "0.47.4: Minutes now cost ten bucks. They always did." (SCRIPT:1081). The cost is **mine**. The job pays 300, so the net is 180. The joke is the job.
  - The Ticking Hall doors are shut and the chute is closed. No Metronome.
- **Spawn:** the garden checkpoint (17.5,0,16.2).
- **Pay:** 300 sheckels, minus 120 for minutes, net 180. The payday card shows `MINUTES PICKED · 12 × 10`, reusing the shipped `MINUTES BOUGHT` row.
- **Lines:**
  - Entry, MORT: "MORT'S GARDEN. Minutes, hours, the odd Tuesday. Do not pick the Tuesdays." (SCRIPT:1076)
  - Entry, PATCH NOTE: "0.47.4: Time in the garden now grows. Water it." (SCRIPT:1079)
  - Each pick, MORT (one only, each 30 s): "Tick. Tick. That is you, meat." (SCRIPT:2190)
  - Mid, booth: "Mort, in his garden." / "The minutes grow back, Hal. That is the whole point of a garden." (SCRIPT:1077–1078)
  - Done, MORT: "I sell minutes. Ten bucks a minute. You've already spent thirty listening to this." (GAME:2963)
- **Write-up subject (mine):** "Minutes. The sign said DO NOT PICK THE MINUTES. That is two signs now."
- **Source:** canon LORE:37 (DO NOT PICK THE MINUTES) and SCRIPT:1081. The items and the charge are **mine**.
- **Size:** about 80 lines. It reuses the stalk distance rule for the item visibility.

### Job 3: KISS MY PUNCTUAL ASS

- **Brief:** "Up the hourglass and through the Ticking Hall before 11:47. No minutes for sale."
- **Objective:** **timer** plus **reach** the trapdoor clock face at the end of the Ticking Hall (its shipped position, r 2).
  - The timer is the cellar clock: it starts at **11:37** and the job fails at **11:47**. That is 10 cellar minutes, **60 s**.
- **What changes:**
  - **Every minute stand is closed.** The sign reads "MINUTES · SOLD OUT" (**mine**).
  - The doors still open only on their minute, so you have to arrive on the beat.
  - The 11:47 secret door is shut, because 11:47 is the deadline.
  - Garden and shelves are as shipped; the run starts at the hourglass foot.
- **Spawn:** the hourglass foot checkpoint (34.4,0,23.4).
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, MORT: "Mort's here. On time. To the second. Kiss my punctual ass." (GAME:2963)
  - Arriving early at a shut door, MORT: "Early. I love it. I hate it." (SCRIPT:2095)
  - Late, MORT: "You're late. You weren't due, and you're still late." (MOTEL:199). The job fails.
  - Done, MORT: "I have never once been late. You're welcome, meat." (GAME:2963)
- **Write-up subject (mine):** "Punctuality. Brick was on time. I am documenting it because it will not happen again."
- **Source:** canon GAME:2963 (title line) and MOTEL:52 ("It is always 11:47"). The 60 s and the sold-out stands are **mine**.
- **Size:** about 60 lines: drive the shipped hall clock, disable the stands.

### Job 4: IT COUNTED ME BACK

- **Brief:** "The Metronome again. Take one hit and it counts you back to one."
- **Objective:** **defeat** the Metronome (3 stomps) with **no hit**.
  - A hit does not fail the job; it **restarts the fight**: the Metronome counts Brick back to the arena door and resets to 3 HP. This uses the shipped "COUNTED BACK" shove and banner (**mine**, after canon).
  - Done = 3 stomps in a row with no hit.
- **What changes:**
  - The arena is re-armed.
  - The beat starts at the shipped phase-2 speed (+15%).
- **Spawn:** the Metronome Room checkpoint (36.6,0,−65.4).
- **Pay:** 300 sheckels.
- **Lines:**
  - Entry, booth: "The lights are coming up, Nigel." / "And something is keeping time, Hal." (SCRIPT:1325–1326)
  - Entry, MORT: "You hear that tick? That is not my minute." (SCRIPT:2187)
  - On a hit, EDRIC is never seen, so his line appears as a banner quote: "It counted me back." (SCRIPT:1376), then "Four. It always gets to four. Then it starts again." (SCRIPT:1378)
  - On a hit, MORT: "Your minute. Gone. Lovely." (SCRIPT:2188)
  - Done, MORT: "That happens Thursday. Don't wear white." (GAME:3869)
- **Ending scene:** `SD.sesh[9]` ("Bro. I can't feel my 'bro', bro." / "Those were reflexes, bro.").
- **Write-up subject (mine):** "The Metronome. Brick was counted back. He came back. Nobody asked."
- **Source:** canon SCRIPT:1376. The no-hit reset is **mine**.
- **Size:** about 50 lines.

---

## 3. GAS-N-GO BASEMENT (key `gas`, Vern)

**Shipped facts used:**
- the tide LOW 0.3 / MID 12 / HIGH 22 at 2 m/s, with three levers
- diving (hold pound), brain freeze 10 s, free-air bubbles over sunk pumps, the Air Line (3 pumps, ledges at 7.5/15/23)
- the oil slide, the roller bridge at y 24 with the breaker, the stockroom at HIGH, Pump Four's tank
- checkpoints: start, staff stairs (30,26,−37.6); bridge (41,24,37.5); MID ledge (40.6,13,17.4); tank door (26.5,0,45.2)

### Job 1: THE DEEP END

The level as built (LEVELS.md §3).

### Job 2: THE SLUSHIE MACHINE NOW HAS A DEEP END

- **Brief:** "The slushie machine won't stop. Get up to the breaker before the blue gets you."
- **Objective:** a **variant layout** plus **reach** the roller-bridge breaker (its shipped position, r 1.5).
- **What changes:**
  - **The tide rises on its own.** It starts at **LOW** and rises at **0.15 m/s**, all the way to HIGH (22 m) in about 145 s. **All three levers are jammed**: pulling one plays a clunk and Vern's line.
  - The player starts on the drained deep-end floor and climbs the **Air Line** bounce pads and catwalks to the bridge.
  - The rule that makes it tense: **a sunk air pump stops bouncing**, as shipped. You must bounce each pump before the slushie covers it, or swim up past it with brain freeze running.
  - The pour from the slushie machine nozzle (shipped decor) runs at full.
  - The tank and stockroom are closed.
- **Spawn:** the deep-end floor (local (30,0.3,28)), a new spawn point beside the shipped well-floor sheckel line. This is the only new spawn point in the design.
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, PATCH NOTE: "0.47.2: The slushie machine now has a deep end." (SCRIPT:354)
  - Entry, VERN: "The slushie machine has been 'blue' for nine years. Nobody knows what flavor blue is." (GAME:2963)
  - A jammed lever, VERN: "Price just went up while you were talking." (GAME:2963)
  - Brick at the first pump: "You know what this town needs? A lazy river." (GAME:2963)
  - Done, VERN: "Fine. Two stars." (GAME:3875)
- **Write-up subject (mine):** "The slushie. Again. It is still blue. It is now higher."
- **Source:** canon SCRIPT:354. The continuous rise and the jammed levers are **mine**.
- **Size:** about 70 lines: override the tide target and speed, jam the levers, reach goal.

### Job 3: CLEAN-UP ON AISLE EVERYTHING

- **Brief:** "Aisle three is on the floor. So is everything else. Pick up ten cans."
- **Objective:** collect **10** placed spilled cans.
- **What changes:**
  - **Placement.** 10 oil cans (the shipped spilled-can decor, made collectable, **mine**) are spread across every tide state:
    - on the aisle-three slide, in the air over the second lip: 2
    - sunk in the deep end, reached by a dive at MID or a walk at LOW: 2
    - on the Air Line ledges: 2
    - riding the canoe hot dog: 1
    - on the bridge rollers: 1
    - in the stockroom, at HIGH only: 2
  - The levers work as shipped. No boss.
- **Spawn:** start (30,26,−37.6).
- **Pay:** 200 sheckels.
- **Lines:**
  - Entry, VERN: "Clean-up on aisle everything." (GAME:2963)
  - Entry, booth: "Inside the mini-mart." / "Vern has stocked it, Hal. With what is the question." (SCRIPT:347–348)
  - At the stockroom, PATCH NOTE: "0.47.2: Two-for-one is now one-for-two." (SCRIPT:352)
  - Done, VERN: "I don't help people. I review them." (GAME:2963)
- **Write-up subject (mine):** "Aisle three. Brick cleaned it. I have no form for that."
- **Source:** canon GAME:2963 (title) and SCRIPT:346 ("Aisle three is also on the floor."). The cans as items and their spots are **mine**.
- **Size:** about 60 lines.

### Job 4: PUMP FOUR IS NOW LISTENING

- **Brief:** "Pump four again. The price goes up every five seconds you take."
- **Objective:** **defeat** Pump Four (3 stomps) with a **timer**. The pay falls the longer it takes.
- **What changes:**
  - The arena is re-armed. The tide is LOW and the floodgate open, so you walk straight in.
  - Pump Four's display counts the **job's pay down** instead of $4.47 up: it starts at **400** and loses **10 sheckels every 5 s**, with a floor of **100** (**mine**).
  - The phase-2 bellows are awake from the start.
- **Spawn:** the tank door checkpoint (26.5,0,45.2).
- **Pay:** 400 down to 100 sheckels, by time.
- **Lines:**
  - Entry, booth: "Pump four." / "It is doing a thing, Hal. It is doing it at us." (SCRIPT:385–386)
  - Entry, SIGN: "0.46.2: Pump four is now listening." (SCRIPT:374)
  - Every 30 s, VERN: "Price just went up while you were talking." (GAME:2963)
  - Each stomp (first only), VERN: "Jump on it gently. You break it, you bought it. You already bought it. Two stars." (SCRIPT:413)
  - Defeat, VERN: "I reported pump four at 2:14 A.M. Nobody came. Nobody ever comes. Two stars." (SCRIPT:436). This is shipped.
- **Ending scene:** `SD.sesh[1]` ("As H.R., I have to say this is inappropriate." / the handbook that is all "no").
- **Write-up subject (mine):** "Pump four. Brick jumped on it. Not gently."
- **Source:** canon SCRIPT:374. The falling price is **mine**.
- **Size:** about 55 lines.

---

## 4. SPIN CITY (key `spin`, Tinfoil Ted, never seen; Ted is a voice on the PA, as shipped)

**Shipped facts used:**
- drums WASH/RINSE/SPIN, SPIN surf, RINSE-only portholes
- the fold room in the dark with Gary's light, NOISE, 3 listening windows, Ted's Corner (quiet approach)
- the change machine (2 spawns every 15 s, jammed by a stomp), red strings (every third snaps)
- Dryer Six; spawn mimicry (spawns hop when Brick jumps)
- checkpoints: start (46,0,9); S1 west (24,0,3); fold room (20,0,27.5); shaft foot (35,0,30.2); S5 (38,24,41.6); Dryer Six (73.8,24,45.3)

### Job 1: THE SPIN CYCLE

The level as built (LEVELS.md §4).

### Job 2: I FOLD IN THE DARK

- **Brief:** "Lights out. Gary's light only. Reach the top of the red string without the windows hearing you."
- **Objective:** a **variant layout** plus **reach** the top of the Red String shaft (the S5 checkpoint, r 2), with **no NOISE**. NOISE is a fail, using the no-hit helper keyed to the shipped NOISE event (**mine**).
- **What changes:**
  - **Lights out in S3 and S4**: the ambient light drops to near black. The only light is **Gary's**, which now **follows Brick** with a 1 s lag instead of sweeping (**mine**).
  - The snapping strings are hard to see, so their red glows faintly (**mine**).
  - Towel stacks stay soft, so landing on them makes no NOISE, as shipped.
  - All 3 windows listen in the shaft too: 2 extra windows on the cork wall (**mine**).
  - The drums are off (still, RINSE). The path is S1 → Drum One (still) → lint chute → fold room → shaft.
- **Spawn:** start (46,0,9).
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, TED: "I fold in the dark. It's safer." (MOTEL:409)
  - Entry, stage direction: "(Gary holds the light. Gary holds on.)" (SCRIPT:2155)
  - On NOISE (fail), TED: "{T} is a bird." (GAME:2963), with {T} = Brick
  - On NOISE (fail), stage direction: "(Gary keeps the light on you anyway.)" (SCRIPT:2080)
  - Done, stage direction: "(Gary flicks the light twice.)" (SCRIPT:2081)
  - Done, TED: "That's part of it. That's all part of it." (GAME:2963)
- **Write-up subject (mine):** "Lights. They were off. Brick was quiet. I am suspicious."
- **Source:** canon MOTEL:409. The lights-out and the following light are **mine**.
- **Size:** about 70 lines: ambient override, light follows Brick, a NOISE fail hook, 2 window positions.

### Job 3: WHO OWNS THE DOME? FOLLOW THE QUARTERS

- **Brief:** "Ted wants his evidence back. Ten quarters, all inside the drums."
- **Objective:** collect **10** placed quarters. They are Ted's evidence, not money: the shipped convention that quarters are not money stands.
- **What changes:** 10 quarters (the shipped quarter-drip look, made collectable, **mine**), all inside the drums and each locked to a cycle phase:

| Drum | Quarters | Where | When |
|---|---|---|---|
| Drum One | 3 | on the baffles | ride them in WASH |
| Drum One | 2 | on the SPIN surf arc | SPIN |
| Drum Two | 2 | under the baffles | RINSE only |
| Drum Two | 1 | on the porthole lip | RINSE only |
| Drum Three | 2 | at the top of its spin | SPIN surf |

  Dryer Six stays shut.
- **Spawn:** the S1 west checkpoint (24,0,3).
- **Pay:** 200 sheckels.
- **Lines:**
  - Entry, TED: "Who owns the Dome? Follow the quarters." (MOTEL:406)
  - Entry, booth: "The rinse cycle." / "That's a lot of foam for a man in a hoodie, Hal." (SCRIPT:320–321)
  - Mid, TED: "Follow the red string. The string is also in on it." (GAME:2963)
  - Done, TED: "This hat blocks forty percent of thoughts." (GAME:2963)
- **Write-up subject (mine):** "Quarters. Brick followed them. They led to a dryer. I am not following that."
- **Source:** canon MOTEL:406. The quarters as items and their spots are **mine**.
- **Size:** about 60 lines. Items are parented to the drum groups so they turn with them.

### Job 4: SPAWNS NOW MULTIPLY

- **Brief:** "The change machine reports to someone. It's reporting a lot. Stomp fourteen spawns."
- **Objective:** **defeat** **14 spawns** (a hunt, `{defeat:{kind:'spawn',n:14}}`). Spawns that drown by copying Brick count, as shipped ("IT COPIED YOU").
- **What changes:**
  - **The change machine can't be jammed.** It coughs **2 spawns every 10 s** (shipped: every 15 s) for as long as the job runs.
  - All 3 fold-room windows start awake.
  - The drums run as shipped. Dryer Six is shut.
  - The game is to use mimicry: jump beside a lint pit and they follow you in.
- **Spawn:** the S1 west checkpoint (24,0,3), next to the change machine.
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, PATCH NOTE: "0.47: Spawns now multiply. (Known issue.)" (SCRIPT:63)
  - Entry, TED: "The windows listen. The washers record. The change machine reports to someone." (MOTEL:407)
  - Spawn death, booth: "Taken out by a spawn the size of a shoe." / "Absolute schoolboy defending." (SCRIPT:1700–1701)
  - At 7 spawns, booth: "The spawn wins that one." / "It's mostly hat, Hal. He lost to a hat." (SCRIPT:1702–1703). Used as the halfway heckle, a **mine** placement.
  - Done, TED: "I KNEW IT. I didn't know what, but I knew it, and this is it." (GAME:2963)
- **Write-up subject (mine):** "Spawns. Brick stomped fourteen. Lil Cache has filed a counter-report."
- **Source:** canon SCRIPT:63; Lil Cache "It is not stealing. It is training." (LORE:97) for the mimicry. The unjammable machine and the count are **mine**.
- **Size:** about 50 lines.

---

## 5. GUTTER LANES (key `lanes`, Coach Lightning; team: Mistake Bay Minnows, as the builder chose)

**Shipped facts used:**
- ball form (16 m/s, 20 in gutters)
- Lane One HUSTLE boards, Lane Two sweeps, Lane Three oil
- strike showers, the pit (crusher, conveyors, deep trench), the ball-return lift to the catwalk
- monitor platforms, the film room (door open 2.2 s of every 7), the Lane Four Pinsetter (3 frames, jam at 7 or more)
- checkpoints: start (20,0,3); lane heads (12,0,13); pit (5,−6,75.6); catwalk (4,10,87); lane four approach (29,0,24)

### Job 1: LANE FOUR

The level as built (LEVELS.md §5).

### Job 2: BEND YOUR KNEES

- **Brief:** "Shoe counter to the film room in ninety seconds. Stay low."
- **Objective:** **timer 90 s** plus **reach** inside the Coach's film room (r 2).
- **What changes:**
  - The route is fixed by the timer: Lane One under the HUSTLE boards (ball form) → the pit → the ball-return lift → the catwalk → the monitors → the film-room door, whose 2.2 s-in-7 opening you must hit.
  - Lanes Two and Three are roped off with OUT OF ORDER tape (**mine**), so there is one route.
  - No pins on Lane One; the boards still push a standing Brick back.
- **Spawn:** the lane heads checkpoint (12,0,13).
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, COACH: "Bend your knees! Not you. Everybody. As a town." (MOTEL:393)
  - Entry, HAL: "Roll it, Gerald." (MOTEL:234)
  - Fail, COACH: "That's a rebuilding year." (GAME:2963)
  - Done, COACH: "I've got film to watch. It's the kids losing." (GAME:2963)
- **Write-up subject (mine):** "Brick rolled into a private office. Per my last email, knock."
- **Source:** canon MOTEL:393. The route and the 90 s are **mine**.
- **Size:** about 55 lines.

### Job 3: I'VE CUT SIX-YEAR-OLDS WITH MORE HEART

- **Brief:** "The Coach is watching your form. Lanes, pit and catwalk without a single hit."
- **Objective:** **no-hit** plus **reach** the lane-four approach landing off the catwalk (the shipped drop point, r 2).
  - **Any** hit fails the job and sends you back to the spawn: a sweep bar, a crusher, a spring pin, a kite dive, a HUSTLE board while standing. Falling into the trench counts as a hit.
- **What changes:**
  - **Lane Two's sweeps drop every 2 s** (shipped: 3 s).
  - The pins on all three lanes are **awake** spring-Reedkin that hop at you instead of standing racked (**mine**).
  - Both catwalk kites are awake.
  - The Coach's "notes on your form" (canon idea, MOTEL:46) appear as a HUD line that counts **stance**: the seconds spent in ball form (**mine**, a cosmetic score only).
- **Spawn:** the lane heads checkpoint (12,0,13).
- **Pay:** 250 sheckels.
- **Lines:**
  - Entry, COACH: "New bowler! Name, shoe size and how badly you want it." (MOTEL:388)
  - Fail, COACH: "I've cut six-year-olds with more heart." (GAME:2963)
  - Fail, booth: "Somebody ring my nan." (MOTEL:250)
  - Done, COACH: "Greatest football mind of this or any century." (GAME:2963)
- **Write-up subject (mine):** "Brick was not hit. I checked twice. It is going in the file anyway."
- **Source:** canon GAME:2963 (title). The no-hit route is **mine**.
- **Size:** about 60 lines.

### Job 4: THE WISHBONE IS TIMELESS

- **Brief:** "Lane four again. Strikes only. Anything less and it re-racks."
- **Objective:** **defeat** the Lane Four Pinsetter (3 frames). **A frame only jams on a strike** (10 pins), not on 7.
- **What changes:**
  - The arena is re-armed. Frame 1 is oiled from the start; frame 3 keeps its two sweep-bar springs.
  - A fork ring still gives one free strike per attempt, not per frame (**mine**).
- **Spawn:** the lane four approach checkpoint (29,0,24).
- **Pay:** 350 sheckels.
- **Lines:**
  - Entry, booth: "Lock the doors, Hal. Nobody leaves till it's over." (MOTEL:249)
  - Entry, COACH: "Lane four is out of order. Lane four has been out of order since the Dome." (MOTEL:391)
  - Strike: NIGEL "GET IN, Hal." (MOTEL:246), and Brick "Built different. Plumbed different." (GAME:2963)
  - Defeat, COACH: "THE WISHBONE IS TIMELESS." (GAME:2963). This is shipped.
  - Lane-four sign: "IN ORDER" → "OUT OF ORDER", as shipped.
- **Ending:** the short return ending. No free full scene is left. Alternatively, Will may want to reuse `SD.sesh[4]` from job 1.
- **Write-up subject (mine):** "Three strikes. Brick says that is good. In H.R., three strikes is a process."
- **Source:** canon GAME:2963. The strikes-only rule is **mine**.
- **Size:** about 45 lines.

---

## 6. LUCKY DOME (key `dome`, Madame Sum)

**Shipped facts used:**
- the count room with TEMPORARY planks (drop 0.5 s after landing, back in 3 s)
- the High Roll die and its gate-6 and gate-1 sockets, the loaded-die channel
- chip towers with TEMPORARY chips, the Countess's wheel, the Cage with ledger seesaws, Perc's Book
- the Crown with the Calliope (bars, tired, pedal, watch time); the glass dome with gold ribs
- checkpoints: start (3.4,0,7.7); count room far bank (54,0,9.5); Crown (33.5,24,42)

### Job 1: THE HOUSE

The level as built (LEVELS.md §6).

### Job 2: TIE GOES TO THE HOUSE

- **Brief:** "Somewhere up in the dome is the best seat in the house. The house is Brick. Go sit in it."
- **Objective:** **reach a hidden spot**: **the House Seat** (**mine**), a gold chair on the dome's **top gold rib**, about 4 m above the Crown floor and out over the felt.
- **What changes:**
  - **The way up (mine).** Climb the chip towers to the top TEMPORARY chip. From it, **stomp a kite in its glide** (the shipped kite stomp gives a bounce), then double jump onto the nearest gold rib (a new 1 m-wide walkable rib collider). Walk the rib up to the seat.
  - The kites circle at the top of the towers, as shipped.
  - The Crown gate stays shut and there is no Calliope. The rib is the only way up.
  - The seat is visible from the start, from the Felt, through the glass. That is the Mario 64 "see it, work it out" hook.
- **Spawn:** start (3.4,0,7.7).
- **Pay:** 300 sheckels.
- **Lines:**
  - Entry, BRICK: "Tie goes to the house. House rules, bro. I am the house." (GAME:2963)
  - Entry, booth: "We're back, and nothing has improved." (MOTEL:233)
  - On the rib, SUM: "Joy is for the common areas. This is not a common area." (MOTEL:367)
  - Done, BRICK: "Bro! Welcome to the Lucky Dome, bro. My casino, bro. I supervise, bro." (MOTEL:168)
  - Done, SUM: "That is not in the bylaws." (GAME:2963)
- **Write-up subject (mine):** "Brick sat on the roof of his own casino. The house is Brick. The house is on the roof."
- **Source:** canon MOTEL:31 ("Tie goes to the house. The house is Brick."). The seat, the rib route and the spot are **mine**.
- **Size:** about 60 lines: 1 rib collider, the seat model, the reach goal, the kite-bounce height check.

### Job 3: CASHIER IS NEVER HAPPY

- **Brief:** "Sum's window closes in seventy-five seconds. The planks are in a hurry too."
- **Objective:** **timer 75 s** plus **reach** Madame Sum's cage window (the shipped s4 window position, r 1.5).
- **What changes:**
  - **TEMPORARY planks and chips drop after 0.25 s** (shipped: 0.5 s), so you can't stop on one.
  - The window is open from the start; no seesaw needed.
  - The route: the count-room moat → the Felt → **roll the die to the gate-6 socket** (which opens the cash lift) → the lift → the ledger ledges → the window.
  - The die puzzle under the clock is the point.
- **Spawn:** start (3.4,0,7.7).
- **Pay:** 300 sheckels.
- **Lines:**
  - Entry, SUM: "Cashier is open. Cashier is always open. Cashier is never happy." (MOTEL:363)
  - Entry, banner (shipped): Beef's "TEMPORARY planks drop half a second after you land. Do not stand there admiring them." (SCRIPT:996). The **mine** joke is that this time they drop in a quarter.
  - Fail, SUM: "Grief is a luxury item, {T}. You will be invoiced." (GAME:2963)
  - Done, SUM: "Your winnings have been reviewed. They do not balance." (MOTEL:364)
  - Payday: the card shows the shipped **ATM FEE / FEE FOR THE FEE** rows again, −10 sheckels each. Canon "The ATM charges a fee for the fee. It is in the bylaws." (MOTEL:365)
- **Write-up subject (mine):** "Brick ran to a cashier. The cashier was not happy. Per my last email, nobody is."
- **Source:** canon MOTEL:363. The 75 s and the faster planks are **mine**.
- **Size:** about 50 lines.

### Job 4: IT HAS A LOT OF WATCH TIME

- **Brief:** "The Calliope is back, and it's hungry for watch time. Don't stand still."
- **Objective:** **defeat** the Calliope (9 stomps). **Fail if its watch-time meter fills.**
- **What changes:**
  - The arena is re-armed.
  - The shipped watch-time meter **fills twice as fast** and **never drains on its own** (**mine**). Only a stomp drains it, by a third.
  - Phase-2 kites come from the start.
  - The phase-3 pedal shortcut stays: tip the High Roll die onto the pedal.
- **Spawn:** the Crown checkpoint (33.5,24,42).
- **Pay:** 400 sheckels.
- **Lines:**
  - Entry, THE FEED (canon guest, LORE:17): "This one's the Calliope. It has a lot of watch time. Don't take it." (SCRIPT:645)
  - Entry, booth: "Is that a steam whistle?" / "That's the Calliope, Hal. It's coming up." (SCRIPT:622–623)
  - On the phone, ZEKE: "It's a steam organ. It gets tired every few bars. That's when I hit it." (SCRIPT:646). This placement is shipped.
  - Fail, the Feed: "Good evening. Don't get up. You never do." (SCRIPT:499)
  - Defeat, BRICK: "Bro. If you break the Calliope, that is a separate invoice." (SCRIPT:647)
- **Ending scene:** `SD.sesh[0]` ("Bro. See one, send one." / the smoke detector gives up / June: "This is an OSHA violation.").
- **Write-up subject (mine):** "The Calliope. Brick broke it twice. Brick invoiced Brick twice."
- **Source:** canon SCRIPT:645. The fail rule and the doubled meter are **mine**.
- **Size:** about 45 lines.

---

## 7. Totals and notes for the engine agent

| Level | Job 2 | Job 3 | Job 4 | Return pay (sheckels) |
|---|---|---|---|---|
| City Hall | collect 8 | 105 s reach | Organ rematch | 750 |
| Mort's cellar | collect 12 (net 180) | 60 s reach | Metronome no-hit | 730 |
| Gas-N-Go | rising tide reach | collect 10 | Pump Four, timed pay | 450–750 |
| Spin City | lights out, no noise | collect 10 | hunt 14 spawns | 700 |
| Gutter Lanes | 90 s reach | no-hit | strikes-only rematch | 850 |
| Lucky Dome | hidden spot | 75 s reach | Calliope, watch-time fail | 1,000 |

Every job works in the shipped rooms. Only **one new spawn point** (the Gas-N-Go deep-end floor) and **two new colliders** (the Dome's gold rib and its seat) are added.

**What the framework needs, beyond the expected helpers:**
1. **Fail conditions**: time out, a hit, a custom event such as NOISE or watch time full. On fail: banner, a line, then respawn at the job spawn with the job reset.
2. **A pay modifier**: Gas-N-Go job 4's pay falls with time, and Mort job 2 charges per item. `J.pay` should be editable before the payday.
3. **Re-arming a boss arena** whose `bl:<key>:boss` flag is set.
4. **A per-job ending**: the scene index or none, and the write-up subject.
5. A way for a job's `setup` to **switch off** level features: close a gate, stop the change-machine jam, set the tide.

## 8. For Will to decide

1. **The pay scale in sheckels.** I assumed one wallet unit = one sheckel, with a pickup coin worth 10.
2. **Return-job endings.** Every return job gets the short ending (payday, "See it and send it!", one rit, the J call, June's write-up), and only boss rematches get a full scene. That uses up the four unused canon scenes (0, 1, 7, 9). The Lanes rematch has none left, unless a scene repeats.
3. **Mort job 2 charges per minute picked.** That is canon flavour ("Minutes now cost ten bucks"), but it is the one job that costs the player money.
4. **Unlocking.** All three return jobs open together after job 1, as in Mario 64, rather than one at a time.
