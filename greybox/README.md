# Greybox Joint Rig

A grey box test level with a 77-joint skeleton you can run around in. Open `index.html` in a browser; no build step.

| | Keyboard + mouse | Xbox controller | Touch |
| --- | --- | --- | --- |
| Move | WASD / arrows | Left stick / d-pad | Left thumb (stick appears where you touch) |
| Look | Drag, wheel to zoom | Right stick | Right thumb drag |
| Jump | Space | A | JUMP |
| Sprint | Shift | RT, LT or click left stick | SPRINT (toggle) |
| Crouch | C | B | CROUCH |
| Ride / get off | E | X | RIDE (shows when you are next to the mount) |
| Joint names | J | Y | Joint names button |
| Reset | R | Menu | Reset button |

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
- `buildLevel()` – the level, made of `box(x, y, z, w, h, d)` and `ramp(...)` calls; one grid tile is 1 m
- the `J(...)` list – the skeleton: joint name, parent, offset from the parent in metres
- `pose()` – the procedural idle / walk / sprint / crouch / jump animation, one rotation per joint;
  `poseSwim()` and `poseRider()` for swimming and riding
- `MT` – the mount's speeds, jump, flight and swim numbers; `updateMount()` its movement; `poseMount()` its animation

`vendor/three.min.js` is three.js r160 (MIT).

## Creature rig sheets

`sheet.html` draws the skeletons in `creatures.js` with every joint named: a Shiba Inu (72 joints, real size)
and a giant flying ocelot (121 joints, a cat at 4.5x with bat-style wings). They use the same `J(...)` joint
format as the humanoid, so they can be dropped into the level later.
