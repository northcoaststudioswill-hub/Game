# Paper look: port spec (renderit@claude/paperform-3d-prototype-mcjf95, 2026-12-08). Mechanics only.
Look: cut-card diorama in gouache. 2-3 flat light washes with a wobbly edge; violet shadows, chalky-warm lights; pale paper-core edge on every silhouette; sheets drop soft violet shadows; violet crease AO; screen-space paper tooth over everything.
## Port in this order (effort)
1. Banded wobbly light + grain: swap the lambert light chunk with onBeforeCompile, one grain texture, global uBand .75 / uGrain .55 / uEdge .6. (S) ~40% of the look.
   d=(N.L+.22)/1.22; d+=noise*.55*uBand; b=smoothstep(.27,.36,d)*.6+smoothstep(.62,.72,d)*.4; dotNL=mix(d,b,uBand). rgb*=1+g*uGrain*.9.
   Grain texture: 256 canvas, cosine waves + noise, 260 fibres stroked at 9 wrap offsets so it tiles.
2. Mood table (sun, sky top/mid/horizon, hemi sky/ground, fog, fill, cloud) blended over time, violet-ground hemisphere. (S)
   afternoon sun #ffe9bd sky #86c0d6/#c9e0d4/#f8e6bf hemi #d9daf7/#8a78b4 fog #f0e3c6 | morning sun #ffdcc8 | dusk sun #ff9a5a sky #4f5596/#c9789a/#f9a868 | night sun #b9c6ff x.42 | overcast sun #ece8de x.45 hemi x1.35
3. Painter textures: wash (flat fill + ellipse strokes, alpha .1-.32) + dry-brush streaks + glows + grass ticks + violet AO multiply. Ground base #9bb65a. (M)
4. Full-screen illustration pass (biggest jump): scene to colour+depth target, then one quad: edges from depth laplacian (4 taps), 4-tap violet drop shadow along the sun direction, gouache grade (darks toward violet, lights warm), paper tooth + vignette + cream tint. Defaults uEdge .85 uShadow .75 uInk .5 uPaper .7 uGouache .8. Colours: shadow (.50,.44,.66), crease (.60,.54,.72), ink (.42,.36,.50), paper core (1,.965,.89). (M)
5. 8-tap depth AO (5 on phones), adaptive resolution loop .6-1.0 (check every 1.5 s, drop .08 under 46 fps, .15 under 32). (S-M)
6. Cut-card scenery: stacked sheets for hills, canopies (7 tiers, 5-7 lobes), clouds; terrain contour bands in the fragment shader (stepH .11 m, violet crease under each edge, pale highlight on top edge). (M-L)
7. Wind uniform + instanced grass (fade by distance, push away from moving bodies) + stacked water sheets with UV scroll. (M)
8. Optional: slice-stack skinned characters (~460 pieces, one draw call), exploded view, sun rim. (XL, skip)
## Cost: the pass is the heaviest part on phones (~16 depth fetches per pixel + MSAA target); phones start balanced and fall to mobile tier (no MSAA, 5 AO taps, 1024 shadow, half grass) under 26 fps.
## Greybox plan: a "paper" look next to grey/textured: steps 1+2 alone are cheap; step 4 as an optional post pass.
Palette: grass #9bb65a/#bccb6a/#6f9a55, path #e6cd98/#c8a56c, earth #cf9f6c, water #a6dbd0/#86c9c6/#74bcc6, foam #effcf4, paper #fbf3e0, shadow lean #3b2a55, warm light #fff1c8.
