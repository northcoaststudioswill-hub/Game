# Lightswarm 64

Lightswarm (cartridge 6 of Pocket Lantern) as its own game, rebuilt in 3D on the **Rootdeep 64 engine**.

You walk. The sprouts do the throwing. Carry the light through Crooked Hollow for five minutes, calm the dim buddies,
pick upgrades as you level, and at 5:00 light Pythorn, the Guardian.

`index.html` is the whole game in one file. Build it from `src/` with `python3 build.py`.

## Controls

|            | Move              | A: keeper's move | B: whistle | SUPER            | Pause            |
|------------|-------------------|------------------|------------|------------------|------------------|
| Phone      | left thumb (stick)| A                | B          | SUPER (glows when ready) | START    |
| Controller | stick / d-pad     | A                | B          | Y, X or Select   | Start            |
| Keyboard   | WASD / arrows     | Z, J or Space    | X or K     | C, V, Q or Tab   | Enter, P or Esc  |

On a phone, menus can also be tapped: tap a row to pick it, tap it again to go.
The cartridge's SELECT button is called SUPER here, because that is what it does in play (it is also the reroll on the
level-up cards and the second-super switch on the keeper screen).

## What is the same as the cartridge

The rules are the cartridge's own code (`src/sim.js`), unchanged apart from three things listed at its top:
- the stick steers at full speed in any direction (the cartridge had eight directions);
- no SWAP CARTRIDGE on the title;
- the drawing moved out to `src/draw.js`.

Same keepers, sprouts, buddies, cards, finds, Keeper's Trail, Sunkeep upgrades, radio lines and story. The save key is
the cartridge's (`lightswarm-v1`), but an artifact or a different web address has its own storage, so a cartridge save
does not carry over by itself.

## What is new

- 3D field: moonlit meadow, fog, the keeper's light as a warm pool that shrinks as your light runs down, buddies dim
  until lit with glowing eyes, props from the cartridge's own placement hash.
- Models: Will, Erin, Marcus, Ranger, Scout, Louie, the six sprouts and Will's bike are Rootdeep 64's. Derek, Mama,
  Corbin, Bibi, Lil Bottie and Ruby are new figures on the same jointed body. The buddies, Pythorn (a segmented snake),
  the Flow Pros truck, the Yukon and Erin's paper plane are new.
- Supers: the cartridge's cut-in (bands, the name slamming in, the keeper's line) over a 3D close-up of the keeper.
  The cartridge's hand-drawn super scenes (the Hasbara desk, Ruby's tantrum and so on) are **not** recreated; the
  super's effect on the field is.
- Menus keep the cartridge's layouts, redrawn crisp, over a 3D camp scene (or the chosen keeper on the keeper screen).

## Files

- `src/engine.js`, `src/anim.js`: copied from Rootdeep 64 (`rootdeep64/` on its branch). The only change: the
  renderer's state object is named `GL3` instead of `RN`, because the cartridge's rules already use `RN`.
- `src/fx.js`: the weapon-trail part of Rootdeep 64's fx.js (anim.js calls it).
- `src/sim.js`: the cartridge's rules. `src/audio.js`, `src/input.js`, `src/models.js`, `src/draw.js`,
  `src/main.js`, `src/shell.html`: new for this game.
- `test/smoke.js` (keyboard run: title, story, pick, play, cards, super, Guardian; `node smoke.js port` or
  `node smoke.js land`) and `test/touch.js` (phone profile: menus by tap, A button). Both take screenshots.

## Status

Playable, first 3D pass. Progress guess: about 40%.

Checked (headless Chromium with software WebGL, short runs only): the title, story, keeper screen, play, level-up
cards, a super and the Guardian waking all draw with no script errors, in a 430x932 portrait window, a 932x430
landscape window and an iPhone 13 touch profile. Menus work by tap; the A button fires the keeper's move.

Not checked yet: a full five-minute expedition start to finish, winning against Pythorn, every keeper's move and both
supers for each, a real phone, a real controller, sound, and frame rate on a phone (the test machine renders in
software).

Known rough edges:
- On a narrow window without touch, the space below the picture (kept for the phone controls) is empty.
- The keeper is small on the field on a phone; the camera may want to come in closer.
- Some buddies (Clover Imps especially) read as dark shapes; they may need more colour.
- Zipwig's paper wings are single-sided and vanish from some angles.
