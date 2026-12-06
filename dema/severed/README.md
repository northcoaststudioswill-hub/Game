# Severed Identity

A character construction, rendering and animation system for the Dema fan game, built on Three.js.
One body, four layers: **Self** (sculpted anatomy), **Identity** (garments, tape), **Control** (wires and black pigment), **Echo** (delayed second bodies and their shadows).

`play.html` is **Breach the Wall**, the roguelite played with these characters. `index.html` is the character lab.

Open either through a web server (it uses JavaScript modules, so opening the file directly will not work).

| File | What it holds |
| --- | --- |
| `si-build.js` | Sculpts bodies, heads, hands and garments as distance fields, meshes them once, and skins them to the shared skeleton |
| `si-mat.js` | The surface shader (skin, fabric, tape, hair, concrete, control pigment, grain), the Echo silhouette and the projected shadow |
| `si-anim.js` | The actor: movement personality, controlled movement, seizing, fabric springs, Echo and shadow driving |
| `cast.js` | Clancy, Torchbearer, Nico, Keons, a Citizen and a Bandito: body, face, wardrobe and movement settings |
| `main.js` | The lab scene, camera and controls |
| `game.js` | The game: camp, districts, Faithful, Vultures, Choir Brutes, Bishop Keons, boons, embers |

## Not built yet
Ned, individually jointed fingers, forearm twist, fabric streaks on fast moves, dust and debris on contact, distance-based detail levels.
