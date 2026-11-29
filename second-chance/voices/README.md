# Voices

The cinematics (each night's opening, and more to come) play captions with a murmured voice until a recording is added.

1. Read [`SCRIPT.md`](SCRIPT.md): every line, its ID, who says it, and which shot it plays over.
2. Record a line and save it here named after its ID: `fri.open.01.mp3` (`.ogg`, `.wav`, `.m4a` and `.opus` work too).
3. Run `python3 second-chance/tools/voices_manifest.py`. It writes `manifest.json`, which is what the game reads.

The game looks for `voices/manifest.json` next to `index.html` when it starts. A line with a recording plays it (the
music dips under it) and the shot holds until it ends; a line without one keeps the murmur and reading-pace timing. You
can record a few lines at a time. If the script changes, `node second-chance/tools/voices.js` writes it out again; line
IDs follow the order of lines in each scene, so a line added in the middle renumbers the ones after it in that scene.

To hear them on your own machine, serve the folder (`python3 -m http.server` in `second-chance/`) and open
`http://localhost:8000/`: a browser will not load files next to a page opened straight from disk.

Publishing: the recordings and `manifest.json` go up beside the game page (see RELEASE.md).
