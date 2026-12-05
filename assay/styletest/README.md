# The Assay: style test

One daylight valley with a ford: Kael against two Teal cadets, to try the look of SOOTBORN: THE ASSAY on a phone.
Design doc: "SOOTBORN: THE ASSAY — Design Doc v0.1".

Open `index.html` in a browser. It is one self-contained file (three.js is bundled in).

- Move: WASD or arrows, the left half of the screen on touch, or a controller stick.
- Strike: J (three-hit chain). Dodge: K. ELEVEN: L when the chalk tally is full.
- Style panel (P, or the Style button): Assay / Flashback / Spire looks, on twos or smooth, outlines,
  gold bloom, impact frames, gloves, grime, fury and quality. The panel shows the frame rate.

## Build

```
npm install
node build.mjs
```

| File | What it holds |
| --- | --- |
| `src/shaders.js` | Every shader: toon, outline, grass, water, sky, sparks, trail, and the screen pass (bloom on gold, the three looks, impact frames) |
| `src/anim.js` | Poses, clips and the on-twos sampler |
| `src/world.js` | The valley, materials and the Assayer |
| `src/fighter.js` | The fighters, sculpted in code: lathed armour and limbs, a real head, swept hair, a cloth cape. Parts merge per joint and material. |
| `src/main.js` | Loop, input, combat, foes, ELEVEN, cameras, style panel |
| `src/shell.html` | Page, HUD, panel and touch controls |
