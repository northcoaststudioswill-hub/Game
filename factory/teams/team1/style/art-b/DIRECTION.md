# B. STORM SEASON
The winter weather comes in off the empty sea and never quite lands. Photographic, soaked, mended. The world is grey; anything with colour is switched on, or is there to stop you getting hurt.

**Frames:** `b1.png` the shore, `b2.png` a fight at a hut. Both are the running game (`js/storm.js` on top of offseason-3), drawn from its own camera code with free look, HUD off. Poses and positions are staged. The hut was built with the game's own blueprint, plus one lamp I added by its door.

## Palette
Slate `#59666D`, wet salt `#4A4A45`, cliff black `#15181A`, shell white `#C2C1B8`, sun `#FFDFB8`. Everything in the world keeps 20% of its old saturation. Full colour only on hazard yellow `#F0B400`, headlamps `#E6F4FF`, tool cyan, lit windows `#FFCF87`.

## Light
- One low sun, 21 degrees up, ahead and to the left when you face the hotel, so the shore is always lit from behind. Cloud gaps cut it into moving patches on the ground, and the same gaps make the shafts.
- Shade is filled by the sky itself (image light), so a figure in shadow still reads. Rule: the ground at your feet is never darker than the suit.
- Night: same rule, moon-grey sky, headlamps doing the work. Not built yet.

## Materials
- Ground: salt roughness .42 to .74, puddles .04 with a real planar reflection and rain rings.
- Painted metal: roughness .30 to .62, chipped to bare metal, rust brown (never orange), drip streaks on every wall.
- Suits: rubber .46 to .62, hard shell .20 to .40, soaked and dirty from the knee down.

## What changes
- **Suits:** black drysuit under a white shell. The seven rivals differ by hazard strip, helmet and pack, not suit colour. Next: tape repairs, reflective strips that flare in a headlamp, water running off the pack.
- **Props:** rounded shading everywhere. Next: tarps, sandbags, guy ropes, wind in all of it. Trunks and caps need more geometry; they are the weakest thing in frame.
- **Signs:** dead. GRAND is a black silhouette. No neon.
- **Hotel:** 9 floors become 16, near black, exactly nine lit windows. The tower is behind the playable terraces, so the route inside is untouched.

## Numbers
Sun 9, hemisphere .30, image light 1.35, fog 760, exposure .92, bloom .34 above 1.0, shafts .50, occlusion 1.15, 5,200 rain streaks, 90 spray sheets, 4x MSAA, reflection at half size, one 2048 shadow map.

## Cost and gaps
Whole frame, shadows, reflection and post included: b1 112 calls and 158k triangles, b2 162 calls and 206k; the Ultra budget is 500 and 1.5 million. **Not measured on a real GPU**: this machine has none, so 60 fps is a design target, not a result. The sky is computed once at load, so clouds do not drift yet; nor do the sun patches. Shadows stop 30 m out until cascades go in. No Low preset: phones must keep the old renderer.
