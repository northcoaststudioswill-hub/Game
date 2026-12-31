# A: MIRROR SEASON
The sea drained to a finger of water, so the ground is the best light in the game. The sun has stopped a hand above the horizon and never sets. Half the resort still has power, and every lit thing is lit twice.

**The rule.** Materials are nearly neutral. Colour comes from a lamp, the sun or the sky, or it comes back off the water. If a surface needs a brighter swatch, it needs a light instead.

**Palette (sources, not swatches).** Sun `#ff8a45`. Neon gas `#ff3a16`, argon `#38b6ff`, tired bulbs `#ffb35c`, mercury street lamp `#9fe8d8`. Sky: apricot at the sun, rose beside it, violet behind you, deep teal overhead. Red neon = somebody owns this. Blue = the hotel. Bulbs = the way.

**Light.** One low sun, long shadows. Image light baked from the same sky, with its underside taken from the water. Up to seven lamp lights near the player. The ring is an arch in the sky and the water closes it into a circle. The clock now changes cloud and power cuts, not the sun; "night" is when the signs go out. **This changes the day and night loop, so it needs the owner's yes.**

**Materials.** Salt under water: crack lips break the surface near the shore. Suit shell: scuffed enamel. Soft parts: woven, matte. Everything is dark and glossy for its bottom half metre. Painted steel stays rough, rust rougher, bare steel is the only metal.

**What changes**
- *Suits:* twice the sides on every limb, smoothed edges, weave, chipped shell, wet boots. Next: real glove fingers, visor glass that reflects the sun.
- *Props:* promenade lamps with bulb strings that lead to the wheel, loungers, parasol ribs. Next: the trunks need proper crowns; they are the weakest thing in frame, and far ones still switch to a cap.
- *Signs:* GRAND HOTEL on the tower with dead letters. The missing O is on a hut roof: you can see who robbed the hotel. Rings spread from every foot, so ripples give people away.
- *Camera:* lock-on pitch drops from 0.40 to 0.17 so fights keep the horizon and the reflection.

**Numbers.** Sun elevation 8°, intensity 5.2, exposure 0.82, ACES. Water level 0.10 m, land terraces 11 m cut to 3.4 m, salt relief cut to 16%. Water reflectance 0.045 rising to 1 (power 3.4, a little stronger than real water). Mirror pass at 75% size. AO half size, radius 0.7 m. Bloom 0.30 above 1.5. Sun shafts 0.11. Fog 560 m.

**Cost and honesty.** The heavier picture costs 190 draw calls and 486k triangles with mirror, shadow and AO passes counted, against a budget of 500 and 1.5 million. Frame rate has **not** been measured on a real graphics card; this machine draws in software. The mirror is a second drawing of the scene: first thing to shrink on Medium, off on Low. Shadows are one 2048 map round the player, not cascades yet. Both pictures come from the running game with its own camera code and models; I placed the actors, froze the fight, built the hut with the game's own function and hid one barrel that stood in front of the lens in a2.

Rerun: `ONLY=a1,a2 W=1920 node run.mjs`
