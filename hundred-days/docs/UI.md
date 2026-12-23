# Interface and controller overhaul (binding; part of playtest 6)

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

## The controller suite, as built (src/game/pad/)
**Asking.** `G.input.hit(action)`, `held(action)`, `glyph(action)`, `say('{act} Talk')`, `label(action)`, `paint(ctx, action, x, y, h)`. Never a button number, never a
button's name in a text. Actions and layouts are in `actions.js`; sixteen actions on sixteen buttons, so a change is always a swap and nothing can be lost.
`where()` is `'city' | 'fight' | 'menu'`: in a menu the real A, B, X, Y, LB, RB, d-pad and stick always mean the same. Any `[data-glyph]` on the page redraws itself.
- `bindings.set(action, button)` swaps, keeps and explains; `use(layout)`, `reset()`, `setKey(action, code)`, `on(fn)`. Kept for each controller by itself in `lhd-pad`.
- `catch = (kind, what) => true` takes every press for a page that is listening (`.sticks`, `.nav`: those still work). View and Menu for three seconds: standard layout.
- `G.rumble(strong, weak, ms, kind, action)`: kind is `steps | fights | city | ui`; with an action, its own trigger shakes where the browser can.
- `G.wheel` (wheel.js): six places that never move. Add nothing to it lightly. `rate` slows the whole tick; a tap leaves it open.
- `mountPad(node, G)` (section.js) is the settings section; its pages open on `sheet.js`.

**Checking.** `node tools/suite.cjs [checks|trouble|fight|climb|day]`. `tools/pad.js` lets every tool write as if the layout were the standard one, and can drift, wear
out, unplug, look away and be wired wrongly; `fight.cjs` and `player.cjs` take `--layout` and `--sim`.
