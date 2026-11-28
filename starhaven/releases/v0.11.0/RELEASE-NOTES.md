# Starhaven v0.11.0 — Figures with depth (Nov 28, 2026)

The Prologue through Chapter 4.

**Play:** open `starhaven-v0.11.0.html` in a browser, or use the shared Claude link. **This folder is frozen. Never edit it.**

## What changed

The characters are rebuilt as figures with depth: three-dimensional people in the 2D world, posed every frame
instead of drawn as sprites.

- **A new figure engine** (`src/body3.js`). Each character is a small skeleton in three dimensions, turned a little
  toward the eye and built of rounded volumes, each shaded as a round thing under one light and sorted by depth. The
  face sits on the head where the head's turn puts it, so you see both eyes at three-quarters and they narrow as the
  head turns away.
- **What that buys in motion:**
  - People **turn through the front** instead of flipping like a card.
  - Wren **twists at the waist**: wound back before a cut, thrown through it.
  - Near and far arms and legs part as she runs, and her shoulders counter her hips.
  - Her head looks about on its own while she stands.
- **Wren** is rebuilt on it: rounded limbs, a tunic with a flared skirt and gold hem, boots with cuffs, steel at her
  wrists, knees and shoulder once she is Starborn, a cloak hung from both shoulders, a braid that is a rope of
  knots, and her old daggers and bow in her hands.
- **The bow is fixed.** It used to turn with her forearm, which laid it flat across her body whenever her arm hung
  down. Now it is held by one rule: limbs upright, belly toward the way she faces. She carries it upright at her
  side, and when she shoots the bow arm is straight and her far hand draws the string back to her cheek.
- **Caelum, Garrick and Iris** are figures too, with the same stances and habits as before: Caelum's long coat,
  collar, circlet and mantle of night; Garrick's cuirass, plate on both shoulders, fur collar, beard and shield;
  Iris's robe with a cut hem and folds, long sleeves, knot of white hair and brass ring.
- Robes and coats end in a cut hem, not a rounded end.

**Honest limits.** Built of simple volumes, the figures are a little toy-like, the three others more than Wren.
Costume shaping (panels, folds, proper hands) is the next step on the same skeleton. Everyone else in the cast, and
all the enemies, are still drawn the old way.

## Not yet checked

Tested by automated checks and a full bot playthrough only. Not yet played by hand or on a real phone.
