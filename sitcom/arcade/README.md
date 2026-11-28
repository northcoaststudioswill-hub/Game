# Mistake Bay in the North Coast Arcade

Mistake Bay was added to the live arcade by hand on 2026-11-28 (the game page, its cover, a catalog entry and a
build record). The arcade's own source (`itsforfun`, branch `claude/gracious-darwin-5i1c2o`) does not know about it
yet, so the next **update games** run would rebuild the catalog without it. To make it permanent, add these three
things on that branch.

1. `hub/covers/mistake-bay.jpg`: the file next to this note.

2. `hub/catalog.js`, in `ITEMS` (before Front Office), and add `'mistake-bay'` to the `party` and `phone` categories:

```js
  { id: 'mistake-bay', title: 'Mistake Bay', kind: 'game',
    tagline: 'A sitcom nobody wrote. The couch steers it.',
    desc: 'A couch party game that generates a sitcom live. Twelve regulars and thirty-three guest stars, renamed and redrawn from the whole North Coast roster, in a town where every world fell into one zip code. Pick the choices, cut to a guest, drop a network note, and fire actions mid-scene: start a fight, make someone confess, go dark. Confessionals, cutaways, running gags, a commentary booth, fifteen sets and a town that remembers.',
    path: 'games/mistake-bay/index.html', status: 'Ten premises · seasons save', updated: '2026-11-28',
    source: `${GAME} @ claude/live-sitcom-game-a4qpkn · sitcom/`, play: 'Phone, keyboard or a TV. One to eight on the couch' },
```

3. `tools/collect.sh`, beside the other `Game` entries, and `[mistake-bay]=sitcom` in `HOME_DIR`:

```sh
pick mistake-bay "$GAME" sitcom
x "$GAME" $REF sitcom/index.html         games/mistake-bay/index.html
```

`sitcom/index.html` has no doctype of its own (it is written for the claude.ai publish wrapper). `collect.sh`
already adds one to pages that lack it.
