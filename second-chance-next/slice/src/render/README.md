# The picture

The calls are at the top of `index.js`. This is how it is made, and how to change it without surprises.

| File | Holds |
|---|---|
| `index.js` | the calls, the three looks, one frame from start to end, the mirror, the check that Dez is in none |
| `glsl.js` | what every shader shares: lamps, their shadows, bounced light, near darkness, rain cover, light in the air |
| `materials.js` | one surface shader with switches, the list of kinds, hanging drops |
| `textures.js` | bricks, setts, asphalt, wool and the rest, drawn by the graphics card when the game starts. Nothing to download |
| `lights.js` | lamps by layer, the big shadow picture, the light volume, the map's distance field, the view from above |
| `fx.js` | rain, steam, a flame, a ring |
| `post.js` | light in the air, glow, the print |

## One frame

1. Shadows: people near the player, from the one to four lamps nearest him. The street's own shadows are drawn once for each lamp and kept until something is shown, hidden or shut.
2. The mirror: the street from under the ground, upside down, at a third or a half of the size. Dez is not in it. When the road clears it shows the layer `look.mirrorLayer`.
3. The picture. 4. Light in the air (not on phones, where a sum does it). 5. Glow. 6. The print.

## Where light comes from

- **Lamps are live.** Each has a cone, a reach and a shadow. At most eight reach one picture: the strongest where the eye is.
- **What comes off things is baked**, for each lamp by itself, into `assets/render/boot/<map>_light.png`: `node tools/bake/light.mjs ferry`. A place every 60 cm knows how much and from where. It lights
  walls and people alike and asks nothing of the geometry: no second set of uv, no matching up. A lamp's power may change without baking again; its place or direction may not.
- **The dark in corners** is worked out from the map's own boxes, once, when the map loads. The dark under people is worked out from where they stand.
- **One light of his own** for whoever matters, on the side the nearest real lamp already is.
- In that minute, what stands in a light's way is the map's boxes and the people, not the finer things drawn. So the picture and the puzzle's proofs cannot disagree, and a lie can shine through what it forgot.

## Colour

Tonight's grey is made in the surface shader: white light is made grey, red light is added on top. So where they overlap there is no third colour. Every surface has a colour underneath
(`tint` in `KINDS`), which is what is seen before the shot and eleven years ago. While colour is going, the print does it, by the alpha of the picture; when it has gone, the shader does.

## Changing the look

`LOOKS` in `index.js`: sky, haze, light in the air, exposure, how much bounce, the key. Change one number, take the same six pictures, look at them side by side.

## Known

- Never seen on a real graphics card. Every tier compiles and draws here in software; how fast it is on a phone nobody knows yet. If it is slow, the first things to turn down are `TAPS`, `MTAPS` and
  the size of the mirror, in that order.
- The mirror is at road height. A puddle on a roof shows the street from the road, blurred enough that nobody has noticed.
- Iron and glass reflect the bounced light and the lamps, not a picture of the street.
- Rain does not wet people more the longer they stand in it.
- `memory` (eleven years ago) has a look but no place to be seen in yet.
