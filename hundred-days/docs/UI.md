# Interface and controller overhaul (binding; part of playtest 6)

**The look in this file is replaced by `docs/LOOK.md` (Open Air).** What it says about behaviour still holds.

Chosen by the player: a **clean adventure look** on screen, **one courier's satchel** for every menu, and an **Xbox controller suite** with
rebinding, a quick-pick wheel, and a tuning and test screen. ART.md still binds the look. Original design; copy no game's actual layout or art.

## On screen (owner: "screen")
- Bottom left or top left, one cluster: Ilse's spring as brass turns (the same turns fights use, `G.fight`), never two displays of one thing.
- One corner: the live button prompts, drawn as the real buttons, showing only what they do right now (A Talk, B Climb, X Strike...).
- One corner: a small doom clock: day, time of day, and how near the Stillness is. It swells and rings when something is taken.
- Today's goal is one short line with a pointer; it shows when it changes or on request, then folds to an icon. No stack of text plates.
- Things to know (who is in danger, what was learned) arrive in one queue in one place that never covers the goal, a face or the Heartwell's gauge.
- Fades: exploring calmly shows almost nothing; danger, a fight, a timed parcel or a press of the information button bring back what matters.
- Reads from a sofa: at 1080p no text under 24 px on a pad, 720p and 1440p checked, ultrawide safe, text-size setting respected.

## The satchel (owner: "screen")
- One button opens it, on the page that matters now. LB / RB change pages, everything else is stick/d-pad + A / B, with sound and rumble.
- Pages: **Map** (the plaza, the Low Water, roofs found, people known and where they'd be, today's goals, what the Stillness has and wants next;
  set a marker that guides you), **Tasks**, **People** (faces, trust, side, routine, in danger), **Bag** (post, keepsakes, techniques, blade),
  **Lives** (the timeline), **Settings**. They look like her own things: a folded map, letters, luggage tags, a ledger.
- Everything in today's journal and pause menu finds a home; nothing is lost. The title screen, bed page, sorting table, dialogue, notices, fight
  prompts and endings share the same type, buttons and motion. Dialogue never hides faces.
- Mouse and keyboard remain first-class (M map, J tasks, Tab satchel, Esc settings/back). Touch keeps working.

## Controller suite (owner: "pad")
- `G.input.bindings`: every action has a name; all code and every prompt asks for the action, never for a button. `G.input.glyph(action)` returns the
  drawn button for the device in use now; prompts change at once when the player swaps device or rebinds.
- Standard layout: A act, B leap/dodge, X strike, Y quick-pick (hold), LT lock on and guard, RT run, LB/RB (field) zoom or target change, View map, Menu
  satchel, d-pad: up information, down whistle, left/right other things here, L3 run toggle, R3 camera behind her. "Hurry time" moves to the wheel.
- Layouts: Standard, Adventure (strike and act swapped to classic adventure-game habits), Left-handed; and full rebinding on a drawn Xbox controller:
  pick a button, pick an action, conflicts swap and are explained, reset is one press. Saved per device; can never lock anyone out of the menus.
- Quick-pick wheel: hold Y, tilt, release. Whistle, lend a turn, draw/put away the blade, map marker, pass time/hurry, sit/rest where possible. Time
  runs at about a fifth while it's open; greyed entries say why. Keyboard: hold Tab-side key and mouse. Available entries change with what she knows.
- Tuning: inner/outer dead zone and response curve per stick with a live picture, camera speed X/Y, invert, camera assist, lock-on help, trigger point,
  vibration by kind (steps, fights, city, interface). Trigger rumble where the browser has it.
- Test screen: live sticks, triggers and buttons, drift check that offers a dead zone, vibration test, which device and mapping was found.
- Copes with: unplugging mid-fight (pauses), waking pads, two pads, non-standard mappings, Alt-Tab, and the browser's first-press rule.

## Between the two
"pad" owns src/game/input.js, new src/game/pad/, the wheel, layouts, the Controller section inside Settings, tools/pad.js, and `glyph()` art. "screen" owns
src/game/ui/ (apart from the Controller section), the look of game.html and its CSS, and all prompts' placement. "pad" ships `bindings` and `glyph()` as its
first commit (merge wt/pad early). "loop" is still finishing src/game/{loop,still}, campaign.js and the Lives page's content: restyle, don't rewrite, that page.

## As built (screen, C.1)

**What was wrong before** (every screen at 720p and 1080p, on the pad): text shrank as the screen grew (14.7 px for the hour at 1080p); four text
plates stacked in the top left, a day plate, a spring plate, the goal and up to four parcels; notices sat over the Heartwell, or over the sorting
table's title; the spring was a percentage in the plaza and turns in a fight, in two different pictures; no map (a 300 px picture on the sixth page
of the journal); "Esc to leave" on a pad until its first press; the bed page and the journal had the same "Close" for different things; prompts sat in
the middle, under the edge arrows; the clock stood still under the journal but rescues went on; the sorting table's little map had black streets.

**System.** `docs/LOOK.md` has the look: 1rem is ten of the pixels the screens were drawn in, and type, colours and icons are only the ones named there
(`--f1` to `--h1`, `--you`, `--care`, `ui/kit.js`). `--mx`, `--mr`, `--mt`, `--mb` in game.html are how far in from the glass everything stands. Motion: 160 to
260 ms, one curve (`--ease`), all of it off with reduced motion. Sounds: `sound.ui('move' | 'select' | 'back' | 'page' | 'open' | 'note')`; pad/ makes each felt as well.

**The main menu** (`ui/menu.js`, its scene `ui/title.js`): the real plaza at 18.8 h and the real Ilse, put up on a ridge while the menu is there and set down again
where she was. `SHOTS` has the camera for a phone upright, a phone on its side, and anything bigger. How far in the grey stands is `scene.wind`: the day under way,
or what the last life left (`loop.close` keeps `wind`), but never so far that the plaza itself is gone.

**On screen** (`ui/hud.js`): `#hGoal`, anything against the clock (`#actionHud`, `#hLate`), who won't last (`#hDanger`) and the news (`#toast`, `ui/notices.js`) one under
another top left; `#hDoom` top right, a dial of the day's hours; `#hSpring`, and `#hBag` over it, bottom left; `#hActs` (with `#prompt`, `#leapHint`) bottom right, or the
buttons under the thumb. White words are kept readable by `#hShade`, which deepens (`.deep`) while there is more to read; never by a box.
`G.objective(line, pos, slot, { short, when })`: `line` is the sentence for the Today page, `short` the five or six words on the screen, `when` 'from six' or 'before five'.
Every beat with a `goal` has a `short` beside it. `G.toast(text, { now, urgent, icon, page, danger })`: `danger` (true, or a cast key) is a warning: at once, louder and
longer, and then the name and the days left stay (`G.ui.dangers()`) until it is settled; `page` is where the satchel opens for the next 14 seconds.

**Talking and reading** (`ui/dialogue.js`, `ui/talkcam.js`): upright, the words lie over the dark at the foot of the picture and the camera frames the face in what is left
over them (`talkcam.free`); lying down, they stand on the left and the face on the right. The face and the name always keep their room: when there are many answers, big letters or a very small telephone, the answers scroll. Trust is drawn only when it has just grown. Something to read is a page over
the place itself, held still and out of focus (`ui/stage.js`). News that isn't a warning waits if it would lie over a face.

**The satchel** (`ui/satchel.js`): `G.ui.satchel.open(page?, { note })`, `close()`, `turn(page)`, `isOpen`, `page`. The menu button opens Tasks, or whatever
news was just about; the map button the map. A page is `{ html, mount, input, foot, unmount }`; `foot()` is what the buttons do, always after the
way out. One file each: `ui/today.js` (tasks), `people.js`, `bag.js`, `lives.js`, `mappage.js` (the real city from above, and everything on it); the pictures
behind them are in “As built: the menus” in `docs/LOOK.md`. `ui/settings.js` one
piece of the page that the title and the satchel share. `G.ui.marker`: `at`, `set(pos, label, who)`, `here()`, `clear()`: her red thread.

**Checking it.** `node tools/screens.cjs outdir --sizes 1280x720,1920x1080 --text largest --set walk,talk,pages` takes every screen and measures it (text too
small, plates over each other, words off the side). `node tools/satchel.cjs --part pad|keys|title|touch` walks every page and counts the presses.
## The controller suite, as built (src/game/pad/)
**Asking.** `G.input.hit(action)`, `held(action)`, `glyph(action)`, `say('{act} Talk')`, `label(action)`, `paint(ctx, action, x, y, h)`. Never a button number, never a
button's name in a text. Actions and layouts are in `actions.js`; sixteen actions on sixteen buttons, so a change is always a swap and nothing can be lost.
`where()` is `'city' | 'fight' | 'menu'`: in a menu the real A, B, X, Y, LB, RB, d-pad and stick always mean the same. Any `[data-glyph]` on the page redraws itself.
- `bindings.set(action, button)` swaps, keeps and explains; `use(layout)`, `reset()`, `setKey(action, code)`, `on(fn)`. Kept for each controller by itself in `lhd-pad`.
- `catch = (kind, what) => true` takes every press for a page that is listening (`.sticks`, `.nav`: those still work). View and Menu for three seconds: standard layout.
- `G.rumble(strong, weak, ms, kind, action)`: kind is `steps | fights | city | ui`; with an action, its own trigger shakes where the browser can.
- `G.wheel` (wheel.js): six places that never move. Add nothing to it lightly. `rate` slows the whole tick; a tap leaves it open.
- `mountPad(node, G)` (section.js) is the settings section; its pages open on `sheet.js`.

- `settings.once` (`run`, `guard`, `act`): pressed once instead of held. `held()` and `interactHeld` answer for both, so nobody else needs to know.
- `I.onMode(mode)`: the hands have changed (the size of the words follows it). `I.pads.refused`: this page isn't allowed to see controllers.

**Checking.** `node tools/suite.cjs [checks|moves|trouble|fight|climb|day]`. `tools/pad.js` lets every tool write as if the layout were the standard one, and can drift, wear
out, unplug, look away and be wired wrongly; `fight.cjs` and `player.cjs` take `--layout` and `--sim`.
