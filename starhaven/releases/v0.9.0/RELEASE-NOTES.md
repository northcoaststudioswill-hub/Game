# Starhaven v0.9.0 — Named and Unnamed (Nov 28, 2026)

The Prologue through Chapter 4.

**Play:** open `starhaven-v0.9.0.html` in a browser, or use the shared Claude link. **This folder is frozen. Never edit it.**

## What changed

The identity overhaul, first section. The game is being rebuilt to look and move like *this* story, which is about
names. The audit and the direction are in **`ART.md`**; the representative section is **Chapter 2, at Garrick's Ring**.

- **The direction: Named and Unnamed.** Named things carry writing (cut marks, plaques, inlay, stitching). Unnamed
  things, the Eclipse's work, are blank: smooth black glass, plates where faces should be, scraped plaques. Damage
  is erasure; repair is writing. `ART.md` also sets the colour script, each character's identity, how each power
  should feel, the interface language and the order of work.
- **A new actor system** (`src/actors.js`). Each character has their own skeleton, their own costume construction and
  their own authored clips for standing, talking and being startled. Feet are solved so they never slide, and a
  turn narrows to an edge and opens out the other way. Three characters are converted:
  - **Caelum**: the tallest; narrow, long coat closed to a high collar, a mantle of night hung from one shoulder, one
    hand always behind his back. He settles on his back leg and looks down at you, and now and then glances up at
    the sky. Talking, only his free hand moves. Startled, he does not jump: he straightens and lifts his chin.
  - **Garrick**: the widest; barrel chest in a cuirass, plate on both shoulders, a fur collar, a dented shield on
    his back. Feet planted wide, arms crossed, big slow breaths; he rolls a shoulder or cracks his neck. Talking, a
    fist thumps his chest and a finger jabs. Startled, he throws his head back and laughs.
  - **Iris**: the smallest; a bell of robe with stars in it, sleeves past her hands, a great knot of white hair with
    star-pins, a brass ring to read the sky through. On her toes, rocking, head tipped back, one finger tracing
    lines. Talking, both hands flutter and she bounces. Startled, she pops up, sleeves flying.
  - People are now drawn in the sharp layer, like Wren, in levels and in scenes.
- **Combat that is hers.**
  - Wren's cuts are **brush strokes**: solid where the blade leads, dry and streaked behind, bone-white with a line
    of dusk once she is Starborn. The dash strike is one straight stroke.
  - A full three-cut combo **writes her mark**, a small wing, on what she hit. It is the same mark she cuts into
    waystones, and it is now her hearts.
  - **Glasslings** are redrawn as unnamed things: a cluster of shards on needle legs with a smooth blank plate for
    a face. They skitter and freeze; they rear and the plate flares white before a lunge; they crack further with
    each hit. Their health pips are gone: the cracks say it. Garrick's lines and the hint match.
- **The Ring is a place.**
  - Behind it, **the wall of the Third Company**: forty-one shields, each over a name, and one empty hook over a
    blank plate. It can be looked at, with a scene and a journal page, *Forty-one shields*.
  - The Dusk House's banners, and a sparring circle inlaid in the street.
  - Past the north gate, **the Rim** shows the unnamed: leaning posts with their plaques scraped blank, and a
    waystone the glass has taken.
- **The interface is cut stone, not cards.**
  - The dialogue box is a flat slab with an inlaid rule. The speaker's name is **a plaque hung on it**, in spaced
    capitals, with **the sign of their House**: a crescent and star for Dusk, a half sun for Dawn, a house for
    Below, an empty ring for the Eclipse, Wren's wing for Wren.
  - The Eclipse's slab is black with no gold. The narrator has no plaque.
  - Choices are written lines; the chosen one is underlined with a brush stroke.
  - **Hearts are marks**: her wing, cut in a row. A lost one is scraped out.

**Not converted yet** (listed in `ART.md`, in order): Rowan, Thane, Mirelle, Vael, the sisters and Corvin are still
on the old shared body; so are the wyrms, spies and Shadow. Portraits, the title, pause menu and journal keep their
old look. Only the Ring has a set piece.

## Not yet checked

Tested by automated checks and a full bot playthrough only. Not yet played by hand or on a real phone.
