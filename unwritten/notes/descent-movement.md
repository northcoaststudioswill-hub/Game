# The Descent: how he moves (movement part)

What changed in how he moves for the Descent, what each piece does, and why it is so. All of it lives in
the controller (src/physics/controller.js), the animator and the gait (src/animation/animator.js,
motions.js), the camera (src/camera/thirdPersonCamera.js), the input (src/input/input.js) and the touch
controls (src/ui/touch.js). No new creature, no new word said aloud: this is the body.

## Walking the Makers' stair

- **What it is.** The Makers cut their stair down the escarpment in treads a long stride deep (run 0.78,
  rise 0.5). He walks it: up and down, at a walk, a run or a sprint, without a jump at each tread.
- **What it does.** A step up to 0.55 m is walked (it used to be 0.34); anything taller is a jump and, from
  0.55, a ledge to pull up onto. The controller keeps two heights apart: the tread under his feet, and the
  body. On a stair the body runs along the stair's own line (through the middle of each riser, found from
  the treads he crosses), on a spring fed the line's own rate, so it neither lags nor bobs; it comes onto
  the line before the first tread and rounds off at the foot. Running is slowed to about two thirds going
  up and a little going down; a walk is left alone.
- **His feet.** Each footfall comes down in the middle of a tread, not on its nosing: on a stair the
  stride is stretched or shortened a little (within about a fifth) so the next foot lands mid-tread, a
  little further from the edge going down. A swinging foot is aimed at the tread it will land on, never
  through the one it passes over, and lifted clear of the nosing on the way up. A planted foot is held at
  its tread's height while the body glides on; the hips drop only as far as a leg needs to reach the
  tread below, on a spring, so going down reads as a give at the knees.
- **The camera.** The look-at point keeps pace with him down the stair (it used to trail half a metre
  above him), and going down it tips forward a little so more of the way down is in view; going up, a
  touch the other way. Less of this when the player is steering the camera.
- **Why.** The stair is the level: 96 treads, 48 m down. The Makers built it for people their own size to
  walk, and he is their size, so it should walk like a stair and not like a ramp or a ladder.
- **Low walls.** Something too narrow or crumbled to stand on (not walkable) can no longer be stepped over
  just because it is low: a worn parapet still holds him in.

## Quick hands

- **Dodge.** 0.48 s, about 4.3 m. The first 0.34 s he cannot be touched (`c.invuln`, the old
  `c.invulnerable`); then a recovery. Combat can read `c.dodgePhase` (`'iframes'`, `'recovery'` or `''`)
  and `c.recovery` (seconds of committed recovery left; after a hard landing, the landing's). A dodge
  pressed in the last part of the one before comes straight after it (buffered 0.3 s, 0.12 s between).
  In the dodge's tail a jump, or the stick swung somewhere new, ends it early.
- **Jump.** A shorter wind-up (0.05 s). Pressed up to 0.16 s before landing, it still goes; pressed up to
  0.14 s after walking off an edge, it still goes.
- **Turning where he stands.** The head and shoulders lead, the hips follow, and the feet step round one
  after the other instead of the body spinning on its soles.
- **Why.** The Descent's fights are the souls-like kind: a blow is read and answered with the body. The
  answer has to come when it is asked for, and the window in which he is safe has to be the same every
  time, so it can be learned.

## Sticks and thumbs

- **Controller.** Both sticks are read as a whole (a round dead zone, full a little before the rim), so a
  slight diagonal keeps its direction. The look stick is fine near the centre and quick at the rim, and
  held hard over it picks up a little more speed so a full turn round does not drag.
- **Touch.** Dodge is the large button straight left of Strike, where the thumb rolls without looking;
  Jump above it, Crouch above Strike, the rarer things further out. Every target is at least 46 px. The
  move stick reaches full speed a little inside its ring; pushing past the ring still sprints. The layout
  is one table (`TOUCH` in touch.js), checked on four phone screens for overlaps.

## Measured (headless, scripted input; numbers in the commit messages and the part's report)

On a scripted copy of the stair (one collision box per tread, as firstStratum.js builds them): no leaving
the ground, no stalls, the body within 3 mm of a straight line mid-stair, every footfall within the middle
of a tread, no sole into stone. Controller about 1.8 ground lookups a frame (was 1.0), animator 3.4 (was
4.0).
