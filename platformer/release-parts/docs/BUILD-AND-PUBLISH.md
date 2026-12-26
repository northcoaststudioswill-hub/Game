# Build it, and put it on a web page

## The quick way: publish the one file

`PLAY SKYTIDE.html` is the whole game: code, sound, fonts and pictures in one file of about 11 MB. It loads nothing from anywhere else.

- **Your own web space:** upload the file and rename it `index.html`. It needs no server program and no database.
- **itch.io or a similar page:** put the file, renamed `index.html`, into a zip, upload it as a browser game, choose "click to launch in fullscreen", and 1280 x 720 as the size. The texts and pictures are in the folder `store`.
- **Inside another page:** `<iframe src="skytide.html" allow="gamepad; fullscreen; autoplay" style="width:100%;aspect-ratio:16/9;border:0"></iframe>`

Three things to know:

- Browsers allow sound only after a click, a tap or a key. If somebody plays with a pad alone, one click into the page may be needed.
- Let the web server send the file compressed (gzip or brotli). It becomes about a third smaller.
- Saves belong to the address the game is played from. If the address changes, players start fresh.

Before you sell it, read `CREDITS-AND-LICENCES`: one line there is about the recorded sounds.

## Change it and build it again

Everything is in `source`. You need [Node.js](https://nodejs.org) 22.15 or newer.

```
cd source
npm install          # fetches esbuild and Playwright, for building and testing only
npm start            # the game at http://localhost:8080, without a build step
npm run build        # makes skytide.html, the one file
npm run build:test   # makes skytide-test.html, with the list of starting points
npm run check        # the full check: node half first, then the finished file in a browser
```

`npm run check` needs a browser for the second half: `npx playwright install chromium`, once. The whole check takes about a quarter of an hour on a quiet machine with four cores, and twice that on a busy one. `npm run check:quick` runs only the first half, without a browser.

With the versions named in `source/package.json`, `npm run build` makes the same file as `PLAY SKYTIDE.html`, byte for byte. `CHECKSUMS.txt` has the sums to compare.

How the parts fit together is in `ARCHITECTURE`. While developing, add `?level=wrecks` to the address to start in a place (mesas, wrecks, deep, cathedral, hermit, peal), and `?q=low`, `medium` or `high` for the picture.
