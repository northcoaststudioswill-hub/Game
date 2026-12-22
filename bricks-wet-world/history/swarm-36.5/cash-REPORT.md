# 36.5 currency: sheckels everywhere (one currency, town and basement)

Will: "shekels should just be the money around the whole game. The ones outside and inside, so we don't have an extra currency, you know?"
Ruling: "sheckels" is fine (the real currency of Israel, not a stereotype). The game's spelling stays **sheckel / sheckels**.

- `patch.py`: `python3 patch.py S/work31.html out.html`. It makes 125 edits: 123 exact replacements, each asserted once, and 2 counted regex sweeps (36 HUD writes and 30 price labels, both asserted). At the end it asserts that no `'$'+` concatenation is left.
- `patch_jobtext.py` (optional, for the merger): the four job-progress strings I left alone because they are in the jobs agent's regions. See "Merge notes".
- Work files: `work.html` (the patched page), `game.html` (test page from my copy of `mkgame.py`), `mod_check.mjs`, and the tests in `t/`.
- Nothing draws from `Math.random`. The new town code (the coin texture, geometry and material, plus `coinPaint`/`coinText`) uses only canvas drawing and geometry, so the seeded town is unchanged (audit and roadprops below are identical).

## The format I chose (**mine**)
One function, `function moneyTxt(n,f)`. It is top level, right after `Math.random=_MR;`. The name is exactly `moneyTxt`, so the jobs agent's `typeof moneyTxt==='function'?moneyTxt(n):'$'+n` works.

| call | output | used for |
|---|---|---|
| `moneyTxt(n)` | `10 sheckels`, `1 sheckel`, `1,250 sheckels`, `−20 sheckels` | sentences, banners, prompts, shop and fix prices, phone rows, pause, ticker. Callers add `.toUpperCase()` in all-caps titles. |
| `moneyTxt(n,'n')` | `1,250` | spots where a coin is already drawn: the HUD counter (CSS coin), canvas `coinText`, and "120 of 4,920 sheckels" totals |
| `moneyTxt(n,'h')` | coin glyph + `1,250` (HTML: `<i class="shk" role="img" aria-label="sheckels">`) | the payday card rows and total, Mort's minutes row, the Dome fee rows, the map area label "◉180 LEFT", the Knockout stake buttons |

- **The glyph is the basement sheckel itself.** The coin texture becomes a data URL in the CSS variable `--shk`, used by `#cash::before` and `.shk`. A gold radial gradient is the fallback. HUD, cards, the basement HUD and the 3D pickups all show the same coin: gold with the blue Drain Daddies drop.
- On canvases, `coinText(ctx,txt,x,y)` draws the same coin, then the number, laid out as one unit under the context's textAlign and textBaseline.
- The HUD amount colour is now amber `#a8650a` (it was dollar green `#2c8a43`). The payday TOTAL stays green, because the Mort and Dome hooks find it by that colour.
- **HUD guard:** the `#cash` element's `textContent` setter is wrapped. Any write that has a number in it, whether old `'$'+money`, `'120 sheckels'` or a merged patch, displays as coin + `moneyTxt(n,'n')`. A missed or merged write can't put "$" back in the HUD.
- Mobile: the counter is the same width as "$120" was. iPhone 13 portrait (390 px) with 12,450 sheckels: see `shots/m3P_hud.jpg`.
- **Values do not change (mine).** A town coin is still worth 10, a basement coin 10, and every price, pay and fee is the same number. Only the unit changed.

## 1. Pickups (town CASH, 492 at start)
- `billTex`, `billGeo` and `billMat` are gone. `CASHI` now instances `coinGeo` + `coinMat`. That is the basement coin exactly: a 0.42 m cylinder, the same canvas texture, `MeshStandardMaterial` metalness .55 / roughness .32 / emissive `#7a5208` .45. It is still one InstancedMesh, one draw call, as before.
- `kit()` now reuses them (`KIT.shTex=coinTex;KIT.shGeo=coinGeo;KIT.shMat=coinMat`). Town and basement share one texture, one geometry and one material.
- **Mine:** town coins are scaled 1.2× in `cash()`, because the town camera sits further back. The pickup sparkle is gold `#ffd23d` (it was bill green).
- Ids (`Math.round(x*2)_…`), the pickup radius, `w.got`, `XT.bonus`, saves (`cash:[ids]`), the magnet, the snake, the plunger pull, tree, crate and spawn coins, and glints are all untouched.
- **RED BILLS → RED SHECKELS (mine):** the 8 red pickups on the water tower are red coins now. They use `coinGeo` ×1.6, and `redMat` is the sheckel texture tinted red. Same timer and same pay (80, then 20).
  - Sign: "RED SHECKELS / POUND IT · 8 RED COINS · 75 SECONDS".
  - Banner and HUD: "RED SHECKELS · n/8".

## 2. Basement and payday
- A basement payday **already** added to the same `money`. Coins add +10 on pickup (`money+=10`), and `payNow` adds `CEL.pay`. I checked it in the test below: money rises by exactly the payday.
- Payday card: JOB `◉450`, SHECKELS `n × ◉10 = ◉n0`, TOTAL `◉460`.
- Mort's MINUTES BOUGHT row: `n × ◉10 = −◉n0`. The Dome's ATM FEE and FEE FOR THE FEE rows: `−◉10`. The totals are written with `innerHTML=moneyTxt(…,'h')`.
- RETRIEVAL banner: "RETRIEVAL · −20 SHECKELS".
- The basement HUD keeps "SHECKELS n/N" (framework, untouched). It reads as the same currency, and its coin icon is now round (CSS `#blvHud img{border-radius:50%}`, no framework edit).

## 3. Every changed string, grouped
Below, "→ moneyTxt" means the amount now prints as "N sheckels" (or the coin form where noted).

**HUD and help**
- `<b id="cash">$0</b>` → `0` (coin from CSS). 36 counted `$('cash').textContent='$'+money` writes, plus `cashTxt`, `cashSet` and `insCash` → `moneyTxt(money,'n')`.
- Controls: "…or reels in cash" → "…or reels in sheckels" (help panel, pad map, touch tip "No ledge? It reels in sheckels.").
- Intro: "Earn cash with jobs…" → "Earn sheckels with jobs…".
- Tutorial: "Cash on the ground" → "Sheckels on the ground". "Grab 3 bills…" (×3) → "Grab 3 sheckel coins…".
- Tutorial text "pay Gary to dig a section ($60)" (×2) → moneyTxt(60).

**Zeke's updates (van menu)**
- "Zeke's updates · $N" → moneyTxt.
- Prices → moneyTxt.
- "Cash magnet" / "Bills near Brick fly to him." → "Sheckel magnet" / "Sheckels near Brick fly to him."
- "…pulls in cash from further off." → "…pulls in sheckels from further off."

**Pause and save**
- Pause subtitle "PAUSED · time · $N" → moneyTxt.
- Pause chips money → moneyTxt. Supply runs "· $90" → moneyTxt.
- Save-slot line "· $N" → moneyTxt.
- Finale stats "$N of $4920" → "N of 4,920 sheckels".

**River dig**
- Prompt "Pay Gary to dig this section · $c" → moneyTxt.
- **"NOT ENOUGH CASH" → "NOT ENOUGH SHECKELS"**, "Digging this section costs $c." → moneyTxt.

**Service calls, supply runs, rides, events, orders, mini jobs, day close-out**
- Banners and rows "+$N", "· $N", "$N and dropping": all → moneyTxt. That covers CALL DONE, callRep, burst-pipe row, Run rows, the run-arrival banner, RIDE GIVEN, the ride-ask banner "… close by. 15 sheckels.", YOU WERE THERE, ALL ORDERS DONE, ORDER DONE, DISPATCH, MINI JOB DONE, the mini-job map entry, the phone rows (mini jobs, burst pipe, ride), DAB RUN OVER, "SOLD · +N SHECKELS", the dab prompt "SOLD n · N sheckels", the DRAIN DADDIES CLOSE OUT banner, and the breaking line "Drain Daddies made N sheckels today."
- Work order: "Pick up $N in bills" → "Pick up N sheckels".
- Old one-room JOB DONE banner (motel rooms) → moneyTxt.

**Ticker (Channel Six)**
- "SWEAR JAR: $250 A SWEAR" → "SWEAR JAR: 250 SHECKELS A SWEAR" (a game joke; canon is five dollars a swear in the README; only the money word changed).
- "BRICK: $N EARNED" → "BRICK: N SHECKELS EARNED".

**Outdoor finds, banners**
- WHO'S THAT J? "+$100".
- LEAK FIXED "+$50".
- GLENN SIGNS "+$2 each".
- EVERY FLYER IS DOWN "+$100".
- CAUGHT "+$20".
- THE ST. DOME BELL "+$10".
- HISTORY "+$50".
- LOT CLEANED "+$15".
- Puddle and litter "+$2"/"+$1" and prompts "· $2"/"· $1".
- BAYWALK CLEAN "+$20".
- Vern's receipts "+$N", "n × $15 = $N".
- Springs "+$200".
- All → moneyTxt.

**Map, totals**
- Area label "$N LEFT" → "◉N LEFT".
- District card "g of n bills" → "120 of 400 sheckels" (value, not a coin count).
- Totals chip "Bills: $a of $b" → "Sheckels found: a of b".
- Totals line "FOUND · $a OF $b ON THE GROUND" → "FOUND · a OF b SHECKELS ON THE GROUND".

**Shops and fixes inside buildings (counted sweep, 30)**
- Every `'… · $N'` label → `'… · '+moneyTxt(N)`. The full list:
  - Pay your dues, mall pretzel, leaky sink, hot dog, slushie, special, do a load, washer four, round, beer tap, jukebox, pre-roll, humidifier, candle, holy water font, slot, big slot, roulette pump, bowl a frame ×2, ball return, scratch ticket, fountain coin, pie, soap, claw machine.
  - Squeegee and litter (2).
  - Mort's "Buy a minute" (2).
- Plus the generic fix label "Fix X · $N" → moneyTxt.

**Knockout (phone)**
- "YOU HAVE $N · UP $N / DOWN $N" → "YOU HAVE N SHECKELS · UP N".
- Stake buttons "$10…$100" → coin + number.
- "PAID $N" / "LOST $N" (row and canvas) → "PAID N SHECKELS" / "LOST N SHECKELS".
- "$N ON X" → "N SHECKELS ON X". "YOUR BET: $N ON X" → "YOUR BET: N SHECKELS ON X".
- Stakes back "$N back." → moneyTxt.
- Rules line "$20 AT 2.50 PAYS $50" → "20 SHECKELS AT 2.50 PAYS 50".

**Debug panel**
- "+$100" → "+100 sheckels".

**Basement levels**
- Payday card, Mort's row, Dome fee rows and totals (coin form). RETRIEVAL banner.
- Mort: plate "MINUTES · $10" → "MINUTES · ◉10" (canvas coin). Banner "ONE MINUTE · −$10" → "ONE MINUTE · −10 SHECKELS" (system banner, not Mort). The builder's comment is updated.
- Town Mort's Wheel stand sign "MINUTES / $10 EACH" → "MINUTES / ◉10 EACH" (canvas coin, no money word).
- Vern's Pump Four display "$4.47 / $8.94 / $13.41 / $x.xx" → numbers only "4.47…". The pump shows a reading, with no sign (**mine**).
- Dome, Brick's Books ledger page "$1,250 $40 … $1,230" → "1,250 40 … 1,230", numbers only (**mine**).

**Game lines with an amount (spoken). Only the money word changed. All are game lines, none found in canon:**
| was | now |
|---|---|
| "Copy filed. Five bucks. Drain Daddies bills by the head, bro." | "Copy filed. Five sheckels. …" |
| "Fixed. That'll be twenty bucks and a good review." | "…twenty sheckels…" |
| "Found $n in a jacket. Finders keepers, bro." | "Found n sheckels in a jacket. …" |
| "$N in the drawer. …" (Drain Daddies cash drawer) | "N sheckels in the drawer. …" |
| "Court fines you one dollar for a wet hat. Suspended. Dry off." | "…one sheckel…" |
| "JACKPOT! $N! The house is me now!" / "Won $N. I knew it. I always know it." | moneyTxt |
| "STRIKE! Ten pins, ten bucks back. Bea's crying." | "…ten sheckels back…" |
| "Won $N! …" (scratch ticket) | moneyTxt |
| "I'm up eleven dollars. Down four hundred. Up eleven, though." (Gambler Sid) | "…eleven sheckels…" |
| "Frank's money. It's four dollars. It's a start." | "…four sheckels…" |
| "ERRAND … $15 when you get there." / "DELIVERED … +$15" | moneyTxt |
| "Town versus a raccoon. Fined twelve bucks. Paid in quarters. From the fountain." | "…twelve sheckels…" (quarters kept, see below) |
| "First dollar Drain Daddies ever made. Gary wanted to spend it on a pretzel. …" + framed "$1 / FIRST DOLLAR · DO NOT SPEND" | "First sheckel …" + a framed coin "FIRST SHECKEL · DO NOT SPEND" (**mine**) |

## Canon lines kept verbatim
I checked every money-bearing string against `S/canon.json`, `S/lore_dump.txt`, `S/broadcast_lore.txt`, all of `/home/user/mb-docs/docs/**.md` and LORE-CAST.md (script: `canonchk.py`, output in `lits.txt`).
- Brick:
  - "I HAD MONEY ON THAT, BRO." / "I'm in. I had money on me being in."
  - "…I only lose money on purpose for people I love."
  - "…they owed me money, bro. Big money. Waterpark money."
  - "…I've got money on both."
  - "Drain Daddies. Half up front. Half up back. Bro, the back is where the money is."
  - "J tokens only. Cash is for the swear jar."
  - "Bought it off Mort. He charged me ten bucks. You get it for five Js. That is called margins."
- Mort:
  - "I sell minutes. Ten bucks a minute. You've already spent thirty listening to this." (town pool and the cellar)
  - "mort: I can sell you one. Ten bucks."
  - "mort: It's not how YOUR money works."
  - Patch note "0.47.4: Minutes now cost ten bucks. They always did."
  - WHO'S THAT J?: "This J sells minutes. Ten bucks a minute." / "This J rewinds you for ten bucks and a "meat"."
- Tony: "Soy dogs. Fifteen bucks. Don't ask what the soy is."
- Pairs and others:
  - "I owe Brick a cold one. He owes me nine thousand dollars."
  - "You owe me four hundred dollars."
  - "You owe me nine grand."
  - "Your tab is two hundred dollars."
  - "{T}, you make forty grand a year…"
  - "I've got twenty bucks on it going badly."
  - "Lost money on all of them."
  - "glenn: That's not how money works!"
  - "g: …I've seen your wallet. It apologized to me."
- Ted: "Who owns the Dome? Follow the quarters." and the FOLLOW THE QUARTERS signs (canon, motel doc).
- Madame Sum: "Cashier is open. Cashier is always open. Cashier is never happy." and THE CAGE sign.
- "Drain Daddies will bill him for the retrieval. Half up front." (SCRIPT).
- Level signs quoting Brick's canon storm-drain line "Five bucks." (SCRIPT:544): "SLIDE · FIVE BUCKS" (Mort), "OIL. ALSO ON THE FLOOR. SLIDE: FIVE BUCKS." (Gas), "LINT CHUTE / FIVE BUCKS" (Spin). They are kept as canon quotes, not prices.

**Kept on purpose (game text, not a currency name):**
- "cash" and "money" as plain words: "Can't afford it. I'm cash poor, vibe rich.", "No money. Do a job first, bro.", "Count the cash drawer", "zeke: He pays in cash.", "PAID IN CASH. TEMPORARILY." (Glenn's card stamp), "Red money. Somebody's setting up a narrative, bro.", "Your money welcomes me.", "Frank's bar tab money", and others.
- "quarter(s)" as coins: Ted's canon makes quarters exist in Mistake Bay. The laundromat, binocular and raccoon lines stay.
- "My water bill went down."
- **Embers** stay a canon joke ("SHOE RENTAL: −2 EMBERS (WAIVED)"), untouched.
- **Mort** never says "sheckels". None of his lines changed. Only his stands and plates show the coin + number.
- No jokes about the currency, Jewish people or stereotypes were added. The only new copy is the money word.

## Mine (every invention)
- The format and the glyph: the moneyTxt modes and output, coin + number, "N sheckels"/"1 sheckel", the en-US thousands separator, and the minus sign "−".
- HUD amber colour. The HUD textContent guard.
- Town coins at 1.2× the basement coin. Gold pickup sparkle.
- RED BILLS → RED SHECKELS (red-tinted sheckel ×1.6, "8 RED COINS" on the sign).
- "sheckel coins" for counted pickups in the tutorial. Town totals shown as value (sheckels) instead of coin counts.
- Pump Four and Brick's Books show numbers with no sign.
- The framed first sheckel on the Drain Daddies wall.
- The round basement-HUD coin.
- Values unchanged (a town pickup is still 10).

## Merge notes (jobs agent overlap)
- **Not touched, on purpose (jobs regions).** These four still print `$`:
  - The pause board job list: `t.textContent=j.title+' · $'+j.pay+…`.
  - The cellar-door prompt: `'Take the job: '+J.title+' · $'+J.pay`.
  - The phone BASEMENTS row: `row(j.title+' · $'+j.pay,`.
  - The office JOB BOARD banner: `j.title+' $'+j.pay`.
  - `patch_jobtext.py` converts whichever of them still exist after both patches, and reports the ones it skips.
- **Lines I did touch inside the BLV block:**
  - `const cashTxt=…` (one line).
  - The `kit()` coin block (the coin's texture, geometry and material lines become `KIT.shTex=coinTex;KIT.shGeo=coinGeo;KIT.shMat=coinMat;`).
  - The RETRIEVAL banner in `fall()`.
  - The two payday-card row lines in `payCard()`.
  - Hall's level-local hurt.
  - Mort's level (plate, buy banner, prompts, card hook).
  - Vern's pump display.
  - The Dome's ledger and fee hook.
  - None of these are in the job board, job saves, or pause/phone job progress.
- `moneyTxt` is inserted right after `\nMath.random=_MR;\n`. If the camera agent also anchors there, apply mine first or re-anchor; the block is self-contained.
- If a merged page still writes `'$'+money` to `#cash`, the HUD guard shows it correctly anyway.

## Checks
All browser runs were under `flock S/bots/browser.lock`, at 1280×720 and dsf 1 unless noted.

- **Module check:** `node --check mod_check.mjs` passes. The output of `patch_jobtext.py` also passes `node --check`.
- **Seed and regression:** my copy of runreg32 is `t/runreg.sh` (output in `t/reg_cash.log`). Compared with `S/reg32.log`:
  - audit: **identical** (same cash/J/part ground list, water 0, npcIn 1, npcRoad 0, npcFloat 2).
  - roadprops: **identical** (4 boxes).
  - drive: **identical** (all 14 destinations, same numbers).
  - errp: **clean** (no page errors). I re-ran it on the final page after the last edit (`t/errp_final.log`): clean.
  - mob3 (my copy writes its shots here): L, P and S all `opn0 [true,0] opn1 [true,1] opn2 [false] tut false errs []`, the same as the baseline.
- **Six levels.** My copy of all6b is `t/all6c.js`. It also reads the payday card and the HUD at the card, and measures money across the payday. Three runs: on base31 (`t/all6_base.log`), on my page (`t/all6_mine.log`) and on the final page (`t/all6_final.log`). Results for the final page:

| level | out | done | payday (money after card − before) | base31 payday | card total | errs |
|---|---|---|---|---|---|---|
| hall | true | true | 450 | 450 | ◉460 (1 coin picked up on the warp) | 0 |
| mort | true | true | 550 | 550 | ◉550 | 0 |
| gas | true | true | 650 | 650 | ◉650 | 0 |
| spin | true | true | 750 | 750 | ◉750 | 0 |
| lanes | true | true | 850 | 850 | ◉850 | 0 |
| dome | true | true | 1230 (1,250 − ATM fee − fee for the fee) | 1230 | ◉1,230 | 0 |

  - The HUD at each card equals `money` (460 → 1,010 → 1,660 → 2,410 → 3,270 → 4,490), so a basement payday lands in the same counter.
  - ERRS [] in all three runs.
  - Draw calls at entry and checkpoint are in the same range as base31 (for example hall 46/69 both, dome 66/59 against 81/59). They vary run to run with the frame captured.
- **Town pickups** (`t/town.js`, `t/town_final.log`):
  - Walking Brick onto the 3 nearest coins took money from 0 to 30 and the HUD from 0 to 30.
  - `saveGame` stored `mo:30, cash:[3 ids]` (ids `123_110_10`, `115_107_9`, `141_108_6`, the same scheme as before).
  - After a reload and `startGame`: money 30, HUD 30, those 3 coins `got:true` and hidden. They don't re-spawn and aren't counted twice.
  - 492 CASH at start, as before.
- **Formatter** (in page): `0 sheckels`, `1 sheckel`, `10 sheckels`, `1,250 sheckels`, `−20 sheckels`, `1,250`, and the coin-glyph HTML.
- **Banners and labels read back** from the page:
  - "NOT ENOUGH SHECKELS / Digging this section costs 60 sheckels. Do jobs, service calls and supply runs."
  - Gas-N-Go prompts "Buy a hot dog · 2 sheckels", "Blue slushie · 3 sheckels", "Fix the slushie drain · 15 sheckels", "Buy a scratch ticket · 1 sheckel".
  - Zeke's updates "Drain snake: longer cable · 100 sheckels", "Sheckel magnet · 150 sheckels".
  - "RED SHECKELS · 0/8".
- **Draw calls:** town coins are still one InstancedMesh (CASHI), with no new draws. A coin has 88 triangles (56 on LITE), against a bill's 12. That is about 43k triangles for all 492, and fewer, because only coins within the cull distance are packed.

**Shots** (all looked at):
- `town_hud.jpg`: HUD coin + 30, "ORDER · PICK UP 50 SHECKELS", map label "◉180 LEFT", coins on the van roof.
- `pickup_close.jpg`: town coins by the road.
- `red_sheckels.jpg`: the red coins on the tower.
- `mort_wheel_sign.jpg`: "MINUTES / ◉10 EACH".
- `shop_gas.jpg`, `shop_gas_fix.jpg`: Gas-N-Go prices.
- `notenough.jpg`: the river-dig banner.
- `phone_ko.jpg`: coin stake buttons, "YOU HAVE 1,250 SHECKELS".
- `phone_today.jpg`: "Pick up 50 sheckels".
- `phone_jobs.jpg`: the pause subtitle "PAUSED · … · 1,250 sheckels", and the phone BASEMENTS rows still in "$", which are the jobs agent's lines.
- `pause.jpg`: the pause board. Supply runs in sheckels. The job list is still "$", the jobs agent's line.
- `blv_hall_hud.jpg`: the town and basement HUD side by side.
- `blv_*_payday.jpg` ×6: coin-form card. Dome shows the fee rows.
- `m3P_hud.jpg` (iPhone 13 portrait, **390 px**, 12,450 sheckels): the HUD pill fits with room to spare. `m3L_hud.jpg` and `m3S_hud.jpg` are landscape. On the SE landscape, the forced test banner overlaps the HUD clock exactly as it does in base31's `S/m3S_hud.png`; that overlap was already there.
- Fonts are stubbed in the test harness (Google Fonts blocked), so text renders in fallback faces.

**Not done / open:**
- The four job-progress strings are left for the jobs agent (see Merge notes and `patch_jobtext.py`).
- Mort's minute plate in the cellar uses the same `coinText` as the Wheel sign (which is in a shot), but I didn't screenshot the plate itself.
- The MINUTES BOUGHT row only shows when a minute is bought, and the six-level run buys none. Its template went through `node --check`, but I didn't see it on screen.
