# THE SEEP — a Pocket Lantern story

A party RPG set on Hearthside Street on Day 101, after *See One, Send One* ends.
The slopverse is seeping back into town. Will, Erin and Louie go and deal with it.

Status: **rig-verified, awaiting Will and Erin's verdict.** It has been driven
end to end by a headless browser (both campaigns, simulated Xbox pads), not yet
played by a person on a couch.

## Play

Open `seep/index.html` in a browser. One file, no server, no libraries.
Plug in Xbox controllers before or after loading.

| | Xbox | Keyboard |
|---|---|---|
| Move | Left stick | WASD |
| Camera turn / zoom | Right stick | Arrow keys |
| Talk / confirm / aim / send | A | Space or Enter |
| Back | B | Esc or Backspace |
| Replant the front sprout | X | F |
| End turn (press twice if your action is unused) | Y | R |
| Cycle moves / targets / leader | LB RB | Q E |
| Isometric ⇄ third person | VIEW or R3 | V |
| Pause: party, bag, journal | START | P |

Login works like Drawerbound: press A to take a seat, pick account 1–4
(Y renames it), then the first seat hosts and picks CONTINUE / NEW STORY: WILL /
NEW STORY: ERIN. Guests ready up. Profiles and the save live in the browser's
localStorage (`seep.profiles.v1`), inside the host's account.

Up to four players. Seat 1 plays the story's keeper, seat 2 the other keeper,
seats 3–4 the next party members. With one player you drive everybody.

## The rule (no dice anywhere)

**SEE ONE, SEND ONE.** Every hero carries a row of sprouts. You can see the
front one. Every action sends it:

- sprout type matches the move's type, or it is LUCKY → **BLOOM** (×1.5 and the move's bloom extra)
- it is a SLOP sprout → **FLOP** (half strength, the slop sprout is gone)
- anything else → a clean hit

The sent sprout walks to the back of the row. X replants (front to back) once
per turn. Three blooms fill GLOW for a SUPER. LIGHT pays for spells.
Because you can see the row, the damage number shown while aiming is exact.
Talk choices marked `SEND n TYPE` spend sprouts until you REST at the Lantern.

Erin's SHOW THEM THE LIGHT removes a weakened slop thing without a fight
and counts toward the third ending.

## Layout

```
seep/
  build.py        concatenates src/*.js into src/shell.html -> index.html
  index.html      the built game (commit it; it is what gets published)
  src/
    shell.html    page, CSS, touch pad
    00_engine.js  Rootdeep 64 renderer (lifted as-is), input, audio, HUD text
    10_models.js  people, dogs, creatures, world builder
    20_data.js    moves (M), HEROES, FOES, statuses, surfaces, items, keepsakes
    30_core.js    profiles, run state, camera, FX, exploring, dialogue
    35_combat.js  turns, aiming, the row, AI, boss scripts, combat HUD
    40_story.js   quests, areas, fights, every conversation, endings
    50_screens.js title, login lobby, pause menus, frame loop
```

Rebuild after any edit: `cd seep && python3 build.py`.

## For the next Claude

- Console handle: `window.SEEP` (run state, `startFight(id)`, `enterArea(id)`,
  `runTalk(id)`, `setF(flag)`, `recruit(id)`). `window.__speed = 6` runs the sim
  six steps a frame for sweeps. `window.__pads` can stand in for real gamepads.
- Errors caught by the frame loop land in `window.__err`.
- Talk scripts: `['who','line']`, `{q:[{t,go,send:[type,n],need,if,do,once}]}`,
  `{l:'label'}`, `{go}`, `{if,go}`, `{do}`, `{end:1}`. A `go` only reaches labels
  in the **same** script (this bit once already).
- Canon move names (SELFIE FLASH, MAZEL TOV LASER, BIKE LANE, TOWEL WHIP,
  LEASH LASSO, SPROUT STAMPEDE, HYDRO JET, DAB CLOUD...) are kept as they were.
  Do not rename them.
- What is canon and what is new: the cast, Hearthside Street, the slopverse
  look, Grok/Fable/Astra, Kael, David, King Bibi, Lil Bottie and The Algorithm
  come from the other games. The slop creatures (Bitebloom, Clog, Helping Hand,
  the Hallucination, the House That Was A Horse, the Unrendered, the Hollow
  Keeper, the Toothbed) and all of this game's dialogue are new, written here.

## Known gaps

- Not yet played by a human with a real controller.
- Balance is on the gentle side: an auto-player picking moves at random wins every fight.
- Couch co-op only. No online play.
- Touch controls are a bare stick and four buttons.
- Will and Erin have their own openings, mirror boss and porch scenes; the
  middle of the campaign is shared with lines swapped by who is the keeper.
