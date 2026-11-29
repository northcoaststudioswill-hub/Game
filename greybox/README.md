# Greybox Joint Rig

A grey box test level with a 77-joint skeleton you can run around in. Open `index.html` in a browser; no build step.

| | Keyboard + mouse | Xbox controller | Touch |
| --- | --- | --- | --- |
| Move | WASD / arrows | Left stick / d-pad | Left thumb (stick appears where you touch) |
| Look | Drag, wheel to zoom | Right stick | Right thumb drag |
| Jump | Space | A | JUMP |
| Sprint | Shift | RT, LT or click left stick | SPRINT (toggle) |
| Crouch | C | B | CROUCH |
| Joint names | J | Y | Joint names button |
| Reset | R | Menu | Reset button |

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
- `pose()` – the procedural idle / walk / sprint / crouch / jump animation, one rotation per joint

`vendor/three.min.js` is three.js r160 (MIT).

## Creature rig sheets

`sheet.html` draws the skeletons in `creatures.js` with every joint named: a Shiba Inu (72 joints, real size)
and a giant flying ocelot (121 joints, a cat at 4.5x with bat-style wings). They use the same `J(...)` joint
format as the humanoid, so they can be dropped into the level later.
