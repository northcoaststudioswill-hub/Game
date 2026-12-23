# Open Air: the look of the interface (binding; replaces the look in UI.md)

The player called the old interface ugly and its words far too big. They then chose this look from pictures, asked to see the menus, saw
`docs/look/open-1.jpg` (main menu, walking, talking, fighting) and `docs/look/open-2.jpg` (map, today, people, bag, settings), and said yes.
**Those two pictures are the specification.** `docs/look/mockups.py` holds every size, colour and position in them. Put the game's screen
beside the picture; if they differ, the game is wrong. What UI.md says about behaviour (one queue for news, fades, no lock-outs, warnings nobody
can miss, every prompt following the bindings) still holds.

## The idea
The menus are made out of the game. There are no panels lying over it: a page is a real scene, lit and still, with white words on it.
- **Main menu:** Ilse on a roof at dusk, the Heartwell burning below, the grey behind the city. After an ending, how far the grey has come follows
  the last life.
- **Map:** the real city from above, haze off, with the real Stillness, places named in Cormorant, people as small rings.
- **Today:** the day as the ticks of a watch, what must happen by when, over the plaza out of focus.
- **People:** the person fills the page; faces in a row to go through them. **Bag:** Ilse, and what she carries.
- **Lives:** threads over the Heartwell. **Settings:** thin lines over the roof out of focus.

## Rules
1. **Phone first**, 390x844 upright, then 844x390, then a 1080p television with a controller, then a mouse. The player is on a phone now.
2. **1rem = 10 of the drawn pixels** (`ui/prefs.js` does the scaling). Sizes: `--f1` 11 labels in the bar, `--f2` 12.5 small, `--f3` 13.5 HUD,
   `--f4` 15.5 body and choices, `--f5` 17 italic asides, `--h3` 20, `--h2` 31 names, `--h1` 46 page titles. Nothing else. Never bigger "to be safe".
3. **Two typefaces**, both inside the game (`ui/fonts.js`): Cormorant Garamond 600 for names, titles, places and numbers on dials, its 500 italic for
   the dry asides; Figtree for everything else. No all-capitals labels, no letterspacing tricks.
4. **No boxes.** Words over the world get a soft shadow or a gradient of `--deep`, never a panel, frame, border image, gold ring, parchment or leather.
   Glass (`--glass`, blur 16-18px, a `--hair` line, round ends) only for: round buttons, the bar of pages, and one sheet at a time.
5. **Colour means something.** `--you` (the scarf's coral) is only the player: the choice, where she is, the slider she moves. `--care` (warm yellow)
   is only somebody in danger or something about to be too late. Everything else is white at 100, 75 or 60 per cent.
6. **The winding key** (`KEY` in `ui/kit.js`) lies beside the chosen line and turns a little when it moves. **Dials** of ticks for the spring and the
   day. Icons only from `ui/kit.js`, one weight of line; add there if one is missing.
7. **Few words.** A goal on the screen is at most five or six words and a distance (write a `short` for goals that need one; the full line is on Today).
   One aside per page, in the game's dry voice.
8. **Motion** is quiet: words rise 6px and fade in over 180-260 ms, pages cross-fade while the camera glides to the next scene. Reduced motion cuts.
9. **Touch** targets at least 44px though they look smaller. White on the busiest view must still be readable: measure contrast on bright sky, snow,
   the grey, and at night; deepen the gradient, not the type.
10. Blur is dear on phones: at most one live blurred layer over a moving scene; menus freeze the scene and blur a still picture of it once.

## Who does what
- **play:** the main menu, on-screen display, thumbs, prompts, talking, fighting, the wheel, news and warnings, day cards, endings, waking, rhythm.
- **menus:** the satchel: map, today, people, bag, lives, settings with the Controller and Help parts, the sorting table, dead letters, mending, bed page.
- Shared: `game.html` tokens, `ui/kit.js`, `ui/fonts.js`, `ui/prefs.js`: small additions only, committed early. When nothing uses an old token or
  frame any more, delete it.
