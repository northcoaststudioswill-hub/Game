# The Quiet Between: Vite build

Step one of `../ARCHITECTURE-PLAN.md`. Vite builds the game from the prototype's source parts (`../prototype/src/`, in `manifest.json` order) without changing a line of them. The page is the prototype's own `index.html`. The output is the same game, minified into one bundle.

```
npm install          once
npm run dev          dev server at http://localhost:5173/#tug, reloads when any src part changes
npm run build        production build into dist/ (relative paths: works on any static host or as a claude.ai artifact)
npm run preview      serve dist/
```

The prototype's own path still works with no npm at all: `node ../prototype/build.js`, then open `../prototype/index.html`.

## What comes next

Parts get lifted out of the stitched bundle into real modules one at a time. A lifted part becomes its own file under `game/`, leaves `manifest.json`, and is imported. Levels lifted this way become their own chunks, which Vite loads only when you go there.
