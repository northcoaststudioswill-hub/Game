# Assets

One folder for each department: `assets/world/brick.webp` is `game.assets.get('world/brick.webp')` once it has been loaded with `game.assets.load([...])`.

- `assets/<department>/boot/` is loaded before the player gets the stick. All of it, with the page and the script, must stay under 3 MB.
- Only `.json .png .jpg .webp .mp3 .wav`. Anything else stops the build, because the host cannot serve it. (This file is not shipped.)
- Made by us, or CC0 with its source written in `../CREDITS.md`.
