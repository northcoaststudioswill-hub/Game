# Starhaven v0.8.0 — A sharper hero, and depth (Nov 28, 2026)

The Prologue through Chapter 4.

**Play:** open `starhaven-v0.8.0.html` in a browser, or use the shared Claude link. **This folder is frozen. Never edit it.**

## What changed

The first pass of the graphics overhaul: a sharper hero, defined weapons, depth in the world, and a new movement
technique. Still a sidescroller.

- **Wren in high definition.**
  - The game used to draw everything at 320 pixels tall. Now the scenery is drawn at that size and laid down once,
    and **Wren, her weapons, her shadow and the effects round her are drawn on top at twice the sharpness**. Her own
    figure is drawn three times finer still and laid in smoothly.
  - **Her figure is redrawn:** shaped limbs with a shaded side, a tunic that narrows at the waist, a belt with a
    buckle and pouch, sheaths on her hip, bracers, knee guards, cuffed boots with soles, a two-layer cloak with fold
    lines and a trimmed hem, a plaited braid with a flying ribbon, and a face with a lash line, iris and lips.
  - **Starborn Wren** adds star-steel: a shoulder plate, steel bracers and knee guards, silver lacing, and more
    stars in her cloak. Earthborn Wren keeps plain leather.
- **Defined weapons.**
  - **Daggers:** a leaf-shaped blade with a bright edge, a bevel and a fuller, a crescent guard, a wrapped grip and a
    star pommel. Star-steel once she is Starborn, plain hunting steel before.
  - **Bow:** a true recurve with thick limbs that flick out at the tips, a wrapped grip, and an arrow on the string
    when drawn. The starbow is dark ash with silver tips.
- **Depth in the world.**
  - **Ground blocks have a top face**, seen a little from above. People stand on its near edge, walls cast a
    shadow onto it, and the far corners are cut back where a block ends.
  - **Starhaven's houses have side walls** that show on the side away from the middle of the screen and swing
    round as you walk past.
  - **Wren casts a shadow** straight down onto whatever is under her. It shrinks and fades as she rises.
- **New movement: the wall kick** (Starborn Wren only).
  - Hold toward a wall in the air and she **catches on it and slides down slowly**.
  - Press JUMP and she **kicks off it, up and away**, and gets her air dash back.
  - One kick per wall until she lands, unless she kicks off the wall facing it: two walls close together can be
    climbed, one cannot.
  - A help card explains it the first time, and it has its own pose.
- **A safety valve for slow phones:** if drawing sharp takes too long on a device, the game drops back to the old
  resolution by itself.
- **Speed:** in the software speed test (which is harsher than a phone's graphics chip) this build runs at about
  two-thirds of v0.7.0's speed. That is the cost of the sharp layer, and the reason for the safety valve.

## Not yet checked

Tested by automated checks and a full bot playthrough only. Not yet played by hand or on a real phone. The sharper drawing in particular needs a look on a real phone, for both looks and speed.
