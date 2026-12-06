# Severed Identity

A character construction, rendering and animation system for **Unquiet**, built on Three.js.
One body, four layers: **Self** (sculpted anatomy), **Identity** (garments, tape), **Control** (wires and black pigment), **Echo** (delayed second bodies and their shadows).

`play.html` is **Unquiet**, the roguelite played with these characters. `index.html` is the character lab.

Open either through a web server (it uses JavaScript modules, so opening the file directly will not work).

| File | What it holds |
| --- | --- |
| `si-build.js` | Sculpts bodies, heads, hands and garments as distance fields, meshes them once, and skins them to the shared skeleton |
| `si-mat.js` | The surface shader (skin, fabric, tape, hair, concrete, control pigment, grain), the Echo silhouette and the projected shadow |
| `si-anim.js` | The actor: movement personality, controlled movement, stilling, fabric springs, momentum lean, footfalls, idle habits, layered clips, the Rattle and its streak, Echo and shadow driving |
| `si-clips.js` | Authored action clips (anticipation, contact, follow-through, recovery): Ode's three-hit combo, hurt, dash brake, collapse, rising, the Stilled chop, the Bellwarden slam, the Cantor's cast and point, idle habits |
| `cast.js` | Ode, Calder, Hollis, Orsolo, a Citizen and one of the Static, plus the Stilled and the Bellwarden: body, face, wardrobe and movement |
| `main.js` | The lab scene, camera and controls |
| `game.js` | The game: the Static's camp, Halcyon's districts, Stilled, Lantern Moths, Bellwardens, Cantor Orsolo, gifts, tones, music hook |

## Not built yet
Individually jointed fingers, forearm twist, distance-based detail levels.

## Lab keys
`J` plays the next strike of the combo, `Space` dashes, `1`–`6` pick a character. From the console, `__si.play('slam')` plays any clip from `si-clips.js` on the selected character.
