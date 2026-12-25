# HOLD MY HAND: design lock and technical contract

## The game
Summer, long ago, a walled town. People began to dance and cannot stop. Two sisters come through the gate at dusk to reach the cathedral on the far side: **Margit**, nineteen, tall, rust-red skirt, and **Lis**, eleven, small, bone-white dress. Their hands are locked. One unbroken take, dusk to dawn, about 25 minutes. Frightening, elegant, tender. Never gory, never cruel to the sick. No words on screen beyond prompts and place names carved like a broadsheet.

### The verb: PIVOT (one button)
Two bodies, one arm length (Juno's number, about 2.3 m between them).
- **Run** together (stick), 7 m/s, side by side. **HOP** (A): a small leap together, 1.6 m.
- **PRESS and hold B: PLANT.** The sister with a foothold in reach plants her feet: ground, wall, post, chimney, gutter, beam, cart, a dancer's shoulder. The other **swings** round her through the air at the speed you had. On ground, posts and chimneys the swing is level and tilts up with speed; on beams and gutters it is a vertical wheel. The stick chooses the side.
- **RELEASE: FLY.** Both leave on the tangent, hands still locked, up and along. Generous: released within a small window of the stick's heading it goes exactly there (CLEAN: a little more speed). Press again in the air and whoever has a foothold in reach plants. Plant, whip, fly, plant: faster every time, to about 20 m/s. That is how you cross roofs, climb, and never touch the street.
- **FULL CIRCLE** (keep holding): after 360 degrees the ring closes. Every dancer inside it stops, sits down and sleeps. Heels at speed also knock a piper off his stilts. **Past a turn and a half the foot slips**: stumble, speed gone.
- **GRIP is health.** You see it in the hands themselves: wrists, palms, fingers, fingertips. Pipers reaching in, hard falls and too long inside the crowd loosen it; a rest (a doorway with a lamp, sleeping people nearby) or a CLEAN closed circle tightens it. Lost: you are pulled apart and have a few seconds to run to her outstretched hand, or you go back to the last rest.
- **The crowd is the sea, the roofs are the shore.** In the street the dance pulls: your own feet pick up the step, steering sways, grip loosens. You are never killed by it.
- Mash test, day one: tapping B gives tiny quarter swings that go nowhere and never close a circle. A player who only holds, slips.

### The night (one map, about 260 x 160 m, gate in the south, cathedral in the north; you cross it winding, and see it all from the first roof)
1. **The Gate** (dusk): a few dancers, funny at first. Learn run, plant, fly, circle in a safe yard.
2. **Tanners' Row**: narrow streets, washing lines, first roofs, gutters, chimneys. First piper.
3. **The Market**: stalls, awnings, carts, a thousand dancers; scaffold tower. Pipers in pairs.
4. **The Mill and the Bridge**: turning wheel, hoists, houses on the bridge, everything moves.
5. **Midnight, the Square**: the Master, a tall dancer in a mask who never tires, takes Margit's hand. Your hands are torn apart. This must be the worst moment in the game.
6. **Alone** (Lis, streets at knee height, the crowd is a forest): walk, hop, duck under arms. B now means TAKE A HAND. The smith: heavy, always plants, throws you far. The widow: slow, the crowd opens for her. The stilt-maker's boy: plants high on walls. Each one woken joins your line.
7. **The Cathedral scaffold**: up with the line, to Margit, who does not know you. Take her hand anyway.
8. **The Circle**: both sisters, everyone you woke, the whole square. One held button. Silence. Dawn. They walk home; or they sleep, still holding hands.

### Look (Vera): a woodcut
Carved, not drawn: light is what has been cut out of black wood, in lines that follow the form. Four inks: soot black, bone, rust, bile green, and torch fire as the only glow. No outlines round things, no halftone, no paper-comic feel, no blue night, no haze: nothing like the other two. The sky is carved too, and turns with the hours. Faces are simple and serious. **Reserved:** Margit's red skirt and Lis's white dress are the two shapes you can always find. Pipers: tall, bile green, the only ones whose movement is not in step. Footholds in reach show a small carved spark.

### Sound (Echo)
A drum, a shawm, and a thousand feet that are never quite together. The closer the crowd, the more they are together. A closed circle takes voices out until, for a moment, there is quiet. When the hands part: only the feet. At the end: nothing, then birds. Everything frightening has a twin you can see.

## Tech
As in the last two games: plain ES modules, Three.js r180, metres, Y up, no build. Take plumbing from ../encore/game/src where it saves time (physics, input shell, quality steps, compile, loading page), nothing visible or audible. `node tools/serve.mjs`; URL: `level=town|yard|gym`, `part=1..8` starts at that part, `q`, `test=1`. A module default-exports `create(G)` and returns `{ ready?, levelStart?(level), levelEnd?, step?(dt), frame?(dt, dtReal), ...api }` stored as `G[key]`; entities `{object?, step?, frame?, dispose?}` from `G.spawners[type]`. Read `game/src/main.js`, `core/game.js`.
Paid for already: numbers frozen early (Moss builds from them); film from the game camera before decorating; reader bot before masher; journey test from day one that checks what is ON SCREEN; compile without blocking; under 25 programs, 250 calls, 600k triangles; `node --check` a copy before saving; no half-saved files in the tree.

| key | files (owner) | public API |
|---|---|---|
| input | player/input.js (Juno; touch Echo) | `move look hop/hold/pause {down,pressed,released}`, `override(obj)` incl. `{world:{x,z}}`, `touch`, `device` |
| physics | player/physics.js (Juno) | as before: `setStatic addMover removeMover raycast groundAt capsule`; plus `foothold(pos, reach) -> {point, normal, kind:'ground'\|'wall'\|'post'\|'beam'\|'edge'\|'shoulder', mover}\|null` from level.footholds and the crowd |
| player | player/pair.js, player/alone.js (Juno) | `mode 'pair'\|'alone'\|'chain'`, `a` and `b` = the two bodies `{who:'margit'\|'lis'\|'smith'\|..., pos, vel, facing, state, plant}`; `hands` (midpoint), `speed`, `state` ('idle run hop swing fly land slip pulled parted reach walk duck rest cine'), `stateTime`, `swing {angle, turns, dir, radius, planted}`, `grip 0..4`, `loosen(n, from)`, `tighten(n)`, `part(cause)`, `join(who)`, `chain [followers]`, `teleport revive setCine metrics`; `pos` = hands on the ground for everyone who needs one point |
| cam | player/camera.js (Juno) | `snap shake kick focus release`; follows the hands, never turns with the swing |
| world | world/index.js, kit.js, town.js, parts/*.js (Moss) | `build(id) -> {id, root, spawn, parts:[{n,name,spawn,bounds}], colliders, movers, footholds:[{kind,a,b?,r}], crowd:[{area, density, step}], entities, lamps, killY, cameraZones}`; carts, wheel, hoists, washing lines, rests |
| crowd | crowd/index.js (Knox, drawing by Pip) | thousands, instanced: `near(pos, r)`, `press(pos)` 0..1 density, `shoulder(pos, reach)`, `sleep(centre, r) -> n`, `wake`, `flow(pos)`; never collide hard, they give way and pull |
| foes | foes/*.js (Knox) | pipers, the Master, reach attacks, the parting, the last circle's rules |
| art | art/*.js (Vera) | `material(name, opts)`, `prop`, `lamp(pos, r)`, `hour(0..1)` dusk to dawn, `render resize compile`, quality steps |
| fx, chars | chars/*.js (Pip) | draws both sisters and partners from `G.player` (hands locked by IK), `dancer` instanced poses for the crowd (animated in the shader), pipers, Master, strangers, story scenes `chars/story.js` |
| audio, ui | audio/*, ui/* (Echo) | sound in code only; hands as the health display, prompts, place names, title, pause, settings, assists, touch (one stick, two buttons), credits, loading page, save |

Events: `state level:start part {n,name} rest {pos} player:hop|plant {who,kind,pos,speed}|fly {clean,speed}|land|slip|step circle {pos,r,n,clean} grip {grip,from} parted {cause} joined {who} hand:take {who} chain {n} piper:tell|reach|caught|fall {pos} crowd:sleep {n} master {step} story {step} ending`.
