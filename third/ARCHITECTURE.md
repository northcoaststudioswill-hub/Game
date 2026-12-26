# SALT: design lock and technical contract

## The game
A dead salt plain under a low red sun. **Ansa** (long black coat, one steel blade on her right heel) skates out to look for her sister, who walked onto the salt a year ago. Three **walkers**, tall as cathedrals, wander there, in view from the first second. Fast, elegant, uneasy. About 20 to 25 minutes, one open place, any order, no loading. Almost no words.

### The verb: CLOSE THE LINE
- **Skate** (stick). Pushing off from 6 m/s to about 17; carving curves keeps and builds speed, straight lines slowly lose it. The heel blade leaves **the cut**: a thin red line that stands up as a low blade of salt so you can read it from behind. It is always on. **LIFT** (hold B): heel up, no cut, no trail.
- **The cut closes by itself** when she comes within about 2 m of her own line. The shape inside comes **loose**: it trembles, its edge bleeds red, for about 0.7 s. **She is on it: it shoots UP** as a pillar with her on top (small loop, tall and thin, up to about 16 m; wide loop, broad and low). **She is off it: it DROPS**, with whatever stood there. Jump at the top of the rise and the pillar throws you. Pillars and pits **stay**: by the end the empty plain is a landscape you made.
- **JUMP** (A), coyote and buffer generous. From pillar to pillar, onto ribs, sheds, walkers. Landing on a slope or a pit wall turns fall into speed.
- **There is no attack.** What you want gone must be inside a closed line. What you want to reach, you raise the ground to.
- Mash test: tiny circles all the time only make thin low stubs, cost all speed, and she catches you.

### The one who follows: the sister
She runs **your line**, from its oldest end, never faster than she must be. The cut heals behind her: you always see her as the place where the red ends. Same height, same run, same skeleton as Ansa, slightly wrong: head never bobs, arms late. She does not leave the line. LIFT breaks it: at its end she stops, turns her head, and walks straight at you, slowly, until she steps on a newer cut. She falls into no pit; she climbs out. Each fallen walker makes her faster.
Her touch: **salt**. Part of the black coat turns white and hard. Four touches and Ansa stands still for ever. **The statue stays in the plain**, in the pose she died in, for the rest of this save; you wake at the last fire. A **fire** (salt workers' braziers, few, on high or awkward ground) burns the salt off the coat.

### What else lives here (Knox): they hate the line
**Scuffer**: drags a rake, rubs your cut out as it walks. **Hopper**: a stilted bird that jumps lines, so only a loop that closes while it is in the air catches it. **Starer**: a salt figure that moves only when it is behind you, not when you look. Each forces a different shape. Small numbers, wide spaces, always readable: reader bot first.

### The three walkers
1. **The Table**: four legs, slow, a flat back with a chapel on it. Loop a planted foot: it sinks, it stumbles. All four, or one loop round everything, and it kneels. Up its neck; at the top a red seam: skate along it.
2. **The Heron**: two endless legs, strides 60 m, never still long enough. You need height: raise pillars in its path and leap on.
3. **The Rib**: a long low thing with thirty legs that runs in curves and **draws its own line. It closes its circles round YOU.** Get out, or be raised and use it.
A walker that lies down stays as land: a mesa, a bridge, a wall. The sun sinks a hand's breadth each time, shadows grow, she gets faster.

### The end
The sun is on the edge. Only she is left. Draw the largest circle you have ever drawn, round both of you. It will not close while you run. **Stand still.** Let her come down the line. Everything you learned says run. She reaches you and takes your hand. The line closes. No pillar, no pit: the whole plain sinks a hand, softly, and it is night, with the first stars over it, and two people walking home on one line.

### The night (Vera, `night/index.js`, `?level=plain&night=1`)
By day the line cuts, by night it leads. After the walk the stick is hers again: her sister skates at her hand, a white moon stands where the sun stood, the line burns and closes nothing. A walker you pass gets up (`W.wake()`) and walks beside you; you slow to its step (`G.night.boost`). Led into the old ring it kneels in its seat. After the third the sun comes up, the lens rises, and everything ever drawn (`stats.trace`) draws itself again. `G.night.stay()`: free skating with her. Holding LIFT at night: the two turn round each other; let go and fly. Event `night {step: begin lead call up seat spin fling dawn above free}`. No enemy, no failing.

### Look (Vera)
White crust, black figures, and under the crust everything is red: cuts, pit walls, pillar sides, the sun. Three colours and their greys, shadows a hundred metres long, so a walker's shadow reaches you before it does. No outlines, no haze, no halftone, no patterns, nothing cute. Sharp, bare, enormous. Speed must be readable at LOW quality from cracks, grain, small stones and shadows. Foreground from the first second: the abandoned salt works (sheds, rakes, narrow rails, wind towers, telegraph poles, heaps, dry pans) and the ribs of an older walker. No sea, no ships.

### Sound (Echo)
The blade's hiss, pitched by speed. Wind. A walker's step you feel before you hear it. And footsteps exactly like yours, a little late. A bowed, low, sparse score. A loop closing: every sound stops for a tenth of a second, then the crack. Every frightening sound has a visible twin.

## Tech
Plain ES modules, Three.js r180, metres, Y up, no build. Plumbing may come from ../encore/game/src (input shell, quality steps, compile, loading page, save), nothing visible or audible. `node tools/serve.mjs`; URL: `level=plain|gym`, `at=<place>`, `walkers=0..3` (how many already lie down), `q`, `test=1`. A module default-exports `create(G)`, returns `{ ready?, levelStart?(level), levelEnd?, step?(dt), frame?(dt, dtReal), ...api }`, stored as `G[key]`; entities `{object?, step?, frame?, dispose?}` from `G.spawners[type]`. Read `game/src/main.js`, `core/game.js`.
Paid for already: freeze numbers early; film from the game camera before decorating; reader bot before masher; a journey test from day one that checks what is ON SCREEN by playing in from the first screen; compile without blocking; under 25 programs, 250 calls, 600k triangles; check a copy before saving.

| key | files (owner) | public API |
|---|---|---|
| input | player/input.js (Juno; touch Echo) | `move look jump/lift/pause {down,pressed,released}`, `override(obj)` incl. `{world:{x,z}}`, `touch`, `device` |
| ground | ground/index.js (Juno) | the plain itself. `height(x,z)`, `normal(x,z)`, `surface(x,z)`; `loose(poly)`, `raise(poly,h,rate)`, `drop(poly,d,rate)`; `shapes [{id,poly,h,target,kind:'pillar'\|'pit',centre,area}]`; `cutable(x,z)`; `raycast`; writable grid (about 0.5 m) for collision, crisp polygons for drawing; `save()/load()`. Solid props and walkers: `physics` as before (`setStatic addMover capsule raycast`), with `ground` as the floor |
| physics | player/physics.js (Juno) | BVH for props plus movers |
| line | player/line.js (Juno) | `points [{x,y,z,t}]`, `head tail length`, `closing` 0..1 with a preview polygon, `cutAt(pos,r)` rubs out, `breaks`, emits `loop` |
| player | player/player.js (Juno) | `pos vel facing yaw speed lean grounded state ('idle skate carve jump rise fall land slide lifted hurt salt still cine') stateTime coat 0..4 touch(from) warm() teleport revive setCine metrics` |
| cam | player/camera.js (Juno) | rises and widens with the open shape so you always see it, never rolls; `snap shake kick focus release` |
| hunter | hunter/index.js (Knox, drawn by Pip) | `pos, on (line parameter), mode 'line'\|'walk'\|'wait'\|'hand', gap (seconds behind)`, `wake sleep` |
| foes | foes/*.js, foes/walkers.js (Knox: behaviour; Pip: bodies and gaits) | scuffer hopper starer; `walkers [{name, state, feet:[{pos,planted}], seam, down}]` |
| world | world/index.js, kit.js, plain.js (Moss) | `build(id) -> {id, root, spawn, colliders, movers, places:[{name,pos,r}], fires:[pos], base(x,z) gentle relief, uncut:[poly] (rock, rails), entities, cameraZones, bounds}`; about 900 m across, soft edge that turns you back |
| art | art/*.js (Vera) | `material prop`, draws the crust, cuts, loose shapes, pillars, pits from `ground` and `line`; `sun(0..1)`, `render resize compile`, quality steps |
| fx, chars | chars/*.js (Pip) | Ansa and the sister on one skeleton, coat as cloth that turns to salt by quarters, statues `chars.statue(pose)`, walkers' bodies, small foes, salt dust, cracks, shards; story scenes `chars/story.js` |
| audio, ui | audio/*, ui/* (Echo) | sound in code; almost no HUD: the coat is the health; title, prompts, pause, settings, assists, touch (one stick, two buttons), credits, loading page, save |

Events: `state level:start place {name} fire {pos} player:push|jump|land {speed}|lift {on} line:near {gap} loop {poly, area, on:bool, centre} loop:up|down {shape, h, caught:[..]} hunter:wake|near {gap}|lost|walk|touch {coat} statue {pos} warm foe:tell|caught {type,pos} walker:step {name,pos,w} walker:stumble|kneel|down {name} sun {v} last {step} story {step} ending`.

## Ears, hands and doors, added in the second session (Finn)
- **The line sings** (`audio/index.js`, `sing`). By day every eighth of a circle is one step up a scale built on the root of Echo's drone (`line.drone`, `ROOTS`); a ring closed is answered by `chord(up, big, delay)`; the other way round starts a new phrase; heel up is silence. The sister hums the same notes `gap` seconds later through the list `mine`, like every other sound. By night (`G.night.on`) the line walks through `SONG`, a note is `beats * 8.5` metres long, so speed is tempo; a following giant's steps hum root, fifth or third. Event `line:note {k, n, pos}`. API `G.audio.note(midi, {hum, gain, delay})`, `tune(0..3)`, `chord`.
- **Small speaker**: on a touch device (`settings.speaker` 'phone' or 'big') deep sounds (`DEEP`), the score and the great blows go through a highpass and a wide lift at 620 Hz, and a giant's step gets a knock. Check: put a recording through `highpass=450` twice and compare loudness.
- **Rumble**: `G.input.rumble(strong, weak, seconds)`; `ui/feel.js` turns events into it, big things on the deep motor, blade and sister on the light one. On a phone only strong ones vibrate.
- **Which pad**: `G.input.thePad()` is the last standard pad somebody touched. `touch.tapped` keeps a tap that was shorter than one slow frame.
- **Screens**: glyphs in `ui/icons.js` (`PAD`), the foot line says what A and B do, only with a pad. A screen that fades out can no longer be tapped. Ending: signature on `night {step:'above'}`, then 'Stay with her' (`G.night.stay()`) or 'Walk out again'; 'The night' stands on the title once `best.done`.
- **Test with real hands**: `HANDS=pad node tools/test-journey.mjs`, `HANDS=touch ...`: the bot's wishes go through a faked pad or through fingers on the touch layer.
