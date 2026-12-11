# Lore generator

`LORE.md` in the folder above is built from the game's own data, so it always matches what is in the build.

To rebuild it after changing the game:

    node tools/lore/gen.mjs LORE.md

Run that from the `unquiet` folder. It reads the files in `severed/` and needs nothing else installed.
