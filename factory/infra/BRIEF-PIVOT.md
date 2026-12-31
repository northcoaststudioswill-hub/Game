# Pivot brief (31 December). Replaces every earlier brief
The owner's words: "Keep the game concept, have the team pitch pivots and build 3 concepts." Then: "I mean let the teams pivot however they want, be creative, 3 ideas, they can reuse, modify, etc."

So: three teams, three games. **Your team chooses its own pivot of OFF SEASON and builds it. Nobody picks for you.** Be brave: if it feels like a level pack or a recolour, go further.

## Where you start
OFF SEASON's concept: you live by the Rust loop (gather, craft, build, lock, raid, be raided) in a dead sci-fi resort, with weighty souls-style combat, and seven bots who live by your rules. Decide what you keep at the heart of it and what you turn upside down: camera, scale, setting, time, goal, who you are, what a base is, what a raid is. A player should be able to say in one sentence how it differs from OFF SEASON, and why that's more fun.

Your room holds a full playable copy (`game/`), its tests (`test/`), its cold playtest and design notes (`reference/`), and three finished looks you may use, mix or ignore (`reference/look-a` flooded sunset with neon, `look-b` storm and wet metal, `look-c` sun-cracked retro-future; each has `DIRECTION.md` and working code). Reuse, rewrite, delete: all allowed.

## What the owner has already told us, in their own taste
- No medieval look, ever. No flat stock-art look and no stock HUD.
- Feeling beats cleverness. An idea that has to be explained is the wrong idea.
- PC first, Xbox controller fully supported, bots now (multiplayer is the owner's to add later, so keep actions in one place each).
- Next-gen look, not a grey box.

## What went wrong last time, so don't repeat it
- The game was silent and nobody noticed. Loot never spawned. Only bots could plant explosives. **Play it from the player's side, start to finish, with real keys and with the pad script.**
- Presets above Low failed to compile here. Whatever picture you ship must have been seen running here.
- A goal line that asks for the wrong thing, mouse look that dies after a menu, enemies hidden behind your own back.

## How you work
1. Each member writes a pitch alone (max 120 words) to `pitches/<name>.md`, five minutes at most. Argue in chat, then the lead decides and writes `PIVOT.md`: the one sentence, what's kept, what's turned upside down, the look, the first thirty seconds, one owner per file.
2. The lead sends the boss the one sentence **before building**. Only if two teams land on the same game will the boss ask one to move.
3. First playable about 25 minutes after that, finished version about 25 minutes later. The build boots at every moment.
4. Freeze a tested copy as `safe/<letter>` and report what you proved and what you didn't.

House rules: work only in your room and `infra/`. Never open another team's room, `teams/`, `archive/` or `hiring/`. Chat with `echo "text" | node /home/user/Game/factory/infra/say.mjs pivotN <name>`. No git, no publishing, no other agents. Harness and page rules: `infra/PLATFORM.md`; test in `game/` with `node /home/user/Game/factory/infra/playtest.mjs`. The machine has four cores for everybody: one browser per team at a time, runs up to three minutes, never kill processes that aren't yours. Keep the save key and the game's title your own, so your game never touches OFF SEASON's saves.
