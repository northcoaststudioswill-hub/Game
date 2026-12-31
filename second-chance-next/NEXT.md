# What's next

Work stopped on 31 December 2026, on purpose, at a good place. No spoilers on this page.

## Where it stands

- **The opening plays from Start to the last press** with a keyboard and mouse, a controller, and touch, and it keeps your
  place nine times along the way. An automatic player did all of that. No person has finished it yet.
- **Early build 1** is on the owner's private link. It is commit `eef1207`; only the automatic player has changed since.
- **Not known yet:** how fast it runs on a real graphics card or phone, how it feels in the hand, how it sounds in a room.
- Two of the five critics finished. Both gave it **6.5 out of 10** and both would keep playing. The other three (a
  first-time player, a bug hunter, speed and access) were stopped partway.

## Do these first, in this order

1. **Dez's new face.** It is finished, and saved in `design/unfinished/faces.bundle`, but not in the game. Bringing it in clashes in two files:
   `slice/src/people/cast/index.js` and `slice/src/render/materials.js`. Settle those, then look at him moving, not only standing.
2. **The first look at himself, and the last picture.** The coat is stiff and his legs come through it. It is the most important picture in the game.
3. **"Look at" shows Dez's back** instead of the thing he is looking at. The clues cannot be seen.
4. **The camera in the stopped minute** sometimes ends up on the ground or against a wall.
5. **One tap can end the night too early** when Mr. Tally asks his question. It should ask twice.
6. **Something in the opening street argues against the story.** Details are in the sealed notes.
7. **Nell gets cut off** when you walk to the next thing, and never says the rest.
8. **More black and more white.** The street sits in middle grey; the lamps should make pools.

## Then

- The rest of the faces, and everybody's hands: Otis, Iggy and Teddy were half done, Mr. Tally's and the hands barely begun. Both are in the same bundle.
- Sleeves and cuffs that come apart up close; the thick white rings in the fight; the black screen when you are knocked flat; words over pictures on a phone.
- Run the three critics that did not finish, then a second round of fixes, then a new build on the same link.
- **What the owner says after playing** goes to the top of this list.
- After that: the rest of Friday, and the nights that follow.

## Picking it up again

```
git fetch second-chance-next/design/unfinished/faces.bundle 'refs/heads/studio/*:refs/heads/studio/*'
```

That brings back `studio/heads` (Dez finished, Otis a draft), `studio/heads-faces-a` (Otis, Iggy, Teddy, unfinished) and `studio/heads-faces-b` (hands and the
others, barely begun). `slice/README.md` says how to build, run and test. The studio's directions, the critics' full reports and how the teams were run are in
`design/sealed.txt`, which has spoilers.
