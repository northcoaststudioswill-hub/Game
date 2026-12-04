# Bot playtest: blind players

Four bots played 4 to 7 in-game days each, several rounds. They know nothing about the map or story. Each one sees only what a player sees: the button prompt over things, menu and dialogue text, the clock, money and toasts. It acts only through the movement keys and buttons, and learns the controls by trying them.

- **Explorer**: curious, tries everything.
- **Talker**: keeps going back to people.
- **Skipper**: skips every cutscene and mashes through text.
- **Explorer as Erin**: the explorer, playing Erin.

## Fixed (worst first)
1. **Crash when you leave Knockout.** Choosing the exit item in the TV game cleared the game and then used it on the next line (`koUpdate`). Fixed in `extras.js`.
2. **Knockout felt like a trap.** From its title screen the only way back to the couch was an item called "SWAP CARTRIDGE"; Esc and X did nothing. X now leaves the title screen, and the item reads "TURN IT OFF (X)". Mid-fight, Esc → QUIT TO TITLE → X gets you out.
3. **Knockout had no punch or whoosh sounds.** A later `noise()` in `crew2.js` replaced the one the cartridge uses (cleanup pass).
4. **New players pass out almost every night.** Every bot found the bed, but tried it before 8 PM, got "too early", and never came back. They passed out on 4 or 5 of 7 nights. The bed prompt now reads "BED (SLEEP AFTER 8 PM)" until it works. At 11:30 PM and 1:15 AM a toast reminds you to get to bed.
5. **The Great Lantern always said the same two lines**, and it's one of the most-used prompts. It now picks from 6 openings and 4 follow-ups.
6. **Toasts showed through menus, and the phone's theme list overflowed** (UI pass).

## Checked and not a game bug
- "Prompt did nothing" on doors: the door prompt is UP: GO INSIDE, and pushing up works. The bot only tapped it.
- "Stuck" in town errands: B moves the cursor to HEAD HOME and A leaves. Working as intended.
- SIT and PET SPROUT flagged as doing nothing: they work; the bot wasn't watching for sitting or the heart particles.

## Still open (smaller)
- **Repeated object lines.** Fixed descriptions (telescope, Flow Pros stand hours, the grill, berry bushes) read the same every time you check them. Fine for signs, but a few could rotate like the Lantern does now.
- **Walking inside the house.** Bots hit walls and furniture a lot indoors (about 150 to 300 bumps over 4 to 7 days). Small rooms explain part of it, but a person should walk around the living room and kitchen to check for invisible snags near the front door (around x 6, z 5).
- **Discovery is slow.** In 7 days the bots found 20 to 35 different prompts. Most never reached Ranger's trail, the community garden beds or the Flow Pros job board. A first-week hint (a phone message or a neighbor line pointing at them) would help.
- **Money pace** for a blind player: ₪85 to ₪275 over 4 to 7 days, mostly from chores and favors. That seems fine for a cozy game.
- **Co-op bots** weren't built this round. Co-op was covered by the random-input checks only.

## Code cleanup
See README, "Cleanup pass". ESLint over the built game found 52 items. Every real one is fixed. The 28 left are harmless unused locals.
