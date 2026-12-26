# OFF SEASON: greenlit. Next-gen brief (07:17)
The owner: "Off season gets greenlight but make sure it works Xbox controller, PC main. Next gen upgrade, new art direction."

The game stays: `infra/BRIEF-FINAL.md` still holds for the loop, the fights and the bots. These change:
1. **PC is the main platform**, 1080p to 1440p, keyboard and mouse or **Xbox controller**, 60 fps on a mid-range gaming PC. The phone keeps working on the Low preset and gets no more design time.
2. **Xbox controller plays everything**, title to last menu, without touching mouse or keyboard. Prompts switch to controller buttons the moment one is used, and back.
3. **Next-gen look.** Physically based materials (colour, normal, roughness, metal, emissive), environment lighting, soft long shadows, ambient occlusion, bloom, light shafts, atmosphere with depth, reflections, anti-aliasing, film-grade colour. More geometry where the eye goes: suits, hands, tools, hotel, trunks. Wind, dust, wet and heat that move.
4. **New art direction: the owner picks** from three frames. Until then build only what every direction needs.

Still true: hard science fiction, nothing medieval, nothing that looks like flat stock art, no names or art from any existing game, no external requests.

Budget on Ultra: 1.5 million triangles, 500 draw calls, one 2048 shadow map in cascades. High, Medium and Low presets, chosen by measuring the first seconds, changeable in a menu. Low is what the game draws today.

three.js r160 addons (post-processing passes, Reflector, CSM and more) are in `infra/three-addons/`; copy what you need into the game's folder and add an import map for `three` in `index.html`.
The build boots at every moment. Anything risky sits behind a preset until it is proven.
