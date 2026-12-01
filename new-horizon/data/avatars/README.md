# Realistic characters

`ezra.json` is built from **Microsoft Rocketbox Avatar Library**, `Professions/Business_Male_01`
(https://github.com/microsoft/Microsoft-Rocketbox), released under the **MIT licence**
(Copyright (c) Microsoft Corporation). The facial version of the model is used, keeping 23 of its blend shapes.

How it was made (`tests/avatar-convert/`):
1. Textures: TGA to JPEG (colour 1024 px, normal 512 px) and the hair/lash opacity map to PNG 512 px, with Pillow.
2. `export.js` opens `export.html` in headless Chromium (files served by request interception), loads the FBX with
   three.js FBXLoader, welds the vertices, keeps the chosen blend shapes as sparse deltas, and writes
   `{ meta, data, morphs, tex }` here.
3. `build.py` inlines every file in this folder as `window.NH_AVATARS`; `src/avatar.js` rebuilds the skinned mesh and
   drives it from the game's own rig (people.js / rig.js) every frame.

`noor.json` is built from Rocketbox `Adults/Female_Adult_11` (facial), with her dress re-tinted deep red and her skin
warmed. `ila.json` is built from Rocketbox `Children/Female_Child_01` (facial), with her top re-tinted yellow, her hair
darkened and her skin warmed; the game scales her to seven. Same MIT licence, same converter
(`tests/avatar-convert/export.js <fbx> <out> <texture prefix>`); the re-tinting was done on the textures with Pillow
before conversion.

## The crowd

`data/crowd/<base>.json` are fifteen slimmed Rocketbox bodies (MIT) shared by the 60 passengers (the mapping is
`CROWD_MAP` in `src/flood-test.src.html`): 512 px colour textures, no normal maps, six blend shapes, 16-bit positions
and UVs, the hair opacity map palette-reduced. `build.py` writes them to `crowd-avatars.js`, which the sinking loads in
the background after the page is up. Bases: Male_Adult_05/12/14, Gardener_Male_01, Wood_Male_01, Delivery_Male_01,
Business_Male_02, Female_Adult_04/07/14, Medical_Female_01, Female_Party_02, Female_Child_01/02, Male_Child_01.
