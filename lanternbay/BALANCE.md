# Balance: the patch, and the data after it

## Patch 4: four outliers

The run after Patch 3 had The Elder winning 20% of matches and Lil Bottie, Corbin and Old Thornback 72% each. The Elder was under par on all three numbers.

| Fighter | Change | Quick check after (`node test/one.js <id> 2`: 82 matches against everyone, CPU level 4) |
|---|---|---|
| THE ELDER | power .98 to 1.02, speed .9 to .92, health 98 to 102 | 34% before (41 matches), 50% after |
| LIL BOTTIE | power 1.08 to 1.04, health 106 to 104 | 52% |
| CORBIN | power .96 to .94, speed 1.04 to 1.02 | 56% |
| OLD THORNBACK | power 1.06 to .98, health 106 to 100 | 72% after a first, smaller cut; 51% after this one |

82 matches is good to about ±11 points, so these say "no longer an outlier", not an exact rate. The full table below is from before this patch; a full run (`node test/balance.js 60 4`) was not redone.

## Patch 3: long weapons

The long weapons (Will, Erin, Gas Guy, Nexx, The Oracle, Bobby Screwdriver, Brick, Lil Cache, Vern) out-reached everything by a lot. A thrust reached 41 units against a fist's 26, and nothing made you pay for being inside it. The CPU never noticed, because it does not play spacing (they won 48% in Patch 2's data), but a person would poke from the tip all day.

| Change | What it does |
|---|---|
| Reach 1.28 to 1.22 of a sword | A thrust now reaches about 39, not 41. |
| **The tip and the shaft** | A long weapon hit from closer than 42% of its reach is the shaft: 86% damage, and if it is blocked the attacker recovers a little later (the blocker is free 0.05s sooner). A hit from past 78% of its reach is the tip: 112% damage and a gold spark. Kicks, specials and supers are not affected. |
| A long swing that misses recovers 0.07s slower | Whiffing a poke now costs something. |
| The CPU steps back out to the tip with a long weapon | At level 2 and up, inside half its reach, it backs off, kicks or throws instead of swinging the shaft. |

**Measured** (60 matches a fighter, 1,260 matches, CPU level 4, hazards off, the 31 stages in rotation): long weapons average **44.8%** wins (48.4% in Patch 2). Other classes: fist 62.2, short 56.1, heavy 51.0, sword 46.0. At 60 a fighter a class average is good to about ±4 points, so long is now a little under even or at it. A first try (reach 1.2, shaft 78%, tip 110%, no CPU spacing) took long weapons to 42.4% and was softened. `balance.json` holds this run's full table. Not measured: how it feels to a person, which is the point of the change.

---

## Patch 2 (with the ring-out change and gilded Kael)

**Measured with 4,200 matches** (200 a fighter, CPU level 4 against itself, hazards and replays off), so a win rate is good to about plus or minus 7 points. Two smaller runs of 60 a fighter were also made between the steps; they swung by as much as 27 points for fighters nobody had touched, so they were used only to spot the ends, not to tune.

**The rule change:** a hit must still be carrying you outward hard to put you over an open edge; otherwise you teeter. Ring outs per round across the roster went from 0.074 to 0.050.

| Change | Why (win rate at 60 a fighter, before) |
|---|---|
| THE ALGORITHM: power 1.08 to 1.0, health 110 to 104 | 73%, the highest. |
| DESMOND: power 0.92 to 0.88 | 67%. |
| MORT THE ORACLE: power 1.06 to 1.0 | went to 75% once ring outs got harder. |
| BIG MERV: power 1.16 to 1.1 | went to 72% the same way. |
| OFFICER TODD: power 1.08 to 1.14, health 106 to 110 | 30%, the lowest. |
| LOUIE: power 1.1 to 1.14, health 100 to 108 | 33%, and still pushed off more than anyone. |
| LIL CACHE: power 1.02 to 1.06 | 33%. |
| TRISH: power 1.04 to 1.08 | 35%. |
| RUBY: power 1.05 to 1.1 · BYRON PAINS: 0.96 to 1.0 · GAS GUY and VERN: 1.0 to 1.04 | the low end after the ring-out change. |

**After (200 a fighter):** every fighter between 35% and 67%. Top: Big Merv 67, Desmond 66, Brick 66, Old Thornback 65. Bottom: Ruby 36, Vern 36, Saphhy 38, Nexx 38. The Algorithm 62, Todd 42, Louie 42. Kael (who now gilds) 49. `balance.json` holds the full table for this run.

Gilded Kael is not a separate entry: the CPU plays Kael, gilds when it supers, and his record counts as Kael's.

---

## Patch 1

**What this is.** Two sets of 1,260 matches played by the CPU against itself (level 4 of 5, both sides the same, 60 matches a fighter, stage hazards and replays off), by `test/balance.js`: one before a small balance patch and one after it. The first set, and everything written about it, is kept below under "Before the patch".

**What it is not.** It is the CPU's play, not a person's. At 60 matches each, a win rate is good to about plus or minus 13 points, so anything between roughly 37% and 63% cannot be told from even, and a fighter can move ten points between two runs with nothing changed.

## What was changed

Only the fighters at the two ends, and one rule.

| Change | Why |
|---|---|
| Small fighters pay two fifths of the reach their size costs, not all of it | Reach is move reach times weapon class times body size. Ruby (0.64), Saphhy (0.56) and Louie (0.86) could not land enough to win. Everyone under full size gets this, so Beef and Pappy gain a little too. |
| LOUIE: power 0.95 to 1.1, health 92 to 100 | 13%, the lowest on the roster, and a main character. |
| RUBY: power 0.92 to 1.05, health 92 to 100 | 18%. |
| SAPHHY: power 0.94 to 1.05, health 92 to 100 | 25%. |
| BEN GVIR: power 1.05 to 1.12 | 32%, and took the most damage of anyone. |
| OFFICER TODD: power 0.98 to 1.08, health 100 to 106 | 25%. |
| OLD THORNBACK: power 1.16 to 1.06, health 118 to 106 | 75%, the highest. |
| DESMOND: power 1 to 0.92, health 100 to 94 | 73%. |
| BRICK: power 1.05 to 1 | 70%. |
| CORBIN: power 1 to 0.96 | 68%. |
| KAEL BRENNICK: power 1.1 to 1.06 | 68%. |

Nobody's moves, speed or specials were touched.

## What it did

- **The spread went from 13%-75% to 30%-73%.** 33 of 42 now sit inside the band that cannot be told from even (29 before).
- **The small fighters went from 34% to 46% on average.** Louie 13% to 33%, Ruby 18% to 38%, Saphhy 25% to 48%. The damage they deal per round rose from about 58 to about 68-74.
- **The top came down.** Thornback 75% to 63%, Desmond 73% to 67%, Brick 70% to 63%, Corbin 68% to 62%, Kael 68% to 52%.
- **Gvir is fixed (32% to 52%). Todd is not clearly fixed** (25% to 30% in this run, 42% in the run between the two passes). He is inside the noise of 37% but only just.
- **Still worth a look:** THE ALGORITHM is top at 73% and was not touched (65% before; this may be noise, or it may be real now that the others came down). LOUIE at 33% is still the lowest of the main cast. LIL CACHE fell to 33% with nothing about him changed, which is what the noise looks like.
- **Big fighters still win more** (63% on average for the five over 1.1 size). That is reach again, from the other side, and it was left alone.
- Vexa is not in the table. She is a boss with boss numbers.

## Every fighter, after the patch

Sorted by match win rate now. Bold numbers were changed.

| # | Fighter | Win now | Win before | Rounds | Dmg dealt / round | Dmg taken / round | pow | hp | weapon | size |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | THE ALGORITHM | 73% | 65% | 63% | 80.3 | 72.8 | 1.08 | 110 | heavy | 1.16 |
| 2 | DESMOND | 67% | 73% | 62% | 80.9 | 74.3 | **0.92** (was 1) | **94** (was 100) | short | 1 |
| 3 | OLD THORNBACK | 63% | 75% | 59% | 80.9 | 72.6 | **1.06** (was 1.16) | **106** (was 118) | fist | 1.26 |
| 4 | BRICK | 63% | 70% | 58% | 70.4 | 70.3 | **1** (was 1.05) | 106 | long | 1 |
| 5 | CORBIN | 62% | 68% | 58% | 82.3 | 70.7 | **0.96** (was 1) | 100 | short | 1 |
| 6 | MORT THE ORACLE | 62% | 60% | 55% | 79.8 | 72.3 | 1.06 | 100 | heavy | 1.08 |
| 7 | KYRON STRAINS | 62% | 47% | 59% | 78.1 | 70.1 | 1 | 102 | heavy | 1.12 |
| 8 | THE FEED | 62% | 67% | 60% | 80.0 | 72.0 | 1.06 | 108 | sword | 1.12 |
| 9 | EDRIC SORREL | 60% | 55% | 56% | 77.0 | 73.4 | 1.06 | 102 | heavy | 1 |
| 10 | VOLT | 58% | 58% | 53% | 72.3 | 74.2 | 1.02 | 98 | heavy | 1 |
| 11 | BOBBY RATCHET | 58% | 50% | 55% | 77.8 | 73.3 | 1 | 100 | sword | 1 |
| 12 | BIG MERV | 57% | 65% | 56% | 77.0 | 76.6 | 1.16 | 120 | fist | 1.3 |
| 13 | PAPPY | 57% | 53% | 53% | 70.5 | 69.7 | 1 | 98 | heavy | 0.88 |
| 14 | WILL | 55% | 62% | 52% | 77.4 | 69.8 | 1 | 100 | long | 1 |
| 15 | MARCUS | 53% | 53% | 52% | 75.8 | 70.0 | 1.05 | 104 | heavy | 1 |
| 16 | LIL BOTTIE | 53% | 62% | 52% | 80.4 | 75.0 | 1.08 | 106 | short | 1 |
| 17 | MAYOR GLENN | 53% | 47% | 54% | 82.7 | 74.1 | 1.06 | 100 | heavy | 0.84 |
| 18 | MAMA | 52% | 62% | 51% | 77.5 | 74.2 | 1.02 | 102 | heavy | 1 |
| 19 | DEREK | 52% | 53% | 50% | 73.2 | 75.2 | 1.04 | 106 | sword | 1 |
| 20 | BEN GVIR | 52% | 32% | 51% | 74.5 | 78.5 | **1.12** (was 1.05) | 108 | sword | 1 |
| 21 | THE ELDER | 52% | 53% | 50% | 75.7 | 73.9 | 0.98 | 98 | sword | 1 |
| 22 | KAEL BRENNICK | 52% | 68% | 52% | 77.2 | 74.2 | **1.06** (was 1.1) | 104 | heavy | 1 |
| 23 | SAPHHY | 48% | 25% | 50% | 75.0 | 76.0 | **1.05** (was 0.94) | **100** (was 92) | short | 0.56 |
| 24 | ERIN | 47% | 42% | 48% | 72.2 | 69.4 | 0.96 | 98 | long | 1 |
| 25 | NEXX | 47% | 45% | 47% | 73.2 | 74.9 | 0.98 | 96 | long | 1 |
| 26 | JUNE | 47% | 52% | 50% | 74.8 | 76.4 | 1.02 | 100 | sword | 1 |
| 27 | BEEF | 47% | 48% | 48% | 74.0 | 75.2 | 1.08 | 104 | short | 0.84 |
| 28 | GAS GUY | 45% | 47% | 45% | 67.5 | 74.2 | 1 | 100 | long | 1 |
| 29 | GARY | 45% | 45% | 44% | 70.4 | 80.5 | 1.08 | 110 | heavy | 1.1 |
| 30 | RANGER | 43% | 42% | 45% | 75.4 | 80.6 | 1.06 | 106 | heavy | 1 |
| 31 | ZEKE | 43% | 45% | 46% | 73.9 | 74.0 | 1 | 100 | sword | 1.04 |
| 32 | THE ORACLE | 42% | 55% | 43% | 75.1 | 77.9 | 1.04 | 100 | long | 1.08 |
| 33 | BOBBY SCREWDRIVER | 42% | 40% | 46% | 75.2 | 76.3 | 1 | 100 | long | 1 |
| 34 | BYRON PAINS | 42% | 38% | 48% | 70.1 | 70.2 | 0.96 | 100 | sword | 1.06 |
| 35 | VERN | 42% | 42% | 44% | 70.4 | 76.2 | 1 | 100 | long | 1 |
| 36 | RUBY | 38% | 18% | 40% | 71.3 | 81.0 | **1.05** (was 0.92) | **100** (was 92) | short | 0.64 |
| 37 | HANK | 38% | 43% | 43% | 70.3 | 80.4 | 1.08 | 108 | heavy | 1 |
| 38 | KING BIBI | 37% | 48% | 42% | 69.4 | 82.0 | 1.08 | 104 | sword | 1 |
| 39 | TRISH | 35% | 43% | 42% | 74.2 | 81.0 | 1.04 | 102 | heavy | 1 |
| 40 | LOUIE | 33% | 13% | 40% | 69.8 | 78.0 | **1.1** (was 0.95) | **100** (was 92) | fist | 0.86 |
| 41 | LIL CACHE | 33% | 45% | 42% | 74.6 | 77.7 | 1.02 | 100 | long | 1 |
| 42 | OFFICER TODD | 30% | 25% | 39% | 71.5 | 80.8 | **1.08** (was 0.98) | **106** (was 100) | sword | 0.96 |

# Before the patch

The first look, exactly as it was written. Its numbers are the "before" column above.


**What this is.** 1260 matches played by the CPU against itself, both sides on the same level (4 of 5, MEAN), headless, by `test/balance.js`. Every fighter played 60 matches against random opponents: half on The Hearth (walls all round, so nobody can be rung out) and half spread across all twenty arenas. Best of three rounds, 60 second clock.

**What it is not.** It is the CPU's play, not a person's. The CPU does not use a small fast fighter's speed, does not zone with a long weapon, and uses every fighter's specials the same way. So this shows which fighters the *numbers and reach* favour, and it will be wrong about anyone whose strength is in how a person plays them.

**How sure.** At 60 matches each, a win rate is good to about plus or minus 13 points (two standard errors). Anything between roughly 37% and 63% is not distinguishable from even.

**Nothing was changed at the time.** This was a look, not a patch.

## What stands out

- **The spread is 13% to 75%.** 29 of 42 sit inside the band that cannot be told from even.
- **Top, clearly above even:** OLD THORNBACK (75%), DESMOND (73%), BRICK (70%), CORBIN (68%), KAEL BRENNICK (68%), THE FEED (67%), THE ALGORITHM and BIG MERV (65%). Thornback and Merv have the most health and power and the biggest bodies, and reach scales with body size. Nobody is above 80%, so nothing here is absurd.
- **Bottom, clearly below even:** LOUIE (13%), RUBY (18%), SAPHHY (25%), OFFICER TODD (25%), BEN GVIR (32%).
- **Size is the biggest single factor.** See the size table: the small fighters average far lower than everyone else. Reach is move reach times weapon class times body size, so Ruby (0.64), Saphhy (0.56) and Louie (0.86, fists) have to be nearly touching to hit, and they also have the least health (92). Their speed is meant to pay for that and the CPU does not use it.
- **Louie is the one to look at first.** 13% is the lowest on the roster by a clear margin and he is a main character. He has the shortest weapon class (fists), a small body, the lowest health and below-average power; the only thing he has is speed 1.2. If a person playing him also loses most of the time, he needs reach or health. This was left alone because the instruction was data only and because a dog that loses to the CPU's style is not proof he loses to people.
- **Gvir and Todd are a pair and both are low** (32% and 25%), with the two highest damage-taken figures on the roster (87 and 83 a round). Both carry a short baton in the sword class with ordinary stats. Worth a look after Louie.
- **Byron Pains is now below even** (38%), after the two cuts. He is no longer the problem he was.
- **The Oracle (David) and Mort are fine** (55% and 60%).
- **Walls matter for a few.** MAMA wins 49% walled and 83% open; MORT 51% and 79%; THE ELDER 63% and 29%; BIG MERV 76% and 48%. Fighters with big pushes do better where there is an edge; slow heavy ones do worse.
- **Matches last 47 to 62 seconds** for a best of three, about 20 seconds a round.

## By weapon class

| Weapon class | Fighters | Average win | Avg damage dealt / round | Avg damage taken / round |
|---|---|---|---|---|
| heavy | 14 | 53% | 76.2 | 74.6 |
| fist | 3 | 51% | 72.9 | 74.0 |
| long | 9 | 50% | 73.0 | 72.3 |
| short | 6 | 49% | 71.5 | 72.4 |
| sword | 10 | 46% | 73.6 | 75.7 |

## By size

| Size | Fighters | Average win | Avg damage dealt / round | Avg damage taken / round |
|---|---|---|---|---|
| big (over 1.1) | 5 | 64% | 79.0 | 72.3 |
| normal | 31 | 51% | 74.9 | 74.1 |
| small (under 0.9) | 6 | 34% | 65.0 | 75.3 |

## Every fighter

Sorted by match win rate. "Rounds" is the share of rounds won. "Walled" and "Open" are match win rates on arenas with walls all round and on the rest. Damage figures are per round.

| # | Fighter | Win | Rounds | Walled | Open | Dmg dealt / round | Dmg taken / round | Ring outs for / against (per round) | Supers / match | Match length | pow | spd | hp | weapon | size |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | OLD THORNBACK |  75% |  65% |  76% |  74% |  80.5 |  69.0 | 0.12 / 0.09 | 1.5 | 53s | 1.16 | 0.82 | 118 | fist | 1.26 |
| 2 | DESMOND |  73% |  66% |  79% |  62% |  82.4 |  72.1 | 0.08 / 0.06 | 2.1 | 56s | 1 | 1.06 | 100 | short | 1 |
| 3 | BRICK |  70% |  62% |  70% |  70% |  72.7 |  66.4 | 0.17 / 0.09 | 1.4 | 55s | 1.05 | 1 | 106 | long | 1 |
| 4 | CORBIN |  68% |  66% |  70% |  65% |  83.1 |  67.6 | 0.06 / 0.03 | 1.6 | 54s | 1 | 1.04 | 100 | short | 1 |
| 5 | KAEL BRENNICK |  68% |  59% |  76% |  50% |  82.6 |  70.8 | 0.06 / 0.08 | 1.5 | 57s | 1.1 | 1.02 | 104 | heavy | 1 |
| 6 | THE FEED |  67% |  63% |  68% |  63% |  80.3 |  67.6 | 0.10 / 0.06 | 1.4 | 55s | 1.06 | 0.96 | 108 | sword | 1.12 |
| 7 | THE ALGORITHM |  65% |  61% |  74% |  52% |  78.3 |  72.9 | 0.09 / 0.12 | 1.3 | 51s | 1.08 | 0.94 | 110 | heavy | 1.16 |
| 8 | BIG MERV |  65% |  61% |  76% |  48% |  81.6 |  76.9 | 0.06 / 0.10 | 1.4 | 53s | 1.16 | 0.8 | 120 | fist | 1.3 |
| 9 | WILL |  62% |  55% |  60% |  65% |  75.4 |  72.0 | 0.10 / 0.02 | 1.6 | 62s | 1 | 1 | 100 | long | 1 |
| 10 | LIL BOTTIE |  62% |  56% |  61% |  64% |  76.1 |  68.5 | 0.11 / 0.13 | 1.5 | 51s | 1.08 | 0.92 | 106 | short | 1 |
| 11 | MAMA |  62% |  59% |  49% |  83% |  76.6 |  72.1 | 0.10 / 0.05 | 1.3 | 51s | 1.02 | 1 | 102 | heavy | 1 |
| 12 | MORT THE ORACLE |  60% |  58% |  51% |  79% |  78.7 |  66.3 | 0.07 / 0.05 | 1.4 | 50s | 1.06 | 0.98 | 100 | heavy | 1.08 |
| 13 | VOLT |  58% |  53% |  62% |  54% |  77.4 |  70.2 | 0.08 / 0.06 | 1.6 | 55s | 1.02 | 1.04 | 98 | heavy | 1 |
| 14 | THE ORACLE |  55% |  54% |  59% |  48% |  76.2 |  72.1 | 0.06 / 0.09 | 1.4 | 61s | 1.04 | 0.96 | 100 | long | 1.08 |
| 15 | EDRIC SORREL |  55% |  53% |  56% |  54% |  79.2 |  72.4 | 0.05 / 0.08 | 1.3 | 53s | 1.06 | 1 | 102 | heavy | 1 |
| 16 | MARCUS |  53% |  51% |  47% |  64% |  80.3 |  75.3 | 0.03 / 0.08 | 1.5 | 54s | 1.05 | 1.02 | 104 | heavy | 1 |
| 17 | DEREK |  53% |  52% |  51% |  57% |  73.9 |  75.6 | 0.08 / 0.07 | 1.4 | 53s | 1.04 | 0.98 | 106 | sword | 1 |
| 18 | THE ELDER |  53% |  53% |  63% |  29% |  74.9 |  73.6 | 0.07 / 0.05 | 1.6 | 56s | 0.98 | 0.9 | 98 | sword | 1 |
| 19 | PAPPY |  53% |  50% |  63% |  35% |  69.9 |  71.5 | 0.08 / 0.08 | 1.3 | 51s | 1 | 0.88 | 98 | heavy | 0.88 |
| 20 | JUNE |  52% |  52% |  49% |  57% |  77.8 |  74.0 | 0.05 / 0.07 | 1.5 | 54s | 1.02 | 1.02 | 100 | sword | 1 |
| 21 | BOBBY RATCHET |  50% |  52% |  49% |  52% |  74.5 |  68.6 | 0.07 / 0.10 | 1.4 | 57s | 1 | 1 | 100 | sword | 1 |
| 22 | KING BIBI |  48% |  49% |  51% |  41% |  76.3 |  79.9 | 0.05 / 0.07 | 1.5 | 56s | 1.08 | 0.94 | 104 | sword | 1 |
| 23 | BEEF |  48% |  47% |  46% |  53% |  70.2 |  72.9 | 0.07 / 0.09 | 1.5 | 55s | 1.08 | 1.04 | 104 | short | 0.84 |
| 24 | GAS GUY |  47% |  47% |  43% |  55% |  70.3 |  73.3 | 0.11 / 0.07 | 1.4 | 56s | 1 | 0.98 | 100 | long | 1 |
| 25 | MAYOR GLENN |  47% |  48% |  46% |  47% |  75.8 |  77.9 | 0.04 / 0.06 | 1.5 | 54s | 1.06 | 0.98 | 100 | heavy | 0.84 |
| 26 | KYRON STRAINS |  47% |  48% |  43% |  55% |  74.6 |  75.2 | 0.10 / 0.07 | 1.4 | 55s | 1 | 0.94 | 102 | heavy | 1.12 |
| 27 | NEXX |  45% |  47% |  46% |  43% |  66.4 |  72.5 | 0.09 / 0.11 | 1.2 | 52s | 0.98 | 1.05 | 96 | long | 1 |
| 28 | ZEKE |  45% |  48% |  40% |  56% |  74.2 |  74.0 | 0.12 / 0.05 | 1.4 | 53s | 1 | 1 | 100 | sword | 1.04 |
| 29 | GARY |  45% |  47% |  46% |  42% |  72.7 |  80.5 | 0.06 / 0.08 | 1.2 | 50s | 1.08 | 0.92 | 110 | heavy | 1.1 |
| 30 | LIL CACHE |  45% |  49% |  44% |  47% |  74.2 |  73.5 | 0.05 / 0.05 | 1.4 | 50s | 1.02 | 1 | 100 | long | 1 |
| 31 | TRISH |  43% |  46% |  39% |  56% |  75.3 |  78.7 | 0.05 / 0.03 | 1.7 | 51s | 1.04 | 1 | 102 | heavy | 1 |
| 32 | HANK |  43% |  49% |  35% |  60% |  71.9 |  79.6 | 0.09 / 0.09 | 1.4 | 57s | 1.08 | 0.94 | 108 | heavy | 1 |
| 33 | ERIN |  42% |  44% |  36% |  52% |  75.7 |  75.1 | 0.05 / 0.05 | 1.5 | 57s | 0.96 | 1.06 | 98 | long | 1 |
| 34 | RANGER |  42% |  43% |  49% |  30% |  73.2 |  81.3 | 0.05 / 0.09 | 1.3 | 51s | 1.06 | 0.96 | 106 | heavy | 1 |
| 35 | VERN |  42% |  45% |  44% |  37% |  74.7 |  72.5 | 0.05 / 0.10 | 1.4 | 54s | 1 | 0.98 | 100 | long | 1 |
| 36 | BOBBY SCREWDRIVER |  40% |  43% |  38% |  43% |  71.0 |  73.5 | 0.10 / 0.07 | 1.2 | 53s | 1 | 1 | 100 | long | 1 |
| 37 | BYRON PAINS |  38% |  44% |  35% |  45% |  68.7 |  73.5 | 0.09 / 0.08 | 1.4 | 56s | 0.96 | 0.94 | 100 | sword | 1.06 |
| 38 | BEN GVIR |  32% |  40% |  28% |  38% |  68.9 |  87.3 | 0.08 / 0.05 | 1.4 | 55s | 1.05 | 0.94 | 108 | sword | 1 |
| 39 | OFFICER TODD |  25% |  34% |  20% |  35% |  66.2 |  82.8 | 0.05 / 0.06 | 1.4 | 55s | 0.98 | 1 | 100 | sword | 0.96 |
| 40 | SAPHHY |  25% |  31% |  30% |  17% |  58.6 |  75.8 | 0.06 / 0.10 | 1.3 | 53s | 0.94 | 1.1 | 92 | short | 0.56 |
| 41 | RUBY |  18% |  26% |  19% |  17% |  58.6 |  77.7 | 0.06 / 0.09 | 1.1 | 52s | 0.92 | 1.12 | 92 | short | 0.64 |
| 42 | LOUIE |  13% |  22% |   9% |  19% |  56.8 |  76.3 | 0.05 / 0.14 | 1.2 | 47s | 0.95 | 1.2 | 92 | fist | 0.86 |

## Run it again

`node test/balance.js 60 4` (matches per fighter, CPU level). About ten minutes. It writes `balance.json` beside this file and prints the table. The pairings use a fixed seed; the fights themselves do not, so the numbers move a few points between runs.
