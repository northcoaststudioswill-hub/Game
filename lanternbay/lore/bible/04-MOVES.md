# Moves, weapons and how a fight works

## Weapon classes

| class | reach | speed | damage |
|---|---|---|---|
| sword | 1 | 1 | 1 |
| heavy | 1.04 | 1.17 | 1.22 |
| long | 1.22 | 1.1 | 0.95 |
| short | 0.82 | 0.86 | 0.9 |
| fist | 0.74 | 0.8 | 0.92 |

## Weapons

- **SELFIE STICK** (long): WILL
- **MECHANICAL KEYBOARD** (sword): ZEKE
- **GARDEN RAKE** (long): ERIN
- **CAST IRON SKILLET** (sword): JUNE
- **PIPE WRENCH** (heavy): MARCUS
- **THE PLUNGER** (long): BRICK
- **TEETH** (fist): LOUIE
- **GOLD MIC** (short): LIL BOTTIE
- **MIC STAND** (long): LIL CACHE
- **SCEPTER** (sword): KING BIBI, VEXA, THE PALE QUEEN
- **RIBBON SCISSORS** (heavy): MAYOR GLENN
- **DIAPER BAG** (heavy): MAMA
- **CAR SEAT** (heavy): TRISH
- **A ROSE** (short): CORBIN
- **A FORK** (short): DESMOND
- **TIRE IRON** (sword): DEREK
- **THE COOLER** (heavy): GARY
- **PUMP NOZZLE** (long): GAS GUY
- **SQUEEGEE** (long): VERN
- **TRIPOD** (long): NEXX
- **RING LIGHT** (heavy): VOLT
- **TRAIL AXE** (heavy): RANGER
- **STOP SIGN** (heavy): HANK
- **SPYGLASS** (short)
- **BUG NET** (long)
- **CLAWS** (fist): OLD THORNBACK
- **TRIDENT** (long)
- **POOL NOODLE** (long)
- **HALBERD** (long)
- **FLASHLIGHT** (sword): OFFICER TODD
- **BATON** (sword): BEN GVIR
- **SECOND FAVORITE SOCK** (short): BEEF
- **VALVE RAM** (heavy): KAEL BRENNICK
- **BRONZE RAM** (heavy): KAEL BRENNICK
- **A SCREWDRIVER** (long): BOBBY SCREWDRIVER
- **BOOM ARM MIC** (sword): BYRON PAINS
- **TOY CAR** (short): RUBY
- **NOTIFICATION BELL** (heavy): THE ALGORITHM
- **THE STAMP** (heavy): EDRIC SORREL
- **A RATCHET** (sword): BOBBY RATCHET
- **THE TABLE** (heavy): KYRON STRAINS
- **BRICK'S VISOR** (short): SAPHHY
- **A GIANT THUMB** (sword): THE FEED
- **CANE** (sword): THE ELDER
- **WALKER** (heavy): PAPPY
- **FLIPPERS** (fist): BIG MERV
- **HANDBAG** (heavy)
- **HOURGLASS STAFF** (long): THE ORACLE
- **POCKET WATCH** (heavy): MORT THE ORACLE

## The shared move list (input, name)

Every fighter has these 20 slots; many fighters rename them (see the per-fighter move names in `src/moves.js`).

- `X` SLASH (h/H, 9 dmg)
- `X X` BACK CUT (h/H, 9 dmg)
- `X X X` SPIN CUT (h/M, 15 dmg)
- `> X` LUNGE CUT (h/M, 15 dmg)
- `v X` SWEEP (h/L, 12 dmg)
- `< X` ROUNDHOUSE CUT (h/H, 24 dmg)
- `Y` CHOP (v/M, 13 dmg)
- `Y Y` UPCUT (v/M, 16 dmg)
- `> Y` THRUST (v/M, 14 dmg)
- `v Y` LAUNCHER (v/M, 14 dmg)
- `< Y` OVERHEAD (v/M, 30 dmg)
- `B` HIGH KICK (k/H, 7 dmg)
- `B B` SIDE KICK (k/M, 10 dmg)
- `> B` BOOT (k/M, 12 dmg)
- `v B` SHIN KICK (k/L, 7 dmg)
- `< B` FLIP KICK (k/M, 16 dmg)
- `r X` rn
- `X + Y` c1
- `Y + B` c2
- `X + B` c3
