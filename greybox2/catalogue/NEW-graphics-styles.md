# Graphics styles across the repos (scan 2026-12-08). Ranked by worth porting. Mechanics only.
Check first: greybox2 looks kit already has body style shading toon/smooth + outline.
1. Cel look: 3-band toon ramp (nearest DataTexture) + inverted-hull ink outline (BackSide shell x1.06-1.08, per-object optional). READY ~30 lines. Game@gotnext/src/gfx.js 18-37; rebound js/materials.js 1-40.
2. Rim light via onBeforeCompile: pow(1-dot(N,V),3)*rimColor before opaque_fragment. READY. rebound js/materials.js 7-26.
3. Paper cut-out look (see NEW-paper-look-spec.md): banded wobble light + grain, mood table, painter textures, full-screen illustration pass. S then M.
4. Dream post stack (feedback, chroma, kaleido, mirror, swirl, warp, bloom, edge, poster, scan, hue, invert, ghost, grain, vignette, tint) + PS1 wobble/dither. A. dreamloop 01-core.js 32-123; dreamstate 02-look.js.
5. N64 look: low-res buffer, vertex colours, per-vertex fog, bilinear mips, Bayer dither; sky preset table (5 times of day). A, cheapest on phones. rootdeep64 index.html 131-141; sprouts3d.js 53-65.
6. Sky gradient dome + sun glow + fog + ACES. READY ~30 lines. night-shift src/render/lighting.js 8-36.
7. GBA 16-bit: quantise to 15-bit + 4x4 Bayer dither, cool shadow / warm light, sprite outlines. A (GLSL port is near free). docs/index.html 1345-1357; sootborn art.js 28-51.
8. Night-city grade: soft toon, lamp injection (8 lamps), wet ground glint, bloom (half-res bright + 2 blur), film shader (S-curve, tint, vignette, grain). A, medium-high cost. second-chance/index.html 758-830, 1486-1535.
9. Film / old-TV grade: split tone, saturation, contrast, vignette, grain, interference uniform; CRT face shader (scanlines, barrel, jitter). A. last-broadcast stage.js 16-50, materials.js 79-100.
10. Painted environment map (canvas panorama as env map) for neon night. A. kira js/game.js 199-214.
11. Candy vertex-colour flat shading with animated rainbow shader + pink fog. F.
12. Mask-driven tint + wear/wet overlay on physical material. F.
Not found anywhere: true halftone, watercolour, posterize post (dreamloop has a 'poster' switch).
