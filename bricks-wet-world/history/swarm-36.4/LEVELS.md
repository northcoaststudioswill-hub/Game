# BRICK'S WET WORLD: THE BASEMENTS

Six job basements, each rebuilt as a full level. This is a design document for the builder. Nothing in work29.html has been changed.

**How to read it.**
- A citation such as `(SCRIPT:763)` points to a line in canon-index.md, which gives the full path and the quote.
- **mine** marks anything I made up.
- Anything without **mine** is canon. Canon is placed exactly as written, though usually somewhere new. A canon line or object used in a new place is still quoted as canon, and the new placement is marked **mine**.
- Brick is the player. Many canon lines were written for Zeke as the player in *Oops In Advance*; here they are aimed at Brick. That redirection is **mine**.

**Money.** Following Will's update relayed by the coordinator, the cash in the basements is **sheckels**. This is Brick's word for cash, $10 each. Sheckels form the coin trails, appear in the counts and show on the payday card. The coordinator's message said "sheckels" is OK in Mistake Bay and is Will's call (**Will-canon**). The game has no prior text using the word. J tokens are separate: they are the existing JT currency for the WHO'S THAT J? quiz and Brick's Market (GAME:4022).

**A guard rail (mine).** "Sheckels" is Brick's word. It appears in Brick's lines and on the HUD and payday card, and no other character says it. In Mort's cellar the minute stands show "$10" and never "sheckel". BIBLE.md:76 removed Mort's gold because "the codex flags that combination as reading like a caricature", and Mort must not be put next to the money word.

**Celebration.** "See it and send it!" is Will's phrase (**Will-canon**). In every ending Brick shouts it, then gives the canon call "Bro. It's time. See one, send one." (BIBLE:217).

---

## 0. Shared rules for all six levels

### 0.1 How jobs unlock today, and the order I propose

What the code does today (work29.html):
- Nothing gates the six jobs. `job()` is called six times (GAME:3868–3898), and the van menu lists every job not yet done.
- The tutorial mission `job` (around GAME:6271) pings the **nearest** undone basement.
- Brickland is at `BL={x:66,z:50}`. Distances from it:
  - City Hall door (HALL 0,-31): about 112 m
  - Mort's cellar door (-46.6,-44.2): about 146 m
  - The Bayfront basements are across the causeway. Gas-N-Go is at z -229 (about 293 m). Spin City is about 300 m. Lanes and the Lucky Dome are beyond that.
- So a new player meets **City Hall first** and Mort's cellar second.
- Reedkin only show up after a job is done (`reedIn`, GAME:4344–4357). The first basement therefore has no Reedkin today. In the new levels, Reedkin are part of each level from the start; this change is **mine**.

The difficulty order follows the order the tutorial already leads players through. No gating is needed: each level's difficulty tag is a hint, not a lock.

| # | Level | Client | Today's pay | New payday (**mine**) | Star enemy | Boss |
|---|---|---|---|---|---|---|
| 1 | City Hall basement: THE RECOUNT | Mayor Glenn | $200 | **$450** | piccolo | The Grand Organ (canon boss) |
| 2 | Mort's cellar: ELEVEN FORTY-SEVEN | Mort | $150 | **$550** | strider | The Metronome (canon boss) |
| 3 | Gas-N-Go basement: THE DEEP END | Vern | $120 | **$650** | bellows | Pump Four (canon boss) |
| 4 | Spin City: THE SPIN CYCLE | Tinfoil Ted | $130 | **$750** | spawns | mini-boss Dryer Six (canon object; boss behaviour **mine**) |
| 5 | Gutter Lanes: LANE FOUR | Coach Lightning | $160 | **$850** | spring | mini-boss the Lane Four Pinsetter (**mine**) |
| 6 | Lucky Dome: THE HOUSE | Madame Sum | $250 | **$1,250** | kite | The Calliope (canon boss; placement **mine**) |

Each kind of Reedkin stars in exactly one level. The five canon kinds are piccolo, strider, spring, bellows and kite (LORE:127). Spawns star in the sixth.

Paydays, plus up to 40 sheckels ($400) per level, put about $4.5k–7k into the economy over the six levels. Patches cost $100–200, so **Will should check the economy**.

### 0.2 Where the levels live, and the engineering notes (for the builder)

**Placement.** Keep the existing slots. `job(o)` places room *i* at x = `420 + i*60`, y = `FY` (-30). Levels are bigger than 60 m, so:
- Build **one level at a time**, lazily, on `enterJob`.
- Put its root at the old room's origin and dispose of it on exit.
- The old 18×13 room stays as the "front room" (the stair landing). The level hangs off its far wall through a door (**mine**). A cut level can therefore fall back to today's room with no other change.

**Seeding.** Each level gets its own PRNG, e.g. `const R=mulberry32(hash('bl:'+id))`.
- Never use `Math.random`. The global seed region runs from about GAME:1234 to `Math.random=_MR` at about GAME:5885. Do not touch it, and never call `Math.random` inside a level builder.
- Use the PRNG only for decoration: jar jiggle, sock colours, pip scuffs.
- Gameplay coordinates in this document are **fixed**, not seeded.

**Draw calls.**
- Merge all static geometry per material: one merged mesh for floor, walls and ledges, one for trim.
- Collectibles use one `InstancedMesh` per type (sheckel, J token, special) and hide instances once picked up.
- Enemies reuse `mkReed`, extended with three new kinds (spring, bellows, kite).
- Budget is **≤ 250 draw calls** per level. The estimate for each level is in its own section.

**Lights.** Per level: one hemisphere light, at most two point lights, and emissive materials for everything else. Gary's flashlight in Spin City is a fake spotlight: a cone mesh plus an emissive floor decal.

**Phones and the low preset.**
- Sludge, slushie and lint use flat planes with a scrolling texture. There is no simulated fluid.
- On low: set instanced flies and particles to 0, and halve the decoration counts. Gameplay pieces are never cut on low.

**Save fields.** New fields only, with stable ids. Prefixes: `hall`, `mort`, `gas`, `spin`, `lanes`, `dome`. Mapping to job ids: `glenn→hall`, `mort→mort`, `vern→gas`, `spin→spin`, `lanes→lanes`, `casino→dome`.
- `bl:<lvl>:b01`…`b40`: sheckels, numbered in trail order as listed in each level.
- `bl:<lvl>:j1`…`j3`: J tokens. Each also adds 1 to `JT.bank` the first time, the same as today's tokens.
- `bl:<lvl>:s1`…`s5`: specials.
- `bl:<lvl>:boss`: the boss is beaten, so the drain stays open on a replay.
- `bl:<lvl>:pay`: the payday has been paid once. On a replay the level pays **half**, which is a **mine** rule. Brick: "Half up front." (SCRIPT:30)
- `bl:<lvl>:wu`: June's write-up number for this level, so the card shows the same number every time.

**J tokens as a set.** Each level has exactly 3 J tokens, so each basement is one JSET (GAME:4029 pattern), named for example `'THE BASEMENTS: CITY HALL'`. Finishing a set already starts a round of WHO'S THAT J? That is free content. Placing the sets in basements is **mine**.

**Do not break the motel.** MROOMS and enterMRoom are untouched. Basement roots go under the existing slots at y = -30, well away from the motel rooms.

**Shared kit to build once and use in all six levels:**
- The sheckel pickup:
  - a **mine** look: a green paper bill folded into a little roll with a pink rubber band
  - a spin bob
  - a +$10 popup
  - plays `ding`
- The J token: reuse JT's existing token mesh.
- The special: one mesh per level.
- The sludge plane: scrolling texture, a `flow` vector, and drag.
- The Reedkin kinds:

| Kind | Height | Status |
|---|---|---|
| strider | 2.3 m | exists |
| piccolo | 1.2 m | exists |
| spring | 1.4 m | new (**mine**) |
| bellows | 1.6 m | new (**mine**) |
| kite | 1.2 m with a 2 m sail | new (**mine**) |

- Every Reedkin can be stomped on its pink pipe-mouth on top. Canon: "Stomp the pink pipe-mouths on top." (LORE:127)
- `ringFork` already silences every Reedkin within 11 m (GAME:4108–4140). Canon: the fork "is what really hurts the Reedkin bosses" (README:396).
- The boss "open" rule, canon: "While a boss is open (stunned, overheated, tired, ducking, wound down or installing), bumping into it doesn't hurt you. Its shots still do." (README:183, shown in canon-index.md). All six bosses use it.
- The payday-and-ending sequence (§0.4).

### 0.3 Sludge, which is canon

"0.47.2: Sludge now has momentum." (SCRIPT:596)
- Every level's sludge carries Brick along. It keeps his velocity when he leaves it and adds drag against its flow.
- Each level uses that momentum differently. This is **mine**, and the table shows that no two levels repeat.

| Level | Sludge is... | What the momentum does |
|---|---|---|
| City Hall | **landslides**: waves that roll down the ramp at each election | knocks you back down, and carries ballot boxes you can ride |
| Mort's cellar | **sand-sludge that flows UP** the hourglass | a lift that throws you out of the top |
| Gas-N-Go | **aisle-three oil sludge** on a long slope | a frictionless slide that launches you off lips |
| Spin City | **lint sludge** that sloshes against the drum's spin | a wave you surf; in SPIN it climbs the walls |
| Gutter Lanes | **gutter sludge** in half-pipe gutters | a speed boost in ball form; ride it all the way and you get a gutter ball into the pit |
| Lucky Dome | **sludge currents** in the felt channels | carries the giant die to its socket |

Death in sludge plays canon booth lines: "Into the sludge." / "Drain Daddies will bill him for the retrieval. Half up front." (SCRIPT:1682–1683)

### 0.4 The shared ending, the same in all six levels

The beats are fixed. Only the content in each level's section changes.

1. **The final drain.** Brick plunges the drain after the boss. Today's `updJobs` drain logic stays.
2. **The payday card** (**mine** layout, a full-screen card):
   ```
   PAYDAY · <PLACE>
   JOB ............................ $<pay>
   SHECKELS ................ <n> × $10 = $<n*10>
   J TOKENS ........................ <j>/3
   <SPECIAL NAME> .................. <s>/5
   ------------------------------------------
   TOTAL ......................... $<pay+n*10>
   <client payday line>
   ```
   The client's canon end line plays under it: today's `J.end`, which `updJobs` already says.
3. **Zeke and June come down the stairs** (**mine** staging). In code, `townie` instances for ZEKE and JUNE walk from the front-room stairs to Brick. If Zeke or June is not unlocked yet, they still appear. Nobody learns anything.
4. **The sesh.**
   - Brick: **"See it and send it!"** (**Will-canon**, per the coordinator's update).
   - Brick: "Bro. It's time. See one, send one." (BIBLE:217; GAME:5119)
   - Then the existing `SD.rit` beats: light, hit, send, and the after lines (GAME:5121).
   - Then the **canon three-amigo scene named in each level** (`SD.sesh[n]`).
5. **Brick calls Zeke a J.** Use `callJ('zeke')` (GAME:2840) with one fixed canon burn from J_LINES for each level, then one canon J_BACK from Zeke. The greeting itself is never spelled out. The card shows `BRICK → ZEKE: [J]` (**mine**), and the burn follows.
6. **June writes Brick up.** A card in June's canon voice. Its format is **mine**, built from June's canon "per my last email" (BIBLE:93) and her incident reports (LORE:83):
   ```
   WRITE-UP #<n> · TO: BRICK · FROM: JUNE (H.R.)
   Incident report. Subject: <subject>.
   <one or two lines>
   ```
   - **#n** is a running count saved in `bl:<lvl>:wu`, starting at 9. Canon: "That's your ninth. On the tenth, I get the shovel." (GAME:2963 june pool). The **mine** gag is that she never gets the shovel, because nobody learns anything.
   - The card ends with June's canon "I'm adding this to the file. The file's a filing cabinet now. The cabinet's a shed." (GAME:2963), the same in every level.

**Do not reuse the names of June's incident reports (IR) or Vern's receipts (RCPT).** Both are existing town collectibles (GAME:~9285). The write-up is a cutscene card, not a collectible.

---

## 1. CITY HALL BASEMENT: "THE RECOUNT"

**Client:** Mayor Glenn · **Order:** 1st, the level you meet first · **Pay:** $450 (**mine**) · **Save:** `bl:hall:*`
**Footprint:** 64 m (x) × 76 m (z) × 20 m (y)

### 1.1 Theme, from canon

This is Episode 4's polling place, pushed under City Hall.
- "Election day at the polling place." / "Fourth one this week. Turnout is the Mayor." (SCRIPT:760–761, HAL/NIGEL)
- Elections run every thirty-five seconds: "0.47.3: Elections now run every thirty-five seconds." (SCRIPT:763)
- Glenn's coalition is "me, the podium, and a folding chair" (GAME:2963 glenn), and "The chairs are a coalition." (SCRIPT:803)
- The Recount-O-Matic "always says GLENN" (GAME:2963). "It only says one name, Hal. It says it very loudly." (SCRIPT:820)
- "TEMPORARY" is the town's word. TEMPORARY boxes are already this basement's decor (GAME:3879).
- The boss is canon: the Grand Organ at its podium. "Somebody has given the organ a podium, Hal." (SCRIPT:855) "It plays notes at me. I use the springs to get up to it." (SCRIPT:882)
- The secret is canon: "0.47.3: The clerk now has a secret office. He counted it." (SCRIPT:788). The clerk is Edric Sorrel (SCRIPT:887).

Putting all of this in the basement is **mine**.

### 1.2 Signature mechanic: THE 35-SECOND ELECTION

Canon basis: SCRIPT:763; README:178 ("Glitch blocks that take turns"); SCRIPT:740 "The blinking blocks blink. Wait for them."

The whole basement has two **administrations**, A and B. Every 35 s an election flips which set of TEMPORARY boxes is solid.

**The cycle (timings and visuals are mine):**
- The flip timer is on a big LED board.
- At 30 s: the booth says "The polls close in thirty-five seconds, Hal. Again." (SCRIPT:769). It is shown as a toast and is deliberately wrong. That joke is **mine**.
- At 32 s: the boxes about to vanish blink.
- At 35 s: the Recount-O-Matic shouts **"GLENN!"** and the sets flip.

**What flips:**
- Set A boxes are stamped TEMPORARY in red, set B in blue.
- The folding-chair coalitions walk to their other spot. Canon: "0.47.3: Folding chairs may now caucus." (SCRIPT:823). Each chair cluster is a moving platform.
- A landslide of sludge rolls down the ramp in A3. Canon: "0.47.3: Landslide victories are now literal." (SCRIPT:827)

**Why this mechanic is City Hall's own:** it is the only level where the whole world flips between two states on a global clock. Mort's cellar has clocks, but its doors are local and you can buy time (§2.2). Here you can never buy time. You can only wait, and the waiting is the joke.

**Teaching.** The first flip happens in front of the player at A1's exit.
- The sheckel trail runs onto set-A boxes. The next sheckels sit on set-B boxes, ghosted.
- This works the way Mario 64 teaches the red and blue ! blocks.

### 1.3 Areas and map

Local metres. The origin is the foot of the entry stairs. x points east, z points north, y points up. Brick is 2 m tall. A jump rises 3.0 m; a double jump about 5.3 m. A single jump clears gaps up to about 6 m, a double jump about 9 m.

```
 z=76 +-------------------------------------------------------------+
      |                 A5  THE CHAMBER (boss) 28 x 24              |
      |   [spring s1]          ORGAN on PODIUM (24,0,70)  [spring s2]|
      |                        keyboard deck y=9                     |
      |   [spring s3]                [DRAIN (24,0,73)]   [spring s4]|
 z=50 +--------------------[ big doors, open after A4 ]--------------+
      |  A4 RECORDS CATWALK  y=18, z 44..48, x 0..44  =============>|  CLERK'S
      |  (gaps flip with the elections, piccolo swarm)          |   | OFFICE
      |                                                         |   | (secret)
      |  A2 THE POLLING FLOOR  40 x 24 (x 0..40, z 18..42)       |A3 | (52,15,46)
      |   booths x8, A/B TEMPORARY boxes, 3 chair coalitions    |LAND-
      |            RECOUNT-O-MATIC (20,0,30), 6 m tall          |SLIDE
      |                                                         |RAMP
 z=18 +---------------------------+                             |14 m wide,
      |  A1 THE LINE  24 x 16     |                             |y 0 (z 4)
      |  stanchions, "stand behind the line"                    |to 18 (z 44)
 z=0  +--[stairs from the front room]--------------------------+------+
      x=0                       x=24               x=40       x=56  x=64
```

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **A1 The Line** | 24 × 16 m | running, jumping, stomping | Waist-high stanchion ropes zigzag like a queue. Glenn's canon PA: "Recount in progress. Please stand behind the line. The line is also being recounted." (SCRIPT:815). Every 35 s the stanchions shuffle one slot, which is the gentle first election (**mine**). 2 piccolos, 2 spawns. |
| **A2 The Polling Floor** | 40 × 24 m | the A/B flip; bouncing | 8 voting booths (2.4 m tall, roofs are platforms). Two sets of TEMPORARY boxes (2 × 2 × 2 m) form stairs toward the Recount-O-Matic. 3 ballot boxes act as spring pads: "0.47.3: Ballot boxes now bounce. Votes do not." (SCRIPT:792). A bounce gives 7 m. 3 folding-chair coalitions. 2 striders march between booths (**mine**). 5 piccolos, 2 spawns. |
| **A3 The Landslide Ramp** | 14 m wide, 40 m long, rising 18 m | sludge momentum; the vertical route | A 24° slope with stepped ledges every 6 m. At every election a **landslide** sludge wave (1.2 m high, 8 m/s) rolls down and carries 2 ballot boxes. Brick can shelter behind a set-A or set-B box (whichever is solid), or jump onto a ballot box and ride it down to reach J2. 2 spawns ride the boxes like sleds (**mine**). |
| **A4 The Records Catwalk** | 44 × 4 m at y = 18 | timing the flips; air control | The catwalk has 4 gaps of 7–8 m. Each gap is bridged by a box that is solid in only one administration. A piccolo swarm of 5 hops between filing cabinets. It ends at a drop chute down to the big doors of A5. The secret (the Clerk's office) is off the east end of the top of the ramp. |
| **A5 The Chamber** | 28 × 24 m | the boss | Described in §1.4. |
| **Drain** | at (24,0,73) | — | It opens when the Organ falls. |

**Vertical route:** up the A3 ramp to y = 18, west along the A4 catwalk, then down the chute to the boss.

**Secret:** **the Clerk's secret office** at (52,15,46), off the top of the ramp.
- A set-B box at (50,16,44) is the only way in.
- Inside are a desk, a single chair that is not in the coalition, and a tally sheet on the wall: "OFFICE: 1" (**mine**, after canon "He counted it.", SCRIPT:788).
- It holds J3.

### 1.4 Boss: THE GRAND ORGAN (canon)

Canon, from Episode 4's ending:
- "an organ the size of Town Hall" (SCRIPT:879)
- "Somebody has given the organ a podium" (SCRIPT:855)
- "0.47.3: The Organ is now registered to vote." (SCRIPT:851)
- "0.48: Organs may now hold office." (SCRIPT:853)
- "use the springs" (README:178; SCRIPT:882–883)
- It "voted for itself" (SCRIPT:887)
- The fork hurts it (README:396).

**Scale (mine):** the Organ is 12 m wide and 10 m tall, behind a 3 m podium. The full canon size, "the size of Town Hall", does not fit in a basement. Its keyboard deck is a walkable shelf at y = 9 (**mine**).

**Pattern (mine):**
1. **NOTES.** The Organ plays a bar. Each note sends a pink ring 0.6 m high across the floor from the podium. Jump them. There are 4 rings per bar, 1.1 s apart.
2. **THE SPRINGS.** 4 spring pads stand in the corners, s1 to s4 at (6,0,54), (42,0,54), (6,0,72) and (42,0,72). Each throws Brick 10 m up onto the keyboard deck. **Elections apply in the arena too:** only 2 springs are "in office" per administration (A: s1, s4; B: s2, s3). That is the City Hall signature again (**mine**).
3. **OPEN.** On the deck there are 3 pink pipe-mouths, 1.5 m across. Stomp one and the Organ "abstains" for 1.5 s. Ring the fork from within 11 m and every pipe-mouth opens for 4 s.
4. **Count.** 3 stomps per phase, 3 phases, 9 stomps in all.

| Phase | Change |
|---|---|
| 2 | Rings come in pairs. 2 piccolos drop from the pipes. |
| 3 | At each election the Organ "votes for itself": the podium slides 6 m to the other side of the arena (**mine**). |

**Defeat.**
- Edric Sorrel's canon line appears as a toast: "The count is in. Glenn: all of it. The Grand Organ: one. The Organ voted for itself." (SCRIPT:887)
- Then Glenn: "As planned. Temporarily." (SCRIPT:888)
- The Organ falls apart into stacks of TEMPORARY boxes, and the drain lid pops.

### 1.5 Enemies (counts)

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **piccolo** (star) | 14 | A1 ×2, A2 ×5, A4 ×5, A5 ×2 (phase 2) | Canon look: 1.2 m, pink (GAME:4108–4140). Behaviour **mine**: piccolos travel in pairs. Each has a single shrill note that deafens the music around it. Canon: "Reedkin muffle the music" (README:396). **At every election, each piccolo runs to the nearest ballot box and "votes"**: it sits still for 2 s, which is your stomp window. |
| strider | 2 | A2 | Canon look: plume, sash, snare drum on the hip (SCRIPT:532). It marches a fixed loop between booths and turns on the drum hit. |
| spawn | 6 | A1 ×2, A2 ×2, A3 ×2 (sledding) | Existing `spawnExtra` (GAME:3618) and `fileSpawn` (GAME:3626). |
| spring, bellows, kite | 0 | — | Saved for later levels. |
| **boss** | 1 | A5 | The Grand Organ. |

### 1.6 Collectibles

**Sheckels: 32 ($320).** Each trail is evenly spaced from its start to its end, with ids in order.

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b08 | The Line zigzag | (3,0.9,3) → (21,0.9,15), alternating between 4 stanchion lanes | 8 | follow the queue |
| b09–b14 | Ballot-box bounce arc | (6,1,22) → apex (10,7.5,22) → (14,1,22) | 6 | ballot boxes bounce |
| b15–b20 | A/B stair to the Recount-O-Matic | b15–b17 on set-A boxes (14,2.5,26)→(17,4.5,28); b18–b20 on set-B boxes (18,6.5,29)→(19,8,30), ghosted until B | 6 | wait for the election |
| b21–b26 | Up the landslide ramp | (47,1.5,8) → (47,16.5,40), on the ledges | 6 | climb between landslides |
| b27–b32 | Catwalk gaps | (40,19,46) → (4,19,46), one over each flip-box | 6 | which administration is in |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | (20,9.2,30), on top of the Recount-O-Matic | From the top set-B box at y = 8, double jump. It shouts GLENN while you stand on it (**mine**). |
| j2 | (54,4,20), in a recess under the ramp's east lip | Ride a ballot box down a landslide and jump off at the lip. You cannot reach it on foot because the overhang blocks it. |
| j3 | (53,15.5,47), the Clerk's secret office | Through the set-B box at (50,16,44). |

**Special: I VOTED (AGAIN) stickers ×5.** Canon: Glenn gives out "an I VOTED (AGAIN) sticker" (README:343). Making them a level collectible is **mine**.

| id | Where | How |
|---|---|---|
| s1 | (8,4.5,36), on a booth roof | Reached only by a set-B box hop. |
| s2 | Riding the back of chair coalition #2. It moves between (28,2.2,24), (32,2.2,38) and (4,2.2,30) every election. | Catch the moving chairs. |
| s3 | (2,19.8,46), on a hanging light over the last catwalk gap | Double jump off the final flip-box. |
| s4 | Glenn's prize: stomp 4 piccolos during one administration (35 s), while they "vote". It pops out of the Recount-O-Matic's slot at (20,1,26). Glenn: "So decreed. Temporarily." (GAME:2963) | A Banjo-style challenge (**mine**). |
| s5 | (24,10.5,62), floating above the Organ's keyboard deck | Get it during the fight from a spring apex, or after the fight. |

When all 5 are collected, Glenn says "Your mayor is here. Temporarily." (GAME:2963)

### 1.7 Lines

**Entry.**
- GLENN: "Citizens. Stay calm. I am." (GAME:3879, today's `J.start`)
- BRICK: "Drain Daddies. We go deep. It's on the van, bro." (GAME:2963 brick)
- The THE JOB banner shows, as today.

**On the first election.**
- GLENN: "Vote Glenn. Again. And again. I always come back." (SCRIPT:762)
- BRICK: "Bro, I voted twice. That's called a coalition, bro." (**mine**)

**The booth (Hal and Nigel), all canon.**
- On entering A2: "Election day at the polling place." / "Fourth one this week. Turnout is the Mayor." (SCRIPT:760–761)
- At the Recount-O-Matic: "The Recount-O-Matic." / "It only says one name, Hal. It says it very loudly." (SCRIPT:819–820)
- At the chairs: "They cannot hide the chairs, Hal. The chairs are a coalition." (SCRIPT:803)
- On the A3 run: "The picture is tearing." / "That's 0.47. Stop messing with the game." (SCRIPT:764–765)
- Arena intro: "The podium." / "Somebody has given the organ a podium, Hal." (SCRIPT:854–855)
- Deaths use the existing pools: sludge (SCRIPT:1682–1685), void (SCRIPT:1688–1691), reed (SCRIPT:1706–1709), boss (SCRIPT:1734–1737).
- Election toast, every flip from the second one on: "The polls close in thirty-five seconds, Hal. Again." (SCRIPT:769)

**Patch notes.** Three are hidden as posters, following the canon rule "Three are hidden in every act" (LORE:152). They also appear as toasts on events.
1. "0.47.3: Elections now run every thirty-five seconds." (SCRIPT:763). On the first flip.
2. "0.47.3: Ballot boxes now bounce. Votes do not." (SCRIPT:792). On the first bounce.
3. "0.47.3: Landslide victories are now literal." (SCRIPT:827). At the foot of A3.
4. "0.47.3: The clerk now has a secret office. He counted it." (SCRIPT:788). On entering the secret.
5. "0.47.3: Podiums now count as votes. Empty ones count double." (SCRIPT:799). In the arena.
6. "0.48: Organs may now hold office." (SCRIPT:853). On the Organ's defeat.
7. **mine**: "0.47.9: The drain has been elected. It is now a drain for life."

**Brick, canon voice.**
- On a sticker: "I've got a guy. The guy is me." (GAME:2963)
- On a sheckel streak: "All gas, bro." (GAME:2963)
- On death: "Bro, who flushed. BRO. WHO FLUSHED." (SCRIPT:2069)
- **mine**: "Bro, this whole floor is temporary. I respect it."

**Payday.**
- GLENN: "Approved. Pending me." (GAME:3879, today's `J.end`)
- Then: "EXCELLENT QUESTION. NEXT QUESTION." (GAME:2963) as he walks off.
- The payday card shows **$450**. A **mine** sub-line: "PAID IN CASH. TEMPORARILY."

### 1.8 Ending

1. The payday card (above).
2. Zeke and June come down the stairs. ZEKE: "The van WAS your idea." (from `SD.sesh[3]`, used as his entry line).
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one."
4. The rit, then **`SD.sesh[3]`**, the "vote for Glenn / J-lighting" scene. Zeke: "I need the whole town to vote for Glenn." … June: "I'm too high to mediate this. I'm filing it under 'boys'." (GAME:5121). It fits: you have just cleared Glenn's polling place.
5. Brick calls Zeke a J (`callJ('zeke')`) with the burn "{T}, bro, your whole vibe is a slow leak." (J_LINES, GAME:2838). Zeke's J_BACK: "That's a hard no. That's a 404." (GAME:2839)
6. June's write-up card:
   > WRITE-UP #9 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: the basement. All of it. Especially the Organ.
   > Brick voted eleven times. Per my last email, that is ten too many and also one too many.

   The subject line is **mine**, modelled on canon "Incident report. All of you. Especially the hat." (LORE:83). It closes with the shared shed line.

### 1.9 Build checklist

**Geometry.** Everything is merged except the moving parts.
- Front-room door.
- A1 floor and walls. 12 stanchion posts (instanced) and 6 rope segments (instanced). They shuffle by swapping instance matrices.
- A2 floor. 8 booths: one merged mesh, with roof colliders.
- Recount-O-Matic: a 3 × 3 × 6 m box with an LED face (emissive canvas texture reading GLENN).
- TEMPORARY boxes: set A ×14 and set B ×14, as 2 InstancedMeshes. Toggle visibility and colliders by set.
- 3 ballot-box springs (instanced).
- 3 chair coalitions, each 4 chairs on one group (instanced chairs).
- A3 ramp with 6 ledges. The landslide is a sludge plane that moves down the slope (a quad with a scrolling texture) plus 2 ballot-box riders.
- A4 catwalk with 4 flip-boxes (from the A/B sets), filing cabinets (instanced ×10) and a drop chute.
- Clerk's office: a 6 × 4 × 3 m room with desk, chair and tally sheet.
- A5 arena. The Organ is one merged mesh (pipes, podium, deck) plus 3 pipe-mouth meshes. 4 springs.
- Drain.
- The election clock (one canvas texture).

**Enemies:** piccolo ×14, strider ×2, spawn ×6, the Grand Organ ×1.

**Collectibles:** sheckel ×32, J ×3, sticker ×5. Coordinates are in §1.6.

**Set pieces:**
- the election cycle (35 s global timer, blink at 32 s, flip at 35 s)
- the landslide wave
- the chair caucus moves
- Glenn's 4-piccolo challenge
- the Organ fight (3 phases)

**Lines:** about 22, as listed in §1.7. All except 3 are canon.

**Draw-call estimate:** about 95 calls in all.
- static merged: about 10
- instanced sets: about 14
- Organ: 4
- enemies: about 22
- collectibles: 3 instanced
- UI and FX: about 10
- sludge: 2

### 1.10 Scope and what to cut first

**Scope:** medium, about 1.5–2 builder-days. The election system is reused in the arena, so City Hall is the cheapest level to ship first.

**Cut first:**
1. The chair coalitions moving (make them static platforms, and put s2 on a static chair).
2. Phase 3 podium slide.
3. Ballot-box sledding (move j2 to a plain ledge).
4. The Clerk's office (move j3 to the top of the catwalk).

**Never cut:** the 35-second flip. It is what makes the level.

---

## 2. MORT'S CELLAR: "ELEVEN FORTY-SEVEN"

**Client:** Mort · **Order:** 2nd · **Pay:** $550 (**mine**) · **Save:** `bl:mort:*`
**Footprint:** 56 m (x) × 60 m (z) × 34 m (y)

**Mort rule:** Mort is used only for punctuality, "meat" and rudeness (BIBLE:76). This level contains no gold, no souls and no Cal, so the cellar's existing soul-contract decor is left out.

### 2.1 Theme, from canon

What the cellar contains (MOTEL:52):
- "jars"
- "the hourglass where the sand goes up"
- "the garden that grows backwards"
- "always 11:47"

The garden:
- "DO NOT PICK THE MINUTES" (LORE:37)
- "Minutes, hours, the odd Tuesday. Do not pick the Tuesdays." (SCRIPT:1076)
- "0.47.4: Time in the garden now grows. Water it." (SCRIPT:1079)
- "The minutes grow back, Hal. That is the whole point of a garden." (SCRIPT:1078)

What Mort sells:
- "0.47.4: Minutes now cost ten bucks. They always did." (SCRIPT:1081)
- "I sell minutes. Ten bucks a minute. You've already spent thirty listening to this." (GAME:2963)

The boss is canon. "0.47.5: The Metronome now keeps time. It will not give it back." (SCRIPT:1324) "a metronome the size of a Yukon, keeping time for nobody" (SCRIPT:1346) "It winds down every few beats. I stomp it when it stops." (SCRIPT:1350) "Four. It always gets to four. Then it starts again." (SCRIPT:1378)

The canon tie that puts the Metronome in Mort's cellar is his own Episode 6 line: **"You hear that tick? That is not my minute."** (SCRIPT:2187). Placing the Metronome here is **mine**. In canon it lives "under under".

Flowing up has canon support too: "0.47.2: Water now flows uphill on Tuesdays." (SCRIPT:555) The sand going up is MOTEL:52.

### 2.2 Signature mechanic: ON THE MINUTE (buy minutes with sheckels)

**The clock.**
- The cellar is always 11:47 (MOTEL:52). Every door in the cellar is a clock door: it opens **on the minute** for 2 s, then shuts.
- One cellar minute is 6 s real time (**mine**). Each door has a clock face showing the seconds to its next minute.
- Arrive late and it slams. MORT: "You're late. You weren't due, and you're still late." (MOTEL:199; GAME:2918)
- Arrive early and you get his canon praise: "Early. I love it. I hate it." (SCRIPT:2095)

**Buying a minute.**
- Clock-stands next to doors sell minutes. Spend **$10, which is one collected sheckel,** and the door holds open for one full minute (6 s) (**mine**, built on SCRIPT:1081). The stand's sign reads "MINUTES · $10", not "sheckel" (see the guard rail in the money note at the top).
- Spent sheckels come off the level's count and off the payday card, which adds a line: `MINUTES BOUGHT · n × $10` (**mine**).
- MORT on a purchase: "A minute, exactly. You have a gift, meat. I am charging you for it." (SCRIPT:1832)
- If you can't afford one, MORT: "Refund denied, meat." (SCRIPT:2094)

**Standing still.** Stand still for more than 4 s and a tick plays louder and louder. MORT: "Standing still costs extra down here, meat." (SCRIPT:2096). It is pure heckle and costs nothing (**mine**). The lore is a joke, and the level doesn't make that cost real.

**Why this mechanic is Mort's own.** Time is something you spend. City Hall's clock is global and can't be bought. In the cellar every door has its own clock and you can buy your way through, trading score for safety. A perfect run buys nothing. A beginner can buy their way through.

### 2.3 Areas and map

```
 y=28..34 (upper)  +--------------------------------------------------+
                   |  M4 THE TICKING HALL  44 x 8 at y=28             |
                   |  5 clock doors in a row, 1 every 8 m; striders   |
                   |  march between them in time  ---> clock chute   |
                   +---------------+----------------------------------+
                                   |  hourglass top neck (28,28,30)
 y=0..28           +---------------+---------+
                   |   M3 THE HOURGLASS       |  10 m wide, 28 m tall
                   |   sand-sludge flows UP   |  side ledges every 6 m
                   |   (28, 0..28, 30)        |  J2 niche at y=20
 y=0 (ground)      +-----+--------------------+------------------------+
  z=60 |  M5 THE METRONOME ROOM (boss) 26 x 26, reached by the clock   |
       |  chute from M4. Metronome at (28,0,50). DRAIN at (28,0,58)    |
  z=34 +--------------------------+------------------------------------+
       | M2 THE GARDEN THAT GROWS BACKWARDS 30 x 24 (x 0..30, z 10..34)|
       |  minute-stalks retreat as you near, regrow as you leave       |
       |  sprinkler valve (4,0,30)  ·  Tuesday beds                    |
  z=10 +------------------+                                            |
       | M1 THE JAR SHELVES 20 x 10, shelves 3 high, first clock door  |
  z=0  +--[stairs]--------+--------------------------------------------+
       x=0              x=20          x=28                  x=56
```

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **M1 The Jar Shelves** | 20 × 10 m | clock doors; the minute stand | Shelves are platforms at 2.5, 5 and 7.5 m. Rows of jars (canon "jars", MOTEL:52) with nothing inside; contents are left out by the Mort rule. The jars rattle on the beat (**mine**). There is 1 clock door at the exit and 1 minute stand. 2 striders march in time. |
| **M2 The Garden That Grows Backwards** | 30 × 24 m | reading the backwards growth | Plants **shrink into the soil as you approach and grow when you back off** (canon MOTEL:52, "grows backwards"). They are giant **minute-stalks**: clock-flowers 1–8 m tall. The behaviour is **mine**: within 3 m of Brick a stalk sinks at 2 m/s, and beyond 6 m it regrows. You must jump onto a stalk from a distance and keep moving. A **sprinkler valve** at (4,0,30) makes every stalk grow 50% taller for 20 s (canon "Time in the garden now grows. Water it.", SCRIPT:1079). That is how you reach the tall Tuesday bed. Signs read "DO NOT PICK THE MINUTES" and "DO NOT PICK THE TUESDAYS" (LORE:37; SCRIPT:1076). 3 striders, 2 piccolos, 1 spawn. |
| **M3 The Hourglass** | 10 m wide, 28 m tall | sludge momentum (vertical route) | A glass column you walk into from the garden through a clock door. Its sand-sludge **flows up** at 6 m/s. Stand in the stream and you are carried; jump out sideways onto ledges every 6 m. At the top neck the stream throws you 4 m up and onto M4. Ledges hold 2 bellows (**mine**) that blow you back into the stream. The J2 niche is at y = 20. |
| **M4 The Ticking Hall** | 44 × 8 m at y = 28 | chained clock doors | 5 clock doors in a row, 8 m apart. Their clocks are offset by 1.2 s, so a perfect run hits every door on its minute at full sprint (**mine**). There are 2 minute stands in the hall. Striders march on the beat. A clock face in the floor at the far end opens on the minute into the **clock chute**, a slide down to M5 (a drop of 28 m on a curved sludge-free chute). |
| **M5 The Metronome Room** | 26 × 26 m | the boss | Described in §2.4. |
| **Drain** | (28,0,58) | — | Under the Metronome's base, which slides aside on defeat. |

**Vertical route:** up the hourglass, from y = 0 to 28.

**Secret:** **the 11:47 door** at (40,28,36), on the side of the Ticking Hall.
- It opens **once per run**, the first time the level clock reads exactly 11:47. That is 3 cellar minutes (18 s) after you enter M4 (**mine**).
- If you are standing at it when it opens, MORT says the canon "Three minutes early. I love it." (SCRIPT:2189). The **mine** joke is that you are exactly on time and he still says it.
- Inside is a 6 × 6 m room with an hourglass in a sock drawer. This is canon set dressing, from the WHO'S THAT J? clue "This J keeps an hourglass in his sock drawer. It runs up." (SCRIPT:1925).
- It holds J3.
- You cannot buy this door with sheckels. MORT: "Your hour is up. Mine isn't." (GAME:2963)

### 2.4 Boss: THE METRONOME (canon)

- Size: "the size of a Yukon" (SCRIPT:1346). That is about 5.5 m long × 2 m × 2 m, so I make it an **upright** metronome 6 m tall on a 4 × 4 m base (**mine**), with a 5 m pendulum arm and a pink weight.
- It "keeps time" and "counts back" (LORE:128).
- "It winds down every few beats. I stomp it when it stops." (SCRIPT:1350). Beef: "Stomp it in time. You have no time." (SCRIPT:1351).
- "Four. It always gets to four. Then it starts again." (SCRIPT:1378)

**Pattern (mine, built on canon):**
1. **COUNT.** It ticks "ONE. TWO. THREE. FOUR." in big floor text, one beat per 0.8 s. On each beat the pendulum sweeps the floor in an arc of 120°, 1 m high. Jump it.
2. **FOUR.** On FOUR, two striders step out of the base and march toward Brick. There are 2 per cycle, 6 in all.
3. **WIND DOWN.** After FOUR it winds down for 3 s. The pendulum droops and stops at an angle, making a ramp up to the pink weight at 5 m. Run up it and stomp the weight. A fork ring during COUNT knocks it to FOUR at once (skip a beat). That is the canon fork damage, used as a shortcut.
4. **COUNTED BACK.** If you miss the wind-down window, it "counts you back": a rewind effect pulls Brick 6 m back toward the arena entrance (**mine**, after canon "It counted me back", SCRIPT:1376).

It takes 3 stomps. The beat speeds up by 15% each cycle.

**Defeat.**
- Its count stops at "THR—".
- MORT: "I have never once been late. You're welcome, meat." (GAME:2963)
- The base slides aside onto the drain.

### 2.5 Enemies (counts)

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **strider** (star) | 11 standing, plus 6 from the boss | M1 ×2, M2 ×3, M4 ×6 | Canon look: plume, sash, snare drum on the hip (SCRIPT:532). Behaviour **mine**: **striders march in time with the cellar clock.** They step on each beat (0.75 s) and **freeze mid-stride between beats**, which is when you stomp. In M4 they march through the clock doors on the minute, so a strider standing in a doorway can hold a door shut (or open: it is a free minute if you stomp it there). |
| piccolo | 4 | M2 ×2, M4 ×2 | As in City Hall, but they hop on the beat. |
| bellows | 2 | M3 ledges | Previews the Gas-N-Go star. Breathes in, then blows Brick into the up-stream (**mine**). |
| spawn | 3 | M1 ×1, M2 ×1, M4 ×1 | Standard. |
| **boss** | 1 | M5 | The Metronome. |

### 2.6 Collectibles

**Sheckels: 34 ($340, minus any minutes you buy).**

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b06 | Up the jar shelves | (2,1,2) → (18,8.2,8), one per shelf hop | 6 | shelves are stairs |
| b07–b12 | Garden stalk hops | across 6 stalks: (8,4,14), (12,5,18), (16,6,20), (20,5,24), (24,4,26), (27,3,30) | 6 | jump to a stalk from far away |
| b13–b20 | Up the hourglass stream | in the stream, (28,3,30) → (28,26,30) | 8 | ride it |
| b21–b28 | The Ticking Hall | one in each doorway (8 m apart), plus three between doors, along (6..46,29,32) | 8 | sprint on the minute |
| b29–b34 | Clock chute | down the chute curve, (46,27,34) → (28,1,40) | 6 | a free trail on the slide down |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | (6,13.5,30), on top of the tallest minute-stalk in the back bed | You must water the garden first (sprinkler valve). The stalk then grows to 12 m. Approach from a ledge at (2,9,30) so you jump on before it starts to shrink. |
| j2 | (34,20,30), a niche in the hourglass wall | Jump out of the up-stream sideways at about y = 18. The stream's momentum carries you up, so you must time the jump low. |
| j3 | the 11:47 door's room, (40,28.5,38) | Described in §2.3. |

**Special: picked Tuesdays ×5.** Canon: "Do not pick the Tuesdays." (SCRIPT:1076); "They are covered in Tuesday." (SCRIPT:1140). What a Tuesday looks like is **mine**: a calendar page growing on a stalk like a flower, reading TUE.

Every time Brick picks one, MORT says canon: "Do not pick the Tuesdays." (SCRIPT:1076). That repetition is the gag. On the 5th: "Still alive. How tedious. Come in. Wipe your feet. They are covered in Tuesday." (SCRIPT:1140)

| id | Where | How |
|---|---|---|
| s1 | (10,0.5,16) | In the garden's first bed. It only appears once you back off 6 m, because it grows backwards. |
| s2 | (24,9,32) | On a watered stalk. |
| s3 | (30,10,30) | On an hourglass ledge, behind a bellows. |
| s4 | (24,29,34) | In M4. Reached by buying no minutes at all: stand on a strider frozen mid-step in doorway 3 and jump to a ledge above the door. |
| s5 | Mort's challenge (**mine**) | Clear the Ticking Hall's 5 doors without buying a minute. It appears at the chute mouth. MORT: "Early. I love it. I hate it." (SCRIPT:2095) |

### 2.7 Lines

**Entry.**
- MORT: "Ah. Fresh meat." (MOTEL:197; GAME:3869, today's `J.start`)
- MORT, a beat later: "Mort's here. On time. To the second. Kiss my punctual ass." (GAME:2963)
- BRICK: "Bro. Brick owes you a minute? On credit, bro." This is **mine**, a riff on Mort's canon "Brick owes me a minute, meat. On credit." (SCRIPT:2093). Mort answers with exactly that canon line.

**Booth (Hal and Nigel).**
- In the garden, canon: "Mort, in his garden." / "The minutes grow back, Hal. That is the whole point of a garden." (SCRIPT:1077–1078)
- Arena intro, canon: "The lights are coming up, Nigel." / "And something is keeping time, Hal." (SCRIPT:1325–1326)
- In the hourglass: "Up the hourglass, Nigel." / "Wrong way, Hal. Correct for the cellar." (**mine**)
- Deaths use the canon pools. Mort's own death heckle is canon: "Your minute. Gone. Lovely." (SCRIPT:2188)

**Patch notes.**
1. "0.47.4: Minutes now cost ten bucks. They always did." (SCRIPT:1081). At the first minute stand.
2. "0.47.4: Time in the garden now grows. Water it." (SCRIPT:1079). At the sprinkler.
3. "0.47.2: Water now flows uphill on Tuesdays." (SCRIPT:555). At the hourglass. The **mine** joke is that it is not Tuesday.
4. "0.47.5: The metronome now keeps time. Somebody else's." (SCRIPT:1313). In the arena.
5. "0.47.5: The Metronome now keeps time. It will not give it back." (SCRIPT:1324). On defeat.
6. **mine**: "0.47.9: Tuesdays are now load-bearing. Do not pick them. (You picked them.)"

**Mort heckles, all canon, played on a timer while he is "present" on the PA.**
- "Tick. Tick. That is you, meat." (SCRIPT:2190)
- "You hear that tick? That is not my minute." (SCRIPT:2187). On entering M5.
- "A minute costs more under under, meat." (SCRIPT:2187)
- "I knew you'd say that. I hoped I was wrong." (GAME:2963). When Brick speaks.

**Brick.**
- "I'm fine. I'm great. I'm sweating through my coveralls." (GAME:2963). In the hourglass.
- "Built different. Plumbed different." (GAME:2963). On the boss stomp.
- **mine**: "Bro, I don't pick things. I supervise things. I supervised that Tuesday right into my pocket."

**Payday.**
- MORT: "That happens Thursday. Don't wear white." (GAME:3869; CAST:28, today's `J.end`)
- Then "I said. In triplicate. You signed it, meat." (SCRIPT:1146)
- The card shows **$550**, minus minutes bought.

### 2.8 Ending

1. The payday card, with the extra line `MINUTES BOUGHT`.
2. Zeke and June come down. MORT, leaving: "I must go. I'm due somewhere eight seconds ago. Kidding. I'm never late." (GAME:2963)
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one."
4. The rit, then **`SD.sesh[8]`**, the "theory about Mort, Glenn and Zeke" triangle (GAME:5121). Mort has just left, which is why it lands here.
   - Do not use `SD.sesh[2]`, also a Mort scene: it brings up the goose (BIBLE:175).
5. Brick calls Zeke a J, with the burn "{T}, I've pulled smarter things out of a toilet. This week." (J_LINES, GAME:2838). Zeke's J_BACK: "...Works on my machine." (GAME:2839)
6. June's write-up card:
   > WRITE-UP #10 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: Tuesdays.
   > The sign said DO NOT PICK THE TUESDAYS. Brick picked five. Per my last email: we do not pick things in other people's cellars.

   The subject line is **mine**; "per my last email" is canon voice (BIBLE:93). A **mine** joke rides on the shovel line (GAME:2963): this is write-up ten, and June "gets the shovel" on the tenth. The card shows June picking up a shovel, looking at it, and putting it in the file. Nobody learns anything.

### 2.9 Build checklist

**Geometry:**
- M1 shelving, merged, with jars (instanced ×60).
- M2 garden floor. Minute-stalks: 14 instanced clock-flowers, each with a height driven by distance to Brick.
- Sprinkler valve and its spray FX.
- 5 Tuesday flowers (instanced).
- M3 hourglass: a glass cylinder (one transparent mesh), the sand stream (a vertical scrolling plane, up), 5 ledges and the J2 niche.
- M4 hall, 5 clock doors (instanced) and 3 minute stands.
- The 11:47 room.
- The clock chute (one merged tube).
- M5 arena, the Metronome (base, arm, weight: 3 meshes) and the drain.

**Systems:**
- the cellar clock (6 s per minute, per-door offsets)
- the door open/shut colliders
- the minute purchase (spend 1 sheckel; save the spent count in a level-local variable only, so a sheckel's save id still counts as collected)
- the "grows backwards" stalk logic
- the up-stream sludge (a velocity field)

**Enemies:** strider ×11 plus 6 from the boss, piccolo ×4, bellows ×2, spawn ×3, the Metronome ×1.

**Collectibles:** sheckel ×34, J ×3, Tuesday ×5.

**Lines:** about 24. All but 4 are canon.

**Draw-call estimate:** about 90.

### 2.10 Scope and what to cut first

**Scope:** medium-large, about 2 builder-days. The minute purchase and the per-door clocks are the new systems.

**Cut first:**
1. The "counted back" rewind (just reset the cycle).
2. Bellows in the hourglass.
3. The 11:47 secret room (put j3 on a top ledge of the hourglass).
4. The backwards-growing stalks (make them static at 3 heights, and keep the sprinkler as an elevator).

**Never cut:** the clock doors and buying minutes.

---

## 3. GAS-N-GO BASEMENT: "THE DEEP END"

**Client:** Vern · **Order:** 3rd, the first level across the causeway · **Pay:** $650 (**mine**) · **Save:** `bl:gas:*`
**Footprint:** 60 m (x) × 56 m (z) × 30 m (y)

### 3.1 Theme, from canon

This is Episode 2, gone underground.
- "Live from the Gas-N-Go, where it is always three A.M." / "Vern is on. Vern is always on." (SCRIPT:290–291)
- Free air:
  - "Air is free. Everything else is four forty-seven." (SCRIPT:292)
  - "0.47.2: Air pumps now pump players. Air still free." (SCRIPT:318)
  - "At the Gas-N-Go, the air pumps bounce." (LORE:155)
- Aisle three: "Aisle three is the oil aisle. Aisle three is also on the floor." (SCRIPT:346). Beef: "Oil is slippery. Like Zeke's promises." (SCRIPT:289)
- The hot dog roller: "They have been rolling since 2019, Hal. They have earned it." (SCRIPT:351)
- **"0.47.2: The slushie machine now has a deep end."** (SCRIPT:354)
- The slushie that "only does blue" (MOTEL:28). "The slushie machine has been 'blue' for nine years. Nobody knows what flavor blue is." (GAME:2963)
- **"0.47.2: The stockroom is now a secret. Vern's idea."** (SCRIPT:349)
- "0.47.2: Spilled premium is now a swimming pool. Two stars." (SCRIPT:382)
- The boss is canon. "Pump four can no longer be reasoned with." (SCRIPT:381). "It's overheating. I wait for it to vent. Then I jump on it." / "Jump on it gently. You break it, you bought it. You already bought it. Two stars." (SCRIPT:412–413). "Pump four: made a noise at 2:12 A.M. (a new noise). Lil Cache claimed it as [its] spawn." (LORE:133; canon says "her", changed to Will's "it")

Putting all of this under the station is **mine**.

### 3.2 Signature mechanic: THE DEEP END (the slushie tide)

**The tide.**
- The basement is one tall well, the slushie reservoir under the machine, ringed by the station's rooms.
- **Blue slushie fills it to one of three tide marks:**
  - LOW: y = 2
  - MID: y = 12
  - HIGH: y = 22
- Three **slushie levers** (one at each mark) set the tide (**mine**). It moves at 2 m/s.

**Swimming.** Brick can swim in slushie, using the existing swimming that canon gives Episode 3 (README:177).
- **Brain freeze** (**mine**) is a 10 s meter. When it runs out, Brick is stunned for 1.5 s and drifts up.
- Bubbles of free air at the well's air pumps refill the meter. Canon: "Air is free." (SCRIPT:292)

**Raising and lowering.** You raise the tide to float up to high doors, and lower it to walk the floor and reach the sunken rooms. This is a Wet-Dry World homage, which suits a game called *Brick's Wet World*.

**Why this mechanic is Gas-N-Go's own:** the only level where *you* move the water, and with it the level.

### 3.3 Areas and map

```
 SIDE VIEW (x across, y up) of the central well and its rings
 y=30 +--------------------------------------------------------+
      |  G4 THE ROLLER BRIDGE (y=24) ======== hot dog rollers  |
 y=22 |~~~~~~~~~~~~~~~~~~~ HIGH TIDE ~~~~~~~~~~~~~~~~~~~~~~~~~~~|-> G5 STOCKROOM (secret, y=23)
      |  [lever H]                         ledge ring y=18     |
      |                  THE WELL 24 x 24                      |
 y=12 |~~~~~~~~~~~~~~~~~~~ MID TIDE ~~~~~~~~~~~~~~~~~~~~~~~~~~~~|
      |  [lever M]  G3 THE AIR LINE (bounce pumps up the wall) |
 y=2  |~~~~~~~~~~~~~~~~~~~ LOW TIDE ~~~~~~~~~~~~~~~~~~~~~~~~~~~~|
 y=0  +--[G6 PUMP FOUR'S TANK door, sunken: only open at LOW]---+
                                     ^
 TOP VIEW                            |
 z=56 +------------------------+-----+-------------------------+
      | G6 PUMP FOUR'S TANK     |  round, 22 m across, y=0      |
      | (boss) DRAIN (46,0,54)  |  door at (36,0,40)            |
 z=40 +------------------------+-------------------------------+
      |    THE WELL (x 18..42, z 16..40), three tide marks     |
      |  G3 air pumps on the west wall · G4 bridge above       |
 z=16 +------------+-------------------------------------------+
      | G1 AISLE THREE: the oil slide, 40 m, drops 12 m         |
      | from the stair landing (y=12) down to the well's rim    |
 z=0  +--[stairs]--+-------------------------------------------+
      x=0        x=18                                     x=60
```

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **G1 Aisle Three** | 40 m long, dropping 12 m | sludge momentum (slide) | The stairs come down onto a shelf at y = 12. Aisle three's shelves have tipped over into a long slope, coated in **oil sludge**. It is frictionless with momentum: steer left and right, jump the launch lips. The slide shoots you over the well's rim into MID tide. The tide starts at MID so this first landing is soft (**mine**). Canon: "Aisle three is also on the floor" (SCRIPT:346). 2 piccolos stand on the shelves you pass. |
| **The Well** | 24 × 24 m, 30 m tall | the tide | Lever M sits on a ledge at the MID mark. Lever H is reached by swimming at HIGH. Lever L is reached from MID by diving 10 m (brain freeze teaches itself here). The slushie is opaque blue with a glow, and things sunk in it are visible as silhouettes (**mine**). 2 striders patrol the MID ledge ring. 4 bellows sit on the ledges (see §3.5). |
| **G3 The Air Line** | west wall, 22 m tall | bouncing | A column of air pumps, each bounce 8 m, rising from the LOW floor to y = 22. It only works at LOW tide. At MID or HIGH the lower pumps are underwater and blow bubbles instead (free air, refills brain freeze). Canon "Air pumps now pump players" (SCRIPT:318) and "the air pumps bounce" (LORE:155). |
| **G4 The Roller Bridge** | 30 m long at y = 24 | treadmill footing | A bridge of giant hot dog rollers (2 m across), turning in alternate directions. Walk against or with them (**mine**). Canon: "rolling since 2019" (SCRIPT:351). One roller has a hot dog the size of a canoe on it. It is a moving platform that rolls back and forth (**mine**). 2 spawns. |
| **G5 The Stockroom (secret)** | 10 × 8 m at y = 23 | — | Behind a shelf that only slides open at HIGH tide. Swim up to it. Canon: "The stockroom is now a secret. Vern's idea." (SCRIPT:349). Inside are crates labelled **ONE-FOR-TWO** (canon "Two-for-one is now one-for-two.", SCRIPT:352), J3, and a Vern star. |
| **G6 Pump Four's Tank** | 22 m across, round | the boss | Its door is sunken at y = 0 and only open at LOW tide. Described in §3.4. |
| **Drain** | (46,0,54) | — | — |

**Vertical route:** the well itself. The tide carries you up and down, and the Air Line is the dry way up.

**Secret:** the Stockroom.

**Order of play:**
1. Slide in at MID.
2. Dive to lever L and drain the tide to LOW.
3. Walk the floor and bounce the Air Line up to y = 22.
4. Set lever H to HIGH and swim to the Stockroom (optional).
5. Cross the roller bridge.
6. Set LOW again and walk to Pump Four's door.

The order is free, and the tide state is saved only for the current run.

### 3.4 Boss: PUMP FOUR (canon)

Canon:
- Pump four made "a new noise" at 2:12 A.M., and Lil Cache claimed it as its spawn (LORE:133).
- "0.46.2: Pump four is now listening." (SCRIPT:374)
- "Pump four can no longer be reasoned with." (SCRIPT:381)
- Boss rule: "Pump Four. Jump on it when it overheats, not before." (README:176)

**Placement (mine).** In canon the fight is on the canopy. Here Pump Four has gone down to its own **underground tank**: a round 22 m room with a pool of spilled premium in a ring around the outside. Canon: "Spilled premium is now a swimming pool. Two stars." (SCRIPT:382)

**Pattern (mine, built on canon):**
1. **PUMP.** Pump Four (4 m tall, its display counting $4.47 upward) swings its hose like a whip in a 9 m radius. Jump the hose. It also sprays premium puddles that are slick like aisle three.
2. **OVERHEAT.** After 3 swings it glows red and **vents** steam for 2.5 s. **Don't jump on it before it vents**: touching it hot knocks Brick back.
3. **OPEN.** After the vent it is open for 2 s. Stomp the nozzle cap on top.

It takes 3 stomps.
- Phase 2: 2 bellows on the rim breathe in, pulling Brick toward the hose.
- Phase 3: the floor tilts the premium ring inward (sludge momentum) and the swings come faster.

On each stomp, VERN: "Jump on it gently. You break it, you bought it. You already bought it. Two stars." (SCRIPT:413), the first time only.

**Defeat.**
- Pump Four's display reads "0.00".
- It pops out **3 spawns**, because it was a Lil Cache spawn (LORE:133). They run once around the room and can be stomped for score.
- VERN: "I reported pump four at 2:14 A.M. Nobody came. Nobody ever comes. Two stars." (SCRIPT:436)

### 3.5 Enemies (counts)

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **bellows** (star) | 7, plus 2 in the boss | Well ledges ×4, Air Line ×2, Roller Bridge ×1, boss rim ×2 | Look **mine**: a short, wide pink pipe (1.6 m) with accordion pleats round its middle, like an organ bellows, and a pipe-mouth on top. Behaviour **mine**, tied to "Air is free": a **2 s inhale** pulls Brick toward it from 6 m (and pulls slushie into a whirl if submerged), then a **1 s exhale** blows him 7 m away. The exhale knocks him off ledges or, underwater, pushes him up. It is open for stomping for 1.5 s just after the exhale, while it is "out of breath". A fork ring makes it hold its breath for 5 s. |
| strider | 2 | MID ledge ring | Standard. |
| piccolo | 4 | G1 ×2, G4 ×2 | Standard. |
| spring | 0 | — | — |
| spawn | 4, plus 3 from the boss | G4 ×2, Well floor ×2 (only at LOW) | Standard. |
| **boss** | 1 | G6 | Pump Four. |

### 3.6 Collectibles

**Sheckels: 36 ($360).**

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b08 | Down aisle three | (8,12.5,2) → (16,1.5,14) on the slope, with the last two in the air over the launch lip | 8 | slide; jump the lip |
| b09–b14 | Dive line to lever L | (30,11,28) → (30,1,20), underwater | 6 | dive; manage brain freeze |
| b15–b22 | Up the Air Line | (19,3,28) → (19,21,28), at each bounce apex | 8 | air pumps bounce |
| b23–b28 | The roller bridge | (22,25,24) → (40,25,24), each sitting on a roller | 6 | treadmill footing |
| b29–b36 | The LOW-tide floor walk to the tank door | (22,0.9,18) → (36,0.9,38) | 8 | drain the deep end |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | (41,15,39), on a ledge only reachable while the tide is **moving** from MID to HIGH | Float up with the tide and jump off at y = 14 (**mine** timing). |
| j2 | (30,6,52), riding the canoe hot dog on the roller bridge (it rolls back and forth) | Wait, then jump on it. |
| j3 | the Stockroom, (52,23.5,30) | At HIGH tide. |

**Special: Vern's stars ×5.** Canon: Vern's reviews end with "Five stars. Do not tell anyone. I will deny it." (SCRIPT:2272; LORE:85). A star is a gold receipt-printer star, which is **mine**. Do not call them receipts: that is the existing RCPT collectible.

When collected, VERN reviews it: the 1st star "Two stars." The **mine** joke is that each one counts down rather than up.

| id | Where | How |
|---|---|---|
| s1 | (2,13.5,6), on top of the tipped shelf at the start of aisle three | Jump up before you start the slide. |
| s2 | (24,0.8,38), sunk in the deep end | Only reachable by diving at MID (brain-freeze test) or walking at LOW. |
| s3 | (19,23.5,30), at the top of the Air Line on a light fixture | Last bounce plus a double jump. |
| s4 | the Stockroom | Next to j3. |
| s5 | Vern's challenge (**mine**) | Stomp all 7 bellows. It appears on the slushie machine nozzle (36,28,36). VERN: "Price just went up while you were talking." (GAME:2963) |

When all 5 are collected: VERN, "Five stars. Do not tell anyone. I will deny it." (SCRIPT:2272)

### 3.7 Lines

**Entry.**
- VERN: "Oh good. You." (GAME:3875, today's `J.start`)
- VERN: "Welcome to Gas-N-Go. Don't." (GAME:2963)
- BRICK: "I've had my whole arm in places you can't legally write on a work order, bro." (today's in-room Brick line, GAME:4346)

**Booth.**
- Canon: "Live from the Gas-N-Go, where it is always three A.M." / "Vern is on. Vern is always on." (SCRIPT:290–291)
- At aisle three, canon: "Inside the mini-mart." / "Vern has stocked it, Hal. With what is the question." (SCRIPT:347–348)
- At the roller bridge, canon: "The hot dog roller." / "They have been rolling since 2019, Hal. They have earned it." (SCRIPT:350–351)
- At the tank door, canon: "Pump four." / "It is doing a thing, Hal. It is doing it at us." (SCRIPT:385–386)
- Death in premium, canon: "Into the spilled premium." / "Vern's going to charge him for that." / "Four forty-seven a gallon, and he swam in it." (SCRIPT:1676–1679)
- Death by brain freeze, **mine**: "Brain freeze, Nigel." / "Blue, Hal. Nobody knows what flavour it was."

**Patch notes.**
1. "0.47.2: The slushie machine now has a deep end." (SCRIPT:354). At the first lever.
2. "0.47.2: Air pumps now pump players. Air still free." (SCRIPT:318). At the Air Line.
3. "0.47.2: The stockroom is now a secret. Vern's idea." (SCRIPT:349). In the secret.
4. "0.47.1: Fixed pump four. (Did not fix pump four.)" (SCRIPT:298). At the tank door.
5. "0.47.2: Pump four can no longer be reasoned with." (SCRIPT:381). On phase 2.
6. "0.47.2: Two-for-one is now one-for-two." (SCRIPT:352). On the stockroom crates.
7. **mine**: "0.47.9: Brain freeze is now a status effect. Blue is still not a flavour."

**Vern, all canon, as he watches on the CCTV.**
- "Clean-up on aisle everything." (GAME:2963). On the first slide.
- "Employee of the month. Nineteen ninety-eight." (GAME:2963)
- "I don't help people. I review them." (GAME:2963)
- "The slushie machine has been 'blue' for nine years. Nobody knows what flavor blue is." (GAME:2963). At the first tide change.

**Brick.**
- "You know what this town needs? A lazy river." (GAME:2963). The first time the tide rises. It is canon and it is perfect here.
- "All gas, bro." (GAME:2963). On the oil slide.
- **mine**: "Bro, the deep end is just the shallow end with ambition."

**Payday.**
- VERN: "Fine. Two stars." (GAME:3875, today's `J.end`)
- With all 5 stars he adds: "Five stars. Do not tell anyone. I will deny it."
- The card shows **$650**. A **mine** sub-line: "AIR: FREE."

### 3.8 Ending

1. The payday card.
2. Zeke and June come down.
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one." The after line for Vern is canon: "Two stars. One for each lung." (GAME:5121). Vern hangs around in the doorway as a **mine** cameo, and only that line is his.
4. **`SD.sesh[5]`**: "who's setting up the narrative that I'm 'bad with money'" / "Your bank." / "Your mom." / "A lake monster." (GAME:5121). It plays right after a payday, so it lands.
5. Brick calls Zeke a J with the burn "Read my reviews, {T}. Then read yours. Oh wait." (J_LINES, GAME:2838; Vern-flavoured). Zeke's J_BACK: "Is that a bug or is that just you?" (GAME:2839)
6. June's write-up card:
   > WRITE-UP #11 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: the slushie.
   > It was blue. It is now on Brick. It is also in the stockroom, which is a secret, which I have now documented.

   The subject line is **mine**.

### 3.9 Build checklist

**Geometry:**
- G1 slope: one merged mesh with 3 launch lips and the tipped shelves (instanced ×12).
- The well: a cylinder or box shell, ledge rings at 3 heights, and 3 levers.
- The slushie plane: one big plane whose y is tweened, with a translucent top and a fog volume under it via `scene.fog`-style tint when Brick is submerged (**mine**).
- G3 air pumps (instanced ×6).
- G4 rollers: instanced ×14 cylinders that spin by matrix update, plus the canoe hot dog.
- G5 stockroom and its sliding shelf.
- G6 round tank, a premium ring (a sludge plane with an inward flow in phase 3), Pump Four (body, display, hose: the hose is 6 bones or a segmented chain of 8 instanced capsules) and the drain.

**Systems:**
- the tide (3 targets, tween, water volume test `P.y<tideY`)
- swimming (already in the game: `P.mode==='swim'`, GAME:2602–2624; drive its water level `wl` from the tide)
- brain freeze
- roller treadmill

**Enemies:** bellows ×9, strider ×2, piccolo ×4, spawn ×4 plus 3, Pump Four ×1.

**Collectibles:** sheckel ×36, J ×3, star ×5.

**Lines:** about 30. All but 4 are canon.

**Draw-call estimate:** about 100.

### 3.10 Scope and what to cut first

**Scope:** large, about 2.5–3 builder-days. The tide is the cost. The game already has swimming, so only the tide is new.

**Cut first:**
1. Brain freeze (unlimited swim).
2. The canoe hot dog (move j2 to the end of the bridge).
3. The phase-3 tilt.
4. The HIGH tide mark (2-state tide: LOW and MID, with the stockroom moved to MID).

**Never cut:** being able to raise and lower the tide.

---

## 4. SPIN CITY: "THE SPIN CYCLE"

**Client:** Tinfoil Ted · **Order:** 4th · **Pay:** $750 (**mine**) · **Save:** `bl:spin:*`
**Footprint:** 56 m (x) × 56 m (z) × 30 m (y)

### 4.1 Theme, from canon

Spin City (MOTEL:49) has:
- washers and dryers
- "a change machine that reports to someone"
- **Dryer Six**
- Ted living in the corner
- "the windows listen"

Ted's lines:
- "Dryer six is a listening device. I'm not drying anything in dryer six." (MOTEL:405)
- "The windows listen. The washers record. The change machine reports to someone." (MOTEL:407)
- "Who owns the Dome? Follow the quarters." (MOTEL:406)
- "I fold in the dark. It's safer." (MOTEL:409)
- "Lost sock count: fifteen hundred. Same as the Dome days. Coincidence? Yes. Probably. NO." (MOTEL:408; GAME:3899)
- From the game's canon pool: "Follow the red string. The string is also in on it." and "This hat blocks forty percent of thoughts." (GAME:2963 ted)

The booth already has a canon wash cycle, from the Gas-N-Go car wash: "The rinse cycle." / "That's a lot of foam for a man in a hoodie, Hal." (SCRIPT:320–321)

**Spawns star here (mine).** The change machine "reports to someone", and here that someone is Lil Cache, which trains on everything. Canon: "It is not stealing. It is training." (LORE:97). The spawns are its little copies.

Gary appears only as stage directions, holding the light. That role is canon: "Gary is holding the light, Hal. Gary is the only one working." (SCRIPT:565); "(Gary keeps the light on you anyway.)" (SCRIPT:2080).

### 4.2 Signature mechanic: THE SPIN CYCLE (rotating drum rooms)

**The drums.** Three of the areas are the insides of giant washer drums, 16 m across and 12 m deep, turning on a horizontal axis. Gravity stays down. The drum's **baffles** (the paddles inside) carry Brick up and around (**mine**).

**The cycle.** Each drum runs a cycle shown on a dial at its door:

| Phase | Length | Speed |
|---|---|---|
| WASH | 8 s | 25°/s |
| RINSE | 3 s | stops |
| SPIN | 4 s | 90°/s |

- During SPIN the **lint sludge** climbs the walls (**mine**, a fake centrifuge). Riding it carries Brick round the drum.
- The exit porthole is fixed in the drum's front wall at the top (y = 14).
- You ride a baffle up during WASH, or surf the sludge during SPIN, and jump out at the top.

**Why this mechanic is Spin City's own:** the only level where the room turns around you. City Hall flips, and the cellar ticks; here the floor becomes the ceiling.

**Stealth (mine).** The windows listen and so does Dryer Six. When Brick lands from higher than 4 m, or bumps a machine, he makes a **NOISE**. The existing walk input (`IN.walk`, GAME:2619) is quiet. NOISE calls spawns and wakes the mini-boss (§4.4). It is the level's secondary rule.

### 4.3 Areas and map

```
 z=56 +-----------------------------+-------------------------------+
      | S6 DRYER SIX (mini-boss)    |  S5 DRUMS TWO & THREE  (y=24)  |
      | 14 m drum, y=24, (12,24,48) |  two drums side by side,       |
      | DRAIN behind it (4,24,54)   |  opposite spins, portholes     |
 z=40 +-----------------------------+---------------+---------------+
      |                                             |  S4 THE RED   |
      |  S3 THE FOLD ROOM (dark) 24 x 16 at y=0     |  STRING shaft |
      |  Gary's light through the ceiling grate     |  8 x 8, 24 m  |
      |  folding tables, towel stacks, 3 windows    |  tall (44,*,30)
 z=22 +---------------------------+-----------------+---------------+
      |  S2 DRUM ONE  16 m dia     |                                 |
      |  axis along x, (30,8,16)   |  S1 UNDER THE MACHINES 30 x 14  |
      |  porthole out at y=14      |  machine bases, quarter chutes, |
      |                            |  CHANGE MACHINE (26,0,10)       |
 z=0  +--[stairs]-----------------+---------------------------------+
      x=0                       x=22                              x=56
```

**Order of play:** S1 (east), then S2, then the drop from S2's porthole into S3, then S4 up the shaft, then S5 at y = 24, then S6.

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **S1 Under the Machines** | 30 × 14 m | spawns; following the quarters | You are under the laundromat floor, among the concrete bases of the washers and pipes. A **quarter chute** runs along the ceiling and drips quarters: they are a decor stream of the existing coin style, and they are not money. The sheckel trail **follows the quarters**, after canon "Follow the quarters." (MOTEL:406). The **change machine** at (26,0,10) coughs up **2 spawns every 15 s while Brick is within 15 m, up to 6 in all** (**mine**). Stomp its coin slot (a pink-lit button on top) to jam it. 1 piccolo. |
| **S2 Drum One** | 16 m across, 12 m deep | the drum | You enter through a porthole at the bottom. In WASH, ride a baffle. In SPIN, surf the sludge. Leave through the top porthole at (30,14,10), which drops you through a lint chute into S3. 2 spawns ride baffles. |
| **S3 The Fold Room** | 24 × 16 m, dark | light and stealth | Pitch black, except for Gary's flashlight cone coming through a ceiling grate. It sweeps a slow figure-eight and **holds on Brick** if he stands still for 2 s. Canon: "(Gary holds the light. Gary holds on.)" (SCRIPT:2155). The platforms are folding tables (1 m) and towel stacks (2–4 m, soft: no NOISE when you land on them, **mine**). **3 high windows listen.** A NOISE in their range brings 1 spawn each (up to 4). Ted's line at the door: "I fold in the dark. It's safer." (MOTEL:409). |
| **S4 The Red String** | 8 × 8 m shaft, 24 m tall | tightropes; the vertical route | Cork-board walls covered in Ted's clippings, with **mine** text such as "WHO OWNS THE DOME?" "BIRDS" and "FOLLOW THE QUARTERS". **Red strings** stretch from pin to pin, zigzagging up. You can run along them, and they sag. **Every third string is "also in on it"**: 1 s after you land on it, it snaps and recoils (**mine**, after the canon line). 5 piccolos hop the strings. |
| **S5 Drums Two and Three** | two 16 m drums, side by side at y = 24 | drum to drum | Drum Two spins clockwise and Drum Three counter-clockwise, in opposite phase. When both are in RINSE you can jump from porthole to porthole. In SPIN their sludge waves flow toward each other. 2 springs ride the baffles. |
| **S6 Dryer Six** | 14 m drum at y = 24 | the mini-boss | Described in §4.4. |
| **Drain** | (4,24,54) | — | Behind Dryer Six. Its door swings open on defeat. |

**Vertical route:** the Red String shaft, from y = 0 to 24.

**Secret:** **Ted's Corner** at (52,2,4) in S1. Canon: "Ted lives in the corner" (MOTEL:49).
- It is behind a stack of washers that only slides aside if you walk up to it quietly (no NOISE for the whole approach) (**mine**).
- Inside: a cot, a radio wrapped in foil, a map of the Bayfront with string on it, and J3.
- TED: "Psst. Over here. Not by the window. The windows LISTEN." (GAME:2963 ted)

### 4.4 Mini-boss: DRYER SIX

Canon object: "Dryer six is a listening device." (MOTEL:405). Its boss behaviour is **mine**.

**The setup.** Dryer Six is a 14 m dryer drum that Brick walks into. Its inside is a **Reedkin nest**, so Ted was right. Two bellows sit on its back wall as its "microphones", and a **VU meter** glows on the door.

**Pattern (mine):**
- The VU meter rises with Brick's NOISE: jumps and landings fill it, the walk input lowers it.
- When the meter peaks, Dryer Six goes into **TUMBLE**: 6 s at 120°/s. Hold on to a baffle or take damage from the fall.
- While it is quiet, it runs a slow **COOL DOWN** of 3 s. In COOL DOWN the **lint trap** on top opens (a pink pipe-mouth 2 m across, reached from a baffle at the top of its turn). Stomp it.
- 3 stomps. Each one sends 2 piccolos out of the trap.
- The bellows "microphones" inhale to pull Brick off his baffle. Stomp them to make the dryer half-deaf for a phase.
- A fork ring drops the meter to zero.

**Defeat.**
- The drum stops with the door at the bottom, and the lint trap spits out **5 socks' worth of lint** (decor).
- TED, on the PA: "I KNEW IT. I didn't know what, but I knew it, and this is it." (GAME:2963 ted crash)
- The drain door opens.

### 4.5 Enemies (counts)

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **spawn** (star) | 14 | change machine ×6, S2 ×2, S3 windows ×4, S5 ×2 | Uses the existing `spawnExtra`/`fileSpawn` (GAME:3618/3626). Behaviour **mine**: **spawns train on Brick.** Each spawn repeats Brick's last action 1 s later: it jumps when he jumped and dashes where he dashed. It is a little Lil Cache copy learning. It is beaten by doing something the spawn copies into a hazard: jump next to a lint pit and it jumps in. Canon flavour: "It is not stealing. It is training." (LORE:97); "Spawns now multiply. (Known issue.)" (SCRIPT:63). |
| piccolo | 5, plus 6 from the boss | S1 ×1, S4 ×4 | Standard. |
| bellows | 2 | Dryer Six's "microphones" | As in the Gas-N-Go. |
| spring | 2 | S5 baffles | A preview of the Lanes star: they hop baffle to baffle. |
| strider, kite | 0 | — | — |
| **mini-boss** | 1 | S6 | Dryer Six. |

### 4.6 Collectibles

**Sheckels: 35 ($350).**

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b08 | Follow the quarters | under the chute, (24,0.9,4) → (54,0.9,12) between machine bases | 8 | follow the quarters |
| b09–b14 | Drum One baffle arc | a 90° arc on the inner wall, from 7 o'clock to 1 o'clock (r 6.5 m around (30,8,16)) | 6 | ride the baffle |
| b15–b20 | The fold room, along Gary's light path | across the tables, (4,1.5,26) → (20,4.5,36) | 6 | follow the light |
| b21–b28 | Up the red string | along the strings, zigzagging (41,3,27) → (47,22,33) | 8 | tightropes; skip the snapping ones |
| b29–b35 | Between Drums Two and Three | (30,24.5,48) → (44,24.5,48), along the porthole lips | 7 | the RINSE jump |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | Drum One, at the 12 o'clock baffle (30,15.5,16) | Only reachable in SPIN, by surfing the sludge all the way round. |
| j2 | The fold room, on a high shelf at (2,7,38) | It is only *visible* in Gary's light. The light passes it every 12 s. |
| j3 | Ted's Corner (52,2.5,4) | The secret. |

**Special: Ted's lost socks ×5.** Canon: "Lost sock count: fifteen hundred." (MOTEL:408). Making them a collectible is **mine**. Each is a single sock, a different colour, each wrapped in foil.

On each: TED, "That's part of it. That's all part of it." (GAME:2963 ted)

| id | Where | How |
|---|---|---|
| s1 | Stuck to the change machine (26,3,10) | Jam the machine first. |
| s2 | Inside Drum One, under a baffle (30,1,20) | Only exposed at the bottom of the RINSE pause. |
| s3 | On the snapping red string at (44,18,30) | Grab it in the 1 s before it snaps. |
| s4 | On a towel stack in the dark at (18,4.5,24) | You find it by landing softly (no NOISE). |
| s5 | Ted's challenge (**mine**) | Clear the fold room without triggering a window. It drops from the ceiling grate, and Gary flicks the light twice: "(Gary flicks the light twice.)" (SCRIPT:2081). |

When all 5 are collected, TED: "Lost sock count: fourteen ninety-five. Five came back. Nobody comes back. That's worse." (**mine**)

### 4.7 Lines

**Entry.**
- TED: "You were followed. That's fine. Everybody's followed. Sit down." (GAME:3899, today's `J.start`)
- TED: "Don't talk near the windows. Talk near the dryers. ...Not dryer six." (MOTEL:401)
- BRICK: "I've seen every toilet in this town. I know what you people are. I KNOW." (GAME:4350, today's in-room line)

**Booth.**
- Canon (Hal's motel line): "We're back, and nothing has improved." (MOTEL:233)
- At Drum One, canon: "The rinse cycle." / "That's a lot of foam for a man in a hoodie, Hal." (SCRIPT:320–321)
- At Dryer Six, canon: "Lock the doors, Hal. Nobody leaves till it's over." (MOTEL:249)
- Spawn deaths, canon: "Taken out by a spawn the size of a shoe." / "Absolute schoolboy defending." / "The spawn wins that one." / "It's mostly hat, Hal. He lost to a hat." (SCRIPT:1700–1703)
- **mine**: "The spin cycle, Nigel." / "Somebody ring my nan." (the second line is canon MOTEL:250)

**Patch notes.**
1. "0.47: Spawns now multiply. (Known issue.)" (SCRIPT:63). At the change machine.
2. "0.47.2: Car wash now washes cars. Sometimes. Also you." (SCRIPT:319). At Drum One.
3. "0.47.2: Pipes now play music. (Won't fix.)" (SCRIPT:533). At Dryer Six.
4. **mine**: "0.47.9: Dryer six is now a dryer. (Dryer six is not a dryer.)"
5. **mine**: "0.47.9: Socks now come back. Fewer than left."

**Ted on the PA, all canon.**
- "This hat blocks forty percent of thoughts." (GAME:2963)
- "If I go missing, it was the birds." (GAME:2963). On death.
- "Follow the red string. The string is also in on it." (GAME:2963). At S4.
- "{T} is a bird." with {T} = Brick (GAME:2963). On a NOISE.

**Gary (stage directions only; no sentence this level).**
- "(Gary holds the light. Gary holds on.)" (SCRIPT:2155)
- "(Gary keeps the light on you anyway.)" (SCRIPT:2080). On a fold-room death.

**Brick.**
- "Every problem is a clog, bro. You don't ask WHY it's a clog. You go in elbow deep and you don't look at what comes out." (GAME:2963). In the drums.
- **mine**: "Bro. I'm on spin. I've always been on spin."

**Payday.**
- TED: "Lost sock count: fifteen hundred. Same as the Dome days. Coincidence? Yes. Probably. NO." (GAME:3899, today's `J.end`)
- The card shows **$750**. A **mine** sub-line: "PAID IN QUARTERS. FOLLOW THEM."

### 4.8 Ending

1. The payday card.
2. Zeke and June come down. TED leaves "by the corner".
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one."
4. **`SD.sesh[6]`**: "Do you guys ever think we're in a show?" / "Somebody's writing this. There's a couch somewhere." / "I'd have a lazy river by now" / "a different fiance" (GAME:5121). Ted's paranoia leaks into Zeke. That link is **mine**.
5. Brick calls Zeke a J with the burn "I've seen better people in a clogged drain, {T}." (J_LINES, GAME:2838). Zeke answers with the canon *Who's That J?* line "I'm not a J. I'm a developer." (SCRIPT:1937; GAME:4064)
6. June's write-up card:
   > WRITE-UP #12 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: Dryer Six.
   > Ted was right. That is its own incident.

   The subject line is **mine**. "That is its own incident." is canon June (SCRIPT:1788).

### 4.9 Build checklist

**Geometry:**
- S1 machine bases (instanced ×20), the quarter chute and its drip FX (one points mesh), the change machine and the coin-slot button.
- Ted's Corner and its sliding washer stack.
- Drums ×4: one shared drum mesh (a cylinder with 3 baffles), instanced or cloned. Each is a `Group` rotated by its cycle. Colliders are the baffles' boxes, transformed each frame. The lint sludge is a curved plane attached to the drum, with its own phase.
- The fold room: tables (instanced ×12), towel stacks (instanced ×10), 3 windows, the grate and the fake light cone (cone mesh and decal).
- S4 shaft: cork walls (one textured box) and 14 strings, each a thin box collider with sag by vertex offset.
- Dryer Six: a drum with a VU meter (a canvas texture) and the lint trap.

**Systems:**
- the drum cycle (WASH/RINSE/SPIN)
- carrying Brick on a rotating collider: parent velocity
- NOISE (landing height > 4 m or a machine bump; quiet when `IN.walk`)
- spawn mimicry (a 1 s ring buffer of Brick's inputs)
- the snapping strings

**Enemies:** spawn ×14, piccolo ×5 plus 6, bellows ×2, spring ×2, Dryer Six ×1.

**Collectibles:** sheckel ×35, J ×3, sock ×5.

**Lines:** about 26. All but 6 are canon.

**Draw-call estimate:** about 110. Each drum is 3 calls.

### 4.10 Scope and what to cut first

**Scope:** large, about 3 builder-days. Rotating colliders are the risk.

**Cut first:**
1. Spawn mimicry (use standard spawns).
2. NOISE and stealth (Dryer Six cycles on a timer, and Ted's Corner opens on touch).
3. Drum Three (S5 becomes one drum).
4. Snapping strings.

**Never cut:** at least two rotating drums, and the fold room's light.

---

## 5. GUTTER LANES: "LANE FOUR"

**Client:** Coach Lightning · **Order:** 5th · **Pay:** $850 (**mine**) · **Save:** `bl:lanes:*`
**Footprint:** 40 m (x) × 84 m (z) × 18 m (y), including a pit 6 m deep

### 5.1 Theme, from canon

Gutter Lanes (MOTEL:46):
- "four lanes, one out of order since the Dome"
- the Coach, "fired by seven-year-olds"
- notes on your form

Coach's lines:
- "HUSTLE! …Sorry. Welcome to Gutter Lanes." (MOTEL:387)
- "New bowler! Name, shoe size and how badly you want it." (MOTEL:388)
- "Lane four is out of order. Lane four has been out of order since the Dome." (MOTEL:391)
- "I coached the Mistake Bay Minnows. 0 and 11. They fired me by group text." (MOTEL:392)
- "Bend your knees! Not you. Everybody. As a town." (MOTEL:393)
- "Shoe rental's two embers. Spray's extra. You want the spray." (MOTEL:394)
- "Gutter ball. That's fine. That's on brand. It's the name of the place." (GAME:3886)

The canon patch note that makes the mechanic: **"0.47.4: Round things now roll. Signs are now round."** (SCRIPT:1066). The sign is canon too: THE GUTTER (YOU ARE IN IT) (README:307).

### 5.2 Signature mechanic: BRICK, ROLLING (ball form)

Canon basis: SCRIPT:1066. Brick is short and solid, so in this basement he counts as round. That joke is **mine**.

**How ball form works.**
- On any lane surface (marked by the approach dots), crouch and attack tucks Brick into **ball form** (**mine**).
- In ball form he has momentum physics: up to 16 m/s on wood, with steering by tilt and a 1.5 m hop.
- He knocks over anything 1.4 m or shorter. Pins and springs fall over.
- Press again to stand up.
- Speed carries over. Ramps, the lane-end kickers and the gutters' half-pipe walls launch him.

**Why this mechanic is Lanes' own:** the only level where Brick himself changes physics. The Lucky Dome is about pushing an object; here Brick *is* the object.

### 5.3 Areas and map

```
 z=84 +----------+----------+----------+----------+-------------+
      | PIN DECK | PIN DECK | PIN DECK | L5 LANE FOUR PINSETTER |
      |  (1)     |  (2)     |  (3)     |  (mini-boss) (34,0,80)  |
 z=74 +----------+----------+----------+----------+-------------+
      |  L3 THE PIT under all four pin decks, y=-6, z 64..84     |
      |  gears, sweep bars, conveyors, BALL-RETURN LIFT (x=2)    |
      |  THE GUTTER (YOU ARE IN IT) sign. DRAIN (34,-6,82)        |
      +----------------------------------------------------------+
      |  L2 LANES ONE-THREE  each 4 m wide x 52 m long          |
      |  gutters 1 m (sludge half-pipes)   L4 SCOREBOARD CATWALK |
      |  LANE1 "bend your knees"           overhead at y=10,     |
      |  LANE2 "sweeps"                    from the ball-return   |
      |  LANE3 "oil pattern"               lift to above lane 4  |
      |                                    LANE FOUR: taped off   |
 z=16 +----------------------------------------------------------+
      |  L1 THE SHOE COUNTER 40 x 16: approach dots, rentals,    |
      |  the Coach's office window                               |
 z=0  +--[stairs]------------------------------------------------+
      x=0     x=6      x=12     x=18     x=24      x=30        x=40
```

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **L1 The Shoe Counter** | 40 × 16 m | ball form | A counter with shoe cubbies (platforms, 2–4 m). The approach dots teach ball form on a short practice lane (10 m) with 3 cardboard pins. COACH: "New bowler! Name, shoe size and how badly you want it." (MOTEL:388). 2 piccolos. 1 rental shoe. |
| **L2 Lanes One–Three** | three lanes, each 4 × 52 m | rolling | Each lane ends in a rack of **spring-Reedkin pins** (6 per lane). A **strike** (all 6) rains 4 extra sheckels; those are already counted in the trail totals below, **mine**. Brick is carried through the pin deck and drops into L3. |
| — Lane One, "Bend Your Knees" | | | Low bars stamped HUSTLE at 1.2 m. Roll under them in ball form; standing up hits them. COACH: "Bend your knees! Not you. Everybody. As a town." (MOTEL:393) |
| — Lane Two, "Sweeps" | | | Pinsetter sweep bars drop across the lane every 3 s at three points. Time your roll. |
| — Lane Three, "Oil Pattern" | | | The first 30 m is oiled: no steering, so set your line before you hit it. Then a dry hook section. The J1 launch is here. |
| — **Gutters** | 1 m wide | sludge | Sludge-filled half-pipes. In ball form, gutter sludge **adds speed** (+4 m/s). If you stay in a gutter to the end you get a **gutter ball** and drop into the pit (L3) with no strike. It is a fast, scoreless shortcut. COACH: "That's a rebuilding year." (GAME:2963) |
| **L3 The Pit** | 40 × 20 m, y = -6 | machinery | Under all four pin decks. Gears (rotating platforms are a Spin City idea, so these turn *beside* the path as crushers, and never under it), conveyor belts (2 m/s) and sweep-bar hazards. The sign THE GUTTER (YOU ARE IN IT) (README:307). The **ball-return lift** at x = 2 is a canon object; using it as a lift is **mine**. It is a ball-return tube Brick rolls into in ball form; it shoots him up 16 m to L4. 2 striders "re-rack" the machinery. 2 spawns. |
| **L4 The Scoreboard Catwalk** | 34 × 3 m at y = 10 | air control | Hanging score monitors are moving platforms that slide 4 m. They show the Coach's record "0 – 11" (MOTEL:384) and flash HUSTLE. **2 kites** (a preview of the Lucky Dome star) circle under the ceiling. It ends above lane four, where you drop onto lane four's approach behind the OUT OF ORDER tape. |
| **L5 Lane Four** | 6 × 52 m, plus the pinsetter | the mini-boss | Described in §5.4. |
| **Drain** | (34,-6,82) | — | In lane four's pit. It opens on defeat. |

**Vertical route:** the ball-return lift, from y = -6 to 10, then the catwalk.

**Secret:** **the Coach's film room** at (38,10,40), off the catwalk behind a monitor that only slides aside when it shows "0 – 11" (**mine**).
- Inside: a projector, a tape labelled "THE KIDS LOSING", and canon "I've got film to watch. It's the kids losing." (GAME:2963).
- It holds J3. COACH: "I'm banned from within two hundred yards of this." (GAME:2963)

### 5.4 Mini-boss: THE LANE FOUR PINSETTER (mine)

Canon basis: "Lane four is out of order. Lane four has been out of order since the Dome." (MOTEL:391). The boss is **mine**: the reason lane four is out of order is that its pinsetter, an 8 m wide machine at the end of the lane, has become a Reedkin nest.

**The fight is three FRAMES.**
1. **RACK.** The pinsetter racks **10 spring-Reedkin pins**.
2. **ROLL.** Brick rolls down lane four in ball form. The pins **hop toward him** in arcs. The sweep bar comes down at 2 s and again at 4 s, so time your roll between sweeps.
3. **COUNT.** If Brick knocks over 7 or more pins, the pinsetter **jams**. OUT OF ORDER lights flash, and it is open for 3 s: its sweep bar drops low as a ramp. Stand up, run up the bar and stomp the **pink pipe-mouth** on its crown.
   - Under 7: the standing pins attack on foot (stomp them), and the frame re-racks.

It takes 3 frames with a stomp. A fork ring knocks over every pin within 11 m, which is a free strike, once per frame.
- Frame 2: the lane is oiled.
- Frame 3: two springs ride the sweep bar.

**Defeat.**
- The pinsetter jams for good.
- COACH: "THE WISHBONE IS TIMELESS." (GAME:2963). It has nothing to do with bowling, and that is the joke.
- LANE FOUR's sign flickers "IN ORDER", then "OUT OF ORDER" again.
- The drain opens.

### 5.5 Enemies (counts)

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **spring** (star) | 18 pins in lanes 1–3, plus 10 per boss frame, plus 2 | lane racks ×18, boss, frame-3 sweep bar ×2 | Look **mine**: a pink pipe 1.4 m tall on a coiled-spring base, with a pipe-mouth on top. Behaviour **mine**: **hops in 3 m arcs toward Brick** and lands with a small shock ring. It is open for 0.6 s while compressed after a landing. In ball form you **bowl them over**. A fork ring makes every spring within 11 m a **spring pad** for 5 s, which echoes canon "use the springs" (README:178). |
| piccolo | 4 | L1 ×2, L4 ×2 | Standard. |
| strider | 2 | L3 | Marches the conveyors. |
| kite | 2 | L4 | A preview of the Dome star (§6.5). |
| bellows | 0 | — | — |
| spawn | 4 | L3 ×2, L4 ×2 | Standard. |
| **mini-boss** | 1 | L5 | The Lane Four Pinsetter. |

### 5.6 Collectibles

**Sheckels: 38 ($380).** The strike showers are 4 per lane, 12 in all, and are part of the count.

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b06 | Practice approach | (20,0.6,4) → (20,0.6,14), on the approach dots | 6 | tuck and roll |
| b07–b10 | Lane One strike shower | above pin deck 1 (3,1,72) | 4 | strike! |
| b11–b14 | Lane Two strike shower | above pin deck 2 (9,1,72) | 4 | — |
| b15–b18 | Lane Three strike shower | above pin deck 3 (15,1,72) | 4 | — |
| b19–b24 | Lane Three hook line | the dry-hook arc, (17,0.6,50) → (14,0.6,66) | 6 | steer after the oil |
| b25–b30 | Ball-return lift | up the tube, (2,-5,70) → (2,9,70) | 6 | the lift |
| b31–b38 | Scoreboard catwalk | (4,11,60) → (34,11,40), across the monitors | 8 | moving monitors |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | (19,5,58), over lane three's right gutter | Hit the gutter in ball form at full speed. The half-pipe wall launches you 5 m up. |
| j2 | The pit, behind a crusher gear at (24,-5,76) | Pass when the gear's teeth line up, every 4 s. |
| j3 | The Coach's film room (38,10.5,42) | The secret. |

**Special: rental shoes ×5.** Canon: "Shoe rental's two embers. Spray's extra. You want the spray." (MOTEL:394). Making them a collectible is **mine**. Each is a two-tone bowling shoe, size unknown.

On each, COACH (canon): "Is there a snack table? Legally I need to know where it is." (GAME:2963)

| id | Where | How |
|---|---|---|
| s1 | On top of the shoe cubbies in L1 (2,4.5,14) | — |
| s2 | Lane One, under the last HUSTLE bar (3,0.4,50) | Ball form only. |
| s3 | On a conveyor in the pit, going round a loop | Catch it on the belt. |
| s4 | On a kite's back in L4 | Stomp the kite, then catch the shoe as it falls. |
| s5 | The Coach's challenge (**mine**) | A strike on all three lanes in one run. It drops onto the shoe counter. COACH: "Greatest football mind of this or any century." (GAME:2963). That is wrong sport, and on purpose. |

When all 5 are collected, COACH: "You want the spray." (from MOTEL:394)

### 5.7 Lines

**Entry.**
- COACH: "HUSTLE! ...Sorry. Welcome to Gutter Lanes." (GAME:3886, today's `J.start`)
- COACH: "New bowler! Name, shoe size and how badly you want it." (MOTEL:388)
- BRICK: "Drain Daddies, bro. We go deep, we go hard, and we leave it wetter than we found it. That's the actual warranty." (GAME:4346)

**Booth.** Canon Hal and Nigel motel lines fit bowling as written.
- First ball-form roll, HAL: "Roll it, Gerald." (MOTEL:234; SCRIPT:99)
- On a strike, NIGEL: "GET IN, Hal." (MOTEL:246)
- On a gutter ball, NIGEL: "Somebody ring my nan." (MOTEL:250)
- Mini-boss intro, NIGEL: "Lock the doors, Hal. Nobody leaves till it's over." (MOTEL:249)
- Death in a gutter, canon sludge pool: "That's the bad pipe, Nigel." / "They are all the bad pipe, Hal." (SCRIPT:1684–1685)

**Patch notes.**
1. "0.47.4: Round things now roll. Signs are now round." (SCRIPT:1066). At the approach.
2. "0.47.4: Barriers are now 40% barrier." (SCRIPT:1013). At the gutters.
3. "0.47: Removed bugs. Added different bugs." (SCRIPT:68). In the pit.
4. **mine**: "0.47.9: Lane four is now in order. (Lane four is not in order.)" This is modelled on canon "Fixed pump four. (Did not fix pump four.)" (SCRIPT:298).
5. **mine**: "0.47.9: Brick now counts as a ball. Legally."

**Coach, all canon.**
- "Bend your knees! Not you. Everybody. As a town." (MOTEL:393). Lane One.
- "I've cut six-year-olds with more heart." (GAME:2963). On death.
- "That's a rebuilding year." (GAME:2963). On a gutter ball.
- "I coached the Mistake Bay Minnows. 0 and 11. They fired me by group text." (MOTEL:392). On the catwalk.

**Brick.**
- "Built different. Plumbed different." (GAME:2963). On a strike.
- **mine**: "Bro, I'm not a ball. I'm a lifestyle that rolls."

**Payday.**
- COACH: "Gutter ball. That's fine. That's on brand. It's the name of the place." (GAME:3886, today's `J.end`)
- The card shows **$850**. A **mine** sub-line: "SHOE RENTAL: −2 EMBERS (WAIVED)."

### 5.8 Ending

1. The payday card.
2. Zeke and June come down. COACH: "Huddle up! I don't know what this is, but I can lose it for you." (GAME:2963 coach crash)
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one."
4. **`SD.sesh[4]`**: "How high are you, bro?" / "I just apologized to the cupholder." / "I wrote myself up." / "It's a strong write-up, though." (GAME:5121). June writing *herself* up, right before she writes Brick up.
5. Brick calls Zeke a J with the burn "Respectfully, {T}, eat my whole ass, bro." (J_LINES, GAME:2838). ZEKE, aimed back at Brick from the canon Zeke pool: "Closing {T} as 'won't fix'." (GAME:2963 zeke)
6. June's write-up card:
   > WRITE-UP #13 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: Brick is not a ball.
   > Per my last email, Brick is not a ball. Lane four is still out of order. So is Brick.

   The subject line is **mine**. Her line from the sesh carries over as a **mine** follow-up: "It's a strong write-up, though."

### 5.9 Build checklist

**Geometry:**
- L1 counter and cubbies (merged), and the practice lane.
- 4 lanes: one merged wood mesh, with gutter half-pipes (merged) and gutter sludge planes ×8 (one material, instanced or merged).
- HUSTLE bars (instanced ×6) and sweep bars (instanced ×6, animated).
- An oil decal.
- Pin decks.
- The pit: floor, gears (instanced ×4, animated), conveyors (3, scrolling texture) and the ball-return tube.
- L4 catwalk and monitors (instanced ×6, canvas texture).
- The film room.
- The Lane Four pinsetter: body, sweep bar and pipe-mouth.

**Systems:**
- ball form: a separate movement mode in the player update, using a sphere collider of r 0.9, momentum and tilt steering
- pin knockdown (springs get the "fallen" state)
- the strike counter
- the ball-return launch
- the frame logic for the mini-boss

**Enemies:** spring ×18 plus 30 (boss) plus 2, piccolo ×4, strider ×2, kite ×2, spawn ×4, pinsetter ×1.

**Collectibles:** sheckel ×38, J ×3, shoe ×5.

**Lines:** about 28. All but 5 are canon.

**Draw-call estimate:** about 115. Spring pins are instanced, so the 10-pin rack is 1 call.

### 5.10 Scope and what to cut first

**Scope:** large, about 2.5–3 builder-days. Ball form is new movement code and needs the most tuning.

**Cut first:**
1. Lane Two's sweeps (merge it into a plain lane).
2. Spawn and kite previews.
3. The film-room secret (put j3 on top of the scoreboard).
4. The oil frame in the boss.

**Never cut:** ball form, and the pinsetter frames.

---

## 6. LUCKY DOME: "THE HOUSE"

**Client:** Madame Sum · **Order:** 6th, the finale · **Pay:** $1,250 (**mine**) · **Save:** `bl:dome:*`
**Footprint:** 60 m (x) × 60 m (z) × 32 m (y), under a glass dome. The dome shape is **mine**, and fits the name.

### 6.1 Theme, from canon

The Lucky Dome (MOTEL:31):
- Brick's casino, "A casino. For the economy."
- "Sir Reginald III deals the dice at the booth (High Roll, 13, 21, Poker Dice …), the Countess runs the wheel, Madame Sum works the cage, the Champ works the door, Perc runs the Book."
- "Tie goes to the house. The house is Brick."

Madame Sum (MOTEL:355–367):
- "The Lucky Dome cashier. H.O.A. President. You will be invoiced."
- "Cashier is open. Cashier is always open. Cashier is never happy."
- "Your winnings have been reviewed. They do not balance."
- "The ATM charges a fee for the fee. It is in the bylaws."
- **"Mr. Brick's books are three-eighths of an inch over regulation."**
- "Joy is for the common areas. This is not a common area."

The Ep 5 Dome mechanic is canon: "TEMPORARY planks drop half a second after you land." (SCRIPT:996)

The boss is canon, the **Calliope**:
- "Is that a steam whistle?" / "That's the Calliope, Hal. It's coming up." (SCRIPT:622–623)
- THE FEED: "This one's the Calliope. It has a lot of watch time. Don't take it." (SCRIPT:645)
- "It's a steam organ. It gets tired every few bars. That's when I hit it." (SCRIPT:646)
- **BRICK: "Bro. If you break the Calliope, that is a separate invoice."** (SCRIPT:647). Brick owns the casino, so here the invoice is to himself.

Moving the Calliope from the Episode 3 sewer to under Brick's casino is **mine**.

### 6.2 Signature mechanic: THE HIGH ROLL (the giant die)

Canon: "High Roll" is one of Reginald's dice games (MOTEL:31). Everything below is **mine**.

**The die and the gates.**
- A **4 m die** sits on **the Felt**, a grid of 4 m cells.
- Walk into it and it **tips over** one cell in that direction.
- The **top face** is what counts. Gates around the felt are marked with pips (1–6). A gate is open while the die sits in its socket (a lit cell) **showing that number on top**.
- The die is also a platform, 4 m high. Climb it.

**The loaded die.** It is "three-eighths of an inch over regulation" (MOTEL:366): the die is **loaded**. Whenever it slides down a sludge channel it always comes to rest **1 up**. Learning that trick solves the second puzzle.

**Why this mechanic is the Dome's own:** the only level where you solve by moving an object across a grid. It is the finale's "thinking" mechanic, joined to everyone's Reedkin.

### 6.3 Areas and map

```
                     ___________ glass dome, crown at y=32 ___________
 z=60 +-----------------------------------------------------------+
      |                D5 THE CROWN (boss) ring 24 m across, y=24 |
      |                CALLIOPE at (30,24,46), DRAIN under it      |
      |      ^ chip towers                            ^ ledger     |
 z=40 +------+---------------------------+-----------+------------+
      | D3   |                           |  D4 THE CAGE (y=12)    |
      | CHIP |  D2 THE FELT  40 x 24     |  Madame Sum's window,  |
      | TOWERS  grid of 4 m cells (10x6) |  ledger seesaws, up to |
      | x 0..10, up to y=24              |  y=24 · PERC'S BOOK    |
      | the Countess's wheel (decor)     |  (secret) at (56,12,30)|
      | ··sludge channels in the felt··  |                        |
 z=16 +------+---------------------------+-----------+------------+
      | D1 THE CHAMP'S DOOR & THE COUNT ROOM 60 x 16                |
      | TEMPORARY planks over a sludge moat; chip carts             |
 z=0  +--[stairs]--------------------------------------------------+
      x=0   x=10                       x=50                    x=60
```

| Area | Size | What it teaches | What happens |
|---|---|---|---|
| **D1 The Champ's Door / The Count Room** | 60 × 16 m | TEMPORARY planks | The Champ at the door, canon: "Wristband? …We don't have wristbands. Go in." (MOTEL:374). Then the count room: a **sludge moat** crossed on TEMPORARY planks that drop half a second after you land (SCRIPT:996). Chip carts are moving platforms on rails. 2 striders guard the cash carts. |
| **D2 The Felt** | 40 × 24 m (10 × 6 cells) | the die | **Puzzle 1 (teaching):** roll the die 4 cells to the gate-6 socket at (46,0,30) to open the way to the Cage. Pips are painted big on each face. **Sludge channels** (felt grooves, one-way, 3 cells long) carry the die along. That is this level's sludge momentum: the die keeps sliding past the channel's end by one extra cell. **Puzzle 2:** the CROWN gate needs a **1**. The direct route can't give a 1, so send the die down a channel, where the loaded die always lands 1-up. 3 springs hop around the grid like dice (**mine**), and can knock the die over one cell, which can help you or ruin the puzzle. |
| **D3 The Chip Towers** | west side, 10 × 24 m, up to y = 24 | the vertical route | Stacks of giant chips, each 3 m across, at heights of 2–24 m. **Their tops are TEMPORARY** and drop half a second after you land, the Ep 5 mechanic, then reset after 4 s. 6 **kites** circle the towers and dive. The **Countess's wheel** turns slowly at the foot of the towers as decor only, because rotation is Spin City's mechanic. |
| **D4 The Cage** | balcony at y = 12, up to y = 24 | balance | Madame Sum's cashier window. **Ledger seesaws** are two pans on a beam: standing on one raises the other by 4 m (**mine**). Canon "Balanced." (GAME:2963). 2 bellows blow Brick off the pans. It climbs to the Crown on the east side. **Perc's Book** is the secret. |
| **D5 The Crown** | 24 m ring at y = 24 | the boss | Described in §6.4. |
| **Drain** | under the Calliope (30,24,46) | — | — |

**Vertical routes:** two, which is the finale's reward. The Chip Towers rise on the west, and the Cage ledgers rise on the east. Puzzle 2 (the gate-1 CROWN gate) is what opens the Crown's door at the top of both routes.

**Secret:** **Perc's Book** at (56,12,30). "Perc runs the Book" (MOTEL:31).
- It is behind the Cage. It opens when a ledger seesaw is **balanced**: both pans level, with Brick standing in the middle of the beam for 2 s.
- Inside: an odds board reading **"BRICK TO WIN: ONE FOR FORTY"** (**mine**, from Sum's canon "One for forty. Good day.", GAME:2963). It holds J3.

### 6.4 Boss: THE CALLIOPE (canon)

Canon:
- a steam organ (SCRIPT:646)
- "It gets tired every few bars. That's when I hit it." (SCRIPT:646)
- "0.47.1: Calliopes now play themselves. Badly." (SCRIPT:611)
- "It plays itself." (SCRIPT:673). This is Gary's one sentence of Episode 3.
- the fork hurts it (README:396)

**The arena (mine).** The Crown is a 24 m ring under the dome's glass, with the drain in the middle. The floor is a **5 × 5 grid of steam whistles**. The Calliope (8 m wide) sits on the drain.

**Pattern (mine):**
1. **BARS.** Before each bar the Calliope's front lights a **die-face pattern** (1–6 pips) across the 5 × 5 grid. 1 s later the whistles in those cells blast steam 6 m up. Stand in an unlit cell.
2. **TIRED.** After 4 bars it is tired: its pipes droop, so you can walk up them, and its pink pipe-mouths open for 3 s. Stomp them.
   - 3 per phase, 3 phases, 9 stomps.
   - A fork ring during BARS stops the current bar.
3. **Phase 2.** 4 kites ride the steam and dive.
4. **Phase 3. The High Roll.** The **High Roll die** drops into the arena from the dome (**mine**). Tip it onto the Calliope's **pedal** (a glowing cell): the Calliope can't play while the pedal is held, and it gets tired at once. One shortcut per phase.

**WATCH TIME (mine, on canon).** The Feed's canon line "It has a lot of watch time. Don't take it." becomes a counter on the Calliope. It ticks up while Brick stands still in view, and the more watch time it has, the faster its bars. It is a soft timer that makes you play aggressively.

**Defeat.**
- The Calliope plays one final, very bad chord and folds into a heap of pipes.
- BRICK, canon: "Bro. If you break the Calliope, that is a separate invoice." (SCRIPT:647)
- SUM: "This entire scene is a violation. I've brought forms." (GAME:2963 sum crash)
- The drain opens.

### 6.5 Enemies (counts)

The finale is the only level that uses every kind.

| Enemy | Count | Where | Behaviour |
|---|---|---|---|
| **kite** (star) | 6, plus 4 in the boss | D3 ×6, boss ×4 | Look **mine**: a pink pipe (1.2 m) under a triangular sail 2 m wide, with a trailing string. Behaviour **mine**: **glides in circles 8–12 m up, then dives in a straight line at Brick**, telegraphed by its shadow on the floor growing for 1 s. After the dive it **skids along the floor** for 1.5 s and is open for a stomp. You can also stomp it mid-air from a chip tower. A fork ring **drops every kite within 11 m to the floor**. |
| strider | 2 | D1 | Marches with the cash carts. |
| spring | 3 | D2 | Dice-hoppers (**mine**). |
| bellows | 2 | D4 | On the ledgers. |
| piccolo | 3 | D3 ×1, D4 ×2 | Standard. |
| spawn | 4 | D1 ×2, D2 ×2 | Spawns at a casino play the slot machines. That is decor (**mine**). |
| **boss** | 1 | D5 | The Calliope. |

### 6.6 Collectibles

**Sheckels: 40 ($400).** These are the casino's money. Sum's line when you grab the first one: "Your winnings have been reviewed. They do not balance." (MOTEL:364)

| ids | Trail | From → to (x,y,z) | Count | What it teaches |
|---|---|---|---|---|
| b01–b08 | Over the TEMPORARY planks | (6,1.2,8) → (54,1.2,8), one per plank | 8 | don't stand on planks |
| b09–b16 | The Felt die route | 8 cells from the die's start (22,0.8,22) to the gate-6 socket (46,0.8,30) | 8 | this is where the die goes |
| b17–b26 | Up the chip towers | (4,3,20) → (6,23,38), on the tower tops | 10 | keep moving up |
| b27–b32 | Up the ledgers | (50,13,20) → (52,23,36) | 6 | balance |
| b33–b40 | Ring of the Crown | a ring of r 10 m at y = 24.6 around (30,24,46), before the fight | 8 | the arena layout |

**J tokens: 3.**

| id | Where | How |
|---|---|---|
| j1 | On top of the die once it sits in the gate-6 socket, (46,4.8,30) | Climb the die. |
| j2 | Inside the Countess's wheel's hub (6,6,22) | Drop onto it from a chip tower at y = 12, through the turning spokes. Timing, not riding. |
| j3 | Perc's Book (57,12.5,32) | The secret. |

**Special: pages of Brick's books ×5.** Canon: "Mr. Brick's books are three-eighths of an inch over regulation." (MOTEL:366). Making the pages a collectible is **mine**. Each is a ledger page with figures circled in red.

On each, SUM (canon pool): "I have a ledger to disappoint." (GAME:2963)

| id | Where | How |
|---|---|---|
| s1 | Under a TEMPORARY plank in the count room (30,-0.5,10) | It shows only after the plank drops. Grab it as you fall, or swim the moat. |
| s2 | On the face of the die | Roll the die so the page side is up. It is the 5 face, and the page is printed on it (**mine**). |
| s3 | The top of the highest chip tower (2,24.5,40) | — |
| s4 | Inside Madame Sum's cage window (54,13,28) | Balance a ledger to open the window. |
| s5 | Sum's challenge (**mine**) | Beat the Calliope's phase 1 without taking damage. The page flutters down from the dome. SUM: "Anger is for equals. Good evening." (MOTEL:359) |

When all 5 are collected, SUM: "Balanced." (GAME:2963)

### 6.7 Lines

**Entry.**
- SUM: "Name, room number and outstanding balance." (MOTEL:360; GAME:3893, today's `J.start`)
- SUM: "Cashier is open. Cashier is always open. Cashier is never happy." (MOTEL:363)
- BRICK: "Bro! Welcome to the Lucky Dome, bro. My casino, bro. I supervise, bro." (MOTEL:168)
- BRICK: "Tie goes to the house. House rules, bro. I am the house." (GAME:2963 brick)

**Booth.**
- Arena intro, canon: "Is that a steam whistle?" / "That's the Calliope, Hal. It's coming up." (SCRIPT:622–623)
- At the Felt, canon (Hal's motel line, about dice): "Roll it, Gerald." (MOTEL:234). It is also used in the Lanes; that's fine, Hal has three bits.
- Canon: "We're back, and nothing has improved." / "For those just joining us: it's the same as before." (MOTEL:233, 235). On a retry after a death.
- Reed deaths, canon: "A Reedkin got him." / "Wrong show, Hal. That's from the game show." (SCRIPT:1706–1707)
- Boss death, canon: "Flattened." / "That's the boss, Hal. That's what they're for." (SCRIPT:1734–1735)

**The Feed (a canon guest, LORE:17), once at the Crown.** "This one's the Calliope. It has a lot of watch time. Don't take it." (SCRIPT:645)

**Patch notes.**
1. "0.47.1: Calliopes now play themselves. Badly." (SCRIPT:611). At the Crown door.
2. "0.47.2: The Calliope is now a known issue." (SCRIPT:619). On phase 2.
3. "0.47.3: Fixed the Dome. It is now temporarily fixed." (SCRIPT:766). On the TEMPORARY planks. In canon this is about the town's Dome; using it for the *Lucky* Dome is **mine**.
4. **mine**: "0.47.9: The house now always wins. The house is Brick. (Known issue.)"
5. **mine**: "0.47.9: Dice are now three-eighths of an inch over regulation."

**Madame Sum, all canon.**
- "The ATM charges a fee for the fee. It is in the bylaws." (MOTEL:365)
- "That is not in the bylaws." (GAME:2963). On the die going down a channel.
- "Joy is for the common areas. This is not a common area." (MOTEL:367). On a sheckel streak.
- "{T} is a rounding error." (GAME:2963). On death.
- "Grief is a luxury item, {T}. You will be invoiced." (GAME:2963). On a second death.

**Brick.**
- "I've got a guy. The guy is me." (GAME:2963)
- "Drain Daddies. We go deep. It's on the van, bro." (GAME:2963)
- On the boss: "Bro. If you break the Calliope, that is a separate invoice." (SCRIPT:647)
- **mine**: "Bro, it's my casino. I'm robbing myself. That's called a dividend."

**Payday.**
- SUM: "Mr. Brick's books are three-eighths of an inch over regulation." (MOTEL:366; GAME:3893, today's `J.end`)
- The card (**mine** gag) adds two lines from canon "The ATM charges a fee for the fee." (MOTEL:365):
  ```
  JOB ......................... $1,250
  ATM FEE ........................ -$10
  FEE FOR THE FEE ................ -$10
  ```
- SUM: "Balanced." (GAME:2963)
- Then SUM: "One for forty. Good day." (GAME:2963)

### 6.8 Ending

1. The payday card, with the fees.
2. Zeke and June come down. **Sum stays** at the cage window and watches. Her canon after-line is "I've reviewed this gathering. It does not balance." (GAME:2963 sum)
3. Brick: **"See it and send it!"**, then "Bro. It's time. See one, send one."
4. **`SD.sesh[11]`**: "This is a safe space." / "every one of you has an open file." / "Yours is one page, sweetie. It says 'means well'." / **"It's a shed, Brick. Your file is a shed."** (GAME:5121). It is the right last sesh. It sets up the last write-up, and the shared card's closing line, "The cabinet's a shed", answers it.
5. Brick calls Zeke a J with the burn **"WHO'S THAT J?"** (J_LINES[0], GAME:2838), the show's own title as the last burn. ZEKE, canon pool: "{T}, you're a known issue." (GAME:2963 zeke)
6. June's write-up card:
   > WRITE-UP #14 · TO: BRICK · FROM: JUNE (H.R.)
   > Incident report. Subject: the house.
   > The house is Brick. The house broke the Calliope. The house invoiced the house. Per my last email: both of you.

   The subject line is **mine**. "The house is Brick." is canon (MOTEL:31).

### 6.9 Build checklist

**Geometry:**
- The glass dome: one transparent hemisphere with low segments.
- D1: count-room walls, a sludge moat plane, TEMPORARY planks (instanced ×12, drop and reset) and chip carts (instanced ×3 on rails).
- D2: the felt grid (one plane with a cell texture), sockets ×3 (emissive decals), sludge channels ×3 (scrolling planes), the die (one box with a pip texture atlas, so it is 1 call) and gates ×4.
- D3: chip towers (instanced cylinders ×18) and the wheel (one mesh, spinning).
- D4: cage and window, ledger seesaws ×3 (beam and 2 pans each, instanced) and Perc's Book.
- D5: the ring floor, whistles (instanced ×25 with a steam-puff sprite pool), the Calliope (body, pipes, pipe-mouths ×3) and the pedal.

**Systems:**
- die tipping: grid state, a 90° tween about an edge, and a face-up lookup
- the loaded-die rule
- gate checks
- TEMPORARY planks (the drop timer exists in canon; build fresh if the game lacks one)
- the seesaw
- the whistle pattern grid
- watch time

**Enemies:** kite ×10, strider ×2, spring ×3, bellows ×2, piccolo ×3, spawn ×4, the Calliope ×1.

**Collectibles:** sheckel ×40, J ×3, page ×5.

**Lines:** about 34. All but 6 are canon.

**Draw-call estimate:** about 130, the heaviest level. Chip towers and whistles are instanced; the dome glass is 1 call.

### 6.10 Scope and what to cut first

**Scope:** the largest level, about 3–3.5 builder-days. The die puzzle and the boss are both new systems.

**Cut first:**
1. Watch time.
2. Phase 3's die-on-pedal (keep the boss as phases 1 and 2 with harder bars).
3. Ledger seesaws (static ledges, with Perc's Book opened by a switch).
4. Puzzle 2 and the loaded die (the Crown gate becomes a 6 as well).
5. The east route.

**Never cut:** the die and its pip gates, and the Calliope.

---

## 7. Totals

| Level | Sheckels | $ | J | Special ×5 | Star | Boss | Est. draws | Builder-days |
|---|---|---|---|---|---|---|---|---|
| City Hall | 32 | 320 | 3 | I VOTED (AGAIN) stickers | piccolo | Grand Organ | ~95 | 1.5–2 |
| Mort's cellar | 34 | 340 | 3 | picked Tuesdays | strider | Metronome | ~90 | 2 |
| Gas-N-Go | 36 | 360 | 3 | Vern's stars | bellows | Pump Four | ~100 | 2.5–3 |
| Spin City | 35 | 350 | 3 | Ted's lost socks | spawns | Dryer Six (mini) | ~110 | 3 |
| Gutter Lanes | 38 | 380 | 3 | rental shoes | spring | Lane Four Pinsetter (mini) | ~115 | 2.5–3 |
| Lucky Dome | 40 | 400 | 3 | pages of Brick's books | kite | Calliope | ~130 | 3–3.5 |
| **All** | **215** | **$2,150** | **18 (6 JSETs)** | **30** | | | | **~15–17** |

**Build order (recommendation, mine):**
1. The shared kit and City Hall: it is the first level a player meets and the cheapest.
2. Mort's cellar.
3. The rest in the order of play.

Each level falls back to today's 18×13 room if it is cut. Nothing else depends on it.

## 8. For Will to decide

1. **"Mind the gold."** The brief quotes it as Mort's cellar canon, and LORE-CAST.md:28 has it. VISION.md:202 says it is gone ("no gold"), and BIBLE.md:76 keeps Mort to punctuality, meat and rudeness. I followed VISION and BIBLE, so this level has no gold. The cellar's existing soul decor (jars, "floating souls") is also left out of the level.
2. **The economy.** The new paydays total $4,550 plus up to $2,150 in sheckels per first clear. Patches cost $100–200. Replays pay half.
3. **Sheckels.** They are used as instructed, as Will-canon. No earlier game text uses the word, so it is new on-screen text. I kept it to Brick and the HUD, and away from Mort: BIBLE.md:76 cut Mort's gold because it read as a caricature. Will may want to confirm that guard rail.
4. **Embers versus dollars.** The motel prices in embers (Coach's shoe rental, the casino's dice "one ember and up"). The basements pay in dollars and sheckels. I kept the canon embers line as a joke on the Lanes payday card.
5. **Coach's team** is the "Mistake Bay Minnows" in the motel (MOTEL:392) and the "Tiny Tornadoes" in the game's canon pool bit (GAME:2963). Pick one. I used the Minnows line only.
6. **Lil Cache's pronoun.** Will's rule is "it", but Oops canon says "she" (LORE:41, 97, 199). I use "it" everywhere.
7. **Seshes 2 and 10 mention the goose** (retired, BIBLE:175). I avoided both.
8. **Brick's "such a Z" burn** (GAME:2963 brick) is not used, pending Will.
9. **Gary has one sentence per episode.** I gave him none in the basements; he is stage directions only (holding the light). If a basement counts as an episode, Will may want one Gary sentence somewhere. The best candidate is his canon Episode 3 sentence "It plays itself." (SCRIPT:673), said as the Calliope falls in the Lucky Dome, with Gary at the top of the stairs holding the light.
10. **Kevin.** "Kevin on the roller since Tuesday" (MOTEL:28) could be a person or a hot dog. I kept him out of the Gas-N-Go roller bridge.
