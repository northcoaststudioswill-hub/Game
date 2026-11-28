# Starhaven v0.17.0 — Smoother, and a real run (Nov 28, 2026)

The Prologue through Chapter 4.

**Play:** open `starhaven-v0.17.0.html` in a browser, or use the shared Claude link. **This folder is frozen. Never edit it.**

## What changed

Smoother on phones, and a run that looks like running.

- **Wren's run, rebuilt.** She used to run upright, turned toward the camera, with both daggers held level across her chest in every frame and short shuffling steps. Now:
  - she pitches forward with her head level and looking where she goes
  - she takes a longer stride with a lift at each push
  - her arms swing low against her legs, with the blades held point-down so they swing too
- **Less work per frame:**
  - **People:** each person beside Wren keeps their own finished drawing, redrawn 30 times a second instead of every frame. Their idle movement is slow, so it looks the same. Their outline is made in 4 passes instead of 8.
  - **Grass:** the wind-blown grass is drawn as two strokes instead of one per blade.
  - Together these took the busiest room from 13 to 17 frames a second on the test's phone stand-in.
- **The slow-device safety valve now works on phones.** It used to time only the drawing commands. On a phone the painting happens afterwards, on the graphics chip, so it could miss a phone that was visibly choppy. It now watches the real time between frames, and drops to half-size drawing if they come later than about 45 a second.
- **Two new settings:**
  - **Picture:** Auto (drops to half size by itself on a slow device), Sharp (never does), or Smooth (always half size, the fastest).
  - **Show frame rate:** a small readout in the corner of how many frames a second this device really draws.

## Not yet checked

Tested by automated checks and a full bot playthrough only. Not yet played by hand or on a real phone. To check by hand: turn on Settings > Show frame rate and note the number on a phone; if it is under 45, try Settings > Picture > Smooth.
