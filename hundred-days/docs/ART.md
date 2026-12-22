# Art direction

One line: **a painted clockwork theatre at the end of its season.** Handmade, warm, worn, a little uncanny, never
ugly or creepy. Original designs only: nothing copied from an existing game, film or brand.

## Shape
- Stylised, not realistic. Clear silhouettes first: at 15 m a merchant, a watchman and an elder are told apart by
  outline alone.
- Nothing is a plain box, tube or sphere. Every form has a taper, a bevel, a curve or a seam, and a reason to exist.
- Heads read at gameplay distance: slightly large (about 1 : 6.5 of the height), big glass eyes, painted brows and lips.
- People are *built*: porcelain plates over brass joints, visible at neck, wrist, elbow and jaw. Clothes are tailored
  cloth with folds, seams and thickness, never paint on a tube.

## Colour
- City: chalk, honey stone, terracotta, slate blue roofs, verdigris copper. Mid values: sunlit walls never blow out to
  white; shadows are cool blue-violet, never black.
- Brass and amber light belong to the Heartwell, lamps and windows. Keep them the warmest thing on screen.
- Courier: teal, plum and a coral scarf. No one else wears that coral, so the player always finds herself.
- Each archetype owns a palette (worker rust and slate, merchant ochre and bottle green, scholar ink and parchment, watch
  gunmetal and oxblood, elder faded lavender and moss, youth bright mended patches, gentry midnight and claret, drifter
  undyed greys).

## Light
- Morning silver-gold, noon clear, late afternoon honey with long shadows, blue dusk with amber windows, deep readable
  night. As the reserve falls the city loses warmth and saturation, and the Heartwell is what is left.
- Every object touches the ground: contact shadow or occlusion.

## Interface
- Ink, parchment and brass. Text always readable over a bright wall: at least 4.5 : 1 on its own backing.
- Quiet by default: show what matters now, and nothing else.

## Budget (High, desktop, plaza view with 18 people)
- Under 180 draws and 600K triangles; no single frame hitch over 50 ms while walking about.
- Works in the Low and Balanced settings, and on WebGL2 without extensions beyond half-float targets.
- One self-contained HTML file, everything procedural: no downloaded models, textures or fonts. Under 2 MB.
