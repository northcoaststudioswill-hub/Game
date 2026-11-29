# Greybox Joint Rig

A grey box test level with a 77-joint skeleton you can run around in. Open `index.html` in a browser; no build step.

Press **H** (keyboard), **View** (Xbox) or the **Controls** button for the full list in the game.

| On foot | Keyboard + mouse | Xbox controller | Touch |
| --- | --- | --- | --- |
| Move | WASD / arrows | Left stick | Left thumb (stick appears where you touch) |
| Look | Drag, wheel to zoom | Right stick | Right thumb drag |
| Jump / wall jump | Space | A | JUMP |
| Sprint | Shift | RT or click left stick | SPRINT (toggle) |
| Crouch, or slide while sprinting | C | B | CROUCH |
| Roll (front flip in the air) | Q | RB | ROLL |
| Emotes | 1-9 | D-pad, right stick click for more | Emote |
| Ride the ocelot / pet the dog / get off | E | X | RIDE / PET |
| Throw the ball (again: back to your hand) | T | LT | Throw ball |
| Pose mode | P | Hold View | Pose mode |
| Call the ocelot | G | LB | Call ocelot |
| Dog trick (next one each press) | V | Y | Dog trick |
| Sound on / off | M | - | Sound |
| Joint names | J | - | Joint names |
| Controls | H | Tap View | Controls |
| Reset | R | Menu | Reset |

**Moves:** roll, sprint-slide (fits under the crouch gate), wall jump off any wall you touch in the air,
a front flip, a squash on hard landings that briefly slows you, arms out for balance on narrow beams and posts,
and the head turning toward where the camera looks.

**Emotes:** 1 wave, 2 cheer, 3 sit cross-legged, 4 dance, 5 point, 6 bow, 7 lie down, 8 T-pose (every joint at zero,
for checking the rig), 9 my pose (whatever you saved in pose mode). Moving ends one. Stand still for 8 seconds and the skeleton fidgets: stretches, looks at its
hand or shrugs.

## The Shiba

The Shiba Inu from the rig sheets is your companion. It heels behind you (and runs underneath when you ride the
ocelot), trots or gallops to keep up, hops small obstacles, swims, and catches up if it gets left far behind.
When you stop it sits, then lies down; it barks now and then, wags harder when it is happy, plays when you
dance or cheer, and shakes off after a swim. Stand next to it and press ride (E / X / PET) to pet it.

**Fetch:** throw the ball (T / LT / Throw ball) and the dog runs for it and brings it back. The ball bounces off walls,
rolls and floats. Walk over it to pick it up, or press throw again to bring it straight back to your hand.

**Tricks on command** (V / Y / Dog trick, the next one each press): sit, down, paw, beg, roll over, play dead
and spin. If the dog is a few metres away it comes to you first. Sit and down hold until you walk away.
**Riding along:** get on the ocelot with the Shiba nearby and it hops on and sits behind you, ears back in flight.
It hops off when you do, or when you throw the ball.

## Sound

Footsteps (yours, the ocelot's heavy ones, the dog's light ones), jumps, landings, splashes, barks, the roar,
wingbeats, ring and flag chimes, throws, bounces, the call whistle and the zipline. Everything is synthesised with
Web Audio, so there are no sound files. It starts after your first key, click or tap; M or the Sound button mutes it,
and the choice is remembered.

## Pose mode

Press P (hold View on a controller, or the Pose mode button) and everything freezes. Pick any joint on the skeleton,
the ocelot or the Shiba by clicking or tapping it (or with [ and ], or the d-pad), then rotate it:

| | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Rotate X / Y / Z | W S / A D / Q E (hold Shift for fine) | Left stick / LB RB | The − and + buttons |
| Next character | Tab | D-pad up and down | The name button |
| Reset the joint | Backspace or Space | A | Reset joint |
| Leave | P or Esc | B | Done |

The panel also has **Reset all**, **Mirror L→R** (copies every left joint onto the right, mirrored),
**Save as my pose** (the skeleton's becomes emote 9 and the ocelot's becomes its emote 7; saved in this browser)
and **Copy JSON** (the rotations of every posed joint, in radians, keyed by joint name).

## Climbing, swimming and diving on foot

- **Green walls are climbable.** Walk or jump into one to grab it; the stick climbs up, down and along it.
  Push up at the top to pull yourself over. Jump kicks you off backwards; crouch lets go.
- **Ledges:** walk into anything up to 1.3 m tall to vault onto it; jump at anything up to 2.25 m above your feet
  to grab the edge and pull up. Swim into a pool edge to climb out.
- **Diving:** while swimming, hold crouch (C / B / CROUCH) to dive and jump to swim back up.

## Where to go

| Area | Where | What's there |
| --- | --- | --- |
| Climbing gym | south-west | green towers 4, 7 and 11 m tall, a 12 m wall to climb along, ledges from 1.2 to 2.4 m |
| Jump course | south | posts with 1.5 to 3.5 m gaps, stepping stones in the air, a green tower at the end |
| Mount course | east | five 2 m steps up to 10 m, and a gallop run of 3 m platforms with 5, 8 and 11 m gaps |
| Lake | north-east | beach ramp, an arch to dive under, a green diving tower with a board |
| Swim channel | north-west | 4 m deep, with a wall across it you have to dive under |
| Sky | everywhere | 10 rings in a loop, two towers (the shorter one is green) and a ledge 22 m up |
| Elevator | south-east of the gate | a 3 m platform that rides 8 m up to a deck, waits 2 s, and comes back down |
| Ziplines | elevator deck, green tower | jump up and grab the cable: one runs to the end of the gallop run, one drops you in the lake |
| Raft | lake | drifts back and forth; climb on from the water |

15 rings (10 in the sky, 5 in the water) and 10 flags on high tops count toward the tally in the top-left panel.
Either skeleton can collect them. What you collect is remembered in this browser; the controls panel has a
button to clear it.

## The mount

The giant flying ocelot from the rig sheets waits near the lake. Walk up to it and press ride.

| On the mount | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Steer | WASD | Left stick | Left thumb |
| Walk / gallop | Shift to gallop | RT | SPRINT |
| Jump, then jump again in the air to take off | Space | A | UP |
| Climb (flying) or swim up (underwater) | Hold Space | Hold A | Hold UP |
| Dive (flying or swimming) | Hold C | Hold B | Hold DOWN |
| Leap out of the water | Space at the surface | A | UP |
| Dash: pounce on land, barrel roll in the air, burst in water | Q | RB | ROLL |
| Ocelot emotes | 1-6 | D-pad, right stick click for more | Emote |

**Ocelot emotes:** 1 roar (the rider punches the air), 2 rear up, 3 sit, 4 lie down (sphinx), 5 play-bow stretch with a
yawn, 6 wet-dog shake. It shakes by itself after a swim. Left alone it sits after 5 seconds, grooms a paw, then lies
down. **Call** it and it walks, gallops or flies to you, across water too, and lands beside you.

It lands by itself when you fly low without climbing. In the lake it swims at the surface and dives on command,
and a jump at the surface launches it out (press jump again to fly off). The camera swings behind it in the air and
in the water unless you move the camera yourself. On foot you can swim in the lake too: jump to climb out over the rim,
or walk out up the beach.

## Joints

Head, neck, four back joints (`spine1`-`spine4`) and the pelvis down the middle. Each side then has:

- collar bone, shoulder, elbow, wrist, hand, and three joints in each of five fingers
- pelvis side, hip, knee, ankle, ball of the foot, and two joints in each of five toes

Left joints are blue, right are red, the spine is amber.

## Editing

Everything is in `greybox.js`, in labelled sections:

- `TUNE` – speeds, jump, gravity, step height, camera
- `buildLevel()` – the level, made of `box(x, y, z, w, h, d)`, `climbBox(...)` (green, climbable), `ramp(...)` and
  `pool(...)` calls; one grid tile is 1 m. `placeGoals()` holds the ring and flag positions
- the `J(...)` list – the skeleton: joint name, parent, offset from the parent in metres
- `pose()` – the procedural idle / walk / sprint / crouch / jump animation, one rotation per joint;
  `poseSwim()`, `poseRider()`, `poseClimb()`, `poseRoll()`, `poseSlide()` and `poseEmote()` (every emote and fidget)
- `mountEmotePose()` – the ocelot's emotes and idle behaviours; `CONTROLS` – the in-game controls panel
- `DG`, `updateDog()`, `poseDog()` – the Shiba's speeds, behaviour and animation; `updateBall()` – the ball
- `PM`, `poseTick()` – pose mode
- `mover(...)` and `zipline(...)` (just after `buildLevel()`) – moving platforms and ziplines; `sfx()` – the sounds
- `MT` – the mount's speeds, jump, flight and swim numbers; `updateMount()` its movement; `poseMount()` its animation

`vendor/three.min.js` is three.js r160 (MIT).

## Creature rig sheets

`sheet.html` draws the skeletons in `creatures.js` with every joint named: a Shiba Inu (72 joints, real size)
and a giant flying ocelot (121 joints, a cat at 4.5x with bat-style wings). They use the same `J(...)` joint
format as the humanoid, so they can be dropped into the level later.
