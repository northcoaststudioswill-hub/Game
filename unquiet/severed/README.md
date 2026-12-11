# Severed Identity

A character construction, rendering and animation system for **Unquiet**, built on Three.js.
One body, four layers: **Self** (sculpted anatomy), **Identity** (garments, tape), **Control** (wires and black pigment), **Echo** (delayed second bodies and their shadows).

`play.html` is **Unquiet**, the roguelite played with these characters. `index.html` is the character lab.

Open either through a web server (it uses JavaScript modules, so opening the file directly will not work).

| File | What it holds |
| --- | --- |
| `si-build.js` | Sculpts bodies, heads, hands and garments as distance fields, meshes them once, and skins them to the shared skeleton |
| `post.js` | The look: one pass over the frame. Bloom that lifts only coloured light (fire, lamps, glints, teal flame), a per-place grade, a vignette that deepens as Ode weakens, and colour fringing on big hits. Off on low quality |
| `rocks.js` | Four irregular stone shapes shared by the rubble, the camp's fire ring and the salt boulders |
| `si-mat.js` | The surface shader (skin, fabric, tape, hair, concrete, control pigment, grain), the Echo silhouette and the projected shadow |
| `si-anim.js` | The actor: movement personality, controlled movement, stilling, fabric springs, momentum lean, footfalls, idle habits, layered clips, the lampbearer weapons (Torch, Wick Pike, Wire Hooks, Bellbreaker, Kesh's antlers) and their streaks, Echo and shadow driving |
| `si-clips.js` | Authored action clips (anticipation, contact, follow-through, recovery): Ode's three-hit combo, hurt, dash brake, collapse, rising, the Stilled chop, the Bellwarden slam, the Cantor's cast and point, idle habits |
| `cast.js` | Ode, Calder, Hollis, Orsolo, a Citizen, one of the Static and Sable, plus the Stilled and the Bellwarden: body, face, wardrobe and movement |
| `main.js` | The lab scene, camera and controls |
| `game.js` | The game: the camp and its people, Halcyon's districts, the Stilled (with Glazers and Penitents), Lantern Moths, Bellwardens, Cantor Orsolo, gifts from five givers, friends met on the road, Vesper, Kesh, Hollis's hold, deflect, double dash, embers, save slots, music hook |
| `fx.js` | What attacks look like: floor telegraphs (craze, bell-mouth, the Cantors' seal), rings of sound drawn by one shader, and a model for each thing thrown at Ode |
| `hub.js` | The camp on the Saltreach: layout, Pell's bench, Sable's post, Kesh's den, Vesper's rock |
| `levels.js` | The four districts and Orsolo's gate: room layouts, waves, hazards |
| `dialogue.js` | Everything the camp says, and what they say when they meet Ode out in Halcyon |
| `lyrics.js` | Ode's letters (the file keeps its old name) and the lines the Static paint on walls |
| `collect.js` | Signal tapes and lost things |
| `visions.js` | The scenes: eighteen short cutscenes (after Wardens, Cantors, the gate, a new district, a fall, a win, or back at camp), the reel that replays them, and the signal bleed that cuts them into a fight |
| `stage.html`, `stage.js`, `stage-drums.js`, `stage-face.js` | The Stage: the cast as a band, with cameras, lyrics, faces, a drummer and the scenes as B-roll |
| `vista.js` | Far-off Halcyon, the torchbearers and the watchers used by the scenes |

## Not built yet
Individually jointed fingers (hands swap between four sculpts from open to fist), forearm twist, distance-based detail levels (phones and lower detail settings use coarser heads, wires, and one-piece hulls for shadows and echoes).

## Lab keys
`J` plays the next strike of the combo, `Space` dashes, `1`–`6` pick a character. From the console, `__si.play('slam')` plays any clip from `si-clips.js` on the selected character.
